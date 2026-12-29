---
id: 7
type: story
title: "The match continues when the host leaves or its tab goes to the background"
parent: epic-network-spike-and-netcode-foundation
covers: [R3, R16, R17, R23]
okrs: []
invariants: [C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: [5]
refined: true
hitl: false
risk: high
---

# The match continues when the host leaves or its tab goes to the background

## Description

One player dropping no longer ends the match for everyone.

- **Backup:** the host names the client with the lowest round-trip time as backup, records it in the room, and sends it a full state every 2 s plus every reliable event since.
- **Takeover:** when the host goes silent for 3 s, the backup starts its own worker from that state and the other clients re-signal to it through Blobs.
- **Background handover:** the host watches for its tab going to the background (the page's visibility change); if its snapshots then fall below 30 per second, it hands the match to the backup on purpose, the same way as a takeover, and rejoins as a client. This is the plan B if the Web Worker can't keep up in a hidden tab.
- **Last resort:** when the backup is gone too, the match ends and players see a message.

## Requirements

- **R16 — Backup choice:** WHEN a match starts, the host shall name the client with the lowest round-trip time as backup and record it in the room record.
- **R16 — Backup feed:** WHILE a match runs, the host shall send the backup a full state every 2 s and every reliable event since.
- **R3 — Takeover:** IF the host's channels close or stay silent for 3 s, THEN the backup shall start its own host worker from its last full state.
- **R3 — Re-signal:** WHEN the backup takes over, each remaining client shall connect to it through the `signal` Function and resume play with at most 2 s lost.
- **R23 — Background handover:** IF the host tab is hidden and the host's snapshot rate falls below 30 per second, THEN the host shall hand the match to the backup player through host migration.
- **R23 — Former host rejoins:** WHEN a background handover completes, the former host shall stay in the match as a client.
- **R17 — Backup lost:** IF the host and the backup are both gone, THEN each client shall end the match and show a message.

## Invariants & Boundaries

- Binding constraints: `C9` (one story per pull request)
- Must not change: the room record fields other stories read; new fields are additive.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R16 | Match with 3 players | Room record names the lowest-RTT client as backup; backup receives a full state every 2 s | Playwright plus a Blobs read |
| R3 | Close the host page mid-match | Other pages keep playing within 5 s, with at most 2 s of play lost | Playwright |
| R23 | Hide the host tab while its snapshot rate is held below 30 per second | Backup takes over within 5 s; the former host keeps playing as a client | Playwright with the host page hidden and its timers throttled |
| R17 | Close the host and the backup together | Each client ends the match and shows a message | Playwright |

Verify: A Playwright test closes the host page mid-match and the other pages keep playing; hiding a slowed host tab hands the match to the backup; and closing the host and the backup together returns everyone to the room screen with a message.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, section Networking (Host migration)
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, section Multiplayer considerations (Joining and leaving)
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-29, Bert chose on a call to add host migration when the host tab goes to the background and slows down, as the fallback if the Web Worker can't keep up.
- Kept from v6 story 1.7 (archive-v6/epics.md).
- Assumption: the epic's 'return to the lobby' means the room screen until the lobby exists (story 4.1); then it returns to the lobby.
- High risk: beyond the criteria, close the host by killing the browser process, not only the tab.
