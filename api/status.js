// GET /api/status  → which parts are configured and whether Qikink accepts the keys (no secrets returned).
const { route } = require('./_lib/http');
const env = require('./_lib/env');
const qikink = require('./_lib/qikink');
const { STATES } = require('./_lib/order');

module.exports = route('GET', async () => {
  const configured = !!(env.qikink.clientId && env.qikink.clientSecret);
  const check = configured ? await qikink.ping() : { ok: false };
  return {
    ok: true,
    qikink: { configured, connected: check.ok, error: check.ok ? null : check.error || null, mode: env.qikink.live ? 'live' : 'sandbox', sandboxFallback: !env.qikink.live && !!env.qikink.sandboxFallbackSku },
    razorpay: { configured: !!(env.razorpay.keyId && env.razorpay.keySecret), mode: env.razorpay.keyId.startsWith('rzp_live') ? 'live' : 'test' },
    signing: env.signingSecret.length >= 24,
    cod: env.shop.codEnabled,
    states: STATES,
  };
});
