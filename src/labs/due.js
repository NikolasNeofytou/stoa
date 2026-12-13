/* Due today: one review queue across every lab on the site (spacing + interleaving).
   Each finished activity is stored in localStorage 'stoa:due' under its page path + '#' + activity id, with a box:
   a clean run moves it up a box (back in 1, 3, 7, 16, 35 days), a run with slips puts it back to box 0 (tomorrow).
   An open gap is due now; a closed gap comes back when its check is due. The home page and course hubs list what
   is due (assets/due.js); opening an item with ?due=1 shows "Next due" at the end, so the queue runs lab to lab. */
const DUE = (() => {
  const K = 'stoa:due', DAY = 864e5, BOX = [1, 3, 7, 16, 35];
  const load = () => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } };
  const put = (d) => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  const here = () => location.pathname;
  const lab = () => (document.title || '').replace(/\s*·.*$/, '');
  const course = () => (here().match(/\/([a-z]+-\d+)\//) || [])[1] || '';
  const set = (act, fn) => { const d = load(), k = here() + '#' + act; const r = d[k] || { box: -1 }; fn(r); r.t = r.t || act; r.lab = lab(); r.c = course(); d[k] = r; put(d); };
  return {
    /* an activity finished: clean = no slips (or 90% of the marks) */
    done(act, title, clean) { set(act, (r) => { r.t = title; r.box = clean ? Math.min(BOX.length - 1, r.box + 1) : 0; r.due = Date.now() + BOX[r.box] * DAY; r.last = Date.now(); }); },
    /* a gap opened (due now) or was closed (due at its check, or never again) */
    gap(act, title, due) { set(act, (r) => { r.t = title; r.gap = 1; r.box = 0; if (due === null) r.off = 1; else { delete r.off; r.due = due; } }); },
    list(prefix = '') { const d = load(), now = Date.now(); return Object.entries(d).filter(([k, r]) => !r.off && r.due <= now && k.includes(prefix)).map(([k, r]) => ({ k, ...r })); },
    /* the next due item after this one, preferring another lab (interleaving) */
    next() {
      const me = here() + location.hash, all = DUE.list().filter((r) => r.k !== me).sort((a, b) => (b.gap || 0) - (a.gap || 0) || a.due - b.due);
      const other = all.find((r) => !r.k.startsWith(here() + '#'));
      return other || all[0] || null;
    },
    /* the end-of-activity button: only when the learner came in from the queue */
    btn() {
      if (!/[?&]due=1/.test(location.search)) return '';
      const n = DUE.next();
      return n ? `<a class="next" href="${n.k.replace('#', '?due=1#')}">Next due · ${n.t.replace(/\$[^$]*\$/g, '').slice(0, 40)} ›</a>` : '<p class="hint">Nothing else is due. Well done.</p>';
    },
  };
})();
window.STOA_DUE = DUE;
