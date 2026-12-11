// Interiors (js/game/interiors.js): a room in every building with a front on the street; the kinds follow
// the building (homes, offices, shops, cafés, bars, depots) and one library; each room sits inside its own
// building's collision, carved out of it, with a doorway you can walk through and walls either side of it;
// built only near the camera (the doorway cut through the facade, the door swinging open as you come up);
// the zone knows you're indoors; what you can do in each (buy, ask, read); the people in them.
const L = require('./lib.js');
L.run('interiors: a way into every building', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.Clock.skipTo(13 * 60); DV.State.data.player.scrip = 40; QA.step(0.5); });

  const census = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, c = {};
    for (const it of I.list) c[it.kind] = (c[it.kind] || 0) + 1;
    // every room inside one building, overlapping no other building and no other room
    let bad = 0, overlap = 0;
    const boxes = z.colliders.boxes.filter((b) => b.tag === 'city' && b.enabled && b.y1 > 1.5);
    for (const it of I.list.slice(0, 600)) {
      const r = it.room;
      if (boxes.some((b) => b.x0 < r.x1 - 0.3 && b.x1 > r.x0 + 0.3 && b.z0 < r.z1 - 0.3 && b.z1 > r.z0 + 0.3)) bad++; // (the front wall either side of the door stands in its edge)
    }
    const sorted = I.list.map((x) => x.room).sort((a, b) => a.x0 - b.x0);
    for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length && sorted[j].x0 < sorted[i].x1; j++) { const a = sorted[i], b = sorted[j]; if (a.z0 < b.z1 && a.z1 > b.z0 && Math.min(a.x1, b.x1) - b.x0 > 0.05) overlap++; }
    const fronts = new Set(z.lives.fronts.filter((f) => f.role && f.role !== 'hq').map((f) => f.id)).size;
    return { n: I.list.length, c, bad, overlap, fronts };
  });
  T.ok(census.n > 1000, census.n + ' buildings with a way in (of ' + census.fronts + ' street fronts)', census.c);
  T.ok(['hall', 'flat', 'lobby', 'office', 'store', 'cafe', 'bar', 'depot'].every((k) => census.c[k] > 0) && census.c.library === 1, 'homes (stairs and flats), lobbies, offices, shops, cafés, bars, depots, and one library', census.c);
  T.ok(census.bad === 0 && census.overlap === 0, 'each room is carved out of its own building, and no two overlap', census);

  // ---- walking in: a café ----
  const cafe = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, it = I.list.find((x) => x.kind === 'cafe' && !x.built);
    const [ox, oz] = [it.door[0] + it.F[0] * 6, it.door[1] + it.F[1] * 6];
    DV.Player.place(ox, oz, 0); QA.step(0.6); QA.step(0.6);
    const out = { built: it.built, people: it.people.length, sign: it.parts.some((q) => q.name === 'interior_sign') };
    // the doorway is cut through the facade
    const cut = z.city.shared.cuts.value.some((v) => v.x <= it.door[0] && v.z >= it.door[0] && v.y <= it.door[1] && v.w >= it.door[1]);
    out.cut = cut;
    // the door shut from out here; open as you come up to it
    out.shut = Math.abs(it.leaf.rotation.y) < 0.05;
    DV.Player.place(it.door[0] + it.F[0] * 1.2, it.door[1] + it.F[1] * 1.2, 0); for (let i = 0; i < 8; i++) QA.step(0.1);
    out.open = Math.abs(it.leaf.rotation.y) > 1.0;
    // the way in is clear; the wall either side of the door isn't
    out.path = []; for (let t = -1.5; t <= 3; t += 0.25) { const [x, y] = it.at(it.da, t); out.path.push(z.colliders.blocked(x, y, 0.3, 'player') ? 1 : 0); }
    const side = it.at(it.da + 1.6 * Math.sign(-it.da || 1), 0.1);
    out.wall = z.colliders.blocked(side[0], side[1], 0.3, 'player');
    // walk in for real
    DV.Player.place(it.door[0] + it.F[0] * 1.0, it.door[1] + it.F[1] * 1.0, DV.U.yawTo(0, 0, -it.F[0], -it.F[1]));
    const [tx, tz] = it.at(it.da, 2.6);
    for (let i = 0; i < 60 && Math.hypot(DV.Player.x - tx, DV.Player.z - tz) > 0.4; i++) { DV.Player.x += (tx - DV.Player.x) * 0.1; DV.Player.z += (tz - DV.Player.z) * 0.1; QA.step(0.05); }
    const rm = z.roomAt(DV.Player.x, DV.Player.z);
    out.inside = !!(rm && rm.interior === 'cafe'); out.place = z.placeName(DV.Player.x, DV.Player.z).name; out.name = it.name;
    QA.step(0.6);
    out.staff = it.people.filter((a) => a.staff).length; out.sitting = it.people.filter((a) => a.sitter).length;
    // buy a cup at the counter
    const s = it.spots[0], [sx, sz] = it.at(s.a, s.o);
    DV.Player.place(sx, sz, 0); DV.Player.stamina = 20; QA.step(0.1);
    const ia = z.interactables.find((x) => x.id === 'interior_use'), w0 = DV.Wallet.get();
    out.label = ia.cond() ? ia.label : ''; ia.onUse();
    out.paid = w0 - DV.Wallet.get(); out.stamina = DV.Player.stamina;
    return out;
  });
  T.ok(cafe.built && cafe.sign && cafe.cut, 'near a café: its room built, its sign over the door, the doorway cut through the wall', cafe);
  T.ok(cafe.shut && cafe.open, 'the door is shut, and swings open as you come up to it', cafe);
  T.ok(cafe.path.every((b) => !b) && cafe.wall, 'the way in is clear; the front wall either side of the door is solid', cafe);
  T.ok(cafe.inside && cafe.place === cafe.name, 'inside, the zone knows where you are: ' + cafe.place, cafe);
  T.ok(cafe.staff === 1 && cafe.sitting >= 2, 'someone behind the counter, people at the tables', cafe);
  T.ok(/chicory/.test(cafe.label) && cafe.paid === 2 && cafe.stamina > 40, 'buy a cup at the counter: 2 scrip, stamina', cafe);

  // ---- a shop, a lobby, a home, the library ----
  const rest = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, out = {};
    const go = (it) => { const [x, y] = it.at(it.da, 2.0); DV.Player.place(x, y, 0); QA.step(0.6); QA.step(0.6); };
    const use = (it, k) => { const s = it.spots[k], [x, y] = it.at(s.a, s.o); DV.Player.place(x, y, 0); QA.step(0.1); const ia = z.interactables.find((q) => q.id === 'interior_use'); const l = ia.cond() ? ia.label : ''; ia.onUse(); return l; };
    const shop = I.list.find((x) => x.kind === 'store' && x.store.buy[0] === 'bread_roll') || I.list.find((x) => x.kind === 'store');
    go(shop);
    const n0 = DV.Inventory.count ? DV.Inventory.count(shop.store.buy[0]) : 0;
    out.shopLabel = use(shop, 0); out.shopGot = (DV.Inventory.count ? DV.Inventory.count(shop.store.buy[0]) : 1) > n0; out.keeper = shop.people.filter((a) => a.staff).length;
    const lob = I.list.find((x) => x.kind === 'lobby');
    go(lob); out.lobbyName = z.roomAt(DV.Player.x, DV.Player.z).name; out.ask = use(lob, 0); out.dir = use(lob, 1);
    out.reading = !!document.querySelector('#reading, .reading') && getComputedStyle(document.querySelector('#reading, .reading')).display !== 'none';
    if (DV.UI.closeReading) DV.UI.closeReading();
    const hall = I.list.find((x) => x.kind === 'hall');
    go(hall); out.post = use(hall, 0);
    const lib = I.list.find((x) => x.kind === 'library');
    go(lib); out.libPeople = lib.people.length; out.book = use(lib, 0); out.reads = DV.State.data.world.libraryReads;
    if (DV.UI.closeReading) DV.UI.closeReading();
    // only the room you're in shows, from inside it; the rest are hidden
    QA.step(0.6);
    out.others = I.built.filter((x) => x !== lib && x.shown).length;
    return out;
  });
  T.ok(rest.shopLabel && rest.shopGot && rest.keeper === 1, 'a shop: the shopkeeper behind the counter, and you can buy from it (' + rest.shopLabel + ')', rest);
  T.ok(rest.lobbyName && rest.ask === 'Ask at the desk' && rest.dir === 'Read the directory', 'a lobby (' + rest.lobbyName + '): ask at the desk, read the directory of floors', rest);
  T.ok(rest.post === 'Read the post boxes', 'a tenement stair: the post boxes', rest);
  T.ok(rest.libPeople >= 4 && rest.book === 'Take a book down' && rest.reads >= 1, 'the library: readers, the librarian, a book taken down off the shelves', rest);
  T.ok(rest.others === 0, 'from inside a room, the other rooms nearby are hidden', rest);

  // ---- sitting down, a word with someone, a book read for the first time ----
  const social = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, out = {};
    const it = I.list.filter((x) => x.kind === 'cafe' && I.isOpen(x))[2];
    const [ix, iz] = it.at(it.da, 2.0); DV.Player.place(ix, iz, 0); QA.step(0.6); QA.step(0.6);
    const free = it.seats.find((s) => !s.taken), busy = it.seats.find((s) => s.taken);
    out.hasFree = !!free; out.hasBusy = !!busy;
    // next to a taken chair: no sitting there
    if (busy) { const [bx, bz] = it.at(busy.a, busy.o); DV.Player.place(bx + 0.5, bz, 0); QA.step(0.1); const s = I.seatHere(); out.busyOffered = !!(s && s.st === busy); }
    const [fx, fz] = it.at(free.a, free.o); DV.Player.place(fx + 0.6, fz + 0.2, 0); QA.step(0.1);
    const ia = z.interactables.find((q) => q.id === 'interior_sit');
    out.label = ia.cond() ? ia.label : ''; ia.onUse(); QA.step(0.2);
    out.sitting = DV.Player.state === 'sitting'; out.at = Math.hypot(DV.Player.x - fx, DV.Player.z - fz);
    DV.Player.standUp(); QA.step(0.2); out.stood = DV.Player.state === 'free';
    // a customer, and what they say
    const a = it.people.find((q) => !q.staff);
    DV.Player.place(a.x + 0.9, a.z, 0); QA.step(0.1);
    const t = z.interactables.find((q) => q.id === 'interior_talk');
    out.talk = t.cond() ? t.label + ' ' + t.name : ''; t.onUse();
    const sub = document.getElementById('hud-subtitle'); out.said = sub ? sub.textContent : '';
    // the library: the first read of a book teaches something; the second doesn't again
    const lib = I.list.find((x) => x.kind === 'library'), s0 = lib.spots[0];
    const [lx, lz] = lib.at(s0.a, s0.o); DV.Player.place(lx, lz, 0); QA.step(0.6); QA.step(0.6);
    const pick0 = DV.U.pick; DV.U.pick = (l) => l[0]; // (the same book twice)
    const xp0 = DV.State.data.player.xp; I.readBook(); const xp1 = DV.State.data.player.xp; I.readBook(); const xp2 = DV.State.data.player.xp;
    DV.U.pick = pick0;
    out.kept = !!DV.Codex.st().open['doc_' + (DV.BookIds || [])[0]];
    // three different books, and the library's own story opens in the Codex
    for (const id of (DV.BookIds || []).slice(0, 3)) DV.State.data.world.libraryRead[id] = true;
    DV.Codex.refresh();
    out.codex = !!DV.Codex.st().open.free_library && !DV.Codex.st().open.odile_marsh;
    if (DV.UI.closeReading) DV.UI.closeReading();
    out.firstXP = xp1 - xp0; out.againXP = xp2 - xp1;
    return out;
  });
  T.ok(social.hasFree && social.label === 'Sit down' && social.sitting && social.at < 0.05 && social.stood, 'sit down at a free chair in a café, and get up again', social);
  T.ok(!social.busyOffered, 'not on a chair someone\'s already sitting in', social);
  T.ok(/^Talk to/.test(social.talk) && social.said.length > 10, 'a word with a customer: ' + social.said, social);
  T.ok(social.kept && social.codex, 'a book read at the library is kept in the Codex; three, and the library\'s own story opens there', social);
  T.ok(social.firstXP > 0 && social.againXP === 0, 'the first time through a library book: something learned (+' + social.firstXP + ' XP); not twice', social);

  // ---- an errand: something taken across town ----
  const errand = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, out = {};
    let from = null, e = null;
    for (const it of I.list) { if (it.kind !== 'store' && it.kind !== 'cafe') continue; e = I.errandFrom(it); if (e) { from = it; break; } }
    if (!e) return { none: true };
    out.offer = e.what + ' to ' + e.toName + ' for ' + e.pay;
    // offered by whoever's behind the counter: the question, and taking it on
    const [fx, fz] = from.at(from.da, 2.0); DV.Player.place(fx, fz, 0); QA.step(0.6); QA.step(0.6);
    const staff = from.people.find((a) => a.staff);
    I.talk(staff);
    const modal = [...document.querySelectorAll('.panel.modal')].pop();
    out.asked = modal ? modal.querySelector('.body').textContent : '';
    if (modal) modal.querySelector('.b-yes').click();
    out.quest = DV.Quests.isActive ? DV.Quests.isActive('errand') : !!DV.State.data.quests.errand;
    out.way = !!(DV.Waypoint && DV.Waypoint.get());
    out.again = !!I.errandFrom(from); // (one at a time)
    // to the address, and in
    const to = I.list[e.to];
    out.home = to.kind;
    const [tx, tz] = to.at(to.da, Math.min(2.0, to.D - 1)); DV.Player.place(tx, tz, 0); QA.step(0.6); QA.step(0.6);
    const ia = z.interactables.find((q) => q.id === 'interior_errand');
    out.label = ia.cond() ? ia.label : '';
    const w0 = DV.Wallet.get(); ia.onUse();
    out.paid = DV.Wallet.get() - w0; out.cleared = !DV.State.data.world.errand && !DV.State.data.quests.errand;
    out.sameAgain = !!I.errandFrom(from); // (the same shop doesn't send you out twice in a day)
    return out;
  });
  T.ok(!errand.none && /Could you take/.test(errand.asked) && errand.quest && errand.way && !errand.again, 'a shop asks you to take something across town; it goes in the journal with a waypoint (' + errand.offer + ')', errand);
  T.ok(/^Hand over/.test(errand.label) && errand.paid > 0 && errand.cleared && !errand.sameAgain && (errand.home === 'hall' || errand.home === 'flat'), 'in through the door at the address, handed over, paid ' + errand.paid + ' scrip', errand);

  // ---- someone from the street goes in through the door ----
  const goIn = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, lv = z.lives;
    // (a shop on a busy street: the one with the most of the street's people drawn round it)
    const hub = DV.CityMap.hub || DV.CityMap.centre;
    const it = I.list.filter((x) => x.kind === 'store' && I.isOpen(x)).sort((p, q) => Math.hypot(p.door[0] - hub[0], p.door[1] - hub[1]) - Math.hypot(q.door[0] - hub[0], q.door[1] - hub[1]))[0];
    DV.Player.place(it.door[0] + it.F[0] * 7, it.door[1] + it.F[1] * 7, 0);
    for (let i = 0; i < 10; i++) QA.step(0.3);
    const a = [...lv.agents.values()].find((q) => !q.goingIn);
    if (!a) return { none: true };
    a.x = it.door[0] + it.F[0] * 2 + it.al[0] * 1.5; a.z = it.door[1] + it.F[1] * 2 + it.al[1] * 1.5;
    const took = I.takeIn(lv, a, it.front);
    let opened = 0, inside = false, steps = 0;
    while (lv.agents.has(a.id) && steps++ < 80) { QA.step(0.1); opened = Math.max(opened, Math.abs(it.leaf.rotation.y)); const rm = z.roomAt(a.x, a.z); if (rm === it.roomDef) inside = true; }
    return { took, opened: +opened.toFixed(2), inside, gone: !lv.agents.has(a.id), walking: I.walking.size, steps };
  });
  T.ok(goIn.took && goIn.opened > 1 && goIn.inside && goIn.gone && goIn.walking === 0, 'someone from the street walks up, the door opens for them, they go in, and they\'re gone', goIn);

  // ---- out of hours ----
  const night = await ev(() => {
    const I = DV.Interiors, z = DV.World.current;
    DV.Clock.skipTo(22 * 60 + 30); QA.step(0.5);
    const shop = I.list.find((x) => x.kind === 'store' && !x.built);
    DV.Player.place(shop.door[0] + shop.F[0] * 1.0, shop.door[1] + shop.F[1] * 1.0, 0);
    for (let i = 0; i < 8; i++) QA.step(0.15);
    const ia = z.interactables.find((q) => q.id === 'interior_shut');
    const [ix, iz] = shop.at(shop.da, 0.1);
    const out = { built: shop.built, closed: shop.closed, shut: Math.abs(shop.leaf.rotation.y) < 0.05, locked: z.colliders.blocked(ix, iz, 0.3, 'player'), people: shop.people.length, label: ia.cond() ? ia.label : '' };
    const bar = I.list.find((x) => x.kind === 'bar');
    out.barOpen = I.isOpen(bar); out.homeOpen = I.isOpen(I.list.find((x) => x.kind === 'flat'));
    // caught inside at closing: you can still get out
    DV.Clock.skipTo(18 * 60 + 50); QA.step(0.5);
    const [sx, sz] = shop.at(shop.da, 2.0); DV.Player.place(sx, sz, 0); QA.step(0.6);
    DV.Clock.skipTo(19 * 60 + 5); QA.step(0.6);
    out.inClosed = shop.closed; out.canLeave = !z.colliders.blocked(ix, iz, 0.3, 'player');
    DV.Player.place(shop.door[0] + shop.F[0] * 1.2, shop.door[1] + shop.F[1] * 1.2, 0); for (let i = 0; i < 8; i++) QA.step(0.1);
    out.relocked = z.colliders.blocked(ix, iz, 0.3, 'player');
    return out;
  });
  T.ok(night.built && night.closed && night.shut && night.locked && night.people === 0 && /^Closed: open 8am to 7pm/.test(night.label), 'at half ten at night a shop is shut: the door locked, nobody in, "' + night.label + '"', night);
  T.ok(night.barOpen && night.homeOpen, 'the bars are open late; homes never shut', night);
  T.ok(night.inClosed && night.canLeave && night.relocked, 'caught inside at closing: you can still get out, and it locks behind you', night);
  await ev(() => { DV.Clock.skipTo(13 * 60); QA.step(0.5); });

  // ---- walking away: rooms come down behind you ----
  const away = await ev(() => {
    const I = DV.Interiors, lib = I.list.find((x) => x.kind === 'library');
    DV.Player.place(lib.door[0] + lib.F[0] * 90, lib.door[1] + lib.F[1] * 90, 0);
    for (let i = 0; i < 4; i++) QA.step(0.3);
    return { lib: lib.built, built: I.built.length, people: lib.people.length, cols: lib.cols.every((b) => !b.enabled) };
  });
  T.ok(!away.lib && away.people === 0 && away.cols && away.built <= 16, 'walked away: the library comes down (its people, its furniture\'s collision)', away);
  T.noErrors(errs);
});
