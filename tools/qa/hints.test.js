// Hints (js/ui/hints.js): the first time out in the city, a line on the map and the route; each hint once
// per game; none while you're in a conversation; none with Hints off in Settings; the loading screen's tips.
const L = require('./lib.js');
L.run('hints: a line the first time something comes up', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  const r = await ev(() => {
    const H = DV.Hints, out = {}, shown = [];
    DV.Events.on('hint:shown', (o) => shown.push(o.id));
    DV.State.setFlag('results_discussed'); DV.Clock.skipTo(11 * 60); QA.tp(40, 88, 0);
    DV.State.data.world.hints = {};
    // in a conversation: nothing
    DV.Dialogue.startScene('acts:ned', { speaker: 'Ned', faction: 'factionless' });
    H.t = 1; H.update(0.1); out.inTalk = shown.length;
    DV.Dialogue.end();
    // out in the street: the city's hint
    H.t = 1; H.update(0.1); out.first = shown[0];
    out.card = (document.getElementById('hint-card') || {}).textContent || '';
    // once: gone and not again
    H.cur = null; delete DV.State.data.world.hints.talk; delete DV.State.data.world.hints.marks;
    const before = shown.filter((x) => x === 'city').length;
    for (let i = 0; i < 5; i++) { H.cur = null; H.t = 1; H.update(0.1); }
    out.cityTimes = shown.filter((x) => x === 'city').length; out.before = before;
    // off in Settings: nothing new
    DV.State.data.world.hints = {}; DV.Settings.set('hints', false); const n0 = shown.length;
    H.cur = null; H.t = 1; H.update(0.1); out.off = shown.length - n0;
    DV.Settings.set('hints', true);
    out.tips = H.TIPS.length;
    return out;
  });
  T.ok(r.inTalk === 0, 'no hint in the middle of a conversation');
  T.ok(r.first === 'city' && /waypoint/.test(r.card), 'out in the city for the first time: the map and the route (' + r.card.slice(0, 60) + '…)');
  T.ok(r.before === 1 && r.cityTimes === 1, 'each hint once per game');
  T.ok(r.off === 0, 'none with Hints off in Settings');
  T.ok(r.tips >= 12, r.tips + ' loading-screen tips');
  T.noErrors(errs);
});
