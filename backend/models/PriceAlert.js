// backend/models/PriceAlert.js
// One alert shown on the "Price drop alerts" page.
//   type 'price_drop' : the seller lowered the price of an item the buyer watches / has in the cart
//   type 'deal'       : a listing priced far below its original price (matches the buyer's deal setting)
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PriceAlert = sequelize.define('PriceAlert', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  itemId: { type: DataTypes.UUID, allowNull: false },
  type: { type: DataTypes.ENUM('price_drop', 'deal'), allowNull: false, defaultValue: 'price_drop' },
  oldPrice: { type: DataTypes.FLOAT, allowNull: true },        // null for 'deal'
  newPrice: { type: DataTypes.FLOAT, allowNull: false },
  dropPercent: { type: DataTypes.FLOAT, allowNull: true },     // how much the price fell (price_drop)
  discountPercent: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 }, // new price vs original price
  seen: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
  indexes: [{ fields: ['userId', 'seen'] }, { fields: ['userId', 'createdAt'] }]
});

module.exports = PriceAlert;
