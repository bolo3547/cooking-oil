const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Mock compliance data (in production, this would be real compliance tracking)
let complianceStatus = {
  overallScore: 94,
  lastUpdated: '2025-11-21T08:00:00Z',
  categories: [
    {
      name: 'Data Security',
      status: 'compliant',
      score: 98,
      lastCheck: '2025-11-20T10:00:00Z',
      nextCheck: '2025-11-27T10:00:00Z',
      issues: 0
    },
    {
      name: 'Environmental Compliance',
      status: 'compliant',
      score: 96,
      lastCheck: '2025-11-19T14:00:00Z',
      nextCheck: '2025-11-26T14:00:00Z',
      issues: 0
    },
    {
      name: 'Operational Safety',
      status: 'warning',
      score: 89,
      lastCheck: '2025-11-18T09:00:00Z',
      nextCheck: '2025-11-25T09:00:00Z',
      issues: 2
    },
    {
      name: 'Regulatory Reporting',
      status: 'compliant',
      score: 95,
      lastCheck: '2025-11-17T16:00:00Z',
      nextCheck: '2025-11-24T16:00:00Z',
      issues: 0
    }
  ],
  regulations: [
    {
      id: 1,
      name: 'Zambia Environmental Protection Act',
      description: 'Environmental impact assessment and monitoring requirements',
      compliance: 'compliant',
      dueDate: '2025-12-31T23:59:59Z',
      lastSubmission: '2025-06-30T23:59:59Z'
    },
    {
      id: 2,
      name: 'ISO 14001 Environmental Management',
      description: 'International environmental management standard',
      compliance: 'compliant',
      dueDate: '2025-11-30T23:59:59Z',
      lastSubmission: '2025-05-31T23:59:59Z'
    },
    {
      id: 3,
      name: 'OHSAS 18001 Occupational Health & Safety',
      description: 'Workplace health and safety management system',
      compliance: 'warning',
      dueDate: '2025-11-25T23:59:59Z',
      lastSubmission: '2025-05-25T23:59:59Z'
    }
  ],
  auditLogs: [
    {
      id: 1,
      timestamp: '2025-11-21T15:30:00Z',
      user: 'admin@example.com',
      action: 'UPDATE',
      resource: 'Device Configuration',
      details: 'Updated sensor calibration for TANK_MAIN_1',
      ipAddress: '192.168.1.100'
    },
    {
      id: 2,
      timestamp: '2025-11-21T14:45:00Z',
      user: 'operator@example.com',
      action: 'CREATE',
      resource: 'Maintenance Task',
      details: 'Scheduled quarterly inspection for all tanks',
      ipAddress: '192.168.1.101'
    },
    {
      id: 3,
      timestamp: '2025-11-21T13:20:00Z',
      user: 'admin@example.com',
      action: 'DELETE',
      resource: 'User Account',
      details: 'Removed inactive user account',
      ipAddress: '192.168.1.100'
    },
    {
      id: 4,
      timestamp: '2025-11-21T12:15:00Z',
      user: 'system',
      action: 'UPDATE',
      resource: 'System Backup',
      details: 'Automated daily backup completed successfully',
      ipAddress: '127.0.0.1'
    }
  ]
};

// Mock reports data
let reports = [
  {
    id: 1,
    name: 'Monthly Operations Report - October 2025',
    type: 'monthly',
    period: 'October 2025',
    status: 'completed',
    generatedAt: '2025-11-01T09:00:00Z',
    size: '2.4 MB',
    format: 'PDF'
  },
  {
    id: 2,
    name: 'Quarterly Compliance Report - Q3 2025',
    type: 'quarterly',
    period: 'Q3 2025',
    status: 'completed',
    generatedAt: '2025-10-01T10:30:00Z',
    size: '4.1 MB',
    format: 'PDF'
  },
  {
    id: 3,
    name: 'Environmental Impact Assessment - 2025',
    type: 'annual',
    period: '2025',
    status: 'processing',
    generatedAt: '2025-11-21T08:00:00Z',
    size: 'Pending',
    format: 'PDF'
  }
];

router.use(authenticateToken);

