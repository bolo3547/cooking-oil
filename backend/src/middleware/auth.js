const jwt = require('jsonwebtoken');
const Device = require('../models/Device');

const authenticateToken = (req, res, next) => {
  // Expect Authorization header: "Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // No token -> Not authenticated (401)
  if (!token) return res.status(401).json({ message: 'Access token required' });

  // Verify token. If verification fails (invalid/expired) -> 401 (unauthorized)
  // Previously this returned 403 which indicated 'forbidden' and caused confusion.
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

const authenticateDevice = async (req, res, next) => {
  const deviceToken = req.headers['x-device-token'];
  if (!deviceToken) {
    return res.status(401).json({ message: 'X-DEVICE-TOKEN header required' });
  }

  try {
    const device = await Device.findOne({ where: { deviceToken } });
    if (!device) {
      return res.status(401).json({ message: 'Invalid device token' });
    }
    req.device = device;
    next();
  } catch (error) {
    console.error('Device authentication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { authenticateToken, requireAdmin, authenticateDevice };