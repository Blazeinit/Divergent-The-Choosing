/* ==========================================================================
   OATHBOUND — every building on the street has a way in. Each building
   with a front on the pavement (js/game/lives.js's fronts: a door every ten
   metres) gets one real room inside it, through one real door, with no
   loading: what the room is follows from what the building is —
     home     a tenement stair (post boxes, a pram, the stairs going up),
              or the ground-floor flat itself (and whoever lives in it)
     work     the lobby (its desk, the directory of its floors: the
              building's name and use from DV.Purposes), or an office floor
     shop     a shop: a grocer, a baker, a hardware shop, a tailor, a
              bookseller; buy something at the counter
     cafe     a café (a cup at the counter); bar: a bar (a glass)
     depot    a depot: crates, racking, a workbench
   and one library near the Hub, the Odile Marsh Free Library, whose
   shelves you can take any book down from.
   How it's seamless: the building's facade shader cuts the wall where the
   door is (city.shared.cuts: the doors of the rooms built near the
   camera), the room is carved out of the building's collision box, the
   door swings open for anyone who walks up to it and shuts behind them,
   and the room is registered with the zone (indoors is indoors: the rain,
   the fog, the lights and the music all know it). Only the rooms near you
   are built (one mesh each, the door, the sign; people in the nearest few).
     DV.Interiors.attach(zone, city, lives)   → { update(dt) }
     DV.Interiors.list                        every room: { id, kind, name, door, room, … }
   Local frame of a room: a along the facade (from the room's middle),
   o in from the wall (0 at the facade).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const KINDS = {
    cafe: { W: 9, D: 7.5, H: 3.3, min: [6.5, 5.5], sign: '#3a2416' },
    bar: { W: 9, D: 7.5, H: 3.3, min: [6.5, 5.5], sign: '#2a1418' },
    store: { W: 8, D: 7, H: 3.3, min: [6, 5], sign: '#1f2a2e' },
    lobby: { W: 9, D: 7, H: 3.6, min: [6.5, 5.5], sign: '#22262a' },
    office: { W: 10, D: 8.5, H: 3.3, min: [7.5, 6.5], sign: null },
    hall: { W: 5, D: 6, H: 3.3, min: [4, 4.5], sign: null },
    flat: { W: 8, D: 7, H: 3.0, min: [6, 5], sign: null },
    depot: { W: 10, D: 9, H: 4.2, min: [7, 6], sign: '#2a2a22' },
    library: { W: 15, D: 11, H: 4.2, min: [14, 10], sign: '#1e2a22' },
  };
  const WY0 = 0.9, WY1 = 2.25; // (the front windows: from the sill to the head)
  const DOOR_W = 1.3, DOOR_H = 2.35, BUILD = 34, UNBUILD = 48, PEOPLE = 24, CUTS = 16;
  // when they're open, in minutes of the day ([from, to); to past 24:00 runs on into the small hours).
  // Homes never close; the library stays open until the lights ordinance
  const HOURS = { cafe: [390, 1260], bar: [960, 1560], store: [480, 1140], lobby: [480, 1080], office: [480, 1080], depot: [360, 1080], library: [540, 1440] };
  const hhmm = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); };

  // names, original to this game: made up from a few words each, the same every time for a building
  const N1 = ['Kettle', 'Coal', 'Lark', 'Anvil', 'Thimble', 'Copper', 'Wren', 'Ladder', 'Orchard', 'Granary', 'Barrow', 'Mill', 'Juniper', 'Bell', 'Harrow', 'Fennel', 'Tallow', 'Cinder'];
  const N2 = ['& Coal', '& Thistle', '& Spoon', '& Saw', 'House', 'Rooms', 'Corner', 'Table'];
  const CAFE = (r) => (r() < 0.5 ? 'The ' + pick(r, N1) + ' ' + pick(r, N2) : pick(r, ['Odd Hours', 'The Second Cup', 'The Long Table', 'Early Doors', 'The Steam Room', 'Half Past', 'The Warm Step', 'Grey Morning']));
  const BAR = (r) => 'The ' + pick(r, ['Drowned', 'Crooked', 'Sleeping', 'Last', 'Lame', 'Lucky', 'Broken', 'Honest', 'Quiet', 'Red']) + ' ' + pick(r, ['Fox', 'Wheel', 'Ferryman', 'Mare', 'Anchor', 'Bell', 'Kettle', 'Gate', 'Crow', 'Heron']);
  const STORES = [
    { kind: 'grocer', name: ['Grocer', 'Greengrocer', 'Fruit & Veg'], buy: ['apple', 1, 'an apple, bruised on one side'], goods: [[0.6, 0.2, 0.15], [0.3, 0.55, 0.2], [0.85, 0.6, 0.2], [0.55, 0.4, 0.25]] },
    { kind: 'baker', name: ['Bakery', 'Bread & Rolls', 'Bake House'], buy: ['bread_roll', 1, 'a brown roll, still warm'], goods: [[0.78, 0.55, 0.3], [0.68, 0.45, 0.25], [0.85, 0.7, 0.45]] },
    { kind: 'hardware', name: ['Hardware', 'Ironmonger', 'Tools & Fixings'], buy: ['mending_kit', 3, 'a mending kit, needles and thread and patches'], goods: [[0.45, 0.45, 0.48], [0.55, 0.3, 0.2], [0.3, 0.32, 0.36], [0.7, 0.6, 0.2]] },
    { kind: 'tailor', name: ['Tailor', 'Mending & Alterations', 'Outfitter'], buy: ['mending_kit', 3, 'a mending kit'], goods: [[0.3, 0.3, 0.55], [0.55, 0.2, 0.2], [0.5, 0.5, 0.48], [0.25, 0.4, 0.3]] },
    { kind: 'books', name: ['Books & Papers', 'Bookseller', 'Second-hand Books'], buy: ['candor_paper', 1, 'today\'s Daily Tell'], goods: [[0.5, 0.2, 0.15], [0.2, 0.3, 0.45], [0.6, 0.5, 0.3], [0.25, 0.35, 0.2]] },
    { kind: 'general', name: ['General Store', 'Provisions', 'Dry Goods'], buy: ['ration_tin', 2, 'a ration tin'], goods: [[0.6, 0.55, 0.45], [0.4, 0.35, 0.3], [0.7, 0.3, 0.2], [0.3, 0.4, 0.5]] },
  ];
  // the rooms the city's indoor stories happen in (js/data/roomquests.js): which kind, in which sector, and where
  // in it the story's person stands; the room's own staff or residents stay out of the way (staff/crowd false)
  const QUEST_ROOMS = {
    spare_flat: { kind: 'flat', look: 'abnegation', crowd: false, name: 'Maud Harlan\'s flat', at: (it) => [0, it.D / 2 + 0.6] },
    housing: { kind: 'lobby', look: 'abnegation', staff: false, lname: ['Office of Housing Allocation', 'who lives where, decided quietly'], at: (it) => [0, it.D - 1.4] },
    library: { kind: 'library', staff: false, at: () => [0, 3.7] },
    felix_office: { kind: 'office', look: 'erudite', crowd: false, at: (it) => [it.da * 0.4, Math.min(2.2, it.D - 2.5)] },
    cora_cafe: { kind: 'cafe', look: 'candor', staff: false, at: (it) => [it.da > 0 ? -it.W / 2 + 2.3 : it.W / 2 - 2.3, it.D - 0.7] },
    pim_flat: { kind: 'flat', look: 'candor', crowd: false, name: 'Pim Ashdown\'s flat', at: (it) => [0, it.D / 2 + 0.6] },
    joss_bar: { kind: 'bar', look: 'dauntless', at: (it) => [it.da > 0 ? -1.2 : 1.2, it.D - 3.0] },
    rhee_depot: { kind: 'depot', look: 'dauntless', crowd: false, at: (it) => [-Math.sign(it.da || 1) * (it.W / 2 - 1.25), 1.6] },
    agate_hall: { kind: 'hall', look: 'factionless', crowd: false, name: 'Agate\'s stair', at: (it) => [0, it.D - 1.8] },
    benny_store: { kind: 'store', look: 'downtown', store: 'grocer', staff: false, at: (it) => [it.da > 0 ? -it.W / 4 : it.W / 4, it.D - 1.1] },
  };
  const SURNAME = ['Calder', 'Marsh', 'Okafor', 'Brannock', 'Ivers', 'Pell', 'Rusk', 'Hale', 'Ostrova', 'Teague', 'Vance', 'Lindqvist', 'Amari', 'Doyle', 'Fenwick', 'Moreau', 'Szabo', 'Quill', 'Harlow', 'Achebe'];
  function pick(r, l) { return l[Math.floor(r() * l.length)]; }

  const I = {
    list: [], zone: null, grid: new Map(), built: [],
    /* ---------------- a room in every building ---------------- */
    attach(zone, city, lives) {
      const t0 = performance.now();
      this.zone = zone; this.city = city; this.list = []; this.grid = new Map(); this.built = []; this.scanT = 0; this.byFront = new Map(); this.walking = new Set();
      const fronts = (lives && lives.fronts) || [], kit = zone.streetKit, net = DV.CityMap.roadNet();
      const clears = (DV.Shops && DV.Shops.clearRects ? DV.Shops.clearRects() : []).concat(DV.Metro && DV.Metro.clearRects ? DV.Metro.clearRects() : []);
      const nearClear = (x, z, m) => clears.some((q) => x > q[0] - m && x < q[2] + m && z > q[1] - m && z < q[3] + m);
      const used = new Set();
      const cityBoxes = (x0, z0, x1, z1) => zone.colliders.query(x0, z0, x1, z1, []).filter((b) => b.tag === 'city' && b.enabled && b.y1 > 1.5 && b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0);
      // where a front's building is, and how a room of a kind would sit in it (or null)
      const fit = (f, kind) => {
        let nx = f.nx, nz = f.nz;
        if (Math.abs(nx) > 0.985) { nx = Math.sign(nx); nz = 0; } else if (Math.abs(nz) > 0.985) { nz = Math.sign(nz); nx = 0; } else return null;
        const host = cityBoxes(f.x + nx * 0.9 - 0.01, f.z + nz * 0.9 - 0.01, f.x + nx * 0.9 + 0.01, f.z + nz * 0.9 + 0.01).filter((b) => b.y1 > 3.6)[0];
        if (!host || used.has(host)) return null;
        const face = nx ? (nx > 0 ? host.x0 : host.x1) : (nz > 0 ? host.z0 : host.z1);
        if (Math.abs((nx ? f.x : f.z) - face) > 1.3) return null;
        const [lo, hi] = nx ? [host.z0, host.z1] : [host.x0, host.x1], len = hi - lo, dep = nx ? host.x1 - host.x0 : host.z1 - host.z0;
        const K = KINDS[kind], W = Math.min(K.W, len - 0.8), D = Math.min(K.D, dep - 1.0);
        if (W < K.min[0] || D < K.min[1]) return null;
        const at = nx ? f.z : f.x, mid = U.clamp(at, lo + W / 2 + 0.4, hi - W / 2 - 0.4);
        // (the door a couple of metres along from the front's own spot, where the street's people stand to
        // go in or wait at it, if the room's wide enough: they'd stand in the doorway otherwise)
        const lim = W / 2 - DOOR_W / 2 - 0.35, side = at - mid >= 0 ? -1 : 1, along = Math.abs(at + side * 2.1 - mid) <= lim ? at + side * 2.1 : at;
        const F = [-nx, -nz], al = [-F[1], F[0]];
        // (al runs one way or the other along the street: s turns an offset along the street into one along al)
        const s = nx ? al[1] : al[0];
        const da = s * U.clamp(along - mid, -(W / 2 - DOOR_W / 2 - 0.35), W / 2 - DOOR_W / 2 - 0.35);
        const c = nx ? [face, mid] : [mid, face];
        const door = [c[0] + al[0] * da, c[1] + al[1] * da];
        const pts = [[-W / 2, 0], [W / 2, 0], [-W / 2, D], [W / 2, D]].map(([a, o]) => [c[0] + al[0] * a - F[0] * o, c[1] + al[1] * a - F[1] * o]);
        const room = { x0: Math.min(...pts.map((p) => p[0])), z0: Math.min(...pts.map((p) => p[1])), x1: Math.max(...pts.map((p) => p[0])), z1: Math.max(...pts.map((p) => p[1])) };
        // nothing else of the city in it (a neighbour's box overlapping, a tower's podium), nothing in the way outside the door
        if (cityBoxes(room.x0 + 0.05, room.z0 + 0.05, room.x1 - 0.05, room.z1 - 0.05).some((b) => b !== host)) return null;
        for (const k of [0.6, 1.4]) {
          const ox = door[0] + F[0] * k, oz = door[1] + F[1] * k;
          if (net.onRoad(ox, oz, 0.3) || zone.colliders.blocked(ox, oz, 0.4, 'player') || (kit && kit.blocked(ox, oz, 0.45))) return null;
        }
        if (nearClear(door[0], door[1], 2.5)) return null;
        if (zone.rooms.some((q) => q.x0 < room.x1 && q.x1 > room.x0 && q.z0 < room.z1 && q.z1 > room.z0)) return null;
        // (nor anywhere behind a shop's or a station's own entrance: those buildings stay solid there)
        if (clears.some((q) => q[0] - 2.5 < room.x1 && q[2] + 2.5 > room.x0 && q[1] - 2.5 < room.z1 && q[3] + 2.5 > room.z0)) return null;
        return { host, F, al, c, door, da, W, D, room };
      };
      // the library first: the biggest kind of building, nearest the Hub, with an office front
      const hub = DV.CityMap.hub || DV.CityMap.centre;
      const works = fronts.filter((f) => f.role === 'work').sort((a, b) => Math.hypot(a.x - hub[0], a.z - hub[1]) - Math.hypot(b.x - hub[0], b.z - hub[1]));
      for (const f of works.slice(0, 500)) { const p = fit(f, 'library'); if (p) { used.add(p.host); this.add(zone, 'library', p, f); break; } }
      for (const f of fronts) {
        if (!f.role || f.role === 'hq') continue;
        const r = U.rng('int:' + f.id);
        const want = f.role === 'home' ? (r() < 0.45 ? 'flat' : 'hall') : f.role === 'work' ? (r() < 0.35 ? 'office' : 'lobby') : f.role === 'shop' ? 'store' : f.role === 'cafe' || f.role === 'venue' ? 'cafe' : f.role === 'bar' ? 'bar' : f.role === 'depot' ? 'depot' : 'hall';
        let kind = want, p = fit(f, kind);
        if (!p && (kind === 'office' || kind === 'depot')) { kind = kind === 'office' ? 'lobby' : 'store'; p = fit(f, kind); }
        if (!p && kind !== 'hall') { kind = 'hall'; p = fit(f, kind); }
        if (!p) continue;
        used.add(p.host);
        this.add(zone, kind, p, f);
      }
      // the rooms are found by a grid of their own (the zone's nav grid only covers the Loomhouse's)
      const me = this, base = zone.roomIndexAt;
      zone.roomIndexAt = function (x, z) {
        const i = base.call(this, x, z);
        if (i >= 0) return i;
        const l = me.grid.get(Math.floor(x / 16) * 4099 + Math.floor(z / 16));
        if (l) for (const k of l) { const q = this.rooms[k]; if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) return k; }
        return -1;
      };
      // buying, asking, reading: the thing you're standing at, in whichever room you're in
      const spot = () => me.spotHere();
      zone.interactables.push({
        id: 'interior_use', kind: 'action', follows: true, y: 1.2, radius: 1.6,
        get x() { const s = spot(); return s ? s.x : 1e9; }, get z() { const s = spot(); return s ? s.z : 1e9; },
        get label() { const s = spot(); return s ? s.label : ''; }, get name() { const s = spot(); return s ? s.name : ''; },
        cond: () => !!spot(), onUse: () => { const s = spot(); if (s) s.use(); },
      });
      // a free chair, stool or bench: sit (T to wait, as anywhere)
      const seat = () => me.seatHere();
      zone.interactables.push({
        id: 'interior_sit', kind: 'action', follows: true, y: 0.8, radius: 1.1,
        get x() { const s = seat(); return s ? s.x : 1e9; }, get z() { const s = seat(); return s ? s.z : 1e9; },
        label: 'Sit down', get name() { const it = me.current(); return it ? (it.kind === 'bar' ? 'A stool' : it.kind === 'lobby' ? 'A bench' : 'A chair') : ''; },
        cond: () => !!seat(), onUse: () => { const s = seat(); if (s) DV.Game.sitOn(s); },
      });
      // whoever's in the room: a word with them
      const who = () => me.personHere();
      zone.interactables.push({
        id: 'interior_talk', kind: 'action', follows: true, y: 1.5, radius: 1.8,
        get x() { const a = who(); return a ? a.x : 1e9; }, get z() { const a = who(); return a ? a.z : 1e9; },
        label: 'Talk to', get name() { const a = who(); return a ? me.callName(a) : ''; },
        cond: () => !!who(), onUse: () => { const a = who(); if (a) me.talk(a); },
      });
      // an errand's end: hand it over in the room it's for
      zone.interactables.push({
        id: 'interior_errand', kind: 'action', follows: true, y: 1.2, radius: 2.5,
        get x() { return me.errandHere() ? DV.Player.x : 1e9; }, get z() { return me.errandHere() ? DV.Player.z : 1e9; },
        get label() { const e = me.errandHere(); return e ? 'Hand over ' + e.what : ''; }, get name() { const e = me.errandHere(); return e ? e.toName : ''; },
        cond: () => !!me.errandHere(), onUse: () => me.deliver(),
      });
      this.registerErrand();
      // a locked door: what it says on it
      const shut = () => { const P = DV.Player; for (const it of me.built) if (it.closed && Math.hypot(P.x - it.door[0] - it.F[0] * 0.6, P.z - it.door[1] - it.F[1] * 0.6) < 1.4 && !(me.current() === it)) return it; return null; };
      zone.interactables.push({
        id: 'interior_shut', kind: 'action', follows: true, y: 1.4, radius: 1.5,
        get x() { const it = shut(); return it ? it.door[0] + it.F[0] * 0.3 : 1e9; }, get z() { const it = shut(); return it ? it.door[1] + it.F[1] * 0.3 : 1e9; },
        get label() { const it = shut(); return it ? 'Closed: open ' + me.hoursText(it) : ''; }, get name() { const it = shut(); return it ? (it.kind === 'lobby' || it.kind === 'office' ? me.lobbyName(it) : it.name) : ''; },
        cond: () => !!shut(), onUse: () => { const it = shut(); if (it) { DV.UI.notify('Locked. ' + (it.kind === 'lobby' || it.kind === 'office' ? me.lobbyName(it) : it.name) + ' opens at ' + hhmm(HOURS[it.kind][0]) + '.', 'info'); if (DV.Audio) DV.Audio.play('click'); } },
      });
      if (DV.MapMarks) DV.MapMarks.add(() => me.list.filter((x) => x.kind === 'cafe' || x.kind === 'bar' || x.kind === 'library').map((x) => ({ x: x.door[0], z: x.door[1], icon: x.kind === 'cafe' ? '☕' : x.kind === 'bar' ? '🍺' : '📚', label: x.name, color: '#d8b070', near: x.kind === 'library' ? 160 : 40 }))); // (the cafés and bars only close by on the minimap: there are hundreds)
      this.questRooms();
      this.attachMs = Math.round(performance.now() - t0);
      return { update: (dt) => this.update(dt) };
    },
    add(zone, kind, p, f) {
      const K = KINDS[kind], n = this.list.length, r = U.rng('intname:' + f.id);
      const it = { id: 'int' + n, kind, K, W: p.W, D: p.D, H: K.H, F: p.F, al: p.al, c: p.c, da: p.da, door: p.door, room: p.room, front: f, built: false, people: [], doorOpen: 0, seed: f.id, stand: [] };
      it.at = (a, o) => [p.c[0] + p.al[0] * a - p.F[0] * o, p.c[1] + p.al[1] * a - p.F[1] * o];
      if (kind === 'store') it.store = STORES[Math.floor(r() * STORES.length)];
      // the front windows: a shopfront's band of glass the width of the room (the facade's cut there too), or
      // at a home one sash window beside the door
      { const W = p.W, da = p.da, l = da - DOOR_W / 2 - 0.45 - (-W / 2 + 0.5), rr = W / 2 - 0.5 - (da + DOOR_W / 2 + 0.45);
        if (kind !== 'hall' && kind !== 'flat') it.winA = [-W / 2 + 0.55, W / 2 - 0.55];
        else if (Math.max(l, rr) >= 0.8) it.winA = rr >= l ? [da + DOOR_W / 2 + 0.45, Math.min(W / 2 - 0.5, da + DOOR_W / 2 + 1.95)] : [Math.max(-W / 2 + 0.5, da - DOOR_W / 2 - 1.95), da - DOOR_W / 2 - 0.45];
        else it.winA = null;
        // (the panes: the band less the door and its piers)
        it.segs = [];
        if (it.winA) for (const [a0, a1] of [[it.winA[0], Math.min(it.winA[1], da - DOOR_W / 2 - 0.3)], [Math.max(it.winA[0], da + DOOR_W / 2 + 0.3), it.winA[1]]]) if (a1 - a0 >= 0.6) it.segs.push([a0, a1]);
      }
      if (kind === 'library') f.purpose = { name: 'The Odile Marsh Free Library', use: 'free to anyone, until the lights ordinance' };
      it.name = kind === 'cafe' ? CAFE(r) : kind === 'bar' ? BAR(r) : kind === 'library' ? 'The Odile Marsh Free Library'
        : kind === 'store' ? pick(r, SURNAME) + '\'s ' + pick(r, it.store.name) : kind === 'depot' ? pick(r, ['Carters\' Depot', 'Wall Supply Depot', 'Salvage Store', 'Works Depot', 'Coal & Coke']) + ', ' + pick(r, ['Bay ', 'Gate ', 'Store ']) + (1 + Math.floor(r() * 9))
          : kind === 'flat' ? 'The ' + pick(r, SURNAME) + 's\' flat' : kind === 'hall' ? (f.street || 'Tenement') + ', stair ' + (1 + Math.floor(r() * 40)) : null;
      // carve: the building's box comes out, what's left of it round the room goes back; the front wall either side of the door
      const cols = zone.colliders, box = p.host, room = p.room, y1 = box.y1, opt = { y1, tag: 'city' };
      box.enabled = false;
      if (room.x0 > box.x0) cols.add(box.x0, box.z0, room.x0, box.z1, opt);
      if (room.x1 < box.x1) cols.add(room.x1, box.z0, box.x1, box.z1, opt);
      if (room.z0 > box.z0) cols.add(room.x0, box.z0, room.x1, room.z0, opt);
      if (room.z1 < box.z1) cols.add(room.x0, room.z1, room.x1, box.z1, opt);
      const wall = (a0, a1, o) => { if (a1 - a0 < 0.02) return; const [ax, az] = it.at(a0, 0), [bx, bz] = it.at(a1, 0.25); cols.add(ax, az, bx, bz, Object.assign({ y1, tag: 'city' }, o)); }; // (the building's own wall: its facade is what's drawn there)
      wall(-it.W / 2, it.da - DOOR_W / 2); wall(it.da + DOOR_W / 2, it.W / 2);
      wall(it.da - DOOR_W / 2, it.da + DOOR_W / 2, { y0: DOOR_H }); // (over the door: the camera's)
      // (the door itself, shut and locked out of hours: solid then, to whoever's outside)
      { const [ax, az] = it.at(it.da - DOOR_W / 2, -0.05), [bx, bz] = it.at(it.da + DOOR_W / 2, 0.25); it.lock = cols.add(ax, az, bx, bz, { y1: DOOR_H, tag: 'city', enabled: false }); }
      // indoors is indoors
      const lights = [];
      for (let a = -it.W / 2 + 2; a <= it.W / 2 - 1.5; a += 3.2) for (let o = 1.8; o < it.D - 0.8; o += 3) { const [x, z] = it.at(a, o); lights.push({ x, y: K.H - 0.1, z, intensity: 0.55, range: 5.5, color: [1, 0.92, 0.78], fixture: 'none' }); }
      it.roomDef = { id: 'int_' + n, name: it.name || 'Lobby', x0: room.x0, z0: room.z0, x1: room.x1, z1: room.z1, h: K.H, exterior: false, interior: kind, noMap: true, light: { ambient: [0.42, 0.4, 0.38] }, lights };
      zone.rooms.push(it.roomDef);
      const k = zone.rooms.length - 1;
      for (let gx = Math.floor(room.x0 / 16); gx <= Math.floor(room.x1 / 16); gx++) for (let gz = Math.floor(room.z0 / 16); gz <= Math.floor(room.z1 / 16); gz++) {
        const key = gx * 4099 + gz; let l = this.grid.get(key); if (!l) this.grid.set(key, (l = [])); l.push(k);
      }
      this.list.push(it);
      this.byFront.set(f.id, it);
    },
    // open now? (homes always)
    isOpen(it, m) {
      const h = HOURS[it.kind]; if (!h) return true;
      if (m === undefined) m = DV.Clock.minutes();
      return (m >= h[0] && m < h[1]) || (h[1] > 1440 && m < h[1] - 1440);
    },
    hoursText(it) { const h = HOURS[it.kind]; return h ? hhmm(h[0]) + ' to ' + hhmm(h[1]) : ''; },
    // each story's room: of its kind, in its sector, the one nearest the middle of all such rooms there (the same every time)
    questRooms() {
      this.quest = {};
      for (const key in QUEST_ROOMS) {
        const Q = QUEST_ROOMS[key];
        const l = this.list.filter((it) => it.kind === Q.kind && !it.quest && (!Q.store || (it.store && it.store.kind === Q.store)) && (!Q.look || ((DV.CityMap.district(it.door[0], it.door[1]).d || {}).look || (DV.CityMap.district(it.door[0], it.door[1]).d || {}).id) === Q.look));
        if (!l.length) continue;
        const mx = l.reduce((a, it) => a + it.door[0], 0) / l.length, mz = l.reduce((a, it) => a + it.door[1], 0) / l.length;
        const it = l.sort((a, b) => Math.hypot(a.door[0] - mx, a.door[1] - mz) - Math.hypot(b.door[0] - mx, b.door[1] - mz))[0];
        it.quest = key; it.questDef = Q;
        if (Q.lname) { it.lname = Q.lname[0]; it.luse = Q.lname[1]; it.roomDef.name = Q.lname[0]; }
        if (Q.name) { it.name = Q.name; it.roomDef.name = Q.name; } // (a home is whoever lives in it)
        this.quest[key] = it;
      }
    },
    // where a story's person stands just now ([x, z, rot]), or false (no room, or it's shut)
    questSpot(key) {
      const it = this.quest && this.quest[key]; if (!it || !this.isOpen(it)) return false;
      const [a, o] = it.questDef.at(it), [x, z] = it.at(a, o);
      return [x, z, U.yawTo(x, z, it.door[0], it.door[1])];
    },
    questRoom(key) { return (this.quest && this.quest[key]) || null; },
    // is walking into this room a discovery? the first café, the first bar, the first of every kind; the library;
    // a room a story happens in. (The rest are just doors: two thousand of them, and none of them news.)
    worthFinding(roomDef) {
      const it = this.list.find((x) => x.roomDef === roomDef); if (!it) return false;
      if (it.kind === 'library' || it.quest) return true;
      const w = DV.State.data.world, seen = w.roomKinds || (w.roomKinds = {});
      if (seen[it.kind]) return false;
      seen[it.kind] = true;
      return true;
    },
    lobbyName(it) {
      if (it.lname) return it.lname;
      const p = DV.Purposes && it.front ? DV.Purposes.of(it.front) : null;
      it.lname = p ? p.name : 'Council Offices';
      it.luse = p ? p.use : 'clerks, forms and a long wait';
      it.roomDef.name = it.lname;
      return it.lname;
    },

    /* ---------------- building one ---------------- */
    build(it) {
      const MB = new DV.Vehicles.MB(), W = it.W, D = it.D, H = it.H, da = it.da, r = U.rng('interior:' + it.seed);
      const PAL = {
        cafe: [[0.42, 0.3, 0.2], [0.78, 0.66, 0.5], [0.32, 0.22, 0.15]], bar: [[0.3, 0.2, 0.14], [0.5, 0.3, 0.24], [0.2, 0.13, 0.09]],
        store: [[0.5, 0.46, 0.4], [0.74, 0.72, 0.62], [0.3, 0.26, 0.22]], lobby: [[0.62, 0.6, 0.56], [0.82, 0.8, 0.76], [0.3, 0.3, 0.32]],
        office: [[0.4, 0.42, 0.44], [0.76, 0.78, 0.74], [0.3, 0.32, 0.3]], hall: [[0.45, 0.32, 0.24], [0.62, 0.58, 0.48], [0.3, 0.22, 0.16]],
        flat: [[0.48, 0.36, 0.26], [0.7, 0.64, 0.52], [0.36, 0.28, 0.2]], depot: [[0.42, 0.42, 0.4], [0.55, 0.55, 0.52], [0.3, 0.3, 0.28]],
        library: [[0.36, 0.26, 0.18], [0.6, 0.55, 0.46], [0.26, 0.18, 0.12]],
      }[it.kind];
      // (each home its own paint)
      const wallC = it.kind === 'flat' || it.kind === 'hall' ? [PAL[1][0] * (0.85 + r() * 0.3), PAL[1][1] * (0.85 + r() * 0.25), PAL[1][2] * (0.8 + r() * 0.3)] : PAL[1];
      const ry = Math.atan2(-it.al[1], it.al[0]);
      MB.push(it.c[0], 0, it.c[1], ry);
      const box = (a, y, o, sa, sy, so, c, op) => MB.box(a, y, o, sa, sy, so, c, op);
      // what stands on the floor keeps out of the way in from the door
      const clear = (a, o, sa, so) => !(Math.abs(a - da) < sa / 2 + 0.9 && o - so / 2 < 2.4);
      const first = !it.colsMade;
      if (first) it.solids = [];
      const solid = (a, o, sa, so, h) => { if (first) it.solids.push([a, o, sa, so, h || 1]); };
      // the shell: floor, ceiling, the walls facing in, a skirting and a picture rail
      box(0, -0.01, D / 2, W, 0.12, D, PAL[0]); // (its top just over the pavement's, which runs on under the buildings)
      box(0, H, D / 2, W, 0.08, D, [0.86, 0.84, 0.78]);
      box(0, H / 2, D - 0.05, W, H, 0.1, wallC);
      for (const s of [-1, 1]) box(s * (W / 2 - 0.05), H / 2, D / 2, 0.1, H, D, wallC);
      // the front wall round the windows: under the sills and over the heads all the way; between, the glass,
      // and where there's no glass, wall (or, inside the shopfront's band, its painted framing)
      const home = it.kind === 'hall' || it.kind === 'flat';
      const frame = home ? [0.82, 0.8, 0.74] : [[0.12, 0.15, 0.13], [0.32, 0.09, 0.07], [0.1, 0.13, 0.22], [0.24, 0.17, 0.1], [0.08, 0.08, 0.08]][Math.floor(r() * 5)];
      const band = it.winA || [0, 0], segs = it.segs;
      for (const [a0, a1] of [[-W / 2, da - DOOR_W / 2], [da + DOOR_W / 2, W / 2]]) {
        if (a1 - a0 < 0.01) continue;
        box((a0 + a1) / 2, WY0 / 2, 0.2, a1 - a0, WY0, 0.1, wallC);
        box((a0 + a1) / 2, (WY1 + H) / 2, 0.2, a1 - a0, H - WY1, 0.1, wallC);
        const cutsA = [a0, a1, band[0], band[1]].concat(...segs).filter((v) => v >= a0 && v <= a1).sort((x, y) => x - y);
        for (let k = 0; k + 1 < cutsA.length; k++) {
          const p0 = cutsA[k], p1 = cutsA[k + 1], m = (p0 + p1) / 2;
          if (p1 - p0 < 0.005 || segs.some(([g0, g1]) => m > g0 && m < g1)) continue;
          box(m, (WY0 + WY1) / 2, 0.2, p1 - p0, WY1 - WY0, 0.1, m > band[0] && m < band[1] ? frame : wallC);
        }
      }
      for (const [g0, g1] of segs) {
        const m = (g0 + g1) / 2, w = g1 - g0, n = Math.max(1, Math.round(w / (home ? 0.6 : 1.4)));
        box(m, WY0 - 0.03, 0.13, w + 0.1, 0.06, 0.32, frame); // (the sill, out over the street a little)
        box(m, WY1 + 0.03, 0.2, w + 0.1, 0.06, 0.14, frame);
        for (const e of [g0, g1]) box(e, (WY0 + WY1) / 2, 0.2, 0.06, WY1 - WY0, 0.12, frame);
        for (let k = 1; k < n; k++) box(g0 + (k * w) / n, (WY0 + WY1) / 2, 0.2, 0.05, WY1 - WY0, 0.1, frame);
        box(m, home ? (WY0 + WY1) / 2 : WY1 - 0.4, 0.2, w, 0.05, 0.1, frame); // (the transom bar; a home's meeting rail)
      }
      box(da, (DOOR_H + H) / 2, 0.2, DOOR_W, H - DOOR_H, 0.1, wallC);
      box(0, 0.08, D - 0.11, W, 0.14, 0.02, PAL[2]); for (const s of [-1, 1]) box(s * (W / 2 - 0.11), 0.08, D / 2, 0.02, 0.14, D, PAL[2]);
      box(0, H - 0.35, D - 0.11, W, 0.05, 0.02, PAL[2]);
      // the reveal of the doorway (the wall's thickness, from the street in), its frame and its step
      for (const s of [-1, 1]) box(da + s * (DOOR_W / 2 + 0.06), DOOR_H / 2, 0.08, 0.12, DOOR_H, 0.34, PAL[2]);
      box(da, DOOR_H + 0.06, 0.08, DOOR_W + 0.24, 0.12, 0.34, PAL[2]);
      box(da, 0.02, 0.08, DOOR_W, 0.04, 0.34, [0.4, 0.38, 0.35]);
      // a mat inside the door
      box(da, 0.06, 0.85, 1.1, 0.02, 0.7, [0.3, 0.22, 0.16]);
      // the lights in the ceiling
      for (let a = -W / 2 + 2; a <= W / 2 - 1.5; a += 3.2) for (let o = 1.8; o < D - 0.8; o += 3) box(a, H - 0.06, o, 0.6, 0.04, 0.6, [1.3, 1.2, 1.0], { emit: true });
      it.spots = []; it.seats = []; it.stand = []; it.staff = null;
      const C = { box, clear, solid, r, W, D, H, da, mb: MB };
      this['dress_' + it.kind](it, C);
      MB.pop();
      // (pulled forward like the pavement is, and harder: the pavement runs on under the floor, an inch or two down)
      const mesh = new THREE.Mesh(MB.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
      mesh.name = 'interior';
      // the glass: see-through, tinted, a little more of a mirror by day (the street's light on it) than by night
      const parts = [mesh];
      let win = null;
      if (it.segs.length) {
        const GM = new DV.Vehicles.MB();
        GM.push(it.c[0], 0, it.c[1], ry);
        for (const [g0, g1] of it.segs) GM.box((g0 + g1) / 2, (WY0 + WY1) / 2, 0.2, g1 - g0, WY1 - WY0, 0.015, [1, 1, 1], { emit: true });
        GM.pop();
        win = new THREE.Mesh(GM.geometry(), new THREE.MeshBasicMaterial({ color: 0x86a0a8, transparent: true, opacity: 0.3, depthWrite: false, fog: true }));
        win.name = 'interior_windows'; win.renderOrder = 2;
        parts.push(win);
      }
      // the door: a leaf with a glass panel (or panels, at a home), hinged on one side, flush with the facade, swinging in
      const door = new THREE.Group(), leaf = new THREE.Group(), DM = new DV.Vehicles.MB();
      const dc = it.kind === 'lobby' || it.kind === 'office' ? [0.2, 0.22, 0.24] : it.kind === 'depot' ? [0.32, 0.36, 0.3] : [[0.34, 0.2, 0.12], [0.2, 0.28, 0.24], [0.42, 0.16, 0.12], [0.18, 0.2, 0.3], [0.3, 0.28, 0.26]][Math.floor(r() * 5)];
      DM.box(DOOR_W / 2, DOOR_H / 2, 0, DOOR_W - 0.02, DOOR_H - 0.02, 0.06, dc);
      if (it.kind !== 'hall' && it.kind !== 'flat') DM.box(DOOR_W / 2, DOOR_H * 0.62, 0, DOOR_W * 0.62, DOOR_H * 0.42, 0.075, [0.5, 0.6, 0.66]);
      else for (const y of [0.55, 1.6]) DM.box(DOOR_W / 2, y, 0, DOOR_W * 0.7, 0.7, 0.075, dc.map((v) => v * 0.8));
      for (const s of [-1, 1]) DM.box(DOOR_W - 0.14, 1.05, s * 0.05, 0.04, 0.04, 0.1, [0.75, 0.62, 0.3]);
      leaf.add(new THREE.Mesh(DM.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })));
      door.add(leaf);
      const [hx, hz] = it.at(da - DOOR_W / 2, -0.02);
      door.position.set(hx, 0, hz); door.rotation.y = ry;
      door.name = 'interior_door';
      it.leaf = leaf;
      parts.push(door);
      // the sign over the door, on the street (or a house number by it)
      const title = it.kind === 'lobby' ? this.lobbyName(it) : it.name;
      if (it.K.sign && title && DV.Tex.sign) {
        const t = DV.Tex.sign(title.toUpperCase(), { w: 512, h: 64, bg: it.K.sign, color: '#f0e2c0', size: 30, border: false });
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(W - 1, 4.2), 0.52), new THREE.MeshBasicMaterial({ map: t, fog: true }));
        const [sx, sz] = it.at(da, -0.07);
        sign.position.set(sx, DOOR_H + 0.4, sz);
        sign.rotation.y = Math.atan2(it.F[0], it.F[1]);
        sign.name = 'interior_sign';
        parts.push(sign);
        // (on a board of its own, a little proud of the wall, with an edge to it)
        const bw = Math.min(W - 1, 4.2) + 0.16, board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.66, 0.05), new THREE.MeshBasicMaterial({ color: 0x1a1410, fog: true }));
        const [bx, bz] = it.at(da, -0.035);
        board.position.set(bx, DOOR_H + 0.4, bz); board.rotation.y = sign.rotation.y; board.name = 'interior_sign';
        parts.push(board);
      } else if (DV.Tex.sign) {
        if (it.kind === 'office') this.lobbyName(it);
        const t = DV.Tex.sign(String(1 + (Math.abs(Math.round(it.door[0] * 7 + it.door[1] * 3)) % 180)), { w: 64, h: 64, bg: '#e8e2d0', color: '#202020', size: 34, border: false });
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: t, fog: true }));
        const [sx, sz] = it.at(da + DOOR_W / 2 + 0.3, -0.05);
        plate.position.set(sx, 1.7, sz); plate.rotation.y = Math.atan2(it.F[0], it.F[1]); plate.name = 'interior_sign';
        parts.push(plate);
      }
      for (const p of parts) this.zone.group.add(p);
      it.parts = parts; it.mesh = mesh; it.win = win; it.built = true;
      // the furniture's collision (made once; switched off while the room's not built)
      if (first) {
        it.cols = it.solids.map(([a, o, sa, so, h]) => { const [ax, az] = it.at(a - sa / 2, o - so / 2), [bx, bz] = it.at(a + sa / 2, o + so / 2); return this.zone.colliders.add(ax, az, bx, bz, { y1: h, tag: 'interior', camera: false }); });
        it.colsMade = true;
      }
      for (const b of it.cols) b.enabled = true;
    },

    /* ---------------- what's in each ---------------- */
    // a table with a chair either side (a and o: the table's middle); seats where people can sit
    table(it, C, a, o, wood, dark, round) {
      const { box, clear, solid, r } = C;
      if (!clear(a, o, 1.8, 1.4) || Math.abs(a) > it.W / 2 - 1.0 || o > it.D - 0.9 || o < 0.9) return false;
      box(a, 0.74, o, round ? 0.75 : 0.9, 0.04, round ? 0.75 : 0.8, wood); box(a, 0.37, o, 0.08, 0.74, 0.08, dark);
      solid(a, o, 0.8, 0.8, 0.76);
      for (const s of [-1, 1]) {
        box(a + s * 0.68, 0.45, o, 0.4, 0.05, 0.4, dark); box(a + s * 0.86, 0.7, o, 0.04, 0.5, 0.4, dark);
        for (const e of [-0.16, 0.16]) for (const f of [-0.16, 0.16]) box(a + s * 0.68 + e, 0.22, o + f, 0.03, 0.44, 0.03, dark);
        it.seats.push({ a: a + s * 0.68, o, face: [a, o] });
      }
      box(a + (r() - 0.5) * 0.3, 0.8, o + (r() - 0.5) * 0.3, 0.1, 0.09, 0.1, [0.92, 0.9, 0.86]);
      return true;
    },
    counter(it, C, a, o, w, wood, top) {
      const { box, solid } = C;
      box(a, 0.52, o, w, 1.04, 0.7, wood); box(a, 1.07, o, w + 0.1, 0.05, 0.8, top || [0.7, 0.66, 0.6]);
      solid(a, o, w, 0.7, 1.1);
    },
    dress_cafe(it, C) {
      const { box, r, W, D, da } = C, wood = [0.4, 0.27, 0.17], dark = [0.22, 0.15, 0.1];
      const ca = da > 0 ? -W / 2 + 2.3 : W / 2 - 2.3, cw = Math.min(4, W / 2 - 0.5);
      this.counter(it, C, ca, D - 1.4, cw, wood);
      box(ca - cw / 2 + 0.5, 1.38, D - 1.45, 0.38, 0.55, 0.38, [0.7, 0.7, 0.72]); box(ca - cw / 2 + 0.5, 1.7, D - 1.45, 0.2, 0.08, 0.2, [0.3, 0.3, 0.3]);
      for (let k = 0; k < 5; k++) box(ca - 0.4 + k * 0.17, 1.16, D - 1.25, 0.09, 0.12, 0.09, [0.9, 0.88, 0.82]);
      box(ca + cw / 2 - 0.6, 1.28, D - 1.4, 0.9, 0.36, 0.55, [1.15, 1.0, 0.8], { emit: true });
      for (let k = 0; k < 6; k++) box(ca + cw / 2 - 0.95 + (k % 3) * 0.3, 1.17 + Math.floor(k / 3) * 0.16, D - 1.4, 0.18, 0.06, 0.18, [0.75, 0.5, 0.28]);
      box(ca, 2.3, D - 0.12, 2.4, 0.85, 0.04, [0.12, 0.13, 0.12]);
      for (let k = 0; k < 6; k++) box(ca - 0.6 + (k % 2) * 1.2, 2.55 - Math.floor(k / 2) * 0.24, D - 0.1, 0.9, 0.04, 0.01, [0.85, 0.84, 0.78]);
      it.spots.push({ a: ca, o: D - 2.25, label: 'Buy a cup of chicory (2 scrip)', name: it.name, use: () => this.buy(it, 2, 'A cup of chicory at ' + it.name + ', bitter and hot.', null, 35) });
      it.staff = [ca, D - 0.7];
      for (let a = -W / 2 + 1.4; a <= W / 2 - 1.4; a += 2.4) for (const o of [1.7, D - 3.2]) if (!(o > D - 3.5 && Math.abs(a - ca) < cw / 2 + 1)) this.table(it, C, a, o, wood, dark, true);
      box(-ca * 0.98, 0.3, D - 0.6, 0.5, 0.6, 0.5, [0.45, 0.3, 0.2]); box(-ca * 0.98, 1.0, D - 0.6, 0.7, 0.9, 0.7, [0.25, 0.45, 0.22]);
      const nb = -Math.sign(ca) * (W / 2 - 0.12);
      box(nb, 1.5, D / 2, 0.03, 0.8, 1.2, [0.55, 0.42, 0.28]);
      for (let k = 0; k < 6; k++) box(nb * 0.998, 1.3 + (k % 2) * 0.35, D / 2 - 0.45 + Math.floor(k / 2) * 0.4, 0.03, 0.2, 0.25, [0.9, 0.88, 0.8 - r() * 0.3]);
    },
    dress_bar(it, C) {
      const { box, solid, r, W, D, da } = C, wood = [0.3, 0.18, 0.1], dark = [0.16, 0.1, 0.07];
      // the bar along the back, the bottles on the shelves behind it, stools along it; tables, a dartboard
      const bw = W - 2.2;
      box(0, 0.55, D - 1.5, bw, 1.1, 0.6, wood); box(0, 1.12, D - 1.5, bw + 0.1, 0.05, 0.75, [0.4, 0.26, 0.16]); solid(0, D - 1.5, bw, 0.6, 1.15);
      box(0, 0.1, D - 1.85, bw, 0.04, 0.04, [0.7, 0.6, 0.3]);
      for (const y of [1.4, 1.85]) { box(0, y, D - 0.25, bw, 0.04, 0.3, wood); for (let a = -bw / 2 + 0.1; a < bw / 2 - 0.1; a += 0.12 + r() * 0.06) box(a, y + 0.16, D - 0.25, 0.07, 0.28 + r() * 0.08, 0.07, [0.2 + r() * 0.4, 0.25 + r() * 0.35, 0.1 + r() * 0.2]); }
      box(0, 2.45, D - 0.12, 1.6, 0.5, 0.03, [0.7, 0.3, 0.2], { emit: true });
      for (let a = -bw / 2 + 0.5; a < bw / 2 - 0.3; a += 0.9) { box(a, 0.75, D - 2.2, 0.36, 0.06, 0.36, [0.5, 0.2, 0.16]); box(a, 0.37, D - 2.2, 0.06, 0.74, 0.06, dark); it.seats.push({ a, o: D - 2.2, face: [a, D], y: 0.75 }); }
      it.spots.push({ a: 0, o: D - 2.6, label: 'Buy a glass of cider (3 scrip)', name: it.name, use: () => this.buy(it, 3, 'A glass of hard cider at ' + it.name + '. It goes down warm.', null, 15) });
      it.staff = [0, D - 0.85];
      for (let a = -W / 2 + 1.4; a <= W / 2 - 1.4; a += 2.6) this.table(it, C, a, 1.8, wood, dark, true);
      const dx = -Math.sign(da || 1) * (W / 2 - 0.08);
      box(dx, 1.75, 2.2, 0.04, 0.45, 0.45, [0.15, 0.15, 0.13]); box(dx * 0.998, 1.75, 2.2, 0.04, 0.3, 0.3, [0.7, 0.62, 0.45]);
    },
    dress_store(it, C) {
      const { box, solid, r, W, D, da } = C, S = it.store, wood = [0.42, 0.32, 0.22];
      // shelves round the walls full of the goods, a counter with a till, a table of goods in the middle
      for (const s of [-1, 1]) {
        const a = s * (W / 2 - 0.3);
        box(a, 1.1, D / 2 + 0.6, 0.5, 2.2, D - 2.4, wood); solid(a, D / 2 + 0.6, 0.5, D - 2.4, 2.2);
        for (let lv = 0; lv < 4; lv++) for (let o = 1.9; o < D - 0.5; o += 0.32) box(a - s * 0.05, 0.35 + lv * 0.5, o, 0.32, 0.16 + r() * 0.14, 0.26, pick(r, S.goods));
      }
      box(0, 1.1, D - 0.3, W - 1.2, 2.2, 0.06, wood);
      for (let a = -W / 2 + 0.9; a < W / 2 - 0.8; a += 0.32) for (let lv = 0; lv < 4; lv++) box(a, 0.35 + lv * 0.5, D - 0.42, 0.26, 0.16 + r() * 0.14, 0.2, pick(r, S.goods));
      const ca = da > 0 ? -W / 4 : W / 4;
      this.counter(it, C, ca, D - 1.8, 2.2, wood, [0.6, 0.55, 0.45]);
      box(ca + 0.6, 1.25, D - 1.8, 0.4, 0.3, 0.35, [0.25, 0.25, 0.25]); box(ca - 0.5, 1.15, D - 1.75, 0.5, 0.12, 0.3, pick(r, S.goods));
      it.spots.push({ a: ca, o: D - 2.6, label: 'Buy ' + S.buy[2].split(',')[0] + ' (' + S.buy[1] + ' scrip)', name: it.name, use: () => this.buy(it, S.buy[1], 'You buy ' + S.buy[2] + ' at ' + it.name + '.', S.buy[0]) });
      it.staff = [ca, D - 1.1];
      if (D > 6 && C.clear(-ca, 2.9, 1.6, 1)) { box(-ca, 0.45, 2.9, 1.4, 0.9, 0.8, wood); solid(-ca, 2.9, 1.4, 0.8, 0.9); for (let k = 0; k < 8; k++) box(-ca - 0.5 + (k % 4) * 0.33, 0.98, 2.7 + Math.floor(k / 4) * 0.4, 0.26, 0.14, 0.3, pick(r, S.goods)); it.stand.push([-ca, 2.0]); }
    },
    dress_lobby(it, C) {
      const { box, solid, W, D, H, da } = C, stone = [0.5, 0.5, 0.52], metal = [0.62, 0.64, 0.66];
      box(0, 0.058, D / 2, W - 1, 0.01, D - 1, [0.52, 0.5, 0.46]);
      for (const s of [-1, 1]) if (Math.abs(s * 2.6 - da) > 1.4 && W > 7.5) { box(s * 2.6, H / 2, D / 2 + 0.6, 0.5, H, 0.5, stone); solid(s * 2.6, D / 2 + 0.6, 0.5, 0.5, H); }
      this.counter(it, C, 0, D - 2.1, Math.min(3.2, W - 3), [0.3, 0.28, 0.3], [0.62, 0.6, 0.58]);
      box(0.6, 1.25, D - 2.2, 0.4, 0.25, 0.05, [0.45, 0.75, 0.6], { emit: true });
      for (const s of [-1, 1]) { box(s * 2.0, 1.2, D - 0.12, 1.2, 2.3, 0.04, metal); box(s * 2.0, 1.2, D - 0.1, 0.02, 2.3, 0.04, [0.3, 0.3, 0.32]); box(s * 2.0, 2.55, D - 0.11, 0.3, 0.12, 0.02, [1.2, 0.8, 0.3], { emit: true }); }
      const sa = -Math.sign(da || 1) * (W / 2 - 0.12);
      box(sa, 1.6, D / 2 - 0.5, 0.03, 1.2, 1.6, [0.16, 0.17, 0.18]);
      for (let k = 0; k < 7; k++) box(sa * 0.998, 2.05 - k * 0.14, D / 2 - 0.5, 0.03, 0.05, 1.3, [0.85, 0.84, 0.78]);
      if (!it.quest) it.spots.push({ a: 0, o: D - 2.9, label: 'Ask at the desk', name: () => this.lobbyName(it), use: () => this.ask(it) });
      it.spots.push({ a: sa - Math.sign(sa) * 0.8, o: D / 2 - 0.5, label: 'Read the directory', name: 'Directory of floors', use: () => this.directory(it) });
      it.staff = [0, D - 1.4];
      for (const s of [-1, 1]) {
        const a = s * (W / 2 - 1.1); if (!C.clear(a, 2.0, 1.6, 0.5)) continue;
        box(a, 0.42, 2.0, 1.6, 0.08, 0.5, [0.4, 0.3, 0.2]); box(a, 0.21, 2.0, 0.08, 0.42, 0.4, metal); solid(a, 2.0, 1.6, 0.5, 0.45);
        it.seats.push({ a: a - 0.4, o: 2.0, face: [a - 0.4, 0] }, { a: a + 0.4, o: 2.0, face: [a + 0.4, 0] });
      }
      for (const s of [-1, 1]) { box(s * (W / 2 - 0.5), 0.3, D - 0.6, 0.5, 0.6, 0.5, [0.3, 0.3, 0.3]); box(s * (W / 2 - 0.5), 1.1, D - 0.6, 0.7, 1.0, 0.7, [0.22, 0.4, 0.22]); }
    },
    dress_office(it, C) {
      const { box, solid, r, W, D, da } = C, desk = [0.45, 0.4, 0.34], metal = [0.4, 0.42, 0.44];
      // desks with typewriters and papers, filing cabinets along the back, a noticeboard
      for (let a = -W / 2 + 0.5; a < W / 2 - 0.4; a += 0.62) { box(a, 0.68, D - 0.35, 0.56, 1.36, 0.6, metal); for (let k = 0; k < 3; k++) box(a, 0.3 + k * 0.42, D - 0.66, 0.4, 0.04, 0.02, [0.7, 0.7, 0.7]); }
      solid(0, D - 0.35, W - 0.6, 0.6, 1.4);
      for (let a = -W / 2 + 1.5; a <= W / 2 - 1.4; a += 2.4) for (let o = 2.6; o < D - 1.8; o += 2.0) {
        if (!C.clear(a, o, 1.6, 1.2)) continue;
        box(a, 0.74, o, 1.3, 0.05, 0.7, desk); for (const s of [-1, 1]) box(a + s * 0.6, 0.37, o, 0.05, 0.74, 0.65, desk); solid(a, o, 1.3, 0.7, 0.78);
        box(a, 0.86, o - 0.05, 0.42, 0.16, 0.32, [0.18, 0.18, 0.2]);
        for (let k = 0; k < 3; k++) box(a + 0.4 + (r() - 0.5) * 0.1, 0.78 + k * 0.012, o + 0.1, 0.22, 0.01, 0.3, [0.92, 0.9, 0.84]);
        box(a, 0.45, o + 0.6, 0.42, 0.05, 0.42, [0.25, 0.25, 0.28]); box(a, 0.72, o + 0.82, 0.42, 0.5, 0.04, [0.25, 0.25, 0.28]);
        it.seats.push({ a, o: o + 0.6, face: [a, o - 1] });
      }
      const na = -Math.sign(da || 1) * (W / 2 - 0.12);
      box(na, 1.5, 1.7, 0.03, 0.9, 1.4, [0.55, 0.42, 0.28]);
      for (let k = 0; k < 8; k++) box(na * 0.998, 1.25 + (k % 2) * 0.4, 1.2 + Math.floor(k / 2) * 0.32, 0.03, 0.24, 0.2, [0.92, 0.9, 0.84 - r() * 0.3]);
      it.spots.push({ a: na - Math.sign(na) * 0.8, o: 1.7, label: 'Read the notices', name: () => this.lobbyName(it), use: () => this.notices(it) });
    },
    dress_hall(it, C) {
      const { box, solid, r, W, D, H, da } = C, wood = [0.38, 0.26, 0.18];
      // a stair going up along one side with its banister, post boxes, a pram, the door at the back to the flat
      const sa = da > 0 ? -W / 2 + 0.65 : W / 2 - 0.65, sw = 1.1, steps = 14, rise = H / steps, len = D - 1.2, run = len / steps;
      for (let k = 0; k < steps; k++) box(sa, (rise * (k + 1)) / 2, 1.0 + k * run + run / 2, sw, rise * (k + 1), run, k % 2 ? wood : [0.34, 0.23, 0.16]);
      solid(sa, 1.0 + len / 2, sw, len, 1.2);
      const bx = sa + (da > 0 ? 1 : -1) * (sw / 2 + 0.03);
      for (let k = 0; k <= steps; k += 2) box(bx, rise * k + 0.5, 1.0 + k * run, 0.03, 1.0, 0.03, wood);
      { const g = new THREE.BoxGeometry(0.06, 0.06, Math.hypot(len, H) + 0.2); g.rotateX(-Math.atan2(H, len)); g.translate(bx, H / 2 + 1.0, 1.0 + len / 2); C.mb.add(g, wood); }
      const pa = -Math.sign(sa) * (W / 2 - 0.06);
      // (the post boxes: a grid of little brass-handled doors on a board)
      box(pa, 1.3, D / 2, 0.06, 0.86, 1.24, [0.3, 0.22, 0.14]);
      for (let k = 0; k < 9; k++) { const y = 1.03 + (k % 3) * 0.27, o = D / 2 - 0.4 + Math.floor(k / 3) * 0.4; box(pa - Math.sign(pa) * 0.04, y, o, 0.03, 0.22, 0.34, [0.5, 0.4, 0.26]); box(pa - Math.sign(pa) * 0.06, y + 0.04, o, 0.02, 0.03, 0.12, [0.8, 0.66, 0.3]); }
      it.spots.push({ a: pa - Math.sign(pa) * 0.8, o: D / 2, label: 'Read the post boxes', name: 'Post boxes', use: () => this.postboxes(it) });
      if (r() < 0.6) { const o = D - 1.0, a = pa - Math.sign(pa) * 0.45; box(a, 0.55, o, 0.5, 0.45, 0.9, [0.2, 0.22, 0.3]); for (const e of [-0.3, 0.3]) box(a, 0.15, o + e, 0.5, 0.25, 0.04, [0.1, 0.1, 0.1]); solid(a, o, 0.6, 1.0, 1); }
      box(-sa * 0.15, 1.1, D - 0.07, 0.95, 2.2, 0.06, [0.3, 0.2, 0.14]);
      if (r() < 0.5) it.stand.push([0, D - 1.8]);
    },
    dress_flat(it, C) {
      const { box, solid, r, W, D, da } = C, wood = [0.42, 0.3, 0.2];
      // a front room: a rug, a table with chairs, a stove, a bed behind a curtain, a dresser, a lamp
      box(0, 0.058, D / 2, W - 2.5, 0.01, D - 2.6, [0.45 + r() * 0.2, 0.2 + r() * 0.1, 0.15 + r() * 0.1]);
      this.table(it, C, da > 0 ? -1.4 : 1.4, D / 2 - 0.2, wood, [0.3, 0.2, 0.14], false);
      const sa = da > 0 ? W / 2 - 0.6 : -W / 2 + 0.6;
      box(sa, 0.45, D - 0.6, 0.7, 0.9, 0.6, [0.2, 0.2, 0.2]); box(sa, 1.4, D - 0.4, 0.15, 1.0, 0.15, [0.25, 0.25, 0.25]); solid(sa, D - 0.6, 0.7, 0.6, 0.9);
      box(sa, 0.95, D - 0.6, 0.22, 0.14, 0.22, [0.5, 0.5, 0.52]);
      const ba = -sa;
      box(ba, 0.3, D - 1.2, 1.0, 0.45, 2.0, wood); box(ba, 0.55, D - 1.2, 0.95, 0.12, 1.9, [0.85, 0.82, 0.74]); box(ba, 0.65, D - 0.45, 0.6, 0.15, 0.4, [0.92, 0.9, 0.85]); solid(ba, D - 1.2, 1.0, 2.0, 0.65);
      box(ba + Math.sign(sa) * 0.65, 1.2, D - 1.2, 0.02, 2.4, 2.0, [0.55 + r() * 0.3, 0.45, 0.3]);
      if (C.clear(sa, 1.8, 0.6, 1.2)) { box(sa, 0.9, 1.8, 0.5, 1.8, 1.2, wood); solid(sa, 1.8, 0.5, 1.2, 1.8); for (let k = 0; k < 6; k++) box(sa - Math.sign(sa) * 0.27, 1.25 + Math.floor(k / 3) * 0.45, 1.45 + (k % 3) * 0.35, 0.02, 0.25, 0.22, [0.85, 0.85, 0.8 - r() * 0.3]); }
      box(0, 2.4, D / 2, 0.4, 0.25, 0.4, [1.2, 1.0, 0.7], { emit: true });
      if (!it.quest) it.spots.push({ a: 0, o: D / 2 + 0.8, label: 'Talk to whoever lives here', name: it.name, use: () => this.resident(it) });
    },
    dress_depot(it, C) {
      const { box, solid, r, W, D, H, da } = C, crate = [0.5, 0.38, 0.22], steel = [0.35, 0.38, 0.42];
      // racking along the back, crates and sacks, a workbench, a hoist rail
      for (let a = -W / 2 + 1.2; a < W / 2 - 1; a += 2.4) {
        for (const y of [0.05, 1.3, 2.55]) box(a, y, D - 0.6, 2.2, 0.06, 0.9, steel);
        for (const s of [-1, 1]) box(a + s * 1.08, 1.6, D - 0.6, 0.06, 3.2, 0.9, [0.7, 0.4, 0.15]);
        for (const y of [0.08, 1.33, 2.58]) for (let k = 0; k < 3; k++) if (r() < 0.8) { const h = 0.4 + r() * 0.5; box(a - 0.7 + k * 0.7, y + h / 2, D - 0.6, 0.6, h, 0.75, r() < 0.5 ? crate : [0.6, 0.55, 0.42]); }
        solid(a, D - 0.6, 2.2, 0.9, 3.2);
      }
      for (let k = 0; k < 5; k++) { const a = -W / 2 + 1 + r() * (W - 2), o = 2.5 + r() * Math.max(0.5, D - 4.5), s = 0.6 + r() * 0.4; if (!C.clear(a, o, s + 0.4, s + 0.4)) continue; box(a, s / 2, o, s, s, s, crate); solid(a, o, s, s, s); if (r() < 0.5) box(a, s + 0.2, o, s * 0.8, 0.4, s * 0.8, [0.55, 0.5, 0.4]); }
      const wa = -Math.sign(da || 1) * (W / 2 - 0.45);
      box(wa, 0.9, 2.4, 0.8, 0.08, 2.2, [0.4, 0.3, 0.2]); box(wa, 0.45, 2.4, 0.7, 0.9, 2.0, [0.3, 0.3, 0.3]); solid(wa, 2.4, 0.8, 2.2, 0.95);
      box(wa + Math.sign(wa) * 0.37, 1.6, 2.4, 0.03, 1.0, 2.0, [0.5, 0.4, 0.3]);
      for (let k = 0; k < 6; k++) box(wa + Math.sign(wa) * 0.34, 1.3 + (k % 2) * 0.4, 1.7 + Math.floor(k / 2) * 0.6, 0.04, 0.3, 0.05, [0.3, 0.3, 0.32]);
      box(0, H - 0.3, D / 2, W - 1, 0.08, 0.08, steel);
      it.spots.push({ a: wa - Math.sign(wa) * 0.8, o: 2.4, label: 'Read the manifest', name: it.name, use: () => this.manifest(it) });
      it.stand.push([wa - Math.sign(wa) * 0.75, 1.6]);
    },
    // a book's spine: one upright face at o, between a0 and a1 along, facing out of the shelf (side: which way)
    spine(it, mb, a0, a1, y0, y1, o, side, c) {
      const p0 = it.at(a0, o), p1 = it.at(a1, o), P = mb.pos, Cc = mb.col, k = 0.92;
      const q = side > 0 ? [[p0, y0], [p1, y0], [p1, y1], [p0, y0], [p1, y1], [p0, y1]] : [[p0, y0], [p1, y1], [p1, y0], [p0, y0], [p0, y1], [p1, y1]];
      for (const [pt, y] of q) { P.push(pt[0], y, pt[1]); Cc.push(c[0] * k, c[1] * k, c[2] * k); }
    },
    dress_library(it, C) {
      const { box, solid, r, W, D } = C, wood = [0.36, 0.24, 0.15];
      for (let row = 0; row < 4; row++) {
        const o = D - 1.0 - row * 1.9;
        for (const s of [-1, 1]) {
          const a0 = s * (W / 2 - 3.4);
          box(a0, 1.2, o, 5.6, 2.4, 0.45, wood); solid(a0, o, 5.6, 0.45, 2.4);
          for (let lv = 0; lv < 5; lv++) {
            let a = a0 - 2.7;
            while (a < a0 + 2.7) {
              const w = 0.05 + r() * 0.06, h = 0.26 + r() * 0.14, y0 = 0.22 + lv * 0.46;
              // (a spine is all you see of a book on the shelf: one face each, straight into the mesh)
              for (const side of [-1, 1]) this.spine(it, C.mb, a + 0.0025, a + w - 0.0025, y0, y0 + h, o + side * 0.235, side, [0.25 + r() * 0.5, 0.18 + r() * 0.35, 0.12 + r() * 0.35]);
              a += w;
            }
          }
          it.spots.push({ a: a0, o: o - 0.7, label: 'Take a book down', name: 'The shelves', use: () => this.readBook() });
        }
      }
      for (const a of [-3.4, 3.4]) {
        box(a, 0.76, 2.7, 4.0, 0.06, 1.1, wood); for (const e of [-1.7, 1.7]) box(a + e, 0.38, 2.7, 0.1, 0.76, 0.9, wood); solid(a, 2.7, 4.0, 1.1, 0.8);
        for (const e of [-1.2, 1.2]) { box(a + e, 0.82, 2.7, 0.06, 0.08, 0.06, [0.2, 0.2, 0.2]); box(a + e, 1.0, 2.7, 0.32, 0.12, 0.2, [0.4, 1.0, 0.5], { emit: true }); }
        for (const e of [-1.3, -0.4, 0.4, 1.3]) for (const sd of [-1, 1]) { box(a + e, 0.45, 2.7 + sd * 0.8, 0.4, 0.05, 0.4, wood); it.seats.push({ a: a + e, o: 2.7 + sd * 0.8, face: [a + e, 2.7] }); }
      }
      this.counter(it, C, 0, 3.0, 2.0, wood, [0.5, 0.36, 0.22]);
      if (!it.quest) it.spots.push({ a: 0, o: 2.2, label: 'Talk to the librarian', name: 'The librarian', use: () => this.librarian() });
      it.staff = [0, 3.7];
    },

    /* ---------------- the people ---------------- */
    people(it) {
      const A = DV.ChapterActor; if (!A || it.people.length || it.closed) return;
      const dd = DV.CityMap.district(it.door[0], it.door[1]).d, base = dd && dd.faction ? dd.faction : null;
      const r = U.rng('ppl:' + it.seed);
      const fac = () => base && r() < 0.7 ? base : pick(r, ['abnegation', 'erudite', 'candor', 'amity', 'dauntless']);
      const mk = (id, a, o, opts) => {
        const [x, z] = it.at(a, o);
        const f = fac(), act = new A(Object.assign({ id: 'int_' + it.id + id, app: DV.Character.fromFaction(f, r() < 0.5 ? 'f' : 'm', 'int:' + it.seed + id, { age: 18 + Math.floor(r() * 55) }), x, z, crowd: true }, opts || {}));
        act.house = f; act.said = 0;
        it.people.push(act);
        if (it.shown === false) act.model.root.visible = false;
        return act;
      };
      const QD = it.questDef || {};
      if (it.staff && QD.staff !== false) { const s = mk('staff', it.staff[0], it.staff[1]); const [fx, fz] = it.at(it.staff[0], 0); s.face(fx, fz); s.action = 'idle'; s.staff = true; s.next = 3 + r() * 5; }
      const n = QD.crowd === false ? 0 : { library: 6, cafe: 4, bar: 4, office: 3, lobby: 2, flat: 1 + Math.floor(r() * 2) }[it.kind] || 0;
      const seats = it.seats.slice().sort(() => r() - 0.5).slice(0, n);
      seats.forEach((st, k) => { st.taken = true; const p = mk('p' + k, st.a, st.o, { seatY: st.y || 0.45 }); const [fx, fz] = it.at(st.face[0], st.face[1]); p.face(fx, fz); p.action = it.kind === 'library' || it.kind === 'office' ? 'sit_fold' : pick(r, ['sit', 'sit_touch', 'sit']); p.sitter = true; p.next = 4 + r() * 8; });
      if (QD.crowd !== false) it.stand.forEach(([a, o], k) => { const p = mk('s' + k, a, o); const [fx, fz] = it.at(a + (r() - 0.5) * 2, o + 2); p.face(fx, fz); p.action = 'idle'; p.next = 5 + r() * 6; });
    },
    show(it, v) {
      if (it.shown === v) return;
      it.shown = v;
      for (const p of it.parts) p.visible = v;
      for (const a of it.people) a.model.root.visible = v;
    },
    unpeople(it) { for (const a of it.people) a.dispose(); it.people = []; for (const st of it.seats || []) st.taken = false; },
    unbuild(it) {
      for (const p of it.parts || []) { if (p.parent) p.parent.remove(p); p.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      this.unpeople(it);
      for (const b of it.cols || []) b.enabled = false;
      it.parts = null; it.built = false; it.leaf = null; it.win = null; it.shown = undefined; it.closed = undefined; it.lock.enabled = false; it.doorOpen = 0;
    },

    /* ---------------- the things you can do in them ---------------- */
    current() {
      const P = DV.Player, rm = this.zone && this.zone.roomAt(P.x, P.z);
      return rm && rm.interior ? this.list.find((x) => x.roomDef === rm) || null : null;
    },
    spotHere() {
      const P = DV.Player, it = this.current();
      if (!it || !it.built || !it.spots) return null;
      let best = null, bd = 1.7;
      for (const s of it.spots) { const [x, z] = it.at(s.a, s.o), d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; best = { x, z, label: s.label, name: typeof s.name === 'function' ? s.name() : s.name, use: s.use }; } }
      return best;
    },
    // the nearest free seat in the room you're in (none while you're sitting)
    seatHere() {
      const P = DV.Player, it = this.current();
      if (!it || !it.built || !it.seats || P.state === 'sitting') return null;
      let best = null, bd = 1.0;
      for (const st of it.seats) {
        if (st.taken) continue;
        const [x, z] = it.at(st.a, st.o), d = Math.hypot(P.x - x, P.z - z);
        if (d < bd) { bd = d; best = st; }
      }
      if (!best) return null;
      const [x, z] = it.at(best.a, best.o), [fx, fz] = it.at(best.face[0], best.face[1]);
      // (you get up where you sat down from)
      return { x, z, rot: U.yawTo(x, z, fx, fz), seatY: best.y || 0.45, act: 'sit', ax: P.x, az: P.z, st: best };
    },
    personHere() {
      const P = DV.Player, it = this.current();
      if (!it || !it.people.length) return null;
      let best = null, bd = 1.9;
      for (const a of it.people) { const d = Math.hypot(P.x - a.x, P.z - a.z); if (d < bd) { bd = d; best = a; } }
      return best;
    },
    callName(a) {
      const it = this.current(); if (!it) return '';
      if (a.staff) return { cafe: 'The barista', bar: 'The bartender', store: 'The shopkeeper', lobby: 'The clerk', library: 'The librarian' }[it.kind] || 'Staff';
      return { cafe: 'A customer', bar: 'A drinker', library: 'A reader', office: 'A clerk', lobby: 'Someone waiting', flat: 'The resident', hall: 'A neighbour', depot: 'A carter', store: 'A customer' }[it.kind] || 'Someone';
    },
    /* ---------------- errands: something to take across town ---------------- */
    // the shops, the cafés, the bars and the depots have a little something to send out, most days (the same
    // all day: a hash of the room and the day); it goes to a home, which never shuts
    errand() { return DV.State.data.world.errand || null; },
    errandFrom(it) {
      if (!['cafe', 'store', 'bar', 'depot'].includes(it.kind) || this.errand()) return null;
      const day = DV.Clock.day(), r = U.rng('errand:' + it.seed + ':' + day);
      if (r() > 0.6) return null;
      const done = DV.State.data.world.errandsDone || {}; if (done[it.id + ':' + day]) return null;
      const homes = [];
      for (const q of this.list) { if (q === it || (q.kind !== 'hall' && q.kind !== 'flat')) continue; const d = Math.hypot(q.door[0] - it.door[0], q.door[1] - it.door[1]); if (d > 90 && d < 320) homes.push(q); }
      if (!homes.length) return null;
      const to = homes[Math.floor(r() * homes.length)];
      const WHAT = { cafe: ['a flask of tea wrapped in a cloth', 'a tin of biscuits'], bar: ['a crate of empty bottles', 'a bottle of cider with a note tied on'], depot: ['a signed manifest', 'a coil of wire'],
        store: { grocer: ['a bag of apples'], baker: ['a parcel of bread'], hardware: ['a box of nails'], tailor: ['a mended coat'], books: ['a parcel of books'], general: ['a parcel, tied with string'] }[it.store ? it.store.kind : 'general'] };
      const what = pick(r, WHAT[it.kind] || ['a parcel']), pay = 4 + Math.round(Math.hypot(to.door[0] - it.door[0], to.door[1] - it.door[1]) / 50);
      const who = to.kind === 'flat' ? it.name && to.name.replace(/^The (.*)s' flat$/, 'the $1s') : 'flat ' + (1 + Math.floor(r() * 8)) + ' ' + to.name.replace(/^(.*), stair (\d+)$/, 'up stair $2 on $1');
      return { from: this.list.indexOf(it), to: this.list.indexOf(to), what, pay, day, fromName: it.name, toName: to.kind === 'flat' ? to.name.replace(/^The (.*)s' flat$/, 'the $1s') + ', ' + (to.front.street || 'off the street') : who };
    },
    accept(e) {
      DV.State.data.world.errand = e;
      DV.Quests.start('errand');
      DV.Quests.tracked = 'errand';
      const to = this.list[e.to]; if (to && DV.Waypoint) DV.Waypoint.set(to.door[0] + to.F[0] * 0.8, to.door[1] + to.F[1] * 0.8);
      DV.UI.notify('Errand: take ' + e.what + ' to ' + e.toName + '.', 'quest');
    },
    errandHere() { const e = this.errand(), it = this.current(); return e && it && this.list[e.to] === it ? e : null; },
    deliver() {
      const e = this.errand(), it = this.current(); if (!e || !it) return;
      const w = DV.State.data.world;
      w.errand = null;
      (w.errandsDone = w.errandsDone || {})[this.list[e.from].id + ':' + e.day] = true;
      w.errandsN = (w.errandsN || 0) + 1;
      DV.Wallet.add(e.pay, 'Errand');
      DV.Quests.complete('errand');
      delete DV.State.data.quests.errand; // (the same quest each time, afresh)
      if (DV.Waypoint) DV.Waypoint.clear();
      DV.UI.subtitle(it.people.length ? 'The resident' : '', it.people.length ? U.pick(['Oh, that\'s ours. Thank you. Tell them thank you.', 'About time. No, sorry, thank you. Long day.', 'They sent you all this way with that? Here. For your trouble.']) : 'Nobody\'s in. You leave it inside the door where they\'ll see it.', 4);
      DV.Stats.practice('empathy', 0.5);
    },
    registerErrand() {
      if (this._regE || !DV.QuestDB) return;
      this._regE = true;
      const me = this;
      DV.QuestDB.add({
        id: 'errand', title: 'Errand', type: 'side',
        summary: 'Something to take across town for a shop, a café, a bar or a depot.',
        startText: 'You said you\'d take it.',
        objectives: [{ id: 'task', text: () => { const e = me.errand(); return e ? 'Take ' + e.what + ' to ' + e.toName + ' (' + e.pay + ' scrip)' : 'Done'; }, target: () => { const e = me.errand(), to = e && me.list[e.to]; return to ? { x: to.door[0], z: to.door[1] } : null; } }],
        rewards: { xp: 15, scrip: 0 },
        completeText: 'Delivered, and paid for it.',
      });
    },

    // what they say: their work, their House, the hour, and now and then what's in today's papers
    talk(a) {
      const it = this.current(); if (!it) return;
      // (the staff, now and then, with something to send out)
      if (a.staff) {
        const e = this.errandFrom(it);
        if (e) {
          a.face(DV.Player.x, DV.Player.z); a.action = 'talk';
          DV.UI.confirm(this.callName(a), U.pick(['You look like you know your way about. ', 'Are you busy? ', 'Here, before you go. ']) + 'Could you take ' + e.what + ' over to ' + e.toName + '? It\'s a walk. ' + e.pay + ' scrip in it for you when it\'s there.', () => this.accept(e), null, ['I\'ll take it', 'Not today']);
          return;
        }
      }
      if (it.kind === 'library' && a.staff) { this.librarian(); return; }
      if (it.kind === 'flat') { this.resident(it); return; }
      const P = DV.Player, m = DV.Clock.minutes(), late = m >= 1260 || m < 300, early = m < 600 && m >= 300;
      a.face(P.x, P.z); a.action = a.sitter ? a.action : 'talk'; a.next = 3;
      const STAFF = {
        cafe: ['What\'ll it be? It\'s chicory or it\'s tea. The tea\'s mostly chicory.', 'Mind the third table, the leg\'s been going since spring.', 'We had real coffee once. Somebody\'s uncle off a barge. Lasted a week.'],
        bar: ['Cider, or the other cider. Pick.', 'No fighting. The Steadfast in the corner will tell you why.', 'Order closes us at two. Drink like you mean it.'],
        store: ['Look all you like. Touching\'s extra.', 'Prices are on the board. The board doesn\'t haggle and neither do I.', 'Ration cards at the counter, scrip in the tin.'],
        lobby: ['Sign in, sit down, wait. In that order.', 'Whoever you\'re here to see, they\'re in a meeting.'],
        library: [],
      };
      const HOUSE = {
        abnegation: ['Don\'t mind me. I only came in out of the cold.', 'There\'s always someone who needs the seat more. I\'ll move if you like.'],
        erudite: ['If you\'d read the notice you\'d know the hours changed. Nobody reads the notices.', 'Ask me something. Go on. Anything.'],
        candor: ['You look like you\'ve got something to say. Say it.', 'I don\'t like your coat. There. Now we\'re friends.'],
        amity: ['Sit with us. There\'s room. There\'s always room.', 'Long day in the orchards. Good one, though.'],
        dauntless: ['First Long Night I stood, I thought my hands would never be warm again.', 'Don\'t stare. Or do. Your choice, novice.'],
      };
      const HOUR = late ? ['Should be home. Can\'t sleep since the drones started.', 'After the ordinance the whole street goes black. Good for thinking.'] : early ? ['Too early for talking. Ask me after my cup.', 'Early shift. Everyone\'s early shift these days.'] : ['Busy today. Busier than it\'s been.', 'Afternoon\'s the worst. Everyone\'s tired and nobody\'s finished.'];
      const r = Math.random();
      let line;
      if (a.staff && STAFF[it.kind] && STAFF[it.kind].length) line = U.pick(STAFF[it.kind]);
      else if (r < 0.3 && DV.News && DV.News.headline) { const k = Math.random() < 0.5 ? 'daily' : 'report'; const hl = String(DV.News.headline(k)).toLowerCase().replace(/(^|[\s"(])([a-z])/g, (q, b, c) => b + c.toUpperCase()); line = 'Seen the ' + (k === 'daily' ? 'Daily Tell' : 'Acumen Report') + '? Front page: "' + hl + '". ' + U.pick(['Believe that and you\'ll believe anything.', 'Makes you think.', 'Somebody\'s lying, and it isn\'t me.', 'Same as yesterday, then.']); }
      else if (r < 0.65 && HOUSE[a.house]) line = U.pick(HOUSE[a.house]);
      else line = U.pick(HOUR);
      a.said++;
      DV.UI.subtitle(this.callName(a), line, 5);
      if (a.said === 1 && DV.Stats) DV.Stats.practice('empathy', 0.5);
    },
    buy(it, price, line, item, stamina) {
      if (!DV.Wallet.spend(price, it.name)) { DV.UI.notify('You haven\'t got ' + price + ' scrip.', 'info'); return; }
      if (item && DV.Items.defs[item]) DV.Inventory.add(item, 1);
      const P = DV.Player; if (stamina && P.stamina !== undefined) P.stamina = Math.min(P.staminaMax || 100, P.stamina + stamina);
      DV.UI.notify(line + ' (' + DV.Wallet.str(price) + ')', 'item');
      const w = DV.State.data.world; w.interiorBuys = (w.interiorBuys || 0) + 1;
      DV.Events.emit('interior:bought', { at: it.name, kind: it.kind });
    },
    ask(it) {
      const nm = this.lobbyName(it);
      const lines = ['Third floor. You\'ll need an appointment, and you won\'t get one today.', 'Sign the book. Name, House, reason. The reason can\'t be "curious".', 'We close at five. Everybody closes at five.', 'If it\'s about a form, it\'s the wrong form. It\'s always the wrong form.', 'Take a seat. No, not that one. That one\'s for people with appointments.', 'You\'re not on my list. Nobody\'s ever on my list.'];
      DV.UI.subtitle('The clerk', nm + ': ' + it.luse + '. ' + U.pick(lines), 5);
    },
    directory(it) {
      const nm = this.lobbyName(it), r = U.rng('dir:' + it.seed);
      const rooms = ['Records', 'Accounts', 'Allocations', 'Hearings (by appointment)', 'Supplies', 'The Director', 'Archive', 'Inspections', 'Typing Pool', 'Canteen', 'Correspondence', 'Lost Property'];
      const floors = []; for (let f = 6; f >= 1; f--) floors.push(f + '   ' + pick(r, rooms));
      DV.UI.showReading(nm.toUpperCase(), 'DIRECTORY OF FLOORS\n\n' + floors.join('\n') + '\nG   Reception\n\nVisitors sign in at the desk. The lifts are for staff before ten.');
    },
    notices(it) {
      const nm = this.lobbyName(it), r = U.rng('note:' + it.seed);
      const N = ['THE KETTLE IS FOR EVERYONE. SO IS WASHING IT UP.', 'Forms 9 and 9a are NOT interchangeable. See me. (M.)', 'Kin Day leave: put your name down by Friday or go without.', 'Found: one grey glove, left hand. Ask at the desk.', 'The Order will inspect this floor on Thursday. Tidy desks, please.', 'Whoever took the good stapler: I know.', 'Lights off at the ordinance hour. That means you, third desk.', 'Collection for Ines, who is leaving us for the farms. Give what you can.'];
      DV.UI.showReading(nm.toUpperCase() + ': NOTICEBOARD', N.slice().sort(() => r() - 0.5).slice(0, 4).join('\n\n'));
    },
    postboxes(it) {
      const r = U.rng('post:' + it.seed), l = [];
      for (let k = 1; k <= 8; k++) l.push('Flat ' + k + '   ' + (r() < 0.12 ? '(empty: ask the Housing Office)' : pick(r, SURNAME) + (r() < 0.3 ? ' & ' + pick(r, SURNAME) : '')));
      DV.UI.showReading('POST BOXES', l.join('\n') + '\n\nNo circulars. No Order notices pushed under doors. (The residents)');
    },
    resident(it) {
      const anyone = it.people.length > 0;
      const lines = anyone ? ['This is somebody\'s home, you know. Mine. Out you go.', 'Shut the door, you\'re letting the cold in. And then go.', 'If you\'re from the Housing Office, we\'ve filled the form in twice already.', 'Sit if you\'re sitting. There\'s tea, it\'s weak.', 'You\'re not from round here. Wipe your feet anyway.']
        : ['Nobody\'s home. The kettle\'s still warm.', 'Nobody\'s in. A coat on the chair, a half-written letter on the table. You leave it be.'];
      DV.UI.subtitle(anyone ? 'The resident' : '', U.pick(lines), 5);
    },
    manifest(it) {
      const r = U.rng('man:' + it.seed), goods = ['wire, copper, 40 m', 'nails, 6 kg', 'lamp oil, 12 tins', 'bread flour, 20 sacks', 'glass, 4 panes (cracked: 1)', 'boots, Steadfast issue, 30 pr', 'grey cloth, 9 bolts', 'pipe, 2 in., 14 lengths', 'coal, 3 t', 'seed potatoes, 8 crates'];
      const l = goods.slice().sort(() => r() - 0.5).slice(0, 6).map((g) => '[ ] ' + g);
      DV.UI.showReading('MANIFEST: ' + it.name.toUpperCase(), 'IN:\n' + l.slice(0, 3).join('\n') + '\n\nOUT (to the Wall):\n' + l.slice(3).join('\n') + '\n\nSigned for by the carter. Countersigned by nobody.');
    },
    readBook() {
      const ids = DV.BookIds || []; if (!ids.length) return;
      const id = U.pick(ids), d = DV.Items.defs[id];
      DV.UI.showReading(d.use.title, d.use.text);
      const w = DV.State.data.world; w.libraryReads = (w.libraryReads || 0) + 1;
      // (the first time through each book: something learned)
      const seen = w.libraryRead || (w.libraryRead = {});
      if (!seen[id]) { seen[id] = true; if (DV.Stats) { DV.Stats.practice('logic', 2); DV.Stats.addXP(10, 'Studied in the library: ' + d.use.title); } }
      // (and it's kept, like anything read: the Codex's documents)
      DV.Events.emit('item:read', id);
    },
    librarian() {
      DV.UI.subtitle('The librarian', U.pick(['Quietly, please. The Register has the loud books.', 'Odile Marsh started this library with forty books and a table. Most of the forty are still here.', 'Take anything down. Put it back where you found it. That\'s the whole of the rule.', 'We\'re open until the lights ordinance. After that you read by the streetlamps like everybody else.']), 5);
    },

    /* ---------------- the street's people, going in ---------------- */
    // js/game/lives.js hands over someone who's reached the front of a building with a room in it: the last few
    // metres are walked here, to the door (it opens for them) and in, before they're gone
    takeIn(lives, a, front) {
      const it = this.byFront.get(front.id);
      if (!it || !it.built || !it.shown || it.closed || this.walking.size > 12) return false;
      const out = [it.door[0] + it.F[0] * 0.7, it.door[1] + it.F[1] * 0.7];
      a.goingIn = { it, lives, pts: [out, it.door, it.at(it.da, 1.2), it.at(it.da, 2.1)], k: 0 };
      this.walking.add(a);
      return true;
    },
    // a step of it; true once they're in (then lives lets them go)
    walkIn(a, dt) {
      const g = a.goingIn, pt = g.pts[g.k];
      if (!pt || !g.it.built) return true;
      const dx = pt[0] - a.x, dz = pt[1] - a.z, d = Math.hypot(dx, dz), sp = 1.25 * dt;
      if (d <= sp) { a.x = pt[0]; a.z = pt[1]; g.k++; } else { a.x += (dx / d) * sp; a.z += (dz / d) * sp; a.rot = U.dampAngle(a.rot, Math.atan2(dx, dz), 9, dt); }
      a.model.root.position.set(a.x, 0.012, a.z); a.model.root.rotation.y = a.rot;
      a.model.animate(dt, { speed: 1.25, action: 'idle' });
      if (a.it) { a.it.x = a.x; a.it.z = a.z; }
      if (g.k >= g.pts.length) { this.walking.delete(a); return true; }
      return false;
    },

    /* ---------------- every frame ---------------- */
    update(dt) {
      if (!this.zone) return;
      // (away from the city zone: no doorways cut in its walls, wherever else its buildings are seen from)
      if (DV.World.current !== this.zone) { const sh = this.city && this.city.shared; if (sh && sh.cutN && sh.cutN.value) sh.cutN.value = 0; return; }
      const P = DV.Player, cam = DV.Game.camera;
      const cx = cam ? cam.position.x : P.x, cz = cam ? cam.position.z : P.z;
      // which rooms are near (looked over every half second: the list is long)
      this.scanT -= dt;
      if (this.scanT <= 0) {
        this.scanT = 0.5;
        const near = [];
        for (const it of this.list) { if (it.built || Math.abs(it.door[0] - cx) + Math.abs(it.door[1] - cz) < UNBUILD * 1.5) { it.d = Math.hypot(it.door[0] - cx, it.door[1] - cz); near.push(it); } }
        near.sort((a, b) => a.d - b.d);
        let n = 0, nb = 0;
        for (const it of near) {
          // (two new rooms a look at most, nearest first, so a street's worth isn't all built in one frame;
          // one you're right at, at once)
          if ((it.d < BUILD || (it.built && it.d < UNBUILD)) && n < CUTS) { if (!it.built && (nb < 2 || it.d < 12)) { nb++; this.build(it); } if (it.built) n++; } else if (it.built) this.unbuild(it);
        }
        this.built = near.filter((it) => it.built);
        // seen from where the camera is: from the street, all of them; from inside one, that one (its door frames
        // the street); from inside anywhere else (the Loomhouse), none
        const rm = this.zone.roomAt(cx, cz), inside = rm && !rm.exterior;
        for (const it of this.built) this.show(it, !inside || rm === it.roomDef);
        // the people in the nearest few
        let k = 0;
        let np = 0;
        for (const it of this.built) { if (it.d < PEOPLE && k < 4) { k++; if (!it.people.length && (np < 1 || it.d < 12)) { np++; this.people(it); } } else if (it.people.length && it.d > PEOPLE + 8) this.unpeople(it); }
        this.cuts();
      }
      const k = DV.World.todLight === undefined ? 1 : DV.World.todLight, m = DV.Clock.minutes();
      const ag = this.zone.lives && this.zone.lives.agents, cur = this.current();
      for (const it of this.built) {
        // open or shut: out of hours the staff go home, the lights go down, the door's locked (from outside)
        const closed = !this.isOpen(it, m);
        if (closed !== it.closed) {
          it.closed = closed;
          if (closed) this.unpeople(it);
          it.mesh.material.color.setScalar(closed ? 0.28 : 1);
        }
        it.lock.enabled = closed && cur !== it;
        if (it.win) it.win.material.opacity = 0.14 + 0.2 * k;
        // the door: open for anyone near it, on either side
        let want = Math.hypot(P.x - it.door[0], P.z - it.door[1]) < 2.3 && (!closed || cur === it) ? 1 : 0;
        if (!want && !closed && ag && it.d < 30) for (const a of ag.values()) { if (Math.abs(a.x - it.door[0]) + Math.abs(a.z - it.door[1]) < 1.8) { want = 1; break; } }
        it.doorOpen = U.damp(it.doorOpen, want, want ? 5 : 2.5, dt);
        it.leaf.rotation.y = -it.doorOpen * 1.6;
        for (const a of it.people) {
          a.next = (a.next || 5) - dt;
          if (a.next <= 0) {
            a.next = 5 + Math.random() * 9;
            if (a.sitter) a.action = it.kind === 'library' || it.kind === 'office' ? U.pick(['sit_fold', 'sit_touch', 'sit']) : U.pick(['sit', 'sit_touch', 'sit']);
            else if (a.staff) a.action = U.pick(it.kind === 'cafe' || it.kind === 'bar' ? ['idle', 'cut', 'give', 'idle'] : ['idle', 'idle', 'point']);
            else a.action = U.pick(['idle', 'idle', 'point']);
          }
          a.update(dt, this.zone, cam);
        }
      }
    },
    // the doors of the rooms built near the camera are cut through their walls (the shader has room for sixteen)
    cuts() {
      const sh = this.city && this.city.shared; if (!sh || !sh.cuts) return;
      const l = this.built;
      sh.cuts.value.forEach((v, i) => {
        const it = l[i];
        const wv = sh.wins.value[i];
        if (!it) { v.set(1e9, 1e9, 1e9, 1e9); wv.set(1e9, 1e9, 1e9, 1e9); return; }
        const [ax, az] = it.at(it.da - DOOR_W / 2, -0.08), [bx, bz] = it.at(it.da + DOOR_W / 2, 0.6);
        v.set(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
        if (!it.winA) { wv.set(1e9, 1e9, 1e9, 1e9); return; }
        const [cx0, cz0] = it.at(it.winA[0], -0.08), [cx1, cz1] = it.at(it.winA[1], 0.6);
        wv.set(Math.min(cx0, cx1), Math.min(cz0, cz1), Math.max(cx0, cx1), Math.max(cz0, cz1));
      });
      sh.winY.value.set(WY0, WY1);
      sh.cutN.value = Math.min(l.length, sh.cuts.value.length);
      sh.cutTop.value = DOOR_H + 0.01;
    },
  };
  DV.Interiors = I;
})();
