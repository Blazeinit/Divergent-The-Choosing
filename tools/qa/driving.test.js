// Taking a car, and driving it (js/game/driving.js): a car stopped in the street can be taken (its driver
// pulled out: a crime, if the Order sees); you're in the driver's seat, the camera behind; W drives it up the
// road, A and D turn it, the walls stop it (and dent it); E gets you out beside it, and it stays where you
// left it, off the traffic's books (the traffic goes round it).
const L = require('./lib.js');
L.run('driving: take a car, drive it', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(13 * 60); QA.tp(40, 72, 0); QA.step(0.5); });

  const take = await ev(() => {
    const Z = DV.World.current, L2 = Z.streetLife, P = DV.Player, out = {};
    // (a car in the street, wherever the traffic has one: walk up beside it, with it stopped)
    for (let i = 0; i < 40 && !L2.cars.length; i++) QA.step(0.5);
    const c = L2.cars.find((x) => x.kind !== 'bus');
    if (!c) return { none: true };
    c.top = 0.3; // (it pulls up: the traffic brakes, it doesn't stop dead; and never a top of 0: the traffic divides by it)
    for (let i = 0; i < 60 && Math.abs(c.speed) > 0.5; i++) QA.step(0.1);
    out.pulledUp = Math.abs(c.speed) <= 0.5;
    const h = Math.atan2(c.hx, c.hz), lx = Math.cos(h), lz = -Math.sin(h);
    P.place(c.x + lx * (c.v.width / 2 + 0.8), c.z + lz * (c.v.width / 2 + 0.8), 0);
    QA.step(0.1);
    const ia = Z.interactables.find((q) => q.id === 'drive_car');
    out.label = ia.cond() ? ia.label : '';
    ia.onUse(); QA.step(0.2);
    out.inCar = DV.Driving.car === c; out.offBooks = !L2.cars.includes(c);
    out.sitting = P.state === 'sitting'; out.pinned = !!P.pinned;
    out.seatNear = Math.hypot(P.x - c.x, P.z - c.z) < c.v.length / 2;
    out.cam = DV.Game.rig.mode;
    return out;
  });
  T.ok(!take.none && /Take the car|Get in/.test(take.label) && take.inCar && take.offBooks, 'beside a stopped car: "' + take.label + '", and it\'s yours (off the traffic\'s books)', take);
  T.ok(take.sitting && take.pinned && take.seatNear, 'you\'re in the driver\'s seat, the camera behind', take);

  // W: up the road; A: round to the left; and nothing went through a wall
  const drive = await ev(() => {
    const c = DV.Driving.car, out = {}, x0 = c.x, z0 = c.z, h0 = c.heading;
    DV.Input.keys.KeyW = true; for (let i = 0; i < 20; i++) QA.step(0.1); DV.Input.keys.KeyW = false;
    out.speed = +Math.abs(c.speed).toFixed(1); out.moved = +Math.hypot(c.x - x0, c.z - z0).toFixed(1);
    const h1 = c.heading;
    DV.Input.keys.KeyW = true; DV.Input.keys.KeyA = true; for (let i = 0; i < 10; i++) QA.step(0.1); DV.Input.keys.KeyA = false; DV.Input.keys.KeyW = false;
    out.turned = +(c.heading - h1).toFixed(2); out.straight = +(h1 - h0).toFixed(2);
    out.inWall = DV.World.current.colliders.blocked(c.x, c.z, 0.5, 'npc');
    out.hud = !DV.Driving.el.classList.contains('hidden');
    // brake to a stop
    // (held only while it's still going forward: held on past a stop, S is reverse)
    DV.Input.keys.KeyS = true; for (let i = 0; i < 20 && c.speed > 0.5; i++) QA.step(0.1); DV.Input.keys.KeyS = false;
    for (let i = 0; i < 20 && Math.abs(c.speed) > 0.1; i++) QA.step(0.1);
    out.stopped = Math.abs(c.speed) < 0.5;
    return out;
  });
  T.ok(drive.moved > 5 && drive.speed > 3, 'W: away up the road (' + drive.moved + ' m in two seconds, ' + drive.speed + ' m/s)', drive);
  T.ok(drive.turned > 0.2 && !drive.inWall && drive.hud, 'A: round to the left (' + drive.turned + ' rad), and never into a wall; the dash up', drive);
  T.ok(drive.stopped, 'S: brakes it to a stop', drive);

  // a wall stops it, and dents it
  const wall = await ev(() => {
    const c = DV.Driving.car, Z = DV.World.current, hp0 = c.hp;
    // (pointed at the nearest building, and floored)
    let best = null, bd = 1e9;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) { const hx = Math.sin(a), hz = Math.cos(a); for (let d = 2; d < 40; d += 1) { const x = c.x + hx * d, z = c.z + hz * d; if (!Z.walkable(x, z) && !Z.colliders.blocked(x, z, 0.5, 'npc')) break; if (Z.colliders.blocked(x, z, 0.5, 'npc')) { if (d >= 9 && d < bd) { bd = d; best = a; } break; } } /* (a wall far enough off to get up some speed, with open road all the way to it) */ }
    c.heading = best; c.hx = Math.sin(best); c.hz = Math.cos(best);
    DV.Input.keys.KeyW = true; for (let i = 0; i < 40; i++) QA.step(0.1); DV.Input.keys.KeyW = false;
    return { hp: Math.round(c.hp), hp0, inWall: Z.colliders.blocked(c.x, c.z, 0.5, 'npc'), dist: bd, found: best !== null };
  });
  T.ok(!wall.inWall && wall.hp < wall.hp0, 'floored at a wall ' + wall.dist + ' m off: it stops at it, dented (' + wall.hp + ')', wall);

  // E: out, beside it; and it stays
  const out = await ev(() => {
    const c = DV.Driving.car, P = DV.Player;
    c.speed = 0; const pre = { free: DV.Driving.free(), state: DV.Game.state };
    DV.Input.pressed.KeyE = true; QA.step(0.1); QA.step(0.1);
    return { pre, peE: DV.Input.pressed.KeyE, out: !DV.Driving.car, free: P.state === 'free' && !P.pinned, beside: Math.hypot(P.x - c.x, P.z - c.z) < c.v.width + 1.5, parked: DV.Driving.parked.includes(c), cam: DV.Game.rig.mode, hud: DV.Driving.el.classList.contains('hidden') };
  });
  T.ok(out.out && out.free && out.beside && out.parked && out.hud, 'E: out beside it, on your feet; the car stays where you left it', out);
  T.noErrors(errs);
});
