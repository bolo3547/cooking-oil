const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('admin', 'viewer'),
    defaultValue: 'viewer',
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  timestamps: true,
});

User.beforeCreate(async (user) => {
  if (user.password) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

// Instance methods
User.prototype.verifyPassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

// Static methods
User.findByEmail = async function(email) {
  return await this.findOne({ where: { email } });
};

User.findById = async function(id) {
  return await this.findOne({ where: { id } });
};

User.findAllUsers = async function() {
  return await this.findAll();
};

module.exports = User;