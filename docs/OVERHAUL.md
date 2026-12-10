# The Overhaul — from the novel's logic and Morrowind's

*Reference: `docs/LORE_NOTES.md` (world notes taken from the novel, in our own words). Everything we ship
is original: our own cast, our own lines, our own documents. The book gives the city its rules; it does
not give us text.*

## What we take from the book

The city is a political machine that is running down. Abnegation governs and gives things away; Erudite
publishes reports against them every week and wants an elected council (and the cars and the fruit);
Candor judges and says what it thinks; Amity feeds everyone from outside the Fence; Dauntless guard the
Fence and run the control room; the factionless do the work nobody else will, for food. Every faction
has drifted from its manifesto. Being Divergent is dangerous because a mind that moves in more than one
direction can't be steered — and somebody is building the thing that steers.

## What we take from Morrowind

| Morrowind | Here |
|---|---|
| Talk to anyone, by **topics**; everyone knows the news and the rumours, and their faction colours the answer | Every one of the city's residents (js/game/lives.js) answers on topics: *latest news*, *rumours*, *the Council*, *the Erudite reports*, *the factionless*, *the Fence*, *my work*, *directions*, and their own faction's topics. A dangerous topic, *Divergent*, is one you learn and shouldn't say out loud. |
| **Disposition**; admire, intimidate, bribe | Each resident's opinion of you (their memory + their faction's standing); **Admire** (Charisma), **Intimidate** (Strength), **Bribe** (scrip). Hated → they won't talk; liked → they tell you a *secret* (a hidden place, a stash, a shortcut). |
| **Books** everywhere, a world you learn by reading | **The papers**: *the Erudite Report* (one each day, getting worse) and *the Candor Daily* (the other side), on noticeboards and from vendors; faction histories, the manifestos, letters, graffiti. All go into the Codex under *Documents*. |
| **Guilds with ranks** and questlines | Faction halls with a duty-giver after initiation; ranks with requirements (standing + skills); each faction's line asks whether you serve the manifesto or what the faction has become. (Phase 3.) |
| **A map you explore** with places that reward you | The book's places: Millennium park and its mirror bean opposite Erudite HQ, the dead pier, the empty city north of the bridge, the Hancock roof, the Fence gate and the apple trucks, the clothing depot, the sewers under the ruins. (Phase 2.) |
| **A world that moves without you** | The news changes every day; at midnight the city's lights go out — except Erudite's; Amity trucks at the gate in the morning; the Fence watch changes. |
| **Skills by use** | Already: DV.Stats.practice. |

## Phases

1. **The talking city** — DV.News (the papers, day by day) + DV.Topics (Morrowind topics for every
   resident, disposition and persuasion) + noticeboards across the city. *(this phase)*
2. **The book's city** — Millennium park opposite Erudite HQ (the bean you can walk under, the rusted
   mammoth), lights-out at midnight with Erudite HQ lit all night, the Abnegation clothing depot, the gate
   and the apple trucks, the sewers under the ruins with their own secrets.
3. **Faction halls and ranks** — a duty-giver in each faction's headquarters, ranked questlines (four
   ranks each), promotions with requirements.
4. **Suspicion** — the leaders and the Erudite watch for the Divergent: doing too well in a simulation,
   asking about it out loud, being seen where you shouldn't. Hide in the middle of the pack, or don't.
5. **The night the city sleeps** — the campaign's last act echoes the book's structure in our own story:
   the "tracker" injection, the night the Dauntless walk in their sleep, the control room, the flight.
