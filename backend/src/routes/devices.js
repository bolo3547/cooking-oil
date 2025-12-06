const express = require('express');
const Joi = require('joi');
const Device = require('../models/Device');
const PumpEvent = require('../models/PumpEvent');
const { authenticateToken, requireAdmin, authenticateDevice } = require('../middleware/auth');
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

// Device-authenticated pump event logging from firmware
router.post('/pump-event', authenticateDevice, async (req, res) => {
  try {
    const schema = Joi.object({
      deviceId: Joi.string().required(),
      action: Joi.string().valid('start', 'stop').required(),
      liters: Joi.number().min(0).optional(),
      timestamp: Joi.number().required(), // millis since boot from firmware
    });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const device = await Device.findOne({ where: { deviceId: req.body.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    const dt = new Date(req.body.timestamp);
    const event = await PumpEvent.create({
      deviceId: device.id,
      action: req.body.action,
      liters: req.body.liters ?? null,
      timestamp: isNaN(dt.getTime()) ? new Date() : dt,
    });
    res.status(201).json({ id: event.id });
  } catch (err) {
    console.error('Pump event error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin can view pump events for a device
// Admin: paginated pump events with optional date range
router.get('/:deviceId/pump-events', requireAdmin, async (req, res) => {
  try {
    const device = await Device.findOne({ where: { deviceId: req.params.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 200);
    const offset = (page - 1) * limit;

    const where = { deviceId: device.id };
    const from = req.query.from ? new Date(req.query.from) : null;
    const to = req.query.to ? new Date(req.query.to) : null;
    if (from && !isNaN(from)) where.timestamp = { ...(where.timestamp || {}), $gte: from };
    if (to && !isNaN(to)) where.timestamp = { ...(where.timestamp || {}), $lte: to };

    const { count, rows } = await PumpEvent.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      offset,
      limit,
    });
    res.json({ items: rows, total: count, page, limit });
  } catch (err) {
    console.error('List pump events error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Device heartbeat to update lastSeen and status
router.post('/heartbeat', authenticateDevice, async (req, res) => {
  try {
    const schema = Joi.object({ deviceId: Joi.string().required() });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const device = await Device.findOne({ where: { deviceId: req.body.deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    const now = new Date();
    await device.update({ lastSeen: now, status: 'online' });
    res.json({ ok: true, lastSeen: now });
  } catch (err) {
    console.error('Heartbeat error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;