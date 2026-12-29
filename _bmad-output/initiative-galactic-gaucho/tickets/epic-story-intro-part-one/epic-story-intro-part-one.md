---
type: epic
title: "An offline intro teaches every control in 5 to 8 minutes"
parent: initiative-galactic-gaucho
covers: [R9, R18]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: [epic-first-person-controller-and-combat]
refined: false
risk: low
---

# Story intro (part one)

## Description

The offline 5 to 8 minute intro that teaches every control without instruction screens: Wanchope and Lorenzo at the asado, Lorenzo's disappearance, the forest, the first alien fight and the alien pistol (GDD Story intro).

## Outcome

A new player finishes part one in 5 to 8 minutes having used every control at least once, and wants part two.

## Requirements

- R1 (parent R9): Beats 1 to 9 run offline with checkpoints at beats 4, 6 and 8, explorer AI and the scripted first fight.
- R2 (parent R18): Every prompt and subtitle is in Spanish and English, with no voice lines.

## Constraints

- C1 (parent C1): The game is original; nothing from VOID/BREAKER.
- C4 (parent C4): Every gameplay number lives in `balance.json`.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C7 (parent C7): The package dependency rule.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- A new player finishes beats 1 to 9 in 5 to 8 minutes, using every control at least once.

## Boundaries

- The shotgun stays out of the intro, as decided; it is a multiplayer tool.
- Finished intro art belongs to epic-content-and-presentation.

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Story intro: part one, Enemy AI patterns
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 3

## Notes

- Assumption: the stories are carried over from v6 as thin entries with their full criteria; refine them with Sofia when the epic starts.
- Waits on epic-first-person-controller-and-combat because: the v6 plan orders it after that epic.
