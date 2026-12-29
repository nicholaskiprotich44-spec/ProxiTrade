// backend/models/AlertSetting.js
// Each buyer's alert preferences. A row is created the first time they open the alerts page.
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AlertSetting = sequelize.define('AlertSetting', {
  userId: { type: DataTypes.UUID, primaryKey: true },
  minDropPercent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },   // ignore price cuts smaller than this
  dealPercent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 40 },     // "deal" = at least this % below original
  dealAlerts: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }     // alert me about new deals
});

module.exports = AlertSetting;
