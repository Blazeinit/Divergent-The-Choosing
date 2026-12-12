/* ==========================================================================
   OATHBOUND — heat (the Order after you) and the money that goes round.
   Heat: 0 to 3. A crime the Office sees — an officer near enough, or a drone
   overhead — puts it up: knocking someone flat, keeping a stolen bag, walking
   off from a stop, a mast's feed cut under a drone. With heat on you, the
   nearest patrol runs you down (js/game/order.js 'chase'); at two the drones
   hold their light on you; at three more patrols come. Out of their sight long
   enough (longer the hotter you are; quicker indoors) and they lose you. Caught:
   the white room at the station, and a fine.
   Money: your House's allowance every third morning (Temperance's members
   take none: it goes to the kitchens); prices that follow your name with the
   shop's House (a little off when they like you, more when they don't, and
   no sale at all when they truly don't).
     DV.Heat.crime(kind, x, z)   something done, maybe seen
     DV.Heat.level               0..3
     DV.Heat.update(dt)          the city's update
     DV.Economy.price(S, p)      a shop's price, after your name with them
     DV.Economy.refuse(S)        a reason they won't serve you, or ''
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  // what each crime is worth: heat if seen, notice regardless
  const CRIMES = {
    knock: { heat: 1, notice: 4, say: 'Hey! You — stop right there!' },
    theft: { heat: 1, notice: 6, say: 'That bag isn\'t yours. Stop!' },
    flee: { heat: 1, notice: 0, say: 'Running, are we? Stop!' },
    mast: { heat: 2, notice: 0, say: 'Sabotage! All units, Office property!' },
    resist: { heat: 2, notice: 10, say: 'Get them on the ground!' },
    // guns (js/game/gunplay.js): one out where they can see it; fired; somebody shot; somebody killed; an officer
    brandish: { heat: 1, notice: 2, say: 'Weapon! Put it down, now!' },
    gunfire: { heat: 2, notice: 6, say: 'Shots fired! Shots fired!' },
    assault: { heat: 2, notice: 8, say: 'Drop the weapon!' },
    murder: { heat: 3, notice: 20, say: 'Man down! All units!' },
    assault_order: { heat: 3, notice: 15, say: 'Officer hit! Officer hit!' },
    kill_order: { heat: 3, notice: 30, say: 'Officer down! Every unit, every unit!' },
    // a car taken off its driver (js/game/driving.js)
    carjack: { heat: 1, notice: 8, say: 'Stop that car!' },
  };
  const LOSE = [0, 8, 14, 22]; // seconds out of their sight to lose them, by heat

  const Heat = {
    level: 0, unseen: 0, chasing: false,
    order() { return DV.Order && DV.Order.active && DV.Order.active(); },
    // is anyone of the Office's looking? (an officer within 30 m, a drone within 40 m of you)
    seen(x, z) {
      const o = this.order(); if (!o) return false;
      for (const sq of o.squads || []) for (const m of sq.members) if (Math.hypot(m.x - x, m.z - z) < 30) return true;
      for (const dr of o.drones || []) if (Math.hypot(dr.x - x, dr.z - z) < 40) return true;
      return false;
    },
    crime(kind, x, z) {
      const c = CRIMES[kind]; if (!c) return false;
      const o = this.order(), P = DV.Player;
      x = x === undefined ? P.x : x; z = z === undefined ? P.z : z;
      if (o && c.notice) o.addNotice(c.notice, null);
      if (!o || !this.seen(x, z)) return false;
      const was = this.level;
      this.level = Math.min(3, Math.max(this.level + (this.level ? 1 : 0), c.heat));
      this.unseen = 0;
      if (this.level !== was) {
        DV.UI.notify(this.level === 1 ? 'The Order is after you.' : this.level === 2 ? 'The Order is after you — the drones have you.' : 'Every patrol in the sector is after you.', 'quest_fail');
        if (DV.Audio) DV.Audio.play('radio', { volume: 0.9 });
      }
      o.chase(c.say);
      DV.Events.emit('heat:changed', { level: this.level, kind });
      return true;
    },
    // caught: the station, and the Office's fine (as much of it as you have)
    caught() {
      const o = this.order(); if (!o || o.detaining) return;
      const fine = Math.min(DV.Wallet.get(), 10 + this.level * 12);
      this.level = 0; this.unseen = 0;
      if (fine > 0) DV.Wallet.spend(fine, 'the Office\'s fine');
      DV.Events.emit('heat:changed', { level: 0, caught: true, fine });
      o.detain({ fine });
    },
    update(dt) {
      if (!this.level) return;
      const o = this.order(), P = DV.Player, z = DV.World.current;
      if (!o) { this.level = 0; return; }
      // out of their sight (a building's inside counts double)
      const room = z.roomAt ? z.roomAt(P.x, P.z) : null, inside = !!(room && !room.exterior);
      const near = (o.squads || []).some((sq) => sq.mode === 'chase' && Math.hypot(sq.lead.x - P.x, sq.lead.z - P.z) < 36);
      const eye = this.level >= 2 && (o.drones || []).some((dr) => Math.hypot(dr.x - P.x, dr.z - P.z) < 30);
      if (near || eye) this.unseen = 0;
      else this.unseen += dt * (inside ? 2 : 1);
      if (this.unseen >= LOSE[this.level]) {
        this.level = 0; this.unseen = 0;
        o.callOff();
        DV.UI.notify('You\'ve lost them.', 'quest');
        DV.Events.emit('heat:changed', { level: 0, lost: true });
      }
    },
    reset() { this.level = 0; this.unseen = 0; },
  };

  /* ---------------- money ---------------- */
  const ALLOWANCE = { dauntless: 15, erudite: 20, candor: 15, amity: 10, abnegation: 0 };
  const Economy = {
    // every third morning, from seven: your House's allowance
    tick() {
      const S = DV.State && DV.State.data; if (!S || !S.player) return;
      const f = S.player.faction; if (!f || !DV.Clock) return;
      const day = DV.Clock.day(), m = DV.Clock.minutes();
      const w = S.world || (S.world = {});
      if (m < 7 * 60 || day % 3 !== 0 || w.allowanceDay === day) return;
      w.allowanceDay = day;
      if (f === 'abnegation') { DV.UI.notify('Allowance day. Temperance take nothing for themselves: your share went to the kitchens.', 'info'); return; }
      const n = ALLOWANCE[f] || 0;
      if (n) DV.Wallet.add(n, DV.Factions.name(f) + ' allowance');
    },
    // what your name with a shop's House does to its prices
    rep(S) { const f = S && S.faction; return f && DV.Reputation && DV.Factions.get && DV.Factions.get(f) ? DV.Reputation.get(f) : 0; },
    mul(S) { const r = this.rep(S); return r >= 60 ? 0.85 : r >= 30 ? 0.93 : r <= -50 ? 1.35 : r <= -20 ? 1.15 : 1; },
    price(S, p) { return Math.max(1, Math.round(p * this.mul(S))); },
    refuse(S) { const r = this.rep(S); return r <= -70 ? 'They won\'t serve you. Your name with ' + DV.Factions.name(S.faction) + ' is too bad for that.' : ''; },
  };

  DV.Heat = Heat;
  DV.Economy = Economy;
  DV.Events.on('zone:activated', () => Heat.reset());
  // knocking someone flat in the street (js/game/lives.js)
  DV.Events.on('lives:knocked', (o) => Heat.crime('knock', o && o.x, o && o.z));
})();
