/**
 * utils/smartPricingEngine.js
 * Data-driven dynamic price suggestion engine.
 *
 * Strategy (rule-based + statistical model, no external LLM dependency):
 *   1. Start from the vendor's cost price
 *   2. Apply category-specific target margin
 *   3. Apply demand-based multiplier (based on category trend signals)
 *   4. Apply competitive positioning adjustment
 *   5. Snap to psychological price points
 *   6. Return a confidence score alongside the suggestion
 *
 * This module is designed to be easily swapped for an LLM-based approach
 * (e.g. Claude API call) when the vendor opts into premium AI pricing.
 */

// ── Category intelligence table ───────────────────────────────────────────────
// targetMargin: desired gross margin %
// demandIndex:  1.0 = average; >1 = high demand (can price higher); <1 = low demand
// priceFloor:  minimum reasonable price for this category (INR)
const CATEGORY_INTEL = {
  electronics    : { targetMargin: 18, demandIndex: 1.1, priceFloor: 299  },
  smartphones    : { targetMargin: 15, demandIndex: 1.2, priceFloor: 3999 },
  laptops        : { targetMargin: 12, demandIndex: 1.0, priceFloor: 15000},
  fashion        : { targetMargin: 45, demandIndex: 1.3, priceFloor: 199  },
  clothing       : { targetMargin: 45, demandIndex: 1.2, priceFloor: 149  },
  footwear       : { targetMargin: 40, demandIndex: 1.1, priceFloor: 299  },
  beauty         : { targetMargin: 55, demandIndex: 1.4, priceFloor: 99   },
  health         : { targetMargin: 35, demandIndex: 1.0, priceFloor: 99   },
  home_kitchen   : { targetMargin: 30, demandIndex: 0.9, priceFloor: 199  },
  furniture      : { targetMargin: 25, demandIndex: 0.8, priceFloor: 999  },
  books          : { targetMargin: 25, demandIndex: 0.9, priceFloor: 99   },
  toys           : { targetMargin: 40, demandIndex: 1.1, priceFloor: 149  },
  sports         : { targetMargin: 30, demandIndex: 1.0, priceFloor: 199  },
  automotive     : { targetMargin: 20, demandIndex: 0.9, priceFloor: 499  },
  grocery        : { targetMargin: 15, demandIndex: 1.5, priceFloor: 29   },
  jewellery      : { targetMargin: 50, demandIndex: 1.0, priceFloor: 499  },
  default        : { targetMargin: 30, demandIndex: 1.0, priceFloor: 99   },
};

// ── Seasonal demand multipliers ───────────────────────────────────────────────
const getSeasonalMultiplier = (category) => {
  const month = new Date().getMonth(); // 0-indexed
  const festiveMonths = [9, 10, 11, 0]; // Oct-Jan: Diwali, Xmas, New Year
  if (festiveMonths.includes(month)) {
    const festiveCategories = ['fashion', 'electronics', 'jewellery', 'toys', 'beauty'];
    if (festiveCategories.includes(category)) return 1.15;
  }
  const summerMonths = [3, 4, 5]; // Apr-Jun
  if (summerMonths.includes(month)) {
    if (['clothing', 'footwear', 'sports'].includes(category)) return 1.08;
  }
  return 1.0;
};

/**
 * Snap a raw price to the nearest psychological price point.
 * e.g. 1234 → 1199 or 1249 (ending in 9/99/999)
 */
const snapToPsychologicalPrice = (rawPrice) => {
  if (rawPrice < 100)   return Math.ceil(rawPrice)  - 1;           // e.g. 49, 99
  if (rawPrice < 1000)  return Math.round(rawPrice / 10)  * 10 - 1; // e.g. 199, 299
  if (rawPrice < 10000) return Math.round(rawPrice / 100) * 100 - 1; // e.g. 999, 1999
  return Math.round(rawPrice / 1000) * 1000 - 1;                     // e.g. 9999, 14999
};

/**
 * Calculate a confidence score (0-1) for the suggestion.
 * Higher confidence when: cost is provided, category is known, margin is standard.
 */
const calcConfidence = ({ hasCost, categoryKnown, hasMarketData }) => {
  let score = 0.5;
  if (hasCost)        score += 0.25;
  if (categoryKnown)  score += 0.15;
  if (hasMarketData)  score += 0.10;
  return Math.min(parseFloat(score.toFixed(2)), 1.0);
};

