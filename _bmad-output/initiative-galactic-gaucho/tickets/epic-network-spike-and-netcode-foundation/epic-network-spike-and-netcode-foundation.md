---
type: epic
title: "A browser hosts a 6-player match with Netlify only for signaling"
parent: initiative-galactic-gaucho
covers: [R1, R2, R3, R4, R18, R19, R20, R21]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: []
risk: high
---

# Network spike and netcode foundation

## Description

Prove that a room creator's browser can host a 6-player match, with Netlify only for signaling, before building the game on top of it. This epic lays the repository, the shared simulation, the protocol, the room and signaling Functions and the WebRTC star, then measures them; story 1.6 is the go or no-go gate for the browser-hosted model (GDD Development epics; architecture Epic mapping).

## Outcome

Bert knows, from measured numbers, whether a player's browser can host 6 players, including with its tab hidden, and the rest of the game has a tested host, transport and simulation to build on.

## Requirements

Each line is one EARS clause. R1 to R8 keep their ids from the migration; R9 to R21 split them into atomic clauses. Sources: GDD Networking and Performance requirements; architecture Networking, Netlify backend and Testing.

- R1 (parent R1) — Browser host: The room creator's browser shall run the authoritative match simulation in a Web Worker at a fixed 60 Hz step.
- R9 (parent R1) — Star connection: WHEN a player joins a room, the client shall open one peer connection to the host with an unreliable, unordered `state` channel and a reliable, ordered `events` channel.
- R10 (parent R1) — Room creation: WHEN a player creates a room, the `rooms` Function shall store the room under a new 6-character code that has no look-alike characters.
- R11 (parent R1) — Signaling: WHEN a client connects to the host, the `signal` Function shall relay one SDP offer and one SDP answer for that peer pair through Blobs.
- R12 (parent R1) — Snapshots: WHILE a match runs, the host shall send each client a snapshot 30 times per second.
- R13 (parent R1) — Prediction: WHILE a client plays, the client shall predict its own player from local inputs and reconcile it with each snapshot.
- R14 (parent R1) — Late join: WHEN a player joins a running match, the host shall send that player a full state built as a diff against the map's initial state.
- R29 (parent R1) — Map identity: WHEN the room creator sets up a room, the `rooms` Function shall record the map's version and content hash in the room record.
- R31 (parent R1) — First deployable build: The web app shall show a bilingual welcome screen over a live low-poly scene of the pampa at sunset with a flying saucer, and build into a static site that Netlify can serve.
- R30 (parent R1) — Map mismatch: IF a joining client's map version or content hash differs from the room's, THEN the client shall be refused with a message that names the map version the room uses.
- R2 (parent R2) — Hidden host tab: WHILE the host tab is hidden, the host shall keep sending snapshots 30 times per second.
- R15 (parent R2) — Hidden tab fallback: IF the host's snapshot rate falls below 30 per second while its tab is hidden, THEN the spike report shall name a fallback for Bert to approve.
- R22 (parent R2) — Worker tick while hidden: WHILE the host tab is hidden, the host worker shall keep its fixed 60 Hz simulation tick.
- R24 (parent R3) — Complete deltas: WHILE a match runs, the host shall include timers, the respawn queue, scores and the random seed in the deltas it sends to each client that holds the full state.
- R25 (parent R3) — State hash: WHILE a match runs, the host shall send a hash of the full match state at a fixed interval to each client that holds the full state.
- R26 (parent R3) — Drift repair: IF a client's state hash differs from the host's, THEN that client shall request a full state from the host.
- R27 (parent R3) — Sync mode: WHEN the room creator sets up a room, the host shall fix its sync mode, all clients or one backup, for the whole room.
- R28 (parent R3) — New backup: WHEN the host names a new backup in one-backup mode, the host shall send that client one full state before resuming deltas.
- R23 (parent R3) — Background handover: IF the host tab is hidden and the host's snapshot rate falls below 30 per second, THEN the host shall hand the match to the backup player through host migration.
- R3 (parent R3) — Host migration: IF the host's channels close or stay silent for 3 s, THEN the backup player shall resume the match from its last full state with at most 2 s of play lost.
- R16 (parent R3) — Backup kept current: WHILE a match runs, the host shall keep the backup player's copy of the full match state current through deltas against its last acknowledged snapshot.
- R17 (parent R3) — Backup lost: IF the host and the backup player are both gone, THEN each client shall end the match and return to the lobby with a message.
- R4 (parent R4) — TURN relay: IF a client cannot reach the host directly, THEN the client shall connect through short-lived TURN credentials from the `turn` Function.
- R5 (parent R18) — Localization: The web app shall take every user-facing string from an i18n key that has `es` and `en` values.
- R6 (parent R20) — Preview isolation: The Functions shall prefix every Blobs key with the deploy context.
- R18 (parent R1) — Request caps: IF a request to a Function exceeds its per-player or per-IP cap, THEN the Function shall refuse it with an error code.
- R7 (parent R21) — Shared simulation: The simulation in `src/sim` shall run the same rules in the host worker, the client and Node tests.
- R19 (parent R21) — Protocol version: IF a client's protocol version differs from the host's, THEN the host shall refuse that client with a reload message.
- R20 (parent R21) — Message size: The protocol shall keep every DataChannel message under 1,200 bytes.
- R8 (parent R19) — Spike measurements: WHEN the 6-player bot test runs, the test shall record host tick time, snapshot rate, snapshot size, round-trip time, bandwidth per client, host uplink and the share of connections that used TURN in `docs/network-spike.md`.
- R21 (parent R19) — Link overlay: WHEN a player presses F3, the client shall show FPS, round-trip time, packet loss, snapshot size, host tick time and whether the link uses TURN.

