# OATHBOUND

A browser-based, offline, single-player third-person 3D RPG set in **Halcyon**, a walled city by a dead lake, a hundred years after **the Quieting** took the old world's power, radios and trains.

The ones who stayed made promises to each other in the dark, and the promises became the five **Houses**. Each is named for the one virtue it swore to, and each remembers the night it was founded:
- **Temperance** (restraint): *Take less. Leave enough.* In the Tally Winter the granary keepers took no more than the youngest child, and three starved holding the keys. Temperance runs the ration halls and the Council. They wear undyed wool and a knotted cord for every debt they've forgiven. Their second book, the one that counts people, is kept locked.
- **The Steadfast** (endurance): *Hold until morning.* The night the Wall closed, forty climbed it with lamps; thirty-one came down at dawn. Every Steadfast stands a Long Night alone on the Wall, and they live in the Hollow, the old quarry under it. In a hundred years none of them has been past it.
- **Acumen** (insight): *Mend what is broken. Know why it broke.* In the Turbine Year they rebuilt the lake turbines from salvage and gave the city its light back. They keep the power, the archive and the drones, and the Loomhouse, where every seventeen-year-old sits **the Reading** inside the Loom they built.
- **Veracity** (truthfulness): *Say it, sign it, stand by it.* After the Pump Riot, when one shouted lie killed two hundred people, a schoolteacher set a book on a table in the square. They keep the Register, the hearings and the Daily Tell. Some pages are sealed.
- **Concord** (harmony): *Settle it in the field.* They walked out into the ash in the second spring with seed in their pockets, and they feed the city still. Every quarrel goes to the circle under the orchard trees, and some say the bread helps keep it calm.

Those who never swear, or are sent away, are **the Unsworn**.

The Reading is supposed to tell you who you are. Yours comes back empty: you're a **Blank**. That's dangerous, because the Reading doesn't measure people. It writes them. Somebody in the Loomhouse has been finding the people it can't write, and Halcyon has started finding them in chalk circles in the road.

**Build 1** is Reading Day. You create a character, arrive at the Loomhouse, talk to thirty scheduled people, pick up side quests, sit the Reading (three playable visions) and get your result.

**Build 2** is home for the night, then **Oathday** in the Hub. On the Oath Stair stand the inker's stone and five pots of ink, one in each House's colour. You bare your wrist, take your House's band, inked round it for good, and your name goes in the Register under it. That is the Banding, and it is why they call it being oathbound. The people you met on Reading Day swear too, some of them because of you. Then your first hour in that House. For the Steadfast, that's a run for the Wall tram, a jump onto a watchtower roof, and the drop into the Cistern under the Hollow. The other four Houses each have their own arrival.

**Build 3** is your novitiate. In **the Steadfast** the compound is a place you sleep, eat and train in, with a class of eight novices and an instructor on daily schedules. Stage One is three days of hand-to-hand, the range, knives and the bags, ranked on a board. Around the training are the Needle's line-check, a knife lesson, an ambush at the rift, the cut, and your first Long Night. **Veracity, Acumen, Temperance and Concord** each get a first week built around what that House does:
- **Veracity:** a hearing, then truthwater in front of everyone.
- **Acumen:** two lab puzzles, then a night errand into your instructor's office.
- **Temperance:** a supply run where there is never enough, then a sealed envelope carried past a curfew patrol.
- **Concord:** a water dispute to settle, a culvert to dig out, and the bread at supper.

In every House, what your Reading really said catches up with you.

**Build 4** opens the city. From the Loomhouse's gate on Shore Street you can walk all of Halcyon: out past the last streets into Concord's fields, and all the way to the Wall. Each sector looks like the House that lives there:
- the grey Temperance rows
- Acumen glass
- Veracity's offices
- the Steadfast warehouses
- the Unsworn ruins

People walk the pavements and cross on the signal. Traffic keeps to its lanes, and the day turns from dawn to the curfew. **T** lets you wait anywhere you're free to.

**The Chalk Year** is the story that runs through it all: six dead, a curfew, a sky full of drones, and the Continuity Act, which would let the Loomhouse hold a general Reading of the whole city "to restore calm". The case you work depends on your House. The ending depends on what you bring to the Hearing.

## Modes

Besides the story, **Main menu → Modes** has quick runs that never touch your saves. Their records are kept on their own.

- **Hunted.** the Loomhouse has your name. From twenty to ten until dawn, the Order comes in eight waves, an hour apart: first the patrols, then the drones, then every squad in the sector. Break contact between waves to score. If they take you, the run is over; reach dawn and you made it. Your best score is kept.
- **Challenges.** Straight to one thing:
  - any of the street runs, for bronze, silver or gold against the clock
  - a bout against any name on the Ring's board
  - a Ring Raid match on the old pier

Everything is built from HTML, CSS, JavaScript and Three.js. There is no build step, no npm, and no framework. All textures, characters, sounds and music are generated procedurally at runtime.

---

## Run instructions

**Option A: double-click.** Open `index.html` in a desktop browser. The game runs straight from `file://` because the scripts are classic `<script>` tags on a global `DV` namespace, not ES modules.

**Option B: local web server** (recommended if your browser restricts `file://`):

```bash
cd Divergent-The-Choosing  # (the folder you cloned)
python3 -m http.server 8000
# then open http://localhost:8000
```

Requirements:
- A current version of Chrome, Edge, Firefox or Safari, with WebGL enabled.
- No internet connection. Three.js r149 is included at `js/lib/three.min.js`. If that file is missing, `index.html` falls back to the jsDelivr CDN.
- **The main menu's theme song** streams from SoundCloud (or YouTube, if SoundCloud won't play it), so it needs a connection and the page served (Option B). Opened from disk or offline, the menu plays its own synth music instead. To play a copy of your own offline, put it in `assets/audio/` and set `MENU_THEME.file` in `js/core/config.js`.

Saves, settings and autosaves live in the browser's `localStorage` under the `divergent_b1_` prefix. To wipe them, clear site data for the page.

---

## Controls

