/* Due today on the home page and course hubs: what the labs on this device have scheduled for review (localStorage
   'stoa:due', written by src/labs/due.js). Open gaps first, then the rest dealt out lab by lab, so a run mixes topics.
   Shown only when something is due. <div id="due" data-course="phys-150" hidden></div> lists one course only. */
(() => {
  const el = document.getElementById('due'); if (!el) return;
  let d = {}; try { d = JSON.parse(localStorage.getItem('stoa:due') || '{}'); } catch (e) { return; }
  const now = Date.now(), only = el.dataset.course || '';
  const all = Object.entries(d).filter(([, r]) => !r.off && r.due <= now && (!only || r.c === only)).map(([k, r]) => ({ k, ...r }));
  if (!all.length) return;
  const gaps = all.filter((r) => r.gap).sort((a, b) => a.due - b.due), rest = all.filter((r) => !r.gap).sort((a, b) => a.due - b.due);
  const by = {}; rest.forEach((r) => (by[r.lab] = by[r.lab] || []).push(r));
  const mixed = []; for (let k = 0, left = true; left; k++) { left = false; for (const l in by) if (by[l][k]) { mixed.push(by[l][k]); left = true; } }
  const q = gaps.concat(mixed), go = (r) => r.k.replace('#', '?due=1#');
  const clean = (t) => String(t).replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+|[{}_^]/g, '').replace(/</g, '&lt;');
  const css = `#due{margin:28px 0 8px;border-top:2px solid #111;padding-top:12px}#due .dh{display:flex;align-items:baseline;justify-content:space-between;gap:12px}#due h2{font:900 22px Inter,system-ui,sans-serif;letter-spacing:-.02em;margin:0}#due .dn{font:900 22px Inter,sans-serif;color:#1F4FE0}#due ul{list-style:none;margin:8px 0 12px;padding:0}#due li a{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #E3E3E3;color:#111;text-decoration:none;font:700 15px/1.3 Inter,system-ui,sans-serif;min-height:44px;box-sizing:border-box;align-items:center}#due li a:hover{color:#1F4FE0}#due li small{color:#777;font-weight:600;white-space:nowrap;flex:none}#due li.g a{color:#C8102E}#due .go{display:flex;align-items:center;justify-content:center;min-height:56px;background:#1F4FE0;color:#fff;font:800 17px Inter,system-ui,sans-serif;text-decoration:none}#due .go:focus-visible,#due li a:focus-visible{outline:3px solid #1F4FE0;outline-offset:2px}`;
  el.innerHTML = `<style>${css}</style><div class="dh"><h2>Due today</h2><span class="dn">${q.length}</span></div><ul>${q.slice(0, 6).map((r) => `<li class="${r.gap ? 'g' : ''}"><a href="${go(r)}"><span>${clean(r.t)}</span><small>${r.gap ? 'gap · ' : ''}${clean(r.lab)}</small></a></li>`).join('')}</ul><a class="go" href="${go(q[0])}">Start review ›</a>`;
  el.hidden = false;
})();
