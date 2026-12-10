/* =============================================================================
   The picture: one pass over the finished frame.

   The scene is drawn to a target the size of the canvas (with its depth), then
   onto the screen through a single shader. Always (the Film look): a soft glow
   round anything bright, a filmic tone curve and the film's grade (a little
   cold in the shadows, warm in the light, not quite all the colour), a
   vignette and a fine grain.

   And with the Shader pack on, from the depth of every pixel:
   - shadowed corners: ambient occlusion where walls meet floors, under benches,
     between bodies in a crowd, faded out with distance;
   - light shafts: the sun through the gaps between the towers, gathered from
     where the open sky shows (the depth buffer's empty there);
   - a wider bloom, and a touch of sharpening on what's in focus;
   - the hour in the grade: gold low in the sun, blue after dark;
   - wet streets: in the rain the ground's a mirror in places (puddles that
     stay put on the paving), reflecting what's on screen, the sky where not;
   - depth of field: the far distance softened in play; in a conversation the
     background behind whoever you're talking to.

   Still one draw call. Off in Settings (Film look / Shader pack).
============================================================================= */
(function () {
  'use strict';
  const DV = window.DV;
  const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const FRAG = [
    'uniform sampler2D tex; uniform sampler2D dtex; uniform vec2 px; uniform float time; uniform float grain; uniform float glowAmt; uniform float vig;',
    'uniform float full; uniform mat4 proj; uniform mat4 projInv; uniform mat4 viewInv;',
    'uniform vec2 sunUv; uniform float sunVis; uniform vec3 sunCol; uniform float aoAmt; uniform vec3 dof; uniform float wet; uniform vec3 grade; uniform float sharp;',
    'uniform vec3 sunV; uniform float sunUp; uniform float shadowAmt; uniform float hazeAmt;',
    'uniform sampler2D sm; uniform mat4 sunMat; uniform float smPx; uniform float smAmt;',
    'uniform float flash; uniform float waterOn; uniform float waterX; uniform float waterY;',
    'varying vec2 vUv;',
    'float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }',
    'float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    // (interleaved gradient noise: a dither that doesn't crawl)
    'float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }',
    'float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(rnd(i), rnd(i + vec2(1.0, 0.0)), f.x), mix(rnd(i + vec2(0.0, 1.0)), rnd(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'vec3 vpos(vec2 uv) { float d = texture2D(dtex, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }',
    // the sun's shadow map: is this point (view space) behind something, as the sun sees it? Nine taps for
    // a soft edge, faded out toward the edges of the square it covers
    'float smShadow(vec3 P, float ndl) {',
    '  vec4 lp = sunMat * vec4(P, 1.0); vec3 q = lp.xyz / lp.w * 0.5 + 0.5;',
    '  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0) return 0.0;',
    '  float fade = smoothstep(0.0, 0.1, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));',
    '  float bias = 0.0006 + 0.0018 * (1.0 - clamp(ndl, 0.0, 1.0)), s = 0.0;',
    '  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += step(texture2D(sm, q.xy + vec2(float(i), float(j)) * smPx * 1.25).x + bias, q.z);',
    '  return s / 9.0 * fade;',
    '}',
    'void main() {',
    '  vec3 c = texture2D(tex, vUv).rgb;',
    '  float d0 = texture2D(dtex, vUv).x, sky = step(0.99999, d0);',
    '  vec3 P = vpos(vUv);',
    '  vec3 N = normalize(cross(dFdx(P), dFdy(P)));', // (out here: derivatives only hold outside the branches)
    '  float dist = -P.z, jit = ign(gl_FragCoord.xy);',
    // the glow (what's bright round about, gathered in rings) and two blurs for the depth of field
    '  vec3 g = vec3(0.0), b1 = vec3(0.0), b2 = vec3(0.0);',
    '  for (int i = 0; i < 8; i++) {',
    '    float a = float(i) * 0.7854 + 0.39;',
    '    vec2 o = vec2(cos(a), sin(a)) * px;',
    '    vec3 s1 = texture2D(tex, vUv + o * 2.0).rgb, s2 = texture2D(tex, vUv + o * 6.0).rgb;',
    '    b1 += s1; b2 += s2;',
    '    g += max(s1 - 0.72, 0.0) * 0.6 + max(s2 - 0.72, 0.0) * 0.4;',
    '    if (full > 0.5) { vec3 s3 = texture2D(tex, vUv + o * 15.0).rgb; g += max(s3 - 0.66, 0.0) * 0.45; }',
    '  }',
    '  b1 /= 8.0; b2 /= 8.0;',
    '  if (full > 0.5) {',
    // depth of field: soften by distance (from where it starts to where it's full)
    '    float coc = dof.z * smoothstep(dof.x, dof.y, sky > 0.5 ? 1e4 : dist);',
    '    c = mix(c + (c - b1) * sharp * (1.0 - sky), mix(b1, b2, smoothstep(0.3, 1.0, coc)), coc);',
    // shadowed corners: a ring of samples round each pixel, how much of it stands over it
    '    if (sky < 0.5 && dist < 80.0 && aoAmt > 0.0) {',
    '      float R = 0.7;',
    '      vec2 rad = clamp(vec2(proj[0][0], proj[1][1]) * R / dist * 0.5, px * 3.0, px * 70.0);',
    // (the ring turned by a 4 x 4 pattern, not by noise: noise with no blur after it is a stipple)
    '      vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);',
    '      float ord = (cell.x * 4.0 + mod(cell.y * 3.0 + cell.x, 4.0)) / 16.0;',
    '      float ao = 0.0, ang = ord * 6.2832;',
    '      for (int i = 0; i < 10; i++) {',
    '        float t = (float(i) + 0.5 + ord * 0.5) / 10.5, a = ang + float(i) * 2.39996;',
    '        vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * rad * t) - P;',
    '        float l = length(v);',
    '        ao += max(0.0, dot(v, N) / max(l, 1e-3) - 0.12) * (1.0 - smoothstep(R, R * 2.2, l));',
    '      }',
    '      ao = smoothstep(0.08, 0.9, clamp(ao / 10.0 * 2.2, 0.0, 1.0)) * (1.0 - smoothstep(45.0, 80.0, dist));',
    '      c *= 1.0 - aoAmt * ao;',
    '    }',
    // wet streets: the ground a mirror in the rain, more so in the puddles (they keep to the paving)
    // (and the lake, always: the skyline, the wheel and the pier upside down in it, shivering with the waves)
    '    if ((wet > 0.01 || waterOn > 0.5) && sky < 0.5 && dist < 240.0) {',
    '      vec3 Nw = normalize((viewInv * vec4(N, 0.0)).xyz);',
    '      if (Nw.y > 0.9) {',
    '        vec3 W = (viewInv * vec4(P, 1.0)).xyz;',
    '        float puddle = smoothstep(0.5, 0.68, vnoise(W.xz * 0.32) * 0.7 + vnoise(W.xz * 1.4) * 0.3);',
    '        float lake = waterOn * step(waterX, W.x) * step(abs(W.y - waterY), 0.25);',
    '        float k = max(wet * mix(0.5, 1.0, puddle) * (1.0 - smoothstep(40.0, 70.0, dist)), lake * 0.9 * (1.0 - smoothstep(160.0, 240.0, dist)));',
    '        vec3 Rr = reflect(normalize(P), N), Q = P; float st = (lake > 0.5 ? 1.2 : 0.2) + jit * 0.15;',
    '        vec2 hit = vec2(-1.0), last = vUv;',
    '        for (int i = 0; i < 18; i++) {',
    '          Q += Rr * st; st *= 1.28;',
    '          vec4 cl = proj * vec4(Q, 1.0); vec2 uv = cl.xy / cl.w * 0.5 + 0.5;',
    '          if (cl.w <= 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;',
    '          last = uv;',
    '          float sz = vpos(uv).z;',
    '          if (sz > Q.z && sz - Q.z < st * 3.0) { hit = uv; break; }',
    '        }',
    '        vec2 rip = lake * vec2(vnoise(W.xz * 0.9 + vec2(time * 0.7, 0.0)) - 0.5, vnoise(W.zx * 1.1 - vec2(0.0, time * 0.6)) - 0.5) * 0.012;',
    '        if (hit.x >= 0.0) hit = clamp(hit + rip, 0.001, 0.999);',
    '        vec3 rc = hit.x >= 0.0 ? texture2D(tex, hit).rgb : texture2D(tex, last).rgb * step(0.99999, texture2D(dtex, last).x);',
    '        vec2 e = hit.x >= 0.0 ? hit : last;',
    '        float edge = smoothstep(0.0, 0.08, min(min(e.x, 1.0 - e.x), min(e.y, 1.0 - e.y)));',
    '        float fres = 0.25 + 0.75 * pow(1.0 - max(dot(-normalize(P), N), 0.0), 4.0);',
    '        c = mix(c * (1.0 - 0.35 * k * (1.0 - lake)), rc * mix(1.1, 0.85, lake), k * fres * 0.85 * edge * (hit.x >= 0.0 || lake < 0.5 ? 1.0 : 0.0));',
    '      }',
    '    }',
    // the sun's shadows, close up: from each lit pixel a short march toward the sun through what's on
    // screen; anything standing in the way (a car, a bench, a lamp post, someone, the foot of a wall) shades it
    "    if ((shadowAmt > 0.0 || smAmt > 0.0) && sunUp > 0.01 && sky < 0.5 && dist < 120.0) {",
    // (a surface the sun only grazes shades over smoothly instead: marched, it would shadow itself in stripes)
    "      float ndl = dot(N, sunV), sh = smoothstep(0.22, -0.15, ndl) * 0.55;",
    // (with the shadow map on it does the work, near and far, and the march isn't needed: on far paving it
    // catches its own surface in stripes)
    "      float cR = smAmt > 0.0 ? 0.0 : 60.0;",
    "      if (ndl > 0.1 && shadowAmt > 0.0 && dist < cR) {",
    "        float bias = 0.06 + dist * 0.006 + dist * 0.012 * (1.0 - abs(dot(N, -normalize(P))));",
    // (how far behind the surface each step is, as a ramp, not a yes or no: yes-or-no comes out as a stipple
    // where a step lands on a thin edge in one pixel and misses it in the next)
    "        vec3 Q = P + N * bias; float st = 0.15, hit = 0.0;",
    "        for (int i = 0; i < 16; i++) {",
    "          Q += sunV * st; st *= 1.18;",
    "          vec4 cl = proj * vec4(Q, 1.0); vec2 uv = cl.xy / cl.w * 0.5 + 0.5;",
    "          if (cl.w <= 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;",
    "          float dz = vpos(uv).z - Q.z, th = 1.2 + st * 2.0;",
    "          hit = max(hit, smoothstep(bias, bias + 0.35 + st, dz) * (1.0 - smoothstep(th, th * 1.6, dz)));",
    "        }",
    "        sh = max(sh, hit * smoothstep(0.1, 0.3, ndl) * (1.0 - smoothstep(cR * 0.6, cR, dist)));",
    "      }",
    // (and further off, and for whatever's off the screen, the shadow map: a building's shadow across the street)
    "      if (smAmt > 0.0 && ndl > 0.0) sh = max(sh, smShadow(P + N * (0.05 + dist * 0.004), ndl) * smoothstep(0.0, 0.2, ndl));",
    "      c *= 1.0 - max(shadowAmt, smAmt) * sunUp * sh * (1.0 - smoothstep(80.0, 120.0, dist));",
    "    }",
    // the air toward the sun: the far distance glows its colour
    "    if (hazeAmt > 0.0 && sunUp > 0.01) {",
    "      float haze = 1.0 - exp(-(sky > 0.5 ? 400.0 : dist) / 260.0);",
    "      c += sunCol * pow(max(dot(normalize(P), sunV), 0.0), 6.0) * haze * sunUp * 0.4 * hazeAmt;",
    "    }",
    // light shafts: march toward the sun, counting the open sky on the way
    '    if (sunVis > 0.001) {',
    '      vec2 dl = (sunUv - vUv) / 24.0, uv = vUv + dl * jit; float acc = 0.0, w = 1.0, ws = 0.0;',
    '      for (int i = 0; i < 24; i++) { uv += dl; acc += step(0.99999, texture2D(dtex, clamp(uv, 0.001, 0.999)).x) * w; ws += w; w *= 0.94; }',
    '      float fall = 1.0 - smoothstep(0.0, 0.75, length((vUv - sunUv) * vec2(px.y / px.x, 1.0)));',
    '      c += sunCol * (acc / ws) * fall * fall * sunVis * 0.8 * (1.0 - 0.5 * sky);',
    '    }',
    '  }',
    '  c += g * glowAmt / 8.0 * 2.2;',
    // (lightning: everything lit at once, cold, for a moment)
    '  c = mix(c, c * 1.7 + vec3(0.05, 0.06, 0.08), flash * 0.55);',
    // the curve: a soft toe and shoulder (the blacks deep, the whites not clipped hard)
    '  c = mix(c, smoothstep(vec3(-0.03), vec3(1.06), c), 0.75);',
    // the grade: shadows to steel, lights to warm; a little colour taken out; and the hour's own tint
    '  float l = luma(c);',
    '  c = mix(c, c * vec3(0.93, 0.99, 1.06), (1.0 - smoothstep(0.0, 0.45, l)) * 0.7);',
    '  c = mix(c, c * vec3(1.05, 1.01, 0.94), smoothstep(0.5, 1.0, l) * 0.6);',
    '  c = mix(vec3(l), c, 0.9 + 0.2 * full);',
    '  c = mix(c, c * c * (3.0 - 2.0 * c), 0.18 * full);',
    '  c *= mix(vec3(1.0), grade, full);',
    // the vignette and the grain
    '  vec2 q = vUv - 0.5;',
    '  c *= 1.0 - vig * smoothstep(0.25, 0.85, dot(q, q) * 2.2);',
    '  c += (rnd(vUv * 911.0 + fract(time) * 37.0) - 0.5) * grain;',
    '  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);',
    '}',
  ].join('\n');

  const V = new THREE.Vector3(), F = new THREE.Vector3();
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const Post = {
    rt: null, quad: null, scene: null, cam: null, t: 0, focus: 6,
    on() { return DV.Settings.get('filmLook') !== false; },
    // (the level's flags: DV.Gfx, js/engine/gfx.js)
    fx() { return DV.Gfx ? DV.Gfx.flags() : { pack: DV.Settings.get('shaderPack') !== false, ao: 1, shadows: 1, ssr: 1, rays: 1, haze: 1, dof: 1 }; },
    full() { return this.fx().pack; },
    ensure(renderer) {
      const s = renderer.getDrawingBufferSize(new THREE.Vector2());
      if (!this.rt) {
        // (the depth as a texture the pass can read: 24-bit with a stencil, as drawing straight to the
        // screen gets; with a 16-bit one the ground and everything a metre above it fight for the same pixels)
        this.rt = new THREE.WebGLRenderTarget(s.x, s.y, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, stencilBuffer: true });
        const dt = new THREE.DepthTexture(s.x, s.y, THREE.UnsignedInt248Type);
        dt.format = THREE.DepthStencilFormat;
        this.rt.depthTexture = dt;
        this.mat = new THREE.ShaderMaterial({
          uniforms: {
            tex: { value: this.rt.texture }, dtex: { value: dt }, px: { value: new THREE.Vector2(1 / s.x, 1 / s.y) }, time: { value: 0 }, grain: { value: 0.035 }, glowAmt: { value: 1 }, vig: { value: 0.32 },
            full: { value: 1 }, proj: { value: new THREE.Matrix4() }, projInv: { value: new THREE.Matrix4() }, viewInv: { value: new THREE.Matrix4() },
            sunUv: { value: new THREE.Vector2(0.5, 0.8) }, sunVis: { value: 0 }, sunCol: { value: new THREE.Color(1, 0.9, 0.75) },
            aoAmt: { value: 0.8 }, dof: { value: new THREE.Vector3(80, 260, 0.35) }, wet: { value: 0 }, grade: { value: new THREE.Vector3(1, 1, 1) }, sharp: { value: 0.35 },
            sunV: { value: new THREE.Vector3(0, 1, 0) }, sunUp: { value: 0 }, shadowAmt: { value: 0.5 }, hazeAmt: { value: 1 },
            sm: { value: null }, sunMat: { value: new THREE.Matrix4() }, smPx: { value: 1 / 1024 }, smAmt: { value: 0 }, flash: { value: 0 }, waterOn: { value: 0 }, waterX: { value: 1e5 }, waterY: { value: 0 },
          },
          vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
          extensions: { derivatives: true },
        });
        this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
        this.quad.frustumCulled = false;
        this.scene = new THREE.Scene();
        this.scene.add(this.quad);
        this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      } else if (this.rt.width !== s.x || this.rt.height !== s.y) {
        this.rt.setSize(s.x, s.y);
        this.mat.uniforms.px.value.set(1 / s.x, 1 / s.y);
      }
    },
    // what the shader pack needs to know this frame: the camera, the sun, the weather, the hour, the focus
    frame(camera) {
      // (its own clock: the game's frame time is capped, and the fades here are for the eye)
      const now = performance.now(), dt = Math.min(0.5, this.last ? (now - this.last) / 1000 : 0.016); this.last = now;
      const u = this.mat.uniforms, fx = this.fx(), full = fx.pack;
      u.full.value = full ? 1 : 0;
      if (!full) return;
      u.proj.value.copy(camera.projectionMatrix);
      u.projInv.value.copy(camera.projectionMatrixInverse);
      u.viewInv.value.copy(camera.matrixWorld);
      const W = DV.World, zone = W && W.current, def = (zone && zone.def) || {};
      const outdoors = !!def.timeOfDay && !def.underground && W.sky && W.sky.visible;
      this.outdoors = outdoors && !(zone.roomAt && (() => { const r = zone.roomAt(camera.position.x, camera.position.z); return r && !r.exterior; })());
      // the sun: where it is on screen, and whether there's any of it to see
      let vis = 0, up = 0;
      if (outdoors) {
        const su = W.sky.userData.dome.material.uniforms, sd = V.copy(su.sunDir.value).normalize();
        u.sunV.value.copy(sd).transformDirection(camera.matrixWorldInverse);
        this.sunW = (this.sunW || new THREE.Vector3()).copy(sd);
        camera.getWorldDirection(F);
        const facing = sd.dot(F), elev = sd.y;
        const wet = DV.Weather ? DV.Weather.now() : 0, dust = DV.Weather && DV.Weather.dustNow ? DV.Weather.dustNow() : 0;
        up = sstep(-0.02, 0.12, elev) * (1 - 0.75 * wet) * (1 - 0.5 * dust);
        vis = sstep(0.0, 0.45, facing) * up * (1 - 0.4 * wet);
        if (vis > 0) {
          V.copy(sd).multiplyScalar(100).add(camera.position).project(camera);
          u.sunUv.value.set(V.x * 0.5 + 0.5, V.y * 0.5 + 0.5);
          // (warmer and stronger low in the sky)
          u.sunCol.value.copy(su.sunCol.value).multiply(new THREE.Color(1, 0.92 + 0.08 * sstep(0, 0.5, elev), 0.75 + 0.25 * sstep(0, 0.5, elev)));
        }
        // the hour in the grade: gold when the sun's low, blue at night
        const gold = Math.max(0, 1 - Math.abs(elev - 0.1) / 0.22), night = sstep(0.0, -0.25, elev);
        u.grade.value.set(1 + 0.07 * gold - 0.1 * night, 1 - 0.01 * gold - 0.04 * night, 1 - 0.12 * gold + 0.08 * night);
        // (only the ground out of doors gets wet)
        const room = zone.roomAt ? zone.roomAt(camera.position.x, camera.position.z) : null;
        u.wet.value = room && !room.exterior || !fx.ssr ? 0 : wet;
      } else {
        u.grade.value.set(1, 1, 1);
        u.wet.value = 0;
      }
      u.sunVis.value += (vis * fx.rays - u.sunVis.value) * Math.min(1, dt * 4);
      u.flash.value = outdoors && DV.Weather ? DV.Weather.flash : 0;
      // the lake, if there is one here (its near edge and its level)
      if (zone && zone._lake === undefined) zone._lake = (zone.group && zone.group.getObjectByName('water')) || null;
      const lk = zone && zone._lake;
      if (lk && fx.ssr && outdoors) { if (!lk.geometry.boundingBox) lk.geometry.computeBoundingBox(); u.waterOn.value = 1; u.waterX.value = lk.position.x + lk.geometry.boundingBox.min.x; u.waterY.value = lk.position.y; } else u.waterOn.value = 0;
      u.aoAmt.value = fx.ao ? 0.8 : 0; u.shadowAmt.value = fx.shadows ? 0.5 : 0; u.hazeAmt.value = fx.haze ? 1 : 0;
      // (the sun's shadows only where it reaches: not in a room inside)
      const inRoom = zone && zone.roomAt && (() => { const r = zone.roomAt(camera.position.x, camera.position.z); return r && !r.exterior; })();
      u.sunUp.value += ((inRoom ? 0 : up) - u.sunUp.value) * Math.min(1, dt * 4);
      // the focus: whoever you're talking to in a conversation, the far distance in play
      const rig = DV.Game && DV.Game.rig;
      const talk = rig && (rig.mode === 'dialogue' || rig.mode === 'shot');
      const fd = rig && rig.look ? camera.position.distanceTo(rig.look) : 6;
      this.focus += (fd - this.focus) * Math.min(1, dt * 5);
      if (talk) u.dof.value.set(this.focus + 1.5, this.focus + 14, 0.85);
      else if (rig && rig.mode === 'fps') u.dof.value.set(90, 300, 0.25);
      else u.dof.value.set(Math.max(60, this.focus * 4), 260, 0.35);
      if (!fx.dof) u.dof.value.z = 0;
    },
    // the sun's shadow map: the scene's depth as the sun sees it, over a square round you (and a little
    // ahead), every frame there's sun to cast it; read back by the pass above. Only what's solid casts: not
    // the sky, the glows, the rain, the glass
    shadowPass(renderer, scene, camera) {
      const u = this.mat.uniforms, fx = this.fx();
      const want = full() && fx.shadowMap > 0 && this.outdoors && u.sunUp.value > 0.05 && this.sunW;
      function full() { return fx.pack; }
      u.smAmt.value = want ? 0.55 : 0;
      if (!want) return;
      const size = fx.shadowMap > 1 ? 2048 : 1024, R = fx.shadowMap > 1 ? 70 : 45;
      if (!this.sm || this.sm.width !== size) {
        if (this.sm) this.sm.dispose();
        this.sm = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false });
        this.sm.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
        this.smCam = new THREE.OrthographicCamera(-R, R, R, -R, 1, 600);
        this.smMat = new THREE.MeshBasicMaterial({ colorWrite: false });
        u.sm.value = this.sm.depthTexture;
        u.smPx.value = 1 / size;
      }
      const cam = this.smCam, sd = this.sunW;
      cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R;
      // centred a little ahead of you (that's where you're looking), snapped to whole texels so the edges don't crawl
      camera.getWorldDirection(F); F.y = 0; if (F.lengthSq() > 1e-6) F.normalize();
      const P = DV.Player, cx = (P ? P.x : camera.position.x) + F.x * R * 0.35, cz = (P ? P.z : camera.position.z) + F.z * R * 0.35;
      cam.position.set(cx + sd.x * 300, sd.y * 300, cz + sd.z * 300);
      cam.up.set(0, 1, 0); if (Math.abs(sd.y) > 0.99) cam.up.set(0, 0, 1);
      cam.lookAt(cx, 0, cz);
      cam.updateMatrixWorld();
      const tex = (2 * R) / size; V.set(cx, 0, cz).applyMatrix4(cam.matrixWorldInverse);
      const ox = V.x - Math.round(V.x / tex) * tex, oy = V.y - Math.round(V.y / tex) * tex;
      cam.left = -R + ox; cam.right = R + ox; cam.top = R + oy; cam.bottom = -R + oy;
      cam.updateProjectionMatrix();
      // what doesn't cast (looked up again every couple of seconds: things come and go)
      this.smT = (this.smT || 0) - 1;
      if (this.smT <= 0 || !this.nocast) {
        this.smT = 90; this.nocast = []; this.chars = []; this.smalls = [];
        scene.traverse((o) => {
          const m = o.material;
          // (nor the ground itself: nothing's under it to shade)
          if (o.name === 'sky' || /^city_ground|^gate_road|^farm_far|^water$/.test(o.name) || o.isPoints || o.isSprite || o.isLine || (m && !Array.isArray(m) && (m.transparent || m.blending === THREE.AdditiveBlending || m.depthWrite === false))) this.nocast.push(o);
          else if (o.name === 'character') this.chars.push(o);
          // (and small things: a shadow a pixel or two across, once they're any way off)
          else if (o.isMesh && o.geometry && !o.parent.isScene && o.parent.name !== 'static') {
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
            const bs = o.geometry.boundingSphere;
            if (bs && bs.radius < 0.6) this.smalls.push(o);
          }
        });
      }
      const hid = [];
      for (const o of this.nocast) if (o.visible) { o.visible = false; hid.push(o); }
      // people further off than 20 m: a shadow of a few pixels, and their own blob shadow is there anyway
      const px = P ? P.x : camera.position.x, pz = P ? P.z : camera.position.z;
      for (const o of this.chars) if (o.visible && Math.hypot(o.position.x - px, o.position.z - pz) > 20) { o.visible = false; hid.push(o); }
      for (const o of this.smalls) { if (!o.visible) continue; o.getWorldPosition(V); if (Math.hypot(V.x - px, V.z - pz) > 15) { o.visible = false; hid.push(o); } }
      const bg = scene.background; scene.background = null;
      scene.overrideMaterial = this.smMat;
      renderer.setRenderTarget(this.sm);
      renderer.clear();
      renderer.render(scene, cam);
      scene.overrideMaterial = null;
      scene.background = bg;
      for (const o of hid) o.visible = true;
      // from the camera's view space to the sun's: what the pass needs
      u.sunMat.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(camera.matrixWorld);
    },
    // draw the frame (with the film look, or plain)
    render(renderer, scene, camera, dt) {
      renderer.info.reset();
      if (!this.on()) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      this.ensure(renderer);
      this.t += dt || 0;
      this.mat.uniforms.time.value = this.t;
      this.shadowPass(renderer, scene, camera);
      const c0 = renderer.info.render.calls;
      renderer.setRenderTarget(this.rt);
      renderer.render(scene, camera);
      this.stats = { main: renderer.info.render.calls - c0, shadow: c0 };
      this.frame(camera);
      renderer.setRenderTarget(null);
      renderer.render(this.scene, this.cam);
    },
  };
  DV.Post = Post;
})();
