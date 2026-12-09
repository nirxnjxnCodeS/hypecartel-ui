# HypeCartel UI

Storefront UI for **HypeCartel**, a streetwear and wall-culture label. Apparel, posters, flags, vinyl decor and objects, all running on "The Signal": every drop is a numbered transmission (TX-001).

Plain HTML, CSS and JavaScript. No build step.

## Run it locally

Serve the folder over http (opening `index.html` straight from disk breaks the 3D room and the share card, because browsers block canvas reads from `file://`).

```bash
# Node
npx serve -l 5173 .

# or Python
python3 -m http.server 5173
```

Then open http://localhost:5173.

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
css/        base, tokens, intro, header, hero, channels, wall, shop, home,
            india, motion, mobile, interactions, discovery
js/app.js   all behaviour
assets/img/ lookbook and product images
```

## Placeholders before launch

- Product photos are crops from the brand board; replace with real shots.
- Wall pieces (posters, sleeves, records, flags, signs) are placeholder designs.
- Prices, the ₹50 UPI offer and the ₹999 free-shipping line are examples.
- Pincode delivery dates are simulated; connect a courier serviceability API.
- Checkout, Tune in and Notify me are front-end only.
- Add the WhatsApp business number in the product page link.

External scripts load from CDNs on demand: Three.js (3D room) and Lenis (smooth scroll on desktop). Fonts: Archivo, Urbanist, JetBrains Mono from Google Fonts.
