---
type: gdd
title: "Galactic Gaucho: game design document (demo)"
created: 2026-12-27
---

# Galactic Gaucho: game design document (demo)

Dec 27, 2026 · @Bert

This GDD follows the BMAD Method game module’s GDD workflow (sections from the create-gdd workflow plus the shooter game-type sections: weapon systems, aiming and accuracy, enemy AI patterns, level and arena design, multiplayer considerations). It builds on [Galactic Gaucho: game brief](../game-brief/game-brief.md), whose 15 answered questions it treats as decided, and on [the technical research](../research/research.md). Numbers marked **starting value** are first-pass tuning for playtests; items marked **\[OPEN\]** still need Bert’s decision.

## Goals and background context

**Core concept:** an original first-person browser shooter where an Argentine gaucho, armed with boleadoras, a facón and a double-barrel shotgun, fights alien explorers who abducted his son. The demo has a short story intro and an asymmetric gauchos-versus-aliens multiplayer for 2 to 6 players, played browser to browser with no game server.

**Platform:** desktop web browsers (Chrome, Edge, Firefox, Safari) with keyboard and mouse. Deployed on Netlify.

**Target audience:** players aged 13 and up, groups of friends who want quick matches from a shared link; the demo ships in Spanish and English together.

**Goals for the demo**

- A shared link gets a group of friends into the same match in under 60 seconds.
- The two sides feel different and fair: gaucho close-range control against alien ranged firepower.
- The intro teaches every control and leaves players wanting part two.
- Prove the browser-hosted network model (host in a player’s browser, Netlify only for signaling and social features) with up to 6 players.

**Context:** inspired by the feel of VOID/BREAKER (fast movement, destruction as a combat tool) without using its name, story, setting, characters, art or levels. Built by Bert with coding agents coordinated through GitHub issues with BranchValet, on Vite + TypeScript + Three.js.

## Core gameplay

### Game pillars

1. **Gaucho grit versus alien tech:** close-range tools and crowd control against ranged energy weapons.
2. **Break it to win:** fences, crates, light walls and branches break and change the fight.
3. **Play with friends in one click:** links, codes and friends get the group together fast.
4. **Criollo identity with humour:** the countryside, the asado and folklore set the tone.

### Core gameplay loops

**Gaucho combat loop:** take cover among trees or rancho walls → throw the boleadoras at an alien from mid range → close in during the 3 s immobilization → finish with the shotgun or the facón → reload and find the next target.

**Alien combat loop:** keep distance in clearings → pressure with visible energy bolts → manage heat → dash to dodge thrown bolas and break the gaucho’s cover → finish at range.

**Match loop:** lobby (pick side, character, score target) → spawn → fight for kills → respawn after 5 s (3 s for the smaller team) → first team to the target wins → rematch, or add the players you met as friends.

**Intro loop:** explore → a story beat teaches one tool → a fight uses it → the next area adds pressure.

### Win and loss conditions

| Mode | Win | Loss or end |
| --- | --- | --- |
| Team Deathmatch | First team to the score target (15 or custom up to 60) | The other team reaches the target first; a team with no players left loses |
| Truco mode | First team to 30 points | The other team reaches 30 first; a team with no players left loses |
| Story intro | Finish part one (take the alien pistol and leave the first clearing) | Death returns the player to the last checkpoint |

## Game mechanics

### Primary mechanics

| Mechanic | Who | Rules |
| --- | --- | --- |
| Movement | Both | First-person run (sprint), jump and slide; no wall running. Same base speed for both sides; aliens add a short dodge dash |
| Facón | Gaucho | Melee stab; two stabs kill an alien, one stab kills an entangled alien or one hit from behind |
| Boleadoras | Gaucho | Thrown in an arc with more reach than the shotgun’s effective range; a hit immobilizes the target for about 3 s so the gaucho can close in |
| Double-barrel shotgun | Gaucho | Deadly up close, weak beyond about 15 m; two shells, then reload |
| Energy pistol | Alien | Visible, dodgeable bolts; overheats instead of using ammo |
| Destruction | Both | Fences, crates, light rancho walls and covering branches break when shot; main structures and trees stay standing |
| Health | Both | Gauchos 125, aliens 100; no health pickups in multiplayer (**starting value**) |
| Pickup | Intro only | The gaucho takes the alien pistol after the first kill; no alien weapon pickups in multiplayer |

