---
title: "Two simulated players play a match in Node through the shared simulation and protocol"
ticket: 1
issue: 6
status: built
interactive: false
review: "low"
baseline_revision: "2a2512c6565cba2e107c3c23454a723fe7e69f23"
---

## Outcome

A host and two clients play a 600-tick match in Node through the shared simulation, the protocol and the network simulator. The web app shows the welcome screen with the live scene, a language switch and a still fallback. The branch includes base `2bf7134`.

The project uses TypeScript 6.0.3 and the approved packages. `npm ls` shows one copy of css-select (7.0.0) and one of domutils (4.1.2), both from the approved overrides.

A burst of twelve lost inputs no longer leaves the host's input clock behind, and a snapshot that arrives late is ignored instead of throwing. At 820×900 the still's tagline sits on the grass, clear of the saucer.

## Verification & AC Proof

`npm run check` ran after the last code edit and exited with 0: lint, three type checks, 32 of 32 tests and the production build. "Browser" means the development app in Chromium with software WebGL.

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| R31 — Design doc | design/DESIGN.md:1 | Read the design | Palette, lighting, composition and logo are set |
| R31 — Mock approved | Story Notes, 2026-12-30 | Read the decision | Approval of the mock and the asset list is recorded |
| R31 — Scene follows the design | src/client/render/scene.ts:50 | Browser at 1280×800, 390×844 and 820×900, compared with DESIGN.md | Palette, light and composition agree. At 820×900 the tagline no longer covers the saucer. Bert's comparison with the mock is open |
| R7 — Fixed step | src/sim/world.ts:67 | world.test.ts, 60 fixed ticks | 60 ticks in 1,000 ms with uneven updates |
| R7 — Determinism | src/sim/world.ts:42 | world.test.ts, replay for 600 ticks | Equal physics snapshots for one seed, different for another seed |
| R7 — No outside imports | eslint.config.js:4 | isolation.test.ts, rejected imports | Lint errors for three, preact, rapier3d, client, protocol and Netlify imports |
| R7 — No browser APIs | src/sim/tsconfig.json:3, src/protocol/tsconfig.json:3 | isolation.test.ts, browser globals | Type errors for `window` and `document` in both folders |
| R7 — Node-only tests | vitest.config.ts:5 | isolation.test.ts, browser globals | Environment is `node` |
| R7 — One package | package.json:1 | Inspect the tracked files | One package.json, no workspaces |
| R7 — Seeded time and randomness | eslint.config.js:54 | isolation.test.ts, `Math.random` and `Date.now` | Lint errors |
| R12 — Snapshot rate | src/client/net/match.ts:61 | match.test.ts, 600 ticks | 30 snapshots for each client in each second |
| R13 — Reconciliation | src/client/net/match.ts:109 | match.test.ts, 600 ticks, burst loss and a late delta | Error at most 0.1 m at 100 ms latency and 2% loss. Twelve dropped packets (61–72) keep both players within 0.1 m and the host input clock at tick 600. A delta for tick 174 is ignored after tick 176, and tick 178 still applies |
| R20 — Message size | src/protocol/codec.ts:4 | codec.test.ts | Inputs, a 6-player snapshot and events are under 1,200 bytes |
| R20 — Round trip | src/protocol/codec.ts:60 | codec.test.ts | Decoded inputs, snapshots, deltas and events equal the originals |
| R19 — Version check | src/client/net/match.ts:26 | match.test.ts, older handshake | One reload event and no state |
| R5 — Catalogs | src/client/i18n/languages.ts:9 | isolation.test.ts, both catalogs | Both catalogs have the same keys with text |
| R5 — Literal strings | eslint.config.js:28 | isolation.test.ts, three `client/ui` cases | Lint errors |
| R31 — Welcome screen | src/client/ui/welcome.tsx:5 | Browser | Title and text show over the live scene, without errors in the log |
| R31 — Language switch | src/client/i18n/languages.ts:20 | Browser, click ES and EN | The text and the page language change, and the choice is stored |
| R31 — Still fallback | src/client/main.tsx:17, src/client/welcome.css:91 | Browser at 820×900 with the canvas removed, in English and Spanish | No canvas. The tagline is on the grass. The saucer, cow and beam stay visible. Phone and desktop keep the tagline under the title |
| R31 — Preview image | tools/render-preview.mjs:1 | Not run again | The scene and the committed stills did not change. The default Playwright mode is NOT VERIFIED |
| R31 — Licensed assets | tools/asset-pipeline/assets.ts:4 | assets.test.ts | The build fails on a model without a licence entry |
| R31 — Scene stays in the web app | eslint.config.js:4 | isolation.test.ts, scene imports from sim and protocol | Lint errors |
| R31 — Deployable build | netlify.toml:1 | `npm run build`, inspect the output | The static site is complete. Install from a clean clone and the Netlify deploy are NOT VERIFIED |
| C4 | src/sim/balance.json:1 | Read the simulation | Gameplay numbers come from balance.json |
| C5 | src/client/i18n/es.json:1, src/client/i18n/en.json:1 | isolation.test.ts, both catalogs | Complete |
| C7 | eslint.config.js:4 | `npm run lint` | Pass |
| C9 | Story 1.1 | Inspect the diff | Only this story |
| Playwright suite | tests/e2e/welcome.spec.ts:3 | `npm run e2e` | NOT VERIFIED. Playwright cannot run in this environment |

## Review

Level: low, two inline passes over the changes since the baseline and their direct callers. Verdict: the three review findings are fixed. No further defect in this diff.

- **Short input loss:** dropping packets 61–72 froze the host input clock. At tick 600 both players were 0.9 m from the host and the clock stood at 591. Before the first input the host still waits. After that, an empty queue repeats the last command and does not repeat a fire event (src/client/net/match.ts:49). The same run now stays within 0.1 m, and the clock reaches 600. The new test failed before this change.
- **Late snapshot:** `decodeSnapshot` threw `Missing snapshot baseline` when tick 174 arrived after tick 176. The client now reads the tick and drops the older packet before resolving its baseline (src/client/net/match.ts:98). Tick 178, a delta against 176, still applies. Removing the guard made the test throw `Missing snapshot baseline`.
- **Welcome still:** at 820×900 the two-line title left the tagline across the saucer. On that shape the tagline now sits at the bottom of the screen (src/client/welcome.css:91). Checked in the browser in English and Spanish. At 1280×800 and 390×844 the tagline stays under the title.

## Rulings

- Ruling: On narrow screens the logo's small saucer floats beside the title, not above the last "O" - the title has two lines there and the saucer would cover the first one - a CSS change if Bert prefers another place.
- Ruling: After the first command, the host repeats it while nothing newer is queued - a lost burst must not freeze the clock, or the predictions drift by about a tenth of a metre per missed tick - a client that stops sending and later resumes can be ignored until it disconnects, because the clock has moved on. The story's clients send one input every tick.
