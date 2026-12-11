# InteractUp — Experience Your Potential

A competition concept for the InteractUp Nexus National Hackathon. The entire site runs inside an explorable 3D district. Scroll through seven stops or use the map to jump to one. Programmes, practice, cohort planning and campus tools open as workspaces inside the same district and keep their own shareable links.

[Live site](https://interactup-nexus-two.vercel.app/) · [Documentation index](docs/README.md) · [Release audit](FINAL_AUDIT_REPORT.md)

![Programme Library, the first stop on the district route](docs/images/home-desktop.webp)

[District map](docs/images/district-map.webp) · [Mobile entrance](docs/images/home-mobile.webp) · [Experience Lab](docs/images/experience-lab.webp) · [Institution Studio](docs/images/institution-studio.webp)

## Run locally

Use Node.js 22 or later and npm. The site needs no API key or database.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000/. Use localhost or an HTTPS origin for microphone and service-worker access.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

The production command writes static files to `out/`, including the versioned offline shell. For browser tests, install Chromium using `npx playwright install chromium`, then run `npm run test:e2e` after building. To use an installed Chrome instead, set `PLAYWRIGHT_CHANNEL=chrome`. Browser tests start their own production server on port 4173. [Testing report](docs/testing-report.md)

The final release audit was run against the local production export. For machines using software WebGL, run the suite with one worker using `npm run test:e2e -- --workers=1`. [Final audit and evidence index](FINAL_AUDIT_REPORT.md)

## Architecture

Next.js App Router exports pre-rendered HTML for public routes and programme slugs. TypeScript, React, self-hosted fonts and CSS provide the design system. Client components implement local workspaces using Web Audio, Canvas, browser storage and dynamically imported jsPDF. Programme data, simulation rules and document generation sit outside route modules. [Architecture](docs/architecture.md) · [Features](docs/features.md) · [Design system](docs/design-system.md)

| Folder | What it contains |
| --- | --- |
| `app/` | Routes, metadata and shared styles |
| `components/` | District navigation and interactive workspaces |
| `data/` | Verified programme, competition and visitor information |
| `lib/` | 3D scene code, simulation rules, browser storage and exports |
| `public/` | Static media, font notices and the service worker |
| `scripts/` and `tests/` | Preview, export and verification tools |
| `docs/` | Design, deployment, testing, sources and submission guidance |

Published competition deadlines and organiser links are maintained in `data/official.ts`. The Competitions & Events page moves listings into its archive when the published registration window closes. The page points visitors to the organiser for current changes and eligibility.

## Deploy and submit

The Vercel configuration builds and serves `out/`. Set `SITE_URL` to your verified HTTPS production origin to enable absolute preview image URLs, or use the Vercel-injected deployment URL. Production deployment, the walkthrough upload and the official entry require an entrant-owned destination. [Deployment](docs/deployment.md) · [Demo script](docs/demo-script.md) · [Submission checklist](docs/submission-checklist.md)

## Privacy, sources and disclosure

Drafts, practice summaries and saved programmes live in the current browser. Growth Passport exports and deletes them. The microphone meter uses local audio levels, and optional browser transcription may use an external service. Registration and enquiry links open InteractUp’s published channels. Original campaign imagery is illustrative. The official InteractUp logo belongs to InteractUp. [Source audit](docs/source-audit.md) · [Known limitations](docs/known-limitations.md) · [Tools and AI disclosure](docs/ai-disclosure.md)
