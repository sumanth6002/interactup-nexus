# Architecture

- `app/` uses Next.js App Router and static export. Metadata is set on route modules. Dynamic programme detail paths are generated from the central source data.
- Internal links use native document navigation for cross-document view transitions in supported browsers. Drafts and other persistent user state stay in local storage across navigations.
- `components/` contains the editorial sections, interactive previews and workspace entry points. Shared primitives handle labels, actions and status presentation.
- `data/` contains official links, published parameters and structured programme records. Editorial skill tags are used for discovery. Simulation fixtures live outside those records.
- `lib/` contains market and timer logic, estimates, PDF and canvas export, local browser data validation and storage. Local storage is versioned and updates across open tabs. In-memory fallback covers blocked or full storage for the current document.
- The district loads a single Three.js renderer on the homepage. The camera follows document scroll and the map can select stops by raycasting. The renderer pauses offscreen and releases its GPU resources on teardown. HTML handles route navigation and trading. The simulation is independent of WebGL and can be tested directly.
- `public/sw.js` and `scripts/prepare-offline.mjs` produce a content-versioned offline shell. Fingerprinted assets are cache-first, navigations are network-first, and a new install activates after its core assets are cached.
- `tests/` exercises deterministic domain rules and actual production routes in Chromium. The route screenshot script and network/CPU harness are under `scripts/`.

Static hosting fits the brief’s requirement to avoid private credentials and server dependencies. Browser-native APIs carry the interactions. The document bundle is loaded only for PDF export. SVG, CSS and Canvas support low-complexity environments without a WebGL runtime.
