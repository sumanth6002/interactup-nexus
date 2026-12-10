# Testing report

## Station order and Delhi landmarks

The static production build and all nine unit tests passed. The route and layout checks verified 34 direct routes, six desktop and mobile widths, and accessibility across 11 route states. Tests covered the new station order, the title staying pinned during native scrolling, the microphone opening the full Speaking Arena, touch swipes in both directions, and a complete market run. Six focused scenarios passed on the Vercel deployment across the initial run and the title check with the browser’s actual snap distance. A separate network check confirmed the Programmes route was fetched before its navigation link was clicked. [Live district](https://interactup-nexus-two.vercel.app/)

## Model detailing and interactive room controls

The production build and nine unit tests passed. All 28 browser scenarios passed across the local suite, targeted reruns and live verification. The live checks covered the image-free startup, controls anchored to models, the speaking drill, campaign composition changes, mobile room activities, the full Market Challenge, and navigation with reduced motion and WebGL disabled. Chrome emulated the phone viewports. The accessibility scan passed across 11 routes. The speaking test also verified the local meter with a synthetic microphone. [Live district](https://interactup-nexus-two.vercel.app/)

## Persistent 3D district

The static build generates 36 pages and an offline shell of 58 resources. Nine unit tests passed. All 25 browser scenarios passed across a full local run and a focused rerun that scoped the poster proof to the correct canvas. The browser checks covered direct routes, location changes without remounting the 3D canvas, forward and reverse touch swipes, room motion while a mobile workspace scrolls, reduced motion, unavailable WebGL, and 11 WCAG A and AA route states in axe. Practice runs and file exports were exercised from their district workspaces.

## Initial district release

The district checks ran on 9 December 2026 with Node.js 24.16.0 and headless Chrome on Windows. Lint, the static production build, 9 unit tests and 32 Playwright checks passed. The build generated 36 static pages and 58 offline resources. The browser suite included axe accessibility checks across 11 route states and offline Table Mode.

The public Vercel site passed three focused browser checks. They covered a full three-round market game on 360 × 740 and 390 × 844 touch viewports, camera rendering and stop navigation at 390 × 844, and keyboard navigation with reduced motion and WebGL disabled. A separate touch test swiped forward and back through the live district in Chrome mobile emulation. The desktop map also selected a destination by clicking its 3D model in the local production build. Real-device Safari remains to be checked. [Live district](https://interactup-nexus-two.vercel.app/)

## Previous homepage release

## Production build

`npm run build` succeeded with Next.js 16.5.1. Next generated 36 static pages, including its framework pages, and the post-build step prepared a 50-resource offline shell. The exported site served locally on a plain HTTP server. `npm run lint` and build-time TypeScript checks passed.

## Automated tests

| Check | Result |
| --- | --- |
| Unit tests | 8 passed. Published estimates and itinerary selection, market totals and inventory, speaking metrics, participant rotation, canvas text wrapping and service worker behavior when cache access fails. |
| Production browser suite | The homepage market update passed 31 browser checks across the full run and a focused rerun. Coverage includes 34 direct routes, browser history, programme search and comparison, local saves and deletion, voice receipt, speech fallback, trading, rehearsal, campaign poster, both proposal downloads, Table Mode and mobile navigation. |
| Homepage Market Challenge | At 360 × 740 and 390 × 844 in Chrome touch emulation, the first sale is reachable without scrolling. Tested three customer rounds, the cash and inventory updates, replay, and the saved result in Growth Passport. Desktop checks cover camera response and the still scene with reduced motion. |
| Continuous scroll line | Verified the slower drawing speed, reverse scrolling, footer arrival, mobile viewport changes, programme index expansion, and reduced motion. The line continued drawing in Chrome with CSS animations disabled. |
| Mobile scroll motion | Touch swipes in Chrome emulation at 360 and 390 px drew and reversed the ribbon and revealed the Delhi landmarks in order. The documentary stayed pinned through all three frames and reversed correctly at both widths. |
| Editorial transitions | Captured the native 810 ms Cherry wipe from the homepage to Experience Lab in Chrome and verified the transition overlay has no background image. Verified all three documentary states and backwards scrolling with the scene pinned. Inspected the pinned scene on desktop and mobile. |
| Motion | Confirmed hero pointer movement, reversible documentary scroll progress, Lab swaps, the interactive Delhi route, the live cash chart, itinerary rebuilds and room changes. Checked the reduced-motion equivalents and verified a native view transition into the Fluency programme detail page in Chrome. |
| Illustration motion and layout | Measured the hero's scroll zoom and light sweep and the documentary illustrations' motion. Verified India Gate enters before the Connaught Place colonnade, with reverse scrolling and a still illustration for reduced motion. Checked spacing between artwork, headlines and decorative ribbons at 360, 390, 768, 1440 and 1920 px. |
| Programme lists | Verified the hover highlight and arrow on the homepage and directory. Title width stayed constant during hover. The shared title entered on the same timeline as the Cherry wipe. |
| Institution and market views | Checked the itinerary rail between centred day markers, the in-site published terms, and the cash chart. The final marker meets the last segment and the labels show the credit scale and transaction count. |
| Browser accessibility | axe found zero violations on the 11 route states checked for the configured WCAG A and AA rules. Reduced-motion behavior was exercised in Chromium. |
| Audio and rendering fallback | Tested timer-only mode, denial, unavailable speech recognition, real Web Audio with Chromium’s synthetic input and unavailable WebGL. |
| Offline behavior | The installed production service worker opened Table Mode, completed a locally stored session, opened Growth Passport offline and served the fallback for an uncached URL. Simulated cache failures preserved successful network responses. |

The suite covers the tested states in Chromium. Real microphones, browser speech-provider accuracy and mobile Safari still need direct device checks.

## Deployment checks

Checked all 37 exported HTML files, 79 internal route and asset paths, and 40 anchor targets. The 50 offline resources resolved. The local production server returned HTTP 200 for the main, programme and immersion pages, and the manifest and worker files returned revalidation headers. The npm registry audit endpoint was unavailable for a fresh dependency scan. Vercel configuration publishes `out/` with trailing-slash routes.

## Visual inspection

Captured 25 Chrome screenshots during the first build, five for the motion update and six for the continuous line. Reviewed the 360, 390, 768, 1024, 1440 and 1920 px homepage widths, with full-page desktop and mobile captures. Also reviewed the programme detail, experience index, all four Lab workspaces, institution planner, Passport, Table Mode, Chapter Launch Studio, Delhi immersion and About. The line review included its hero origin, multiple crossings, the footer arrival and a mobile crossing. The six-width browser test confirmed no horizontal overflow and the mobile check covered the main workspaces. The illustration review covered all three documentary scenes, individual Delhi landmarks at 1440 and 390 px, and the footer on desktop, tablet and mobile.

| Screenshot | Screenshot |
| --- | --- |
| [Desktop homepage](images/home-desktop.webp) | [Mobile homepage](images/home-mobile.webp) |
| [Experience Lab](images/experience-lab.webp) | [Institution Studio](images/institution-studio.webp) |

## Document verification

Playwright downloaded and checked the Voice Receipt and campaign PNG signatures, pitch summary contents, and both proposal PDF signatures. The Table Mode download matched the copy in Growth Passport, including final-turn feedback. Prior visual checks rendered the immersion and chapter PDFs with Poppler and the submission dossier with Microsoft Word.

## Measured performance

Baseline medians from three cold Chromium runs per route on 8 December 2026 against the gzip-enabled local production preview. The desktop profile used 20 Mbps, 5 ms latency and no CPU slowdown. Mobile emulation used a 390 × 844 viewport, 1.6 Mbps, 120 ms latency and 4× CPU slowdown. The harness blocked service workers and disabled the HTTP cache for cold-load consistency.

| Route | Profile | LCP | CLS | Transferred subresources |
| --- | --- | ---: | ---: | ---: |
| Homepage | Desktop | 0.50 s | 0.005 | 721 KB |
| Speaking Arena | Desktop | 0.32 s | 0.004 | 342 KB |
| Homepage | Mobile emulation | 3.16 s | 0.017 | 413 KB |
| Speaking Arena | Mobile emulation | 1.79 s | <0.001 | 342 KB |

The homepage exceeded the 2.5 s target on the throttled mobile profile. The mobile illustration variant, local font subsets and deferred offline cache improved the initial load. Lighthouse scores and field INP were not measured. Rerun the harness with `node scripts/visual-check.mjs` against a production preview to compare results on the deployed host.
