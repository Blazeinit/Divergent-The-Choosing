/* ==========================================================================
   OATHBOUND — the night markets (js/data/markets.js). Rows of stalls facing an
   aisle on open ground, canvas awnings, counters of goods, strings of lights
   overhead and steam off the griddles; vendors cooking and serving; people
   walking from stall to stall, pointing, arguing, buying, carrying it away.
   Round it, the overflow: sellers sitting on blankets with their goods laid
   out, food trucks with their sides propped open and a queue at the hatch,
   plastic tables and stools with people eating, and the clutter of it all:
   crates, sacks, coolers, gas bottles, a generator and its cables, bins.
   The Twilight Market round the Hub plaza and the Hall Steps Market open at
   six and pack up before the ten o'clock curfew; the Under-Lamp Market in the
   ruins starts after it (fires in barrels), and a drone passing over it
   notices whoever's there. From Act III (the sweeps) the legal ones stay shut.
   Buy food at a food stall or a truck's hatch (E): stamina, for a few scrip.
     DV.Markets.attach(zone, city)   the city
     DV.Markets.open(m)              is it on now?
   Each market is built near you only: one mesh (stalls, trucks' fittings, the
   clutter), the vans, the lights, the steam, its people.
   Local frame: a along the aisle, o across it (DV.Markets.toWorld).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const D = () => DV.MarketData;

  const STALL_W = 3.2, STALL_D = 2.2, AISLE = 3.4, BACK = AISLE / 2 + STALL_D; // (the backs of the stalls, from the middle)
  const VAN_W = 2.0, VAN_L = 5.2;
  const mins = () => DV.Clock.minutes();
  const act3 = () => !!(DV.Activities && DV.Activities.act3());
  const pick = (r, l) => l[Math.floor(r() * l.length)];

  const M = {
    zone: null, list: [],
    open(m) {
      const t = mins(), [a, b] = m.def.hours;
      const inHours = a < b ? t >= a && t < b : t >= a || t < b;
      return inHours && (!m.def.legal || !act3());
    },
    // is (x, z) open ground? off the roads, nothing built or standing there, (lines) clear of the walking lines
    ground(zone, city) {
      const net = DV.CityMap.roadNet(), kit = zone.streetKit, W = zone.streetLife && zone.streetLife.walk;
      const lineNear = (x, z, r) => {
        if (!W) return false;
        for (const e of W.edgesNear(x, z, r + 30)) {
          const E = W.edges[e]; if (E.cross) continue;
          const A = W.nodes[E.a], B = W.nodes[E.b], dx = B.x - A.x, dz = B.z - A.z, L = dx * dx + dz * dz || 1;
          const t = U.clamp(((x - A.x) * dx + (z - A.z) * dz) / L, 0, 1);
          if (Math.hypot(A.x + dx * t - x, A.z + dz * t - z) < r) return true;
        }
        return false;
      };
      return (x, z, r, lines) => {
        if (net.onRoad(x, z, 0.8) || (city.walkable && !city.walkable(x, z))) return false;
        if (zone.colliders.blocked(x, z, r, 'npc') || (kit && kit.blocked && kit.blocked(x, z, r))) return false;
        if (DV.CityQuests && DV.CityQuests.crowded && DV.CityQuests.crowded(x, z, 2)) return false;
        return !(lines && lineNear(x, z, r + 0.4));
      };
    },
    // open ground for the stalls (w along, d across), near (x0, z0); with room round them (ma past the ends, mo past
    // the sides) for the trucks, the blankets and the tables. The stalls keep off the walking lines; the rest may not.
    find(x0, z0, w, d, free, ma, mo, R) {
      const rect = (cx, cz, along) => {
        const ax = along ? 1 : 0, test = (a, o, lines) => free(cx + (ax ? a : o), cz + (ax ? o : -a), 0.6, lines);
        const W = w / 2 + ma, Dd = d / 2 + mo, ni = Math.ceil(W / 1.6), nj = Math.ceil(Dd / 1.6);
        for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) {
          const a = (i / ni) * W, o = (j / nj) * Dd, core = Math.abs(a) <= w / 2 && Math.abs(o) <= d / 2;
          if (!test(a, o, core)) return false;
        }
        return true;
      };
      for (let r = 0; r <= (R || 130); r += 4) for (let a = 0; a < 6.28; a += r ? 4 / r : 7) {
        const cx = x0 + Math.cos(a) * r, cz = z0 + Math.sin(a) * r;
        for (const along of [true, false]) if (rect(cx, cz, along)) return { x: cx, z: cz, along };
      }
      return null;
    },

    attach(zone, city) {
      this.zone = zone; this.list = [];
      const me = this, free = this.ground(zone, city);
      for (const def of D().MARKETS) {
        // as big as the ground there allows (a pair of stalls fewer at a time)
        // (room all round first, then fewer stalls, then whatever's there)
        let at = null, n = def.stalls;
        for (const margins of [[[7, 4.5], [5, 3.5]], [[0, 0]]]) {
          for (n = def.stalls; n >= 8 && !at; n -= 2) for (const [ma, mo] of margins) if (!at) at = this.find(def.near[0], def.near[1], Math.ceil(n / 2) * STALL_W + 1, BACK * 2, free, ma, mo);
          if (at) break;
        }
        if (!at) continue;
        n += 2;
        const w = Math.ceil(n / 2) * STALL_W + 1;
        const m = { def, n, x: at.x, z: at.z, along: at.along, w, d: BACK * 2, stalls: [], trucks: [], mats: [], tables: [], bits: [], walls: [], built: false, people: [], t: 0 };
        const r = U.rng('market:' + def.id);
        // the stalls: two rows facing the aisle down the middle
        let fi = Math.floor(r() * 8), gi = Math.floor(r() * 7);
        for (let k = 0; k < n; k++) {
          const row = k % 2 ? 1 : -1, i = Math.floor(k / 2);
          const a = -w / 2 + 0.5 + STALL_W * (i + 0.5), o = row * (AISLE / 2 + STALL_D / 2);
          const food = k % 3 !== 2;
          const info = food ? D().FOOD[fi++ % D().FOOD.length] : D().GOODS[gi++ % D().GOODS.length];
          const [sx, sz] = this.toWorld(m, a, o), [fx, fz] = this.toWorld(m, a, row * (AISLE / 2 - 0.7)); // (where a customer stands)
          m.stalls.push({ k, a, o, row, food, info, x: sx, z: sz, fx, fz, ca: a, co: row * (AISLE / 2 - 0.7), awning: D().AWNINGS[k % D().AWNINGS.length] });
        }
        this.dress(m, zone, free, r);
        // the counters' rows, the vans: solid while it's up
        for (const row of [-1, 1]) this.wall(m, zone, -w / 2 + 0.4, row * (AISLE / 2 + 0.12), w / 2 - 0.4, row * (BACK + 0.2));
        for (const t of m.trucks) { const la = t.axis === 'a' ? VAN_L : VAN_W, lo = t.axis === 'a' ? VAN_W : VAN_L; this.wall(m, zone, t.a - la / 2, t.o - lo / 2, t.a + la / 2, t.o + lo / 2, 2.4); }
        m.foods = m.stalls.filter((s) => s.food).concat(m.trucks);
        this.list.push(m);
      }
      // buying food: the food stall (or the truck's hatch) you're standing at
      zone.interactables.push({
        id: 'market_food', kind: 'action', follows: true, y: 1.1, radius: 2.0,
        get x() { const s = me.stallHere(); return s ? s.fx : 1e9; },
        get z() { const s = me.stallHere(); return s ? s.fz : 1e9; },
        get label() { const s = me.stallHere(); return s ? 'Buy ' + s.info.dish[0] + ' (' + s.info.dish[1] + ' scrip)' : ''; },
        get name() { const s = me.stallHere(); return s ? s.info.name : ''; },
        cond: () => !!me.stallHere(),
        onUse: () => me.buy(me.stallHere()),
      });
      if (DV.MapMarks) DV.MapMarks.add(() => me.list.map((m) => ({ x: m.x, z: m.z, icon: '♨', label: m.def.name + (m.def.legal ? ' (6–9:45pm)' : ' (after curfew)'), color: m.def.legal ? '#f0a050' : '#c07060' })));
      return { update: (dt) => this.update(dt) };
    },
    wall(m, zone, a0, o0, a1, o1, h) {
      const [ax, az] = this.toWorld(m, a0, o0), [bx, bz] = this.toWorld(m, a1, o1);
      m.walls.push(zone.colliders.add(ax, az, bx, bz, { y1: h || 1.0, tag: 'market', enabled: false }));
    },
    // everything round the stalls, where there's room for it: trucks at the ends (and along a side), blankets along
    // the backs of the stalls, tables at the corners, and the clutter
    dress(m, zone, free, r) {
      const hw = m.w / 2, at = (a, o) => this.toWorld(m, a, o);
      const taken = []; // (what's been put down already: [a, o, la, lo])
      const clear = (a, o, la, lo, lines) => {
        for (const [ta, to, tla, tlo] of taken) if (Math.abs(ta - a) < (tla + la) / 2 && Math.abs(to - o) < (tlo + lo) / 2) return false;
        for (let i = -1; i <= 1; i += 0.5) for (let j = -1; j <= 1; j += 0.5) { const [x, z] = at(a + i * la / 2, o + j * lo / 2); if (!free(x, z, 0.35, lines)) return false; }
        return true;
      };
      const take = (a, o, la, lo) => taken.push([a, o, la, lo]);
      take(0, 0, m.w, BACK * 2); // (the stalls themselves)
      const spot = (o, a, oo) => { const [x, z] = at(a, oo); Object.assign(o, { ca: a, co: oo, fx: x, fz: z }); return o; };
      // ---- the food trucks: side open toward the market, a queue at the hatch ----
      const cands = [
        { a: hw + 3.4, o: 0, axis: 'o', fa: -1, fo: 0 }, { a: -hw - 3.4, o: 0, axis: 'o', fa: 1, fo: 0 },
        { a: hw * 0.4, o: BACK + 4.6, axis: 'a', fa: 0, fo: -1 }, { a: -hw * 0.4, o: -BACK - 4.6, axis: 'a', fa: 0, fo: 1 },
        { a: -hw * 0.4, o: BACK + 4.6, axis: 'a', fa: 0, fo: -1 }, { a: hw * 0.4, o: -BACK - 4.6, axis: 'a', fa: 0, fo: 1 },
        { a: hw + 3.4, o: 3, axis: 'o', fa: -1, fo: 0 }, { a: -hw - 3.4, o: -3, axis: 'o', fa: 1, fo: 0 },
      ];
      const foot = (c) => [c.axis === 'a' ? VAN_L + 0.6 : VAN_W + 2.6, c.axis === 'a' ? VAN_W + 2.6 : VAN_L + 0.6]; // (the van and the queue's ground)
      const fc = (c) => [c.a + c.fa * 1.0, c.o + c.fo * 1.0];
      for (const ti of m.def.trucks || []) {
        const c = cands.find((c) => !c.used && clear(...fc(c), ...foot(c), false));
        if (!c) break;
        c.used = true; take(...fc(c), ...foot(c));
        const t = Object.assign({ truck: true, food: true, info: D().TRUCKS[ti], k: 100 + m.trucks.length }, c);
        spot(t, c.a + c.fa * 2.0, c.o + c.fo * 2.0);
        [t.x, t.z] = at(c.a, c.o);
        m.trucks.push(t);
      }
      // ---- the blankets: along the backs of the stalls, the seller sitting against the stall, a walk outside ----
      let mi = Math.floor(r() * 8);
      for (const row of [-1, 1]) for (let a = -hw + 1.3; a <= hw - 1.3; a += 2.2) {
        if (r() < 0.15 || !clear(a, row * (BACK + 1.25), 1.8, 1.2, true) || !clear(a, row * (BACK + 2.5), 0.8, 0.8, false)) continue;
        take(a, row * (BACK + 1.1), 2.0, 1.5);
        m.mats.push(spot({ mat: true, a, o: row * (BACK + 1.25), row, info: D().MATS[mi++ % D().MATS.length], seed: r() }, a + (r() - 0.5) * 0.6, row * (BACK + 2.5)));
      }
      // ---- tables and stools at the corners, past the ends ----
      for (const e of [-1, 1]) for (const s of [-1, 1]) for (const [da, oo] of [[2.9, 4.4], [2.9, 6.6], [5.2, 5.5]]) {
        const a = e * (hw + da), o = s * oo;
        if (m.tables.length >= 8 || r() < 0.2 || !clear(a, o, 2.2, 2.2, false)) continue;
        take(a, o, 2.0, 2.0);
        m.tables.push({ a, o, seats: 2 + Math.floor(r() * 3), rot: r() < 0.5 });
      }
      // ---- the clutter ----
      const bit = (kind, a, o, la, lo, opts) => { if (clear(a, o, la, lo, false) && take(a, o, la, lo)) m.bits.push(Object.assign({ kind, a, o, seed: r() }, opts || {})); };
      for (const e of [-1, 1]) for (const s of [-1, 1]) bit('bin', e * (hw + 0.7), s * (AISLE / 2 - 0.35), 0.6, 0.6);
      for (const e of [-1, 1]) bit('board', e * (hw + 0.9), 0.9, 0.7, 0.6);
      for (const t of m.trucks) if (t.axis === 'o') bit('generator', t.a - t.fa * 1.9, t.o + 1.6, 1.0, 0.8, { to: [t.a, t.o] });
      for (const row of [-1, 1]) for (let a = -hw + 2.4; a <= hw - 2.4; a += 2.2) {
        if (m.mats.some((x) => x.row === row && Math.abs(x.a - a) < 1.6) || r() < 0.35) continue;
        bit(pick(r, ['crates', 'crates', 'sacks', 'cart', 'cooler']), a, row * (BACK + 0.55), 1.0, 0.8);
      }
      // (along the outside of the blankets' walk: what's waiting to be sold, what it came on)
      for (const row of [-1, 1]) for (let a = -hw + 0.8; a <= hw - 0.8; a += 1.9) {
        if (r() < 0.4) continue;
        bit(pick(r, ['crates', 'sacks', 'cart', 'cooler', 'crates', 'bike', 'boxes']), a + (r() - 0.5) * 0.4, row * (BACK + 3.7), 1.1, 0.8);
      }
      for (const tb of m.tables.slice(0, 4)) bit(r() < 0.5 ? 'stools' : 'cooler', tb.a + Math.sign(tb.a) * 1.6, tb.o, 0.7, 0.7);
      for (const e of [-1, 1]) bit('stools', e * (hw + 1.9), (r() < 0.5 ? -1 : 1) * (BACK + 0.5), 0.6, 0.6);
      if (!m.def.legal) for (const [a, o] of [[hw + 1.4, -2.4], [-hw - 1.4, 2.4], [0, BACK + 2.2]]) bit('fire', a, o, 0.8, 0.8);
    },
    toWorld(m, a, o) { return m.along ? [m.x + a, m.z + o] : [m.x + o, m.z - a]; }, // (the same turn the mesh takes)
    // (made once, shared by every market: the glow of a bulb, a soft pool of light)
    tex() { return this._tex || (this._tex = DV.StreetKit.glowTexture()); },
    poolTex() {
      if (this._pool) return this._pool;
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
      return (this._pool = new THREE.CanvasTexture(cv));
    },
    stallHere() {
      const P = DV.Player;
      for (const m of this.list) {
        if (!this.open(m) || Math.hypot(P.x - m.x, P.z - m.z) > m.w + 12) continue;
        for (const s of m.foods) if (Math.hypot(P.x - s.fx, P.z - s.fz) < 1.8) return s;
      }
      return null;
    },
    buy(s) {
      if (!s) return;
      const [dish, price, stam] = s.info.dish;
      if (!DV.Wallet.spend(price, s.info.name)) { DV.UI.notify('You haven\'t got ' + price + ' scrip.', 'info'); return; }
      const P = DV.Player;
      if (P.stamina !== undefined) P.stamina = Math.min(P.staminaMax || 100, P.stamina + stam);
      DV.UI.notify('You eat ' + dish + (s.truck ? ' by the truck' : ' standing at the stall') + '. (' + DV.Wallet.str(price) + ')', 'item');
      DV.Audio && DV.Audio.play('item');
      const w = DV.State.data.world; w.marketMeals = (w.marketMeals || 0) + 1;
      DV.Events.emit('market:bought', { stall: s.info.name, price });
    },

    /* ---------------- building one ---------------- */
    build(m) {
      const MB = new DV.Vehicles.MB(), wood = [0.36, 0.27, 0.18], post = [0.2, 0.2, 0.21], cloth = [0.86, 0.84, 0.78];
      const rot = m.along ? 0 : Math.PI / 2, lights = [], puffs = [];
      MB.push(m.x, 0, m.z, rot);
      const bulbs = (a0, o0, y0, a1, o1, y1, n, sag) => { for (let k = 0; k <= n; k++) { const t = k / n; lights.push([a0 + (a1 - a0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag, o0 + (o1 - o0) * t]); } };
      for (const s of m.stalls) {
        const a = s.a, o = s.o, back = s.row * STALL_D / 2, front = -s.row * STALL_D / 2;
        // posts, the awning (tilting down toward the aisle), the counter, the goods or the griddle
        for (const da of [-1.4, 1.4]) for (const dd of [back, front]) MB.box(a + da, 1.15, o + dd * 0.9, 0.08, 2.3, 0.08, post);
        MB.push(a, 2.35, o, 0, s.row * 0.18, 0); MB.box(0, 0, 0, STALL_W, 0.06, STALL_D + 0.5, s.awning); MB.pop();
        MB.box(a, 1.95, o + front * 1.08, STALL_W, 0.28, 0.04, s.awning.map((c) => c * 0.8)); // (its valance)
        MB.box(a, 1.2, o + back * 0.98, STALL_W - 0.1, 2.2, 0.04, s.awning.map((c) => c * 0.55)); // (a tarp down the back)
        MB.box(a, 0.45, o + front * 0.55, STALL_W - 0.3, 0.9, 0.7, wood);
        MB.box(a, 0.92, o + front * 0.55, STALL_W - 0.2, 0.05, 0.8, cloth);
        const r = U.rng('goods:' + m.def.id + s.k);
        if (s.food) {
          MB.box(a - 0.5, 1.0, o + front * 0.5, 0.9, 0.08, 0.5, [0.12, 0.12, 0.13]); // the griddle
          MB.box(a - 0.5, 0.96, o + front * 0.5, 0.7, 0.02, 0.35, [1.3, 0.5, 0.15], { emit: true }); // its coals
          MB.box(a + 0.6, 1.08, o + front * 0.5, 0.45, 0.25, 0.45, [0.6, 0.6, 0.62]); // a pot
          MB.box(a + 0.95, 1.0, o + front * 0.62, 0.35, 0.1, 0.25, [0.85, 0.8, 0.62]); // paper bowls
          for (let g = 0; g < 4; g++) MB.box(a + 0.2 + g * 0.16, 0.99, o + front * 0.85, 0.1, 0.06, 0.1, [0.75 + r() * 0.2, 0.5 + r() * 0.3, 0.2 + r() * 0.2]); // jars of sauce
          MB.box(a - 1.25, 0.35, o + back * 0.6, 0.32, 0.7, 0.32, [0.25, 0.42, 0.62]); // a gas bottle
          MB.box(a + 1.15, 0.25, o + back * 0.55, 0.6, 0.5, 0.4, [0.82, 0.84, 0.86]); // a cooler
          const [gx, gz] = this.toWorld(m, a - 0.5, o + front * 0.5);
          for (let i = 0; i < 10; i++) puffs.push({ x: gx, z: gz, y: 1.1, t: i / 10, s: 0.35 });
        } else {
          for (let g = 0; g < 7; g++) MB.box(a - 1.2 + g * 0.38, 1.02 + r() * 0.06, o + front * (0.4 + r() * 0.3), 0.3, 0.12 + r() * 0.18, 0.28, [0.3 + r() * 0.6, 0.25 + r() * 0.5, 0.2 + r() * 0.5]);
          for (let g = 0; g < 5; g++) MB.box(a - 1.0 + g * 0.5, 1.6 + r() * 0.15, o + front * 0.2, 0.32, 0.4, 0.03, [0.3 + r() * 0.6, 0.25 + r() * 0.5, 0.2 + r() * 0.5]); // (hung from the frame)
          MB.box(a, 0.3, o + back * 0.5, 1.2, 0.6, 0.6, [0.5, 0.4, 0.28]); // (stock in a box)
        }
        // a paper lantern at the front of the awning, a bare bulb on its flex under it
        MB.box(a, 2.05, o + front * 1.0, 0.28, 0.36, 0.28, [1.3, 0.85, 0.45], { emit: true });
        MB.box(a + 0.3, 2.05, o, 0.02, 0.5, 0.02, post);
        MB.box(a + 0.3, 1.78, o, 0.1, 0.13, 0.1, [1.5, 1.35, 1.05], { emit: true });
      }
      // poles at the corners of the aisle; strings of lights down it
      const hw = m.w / 2;
      for (const sx of [-hw, hw]) for (const so of [-1.55, 1.55]) MB.box(sx, 1.7, so, 0.1, 3.4, 0.1, post);
      for (const off of [-1.5, 0, 1.5]) bulbs(-hw, off, 3.3, hw, off, 3.3, 26, 0.6);
      // ---- the food trucks' fittings (the vans themselves are their own meshes) ----
      for (const t of m.trucks) {
        // (in the truck's frame: f out of the hatch side, l along the van)
        const La = t.axis === 'a' ? 1 : 0, Lo = 1 - La;
        const tb = (f, y, l, sf, sy, sl, c, opts) => MB.box(t.a + t.fa * f + La * l, y, t.o + t.fo * f + Lo * l, Math.abs(t.fa) * sf + La * sl, sy, Math.abs(t.fo) * sf + Lo * sl, c, opts);
        const S = VAN_W / 2;
        tb(S + 0.01, 1.55, 0.2, 0.02, 0.95, 2.4, [1.0, 0.72, 0.42], { emit: true }); // the open hatch, lit inside
        tb(S + 0.18, 1.06, 0.2, 0.36, 0.05, 2.5, [0.7, 0.7, 0.72]); // the shelf
        tb(S + 0.5, 2.12, 0.2, 0.95, 0.04, 2.6, t.info.color ? [0.8, 0.78, 0.7] : cloth); // the flap, propped
        for (const l of [-1.05, 1.45]) tb(S + 0.92, 1.6, l, 0.03, 1.05, 0.03, post);
        tb(S - 0.2, 2.62, 0.2, 0.06, 0.55, 1.9, [1.25, 1.15, 0.8], { emit: true }); // the menu board on the roof
        tb(S - 0.24, 2.62, 0.2, 0.04, 0.62, 2.0, [0.1, 0.1, 0.1]);
        for (let i = 0; i < 4; i++) tb(S + 0.3, 1.12, -0.5 + i * 0.4, 0.18, 0.1, 0.18, [0.85, 0.82, 0.7]); // (cups on the shelf)
        bulbs(t.a + t.fa * (S + 0.95) - La * 1.3, t.o + t.fo * (S + 0.95) - Lo * 1.3, 2.1, t.a + t.fa * (S + 0.95) + La * 1.7, t.o + t.fo * (S + 0.95) + Lo * 1.7, 2.1, 7, 0.08);
        const [hx, hz] = this.toWorld(m, t.a + t.fa * (S - 0.3), t.o + t.fo * (S - 0.3));
        for (let i = 0; i < 8; i++) puffs.push({ x: hx, z: hz, y: 2.4, t: i / 8, s: 0.3 });
        // a string from the market's end to the truck
        if (t.axis === 'o') bulbs(Math.sign(t.a) * hw, 0, 3.3, t.a, t.o, 2.45, 8, 0.35);
      }
      // ---- the blankets ----
      for (const x of m.mats) {
        const r = U.rng('mat:' + m.def.id + x.a + x.row);
        MB.box(x.a, 0.015, x.o, 1.8, 0.03, 1.2, x.info.cloth);
        MB.box(x.a, 0.035, x.o, 1.5, 0.01, 0.9, x.info.cloth.map((c) => c * 1.25)); // (its pattern)
        for (let i = 0; i < 9; i++) {
          const c = x.info.goods[i % 3], ga = x.a - 0.6 + (i % 3) * 0.6 + (r() - 0.5) * 0.15, go = x.o + (Math.floor(i / 3) - 1) * 0.32 * -x.row;
          MB.box(ga, 0.08 + r() * 0.04, go, 0.18 + r() * 0.15, 0.08 + r() * 0.12, 0.16 + r() * 0.1, c.map((v) => v * (0.85 + r() * 0.3)));
        }
        MB.box(x.a + 0.75, 0.22, x.o - x.row * 0.65, 0.4, 0.44, 0.3, [0.5, 0.42, 0.3]); // (the bag it came in)
        MB.box(x.a - 0.5, 0.5, x.o - x.row * 0.75, 0.12, 0.12, 0.12, [1.4, 1.1, 0.6], { emit: true }); // (a lamp on a tin)
        MB.box(x.a - 0.5, 0.22, x.o - x.row * 0.75, 0.16, 0.44, 0.16, [0.4, 0.38, 0.35]);
      }
      // ---- tables and stools ----
      for (const tb of m.tables) {
        MB.box(tb.a, 0.72, tb.o, 0.9, 0.04, 0.9, [0.82, 0.3, 0.2]);
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) MB.box(tb.a + i * 0.38, 0.36, tb.o + j * 0.38, 0.04, 0.72, 0.04, [0.7, 0.26, 0.18]);
        tb.at = [];
        for (let k = 0; k < 4; k++) {
          const ang = k * Math.PI / 2 + (tb.rot ? Math.PI / 4 : 0), sa = tb.a + Math.cos(ang) * 0.72, so = tb.o + Math.sin(ang) * 0.72;
          MB.box(sa, 0.22, so, 0.34, 0.44, 0.34, [[0.2, 0.42, 0.62], [0.85, 0.75, 0.2], [0.82, 0.3, 0.2]][k % 3]);
          tb.at.push([sa, so]);
        }
        MB.box(tb.a - 0.15, 0.78, tb.o + 0.1, 0.22, 0.08, 0.22, [0.88, 0.85, 0.75]); MB.box(tb.a + 0.2, 0.8, tb.o - 0.15, 0.1, 0.14, 0.1, [0.5, 0.3, 0.15]); // (a bowl, a bottle)
      }
      // ---- the clutter ----
      for (const b of m.bits) {
        const r = U.rng('bit:' + m.def.id + b.a + b.o);
        if (b.kind === 'bin') { MB.box(b.a, 0.45, b.o, 0.55, 0.9, 0.55, [0.22, 0.3, 0.26]); MB.box(b.a, 0.92, b.o, 0.6, 0.05, 0.6, [0.18, 0.24, 0.2]); MB.box(b.a + 0.05, 0.98, b.o, 0.3, 0.1, 0.25, [0.85, 0.82, 0.7]); }
        else if (b.kind === 'board') { MB.push(b.a, 0, b.o, Math.PI / 2); for (const s of [-1, 1]) { MB.push(0, 0.5, s * 0.14, 0, s * 0.25, 0); MB.box(0, 0, 0, 0.6, 0.95, 0.03, [0.12, 0.13, 0.12]); MB.box(0, 0.05, s * 0.02, 0.5, 0.75, 0.01, [0.55, 0.55, 0.5]); MB.pop(); } MB.pop(); }
        else if (b.kind === 'generator') {
          MB.box(b.a, 0.35, b.o, 0.9, 0.6, 0.6, [0.7, 0.55, 0.12]); MB.box(b.a, 0.68, b.o, 0.95, 0.06, 0.65, [0.2, 0.2, 0.2]);
          const [ta, to] = b.to; MB.box((b.a + ta) / 2, 0.02, b.o, Math.abs(ta - b.a), 0.03, 0.04, [0.05, 0.05, 0.05]); MB.box(ta, 0.02, (b.o + to) / 2, 0.04, 0.03, Math.abs(to - b.o), [0.05, 0.05, 0.05]);
        } else if (b.kind === 'crates') { for (let i = 0; i < 3 + Math.floor(r() * 3); i++) MB.box(b.a + (i % 2) * 0.48 - 0.24, 0.2 + Math.floor(i / 2) * 0.4, b.o + (r() - 0.5) * 0.1, 0.45, 0.38, 0.45, [0.55 + r() * 0.1, 0.42, 0.25]); }
        else if (b.kind === 'sacks') { for (let i = 0; i < 4; i++) MB.box(b.a - 0.4 + i * 0.27, 0.22 + (i % 2) * 0.05, b.o, 0.32, 0.45, 0.4, [0.68, 0.6, 0.45]); }
        else if (b.kind === 'cooler') { MB.box(b.a, 0.25, b.o, 0.7, 0.5, 0.45, [0.82, 0.25, 0.2]); MB.box(b.a, 0.52, b.o, 0.72, 0.06, 0.47, [0.9, 0.9, 0.88]); MB.box(b.a + 0.6, 0.2, b.o, 0.35, 0.4, 0.35, [0.25, 0.42, 0.62]); }
        else if (b.kind === 'cart') { MB.box(b.a, 0.55, b.o, 1.1, 0.06, 0.6, wood); MB.box(b.a, 0.75, b.o, 1.1, 0.35, 0.04, wood); for (const s of [-1, 1]) MB.box(b.a - 0.3, 0.25, b.o + s * 0.32, 0.5, 0.5, 0.05, [0.12, 0.12, 0.12]); MB.box(b.a + 0.65, 0.75, b.o, 0.6, 0.04, 0.04, wood); for (let i = 0; i < 3; i++) MB.box(b.a - 0.3 + i * 0.3, 0.7, b.o, 0.25, 0.22, 0.4, [0.5 + r() * 0.3, 0.4, 0.3]); }
        else if (b.kind === 'bike') { for (const s of [-0.55, 0.55]) MB.box(b.a + s, 0.34, b.o, 0.66, 0.66, 0.04, [0.1, 0.1, 0.1]); MB.box(b.a, 0.62, b.o, 1.0, 0.05, 0.05, [0.55, 0.15, 0.12]); MB.box(b.a - 0.25, 0.85, b.o, 0.22, 0.05, 0.12, [0.1, 0.1, 0.1]); MB.box(b.a + 0.5, 0.95, b.o, 0.05, 0.05, 0.5, [0.3, 0.3, 0.3]); MB.box(b.a + 0.62, 0.75, b.o, 0.38, 0.25, 0.32, [0.45, 0.35, 0.22]); }
        else if (b.kind === 'boxes') { for (let i = 0; i < 5; i++) MB.box(b.a - 0.4 + (i % 3) * 0.4 + (r() - 0.5) * 0.1, 0.18 + Math.floor(i / 3) * 0.34, b.o + (r() - 0.5) * 0.2, 0.38, 0.34, 0.36, [0.62 + r() * 0.08, 0.5, 0.34]); }
        else if (b.kind === 'stools') { for (let i = 0; i < 4; i++) MB.box(b.a, 0.22 + i * 0.12, b.o, 0.34, 0.44, 0.34, [0.2, 0.42, 0.62]); }
        else if (b.kind === 'fire') {
          MB.box(b.a, 0.42, b.o, 0.55, 0.84, 0.55, [0.32, 0.2, 0.12]); MB.box(b.a, 0.86, b.o, 0.5, 0.04, 0.5, [1.6, 0.6, 0.15], { emit: true });
          const [fx, fz] = this.toWorld(m, b.a, b.o);
          for (let i = 0; i < 8; i++) puffs.push({ x: fx, z: fz, y: 1.0, t: i / 8, s: 0.25 });
          lights.push([b.a, 1.05, b.o]);
        }
      }
      MB.pop();
      const mesh = new THREE.Mesh(MB.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }));
      mesh.name = 'market';
      // the vans
      m.vans = m.trucks.map((t) => {
        const v = DV.Vehicles.build('van', { color: t.info.color, seed: t.k });
        v.root.position.set(t.x, 0, t.z); v.root.rotation.y = rot + (t.axis === 'a' ? Math.PI / 2 : 0);
        v.mesh.material = v.mesh.material.clone(); v.root.name = 'market_van';
        this.zone.group.add(v.root);
        return v;
      });
      // the bulbs: strings, truck flaps, the fires (points, one draw)
      const warm = [[1, 0.82, 0.5], [1, 0.55, 0.3], [0.95, 0.4, 0.5], [0.6, 0.85, 1], [1, 0.95, 0.7]], lp = [], lc = [];
      lights.forEach(([a, y, o], k) => { const [wx, wz] = this.toWorld(m, a, o); lp.push(wx, y, wz); const c = warm[k % warm.length]; lc.push(c[0], c[1], c[2]); });
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
      const lightPts = new THREE.Points(lg, new THREE.PointsMaterial({ size: 0.9, vertexColors: true, map: this.tex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
      lightPts.frustumCulled = false; lightPts.name = 'market_lights';
      // the steam (and the fires' smoke): puffs rising and fading
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(puffs.length * 3), 3));
      const steam = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.1, color: 0xcfc8c0, map: this.tex(), transparent: true, opacity: 0.22, depthWrite: false, fog: true }));
      steam.frustumCulled = false; steam.name = 'market_steam';
      m.puffs = puffs;
      // the light they throw on the ground: a warm pool over the whole of it
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(m.w + 14, m.d + 12), new THREE.MeshBasicMaterial({ map: this.poolTex(), color: 0xffa860, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      pool.rotation.x = -Math.PI / 2; pool.rotation.z = rot; pool.position.set(m.x, 0.08, m.z); pool.name = 'market_glow'; pool.renderOrder = 2;
      for (const o of [mesh, lightPts, steam, pool]) this.zone.group.add(o);
      m.mesh = mesh; m.lights = lightPts; m.steam = steam; m.pool = pool; m.built = true;
      this.people(m);
    },
    // the vendors behind their counters and in the trucks, the sellers on their blankets, people eating at the
    // tables, and a crowd that comes and goes
    people(m) {
      const A = DV.ChapterActor; if (!A) return;
      const r = U.rng('people:' + m.def.id), crowd = [];
      for (const f in m.def.crowd) for (let i = 0; i < m.def.crowd[f]; i++) crowd.push(f);
      const person = (id, x, z, o) => new A(Object.assign({ id: 'mk_' + id, app: DV.Character.fromFaction(pick(r, crowd), r() < 0.5 ? 'f' : 'm', 'mk:' + m.def.id + id, { age: 18 + Math.floor(r() * 52) }), x, z, crowd: true }, o || {}));
      for (const s of m.stalls) {
        const [vx, vz] = this.toWorld(m, s.a, s.o + s.row * 0.25);
        const v = person('v' + m.def.id + s.k, vx, vz);
        v.face(s.fx, s.fz); v.action = s.food ? 'cut' : 'idle';
        v.stall = s; v.vendor = true; v.next = 2 + r() * 6;
        m.people.push(v);
      }
      for (const t of m.trucks) {
        const [vx, vz] = this.toWorld(m, t.a + t.fa * 0.35, t.o + t.fo * 0.35);
        const v = person('t' + m.def.id + t.k, vx, vz, { y: 0.35 });
        v.face(t.fx, t.fz); v.action = 'cut'; v.stall = t; v.vendor = true; v.next = 2 + r() * 5;
        m.people.push(v);
        // a queue at the hatch
        for (let q = 0; q < 2 + Math.floor(r() * 3); q++) {
          const [qx, qz] = this.toWorld(m, t.ca + t.fa * q * 0.85 + (t.axis === 'a' ? 0.9 : 0), t.co + t.fo * q * 0.85 + (t.axis === 'o' ? 0.9 : 0));
          const c = person('q' + m.def.id + t.k + q, qx + (r() - 0.5) * 0.2, qz + (r() - 0.5) * 0.2);
          c.face(t.x, t.z); c.action = q ? 'idle' : 'point'; c.inLine = t; c.next = 8 + r() * 14;
          m.people.push(c);
        }
      }
      for (const x of m.mats) {
        const [sx, sz] = this.toWorld(m, x.a + 0.2, x.row * (BACK + 0.35));
        const s = person('m' + m.def.id + x.a + x.row, sx, sz, { seatY: 0.14 });
        s.face(x.fx, x.fz); s.action = r() < 0.5 ? 'sit' : 'sit_fold'; s.seller = x; s.next = 5 + r() * 10;
        m.people.push(s);
      }
      for (const tb of m.tables) for (let k = 0; k < tb.seats; k++) {
        const [sa, so] = tb.at[k], [x, z] = this.toWorld(m, sa, so), [tx, tz] = this.toWorld(m, tb.a, tb.o);
        const e = person('e' + m.def.id + tb.a + tb.o + k, x, z, { seatY: 0.45 });
        e.face(tx, tz); e.action = pick(r, ['sit', 'sit_touch', 'sit', 'sit_fold']); e.diner = true; e.next = 4 + r() * 8;
        m.people.push(e);
      }
      const spots = m.stalls.concat(m.mats, m.trucks);
      const n = Math.min(30, Math.round(m.n * 1.3 + m.mats.length * 0.4));
      for (let i = 0; i < n; i++) {
        const s = pick(r, spots);
        const c = person('c' + m.def.id + i, s.fx + (r() - 0.5) * 1.2, s.fz + (r() - 0.5) * 0.8);
        c.face(s.x !== undefined ? s.x : s.fx, s.z !== undefined ? s.z : s.fz); c.at = s; c.next = 3 + r() * 10; c.action = ['idle', 'point', 'talk', 'idle'][i % 4];
        m.people.push(c);
      }
    },
    show(m, v) {
      for (const o of [m.mesh, m.lights, m.steam, m.pool]) if (o) o.visible = v;
      for (const x of m.vans || []) x.root.visible = v;
      for (const b of m.walls) b.enabled = v;
      for (const a of m.people) a.model.root.visible = v;
    },
    unbuild(m) {
      for (const o of [m.mesh, m.lights, m.steam, m.pool]) if (o && o.parent) { o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); }
      for (const x of m.vans || []) { if (x.root.parent) x.root.parent.remove(x.root); x.mesh.material.dispose(); } // (the vans' geometry is shared)
      for (const a of m.people) a.dispose();
      m.people = []; m.vans = []; m.mesh = m.lights = m.steam = m.pool = null; m.built = false;
      for (const b of m.walls) b.enabled = false;
    },

    /* ---------------- every frame ---------------- */
    update(dt) {
      if (!this.zone || DV.World.current !== this.zone) return;
      const P = DV.Player, cam = DV.Game.camera, room = this.zone.roomAt(P.x, P.z), inside = !!(room && !room.exterior && !room.interior);
      for (const m of this.list) {
        const d = Math.hypot(P.x - m.x, P.z - m.z), on = this.open(m);
        if (!m.built && on && d < 115 && !inside) this.build(m);
        else if (m.built && (d > 165 || !on)) { this.unbuild(m); continue; }
        if (!m.built) continue;
        const show = on && !inside && d < 125;
        this.show(m, show);
        if (!show) continue;
        m.t += dt;
        // (by night it's lit by its own bulbs: full colour, and a warmer pool as the sky goes)
        const k = DV.World.todLight === undefined ? 1 : DV.World.todLight;
        m.dark = U.clamp((1 - k) / 0.35, 0, 1);
        m.mesh.material.color.setScalar(0.8 + m.dark * 0.2);
        for (const v of m.vans) { // (lit like any parked van, and by the market's bulbs on top)
          const L = this.zone.lightAt(v.root.position.x, v.root.position.z), w = 1 + m.dark * 0.5;
          v.mesh.material.color.setRGB(U.clamp(L[0] * 0.95 * w, 0.5, 1.3), U.clamp(L[1] * 0.95 * w * 0.92, 0.45, 1.2), U.clamp(L[2] * 0.95 * w * 0.8, 0.4, 1.1));
        }
        m.pool.material.opacity = 0.1 + m.dark * 0.45;
        this.steam(m, dt);
        this.crowd(m, dt, cam);
        // a hawker's cry now and then, the murmur of it
        m.cry = (m.cry || 4) - dt;
        if (m.cry <= 0 && d < 35) {
          m.cry = 4 + Math.random() * 6;
          const vs = m.people.filter((a) => a.vendor), v = vs[Math.floor(Math.random() * vs.length)];
          if (v && v.stall.info.line) v.say(v.stall.info.line, 2.6);
          if (DV.Audio) DV.Audio.play('murmur', { x: m.x, z: m.z, range: 45, secs: 2.2, volume: 0.4 });
        }
        // after the curfew, a drone over the black market takes notice of whoever's in it
        if (!m.def.legal && d < m.w / 2 + 8) {
          m.risk = (m.risk || 0) + dt;
          const o = DV.Order && DV.Order.active && DV.Order.active();
          if (m.risk > 5 && o) { m.risk = 0; if ((o.drones || []).some((dr) => Math.hypot(dr.x - m.x, dr.z - m.z) < 45)) o.addNotice(3, 'A drone sweeps over the Under-Lamp Market.'); }
        }
      }
    },
    steam(m, dt) {
      const pos = m.steam.geometry.attributes.position.array;
      m.puffs.forEach((p, i) => {
        p.t = (p.t + dt * p.s) % 1;
        pos[i * 3] = p.x + Math.sin(p.t * 6 + i) * 0.15 * p.t; pos[i * 3 + 1] = p.y + p.t * 2.4; pos[i * 3 + 2] = p.z + Math.cos(p.t * 5 + i) * 0.15 * p.t;
      });
      m.steam.geometry.attributes.position.needsUpdate = true;
    },
    // the way from one place in the market to another: round the end of the stalls, not through them
    route(m, a0, o0, a1, o1) {
      const hw = m.w / 2, band = (a, o) => (Math.abs(a) > hw + 0.3 ? 'end' : Math.abs(o) < AISLE / 2 ? 'aisle' : o > 0 ? 'out+' : 'out-');
      const b0 = band(a0, o0), b1 = band(a1, o1);
      if (b0 === b1) return [[a1, o1]];
      const e0 = (b1 === 'end' ? Math.sign(a1) : b0 === 'end' ? Math.sign(a0) : Math.sign(a0 + a1) || 1) * (hw + 1.3);
      const pts = [];
      if (b0 !== 'end') pts.push([e0, o0]);
      if (b1 !== 'end') pts.push([e0, o1]);
      pts.push([a1, o1]);
      return pts;
    },
    local(m, x, z) { return m.along ? [x - m.x, z - m.z] : [m.z - z, x - m.x]; },
    // vendors cook and serve; sellers on the blankets mind their things; the customers go round, stop, point, talk,
    // buy, queue, and go on
    crowd(m, dt, cam) {
      for (const a of m.people) {
        a.next -= dt;
        if (a.vendor) {
          if (a.next <= 0) { a.next = 3 + Math.random() * 6; a.action = a.stall.food ? (a.action === 'cut' ? 'give' : 'cut') : (Math.random() < 0.5 ? 'point' : 'idle'); }
        } else if (a.seller || a.diner) {
          if (a.next <= 0) { a.next = 5 + Math.random() * 9; a.action = a.seller ? pick(Math.random, ['sit', 'sit_fold', 'sit_touch']) : pick(Math.random, ['sit', 'sit_touch', 'sit_fold', 'sit_clap']); }
        } else if (a.next <= 0 && !a.moving) {
          const s = pick(Math.random, Math.random() < 0.6 ? m.stalls : m.mats.length && Math.random() < 0.6 ? m.mats : m.trucks.length ? m.trucks : m.stalls);
          a.at = s; a.inLine = null; a.next = 6 + Math.random() * 12;
          const [la, lo] = this.local(m, a.x, a.z), ja = (Math.random() - 0.5) * 1.4, jo = (Math.random() - 0.5) * 0.6;
          const pts = this.route(m, la, lo, s.ca + ja, s.co + jo).map(([pa, po]) => this.toWorld(m, pa, po));
          a.walk(pts, 1.0 + Math.random() * 0.3, () => {
            a.face(s.x !== undefined ? s.x : s.fx, s.z !== undefined ? s.z : s.fz);
            a.action = Math.random() < 0.25 ? 'carry' : ['idle', 'point', 'talk'][Math.floor(Math.random() * 3)];
          });
        }
        a.update(dt, this.zone, cam);
        if (m.dark > 0) { const t = 1 + m.dark * 0.25; a.model.setTint(t, t * 0.88, t * 0.72); } // (in the bulbs' light)
      }
    },
    reset() { for (const m of this.list) if (m.built) this.unbuild(m); },
  };
  DV.Markets = M;
  DV.Events.on('zone:activated', () => { if (M.zone && DV.World.current !== M.zone) M.reset(); });
})();
