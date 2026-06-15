// ─────────────────────────────────────────────────────────────────────────────
//  routes/payment.js — Razorpay Payment Routes
//
//  POST /api/create-order   → Creates a Razorpay order, returns order_id + key
//  POST /api/verify-payment → Verifies payment signature using HMAC-SHA256
// ─────────────────────────────────────────────────────────────────────────────
'use strict';

const express  = require('express');
const Razorpay = require('razorpay');
const crypto   = require('crypto'); // Node.js built-in — no install needed

const router = express.Router();

// ── Razorpay SDK Instance ──────────────────────────────────────────────────
// Initialised lazily so missing keys show a clear error at request time,
// not at startup (useful on cold start when env may load slightly late).
function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys are missing. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file.');
  }
  return new Razorpay({
    key_id    : process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// ── POST /api/create-order ─────────────────────────────────────────────────
//  Creates a Razorpay order for the configured payment amount.
//  Returns: { order_id, key_id, amount, currency, name, description }
// ──────────────────────────────────────────────────────────────────────────
router.post('/create-order', async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();

    const amountPaise = parseInt(process.env.PAYMENT_AMOUNT_PAISE) || 100; // default ₹1

    const options = {
      amount  : amountPaise,   // in paise (100 = ₹1)
      currency: 'INR',
      receipt : `receipt_${Date.now()}`,
      notes   : {
        description: 'Resume Builder — PDF Export',
      },
    };

    const order = await razorpay.orders.create(options);

    res.json({
      order_id   : order.id,
      key_id     : process.env.RAZORPAY_KEY_ID,
      amount     : order.amount,
      currency   : order.currency,
      name       : 'Resume Builder',
      description: `Unlock PDF Export — ₹${amountPaise / 100}`,
    });
  } catch (err) {
    console.error('[create-order] Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/verify-payment ───────────────────────────────────────────────
//  Verifies the Razorpay payment signature using HMAC-SHA256.
//  Razorpay signs: `order_id|payment_id` with the key_secret.
//
//  Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
//  Returns: { success: true } or { success: false, error: string }
// ──────────────────────────────────────────────────────────────────────────
router.post('/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validate all fields are present
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing payment fields' });
    }

    // Generate expected signature
    const body           = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSig    = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isValid = expectedSig === razorpay_signature;

    if (isValid) {
      console.log(`[verify-payment] ✅ Payment verified — Order: ${razorpay_order_id} | Payment: ${razorpay_payment_id}`);
      return res.json({ success: true, payment_id: razorpay_payment_id });
    } else {
      console.warn(`[verify-payment] ❌ Signature mismatch — Order: ${razorpay_order_id}`);
      return res.status(400).json({ success: false, error: 'Payment signature verification failed' });
    }
  } catch (err) {
    console.error('[verify-payment] Error:', err.message);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
