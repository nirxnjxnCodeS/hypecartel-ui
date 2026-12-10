// GET /api/track?ref=<order_number>  → status, stage, courier, AWB and tracking link from Qikink.
const { route, HttpError } = require('./_lib/http');
const qikink = require('./_lib/qikink');

const STAGES = [
  ['placed', ['Live', 'To be Printed', 'On Hold', 'Live-OOS', 'Out Of Stock', 'No-Data']],
  ['printing', ['Partially Printed', 'Printed', 'S-Printed', 'Stitched/QC', 'Partitally Picklisted', 'Dispatch Ready']],
  ['shipped', ['Manifested', 'PIcked Up', 'In-Transit', 'Out for Delivery', 'Delivery rescheduled', 'Not attempted', 'Consignee unavailable', 'Residence / office closed', 'OTP not shared', 'Misrouted', 'ODA']],
  ['delivered', ['Delivered', 'Self collect']],
];
const stageOf = (s) => (STAGES.find(([, list]) => list.some((x) => x.toLowerCase() === String(s).toLowerCase())) || ['issue'])[0];

module.exports = route('GET', async (req) => {
  const ref = String((req.query && req.query.ref) || new URL(req.url, 'http://x').searchParams.get('ref') || '');
  if (!/^[a-z0-9_]{3,22}$/.test(ref)) throw new HttpError(400, 'Invalid order number.');
  const o = await qikink.findOrder(ref);
  if (!o) {
    return { found: false, ref, message: qikink.isLive() ? 'We have your order. Tracking appears once it is processed.' : 'Tracking is not available on the Qikink sandbox. It works on the live account.' };
  }
  const sh = o.shipping || {};
  return {
    found: true, ref, status: o.status, stage: stageOf(o.status), placed_on: o.created_on, delivered_on: o.delivered_on,
    payment: o.payment_type, total: o.total_order_value,
    courier: sh.courier_provider_name ? String(sh.courier_provider_name).trim() : null, awb: sh.awb || null,
    tracking_link: sh.awb ? sh.tracking_link : null,
  };
});
