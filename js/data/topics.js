/* ==========================================================================
   OATHBOUND — what the city talks about (pure data)
   The topics anyone in the street can be asked about (js/game/topics.js),
   the way Morrowind's people all know the news and the rumours but each says
   it their own way. Every topic has lines for each House; a line can use
   {report} and {daily} (today's headlines), {me} (the speaker's first name),
   {you} (your name), {yourf} (your House), {street} (where you are).

   A few topics only appear when they mean something: 'Blank' once you've
   heard the word (and asking it out loud is noticed), 'secret' when someone
   likes you enough to tell you one.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const T = {
    news: {
      label: 'Latest news',
      abnegation: [
        'The Acumen printed "{report}" this morning. [A small shrug.] We don\'t answer them. Answering would be a kind of pride.',
        '"{report}." I read it. I\'d rather have spent the time on the kitchens, but I read it. Someone ought to know what\'s being said about us.',
      ],
      erudite: [
        'Have you read today\'s Report? "{report}." You may not like the conclusion. The figures are hard to argue with.',
        '"{report}." Veracity will have a rebuttal by noon — "{daily}", I think. Read both. Then read the footnotes, which nobody does.',
      ],
      candor: [
        'Acumen say "{report}". We printed "{daily}". One of those has names in it. Guess which.',
        'You want the news? "{daily}." You want the other news? Acumen\'s. Same day, different planet.',
      ],
      amity: [
        'Oh — the papers. "{report}." Everyone\'s so cross lately. The apples don\'t care who\'s on the council. Have you eaten?',
        'Somebody read me "{daily}" on the truck in. I didn\'t understand all of it. I understood that people are frightened.',
      ],
      dauntless: [
        '"{report}"? Paper\'s for starting fires. ...Fine. I read it. It\'s getting nasty.',
        'Acumen want something. They always want something. This week it\'s "{report}". Next week it\'ll be our guns.',
      ],
      factionless: [
        '"{report}." [He laughs, without much in it.] They\'re arguing over who gets to feed us. Nobody asks us.',
        'I read the papers off the pavement. Veracity\'s "{daily}" — that one\'s true. The Report\'s true too, the way a knife is.',
      ],
    },
    rumours: {
      label: 'Rumours',
      all: [
        'Acumen headquarters keeps its lights on past midnight. The ordinance says lights out at twelve. Every other tower in the city goes dark. Theirs doesn\'t. Nobody says why.',
        'The Concord trucks come in through the Wall gate at seven. They say the gate locks from the outside. Think about that for a minute.',
        'The Steadfast ride the Wall tram, and it never stops — not for anyone. They run beside it and jump on. Then they jump off at a watchtower and drop into the Cistern. That\'s how you get into the Hollow.',
        'There\'s a cable off the top of the Needle, down over the lake shore. The Steadfast ride it at night, a sling and a pulley. Hundred floors up.',
        'The old pier\'s lighthouse still turns. There\'s a generator at the bottom of it, if you can find it in the dark.',
        'Order drones go quiet over the Temperance sector after curfew. The grey ones walk their own streets with lamps.',
        'Somebody\'s scratched a sixth name into the Unity statue in the Commons. Somebody else keeps scrubbing it out.',
      ],
      early: [ // days 1–6
        'They say last year\'s Oathday had a girl bleed on the coals and faint. Her family never looked at her again. Oath over kin.',
        'The Acumen want the council to keep a ledger of the apples. Temperance say they already do. Nobody\'s been to look.',
      ],
      late: [ // days 7+
        'Six circles now. Six. They say the Order knew where the last one was before anyone found it.',
        'Veracity are printing a list of the missing on page three. It\'s longer than the papers say. Much longer.',
        'There\'s an act in front of the council about bread. Bread. Why would a law about a murderer care about bread?',
        'A Steadfast leader went into the Directorate last week and didn\'t come out till morning.',
      ],
      erudite: ['Between us: the Directorate\'s sixth floor needs a different card from the rest of the building. I\'ve never seen anyone go up but Dean Vance\'s people.'],
      candor: ['The tribunal\'s been told to stop asking about the night searches. Told by whom? Ask that. Loudly.'],
      abnegation: ['We\'ve been asked to make a list of everyone in the sector who was ever tested inconclusive. "For their protection." Joan Hayes won\'t hand it in.'],
      amity: ['There\'s something the dispensary gives us for the peace tins. A little something. It makes the bread go down easier. I don\'t ask.'],
      dauntless: ['There\'s a back stair up from the compound to the street, usually locked. Usually.'],
      factionless: ['There are more of the odd ones down here than you\'d think. The ones whose tests came out wrong. Ezra knows. Ask under the tracks.'],
    },
    council: {
      label: 'The Council',
      abnegation: ['Fifty of us sit there so that nobody sits there for themselves. That\'s the idea. Whether it works depends on the fifty.', 'It\'s a great deal of paperwork and very little power. Acumen would be disappointed if they ever got it.'],
      erudite: ['Fifty chairs, one House, no votes for anyone else. Put that way it doesn\'t sound like a government, does it? Because it isn\'t one. It\'s a charity with a gavel.', 'I don\'t want to throw anyone out. I want to be allowed to vote.'],
      candor: ['The council means well. "Means well" is the most dangerous phrase in the city.', 'They\'re honest. They\'re just honest about the wrong things — they\'ll tell you their faults all day and never what they\'ve decided.'],
      amity: ['They\'re kind. They do their best. I don\'t really understand why everyone has to be so angry about it.'],
      dauntless: ['The council? Grey people in a grey room. They don\'t bother us and we don\'t bother them. That\'s changing.'],
      factionless: ['Temperance feed us and Temperance run the city. You\'d think that\'d make us fond of the council. It makes us careful. What\'s given can be stopped.'],
    },
    reports: {
      label: 'The Acumen reports',
      abnegation: ['They say we hoard. There\'s no warehouse. There\'s a cupboard with a ledger in it, and nobody comes to read it.', 'They write about our homes now. Our children. [Quietly.] It isn\'t about apples any more.'],
      erudite: ['The Directorate publishes facts. If the facts are unkind to the council, that\'s the council\'s doing, not ours.', 'Some of my colleagues think the Reports go too far. Some of them don\'t get promoted.'],
      candor: ['Every Report has one true number in it, and everything round the number is a lie with a tie on.', 'We fact-check them every morning. Most mornings we run out of ink.'],
      amity: ['My cousin cried over one. About a man and his house. I don\'t know if it\'s true. I don\'t know why anyone would print it if it wasn\'t.'],
      dauntless: ['Half the compound reads them now. Our leaders hand them round. That\'s new.'],
      factionless: ['"The cost of kindness." They worked out what we cost, to the slice. Nobody\'s ever worked out what we do.'],
    },
    factionless: {
      label: 'The unsworn',
      abnegation: ['They\'re people. They do the city\'s work — the rubbish, the roads, the trains — and nobody writes it down. We take them food. It isn\'t charity. It\'s owing.'],
      erudite: ['Failed novices and walk-outs. A drain, statistically. I don\'t say that\'s their fault. I say it\'s a cost, and costs should be counted.'],
      candor: ['You know what they are? They\'re what happens to anyone who tells the truth about not fitting. Could be you. Could be me.'],
      amity: ['They come out to the farms sometimes, to pick. They work hard. They don\'t laugh much. We try to make them laugh.'],
      dauntless: ['We used to police their sector. The council voted us out — "the poor need help, not policing". I was glad. Some of us weren\'t.'],
      factionless: ['We\'re what\'s left when the bowls are full. Rubbish, roads, the trains, the buses. Who do you think drives the trains?', 'Fear of us keeps the rest of you in line. Fear of being us. That\'s our job, really. That\'s the one they never wrote down.'],
    },
    fence: {
      label: 'The Wall',
      abnegation: ['It keeps us in and the rest out. Which, I couldn\'t tell you. Nobody I know has been past the farms.'],
      erudite: ['A chain-link fence and some barbed wire round an entire city. The engineering\'s trivial. The question of why is not, and nobody will fund it.'],
      candor: ['The gate locks from the outside. Say it with me. From. The. Outside.'],
      amity: ['The farms are just past it, inside the wall. The trucks come through at seven. The Steadfast at the gate are nice to us if you bring them apples.'],
      dauntless: ['Wall duty\'s where they put the low-ranked. Cold, quiet, nothing ever comes. Patrols go past the farms sometimes. Don\'t ask what\'s out there; they don\'t say.'],
      factionless: ['I\'ve stood at it. It\'s just a fence. That\'s the worst thing about it.'],
    },
    order: {
      label: 'The Order and the curfew',
      abnegation: ['Indoors by nine. We walk our own streets with lamps instead. The Order doesn\'t like it. Nobody\'s been hurt in our streets.'],
      erudite: ['The Office of Public Order is the only part of the city that is trying to count the dead. Let it do its job.'],
      candor: ['Searches without warrants. Drones without limits. And a "murderer" nobody\'s ever seen. Something smells, and it isn\'t the river.'],
      amity: ['The drones hum all night. The children can\'t sleep in town. We\'re glad we\'re on the farms.'],
      dauntless: ['We ride their patrols now. Night duty. Leaders\' orders. I don\'t like what we\'re told to look for.'],
      factionless: ['The Order moves us on, every night, somewhere new. Easier to count you when you\'re moving.'],
    },
    faction: {
      label: (f) => 'Being ' + DV.Factions.name(f),
      abnegation: ['Forget yourself, and you can\'t be selfish. That\'s the whole of it. Doing it is the work of a lifetime, and some of us are better at it than others.', 'The manifesto\'s short. It has to be — a long one would be showing off.'],
      erudite: ['Knowledge was meant to keep us from ever being that ignorant again. Now it\'s mostly kept for promotions. [A tired look.] Don\'t print that.', 'We wanted a city that understood itself. I\'d settle for a city that read.'],
      candor: ['The truth isn\'t kind and it isn\'t cruel. It just is. We say it. Most of us remember to say it nicely.', 'Lies made the war. That\'s what the founders thought. Most days I believe it. Some days I think it was fear.'],
      amity: ['Peace. Not quiet — peace. You can have a loud peace. We have lots of those.', 'Some people think we\'re soft. Try mediating a water dispute between two farms at five in the morning.'],
      dauntless: ['The manifesto says ordinary acts of bravery — standing up for someone. Not jumping off things. We jump off things a lot now.', 'There are two kinds of the Steadfast. The kind who walk into fear to protect someone, and the kind who walk into fear to look good. Guess which kind run things now.'],
      factionless: ['No House. No bowl. No manifesto. We look after each other because nobody else will. Some call that a House. We call it Tuesday.'],
    },
    divergent: {
      label: 'Blank',
      abnegation: ['[The colour leaves her face.] Don\'t say that word. Not in the street. Not anywhere. Please.', '[He looks up and down the street before he answers.] There are words that get people taken away. That\'s one. Go home.'],
      erudite: ['[A long, measuring look.] Interesting word. Where did you hear it? [He makes a note in a small book.] No reason.', 'Statistically it\'s a testing anomaly. Practically, people who say it don\'t get asked to dinner. Why do you ask?'],
      candor: ['I\'ll tell you the truth, because that\'s what I do: I don\'t know what it means, and the people who do aren\'t saying, and that\'s the most frightening thing I know.'],
      amity: ['[She takes both your hands.] Whatever it is, you\'re still a person. Be careful who you say it to. Most people aren\'t as nice as me.'],
      dauntless: ['[He laughs, too loud, and stops.] Leaders ask us to watch for "anomalies" in the sims. Don\'t be one. That\'s all I\'m saying.'],
      factionless: ['[A slow nod.] Down here we just say "the odd ones". There are more than you\'d think. Ezra knows them all. Under the tracks — tell him I sent you.'],
    },
    work: { label: 'Your work' },
    directions: { label: 'Directions' },
    secret: {
      label: 'A little secret',
      abnegation: [
        ['The ration market in the Commons keeps a spare parcel under the end stall for anyone who comes after dark. Nobody watches it. That\'s the point.', 'commons'],
        ['There\'s a ledger in a cupboard at the Council Hall. Every crate of apples since before you were born. If anyone wants to know where the fruit goes, it\'s there.', 'abnegation_hall'],
      ],
      erudite: [
        ['The library at headquarters has bookcases nobody reads; they\'re for show. The terminals in the middle are what matter. One of them is never logged off.', 'erudite_hq'],
      ],
      candor: [
        ['Register Hall\'s night clerk lets in anyone who says they\'ve come to confess. Most of them have.', 'merciless_mart'],
      ],
      amity: [
        ['If you\'re ever hungry, the truck leaves the gate at seven. Help load and they\'ll feed you; nobody checks your House.', 'fence_gate'],
      ],
      dauntless: [
        ['There\'s a steel cable off the Needle roof. Lift works if somebody\'s turned on the generator. They usually have.', 'hancock'],
        ['The old pier\'s wheel — climb the ladder up the leg and you can see the whole dark city. Nobody goes there but us.', 'ferris'],
      ],
      factionless: [
        ['Under the tracks there\'s a fire that never goes out. Ezra keeps it. Anyone can sit at it. Anyone.', 'factionless'],
      ],
    },
  };

  // how hard each House is to charm, frighten or pay (Admire DC, Intimidate DC, bribe price)
  const PERSUADE = {
    abnegation: { admire: 5, intimidate: 6, bribe: 0 }, // (they won't take scrip; they'll give it to the kitchens)
    erudite: { admire: 7, intimidate: 5, bribe: 8 },
    candor: { admire: 6, intimidate: 7, bribe: 6 },
    amity: { admire: 4, intimidate: 4, bribe: 4 },
    dauntless: { admire: 6, intimidate: 8, bribe: 6 },
    factionless: { admire: 5, intimidate: 5, bribe: 3 },
  };

  // what they say about themselves when you ask them nothing in particular, by disposition
  const MOOD = {
    cold: ['[They don\'t stop walking.] What.', 'I\'ve nothing to say to you.', '[A look that says keep moving.]'],
    cool: ['Yes?', 'Can I help you?', 'Mm?'],
    warm: ['Oh — it\'s you. Hello again.', 'Good to see you, {you}.', 'You again. Good.'],
  };

  DV.TopicData = { T, PERSUADE, MOOD };
})();
