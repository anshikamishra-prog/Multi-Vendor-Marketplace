/**
 * models/Product.js
 * Comprehensive product schema supporting multi-vendor marketplace needs:
 * categories, variants, images, AI pricing metadata, and reviews.
 */

const mongoose = require('mongoose');

// ── Sub-schemas ───────────────────────────────────────────────────────────────
const variantSchema = new mongoose.Schema({
  name     : { type: String, required: true },  // e.g. "Color", "Size"
  options  : [
    {
      value : String,   // e.g. "Red", "XL"
      price : Number,   // price override for this variant
      stock : Number,
      sku   : String,
    },
  ],
}, { _id: true });

const reviewSchema = new mongoose.Schema(
  {
    user    : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating  : { type: Number, required: true, min: 1, max: 5 },
    title   : String,
    comment : String,
    images  : [String],
    helpful : { type: Number, default: 0 },  // upvote count
  },
  { timestamps: true }
);

const aiPricingMetaSchema = new mongoose.Schema({
  suggestedPrice   : Number,
  confidenceScore  : Number,   // 0-1
  suggestedAt      : Date,
  parametersUsed   : mongoose.Schema.Types.Mixed,  // category, cost, trend data
}, { _id: false });

// ── Main Product Schema ───────────────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    vendor   : { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    name     : { type: String, required: true, trim: true },
    slug     : { type: String, unique: true, lowercase: true },
    description : { type: String, required: true },
    shortDesc   : { type: String, maxlength: 300 },

    // Taxonomy
    category    : { type: String, required: true },
    subcategory : String,
    tags        : [String],
    brand       : String,

    // Pricing
    basePrice    : { type: Number, required: true, min: 0 },
    salePrice    : { type: Number, min: 0 },               // discounted price
    currentPrice : { type: Number, index: true },          // salePrice || basePrice (calculated)
    costPrice    : { type: Number, min: 0, select: false }, // vendor's cost (hidden)

    // Smart Pricing
    aiPricingMeta : aiPricingMetaSchema,

    // Inventory
    stock  : { type: Number, default: 0, min: 0 },
    sku    : { type: String },
    weight : Number,   // grams
    dimensions: {
      length: Number,
      width : Number,
      height: Number,
    },

    // Variants (colour, size, etc.)
    hasVariants : { type: Boolean, default: false },
    variants    : [variantSchema],

    // Media
    images : [{ url: String, alt: String }],

    // Reviews & ratings (aggregated for query performance)
    reviews       : [reviewSchema],
    averageRating : { type: Number, default: 0 },
    totalReviews  : { type: Number, default: 0 },

    // Status
    status : {
      type    : String,
      enum    : ['draft', 'active', 'archived', 'out_of_stock'],
      default : 'draft',
    },
    isFeatured : { type: Boolean, default: false },

    // SEO
    metaTitle       : String,
    metaDescription : String,

    // Stats
    totalSold  : { type: Number, default: 0 },
    totalViews : { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ── Indexes for search performance ────────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ vendor: 1, status: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ averageRating: -1 });

// ── Auto-slug & Current Price ────────────────────────────────────────────────
productSchema.pre('save', function (next) {
  // Slug
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  
  // Current Price (effective price)
  this.currentPrice = this.salePrice || this.basePrice;
  
  next();
});

// ── Recompute average rating after reviews update ─────────────────────────────
productSchema.methods.updateRatingStats = function () {
  if (this.reviews.length === 0) {
    this.averageRating = 0;
    this.totalReviews  = 0;
  } else {
    const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
    this.averageRating = Math.round((sum / this.reviews.length) * 10) / 10;
    this.totalReviews  = this.reviews.length;
  }
};

module.exports = mongoose.model('Product', productSchema);
