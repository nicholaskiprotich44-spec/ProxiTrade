const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  senderId: {
    type: DataTypes.UUID, // Matched to User UUID
    allowNull: false
  },
  receiverId: {
    type: DataTypes.UUID, // Matched to User UUID
    allowNull: false
  },
  itemId: {
    type: DataTypes.UUID, // Changed from INTEGER to UUID to match Items table
    allowNull: false
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false // Defaults to unread when a new message is sent
  }
}, {
  timestamps: true // Automatically tracks createdAt and updatedAt dates for message streams
});

//  CRITICAL: Explicitly define relationships since models are imported individually
Message.associate = (models) => {
  // Links messages back to your item entries
  Message.belongsTo(models.Item, { foreignKey: 'itemId', onDelete: 'CASCADE' });
  
  // Links message profiles back to your user accounts using distinct aliases
  Message.belongsTo(models.User, { as: 'Sender', foreignKey: 'senderId', onDelete: 'CASCADE' });
  Message.belongsTo(models.User, { as: 'Receiver', foreignKey: 'receiverId', onDelete: 'CASCADE' });
};

module.exports = Message;