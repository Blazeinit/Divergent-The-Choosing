// Things to do in the city (js/game/activities.js): the street runs placed and run to a medal; relics
// glinting on the pavements, picked up into the Codex and sold to Ned Calder; the snatch (a thief runs,
// you catch him, the bag goes back to its owner); and the night work locked until Act III — Hester has
// nothing for you and a mast is just a mast — then open: three doors after nine, and a mast's feed cut.
const L = require('./lib.js');
L.run('things to do in the city: runs, relics, the snatch, the night work', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(10 * 60); QA.step(0.5); });

  const placed = await ev(() => {
    const A = DV.Activities, CQ = DV.CityQuests;
    return { courses: Object.keys(A.courses || {}), relics: (A.relicSpots || []).length, masts: Object.keys(A.mastSpots || {}).length, ned: CQ.people.ned_calder && CQ.people.ned_calder.at, hester: CQ.people.hester_quaile && CQ.people.hester_quaile.at, free: CQ.free() };
  });
  T.ok(placed.free, 'the city is yours (after results day)');
  T.ok(placed.courses.length >= 3, 'street runs laid on the pavements: ' + placed.courses.join(', '));
  T.ok(placed.relics >= 16, placed.relics + ' relics of the old city on the pavements');
  T.ok(placed.masts === 5 && placed.ned && placed.hester, 'five drone masts; Ned Calder and Hester Quaile have their places');

  // ---- a run: start at the post, touch every ribbon, a medal ----
  const run = await ev(() => {
    const A = DV.Activities, id = Object.keys(A.courses)[0], c = A.courses[id];
    const r0 = B.use('cq:run_' + id);
    QA.step(3.4); // (the count)
    const started = !!A.run && A.run.t >= 0;
    for (let k = 1; k < c.pts.length; k++) { DV.Player.place(c.pts[k][0], c.pts[k][1], 0); QA.step(0.3); }
    const b = DV.State.data.world.acts.runs[id];
    return { id, r0, started, over: !A.run, best: b && b.best, medal: b && b.medal, gold: c.medals.gold };
  });
  T.ok(/used/.test(run.r0) && run.started, 'the chalk arrow starts a run, after a count of three (' + run.id + ')');
  T.ok(run.over && run.medal === 'gold', 'every ribbon touched: done in ' + (run.best && run.best.toFixed(1)) + ' s, ' + run.medal + ' (gold under ' + run.gold.toFixed(0) + ' s)');

  // ---- a relic: picked up, in the Codex, sold to Ned ----
  const relic = await ev(() => {
    const A = DV.Activities, s = A.relicSpots[0];
    DV.Player.place(s.x + 1, s.z, 0); QA.step(0.5);
    const shown = DV.World.current.cityStories.meshes.find((m) => m.o.id === 'relic_' + s.id).m.visible && !!(A.glintSp && A.glintSp.visible && Math.hypot(A.glintSp.position.x - s.x, A.glintSp.position.z - s.z) < 0.1);
    const r = B.use('cq:relic_' + s.id);
    const codex = DV.Codex.entries().some((e) => e.id === 'relic_' + s.id);
    const before = DV.Wallet.get(); const sold = A.sell();
    return { id: s.id, shown, r, codex, paid: DV.Wallet.get() - before, sold, again: B.use('cq:relic_' + s.id) };
  });
  T.ok(relic.shown, 'a relic glints when you are near it (a glint over it that comes and goes)');
  T.ok(/used/.test(relic.r) && relic.codex, 'picked up, and its note is in the Codex (' + relic.id + ')');
  T.ok(relic.paid > 0 && /not now/.test(relic.again), 'Ned Calder pays ' + relic.paid + ' scrip for it; it is gone from the pavement');

  // ---- the snatch ----
  const sn = await ev(() => {
    const A = DV.Activities;
    const started = A.snatch(true);
    if (!started) return { started };
    QA.step(1.5);
    const th = A.sn.thief, ran = Math.hypot(th.x - A.sn.victim.x, th.z - A.sn.victim.z);
    DV.Player.place(th.x + 0.3, th.z, 0); QA.step(0.05);
    const caught = A.sn.phase;
    const r = B.use('acts_thief');
    const pick = QA.pick('Give me the bag');
    QA.step(0.5);
    const rep0 = DV.Reputation.get ? DV.Reputation.get(A.sn.vf) : 0, vf = A.sn.vf;
    const back = B.use('acts_victim');
    return { started, ran, caught, r, pick, back, returned: DV.State.data.world.acts.snatch.returned, rep: (DV.Reputation.get ? DV.Reputation.get(vf) : 0) - rep0 };
  });
  T.ok(sn.started && sn.ran > 3, 'a bag is snatched and the thief runs (' + (sn.ran || 0).toFixed(1) + ' m in a second and a half)', sn);
  T.ok(sn.caught === 'caught' && /used/.test(sn.r) && /^ok/.test(sn.pick), 'caught: you take the bag from him', sn);
  T.ok(/used/.test(sn.back) && sn.returned === 1, 'and give it back to its owner (+' + sn.rep + ' standing)');

  // ---- the night work: locked before Act III ----
  const before = await ev(() => {
    const A = DV.Activities; DV.Clock.skipTo(22 * 60); QA.step(0.3);
    const mast = Object.keys(A.mastSpots)[0];
    DV.Dialogue.startScene('acts:hester', { speaker: 'Hester Quaile', faction: 'abnegation' });
    const v = DV.Dialogue.active.view, text = v.text, offers = v.choices.some((c) => /carried/.test(c.label));
    DV.Dialogue.end();
    return { act3: A.act3(), mastUse: B.use('cq:mast_' + mast), text, offers };
  });
  T.ok(!before.act3 && /not now/.test(before.mastUse) && !before.offers, 'before Act III: a mast is just a mast, and Hester has nothing for you to carry ("' + before.text.slice(0, 50) + '…")');

  // ---- and from Act III (the sweeps) ----
  const after = await ev(() => {
    const A = DV.Activities; DV.State.setFlag('acts_act3');
    DV.Dialogue.startScene('acts:hester', { speaker: 'Hester Quaile', faction: 'abnegation' });
    const a = QA.pick('carried'), b = QA.pick('Give them');
    DV.Dialogue.end();
    const q = DV.Quests.state('night_doors');
    const uses = [];
    for (let k = 0; k < 3; k++) uses.push(B.use('acts_night_drop'));
    const done = DV.State.data.world.acts.night.cur && DV.State.data.world.acts.night.cur.done;
    DV.Dialogue.startScene('acts:hester', { speaker: 'Hester Quaile', faction: 'abnegation' });
    const c = QA.pick('All three');
    DV.Dialogue.end();
    const mast = Object.keys(A.mastSpots)[0];
    const m = B.use('cq:mast_' + mast), m2 = B.use('cq:mast_' + mast);
    return { a, b, q, uses, done, c, n: DV.State.data.world.acts.night.n, m, m2, journal: DV.Codex.entries().find((e) => e.id === 'acts_journal').text };
  });
  T.ok(/^ok/.test(after.a) && /^ok/.test(after.b) && after.q !== 'not_started' && after.q !== 'complete', 'from Act III Hester gives you three things to leave on three steps', [after.a, after.b, after.q]);
  T.ok(after.uses.every((u) => /used/.test(u)) && after.done && /^ok/.test(after.c) && after.n === 1, 'three doors after nine, and back to her: done');
  T.ok(/used/.test(after.m) && /not now/.test(after.m2), 'a mast\'s feed cut (once a night)');
  T.ok(/Hester Quaile/.test(after.journal) && /STREET RUNS/.test(after.journal), 'the Codex keeps a page of it all');
  T.noErrors(errs);
});
