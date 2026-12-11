// The shader pack (js/engine/post.js): the pass compiles and draws with it on and off, still one draw call
// over the scene; the sun's shafts show facing a low evening sun and not with your back to it, nor
// underground; the street's wet in the rain and dry indoors; the focus pulls in to whoever you're talking
// to. Screenshots of each with it off and on (shaderpack_*_off / _on).
const L = require('./lib.js');
L.run('the shader pack: shadowed corners, light shafts, wet streets, depth of field', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.UI.root.style.visibility = 'hidden'; });
  const pair = async (name, setup, arg) => {
    const out = {};
    for (const on of [false, true]) {
      await ev(([on, src, arg]) => { DV.Settings.set('shaderPack', on); (0, eval)('(' + src + ')')(arg); }, [on, setup.toString(), arg]);
      await p.waitForTimeout(1400);
      out[on ? 'on' : 'off'] = await ev(() => { const u = DV.Post.mat.uniforms; return { calls: DV.Post.stats ? DV.Post.stats.main : DV.Game.renderer.info.render.calls, sun: +u.sunVis.value.toFixed(3), wet: u.wet.value, dof: u.dof.value.toArray().map((v) => +v.toFixed(1)), full: u.full.value }; });
      await L.shot(p, 'shaderpack_' + name + '_' + (on ? 'on' : 'off'));
    }
    return out;
  };
  // noon on Shore Street, the Lantern House behind
  const noon = await pair('street', () => { DV.Weather.force(0); DV.Clock.skipTo(12 * 60); QA.shotAt(70, 81, 20, 81, 0.6); QA.step(1); });
  T.ok(noon.on.full === 1 && noon.off.full === 0, 'the pack goes on and off with the setting');
  // (standing still, the street round you built: the same draw calls with it off and on)
  const same = await ev(() => new Promise((res) => {
    const read = () => (DV.Post.stats ? DV.Post.stats.main : DV.Game.renderer.info.render.calls), r = {};
    setTimeout(() => { DV.Settings.set('shaderPack', false); setTimeout(() => { r.off = read(); DV.Settings.set('shaderPack', true); setTimeout(() => { r.on = read(); res(r); }, 600); }, 600); }, 2500);
  }));
  T.ok(same.on === same.off, 'still one pass over the scene (' + same.off + ' draw calls off, ' + same.on + ' on)');
  // the low evening sun down the street, west; then with your back to it
  const west = await pair('sunset', () => { DV.Weather.force(0); DV.Clock.skipTo(19 * 60 + 25); QA.shotAt(130, 290, 60, 296, 0.6); DV.Game.rig.pitch = 0.02; QA.step(1); });
  T.ok(west.on.sun > 0.2, 'facing the low sun, its shafts show (' + west.on.sun + ')');
  const east = await ev(() => new Promise((res) => { QA.shotAt(130, 290, 200, 284, 0.6); QA.step(1); setTimeout(() => res(+DV.Post.mat.uniforms.sunVis.value.toFixed(3)), 1400); }));
  T.ok(east < 0.05, 'with your back to it, none (' + east + ')');
  // the rain
  const rain = await pair('rain', () => { DV.Weather.force(1); DV.Clock.skipTo(16 * 60); QA.shotAt(98, 352, 98, 420, 0.6); DV.Game.rig.pitch = 0.18; QA.step(1); });
  T.ok(rain.on.wet > 0.9, 'in the rain the street is wet (' + rain.on.wet + ')');
  const lobby = await pair('lobby', () => { DV.Weather.force(1); QA.tp(40, 57, Math.PI); DV.Game.rig.yaw = Math.PI; DV.Game.rig.pitch = 0.1; QA.step(1); });
  T.ok(lobby.on.wet === 0, 'and dry in the Lantern House\'s lobby');
  await ev(() => DV.Weather.force(null));
  // a conversation: the focus on whoever's talking, the background soft
  const talk = await ev(() => new Promise((res) => {
    const rig = DV.Game.rig; QA.shotAt(70, 81, 20, 81, 0.6); QA.step(0.5);
    const P = new THREE.Vector3(DV.Player.x, 0, DV.Player.z), n = P.clone().add(new THREE.Vector3(-1.4, 0, 0));
    rig.setDialogue(P, n, 1.6);
    setTimeout(() => { const d = DV.Post.mat.uniforms.dof.value; const r = { near: +d.x.toFixed(1), far: +d.y.toFixed(1), amt: d.z }; rig.mode = 'follow'; res(r); }, 1600);
  }));
  T.ok(talk.amt > 0.6 && talk.near < 12, 'in a conversation the focus pulls in to the speaker (soft beyond ' + talk.near + ' m)');
  // the Hollow (underground: no sun, no weather)
  await ev(() => { DV.Dev.jump('dauntless', 3); });
  await L.until(p, () => DV.World.current && DV.World.current.id === 'd_compound' && DV.Game.state === 'playing', 30000);
  const pit = await pair('pit', () => { DV.UI.root.style.visibility = 'hidden'; DV.Clock.skipTo(17 * 60); QA.shotAt(34, 9, 40, 18, 0.5); DV.Game.rig.pitch = 0.08; QA.step(1); });
  T.ok(pit.on.sun === 0 && pit.on.wet === 0, 'underground: no sun, no rain');
  T.noErrors(errs);
});
