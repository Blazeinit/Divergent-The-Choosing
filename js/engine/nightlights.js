/* ==========================================================================
   OATHBOUND — the city's light at night. What the lamps and the windows do
   to the street round them once it's dark:
     the beams   a soft cone of light under every street lamp near you, faint
                 on a clear night, thick in fog, rain and drizzle (one draw)
     the spill   the shop windows' warm light lying on the pavement in front
                 of them, every shopfront row in the city (one mesh, one draw)
     the cars    headlights throwing a pool of light on the road ahead (one draw)
     the halos   the lamps' halos swell and their pools spread in the fog
   Nothing here is lit by day. Everything follows the lamps (DV.StreetKit
   .lampsLevel) and the weather (DV.Weather: fog, rain, dust).
     DV.NightLights.attach(zone, city)   a city zone → { update(dt) }
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;
  const BEAMS = 72, CARS = 40;
  // (each is switched on and off by its material: the zone's own showing and hiding of outdoor things sets .visible)

  // a soft-edged additive material: alpha from a vertical fade (beams) or a uv gradient (spill, headlights)
  const beamMat = () => new THREE.ShaderMaterial({
    uniforms: { amt: { value: 0 }, col: { value: new THREE.Color(1, 0.8, 0.55) } },
    vertexShader: `
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main() {
        vH = -position.y / 5.7;
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float amt; uniform vec3 col;
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main() {
        float edge = pow(abs(dot(normalize(vN), vV)), 1.6);       // (the cone's middle, not its rim)
        float fall = pow(1.0 - clamp(vH, 0.0, 1.0), 1.4) * smoothstep(0.0, 0.08, vH); // (brightest under the lamp)
        float a = amt * edge * fall;
        if (a < 0.003) discard;
        gl_FragColor = vec4(col * a, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const pavementMat = (color) => new THREE.ShaderMaterial({
    uniforms: { amt: { value: 0 }, col: { value: new THREE.Color(color) }, far: { value: 140 } },
    vertexShader: `
      attribute float k; varying vec2 vUv; varying float vK; varying float vD;
      void main() {
        vUv = uv; vK = k;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vD = length(cameraPosition.xz - w.xz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float amt; uniform vec3 col; uniform float far;
      varying vec2 vUv; varying float vK; varying float vD;
      void main() {
        // (strongest against the glass, fading out across the pavement; soft at the ends)
        float a = amt * vK * (0.25 + 0.75 * pow(1.0 - vUv.y, 0.9)) * smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x)) * (1.0 - smoothstep(far * 0.6, far, vD));
        if (a < 0.003) discard;
        gl_FragColor = vec4(col * a, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });

  const NL = {
    attach(zone, city) {
      const kit = zone.streetKit;
      // ---- the beams: an open cone hanging from each lamp head ----
      const cone = new THREE.CylinderGeometry(0.2, 2.7, 5.7, 18, 1, true);
      cone.translate(0, -2.85, 0);
      const beams = new THREE.InstancedMesh(cone, beamMat(), BEAMS);
      beams.name = 'lamp_beams'; beams.frustumCulled = false; beams.count = 0; beams.renderOrder = 4; beams.material.visible = false;
      zone.group.add(beams);
      // ---- the spill: every shopfront row's windows' light on the pavement before it ----
      const rows = (city.walk && city.walk.shopRows) || [];
      const pos = [], uv = [], kk = [];
      const D = 3.4, Y = 0.075;
      for (const R of rows) for (const [fx, fz] of R.faces) {
        // (some shops are dark tonight: the same ones every night)
        const h = Math.abs(Math.sin(R.x * 12.9898 + R.z * 78.233 + fx * 3.1 + fz * 7.7) * 43758.5453) % 1;
        if (h < 0.22) continue;
        const k = 0.55 + 0.45 * h;
        const W = fx ? R.bd : R.bw, ox = R.x + fx * (R.bw / 2 + 0.02), oz = R.z + fz * (R.bd / 2 + 0.02);
        const ax = fz ? 1 : 0, az = fx ? 1 : 0; // (along the facade)
        const P = (s, d) => [ox + ax * s + fx * d, Y, oz + az * s + fz * d];
        const q = [P(-W / 2, 0), P(W / 2, 0), P(W / 2, D), P(-W / 2, 0), P(W / 2, D), P(-W / 2, D)];
        const t = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
        for (let i = 0; i < 6; i++) { pos.push(...q[i]); uv.push(...t[i]); kk.push(k); }
      }
      let spill = null;
      if (pos.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setAttribute('k', new THREE.Float32BufferAttribute(kk, 1));
        spill = new THREE.Mesh(g, pavementMat(0xffb86a));
        spill.name = 'window_spill'; spill.frustumCulled = false; spill.renderOrder = 2; spill.material.visible = false;
        zone.group.add(spill);
      }
      // ---- the cars' headlights on the road ahead: a long soft quad each (instanced) ----
      const hq = new THREE.PlaneGeometry(1, 1); hq.rotateX(-Math.PI / 2); hq.translate(0, 0, 0.5); // (from the bumper forward)
      const hmat = pavementMat(0xfff0d0);
      hmat.vertexShader = hmat.vertexShader.replace('attribute float k;', 'float k = 1.0;').replace('vec4 w = modelMatrix * vec4(position, 1.0);', 'vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);');
      // (along the beam: uv.y 0 at the bumper, 1 far ahead; across: uv.x)
      const heads = new THREE.InstancedMesh(hq, hmat, CARS);
      heads.name = 'headlight_pools'; heads.frustumCulled = false; heads.count = 0; heads.renderOrder = 2; heads.material.visible = false;
      zone.group.add(heads);
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      const st = { at: null, beams, spill, heads };
      zone.nightLights = st;
      const M = DV.StreetKit.lampMats ? DV.StreetKit.lampMats() : null;
      const base = M ? { halo: M.halo.size } : null;
      return {
        update(dt) {
          const cam = DV.Game && DV.Game.camera; if (!cam) return;
          const cx = cam.position.x, cz = cam.position.z, room = zone.roomAt(cx, cz), out = !room || room.exterior || !!room.interior;
          const on = DV.StreetKit.lampsLevel ? DV.StreetKit.lampsLevel() : 0;
          const W = DV.Weather, wet = W ? W.now() : 0, fog = W && W.fogNow ? W.fogNow() : 0, dust = W && W.dustNow ? W.dustNow() : 0;
          const mist = U.clamp(Math.max(fog, 0.65 * wet, 0.5 * dust), 0, 1);
          // the halos swell in the fog (and the pools under the lamps spread with them)
          if (M && base) M.halo.size = base.halo * (1 + 0.9 * mist);
          // beams
          beams.material.visible = out && on > 0.02 && !!kit;
          if (beams.material.visible) {
            if (!st.at || Math.hypot(st.at[0] - cx, st.at[1] - cz) > 12) {
              st.at = [cx, cz];
              const hs = DV.StreetKit.lampHeads(kit, cx, cz, 110).sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz)).slice(0, BEAMS);
              hs.forEach(([x, y, z], i) => { m4.compose(v3.set(x, y - 0.05, z), q4.identity(), s3.set(1, 1, 1)); beams.setMatrixAt(i, m4); });
              beams.count = hs.length; beams.instanceMatrix.needsUpdate = true;
            }
            beams.material.uniforms.amt.value = on * (0.05 + 0.3 * mist);
          }
          // the windows' light on the pavement: as the shops' windows are lit (the city's lit amount, after dark)
          if (spill) {
            const lit = city.shared && city.shared.litAmt ? city.shared.litAmt.value : 1;
            spill.material.visible = out && on > 0.25 && lit > 0.05; // (properly dark, the windows lit)
            spill.material.uniforms.amt.value = on * lit * (0.55 + 0.25 * wet); // (more on a wet street)
          }
          // the headlights
          const life = zone.streetLife;
          heads.material.visible = out && on > 0.05 && !!(life && life.cars && life.shown !== false);
          if (heads.material.visible) {
            let n = 0;
            for (const c of life.cars) {
              if (n >= CARS || Math.hypot(c.x - cx, c.z - cz) > 120) continue;
              const L = c.v.length / 2, yaw = Math.atan2(c.hx, c.hz);
              m4.compose(v3.set(c.x + c.hx * L, 0.07, c.z + c.hz * L), q4.setFromAxisAngle(up, yaw), s3.set(c.v.width + 0.6, 1, 11));
              heads.setMatrixAt(n++, m4);
            }
            heads.count = n; heads.instanceMatrix.needsUpdate = true;
            heads.material.uniforms.amt.value = on * 0.5;
          }
        },
      };
    },
  };
  DV.NightLights = NL;
})();
