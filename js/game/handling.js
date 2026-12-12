/* ==========================================================================
   OATHBOUND — how a weapon handles (the chalk marker in the Ring Raid,
   js/zones/ctf.js): the state it's in, and the shot intent it turns your aim
   into. Hit resolution stays with the Raid's chalk balls; this only forms
   the shot.

   A handling profile (id + revision) is data: hip and zoomed spread, the
   raise and lower times, bloom (how the spread grows while you keep firing
   and settles when you stop), and a recoil pattern you can learn: the same
   climb, shot after shot, kept as an offset of its own that drifts back to
   centre, never written into where you're looking.

     DV.Handling.create(profileId, seed)       → h   (its own random stream: the same seed, the same shots)
     DV.Handling.update(h, dt, wantZoom)       the raise/lower, bloom settling, recoil recovering, the cooldown
     DV.Handling.fire(h, rawDir)               → { raw, dir, spread, recoil, state, n } or null (not ready)
     DV.Handling.viewDir(h, rawDir)            where the view looks: your aim plus the recoil offset (the
                                               crosshair sits where the next shot goes)
     DV.Handling.kick(h)                       the presentation-only jolt after a shot (camera, arms): it
                                               never touches a shot already made
     h.state                                   'hip' | 'raising' | 'ads' | 'lowering' | 'recovering'

   The whole thing runs on the game's own clock (dt), so a replay of the same
   inputs and seed gives the same shots.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const PROFILES = {
    chalk_marker: {
      id: 'chalk_marker', rev: 1,
      cool: 0.32, // (seconds between shots)
      raise: 0.16, lower: 0.12, // (into the shoulder and back down)
      hip: { spread: 0.016 }, ads: { spread: 0.0025 },
      // over the shoulder: looser from the hip, a little looser zoomed (you're not looking down it)
      tps: { hip: { spread: 0.05 }, ads: { spread: 0.009 } },
      // bloom: each shot opens the spread; after a breath (longer than the marker takes to be ready again, so
      // firing as fast as it'll go keeps opening it) it settles again
      bloom: { perShot: 0.009, max: 0.04, settle: 0.08, rest: 0.45 },
      // recoil: the climb, shot by shot (pitch up, yaw right +), the same every time; zoomed it's tamer;
      // back to centre at `recover` a second once you stop
      recoil: { pattern: [[0.010, 0.0], [0.012, 0.0025], [0.013, -0.003], [0.014, 0.004], [0.015, -0.002], [0.016, 0.003]], ads: 0.6, recover: 6, resetAfter: 0.6 },
      // the camera's jolt (presentation only)
      kick: { pitch: 0.006, shake: 0.03 },
    },
  };

  const H = {
    PROFILES,
    create(profileId, seed) {
      const P = PROFILES[profileId];
      return { profile: P, profileId: P.id, rev: P.rev, ads: 0, want: false, state: 'hip', bloom: 0, rp: 0, ry: 0, k: 0, n: 0, since: 99, cool: 0, view: 'fps', rng: U.rng(seed || 'handling') };
    },
    update(h, dt, wantZoom) {
      const P = h.profile;
      h.want = !!wantZoom;
      h.ads = U.clamp(h.ads + (h.want ? dt / P.raise : -dt / P.lower), 0, 1);
      h.cool = Math.max(0, h.cool - dt);
      h.since += dt;
      if (h.since > P.bloom.rest) h.bloom = Math.max(0, h.bloom - P.bloom.settle * dt);
      // the recoil offset drifts home; and a pause long enough starts the pattern over
      const decay = Math.exp(-P.recoil.recover * dt);
      h.rp *= decay; h.ry *= decay;
      if (h.since > P.recoil.resetAfter) h.k = 0;
      h.state = h.cool > 0 ? 'recovering' : h.ads >= 0.999 ? 'ads' : h.ads <= 0.001 ? 'hip' : h.want ? 'raising' : 'lowering';
      return h;
    },
    spreadNow(h) {
      const P = h.profile, S = h.view === 'tps' ? P.tps : P;
      return U.lerp(S.hip.spread, S.ads.spread, h.ads) + h.bloom;
    },
    // your aim turned by an offset (pitch up, yaw right), as a unit vector
    turn(dir, pitch, yaw) {
      const v = dir.clone();
      if (yaw) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
      if (pitch) { const right = new THREE.Vector3().crossVectors(v, new THREE.Vector3(0, 1, 0)); if (right.lengthSq() > 1e-8) v.applyAxisAngle(right.normalize(), pitch); }
      return v.normalize();
    },
    viewDir(h, rawDir) { return this.turn(rawDir, h.rp, h.ry); },
    fire(h, rawDir) {
      if (h.cool > 0) return null;
      const P = h.profile;
      // the shot goes where the view is (your aim and the recoil so far), spread round it by the stream
      const aim = this.viewDir(h, rawDir), spread = this.spreadNow(h);
      const ang = h.rng() * Math.PI * 2, rad = Math.sqrt(h.rng()) * spread;
      const dir = this.turn(aim, Math.sin(ang) * rad, Math.cos(ang) * rad);
      const shot = { raw: rawDir.clone(), dir, spread, recoil: { pitch: h.rp, yaw: h.ry }, state: h.state, n: h.n, profile: P.id, rev: P.rev };
      // then the climb for the next one, the bloom, the cooldown
      const step = P.recoil.pattern[Math.min(h.k, P.recoil.pattern.length - 1)], m = U.lerp(1, P.recoil.ads, h.ads);
      h.rp += step[0] * m; h.ry += step[1] * m;
      h.k++; h.n++; h.since = 0;
      h.bloom = Math.min(P.bloom.max, h.bloom + P.bloom.perShot * U.lerp(1, 0.5, h.ads));
      h.cool = P.cool;
      h.state = 'recovering';
      return shot;
    },
    // what the camera and the arms do after a shot: decoration on top of the view, after the shot is made
    kick(h) { const K = h.profile.kick; return { pitch: K.pitch * U.lerp(1, 0.5, h.ads), shake: K.shake }; },
  };
  DV.Handling = H;
})();