### Controls and input (keyboard and mouse)

| Action | Key | Notes |
| --- | --- | --- |
| Move | W A S D |  |
| Look and aim | Mouse | Sensitivity setting; no aim assist |
| Fire | Left mouse | Gaucho: one barrel. Alien: one bolt |
| Alternate fire | Right mouse | Gaucho: both barrels at once. Alien: aim (slight zoom) |
| Throw boleadoras (gaucho) or dash (alien) | Q | Same key, each side’s ability |
| Facón | F | Gaucho only |
| Reload | R | Gaucho only; the pistol vents heat on its own |
| Sprint | Shift |  |
| Jump | Space |  |
| Slide | Ctrl (while sprinting) |  |
| Interact or pick up | E | Intro only |
| Scoreboard | Tab |  |
| Menu | Esc |  |

All keys are rebindable in settings (decided).

## Shooter systems

### Weapon systems

All figures are **starting values** for playtests, except those Bert set: the 3 s immobilization, the shotgun being weak beyond about 15 m, the facón’s two-stab kill, and the energy pistol’s figures, which Bert accepted on 2026-12-27 for fine-tuning in the first playtest.

| Weapon | Damage | Range | Rate and resources |
| --- | --- | --- | --- |
| Facón | 60 per stab; instant kill on an entangled target or from behind | Reach 1.8 m | One stab every 0.6 s |
| Boleadoras | No damage; immobilize for 3 s (no moving or shooting) | Arc throw, effective to about 20 m | One carried; 10 s cooldown after a throw |
| Double-barrel shotgun | 8 pellets × 12 per barrel up to 8 m, falling to 25% at 15 m | Effective under 15 m | 2 shells; fire one or both; 2 s reload |
| Energy pistol | 22 per bolt (6 bolts kill a gaucho) | Bolt speed about 60 m/s, effective to about 30 m | Up to 4 shots/s; each shot adds 12% heat, overheating locks it for 1.5 s, it cools 40% per second |

The 20 m bola range sits beyond the shotgun’s 15 m, so a gaucho can tie up an alien from safety and still reach shotgun or knife range within the 3 s window at sprint speed.

**Alien dodge dash (decided 2026-12-27; numbers are starting values):** a quick burst of about 5 m in 0.25 s in the movement direction, with a 6 s cooldown. It can dodge a bola in flight but can’t be used while immobilized, so landing the bolas stays the gaucho’s opening. It also covers the gap in tools between the sides (the gaucho has three).

### Aiming and accuracy

- Shotgun pellets are instant rays within a fixed cone; the spread pattern comes from a seed in the fire message, so host and clients agree.
- Pistol bolts and boleadoras are visible projectiles with travel time; players can dodge them.
- No aim assist; the host rewinds targets to the shooter’s view time for hit checks (lag compensation).
- Alien right-click aim narrows bolt spread slightly and zooms a little; gauchos have no zoom.

### Enemy AI patterns (story intro only)

| Enemy | Behaviour | Where |
| --- | --- | --- |
| Alien explorer | Patrols, investigates noises, shoots from cover, strafes, retreats when hurt | All intro fights |
| First explorer (scripted) | Hides behind trees, shoots at the gaucho, then stays in bola range long enough to teach the combo | The first fight |

More alien types are out of the demo scope.

### Multiplayer considerations

**Modes**

- **Team Deathmatch:** score target 15 or a custom value up to 60; 1 point per kill.
- **Truco mode:** target 30; the duel phase is optional when the match is created.

| Truco rule | Decision |
| --- | --- |
| Phase 1 (0 to 15) | Team Deathmatch, 1 point per kill |
| Phase 2 team rounds | Elimination, no respawn; the winning team scores 2 points |
| Phase 2 duel rounds | Simultaneous cross 1v1s in separate small arenas; each duel won scores 1 point; finished players spectate any ongoing duel |
| Odd or uneven teams | The player who sits out a duel round rotates; nobody sits out twice in a row |
| Round timers | No time limit (decided 2026-12-27): a team round or duel ends only when one side is eliminated. Known risk to watch in playtest: stalling, for example two duelists hiding |

**Teams:** gauchos versus aliens, 1 to 3 per side in any split; free side switching in the lobby until the start; sides lock when the match starts.

