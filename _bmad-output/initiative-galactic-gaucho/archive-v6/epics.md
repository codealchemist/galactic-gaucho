# Galactic Gaucho: epics and stories (demo)

BMAD step 4. This document breaks the demo into epics and stories that coding agents can pick up one at a time. It implements the [GDD](gdd.md) and the [game architecture](game-architecture.md), within the [game brief](game-brief.md). Technical background is in the [research](research.md).

Every story follows the architecture's rules for coding agents: one story per pull request, module boundaries respected, gameplay numbers in `balance.json`, no literal user-facing strings, and tests added or updated. Numbers marked as starting values in the GDD stay starting values here.

## How to read this document

- **Story ID:** `<epic>.<story>`, for example `2.4`. Use it in branch names and pull request titles.
- **Depends on:** stories that must be merged first. Stories with no shared dependency can run in parallel.
- **Acceptance criteria:** written as checks a reviewer can run. A story is done when every check passes and its tests are green.
- **Placeholder art:** until epic 6, characters are capsules, props are boxes and the map is a blockout. Gameplay stories never wait for final art.

## Recommended order

1. **Epic 1** first and alone: the network spike decides whether the browser-hosted model holds up. Story 1.6 is the go or no-go gate.
2. **Epic 2** next, on placeholder art.
3. **Epics 4 and 5** in parallel once epic 2's combat stories are in.
4. **Epic 3** after epic 2 (it reuses the controller, weapons and destruction).
5. **Epic 6** throughout: story 6.1 (asset packs and licences) can start at any time; the rest replaces placeholders as each area stabilizes.

| Epic | Stories | Goal |
| --- | --- | --- |
| 1. Network spike and netcode foundation | 8 | Prove browser hosting with 6 players |
| 2. First-person controller and combat | 9 | Both kits playable and synced |
| 3. Story intro (part one) | 6 | The offline tutorial |
| 4. Multiplayer modes | 7 | Complete matches |
| 5. Identity and social | 7 | Get friends together fast |
| 6. Content and presentation | 10 | A demo that looks and sounds finished |

---

## Epic 1: Network spike and netcode foundation

**Goal:** prove that a room creator's browser can host a 6-player match, with Netlify only for signaling, before building the game on top of it.

**Exit criteria:** 1 host and 5 bot clients play a minimal match over real WebRTC through Blobs signaling; the host keeps its tick rate with its tab hidden (or a documented fallback exists); host migration works; bandwidth and connection numbers are measured and written down.

### Story 1.1: Repository and workspace setup

As a developer, I want the repository laid out as the architecture describes, so that every later story lands in the right place.

**Depends on:** none.

**Acceptance criteria**

- npm workspaces with `apps/web`, `packages/sim`, `packages/net`, `packages/shared` and `netlify/functions`, matching the repository layout in the architecture.
- TypeScript strict mode, Vite with `@preact/preset-vite`, Vitest and Playwright installed at the versions pinned in the architecture.
- A lint rule enforces the dependency rule (`sim` imports only `shared` and Rapier; `net` only `shared`; Functions only `shared`); a test import that breaks it fails lint.
- i18next set up with empty `es` and `en` catalogs; a lint rule or test rejects literal user-facing strings in `apps/web/src/ui`.
- `netlify.toml` builds the web app and the Functions; `npm run dev`, `npm test` and `npm run e2e` work from a clean clone.
- A short `README.md` explains setup and the scripts.

### Story 1.2: Minimal simulation world and fixed-step loop

As a developer, I want a framework-free simulation core, so that the host worker, the client and Node tests run the same rules.

**Depends on:** 1.1.

**Acceptance criteria**

- `World` with plain component arrays (transform, velocity, side, health, owner) indexed by entity id, as decided.
- Fixed 60 Hz step with an accumulator; a seeded RNG and tick time; no `Math.random` or `Date.now` in `sim` (enforced by lint).
- Rapier world per `World`; players as kinematic capsules that move on a flat test plane from input commands.
- `balance.json` loaded and versioned; movement speed read from it.
- Vitest: running the same inputs twice from the same seed produces the same state after 600 ticks.

