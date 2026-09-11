# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indonesian gift buyers who want to personalize a small gift for someone meaningful to them.

## Product Purpose

GifteryArt helps buyers personalize Puzzle Keycaps and Fidget Clickers, then send a saved design code to the GifteryArt Shopee store to order.

Success means a buyer can express their gift idea as a personalized design and communicate that design clearly to the store.

## Operating Context

The confirmed intended workflow is to choose a product, personalize it, save a design code, and send that code to the Shopee store to order. The website supports customization and the handoff to the store.

The current interface uses Indonesian copy and IDR price formatting. It links to `https://shopee.co.id/gifteryart`.

## Capabilities and Constraints

The following describes the current repository implementation, not a commitment that prototype features are available in production:

- Two product types: Puzzle Keycap and Fidget Clicker.
- Interactive customization previews, sample design details, a dashboard with sample designs and orders, account previews, and informational pages.
- UI prototype only: authentication, persistent saving, backend order handling, and checkout are not connected. Editor changes live in React state.
- Design codes, orders, and prices in `lib/demo.ts` are demonstration data. Demo codes cannot be used to order.
- Three.js product models are presentation assets, not production printing files.

Open decisions: production customization limits, design-code lifecycle, authentication requirements, final pricing, order validation and fulfillment rules, and product-specific accessibility requirements. Prototype behavior does not settle these decisions.

## Brand Commitments

The confirmed product name is GifteryArt. Preserve the product terms Puzzle Keycap and Fidget Clicker.

Additional binding voice, wording, and asset requirements remain undecided.

## Evidence on Hand

- `README.md` records the prototype scope and pending original product photographs, videos, logo, and store content.
- `app/page.tsx` contains customer-review examples explicitly labeled as demo profiles, ratings, and text. These are not verified customer evidence, despite the older README statement that no testimonials were fabricated.
- `lib/demo.ts` contains sample designs and temporary IDR prices, not verified commercial terms.
- `components/key-scene.tsx`, `components/hero-scene.tsx`, and `components/product-visual.tsx` contain presentation visuals, not original product photography.
- The Shopee destination is present in the code; its current listings and commercial terms have not been verified during init.

Do not present demo reviews, sample orders, temporary prices, or rendered product models as verified customer or commercial evidence.

## Product Principles

- Make personalization understandable to Indonesian gift buyers.
- Keep the buyer's chosen design clear through the handoff to Shopee.
- Distinguish working capabilities and real evidence from prototype examples.
