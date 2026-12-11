/* ==========================================================================
   OATHBOUND — after the vote: the city, afterwards.
   When the Chalk Year ends with you still in the city — Open Air, The Quiet,
   Under the Tracks — the city is yours to walk again (a banner offers it
   after the credits), and it shows what happened:
     Open Air: the vote failed. The Office forgets you quickly; people talk
       about the hearing, some glad and some afraid.
     The Quiet: the Act passed and you're protected: the Order never takes
       notice of you. The city is calm, and watched, and nobody says much.
     Under the Tracks: you went below with Ezra. You're a name on a list: the
       Office always has half an eye on you up here.
   The other two end the story where they end: beyond the Wall, you've gone;
   when the Quiet passes, you were among those collected.
   Everyone in the street has a new topic: "The vote".
     DV.Epilogue.ending() / roams()   which ending, and whether you walk on
     DV.Epilogue.update(dt)           the city's update
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const ROAM = { open_air: true, the_quiet: true, under_the_tracks: true };
  const OFFER = {
    open_air: 'The vote failed. There will be no general Reading; the Lantern stays dark, and the city has started arguing about what it nearly let them do. Go and hear what it says.',
    the_quiet: 'The Act passed, and the whole city sat the Reading again, by lamp and by drone. It came back calm. You came back Blank. Go and see what a written city looks like.',
    under_the_tracks: 'You went below, out of the drones\' sight. Up here your name is on a list, and the Wall is the only door left. The city is still there, if you\'re careful.',
  };
  // what people say about it: by ending, by House
  const LINES = {
    open_air: {
      abnegation: ['The vote failed. [A careful breath.] We were told not to celebrate. Some of us are celebrating quietly.', 'They\'ll try again. They always try again. But not today, and today is something.'],
      erudite: ['A procedural defeat. [Lower:] A good one. I was never comfortable with the Act. Don\'t quote me — no, actually, do.', 'The Directorate will "review its approach." That means three more years of reports. I\'ll read every one.'],
      candor: ['Ten hands, and not one of them lied. Best day in the Hall in years.', 'Did you hear the Dean? "The Council has spoken." Funny how she never said it so quietly before.'],
      amity: ['Everyone is so happy and so scared at the same time. I brought pies. Pies help with both.', 'I hope they all make up now. They won\'t, but I hope it.'],
      dauntless: ['Half of us were on the doors for the hearing. Half of us cheered when it failed. Guess which half I was.', 'Order\'s quieter this week. Funny what a vote does to a drone schedule.'],
      factionless: ['They lost. The ones with the lists lost. [A long, rare smile.] I\'ll take it.', 'Doesn\'t change the bread line. Changes the night, though. Nobody\'s been taken this week.'],
    },
    the_quiet: {
      abnegation: ['It\'s very calm now. [She doesn\'t meet your eyes.] We are grateful for calm.', 'The street is quiet. Some houses are quieter than others.'],
      erudite: ['Efficiency is up nineteen percent. Incidents are down. [He says it like a recited prayer.] It\'s working.', 'I don\'t discuss the Act. I find I don\'t discuss much now.'],
      candor: ['We\'re not printing the Daily this month. Paper shortage. [She looks at you hard.] That\'s true, technically.', 'You were at the hearing. You know what happened. I\'m not allowed to say it, so you say it.'],
      amity: ['Everyone is very polite to each other now. Very polite. It\'s lovely. [It isn\'t.]', 'The trucks come and go. Nobody asks what\'s in the crates any more.'],
      dauntless: ['Night duty\'s easy now. Nothing happens. [Beat.] Nothing at all.', 'You\'re the one they look after, aren\'t you. Must be nice.'],
      factionless: ['[They look at you, and look away, and say nothing.]', 'Fewer of us at the fires now. Nobody asks where they went.'],
    },
    under_the_tracks: {
      abnegation: ['[Very quietly:] They came for the family next door. Someone got them out first. Was that you? Don\'t answer.', 'Keep your hood up on this street. They have pictures.'],
      erudite: ['You shouldn\'t be up here. [Glancing at the sky.] The drones have your face. Walk faster.', 'I never saw you. I\'m very good at never seeing people.'],
      candor: ['I could tell them I saw you. I won\'t. That\'s the first lie of omission I\'ve ever been proud of.', 'They read your name at the Hall. Wanted, for "obstruction of continuity." It sounded like a compliment.'],
      amity: ['There\'s room on the truck, under the apples, if you ever need it. Just saying. Just saying.', 'Be safe. Please. Somebody should be.'],
      dauntless: ['I\'m supposed to bring you in. [He looks at the street, not at you.] Shift ends in five minutes. Long five minutes.', 'Below the tracks, huh. Respect.'],
      factionless: ['Ezra says you\'re one of us now. Welcome to the bottom. The company\'s better.', 'Mind the drones on Shore Street. They fly low after nine.'],
    },
  };

  const E = {
    ending() { const C = DV.Campaign; return C && C.st ? C.st().ending : null; },
    roams() { return !!ROAM[this.ending()]; },
    line(f) {
      const L = LINES[this.ending()]; if (!L) return '';
      const l = L[f] || L.factionless;
      this.n = (this.n || 0) + 1;
      return l[this.n % l.length];
    },
    // after the credits, back at headquarters: the offer, once
    offer() {
      const w = DV.State.data.world || (DV.State.data.world = {});
      if (w.roamOffered || !this.roams() || !DV.CityQuests) return;
      const G = DV.Game;
      if (!G || G.state !== 'playing' || (DV.Chapter && DV.Chapter.active) || DV.World.current.id === 'testing_center') return;
      w.roamOffered = true;
      DV.UI.banner('THE CITY, AFTER', OFFER[this.ending()], 'Click or press any key to walk out into it', () => DV.CityQuests.goOutSoon());
    },
    update(dt) {
      const id = this.ending(); if (!id) return;
      const st = DV.State.data.world.order;
      if (!st) return;
      if (id === 'open_air') st.notice = Math.max(0, st.notice - dt * 0.6);
      else if (id === 'the_quiet') { st.notice = 0; if (DV.Heat) DV.Heat.reset(); }
      else if (id === 'under_the_tracks') st.notice = Math.max(st.notice, 45);
    },
  };
  DV.Epilogue = E;
  // (the offer comes when you're back on your feet after the credits)
  setInterval(() => { if (DV.State && DV.State.data && E.ending()) E.offer(); }, 1500);
})();
