/* ==========================================================================
   DIVERGENT — things to do in the city (Morrowind's odd jobs, a sandbox's side
   activities), and what the story lets you do when (js/data/activities.js):
   - Street runs: chalk arrows on four lamp posts. Start one and run its line of
     ribboned checkpoints against the clock; bronze, silver, gold, your best kept.
   - Relics of the old city: twenty things from before the Fence, glinting on the
     pavements. Each goes in the Codex; Ned Calder by Gaines' Repairs buys them.
   - The snatch: by day, now and then, someone near you has their bag taken by a
     hungry factionless boy who runs. Catch him (get to him), then take the bag
     back or let him keep it; take it back to its owner, or keep it yourself.
   - The night work, from Act III (once the Order starts sweeping the grey street):
     Hester Quaile's three doors after nine, under the drones; and the Office's
     five drone masts, whose feed can be cut at night. Before then Hester has
     nothing for you, and a mast is just a mast.
   All of it opens once the city is yours (DV.CityQuests.free): after results day.
     DV.Activities.attach(zone, city, life)   the city, before DV.CityQuests.attach
     DV.Activities.act3() / night()           the gates
     DV.Activities.startRun(id) / run         QA
     DV.Activities.snatch(force)              QA: start one now (near you)
     DV.Activities.docs()                     the Codex page
   Saved in DV.State.data.world.acts.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const D = () => DV.ActivityData;

  const st = () => {
    const w = DV.State.data.world || (DV.State.data.world = {});
    const a = w.acts || (w.acts = {});
    a.runs = a.runs || {}; a.relics = a.relics || {}; a.sold = a.sold || {};
    a.snatch = a.snatch || { caught: 0, returned: 0, let: 0, kept: 0, lost: 0 };
    a.night = a.night || { cur: null, n: 0 }; a.masts = a.masts || {};
    return a;
  };
  const free = () => DV.CityQuests && DV.CityQuests.free();
  const mins = () => DV.Clock.minutes();
  const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
  const outside = () => { const z = DV.World.current, P = DV.Player; if (!z || !z.roomAt) return true; const r = z.roomAt(P.x, P.z); return !r || r.exterior; };

  const Act = {
    zone: null,
    run: null, // the run you're on: { id, pts, i, t, medals }
    sn: null, // the snatch going on: { thief, victim, phase, ... }
    snT: 90, // (the first one: not straight away)

    /* ---------------- the gates ---------------- */
    // the Order's sweeps begin with the seventh circle: Act III
    act3() { const C = DV.Campaign; return !!(C && C.done && (C.done('camp_x1') || DV.State.flag('acts_act3'))); },
    night() { const m = mins(); return m >= 21 * 60 || m < 5 * 60; },

    /* ---------------- places: on the nearest pavement ---------------- */
    snap(x, z, far) {
      const life = this.zone && this.zone.streetLife, W = life && life.walk;
      if (!W) return [x, z];
      let best = null, bd = far || 70;
      for (const e of W.edgesNear(x, z, bd)) {
        const E = W.edges[e]; if (E.cross) continue;
        const A = W.nodes[E.a], B = W.nodes[E.b];
        // the nearest point on this lane
        const dx = B.x - A.x, dz = B.z - A.z, L2 = dx * dx + dz * dz || 1;
        const t = U.clamp(((x - A.x) * dx + (z - A.z) * dz) / L2, 0.1, 0.9);
        const px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(px - x, pz - z);
        if (d < bd) { bd = d; best = [px, pz]; }
      }
      return best;
    },

    /* ---------------- the page in the Codex ---------------- */
    docs() {
      const S = st(), R = D().RUNS, out = [];
      const runs = R.map((r) => { const b = S.runs[r.id]; return '• ' + r.title + ' (' + r.sector + '): ' + (b ? fmt(b.best) + (b.medal ? ', ' + b.medal : '') : 'not run'); }).join('\n');
      const found = Object.keys(S.relics).length, total = (this.relicSpots || D().RELICS).length;
      const s = S.snatch;
      let text = 'STREET RUNS — chalk arrows on a lamp post. Touch the ribbons in order.\n' + runs +
        '\n\nRELICS OF THE OLD CITY — ' + found + ' of ' + total + ' found' + (found ? ': ' + D().RELICS.filter((r) => S.relics[r.id]).map((r) => r.name).join(', ') : '') + '. Ned Calder buys them, by Gaines\' Repairs in the ruins.' +
        '\n\nTHE STREET — thieves caught: ' + s.caught + ', bags returned: ' + s.returned + ', let go: ' + s.let + '.';
      text += this.act3()
        ? '\n\nTHE NIGHT WORK — Hester Quaile on California Avenue, after nine: doors done ' + S.night.n + '. The Office\'s drone masts: feed cut ' + Object.keys(S.masts).length + ' time(s).'
        : '\n\nTHE NIGHT WORK — nothing yet. The city still sleeps at nine and wakes at six, and nobody needs carrying for.';
      if (DV.Pastimes) text += DV.Pastimes.lines();
      out.push({ id: 'acts_journal', cat: 'city', title: 'Things to Do in the City', text });
      for (const r of D().RELICS) if (S.relics[r.id]) out.push({ id: 'relic_' + r.id, cat: 'city', title: 'Relic: ' + r.name.replace(/^an? /, ''), text: r.note });
      return out;
    },

    /* ---------------- registration: people, talk, a quest ---------------- */
    register() {
      if (this._reg) return;
      this._reg = true;
      const me = this, N = D().NED, H = D().HESTER;
      for (const o of [N, H]) DV.NPCData.add({ id: o.id, name: o.name, age: o.age, sex: o.sex, faction: o.faction, title: o.title, personality: o.personality, role: 'city', tier: 2, zone: 'testing_center', lazy: true, when: () => false, access: [], dialogue: o.id === N.id ? 'acts:ned' : 'acts:hester' });
      DV.CityQuests.person(N.id, { at: N.at, act: 'idle', when: () => { const m = mins(); return m >= 8 * 60 && m < 21 * 60; }, barks: ['Old things! Bought, not sold.', 'Anything from before? Anything at all?'] });
      // (Hester's on her step in the evening, before Act III too: she just has nothing for you)
      DV.CityQuests.person(H.id, { at: H.at, act: 'idle', when: () => { const m = mins(); return m >= 18 * 60 || m < 2 * 60; }, barks: ['Evening.', 'Mind how you go.'], barkIf: () => !me.act3() });

      DV.DialogueDB.add('acts:ned', {
        nodes: {
          start: {
            text: (c) => N.greet[c.firstTime ? 0 : 1],
            choices: () => {
              const have = me.unsold(), out = [];
              if (have.length) out.push({ text: 'I found some things. [' + have.length + ' relic' + (have.length > 1 ? 's' : '') + ']', to: 'sell' });
              out.push({ text: 'What sort of old things?', to: 'what' });
              out.push({ text: 'Why keep any of it?', to: 'lore' });
              out.push({ text: 'Goodbye.', end: true });
              return out;
            },
          },
          what: { text: 'Things from before. A coin with a face on it. A ticket. A toy. They turn up where the ground\'s been dug or a wall\'s come down, and they catch the light. Keep your eyes on the pavement. Twenty, I reckon, worth having, this side of the Fence.', choices: [{ text: 'I\'ll look.', to: 'start' }] },
          lore: { text: N.lore, choices: [{ text: '...', to: 'start' }] },
          sell: {
            text: () => { const r = me.sell(); return r.all ? N.done : r.n ? 'Ah. ' + r.names + '. ' + (r.n > 1 ? 'Those are' : 'That\'s') + ' worth ' + r.pay + ' scrip to me, and you\'ll take it, because nobody else will give you one.' : 'Nothing I haven\'t got.'; },
            choices: [{ text: 'Thanks, Ned.', to: 'start' }],
          },
        },
      });

      DV.QuestDB.add({
        id: 'night_doors', title: 'Three Doors', type: 'side', giver: H.id,
        summary: 'Hester Quaile knows which doors on the grey street have someone behind them the Order wants. After nine, leave what she gives you on three steps, and don\'t run from the drones.',
        startText: 'Hester gave you three things to leave on three steps.',
        objectives: [
          { id: 'drops', text: () => me.nightText(), target: () => me.nightTarget() },
          { id: 'report', text: 'Go back to Hester Quaile', hidden: true, target: { npc: H.id } },
        ],
        rewards: { xp: 40 },
        completeText: 'Three families on the grey street will eat tonight, and never know your name.',
      });
      DV.DialogueDB.add('acts:hester', {
        nodes: {
          start: {
            text: (c) => {
              if (!me.act3()) return H.before[c.firstTime ? 0 : 1];
              const n = st().night;
              if (n.cur && n.cur.done) return 'Back. Sit a moment. Tell me.';
              if (n.cur) return 'You still have ' + me.left().map((d) => d.what).join(' and ') + '. After nine. Don\'t run.';
              return H.greet;
            },
            choices: () => {
              const out = [], n = st().night;
              if (me.act3()) {
                if (n.cur && n.cur.done) out.push({ text: 'All three steps. Nobody saw.', to: 'thanks', effect: () => me.nightTurnIn() });
                else if (!n.cur) out.push({ text: 'What do you need carried?', to: 'brief' });
              }
              out.push({ text: 'Why are you doing this?', to: 'lore' });
              out.push({ text: 'Goodbye.', end: true });
              return out;
            },
          },
          brief: { text: H.brief, choices: [{ text: 'Give them to me.', to: 'took', effect: () => me.nightAccept() }, { text: 'Not tonight.', to: 'start' }] },
          took: { text: 'There. The medicine first — it matters most. God keep you.', choices: [{ text: 'I\'ll be back.', end: true }] },
          thanks: { text: () => H.thanks[(st().night.n - 1) % H.thanks.length], choices: [{ text: '...', end: true }] },
          lore: { text: H.lore, choices: [{ text: '...', to: 'start' }] },
        },
      });
    },

    /* ---------------- the city: place it all ---------------- */
    attach(zone, city, life) {
      this.zone = zone;
      this.register();
      const me = this, R = D();
      // the runs: a start post each (where there's a pavement for them)
      this.courses = {};
      for (const r of R.RUNS) {
        const pts = r.pts.map(([x, z]) => this.snap(x, z)).filter(Boolean);
        if (pts.length < 3) continue;
        let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
        L *= 1.18; // (the corners)
        const medals = { gold: L / 4.6, silver: L / 3.9, bronze: L / 3.2 };
        this.courses[r.id] = { r, pts, L, medals };
        const [sx, sz] = pts[0];
        DV.CityQuests.object('run_' + r.id, {
          x: sx, z: sz, y: 1.0, radius: 1.8, kind: 'action', label: 'Start the run',
          get name() { const b = st().runs[r.id]; return r.title + (b ? ' — best ' + fmt(b.best) + (b.medal ? ' (' + b.medal + ')' : '') : ''); },
          cond: () => !me.run && !me.sn,
          onUse: () => me.startRun(r.id),
          mesh(M) {
            // a ribboned post with the arrows chalked at its foot
            M.box(0, 0.75, 0, 0.08, 1.5, 0.08, [0.3, 0.3, 0.32]);
            M.box(0.12, 1.32, 0, 0.22, 0.26, 0.02, [0.85, 0.32, 0.18]);
            M.flat(-0.5, -0.12, 0.5, 0.12, 0.02, [0.82, 0.8, 0.74]);
            M.flat(0.36, -0.28, 0.5, 0.28, 0.021, [0.82, 0.8, 0.74]);
          },
        });
      }
      // the relics: glinting where they lie
      this.relicSpots = [];
      R.RELICS.forEach((rl, i) => {
        const p = this.snap(rl.at[0], rl.at[1]);
        if (!p) return;
        // (to the side of the walking line, where something dropped would end up)
        const q = [p[0] + Math.cos(i * 2.3) * 0.9, p[1] + Math.sin(i * 2.3) * 0.9];
        this.relicSpots.push({ id: rl.id, x: q[0], z: q[1] });
        DV.CityQuests.object('relic_' + rl.id, {
          x: q[0], z: q[1], y: 0.3, radius: 1.5, kind: 'action', label: 'Pick up', name: 'Something glinting',
          show: () => !st().relics[rl.id] && Math.hypot(DV.Player.x - q[0], DV.Player.z - q[1]) < 45,
          cond: () => !st().relics[rl.id],
          onUse: () => me.pickRelic(rl.id),
          rot: i * 0.7,
          mesh(M) { M.box(0, 0.03, 0, 0.22, 0.06, 0.14, [0.62, 0.52, 0.3]); M.box(0.05, 0.07, 0, 0.06, 0.02, 0.06, [1.3, 1.2, 0.9], { emit: true }); },
        });
      });
      // the masts
      this.mastSpots = {};
      for (const m of R.MASTS) {
        const p = this.snap(m.at[0], m.at[1]);
        if (!p) continue;
        this.mastSpots[m.id] = p;
        DV.CityQuests.object('mast_' + m.id, {
          x: p[0], z: p[1], y: 1.2, radius: 1.6, kind: 'action', label: 'Cut the feed', name: 'Order drone mast',
          cond: () => me.act3() && me.night() && st().masts[m.id] !== DV.Clock.day(),
          onUse: () => me.cutMast(m),
          mesh(M) {
            const steel = [0.24, 0.25, 0.28];
            M.box(0, 3, 0, 0.16, 6, 0.16, steel);
            M.box(0, 6.1, 0, 0.9, 0.12, 0.9, steel);
            M.box(0, 6.25, 0, 0.5, 0.14, 0.5, [0.16, 0.17, 0.19]);
            M.box(0, 6.4, 0, 0.12, 0.12, 0.12, [0.3, 0.55, 1.3], { emit: true });
            M.box(0.12, 1.1, 0, 0.1, 0.4, 0.26, [0.2, 0.36, 0.62]);
          },
        });
      }
      // Ned and Hester on the nearest pavement to where they stand
      for (const o of [R.NED, R.HESTER]) { const p = this.snap(o.at[0], o.at[1], 20); if (p) DV.CityQuests.people[o.id].at = [p[0], p[1], o.at[2]]; }
      this.nightSpots = R.HESTER.drops.map((d) => this.snap(d.to[0], d.to[1]) || d.to);
      // the night drops: whichever is next, on its step
      zone.interactables.push({
        id: 'acts_night_drop', kind: 'action', follows: true, y: 0.8, radius: 2.4,
        get x() { const d = me.nextDrop(); return d ? d.x : 1e9; },
        get z() { const d = me.nextDrop(); return d ? d.z : 1e9; },
        label: 'Leave it on the step',
        get name() { const d = me.nextDrop(); return d ? d.house : ''; },
        cond: () => !!me.nextDrop() && me.night(),
        onUse: () => me.drop(),
      });
      // the snatch: the thief, once caught; the owner, once you've the bag
      zone.interactables.push({
        id: 'acts_thief', kind: 'action', follows: true, y: 1.2, radius: 2.0,
        get x() { return me.sn && me.sn.thief ? me.sn.thief.x : 1e9; },
        get z() { return me.sn && me.sn.thief ? me.sn.thief.z : 1e9; },
        label: 'Talk', name: 'The thief',
        cond: () => !!(me.sn && me.sn.phase === 'caught'),
        onUse: () => DV.Dialogue.startScene('acts_thief', { speaker: 'The thief', faction: 'factionless' }),
      });
      zone.interactables.push({
        id: 'acts_victim', kind: 'action', follows: true, y: 1.2, radius: 2.0,
        get x() { return me.sn && me.sn.victim ? me.sn.victim.x : 1e9; },
        get z() { return me.sn && me.sn.victim ? me.sn.victim.z : 1e9; },
        label: 'Give it back', get name() { return me.sn ? me.sn.vName : ''; },
        cond: () => !!(me.sn && me.sn.phase === 'bag'),
        onUse: () => me.giveBack(),
      });
      this.snatchTalk();
      return { update: (dt) => this.update(dt) };
    },

    /* ---------------- the runs ---------------- */
    startRun(id) {
      const c = this.courses && this.courses[id];
      if (!c || this.run) return false;
      this.run = { id, c, i: 1, t: -3, cd: 3 };
      DV.UI.notify(c.r.title + ': ' + c.r.chalk, 'quest');
      this.hud(true);
      this.beacon(true);
      return true;
    },
    stopRun(why) {
      if (!this.run) return;
      if (why) DV.UI.notify(why, 'info');
      this.run = null;
      this.hud(false);
      this.beacon(false);
      if (DV.Waypoint && DV.Waypoint.clear) DV.Waypoint.clear();
    },
    finishRun() {
      const R = this.run, c = R.c, t = R.t, S = st();
      const medal = t <= c.medals.gold ? 'gold' : t <= c.medals.silver ? 'silver' : t <= c.medals.bronze ? 'bronze' : null;
      const prev = S.runs[c.r.id] || { best: 1e9, medal: null };
      const rank = { gold: 3, silver: 2, bronze: 1 }, pay = { gold: 25, silver: 15, bronze: 8 };
      const better = medal && (!prev.medal || rank[medal] > rank[prev.medal]);
      S.runs[c.r.id] = { best: Math.min(prev.best, t), medal: better ? medal : prev.medal, n: (prev.n || 0) + 1 };
      DV.UI.notify(c.r.title + ' — ' + fmt(t) + (medal ? ' · ' + medal.toUpperCase() : ' · no medal (bronze is ' + fmt(c.medals.bronze) + ')') + (t < prev.best && prev.best < 1e9 ? ' · a new best' : ''), 'quest');
      if (better) {
        DV.Wallet.add(pay[medal] - (prev.medal ? pay[prev.medal] : 0), c.r.title + ', ' + medal);
        DV.Stats.addXP(medal === 'gold' ? 30 : 15);
      }
      DV.Stats.practice('athletics', 1);
      DV.Events.emit('acts:run', { id: c.r.id, t, medal });
      this.stopRun();
    },
    updateRun(dt) {
      const R = this.run, c = R.c, P = DV.Player;
      if (DV.Dialogue && DV.Dialogue.isActive()) return;
      if (R.t < 0) {
        const before = Math.ceil(-R.t);
        R.t += dt;
        const now = Math.ceil(-R.t);
        if (now !== before && now > 0) DV.UI.notify(String(now), 'info');
        if (R.t >= 0) { DV.UI.notify('GO!', 'quest'); R.t = 0; this.aim(); }
        this.hudText(c.r.title + '  ' + (R.t < 0 ? Math.ceil(-R.t) : 'GO'));
        return;
      }
      R.t += dt;
      const [tx, tz] = c.pts[R.i];
      if (Math.hypot(P.x - tx, P.z - tz) < 3.6) {
        R.i++;
        if (R.i >= c.pts.length) { this.finishRun(); return; }
        DV.Audio && DV.Audio.play && DV.Audio.play('click');
        this.aim();
      }
      if (R.t > c.medals.bronze * 1.8) { this.stopRun('Too slow: the ribbons will be there tomorrow.'); return; }
      this.hudText(c.r.title + '  ' + fmt(R.t) + '   ' + R.i + '/' + (c.pts.length - 1) + '   gold ' + fmt(c.medals.gold));
    },
    aim() {
      const R = this.run, [x, z] = R.c.pts[R.i];
      if (DV.Waypoint) DV.Waypoint.set(x, z);
      if (this.beaconMesh) this.beaconMesh.position.set(x, 0, z);
    },
    beacon(on) {
      if (on && !this.beaconMesh) {
        const g = new THREE.CylinderGeometry(1.4, 1.4, 7, 24, 1, true); g.translate(0, 3.5, 0);
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, fog: true }));
        m.frustumCulled = false;
        this.beaconMesh = m;
      }
      if (!this.beaconMesh) return;
      if (on && this.zone) { this.zone.group.add(this.beaconMesh); this.beaconMesh.position.set(1e5, 0, 1e5); } else if (this.beaconMesh.parent) this.beaconMesh.parent.remove(this.beaconMesh);
    },
    hud(on) {
      if (on && !this.hudEl) {
        const el = document.createElement('div');
        el.id = 'acts-hud';
        el.style.cssText = 'position:absolute;top:12%;left:50%;transform:translateX(-50%);padding:6px 14px;background:rgba(10,10,12,.62);border:1px solid rgba(255,190,110,.5);color:#ffd9a0;font:600 15px/1.2 monospace;letter-spacing:.06em;pointer-events:none;z-index:30;text-shadow:0 1px 2px #000';
        this.hudEl = el;
      }
      if (!this.hudEl) return;
      if (on) (DV.UI.root || document.body).appendChild(this.hudEl); else if (this.hudEl.parentNode) this.hudEl.parentNode.removeChild(this.hudEl);
    },
    hudText(t) { if (this.hudEl && this.hudEl.textContent !== t) this.hudEl.textContent = t; },

    /* ---------------- relics ---------------- */
    // the nearest one you haven't picked up, within 30 m: a glint that comes and goes (one sprite)
    glint() {
      const P = DV.Player, S = st();
      let best = null, bd = 30;
      if (free() && outside()) for (const r of this.relicSpots || []) { if (S.relics[r.id]) continue; const d = Math.hypot(r.x - P.x, r.z - P.z); if (d < bd) { bd = d; best = r; } }
      if (!best) { if (this.glintSp) this.glintSp.visible = false; return; }
      if (!this.glintSp) {
        this.glintSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: DV.StreetKit.glowTexture(), color: 0xfff0c8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
        this.zone.group.add(this.glintSp);
      }
      const t = performance.now() / 1000, k = Math.max(0, Math.sin(t * 2.6)) ** 6;
      this.glintSp.visible = true;
      this.glintSp.position.set(best.x, 0.16, best.z);
      this.glintSp.scale.setScalar(0.25 + 0.75 * k);
      this.glintSp.material.opacity = 0.35 + 0.65 * k;
    },
    pickRelic(id) {
      const S = st(), r = D().RELICS.find((x) => x.id === id);
      if (!r || S.relics[id]) return;
      S.relics[id] = DV.Clock.day();
      const n = Object.keys(S.relics).length, total = this.relicSpots.length;
      DV.UI.notify('You found ' + r.name + '. (' + n + ' of ' + total + ' relics of the old city.)', 'item');
      DV.Stats.addXP(8);
      if (n === 1) setTimeout(() => DV.UI.notify('Ned Calder, by Gaines\' Repairs in the ruins, buys old things.', 'info'), 2600);
      DV.Events.emit('acts:relic', { id, n });
    },
    unsold() { const S = st(); return D().RELICS.filter((r) => S.relics[r.id] && !S.sold[r.id]); },
    sell() {
      const S = st(), have = this.unsold();
      if (!have.length) return { n: 0 };
      let pay = 0;
      for (const r of have) { S.sold[r.id] = true; pay += D().NED.price(Object.keys(S.sold).length); }
      DV.Wallet.add(pay, 'Ned Calder');
      const all = Object.keys(S.sold).length >= this.relicSpots.length;
      if (all && !DV.State.flag('acts_ned_map')) { DV.State.setFlag('acts_ned_map'); DV.Stats.addXP(60); DV.Reputation.add('factionless', 4); }
      const names = have.map((r) => r.name);
      return { n: have.length, pay, all, names: names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0] };
    },

    /* ---------------- the snatch ---------------- */
    snatchTalk() {
      const me = this, T = D().SNATCH;
      DV.DialogueDB.add('acts_thief', {
        nodes: {
          start: { text: T.plea, choices: [
            { text: 'Give me the bag.', to: 'take', effect: () => me.takeBag() },
            { text: 'Keep it. Go on, before someone sees.', to: 'go', effect: () => me.letGo() },
          ] },
          take: { text: 'Here. [He shoves it at you and is gone before you can say anything else.]', choices: [{ text: '...', end: true }] },
          go: { text: '[He stares at you as if it\'s a trick. Then he runs, and doesn\'t look back.]', choices: [{ text: '...', end: true }] },
        },
      });
    },
    // now and then, by day, out of doors, near you
    snatch(force) {
      if (this.sn || this.run) return false;
      const z = this.zone, P = DV.Player, life = z && z.streetLife;
      if (!life || !free()) return false;
      if (!force) {
        const m = mins();
        if (m < 8 * 60 || m > 20 * 60 || this.act3() || !outside() || DV.Game.state !== 'playing' || (DV.Weather && DV.Weather.now() > 0.4)) return false;
      }
      // a pavement in front of you, a little way off
      // (ahead of you if there's a pavement there; never so close the thief's in arm's reach)
      const yaw = DV.Game.rig ? DV.Game.rig.yaw : 0;
      let at = null;
      for (const da of [0, 0.6, -0.6, 1.2, -1.2, Math.PI]) {
        const q = this.snap(P.x + Math.sin(yaw + da) * 15, P.z + Math.cos(yaw + da) * 15, 20);
        if (q && Math.hypot(q[0] - P.x, q[1] - P.z) > 8 && Math.hypot(q[0] - P.x, q[1] - P.z) < 30) { at = q; break; }
      }
      if (!at) return false;
      const dist = DV.CityMap.district ? DV.CityMap.district(at[0], at[1]) : null;
      const pool = ['abnegation', 'erudite', 'candor', 'amity', 'dauntless'];
      const vf = dist && dist.faction && dist.faction !== 'factionless' ? dist.faction : pool[Math.floor(Math.random() * pool.length)];
      const sex = Math.random() < 0.5 ? 'f' : 'm', seed = 'snatch:' + Math.floor(Math.random() * 1e6);
      const A = DV.ChapterActor;
      const victim = new A({ id: 'acts_victim', app: DV.Character.fromFaction(vf, sex, seed + 'v'), x: at[0], z: at[1], faction: vf });
      const thief = new A({ id: 'acts_thief', app: DV.Character.fromFaction('factionless', 'm', seed + 't', { age: 17 }), x: at[0] + 0.8, z: at[1] + 0.4, faction: 'factionless' });
      victim.face(thief.x, thief.z);
      const T = D().SNATCH;
      const vName = DV.Names && DV.Names.person ? DV.Names.person(vf, sex, seed) : 'the owner';
      this.sn = { victim, thief, vf, vName, phase: 'run', t: 0, far: 0, sayT: 0 };
      DV.UI.subtitle(vName, T.cry[Math.floor(Math.random() * T.cry.length)], 3.5);
      victim.say(T.cry[0], 3);
      this.flee();
      DV.Events.emit('acts:snatch', { phase: 'start' });
      return true;
    },
    // the thief runs: from lane to lane, away from you
    flee() {
      const sn = this.sn, th = sn.thief, P = DV.Player, W = this.zone.streetLife.walk;
      let best = null, bs = -1e9;
      for (const e of W.edgesNear(th.x, th.z, 30)) {
        const E = W.edges[e];
        for (const ni of [E.a, E.b]) {
          const n = W.nodes[ni], d = Math.hypot(n.x - th.x, n.z - th.z);
          if (d < 6 || d > 40) continue;
          const away = Math.hypot(n.x - P.x, n.z - P.z) - Math.hypot(th.x - P.x, th.z - P.z);
          const s = away + Math.random() * 4;
          if (s > bs) { bs = s; best = n; }
        }
      }
      if (best) th.walk([[best.x, best.z]], 4.7, () => { if (this.sn && this.sn.phase === 'run') this.flee(); });
      else { const a = Math.atan2(th.x - P.x, th.z - P.z); th.walk([[th.x + Math.sin(a) * 15, th.z + Math.cos(a) * 15]], 4.7, () => { if (this.sn && this.sn.phase === 'run') this.flee(); }); }
    },
    updateSnatch(dt) {
      const sn = this.sn, P = DV.Player, z = this.zone, cam = DV.Game.camera, T = D().SNATCH;
      sn.t += dt;
      sn.thief.update(dt, z, cam);
      sn.victim.update(dt, z, cam);
      if (sn.phase === 'run') {
        const d = Math.hypot(sn.thief.x - P.x, sn.thief.z - P.z);
        sn.victim.face(sn.thief.x, sn.thief.z);
        // (at a run he's a little slower than you; he tires)
        if (sn.t > 8) sn.thief.spd = Math.max(3.9, 4.7 - (sn.t - 8) * 0.05);
        sn.sayT -= dt;
        if (d < 7 && sn.sayT <= 0) { sn.thief.say(T.run[Math.floor(Math.random() * T.run.length)], 1.6); sn.sayT = 4; }
        if (d < 1.6) {
          sn.phase = 'caught'; sn.thief.stop(); sn.thief.face(P.x, P.z); sn.thief.action = 'idle';
          const line = T.caught[Math.floor(Math.random() * T.caught.length)];
          DV.UI.subtitle('The thief', line, 3);
          st().snatch.caught++;
          DV.Events.emit('acts:snatch', { phase: 'caught' });
          return;
        }
        sn.far = d > 42 ? sn.far + dt : 0;
        if (sn.far > 4 || sn.t > 50) {
          DV.UI.subtitle(sn.vName, T.gone[Math.floor(Math.random() * T.gone.length)], 3);
          st().snatch.lost++;
          this.endSnatch(6);
        }
      } else if (sn.phase === 'caught') {
        if (Math.hypot(sn.thief.x - P.x, sn.thief.z - P.z) > 25) { sn.phase = 'run'; this.flee(); }
      } else if (sn.phase === 'bag') {
        if (sn.thief && !sn.thief.moving) { sn.thief.dispose(); sn.thief = null; }
        sn.victim.face(P.x, P.z);
        if (Math.hypot(sn.victim.x - P.x, sn.victim.z - P.z) > 160) { st().snatch.kept++; DV.UI.notify('You kept the bag.', 'info'); this.endSnatch(0); }
        // (walking off with it where the Office can see: theft)
        else if (!sn.theftT && Math.hypot(sn.victim.x - P.x, sn.victim.z - P.z) > 40 && DV.Heat) { sn.theftT = 1; DV.Heat.crime('theft'); }
      } else if (sn.phase === 'over') {
        sn.left -= dt;
        if (sn.left <= 0) this.clearSnatch();
      }
    },
    takeBag() {
      const sn = this.sn; if (!sn) return;
      sn.phase = 'bag';
      const a = Math.atan2(sn.thief.x - DV.Player.x, sn.thief.z - DV.Player.z);
      sn.thief.walk([[sn.thief.x + Math.sin(a) * 30, sn.thief.z + Math.cos(a) * 30]], 4.6);
      DV.UI.notify('You have ' + sn.vName.split(' ')[0] + '\'s bag. They\'re back where it was taken.', 'quest');
      if (DV.Waypoint) DV.Waypoint.set(sn.victim.x, sn.victim.z);
    },
    letGo() {
      const sn = this.sn; if (!sn) return;
      st().snatch.let++;
      const a = Math.atan2(sn.thief.x - DV.Player.x, sn.thief.z - DV.Player.z);
      sn.thief.walk([[sn.thief.x + Math.sin(a) * 30, sn.thief.z + Math.cos(a) * 30]], 4.6);
      DV.Reputation.add('factionless', 2);
      if (DV.State.data.player.faction === 'abnegation' || DV.State.data.player.faction === 'amity') DV.Stats.practice('empathy', 1);
      DV.UI.subtitle(sn.vName, D().SNATCH.gone[0], 3);
      this.endSnatch(8);
    },
    giveBack() {
      const sn = this.sn; if (!sn) return;
      const T = D().SNATCH, f = sn.vf;
      DV.UI.subtitle(sn.vName, T.back[f] || T.back.candor, 4);
      sn.victim.say(T.back[f] || '', 3);
      st().snatch.returned++;
      DV.Reputation.add(f, 3);
      if (T.tip[f]) DV.Wallet.add(T.tip[f], 'a thank-you');
      DV.Stats.addXP(15);
      if (DV.Waypoint && DV.Waypoint.clear) DV.Waypoint.clear();
      DV.Events.emit('acts:snatch', { phase: 'returned' });
      this.endSnatch(6);
    },
    endSnatch(secs) { if (!this.sn) return; this.sn.phase = 'over'; this.sn.left = secs; this.snT = 240 + Math.random() * 240; },
    clearSnatch() {
      const sn = this.sn; if (!sn) return;
      for (const a of [sn.thief, sn.victim]) if (a) a.dispose();
      this.sn = null;
    },

    /* ---------------- the night work ---------------- */
    left() { const n = st().night; if (!n.cur) return []; return D().HESTER.drops.filter((d, i) => !n.cur.done && !n.cur.left[i]); },
    nextDrop() {
      const n = st().night; if (!n.cur || n.cur.done || !this.nightSpots) return null;
      const i = D().HESTER.drops.findIndex((d, k) => !n.cur.left[k]);
      if (i < 0) return null;
      return { i, x: this.nightSpots[i][0], z: this.nightSpots[i][1], what: D().HESTER.drops[i].what, house: D().HESTER.drops[i].house };
    },
    nightText() { const d = this.nextDrop(), n = st().night; if (n.cur && n.cur.done) return 'Go back to Hester Quaile'; return d ? 'Leave ' + d.what + ' on the step of ' + d.house + ' (after nine)' : ''; },
    nightTarget() { const d = this.nextDrop(); return d ? { x: d.x, z: d.z } : null; },
    nightAccept() {
      const n = st().night;
      n.cur = { left: {}, done: false, day: DV.Clock.day() };
      DV.Quests.start('night_doors');
      const d = this.nextDrop();
      if (d && DV.Waypoint) DV.Waypoint.set(d.x, d.z);
    },
    drop() {
      const n = st().night, d = this.nextDrop();
      if (!d) return;
      n.cur.left[d.i] = true;
      DV.UI.notify('You leave ' + d.what + ' on the step and keep walking.', 'quest');
      // a drone overhead sees a figure stop at a door
      const o = DV.Order && DV.Order.active && DV.Order.active();
      if (o && o.drones && o.drones.some((dr) => Math.hypot(dr.x - DV.Player.x, dr.z - DV.Player.z) < 35)) o.addNotice(8, 'A drone saw you stop at a door after curfew.');
      DV.Events.emit('quest:changed', { id: 'night_doors', type: 'progress' });
      const next = this.nextDrop();
      if (next) { if (DV.Waypoint) DV.Waypoint.set(next.x, next.z); return; }
      n.cur.done = true;
      DV.Quests.setObj('night_doors', 'drops', 'done');
      DV.Quests.activate('night_doors', 'report');
      const H = DV.CityQuests.people[D().HESTER.id];
      if (H && DV.Waypoint) DV.Waypoint.set(H.at[0], H.at[1]);
    },
    nightTurnIn() {
      const n = st().night;
      if (!n.cur || !n.cur.done) return;
      n.cur = null; n.n++;
      DV.Reputation.add('abnegation', 4);
      DV.Stats.practice('empathy', 1);
      DV.Quests.complete('night_doors');
      delete DV.State.data.quests.night_doors; // (again another night)
    },
    cutMast(m) {
      const S = st();
      S.masts[m.id] = DV.Clock.day();
      DV.UI.notify('You open the mast\'s panel and pull the feed. The blue light dies. Somewhere a drone turns for home and finds nothing.', 'quest');
      DV.Stats.addXP(20);
      DV.Reputation.add('factionless', 2);
      const o = DV.Order && DV.Order.active && DV.Order.active();
      if (o && o.drones && o.drones.some((dr) => Math.hypot(dr.x - DV.Player.x, dr.z - DV.Player.z) < 50)) { o.addNotice(15, 'A drone saw you at the mast.'); if (DV.Heat) DV.Heat.crime('mast'); }
      DV.Events.emit('acts:mast', { id: m.id });
    },

    /* ---------------- every frame ---------------- */
    update(dt) {
      if (!this.zone || DV.World.current !== this.zone) return;
      if (this.run) this.updateRun(dt);
      if (this.sn) this.updateSnatch(dt);
      else if (free() && !this.run) {
        this.snT -= dt;
        if (this.snT <= 0) { this.snT = 30; if (Math.random() < 0.35) this.snatch(false); }
      }
      if (this.beaconMesh && this.beaconMesh.parent) this.beaconMesh.material.opacity = 0.22 + 0.08 * Math.sin(performance.now() / 260);
      this.glint();
    },
    // leaving the city: whatever was going on stops
    reset() {
      this.stopRun();
      this.clearSnatch();
      if (this.glintSp) { if (this.glintSp.parent) this.glintSp.parent.remove(this.glintSp); this.glintSp = null; }
    },
  };

  DV.Activities = Act;
  // the map's marks (js/game/pastimes.js has the same: whichever file loads first makes it)
  DV.MapMarks = DV.MapMarks || {
    fns: [],
    add(fn) { this.fns.push(fn); },
    list() { const out = []; for (const f of this.fns) { try { out.push(...(f() || [])); } catch (e) { /* (not yet) */ } } return out; },
  };
  // on the map: the runs' start posts, Ned, and (from Act III) Hester and the masts
  DV.MapMarks.add(() => {
    const out = [];
    if (Act.courses) for (const id in Act.courses) { const c = Act.courses[id]; out.push({ x: c.pts[0][0], z: c.pts[0][1], icon: '⚑', label: c.r.title, color: '#e8a050' }); }
    const n = DV.CityQuests.people.ned_calder; if (n && n.at) out.push({ x: n.at[0], z: n.at[1], icon: '◇', label: 'Ned Calder (relics)', color: '#d8c890' });
    if (Act.act3()) {
      const h = DV.CityQuests.people.hester_quaile; if (h && h.at) out.push({ x: h.at[0], z: h.at[1], icon: '✚', label: 'Hester Quaile', color: '#c8c4b8' });
      for (const id in Act.mastSpots || {}) { const m = Act.mastSpots[id]; out.push({ x: m[0], z: m[1], icon: '⌖', label: 'Drone mast', color: '#7fa6e0' }); }
    }
    return out;
  });
  DV.Events.on('zone:activated', () => { if (Act.zone && DV.World.current !== Act.zone) Act.reset(); });
})();
