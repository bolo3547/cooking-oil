const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Reading = sequelize.define('Reading', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  deviceId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  level_cm: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  percentage: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  kg_remaining: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  flow_rate_lpm: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
}, {
  timestamps: true,
});

// Static methods
Reading.findLatestByDeviceId = async function(deviceId) {
  return await this.findOne({
    where: { deviceId },
    order: [['createdAt', 'DESC']],
  });
};

Reading.findHistoryByDeviceId = async function(deviceId, limit = 100) {
  return await this.findAll({
    where: { deviceId },
    order: [['createdAt', 'DESC']],
    limit,
  });
};

Reading.findAllLatest = async function() {
  // Get latest reading for each device
  const readings = await sequelize.query(`
    SELECT r1.* FROM readings r1
    INNER JOIN (
      SELECT deviceId, MAX(createdAt) as max_createdAt
      FROM readings
      GROUP BY deviceId
    ) r2 ON r1.deviceId = r2.deviceId AND r1.createdAt = r2.max_createdAt
  `, { type: sequelize.QueryTypes.SELECT });
  return readings;
};

module.exports = Reading;