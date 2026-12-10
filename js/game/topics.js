/* ==========================================================================
   DIVERGENT — talking to the city, by topics
   Walk up to anyone in the street and press E: they stop, and you talk the
   way you would in Morrowind — a greeting that depends on what they think of
   you, then topics (the news, rumours, the council, the Erudite reports, the
   factionless, the Fence, the Order, their faction, their work, directions;
   'Divergent' once you've heard the word; a secret if they like you enough),
   and Persuade: admire (Charisma), intimidate (Strength), bribe (scrip).
   Each faction says it its own way (js/data/topics.js).

   Their disposition is what their faction thinks of you plus what they do
   (DV.Lives keeps each person's memory of you): under 20 they won't talk;
   at 70 they'll tell you a secret — and mark it on your map.

     DV.Topics.talk(lives, agent, greeting)   from DV.Lives.talk
     DV.Topics.disposition(p)                  0..100
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const pick = (l, seed) => l[Math.abs(seed) % l.length];
  const FIX = { commons: [40, 115] };

  const Topics = {
    disposition(p, M) {
      const rep = DV.Reputation.get(p.f) || 0;
      const own = DV.State.data.player.faction === p.f ? 8 : 0;
      return Math.round(U.clamp(42 + (M ? M.rel : 0) + rep / 3 + own, 0, 100));
    },
    // fill in a line's blanks
    fill(s, p) {
      const pl = DV.State.data.player;
      return s.replace(/\{report\}/g, DV.News ? DV.News.headline('report') : '')
        .replace(/\{daily\}/g, DV.News ? DV.News.headline('daily') : '')
        .replace(/\{me\}/g, p.first).replace(/\{you\}/g, pl.name || 'you')
        .replace(/\{yourf\}/g, pl.faction ? DV.Factions.name(pl.faction) : 'no faction')
        .replace(/\{street\}/g, (DV.Lives.active() && DV.Lives.active().streetName) ? DV.Lives.active().streetName(DV.Player.x, DV.Player.z) : 'here');
    },
    line(topic, p, n) {
      DV.Events.emit('topics:asked', { topic, f: p.f, id: p.id });
      const D = DV.TopicData.T[topic];
      if (!D) return '';
      let l = D[p.f] || D.all;
      if (!l || !l.length) return '';
      return this.fill(pick(l, p.seed + (n || 0)), p);
    },
    knowsDivergent() {
      const d = DV.State.data, a = d.aptitude;
      return !!(a && (a.divergent || a.result === 'inconclusive')) || DV.State.flag('heard_divergent');
    },
    // rumours: what everyone's saying, what's going round now, and what their own people whisper
    rumour(p, n) {
      DV.Events.emit('topics:asked', { topic: 'rumours', f: p.f, id: p.id });
      const R = DV.TopicData.T.rumours, day = DV.State.data.world.day;
      const pool = R.all.concat(day >= 7 ? R.late : R.early, R[p.f] || []);
      return this.fill(pool[Math.abs(p.seed * 7 + n * 13 + day * 5) % pool.length], p);
    },
    where(id) {
      const CM = DV.CityMap;
      if (FIX[id]) return FIX[id];
      const l = CM.landmark(id);
      if (l) return [l.x, l.z];
      const d = CM.districts.find((q) => q.id === id);
      return d ? d.c : null;
    },
    // "north-east, about 600 metres"
    bearing(x, z) {
      const P = DV.Player, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
      // (the map's north is -z)
      const a = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
      const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
      const dir = dirs[Math.round(a / 45) % 8];
      const far = d < 60 ? 'just over there, ' + dir : d < 400 ? dir + ', about ' + Math.round(d / 50) * 50 + ' metres' : dir + ', a good ' + (d / 1000).toFixed(1) + ' km — the Circle Line\'s quicker';
      return far;
    },

    talk(lives, a, greeting) {
      const p = a.p, M = lives.mem(p), self = this;
      const conv = { n: 0, persuaded: {}, bribed: false };
      const disp = () => this.disposition(p, M);
      const fname = DV.Factions.name(p.f);
      a.listen = 1e9; a.hurry = 0;
      const job = () => (lives.jobLine ? lives.jobLine(p, conv.n++) : null) || 'Work? It keeps me busy. It keeps the city running, mostly.';
      const reply = (text, mood) => ({ text: () => text, choices: () => back(), mood });
      const back = () => [{ text: 'Ask about something else.', to: 'start' }, { text: 'Goodbye.', end: true }];
      const nodes = {
        start: {
          speaker: p.name, faction: p.f,
          text: () => {
            const d = disp();
            if (d < 20) return this.fill(pick(DV.TopicData.MOOD.cold, p.seed + conv.n), p);
            const g = conv.n++ === 0 && greeting ? greeting : this.fill(pick(d >= 60 ? DV.TopicData.MOOD.warm : DV.TopicData.MOOD.cool, p.seed + conv.n), p);
            return g;
          },
          choices: () => {
            const d = disp(), out = [];
            if (d >= 20) {
              const T = DV.TopicData.T;
              const topics = ['news', 'rumours', 'council', 'reports', 'factionless', 'fence', 'order', 'faction', 'work', 'directions'];
              for (const t of topics) out.push({ text: typeof T[t].label === 'function' ? T[t].label(p.f) : T[t].label, to: 't_' + t });
              if (this.knowsDivergent()) out.push({ text: 'Divergent', to: 't_divergent', tag: 'danger' });
              if (DV.Epilogue && DV.Epilogue.ending()) out.push({ text: 'The vote', to: 't_after' });
              if (d >= 70 && (DV.TopicData.T.secret[p.f] || []).length) out.push({ text: 'A little secret', to: 't_secret' });
            }
            out.push({ text: 'Persuade…', to: 'persuade' });
            out.push({ text: 'Goodbye.', end: true });
            return out;
          },
        },
        t_news: { speaker: p.name, faction: p.f, text: () => this.line('news', p, conv.n++), choices: back },
        t_rumours: { speaker: p.name, faction: p.f, text: () => { DV.Stats.practice('observation', 0.15); return this.rumour(p, conv.n++); }, choices: () => [{ text: 'Anything else?', to: 't_rumours' }].concat(back()) },
        t_council: { speaker: p.name, faction: p.f, text: () => this.line('council', p, conv.n++), choices: back },
        t_reports: { speaker: p.name, faction: p.f, text: () => this.line('reports', p, conv.n++), choices: back },
        t_factionless: { speaker: p.name, faction: p.f, text: () => this.line('factionless', p, conv.n++), choices: back },
        t_fence: { speaker: p.name, faction: p.f, text: () => this.line('fence', p, conv.n++), choices: back },
        t_order: { speaker: p.name, faction: p.f, text: () => this.line('order', p, conv.n++), choices: back },
        t_faction: { speaker: p.name, faction: p.f, text: () => { DV.Stats.practice('empathy', 0.2); return this.line('faction', p, conv.n++); }, choices: back },
        t_work: { speaker: p.name, faction: p.f, text: () => job(), choices: back },
        t_after: { speaker: p.name, faction: p.f, text: () => DV.Epilogue.line(p.f), choices: back },
        t_divergent: {
          speaker: p.name, faction: p.f,
          onEnter: () => {
            // asking out loud is noticed: the Office of Public Order hears what the street hears (js/game/order.js);
            // an Erudite notes it down, a Dauntless mentions it to somebody, an Abnegation only tells you to hush
            const n = p.f === 'erudite' ? 8 : p.f === 'dauntless' ? 5 : p.f === 'candor' ? 3 : p.f === 'factionless' ? 0 : 2;
            const O = DV.Order && DV.Order.current;
            if (n) { if (O) O.addNotice(n, p.f === 'erudite' ? p.first + ' wrote something down.' : null); else { const w = DV.State.data.world; w.order = w.order || { notice: 0, stops: 0, scans: 0, detained: 0, cleared: 0 }; w.order.notice = U.clamp(w.order.notice + n, 0, 100); } }
            if (p.f === 'factionless') DV.State.setFlag('heard_odd_ones');
          },
          text: () => this.line('divergent', p, conv.n++),
          choices: back,
        },
        t_secret: {
          speaker: p.name, faction: p.f,
          text: () => {
            const l = DV.TopicData.T.secret[p.f], s = pick(l, p.seed + conv.n++);
            const at = this.where(s[1]);
            const key = 'secret_' + p.f + '_' + l.indexOf(s);
            if (!DV.State.flag(key)) {
              DV.State.setFlag(key);
              DV.Stats.addXP(10);
              if (at && DV.Waypoint) { DV.Waypoint.set(at[0], at[1]); DV.UI.notify('Marked on your map.', 'quest'); }
            }
            return '[' + p.first + ' lowers their voice.] ' + this.fill(s[0], p);
          },
          choices: back,
        },
        t_directions: {
          speaker: p.name, faction: p.f,
          text: () => 'Where are you trying to get to?',
          choices: () => {
            const CM = DV.CityMap, out = [];
            const want = ['testing_center', 'hub', 'merciless_mart', 'erudite_hq', 'abnegation_hall', 'dauntless_compound', 'ferris', 'hancock', 'fence_gate', 'order_station'];
            for (const id of want) {
              const l = CM.landmark(id);
              if (!l) continue;
              out.push({ text: l.name, to: 'dir', effect: () => { conv.dir = l; } });
            }
            out.push({ text: 'Never mind.', to: 'start' });
            return out;
          },
        },
        dir: {
          speaker: p.name, faction: p.f,
          text: () => {
            const l = conv.dir;
            if (!l) return 'I\'m not sure.';
            if (DV.Waypoint) DV.Waypoint.set(l.x, l.z);
            DV.Stats.practice('empathy', 0.05);
            return l.name + '? ' + self.bearing(l.x, l.z).replace(/^./, (c) => c.toUpperCase()) + '. [You mark it on your map.]';
          },
          choices: () => [{ text: 'Somewhere else?', to: 't_directions' }].concat(back()),
        },
        persuade: {
          speaker: p.name, faction: p.f,
          text: () => '[' + p.first + ' waits. ' + (disp() >= 60 ? 'They seem to like you.' : disp() >= 35 ? 'They don\'t know what to make of you.' : 'They don\'t like you much.') + ']',
          choices: () => {
            const P = DV.TopicData.PERSUADE[p.f] || DV.TopicData.PERSUADE.candor;
            const out = [];
            if (!conv.persuaded.admire) out.push({ text: 'Admire them.', check: { attr: 'charisma', dc: P.admire, roll: true }, effect: () => { conv.persuaded.admire = true; }, to: 'admire_ok', fail: 'admire_no' });
            if (!conv.persuaded.intimidate) out.push({ text: 'Intimidate them.', check: { attr: 'strength', dc: P.intimidate, roll: true }, effect: () => { conv.persuaded.intimidate = true; }, to: 'scare_ok', fail: 'scare_no' });
            if (!conv.bribed) {
              if (P.bribe > 0) out.push({ text: 'Bribe them. [' + P.bribe + ' scrip]', req: () => DV.Wallet && DV.Wallet.can(P.bribe), to: 'bribe', effect: () => { conv.bribed = true; DV.Wallet.spend(P.bribe, 'a bribe'); } });
              else out.push({ text: 'Offer them scrip.', to: 'bribe_abn', effect: () => { conv.bribed = true; } });
            }
            out.push({ text: 'Back.', to: 'start' });
            return out;
          },
        },
        admire_ok: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel + 10, -100, 100); DV.Stats.practice('persuasion', 0.6); }, text: () => pick({ abnegation: ['Oh — that\'s kind. You shouldn\'t, really. [But they smile.]'], erudite: ['A perceptive observation. Thank you.'], candor: ['Flattery. Accurate flattery, though. I\'ll allow it.'], amity: ['Aw! Come here. [A hug you didn\'t see coming.]'], dauntless: ['[A grin.] Yeah, well. You\'re not bad yourself.'], factionless: ['[A surprised look.] Nobody says things like that down here.'] }[p.f] || ['Thank you.'], p.seed), choices: () => [{ text: 'Go on.', to: 'start' }] },
        admire_no: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel - 3, -100, 100); }, text: () => '[' + p.first + ' looks at you as if you\'ve said something in another language.]', choices: () => [{ text: 'Go on.', to: 'start' }] },
        scare_ok: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel + 6, -100, 100); DV.Reputation.add(p.f, -1, true); DV.Stats.practice('intimidation', 0.6); }, text: () => '[' + p.first + ' takes a step back.] All right. All right. What do you want to know?', choices: () => [{ text: 'That\'s better.', to: 'start' }] },
        scare_no: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel - 12, -100, 100); DV.Reputation.add(p.f, -1, true); }, text: () => p.f === 'dauntless' ? '[A laugh in your face.] Is that it? That\'s your scary voice?' : '[' + p.first + '\'s face closes like a door.] I think we\'re done.', choices: () => [{ text: '…', to: 'start' }] },
        bribe: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel + 12, -100, 100); }, text: () => p.f === 'candor' ? '[They pocket it.] I\'ll tell you the truth either way, you know. But thanks.' : '[The scrip disappears.] Well. That\'s very generous.', choices: () => [{ text: 'Go on.', to: 'start' }] },
        bribe_abn: { speaker: p.name, faction: p.f, onEnter: () => { M.rel = U.clamp(M.rel + 4, -100, 100); }, text: () => '[A gentle shake of the head.] Give it to the kitchens instead. They\'ll put it to better use than I would. [But they look at you more kindly.]', choices: () => [{ text: 'Go on.', to: 'start' }] },
      };
      DV.DialogueDB.add('street_talk', { nodes });
      DV.Dialogue.startScene('street_talk', {
        speaker: p.name, faction: p.f,
        onEnd: () => { a.listen = 2.5; M.met++; },
      });
      // face each other, and the camera over your shoulder onto them, as with anyone else you talk to
      const P = DV.Player, G = DV.Game;
      if (P.state !== 'sitting') { P.rot = U.yawTo(P.x, P.z, a.x, a.z); P.syncModel(); }
      a.rot = U.yawTo(a.x, a.z, P.x, P.z);
      if (G && G.rig && G.rig.setDialogue) G.rig.setDialogue(new THREE.Vector3(P.x, 0, P.z), new THREE.Vector3(a.x, 0, a.z), a.p.age > 60 ? 1.55 : 1.6, P.state === 'sitting');
    },
  };
  DV.Topics = Topics;
})();
