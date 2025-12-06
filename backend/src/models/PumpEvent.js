const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PumpEvent = sequelize.define('PumpEvent', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  deviceId: { type: DataTypes.INTEGER, allowNull: false },
  action: { type: DataTypes.ENUM('start', 'stop'), allowNull: false },
  liters: { type: DataTypes.FLOAT, allowNull: true },
  timestamp: { type: DataTypes.DATE, allowNull: false },
}, {
  tableName: 'pump_events',
});

module.exports = PumpEvent;