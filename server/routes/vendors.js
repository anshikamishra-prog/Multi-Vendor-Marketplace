/**
 * routes/vendors.js
 * Vendor profile management, dashboard analytics, product listing by vendor.
 */

const express = require('express');
const Vendor  = require('../models/Vendor');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// ── POST /api/vendors/register ────────────────────────────────────────────────
// A buyer with role 'vendor' calls this to create their vendor profile
router.post('/register', authenticate, authorize('vendor', 'admin'), async (req, res) => {
  const existing = await Vendor.findOne({ user: req.user._id });
  if (existing) return res.status(409).json({ error: 'Vendor profile already exists.' });

  const vendor = await Vendor.create({ user: req.user._id, ...req.body });
  res.status(201).json({ success: true, vendor });
});

// ── GET /api/vendors/me ───────────────────────────────────────────────────────
router.get('/me', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id }).populate('user', 'name email');
  if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });
  res.json({ success: true, vendor });
});

// ── PATCH /api/vendors/me ─────────────────────────────────────────────────────
router.patch('/me', authenticate, authorize('vendor'), async (req, res) => {
  const forbidden = ['user', 'stripeAccountId', 'status', 'commissionRate', 'totalRevenue', 'totalEarnings'];
  forbidden.forEach((f) => delete req.body[f]);

  const vendor = await Vendor.findOneAndUpdate(
    { user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  res.json({ success: true, vendor });
});

// ── GET /api/vendors/me/dashboard ─────────────────────────────────────────────
// Sales analytics for the vendor dashboard
router.get('/me/dashboard', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });

  const now  = new Date();
  const past30 = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const past7  = new Date(now - 7  * 24 * 60 * 60 * 1000);

  // Orders containing items from this vendor
  const [ordersLast30, ordersLast7, topProducts, recentOrders] = await Promise.all([
    Order.countDocuments({ 'items.vendor': vendor._id, createdAt: { $gte: past30 }, paymentStatus: 'paid' }),
    Order.countDocuments({ 'items.vendor': vendor._id, createdAt: { $gte: past7  }, paymentStatus: 'paid' }),

    // Top selling products
    Product.find({ vendor: vendor._id, status: 'active' })
      .sort('-totalSold')
      .limit(5)
      .select('name images basePrice totalSold averageRating'),

    // Recent orders
    Order.find({ 'items.vendor': vendor._id, paymentStatus: 'paid' })
      .sort('-createdAt')
      .limit(10)
      .select('orderNumber totalAmount status createdAt items buyer')
      .populate('buyer', 'name email'),
  ]);

  // Monthly revenue aggregation (last 6 months)
  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        'items.vendor' : vendor._id,
        paymentStatus  : 'paid',
        createdAt      : { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
      },
    },
    { $unwind: '$items' },
    { $match: { 'items.vendor': vendor._id } },
    {
      $group: {
        _id      : { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue  : { $sum: '$items.totalPrice' },
        earnings : { $sum: '$items.commission.vendorAmount' },
        orders   : { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    dashboard: {
      summary: {
        totalRevenue  : vendor.totalRevenue,
        totalEarnings : vendor.totalEarnings,
        pendingPayout : vendor.pendingPayout,
        totalOrders   : vendor.totalOrders,
        totalProducts : vendor.totalProducts,
        averageRating : vendor.averageRating,
        ordersLast30,
        ordersLast7,
      },
      monthlyRevenue,
      topProducts,
      recentOrders,
    },
  });
});

// ── GET /api/vendors/:idOrSlug ────────────────────────────────────────────────
// Public vendor storefront
router.get('/:idOrSlug', async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[a-f\d]{24}$/i.test(idOrSlug);

  const vendor = await Vendor.findOne(
    isObjectId ? { _id: idOrSlug } : { storeSlug: idOrSlug }
  ).populate('user', 'name');

  if (!vendor || vendor.status !== 'approved') {
    return res.status(404).json({ error: 'Vendor not found.' });
  }

  // Fetch active products
  const products = await Product.find({ vendor: vendor._id, status: 'active' })
    .sort('-createdAt')
    .limit(24)
    .select('-reviews -costPrice');

  res.json({ success: true, vendor, products });
});

module.exports = router;
