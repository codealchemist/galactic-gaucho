---
type: migration
title: "Galactic Gaucho planning: v6 epics.md to the v7 ticket tree"
status: done
created: 2026-12-29
---

# Migration record: v6 to v7

Bert chose on 2026-12-29 to install BMAD 7.3.0 and move the planning to the v7 layout. The planning had been written by hand from the v6-era Game Dev Studio workflows, with no BMAD install and no `_bmad/` config, so `bmad migrate` had no v6 install to read. The migration was done by hand, following the method module's own rules in `.claude/skills/bmod-method/migration-1.toml`.

## Install

- `npx bmad-method@7.3.0 install -m method,bmad-code-org/bmad-module-game-dev-studio/src -t claude-code -y --no-telemetry --copy`, the same command used in horizon-shelter.
- Adds 58 skills under `.claude/skills/` (25 BMAD core and method, 33 Game Dev Studio) and `skills-lock.json`.
- `bmad setup` has not been run, so there is no `_bmad/` config yet (same as horizon-shelter).

## Moves

| v6 location | v7 location |
| --- | --- |
| `docs/bmad/research.md` | `_bmad-output/initiative-galactic-gaucho/research/research.md` |
| `docs/bmad/game-brief.md` | `_bmad-output/initiative-galactic-gaucho/game-brief/game-brief.md` |
| `docs/bmad/gdd.md` | `_bmad-output/initiative-galactic-gaucho/gdd/gdd.md` |
| `docs/bmad/game-architecture.md` | `_bmad-output/initiative-galactic-gaucho/game-architecture/game-architecture.md` |
| `docs/bmad/epics.md` | `_bmad-output/initiative-galactic-gaucho/archive-v6/epics.md` (unchanged) |
| `docs/bmad/README.md` | removed; the initiative file now indexes the documents |

Every move is a `git mv`. Each moved document gained `type`, `title` and `created` frontmatter, and its links to the other documents point at their new folders. The archived `epics.md` is unchanged, so its links still use the old flat names.

## Ticket tree

- `initiative-galactic-gaucho/initiative-galactic-gaucho.md`: outcome, requirements R1 to R23, constraints C1 to C9, done-when checks, boundaries and references. R1 to R20 come from the v6 "Requirements coverage" table; R21 to R23 name the foundations, content and playtest work that table left implicit.
- `initiative-galactic-gaucho/tickets/tickets.toml`: the 6 epics in the v6 recommended order (1, 2, 4, 5, 3, 6), with their v6 numbers as permanent ids and the epic-level waits from the v6 plan.
- `tickets/epic-<slug>/epic-<slug>.md` for each epic, with local requirements that cite the initiative's, and `tickets/epic-<slug>/tickets/tickets.toml` with its stories.
- Epic 1 (network spike) is the refined epic. Epics 2 to 6 carry `refined: false`: their stories are thin entries to refine when each epic starts.
- Every v6 story is an `[[entry]]` with its v6 number as `id`, a `v6_key`, an outcome description, a one-line `verify`, the epic requirements it covers, its v6 dependencies as `after`, and its full v6 story line and acceptance criteria kept in the description. `refine = true` on every entry, so no Refined Story file was written yet.
- Story 6.9 carries `unknown` for the UI style, which blocks it until Bert chooses.

## Checklist

| Check | Result |
| --- | --- |
| Story count: v6 epics.md 47, ticket tree 47 (8, 9, 6, 7, 7, 10) | Pass |
| Every v6 "Depends on" kept as `after`, including cross-epic ones and the 6.3 to 6.9 range | Pass |
| Every v6 acceptance criterion kept in its entry | Pass |
| `tickets.py status` reads the tree with no problems, no unpinned `after` and no order conflict | Pass |
| `tickets.py status` lists 16 `undeclared_after` items: stories that wait on a story in an epic their own epic doesn't wait on (4.1, 4.3, 5.3, 5.7, and most of epic 6) | Kept on purpose: declaring those epics would hold whole epics back (for example story 6.1, which can start at any time) and lose the parallel work the v6 plan allows |
| Moved documents' links resolve | Pass |

## Left in place and not done

- No `_bmad/` config: `bmad setup` asks for name, language and output folder and records the active initiative (`active_initiative = "initiative-galactic-gaucho"` under `[core]`), so it is left for Bert to run once in Claude Code.
- No Refined Story files (`story-<slug>.md`) for epic 1: Sofia (`bmad-agent-po`) writes them at epic inception and Bert approves their criteria.
- No OKR table: the GDD's success metrics are written as done-when checks; Sofia can turn them into `OKR-N` rows if wanted.
- Game Dev Studio's own skills (`gds-create-story`, `gds-sprint-planning`, `gds-dev-story`) still read a v6 `epics.md` and `sprint-status.yaml`. The v7 upgrade guide says to stay on v6 for Game Dev Studio until its v7 module ships; with this tree, story planning and building go through Sofia and Amelia (`bmad-agent-dev`), and the game-specific skills (GDD, architecture, playtest plans, performance tests) still work.
- No backup folder: the v6 state stays in git history (commit 67b43c0).

## Next

1. Run `bmad setup` in Claude Code to create `_bmad/` and set the active initiative.
2. Ask Sofia to start epic 1: refine its 8 stories into Refined Stories for Bert's approval.
3. Build with Amelia, one story per pull request.
