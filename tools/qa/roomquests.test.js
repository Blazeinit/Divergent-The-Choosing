// Stories indoors (js/data/roomquests.js): five small side quests that happen inside the city's buildings,
// each in rooms js/game/interiors.js keeps for it. Each story's people stand in their rooms (and only while
// those are open), the conversations run from asking to the choice, and each ends the way its choice says.
const L = require('./lib.js');
L.run('stories indoors: five side quests in the city\'s rooms', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);
  await ev(() => { DV.State.setFlag('results_discussed'); DV.State.data.player.scrip = 60; DV.Clock.skipTo(11 * 60); QA.step(0.5); });

  // ---- the rooms: one for each story, in its sector, the same every time ----
  const rooms = await ev(() => {
    const I = DV.Interiors, out = {};
    for (const k of ['spare_flat', 'housing', 'library', 'felix_office', 'cora_cafe', 'pim_flat', 'joss_bar', 'rhee_depot', 'agate_hall', 'benny_store']) {
      const it = I.questRoom(k), d = it && DV.CityMap.district(it.door[0], it.door[1]).d;
      out[k] = it ? { kind: it.kind, look: d && (d.look || d.id), name: it.kind === 'lobby' ? I.lobbyName(it) : it.name } : null;
    }
    return out;
  });
  T.ok(Object.values(rooms).every(Boolean), 'every story has its room', rooms);
  T.ok(rooms.spare_flat.name === 'Maud Harlan\'s flat' && rooms.pim_flat.name === 'Pim Ashdown\'s flat', 'the homes go by the names of the people in them', rooms);
  T.ok(rooms.spare_flat.look === 'abnegation' && rooms.housing.name === 'Office of Housing Allocation' && rooms.felix_office.look === 'erudite' && rooms.cora_cafe.look === 'candor' && rooms.joss_bar.look === 'dauntless' && rooms.agate_hall.look === 'factionless', 'each in its own sector (the Housing Office named as such)', rooms);

  // the people stand inside their rooms; and only while those are open
  const present = await ev(() => {
    const I = DV.Interiors, z = DV.World.current, go = (id, key) => { const it = I.questRoom(key); DV.Player.place(it.door[0] + it.F[0] * 2, it.door[1] + it.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4); const n = DV.NPCs.get(id); return !!(n && n.present && z.roomAt(n.x, n.z) === it.roomDef); };
    const out = { maud: go('maud_harlan', 'spare_flat'), imogen: go('imogen_fairweather', 'library'), felix: go('felix_office' && 'felix_orme', 'felix_office'), benny: go('benny_lark', 'benny_store'), joss11: go('joss_tindall', 'joss_bar') };
    return out;
  });
  T.ok(present.maud && present.imogen && present.felix && present.benny, 'at eleven in the morning: Maud at home, the librarian at her desk, Felix at his office, Benny in his shop, each inside their room', present);
  T.ok(!present.joss11, 'and Joss not at the bar: it doesn\'t open until four', present);

  // ---- The Spare Bed ----
  const spare = await ev(() => {
    const out = [];
    out.push(QA.talk('maud_harlan'), QA.pick('asleep'), QA.pick('anyone know'), QA.pick('take it for you'));
    QA.end();
    out.push(DV.Inventory.has('housing_letter'), DV.Quests.isActive('rq_spare'));
    out.push(QA.talk('abel_strand'), QA.pick('please just file'));
    QA.end();
    out.push(!DV.Inventory.has('housing_letter'), !!DV.State.flag('rq_spare_pile'));
    out.push(QA.talk('maud_harlan'), QA.pick('filed'));
    QA.end();
    out.push(DV.Quests.isDone('rq_spare'), DV.State.data.quests.rq_spare.outcome);
    return out;
  });
  T.ok(spare[4] === true && spare[5] === true && spare[8] && spare[9] && spare[12] === true && spare[13] === 'filed', 'The Spare Bed: Maud\'s letter taken to the Housing Office, filed, and back to Maud', spare);

  // ---- Overdue ----
  const over = await ev(() => {
    const out = [];
    out.push(QA.talk('imogen_fairweather'), QA.pick('who took'), QA.pick('find him'));
    QA.end();
    out.push(QA.talk('felix_orme'), QA.pick('give it back'));
    QA.end();
    out.push(DV.Inventory.has('turbine_drawings'));
    out.push(QA.talk('imogen_fairweather'), QA.pick('gave it back'));
    QA.end();
    out.push(DV.Quests.isDone('rq_overdue'), DV.State.data.quests.rq_overdue.outcome, DV.Inventory.has('turbine_drawings'));
    return out;
  });
  T.ok(over[5] === true && over[8] === true && over[9] === 'returned' && over[10] === false, 'Overdue: Felix found at his drawing office, the folio taken back to the library', over);

  // ---- Two Versions (the witness who won't be named) ----
  const vers = await ev(() => {
    const out = [];
    const I = DV.Interiors, it = I.questRoom('cora_cafe'); DV.Player.place(it.door[0] + it.F[0] * 2, it.door[1] + it.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('cora_bright'), QA.pick('window'), QA.pick('anyone else'), QA.pick('ask him'));
    QA.end();
    const pf = I.questRoom('pim_flat'); DV.Player.place(pf.door[0] + pf.F[0] * 2, pf.door[1] + pf.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('pim_ashdown'), QA.pick('name stays out'));
    QA.end();
    DV.Player.place(it.door[0] + it.F[0] * 2, it.door[1] + it.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('cora_bright'), QA.pick('kept out'));
    QA.end();
    out.push(DV.Quests.isDone('rq_versions'), DV.State.data.quests.rq_versions.outcome);
    return out;
  });
  T.ok(vers[8] === true && vers[9] === 'anon', 'Two Versions: Pim saw a drone; Cora takes the complaint to the Register under her own name', vers);

  // ---- The Last Round: the depot by day, the bar after four ----
  const round = await ev(() => {
    const out = [], I = DV.Interiors;
    DV.Clock.skipTo(17 * 60); QA.step(0.5);
    const b = I.questRoom('joss_bar'); DV.Player.place(b.door[0] + b.F[0] * 2, b.door[1] + b.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('joss_tindall'), QA.pick('Long Night'), QA.pick('get it back'));
    QA.end();
    // (the depot's shut after six: no quartermaster)
    DV.Clock.skipTo(19 * 60); QA.step(0.5);
    const d = I.questRoom('rhee_depot'); DV.Player.place(d.door[0] + d.F[0] * 2, d.door[1] + d.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(!!DV.NPCs.get('rhee_quartermaster').present);
    DV.Clock.skipTo(10 * 60); QA.step(0.5); for (let i = 0; i < 3; i++) QA.step(0.4);
    const w0 = DV.Wallet.get();
    out.push(QA.talk('rhee_quartermaster'), QA.pick('Pay 15'));
    QA.end();
    out.push(w0 - DV.Wallet.get(), DV.Inventory.has('long_night_torch'));
    DV.Clock.skipTo(17 * 60); QA.step(0.5);
    DV.Player.place(b.door[0] + b.F[0] * 2, b.door[1] + b.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('joss_tindall'));
    QA.end();
    out.push(DV.Quests.isDone('rq_round'), DV.Inventory.has('long_night_torch'));
    return out;
  });
  T.ok(round[3] === false, 'The Last Round: after six the depot\'s shut, and nobody\'s there to ask', round);
  T.ok(round[6] === 15 && round[7] === true && round[9] === true && round[10] === false, 'the torch bought back from the quartermaster by day, and taken to Joss at the bar after four', round);

  // ---- The Stair: talked round, the sack carried ----
  const stair = await ev(() => {
    const out = [], I = DV.Interiors;
    DV.Clock.skipTo(14 * 60); QA.step(0.5);
    const a = I.questRoom('agate_hall'); DV.Player.place(a.door[0] + a.F[0] * 2, a.door[1] + a.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('agate_vey'), QA.pick('How many'), QA.pick('talk to him'));
    QA.end();
    const s = I.questRoom('benny_store'); DV.Player.place(s.door[0] + s.F[0] * 2, s.door[1] + s.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('benny_lark'), QA.pick('sell it to me'), QA.pick('Pay 8'));
    QA.end();
    out.push(DV.Inventory.has('stair_sack'), !!DV.State.flag('rq_stair_bought'));
    DV.Player.place(a.door[0] + a.F[0] * 2, a.door[1] + a.F[1] * 2, 0); for (let i = 0; i < 3; i++) QA.step(0.4);
    out.push(QA.talk('agate_vey'));
    QA.end();
    out.push(DV.Quests.isDone('rq_stair'), DV.Inventory.has('stair_sack'));
    return out;
  });
  T.ok(stair[6] === true && stair[7] === true && stair[9] === true && stair[10] === false, 'The Stair: the grocer\'s unsold bought, carried to Agate\'s stair in the ruins', stair);

  T.noErrors(errs);
});
