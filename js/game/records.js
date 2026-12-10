/* ==========================================================================
   DIVERGENT — records: the achievements, and the numbers behind them.
   Everything here counts what the rest of the game already says happened
   (its events): runs and relics, thieves and bouts, files and problems, the
   papers you read and the people you asked, the doors after nine. Plus how
   far you've walked. The Tab menu's RECORDS page shows the lot.
     DV.Records.count(k[, n])   add to a tally
     DV.Records.get(k)          a tally
     DV.Records.list()          [{ id, name, text, got, day, hidden }]
   Saved in DV.State.data.world.records.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const st = () => {
    const w = DV.State.data.world || (DV.State.data.world = {});
    const r = w.records || (w.records = {});
    r.c = r.c || {}; r.ach = r.ach || {};
    return r;
  };
  const acts = () => (DV.State.data.world && DV.State.data.world.acts) || {};
  const past = () => (DV.State.data.world && DV.State.data.world.pastimes) || {};
  const n = (k) => st().c[k] || 0;

  // the achievements: each a test on the tallies and the saved state (hidden: not shown until got)
  const ACH = [
    { id: 'walk1', name: 'Out of the House', text: 'Walk a kilometre of the city.', test: () => n('metres') >= 1000 },
    { id: 'walk10', name: 'Shoe Leather', text: 'Walk ten kilometres.', test: () => n('metres') >= 10000 },
    { id: 'run1', name: 'Ribbon Runner', text: 'Finish a street run.', test: () => Object.keys(acts().runs || {}).length >= 1 },
    { id: 'gold', name: 'Gold Standard', text: 'Take gold on a street run.', test: () => Object.values(acts().runs || {}).some((r) => r.medal === 'gold') },
    { id: 'runs4', name: 'Every Line', text: 'Finish all four street runs.', test: () => Object.keys(acts().runs || {}).length >= 4 },
    { id: 'relic1', name: 'Magpie', text: 'Pick up a relic of the old city.', test: () => Object.keys(acts().relics || {}).length >= 1 },
    { id: 'relic10', name: 'The City\'s Attic', text: 'Find ten relics.', test: () => Object.keys(acts().relics || {}).length >= 10 },
    { id: 'relic20', name: 'Everything Kept', text: 'Find all twenty relics.', test: () => Object.keys(acts().relics || {}).length >= 20 },
    { id: 'ned', name: 'Bought, Not Sold', text: 'Sell Ned Calder a relic.', test: () => Object.keys(acts().sold || {}).length >= 1 },
    { id: 'thief', name: 'Stop, Thief!', text: 'Catch a bag-snatcher.', test: () => ((acts().snatch || {}).caught || 0) >= 1 },
    { id: 'return', name: 'Honest Hands', text: 'Give a stolen bag back to its owner.', test: () => ((acts().snatch || {}).returned || 0) >= 1 },
    { id: 'mercy', name: 'You Eat Every Day', text: 'Let a hungry thief keep what he took.', test: () => ((acts().snatch || {}).let || 0) >= 1 },
    { id: 'ring1', name: 'Into the Square', text: 'Win a bout in the Ring.', test: () => ((past().ring || {}).won || 0) >= 1 },
    { id: 'ring5', name: 'Off the Board', text: 'Beat every fighter on Moss Okafor\'s board.', test: () => ((past().ring || {}).rung || 0) >= 5 },
    { id: 'file1', name: 'The Sentence That Disagrees', text: 'Find the lie in a tribunal file.', test: () => ((past().cases || {}).right || 0) >= 1 },
    { id: 'file5', name: 'Clerk\'s Favourite', text: 'Get five tribunal files right.', test: () => ((past().cases || {}).right || 0) >= 5 },
    { id: 'board1', name: 'A Pencil and Five Scrip', text: 'Solve a problem on Erudite\'s board.', test: () => ((past().board || {}).right || 0) >= 1 },
    { id: 'papers', name: 'Read All About It', text: 'Read five newspapers.', test: () => n('papers') >= 5 },
    { id: 'talk', name: 'Small Talk', text: 'Ask the people in the street about twenty things.', test: () => n('topics') >= 20 },
    { id: 'help', name: 'A Good Neighbour', text: 'Help three people in the street (a crate carried, bread given).', test: () => n('helped') >= 3 },
    { id: 'rich', name: 'Savings', text: 'Have two hundred scrip at once.', test: () => DV.Wallet && DV.Wallet.get() >= 200 },
    { id: 'storm', name: 'Count the Seconds', text: 'See lightning over the city.', test: () => n('lightning') >= 1 },
    { id: 'doors', name: 'Three Doors', text: 'Leave Hester Quaile\'s three things on three steps.', hidden: true, test: () => ((acts().night || {}).n || 0) >= 1 },
    { id: 'masts', name: 'Lights Out', text: 'Cut the feed on three of the Office\'s drone masts.', hidden: true, test: () => n('masts') >= 3 },
  ];

  const R = {
    ACH,
    count(k, d) { const c = st().c; c[k] = (c[k] || 0) + (d === undefined ? 1 : d); this.check(); },
    get(k) { return n(k); },
    // anything newly got: said once
    check() {
      if (!DV.State || !DV.State.data) return;
      const a = st().ach;
      for (const x of ACH) {
        if (a[x.id] !== undefined) continue;
        let ok = false; try { ok = !!x.test(); } catch (e) { ok = false; }
        if (!ok) continue;
        a[x.id] = DV.Clock ? DV.Clock.day() : 1;
        DV.UI.notify('Achievement: ' + x.name + ' — ' + x.text, 'quest');
        if (DV.Audio) DV.Audio.play('quest', { volume: 0.6 });
        DV.Events.emit('records:got', { id: x.id });
      }
    },
    list() { const a = st().ach; return ACH.map((x) => ({ id: x.id, name: x.name, text: x.text, hidden: !!x.hidden, got: a[x.id] !== undefined, day: a[x.id] })); },
    // the numbers on the page
    numbers() {
      const A = acts(), Pt = past(), c = st().c;
      const runs = A.runs || {}, R4 = DV.ActivityData ? DV.ActivityData.RUNS : [];
      const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
      return [
        ['Days in the city', DV.Clock ? DV.Clock.day() : 1],
        ['Distance walked', ((c.metres || 0) / 1000).toFixed(1) + ' km'],
        ['Scrip earned', c.earned || 0],
        ...R4.map((r) => ['Best: ' + r.title, runs[r.id] ? fmt(runs[r.id].best) + (runs[r.id].medal ? ' (' + runs[r.id].medal + ')' : '') : '—']),
        ['Relics found', Object.keys(A.relics || {}).length + ' of 20'],
        ['Thieves caught', (A.snatch || {}).caught || 0],
        ['Bouts in the Ring', ((Pt.ring || {}).won || 0) + ' won, ' + ((Pt.ring || {}).lost || 0) + ' lost'],
        ['Tribunal files', ((Pt.cases || {}).right || 0) + ' right, ' + ((Pt.cases || {}).wrong || 0) + ' wrong'],
        ['Problems solved', (Pt.board || {}).right || 0],
        ['Papers read', c.papers || 0],
        ['Questions asked in the street', c.topics || 0],
        ['People helped', c.helped || 0],
      ];
    },
    // how far you've walked: counted from your position, a frame at a time (not teleports)
    walk() {
      const P = DV.Player, G = DV.Game;
      if (!P || !G || G.state !== 'playing') { this.last = null; return; }
      if (this.last) {
        const d = Math.hypot(P.x - this.last[0], P.z - this.last[1]);
        if (d > 0.01 && d < 3) { this.acc = (this.acc || 0) + d; if (this.acc > 10) { st().c.metres = (st().c.metres || 0) + this.acc; this.acc = 0; this.check(); } }
      }
      this.last = [P.x, P.z];
    },
  };
  DV.Records = R;

  // what the rest of the game says happened
  const E = DV.Events;
  E.on('news:read', () => R.count('papers'));
  E.on('topics:asked', () => R.count('topics'));
  E.on('lives:helped', () => R.count('helped'));
  E.on('lives:fed', () => R.count('helped'));
  E.on('weather:lightning', () => { const z = DV.World && DV.World.current; if (z && z.def && z.def.timeOfDay) R.count('lightning'); });
  E.on('acts:mast', () => R.count('masts'));
  E.on('wallet:changed', (o) => { if (o && o.d > 0) st().c.earned = (st().c.earned || 0) + o.d; R.check(); });
  for (const ev of ['acts:run', 'acts:relic', 'acts:snatch', 'past:bout:done', 'past:case', 'past:puzzle', 'quest:changed']) E.on(ev, () => R.check());
})();
