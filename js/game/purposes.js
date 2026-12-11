/* ==========================================================================
   OATHBOUND — what the city's buildings are for. Every office front in the
   city (js/game/lives.js's fronts) has a name and a use, by its sector, the
   same every time (from where it stands): Acumen's bureaus and annexes,
   Veracity's records and the Daily's print floor, Temperance's ration and
   housing offices, the Steadfast rota and armoury, downtown's transit and
   water and works; in the ruins and the outer wards, the shells of the old
   city's companies, empty since before the Wall. The place line on the HUD
   names the building at its door; the people who work there say where; the
   map names it under the cursor.
     DV.Purposes.at(x, z[, r])   { name, use } of the office building there, or null
     DV.Purposes.of(front)       the same, for a front
   Original to this game: every name.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const NAMES = {
    erudite: [['Bureau of Statistics', 'where the Acumen count everything'], ['Office of Weights and Measures', 'the city\'s standards, kept under glass'], ['Archive Annex', 'the Directorate\'s overflow, floor to ceiling'], ['Institute of Applied Method', 'experiments nobody explains'], ['Survey Office', 'questionnaires, and the people who answer them'], ['Office of Public Information', 'the Report is written here'], ['Laboratory Stores', 'glassware and reagents, signed out by the gram'], ['Directorate Records', 'files on files']],
    candor: [['Tribunal Records Annex', 'every statement ever sworn, in order'], ['Daily Tell — Print Floor', 'the presses run at four in the morning'], ['Office of Sworn Statements', 'say it, sign it'], ['Veracity Legal Library', 'precedents, argued over at lunch'], ['Hearing Rooms', 'small cases, loud voices'], ['Office of Complaints', 'open to anyone, always busy']],
    abnegation: [['Ration Office', 'cards issued, cards renewed'], ['Office of Housing Allocation', 'who lives where, decided quietly'], ['Hall Stores', 'coats, blankets, bread flour'], ['Charity House', 'for the unsworn, no questions'], ['Council Clerks', 'the minutes of every meeting'], ['Grey Issue Clothing', 'two sets a year, the same grey']],
    dauntless: [['Wall Rota Office', 'who walks the wall tonight'], ['Armoury Depot', 'signed out, signed back in'], ['Night Watch Office', 'the Order\'s night duty, arranged'], ['Training Annex', 'mats, bags, bruises'], ['Vehicle Pool', 'the trucks for the Wall and the farms']],
    city: [['City Transit Authority', 'the Circle Line\'s timetables'], ['Power and Water', 'the city\'s meters, read and argued over'], ['Council Records Office', 'every vote, every rule'], ['Textile Works', 'House cloth, by the bolt'], ['Office of Supply', 'what goes where, and how much'], ['Water Board', 'the lake\'s pipes, what is left of them'], ['Bureau of Trades', 'licences for the stalls and the shops'], ['The Assessor\'s Office', 'what everything is worth'], ['Post and Parcels', 'letters between the sectors'], ['Office of Works', 'repairs, when there\'s the steel for them']],
    ruins: [['the old Mutual Insurance building', 'gutted, the unsworn sleep on its floors'], ['the old Grain Exchange', 'empty since before the Wall'], ['the old Telephone Company', 'its switchboards rusted solid'], ['the old Department Store', 'stripped to the escalators'], ['the old Savings Bank', 'the vault door stands open'], ['the old Typewriter Works', 'keys everywhere underfoot'], ['the old Bellwether Hotel', 'its sign still says VACANCY'], ['the old Cold Storage', 'not cold for years']],
  };
  const LOOK = { erudite: 'erudite', candor: 'candor', abnegation: 'abnegation', dauntless: 'dauntless', factionless: 'ruins', downtown: 'city', testing: 'city' };
  // (the same building, every time: a hash of where it stands)
  const hash = (x, z) => { const s = Math.sin(Math.round(x / 14) * 12.9898 + Math.round(z / 14) * 78.233) * 43758.5453; return s - Math.floor(s); };

  const P = {
    lives() { const z = DV.World && DV.World.current; return z && z.lives ? z.lives : null; },
    of(f) {
      if (!f || f.role !== 'work') return null;
      if (f.purpose) return Object.assign({ street: f.street }, f.purpose); // (a building given over to something else: js/game/interiors.js)
      const dd = DV.CityMap.district(f.lx, f.lz);
      const look = dd.d ? (dd.d.look || dd.d.id) : 'testing';
      const far = Math.hypot(f.lx - DV.CityMap.centre[0], f.lz - DV.CityMap.centre[1]) > 600;
      const L = NAMES[far ? 'ruins' : LOOK[look] || 'city'];
      const [name, use] = L[Math.floor(hash(f.lx, f.lz) * L.length)];
      return { name, use, street: f.street };
    },
    at(x, z, r) {
      const lv = this.lives(); if (!lv || !lv.near) return null;
      const l = lv.near('work', x, z, r || 6);
      let best = null, bd = 1e9;
      for (const f of l || []) { const d = Math.hypot(f.lx - x, f.lz - z); if (d < bd) { bd = d; best = f; } }
      return best && bd < (r || 6) ? this.of(best) : null;
    },
  };
  DV.Purposes = P;
})();
