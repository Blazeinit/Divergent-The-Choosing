// The sky and the lake (js/engine/world.js, js/game/weather.js, js/engine/post.js): the lake mirrors what
// stands over it (screen-space, with the waves in it) wherever there's a lake and wet reflections are on;
// the moon is up at night; a storm (heavy rain) brings lightning — a flash in the sky and over the picture
// — and its thunder. Screenshots: sky_lake_sunset, sky_moon, sky_storm_flash, sky_sunset_clouds.
const L = require('./lib.js');
L.run('the sky and the lake: sunsets, the moon, lightning, reflections', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.UI.root.style.visibility = 'hidden'; DV.Gfx.choose('high'); DV.Weather.force(0); });
  // the lake at sunset, from the end of Shore Street looking out
  const lake = await ev(() => new Promise((res) => {
    DV.Clock.skipTo(18 * 60 + 40); QA.shotAt(470, 86, 380, 80, 0.5); DV.Game.rig.pitch = 0.12; QA.step(1);
    setTimeout(() => { const u = DV.Post.mat.uniforms; res({ on: u.waterOn.value, x: u.waterX.value }); }, 1500);
  }));
  await L.shot(p, 'sky_lake_sunset');
  T.ok(lake.on === 1 && Math.abs(lake.x - 418) < 2, 'by the lake, the picture knows where the water starts (x ' + lake.x.toFixed(0) + ')');
  // the evening sky over the city: the low sun's band, the clouds' edges
  await ev(() => { DV.Clock.skipTo(19 * 60 + 25); QA.shotAt(130, 290, 60, 296, 0.6); DV.Game.rig.pitch = -0.32; QA.step(1); });
  await p.waitForTimeout(1300); await L.shot(p, 'sky_sunset_clouds');
  // night: the moon
  const night = await ev(() => new Promise((res) => {
    DV.Clock.skipTo(23 * 60 + 30); QA.shotAt(470, 86, 560, 110, 0.5); DV.Game.rig.pitch = -0.2; QA.step(1);
    setTimeout(() => { const su = DV.World.sky.userData.dome.material.uniforms; res({ stars: su.stars.value }); }, 1300);
  }));
  await L.shot(p, 'sky_moon');
  T.ok(night.stars > 0.3, 'at night the stars and the moon are up (' + night.stars.toFixed(2) + ')');
  // a storm: heavy rain brings lightning within half a minute, and the picture flashes with it
  const storm = await ev(() => new Promise((res) => {
    DV.Weather.force(1); DV.Weather.flashT = 0.3; let n = 0, peak = 0, sky = 0;
    DV.Events.on('weather:lightning', () => n++);
    // (read the flash the moment the weather sets it: between steps, on a busy machine, it's already faded)
    const W = DV.Weather, orig = W.storm;
    W.storm = function (dt, k, out) { orig.call(this, dt, k, out); peak = Math.max(peak, this.flash); sky = Math.max(sky, DV.World.sky.userData.dome.material.uniforms.flash.value); };
    const t0 = performance.now();
    const tick = () => {
      QA.step(0.05);
      peak = Math.max(peak, DV.Weather.flash); sky = Math.max(sky, DV.World.sky.userData.dome.material.uniforms.flash.value);
      if (peak > 0.5 || performance.now() - t0 > 20000) { W.storm = orig; res({ n, peak, sky }); } else setTimeout(tick, 16);
    };
    tick();
  }));
  await L.shot(p, 'sky_storm_flash');
  // (the picture takes it each frame it draws: held for a moment, it's there)
  const pic = await ev(() => new Promise((res) => { const st = DV.Weather.storm; DV.Weather.storm = function () { this.flash = 0.9; }; requestAnimationFrame(() => requestAnimationFrame(() => { const v = DV.Post.mat.uniforms.flash.value; DV.Weather.storm = st; res(v); })); }));
  T.ok(storm.n >= 1 && storm.peak > 0.5 && storm.sky > 0.5 && pic > 0.5, 'a storm: lightning (' + storm.n + '), the sky and the picture flash with it');
  // and none in a light shower
  const light = await ev(() => { DV.Weather.force(0.4); DV.Weather.flashT = 0; let n = 0; DV.Events.on('weather:lightning', () => n++); for (let i = 0; i < 200; i++) QA.step(0.1); return n; });
  T.ok(light === 0, 'no lightning in a light shower');
  await ev(() => DV.Weather.force(null));
  T.noErrors(errs);
});
