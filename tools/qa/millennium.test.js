// The book's city (js/game/cityplaces.js, props 'bean' and 'mammoth', js/zones/testingCenter.js): Millennium,
// across Madison Street from Erudite's steps — the polished bean you can walk under (and not through its
// feet), the rusted mammoth with its plaque, benches, lamps, a news kiosk — on the map; and the lights
// ordinance: at one in the morning the city's windows are dark, all but the Erudite tower's.
const L = require('./lib.js');
L.run('Millennium, and the tower that never goes dark', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  const lm = await ev(() => { const l = DV.CityMap.landmark('millennium'); return l && [l.x, l.z, l.name]; });
  T.ok(lm && lm[2] === 'Millennium', 'Millennium is on the city map at ' + (lm && lm.slice(0, 2).join(', ')));
  const built = await ev(() => {
    const z = DV.World.current, g = z.group.getObjectByName('bean');
    const ids = z.interactables.map((i) => i.id);
    return { bean: !!g, verts: g ? g.geometry.attributes.position.count : 0, ids: ids.filter((i) => /millennium/.test(i)), city: DV.CityMap.districtAt ? null : null };
  });
  T.ok(built.bean && built.ids.includes('bean:millennium') && built.ids.includes('mammoth:millennium') && built.ids.includes('news_kiosk:millennium'), 'the bean, the mammoth and a kiosk: ' + built.ids.join(', '), built);
  // walk under the arch, front to back; and not through its feet
  const walk = await ev(() => {
    DV.Clock.skipTo(11 * 60);
    const C = DV.World.current.colliders, P = DV.Player;
    const under = [244, 248, 251, 254, 258].map((z) => C.blocked(284, z, 0.3, 'player'));
    const feet = [C.blocked(279, 251, 0.3, 'player'), C.blocked(289.5, 251, 0.3, 'player')];
    // a real walk: from the north side through to the south
    QA.tp(284, 243.5, 0); QA.step(0.3);
    DV.Input.keys.KeyW = true; for (let i = 0; i < 130; i++) QA.step(0.05); DV.Input.keys.KeyW = false;
    return { under, feet, z: +P.z.toFixed(1), x: +P.x.toFixed(1) };
  });
  T.ok(walk.under.every((b) => !b) && walk.feet.every((b) => b), 'under the arch is open, its feet are solid', walk);
  T.ok(walk.z > 256, 'walked under the bean from the north side out the south (z ' + walk.z + ')', walk);
  // the view: the bean from the plaza's corner, the mammoth beyond (without the day's banner across it)
  const clean = () => ev(() => { DV.UI.narrEl && DV.UI.narrEl.classList.remove('on'); for (const e of document.querySelectorAll('#subtitle, .subtitle')) e.remove(); });
  await clean();
  await ev(() => { QA.shotAt(276.5, 263.5, 284, 251.5, 0.8); DV.Game.rig.pitch = 0.02; QA.step(1.5); });
  await L.shot(p, 'millennium_bean');
  await ev(() => { QA.shotAt(299.5, 245.5, 305, 237, -1.0); DV.Game.rig.pitch = 0.06; QA.step(1.2); });
  await clean();
  await L.shot(p, 'millennium_mammoth');
  const plaque = await ev(() => { const it = DV.World.current.interactables.find((i) => i.id === 'mammoth:millennium'); DV.UI.showReading(it.title, it.text); const t = document.querySelector('#reading .body').textContent; DV.UI.closeReading(); return t; });
  T.ok(/MAMMOTH/.test(plaque), 'the mammoth\'s plaque: "' + plaque.slice(0, 60).replace(/\n/g, ' ') + '…"');
  // one in the morning: the city's windows dark, Erudite's tower lit
  const night = await ev(() => {
    DV.Clock.skipTo(25 * 60); QA.shotAt(278, 262, 295, 318, 0); DV.Game.rig.pitch = -0.42; QA.step(1.5);
    const c = DV.World.current.city, t = DV.World.current.cityPlaces;
    const lit1 = c.shared.litAmt.value;
    DV.Clock.skipTo(22 * 60); QA.step(0.3); const lit10 = c.shared.litAmt.value;
    DV.Clock.skipTo(25 * 60); QA.step(0.3);
    return { lit1: +lit1.toFixed(2), lit10: +lit10.toFixed(2), tower: t.lit(), t: DV.Clock.str() };
  });
  T.ok(night.tower && night.lit1 < night.lit10 * 0.3, 'one in the morning: the city\'s windows dim to ' + night.lit1 + ' (from ' + night.lit10 + ' at ten), the Erudite tower lit', night);
  await clean(); await L.shot(p, 'millennium_night_tower');
  const day = await ev(() => { DV.Clock.skipTo(12 * 60); QA.step(0.3); return DV.World.current.cityPlaces.lit(); });
  T.ok(!day, 'and at noon the tower is just glass again');
  T.noErrors(errs);
});
