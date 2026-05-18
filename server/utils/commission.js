/**
 * utils/commission.js
 * Dynamic commission fee structure for Vaizai Marketplace.
 *
 * Commission rates are tiered by:
 *   1. Product category (highest override priority)
 *   2. Vendor-specific negotiated rate
 *   3. Platform-wide default (lowest priority)
 */

// ── Category-based commission table (%) ───────────────────────────────────────
const CATEGORY_COMMISSION_RATES = {
  electronics    : 8,
  smartphones    : 6,
  laptops        : 5,
  fashion        : 15,
  clothing       : 15,
  footwear       : 12,
  beauty         : 18,
  health         : 10,
  home_kitchen   : 12,
  furniture      : 10,
  books          : 8,
  toys           : 14,
  sports         : 10,
  automotive     : 7,
  grocery        : 5,
  jewellery      : 14,
  default        : 12,   // fallback
};

// ── Platform-wide caps ────────────────────────────────────────────────────────
const MIN_COMMISSION_RATE = 3;    // %  — never less than this
const MAX_COMMISSION_RATE = 25;   // %  — never more than this
const PLATFORM_DEFAULT    = 12;   // %  — used when no category or vendor rate exists

/**
 * Calculate the applicable commission rate.
 *
 * @param {Object} options
 * @param {string} options.category       - Product category key (lowercase, underscored)
 * @param {number} [options.vendorRate]   - Vendor-negotiated rate (optional, overrides category)
 * @returns {number} Applied commission percentage
 */
const getCommissionRate = ({ category = 'default', vendorRate } = {}) => {
  // 1. Vendor-negotiated rate takes highest priority (within caps)
  if (typeof vendorRate === 'number') {
    return Math.min(Math.max(vendorRate, MIN_COMMISSION_RATE), MAX_COMMISSION_RATE);
  }

  // 2. Category-specific rate
  const categoryKey = category.toLowerCase().replace(/[\s-]/g, '_');
  const categoryRate = CATEGORY_COMMISSION_RATES[categoryKey]
    ?? CATEGORY_COMMISSION_RATES.default;

  return Math.min(Math.max(categoryRate, MIN_COMMISSION_RATE), MAX_COMMISSION_RATE);
};

/**
 * Compute the commission split for a given sale amount.
 *
 * @param {number} saleAmount     - Total item sale amount (INR)
 * @param {Object} rateOptions    - Passed directly to getCommissionRate()
 * @returns {{ commissionRate, platformAmount, vendorAmount, breakdown }}
 */
const calculateCommission = (saleAmount, rateOptions = {}) => {
  if (saleAmount <= 0) {
    throw new Error('Sale amount must be greater than zero.');
  }

  const commissionRate   = getCommissionRate(rateOptions);
  const platformAmount   = parseFloat(((saleAmount * commissionRate) / 100).toFixed(2));
  const vendorAmount     = parseFloat((saleAmount - platformAmount).toFixed(2));

  return {
    commissionRate,
    platformAmount,
    vendorAmount,
    breakdown: {
      saleAmount,
      commissionRatePercent : commissionRate,
      platformCut           : platformAmount,
      vendorEarnings        : vendorAmount,
    },
  };
};

/**
 * Calculate total commission across multiple order items.
 *
 * @param {Array<{ totalPrice, category, vendorRate? }>} items
 * @returns {{ totalPlatformCommission, totalVendorPayout, itemBreakdowns }}
 */
const calculateOrderCommission = (items) => {
  let totalPlatformCommission = 0;
  let totalVendorPayout       = 0;
  const itemBreakdowns        = [];

  for (const item of items) {
    const split = calculateCommission(item.totalPrice, {
      category   : item.category,
      vendorRate : item.vendorRate,
    });

    totalPlatformCommission += split.platformAmount;
    totalVendorPayout       += split.vendorAmount;
    itemBreakdowns.push({ ...item, commission: split });
  }

  return {
    totalPlatformCommission : parseFloat(totalPlatformCommission.toFixed(2)),
    totalVendorPayout       : parseFloat(totalVendorPayout.toFixed(2)),
    itemBreakdowns,
  };
};

module.exports = {
  getCommissionRate,
  calculateCommission,
  calculateOrderCommission,
  CATEGORY_COMMISSION_RATES,
};
