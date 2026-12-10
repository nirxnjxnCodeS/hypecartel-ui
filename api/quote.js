// POST /api/quote  { cart, method: 'prepaid' | 'cod' }  → server-priced totals for the checkout summary.
const { route, readBody } = require('./_lib/http');
const { quote } = require('./_lib/order');

module.exports = route('POST', async (req) => {
  const { cart, method } = readBody(req);
  const { _lines, ...q } = quote(cart, method === 'cod' ? 'cod' : 'prepaid');
  return q;
});
