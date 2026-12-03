# HackOrbit — Capstone Final Project

A React + Vite frontend for LPU students to discover campus and inter-college hackathons. Inspired by the supplied dark EasyA references: midnight navy surfaces, violet 3D art, mint actions, oversized typography, and rounded panels.

**Live demo:** [hackorbit-lpu.vercel.app](https://hackorbit-lpu.vercel.app)

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

`npm run build` produces the static site in `dist`. `npm run preview` serves the production build locally.

## Pages

- `/#/` — landing page, event scope filters, event details, community, and FAQs.
- `/#/login` — student / organizer login preview.
- `/#/signup` — student / organizer signup preview.
- `/#/dashboard` — student overview, event search, track and scope filters, registrations, bookmarks, profile.
- `/#/organizer` — organizer overview, create-event form, locally created event management.

No backend, real authentication, email, registration, or API is connected. Demo accounts store only a display name and selected role. Passwords are never saved or sent. Bookmarks, registration event IDs, and created events persist using localStorage on the current browser. Registration form names, emails, and team names are discarded on submission. Sample events, prize pools, clubs, and participation numbers are illustrative.

## Generated artwork

Created with the built-in image generation tool. Both final images are bundled in `public/images`; no external image service is needed.

- `public/images/orbit-hero.png`: premium cinematic landscape 3D render of a floating black rounded tile with a luminous mint lightning bolt, smaller glass and violet code tiles, transparent platform, lavender reflections, purple haze, green glow, sparse particles, midnight navy background, generous dark negative space, no words or watermark.
- `public/images/community.png`: candid editorial landscape photo of four Indian university students collaborating around a laptop at a campus hackathon; natural smiles and college clothes, subjects grouped to the right, dark navy space to the left, cool mint laptop light, violet lab lighting, authentic skin texture, no text or logos.

The referenced MP4 could not be retrieved; the two supplied screenshots informed the visual treatment.

## Verification

Production build passed. Browser checks covered landing and signup navigation, form submission into the student dashboard, bookmarking, event details, demo registration appearing in My events, combined search and scope filters, organizer login, and a created demo event appearing in the feed. Responsive dashboard checked at 390 × 844; no horizontal page overflow. No console errors or warnings in the checked flows.

Typography: Clash Display headings and Satoshi body/UI, loaded from Fontshare with system sans-serif fallbacks. The landing page uses a viewport-wide 1px violet outline with no outer padding and small 8px/6px corners.

## Hosting and repository

- Production: https://hackorbit-lpu.vercel.app
- Original repository: https://github.com/mayankchaudharyyy/Capstone-Final-Project
- Deployment source: https://github.com/BinarySapling/Capstone-Final-Project
- Framework: Vite + React, project root at the repository root.
- Vercel build: `npm ci`, then `npm run build`; publish `dist`.
- Production branch: `main` in the deployment source above. Pushes to that branch deploy automatically to Vercel.

## Interactive hero and logo

The landing hero uses a lazy-loaded Three.js scene (`src/CodingScene.jsx`) with a modeled student, animated typing, illuminated laptop, floating code tiles, an orbit, and pointer parallax. Geometry and textures are created locally. Animation can be paused, respects reduced-motion preferences, and stops rendering when offscreen or the browser tab is hidden. Geometry, textures, materials, observers, and animation resources are released on navigation. The original hero artwork is retained as a fallback if WebGL is unavailable.

The new transparent logo is `public/images/hackorbit-logo.png`; the generation prompt is recorded in `LOGO-PROMPT.md`. It is applied through the shared brand component and favicon.
