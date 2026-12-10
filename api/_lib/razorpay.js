// Razorpay Orders API + payment signature check. Amounts are in paise.
const crypto = require('crypto');
const cfg = require('./env').razorpay;
const { HttpError } = require('./http');

const auth = () => 'Basic ' + Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64');

function assertConfigured() {
  if (!cfg.keyId || !cfg.keySecret) throw new HttpError(503, 'Online payments are not set up yet. Choose cash on delivery, or try again later.');
}

async function createOrder({ amountRupees, receipt, notes }) {
  assertConfigured();
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: auth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: Math.round(amountRupees * 100), currency: 'INR', receipt, notes }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Razorpay order failed (${r.status}): ${JSON.stringify(j).slice(0, 200)}`);
  return j; // { id, amount, currency, receipt, status }
}

async function fetchOrder(id) {
  assertConfigured();
  const r = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(id)}`, { headers: { Authorization: auth() } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new HttpError(400, 'Payment could not be verified.');
  return j;
}

// Razorpay signs order_id|payment_id with your key secret.
function verifySignature(orderId, paymentId, signature) {
  assertConfigured();
  const expected = crypto.createHmac('sha256', cfg.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { createOrder, fetchOrder, verifySignature, keyId: () => cfg.keyId };
