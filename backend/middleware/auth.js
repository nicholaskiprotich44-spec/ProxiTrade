// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const { User } = require('../models'); //  Imported your models entry point

const protect = async (req, res, next) => {
  let token;

  // Check for Header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Extract and Clean
      token = req.headers.authorization.split(' ')[1];
      token = token.replace(/^["'](.+(?=["']$))["']$/, '$1'); // Removes extra quotes

      // 2. Verify Token Lifespan (valid up to 30 days based on controller generation config)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Attach Full User Instance (Excluding password hash for network security)
      const userInstance = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] } // Do not fetch or leak the hashed password string
      });

      if (!userInstance) {
        return res.status(401).json({ message: 'User matching token signature no longer exists.' });
      }

      // Attach the rich database object node directly to the request cycle
      req.user = userInstance; 
      
      console.log(" Gatekeeper Passed: Verified profile entity ->", req.user.username);
      return next(); 
    } catch (error) {
      console.error(" Gatekeeper Failed:", error.message);
      return res.status(401).json({ message: 'Token is invalid or session signature has expired' });
    }
  }

  //  FORTIFIED: Catches missing, empty, or malformed authentication tokens explicitly
  if (!token) {
    console.error(" Gatekeeper Rejected: Access denied, authorization token parameter is completely missing.");
    return res.status(401).json({ message: 'No token, access denied' });
  }
};

module.exports = { protect };