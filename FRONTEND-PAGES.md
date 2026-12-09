# HackOrbit frontend pages

All routes use hash navigation so they work on a static Vercel deployment without server rewrites.

| Route | Experience |
| --- | --- |
| `/#/` | Landing page with the existing Three.js coding hero |
| `/#/events` | Search, scope/track filters, saved-event filter, event directory |
| `/#/events/:id` | Full event page with overview, schedule, guidelines, bookmark, and demo registration |
| `/#/community` | Filterable crew board, saved interest, locally created demo crews |
| `/#/resources` | Searchable and filterable resource library with bookmarks |
| `/#/resources/:slug` | Original builder guides, saved checklists, offline text downloads |
| `/#/leaderboard` | Illustrative team standings with track and season controls |
| `/#/about` | Project story, values, and FAQs |
| `/#/contact` | Contact-form preview with validation and a local confirmation |
| `/#/login`, `/#/signup` | Student/organizer demo authentication previews |
| `/#/dashboard`, `/#/organizer` | Existing student and organizer workspaces |
| Any unknown route or missing event/guide | 404 page with recovery navigation |

## Motion and loading

An HTML startup preloader is removed when React mounts. Lazy page bundles and scene imports have their own loading states; there are no artificial loading delays. Public pages have entrance/reveal effects, a reading-progress indicator, and interactive card states.

`TechObject.jsx` builds four local Three.js objects: an orbital energy core, a connected node constellation, a trophy, and a code cube. They appear on public pages, authentication pages, and dashboard banners. Three.js loads when a scene approaches the viewport. Scenes cap pixel density, limit animation updates, suspend animation offscreen or in hidden tabs, respond to reduced-motion preferences, and offer a pause control. Observers, listeners, geometries, materials, renderers, and animation frames are released on navigation. WebGL failure shows a static CSS illustration. The existing coding hero remains on the landing page.

## Frontend boundaries

There is no backend, real account creation, messaging, registration, contact delivery, or leaderboard service. Teams, points, schedules, and prizes are illustrative. Contact inputs are discarded after the preview submits. Crew interest, locally created crews, resource bookmarks, and guide checklist progress use browser storage, alongside the existing event and profile demo data. The new saved-list features show a notice when browser storage is unavailable.

## Build and deployment

Run `npm ci` and `npm run build`. Vercel remains configured for Vite with `dist` output and Node.js 22. No new dependencies, environment variables, external models, or server functions are required. The original repository is `mayankchaudharyyy/Capstone-Final-Project`; production is built from `BinarySapling/Capstone-Final-Project` at `https://hackorbit-lpu.vercel.app`.
