# InteractUp — Experience Your Potential

A competition concept for the **InteractUp Nexus National Hackathon**. Instead of a static brochure, the entire site runs inside a persistent, explorable **3D district**. Visitors scroll through seven connected stations or jump directly via the **District Map**, opening programme discovery, live skill labs, cohort planning, and community tools as workspaces inside the same world with shareable static URLs.

> **[Live Deployment](https://interactup-nexus-two.vercel.app/)** · **[Documentation Index](docs/README.md)** · **[Final Release Audit](FINAL_AUDIT_REPORT.md)** · **[Walkthrough Script](docs/demo-script.md)**

To review the feedback-driven edition locally, run `npm run build` and then `npm run preview`. Start at `/`, `/colleges/`, `/partners/` or `/stories/`. The local tag `checkpoint/nexus-submitted-2026-12-22` identifies the original submission.

![Programme Library, the first stop on the district route](docs/images/home-desktop.webp)

[District map](docs/images/district-map.webp) · [Mobile entrance](docs/images/home-mobile.webp) · [Experience Lab](docs/images/experience-lab.webp) · [Institution Studio](docs/images/institution-studio.webp)

---

## The 7-Station 3D District

Every station in the 3D scene pairs an interactive physical model with a dedicated workspace route:

| # | Station | Workspace Routes | What You Can Do |
| :-: | --- | --- | --- |
| 1 | **Programme Library** | `/programmes/`, `/pathways/` | Browse 15 verified InteractUp programmes on a 3D shelf, filter by audience/skill, compare up to three, and save to Growth Passport. |
| 2 | **Project Workshop** | `/experiences/`, `/experiences/pitch/`, `/experiences/admack/`, `/live-projects/` | Swap campaign briefs, rehearse a 7-beat startup pitch against a timer, or compose & export an `890 × 1120` PNG poster in **AdMack Creative Studio**. |
| 3 | **Speaking Arena** | `/experiences/speak/` | Practise timed speaking with a live Web Audio microphone meter (or timer-only fallback), optional browser transcription, and a downloadable **Voice Receipt PNG**. |
| 4 | **Janpath Market** | `/experiences/market/` | Run a 3-round pricing, stocking, and street-promotion simulation with reactive 3D shoppers and a real-time credit ledger. |
| 5 | **Delhi Immersion** | `/immersion/`, `/institutions/` | Inspect 3D Delhi landmarks (India Gate, Connaught Place, Janpath), calculate cohort estimates (`₹3,000/student/day`), and export day-by-day **Proposal PDFs**. |
| 6 | **Campus Commons** | `/community/`, `/community/table/`, `/community/chapter/`, `/opportunities/` | Facilitate turn-based group sessions in **Table Mode** (offline-capable), draft **Chapter Launch** proposals, and browse active competitions with IST deadlines. |
| 7 | **Welcome Desk** | `/join/`, `/partners/`, `/passport/`, `/about/` | Route directly across 5 visitor profiles (Students, Professionals, Institutions, Founders, Companies & Brands) and export/manage local data in **Growth Passport**. |

---

## Engineering & Architecture

- **Static-First Next.js App Router**: Exports 50 addressable pages into `out/`, including 15 programme detail pages and 12 source-backed stories, with zero backend or API key requirements.
- **Persistent Single-Canvas 3D World**: One Three.js scene (`lib/district-renderer.ts`) stays mounted across route transitions, driving camera choreography, raycast map selection, instanced geometry, and on-demand rendering, with still image and HTML fallbacks when WebGL or motion is disabled.
- **Browser-Native Capabilities**: Web Audio API microphone metering, HTML5 Canvas exports (Voice Receipt & AdMack posters), dynamically imported `jsPDF` cohort/chapter proposals, and versioned `localStorage` state synced across tabs.
- **Self-Hosted Design System & Offline PWA**: Open-licensed fonts (`Anybody`, `Instrument Serif`, `Instrument Sans`, `IBM Plex Mono`) plus a content-hashed offline shell (`public/sw.js` + `scripts/prepare-offline.mjs`).
- **Automated Verification**: Covered by ESLint, strict TypeScript (`tsc --noEmit`), Node unit tests (`tests/unit.test.mts`), and Playwright + `axe-core` browser suites (`tests/*.spec.ts`).

See [Architecture](docs/architecture.md), [Features](docs/features.md), and [Design system](docs/design-system.md) for details.

---

## Repository Structure

```text
.
├── app/                     # Next.js App Router pages, metadata, and shared CSS layers
├── components/              # 3D district shell, interactive workspaces, and UI primitives
├── data/                    # Verified InteractUp programme records, official links, and profiles
├── lib/                     # Three.js renderer/models, market & speech engines, storage, PDF/PNG exports
├── public/                  # Static media, GLB market cart, font licenses, manifest, and service worker
├── scripts/                 # Static preview server, offline manifest generator, and visual audit harness
├── tests/                   # Node unit tests and Playwright + axe-core end-to-end specs
├── docs/                    # Architecture, design system, walkthrough script, audit & source docs
├── FINAL_AUDIT_REPORT.md    # Release audit summary, performance runs, and evidence index
├── next.config.ts           # Static export configuration
├── playwright.config.ts     # End-to-end test configuration
└── vercel.json              # Vercel static deployment and cache headers
```

---

## Run Locally

Requires **Node.js 22+** and `npm`. No environment variables, API keys, or external database are needed.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:3000/` (use `localhost` / `127.0.0.1` or HTTPS for microphone and service-worker APIs).

### Build, Lint & Test

```sh
npm run lint       # ESLint check across the codebase
npm run typecheck  # Next.js route typegen + TypeScript check
npm test           # Deterministic unit tests for domain engines & offline worker
npm run build      # Static export to out/ + versioned offline shell generation
npm run preview    # Serve the production static export locally
```

To run the Playwright browser suite against the production export:

```sh
npx playwright install chromium   # Or set PLAYWRIGHT_CHANNEL=chrome
npm run test:e2e                  # Use -- --workers=1 on software WebGL machines
```

See [Testing report](docs/testing-report.md) and [Final release audit](FINAL_AUDIT_REPORT.md) for measured runs and scope.

---

## Deploy, Privacy & Attribution

- **Deployment**: `vercel.json` builds and serves `out/`. Set `SITE_URL` to your production HTTPS origin (or rely on Vercel production URL injection in `lib/site-metadata.ts`) for absolute Open Graph and Twitter card URLs. See [Deployment](docs/deployment.md).
- **Competition Deadlines**: Maintained in `data/official.ts`; `/opportunities/` automatically moves closed registration windows into its archive and links to InteractUp’s official channels.
- **Privacy**: Drafts, practice summaries, and saved programmes remain in the visitor’s browser (`Growth Passport` exports or deletes them). Microphone metering runs locally; optional browser speech recognition follows browser provider behavior.
- **Attribution & Disclosure**: Original campaign illustrations are illustrative; the official InteractUp logo belongs to InteractUp. See [Source audit](docs/source-audit.md), [Known limitations](docs/known-limitations.md), and [Tools and AI disclosure](docs/ai-disclosure.md).
