---
type: epic
title: "Friends get together in under 60 seconds"
parent: initiative-galactic-gaucho
covers: [R12, R13, R14, R15, R16]
sources:
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
  - _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md
companions:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
after: [epic-network-spike-and-netcode-foundation]
refined: false
risk: medium
---

# Identity and social

## Description

Names, saved characters, room links and codes, accounts and friends, so a group gets together in under 60 seconds (GDD Player identity and customization; Social features).

## Outcome

A player opens a shared link and is in the lobby with a saved name and character; logged-in players add friends, see them online and join their room.

## Requirements

- R1 (parent R12): Guest sessions, validated names with tags, and one saved gaucho and one saved alien per player.
- R2 (parent R13): Each room has a 6-character code and a `/r/<code>` link; rooms are private.
- R3 (parent R14): Google or GitHub login through Netlify Identity keeps the guest id, and account deletion removes the player's data.
- R4 (parent R15): Friends, presence and invites for logged-in players.
- R5 (parent R16): A few bilingual quick phrases with a host rate limit, and no free-text chat.

## Constraints

- C5 (parent C5): No literal user-facing strings; `es` and `en` for every key.
- C8 (parent C8): Functions validate with zod, use strong consistency and a per-deploy-context key prefix.
- C9 (parent C9): One story per pull request, with tests.

## Done when

- A player opens a shared link and is in the lobby with a saved name and character; logged-in players can add friends, see them online and join their room.

## Boundaries

- The room and signaling Functions belong to epic-network-spike-and-netcode-foundation.
- Story 5.3 waits on the lobby from epic-multiplayer-modes (story 4.1), and story 5.7 on Team Deathmatch (story 4.2).

## References

- parent — _bmad-output/initiative-galactic-gaucho/initiative-galactic-gaucho.md, section Requirements
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, sections Player identity and customization, Social features
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Netlify backend, Identity, Security and privacy
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 5

## Notes

- Decision: 2026-12-29, Bert chose on a call to add a share button to story 5.3: the system share sheet (Web Share API) where available, copying the link otherwise.
- Decision: 2026-12-29, Bert chose to add Open Graph tags to story 5.3 so a shared room link shows a game image and a Spanish and English title and description in WhatsApp and other apps.
- Assumption: the stories are carried over from v6 as thin entries with their full criteria; refine them with Sofia when the epic starts.
- Waits on epic-network-spike-and-netcode-foundation because: the v6 plan orders it after that epic.
