---
type: architecture
title: "Galactic Gaucho: game architecture (demo)"
created: 2026-12-27
---

# Galactic Gaucho: game architecture (demo)

Dec 27, 2026 · @Bert

This is BMAD step 3, the game architecture: the technical decisions, structure and patterns that coding agents follow so every story fits together. It implements [Galactic Gaucho: game design document (demo)](../gdd/gdd.md) with all its decisions closed, within the constraints of [the game brief](../game-brief/game-brief.md) and [the technical research](../research/research.md). All architecture decisions were closed on 2026-12-27.

## Summary

Galactic Gaucho is a single TypeScript codebase built with Vite and rendered with Three.js. One shared, framework-free simulation module (`src/sim`) runs the game rules: in the host player’s browser inside a Web Worker as the authority, in every client for prediction, and offline for the story intro. Players connect to the host over WebRTC DataChannels; Netlify serves the site and runs small Functions over Netlify Blobs for signaling, rooms, friends, presence and profiles, with Netlify Identity for optional logins. No game server exists.

## Requirements that drive the architecture

| Requirement | Source | Architectural consequence |
| --- | --- | --- |
| No paid game server; players host | Decision, 2026-12-27 | Authority in the host’s browser; Netlify only for signaling and social data |
| 2 to 6 players, gauchos vs aliens, Team Deathmatch and Truco | GDD | Host simulates up to 6 players plus up to 3 duel worlds at once |
| First person, fast movement, projectiles, melee, bola immobilization | GDD | Client prediction for the local player, host lag compensation for hits, events for status effects |
| Limited destruction (fences, crates, light walls, branches) | GDD | Pre-fractured props; breaks sent as reliable events; debris local and cosmetic |
| Story intro offline | GDD | The same simulation runs locally with AI, no networking |
| Links, codes, friends, presence, two saved characters | GDD | Netlify Functions + Blobs data model; Identity for stable ids |
| Desktop browsers, keyboard and mouse, 60 FPS on a mid-range laptop | GDD | Stylized low poly, instancing, compressed assets, WebGL 2 with WebGPU where available |
| Spanish and English together | Brief | All text through a localization layer from day one |
| Built by coding agents via BranchValet | Brief | Strict module boundaries, naming and testing rules in this document |

## Technology decisions

Versions are the latest published on npm on 2026-12-27; pin exact versions in the lockfile and upgrade deliberately.

| Area | Choice | Version | Why |
| --- | --- | --- | --- |
| Language | TypeScript (strict mode) | 6.0.3 | Bert’s stack; one language for client, simulation, functions and tests. Pinned to the newest version typescript-eslint supports (8.79.0 supports `>=4.8.4 <6.1.0`), decided by Bert on 2026-12-30 instead of 7.1.2; move to TypeScript 7 once a typescript-eslint release supports it |
| Build and dev server | Vite | 8.4.6 | Bert’s stack (Horizon Shelter); fast builds, Web Worker and WASM support |
| Rendering | Three.js (WebGLRenderer first; WebGPURenderer behind a flag) | 0.188.0 | Bert’s stack; WebGL 2 runs everywhere targeted |
| Physics | Rapier, `@dimforge/rapier3d-compat` (WASM bundled for easy worker loading) | 0.21.0 | Same engine in worker and client; deterministic setup and snapshots |
| Fracture | `@dgreenheck/three-pinata` (offline pre-fracture at build time) | 2.0.1 | Fragments generated ahead of time; no runtime fracture cost |
| Entity storage | Plain TypeScript component arrays (no ECS library), decided 2026-12-27 |  | Small entity counts (players, projectiles, props); simple to serialize; bitECS 0.4.0 is the fallback if it grows |
| Networking | Browser WebRTC (`RTCPeerConnection`, DataChannels), no wrapper library | Browser API | Full control of channel options; PeerJS 1.5.5 not needed since signaling is ours |
| Signaling, rooms, social | Netlify Functions (v2, `export default`) + Netlify Blobs | `@netlify/functions` 7.1.1, `@netlify/blobs` 11.1.15 | Decided; no extra infrastructure |
| Accounts | Netlify Identity via `@netlify/identity` (Google, GitHub) | 2.0.1 | Decided; included in credit-based plans |
| NAT traversal | Public STUN + Cloudflare Realtime TURN free tier; credentials minted by a Function | Service | Decided; limits to recheck before launch |
| Localization | i18next with JSON catalogs (es, en) | 27.2.17 | Proven, small; both languages from day one |
| Unit and simulation tests | Vitest | 5.1.2 | Native to Vite |
| Browser and network tests | Playwright | 1.66.1 | Multi-browser runs with several pages for bot clients |
| Hosting | Netlify (static site, Functions, Blobs, Identity) | Service | Decided |
| UI | Preact with @preact/preset-vite, decided 2026-12-27 | 11.3.0 (preset 2.10.6) | Small component framework for menus, lobby, customization, friends and HUD from the start |
| Input validation | zod, decided 2026-12-27 | 4.6.7 | Schemas in `src/shared` validate every Function input |

