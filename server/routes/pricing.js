/**
 * routes/pricing.js
 * Smart Price Suggestion API.
 * Vendors call this during product creation to get an optimal price recommendation.
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const { suggestPrice, CATEGORY_INTEL } = require('../utils/aiPricingEngine');

const router = express.Router();

// ── POST /api/pricing/suggest ─────────────────────────────────────────────────
// Protected: vendors and admins only
router.post(
  '/suggest',
  authenticate,
  authorize('vendor', 'admin'),
  [
    body('category').optional().isString(),
    body('costPrice').optional().isFloat({ min: 1 }).withMessage('Cost price must be a positive number.'),
    body('competitorPrice').optional().isFloat({ min: 1 }),
    body('trendSignal').optional().isIn(['rising', 'stable', 'falling']),
    body('currentStock').optional().isInt({ min: 0 }),
    body('totalSold').optional().isInt({ min: 0 }),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { costPrice, category, competitorPrice, trendSignal, currentStock, totalSold } = req.body;

    const result = suggestPrice({
      costPrice       : costPrice       ? parseFloat(costPrice)       : null,
      category        : category        || 'default',
      competitorPrice : competitorPrice ? parseFloat(competitorPrice) : null,
      trendSignal     : trendSignal     || 'stable',
      currentStock    : currentStock    != null ? parseInt(currentStock) : null,
      totalSold       : totalSold       ? parseInt(totalSold)           : 0,
    });

    res.json({
      success : true,
      data    : result,
      message : `Suggested price: ₹${result.suggestedPrice} (${Math.round(result.confidenceScore * 100)}% confidence)`,
    });
  }
);

// ── GET /api/pricing/categories ───────────────────────────────────────────────
// Returns supported categories and their margin/demand profiles (public)
router.get('/categories', (req, res) => {
  const categories = Object.entries(CATEGORY_INTEL).map(([key, intel]) => ({
    key,
    label        : key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    targetMargin : intel.targetMargin,
    demandIndex  : intel.demandIndex,
    priceFloor   : intel.priceFloor,
  }));
  res.json({ success: true, categories });
});

module.exports = router;