### Story 1.3: Protocol codecs and Transport interface

As a developer, I want every network message defined once with an encoder, a decoder and a test, so that host and clients always agree.

**Depends on:** 1.1.

**Acceptance criteria**

- `Transport` interface in `packages/net` (send unreliable, send reliable, on message, on close).
- Binary `Input` (with the last 3 inputs redundantly) and `Snapshot` codecs using `DataView` and quantized positions and angles; JSON codecs for reliable events, as decided.
- Every message stays under 1,200 bytes; a test fails if a 6-player snapshot exceeds it.
- Snapshot deltas against the client's last acknowledged snapshot; `FullState` chunked under the size limit.
- A protocol version in the handshake; a mismatch is refused with a "please reload" event.
- A network simulator `Transport` wrapper adding latency, jitter and loss, available in development builds.
- Round-trip tests for every message.

### Story 1.4: Room and signaling Functions

As a player, I want to create a room and let others connect to me through Netlify, so that no game server is needed.

**Depends on:** 1.1.

**Acceptance criteria**

- `rooms` Function: create (6-character code without look-alike characters, written with `onlyIfNew`), join, leave and read, with updates by compare-and-swap (`onlyIfMatch`).
- `signal` Function: post and poll one SDP per key under `signal/<code>/<from>-<to>/<offer|answer>/<seq>`.
- `turn` Function: mints short-lived TURN credentials from environment variables; no secret reaches the client bundle.
- Every input validated with zod schemas from `packages/shared`; errors return `{ error: { code, message } }`.
- Per-player and per-IP request caps in the Functions' code, as decided; a test shows a request over the cap is refused.
- Every Blobs call uses strong consistency and the region; keys get a per-deploy-context prefix so deploy previews never touch production data, as decided.
- Local tests with the Netlify CLI cover create, join, a code collision and signaling.

### Story 1.5: Host worker and WebRTC star

As the room creator, I want my browser to run the match in a Web Worker while others connect to me, so that we can play without a server.

**Depends on:** 1.2, 1.3, 1.4.

**Acceptance criteria**

- The host page starts `host.worker.ts`, which steps the sim at 60 Hz on its own loop; the main thread only relays DataChannel messages to and from the worker.
- Clients connect with non-trickle ICE through the `signal` Function (candidate gathering capped at about 2 s, polling every 0.5 to 1 s) using public STUN and the minted TURN credentials.
- Each client gets two DataChannels: `state` (`ordered: false`, `maxRetransmits: 0`) and `events` (reliable, ordered).
- Clients send inputs at 60 Hz and receive snapshots at 30 Hz; the local capsule is predicted and reconciled; remote capsules are interpolated about 100 ms behind.
- Late joiners receive a `FullState` and appear in play.
- The host also plays, rendering its own view from the worker's state.

### Story 1.6: Six-player bot test, hidden host tab and spike report

As Bert, I want measured proof that a browser host holds 6 players, including with its tab hidden, so that we know whether to keep this model.

**Depends on:** 1.5.

**Acceptance criteria**

- A Playwright test opens 1 host page and 5 bot pages (bots send scripted inputs) in Chrome, and repeats in Firefox; the match runs for 5 minutes.
- The test measures host worker tick time, snapshot rate, snapshot size, round-trip time, bandwidth per client and host uplink.
- The same test runs with the host tab hidden (and the window minimized where the browser allows it) and reports whether the snapshot rate stays at 30 Hz.
- Runs with the network simulator at 100 ms latency and 2% loss show reconciliation keeping the local player stable.
- Results go in `docs/network-spike.md` with a clear go or no-go and, if the hidden tab throttles, the fallback chosen (for example an audio keep-alive or a "keep this tab open" rule), for Bert to approve.

### Story 1.7: Host migration

As a player, I want the match to continue when the host leaves, so that one dropped player doesn't end the game for everyone.

**Depends on:** 1.5.

**Acceptance criteria**

