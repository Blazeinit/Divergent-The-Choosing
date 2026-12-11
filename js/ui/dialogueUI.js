/* ==========================================================================
   OATHBOUND — dialogue window
   NAME / FACTION header, typewriter text, numbered responses, attribute
   check labels (greyed when unavailable), keyboard + mouse selection.
   The mouse stays captured while talking. With the in-game cursor you
   point and click a response; without it, moving the mouse up/down or
   scrolling moves the highlight and a click confirms. Either way there's no
   re-click needed afterwards.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;
  const U = DV.U;

  const speeds = { slow: 35, normal: 70, fast: 160, instant: 99999 };

  const DUI = {
    el: null,
    typing: false,
    sel: 0,

    init() {
      const p = U.el('div', 'panel hidden', null, DV.UI.root);
      p.id = 'dialogue';
      p.innerHTML = '<div class="dh"><span class="speaker"></span><span class="faction"></span><span class="disp"></span></div><div class="liemark hidden"><b>\u2696 DECEPTION</b><span class="tell"></span></div><div class="text"></div><div class="choices"></div><div class="dhint"></div>';
      this.el = p;
      DV.Events.on('dialogue:node', (v) => this.show(v));
      DV.Events.on('dialogue:end', () => this.hide());
    },
    show(v) {
      this.view = v;
      this.el.classList.remove('hidden');
      this.el.querySelector('.speaker').textContent = v.speaker || '';
      const fe = this.el.querySelector('.faction');
      if (v.factionName && v.faction) {
        const f = DV.Factions.get(v.faction);
        fe.textContent = v.factionName;
        fe.style.display = '';
        fe.style.color = v.faction === 'candor' ? '#111' : '#f4ecd8';
        fe.style.background = v.faction === 'candor' ? '#e8e6e0' : f.color;
      } else fe.style.display = 'none';
      // disposition (Empathy 30, Read Faces, Read the Room); Lumen's Analyze shows the working
      const de = this.el.querySelector('.disp');
      de.innerHTML = '';
      de.className = 'disp';
      if (v.read) {
        const r = v.read;
        de.classList.add(r.disp >= 10 ? 'good' : r.disp <= -15 ? 'bad' : 'mid');
        de.innerHTML = 'Disposition: <b>' + U.esc(r.label) + '</b>' + (r.analyze ? ' <span class="an">(' + (r.disp > 0 ? '+' : '') + r.disp + ' \u00b7 personal ' + (r.analyze.rel > 0 ? '+' : '') + r.analyze.rel + (r.analyze.factionName ? ' \u00b7 ' + U.esc(r.analyze.factionName) + ' ' + (r.analyze.faction >= 0 ? '+' : '') + r.analyze.faction : '') + ' \u00b7 trust ' + r.analyze.trust + ')</span>' : '');
      }
      // The Tellers' Ear for Lies: the line is marked, and the tell named
      const lm = this.el.querySelector('.liemark');
      lm.classList.toggle('hidden', !v.lie);
      this.el.classList.toggle('lying', !!v.lie);
      if (v.lie) { lm.querySelector('.tell').textContent = v.lie.tell; DV.Audio.play('lie'); }
      // text: [bracketed stage directions] in italics
      this.full = v.text;
      this.shown = 0;
      this.typing = DV.Settings.get('textSpeed') !== 'instant';
      this.renderText();
      this.renderChoices();
      this.sel = 0;
      const first = v.choices.findIndex((c) => c.enabled);
      if (first > 0) this.sel = first;
      this.highlight();
      DV.Input.takeMouse();
      DV.Input.takeWheel();
      DV.Input.consume('MouseLeft');
      this.mouseAcc = 0;
      this.hintLocked = null;
      this.updateHint();
    },
    updateHint() {
      const mode = DV.Cursor.active ? 'cursor' : DV.Input.locked ? 'locked' : 'free';
      if (mode === this.hintLocked) return;
      this.hintLocked = mode;
      this.el.querySelector('.dhint').textContent = mode === 'locked'
        ? 'Move the mouse or scroll to choose · Click, E or Enter to confirm · 1–9'
        : mode === 'cursor' ? 'Click a response · Scroll or ↑/↓ to choose · E or Enter to confirm · 1–9'
          : 'Click a response · 1–9 · ↑/↓ + Enter';
    },
    renderText() {
      const t = this.typing ? this.full.slice(0, Math.floor(this.shown)) : this.full;
      const html = U.esc(t).replace(/\[([^\]]*)\]?/g, (m, a) => '<i>[' + a + (m.endsWith(']') ? ']' : '') + '</i>').replace(/\n/g, '<br>');
      this.el.querySelector('.text').innerHTML = html;
    },
    renderChoices() {
      const box = this.el.querySelector('.choices');
      box.innerHTML = '';
      this.view.choices.forEach((ch, i) => {
        const d = U.el('div', 'choice' + (ch.enabled ? '' : ' dis') + (ch.raw && ch.raw.end ? ' end' : ''), null, box);
        let html = '<span class="n">' + (i + 1) + '.</span><span>';
        if (ch.ptag) html += '<span class="ptag" data-f="' + U.esc(ch.pfaction || '') + '">[' + U.esc(ch.ptag) + ']</span> ';
        if (ch.checkLabel) html += '<span class="chk' + (ch.checkPass ? ' pass' : '') + '">' + ch.checkLabel + (ch.checkBonus && ch.checkBonus.total ? '<sup>' + (ch.checkBonus.total > 0 ? '+' : '') + ch.checkBonus.total + '</sup>' : '') + '</span> ';
        if (ch.tag) html += '<span class="tag">[' + U.esc(ch.tag) + ']</span> ';
        html += U.esc(ch.label) + '</span>';
        d.innerHTML = html;
        // what moved the check (perks, standing): on hover
        if (ch.checkBonus && ch.checkBonus.parts.length) {
          const tip = 'Your ' + ch.checkLabel.slice(1, ch.checkLabel.lastIndexOf(' ')).toLowerCase() + ': ' + DV.Stats.attr(ch.raw.check.attr) + ch.checkBonus.parts.map((x) => ' ' + (x[1] > 0 ? '+' : '') + x[1] + ' ' + x[0]).join(',');
          if (DV.Cursor.enabled()) d.dataset.tip = tip; else d.title = tip;
        }
        d.onmouseenter = () => { if (ch.enabled) { this.sel = i; this.highlight(); DV.Audio.play('hover', { volume: 0.5 }); } };
        d.onclick = () => this.pick(i);
      });
      box.style.visibility = this.typing ? 'hidden' : 'visible';
    },
    highlight() {
      const items = this.el.querySelectorAll('.choice');
      items.forEach((e, i) => e.classList.toggle('sel', i === this.sel));
    },
    pick(i) {
      if (this.typing) { this.finishTyping(); return; }
      const ch = this.view && this.view.choices[i];
      if (!ch || !ch.enabled) { DV.Audio.play('error', { volume: 0.5 }); return; }
      DV.Audio.play('click');
      DV.Dialogue.choose(i);
    },
    finishTyping() {
      this.typing = false;
      this.renderText();
      this.el.querySelector('.choices').style.visibility = 'visible';
    },
    hide() {
      this.el.classList.add('hidden');
      this.view = null;
    },
    update(dt, input) {
      if (!this.view) return;
      if (this.typing) {
        const sp = speeds[DV.Settings.get('textSpeed')] || 70;
        const before = Math.floor(this.shown);
        this.shown += sp * dt;
        if (Math.floor(this.shown) !== before && Math.floor(this.shown) % 3 === 0) DV.Audio.play('type', { volume: 0.6 });
        if (this.shown >= this.full.length) this.finishTyping();
        else this.renderText();
      }
      this.updateHint();
      // keyboard
      for (let k = 1; k <= 9; k++) {
        if (input.consume('Digit' + k) || input.consume('Numpad' + k)) { this.pick(k - 1); return; }
      }
      const n = this.view.choices.length;
      // mouse (captured): wheel or vertical movement moves the highlight, click confirms
      const wheel = input.takeWheel();
      if (wheel) this.step(wheel > 0 ? 1 : -1, n);
      const my = input.takeMouse()[1];
      if (input.locked && !this.typing && !DV.Cursor.active) {
        this.mouseAcc += my;
        if (Math.abs(this.mouseAcc) > 55) { this.step(this.mouseAcc > 0 ? 1 : -1, n); this.mouseAcc = 0; }
      }
      if (input.consume('MouseLeft')) {
        // a click on the 3D view: finishes the line; picks the highlight only without the in-game cursor
        if (this.typing) this.finishTyping();
        else if (!DV.Cursor.active) this.pick(this.sel);
        return;
      }
      if (input.consume('ArrowDown') || input.consume('KeyS')) { this.step(1, n); }
      if (input.consume('ArrowUp') || input.consume('KeyW')) { this.step(-1, n); }
      if (input.consume('Enter') || input.consume('Space') || input.consume('KeyE')) {
        if (this.typing) this.finishTyping();
        else this.pick(this.sel);
      }
    },
    step(d, n) {
      for (let k = 0; k < n; k++) {
        this.sel = (this.sel + d + n) % n;
        if (this.view.choices[this.sel].enabled) break;
      }
      this.highlight();
      DV.Audio.play('hover', { volume: 0.5 });
    },
  };
  DV.DialogueUI = DUI;
})();
