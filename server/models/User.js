/**
 * models/User.js
 * Represents all platform users: buyers, vendors, and admins.
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label     : { type: String, default: 'Home' },
  street    : { type: String, required: true },
  city      : { type: String, required: true },
  state     : { type: String, required: true },
  pincode   : { type: String, required: true },
  country   : { type: String, default: 'India' },
  isDefault : { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema(
  {
    name  : { type: String, required: true, trim: true },
    email : {
      type     : String,
      required : true,
      unique   : true,
      lowercase: true,
      trim     : true,
    },
    password : { type: String, required: true, minlength: 6, select: false },

    // Role-based access control
    role : {
      type    : String,
      enum    : ['buyer', 'vendor', 'admin'],
      default : 'buyer',
    },

    phone     : { type: String },
    avatar    : { type: String },           // URL to profile picture
    addresses : [addressSchema],

    // Buyer-specific
    wishlist : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    cart     : [
      {
        product  : { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity : { type: Number, default: 1, min: 1 },
      },
    ],

    // Account state
    isEmailVerified : { type: Boolean, default: false },
    isActive        : { type: Boolean, default: true },
    lastLogin       : { type: Date },
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── Instance method: compare passwords ───────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Remove sensitive fields from JSON output ──────────────────────────────────
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