- The host names a backup (lowest round-trip time) and records it in the room record.
- The host sends the backup a `FullState` every 2 s plus every reliable event since.
- When the host's channels close or stay silent for 3 s, the backup starts its own worker from that state, clients re-signal to it through Blobs, and play resumes with at most 2 s lost.
- If the backup is also gone, the match ends and players return to the lobby with a message.
- A Playwright test closes the host page mid-match and checks that the remaining pages keep playing.

### Story 1.8: TURN fallback and debug overlay

As a developer, I want to see link quality and know TURN works, so that players behind strict networks can still join.

**Depends on:** 1.5.

**Acceptance criteria**

- An F3 overlay shows FPS, round-trip time, packet loss, snapshot size, host tick time and whether the link uses TURN.
- A test forces relay-only ICE and checks that a client connects and plays through TURN.
- The spike report records the share of test connections that needed TURN and the Cloudflare TURN free-tier usage per match.

---

## Epic 2: First-person controller and combat

**Goal:** both sides' full kits, playable and synced across the network, on placeholder art.

**Exit criteria:** a 6-player match on a blockout map where gauchos and aliens can move, fight, break props, die and respawn, with lag-compensated hits.

### Story 2.1: First-person controller

As a player, I want responsive first-person movement, so that the game feels fast.

**Depends on:** 1.5.

**Acceptance criteria**

- Run, sprint (Shift), jump (Space) and slide (Ctrl while sprinting) on the kinematic capsule; no wall running; speeds from `balance.json`, same base speed for both sides.
- Pointer lock mouse look with a sensitivity setting; no aim assist.
- An input map with every key from the GDD's controls table, rebindable and saved in local storage.
- A first-person view model (placeholder hands and weapon) drawn in its own pass with its own camera, never clipping into walls.
- Movement is predicted locally and stays smooth under the network simulator at 100 ms latency.

### Story 2.2: Health, damage, death, respawn and lag-compensated hits

As a player, I want hits to land where I aimed on my screen, so that fights feel fair.

**Depends on:** 2.1.

**Acceptance criteria**

