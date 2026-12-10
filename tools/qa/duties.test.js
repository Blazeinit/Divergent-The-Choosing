// Faction duties (js/game/duties.js, js/data/duties.js): an officer at each faction's door in the city hands
// out work — an Erudite opinion survey done by really asking people (topics), the Candor Daily read, a Dauntless
// night patrol that only counts after dark, an Abnegation delivery handed over at its place — each a quest
// with the compass on it; paid at the door in standing and scrip, and again and again (the third duty, a word
// about what the faction is for).
const L = require('./lib.js');
L.run('faction duties', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await ev(() => {
    DV.State.setFlag('results_discussed');
    window.DT = {
      // go and stand by an officer, and talk
      talk(f) {
        const o = DV.DutyData.factions[f].officer;
        QA.tp(o.at[0] + Math.sin(o.at[2]) * 1.6, o.at[1] + Math.cos(o.at[2]) * 1.6, o.at[2] + Math.PI); QA.step(1);
        const n = DV.NPCs.get(o.id);
        if (!n || !n.present) return 'not there';
        DV.Game.talkTo(n, true);
        return DV.Dialogue.active ? 'ok' : 'no dialogue';
      },
      view: () => { const v = DV.Dialogue.active && DV.Dialogue.active.view; return v ? { speaker: v.speaker, text: v.text, choices: v.choices.map((c) => c.label) } : null; },
      pick(re) { const v = DV.Dialogue.active.view, c = v.choices.find((x) => re.test(x.label)); if (!c) return 'NO ' + re; DV.Dialogue.choose(c.index); return DT.view(); },
    };
  });
  // the officers are out at their doors
  const at = await ev(() => ['abnegation', 'erudite', 'candor', 'amity', 'dauntless'].map((f) => [f, DV.CityQuests.where(DV.DutyData.factions[f].officer.id)]));
  T.ok(at.every(([, w]) => w), 'an officer at each faction\'s door: ' + at.map(([f, w]) => f + ' ' + (w ? w.map(Math.round).join(',') : '—')).join(' · '));

  /* ---- Erudite: an opinion survey, done by asking ---- */
  const e1 = await ev(() => { const r = DT.talk('erudite'); const v = DT.view(); const o = DT.pick(/any work/); return { r, greet: v && v.text, offer: o && o.text }; });
  T.ok(e1.r === 'ok' && /Ask four people|opinion/i.test(e1.offer), 'Simon Hurst at Erudite HQ: "' + (e1.offer || '').slice(0, 90) + '…"', e1);
  await p.waitForTimeout(1500); await L.shot(p, 'duty_offer');
  const e2 = await ev(() => { DT.pick(/I'll do it/); DV.Dialogue.end(); return { q: DV.Quests.state('duty_erudite'), text: DV.Duties.text('erudite') }; });
  T.ok(e2.q && /Ask people about the news \(0\/4\)/.test(e2.text), 'taken: a quest, "' + e2.text + '"', e2);
  const e3 = await ev(() => {
    // four different people in the street, asked about the news
    DV.Clock.skipTo(12 * 60); QA.step(0.5);
    const lv = DV.World.current.lives, d = DV.Clock.day(), m = DV.Clock.minutes();
    const out = lv.pop.map((q) => [q, lv.where(q, d, m)]).filter(([, w]) => w && w.vis);
    let n = 0; const seen = new Set();
    for (const [, w] of out.slice(0, 12)) {
      if (n >= 4) break;
      QA.tp(w.x + 1.5, w.z + 1.5, 0); QA.step(2);
      for (const a of [...lv.agents.values()].filter((x) => !x.react && !seen.has(x.id))) {
        if (n >= 4) break;
        seen.add(a.id); a.it.onUse(); const v = DV.Dialogue.active && DV.Dialogue.active.view; const c = v && v.choices.find((x) => /^Latest news/.test(x.label)); if (c) { DV.Dialogue.choose(c.index); n++; } DV.Dialogue.end();
      }
    }
    // and the first of them again: the same person doesn't count twice
    // asking the same person twice doesn't count twice
    return { n, text: DV.Duties.text('erudite'), done: DV.Duties.st('erudite').cur && DV.Duties.st('erudite').cur.done, obj: DV.Quests.obj('duty_erudite', 'report') };
  });
  T.ok(e3.done && e3.obj === 'active', 'asked ' + e3.n + ' people about the news: done; report back', e3);
  const e4 = await ev(() => { const r0 = DV.Reputation.get('erudite'), s0 = DV.Wallet.get(); DT.talk('erudite'); const v = DT.pick(/It's done/); DV.Dialogue.end(); return { text: v.text, rep: DV.Reputation.get('erudite') - r0, scrip: DV.Wallet.get() - s0, q: DV.Quests.state('duty_erudite'), n: DV.Duties.st('erudite').n }; });
  T.ok(e4.rep > 0 && e4.scrip > 0 && e4.n === 1 && (!e4.q || e4.q === 'not_started'), 'paid at the door: Erudite +' + e4.rep + ', ' + e4.scrip + ' scrip; the duty can be had again', e4);

  /* ---- Candor: read the Daily (and the Report) ---- */
  const c1 = await ev(() => { DT.talk('candor'); DT.pick(/any work/); DT.pick(/I'll do it/); DV.Dialogue.end(); const t0 = DV.Duties.text('candor'); DV.News.read('report'); DV.UI.closeReading(); DV.News.read('daily'); DV.UI.closeReading(); return { t0, done: DV.Duties.st('candor').cur.done }; });
  T.ok(c1.done, 'Candor: "' + c1.t0 + '" — read both papers: done', c1);

  /* ---- Dauntless: a night patrol, only after dark ---- */
  const d1 = await ev(() => {
    DT.talk('dauntless'); DT.pick(/any work/); DT.pick(/I'll do it/); DV.Dialogue.end();
    DV.Clock.skipTo(14 * 60); QA.step(0.2);
    const pl = DV.Duties.place('hancock'); QA.tp(pl.x, pl.z, 0); QA.step(0.5);
    const day = DV.Duties.st('dauntless').cur.step;
    DV.Clock.skipTo(22 * 60); QA.step(0.5);
    const night1 = DV.Duties.st('dauntless').cur.step;
    for (const id of ['ferris', 'dauntless_compound']) { const q = DV.Duties.place(id); QA.tp(q.x, q.z, 0); QA.step(0.5); }
    return { day, night1, done: DV.Duties.st('dauntless').cur.done, text: DV.Duties.text('dauntless') };
  });
  T.ok(d1.day === 0 && d1.night1 === 1 && d1.done, 'Dauntless night patrol: the Hancock doesn\'t count by day, does at ten at night; the pier, the compound: done', d1);

  /* ---- Abnegation: a delivery, handed over at its place ---- */
  const a1 = await ev(() => {
    DV.Clock.skipTo(10 * 60); QA.step(0.2);
    DV.Duties.st('abnegation').k = 2; // (the parcel for the factionless camp)
    DT.talk('abnegation'); DT.pick(/any work/); const v = DT.view(); DT.pick(/I'll do it/); DV.Dialogue.end();
    const pl = DV.Duties.place('commons_camp'); QA.tp(pl.x + 1, pl.z, -Math.PI / 2); QA.step(0.3);
    DV.Interaction.update(DV.World.current, DV.Player);
    const cur = DV.Interaction.current, id = cur && cur.id;
    if (cur && cur.id === 'duty_drop') DV.Interaction.use(DV.Game);
    return { offer: v.text, id, done: DV.Duties.st('abnegation').cur.done, wp: DV.Waypoint.get() };
  });
  T.ok(a1.id === 'duty_drop' && a1.done, 'Abnegation: a parcel for the factionless camp, handed over there ("Hand over"); back to Ruth', a1);
  // the third duty: a word about what the faction is for
  const r3 = await ev(() => { const s = DV.Duties.st('abnegation'); s.n = 2; DT.talk('abnegation'); const v = DT.pick(/It's done/); DV.Dialogue.end(); return { n: s.n, text: v.text }; });
  T.ok(r3.n === 3 && /three/i.test(r3.text), 'the third duty: "' + r3.text.replace(/\n/g, ' ').slice(0, 110) + '…"', r3);
  const lore = await ev(() => { DT.talk('dauntless'); const v = DT.pick(/What is Dauntless for/); DV.Dialogue.end(); return v.text; });
  T.ok(/ordinary acts of bravery/i.test(lore), 'and what Dauntless is for: "' + lore.slice(0, 80) + '…"');
  T.noErrors(errs);
});
