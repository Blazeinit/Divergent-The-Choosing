// A visual audit (not a pass/fail suite): screenshots from all over the game with the HUD hidden, to look for
// textures floating off what they belong to, signs in the air, decals through the ground, z-fighting.
// Writes tools/qa/out/audit_*.png.  node audit.test.js [only-these-names...]
const L = require('./lib.js');
const only = process.argv.slice(2);
L.run('visual audit', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => {
    window.AU = {
      pave(x, z) {
        const W = DV.World.current.streetLife.walk; let best = null, bd = 1e9;
        for (const e of W.edgesNear(x, z, 60)) { if (W.edges[e].cross) continue; const E = W.edges[e], A = W.nodes[E.a], B = W.nodes[E.b]; const q = [(A.x + B.x) / 2, (A.z + B.z) / 2]; const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; best = q; } }
        return best || [x, z];
      },
      hud(on) { DV.UI.root.style.visibility = on ? '' : 'hidden'; },
    };
    AU.hud(false);
  });
  const shot = async (name, fn, arg, wait) => {
    if (only.length && !only.some((o) => name.includes(o))) return;
    await ev(fn, arg);
    await p.waitForTimeout(wait || 1600);
    await ev(() => { DV.UI.narrEl && DV.UI.narrEl.classList.remove('on'); for (const e of document.querySelectorAll('#subtitle, .subtitle')) e.remove(); });
    await L.shot(p, 'audit_' + name);
    T.log(name);
  };
  // the city, at noon
  await ev(() => { DV.Dev.jump('gate'); });
  await L.until(p, () => DV.World.current && DV.World.current.id === 'testing_center' && DV.Game.state === 'playing', 30000);
  await ev(() => { AU.hud(false); DV.Clock.skipTo(12 * 60); QA.step(0.5); });
  const city = [
    ['plaza', 40, 72, 40, 120],
    ['lake_st', 30, 81, 120, 81],
    ['commons', 40, 96, 40, 130],
    ['downtown', 98, 352, 98, 420],
    ['hub', 120, 340, 132, 374],
    ['erudite_hq', 284, 284, 284, 310],
    ['millennium', 270, 262, 284, 251],
    ['candor_mart', -128, 284, -128, 310],
    ['abnegation_st', -300, -40, -300, -120],
    ['abnegation_hall', -280, -90, -280, -108],
    ['ruins', -300, 350, -360, 350],
    ['dauntless_st', 330, -80, 356, -108],
    ['order_station', 208, -395, 208, -428],
    ['pier', 430, 84, 458, 84],
    ['farms', -870, 470, -921, 522],
    ['north_wards', -60, -560, -60, -660],
    ['south_works', 120, 640, 120, 720],
    ['hancock', 190, 225, 208, 246],
  ];
  for (const [name, x, z, tx, tz] of city) {
    await shot(name, ([x, z, tx, tz]) => { const q = AU.pave(x, z); QA.shotAt(q[0], q[1], tx, tz, 0.6); DV.Game.rig.pitch = 0.06; QA.step(1.2); }, [x, z, tx, tz]);
  }
  // inside the Testing Center
  await shot('tc_lobby', () => { QA.tp(40, 57, Math.PI); DV.Game.rig.yaw = Math.PI; DV.Game.rig.pitch = 0.1; QA.step(1); });
  await shot('tc_hall', () => { QA.tp(40, 34, Math.PI); DV.Game.rig.yaw = Math.PI; DV.Game.rig.pitch = 0.1; QA.step(1); });
  // a shop
  await shot('shop_bookshop', () => { const S = DV.Shops.get ? DV.Shops.get('bookshop') : null; if (DV.Shops.enter) DV.Shops.enter('bookshop'); QA.step(1); });
  // the Dauntless compound
  await ev(() => { DV.Dev.jump('dauntless', 3); });
  await L.until(p, () => DV.World.current && DV.World.current.id === 'd_compound' && DV.Game.state === 'playing', 30000);
  await ev(() => { AU.hud(false); DV.Clock.skipTo(17 * 60); QA.step(0.5); });
  for (const [name, x, z, tx, tz] of [['pit', 34, 9, 40, 18], ['pit_wall', 30, 0, 10, -10], ['pit_shops', 40, 2, 60, -5], ['training', 32, -20, 32, -35], ['dorm', 2, -6, -8, -6], ['dining', 50, -24, 52, -32]]) {
    await shot(name, ([x, z, tx, tz]) => { QA.shotAt(x, z, tx, tz, 0.5); DV.Game.rig.pitch = 0.08; QA.step(1.2); }, [x, z, tx, tz]);
  }
  errs.length = 0;
});
