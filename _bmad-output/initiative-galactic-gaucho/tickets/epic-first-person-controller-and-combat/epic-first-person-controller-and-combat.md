---
type: epic
title: "Both sides' kits are playable and synced on placeholder art"
parent: initiative-galactic-gaucho
covers: [R5, R6, R7, R8, R19, R23]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: [epic-network-spike-and-netcode-foundation]
refined: false
risk: medium
---

# First-person controller and combat

## Description

Both sides' full kits, playable and synced across the network, on placeholder art: the first-person controller, lag-compensated hits, the four weapons, the alien dash, breakable props and a blockout combat build for Bert to playtest (GDD Shooter systems).

## Outcome

Players on a blockout map fight as gauchos or aliens with every tool working and synced, so the two sides can be felt and tuned before modes and art.

## Requirements

- R1 (parent R5): First-person run, sprint, jump and slide with pointer-lock mouse look and rebindable keys.
- R2 (parent R7): Health, death, respawn, 2 s spawn protection and host lag compensation capped at 250 ms.
- R3 (parent R6): The facón, boleadoras, double-barrel shotgun, energy pistol and alien dash work as the GDD's weapon table sets them.
- R4 (parent R8): Pre-fractured props break as host events with local cosmetic debris.
- R5 (parent R19): Breaking 20 props at once keeps 60 FPS on the reference laptop.
- R6 (parent R23): A blockout combat build on a deploy preview for up to 6 players, with a playtest checklist.
- R7 (parent R23): A developer menu, turned on by a feature flag or a query parameter that counts only in the room of whoever created it, tunes game settings and features with real players, also in production releases; game-affecting flags are fixed by the host for the whole room.

## Constraints

- C3 (parent C3): Desktop browsers with keyboard and mouse only.
- C4 (parent C4): Every gameplay number lives in `balance.json`.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C7 (parent C7): The module dependency rule.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- A 6-player match on a blockout map where gauchos and aliens can move, fight, break props, die and respawn, with lag-compensated hits.

## Boundaries

- Modes, scoring and respawn rules per team size belong to epic-multiplayer-modes.
- Final models, effects and sounds belong to epic-content-and-presentation; this epic uses placeholders.

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Game mechanics, Controls and input, Shooter systems
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Physics, Destruction, Prediction and lag compensation
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 2

## Notes

- 2026-12-30: stories 2.1 (movement), 2.2 (health, hits, respawn) and 2.3 (shotgun) refined with Sofia as vertical slices, for Codex to build once Bert approves them. Bert answered their four open questions on 2026-12-30 (movement values, developer-only test ray, sides by join order, linear shotgun falloff); the answers are in each story's Notes.
- Decision: 2026-12-29, Bert chose to put the developer menu with feature flags in this epic, next to the combat playtest build (story 2.10), so playtests with real players can tune settings and features, also in production releases.
- Assumption: the stories are carried over from v6 as thin entries with their full criteria; refine them with Sofia when the epic starts.
- Waits on epic-network-spike-and-netcode-foundation because: the v6 plan orders it after that epic.
