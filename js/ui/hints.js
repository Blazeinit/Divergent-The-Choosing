/* ==========================================================================
   DIVERGENT — hints: the first time something comes up, a line on how it works.
   Each once per game (kept with the save), one at a time, never in a
   conversation or a scene; off in Settings (Hints). And the tips the loading
   screen shows.
     DV.Hints.update(dt)   from the game loop (it looks every second)
     DV.Hints.TIPS          the loading screen's tips
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const inCity = () => { const z = DV.World && DV.World.current; return !!(z && z.id === 'testing_center' && DV.CityQuests && DV.CityQuests.free()); };
  const outside = () => { const z = DV.World.current, P = DV.Player; if (!z || !z.roomAt) return true; const r = z.roomAt(P.x, P.z); return !r || r.exterior; };
  const near = (x, z, d) => Math.hypot(DV.Player.x - x, DV.Player.z - z) < d;

  const HINTS = [
    { id: 'city', test: () => inCity() && outside(), text: 'The city is yours to walk. M opens the map: click anywhere to set a waypoint, and a route shows the way along the streets.' },
    { id: 'talk', test: () => inCity() && DV.World.current.lives && [...DV.World.current.lives.agents.values()].some((a) => near(a.x, a.z, 3)), text: 'Anyone in the street will talk: E, then ask about the news, the rumours, their work, or the way somewhere.' },
    { id: 'stamina', test: () => DV.Player && DV.Player.stamina !== undefined && DV.Player.stamina < 25, text: 'Running wears you out. Walk a while and your stamina comes back.' },
    { id: 'curfew', test: () => inCity() && DV.Clock.minutes() >= 21 * 60 + 15 && DV.Clock.minutes() < 22 * 60, text: 'Curfew is at ten. After it, the Order stops whoever is still out — and the drones come down to look.' },
    { id: 'wanted', test: () => DV.Heat && DV.Heat.level > 0, text: 'Wanted. Get out of their sight — round a corner, into a building — and keep out of it until the stars fade.' },
    { id: 'relic', test: () => !!(DV.Activities && DV.Activities.glintSp && DV.Activities.glintSp.visible), text: 'Something is glinting by your feet. E picks it up: a relic of the old city, for the Codex (and for Ned Calder).' },
    { id: 'run', test: () => !!(DV.Activities && DV.Activities.courses && Object.values(DV.Activities.courses).some((c) => near(c.pts[0][0], c.pts[0][1], 6))), text: 'Chalk arrows on a lamp post: a street run. Start it, and touch every ribboned post against the clock.' },
    { id: 'records', test: () => DV.Records && DV.Records.list().some((x) => x.got), text: 'An achievement. Tab, then RECORDS, keeps every one of them, and the numbers behind them.' },
    { id: 'marks', test: () => inCity() && DV.MapMarks && DV.MapMarks.list().some((m) => near(m.x, m.z, 25)), text: 'The marks on your minimap are things to do. The map shows them all, once you have been near enough to see.' },
  ];

  const TIPS = [
    'Tip: Hold Shift to run. Running indoors annoys the staff.',
    'Tip: Sit on a bench and press T to wait for time to pass.',
    'Tip: Attribute checks appear in dialogue like [PERCEPTION 6].',
    'Tip: People keep their own days. If someone is missing, check the clock.',
    'Tip: Tab opens your character, inventory, journal, factions, codex, map and records.',
    'Tip: Click the city map to set a waypoint; a route along the streets shows the way.',
    'Tip: The dark parts of the map are streets you haven\'t walked yet.',
    'Tip: A crime the Order sees makes you wanted. Out of sight long enough, and they lose you.',
    'Tip: Curfew is at ten. The city goes dark at midnight, all but one tower.',
    'Tip: Ned Calder, by Gaines\' Repairs in the ruins, buys relics of the old city.',
    'Tip: The Ring in the ruins fights in the evenings. Your stake buys the lot\'s bread.',
    'Tip: Settings → Graphics quality picks how much the picture does. Auto finds a level for your machine.',
    'Tip: Your name with a faction changes its shop prices — and whether they\'ll serve you at all.',
    'Tip: Iris Achterberg on the Mart\'s steps has a tribunal file a day for anyone who can read.',
  ];

  const H = {
    TIPS, t: 0, cur: null, el: null,
    on() { return DV.Settings.get('hints') !== false; },
    seen() { const w = DV.State.data.world || (DV.State.data.world = {}); return w.hints || (w.hints = {}); },
    show(h) {
      if (!this.el) {
        const el = document.createElement('div');
        el.id = 'hint-card';
        el.style.cssText = 'position:absolute;left:50%;bottom:120px;transform:translateX(-50%);max-width:min(560px,80vw);padding:10px 16px;background:rgba(14,12,9,.9);border:1px solid rgba(200,160,90,.55);color:#e8dcc0;font:14px/1.45 Georgia,serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s;z-index:25;text-shadow:0 1px 2px #000';
        (DV.UI.root || document.body).appendChild(el);
        this.el = el;
      }
      this.el.innerHTML = '<span style="color:#f0c060;letter-spacing:.12em;font-size:11px">HINT</span><br>' + DV.U.esc(h.text);
      this.el.style.opacity = '1';
      this.cur = { h, until: performance.now() + 8000 };
      this.seen()[h.id] = DV.Clock ? DV.Clock.day() : 1;
      DV.Events.emit('hint:shown', { id: h.id });
    },
    update(dt) {
      this.t += dt || 0;
      if (this.cur && performance.now() > this.cur.until) { this.cur = null; if (this.el) this.el.style.opacity = '0'; }
      if (this.t < 1) return;
      this.t = 0;
      const G = DV.Game;
      if (!this.on() || this.cur || !G || G.state !== 'playing' || (DV.Dialogue && DV.Dialogue.isActive()) || (DV.Chapter && DV.Chapter.active) || (DV.Activity && DV.Activity.current) || !DV.State || !DV.State.data) return;
      const S = this.seen();
      for (const h of HINTS) {
        if (S[h.id] !== undefined) continue;
        let ok = false; try { ok = !!h.test(); } catch (e) { ok = false; }
        if (ok) { this.show(h); return; }
      }
    },
  };
  DV.Hints = H;
})();
