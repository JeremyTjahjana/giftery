# GifteryArt — first UI cycle

A navigable Next.js / React website with Three.js presentation models. UI-only: no backend, authentication, security system, checkout, or persistence.

## Run

```sh
npm install
npm run dev
```

Open the localhost URL printed by Next.js. `npm run lint` and `npm run build` verify the project.

## Pages

- `/` — animated GIFT hero, products, gifting occasions, story, FAQ
- `/generator` — product selector
- `/generator/puzzle-keycap` and `/generator/fidget-clicker` — interactive visual demos
- `/dashboard` — sample designs, search/filter and order history
- `/desain/gift`, `/desain/love`, `/desain/hi` — sample design details
- `/masuk`, `/akun` — account UI previews; no Clerk connection
- `/tentang`, `/bantuan`, `/cara-pesan`, `/privasi`, `/ketentuan`

All demo data and temporary IDR prices live in `lib/demo.ts`. Editor changes live only in React state. Saving and sign-in explain that they are not connected. Order examples are not actual transactions.

## Visuals

`components/key-scene.tsx` builds the Three.js keycaps with rounded meshes, raised letters, soft shadows, subtle rotation and sequential presses. It includes reduced-motion behavior, resize handling, offscreen render suppression, a WebGL fallback and resource cleanup. This scene is for presentation, not production printing.

`components/ui.tsx` contains reusable CSS product illustrations and content sections. `components/shell.tsx` owns navigation/footer. `app/globals.css` contains the blue/ivory responsive design system. `app/[...slug]/page.tsx` provides the finite UI routes, while unknown paths render a custom 404.

The gift-mark logo is a placeholder. Original product photographs, videos, customer reviews, and the event destination URL are still pending. No customer testimonials or store statistics have been fabricated. The existing Shopee store URL is linked directly.