## System overview

*Diagram: One host browser runs the game; Netlify only connects players (runtime components · host browser, clients, Netlify, TURN)*

Other players' browsers (1 to 5)\
src/client · Three.js render, UI, input, WebRTC\
src/sim · local prediction\
src/protocol · codecs, Transport\
Host browser (room creator)\
Host worker · sim, 60 Hz, duel worlds\
Main thread · render + peer links\
Netlify Functions + Blobs · signaling, friends, Identity login\
TURN relay · free tier, only if no direct path\
unreliable: inputs 60 Hz, snapshots 30 Hz\
reliable: events, loadouts, migration\
setup and social

Game traffic flows only between the host browser and the other players; Netlify handles setup, rooms, friends and profiles, and TURN carries traffic only for players who cannot connect directly. The host also plays: its own view renders on the main thread from the worker’s state.

## Shared simulation

The simulation in `src/sim` holds every game rule and imports nothing from Three.js, the DOM or networking, so it runs unchanged in a Web Worker (host), on the main thread (client prediction, offline intro) and in Node (tests, a future player-run host).

### Game loop

- Fixed step of 60 Hz (16.67 ms) with an accumulator; rendering interpolates between the last two states.
- The host worker steps on a self-scheduled loop; the main thread forwards incoming DataChannel messages to it and sends what it posts back, so outgoing traffic is driven by worker messages rather than main-thread timers (the hidden-tab risk tested in epic 1).
- Each tick: apply inputs → movement and abilities → weapons and projectiles → physics step → hit resolution → status effects (immobilized, spawn protection) → destruction → scoring and mode rules → emit events.

### State and entities

- Plain data only: typed component arrays indexed by entity id (transform, velocity, health, side, weapon state, heat, cooldowns, status, owner).
- Entity kinds: player, projectile (pistol bolt, bola), breakable prop, pickup (intro only), AI explorer (intro only).
- A `World` holds one match space; the host runs one world for the team map and one per active duel in Truco phase 2.
- Side and weapon numbers live in a versioned `balance.json` (health 125/100, damages, ranges, cooldowns, heat, dash), loaded by the sim, so tuning needs no code change.

### Physics

- Rapier world per `World`; players are kinematic character controllers (capsules) moved by the sim, not by forces.
- Static level colliders come from the level file; breakable props are static until broken.
- Hitscan shotgun pellets use Rapier ray casts against rewound player capsules (see Networking); bolts and bolas are swept-sphere projectiles stepped by the sim.
- Bit-exact determinism across peers is not required, because the host is the authority; Rapier’s determinism is still used for replays and tests.

### Destruction

- Each breakable prop is pre-fractured at build time with three-pinata into stored fragments.
- When a prop’s hit points reach zero, the host emits a reliable `PropBroken {propId, impulseSeed}` event; every client swaps the prop for its fragments and simulates them locally as cosmetic debris that never affects gameplay.
- The gameplay effect of a break is only the removal of the prop’s collider and line-of-sight blocker, applied identically on host and clients.

### Game modes

- A `ModeController` per mode: Team Deathmatch (score target, respawn 5 s or 3 s for the smaller team, 2 s spawn protection) and Truco (phase 1 as Team Deathmatch to 15, phase 2 alternating elimination team rounds worth 2 points and duel rounds worth 1 point per duel, no time limits, rotating sit-out).
- The story intro uses an `IntroController` with scripted beats, checkpoints and explorer AI, in the same sim.

## Networking

A star topology: every client holds one `RTCPeerConnection` to the host, with two DataChannels. `src/protocol` defines a `Transport` interface (send unreliable, send reliable, on message, on close), and the WebRTC transport in `src/client/net` implements it, so a player-run Node host or WebTransport can replace it later without touching the sim.

### Channels and encoding

