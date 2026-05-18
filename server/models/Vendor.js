/**
 * models/Vendor.js
 * Vendor profile linked 1-to-1 with a User (role: 'vendor').
 * Stores business info, Stripe Connect data, and earnings.
 */

const mongoose = require('mongoose');

const bankDetailsSchema = new mongoose.Schema({
  accountHolderName : String,
  accountNumber     : String,    // Store masked only; Stripe manages real data
  ifscCode          : String,
  bankName          : String,
}, { _id: false });

const vendorSchema = new mongoose.Schema(
  {
    user : {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : 'User',
      required : true,
      unique   : true,
    },

    // Store identity
    storeName   : { type: String, required: true, trim: true },
    storeSlug   : { type: String, unique: true, lowercase: true },
    description : { type: String, maxlength: 1000 },
    logo        : { type: String },   // URL
    banner      : { type: String },   // URL

    // Business details
    businessType : {
      type : String,
      enum : ['individual', 'sole_proprietor', 'partnership', 'private_limited', 'llp'],
    },
    gstin       : { type: String },
    pan         : { type: String },
    bankDetails : bankDetailsSchema,

    // Stripe Connect
    stripeAccountId : { type: String },          // Stripe Express/Standard account ID
    stripeOnboarded : { type: Boolean, default: false },

    // Commission configuration (overrides platform default if set)
    commissionRate : { type: Number, min: 0, max: 100 }, // percentage, e.g. 10 = 10%

    // Aggregated financials (updated on order events)
    totalRevenue  : { type: Number, default: 0 },
    totalEarnings : { type: Number, default: 0 },  // after platform commission
    pendingPayout : { type: Number, default: 0 },
    totalOrders   : { type: Number, default: 0 },
    totalProducts : { type: Number, default: 0 },

    // Rating aggregates
    averageRating : { type: Number, default: 0, min: 0, max: 5 },
    totalReviews  : { type: Number, default: 0 },

    // Approval workflow
    status : {
      type    : String,
      enum    : ['pending', 'approved', 'suspended', 'rejected'],
      default : 'pending',
    },
    rejectionReason : String,
  },
  { timestamps: true }
);

// ── Auto-generate slug from storeName ─────────────────────────────────────────
vendorSchema.pre('save', function (next) {
  if (this.isModified('storeName') && !this.storeSlug) {
    this.storeSlug = this.storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('Vendor', vendorSchema);
