---
id: 1
type: story
title: "Two simulated players play a match in Node through the shared simulation and protocol"
parent: epic-network-spike-and-netcode-foundation
covers: [R5, R7, R12, R13, R19, R20, R31]
okrs: []
invariants: [C4, C5, C7, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/design/DESIGN.md
  - _bmad-output/initiative-galactic-gaucho/design/mockups/welcome-screen.html
  - docs/assets.md
after: []
refined: true
hitl: true
risk: medium
---

# Two simulated players play a match in Node through the shared simulation and protocol

## Description

The game's foundation runs end to end without a browser: a host loop and two clients play a short match in Node, connected through the protocol over a simulated network.

- **Visual style first (Sally, bmad-agent-ux-designer):** before the build, Sally writes `DESIGN.md` with the game's palette, lighting, the welcome scene's composition and the logo, plus an HTML or SVG mock of the welcome screen. `DESIGN.md` is Amelia's spec for the scene.
- **Plan checkpoint:** Bert approves the mock, and the short list of asset packs, before Amelia starts building. Nothing in this story is built until he does.
- **Project setup:** one root `package.json` (no npm workspaces), strict TypeScript, Vite with Preact, Vitest, Playwright and i18next, in the folders of the architecture's repository layout (`src/sim`, `src/protocol`, `src/shared`, `src/client`), runnable from a clean clone.
- **Isolation controls:** `src/sim` and `src/protocol` compile under their own tsconfig without the DOM library, a lint import rule keeps browser code out of them, and Vitest runs them in a Node environment.
- **Simulation:** the framework-free simulation in `src/sim` steps a `World` of plain component arrays at 60 Hz, with Rapier capsules moving on a flat test plane and every number read from `balance.json`.
- **Protocol:** the `Transport` interface, binary input and snapshot codecs, JSON event codecs, snapshot deltas and the network simulator.
- **Proof:** a Node test where clients predict their own player and reconcile with host snapshots under latency and loss.
- **Welcome screen:** a minimal Preact page with the game title, a short line in Spanish or English and a language switch over a live low-poly Three.js scene: the pampa at sunset with a flying saucer, original art in the game's style. A still of the scene is the fallback when WebGL is missing or the player prefers reduced motion, and the base for the link preview image. It is the first build Bert can deploy, so he sets up Netlify after this story.
- **Assets:** the scene uses only free-license low-poly packs that allow commercial use and modification, each listed with its licence in `docs/assets.md`; Bert approves that short list before anything is imported.

## Requirements

- **R31 — Design doc:** Before the build starts, the repository shall include a `DESIGN.md` that sets the palette, lighting, the welcome scene's composition and the logo.
- **R31 — Mock approved:** Before the build starts, Bert shall approve an HTML or SVG mock of the welcome screen, recorded in the story's Notes.
- **R31 — Scene follows the design:** The welcome scene shall use the palette, lighting and composition set in `DESIGN.md`.
- **R7 — Fixed step:** The simulation in `src/sim` shall step a `World` at a fixed 60 Hz in Node.
- **R7 — Determinism:** WHEN the same inputs run twice from the same seed, the simulation shall produce the same state after 600 ticks.
- **R7 — No outside imports:** IF code in `src/sim` imports `three`, `preact`, `@dimforge/rapier3d` (only `@dimforge/rapier3d-compat` is allowed), `src/client`, `src/protocol` or `netlify/functions`, THEN lint shall fail.
- **R7 — No browser APIs:** IF code in `src/sim` or `src/protocol` uses `document`, `window` or another DOM API, THEN type checking shall fail, because their tsconfig has no DOM library (`lib: ["ES2022"]`, `types: []`).
- **R7 — Node-only tests:** The test runner shall run the tests of `src/sim` and `src/protocol` in a Node environment, never jsdom or happy-dom.
- **R7 — One package:** The repository shall have one `package.json`, at its root, and no npm workspaces.
- **R7 — Seeded time and randomness:** IF code in `src/sim` calls `Math.random` or `Date.now`, THEN lint shall fail.
- **R12 — Snapshot rate:** WHILE a host simulation runs, the host loop shall send each client one snapshot 30 times per second through the `Transport`.
- **R13 — Reconciliation:** WHEN a snapshot arrives, the client shall rewind its own player to the acknowledged tick and replay its pending inputs.
- **R20 — Message size:** The protocol codecs shall encode every input and a 6-player snapshot in under 1,200 bytes.
- **R20 — Round trip:** The protocol shall decode every encoded message back to an equal value.
- **R19 — Version check:** IF a client handshake carries a different protocol version, THEN the host shall refuse that client with a reload event.
- **R5 — Catalogs:** The web app shall load `es` and `en` i18next catalogs.
- **R5 — Literal strings:** IF a literal user-facing string appears in `src/client/ui`, THEN lint shall fail.
- **R31 — Welcome screen:** WHEN the web app opens, it shall show a welcome screen with the game title and a short line of text over a live low-poly 3D scene of the pampa at sunset with a flying saucer.
- **R31 — Language switch:** WHEN the player picks Spanish or English on the welcome screen, the web app shall show that screen's text in the picked language.
- **R31 — Still fallback:** IF WebGL is unavailable or the player prefers reduced motion, THEN the welcome screen shall show a still image of the same scene instead.
- **R31 — Preview image:** The repository shall include a script that renders a 1200x630 still of the scene to `public/`, for the link preview image.
- **R31 — Licensed assets:** IF an imported asset has no licence entry in `docs/assets.md`, THEN the build shall fail.
- **R31 — Scene stays in the web app:** IF the welcome scene's code is imported by `src/sim` or `src/protocol`, THEN lint shall fail.
- **R31 — Deployable build:** The repository shall include a `netlify.toml` whose build command produces the static site in its publish folder from a clean clone.

## Invariants & Boundaries

- Binding constraints: `C4` (numbers in `balance.json`), `C5` (`es` and `en` strings), `C7` (package dependency rule), `C9` (one story per pull request)
- Must not change: the repository layout and versions the architecture sets; a needed change goes to the architecture first. No npm workspaces and no second `package.json`.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R31 | Plan checkpoint, before any build | `DESIGN.md` and the welcome-screen mock exist, and the Notes record Bert's approval of the mock and the asset packs | Plan review by Bert |
| R31 | The built welcome screen next to the approved mock | Same palette, lighting and composition | Review by Bert at the pull request |
| R7 | Same seed and inputs, two runs of 600 ticks | Identical world state | Vitest |
| R7 | A `src/sim` file importing `three` or calling `Math.random` | Lint error | Negative lint test |
| R7 | A `src/sim` file using `window` | Type-check error | Negative type-check test |
| R7 | Vitest configuration for `src/sim` and `src/protocol` | Environment is `node` | Config check in the test suite |
| R12, R13 | Host and two clients over the network simulator, 100 ms latency, 2% loss | 30 snapshots per second; predicted players match the host within one tick | Vitest in Node |
| R20 | Every message type, and a 6-player snapshot | Round trip equal; every message under 1,200 bytes | Vitest round-trip tests |
| R19 | Client handshake with an older protocol version | Refused with a reload event | Negative Vitest |
| R5 | A literal string in a Preact component under `src/client/ui` | Lint error | Negative lint test |
| R31 | Build with the `netlify.toml` command from a clean clone, then serve the publish folder | The welcome screen shows the title and text over the live scene; the switch changes the text between Spanish and English | Playwright against the built site |
| R31 | The same page with WebGL off and with reduced motion | The still image shows instead of the live scene | Playwright |
| R31 | Run the preview script; add an asset with no licence entry | A 1200x630 image is written; the build fails on the unlicensed asset | Script run and negative build test |

Verify: npm test runs a host and two clients over the network-simulator Transport at 100 ms latency and 2% loss for 600 ticks, and each client's predicted player matches the host within one tick.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Technology decisions, Shared simulation, Networking (Channels and encoding, Message types), Repository layout, Rules for coding agents
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-29, Bert chose on a call to add a minimal welcome screen and a deployable build to this story, so he can set up Netlify before story 5. The key art is still to be decided; the screen ships with a placeholder.
- Decision: 2026-12-29, Bert chose on a call that the welcome screen's art is a live low-poly Three.js scene (the pampa at sunset with a flying saucer), built from free-license packs in the game's style, with a still of it as the link preview image. Original art only. This replaces the placeholder image. Bert approving the packs makes this story need him (hitl).
- Story 6.1's full licence review still comes later; this story only uses the short list Bert approves here.
- Decision: 2026-12-29, Bert chose on a call that Sally (bmad-agent-ux-designer) goes first: she writes `DESIGN.md` (palette, lighting, scene composition, logo) and an HTML or SVG mock of the welcome screen. Bert approves the mock at a plan checkpoint before Amelia builds.
- Decision: 2026-12-30, Bert chose one root `package.json` without npm workspaces, so BranchValet can build the story; the simulation stays isolated through its own tsconfig without the DOM library, a lint import rule and Node-only Vitest.
- Decision: 2026-12-30, Bert chose TypeScript 6.0.3, the newest version typescript-eslint supports, instead of 7.1.2; the project moves to TypeScript 7 once a typescript-eslint release supports it.
- Build: 2026-12-29, Bert chose that the whole story, the welcome scene included, goes to a Claude agent (`agent:claude`) through BranchValet and is built with Amelia (bmad-agent-dev), not with Codex or an image prompt.
- Decision: 2026-12-30, plan checkpoint approved. Bert approved `DESIGN.md`, the mock in `design/mockups/welcome-screen.html` and the short list in `docs/assets.md` by merging PR #4, so Amelia can start building.
- Decision: 2026-12-30, Bert chose to use only Kenney's Nature Kit for the grass, rocks and bushes, without the Quaternius pack, whose models are all textured.
- Person's step (after): Bert compares the built welcome screen with the approved mock in this story's pull request.
- Prerequisite for story 5: this story's web app is the first build that can be deployed; once it is merged, Bert sets up the Netlify site (his decision, 2026-12-29).
- Merged from v6 stories 1.1, 1.2 and 1.3 (archive-v6/epics.md), with Bert's choice of 4 vertical stories on 2026-12-29.
