/* ==========================================================================
   DIVERGENT — the papers, in the street
   The newspaper boxes on the city's pavements (the street kit's loose 'news'
   bodies) hold today's two papers: walk up to one and read the Erudite Report
   or the Candor Daily (js/data/news.js). So do the noticeboards that say so
   (props.js 'noticeboard' with news: true). Every issue you read goes into the
   Codex, under Documents, and the city's people talk about today's (topics).

     DV.News.day()               the story day the papers are dated
     DV.News.issue(kind, day)    { title, headline, text } (kind 'report' | 'daily')
     DV.News.open()              "which paper?" and read it
     DV.News.read(kind)          read today's straight off
     DV.News.attach(zone, kit)   the boxes in a city zone (js/zones/testingCenter.js)
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const News = {
    day() { return (DV.State && DV.State.data && DV.State.data.world.day) || 1; },
    issue(kind, day) { return DV.NewsData.issue(kind, day || this.day()); },
    headline(kind) { return this.issue(kind).headline; },
    // the Codex keeps every issue you've read (codex.js reads these back as Documents)
    docs() {
      const out = [], open = DV.Codex ? DV.Codex.st().open : {};
      for (const id in open) {
        const m = /^news_(report|daily)_(\d+)$/.exec(id);
        if (!m) continue;
        const is = this.issue(m[1], +m[2]);
        out.push({ id, cat: 'documents', title: is.title + ' (Day ' + m[2] + ')', text: is.text, day: +m[2] });
      }
      return out.sort((a, b) => a.day - b.day);
    },
    read(kind) {
      const is = this.issue(kind);
      const id = 'news_' + kind + '_' + is.day;
      const first = DV.Codex && !DV.Codex.isOpen(id);
      DV.UI.showReading(is.title, is.text);
      if (first) {
        DV.Codex.open(id, true);
        DV.Stats.practice('logic', 0.4);
        DV.Stats.addXP(4);
      }
      DV.State.data.world.newsRead = Object.assign(DV.State.data.world.newsRead || {}, { [kind]: is.day });
      DV.Events.emit('news:read', { kind, day: is.day });
    },
    // which paper? (a little scene: both, or leave)
    open() {
      if (!DV.DialogueDB.get('newsbox')) {
        DV.DialogueDB.add('newsbox', {
          nodes: {
            start: {
              speaker: 'Newspaper box',
              text: () => {
                const r = this.issue('report'), d = this.issue('daily');
                return '[Two stacks of today\'s papers behind the scratched window, the ink still smelling.]\n\nTHE ERUDITE REPORT: ' + r.headline + '\nTHE CANDOR DAILY: ' + d.headline;
              },
              choices: () => [
                { text: 'Read the Erudite Report.', end: true, after: 'report' },
                { text: 'Read the Candor Daily.', end: true, after: 'daily' },
                { text: 'Leave them.', end: true },
              ],
            },
          },
        });
        DV.Events.on('dialogue:choice', (e) => {
          if (e && e.raw && e.raw.after) { const k = e.raw.after; setTimeout(() => this.read(k), 30); }
        });
      }
      DV.Dialogue.startScene('newsbox', { speaker: 'Newspaper box' });
    },

    /* ---- the boxes: an interactable that stands at whichever box is nearest you ---- */
    attach(zone, kit) {
      if (!kit || !kit.physics) return null;
      const P = () => DV.Player;
      const near = { b: null, t: 0, x: 1e9, z: 1e9 };
      const nearest = () => {
        const now = performance.now(), px = P().x, pz = P().z;
        // (looked for again now and then, or as soon as you've moved)
        if (now - near.t > 400 || Math.hypot(px - near.x, pz - near.z) > 0.6) {
          near.t = now; near.x = px; near.z = pz;
          let best = null, bd = 2.2;
          for (const b of kit.physics.bodies) {
            if (b.kind !== 'news' || b.down) continue;
            const d = Math.hypot(b.x - px, b.z - pz);
            if (d < bd) { bd = d; best = b; }
          }
          near.b = best;
        }
        return near.b;
      };
      const it = {
        id: 'newsbox', kind: 'action', follows: true, y: 1.0, radius: 1.6, label: 'Read', name: 'Today\'s papers',
        get x() { const b = nearest(); return b ? b.x : 1e9; },
        get z() { const b = nearest(); return b ? b.z : 1e9; },
        cond: () => !!nearest(),
        onUse: () => News.open(),
      };
      zone.interactables.push(it);
      return it;
    },
  };
  DV.News = News;
})();
