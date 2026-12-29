---
type: brief
title: "Galactic Gaucho: game brief"
created: 2026-12-27
---

# Galactic Gaucho: game brief

Dec 27, 2026 · @Bert

This brief follows the structure of the BMAD Method game brief workflow (game designer agent, preproduction phase). Items still to decide are marked **\[NEEDS CONFIRMATION\]**, and gaps left for the GDD are marked **\[DESIGN-TODO\]**. Technical detail and sources live in the research doc, [Web multiplayer game inspired by Voidbreaker: research](../research/research.md).

## Executive summary

Galactic Gaucho is an original browser action game: an Argentine gaucho fights alien invaders with boleadoras, a facón and a shotgun to find his abducted son. The demo has two parts: a short single-player story intro, and a 1v1 to 3v3 Team Deathmatch of gauchos versus aliens that friends join by link or code and play browser to browser, with no game server. It is built on Vite + TypeScript + Three.js, deployed on Netlify, and inspired by the fast, destructive combat of VOID/BREAKER without copying its name, story, characters, art or levels.

## Game vision

**Core concept:** Argentine folklore meets sci-fi invasion. A gaucho with traditional tools faces aliens with energy weapons, in fast fights where breaking the scenery is part of how you win.

**Elevator pitch:** “The aliens took his son in the middle of the asado. Armed with boleadoras, a facón and stubbornness, a gaucho goes into the forest to get him back, and then you and your friends settle it gauchos versus aliens, straight from the browser.”

**Vision statement:** A game you open from a shared link and are playing with friends in under a minute, with no install and no account needed, whose humour and identity come from the Argentine countryside and whose combat is fast, readable and physical.

## Target market

**Primary audience:** groups of friends who want a quick competitive match in the browser, with no install, joining by a shared link or code. Age 13 and up; the demo ships in Spanish and English together.

**Secondary audience:** players of browser .io shooters (the audience of games such as Venge.io, Shell Shockers or Krunker.io) and fans of fast roguelite shooters who like a story hook.

**Market context:** browser shooters already reach large audiences (Shell Shockers reported about 40 million players by mid-2019, per the research doc), and they are built on JavaScript engines or WebGL ports. None of the documented ones combine heavy destruction, an asymmetric 3v3 and a strong regional identity. **\[NEEDS CONFIRMATION\]** distribution: own Netlify site only, or also browser game portals.

## Game fundamentals

**Core gameplay pillars** (proposed from the brief’s inputs) **\[NEEDS CONFIRMATION\]**

1. **Gaucho grit versus alien tech:** two sides that feel different: close-range tools and crowd control against ranged energy weapons.
2. **Break it to win:** destructible cover and props are a tactical tool, not decoration.
3. **Play with friends in one click:** a link or code puts everyone in the same room; friends rejoin without resharing.
4. **Criollo identity with humour:** the countryside, the asado and folklore give the game its voice.

**Primary mechanics**

| Mechanic | Side | Status |
| --- | --- | --- |
| Facón melee | Gauchos | Decided: two stabs to kill, one on an entangled or turned target |
| Boleadoras: thrown, entangles the target | Gauchos | Decided: immobilizes about 3 s, range enough to combo with shotgun or facón; cooldown to tune |
| Shotgun | Gauchos | Decided: double-barrel, deadly up close, weak beyond about 15 m |
| Energy pistol (one weapon in the demo, more later) | Aliens | Pistol decided; visible bolts and overheat proposed; numbers to retune |
| Picking up the alien weapon after the first kill | Story intro | Decided for the intro; in multiplayer **\[NEEDS CONFIRMATION\]** |
| Environmental destruction (fences, rancho walls, crates, branches) | Both | Decided: fences, crates, light walls and branches break; structures and trees stay |
| Movement: run, jump, slide (no wall running); first-person camera | Both | **Decided 2026-12-27** |

**Core loop (multiplayer):** pick a side and character in the lobby → spawn → find or flank the enemy through the forest → entangle, shoot or break their cover → kill for points → respawn → first team to the score target wins → rematch or add the players you met as friends.

**Player experience goals**

