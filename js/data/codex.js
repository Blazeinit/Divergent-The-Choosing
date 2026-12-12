/* ==========================================================================
   OATHBOUND — the Codex (pure data)
   What you learn about the city by living in it. Each entry opens when its
   `when(S)` is true (DV.Codex checks as you play); S is a small view of the
   save: S.flag(n), S.been(zoneId), S.sector(id), S.knows(House) (raised in
   it, chose it, met one of its people or walked its streets), S.read(item),
   S.quest(id) (its state), S.apt (the Reading record), S.player.
   The House manifestos come from DV.Factions (js/data/factions.js).
   Documents you read are added by themselves (category 'documents').
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const categories = [
    ['factions', 'The Houses'],
    ['test', 'The Test'],
    ['city', 'The City'],
    ['initiation', 'Novitiate'],
    ['documents', 'Documents'],
  ];

  const entries = [
    /* ---------------- the Houses: one manifesto each ---------------- */
    ...['abnegation', 'dauntless', 'erudite', 'candor', 'amity'].map((f) => ({
      id: 'manifesto_' + f, cat: 'factions', faction: f,
      title: () => 'The ' + DV.Factions.name(f) + ' Manifesto',
      text: () => DV.Factions.get(f).manifesto,
      when: (S) => S.knows(f),
    })),
    {
      id: 'manifesto_factionless', cat: 'factions', faction: 'factionless', title: 'What the Unsworn Say',
      text: () => DV.Factions.get('factionless').manifesto,
      when: (S) => S.sector('factionless') || S.player.faction === 'factionless' || S.flag('gus_e'),
    },
    {
      id: 'faction_before_blood', cat: 'factions', title: 'Oath over kin',
      text: 'The founders\' rule, written over the door of every House headquarters and said at every Oathday: once you choose, your House comes first, before your family.\n\n' +
        'A transfer can visit home on Kin Day — if their new House allows it and their family can bear it. Most families come once. Some never come. ' +
        'Temperance parents are taught that missing a child is a kind of selfishness, and they miss them anyway.\n\n' +
        'In practice the rule cuts both ways. Leave the House that raised you and its people stop owing you anything: what you knew there, you have to earn back.',
      when: (S) => S.flag('transferred') || !!S.player.faction || S.quest('aptitude_day') === 'complete',
    },
    {
      id: 'standing', cat: 'factions', title: 'Standing',
      text: 'Every House keeps its own ledger of you, and none of them show it to you. You find out what they think from what they call you.\n\n' +
        'A Steadfast guard calls a stranger "Outsider" and a friend "Daredevil"; Veracity say "Witness" until they decide whether you lie. ' +
        'Members are called by the member\'s word for them — Novice first, and more if they last.\n\n' +
        'Standing opens doors that a House would never admit are doors: what its people will tell you, which of its habits it will teach you, how hard a check pushes back.',
      when: () => true,
    },

    /* ---------------- the test ---------------- */
    {
      id: 'aptitude_test', cat: 'test', title: 'The Reading',
      text: 'At seventeen, every child in Halcyon sits the Reading in the Loomhouse: a chair inside the great Loom, a cup of bitter water, and an hour of visions the Loom spins round you, built to find out what kind of person you are when nobody is watching.\n\n' +
        'Your reader is always a volunteer from another House, so nobody can be accused of recruiting. The result is written in the Register under seal, and it is not binding: the next morning, at Oathday, you may swear to any House you like.\n\n' +
        'Almost everyone swears to the House the Reading gave them. Almost everyone swears to the House they were raised in. Usually those are the same.',
      when: () => true,
    },
    {
      id: 'the_serum', cat: 'test', title: 'The Loom and the Water',
      text: 'The water is bitter and leaves you warm and slow. The Loom is a frame of fine wire round the chair, strung like a harp and humming; it plays on you faster than you can hear, and the visions come in on its threads.\n\n' +
        'Acumen built it, in the first years after the Quieting, out of what was left of the old city\'s broadcast gear. Acumen tune it. Nobody outside Acumen has ever been shown how, and nobody outside Acumen has ever been allowed to ask why it needs tuning.',
      when: (S) => S.apt.status !== 'not_started',
    },
    {
      id: 'simulations', cat: 'test', title: 'The Visions',
      text: 'The visions feel real because, while the Loom is singing round you, nothing else is: the cold of the lake, the weight of a stranger\'s hand, the dog in the corridor. What you do there is written down as what you would do anywhere.\n\n' +
        'Most people answer the visions the way the Loom leads them, and the Reading ends when it has a word for them.\n\n' +
        'A Blank answers them some other way, and the Loom never takes a thread.',
      when: (S) => S.apt.status === 'complete',
    },
    {
      id: 'what_the_reading_does', cat: 'test', title: 'What the Reading Does',
      text: 'It does not measure. It writes. A Reading at full strength leaves a temperament behind it, the way a footprint is left in wet cement; the House you were "found" for is, mostly, the House the Loom wove there.\n\n' +
        'A Blank is someone it cannot write on. Turned up three times, it writes over a person anyway — or kills them trying. The chalk circles are where it tried.\n\n' +
        'A general Reading of the whole city, by Loom and by drone, would leave a calm, obedient Halcyon behind it, and every Blank in it dead or found.',
      when: (S) => S.quest('camp_e2') === 'complete' || S.flag('camp_e_handed') || S.flag('camp_e_kept'),
    },
    {
      id: 'the_quieting', cat: 'city', title: 'The Quieting',
      text: 'A hundred years ago the old city went dark in a single week: the power, the radios, the trains, the voices on the air, and then the people who knew how any of it worked. Nobody agrees why. The Register\'s first page is dated the week after, and says only: We are still here.\n\n' +
        'The ones who stayed built the Wall round what they could hold, and made their promises — the Houses — by candlelight in the hall at the top of the Hub.',
      when: () => true,
    },
    // (read your way into these at the library: js/game/interiors.js)
    {
      id: 'free_library', cat: 'city', title: 'The Free Library',
      text: 'The library on the corner was a schoolroom when Odile Marsh taught in it, before the Pump Riot made her famous for something else. She left it forty books, a table and one rule: take anything down, put it back where you found it.\n\n' +
        'The Council has tried to close it twice, once over the cost of the lamps and once over a book it would not name. Both times the Register printed the minutes of the meeting in full, and both times the library stayed open. Its librarians come from every House and none. It is one of the few rooms in Halcyon where nobody asks which.',
      when: (S) => Object.keys(S.d.world.libraryRead || {}).length >= 3,
    },
    {
      id: 'odile_marsh', cat: 'factions', title: 'Odile Marsh',
      text: 'Odile Marsh taught sums to eight-year-olds and kept a garden she was bad at. After the Pump Riot she set a table in the square, opened a ledger and wrote down what people swore had happened, each beside their name. They laughed at her for a week. Then the pumps were tested, the ledger was right, and the people who had done the shouting were in it under their own names.\n\n' +
        'Veracity calls her its founder. She never took a band of any colour. The last page in her hand says: Write it down, and the lie has to go and live somewhere else.',
      when: (S) => Object.keys(S.d.world.libraryRead || {}).length >= 8,
    },
    {
      id: 'inconclusive', cat: 'test', title: 'Inconclusive',
      text: 'Sometimes a result doesn\'t come back as one House. It comes back as two, or three, nearly tied — and the simulations show a mind that knew it was in one.\n\n' +
        'The word for it is never said out loud in the Loomhouse. Technicians who see it are told to report it and record something else. ' +
        'The ones who care about you record something else and don\'t report it.\n\n' +
        'Blank. The test couldn\'t sort you. The city has never liked things it can\'t sort.',
      when: (S) => S.apt.result === 'inconclusive' || !!S.apt.divergent,
    },
    {
      id: 'protocol_d', cat: 'test', title: 'Protocol D',
      text: 'An Acumen procedure for "irregular Reading results". The irregular are to be reported within the hour; the technician must not tell the candidate; the receiving House\'s liaison monitors them through novitiate.\n\n' +
        'Dr. Pierce calls it data integrity. The word "monitored" is underlined twice, in pencil, in the only copy you have seen.',
      when: (S) => S.read('protocol_file') || S.flag('asked_pierce_pd'),
    },

    /* ---------------- the city ---------------- */
    {
      id: 'testing_center', cat: 'city', title: 'the Loomhouse',
      text: 'A House-neutral building on Shore Street: grey stone outside, white corridors inside, a waiting hall full of benches and sixteen-year-olds trying not to look at each other.\n\n' +
        'Temperance run the front desk, Steadfast the checkpoint, Acumen everything behind the locked doors. It is the only building in the city where all five Houses work under one roof, one day a year.',
      when: (S) => S.been('testing_center'),
    },
    {
      id: 'the_hub', cat: 'city', title: 'The Hub',
      text: 'The tallest building in the city, black glass to the clouds. Oathday is held there every year, in the hall at the top where the Houses made their first promises by candlelight: five ink bottles on a slate, an inker\'s stone, and the Register open to a new page.\n\n' +
        'You bare your wrist and take the band of the House you swear to, painted round it in that House\'s ink. It does not wash off. Your family watches from the benches, and whatever you choose, they are not allowed to look away.',
      when: (S) => S.been('hub_hall') || !!S.player.faction,
    },
    {
      id: 'the_pit', cat: 'city', title: 'The Hollow',
      text: 'The Steadfast compound is underground, carved into the rock under the city: a great cavern of paths without railings, a rift of rushing water at the bottom, and the whole House living loud above it.\n\n' +
        'Novices come in through a hole in a rooftop. There is a net at the bottom. Nobody tells you that before you jump.',
      when: (S) => S.been('d_pit') || S.been('d_compound') || S.player.faction === 'dauntless',
    },
    {
      id: 'merciless_mart', cat: 'city', title: 'The Register Hall',
      text: 'Veracity headquarters: an old department store with a scale of justice over the door and a floor of black-and-white tiles. ' +
        'Everything happens in the open, in front of everyone. The courtrooms have no doors.',
      when: (S) => S.been('cand_lobby') || S.sector('candor') || S.player.faction === 'candor',
    },
    {
      id: 'erudite_hq', cat: 'city', title: 'Acumen Headquarters',
      text: 'Glass and steel, and a library on every floor. The lights never go out; somebody is always awake, measuring something. ' +
        'The Order Office runs its patrols and its drones from here, and its records of everyone.',
      when: (S) => S.been('eru_hall') || S.sector('erudite') || S.player.faction === 'erudite',
    },
    {
      id: 'abnegation_sector', cat: 'city', title: 'The Temperance Sector',
      text: 'Grey houses in grey rows, every one the same size, every door unlocked. There are no shops and no signs. ' +
        'The council meets in a plain hall at the centre. The unsworn come to the back doors on Tuesdays and nobody writes down their names.',
      when: (S) => S.sector('abnegation') || S.been('abn_street') || S.player.upbringing === 'abnegation',
    },
    {
      id: 'the_fence', cat: 'city', title: 'The Wall',
      text: 'A wall round the city and its farms, with towers, floodlights and the Steadfast guard facing outward. Nobody you know has ever been through the gate. ' +
        'Concord trucks go out to the far fields under escort and come back before dark.\n\n' +
        'The guards say it keeps something out. They never say what.',
      when: (S) => S.sector('farm') || S.been('amity_farm'),
    },
    {
      id: 'the_marsh', cat: 'city', title: 'The Marsh',
      text: 'Where the lake used to be: reeds, mud flats and a long flat light to the horizon. The old piers still stand in it, going nowhere.',
      when: (S) => S.sector('marsh'),
    },
    {
      id: 'circle_line', cat: 'city', title: 'The Circle Line',
      text: 'The underground railway still runs, on Acumen timetables and Temperance maintenance. The trains are old and clean and nobody talks in them. ' +
        'The Steadfast ride the elevated tracks instead, on the outside of the cars.',
      when: (S) => S.been('metro'),
    },
    {
      id: 'order_office', cat: 'city', title: 'The Office of Public Order',
      text: 'Acumen\'s police: patrols of Steadfast hired for the work, Acumen supervisors with tablets, and the drones. They stop people at random and ask two questions, name and House, and check your face against the answer.\n\n' +
        'Get noticed too often and they take you in for a couple of hours. Nobody is ever charged with anything. Everyone comes out quieter.',
      when: (S) => (S.d.world.order && (S.d.world.order.stops || S.d.world.order.notice)) || S.sector('downtown'),
    },

    /* ---------------- novitiate ---------------- */
    {
      id: 'the_choosing', cat: 'initiation', title: 'Oathday',
      text: 'The day after the test. Every sixteen-year-old in the city, in alphabetical order, in front of everyone they have ever known. ' +
        'Most choose the bowl they were raised beside. The ones who don\'t are called transfers, and the hall makes a sound when they do it.',
      when: (S) => !!S.player.faction || S.been('hub_hall'),
    },
    {
      id: 'initiation', cat: 'initiation', title: 'Novitiate',
      text: 'Oathday is a promise. Novitiate is where the House checks you meant it. Every House runs its own, and every House cuts the ones who fail.\n\n' +
        'The cut don\'t go home. Home isn\'t theirs any more. They go unsworn.',
      when: (S) => !!S.player.faction,
    },
    {
      id: 'fear_landscape', cat: 'initiation', title: 'Fear Simulations',
      text: 'Steadfast the Second Watch: the draught again, but this time it finds the fear that is already yours and puts you inside it until your heart slows down.\n\n' +
        'Novices are ranked on how fast they calm down. The very fast are watched. The ones who simply stop the simulation, as if they knew it wasn\'t real, are watched more closely still.',
      when: (S) => S.been('fear_tank') || S.been('fear_beam') || S.flag('stage_two'),
    },
    {
      id: 'the_cut', cat: 'initiation', title: 'The Cut',
      text: 'At the end of the First Watch the board is read out. Those below the red line leave the compound that night with what they came in wearing.',
      when: (S) => S.player.faction === 'factionless' || S.flag('cut_read'),
    },
  ];

  DV.CodexData = { categories, entries };
})();
