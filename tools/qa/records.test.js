// Records (js/game/records.js): walking counts (not teleports); doing things unlocks achievements (a run,
// a relic), said once each; the Tab menu has a RECORDS page with the achievements (the hidden ones as ???)
// and the numbers. Screenshot: records_page.
const L = require('./lib.js');
L.run('records: achievements and the numbers', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.Clock.skipTo(10 * 60); QA.step(0.3); });

  // walking: a hundred metres in small steps counts; a teleport doesn't
  const walk = await ev(() => {
    const P = DV.Player, m0 = DV.Records.get('metres');
    for (let i = 0; i < 120; i++) { P.x += 1; DV.Records.walk(); }
    const after = DV.Records.get('metres');
    P.x += 500; DV.Records.walk(); DV.Records.walk();
    return { walked: after - m0, jump: DV.Records.get('metres') - after };
  });
  T.ok(walk.walked >= 100 && walk.walked <= 125 && walk.jump < 5, 'walking counts (' + walk.walked.toFixed(0) + ' m), a teleport doesn\'t');

  // a run and a relic: their achievements, once each
  const got = await ev(() => {
    const A = DV.Activities, said = [];
    DV.Events.on('records:got', (o) => said.push(o.id));
    const id = Object.keys(A.courses)[0], c = A.courses[id];
    B.use('cq:run_' + id); QA.step(3.4);
    for (let k = 1; k < c.pts.length; k++) { DV.Player.place(c.pts[k][0], c.pts[k][1], 0); QA.step(0.3); }
    const s = A.relicSpots[0]; DV.Player.place(s.x + 1, s.z, 0); QA.step(0.3); B.use('cq:relic_' + s.id);
    DV.Records.check(); DV.Records.check();
    return { said, list: DV.Records.list().filter((x) => x.got).map((x) => x.id) };
  });
  T.ok(got.list.indexOf('run1') >= 0 && got.list.indexOf('gold') >= 0 && got.list.indexOf('relic1') >= 0, 'a run (gold) and a relic: Ribbon Runner, Gold Standard, Magpie (' + got.list.join(', ') + ')');
  T.ok(got.said.filter((x) => x === 'relic1').length === 1, 'each said once');

  // the page
  const page = await ev(() => new Promise((res) => {
    DV.UI.root.style.visibility = '';
    DV.RPGMenu.open('records');
    setTimeout(() => {
      const m = document.querySelector('.records');
      res({ open: !!m, rows: m ? m.querySelectorAll('span b').length : 0, text: m ? m.textContent : '', hidden: m ? (m.textContent.match(/\?\?\?/g) || []).length : 0 });
    }, 600);
  }));
  T.ok(page.open && page.rows >= 20 && /The Numbers/.test(page.text) && /Distance walked/.test(page.text), 'the Tab menu\'s RECORDS page: ' + page.rows + ' achievements and the numbers');
  T.ok(page.hidden >= 2, 'the story\'s own are hidden until got (' + page.hidden + ')');
  await L.shot(p, 'records_page');
  T.noErrors(errs);
});
