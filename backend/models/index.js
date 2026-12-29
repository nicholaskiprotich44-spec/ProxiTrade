// backend/models/index.js
const { sequelize } = require('../config/database');
const User = require('./User');
const Item = require('./Item');
const Message = require('./Message');
const Cart = require('./Cart'); // Imported the new Cart model
const Review = require('./Review'); // Buyer ratings of suppliers
const PriceWatch = require('./PriceWatch'); // Items a buyer watches for price drops
const PriceAlert = require('./PriceAlert'); // Price drop / deal alerts
const AlertSetting = require('./AlertSetting'); // Buyer alert preferences

// --- USER & ITEM ASSOCIATIONS ---
User.hasMany(Item, { foreignKey: 'userId', onDelete: 'CASCADE' });
Item.belongsTo(User, { foreignKey: 'userId' });

// --- MESSAGE ASSOCIATIONS ---
// Standardized aliases to lowercase 'sentMessages' and 'receivedMessages'
User.hasMany(Message, { as: 'sentMessages', foreignKey: 'senderId' });
User.hasMany(Message, { as: 'receivedMessages', foreignKey: 'receiverId' });

// Messages are tied to a specific Item
Item.hasMany(Message, { foreignKey: 'itemId', onDelete: 'CASCADE' });
Message.belongsTo(Item, { foreignKey: 'itemId' });

// CRITICAL: Standardized to lowercase 'sender' and 'receiver' to match your architectural patterns
Message.belongsTo(User, { as: 'sender', foreignKey: 'senderId' });
Message.belongsTo(User, { as: 'receiver', foreignKey: 'receiverId' });

// --- SHOPPING CART ASSOCIATIONS ---
// Links a User to many Cart records (A user can have multiple items in their cart)
User.hasMany(Cart, { foreignKey: 'userId', onDelete: 'CASCADE' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// Links an Item to Cart records (An item can be added to multiple users' carts)
Item.hasMany(Cart, { foreignKey: 'itemId', onDelete: 'CASCADE' });

//  THE CRITICAL HANDSHAKE: Explicitly registers the alias with your database engine
Cart.belongsTo(Item, { as: 'item', foreignKey: 'itemId' }); // Alias 'item' matches what your Workspace frontend checks for!

// --- SUPPLIER REVIEW ASSOCIATIONS ---
// supplierId = the seller being rated, reviewerId = the buyer who rated
User.hasMany(Review, { as: 'reviewsReceived', foreignKey: 'supplierId', onDelete: 'CASCADE' });
Review.belongsTo(User, { as: 'supplier', foreignKey: 'supplierId' });
User.hasMany(Review, { as: 'reviewsWritten', foreignKey: 'reviewerId', onDelete: 'CASCADE' });
Review.belongsTo(User, { as: 'reviewer', foreignKey: 'reviewerId' });

// The buyer recorded when a seller closes a deal (no DB constraint, so deleting a buyer never blocks anything)
Item.belongsTo(User, { as: 'buyer', foreignKey: 'buyerId', constraints: false });

// --- PRICE ALERT ASSOCIATIONS ---
User.hasMany(PriceWatch, { foreignKey: 'userId', onDelete: 'CASCADE' });
Item.hasMany(PriceWatch, { foreignKey: 'itemId', onDelete: 'CASCADE' });
PriceWatch.belongsTo(Item, { as: 'item', foreignKey: 'itemId' });
User.hasMany(PriceAlert, { foreignKey: 'userId', onDelete: 'CASCADE' });
Item.hasMany(PriceAlert, { foreignKey: 'itemId', onDelete: 'CASCADE' });
PriceAlert.belongsTo(Item, { as: 'item', foreignKey: 'itemId' });

// Export the raw connection manager alongside the structural objects array matrix
module.exports = { 
  sequelize, 
  User, 
  Item, 
  Message,
  Cart, // Exported Cart for use in your controllers
  Review,
  PriceWatch,
  PriceAlert,
  AlertSetting
};