/* ==========================================================================
   OATHBOUND — the GPS route, and the map's fog.
   The route: from you to your waypoint (or, with none set, the objective),
   along the pavements and over the crossings — the city's walking network
   (js/game/streetlife.js), searched with A*. Drawn on the world map and the
   minimap; the distance under the minimap is the walk, not the crow's flight.
   The fog: the city in 20 m squares, each cleared the first time you come
   within 70 m of it. On the world map what you haven't seen is dark, and the
   shops and things to do in it aren't marked until you've been near them
   (the landmarks everyone knows are always there). Saved with the game.
     DV.GPS.update()       every frame (it does its sums twice a second)
     DV.GPS.pts / .len     the route, and how long it is (metres)
     DV.Fog.seen(x, z)     cleared?   DV.Fog.frac()   how much of the city
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  /* ---------------- the route ---------------- */
  // a small binary heap for A*'s open list
  class Heap {
    constructor() { this.a = []; }
    push(n, f) { const a = this.a; a.push([f, n]); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
    pop() {
      const a = this.a, top = a[0], last = a.pop();
      if (a.length) { a[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
      return top[1];
    }
    get size() { return this.a.length; }
  }

  const GPS = {
    pts: null, len: 0, kind: null, t: 0, key: '',
    on() { return DV.Settings.get('gps') !== false; },
    target() {
      const wp = DV.Waypoint && DV.Waypoint.get();
      if (wp) return [wp.x, wp.z, 'wp'];
      const cur = DV.Quests && DV.Quests.current && DV.Quests.current();
      if (cur && DV.Settings.get('questMarkers') !== false) { const tp = DV.UI.targetPos(DV.Quests.objTarget(cur.obj)); if (tp) return [tp[0], tp[1], 'quest']; }
      return null;
    },
    walk() { const z = DV.World.current; return z && z.id === 'testing_center' && z.streetLife ? z.streetLife.walk : null; },
    nearest(W, x, z) {
      let best = -1, bd = 1e9;
      for (const e of W.edgesNear(x, z, 60)) for (const ni of [W.edges[e].a, W.edges[e].b]) { const n = W.nodes[ni], d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = ni; } }
      if (best < 0) W.nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = i; } });
      return best;
    },
    route(W, sx, sz, tx, tz) {
      const s = this.nearest(W, sx, sz), t = this.nearest(W, tx, tz);
      if (s < 0 || t < 0) return null;
      const N = W.nodes, T = N[t], g = new Float64Array(N.length).fill(Infinity), from = new Int32Array(N.length).fill(-1), shut = new Uint8Array(N.length);
      const open = new Heap();
      g[s] = 0; open.push(s, Math.hypot(N[s].x - T.x, N[s].z - T.z));
      let n = 0;
      while (open.size && n++ < 20000) {
        const u = open.pop();
        if (u === t) break;
        if (shut[u]) continue;
        shut[u] = 1;
        for (const ei of N[u].edges) {
          const E = W.edges[ei], v = E.a === u ? E.b : E.a;
          if (shut[v]) continue;
          const ng = g[u] + E.len;
          if (ng < g[v]) { g[v] = ng; from[v] = u; open.push(v, ng + Math.hypot(N[v].x - T.x, N[v].z - T.z)); }
        }
      }
      if (from[t] < 0 && s !== t) return null;
      const pts = [[tx, tz]];
      for (let v = t; v >= 0; v = from[v]) { pts.push([N[v].x, N[v].z]); if (v === s) break; }
      pts.push([sx, sz]);
      pts.reverse();
      let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      return { pts, len };
    },
    update() {
      const now = performance.now();
      if (now - this.t < 500) return;
      this.t = now;
      const W = this.walk(), tg = this.on() && this.target(), P = DV.Player;
      if (!W || !tg || !P) { this.pts = null; this.len = 0; return; }
      // (close enough: no line needed)
      if (Math.hypot(tg[0] - P.x, tg[1] - P.z) < 12) { this.pts = null; this.len = Math.hypot(tg[0] - P.x, tg[1] - P.z); return; }
      const key = Math.round(tg[0]) + ',' + Math.round(tg[1]);
      // the same target, and you're still on the line: just trim it
      if (this.pts && key === this.key && this.onLine(P.x, P.z)) return;
      const r = this.route(W, P.x, P.z, tg[0], tg[1]);
      this.key = key; this.kind = tg[2];
      this.pts = r ? r.pts : null; this.len = r ? r.len : 0;
    },
    // are you within a few metres of the route? (then it holds; off it, it's worked out again)
    onLine(x, z) {
      const p = this.pts; if (!p) return false;
      let best = 1e9, bi = 0;
      for (let k = 1; k < p.length; k++) {
        const [ax, az] = p[k - 1], [bx, bz] = p[k], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
        const d = Math.hypot(ax + dx * t - x, az + dz * t - z);
        if (d < best) { best = d; bi = k; }
      }
      if (best > 6) return false;
      // drop what's behind you, and the length with it
      if (bi > 1) { p.splice(0, bi - 1); }
      p[0] = [x, z];
      let len = 0; for (let k = 1; k < p.length; k++) len += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
      this.len = len;
      return true;
    },
    colour() { return this.kind === 'quest' ? '#ffd36a' : '#8fd8ff'; },
  };

  /* ---------------- the fog ---------------- */
  const CELL = 20, REVEAL = 70;
  const Fog = {
    grid: null, n: 0, x0: 0, z0: 0, t: 0,
    st() { const w = DV.State.data.world || (DV.State.data.world = {}); return w; },
    ensure() {
      const CM = DV.CityMap; if (!CM || !DV.State || !DV.State.data) return false;
      if (this.grid && this._for === DV.State.data) return true;
      const F = CM.fence + 40;
      this.x0 = CM.centre[0] - F; this.z0 = CM.centre[1] - F; this.n = Math.ceil((2 * F) / CELL);
      this.grid = new Uint8Array(this.n * this.n);
      this._for = DV.State.data;
      const s = this.st().fog;
      if (s) { for (let i = 0; i < this.grid.length; i++) { const b = parseInt(s[i >> 2], 16) || 0; this.grid[i] = (b >> (i & 3)) & 1; } }
      else {
        // (a fresh map: the Testing District, where everyone starts, and your own street are known)
        const home = DV.State.data.player && DV.CityMap.homes[DV.State.data.player.upbringing];
        this.reveal(40, 60, 160, true);
        if (home) this.reveal(home.x, home.z, 140, true);
      }
      return true;
    },
    save() {
      let s = '';
      for (let i = 0; i < this.grid.length; i += 4) s += ((this.grid[i] | (this.grid[i + 1] << 1) | (this.grid[i + 2] << 2) | (this.grid[i + 3] << 3)) & 15).toString(16);
      this.st().fog = s;
    },
    cell(x, z) { const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL); return i < 0 || j < 0 || i >= this.n || j >= this.n ? -1 : j * this.n + i; },
    seen(x, z) { if (!this.ensure()) return true; const c = this.cell(x, z); return c < 0 || this.grid[c] === 1; },
    reveal(x, z, r, quiet) {
      if (!this.grid && !quiet && !this.ensure()) return;
      let changed = false;
      const i0 = Math.floor((x - r - this.x0) / CELL), i1 = Math.floor((x + r - this.x0) / CELL), j0 = Math.floor((z - r - this.z0) / CELL), j1 = Math.floor((z + r - this.z0) / CELL);
      for (let j = Math.max(0, j0); j <= Math.min(this.n - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(this.n - 1, i1); i++) {
        const cx = this.x0 + (i + 0.5) * CELL, cz = this.z0 + (j + 0.5) * CELL;
        if (Math.hypot(cx - x, cz - z) > r) continue;
        const k = j * this.n + i;
        if (!this.grid[k]) { this.grid[k] = 1; changed = true; }
      }
      if (changed) this.save();
    },
    frac() {
      if (!this.ensure()) return 0;
      const CM = DV.CityMap; let a = 0, b = 0;
      for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) {
        const cx = this.x0 + (i + 0.5) * CELL, cz = this.z0 + (j + 0.5) * CELL;
        if (Math.hypot(cx - CM.centre[0], cz - CM.centre[1]) > CM.fence) continue;
        b++; a += this.grid[j * this.n + i];
      }
      return b ? a / b : 0;
    },
    update() {
      const now = performance.now();
      if (now - this.t < 500) return;
      this.t = now;
      const z = DV.World.current, P = DV.Player;
      if (!z || z.id !== 'testing_center' || !P || !this.ensure()) return;
      this.reveal(P.x, P.z, REVEAL);
    },
    // the world map: everything not yet seen, darkened (in cells, drawn over the city)
    draw(g, X, Y, s) {
      if (!this.ensure()) return;
      const CM = DV.CityMap;
      g.save();
      g.beginPath(); g.arc(X(CM.centre[0]), Y(CM.centre[1]), CM.fence * s, 0, Math.PI * 2); g.clip();
      g.fillStyle = 'rgba(8, 9, 10, 0.62)';
      const w = CELL * s + 0.6;
      for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) {
        if (this.grid[j * this.n + i]) continue;
        g.fillRect(X(this.x0 + i * CELL) - 0.3, Y(this.z0 + j * CELL) - 0.3, w, w);
      }
      g.restore();
    },
  };

  DV.GPS = GPS;
  DV.Fog = Fog;
})();
