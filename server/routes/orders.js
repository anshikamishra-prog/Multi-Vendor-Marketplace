/**
 * routes/orders.js
 * Order lifecycle: create, view, update status.
 * Commission calculation happens at order creation time.
 */

const express = require('express');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const Vendor  = require('../models/Vendor');
const User    = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const { calculateCommission }     = require('../utils/commission');

const router = express.Router();

// ── POST /api/orders ──────────────────────────────────────────────────────────
// Buyer places an order. Accepts cart items, calculates commission, saves.
router.post('/', authenticate, async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'stripe' } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }

  // Hydrate items with real product/vendor data
  const hydratedItems = [];
  let subtotal = 0;

  for (const cartItem of items) {
    const product = await Product.findById(cartItem.product)
      .populate('vendor', 'commissionRate');

    if (!product || product.status !== 'active') {
      return res.status(400).json({ error: `Product not available: ${cartItem.product}` });
    }
    if (product.stock < cartItem.quantity) {
      return res.status(400).json({ error: `Insufficient stock for: ${product.name}` });
    }

    const unitPrice  = product.salePrice || product.basePrice;
    const totalPrice = parseFloat((unitPrice * cartItem.quantity).toFixed(2));

    const { commissionRate, platformAmount, vendorAmount } = calculateCommission(totalPrice, {
      category   : product.category,
      vendorRate : product.vendor.commissionRate,
    });

    hydratedItems.push({
      product    : product._id,
      vendor     : product.vendor._id,
      name       : product.name,
      image      : product.images?.[0]?.url,
      quantity   : cartItem.quantity,
      unitPrice,
      totalPrice,
      variant    : cartItem.variant || null,
      commission : { platformRate: commissionRate, platformAmount, vendorAmount },
    });

    subtotal += totalPrice;
  }

  const shippingCharge = subtotal >= 499 ? 0 : 49;  // Free shipping over ₹499
  const totalAmount    = parseFloat((subtotal + shippingCharge).toFixed(2));

  const totalPlatformCommission = hydratedItems.reduce((s, i) => s + i.commission.platformAmount, 0);
  const totalVendorPayout       = hydratedItems.reduce((s, i) => s + i.commission.vendorAmount,   0);

  const order = await Order.create({
    buyer                   : req.user._id,
    items                   : hydratedItems,
    shippingAddress,
    subtotal,
    shippingCharge,
    totalAmount,
    totalPlatformCommission : parseFloat(totalPlatformCommission.toFixed(2)),
    totalVendorPayout       : parseFloat(totalVendorPayout.toFixed(2)),
    paymentMethod,
  });

  // Decrement stock
  for (const item of hydratedItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }

  // Clear buyer's cart
  await User.findByIdAndUpdate(req.user._id, { cart: [] });

  res.status(201).json({ success: true, order });
});

// ── GET /api/orders/my ────────────────────────────────────────────────────────
router.get('/my', authenticate, async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id })
    .sort('-createdAt')
    .populate('items.product', 'name images');
  res.json({ success: true, orders });
});

// ── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('items.product', 'name images slug')
    .populate('items.vendor',  'storeName storeSlug')
    .populate('buyer',         'name email phone');

  if (!order) return res.status(404).json({ error: 'Order not found.' });

  // Access control: buyer, involved vendor, or admin
  const isBuyer = order.buyer._id.equals(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isBuyer && !isAdmin) {
    // Check if vendor has an item in this order
    const vendor = await Vendor.findOne({ user: req.user._id });
    const hasItem = vendor && order.items.some((i) => i.vendor.equals(vendor._id));
    if (!hasItem) return res.status(403).json({ error: 'Forbidden.' });
  }

  res.json({ success: true, order });
});

// ── PATCH /api/orders/:id/status ──────────────────────────────────────────────
// Vendor updates fulfillment status of their items
router.patch('/:id/status', authenticate, authorize('vendor', 'admin'), async (req, res) => {
  const { itemId, status, trackingNumber, trackingUrl } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const item = order.items.id(itemId);
  if (!item) return res.status(404).json({ error: 'Order item not found.' });

  if (req.user.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!item.vendor.equals(vendor?._id)) {
      return res.status(403).json({ error: 'You can only update your own items.' });
    }
  }

  item.status         = status;
  if (trackingNumber) item.trackingNumber = trackingNumber;
  if (trackingUrl)    item.trackingUrl    = trackingUrl;

  // Update product soldCount on delivery
  if (status === 'delivered') {
    await Product.findByIdAndUpdate(item.product, { $inc: { totalSold: item.quantity } });
  }

  await order.save();
  res.json({ success: true, order });
});

module.exports = router;
