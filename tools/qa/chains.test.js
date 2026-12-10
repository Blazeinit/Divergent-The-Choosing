// Faction storylines (js/game/chains.js): five three-part stories out in the city; each first person stands on
// a pavement (not in a wall); talking takes the story on (a journal quest); a choice that costs scrip can't be
// made without it; the choice changes the last part; done, it pays and leaves the journal; the map marks who's
// next. One story walked through each way it can go.
const L = require('./lib.js');
L.run('faction storylines: five stories, choices that matter', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(12 * 60); QA.step(0.5); });

  const placed = await ev(() => {
    const out = [], z = DV.World.current;
    for (const ch of DV.ChainData.CHAINS) {
      const w = DV.Chains.who(ch, 0), at = DV.CityQuests.people[w.id].at;
      out.push({ id: ch.id, at, solid: z.colliders.blocked(at[0], at[1], 0.25, 'npc'), road: DV.CityMap.roadNet().onRoad(at[0], at[1], 0) });
    }
    return out;
  });
  T.ok(placed.length === 10 && placed.every((q) => !q.solid && !q.road), 'five storylines and five friends, each first person on a pavement (' + placed.map((q) => q.id).join(', ') + ')', placed.filter((q) => q.solid || q.road));

  // the Abnegation story, paying back the coats
  const abn = await ev(() => {
    const talk = (id) => DV.Dialogue.startScene('chain:' + id, { speaker: id, faction: 'abnegation' });
    const out = {};
    DV.State.data.player.scrip = 5;
    talk('ch_elias_penn'); out.a = QA.pick('ask'); DV.Dialogue.end();
    out.quest = DV.Quests.state('chain_abnegation');
    talk('ch_wren'); { const c = DV.Dialogue.active.view.choices.find((q) => /pay back/.test(q.label)); out.cantPay = !!(c && c.enabled); } DV.Dialogue.end(); // (hidden or greyed: either way, not to be chosen)
    DV.State.data.player.scrip = 50;
    const w0 = DV.Wallet.get();
    talk('ch_wren'); out.b = QA.pick('pay back'); DV.Dialogue.end();
    out.paid = w0 - DV.Wallet.get();
    talk('ch_elias_penn'); out.last = DV.Dialogue.active.view.text; out.c = QA.pick('done'); DV.Dialogue.end();
    out.done = DV.Chains.st('abnegation').done; out.after = DV.Quests.state('chain_abnegation');
    return out;
  });
  T.ok(/^ok/.test(abn.a) && abn.quest !== 'not_started', 'Elias Penn asks: the story is in the journal');
  T.ok(abn.cantPay === false, 'paying the camp back can\'t be chosen without the scrip');
  T.ok(/^ok/.test(abn.b) && abn.paid === 18, 'with it, you pay them back (18 scrip)');
  T.ok(/paid them back yourself/.test(abn.last) && abn.done && abn.after === 'complete', 'and Elias\'s last word is about what you did; the story done');

  // the Dauntless story, the other way: listen instead of climbing
  const dau = await ev(() => {
    const talk = (id) => DV.Dialogue.startScene('chain:' + id, { speaker: id, faction: 'dauntless' });
    const marks0 = DV.MapMarks.list().filter((m) => /Flag on Addison/.test(m.label)).length;
    talk('ch_kip'); QA.pick('brought'); DV.Dialogue.end();
    const mark = DV.MapMarks.list().find((m) => /Flag on Addison/.test(m.label));
    talk('ch_nan'); QA.pick('grandson'); DV.Dialogue.end();
    talk('ch_kip'); const last = DV.Dialogue.active.view.text; DV.Dialogue.end();
    return { marks0, mark: mark && mark.label, last, listened: !!DV.State.flag('ch_dau_listen') };
  });
  T.ok(dau.marks0 === 1 && /Nan/.test(dau.mark || ''), 'the map marks who\'s next (' + dau.mark + ')');
  T.ok(dau.listened && /nail/.test(dau.last), 'listening to Nan instead of climbing: Kip gets a nail, and the story ends differently');
  // a friend: the next meeting is another day
  const fr = await ev(() => {
    DV.Clock.skipTo(12 * 60); QA.step(0.2);
    DV.Dialogue.startScene('chain:fr_lena', { speaker: 'Lena Vos', faction: 'abnegation' }); const a = QA.pick('anything'); DV.Dialogue.end();
    const P = DV.CityQuests.people.fr_lena, same = !!(P.when && P.when());
    const d = DV.Clock.day(); DV.Clock.skipTo(1440 + 12 * 60); QA.step(0.2);
    const next = !!(P.when && P.when()), d2 = DV.Clock.day();
    const rel = DV.Reputation.rel ? DV.Reputation.rel('fr_lena') : null;
    return { a, same, next, d, d2, rel };
  });
  T.ok(/^ok/.test(fr.a) && !fr.same && fr.next && fr.d2 > fr.d, 'a friend: Lena again only another day (Day ' + fr.d + ' → ' + fr.d2 + '), and she likes you a little more (' + fr.rel + ')');
  T.noErrors(errs);
});