- From a shared link to playing together in under a minute.
- Each side readable at a glance: you know what a gaucho or an alien can do to you.
- Short matches with comebacks possible, fun even with uneven teams.
- The intro leaves players wanting part two.

### Game mode proposal: Truco mode (Bert)

A two-phase mode inspired by the Argentine card game truco, where a game is played to 15 points and then from 15 to 30, and the first to 30 wins.

| Phase | Score | How it plays |
| --- | --- | --- |
| 1 | 0 to 15 | Conventional Team Deathmatch: every player of one team against every player of the other |
| 2 | 15 to 30 | Alternating rounds: a team round (whole team against whole team), then a duel round of simultaneous cross 1v1s (each player against one player of the other team), then a team round again, until one team reaches 30 |

**Duel rounds as described**

- All 1v1 duels start at the same time, so nobody waits.
- With an odd number of players, one player sits out that duel round, which is acceptable.
- A duel ends when one player eliminates the other; finished players choose which ongoing duel to spectate.
- When every duel has ended, the next team round starts.
- Bert raised giving each duel a direct WebRTC connection between its two players, with one of them authoritative; the demo starts with the main host simulating the duels (see the rules table).

**Match options as described:** matches to 15 points are plain Team Deathmatch; matches to 30 points use Truco mode; the duel phase is optional; players can choose higher score targets.

**Truco mode rules (agreed 2026-12-27)**

| Rule | Decision |
| --- | --- |
| Phase 1 scoring | 1 point per kill, up to 15 (plain Team Deathmatch) |
| Phase 2 team rounds | Elimination, no respawn; the winning team scores 2 points |
| Phase 2 duel rounds | Each duel won scores 1 point for that player’s team |
| Odd or uneven teams | The player who sits out a duel round rotates; nobody sits out two duel rounds in a row |
| Duel arenas | Small separate arenas (for example forest clearings), one per duel |
| Duel networking in the demo | The main host simulates all duels at once, each in its own small world; spectating comes free because the host holds every duel’s state. Direct WebRTC between the two duelists, with one of them authoritative, stays a later optimization if tests show latency problems |

**\[DESIGN-TODO\]** round timers and tie-breaks.

## Scope and constraints

**Target platforms:** desktop web browsers (Chrome, Edge, Firefox, Safari). Keyboard and mouse only; mobile and gamepad are out of the demo.

**Development timeline:** Run the network test first, then set dates.

**Budget considerations:** no paid central game server. Expected costs are the Netlify plan (Free has a hard 300-credit monthly cap that pauses the site; Personal $9 or Pro $20 before a public launch) and a TURN relay, which can start on Cloudflare’s free tier of 1,000 GB a month. Demo art uses free-license packs.

**Team resources:** Bert, building with coding agents coordinated through GitHub issues with his tool BranchValet, the same way as his game Horizon Shelter. Models, animation and audio for the demo come from free-license packs.

**Technical constraints and decisions already made**

| Area | Decision | Status |
| --- | --- | --- |
| Stack | Vite + TypeScript + Three.js, Rapier physics, three-pinata fracture | Recommended in research |
| Multiplayer | WebRTC DataChannels; the room creator’s browser is the authoritative host (simulation in a Web Worker), host migration, no game server; host cheating accepted among friends | Decided December 27, 2026 |
| Hosting | Netlify static site; Netlify Functions + Blobs only for signaling, lobby, room codes, friends, presence and profiles | Decided |
| NAT traversal | Public STUN plus a free-tier TURN relay | Decided; provider limits to verify |
| Later option | Player-run Node host using the same TypeScript simulation | Not in the demo |
| Rejected for now | Full mesh with lockstep or rollback | Rejected |
| Top technical risk | Host tab in the background: Chrome checks hidden pages’ timers once per second | First test of the network spike |

**Demo scope (MVP content)**

- Story part one: the asado, the vanished son, the forest, the first alien fight, taking the energy weapon. Playable offline.
- Multiplayer Team Deathmatch: gauchos versus aliens, 1 to 3 per side in any split including uneven, score target set by the match creator, free side switching in the lobby until the match starts.
- Joining by shareable link or 6-character room code.
- In-game friends to rejoin quickly without resharing links; online status and “join friend”.
- Player name, plus one saved custom gaucho and one saved custom alien used automatically for the chosen side.
- One small-to-medium team map (forest with a rancho) and one smaller duel arena (a clearing).

