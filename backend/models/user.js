const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  // === 1. ATTRIBUTES / FIELDS BLOCK ===
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isEmail: true }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true // Nullable for Google Sign-In accounts
  },
  profileImage: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  accountType: {
    type: DataTypes.ENUM('casual', 'pro'),
    defaultValue: 'casual'
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  // Set only for accounts created or linked through "Continue with Google"
  googleId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      is: {
        args: [/^\+?[1-9]\d{1,14}$|^0[1-9]\d{8}$/],
        msg: "Please provide a valid phone number."
      }
    }
  }
}, {
  // === 2. OPTIONS BLOCK (Indexes & Hooks go here) ===
  indexes: [
    { unique: true, fields: ['username'] },
    { unique: true, fields: ['email'] },
    { unique: true, fields: ['googleId'] },
    { unique: true, fields: ['phoneNumber'] },
    { fields: ['accountType'] },
    { fields: ['location'] }
  ],
  hooks: {
    // This handles hashing for NEW users
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    // This handles hashing if the password is CHANGED later
    beforeUpdate: async (user) => {
      if (user.changed('password') && user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

module.exports = User;