| Channel | Options | Carries | Encoding |
| --- | --- | --- | --- |
| `state` | `ordered: false`, `maxRetransmits: 0` | Inputs (client to host, 60 Hz), snapshots (host to client, 30 Hz) | Compact binary (`DataView`), quantized positions and angles, each message under 1,200 bytes |
| `events` | Reliable, ordered | Join and leave, loadouts, kills, `PropBroken`, status effects, round and phase changes, score, host-migration control, quick phrases | JSON, decided 2026-12-27 (inputs and snapshots stay binary) |

Every handshake carries a protocol version; mismatched clients are refused with a “please reload” message.

### Message types

| Message | Direction | Rate | Key fields |
| --- | --- | --- | --- |
| `Input` | Client → host | 60 Hz, last 3 inputs redundantly | Tick, buttons, view angles, render time for lag compensation, last snapshot acked |
| `Snapshot` | Host → client | 30 Hz | Tick, delta from the client’s last acked snapshot: player states, projectiles, statuses |
| `FullState` | Host → client | On join, to a newly named backup, and on a client's request after a state-hash mismatch | The dynamic state as a diff against the map's initial state (players, scores, timers, broken props, statuses), chunked under the size limit |
| `Fire` | Event in `Input` | On fire | Weapon, shot time, spread seed (shotgun) |
| Game events | Host → all | On change | See the events channel above |

### Prediction, interpolation and lag compensation

- **Local player:** predicted from local inputs; on each snapshot the client rewinds to the acknowledged tick and replays pending inputs (reconciliation).
- **Remote entities:** rendered about 100 ms in the past, interpolated between snapshots.
- **Hits:** the host keeps 1 s of player capsule history; for each shot it rewinds targets to the shooter’s render time, capped at 250 ms, then ray casts (shotgun pellets) or sweeps (bolts, bolas, facón arc).
- **Status effects:** bola immobilization (3 s), spawn protection (2 s) and the alien dash are host-decided and sent as events plus a status flag in snapshots; clients show them at once.

### Bandwidth (estimate from research)

About 15 to 30 KB/s down per client and 0.7 to 1.4 Mbit/s up for a 6-player host, verified in epic 1.

### Truco duels

- The host creates one small `World` per duel and steps all of them in the same worker tick.
- Each client receives snapshots only for the world it plays in; finished duelists choose a world to spectate and receive that world’s snapshots.
- Direct duelist-to-duelist connections stay a later optimization behind the same `Transport` interface.

### Host migration

- The host names a backup player (lowest round-trip time) when the room is set up and records it in the room record in Blobs.
- Clients that hold the full match state receive complete deltas: besides player states, they carry what only the host held before (timers, the respawn queue, scores and the random seed), against each client's last acknowledged snapshot. Respawns, deaths and points travel on the `events` channel or inside those deltas, so none is lost.
- The host sends a hash of the full match state at a fixed interval; a client whose hash differs requests a `FullState`.
- The host fixes one of two sync modes for the whole room (decided 2026-12-29, to compare with real players): `all`, where every client receives the complete deltas and any of them can take over, or `backup`, where only the backup receives them and gets one `FullState` whenever a new backup is named. In epic 1 the room creator picks the mode with a room-creation parameter that only the host reads; game-affecting flags never come from a client.
- If the host’s channels close or stay silent for 3 s, the backup starts its own worker from its copy of the state, every client re-signals to the backup through Blobs, and play resumes; up to 2 s of play can be lost.
- If the host tab goes to the background and its snapshots fall below 30 per second, the host hands the match to the backup the same way and stays in the match as a client (the fallback if the host's Web Worker can't keep up in a hidden tab).
- If the backup is also gone, the match ends and players return to the lobby.

### Connection setup

- Signaling through Netlify Functions + Blobs with non-trickle ICE: each side gathers candidates (capped at about 2 s) and posts one SDP; clients poll every 0.5 to 1 s while connecting.
- ICE servers: public STUN plus TURN credentials minted per session by a Function.
- Late joiners connect the same way and receive a `FullState`: since every client loads the map itself, it holds only what changed since the map's initial state.
- **Map versioning (decided 2026-12-29):** every map file carries a version and a content hash. The room record stores both when the room is created, and the handshake carries them; a client whose map version or hash differs is refused with a message naming the room's map version, so no one plays on a different version of the map.

## Netlify backend

Netlify Functions (v2) are the only code with access to Blobs; the browser never reaches Blobs directly. All stores are site-wide (`getStore`), use strong consistency, and pass an explicit region on every call.

### Functions

