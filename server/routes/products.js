/**
 * routes/products.js
 * Full product CRUD with search, filtering, and pagination.
 */

const express  = require('express');
const Product  = require('../models/Product');
const Vendor   = require('../models/Vendor');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

const { body, validationResult } = require('express-validator');

const router = express.Router();

// Middleware to handle validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('category').notEmpty().withMessage('Category is required.'),
  body('basePrice').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
];

// ── GET /api/products ─────────────────────────────────────────────────────────
// Public: browse with search, filter, sort, paginate
router.get('/', optionalAuth, async (req, res) => {
  const {
    q, category, subcategory, vendor, minPrice, maxPrice,
    minRating, brand, sort = '-createdAt', page = 1, limit = 24,
    featured,
  } = req.query;

  const filter = { status: 'active' };

  // Full-text search
  if (q) filter.$text = { $search: q };

  // Faceted filters
  if (category)    filter.category    = category;
  if (subcategory) filter.subcategory = subcategory;
  if (vendor)      filter.vendor      = vendor;
  if (brand)       filter.brand       = new RegExp(brand, 'i');
  if (featured)    filter.isFeatured  = true;
  if (minRating)   filter.averageRating = { $gte: parseFloat(minRating) };

  // Price range - using the pre-calculated currentPrice field
  if (minPrice || maxPrice) {
    filter.currentPrice = {};
    if (minPrice) filter.currentPrice.$gte = parseFloat(minPrice);
    if (maxPrice) filter.currentPrice.$lte = parseFloat(maxPrice);
  }

  // Handle price sorting on the effective price
  let sortObj = sort;
  if (sort === 'basePrice')  sortObj = 'currentPrice';
  if (sort === '-basePrice') sortObj = '-currentPrice';

  const skip  = (parseInt(page) - 1) * parseInt(limit);
  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .select('-reviews -description -costPrice')
    .populate('vendor', 'storeName storeSlug logo averageRating')
    .sort(sortObj)
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success : true,
    total,
    page    : parseInt(page),
    pages   : Math.ceil(total / parseInt(limit)),
    products,
  });
});

// ── GET /api/products/:idOrSlug ───────────────────────────────────────────────
router.get('/:idOrSlug', optionalAuth, async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId   = /^[a-f\d]{24}$/i.test(idOrSlug);

  const product = await Product
    .findOne(isObjectId ? { _id: idOrSlug } : { slug: idOrSlug })
    .populate('vendor', 'storeName storeSlug logo averageRating totalReviews stripeOnboarded')
    .populate('reviews.user', 'name avatar');

  if (!product) return res.status(404).json({ error: 'Product not found.' });

  // Increment view count (fire-and-forget)
  Product.findByIdAndUpdate(product._id, { $inc: { totalViews: 1 } }).exec();

  res.json({ success: true, product });
});

// ── POST /api/products ────────────────────────────────────────────────────────
// Vendor only: create product
router.post('/', authenticate, authorize('vendor', 'admin'), productValidation, validate, async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor) return res.status(400).json({ error: 'Vendor profile not found.' });
  if (vendor.status !== 'approved') {
    return res.status(403).json({ error: 'Your vendor account is not yet approved.' });
  }

  const product = await Product.create({ ...req.body, vendor: vendor._id });

  // Update vendor's product count
  await Vendor.findByIdAndUpdate(vendor._id, { $inc: { totalProducts: 1 } });

  res.status(201).json({ success: true, product });
});

// ── PATCH /api/products/:id ───────────────────────────────────────────────────
// Vendor can only update their own products
router.patch('/:id', authenticate, authorize('vendor', 'admin'), [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
  body('basePrice').optional().isFloat({ min: 0 }).withMessage('Price must be positive.'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative.'),
], validate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  if (req.user.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!product.vendor.equals(vendor?._id)) {
      return res.status(403).json({ error: 'You can only edit your own products.' });
    }
  }

  const forbidden = ['vendor', 'totalSold', 'totalViews', 'reviews'];
  forbidden.forEach((f) => delete req.body[f]);

  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  res.json({ success: true, product: updated });
});

// ── DELETE /api/products/:id ──────────────────────────────────────────────────
router.delete('/:id', authenticate, authorize('vendor', 'admin'), async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  if (req.user.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!product.vendor.equals(vendor?._id)) {
      return res.status(403).json({ error: 'You can only delete your own products.' });
    }
  }

  await product.deleteOne();
  await Vendor.findByIdAndUpdate(product.vendor, { $inc: { totalProducts: -1 } });
  res.json({ success: true, message: 'Product deleted.' });
});

// ── POST /api/products/:id/reviews ────────────────────────────────────────────
router.post('/:id/reviews', authenticate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const alreadyReviewed = product.reviews.find((r) => r.user.equals(req.user._id));
  if (alreadyReviewed) return res.status(400).json({ error: 'You have already reviewed this product.' });

  const { rating, title, comment, images } = req.body;
  product.reviews.push({ user: req.user._id, rating, title, comment, images });
  product.updateRatingStats();
  await product.save();

  res.status(201).json({ success: true, product });
});

module.exports = router;
