// backend/models/Review.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// A buyer's star rating (1-5) and comment about a supplier.
// One review per buyer per supplier (the buyer can edit it later).
const Review = sequelize.define('Review', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  supplierId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  reviewerId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // true when the reviewer really dealt with this supplier (recorded purchase, or a chat with them)
  verified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  indexes: [
    { unique: true, fields: ['supplierId', 'reviewerId'] },
    { fields: ['supplierId'] }
  ]
});

module.exports = Review;
