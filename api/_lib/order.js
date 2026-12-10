// Pricing, validation, signed order tokens and the Qikink payload.
const crypto = require('crypto');
const { PRODUCTS, WALL_FORMAT, isMapped } = require('./catalog');
const env = require('./env');
const { HttpError } = require('./http');

const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

// ---- cart → priced lines --------------------------------------------------------------
// Cart items from the browser:
//   { id, variant, qty }                                   product
//   { kit: true, layout, qty, pieces: [{ d, f }, ...] }    wall kit (15% off when 3+ pieces)
function priceCart(cart) {
  if (!Array.isArray(cart) || !cart.length) throw new HttpError(400, 'Your bag is empty.');
  if (cart.length > 40) throw new HttpError(400, 'Too many items in one order.');
  const lines = []; let kitSavings = 0;
  const line = (id, variant, qty, label) => {
    const p = PRODUCTS[id]; const v = p && p.variants[variant];
    if (!v) throw new HttpError(400, `${label || id} (${variant}) isn't available.`);
    const q = Math.max(1, Math.min(10, parseInt(qty, 10) || 1));
    return { id, variant, qty: q, name: p.name, unit: v.price, sku: v.sku };
  };
  for (const it of cart) {
    if (it && it.kit) {
      const pieces = Array.isArray(it.pieces) ? it.pieces.slice(0, 30) : [];
      if (!pieces.length) throw new HttpError(400, 'A wall kit in your bag has no pieces.');
      const q = Math.max(1, Math.min(5, parseInt(it.qty, 10) || 1));
      const kitLines = pieces.map((pc) => line(pc.d, WALL_FORMAT[pc.f], q, pc.d));
      const sum = kitLines.reduce((a, l) => a + l.unit * l.qty, 0);
      if (kitLines.length >= 3) kitSavings += Math.round(sum * env.shop.kitDiscount);
      kitLines.forEach((l) => { l.kit = String(it.layout || 'Wall kit').slice(0, 40); lines.push(l); });
    } else {
      lines.push(line(it && it.id, it && it.variant, it && it.qty, it && it.name));
    }
  }
  return { lines, kitSavings };
}

function quote(cart, method) {
  const { lines, kitSavings } = priceCart(cart);
  const subtotal = lines.reduce((a, l) => a + l.unit * l.qty, 0);
  const afterKit = subtotal - kitSavings;
  const shipping = afterKit >= env.shop.freeShippingOver ? 0 : env.shop.shippingFee;
  const prepaid = method === 'prepaid' ? Math.min(env.shop.prepaidDiscount, afterKit) : 0;
  const total = Math.max(1, afterKit + shipping - prepaid);
  return {
    lines: lines.map(({ sku, ...l }) => l),
    subtotal, kitSavings, shipping, prepaidDiscount: prepaid, total,
    freeShippingOver: env.shop.freeShippingOver, codEnabled: env.shop.codEnabled,
    _lines: lines,
  };
}

// ---- address --------------------------------------------------------------------------
function cleanAddress(a = {}) {
  const s = (v, n = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const out = {
    first_name: s(a.first_name, 60), last_name: s(a.last_name, 60), phone: String(a.phone ?? '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''),
    email: s(a.email, 120).toLowerCase(), address1: s(a.address1, 200), address2: s(a.address2, 200), city: s(a.city, 60),
    zip: String(a.zip ?? '').replace(/\D/g, ''), province: s(a.province, 60), country_code: 'IN',
  };
  const bad = [];
  if (!out.first_name) bad.push('first name');
  if (!/^[6-9]\d{9}$/.test(out.phone)) bad.push('a 10-digit mobile number');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) bad.push('a valid email');
  if (out.address1.length < 5) bad.push('address');
  if (!out.city) bad.push('city');
  if (!/^[1-9]\d{5}$/.test(out.zip)) bad.push('a 6-digit pincode');
  if (!STATES.includes(out.province)) bad.push('state');
  if (bad.length) throw new HttpError(400, `Please add ${bad.join(', ')}.`, { fields: bad });
  // Qikink: address1 max 90 chars, overflow into address2.
  if (out.address1.length > 90) {
    const cut = out.address1.lastIndexOf(' ', 90) > 40 ? out.address1.lastIndexOf(' ', 90) : 90;
    out.address2 = (out.address1.slice(cut).trim() + ' ' + out.address2).trim().slice(0, 200);
    out.address1 = out.address1.slice(0, cut).trim();
  }
  return out;
}

// ---- order numbers + signed tokens ----------------------------------------------------
// Qikink: max 15 chars, a-z 0-9 _ only, unique.
const newOrderNumber = () => 'hc' + Date.now().toString(36) + crypto.randomBytes(2).toString('hex').slice(0, 3);

function sign(data) {
  if (!env.signingSecret || env.signingSecret.length < 24) throw new HttpError(503, 'Checkout is not configured (ORDER_SIGNING_SECRET).');
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  const mac = crypto.createHmac('sha256', env.signingSecret).update(body).digest('base64url');
  return `${body}.${mac}`;
}
function unsign(token) {
  const [body, mac] = String(token || '').split('.');
  if (!body || !mac) throw new HttpError(400, 'Checkout session is invalid. Please start again.');
  const expect = crypto.createHmac('sha256', env.signingSecret).update(body).digest('base64url');
  const a = Buffer.from(expect), b = Buffer.from(mac);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpError(400, 'Checkout session is invalid. Please start again.');
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (Date.now() > data.exp) throw new HttpError(400, 'Checkout session expired. Please start again.');
  return data;
}

// ---- Qikink payload -------------------------------------------------------------------
function qikinkPayload({ orderNumber, method, total, lines, address }) {
  const fallback = !env.qikink.live && env.qikink.sandboxFallbackSku;
  const missing = lines.filter((l) => !isMapped(l.sku));
  if (missing.length && !fallback) {
    throw new HttpError(409, `These pieces aren't connected to our print partner yet: ${[...new Set(missing.map((l) => l.name))].join(', ')}.`);
  }
  // Merge identical SKUs into one line (Qikink quantity max 100).
  const merged = new Map();
  for (const l of lines) {
    const mapped = isMapped(l.sku);
    const key = mapped ? l.sku : `__fallback_${l.unit}`;
    const cur = merged.get(key) || { sku: mapped ? l.sku : fallback, unit: l.unit, qty: 0, mapped };
    cur.qty = Math.min(100, cur.qty + l.qty); merged.set(key, cur);
  }
  return {
    order_number: orderNumber,
    qikink_shipping: '1',
    gateway: method === 'prepaid' ? 'Prepaid' : 'COD',
    total_order_value: String(total),
    line_items: [...merged.values()].map((m) => m.mapped
      ? { search_from_my_products: 1, quantity: String(m.qty), price: String(m.unit), sku: m.sku }
      // Sandbox stand-in: a plain (unprinted) product, print_type_id 1, no designs.
      : { search_from_my_products: 0, print_type_id: '1', quantity: String(m.qty), price: String(m.unit), sku: m.sku }),
    shipping_address: {
      first_name: address.first_name, last_name: address.last_name, address1: address.address1, ...(address.address2 ? { address2: address.address2 } : {}),
      phone: address.phone, email: address.email, city: address.city, zip: address.zip, province: address.province, country_code: 'IN',
    },
  };
}

module.exports = { quote, cleanAddress, newOrderNumber, sign, unsign, qikinkPayload, STATES };