## Constraints

- C2 (parent C2): No paid central game server.
- C4 (parent C4): Every gameplay number lives in `balance.json`.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C7 (parent C7): The module dependency rule.
- C8 (parent C8): Functions validate with zod, use strong consistency and a per-deploy-context key prefix.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- 1 host and 5 bot clients play a minimal match over real WebRTC through Blobs signaling.
- The host keeps its tick rate with its tab hidden, or a documented fallback exists.
- Host migration works.
- Bandwidth and connection numbers are measured and written down in `docs/network-spike.md`.

## Boundaries

- Gameplay beyond capsules moving on a test plane belongs to epic-first-person-controller-and-combat.
- Lobby, modes and results belong to epic-multiplayer-modes; names, profiles and friends to epic-identity-and-social.
- Touch point: `netlify/functions` rooms, signal and turn; owner: this epic. The session, profile, friends and presence Functions belong to epic-identity-and-social.

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Networking (decided), Performance requirements, Development epics
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Shared simulation, Networking, Netlify backend, Testing, Epic mapping
- research — _bmad-output/initiative-galactic-gaucho/research/research.md, section on the hidden host tab risk
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-30, Bert chose one root `package.json` without npm workspaces. The simulation stays isolated from the browser through its own tsconfig without the DOM library, a lint import rule and Vitest in a Node environment, so it runs and is tested in Node alone.
- Decision: 2026-12-29, Bert chose on a call to add a minimal welcome screen with a placeholder key-art slot and a deployable build to story 1 (R31), so Netlify gets set up before story 5.
- Decision: 2026-12-29, Bert chose the welcome art: a live low-poly Three.js scene of the pampa at sunset with a flying saucer, from free-license packs he approves, with a still of it as the link preview image.
- Decision: 2026-12-27, Bert chose browser-to-browser play hosted in the room creator's browser, with no server, for the demo.
- Decision: 2026-12-29, Bert chose on a call that a late joiner gets a diff from the map's initial state, and that every map carries a version and content hash so no client joins on a different map.
- Decision: 2026-12-29, Bert chose on a call to replace the full state every 2 s with complete deltas and a state hash, with two sync modes the host fixes for the whole room (all clients, or one lowest-latency backup), to compare with real players.
- Decision: 2026-12-29, the game architecture's Host migration section and `FullState` row now follow the complete deltas, state hash and two sync modes, replacing the full state every 2 s.
- Decision: 2026-12-29, Bert chose on a call that story 6 measures whether the host's Web Worker keeps its tick rate with the host tab hidden, and story 7 adds host migration when the host tab goes to the background and the host slows down, as the fallback (worker as the base, migration as plan B).
- Decision: 2026-12-29, Bert chose 4 vertical stories for this epic: v6 stories 1.1 to 1.3 merge into story 1, 1.4 and 1.5 into story 5 with the TURN part of 1.8, and the rest of 1.8 goes to story 6. Entries 2, 3, 4 and 8 are retired and their ids are not reused.
- Assumption: Done when is taken word for word from the v6 exit criteria; Bert confirms it when the epic starts.
- Assumption: no epic PRD or epic architecture is needed: the GDD and the game architecture already settle how this epic works, its failure paths and what proves it.
