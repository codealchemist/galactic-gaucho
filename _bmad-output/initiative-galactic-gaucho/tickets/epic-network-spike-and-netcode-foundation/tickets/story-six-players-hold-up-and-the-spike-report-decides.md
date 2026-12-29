---
id: 6
type: story
title: "Six players hold up, including with the host tab hidden, and the spike report decides go or no-go"
parent: epic-network-spike-and-netcode-foundation
covers: [R2, R8, R13, R15, R21, R22]
okrs: []
invariants: [C9]
context:
  - _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md
  - _bmad-output/initiative-galactic-gaucho/gdd/gdd.md
after: [5]
refined: true
hitl: true
risk: high
---

# Six players hold up, including with the host tab hidden, and the spike report decides go or no-go

## Description

This story decides whether the browser-hosted model holds, before any game is built on it.

- **Bot test:** a Playwright run with 1 host page and 5 bot pages sending scripted inputs, for 5 minutes, in Chrome and in Firefox, with the host tab visible and then hidden.
- **Hidden host tab:** the host simulation runs in a Web Worker (story 5); this test measures whether the worker keeps its 60 Hz tick and the 30 Hz snapshots while the host tab is hidden. Browsers slow timers in hidden tabs to about once a second and stop requestAnimationFrame there, while DataChannel messages keep flowing.
- **Measurements:** host tick time, snapshot rate and size, round-trip time, bandwidth per client, host uplink and the share of connections through TURN, shown live in an F3 overlay and written to the report.
- **Decision:** `docs/network-spike.md` states go or no-go, says whether the worker keeps up with the host tab hidden, and, when it doesn't, recommends the background handover from story 7 as the fallback.
- **Person's step:** Bert reads the report and approves the go, no-go or fallback.

## Requirements

- **R8 — Bot test:** WHEN the spike test runs 1 host and 5 bot pages for 5 minutes in Chrome and in Firefox, the test shall record host tick time, snapshot rate, snapshot size, round-trip time, bandwidth per client, host uplink and the share of connections through TURN.
- **R22 — Worker tick while hidden:** WHILE the host tab is hidden, the host worker shall keep its fixed 60 Hz simulation tick.
- **R2 — Hidden host tab:** WHILE the host tab is hidden, the host shall keep sending snapshots 30 times per second.
- **R22 — Worker verdict:** The spike report shall state whether the host worker kept its 60 Hz tick with the host tab hidden, for each browser tested.
- **R15 — Fallback:** IF the snapshot rate falls below 30 per second with the host tab hidden, THEN the spike report shall recommend the background handover from story 7 as the fallback for Bert to approve.
- **R13 — Stable under loss:** WHILE the network simulator adds 100 ms latency and 2% loss, the client shall keep its predicted player within one tick of the host.
- **R21 — Link overlay:** WHEN a player presses F3, the client shall show FPS, round-trip time, packet loss, snapshot size, host tick time and whether the link uses TURN.
- **R8 — Verdict:** The spike report shall state go or no-go for the browser-hosted model.

## Invariants & Boundaries

- Binding constraints: `C9` (one story per pull request)
- Must not change: the protocol and host from stories 1 and 5, except fixes the measurements prove necessary.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| R8 | 1 host and 5 bots, 5 minutes, Chrome then Firefox | Every measurement recorded in `docs/network-spike.md` | Playwright spike run |
| R22, R2, R15 | Same run with the host tab hidden | Worker tick at 60 Hz and 30 snapshots per second, or the report says it isn't and recommends the background handover | Playwright spike run, hidden tab |
| R13 | Network simulator at 100 ms and 2% loss | Predicted player within one tick of the host | Playwright with the network simulator |
| R21 | Press F3 during a match | Overlay shows all six values | Manual check in the browser |
| R8 | Finished report | A go or no-go line | Bert reads `docs/network-spike.md` |

Verify: The spike test runs 1 host and 5 bots for 5 minutes in Chrome and in Firefox, visible and hidden, and writes every measurement, whether the worker kept its tick with the tab hidden, and a go or no-go line to docs/network-spike.md.

## References

- parent — _bmad-output/initiative-galactic-gaucho/tickets/epic-network-spike-and-netcode-foundation/epic-network-spike-and-netcode-foundation.md, section Requirements
- architecture — _bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md, sections Testing, Debug tools, Performance budgets
- research — _bmad-output/initiative-galactic-gaucho/research/research.md, on the hidden host tab risk
- gdd — _bmad-output/initiative-galactic-gaucho/gdd/gdd.md, section Performance requirements
- v6 — _bmad-output/initiative-galactic-gaucho/archive-v6/epics.md, Epic 1

## Notes

- Decision: 2026-12-29, Bert chose on a call that this story measures whether the host's Web Worker keeps its tick rate with the host tab hidden; host migration on background is story 7's fallback.
- Merged from v6 story 1.6 and the overlay and TURN-share parts of 1.8 (archive-v6/epics.md), with Bert's choice of 4 vertical stories on 2026-12-29.
- High risk: beyond the criteria, repeat the run on Bert's own Mac over home Wi-Fi with the host window minimized.
