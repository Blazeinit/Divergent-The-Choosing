/* ==========================================================================
   OATHBOUND — House data
   Visual language, values, colors. Used by character generation, UI,
   reputation and dialogue.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  DV.Factions = {
    order: ['abnegation', 'dauntless', 'erudite', 'candor', 'amity', 'factionless'],
    testable: ['abnegation', 'dauntless', 'erudite', 'candor', 'amity'],
    list: {
      abnegation: {
        id: 'abnegation',
        name: 'Hearth',
        virtue: 'The Keepers',
        motto: 'Keep the fire for others.',
        color: '#8d8d86',
        accent: '#b9b8ae',
        description:
          'Hearth swore, after the Quieting, that no one in Halcyon would go cold or hungry while one of them had a coal to share. They run the ration halls, the housing lists and the Council\'s kitchens, wear undyed wool and patched elbows, and take the last seat at every table. The Council sits in their meeting house because nobody else would agree to sit anywhere.',
        future: 'Community, the Council, rations and housing, care, quiet authority.',
      },
      dauntless: {
        id: 'dauntless',
        name: 'Wardens',
        virtue: 'The Watch',
        motto: 'Hold the line.',
        color: '#2a2a2a',
        accent: '#c4432c',
        description:
          'The Wardens keep the Wall, the lake lamps and the night. They were the ones who climbed the Wall the year it was finished and stayed up there, and every Warden since has earned their brass ring by standing a Long Night alone on it. Rust-red coats, slate and leather; drills on the Wall stairs at dawn; loud in the Hollow, silent on watch.',
        future: 'The Wall, combat, climbing, the Long Night, the Watch\'s night patrols.',
      },
      erudite: {
        id: 'erudite',
        name: 'Lumen',
        virtue: 'The Lamplighters',
        motto: 'Light is owed to everyone.',
        color: '#2f5f9e',
        accent: '#8fb6e3',
        description:
          'Lumen keep Halcyon\'s power, its wires and pumps, its archive and its schools, and the Lantern House, where every seventeen-year-old sits the Reading. They dress in grey-blue with brass instruments at the belt, speak carefully, and measure everything twice. The drones that hum over the streets at night are theirs.',
        future: 'The Lantern House, engineering, the archive, the drones, the Reading itself.',
      },
      candor: {
        id: 'candor',
        name: 'Tellers',
        virtue: 'The Record',
        motto: 'Say it plain, and sign it.',
        color: '#e8e6e0',
        accent: '#1b1b1b',
        description:
          'The Tellers keep the Register: every oath, every sale of land, every hearing and every quarrel that went to the Hall, written down and read aloud. They print the Daily Tell, sit as judges, and will say to your face what anyone else would say behind your back. Ink-black coats, white collars, a pen on a cord.',
        future: 'The Register, hearings, the Daily Tell, the art of the sworn statement.',
      },
      amity: {
        id: 'amity',
        name: 'Tillers',
        virtue: 'The Growers',
        motto: 'Plant what you\'ll never eat.',
        color: '#c9762a',
        accent: '#e2b23f',
        description:
          'The Tillers took the poisoned fields outside the inner wall and made them grow again; Halcyon eats because of them. They farm, mend, sing at the harvest and settle their quarrels in a circle under the orchard trees until everyone can live with the answer. Ochre and green work clothes, hats against the sun, dirt under the nails.',
        future: 'The fields, the orchards, mending and making, the harvest circles, peace.',
      },
      factionless: {
        id: 'factionless',
        name: 'Unsworn',
        virtue: 'The Oathless',
        motto: '—',
        color: '#6b5a48',
        accent: '#9a8873',
        description:
          'Those who never swore, broke their oath, or were sent away from their House. They live in the ruined wards past the old rail yards, do the work the Houses won\'t put their names to, and trade at night under one lamp somebody wired off the old mains. No colours. Whatever keeps the rain off.',
        future: 'Survival, salvage, the night markets, knowing who\'s owed what.',
      },
      neutral: {
        id: 'neutral',
        name: 'Candidate',
        virtue: 'Undecided',
        motto: '',
        color: '#bdb6a6',
        accent: '#e0d9c6',
        description: 'Not yet sworn.',
      },
    },
    get(id) {
      return this.list[id] || this.list.neutral;
    },
    name(id) {
      return (this.list[id] || this.list.neutral).name;
    },
  };

  /* Clothing palettes per House. The character generator samples from these so
     that House determines visual language without producing clones. */
  DV.FactionStyle = {
    abnegation: {
      tops: ['robe', 'robe', 'shirt', 'tunic'],
      bottoms: ['pants', 'pants'],
      bottomsF: ['longskirt', 'longskirt', 'pants'],
      topColors: ['#7d7d78', '#8a8a84', '#6c6c68', '#96958e', '#74736d'],
      bottomColors: ['#5f5f5b', '#6a6a65', '#565652'],
      shoeColors: ['#3b3a37', '#4a4945'],
      hairM: ['short', 'buzzed', 'short'],
      hairF: ['bun', 'bun', 'ponytail'],
      accessories: [],
      tattooChance: 0,
      piercingChance: 0,
      glassesChance: 0.05,
    },
    dauntless: {
      tops: ['jacket', 'tank', 'tshirt', 'jacket', 'vest'],
      bottoms: ['pants'],
      bottomsF: ['pants', 'pants', 'skirt'],
      topColors: ['#1d1d1f', '#232325', '#2b2a2c', '#161617', '#3a1d1a'],
      bottomColors: ['#1a1a1c', '#222224', '#2a2626'],
      shoeColors: ['#121212', '#1d1a18'],
      hairM: ['mohawk', 'undercut', 'buzzed', 'messy', 'short', 'slicked'],
      hairF: ['undercut', 'messy', 'ponytail', 'short', 'mohawk', 'long'],
      dyeColors: ['#2c5fd6', '#c4232c', '#2fa84f', '#8d3ad6', '#e08a1e'],
      dyeChance: 0.35,
      accessories: [],
      tattooChance: 0.75,
      piercingChance: 0.65,
      glassesChance: 0,
    },
    erudite: {
      tops: ['blazer', 'shirt', 'cardigan', 'blazer'],
      bottoms: ['pants'],
      bottomsF: ['skirt', 'pants', 'skirt'],
      topColors: ['#2f5f9e', '#25497a', '#3b72b6', '#1f3d68', '#4a7fc1'],
      bottomColors: ['#1d2f4e', '#22385c', '#2a3b52'],
      shoeColors: ['#1b1b22', '#26272e'],
      hairM: ['slicked', 'short', 'medium', 'short'],
      hairF: ['ponytail', 'medium', 'bun', 'long'],
      accessories: [],
      tattooChance: 0,
      piercingChance: 0,
      glassesChance: 0.55,
    },
    candor: {
      tops: ['blazer', 'shirt', 'vest', 'blazer'],
      bottoms: ['pants'],
      bottomsF: ['skirt', 'pants'],
      topColors: ['#1b1b1b', '#f0efe9', '#141414', '#e6e5df'],
      bottomColors: ['#151515', '#1d1d1d', '#ebeae4'],
      shoeColors: ['#0f0f0f', '#1a1a1a'],
      hairM: ['short', 'slicked', 'medium'],
      hairF: ['long', 'medium', 'ponytail', 'short'],
      accessories: ['tie'],
      tattooChance: 0,
      piercingChance: 0.05,
      glassesChance: 0.15,
    },
    amity: {
      tops: ['tunic', 'shirt', 'tunic', 'cardigan'],
      bottoms: ['pants'],
      bottomsF: ['longskirt', 'skirt', 'longskirt'],
      topColors: ['#c0392b', '#e0a526', '#d9822b', '#b8531f', '#d4b03a', '#a8432f'],
      bottomColors: ['#7a5531', '#8c6a3f', '#6e4b2a', '#a3402c'],
      shoeColors: ['#5a3e24', '#6b4a2b'],
      hairM: ['messy', 'medium', 'long', 'short'],
      hairF: ['long', 'braids', 'messy', 'medium'],
      accessories: ['flower'],
      tattooChance: 0,
      piercingChance: 0,
      glassesChance: 0.05,
    },
    factionless: {
      tops: ['jacket', 'hoodie', 'tshirt', 'vest'],
      bottoms: ['pants'],
      bottomsF: ['pants', 'skirt'],
      topColors: ['#5b4d3e', '#4f5548', '#6a5c4c', '#3f4447', '#71614a', '#55463b'],
      bottomColors: ['#3e3a33', '#4a4339', '#35393a'],
      shoeColors: ['#2f2a24', '#3a332a'],
      hairM: ['messy', 'long', 'buzzed', 'medium'],
      hairF: ['messy', 'long', 'ponytail'],
      accessories: ['patches'],
      tattooChance: 0.2,
      piercingChance: 0.1,
      glassesChance: 0.05,
    },
    neutral: {
      tops: ['shirt'],
      bottoms: ['pants'],
      bottomsF: ['pants'],
      topColors: ['#cfc9bb'],
      bottomColors: ['#8f8a7f'],
      shoeColors: ['#4b4740'],
      hairM: ['short'],
      hairF: ['ponytail'],
      accessories: [],
      tattooChance: 0,
      piercingChance: 0,
      glassesChance: 0,
    },
  };

  DV.SkinTones = ['#f3d2b8', '#e9bf9b', '#d8a27c', '#c48a62', '#a8704a', '#8a5636', '#6e4128', '#4f2e1c'];
  DV.HairColors = [
    { id: 'black', hex: '#141210' },
    { id: 'darkbrown', hex: '#2e1f15' },
    { id: 'brown', hex: '#4e3423' },
    { id: 'chestnut', hex: '#6d3f22' },
    { id: 'auburn', hex: '#7e2f1c' },
    { id: 'red', hex: '#a2421d' },
    { id: 'dirtyblond', hex: '#8f7449' },
    { id: 'blond', hex: '#c4a565' },
    { id: 'platinum', hex: '#ddd3b8' },
    { id: 'grey', hex: '#8d8a85' },
    { id: 'white', hex: '#d9d7d2' },
  ];
  DV.EyeColors = ['#3a2a1a', '#4d3520', '#2d4d6b', '#3f6b4a', '#5a5a5a', '#6b4a2a'];

  /* Standing: what each House calls you, tier by tier. The seven tiers line up with
     DV.Reputation's (Hostile .. Admired); rank 0 is Neutral. A member of the House is
     addressed by the member's title instead once they're at least Neutral. */
  DV.FactionStanding = {
    // reputation thresholds: below each one, that tier (the last is open-ended)
    limits: [-60, -25, -8, 8, 25, 50, 101],
    ranks: [-3, -2, -1, 0, 1, 2, 3],
    titles: {
      abnegation: ['Selfish', 'Self-Regarding', 'Stranger', 'Neighbour', 'Helper', 'Servant', 'Pillar of Service'],
      dauntless: ['Coward', 'Deadweight', 'Outsider', 'Hopeful', 'Daredevil', 'Brave', 'Legend of the Hollow'],
      erudite: ['Agitator', 'Ignorant', 'Layman', 'Pupil', 'Scholar', 'Fellow', 'Luminary'],
      candor: ['Liar', 'Equivocator', 'Unknown Quantity', 'Witness', 'Plain Speaker', 'Truth-Teller', 'Voice of the Hall'],
      amity: ['Troublemaker', 'Discordant', 'Stranger at the Gate', 'Guest', 'Friend of the Orchard', 'Peacekeeper', 'Heart of the Grove'],
      factionless: ['Mark', 'Mouth to Feed', 'Passer-by', 'Known Face', 'Ally', 'Trusted', 'One of Us'],
    },
    // what a member is called as they rise (Neutral, Liked, Respected, Admired)
    member: {
      abnegation: ['Novice in Grey', 'Neighbour in Service', 'Elder\'s Hand', 'Council Hopeful'],
      dauntless: ['Novice', 'Member of the Hollow', 'Veteran', 'Leader in Waiting'],
      erudite: ['Novice', 'Associate', 'Researcher', 'Senior Fellow'],
      candor: ['Novice', 'Speaker', 'Advocate', 'Judge in Waiting'],
      amity: ['Novice', 'Hand of the Harvest', 'Grove Steward', 'Voice of Consensus'],
      factionless: ['Unsworn', 'Unsworn', 'Unsworn', 'Unsworn'],
    },
  };

  /* The manifestos: what each House tells its children, in its own voice. Read in the
     Codex (and the Houses page) — the founding words every novice is made to learn. */
  DV.Factions.list.abnegation.manifesto =
    'We do not ask what the city owes us. We ask what we owe the city, and we pay it before breakfast.\n\n' +
    'The founders saw that every war began with someone who wanted more: more food, more room, more of other people\'s attention. ' +
    'So we keep less. We wear grey so no one is looked at longer than anyone else. We cover our mirrors so we do not forget the faces across the table. ' +
    'We govern because no one else would take a job with no reward in it.\n\n' +
    'A Hearth house is never locked. If you come to our door hungry, you will leave fed, and nobody will write down your name.\n\n' +
    'Service before self. Not because the self is nothing — because it is never the only one in the room.';
  DV.Factions.list.dauntless.manifesto =
    'Bravery is not the absence of fear. It is what you do with your hands while the fear is talking.\n\n' +
    'Fear does not go away. You learn to stand next to it. You stand your Long Night on the Wall because somebody has to; you climb because the stair is there; ' +
    'you walk the beam in the simulation because one day there will be a real one and nobody to tell you it isn\'t real.\n\n' +
    'We guard the Wall so the rest of the city can sleep. We are loud because silence is where cowardice hides. ' +
    'We fight each other in the Hollow so that we never have to wonder what we would do.\n\n' +
    'Fear is a choice. Choose again, every day, and keep choosing.';
  DV.Factions.list.erudite.manifesto =
    'Ignorance is the root of every cruelty. A man who does not understand his neighbour fears him; a city that does not understand itself tears itself apart.\n\n' +
    'So we read. We measure. We test everything twice, and the second time we test the test. ' +
    'We built the water plant, the clinics, the draughts and the simulations, and we will build what comes after them.\n\n' +
    'We wear blue because it calms the mind, and a calm mind sees further. We keep our libraries open because knowledge locked away is only another kind of ignorance.\n\n' +
    'Knowledge is order. Order is peace. Whoever understands the most must be trusted to decide the most — and we intend to understand everything.';
  DV.Factions.list.candor.manifesto =
    'Lies are the first weapon. Every betrayal, every war, every cruelty hides behind something someone said that was not true.\n\n' +
    'So we say what is true. When it is kind and when it is not. When it costs us and when it costs you. ' +
    'Black and white, because the truth does not come in shades; only the excuses do.\n\n' +
    'We keep the courts because a judge who can lie is not a judge. We drink the draught in front of our own families so they know we have nothing in our pockets.\n\n' +
    'Say it plainly. Say it to their face. If you would not say it to their face, ask yourself why — and then say that.';
  DV.Factions.list.amity.manifesto =
    'Aggression is a weed. Pull it while it is small, before it roots in the heart and chokes everything else.\n\n' +
    'We farm the land beyond the city because people who grow their own bread have less to fight about. ' +
    'We decide together, around the table, until everyone at it can live with the answer. It takes longer. It lasts.\n\n' +
    'We do not lock doors and we do not keep weapons. When someone is angry we sit with them until they are not. ' +
    'When someone is hurt we bring them in from the field and mend what we can with what grows.\n\n' +
    'Peace is a harvest. Nobody can bring it in alone, and nobody goes hungry while it lasts.';
  DV.Factions.list.factionless.manifesto =
    'Nobody wrote this down for us. Nobody had to.\n\n' +
    'We are the ones who failed novitiate, or left, or were never wanted. We drive the buses and clear the rubble and mop the floors of buildings that pretend we are not in them. ' +
    'The Hearth bring us bread on Tuesdays. Everyone else looks at the pavement.\n\n' +
    'But there are a lot of us now. More every year. And people who have nothing left to lose are the only people in this city who are truly free to choose.';
})();
