---
type: epic
title: "The demo looks and sounds finished within the budgets"
parent: initiative-galactic-gaucho
covers: [R5, R8, R17, R18, R19, R22]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: []
refined: false
risk: medium
---

# Content and presentation

## Description

A demo that looks and sounds finished, in Spanish and English, within the performance budgets: licensed asset packs, the asset pipeline, characters, maps, the intro level, weapons, audio, menus, HUD and settings, and a final language and performance pass (GDD Art and audio direction).

## Outcome

Every placeholder is replaced, the demo meets its frame rate, download and load budgets, and every asset has a licence entry.

## Requirements

- R1 (parent R17): Free-license packs that allow commercial use and modification, approved by Bert, with every licence in the manifest.
- R2 (parent R22): Finished characters with all customization parts, the team map, the duel arena, the intro level, weapons and audio.
- R3 (parent R5): Menus, HUD and a settings screen that includes key bindings.
- R4 (parent R18): Every string checked in Spanish and English.
- R5 (parent R19): The demo meets every performance budget, recorded in `docs/performance.md`.
- R6 (parent R8): The asset pipeline pre-fractures breakable props.
- R8 (parent R22): A visual polish pass raises quality inside the stylized low-poly style: lighting, post-processing, shaders, quality settings, final key art and the final link preview image.
- R7 (parent R19): Players can install the game as an app, with its files cached so repeat visits load faster and a new release always replaces the cached copy.

## Constraints

- C1 (parent C1): The game is original; nothing from VOID/BREAKER.
- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C6 (parent C6): No asset without a licence entry.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- Every placeholder is replaced; the demo meets the frame rate, download and load-time budgets; every asset has a licence entry.

## Boundaries

- Gameplay layouts stay as playtested unless a playtest asks for a change.
- Story 6.1 can start at any time; the rest waits on the stories it dresses, as each entry's `after` says.

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Art and audio direction, Level design framework, Asset requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Rendering, Assets, UI, Audio, Performance budgets
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 6

## Notes

- Decision: 2026-12-30, Bert chose stylized low poly as the game's final style: start simple and improve later inside the same style. The polish pass is story 6.12, after the asset pipeline, the team map and the menus; the language and performance pass now waits on it.
- Decision: 2026-12-29, Bert chose to put installing the game as an app (manifest, service worker, install button) in this epic as story 6.11, after the asset pipeline and the menus, because caching depends on how assets are packaged; the language and performance pass now waits on it.
- Open question: the exact UI style for menus and the HUD is Bert's to choose before story 6.9.
- Assumption: the stories are carried over from v6 as thin entries with their full criteria; refine them with Sofia when the epic starts.
