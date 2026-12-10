// Night markets (js/game/markets.js): each found on open ground near its spot (off the roads, clear of the
// walking lines); built only when open and near (one mesh, string lights, steam, vendors and a crowd);
// the customers move from stall to stall; food bought at a food stall costs scrip and gives stamina;
// the legal markets shut at the curfew and from Act III; the Under-Lamp opens after the curfew; the map.
const L = require('./lib.js');
L.run('markets: placement, hours, building, the crowd, buying food, Act III, the map', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.State.data.player.scrip = 50; DV.Clock.skipTo(19 * 60); QA.step(0.5); });

  const placed = await ev(() => {
    const net = DV.CityMap.roadNet();
    return DV.Markets.list.map((m) => ({ id: m.def.id, d: Math.hypot(m.x - m.def.near[0], m.z - m.def.near[1]), road: m.stalls.concat(m.trucks).some((s) => net.onRoad(s.x, s.z, 0.5)), n: m.stalls.length, trucks: m.trucks.length, mats: m.mats.length, tables: m.tables.length, bits: m.bits.length }));
  });
  T.ok(placed.length === 3 && placed.every((m) => m.d < 135 && !m.road && m.n >= 8), 'three markets placed on open ground near their spots', placed);
  T.ok(placed.every((m) => m.trucks >= 1 && m.mats >= 4 && m.bits >= 4) && placed.some((m) => m.tables >= 2), 'round them: food trucks, sellers on blankets, tables, clutter', placed);

  // ---- the Twilight Market at seven in the evening ----
  const tw = await ev(() => {
    const m = DV.Markets.list.find((x) => x.def.id === 'twilight');
    DV.Player.place(m.x, m.z + (m.along ? 0 : 0), 0); QA.step(0.5);
    const v = m.people.filter((a) => a.vendor), c = m.people.filter((a) => !a.vendor && !a.seller && !a.diner && !a.inLine);
    const s = m.stalls[0], solid = DV.World.current.colliders.blocked(s.x, s.z, 0.3, 'player') && !DV.World.current.colliders.blocked(s.fx, s.fz, 0.3, 'player');
    return { solid, open: DV.Markets.open(m), built: m.built, mesh: !!(m.mesh && m.mesh.visible), lights: m.lights && m.lights.geometry.attributes.position.count, vendors: v.length, crowd: c.length, cooking: v.filter((a) => a.action === 'cut').length, stalls: m.stalls.length + m.trucks.length, sellers: m.people.filter((a) => a.seller).length, diners: m.people.filter((a) => a.diner).length, queue: m.people.filter((a) => a.inLine).length, vans: m.vans.length };
  });
  T.ok(tw.solid, 'the counters are solid, the aisle is clear', tw);
  T.ok(tw.open && tw.built && tw.mesh && tw.lights > 30, 'at 7pm the Twilight Market is open and built: stalls, string lights', tw);
  T.ok(tw.vendors === tw.stalls && tw.crowd >= 12 && tw.cooking >= 6, 'vendors at their stalls and in the trucks (cooking) and a crowd', tw);
  T.ok(tw.sellers >= 4 && tw.queue >= 2 && tw.vans >= 1, 'sellers sitting on their blankets, a queue at a truck\'s hatch', tw);

  // the steam rises; the crowd moves stall to stall
  const moving = await ev(() => {
    const m = DV.Markets.list.find((x) => x.def.id === 'twilight');
    const y0 = Array.from(m.steam.geometry.attributes.position.array.slice(0, 30));
    const c = m.people.filter((a) => !a.vendor && !a.seller && !a.diner), p0 = c.map((a) => [a.x, a.z]);
    // (nobody walks through a counter: every leg of every walk stays off the rows of stalls)
    let through = 0;
    for (const a of c) { const w0 = a.walk.bind(a); a.walk = (pts, sp, then) => { let [pa, po] = DV.Markets.local(m, a.x, a.z); for (const p of pts) { const [qa, qo] = DV.Markets.local(m, p[0], p[1]); for (let t = 0; t <= 1; t += 0.05) { const la = pa + (qa - pa) * t, lo = po + (qo - po) * t; if (Math.abs(la) < m.w / 2 - 0.5 && Math.abs(lo) > 1.95 && Math.abs(lo) < 3.7) through++; } pa = qa; po = qo; } return w0(pts, sp, then); }; }
    QA.step(0.5);
    const y1 = Array.from(m.steam.geometry.attributes.position.array.slice(0, 30));
    for (let i = 0; i < 40; i++) QA.step(0.5);
    const moved = c.filter((a, i) => Math.hypot(a.x - p0[i][0], a.z - p0[i][1]) > 1).length;
    const inside = c.every((a) => Math.hypot(a.x - m.x, a.z - m.z) < m.w / 2 + 12);
    return { steam: y0.some((v, i) => Math.abs(v - y1[i]) > 0.01), moved, inside, n: c.length, through };
  });
  T.ok(moving.steam, 'steam rises off the griddles');
  T.ok(moving.through === 0, 'customers go round the ends of the stalls, never through a counter', moving);
  T.ok(moving.moved >= 3 && moving.inside, 'customers walk from stall to stall and stay in the market (' + moving.moved + '/' + moving.n + ' moved)', moving);

  // ---- buying food ----
  const buy = await ev(() => {
    const m = DV.Markets.list.find((x) => x.def.id === 'twilight'), s = m.stalls.find((x) => x.food);
    DV.Player.place(s.fx, s.fz, 0); DV.Player.stamina = 20; QA.step(0.2);
    const it = DV.World.current.interactables.find((i) => i.id === 'market_food');
    const label = it.cond() ? it.label : '', w0 = DV.Wallet.get();
    it.onUse();
    return { label, paid: w0 - DV.Wallet.get(), price: s.info.dish[1], stamina: DV.Player.stamina, meals: DV.State.data.world.marketMeals };
  });
  const truck = await ev(() => {
    const m = DV.Markets.list.find((x) => x.def.id === 'twilight'), t = m.trucks[0];
    DV.Player.place(t.fx, t.fz, 0); QA.step(0.2);
    const it = DV.World.current.interactables.find((i) => i.id === 'market_food'), w0 = DV.Wallet.get();
    const label = it.cond() ? it.label : ''; it.onUse();
    return { label, name: it.name, paid: w0 - DV.Wallet.get(), price: t.info.dish[1], solid: DV.World.current.colliders.blocked(t.x, t.z, 0.3, 'player') };
  });
  T.ok(/^Buy /.test(truck.label) && truck.paid === truck.price && truck.solid, 'at a truck\'s hatch: "' + truck.label + '" from ' + truck.name + ' (and the van is solid)', truck);
  T.ok(/^Buy /.test(buy.label) && buy.paid === buy.price && buy.stamina > 20 && buy.meals === 1, 'at a food stall: "' + buy.label + '": paid, eaten, stamina back', buy);

  // ---- the hours ----
  const hours = await ev(() => {
    const M = DV.Markets, tw = M.list.find((x) => x.def.id === 'twilight'), ul = M.list.find((x) => x.def.id === 'underlamp');
    DV.Clock.skipTo(12 * 60); QA.step(0.5);
    const noon = { tw: M.open(tw), ul: M.open(ul), built: tw.built, solid: tw.walls.some((b) => b.enabled) };
    DV.Clock.skipTo(23 * 60); QA.step(0.5);
    const late = { tw: M.open(tw), ul: M.open(ul) };
    DV.Player.place(ul.x, ul.z, 0); QA.step(0.5);
    late.ulBuilt = ul.built; late.ulPeople = ul.people.length;
    return { noon, late };
  });
  T.ok(!hours.noon.tw && !hours.noon.ul && !hours.noon.built && !hours.noon.solid, 'at noon nothing is open (and the Twilight Market is packed away, counters and all)', hours.noon);
  T.ok(!hours.late.tw && hours.late.ul && hours.late.ulBuilt && hours.late.ulPeople > 6, 'at 11pm the legal market is shut; the Under-Lamp is open and full', hours.late);

  // ---- Act III ----
  const war = await ev(() => {
    const M = DV.Markets, tw = M.list.find((x) => x.def.id === 'twilight'), ul = M.list.find((x) => x.def.id === 'underlamp');
    DV.State.setFlag('acts_act3');
    DV.Clock.skipTo(19 * 60); QA.step(0.3);
    const a = M.open(tw);
    DV.Clock.skipTo(23 * 60); QA.step(0.3);
    const b = M.open(ul);
    DV.State.setFlag('acts_act3', false);
    return { a, b };
  });
  T.ok(!war.a && war.b, 'from Act III the legal markets stay shut; the Under-Lamp doesn\'t', war);

  // ---- the map ----
  const marks = await ev(() => DV.MapMarks.list().map((m) => m.label));
  T.ok(marks.filter((l) => /Market/.test(l)).length === 3, 'the map marks all three markets');
  T.ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
});
