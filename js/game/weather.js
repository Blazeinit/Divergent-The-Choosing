/* ==========================================================================
   DIVERGENT — the weather
   Rain off the lake, now and then. Each day's weather is settled from the
   day itself (the same day always rains at the same hour, so people's plans
   can allow for it): most days are dry; on some, a shower or two comes in
   for an hour or so in the afternoon or the evening. Aptitude Day is dry.

   Out of doors in the city you see it (streaks round the camera, one draw
   call) and the people in the streets hurry, and keep off the benches.

     DV.Weather.at(day, m)    0..1: how hard it's raining then (m: minutes)
     DV.Weather.now()         the same, for the clock (or a forced value)
     DV.Weather.force(k)      QA / dev: make it rain (0..1), null to let it be
     DV.Weather.attach(zone)  the streaks (a city zone)

   And beyond the showers, each day has its own sky (DV.Weather.sky(day)), the
   same every time: how cloudy; fog on some mornings till it burns off (more
   likely when it's cold) and now and then after dark; a long grey drizzle on
   some days; how windy; a cold snap. Fog closes the distance in and blurs the
   lamps; drizzle is light rain that doesn't send people running; the wind
   blows litter along the street and slants the rain; in the cold your breath
   shows, and everyone else's.
     DV.Weather.fogNow() / windNow() / coldNow() / cloudNow()   0..1
     DV.Weather.describe()     a word for the HUD: Fog, Drizzle, Rain, Storm, Dust, Windy, Cold, Overcast, Clear
     DV.Weather.forceSky({ fog, wind, cold, cloud })   QA / dev (null to let it be)
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const N = 700, BOX = 34, H = 22, RINGS = 90, PADS = 70;
  // a unit square lying flat (the rings and the puddles are instances of it)
  const flat = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; };
  const cache = new Map();

  const W = {
    forced: null,
    forcedDust: null,
    // the day's showers: [{ t0, t1, k }]
    showers(day) {
      if (cache.has(day)) return cache.get(day);
      const r = U.rng('weather:' + day), out = [];
      if (day > 1 && r() < 0.45) {
        const n = r() < 0.3 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const t0 = (9 + r() * 10) * 60, len = 35 + r() * 80;
          out.push({ t0, t1: t0 + len, k: 0.55 + r() * 0.45 });
        }
      }
      cache.set(day, out);
      if (cache.size > 8) cache.delete(cache.keys().next().value);
      return out;
    },
    // the day's sky (not the showers): { cloud, fog: [t0, t1, k] | null, nightFog, drizzle, wind, cold }
    sky(day) {
      this._sky = this._sky || new Map();
      if (this._sky.has(day)) return this._sky.get(day);
      const r = U.rng('sky:' + day), out = { cloud: 0.1, fog: null, nightFog: null, drizzle: null, wind: 0.25, cold: 0 };
      if (day > 1) { // (Aptitude Day: clear and still)
        out.cold = r() < 0.14 ? 0.6 + r() * 0.4 : 0;
        out.cloud = r() < 0.35 ? 0.45 + r() * 0.5 : r() * 0.25;
        if (r() < 0.2 + 0.3 * out.cold) out.fog = [4 * 60 + r() * 60, (8 + r() * 2.5) * 60, 0.55 + r() * 0.45];
        if (r() < 0.1) { const t0 = (20.5 + r() * 2) * 60; out.nightFog = [t0, t0 + 240 + r() * 180, 0.45 + r() * 0.4]; }
        if (r() < 0.16) { const t0 = (7 + r() * 10) * 60; out.drizzle = [t0, t0 + 120 + r() * 180, 0.12 + r() * 0.07]; out.cloud = Math.max(out.cloud, 0.65); } // (a drizzle stays under 0.2: nobody calls off their evening for it, js/game/lives.js)
        out.wind = r() < 0.18 ? 0.62 + r() * 0.38 : 0.12 + r() * 0.25;
      }
      this._sky.set(day, out);
      if (this._sky.size > 8) this._sky.delete(this._sky.keys().next().value);
      return out;
    },
    // (a spell [t0, t1, k] at minute m: on over an hour, off over an hour; t1 may run past midnight)
    spell(q, m, ramp) {
      if (!q) return 0;
      const [t0, t1, k] = q;
      for (const mm of [m, m + 1440]) if (mm > t0 - ramp && mm < t1 + ramp) return k * U.clamp(Math.min(mm - t0 + ramp, t1 + ramp - mm) / (ramp * 2), 0, 1);
      return 0;
    },
    fogAt(day, m) {
      const S = this.sky(day), Y = day > 1 ? this.sky(day - 1) : null;
      return Math.max(this.spell(S.fog, m, 45), this.spell(S.nightFog, m, 40), Y ? this.spell(Y.nightFog && [Y.nightFog[0] - 1440, Y.nightFog[1] - 1440, Y.nightFog[2]], m, 40) : 0);
    },
    // the cold bites hardest at night and first thing; less in the afternoon
    coldAt(day, m) { const c = this.sky(day).cold; return c ? c * (0.65 + 0.35 * Math.cos(((m - 4 * 60) / 1440) * Math.PI * 2)) : 0; },
    forcedSky: null,
    forceSky(o) { this.forcedSky = o ? Object.assign({}, this.forcedSky || {}, o) : null; },
    dayNow() { return DV.State && DV.State.data && DV.Clock ? [DV.Clock.day(), DV.Clock.minutes()] : null; },
    fogNow() { const f = this.forcedSky; if (f && f.fog !== undefined && f.fog !== null) return f.fog; const d = this.dayNow(); return d ? this.fogAt(d[0], d[1]) : 0; },
    coldNow() { const f = this.forcedSky; if (f && f.cold !== undefined && f.cold !== null) return f.cold; const d = this.dayNow(); return d ? this.coldAt(d[0], d[1]) : 0; },
    cloudNow() { const f = this.forcedSky; if (f && f.cloud !== undefined && f.cloud !== null) return f.cloud; const d = this.dayNow(); return d ? this.sky(d[0]).cloud : 0; },
    windNow() {
      const f = this.forcedSky; if (f && f.wind !== undefined && f.wind !== null) return f.wind;
      const d = this.dayNow(); if (!d) return 0.3;
      return U.clamp(this.sky(d[0]).wind + 0.25 * this.now() + 0.2 * this.dustNow(), 0, 1); // (a shower or a dust storm comes on a wind)
    },
    describe() {
      const k = this.now(), dk = this.dustNow(), fg = this.fogNow();
      if (dk > 0.3) return 'Dust';
      if (k > 0.8) return 'Storm';
      if (k > 0.3) return 'Rain';
      if (fg > 0.35) return 'Fog';
      if (k > 0.05) return 'Drizzle';
      if (this.windNow() > 0.6) return 'Windy';
      if (this.coldNow() > 0.45) return 'Cold';
      if (this.cloudNow() > 0.5) return 'Overcast';
      return 'Clear';
    },
    at(day, m) {
      let k = this.spell(this.sky(day).drizzle, m, 20); // (a drizzle: a long light rain under the grey)
      for (const s of this.showers(day)) {
        if (m < s.t0 - 10 || m > s.t1 + 10) continue;
        // (it comes on and goes off over ten minutes)
        k = Math.max(k, s.k * U.clamp(Math.min(m - s.t0 + 10, s.t1 + 10 - m) / 20, 0, 1));
      }
      return k;
    },
    // a storm (a shower heavy enough): lightning now and then, and its thunder after it. flash: 0..1, read by
    // the sky (js/engine/world.js) and the picture (js/engine/post.js)
    flash: 0, flashT: 10, flashSeq: null,
    storm(dt, k, out) {
      this.flash = Math.max(0, this.flash - dt * 7);
      const q = this.flashSeq;
      if (q) {
        q.t += dt;
        for (const [at, v] of q.pulses) if (q.t >= at && q.t < at + 0.06) this.flash = Math.max(this.flash, v * (q.out ? 1 : 0.35));
        if (!q.boom && q.t >= q.delay) { q.boom = true; this.thunder(q.out ? 1 : 0.55, q.delay); }
        if (q.t > Math.max(1, q.delay + 0.1)) this.flashSeq = null;
      }
      const sky = DV.World && DV.World.sky && DV.World.sky.userData.dome.material.uniforms;
      if (sky && sky.flash) sky.flash.value = this.flash;
      if (k < 0.8) { this.flashT = Math.max(this.flashT, 5); return; }
      this.flashT -= dt;
      if (this.flashT > 0 || this.flashSeq) return;
      this.flashT = 8 + Math.random() * 17;
      const n = 1 + Math.floor(Math.random() * 3), pulses = [];
      for (let i = 0, t = 0; i < n; i++) { pulses.push([t, i ? 0.45 + Math.random() * 0.45 : 1]); t += 0.08 + Math.random() * 0.14; }
      this.flashSeq = { t: 0, pulses, delay: 0.5 + Math.random() * 3, out, boom: false };
      DV.Events.emit('weather:lightning', {});
    },
    // the crack (close) and the long roll after it, out of filtered noise; further off, softer and lower
    thunder(vol, far) {
      const A = DV.Audio;
      if (!A || !A.ctx || !A.burst) return;
      const near = far < 1.2;
      try {
        if (near) A.burst('bandpass', 900, 0.8, 0.25, 0.32 * vol);
        A.burst('lowpass', near ? 260 : 170, 0.8, 1.2, 0.4 * vol);
        A.burst('lowpass', 120, 0.7, 2.8, 0.5 * vol, 0.15);
        A.burst('lowpass', 90, 0.6, 3.6, 0.32 * vol, 0.9);
      } catch (e) { /* (no sound yet) */ }
    },
    now() {
      if (this.forced !== null) return this.forced;
      return DV.State && DV.State.data ? this.at(DV.Clock.day(), DV.Clock.minutes()) : 0;
    },
    // dust storms: rare, out of the west plains, an hour or two in the afternoon; none in the first days
    dustAt(day, m) {
      if (day < 4) return 0;
      const r = U.rng('dust:' + day);
      if (r() > 0.14) return 0;
      const t0 = (12 + r() * 6) * 60, t1 = t0 + 50 + r() * 70, k = 0.6 + r() * 0.4;
      if (m < t0 - 15 || m > t1 + 15) return 0;
      return k * U.clamp(Math.min(m - t0 + 15, t1 + 15 - m) / 30, 0, 1);
    },
    dustNow() {
      if (this.forcedDust !== null) return this.forcedDust;
      return DV.State && DV.State.data ? this.dustAt(DV.Clock.day(), DV.Clock.minutes()) : 0;
    },
    forceDust(k) { this.forcedDust = k === null || k === undefined ? null : U.clamp(k, 0, 1); },
    force(k) { this.forced = k === null || k === undefined ? null : U.clamp(k, 0, 1); },
    // the ground's textures: a drop's ring, a puddle's soft edge
    tex(kind) {
      this._tex = this._tex || {};
      if (this._tex[kind]) return this._tex[kind];
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d');
      if (kind === 'ring') {
        g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
        g.beginPath(); g.arc(32, 32, 26, 0, 6.283); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
        g.beginPath(); g.arc(32, 32, 17, 0, 6.283); g.stroke();
      } else {
        // a puddle: bright in the middle, ragged at the edge
        const gr = g.createRadialGradient(32, 32, 4, 32, 32, 31);
        gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        g.globalCompositeOperation = 'destination-out';
        const r = U.rng(77);
        for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = 22 + r() * 8; g.beginPath(); g.arc(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 4 + r() * 6, 0, 6.283); g.fill(); }
      }
      const t = new THREE.CanvasTexture(c);
      this._tex[kind] = t;
      return t;
    },

    /* ---- the streaks ---- */
    attach(zone) {
      const pos = new Float32Array(N * 6), seed = new Float32Array(N * 3);
      const r = U.rng(909);
      for (let i = 0; i < N; i++) { seed[i * 3] = r() * BOX * 2 - BOX; seed[i * 3 + 1] = r() * H; seed[i * 3 + 2] = r() * BOX * 2 - BOX; }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xc4ccd6, transparent: true, opacity: 0, depthWrite: false, fog: true });
      const lines = new THREE.LineSegments(g, mat);
      lines.name = 'rain';
      lines.frustumCulled = false;
      lines.visible = false;
      zone.group.add(lines);
      // the ground: rings where the drops land round you, and puddles that gather in the low places
      // (fixed to the street, a hash of each few metres) and dry off slowly after (two draw calls)
      const ringTex = DV.Weather.tex('ring'), padTex = DV.Weather.tex('pad');
      const rings = new THREE.InstancedMesh(flat(), new THREE.MeshBasicMaterial({ map: ringTex, color: 0xc8d2dc, transparent: true, opacity: 0.55, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), RINGS);
      rings.name = 'rain_rings'; rings.frustumCulled = false; rings.visible = false; rings.renderOrder = 2;
      // a puddle: dark looking down into it, the sky in it looking along the street (Fresnel), gone in the haze
      const padMat = new THREE.ShaderMaterial({
        uniforms: { map: { value: padTex }, sky: { value: new THREE.Color(0x9aa6b2) }, deep: { value: new THREE.Color(0x0c0f12) }, wet: { value: 0 }, far: { value: 60 } },
        vertexShader: `
          varying vec2 vUv; varying vec3 vW;
          void main() {
            vUv = uv;
            vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: `
          uniform sampler2D map; uniform vec3 sky; uniform vec3 deep; uniform float wet; uniform float far;
          varying vec2 vUv; varying vec3 vW;
          void main() {
            vec3 v = normalize(cameraPosition - vW);
            float fres = 0.12 + 0.88 * pow(1.0 - clamp(v.y, 0.0, 1.0), 4.0);
            float d = length(cameraPosition.xz - vW.xz);
            float a = texture2D(map, vUv).a * wet * (0.55 + 0.4 * fres) * (1.0 - smoothstep(far * 0.6, far, d));
            gl_FragColor = vec4(mix(deep, sky, fres), a);
          }`,
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
      const pads = new THREE.InstancedMesh(flat(), padMat, PADS);
      pads.name = 'puddles'; pads.frustumCulled = false; pads.visible = false; pads.renderOrder = 1;
      // the dust: motes blown along the wind through the box round the camera (one draw call)
      const DN = 520, dpos = new Float32Array(DN * 3), dseed = new Float32Array(DN * 3);
      for (let i = 0; i < DN; i++) { dseed[i * 3] = r() * BOX * 2; dseed[i * 3 + 1] = 0.2 + r() * 7; dseed[i * 3 + 2] = r() * BOX * 2; }
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
      const dmat = new THREE.PointsMaterial({ color: 0xc9a06a, size: 0.34, transparent: true, opacity: 0, depthWrite: false, fog: true, sizeAttenuation: true });
      const dust = new THREE.Points(dg, dmat);
      dust.name = 'dust'; dust.frustumCulled = false; dust.visible = false;
      zone.group.add(dust);
      zone.group.add(rings, pads);
      // breath in the cold, and litter on the wind: soft or square points with their own size and fade (two draw calls)
      const pts = (n, soft) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n), 1));
        g.setAttribute('s', new THREE.BufferAttribute(new Float32Array(n), 1));
        g.setAttribute('col', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
        const mat = new THREE.ShaderMaterial({
          uniforms: { soft: { value: soft ? 1 : 0 }, scale: { value: 600 }, light: { value: 1 } },
          vertexShader: 'attribute float a; attribute float s; attribute vec3 col; uniform float scale; varying float vA; varying vec3 vC;\n' +
            'void main() { vA = a; vC = col; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = a > 0.001 ? s * scale / -mv.z : 0.0; }',
          fragmentShader: 'uniform float soft; uniform float light; varying float vA; varying vec3 vC;\n' +
            'void main() { vec2 p = gl_PointCoord - 0.5; float al = soft > 0.5 ? 1.0 - smoothstep(0.15, 0.5, length(p)) : step(max(abs(p.x), abs(p.y) * 2.2), 0.42);\n' +
            '  if (al * vA < 0.01) discard; gl_FragColor = vec4(vC * light, al * vA); }',
          transparent: true, depthWrite: false,
        });
        const o = new THREE.Points(g, mat);
        o.frustumCulled = false; mat.visible = false; // (by its material: the zone resets .visible)
        zone.group.add(o);
        return o;
      };
      const breath = pts(48, true), litter = pts(110, false);
      breath.name = 'cold_breath'; litter.name = 'wind_litter';
      const puffs = [];
      for (let i = 0; i < 48; i++) puffs.push({ t: 9, x: 0, y: 0, z: 0, vx: 0, vz: 0 });
      const scraps = [];
      for (let i = 0; i < 110; i++) {
        const leaf = r() < 0.55, c = leaf ? [0.42 + r() * 0.25, 0.3 + r() * 0.15, 0.12] : [0.8 + r() * 0.15, 0.78 + r() * 0.15, 0.7 + r() * 0.12];
        scraps.push({ x: r() * BOX * 2, z: r() * BOX * 2, ph: r() * 6.28, sp: 0.6 + r() * 0.8, s: leaf ? 0.12 + r() * 0.06 : 0.16 + r() * 0.1 });
        litter.geometry.attributes.col.array.set(c, i * 3);
        litter.geometry.attributes.s.array[i] = scraps[i].s;
      }
      litter.geometry.attributes.col.needsUpdate = true; litter.geometry.attributes.s.needsUpdate = true;
      let breathers = [], findT = 0;
      const ring = [];
      for (let i = 0; i < RINGS; i++) ring.push({ x: 0, z: 0, t: r() * 0.6, life: 0.45 + r() * 0.25, s: 0.18 + r() * 0.2 });
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
      const outside = (x, z) => { const rm = zone.roomAt(x, z); return (!rm || rm.exterior) && (!zone.walkable || zone.walkable(x, z)); };
      const st = { lines, rings, pads, dust, seed, pos, fall: 0, wetness: 0, padCell: null, drift: 0 };
      zone.weather = st;
      const placePads = (cx, cz) => {
        const C = 9, i0 = Math.floor(cx / C), j0 = Math.floor(cz / C);
        let n = 0;
        for (let i = i0 - 5; i <= i0 + 5 && n < PADS; i++) for (let j = j0 - 5; j <= j0 + 5 && n < PADS; j++) {
          const h = U.rng('pud:' + i + ':' + j);
          if (h() > 0.55) continue;
          const x = (i + 0.15 + h() * 0.7) * C, z = (j + 0.15 + h() * 0.7) * C;
          if (!outside(x, z)) continue;
          const w = 0.9 + h() * 2.2, l = w * (0.5 + h() * 0.6);
          m4.compose(v3.set(x, 0.045, z), q4.setFromAxisAngle(s3.set(0, 1, 0), h() * 6.28), s3.set(w, 1, l));
          pads.setMatrixAt(n++, m4);
        }
        pads.count = n;
        pads.instanceMatrix.needsUpdate = true;
      };
      return {
        update(dt) {
          const k = W.now(), P = DV.Player, room = zone.roomAt(P.x, P.z);
          const cam = DV.Game && DV.Game.camera;
          const cx = cam ? cam.position.x : P.x, cz = cam ? cam.position.z : P.z;
          const out = (!room || room.exterior) && !(DV.Dev && DV.Dev.on() && DV.Dev.flags.noStreet);
          W.storm(dt, k, out);
          const dk = W.dustNow();
          dust.visible = out && dk > 0.02;
          if (dust.visible) {
            const wd = DV.Wildlife && DV.Wildlife.wind ? DV.Wildlife.wind.dir : [0.94, 0.34];
            st.drift += dt * (5 + 9 * dk);
            const n = Math.floor(DN * Math.min(1, 0.3 + dk));
            for (let i = 0; i < n; i++) {
              const sx = dseed[i * 3], sy = dseed[i * 3 + 1], sz = dseed[i * 3 + 2];
              const x = cx + ((((sx + wd[0] * st.drift - cx) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
              const z = cz + ((((sz + wd[1] * st.drift - cz) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
              dpos[i * 3] = x; dpos[i * 3 + 1] = sy + Math.sin(st.drift * 0.7 + i) * 0.35; dpos[i * 3 + 2] = z;
            }
            dg.attributes.position.needsUpdate = true;
            dg.setDrawRange(0, n);
            dmat.opacity = 0.18 + 0.4 * dk;
          }
          // ---- breath, when it's cold: yours, and the people's round you, a puff every few seconds ----
          const cold = W.coldNow(), h = window.innerHeight || 720;
          breath.material.visible = out && cold > 0.15;
          if (breath.material.visible) {
            findT -= dt;
            if (findT <= 0) {
              findT = 0.4;
              const life = zone.streetLife, near = [{ o: DV.Player, y: () => DV.Player.y + 1.55, ph: 0 }];
              if (life && life.peds) for (const p of life.peds) if (Math.hypot(p.x - cx, p.z - cz) < 22) near.push({ o: p, y: () => (p.headY ? p.headY() : 1.6) - 0.08, ph: (p.lineK || 0) * 0.37 });
              breathers = near.slice(0, 12);
            }
            st.bt = (st.bt || 0) + dt; const T0 = st.bt; // (game time: puffs keep pace with the clock)
            for (const b of breathers) {
              const cyc = (T0 + b.ph * 2.6) % 2.6;
              if (b.last !== undefined && cyc < b.last) {
                const q = puffs.find((x) => x.t >= 1.4);
                if (q) { const a = b.o.rot || 0; Object.assign(q, { t: 0, x: b.o.x + Math.sin(a) * 0.22, y: b.y(), z: b.o.z + Math.cos(a) * 0.22, vx: Math.sin(a) * 0.4, vz: Math.cos(a) * 0.4 }); }
              }
              b.last = cyc;
            }
            const bp = breath.geometry.attributes.position.array, ba = breath.geometry.attributes.a.array, bs = breath.geometry.attributes.s.array;
            let live = 0;
            puffs.forEach((q, i) => {
              q.t += dt;
              const u = q.t / 1.4;
              if (u >= 1) { ba[i] = 0; return; }
              live++;
              bp[i * 3] = q.x + q.vx * q.t; bp[i * 3 + 1] = q.y + q.t * 0.12; bp[i * 3 + 2] = q.z + q.vz * q.t;
              ba[i] = (0.16 + 0.22 * cold) * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u); bs[i] = 0.12 + u * 0.5;
            });
            for (const k of ['position', 'a', 's']) breath.geometry.attributes[k].needsUpdate = true;
            breath.material.visible = live > 0; // (no draw between breaths)
            breath.material.uniforms.scale.value = h * 0.9;
            breath.material.uniforms.light.value = 0.5 + 0.5 * (DV.World.todLight || 1);
          }
          // ---- litter, when it's windy: leaves and scraps of paper skittering along the street ----
          const wind = DV.Wildlife && DV.Wildlife.wind ? DV.Wildlife.wind : { strength: W.windNow(), dir: [0.94, 0.34] };
          const wk = U.clamp((W.windNow() - 0.4) / 0.4, 0, 1);
          litter.material.visible = out && wk > 0.01;
          if (litter.material.visible) {
            const lp = litter.geometry.attributes.position.array, la = litter.geometry.attributes.a.array, gust = wind.strength;
            st.blow = (st.blow || 0) + dt * (1.5 + 6 * gust);
            scraps.forEach((q, i) => {
              const d = st.blow * q.sp;
              const x = cx + ((((q.x + wind.dir[0] * d - cx) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
              const z = cz + ((((q.z + wind.dir[1] * d - cz) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
              q.ph += dt * (2 + 6 * gust) * q.sp;
              lp[i * 3] = x + Math.sin(q.ph * 0.7) * 0.3; lp[i * 3 + 1] = 0.04 + Math.abs(Math.sin(q.ph)) * (0.1 + 0.9 * gust * q.sp); lp[i * 3 + 2] = z + Math.cos(q.ph * 0.5) * 0.3;
              la[i] = i < 110 * (0.35 + 0.65 * wk) && outside(x, z) ? 0.9 : 0;
            });
            litter.geometry.attributes.position.needsUpdate = true; litter.geometry.attributes.a.needsUpdate = true;
            litter.material.uniforms.scale.value = h * 0.9;
            litter.material.uniforms.light.value = 0.35 + 0.65 * (DV.World.todLight || 1);
          }
          // the streets get wet fast and dry slowly (about half an hour of the clock)
          const mins = (dt * (DV.Clock && DV.Clock.scale ? DV.Clock.scale() : 60)) / 60;
          st.wetness = k > st.wetness ? Math.min(k, st.wetness + mins / 6) : Math.max(k, st.wetness - mins / 30);
          pads.visible = out && st.wetness > 0.02;
          if (pads.visible) {
            const cell = Math.floor(cx / 18) + ':' + Math.floor(cz / 18);
            if (cell !== st.padCell) { st.padCell = cell; placePads(cx, cz); }
            const pu = padMat.uniforms;
            pu.wet.value = st.wetness;
            // (the sky in them: its horizon, a little brighter than the street round them)
            const sky = DV.World.sky && DV.World.sky.userData.dome.material.uniforms;
            if (sky) pu.sky.value.copy(sky.horizon.value).multiplyScalar(1.2);
          }
          const show = k > 0.02 && out;
          lines.visible = show;
          rings.visible = show;
          if (!show) return;
          // the rings: each one grows and fades where a drop hit, and is dropped again somewhere near
          const nr = Math.max(1, Math.floor(RINGS * k));
          let live = 0;
          for (let i = 0; i < nr; i++) {
            const g = ring[i];
            g.t += dt;
            if (g.t >= g.life) {
              g.t = 0;
              const a = Math.random() * 6.283, d = 1 + Math.sqrt(Math.random()) * 16;
              g.x = cx + Math.cos(a) * d; g.z = cz + Math.sin(a) * d;
              g.ok = outside(g.x, g.z);
            }
            if (!g.ok) continue;
            const u = g.t / g.life, sc = g.s * (0.3 + u * 1.7);
            m4.compose(v3.set(g.x, 0.055, g.z), q4.identity(), s3.set(sc, 1, sc));
            rings.setMatrixAt(live++, m4);
          }
          rings.count = live;
          rings.instanceMatrix.needsUpdate = true;
          rings.material.opacity = 0.35 + 0.25 * k;
          st.fall = (st.fall + dt * 17) % H;
          const n = Math.floor(N * k);
          for (let i = 0; i < n; i++) {
            // each streak falls through the box round the camera and wraps (slanting a little with the wind)
            let y = seed[i * 3 + 1] - st.fall;
            if (y < 0) y += H;
            const sl = 0.06 + 0.3 * wind.strength * W.windNow(), sx = wind.dir[0] * sl, sz = wind.dir[1] * sl; // (slanting with the wind)
            const x = cx + ((((seed[i * 3] + y * sx * 2 - cx) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
            const z = cz + ((((seed[i * 3 + 2] + y * sz * 2 - cz) % (BOX * 2)) + BOX * 3) % (BOX * 2)) - BOX;
            const o = i * 6;
            pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
            pos[o + 3] = x - sx * 0.75; pos[o + 4] = y + 0.75; pos[o + 5] = z - sz * 0.75;
          }
          g.attributes.position.needsUpdate = true;
          g.setDrawRange(0, n * 2);
          mat.opacity = 0.3 + 0.3 * k;
        },
      };
    },
  };
  DV.Weather = W;
})();
