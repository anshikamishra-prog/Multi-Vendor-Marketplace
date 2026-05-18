/**
 * Vaizai Marketplace — Express Server Entry Point
 * Multi-Vendor Marketplace with Smart Pricing | Vaizai Solution
 */

require('dotenv').config();
require('express-async-errors');

const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB      = require('./config/database');
const errorHandler   = require('./middleware/errorHandler');

// ── Route Imports ─────────────────────────────────────────────────────────────
const authRoutes    = require('./routes/auth');
const productRoutes = require('./routes/products');
const vendorRoutes  = require('./routes/vendors');
const orderRoutes   = require('./routes/orders');
const pricingRoutes = require('./routes/pricing');
const paymentRoutes = require('./routes/payments');
const adminRoutes   = require('./routes/admin');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Trust Proxy ──────────────────────────────────────────────────────────────
app.set('trust proxy', 1);

// ── Connect to MongoDB ────────────────────────────────────────────────────────
connectDB();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin : process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max     : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message : { error: 'Too many requests from this IP, please try again after 15 minutes.' },
});

app.use('/api/', generalLimiter);

// ── Body Parsing ──────────────────────────────────────────────────────────────
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/vendors',  vendorRoutes);
app.use('/api/orders',   orderRoutes);
app.use('/api/pricing',  pricingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin',    adminRoutes);

// ── Root Route ────────────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    message: 'Welcome to Vaizai Marketplace API',
    status: 'Running',
    docs: '/api/health'
  });
});

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Vaizai Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});
// restart
// restart final
