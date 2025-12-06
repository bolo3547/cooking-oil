const crypto = require('crypto');

function generateDeviceId() {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
}

function generateDeviceToken() {
  return crypto.randomBytes(32).toString('hex');
}

module.exports = {
  generateDeviceId,
  generateDeviceToken,
};