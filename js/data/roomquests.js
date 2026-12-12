/* ==========================================================================
   OATHBOUND — stories indoors (data)
   Five small stories that happen inside the city's buildings, one to a
   sector, each in rooms js/game/interiors.js keeps for it (the same rooms
   every time: DV.Interiors.questSpot): someone who asks, someone who knows
   more, and a choice that costs somebody something.

     The Spare Bed    Maud Harlan (Temperance)      her flat → the Office of Housing Allocation
     Overdue          Imogen Fairweather (library)  the Free Library → an Acumen drawing office
     Two Versions     Cora Bright (Veracity)        her café → the flat across the street
     The Last Round   Joss Tindall (Steadfast)      a Steadfast bar (after four) → a depot (by day)
     The Stair        Agate Vey (Unsworn)           a stair in the ruins → a grocer downtown

   The people are lazy NPCs of the Loomhouse's zone, stood by
   js/game/cityquests.js where their room is, only while it's open.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const CQ = DV.CityQuests;
  const T = (id, tree) => DV.DialogueDB.add(id, tree);
  const Q = DV.Quests;
  const F = (n) => !!DV.State.flag(n);
  const act = (q, o) => Q.obj(q, o) === 'active';
  const live = (q) => Q.isActive(q);
  const has = (id) => DV.Inventory.has(id);
  const take = (id) => { if (DV.Inventory.has(id)) DV.Inventory.remove(id, 1); };
  const rep = (f, d) => DV.Reputation.add(f, d);
  const spot = (k) => () => (DV.Interiors && DV.Interiors.questSpot ? DV.Interiors.questSpot(k) : false);
  const QD = (d) => DV.QuestDB.add(Object.assign({ type: 'side' }, d));

  /* ------------------------------ the people ------------------------------ */
  const person = (d) => DV.NPCData.add(Object.assign({ role: 'city', tier: 2, zone: 'testing_center', lazy: true, when: () => false, access: [] }, d));
  person({ id: 'maud_harlan', name: 'Maud Harlan', age: 67, sex: 'f', faction: 'abnegation', title: 'Ground-floor flat, Temperance Sector', dialogue: 'rq_maud',
    personality: 'Has given away most of what she ever owned and kept the habit of apologising for the rest. Has a nine-year-old asleep in her spare bed who is not on any list.',
    appearance: { hair: 'bun', hairColor: '#c8c4ba', height: 0.95 } });
  person({ id: 'abel_strand', name: 'Abel Strand', age: 51, sex: 'm', faction: 'abnegation', title: 'Clerk, Office of Housing Allocation', dialogue: 'rq_abel',
    personality: 'Allocates rooms by need, by the book, and has never once been thanked. Believes in the book. Believes a little less in it every winter.',
    appearance: { hair: 'short', hairColor: '#6a6258', build: 'slim' } });
  person({ id: 'imogen_fairweather', name: 'Imogen Fairweather', age: 44, sex: 'f', faction: 'amity', title: 'Librarian, the Odile Marsh Free Library', dialogue: 'rq_imogen',
    personality: 'Concord-born, librarian by choice. Speaks quietly out of habit and firmly out of conviction. Knows where every book is, and is very upset about the one she doesn\'t.',
    appearance: { hair: 'long', hairColor: '#7a4a2a' } });
  person({ id: 'felix_orme', name: 'Felix Orme', age: 23, sex: 'm', faction: 'erudite', title: 'Draughtsman, an Acumen drawing office', dialogue: 'rq_felix',
    personality: 'Clever, tired, ink on both cuffs. Has spent three weeks of evenings working out how to bring a dead generator back for people who aren\'t supposed to have one.',
    appearance: { hair: 'messy', hairColor: '#2a2018', build: 'slim' } });
  person({ id: 'cora_bright', name: 'Cora Bright', age: 52, sex: 'f', faction: 'candor', title: 'Owner, a café in the Veracity Sector', dialogue: 'rq_cora',
    personality: 'Runs a café the way Veracity run a hearing: everyone gets to speak, nobody gets to lie, and the coffee is bad on purpose so nobody stays too long.',
    appearance: { hair: 'short', hairColor: '#2a2420', build: 'heavy' } });
  person({ id: 'pim_ashdown', name: 'Pim Ashdown', age: 74, sex: 'm', faction: 'candor', title: 'The flat across from the café', dialogue: 'rq_pim',
    personality: 'Sleeps badly, sits at the window, sees everything. Veracity all his life, which has taught him that the truth is cheap to tell and expensive to have told.',
    appearance: { hair: 'short', hairColor: '#d0d0c8', height: 0.96 } });
  person({ id: 'joss_tindall', name: 'Joss Tindall', age: 71, sex: 'm', faction: 'dauntless', title: 'At the end of the bar', dialogue: 'rq_joss',
    personality: 'Stood his Long Night fifty-one years ago and has three fingers on his left hand to show for the winter after. Drinks one glass a night, slowly, and tells nobody anything they didn\'t ask.',
    appearance: { hair: 'buzzed', hairColor: '#bdbdb5', build: 'heavy' } });
  person({ id: 'rhee_quartermaster', name: 'Quartermaster Rhee', age: 40, sex: 'f', faction: 'dauntless', title: 'Wall Supply Depot', dialogue: 'rq_rhee',
    personality: 'Counts everything twice. Fair, and proud of it, and fairness is the one thing she will not bend for anybody.',
    appearance: { hair: 'ponytail', hairColor: '#1a1410', build: 'athletic' } });
  person({ id: 'agate_vey', name: 'Agate Vey', age: 60, sex: 'f', faction: 'factionless', title: 'Keeps a stair in the ruins', dialogue: 'rq_agate',
    personality: 'Lost her House at nineteen and has spent forty years making sure nobody on her stair loses anything else. The children call her Mother. She has never asked them to.',
    appearance: { hair: 'long', hairColor: '#8a8a82', build: 'slim' } });
  person({ id: 'benny_lark', name: 'Benny Lark', age: 34, sex: 'm', faction: 'abnegation', title: 'Grocer, downtown', dialogue: 'rq_benny',
    personality: 'Temperance-born, shopkeeper by trade, generous by temperament and lately very careful. The Order fined him a month\'s takings for feeding people without a permit.',
    appearance: { hair: 'short', hairColor: '#4a3624' } });

  CQ.person('maud_harlan', { at: [0, 0, 0], when: spot('spare_flat'), barks: ['Mind the step. Everyone trips on that step.', 'Was there something you needed, dear?'], barkIf: () => !Q.started('rq_spare') });
  CQ.person('abel_strand', { at: [0, 0, 0], when: spot('housing') });
  CQ.person('imogen_fairweather', { at: [0, 0, 0], when: spot('library'), barks: ['Quietly, please.', 'Has anyone seen a grey folio? Large. Grey.'], barkIf: () => !Q.started('rq_overdue') });
  CQ.person('felix_orme', { at: [0, 0, 0], when: spot('felix_office') });
  CQ.person('cora_bright', { at: [0, 0, 0], when: spot('cora_cafe'), barks: ['Mind the glass on the sill.', 'Somebody in this room is wrong, and I\'ll find out who.'], barkIf: () => !Q.started('rq_versions') });
  CQ.person('pim_ashdown', { at: [0, 0, 0], when: spot('pim_flat') });
  CQ.person('joss_tindall', { at: [0, 0, 0], when: spot('joss_bar'), barks: ['One glass. Same as always.'], barkIf: () => !Q.started('rq_round') });
  CQ.person('rhee_quartermaster', { at: [0, 0, 0], when: spot('rhee_depot') });
  CQ.person('agate_vey', { at: [0, 0, 0], when: spot('agate_hall'), barks: ['Wipe your feet, there are children asleep.', 'You lost? Or looking?'], barkIf: () => !Q.started('rq_stair') });
  CQ.person('benny_lark', { at: [0, 0, 0], when: spot('benny_store') });

  /* ------------------------------ the things ------------------------------ */
  const items = {
    housing_letter: { name: 'Maud Harlan\'s Letter', cat: 'quest', quest: true, desc: 'Two pages in a careful hand, addressed to the Office of Housing Allocation. It asks for nothing for the writer, and at some length.', icon: { shape: 'paper', color: '#e8e2d0' } },
    turbine_drawings: { name: 'Turbine Hall Drawings, Vol. II', cat: 'quest', quest: true, desc: 'A grey folio of plans from the Turbine Year, with the Free Library\'s stamp inside the cover and a draughtsman\'s pencil marks all through it.', icon: { shape: 'book', color: '#6a7078' } },
    long_night_torch: { name: 'A Long Night Torch', cat: 'quest', quest: true, desc: 'A short iron torch, the head blackened, the grip wound with cord gone hard as wood. A name scratched into the iron: J. TINDALL.', icon: { shape: 'bar', color: '#3a3430' } },
    stair_sack: { name: 'A Grocer\'s Sack', cat: 'quest', quest: true, desc: 'Day-old bread, soft apples, a cabbage, three tins without labels. Heavier than it looks.', icon: { shape: 'bar', color: '#a8865a' } },
  };
  for (const id in items) { items[id].id = id; DV.Items.defs[id] = items[id]; }

  /* ------------------------------ the quests ------------------------------ */
  QD({
    id: 'rq_spare', title: 'The Spare Bed', giver: 'maud_harlan',
    summary: 'Maud Harlan has been keeping an Unsworn boy in her spare bed since the winter. The Housing Office inspects on Thursday. She has written a letter asking to keep him, and cannot bring herself to take it in.',
    objectives: [
      { id: 'deliver', text: 'Take Maud\'s letter to the Office of Housing Allocation', target: { npc: 'abel_strand' } },
      { id: 'maud', text: 'Go back to Maud Harlan', hidden: true, target: { npc: 'maud_harlan' } },
    ],
    rewards: { xp: 100 },
    completeText: 'Thursday will come, and the inspector with it.',
  });
  QD({
    id: 'rq_overdue', title: 'Overdue', giver: 'imogen_fairweather',
    summary: 'The Free Library\'s only copy of the Turbine Hall Drawings has gone from the shelves without being signed out. Imogen Fairweather thinks she knows who has it, and would rather nobody went to the Order about it.',
    objectives: [
      { id: 'felix', text: 'Find Felix Orme, the draughtsman, at his drawing office in the Acumen Sector', target: { npc: 'felix_orme' } },
      { id: 'imogen', text: 'Go back to the librarian', hidden: true, target: { npc: 'imogen_fairweather' } },
    ],
    rewards: { xp: 100 },
    completeText: 'The library\'s rule is take anything down and put it back. It says nothing about what you do with it in between.',
  });
  QD({
    id: 'rq_versions', title: 'Two Versions', giver: 'cora_bright',
    summary: 'Somebody cracked the front window of Cora Bright\'s café last night. Two of her regulars each swear they saw the other do it, and in the Veracity Sector nobody is allowed to be wrong for long.',
    objectives: [
      { id: 'pim', text: 'Ask the old man in the flat across the street what he saw', target: { npc: 'pim_ashdown' } },
      { id: 'cora', text: 'Go back to Cora Bright', hidden: true, target: { npc: 'cora_bright' } },
    ],
    rewards: { xp: 90 },
    completeText: 'The glass will be replaced. The rest is harder.',
  });
  QD({
    id: 'rq_round', title: 'The Last Round', giver: 'joss_tindall',
    summary: 'Joss Tindall stood his Long Night fifty-one years ago. His nephew paid a debt to the Wall Supply Depot with the torch Joss carried that night, and Joss would like it back before he needs it for anything else.',
    objectives: [
      { id: 'depot', text: 'Get Joss\'s torch back from the quartermaster at the Wall Supply Depot (open by day)', target: { npc: 'rhee_quartermaster' } },
      { id: 'joss', text: 'Take the torch to Joss at the bar (after four)', hidden: true, target: { npc: 'joss_tindall' } },
    ],
    rewards: { xp: 100 },
    completeText: 'An old man has his torch back. He says it is lighter than he remembers.',
  });
  QD({
    id: 'rq_stair', title: 'The Stair', giver: 'agate_vey',
    summary: 'Agate Vey keeps twelve children on a stair in the ruins, and tonight there is nothing to feed them. The grocer downtown who used to leave out his unsold food was fined by the Order for doing it.',
    objectives: [
      { id: 'benny', text: 'Ask Benny Lark, the grocer downtown, for his unsold food', target: { npc: 'benny_lark' } },
      { id: 'agate', text: 'Take the food to Agate\'s stair', hidden: true, target: { npc: 'agate_vey' } },
    ],
    rewards: { xp: 100 },
    completeText: 'Twelve children ate tonight. Ask again tomorrow.',
  });

  /* ============================== THE SPARE BED ============================== */
  T('rq_maud', {
    entry: () => (Q.isDone('rq_spare') ? 'after' : !Q.started('rq_spare') ? 'start' : act('rq_spare', 'maud') ? 'report' : 'waiting'),
    nodes: {
      start: {
        text: '[A small woman in grey, standing in the middle of her own front room as if she might be asked to leave it. Through the curtain behind her, a narrow bed, and a shape in it that is too small to be an adult.] Oh. Was the door open? I never remember the door. Can I help you, dear?',
        choices: [{ text: 'Who\'s asleep back there?', to: 'who' }, { text: 'Sorry. Wrong door.', end: true }],
      },
      who: {
        text: '[She glances at the curtain and lowers her voice.] Teo. He\'s nine. I found him on my stair in the hard frost, in January, in a coat with no buttons, and I didn\'t have it in me to send him back out. He isn\'t on my allocation. He isn\'t on anybody\'s.',
        choices: [{ text: 'Does anyone know?', to: 'know' }, { text: 'That was kind.', to: 'know' }],
      },
      know: {
        text: 'The Housing Office will, on Thursday. They inspect the sector twice a year, and a child who isn\'t on the list goes to the Charity House, or wherever they send them after. [She takes two folded pages from her apron.] I wrote to ask if I could keep him. I\'ve been carrying it about for a week. Temperance don\'t ask for things. I find I can\'t walk it in.',
        choices: [{ text: 'I\'ll take it for you.', to: 'take' }, { text: 'You should take it yourself.', to: 'self' }, { text: 'I can\'t help with this.', end: true }],
      },
      self: { text: '[She nods, as if you\'ve told her something she already knew.] Yes. I should. [She doesn\'t move.]', choices: [{ text: '...Give it here. I\'ll take it.', to: 'take' }, { text: 'Good luck, Maud.', end: true }] },
      take: {
        text: '[She presses the letter into your hands and then holds on to it a moment too long.] The Office is in the sector, the big doors with the brass plate. Ask for the allocations desk. And if they say no, you\'re to say thank you anyway.',
        onEnter: (c) => { c.give('housing_letter'); c.startQuest('rq_spare'); }, endText: 'I will.',
      },
      waiting: { text: '[Maud is folding the same pillowcase she was folding last time.] Did they... no. You\'d have said. Go on, dear.', endText: '...' },
      report: {
        text: '[She has her hands folded so tightly the knuckles are white.] Well?',
        choices: [
          { text: 'He stamped it. Teo\'s your ward now, on the list, with his own name.', if: () => F('rq_spare_ward'), to: 'ward' },
          { text: 'He stamped it. I told him Teo was your nephew.', if: () => F('rq_spare_lie'), to: 'lie' },
          { text: 'It\'s filed. He says months.', if: () => F('rq_spare_pile'), to: 'pile' },
        ],
      },
      ward: {
        text: '[She sits down, very suddenly, on the arm of the chair.] His own name. [She laughs, and wipes her eyes with the back of her wrist, and laughs again.] I\'ll have to buy him buttons. He\'ll want proper buttons now.',
        onEnter: (c) => { rep('abnegation', 3); c.completeQuest('rq_spare', 'ward', 'Teo is on the Housing list as Maud Harlan\'s ward, under his own name.'); }, endText: 'He will.',
      },
      lie: {
        text: '[A long pause.] My nephew. [She looks at the curtain.] I haven\'t a sister. They\'ll find that out one day, when someone looks. [Quietly.] But not this Thursday. Thank you. I mustn\'t ask how you sleep.',
        onEnter: (c) => { c.completeQuest('rq_spare', 'lie', 'Teo is on the Housing list as Maud Harlan\'s nephew, which he isn\'t.'); }, endText: '...',
      },
      pile: {
        text: '[She smooths her apron.] Months. Well. The inspector won\'t know what\'s in the pile, will he? [She tries to make it sound brave.] We\'ll keep the curtain drawn on Thursday. It\'s a start. Thank you for carrying it, dear.',
        onEnter: (c) => { c.completeQuest('rq_spare', 'filed', 'Maud\'s letter is in a pile at the Housing Office. Teo will be behind a curtain on Thursday.'); }, endText: 'I\'m sorry.',
      },
      after: { text: () => (F('rq_spare_ward') ? '[Teo is at the table, sorting buttons into a tin by colour. Maud waves at you with a darning needle.] Look at him. Thirty-one buttons. He counted.' : '[Maud is at the window, watching the street.] Come in, come in. Mind the step.'), endText: 'Good to see you, Maud.' },
    },
  });
  const filed = (c, how) => { take('housing_letter'); c.setFlag('rq_spare_' + how); c.setObj('rq_spare', 'deliver', 'done'); Q.activate('rq_spare', 'maud'); };
  T('rq_abel', {
    entry: () => (live('rq_spare') && act('rq_spare', 'deliver') && has('housing_letter') ? 'letter' : 'start'),
    nodes: {
      start: { text: '[A thin man behind a long desk, a ledger open in front of him and three more under his elbow.] Allocations. Take a number. [There are no numbers.] Sit down, then.', endText: 'Thank you.' },
      letter: {
        text: '[He reads the whole letter without looking up, turns it over, reads the back.] A child, unregistered, in a single allocation, since January. [He puts it down.] You understand that I\'m supposed to send an inspector round this afternoon, not on Thursday.',
        choices: [
          { text: 'She\'s asking for nothing for herself. Only that he has a bed.', check: { attr: 'charisma', dc: 6 }, to: 'ward', fail: 'pile' },
          { text: '[Lie] He\'s her nephew. Family. Put that down.', to: 'lie' },
          { text: 'Please just file it.', to: 'pile' },
        ],
      },
      ward: {
        text: '[He looks at the letter again. Then he takes a stamp from the drawer, inks it and brings it down hard enough to make the pen jump.] Ward of the householder. Under his own name. [He writes it.] Tell her the Office thanks her. [He doesn\'t look up.] Nobody ever thanks us, so I don\'t see why we shouldn\'t start.',
        onEnter: (c) => filed(c, 'ward'), endText: 'I\'ll tell her.',
      },
      lie: {
        text: '[He looks at you for a moment longer than is comfortable. Then he writes: NEPHEW. And stamps it.] Family is a simple box to tick. [He slides the letter into a tray.] Simple boxes are the ones people check later.',
        onEnter: (c) => filed(c, 'lie'), endText: '...',
      },
      pile: {
        text: '[He sighs, and puts it on top of a stack that reaches his chin.] Filed. It will be read in order. [He taps the stack.] This is the order.',
        onEnter: (c) => filed(c, 'pile'), endText: 'Thank you.',
      },
    },
  });

  /* ============================== OVERDUE ============================== */
  T('rq_imogen', {
    entry: () => (Q.isDone('rq_overdue') ? 'after' : !Q.started('rq_overdue') ? 'start' : act('rq_overdue', 'imogen') ? 'report' : 'waiting'),
    nodes: {
      start: {
        text: '[The librarian is standing very still in front of a shelf with one gap in it, the way some people stand at a graveside.] Turbine Hall Drawings, Volume Two. Our only copy. It was there on Monday. It was not signed out. Nothing in this library has gone unsigned in eleven years.',
        choices: [{ text: 'Do you know who took it?', to: 'who' }, { text: 'I hope it turns up.', end: true }],
      },
      who: {
        text: 'A young man from one of the Acumen drawing offices. Felix Orme. He\'s read that folio at the long table every evening for three weeks, and on Tuesday he didn\'t come. [Quietly.] I could go to the Order. They would get it back, and they would ask him why he wanted it, and he would be lucky to keep his job. I would rather it simply came home.',
        choices: [{ text: 'I\'ll find him.', to: 'take' }, { text: 'Not my business.', end: true }],
      },
      take: { text: 'Thank you. His office is in the Acumen Sector, by day. Be kind to him. [A pause.] And bring it back.', onEnter: (c) => c.startQuest('rq_overdue'), endText: 'I will.' },
      waiting: { text: '[She is re-shelving, with more force than usual.] Have you found him?', endText: 'Not yet.' },
      report: {
        text: '[She sees you and puts down her stamp.]',
        choices: [
          { text: '[Give her the folio] He traced what he needed. This is yours.', if: () => has('turbine_drawings') && F('rq_overdue_copy'), to: 'copy' },
          { text: '[Give her the folio] Here. He gave it back.', if: () => has('turbine_drawings') && F('rq_overdue_back'), to: 'back' },
          { text: 'Felix has it. He\'s using it to bring a generator back for an Unsworn ward.', if: () => F('rq_overdue_kept'), to: 'told' },
          { text: '[Lie] I couldn\'t find it. It\'s gone.', if: () => F('rq_overdue_kept'), to: 'lost' },
        ],
      },
      copy: {
        text: '[She opens the cover, checks the stamp, turns to the pages with his pencil marks in them.] He traced them? [She looks at the marks for a long time.] Good. That\'s what it\'s for. [She puts it back in its gap, and the shelf looks right again.] If he wants anything else, tell him he can sign for it.',
        onEnter: (c) => { take('turbine_drawings'); rep('erudite', 2); c.completeQuest('rq_overdue', 'copied', 'The Turbine Hall Drawings are back on the shelf, and traced, and on their way to the Moor Street ward.'); }, endText: 'I\'ll tell him.',
      },
      back: {
        text: '[She takes it in both hands.] Thank you. [She checks the stamp.] He didn\'t say why he wanted it? [She doesn\'t wait for an answer.] No. Well. It\'s home.',
        onEnter: (c) => { take('turbine_drawings'); c.completeQuest('rq_overdue', 'returned', 'The Turbine Hall Drawings are back on the shelf.'); }, endText: 'It is.',
      },
      told: {
        text: '[She listens without interrupting, which is a librarian\'s gift.] A generator. For the Unsworn. [She looks at the gap.] Then it\'s being read, which is more than most of my books can say. [She writes in her ledger: ON LOAN — F. ORME — INDEFINITELY.] There. Now it\'s signed out.',
        onEnter: (c) => { c.completeQuest('rq_overdue', 'lent', 'The Turbine Hall Drawings are on loan to Felix Orme, indefinitely, in the librarian\'s own hand.'); }, endText: 'Thank you.',
      },
      lost: {
        text: '[She looks at you over her glasses for some time.] Gone. [She closes the ledger.] People lie in libraries more than anywhere else, you know. They think the quiet will cover it. [She turns back to the shelf.] Thank you for looking.',
        onEnter: (c) => { c.completeQuest('rq_overdue', 'lost', 'You told the librarian the Turbine Hall Drawings were gone. She did not believe you.'); }, endText: '...',
      },
      after: { text: '[The librarian nods at you over a cart of returns.] Quietly, please. Oh, it\'s you. Take anything down.', endText: 'Thanks.' },
    },
  });
  const felixDone = (c, how, give) => { if (give) c.give('turbine_drawings'); c.setFlag('rq_overdue_' + how); c.setObj('rq_overdue', 'felix', 'done'); Q.activate('rq_overdue', 'imogen'); };
  T('rq_felix', {
    entry: () => (live('rq_overdue') && act('rq_overdue', 'felix') ? 'found' : 'start'),
    nodes: {
      start: { text: '[A young man bent over a drawing board, a ruler in his teeth.] Mm. [He takes the ruler out.] Sorry. Drawing office. Can I help?', endText: 'No. Sorry.' },
      found: {
        text: '[You mention the library, and he puts the ruler down very carefully.] The grey folio. [He lifts a stack of blank sheets off the corner of the desk. It\'s underneath.] The Moor Street ward has had no power since the spring. There is a generator in their basement that could run again, and the drawings for it are in this book, and nowhere else. Power goes where the Directorate allocates it. Moor Street isn\'t on the allocation.',
        choices: [
          { text: 'Trace the pages you need, tonight. Then it goes back.', check: { attr: 'intelligence', dc: 6 }, to: 'copy', fail: 'copy_no' },
          { text: 'It isn\'t yours. Give it back.', to: 'back' },
          { text: 'Keep it. I\'ll deal with the librarian.', to: 'kept' },
        ],
      },
      copy: {
        text: '[He looks at the folio, then at a roll of tracing paper on the shelf, as if he\'s never seen either before.] Tracing. [He laughs at himself.] Three weeks I\'ve been sweating over how to keep it, and I can trace it in a night. [He hands you the folio.] Take it back. Tell her... tell her I\'m sorry I didn\'t ask.',
        onEnter: (c) => felixDone(c, 'copy', true), endText: 'I will.',
      },
      copy_no: {
        text: 'Trace it? [He shakes his head.] The tolerances are on every page, in the margins. Miss one and the thing burns out the first night. I need the book. [He puts his hand flat on the cover.]',
        choices: [{ text: 'Then give it back.', to: 'back' }, { text: 'Then keep it. I\'ll deal with the librarian.', to: 'kept' }],
      },
      back: {
        text: '[He holds on to it for a moment.] Fine. [He hands it over.] Moor Street will still be dark next month. I wanted you to know that.',
        onEnter: (c) => felixDone(c, 'back', true), endText: 'I know.',
      },
      kept: {
        text: '[He stares at you.] Thank you. [He pulls the folio back toward him.] When the lights go on in Moor Street, that\'s yours too.',
        onEnter: (c) => felixDone(c, 'kept', false), endText: 'Good luck.',
      },
    },
  });

  /* ============================== TWO VERSIONS ============================== */
  T('rq_cora', {
    entry: () => (Q.isDone('rq_versions') ? 'after' : !Q.started('rq_versions') ? 'start' : act('rq_versions', 'cora') ? 'report' : 'waiting'),
    nodes: {
      start: {
        text: '[A broad woman behind the counter, sweeping glass off the window sill into a dustpan with short, angry strokes. A crack runs from one corner of the front window almost to the other.] We\'re open. Mind the sill.',
        choices: [{ text: 'What happened to the window?', to: 'what' }, { text: 'A cup, please.', end: true }],
      },
      what: {
        text: 'Last night, after I\'d locked up. Lew and Tobin were the last out. This morning Lew says he saw Tobin put a chair through it. Tobin says he saw Lew do it. They\'re both Veracity, they\'ve both been coming here twenty years, and neither of them has ever told me a lie. [She bangs the dustpan on the bin.] So one of them is wrong, and in this sector being wrong is nearly as bad.',
        choices: [{ text: 'Did anyone else see?', to: 'else' }],
      },
      else: {
        text: '[She points across the street with the brush.] Pim Ashdown sits at that window all night. He sees everything, and lately he says nothing. Ask him. He won\'t talk to me: I\'m the one with the broken glass.',
        choices: [{ text: 'I\'ll ask him.', to: 'take' }, { text: 'Not my quarrel.', end: true }],
      },
      take: { text: 'The door beside the bakery, ground floor. Knock loud. He pretends to be deafer than he is.', onEnter: (c) => c.startQuest('rq_versions'), endText: 'I will.' },
      waiting: { text: '[Cora has taped newspaper over the crack.] Well? Who was it?', endText: 'Not yet.' },
      report: {
        text: '[She stops wiping the counter.]',
        choices: [
          { text: 'Neither of them. Pim saw a drone. He\'s coming to tell you himself in the morning.', if: () => F('rq_versions_witness'), to: 'witness' },
          { text: 'Neither of them. An Order drone flew low and clipped it. Your witness wants his name kept out.', if: () => F('rq_versions_anon'), to: 'anon' },
          { text: '[Lie] It was kids. Nobody you know.', to: 'lie' },
        ],
      },
      witness: {
        text: '[She puts the cloth down.] A drone. [She looks at the window for a long moment, then laughs, once, without much in it.] Then they\'re both wrong, and they\'ll both have to say so, in front of everybody, here, with Pim watching. [She almost smiles.] That\'s the best kind of morning there is.',
        onEnter: (c) => { rep('candor', 3); c.completeQuest('rq_versions', 'witness', 'Pim Ashdown will tell Cora\'s regulars what he saw. In the Veracity Sector that settles it.'); }, endText: 'I\'d like to see it.',
      },
      anon: {
        text: 'A drone. [She takes a pad from under the counter and writes it down.] Without a name it\'s a rumour, and the Register doesn\'t print rumours. [She tears the page off.] With mine on it, it\'s a complaint. [She folds it.] I\'ll take it in myself.',
        onEnter: (c) => { rep('candor', 2); c.completeQuest('rq_versions', 'anon', 'Cora Bright is taking a complaint about an Order drone to the Register, under her own name.'); }, endText: 'Be careful.',
      },
      lie: {
        text: '[She looks at you exactly the way she looked at the window.] Kids. [She goes back to wiping.] You\'ve never lived in this sector, have you. [It isn\'t a question.] Thank you for your trouble.',
        onEnter: (c) => { rep('candor', -2); c.completeQuest('rq_versions', 'lie', 'You told Cora Bright it was children. She did not believe you either.'); }, endText: '...',
      },
      after: { text: () => (F('rq_versions_witness') ? '[The window is new. Lew and Tobin are at the same table, arguing about something else entirely.] Sit anywhere. Not there. That\'s Pim\'s now.' : '[The window has been replaced, with a crack drawn on it in chalk, as a reminder.] We\'re open.'), endText: 'Morning, Cora.' },
    },
  });
  T('rq_pim', {
    entry: () => (live('rq_versions') && act('rq_versions', 'pim') ? 'ask' : 'start'),
    nodes: {
      start: { text: '[An old man in a chair by the window, a blanket over his knees.] If you\'re selling, I\'m deaf. If you\'re buying, I\'m deafer.', endText: 'Neither. Sorry.' },
      ask: {
        text: '[You mention Cora\'s window. He goes on looking out at the street.] It wasn\'t Lew and it wasn\'t Tobin. It was half past one. One of the Order\'s drones came down low along the street, the way they\'ve started doing, and turned too tight by the café, and the cage round its rotor took the corner of the glass. Then it went back up as if nothing had happened. [He pulls the blanket higher.] Drones come back round to people who complain about drones. That\'s why I said nothing.',
        choices: [
          { text: 'Tell Cora yourself. Two good men think each other liars because you kept quiet.', check: { attr: 'charisma', dc: 6 }, to: 'tell', fail: 'no' },
          { text: 'I\'ll tell her. Your name stays out of it.', to: 'anon' },
        ],
      },
      tell: {
        text: '[A long silence. Then he folds the blanket.] Lew and Tobin. Twenty years at the same table. [He sighs.] I\'ll go across when she opens. I\'ve been Veracity seventy-four years; it would be a shame to stop at the end.',
        onEnter: (c) => { c.setFlag('rq_versions_witness'); c.setObj('rq_versions', 'pim', 'done'); Q.activate('rq_versions', 'cora'); }, endText: 'Thank you, Pim.',
      },
      no: {
        text: 'No. [Flatly.] I\'m old, not brave. You may tell her what I saw. You may not tell her who saw it.',
        choices: [{ text: 'All right. Your name stays out of it.', to: 'anon' }],
      },
      anon: {
        text: '[He nods, and goes back to watching the street.] It was half past one. Write that down, if she wants it written. The rest is mine.',
        onEnter: (c) => { c.setFlag('rq_versions_anon'); c.setObj('rq_versions', 'pim', 'done'); Q.activate('rq_versions', 'cora'); }, endText: 'Thank you.',
      },
    },
  });

  /* ============================== THE LAST ROUND ============================== */
  T('rq_joss', {
    entry: () => (Q.isDone('rq_round') ? 'after' : !Q.started('rq_round') ? 'start' : act('rq_round', 'joss') && has('long_night_torch') ? 'report' : 'waiting'),
    nodes: {
      start: {
        text: '[An old man at the end of the bar, black jacket worn grey at the elbows, one glass in front of him and three fingers on the hand round it.] Sit or don\'t. I don\'t talk much.',
        choices: [{ text: 'What was your Long Night like?', to: 'night' }, { text: 'I\'ll leave you to it.', end: true }],
      },
      night: {
        text: '[He looks at you for a while.] Cold. [He drinks.] Fifty-one years ago this winter. One torch, the north stretch, and it went out twice and I got it lit twice and that is the whole story. [He turns the glass.] I had that torch on my wall for fifty years. My sister\'s boy owed the depot for a crate he dropped off the back of a lorry. He paid them with it. He thought it was just old iron.',
        choices: [{ text: 'I\'ll get it back for you.', to: 'take' }, { text: 'I\'m sorry.', end: true }],
      },
      take: { text: '[He nods, once.] Wall Supply Depot, in the sector. Rhee keeps the stores. She\'s fair. That\'s the trouble with her. [He goes back to his glass.] I\'m here after four. Every day. Until I\'m not.', onEnter: (c) => c.startQuest('rq_round'), endText: 'I\'ll find you.' },
      waiting: { text: '[Joss lifts his glass an inch, which is how he says hello.]', endText: '...' },
      report: {
        text: '[You put the torch on the bar. He doesn\'t touch it at first. Then he picks it up and turns the grip in his good hand until his thumb finds the place it always found.] There. [He holds it the way you\'d hold a cup someone else made for you.] Lighter than I remember. Or I\'m stronger. [He nearly smiles.] No. It\'s lighter.',
        onEnter: (c) => { take('long_night_torch'); rep('dauntless', 2); c.completeQuest('rq_round', 'returned', 'Joss Tindall has his Long Night torch back.'); }, endText: 'Hold on to it.',
      },
      after: { text: '[Joss has the torch on the bar beside his glass. He moves it an inch so you can lean on the bar.] Sit. If you like.', endText: 'Thanks, Joss.' },
    },
  });
  const gotTorch = (c, how) => { c.give('long_night_torch'); c.setFlag('rq_round_' + how); c.setObj('rq_round', 'depot', 'done'); Q.activate('rq_round', 'joss'); };
  T('rq_rhee', {
    entry: () => (live('rq_round') && act('rq_round', 'depot') ? 'ask' : 'start'),
    nodes: {
      start: { text: '[A woman with a clipboard, counting crates for the second time.] Signed for, or you\'re in the way.', endText: 'In the way. Sorry.' },
      ask: {
        text: '[She knows the torch before you finish describing it, and takes it down from a high shelf: a short iron torch, a paper tag tied to the grip.] Taken against a debt. Fifteen scrip to clear it. Rules are rules. I didn\'t write them, but I keep them, and if I bend them for one old man they\'re not rules any more.',
        choices: [
          { text: '[Pay 15 scrip]', if: () => DV.Wallet.can(15), to: 'paid' },
          { text: 'I\'ll work the debt off. Give me a crate.', check: { attr: 'strength', dc: 6 }, to: 'worked', fail: 'worked_no' },
          { text: 'He held the Wall for a whole night, fifty years before you were born. That\'s the debt.', check: { attr: 'charisma', dc: 7 }, to: 'free', fail: 'free_no' },
          { text: 'I\'ll be back.', end: true },
        ],
      },
      paid: { text: '[She counts the scrip twice, tears the tag off and writes PAID on it.] There. [She hands you the torch.] Tell him the depot\'s sorry. It isn\'t. But tell him.', onEnter: (c) => { DV.Wallet.spend(15, 'Wall Supply Depot'); gotTorch(c, 'paid'); }, endText: 'I will.' },
      worked: {
        text: '[An hour of crates, the heavy ones, from the yard to the racks. Rhee checks every one off.] Fifteen scrip of work, near enough. [She tears the tag off.] You\'d do on the Wall.',
        onEnter: (c) => { DV.Clock.advance(60); DV.Stats.practice('athletics', 1); gotTorch(c, 'worked'); }, endText: 'Thanks.',
      },
      worked_no: { text: '[You manage four crates. The fifth manages you.] Sit down before you fall down. [Not unkindly.] Fifteen scrip, then.', choices: [{ text: '[Pay 15 scrip]', if: () => DV.Wallet.can(15), to: 'paid' }, { text: 'Another time.', end: true }] },
      free: {
        text: '[She looks at the torch in her hand for a long moment. Then she unties the tag, writes something on it, and pins it to her clipboard.] Written off. Damaged in storage. [She hands it over.] He stood his Night on the north stretch. My mother\'s mother told me about it. I didn\'t know it was him. Go on.',
        onEnter: (c) => gotTorch(c, 'free'), endText: 'Thank you.',
      },
      free_no: { text: 'Then he\'s got fifty years of credit with the Wall, and none with the depot. [She puts the torch back on the shelf.] Fifteen.', choices: [{ text: '[Pay 15 scrip]', if: () => DV.Wallet.can(15), to: 'paid' }, { text: 'Another time.', end: true }] },
    },
  });

  /* ============================== THE STAIR ============================== */
  T('rq_agate', {
    entry: () => (Q.isDone('rq_stair') ? 'after' : !Q.started('rq_stair') ? 'start' : has('stair_sack') ? 'report' : 'waiting'),
    nodes: {
      start: {
        text: '[A thin woman sitting on the bottom step of the stair, a child asleep against each shoulder and more of them in the dark above, on the landings, in coats.] Quietly. They\'ve only just gone down. [She looks at you properly.] You\'re not Order, so you\'re lost, or looking.',
        choices: [{ text: 'How many are up there?', to: 'how' }, { text: 'Lost. Sorry.', end: true }],
      },
      how: {
        text: 'Twelve tonight. Some nights more. [She shifts the child on her left shoulder.] There\'s nothing for them tonight. There used to be: the grocer downtown, Benny Lark, put his unsold out by his back step every night at closing, and I sent the two biggest to fetch it. Then the Order fined him a month\'s takings for feeding the Unsworn without a permit. He hasn\'t put anything out since. I don\'t blame him.',
        choices: [
          { text: 'I\'ll talk to him.', to: 'take' },
          { text: '[Give her ' + 'your food' + ']', if: () => !!CQ.food(), to: 'give' },
          { text: 'I can\'t help.', end: true },
        ],
      },
      give: {
        text: '[She takes it and breaks it into twelve pieces with a skill that tells you how many times she\'s done it.] It\'s a start. It isn\'t supper. [She looks at you.] Benny Lark, downtown. The grocer. If you\'ve the time.',
        onEnter: (c) => { const f = CQ.food(); if (f) DV.Inventory.remove(f, 1); c.startQuest('rq_stair'); }, endText: 'I\'ll go.',
      },
      take: { text: 'Lark\'s, downtown. He shuts at seven. [She closes her eyes.] Don\'t make him feel worse than he does.', onEnter: (c) => c.startQuest('rq_stair'), endText: 'I won\'t.' },
      waiting: { text: '[Agate opens one eye.] Lark\'s, downtown. He shuts at seven.', endText: '...' },
      report: {
        text: '[You set the sack down on the step. She opens it, looks in, and closes it again very quickly, the way you close a door on something that might get out.] Oh. [She wakes the two biggest with a touch.] Kitchen. Quietly. [They go up the stairs carrying it between them.] Tell Benny... no. Don\'t tell Benny anything. It\'s safer.',
        onEnter: (c) => { take('stair_sack'); rep('factionless', 3); c.completeQuest('rq_stair', 'fed', 'Agate\'s stair ate tonight.'); }, endText: 'Goodnight, Agate.',
      },
      after: { text: '[Agate is mending a coat on the bottom step.] You again. [She almost smiles.] They ask about you. I tell them you\'re a rumour.', endText: 'Good.' },
    },
  });
  const sack = (c, how) => { c.give('stair_sack'); c.setFlag('rq_stair_' + how); c.setObj('rq_stair', 'benny', 'done'); Q.activate('rq_stair', 'agate'); };
  T('rq_benny', {
    entry: () => (live('rq_stair') && act('rq_stair', 'benny') ? 'ask' : 'start'),
    nodes: {
      start: { text: '[A young grocer with a pencil behind his ear, stacking apples into a pyramid that keeps sliding.] Morning. Afternoon. Whichever. The apples are soft but honest.', endText: 'Thanks.' },
      ask: {
        text: '[At Agate\'s name the pencil comes out from behind his ear and goes back again, twice.] The stair. [He looks at the door.] They fined me a month. A month. For bread I\'d have thrown out. If they catch me again it\'s the shop. [He lowers his voice.] I\'m not saying no. I\'m saying I\'ve got a wife and a lease.',
        choices: [
          { text: 'Leave the sack inside the door at closing. I\'ll carry it. Nobody\'s permit gets checked if nobody\'s on your step.', check: { attr: 'charisma', dc: 5 }, to: 'yes', fail: 'no' },
          { text: 'Then sell it to me. What\'s the unsold worth?', to: 'buy' },
          { text: 'I understand.', end: true },
        ],
      },
      yes: {
        text: '[He looks at you, and then at the back room, and then, slowly, he nods.] Inside the door. Not the step. [He goes into the back and comes out with a sack that he\'s clearly had packed for days.] If anybody asks, you bought apples.',
        onEnter: (c) => sack(c, 'given'), endText: 'I bought apples.',
      },
      no: { text: '[He shakes his head.] I can\'t. Not this month. [He hesitates.] I could sell it to you. That\'s just trade. Nobody fines trade.', choices: [{ text: 'Then sell it to me.', to: 'buy' }, { text: 'I understand.', end: true }] },
      buy: {
        text: 'Eight scrip. [Hurriedly.] It\'s worth more. I\'m not making anything. It\'s just so it\'s a sale.',
        choices: [{ text: '[Pay 8 scrip]', if: () => DV.Wallet.can(8), to: 'bought' }, { text: 'I haven\'t got it.', end: true }],
      },
      bought: { text: '[He takes the scrip, writes SOLD: APPLES in his book in very large letters, and hands you a sack from the back.] Receipt\'s in the book. Everything\'s in the book.', onEnter: (c) => { DV.Wallet.spend(8, 'Lark\'s'); sack(c, 'bought'); }, endText: 'Thank you, Benny.' },
    },
  });
})();