**Respawn and protection:** 5 s respawn (3 s for the smaller team); 2 s of spawn protection that ends when the player shoots.

**Joining and leaving:** join any time in Team Deathmatch and Truco phase 1, onto the smaller team; in phase 2, join as a spectator until the next team round. Leavers leave uneven teams; a host who leaves triggers host migration; a team with no players loses.

**Lobby flow:** create room (score target, mode, duel phase on or off) → share link or code, or invite friends → players pick a side → the creator starts → match → results screen (rematch, add friends, back to lobby).

**Network model (decided):** the room creator’s browser is the authoritative host, running the simulation in a Web Worker; other players connect to it over WebRTC DataChannels; the host also simulates all duels in phase 2; Netlify Functions + Blobs only for signaling, lobby, friends and profiles.

## Story intro: part one

The intro lasts 5 to 8 minutes, plays offline, and doubles as the tutorial: each beat teaches one control without instruction screens, only short on-screen prompts. Tone: a criollo tragicomedy, humour with heart. The aliens are explorers collecting Earth “specimens”; their deeper motive is saved for part two.

| Beat | What happens | Teaches | Length (**starting value**) |
| --- | --- | --- | --- |
| 1. Asado at dusk | The gaucho and his son by the fire; light banter | Look and move | 45 s |
| 2. Mate and kettle | He walks to the house for the mate and the kettle | Interact (E) | 30 s |
| 3. The son is gone | He returns: the son has vanished; strange footprints, noises and lights at the forest edge | Sprint, follow clues | 45 s |
| 4. Into the forest | A scream like his son’s; he enters the trees; fences and branches block the path | Jump, slide, break light cover | 60 s |
| 5. Ambush | A figure hides behind trees and someone shoots at him | Take cover | 30 s |
| 6. First fight | He brings the alien down with the boleadoras and finishes it with the facón | Boleadoras (Q), facón (F) | 60 to 90 s |
| 7. The alien pistol | He takes the energy pistol | Pick up (E), fire, manage heat | 30 s |
| 8. Pressure | Two more explorers; he can mix the pistol, bolas and facón | Combining tools | 60 to 90 s |
| 9. Hook | Lights rise beyond the trees; he keeps searching. End of part one |  | 20 s |

The gaucho’s double-barrel shotgun is the multiplayer weapon; in the intro he has only boleadoras and facón, then the alien pistol, as in Bert’s story. Decided: the shotgun does not appear in the intro; it stays a multiplayer tool.

**Checkpoints:** at beats 4, 6 and 8 (**starting value**).

**Characters:** the gaucho is **Wanchope** and his son is **Lorenzo** (Bert’s choices, 2026-12-27).

**Language:** all text and subtitles in Spanish and English; no spoken lines in the demo (decided).

## Progression, balance and player identity

### Player progression

No unlocks, levels or currency in the demo: every player has the full kit of their side from the start. Progress is the story intro (finished or not) and the friend list.

### Difficulty curve

- **Intro:** one scripted enemy that teaches the combo, then two explorers together; checkpoints keep retries short.
- **Multiplayer:** balance comes from side stats (health, damage, ranges, cooldowns) kept in plain config so they can be tuned between playtests without code changes. Target side win rate: 45 to 55% for each side.
- **Uneven teams:** the smaller team respawns faster (3 s against 5 s); no damage or health handicap.

### Economy and resources

Not applicable for the demo, beyond the shotgun’s two shells, the pistol’s heat and the boleadoras’ cooldown.

### Player identity and customization

- **Name:** set on first launch, 3 to 16 characters (letters including ñ and accents, digits, spaces, `_` and `-`), filtered against a Spanish and English blocklist; shown with a short tag such as `Bert#4XK9`.
- **Two saved characters:** one gaucho and one alien; the game uses the one for the side the player picks.
- **Slots:** 4 per side, 3 options each, plus colours from an 8-colour palette; one alien body type.

| Side | Slot 1 | Slot 2 | Slot 3 | Slot 4 |
| --- | --- | --- | --- | --- |
| Gaucho | Hat or beret | Neckerchief | Poncho | Boots |
| Alien | Head or crest | Eyes | Armour | Energy colour |

In first person, players see their own hands and weapon in matches and their full character in the lobby and on the results screen. Customization is cosmetic only and never changes hitboxes.

