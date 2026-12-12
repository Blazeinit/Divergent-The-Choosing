// How the marker handles (js/game/handling.js) and how it feels in the Ring Raid (js/zones/ctf.js):
// the same profile, inputs and seed make the same shots; the first shot from rest is accurate; the spread
// blooms while you keep firing and settles; the recoil climbs the same way every time, as its own offset,
// and goes back to centre without touching your aim; zooming in blends over the raise; the cooldown
// lets one shot through; the camera's jolt is decoration and changes no shot. Then out on the pier: the
// shot comes from the handling, and a hit marks the crosshair and names who you got.
const L = require('./lib.js');
L.run('fps feel: the marker\'s handling, and the hit', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);

  const unit = await ev(() => {
    const H = DV.Handling, V = (x, y, z) => new THREE.Vector3(x, y, z), aim = V(0, 0, 1);
    const run = (seed, kicks) => {
      const h = H.create('chalk_marker', seed), out = [];
      H.update(h, 1, false);
      for (let i = 0; i < 8; i++) { const s = H.fire(h, aim); if (s) out.push(s.dir.toArray().map((v) => +v.toFixed(6))); if (kicks) H.kick(h); H.update(h, 0.34, i > 3); }
      return out;
    };
    const a = run('same'), b = run('same'), c = run('other'), d = run('same', true);
    const r = {};
    r.same = JSON.stringify(a) === JSON.stringify(b);
    r.differs = JSON.stringify(a) !== JSON.stringify(c);
    r.kickless = JSON.stringify(a) === JSON.stringify(d);
    // the first shot from rest, zoomed: on target; from the hip: within the hip cone
    const z = H.create('chalk_marker', 'z'); H.update(z, 0.5, true); r.adsState = z.state; r.adsSpread = H.spreadNow(z);
    const s1 = H.fire(z, aim); r.adsErr = +aim.angleTo(s1.dir).toFixed(4);
    const hp = H.create('chalk_marker', 'h'); H.update(hp, 0.5, false); r.hipSpread = H.spreadNow(hp);
    // bloom: four shots in a row open it up; a rest settles it back
    const bl = H.create('chalk_marker', 'b'); H.update(bl, 0.5, false); const base = H.spreadNow(bl);
    for (let i = 0; i < 4; i++) { H.fire(bl, aim); H.update(bl, 0.33, false); }
    r.bloomed = H.spreadNow(bl) > base + 0.02; H.update(bl, 1.5, false); r.settled = Math.abs(H.spreadNow(bl) - base) < 1e-6;
    // recoil: climbs shot by shot, the same pattern twice, and back to centre when you stop
    const pat = (seed) => { const h = H.create('chalk_marker', seed), ps = []; for (let i = 0; i < 5; i++) { H.fire(h, aim); ps.push(+h.rp.toFixed(5)); H.update(h, 0.33, false); } H.update(h, 1.5, false); return { ps, after: Math.abs(h.rp) + Math.abs(h.ry) }; };
    const p1 = pat('x'), p2 = pat('y');
    r.pattern = p1.ps; r.patternSame = JSON.stringify(p1.ps) === JSON.stringify(p2.ps);
    r.climbs = p1.ps.every((v, i) => i === 0 || v > p1.ps[i - 1] * 0.98);
    r.recentred = p1.after < 0.002;
    // your aim isn't touched: the raw direction the shot was formed from is the one you gave it
    const rh = H.create('chalk_marker', 'r'); H.update(rh, 0.5, false); H.fire(rh, aim); H.update(rh, 0.33, false); const s2 = H.fire(rh, aim);
    r.rawKept = s2.raw.equals(aim) && s2.recoil.pitch > 0;
    // zooming in blends over the raise
    const ra = H.create('chalk_marker', 'a'); H.update(ra, 0.08, true); r.raising = ra.state; r.half = +ra.ads.toFixed(2); H.update(ra, 0.2, true); r.raised = ra.state;
    // the cooldown: two clicks a tenth of a second apart, one shot
    const cd = H.create('chalk_marker', 'c'); H.update(cd, 0.5, false); const f1 = H.fire(cd, aim); H.update(cd, 0.1, false); const f2 = H.fire(cd, aim);
    r.cooldown = !!f1 && f2 === null;
    return r;
  });
  T.ok(unit.same && unit.differs, 'the same profile, inputs and seed make the same shots (and another seed, others)', unit);
  T.ok(unit.adsState === 'ads' && unit.adsErr <= unit.adsSpread + 1e-6 && unit.adsSpread < 0.003 && unit.hipSpread < 0.02, 'the first shot from rest is accurate: zoomed ' + unit.adsErr + ' rad off, hip cone ' + unit.hipSpread.toFixed(3), unit);
  T.ok(unit.bloomed && unit.settled, 'the spread blooms while you keep firing, and settles when you stop', unit);
  T.ok(unit.patternSame && unit.climbs && unit.recentred && unit.rawKept, 'the recoil climbs the same way every time (' + unit.pattern.join(', ') + '), as its own offset, back to centre after, your aim untouched', unit);
  T.ok(unit.raising === 'raising' && unit.half > 0.3 && unit.half < 0.7 && unit.raised === 'ads', 'zooming in blends over the raise (' + unit.half + ' of the way at 80 ms)', unit);
  T.ok(unit.cooldown, 'two clicks inside the cooldown: one shot', unit);
  T.ok(unit.kickless, 'the camera\'s jolt is decoration: it changes no shot', unit);

  // ---- out on the pier ----
  await L.b3(p);
  await ev(() => DV.Dev.jump('ctf'));
  await L.until(p, () => DV.Chapter.id === 'ctf' && DV.Chapter.step === 'train', 60000);
  await ev(() => QA.step(18));
  T.ok(await L.until(p, () => DV.Chapter.step === 'play' && DV.Game.state === 'playing', 120000, 1.0), 'out on the pier, playing');
  // (everyone holds their fire for this, so only your shot can land; and you're in, not walking back out)
  await ev(() => { for (const x of DV.Chapter.players) x.cool = 999; });
  await L.until(p, () => { for (const x of DV.Chapter.players) x.cool = 999; return DV.Game.state === 'playing' && !DV.Chapter.youOut && !DV.Chapter.respawning; }, 60000, 0.5);
  const raid = await ev(() => {
    const Ch = DV.Chapter, P = DV.Player, G = DV.Game;
    QA.step(0.4);
    const out = { profile: Ch.handle && Ch.handle.profileId, rev: Ch.handle && Ch.handle.rev };
    // someone of theirs, two metres in front of you, and you looking at them
    for (const x of Ch.players) x.cool = 999;
    const a = Ch.players.find((x) => x.team === 'theirs' && !x.out);
    const yaw = G.rig.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
    // (held where they stand: the AI would walk them off the line)
    const pin = () => { a.x = P.x + fx * 3; a.z = P.z + fz * 3; a.y = P.y || 0; a.queue = []; a.engaged = null; };
    a.walk = () => {}; pin();
    G.rig.pitch = 0.1; QA.step(0.6); pin();
    DV.Input.pressed.MouseLeft = true; QA.step(0.05);
    out.shot = !!Ch.lastShot && Ch.lastShot.profile === 'chalk_marker';
    for (let i = 0; i < 12 && !a.out; i++) { pin(); QA.step(0.03); }
    out.tagged = a.out;
    QA.step(0.03); // (a frame for the crosshair to show it)
    const hm = Ch.hud.querySelector('.ctf-cross .hm'), c = Ch.hud.querySelector('.ctf-confirm');
    out.mark = parseFloat(hm.style.opacity) || 0; /* (what the game set: the fade-in runs on real time) */ out.confirm = c.textContent; out.confirmOn = c.classList.contains('on');
    out.zoomSens = (() => { DV.Input.keys.MouseRight = true; for (let i = 0; i < 6; i++) QA.step(0.05); const s = G.rig.sensMul; DV.Input.keys.MouseRight = false; for (let i = 0; i < 10; i++) QA.step(0.05); return [+s.toFixed(2), +G.rig.sensMul.toFixed(2)]; })();
    return out;
  });
  T.ok(raid.profile === 'chalk_marker' && raid.rev >= 1 && raid.shot, 'in the Raid the shot comes from the marker\'s handling profile (' + raid.profile + ' r' + raid.rev + ')', raid);
  T.ok(raid.tagged && raid.mark > 0 && /^TAGGED · /.test(raid.confirm) && raid.confirmOn, 'a hit: the crosshair marks it and names who you got ("' + raid.confirm + '")', raid);
  T.ok(raid.zoomSens[0] < 0.8 && raid.zoomSens[1] === 1, 'zoomed in, the look slows (' + raid.zoomSens[0] + '× the usual); out again, back to normal', raid);
  T.noErrors(errs);
});
