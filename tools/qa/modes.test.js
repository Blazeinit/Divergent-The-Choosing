// Game modes (js/game/modes.js): the main menu's Modes panel; HUNTED (a fresh Blank in the city after curfew, waves
// of the Order an hour apart, contact broken scores, caught ends it, a record kept apart from the saves); a street-run
// challenge (straight to the start post, the clock, a medal recorded); saves refused while a mode runs.
const L = require('./lib.js');
L.run('modes: the menu, Hunted, a run challenge, records, no saving', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await p.waitForFunction(() => window.DV && DV.Game && document.querySelector('#mainmenu .mm-item'), null, { timeout: 30000 });
  await ev(() => { localStorage.removeItem('oathbound_modes'); DV.Settings.data.renderScale = 'ultra'; DV.Game.resize(); });
  const menu = await ev(() => [...document.querySelectorAll('#mainmenu .mm-item')].map((e) => e.textContent));
  T.ok(menu.indexOf('Modes') === 1, 'the main menu has Modes, after New Game', menu);
  const panel = await ev(() => { DV.Menus.showModes(); const b = document.querySelector('.panel.side .body'); const r = { hunted: !!b.querySelector('[data-go="hunted"]'), runs: b.querySelectorAll('[data-go^="run:"]').length, ring: b.querySelectorAll('[data-go^="ring:"]').length, raid: !!b.querySelector('[data-go="raid"]') }; DV.Menus.closeSide(); return r; });
  T.ok(panel.hunted && panel.runs >= 3 && panel.ring >= 5 && panel.raid, 'the Modes panel: Hunted, the street runs, the Ring\'s board, the Lantern Raid', panel);

  // ---- Hunted ----
  await L.helpers(p);
  await ev(() => DV.Modes.begin('hunted'));
  await L.until(p, () => DV.Modes.current && DV.Modes.current.phase === 'run', 60000);
  await L.helpers(p);
  const start = await ev(() => ({ zone: DV.World.current.id, t: DV.Clock.str(), blank: !!DV.State.data.aptitude.divergent, hud: !!document.getElementById('modehud'), save: DV.Save.write(1).ok }));
  T.ok(start.zone === 'testing_center' && /^21:4/.test(start.t) && start.blank && start.hud, 'Hunted: a Blank in the city at twenty to ten, the HUD up', start);
  T.ok(start.save === false, 'and nothing is saved while a mode runs');
  const waves = await ev(() => {
    const c = DV.Modes.current, seen = [];
    const fn = (e) => seen.push(e);
    DV.Events.on('modes:wave', fn);
    for (let i = 0; i < 70 * 20 && c.wave < 2; i++) QA.step(0.05);
    const o = DV.Order.active();
    const r = { wave: c.wave, heat: DV.Heat.level, chasing: o.squads.some((sq) => sq.mode === 'chase'), clock: DV.Clock.str(), seen: seen.length, hud: document.getElementById('modehud').textContent };
    DV.Events.off('modes:wave', fn);
    return r;
  });
  T.ok(waves.wave === 2 && waves.heat >= 1 && waves.chasing && waves.seen === 2, 'the waves come: wave 2, the Order on you, a squad running you down', waves);
  T.ok(/^2[23]:/.test(waves.clock) && /wave 2\/8/.test(waves.hud), 'an hour a wave on the clock; the HUD counts it (' + waves.hud + ')', waves);
  const lost = await ev(() => { const c = DV.Modes.current, n0 = c.contacts; DV.Events.emit('heat:changed', { level: 0, lost: true }); return { n: c.contacts - n0, score: DV.Modes.score(c) }; });
  T.ok(lost.n === 1 && lost.score > 0, 'breaking contact scores (score ' + lost.score + ')', lost);
  const caught = await ev(() => new Promise((res) => {
    const c = DV.Modes.current;
    DV.Events.emit('heat:changed', { level: 0, caught: true, fine: 0 });
    setTimeout(() => res({ phase: c.phase, over: !!document.getElementById('moderesults'), text: (document.getElementById('moderesults') || {}).textContent || '', rec: DV.Modes.records().hunted }), 3800);
  }));
  T.ok(caught.phase === 'over' && caught.over && /TAKEN/.test(caught.text) && caught.rec.best > 0, 'caught: the run is over, the score on screen and kept (best ' + caught.rec.best + ')', caught);

  // ---- a street run ----
  const id = await ev(() => DV.ActivityData.RUNS[0].id);
  await ev((id) => { DV.Modes.begin('run', id); }, id);
  await L.until(p, () => DV.Modes.current && DV.Modes.current.phase === 'run' && DV.Activities.run, 60000);
  await L.helpers(p);
  const run = await ev(() => {
    const A = DV.Activities, R = A.run, c = R.c;
    QA.step(3.6); // (the countdown)
    for (let i = 1; i < c.pts.length && A.run; i++) { DV.Player.place(c.pts[i][0], c.pts[i][1], 0); QA.step(0.3); }
    for (let k = 0; k < 40 && DV.Modes.current && DV.Modes.current.phase !== 'over'; k++) QA.step(0.1);
    return { phase: DV.Modes.current && DV.Modes.current.phase, rec: DV.Modes.records().runs, text: (document.getElementById('moderesults') || {}).textContent || '' };
  });
  T.ok(run.phase === 'over' && run.rec[id] && run.rec[id].best < 1e9, 'a street-run challenge: straight to the post, run, the time and medal recorded (' + run.text.slice(0, 60) + ')', run);
  // ---- the Ring ----
  await ev(() => { DV.Modes.begin('ring', 0); });
  await L.until(p, () => DV.Modes.current && DV.Modes.current.phase === 'run' && DV.Activity.current && DV.Activity.current.id === 'fight', 60000);
  await L.b3(p);
  const ring = await ev(() => new Promise((res) => {
    B.wait(() => DV.Activity.current.state === 'fight', 10);
    DV.Activity.current.finishFight('player', 'ko');
    B.wait(() => !DV.Activity.current, 15);
    QA.step(0.5);
    setTimeout(() => res({ phase: DV.Modes.current && DV.Modes.current.phase, rec: DV.Modes.records().ring, text: (document.getElementById('moderesults') || {}).textContent || '' }), 2200);
  }));
  T.ok(ring.phase === 'over' && ring.rec.wins[0] === 1 && /PURSE/.test(ring.text), 'a Ring challenge: the first name on the board, beaten, recorded', ring);
  const back = await ev(() => { DV.Modes.end(null, false); return { current: DV.Modes.current, menu: !!document.querySelector('#mainmenu .mm-item'), save: (DV.State.reset(), true) }; });
  T.ok(back.current === null && back.menu, 'back to the main menu, the mode let go', back);
  T.ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
});
