---
id: 7
type: story
title: "The match continues when the host leaves or its tab goes to the background"
parent: epic-network-spike-and-netcode-foundation
covers: [R3, R16, R17, R23, R24, R25, R26, R27, R28]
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

One player dropping, or a host tab slowed down in the background, no longer ends the match for everyone, because a backup always holds the whole match state.

- **Complete deltas:** the deltas the host sends carry everything only the host held before: timers, the respawn queue, scores and the random seed. They go against the last snapshot each client acknowledged, so a lost packet doesn't break the copy; respawns, deaths and points travel on the reliable channel or inside those deltas. A state hash sent at a fixed interval shows whether a copy drifted.
- **Two sync modes, set by the host for the whole room:** `all`, where every client receives the complete deltas and any of them can take over; and `backup`, where only the client with the lowest round-trip time, picked when the room is set up, receives them, and the rest get normal snapshots. In epic 1 the room creator picks the mode with a room-creation parameter that only the host reads. Both modes stay available so they can be compared with real players.
- **Takeover:** when the host goes silent for 3 s, the backup starts its own worker from its copy and the other clients re-signal to it through Blobs.
- **Background handover:** the host watches for its tab going to the background (the page's visibility change); if its snapshots then fall below 30 per second, it hands the match to the backup on purpose, the same way as a takeover, and stays in the match as a client. This is the plan B if the Web Worker can't keep up in a hidden tab.
- **Last resort:** when the backup is gone too, the match ends and players see a message.

## Requirements

- **R27 — Sync mode:** WHEN the room creator sets up a room, the host shall fix its sync mode, `all` or `backup`, for the whole room.
- **R27 — Host decides:** IF a client asks for a different sync mode than the room's, THEN the host shall keep the room's mode.
- **R16 — Backup choice:** WHEN a match starts, the host shall name the client with the lowest round-trip time as backup and record it in the room record.
- **R16 — Backup kept current:** WHILE a match runs, the host shall keep the backup's copy of the full match state current through deltas against the backup's last acknowledged snapshot.
- **R24 — Host-only state:** WHILE a match runs, the host shall include timers, the respawn queue, scores and the random seed in the deltas it sends to each client that holds the full state.
- **R24 — All mode:** WHILE the room's sync mode is `all`, the host shall send the complete deltas to every client.
- **R24 — Backup mode:** WHILE the room's sync mode is `backup`, the host shall send the complete deltas only to the backup.
- **R28 — New backup:** WHEN the host names a new backup in `backup` mode, the host shall send that client one full state before resuming deltas.
- **R25 — State hash:** WHILE a match runs, the host shall send a hash of the full match state at a fixed interval to each client that holds the full state.
- **R26 — Drift repair:** IF a client's state hash differs from the host's, THEN that client shall request a full state from the host.
- **R3 — Takeover:** IF the host's channels close or stay silent for 3 s, THEN the backup shall start its own host worker from its copy of the full match state.
- **R3 — Re-signal:** WHEN the backup takes over, each remaining client shall connect to it through the `signal` Function and resume play with at most 2 s lost.
- **R23 — Background handover:** IF the host tab is hidden and the host's snapshot rate falls below 30 per second, THEN the host shall hand the match to the backup player through host migration.
- **R23 — Former host rejoins:** WHEN a background handover completes, the former host shall stay in the match as a client.
- **R17 — Backup lost:** IF the host and the backup are both gone, THEN each client shall end the match and show a message.

## Invariants & Boundaries

- Binding constraints: `C9` (one story per pull request)
- Must not change: the room record fields other stories read; new fields are additive.
- Must not change: what clients without the full state receive; a message change bumps the protocol version.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R27 | Room created in `backup` mode; a client joins asking for `all` | The room stays in `backup` mode | Playwright plus a room record read |
| R16, R24, R28 | 3-player match in `backup` mode; the backup leaves | Only the backup gets complete deltas; the new backup gets one full state, then deltas | Playwright with message counters |
| R24 | 3-player match in `all` mode | Every client gets complete deltas | Playwright with message counters |
| R25, R26 | A client's copy is altered on purpose | Hash mismatch; that client requests and receives a full state | Vitest on the protocol and sim |
| R3 | Close the host page mid-match, in each mode | Other pages keep playing within 5 s, with at most 2 s of play lost | Playwright |
| R23 | Hide the host tab while its snapshot rate is held below 30 per second | Backup takes over within 5 s; the former host keeps playing as a client | Playwright with the host page hidden and its timers throttled |
| R17 | Close the host and the backup together | Each client ends the match and shows a message | Playwright |

Verify: In each sync mode, a Playwright test closes the host page mid-match and the other pages keep playing, and the host uplink of both modes is recorded in `docs/network-spike.md`; hiding a slowed host tab hands the match to the backup; and closing the host and the backup together returns everyone to the room screen with a message.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, section Networking (Host migration)
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, section Multiplayer considerations (Joining and leaving)
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-29, Bert chose on a call to replace the full state every 2 s with complete deltas plus a state hash, and to keep two sync modes behind a flag the host fixes for the whole room: `all` clients, or only the lowest-latency `backup`, picked at room setup and sent one full state when it changes. Both modes are compared with real players.
- Decision: 2026-12-29, Bert chose on a call to add host migration when the host tab goes to the background and slows down, as the fallback if the Web Worker can't keep up.
- Kept from v6 story 1.7 (archive-v6/epics.md).
- Assumption: the epic's 'return to the lobby' means the room screen until the lobby exists (story 4.1); then it returns to the lobby.
- Boundary: the developer menu and feature flags for tuning in production are story 2.10 (Bert's choice, 2026-12-29); this story has only the sync-mode switch, as a room-creation parameter read by the host.
- High risk: beyond the criteria, close the host by killing the browser process, not only the tab.
