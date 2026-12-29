---
type: epic
title: "Groups play complete Team Deathmatch and Truco matches"
parent: initiative-galactic-gaucho
covers: [R3, R10, R11, R19, R23]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: [epic-first-person-controller-and-combat]
refined: false
risk: medium
---

# Multiplayer modes

## Description

Complete matches from lobby to results in Team Deathmatch and Truco mode, including uneven teams, late joins, duel rounds in separate worlds and spectating (GDD Multiplayer considerations).

## Outcome

Groups of 2 to 6 play both modes to the end, including uneven teams, late joins and Truco duels with spectating.

## Requirements

- R1 (parent R11): A room lobby with mode, score target and duel phase, free side picks of 1 to 3 per side, and join and leave rules during a match.
- R2 (parent R10): Team Deathmatch, Truco phases 1 and 2, duel rounds and spectating, with no round time limits.
- R3 (parent R3): A host who leaves mid-match triggers host migration.
- R4 (parent R19): The host tick stays under 4 ms with 6 players and 3 duel worlds.
- R5 (parent R23): A results screen and a scoreboard.

## Constraints

- C4 (parent C4): Every gameplay number lives in `balance.json`.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C7 (parent C7): The package dependency rule.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- Groups of 2 to 6 can play both modes to the end, including uneven teams, late joins and Truco duels with spectating.

## Boundaries

- Room links and codes, names and friends belong to epic-identity-and-social; the results screen's add-friend button is wired there.
- The finished duel arena belongs to epic-content-and-presentation.

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, section Multiplayer considerations
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Game modes, Truco duels
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 4

## Notes

- Open question: the Truco rounds have no time limit, as decided; stalling is a known risk to watch in playtests.
- Assumption: the stories are carried over from v6 as thin entries with their full criteria; refine them with Sofia when the epic starts.
- Waits on epic-first-person-controller-and-combat because: the v6 plan orders it after that epic.