| Key | Action |
|---|---|
| **Main menu** | ↑ ↓ (or W S, Tab) choose, **Enter** to go; ← → step through the Houses' highlights, or click a bowl; **Esc** closes Settings, Load and Credits. Click anywhere (or press a key) for the theme song |
| **W A S D** / arrow keys | Move (relative to the camera) |
| **Mouse** | Orbit the camera. Click the game to capture the mouse, or hold a button and drag |
| **Mouse wheel** | Zoom the camera |
| **Shift** | Run (uses stamina) |
| **Space** | Jump (uses stamina; you can't jump when you're winded) |
| **C** | Crouch / sneak. Slower, and staff don't hear you coming. Shift or C stands you back up |
| **E** | Interact: talk, take, sit, open, examine. Also advances dialogue |
| **Tab** | RPG menu: Character · Skills & Perks · Houses · Journal · Inventory · Codex · Map. **1–7** jump to a page, **Q / E** turn pages, **arrows** move inside one, **Enter** spends a point, learns a perk, uses an item or crafts |
| **M / J / I** | Open the RPG menu on Map / Quests / Inventory |
| **T** | Wait, anywhere you're free to (not in a story scene). Pick how long (← →), or a time ("until the call", "until lunch", "until the evening"), and press Enter. The day goes by in a time-lapse; Esc stops it. A call to training, the PA calling your name, or anyone who needs you stops it early. Waiting won't take you past midnight: for the night, go to bed |
| **Map (Tab → Map)** | **Local** for the building you're in, **City** for the whole city. Wheel or **+ / −** to zoom, drag to pan, **Fit** to see it all, hover for names |
| **Shops** | At a shop door in the city (its name on the fascia, OPEN or CLOSED in the door), **E** to go in. Talk to whoever is behind the counter: **Let me see what you have** opens the trading panel (↑ ↓ pick, ← → their shelves / your bag, **E** or Enter buy or sell, Esc done; or click). Walk back out through the door (or **E** at it) for the street |
| **Circle Line** | At a station entrance in the city (the lit roundel over a doorway), **E** to go down. Walk through the gates; board when the doors open. **E** at a seat to sit, **E** at a pole or under the rail to hold on; move to stand or let go. Up the stairs (**E** at the foot) to come out at that station |
| **In dialogue** | Point at a response with the in-game cursor and click (or scroll / ↑↓ and press E or Enter). 1–9 also work. The mouse stays captured, so you never need to click back into the game |
| **Menus** | The Tab menu, waiting, reading and banners keep the mouse captured and show the game's own cursor. Turn **Settings → In-game cursor** off to use the system cursor instead |
| **Clock speed** | **Settings → Clock speed**: an in-game hour takes 6 real minutes by default, 12 on slow or 3 on fast |
| **`** (dev menu on) | The developer menu, for testing. Turn it on at the bottom of **Settings → Developer**. It opens with the key under Esc, or from **Pause → Developer** |
| **Space (held)** | At Oathday: hurry the names along |
| **Esc** | Pause menu (Resume, Save, Load, Settings, Controls, Quit) and close windows |

**Fights and training (Build 3).** During a fight, training or any other hands-on activity, the activity takes the controls and shows its keys along the bottom of the screen.

| Key | In a fight |
|---|---|
| **LMB** / **J** | Jab: fast, cheap, low damage |
| **RMB** / **K** | Cross: slower and heavier. The rear hand drawing back is the tell |
| **F** / **L** | Kick: heaviest, longest wind-up. The knee coming up is the tell |
| **Shift** (hold) | Block. It drains stamina, and a kick can break it |
| **Space** + a direction | Dodge: a short slip with invulnerability frames |
| **Q** (hold) | Yield |

| Activity | Keys |
|---|---|
| The range | Mouse to aim, LMB to fire, hold RMB for the sights, hold Shift to hold your breath |
| The knife wall | Hold LMB to wind up, release to throw |
| The bags | Strike on the called beat (jab, cross, kick), and block when the bag swings back |
| Veracity's interview | Watch him while he talks. LMB/E challenges a statement, then 1–3 picks the evidence. RMB/Space lets it stand |
| The draught | Hold Space to clench your jaw. Once you've held long enough, E says something else |
| Acumen's benches | 1/2/3 to pick up a flask and pour it into another. On the relay board: WASD to move, E/Space to flip |
| Concord's culvert | Space or LMB to strike while the swing is in the band |

All of these are also listed in-game under **Pause → Controls**.

---

## Character, perks and Houses

**Experience** comes from quests, places you discover (a room, a sector of the city), checks you pass in conversation (harder ones pay more), fights won or lost, the drills and trials of novitiate (once a day each), reading, the Codex, and things off the path (a Circle Line ride, a stallholder's gift, a lock picked, something made at the workbench). **Tab → Journal → Experience** lists every source. There are twenty levels; each brings an attribute point and a perk point (two at levels 5, 10, 15 and 20), and a fanfare.

**Perks.** Every skill has a tree of three tiers, opened at skill 25, 40 and 60 (skills still grow by use). Each of the five Houses has a tree opened by your **standing** with it: members start two ranks ahead, and those raised in a House one rank, until they choose another. A sixth tree, **Blank**, opens when your Reading result is inconclusive. Some of what they do: Steadfast sprint further and roll out of falls; Acumen read a person's disposition to the number, bypass card readers and craft tonics; Veracity see a lie marked in the dialogue window with the tell that gave it away, and can call it out; Temperance are trusted, given plenty, and overlooked by the Order Office; Concord talk hostile people down and gather healing herbs every morning; the Blank see choices nobody else is offered and can slow a night trial by breathing through it.

**Standing.** Each House has a title for you at every tier (the Steadfast: Outsider, Hopeful, Daredevil, Brave… Veracity: Witness, Plain Speaker, Truth-Veracity…), shown on the Houses page with its manifesto. Respected standing helps your checks with that House's people; distrust hurts them; Liked or better opens a House's own way of talking in conversation. **Transfer** at Oathday and the perks of the House you were raised in go dormant until you earn your standing back with them.

**The Codex** fills with lore as you play: the five manifestos (once you know a House), the test, the city's places, novitiate, and every document you've read.

---

## Project structure

```
index.html                 Entry point: root containers + ordered <script> tags
css/style.css              Early-2000s RPG UI theme (bevelled panels, serif headings, HUD, menus)
js/
  main.js                  Boot: THREE/WebGL checks, starts DV.Game
  lib/three.min.js         Three.js r149 (MIT, see THREE_LICENSE.txt)
  core/
    utils.js               DV.U math/time/DOM helpers, seeded RNG, DV.Events bus
    config.js              Tunables (speeds, camera, LOD, save slots) + persisted DV.Settings (incl. clock speed)
  data/                    Pure data, no engine code
    factions.js            Six Houses: descriptions, colours, clothing palettes; skin/hair/eye palettes
    rpg.js                 Attributes (STR AGI INT PER CHA RES), skills, XP curve, upbringings
    items.js               Item database (clothing, consumables, quest, misc), and each item's value in scrip
    shops.js               Build 7: the eight shops: where their doors are, hours, keepers and their lines,
                           stock, what they buy back, odd jobs, the people browsing
    factions.js            Six Houses: descriptions, colours, clothing palettes; skin/hair/eye palettes; standing titles
                           per tier (and members' titles); each House's manifesto
    rpg.js                 Attributes (STR AGI INT PER CHA RES), skills, XP curve (20 levels), points per level,
                           the table of experience sources, upbringings
    perks.js               Perk trees: three tiers for every skill, one per House, and Blank; each perk's mods
                           (the named numbers the game's systems read); Acumen's workbench recipes
    codex.js               The Codex: lore entries and what opens each one
    items.js               Item database (clothing, consumables, quest, misc)
    citymap.js             Build 4: the city's one shared map (avenues and streets by name, the sectors,
                           landmarks, every family's home, the Wall) — the city, the HUD and the map read it
    npcs.js                30 NPC definitions: identity, look, personality, access, schedules, dialogue id
    npcs_dauntless.js      Build 3: the Steadfast compound's 19 people, with schedules per day
    quests.js              Quest definitions (main + 6 side quests), objectives, rewards
    barks.js               Greetings, NPC↔NPC conversation lines, PA announcements
    dialogue/
      ambient.js           Tier-1 dialogue generator (builds a tree from an NPC's `lines`)
      staff.js             Handwritten staff trees (guard, receptionist, director, nurse, custodian…)
      candidates.js        Candidate trees (Jenna, Daniel, Lucy, Nate…)
      juno.js              The technician: briefing, draught, results, inconclusive branch
      sims.js              Simulation choice scenes (every choice carries hidden Reading weights)
      dauntless.js         Build 3: the instructor, the class, the members (tattoos, the zip line…)
  engine/                  Reusable engine layer (knows nothing about the story)
    textures.js            ~60 procedural canvas texture painters, signs, emblems, posters
    materials.js           Material cache, PS1 vertex-snap "wobble" shader patch
    geometry.js            StaticBatch: merges level geometry per material, bakes lighting to vertex colours
    collision.js           AABB spatial hash, circle push-out, camera raycasts
    navigation.js          Grid A* with door/lock edges, wall-proximity cost, path smoothing
    props.js               ~70 parametric prop builders (desks, lockers, vending, consoles, trees, buses…)
    vehicles.js            Build 4: low-poly vehicles (bus, saloon, hatchback, van, pickup, jeep), one draw
                           call each, and the vertex-coloured mesh builder they share
    arms.js                Build 4: the pistol, the carbine and the throwing knife, built the same way
    props_street.js        Build 4: the bus shelter, stop and street signs, hydrants, news boxes, kerbs, road paint
    roads.js               Build 4: the road network: junctions, their kerbs, and their signals' cycle
    streetkit.js           Build 4: street furniture along every kerb in 96 m chunks near you (lamps, trees,
                           benches, planters, bollards, bike racks, meters, mailboxes, phone booths, works
                           on the pavement, signs at the corners, parked cars), solid, darkening with the
                           hour; the lamps' glow at night; road markings and the traffic signals
    physics.js             Loose things (bins, newspaper boxes, cones, crates, rubbish bags, cans, a ball): falling,
                           bouncing, resting on each other, pushed, kicked, knocked over, rolling, sleeping;
                           their own spatial hash; one mesh for all
    world.js               Zone definition → rooms, walls, doors, windows, lights, colliders, nav, spots;
                           indoor/outdoor fog blending
    city.js                The procedural city around a zone: street grid, towers, the Hub, the high line and its
    metrokit.js            Build 6: the station (hall, gates, platform, screen doors, tunnels) and the
                           three-car walk-through trains, baked and movable; the street entrances (one mesh)
                           train, the marsh and Ferris wheel, aerial haze, cloud deck and cloud shadows.
                           Build 4's walk mode: pavements, kerbs and shopfronts, each sector built its own way,
                           the landmarks, the Wall and its gate, solid buildings
    character.js           Procedural low-poly humans: skinned mesh, faces, hair, outfits, pose animation
    input.js               Keyboard/mouse, pointer lock with drag fallback
    audio.js               WebAudio procedural SFX, per-room convolution reverb, positional sounds,
                           soundscape layers, music, optional speech-synth PA
  game/                    Game systems
    state.js               The single serialisable save state (DV.State.data)
    clock.js               In-game clock (an hour every 6 real minutes by default; Settings → Clock speed)
    stats.js               Attributes, skills (practice-based), XP/levels, checks, buffs
    inventory.js           Add/remove/use/equip; DV.Wallet, ration scrip (Build 7)
    reputation.js          House reputation + per-NPC relationship and disposition
    inventory.js           Add/remove/use/equip
    reputation.js          House reputation and standing (tiers, titles, members), per-NPC relationship and disposition
    perks.js               Perks: what's open (skill level, standing, the result), learning, dormant perks after a
                           transfer, mod(key); dialogue hooks (checks, lies, seams, talking someone down, a House's tone),
                           Concord's herbs, the workbench
    quests.js              Quest framework: NOT STARTED → ACTIVE → UPDATED → COMPLETE / FAILED
    codex.js               The Codex at runtime: opens entries as their conditions come true, keeps what you've read
    dialogue.js            Dialogue engine: trees, conditions, checks, effects, memory, placeholders
    npc.js, npcAI.js       NPC runtime: schedules, pathing, spot claiming, queues, LOD, barks, conversations
    player.js, camera.js   Third-person controller and camera rig (orbit, collision, dialogue framing)
    aptitude.js            Hidden Reading scoring, blankness, result computation
    interaction.js         "What can I press E on" resolver
    story.js               Day script: PA calls, triggers, world actions (vending, coffee, lockpicks…)
    checkpoint.js          The security arch: badge checks, the barrier arm, NPCs queueing to show badges
    soundscape.js          What you hear where you stand: reverb, indoor/outdoor layers, accents, one-shots
    wildlife.js            Pigeon flocks, crows and gulls, blowing litter, flags flying in the wind
    citylife.js            Scenes on the pavements: stalls, a bread line, buskers, children, readers, arguments, crews, fires
    cityquests.js          The city's side quests: their people stood on the pavements (built when you're near),
                           the things you use out there, going out between cases and back (data: js/data/cityquests.js,
                           js/data/dialogue/city.js)
    lives.js               The city's people: a few hundred residents with homes in their own sector, jobs and a day
                           planned at dawn by the clock (work, lunch, errands, the evening, home by the curfew); the
                           near ones drawn and walked, the rest a timetable; they react to you, the Order, trouble, sirens
    weather.js             The odd shower off the lake, settled from the day (streaks round the camera, one draw call)
    order.js               Acumen's police: the Order Station's guards and vans, patrols, drones, stops, notice
    metro.js               Build 6: the Circle Line: the network and timetable, trains arriving, dwelling and
                           leaving, riding (the station slides past a train that holds still), the commuters'
                           rules, the PA, the entrances and the people using them up in the city
    shops.js               Build 7: the shops: their fronts on the buildings (one mesh), in and out, the
                           keepers' hours, buying, selling, jobs, the tattoo chair, closing time
    streetlife.js          Build 4: pedestrians by sector on the pavements and crossings, and traffic that
                           keeps right, queues, stops for you and honks
    extras.js              Build 4: the people a place is full of (the compound's members): sets by the hour,
                           standing, sitting, talking, walking their loop; solid, and they answer you
    chapter.js             Build 2 story chapters: scripted zones with actors, crowds, beat sequences,
                           cutscenes (letterbox, camera shots, the player as a puppet) and checkpoints;
                           a chapter can span several days (Build 3's House weeks)
    build2.js              The bridge from Reading Day: the bus home, your House choice, your parents
    district.js            Build 3: a living zone you stay in for days (the Steadfast compound): the
                           day's script, NPC schedules per day, sleeping, entering and leaving
    wait.js                Build 4: waiting (T) — the time-lapse, what stops it, what you'd miss
    freerun.js             Free-running: a course of moves (runs, vaults, leaps, rolls, climbs, flips) on true
                           arcs under gravity, and runners that take it
    activity.js            Build 3: hands-on play that takes over controls, camera and HUD for a while
                           and hands back a result (fights, training, the draught, the lab benches…)
    combat.js              Hand to hand: moves with tells, block, dodge, stamina, poise, stagger,
                           knockdowns, yielding, and an AI that guards, adapts, counters and feints
    training.js            The range (breath, recoil, moving targets), the knife wall, the bag drill
    initiation.js          Steadfast Stage One: the class, the day's training blocks, points, rankings, the cut
    fear.js                The fear engine: heart rate and panic, the ways out, awareness, scoring
    stagetwo.js            Steadfast Stage Two and Three: sessions in the chair, the Hollow board, the leaders,
                           the final ranking and the job
    stageone.js            The Steadfast district script: the days, the scenes, the knife lesson, the
                           ambush, the cut, the night trial's debrief
    firstweek.js           Build 3's other four Houses: the week's score sheet, days, standings, quests
    save.js                localStorage save slots (autosave + 6 manual)
    game.js                State machine and main loop; glues everything together
  zones/
    menuScene.js           Rooftop-at-dusk scene behind the main menu
    testingCenter.js       The hub: ~31 rooms, ~31 doors, ~250 props, spots, pickups, triggers
    simulations.js         The three test simulations + their scripted controller (DV.Sim)
    home.js                Build 2: your family's home (five versions, one per House) and the night before
    hub.js                 Build 2: Oathday in the Hub — the hall, the bowls, who chooses what
    dauntless.js           Build 2: the train, the roof, the net and the Hollow
    arrivals.js            Build 2: arriving in Temperance, Acumen, Veracity or Concord
    compound.js            Build 3: the Steadfast compound (the Hollow, dormitory, training room, dining
                           hall, simulation room, tattoo parlour, infirmary) and its props
    zipline.js             Build 3: the Needle roof at night and the zip line ride
    fearsim.js             Build 3: the first night trial (the tank or the beam) and the
                           unsworn ending if you're cut
    fearscape.js           Stage Two and Three's fears (the crows, the box, fire, your family, your own)
                           and the chapter that plays a run of them
    ctf.js                 Capture the Flag: the old pier and fairground at night, teams, paint, the wheel
    trials.js              Day 6's trials: Acumen's Gallery B, Temperance's bread line, Concord's second supper
    week_candor.js         Build 3: Veracity — the evidence, the interview, the truth game, the Hearing
    week_erudite.js        Build 3: Acumen — the flasks, the relay board, the office at night, the exam
    week_abnegation.js     Build 3: Temperance — the supply run, dinner, the envelope, the bench
    week_amity.js          Build 3: Concord — the water dispute, the culvert, the circle, the bread
    shops.js               Build 7: inside the eight shops (each its own zone, built when you walk in) and
                           their props: shelves of goods, produce bins, the till, the press, booths, the flash
  ui/
    ui.js                  HUD, compass, quest tracker, notifications, subtitles, barks, banners, fades
    dialogueUI.js          Old-school dialogue window (typewriter text, numbered choices, check labels)
    rpgMenu.js             Tab menu: Character / Skills / Inventory / Quests / Reputation / Map
    shopUI.js              Build 7: the trading panel (for sale / yours to sell, prices, your scrip)
    rpgMenu.js             Tab menu: Character (paper doll) / Skills & Perks (the trees) / Houses / Journal /
                           Inventory (and workbench) / Codex / Map; tooltips, keyboard; the level-up fanfare
    worldMap.js            Build 4: the City map (sectors, streets by name, landmarks, the Wall, you, home)
    menus.js               Main menu (the bowls of Oathday, keyboard), pause, save/load, settings, controls, credits, wait
    menuReel.js            The main menu's highlights reel: the Houses' days in real places, cut together
    menuTheme.js           The main menu's theme song: SoundCloud's (or YouTube's) own player, or the synth
    devMenu.js             Build 4: the developer menu (go to, story jumps, time, noclip, readout…)
    cursor.js              The in-game cursor (hover, click, wheel, sliders and dropdowns under pointer lock)
    creator.js             Character creation (appearance, upbringing, attributes, confirm)
assets/                    Empty in Build 1 (everything is procedural); reserved for authored assets
tools/qa/                  Headless end-to-end test suite (dev only; see tools/qa/README.md)
```

### Adding content (it's data-driven)

- **NPC:** add one `add({...})` block to `js/data/npcs.js` with an id, name, age, sex, House, appearance, personality, `access`, `schedules` and either `lines` (Tier 1, auto-generated dialogue) or `dialogue: '<treeId>'`.
- **Dialogue:** add a tree to `js/data/dialogue/*.js`. Nodes are `{ text, onEnter, choices:[{ text, to | end, if, once, check:{attr,dc}, fail, effect, apt, tag }] }`.
- **Quest:** add an entry to `js/data/quests.js`, then drive it from dialogue or story with `c.startQuest / c.setObj / c.completeQuest` (or `DV.Quests.*`).
- **Zone:** call `DV.Zones.define(id, { rooms, doors, windows, props, spots, pickups, triggers, spawn, build })`. `DV.World.activate(id)` builds and swaps it in. The simulations are themselves three small zones.

---

## How a run plays (light spoilers)

1. **Main menu → New Game →** character creation: name, sex, skin, face, hair, hair colour, eyes, body type, height, and the House you were raised in. Then spend 12 points across six attributes, each with a description. The upbringing sets your starting clothes and a little reputation. It never locks you out of anything.
2. **Intro**, then you arrive at 08:00 in the entrance lobby of the Sector 4 Loomhouse.
3. **Reception** (Martha, at the east desk in the lobby) checks you in and prints your **name badge**, which then shows on your chest. At the **security arch**, Dean won't lift the barrier arm until you show him the badge. You can also try to **duck under the arm** [AGILITY 7], which only works while he's busy checking someone else's badge. Then you wait in the hall. About 30–60 game minutes after you clear security, the PA calls you to **Testing Room 4**. Use that time to explore, eavesdrop, talk and start side quests.
4. **Claire** briefs you and gives you the draught. Then come three simulations: **I. The Platform** (a rod or a flare, a starving dog, a lost child), **II. The Flood** (rising water, a trapped woman, a panicking man, a keypad code) and **III. The Tribunal** (an interrogation, a confession, a button). Each one can be approached by fighting, reasoning, protecting, deceiving, defying or mediating, or by noticing that none of it is real.
5. You wake up and Claire gives you your result. If your profile is **inconclusive** (Blank), she reacts, warns you, and lets you choose what gets *recorded*. The result never decides your House, and the character sheet still shows **CURRENT HOUSE: UNDECIDED**.
6. **The bus home.** After your results the front gate opens. Take the bus at the curb when you're ready, or walk: the city is yours to cross, and your family's door is in your sector (for Concord, a truck waits where Meridian Street leaves the city for the farms).
7. **Home.** It's your family's house, the way your House lives: Temperance's bare grey rooms and the mirror behind a panel, Acumen's books, Veracity's black and white, Concord's warm wood, a Steadfast flat in the compound. At dinner, what you say matters. You can keep the test to yourself, tell them your result, or (if you're Blank) start to say the word before your mother stops you. You can also ask how they chose at their own Oathday (one of them transferred) and what would happen if you left. Lying awake afterwards, you keep coming back to one of the five bowls.
8. **Oathday.** It's held high in the Hub, with the city below the windows. The Houses sit in five sections, with your parents among them. After the speech, names are called in reverse alphabetical order, yours included. Each candidate cuts a palm and lets the blood fall on stones, water, glass, earth or coals, and their new House applauds (the Steadfast roar). Some of the Reading Day candidates choose differently depending on you:
   - Daniel takes the coals if you got him to his test.
   - Jenna goes to Acumen to chase Protocol D if you told her.
   - Lucy holds up her bird if you found it.
   - Nate calls out to you if you pulled off the coffee heist.

   When it's your turn, you walk to the table, take the knife and hold your hand over a bowl. The moment remembers your test, your family and last night. Your parents react from their section. Hold Space to hurry the other names along.
9. **Arrival.**
   - **the Steadfast:** run alongside the moving L and jump into an open door. Ride across the city and jump onto a roof (too early and you fall, too late and the train carries you away). Then step off a ledge into the dark, land in the net, and pick the name you'll go by. The Hollow has the rift roaring beyond the railing.
   - **Temperance:** no speech. A crate of bread and the unsworn waiting at the corner.
   - **Acumen:** the reading hall and an entrance question.
   - **Veracity:** three questions in a circle of people who already know what you did yesterday.
   - **Concord:** the orchard at sunset, an apple to share and the song around the fire.
10. Each ends with **WELCOME TO …**, and Build 2 is complete. Click on to carry straight into Build 3. A save made after the welcome offers **Begin your first week** when you're ready.
11. **the Steadfast: Stage One.**
   - **Day 2.** You find your bunk in the dormitory. The compound is yours to explore: the Hollow, the rift, the dining hall, the tattoo parlour, the training room.
   - **Days 3 to 5** follow Mark's schedule: the range, the bags, sparring, knives, and ranked fights against Bryce and then Josh. Points go up on the board at 17:00 each day, and turning up late or missing a block costs you.
   - **The evenings are yours.** You can teach Daniel to keep his hands up at the bags, get a tattoo from Nina, or ride the zip line with Bo.
   - **Day 5:** Mark asks for a volunteer to stand at the knife board.
   - **The night of Day 5:** Josh's ambush at the rift.
   - **Day 6:** the cut. The bottom of the board becomes unsworn, and that can be you. If you make it, there's your first night trial: the tank if you drowned in the Reading flood sim, the beam if you didn't. a Blank player, or one with high Resolve, can realise that none of it is real (in the tank: a fingertip on the glass, and it cracks, and shatters).
   - **The night of Day 3: Capture the Flag.** Mark calls it at dinner; be by the Training Passage at nine. The train takes the class out to the dead fairground at the end of Shore Street, where the old Ferris wheel stands on its pier in the marsh. Mark and Shay pick teams (Mark picks you first). Paint markers: hold RMB to aim over the shoulder, LMB to fire. Guards hold each flag, raiders come over the jetty or the old causeway through the reeds, Mark goes where you go. Climb the wheel to see their orange flag from the top, then go and take it, or let a teammate take it. Anyone hit is out and walks back to their own end. The result goes on the board.
   - **Stage Two, Days 7 and 8.** The chair every morning at ten: the crows in a field at dusk (run for the barn, or get down in the wheat and be still), the box that gets smaller (one board is loose), the room on fire (stay under the smoke, break the window), your mother and father on their knees and a voice telling you to shoot (putting the gun down is an answer), and the fear that's yours alone, read off your Reading: the child on the platform you couldn't reach, the dog, the faces that want the truth, or, for the Blank, the needle in the white corridor. A heart monitor and a panic meter: fear drives your pulse up, holding Space (standing still) brings it down, and calm under the threat is one way out. Blank players (or very high Resolve) can see through a fear and bend it, fast, and Mark and Dana notice. Times and methods are scored and go up on the new board in the Hollow; Mark reads them to you first. Dana's Night Duty and Night Log (the Chalk Year) come after the second and third sessions.
   - **Day 9: Stage Three.** Every fear in a row, in front of Dana Cole, Hector Alvarez and a guest from Acumen, Dr. Pierce, who only watches your heart. The final ranking, read out in the Hollow, decides the order you choose your job in (leadership, instructor, the control room, the Order's night duty, the Hollow, the Wall); then every new member gets a "tracker" from a vial in Acumen blue. **NOVITIATE COMPLETE**, and the Chalk Year's third act opens.
12. **The first week (the other four Houses).**
   - **Veracity.** Read the Hollis case evidence, then sit across from a frightened clerk and call his lies with the right piece of paper. Tell Rosa all of it, or not. Play the truth game in the dormitory. On Day 5 the draught goes in your neck in front of sixty people, and whatever you're hiding comes out unless you can hold it in without anyone seeing.
   - **Acumen.** Measure four litres with no measuring jug, and light the relay board in the fewest switches. On the night of Day 4 you fetch a grey folder from Dr. Park's office. There's a red one beside it. On Day 5, the examination.
   - **Temperance.** A cart of supplies and seven people who need more than it holds, so ask before you give. Dinner at the Hayes house, where you may only speak to ask about someone else. A sealed envelope to carry after curfew, past a Steadfast patrol with a torch. On Day 5, Joan on the bench tells you whether you're ready.
   - **Concord.** Ruth's orchard is dying and she blames Tom's sluice. Hear them both, walk the channel and dig out the culvert. Then help the circle find common ground, and eat the bread at supper (or don't).
   - Each week ends with **FIRST WEEK COMPLETE**, your standing, and what your test caught up with.
   - **Day 6, the trials** (your mentor offers them once the week is over). **Acumen, Gallery B:** behind the glass, a Steadfast volunteer is given a simulation draught with a transmitter in it and does what a voice tells him, wide awake; the vials are labelled "tracker", for every Steadfast member, and the monitor shows one subject it does nothing to. Then the intercom. **Temperance, the bread line:** Joan's cart and the unsworn queue, with an Order patrol coming to break it up; hand out what you can, or talk the supervisor down. **Concord, the second supper:** a quarrel that stops mid-sentence when the bread goes round, a tin by Mary's elbow, and the basket coming to you (eat it, hide a piece, or pass). **Veracity's Hearing** is now a full scene: the room, the cameras, more questions, and how much of your fight the benches can see.

13. **The Chalk Year (the campaign).** When the first week (or Stage One) ends, the city's six chalk-circle murders become your case. Your mentor offers it (Rosa, Dr. Park, Joan, Mary, Dana Cole), and the Tab menu gains a **Case** page: what you know, the proof you hold, who trusts you, your notes.
   - **Act II — Oath over kin:** your own House's case, two chapters (the Steadfast *Night Duty* and *The Night Log*; Veracity *The Sister* and *Sealed*; Acumen *Lot Thirty-Three* and *The Calibration Room*; Temperance *The Tally* and *The Sweep*; Concord *The Dispensary* and *The Night Truck*). Each has a scene to read, people who know more than they say, someone coming (get away from the evidence before they arrive) and a choice with a price: keep the proof, or hand it to someone you trust.
   - **Act III — The Circle Closes:** the seventh circle (someone you met on Reading Day), the meeting under the tracks (everyone who trusts you brings their proof; name the leak), and the night of the scan (warn four families before the patrol's torch reaches their doors).
   - **Act IV — The Continuity Vote:** the Council in the Hub. Present your proof, take the Dean's offer, walk out with Ezra, take the gate, or say nothing. Five endings: *Open Air*, *The Quiet*, *Under the Tracks*, *Beyond the Wall* and *The Quiet Passes*. If it comes to a vote, it plays out on screen: ten councillors, the hands counted aloud one by one, the Dean's answer. Then the epilogue (who got out, who died, what you proved) and the end credits roll.
   - The full story bible is in `docs/CAMPAIGN.md`.

14. **Getting about: the Circle Line.** Six stations under the city on a loop (Hale by the Loomhouse, Steward & Granary in the Steadfast sector, Wick by Acumen headquarters, Hub Central, Register Hall, California in the Temperance sector), each entrance set into a building front. Trains every five minutes in the rush hours, every eight otherwise, from 05:30 until the 21:00 curfew.
   - Walk aboard when the doors open and walk the train end to end while it runs. Sit, hold on, or stand and stagger when it pulls away. Get off anywhere, or stay on round the loop.
   - The commuters keep the rules: they wait beside the doors and let people off first, sit with a gap beside them when they can, give their seat to someone older (the Temperance do), fall asleep and wake with a start at their stop, and run for doors that are already closing.

**Side quests:** *The Wooden Bird* (Lucy, Concord; a social quest about a lost carving and a gruff custodian), *Cold Feet* (Daniel, Temperance; talk a frightened candidate into going back to his test before noon), *Paper Trail* (Martha; a sealed envelope you can deliver, read or open), *Novitiate Starts Early* (Nate, the Steadfast; steal the guard's coffee without being seen), *Protocol D* (Jenna, Veracity; what are the staff hiding?) and *Finders Keepers* (lost property).

**Side quests in the city.** Once your results are in, and again between cases in the Chalk Year, there are people out on the streets with something to ask. Each story has a way through without a check, checks that make it kinder or quicker, a choice that costs somebody, and flags the campaign reads afterwards (your allies' trust, clues in the Casebook). Between cases, your mentor (or the stairs up from the Hollow) lets you out into the city, and your own sector's door takes you back.
- *Last Seen at Hub Central* (Toby Kerr, unsworn, on the Hub Central steps): his sister went down to the Circle Line with a bag of stolen signal cable and never came up. Ask the ticket clerk at Register Hall, find her in the ruins, and bring her home, send her to the Temperance, or sell her to the Order for a commendation.
- *The Night Sheets* (Gordon Lyle, an Acumen clerk outside Acumen headquarters): carry a copy of the Order's patrol rota to Agnes on the bench at California station. Read it first and Thursday is empty on the grey streets: a trap. Warn her, keep quiet, or report them both.
- *Scan Lines* (Iris Dunn of the Daily Tell, outside the Register Hall): a downed drone on Ransom Street holds a log card that shows who the drones hold for ten seconds and why. Print it, print it without the names, lie that it's blank, or hand it in at the Order Station's front desk.
- *The Ration Card* (Ellen Pruitt, a Temperance widow on Marigold Avenue): the bread-line volunteer at the Council Hall saw an unsworn boy run west. Take the card back by force, trade for it, or let him keep it; Ellen may ask you to give it back to him.
- *The Gap* (Sid Garrett, a Steadfast novice at Steward & Granary): six floors up a fire escape, a four-metre jump between roofs, and Sid's thirteen-year-old brother stuck on the far side. Bring him back, leave him, or go for help, and decide what Sid gets told.
- *Apples After Dark* (Hank Barlow, a Concord driver where Meridian Street leaves the city): tell an Acumen runaway under the Needle building the truck leaves at ten, and get past the new Order checkpoint at Pell, or give her to it.

---

## Implemented features

**Build 8: The Book's City** (the overhaul: `docs/OVERHAUL.md`; world notes taken from the novel, in our own words, in `docs/LORE_NOTES.md` — every line in the game is original)
- **Talk to anyone, by topics** (`js/game/topics.js`, `js/data/topics.js`), the way Morrowind's people talk: press E on any resident and they stop and answer on *Latest news* (today's headlines), *Rumours* (what everyone says, what's going round this week, what their own people whisper), *the Council*, *the Acumen reports*, *the unsworn*, *the Wall*, *the Order and the curfew*, *Being [their House]* (the manifesto, and what the House has become), *Your work* and *Directions* (marked on your map). Each House answers its own way. **Persuade**: admire (Charisma), intimidate (Strength) or bribe (scrip; Temperance send it to the kitchens). Someone who likes you enough tells you **a little secret** and marks it on your map. **Blank** is a topic only once you've heard the word, and asking it out loud is noticed by the Office of Public Order.
- **The papers** (`js/game/news.js`, `js/data/news.js`): *the Acumen Report* — measured, reasonable, and every day a little further against the Temperance council (the queue, the apples, a councillor's curtained house, fifty chairs, the cost of kindness, the Continuity Act) — and *the Daily Tell*, which prints what the Report leaves out. A new issue of each every morning; read them from the newspaper boxes on the pavements and the kiosks in the Commons and Jubilee. Every issue you read is kept in the Codex, and the people in the street talk about today's.
- **Jubilee**, across Meridian Street from Acumen's steps: what used to be a park, bare lawns, and the old steel — a polished bean you can walk under and see yourself warped in (it reflects the sky the dome is showing and the skyline round it), and a rusted, riveted mammoth with its plaque prised off.
- **The lights ordinance**: at midnight every window in the city goes dark, all but the Acumen Directorate's tower, which burns till dawn (`js/game/cityplaces.js`).
- **House duties** (`js/game/duties.js`, `js/data/duties.js`): an officer at each House's door hands out the small work that keeps it running, to anyone willing — Ruth Ingram at the Council Hall (bread to the unsworn, a parcel for the camp, the stores ledger to the Hall), Simon Hurst on Acumen's steps (an opinion survey done by really asking people, a footfall survey, the opposition's paper), Bea Lowell at Register Hall (both papers, the Order's critics, a tribunal summons), Willa Fenn at the Commons allotments (bread, apples, a load carried), Cal Mercer at the compound (a night patrol that only counts after dark, the Order's roster, the Wall gate). Each is a quest with the compass on it, paid at the door in standing, scrip and practice; every third, the officer says what the House is for.
- **Visiting Day** in the Steadfast compound (`js/game/visiting.js`): Day 4, after the fights, the families come down into the Hollow — your own if you transferred and they come (it depends on how you left them at dinner), with the warning to stay in the middle of the pack; Garrick Reed's sister with the Report's apples (answer her with Veracity's ledger); Josh Miller's parents; Tomas Ibarra's mother and her paper bag; Daniel alone at the railing.
- **The city's books** (`js/data/books.js`), Morrowind-style: *A Short History of the Five* (an Acumen textbook with "SOURCE?" in the margins), *Fifty Chairs* (the council's free pamphlet), *Oath over kin: the Tribunal Debates*, *Notes from the Wall* (a guard's notebook: the gate locks from the outside), *The Orchard Year* (Concord's almanac, and a recipe with the tin's label cut off), *On the Reading Simulation* (testing staff only; lot 33 circled), *What the Trains Carry* (the unsworn, in their own words) and *The Lights Ordinance* with Veracity's commentary. On the shelves of the bookshop, the print shop, the depot, the market and the repair shop; read from the inventory and kept in the Codex.
- The Temperance depot hands out the season's grey clothes.
- **A bigger city**: the blocks reach 770 m from the centre (580 before) — two more avenues to the west, four more streets to the north and four to the south — and the farmland and the Wall (1400 m out) move out with it. The new ground is **the outer wards**: the North Wards, the West Yards and South Works, built like the ruins (the Houses keep up the middle of the city; its edges they've let go), each a district of its own to walk into and uncover on the map. Concord's headquarters, the truck at the end of Meridian Street, the Wall gate and the ferry's channel to the Water Gate moved out with the farmland.
- **Every building is something** (`js/game/purposes.js`): each of the city's office fronts has a name and a use by its sector, the same every time — Acumen's Bureau of Statistics and Archive Annex, Veracity's Tribunal Records Annex and the Daily's print floor, Temperance's Ration Office and Housing Allocation, the Steadfast Wall Rota Office, downtown's Transit Authority and Water Board; out in the ruins and the wards, the shells of the old city's companies (the old Grain Exchange, the old Telephone Company). The place line names the building at its door, the people who work there say where they work, and the map names it under the cursor.
- **Hints and tips** (`js/ui/hints.js`; Settings → Hints): the first time something comes up — out in the city, a stranger to talk to, a glint by your feet, chalk arrows on a lamp post, the curfew coming, the Order after you, running out of breath, an achievement — a line on how it works, once per game, never in a conversation. The loading screen draws from fourteen tips.
- **The paint league** (`js/zones/ctf.js`): once novitiate's behind you, the board in the Hollow offers a game of capture the flag on the pier most evenings — in first person, with the league's regulars (Tess Kane, Rook Adeyemi, Mags Delano and the rest) and a captain of the night, straight to the play and back down to the Hollow after. A record of wins and losses, your best run, flags taken yourself; paid in scrip. No league once the sweeps begin: everyone's on night duty.
- **Wanted** (`js/game/heat.js`): a crime the Office sees — an officer near enough or a drone overhead — puts stars on you: knocking someone flat, walking off with a stolen bag, walking away from a stop, cutting a mast's feed under a drone. The nearest patrol comes after you at a run; at two stars a drone holds its light on you; at three, every patrol in the sector. Out of their sight long enough (quicker indoors) and they lose you; caught, two hours at the station and a fine. Unseen, it's only the Office's notice.
- **Money that goes round**: your House's allowance every third morning (Temperance's members take none: it goes to the kitchens); prices that follow your name with the shop's House — a little off when they like you, more when they don't, and no sale when they truly don't; fines, stakes, bribes and relics on the other side.
- **The score follows the city** (`js/game/score.js`; Settings → Adaptive music): each sector its own bed — plain in Temperance's streets, bright among Acumen's glass, wide by the Hall, drums in the Steadfast sector, low in the ruins and the wards — slower after dark, lower in a storm, and the drums the moment the Order's after you.
- **House storylines** (`js/game/chains.js`, `js/data/chains.js`): one for each House, three parts, out in the city: *The Winter Coats* (Temperance), *Small Questions* (Acumen), *Both Sides of a Stop* (Veracity), *The Flag on Alder* (the Steadfast, out in the North Wards), *Heavy Crates* (Concord). Each choice costs or pays, moves your name, and changes how the last part goes.
- **Friends**: Lena Vos at the bread line, Rafe Calloway and his old maps, Saskia Moreau who can't lie, Bram Okonkwo who has seen lights past the Wall, Fennel Brooks who wants to stay in the city. Three meetings each, each on a later day; what you say decides what they become to you.
- **After the vote** (`js/game/epilogue.js`): when the Chalk Year leaves you in the city (Open Air, The Quiet, Under the Tracks), the city is yours to walk again, and it shows what happened — the Office forgets you, or never notices you, or always has an eye on you — and everyone has a new topic: "The vote".
- **The map, overhauled** (`js/ui/gps.js`, `js/ui/worldMap.js`, `js/ui/minimap.js`): the city map fills the whole screen; a **GPS route** runs along the pavements and over the crossings to your waypoint (click anywhere to set one) or, with none, the objective — on the map and the minimap, trimmed as you walk it and worked out again if you leave it, and the distance under the minimap is the walk, not the crow's flight. **Fog of war**: the city in 20 m squares, each cleared the first time you come near; what you haven't seen is dark, and its shops and things to do aren't marked until you've been near them (the landmarks everyone knows are). **Filters** (things to do, shops, the Circle Line, landmarks, the route, the fog) and a **legend** of how much you've done (explored, relics, runs, the Ring, files, achievements). The minimap shows the route and the things to do round you, and comes in three sizes (Settings).
- **Graphics quality** (`js/engine/gfx.js`; Settings → Graphics quality): Auto, Low, Medium, High, Ultra. Low is the film look only; Medium adds the shadowed corners, the light shafts, the sun's haze and the rooms behind the windows; High adds the sun's shadows, wet streets and depth of field; Ultra a sharper, wider shadow map and the far distance. Auto starts at High and steps down a level (saying so) if the frame rate stays low in play.
- **The rooms behind the windows** (interior mapping in the city's facade shader): every upper-floor window in the city has a room behind it, with depth that moves as you walk past — wallpaper, a floor, a ceiling, something standing against the back wall, fluorescent panels in the offices, some rooms empty and dark — behind glass that reflects the sky, more so the flatter you look at it. By day they're dim; after dark the lit ones glow from inside and the ordinance blacks them out at midnight. No extra draw calls.
- **The sun's shadow map** (High and Ultra): the scene's depth as the sun sees it over a square round you, read back by the post pass, so every surface in the game takes the shadows of buildings, lamp posts, cars and people near you without changing a single material. Out of doors by day only; the people further than 25 m off, the sky, the glows and the ground itself don't cast. Its draw calls are counted apart from the scene's (the lobby's budget is unchanged).
- **The sky and the lake**: the low sun lays a warm band along the horizon and turns the sky above it rose; the clouds' edges light up toward it (a silver lining) and a thin high layer of cirrus catches its colour; at night a moon with its seas and a halo rises across the sky from where the sun went down. **Storms**: a heavy shower brings lightning — the clouds lit from inside, the whole picture flashing cold — and thunder after it, a crack and a long roll, nearer or further, muffled indoors. **The lake** mirrors what stands over it (the skyline, the wheel, the pier) with the waves shivering in it (Medium reflections and up).
- **Things to do in the city** (`js/game/activities.js`, `js/data/activities.js`; a page in the Codex keeps count), once the city is yours after results day:
  - **Street runs**: chalk arrows on four lamp posts (the Hub Loop, the Grey Mile, the Lakefront, Under the Tracks). Start one and run its line of ribbons against the clock — a beacon on the next one, the compass on it, a timer at the top — for bronze, silver or gold, paid the first time you reach each; your best is kept.
  - **Relics of the old city**: twenty things from before the Wall on the pavements (a transit token, a snow globe with every tower lit, a street map with no Wall on it, a toy spaceman…), each glinting when you're near and each with its note in the Codex. **Ned Calder**, by Gaines' Repairs in the ruins, buys them, a little more the more of the set you bring.
  - **The snatch**: by day, now and then, someone near you has their bag taken and a hungry unsworn boy runs with it. Catch him and choose: take it back (and return it to its owner, who thanks you their House's way) or let him keep it.
  - **The Ring** (`js/game/pastimes.js`, `js/data/pastimes.js`): a chalk square on an empty lot by Gaines' Repairs, evenings from seven. Moss Okafor keeps the book: five fighters on the board (Pip Lawler, Dagny Rourke, Hollis "Brick" Mayhew, Sela Quist — cut from the Steadfast and never over it — and Old Teague), each to be beaten before the next will fight you. Your stake buys the lot's bread; the purse is yours; a crowd shouts round the square. Temperance frown on it. Closed once the sweeps start (Act III): a crowd is a list waiting to be written.
  - **Tribunal files**: Iris Achterberg on the Register Hall's steps hands out a case a day — what's on file, and three statements, one of which doesn't fit it. Pick it; she tells you why. Six original cases (a broken window in a rainstorm, a ledger and a truck log, a train on a line that was shut…). The tribunal stops sitting in Act III.
  - **The problem board**: Ansel Brightwater on Acumen's steps, a problem a day; the prize is a pencil and five scrip.
  - **Night markets** (`js/game/markets.js`, `js/data/markets.js`): the **Twilight Market** a couple of blocks from the Hub and the **Mart Steps Market** below the Register Hall, six until a quarter to ten; after the curfew, the **Under-Lamp Market** in the ruins, with fires in barrels, where a drone passing over notices whoever's there. Two rows of stalls under canvas facing a lit aisle, strings of bulbs, steam off the griddles; round them the overflow: sellers sitting on blankets with their goods laid out, food trucks with their sides propped open and a queue at the hatch, plastic tables with people eating, crates, sacks, coolers, carts, bikes, a generator and its cables. Vendors cook and serve and call out; customers go stall to stall (round the ends, never through a counter), point, haggle, queue and carry it off. Buy food at any food stall or truck (E) for stamina. Built only near you, the clutter all one mesh. From Act III the legal ones stay shut.
  - **On the world map**: the runs' start posts, the Ring, the files, the board, Ned Calder, and from Act III Hester Quaile and the drone masts.
- **Records** (Tab → RECORDS, `js/game/records.js`): twenty-four achievements (from Out of the House and Ribbon Runner to Off the Board and Everything Kept; the story's own stay ??? until you get them) and the numbers — days in the city, distance walked, scrip earned, best times on each run, relics, thieves, bouts, files, problems, papers read, questions asked, people helped.
- **The night work, from Act III only**: once the Order starts sweeping the grey street, **Hester Quaile** on Marigold Avenue has three things to leave on three steps after nine, under the drones (don't run); and the Office's five **drone masts** can have their feed cut at night. Before then Hester has nothing for you to carry, and a mast is just a mast.
- **The shader pack** (`js/engine/post.js`; Settings → Shader pack, on by default): still one pass over the frame, now reading its depth. The sun's shadows up close (a car, a bench, a lamp post, a passer-by, the foot of a wall shade what's behind them), shadowed corners where walls meet floors, light shafts through the gaps between the towers when you face a low sun, the air glowing its colour toward it, a wider bloom, the hour in the grade (gold at sunset, blue after dark), wet streets in the rain (a mirror in the puddles, which keep to the paving), and depth of field: the far distance soft in play, the background behind whoever you're talking to in a conversation. No extra draw calls; off for slower machines.

**The city's people**
- **A few hundred residents** (`js/game/lives.js`), every one with a name, a House, a front door in that House's sector (the Temperance rows, Acumen's flats, the warehouses by the tracks, squats in the ruins; Concord live on the farms and come in on the truck), and a job: the council hall, Acumen headquarters, the Register Hall, offices and shops downtown, the Steadfast compound, the depot and the Order Station, a fruit stall or the newsstand, the bread line, a stretch of pavement to sweep, a beat to walk, bins to pick through, crates to carry.
- **A day by the clock.** Each person's day is planned at dawn from the day itself: up between six and seven, out of the door in good time for work, lunch at twelve-thirty (a bench, a stall, a café, the bread line for the unsworn), an errand on the way home, then the evening their own way: Veracity arguing on a corner or at the bar, Acumen reading on a bench, Temperance calling on a neighbour, the unsworn round a fire, the Steadfast at the bar or lounging by the tracks long after the others have gone in. Everyone but the Steadfast are home before the curfew at nine. Far trips go by the Circle Line: down at the nearest entrance, up at the one by work. Rain is in the forecast too: nobody plans a bench into a shower.
- **Where anyone is at any minute is a lookup**, so a wait (T), a loaded game or a jump of the clock puts everyone where they should be. Only the people near you, out of doors, are drawn (up to 22, the street's own passers-by thinning to make room, so the draw calls stay where they were): they come out of their doors, walk the pavements, wait for the white man at the crossings (the traffic stops for them), step round you and go in at the other end. The rest of the city is a timetable.
- **They notice you.** They look at you as you pass and say hello their House's way; talk to them (E) and they'll tell you where they're going or what the job's like. They remember: help someone carrying a crate (**Help carry**) or give an unsworn person your bread and they'll be warm the next time; knock one down running and they won't forget it. Both reach your House reputation. A bad name with a House makes its people cool with you.
- **They notice everything else.** The unsworn keep to the wall till a patrol or a drone has gone by; Veracity stop and tell the patrols what they think of them; the drones scan them as they scan you. A fight draws a crowd, people out of the shops and houses included, and they go back to what they were doing after; an Order stop draws onlookers; a siren (the curfew warning at twenty to nine, sirens at night) hurries everyone along; rain makes them hurry and keeps them off the benches; after dark they walk faster.
- **Weather** (`js/game/weather.js`): some days a shower comes in off the lake for an hour or so, drawn as rain round you out of doors. Reading Day is dry.
- **Fixed:** the pavement past each Circle Line entrance had no walking line, so nobody ever walked past a station's doors; the keep-clear rectangle in front of them now keeps furniture off but not people.

**Textures, repainted**
- Every surface is painted at a higher resolution (256–512 px), the way a texture artist of the early 2000s would have done it by hand: fractal noise for the body of the material, then its structure, then the wear. Brick in stretcher bond, each brick a shade apart with chipped arrises, recessed mortar, soot and rain run down it and salts blooming low down. Board-formed concrete panels with plugged tie holes and rust bled from them. Asphalt with aggregate, patches with cut edges, tar snakes, alligator cracking and oil. Paving slabs with chipped corners, dirty joints, gum and stains. Glazed tiles with grimy grout, marble with veins, terrazzo chips, wood grain with knots, brushed, painted and tread-plate steel, rust, carpet pile, the Hollow's bedded rock.
- **The city's facades** are painted at full size: real brick and limestone courses, sills and lintels with dirt washed down the wall under them, glass with the sky and the room behind it. Shopfronts have reflections in the glass and grime on the stone; party walls are weathered. Road paint is worn through to the asphalt.
- **Faces** are painted at twice the size: modelled light and shade, almond eyes with iris, pupil and catchlight, lids and creases, brows of single hairs, nostrils, lips lit and shaded, age lines and stubble. Clothes have a weave and soft folds, and hair has strands, still in one draw call per person.
- Textures are painted on in-memory canvases (the pixel passes no longer read back from the GPU), so building them all now takes a fraction of the time it did; the city's facades are painted once and shared by every city. Filtering follows the Texture filtering setting, with mipmaps and anisotropic filtering everywhere.

**Build 7: The Shops**
- **Eight shops you can walk into** (`js/data/shops.js`, `js/game/shops.js`, `js/zones/shops.js`), one or two to a sector: the **Sector 9 Ration Depot** on Granary Avenue (Temperance), **Hale & Daughter, Printers** on Moor Street (Veracity), **Lang's Books & Scientific** on Wardlow Street (Acumen), **Ortega's Ink & Gear** on Steward Street by Grand (Steadfast), the **Concord Produce Market** on Ransom Street, **Gaines' Repairs** on Westerly Avenue in the ruins (unsworn), the **Cloister Street Diner** downtown, and the **Hale Street Clinic** and pharmacy.
- **Shopfronts** snapped onto real building fronts, the way the station entrances are, with the pavement in front kept clear of the street furniture: a door with its OPEN or CLOSED card, windows either side (lit and full of goods while it's open, the blind down when it's shut), the name on the fascia. All eight are one mesh, drawn only out in the streets near one.
- **Insides**, each its own small zone built the first time you walk in: the shop floor with its counter and till, the street's daylight through the windows, a back room (storeroom, press room, stockroom, kitchen, workshop, exam room) and the bolted door to the alley; tins, jars, books, papers, produce and junk on the shelves; the press, the tattoo chair and the flash, the diner's stools and booths, the clinic's waiting chairs. People browse by the hour.
- **Keepers** with their own hours (in before opening, a break in the back after one, gone at closing), lines, and a rumour each. At closing time they call time and you're shown out; nothing is open past the curfew at 21:00, and waiting in a shop stops at closing.
- **Ration scrip**, the city's money: an allowance to start with, paid for quests and for an hour's odd job at a shop (once a day). The trading panel buys what's on the shelves (it sells out, and is restocked every morning) and sells back what the keeper deals in; Gaines buys anything, the diner nothing; Ortega's does tattoos, which stay with you. Your scrip is in the Inventory.
- **Maps:** the shops are on the minimap and the City map, with their hours. A save made in a shop loads on the pavement outside it.

**Build 6: The Circle Line**
- **An underground railway** (`js/game/metro.js`, `js/engine/metrokit.js`): six stations on a loop, two tracks, a timetable from the clock (5 minutes in the rush hours, 8 off-peak, nothing in the curfew). The entrances are snapped onto real building fronts, and the street keeps their doorways clear.
- **Stations:** a ticket hall at the foot of the stairs, gates whose flaps open as people reach them, ticket machines and a booth; an island platform behind glass screen doors, tiled in the sector's colour with the station's name every few metres, columns, benches, departure boards counting down, CCTV; tunnels with a lamp every ten metres.
- **Trains you walk through:** three cars with open gangways, longitudinal seats, poles, grab rails and straps, next-station displays and the route map over the windows; doors and screen doors open together. On board, the train holds still and the station and tunnel slide past, so collision, sitting and walking work as anywhere else. Stand free and the train throws you when it pulls away or brakes; hold a pole and it doesn't. If anyone is in a doorway the doors reopen (twice).
- **Commuters with rules** (an AI of their own): they wait beside the doors and let people off first, choose a seat with a gap beside it, the Steadfast stand by the doors, the Temperance give up a seat to someone older, sleepers wake at their stop, and late runners miss it. More of them in the rush hours, few late on; people come up and go down at every entrance in the street.
- **The PA**, the chimes and "stand clear of the closing doors", the boards, the clack of the rail joints. A save made underground loads in the street at that station; you can't wait on a moving train; after curfew the gates are shut. The Circle Line is on the city map.
- **Engine:** rooms can opt out of generated walls (`noWalls`), a held rail is a standing seat spot, and the street kit takes keep-clear rectangles.

**Build 5: The Chalk Year**
- **A campaign after novitiate** (see *How a run plays*, 13): a director (`js/game/campaign.js`) that tracks acts, episodes, proof, clues, trust, who has died and the ending; fourteen episodes (`js/zones/camp_episodes.js`, `js/zones/camp_content.js`), each a chapter with its own small zone, an establishing shot, an act title card, people to talk to, evidence to read, a risk and a choice; the **Case** page in the Tab menu.
- **More people.** Oathday holds twice the people (134: four rows to each House's section, 36 candidates) in the same draw-call budget. The Steadfast class is sixteen (the cut is the bottom four). Every person has a name: crowds, pavement people, farm hands, extras in the Hollow.
- **A watched city.** Heavier haze and more cloud; the city PA by day and night (curfew, scans, "report unusual behaviour"); searchlights sweeping the cloud from the Hub after dark; sirens far off at night. Street markings and furniture now reach as far as the haze.
- **Finer surfaces.** Paving slabs with bevels and joints, asphalt with aggregate, tar seams and patches, brick a shade apart per brick, facade tiles drawn at twice the size with a per-brick and per-block finish, anisotropic filtering on the streets. Posters redrawn as restrained civic notices; shop fascias carry a clean line of lettering.
- **Round wheels** with proper arches on every vehicle.
- **People feel more alive:** weight shifts and small idle habits when standing about; a walk with a pelvis that drops and turns, a steady head and a heel-to-toe roll; sleepers on their backs with the head on the pillow, the feet falling open and sometimes a hand on the chest, breathing slowly. Sleepers and sitters keep the bed's or the chair's way round (nobody lies sideways, off the end of a bunk, or turns over to face you).
- **Cheaper to draw:** the inside of a building is only drawn near it (a street view went from 277 draw calls to 146).

**Build 4: The City**
- **The main menu, redone,** in the game's own look: the serif logo with the five-House seal and *Oath over kin* under it, the buttons on a bronze-framed plate, a caption panel for what's playing, and along the bottom **the bowls of Oathday**: grey stones, burning coals, water, glass and earth, with the city's skyline for the city. It works from the keyboard too.
- **Pause and Tab menus, redone.** Every big window wears the same bronze frame with bracket corners.
  - **Pause:** the menu on the left; on the right, who you are (your mark, name, level, House and experience), where and when you are, the task in hand and your stamina.
  - **Tab:** a head with your mark, name, standing, experience, place and time; engraved page tabs with icons; and a rendered portrait of you in a frame with a bronze nameplate on the Character page. Headings are engraved, and the chosen row is lit at its edge.
  - The HUD steps back while either is open.
  - **A highlights reel plays behind it.** It cuts between real places in the game, each with its people at their day:
    - the Steadfast free-running the rooftops at dusk;
    - Temperance handing bread to a queue of unsworn;
    - Acumen reading and lecturing in the reading hall;
    - Veracity arguing it out in the circle;
    - Concord picking apples, and dancing and singing round the fire.
  - **Cuts and captions:** each place is shot with a few camera moves. Between them the reel dips to black, with the next House's mark and virtue. A place is built under the black the first time round, so you never see the hitch. Click a bowl (or press ← →) to cut straight to a House.
  - **The theme song** is Paul van Dyk's *Nothing But You* (Cirrus Mix, Amaru deconstruction). It streams in SoundCloud's own player in a "Now Playing" window, with YouTube's as the backup. It starts on your first click, the synth music steps aside while it plays, and it fades out when you start. Its ♪ stops it, its ✕ turns it off, and Settings brings it back.
- **The city going about its day.** Besides the people walking past, small scenes of people stopped and doing something happen on the pavements near you. Which ones depends on the sector and the hour:
  - a Concord fruit stall, a Veracity newsstand, Temperance volunteers handing bread to a queue of unsworn;
  - a busker with a little crowd, children playing chase, someone sweeping the pavement;
  - Acumen reading as they wait, Veracity arguing on a corner, Steadfast crews lounging;
  - after dark, the unsworn round a burning barrel, talking low about a body found by the river.

  Talk to anyone in a scene. The stallholders and the volunteer give you something: a Concord apple, Temperance bread, or *The Daily Tell*, which you can read. Scenes appear out of sight, go once they're behind you, and none show from inside a building.
- **Acumen's police.** The Office of Public Order: Acumen runs it, and the Steadfast walk it.
  - **The Order Station** stands on Arbor Avenue at Cloister Street, in the empty north of the city. It's a concrete block with a band of blue glass, Acumen banners, a glass porch under a *PUBLIC ORDER* canopy and a curfew notice. A radio mast and a drone pad are on the roof, the drone shed is on the west, and on the east is a fenced motor pool with its vans, a gatehouse and a barrier arm. Guards stand at the door and the gate. It's on the world map.
  - **Patrols** walk the pavements in twos: the Steadfast in black with the Office's blue armband, sometimes with an Acumen supervisor and her tablet behind them. They wait at crossings, talk on the radio, tell you to step aside, and there are more of them after the 22:00 curfew.
  - **Drones** fly the streets on their rounds, with rotors, lights, a shadow on the ground and a buzz as one passes. After nine at night (never by day) one comes down over somebody now and then, you included, and scans them with a cone of blue light: the Office is hunting someone in the dark, a killer still at large, and future builds will tell more of that story.
  - **Talk to them** (E): ask about the patrols, who gives the orders and the drones. A Perception check gets an officer's private doubts, and the supervisor explains why Acumen runs it.
  - **Stops:** a patrol may call you over for name and House. Answer and you're on your way; stalling, lying badly (a Charisma check), staying silent, walking off or being out after curfew raises the Office's **notice** (a bar on the HUD). At 100 you're held for two hours at the station and released at its door.
- **Free-running.** Characters can vault (speed and kong), leap gaps, drop, roll out of a landing, climb a wall and mantle onto it, and front-flip. Jumps fly true arcs under gravity, and a roll or flip turns the whole body over. There are new everyday actions too: handing things out, carrying, picking fruit, playing guitar, arguing, dancing, shelving books.
- **Physics.**
  - **Loose things in the streets:** bins, newspaper boxes, traffic cones, crates, rubbish bags, drink cans and the odd football aren't bolted down. Each has a height and a weight: it falls under gravity and bounces as it should (a ball a lot, a crate a little, a rubbish bag not at all), and comes to rest on whatever is under its middle: the street, a pallet or low step, or another crate (some streets have crates stacked on crates, and knocking the bottom one out brings the top one down). Walk into one and you shove it along; run into one and it goes over; a can or a ball flies off your foot. They slide with friction (relative to what they stand on), rock on the edge of their base and fall past the tipping point, roll on their side (a cone rolls round in a circle about its tip, a ball any way, turning as it goes), stop at walls, knock each other on, and settle. Land from a jump beside them and they jump. Cars knock them flying and spinning. Every impact has its own sound (a hollow bin, a wooden crate, a rattling can, a football's thock). People walking past shove them aside, children playing chase scatter them, and people step round one lying on the pavement.
  - **Cheap:** only bodies that are awake and near you are stepped (120 Hz sub-steps); they sleep when still, and what's touched (by you, someone walking, a car, another body moving, or the one under it going) is found through the bodies' own spatial hash rather than by looking at all of them. Dozens knocked about at once cost under a millisecond a frame.
  - **You:** you get going at once at a walk and build up into a run; at a run your momentum carries you wide round a turn, and letting go (or turning back on yourself) you slide to a stop with a scuff of soles, leaning back; you lean into a sprint. Ledges up to 30 cm (a step, a pallet) you walk straight up instead of stopping at them, and off a higher edge you fall. You can jump a moment after stepping off an edge (coyote time), and Space pressed a moment before you land jumps as you land. You can land on a bench or a crate and stand on it. A landing dips the camera on a spring; a hard one drops you into a crouch. Movement is sub-stepped, so a slow frame can't carry you through a thin wall or a post; you slide along walls, and stop at the edge of the map instead of snapping back.
  - **Traffic:** cars have weight. They pull away gently and ease into their speed, the brake comes on progressively (all at once only when it has to), and their bodies dip under braking, lift pulling away and lean in turns. A car brakes to its stopping distance for you; if you step out too close for it to stop, it knocks you down: you're thrown, go over backwards, lie flat for a moment and get up. The car stops and sounds its horn, and the people round about stop, stare, and say something about it.
- **More in the streets.** Planters, bollards, bike racks, parking meters by the parked cars, blue mailboxes, phone booths, fire alarm posts, works on the pavement with barriers and cones, rubbish bags in the ruins, and crates in the Steadfast sector. Each sector has its own mix, and nothing is placed on top of anything else.
- **Nothing in the road.** An audit of everything the city builds found two buildings standing in streets. The Hub straddled Hale Street and the Moor junction; it now stands in the middle of its own block. The Steadfast compound's derelict jump-off block stood across Steward Street; it's now against the compound's west wall. Farm hedges no longer clip the dirt roads.
- **A roof on the Loomhouse.** From the city, a tower or the dev menu's noclip, the building used to be open to the sky: its ceilings face down, so from above they weren't drawn. It now has a flat roof over every room and the shell round them, with a parapet and coping, a stair bulkhead, a plant room, air handlers, vents, a radio mast, expansion joints and a water tank you can see over the lobby from the plaza. It's lit by the sky, cloud shadows cross it, it sits over the ceilings, and it costs no extra draw calls. The other buildings you're inside under a sky got the same gap closed: Oathday Hall at the top of the Hub, Acumen's reading hall and laboratories, Veracity's lobby and upper floors have flat roofs with their plant, every family home and the Temperance house a pitched shingle roof with eaves and a chimney, and the underground Steadfast compound rock over its rooms round the Hollow's glass roof.
- **A walkable city.** the Loomhouse's front gate opens once your results are in, and the city outside is solid ground all the way to the Wall. It's laid out from one shared map (`DV.CityMap`): avenues and streets with their real names, the House sectors, landmarks and every family's home. The HUD names the street and sector you're in, and so do save summaries.
  - **Each sector is built its own way:** rows of identical grey Temperance houses with their yards, Acumen glass, Veracity's offices, the Steadfast warehouses, the unsworn ruins. Ground floors have shopfronts (boarded up where it's poor), and some shops are lit after dark.
  - **Landmarks:** the Register Hall, Acumen headquarters, the Temperance council hall, the Steadfast compound, the Needle, the Hub, the marsh and its Ferris wheel, and Concord Headquarters out among its farms. The Wall rings the city and the farmland with watchtowers and a gate.
  - **Streets** have pavements, kerbs, lanes and crossings. Street furniture is laid along every kerb, in chunks near you: lamps, trees, hydrants, benches, bins, news boxes, dead traffic signals, name signs at the corners and parked cars. Buildings, furniture and cars are solid.
  - **the Loomhouse from outside** has a proper concrete exterior, and outer walls no longer show interior paint.
- **Streets that work** (`DV.Roads`). Every junction inside the Wall has continental crossings on each arm, and stop lines where the traffic comes up to it. Two-way streets have the double yellow and dashed parking-lane lines. All of it is worn by sector: crisp downtown, half gone in the ruins. Working junctions have a signal pole on each corner, with the traffic's head on the far right corner and a second head on a mast arm over its lane. Walk signals face across each road, and the street-name blades hang on the poles. The signals run a cycle (green, amber, all-red, then the cross street), offset so a car at the limit meets a run of greens. The ruins' signals went dark years ago, and a third of the Steadfast sector's are down. At night every lamp glows.
- **Traffic that obeys them.** Cars stop at the line on red (and on amber when they can do it without slamming the brakes), pull away on green, and slow down and look at a dead junction. They turn left and right into the cross street when there's room, and only turn left when nothing is coming the other way. They show brake lights, tail lights and headlights after dark, and indicate before a turn. People wait at the kerb for the white man.
- **Buildings with a logic to them** (inspired by how GTA IV's Liberty City and Mafia's Lost Heaven are built). Each deep block has an alley down the middle with bins, back stairs and wooden poles carrying the wires. On each side, standard 7.6 m lots (the old 25-foot lot) front the street and are built right up to the pavement, so the street is one continuous wall. Neighbours keep close to each other's height, and the corners stand taller.
  - **Walk-ups** in brick or Halcyon greystone have bay windows, a belt course over the shops, a two-tier cornice, awnings and the odd fire escape.
  - **Lofts** have big steel windows, stepped parapets, water towers and skylights.
  - **Offices** have a stone base and a crown.
  - **Downtown towers** stand on a podium, set back from the street and step in twice to a crown and spire.
  - Shopfronts are only on the street side (and round the corner on a corner lot); backs and party walls are plain. A blank side wall rising over a lower roof still carries a faded painted sign. Roofs have stair bulkheads, plant, chimneys, aerials and Halcyon's water towers.
- **Concord's farmland, inside the Wall.** The city stops about 640 m from the centre; past it, all the way out to the wall, are the farms that feed it, and you can walk them.
  - **Fields:** section roads of packed dirt carry on the city's grid between parcels. Each parcel is split into long strips of wheat, green crops, fresh ploughing, pasture and fallow, with hedgerows between them and orchards in rows.
  - **Farmsteads** stand where the roads meet: a farmhouse, a red barn, a silo and grain bins.
  - **Concord Headquarters,** west along Meridian Street: the meeting hall, a greenhouse, a storehouse, the cabins in an arc, the great oak and an arch with the Concord sign.
  - **Farm life:** cows, sheep, goats and chickens graze the pastures and yards, and farm hands work the fields and stead yards (you can talk to them). Animals and workers only wake near you, so the farmland costs nothing at a distance. Windpumps, field depots, camps and gardens fill the gaps between steads.
  - The HUD says **Concord Farmland**. Cars and pedestrians keep to the city's streets.
- **The Wall, as the film shows it.** It isn't a fence at all: it's a wall right round the city and its farms, about 1.13 km out.
  - **The wall:** 18 m of poured concrete (formwork panels, rows of tie holes, rust and weather running down it). Buttresses climb its inner face, there's a ledge halfway up, vents low down, and a walkway along the top with a rail and a parapet.
  - **On top:** a steel frame carries the electrified mesh another 16 m up, with girders, cross-bracing in every bay, razor wire along the crest and red lamps on the posts.
  - **Towers and gate:** a dozen watchtowers stand over it, each with a lit cabin, an aerial and a searchlight looking in. The gate, at the far end of Meridian Street past the farms, is a gatehouse: two towers, a lintel with the frame carried across it, and two shut steel doors with ribs, bands and a hazard stripe.
  - **The cordon:** nobody gets near it. In front of the wall runs a security fence with barbed outriggers and yellow RESTRICTED signs, then a concrete strip, the patrol road, an apron at the wall's foot, and floodlight masts that come on at dusk. You can walk up to the cordon and look; at the gate, a checkpoint (guard booth, the barrier arm down, HALT) stops you.
  - **On the map:** the wall at its true thickness, its towers, the cordon as a dashed line, and the farmland inside it (fields by crop, orchards, farm roads and steads). The City view opens zoomed in on the city; Fit shows the whole of it out to the wall.
- **The High Line's columns stand on the pavement.** Where an avenue crosses under it, the deck spans the junction from a bent past each corner, the way the Loop does it, instead of standing in the road.
- **Street life.** Pedestrians dressed for their sector walk the pavements and cross at corners on the walk signal (or, where the signals are dead, when it's clear). Speak to one and they answer, and brush past a group and someone says something. Traffic keeps right (Shore Street is one-way under the high line), queues, stops for you or for people crossing, and honks. Engines are positional sounds.
- **Vehicles** are low-poly models in the game's style (a bus, saloons, hatchbacks, vans, pickups, Steadfast jeeps): wheels and arches, glass and pillars, lights, doors on the kerb side, one draw call each. Shore Street has a proper bus stop: shelter, lit advert, timetable, pole, street sign, crossing and road paint.
- **Walking home.** Instead of taking the bus you can walk to your family's front door in your sector (for Concord, a truck where Meridian Street leaves the city). The objective marker points there once it's the nearer way.
- **The world map.** The Map tab has a **City** view beside the local one: the Wall and its gate, the farmland, the marsh, every block tinted by sector, the main streets by name (all of them when zoomed in), the high line, the landmarks, your home and the objective. You show as an arrow in the streets, or as a marker on the place you're in. Zoom, pan and hover for names. Sectors you've walked through are named brighter.
- **The sky and the hour.** The sky is a shader dome. It keeps each zone's colours and adds a haze band on the horizon, a glow where the sun is behind the overcast, and stars after dark. Outside the Loomhouse the hour shows: the sun crosses from east to west, the late afternoon warms, sunset glows, and at dusk the windows light up across the city and the street lamps come on, each with a halo and a pool of light on the road. Streets, clouds, furniture and people darken with the light.
- **Ambience.** Crickets from dusk to first light, the wind getting up now and then, traffic a few streets off (louder as cars pass you), horns and dogs in the streets, a murmur where it's busy, and birds only by day.
- **Waiting (T).** You can wait anywhere you're free to, not only on a bench. Pick how long, or pick a time: the next call to training, a meal, lights out, noon, the evening, or "until you're called" on Reading Day. The panel warns you if a training block is on right now. The day goes by in a time-lapse: the light moves, the clock spins, and people come and go. Every minute still happens on the way, so the rankings go up at 17:00 if you wait through it, and a call to training, the PA calling your name, or anyone who needs you stops the wait right there. Esc stops it early. Waiting won't take you past midnight. A rest on your bunk before lights out is a time-lapse too.
- **Clock speed.** An in-game hour now takes 6 real minutes (it was 12). **Settings → Clock speed** offers 12, 6 or 3.
- **The Steadfast compound, busy.** The Hollow is full of members, by the hour:
  - **Evenings:** groups round four fire barrels, people leaning on the railing or sitting on it over the rift, walkers on the floor and up on the paths, someone on a ledge with their legs over the edge, customers at the stalls, and a drum circle after dinner that you can hear.
  - **Daytime:** fewer and busier. Members watch the novices at the ring.
  - **Mealtimes:** the members' tables full and a queue at the counter.
  - **Night:** the watch walking the railing.

  They stand, sit, talk among themselves or walk their loop, answer when spoken to, and are solid. The place looks lived in too: the flame and STEADFAST sprayed huge on the north wall, slogans between the paths, novices' names and tallies at eye level, banners hanging from the paths, strings of bulbs across the Hollow, and stalls selling cake and coffee, clothes, and boots and knives. The dormitory's washroom door is no longer behind a bunk.
- **A developer menu for testing** (Settings → Developer, then **`** or Pause → Developer):
  - **Go to:** the city's landmarks, sectors and front doors, or the rooms of wherever you are. Shift+click on the City map goes there too.
  - **Story:** jump to a point in the story (results in with the gate open, the evening at home, Oathday, Steadfast days 2–6, each first week), and to each trial: Stage Two's sessions, Stage Three, Capture the Flag, any one fear, and the four Houses' trials.
  - **Time:** set the hour and the day, freeze the clock or run it ×6/×60.
  - **You:** noclip, which flies through anything: **V** in game toggles it, WASD to move, Space up, C/Ctrl down, Shift faster, and turning it off lands you on the nearest ground you can stand on. Also ×2/×4 speed and endless stamina.
  - **World:** an info readout (zone, room, coordinates, time, frame cost, the street's numbers), hiding the HUD for screenshots, and emptying the streets.
  - **Quests & items:** finish the current objective, or give yourself any item.
- **Weapons in the game's style.** A service pistol (slide, serrations, sights with dots, trigger guard, grip panels), a carbine, and a throwing knife with a diamond-section blade and cord-wrapped handle. The range pistol sits in your hands and comes up to your eye when you aim down the sights. The armoury rack holds real carbines and pistols.

**Build 3: Novitiate**
- **Activities** (`DV.Activity`). These are hands-on stretches of play that take over the controls, camera and HUD, then hand back a result. They run on game time, so pausing freezes them and the QA bots can step them frame by frame. There are eleven:
  - the Steadfast: the fight, the range, the knives, the bags, the zip line, the struggle at the rift.
  - Veracity: the interview, the draught.
  - Acumen: the flasks, the relay board.
  - Concord: the culvert.

  The night trial are chapters of their own.
- **Hand-to-hand combat.**
  - Moves have wind-up, active and recovery phases, with a readable tell on every heavy one. There is blocking with stamina drain, dodging with invulnerability frames, poise, staggers, knockdowns and yielding.
  - Stats scale with Strength, Agility, Resolve, Perception and the Melee skill.
  - The AI keeps a guard up when you're close and adapts to spam. It counters into the opening you leave, and it feints and circles.
  - Mashing one button no longer wins, and only holding block always loses. A typical fight lasts 30–60 seconds.
- **Districts** (`DV.District`). The Steadfast compound is a persistent zone you live in for days. People follow schedules that change from day to day. You sleep in your bunk to start the next day at 06:30, and saves load back to the same day, time and place.
- **The Steadfast compound.** The Hollow with its glass roof and the rift, the dormitory and washroom, the training room (range lanes, knife boards, bags, the ring, the rankings board), the simulation room, the dining hall, the tattoo parlour, the infirmary and the members' quarters. It has 19 people, including the class of eight: Kat, Nate, Josh, Ella, Daniel and Joey from Reading Day, plus Garrick and Bryce.
- **Stage One.**
  - Three days of ranked training with points, lateness and missed-block penalties, a board that updates at 17:00, and the cut on Day 6.
  - Side quests: *Hands Up* (Daniel), *Ink* (tattoos, chosen in the chair), *The Zip Line* (Bo) and *Bad Blood* (Josh).
  - The knife lesson, the ambush, the infirmary, and Mark's questions.
  - A unsworn ending if you're cut, and the first night trial if you're not.
- **The first week, for the other four Houses** (`DV.FirstWeek`). Each week is a chapter that spans days, with a checkpoint on every step. The people you came in with on Reading Day are there in their new House's clothes, and every week has its own evaluation. Some of what you do is recorded for later builds:
  - Veracity: whether Rosa knows, whether you resisted the draught, whether your blankness was exposed.
  - Acumen: whether you read the red folder or tore your page out.
  - Temperance: whether Ezra is now a contact, whether Joan protects you.
  - Concord: whether you saw the peace tin, whether Mary noticed.
- Ten new places: the compound, the Needle roof at night, the fear tank and the beam, Veracity's upper floors, Acumen's labs, Temperance after curfew, the Hayes kitchen, and the orchard by day.
- New animation: fight poses, aiming, throwing, bag work, and seated tells (a hand to the neck, folded arms, a draught slump).

**Presentation**
- PS1-style procedural humans. Each one is a single skinned mesh with head, torso, arms, hands, legs and feet, plus face textures (eyes, brows, mouth, nose), 8 face presets, a dozen hairstyles, body types, height variation, glasses/tattoos/piercings/scarves, and House-coded outfits (Temperance grey, Steadfast black, Acumen blue, Veracity black and white, Concord red/yellow, Unsworn mismatched).
- Optional vertex-snap "wobble", 480p "retro" render scale, nearest-filtered low-res textures, fog, and baked per-vertex lighting from ceiling fixtures and windows.
- **The city beyond the fence.** The flat painted backdrops are gone. Around the Loomhouse there is now a whole procedural city: brick walk-ups and concrete offices on the nearby blocks, a vacant lot across the street, glass towers downtown around the Hub (a bundle of black tubes with twin antennas), ruins and skeleton frames, the dried-up marsh to the east with the old Ferris wheel at the end of the street, and the elevated L on steel bents just past the curb.
  - Distant buildings fade into an aerial haze instead of disappearing into fog, so the skyline reads as layered silhouettes. The fog opens up outdoors and closes in again indoors.
  - An overcast deck drifts overhead and low clouds slide between the towers, partly hiding the Hub. Their shadows move across the rooftops, the plaza and the street, and dim people standing in them.
  - Every few minutes an L train runs the length of the line, right past the plaza. Its rumble, motor whine and rail clatter travel with it and come through the walls muffled when you're inside.
  - The whole city costs about six draw calls. The main menu rooftop looks out over the same city at dusk, with lit windows.
- **Wildlife and small motion.** Pigeons peck and hop about the plaza, the street and the courtyard. Run at them (or walk right through) and the whole flock scatters with a clatter of wings, waits on a lamp post, the bus shelter or the high line, and drifts back down later. Crows and gulls circle over the city and call from where they are. Litter blows across the plaza in the gusts, and the House flags fly in the wind. All birds are a single instanced draw call.
- the Loomhouse is a real building: street, plaza, lobby with the reception desk, a security arch with a barrier arm and scanner lamps, waiting hall, corridors, admin offices, director's office, conference room, records archive, copy room, infirmary, storage, break room, lockers, maintenance, courtyard garden, washrooms, six testing rooms (two sealed), a proctor station and a one-way-glass observation gallery. It has signage, notice boards, posters, clutter and a skyline outside the windows.
- Procedural animation: walk, run, idle, sit, work, type, recline, lie, crouch, cower, guard, arms crossed, clipboard, wave, mop, garden, pace and talk, plus head look-at.

**Build 2: Oathday**
- **Story chapters** (`DV.Chapter`). A chapter is a scripted stretch of story in its own zone, like the simulations, but with cutscenes, crowds and checkpoints:
  - Cutscenes: letterbox bars, camera shots, the player moved by the script.
  - Crowds of extras, seated and standing, with clapping, cheering, cutting, falling and train-strap poses.
  - Beat sequences that wait for time or a condition, and game-time timers (pausing freezes them).
  - A fast-forward.
  - Checkpoints: saving during a chapter and loading puts you back at the start of the current beat. A save from after a chapter's ending loads as free roam.
- **Eight new places:**
  - the family home (five versions, one per House);
  - Oathday Hall on the Hub's 20th floor, with the city 78 m below;
  - the high line walkway, the inside of an L car, the roof, the net room and the Hollow;
  - the Temperance street, the Acumen reading hall, the Veracity lobby and the Concord orchard.
- **About 90 people on screen at the ceremony**, including your parents (the same faces as at dinner) and the Reading Day candidates (the same faces, now in their new House's clothes).
- **Consequences:**
  - Your House: the character sheet shows it, plus reputation changes and a transfer flag.
  - Your parents' reaction: a blessing if you asked them about leaving.
  - Other candidates' choices driven by Reading Day quests and flags.
  - Your Steadfast name; whether you jumped first; whether you lied to Veracity.
- New sounds: applause, the Steadfast roar, crowd murmurs, the knife, blood on each bowl's contents, the moving train you board, a crackling fire.

**Systems**
- Third-person controller with camera-relative movement, stamina, collision with walls, furniture and NPCs, and footstep surfaces.
- Smooth orbit camera with pitch limits, zoom, wall and ceiling collision, and a dialogue framing mode.
- 30 NPCs: 7 Temperance, 6 the Steadfast, 7 Acumen, 5 Veracity, 4 Concord, 1 Unsworn. Each has a name, age, sex, House, look, personality, job, access rights, schedule, dialogue, relationship and memory.
  - Everyone has an ordinary first and last name (Walter Grant, Jess Thompson, Kevin Shah, Nora Kelly, Rose Murphy) — no fantasy names.
  - Candidates wear the clip-on name badge once they've checked in. Staff wear ID lanyards; Steadfast security wear metal badges.
  - Dialogue comes in three tiers: Tier 1 is generated from `lines`, Tier 2 is a handwritten tree, Tier 3 has deep memory.
  - Schedules run on the game clock with A* navigation through doors the NPC is allowed to open. NPCs claim seats and workstations, queue at reception, stop at the security arch to show a badge or tap a keycard, step around each other, hold NPC↔NPC conversations, bark at the player (greetings, "no running", staff-only areas), and use distance-based LOD.
- An old-school dialogue window with speaker, House badge and disposition. Attribute checks such as `[PERCEPTION 6]` are shown greyed out when you can't pass them. Choices have real consequences (quests, items, reputation, relationships, flags), and NPCs remember you ("Back again?", "I still owe you").
- Quest framework with a journal, tracking, compass markers and distance to the objective. There is one main quest and six side quests, with branching outcomes and failure states.
- Inventory: clothing you can equip (it changes your model), consumables (stamina, buffs), readable documents and quest items. You can pick up, inspect and use items.
- Reputation for all six Houses plus per-NPC relationships. Skills improve with practice (empathy, persuasion, deception, stealth, observation, composure…). There are XP and level-ups with attribute points.
- Hidden Reading scoring covers five House aptitudes, behavioural traits (bravery, selflessness, honesty, logic, peacefulness, observation, aggression, resistance, compliance, deception) and a separate blankness score. The result is a single House or **INCONCLUSIVE**. The player never sees a "correct answer" or any numbers.
- **Sound that follows you indoors and out.**
  - Every room has a convolution reverb that suits it: a big echoing lobby atrium, a tiled washroom, carpeted offices, concrete service rooms, open air outside.
  - Outdoors you hear wind, crows and gulls, flag ropes clinking on the poles and a distant elevated train. Indoors the same sounds are muffled through the walls.
  - The outside comes back in near open doors and windows, and the main doors let a gust in as they open.
  - Rooms have their own accents: fluorescent buzz, the simulation core's hum, the boiler, vending compressors, wall-clock ticks, washroom drips.
  - Footsteps, doors and the scanner are positioned and panned, and NPC footsteps are audible.
  - The crowd murmur grows with the number of people nearby.
  - The PA sounds like horn speakers: roomy indoors, echoing outside.
  - Each simulation has its own bed and space.
- PA announcements: group calls, your own call, reminders, and Daniel's final calls. Speech synthesis is optional.
- Save/Load/Continue with an autosave and six manual slots. A save stores everything: world time, flags, doors, taken items, visited rooms, NPC memory, relationships, positions, quests, inventory and Reading.
- Main menu, settings (sensitivity, invert Y, render scale, filtering, wobble, draw distance, FPS counter, volumes, PA voice, room reverb, ambience detail, quest markers, text speed, clock speed), credits, pause menu, wait menu, and a canvas map of visited rooms. The character sheet shows your candidate number.
- Saves are versioned. Build 1 saves migrate automatically: renamed NPCs keep their relationships and memory, and the old candidate card becomes the name badge.

---

## QA performed for this build

The suite lives in `tools/qa/`. Run it with `node tools/qa/run.js`; it needs Playwright, and `tools/qa/README.md` explains the setup. It has 41 test files covering the following, all run in headless Chromium (SwiftShader WebGL):

- Boot and the full UI new-game flow (menu → creator → intro → world) with zero console errors.
- **Static validation:**
  - Every schedule spot exists and can be reached on the nav grid, in every zone people live in, for every day of the Steadfast week.
  - No two people book the same spot at the same time.
  - Every dialogue target node exists, all quest references are valid and every interactable can be reached.
  - All 13 story and simulation zones build.
- **Build 7, the shops** (`stores`): eight shops, each door on a real building front with nothing in front of it, across six sectors, none built until you walk in, all eight fronts one mesh. For each: walk up the pavement to the door, go in, the keeper behind the counter, talk, open the trading panel, click to buy (the scrip comes off, the stock goes down), click to sell (or the diner says it doesn't buy), close it and walk out of the door onto the pavement. An hour's odd job pays; a tattoo at Ortega's stays on, through a save made in the shop that loads on the pavement outside. Shut doors after closing, nothing open past curfew, shown out at closing time. The City map marks them; draw calls inside a shop, by a shopfront, and in the lobby (where the fronts aren't drawn).
- **The city's people** (`lives`):
  - A few hundred residents from all six Houses, every household in its own House's sector; stalls, bread lines, fires, corners, benches and station entrances to use.
  - From the timetable: all at home at 05:30, out by ten, the workers at work at noon, everyone but the Steadfast home by the curfew, all in bed at 01:30; a sample routine through three or more places; trips by the Circle Line.
  - A day fast-forwarded in the street by Wick: seen commuting, at work, out in the evening and going home; nobody in a building or the road, no NaN, in five other sectors too; an hour's wait (T) leaving everyone where the timetable has them.
  - A fight draws a crowd (out of the shops too) that goes back after; a siren hurries them; a word, a shove and a hand with a crate, all remembered (and in the save); rain drawn, hurrying walkers, nobody on a bench in a shower; draw calls downtown at the rush hour; nothing drawn from the lobby; no console errors.
- **Build 6, the Circle Line** (`metro`):
  - Six entrances, each on a real building front with nothing in the doorway.
  - Down the stairs at Hale; people waiting; trains due inside the headway; through a gate on foot.
  - A train runs in; its doors and the screen doors open together; the PA calls it; walk aboard with real movement; sit; ride.
  - Riding: the station slides away; standing free you stagger as it pulls away; the shut doors hold you in; walk through the gangway into the next car; hold a pole and the braking doesn't move you.
  - Steward & Granary: people off, then on, seats with a gap first; walk off; the train leaves without you.
  - A save on the platform loads in the street at that entrance; up the stairs to the same place; commuters come and go at the entrance; curfew shuts the gates; draw calls in budget throughout.
- **Build 5, the campaign** (`campaign`, `camp-all`, `camp-walk`, `weeks-walk`, `beds`):
  - The case opens when the first week ends; the mentor offers it; taking it fades into the chapter on the story's day; the banner at the end brings you home with the next chapter on offer.
  - Every one of the fourteen episodes is played through by a bot (everything looked at, everyone talked to, the risk survived, the choice made); standing in the work when someone arrives is caught, and costs trust.
  - The hearing ends all five ways, each with its closing scene (the vote counted hand by hand, or the way you leave), the epilogue and the end credits, which a click skips; proof, clues, trust and the dead survive a save.
  - Everything in every episode, and in every step of every first week, can be walked to with real movement and collision.
  - Sixteen sleepers in the Steadfast dormitory lie along their bunks, head to the pillow, and stay that way.
- **Build 3, combat and training:**
  - A fight takes over the game.
  - A bot that guards and punishes beats a novice by knockout, only holding block loses to a boxer, and holding Q yields.
  - The range, the bags and the knife wall each score out of 100 and hand the controls back.
- **Build 3, Steadfast days 2–4:**
  - Arrival, the living compound, sleeping to Day 3, and the range, bags and spar against Joey, all scored.
  - A save made mid-afternoon in the compound loads back to the same day, time, place, people and points.
  - Daniel's evening request, and Day 4's knives, range and ranked fight against Bryce.
  - The board at 17:00, and the zip line ride.
- **Build 3, Stage One:**
  - The knife lesson and the scar, then the fight against Josh.
  - The ambush: the struggle, the fight, the infirmary, and Josh expelled.
  - The cut on Day 6, then the night trial through to STAGE ONE COMPLETE.
- **Build 3, the first week:** each of the four House weeks is played start to finish, down to its banner, and a save made after it loads as free roam.
- **Build 4, the city** (51 checks):
  - Out through the gate on foot and along the streets. Buildings, the Loomhouse's walls, the shore and the Wall keep you in.
  - The HUD names the street and the sector. Street furniture stands clear of buildings and traffic lanes, and is solid.
  - People walk the pavements, dressed for their sector. They talk when spoken to and you can't walk through them.
  - One-way traffic on Shore Street keeps to its lanes and stops (and honks) for you. Nothing is drawn deep indoors.
  - The world map draws the city and where you are. A save made out in the streets loads back there, and the walk home ends at your own door.
  - The High Line's columns all stand on a pavement, none in a road.
  - Nothing the city puts up (19,000 pieces) stands in a road or a farm road, and no street furniture is off the pavement.
  - The Wall: you get as far as the cordon and no further, not even at the gate. The wall runs right round the city with no gaps, and it has its towers and lamps. The Concord truck waits inside the cordon.
  - Concord's farmland lies inside the wall: its fields, orchards and steads are all there and none is out of place. You can walk out of the city along Meridian Street into the farms, Concord Headquarters stands inside the Wall, and the map names the farmland and what's outside the wall.
  - Junctions have paint, poles and lamps. A signal is never green both ways, and the walk signal only shows with its green.
  - Cars stop at the line on red and never run one. They turn at junctions and never drive into each other. People cross on the white man.
- **Invisible walls** (8 checks): every collider the city puts up within reach stands inside the thing it was built for (19,000 of them; the turned ones stand out at most 22 cm), and every one of the Loomhouse's walls, props and cars has something drawn where it stops you. The player walks up to the rubble in the empty lot by the FURNITURE sign from every side and stops against it, walks out of the front plaza through the gate and along Shore Street both ways into the city, and stops at the plaza's fence right where it stands.
- **Build 4, waiting and the clock** (31 checks):
  - The clock speed setting.
  - T opens the wait standing up. The keys work on the panel, and the time-lapse runs and ends by itself. Esc stops it early.
  - It won't cross midnight. In Steadfast it stops at the call to training (nothing missed), and it warns about a block that's on now.
  - The rankings go up at 17:00 while you wait through it. A conversation that takes over mid-wait gets the screen back.
  - The bunk rest is a time-lapse, and T does nothing in a chapter.
- **The main menu** (77 checks):
  - **The menu:** the logo and oath, the bronze-framed buttons in the game's serif, the bowls (each drawn), the keys and the version line, and nothing left of the old skin; the keyboard (past a disabled button; Enter; Esc out of a panel; ← → through the highlights); Settings over the running reel; Credits naming the song; Continue from a real save (the reel and the theme stop); the layout at 1024×600, 1280×720 and 1920×1080 with nothing overlapping.
  - **The reel:** it opens on the city; each House's highlight plays in its own place with its people at their routine, inside the draw-call budget; the dip to black covers the screen (with the next House's mark) before a place is swapped (and says LOADING when it's built); it goes on by itself and round again; three times round leaves nothing behind; New Game from the middle of it (even mid-wipe) puts you on the rooftop for the creator.
  - **Free-running:** every step is on a roof or an obstacle and nothing is run through (sampled every 20 ms), three runners in their own lanes, all the moves, the flip and the roll turning the body over, no shadow in the air.
  - **The theme song** (stand-in players: no SoundCloud or YouTube from the test machine): SoundCloud's player in view, waiting for a click, the menu's music stepping aside, the volume from Settings, ♪ and ✕, YouTube taking over if SoundCloud says no, the synth if neither will, and the fade on the way out. From disk it doesn't try to stream.
- **Physics** (17 checks): walking into a bin shoves it and running knocks it over; it lands (never through the ground), stops and sleeps; knocked at a wall it stops at the wall; on its side it rolls across its axis far more than it slides; bodies knock each other on; a car knocks a cone flying without slowing; people shove bins aside; a wild knock is held to what a car could do and settles; a 10 fps sprint never carries you through a 10 cm wall; you're never left inside something pinned against a wall; you slide along walls; a car's nose dips braking and settles.
- **Physics, part two** (29 checks, `physics2`): a bin run into goes over and rolls off a little; kicked again where it lies it rolls away and settles; a crate dropped from 3 m lands on time, bounces a little and settles; a ball bounces back high, a rubbish bag not at all; a crate dropped onto another rests on it, and falls when the bottom one is knocked away; the streets' own stacks stand where they were put; a ball kicked at a run flies, rolls and turns, a can goes over and rolls; landing beside cans makes them jump; a passer-by steps round a bin lying in the way; a walk at once, a run built up to, a slide when you stop from one; you step up a 22 cm ledge and not a 60 cm one; coyote time and the jump buffer; standing on a crate; a car pulls away without a jolt; it stops for you 45 m off, knocks you down 3 m off (you get up again) and the people near react; no NaN anywhere; the step's cost.
- **The developer menu** (24 checks): it's off by default, and the toggle at the bottom of Settings turns it on. Covered: the key and the pause entry, going to a landmark, setting the hour (the lamps come on), noclip ×4 through a wall, the readout, hiding the HUD, emptying the streets, Shift+click on the City map, jumping to a Steadfast day, a first week and Oathday, and turning it off again.
- **Playthrough at a human pace:** walking with the movement keys and reading dialogue at reading speed. It covers Claire's results and the camera afterwards, out through the gate to the bus, and the ceremony for all five Houses. The Steadfast suite also checks the camera after the range and the bags.
  - Veracity: the evidence, the interview (five lies caught, one truth miscalled), the verdict, the truth game, Rosa's warning, and holding one answer in under the draught.
  - Acumen: both benches in the fewest moves, the office key, the red folder, getting caught by the archivist, and the exam.
  - Temperance: asking all seven, a fair run, dinner, being stopped by the patrol, the envelope to Ezra, and Joan.
  - Concord: both sides heard, the culvert dug, consensus at the circle, and the bread.
- **Dialogue fuzzing:** a random walk through all 30 NPC trees.
- **Main path**, start to finish: reception → name badge → security arch → PA call → Claire → draught → all three simulations → result → banner → save.
- **Checkpoint:** the arm blocks you until you show the badge, and the lamp flashes red when you push at it. NPCs coming through all stop to show a badge or tap a keycard. Ducking under gets you caught when the guard is watching and works unseen while he's busy. The option is greyed out at low Agility. Showing the badge from the inventory works.
- **Mouse capture:** the mouse stays locked through dialogue (mouse, wheel and click choose), and is re-captured after clicking a choice with a free cursor or closing the Tab menu.
- **Audio:** per-room reverb and layers from the street to the lobby, hall, washroom, maintenance and courtyard; open-door bleed; the simulation beds; the reverb setting.
- **Save migration:** a v1 save with the old NPC ids loads with relationships, memory, flags and the badge intact.
- **Render budget:** the busiest view (the lobby) went from about 280 to about 190 draw calls, and the front plaza looking out at the city stays well inside the budget.
- **Build 2, story:**
  - After your results the gate opens and the bus takes you home.
  - Dinner choices are remembered.
  - A save made at bedtime loads at bedtime, with dinner already eaten.
  - Your leaning is kept.
  - At the ceremony: 68 people, names in reverse alphabetical order (yours included), Daniel's and Jenna's choices following Reading Day, the knife, the bowl text, and your House, transfer and reputation.
  - The quest completes, the doors open, and you run for the train.
- **Build 2, Houses:**
  - Missing the train, then catching the next one.
  - Jumping too early from the train and falling, then retrying and landing the roof jump.
  - "Who's first?", first jumper, choosing your name, and the Hollow's welcome banner.
  - Each other House's arrival through to its banner, each save from after the banner loading as free roam, and "Begin your first week" carrying on into Build 3.
- **City:** the city builds in a fraction of a second and never pokes into a playable room. The fog opens up outdoors, cloud shadows move and darken people standing in them, and a train runs the whole line with its sound, then stops cleanly (also when you leave the zone mid-pass).
- **Wildlife:** flocks stay on their patch until you run at them, scatter together, perch, and come back down. Walking calmly past doesn't spook them. Crows circle, flags fly, and litter blows about but stays in the plaza.
- **In-game cursor:** menus keep the mouse captured. Hover, clicks, wheel scrolling, slider drags and dropdowns all work through the in-game cursor. With the mouse free it replaces the system cursor, and turning the setting off restores the old behaviour.
- **Crouch & jump:** stamina cost, no jumping when winded, the crouch camera, slow sneaking, sneaking past staff unheard, and no jumping over the security arm.
- **Reception line:** arriving candidates queue, are served in order, get their badge and move on.
- **Blank path:** awareness choices in all three sims give INCONCLUSIVE. Claire's warning, the manual "record it as…" choice, the result slip and the character sheet all reflect it.
- **Passive path:** a player who does nothing still gets through. The dog lunges, the drowning scene plays, and refusing to sit still starts the trial.
- **Side quests:** every one, including the Lucy → Gus → storage → return chain, the lockpick check, the coffee heist, Ruth's archive key and Daniel's full arc.
- **Full-day NPC simulation** (08:00–17:30): no stuck NPCs, no teleports, no failed paths, no doubled seats.
- **Doors:** locked doors block both ways and open with a key.
- **Persistence:** save → reload page → Continue restores state. Two playthroughs in one browser session also work.

Bugs found and fixed during Build 4:
- **An invisible wall in an empty lot.** A slab of rubble turned at an angle in an empty lot got its bounding box for a collider, so you stopped up to a metre short of it, all round. A turned box is now a grid of small colliders that hug it, and a new suite checks every collider in the city against what it was built for.
- **A stray strip across the facades.** The belt course over the shopfronts ran all the way round each building at first-floor height, so over an empty lot or a lower neighbour it crossed the blank side wall and the old painted sign on it, floating there. Belt courses and cornices now run along the street fronts and stop at the party walls, the party walls are blank brick with no windows, and the painted signs start above the first floor.
- **No roof on the Loomhouse.** See *A roof on the Loomhouse* above.
- **Buildings stood in the road.** The Hub was centred on Hale Street, so its tubes covered the street and the Moor junction. The Steadfast compound's jump-off block was set 9 m out from the compound, which put it across Steward Street. An audit of every piece the city builds against every carriageway found both, and the city suite now checks for it.
- **A car could roll into you.** Traffic slowed in proportion to the gap ahead, at no more than 6 m/s². A car doing 12 m/s that only saw you late couldn't stop in time and touched you. Cars now brake to their stopping distance and look far enough ahead to stop in, braking up to 8 m/s² for someone in the road.
- **You could run through thin walls at a low frame rate.** Each frame's movement was resolved in one jump. At 10 fps a sprint covers half a metre a frame, which could land you on the far side of a fence or a post. Movement is now resolved in steps of a third of your width.
- **People on the pavement stepped the wrong way.** When you were in someone's way, they sidestepped towards you instead of away (a sign error), then crept into you and shoved you back up the street. They now step aside quickly, the right way, and never walk into you.
- **Hardly anyone crossed at the lights.** Someone who decided to cross and saw the hand would give up after half a second and wander off. Anyone waiting also counted cars driving straight on beside them as traffic in the way. They now wait at the kerb for the white man, and only traffic crossing their path, or turning, holds them up.
- **The High Line's columns stood in the road.** Its bents were spaced every 15 m regardless of the streets crossing under it, so wherever one landed on an avenue its legs stood in the roadway and cut that avenue's traffic in two. They now stand on the pavement, and the deck spans each junction.
- **The camera locked after the Reading.** Claire's results talk asked for the completion banner on a real-time timer. A player still reading her last lines got the banner on top of the conversation, and when the talk ended the camera was never handed back. Talking to her again was the only way out.
- **Nothing happened after choosing a House.** The ceremony waited for you to stand within 1.1 m of your place among the novices. They stand shoulder to shoulder and you collide with them, so you could stop just short and wait forever, with the clock stopped. Getting close or pressing E now takes you the last step.
- **The camera froze after the range.** The range finishes itself from inside its own update. The hand-back put the camera behind you, then the rest of that update put the aiming camera back. The activity framework now holds a finish requested mid-update until the update returns. That covers the bags, the knives, fights and the House-week puzzles too.
- **The dormitory washroom door** was behind a bunk.
- **Lit shop windows looked like TV static.** The building seed was interpolated across each face, and the window hash turned the rounding error into noise on every pixel.
- **The PA followed you.** A Loomhouse announcement could still appear after you'd arrived somewhere else.
- **Pedestrians walked under the Hub**, where it stands across two streets. The pedestrian pool also ran dry after a long trip across the city.
- **From outside, the Loomhouse's walls showed interior paint**, and walking into them stopped you dead instead of sliding you along.
- **Temperance roofs looked white.** The gable ends were drawn in raw wall colour. A neighbour's house also stood in the road beside yours.
- **A pigeon spawned in the road**, off a pavement that was narrower than its flock's scatter.
- **A wait could stop a hair short of a call.** The time-lapse adds the minutes up in fractions, and depending on the frame times the sum could land at 07:49.9999 instead of 07:50. The clock read 07:49, and the call to training due at 07:50 never came. The last step now lands exactly on the minute. The waiting suite caught it under load.
- **Waiting dragged at a low frame rate.** The time-lapse ran on capped frame time, so it now follows the wall clock when frames are slow. The side-quests suite found it.

Bugs found and fixed during Build 3's QA:
- **The front gate never let the player out.** Two things stopped you leaving the Loomhouse after your results. The gate's lock only ever opened for NPCs. And the plaza's chain-link fence was built straight across the gate opening, so even an open gate had a fence behind it. NPCs walk on the nav grid, so they never noticed. The old test only checked that the barrier lifted and the bus was available. The new one walks the player out to the street.
- **Fight balance.** Mashing jab always won: it stun-locked the opponent and ran the AI out of stamina. The fix:
  - Recovery can now cancel only into a different move.
  - Guarding costs less stamina, and the AI guards sooner and holds its guard.
  - The AI spots spam and times counters to the opening.
- **The fight camera** sat behind the player and hid the opponent. It now views from the side. On the knife wall it could end up outside the room; a camera anchor fixed that.
- **Real-time timers** in the activities made headless runs non-deterministic. They were moved to game time.
- **Skipping training blocks.** Finishing a block landed three minutes before the next one, so that block never started.
- **Hidden objectives.** One objective that should have appeared stayed hidden.
- **The dialogue window** stayed on screen when an activity interrupted a conversation.
- **The fear sim's debrief** was wiped by re-entering the district. On the beam you could simply wait it out on the roof, and its "crack" key was swallowed by the interact key.
- **Two Steadfast novices** were scheduled into the same waiting spot on Day 6.
- **Leftover state between steps.** State left over from one step of a House week leaked into the next, including talk prompts for people who were no longer there.
- **The Acumen lab bench.** The player's own body blocked the view.
- **The Veracity corridor.** A noticeboard hung in the Hearing Room doorway.

Bugs found and fixed during QA (Build 1 and the pre-Build 2 pass):
- Thin props (railings, queue tape, partitions) didn't block NPC paths, so NPCs walked through the checkpoint railings.
- Claire's results talk didn't auto-start because of a stale NPC distance.
- A long NPC walk could trigger the "stuck" teleport.
- An NPC that started the day queued at reception could stay stuck in line.
- An infinite loop when waiting "until called" before checking in.
- Simulation timers kept running in real time while the game was paused.
- Simulation state carried over into a second playthrough.
- Menu panels let the title text bleed through, and the narration text drew over menus.

---

## Known limitations

- **Free roam.** the Loomhouse (with the city outside it) and the Steadfast compound are the two places you live in. The other four Houses' weeks are scripted chapters: you can walk around afterwards, but their headquarters aren't yet full districts with schedules.
- **Most of the city's buildings are outsides only.** Apart from the Loomhouse and the eight shops you can't go into them, and the landmarks are exteriors for now. A shop's inside is a little larger than its front promises, and you can't see in from the street (the windows show a lit room, not the room). Cars keep to one lane per direction (no overtaking or lane changes) and turn without giving way to people crossing on the same green (they stop for anyone in front of them). People in the street have a line each, not conversations.
- **The city's buildings are outsides only.** Apart from the Loomhouse you can't go into them, and the landmarks are exteriors for now. Cars keep to one lane per direction (no overtaking or lane changes) and turn without giving way to people crossing on the same green (they stop for anyone in front of them). People in the street have a line each, not conversations. The city's residents go into buildings you can't enter (they vanish at the door), only the Circle Line's street entrances hand them over (the platforms and trains have their own commuters), and Concord farm hands stay on the farms.
- **The hour only shows outside the Loomhouse.** The compound is underground, and the story scenes keep the time of day they were made for.
- **Waiting stops at midnight.** For the night, sleep. During a time-lapse the crowd catches up in jumps rather than walking.
- **The ceremony is long.** The ceremony takes a few minutes if you let every name play. Hold Space to hurry it.
- **The story ends at week one.** Each House now has its first week, and the choices along the way set flags for what comes next, but nothing happens after the end-of-week banner yet.
- **Fights are one-on-one** and only in the Steadfast compound (and on the street outside the Loomhouse, for testing).
- **No authored art or audio.** Everything is procedural, which keeps the download tiny but limits facial expressiveness and gives a synth-like sound palette.
- **Simple animation.** Animation is procedural pose blending, not motion capture. There are no IK foot plants on stairs, and sitting transitions are short lerps.
- **NPC movement is simple.** NPCs follow nav paths with basic local avoidance (they hang back, pause, or step round on the right). In very tight crowds they can still brush through each other. The player is solid to them, and they wait or say "excuse me".
- **Dialogue camera** is a fixed over-the-shoulder framing and can clip slightly in very tight spaces.
- **Pointer lock** needs one click on the game. After that it holds through dialogue and menus. Pressing Esc releases it on purpose. Some browsers refuse pointer lock from `file://` or inside iframes; the hold-and-drag fallback always works.
- **Spoken PA** (optional speech synthesis) can't be routed through the game's audio effects, so only the PA chime gets the horn-speaker and echo treatment.
- **No mid-simulation saves** (by design), and only one in-game day is scripted. After 17:00 the building quietly empties.
- **Performance** depends on the GPU. The static level is batched into one draw call per material. A typical frame in the hub is 60–85k triangles and 45–190 draw calls. Each character draws in one call, and door details and NPC shadows are culled with distance. The busy lobby is the worst case. Integrated GPUs should run it at the default "Retro (480p)" render scale, while "Native" resolution on a 4K display may struggle.
- **Physics is for the street's loose things.** Bodies are circles in plan against walls and each other, with a height: they rest on top of each other only on flat tops (crates, newspaper boxes), and a box doesn't tumble end over end through the air (it spins, and rocks over on landing). Kerbs are a drawn 7 cm lip you walk over (the step-up is for real ledges, up to 30 cm). Only people walking the pavements step round things; the people in the pavement scenes just push them aside, and the Order's patrols don't touch them. Indoors, furniture is still fixed. Being knocked down by a car costs stamina but no health.
- **The theme song needs a connection** and the page served. Opened from disk, or offline, the menu plays its own music.
- **Desktop only.** No gamepad or touch controls yet. The main menu works from the keyboard as well as the mouse.

---

## Next build recommendations

1. **Stage Two in full.** Turn the Steadfast nightscape into a run of simulations, one fear per day, each with its own way out, and show your fears in the Hollow's ranking.
2. **The other four headquarters as districts.** Give the Register Hall, Acumen headquarters, the Temperance sector and Concord farm the compound's treatment: schedules, sleeping, daily routines between the campaign's chapters.
3. **Payoffs, further.** The campaign already reads most of the first weeks' flags; carry them into a second year:
   - Rosa protecting you, Dr. Park as an ally, and the red page in your pocket.
   - Ezra's washer, Joan's list, and Mary's doubts about the bread.
   - Hollis spared or sentenced, Josh expelled, and Daniel cut or saved.
4. **Visiting Day.** Your parents come to the compound or your headquarters, and what you told them at dinner in Build 2 comes back.
5. **Combat, deeper.** Grapples, using the ring's ropes, multiple opponents in the ambush, and a sparring partner who remembers how you beat them.
6. **Content pipeline.** Optional loading of authored glTF characters and props from `assets/`, with procedural fallbacks. A small in-browser dialogue and quest editor would also help, since the trees are already plain data.
7. **Animation.** Layered upper and lower body, IK feet, facial visemes during speech, and more idle variety.
8. **Audio pass.** Voiced key lines (or better speech synthesis), recorded ambience and adaptive music stems.
9. **Accessibility.** Rebindable keys, gamepad support, a subtitle size option, a colour-blind-safe UI and reduced-motion settings.
10. **Engineering.** Run `tools/qa` in CI on every push, and split the longer suites so they run in parallel.
11. **The city, inside and out.** More shops (and shop people out on the pavement with their deliveries), stairwells, traffic that gives way properly and changes lanes, and the city on the clock for every House once their headquarters are districts.
