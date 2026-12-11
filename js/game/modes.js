/* ==========================================================================
   OATHBOUND — game modes, besides the story (Main menu → Modes).
   Each starts a fresh, unsaved run in the city: a Blank of no particular
   history, the Reading done, the gate open. Nothing in a mode touches your
   saves (DV.Save.write refuses while one is running); the bests and medals
   are kept in their own record (localStorage, 'oathbound_modes').

   HUNTED  The Lantern House has your name. From twenty to ten until dawn,
           in eight waves an hour apart (a minute each), the Order comes for
           you: the patrols, then the drones, then every squad in the sector.
           Break contact between waves (it scores), stay out of their hands.
           Caught: the run is over. Dawn: you made it.
   CHALLENGES  Straight to one thing, with a medal for it:
           the street runs (bronze, silver, gold against the clock),
           the Ring (a bout against any name on Moss Okafor's board),
           the Lantern Raid (a match on the pier, chalk-shot and all).

     DV.Modes.begin(kind, arg)  'hunted' | 'run' (course id) | 'ring' (rung) | 'raid'
     DV.Modes.current           the run in progress (or null)
     DV.Modes.update(dt)        the game loop
     DV.Modes.records()         { hunted: { best, waves, dawns }, runs: { id: { best, medal } }, ring: { wins: { rung: n } }, raid: { won, played } }
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const KEY = 'oathbound_modes';
  const WAVES = 8, WAVE_SECS = 60;
  const FIRST = ['Ari', 'Bram', 'Cass', 'Dell', 'Eda', 'Finn', 'Gale', 'Hob', 'Ivy', 'Jory', 'Kit', 'Lark', 'Mira', 'Noor', 'Oak', 'Pell', 'Quill', 'Rue', 'Sable', 'Teo'];
  const HOUSES = ['abnegation', 'erudite', 'candor', 'amity', 'dauntless'];
  const CALLS = ['Blank on the street — all units, Hale and Moor!', 'Drones up. Light them.', 'Every squad in the sector, converge!', 'Close the junctions. Nobody leaves the grid.', 'There! Under the high line!'];

  const M = {
    current: null,
    records() {
      let r = null;
      try { r = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { r = null; }
      r = r || {};
      r.hunted = r.hunted || { best: 0, waves: 0, dawns: 0 };
      r.runs = r.runs || {}; r.ring = r.ring || { wins: {} }; r.raid = r.raid || { won: 0, played: 0 };
      return r;
    },
    save(r) { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { /* (private window) */ } },

    /* ---------------- starting one ---------------- */
    // a fresh Blank, out of the Lantern House's gate; then the mode's own set-up
    begin(kind, arg) {
      this.end(null, true);
      DV.State.reset();
      const st = DV.State.data, pl = st.player, r = Math.random;
      pl.name = U.pick(FIRST); pl.sex = r() < 0.5 ? 'f' : 'm'; pl.upbringing = U.pick(HOUSES);
      pl.appearance = DV.Character.fromFaction('neutral', pl.sex, 'mode:' + pl.name + Math.floor(r() * 1e6));
      Object.assign(pl.attributes, { strength: 6, agility: 7, intelligence: 6, perception: 7, charisma: 6, resolve: 6 });
      st.aptitude.divergent = true;
      DV.Inventory.add('neutral_garments', 1, true);
      this.current = { kind, arg, t: 0, phase: 'starting' };
      document.body.classList.add('mode-run');
      DV.Menus.hideAll(); DV.Game.hideMenuFigures();
      if (DV.Reel) DV.Reel.stop(true);
      DV.Game.enterWorld(false);
      const go = () => {
        const c = this.current; if (!c || c.kind !== kind) return;
        if (DV.Game.state !== 'playing') { setTimeout(go, 200); return; }
        if (kind === 'raid') { this.setupRaid(c); return; }
        DV.Dev.jump('gate');
        const ready = () => {
          const z = DV.World.current, cc = this.current;
          if (!cc || cc !== c) return;
          if (!z || z.id !== 'testing_center' || !z.streetLife || DV.Game.state !== 'playing') { setTimeout(ready, 200); return; }
          if (kind === 'hunted') this.setupHunted(c);
          else if (kind === 'run') this.setupRun(c);
          else if (kind === 'ring') this.setupRing(c);
        };
        setTimeout(ready, 300);
      };
      setTimeout(go, 200);
      return true;
    },
    // the street pavement nearest (x, z)
    pave(x, z) { const p = DV.Activities && DV.Activities.snap ? DV.Activities.snap(x, z, 80) : null; return p || [x, z]; },

    /* ---------------- HUNTED ---------------- */
    setupHunted(c) {
      DV.Clock.skipTo(21 * 60 + 40);
      const [x, z] = this.pave(96, 380);
      DV.Player.place(x, z, 0); DV.Game.rig.follow(true);
      Object.assign(c, { phase: 'run', wave: 0, waveT: 6, contacts: 0, t: 0 });
      this.hud(true);
      DV.UI.notify('HUNTED — The Lantern House has your name. Stay free until dawn.', 'quest_fail');
      const fn = (e) => {
        if (this.current !== c || c.phase !== 'run') return;
        if (e.lost) { c.contacts++; DV.UI.notify('Contact broken. +150', 'quest'); }
        if (e.caught) { c.phase = 'caught'; setTimeout(() => this.finish(c, false), 3200); }
      };
      DV.Events.on('heat:changed', fn);
      c.off = () => DV.Events.off('heat:changed', fn);
    },
    wave(c) {
      c.wave++;
      if (c.wave > WAVES) { this.finish(c, true); return; }
      const o = DV.Order && DV.Order.active && DV.Order.active(), P = DV.Player;
      if (c.wave > 1) DV.Clock.skip(60); // (an hour a wave: twenty to ten to dawn)
      const heat = Math.min(3, 1 + Math.floor((c.wave - 1) / 2));
      DV.Heat.level = Math.max(DV.Heat.level, heat); DV.Heat.unseen = 0;
      if (o) {
        for (let i = 0; i < Math.min(4, c.wave - 1); i++) o.spawnSquad(P.x + (Math.random() - 0.5) * 60, P.z + (Math.random() - 0.5) * 60);
        o.chase(CALLS[(c.wave - 1) % CALLS.length]);
        for (const sq of o.squads) if (heat >= 3 || Math.random() < 0.5) sq.mode = 'chase';
      }
      DV.UI.notify('Wave ' + c.wave + ' of ' + WAVES + (heat >= 3 ? ' — every patrol in the sector' : heat >= 2 ? ' — the drones are up' : ''), 'quest_fail');
      if (DV.Audio) DV.Audio.play('radio', { volume: 1 });
      DV.Events.emit('modes:wave', { wave: c.wave, heat });
      c.waveT = WAVE_SECS;
    },
    score(c) { return Math.floor(c.t) * 10 + c.contacts * 150 + Math.max(0, c.wave - 1) * 200 + (c.dawn ? 1000 : 0); },

    /* ---------------- CHALLENGES ---------------- */
    setupRun(c) {
      const A = DV.Activities, cr = A && A.courses && A.courses[c.arg];
      if (!cr) { this.finish(c, false, 'That run isn\'t on the map.'); return; }
      DV.Clock.skipTo(14 * 60);
      DV.Player.place(cr.pts[0][0], cr.pts[0][1], Math.atan2(cr.pts[1][0] - cr.pts[0][0], cr.pts[1][1] - cr.pts[0][1]));
      DV.Game.rig.follow(true);
      c.phase = 'run';
      A.startRun(c.arg);
    },
    setupRing(c) {
      const Pt = DV.Pastimes, s = DV.State.data.world;
      DV.Clock.skipTo(20 * 60);
      if (!Pt || !Pt.ring) { this.finish(c, false, 'The Ring isn\'t set up tonight.'); return; }
      const p = s.pastimes || (s.pastimes = {}), ring = p.ring || (p.ring = { rung: 0, won: 0, lost: 0 });
      ring.rung = c.arg || 0;
      DV.Wallet.add(40, 'the stake');
      DV.Player.place(Pt.ring.x + 3, Pt.ring.z - 2, 0); DV.Game.rig.follow(true);
      c.phase = 'run';
      const after = Pt.after.bind(Pt);
      Pt.after = (n, res) => { Pt.after = after; after(n, res); if (this.current === c) setTimeout(() => this.finish(c, !!(res && res.winner === 'player')), 1500); };
      if (!Pt.bout()) { Pt.after = after; this.finish(c, false, 'Moss Okafor won\'t take a bout right now.'); }
    },
    setupRaid(c) {
      if (!DV.CTF) { this.finish(c, false, 'No raid tonight.'); return; }
      c.phase = 'run';
      DV.CTF.devStart({ play: true });
    },

    /* ---------------- every frame ---------------- */
    update(dt) {
      const c = this.current;
      if (!c || c.phase === 'starting' || c.phase === 'over') return;
      if (DV.Game.state !== 'playing' && c.phase === 'run' && c.kind === 'hunted') return;
      if (c.kind === 'hunted' && c.phase === 'run') {
        c.t += dt; c.waveT -= dt;
        if (c.waveT <= 0) this.wave(c);
        this.hudText(c);
      } else if (c.kind === 'run' && c.phase === 'run') {
        if (!DV.Activities.run) { const w = DV.State.data.world, b = w.acts && w.acts.runs ? w.acts.runs[c.arg] : null; this.finish(c, !!(b && b.medal), null, b); }
      } else if (c.kind === 'raid' && c.phase === 'run') {
        const s = DV.CTF.st();
        if (s.done) this.finish(c, !!s.won);
      }
    },

    /* ---------------- the end of one ---------------- */
    finish(c, ok, why, extra) {
      if (!c || c.phase === 'over') return;
      c.phase = 'over';
      if (c.off) { c.off(); c.off = null; }
      const R = this.records(), lines = [];
      let title = ok ? 'DONE' : 'OVER';
      if (c.kind === 'hunted') {
        if (ok) c.dawn = true;
        const sc = this.score(c), prev = R.hunted.best;
        R.hunted.best = Math.max(prev, sc); R.hunted.waves = Math.max(R.hunted.waves, Math.min(WAVES, c.wave)); if (ok) R.hunted.dawns++;
        title = ok ? 'DAWN — YOU MADE IT' : 'TAKEN';
        lines.push('Survived ' + Math.floor(c.t / 60) + ':' + String(Math.floor(c.t % 60)).padStart(2, '0') + ' · wave ' + Math.min(WAVES, c.wave) + ' of ' + WAVES + ' · contact broken ' + c.contacts + ' time' + (c.contacts === 1 ? '' : 's'));
        lines.push('Score ' + sc + (sc > prev ? ' — a new best' : ' · best ' + prev));
        this.hud(false);
      } else if (c.kind === 'run') {
        const b = extra || {}, id = c.arg, cur = R.runs[id] || { best: 1e9, medal: null }, rank = { gold: 3, silver: 2, bronze: 1 };
        if (b.best) cur.best = Math.min(cur.best, b.best);
        if (b.medal && (!cur.medal || rank[b.medal] > rank[cur.medal])) cur.medal = b.medal;
        R.runs[id] = cur;
        title = b.medal ? b.medal.toUpperCase() : 'NO MEDAL';
        lines.push(why || ('Best ' + (cur.best < 1e9 ? cur.best.toFixed(1) + ' s' : '—') + (cur.medal ? ' · ' + cur.medal : '')));
      } else if (c.kind === 'ring') {
        const w = R.ring.wins; if (ok) w[c.arg || 0] = (w[c.arg || 0] || 0) + 1;
        title = ok ? 'THE PURSE IS YOURS' : 'DOWN';
        lines.push(why || (ok ? 'You beat ' + this.ringName(c.arg) + '.' : this.ringName(c.arg) + ' had the better of you.'));
      } else if (c.kind === 'raid') {
        R.raid.played++; if (ok) R.raid.won++;
        title = ok ? 'THEIR LANTERN IS YOURS' : 'THEY TOOK YOURS';
        lines.push('Raids won: ' + R.raid.won + ' of ' + R.raid.played);
      }
      this.save(R);
      DV.Events.emit('modes:over', { kind: c.kind, ok, title });
      this.results(title, lines, c);
    },
    ringName(rung) { const B = DV.PastimeData && DV.PastimeData.BOUTS; const n = B && B.ladder[rung || 0]; return n ? n.name : 'your opponent'; },
    // left some other way (the pause menu's quit, a new game, a load): the run is just over, no record
    drop() {
      document.body.classList.remove('mode-run');
      const cur = this.current; if (!cur) return;
      if (cur.off) { cur.off(); cur.off = null; }
      this.hud(false);
      if (this.resEl) { this.resEl.remove(); this.resEl = null; }
      this.current = null;
    },
    end(c, quiet) {
      document.body.classList.remove('mode-run');
      const cur = this.current;
      if (!cur) return;
      if (cur.off) { cur.off(); cur.off = null; }
      this.hud(false);
      if (this.resEl) { this.resEl.remove(); this.resEl = null; }
      this.current = null;
      if (!quiet) DV.Game.quitToMenu();
    },

    /* ---------------- the HUD and the results ---------------- */
    hud(on) {
      if (!on) { if (this.hudEl) { this.hudEl.remove(); this.hudEl = null; } return; }
      if (this.hudEl) return;
      const d = document.createElement('div');
      d.id = 'modehud';
      d.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);padding:6px 16px;background:rgba(20,14,10,0.78);border:1px solid #8a6a3a;color:#f0e2c4;font:600 14px Georgia,serif;letter-spacing:0.06em;z-index:40;pointer-events:none;white-space:nowrap';
      (DV.UI.root || document.body).appendChild(d);
      this.hudEl = d;
    },
    hudText(c) {
      if (!this.hudEl) return;
      const t = Math.floor(c.t), mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, '0');
      this.hudEl.textContent = 'HUNTED · wave ' + Math.max(1, Math.min(WAVES, c.wave)) + '/' + WAVES + ' · ' + mm + ':' + ss + ' · next in ' + Math.max(0, Math.ceil(c.waveT)) + 's · contact broken ' + c.contacts + ' · score ' + this.score(c);
    },
    results(title, lines, c) {
      if (this.resEl) this.resEl.remove();
      const d = document.createElement('div');
      d.id = 'moderesults';
      d.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);z-index:60';
      d.innerHTML = '<div style="min-width:360px;padding:22px 28px;background:#1c1510;border:1px solid #a07a40;color:#f0e2c4;font-family:Georgia,serif;text-align:center">' +
        '<div class="ttl" style="font-size:24px;letter-spacing:0.1em;margin-bottom:10px"></div><div class="ln" style="font-size:15px;line-height:1.6;margin-bottom:16px"></div>' +
        '<span class="btn again" style="margin-right:10px">Again</span><span class="btn menu">Main Menu</span></div>';
      d.querySelector('.ttl').textContent = title;
      d.querySelector('.ln').innerHTML = lines.map((l) => U.esc(l)).join('<br>');
      d.querySelector('.again').onclick = () => { const k = c.kind, a = c.arg; this.end(null, true); this.begin(k, a); };
      d.querySelector('.menu').onclick = () => this.end(null, false);
      (DV.UI.root || document.body).appendChild(d);
      this.resEl = d;
      if (DV.Input && DV.Input.releasePointer) DV.Input.releasePointer();
      try { document.exitPointerLock && document.exitPointerLock(); } catch (e) { /* */ }
    },
  };
  DV.Modes = M;
})();
