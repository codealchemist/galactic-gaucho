---
id: 5
type: story
title: "Two browsers play together over WebRTC through Netlify signaling"
parent: epic-network-spike-and-netcode-foundation
covers: [R1, R4, R6, R9, R10, R11, R14, R18, R29, R30]
okrs: []
invariants: [C2, C8, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: [1]
refined: true
hitl: true
risk: high
---

# Two browsers play together over WebRTC through Netlify signaling

## Description

Two players on different browsers play together with no game server: the room creator's browser hosts, and Netlify only connects them.

- **Rooms and signaling:** the `rooms`, `signal` and `turn` Netlify Functions with Blobs, validated with zod, with request caps in code and a per-deploy-context key prefix.
- **Host:** the creator's page runs the match in a Web Worker; its main thread only relays DataChannel messages.
- **Map identity:** each map has a version and a content hash; the room records both when it is created, and a client with a different map is refused with a clear message, so everyone plays exactly the same version of the same map.
- **Late join:** a player who joins a running match gets only what changed since the map's initial state (players, scores, timers, broken props, statuses), since every client already loads the map itself.
- **Clients:** each joins by room code, opens a peer connection with a `state` and an `events` channel, predicts its own capsule and interpolates the others about 100 ms behind.
- **Person's step:** Bert creates the Netlify site and the Cloudflare TURN key and sets the environment variables, since only he can open those accounts. He sets up Netlify as soon as there is a minimal build to deploy, even just a welcome screen.

## Requirements

- **R10 — Room code:** WHEN a player creates a room, the `rooms` Function shall store it in Blobs under a new 6-character code with no look-alike characters, written only if that code is new.
- **R10 — Join:** WHEN a player joins with a valid code, the `rooms` Function shall add that player to the room record with a compare-and-swap write.
- **R11 — Signaling:** WHEN a client connects to the host, the `signal` Function shall relay one SDP offer and one SDP answer for that peer pair.
- **R1 — Host worker:** WHEN the room creator starts the room, the host page shall run the match simulation in a Web Worker at 60 Hz.
- **R9 — Channels:** WHEN a client joins, the client shall open one peer connection to the host with an unordered `state` channel without retransmits and a reliable, ordered `events` channel.
- **R14 — Late join:** WHEN a player joins a running match, the host shall send that player a full state built as a diff against the map's initial state.
- **R14 — Dynamic state only:** The full state shall carry only dynamic state: players, scores, timers, broken props and statuses.
- **R14 — Chunked:** The host shall split a full state into DataChannel messages under 1,200 bytes each.
- **R29 — Map identity:** WHEN the room creator sets up a room, the `rooms` Function shall record the map's version and content hash in the room record.
- **R30 — Map mismatch at join:** IF a joining client's map version or content hash differs from the room's, THEN the `rooms` Function shall refuse the join with a message that names the map version the room uses.
- **R30 — Map check at handshake:** IF a client's handshake carries a map version or content hash that differs from the host's, THEN the host shall refuse that client with the same message.
- **R4 — TURN relay:** IF a client cannot reach the host directly, THEN the client shall connect through TURN credentials minted by the `turn` Function.
- **R4 — Secret kept:** The `turn` Function shall keep the TURN API secret out of the client bundle.
- **R6 — Preview isolation:** The Functions shall prefix every Blobs key with the deploy context.
- **R18 — Request caps:** IF a request exceeds its per-player or per-IP cap, THEN the Function shall refuse it with `{ error: { code, message } }`.
- **R18 — Validation:** IF a request fails its zod schema, THEN the Function shall refuse it with `{ error: { code, message } }`.

## Invariants & Boundaries

- Binding constraints: `C2` (no paid game server), `C8` (zod, strong consistency, per-deploy-context prefix), `C9` (one story per pull request)
- Must not change: the protocol and simulation from story 1; a message change bumps the protocol version.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R10 | Create a room; create again with a forced code collision | New 6-character code; the collision retries with a new code | Netlify CLI test |
| R11, R9 | Second browser joins by code | Peer connection open with `state` and `events` channels | Playwright, two pages |
| R1, R14 | Host plays, some props broken; a third page joins mid-match | Late joiner gets only the diff from the map's initial state, every message under 1,200 bytes, and sees the same broken props and scores | Playwright, three pages |
| R29, R30 | A client joins with a different map version or content hash | Join refused with a message naming the room's map version; the client never enters the match | Netlify CLI test and Playwright |
| R4 | Client forced to relay-only ICE | Connects and plays through TURN | Playwright with relay-only ICE |
| R6 | Function call on a deploy preview | Blobs keys carry the preview prefix | Netlify CLI test |
| R18 | Requests over the cap; a malformed request | Refused with an error code | Negative Netlify CLI tests |

Verify: On a deploy preview, one browser creates a room, a second joins by code, both see each other's capsule move, a third joins late, and a relay-only run connects through TURN.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Networking (Connection setup), Netlify backend (Functions, Blobs data model, Limits and abuse), Deployment
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, section Networking (decided)
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-29, Bert chose on a call that a late joiner gets a diff from the map's initial state instead of the whole state, and that maps are versioned so everyone plays exactly the same version of the same map.
- Decision: 2026-12-29, Bert sets up the Netlify site once there is something minimal to deploy, even just a welcome screen; the web app from story 1 is the first such build.
- Merged from v6 stories 1.4 and 1.5 and the TURN part of 1.8 (archive-v6/epics.md), with Bert's choice of 4 vertical stories on 2026-12-29.
- High risk: beyond the criteria, also connect two browsers on different home networks, not only on one machine.
