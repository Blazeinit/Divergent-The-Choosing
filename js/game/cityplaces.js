/* ==========================================================================
   DIVERGENT — the city's places that keep their own hours
   The lights ordinance: at midnight every window in the city goes dark
   (js/engine/world.js dims them) — every one but the Erudite Directorate's.
   Its tower burns till dawn, the only lit thing on the skyline, and nobody
   who asks is told why (the papers argue about it: js/data/news.js).

     DV.CityPlaces.attach(zone, city)    (js/zones/testingCenter.js)
     → { update(dt), lit() }
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  // the tower's windows at night: rows of them lit, a few dark, the odd one a cold blue screen-light
  function windowsTex() {
    // one tile: four windows across and two floors (repeated over the tower: a window a little under
    // two metres wide, a floor every three and a half)
    return DV.Tex.custom('erudite_night', 128, 128, (c, w, h) => {
      c.fillStyle = '#0b121c'; c.fillRect(0, 0, w, h);
      const r = DV.U.rng('eru-night');
      for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
        const q = r(), x = col * 32 + 4, y = row * 64 + 10;
        c.fillStyle = q < 0.12 ? '#121a24' : q < 0.32 ? '#b4d2f0' : q < 0.88 ? '#f6e4b0' : '#e0c890';
        c.fillRect(x, y, 24, 40);
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, 24, 5); // (a light fitting's glow at the top)
        c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 11, y, 2, 40); // (the mullion)
      }
    });
  }

  const Places = {
    attach(zone, city) {
      const CM = DV.CityMap, l = CM.landmark('erudite_hq');
      const out = { lit: () => false, update() {} };
      if (!l) return out;
      // the glass tower above the old library (city.js LANDMARKS.erudite_hq: the same box)
      const f = l.face || -1, tw = l.w * 0.4 + 0.12, td = l.d * 0.4 + 0.12, y0 = 18.6, y1 = 72;
      const tex = windowsTex();
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, Math.round(tw / 7.6)), Math.max(1, Math.round((y1 - y0) / 7)));
      const mat = new THREE.MeshBasicMaterial({ map: tex, fog: true });
      const g = new THREE.BoxGeometry(tw, y1 - y0, td);
      const tower = new THREE.Mesh(g, mat);
      tower.position.set(l.x + l.w * 0.22, (y0 + y1) / 2, l.z - f * l.d * 0.2);
      tower.name = 'erudite_night';
      tower.visible = false;
      zone.group.add(tower);
      out.lit = () => tower.visible;
      out.update = () => {
        const m = DV.Clock.minutes();
        // lit while the rest of the city's dark (and through the evening before: they never go home)
        tower.visible = m >= 19 * 60 + 30 || m < 6 * 60;
      };
      zone.cityPlaces = out;
      return out;
    },
  };
  DV.CityPlaces = Places;
})();
