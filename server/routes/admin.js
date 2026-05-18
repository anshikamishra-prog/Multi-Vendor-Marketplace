/**
 * routes/admin.js
 * Platform admin: approve vendors, view financials, manage users.
 */

const express = require('express');
const User    = require('../models/User');
const Vendor  = require('../models/Vendor');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
router.get('/stats', async (_req, res) => {
  const [users, vendors, products, orders] = await Promise.all([
    User.countDocuments(),
    Vendor.countDocuments({ status: 'approved' }),
    Product.countDocuments({ status: 'active' }),
    Order.countDocuments({ paymentStatus: 'paid' }),
  ]);

  const revenueResult = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' }, commission: { $sum: '$totalPlatformCommission' } } },
  ]);

  const revenue = revenueResult[0] || { total: 0, commission: 0 };

  res.json({ success: true, stats: { users, vendors, products, orders, revenue } });
});

// ── GET /api/admin/vendors ────────────────────────────────────────────────────
router.get('/vendors', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = status ? { status } : {};
  const vendors = await Vendor.find(filter)
    .populate('user', 'name email')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));
  const total = await Vendor.countDocuments(filter);
  res.json({ success: true, vendors, total });
});

// ── PATCH /api/admin/vendors/:id/approve ─────────────────────────────────────
router.patch('/vendors/:id/approve', async (req, res) => {
  const { status, rejectionReason } = req.body;
  const vendor = await Vendor.findByIdAndUpdate(
    req.params.id,
    { status, rejectionReason: status === 'rejected' ? rejectionReason : undefined },
    { new: true }
  );
  if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });
  res.json({ success: true, vendor });
});

// ── PATCH /api/admin/vendors/:id/commission ───────────────────────────────────
router.patch('/vendors/:id/commission', async (req, res) => {
  const { commissionRate } = req.body;
  if (commissionRate < 0 || commissionRate > 100) {
    return res.status(400).json({ error: 'Commission rate must be between 0 and 100.' });
  }
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, { commissionRate }, { new: true });
  res.json({ success: true, vendor });
});

// ── GET /api/admin/orders ─────────────────────────────────────────────────────
router.get('/orders', async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = status ? { status } : {};
  const orders = await Order.find(filter)
    .populate('buyer', 'name email')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .select('-items.commission');
  const total = await Order.countDocuments(filter);
  res.json({ success: true, orders, total });
});

module.exports = router;
