/* ==========================================================================
   OATHBOUND — firearms (data). Three guns and their rounds, original to
   this game: the Order's service pistol, a short carbine off a Wall rack,
   and a pump scattergun from the farms. Each one's numbers, and the way it
   handles (a profile for js/game/handling.js). The open-world gunplay is
   js/game/gunplay.js.

   Time to kill, tuned as one system (damage × rate × health):
     a civilian, 60 health        the pistol in two body shots, one to the head
     an Order officer, 100 health, the armour taking a quarter: four body shots, two to the head
     you, about 140 health        (strength and resolve add to it)
   Damage falls off with range (full to `near`, down to `floor` of it by `far`).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const W = {
    order: ['sidearm', 'carbine', 'scattergun'],
    guns: {
      sidearm: { name: 'Service Pistol', ammo: 'ammo_pistol', dmg: 34, rate: 0.2, auto: false, mag: 12, reload: 1.4, near: 20, far: 60, floor: 0.5, head: 2.0, pellets: 1, profile: 'pistol', mesh: 'pistol', sound: 'gunshot' },
      carbine: { name: 'Wall Carbine', ammo: 'ammo_rifle', dmg: 27, rate: 0.11, auto: true, mag: 30, reload: 2.2, near: 35, far: 90, floor: 0.6, head: 1.8, pellets: 1, profile: 'rifle', mesh: 'rifle', sound: 'gunshot' },
      scattergun: { name: 'Pump Scattergun', ammo: 'shells', dmg: 14, rate: 0.85, auto: false, mag: 6, reload: 2.6, near: 8, far: 25, floor: 0.2, head: 1.5, pellets: 8, pelletSpread: 0.07, profile: 'shotgun', mesh: 'rifle', sound: 'gunshot' },
    },
    // handling (js/game/handling.js's form): hip and zoomed spread, raise, bloom, a recoil climb to learn
    profiles: {
      pistol: { id: 'pistol', rev: 1, cool: 0.2, raise: 0.14, lower: 0.1, hip: { spread: 0.02 }, ads: { spread: 0.004 }, tps: { hip: { spread: 0.045 }, ads: { spread: 0.01 } },
        bloom: { perShot: 0.012, max: 0.05, settle: 0.1, rest: 0.3 }, recoil: { pattern: [[0.02, 0.0], [0.022, 0.004], [0.024, -0.004], [0.025, 0.005]], ads: 0.6, recover: 7, resetAfter: 0.5 }, kick: { pitch: 0.012, shake: 0.04 } },
      rifle: { id: 'rifle', rev: 1, cool: 0.11, raise: 0.2, lower: 0.14, hip: { spread: 0.03 }, ads: { spread: 0.003 }, tps: { hip: { spread: 0.06 }, ads: { spread: 0.008 } },
        bloom: { perShot: 0.004, max: 0.045, settle: 0.12, rest: 0.25 }, recoil: { pattern: [[0.008, 0.0], [0.009, 0.002], [0.01, 0.004], [0.011, 0.003], [0.011, -0.002], [0.012, -0.005], [0.012, -0.004], [0.013, 0.002]], ads: 0.55, recover: 5, resetAfter: 0.35 }, kick: { pitch: 0.006, shake: 0.03 } },
      shotgun: { id: 'shotgun', rev: 1, cool: 0.85, raise: 0.22, lower: 0.15, hip: { spread: 0.03 }, ads: { spread: 0.012 }, tps: { hip: { spread: 0.05 }, ads: { spread: 0.02 } },
        bloom: { perShot: 0.0, max: 0.0, settle: 1, rest: 0.1 }, recoil: { pattern: [[0.05, 0.0], [0.05, 0.01]], ads: 0.7, recover: 4, resetAfter: 1.2 }, kick: { pitch: 0.03, shake: 0.1 } },
    },
    // how much a body takes
    health: { civ: 60, order: 100, sup: 120, armour: 0.75 },
  };

  // the guns and their rounds as things you carry (sold in the city's back rooms: js/data/shops.js)
  const items = {
    sidearm: { name: 'Service Pistol', cat: 'weapon', value: 45, desc: 'The Order\'s issue pistol, the serial filed off. Twelve rounds. G draws it, R reloads, V looks down it or over your shoulder.', icon: { shape: 'bar', color: '#2a2c30' } },
    carbine: { name: 'Wall Carbine', cat: 'weapon', value: 140, desc: 'A short rifle off a Steadfast rack on the Wall, thirty to a magazine. Hold the trigger and it keeps going.', icon: { shape: 'bar', color: '#3a3428' } },
    scattergun: { name: 'Pump Scattergun', cat: 'weapon', value: 95, desc: 'A farm gun from past the inner wall, for crows and worse. Six shells. Up close, nothing argues with it.', icon: { shape: 'bar', color: '#5a4030' } },
    ammo_pistol: { name: 'Pistol Rounds', cat: 'ammo', stack: true, value: 1, desc: 'Brass, twelve to a paper twist.', icon: { shape: 'token', color: '#c8a050' } },
    ammo_rifle: { name: 'Carbine Rounds', cat: 'ammo', stack: true, value: 2, desc: 'Long brass, in a cloth bandolier.', icon: { shape: 'token', color: '#b89040' } },
    shells: { name: 'Shells', cat: 'ammo', stack: true, value: 2, desc: 'Red paper shells, a little damp.', icon: { shape: 'token', color: '#a83a24' } },
  };
  for (const id in items) { items[id].id = id; DV.Items.defs[id] = items[id]; }
  if (DV.Handling) for (const k in W.profiles) DV.Handling.PROFILES[k] = W.profiles[k];
  DV.WeaponData = W;
})();
