---
type: research
title: "Web multiplayer game inspired by Voidbreaker: research"
created: 2026-12-27
---

# Web multiplayer game inspired by Voidbreaker: research

Dec 27, 2026 · @Bert

## Summary

WebRTC works well for a 2 × 3 (6-player) browser shooter, provided one authoritative simulation sends snapshots over unreliable, unordered DataChannels and a TURN relay is available for the minority of players who cannot connect directly.

- **Reference game:** [VOID/BREAKER](https://store.steampowered.com/app/2615540) by Stubby Games (solo developer Daniel Stubbington), published by Playstack. It is a single-player roguelite first-person shooter for PS5, Xbox Series and PC, built in Unreal Engine with Havok physics. Its pillars are fast movement, deep gun modding, and environmental destruction used as a combat tool.
- **No browser game combines all three pillars with team multiplayer.** The closest web references are arena FPS games built on PlayCanvas, Babylon.js and Unity WebGL; none publicly document heavy synced destruction.
- **Recommended stack:** keep the existing Vite + TypeScript + Three.js setup, add Rapier (WASM) for physics and three-pinata for runtime fracture, and run one shared TypeScript simulation in every browser. For the demo, the room creator’s browser runs the authoritative copy in a Web Worker; a player-run Node host with the same code is a later option.
- **Galactic Gaucho fit:** the offline intro runs the same simulation locally, and melee, bolas, energy weapons and uneven Team Deathmatch need no stack change, only host-side hit rewind and an entangle status effect.
- **Netlify:** Netlify Functions + Blobs can handle lobby and signaling cheaply (strong reads, about 1 s polling, 2–4 s to connect), but Netlify cannot run the UDP game server, so the first version uses the room creator’s browser as host.
- **Links, codes and friends:** anonymous guests join by a 6-character code or link; an optional Netlify Identity account (Google or GitHub) keeps friends, with heartbeat-based presence and “join friend”, all on Functions + Blobs.
- **Name and customization:** players save a name and one loadout per side (modular parts on a shared skeleton plus palette colours); the loadout lives with the profile and is sent once, reliably, at lobby join and match start.
- **Decided on December 27, 2026:** the demo and proof of concept connect players browser to browser with no game server. The room creator’s browser is the authoritative host; Netlify only handles signaling, lobby, friends and profiles.

## Decisions

| Date | Decision | Status |
| --- | --- | --- |
| 2026-12-27 | The demo and proof of concept use direct browser-to-browser connections with no game server | Decided by Bert |

**What the decision means**

- **Topology:** an authoritative star. The room creator’s browser runs the simulation and the other 1 to 5 players connect to it over WebRTC DataChannels (one unreliable channel for state, one reliable channel for events). Where this document says “server” for hit checks, projectiles or validation, the demo’s authority is this host browser.
- **Simulation in a Web Worker:** the host runs the game loop in a worker so it depends less on the tab’s frame rate. Chrome checks a hidden page’s timers once per second even with WebRTC active ([Chrome](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)), and the DataChannels stay on the main thread in Chrome, so the worker pushes snapshots to the main thread by message events rather than timers. Whether this holds up with a hidden host tab is the first thing the network spike must prove.
- **Host migration:** the host regularly sends a full state snapshot to a designated backup player on the reliable channel; if the host leaves, the backup takes over from that snapshot, the others reconnect to it through Blobs signaling, and the match continues.
- **Cheating:** a host could cheat. Accepted for the demo, since matches are among friends joining by link or code.
- **Netlify’s role:** Netlify Functions + Blobs only for signaling, lobby, room codes, friends, presence and profiles. No game traffic touches Netlify.
- **NAT traversal:** public STUN plus a free-tier TURN relay. [Cloudflare Realtime TURN](https://developers.cloudflare.com/realtime/pricing/) includes 1,000 GB of egress a month free (shared with its SFU), then $0.05/GB; limits should be checked again before launch.

**Considered and rejected for now:** a full mesh where every browser simulates and only inputs are exchanged (lockstep or rollback). It removes host advantage, but needs a deterministic simulation and replaying a Rapier world full of debris, which is much harder.

**Later option:** a player-run Node host: the same TypeScript simulation packaged for Node with node-datachannel, joining through the same Blobs signaling and showing up as a normal host, for players who want a host that does not depend on a browser tab.

## Galactic Gaucho: design brief and what it changes

The working title is Galactic Gaucho. The brief fits the recommended stack, and adds these netcode needs: asymmetric gaucho and alien kits, lag-compensated melee, a thrown bola that entangles, a pellet shotgun, energy weapons, and a lobby with free side switching and uneven teams.

**Part one (intro and demo)**

An Argentine gaucho is having an asado with his son in the countryside. He goes to the house for mate and a kettle, and when he comes back the son is gone. Strange footprints, noises and lights lead into the forest, along with a scream like his son’s. In the forest a figure hides behind the trees and someone shoots at him. Armed only with boleadoras and a facón, he stops an alien with the bolas, kills it with the knife, takes its energy weapon and keeps searching. That closes part one.

**Multiplayer mode**

- Team Deathmatch by points; the match creator sets the score target.
- Asymmetric sides: **gauchos vs aliens**. Each player picks a side in the lobby and can switch freely until the match starts.
- Each side has 1 to 3 players, in any split: 1v1, 2v2, 3v3 and uneven teams such as 1v2 or 2v3.
- **Gaucho kit:** facón (melee), boleadoras (thrown, entangles) and a shotgun.
- **Alien kit:** energy weapons. Several come later; the demo starts with one, whose fire rate, range and damage are still to be defined.

**What each element means for the build**

| Element | Netcode and tech approach |
| --- | --- |
| Single-player intro | Runs fully offline: the shared simulation runs in the browser (main thread or a Web Worker) as a local “server” with AI aliens. No network needed, so the demo can ship before multiplayer |
| Facón (melee) | Server-side hit check with lag compensation (rewind targets to the attacker’s view time); a short wind-up animation hides latency; slightly generous hit arcs |
| Boleadoras | Server-authoritative projectile with travel time; the client shows a predicted throw at once. On hit, the server applies an “entangled” status (root or heavy slow for a set time), sent on the reliable channel and as a flag in snapshots. The spinning rope is cosmetic physics on each client, never synced |
| Gaucho shotgun | One fire message carries the shot time and a spread seed. Server and clients derive the same pellet pattern from that seed, so pellets are never sent one by one. The server rewinds targets and resolves all pellet hits as hitscan; damage falloff with distance keeps it a close-range weapon |
| Alien energy weapon (demo) | Two possible models, to choose once its stats are set: a hitscan beam with server rewind, or a visible energy bolt sent once as a spawn event (id, origin, direction, time) and simulated identically on every client. Bolts are dodgeable and read well against bolas and shotguns; beams favour accuracy |
| Asymmetric sides | The shared simulation holds a side config per team (health, speed, weapons, model). Gauchos are close range with crowd control; aliens are mid to long range, so balance is tuned through range, entangle time, shotgun falloff and alien energy damage. Side data should be plain config so tuning needs no code changes |
| Forest level with occlusion | Trees as instanced meshes with LOD and fog for performance; line of sight and bullet blocking via server-side Rapier raycasts. Dense cover favours gauchos at close range, clearings favour aliens, so map layout is a balance tool. Optional later: the server stops sending enemy positions that are fully hidden, which blunts wallhacks |
| Destruction | Fits the setting: fences, rancho walls, crates and tree branches as pre-fractured modules, synced as “module broke with seed” events |
| Lobby and side switching | Lobby state lives on the signaling/lobby service over WebSocket before the match; the creator sets the score target and starts. Sides lock at start; joining mid-match is a separate decision |
| Uneven teams | No netcode impact (2 to 6 players, same bandwidth). The design needs a balance rule, such as a damage or respawn handicap for the smaller team, or none |

## Reference game: VOID/BREAKER

The game is VOID/BREAKER (also written Voidbreaker or Void Breaker); no other PS5 title by that name turned up. It entered Early Access on PC in August 2025 and fully released on November 4, 2026 on PS5, Xbox Series and PC ([Gematsu](https://www.gematsu.com/2026/10/void-breaker-launches-november-4), [Steam](https://store.steampowered.com/app/2615540)).

| Attribute | VOID/BREAKER |
| --- | --- |
| Developer / publisher | Stubby Games (Daniel Stubbington, maker of The Entropy Centre) / Playstack |
| Genre and camera | Bullet-hell roguelite, first-person shooter |
| Players | Single-player only; no co-op or PvP listed |
| Engine and physics | Unreal Engine with Havok Physics for Unreal; debris uses the Havok Niagara plugin ([Havok](https://www.havok.com/blog/delivering-a-destruction-spectacle-in-void-breaker/)) |
| Look | Sci-fi “simulation” spaces: stark white structures, heavy debris, robot hordes, neon-green stagger bars; stages range from liminal spaces to beaches and snowy cliffs ([Game Informer](https://gameinformer.com/review/voidbreaker/chaos-is-the-point)) |
| PC minimum spec | GTX 970 / R9 290, 8 GB RAM, 14 GB storage |

**Core mechanics**

- **Movement:** fast, with wallrunning and sliding ([PlayStation Blog](https://blog.playstation.com/2026/06/24/how-roguelite-shooter-void-breakers-destruction-combat-uses-ps5-features/)).
- **Gun modding:** one weapon per run (pistol, assault rifle, shotgun, SMG, sniper) with a grid of weapon, ability, fire-mode and melee modules that stack into synergies.
- **Destruction as a tool:** players blast through walls and collapse modular structures onto enemies to stagger them, opening a window for a kill. Buildings are assembled from modular pieces so the physics can pull them apart.
- **Run structure:** zones of arena fights linked by a branching path with risk/reward choices, shops, optional trials and a boss per zone, similar to Slay the Spire’s map.
- **Enemies:** machines driven by a hostile AI; armored and electrostatic types must be meleed first, and elites push the player onto the defensive.

For an original web game, the transferable ideas are the loop (break cover, stagger, kill), modular destructible arenas and modular weapons. The name, story, characters, art and levels stay out.

## Comparable browser games and how they were built

Successful browser shooters use a JavaScript-native engine (PlayCanvas or Babylon.js) or a Unity WebGL export, keep art stylised to protect frame rate, and run an authoritative Node.js server over WebSockets. None of the documented ones use WebRTC or heavy synced destruction.

| Game | Engine | Netcode as documented | Relevance |
| --- | --- | --- | --- |
| [Venge.io](https://forum.playcanvas.com/t/showcase-venge-io/13609) | PlayCanvas | Not documented; players praise smooth netcode | Fast arena FPS with abilities, grenades and melee; small matches; runs on mobile |
| [MiniRoyale.io](https://forum.playcanvas.com/t/the-journey-of-multiplayer-fps-game-with-playcanvas/10122) | PlayCanvas | Node.js + socket.io, server-side network script holds authority; destructible doors and glass synced by object GUID + state | Shows the cheap way to sync breakable props: send an ID and a new state, not the physics |
| [PlayCanvas + Colyseus shooter](https://forum.playcanvas.com/t/multiplayer-shooter-made-with-playcanvas-and-colyseus/38435) | PlayCanvas | Colyseus rooms; tested with \~500 concurrent users across rooms and servers | Proof that Colyseus scales for browser shooters |
| [Shell Shockers](https://www.wikiwand.com/en/articles/Shell_Shockers) | Babylon.js | Not documented | Long-running .io FPS (2017), \~40 million players by mid-2019 |
| [Wizard Masters](https://forum.babylonjs.com/t/wizard-masters-a-3d-spell-based-shooter-game-released/56076) | Babylon.js (ClojureScript) | Server state every 50 ms (20 Hz) with simple lag compensation; team deathmatch | Developer found many moving parts “really hard” to keep performant on the web |
| [Bullet Force](https://crazygames.com/game/bullet-force-multiplayer) | WebGL build (engine not named on the page) | Up to 20 players; TDM, FFA, Conquest, bots offline | Shows that ports of PC/mobile shooters run in the browser at that scale |
| [Krunker.io](https://discourse.threejs.org/t/what-are-other-awesome-first-person-games-made-with-three-js-besides-gorescript-and-xibalba/1655) | Not confirmed in sources read | Not documented | Fast-movement pixel-art FPS, the best-known browser FPS; often cited in Three.js circles |

The lessons that carry over: keep geometry and materials simple, batch draw calls (MiniRoyale reports 60 FPS on a 2010 laptop after batching), and sync destruction as discrete events rather than streaming debris physics.

## Engines, physics and destruction libraries for the web

Three.js with Rapier and three-pinata covers rendering, physics and runtime fracture in TypeScript, so the existing Vite + Three.js stack does not need replacing.

| Option | What it gives | Fit for this game |
| --- | --- | --- |
| **Three.js** (current stack) | Renderer only; WebGL plus WebGPURenderer; official [RapierPhysics addon](https://threejs.org/docs/pages/RapierPhysics.html) | Best reuse. Game loop, ECS, input and netcode are ours to build |
| **Babylon.js** | Full engine with first-class [Havok for the Web](https://cdn.jsdelivr.net/npm/@babylonjs/havok@1.3.12/README.md) (the physics family VOID/BREAKER uses) | Strong alternative if we want more batteries included; costs a stack switch |
| **PlayCanvas** | Engine plus browser editor; the most proven engine for browser FPS (Venge.io, MiniRoyale.io) | Editor-centric workflow fits coding agents less well than a plain TS repo |
| **Godot web export** | Full engine; Godot ships WebRTC networking ([docs](https://docs.godotengine.org/en/4.5/tutorials/networking/webrtc.html)) | Larger downloads and a GDScript/C# codebase; drops the current stack |
| **Bevy (Rust, wasm)** | ECS engine; [matchbox](https://docs.rs/bevy_matchbox) gives WebRTC P2P with reliable and unreliable channels and GGRS rollback | Excellent netcode story; full rewrite in Rust |
| **Unity WebGL** | Proven for ports such as browser shooters | Heavy builds; WebRTC is not its native web netcode path |

**Physics and destruction**

- [Rapier (rapier.js)](https://rapier.rs/docs/user_guides/javascript/determinism) is WASM, “fully cross-platform deterministic” when setup and step order match, and can snapshot the whole world to bytes. That makes it usable on both the server and the client.
- [three-pinata](https://cdn.jsdelivr.net/npm/@dgreenheck/three-pinata@2.0.1/README.md) (MIT) fractures and slices Three.js meshes at runtime with Voronoi or plane cuts, generates UVs for inner faces, and is shown working with Rapier convex-hull colliders. It recommends pre-fracturing for instant destruction, and meshes must be watertight.
- VOID/BREAKER’s own approach, modular buildings that come apart, maps well onto this: author arenas from destructible modules with pre-computed fragments, so the server only decides which module broke and with what impulse seed.

**Rendering**

[WebGPU now ships in Chrome/Edge 144, Firefox 141 (Windows) and Safari 26](https://web.dev/blog/webgpu-supported-major-browsers), with Linux still missing in all three. Three.js’s WebGPURenderer falls back to WebGL 2, so we can target WebGPU for debris and particles without excluding players.

## WebRTC for a 6-player real-time match

Verdict: WebRTC DataChannels are a good transport for 2 teams of 3, as long as the game uses a client–server star with one authoritative simulation, unreliable unordered channels for state, and a TURN fallback. A full peer-to-peer mesh is the weak option.

### Topology

| Topology | Links for 6 players | Pros | Cons |
| --- | --- | --- | --- |
| Full mesh, every peer simulates | 15 peer links, 5 per player | No server cost after signaling | No single truth: destruction and hits desync; every client can cheat; each player must connect to all 5 others, so one bad NAT breaks the lobby |
| Listen server (one player’s browser is authoritative) | 5 links, star | Cheap; one truth; easy to start | Host advantage and host cheating; match ends if host leaves (host migration is hard with physics state); a hidden host tab is throttled to timer checks once per second even with WebRTC active ([Chrome](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)) |
| **Dedicated authoritative server speaking WebRTC** | 6 links, star | One truth on hardware we control; server-side hit validation; no host migration; clients only need to reach the server, which has a public IP | Server hosting cost; host must allow inbound UDP; WebRTC server stack to operate |
| Relay server (SFU-like) forwarding peer messages | 6 links, star | Solves NAT between players | Adds a hop but no authority; still needs a host or mesh simulation |

### Channel setup

- **State channel:** `ordered: false, maxRetransmits: 0`. Snapshots and inputs are time-critical but disposable: a lost snapshot is replaced by the next one ([Gaffer on Games](https://gafferongames.com/post/snapshot_interpolation)). This avoids the head-of-line blocking that hurts WebSocket games.
- **Event channel:** reliable and ordered for kills, destruction events, weapon mod pickups, round state, lobby and chat.
- **Message size:** all browsers handle 64 KiB messages ([Mozilla](https://blog.mozilla.org/webrtc/large-data-channel-messages)), but a large message blocks the whole SCTP association. Keep each state message under about 1,200 bytes so it fits one packet (our design rule, not a spec limit).

### Tick rate and bandwidth (estimate)

- Simulate at 60 Hz on the server; send snapshots at 30 Hz; clients send inputs at 60 Hz.
- A quantized, delta-compressed snapshot for 6 players plus projectiles and destruction events is roughly 0.5–1 KB.
- That is about 15–30 KB/s down per client and 90–180 KB/s (0.7–1.4 Mbit/s) up from the server per match. A browser listen-host would need that uplink too.
- Clients render remote entities about 100–150 ms in the past and interpolate; Gaffer estimates \~150 ms of buffer at 30 pps to survive two lost packets. The local player uses client-side prediction, and the server rewinds for lag-compensated hit checks.

### NAT traversal, TURN and signaling

- Some players cannot open a direct UDP path. Older callstats.io data put it at 22% of conferences needing a TURN relay ([webrtcHacks](https://webrtchacks.com/usage-stats/), 2015–16 data). With a public-IP server the share should be lower, because only the client side is behind NAT, but UDP-blocking networks still need TURN over TCP/TLS.
- Cost is small for game traffic. [Cloudflare Realtime TURN](https://developers.cloudflare.com/realtime/pricing/) charges $0.05/GB egress after 1,000 GB free per month. One relayed player in a 15-minute match at 30 KB/s is about 27 MB, so the free tier covers roughly 37,000 relayed player-matches a month.
- Signaling is a small WebSocket service that swaps SDP offers and ICE candidates. It can live in the same Node process as lobbies and matchmaking.

### Libraries

| Library | Model | Notes |
| --- | --- | --- |
| [geckos.io](https://github.com/geckosio/geckos.io) | Client–server WebRTC from Node (v3 on node-datachannel) | Defaults to unordered, unreliable; optional reliable mode by resending; needs TCP 9208 for signaling and a UDP port range open; bring your own STUN/TURN; BSD-3-Clause |
| node-datachannel | Raw WebRTC DataChannels in Node | Lower level option under geckos.io v3 if we want full control |
| [PeerJS](https://npmjs.com/package/peerjs) | Browser P2P wrapper with its own PeerServer | Simple for a listen-server prototype; MIT |
| [NetplayJS](https://www.npmjs.com/package/netplayjs) | P2P WebRTC with rollback or lockstep | Good for small deterministic games; rewinding a Rapier world full of debris for 6 players is costly |
| [matchbox](https://docs.rs/bevy_matchbox) | Rust/wasm P2P WebRTC + GGRS rollback | Only relevant if we chose Bevy |
| [Colyseus](https://docs.colyseus.io/) | Authoritative Node rooms, binary delta state sync, matchmaking | Transport is WebSocket by default, WebTransport optional; no WebRTC. Useful for lobby and matchmaking, or as plan B |

### Rollback vs snapshot interpolation

Snapshot interpolation with client prediction is the better fit. Rollback shines for 2-player fighting games with tiny deterministic state; here, 6 players plus physics debris would mean re-simulating many frames of a large world on every late input.

### Alternatives to WebRTC

- **WebSocket:** simplest and what most browser shooters ship, but TCP stalls on packet loss.
- **WebTransport:** client–server datagrams plus reliable streams, without ICE/STUN/TURN. It became Baseline when [Safari 26.4 shipped it in March 2026](https://webrtc.ventures/2026/04/webtransport-is-now-baseline-what-it-means-for-real-time-media/). It is the natural plan B if operating a WebRTC server proves painful, and a design with a transport abstraction keeps that door open.

## Deploying on Netlify with Netlify Blobs for signaling

Netlify Blobs works for WebRTC signaling and room joins if every message is a new key read with strong consistency and clients poll a Netlify Function about once a second. Netlify cannot host the authoritative WebRTC game server itself, so the match authority must be a player’s browser or a server hosted elsewhere.

### What the Netlify platform gives us

| Piece | Fact | Effect on the design |
| --- | --- | --- |
| [Blobs consistency](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) | Eventual by default: new keys are visible globally at once, but updates and deletes take up to 60 s to reach every edge. Strong consistency is opt-in per store or per read, and slower | Use a strong-consistency store for signaling, and write each offer, answer and lobby change as a new key or with a version check |
| Blobs writes | `onlyIfNew` and `onlyIfMatch` (ETag) give conditional writes; otherwise last write wins | Room creation with `onlyIfNew`; joins and team switches as compare-and-swap on the room record |
| Blobs access and regions | Reached through Functions, Edge Functions, build plugins or the CLI; site-wide stores default to `us-east-2` and need the region on every call; site-wide stores are never cleaned up automatically | The browser always goes through a function; we need a cleanup job for stale rooms |
| Blobs size limits | Keys up to 600 bytes, metadata up to 2 KB, objects up to 5 GB | An SDP blob of a few KB is far below the limits |
| [Functions limits](https://docs.netlify.com/build/functions/configuration/) | Synchronous 60 s, scheduled 30 s, background 15 min; 6 MB buffered payloads | Fine for short signaling requests and a scheduled cleanup; useless for a long-lived game loop |
| [Credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) | Web requests 2 credits per 10,000; function compute 10 credits per GB-hour; bandwidth 20 credits per GB. Free plan: 300 credits/month as a hard cap (sites pause); Personal $9 for 1,000; Pro $20 for 3,000 ([pricing](https://netlify.com/pricing.md)) | Signaling is cheap; the hard cap on Free is the real risk at launch |
| [Netlify Server](https://docs.netlify.com/build/server/) | Long-lived Node process with HTTP, WebSockets and SSE; Early Access until GA on January 7, 2027; up to 3 instances on Pro, 1 on Free/Personal; scales to zero after about 5 idle minutes; small 1 GB instance = 3 credits/hour ([pricing](https://www.netlify.com/changelog/2026-12-08-netlify-server-pricing/)). UDP is not documented | A good later home for WebSocket signaling; not a home for a WebRTC (UDP) game server |

### Signaling flow through Blobs

1. The room creator calls a function that writes the room record with `onlyIfNew` (score target, sides, players, host id, created-at in metadata).
2. Joiners and lobby changes (pick or switch side) use `onlyIfMatch` on the room record, retrying on conflict, so two players cannot take the same slot.
3. When the match starts, each guest writes one offer for the host under a new key such as `rooms/<room>/sdp/<guest>/offer`, and the host writes the answer under its own new key.
4. Prefer non-trickle ICE: wait for ICE gathering to finish (or a short cap) and send one SDP with all candidates. Trickle ICE through Blobs would mean one write and one poll per candidate.
5. Clients poll a function every 0.5–1 s while in the lobby or connecting, then stop; game traffic never touches Netlify.
6. A scheduled function deletes rooms older than a set age, using `list()` with a prefix and the created-at metadata.
7. A function hands out short-lived TURN credentials so the TURN provider’s key stays server-side. TURN itself still comes from a separate provider such as Cloudflare Realtime TURN or coturn.

### Cost and latency (estimate)

- Each poll round trip adds about half the poll interval, and an offer/answer takes two round trips, so connecting should take roughly 2–4 s after the match starts. That is fine for a lobby, never for gameplay.
- A 6-player room polling once a second for a 2-minute lobby makes about 720 requests, about 0.15 credits of web requests, plus a little function compute. Even the Free plan’s 300 credits covers on the order of 1,000 such rooms a month, before static asset bandwidth.

### Abuse and safety

- Validate room ids, cap SDP size (a few KB), cap players per room at 6 and per side at 3, and reject writes to rooms the caller is not in.
- Keep the room record free of personal data; players are anonymous ids with a display name.
- On the Free plan, a flood of requests can burn the 300 credits and pause the whole site, so a paid plan or request limits are needed before a public launch.

### What Netlify changes in the topology

- **Netlify-only:** the room creator’s browser is the authoritative listen host, reached by the other players over WebRTC. It costs nothing extra but inherits the listen-host risks above: hidden-tab throttling, host advantage and cheating, and the match ending if the host leaves.
- **Netlify + game server elsewhere:** Netlify keeps hosting the site, lobby and signaling, and the authoritative Node WebRTC server runs on a host that allows inbound UDP. The shared simulation makes this a deployment change, not a rewrite.

### Alternatives for signaling

| Option | Join latency | Extra infra | Notes |
| --- | --- | --- | --- |
| Netlify Functions + Blobs (polling) | About 2–4 s | None | Matches the Netlify plan; needs strong reads, cleanup and request limits |
| Netlify Server with WebSockets | Sub-second | None beyond Netlify | Early Access until January 7, 2027; up to 3 instances without documented sticky sessions, so room state must still live in Blobs; billed per instance-hour |
| A small WebSocket service elsewhere (for example the future game server) | Sub-second | One more service | Natural once a dedicated game server exists |
| PeerJS with its PeerServer | Sub-second | Self-host PeerServer, or rely on a public one | Easy prototype; less control over rooms and teams |

## Room links, join codes and friends on Netlify

Version 1 can do all of this with Netlify Functions, Blobs and Netlify Identity, and no long-running server: anonymous guests join by link or code, and an optional one-click account keeps the friend list across devices. Presence and invites work by heartbeat polling, so “friend is online” and invites arrive within seconds to a minute rather than instantly.

### Identity

| Option | How it works | Pros | Cons |
| --- | --- | --- | --- |
| Anonymous guest | A function issues a random player id and a signed token, stored in the browser | Zero friction: open the link and play | Lost when browser data is cleared or on another device; weak basis for friends |
| [Netlify Identity](https://www.netlify.com/knowledge-base/how-to-add-user-login-to-a-netlify-site-with-identity/) | Email/password or Google, GitHub, GitLab, Bitbucket (and Facebook per [@netlify/identity](https://cdn.jsdelivr.net/npm/@netlify/identity@1.2.0/README.md)); functions call `getUser()` to verify the caller | Included with unlimited users on credit-based plans; native to Netlify | Netlify announced its deprecation, then reversed it on February 19, 2026 ([forum summary](https://answers.netlify.com/t/netlify-identity-is-staying-feb-2026-reversal-what-changed-whos-affected-and-how-to-proceed/162733)); magic links are not documented |
| Auth0 or another external provider | Netlify’s Auth0 extension or a similar service | Mature, many providers | Another vendor and its pricing |

Recommended: guest first, with a “Save my friends” upgrade to a Netlify Identity account via Google or GitHub that keeps the same player id. Only signed-in players can add friends, so friend lists never live on a single browser.

### Room links and join codes

- **Code format:** 6 characters from an alphabet without look-alikes (no 0/O, 1/I/L), such as `K7QF3M`. A 31-character alphabet gives about 887 million codes. The function creates the room with `onlyIfNew` and retries on a collision.
- **Link:** `https://<site>/r/K7QF3M`, served by a Netlify redirect to the single-page app, which opens the lobby for that room. The share button uses the Web Share API on phones and copies the link elsewhere.
- **Expiry:** a room lives while its lobby or match is active, then a scheduled function deletes it, for example 30 minutes after the match ends or after 2 hours idle. The code then becomes reusable.
- **Joining:** by link, by typing the code, or from a friend’s “Join” button. Rooms are private by default; a public room list is a separate decision.

### Friends

- **Adding:** three paths: a short friend code shown on the profile (for example `GAUCHO-4XK9`), a friend-invite link, and “Add” next to anyone you just played with on the results screen.
- **Requests:** a request is a new key `friends/requests/<to>/<from>`; accepting writes one key per direction, `friends/<a>/<b>` and `friends/<b>/<a>`. One key per friendship edge avoids two players overwriting one shared list, and `list()` with a prefix returns a player’s friends.
- **Storage:** a strong-consistency site-wide store, always reached through a function that checks the caller with `getUser()`.

### Presence and “join friend” without a server

- **Heartbeat:** while the game is open, the client calls a function every 30–60 s, which writes `presence/<player>` with last-seen time and, if the player allows it, the current room code.
- **Online status:** the friends screen reads each friend’s presence record; “online” means seen in the last 90 s, “in a match” means a room code is set.
- **Join friend:** the “Join” button uses the room code from presence and goes through the normal join flow, so room capacity and side limits still apply.
- **Invite to my room:** writes `invites/<friend>/<room>`; the friend sees it on the next poll. Polling every 10 s while in menus keeps invites quick, and Netlify Server WebSockets could push them after its GA.
- **Cost (estimate):** one heartbeat a minute is 60 requests per player-hour, so 1,000 player-hours a month is about 60,000 requests, roughly 12 credits.

### Privacy and abuse basics

- Show display names and friend codes only, never emails; presence is visible only to accepted friends, and players can hide it.
- Friendship needs both sides to accept; players can remove and block; cap friend requests per player per day and failed code attempts per IP to stop code guessing.
- No free-text chat in version 1 (quick phrases at most), which avoids most moderation work; filter display names.
- Offer “delete my account”, which removes the player’s keys (profile, friends edges, presence, requests).

## Player name and character customization

For the demo, each side gets one rigged base character with swappable parts on a shared skeleton plus colour slots from a fixed palette. Each player saves a name and two loadouts, one gaucho and one alien, and the game uses whichever matches the side they pick.

### Customization techniques in Three.js

| Technique | What it changes | Demo fit |
| --- | --- | --- |
| Colour and material swaps | Tint of poncho, chiripá, hat band; alien skin, armour and energy glow | Yes: cheapest, one material parameter per slot |
| Modular parts on one skeleton | Gaucho: hat (sombrero, boina, chambergo), poncho, facón handle, boots. Alien: head crest, eyes, armour plates, backpack | Yes: all parts are skinned to the side’s single skeleton, so every part plays the same animations; parts are shown or hidden ([three.js forum](https://discourse.threejs.org/t/sharing-a-skeleton-between-different-skinned-meshes/61189)) |
| Material variants in the file | Named colourways stored inside one glTF | Optional: `KHR_materials_variants` needs a separate plugin for GLTFLoader ([three.js docs](https://threejs.org/docs/pages/GLTFLoader.html)); plain palette tinting does the same job |
| Morph targets | Body proportions, face shape sliders | Not for the demo: costly to author and every clothing part must follow each shape |
| Decals and patterns | Poncho stripes, alien markings | Later |

### Asset pipeline

- Model in Blender: one `.glb` per side holding the base body, every part on the same skeleton (hidden by default) and the shared animations.
- Watch the axis conversion when exporting (Blender is Z-up, glTF is Y-up); the forum thread above shows the distortions it causes.
- Compress with meshopt or Draco and KTX2 textures; GLTFLoader supports all three once their decoders are set ([three.js docs](https://threejs.org/docs/pages/GLTFLoader.html)).
- A small catalog file lists the valid part ids and palette per side; the game, the lobby UI and the host’s validation all read it.

### How the loadout is stored and synced

- **Data:** a compact versioned record, for example `{ v: 1, gaucho: { hat: "chambergo", poncho: "rayado", colors: [3, 7, 1] }, alien: { crest: "tri", eyes: "four", colors: [5, 2] } }`, with palette indices instead of free colour values. It is about 100–200 bytes.
- **Storage:** guests keep the profile in the browser and in a `profiles/<player>` blob tied to their guest id; signed-in players keep it in the same blob under their account, so it follows them across devices. This depends on the account decision above.
- **Lobby:** when a player joins or switches side, the room record stores their name and the loadout for the chosen side, so everyone sees the characters in the lobby.
- **Match start:** the host (or server) sends one reliable “match start” message with every player’s name, side and loadout. Late joiners get the same data on the reliable channel. Nothing about appearance travels in per-tick snapshots.
- **Validation:** the host or server rejects unknown part ids and falls back to the default look; customization is cosmetic only and never changes hitboxes, so it cannot be used to cheat.

### Name rules and moderation basics

- 3 to 16 characters; letters (including ñ and accents), digits, spaces, `_` and `-`; normalise Unicode and collapse spaces.
- Names need not be unique: display them with the short friend tag (for example `Bert#4XK9`) so friends can tell people apart.
- Filter against a blocklist in Spanish and English when the name is saved, in the function, not only in the browser.
- Players can report a name; a reported or blocked name falls back to “Gaucho” or “Alien” plus the tag until changed.

### Demo scope

- Name entry on first launch, editable later.
- Per side: one base body, 3–4 part slots with 3 options each, and 2–3 colour slots from an 8-colour palette.
- A preview screen with a rotating character, a randomise button, and a tab per side.
- Out of scope for the demo: body sliders, unlockable or paid cosmetics, emotes and imported images.

## Recommended stack and architecture

Stay on Vite + TypeScript + Three.js, deploy on Netlify with Functions + Blobs for lobby and signaling, and put the whole game rule set in one shared TypeScript package. For the demo (decided), that package runs as the authority in the room creator’s browser, inside a Web Worker; a player-run Node host with the same code is a later option.

*Diagram: Every player connects directly to the host's browser (recommended architecture · client, server, signaling, TURN)*

Other players' browsers (1 to 5: gauchos vs aliens)\
Three.js renderer · WebGPU or WebGL 2, debris\
Shared TS simulation · prediction + interpolation\
Rapier + three-pinata · physics and fracture\
Host browser (room creator, no server)\
Shared TS simulation · Web Worker, 60 Hz tick\
WebRTC endpoint · browser RTCPeerConnection\
Netlify Functions + Blobs · lobby + signaling, \~1 s polling\
TURN relay · free tier, only if no direct path\
unreliable: inputs 60 Hz, snapshots 30 Hz\
reliable: kills, destruction, rounds\
setup only

The dashed lines are used only to connect: signaling swaps connection details, and TURN carries traffic only for players who cannot reach the server directly.

| Layer | Choice | Why |
| --- | --- | --- |
| Build and language | Vite + TypeScript | Already used in Horizon Shelter; one language for client, server and tests |
| Rendering | Three.js (WebGPURenderer with WebGL 2 fallback) | Reuse of existing code and skills |
| Physics | Rapier (`@dimforge/rapier3d`) | WASM, deterministic, snapshot support; same engine on client and server |
| Destruction | three-pinata, pre-fractured modular arena pieces | Server sends “module X broke with seed Y”; clients spawn debris locally and treat it as cosmetic |
| Simulation | Shared TS package, fixed 60 Hz step, plain data state | Same code predicts on the client and decides on the server |
| Transport | WebRTC DataChannels: one unreliable/unordered, one reliable/ordered | Meets the WebRTC requirement without TCP stalls |
| Server WebRTC | Demo (decided): the room creator’s browser, simulation in a Web Worker, with host migration. Later option: a player-run Node host with node-datachannel | No server to pay for, and Netlify runs no UDP game server anyway; a small transport interface keeps the Node host a packaging change |
| Signaling and lobby | Netlify Functions + Netlify Blobs (strong reads, polling), behind a signaling interface | Fits the Netlify deploy with no extra service; swap to WebSockets later without touching game code |
| NAT fallback | Public STUN plus a free-tier TURN (Cloudflare Realtime TURN: 1,000 GB a month free; or coturn) | Covers UDP-blocked players cheaply |
| Netcode model | Client prediction, snapshot interpolation, host rewind for hits | Standard for shooters; no rollback |

**How this fits BranchValet:** the shared simulation, the transport interface, the server, and each gameplay system (movement, weapons and mods, destruction, rounds) are separable modules, so they split cleanly into GitHub issues for coding agents. A first spike should prove the network: Blobs signaling, a browser host with its simulation in a Web Worker (including with the host tab hidden), 5 bot clients, simulated loss and latency, host migration, and measured bandwidth against the estimates above.

## Open decisions

1. **Authoritative simulation (decided December 27, 2026):** the room creator’s browser hosts the demo, with host migration; see Decisions. Still open: whether and when to offer the player-run Node host.
2. **Netlify plan:** Free has a hard 300-credit cap that pauses the site when used up; Personal ($9, 1,000 credits) or Pro ($20, 3,000 credits) before any public launch.
3. **Signaling transport:** Functions + Blobs polling now, and whether to move to Netlify Server WebSockets after its January 7, 2027 GA or to the game server’s own WebSocket.
4. **Polling and ICE:** poll interval (0.5 or 1 s) and non-trickle ICE (one SDP with all candidates) versus trickle.
5. **Accounts:** guests only for rooms and a Netlify Identity account required for friends (recommended), accounts for everyone, or device-bound friends for guests; and which logins (Google, GitHub, email/password).
6. **Adding friends:** friend code, invite link, “add from last match”, or all three.
7. **Presence and invites:** heartbeat interval (30 or 60 s), menu polling for invites (about 10 s), and whether friends can join a match already in progress.
8. **Room codes:** length (6 characters recommended), expiry after the match or idle time, and whether a public room list exists.
9. **Communication:** no chat, quick phrases, or free text (which brings moderation).
10. **Customization scope:** how many part slots and options per side, and whether colours come from a fixed palette (recommended) or a free picker.
11. **Alien silhouettes:** one alien body with parts, or several body types, each needing its own rig and animations.
12. **Names:** unique names, or free names shown with a tag (recommended); length and allowed characters.
13. **Art source:** who makes the gaucho and alien models and parts (Bert, a contractor, licensed asset packs or generated assets), and the licence terms.
14. **Camera:** first-person like the reference, or third-person, which makes facón and bola fights easier to read, hides latency better and shows off the player’s own customization.
15. **Alien demo weapon:** fire rate, range, damage, and whether it is a hitscan beam or a visible, dodgeable bolt.
16. **Shotgun tuning:** pellet count, spread, damage falloff and reload, against the alien weapon’s range.
17. **Bola balance:** how long “entangled” lasts (root or slow), its cooldown, and whether teammates can free a caught player.
18. **Side balance:** health and speed per side, whether gauchos can pick up alien weapons in multiplayer (as in the intro), and whether sides swap halfway through a match.
19. **Uneven teams:** a handicap for the smaller team (damage, health or respawn time) or none; and whether sides must differ in size at most by one.
20. **Match rules:** respawn delay and spawn protection, joining mid-match, and what happens when a player leaves or the host leaves.
21. **Destruction scope:** cosmetic debris only, or gameplay-relevant destruction (cover, line of sight, paths) synced as host or server events.
22. **Demo order:** ship the offline intro (part one) first, then multiplayer, or build both in parallel.
23. **TURN provider:** Cloudflare Realtime TURN (1,000 GB free, then $0.05/GB) or self-hosted coturn, with credentials handed out by a Netlify Function.
24. **Target devices:** desktop only, or mobile browsers too, which caps tree density, debris and draw calls.
25. **Repository:** a new repo or a fork of Horizon Shelter’s tooling, and whether BranchValet issues start with a networking spike (Blobs signaling + browser host + 5 bots + packet loss) before gameplay work.

## Sources

Pages opened for this research; some fetches returned stored copies from late 2026.

- [VOID/BREAKER on Steam](https://store.steampowered.com/app/2615540)
- [VOID/BREAKER launches November 4 (Gematsu)](https://www.gematsu.com/2026/10/void-breaker-launches-november-4)
- [How Void/Breaker’s destruction combat uses PS5 features (PlayStation Blog)](https://blog.playstation.com/2026/06/24/how-roguelite-shooter-void-breakers-destruction-combat-uses-ps5-features/)
- [Void/Breaker review (Game Informer)](https://gameinformer.com/review/voidbreaker/chaos-is-the-point)
- [Delivering a destruction spectacle in VOID/BREAKER (Havok)](https://www.havok.com/blog/delivering-a-destruction-spectacle-in-void-breaker/)
- [VOID/BREAKER preview (PC Gamer)](https://www.pcgamer.com/games/fps/battle-an-endless-cycle-of-evil-machines-in-this-roguelite-fps-with-infinite-weapon-customization-and-total-environmental-destruction)
- [Showcase: Venge.io (PlayCanvas forum)](https://forum.playcanvas.com/t/showcase-venge-io/13609)
- [The journey of a multiplayer FPS with PlayCanvas (MiniRoyale.io)](https://forum.playcanvas.com/t/the-journey-of-multiplayer-fps-game-with-playcanvas/10122)
- [Multiplayer shooter made with PlayCanvas and Colyseus](https://forum.playcanvas.com/t/multiplayer-shooter-made-with-playcanvas-and-colyseus/38435)
- [Shell Shockers (Wikiwand)](https://www.wikiwand.com/en/articles/Shell_Shockers)
- [Wizard Masters (Babylon.js forum)](https://forum.babylonjs.com/t/wizard-masters-a-3d-spell-based-shooter-game-released/56076)
- [Bullet Force Multiplayer (CrazyGames)](https://crazygames.com/game/bullet-force-multiplayer)
- [Three.js first-person games thread (Krunker mention)](https://discourse.threejs.org/t/what-are-other-awesome-first-person-games-made-with-three-js-besides-gorescript-and-xibalba/1655)
- [Three.js RapierPhysics addon](https://threejs.org/docs/pages/RapierPhysics.html)
- [Rapier JavaScript determinism guide](https://rapier.rs/docs/user_guides/javascript/determinism)
- [three-pinata README](https://cdn.jsdelivr.net/npm/@dgreenheck/three-pinata@2.0.1/README.md)
- [Havok for the Web README](https://cdn.jsdelivr.net/npm/@babylonjs/havok@1.3.12/README.md)
- [WebGPU is now supported in major browsers (web.dev)](https://web.dev/blog/webgpu-supported-major-browsers)
- [Godot WebRTC networking docs](https://docs.godotengine.org/en/4.5/tutorials/networking/webrtc.html)
- [bevy\_matchbox docs](https://docs.rs/bevy_matchbox)
- [Snapshot interpolation (Gaffer on Games)](https://gafferongames.com/post/snapshot_interpolation)
- [Large data channel messages (Mozilla)](https://blog.mozilla.org/webrtc/large-data-channel-messages)
- [Timer throttling in Chrome 88](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)
- [WebRTC usage stats, callstats.io data (webrtcHacks)](https://webrtchacks.com/usage-stats/)
- [Cloudflare Realtime pricing](https://developers.cloudflare.com/realtime/pricing/)
- [geckos.io on GitHub](https://github.com/geckosio/geckos.io)
- [PeerJS on npm](https://npmjs.com/package/peerjs)
- [NetplayJS on npm](https://www.npmjs.com/package/netplayjs)
- [Colyseus docs](https://docs.colyseus.io/)
- [WebTransport is now Baseline (WebRTC.ventures)](https://webrtc.ventures/2026/04/webtransport-is-now-baseline-what-it-means-for-real-time-media/)
- [DataChannel multiplayer game (webrtcHacks)](https://webrtchacks.com/datachannel-multiplayer-game/)

* [Netlify Blobs docs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/)
* [Netlify Functions configuration and limits](https://docs.netlify.com/build/functions/configuration/)
* [How credits work (Netlify)](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/)
* [Netlify pricing](https://netlify.com/pricing.md)
* [Netlify Server docs](https://docs.netlify.com/build/server/)
* [Netlify Server real-time docs](https://docs.netlify.com/build/server/real-time/)
* [Netlify Server limits](https://docs.netlify.com/build/server/limits/)
* [Netlify Server GA date and pricing](https://www.netlify.com/changelog/2026-12-08-netlify-server-pricing/)
* [How to add user login with Netlify Identity](https://www.netlify.com/knowledge-base/how-to-add-user-login-to-a-netlify-site-with-identity/)
* [@netlify/identity README](https://cdn.jsdelivr.net/npm/@netlify/identity@1.2.0/README.md)
* [Netlify Identity is staying (community forum summary)](https://answers.netlify.com/t/netlify-identity-is-staying-feb-2026-reversal-what-changed-whos-affected-and-how-to-proceed/162733)

- [GLTFLoader (three.js docs)](https://threejs.org/docs/pages/GLTFLoader.html)
- [Sharing a skeleton between skinned meshes (three.js forum)](https://discourse.threejs.org/t/sharing-a-skeleton-between-different-skinned-meshes/61189)
