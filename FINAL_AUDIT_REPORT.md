# InteractUp NEXUS final audit

11 December 2026 · Local production export

## Executive summary

This audit preserves the seven-station district and its browser-local workspaces. The local export adds public routes for competitions, events and brand partnerships, extends the Welcome Desk to five audiences and renders Institution Studio in the initial HTML. The existing public deployment served as a reference. All code changes and browser verification used the local project and preview servers.

## Official requirements and submission

The public listing calls for a redesigned and functional website, strong UI and UX, useful innovation and coverage of students, professionals, institutions, companies, brands, communities and aspiring entrepreneurs. It permits any technology, framework or AI tool. It does not establish a numeric scorecard or accessibility threshold in the public material inspected. The separately referenced Round 1 Rules & Guidelines were unavailable through the public listing. The entrant dashboard is needed to verify detailed rules, submission cutoffs and any materials that require sign-in. [Unstop listing](https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645) · [Readable listing](https://api.unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645)

| Requirement | Status | Evidence |
| --- | --- | --- |
| Reimagine the public InteractUp site | Verified locally | Seven connected 3D stations, a district map, shareable workspaces and original interaction design |
| Functional navigation and useful interactions | Verified locally, with test scope below | Programme navigation, local passport, play and practice tools, planner, events and audience pathways |
| Creativity and ambitious UI/UX | Implemented | Persistent district, price-responsive market, mic-enabled arena, pitch studio, editable campaign poster and animated Delhi model selection. Judging remains with the organiser. |
| Cover the named audiences | Fixed and retested | Dedicated student, professional, institution, founder and brand pathways, with community events and campus tools |
| Flexible technology and AI use | Verified against the public listing | Next.js, TypeScript, Three.js, browser media APIs and generated assets. Development tools and AI use are described in the project disclosure. |
| Accessibility and responsive usability | Partial verification | Browser findings below. Automated WCAG checks cannot establish full conformance. |
| Live website, accessible source, walkthrough, project documentation and tools/AI disclosure | Submission work | The public listing requests these in a single Word document plus a Drive folder for the walkthrough and supporting material. The local revision does not appear at the previous deployment URL. |
| Detailed unseen Round 1 rules and evaluation | Blocked | Separate guideline document and account-only checklist could not be verified publicly. |

## Comparison against the official site

| Journey | Official source | Local outcome |
| --- | --- | --- |
| Community, students and professionals | Free core membership, practice, peer networks and published initiative directory | Fifteen programme records cover the thirteen core entries and two institutional entries. Join and Community state that core membership is free and distinguish separately priced offerings. |
| Competitions and workshops | Public competitions plus community channels that can change | New Competitions & Events workspace with four organiser-published Unstop applications, deadlines in IST, an archive state after expiry and official event update links |
| Founder opportunities | Startup Group, Blueprint Syndicate and competitions | Programme discovery and pitch practice, direct founder entry from the Welcome Desk and the official published co-founder competition |
| Company and brand collaborations | Research, outreach, audits and managed competitions | Dedicated company and brand pathway with project evidence and WhatsApp enquiry |
| Institutions and chapters | College collaboration, programme coverage, chapters and New Delhi immersion | Chapters, an interactive landmark route, costs at the published starting rate and editable cohort proposals and PDFs |
| Impact | Organisation-published 6,000+ members and 45+ campus reach | Attributed metrics and a campus constellation. Differently worded historical membership counts were left to their own source. |
| Official event photography and video | Experience Gallery and official social recaps | Linked event gallery with two verified InteractUp publisher posts and the official archive route. Local art is still described as illustration. Media displays and account access follow the source platform. |
| Committee and team login | Public directory plus official sign-in on the source site | Official committee navigation and an explicit handoff to Team Login. Internal committee and account records were outside the publicly verifiable scope. |
| Contact, social and enrolment | WhatsApp, LinkedIn, Instagram and external application forms | Official destinations are used throughout. The public Mind Nutrients form loaded. The published Start-Up Group form returned HTTP 401 to an unsigned request. InteractUp’s official contact and application portal provide alternate routes. |
| Other original tools | Speaker booth, certificate streak simulator, personal branding, matchmaker and administration | Live-or-timer speaking, comparison and browser-local practice records are present. Official certificate verification, account access, cloud records and team administration belong to InteractUp’s service. An exact replica of the source’s miscellaneous public tools was outside the redesigned flows. |

Sources reviewed 11 December 2026. [InteractUp homepage](https://www.interactup.in/) · [Delhi Immersion](https://www.interactup.in/immersion.html) · [Committee directory](https://interactup.in/#committee) · [Application portal](https://interactup.in/#portal) · [MockPress recap](https://www.linkedin.com/posts/interactup_interactup-is-dedicated-to-nurturing-essential-activity-7425191412180140032-0ejw) · [Speaking Battle recap](https://www.linkedin.com/posts/interactup_interactup-theintensespeakingbattle-grandfinale-activity-7410599963849633792-IA9L)

## Findings and implementation

| Severity | Finding | Resolution |
| --- | --- | --- |
| High | Institution Studio’s static page shipped only its Suspense fallback until the client initialised. Slow or blocked JavaScript left the visitor at “Opening the studio…”. | Server-rendered the default form and estimate, then applied validated URL presets on hydration. Loose number notation such as hexadecimal is rejected. |
| High | The site lacked a public competitions destination and a direct route for company and brand partnerships. | Added two static App Router routes with official registration and enquiry destinations. Archived competitions show no active apply CTA. |
| Medium | Welcome Desk profiles and the model screen maintained separate copies of the audience list. Founders and brands had no direct profile. | Shared the five profile records between the homepage controls and 3D display. Increased screen text size and contrast. |
| Medium | Scrolling could update layout on raw scroll events and again on every render frame. Camera transforms caused repeated style writes. | Coalesced scroll position reads into the scheduled render and updated camera CSS only when its value changed. Kept direct station selection and history restoration synchronous. |
| Medium | The Campus and Welcome sets rendered continuously at rest. Aggressive first-load prefetch and early service-worker caching competed with rendering. | Limited social-settling animation to arrivals and actions, scheduled lab warming on browser idle, used intent-based route prefetch and deferred offline setup until after page load. Kept offline shell functionality. |
| Medium | Pixel workload could stay too high during slow camera travel. Market sales could refresh all directional shadows on every rendered frame. | Added a scoped render-resolution adjustment for sustained slow travel and capped animated market shadow refreshes at roughly 11 per second during a sale. Preserved the maximum DPR for capable sessions. |
| Medium | The mobile Delhi model control could sit on the panel title. The adjacent library was too prominent underneath the Workshop panel. | Raised the Delhi control’s scene anchor and darkened the lower mobile Workshop backdrop. |
| Low | The mobile settle guard queried the dock inside the main element, where the dock was absent. | Measured the actual bottom dock in the shell before advancing from a stacked panel. |
| Low | About described InteractUp from the perspective of its hackathon organiser. | Rewrote the copy around the organisation’s work, attributed source metrics and linked the authentic committee directory. |

## Architecture and motion

One fixed canvas serves the homepage and routed workspaces. The camera already used a shared scroll target and chapter reveal value. The revision preserves that architecture and reduces work done between position changes. Scene mode controls whether the district, market or individual Lab enclosure is visible. Repeated programme and audience choices continue to update the corresponding 3D object. Static geometry batching, on-demand GLB loading and deduplicated disposal remain in use. Browser state and downloads continue to work independently of WebGL.

The library stays inside its shelf geometry, with just the selected spine advancing. The programme and workshop controls remain in their panels forward of the background. Delhi keeps its individual camera targets and selected-building lighting. The Welcome control stays in HTML, with the larger phone retained as the profile display. Captures and motion evidence are stored under the ignored local audit directory.

## Performance measurements

The homepage ran twice per profile and build in Chrome with SwiftShader software WebGL and a cold browser cache. The desktop profile used 1440×900, 20 Mbit/s and 5 ms extra latency. The 390×844 profile used 1.6 Mbit/s, 120 ms extra latency and 4× CPU throttling for the initial load. The service worker was disabled to isolate page load. Values are the two observations and are sensitive to the host scheduler.

| Build | Profile | LCP, seconds | CLS | First 3D frame, seconds | Resource transfer, KiB | Resource requests | Frames sampled during the 2.8 s scroll reversal |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Baseline | desktop | 4.00 / 1.24 | 0.013 / 0.013 | 11.03 / 9.74 | 571 / 571 | 26 / 26 | 5 / 1 |
| Baseline | mobile | 3.59 / 3.14 | 0.000 / 0.137 | 20.75 / 19.70 | 572 / 581 | 28 / 30 | 4 / 4 |
| Final | desktop | 3.66 / 1.54 | 0.014 / 0.014 | 11.49 / 10.08 | 561 / 561 | 19 / 19 | 6 / 9 |
| Final | mobile | 3.08 / 3.52 | 0.000 / 0.000 | 14.98 / 14.33 | 561 / 561 | 19 / 19 | 9 / 11 |

The release defers the renderer until the browser can paint the headline and navigation. Traffic fell after speculative route downloads were removed. A known software renderer runs at 0.72 pixels per CSS pixel and uses static contact shadows. The page keeps its full 3D scenes and HTML controls. Adaptive resolution can also lower the render cost when sustained travel is slow on an accelerated context. Mobile 3D startup improved in this test profile. Mobile LCP was still above 2.5 seconds in both runs, and desktop LCP varied between runs.

These emulated results do not establish a 60 FPS hardware experience or field LCP, CLS or INP. In particular, software WebGL 3D startup and animation remain slow. The regular browser metrics do not establish Core Web Vitals percentiles. The raw samples include long tasks, individual interaction observations, draw calls, idle renders and the title and panel overlap counters.

Across three warmed navigation cycles and 15 Lab route changes, one canvas stayed mounted. Retained JavaScript heap after forced collection was 13.11, 13.32, 13 MiB. The short sample showed no progressive JS heap growth. It did not measure VRAM or long-running sessions.

Evidence is in `.qa/final-audit/performance-final.json`, `.qa/final-audit/performance-release.json` and `.qa/final-audit/memory.json`.

## Verification results

### Functional and production checks

- The production export, independent TypeScript check, ESLint and all nine unit tests passed. Next.js produced the static routes and a 63-resource offline shell. The browser checked the 36 public pages, unique titles, description metadata and one primary heading per page. The preview returned HTTP 404 for a nonexistent programme.
- Playwright passed all 36 scenarios across the comprehensive suite and focused reruns. The full pass recorded 34 successes and two timeouts. The mobile rooms workflow passed the isolated retest, and the pre-rendered route test passed after isolating it from client startup by disabling JavaScript. Thirteen follow-up checks passed after the renderer startup and competition listing changes. The earlier baseline run used two workers and had six timeouts or action failures. Those counts are test-run outcomes and do not measure application performance.
- Tested flows included all seven stations, the map and scroll transitions, link and history navigation, programme search and comparison, saved programmes, draft persistence, events through their published cutoff, partner discovery, Voice Receipt, live audio with a synthetic mic, permission denial and missing-device fallback, two market flows, pitch, campaign controls, Delhi landmark selection, cohort calculations and PDF, Table Mode and chapter proposals. Growth Passport export and deletion and the offline shell passed.
- Institution Studio showed the default form while client scripts were held back. After the scripts resumed, the test URL applied its 32-person, four-day preset and displayed ₹3,84,000. The timer fallback also passed with the media API absent.
- The final build passed six focused checks covering touch swipes, Delhi animations, Institution Studio, event deadlines, audience pathways and unavailable microphones. The Delhi scene button cleared the panel heading at 360×800, 390×844 and 430×932 and selected the correct landmark when tapped.
- The source and dependency checks found no matching secret patterns in the application and public source and no reported production advisories from npm. This was a defensive pattern and dependency scan. External checks resolved public Unstop, WhatsApp and social destinations and the open Mind Nutrients form. The founder form returned HTTP 401 and now has a visible official contact alternative. No credentials or enquiry messages were submitted.

### Responsive and cross-browser checks

| Engine | Scope | Result |
| --- | --- | --- |
| Chromium | 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800 and 844×390. Homepage, Competitions & Events, Partnerships and Institution Studio in the fallback layout. Separate WebGL and touch workflows in the browser suite. | Passed. No horizontal overflow or observed console/network errors in the layout matrix. |
| Firefox | 1440×900, 390×844 and 844×390. Four public layouts, Welcome Desk controls, district map keyboard close and cohort URL presets. | Passed using Playwright’s Firefox and the WebGL-unavailable fallback. |
| WebKit | Same three viewports and workflows as Firefox. Separate direct and sequential query navigation in a 390×844 context. | Passed in Playwright WebKit. The preset is applied during hydration, which took longer than the initial 5-second check in one run. |

### Accessibility

Automated axe WCAG A and AA checks passed in the existing key-route suite. The additional Chromium 390×844 run reported zero axe violations on the homepage and the three changed public routes. Keyboard map dismissal, visible focus, reduced motion and timer-only alternatives were exercised. Manual screen-reader sessions and physical-device testing remain outside the recorded evidence.

## Remaining dependencies and deployment-readiness assessment

The project builds and serves a functional static release locally. Local release verification passed for the covered routes and workflows. Production deployment of this revision, field performance, and entrant-only submission rules remain separate verification steps.

Public applications, schedules, eligibility and support are handled by their publishers. No forms were submitted and no accounts were used to verify sign-in or Google form permissions. A real-device Safari check, hardware-GPU profiling and field LCP, CLS and INP require additional environments. Obtain the organiser’s complete Round 1 guide and brand and media approvals for any official adoption.

Before submission, confirm the deadline and exact instructions in Unstop, publish the intended audited revision when authorised, verify access to the source and the correct deployed URL from a reviewer’s account, and complete the walkthrough, documentation, disclosure, Drive permissions and Word submission. [Local deployment guide](docs/deployment.md) · [Submission checklist](docs/submission-checklist.md) · [Tools and AI disclosure](docs/ai-disclosure.md)

## Files changed

| Area | Files |
| --- | --- |
| Official content and visitor records | `data/official.ts`, `data/visitor-profiles.ts` |
| Public destinations | `app/opportunities/page.tsx`, `app/partners/page.tsx`, `app/about/page.tsx`, `app/community/page.tsx`, `app/join/page.tsx`, `app/live-projects/page.tsx`, `app/programmes/[slug]/page.tsx` |
| Institution Studio | `app/institutions/page.tsx`, `components/institutions.tsx` |
| District UI and motion | `components/competition-list.tsx`, `components/district-canvas.tsx`, `components/district-site.tsx`, `components/district-interactions.tsx`, `components/market-gateway.tsx`, `app/styles.css`, `app/district-finish.css`, `app/market-gateway.css` |
| 3D rendering and station associations | `lib/district-renderer.ts`, `lib/district-props.ts`, `lib/district-stops.ts` |
| Regression coverage | `tests/release-audit.spec.ts`, `tests/site.spec.ts` |
| Documentation | `README.md`, `docs/source-audit.md`, `FINAL_AUDIT_REPORT.md` |

The local browser evidence and the saved pre-audit export are under `.qa/final-audit/`. They are excluded from source control. The dependency lockfile and deployment settings were unchanged.