### Social features

- **Rooms:** 6-character codes without look-alike characters and links such as `/r/K7QF3M`; rooms are private by default.
- **Accounts:** play as a guest; optional Google or GitHub login (Netlify Identity) keeps the same player id and the friend list across devices, and the guest id carries over.
- **Friends:** add by friend code, invite link or from the results screen; requests need both sides to accept; remove and block.
- **Presence:** friends see who is online and in a match; “Join” uses the friend’s room; invites arrive within about 10 s in menus.
- **Communication:** no free-text chat in the demo; instead, a few quick phrases (decided) (“¡Vamos!”, “Cubrime”, “Gracias”) in both languages.

## Level design framework

### Level types

| Level | Use | Size (**starting value**) | Layout |
| --- | --- | --- | --- |
| Intro: the rancho and the forest edge | Story part one | A linear path of about 250 m | Asado patio → house → forest path with fences and branches → first clearing → a second, wider clearing |
| Team map: the forest and the rancho | Team Deathmatch and Truco team rounds | Small to medium, about 80 × 80 m | Three routes: the rancho in the centre with breakable light walls, dense trees on one flank (favours gauchos), an open clearing on the other (favours aliens); gaucho spawn by the corral, alien spawn by the landing lights |
| Duel arena: the clearing | Truco duel rounds | Smaller, about 30 × 30 m | A mirrored clearing with a few trees, a fence line and a fallen log; one copy per duel |

### Design rules

- Every route mixes cover a gaucho can use to approach and sight lines an alien can hold, so neither side has a safe zone.
- Breakable cover (fences, crates, light walls, branches) sits on the routes between spawns; structures and trees never break, so players always know where they are.
- Night lighting: warm firelight and lanterns around the rancho, cold alien light at their spawn; enough contrast to read silhouettes at 30 m.
- Spawns are out of sight of each other, with the 2 s spawn protection as a backstop.

### Level progression

The intro runs in one linear sequence with checkpoints. Multiplayer has one team map and one duel arena in the demo; more maps come later.

## Art and audio direction

### Art style

- **Stylized low poly**, flat or lightly shaded materials, a limited palette, night setting with fog.
- **Sides read at a glance:** gauchos in warm earth tones with firelight accents; aliens in cool colours with emissive energy parts.
- **Assets for the demo** come from free-license packs and are replaced by original art later. Packs must allow commercial use and modification, and are restyled to one consistent palette so the mix doesn’t look patched together.
- **Characters:** one rigged base per side with the 4 swappable parts on a shared skeleton.
- **UI:** bold, readable, bilingual (Spanish and English), with a criollo touch in typography and icons **\[OPEN\]** exact UI style.

### Audio and music

- **Music:** folk-inspired (guitar, bombo legüero) for gauchos and menus, with synth textures for aliens and tension.
- **Sound cues players rely on:** the bola’s whirl before release and the wrap on hit, the shotgun’s two barrels and reload, the pistol’s charge, heat warning and overheat, breaking wood and wire, spawn and kill confirmations.
- **Voice:** none in the demo; text and subtitles carry the story.
- **Sources:** free-license packs for the demo, with the same licence rules as the art.

## Technical specifications

Detailed architecture is BMAD step 3 (game architecture document). These are the requirements it must meet.

### Performance requirements (**starting values**)

- 60 FPS at 1080p on a mid-range laptop with integrated or entry-level graphics; never below 30 FPS in a 6-player match.
- First load under about 30 MB and into the menu within about 15 s on a typical home connection; maps and characters stream after the menu.
- Host uplink for a 6-player match of about 0.7 to 1.4 Mbit/s (research estimate); clients about 15 to 30 KB/s down.
- From opening a shared link to playing: under 60 s, with connection setup through Blobs signaling taking about 2 to 4 s.

### Platform details

- Desktop Chrome, Edge, Firefox and Safari; WebGL 2 everywhere, WebGPU where available.
- Pointer lock for mouse look; fullscreen optional.
- The host must keep the game tab open; the network spike checks behaviour when the host tab is hidden.

### Networking (decided)

