// backend/models/Cart.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database'); 

const Cart = sequelize.define('Cart', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4, // Generates secure string UUIDs automatically
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID, //  CHANGED FROM INTEGER TO UUID
    allowNull: false,
    references: {
      model: 'Users', 
      key: 'id'
    }
  },
  itemId: {
    type: DataTypes.UUID, //  CHANGED FROM INTEGER TO UUID
    allowNull: false,
    references: {
      model: 'Items', 
      key: 'id'
    }
  }
}, {
  tableName: 'Carts',
  timestamps: true 
});

module.exports = Cart;