/**
 * Main entry: suggest an optimal price for a product.
 *
 * @param {Object} params
 * @param {number} [params.costPrice]       - Vendor's cost (buy/manufacture price), INR
 * @param {string} [params.category]        - Product category key
 * @param {number} [params.competitorPrice] - Known competitor price for similar product
 * @param {string} [params.trendSignal]     - 'rising' | 'stable' | 'falling'
 * @param {number} [params.currentStock]    - Current inventory level
 * @param {number} [params.totalSold]       - Historical units sold (for popularity signal)
 * @returns {{ suggestedPrice, priceRange, confidenceScore, breakdown, parametersUsed }}
 */
const suggestPrice = ({
  costPrice       = null,
  category        = 'default',
  competitorPrice = null,
  trendSignal     = 'stable',
  currentStock    = null,
  totalSold       = 0,
} = {}) => {
  const categoryKey = (category || 'default').toLowerCase().replace(/[\s-]/g, '_');
  const intel       = CATEGORY_INTEL[categoryKey] ?? CATEGORY_INTEL.default;
  const categoryKnown = !!CATEGORY_INTEL[categoryKey];

  // ── Step 1: Cost-up base price ─────────────────────────────────────────────
  let basePrice;
  if (costPrice && costPrice > 0) {
    // Markup from cost to achieve target margin
    // margin = (price - cost) / price  =>  price = cost / (1 - margin/100)
    basePrice = costPrice / (1 - intel.targetMargin / 100);
  } else {
    // No cost provided — use price floor as anchor
    basePrice = intel.priceFloor * 1.5;
  }

  // ── Step 2: Demand index adjustment ────────────────────────────────────────
  let adjustedPrice = basePrice * intel.demandIndex;

  // ── Step 3: Seasonal multiplier ────────────────────────────────────────────
  const seasonalMult = getSeasonalMultiplier(categoryKey);
  adjustedPrice *= seasonalMult;

  // ── Step 4: Trend signal adjustment ────────────────────────────────────────
  const trendMultipliers = { rising: 1.08, stable: 1.0, falling: 0.93 };
  adjustedPrice *= (trendMultipliers[trendSignal] ?? 1.0);

  // ── Step 5: Competitive positioning ────────────────────────────────────────
  const hasMarketData = !!competitorPrice;
  if (competitorPrice && competitorPrice > 0) {
    // Aim to be slightly below competitor to win the buy box
    const competitiveTarget = competitorPrice * 0.97;
    // Blend: 60% cost-up, 40% competitive
    adjustedPrice = adjustedPrice * 0.6 + competitiveTarget * 0.4;
  }

  // ── Step 6: Stock pressure ──────────────────────────────────────────────────
  // High stock → encourage sell-through with slightly lower price
  // Low stock  → scarcity premium
  if (typeof currentStock === 'number') {
    if (currentStock > 200) adjustedPrice *= 0.97;
    else if (currentStock < 10) adjustedPrice *= 1.05;
  }

  // ── Step 7: Enforce price floor ────────────────────────────────────────────
  adjustedPrice = Math.max(adjustedPrice, intel.priceFloor);

  // ── Step 8: Psychological snapping ────────────────────────────────────────
  const suggestedPrice = snapToPsychologicalPrice(adjustedPrice);

  // ── Price range (±10%) ─────────────────────────────────────────────────────
  const priceRange = {
    low  : snapToPsychologicalPrice(suggestedPrice * 0.90),
    high : snapToPsychologicalPrice(suggestedPrice * 1.10),
  };

  // ── Confidence ─────────────────────────────────────────────────────────────
  const confidenceScore = calcConfidence({
    hasCost     : !!costPrice,
    categoryKnown,
    hasMarketData,
  });

  const parametersUsed = {
    category        : categoryKey,
    costPrice,
    competitorPrice,
    trendSignal,
    currentStock,
    totalSold,
    targetMargin    : intel.targetMargin,
    demandIndex     : intel.demandIndex,
    seasonalMult,
  };

  return {
    suggestedPrice,
    priceRange,
    confidenceScore,
    breakdown: {
      basePriceFromCost : parseFloat(basePrice.toFixed(2)),
      afterDemand       : parseFloat((basePrice * intel.demandIndex).toFixed(2)),
      afterSeasonal     : parseFloat((basePrice * intel.demandIndex * seasonalMult).toFixed(2)),
      afterTrend        : parseFloat(adjustedPrice.toFixed(2)),
      finalSuggestion   : suggestedPrice,
    },
    parametersUsed,
    generatedAt: new Date().toISOString(),
  };
};

module.exports = { suggestPrice, CATEGORY_INTEL };
