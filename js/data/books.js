/* ==========================================================================
   OATHBOUND — the city's books (pure data)
   What the city has written about itself, the way Morrowind's shelves were
   full of its own histories, pamphlets and diaries: each by somebody, from
   somewhere, with an axe to grind. Sold at Lang's Books, the print shop and
   the depot (js/data/shops.js); read from your inventory, and kept in the
   Codex under Documents once read (js/game/codex.js).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const BOOKS = {
    book_history_five: {
      name: 'A Short History of the Five', value: 6, color: '#2f4f7a',
      desc: 'A slim blue textbook, Acumen-printed, used in the Mid-Levels. Someone has underlined half of it and written "SOURCE?" in the margin of the other half.',
      title: 'A Short History of the Five',
      text: 'CHAPTER ONE: THE QUIETING\n\nIn a single week, a hundred years ago, the old city went dark: the power, the radios, the trains, and at last the people who knew how any of it worked. The authors decline to say why, on the grounds that nobody knows. (A pencilled note: "somebody knows.")\n\nCHAPTER TWO: FIVE PROMISES\n\nThe Houses were not planned. Each began as a handful of people who did one hard thing when it needed doing, and then promised to keep doing it.\n\nIn the Tally Winter the granary keepers took no more than the youngest child in the queue, and three of them starved with the keys in their pockets. Those who lived swore to the tally, and became Temperance.\n\nOn the night the Wall was finished, forty people held its top with lamps until dawn. Thirty-one came down. They became the Steadfast.\n\nFor eighteen months there was no light after dark, until a few hundred who could still read a schematic rebuilt the lake turbines by hand. When the first bulb came on, they became Acumen.\n\nAfter the Pump Riot, in which two hundred died over a rumour, a schoolteacher named Odile Marsh set a table in the square and began writing down what people swore had happened, under their names. The ones who signed her Register became Veracity.\n\nIn the second spring, a few hundred walked out into the ash fields with seed in their pockets and brought the first harvest home on their backs. They became Concord.\n\nEach House keeps the part of the city it first saved: Temperance the council and the stores, the Steadfast the Wall, Acumen the power and the schools, Veracity the courts and the Register, Concord the fields. (In the margin: "and who saved the ones who didn\'t do anything?")\n\nCHAPTER THREE: OATHDAY\n\nAt sixteen every citizen sits the Reading, and then binds their wrist with the ink of a House, freely and for good. Most take their own House\'s band. Those who take another are called transfers. Those who fail their novitiate, or cut their band, are called unsworn, and stand outside the city\'s compact. The authors note that the arrangement has lasted a hundred years, and consider this proof that it works. ("SOURCE?")',
    },
    book_fifty_chairs: {
      name: 'Fifty Chairs: How the Council Sits', value: 1, color: '#8a8680',
      desc: 'A grey pamphlet, stapled, free at the Council Hall door. It has been read so often the staples have rusted.',
      title: 'Fifty Chairs',
      text: 'WHY FIFTY, AND WHY US\n\nThe council has fifty members, all of Temperance. We did not ask for it. The founders gave the government to the House that would want it least, reasoning that those who do not want power will not abuse it.\n\nEvery other House sends a representative to the council\'s sessions. They may speak on any matter. They may not vote. The Acumen representative is chosen by examination. The Veracity representative is chosen by Veracity, loudly.\n\nThe council decides by agreement. No measure passes while any member objects, which is why the council is slow, and why nothing it has decided has ever been undone.\n\nThe ledgers of the city\'s stores are kept at the Council Hall and may be read by anyone who asks. (Few ask.)\n\nIF YOU WOULD LIKE TO HELP: the kitchens need hands on Mondays, the depot on Thursdays, and everyone, always, needs someone to sit with.',
    },
    book_debates: {
      name: 'Oath over kin: the Tribunal Debates', value: 4, color: '#1a1a1a',
      desc: 'Transcripts of a Veracity tribunal session on transfers, printed in full, with every interruption left in.',
      title: 'Oath over kin: the Tribunal Debates',
      text: 'TRIBUNAL OF THE REGISTER HALL — ON THE QUESTION OF TRANSFERS AND THEIR FAMILIES\n\nTHE CLERK: The question before the tribunal is whether a transfer may visit their family of origin.\n\nADVOCATE (Steadfast): Oath over kin. It\'s carved over our door. A transfer who keeps looking back never arrives.\n\nADVOCATE (Temperance): The phrase means the House comes first. It does not mean the family stops existing.\n\nADVOCATE (Acumen): The data show that transfers who maintain family contact rank lower in novitiate.\n\nADVOCATE (Concord): Or that families who are loved come to visit. Correlation, dear.\n\nTHE CLERK: Order.\n\nADVOCATE (Acumen): I object to "dear".\n\nTHE CLERK: Noted, and not sustained.\n\nRULING: One Kin Day each novitiate, at the discretion of the House. A transfer may not be punished for being visited, only for clinging. (The tribunal declined to define clinging, on the grounds that everyone present knew exactly what it meant.)',
    },
    book_fence_notes: {
      name: 'Notes from the Wall', value: 5, color: '#3a1e18',
      desc: 'A Steadfast guard\'s notebook, black-covered, the corners chewed. It turned up in a box at the repair shop. Nobody claimed it.',
      title: 'Notes from the Wall',
      text: 'Week 1. Cold. Nothing comes. The gate is the width of a house and it locks from OUTSIDE. Asked the sergeant why. He said "Above my pay." I don\'t get paid.\n\nWeek 3. Concord trucks at seven, every day, apples and crates. They sing. Moreno says if you don\'t smile back they keep singing until you do. He\'s right.\n\nWeek 6. Patrol past the farms. Past the last field the road keeps going. We stopped where we were told to stop. There were tracks in the mud that weren\'t ours.\n\nWeek 9. Somebody asked what we\'re guarding the city FROM. Sergeant said: from whatever\'s out there. Somebody else said: or whatever\'s in here. Nobody laughed. Then everybody laughed too long.\n\nWeek 14. Low-ranked novices get the Wall. I used to think it was a punishment. It isn\'t. It\'s the only quiet place in the city, and quiet is where you hear yourself think, and I think the Wall was built facing the wrong way.',
    },
    book_orchard_year: {
      name: 'The Orchard Year', value: 3, color: '#7a4a24',
      desc: 'A Concord almanac: what to plant and when, recipes, songs, and how to run a meeting where everyone agrees. Smells faintly of apples.',
      title: 'The Orchard Year',
      text: 'SPRING. Plant the beans when the oak leaves are the size of a squirrel\'s ear. Mend the truck.\n\nSUMMER. The truck leaves the gate at seven. Bring the Steadfast at the gate a basket; they pretend not to want it.\n\nAUTUMN. The apples. Everyone picks: children, visitors, the unsworn who come out to the fields (feed them first, and pay them the same).\n\nWINTER. The circle meets in the long hall. ON CONSENSUS: Nobody speaks twice until everyone has spoken once. Nobody leaves angry. If two people cannot agree, they are sent out to the orchard together with one ladder and come back when they have picked a basket. Nobody has ever failed to come back. Several have come back married.\n\nA RECIPE FOR PEACE BREAD: flour, water, salt, honey, and what the dispensary sends in the tin. (The tin\'s label has been carefully cut off this copy.)',
    },
    book_aptitude: {
      name: 'On the Reading Simulation', value: 8, color: '#1f3d68',
      desc: 'A Directorate technical pamphlet "for testing staff only". This copy has a library stamp from the Loomhouse and the word RECALLED across the cover.',
      title: 'On the Reading Simulation (testing staff only)',
      text: 'THE SERUM. A compound administered before the simulation that induces a waking dream. The dream is read by the testing apparatus and scored against the five profiles.\n\nTHE STAGES. The candidate faces a sequence of situations, each of which rules out one or more Houses. Most candidates are resolved by the second stage.\n\nIRREGULAR RESULTS. In fewer than one in a hundred candidates, the stages fail to rule out more than one House, or the candidate behaves in the simulation as if aware that it is a simulation. Such results are statistical noise and must not be discussed with the candidate.\n\nPROTOCOL. Irregular results are to be recorded by hand and escalated to the Director in person, within the hour. Do not enter irregular results into the general system. Do not discuss irregular results with technicians from other Houses.\n\nLOT NUMBERS. Draught lots are numbered. Report any adverse reaction to the lot number on the vial. (Someone has circled "33" on the back page, three times, and written underneath: "they knew".)',
    },
    book_trains: {
      name: 'What the Trains Carry', value: 2, color: '#5a5048',
      desc: 'An oral history of the unsworn, written down by a Veracity clerk who sat at their fires for a winter. Cheaply printed. Passed hand to hand.',
      title: 'What the Trains Carry',
      text: '"Who drives the trains? We do. Who empties the bins, mends the roads, runs the buses? We do. Who\'s on the ledger for it? Nobody. We get fed for it, by the grey ones, and we\'re grateful, and we\'re tired of being grateful." — a driver, the night line\n\n"I failed the Steadfast. I was third from the bottom. Third. I think about the two below me more than I think about anything." — a woman by the tracks\n\n"The tunnels under the old L go further than the maps say. We know where. We don\'t say." — an old man who would not give his name\n\n"They test you at sixteen and tell you what you are. Down here nobody tells you anything, and you have to work it out yourself. Some of us are better at that than the people who passed." — a boy, about seventeen, who laughed after he said it',
    },
    book_ordinance: {
      name: 'The Lights Ordinance (with commentary)', value: 2, color: '#d8d8d0',
      desc: 'The text of the city\'s lights ordinance, with a Veracity commentary in the margins in red.',
      title: 'The Lights Ordinance',
      text: 'ORDINANCE OF THE COUNCIL, YEAR FORTY\n\n1. All lighting in all buildings within the Wall shall be extinguished at midnight and not relit before five, save in the infirmaries.\n[Commentary: the power comes from the fields of panels by the marsh, and the batteries are old. Every House agreed. Even Acumen, at the time.]\n\n2. Street lamps on the principal routes may remain lit.\n\n3. The Council may grant exemptions for essential work.\n[Commentary: one exemption has been granted in the ordinance\'s history, to the Acumen Directorate, "for research". It was granted in a year nobody now on the council remembers, and has never been reviewed. Their tower burns all night. Ask what the research is. We did. We are still waiting.]',
    },
  };

  const D = DV.Items.defs;
  for (const id in BOOKS) {
    const b = BOOKS[id];
    D[id] = { id, name: b.name, cat: 'misc', usable: true, desc: b.desc, value: b.value, use: { type: 'read', title: b.title, text: b.text }, icon: { shape: 'book', color: b.color } };
  }
  DV.BookIds = Object.keys(BOOKS);
})();
