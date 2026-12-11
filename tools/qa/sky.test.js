// The day's sky (js/game/weather.js) and the city's light at night (js/engine/nightlights.js): each day has its own
// cloud, fog, drizzle, wind and cold, the same every time; fog closes the distance in (the scene's fog and the city's
// haze); drizzle is light rain; the wind feeds the shared wind and blows litter; in the cold breath shows; at night
// the lamps throw beams (thicker in fog), the shop windows light the pavement, the cars' headlights the road.
const L = require('./lib.js');
L.run('sky: fog, drizzle, wind, cold, cloud; night lights', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);

  const days = await ev(() => {
    const W = DV.Weather, out = { kinds: {}, same: true, first: W.sky(1) };
    for (let d = 2; d < 80; d++) {
      const s = W.sky(d), again = JSON.stringify(s) === JSON.stringify((W._sky.delete(d), W.sky(d)));
      if (!again) out.same = false;
      if (s.fog) out.kinds.fog = (out.kinds.fog || 0) + 1;
      if (s.drizzle) out.kinds.drizzle = (out.kinds.drizzle || 0) + 1;
      if (s.wind > 0.6) out.kinds.windy = (out.kinds.windy || 0) + 1;
      if (s.cold) out.kinds.cold = (out.kinds.cold || 0) + 1;
      if (s.cloud > 0.45) out.kinds.overcast = (out.kinds.overcast || 0) + 1;
    }
    return out;
  });
  T.ok(days.same, 'a day\'s sky is the same every time it\'s asked for');
  T.ok(!days.first.fog && !days.first.drizzle && !days.first.cold, 'Aptitude Day is clear and still');
  T.ok(['fog', 'drizzle', 'windy', 'cold', 'overcast'].every((k) => days.kinds[k] >= 3), 'over the weeks: fog, drizzle, wind, cold snaps and grey days all come round', days.kinds);

  // a foggy morning: the fog lifts by midday
  const fogDay = await ev(() => {
    const W = DV.Weather; let d = 2; while (!W.sky(d).fog) d++;
    const f = W.sky(d).fog;
    return { d, early: W.fogAt(d, f[0] + 60), noon: W.fogAt(d, 13 * 60) };
  });
  T.ok(fogDay.early > 0.4 && fogDay.noon === 0, 'a foggy morning (day ' + fogDay.d + '): thick early, gone by one o\'clock', fogDay);
  // drizzle is light: it wets the street but doesn't send anyone running
  const drz = await ev(() => { const W = DV.Weather; let d = 2; while (!W.sky(d).drizzle || W.showers(d).length) d++; const q = W.sky(d).drizzle; return { d, k: W.at(d, (q[0] + q[1]) / 2) }; });
  T.ok(drz.k > 0.1 && drz.k < 0.3, 'a drizzle: light rain, under the hurry threshold (' + drz.k.toFixed(2) + ')');

  // ---- fog in the street ----
  const fog = await ev(() => {
    DV.Clock.skipTo(12 * 60); DV.Weather.force(0); DV.Weather.forceSky({ fog: 0, wind: 0.2, cold: 0, cloud: 0 });
    DV.Player.place(96, 380, 0); QA.step(1);
    const f0 = DV.World.scene.fog.far, h0 = DV.World.current.city.shared.hazeK.value;
    DV.Weather.forceSky({ fog: 0.9 }); QA.step(1);
    return { f0, f1: DV.World.scene.fog.far, h0, h1: DV.World.current.city.shared.hazeK.value, word: DV.Weather.describe() };
  });
  T.ok(fog.f1 < fog.f0 * 0.35 && fog.h1 > fog.h0 * 4 && fog.word === 'Fog', 'fog: the distance closes in, the buildings go into the haze', fog);

  // ---- wind and cold ----
  const wc = await ev(() => {
    DV.Weather.forceSky({ fog: 0, wind: 0.95, cold: 0.9 }); QA.step(3);
    const st = DV.World.current.weather, Z = DV.World.current.group;
    const litter = Z.getObjectByName('wind_litter'), breath = Z.getObjectByName('cold_breath');
    const lit = Array.from(litter.geometry.attributes.a.array).filter((a) => a > 0).length;
    let puffs = 0; for (let i = 0; i < 12; i++) { QA.step(0.25); puffs = Math.max(puffs, Array.from(breath.geometry.attributes.a.array).filter((a) => a > 0.01).length); }
    const on = { litterOn: litter.material.visible, lit, breathOn: breath.material.visible, puffs, wind: DV.Wildlife.wind.strength, word: DV.Weather.describe() };
    DV.Weather.forceSky({ wind: 0.1, cold: 0 }); QA.step(0.5);
    return Object.assign(on, { calm: { l: litter.material.visible, b: breath.material.visible } });
  });
  T.ok(wc.litterOn && wc.lit > 40, 'a windy day: leaves and paper blown along the street (' + wc.lit + ')', wc);
  T.ok(wc.puffs >= 1, 'a cold snap: your breath shows (' + wc.puffs + ' puffs)', wc);
  T.ok(!wc.calm.l && !wc.calm.b && wc.word === 'Windy', 'on a calm mild day, neither', wc);

  // ---- night lights ----
  const night = await ev(() => {
    DV.Weather.forceSky({ fog: 0, wind: 0.2, cold: 0 }); DV.Clock.skipTo(22 * 60); DV.Player.place(96, 380, 0); QA.step(1.5);
    const n = DV.World.current.nightLights, clear = n.beams.material.uniforms.amt.value;
    DV.Weather.forceSky({ fog: 0.9 }); QA.step(0.5);
    const foggy = n.beams.material.uniforms.amt.value;
    const r = { beams: n.beams.count, clear, foggy, spill: n.spill.material.visible && n.spill.material.uniforms.amt.value, cars: n.heads.material.visible };
    DV.Clock.skipTo(12 * 60); DV.Weather.forceSky({ fog: 0 }); QA.step(1);
    r.day = { beams: n.beams.material.visible, spill: n.spill.material.visible };
    return r;
  });
  T.ok(night.beams > 10 && night.foggy > night.clear * 3, 'at night the lamps throw beams, thick in the fog', night);
  T.ok(night.spill > 0.3, 'the shop windows light the pavement in front of them', night);
  T.ok(!night.day.beams && !night.day.spill, 'and by day, none of it', night.day);
  await ev(() => { DV.Weather.forceSky(null); DV.Weather.force(null); });
  T.ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
});