| Function | Purpose |
| --- | --- |
| `session` | Issues a guest player id and signed token, or links it to a Netlify Identity user on login (the guest id carries over) |
| `profile` | Read and save name, tag and the two loadouts; name validation and blocklist |
| `rooms` | Create a room (6-character code, `onlyIfNew`), join, leave, switch side, start; compare-and-swap with `onlyIfMatch` |
| `signal` | Post and poll SDP offers and answers per peer pair, including re-signaling to a backup host |
| `turn` | Mint short-lived TURN credentials |
| `friends` | Requests, accept, remove, block, list |
| `presence` | Heartbeat every 30 to 60 s; friends’ online and in-match status; invites |
| `cleanup` (scheduled) | Delete stale rooms, signals, presence and old invites |

### Blobs data model

| Store | Key pattern | Value | Lifetime |
| --- | --- | --- | --- |
| `rooms` | `rooms/<code>` | Mode, score target, duel phase on or off, map id with version and content hash, players with side and loadout, host id, backup host id, status; created-at in metadata | 30 min after the match ends or 2 h idle |
| `signal` | `signal/<code>/<from>-<to>/<offer\|answer>/<seq>` | One SDP per key (append only) | Minutes; deleted with the room |
| `profiles` | `profiles/<playerId>` | Name, tag, gaucho loadout, alien loadout, version | Until the player deletes the account |
| `friends` | `friends/<a>/<b>`, `friends/requests/<to>/<from>`, `blocks/<a>/<b>` | One key per edge | Until removed |
| `presence` | `presence/<playerId>` | Last seen, current room code if shareable | Treated as offline after 90 s; cleaned after 1 day |
| `invites` | `invites/<to>/<code>` | From, room code, sent at | 10 min |

### Identity

- Guests get a random player id and a token signed with a secret held in a Netlify environment variable.
- Logged-in players use Netlify Identity (Google or GitHub); Functions call `getUser()` and map the Identity user to the player id.
- Friends, presence and invites require a logged-in player (decided), so the friend list follows the account across devices.

### Limits and abuse

- Validate every input: room code format, SDP size (under 8 KB), names, players per room (6) and per side (3).
- Per-player and per-IP request caps in the Functions for room creation, code guessing, friend requests and signaling (decided 2026-12-27: the caps live in the Functions’ own code, not in Netlify’s rate-limiting rules; exact numbers are set when the Functions are built).
- A paid Netlify plan before a public launch, because the Free plan pauses the whole site when its 300 credits run out.

## Client

### Rendering

- Three.js `WebGLRenderer` by default; `WebGPURenderer` behind a settings flag until it proves stable on all targeted browsers.
- Stylized low poly: flat or lightly shaded materials from one shared palette texture, so most props draw with few materials.
- Forest density through `InstancedMesh` and LOD; fog limits draw distance; shadows only from the main light, at a resolution chosen by a quality setting.
- First-person view model (hands and weapon) rendered in a separate pass with its own camera and field of view, so it never clips into walls.
- The renderer in `src/client/render` reads interpolated sim state and never writes to it.

### Assets

- Source files (free-license packs, restyled) live outside the build; a `tools/asset-pipeline` script converts them to `.glb` with meshopt geometry compression and KTX2 textures, and pre-fractures breakable props with three-pinata.
- Characters: one rigged `.glb` per side holding the base body and all customization parts on a shared skeleton; parts are shown or hidden, colours come from the 8-colour palette.
- A generated `assets/manifest.json` lists every asset with size and licence; the build fails if an asset has no licence entry.
- Loading: the menu bundle first (target under 30 MB in total for the demo), maps and characters streamed after.

### Input

- Pointer lock for mouse look; an input map with rebindable keys saved in local storage and in the profile; inputs sampled per frame and packed per sim tick.

### UI

- Menus, lobby, customization, friends and HUD as Preact components over the canvas (decided 2026-12-27).
- The HUD reads sim state and events only.

### Localization

- i18next with `es` and `en` catalogs; every user-facing string goes through a key, including subtitles and quick phrases; the language follows the browser, with a switch in settings.

### Audio

- Web Audio API with a small mixer (music, effects, UI buses); positional sound for shots, bola whirl and breaks; no voice lines in the demo.

## Project structure and implementation patterns

### Repository layout

One repository with a single root `package.json` and no npm workspaces (decided by Bert on 2026-12-30, replacing npm workspaces): one install, one Vite build and one test runner, with the boundaries below kept by folder, TypeScript settings, lint and tests instead of by packages.

