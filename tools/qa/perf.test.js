// Draw calls and triangles in the heaviest views (software rendering, so fps here is only a
// rough smoke number — the draw-call budget is what we gate on).
const L = require('./lib.js');
L.run('render budget', async (p, T, errs) => {
  await L.quickStart(p);
  const views = [['lobby (busiest)', 40, 57, Math.PI], ['waiting hall', 40, 30, Math.PI], ['testing room 4', 48.5, 14.5, Math.PI], ['break room', 74, 26, Math.PI], ['front plaza, looking at the city', 40, 70, 0]];
  for (const [label, x, z, yaw] of views) {
    // (read once the street's furniture has finished building round you: it comes in a chunk a frame,
    // so a reading taken too soon counts however many happen to be up yet)
    const r = await p.evaluate(([x, z, yaw]) => new Promise((res) => {
      DV.Player.place(x, z, yaw); DV.Game.rig.yaw = yaw;
      const t0 = performance.now();
      const pending = () => { const k = DV.World.current.streetKit, c = DV.Game.camera.position; if (!k) return 0; let n = 0; for (const ch of k.chunks.values()) if (!ch.built && Math.hypot(ch.cx - c.x, ch.cz - c.z) < 290) n++; return n; };
      const read = () => { const i = DV.Game.renderer.info.render, st = DV.Post.stats; res({ calls: st ? st.main + 1 : i.calls, shadow: st ? st.shadow : 0, tris: i.triangles, fps: DV.Game.fps }); };
      const wait = () => (performance.now() - t0 > 1500 && (!pending() || performance.now() - t0 > 12000) ? requestAnimationFrame(() => requestAnimationFrame(read)) : setTimeout(wait, 100));
      wait();
    }), [x, z, yaw]);
    T.ok(r.calls < 230 && r.shadow < 200, label + ': ' + r.calls + ' draw calls' + (r.shadow ? ' (+' + r.shadow + ' in the sun\'s shadow map)' : '') + ', ' + Math.round(r.tris / 1000) + 'k tris (' + r.fps + ' fps in software GL)');
  }
  T.noErrors(errs);
});
