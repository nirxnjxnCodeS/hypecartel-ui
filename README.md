# HypeCartel UI

Storefront UI for **HypeCartel**, a streetwear and wall-culture label. Apparel, posters, flags, vinyl decor and objects, all running on "The Signal": every drop is a numbered transmission (TX-001).

Plain HTML, CSS and JavaScript. No build step.

## Run it locally

```bash
cp .env.example .env      # then fill in your keys (see below)
npm run dev               # site + checkout API on http://localhost:5173
```

Node 18 or newer. No packages to install. `npm run static` serves the UI alone (no checkout).

## Checkout and fulfilment (Razorpay + Qikink)

```
Browser (bag → #checkout)
   │  cart: product ids, variants, quantities. No prices are trusted from the browser.
   ▼
/api/quote      prices the cart on the server (kits −15%, shipping, ₹50 prepaid discount)
/api/checkout   COD → order sent to Qikink straight away
                Prepaid → Razorpay order + signed checkout token
   ▼ Razorpay Checkout (UPI, cards, netbanking)
/api/confirm    verifies the Razorpay signature and amount, then sends the order to Qikink as Prepaid
/api/track      order status, courier, AWB and tracking link from Qikink (shown at #order-<number>)
/api/status     which keys are configured (no secrets)
```

Secrets live only in environment variables (`.env` locally, Vercel → Settings → Environment Variables in production):

| Key | Where to get it |
|---|---|
| `QIKINK_CLIENT_ID`, `QIKINK_CLIENT_SECRET` | dashboard.qikink.com → Integration → Custom API. The secret differs between sandbox and live |
| `QIKINK_ENV` | `sandbox` while testing, `live` after Qikink grants live access |
| `QIKINK_SANDBOX_FALLBACK_SKU` | Sandbox only. A plain Qikink SKU used for products not mapped yet, so the flow can be tested now |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay dashboard → API Keys (Test Mode first) |
| `ORDER_SIGNING_SECRET` | Any random 32+ character string |

### Connecting real products

Prices and Qikink SKUs live in `api/_lib/catalog.js`. Create each product in Qikink (My Products) with its design, then add its SKU per size or format in `OVERRIDES`. Those lines are sent with `search_from_my_products = 1`. Unmapped products block checkout in live mode with a clear message.

### Deploy

Import the GitHub repo in Vercel, add the environment variables, deploy. Static files and `/api` functions deploy together.

### Known limits (Qikink API)

- Orders can't be cancelled through the API; cancel on the Qikink dashboard.
- Qikink doesn't push status changes; `/api/track` reads the latest status on request.
- The order lookup doesn't work on the Qikink sandbox yet (their notice); tracking works on live.
- Rate limit: 60 requests a minute.
- No database yet: Razorpay and Qikink hold the records. If a paid order fails to reach Qikink, the customer sees their payment reference and the server logs `PAID BUT NOT PLACED` with everything needed to place it by hand. Add a database and a Razorpay webhook before high volume.

## What's inside

| Area | What it does |
|---|---|
| Intro | Outfit-style loading screen: card stack, counter and an inverted wordmark, then the page slides up |
| Hero | Crosshair cursor that locks onto products in the lookbook photo, with shoppable tags |
| Channels | Wear, Wall, Wax, Objects |
| TX-001 drop grid | Asymmetric grid with an image-swap hover |
| Build your wall | 19 layouts, auto-fill, swap, resize, snap guides, wall kits at 15% off, furniture and wall colours |
| 3D room | Drops the current wall into a Three.js room with day and night lighting |
| Share card | Story-sized (1080 × 1920) image of your wall |
| Shop | Channel tabs, filters, sort, Grid and Index views |
| Archive | Infinite draggable canvas of every piece |
| Fit room | Height, build and size picker with a fit meter |
| Product page | Gallery with zoom lens, sizes and formats, pincode and COD check, fit help |
| Bag | Drawer with quantities, free-shipping bar and UPI nudge |
| Mobile | Bottom nav, sticky add-to-bag, swipeable gallery |

Routes use the URL hash: `#shop`, `#shop-wall`, `#p-hoodie`, `#wall`, `#archive`, `#fit`.

## Structure

```
index.html
css/          base, tokens, intro, header, hero, channels, wall, shop, home,
              india, motion, mobile, interactions, discovery, checkout
js/app.js     all front-end behaviour
assets/img/   lookbook and product images
api/          Vercel functions: quote, checkout, confirm, track, status
api/_lib/     Qikink + Razorpay clients, catalog (prices and SKUs), pricing and validation
scripts/      local dev server
```

## Placeholders before launch

- Product photos are crops from the brand board; replace with real shots.
- Wall pieces (posters, sleeves, records, flags, signs) are placeholder designs.
- Prices, the ₹50 UPI offer and the ₹999 free-shipping line are examples.
- Pincode delivery dates on product pages are simulated.
- Tune in and Notify me are front-end only.
- Add the WhatsApp business number in the product page link.

External scripts load from CDNs on demand: Three.js (3D room) and Lenis (smooth scroll on desktop). Fonts: Archivo, Urbanist, JetBrains Mono from Google Fonts.
