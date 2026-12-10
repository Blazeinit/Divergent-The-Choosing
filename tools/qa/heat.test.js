// Heat and money (js/game/heat.js): a crime the Office sees puts it on you (a star, a patrol after you at a
// run), one it doesn't only adds to the notice; out of their sight long enough and they lose you; caught,
// the station and a fine; walking off from a stop can start it. Allowance day every third morning (none for
// Abnegation's members); shop prices follow your name with the shop's faction, and a bad enough name gets
// no sale. Screenshot: heat_chase.
const L = require('./lib.js');
L.run('heat and money: the Order after you, fines, allowances, prices', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.State.data.player.scrip = 100; DV.Clock.skipTo(14 * 60); QA.tp(98, 352, 0); QA.step(2); });

  // seen: a patrol right there
  const seen = await ev(() => {
    const o = DV.Order.active(), P = DV.Player;
    if (!o.squads.length) o.spawnSquad(P.x, P.z);
    const sq = o.squads[0]; sq.lead.x = P.x + 6; sq.lead.z = P.z + 2;
    for (const m of sq.members) { m.x = P.x + 7; m.z = P.z + 2; }
    const ok = DV.Heat.crime('knock');
    QA.step(0.2);
    const hud = !document.querySelector('#hud-vitals .heatwrap').classList.contains('hidden');
    return { ok, level: DV.Heat.level, chase: o.squads.some((q) => q.mode === 'chase'), hud, stars: document.querySelector('#hud-vitals .heat').textContent };
  });
  T.ok(seen.ok && seen.level === 1 && seen.chase && seen.hud, 'a crime in front of a patrol: wanted (' + seen.stars + '), and they come after you at a run');
  await L.shot(p, 'heat_chase');

  // lost them: far off and out of sight long enough
  const lost = await ev(() => {
    const P = DV.Player, o = DV.Order.active();
    P.place(P.x + 220, P.z + 10, 0);
    for (const sq of o.squads) if (sq.mode === 'chase') { sq.lead.x = P.x - 160; sq.lead.z = P.z; }
    o.drones.length = 0;
    for (let i = 0; i < 120 && DV.Heat.level; i++) QA.step(0.1);
    return { level: DV.Heat.level, chasing: o.squads.filter((q) => q.mode === 'chase').length };
  });
  T.ok(lost.level === 0 && lost.chasing === 0, 'out of their sight long enough: they lose you, and go back to their beat');

  // caught: the station and a fine
  const caught = await ev(() => new Promise((res) => {
    const P = DV.Player, o = DV.Order.active(), w0 = DV.Wallet.get(), d0 = (DV.State.data.world.order || {}).detained || 0;
    if (!o.squads.length) o.spawnSquad(P.x, P.z);
    const sq = o.squads[0]; sq.lead.x = P.x + 4; sq.lead.z = P.z;
    DV.Heat.crime('theft');
    sq.mode = 'chase'; sq.lead.x = P.x + 0.8; sq.lead.z = P.z;
    QA.step(0.1);
    setTimeout(() => res({ fined: w0 - DV.Wallet.get(), detained: ((DV.State.data.world.order || {}).detained || 0) - d0, level: DV.Heat.level }), 2600);
  }));
  T.ok(caught.detained === 1 && caught.fined >= 10 && caught.level === 0, 'caught: two hours at the station and a fine (' + caught.fined + ' scrip)');

  // unseen: no one about, only the notice
  const unseen = await ev(() => {
    const o = DV.Order.active(), n0 = DV.Order.notice();
    const keep = o.squads; o.squads = []; const dr = o.drones.splice(0);
    const ok = DV.Heat.crime('theft');
    const r = { ok, level: DV.Heat.level, notice: DV.Order.notice() - n0 };
    o.squads = keep; o.drones.push(...dr);
    return r;
  });
  T.ok(!unseen.ok && unseen.level === 0 && unseen.notice > 0, 'the same with nobody of theirs about: no chase, only the Office\'s notice (+' + unseen.notice + ')');

  // the allowance
  const pay = await ev(() => {
    const S = DV.State.data, out = {};
    S.player.faction = 'erudite'; S.world.allowanceDay = -1;
    const d = DV.Clock.day(), ahead = (3 - (d % 3)) % 3 || 3;
    DV.Clock.skip(ahead * 1440 + 8 * 60 - DV.Clock.minutes());
    const w0 = DV.Wallet.get(); DV.Economy.tick(); out.erudite = DV.Wallet.get() - w0; out.day = DV.Clock.day();
    const w1 = DV.Wallet.get(); DV.Economy.tick(); out.twice = DV.Wallet.get() - w1;
    S.player.faction = 'abnegation'; S.world.allowanceDay = -1;
    const w2 = DV.Wallet.get(); DV.Economy.tick(); out.abnegation = DV.Wallet.get() - w2;
    return out;
  });
  T.ok(pay.erudite === 20 && pay.twice === 0 && pay.abnegation === 0 && pay.day % 3 === 0, 'allowance day (Day ' + pay.day + '): Erudite\'s twenty scrip, once; Abnegation\'s members take none');

  // prices and refusal
  const shop = await ev(() => {
    const S = DV.Shops.STORES.find((s) => s.faction === 'erudite') || DV.Shops.STORES[0], f = S.faction;
    const id = S.stock ? Object.keys(S.stock)[0] : null;
    const it = id || (DV.Shops.state(S) && Object.keys(DV.Shops.state(S).stock)[0]);
    const set = (v) => { DV.State.data.reputation = DV.State.data.reputation || {}; DV.Reputation.add(f, v - DV.Reputation.get(f), true); };
    set(0); const base = DV.Shops.price(S, it);
    set(70); const good = DV.Shops.price(S, it);
    set(-40); const bad = DV.Shops.price(S, it);
    set(-80); const no = DV.Economy.refuse(S);
    set(0);
    return { f, it, base, good, bad, no };
  });
  T.ok(shop.good < shop.base && shop.bad > shop.base && /won't serve/.test(shop.no), 'prices follow your name with ' + shop.f + ' (' + shop.good + ' / ' + shop.base + ' / ' + shop.bad + ' scrip), and a bad enough name gets no sale');
  T.noErrors(errs);
});
