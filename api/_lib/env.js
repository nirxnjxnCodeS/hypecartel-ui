// Reads configuration from environment variables (set in Vercel → Settings → Environment Variables,
// or in a local .env file when using `npm run dev`). Secrets never reach the browser.
const env = (k, d = '') => (process.env[k] ?? d).toString().trim();

module.exports = {
  qikink: {
    clientId: env('QIKINK_CLIENT_ID'),
    clientSecret: env('QIKINK_CLIENT_SECRET'),
    live: env('QIKINK_ENV', 'sandbox') === 'live',
    get base() { return this.live ? 'https://api.qikink.com' : 'https://sandbox.qikink.com'; },
    // Sandbox only: a Qikink plain-product SKU used for any product that isn't mapped yet,
    // so the whole flow can be tested before the real products exist.
    sandboxFallbackSku: env('QIKINK_SANDBOX_FALLBACK_SKU'),
  },
  razorpay: {
    keyId: env('RAZORPAY_KEY_ID'),
    keySecret: env('RAZORPAY_KEY_SECRET'),
  },
  signingSecret: env('ORDER_SIGNING_SECRET'),
  shop: {
    freeShippingOver: Number(env('FREE_SHIPPING_OVER', '999')),
    shippingFee: Number(env('SHIPPING_FEE', '79')),
    prepaidDiscount: Number(env('PREPAID_DISCOUNT', '50')),
    kitDiscount: Number(env('WALL_KIT_DISCOUNT', '0.15')),
    codEnabled: env('COD_ENABLED', 'true') !== 'false',
  },
};
