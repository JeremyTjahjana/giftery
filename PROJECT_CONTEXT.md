# GifteryArt — Project Context

Use this file when starting a new Codex task in this repository. It records the product direction and current UI scope so the work can continue without the prior chat history.

## What we are building

GifteryArt is an Indonesian website for personalized, 3D-printed gifts. It is built with Next.js and Three.js. The current phase is the customer-facing UI and navigable page flow only.

The store sells two core products:

1. **Fidget Clicker** — one mechanical keycap switch inside a customizable clicker. The keycap body can eventually use different shapes, colors, relief/raised details, and an attachment hole for a chain. The chain itself should not appear in the 3D preview.
2. **Puzzle Keycap Custom** — a series of letter keycaps, mainly customized by letter and color. Users can add up to eight keycaps.

The main customer use case is a gift for a friend, loved one, or event. The tone should use Indonesian **kamu**.

## Intended future flow

1. Browse the homepage and products.
2. Sign in before creating or saving a design (Clerk is planned, but not implemented).
3. Customize a product and save it.
4. Saving generates a design code.
5. The buyer gives the shop that code and quantity through WhatsApp or Shopee; the shop can retrieve the design and printing file in a future admin app.

There is no backend, authentication, real persistence, checkout, production print-file generation, or admin dashboard in this repository yet. Use demo data for the UI.

## Brand and visual direction

- Brand name: **GifteryArt**
- Language: Indonesian
- Style: clean and premium, with a slightly cheerful, colorful gift feel
- Palette: cream/off-white backgrounds, deep navy text, strong blue accent; colorful products carry most visual interest
- Typography: large, confident, editorial composition with generous whitespace
- Avoid generic SaaS patterns: fewer cards, pills, badges, tiny decorative dots, excessive rounded rectangles, and heavy shadows
- Keep 3D products prominent. In hero sections the model is large, behind the text, slightly toward the right, clearly visible but not a faint watermark.
- Keep responsive layouts deliberate on mobile, tablet, and desktop.

## Current pages and UI expectations

- **Beranda**: 3D hero, product choices in an aligned 50%/50% desktop layout, demo customer reviews with text, star rating, and profile treatment, FAQ, and a closing CTA. Do not restore the previously removed long story, occasion, or steps sections without a new request.
- **Generator**: product selector for the two products.
- **Fidget Clicker editor**: interactive Three.js workspace with a cream plane/grid. Users can rotate 360°, zoom, pan, and reset the view.
- **Puzzle Keycap editor**: the same interactive workspace controls. Users can add or remove keycaps up to eight; preview price changes with the count.
- **Tentang**, **Bantuan**, **Dashboard**, and account pages: customer-facing UI only. The admin dashboard is a separate future project.
- **Bantuan**: title is “FAQ dan Bantuan”; use concise accordion questions with a down arrow and avoid unnecessary intro copy.

## Pricing and store link

- Temporary demo price: Fidget Clicker **Rp 35.000**
- Temporary demo price: Puzzle Keycap **Rp 12.000 per keycap**
- Shopee destination: https://shopee.co.id/gifteryart
- Treat prices, design codes, orders, reviews, and user profiles as demo data until real store data is supplied. Do not claim that demo reviews are real.

## Important implementation notes

- The application is in `app/`, shared UI in `components/`, and demo data in `lib/demo.ts`.
- The Three.js presentation model lives in `components/key-scene.tsx`; it is not a production-ready printing file.
- `components/hero-scene.tsx` loads the hero scene dynamically, and `components/product-visual.tsx` mounts product previews lazily.
- Shared header and footer are in `components/shell.tsx`.
- Global styling is split between `app/globals.css` and `app/editorial.css`.
- Read `AGENTS.md` before changing Next.js code. This repository uses a newer Next.js version with API changes.
- `PRODUCT.md` is the product-source record. Keep it consistent with meaningful scope changes.

## Starting a new Codex chat

Open `/home/jeremy-tjahjana/Documents/Projects/giftery` as the workspace, then say:

> Read `PROJECT_CONTEXT.md`, `PRODUCT.md`, and `AGENTS.md`. Continue the GifteryArt project.

Then describe the next desired change.
