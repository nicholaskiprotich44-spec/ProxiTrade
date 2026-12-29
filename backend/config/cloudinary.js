const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// 1. Configure Cloudinary with your credentials
// These MUST be in your .env file to prevent "Secret Exposure" vulnerabilities
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 2. Setup storage engine for marketplace item images
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'proxitrade_items', // Folder name in your Cloudinary dashboard
    allowed_formats: ['jpg', 'png', 'jpeg'], // Prevents uploading non-image files
    transformation: [{ width: 1200, height: 1200, crop: 'limit' }] // Optimization for high-res
  }
});

// 2b. Setup storage engine for user profile avatars
const profileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'proxitrade_profiles',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'fill', gravity: 'face' }]
  }
});

const imageFileFilter = (req, file, cb) => {
  // Strict mimetype check for extra security
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (.jpg, .jpeg, .png, .webp) are allowed!'), false);
  }
};

// 3. Configure Multer (The Shield for Files)
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // LIMIT: 5MB per image to prevent "Denial of Service"
  },
  fileFilter: imageFileFilter
});

const profileUpload = multer({
  storage: profileStorage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: imageFileFilter
});

module.exports = upload;
module.exports.upload = upload;
module.exports.profileUpload = profileUpload;