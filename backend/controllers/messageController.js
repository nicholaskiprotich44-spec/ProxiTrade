const { Message, User } = require('../models');
const { Op } = require('sequelize'); //  CRITICAL: Import operators for secure filtering

const getChatHistory = async (req, res) => {
  try {
    const { itemId } = req.params;
    //  Extract current user ID from the auth gatekeeper middleware session
    const currentUserId = req.user?.id || req.user; 

    const messages = await Message.findAll({
      where: {
        itemId,
        //  SECURITY GUARD: Ensure the message belongs strictly to this user's private thread
        [Op.or]: [
          { senderId: currentUserId },
          { receiverId: currentUserId }
        ]
      },
      include: [
        { 
          model: User, 
          as: 'sender', 
          attributes: ['id', 'username'] 
        },
        { 
          model: User, 
          as: 'receiver', 
          attributes: ['id', 'username'] 
        }
      ],
      order: [['createdAt', 'ASC']] // Oldest messages first so the chat flows downward naturally
    });

    //  Wrapped inside an object so chatResponse.data.messages matches the React file perfectly
    return res.status(200).json({ messages });
  } catch (error) {
    console.error(" getChatHistory failed:", error);
    return res.status(500).json({ 
      message: "Error fetching chat history", 
      error: error.message 
    });
  }
};

module.exports = { getChatHistory };