```text
galactic-gaucho/
  package.json              the only package.json: scripts, dependencies
  index.html                Vite entry
  public/                   static files; public/assets/ holds generated .glb,
                            KTX2, audio and manifest.json
  src/sim/                  pure TypeScript game rules: world, components, systems,
                            modes (tdm, truco, intro), ai, balance.json
  src/protocol/             Transport interface, protocol codecs, snapshot delta,
                            network simulator (no browser APIs)
  src/shared/               shared types, ids, constants, zod schemas
  src/client/               browser app: boot, render/, ui/, input/, audio/, i18n/,
                            net/ (WebRTC transport, signaling client),
                            workers/host.worker.ts (authoritative host loop)
  netlify/functions/        session, profile, rooms, signal, turn, friends,
                            presence, cleanup (scheduled)
  assets-src/               source art and audio with licence files (not deployed)
  tools/asset-pipeline/     glb conversion, compression, pre-fracture, manifest
  tests/e2e/                Playwright: lobby, join by code, 6-player bots
  netlify.toml
```

**Dependency rule:** `src/sim` imports only `src/shared` and Rapier (`@dimforge/rapier3d-compat`); `src/protocol` imports only `src/shared`; `src/client` may import all three; `netlify/functions` import only `src/shared`.

**Isolation controls (decided 2026-12-30):** with no packages to separate them, four checks keep the simulation free of the browser so it runs and is tested in Node alone:

- **TypeScript:** `src/sim` and `src/protocol` compile under their own tsconfig without the DOM library (`lib: ["ES2022"]`, `types: []`), so `document`, `window` or any browser API is a compile error there.
- **Lint:** an import rule fails if `src/sim` imports `three`, `preact`, `@dimforge/rapier3d` (the browser build; only `-compat` is allowed), `src/client`, `src/protocol` or `netlify/functions`, and if `src/protocol` imports anything but `src/shared`.
- **Tests:** Vitest runs `src/sim` and `src/protocol` with `environment: 'node'` set explicitly for those folders, never jsdom or happy-dom.
- **CI:** the Node test where a host and two clients play over the network simulator (story 1.1) runs on every pull request, so any browser dependency in the sim fails there.

### Rules for coding agents

| Area | Rule |
| --- | --- |
| Simulation | No `Math.random` (use the seeded RNG in `sim`), no `Date.now` (use tick time), no DOM, Three.js or network imports; systems are functions over a `World` |
| Balance | Every gameplay number lives in `balance.json`; code reads it, never hard-codes it |
| Protocol | Every message has an encoder, a decoder and a round-trip test in `src/protocol`; changing a message bumps the protocol version |
| Functions | Validate every input with zod schemas; respond with `{ error: { code, message } }` on failure; never return another player’s private data; every Blobs call passes `consistency: "strong"` and the region |
| Text | No literal user-facing strings; every string is an i18n key with `es` and `en` values |
| Assets | No asset without a licence entry in the manifest |
| Naming | Files kebab-case; types and message names PascalCase; functions and variables camelCase; Blobs keys as in the data model |
| Tests | Each story adds or updates tests: Vitest in a Node environment for `src/sim` and `src/protocol`, Playwright for flows across pages |
| Scope | One story per pull request, inside the module boundaries above |

### Debug tools

- An in-game overlay (toggle with F3) showing FPS, round-trip time, packet loss, snapshot size, host tick time and whether the link uses TURN.
- A network simulator in development builds that adds latency, jitter and loss to the `Transport`.

## Performance, security, testing and deployment

### Performance budgets

| Budget | Target |
| --- | --- |
| Frame rate | 60 FPS at 1080p on a mid-range laptop; never below 30 FPS in a 6-player match |
| Host worker tick | Under 4 ms per 16.67 ms tick with 6 players and 3 duel worlds |
| Draw calls | Under about 300 per frame on the team map |
| Snapshot size | Under 1,200 bytes per message |
| Bandwidth | Client about 15 to 30 KB/s down; host about 0.7 to 1.4 Mbit/s up |
| Download | Under about 30 MB for the demo; menu ready in about 15 s |
| Connect | Link to match under 60 s; signaling about 2 to 4 s |

### Security and privacy

- The host is trusted (accepted for the demo); clients still validate what they can, such as message sizes and rates.
- Guest tokens are signed server-side; Identity tokens are checked with `getUser()` in every Function that needs a player.
- No email or personal data leaves the Functions; players see names, tags and friend codes only; presence only for accepted friends.
- Room codes resist guessing through length, alphabet and per-IP caps.
- “Delete my account” removes the player’s profile, friend edges, presence and pending requests.

