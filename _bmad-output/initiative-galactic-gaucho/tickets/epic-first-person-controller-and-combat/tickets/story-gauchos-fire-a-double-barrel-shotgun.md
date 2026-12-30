---
id: 3
type: story
title: "Gauchos fire a double-barrel shotgun that is deadly up close and weak at range"
parent: epic-first-person-controller-and-combat
covers: [R3]
okrs: []
invariants: [C4, C5, C7, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: [2]
refined: true
hitl: false
risk: low
---

# Gauchos fire a double-barrel shotgun that is deadly up close and weak at range

## Description

Gauchos get a double-barrel shotgun: one barrel or both, two shells, then a reload, with pellets that every client draws the same way.

- **Weapon (`src/sim`):** 8 pellets of 12 damage per barrel up to 8 m, falling to 25% at 15 m; 2 shells and a 2 s reload; all numbers from `balance.json`.
- **Spread:** pellets are instant rays in a fixed cone from a spread seed sent with the fire input, so the host and every client draw the same pattern; hits go through story 2.2's lag compensation.
- **Client:** left click fires one barrel, right click both, R reloads; a placeholder shotgun in the view model, a shell count on the HUD and placeholder pellet tracers.

## Requirements

- **R3 — One barrel:** WHEN a gaucho left-clicks with a shell loaded, the simulation shall fire one barrel of 8 pellets.
- **R3 — Both barrels:** WHEN a gaucho right-clicks with two shells loaded, the simulation shall fire both barrels, 16 pellets; IF only one shell is loaded, THEN it shall fire one barrel.
- **R3 — Damage by range:** The simulation shall deal 12 damage per pellet up to 8 m, falling linearly to 3 at 15 m and staying at 3 beyond.
- **R3 — Reload:** WHEN a gaucho presses R or fires the last shell, the simulation shall reload both shells in 2 s, during which the shotgun can't fire.
- **R3 — Shared spread:** WHEN a gaucho fires, the client shall send a spread seed with the fire input, and the host and every client shall derive the same pellet directions from it.
- **R3 — Gauchos only:** The simulation shall give the shotgun to gauchos only; IF an alien sends a shotgun fire input, THEN the host shall ignore it.
- **R3 — Test ray stays developer-only:** The shotgun shall not depend on story 2.2's test ray, which stays available only in developer mode until all real weapons exist.

## Invariants & Boundaries

- Binding constraints: `C4`, `C5`, `C7`, `C9`.
- Must not change: story 2.2's lag compensation and health rules; the protocol except by bumping its version.
- Out of scope: final model, sound and effects (epic 6, story 6.7).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R3 damage | One barrel, all pellets on target at 5 m, 10 m and 20 m | 96, about 75, 24 damage | Vitest in Node |
| R3 barrels | Right click with 2 shells, then with 1 | 16 pellets; 8 pellets | Vitest in Node |
| R3 reload | Fire twice, then fire again within 2 s | No shot until the reload ends | Vitest in Node |
| R3 spread | The same seed on host and client | Identical pellet directions | Vitest in Node |
| R3 gauchos only | An alien sends a shotgun fire input | Ignored | Vitest in Node |
| R3 in play | Two pages; a gaucho shoots an alien | Same tracer pattern on both pages; the alien's health drops | Playwright |

Verify: Vitest checks damage at 5 m, 10 m and 20 m, and two pages draw the same pellet pattern.

## References

- parent — epic-first-person-controller-and-combat, section Requirements (R3)
- gdd — sections Weapon systems, Aiming and accuracy
- v6 — archive-v6/epics.md, Story 2.3

## Notes

- Decision: 2026-12-30, Bert chose a straight-line falloff from 12 damage per pellet at 8 m to 3 at 15 m, staying at 3 beyond.
- Config: these values live in the one `balance.json` config, read through the simulation's config so the developer menu (story 2.10) can override them for a room without code changes.
- Refined with Sofia on 2026-12-30, ready for Codex once Bert approves it by merging its pull request.
