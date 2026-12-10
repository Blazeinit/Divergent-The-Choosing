// What the city's buildings are for (js/game/purposes.js): every office front has a name and a use by its
// sector, the same every time; at its door the HUD's place line names it; the people who work there have it
// as their place; the map names it under the cursor; the ruins' and the outer wards' are the old city's shells.
const L = require('./lib.js');
L.run('the city\'s buildings: a name and a purpose each', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  const r = await ev(() => {
    const lv = DV.World.current.lives, work = lv.fronts.filter((f) => f.role === 'work');
    const names = work.map((f) => DV.Purposes.of(f));
    const named = names.filter(Boolean).length, distinct = new Set(names.map((n) => n && n.name)).size;
    const again = work.slice(0, 20).every((f, i) => DV.Purposes.of(f).name === names[i].name);
    // by sector
    const eru = work.find((f) => { const d = DV.CityMap.district(f.lx, f.lz); return d.d && d.d.id === 'erudite' && d.k > 0.3; });
    const ruin = work.find((f) => Math.hypot(f.lx - 40, f.lz - 35) > 620);
    // at a door: the place line
    const f = work[0]; QA.tp(f.lx, f.lz, 0); QA.step(0.2);
    const here = DV.World.current.placeName(DV.Player.x, DV.Player.z);
    // someone working there: their place is called by it
    const worker = lv.pop.find((p) => p.job && p.job.kind === 'office' && p.job.place && p.job.place.front);
    return { n: work.length, named, distinct, again, eru: eru && DV.Purposes.of(eru).name, ruin: ruin && DV.Purposes.of(ruin).name, here, f: names[0], place: worker && worker.job.place.name };
  });
  T.ok(r.named === r.n && r.n > 100 && r.distinct >= 20 && r.again, 'every one of the city\'s ' + r.n + ' office fronts has a name and a use (' + r.distinct + ' different), the same every time');
  T.ok(!!r.eru && !!r.ruin && /^the old /.test(r.ruin), 'by sector: ' + r.eru + ' in the Erudite sector; ' + r.ruin + ' out in the wards');
  T.ok(r.here.name === r.f.name && r.here.sub.indexOf(r.f.use) >= 0, 'at its door the place line names it: ' + r.here.name + ' — ' + r.here.sub);
  T.ok(r.place && / on /.test(r.place) && !/^an office/.test(r.place), 'the people who work there have it as their place (' + r.place + ')');
  T.noErrors(errs);
});
