# Architecture

- `app/` uses Next.js App Router and static export. Metadata is set on route modules. Dynamic programme detail paths are generated from the central source data.
- Same-origin page links use App Router navigation to keep the world mounted. Native anchors still work for direct visits, modifier clicks and offline routes. Drafts and other persistent user state stay in local storage.
- `components/` contains the editorial sections, interactive previews and workspace entry points. Shared primitives handle labels, actions and status presentation.
- `data/` contains official links, published parameters and structured programme records. Editorial skill tags are used for discovery. Simulation fixtures live outside those records.
- `lib/` contains market and timer logic, estimates, PDF and canvas export, local browser data validation and storage. Local storage is versioned and updates across open tabs. In-memory fallback covers blocked or full storage for the current document.
- The root district layout holds one Three.js scene and camera across site routes. The camera follows home section progress, flies to each workspace and adjusts as its work surface scrolls. The overview selects stops by raycasting. Room actions project HTML controls from points on the 3D models and update shared visual cues. Repeated static objects in each room use instanced rendering. The renderer draws on demand and releases GPU resources on teardown. Static snapshots and HTML controls preserve navigation and gameplay without WebGL. The simulation can be tested independently.
- `public/sw.js` and `scripts/prepare-offline.mjs` produce a content-versioned offline shell. Fingerprinted assets are cache-first, navigations are network-first, and a new install activates after its core assets are cached.
- `tests/` exercises deterministic domain rules and actual production routes in Chromium. The route screenshot script and network/CPU harness are under `scripts/`.

Static hosting fits the brief’s requirement to avoid private credentials and server dependencies. Browser-native APIs carry the interactions. The document bundle is loaded only for PDF export. SVG, CSS and Canvas support low-complexity environments without a WebGL runtime.
