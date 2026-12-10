// The map (js/ui/gps.js, js/ui/worldMap.js, js/ui/minimap.js): a GPS route along the pavements to your
// waypoint (longer than the crow flies, ending at it, trimmed as you walk it, worked out again off it);
// the fog (unexplored squares dark until you've been near; saved); the city map full-screen with its
// filters and the legend of what you've done; the minimap's sizes. Screenshots: map_full, map_minimap.
const L = require('./lib.js');
L.run('the map: GPS route, fog, full-screen city map, filters, minimap sizes', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(11 * 60); QA.tp(40, 88, 0); QA.step(0.5); });

  // ---- the route ----
  const route = await ev(() => {
    DV.Waypoint.set(-128, 290); DV.GPS.t = 0; DV.GPS.update();
    const R = DV.GPS.pts, end = R && R[R.length - 1], crow = Math.hypot(-128 - DV.Player.x, 290 - DV.Player.z);
    return { n: R ? R.length : 0, len: DV.GPS.len, crow, end: end && Math.hypot(end[0] + 128, end[1] - 290) };
  });
  T.ok(route.n > 4 && route.len >= route.crow * 0.98 && route.len < route.crow * 2.2 && route.end < 1, 'a route to the waypoint along the streets: ' + Math.round(route.len) + ' m on foot (' + Math.round(route.crow) + ' m as the crow flies)');
  const walked = await ev(() => {
    const R = DV.GPS.pts, n0 = R.length, len0 = DV.GPS.len, mid = R[Math.min(R.length - 1, 3)];
    DV.Player.place(mid[0], mid[1], 0); DV.GPS.t = 0; DV.GPS.update();
    const a = { n: DV.GPS.pts.length, len: DV.GPS.len, n0, len0 };
    DV.Player.place(mid[0] + 30, mid[1] + 25, 0); DV.GPS.t = 0; DV.GPS.update();
    a.off = DV.GPS.pts ? DV.GPS.len : -1;
    return a;
  });
  T.ok(walked.n < walked.n0 && walked.len < walked.len0, 'walked along it, the route shortens behind you (' + Math.round(walked.len0) + ' → ' + Math.round(walked.len) + ' m)');
  T.ok(walked.off > 0, 'off it, it\'s worked out again from where you are');

  // ---- the fog ----
  const fog = await ev(() => {
    const far = [-430, 480], before = DV.Fog.seen(far[0], far[1]), frac0 = DV.Fog.frac();
    DV.Player.place(far[0], far[1], 0); DV.Fog.t = 0; DV.Fog.update();
    return { before, after: DV.Fog.seen(far[0], far[1]), frac0, frac1: DV.Fog.frac(), saved: (DV.State.data.world.fog || '').length };
  });
  T.ok(!fog.before && fog.after && fog.frac1 > fog.frac0, 'the fog: a far corner dark until you\'ve been there (' + (fog.frac0 * 100).toFixed(1) + '% → ' + (fog.frac1 * 100).toFixed(1) + '% explored)');
  T.ok(fog.saved > 100, 'and kept with the save');

  // ---- the city map, full-screen ----
  await ev(() => { DV.Player.place(40, 88, 0); QA.step(0.3); DV.Waypoint.set(-128, 290); DV.GPS.t = 0; DV.GPS.update(); DV.RPGMenu.open('map'); });
  await p.waitForTimeout(900);
  const page = await ev(() => {
    const m = document.getElementById('rpgmenu'), f = m.querySelectorAll('.map-filters .btn'), lg = m.querySelector('.map-legend');
    return { full: m.classList.contains('fullmap'), w: m.getBoundingClientRect().width, vw: innerWidth, filters: f.length, legend: lg ? lg.textContent : '' };
  });
  T.ok(page.full && page.w >= page.vw - 2, 'the city map takes the whole screen');
  T.ok(page.filters === 6 && /Explored/.test(page.legend) && /Relics/.test(page.legend) && /Route/.test(page.legend), 'with six filters, and the legend of what you\'ve done (' + page.legend.replace(/\s+/g, ' ').slice(0, 80) + '…)');
  await L.shot(p, 'map_full');
  const off = await ev(() => { const b = [...document.querySelectorAll('#rpgmenu .map-filters .btn')].find((x) => /Shops/.test(x.textContent)); b.click(); return DV.WorldMap.filters.shops; });
  T.ok(off === false, 'a filter turns its marks off');
  await ev(() => { const b = [...document.querySelectorAll('#rpgmenu .map-filters .btn')].find((x) => /Shops/.test(x.textContent)); b.click(); DV.RPGMenu.show('character'); });
  const back = await ev(() => document.getElementById('rpgmenu').classList.contains('fullmap'));
  T.ok(!back, 'another page: back to the panel\'s own size');
  await ev(() => DV.RPGMenu.close());

  // ---- the minimap's sizes ----
  const mm = await ev(() => new Promise((res) => {
    DV.Settings.set('minimapSize', 'large');
    setTimeout(() => { const el = document.getElementById('hud-minimap'); const big = el.getBoundingClientRect().width; DV.Settings.set('minimapSize', 'small'); setTimeout(() => { const small = el.getBoundingClientRect().width; DV.Settings.set('minimapSize', 'large'); res({ big, small }); }, 300); }, 300);
  }));
  T.ok(mm.big >= 235 && mm.small <= 155, 'the minimap: large ' + mm.big + ' px, small ' + mm.small + ' px');
  await p.waitForTimeout(400);
  await L.shot(p, 'map_minimap');
  await ev(() => { DV.Settings.set('minimapSize', 'medium'); DV.Waypoint.clear(); });
  T.noErrors(errs);
});
