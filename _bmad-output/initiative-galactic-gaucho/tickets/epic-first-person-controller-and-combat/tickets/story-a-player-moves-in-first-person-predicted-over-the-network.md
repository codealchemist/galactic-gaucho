---
id: 1
type: story
title: "A player moves in first person on a blockout plane, predicted over the network"
parent: epic-first-person-controller-and-combat
covers: [R1]
okrs: []
invariants: [C3, C4, C5, C7, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: ["1.5"]
refined: true
hitl: false
risk: medium
---

# A player moves in first person on a blockout plane, predicted over the network

## Description

Two players in a room walk, sprint, jump and slide in first person on a blockout plane and see each other move, with local prediction from epic 1's netcode.

- **Simulation (`src/sim`):** a kinematic capsule per player moved by Rapier's character controller (`@dimforge/rapier3d-compat`); run, sprint, jump and slide; no wall running; every number from `balance.json`, the same base speed for both sides.
- **Input (`src/client/input`):** an input map with every key from the GDD's controls table, rebindable and saved in local storage; inputs sampled per frame and packed per sim tick.
- **View (`src/client/render`):** pointer-lock mouse look with a sensitivity setting and no aim assist; a blockout plane with a few boxes and one ramp; other players as placeholder capsules; a first-person view model (placeholder hands) drawn in its own pass with its own camera.
- **Network:** movement inputs go through the existing protocol; the client predicts its own capsule and reconciles with host snapshots (story 1.1's prediction, now with real movement).

## Requirements

- **R1 — Run and sprint:** WHILE the player holds a movement key, the simulation shall move the capsule at the run speed from `balance.json`, and at the sprint speed WHILE Shift is also held.
- **R1 — Same base speed:** The simulation shall use the same run and sprint speeds for gauchos and aliens.
- **R1 — Jump:** WHEN the player presses Space on the ground, the simulation shall make the capsule jump to the height set in `balance.json`.
- **R1 — Slide:** WHEN the player presses Ctrl while sprinting on the ground, the simulation shall lower the capsule and slide it for the duration set in `balance.json`; IF the player is not sprinting, THEN Ctrl shall do nothing.
- **R1 — No wall running:** IF the capsule touches a wall in the air, THEN the simulation shall not hold it on the wall.
- **R1 — Mouse look:** WHILE pointer lock is on, the client shall turn the view with the mouse, scaled by the sensitivity setting, with no aim assist.
- **R1 — Rebindable keys:** WHEN the player rebinds a key in the input map, the client shall use the new key and keep it after a reload.
- **R1 — View model:** The client shall draw the first-person view model in its own pass with its own camera, so it never clips into walls.
- **R1 — Prediction:** WHILE playing under the network simulator at 100 ms latency, the client shall predict its own movement so that it reacts to input in the next frame, and the reconciled position shall differ from the host's by no more than 0.1 m after each snapshot.
- **R1 — Others visible:** WHILE two players share a room, each client shall show the other player's capsule moving.

## Invariants & Boundaries

- Binding constraints: `C3` (keyboard and mouse only), `C4` (numbers in `balance.json`), `C5` (`es` and `en` strings), `C7` (module dependency rule: movement rules in `src/sim`, rendering and input in `src/client`), `C9` (one story per pull request).
- Must not change: epic 1's protocol except by bumping the protocol version; the single root `package.json` and the isolation checks from PR #9.
- Out of scope: weapons, health and the alien dash (stories 2.2 to 2.7); final art (epic 6).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R1 run, sprint | 60 ticks holding W, then W with Shift | Distance matches run and sprint speeds from `balance.json` within 1% | Vitest in Node |
| R1 same speed | Same inputs for a gaucho and an alien | Same positions | Vitest in Node |
| R1 jump | Space on the ground | Peak height matches `balance.json` within 2% | Vitest in Node |
| R1 slide | Ctrl while sprinting; Ctrl while walking | Slide for the set duration; no slide | Vitest in Node |
| R1 no wall run | Jump into a wall | Capsule falls | Vitest in Node |
| R1 rebind | Rebind jump to J, reload the page | J jumps | Playwright |
| R1 prediction | Two pages under the network simulator at 100 ms | Each page sees the other move; own position within 0.1 m of the host after each snapshot | Playwright with the network simulator |
| R1 view model | Walk into a wall | View model fully visible | Playwright screenshot check |

Verify: two pages in a room under the network simulator at 100 ms latency see each other run, jump and slide, and a rebound key still works after a reload.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-first-person-controller-and-combat/epic-first-person-controller-and-combat.md, section Requirements
- gdd — sections Primary mechanics, Controls and input
- architecture — sections Physics, Game loop, Client (Rendering, Input), Repository layout
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Story 2.1

## Notes

- Decision: 2026-12-30, Bert set the starting movement values in `balance.json`: run 6 m/s, sprint 9 m/s, jump 1.2 m, slide 0.8 s, tunable later through the developer menu (story 2.10).
- Config: these values live in the one `balance.json` config, read through the simulation's config so the developer menu (story 2.10) can override them for a room without code changes.
- Refined with Sofia on 2026-12-30, ready for Codex once Bert approves it by merging its pull request.
