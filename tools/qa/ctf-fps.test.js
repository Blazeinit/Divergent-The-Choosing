// the Lantern Raid in first person (js/zones/ctf.js, js/game/camera.js 'fps'): out on the pier the camera is at
// your eyes (you're not drawn), the crosshair is up and the marker is in front of you; it fires where you look;
// right mouse zooms; V goes back over your shoulder (you're drawn again) and back; tagged out, the camera
// comes back over your shoulder.
const L = require('./lib.js');
L.run('the Lantern Raid, first person', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => DV.Dev.jump('ctf'));
  T.ok(await L.until(p, () => DV.Chapter.id === 'ctf' && DV.Chapter.step === 'train', 60000), 'the night game: the train out');
  await ev(() => QA.step(18));
  T.ok(await L.until(p, () => DV.Chapter.step === 'play' && DV.Game.state === 'playing', 120000, 1.0), 'out on the pier, playing');
  const fp = await ev(() => {
    QA.step(0.3);
    const G = DV.Game, P = DV.Player, cam = G.camera;
    const cross = !document.querySelector('.ctf-cross').classList.contains('hidden');
    return { mode: G.rig.mode, visible: P.model.root.visible, eyeY: +(cam.position.y - (P.y || 0)).toFixed(2), dxz: +Math.hypot(cam.position.x - P.x, cam.position.z - P.z).toFixed(2), cross, fov: cam.fov, gun: +DV.Chapter.vm.position.distanceTo(cam.position).toFixed(2), vm: DV.Chapter.vm.visible, third: DV.Chapter.gun.visible };
  });
  T.ok(fp.mode === 'fps' && !fp.visible && fp.eyeY > 1.4 && fp.eyeY < 1.8 && fp.dxz < 0.3 && fp.cross && fp.gun < 0.8 && fp.vm && !fp.third, 'first person: the camera at your eyes (' + fp.eyeY + ' m up), you not drawn, the crosshair up, your hands on the marker in front of you', fp);
  // look a little to the left and fire: the chalk goes where you look
  const shot = await ev(() => {
    const G = DV.Game, Ch = DV.Chapter;
    G.rig.yaw += 0.4; G.rig.pitch = -0.1; QA.step(0.1);
    const cam = G.camera, fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    const n0 = Ch.cool;
    DV.Input.pressed.MouseLeft = true; QA.step(0.05);
    return { fired: Ch.cool > 0.2, fwdY: +fwd.y.toFixed(2), yaw: +G.rig.yaw.toFixed(2), rot: +DV.Player.rot.toFixed(2) };
  });
  T.ok(shot.fired && Math.abs(shot.yaw - shot.rot) < 0.05 && shot.fwdY > 0, 'it fires where you look, and you turn with your view', shot);
  await ev(() => { DV.UI.narrEl && DV.UI.narrEl.classList.remove('on'); QA.step(0.4); });
  await L.shot(p, 'ctf_first_person');
  await ev(() => { DV.Input.keys.MouseRight = true; for (let i = 0; i < 20; i++) QA.step(0.05); });
  await L.shot(p, 'ctf_first_person_zoom');
  const zoom = await ev(() => { DV.Input.keys.MouseRight = true; for (let i = 0; i < 2; i++) QA.step(0.05); const f = DV.Game.camera.fov; DV.Input.keys.MouseRight = false; for (let i = 0; i < 30; i++) QA.step(0.05); return { zoomed: f, back: DV.Game.camera.fov }; });
  T.ok(zoom.zoomed < 55 && zoom.back > 65, 'right mouse zooms in (fov ' + Math.round(zoom.zoomed) + '), and back out (' + Math.round(zoom.back) + ')', zoom);
  const third = await ev(() => { DV.Input.pressed.KeyV = true; QA.step(0.3); const a = { mode: DV.Game.rig.mode, visible: DV.Player.model.root.visible }; DV.Input.pressed.KeyV = true; QA.step(0.2); return Object.assign(a, { again: DV.Game.rig.mode }); });
  T.ok(third.mode === 'follow' && third.visible && third.again === 'fps', 'V: over the shoulder (you\'re drawn), V again: first person', third);
  T.noErrors(errs);
});
