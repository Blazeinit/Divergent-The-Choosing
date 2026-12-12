// The numbers: where experience comes from and how far it carries you, and how fights go at each level.
// Prints the tables (XP economy; the level table; the ring ladder against a player at each level) and
// fails when a row leaves its target. Uses the game's own Fighter and MOVES (js/game/combat.js) and its
// own quest and XP tables (js/data/rpg.js), so the check can't drift from what's played.
const L = require('./lib.js');
L.run('balance: experience and fights', async (p, T, errs) => {
  const ev = (fn, a) => p.evaluate(fn, a);
  await L.quickStart(p);
  await L.b3(p);

  // ---------------- where experience comes from ----------------
  const econ = await ev(() => {
    const R = DV.RPG, src = R.xpSources;
    const q = { main: 0, side: 0, nMain: 0, nSide: 0 };
    for (const id of DV.QuestDB.order) {
      const d = DV.QuestDB.get(id); const xp = (d.rewards && d.rewards.xp) || 0;
      if (/^(duty_|errand$)/.test(id)) continue; // (repeatable: counted below)
      if (d.type === 'main') { q.main += xp; q.nMain++; } else { q.side += xp; q.nSide++; }
    }
    // the places: every named room in every zone that pays for its discovery, and the city's own rooms
    let rooms = 0;
    for (const zid in DV.Zones.defs || {}) { const zd = DV.Zones.defs[zid]; if (zd.noDiscover) continue; for (const r of zd.rooms || []) if (!/corr|pass|plaza|lobby|hall|street/.test(r.id)) rooms++; }
    // (the city's rooms pay only for the first of each kind, the library and the rooms the stories use)
    const I = DV.Interiors, kinds = new Set(I.list.map((x) => x.kind)), extra = I.list.filter((x) => x.kind === 'library' || x.quest).length;
    const city = kinds.size + extra;
    const sectors = (DV.CityMap.districts || []).length;
    const docs = Object.values(DV.Items.defs).filter((d) => d.use && d.use.type === 'read').length;
    const codex = (DV.CodexData.entries || []).length;
    const once = { quests: q.main + q.side, rooms: rooms * src.discovery.xp, cityRooms: city * src.discovery.xp, sectors: sectors * src.sector.xp, reading: docs * src.read.xp, codex: codex * src.codex.xp };
    const total = Object.values(once).reduce((a, b) => a + b, 0);
    return { q, rooms, city, sectors, docs, codex, once, total, cap: R.levelXP[R.MAX_LEVEL], levelXP: R.levelXP, max: R.MAX_LEVEL };
  });
  console.log('\n  XP on offer once (no repeatables):');
  for (const k in econ.once) console.log('    ' + k.padEnd(10) + String(econ.once[k]).padStart(7));
  console.log('    ' + 'total'.padEnd(10) + String(econ.total).padStart(7) + '   (level ' + econ.max + ' at ' + econ.cap + ')');
  console.log('    quests: ' + econ.q.nMain + ' main = ' + econ.q.main + ' XP, ' + econ.q.nSide + ' side = ' + econ.q.side + ' XP');
  // exploring alone shouldn't carry you most of the way to the cap: it's a garnish on the quests
  T.ok(econ.once.cityRooms <= econ.cap * 0.1, 'walking into the city\'s rooms pays at most a tenth of the way to level ' + econ.max + ' (' + econ.once.cityRooms + ' XP of ' + econ.cap + ')', econ.once);

  // ---------------- pacing: the story played through ----------------
  // Main quests in story order, the side quests spread evenly through it (four in five of them done), the House
  // storylines' steps likewise, and what turns up along the way (places, reading, the Codex, trials, checks,
  // fights: modelled as an even allowance a quest). Targets: the opening days keep their old pace (level 4 by
  // the end of the first stage, as before), and the end of the story with most side quests lands at 17-19, the
  // repeatable work (duties, errands, the ring) topping up the rest of the way to 20.
  const pace = await ev(() => {
    const R = DV.RPG, lt = R.levelXP, lvlOf = (xp) => { let l = 1; while (l < R.MAX_LEVEL && xp >= lt[l + 1]) l++; return l; };
    const qs = DV.QuestDB.order.map((id) => DV.QuestDB.get(id)).filter((d) => d.rewards && d.rewards.xp && !/^(duty_|errand$)/.test(d.id));
    const main = qs.filter((d) => d.type === 'main'), side = qs.filter((d) => d.type !== 'main').filter((d, i) => i % 5 !== 4);
    const chainXP = 550, alongTheWay = 3000; // (the storylines' ten steps; and everything else you pick up on the way)
    const run = (scaled) => {
      let xp = 0, s = 0, rows = [], per = alongTheWay / main.length;
      main.forEach((m, i) => {
        // the side quests and storyline steps that fall before this main quest
        const sTo = Math.round(((i + 1) / main.length) * side.length);
        for (; s < sTo; s++) { const L = lvlOf(xp); xp += Math.round(side[s].rewards.xp * (scaled ? R.questXPMul(L) : 1)); }
        const L = lvlOf(xp);
        xp += Math.round(m.rewards.xp * (scaled ? R.questXPMul(L) : 1)) + per + Math.round((chainXP / main.length) * (scaled ? R.questXPMul(L) : 1));
        rows.push([m.id, lvlOf(xp), Math.round(xp)]);
      });
      return rows;
    };
    return { before: run(false), after: run(true) };
  });
  console.log('\n  the story played through (level after each main quest): before / now');
  pace.after.forEach((r, i) => console.log('    ' + r[0].padEnd(16) + String(pace.before[i][1]).padStart(3) + ' / ' + String(r[1]).padStart(2) + '   (' + r[2] + ' XP)'));
  const stage1 = pace.after.findIndex((r) => r[0] === 'stage_one');
  T.ok(stage1 >= 0 && pace.after[stage1][1] === pace.before[stage1][1], 'the opening keeps its pace: level ' + pace.after[stage1][1] + ' at the end of the first stage, as before', pace.after.slice(0, stage1 + 1));
  const end = pace.after[pace.after.length - 1][1];
  T.ok(end >= 17 && end <= 19, 'the end of the story with most side quests lands at level ' + end + ' (17-19: the repeatable work tops up the rest to 20)', pace.after.slice(-3));

  // what a finished quest actually pays is what the journal said it would; the House duties pay what they say
  const paid = await ev(() => {
    const p = DV.State.data.player; p.level = 10; p.xp = DV.RPG.levelXP[10];
    const def = DV.QuestDB.get('rq_overdue'), says = DV.RPG.storyXP(def.rewards.xp, def);
    DV.Quests.start('rq_overdue'); const x0 = p.xp; DV.Quests.complete('rq_overdue'); const got = p.xp - x0;
    const duty = DV.QuestDB.get('duty_candor'), dsays = DV.RPG.storyXP(duty.rewards.xp, duty);
    return { base: def.rewards.xp, says, got, duty: duty.rewards.xp, dsays };
  });
  T.ok(paid.got === paid.says && paid.says > paid.base && paid.dsays === paid.duty, 'a quest finished at level 10 pays what the journal says (' + paid.base + ' → ' + paid.got + ' XP); a House duty pays what it says (' + paid.duty + ')', paid);

  // ---------------- the level table ----------------
  const lt = econ.levelXP;
  console.log('\n  level   to next   total');
  let mono = true;
  for (let l = 1; l < econ.max; l++) { const step = lt[l + 1] - lt[l]; if (l > 1 && step < lt[l] - lt[l - 1]) mono = false; console.log('    ' + String(l).padStart(2) + '   ' + String(step).padStart(7) + '   ' + String(lt[l + 1]).padStart(6)); }
  T.ok(mono, 'each level takes at least as much as the one before');

  // ---------------- the ring: the ladder against a player at each level ----------------
  const ring = await ev(() => {
    const C = DV.Combat, M = C.MOVES, F = C.Fighter;
    // a fighting build: 12 points at creation (STR 6, AGI 5, RES 4 of the 3s), a point a level into STR, RES,
    // AGI in turn up to 10; Melee from the attributes plus about two points of practice a level
    const build = (lvl) => {
      const a = { strength: 6, agility: 5, resolve: 4, perception: 4 };
      const order = ['strength', 'resolve', 'agility'];
      for (let i = 0, k = 0; i < lvl - 1; k++) { const at = order[k % 3]; if (a[at] < 10) { a[at]++; i++; } if (k > 60) break; }
      a.melee = Math.min(100, Math.round(5 + a.strength * 6) + (lvl - 1) * 2);
      return a;
    };
    // average clean hit: the four moves equally (what a fight actually throws is near that)
    const avg = (att, def) => { const ms = [M.jab, M.cross, M.hook, M.kick]; return ms.reduce((s, m) => s + m.dmg * att.dmgMul * def.armor, 0) / ms.length; };
    const ladder = DV.PastimeData ? DV.PastimeData.BOUTS.ladder : (DV.Pastimes && DV.Pastimes.data ? DV.Pastimes.data().BOUTS.ladder : []);
    const rows = [];
    for (const lvl of [1, 3, 5, 8, 12, 16, 20]) {
      const me = new F({ isPlayer: false, stats: build(lvl), x: 0, z: 0 });
      const row = { lvl, hp: me.hpMax, st: build(lvl), vs: [] };
      for (const n of ladder) {
        const op = new F({ stats: n.stats, x: 0, z: 0 });
        row.vs.push({ id: n.id, hitsToKO: Math.ceil(op.hpMax / avg(me, op)), survive: Math.ceil(me.hpMax / avg(op, me)) });
      }
      rows.push(row);
    }
    return { rows, ladder: ladder.map((n) => n.id) };
  });
  console.log('\n  the ring: clean hits for you to KO them / for them to KO you');
  console.log('    lvl   hp   ' + ring.ladder.map((id) => id.padStart(9)).join(''));
  for (const r of ring.rows) console.log('    ' + String(r.lvl).padStart(3) + '  ' + String(r.hp).padStart(3) + '   ' + r.vs.map((v) => (v.hitsToKO + '/' + v.survive).padStart(9)).join(''));
  // targets for a brawl (not an RPG hit-trade: a bout runs on footwork and reads): a fight is 8-25 clean hits
  // either way, and at level 1 nobody on the board is so far ahead it can't be won
  const all = ring.rows.flatMap((r) => r.vs.map((v) => Object.assign({ lvl: r.lvl }, v)));
  const out = all.filter((v) => v.hitsToKO < 6 || v.hitsToKO > 30 || v.survive < 6 || v.survive > 30);
  T.ok(out.length === 0, 'every bout is 6 to 30 clean hits either way, at any level', out);
  const first = ring.rows[0].vs[0];
  T.ok(first.hitsToKO <= first.survive * 1.3, 'at level 1 the first name on the board (' + ring.ladder[0] + ') is a fair fight', first);
  const top = ring.rows[ring.rows.length - 1].vs[ring.ladder.length - 1];
  T.ok(top.hitsToKO <= top.survive, 'at level 20 even the last name on the board is beatable', top);

  // ---------------- buffs come off exactly ----------------
  const buffs = await ev(() => {
    const S = DV.Stats, before = {}; for (const a of DV.RPG.attributes) before[a.id] = S.attr(a.id);
    S.addBuff('qa1', 'perception', 1, 30, 'QA'); S.addBuff('qa2', 'perception', 2, 60, 'QA'); S.addBuff('qa1', 'perception', 1, 30, 'QA'); // (the same buff twice: once)
    const during = S.attr('perception');
    DV.Clock.advance(31); const half = S.attr('perception');
    DV.Clock.advance(31); const after = {}; for (const a of DV.RPG.attributes) after[a.id] = S.attr(a.id);
    return { before, during, half, after, base: S.baseAttr('perception') };
  });
  T.ok(buffs.during === buffs.before.perception + 3 && buffs.half === buffs.before.perception + 2 && JSON.stringify(buffs.after) === JSON.stringify(buffs.before), 'buffs stack by source (the same one twice counts once), and come off exactly when they run out', buffs);
  T.noErrors(errs);
});
