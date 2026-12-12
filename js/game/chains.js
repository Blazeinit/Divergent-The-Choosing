/* ==========================================================================
   OATHBOUND — House storylines (js/data/chains.js): a three-part story for
   each House, out in the city once it's yours (after results day). Each
   part is a person somewhere (on the nearest pavement to their place, in their
   hours), and what you say to them: choices that cost or pay, move your name
   with the Houses, and change how the last part goes. In the journal as a
   side quest each; on the map, whoever you're looking for next.
     DV.Chains.attach(zone)    the city, before DV.CityQuests.attach
     DV.Chains.st(id)          { step, done }
   Saved in DV.State.data.world.chains (and flags, DV.State.flag).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const D = () => DV.ChainData.CHAINS;
  const F = (n) => !!DV.State.flag(n);

  const C = {
    st(id) {
      const w = DV.State.data.world || (DV.State.data.world = {});
      const c = w.chains || (w.chains = {});
      return c[id] || (c[id] = { step: 0, done: false });
    },
    // the person a step means (a string: the same as an earlier step's)
    who(ch, k) { const w = ch.steps[k].who; return typeof w === 'string' ? ch.steps.find((s) => typeof s.who === 'object' && s.who.id === w).who : w; },
    // where the story stands for this person: the chain and step they're the current part of, or null
    current(npcId) {
      for (const ch of D()) { const s = this.st(ch.id); if (s.done) continue; if (this.who(ch, s.step).id === npcId) return { ch, s, step: ch.steps[s.step] }; }
      return null;
    },
    register() {
      if (this._reg) return;
      this._reg = true;
      const me = this, seen = {};
      for (const ch of D()) {
        ch.steps.forEach((step, k) => {
          const w = this.who(ch, k);
          if (seen[w.id]) return;
          seen[w.id] = true;
          DV.NPCData.add({ id: w.id, name: w.name, age: w.age, sex: w.sex, faction: w.faction, title: w.title, personality: w.title, role: 'city', tier: 2, zone: 'testing_center', lazy: true, when: () => false, access: [], dialogue: 'chain:' + w.id });
          DV.CityQuests.person(w.id, {
            at: [w.at[0], w.at[1], 0], act: 'idle',
            when: () => { const c = me.current(w.id); if (!c) return false; if (c.step.later && DV.Clock.day() <= (c.s.day || 0)) return false; const h = DV.Clock.minutes() / 60; return h >= w.hours[0] && h < w.hours[1]; },
            barks: ['A moment?', 'You there — have you a minute?'],
          });
          DV.DialogueDB.add('chain:' + w.id, me.tree(w.id));
        });
        DV.QuestDB.add({
          id: 'chain_' + ch.id, title: (ch.friend ? 'A Friend: ' : '') + ch.title, type: 'side', giver: this.who(ch, 0).id,
          summary: ch.friend ? ch.friend : DV.Factions.name(ch.faction) + ': ' + ch.steps[0].goal.replace(/^Talk to |^Hear /, '') + '.',
          startText: ch.title + ' — ' + this.who(ch, 0).name + ' has asked something of you.',
          objectives: [{ id: 'go', text: () => { const s2 = me.st(ch.id); if (s2.done) return 'Done'; const g = ch.steps[s2.step]; return g.goal + (g.later && DV.Clock.day() <= (s2.day || 0) ? ' (another day)' : ''); }, target: () => ({ npc: me.who(ch, me.st(ch.id).step).id }) }],
          rewards: { xp: 0 },
          completeText: ch.title + ': done.',
        });
      }
      // the map: whoever you're looking for next, in each story you've started (the first parts too)
      if (DV.MapMarks) DV.MapMarks.add(() => {
        const out = [];
        for (const ch of D()) {
          const s = me.st(ch.id); if (s.done) continue;
          const w = me.who(ch, s.step), at = DV.CityQuests.people[w.id] && DV.CityQuests.people[w.id].at;
          if (at && !(ch.steps[s.step].later && DV.Clock.day() <= (s.day || 0))) out.push({ x: at[0], z: at[1], icon: ch.friend ? '☺' : '❖', label: ch.title + (s.step ? ' — ' + w.name : ''), color: ch.friend ? '#e8a0a8' : '#e0b870' });
        }
        return out;
      });
    },
    tree(npcId) {
      const me = this;
      return {
        nodes: {
          start: {
            text: () => { const c = me.current(npcId); if (!c) return '[They nod at you, and go back to what they were doing.]'; return typeof c.step.text === 'function' ? c.step.text(F) : c.step.text; },
            choices: () => {
              const c = me.current(npcId); if (!c) return [{ text: 'Goodbye.', end: true }];
              return c.step.choices.map((o) => ({
                text: o.text,
                if: () => !o.cost || DV.Wallet.can(o.cost),
                to: o.say ? 'said' : undefined, end: !o.say,
                effect: () => me.choose(c, o),
              })).concat(c.s.step === 0 ? [{ text: 'Not now.', end: true }] : []);
            },
          },
          said: { text: () => me.lastSay || '', choices: [{ text: '...', end: true }] },
        },
      };
    },
    choose(c, o) {
      const { ch, s, step } = c;
      if (s.step === 0 && !DV.Quests.isActive('chain_' + ch.id)) DV.Quests.start('chain_' + ch.id);
      if (o.cost) DV.Wallet.spend(o.cost, ch.title);
      if (o.set) DV.State.setFlag(o.set);
      for (const f in o.rep || {}) DV.Reputation.add(f, o.rep[f]);
      this.lastSay = o.say || '';
      if (o.next !== undefined) { s.step = o.next; s.day = DV.Clock.day(); }
      if (o.rel) DV.Reputation.addRel(c.step.who && typeof c.step.who === 'object' ? c.step.who.id : c.step.who, o.rel);
      if (o.end || (o.next === undefined && step.reward)) this.finish(ch, step);
      DV.Events.emit('quest:changed', { id: 'chain_' + ch.id, type: 'progress' });
      DV.Events.emit('chain:step', { id: ch.id, step: s.step, done: s.done });
    },
    finish(ch, step) {
      const s = this.st(ch.id), R = step.reward || {};
      s.done = true;
      if (R.xp) DV.Stats.addXP(DV.RPG.storyXP(R.xp));
      for (const f in R.rep || {}) DV.Reputation.add(f, R.rep[f]);
      if (R.practice) DV.Stats.practice(R.practice, 1);
      DV.Quests.setObj('chain_' + ch.id, 'go', 'done');
      DV.Quests.complete('chain_' + ch.id);
    },
    attach(zone) {
      this.register();
      // each person on the nearest pavement to their place
      for (const ch of D()) ch.steps.forEach((st, k) => {
        if (typeof st.who !== 'object') return;
        const w = st.who, q = DV.Activities && DV.Activities.snap ? DV.Activities.snap(w.at[0], w.at[1], 40) : null;
        if (q && DV.CityQuests.people[w.id]) DV.CityQuests.people[w.id].at = [q[0], q[1], 0];
      });
      return { update: () => {} };
    },
  };
  DV.Chains = C;
})();
