const express = require('express');
const Joi = require('joi');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// In-memory storage for inventory (in production, use database)
let inventoryItems = [
  {
    id: 1,
    name: 'Premium Cooking Oil',
    currentStock: 1500,
    minimumStock: 500,
    unitPrice: 2.50,
    location: 'Warehouse A',
    supplierId: 1,
    lastUpdated: '2025-11-21T08:00:00Z'
  },
  {
    id: 2,
    name: 'Standard Cooking Oil',
    currentStock: 800,
    minimumStock: 300,
    unitPrice: 1.80,
    location: 'Warehouse B',
    supplierId: 2,
    lastUpdated: '2025-11-21T08:00:00Z'
  },
  {
    id: 3,
    name: 'Organic Cooking Oil',
    currentStock: 200,
    minimumStock: 100,
    unitPrice: 4.20,
    location: 'Warehouse A',
    supplierId: 1,
    lastUpdated: '2025-11-21T08:00:00Z'
  }
];

let suppliers = [
  {
    id: 1,
    name: 'Global Oil Suppliers Ltd',
    contactPerson: 'Michael Johnson',
    phone: '+260-211-123456',
    email: 'michael@globaloil.com',
    address: 'Plot 123, Industrial Area, Lusaka',
    status: 'active',
    rating: 5,
    contractStart: '2024-01-01',
    paymentTerms: 'Net 30 days'
  },
  {
    id: 2,
    name: 'Zambia Oil Distributors',
    contactPerson: 'Sarah Banda',
    phone: '+260-211-654321',
    email: 'sarah@zambiaoil.com',
    address: 'Plot 456, Commerce Park, Lusaka',
    status: 'active',
    rating: 4,
    contractStart: '2024-03-15',
    paymentTerms: 'Net 45 days'
  }
];

let purchaseOrders = [
  {
    id: 1,
    supplierId: 1,
    supplierName: 'Global Oil Suppliers Ltd',
    itemId: 1,
    itemName: 'Premium Cooking Oil',
    quantity: 2000,
    unitPrice: 2.50,
    totalAmount: 5000.00,
    orderDate: '2025-11-20T10:00:00Z',
    expectedDelivery: '2025-11-25T10:00:00Z',
    status: 'in_transit',
    notes: 'Urgent restock for Main Tank 1'
  },
  {
    id: 2,
    supplierId: 2,
    supplierName: 'Zambia Oil Distributors',
    itemId: 2,
    itemName: 'Standard Cooking Oil',
    quantity: 1500,
    unitPrice: 1.80,
    totalAmount: 2700.00,
    orderDate: '2025-11-18T14:00:00Z',
    expectedDelivery: '2025-11-23T14:00:00Z',
    status: 'delivered',
    notes: 'Regular monthly supply'
  }
];

router.use(authenticateToken);

// Inventory Items Routes
router.get('/items', (req, res) => {
  try {
    res.json(inventoryItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/items', requireAdmin, (req, res) => {
  try {
    const newItem = {
      id: inventoryItems.length + 1,
      ...req.body,
      lastUpdated: new Date().toISOString()
    };
    inventoryItems.push(newItem);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/items/:id', requireAdmin, (req, res) => {
  try {
    const itemId = parseInt(req.params.id);
    const item = inventoryItems.find(i => i.id === itemId);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    Object.assign(item, req.body, { lastUpdated: new Date().toISOString() });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Suppliers Routes
router.get('/suppliers', (req, res) => {
  try {
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/suppliers', requireAdmin, (req, res) => {
  try {
    const newSupplier = {
      id: suppliers.length + 1,
      ...req.body
    };
    suppliers.push(newSupplier);
    res.status(201).json(newSupplier);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Purchase Orders Routes
router.get('/orders', (req, res) => {
  try {
    res.json(purchaseOrders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/orders', requireAdmin, (req, res) => {
  try {
    const newOrder = {
      id: purchaseOrders.length + 1,
      ...req.body,
      orderDate: new Date().toISOString(),
      status: 'pending'
    };
    purchaseOrders.push(newOrder);
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/orders/:id', requireAdmin, (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const order = purchaseOrders.find(o => o.id === orderId);

    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }

    Object.assign(order, req.body);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Inventory Statistics
router.get('/stats', (req, res) => {
  try {
    const stats = {
      totalItems: inventoryItems.length,
      lowStockItems: inventoryItems.filter(item => item.currentStock <= item.minimumStock).length,
      totalValue: inventoryItems.reduce((sum, item) => sum + (item.currentStock * item.unitPrice), 0),
      suppliersCount: suppliers.length,
      activeSuppliers: suppliers.filter(s => s.status === 'active').length,
      pendingOrders: purchaseOrders.filter(o => o.status === 'pending').length,
      ordersInTransit: purchaseOrders.filter(o => o.status === 'in_transit').length,
      deliveredOrders: purchaseOrders.filter(o => o.status === 'delivered').length
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Low stock alerts
router.get('/alerts/low-stock', (req, res) => {
  try {
    const lowStockItems = inventoryItems.filter(item => item.currentStock <= item.minimumStock);
    res.json(lowStockItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;