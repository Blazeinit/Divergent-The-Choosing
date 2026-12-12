/* ==========================================================================
   OATHBOUND — when the Order shoots back. Your health in the open city
   (strength and resolve add to it; it comes back if you keep out of the
   line of fire a few seconds); the Order's officers drawing their pistols
   and firing once it's gone that far; and what happens when you go down.

   When it's lethal: once you've fired, or hurt or killed somebody, and while
   the Order's after you at heat 2 or more (heat 3 after a killing). At heat
   1 they still only run you down to arrest you (js/game/order.js 'chase').
   Then the chasing squads keep their distance and shoot (and the station's
   guards, if you're in their sight); each officer has a pistol out, a
   cooldown, and hits you more often close up, when you stand still, and
   less behind cover (they need a clear line to you).

   Down: the screen goes, and you wake on a cot at the Hale Street Clinic two
   hours later, a fee lighter, the Order having lost interest.

     DV.Firefight.lethal()            are they shooting?
     DV.Firefight.hurt(n, from)       you're hit
     DV.Firefight.officer(sq, m, dt)  an officer's turn to shoot (from js/game/order.js)
     DV.Firefight.update(dt)          the city's update
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const GUN_CRIMES = { gunfire: 1, assault: 1, murder: 2, assault_order: 1, kill_order: 2, brandish: 0 };
  const RANGE = 42, DMG = 13, COOL = [0.9, 1.5];

  const F = {
    hostile: 0, // (0: no; 1: shot at / hurt; 2: killed)
    hitT: 0, calmT: 0, downing: false,
    hpMax() { const S = DV.Stats; return Math.round(100 + S.attr('strength') * 4 + S.attr('resolve') * 4); },
    hp() { const P = DV.Player; if (P.hp === undefined || P.hp > this.hpMax()) P.hp = this.hpMax(); return P.hp; },
    lethal() {
      const h = DV.Heat ? DV.Heat.level : 0;
      return this.hostile > 0 && (h >= 2 || (this.hostile >= 2 && h >= 1));
    },
    init() {
      if (this._init) return; this._init = true;
      DV.Events.on('heat:changed', (e) => {
        if (e && e.level === 0) { this.hostile = 0; return; }
        const k = e && GUN_CRIMES[e.kind]; if (k) this.hostile = Math.max(this.hostile, k);
      });
      // (also on a crime that didn't change the level: a second murder while they're already at three)
      DV.Events.on('gun:killed', (e) => { if (e && e.by === 'player' && DV.Heat && DV.Heat.level) this.hostile = 2; });
      DV.Events.on('gun:fired', () => { if (DV.Heat && DV.Heat.level) this.hostile = Math.max(this.hostile, 1); });
      this.el = U.el('div', 'ff-hud', '<div class="ff-hp"><i></i></div><div class="ff-hit"></div>', DV.UI.root);
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    },
    hurt(n, from) {
      const P = DV.Player;
      if (this.downing || DV.Game.state !== 'playing') return;
      P.hp = this.hp() - n * (1 - Math.min(0.3, (DV.Perks ? DV.Perks.mod('armor.bullet') : 0)));
      this.hitT = 0.5; this.calmT = 0;
      DV.Game.rig.shake = Math.max(DV.Game.rig.shake || 0, 0.12);
      DV.Audio.play('punch', { volume: 0.5 });
      DV.Events.emit('player:hurt', { n, from });
      if (P.hp <= 0) this.down();
    },
    // an officer's turn: a pistol in hand, facing you, firing when it's ready and they can see you
    officer(sq, m, dt) {
      if (!this.lethal()) { if (m.gun) this.holster(m); m.aiming = false; return; }
      const P = DV.Player, d = Math.hypot(P.x - m.x, P.z - m.z);
      if (d > RANGE) { m.aiming = false; return; }
      const z = DV.World.current, clear = z.colliders.segmentClear(m.x, m.z, P.x, P.z, 1.45);
      if (!m.gun) { m.gun = DV.Arms.pistol(); m.model.attach('handR', m.gun).position.set(0, -0.05, 0.06); m.fireT = 0.6 + Math.random() * 0.8; }
      m.aiming = clear;
      if (!clear) return;
      m.rot = U.dampAngle(m.rot, Math.atan2(P.x - m.x, P.z - m.z), 10, dt);
      m.fireT = (m.fireT || 1) - dt;
      if (m.fireT > 0) return;
      m.fireT = COOL[0] + Math.random() * (COOL[1] - COOL[0]);
      DV.Audio.play('gunshot', { x: m.x, z: m.z, range: 60, volume: 0.8 });
      if (m.gun.userData.flash) m.gun.userData.flash.opacity = 0.9;
      // a hit more often close up and when you're standing still; less when you're crouched
      const sp = Math.hypot(P.vx || 0, P.vz || 0);
      const p = U.clamp(0.72 - d * 0.013 - sp * 0.05 - (P.crouched ? 0.12 : 0), 0.08, 0.75);
      if (Math.random() < p) this.hurt(DMG * (d < 12 ? 1 : U.lerp(1, 0.6, (d - 12) / 30)), m);
      else this.near(m);
    },
    holster(m) { if (m.gun) { m.model.detach(m.gun); m.gun = null; } },
    // a miss close by: the crack going past
    near(m) { DV.Audio.play('tick', { volume: 0.6 }); void m; },
    // down: the clinic, two hours later, the fee, and the Order having lost interest
    async down() {
      if (this.downing) return;
      this.downing = true;
      const G = DV.Game, P = DV.Player;
      DV.Events.emit('player:down', {});
      if (DV.Gunplay && DV.Gunplay.drawn) DV.Gunplay.holster(true);
      G.state = 'transition';
      DV.UI.fade(1, 900);
      await new Promise((r) => setTimeout(r, 1300));
      const fee = Math.min(DV.Wallet.get(), Math.max(5, Math.round(DV.Wallet.get() * 0.15)));
      if (fee > 0) DV.Wallet.spend(fee, 'the clinic');
      if (DV.Heat) { DV.Heat.level = 0; DV.Heat.unseen = 0; const o = DV.Heat.order && DV.Heat.order(); if (o) { o.callOff(); for (const sq of o.squads) for (const m of sq.members) this.holster(m); } DV.Events.emit('heat:changed', { level: 0 }); }
      this.hostile = 0;
      DV.Clock.advance(120);
      const S = DV.ShopData && DV.ShopData.get ? DV.ShopData.get('clinic') : null;
      const at = S ? [S.x + 2.2, S.z] : [87, -30];
      P.place(at[0], at[1], Math.PI / 2); G.rig.follow(true);
      P.hp = this.hpMax();
      G.state = 'playing';
      DV.UI.fade(0, 900);
      DV.UI.subtitle('', '[You wake on a cot at the Hale Street Clinic, two hours later, stitched and sore. The nurse has taken ' + fee + ' scrip for the trouble and says nothing at all about how you came in.]', 6);
      this.downing = false;
    },
    update(dt) {
      this.init();
      const P = DV.Player, max = this.hpMax();
      if (P.hp === undefined) P.hp = max;
      // back to full if you keep out of it a while
      this.calmT += dt;
      if (this.calmT > 5 && P.hp < max) P.hp = Math.min(max, P.hp + 10 * dt);
      this.hitT = Math.max(0, this.hitT - dt);
      // the bar (only when you're hurt or there's shooting), the red at the edges when hit
      const show = P.hp < max - 0.5 || this.lethal() || (DV.Gunplay && DV.Gunplay.drawn);
      this.el.classList.toggle('on', !!show && DV.Game.state === 'playing');
      this.el.querySelector('.ff-hp i').style.width = U.clamp(P.hp / max * 100, 0, 100) + '%';
      this.el.querySelector('.ff-hit').style.opacity = this.hitT > 0 ? Math.min(0.7, this.hitT * 1.6) : (P.hp < max * 0.3 ? 0.25 : 0);
      // the station's guards join in when it's lethal and you're in their sight
      const o = DV.Heat && DV.Heat.order ? DV.Heat.order() : null;
      if (o && o.posts) for (const m of o.posts) this.officer(null, m, dt);
      if (o && !this.lethal()) for (const sq of o.squads) for (const m of sq.members) if (m.gun) this.holster(m);
    },
  };

  const CSS = [
    '.ff-hud { position: absolute; inset: 0; pointer-events: none; }',
    '.ff-hp { position: absolute; left: 12px; bottom: 54px; width: 200px; height: 8px; background: rgba(0,0,0,0.55); border: 1px solid rgba(255,255,255,0.15); opacity: 0; transition: opacity 0.3s; }',
    '.ff-hud.on .ff-hp { opacity: 1; }',
    '.ff-hp i { display: block; height: 100%; width: 100%; background: linear-gradient(#c84a3a, #8a2a20); }',
    '.ff-hit { position: absolute; inset: 0; opacity: 0; box-shadow: inset 0 0 140px 40px rgba(150, 10, 0, 0.85); transition: opacity 0.1s; }',
  ].join('\n');

  DV.Firefight = F;
})();
