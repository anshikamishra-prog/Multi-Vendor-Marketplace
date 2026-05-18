/**
 * routes/payments.js
 * Stripe Connect integration:
 *   - Checkout (PaymentIntent creation)
 *   - Vendor onboarding (Express account + account link)
 *   - Webhook handler (mark orders paid, trigger vendor transfers)
 *   - Commission-aware fund routing
 */

const express = require('express');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { authenticate, authorize } = require('../middleware/auth');
const Order   = require('../models/Order');
const Vendor  = require('../models/Vendor');
const User    = require('../models/User');
const { calculateOrderCommission } = require('../utils/commission');

const router = express.Router();

// ── POST /api/payments/create-checkout ───────────────────────────────────────
// Creates a PaymentIntent. The client uses its client_secret to confirm.
router.post('/create-checkout', authenticate, async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId)
    .populate({ path: 'items.product', select: 'category' })
    .populate({ path: 'items.vendor',  select: 'commissionRate stripeAccountId' });

  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (!order.buyer.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden.' });

  // Amount in smallest currency unit (paise for INR)
  const amountPaise = Math.round(order.totalAmount * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount   : amountPaise,
    currency : 'inr',
    metadata : {
      orderId      : order._id.toString(),
      orderNumber  : order.orderNumber,
      buyerId      : req.user._id.toString(),
    },
    // Automatic payment methods — covers cards, UPI, net banking
    automatic_payment_methods: { enabled: true },
  });

  // Persist intent ID on the order
  order.stripePaymentIntentId = paymentIntent.id;
  await order.save();

  res.json({
    success      : true,
    clientSecret : paymentIntent.client_secret,
    orderId      : order._id,
    amount       : order.totalAmount,
  });
});

// ── POST /api/payments/vendor/onboard ────────────────────────────────────────
// Creates a Stripe Express account + returns onboarding link
router.post('/vendor/onboard', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

  let stripeAccountId = vendor.stripeAccountId;

  // Create a new Express account if not already created
  if (!stripeAccountId) {
    const account = await stripe.accounts.create({
      type    : 'express',
      country : 'IN',
      email   : req.user.email,
      capabilities: {
        card_payments  : { requested: true },
        transfers      : { requested: true },
      },
      business_profile: {
        name: vendor.storeName,
      },
    });
    stripeAccountId = account.id;
    vendor.stripeAccountId = stripeAccountId;
    await vendor.save();
  }

  // Generate an Account Link for onboarding
  const accountLink = await stripe.accountLinks.create({
    account    : stripeAccountId,
    refresh_url: `${process.env.CLIENT_URL}/vendor/stripe/refresh`,
    return_url : `${process.env.CLIENT_URL}/vendor/stripe/complete`,
    type       : 'account_onboarding',
  });

  res.json({ success: true, url: accountLink.url });
});

// ── GET /api/payments/vendor/status ──────────────────────────────────────────
router.get('/vendor/status', authenticate, authorize('vendor'), async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor?.stripeAccountId) {
    return res.json({ success: true, onboarded: false });
  }

  const account = await stripe.accounts.retrieve(vendor.stripeAccountId);
  const onboarded = account.details_submitted && account.charges_enabled;

  if (onboarded && !vendor.stripeOnboarded) {
    vendor.stripeOnboarded = true;
    await vendor.save();
  }

  res.json({ success: true, onboarded, account: { chargesEnabled: account.charges_enabled } });
});

// ── POST /api/payments/webhook ────────────────────────────────────────────────
// Raw body middleware applied in index.js BEFORE express.json()
router.post('/webhook', async (req, res) => {
  const sig     = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      await handlePaymentSuccess(event.data.object);
      break;
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      await Order.findOneAndUpdate(
        { stripePaymentIntentId: intent.id },
        { paymentStatus: 'failed' }
      );
      break;
    }
  }

  res.json({ received: true });
});

// ── Webhook helper: mark paid + transfer to vendors ───────────────────────────
async function handlePaymentSuccess(paymentIntent) {
  const order = await Order.findOne({ stripePaymentIntentId: paymentIntent.id })
    .populate('items.vendor')
    .populate({ path: 'items.product', select: 'category' });

  if (!order || order.paymentStatus === 'paid') return;

  order.paymentStatus = 'paid';
  order.status        = 'confirmed';

  // Update each item status
  order.items.forEach((item) => { item.status = 'confirmed'; });

  // ── Trigger vendor payouts via Stripe Transfers ───────────────────────────
  // Group items by vendor to make one transfer per vendor
  const vendorPayouts = {};
  for (const item of order.items) {
    const vendorId = item.vendor._id.toString();
    if (!vendorPayouts[vendorId]) {
      vendorPayouts[vendorId] = {
        stripeAccountId : item.vendor.stripeAccountId,
        amount          : 0,
      };
    }
    vendorPayouts[vendorId].amount += item.commission
      ? item.commission.vendorAmount
      : item.totalPrice;
  }

  for (const [vendorId, payout] of Object.entries(vendorPayouts)) {
    if (!payout.stripeAccountId) continue;
    try {
      const transfer = await stripe.transfers.create({
        amount          : Math.round(payout.amount * 100),   // paise
        currency        : 'inr',
        destination     : payout.stripeAccountId,
        transfer_group  : order.orderNumber,
        metadata        : { orderId: order._id.toString(), vendorId },
      });

      // Update vendor aggregates
      await Vendor.findByIdAndUpdate(vendorId, {
        $inc: {
          totalRevenue  : payout.amount + (vendorPayouts[vendorId].commission || 0),
          totalEarnings : payout.amount,
          totalOrders   : 1,
        },
      });
    } catch (err) {
      console.error(`Stripe transfer failed for vendor ${vendorId}:`, err.message);
    }
  }

  await order.save();
}

module.exports = router;