### Testing

- **Unit (Vitest):** sim systems (weapons, statuses, scoring, Truco phases), protocol round trips, snapshot deltas.
- **Simulation:** headless matches of bots in Node through the sim, checking scores and states after N ticks.
- **Network (Playwright):** one host page plus bot pages through the real WebRTC stack with the network simulator, including a hidden host tab and host migration (epic 1).
- **Functions:** local tests with the Netlify CLI, which uses strong consistency.
- **Playtests:** the GDD’s gameplay metrics, side win rates and the stalling risk in no-time-limit Truco rounds.

### Deployment

- Netlify builds from the main branch; deploy previews for each pull request.
- Deploy previews use the same site-wide Blobs stores, so previews must not write to production data (decided 2026-12-27): a key prefix per deploy context in the same stores (for example `preview/` keys), set from the deploy context in the Functions.
- Environment variables in Netlify: token signing secret, TURN API credentials.

## Epic mapping

| Epic (from the GDD) | Main folders | First architectural milestone |
| --- | --- | --- |
| 1. Network spike and netcode foundation | `src/protocol`, `src/client/net`, `src/sim` (minimal), `netlify/functions` (rooms, signal, turn), `tests/e2e` | 6 players (1 host + 5 bots) over WebRTC with Blobs signaling, hidden host tab, host migration, measured bandwidth |
| 2. First-person controller and combat | `src/sim`, `src/client` render and input | Both kits with prediction, lag-compensated hits, statuses and breakable props |
| 3. Story intro | `src/sim` (intro controller, AI), `src/client` | Offline beats 1 to 9 with checkpoints |
| 4. Multiplayer modes | `src/sim` (modes), `src/protocol` | Team Deathmatch and Truco with duel worlds and spectating |
| 5. Identity and social | `netlify/functions`, `src/client` ui | Profiles, codes and links, Identity login, friends, presence, invites |
| 6. Content and presentation | `tools/asset-pipeline`, `src/client` | Maps, characters, audio, HUD and menus in both languages |

## Decision records

| # | Decision | Alternatives considered | Status |
| --- | --- | --- | --- |
| ADR-1 | Authority in the room creator’s browser, simulation in a Web Worker | Dedicated server; full mesh with lockstep or rollback | Decided by Bert, 2026-12-27 |
| ADR-2 | WebRTC DataChannels in a star, no wrapper library | PeerJS, geckos.io (server-side), WebTransport | Accepted |
| ADR-3 | Netlify Functions + Blobs for signaling and social data, non-trickle ICE, polling | Netlify Server WebSockets (after its GA), a separate WebSocket service | Accepted; revisit after epic 1 |
| ADR-4 | Host simulates Truco duels in separate worlds | Direct duelist connections | Accepted; revisit if latency demands |
| ADR-5 | Snapshot interpolation with client prediction and host lag compensation | Rollback netcode | Accepted |
| ADR-6 | Pre-fractured props, breaks as events, cosmetic local debris | Runtime fracture, synced debris physics | Accepted |
| ADR-7 | Framework-free shared simulation (`src/sim`) with plain data and `balance.json` | Engine-integrated logic | Accepted |
| ADR-8 | Three.js WebGL first, WebGPU behind a flag | WebGPU only; Babylon.js | Accepted |

## Architecture decisions (all closed 2026-12-27)

| # | Decision | Outcome |
| --- | --- | --- |
| 1 | Entity storage | Decided 2026-12-27: plain component arrays; adopt bitECS only if entity counts grow |
| 2 | Encoding of reliable events | Decided 2026-12-27: JSON for reliable events; inputs and state snapshots stay binary |
| 3 | UI technology | Decided 2026-12-27: Preact from the start |
| 4 | Package manager and workspaces | Decided 2026-12-27: npm workspaces. Replaced 2026-12-30 by Bert: one root `package.json`, no workspaces, with the isolation controls in Repository layout |
| 5 | Request caps in Functions | Decided 2026-12-27: per-player and per-IP caps in the Functions’ code |
| 6 | Deploy previews and Blobs | Decided 2026-12-27: a key prefix per deploy context in the same Blobs stores, so previews never touch production data |
| 7 | Input schema validation in Functions | Decided 2026-12-27: zod schemas in `src/shared`, used by the Functions |
