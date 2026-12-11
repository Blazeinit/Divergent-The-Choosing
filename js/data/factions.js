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
        name: 'Temperance',
        virtue: 'Restraint',
        motto: 'Take less. Leave enough.',
        color: '#8d8d86',
        accent: '#b9b8ae',
        description:
          'In the first winter after the Quieting, the granary on Hale Street held enough for half the city. The keepers took the same share as the youngest child in the queue, wrote every loaf in a tally book, and three of them starved with the keys in their pockets rather than open the door for themselves. The ones who lived through the Tally Winter swore to the tally: take less, leave enough, and write it down so no one can say otherwise. They are Temperance.\n\nThey run the ration halls, the housing lists and the Council, which has met in their tally house for a hundred years because no other House would trust any other to hold the book. They wear undyed wool and a knotted cord at the wrist, one knot for every debt they have forgiven, and eat last at every table. Their doors are never locked. Their second book, the one that counts people rather than bread, is.',
        future: 'The Council, the ration halls, the housing lists, the tally books, quiet authority.',
      },
      dauntless: {
        id: 'dauntless',
        name: 'Steadfast',
        virtue: 'Endurance',
        motto: 'Hold until morning.',
        color: '#2a2a2a',
        accent: '#c4432c',
        description:
          'The night the Wall was finished, something came out of the dark beyond it: nobody living agrees what. Forty people climbed the new stone with lamps and held the top until dawn. Thirty-one came down. They are the Steadfast, and every Steadfast since has earned the name the same way: one Long Night alone on the Wall, with one torch that must not go out.\n\nThey live in the Hollow, the old quarry cut under the Wall, drill on its stairs at first light and walk its top all night. Rust-red coats, slate and leather, a brass ring on a cord for every Long Night stood; a watch-name if they want one. Loud in the Hollow, silent on the stone. In a hundred years none of them has been past the Wall, and the oldest of them no longer say out loud which way they think it faces.',
        future: 'The Wall, the Long Night, the watch, climbing, combat, the lake lamps.',
      },
      erudite: {
        id: 'erudite',
        name: 'Acumen',
        virtue: 'Insight',
        motto: 'Mend what is broken. Know why it broke.',
        color: '#2f5f9e',
        accent: '#8fb6e3',
        description:
          'For eighteen months after the Quieting there was no light in Halcyon after dark. Then a few hundred people who could still read a schematic walked out to the dead turbines on the lake, rebuilt them by hand from what they could salvage, and on the first night of the Turbine Year a single bulb came on in the hall that became the Loomhouse. They are Acumen.\n\nThey keep the power, the pumps, the wires, the archive and the schools; the drones that hum over the streets at night are theirs. Grey-blue coats, a pencil and a screwdriver on every belt, a habit of measuring everything twice. They built the great Loom the Reading is given in, out of the old city\'s broadcast gear. They know better than anyone what it does.',
        future: 'the Loomhouse, the turbines and wires, the archive, the drones, the Reading itself.',
      },
      candor: {
        id: 'candor',
        name: 'Veracity',
        virtue: 'Truthfulness',
        motto: 'Say it, sign it, stand by it.',
        color: '#e8e6e0',
        accent: '#1b1b1b',
        description:
          'In the dark years, rumour killed more people than hunger did. The worst was the Pump Riot, when someone shouted that the north pumps were poisoned and two hundred people died fighting over the south ones, which were. Afterwards a schoolteacher named Odile Marsh set a table in the square with a book on it and began writing down what people said had happened, with their names, and reading it aloud at noon. Those who swore to the book are Veracity.\n\nThey keep the Register: every oath, every land sale, every hearing, every quarrel that went to the Hall. They print the Daily Tell and sit as judges. Ink-black coats, white collars, a pen on a cord; their children learn to sign before they can write. A novice\'s rite is to stand in the square and read their own Register page aloud, all of it. Some pages, everyone knows, are sealed.',
        future: 'The Register, the hearings, the Daily Tell, the sworn statement, the Hall.',
      },
      amity: {
        id: 'amity',
        name: 'Concord',
        virtue: 'Harmony',
        motto: 'Settle it in the field.',
        color: '#c9762a',
        accent: '#e2b23f',
        description:
          'The Quieting left the fields past the inner wall under a grey ash that killed whatever was sown in it. In the second spring a few hundred people walked out anyway with seed in their pockets and spades on their shoulders, turned the ash under by hand, and brought the first harvest back through the gate on their backs. They are Concord.\n\nThey farm the fields and orchards, run the mills and the barges, and feed the city; they sing at the harvest and settle every quarrel in the circle under the orchard trees, where nobody leaves until everyone can live with the answer. Ochre and green work clothes, wide hats, dirt under the nails. Each novice plants a tree they will never eat from. The calm of the circle is real. So, some say, is what goes into the bread to help it.',
        future: 'The fields and orchards, the mills, the circle, mending and making, the harvest.',
      },
      factionless: {
        id: 'factionless',
        name: 'Unsworn',
        virtue: 'No oath',
        motto: '—',
        color: '#6b5a48',
        accent: '#9a8873',
        description:
          'Those who never swore, broke their oath, or were sent away from their House. They live in the ruined wards past the old rail yards, do the work the Houses won\'t put their names to, and trade at night under one lamp somebody wired off the old mains. No colours. Whatever keeps the rain off. The Unsworn keep no book, they say, so nobody can burn it.',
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
    'Count it. Share it. Write it down.\n\n' +
    'We remember the Tally Winter, and the three who died with the granary keys in their pockets. They could have eaten. They counted instead, and the city lived. ' +
    'Everything we have is on loan from the person behind us in the queue.\n\n' +
    'So we take less, and we leave enough. We knot a cord for every debt we let go, and we wear the cords where people can see them. We sit on the Council because somebody must hold the book, and we would rather it were someone who expects nothing from it.\n\n' +
    'Take less. Leave enough. The tally is how the city remembers it is still a city.';
  DV.Factions.list.dauntless.manifesto =
    'Forty went up. Thirty-one came down. We say all forty names at every muster.\n\n' +
    'We do not promise to be fearless. We promise to stay. The torch in your hand, the stone under your feet, the dark in front of you, and the whole city asleep behind you because you are there.\n\n' +
    'Every one of us has stood a Long Night alone. Every one of us has wanted to come down before dawn, and not come down. That is the only thing the ring on the cord means.\n\n' +
    'Hold until morning. Morning always comes. Somebody has to be there when it does.';
  DV.Factions.list.erudite.manifesto =
    'For eighteen months this city had no light. We gave it back, by hand, out of salvage, and we have kept it burning every night since.\n\n' +
    'Anything that breaks can be understood, and anything understood can be mended: a turbine, a pump, a fever, a city. ' +
    'So we measure twice, we write it down, and we teach every child who will sit still long enough to read a circuit.\n\n' +
    'We built the Loom in the Loomhouse so that every seventeen-year-old in Halcyon could be known, and placed where they will do the most good. Knowing people is only another kind of mending.\n\n' +
    'Mend what is broken. Know why it broke. And never let the lights go out again.';
  DV.Factions.list.candor.manifesto =
    'The Pump Riot killed two hundred people, and not one of them died of thirst. They died of a sentence someone shouted.\n\n' +
    'So we write everything down. Who said it, when, and under what name. We read the Register aloud at noon in the square so that no one can say later that it was never said.\n\n' +
    'A thing signed is a thing you will stand next to when it is read back to you. We sign everything. We stand next to all of it. We do not care whether the truth is kind; we care whether it is written.\n\n' +
    'Say it. Sign it. Stand by it.';
  DV.Factions.list.amity.manifesto =
    'The ash was a foot deep and nothing grew in it. We turned it under anyway, by hand, and in the autumn we carried the first sacks home through the gate.\n\n' +
    'Every quarrel is a field gone to weeds. You do not burn the field; you get down in it together and pull, until there is room for something to grow. ' +
    'That is the circle. Nobody leaves it angry, because nobody leaves it until they are not.\n\n' +
    'We plant trees we will never eat from. We feed people we will never meet. We bring the harvest in together and nobody goes hungry while it lasts.\n\n' +
    'Settle it in the field. Not in the street, not in the Hall. In the field, with your hands in the same dirt.';
  DV.Factions.list.factionless.manifesto =
    'Nobody wrote this down for us. Nobody had to.\n\n' +
    'We are the ones who never swore, or broke it, or were sent away. We drive the buses and clear the rubble and mop the floors of buildings that pretend we are not in them. ' +
    'Temperance brings bread on Tuesdays. Everyone else looks at the pavement.\n\n' +
    'We keep no book, so nobody can burn it. And there are a lot of us now, more every year, and people with no oath to keep are the only people in this city who are free to choose one.';
})();
