// POST /api/confirm  { token, razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Verifies the payment really happened (signature + Razorpay order amount/receipt), then places the
// order on Qikink as Prepaid. Safe to call twice: Qikink rejects a reused order_number and we treat that
// as already placed.
const { route, readBody, HttpError } = require('./_lib/http');
const { unsign, qikinkPayload } = require('./_lib/order');
const razorpay = require('./_lib/razorpay');
const qikink = require('./_lib/qikink');

module.exports = route('POST', async (req) => {
  const b = readBody(req);
  const t = unsign(b.token);
  if (b.razorpay_order_id !== t.rpOrderId) throw new HttpError(400, 'Payment does not match this checkout.');
  if (!razorpay.verifySignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature)) {
    throw new HttpError(400, 'Payment could not be verified. If money was taken, it will be refunded automatically by Razorpay.');
  }
  const rp = await razorpay.fetchOrder(t.rpOrderId);
  if (rp.receipt !== t.orderNumber || Number(rp.amount) !== Math.round(t.total * 100) || Number(rp.amount_paid) < Number(rp.amount)) {
    throw new HttpError(400, 'Payment amount does not match the order.');
  }
  try {
    const r = await qikink.createOrder(qikinkPayload({ orderNumber: t.orderNumber, method: 'prepaid', total: t.total, lines: t.lines, address: t.address }));
    return { status: 'placed', order_number: t.orderNumber, qikink_order_id: r.order_id, payment_id: b.razorpay_payment_id, total: t.total, method: 'prepaid' };
  } catch (e) {
    // Paid but not placed: never lose this. Log everything needed to place it by hand.
    console.error('[confirm] PAID BUT NOT PLACED', JSON.stringify({ order: t.orderNumber, payment: b.razorpay_payment_id, error: e.message }));
    throw new HttpError(502, `Your payment went through (ref ${b.razorpay_payment_id}) but we couldn't hand the order to our print partner. We've logged it and will place it manually or refund you. Order ${t.orderNumber}.`, { order_number: t.orderNumber, paid: true });
  }
});
