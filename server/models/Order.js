/**
 * models/Order.js
 * Handles multi-vendor orders: each order can contain items from multiple vendors.
 * Commission splits are recorded per item at the time of purchase.
 */

const mongoose = require('mongoose');

// ── Commission snapshot (immutable audit record) ──────────────────────────────
const commissionSchema = new mongoose.Schema({
  platformRate     : { type: Number, required: true },   // % at time of sale
  platformAmount   : { type: Number, required: true },   // INR
  vendorAmount     : { type: Number, required: true },   // INR after commission
}, { _id: false });

// ── Individual line item ──────────────────────────────────────────────────────
const orderItemSchema = new mongoose.Schema({
  product     : { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  vendor      : { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor',  required: true },
  name        : { type: String, required: true },   // snapshot at purchase time
  image       : String,
  quantity    : { type: Number, required: true, min: 1 },
  unitPrice   : { type: Number, required: true },
  totalPrice  : { type: Number, required: true },
  variant     : mongoose.Schema.Types.Mixed,         // selected variant options
  commission  : commissionSchema,

  // Per-item fulfillment
  status : {
    type    : String,
    enum    : ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
    default : 'pending',
  },
  trackingNumber : String,
  trackingUrl    : String,
}, { _id: true });

// ── Shipping address snapshot ─────────────────────────────────────────────────
const shippingAddressSchema = new mongoose.Schema({
  name    : String,
  phone   : String,
  street  : String,
  city    : String,
  state   : String,
  pincode : String,
  country : { type: String, default: 'India' },
}, { _id: false });

// ── Main Order Schema ─────────────────────────────────────────────────────────
const orderSchema = new mongoose.Schema(
  {
    orderNumber : { type: String, unique: true },   // human-readable ID, e.g. VZ-20240101-001
    buyer : {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : 'User',
      required : true,
    },

    items           : [orderItemSchema],
    shippingAddress : shippingAddressSchema,

    // Financials
    subtotal        : { type: Number, required: true },
    shippingCharge  : { type: Number, default: 0 },
    discount        : { type: Number, default: 0 },
    totalAmount     : { type: Number, required: true },
    totalPlatformCommission : { type: Number, default: 0 },
    totalVendorPayout       : { type: Number, default: 0 },

    // Payment
    paymentStatus : {
      type    : String,
      enum    : ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
      default : 'pending',
    },
    paymentMethod       : { type: String, enum: ['stripe', 'cod', 'upi'] },
    stripePaymentIntentId : String,
    stripeTransferId    : String,

    // Overall order status (derived from item statuses)
    status : {
      type    : String,
      enum    : ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default : 'pending',
    },

    notes           : String,
    cancellationReason : String,
  },
  { timestamps: true }
);

// ── Auto-generate order number before save ────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const d   = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `VZ-${ymd}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
