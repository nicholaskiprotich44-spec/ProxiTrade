const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

//  Direct explicit lowercase file path import matching your user.js naming structure
const User = require('../models/user'); 
//  Explicit database instance connection link mapping for raw queries
const { sequelize } = require('../config/database'); 

// Helper to resolve profile image from multipart file upload or request body
const resolveProfileImage = (req) => {
  if (req.file && (req.file.path || req.file.secure_url || req.file.url)) {
    return req.file.path || req.file.secure_url || req.file.url;
  }
  if (typeof req.body?.profileImage === 'string' && req.body.profileImage.trim() !== '') {
    return req.body.profileImage.trim();
  }
  return null;
};

// @desc    Register a new user
// @route   POST /api/users/register
const registerUser = async (req, res) => {
  const { username, email, password, accountType, location, phoneNumber } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Determine target account type from payload flexibility
    const selectedType = accountType || 'casual';
    const formattedType = selectedType.toLowerCase();
    const profileImage = resolveProfileImage(req);

    // 2. Create User in PostgreSQL
    // (Bcrypt hashing is handled automatically via hooks inside your models/user.js file)
    const user = await User.create({
      username,
      email,
      password, 
      profileImage,
      accountType: formattedType,
      location: location || null,
      phoneNumber: phoneNumber || null // 🎯 ADDED: phone property mapping
    });

    // 3. Send back user data + Token
    res.status(201).json({
      success: true, 
      token: generateToken(user.id),
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        accountType: user.accountType, 
        location: user.location,
        phoneNumber: user.phoneNumber // 🎯 ADDED: payload parameter consistency
      }
    });
  } catch (error) {
    console.error(" SYSTEM REGISTRATION REJECTION DETAILS:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error during registration',
      errorDetail: error.errors?.[0]?.message || null 
    });
  }
};

// @desc    Authenticate a user & get token
// @route   POST /api/users/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email
    const user = await User.findOne({ where: { email } });

    // 2. Compare password with hashed password in DB
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        success: true,
        token: generateToken(user.id),
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          profileImage: user.profileImage,
          accountType: user.accountType, 
          location: user.location,
          phoneNumber: user.phoneNumber // 🎯 ADDED: payload parameter consistency
        }
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(" Login Error:", error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/users/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'email', 'profileImage', 'accountType', 'location', 'phoneNumber'] // 🎯 ADDED: query context mapping attribute
    });

    if (!user) {
      return res.status(404).json({ message: 'User profile not found in database.' });
    }

    return res.status(200).json(user.toJSON());
  } catch (error) {
    console.error(" getMe controller error:", error);
    return res.status(500).json({ message: 'Server error retrieving identity.', error: error.message });
  }
};

// @desc    Fetch real top-rated Pro suppliers 
// @route   GET /api/users/featured-suppliers
// @access  Public
const getFeaturedSuppliers = async (req, res) => {
  try {
    const [featured] = await sequelize.query(`
      SELECT 
        u.id,
        u.username,
        u.location,
        u."phoneNumber",
        u."profileImage",
        COUNT(i.id) AS "listingsCount"
      FROM "Users" AS u
      LEFT JOIN "Items" AS i ON i."userId" = u.id
      WHERE u."accountType" = 'pro'
      GROUP BY u.id, u.username, u.location, u."phoneNumber", u."profileImage"
      ORDER BY "listingsCount" DESC
      LIMIT 4;
    `);

    return res.status(200).json({ success: true, data: featured });
  } catch (error) {
    console.error(' Error fetching featured suppliers:', error);
    return res.status(500).json({ success: false, message: 'Server error pulling structural suppliers.' });
  }
};

// HELPER FUNCTION: Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_for_dev', {
    expiresIn: '30d',
  });
};

module.exports = { registerUser, loginUser, getMe, getFeaturedSuppliers };