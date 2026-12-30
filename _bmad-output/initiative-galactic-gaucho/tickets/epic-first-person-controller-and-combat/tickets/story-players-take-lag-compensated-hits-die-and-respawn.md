---
id: 2
type: story
title: "Players take lag-compensated hits, die and respawn with spawn protection"
parent: epic-first-person-controller-and-combat
covers: [R2]
okrs: []
invariants: [C4, C5, C7, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: [1]
refined: true
hitl: false
risk: medium
---

# Players take lag-compensated hits, die and respawn with spawn protection

## Description

Players on two sides shoot each other with a placeholder test ray, and hits land where the shooter aimed on their own screen. A player who runs out of health dies and respawns after 5 s, protected for 2 s.

- **Sides:** each player is a gaucho or an alien; until the lobby's side choice (epic 4), players alternate sides in join order.
- **Health (`src/sim`):** gauchos 125, aliens 100, from `balance.json`; death, a kill event and a respawn after 5 s at the side's spawn point.
- **Lag compensation (`src/sim`):** the host keeps 1 s of capsule history and rewinds targets to the shooter's render time, capped at 250 ms, for ray casts and sweeps that later weapons reuse.
- **Test ray:** a developer-only instant ray for 20 damage from `balance.json`, available only when the room creator turns on developer mode with the feature flag or query parameter; never for other players. Story 2.10 puts it in the developer menu, and it goes away once real weapons exist.
- **Events and HUD:** damage, kill and respawn events reach every client; the HUD shows a placeholder health bar and a hit marker.

## Requirements

- **R2 — Health:** WHEN a player spawns, the simulation shall set their health from `balance.json`: 125 for gauchos and 100 for aliens.
- **R2 — Damage:** WHEN a host-confirmed hit lands, the simulation shall lower the target's health by the hit's damage and send a damage event to every client.
- **R2 — Death:** WHEN a player's health reaches 0, the simulation shall mark them dead and send a kill event naming the shooter and the target.
- **R2 — Respawn:** WHEN 5 s pass after a death, the simulation shall respawn the player at their side's spawn point with full health.
- **R2 — Spawn protection:** WHILE fewer than 2 s have passed since a respawn and the player has not fired, the simulation shall ignore damage to them.
- **R2 — Rewind:** WHEN the host checks a shot, it shall rewind every other capsule to the shooter's render time, using a history of the last 1 s.
- **R2 — Rewind cap:** IF the shooter's render time is more than 250 ms behind the host, THEN the host shall rewind only 250 ms.
- **R2 — Sides:** WHEN a player joins, the host shall make them a gaucho if the room has fewer gauchos than aliens, otherwise an alien, as long as the side assignment rule in `balance.json` is the default.
- **R2 — Test ray only in developer mode:** IF developer mode is off for the room, THEN the client shall not offer the test ray and the host shall ignore test-ray fire inputs.
- **R2 — HUD:** The client shall show the player's health as a bar and a hit marker when their shot is confirmed, with every string from the `es` and `en` catalogs.

## Invariants & Boundaries

- Binding constraints: `C4` (numbers in `balance.json`), `C5` (`es` and `en` strings), `C7` (hit checks and health in `src/sim`; HUD in `src/client`), `C9` (one story per pull request).
- Must not change: story 2.1's movement; the protocol except by bumping its version.
- Out of scope: real weapons (2.3 onwards), respawn rules per team size (epic 4), the final HUD (epic 6).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R2 rewind | A shot at a target moving sideways, aimed at its position 150 ms ago | Hit | Vitest in Node |
| R2 rewind cap | The same shot aimed 400 ms behind | Miss | Vitest in Node |
| R2 health, death | Hits until health reaches 0, for each side | Kill event after 125 or 100 damage | Vitest in Node |
| R2 respawn | Wait after a death | Respawn at the side's spawn after 5 s with full health | Vitest in Node |
| R2 protection | Hit 1 s after respawn; then fire and get hit | First hit ignored; second counts | Vitest in Node |
| R2 sides | Four players join | Gaucho, alien, gaucho, alien | Vitest in Node |
| R2 test ray gated | Test-ray fire input in a room without developer mode | Ignored | Vitest in Node |
| R2 HUD | Two pages in developer mode; one shoots the other with the test ray | Hit marker on the shooter, health bar drops on the target | Playwright |

Verify: a Vitest case hits a moving target at the shooter's view time and misses beyond the 250 ms cap, and in two pages a shot lowers the target's health bar.

## References

- parent — epic-first-person-controller-and-combat, section Requirements (R2)
- gdd — sections Primary mechanics (Health), Aiming and accuracy, Multiplayer considerations
- architecture — sections Prediction and lag compensation, Networking (Message types)
- v6 — archive-v6/epics.md, Story 2.2

## Notes

- Decision: 2026-12-30, Bert chose a 20-damage test ray available only in developer mode (the room creator's flag or query parameter), never to all players, removed once real weapons exist.
- Decision: 2026-12-30, Bert chose that sides alternate gaucho and alien by join order until the lobby's side choice exists.
- Config: these values live in the one `balance.json` config, read through the simulation's config so the developer menu (story 2.10) can override them for a room without code changes.
- Refined with Sofia on 2026-12-30, ready for Codex once Bert approves it by merging its pull request.
