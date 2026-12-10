// Graphics quality (js/engine/gfx.js): the five choices in Settings; each level turns the shader pack's
// parts and the rooms behind the city's windows on and off (Low: the film look only, no rooms); choosing
// a level takes the draw distance with it; Auto holds still under a test harness. The rooms (interior
// mapping in the facade shader): on, the windows show something behind them, and the picture differs
// from with them off; at night the lit ones glow. Screenshots: gfx_windows_{off,on,night}.
const L = require('./lib.js');
L.run('graphics quality, and the rooms behind the windows', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.UI.root.style.visibility = 'hidden'; });

  const levels = await ev(() => {
    const out = {};
    for (const lv of ['low', 'medium', 'high', 'ultra']) {
      DV.Gfx.choose(lv);
      const f = DV.Gfx.flags();
      out[lv] = { lv: DV.Gfx.level(), pack: f.pack, ao: f.ao, shadows: f.shadows, ssr: f.ssr, windows: f.windows, draw: DV.Settings.get('drawDistance') };
    }
    return out;
  });
  T.ok(levels.low.lv === 'low' && !levels.low.pack && !levels.low.windows && levels.low.draw === 'near', 'Low: the film look only, no rooms behind the windows, the near distance');
  T.ok(levels.medium.pack && levels.medium.ao && !levels.medium.shadows && !levels.medium.ssr && levels.medium.windows, 'Medium: shadowed corners and the rooms, not the sun\'s close shadows or the wet streets');
  T.ok(levels.high.pack && levels.high.shadows && levels.high.ssr && levels.high.draw === 'normal', 'High: all of it');
  T.ok(levels.ultra.draw === 'far', 'Ultra: and the far distance');

  // the pass follows: on Low its uniforms say off
  const pass = await ev(() => new Promise((res) => {
    DV.Gfx.choose('medium');
    setTimeout(() => { const u = DV.Post.mat.uniforms; const m = { full: u.full.value, ao: u.aoAmt.value, sh: u.shadowAmt.value }; DV.Gfx.choose('high'); setTimeout(() => { res({ m, h: { full: u.full.value, ao: u.aoAmt.value, sh: u.shadowAmt.value } }); }, 400); }, 400);
  }));
  T.ok(pass.m.full === 1 && pass.m.ao > 0 && pass.m.sh === 0 && pass.h.sh > 0, 'the shader pass follows the level (Medium: no sun shadows; High: them too)');

  // Auto: under a test harness, it stays where it is
  const auto = await ev(() => new Promise((res) => { DV.Gfx.choose('auto'); setTimeout(() => res({ s: DV.Settings.get('graphics'), lv: DV.Gfx.level() }), 3000); }));
  T.ok(auto.s === 'auto' && auto.lv === 'high', 'Auto starts at High (and holds still under a test harness)');

  // the rooms: a street of office windows by day, off and on, then at night
  const view = () => { DV.Weather.force(0); QA.shotAt(98, 352, 98, 420, 0.6); DV.Game.rig.pitch = -0.25; QA.step(1); };
  const grab = async (name) => { await p.waitForTimeout(1200); const b = await L.shot(p, name); return b; };
  await ev(([src]) => { DV.Clock.skipTo(13 * 60); DV.Gfx.choose('low'); (0, eval)('(' + src + ')')(); }, [view.toString()]);
  const r0 = await ev(() => DV.World.current.city.shared.rooms.value);
  await grab('gfx_windows_off');
  await ev(([src]) => { DV.Gfx.choose('high'); (0, eval)('(' + src + ')')(); }, [view.toString()]);
  const r1 = await ev(() => DV.World.current.city.shared.rooms.value);
  await grab('gfx_windows_on');
  T.ok(r0 === 0 && r1 === 1, 'the rooms go off on Low and on from Medium up');
  await ev(([src]) => { DV.Clock.skipTo(21 * 60 + 30); (0, eval)('(' + src + ')')(); }, [view.toString()]);
  await grab('gfx_windows_night');
  // the two daytime pictures differ where the windows are
  const fs = require('fs'), PNG = (() => { try { return require('pngjs').PNG; } catch (e) { return null; } })();
  if (PNG) {
    const a = PNG.sync.read(fs.readFileSync(__dirname + '/out/gfx_windows_off.png')), b = PNG.sync.read(fs.readFileSync(__dirname + '/out/gfx_windows_on.png'));
    let diff = 0; for (let i = 0; i < a.data.length; i += 16) diff += Math.abs(a.data[i] - b.data[i]) > 12 ? 1 : 0;
    T.ok(diff > 200, 'with the rooms on, the windows look different (' + diff + ' sample pixels changed)');
  }
  await ev(() => { DV.Weather.force(null); DV.Gfx.choose('auto'); });
  T.noErrors(errs);
});
