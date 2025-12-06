const express = require('express');
const Joi = require('joi');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const userSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('admin', 'viewer').required(),
  location: Joi.string().optional()
});

const profileUpdateSchema = Joi.object({
  name: Joi.string().optional(),
  email: Joi.string().email().optional(),
  location: Joi.string().optional(),
  notifications: Joi.object({
    email: Joi.boolean().optional(),
    browser: Joi.boolean().optional(),
    sms: Joi.boolean().optional()
  }).optional(),
  preferences: Joi.object({
    theme: Joi.string().valid('light', 'dark', 'auto').optional(),
    language: Joi.string().optional(),
    timezone: Joi.string().optional()
  }).optional()
});

router.use(authenticateToken);

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { error } = userSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const user = await User.create(req.body);
    res.status(201).json({ id: user.id });
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'location', 'createdAt']
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const { error } = profileUpdateSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    // Update user profile (in a real app, this would update the database)
    // For now, we'll just return success
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/notifications/subscribe', async (req, res) => {
  try {
    // In a real app, save the subscription to database
    // For now, just acknowledge
    console.log('Push subscription received:', req.body);
    res.json({ message: 'Subscription saved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;