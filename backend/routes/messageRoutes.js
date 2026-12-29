const express = require('express');
const router = express.Router();
//  FIXED: Explicitly destructured User and Item so Sequelize eager-loading includes work perfectly
const { Message, User, Item } = require('../models'); 
const { protect } = require('../middleware/auth'); 

// @desc    Send a message regarding a specific item
// @route   POST /api/messages/:itemId
router.post('/:itemId', protect, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { content, receiverId } = req.body;
    
    // Safety check: extract user id accurately from auth token session
    const senderId = req.user?.id || req.user?._id; 

    console.log("===  BACKEND RECEIVED MESSAGE PAYLOAD ===");
    console.log("itemId from params:", itemId);
    console.log("senderId from token:", senderId);
    console.log("receiverId from body:", receiverId);
    console.log("content text:", content);

    // 1. Validation Guard
    if (!content || !receiverId || !itemId) {
      return res.status(400).json({ 
        message: 'Validation Failure: content, itemId, and receiverId fields are mandatory.' 
      });
    }

    // 2. Direct insert execution into the Messages database table
    //  NOTE: If your Message.js model uses item_id instead of itemId, change the key below!
    const savedMessage = await Message.create({
      content: String(content),
      senderId: String(senderId),
      receiverId: String(receiverId),
      itemId: String(itemId) 
    });

    console.log(" Message successfully stored in database row!");
    return res.status(201).json(savedMessage);

  } catch (error) {
    //  This prints the EXACT SQL error layout to your PowerShell window!
    console.error(" CRITICAL DATABASE EXECUTION CRASH:");
    console.error(error); 
    
    return res.status(500).json({ 
      message: 'Database execution rejected this message insert action.',
      error: error.message 
    });
  }
});

// @desc    Get all messages sent directly to the logged-in user
// @route   GET /api/messages/received
router.get('/received', protect, async (req, res) => {
  try {
    // 1. Target the logged-in user signature reliably
    const userId = req.user?.id || req.user;

    console.log(`📡 Fresh Fetch: Querying inbox rows for receiver ID: ${userId}`);

    // 2. Direct query on the Messages matrix mapping by receiverId
    const inboxMessages = await Message.findAll({
      where: { receiverId: String(userId) }, // Looks for messages sent directly TO you
      include: [
        { 
          model: User, 
          as: 'sender', 
          attributes: ['username', 'email'] 
        },
        { 
          model: Item, 
          attributes: ['id', 'name', 'resalePrice'] 
        }
      ],
      order: [['createdAt', 'DESC']] // Show latest transmissions first
    });

    return res.status(200).json(inboxMessages);
  } catch (error) {
    // Prints clean stack traces to your terminal window to track Sequelize association aliases
    console.error(" GET MESSAGES ERROR:", error);
    return res.status(500).json({ 
      message: 'Error loading incoming messages.', 
      error: error.message 
    });
  }
});

module.exports = router;