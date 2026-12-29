const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const User = require('../models/user'); 
const { profileUpload } = require('../config/cloudinary');

const { 
  registerUser, 
  loginUser, 
  getMe, 
  getFeaturedSuppliers 
} = require('../controllers/userController');
const { googleAuth } = require('../controllers/googleAuthController');

// Optional single profile image upload wrapper so requests work both with and without a file
const optionalProfileUpload = (req, res, next) => {
  profileUpload.single('profileImage')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Profile image upload failed.'
      });
    }
    return next();
  });
};

// --- AUTHENTICATION SHIELD MIDDLEWARE ---
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_for_dev');
      
      req.user = await User.findByPk(decoded.id);
      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user data context lost" });
      }
      return next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, validation token dropped" });
    }
  }
  if (!token) {
    return res.status(401).json({ message: "Not authorized, missing transmission token" });
  }
};

// --- THE VALIDATION SHIELDS ---
const validateRegistration = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters long'),
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('accountType')
    .optional()
    .isIn(['casual', 'pro']).withMessage('Invalid account type selection'),
  body('location')
    .trim()
    .notEmpty().withMessage('Location county selection is required'),
  body('phoneNumber')
    .optional({ checkFalsy: true })
    .matches(/^\+?[1-9]\d{1,14}$|^0[1-9]\d{8}$/).withMessage('Please provide a valid phone number'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

const validateLogin = [
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(), // same normalising as registration, so the stored address always matches
  body('password').notEmpty().withMessage('Password is required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

//  ROUTE MAPPINGS TO CONTROLLERS
router.post('/register', optionalProfileUpload, validateRegistration, registerUser);
// Google sign-in / sign-up (verifies the Google ID token on the server)
router.post('/google', googleAuth);

router.post('/login', validateLogin, loginUser);
router.get('/me', protect, getMe);
router.get('/featured-suppliers', getFeaturedSuppliers);

//  PROFILE MANAGEMENT ENDPOINTS

// @desc    Update user profile data
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, optionalProfileUpload, async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, email, location, accountType, phoneNumber, profileImage } = req.body;

    const updateData = {};
    if (username) updateData.username = username.trim();
    if (email) updateData.email = email.trim().toLowerCase();
    if (location) updateData.location = location.trim();
    if (accountType) {
      const formattedType = String(accountType).toLowerCase();
      updateData.accountType = ['pro', 'casual'].includes(formattedType) ? formattedType : 'casual';
    }
    if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber.trim(); //  ADDED: Update phone assignment

    if (req.file && (req.file.path || req.file.secure_url || req.file.url)) {
      updateData.profileImage = req.file.path || req.file.secure_url || req.file.url;
    } else if (typeof profileImage === 'string') {
      updateData.profileImage = profileImage.trim() || null;
    }

    // Force write directly via the model class
    await User.update(updateData, { where: { id: userId } });

    // Pull a completely fresh database snapshot
    const updatedUser = await User.findByPk(userId, {
      attributes: ['id', 'username', 'email', 'profileImage', 'accountType', 'location', 'phoneNumber']
    });

    return res.json({
      message: "Account database scope altered successfully!",
      user: updatedUser
    });
  } catch (error) {
    console.error(" UPDATE ERROR:", error);
    return res.status(500).json({ message: "Database update failed.", error: error.message });
  }
});

// @desc    Instantly updates the authenticated user's account type to 'pro'
// @route   PUT /api/users/upgrade
// @access  Private
router.put('/upgrade', protect, async (req, res) => {
  try {
    const user = req.user;
    
    user.accountType = 'pro';
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile accountType upgraded to pro tier successfully.",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        accountType: user.accountType,
        location: user.location,
        phoneNumber: user.phoneNumber
      }
    });
  } catch (error) {
    console.error(" UPGRADE TIER TRANSACTION CRITICAL FAILURE:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to compile the tier conversion matrix in the database.",
      error: error.message
    });
  }
});

// @desc    Fetches all pro tier traders to calculate ranking scores on frontend
// @route   GET /api/users/top-traders
// @access  Public
router.get('/top-traders', async (req, res) => {
  try {
    const proTraders = await User.findAll({
      where: { accountType: 'pro' },
      attributes: ['id', 'username', 'profileImage', 'accountType', 'location', 'phoneNumber']
    });

    return res.status(200).json({
      success: true,
      data: proTraders
    });
  } catch (error) {
    console.error(" TOP TRADERS FETCH CRITICAL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top traders data matrix payload.",
      error: error.message
    });
  }
});

// @desc    Fetches all registered suppliers/traders regardless of their accountType tier
// @route   GET /api/users/all-suppliers
// @access  Public
router.get('/all-suppliers', async (req, res) => {
  try {
    const allSuppliers = await User.findAll({
      attributes: ['id', 'username', 'profileImage', 'accountType', 'location', 'phoneNumber'],
      //  Orders 'pro' users at the top of the grid view naturally
      order: [['accountType', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      data: allSuppliers
    });
  } catch (error) {
    console.error(" ALL SUPPLIERS FETCH DIRECTORY CRITICAL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to pull the comprehensive suppliers database payload.",
      error: error.message
    });
  }
});

module.exports = router;