// Get compliance status
router.get('/status', (req, res) => {
  try {
    res.json(complianceStatus);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports list
router.get('/reports', (req, res) => {
  try {
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate new report
router.post('/reports/generate', requireAdmin, (req, res) => {
  try {
    const { type } = req.body;

    const reportTypes = {
      monthly: 'Monthly Operations Report',
      quarterly: 'Quarterly Compliance Report',
      annual: 'Annual Environmental Report'
    };

    const periods = {
      monthly: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      quarterly: `Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${new Date().getFullYear()}`,
      annual: new Date().getFullYear().toString()
    };

    const newReport = {
      id: reports.length + 1,
      name: `${reportTypes[type]} - ${periods[type]}`,
      type,
      period: periods[type],
      status: 'processing',
      generatedAt: new Date().toISOString(),
      size: 'Generating...',
      format: 'PDF'
    };

    reports.unshift(newReport);

    // Simulate report generation (in real app, this would be async)
    setTimeout(() => {
      newReport.status = 'completed';
      newReport.size = `${(Math.random() * 5 + 1).toFixed(1)} MB`;
    }, 5000);

    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Download report
router.get('/reports/:id/download', (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const report = reports.find(r => r.id === reportId);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    if (report.status !== 'completed') {
      return res.status(400).json({ message: 'Report is not ready for download' });
    }

    // In a real application, this would stream the actual file
    res.json({
      message: 'Report download initiated',
      reportId: report.id,
      filename: report.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.pdf'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get compliance violations/issues
router.get('/violations', (req, res) => {
  try {
    const violations = [
      {
        id: 1,
        category: 'Operational Safety',
        severity: 'medium',
        description: 'Monthly safety inspection overdue for Tank 2',
        detectedAt: '2025-11-18T09:00:00Z',
        dueDate: '2025-11-25T09:00:00Z',
        status: 'open',
        assignedTo: 'Safety Officer'
      },
      {
        id: 2,
        category: 'Environmental Compliance',
        severity: 'low',
        description: 'Waste disposal documentation incomplete',
        detectedAt: '2025-11-15T14:00:00Z',
        dueDate: '2025-11-30T17:00:00Z',
        status: 'in_progress',
        assignedTo: 'Environmental Coordinator'
      }
    ];

    res.json(violations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update compliance violation status
router.patch('/violations/:id', requireAdmin, (req, res) => {
  try {
    const violationId = parseInt(req.params.id);
    // In a real app, this would update the actual violation
    res.json({
      id: violationId,
      status: req.body.status,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get compliance certificates
router.get('/certificates', (req, res) => {
  try {
    const certificates = [
      {
        id: 1,
        name: 'ISO 14001 Environmental Management',
        issuer: 'International Organization for Standardization',
        issueDate: '2024-03-15T00:00:00Z',
        expiryDate: '2027-03-15T00:00:00Z',
        status: 'active',
        certificateNumber: 'ISO14001-2024-001'
      },
      {
        id: 2,
        name: 'Zambia Environmental License',
        issuer: 'Zambia Environmental Management Agency',
        issueDate: '2024-01-01T00:00:00Z',
        expiryDate: '2026-12-31T00:00:00Z',
        status: 'active',
        certificateNumber: 'ZEMA-2024-EL-0456'
      },
      {
        id: 3,
        name: 'OHSAS 18001 Certification',
        issuer: 'British Standards Institution',
        issueDate: '2023-11-01T00:00:00Z',
        expiryDate: '2026-11-01T00:00:00Z',
        status: 'expiring_soon',
        certificateNumber: 'OHSAS-2023-789'
      }
    ];

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Compliance dashboard metrics
router.get('/dashboard', (req, res) => {
  try {
    const dashboard = {
      complianceScore: 94,
      openViolations: 2,
      expiringCertificates: 1,
      upcomingAudits: 3,
      lastAuditDate: '2025-10-15T00:00:00Z',
      nextAuditDate: '2026-04-15T00:00:00Z',
      complianceTrend: [
        { month: 'Aug', score: 92 },
        { month: 'Sep', score: 94 },
        { month: 'Oct', score: 96 },
        { month: 'Nov', score: 94 }
      ]
    };

    res.json(dashboard);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;