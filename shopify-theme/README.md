# HypeCartel · Shopify theme (trial)

The HypeCartel prototype ported to a Shopify Online Store 2.0 theme. It has the same CSS, intro, cursor, hover swaps, wall builder, 3D room, Index view and Archive canvas. Shopify supplies the products, cart, checkout, payments and orders, and Qikink fulfils the orders through its Shopify app.

## Preview it (about 10 minutes, free)

1. Create a free **development store** at https://partners.shopify.com (Stores → Add store → Development store).
2. Install the Shopify CLI on your Mac: `brew tap shopify/shopify && brew install shopify-cli`
3. From the repo root, run: `shopify theme dev --path shopify-theme --store YOUR-STORE.myshopify.com`
   Open the http://127.0.0.1:9292 link it prints. Edits to the files hot-reload.
4. In the store admin:
   - Add a few products. Give each one a **product type** (Tee, Hoodie, Tapestry…), because type drives the filter chips and the size finder.
   - Create collections with the handles `wear`, `wall`, `wax` and `objects`.
   - Create a page with the handle `archive` and pick the template `page.archive`.
5. Go to Online Store → Customize to pick hotspot products, the drop collection and channel collections.

To push it as an unpublished theme: `shopify theme push --path shopify-theme --unpublished`

## Qikink

Install the **Qikink** app from the Shopify App Store and connect your Qikink account. Then push or link your designed products. Paid orders sync to Qikink automatically. Payments: enable Razorpay or Cashfree (UPI, cards, COD) in Settings → Payments.

## What's real vs preview

| Piece | Status |
|---|---|
| Home intro, hero, hotspots, drop grid, marquees, manifesto | Live, driven by products and collections |
| Collection grid / Index view, type chips, sort | Live |
| Product page: gallery, zoom lens, variants, pincode/COD estimate, size finder, sticky buy | Live (the pincode check is an estimate) |
| Bag drawer (AJAX cart), quick add, free-shipping bar | Live |
| Archive canvas (`/pages/archive`) | Live (pulls every product) |
| Tune in | Live (Shopify customer signup, tagged `newsletter`) |
| Wall builder + 3D room | Inspiration only; "Notify me" until wall kits exist |
| Fit room | Not ported yet |
| Checkout | Shopify's own checkout: set the logo and colours in Settings → Checkout. It can't be fully redesigned on non-Plus plans. |

Page-to-page transitions use cross-document View Transitions (Chrome and Edge, Safari 18.2+). Other browsers get a normal page load.
