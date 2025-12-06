const express = require('express');
const Joi = require('joi');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// In-memory storage for maintenance tasks (in production, use database)
let maintenanceTasks = [
  {
    id: 1,
    deviceId: 'TANK_MAIN_1',
    type: 'inspection',
    priority: 'high',
    status: 'pending',
    scheduledDate: '2025-11-25T10:00:00Z',
    description: 'Monthly inspection and calibration check',
    assignedTo: 'John Doe',
    createdAt: '2025-11-21T08:00:00Z'
  },
  {
    id: 2,
    deviceId: 'TANK_MAIN_2',
    type: 'cleaning',
    priority: 'medium',
    status: 'in_progress',
    scheduledDate: '2025-11-22T14:00:00Z',
    description: 'Deep cleaning and filter replacement',
    assignedTo: 'Jane Smith',
    createdAt: '2025-11-20T09:00:00Z'
  }
];

const maintenanceTaskSchema = Joi.object({
  deviceId: Joi.string().required(),
  type: Joi.string().valid('inspection', 'cleaning', 'repair', 'calibration', 'replacement').required(),
  priority: Joi.string().valid('low', 'medium', 'high').required(),
  scheduledDate: Joi.date().iso().required(),
  description: Joi.string().required(),
  assignedTo: Joi.string().optional()
});

router.use(authenticateToken);

// Get all maintenance tasks
router.get('/tasks', (req, res) => {
  try {
    // Filter by status if provided
    let filteredTasks = maintenanceTasks;
    if (req.query.status) {
      filteredTasks = maintenanceTasks.filter(task => task.status === req.query.status);
    }

    // Filter by device if provided
    if (req.query.deviceId) {
      filteredTasks = filteredTasks.filter(task => task.deviceId === req.query.deviceId);
    }

    res.json(filteredTasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new maintenance task
router.post('/tasks', requireAdmin, (req, res) => {
  try {
    const { error } = maintenanceTaskSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const newTask = {
      id: maintenanceTasks.length + 1,
      ...req.body,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    maintenanceTasks.push(newTask);
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update maintenance task status
router.patch('/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = maintenanceTasks.find(t => t.id === taskId);

    if (!task) {
      return res.status(404).json({ message: 'Maintenance task not found' });
    }

    // Update allowed fields
    const allowedUpdates = ['status', 'assignedTo', 'description', 'scheduledDate'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // Add completion timestamp if status changed to completed
    if (req.body.status === 'completed' && !task.completedAt) {
      task.completedAt = new Date().toISOString();
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete maintenance task (admin only)
router.delete('/tasks/:id', requireAdmin, (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const taskIndex = maintenanceTasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).json({ message: 'Maintenance task not found' });
    }

    maintenanceTasks.splice(taskIndex, 1);
    res.json({ message: 'Maintenance task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get maintenance statistics
router.get('/stats', (req, res) => {
  try {
    const stats = {
      total: maintenanceTasks.length,
      pending: maintenanceTasks.filter(t => t.status === 'pending').length,
      in_progress: maintenanceTasks.filter(t => t.status === 'in_progress').length,
      completed: maintenanceTasks.filter(t => t.status === 'completed').length,
      overdue: maintenanceTasks.filter(t => {
        return t.status !== 'completed' && new Date(t.scheduledDate) < new Date();
      }).length,
      by_priority: {
        high: maintenanceTasks.filter(t => t.priority === 'high').length,
        medium: maintenanceTasks.filter(t => t.priority === 'medium').length,
        low: maintenanceTasks.filter(t => t.priority === 'low').length
      },
      by_type: {
        inspection: maintenanceTasks.filter(t => t.type === 'inspection').length,
        cleaning: maintenanceTasks.filter(t => t.type === 'cleaning').length,
        repair: maintenanceTasks.filter(t => t.type === 'repair').length,
        calibration: maintenanceTasks.filter(t => t.type === 'calibration').length,
        replacement: maintenanceTasks.filter(t => t.type === 'replacement').length
      }
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;