// backend/models/PriceWatch.js
// An item a buyer is "watching" for price drops. One row per buyer per item.
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PriceWatch = sequelize.define('PriceWatch', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  itemId: { type: DataTypes.UUID, allowNull: false },
  priceWhenWatched: { type: DataTypes.FLOAT, allowNull: true }
}, {
  indexes: [{ unique: true, fields: ['userId', 'itemId'] }]
});

module.exports = PriceWatch;
