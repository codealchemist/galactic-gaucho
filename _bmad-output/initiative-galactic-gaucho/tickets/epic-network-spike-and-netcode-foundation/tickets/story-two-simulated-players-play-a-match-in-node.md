---
id: 1
type: story
title: "Two simulated players play a match in Node through the shared simulation and protocol"
parent: epic-network-spike-and-netcode-foundation
covers: [R5, R7, R12, R13, R19, R20]
okrs: []
invariants: [C4, C5, C7, C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: []
refined: false
hitl: false
risk: medium
---

# Two simulated players play a match in Node through the shared simulation and protocol

## Description

The game's foundation runs end to end without a browser: a host loop and two clients play a short match in Node, connected through the protocol over a simulated network.

- **Workspace:** the npm workspaces, strict TypeScript, Vite with Preact, Vitest, Playwright and i18next from the architecture's repository layout, runnable from a clean clone.
- **Simulation:** the framework-free `sim` package steps a `World` of plain component arrays at 60 Hz, with Rapier capsules moving on a flat test plane and every number read from `balance.json`.
- **Protocol:** the `Transport` interface, binary input and snapshot codecs, JSON event codecs, snapshot deltas and the network simulator.
- **Proof:** a Node test where clients predict their own player and reconcile with host snapshots under latency and loss.

## Requirements

- **R7 — Fixed step:** The `sim` package shall step a `World` at a fixed 60 Hz in Node.
- **R7 — Determinism:** WHEN the same inputs run twice from the same seed, the `sim` package shall produce the same state after 600 ticks.
- **R7 — No outside imports:** IF code in `sim` imports the DOM, Three.js or network code, THEN lint shall fail.
- **R7 — Seeded time and randomness:** IF code in `sim` calls `Math.random` or `Date.now`, THEN lint shall fail.
- **R12 — Snapshot rate:** WHILE a host simulation runs, the host loop shall send each client one snapshot 30 times per second through the `Transport`.
- **R13 — Reconciliation:** WHEN a snapshot arrives, the client shall rewind its own player to the acknowledged tick and replay its pending inputs.
- **R20 — Message size:** The protocol codecs shall encode every input and a 6-player snapshot in under 1,200 bytes.
- **R20 — Round trip:** The protocol shall decode every encoded message back to an equal value.
- **R19 — Version check:** IF a client handshake carries a different protocol version, THEN the host shall refuse that client with a reload event.
- **R5 — Catalogs:** The web app shall load `es` and `en` i18next catalogs.
- **R5 — Literal strings:** IF a literal user-facing string appears in `apps/web/src/ui`, THEN lint shall fail.

## Invariants & Boundaries

- Binding constraints: `C4` (numbers in `balance.json`), `C5` (`es` and `en` strings), `C7` (package dependency rule), `C9` (one story per pull request)
- Must not change: the repository layout and versions the architecture sets; a needed change goes to the architecture first.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R7 | Same seed and inputs, two runs of 600 ticks | Identical world state | Vitest |
| R7 | A `sim` file importing `three` or calling `Math.random` | Lint error | Negative lint test |
| R12, R13 | Host and two clients over the network simulator, 100 ms latency, 2% loss | 30 snapshots per second; predicted players match the host within one tick | Vitest in Node |
| R20 | Every message type, and a 6-player snapshot | Round trip equal; every message under 1,200 bytes | Vitest round-trip tests |
| R19 | Client handshake with an older protocol version | Refused with a reload event | Negative Vitest |
| R5 | A literal string in a Preact component under `apps/web/src/ui` | Lint error | Negative lint test |

Verify: npm test runs a host and two clients over the network-simulator Transport at 100 ms latency and 2% loss for 600 ticks, and each client's predicted player matches the host within one tick.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Technology decisions, Shared simulation, Networking (Channels and encoding, Message types), Repository layout, Rules for coding agents
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Prerequisite for story 5: this story's web app is the first build that can be deployed; once it is merged, Bert sets up the Netlify site (his decision, 2026-12-29).
- Merged from v6 stories 1.1, 1.2 and 1.3 (archive-v6/epics.md), with Bert's choice of 4 vertical stories on 2026-12-29.
