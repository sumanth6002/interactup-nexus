# Cherry & Glacier

| Token | Value | Role |
| --- | --- | --- |
| Cherry | #790C35 | Display type, actions, teleprompter and final composition |
| Glacier | #C6E8FA | Campaign surfaces, conversational workspaces and cohort previews |
| Butter | #FFDD85 | Selection, the printed Voice Receipt and the project dossier |
| Snow | #F6F8FC | Directory, forms and reading surfaces |
| Ink | #191E29 | Body copy, market ledger and Experience Lab |

Anybody handles tightly spaced headlines with a width axis. Instrument Serif adds expressive contrast. Instrument Sans handles reading and controls. IBM Plex Mono handles metadata and instrument labels. The static build ships the [font license notices](../public/fonts/licenses/).

The homepage opens in a district of four connected scale models. Cherry enamel, copper edging and blue-hour lighting carry the existing palette into the shared scene. Scrolling changes the camera’s position through the district. The map pulls back to reveal the whole route and lets visitors select a stop. Trades change the ledger and the stock at the counter. HTML controls keep all gameplay and navigation available with a keyboard or touch. Reduced motion uses still viewpoints, and static views cover unavailable WebGL.

The hero ribbon becomes one continuous curve through the homepage. It crosses the spaces between sections, travels along the page margins and ends in the footer. A small yellow marker follows the drawn tip and retraces it when the reader scrolls back up. Its speed is capped by viewport width so a crossing has time to draw. A jump past a section advances the offscreen part of the line and lets the visible part catch up. The line uses a passive scroll listener, one paint per animation frame and measured section positions. It updates on resize and when content expands. Reduced motion shows the same path as static artwork.

The hero headline stretches into place, and the poster and asterisk respond at different depths to a mouse. A pinned documentary changes from expression to peer practice to fieldwork as the reader scrolls. Later sections reveal the campus dots, programme index, lab headline, Delhi illustration and closing headline in sequence. Native same-origin page transitions use a Cherry wipe, with the masthead anchored and selected programme titles matched between pages. Lab tabs swap composition, Delhi stops draw a route, purchases extend the cash chart and itinerary changes redraw the affected days.

Pointer movement is scheduled at most once per frame and stops when you leave the hero or switch tabs. The main path works in browsers without CSS scroll timelines. Browsers without timeline support show the rest of the editorial motion as a static composition. [CSS scroll-driven timelines](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timelines) · [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)

The original megaphone and Delhi illustrations and the documentary triptych are editorial artwork. The megaphone print moves within its frame on scroll. In the Delhi print, India Gate rises into colour first and the Connaught Place colonnade follows against the map of the city. Both pages with the Delhi print show the complete illustration when reduced motion is enabled. The documentary gives each illustration, headline and ribbon separate space. Each chapter slides its artwork into view while the curved line draws along the bottom of the frame. The footer sets its headline above the controls and ribbon so their movement stays clear of the lettering.

Programme lists use a contour background and a sliding highlight for hover and keyboard focus. The title keeps its letter spacing and line breaks throughout. Opening a programme brings its detail title in as the Cherry wipe clears.

Artwork updates run once per animation frame and only near the viewport. A reduced-motion preference displays still images in the same layout. Structural borders, alignment and touch targets carry through the workspaces.
