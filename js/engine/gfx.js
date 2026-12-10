/* =============================================================================
   Graphics quality: one setting for the whole picture.
     Settings → Graphics quality: Auto | Low | Medium | High | Ultra
   Each level says which parts of the shader pack run (js/engine/post.js) and
   which of the world's own effects do (the rooms behind the windows, the sun's
   shadow map), and how far you see. Auto starts at High and, if the frames come
   slowly for a while in play, steps down a level (and says so); choosing a
   level yourself fixes it there.
     DV.Gfx.level()        'low' | 'medium' | 'high' | 'ultra' (Auto resolved)
     DV.Gfx.flags()        { pack, ao, shadows, ssr, rays, haze, dof, windows, shadowMap, draw }
     DV.Gfx.update(dt)     from the game loop: Auto watching the frame rate
============================================================================= */
(function () {
  'use strict';
  const DV = window.DV;
  const LEVELS = ['low', 'medium', 'high', 'ultra'];
  const PRESETS = {
    // the film look only: a grade, a glow, the grain
    low: { pack: false, ao: 0, shadows: 0, ssr: 0, rays: 0, haze: 0, dof: 0, windows: 0, shadowMap: 0, draw: 'near' },
    // shadowed corners, light shafts, the sun's haze, the rooms behind the windows
    medium: { pack: true, ao: 1, shadows: 0, ssr: 0, rays: 1, haze: 1, dof: 0, windows: 1, shadowMap: 0, draw: 'normal' },
    // all of it: the sun's shadows close up, wet streets, depth of field; a shadow map round you
    high: { pack: true, ao: 1, shadows: 1, ssr: 1, rays: 1, haze: 1, dof: 1, windows: 1, shadowMap: 1, draw: 'normal' },
    // and further: the far distance, a sharper shadow map over a wider area
    ultra: { pack: true, ao: 1, shadows: 1, ssr: 1, rays: 1, haze: 1, dof: 1, windows: 1, shadowMap: 2, draw: 'far' },
  };
  const NAMES = { low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' };

  const Gfx = {
    LEVELS, PRESETS, NAMES,
    // the level in force: the one you chose, or what Auto has settled on
    level() {
      const s = DV.Settings.get('graphics') || 'auto';
      if (s !== 'auto') return PRESETS[s] ? s : 'high';
      const a = DV.Settings.get('graphicsAuto');
      return PRESETS[a] ? a : 'high';
    },
    flags() {
      const f = Object.assign({}, PRESETS[this.level()]);
      // (the Shader pack switch in Settings still turns the lot off)
      if (DV.Settings.get('shaderPack') === false) f.pack = false;
      return f;
    },
    // choosing a level: the draw distance goes with it (the next place you go in)
    choose(v) {
      DV.Settings.set('graphics', v);
      const lv = this.level();
      DV.Settings.set('drawDistance', PRESETS[lv].draw);
      if (v === 'auto') DV.Settings.set('graphicsAuto', 'high');
      this.watch = null;
    },

    /* ---- Auto: watch the frame rate in play, and step down if it stays low ---- */
    watch: null,
    update(dt) {
      // the world's own effects follow the level: the rooms behind the city's windows
      const z = DV.World && DV.World.current, sh = z && z.city && z.city.shared;
      if (sh && sh.rooms) sh.rooms.value = PRESETS[this.level()].windows ? 1 : 0;
      if ((DV.Settings.get('graphics') || 'auto') !== 'auto') return;
      // (a test harness at the wheel: leave the level where it is, so the pictures are comparable)
      if (navigator.webdriver) return;
      const G = DV.Game;
      if (!G || G.state !== 'playing' || !(dt > 0)) { this.watch = null; return; }
      const w = this.watch || (this.watch = { t: 0, frames: 0, warm: 6 });
      if (w.warm > 0) { w.warm -= dt; return; }
      w.t += dt; w.frames++;
      if (w.t < 8) return;
      const fps = w.frames / w.t;
      this.watch = { t: 0, frames: 0, warm: 2 };
      const i = LEVELS.indexOf(this.level());
      if (fps < 26 && i > 0) {
        const lv = LEVELS[i - 1];
        DV.Settings.set('graphicsAuto', lv);
        DV.UI.notify('Graphics: ' + NAMES[lv] + ' (Auto, for a smoother frame rate). Settings → Graphics quality to choose.', 'info');
        DV.Events.emit('gfx:changed', { level: lv, auto: true });
      }
    },
  };
  DV.Gfx = Gfx;
})();
