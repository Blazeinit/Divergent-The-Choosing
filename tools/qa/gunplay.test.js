// Guns in the open city (js/game/gunplay.js, js/data/weapons.js): the back rooms sell them; G draws (first
// person: the camera at your eyes, your hands on the gun), V goes over the shoulder and back; a shot spends a
// round and R reloads from what you carry; a ray from your eye meets the first thing in its way, a wall or
// somebody; people bleed, and die (taken out of the street and left where they fell), and the Order hears
// the shots; a person a story needs is knocked down, not killed; holstered, the camera's yours again.
const L = require('./lib.js');
L.run('gunplay: guns in the open city', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(13 * 60); QA.step(0.5); });

  const shop = await ev(() => { const S = (DV.ShopData || {}).list || []; const pawn = (S.find ? S.find((s) => s.id === 'pawn') : null) || DV.ShopData && DV.ShopData.pawn; return { sells: !!(pawn && pawn.stock.some(([id]) => id === 'sidearm')), items: ['sidearm', 'carbine', 'scattergun', 'ammo_pistol'].every((id) => !!DV.Items.defs[id]) }; });
  T.ok(shop.items, 'the guns and their rounds are things you can carry', shop);

  // ---- draw ----
  const draw = await ev(() => {
    DV.Inventory.add('sidearm', 1, true); DV.Inventory.add('ammo_pistol', 36, true);
    const G = DV.Gunplay, out = {};
    out.none = G.drawn;
    DV.Input.pressed.KeyG = true; QA.step(0.1); QA.step(0.1);
    out.drawn = G.drawn; out.cur = G.cur; out.mode = DV.Game.rig.mode; out.vm = G.vm.visible; out.hud = !G.hud.classList.contains('hidden');
    // (a fresh gun is empty: R loads it)
    DV.Input.pressed.KeyR = true; QA.step(0.1); for (let i = 0; i < 20; i++) QA.step(0.1);
    out.mag = G.st().mag.sidearm; out.carried = DV.Inventory.count('ammo_pistol');
    return out;
  });
  T.ok(!draw.none && draw.drawn && draw.cur === 'sidearm' && draw.mode === 'fps' && draw.vm && draw.hud, 'G draws the pistol: first person, your hands on it, the rounds counted on screen', draw);
  T.ok(draw.mag === 12 && draw.carried === 24, 'R loads it from what you carry (12 in, 24 left)', draw);

  // ---- a shot at a wall, and at somebody ----
  const shots = await ev(() => {
    const G = DV.Gunplay, P = DV.Player, out = {};
    // somebody in the street with nothing between you (people keep to their own paths: you turn to them, they
    // don't come to you), and you stood where you can see them, a few metres off
    QA.step(0.5);
    const eye = () => new THREE.Vector3(P.x, (P.y || 0) + 1.62, P.z);
    const clear = (t) => { const d = new THREE.Vector3(t.x - P.x, 1.0 - 1.62, t.z - P.z).normalize(); const h = G.ray(eye(), d, 60); return h && h.who && h.who.ref === t.ref; };
    const ts = G.targets().filter((t) => t.kind === 'civ' && (t.owner === 'peds' || t.owner === 'lives'));
    out.targets = ts.length;
    let t = null;
    for (const c of ts) { DV.Player.x = c.x + 2.5; DV.Player.z = c.z + 2.5; if (clear(c)) { t = c; break; } }
    if (!t) return out;
    const r = t.ref;
    const aim = () => { const tt = G.targets().find((x) => x.ref === r); if (!tt) return; const dx = tt.x - P.x, dz = tt.z - P.z, h = Math.hypot(dx, dz); DV.Game.rig.yaw = Math.atan2(dx, dz); DV.Game.rig.pitch = -Math.atan2(1.0 - 1.62, h); };
    aim(); QA.step(0.05); aim();
    out.kind = t.owner;
    const mag0 = G.st().mag.sidearm;
    for (let i = 0; i < 5 && G.targets().some((x) => x.ref === r); i++) { aim(); DV.Input.pressed.MouseLeft = true; QA.step(0.05); for (let k = 0; k < 6; k++) { aim(); QA.step(0.05); } }
    out.spent = mag0 - G.st().mag.sidearm;
    out.dead = !G.targets().some((x) => x.ref === r);
    out.bodies = G.bodies.length;
    out.heat = DV.Heat.level; out.notice = DV.Order.notice ? DV.Order.notice() : null;
    out.kills = G.st().kills;
    out.hits = G.last && G.last.hits;
    return out;
  });
  T.ok(shots.targets > 0, 'there are people in the street to hit (' + shots.targets + ' near you)', shots);
  T.ok(shots.spent >= 1 && shots.spent <= 5 && shots.dead && shots.bodies >= 1 && shots.kills === 1, 'shot at somebody in the street: ' + shots.spent + ' rounds, dead, and left where they fell', shots);
  T.ok(shots.notice > 0, 'and the Order has noticed (' + shots.notice + ')', shots);

  // ---- somebody a story needs: down, not dead ----
  const ess = await ev(() => {
    const G = DV.Gunplay, P = DV.Player;
    const n = DV.NPCs.all.find((x) => x.def.lazy && x.def.zone === 'testing_center');
    if (!n) return { none: true };
    const T0 = { kind: 'civ', ref: n, x: n.x, z: n.z, y: 0, owner: 'npc', essential: true, name: n.name };
    for (let i = 0; i < 6; i++) G.hurt(T0, 40, { by: 'player' });
    return { alive: !!DV.NPCs.get(n.def.id), down: n.downT > 0 };
  });
  T.ok(ess.none || (ess.alive && ess.down), 'somebody a story needs is knocked down, not killed', ess);

  // ---- V over the shoulder, and away ----
  const views = await ev(() => {
    const G = DV.Gunplay, out = {};
    DV.Input.pressed.KeyV = true; QA.step(0.1); QA.step(0.1);
    out.tps = G.view === 'tps' && DV.Game.rig.mode !== 'fps' && G.tp.visible && !G.vm.visible;
    DV.Input.pressed.KeyV = true; QA.step(0.1);
    out.fps = G.view === 'fps';
    DV.Input.pressed.KeyG = true; QA.step(0.1); QA.step(0.1);
    out.holstered = !G.drawn && DV.Game.rig.mode !== 'fps' && !G.vm.visible && G.hud.classList.contains('hidden');
    return out;
  });
  T.ok(views.tps && views.fps, 'V: over the shoulder (the gun in your hand), V again: first person', views);
  T.ok(views.holstered, 'G again: away, and the camera back over your shoulder', views);
  T.noErrors(errs);
});
