/* Stoa lab engine: one decision per screen, each right tap writes the next line of the exam answer.
   A lab defines LAB = {key, title, acts:[[id, title, () => P]]}. P = {title, fig, steps, quick?, again?}
   fig: HTML, or a function (k) => HTML drawn with the first k steps done (it redraws after each right tap).
   step: {part?, q, o:[correct, ...wrong], w, line?}. Options are shuffled; o[0] is the right one. */
{
const app = document.getElementById('app');
const tex = () => { if (!window.renderMathInElement) return; mo.disconnect(); try { renderMathInElement(app, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {} mo.observe(app, { childList: true, subtree: true }); };
const mo = new MutationObserver(tex); mo.observe(app, { childList: true, subtree: true }); window.addEventListener('load', tex);
let done = {}; try { done = JSON.parse(localStorage.getItem(LAB.key) || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem(LAB.key, JSON.stringify(done)); } catch (e) {} };
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const figOf = (P, k) => (typeof P.fig === 'function' ? P.fig(k) : P.fig || '');

function menu() {
  app.innerHTML = `<h1>${LAB.title}</h1><div class="menu">${LAB.acts.map(([id, t]) => `<button data-k="${id}"><span>${t}</span><span class="done">${done[id] ? '✓ ' + done[id] : ''}</span></button>`).join('')}</div>`;
  app.querySelectorAll('.menu button').forEach((b) => (b.onclick = () => start(b.dataset.k)));
  history.replaceState(null, '', location.pathname + location.search);
}
function start(id) {
  const a = LAB.acts.find((x) => x[0] === id);
  if (!a) return menu();
  history.replaceState(null, '', '#' + id);
  run(id, a[2]());
}
function run(id, P) {
  let i = 0, slips = 0, slipped = false; const lines = []; const N = P.steps.length;
  const top = () => `<div class="top"><button id="back" type="button">‹ Menu</button><div class="bar"><i style="width:${(100 * i) / N}%"></i></div><span class="cnt">${i}/${N}</span></div>`;
  const sheet = () => (lines.length && !P.quick ? `<div class="sheet">${lines.map((l) => `<p>${l}</p>`).join('')}</div>` : '');
  const show = () => {
    if (i === N) {
      const sc = Math.max(0, N - slips);
      done[id] = sc + '/' + N; save(); DUE.done(id, (LAB.acts.find((x) => x[0] === id) || [, id])[1], slips === 0);
      app.innerHTML = top() + `<div class="card"><div class="fig">${figOf(P, N)}</div>${sheet()}<div class="score">${sc}/${N}</div><p>${slips ? 'One point lost per question you missed first time.' : 'Clean. That is full marks.'}</p>${DUE.btn()}<button class="next${DUE.btn() ? ' ghost' : ''}" id="nx" type="button">${P.again ? 'Another one, new numbers' : 'Back to menu'}</button></div>`;
      document.getElementById('back').onclick = menu;
      document.getElementById('nx').onclick = () => (P.again ? start(id) : menu());
      document.getElementById('nx').focus();
      return;
    }
    const s = P.steps[i]; slipped = false;
    const opts = shuf(s.o.map((o, j) => [o, j === 0]));
    const long = opts.some(([o]) => o.replace(/\\[a-z]+/g, 'x').replace(/[${}]/g, '').length > 18);
    app.innerHTML = top() + `<div class="card"><div class="fig" id="fig">${figOf(P, i)}</div>${sheet()}<div class="q">${s.part ? `<span class="part">(${s.part})</span>` : ''}${s.q}</div><div class="opts ${opts.length === 2 && !long ? 'two' : long ? 'long' : ''}">${opts.map(([o, c]) => `<button type="button" data-c="${c ? 1 : 0}">${o}</button>`).join('')}</div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>`;
    document.getElementById('back').onclick = menu;
    app.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => {
      const fb = document.getElementById('fb');
      if (b.dataset.c === '1') {
        b.classList.add('right'); fb.className = 'fb ok'; fb.innerHTML = '✓ Right. ' + s.w;
        app.querySelectorAll('.opts button').forEach((z) => (z.disabled = true));
        if (s.line) lines.push(s.line);
        if (typeof P.fig === 'function') document.getElementById('fig').innerHTML = figOf(P, i + 1);
        setTimeout(() => { i++; show(); }, window.LAB_FAST ? 40 : 1250);
      } else {
        b.classList.add('wrong', 'shake'); b.disabled = true;
        if (!slipped) { slips++; slipped = true; }
        fb.className = 'fb no'; fb.innerHTML = '✗ Not that. ' + s.w;
      }
    }));
  };
  show();
}
window.LAB_RUN = { start, menu };
const h = location.hash.slice(1);
if (h && LAB.acts.some((x) => x[0] === h)) start(h); else menu();
}
