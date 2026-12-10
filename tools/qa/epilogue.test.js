// After the vote (js/game/epilogue.js): the endings that leave you in the city let you walk it again (and
// the others don't); everyone has a new topic, "The vote", answered their own way for the ending you got;
// the city shows it — Open Air forgets you fast, The Quiet never notices you, Under the Tracks always has an
// eye on you.
const L = require('./lib.js');
L.run('after the vote: the city afterwards', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  const r = await ev(() => {
    DV.State.setFlag('results_discussed');
    const C = DV.Campaign, st = C.st(); st.started = true; DV.State.data.player.faction = DV.State.data.player.faction || 'candor';
    const out = {};
    for (const e of ['open_air', 'the_quiet', 'under_the_tracks', 'beyond_the_fence', 'the_quiet_passes']) { st.ending = e; out[e] = DV.CityQuests.canGoOut(); }
    // the topic, and the city
    st.ending = 'open_air';
    const o = DV.State.data.world.order || (DV.State.data.world.order = { notice: 0 });
    o.notice = 50; DV.Epilogue.update(10); out.openNotice = o.notice;
    out.line = DV.Epilogue.line('candor');
    st.ending = 'the_quiet'; o.notice = 50; DV.Epilogue.update(0.1); out.quietNotice = o.notice;
    st.ending = 'under_the_tracks'; o.notice = 0; DV.Epilogue.update(0.1); out.tracksNotice = o.notice;
    st.ending = 'open_air';
    return out;
  });
  T.ok(r.open_air && r.the_quiet && r.under_the_tracks && !r.beyond_the_fence && !r.the_quiet_passes, 'Open Air, The Quiet and Under the Tracks leave the city yours to walk; Beyond the Fence and The Quiet Passes end where they end');
  T.ok(r.openNotice < 50 && r.quietNotice === 0 && r.tracksNotice >= 45, 'the Office afterwards: forgets you fast (Open Air), never notices you (The Quiet), always has an eye on you (Under the Tracks)');
  // a person in the street, asked about it
  const talk = await ev(() => {
    const lv = DV.World.current.lives;
    DV.Clock.skipTo(10 * 60); QA.step(2);
    let a = null; for (const x of lv.agents.values()) { a = x; break; }
    if (!a) return { none: true };
    DV.Topics.talk(lv, a);
    const has = DV.Dialogue.active.view.choices.some((c) => c.label === 'The vote');
    const pk = QA.pick('The vote');
    const text = DV.Dialogue.active && DV.Dialogue.active.view.text;
    DV.Dialogue.end();
    return { has, pk, text };
  });
  T.ok(talk.none || (talk.has && /^ok/.test(talk.pk) && talk.text && talk.text.length > 20), 'in the street, "The vote" is a topic, and they have something to say (' + (talk.text || '').slice(0, 60) + '…)');
  T.noErrors(errs);
});
