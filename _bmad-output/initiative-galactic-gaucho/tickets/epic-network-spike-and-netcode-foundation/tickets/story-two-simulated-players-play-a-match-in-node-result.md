---
title: "Two simulated players play a match in Node through the shared simulation and protocol"
ticket: 1
issue: 6
interactive: false
review: "none"
status: blocked
baseline_revision: "2a2512c6565cba2e107c3c23454a723fe7e69f23"
blocked_at: "2026-12-30"
blocked_reason: "The dispatcher must regenerate and approve the npm lockfile with the patched dependency chain before installation."
---

## Dependency checkpoint

The branch contains the requested base. The design, mock, approved asset list and 16 Nature Kit models are present. The dispatcher rejected the proposed lockfile for CVE-2026-145164 and CVE-2026-145165 in domutils 3.2.2 under css-select 5.2.2. This checkout contains neither the rejected lockfile nor installed packages.

The override in `package.json:5` selects css-select 7.0.0 under node-html-parser so the selector can use domutils 4.1.2. Both fixes start at 4.1.0. The direct architecture versions stay unchanged. The dispatcher must regenerate and scan the lockfile. After approval, inspect all resolved copies with `npm ls css-select domutils --all` and check the Vite preset with the production build.

## Verification & AC Proof

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| Dependency review | package.json:5 | npm pkg get overrides | Confirmed both pins in the manifest. Resolution and audit NOT VERIFIED |
| R31 — Design doc | design/DESIGN.md:1 | Read the design and mock | Present |
| R31 — Mock approved | Story Notes | Read the approval decision and docs/assets.md | Mock and asset list approved |
| R7 — One package | package.json:1 | Inspect the manifest and count package files | One private root package without workspaces |
| C9 | Story 1.1 | Inspect staged changes | Only this story |
| R7, C4, C7 | Simulation and isolation checks pending | None | NOT VERIFIED |
| R12, R13, R19, R20 | Host, prediction and protocol pending | None | NOT VERIFIED |
| R5, C5 | Localization and lint pending | None | NOT VERIFIED |
| R31 | Welcome screen, licence checks, preview and deployment pending | None | NOT VERIFIED |

## Review

The requested low review remains pending until implementation. No project test, build or browser scripts exist at this checkpoint.
