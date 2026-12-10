// Qikink Custom API client (docs: "Qikink API - Orders (List) 08-25").
// Token: POST /api/token (x-www-form-urlencoded ClientId + client_secret) -> { Accesstoken, expires_in }.
// Every token call overwrites the previous token, so a token cached by one serverless instance can be
// invalidated by another. We cache it, and on an auth failure fetch a new one and retry once.
const cfg = require('./env').qikink;
const { HttpError } = require('./http');

let cached = { token: '', exp: 0 };
let clientId = cfg.clientId, clientSecret = cfg.clientSecret;

async function requestToken(id, secret) {
  const r = await fetch(`${cfg.base}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ClientId: id, client_secret: secret }),
  });
  const j = await r.json().catch(() => ({}));
  return r.ok && j.Accesstoken ? j : { error: `${r.status} ${JSON.stringify(j).slice(0, 160)}` };
}

async function getToken(force = false) {
  if (!clientId || !clientSecret) throw new HttpError(503, 'Qikink is not configured yet.');
  if (!force && cached.token && Date.now() < cached.exp) return cached.token;
  let j = await requestToken(clientId, clientSecret);
  if (j.error) {
    // Common setup slip: Client ID and Client Secret pasted the other way round.
    const swapped = await requestToken(clientSecret, clientId);
    if (swapped.error) {
      console.error(`[qikink] token failed (${cfg.live ? 'live' : 'sandbox'}): ${j.error}`);
      throw new HttpError(503, `Couldn't connect to Qikink ${cfg.live ? 'live' : 'sandbox'}. Check QIKINK_CLIENT_ID and QIKINK_CLIENT_SECRET.`);
    }
    console.warn('[qikink] QIKINK_CLIENT_ID and QIKINK_CLIENT_SECRET look swapped in your env. Using them the other way round; please fix the env.');
    [clientId, clientSecret] = [clientSecret, clientId];
    j = swapped;
  }
  cached = { token: j.Accesstoken, exp: Date.now() + (Number(j.expires_in || 3600) - 120) * 1000 };
  return cached.token;
}

// Lets /api/status report whether the keys actually work (not just whether they're set).
async function ping() {
  try { await getToken(); return { ok: true }; } catch (e) { return { ok: false, error: e.message }; }
}

const looksLikeAuthError = (status, j) =>
  status === 401 || status === 403 || /token|unauthori[sz]ed/i.test(String(j && (j.error || j.message) || ''));

async function call(path, init = {}, retried = false) {
  const token = await getToken(retried);
  const r = await fetch(`${cfg.base}${path}`, {
    ...init,
    headers: { ClientId: clientId, Accesstoken: token, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  });
  if (r.status === 429) throw new HttpError(503, 'Our print partner is busy. Please try again in a minute.');
  const j = await r.json().catch(() => ({}));
  if (!retried && looksLikeAuthError(r.status, j)) return call(path, init, true);
  return { status: r.status, body: j };
}

// Create an order. Returns { order_id } or throws with Qikink's validation message.
async function createOrder(payload) {
  const { status, body } = await call('/api/order/create', { method: 'POST', body: JSON.stringify(payload) });
  if (status === 200 && body.order_id) return { order_id: body.order_id };
  const msg = body.error || body.message || `HTTP ${status}`;
  // Same order_number sent twice (retry after a timeout): treat as already created.
  if (/already|duplicate|exist/i.test(msg) && /order/i.test(msg)) return { order_id: null, duplicate: true };
  const err = new HttpError(502, `Qikink rejected the order: ${msg}`);
  err.qikink = body;
  throw err;
}

// Look up one order by our reference (Qikink stores it as "<clientId>_<ref>", the search accepts either).
async function findOrder(ref) {
  const q = new URLSearchParams({ order_reference_no: ref });
  const { status, body } = await call(`/api/order/list?${q}`);
  if (status !== 200 || !body.success) return null;
  return (body.data || [])[0] || null;
}

module.exports = { createOrder, findOrder, ping, isLive: () => cfg.live };
