const express = require('express');
const router = express.Router();
const { Message, User } = require('../models'); // Pulls your existing Message model
const { protect } = require('../middleware/auth');

// @desc    Get all unread messages sent TO the logged-in user
// @route   GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const inboundMessages = await Message.findAll({
      where: { 
        receiverId: req.user.id, // 🔒 Only fetch messages sent TO the logged-in user
        isRead: false            // Only fetch unread messages
      },
      include: [{
        model: User,
        as: 'sender',
        attributes: ['username'] // Get the username of the person who sent it
      }],
      order: [['createdAt', 'DESC']] // Newest messages first
    });

    // Remap the data so the frontend Home.jsx can read it cleanly using your existing layout
    const notifications = inboundMessages.map(msg => ({
      id: msg.id,
      itemId: msg.itemId,
      senderId: msg.senderId,
      messageText: msg.content.length > 35 ? `${msg.content.substring(0, 35)}...` : msg.content,
      sender: msg.sender
    }));

    return res.status(200).json(notifications);
  } catch (error) {
    console.error("Notification Fetch Error:", error.message);
    return res.status(500).json({ message: 'Failed to retrieve messages.' });
  }
});

// @desc    Mark a specific message notification as read when clicked
// @route   PUT /api/notifications/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const message = await Message.findOne({
      where: { id: req.params.id, receiverId: req.user.id }
    });
    
    if (!message) return res.status(404).json({ message: 'Message alert not found.' });

    await message.update({ isRead: true }); // Updates the column directly in Messages table
    return res.status(200).json({ message: 'Alert marked as read.' });
  } catch (error) {
    return res.status(500).json({ message: 'Update error.' });
  }
});

module.exports = router;