/* ==========================================================================
   DIVERGENT — pastimes (js/data/pastimes.js): the ring, the tribunal's files,
   the problem board. And the map's marks for all the city's things to do.
     The ring: a chalk square on an empty lot by Gaines' Repairs in the ruins,
       Moss Okafor's book, evenings from seven. A ladder of five; your stake buys
       the lot's bread, the purse is yours. Closed from Act III (the sweeps count
       crowds). Abnegation frown on it; the Dauntless and the factionless don't.
     The files: Iris Achterberg on the Mart's steps, a case a day: the facts on
       file and three statements, and one of them doesn't fit. Closed from Act III.
     The board: Ansel Brightwater on Erudite's steps, a problem a day.
     DV.MapMarks.add(fn) / list()   fn() → [{ x, z, icon, label, color }]: the world map draws them
     DV.Pastimes.attach(zone, city)  the city, before DV.CityQuests.attach
   Saved in DV.State.data.world.pastimes.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const D = () => DV.PastimeData;

  // the map's marks: whatever's registered, drawn by the world map after its landmarks
  DV.MapMarks = DV.MapMarks || {
    fns: [],
    add(fn) { this.fns.push(fn); },
    list() { const out = []; for (const f of this.fns) { try { out.push(...(f() || [])); } catch (e) { /* (not yet) */ } } return out; },
  };

  const st = () => {
    const w = DV.State.data.world || (DV.State.data.world = {});
    const p = w.pastimes || (w.pastimes = {});
    p.ring = p.ring || { rung: 0, won: 0, lost: 0 };
    p.cases = p.cases || { day: -1, done: {}, right: 0, wrong: 0 };
    p.board = p.board || { day: -1, done: {}, right: 0, wrong: 0 };
    return p;
  };
  const mins = () => DV.Clock.minutes();
  const act3 = () => !!(DV.Activities && DV.Activities.act3());
  const ringOpen = () => { const m = mins(); return (m >= 19 * 60 || m < 60) && !act3(); };

  const P = {
    zone: null,
    ring: null, // { x, z, x0, z0, x1, z1 }
    crowd: [],

    /* ---------------- who's who, and what they say ---------------- */
    register() {
      if (this._reg) return;
      this._reg = true;
      const me = this, B = D().BOUTS, C = D().CASES, Z = D().PUZZLES;
      for (const o of [B.bookie, C.clerk, Z.fellow]) DV.NPCData.add({ id: o.id, name: o.name, age: o.age, sex: o.sex, faction: o.faction, title: o.title, personality: o.personality, role: 'city', tier: 2, zone: 'testing_center', lazy: true, when: () => false, access: [], dialogue: 'past:' + o.id });
      DV.CityQuests.person(B.bookie.id, { at: [B.bookie.at[0], B.bookie.at[1], 0], act: 'arms_crossed', when: () => { const m = mins(); return m >= 18 * 60 + 30 || m < 60; }, barks: ['Fights tonight.', 'Stake\'s on the board.'] });
      DV.CityQuests.person(C.clerk.id, { at: [C.clerk.at[0], C.clerk.at[1], 0], act: 'idle', when: () => { const m = mins(); return m >= 9 * 60 && m < 17 * 60; }, barks: ['Files! Anyone with eyes.', 'The tribunal reads everything. Twice.'] });
      DV.CityQuests.person(Z.fellow.id, { at: [Z.fellow.at[0], Z.fellow.at[1], 0], act: 'idle', when: () => { const m = mins(); return m >= 8 * 60 && m < 18 * 60; }, barks: ['Today\'s problem is up!', 'Anyone? A pencil and five scrip.'] });

      // ---- the ring ----
      DV.DialogueDB.add('past:' + B.bookie.id, {
        nodes: {
          start: {
            text: (c) => act3() ? B.bookie.closed : B.bookie.greet[c.firstTime ? 0 : 1],
            choices: () => {
              const out = [], s = st().ring, L = B.ladder, next = L[s.rung];
              if (!act3()) {
                if (next) out.push({ text: 'Put me in against ' + next.name + '. [stake ' + next.stake + ' scrip, purse ' + next.purse + ']', to: 'who', if: () => ringOpen() });
                else out.push({ text: 'Who\'s left?', to: 'champ' });
                out.push({ text: 'What are the rules?', to: 'rules' });
              }
              out.push({ text: 'Why fight here at all?', to: 'lore' });
              out.push({ text: 'Goodbye.', end: true });
              return out;
            },
          },
          who: {
            text: () => { const n = B.ladder[st().ring.rung]; return n.line + (DV.Wallet.can(n.stake) ? '' : ' [You don\'t have the stake.]'); },
            choices: () => { const n = B.ladder[st().ring.rung]; return [{ text: 'Into the square.', end: true, if: () => DV.Wallet.can(n.stake), effect: () => setTimeout(() => me.bout(), 200) }, { text: 'Not tonight.', to: 'start' }]; },
          },
          rules: { text: B.bookie.rules, choices: [{ text: '...', to: 'start' }] },
          lore: { text: B.bookie.lore, choices: [{ text: '...', to: 'start' }] },
          champ: { text: B.bookie.champion, choices: [{ text: '...', to: 'start' }] },
        },
      });

      // ---- the tribunal's files ----
      DV.DialogueDB.add('past:' + C.clerk.id, {
        nodes: {
          start: {
            text: (c) => act3() ? C.clerk.closed : C.clerk.greet[c.firstTime ? 0 : 1],
            choices: () => {
              const out = [];
              if (!act3()) {
                if (me.caseToday()) out.push({ text: 'Give me a file.', to: 'file' });
                else out.push({ text: 'Is there another file?', to: 'none' });
              }
              out.push({ text: 'How do you catch a liar?', to: 'lore' });
              out.push({ text: 'Goodbye.', end: true });
              return out;
            },
          },
          file: {
            text: () => { const f = me.caseToday(); return f ? f.title.toUpperCase() + '\n\nON FILE: ' + f.facts + '\n\n' + f.says.map(([w, t], i) => (i + 1) + '. ' + w + ': "' + t + '"').join('\n') + '\n\nWhich statement doesn\'t fit the file?' : C.clerk.none; },
            choices: () => { const f = me.caseToday(); if (!f) return [{ text: '...', to: 'start' }]; return f.says.map(([w], i) => ({ text: w.split(',')[0] + '\'s doesn\'t fit.', to: 'verdict', effect: () => me.judge(f, i) })).concat([{ text: 'I need to think about it.', to: 'start' }]); },
          },
          verdict: { text: () => me.lastVerdict || '', choices: [{ text: '...', to: 'start' }] },
          none: { text: C.clerk.none, choices: [{ text: '...', to: 'start' }] },
          lore: { text: C.clerk.lore, choices: [{ text: '...', to: 'start' }] },
        },
      });

      // ---- the problem board ----
      DV.DialogueDB.add('past:' + Z.fellow.id, {
        nodes: {
          start: {
            text: (c) => Z.fellow.greet[c.firstTime ? 0 : 1],
            choices: () => {
              const out = [];
              if (me.puzzleToday()) out.push({ text: 'Read me today\'s problem.', to: 'puzzle' });
              else out.push({ text: 'Is there another problem?', to: 'none' });
              out.push({ text: 'What is the board for?', to: 'lore' });
              out.push({ text: 'Goodbye.', end: true });
              return out;
            },
          },
          puzzle: {
            text: () => { const q = me.puzzleToday(); return q ? q.q : Z.fellow.none; },
            choices: () => { const q = me.puzzleToday(); if (!q) return [{ text: '...', to: 'start' }]; return me.order(q).map((i) => ({ text: q.a[i] + '.', to: 'answer', effect: () => me.answer(q, i) })).concat([{ text: 'Let me think.', to: 'start' }]); },
          },
          answer: { text: () => me.lastAnswer || '', choices: [{ text: '...', to: 'start' }] },
          none: { text: Z.fellow.none, choices: [{ text: '...', to: 'start' }] },
          lore: { text: Z.fellow.lore, choices: [{ text: '...', to: 'start' }] },
        },
      });

      // the map: the ring, the clerk, the board (and the things to do from js/game/activities.js)
      DV.MapMarks.add(() => {
        const out = [];
        if (me.ring) out.push({ x: me.ring.x, z: me.ring.z, icon: '✊', label: act3() ? 'The Ring (closed)' : 'The Ring', color: '#d8a070' });
        const at = (id) => DV.CityQuests.people[id].at;
        out.push({ x: at(C.clerk.id)[0], z: at(C.clerk.id)[1], icon: '⚖', label: 'Tribunal Files', color: '#e8e4d8' });
        out.push({ x: at(Z.fellow.id)[0], z: at(Z.fellow.id)[1], icon: '∑', label: 'Problem Board', color: '#8fb0e0' });
        return out;
      });
    },

    /* ---------------- the city ---------------- */
    attach(zone, city) {
      this.zone = zone;
      this.register();
      const B = D().BOUTS;
      // the clerk and the fellow: on the nearest pavement to the Mart's and Erudite's steps
      for (const o of [D().CASES.clerk, D().PUZZLES.fellow]) {
        const q = DV.Activities && DV.Activities.snap ? DV.Activities.snap(o.at[0], o.at[1], 30) : null;
        if (q) DV.CityQuests.people[o.id].at = [q[0], q[1], 0];
      }
      // the ring: open ground near Gaines' Repairs, off the road and the pavements' walking lines
      this.ring = this.findLot(-231, 368, zone, city);
      if (this.ring) {
        const r = this.ring;
        DV.CityQuests.people[B.bookie.id].at = [r.x + 4.2, r.z - 2.2, -Math.PI / 2];
        DV.CityQuests.object('bout_ring', {
          x: r.x, z: r.z, y: 0.5, radius: 1, kind: 'action', label: '', name: 'The Ring', cond: () => false, onUse: () => {},
          mesh(M) {
            // the chalk square, two fire barrels at its corners, a crate for the book
            const ch = [0.8, 0.78, 0.72];
            M.flat(-3, -3, 3, -2.88, 0.02, ch); M.flat(-3, 2.88, 3, 3, 0.02, ch);
            M.flat(-3, -3, -2.88, 3, 0.02, ch); M.flat(2.88, -3, 3, 3, 0.02, ch);
            for (const [x, z] of [[-3.8, -3.8], [3.8, 3.8]]) { M.box(x, 0.45, z, 0.6, 0.9, 0.6, [0.28, 0.16, 0.1]); M.box(x, 0.95, z, 0.5, 0.12, 0.5, [1.4, 0.7, 0.25], { emit: true }); }
            M.box(4.2, 0.35, -3.4, 0.8, 0.7, 0.6, [0.4, 0.32, 0.22]);
          },
        });
      }
      return { update: (dt) => this.update(dt) };
    },
    findLot(x0, z0, zone, city) {
      const net = DV.CityMap.roadNet && DV.CityMap.roadNet(), kit = zone.streetKit, W = zone.streetLife && zone.streetLife.walk;
      const free = (x, z) => {
        if (net && net.onRoad(x, z, 1.5)) return false;
        if (city.walkable && !city.walkable(x, z)) return false;
        for (const [dx, dz] of [[0, 0], [-4, -4], [4, -4], [-4, 4], [4, 4], [0, 4.5], [4.5, 0], [0, -4.5], [-4.5, 0]]) {
          if (zone.colliders.blocked(x + dx, z + dz, 0.8, 'npc')) return false;
          if (kit && kit.blocked && kit.blocked(x + dx, z + dz, 0.8)) return false;
        }
        if (W) for (const e of W.edgesNear(x, z, 8)) { const E = W.edges[e], A = W.nodes[E.a], Bn = W.nodes[E.b]; const dx = Bn.x - A.x, dz = Bn.z - A.z, L2 = dx * dx + dz * dz || 1; const t = U.clamp(((x - A.x) * dx + (z - A.z) * dz) / L2, 0, 1); if (Math.hypot(A.x + dx * t - x, A.z + dz * t - z) < 5.5) return false; }
        return true;
      };
      let best = null, bd = 1e9;
      for (let r = 0; r <= 90; r += 3) for (let a = 0; a < 6.28; a += r ? 3 / r : 7) {
        const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
        if (!free(x, z)) continue;
        const d = Math.hypot(x - x0, z - z0);
        if (d < bd) { bd = d; best = { x, z }; }
        if (best) break;
      }
      if (!best) return null;
      return { x: best.x, z: best.z, x0: best.x - 3, z0: best.z - 3, x1: best.x + 3, z1: best.z + 3 };
    },

    /* ---------------- a bout ---------------- */
    bout() {
      const B = D().BOUTS, s = st().ring, n = B.ladder[s.rung], r = this.ring;
      if (!n || !r || !ringOpen() || !DV.Wallet.spend(n.stake, 'the stake')) return false;
      this.crowdUp();
      DV.UI.subtitle(B.bookie.name, n.name + '! Into the square!', 2.6);
      const me = this;
      DV.Combat.fight({
        opponent: { name: n.name, app: DV.Character.fromFaction('factionless', n.sex, 'ring:' + n.id, { age: n.age }), stats: n.stats, ai: Object.assign({}, DV.Combat.styles[n.style] || {}) },
        ring: { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 },
        start: { player: [r.x, r.z + 1.4], opponent: [r.x, r.z - 1.4] },
        title: 'THE RING', timeLimit: 150, allowYield: true,
        onEvent: (type) => { if ((type === 'knockdown' || type === 'ko') && DV.Audio) DV.Audio.play('roar', { secs: 1.4, volume: 0.5 }); if (type === 'hit' && Math.random() < 0.3) me.shout(); },
      }, (res) => me.after(n, res));
      DV.Events.emit('past:bout', { id: n.id });
      return true;
    },
    after(n, res) {
      const s = st().ring, B = D().BOUTS;
      const won = res && res.winner === 'player';
      if (won) {
        s.rung++; s.won++;
        DV.Wallet.add(n.purse, 'the purse');
        DV.Stats.addXP(25 + s.rung * 10);
        DV.Stats.practice('melee', 1);
        DV.Reputation.add('factionless', 2);
        DV.UI.subtitle(B.bookie.name, s.rung >= B.ladder.length ? 'That\'s the board. Nobody left. Teague\'s buying, and he never buys.' : 'Winner! ' + n.name + ' goes down, and the purse goes to you.', 4);
      } else {
        s.lost++;
        DV.UI.subtitle(B.bookie.name, 'That\'s the fight. Stake buys the bread. Come back when you\'ve healed.', 3.6);
      }
      // (Abnegation don't fight for money; the Dauntless rather admire it)
      const f = DV.State.data.player.faction;
      if (f === 'abnegation') DV.Reputation.add('abnegation', -2);
      if (f === 'dauntless' && won) DV.Reputation.add('dauntless', 1);
      DV.Events.emit('past:bout:done', { id: n.id, won });
      setTimeout(() => this.crowdDown(), 5000);
    },
    // the onlookers round the square (factionless, out for the evening)
    crowdUp() {
      this.crowdDown();
      const r = this.ring, A = DV.ChapterActor;
      if (!A || !r) return;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.3, x = r.x + Math.cos(a) * 4.6, z = r.z + Math.sin(a) * 4.6;
        const act = new A({ id: 'ring_crowd' + i, app: DV.Character.fromFaction('factionless', i % 2 ? 'f' : 'm', 'ringcrowd:' + i), x, z, crowd: true });
        act.face(r.x, r.z); act.action = i % 3 ? 'cheer' : 'arms_crossed';
        this.crowd.push(act);
      }
    },
    crowdDown() { for (const a of this.crowd) a.dispose(); this.crowd = []; },
    shout() {
      const a = this.crowd[Math.floor(Math.random() * this.crowd.length)];
      if (a) a.say(D().BOUTS.crowd[Math.floor(Math.random() * D().BOUTS.crowd.length)], 1.6);
    },

    /* ---------------- the files ---------------- */
    caseToday() {
      const s = st().cases, F = D().CASES.files;
      if (s.day === DV.Clock.day()) return null;
      return F.find((f) => !s.done[f.id]) || null;
    },
    judge(f, i) {
      const s = st().cases, ok = i === f.liar;
      s.day = DV.Clock.day(); s.done[f.id] = ok ? 'right' : 'wrong';
      if (ok) { s.right++; DV.Reputation.add('candor', 3); DV.Wallet.add(6, 'the tribunal\'s fee'); DV.Stats.practice('logic', 1); DV.Stats.addXP(20); }
      else { s.wrong++; DV.Stats.addXP(5); }
      this.lastVerdict = (ok ? 'Right. ' : 'No. [Iris turns the file round so you can see it.] ') + f.why + (ok ? ' Six scrip, and the tribunal\'s thanks, which are worth less.' : ' Read it again tomorrow. Everybody gets one wrong.');
      DV.Events.emit('past:case', { id: f.id, ok });
    },

    /* ---------------- the board ---------------- */
    puzzleToday() {
      const s = st().board, L = D().PUZZLES.list;
      if (s.day === DV.Clock.day()) return null;
      return L.find((q) => !s.done[q.id]) || null;
    },
    // the answers in an order of their own for each problem (the right one isn't always first)
    order(q) { const r = U.rng('board:' + q.id), idx = q.a.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; },
    answer(q, i) {
      const s = st().board, ok = i === q.right;
      s.day = DV.Clock.day(); s.done[q.id] = ok ? 'right' : 'wrong';
      if (ok) { s.right++; DV.Reputation.add('erudite', 2); DV.Wallet.add(5, 'the problem board'); DV.Stats.practice('logic', 1); DV.Stats.addXP(15); }
      else { s.wrong++; DV.Stats.addXP(3); }
      this.lastAnswer = (ok ? 'Yes! [He writes your initials on the board, very small.] ' : 'Ah — not quite. [He looks genuinely sorry.] ') + q.why;
      DV.Events.emit('past:puzzle', { id: q.id, ok });
    },

    /* ---------------- the Codex page's lines ---------------- */
    lines() {
      const p = st(), B = D().BOUTS;
      return '\n\nTHE RING — by Gaines\' Repairs, evenings: ' + p.ring.won + ' won, ' + p.ring.lost + ' lost' + (p.ring.rung >= B.ladder.length ? '; the whole board beaten' : p.ring.rung ? '; next on the board: ' + B.ladder[p.ring.rung].name : '') + (act3() ? ' (closed since the sweeps)' : '') + '.' +
        '\n\nTRIBUNAL FILES — Iris Achterberg on the Mart\'s steps: ' + p.cases.right + ' right, ' + p.cases.wrong + ' wrong.' +
        '\n\nTHE PROBLEM BOARD — Erudite\'s steps: ' + p.board.right + ' solved, ' + p.board.wrong + ' missed.';
    },

    update(dt) {
      if (!this.crowd.length) return;
      const z = this.zone, cam = DV.Game.camera;
      for (const a of this.crowd) a.update(dt, z, cam);
    },
    reset() { this.crowdDown(); },
  };

  DV.Pastimes = P;
  DV.Events.on('zone:activated', () => { if (P.zone && DV.World.current !== P.zone) P.reset(); });
})();
