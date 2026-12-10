// Server-side source of truth for prices and Qikink mapping.
// The browser sends only product ids, variants and quantities; prices are always recomputed here.
//
// Qikink mapping
// --------------
// Recommended: create each product in Qikink (dashboard → My Products) with your design, then put its
// SKU here. Those lines are sent with search_from_my_products = 1 and need no design fields.
// Until a product is mapped, its SKU stays "TODO". In sandbox, QIKINK_SANDBOX_FALLBACK_SKU (a plain
// product such as the docs' "MVnHs-Wh-S") is used instead, so the full flow can be tested today.
// In live mode an unmapped product blocks checkout with a clear message.
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const perSize = (prefix) => Object.fromEntries(SIZES.map((s) => [s, `TODO-${prefix}-${s}`]));

const APPAREL = {
  hoodie: { name: 'Cartel Core Hoodie', price: 2999, variants: SIZES, skus: perSize('HOODIE') },
  tee: { name: 'Static Graphic Tee', price: 1299, variants: SIZES, skus: perSize('TEE') },
  pants: { name: 'Ops Cargo Pant', price: 2799, variants: SIZES, skus: perSize('CARGO') },
  cap: { name: 'Signal Cap', price: 999, variants: ['One size'], skus: { 'One size': 'TODO-CAP' } },
};

// Wall and wax pieces: one design, several formats. price = per format.
const FORMATS = {
  poster: { A4: 299, A3: 449, A2: 649, A1: 899 },
  sleeve: { '12"': 349 },
  record: { '12"': 699 },
  flag: { '90 × 150 cm': 999, '60 × 90 cm': 699 },
  sign: { '30 cm': 1199 },
};
// Wall-builder format codes → product-page variant names.
const WALL_FORMAT = { A4: 'A4', A3: 'A3', A2: 'A2', A1: 'A1', LP: '12"', REC: '12"', FLAG: '90 × 150 cm', SIGN: '30 cm' };

const DESIGNS = {
  p1: ['poster', 'Own The Culture'], p2: ['poster', 'All Eyes'], p3: ['poster', 'Signal Origin'], p4: ['poster', 'Lookbook 01'],
  p5: ['poster', 'Monogram'], p6: ['poster', 'Flagship'], p7: ['poster', 'Back Print'], p8: ['poster', 'Scan The Culture'],
  p9: ['poster', 'Worldwide'], p10: ['poster', 'Static'], p11: ['poster', 'Est. 24'], p12: ['poster', 'Open Late'],
  l1: ['sleeve', 'TX-001 Sleeve'], l2: ['sleeve', 'Crosshair Sleeve'], l3: ['sleeve', 'Star Sleeve'], l4: ['sleeve', 'Side B Sleeve'],
  l5: ['sleeve', 'Monogram Sleeve'], l6: ['sleeve', 'Checker Sleeve'], l7: ['sleeve', 'Lookbook Sleeve'], l8: ['sleeve', 'Culture Sleeve'],
  v1: ['record', 'TX-001 Side A'], v2: ['record', 'All Eyes Side B'], v3: ['record', 'Night Signal'],
  f1: ['flag', 'Wordmark Flag'], f2: ['flag', 'Checker Flag'], f3: ['flag', 'All Eyes Flag'],
  s1: ['sign', 'On Air Sign'], s2: ['sign', 'Eyes Up Sign'],
};

// Build the full product table: id → { name, variants: { variant: { price, sku } } }
const PRODUCTS = {};
for (const [id, p] of Object.entries(APPAREL)) {
  PRODUCTS[id] = { name: p.name, variants: Object.fromEntries(p.variants.map((v) => [v, { price: p.price, sku: p.skus[v] }])) };
}
for (const [id, [cat, name]] of Object.entries(DESIGNS)) {
  PRODUCTS[id] = {
    name,
    variants: Object.fromEntries(Object.entries(FORMATS[cat]).map(([v, price]) => [v, { price, sku: `TODO-${id.toUpperCase()}-${v.replace(/[^A-Za-z0-9]/g, '')}` }])),
  };
}

// Paste real Qikink SKUs here once the products exist on Qikink, e.g.
// OVERRIDES['hoodie']['L'] = 'HC-HOODIE-BLK-L';
const OVERRIDES = {};
for (const [id, vs] of Object.entries(OVERRIDES)) for (const [v, sku] of Object.entries(vs)) if (PRODUCTS[id]?.variants[v]) PRODUCTS[id].variants[v].sku = sku;

module.exports = { PRODUCTS, WALL_FORMAT, isMapped: (sku) => !!sku && !sku.startsWith('TODO') };
