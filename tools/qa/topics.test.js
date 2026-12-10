// Talking to the city by topics (js/game/topics.js) and the papers (js/game/news.js): anyone in the street
// stops and talks — the news (today's headlines), rumours, the council, their faction, directions (marked on
// the map) — persuade them, and someone who likes you tells you a secret (marked too); 'Divergent' only once
// you've heard it, and asking is noticed; the newspaper boxes on the pavement and the kiosks in the Commons
// hold today's Erudite Report and Candor Daily, and what you read is kept in the Codex.
const L = require('./lib.js');
L.run('talking to the city, and the papers', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => {
    window.TP = {
      lv: () => DV.World.current.lives,
      pave(x, z) {
        const W = DV.World.current.streetLife.walk; let best = null, bd = 1e9;
        for (const e of W.edgesNear(x, z, 50)) { if (W.edges[e].cross) continue; const E = W.edges[e], A = W.nodes[E.a], B = W.nodes[E.b]; const q = [(A.x + B.x) / 2, (A.z + B.z) / 2]; const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; best = q; } }
        return best;
      },
      view: () => { const v = DV.Dialogue.active && DV.Dialogue.active.view; return v ? { speaker: v.speaker, text: v.text, choices: v.choices.map((c) => c.label) } : null; },
      pick(re) { const v = DV.Dialogue.active.view, c = v.choices.find((x) => re.test(x.label)); if (!c) return 'NO ' + re; DV.Dialogue.choose(c.index); return TP.view(); },
    };
  });
  // downtown, mid-morning: someone walking by
  const start = await ev(() => {
    DV.Clock.skipTo(10 * 60); QA.step(0.5);
    // go to wherever somebody's out in the street just now
    const lv = TP.lv(), d = DV.Clock.day(), m = DV.Clock.minutes();
    const out = lv.pop.map((q) => [q, lv.where(q, d, m)]).filter(([, w]) => w && w.vis && w.seg.k === 'at');
    const [, w] = out[0] || [null, null];
    if (w) { QA.tp(w.x + 1.5, w.z + 1.5, 0); QA.step(3); }
    const a = [...lv.agents.values()].filter((x) => !x.react).sort((x, y) => Math.hypot(x.x - DV.Player.x, x.z - DV.Player.z) - Math.hypot(y.x - DV.Player.x, y.z - DV.Player.z))[0];
    if (!a) return { zone: DV.World.current.id, n: lv.agents.size, out: out.length };
    window.__a = a;
    a.it.onUse();
    return Object.assign({ name: a.name, f: a.f, state: DV.Game.state, tree: DV.Dialogue.active && DV.Dialogue.active.tree.id }, TP.view());
  });
  T.ok(start && start.tree === 'street_talk' && start.state === 'dialogue', 'E on ' + (start && start.name) + ' (' + (start && start.f) + '): a conversation, not a bark', start);
  T.ok(start && ['Latest news', 'Rumours', 'The Council', 'Directions', 'Persuade…'].every((t) => start.choices.includes(t)), 'topics: ' + (start ? start.choices.join(' · ') : ''));
  await p.waitForTimeout(1800); await L.shot(p, 'topics_start');
  const news = await ev(() => { const v = TP.pick(/^Latest news/); return { text: v.text, report: DV.News.headline('report'), daily: DV.News.headline('daily') }; });
  T.ok(news.text.includes(news.report) || news.text.includes(news.daily), 'the news: "' + news.text.slice(0, 110) + '…"', news);
  await p.waitForTimeout(2200); await L.shot(p, 'topics_news');
  const rum = await ev(() => { TP.pick(/Ask about something else/); const a = TP.pick(/^Rumours/).text; const b = TP.pick(/Anything else/).text; return { a, b }; });
  T.ok(rum.a && rum.b && rum.a !== rum.b, 'rumours, two different ones: "' + rum.a.slice(0, 70) + '…"');
  const dir = await ev(() => { TP.pick(/Ask about something else/); TP.pick(/^Directions/); const v = TP.pick(/^The Hub/); const w = DV.Waypoint.get(), h = DV.CityMap.landmark('hub'); return { text: v.text, wp: w && Math.hypot(w.x - h.x, w.z - h.z) < 1 }; });
  T.ok(dir.wp && /The Hub\?/.test(dir.text), 'directions to the Hub, marked on the map: "' + dir.text + '"');
  const pers = await ev(() => { TP.pick(/Ask about something else/); const v = TP.pick(/^Persuade/); const M = TP.lv().mem(__a.p), r0 = M.rel; const after = TP.pick(/^Admire/); return { opts: v.choices, r0, r1: M.rel, text: after.text }; });
  T.ok(pers.opts.some((x) => /Admire/.test(x)) && pers.opts.some((x) => /Intimidate/.test(x)) && pers.r1 !== pers.r0, 'persuade: admire them (opinion ' + pers.r0 + ' → ' + pers.r1 + '): "' + pers.text.slice(0, 80) + '"', pers);
  // someone who likes you: a secret, marked on the map
  const sec = await ev(() => {
    QA.end && QA.end(); DV.Dialogue.end();
    const lv = TP.lv(), a = [...lv.agents.values()].find((x) => (DV.TopicData.T.secret[x.f] || []).length && !x.react) || __a;
    lv.mem(a.p).rel = 60; DV.Waypoint.clear();
    a.it.onUse();
    const has = TP.view().choices.includes('A little secret');
    const v = TP.pick(/A little secret/);
    return { has, f: a.f, text: v && v.text, wp: !!DV.Waypoint.get() };
  });
  T.ok(sec.has && sec.wp && /lowers their voice/.test(sec.text || ''), 'a ' + sec.f + ' who likes you tells you a secret, and it\'s on your map: "' + (sec.text || '').slice(0, 90) + '…"', sec);
  // 'Divergent': not until you've heard it; asking is noticed
  const div = await ev(() => {
    DV.Dialogue.end();
    const a = __a; DV.State.data.aptitude.divergent = false; DV.State.data.aptitude.result = 'dauntless'; DV.State.setFlag('heard_divergent', false);
    a.it.onUse(); const before = TP.view().choices.includes('Divergent'); DV.Dialogue.end();
    DV.State.data.aptitude.divergent = true; const s0 = DV.Order.notice();
    a.it.onUse(); const after = TP.view().choices.includes('Divergent');
    const v = TP.pick(/^Divergent/);
    return { before, after, text: v.text, s0, s1: DV.Order.notice(), f: a.f };
  });
  T.ok(!div.before && div.after && (div.s1 > div.s0 || div.f === 'factionless'), '"Divergent" only once you know the word; asking it is noticed by the Order (' + div.s0 + ' → ' + div.s1 + '): "' + div.text.slice(0, 80) + '"', div);
  await ev(() => DV.Dialogue.end());

  // the papers: a newspaper box on the pavement downtown
  const box = await ev(() => {
    const kit = DV.World.current.streetKit, P = DV.Player;
    const b = kit.physics.bodies.filter((q) => q.kind === 'news').sort((x, y) => Math.hypot(x.x - P.x, x.z - P.z) - Math.hypot(y.x - P.x, y.z - P.z))[0];
    if (!b) return null;
    const a = Math.atan2(b.x - P.x, b.z - P.z);
    QA.tp(b.x - Math.sin(a) * 1.1, b.z - Math.cos(a) * 1.1, a); QA.step(0.3);
    DV.Interaction.update(DV.World.current, P);
    const cur = DV.Interaction.current;
    return { id: cur && cur.id, n: kit.physics.bodies.filter((q) => q.kind === 'news').length };
  });
  T.ok(box && box.id === 'newsbox', 'a newspaper box on the pavement (' + (box && box.n) + ' in the city): "Read — Today\'s papers"', box);
  const read = await ev(() => new Promise((res) => {
    DV.Interaction.use(DV.Game);
    const v = TP.view();
    TP.pick(/Erudite Report/);
    setTimeout(() => {
      const el = document.querySelector('#reading, .reading, #readbox');
      const id = 'news_report_' + DV.State.data.world.day;
      res({ scene: v && v.text, open: DV.UI.modalOpen, codex: DV.Codex.isOpen(id), doc: !!DV.Codex.get(id), title: el ? el.textContent.slice(0, 80) : null });
    }, 200);
  }));
  T.ok(read.open === 'reading' && read.codex && read.doc, 'read the Erudite Report off the box; it\'s kept in the Codex (Documents)', read);
  await L.shot(p, 'news_report');
  await ev(() => DV.UI.closeReading());
  // the kiosks in the Commons
  const kiosk = await ev(() => DV.World.current.interactables.filter((i) => /^news_kiosk:/.test(i.id)).map((i) => i.id));
  T.ok(kiosk.length >= 2, 'news kiosks in the Commons: ' + kiosk.join(', '));
  // a different day, a different paper
  const days = await ev(() => [3, 9, 20].map((d) => DV.NewsData.report(d).headline + ' / ' + DV.NewsData.daily(d).headline));
  T.ok(new Set(days).size === 3, 'the papers change by the day: ' + days.join(' · '));
  // the city's books: on the shops' shelves, read from the inventory, kept in the Codex
  const books = await ev(() => {
    const ids = DV.BookIds, stocked = ids.filter((id) => DV.ShopData ? true : true);
    const shelves = (DV.Shops && DV.Shops.list ? DV.Shops.list() : []).reduce((n, S) => n + (S.stock || []).filter((q) => /^book_/.test(q[0])).length, 0);
    DV.Inventory.add('book_fence_notes'); DV.Inventory.use ? DV.Inventory.use('book_fence_notes') : null; DV.UI.closeReading && DV.UI.closeReading();
    return { n: ids.length, shelves, doc: !!(DV.Codex.get('doc_book_fence_notes') || DV.Codex.entries().find((e) => /Fence/.test(DV.Codex.title(e)) && e.cat === 'documents')) };
  });
  T.ok(books.n >= 8, books.n + ' books written for the city' + (books.shelves ? ', ' + books.shelves + ' on the shops\' shelves' : ''), books);
  T.noErrors(errs);
});
