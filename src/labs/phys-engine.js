/* PHYS-150 lab engine: a lab is a list of plates, each with three tabs.
   Watch: the scene plays (pause, replay, scrub), live numbers underneath.
   Predict: the scene stops before the moment that matters; tap what happens, then it plays out.
   Your turn: fresh numbers, one decision per screen, each right tap writes the next line of the exam answer.
   LAB = {key, title, plates:[{id, title, watch:() => W, predict:() => P, turn:() => P}]}
   W (a scene) = {dur, draw(t) => SVG, read?(t) => [[name, value]], cap?(t) => text, loop?}
   P = {title, scene?: W, fig?: (k) => HTML, steps:[{q, o:[right, ...wrong], w, line?, at?, to?}], again?}
   In Predict a step shows the scene at time `at` and, once answered, plays it on to `to`.
   Exam problems (any course): LAB.exams = [{id, title, src, make: (fresh) => X}], listed under the plates.
   X = {marks, text, parts:[[label, marks, question]], fig:(state) => SVG, states:{name: chip text}, trap,
        steps:[{part, q, o:[right, ...wrong], w, line?, state?, after?}]}
   The problem stays on screen, the figure redraws into each step's state (after: the state once answered),
   right taps write the answer sheet part by part, and each miss costs a mark of that part. make(false) gives the
   paper's own numbers, make(true) new ones. */
{
const app = document.getElementById('app');
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
/* KaTeX: render once per real change, never for the scene's own frames (they hold no maths) */
const tex = () => { if (!window.renderMathInElement) return; mo.disconnect(); try { renderMathInElement(app, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {} mo.observe(app, { childList: true, subtree: true }); };
const mo = new MutationObserver((rs) => { if (rs.some((r) => !(r.target.closest && r.target.closest('.live')))) tex(); });
mo.observe(app, { childList: true, subtree: true }); window.addEventListener('load', tex);
let done = {}; try { done = JSON.parse(localStorage.getItem(LAB.key) || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem(LAB.key, JSON.stringify(done)); } catch (e) {} };
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
LAB.exams = LAB.exams || [];
LAB.acts = LAB.plates.flatMap((p) => [[p.id + '-p', p.title + ' · Predict', p.predict], [p.id + '-t', p.title + ' · Your turn', p.turn]])
  .concat(LAB.exams.map((e) => ['x-' + e.id, e.title + ' · Exam', () => e.make(true)]));
const TABS = [['', 'Watch'], ['-p', 'Predict'], ['-t', 'Your turn']];

/* ---- the scene player ---- */
let stopAll = () => {};
function player(el, W, { controls = true, from = 0, to = W.dur, auto = true, onEnd = null } = {}) {
  stopAll();
  el.innerHTML = `<div class="scene live"></div><div class="rd live"></div>${controls ? `<div class="ctl"><button type="button" class="pp" aria-label="Pause">❚❚</button><button type="button" class="rw" aria-label="Replay">↺</button><input type="range" min="0" max="1000" value="0" aria-label="Time"></div>` : ''}<p class="cap live"></p>`;
  const sc = el.querySelector('.scene'), rd = el.querySelector('.rd'), cap = el.querySelector('.cap'), sl = el.querySelector('input'), pp = el.querySelector('.pp');
  let t = from, playing = false, last = null, raf = 0, hold = 0, dead = false;
  const paint = () => {
    sc.innerHTML = W.draw(t);
    rd.innerHTML = W.read ? W.read(t).map(([k, v]) => `<span><i>${k}</i>${v}</span>`).join('') : '';
    const c = W.cap ? W.cap(t) : ''; if (cap.textContent !== c) cap.textContent = c;
    if (sl) sl.value = Math.round((1000 * t) / W.dur);
  };
  const ui = () => { if (pp) { pp.textContent = playing ? '❚❚' : '▶'; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play'); } };
  const tick = (now) => {
    if (!playing || dead) return;
    if (last !== null) t = Math.min(to, t + Math.min(0.05, (now - last) / 1000) * (W.speed || 1));
    last = now; paint();
    if (t >= to) {
      playing = false; ui();
      if (controls && W.loop !== false) { hold = setTimeout(() => { t = 0; play(); }, 2200); }
      if (onEnd) onEnd();
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  const play = () => { if (dead) return; if (t >= to) t = from; playing = true; last = null; ui(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const pause = () => { playing = false; clearTimeout(hold); cancelAnimationFrame(raf); ui(); };
  const kill = () => { dead = true; pause(); };
  stopAll = kill;
  if (pp) pp.onclick = () => (playing ? pause() : play());
  if (el.querySelector('.rw')) el.querySelector('.rw').onclick = () => { pause(); t = 0; paint(); play(); };
  if (sl) sl.oninput = () => { pause(); t = (sl.value / 1000) * W.dur; paint(); };
  paint();
  if (window.LAB_FAST) { t = to; paint(); if (onEnd) onEnd(); }
  else if (auto && motion) play();
  else if (auto) { t = to; paint(); ui(); if (onEnd) onEnd(); }
  else ui();
  return { play, pause, kill, seek: (x) => { t = x; paint(); } };
}

/* ---- menu: one row per plate, three ways in ---- */
function menu() {
  stopAll();
  app.innerHTML = `<h1>${LAB.title}</h1><div class="pmenu">${LAB.plates.map((p, n) => `<div class="prow"><button type="button" class="pt" data-k="${p.id}"><span class="pn">${String(n + 1).padStart(2, '0')}</span><span>${p.title}</span></button><div class="pb">${TABS.map(([s, t]) => `<button type="button" data-k="${p.id + s}">${t}${s && done[p.id + s] ? `<b> ✓ ${done[p.id + s]}</b>` : ''}</button>`).join('')}</div></div>`).join('')}</div>`;
  if (LAB.exams.length) app.innerHTML += `<h2 class="exh">Exam problems</h2><div class="pmenu">${LAB.exams.map((e) => { const X = e.make(false); return `<div class="prow"><button type="button" class="pt" data-k="x-${e.id}"><span class="pn ex">${e.src || ''}</span><span>${e.title}</span></button><div class="pb"><button type="button" data-k="x-${e.id}">${X.marks} marks${done['x-' + e.id] ? `<b> ✓ ${done['x-' + e.id]}</b>` : ''}</button></div></div>`; }).join('')}</div>`;
  app.querySelectorAll('.pmenu button').forEach((b) => (b.onclick = () => start(b.dataset.k)));
  history.replaceState(null, '', location.pathname + location.search);
}
const head = (p, s, extra = '') => `<div class="top"><button id="back" type="button">‹ Menu</button>${extra || `<span class="ptitle">${p.title}</span>`}</div><div class="tabs" role="tablist">${TABS.map(([x, t]) => `<button type="button" role="tab" data-k="${p.id + x}" aria-selected="${x === s}">${t}</button>`).join('')}</div>`;
const wire = () => { document.getElementById('back').onclick = menu; app.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => start(b.dataset.k))); };
function start(k, fresh = false) {
  if (k.startsWith('x-')) { const e = LAB.exams.find((x) => 'x-' + x.id === k); if (!e) return menu(); history.replaceState(null, '', '#' + k); return exam(e, e.make(fresh)); }
  const m = k.match(/^(.*?)(-p|-t)?$/); const p = LAB.plates.find((x) => x.id === m[1]);
  if (!p) return menu();
  const s = m[2] || '';
  history.replaceState(null, '', '#' + k);
  if (!s) return watch(p);
  run(p, s, (s === '-p' ? p.predict : p.turn)());
}
function watch(p) {
  const W = p.watch();
  app.innerHTML = head(p, '') + `<div class="card"><div class="fig" id="fig"></div><button class="next" id="go" type="button">Predict ›</button></div>`;
  wire(); player(document.getElementById('fig'), W);
  document.getElementById('go').onclick = () => start(p.id + '-p');
}
function run(p, s, P) {
  const id = p.id + s;
  let i = 0, slips = 0, slipped = false; const lines = []; const N = P.steps.length;
  const bar = () => `<div class="bar"><i style="width:${(100 * i) / N}%"></i></div><span class="cnt">${i}/${N}</span>`;
  const sheet = () => (lines.length ? `<div class="sheet">${lines.map((l) => `<p>${l}</p>`).join('')}</div>` : '');
  const figure = (k, step) => { // a scene shown still at the step's time, or a drawn figure
    const f = document.getElementById('fig');
    const sc = (step && step.scene) || P.scene;
    if (sc) return player(f, sc, { controls: false, from: step && step.at !== undefined ? step.at : 0, to: step && step.at !== undefined ? step.at : 0, auto: false });
    stopAll(); f.innerHTML = typeof P.fig === 'function' ? P.fig(k) : P.fig || '';
    return null;
  };
  const show = () => {
    if (i === N) {
      const sc = Math.max(0, N - slips);
      done[id] = sc + '/' + N; save();
      app.innerHTML = head(p, s) + `<div class="card"><div class="fig" id="fig"></div>${sheet()}<div class="score">${sc}/${N}</div><p>${slips ? 'One point lost per question you missed first time.' : 'Clean. That is full marks.'}</p><button class="next" id="nx" type="button">${s === '-p' ? 'Your turn ›' : P.again ? 'Another one, new numbers' : 'Back to menu'}</button></div>`;
      wire();
      const last = P.steps[N - 1]; figure(N, last && last.to !== undefined ? { ...last, at: last.to } : last);
      document.getElementById('nx').onclick = () => (s === '-p' ? start(p.id + '-t') : P.again ? start(id) : menu());
      document.getElementById('nx').focus();
      return;
    }
    const st = P.steps[i]; slipped = false;
    const opts = shuf(st.o.map((o, j) => [o, j === 0]));
    const long = opts.some(([o]) => o.replace(/\\[a-z]+/g, 'x').replace(/[${}]/g, '').length > 18);
    app.innerHTML = head(p, s, bar()) + `<div class="card"><div class="fig" id="fig"></div>${sheet()}<div class="q">${st.part ? `<span class="part">(${st.part})</span>` : ''}${st.q}</div><div class="opts ${opts.length === 2 && !long ? 'two' : long ? 'long' : ''}">${opts.map(([o, c]) => `<button type="button" data-c="${c ? 1 : 0}">${o}</button>`).join('')}</div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
    wire();
    const pl = figure(i, st);
    app.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => {
      const fb = document.getElementById('fb');
      if (b.dataset.c === '1') {
        b.classList.add('right'); fb.className = 'fb ok'; fb.innerHTML = '✓ Right. ' + st.w;
        app.querySelectorAll('.opts button').forEach((z) => (z.disabled = true));
        if (st.line) lines.push(st.line);
        const nxt = () => { i++; show(); };
        if (window.LAB_FAST) return setTimeout(nxt, 40);
        if (st.to !== undefined && (st.scene || P.scene)) { // play it out, then wait for a tap
          const sc = st.scene || P.scene;
          player(document.getElementById('fig'), sc, { controls: false, from: st.at || 0, to: st.to, auto: true, onEnd: () => {
            if (document.getElementById('nq')) return;
            const btn = document.createElement('button'); btn.className = 'next'; btn.id = 'nq'; btn.type = 'button'; btn.textContent = 'Next ›';
            btn.onclick = nxt; document.querySelector('.card').appendChild(btn); btn.focus({ preventScroll: true });
          } });
          return;
        }
        if (typeof P.fig === 'function' && !P.scene) document.getElementById('fig').innerHTML = P.fig(i + 1);
        setTimeout(nxt, 1250);
      } else {
        b.classList.add('wrong', 'shake'); b.disabled = true;
        if (!slipped) { slips++; slipped = true; }
        fb.className = 'fb no'; fb.innerHTML = '✗ Not that. ' + st.w;
      }
    }));
    void pl;
  };
  show();
}
/* ---- an exam problem: the paper on top, the figure changing state, the answer sheet by parts, marks ---- */
function exam(e, X) {
  stopAll();
  const id = 'x-' + e.id, N = X.steps.length, lost = {};
  let i = 0, slipped = false, open = true; const lines = [];
  const pm = (P) => Math.max(0, P[1] - (lost[P[0]] || 0));
  const paper = (cur) => `<details class="paper"${open ? ' open' : ''}><summary>The problem · ${X.marks} marks</summary><div class="ptext">${X.text}</div><ol class="parts">${X.parts.map((P) => { const st = X.steps.findIndex((s) => s.part === P[0]); const last = X.steps.map((s) => s.part).lastIndexOf(P[0]); const dn = i > last; return `<li class="${P[0] === cur ? 'cur' : dn ? 'dn' : ''}"><b>(${P[0]})</b><span class="pq">${P[2]}</span><span class="mk">${dn ? pm(P) + '/' : ''}${P[1]}</span></li>`; }).join('')}</ol></details>`;
  const sheet = () => { if (!lines.length) return ''; let h = '', lp = ''; for (const [pt, l] of lines) { if (pt !== lp) { h += `<h4>(${pt})</h4>`; lp = pt; } h += `<p>${l}</p>`; } return `<div class="sheet">${h}</div>`; };
  const fig = (state) => `<div class="xfig">${state && X.states && X.states[state] ? `<span class="chip">${X.states[state]}</span>` : ''}${X.fig(state)}</div>`;
  const top = (extra) => `<div class="top"><button id="back" type="button">‹ Menu</button>${extra}</div>`;
  const keep = () => { const d = app.querySelector('details.paper'); if (d) d.ontoggle = () => (open = d.open); };
  const show = () => {
    if (i === N) {
      const got = X.parts.reduce((a, P) => a + pm(P), 0);
      done[id] = got + '/' + X.marks; save();
      app.innerHTML = top(`<span class="ptitle">${e.title}</span>`) + `<div class="card">${fig(X.steps[N - 1].after || X.steps[N - 1].state)}${paper('')}${sheet()}<div class="score">${got}/${X.marks}</div>${X.trap ? `<div class="trap"><b>The trap.</b> ${X.trap}</div>` : ''}<button class="next" id="nx" type="button">Same problem, new numbers</button><button class="next ghost" id="mn" type="button">Back to menu</button></div>`;
      document.getElementById('back').onclick = menu; document.getElementById('mn').onclick = menu; keep();
      document.getElementById('nx').onclick = () => start(id, true);
      return;
    }
    const st = X.steps[i]; slipped = false;
    const opts = shuf(st.o.map((o, j) => [o, j === 0]));
    const long = opts.some(([o]) => o.replace(/\\[a-z]+/g, 'x').replace(/[${}]/g, '').length > 18);
    app.innerHTML = top(`<div class="bar"><i style="width:${(100 * i) / N}%"></i></div><span class="cnt">${i}/${N}</span>`) + `<div class="card">${fig(st.state)}${paper(st.part)}${sheet()}<div class="q"><span class="part">(${st.part})</span>${st.q}</div><div class="opts ${opts.length === 2 && !long ? 'two' : long ? 'long' : ''}">${opts.map(([o, c]) => `<button type="button" data-c="${c ? 1 : 0}">${o}</button>`).join('')}</div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
    document.getElementById('back').onclick = menu; keep();
    app.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => {
      const fb = document.getElementById('fb');
      if (b.dataset.c === '1') {
        b.classList.add('right'); fb.className = 'fb ok'; fb.innerHTML = '✓ Right. ' + st.w;
        app.querySelectorAll('.opts button').forEach((z) => (z.disabled = true));
        if (st.line) lines.push([st.part, st.line]);
        if (st.after) { const f = app.querySelector('.xfig'); if (f) f.outerHTML = fig(st.after); }
        const nxt = () => { i++; show(); };
        if (window.LAB_FAST) return setTimeout(nxt, 40);
        const btn = document.createElement('button'); btn.className = 'next'; btn.id = 'nq'; btn.type = 'button'; btn.textContent = 'Next ›';
        btn.onclick = nxt; document.querySelector('.card').appendChild(btn); btn.focus({ preventScroll: true });
      } else {
        b.classList.add('wrong', 'shake'); b.disabled = true;
        if (!slipped) { lost[st.part] = (lost[st.part] || 0) + 1; slipped = true; }
        fb.className = 'fb no'; fb.innerHTML = '✗ Not that. ' + st.w;
      }
    }));
  };
  show();
}
window.LAB_RUN = { start, menu };
const h = location.hash.slice(1);
if (h) start(h); else menu();
}
