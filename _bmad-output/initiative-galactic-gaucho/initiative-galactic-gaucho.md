---
type: initiative
title: "Friends play Galactic Gaucho together in the browser from a shared link"
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/game-brief/game-brief.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/research/research.md
after: []
risk: high
---

# Galactic Gaucho demo

## Description

The demo of Galactic Gaucho, an original first-person browser shooter where the gaucho Wanchope, armed with boleadoras, a facón and a double-barrel shotgun, fights alien explorers who abducted his son Lorenzo. It has a short offline story intro and an asymmetric gauchos-versus-aliens multiplayer for 2 to 6 players, hosted in the room creator's browser with Netlify only for signaling and social features. The game design is in the [GDD](gdd/gdd.md), the technical design in the [game architecture](game-architecture/game-architecture.md), and the vision and constraints in the [game brief](game-brief/game-brief.md).

## Outcome

Groups of friends on desktop browsers get from a shared link into a fair, fast gauchos-versus-aliens match in under 60 seconds, with no paid game server, and new players learn every control in a 5 to 8 minute story intro.

## Requirements

Requirement lines follow the GDD and architecture; the v6 epics.md "Requirements coverage" table is the source of R1 to R20, and R21 to R23 name what that table left implicit.

- R1 (GDD Networking; ADR-1, ADR-2, ADR-3): The room creator's browser hosts the match in a Web Worker, players connect over a WebRTC star, and Netlify Functions with Blobs handle signaling.
- R2 (GDD Platform details; research top risk): The host keeps the match running with its tab hidden, or a documented fallback is chosen.
- R3 (GDD Joining and leaving; architecture Host migration): When the host leaves, a backup player takes over and the match continues.
- R4 (GDD Networking): Players who cannot connect directly play through a free-tier TURN relay.
- R5 (GDD Controls and input): First-person movement and controls, with every key rebindable.
- R6 (GDD Weapon systems): Facón, boleadoras, double-barrel shotgun, energy pistol and alien dodge dash, as specified.
- R7 (GDD Aiming and accuracy; architecture Prediction and lag compensation): Hits are lag-compensated and new spawns are protected for 2 s.
- R8 (GDD Primary mechanics; ADR-6): Fences, crates, light walls and branches break; structures and trees never do.
- R9 (GDD Story intro): The story intro plays beats 1 to 9 with checkpoints and subtitles.
- R10 (GDD Multiplayer considerations): Team Deathmatch and Truco mode, including duel rounds and spectating.
- R11 (GDD Multiplayer considerations): Uneven teams of 1 to 3 per side, and the join and leave rules.
- R12 (GDD Player identity and customization): Player names with tags, and one saved gaucho and one saved alien per player.
- R13 (GDD Social features): Room codes and links; rooms are private by default.
- R14 (GDD Social features; architecture Identity): Optional Google or GitHub login that keeps the same player id, and account deletion.
- R15 (GDD Social features): Friends, presence and invites for logged-in players.
- R16 (GDD Social features): A few bilingual quick phrases instead of free-text chat.
- R17 (GDD Art style; architecture Assets): Free-license assets that allow commercial use and modification, with every licence tracked.
- R18 (Brief; architecture Localization): Spanish and English everywhere from day one.
- R19 (GDD Performance requirements; architecture Performance budgets): The demo meets the frame rate, download, load, bandwidth and connection budgets.
- R20 (Architecture Deployment): Deploy previews never touch production data.
- R21 (Architecture Shared simulation; Networking): A framework-free shared simulation and versioned network protocol run unchanged in the host worker, the client and tests.
- R22 (GDD Art and audio direction; Level design framework): Finished characters, team map, duel arena, intro level, weapons, audio, menus and HUD.
- R23 (GDD Success metrics; Multiplayer considerations): Playtest builds, a scoreboard and a results screen that let the group measure and replay.

## Constraints

- C1 (Brief): The game is original: it uses no name, story, setting, characters, art or levels from VOID/BREAKER.
- C2 (ADR-1; brief): No paid central game server: the room creator's browser hosts, and Netlify only connects players and stores social data.
- C3 (GDD Platform): Desktop browsers with keyboard and mouse only; no mobile, touch or gamepad.
- C4 (Architecture Rules for coding agents): Every gameplay number lives in `balance.json`; code never hard-codes one.
- C5 (Architecture Rules for coding agents): No literal user-facing strings: every string is an i18n key with `es` and `en` values.
- C6 (Architecture Rules for coding agents): No asset without a licence entry in the manifest.
- C7 (Architecture Dependency rule): `src/sim` imports only `src/shared` and Rapier; `src/protocol` only `src/shared`; Functions only `src/shared`; no DOM, Three.js or network code in `src/sim`, enforced by its own tsconfig without the DOM library, a lint import rule and Node-only tests (one root `package.json`, no workspaces, decided 2026-12-30).
- C8 (Architecture Rules for coding agents): Functions validate every input with zod schemas, use strong consistency and a per-deploy-context key prefix.
- C9 (Architecture Rules for coding agents): One story per pull request, with tests added or updated.

## Done when

- A group of 6 gets from a shared link into a match in under 60 s.
- The browser-hosted model holds 6 players, including with the host tab hidden or with the approved fallback, and host migration keeps matches going.
- Playtests show each side winning 45 to 55% of matches.
- A first-time player finishes the story intro in 5 to 8 minutes, using every control.
- The demo runs at 60 FPS at 1080p on a mid-range laptop and downloads under about 30 MB.

## Boundaries

- Non-goal: mobile, touch and gamepad; wall running.
- Non-goal: more alien weapons and alien types; story part two.
- Non-goal: unlocks, currency, stores and ranked matchmaking.
- Non-goal: free-text chat and a public room list.
- Non-goal: dedicated servers and the player-run Node host.
- Tracer path: epic 1 connects browsers; epic 2 makes them fight; epics 4 and 5 turn fights into matches among friends; epic 3 adds the offline intro; epic 6 replaces every placeholder.

## References

- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Core gameplay, Shooter systems, Story intro, Development epics
- brief — _bmad-output/initiative-galactic-gaucho/game-brief/game-brief.md
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Decision records, Rules for coding agents, Epic mapping
- research — _bmad-output/initiative-galactic-gaucho/research/research.md
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md (the original epics and stories, unchanged)

## Notes

- Decision: 2026-12-29, Bert chose to install BMAD 7.3.0 and migrate the v6 epics.md to this ticket tree.
- Open question: the exact UI style for menus and the HUD (GDD Art style) is still Bert's to choose; it blocks story 6.9.
- Assumption: Game Dev Studio's own story and sprint skills still read the v6 `epics.md` and `sprint-status.yaml`; until its v7 module ships, plan and build through Sofia (`bmad-agent-po`) and Amelia (`bmad-agent-dev`), which read this tree.
