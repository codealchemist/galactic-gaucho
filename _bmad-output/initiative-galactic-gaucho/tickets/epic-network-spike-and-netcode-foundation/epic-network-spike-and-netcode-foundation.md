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

- R1 (parent R1): The room creator's browser runs the match in a Web Worker, clients connect over a WebRTC star with a `state` and an `events` channel, and the `rooms` and `signal` Functions with Blobs handle setup.
- R2 (parent R2): A 6-player bot test measures whether the host keeps 30 Hz snapshots with its tab hidden, and records a fallback when it doesn't.
- R3 (parent R3): When the host leaves, the backup player resumes the match from its last full state with at most 2 s lost.
- R4 (parent R4): A client that cannot connect directly plays through TURN credentials minted by the `turn` Function.
- R5 (parent R18): i18next with `es` and `en` catalogs is in place from the first story, with literal UI strings rejected.
- R6 (parent R20): Every Blobs key gets a per-deploy-context prefix so deploy previews never touch production data.
- R7 (parent R21): The workspace, the framework-free `sim` core and the versioned protocol codecs follow the architecture's layout and dependency rule.
- R8 (parent R19): The spike records host tick time, snapshot rate and size, round-trip time, bandwidth and the share of TURN connections in `docs/network-spike.md`.

## Constraints

- C2 (parent C2): No paid central game server.
- C4 (parent C4): Every gameplay number lives in `balance.json`.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C7 (parent C7): The package dependency rule.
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

- Decision: 2026-12-27, Bert chose browser-to-browser play hosted in the room creator's browser, with no server, for the demo.
- Assumption: Done when is taken word for word from the v6 exit criteria; Bert confirms it when the epic starts.
