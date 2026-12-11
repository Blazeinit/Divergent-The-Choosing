// Visiting Day (js/game/visiting.js): Day 4 in the Warden compound, after the fights, the families come down
// into the Hollow — Dana Cole's warning over the speakers; your mother (a Hearth transfer's, alone: her
// husband stays away) with how you're ranked, the warning to stay in the middle, and your father's word from
// his Lumen days; Garrick Reed's sister with the Report's apples, answered with the Tellers' ledger if you've read
// it; Daniel alone at the railing; and at supper, everyone gone.
const L = require('./lib.js');
L.run('Visiting Day', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => {
    DV.State.data.player.upbringing = 'abnegation';
    DV.Build2.setFaction('dauntless'); DV.Build2.dressFor('dauntless');
    DV.State.data.aptitude.divergent = true;
    DV.State.data.world.day = 4; DV.State.data.world.time = DV.U.parseTime('16:20');
    DV.District.enter('dauntless', { spawn: [30, 8, 0], instant: true });
    window.VT = {
      view: () => { const v = DV.Dialogue.active && DV.Dialogue.active.view; return v ? { speaker: v.speaker, text: v.text, choices: v.choices.map((c) => c.label) } : null; },
      pick(re) { const v = DV.Dialogue.active.view, c = v.choices.find((x) => re.test(x.label)); if (!c) return 'NO ' + re; DV.Dialogue.choose(c.index); return VT.view(); },
      use(id) { const it = DV.World.current.interactables.find((i) => i.id === id); if (!it) return 'no ' + id; it.onUse(); return VT.view(); },
    };
  });
  T.ok(await L.until(p, () => DV.World.current && DV.World.current.id === 'd_compound' && DV.Game.state === 'playing', 30000), 'Day 4 in the compound, 16:20');
  const before = await ev(() => DV.Visiting.active);
  const on = await ev(() => { DV.Clock.skipTo(DV.U.parseTime('16:45')); QA.step(1); return { active: DV.Visiting.active, mom: !!DV.Visiting.mom, dad: !!DV.Visiting.dad, n: DV.Visiting.actors.length, its: DV.World.current.interactables.filter((i) => /^visit:/.test(i.id)).map((i) => i.id) }; });
  T.ok(!before && on.active && on.mom && !on.dad && on.n >= 5, 'at 16:45 the families are in the Hollow: your mother (alone — your father stays away), and ' + (on.n - 1) + ' others', on);
  await ev(() => { QA.shotAt(34.5, 7.5, 30.6, 4.2, 0.8); QA.step(1); });
  await L.shot(p, 'visiting_day');
  // your mother
  await ev(() => { const m = DV.Visiting.mom; QA.tp(m.x + 1.4, m.z + 1.2, 0); QA.step(0.3); window.__mom0 = VT.use('visit:v_mom').text; });
  await p.waitForTimeout(2500); await L.shot(p, 'visiting_mother');
  const mom = await ev(() => {
    const out = [window.__mom0];
    let v;
    v = VT.pick(/missed you/); out.push(v.text);
    v = VT.pick(/rank/i); out.push(v.text);
    v = VT.pick(/Why does that matter/); out.push(v.text);
    v = VT.pick(/Is that all/); out.push(v.text);
    v = VT.pick(/remember/); out.push(v.text);
    DV.Dialogue.end();
    return { out, done: !!DV.State.flag('visit_family_done'), lot: !!DV.State.flag('visit_lot_warning') };
  });
  T.ok(mom.done && mom.lot && /hand on your shoulder/.test(mom.out[0]) && /Don\'t say the word/.test(mom.out[3]) && /lot number/.test(mom.out[4]), 'your mother: a hand on your shoulder; "' + mom.out[3].slice(0, 70) + '…"; and your father\'s word: "' + mom.out[4].slice(0, 70) + '…"', mom);
  // Garrick's sister, answered with the ledger (if you've read the Tellers' Day 3 paper)
  const vera = await ev(() => {
    DV.Codex.open('news_daily_3', true);
    const v = VT.use('visit:v_vera'); const has = v.choices.some((c) => /ledger/.test(c));
    const r = VT.pick(/ledger/); DV.Dialogue.end();
    return { first: v.text, has, after: r.text, flag: !!DV.State.flag('visit_vera_ledger') };
  });
  T.ok(vera.has && vera.flag && /apples/.test(vera.first), 'Vera Reed on the Report\'s apples; answered with the Tellers\' ledger: "' + vera.after.slice(0, 80) + '…"', vera);
  // Daniel, alone at the railing
  const dan = await ev(() => { const v = VT.use('visit:daniel'); const r = VT.pick(/Lean on the railing/); DV.Dialogue.end(); return { text: v && v.text, after: r && r.text, flag: !!DV.State.flag('visit_daniel') }; });
  T.ok(dan.flag && /won\'t come/.test(dan.text || ''), 'Daniel at the railing: "' + (dan.text || '').slice(0, 80) + '…"', dan);
  // supper: they've gone
  const off = await ev(() => { DV.Clock.skipTo(DV.U.parseTime('18:55')); QA.step(1); return { active: DV.Visiting.active, n: DV.Visiting.actors.length, its: DV.World.current.interactables.filter((i) => /^visit:/.test(i.id)).length, over: !!DV.State.flag('visiting_day_over') }; });
  T.ok(!off.active && off.n === 0 && off.its === 0 && off.over, 'at supper the families are gone, and it doesn\'t come back', off);
  T.noErrors(errs);
});