| Area | Decision |
| --- | --- |
| Authority | The room creator’s browser, simulation in a Web Worker at 60 Hz |
| Transport | WebRTC DataChannels: unreliable for inputs (60 Hz) and snapshots (30 Hz), reliable for events (kills, breaks, rounds, loadouts) |
| Duels | Simulated by the host in separate small worlds; direct duelist connections are a later optimization |
| Host leaves | Host migration to a backup player holding recent full snapshots |
| Signaling and social | Netlify Functions + Blobs: rooms, codes, lobby, friends, presence, profiles |
| NAT traversal | Public STUN plus a free-tier TURN relay |
| Cheating | Host cheating accepted among friends for the demo |

### Asset requirements (demo)

| Asset | Count |
| --- | --- |
| Rigged base characters | 2 (gaucho, alien), plus the son and intro props |
| Customization parts | 24 (4 slots × 3 options × 2 sides) |
| Weapons | 4 first-person models (facón, boleadoras, shotgun, pistol) |
| Animations per side | Idle, run, jump, slide, fire, reload or vent, melee or throw, hit, death |
| Levels | Intro, team map, duel arena |
| Breakable props | Fence, crate, light wall, branch (pre-fractured) |
| Audio | Music for menu, intro and matches; about 30 sound effects |
| Text | All UI and subtitles in Spanish and English |

## Development epics

A BMAD level 3 project: 6 epics. Stories with acceptance criteria come later, once the repository exists, and then become GitHub issues for BranchValet. Epic 1 goes first because the network test gates the dates.

| Epic | Goal | Includes |
| --- | --- | --- |
| 1. Network spike and netcode foundation | Prove browser hosting with 6 players | Blobs signaling, host in a Web Worker (including a hidden host tab), 5 bot clients, loss and latency, host migration, bandwidth, TURN |
| 2. First-person controller and combat | Both kits playable and synced | Movement, facón, boleadoras, shotgun, pistol, health, hit rewind, breakable props |
| 3. Story intro (part one) | The offline tutorial | Beats 1 to 9, explorer AI, checkpoints, subtitles |
| 4. Multiplayer modes | Complete matches | Team Deathmatch, Truco mode with duels and spectating, respawn rules, join and leave rules, results screen |
| 5. Identity and social | Get friends together fast | Names, two saved characters, room codes and links, guest and login accounts, friends, presence, invites |
| 6. Content and presentation | A demo that looks and sounds finished | Intro level, team map, duel arena, asset integration, audio, menus and HUD, Spanish and English text |

## Success metrics

### Technical metrics

- Link to match under 60 s for a group of 6.
- Connection success rate and the share that needs TURN.
- Matches finished without a disconnect, or with a successful host migration.
- FPS and load time against the performance requirements.

### Gameplay metrics

- Win rate for each side between 45 and 55%.
- Story intro completion rate.
- Average Team Deathmatch length to 15 points of 6 to 10 minutes (**starting value**).
- Players who come back to play with a friend they added.

## Out of scope for the demo

- Mobile, touch and gamepad; wall running.
- More alien weapons and alien types; story part two.
- Unlocks, currency, stores and ranked matchmaking.
- Free-text chat; a public room list (rooms are private by default).
- Dedicated servers and the player-run Node host.

## Assumptions and dependencies

- Netlify (static hosting, Functions, Blobs, Identity) and its plan limits; a paid plan before a public launch.
- A free-tier TURN relay with limits checked before launch.
- Three.js, Rapier and three-pinata, as recommended in research.
- Free-license asset packs that allow commercial use and modification.
- The network spike confirms that a browser host holds up, including with its tab hidden.

## Decisions on open items (all closed 2026-12-27)

| Item | Proposal |
| --- | --- |
| Character names | Decided: the gaucho is Wanchope and his son is Lorenzo |
| Energy pistol numbers | Decided as proposed (22 per bolt, up to 4 shots/s, effective to about 30 m, overheats after about 8 shots); fine-tuned in the first playtest |
| Alien extra ability | Decided: a short dodge dash in the demo (about 5 m, 6 s cooldown, tuned in playtest) |
| Truco round timers and tie-breaks | Decided: no time limit; stalling (for example two duelists hiding) is a known risk to watch in playtest, with no timer added |
| Shotgun in the intro | Decided: not in the intro; multiplayer only |
| Quick phrases | Decided: a few bilingual quick phrases instead of chat |
| Rebindable keys | Decided: yes, in settings |
| Spoken lines in the intro | Decided: none; text and subtitles only |
