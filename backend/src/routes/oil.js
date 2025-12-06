const express = require('express');
const Joi = require('joi');
const Reading = require('../models/Reading');
const Device = require('../models/Device');
const { authenticateToken, authenticateDevice } = require('../middleware/auth');
const { sendAlert } = require('../utils/alerts');
const { generateInsights } = require('../utils/aiInsights');

const router = express.Router();

const updateSchema = Joi.object({
  deviceId: Joi.string().required(),
  location: Joi.string().required(),
  level_cm: Joi.number().min(0).required(),
  percentage: Joi.number().min(0).max(100).required(),
  kg_remaining: Joi.number().min(0).required(),
  flow_rate_lpm: Joi.number().min(0).default(0),
  timestamp: Joi.number().required()
});

router.post('/update', authenticateDevice, async (req, res) => {
  try {
    console.log('Received update request:', req.body);
    const { error } = updateSchema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }

    const { deviceId, level_cm, percentage, kg_remaining, flow_rate_lpm } = req.body;

    console.log('Looking for device:', deviceId);
    const device = await Device.findOne({ where: { deviceId } });
    if (!device) {
      console.log('Device not found');
      return res.status(404).json({ message: 'Device not found' });
    }

    // Verify the device matches the authenticated device
    if (device.id !== req.device.id) {
      return res.status(403).json({ message: 'Device token does not match device ID' });
    }

    console.log('Creating reading');
    await Reading.create({ deviceId, level_cm, percentage, kg_remaining, flow_rate_lpm });

    // Update device status
    let status = 'online';
    if (percentage <= 30) status = 'alert';

    console.log('Updating status to:', status);
    await device.update({ status, lastSeen: new Date() });

    // Update pump status based on level and flow
    let pump_status = device.pump_status;
    if (percentage <= 10 && flow_rate_lpm > 0) {
      pump_status = 'on'; // Auto-start pump when low and flow detected
    } else if (percentage >= 80) {
      pump_status = 'off'; // Auto-stop when full
    }
    await device.update({ pump_status });

    // Emit to WebSocket
    const io = req.app.get('io');
    io.emit('oil_update', { deviceId, level_cm, percentage, kg_remaining, flow_rate_lpm, pump_status });

    // Send alerts if critical or low
    if (status === 'alert') {
      const alertStatus = percentage <= 15 ? 'critical' : 'low';
      await sendAlert(device.name, device.location, percentage, alertStatus, new Date().toISOString(), flow_rate_lpm);
    }

    // Send flow rate alerts
    if (flow_rate_lpm > 40) {
      await sendAlert(device.name, device.location, percentage, 'high_flow', new Date().toISOString(), flow_rate_lpm);
    } else if (flow_rate_lpm > 0 && flow_rate_lpm < 5) {
      await sendAlert(device.name, device.location, percentage, 'low_flow', new Date().toISOString(), flow_rate_lpm);
    }

    console.log('Update successful');
    res.json({ message: 'Data updated' });
  } catch (error) {
    console.error('Error in update:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/latest', authenticateToken, async (req, res) => {
  try {
    const { deviceId } = req.query;
    if (deviceId) {
      const reading = await Reading.findLatestByDeviceId(deviceId);
      res.json(reading);
    } else {
      const readings = await Reading.findAllLatest();
      res.json(readings);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { deviceId, range } = req.query;
    let limit = 100;
    if (range === '24h') limit = 288; // 5 min intervals
    else if (range === '7d') limit = 2016; // approx

    const readings = await Reading.findHistoryByDeviceId(deviceId, limit);
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/insights/:deviceId', authenticateToken, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const device = await Device.findOne({ where: { deviceId } });
    if (!device) return res.status(404).json({ message: 'Device not found' });

    // Get historical readings for analysis
    const readings = await Reading.findHistoryByDeviceId(deviceId, 100);
    const insights = generateInsights(readings, device);

    res.json({ device, insights, dataPoints: readings.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;