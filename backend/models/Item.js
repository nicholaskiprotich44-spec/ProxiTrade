const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Item = sequelize.define('Item', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  originalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  resalePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  ageInMonths: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  condition: {
    type: DataTypes.ENUM('New', 'Like New', 'Good', 'Fair'),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  // --- NEW FIELDS FOR IMAGE GALLERY ---
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING), // Stores multiple Cloudinary URLs
    allowNull: true,
    defaultValue: []
  },
  // --- NEW FIELDS FOR LOCATION TAGS ---
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true
  },
  // --- STOCK / DEAL TRACKING (an item marked out of stock counts as a closed deal) ---
  // The price before the seller's latest cut, and when it happened. Used by the Home "Price drops" section.
  previousPrice: {
    type: DataTypes.FLOAT,
    allowNull: true,
    defaultValue: null
  },
  priceDroppedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null
  },
  inStock: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  soldAt: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null
  },
  // What kind of thing this is (Furniture, Electronics...). Worked out from the name when the item is listed.
  category: {
    type: DataTypes.STRING(40),
    allowNull: true,
    defaultValue: null
  },
  // optional: the buyer the seller picked when closing the deal (makes that buyer's review "verified")
  buyerId: {
    type: DataTypes.UUID,
    allowNull: true,
    defaultValue: null
  }
});

module.exports = Item;