/* ==========================================================================
   DIVERGENT — the city's books (pure data)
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
      desc: 'A slim blue textbook, Erudite-printed, used in the Mid-Levels. Someone has underlined half of it and written "SOURCE?" in the margin of the other half.',
      title: 'A Short History of the Five',
      text: 'CHAPTER ONE: THE FOUNDING\n\nNo reliable record survives of the war that came before the city. What survives is its lesson. The founders, surveying what was left, asked one question: what in us made this happen? They did not agree on the answer, and their disagreement is the city.\n\nThose who blamed aggression laid down their arms and became Amity. Those who blamed ignorance took up study and became Erudite. Those who blamed duplicity forswore the lie and became Candor. Those who blamed selfishness forswore the self and became Abnegation. Those who blamed cowardice walked into fear and became Dauntless.\n\nEach faction was given a part of the city\'s work in keeping with its virtue: Abnegation the council, Candor the courts, Erudite the schools and the laboratories, Amity the farms and the counselling of the troubled, Dauntless the Fence and the city\'s protection.\n\nThe Fence was raised in the first decade, for the city\'s safety. (A pencilled note: "safety from WHAT?")\n\nCHAPTER TWO: THE CHOOSING\n\nAt sixteen every citizen is tested for aptitude and then chooses, freely and finally. Most remain where they were raised. Those who do not are called transfers. Those who fail their initiation, or abandon their faction, are called factionless, and are outside the city\'s compact. The system has endured for over a century, which the authors consider proof of its wisdom.',
    },
    book_fifty_chairs: {
      name: 'Fifty Chairs: How the Council Sits', value: 1, color: '#8a8680',
      desc: 'A grey pamphlet, stapled, free at the Council Hall door. It has been read so often the staples have rusted.',
      title: 'Fifty Chairs',
      text: 'WHY FIFTY, AND WHY US\n\nThe council has fifty members, all of Abnegation. We did not ask for it. The founders gave the government to the faction that would want it least, reasoning that those who do not want power will not abuse it.\n\nEvery other faction sends a representative to the council\'s sessions. They may speak on any matter. They may not vote. The Erudite representative is chosen by examination. The Candor representative is chosen by the Candor, loudly.\n\nThe council decides by agreement. No measure passes while any member objects, which is why the council is slow, and why nothing it has decided has ever been undone.\n\nThe ledgers of the city\'s stores are kept at the Council Hall and may be read by anyone who asks. (Few ask.)\n\nIF YOU WOULD LIKE TO HELP: the kitchens need hands on Mondays, the depot on Thursdays, and everyone, always, needs someone to sit with.',
    },
    book_debates: {
      name: 'Faction Before Blood: the Tribunal Debates', value: 4, color: '#1a1a1a',
      desc: 'Transcripts of a Candor tribunal session on transfers, printed in full, with every interruption left in.',
      title: 'Faction Before Blood: the Tribunal Debates',
      text: 'TRIBUNAL OF THE MERCILESS MART — ON THE QUESTION OF TRANSFERS AND THEIR FAMILIES\n\nTHE CLERK: The question before the tribunal is whether a transfer may visit their family of origin.\n\nADVOCATE (Dauntless): Faction before blood. It\'s carved over our door. A transfer who keeps looking back never arrives.\n\nADVOCATE (Abnegation): The phrase means the faction comes first. It does not mean the family stops existing.\n\nADVOCATE (Erudite): The data show that transfers who maintain family contact rank lower in initiation.\n\nADVOCATE (Amity): Or that families who are loved come to visit. Correlation, dear.\n\nTHE CLERK: Order.\n\nADVOCATE (Erudite): I object to "dear".\n\nTHE CLERK: Noted, and not sustained.\n\nRULING: One Visiting Day each initiation, at the discretion of the faction. A transfer may not be punished for being visited, only for clinging. (The tribunal declined to define clinging, on the grounds that everyone present knew exactly what it meant.)',
    },
    book_fence_notes: {
      name: 'Notes from the Fence', value: 5, color: '#3a1e18',
      desc: 'A Dauntless guard\'s notebook, black-covered, the corners chewed. It turned up in a box at the repair shop. Nobody claimed it.',
      title: 'Notes from the Fence',
      text: 'Week 1. Cold. Nothing comes. The gate is the width of a house and it locks from OUTSIDE. Asked the sergeant why. He said "Above my pay." I don\'t get paid.\n\nWeek 3. Amity trucks at seven, every day, apples and crates. They sing. Moreno says if you don\'t smile back they keep singing until you do. He\'s right.\n\nWeek 6. Patrol past the farms. Past the last field the road keeps going. We stopped where we were told to stop. There were tracks in the mud that weren\'t ours.\n\nWeek 9. Somebody asked what we\'re guarding the city FROM. Sergeant said: from whatever\'s out there. Somebody else said: or whatever\'s in here. Nobody laughed. Then everybody laughed too long.\n\nWeek 14. Low-ranked initiates get the Fence. I used to think it was a punishment. It isn\'t. It\'s the only quiet place in the city, and quiet is where you hear yourself think, and I think the Fence was built facing the wrong way.',
    },
    book_orchard_year: {
      name: 'The Orchard Year', value: 3, color: '#7a4a24',
      desc: 'An Amity almanac: what to plant and when, recipes, songs, and how to run a meeting where everyone agrees. Smells faintly of apples.',
      title: 'The Orchard Year',
      text: 'SPRING. Plant the beans when the oak leaves are the size of a squirrel\'s ear. Mend the truck.\n\nSUMMER. The truck leaves the gate at seven. Bring the Dauntless at the gate a basket; they pretend not to want it.\n\nAUTUMN. The apples. Everyone picks: children, visitors, the factionless who come out to the fields (feed them first, and pay them the same).\n\nWINTER. The circle meets in the long hall. ON CONSENSUS: Nobody speaks twice until everyone has spoken once. Nobody leaves angry. If two people cannot agree, they are sent out to the orchard together with one ladder and come back when they have picked a basket. Nobody has ever failed to come back. Several have come back married.\n\nA RECIPE FOR PEACE BREAD: flour, water, salt, honey, and what the dispensary sends in the tin. (The tin\'s label has been carefully cut off this copy.)',
    },
    book_aptitude: {
      name: 'On the Aptitude Simulation', value: 8, color: '#1f3d68',
      desc: 'A Directorate technical pamphlet "for testing staff only". This copy has a library stamp from the Testing Center and the word RECALLED across the cover.',
      title: 'On the Aptitude Simulation (testing staff only)',
      text: 'THE SERUM. A compound administered before the simulation that induces a waking dream. The dream is read by the testing apparatus and scored against the five profiles.\n\nTHE STAGES. The candidate faces a sequence of situations, each of which rules out one or more factions. Most candidates are resolved by the second stage.\n\nIRREGULAR RESULTS. In fewer than one in a hundred candidates, the stages fail to rule out more than one faction, or the candidate behaves in the simulation as if aware that it is a simulation. Such results are statistical noise and must not be discussed with the candidate.\n\nPROTOCOL. Irregular results are to be recorded by hand and escalated to the Director in person, within the hour. Do not enter irregular results into the general system. Do not discuss irregular results with technicians from other factions.\n\nLOT NUMBERS. Serum lots are numbered. Report any adverse reaction to the lot number on the vial. (Someone has circled "33" on the back page, three times, and written underneath: "they knew".)',
    },
    book_trains: {
      name: 'What the Trains Carry', value: 2, color: '#5a5048',
      desc: 'An oral history of the factionless, written down by a Candor clerk who sat at their fires for a winter. Cheaply printed. Passed hand to hand.',
      title: 'What the Trains Carry',
      text: '"Who drives the trains? We do. Who empties the bins, mends the roads, runs the buses? We do. Who\'s on the ledger for it? Nobody. We get fed for it, by the grey ones, and we\'re grateful, and we\'re tired of being grateful." — a driver, the night line\n\n"I failed Dauntless. I was third from the bottom. Third. I think about the two below me more than I think about anything." — a woman by the tracks\n\n"The tunnels under the old L go further than the maps say. We know where. We don\'t say." — an old man who would not give his name\n\n"They test you at sixteen and tell you what you are. Down here nobody tells you anything, and you have to work it out yourself. Some of us are better at that than the people who passed." — a boy, about seventeen, who laughed after he said it',
    },
    book_ordinance: {
      name: 'The Lights Ordinance (with commentary)', value: 2, color: '#d8d8d0',
      desc: 'The text of the city\'s lights ordinance, with a Candor commentary in the margins in red.',
      title: 'The Lights Ordinance',
      text: 'ORDINANCE OF THE COUNCIL, YEAR FORTY\n\n1. All lighting in all buildings within the Fence shall be extinguished at midnight and not relit before five, save in the infirmaries.\n[Commentary: the power comes from the fields of panels by the marsh, and the batteries are old. Every faction agreed. Even Erudite, at the time.]\n\n2. Street lamps on the principal routes may remain lit.\n\n3. The Council may grant exemptions for essential work.\n[Commentary: one exemption has been granted in the ordinance\'s history, to the Erudite Directorate, "for research". It was granted in a year nobody now on the council remembers, and has never been reviewed. Their tower burns all night. Ask what the research is. We did. We are still waiting.]',
    },
  };

  const D = DV.Items.defs;
  for (const id in BOOKS) {
    const b = BOOKS[id];
    D[id] = { id, name: b.name, cat: 'misc', usable: true, desc: b.desc, value: b.value, use: { type: 'read', title: b.title, text: b.text }, icon: { shape: 'book', color: b.color } };
  }
  DV.BookIds = Object.keys(BOOKS);
})();
