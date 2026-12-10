/* ==========================================================================
   DIVERGENT — faction duties
   The work each faction hands out at its door (js/data/duties.js): ask its
   officer for work, do it out in the city, come back for your pay and your
   standing. One duty at a time per faction, as a quest in the journal
   ("Abnegation Duty", with the compass on it); the officer remembers how many
   you've done and, every third, says something about what the faction is for.

   What counts: people you ask by topic (js/game/topics.js 'topics:asked'),
   bread given and loads carried (js/game/lives.js 'lives:fed', 'lives:helped'),
   papers read (js/game/news.js 'news:read'), places reached, and things
   handed over (an interactable at the place: "Hand over").

     DV.Duties.attach(zone, city, lives)   the city (js/zones/testingCenter.js)
     DV.Duties.st(f)                       { n, cur, k } (in the save: world.duties)
     DV.Duties.accept(f) / turnIn(f) / text(f) / target(f)
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const F = ['abnegation', 'erudite', 'candor', 'amity', 'dauntless'];
  const NIGHT = (m) => m >= 21 * 60 || m < 4 * 60;

  const Duties = {
    zone: null,
    spots: {},
    st(f) { const w = DV.State.data.world; w.duties = w.duties || {}; return w.duties[f] || (w.duties[f] = { n: 0, cur: null, k: 0 }); },
    def(f) { return DV.DutyData.factions[f]; },
    // where a place is, and what it's called: a landmark (on the pavement in front of it) or one of the
    // Commons' places
    place(id) {
      if (this.spots[id]) return this.spots[id];
      const P = DV.DutyData.PLACES[id];
      if (P) return (this.spots[id] = { name: P.name, x: P.at[0], z: P.at[1] });
      const l = DV.CityMap.landmark(id);
      if (!l) return null;
      let x = l.x, z = l.z;
      const W = this.zone && this.zone.streetLife && this.zone.streetLife.walk;
      if (W && l.w) {
        let bd = 1e9;
        for (const e of W.edgesNear(l.x, l.z, Math.max(l.w, l.d) + 30)) {
          const E = W.edges[e];
          if (E.cross) continue;
          const A = W.nodes[E.a], B = W.nodes[E.b], q = [(A.x + B.x) / 2, (A.z + B.z) / 2], d = Math.hypot(q[0] - l.x, q[1] - l.z);
          if (d < bd) { bd = d; x = q[0]; z = q[1]; }
        }
      }
      return (this.spots[id] = { name: l.name, x, z });
    },
    // the next piece of work this officer has for you (round the list, skipping what you can't do yet)
    offer(f) {
      const D = this.def(f), s = this.st(f), L = D.duties;
      for (let i = 0; i < L.length; i++) {
        const t = L[(s.k + i) % L.length];
        if (t.gate === 'knows_divergent' && !(DV.Topics && DV.Topics.knowsDivergent())) continue;
        return Object.assign({ i: (s.k + i) % L.length }, t);
      }
      return null;
    },
    accept(f) {
      const s = this.st(f), t = this.offer(f);
      if (!t) return null;
      s.cur = { i: t.i, type: t.type, prog: 0, step: 0, done: false, who: [], read: {}, since: DV.Clock.total(), day: DV.Clock.day() };
      s.k = t.i + 1;
      if (t.type === 'feed') DV.Inventory.add('bread_roll', t.n);
      DV.Quests.start('duty_' + f);
      DV.Quests.tracked = 'duty_' + f;
      const tg = this.target(f);
      if (tg && DV.Waypoint) DV.Waypoint.set(tg.x, tg.z);
      return s.cur;
    },
    tpl(f) { const s = this.st(f); return s.cur ? this.def(f).duties[s.cur.i] : null; },
    text(f) {
      const s = this.st(f), t = this.tpl(f);
      if (!s.cur || !t) return 'Ask ' + this.def(f).officer.name + ' for work';
      const c = s.cur;
      switch (t.type) {
        case 'deliver': return 'Take ' + t.what + ' to ' + this.place(t.to).name;
        case 'ask': return 'Ask people about ' + this.topicName(t.topic) + ' (' + c.prog + '/' + t.n + ')';
        case 'feed': return 'Give bread to factionless people in the street (' + c.prog + '/' + t.n + ')';
        case 'carry': return 'Help people carry their loads (' + c.prog + '/' + t.n + ')';
        case 'read': return 'Read ' + t.kinds.map((k) => (k === 'report' ? 'the Erudite Report' : 'the Candor Daily') + (c.read[k] ? ' ✓' : '')).join(' and ');
        case 'visit': {
          const at = this.place(t.to[Math.min(c.step, t.to.length - 1)]);
          return (t.night && !NIGHT(DV.Clock.minutes()) ? 'After dark: ' : '') + 'Go to ' + at.name + (t.to.length > 1 ? ' (' + (c.step + 1) + '/' + t.to.length + ')' : '');
        }
      }
      return '';
    },
    topicName(t) { const T = DV.TopicData.T[t]; return t === 'news' ? 'the news' : t === 'faction' ? 'their faction' : T ? (typeof T.label === 'function' ? T.label('') : T.label).toLowerCase() : t; },
    target(f) {
      const s = this.st(f), t = this.tpl(f);
      if (!s.cur || !t || s.cur.done) return null;
      if (t.type === 'deliver') { const p = this.place(t.to); return { x: p.x, z: p.z }; }
      if (t.type === 'visit') { const p = this.place(t.to[Math.min(s.cur.step, t.to.length - 1)]); return { x: p.x, z: p.z }; }
      return null;
    },
    progress(f, d) {
      const s = this.st(f), t = this.tpl(f);
      if (!s.cur || s.cur.done) return;
      s.cur.prog += d || 1;
      DV.Events.emit('quest:changed', { id: 'duty_' + f, type: 'progress' });
      if (t.n && s.cur.prog >= t.n) this.finish(f);
      else DV.UI.notify(this.text(f), 'objective');
    },
    finish(f) {
      const s = this.st(f);
      if (!s.cur || s.cur.done) return;
      s.cur.done = true;
      DV.Quests.setObj('duty_' + f, 'task', 'done');
      DV.Quests.activate('duty_' + f, 'report');
      const o = this.def(f).officer;
      if (DV.Waypoint) DV.Waypoint.set(o.at[0], o.at[1]);
    },
    // back at the door: paid, and remembered
    turnIn(f) {
      const s = this.st(f);
      if (!s.cur || !s.cur.done) return null;
      const member = DV.State.data.player.faction === f;
      DV.Reputation.add(f, member ? 5 : 3);
      DV.Stats.practice({ abnegation: 'empathy', erudite: 'logic', candor: 'persuasion', amity: 'empathy', dauntless: 'athletics' }[f], 1);
      s.n++;
      s.cur = null;
      DV.Quests.complete('duty_' + f);
      // (a duty's quest is done each time; it starts afresh with the next)
      delete DV.State.data.quests['duty_' + f];
      const R = this.def(f).ranks;
      return s.n % 3 === 0 ? R[Math.min(R.length - 1, s.n / 3 - 1)] : null;
    },

    /* ---- what counts ---- */
    listen() {
      if (this._l) return;
      this._l = true;
      const each = (fn) => { for (const f of F) { const s = this.st(f), t = this.tpl(f); if (s.cur && !s.cur.done && t) fn(f, s.cur, t); } };
      DV.Events.on('topics:asked', (e) => each((f, c, t) => {
        if (t.type !== 'ask' || e.topic !== t.topic || (t.f && t.f !== e.f) || c.who.includes(e.id)) return;
        c.who.push(e.id); this.progress(f);
      }));
      DV.Events.on('lives:fed', () => each((f, c, t) => { if (t.type === 'feed') this.progress(f); }));
      DV.Events.on('lives:helped', () => each((f, c, t) => { if (t.type === 'carry') this.progress(f); }));
      DV.Events.on('news:read', (e) => each((f, c, t) => {
        if (t.type !== 'read' || !t.kinds.includes(e.kind) || c.read[e.kind]) return;
        c.read[e.kind] = true;
        DV.Events.emit('quest:changed', { id: 'duty_' + f, type: 'progress' });
        if (t.kinds.every((k) => c.read[k])) this.finish(f); else DV.UI.notify(this.text(f), 'objective');
      }));
    },
    update() {
      const P = DV.Player, m = DV.Clock.minutes();
      for (const f of F) {
        const s = this.st(f), t = this.tpl(f);
        if (!s.cur || s.cur.done || !t || t.type !== 'visit') continue;
        if (t.night && !NIGHT(m)) continue;
        const p = this.place(t.to[s.cur.step]);
        if (Math.hypot(P.x - p.x, P.z - p.z) > 10) continue;
        s.cur.step++;
        if (s.cur.step >= t.to.length) this.finish(f);
        else {
          DV.UI.notify(this.text(f), 'objective');
          const n = this.target(f);
          if (n && DV.Waypoint) DV.Waypoint.set(n.x, n.z);
        }
      }
    },

    /* ---- the officers and their quests ---- */
    register() {
      if (this._reg) return;
      this._reg = true;
      for (const f of F) {
        const D = this.def(f), o = D.officer, fname = DV.Factions.name(f);
        DV.NPCData.add({ id: o.id, name: o.name, age: o.age, sex: o.sex, faction: f, title: o.title, personality: o.personality, role: 'city', tier: 2, zone: 'testing_center', lazy: true, when: () => false, access: [], dialogue: 'duty:' + f });
        DV.CityQuests.person(o.id, { at: o.at, barks: ['Work, if you want it.', 'Got a minute? There\'s always something.'], barkIf: () => !this.st(f).cur });
        DV.QuestDB.add({
          id: 'duty_' + f, title: fname + ' Duty', type: 'side', giver: o.id,
          summary: o.name + ' hands out the small work that keeps ' + fname + ' running, to anyone willing.',
          startText: o.name + ' gave you a piece of work.',
          objectives: [
            { id: 'task', text: () => this.text(f), target: () => this.target(f) },
            { id: 'report', text: 'Report back to ' + o.name, hidden: true, target: { npc: o.id } },
          ],
          rewards: { xp: 35, scrip: 8 },
          completeText: o.name + ' paid you, and wrote your name down.',
        });
        const me = this;
        DV.DialogueDB.add('duty:' + f, {
          nodes: {
            start: {
              text: (c) => {
                const s = me.st(f);
                if (s.cur && s.cur.done) return 'Done? Let\'s see.';
                if (s.cur) return '[' + o.name.split(' ')[0] + ' looks up.] ' + me.text(f) + '. That\'s still yours.';
                return D.greet[c.firstTime ? 0 : 1];
              },
              choices: () => {
                const s = me.st(f), out = [];
                if (s.cur && s.cur.done) out.push({ text: 'It\'s done.', to: 'paid' });
                else if (!s.cur) out.push({ text: 'Is there any work?', to: 'offer' });
                else out.push({ text: 'Remind me what I\'m doing.', to: 'remind' });
                out.push({ text: 'What is ' + fname + ' for?', to: 'lore' });
                out.push({ text: 'Goodbye.', end: true });
                return out;
              },
            },
            offer: {
              text: () => { const t = me.offer(f); return t ? t.brief : 'Nothing just now. Come back tomorrow.'; },
              choices: () => [{ text: 'I\'ll do it.', to: 'took', effect: () => me.accept(f) }, { text: 'Not now.', to: 'start' }],
            },
            took: { text: () => 'Good. ' + (me.tpl(f) && me.tpl(f).type === 'feed' ? '[She presses the bread into your hands.] ' : '') + 'Come back when it\'s done.', choices: () => [{ text: 'Goodbye.', end: true }] },
            remind: { text: () => { const t = me.tpl(f); return t ? t.brief : ''; }, choices: () => [{ text: 'Right.', to: 'start' }] },
            paid: {
              text: () => { const r = me.turnIn(f); return '[' + o.name.split(' ')[0] + ' writes something down.] Good work.' + (r ? '\n\n' + r : ''); },
              choices: () => [{ text: 'Anything else?', to: 'offer' }, { text: 'Goodbye.', end: true }],
            },
            lore: { text: () => D.lore, choices: () => [{ text: 'Thank you.', to: 'start' }] },
          },
        });
      }
    },

    attach(zone, city) {
      this.zone = zone;
      this.spots = {};
      this.listen();
      // hand it over: whichever delivery you're on, at its place
      const me = this;
      const cur = () => {
        for (const f of F) { const s = me.st(f), t = me.tpl(f); if (s.cur && !s.cur.done && t && t.type === 'deliver') return { f, t, p: me.place(t.to) }; }
        return null;
      };
      zone.interactables.push({
        id: 'duty_drop', kind: 'action', follows: true, y: 1.0, radius: 3.2,
        get x() { const c = cur(); return c ? c.p.x : 1e9; },
        get z() { const c = cur(); return c ? c.p.z : 1e9; },
        get label() { return 'Hand over'; },
        get name() { const c = cur(); return c ? c.t.what : ''; },
        cond: () => !!cur(),
        onUse: () => { const c = cur(); if (!c) return; DV.UI.notify('You hand over ' + c.t.what + '.', 'quest'); DV.Stats.addXP(5); me.finish(c.f); },
      });
      return { update: () => this.update() };
    },
  };
  DV.Duties = Duties;
  Duties.register();
})();
