/* ==========================================================================
   DIVERGENT — the score out in the city: it follows where you are and what's
   happening. Each sector its own bed (js/engine/audio.js progressions c_*):
   plain and open in Abnegation's streets, bright among Erudite's glass, wide
   by the Mart, drums in the Dauntless sector, low in the ruins and the outer
   wards; slower after dark; lower in a storm; and the drums the moment the
   Order is after you. Only in the city, only while you're free to walk about
   (a chapter, an activity or a scene keeps its own music). Settings → Adaptive
   music.
     DV.Score.update(dt)   from the game loop (it decides every couple of seconds)
     DV.Score.want()       what it would play here, now
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const BY_LOOK = { abnegation: 'c_abnegation', erudite: 'c_erudite', candor: 'c_candor', dauntless: 'dauntless', factionless: 'c_ruins', downtown: 'c_downtown', testing: 'calm' };

  const Score = {
    t: 0, cur: null, hold: 0,
    on() { return DV.Settings.get('adaptiveMusic') !== false; },
    free() {
      const G = DV.Game, z = DV.World && DV.World.current;
      return !!(G && z && z.id === 'testing_center' && G.state === 'playing' && !(DV.Chapter && DV.Chapter.active) && !(DV.Activity && DV.Activity.current) && !(G.inSimulation && G.inSimulation()));
    },
    want() {
      if (DV.Heat && DV.Heat.level > 0) return 'c_chase';
      const P = DV.Player, z = DV.World.current, room = z.roomAt ? z.roomAt(P.x, P.z) : null;
      if (room && !room.exterior) return 'calm';
      if (DV.Weather && DV.Weather.now() > 0.8) return 'c_storm';
      const m = DV.Clock.minutes();
      if (m >= 21 * 60 || m < 5 * 60) return 'c_night';
      const dd = DV.CityMap.district(P.x, P.z);
      if (dd.farm) return 'orchard';
      if (dd.marsh) return 'c_night';
      const look = dd.d && dd.k > 0.2 ? dd.d.look || dd.d.id : 'testing';
      return BY_LOOK[look] || 'calm';
    },
    update(dt) {
      this.t += dt || 0;
      if (this.t < 2) return;
      this.t = 0;
      if (!this.on() || !this.free() || !DV.Audio || !DV.Audio.setMusic) { this.cur = null; return; }
      const w = this.want();
      // (a change of sector waits a few seconds, so the music doesn't flicker along a boundary; a chase doesn't wait)
      if (w === this.cur) { this.hold = 0; return; }
      this.hold += 2;
      if (w !== 'c_chase' && this.cur !== 'c_chase' && this.cur && this.hold < 6) return;
      this.hold = 0;
      this.cur = w;
      DV.Audio.setMusic(w);
      DV.Events.emit('score:changed', { kind: w });
    },
  };
  DV.Score = Score;
  // leaving the city, the scenes and chapters set their own; coming back, the score picks up again
  DV.Events.on('zone:activated', () => { Score.cur = null; Score.t = 2; });
})();