- Health from `balance.json` (gauchos 125, aliens 100); death, a kill event and a 5 s respawn at the side's spawn (mode rules for 3 s come in epic 4).
- The host keeps 1 s of capsule history and rewinds targets to the shooter's render time, capped at 250 ms, for ray casts and sweeps.
- 2 s of spawn protection that ends when the player shoots.
- Kill, damage and status events reach every client; the HUD shows a placeholder health bar and a hit marker.
- Vitest covers the rewind (a shot at a moving target hits at the shooter's view time and misses beyond the cap).

### Story 2.3: Double-barrel shotgun

As a gaucho, I want a shotgun that is deadly up close and weak at range, so that I win fights once I close the gap.

**Depends on:** 2.2.

**Acceptance criteria**

- Left click fires one barrel, right click fires both; 2 shells, then a 2 s reload (R).
- 8 pellets × 12 damage per barrel up to 8 m, falling to 25% at 15 m (starting values from `balance.json`).
- Pellets are instant rays in a fixed cone from a spread seed sent with the fire input, so host and clients draw the same pattern.
- Vitest checks damage at 5 m, 10 m and 20 m.

### Story 2.4: Facón

As a gaucho, I want a knife that finishes immobilized or unaware aliens, so that the bolas combo pays off.

**Depends on:** 2.2.

**Acceptance criteria**

- F stabs with 1.8 m reach, one stab every 0.6 s, 60 damage (two stabs kill an alien).
- One stab kills an entangled alien or an alien hit from behind.
- The stab is a host-side arc sweep with lag compensation.
- Vitest covers front, back and entangled hits.

### Story 2.5: Boleadoras and immobilization

As a gaucho, I want to tie up an alien from beyond shotgun range, so that I can close in safely.

**Depends on:** 2.2.

**Acceptance criteria**

- Q throws the bolas in an arc as a visible projectile, effective to about 20 m, with a 10 s cooldown and one carried.
- A hit immobilizes the target for 3 s: no moving, shooting or dashing; the status is host-decided and sent as an event plus a snapshot flag.
- A whirl cue before release and a wrap cue on hit (placeholder sounds).
- A sim test shows a gaucho at sprint speed can reach shotgun range from 20 m within the 3 s window.

### Story 2.6: Energy pistol

As an alien, I want a fast ranged weapon that overheats, so that I control distance but can't fire forever.

**Depends on:** 2.2.

**Acceptance criteria**

- Visible bolts at about 60 m/s, effective to about 30 m, 22 damage each, up to 4 shots/s.
- Each shot adds 12% heat; at 100% the pistol locks for 1.5 s; it cools 40% per second; the HUD shows heat and an overheat warning.
- Right click aims: slightly narrower spread and a small zoom.
- Bolts are swept-sphere projectiles with lag compensation; numbers from `balance.json`.

### Story 2.7: Alien dodge dash

As an alien, I want a short dash, so that I can dodge bolas and break a gaucho's approach.

**Depends on:** 2.5.

**Acceptance criteria**

- Q dashes about 5 m in 0.25 s in the movement direction, with a 6 s cooldown (starting values from `balance.json`).
- The dash can dodge a bola in flight and can't be used while immobilized.
- The HUD shows the cooldown.

### Story 2.8: Breakable props

As a player, I want fences, crates, light walls and branches to break, so that destruction changes the fight.

**Depends on:** 2.2.

**Acceptance criteria**

- A first version of `tools/asset-pipeline` pre-fractures placeholder props with three-pinata at build time.
- Props have hit points; at zero the host emits `PropBroken {propId, impulseSeed}`; every client swaps in the fragments and simulates them as local cosmetic debris.
- A break removes the prop's collider and sight blocker identically on host and clients.
- Structures and trees never break.
- Breaking 20 props at once keeps 60 FPS on the reference laptop.

### Story 2.9: Blockout combat map and combat playtest build

As Bert, I want a playable combat build on a blockout map, so that we can feel and tune both sides before modes and art.

**Depends on:** 2.3, 2.4, 2.5, 2.6, 2.7, 2.8.

**Acceptance criteria**

- A blockout of the team map (about 80 × 80 m, three routes, rancho in the centre, dense trees on one flank, a clearing on the other, spawns out of sight) with breakable props on the routes.
- A deploy preview where up to 6 players join by room code (no lobby yet) and fight with free respawn.
- A scoreboard on Tab with kills and deaths per player.
- A short playtest checklist in `docs/playtests/combat-1.md` for Bert to record impressions and tuning changes.

---

## Epic 3: Story intro (part one)

**Goal:** the offline 5 to 8 minute intro that teaches every control without instruction screens.

**Exit criteria:** a new player finishes beats 1 to 9 in 5 to 8 minutes, using every control at least once.

### Story 3.1: Intro controller, checkpoints, prompts and subtitles

As a player, I want the intro to guide me with short prompts and subtitles, so that I learn by playing.

**Depends on:** 2.1.

**Acceptance criteria**

- `IntroController` in `sim` runs scripted beats offline on the main thread (no host worker, no network).
- Checkpoints at beats 4, 6 and 8 (starting values); death returns the player to the last checkpoint.
- Short on-screen prompts and subtitles from i18n keys, in Spanish and English; no voice lines.
- Interact and pick up (E), available only in the intro.
- A debug option jumps to any beat.

### Story 3.2: Beats 1 to 3: asado, mate, the son is gone

As a player, I want a calm opening with Wanchope and Lorenzo, so that the story lands before the action starts.

**Depends on:** 3.1.

**Acceptance criteria**

- Beat 1: Wanchope and Lorenzo by the fire with light banter in subtitles; teaches look and move.
- Beat 2: walk to the house for the mate and kettle; teaches interact.
- Beat 3: back at the fire, Lorenzo is gone; footprints, noises and lights at the forest edge; teaches sprint.
- Lengths about 45 s, 30 s and 45 s (starting values).

### Story 3.3: Beat 4: into the forest

As a player, I want to push through the forest, so that I learn jump, slide and breaking light cover.

**Depends on:** 3.1, 2.8.

**Acceptance criteria**

- A scream like Lorenzo's draws the player into the trees.
- Fences and branches block the path; the player must jump, slide and break light cover to go on.
- Checkpoint at the start of the beat.

### Story 3.4: Alien explorer AI

As a player, I want aliens that behave like scouts, so that intro fights feel alive.

**Depends on:** 2.6.

**Acceptance criteria**

- Explorers patrol, investigate noises, shoot from cover, strafe and retreat when hurt, using the energy pistol rules.
- AI runs in `sim` with the seeded RNG, so a fight replays the same from the same seed.
- A scripted variant for the first fight hides behind trees, then stays in bola range long enough to teach the combo.

### Story 3.5: Beats 5 to 7: ambush, first fight, the alien pistol

As a player, I want my first fight to teach the bolas and facón combo, then hand me the alien's weapon.

**Depends on:** 3.3, 3.4, 2.4, 2.5.

**Acceptance criteria**

- Beat 5: shots from behind the trees; prompt to take cover.
- Beat 6: the scripted explorer; prompts for boleadoras (Q) and facón (F); checkpoint at the start.
- Beat 7: Wanchope picks up the energy pistol (E); prompts to fire and manage heat.
- The gaucho carries only boleadoras and facón before beat 7, and no shotgun in the intro, as decided.

### Story 3.6: Beats 8 and 9: pressure and the hook

As a player, I want a final fight that mixes every tool and an ending that makes me want part two.

**Depends on:** 3.5.

**Acceptance criteria**

- Beat 8: two explorers in a wider clearing; the player can mix pistol, bolas and facón; checkpoint at the start.
- Beat 9: lights rise beyond the trees and Wanchope keeps searching; an end card for part one, then back to the menu.
- Intro completion is saved locally and in the profile when logged in.
- A full run takes 5 to 8 minutes for a first-time player (checked in a playtest).

---

## Epic 4: Multiplayer modes

**Goal:** complete matches from lobby to results, in Team Deathmatch and Truco mode.

**Exit criteria:** groups of 2 to 6 can play both modes to the end, including uneven teams, late joins and Truco duels with spectating.

### Story 4.1: Room lobby

As the room creator, I want to set up the match and see everyone pick a side, so that we start when ready.

**Depends on:** 1.5, 2.9.

**Acceptance criteria**

- The creator picks the mode (Team Deathmatch or Truco), the score target (15, or a custom value up to 60, for Team Deathmatch; 30 for Truco) and whether Truco's duel phase is on.
- Players see each other, pick gauchos or aliens freely, 1 to 3 per side in any split, and can switch until the start.
- The creator starts the match; sides lock when it starts.
- Lobby state lives in the room record and syncs through the `events` channel.

### Story 4.2: Team Deathmatch

As a player, I want a points race between teams, so that matches have a clear goal.

**Depends on:** 4.1.

**Acceptance criteria**

- `ModeController` for Team Deathmatch: 1 point per kill; the first team to the target wins.
- Respawn 5 s, or 3 s for the smaller team; 2 s spawn protection.
- A team with no players left loses.
- The HUD shows team scores and the target.
- A headless sim test plays a bot match to the end.

### Story 4.3: Joining and leaving during a match

As a player, I want to join a running match and have leavers handled cleanly, so that games don't break when people come and go.

**Depends on:** 4.2, 1.7.

**Acceptance criteria**

- In Team Deathmatch and Truco phase 1, a joiner lands on the smaller team.
- In Truco phase 2, a joiner spectates until the next team round.
- Leavers leave uneven teams; a leaving host triggers host migration.
- Room capacity (6, and 3 per side) is enforced by the `rooms` Function and the host.

### Story 4.4: Truco mode: phase 1 and team rounds

As a player, I want Truco's two phases, so that a match turns into rounds after the first 15 points.

**Depends on:** 4.2.

**Acceptance criteria**

- Phase 1 plays as Team Deathmatch to 15.
- With the duel phase off, the match continues as Team Deathmatch to 30.
- With it on, phase 2 alternates team rounds and duel rounds; a team round is elimination with no respawn, worth 2 points to the winning team; no time limit, as decided.
- The first team to 30 wins; a team with no players left loses.

### Story 4.5: Truco duel rounds

As a player, I want simultaneous 1v1 duels across teams, so that each player gets a personal showdown.

**Depends on:** 4.4.

**Acceptance criteria**

- The host creates one small duel `World` per pairing and steps them all in the same worker tick (blockout arena of about 30 × 30 m until epic 6).
- Players are paired across teams; with odd or uneven teams the sit-out rotates and nobody sits out twice in a row.
- Each duel won scores 1 point; the next team round starts when all duels end; no time limit, as decided.
- Each client receives snapshots only for its own world.
- Host worker tick stays under 4 ms with 6 players and 3 duel worlds.

### Story 4.6: Spectating duels

As a player who finished a duel, I want to watch the others, so that I stay part of the round.

**Depends on:** 4.5.

**Acceptance criteria**

- Finished duelists and players who sat out can pick any ongoing duel and switch between them.
- The spectator receives that world's snapshots and sees both duelists' health.
- When all duels end, everyone returns to the team map for the next round.

### Story 4.7: Results screen and scoreboard

As a player, I want to see how the match went and jump into the next one, so that the group keeps playing.

**Depends on:** 4.2.

**Acceptance criteria**

- The results screen shows the winning team, scores, and kills and deaths per player.
- Buttons: rematch (same room and sides), back to lobby, and add friend next to each player (wired to the friends feature in 5.5).
- Players appear with their customized characters once epic 6 delivers them (placeholders until then).

---

## Epic 5: Identity and social

**Goal:** names, saved characters, room links and codes, accounts and friends, so a group gets together in under 60 seconds.

**Exit criteria:** a player opens a shared link and is in the lobby with a saved name and character; logged-in players can add friends, see them online and join their room.

### Story 5.1: Guest session and player name

As a new player, I want to pick a name and play right away, so that I don't need an account to start.

**Depends on:** 1.4.

**Acceptance criteria**

- `session` Function issues a random player id and a token signed with a secret from an environment variable.
- First launch asks for a name: 3 to 16 characters (letters including ñ and accents, digits, spaces, `_` and `-`), checked against a Spanish and English blocklist in the `profile` Function.
- The player appears as name plus a short tag, such as `Bert#4XK9`.
- The name and id persist across visits on the same browser.

### Story 5.2: Two saved characters

As a player, I want to customize one gaucho and one alien, so that I play as my own character on either side.

**Depends on:** 5.1.

**Acceptance criteria**

- A customization screen with 4 slots per side, 3 options each, and colours from an 8-colour palette (gaucho: hat or beret, neckerchief, poncho, boots; alien: head or crest, eyes, armour, energy colour).
- Both loadouts save through the `profile` Function and load on any later visit.
- The game uses the loadout for the side the player picks; loadouts are sent on join over the `events` channel.
- Customization is cosmetic only and never changes hitboxes.
- Uses placeholder parts until story 6.3 delivers the real ones.

### Story 5.3: Room codes and links

As a player, I want to share a link or a code, so that friends land in my room in one step.

**Depends on:** 4.1.

**Acceptance criteria**

- Each room shows its 6-character code and a link such as `/r/K7QF3M`, with a copy button.
- Opening the link goes straight to the lobby (asking for a name first if needed); a code field on the main menu does the same.
- Rooms are private by default; there is no public room list.
- A full or finished room shows a clear message.
- Code guessing is limited by the request caps from story 1.4.

### Story 5.4: Google or GitHub login

As a player, I want to log in with Google or GitHub, so that my id, characters and friends follow me across devices.

**Depends on:** 5.1.

**Acceptance criteria**

- Netlify Identity login with Google and GitHub through `@netlify/identity`.
- On first login, the guest id and its profile carry over to the account.
- Functions verify Identity users with `getUser()`.
- "Delete my account" removes the profile, friend edges, presence and pending requests.
- No email or personal data leaves the Functions.

### Story 5.5: Friends

As a logged-in player, I want to add friends, so that I can find the same people again.

**Depends on:** 5.4.

**Acceptance criteria**

- `friends` Function: send a request by friend code, invite link or the results screen's button; accept, decline, remove and block.
- Requests need both sides to accept; blocked players can't send requests.
- A friends screen lists friends, pending requests and blocked players.
- Friends features require login, as decided; guests see a prompt to log in.

### Story 5.6: Presence and invites

As a logged-in player, I want to see which friends are online and join or invite them, so that getting a group together takes seconds.

**Depends on:** 5.5.

**Acceptance criteria**

- `presence` Function: a heartbeat every 30 to 60 s; friends show as online, in a match, or offline after 90 s.
- A "Join" button opens a friend's current room when it is joinable.
- Invites to a room arrive within about 10 s while in menus and expire after 10 minutes.
- The scheduled `cleanup` Function removes stale rooms, signals, presence and invites.

### Story 5.7: Quick phrases

As a player, I want a few quick phrases, so that I can talk to my team without free-text chat.

**Depends on:** 4.2.

**Acceptance criteria**

- A small wheel or key set with a few phrases, such as "¡Vamos!", "Cubrime" and "Gracias", each with Spanish and English text.
- Phrases go over the `events` channel with a per-player rate limit on the host.
- No free-text chat, as decided.

---

## Epic 6: Content and presentation

**Goal:** a demo that looks and sounds finished, in Spanish and English, within the performance budgets.

**Exit criteria:** every placeholder is replaced; the demo meets the frame rate, download and load-time budgets; every asset has a licence entry.

### Story 6.1: Asset packs and licence review

As Bert, I want a short list of free-license packs with checked licences, so that the demo's art and audio are safe to use and look consistent.

**Depends on:** none.

**Acceptance criteria**

- A list in `docs/assets.md` of candidate packs for characters, nature, props, weapons, UI, music and sound effects, each with its licence and whether it allows commercial use and modification.
- Only packs that allow both are proposed; Bert approves the list before anything is imported.
- A palette and restyling plan so packs look like one game.

### Story 6.2: Asset pipeline and manifest

As a developer, I want a pipeline that turns source assets into compressed game assets with licences tracked, so that builds stay small and legal.

**Depends on:** 2.8, 6.1.

**Acceptance criteria**

- `tools/asset-pipeline` converts sources in `assets-src/` to `.glb` with meshopt compression and KTX2 textures.
- It generates `assets/manifest.json` with size and licence per asset; the build fails if an asset has no licence entry.
- The menu bundle loads first; maps and characters stream after.

### Story 6.3: Characters and animations

As a player, I want gauchos and aliens that look the part and show my customization, so that sides read at a glance.

**Depends on:** 6.2, 5.2.

**Acceptance criteria**

- One rigged `.glb` per side with the base body and all 24 customization parts on a shared skeleton; parts shown or hidden, colours from the palette.
- Animations per side: idle, run, jump, slide, fire, reload or vent, melee or throw, hit and death.
- Lorenzo and intro character props.
- Gauchos in warm earth tones, aliens in cool colours with emissive parts.

### Story 6.4: Team map: the forest and the rancho

As a player, I want a finished team map, so that matches look like the game.

**Depends on:** 6.2, 2.9.

**Acceptance criteria**

- The blockout from story 2.9 dressed in stylized low poly with fog and night lighting (warm firelight at the rancho, cold light at the alien spawn).
- Silhouettes readable at 30 m.
- Instanced trees with LOD; under about 300 draw calls.
- Gameplay layout unchanged unless a playtest asked for it.

### Story 6.5: Duel arena: the clearing

As a player, I want a finished duel arena, so that Truco duels look as good as team rounds.

**Depends on:** 6.2, 4.5.

**Acceptance criteria**

- A mirrored clearing of about 30 × 30 m with a few trees, a fence line and a fallen log.
- The same art direction and lighting rules as the team map.

### Story 6.6: Intro level

As a player, I want the rancho, the forest path and the clearings to look finished, so that the story feels real.

**Depends on:** 6.2, 3.6.

**Acceptance criteria**

- The asado patio, the house, the forest path, the first clearing and the wider clearing, in a linear path of about 250 m.
- Story props: the fire, the mate and kettle, footprints, landing lights.

### Story 6.7: First-person weapons and effects

As a player, I want weapons and hits that look and feel strong, so that combat is satisfying.

**Depends on:** 6.2, 2.3, 2.4, 2.5, 2.6.

**Acceptance criteria**

- First-person models for the facón, boleadoras, shotgun and energy pistol, with fire, reload, vent, stab and throw animations.
- Effects: muzzle flash and pellets, visible bolts, bola wrap, heat glow, break debris.

### Story 6.8: Audio

As a player, I want music and sounds that carry the criollo tone and tell me what's happening, so that I can play by ear too.

**Depends on:** 6.1, 2.9.

**Acceptance criteria**

- A Web Audio mixer with music, effects and UI buses, and volume settings.
- Folk-inspired music for menus and gauchos, synth textures for aliens and tension; music for menu, intro and matches.
- About 30 effects, including the bola whirl and wrap, both shotgun barrels and the reload, pistol charge, heat warning and overheat, breaking wood and wire, spawn and kill confirmations; shots, bolas and breaks are positional.

### Story 6.9: Menus, HUD and settings

As a player, I want clear, bold menus and a readable HUD, so that I always know what's going on.

**Depends on:** 4.7, 5.3.

**Acceptance criteria**

- Styled Preact screens: main menu, name entry, customization, lobby, friends, results and settings.
- Settings: language, mouse sensitivity, key bindings, volume, graphics quality and the WebGPU flag.
- HUD: health, ammo or heat, cooldowns, team scores, kill feed and hit markers.
- The UI style follows the GDD (bold, readable, bilingual, with a criollo touch); the exact style is still open in the GDD and needs Bert's choice before this story starts.

### Story 6.10: Language and performance pass

As Bert, I want the demo checked in both languages and against the budgets, so that it is ready to show.

**Depends on:** 6.3 to 6.9.

**Acceptance criteria**

- Every string reviewed in Spanish and English; no missing keys in either catalog.
- 60 FPS at 1080p on the reference mid-range laptop and never below 30 FPS in a 6-player match.
- Download under about 30 MB and menu ready in about 15 s on a typical home connection.
- Link to match under 60 s for a group of 6.
- Results recorded in `docs/performance.md`.

---

## Requirements coverage

| GDD or architecture requirement | Stories |
| --- | --- |
| Browser host in a Web Worker, WebRTC star, Blobs signaling | 1.4, 1.5 |
| Hidden host tab risk | 1.6 |
| Host migration | 1.7, 4.3 |
| TURN fallback | 1.4, 1.8 |
| Movement and controls, rebindable keys | 2.1, 6.9 |
| Facón, boleadoras, shotgun, energy pistol, dash | 2.3 to 2.7 |
| Lag compensation and spawn protection | 2.2 |
| Destruction | 2.8, 6.2 |
| Story intro beats 1 to 9, checkpoints, subtitles | 3.1 to 3.6 |
| Team Deathmatch, Truco, duels, spectating | 4.2, 4.4 to 4.6 |
| Uneven teams, join and leave rules | 4.1, 4.3 |
| Names, tags, two saved characters | 5.1, 5.2 |
| Room codes and links, private rooms | 5.3 |
| Google or GitHub login, account deletion | 5.4 |
| Friends, presence, invites | 5.5, 5.6 |
| Quick phrases instead of chat | 5.7 |
| Free-license assets with licence tracking | 6.1, 6.2 |
| Spanish and English everywhere | 1.1, 3.1, 6.10 |
| Performance budgets | 2.8, 4.5, 6.4, 6.10 |
| Deploy previews isolated from production data | 1.4 |
