// Small helpers shared by the API routes.
class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) { try { return JSON.parse(req.body); } catch { throw new HttpError(400, 'Invalid JSON'); } }
  return {};
}

// Wrap a route: enforce the method, turn thrown HttpErrors into clean JSON, hide internals.
function route(method, fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== method) { res.setHeader('Allow', method); return res.status(405).json({ error: `Use ${method}` }); }
    try {
      const out = await fn(req, res);
      if (!res.headersSent) res.status(200).json(out);
    } catch (e) {
      const known = e instanceof HttpError;
      const status = known ? e.status : 500;
      if (status >= 500) console.error('[api]', known ? e.message : e);
      // Our own HttpErrors carry customer-safe messages; anything unexpected is hidden.
      res.status(status).json({ error: known ? e.message : 'Something went wrong on our side. Please try again.', ...(e.extra || {}) });
    }
  };
}

module.exports = { HttpError, readBody, route };
