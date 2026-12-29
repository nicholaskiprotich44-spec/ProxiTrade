// backend/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

//  UPDATED: Corrected path from 'authMiddleware' to 'auth' to match your architectural pattern
const { protect } = require('../middleware/auth');

// POST /api/cart - Triggered when a user clicks the Add to Cart button
router.post('/', protect, cartController.addToCart); 

// GET /api/cart - Triggered automatically by the Workspace dashboard components
router.get('/', protect, cartController.getMyCart);   

// DELETE /api/cart/:id - Removes an entry from the shopping cart database layout
router.delete('/:id', protect, cartController.deleteCartItem); 

module.exports = router;