// The paint league (js/zones/ctf.js): the board in the Hollow offers a game on the pier in the evenings once
// novitiate is behind you (Act II), not before, not after hours, not once the sweeps begin (Act III); a
// league game starts at the play (no train ride, the clock left alone), with the league's own members and
// captain; a win goes on your record and pays, and you're back down in the Hollow after.
const L = require('./lib.js');
L.run('the paint league: evenings on the pier after novitiate', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.Dev.jump('dauntless', 3); });
  await L.until(p, () => DV.World.current && DV.World.current.id === 'd_compound' && DV.Game.state === 'playing', 30000);
  const gate = await ev(() => {
    const C = DV.Campaign, st = C.st(), out = {};
    DV.State.data.player.faction = 'dauntless';
    st.started = false; DV.Clock.skipTo(20 * 60); out.before = DV.CTF.canLeague();
    st.started = true; out.evening = DV.CTF.canLeague();
    DV.Clock.skipTo(14 * 60); out.afternoon = DV.CTF.canLeague();
    DV.Clock.skipTo(20 * 60); DV.State.setFlag('acts_act3'); out.act3 = DV.CTF.canLeague();
    DV.State.setFlag('acts_act3', false); out.again = DV.CTF.canLeague();
    out.board = !!DV.World.current.interactables.find((i) => i.id === 'league_board');
    return out;
  });
  T.ok(gate.board && gate.evening && gate.again && !gate.before && !gate.afternoon && !gate.act3, 'the board in the Hollow: a game in the evenings once novitiate\'s behind you — not before, not in the afternoon, not once the sweeps begin');
  // a game
  const day0 = await ev(() => { const d = DV.Clock.day(); DV.Dialogue.startScene('ctf_league', { speaker: 'The Paint League', faction: 'dauntless' }); QA.pick('Put my name down'); return d; });
  await L.until(p, () => DV.Chapter.active && DV.World.current.id === 'ctf_pier' && DV.Game.state === 'playing', 30000);
  const game = await ev(() => { const Ch = DV.Chapter; QA.step(1); return { league: !!DV.CTF.lg, day: DV.Clock.day(), captain: Ch.mark && Ch.mark.name, players: Ch.players.length, train: !!(Ch.train && Ch.train.visible) }; });
  T.ok(game.league && game.day === day0 && game.players >= 6 && !game.train && /Captain/.test(game.captain || ''), 'a league game: straight to the play (no train ride), the same day, the league\'s squads and its captain (' + game.captain + ')');
  const w0 = await ev(() => DV.Wallet.get());
  await ev(() => { DV.Chapter.script.win(DV.Chapter, 'you'); });
  await L.until(p, () => !!document.getElementById('banner'), 60000, 0.5);
  await p.waitForTimeout(1800); // (the banner takes no click for its first second and a half)
  await ev(() => { const b = document.getElementById('banner'); if (b) b.click(); });
  await L.until(p, () => DV.World.current && DV.World.current.id === 'd_compound' && DV.Game.state === 'playing', 30000).catch(() => {});
  const after = await ev(() => ({ zone: DV.World.current.id, rec: DV.CTF.league(), lg: DV.CTF.lg, scrip: DV.Wallet.get() }));
  T.ok(after.rec.played === 1 && after.rec.won === 1 && after.rec.flags === 1 && after.scrip - w0 >= 30, 'won: on your record (' + after.rec.won + '–' + after.rec.lost + '), and paid (' + (after.scrip - w0) + ' scrip)');
  T.ok(after.zone === 'd_compound' && !after.lg, 'and back down in the Hollow after', { zone: after.zone, lg: !!after.lg });
  T.noErrors(errs);
});
