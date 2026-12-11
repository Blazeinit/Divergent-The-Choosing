/* ==========================================================================
   OATHBOUND — Kin Day (the Steadfast compound, Day 4, after the fights)
   The families come down into the Hollow for an afternoon. Dana Cole's warning
   comes first over the speakers: don't cling — Oath over kin. Then:
     - yours (if you transferred, and they come: it depends on what you told
       them at dinner the night before Oathday): a greeting in your old
       House's manner, how you're ranked, the quiet warning to stay in the
       middle of the pack, and a word from the parent who was born somewhere
       else and knows more than they've said;
     - Garrick Reed's sister, in Acumen blue, who has read the Reports and
       says so to anyone in grey — with something to answer her with if
       you've read Veracity's;
     - Josh Miller's parents, loud, Veracity, asking him why he isn't first;
     - Tomas Ibarra's mother, who hugs everyone;
     - and Daniel Webb at the railing on his own: his father won't come
       (it would be selfish), and you can stand with him.
   Then the families go, and the Hollow is the Hollow again.

     DV.Visiting.update(dt)    from DV.StageOne.update (the compound)
     DV.Visiting.active / due() / start() / end()
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const T = (s) => DV.U.parseTime(s);
  const flag = (n) => !!DV.State.flag(n);
  const DAY = 4, FROM = T('16:40'), TO = T('18:50');

  const adult = (f, sex, seed, age) => { const a = DV.Character.fromFaction(f, sex, seed, { age }); a.height = (a.height || 1) * 1.05; return a; };

  // how your family greets you, in your old House's way
  const GREET = {
    abnegation: '[She doesn\'t hug you. Temperance don\'t, not in public. She puts one hand on your shoulder for a second, and that second says everything.] You look well. You look — different. Good different, I think.',
    erudite: '[She looks you over as if you were a problem she has nearly solved.] You\'ve gained muscle. Two kilos, perhaps three. Are they feeding you properly? What are they feeding you?',
    candor: '[She looks you up and down.] You look exhausted, and you have a bruise the size of a plum. Tell me everything. Don\'t make it nicer than it was.',
    amity: '[She has her arms round you before you can say anything, and she smells of bread and the farms.] Oh, look at you. Look at you! Are you happy? Tell me you\'re a little bit happy.',
  };
  // what the parent born somewhere else knows (js/zones/home.js ORIGIN: who, and where from)
  const ORIGIN_WORD = {
    abnegation: 'Your father asked me to tell you something, and to tell it to you exactly. He was Acumen once — you know that. He knew some of the people who write the tests. He says: if anyone from the Directorate ever asks about your result, you were ill that day and you don\'t remember. And keep away from anything with a lot number on it.',
    erudite: 'I was a Concord before your father met me, and in Concord we learned one thing well: when everyone around you is certain, be careful. Everyone in the Directorate is very certain just now. Keep your head down, love.',
    candor: 'Your father was a Steadfast, before. He says the leaders here aren\'t the leaders he knew, and that when they start asking about the simulations, you answer like everybody else. I\'m Veracity. I hate telling you to lie. I\'m telling you to lie.',
    amity: 'I was a Veracity once. I\'ll be honest with you, the way I was raised: people are frightened in the city, and frightened people go looking for someone to blame. Don\'t give them a reason to look at you.',
  };

  const Visiting = {
    active: false,
    actors: [],
    due() {
      const z = DV.World.current, pl = DV.State.data.player, m = DV.Clock.minutes();
      return !!z && z.id === 'd_compound' && pl.faction === 'dauntless' && DV.Clock.day() === DAY && m >= FROM && m < TO && !DV.Game.inChapter() && !flag('visiting_day_over');
    },
    // who comes to see you (if anyone): it depends on how you left them
    family() {
      const pl = DV.State.data.player, f = pl.upbringing;
      if (!f || f === 'dauntless' || f === pl.faction) return [];
      if (flag('home_asked_leave') || f === 'amity' || f === 'candor') return ['mom', 'dad'];
      return ['mom'];
    },
    start() {
      if (this.active) return;
      this.active = true;
      DV.State.setFlag('visiting_day_seen');
      const zone = (this.zone = DV.World.current), A = DV.ChapterActor, me = this;
      const put = (o) => { const a = new A(o); a.place(o.x, o.z, o.rot); me.actors.push(a); return a; };
      const pl = DV.State.data.player;
      // the warning first
      DV.UI.subtitle('Dana Cole (speakers)', 'Kin Day. Your families are in the Hollow until supper. Novices — a word. Oath over kin. We\'ll be watching who clings.', 7);
      // yours
      const fam = this.family();
      if (fam.length) {
        this.mom = put({ id: 'v_mom', name: 'Your mother', app: DV.Build2.parentApp('mom'), x: 30.6, z: 4.2, rot: -2.6, faction: pl.upbringing });
        if (fam.includes('dad')) this.dad = put({ id: 'v_dad', name: 'Your father', app: DV.Build2.parentApp('dad'), x: 29.4, z: 4.9, rot: 2.8, faction: pl.upbringing });
      }
      // Garrick Reed's sister (Acumen) by the centre of the Hollow
      this.vera = put({ id: 'v_vera', name: 'Vera Reed', app: adult('erudite', 'f', 'vera_reed', 24), x: 44.6, z: 0.4, rot: -1.2, faction: 'erudite', action: 'arms_crossed' });
      // Josh Miller's parents (Veracity) by the railing
      this.miller = [put({ id: 'v_miller1', name: 'Frank Miller', app: adult('candor', 'm', 'frank_miller', 49), x: 26.4, z: 17.4, rot: 0.3, faction: 'candor', action: 'arms_crossed' }),
        put({ id: 'v_miller2', name: 'June Miller', app: adult('candor', 'f', 'june_miller', 47), x: 27.8, z: 17.2, rot: -0.3, faction: 'candor' })];
      // Tomas Ibarra's mother (Concord), hugging people
      this.ibarra = put({ id: 'v_ibarra', name: 'Rosa Ibarra', app: adult('amity', 'f', 'rosa_ibarra', 45), x: 21.8, z: -5.6, rot: 1.3, faction: 'amity' });
      // Daniel, at the railing, on his own
      if (DV.StageOne && DV.Initiation.here && DV.Initiation.here('d_daniel')) DV.StageOne.puppet('d_daniel', 51, 18.3, 0, 'lean');
      // what you can do: talk to each of them
      const talk = (a, tree) => ({
        id: 'visit:' + a.id, kind: 'action', y: 1.2, radius: 1.9, label: 'Talk to', get name() { return a.name; },
        get x() { return a.x; }, get z() { return a.z; },
        cond: () => this.active && a.model.root.visible,
        onUse: () => this.talk(a, tree),
      });
      this.its = [];
      if (this.mom) this.its.push(talk(this.mom, 'visit_family'));
      if (this.dad) this.its.push(talk(this.dad, 'visit_family'));
      this.its.push(talk(this.vera, 'visit_vera'), talk(this.miller[0], 'visit_miller'), talk(this.miller[1], 'visit_miller'), talk(this.ibarra, 'visit_ibarra'));
      if (DV.NPCs.get('d_daniel')) this.its.push({ id: 'visit:daniel', kind: 'action', y: 1.2, radius: 1.8, label: 'Stand with', name: 'Daniel', bias: -0.3, x: 51, z: 17.3, cond: () => this.active && !flag('visit_daniel'), onUse: () => this.scene('visit_daniel', 'Daniel Webb', 'dauntless', [51, 18.3]) });
      for (const it of this.its) zone.interactables.push(it);
      if (fam.length && DV.Waypoint) DV.Waypoint.set(30, 4.5);
      DV.UI.notify(fam.length ? 'Kin Day: your family is in the Hollow.' : 'Kin Day: the families are in the Hollow. Nobody has come for you.', 'quest');
    },
    end() {
      if (!this.active) return;
      this.active = false;
      DV.State.setFlag('visiting_day_over');
      for (const a of this.actors) a.dispose();
      this.actors = [];
      const zone = this.zone;
      if (zone && this.its) zone.interactables = zone.interactables.filter((i) => !this.its.includes(i));
      this.its = [];
      this.mom = this.dad = this.vera = this.ibarra = null; this.miller = [];
      if (DV.StageOne && DV.NPCs.get('d_daniel') && DV.NPCs.get('d_daniel').scripted) DV.StageOne.release('d_daniel');
    },
    update(dt) {
      if (!this.active && this.due()) this.start();
      if (!this.active) return;
      const z = DV.World.current;
      if (!z || z.id !== 'd_compound' || DV.Clock.minutes() >= TO || DV.Clock.day() !== DAY) { this.end(); return; }
      this.animate(dt);
    },
    // (also while you're talking to one of them: the district's update doesn't run in a conversation)
    animate(dt) {
      if (!this.active) return;
      const z = DV.World.current, cam = DV.Game.camera;
      for (const a of this.actors) a.update(dt, z, cam);
    },
    // talk: face each other, the camera over your shoulder, a scene of its own
    talk(a, tree) { this.scene(tree, a.name, a.faction, [a.x, a.z]); a.face(DV.Player.x, DV.Player.z); a.sync(); },
    scene(tree, speaker, faction, at) {
      DV.Dialogue.startScene(tree, { speaker, faction });
      const P = DV.Player, G = DV.Game;
      P.rot = U.yawTo(P.x, P.z, at[0], at[1]); P.syncModel();
      if (G.rig && G.rig.setDialogue) G.rig.setDialogue(new THREE.Vector3(P.x, 0, P.z), new THREE.Vector3(at[0], 0, at[1]), 1.6, false);
    },
  };

  /* ------------------------------ what they say ------------------------------ */
  const up = () => DV.State.data.player.upbringing;
  const rank = () => { const n = DV.Initiation.rankOf('player'), of = DV.Initiation.rankings().length; return { n, of }; };
  DV.DialogueDB.add('visit_family', {
    nodes: {
      start: {
        text: () => (flag('visit_family_done') ? 'Go on. Go and be with your friends. We\'ll still be here when you look up.' : GREET[up()] || GREET.abnegation),
        choices: () => (flag('visit_family_done') ? [{ text: 'Goodbye.', end: true }] : [
          { text: 'I\'ve missed you.', to: 'missed' },
          { text: 'How did you know where to find me? Nobody told you the way down.', to: 'how', if: () => !flag('visit_how') },
          { text: 'They rank us. Do you want to know where I am?', to: 'rank' },
        ]),
      },
      missed: { onEnter: (c) => DV.Stats.practice('empathy', 1), text: '[A breath that isn\'t quite a laugh.] We\'re not supposed to say it back. Oath over kin. [Quieter.] We miss you every evening at about half past six.', next: 'rank', nextText: 'They rank us, you know.' },
      how: { onEnter: () => DV.State.setFlag('visit_how'), text: '[A pause just a little too long.] Somebody showed us the stairs. — Don\'t look at me like that. There are things parents know. Some of them we were told never to say.', next: 'rank', nextText: '…They rank us.' },
      rank: {
        text: () => { const r = rank(); return 'Where are you?\n\n[You tell her: ' + r.n + ' of ' + r.of + '.]\n\n' + (r.n <= 3 ? '[She doesn\'t smile.] That\'s high. High is noticed.' : r.n > r.of - 4 ? '[Her hand tightens on your arm.] That\'s close to the line. You know where the line is?' : '[She nods slowly.] The middle. Good. Nobody looks closely at the middle.'); },
        next: 'warn', nextText: 'Why does that matter?',
      },
      warn: {
        text: () => (DV.State.data.aptitude.divergent || flag('home_divergent_warned')
          ? '[She glances round the Hollow before she answers, and lowers her voice.] Because of what your test said. Don\'t say the word — not here, not ever. When the simulations come, do it the way everybody else does it. Not faster. Not stranger. The same.'
          : '[She looks at the railing, at the leaders\' gallery above it.] Because the people who rank you are not the people who love you. Be good at this. Just don\'t be the best.'),
        next: 'origin', nextText: 'Is that all?',
      },
      origin: { text: () => ORIGIN_WORD[up()] || ORIGIN_WORD.abnegation, onEnter: () => { DV.State.setFlag('visit_lot_warning'); DV.Stats.addXP(20); }, next: 'bye', nextText: 'I\'ll remember.' },
      bye: {
        onEnter: () => { DV.State.setFlag('visit_family_done'); DV.Reputation.add(up(), 3, true); },
        text: '[She straightens your collar, the way she used to on the way to school, and stops herself halfway.] We should go before anyone sees us standing too close. [She doesn\'t move.] Have a piece of the cake. The chocolate. Somebody told me it\'s good.',
        choices: () => [{ text: 'Goodbye, Mom.', end: true }],
      },
    },
  });
  DV.DialogueDB.add('visit_vera', {
    nodes: {
      start: {
        text: () => (up() === 'abnegation'
          ? '[Her eyes go to the grey still in your way of standing.] Oh. One of them. Do you know what your old House does with the apples? Because the Report does. Forty-two crates in, three out. The rest go to "the needy", which is to say, to whoever the council likes.'
          : '[She\'s been watching the Steadfast leaders\' gallery.] Garrick says you\'re one of the transfers. Have you been reading the Reports? Somebody here should be. Your leaders are, at least.'),
        choices: () => [
          { text: 'Veracity read the stores ledger. Every crate is in it. Nobody from Acumen has ever asked to see it.', if: () => DV.Codex && DV.Codex.isOpen('news_daily_3'), to: 'ledger', tag: 'The Daily Tell' },
          { text: 'Say one more word about my family and you\'ll be eating it.', check: { attr: 'strength', dc: 6, roll: true }, to: 'scare', fail: 'scare_no', if: () => up() === 'abnegation' },
          { text: 'You\'re right. Someone should be reading them carefully. [Keep your voice level.]', check: { attr: 'resolve', dc: 5, roll: true }, to: 'calm', fail: 'calm_no' },
          { text: '[Walk away.]', end: true },
        ],
      },
      ledger: { onEnter: () => { DV.Stats.practice('persuasion', 1); DV.Stats.addXP(25, 'Answered the Report with the ledger'); DV.State.setFlag('visit_vera_ledger'); }, text: '[For the first time she looks uncertain.] …Nobody\'s mentioned a ledger. [Garrick, behind her, very quietly:] I told you, Vera. I told you there was a ledger.', choices: () => [{ text: 'Read both papers. That\'s all I\'m saying.', end: true }] },
      scare: { onEnter: () => { DV.Stats.practice('intimidation', 1); DV.State.setFlag('visit_vera_threatened'); }, text: '[Garrick steps between you, palms up.] Hey. Hey — she\'s leaving. Vera, you\'re leaving. [She goes, white about the mouth. Across the Hollow, Dana Cole has seen the whole thing.]', choices: () => [{ text: '…', end: true }] },
      scare_no: { text: '[She laughs.] That\'s what they teach you down here? Threats? How very the Steadfast of you.', choices: () => [{ text: '…', end: true }] },
      calm: { onEnter: () => { DV.Stats.practice('composure', 1); DV.Stats.addXP(15); }, text: '[That wasn\'t what she expected. She studies you.] …Carefully. Yes. Well. [She turns back to her brother.] Garrick, your friend is less stupid than the others.', choices: () => [{ text: 'Goodbye.', end: true }] },
      calm_no: { text: '[Your voice cracks on the last word, and she hears it.] Touched a nerve? I\'d have thought you\'d be used to the truth by now.', choices: () => [{ text: '[Walk away.]', end: true }] },
    },
  });
  DV.DialogueDB.add('visit_miller', {
    nodes: {
      start: {
        text: '[Josh\'s father has a voice that fills the Hollow without trying.] You\'re in his class? Then tell us the truth, since he won\'t. Why isn\'t he first? He was first at everything at home. [Josh, a few metres off, looks at the floor like it owes him money.]',
        choices: () => [
          { text: 'He\'s good. He\'s just not as good as he wants you to think.', to: 'truth', tag: 'Honest' },
          { text: 'Maybe ask him what he does to the people below him.', to: 'below' },
          { text: 'I wouldn\'t know.', end: true },
        ],
      },
      truth: { onEnter: () => DV.Reputation.add('candor', 1, true), text: '[His mother laughs, short and real.] Well. That\'s the first honest thing anyone\'s said to us today. [Josh doesn\'t look at you. He doesn\'t look away, either.]', choices: () => [{ text: 'Goodbye.', end: true }] },
      below: { onEnter: () => DV.State.setFlag('visit_told_millers'), text: '[A silence. His father turns to look at him. Josh says, too fast:] She doesn\'t know what she\'s talking about. [Nobody believes him, and he knows it, and for a moment he looks about twelve.]', choices: () => [{ text: '…', end: true }] },
    },
  });
  DV.DialogueDB.add('visit_ibarra', {
    nodes: {
      start: {
        text: '[She has you in a hug before you\'ve said anything, and lets go only to hold you at arm\'s length.] You must be one of Tomas\'s friends! He says you\'re all very brave and nobody eats enough. Here. [A paper bag: two apples and a heel of bread.] Don\'t argue. You\'ll make me cry and then he\'ll be embarrassed.',
        choices: () => [{ text: 'Thank you. Really.', to: 'gift' }, { text: 'Is Tomas all right?', to: 'tomas' }],
      },
      gift: { onEnter: () => { if (!flag('visit_ibarra_gift')) { DV.State.setFlag('visit_ibarra_gift'); DV.Inventory.add('apple', 2); DV.Inventory.add('bread_roll', 1); } }, text: '[She pats your cheek.] There. Now you\'re fed and I\'m happy. That\'s two good things in one afternoon.', choices: () => [{ text: 'Goodbye.', end: true }] },
      tomas: { text: '[The smile stays, but her eyes go over your shoulder to where he\'s standing.] He laughs when he\'s frightened. He\'s been laughing a lot. Will you — sit with him at supper sometimes? Just sit.', choices: () => [{ text: 'I will.', to: 'gift', effect: () => DV.State.setFlag('visit_promise_tomas') }] },
    },
  });
  DV.DialogueDB.add('visit_daniel', {
    nodes: {
      start: {
        text: '[Daniel is leaning on the railing over the rift, watching the water, not the families.] My father won\'t come. He\'ll want to, all day. He won\'t, because wanting to would be selfish. [A small, crooked smile.] That\'s Temperance. You love someone exactly enough not to visit them.',
        choices: () => [
          { text: '[Lean on the railing next to him and say nothing.]', to: 'quiet' },
          { text: 'Come and meet my family.', to: 'meet', if: () => !!Visiting.mom },
          { text: 'He\'d be proud of you.', to: 'proud' },
        ],
      },
      quiet: { onEnter: () => { DV.State.setFlag('visit_daniel'); DV.Reputation.addRel('d_daniel', 8); DV.Stats.practice('empathy', 1); DV.Stats.addXP(15); }, text: '[You stand there together until the water\'s noise is all there is. After a while he breathes out, long and slow.] Thanks. My father used to say sometimes the best way to help someone is just to be near them. I never understood it till now.', choices: () => [{ text: '…', end: true }] },
      meet: { onEnter: () => { DV.State.setFlag('visit_daniel'); DV.Reputation.addRel('d_daniel', 10); DV.Stats.addXP(15); }, text: '[He hesitates, then comes. Your mother sees him and does the Temperance thing — a small nod, eyes down, as though he were the one doing her a kindness. He nearly cries. He doesn\'t. Later he says it was the best part of the week.]', choices: () => [{ text: '…', end: true }] },
      proud: { onEnter: () => { DV.State.setFlag('visit_daniel'); DV.Reputation.addRel('d_daniel', 5); }, text: '[He thinks about it seriously, the way he thinks about everything.] He wouldn\'t say so. That\'s not the same as not being. [He almost smiles.] I\'ll take it.', choices: () => [{ text: '…', end: true }] },
    },
  });

  DV.Visiting = Visiting;
  // (leaving the compound ends it: a wait across supper, a chapter, the city)
  DV.Events.on('zone:activated', () => { if (Visiting.active && (!DV.World.current || DV.World.current.id !== 'd_compound')) Visiting.end(); });
})();
