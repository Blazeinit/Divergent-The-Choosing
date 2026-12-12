/* ==========================================================================
   OATHBOUND — guns in the open city. Draw anywhere (G), in first person or
   over your shoulder (V), aim (right mouse), fire (left: the carbine keeps
   firing while you hold it), reload (R), pick a gun (1 2 3). The shot is
   formed by js/game/handling.js from the gun's profile (js/data/weapons.js)
   and resolved here as a ray from your eye: the first thing it meets, a wall
   or somebody, is what it hits (a head for more).

   Everybody in the street can be hit: the residents (js/game/lives.js), the
   passers-by (js/game/streetlife.js), the Order's officers
   (js/game/order.js), the people in the rooms (js/game/interiors.js).
   Anyone a story depends on is knocked down instead, and gets up. The dead
   are taken out of whatever had them and left where they fell, a while.

   What it costs: gunfire is a crime the Order hears (js/game/heat.js);
   killing somebody is worse; killing an officer brings every patrol; the
   dead person's House remembers. People near a shot run.

     DV.Gunplay.attach(zone)          the city (js/zones/testingCenter.js) → { update(dt) }
     DV.Gunplay.drawn / view / cur    out or not; 'fps' | 'tps'; which gun
     DV.Gunplay.targets()             everyone who can be hit just now
     DV.Gunplay.ray(o, d, range)      what a shot from o along d meets: { t, who, head, point } or null
     DV.Gunplay.hurt(who, n, how)     damage somebody (and the consequences)
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const WD = () => DV.WeaponData;

  const G = {
    zone: null, drawn: false, view: 'fps', cur: null, handles: {}, hp: new WeakMap(), bodies: [], fx: [], reloading: 0, hitT: 0,
    st() { const p = DV.State.data.player; return p.guns || (p.guns = { cur: null, mag: {}, view: 'fps', kills: 0, killsOrder: 0 }); },
    owned() { return WD().order.filter((id) => DV.Inventory.has(id)); },
    gun() { return this.cur ? WD().guns[this.cur] : null; },
    handle(id) { return this.handles[id] || (this.handles[id] = DV.Handling.create(WD().guns[id].profile, 'gun:' + id + ':' + (DV.State.data.meta.created || 1))); },

    attach(zone) {
      this.zone = zone; this.drawn = false; this.bodies = []; this.fx = []; this.hp = new WeakMap();
      const s = this.st(); this.view = s.view || 'fps'; this.cur = s.cur && DV.Inventory.has(s.cur) ? s.cur : null;
      // what you see of it: the gun and your arms in first person, the gun in your hand over your shoulder
      const app = (DV.Player.model && DV.Player.model.app) || {};
      this.arms = DV.Arms.fpArms(app.skin, (app.outfit && app.outfit.topColor) || '#1b1b1d');
      this.vm = new THREE.Group(); this.vm.visible = false; this.vm.name = 'gun_view';
      this.tp = new THREE.Group(); this.tp.visible = false; this.tp.name = 'gun_hand';
      DV.Game.scene.add(this.vm); DV.Game.scene.add(this.tp);
      this.meshFor = {};
      // a little HUD of its own: the crosshair (and the hit mark), the rounds, the gun's name
      this.hud = U.el('div', 'gun-hud hidden', '<div class="gun-cross"><i></i><b class="hm"></b></div><div class="gun-ammo"><span class="n"></span><span class="w"></span></div>', DV.UI.root);
      if (!document.getElementById('gun-css')) { const st = document.createElement('style'); st.id = 'gun-css'; st.textContent = CSS; document.head.appendChild(st); }
      return { update: (dt) => this.update(dt) };
    },
    // the gun's look, made once and kept (first-person copy and the one in your hand)
    model(id) {
      if (this.meshFor[id]) return this.meshFor[id];
      const g = WD().guns[id];
      const fp = g.mesh === 'pistol' ? DV.Arms.pistol() : DV.Arms.rifle(), tp = g.mesh === 'pistol' ? DV.Arms.pistol() : DV.Arms.rifle();
      if (id === 'scattergun') { for (const m of [fp, tp]) { m.scale.set(1.15, 1.15, 0.9); DV.Arms.tint(m, [0.9, 0.7, 0.55]); } }
      if (!fp.userData.flash) { const fm = new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), fm); fl.position.set(0, 0.04, 0.62); fp.add(fl); const f2 = fl.clone(); f2.rotation.y = Math.PI / 2; fp.add(f2); fp.userData.flash = fm; }
      return (this.meshFor[id] = { fp, tp });
    },
    // can the guns come out just now? (the open city, playing, nobody else in charge)
    free() {
      const Gm = DV.Game;
      return !!this.zone && DV.World.current === this.zone && Gm.state === 'playing' && !Gm.ctrl() && !Gm.inChapter() && !DV.Dialogue.isActive() && !(DV.Activity && DV.Activity.active && DV.Activity.active()) && DV.Player.state !== 'sitting' && !(DV.Modes && DV.Modes.current && DV.Modes.current.kind === 'raid');
    },

    /* ---------------- every frame ---------------- */
    update(dt) {
      this.stepBodies(dt); this.stepFx(dt);
      const input = DV.Input, P = DV.Player, Gm = DV.Game, rig = Gm.rig;
      if (!this.free()) { if (this.drawn) this.holster(true); this.hud.classList.add('hidden'); return; }
      // pick a gun, out or away, which view
      const owned = this.owned();
      if (this.cur && !owned.includes(this.cur)) { this.cur = null; if (this.drawn) this.holster(); }
      for (let i = 0; i < 3; i++) if (input.consume('Digit' + (i + 1))) { const id = WD().order[i]; if (owned.includes(id)) { this.select(id); if (!this.drawn) this.draw(); } }
      if (input.consume('KeyG')) { if (this.drawn) this.holster(); else if (owned.length) { if (!this.cur) this.select(owned[0]); this.draw(); } else DV.UI.notify('You\'re not carrying a gun.', 'info'); }
      if (!this.drawn) { this.hud.classList.add('hidden'); return; }
      if (input.consume('KeyV')) { this.view = this.view === 'fps' ? 'tps' : 'fps'; this.st().view = this.view; if (this.view === 'tps') { rig.follow(); this.fov(null); } }
      const g = this.gun(), h = this.handle(this.cur), aiming = input.down('MouseRight');
      h.view = this.view;
      DV.Handling.update(h, dt, aiming && !this.reloading);
      this.hitT = Math.max(0, this.hitT - dt);
      // where you're aiming, and where the shot starts
      const yaw = rig.yaw;
      let dir, from;
      if (this.view === 'fps') {
        const lp = U.clamp(-rig.pitch, -1.2, 1.2);
        dir = V(Math.sin(yaw) * Math.cos(lp), Math.sin(lp), Math.cos(yaw) * Math.cos(lp));
        const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), rt = V(-Math.cos(yaw), 0, Math.sin(yaw));
        const eye = V(P.x, (P.y || 0) + (P.crouched ? 1.15 : 1.62), P.z).addScaledVector(fw, 0.1);
        const view = DV.Handling.viewDir(h, dir);
        this.vkick = Math.max(0, (this.vkick || 0) - dt * 0.08);
        rig.setFPS(eye, this.vkick ? DV.Handling.turn(view, this.vkick, 0) : view);
        rig.sensMul = U.lerp(1, DV.Settings.get('adsSensitivity') || 0.65, h.ads);
        P.rot = yaw; P.syncModel();
        P.moveScale = aiming ? 0.6 : 1;
        const fov = DV.Settings.get('fpsFov') || 72;
        this.fov(aiming ? Math.round(fov * (this.cur === 'carbine' ? 0.58 : 0.7)) : fov);
        // the gun and your arms: low and right, drawn in to the shoulder as you aim, kicking back as it fires
        const up = new THREE.Vector3().crossVectors(rt, dir).normalize();
        this.kick = Math.max(0, (this.kick || 0) - dt * 6);
        this.bob = (this.bob || 0) + dt * Math.min(6, P.speed || 0) * 1.9;
        const amp = Math.min(1, (P.speed || 0) / 3) * (aiming ? 0.3 : 1), ads = h.ads, rl = this.reloading ? 0.12 : 0;
        const gp = eye.clone().addScaledVector(dir, U.lerp(0.4, 0.34, ads) - this.kick * 0.05)
          .addScaledVector(rt, U.lerp(0.17, 0.0, ads) + Math.cos(this.bob) * 0.006 * amp)
          .addScaledVector(up, U.lerp(-0.22, -0.13, ads) - rl + Math.abs(Math.sin(this.bob)) * 0.009 * amp);
        this.vm.position.copy(gp); this.vm.up.copy(up); this.vm.lookAt(gp.clone().add(view).addScaledVector(up, this.kick * 0.12 - rl * 2));
        from = eye;
        this.vm.visible = true; this.tp.visible = false;
      } else {
        // over the shoulder: aim with the right button (the camera comes in over it), fire from the hip without
        const pitch = U.clamp(-rig.pitch * 0.9 + 0.12, -0.5, 0.6);
        dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
        rig.sensMul = 1;
        if (rig.mode === 'fps') { rig.follow(true); this.fov(null); }
        if (aiming) {
          const rt = V(-Math.cos(yaw), 0, Math.sin(yaw)), fw = V(Math.sin(yaw), 0, Math.cos(yaw));
          // (back and well out to the right, so you're at the edge of the picture and the street's in the middle)
          const eye = V(P.x, (P.y || 0) + 1.75, P.z).addScaledVector(rt, 0.85).addScaledVector(fw, -2.1);
          rig.setTrack(eye, eye.clone().addScaledVector(DV.Handling.viewDir(h, dir), 10), 16, false, V(P.x, (P.y || 0) + 1.6, P.z));
          P.rot = U.dampAngle(P.rot, yaw, 14, dt); P.syncModel();
          P.moveScale = 0.55; this.wasAiming = true;
          from = eye.clone().addScaledVector(fw, 2.3);
        } else {
          if (this.wasAiming) { this.wasAiming = false; rig.follow(); P.moveScale = 1; }
          from = V(P.x, (P.y || 0) + 1.5, P.z);
        }
        const hand = P.model.boneWorld('handR', V(0, 0, 0));
        this.tp.position.copy(hand); this.tp.lookAt(hand.clone().add(aiming ? dir : V(Math.sin(P.rot), -0.5, Math.cos(P.rot))));
        this.vm.visible = false; this.tp.visible = true;
      }
      const flash = this.model(this.cur).fp.userData.flash;
      if (flash) flash.opacity = Math.max(0, flash.opacity - dt * 14);
      // reloading
      const s = this.st();
      if (this.reloading) { this.reloading = Math.max(0, this.reloading - dt); if (!this.reloading) this.finishReload(); }
      else if (input.consume('KeyR') && (s.mag[this.cur] || 0) < g.mag && DV.Inventory.has(g.ammo)) this.startReload();
      // the trigger
      const pull = g.auto ? input.down('MouseLeft') : input.consume('MouseLeft');
      if (pull && !this.reloading) {
        if ((s.mag[this.cur] || 0) <= 0) { if (DV.Inventory.has(g.ammo)) this.startReload(); else if (input.consume('MouseLeft') || !g.auto) { DV.Audio.play('click', { volume: 0.6 }); DV.UI.notify('Empty. No ' + DV.Items.defs[g.ammo].name.toLowerCase() + '.', 'info'); } }
        else {
          const shot = DV.Handling.fire(h, dir);
          if (shot) this.shoot(from, shot, g);
        }
      }
      if (!g.auto) input.consume('MouseLeft');
      this.drawHud();
    },
    select(id) { if (this.cur === id) return; this.cur = id; this.st().cur = id; this.reloading = 0; if (this.drawn) this.dress(); },
    dress() {
      const m = this.model(this.cur);
      this.vm.clear(); this.vm.add(m.fp, this.arms);
      this.tp.clear(); this.tp.add(m.tp);
      const L = this.zone.lightAt ? this.zone.lightAt(DV.Player.x, DV.Player.z) : [1, 1, 1];
      DV.Arms.tint(this.vm, [Math.max(0.72, L[0] * 1.2), Math.max(0.72, L[1] * 1.2), Math.max(0.74, L[2] * 1.2)]);
    },
    draw() {
      if (!this.cur) return;
      this.drawn = true; this.dress();
      this.hud.classList.remove('hidden');
      DV.Audio.play('click', { volume: 0.5 });
      DV.Events.emit('gun:drawn', { id: this.cur });
      // a gun out where an officer can see it
      if (DV.Heat) DV.Heat.crime('brandish');
    },
    holster(quiet) {
      this.drawn = false; this.vm.visible = false; this.tp.visible = false; this.reloading = 0;
      const rig = DV.Game.rig; rig.sensMul = 1; DV.Player.moveScale = 1;
      if (rig.mode === 'fps' || this.wasAiming) { this.wasAiming = false; rig.follow(true); }
      this.fov(null);
      this.hud.classList.add('hidden');
      if (!quiet) DV.Audio.play('click', { volume: 0.35 });
    },
    fov(f) {
      const cam = DV.Game.camera; if (this._fov0 === undefined) this._fov0 = DV.Config.CAMERA.fov || cam.fov;
      const want = f === null ? this._fov0 : f;
      if (Math.abs(cam.fov - want) > 0.05) { cam.fov += (want - cam.fov) * (f === null ? 1 : 0.25); cam.updateProjectionMatrix(); }
    },
    startReload() { this.reloading = this.gun().reload; DV.Audio.play('click', { volume: 0.4 }); },
    finishReload() {
      const g = this.gun(), s = this.st(), have = DV.Inventory.count(g.ammo), need = g.mag - (s.mag[this.cur] || 0), n = Math.min(have, need);
      if (n > 0) { DV.Inventory.remove(g.ammo, n, true); s.mag[this.cur] = (s.mag[this.cur] || 0) + n; }
      DV.Audio.play('click', { volume: 0.6 });
    },

    /* ---------------- the shot ---------------- */
    shoot(from, shot, g) {
      const s = this.st(), P = DV.Player;
      s.mag[this.cur] = (s.mag[this.cur] || 0) - 1;
      DV.Audio.play(g.sound, { volume: 1 });
      const m = this.model(this.cur); if (m.fp.userData.flash) m.fp.userData.flash.opacity = 0.9;
      this.kick = 1; if (this.view === 'fps') this.vkick = (this.vkick || 0) + DV.Handling.kick(this.handle(this.cur)).pitch;
      DV.Game.rig.shake = Math.max(DV.Game.rig.shake || 0, DV.Handling.kick(this.handle(this.cur)).shake);
      this.last = { shot, hits: [] };
      // one ray a pellet: the scattergun's eight round the shot's line, from the gun's own stream
      const h = this.handle(this.cur);
      for (let k = 0; k < g.pellets; k++) {
        let d = shot.dir;
        if (g.pellets > 1) { const a = h.rng() * Math.PI * 2, r = Math.sqrt(h.rng()) * g.pelletSpread; d = DV.Handling.turn(shot.dir, Math.sin(a) * r, Math.cos(a) * r); }
        const hit = this.ray(from, d, 120);
        if (!hit) continue;
        this.puff(hit.point, !!hit.who);
        if (!hit.who) continue;
        const f = hit.t <= g.near ? 1 : hit.t >= g.far ? g.floor : U.lerp(1, g.floor, (hit.t - g.near) / (g.far - g.near));
        const skill = 1 + DV.Stats.skill('firearms') / 400;
        this.hurt(hit.who, g.dmg * f * (hit.head ? g.head : 1) * skill, { by: 'player', head: hit.head, dir: d });
        this.last.hits.push({ kind: hit.who.kind, head: hit.head, t: +hit.t.toFixed(2) });
      }
      DV.Stats.practice('firearms', 0.08);
      // the noise: people round about run, and the Order hears it
      this.alarm(P.x, P.z, 32);
      if (DV.Heat) DV.Heat.crime('gunfire');
      DV.Events.emit('gun:fired', { id: this.cur, hits: this.last.hits.length });
    },
    // everyone who can be hit near you: { kind 'civ' | 'order', ref, x, y, z, essential, owner, ... }
    targets() {
      const z = this.zone, P = DV.Player, out = [], near = (x, zz) => Math.abs(x - P.x) < 130 && Math.abs(zz - P.z) < 130;
      if (z.lives && z.lives.agents) for (const a of z.lives.agents.values()) if (!a.released && a.model && a.model.root.visible && near(a.x, a.z)) out.push({ kind: 'civ', ref: a, x: a.x, z: a.z, y: 0, owner: 'lives', app: a.model.app, name: a.name, f: a.f });
      if (z.streetLife && z.streetLife.peds) for (const p of z.streetLife.peds) if (p.model && p.model.root.visible && near(p.x, p.z)) out.push({ kind: 'civ', ref: p, x: p.x, z: p.z, y: 0, owner: 'peds', app: p.m && p.m.app, name: p.name, f: p.f });
      if (z.order) {
        for (const sq of z.order.squads) for (const m of sq.members) if (m.model && m.model.root.visible && near(m.x, m.z)) out.push({ kind: 'order', ref: m, x: m.x, z: m.z, y: 0, owner: 'squad', sq, app: m.app, name: m.name, sup: m.sup });
        for (const m of z.order.posts) if (m.model && m.model.root.visible && near(m.x, m.z)) out.push({ kind: 'order', ref: m, x: m.x, z: m.z, y: 0, owner: 'post', app: m.app, name: m.name, sup: m.sup });
      }
      if (DV.Interiors && DV.Interiors.built) for (const it of DV.Interiors.built) for (const a of it.people) if (a.model && a.model.root.visible) out.push({ kind: 'civ', ref: a, x: a.x, z: a.z, y: a.y || 0, owner: 'room', room: it, app: a.app, name: 'Someone' });
      // the people a story needs: hit, knocked down, up again
      if (DV.NPCs && DV.NPCs.all) for (const n of DV.NPCs.all) if (n.present && n.model && n.model.root.visible && (n.def.zone || 'testing_center') === z.id && near(n.x, n.z)) out.push({ kind: 'civ', ref: n, x: n.x, z: n.z, y: 0, owner: 'npc', essential: true, name: n.name });
      return out;
    },
    // what a ray meets first: a body (head or torso: a vertical capsule) or a wall (the zone's colliders)
    ray(o, d, range) {
      const wall = this.zone.colliders.raycast(o.x, o.y, o.z, d.x, d.y, d.z, range);
      let best = null, bt = wall;
      const hz = Math.hypot(d.x, d.z);
      for (const T of this.targets()) {
        // the head: a sphere; the body: a cylinder from the knees to the shoulders
        const hy = T.y + 1.6, ox = o.x - T.x, oy = o.y - hy, oz = o.z - T.z;
        const b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - 0.15 * 0.15, disc = b * b - c;
        if (disc >= 0) { const t = -b - Math.sqrt(disc); if (t > 0.1 && t < bt) { bt = t; best = { t, who: T, head: true }; } }
        if (hz < 1e-6) continue;
        const ux = d.x / hz, uz = d.z / hz, along = (T.x - o.x) * ux + (T.z - o.z) * uz, px = o.x + ux * along - T.x, pz = o.z + uz * along - T.z, dd = px * px + pz * pz;
        if (dd > 0.3 * 0.3) continue;
        const tH = (along - Math.sqrt(0.09 - dd)) / hz, y = o.y + d.y * tH;
        if (tH > 0.1 && tH < bt && y > T.y + 0.1 && y < T.y + 1.45) { bt = tH; best = { t: tH, who: T, head: false }; }
      }
      if (best) { best.point = o.clone().addScaledVector(d, best.t); return best; }
      if (wall < range) return { t: wall, who: null, point: o.clone().addScaledVector(d, wall) };
      return null;
    },
    hp0(T) { const H = WD().health; return T.kind === 'order' ? (T.sup ? H.sup : H.order) : H.civ; },
    hurt(T, n, how) {
      how = how || {};
      if (T.kind === 'order') n *= WD().health.armour;
      const cur = this.hp.has(T.ref) ? this.hp.get(T.ref) : this.hp0(T), left = cur - n;
      this.hitT = 0.35; DV.Audio.play('hitmark', { volume: 0.7 });
      if (left > 0) { this.hp.set(T.ref, left); this.flinch(T); if (how.by === 'player') this.witness(T, false); return left; }
      if (T.essential) { this.hp.set(T.ref, this.hp0(T)); this.knockDown(T); if (how.by === 'player') this.witness(T, false); return 0; }
      this.kill(T, how);
      return 0;
    },
    flinch(T) {
      const r = T.ref;
      if (T.owner === 'lives' || T.owner === 'peds') r.hurry = 60; // (hit, and running)
      if (T.kind === 'order' && DV.Heat) DV.Heat.crime('assault_order', T.x, T.z);
    },
    knockDown(T) {
      const r = T.ref;
      if (r.say) r.say(U.pick(['Ah! What are you doing?!', 'Stop! STOP!', 'You shot me!']), 3);
      r.downT = 4;
    },
    // somebody saw: the Order (it's their crime), and the dead person's House
    witness(T, killed) {
      if (!DV.Heat) return;
      if (T.kind === 'order') DV.Heat.crime(killed ? 'kill_order' : 'assault_order', T.x, T.z);
      else DV.Heat.crime(killed ? 'murder' : 'assault', T.x, T.z);
    },
    kill(T, how) {
      const z = this.zone, r = T.ref, s = this.st();
      this.hp.delete(r);
      const x = T.x, zz = T.z, y = T.y || 0, rot = (r.rot !== undefined ? r.rot : 0);
      // out of whatever had them
      try {
        if (T.owner === 'lives') z.lives.release(r);
        else if (T.owner === 'peds') { const i = z.streetLife.peds.indexOf(r); z.streetLife.releasePed(r); if (i >= 0) z.streetLife.peds.splice(i, 1); }
        else if (T.owner === 'squad') {
          const sq = T.sq, i = sq.members.indexOf(r); if (i >= 0) sq.members.splice(i, 1); z.order.release(r);
          if (!sq.members.length) { const k = z.order.squads.indexOf(sq); if (k >= 0) z.order.squads.splice(k, 1); } else if (sq.lead === r) sq.lead = sq.members[0];
        } else if (T.owner === 'post') { const i = z.order.posts.indexOf(r); if (i >= 0) z.order.posts.splice(i, 1); z.order.release(r); }
        else if (T.owner === 'room') { const i = T.room.people.indexOf(r); if (i >= 0) T.room.people.splice(i, 1); r.dispose(); }
      } catch (e) { console.warn('gunplay: release', e); }
      // where they fell
      if (T.app) {
        const m = DV.Character.create(T.app);
        m.root.position.set(x, y + 0.05, zz); m.root.rotation.y = rot + Math.PI / 2;
        m.animate(0.016, { action: 'lie', seatY: 0.12, speed: 0 });
        m.root.name = 'body';
        z.group.add(m.root);
        this.bodies.push({ model: m, t: 0, x, z: zz });
        if (this.bodies.length > 10) this.dropBody(this.bodies.shift());
      }
      if (how.by === 'player') {
        s.kills = (s.kills || 0) + 1;
        if (T.kind === 'order') s.killsOrder = (s.killsOrder || 0) + 1;
        else if (T.f && DV.Reputation) DV.Reputation.add(T.f === 'factionless' ? 'factionless' : T.f, -4, true);
        this.witness(T, true);
      }
      this.alarm(x, zz, 40);
      DV.Events.emit('gun:killed', { kind: T.kind, owner: T.owner, by: how.by });
    },
    dropBody(b) { if (b.model.root.parent) b.model.root.parent.remove(b.model.root); b.model.dispose(); },
    stepBodies(dt) {
      for (const b of this.bodies) { b.t += dt; b.model.animate(dt, { action: 'lie', seatY: 0.12, speed: 0 }); }
      // (the dead are taken away after a while, or when you're far off)
      const P = DV.Player;
      this.bodies = this.bodies.filter((b) => { const gone = b.t > 90 || Math.hypot(b.x - P.x, b.z - P.z) > 160; if (gone) this.dropBody(b); return !gone; });
    },
    // people round about run from it
    alarm(x, z, r) {
      const zn = this.zone;
      if (zn.lives && zn.lives.agents) for (const a of zn.lives.agents.values()) if (Math.hypot(a.x - x, a.z - z) < r) a.hurry = 60;
      if (zn.streetLife && zn.streetLife.peds) for (const p of zn.streetLife.peds) if (Math.hypot(p.x - x, p.z - z) < r) { if (!p.fled) { p.fled = true; p.pace *= 2.2; } }
    },
    // a puff where it struck: dust off a wall, red off somebody
    puff(p, flesh) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: flesh ? 0x8a1a14 : 0xb8b0a0, transparent: true, opacity: 0.9, depthWrite: false }));
      g.position.copy(p); g.name = 'impact';
      this.zone.group.add(g);
      this.fx.push({ g, t: 0 });
      if (this.fx.length > 24) { const o = this.fx.shift(); this.dropFx(o); }
    },
    dropFx(o) { if (o.g.parent) o.g.parent.remove(o.g); o.g.geometry.dispose(); o.g.material.dispose(); },
    stepFx(dt) {
      this.fx = this.fx.filter((o) => { o.t += dt; o.g.scale.setScalar(1 + o.t * 6); o.g.material.opacity = Math.max(0, 0.9 - o.t * 2.2); const done = o.t > 0.4; if (done) this.dropFx(o); return !done; });
    },
    drawHud() {
      const g = this.gun(), s = this.st();
      this.hud.querySelector('.gun-ammo .n').textContent = this.reloading ? 'reloading' : (s.mag[this.cur] || 0) + ' / ' + DV.Inventory.count(g.ammo);
      this.hud.querySelector('.gun-ammo .w').textContent = g.name;
      const hm = this.hud.querySelector('.hm'); hm.style.opacity = this.hitT > 0 ? Math.min(1, this.hitT / 0.12) : 0;
      this.hud.querySelector('.gun-cross').classList.toggle('hidden', this.view === 'tps' && !DV.Input.down('MouseRight'));
    },
  };

  const CSS = [
    '.gun-hud { position: absolute; inset: 0; pointer-events: none; }',
    '.gun-hud.hidden, .gun-cross.hidden { display: none; }',
    '.gun-cross { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; }',
    '.gun-cross i { position: absolute; left: 9px; top: 9px; width: 2px; height: 2px; background: #fff; box-shadow: 0 0 2px #000; }',
    '.gun-cross .hm { position: absolute; left: -8px; top: -8px; width: 36px; height: 36px; opacity: 0; background: linear-gradient(45deg, transparent 46%, #fff 46%, #fff 54%, transparent 54%) top left / 10px 10px no-repeat, linear-gradient(-45deg, transparent 46%, #fff 46%, #fff 54%, transparent 54%) top right / 10px 10px no-repeat, linear-gradient(-45deg, transparent 46%, #fff 46%, #fff 54%, transparent 54%) bottom left / 10px 10px no-repeat, linear-gradient(45deg, transparent 46%, #fff 46%, #fff 54%, transparent 54%) bottom right / 10px 10px no-repeat; }',
    // (left of the minimap, bottom right)
    '.gun-ammo { position: absolute; right: 214px; bottom: 22px; text-align: right; font: bold 20px "Trebuchet MS", sans-serif; color: #f0e2c0; text-shadow: 0 1px 2px #000; }',
    '.gun-ammo .w { display: block; font-size: 11px; letter-spacing: 2px; color: #c8b890; text-transform: uppercase; }',
  ].join('\n');

  DV.Gunplay = G;
})();
