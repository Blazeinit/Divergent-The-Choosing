// Pastimes (js/game/pastimes.js): the ring found on open ground by Gaines' Repairs (off the road and the
// walking lines), a bout from Moss Okafor's board (the stake taken, a crowd round the square, the purse
// paid, the next name up), closed from Act III; Iris Achterberg's tribunal files (a case a day: the right
// statement pays, one a day); Ansel Brightwater's problem board; the world map's marks for all of it.
const L = require('./lib.js');
L.run('pastimes: the ring, the tribunal\'s files, the problem board, the map', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.State.data.player.scrip = 100; DV.Clock.skipTo(20 * 60); QA.step(0.5); });

  const ring = await ev(() => { const r = DV.Pastimes.ring, net = DV.CityMap.roadNet(); return r && { x: r.x, z: r.z, road: net.onRoad(r.x, r.z, 0), d: Math.hypot(r.x + 231, r.z - 368) }; });
  T.ok(ring && !ring.road && ring.d < 90, 'the ring is on open ground near Gaines\' Repairs (' + (ring ? ring.d.toFixed(0) + ' m off' : 'none') + ')');

  // ---- a bout ----
  await ev(() => {
    const P = DV.Pastimes, r = P.ring, w0 = DV.Wallet.get();
    DV.Player.place(r.x + 3, r.z - 2, 0); QA.step(0.3);
    DV.Dialogue.startScene('past:moss_okafor', { speaker: 'Moss Okafor', faction: 'factionless' });
    const a = QA.pick('Put me in'), b = QA.pick('Into the square');
    window.__bout = { a, b, w0 };
    return null;
  });
  // (the bout starts a moment after the conversation closes, on a real-time timer: wait for it rather than a
  // fixed time, which slow software-rendered frames can outrun)
  await p.waitForFunction(() => DV.Activity.current && DV.Activity.current.id === 'fight', null, { timeout: 8000 }).catch(() => {});
  const bout = await ev(() => {
    const P = DV.Pastimes, { a, b, w0 } = window.__bout;
    QA.step(0.3);
    const fight = !!(DV.Activity.current && DV.Activity.current.id === 'fight'), staked = w0 - DV.Wallet.get(), crowd = P.crowd.length;
    if (fight) { B.wait(() => DV.Activity.current.state === 'fight', 10); DV.Activity.current.finishFight('player', 'ko'); }
    B.wait(() => !DV.Activity.current, 15);
    QA.step(0.5);
    return { a, b, fight, staked, crowd, rung: DV.State.data.world.pastimes.ring.rung, paid: DV.Wallet.get() - w0 };
  });
  T.ok(/^ok/.test(bout.a) && bout.fight && bout.staked === 4 && bout.crowd >= 5, 'Moss puts you in against Pip: the stake taken, a crowd round the square, the fight on', bout);
  T.ok(bout.rung === 1 && bout.paid === 10 - 4, 'won: the purse paid (net +' + bout.paid + ' scrip) and the next name on the board');

  // ---- the files ----
  const files = await ev(() => {
    DV.Clock.skipTo(DV.Clock.day() * 1440 + 11 * 60 > 0 ? 11 * 60 : 11 * 60); QA.step(0.3);
    const F = DV.PastimeData.CASES.files[0], w0 = DV.Wallet.get();
    DV.Dialogue.startScene('past:iris_achterberg', { speaker: 'Iris Achterberg', faction: 'candor' });
    const a = QA.pick('Give me a file');
    const text = DV.Dialogue.active && DV.Dialogue.active.view.text;
    const b = QA.pick(F.says[F.liar][0].split(',')[0]);
    const verdict = DV.Dialogue.active && DV.Dialogue.active.view.text;
    DV.Dialogue.end();
    DV.Dialogue.startScene('past:iris_achterberg', { speaker: 'Iris Achterberg', faction: 'candor' });
    const again = DV.Dialogue.active.view.choices.map((c) => c.label).join(' | ');
    DV.Dialogue.end();
    return { a, b, facts: /ON FILE/.test(text || ''), right: /^Right/.test(verdict || ''), paid: DV.Wallet.get() - w0, again };
  });
  T.ok(/^ok/.test(files.a) && files.facts && /^ok/.test(files.b) && files.right && files.paid === 6, 'a tribunal file: the facts and three statements; the one that doesn\'t fit, picked, pays');
  T.ok(/another file/.test(files.again), 'and one a day');

  // ---- the board ----
  const board = await ev(() => {
    const Q = DV.PastimeData.PUZZLES.list[0], w0 = DV.Wallet.get();
    DV.Dialogue.startScene('past:ansel_brightwater', { speaker: 'Ansel Brightwater', faction: 'erudite' });
    QA.pick('today');
    const b = QA.pick(Q.a[Q.right]);
    const said = DV.Dialogue.active && DV.Dialogue.active.view.text;
    DV.Dialogue.end();
    return { b, yes: /^Yes/.test(said || ''), paid: DV.Wallet.get() - w0 };
  });
  T.ok(/^ok/.test(board.b) && board.yes && board.paid === 5, 'the problem board: the right answer, five scrip and your initials');

  // ---- Act III: the ring and the tribunal close ----
  const closed = await ev(() => {
    DV.State.setFlag('acts_act3');
    DV.Dialogue.startScene('past:moss_okafor', { speaker: 'Moss Okafor', faction: 'factionless' });
    const r = DV.Dialogue.active.view.choices.some((c) => /Put me in/.test(c.label)); DV.Dialogue.end();
    DV.Dialogue.startScene('past:iris_achterberg', { speaker: 'Iris Achterberg', faction: 'candor' });
    const c = DV.Dialogue.active.view.choices.some((c) => /file/.test(c.label)); DV.Dialogue.end();
    return { r, c };
  });
  T.ok(!closed.r && !closed.c, 'from Act III: no fights on the lot, no files from the tribunal');

  // ---- the map ----
  const marks = await ev(() => DV.MapMarks.list().map((m) => m.label));
  T.ok(marks.some((l) => /Ring/.test(l)) && marks.some((l) => /Tribunal/.test(l)) && marks.some((l) => /Problem Board/.test(l)) && marks.some((l) => /Grey Mile|Hub Loop/.test(l)) && marks.some((l) => /Ned Calder/.test(l)), 'the world map marks the ring, the files, the board, the runs and Ned (' + marks.length + ' marks)');
  const page = await ev(() => DV.Codex.entries().find((e) => e.id === 'acts_journal').text);
  T.ok(/THE RING/.test(page) && /TRIBUNAL FILES/.test(page) && /PROBLEM BOARD/.test(page), 'and the Codex page counts them');
  T.noErrors(errs);
});
