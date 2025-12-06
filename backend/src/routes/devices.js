const express = require('express');
const Joi = require('joi');
const Device = require('../models/Device');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { generateDeviceId, generateDeviceToken } = require('../utils/tokenGenerator');

const router = express.Router();

const deviceSchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  tank_height_cm: Joi.number().positive().required(),
  max_capacity_kg: Joi.number().positive().required()
});

router.use(authenticateToken);

router.post('/register', requireAdmin, async (req, res) => {
  try {
    const { error } = deviceSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const deviceId = generateDeviceId();
    const deviceToken = generateDeviceToken();

    const device = await Device.create({
      ...req.body,
      deviceId,
      deviceToken,
    });

    res.status(201).json({
      id: device.id,
      deviceId,
      deviceToken,
      name: device.name,
      location: device.location,
      tank_height_cm: device.tank_height_cm,
      max_capacity_kg: device.max_capacity_kg,
    });
  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const devices = await Device.findAll();
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:deviceId', async (req, res) => {
  try {
    const device = await Device.findOne({ where: { deviceId: req.params.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });
    res.json(device);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:deviceId', requireAdmin, async (req, res) => {
  try {
    const device = await Device.findOne({ where: { deviceId: req.params.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    const { error } = Joi.object({
      name: Joi.string(),
      location: Joi.string(),
      tank_height_cm: Joi.number().positive(),
      max_capacity_kg: Joi.number().positive()
    }).validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    await device.update(req.body);
    res.json({ message: 'Device updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:deviceId/pump', requireAdmin, async (req, res) => {
  try {
    const device = await Device.findOne({ where: { deviceId: req.params.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    const { pump_status } = req.body;
    if (!['on', 'off', 'maintenance'].includes(pump_status)) {
      return res.status(400).json({ message: 'Invalid pump status' });
    }

    await device.update({ pump_status });
    res.json({ message: 'Pump status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;