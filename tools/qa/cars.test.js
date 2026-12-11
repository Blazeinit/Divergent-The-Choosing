// Cars and benches: a car's windows are glass you see into (a hollow cabin: seats, dash, wheel), opaque in one mesh
// when it's parked or far off; traffic near you has a driver at the Old Light; the street's benches stand in the strip by
// the kerb, off the line people walk along.
const L = require('./lib.js');
L.run('cars: see-through glass, drivers; benches off the walking line', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  const car = await ev(() => {
    const v = DV.Vehicles.build('sedan', { seed: 5 }), g = v.root.getObjectByName('car_glass');
    const parked = { glass: g.visible, opaque: v.mesh.geometry === DV.Vehicles.model('sedan', { seed: 5 }).geo };
    v.setNear(true);
    return { parked, near: { glass: g.visible, transparent: g.material.transparent && g.material.opacity < 0.6 }, seat: v.seat };
  });
  T.ok(!car.parked.glass && car.parked.opaque, 'a parked car: its windows opaque, one mesh', car.parked);
  T.ok(car.near.glass && car.near.transparent && car.seat && car.seat[1] > 0.2, 'up close: the glass is see-through, and there\'s a seat to drive from', car);
  const drv = await ev(() => {
    DV.Clock.skipTo(14 * 60); DV.Player.place(96, 380, 0); QA.step(3);
    const life = DV.World.current.streetLife, c = life.cars.find((x) => x.v.seat);
    if (!c) return { none: true };
    c.top = 0.3; c.speed = 0.3;
    DV.Player.place(c.x - c.hz * 5, c.z + c.hx * 5, 0); QA.step(0.6);
    const near = { driver: !!c.driver, glass: c.v.near };
    DV.Player.place(c.x - c.hz * 70, c.z + c.hx * 70, 0); QA.step(0.6);
    return { near, far: { driver: !!c.driver, glass: c.v.near } };
  });
  T.ok(drv.near && drv.near.driver && drv.near.glass, 'a car in the traffic near you: a driver at the Old Light, behind glass', drv);
  T.ok(drv.far && !drv.far.driver && !drv.far.glass, 'and further off, neither (no cost to the picture)', drv);
  const benches = await ev(() => {
    const kit = DV.World.current.streetKit, W = DV.World.current.streetLife.walk;
    let n = 0, on = 0;
    for (const c of kit.chunks.values()) for (const it of c.items) {
      if (it.name !== 'bench') continue;
      n++;
      for (const e of W.edgesNear(it.x, it.z, 4)) {
        const E = W.edges[e]; if (E.cross) continue;
        const A = W.nodes[E.a], B = W.nodes[E.b], dx = B.x - A.x, dz = B.z - A.z, L2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((it.x - A.x) * dx + (it.z - A.z) * dz) / L2));
        if (Math.hypot(A.x + dx * t - it.x, A.z + dz * t - it.z) < 0.7) { on++; break; }
      }
    }
    return { n, on };
  });
  T.ok(benches.n > 20 && benches.on === 0, 'the benches (' + benches.n + ' built near you) are all off the walking lines', benches);
  T.ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
});
