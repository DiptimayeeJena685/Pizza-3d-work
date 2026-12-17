# PizzaCraft 3D

PizzaCraft 3D is a frontend-only Next.js application for building a pizza procedurally in Three.js, keeping an itemized INR bill, and creating local demonstration invoices.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
npm run lint
npm test
npm run build
npm start
```

## Included experience

- `/` and `/builder` — interactive builder with a procedural 3D pizza, camera controls, top/perspective view, auto-rotation, expanded layers, ingredient coverage, and an accessible 2D fallback.
- `/menu` — searchable, filterable menu with 16 local pizza presets, favourites, lightweight previews, and direct loading into the builder.
- `/cart` — separate customized cart items, quantity controls, edit flow, coupon codes, and an itemized estimated bill.
- `/checkout` — validated three-step demonstration checkout for delivery, takeaway, or dine-in.
- `/bill` — local order history, A4 invoice view, thermal receipt view, print CSS, and downloadable PDF invoices.
- `/orders`, `/invoice/[id]`, `/menu/[slug]`, `/tracking/[id]`, `/about`, and `/contact` — compatibility/history, deep-link, simulated tracking, and supporting product routes from the extended brief.

## Architecture

- App Router pages are in `app/`.
- Shared client state and safe Local Storage hydration are in `context/AppProvider.js`.
- Pricing, coupon, paise-based calculations, and preset mapping are in `utils/billing.js`.
- Product, ingredient, and coupon content is local JSON under `data/`.
- Procedural Three.js geometry is in `components/three/PizzaScene.jsx`; `PizzaCanvas.jsx` loads it client-side and falls back to `PizzaFallback.jsx` when WebGL is unavailable or the scene fails.
- The visual system is centralized in `styles/globals.css` and supports light/dark themes with `prefers-reduced-motion` handling.

## Billing rules

Prices are defined in rupees in the local JSON/options, converted to integer paise for calculations, and formatted back to INR for display. A whole-pizza topping uses its full price; a left/right-half topping uses half price. Checkout adds a ₹40 packaging fee, ₹40 delivery fee for delivery orders, and a clearly labelled 5% illustrative demonstration tax.

Sample codes:

- `PIZZA10` — 10% off orders over ₹499
- `WELCOME50` — ₹50 off orders over ₹299
- `FREESHIP` — removes the delivery fee

## Demonstration limitations

There is no backend, authentication, database, real payment processor, or remote 3D asset dependency. Orders and saved creations are browser-local. Checkout must never receive real card numbers, CVVs, UPI PINs, or other sensitive credentials. The generated invoice is an illustrative demonstration invoice, not a tax invoice.

## Verification note

The source and test files were created in the workspace. The current authoring environment did not expose `node` or `npm`, so dependency installation, lint, unit tests, browser rendering, PDF download, and production build remain to be run on a machine with Node.js installed.
