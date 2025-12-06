const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Mock system health data (in production, this would collect real metrics)
let systemHealth = {
  status: 'healthy',
  uptime: 99.7,
  activeDevices: 8,
  avgResponseTime: 45,
  version: '2.1.0',
  database: 'MySQL 8.0',
  environment: 'Production',
  lastBackup: '2025-11-21T02:00:00Z',
  services: [
    { name: 'API Server', status: 'healthy', uptime: 99.9 },
    { name: 'Database', status: 'healthy', uptime: 99.8 },
    { name: 'WebSocket Server', status: 'healthy', uptime: 99.5 },
    { name: 'Notification Service', status: 'warning', uptime: 98.2 },
    { name: 'Analytics Engine', status: 'healthy', uptime: 99.7 }
  ],
  errorDistribution: [
    { name: '4xx Errors', value: 65 },
    { name: '5xx Errors', value: 15 },
    { name: 'Timeout Errors', value: 12 },
    { name: 'Network Errors', value: 8 }
  ]
};

// Mock performance data
let performanceData = [
  { time: '00:00', cpu: 45, memory: 62, responseTime: 42 },
  { time: '04:00', cpu: 38, memory: 58, responseTime: 38 },
  { time: '08:00', cpu: 72, memory: 75, responseTime: 65 },
  { time: '12:00', cpu: 85, memory: 82, responseTime: 78 },
  { time: '16:00', cpu: 68, memory: 71, responseTime: 52 },
  { time: '20:00', cpu: 55, memory: 65, responseTime: 48 }
];

// Mock alerts
let systemAlerts = [
  {
    id: 1,
    severity: 'warning',
    message: 'High CPU usage detected on API server',
    service: 'API Server',
    timestamp: '2025-11-21T14:30:00Z',
    resolved: false
  },
  {
    id: 2,
    severity: 'info',
    message: 'Scheduled maintenance completed successfully',
    service: 'Database',
    timestamp: '2025-11-21T02:15:00Z',
    resolved: true
  },
  {
    id: 3,
    severity: 'critical',
    message: 'Database connection pool exhausted',
    service: 'Database',
    timestamp: '2025-11-20T16:45:00Z',
    resolved: true
  }
];

router.use(authenticateToken);

// System health overview
router.get('/health', (req, res) => {
  try {
    res.json(systemHealth);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Performance metrics
router.get('/performance', (req, res) => {
  try {
    // Add current timestamp data
    const now = new Date();
    const currentHour = now.getHours().toString().padStart(2, '0') + ':00';

    // Simulate real-time data by updating the last entry
    performanceData[performanceData.length - 1] = {
      ...performanceData[performanceData.length - 1],
      time: currentHour,
      cpu: Math.floor(Math.random() * 30) + 40,
      memory: Math.floor(Math.random() * 20) + 60,
      responseTime: Math.floor(Math.random() * 20) + 35
    };

    res.json(performanceData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// System alerts
router.get('/alerts', (req, res) => {
  try {
    // Filter by resolved status if specified
    let filteredAlerts = systemAlerts;
    if (req.query.resolved !== undefined) {
      const resolved = req.query.resolved === 'true';
      filteredAlerts = systemAlerts.filter(alert => alert.resolved === resolved);
    }

    // Sort by timestamp (newest first)
    filteredAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(filteredAlerts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Resolve alert
router.patch('/alerts/:id/resolve', requireAdmin, (req, res) => {
  try {
    const alertId = parseInt(req.params.id);
    const alert = systemAlerts.find(a => a.id === alertId);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    alert.resolved = true;
    alert.resolvedAt = new Date().toISOString();
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// System logs
router.get('/logs', requireAdmin, (req, res) => {
  try {
    const mockLogs = [
      {
        id: 1,
        level: 'INFO',
        message: 'User login successful',
        service: 'Auth Service',
        timestamp: '2025-11-21T15:30:00Z',
        userId: 'user123'
      },
      {
        id: 2,
        level: 'WARN',
        message: 'High memory usage detected',
        service: 'API Server',
        timestamp: '2025-11-21T15:25:00Z'
      },
      {
        id: 3,
        level: 'ERROR',
        message: 'Database connection timeout',
        service: 'Database',
        timestamp: '2025-11-21T15:20:00Z'
      },
      {
        id: 4,
        level: 'INFO',
        message: 'Maintenance task completed',
        service: 'Scheduler',
        timestamp: '2025-11-21T15:15:00Z'
      }
    ];

    // Filter by level if specified
    let filteredLogs = mockLogs;
    if (req.query.level) {
      filteredLogs = mockLogs.filter(log => log.level === req.query.level.toUpperCase());
    }

    // Filter by service if specified
    if (req.query.service) {
      filteredLogs = filteredLogs.filter(log => log.service === req.query.service);
    }

    res.json(filteredLogs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// System metrics for monitoring
router.get('/metrics', requireAdmin, (req, res) => {
  try {
    const metrics = {
      requests: {
        total: 15420,
        perSecond: 2.3,
        avgResponseTime: 45,
        errorRate: 0.8
      },
      database: {
        connections: 12,
        queryTime: 23,
        slowQueries: 3,
        connectionPoolUsage: 75
      },
      cache: {
        hitRate: 94.2,
        size: '2.3GB',
        evictions: 45
      },
      storage: {
        used: '45.2GB',
        available: '154.8GB',
        usagePercent: 22.6
      }
    };

    res.json(metrics);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// System backup status
router.get('/backup', requireAdmin, (req, res) => {
  try {
    const backupStatus = {
      lastBackup: '2025-11-21T02:00:00Z',
      status: 'successful',
      size: '2.4GB',
      duration: '45 minutes',
      nextScheduled: '2025-11-22T02:00:00Z',
      retention: '30 days',
      locations: ['Local Storage', 'Cloud Storage', 'Offsite']
    };

    res.json(backupStatus);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Trigger manual backup (admin only)
router.post('/backup', requireAdmin, (req, res) => {
  try {
    // In a real system, this would trigger an actual backup
    const backupJob = {
      id: Date.now(),
      status: 'running',
      startedAt: new Date().toISOString(),
      type: 'manual'
    };

    res.status(202).json({
      message: 'Backup initiated',
      jobId: backupJob.id
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;