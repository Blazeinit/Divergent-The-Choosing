/* ==========================================================================
   OATHBOUND — taking a car, and driving it. Walk up to any car in the
   street that's stopped or crawling (E): if somebody's driving it, you pull
   them out (the Order calls that a crime, if they see it). Then it's yours:
   W and S for the throttle, the brake and reverse, A and D to steer (tighter
   the slower you go), Space for the handbrake, E to get out. The camera
   rides behind. Walls and other cars stop you and dent it (enough dents and
   it won't go); people in the way are hit, the same as a shot would hit
   them, and cost the same. Get out and it stays where you left it (the
   traffic goes round it), until you're far enough off.

     DV.Driving.attach(zone)    the city (js/zones/testingCenter.js) → { update(dt) }
     DV.Driving.car             the car you're in, or null
     DV.Driving.enter(c) / exit()
     DV.Driving.obstacles()     the cars you've left, for the traffic (js/game/streetlife.js)
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const ACCEL = 7.5, BRAKE = 16, REVERSE = 4.5, TOP = 24, TOP_BACK = 7, DRAG = 0.55;

  const D = {
    zone: null, car: null, parked: [], idN: -1,
    attach(zone) {
      this.zone = zone; this.car = null; this.parked = [];
      const me = this;
      // the car beside you: get in (or take it)
      const near = () => me.near();
      zone.interactables.push({
        id: 'drive_car', kind: 'action', follows: true, y: 1.1, radius: 2.6,
        get x() { const c = near(); return c ? c.x : 1e9; }, get z() { const c = near(); return c ? c.z : 1e9; },
        get label() { const c = near(); return c ? (c.driver ? 'Take the car' : 'Get in') : ''; }, get name() { const c = near(); return c ? (c.kind === 'bus' ? 'A bus' : 'A car') : ''; },
        cond: () => !!near(), onUse: () => { const c = near(); if (c) me.enter(c); },
      });
      this.el = U.el('div', 'drive-hud hidden', '<div class="dv-sp"><b>0</b><span>km/h</span></div><div class="dv-hp"><i></i></div><div class="dv-k">W/S throttle · A/D steer · Space handbrake · E get out</div>', DV.UI.root);
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      return { update: (dt) => this.update(dt) };
    },
    // a car you could get into: a street car stopped or crawling, or one you left, close beside you
    near() {
      if (this.car || !this.free()) return null;
      const P = DV.Player, L = this.zone.streetLife;
      let best = null, bd = 1e9;
      const cand = (L && L.cars ? L.cars : []).concat(this.parked);
      for (const c of cand) {
        if (c.kind === 'bus' || Math.abs(c.speed || 0) > 2) continue;
        const d = Math.hypot(c.x - P.x, c.z - P.z);
        if (d < c.v.length / 2 + 1.6 && d < bd) { bd = d; best = c; }
      }
      return best;
    },
    free() {
      const G = DV.Game;
      return !!this.zone && DV.World.current === this.zone && G.state === 'playing' && !G.ctrl() && !G.inChapter() && !DV.Dialogue.isActive();
    },
    enter(c) {
      const L = this.zone.streetLife, P = DV.Player;
      // off the street's books and onto ours
      const i = L && L.cars ? L.cars.indexOf(c) : -1;
      if (i >= 0) {
        L.cars.splice(i, 1);
        if (c.sound) { c.sound.stop(); c.sound = null; }
        if (c.driver) {
          L.dropDriver(c);
          DV.UI.notify('You pull the driver out and take the car.', 'info');
          if (DV.Heat) DV.Heat.crime('carjack', c.x, c.z);
        }
      }
      const k = this.parked.indexOf(c); if (k >= 0) this.parked.splice(k, 1);
      c.heading = Math.atan2(c.hx, c.hz); c.speed = 0; c.hp = c.hp === undefined ? 100 : c.hp;
      if (c.id === undefined || c.id >= 0) c.id = this.idN--;
      this.car = c;
      if (DV.Gunplay && DV.Gunplay.drawn) DV.Gunplay.holster(true);
      P.pinned = true;
      this.seat();
      if (DV.Audio && DV.Audio.ready) c.sound = DV.Audio.mover('engine');
      DV.Audio.play('door', { volume: 0.7 });
      this.el.classList.remove('hidden');
      DV.Events.emit('drive:in', { kind: c.kind });
    },
    // you in the driver's seat, as the car moves
    seat() {
      const c = this.car, P = DV.Player, s = c.v.seat || [-0.35, 0.55, 0.1];
      const h = c.heading, ch = Math.cos(h), sh = Math.sin(h);
      // (local x across the car, z along it)
      const x = c.x + s[0] * ch + s[2] * sh, z = c.z - s[0] * sh + s[2] * ch;
      if (P.state !== 'sitting') P.sit({ x, z, rot: h, seatY: s[1] + 0.05, act: 'sit' });
      P.x = x; P.z = z; P.rot = h; if (P.seat) { P.seat.x = x; P.seat.z = z; P.seat.rot = h; }
      P.syncModel();
    },
    exit() {
      const c = this.car, P = DV.Player; if (!c) return;
      if (Math.abs(c.speed) > 3) { DV.UI.notify('Slow down first.', 'info'); return; }
      this.car = null;
      c.speed = 0;
      if (c.sound) { c.sound.stop(); c.sound = null; }
      // out of the driver's side, or the other if there's a wall there
      const h = c.heading, lx = Math.cos(h), lz = -Math.sin(h), w = c.v.width / 2 + 0.7;
      let at = [c.x + lx * w, c.z + lz * w];
      if (this.zone.colliders.blocked(at[0], at[1], 0.35, 'player') || !this.zone.walkable(at[0], at[1])) at = [c.x - lx * w, c.z - lz * w];
      P.pinned = false; P.state = 'free'; P.seat = null; P.action = 'idle';
      P.place(at[0], at[1], h);
      DV.Game.rig.follow(true);
      this.parked.push(c);
      if (this.parked.length > 3) this.drop(this.parked.shift());
      this.el.classList.add('hidden');
      DV.Audio.play('door', { volume: 0.7 });
      DV.Events.emit('drive:out', {});
    },
    drop(c) { if (c.v.root.parent) c.v.root.parent.remove(c.v.root); if (c.v.mesh && c.v.mesh.material) c.v.mesh.material.dispose(); if (c.sound) { c.sound.stop(); c.sound = null; } },
    obstacles() { return this.parked.concat(this.car ? [this.car] : []); },

    /* ---------------- every frame ---------------- */
    update(dt) {
      // (the cars you've left go when you're far enough from them)
      const P = DV.Player;
      this.parked = this.parked.filter((c) => { const far = Math.hypot(c.x - P.x, c.z - P.z) > 220; if (far) this.drop(c); return !far; });
      const c = this.car;
      if (!c) return;
      if (!this.free()) { if (c.sound) c.sound.update(c.x, c.z, 0); return; }
      const I = DV.Input;
      if (I.consume('KeyE')) { this.exit(); return; }
      const dead = c.hp <= 0;
      const fwd = I.down('KeyW') || I.down('ArrowUp'), back = I.down('KeyS') || I.down('ArrowDown');
      const steer = ((I.down('KeyA') || I.down('ArrowLeft')) ? 1 : 0) - ((I.down('KeyD') || I.down('ArrowRight')) ? 1 : 0);
      // throttle, brake, reverse; the drag; the handbrake
      if (!dead && fwd) c.speed = c.speed < 0 ? c.speed + BRAKE * dt : Math.min(TOP, c.speed + ACCEL * dt * (1 - c.speed / (TOP * 1.15)));
      else if (!dead && back) c.speed = c.speed > 0.3 ? c.speed - BRAKE * dt : Math.max(-TOP_BACK, c.speed - REVERSE * dt);
      else { c.speed *= 1 - DRAG * dt; if (Math.abs(c.speed) < 0.08) c.speed = 0; }
      if (I.down('Space')) c.speed *= 1 - 3 * dt;
      // the steering: none standing still, quickest at a walk-to-town pace, a little less flat out
      const a = Math.abs(c.speed), turn = steer * 1.9 * U.clamp(a / 5, 0, 1) * (1 - 0.4 * U.clamp(a / TOP, 0, 1)) * Math.sign(c.speed || 1);
      // (a car already wedged against something, however it got there, is let out of it rather than held fast)
      const stuck = !!this.blocked(c, c.x, c.z);
      // the turn, if the car turned would fit where it is (else it'd swing its nose into a wall and stick)
      if (turn) {
        const h0 = c.heading, nh = h0 + turn * dt;
        c.hx = Math.sin(nh); c.hz = Math.cos(nh);
        if (!stuck && this.blocked(c, c.x, c.z)) { c.hx = Math.sin(h0); c.hz = Math.cos(h0); } else c.heading = nh;
      }
      c.hx = Math.sin(c.heading); c.hz = Math.cos(c.heading);
      // the move, and what's in the way
      const nx = c.x + c.hx * c.speed * dt, nz = c.z + c.hz * c.speed * dt;
      const hit = stuck ? null : this.blocked(c, nx, nz);
      if (hit) {
        const impact = Math.abs(c.speed);
        if (impact > 3) { c.hp = Math.max(0, c.hp - impact * 2.2); DV.Game.rig.shake = Math.min(0.5, impact * 0.03); DV.Audio.play('punch_heavy', { volume: Math.min(1, impact / 12) }); if (c.hp <= 0) DV.UI.notify('The engine coughs and dies. It won\'t go any further.', 'info'); }
        c.speed = -c.speed * 0.15;
        if (hit.car) hit.car.speed = 0;
      } else { c.x = nx; c.z = nz; }
      // people in the way: hit (by you, as a shot would be)
      if (a > 2.5 && DV.Gunplay) {
        const fx = c.x + c.hx * (c.v.length / 2), fz = c.z + c.hz * (c.v.length / 2);
        for (const T of DV.Gunplay.targets()) {
          if (Math.hypot(T.x - fx, T.z - fz) > c.v.width / 2 + 0.4) continue;
          DV.Gunplay.hurt(T, a * 7, { by: 'player', vehicle: true });
          c.speed *= 0.8;
        }
      }
      c.v.root.position.set(c.x, 0, c.z);
      c.v.root.rotation.y = c.heading;
      this.seat();
      if (c.sound) c.sound.update(c.x, c.z, Math.abs(c.speed));
      // the camera behind and above, looking up the road
      const rig = DV.Game.rig, back2 = 6.6 + a * 0.06;
      const cam = new THREE.Vector3(c.x - c.hx * back2, 2.7, c.z - c.hz * back2);
      const look = new THREE.Vector3(c.x + c.hx * 4, 1.1, c.z + c.hz * 4);
      rig.setTrack(cam, look, 7, false, new THREE.Vector3(c.x, 1.2, c.z));
      // the dash
      this.el.querySelector('.dv-sp b').textContent = Math.round(a * 3.6);
      this.el.querySelector('.dv-hp i').style.width = U.clamp(c.hp, 0, 100) + '%';
    },
    // is the car's front or back in a wall, off the city, or in another car?
    blocked(c, x, z) {
      const Z = this.zone, half = c.v.length / 2 - 0.4, r = c.v.width / 2;
      for (const k of [half, 0, -half]) {
        const px = x + c.hx * k, pz = z + c.hz * k;
        if (Z.colliders.blocked(px, pz, r, 'npc') || !Z.walkable(px, pz)) return { wall: true };
      }
      const L = Z.streetLife;
      for (const o of (L && L.cars ? L.cars : []).concat(this.parked)) {
        if (o === c) continue;
        const reach = (c.v.length + o.v.length) / 2 - 0.4, dx = o.x - x, dz = o.z - z;
        if (Math.abs(dx * c.hz - dz * c.hx) < (c.v.width + o.v.width) / 2 - 0.1 && Math.abs(dx * c.hx + dz * c.hz) < reach) return { car: o };
      }
      return null;
    },
  };

  const CSS = [
    '.drive-hud { position: absolute; inset: 0; pointer-events: none; }',
    '.drive-hud.hidden { display: none; }',
    '.dv-sp { position: absolute; right: 26px; bottom: 120px; font: bold 34px "Trebuchet MS", sans-serif; color: #f0e2c0; text-shadow: 0 1px 3px #000; text-align: right; }',
    '.dv-sp span { display: block; font-size: 11px; letter-spacing: 2px; color: #c8b890; }',
    '.dv-hp { position: absolute; right: 26px; bottom: 104px; width: 110px; height: 6px; background: rgba(0,0,0,0.5); }',
    '.dv-hp i { display: block; height: 100%; background: #c8a050; }',
    '.dv-k { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); font: 12px "Trebuchet MS", sans-serif; color: #c8b890; text-shadow: 0 1px 2px #000; }',
  ].join('\n');

  DV.Driving = D;
})();
