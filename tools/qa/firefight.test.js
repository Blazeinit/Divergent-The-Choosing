// When the Order shoots back (js/game/firefight.js, js/game/order.js 'chase'): at heat 1 it's still a chase
// to arrest you, no guns; once you've fired and they're after you at heat 2, the chasing squad keeps its
// distance, draws, and hits you; your health comes back when you keep out of it; at nothing you go down and
// wake at the Hale Street Clinic two hours later, a fee lighter, the Order no longer after you.
const L = require('./lib.js');
L.run('firefight: the Order shoots back', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(14 * 60); DV.State.data.player.scrip = 100; QA.tp(40, 72, 0); QA.step(0.5); QA.step(0.5); }); // (out on the front plaza: the Order isn't about inside the Loomhouse)

  // heat 1, nothing fired: a chase, not a firefight
  const chase = await ev(() => {
    const o = DV.Order.active(), H = DV.Heat, F = DV.Firefight;
    F.hostile = 0; H.level = 1; o.chase('Stop!');
    for (let i = 0; i < 10; i++) QA.step(0.2);
    return { lethal: F.lethal(), guns: o.squads.some((sq) => sq.members.some((m) => m.gun)) };
  });
  T.ok(!chase.lethal && !chase.guns, 'heat 1, no shots fired: they run you down to arrest you; no guns out', chase);

  // you've fired, and they're after you at two: the squad stands off, draws, and hits you
  const fight = await ev(() => {
    const o = DV.Order.active(), H = DV.Heat, F = DV.Firefight, P = DV.Player;
    const max = F.hpMax(); P.hp = max;
    DV.Events.emit('heat:changed', { level: 2, kind: 'gunfire' }); H.level = 2; o.chase('Shots fired!');
    const sq = o.squads.find((s) => s.mode === 'chase');
    // (the squad a dozen metres off, in the open)
    const yaw = 0; sq.lead.x = P.x + 11; sq.lead.z = P.z; for (const m of sq.members) { m.x = sq.lead.x + (Math.random() - 0.5); m.z = sq.lead.z + (Math.random() - 0.5); }
    const clear = DV.World.current.colliders.segmentClear(sq.lead.x, sq.lead.z, P.x, P.z, 1.45);
    let minD = 99, hit = false;
    for (let i = 0; i < 40 && P.hp > max * 0.5; i++) { QA.step(0.2); minD = Math.min(minD, Math.hypot(sq.lead.x - P.x, sq.lead.z - P.z)); if (P.hp < max) hit = true; }
    void yaw;
    return { lethal: F.lethal(), clear, guns: sq.members.filter((m) => m.gun).length, aiming: sq.members.some((m) => m.aiming), hit, hp: Math.round(P.hp), max, minD: +minD.toFixed(1), caught: !!o.detaining };
  });
  T.ok(fight.lethal && fight.guns >= 1, 'you\'ve fired and they\'re after you at heat 2: the officers draw (' + fight.guns + ' guns out)', fight);
  T.ok(!fight.clear || (fight.hit && fight.hp < fight.max), 'and they hit you (' + fight.hp + ' of ' + fight.max + ')', fight);
  T.ok(fight.minD > 6 && !fight.caught, 'they keep their distance and shoot, rather than running in to arrest you (closest ' + fight.minD + ' m)', fight);

  // out of it, your health comes back
  const back = await ev(() => {
    const F = DV.Firefight, P = DV.Player, H = DV.Heat;
    H.level = 0; DV.Events.emit('heat:changed', { level: 0 }); DV.Order.active().callOff();
    P.hp = F.hpMax() * 0.5; F.calmT = 0;
    for (let i = 0; i < 60; i++) QA.step(0.25);
    return { hp: Math.round(P.hp), max: F.hpMax(), lethal: F.lethal() };
  });
  T.ok(!back.lethal && back.hp === back.max, 'keep out of it a while and your health comes back (' + back.hp + ')', back);

  // down: the clinic, two hours later, a fee, and they've lost interest
  const t0 = await ev(() => { DV.Heat.level = 2; DV.Firefight.hostile = 1; const s0 = DV.Wallet.get(), c0 = DV.Clock.total(); DV.Firefight.hurt(9999, null); window.__d = { s0, c0 }; return true; });
  void t0;
  await p.waitForFunction(() => !DV.Firefight.downing && DV.Game.state === 'playing', null, { timeout: 15000 }).catch(() => {});
  const down = await ev(() => {
    const P = DV.Player, S = DV.ShopData.get('clinic');
    return { fee: window.__d.s0 - DV.Wallet.get(), hours: Math.round((DV.Clock.total() - window.__d.c0) / 60), heat: DV.Heat.level, hp: Math.round(P.hp), max: DV.Firefight.hpMax(), atClinic: Math.hypot(P.x - S.x, P.z - S.z) < 5, state: DV.Game.state };
  });
  T.ok(down.atClinic && down.state === 'playing' && down.hp === down.max, 'down: you wake at the Hale Street Clinic, patched up', down);
  T.ok(down.hours === 2 && down.fee >= 5 && down.heat === 0, 'two hours later, ' + down.fee + ' scrip lighter, and the Order no longer after you', down);
  T.noErrors(errs);
});
