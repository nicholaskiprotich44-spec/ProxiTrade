const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Message, Item, User } = require('../models/index');
const { protect } = require('../middleware/auth');

// @desc    Get chat history for a specific marketplace item
// @route   GET /api/negotiations/:itemId
router.get('/:itemId', protect, async (req, res) => {
  try {
    const { itemId } = req.params;
    const currentUserId = req.user.id;

    const item = await Item.findByPk(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item listing not found in Proxitrade database matrix.' });
    }

    let targetBuyerId = req.query.buyerId;
    let searchConditions = { itemId };

    if (item.userId === currentUserId) {
      // If CURRENT USER is the owner, look for messages between them and the specific active buyer
      if (!targetBuyerId) {
        // Fallback: Find the most recent message for this item to auto-detect the active buyer
        const latestMsg = await Message.findOne({
          where: { itemId },
          order: [['createdAt', 'DESC']]
        });
        
        if (latestMsg) {
          targetBuyerId = latestMsg.senderId === currentUserId ? latestMsg.receiverId : latestMsg.senderId;
        } else {
          // No messages exist yet
          return res.status(200).json({ messages: [] });
        }
      }
      
      searchConditions[Op.and] = [
        { senderId: { [Op.in]: [currentUserId, targetBuyerId] } },
        { receiverId: { [Op.in]: [currentUserId, targetBuyerId] } }
      ];
    } else {
      // If CURRENT USER is a buyer, isolate the stream between them and the listing owner
      searchConditions[Op.and] = [
        { senderId: { [Op.in]: [currentUserId, item.userId] } },
        { receiverId: { [Op.in]: [currentUserId, item.userId] } }
      ];
    }

    const messages = await Message.findAll({
      where: searchConditions,
      include: [
        { model: User, as: 'sender', attributes: ['username', 'email'] },
        { model: User, as: 'receiver', attributes: ['username', 'email'] }
      ],
      order: [['createdAt', 'ASC']]
    });

    return res.status(200).json({ messages });
  } catch (error) {
    console.error(" GET /api/negotiations CRITICAL ROUTE BREAKDOWN:", error);
    return res.status(500).json({ message: 'Failed to safely retrieve negotiation stream pipeline.', error: error.message });
  }
});

// @desc    Send a message inside a negotiation thread
// @route   POST /api/negotiations/:itemId
router.post('/:itemId', protect, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { content, receiverId } = req.body;
    const currentUserId = req.user.id;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Validation mismatch: Cannot transmit blank text.' });
    }

    if (!receiverId) {
      return res.status(400).json({ message: 'Routing identity validation failure: Missing target receiverId parameter.' });
    }

    const newMessage = await Message.create({
      content: content.trim(),
      senderId: currentUserId,
      receiverId,
      itemId,
      isRead: false
    });

    // Fetch message again to load user model associations for the frontend state engine tracking
    const fullMessage = await Message.findByPk(newMessage.id, {
      include: [
        { model: User, as: 'sender', attributes: ['username', 'email'] },
        { model: User, as: 'receiver', attributes: ['username', 'email'] }
      ]
    });

    return res.status(201).json(fullMessage);
  } catch (error) {
    console.error(" POST /api/negotiations CRITICAL ROUTE BREAKDOWN:", error);
    return res.status(500).json({ message: 'Transmission engine failed to store message.', error: error.message });
  }
});

module.exports = router;