## Reference framework

**Inspiration games**

- [VOID/BREAKER](https://store.steampowered.com/app/2615540) (Stubby Games, Playstack; PS5, Xbox Series, PC): a single-player roguelite FPS. We take the feel, not the content: fast movement, destruction as a combat tool (break cover, stagger, kill) and modular destructible spaces. Its name, story, AI-prison setting, characters, art and levels stay out.

**Competitive analysis (browser)**

| Game | Engine | What we learn |
| --- | --- | --- |
| Venge.io | PlayCanvas | Small fast arena matches with abilities run well in the browser, even on mobile |
| MiniRoyale.io | PlayCanvas | Breakable props synced as “object id + new state”, not physics |
| Shell Shockers | Babylon.js | A strong comic identity carries a browser shooter for years |
| Wizard Masters | Babylon.js | Many moving parts are hard to keep performant on the web |
| Bullet Force | WebGL build | Up to 20 players and several modes in a browser port |

Details and sources are in the research doc.

**Key differentiators**

- An asymmetric gauchos-versus-aliens match instead of mirrored teams.
- Argentine countryside setting and folklore weapons (boleadoras, facón) with humour.
- Destruction that matters in a browser shooter.
- Free to play together with no server: browser-hosted matches, links, codes and friends.
- A story intro that doubles as the tutorial and the hook.

## Content framework

**World setting:** the Argentine countryside (campo) at dusk or night: a rancho, the asado fire, wire fences, and a forest at the edge of the property where alien lights, sounds and strange footprints appear. **\[NEEDS CONFIRMATION\]** region and era (for example pampa or another landscape; present day or historical).

**Narrative approach:** story told through play, without long cutscenes. Part one, as given by Bert:

1. A gaucho is having an asado with his son.
2. He goes into the house for the mate and the kettle; when he returns, the son is gone.
3. Strange footprints, noises and lights lead into the forest, and he hears a scream like his son’s.
4. In the forest a figure hides behind the trees and someone shoots at him.
5. With only boleadoras and a facón, he stops an alien with the bolas and kills it with the knife.
6. He takes its energy weapon and keeps searching. End of part one.

**\[DESIGN-TODO\]** the gaucho’s and son’s names, the aliens’ identity and motive, the tone balance between humour and drama, and the plan for part two onward.

**Content volume (demo)**

- Story intro: 5 to 8 minutes, doubling as the tutorial.
- Multiplayer: one forest arena **\[NEEDS CONFIRMATION\]**; gaucho kit of three weapons; alien kit of one energy weapon.
- Customization: per side, 4 part slots with 3 options each and colours from an 8-colour palette; one alien body.
- Enemies in the intro: **\[DESIGN-TODO\]** alien types beyond the first one.

## Art and audio direction

**Visual style:** Stylized low poly (decided 2026-12-27). Research favours a stylized look for browser performance: instanced trees, simple materials and fog in the forest. It must read clearly at night: warm firelight and lanterns for the gauchos against cold alien energy colours.

**Audio style:** **\[DESIGN-TODO\]** a folk-inspired score with sci-fi textures is a natural fit (guitar, bombo, and synths for the aliens); clear sound cues for the bola throw, the entangle and energy shots.

**Production approach:** characters as rigged glTF models with swappable parts on a shared skeleton per side, compressed (meshopt or Draco, KTX2) for fast loading. For the demo, models, animation and audio come from free-license asset packs, replaced by original art later; each pack’s licence must allow this use.

## Risk assessment

| Risk | Type | Mitigation |
| --- | --- | --- |
| Host tab hidden or slow: Chrome checks hidden pages’ timers once per second | Technical | Simulation in a Web Worker; test a hidden host tab first in the network spike; host migration |
| Host leaves mid-match | Technical | Backup player receives full state snapshots and takes over |
| Host can cheat | Design | Accepted for matches among friends; a player-run Node host later for fairer play |
| Players who can’t connect directly | Technical | STUN plus a free-tier TURN relay; measure how many need it |
| Synced destruction and physics in the browser | Technical | Pre-fractured modules synced as events; debris cosmetic on each client |
| Asymmetric sides and uneven teams feel unfair | Design | Side stats as plain config for quick tuning; playtest 1v2 and 2v3 early **\[DESIGN-TODO\]** handicap rule |
| Netlify Free cap pauses the whole site | Business | Paid plan and request limits before a public launch |
| Art and animation volume for a solo developer with agents | Production | Small demo scope, modular characters, stylized look |
| Copyright closeness to the inspiration | Legal | Original setting, story, characters and art; only general mechanics are shared |

## Success criteria

**MVP definition:** a public demo link where a player can finish story part one, set a name and both characters, create a room, share it by link or code, and play a full Team Deathmatch with up to 5 friends hosted in their browser.

**Success metrics** **\[NEEDS CONFIRMATION\]** targets:

- Time from opening a shared link to being in a match (goal: under 60 s).
- Share of connection attempts that succeed, and share that need TURN.
- Matches finished without a disconnect or with a successful host migration.
- Frame rate on a mid-range laptop (goal to set) and host bandwidth at 6 players.
- Players who return to play with a friend they added.

**Launch goals:** Dates are set after the network test; a private playtest with friends is proposed before a public demo.

## Answers to open questions

Bert answered all 15 open questions on December 27, 2026. Still open from those answers: the gaucho’s and son’s names, and the alien pistol’s numbers.

| # | Question | Answer | Date |
| --- | --- | --- | --- |
| 1 | Camera | First person, for now | 2026-12-27 |
| 2 | Alien demo weapon | An energy pistol instead of a rifle. Proposed: visible, dodgeable bolts and overheating instead of ammo; fire rate, range and damage to retune for a pistol **\[NEEDS CONFIRMATION\]** | 2026-12-27 |
| 3 | Gaucho kit | Double-barrel shotgun, deadly up close and weak beyond about 15 m. Boleadoras thrown in an arc, with enough range to set up a shotgun or facón follow-up; they immobilize for about 3 s so the gaucho can close in; cooldown to tune. Facón kills in two stabs, or one on an entangled or turned target | 2026-12-27 |
| 4 | Side balance | Gauchos 125 health, aliens 100, same speed; no alien weapon pickup in multiplayer; no side swap mid-match | 2026-12-27 |
| 5 | Uneven teams | The smaller team respawns faster (for example 3 s against 5 s) | 2026-12-27 |
| 6 | Match rules | Score targets: 15 (plain Team Deathmatch), 30 (Truco mode, duel phase optional) or custom up to 60. Respawn after 5 s (3 s for the smaller team) with 2 s of spawn protection that ends when the player shoots. Joining mid-match: any time in Team Deathmatch and Truco phase 1, onto the smaller team; in phase 2, join as a spectator and play from the next team round. Leavers: the match continues with uneven teams; if the host leaves, host migration; if a team empties, the other team wins | 2026-12-27 |
| 7 | Destruction scope | Gameplay-relevant but limited: fences, crates, light rancho walls and covering branches break; main structures and trees stay standing | 2026-12-27 |
| 8 | Movement set | Run (sprint), jump and slide; no wall running in the demo | 2026-12-27 |
| 9 | Story intro | 5 to 8 minutes, doubling as the tutorial (move, take cover, throw the boleadoras, finish with the facón, pick up the alien pistol). Tone: a criollo tragicomedy, humour with heart. Aliens: explorers collecting Earth “specimens”, motive saved for part two. Names of the gaucho and his son: Bert to choose **\[NEEDS CONFIRMATION\]** | 2026-12-27 |
| 10 | Maps | Team maps small to medium; duel maps smaller. Demo: one team map (forest with a rancho) and one duel arena (a clearing) reused for every duel | 2026-12-27 |
| 11 | Customization | 4 part slots per side with 3 options each and colours from an 8-colour palette; one alien body type. Gaucho: hat or beret, neckerchief, poncho, boots. Alien: head or crest, eyes, armour, energy colour | 2026-12-27 |
| 12 | Accounts and friends | Play as a guest by link or code; optional Google or GitHub login with Netlify Identity to keep friends. The point of logging in is to always get the same player id; the guest id carries over to the account | 2026-12-27 |
| 13 | Art and audio | Stylized low poly. Models, animation and audio for the demo come from free-license asset packs, replaced by original art later | 2026-12-27 |
| 14 | Audience, language and platform | Age 13 and up; the demo ships in Spanish and English together; desktop browsers with keyboard and mouse only, mobile and gamepad out of the demo | 2026-12-27 |
| 15 | Timeline and launch | Run the network test first, then set dates | 2026-12-27 |

**Added 2026-12-27:** Truco mode rules agreed (see Game fundamentals). Maps: team maps are small to medium; 1v1 duel maps are smaller (number of maps for the demo still open).

**Intended gaucho tactic (Bert):** take cover, bring an alien down with the boleadoras from mid range, then close in and finish it with the shotgun or the facón while it is immobilized.

## Next steps

**Immediate actions**

1. Bert reviews this brief and resolves or accepts the open questions below.
2. BMAD step 2: the game design document (GDD) for the demo, which closes the design questions.
3. BMAD step 3: the game architecture document, from the stack and networking already chosen.
4. Later, once a repository exists: epics and stories, then GitHub issues for BranchValet.

**Research needs**

- A network spike: Blobs signaling, a browser host with its simulation in a Web Worker (including a hidden host tab), 5 bot clients, packet loss and latency, host migration, and bandwidth.
- Current TURN free-tier limits before choosing the provider.
- A visual style test of the forest at night in Three.js on a mid-range laptop.

**Open questions for the GDD**

1. **Camera:** answered: first person, for now.
2. **Alien demo weapon:** answered: energy pistol; visible bolts and overheat proposed, numbers to retune.
3. **Gaucho kit tuning:** answered: double-barrel shotgun; boleadoras immobilize about 3 s with range to combo; facón kills in two stabs, or one on an entangled or turned target.
4. **Side balance:** answered: gauchos 125 health, aliens 100, same speed; no alien weapon pickup in multiplayer; no side swap mid-match.
5. **Uneven teams:** answered: the smaller team respawns faster.
6. **Match rules:** answered: see the answers table (scores 15, 30 or custom up to 60; 5 s respawn, 3 s for the smaller team; 2 s spawn protection; join rules; leavers).
7. **Destruction scope:** answered: gameplay-relevant but limited (fences, crates, light walls, branches); main structures and trees stay.
8. **Movement set:** answered: run, jump and slide; no wall running in the demo.
9. **Story intro:** answered: 5 to 8 minutes as the tutorial; criollo tragicomedy; aliens collect specimens; character names still to choose.
10. **Map:** answered: one small-to-medium team map and one smaller duel arena for the demo.
11. **Customization:** answered: 4 slots with 3 options each, 8-colour palette, one alien body.
12. **Accounts and friends:** answered: guests by link or code, optional Google or GitHub login to keep friends and a stable id.
13. **Art and audio:** answered: stylized low poly; free-license packs for the demo, original art later.
14. **Audience and platform:** answered: 13 and up; Spanish and English together; desktop, keyboard and mouse only.
15. **Timeline and launch:** answered: network test first, then set dates.

## Appendices

**Research summary:** the research doc identified VOID/BREAKER as the inspiration, compared browser shooters and engines, recommended Vite + TypeScript + Three.js with Rapier and three-pinata, concluded that WebRTC DataChannels work for up to 6 players with one authoritative simulation, and designed Netlify Blobs signaling, room links and codes, friends and presence, and per-side character customization.

**Stakeholder input:** all game design inputs come from Bert (story intro, gauchos versus aliens, weapons, Team Deathmatch rules, Netlify and Blobs, no paid server, links, codes, friends, names and two saved characters) and the decision of December 27, 2026 to start with browser-to-browser play.

**References**

- [Web multiplayer game inspired by Voidbreaker: research](../research/research.md) (all technical sources are listed there)
- [VOID/BREAKER on Steam](https://store.steampowered.com/app/2615540)
- [BMAD game brief workflow instructions (mirror)](https://digital-be.b2bweb.nexxon.ro/bmad/bmm/workflows/1-analysis/game-brief/instructions.md) and [BMGD workflows reference](https://game-dev-studio-docs.bmad-method.org/reference/workflows/)
