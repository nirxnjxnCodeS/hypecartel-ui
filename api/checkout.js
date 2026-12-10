// POST /api/checkout  { cart, address, method: 'prepaid' | 'cod' }
//   prepaid → creates a Razorpay order and returns what the browser needs to open Razorpay Checkout,
//             plus a signed token that /api/confirm uses after payment.
//   cod     → sends the order to Qikink straight away (gateway COD).
const { route, readBody, HttpError } = require('./_lib/http');
const { quote, cleanAddress, newOrderNumber, sign, qikinkPayload } = require('./_lib/order');
const razorpay = require('./_lib/razorpay');
const qikink = require('./_lib/qikink');
const env = require('./_lib/env');

module.exports = route('POST', async (req) => {
  const body = readBody(req);
  const method = body.method === 'cod' ? 'cod' : 'prepaid';
  const address = cleanAddress(body.address);
  const q = quote(body.cart, method);
  const orderNumber = newOrderNumber();
  // Validate the Qikink side before taking any money (unmapped products, address limits).
  const payload = qikinkPayload({ orderNumber, method, total: q.total, lines: q._lines, address });

  if (method === 'cod') {
    if (!env.shop.codEnabled) throw new HttpError(400, 'Cash on delivery is not available right now.');
    const r = await qikink.createOrder(payload);
    return { status: 'placed', order_number: orderNumber, qikink_order_id: r.order_id, total: q.total, method };
  }

  const rp = await razorpay.createOrder({ amountRupees: q.total, receipt: orderNumber, notes: { order_number: orderNumber } });
  const token = sign({ orderNumber, rpOrderId: rp.id, total: q.total, lines: q._lines, address, exp: Date.now() + 60 * 60 * 1000 });
  return {
    status: 'pay', order_number: orderNumber, total: q.total,
    razorpay: { key: razorpay.keyId(), order_id: rp.id, amount: rp.amount, currency: rp.currency },
    prefill: { name: `${address.first_name} ${address.last_name}`.trim(), email: address.email, contact: address.phone },
    token,
  };
});
