/* PHYS-150 answers by doing (13 Dec 2026, from the lecture-by-lecture research): six new answer kinds for the
   engine, the mechanics gaps with their fix loops, and the helpers that turn picked numbers into typed ones.
   A step uses a kind by carrying its key; the engine asks KINDS for the answer area and the wiring.
     fbd:    build the free-body diagram: forces come out of a tray (with decoys) and are aimed by dragging
     bars:   drag bars (energy, work per force, momentum) to their heights in blocks
     stages: pick the law for each stage of a problem
     graph:  drag the corners of a piecewise-straight graph (u–t, F–x)
     vec:    drag a vector's tip to a stated size and direction
     aim:    set the launch angle, launch, see where it lands
   bind(st, h) gets h = {ok(msg), no(gap, note), miss(gap), give(extra), tries()}: no() costs the step its mark once,
   miss() logs a further gap without a mark, give() shows the answer and moves on. */
const KINDS = {}; window.KINDS = KINDS;
const DEG2 = Math.PI / 180;
const svgPt = (wrap, e) => { const s = wrap.querySelector('svg'); const p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(s.getScreenCTM().inverse()); return [q.x, q.y]; };
const angDiff = (a, b) => { const d = (((a - b) % 360) + 540) % 360 - 180; return Math.abs(d); };
const tip = (x, y, L, d) => [x + L * Math.cos(d * DEG2), y - L * Math.sin(d * DEG2)];
const shufD = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* drag inside a wrapper: down(target, [x, y]) returns a move function or null */
function drag(wrap, down) {
  let mv = null;
  wrap.addEventListener('pointerdown', (e) => { const f = down(e.target, svgPt(wrap, e)); if (!f) return; mv = f; wrap.setPointerCapture(e.pointerId); e.preventDefault(); });
  wrap.addEventListener('pointermove', (e) => { if (mv) mv(svgPt(wrap, e)); });
  const up = () => (mv = null); wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
}
/* report a list of [gap, note] problems: the first costs the mark, the rest are logged */
const report = (h, bad) => { h.no(bad[0][0], bad.map((b) => b[1]).filter(Boolean).join(' ')); bad.slice(1).forEach((b) => h.miss(b[0])); };

/* ---- fbd: {bg, at:[x, y], W?, H?, len?, forces:[{id, name, lab, dir, gap, why?, tol?}], decoys:[{id, name, gap, note}]} ---- */
KINDS.fbd = {
  html: (st) => { const F = st.fbd; F.chips = F.chips || shufD([...F.forces.map((f) => [f.id, f.name]), ...(F.decoys || []).map((d) => [d.id, d.name])]); return `<div class="fbdw dragw"></div><p class="hint">Tap a force to put it on the body, drag its head to aim it, tap it again in the list to take it off.</p><div class="tray">${F.chips.map(([id, n]) => `<button type="button" data-f="${id}" aria-pressed="false">${n}</button>`).join('')}</div><button type="button" class="chkc">Check my diagram</button>`; },
  draw(F, placed, show) {
    const W = F.W || 360, H = F.H || 230, [x, y] = F.at, L = F.len || 62;
    let s = F.bg + `<circle cx="${x}" cy="${y}" r="${L}" fill="none" stroke="#1F4FE0" stroke-opacity=".14" stroke-dasharray="3 5"/>`;
    const seen = [], from = (d) => { const k = seen.filter((e) => angDiff(e, d) < 12).length; seen.push(d); const o = k ? (k % 2 ? 9 : -9) * Math.ceil(k / 2) : 0; return [x - o * Math.sin(d * DEG2), y - o * Math.cos(d * DEG2)]; };
    if (show) F.forces.forEach((f) => { const [ox, oy] = from(f.dir), [a, b] = tip(ox, oy, L, f.dir); s += arr(ox, oy, a, b, { c: '#1F4FE0', dash: true, w: 2, lab: f.lab, op: 0.8 }); });
    seen.length = 0;
    for (const id in placed) {
      const f = F.forces.find((q) => q.id === id) || (F.decoys || []).find((q) => q.id === id), [ox, oy] = from(placed[id]), [a, b] = tip(ox, oy, L, placed[id]);
      s += arr(ox, oy, a, b, { c: '#111', w: 2.6, lab: f.lab || '?' }) + `<circle class="hdl" data-f="${id}" cx="${N1(a)}" cy="${N1(b)}" r="13" fill="#fff" fill-opacity=".01" stroke="#1F4FE0" stroke-width="1.6"/>`;
    }
    return `<svg class="crv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Free-body diagram">${s}</svg>`;
  },
  bind(st, h) {
    const F = st.fbd, wrap = document.getElementById('app').querySelector('.fbdw'), placed = {}, [x, y] = F.at; let show = false, done = false;
    const paint = () => { wrap.innerHTML = KINDS.fbd.draw(F, placed, show); document.getElementById('app').querySelectorAll('.tray button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f in placed)); };
    paint();
    document.getElementById('app').querySelectorAll('.tray button').forEach((b) => (b.onclick = () => {
      if (done) return; const id = b.dataset.f;
      if (id in placed) delete placed[id]; else placed[id] = [70, 20, 160, 115, 340, 250][Object.keys(placed).length % 6];
      paint();
    }));
    drag(wrap, (t) => { const hd = t.closest && t.closest('[data-f]'); if (!hd || done) return null; const id = hd.dataset.f; return ([px, py]) => { placed[id] = Math.round(Math.atan2(y - py, px - x) / DEG2 / 5) * 5; paint(); }; });
    const btn = document.getElementById('app').querySelector('.chkc');
    const check = () => {
      if (done) return; const bad = [];
      (F.decoys || []).forEach((d) => { if (d.id in placed) bad.push([d.gap, d.note]); });
      const gone = F.forces.filter((f) => !(f.id in placed)), off = F.forces.filter((f) => f.id in placed && angDiff(placed[f.id], f.dir) > (f.tol || 18));
      if (gone.length) bad.push([gone[0].gap, gone.length === 1 ? `Missing: ${gone[0].name.toLowerCase()}.${gone[0].why ? ' ' + gone[0].why : ''}` : `Missing: ${gone.map((f) => f.name.toLowerCase()).join(', ')}.`]);
      gone.slice(1).forEach((f) => bad.push([f.gap, '']));
      off.forEach((f) => bad.push([f.gap, `${f.name} points the wrong way.${f.why ? ' ' + f.why : ''}`]));
      if (!bad.length) { done = true; show = true; paint(); btn.disabled = true; return h.ok('✓ Every force, and only those. The dashed blue arrows are the true directions.'); }
      report(h, bad);
      if (h.tries() >= 2) { done = true; show = true; paint(); btn.disabled = true; h.give('The dashed blue arrows are the true diagram.'); }
    };
    btn.onclick = check;
    window.LAB_SOLVE = () => { for (const k in placed) delete placed[k]; F.forces.forEach((f) => (placed[f.id] = f.dir)); check(); };
    window.LAB_WRONG = () => { for (const k in placed) delete placed[k]; if (F.decoys && F.decoys.length) placed[F.decoys[0].id] = 90; check(); };
  },
};

/* ---- bars: {cols:[{lab, v, gap, name?, fixed?}], groups?:[[label, from, to]], min?, max, tol?} values in blocks ---- */
KINDS.bars = {
  html: () => `<div class="barw dragw"></div><p class="hint">Drag the top of each bar to its height. Below the line is negative.</p><button type="button" class="chkc">Check my bars</button>`,
  geom(B) { const n = B.cols.length, min = B.min || 0, x0 = 44, w = 300, top = 34, bot = 186, bh = (bot - top) / (B.max - min), base = bot + min * bh, cw = w / n; return { n, min, x0, w, top, bot, bh, base, cw, bw: Math.min(34, cw * 0.62) }; },
  draw(B, u, show) {
    const G = KINDS.bars.geom(B); let s = '';
    for (let k = G.min; k <= B.max; k++) s += line(G.x0 - 6, G.base - k * G.bh, G.x0 + G.w, G.base - k * G.bh, { c: k ? '#EDEDED' : '#111', w: k ? 1 : 1.4 });
    (B.groups || []).forEach(([lab, a, b]) => { const xa = G.x0 + a * G.cw + 4, xb = G.x0 + (b + 1) * G.cw - 4; s += line(xa, 22, xb, 22, { c: '#BDBDBD' }) + txt((xa + xb) / 2, 16, lab, { size: 11, c: '#777', w: 700 }); });
    B.cols.forEach((c, i) => {
      const cx = G.x0 + (i + 0.5) * G.cw, v = c.fixed ? c.v : u[i], yy = G.base - Math.max(0, v) * G.bh, hh = Math.abs(v) * G.bh;
      if (hh > 0.5) s += `<rect x="${N1(cx - G.bw / 2)}" y="${N1(yy)}" width="${N1(G.bw)}" height="${N1(hh)}" fill="${c.fixed ? '#D9D9D9' : '#1F4FE0'}" fill-opacity="${c.fixed ? 1 : 0.85}"/>`;
      if (show && !c.fixed) s += `<rect x="${N1(cx - G.bw / 2 - 3)}" y="${N1(G.base - Math.max(0, c.v) * G.bh)}" width="${N1(G.bw + 6)}" height="${N1(Math.max(1, Math.abs(c.v) * G.bh))}" fill="none" stroke="#1F4FE0" stroke-width="2" stroke-dasharray="5 3"/>`;
      if (!c.fixed) s += `<rect class="hdl" data-b="${i}" x="${N1(cx - G.bw / 2 - 6)}" y="${N1(G.base - v * G.bh - 9)}" width="${N1(G.bw + 12)}" height="18" fill="#fff" fill-opacity=".01" stroke="#1F4FE0" stroke-width="1.6"/>`;
      s += txt(cx, G.bot + 18 + (G.min < 0 ? 0 : 0), c.lab, { size: 12, it: true });
    });
    return `<svg class="crv" viewBox="0 0 360 ${G.bot + 28}" role="img" aria-label="Bar chart to fill in">${s}</svg>`;
  },
  bind(st, h) {
    const B = st.bars, wrap = document.getElementById('app').querySelector('.barw'), u = B.cols.map((c) => (c.fixed ? c.v : 0)); let show = false, done = false;
    const G = KINDS.bars.geom(B), paint = () => (wrap.innerHTML = KINDS.bars.draw(B, u, show)); paint();
    drag(wrap, (t) => { const hd = t.closest && t.closest('[data-b]'); if (!hd || done) return null; const i = +hd.dataset.b; return ([, py]) => { u[i] = clamp(Math.round(((G.base - py) / G.bh) * 2) / 2, G.min, B.max); paint(); }; });
    const btn = document.getElementById('app').querySelector('.chkc'), tol = B.tol || 0.6;
    const check = () => {
      if (done) return; const bad = [];
      B.cols.forEach((c, i) => { if (!c.fixed && Math.abs(u[i] - c.v) > tol) bad.push([c.gap || st.gap, `${c.name || c.lab} is too ${u[i] > c.v ? 'high' : 'low'}${(u[i] < 0) !== (c.v < 0) && Math.abs(c.v) > tol ? ' (check its sign)' : ''}.`]); });
      if (!bad.length) { done = true; show = true; paint(); btn.disabled = true; return h.ok('✓ Right: the dashed outlines are the true bars.'); }
      report(h, bad);
      if (h.tries() >= 2) { done = true; show = true; paint(); btn.disabled = true; h.give('The dashed outlines are the true bars.'); }
    };
    btn.onclick = check;
    window.LAB_SOLVE = () => { B.cols.forEach((c, i) => (u[i] = c.v)); check(); };
    window.LAB_WRONG = () => { B.cols.forEach((c, i) => { if (!c.fixed) u[i] = c.v + 2; }); check(); };
  },
};

/* ---- stages: {laws:[[id, label]], rows:[{text, law, gap, miss?:{law: [gap, note]}}]} ---- */
KINDS.stages = {
  html: (st) => `<div class="stg">${st.stages.rows.map((r, i) => `<div class="srow"><p><span class="pn">${String(i + 1).padStart(2, '0')}</span>${r.text}</p><div class="tray">${st.stages.laws.map(([id, l]) => `<button type="button" data-r="${i}" data-l="${id}" aria-pressed="false">${l}</button>`).join('')}</div></div>`).join('')}</div><button type="button" class="chkc">Check the stages</button>`,
  bind(st, h) {
    const S = st.stages, pickd = S.rows.map(() => null); let done = false;
    const bs = document.getElementById('app').querySelectorAll('.stg button');
    const paint = () => bs.forEach((b) => b.setAttribute('aria-pressed', pickd[+b.dataset.r] === b.dataset.l));
    bs.forEach((b) => (b.onclick = () => { if (done) return; pickd[+b.dataset.r] = b.dataset.l; paint(); }));
    const btn = document.getElementById('app').querySelector('.chkc');
    const reveal = () => bs.forEach((b) => { b.disabled = true; if (S.rows[+b.dataset.r].law === b.dataset.l) b.classList.add('right'); else if (pickd[+b.dataset.r] === b.dataset.l) b.classList.add('wrong'); });
    const check = () => {
      if (done) return;
      if (pickd.some((p) => p === null)) { document.getElementById('app').querySelector('#fb').className = 'fb no'; document.getElementById('app').querySelector('#fb').innerHTML = 'Pick a law for every stage.'; return; }
      const bad = [];
      S.rows.forEach((r, i) => { if (pickd[i] !== r.law) { const m = (r.miss || {})[pickd[i]] || [r.gap || st.gap, `Stage ${i + 1}: not that law.`]; bad.push(m); } });
      if (!bad.length) { done = true; reveal(); btn.disabled = true; return h.ok('✓ Right law for every stage.'); }
      report(h, bad);
      if (h.tries() >= 2) { done = true; reveal(); btn.disabled = true; h.give(''); }
    };
    btn.onclick = check;
    window.LAB_SOLVE = () => { S.rows.forEach((r, i) => (pickd[i] = r.law)); check(); };
    window.LAB_WRONG = () => { S.rows.forEach((r, i) => (pickd[i] = S.laws.find(([id]) => id !== r.law)[0])); check(); };
  },
};

/* ---- graph: {T, lo, hi, lab, tl, u, tu, pts:[[t, v, mode('fix' | 'y' | 'xy'), name, gap]], area?} piecewise straight ---- */
KINDS.graph = {
  html: () => `<div class="grw dragw"></div><p class="hint">Drag the round handles. Each one shows its value.</p><button type="button" class="chkc">Check my graph</button>`,
  geom(Gr) { const x = 46, y = 16, w = 290, h = 160, X = (t) => x + (t / Gr.T) * w, Y = (v) => y + h - ((v - Gr.lo) / (Gr.hi - Gr.lo)) * h; return { x, y, w, h, X, Y }; },
  draw(Gr, u, show) {
    const G = KINDS.graph.geom(Gr), y0 = G.Y(clamp(0, Gr.lo, Gr.hi)); let s = line(G.x, G.y, G.x, G.y + G.h, { w: 1 }) + line(G.x, y0, G.x + G.w, y0, { w: 1 });
    s += txt(G.x + 4, G.y + 2, Gr.lab, { a: 'start', size: 12, it: true }) + txt(G.x + G.w, y0 + 14, Gr.tl || 't', { a: 'end', size: 11, it: true, c: '#777' });
    for (let k = 1; k <= 4; k++) { const v = Gr.lo + ((Gr.hi - Gr.lo) * k) / 4; s += line(G.x, G.Y(v), G.x + G.w, G.Y(v), { c: '#F0F0F0' }) + txt(G.x - 5, G.Y(v) + 4, f3(v), { a: 'end', size: 9, c: '#999', w: 600 }); }
    const path = (P) => 'M' + P.map(([t, v]) => N1(G.X(t)) + ' ' + N1(G.Y(v))).join('L');
    if (Gr.area) s += `<path d="${path(u)}L${N1(G.X(u[u.length - 1][0]))} ${N1(y0)}L${N1(G.X(u[0][0]))} ${N1(y0)}Z" fill="#1F4FE0" fill-opacity=".12"/>`;
    if (show) s += `<path d="${path(Gr.pts)}" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-dasharray="6 4"/>`;
    s += `<path d="${path(u)}" fill="none" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/>`;
    u.forEach(([t, v], i) => {
      const md = Gr.pts[i][2];
      s += md === 'fix' ? `<circle cx="${N1(G.X(t))}" cy="${N1(G.Y(v))}" r="4" fill="#111"/>` : `<circle class="hdl" data-p="${i}" cx="${N1(G.X(t))}" cy="${N1(G.Y(v))}" r="12" fill="url(#gbeadOn)" filter="url(#gsh)"/>` + txt(G.X(t) + (i === u.length - 1 ? -14 : 14), G.Y(v) - 12, md === 'xy' ? `${f3(v)} at ${f3(t)} ${Gr.tu || 's'}` : `${f3(v)}`, { a: i === u.length - 1 ? 'end' : 'start', size: 11, c: '#1F4FE0' });
      if (md !== 'xy') s += txt(G.X(t), G.y + G.h + 16, f3(t), { size: 10, c: '#777' });
    });
    return `<svg class="crv" viewBox="0 0 360 200" role="img" aria-label="Graph to sketch">${s}</svg>`;
  },
  bind(st, h) {
    const Gr = st.graph, wrap = document.getElementById('app').querySelector('.grw'), G = KINDS.graph.geom(Gr); let show = false, done = false;
    const u = Gr.pts.map(([t, v, md], i) => (md === 'fix' ? [t, v] : md === 'xy' ? [i < Gr.pts.length - 1 ? (Gr.pts[i - 1][0] + Gr.pts[i + 1][0]) / 2 : Gr.T * 0.92, 0.5 * (Gr.lo + Gr.hi)] : [t, Gr.lo >= 0 ? (Gr.lo + Gr.hi) / 2 : 0]));
    const paint = () => (wrap.innerHTML = KINDS.graph.draw(Gr, u, show)); paint();
    const vs = (Gr.hi - Gr.lo) / 100, ts = Gr.T / 200, snap = (v, s) => Math.round(v / s) * s;
    drag(wrap, (t) => { const hd = t.closest && t.closest('[data-p]'); if (!hd || done) return null; const i = +hd.dataset.p; return ([px, py]) => {
      u[i][1] = clamp(snap(Gr.lo + ((G.y + G.h - py) / G.h) * (Gr.hi - Gr.lo), vs), Gr.lo, Gr.hi);
      if (Gr.pts[i][2] === 'xy') { const a = i ? u[i - 1][0] + ts : 0, b = i < u.length - 1 ? u[i + 1][0] - ts : Gr.T; u[i][0] = clamp(snap(((px - G.x) / G.w) * Gr.T, ts), a, b); }
      paint(); }; });
    const btn = document.getElementById('app').querySelector('.chkc'), tv = (Gr.tolV || 0.05) * (Gr.hi - Gr.lo), tt = (Gr.tolT || 0.04) * Gr.T;
    const check = () => {
      if (done) return; const bad = [];
      Gr.pts.forEach(([t, v, md, nm, gp], i) => { if (md === 'fix') return; const offV = Math.abs(u[i][1] - v) > tv, offT = md === 'xy' && Math.abs(u[i][0] - t) > tt; if (offV || offT) bad.push([gp || st.gap, `${nm || 'A corner'}: ${offT ? `the time is off` : ''}${offT && offV ? ' and ' : ''}${offV ? `the value is too ${u[i][1] > v ? 'high' : 'low'}` : ''}.`]); });
      if (!bad.length) { done = true; show = true; paint(); btn.disabled = true; return h.ok('✓ Right: the dashed blue line is the true graph.'); }
      report(h, bad);
      if (h.tries() >= 2) { done = true; show = true; paint(); btn.disabled = true; h.give('The dashed blue line is the true graph.'); }
    };
    btn.onclick = check;
    window.LAB_SOLVE = () => { Gr.pts.forEach(([t, v], i) => (u[i] = [t, v])); check(); };
    window.LAB_WRONG = () => { Gr.pts.forEach(([t, v, md], i) => { if (md !== 'fix') u[i][1] = clamp(v + 0.3 * (Gr.hi - Gr.lo), Gr.lo, Gr.hi); }); check(); };
  },
};

/* ---- vec: {mag, dir, max, step, lab, u, gap:{dir, mag}, tolDeg?, tolMag?} drag the tip; the length reads out, the angle does not ---- */
KINDS.vec = {
  html: () => `<div class="vecw dragw"></div><p class="hint">Drag the arrow's head. The rings are every ${'step'} units apart; the angle is yours to judge.</p><button type="button" class="chkc">Check my vector</button>`,
  draw(V, u, show) {
    const cx = 180, cy = 130, R = 112, sc = R / V.max; let s = '';
    for (let r = V.step; r <= V.max + 1e-9; r += V.step) s += `<circle cx="${cx}" cy="${cy}" r="${N1(r * sc)}" fill="none" stroke="#EDEDED"/>`;
    for (let a = 0; a < 360; a += 15) { const [x1, y1] = tip(cx, cy, R - (a % 45 ? 4 : 8), a), [x2, y2] = tip(cx, cy, R + 2, a); s += line(x1, y1, x2, y2, { c: a % 90 ? '#CFCFCF' : '#999' }); }
    s += line(cx - R - 8, cy, cx + R + 8, cy, { w: 1 }) + line(cx, cy + R + 8, cx, cy - R - 8, { w: 1 }) + txt(cx + R + 12, cy + 4, '+x', { a: 'start', size: 11, c: '#777', it: true }) + txt(cx, cy - R - 12, '+y', { size: 11, c: '#777', it: true });
    if (show) { const [a, b] = tip(cx, cy, V.mag * sc, V.dir); s += arr(cx, cy, a, b, { c: '#1F4FE0', dash: true, w: 2 }); }
    const [a, b] = tip(cx, cy, u.m * sc, u.d);
    s += arr(cx, cy, a, b, { c: '#111', w: 2.8, lab: V.lab }) + `<circle class="hdl" data-v="1" cx="${N1(a)}" cy="${N1(b)}" r="13" fill="#fff" fill-opacity=".01" stroke="#1F4FE0" stroke-width="1.6"/>`;
    s += txt(14, 20, `|${V.lab}| = ${f3(u.m)} ${V.u || ''}`, { a: 'start', size: 12, c: '#1F4FE0' });
    return `<svg class="crv" viewBox="0 0 360 262" role="img" aria-label="Place the vector">${s}</svg>`;
  },
  bind(st, h) {
    const V = st.vec, wrap = document.getElementById('app').querySelector('.vecw'), u = { m: V.max * 0.45, d: V.start === undefined ? 0 : V.start }; let show = false, done = false;
    document.getElementById('app').querySelector('.hint').textContent = `Drag the arrow's head. Rings are ${V.step} ${V.u || ''} apart; the angle is yours to judge.`;
    const paint = () => (wrap.innerHTML = KINDS.vec.draw(V, u, show)); paint();
    const sc = 112 / V.max;
    drag(wrap, (t) => { const hd = t.closest && t.closest('[data-v]'); if (!hd || done) return null; return ([px, py]) => { u.d = Math.round(Math.atan2(130 - py, px - 180) / DEG2); u.m = clamp(Math.round((Math.hypot(px - 180, py - 130) / sc) / (V.step / 10)) * (V.step / 10), 0, V.max); paint(); }; });
    const btn = document.getElementById('app').querySelector('.chkc');
    const check = () => {
      if (done) return; const bad = [];
      if (angDiff(u.d, V.dir) > (V.tolDeg || 5)) bad.push([(V.gap || {}).dir || st.gap, 'The direction is off: from which axis is the angle measured, and which way?']);
      if (Math.abs(u.m - V.mag) > (V.tolMag || 0.06) * V.mag) bad.push([(V.gap || {}).mag || st.gap, `The length should be ${f3(V.mag)} ${V.u || ''}.`]);
      if (!bad.length) { done = true; show = true; paint(); btn.disabled = true; return h.ok('✓ Right.'); }
      report(h, bad);
      if (h.tries() >= 2) { done = true; show = true; paint(); btn.disabled = true; h.give('The dashed blue arrow is the true vector.'); }
    };
    btn.onclick = check;
    window.LAB_SOLVE = () => { u.m = V.mag; u.d = V.dir; check(); };
    window.LAB_WRONG = () => { u.m = V.mag; u.d = V.dir + 90; check(); };
  },
};

/* ---- aim: {y0, u0, x, tol, xmax, sol} pick the angle, launch, see where it lands (three launches before the answer) ---- */
const landX = (y0, u0, th) => { const ux = u0 * Math.cos(th * DEG2), uy = u0 * Math.sin(th * DEG2), t = (uy + Math.sqrt(uy * uy + 2 * g * y0)) / g; return [ux * t, t]; };
KINDS.aim = {
  html: () => `<div class="aimw"></div><label class="aiml">Angle <input type="range" min="-30" max="75" step="1" value="10" aria-label="Launch angle"><b>10°</b></label><button type="button" class="chkc">Launch</button>`,
  draw(A, th, shots) {
    const W = 360, H = 210, gy = 186, sx = (W - 40) / A.xmax, x0 = 34, top = gy - A.y0 * sx;
    const X = (x) => x0 + x * sx, Y = (y) => gy - y * sx;
    let s = ground(10, 350, gy) + `<rect x="10" y="${N1(top)}" width="${x0 - 10}" height="${N1(gy - top)}" fill="#F4F6FD" stroke="#111" stroke-width="1.2"/>` + txt(14, top - 6, A.y0 + ' m', { a: 'start', size: 11, c: '#777' });
    s += `<rect x="${N1(X(A.x - A.tol))}" y="${gy - 5}" width="${N1(2 * A.tol * sx)}" height="5" fill="#1F4FE0"/>` + line(X(A.x), gy - 5, X(A.x), gy - 30, { c: '#1F4FE0', w: 1.6 }) + `<path d="M${N1(X(A.x))} ${gy - 30}l14 5l-14 5z" fill="#1F4FE0"/>` + txt(X(A.x), gy + 16, f3(A.x) + ' m', { size: 11, c: '#1F4FE0' });
    shots.forEach(([th2, xl], k) => { const pts = []; const [, T] = landX(A.y0, A.u0, th2); for (let i = 0; i <= 40; i++) { const t = (T * i) / 40; pts.push([X(A.u0 * Math.cos(th2 * DEG2) * t), Y(A.y0 + A.u0 * Math.sin(th2 * DEG2) * t - 0.5 * g * t * t)]); } s += trail(pts, { op: k === shots.length - 1 ? 0.8 : 0.3 }) + `<circle cx="${N1(X(xl))}" cy="${gy}" r="4" fill="#111"/>`; });
    const [a, b] = tip(x0, top, 34, th); s += arr(x0, top, a, b, { c: '#111', w: 2.6, lab: 'u₀' }) + ball(x0, top, 7);
    return `<svg class="crv" viewBox="0 0 ${W} ${H + 14}" role="img" aria-label="Launch from the roof">${s}</svg>`;
  },
  bind(st, h) {
    const A = st.aim, wrap = document.getElementById('app').querySelector('.aimw'), rg = document.getElementById('app').querySelector('.aiml input'), out = document.getElementById('app').querySelector('.aiml b'), shots = []; let th = 10, done = false;
    const paint = () => (wrap.innerHTML = KINDS.aim.draw(A, th, shots)); paint();
    rg.oninput = () => { th = +rg.value; out.textContent = th + '°'; paint(); };
    const btn = document.getElementById('app').querySelector('.chkc');
    const fire = () => {
      if (done) return; const [xl] = landX(A.y0, A.u0, th); shots.push([th, xl]); paint();
      if (Math.abs(xl - A.x) <= A.tol) { done = true; btn.disabled = true; rg.disabled = true; return h.ok(`✓ It lands at ${f3(xl)} m.`); }
      h.no(st.gap, `It lands at ${f3(xl)} m: ${xl < A.x ? 'short' : 'long'} by ${f3(Math.abs(xl - A.x))} m.`);
      if (h.tries() >= 3) { done = true; btn.disabled = true; rg.disabled = true; th = A.sol; shots.push([A.sol, landX(A.y0, A.u0, A.sol)[0]]); paint(); h.give(`About ${Math.round(A.sol)}° does it.`); }
    };
    btn.onclick = fire;
    window.LAB_SOLVE = () => { th = A.sol; fire(); };
    window.LAB_WRONG = () => { th = A.sol > 20 ? -20 : 70; fire(); };
  },
};
/* the angle (from −30° to 75°) that lands closest to x, for aim.sol */
const aimSol = (y0, u0, x) => { let best = 0, e = 1e9; for (let a = -30; a <= 75; a += 0.25) { const d = Math.abs(landX(y0, u0, a)[0] - x); if (d < e) { e = d; best = a; } } return best; };

/* ---- numbers typed, not picked: a step whose options came from nopts becomes a typed answer; its other options
   stay as known slips (they name the step's gap). Concept options in words stay as quick checks. ---- */
function typed(P, gap) {
  if (!P || !P.steps) return P;
  P.steps = P.steps.map((s) => {
    const sg = s.gap || gap;
    if (s.o && !s.o.num && !s.keep) { // plain numbers in words ("0.347", "12.0 N"): read them back
      const rd = s.o.map((o) => String(o).replace(/<[^>]+>|\$/g, '').trim().match(/^([−-]?\d+(?:\.\d+)?)\s*([^\d\s=]*)$/));
      if (rd.every((m) => m) && new Set(rd.map((m) => m[2])).size === 1) s = { ...s, o: Object.assign(s.o.slice(), { num: { v: +rd[0][1].replace('−', '-'), u: rd[0][2], wrong: rd.slice(1).map((m) => +m[1].replace('−', '-')) } }) };
    }
    if (!s.o || !s.o.num || s.keep) return sg && !s.gap ? { ...s, gap: sg } : s;
    const { v, u, wrong } = s.o.num, t = { ...s, num: { v, u, miss: wrong.map((w) => [w, sg, 'That value comes from a usual slip here.']) }, gap: sg };
    delete t.o; return t;
  });
  return P;
}
/* tag every plate: TAGS = {plate: [predict gap, turn gap]}; build-before-play steps go first in Predict */
function dress(LAB, TAGS, FIRST = {}) {
  LAB.plates.forEach((p) => {
    const [pg, tg] = TAGS[p.id] || [], P0 = p.predict, T0 = p.turn;
    p.predict = () => { const P = typed(P0(), pg); if (FIRST[p.id]) P.steps = [].concat(FIRST[p.id](P)).concat(P.steps); return P; };
    p.turn = () => typed(T0(), tg);
  });
}

/* ---- scenes for free-body diagrams ---- */
const FBX = {
  flat: (lab = 'm', rope) => ({ bg: ground(14, 346, 160) + box(150, 120, 60, 40, { lab }) + (rope === undefined ? '' : line(210, 140, 210 + 120 * Math.cos(rope * DEG2), 140 - 120 * Math.sin(rope * DEG2), { c: '#BDBDBD', w: 1.4 })), at: [180, 140] }),
  incline: (th, lab = 'm') => { const x0 = 40, y0 = 196, L = 300, x1 = x0 + L * Math.cos(th * DEG2), y1 = y0 - L * Math.sin(th * DEG2), mx = x0 + 0.55 * L * Math.cos(th * DEG2), my = y0 - 0.55 * L * Math.sin(th * DEG2);
    return { bg: `<path d="M${x0} ${y0}L${N1(x1)} ${N1(y1)}L${N1(x1)} ${y0}Z" fill="#F4F6FD" stroke="#111" stroke-width="1.4"/>` + box(mx - 24, my - 30, 48, 30, { rot: -th, cx: mx, cy: my, lab }) + txt(x0 + 44, y0 - 6, th + '°', { size: 11, c: '#777' }), at: [mx - 15 * Math.sin(th * DEG2), my - 15 * Math.cos(th * DEG2)] }; },
  hang: (lab = 'm') => ({ bg: line(120, 14, 240, 14, { w: 2 }) + line(180, 14, 180, 92, { c: '#999', w: 1.4 }) + box(155, 92, 50, 40, { lab }), at: [180, 112] }),
  hump: () => ({ bg: `<path d="M10 200Q180 60 350 200" fill="#F4F6FD" stroke="#111" stroke-width="1.6"/>` + box(155, 106, 50, 24, { lab: 'car' }), at: [180, 118] }),
  looptop: () => ({ bg: `<circle cx="180" cy="190" r="110" fill="none" stroke="#111" stroke-width="1.6"/>` + box(155, 80, 50, 22, { lab: 'car' }) + txt(180, 200, 'centre', { size: 10, c: '#999' }) + `<circle cx="180" cy="190" r="2.5" fill="#999"/>`, at: [180, 91], H: 230 }),
  ring: (th, sign = true) => ({ bg: `<rect x="10" y="40" width="10" height="150" fill="#E9E9E9"/>` + line(20, 14, 350, 14, { w: 2 }) + line(20, 104, 180, 104, { c: '#999', w: 1.4 }) + line(180, 104, 180 + 90 / Math.tan(th * DEG2), 14, { c: '#999', w: 1.4 }) + line(180, 104, 180, 170, { c: '#999', w: 1.4 }) + (sign ? box(160, 170, 40, 30, { lab: 'sign' }) : '') + `<circle cx="180" cy="104" r="6" fill="none" stroke="#111" stroke-width="2"/>` + txt(204, 98, 'O', { size: 12 }), at: [180, 104] }),
};
const D_MOTION = { id: 'motion', name: 'Force of motion', gap: 'nomotion', note: 'There is no "force of motion": a body keeps moving with no force along its motion.' };
const D_CENTRI = { id: 'centri', name: 'Centripetal force', gap: 'centri', note: '"Centripetal" is not an extra force: it is the name for the net inward force, made of the real forces already there.' };
const F_W = (lab = 'mg') => ({ id: 'w', name: 'Weight', lab, dir: 270, gap: 'fbd' });

/* ---- the mechanics gaps (each lab takes the ones its plates can show) ---- */
const PG = {
  axis: { name: 'Angle from the right axis', why: 'Turn every direction into an angle from +x, anticlockwise, before any sin or cos: from +y it is 90° ± α, from −x it is 180° ± α. Then $F_x = F\\cos\\theta$, $F_y = F\\sin\\theta$ and the signs come out by themselves.',
    alt: 'Sketch the arrow first and say out loud which components are negative. If your numbers disagree with the sketch, the angle was measured from the wrong axis.',
    drill: () => { const F = pick([80, 120, 150, 200, 260]), a = pick([20, 25, 30, 35, 40]), [w, th] = pick([[`${a}° to the left of the +y axis`, 90 + a], [`${a}° below the −x axis`, 180 + a], [`${a}° above the −x axis`, 180 - a], [`${a}° to the right of the −y axis`, 270 + a]]);
      return pick([() => ({ q: `F = ${F} N at ${w}. Place it.`, vec: { mag: F, dir: th, max: 300, step: 50, lab: 'F', u: 'N', gap: { dir: 'axis' } }, w: `That is ${th}° from +x.` }),
        () => ({ q: `F = ${F} N at ${w}. $F_x$ =`, num: { v: F * Math.cos(th * DEG2), u: 'N', miss: [[F * Math.cos(a * DEG2), 'axis', 'That is the size with cos of the given angle: measure from +x first.'], [F * Math.sin(a * DEG2), 'axis', 'Sign and axis: measure the angle from +x.'], [-F * Math.sin(th * DEG2), 'axis', 'That is sin, the y-part.']] }, w: `$F_x = ${F}\\cos ${th}° = ${f3(F * Math.cos(th * DEG2))}$ N.` })])(); } },
  dotcross: { name: 'Dot product or cross product', why: 'Dot: matching letters multiplied and added, $A_xB_x + A_yB_y + A_zB_z$, a number. Cross: crossed letters with a minus, $A_xB_y - A_yB_x$ for the $\\hat k$ part, a vector.',
    alt: 'Dot measures how much the two point the same way (cos); cross measures the area they span (sin). Check: $\\cos^2\\varphi + \\sin^2\\varphi = 1$ with both.',
    drill: () => { const a = R(-4, 5) || 2, b = R(-4, 5) || 3, c = R(-4, 5) || -1, d = R(-4, 5) || 4; const dot = a * c + b * d, cr = a * d - b * c; if (dot === cr) return PG.dotcross.drill();
      return pick([() => ({ q: `$\\vec A = ${a}\\hat\\imath ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\hat\\jmath$, $\\vec B = ${c}\\hat\\imath ${d < 0 ? '-' : '+'} ${Math.abs(d)}\\hat\\jmath$. $\\vec A\\cdot\\vec B$ =`, num: { v: dot, u: '', miss: [[cr, 'dotcross', 'That is the k-part of the cross product.']] }, w: `$(${a})(${c}) + (${b})(${d}) = ${dot}$.` }),
        () => ({ q: `$\\vec A = ${a}\\hat\\imath ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\hat\\jmath$, $\\vec B = ${c}\\hat\\imath ${d < 0 ? '-' : '+'} ${Math.abs(d)}\\hat\\jmath$. The $\\hat k$ part of $\\vec A\\times\\vec B$ =`, num: { v: cr, u: '', miss: [[dot, 'dotcross', 'That is the dot product.'], [-cr, 'dotcross', 'Order: $A_xB_y - A_yB_x$.']] }, w: `$(${a})(${d}) - (${b})(${c}) = ${cr}$.` })])(); } },
  slope: { name: 'Slope of u–t is a; its height is u', why: 'On a u–t graph the height is the velocity, the slope is the acceleration, and the area underneath is the displacement. A straight line means constant a.',
    alt: 'Ask "what is changing?". If u changes by 12 m/s in 3 s, the slope is 4 m/s². The graph is not a picture of the path.',
    drill: () => { const u0 = pick([0, 2, 4, 6]), a = pick([2, 3, 4]), t1 = pick([2, 3, 4]), t2 = t1 + pick([2, 3]), u1 = u0 + a * t1;
      return pick([() => ({ q: `From ${u0} m/s it speeds up at ${a} m/s² for ${t1} s, then holds its speed until ${t2} s. Sketch u–t.`, graph: { T: t2, lo: 0, hi: Math.ceil((u1 * 1.25) / 5) * 5, lab: 'u (m/s)', tl: 't (s)', pts: [[0, u0, 'y', 'The start', 'slope'], [t1, u1, 'y', `At ${t1} s`, 'slope'], [t2, u1, 'y', `At ${t2} s`, 'slope']] }, w: `Up with slope ${a} to ${u1} m/s, then flat.` }),
        () => ({ q: `A u–t line goes from ${u0} m/s to ${u1} m/s in ${t1} s. The acceleration =`, num: { v: a, u: 'm/s²', miss: [[u1, 'slope', 'That is the height at the end, not the slope.'], [((u0 + u1) / 2) * t1, 'slope', 'That is the area: the displacement.']] }, w: `Slope = ${u1 - u0}/${t1}.` })])(); } },
  freefall: { name: 'After the engine stops, a = −g', why: 'Once the engine (or the hand) lets go, only gravity acts: $a = -9.8$ m/s² on the way up, at the top and on the way down. The body keeps rising until u reaches 0.',
    alt: 'The velocity is whatever it was when the engine stopped; the acceleration jumps to −g at once. Velocity carries over, acceleration does not.',
    drill: () => { const A = pick([10, 12, 15, 20]), t = pick([2, 3, 4, 5]), u = A * t;
      return pick([() => ({ q: `A rocket accelerates up at ${A} m/s² for ${t} s, then the engine stops. It keeps rising for another… (s)`, num: { v: u / g, u: 's', miss: [[0, 'freefall', 'It does not stop at once: it is still moving up at ' + u + ' m/s.'], [u / A, 'freefall', 'After the engine stops, a is −g, not ' + A + '.']] }, w: `$0 = ${u} - 9.8t$.` }),
        () => ({ q: `Engine off at ${u} m/s, going up. How much higher does it rise? (m)`, num: { v: (u * u) / (2 * g), u: 'm', miss: [[(u * u) / g, 'freefall', 'You left out the 2 in $2a\\Delta y$.'], [(u * u) / (2 * A), 'freefall', 'After the engine stops, a is −g.']] }, w: `$0 = ${u}^2 - 2(9.8)\\Delta y$.` })])(); } },
  not: { name: 'No time given: the equation without t', why: 'Pick the constant-acceleration equation by the one quantity the problem neither gives nor asks for. No t: $u^2 = u_0^2 + 2a\\Delta x$.',
    alt: 'List u₀, u, a, Δx, t. Cross out the one you neither know nor want. The equation without it is the one.',
    drill: () => { const u0 = pick([8, 10, 12, 15, 20]), d = pick([4, 5, 8, 10, 20]); return { q: `From ${u0} m/s it stops in ${d} m. a =`, num: { v: -(u0 * u0) / (2 * d), u: 'm/s²', miss: [[(u0 * u0) / (2 * d), 'not', 'Sign: it slows down.'], [-u0 / d, 'not', 'That divides a speed by a distance: use $u^2 = u_0^2 + 2a\\Delta x$.'], [-(u0 * u0) / d, 'not', 'You left out the 2.']] }, w: `$0 = ${u0}^2 + 2a(${d})$.` }; } },
  split: { name: 'Split x and y; time from y', why: 'There is no single projectile equation. x and y are two problems that share only t: x at constant $u_x$, y with $a = -g$. Get t from the one you know most about (usually y), then use it in the other.',
    alt: 'Drop a ball and throw one sideways from the same height: they land together. The sideways speed changes nothing in y.',
    drill: () => { const h = pick([4.9, 19.6, 44.1, 78.4]), u0 = pick([5, 8, 10, 12, 15]), t = Math.sqrt((2 * h) / g);
      return pick([() => ({ q: `Thrown sideways at ${u0} m/s from ${h} m. Time to land (s)?`, num: { v: t, u: 's', miss: [[h / u0, 'split', 'Height over a sideways speed mixes x and y. Time comes from y alone.'], [Math.sqrt(h / g), 'split', '$h = \\tfrac12gt^2$: you lost the 2.']] }, w: `$${h} = \\tfrac12(9.8)t^2$.` }),
        () => ({ q: `Thrown sideways at ${u0} m/s from ${h} m. How far out does it land (m)?`, num: { v: u0 * t, u: 'm', miss: [[h, 'split', 'That is the height.'], [u0 * Math.sqrt(h / g), 'split', 'The time is $\\sqrt{2h/g}$.']] }, w: `$t = ${f3(t)}$ s from y, then $x = ${u0}t$.` })])(); } },
  y0: { name: 'Launch from a height: add y₀', why: "The sheet's projectile y starts at 0. From a roof of height h, write $y = h + (u_0\\sin\\theta)t - \\tfrac12gt^2$ and land at y = 0 (or put the origin on the roof and land at y = −h).",
    alt: 'Time to come back to roof level is $2u_0\\sin\\theta/g$; the ball still has the whole height of the roof to fall after that.',
    drill: () => { const h = pick([10, 15, 20, 25]), u0 = pick([10, 12, 15, 16, 20]), th = pick([30, 37, 40, 45]), uy = u0 * Math.sin(th * DEG2), t = (uy + Math.sqrt(uy * uy + 2 * g * h)) / g;
      return { q: `Kicked at ${u0} m/s, ${th}° up, from a ${h} m roof. Time in the air (s)?`, num: { v: t, u: 's', miss: [[(2 * uy) / g, 'y0', 'That is the time back to roof level: it still has to fall ' + h + ' m.'], [uy / g, 'y0', 'That is only the time to the top.']] }, w: `$0 = ${h} + ${f3(uy)}t - 4.9t^2$, the positive root.` }; } },
  top: { name: 'At the top, u = u₀cos θ, not 0', why: 'At the highest point only $u_y$ is zero. $u_x = u_0\\cos\\theta$ all the way, so the speed at the top is $u_0\\cos\\theta$, and a is still −g.',
    alt: 'If the speed at the top were 0, the ball would fall straight down from there. It does not: it keeps moving sideways.',
    drill: () => { const u0 = pick([10, 15, 20, 25]), th = pick([30, 40, 53, 60]); return { q: `Launched at ${u0} m/s, ${th}° up. Speed at the top (m/s)?`, num: { v: u0 * Math.cos(th * DEG2), u: 'm/s', miss: [[0, 'top', 'Only $u_y$ is zero at the top.'], [u0 * Math.sin(th * DEG2), 'top', 'That is the vertical part at launch, which is the part that vanishes.']] }, w: '$u_x$ never changes.' }; } },
  arad: { name: 'a_rad = u²/R, towards the centre', why: 'In a circle at constant speed the acceleration points to the centre, with size $u^2/R$. Double the speed, four times the acceleration.',
    alt: 'Check the units: (m/s)²/m = m/s². u/R or u²R would not be an acceleration.',
    drill: () => { const u = pick([4, 6, 8, 10, 12]), r = pick([2, 4, 5, 8, 10]); return { q: `${u} m/s round a circle of radius ${r} m. $a_{rad}$ =`, num: { v: (u * u) / r, u: 'm/s²', miss: [[u / r, 'arad', 'The speed is squared.'], [u * u * r, 'arad', 'Divide by R.']] }, w: `$${u}^2/${r}$.` }; } },
  nomotion: { name: 'No "force of motion"', why: 'A body moving at constant velocity needs no force along its motion (first law). Only push, pull, weight, normal, tension, friction, spring: forces something else exerts on it.',
    alt: 'For every arrow you draw, name what pushes or pulls. "The motion" is not a thing that pushes.',
    drill: () => pick([() => ({ q: 'A puck slides to the right across smooth ice. Build its free-body diagram.', fbd: { ...FBX.flat('puck'), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'fbd' }], decoys: [D_MOTION, { id: 'f', name: 'Friction', gap: 'fbd', note: 'Smooth ice: no friction.' }] }, w: 'Weight and normal force only. Nothing pushes it along.' }),
      () => ({ q: 'A ball is in the air after being thrown up, still rising. Build its free-body diagram (no air drag).', fbd: { bg: ground(14, 346, 210) + ball(180, 110, 14), at: [180, 110], forces: [F_W()], decoys: [{ id: 'up', name: 'Force of the throw', gap: 'nomotion', note: 'The hand let go: the throw is not a force on it any more.' }, D_MOTION] }, w: 'Only its weight. It rises because it is still moving up, not because something pushes.' })])() },
  nmg: { name: 'N is not always mg', why: 'N is whatever the vertical (or perpendicular) balance needs: $N = mg$ only on flat ground with nothing else pulling up or down. A rope pulling up lowers it; a push down raises it; a slope makes it $mg\\cos\\theta$.',
    alt: 'Write $\\sum F_y = 0$ (or $= ma_y$) every time, and solve it for N. Never write N = mg from memory.',
    drill: () => { const m = pick([5, 8, 10, 12, 20]), F = pick([20, 30, 40, 50]), th = pick([20, 30, 37, 45]); const up = Math.random() < 0.5, Nv = m * g + (up ? -1 : 1) * F * Math.sin(th * DEG2);
      return { q: `A ${m} kg box is ${up ? 'pulled' : 'pushed'} with ${F} N at ${th}° ${up ? 'above' : 'below'} the horizontal. N =`, num: { v: Nv, u: 'N', miss: [[m * g, 'nmg', 'N = mg ignores the vertical part of F.'], [m * g + (up ? 1 : -1) * F * Math.sin(th * DEG2), 'nmg', 'Sign: does F lift the box or press it down?'], [m * g + (up ? -1 : 1) * F * Math.cos(th * DEG2), 'axis', 'The vertical part is $F\\sin\\theta$.']] }, w: `$N = mg ${up ? '-' : '+'} F\\sin ${th}°$.` }; } },
  kinforce: { name: 'Speed + distance → a → force', why: 'Two lectures, two steps. A force always comes from $\\sum F = ma$, so find a first, from kinematics; with no time, $u^2 = u_0^2 + 2a\\Delta x$.',
    alt: 'Ask "what does ΣF = ma need?" It needs a. Where can a come from? From the motion you were told about.',
    drill: () => { const m = pick([0.5, 1, 2, 3]), u0 = pick([4, 6, 8, 10]), d = pick([2, 4, 4.5, 5, 8]), a = (u0 * u0) / (2 * d); return { q: `A ${m} kg block slides at ${u0} m/s and stops in ${d} m. Friction force (N)?`, num: { v: m * a, u: 'N', miss: [[(m * u0) / d, 'kinforce', 'mu/d is not a force law. Find a with $u^2 = u_0^2 + 2a\\Delta x$, then $f = ma$.'], [(m * u0 * u0) / d, 'kinforce', 'The 2 in $2a\\Delta x$ is missing.'], [a, 'kinforce', 'That is a. Now multiply by m.']] }, w: `$a = ${u0}^2/(2 \\cdot ${d})$, then $f = ma$.` }; } },
  fbd: { name: 'Every force on the body, and only those', why: 'Draw the body alone. Weight straight down; then one force for each thing touching it: the surface (N perpendicular to it, friction along it), each rope (pulling away along the rope), each spring.',
    alt: 'Go round the edge of the body and list what touches it. Add weight. That is the whole list: nothing else gets an arrow.',
    drill: () => { const th = pick([20, 25, 30, 35]); return pick([() => ({ q: `A block rests on a ${th}° slope without slipping. Build its free-body diagram.`, fbd: { ...FBX.incline(th), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90 - th, gap: 'nmg', why: 'N is perpendicular to the slope.' }, { id: 'fs', name: 'Static friction', lab: 'f', dir: 180 - th, gap: 'static', why: 'It holds the block from sliding down, so it points up the slope.' }], decoys: [{ id: 'down', name: 'Force down the slope', gap: 'fbd', note: 'The pull down the slope is part of the weight, not a separate force.' }, D_MOTION] }, w: 'Weight, N perpendicular to the slope, friction up the slope.' }),
      () => ({ q: 'A lamp hangs at rest from one cord. Build its free-body diagram.', fbd: { ...FBX.hang('lamp'), forces: [F_W(), { id: 't', name: 'Tension', lab: 'T', dir: 90, gap: 'fbd' }], decoys: [{ id: 'n', name: 'Normal force', gap: 'fbd', note: 'Nothing presses on it from below.' }] }, w: 'Weight down, tension up along the cord.' })])(); } },
  atwood: { name: 'Two bodies, one T, one |a|', why: 'One light string over a frictionless pulley: the same T pulls on both bodies and they share one |a|. Draw two diagrams, take + the way each moves, write two equations and add them: T cancels.',
    alt: 'T must lie between the two weights: less than the heavy one (it falls), more than the light one (it rises).',
    drill: () => { const m1 = pick([1, 2, 3]), m2 = m1 + pick([1, 2, 3]), a = ((m2 - m1) * g) / (m1 + m2), T = m1 * (g + a);
      return pick([() => ({ q: `Atwood machine: ${m1} kg and ${m2} kg. |a| =`, num: { v: a, u: 'm/s²', miss: [[((m2 - m1) * g) / m2, 'atwood', 'Both masses accelerate: divide by $m_1 + m_2$.'], [g, 'atwood', 'Only free fall is g; the light block holds it back.']] }, w: `$(m_2 - m_1)g/(m_1 + m_2)$.` }),
        () => ({ q: `Atwood machine: ${m1} kg and ${m2} kg. T =`, num: { v: T, u: 'N', miss: [[m2 * g, 'atwood', 'T is less than the heavy weight, or it would not fall.'], [m1 * g, 'atwood', 'T is more than the light weight, or it would not rise.']] }, w: `$T = m_1(g + a)$, between ${f3(m1 * g)} N and ${f3(m2 * g)} N.` })])(); } },
  incline: { name: 'On a slope: mg sin θ along, mg cos θ into it', why: 'Tilt the axes with the slope. Weight splits into $mg\\sin\\theta$ down the slope and $mg\\cos\\theta$ into it; so $N = mg\\cos\\theta$ when nothing else pushes.',
    alt: 'Check the ends: at θ = 0 the slope is flat (all into it, none along); at 90° it is a wall (all along).',
    drill: () => { const m = pick([2, 5, 10]), th = pick([20, 30, 37, 45]); return pick([() => ({ q: `${m} kg on a ${th}° slope. N =`, num: { v: m * g * Math.cos(th * DEG2), u: 'N', miss: [[m * g, 'nmg', 'On a slope N is less than mg.'], [m * g * Math.sin(th * DEG2), 'incline', 'That is the part along the slope.']] }, w: `$mg\\cos ${th}°$.` }),
      () => ({ q: `${m} kg on a smooth ${th}° slope. a down the slope =`, num: { v: g * Math.sin(th * DEG2), u: 'm/s²', miss: [[g * Math.cos(th * DEG2), 'incline', 'Along the slope it is sin.'], [g, 'incline', 'Only part of g acts along the slope.']] }, w: `$g\\sin ${th}°$.` })])(); } },
  static: { name: 'Static friction gives only what is needed', why: '$f_s \\le \\mu_sN$ is a limit, not a value. A block at rest gets exactly the friction that balances the other forces; $\\mu_sN$ only when it is about to slip.',
    alt: 'Push a heavy box gently: it does not move, and friction equals your push. Push harder: friction grows to match, until the limit.',
    drill: () => { const m = pick([2, 4, 5, 10]), th = pick([10, 15, 20]), mu = pick([0.6, 0.7, 0.8]); return { q: `${m} kg rests on a ${th}° slope, $\\mu_s = ${mu}$. Friction on it (N)?`, num: { v: m * g * Math.sin(th * DEG2), u: 'N', miss: [[mu * m * g * Math.cos(th * DEG2), 'static', 'That is the limit. It only needs to balance $mg\\sin\\theta$.'], [mu * m * g, 'static', 'That is neither the limit on a slope nor what is needed.']] }, w: `It balances $mg\\sin ${th}°$.` }; } },
  centri: { name: 'Centripetal is not an extra force', why: 'In a circle, the real forces (weight, N, T, friction) add up to a net force pointing to the centre, of size $mu^2/R$. Draw only the real forces; then set their inward sum equal to $mu^2/R$.',
    alt: 'Ask "what exerts it?" for every arrow. Nothing exerts a "centripetal force": it is a job done by the forces already there.',
    drill: () => { const m = pick([800, 1000, 1200]), r = pick([20, 30, 40, 50]), u = pick([8, 10, 12]); return pick([() => ({ q: 'A car is at the top of a hump, moving to the right. Build its free-body diagram.', fbd: { ...FBX.hump(), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'fbd' }], decoys: [D_CENTRI, D_MOTION] }, w: 'Weight and N. Their difference is the net inward force, $mg - N = mu^2/R$.' }),
      () => ({ q: `A ${m} kg car crosses a hump of radius ${r} m at ${u} m/s. N at the top =`, num: { v: m * (g - (u * u) / r), u: 'N', miss: [[m * g, 'centri', 'At the top N is less than mg: the net force must point down, to the centre.'], [m * (g + (u * u) / r), 'centri', 'That is the bottom of a dip. Over a hump, $mg - N = mu^2/R$.']] }, w: `$N = m(g - u^2/R)$.` })])(); } },
  wsign: { name: 'The sign of work: cos φ', why: '$W = Fs\\cos\\varphi$, with φ between the force and the displacement. Along the motion: positive. Against it (friction, braking): negative. At 90° (N, the string of a circle): zero.',
    alt: 'Does the force help the motion (+), fight it (−) or neither (0)? Then the size is the part of F along s, times s.',
    drill: () => { const F = pick([10, 20, 30, 50]), s = pick([2, 3, 4, 5]), ph = pick([120, 135, 150, 180, 90, 60]); return { q: `${F} N at φ = ${ph}° to a ${s} m displacement. W =`, num: { v: F * s * Math.cos(ph * DEG2), u: 'J', miss: [[Math.abs(F * s * Math.cos(ph * DEG2)), 'wsign', 'Sign: past 90° the force works against the motion.'], [F * s, 'wsign', 'Only the part of F along s does work.'], [F * s * Math.sin(ph * DEG2), 'wsign', 'It is cos φ.']].filter((m) => Math.abs(m[0] - F * s * Math.cos(ph * DEG2)) > 0.01) }, w: `$${F}(${s})\\cos ${ph}°$.` }; } },
  wtot: { name: 'W_tot counts every force, and equals ΔK', why: 'List the forces from the free-body diagram; each does $Fs\\cos\\varphi$. Their sum is $W_{tot} = K_2 - K_1$. N and weight on level ground do zero; friction is negative.',
    alt: 'A ledger: one row per force, with its sign. Add the column. That number is the change in K, not K itself unless it started at rest.',
    drill: () => { const m = pick([2, 4, 5]), F = pick([20, 30, 40]), mu = pick([0.1, 0.2, 0.25]), s = pick([2, 3, 4, 5]), f = mu * m * g, K = (F - f) * s;
      return pick([() => ({ q: `From rest, ${m} kg pushed by ${F} N for ${s} m on a floor with $\\mu_k = ${mu}$. Fill the work ledger (blocks of ${f3(F * s / 6)} J).`, bars: { cols: [{ lab: 'W_F', v: 6, gap: 'wtot' }, { lab: 'W_N', v: 0, gap: 'wsign' }, { lab: 'W_mg', v: 0, gap: 'wsign' }, { lab: 'W_f', v: -6 * f / F, gap: 'wsign' }, { lab: 'K₂', v: 6 * K / (F * s), gap: 'wtot' }], min: -4, max: 8, tol: 0.6 }, w: `$K_2 = (${F} - ${f3(f)})(${s}) = ${f3(K)}$ J.` }),
        () => ({ q: `From rest, ${m} kg pushed by ${F} N for ${s} m on a floor with $\\mu_k = ${mu}$. u =`, num: { v: Math.sqrt((2 * K) / m), u: 'm/s', miss: [[Math.sqrt((2 * F * s) / m), 'wtot', 'Friction does negative work too.'], [Math.sqrt((2 * (F + f) * s) / m), 'wsign', 'Friction work is negative.']] }, w: `$\\tfrac12mu^2 = (F - \\mu_kmg)s$.` })])(); } },
  wel: { name: 'Spring work is an area: ½kx²', why: 'The spring force grows as kx, so its work is the triangle under F–x: $\\tfrac12kx^2$. On the sheet, $W_{el}$ is the work the spring does; the work you do on it has the opposite sign.',
    alt: 'Not F × x: the force was only kx at the very end. Average force ½kx, times x.',
    drill: () => { const k = pick([100, 200, 400, 600]), x = pick([0.1, 0.15, 0.2, 0.25]); return pick([() => ({ q: `Stretching a ${k} N/m spring by ${x} m takes how much work (J)?`, num: { v: 0.5 * k * x * x, u: 'J', miss: [[k * x * x, 'wel', 'That is F × x with the final force: the force grew from 0. Use the area, ½kx².'], [k * x, 'wel', 'That is the force, kx.'], [-0.5 * k * x * x, 'wel', 'You do positive work stretching it; the spring does the negative.']] }, w: `$\\tfrac12(${k})(${x})^2$.` }),
      () => ({ q: `A ${k} N/m spring is stretched to ${x} m. Sketch its F–x line; the area is the work.`, graph: { T: x, lo: 0, hi: Math.ceil((k * x * 1.25) / 10) * 10, lab: 'F (N)', tl: 'x (m)', tu: 'm', pts: [[0, 0, 'fix'], [x, k * x, 'y', `At ${x} m`, 'wel']], area: true }, w: `A straight line from 0 to kx = ${f3(k * x)} N; area = ${f3(0.5 * k * x * x)} J.` })])(); } },
  wother: { name: 'Friction goes in W_other, and is negative', why: 'With friction use $K_1 + U_1 + W_{other} = K_2 + U_2$. $W_{other} = -\\mu_kNd$: it takes energy out, so the side with it is smaller.',
    alt: 'Fill the bars: what you had at the start, minus what friction took, is what is left at the end.',
    drill: () => { const h = pick([2, 3, 4, 5]), loss = pick([1, 2]); return pick([() => ({ q: `From rest, down a ${h} m ramp; friction takes ${loss} of the ${h} blocks of energy. Fill the bars (block = mg × 1 m).`, bars: { groups: [['top', 0, 1], ['', 2, 2], ['bottom', 3, 4]], cols: [{ lab: 'U₁', v: h, gap: 'wother' }, { lab: 'K₁', v: 0, gap: 'wother' }, { lab: 'W_oth', v: -loss, gap: 'wother' }, { lab: 'U₂', v: 0, gap: 'wother' }, { lab: 'K₂', v: h - loss, gap: 'wother' }], min: -3, max: 6 }, w: 'What you had, minus what friction took, is what is left.' }),
      () => { const m = pick([1, 2, 5]), Wf = loss * m * g; return { q: `${m} kg from rest down a ${h} m ramp; friction does −${f3(Wf)} J. u at the bottom =`, num: { v: Math.sqrt((2 * (m * g * h - Wf)) / m), u: 'm/s', miss: [[Math.sqrt(2 * g * h), 'wother', 'That ignores friction.'], [Math.sqrt((2 * (m * g * h + Wf)) / m), 'wother', 'Friction takes energy out: $W_{other}$ is negative.']] }, w: '$mgh + W_{other} = \\tfrac12mu^2$.' }; }])(); } },
  mass: { name: 'On a smooth track, speed does not depend on mass', why: '$mgh = \\tfrac12mu^2$: the m cancels, so $u = \\sqrt{2gh}$ for any mass. A heavier car has more energy, but it needs more to reach the same speed.',
    alt: 'Drop a heavy and a light ball: they land together. A smooth track is the same fall, turned sideways.',
    drill: () => { const h = pick([5, 10, 20, 45]), m = pick([2, 50, 300]); return { q: `${m} kg from rest down a smooth ${h} m drop. u at the bottom =`, num: { v: Math.sqrt(2 * g * h), u: 'm/s', miss: [[Math.sqrt(2 * m * g * h), 'mass', 'The mass cancels from both sides.'], [g * h, 'mass', 'Take the square root: $u = \\sqrt{2gh}$.'], [Math.sqrt(g * h), 'mass', 'The 2 is from $\\tfrac12mu^2$.']] }, w: `$\\sqrt{2(9.8)(${h})}$.` }; } },
  looptop: { name: 'At the top of a loop, N and mg both point down', why: 'Upside down at the top, the track pushes the car down, towards the centre, and so does gravity: $N + mg = mu^2/R$. The energy equation gives u; the circle equation gives N.',
    alt: 'At the slowest speed that still goes round, N = 0 and gravity alone is the inward force: $u^2 = gR$.',
    drill: () => { const m = pick([200, 300, 350, 500]), r = pick([5, 6, 8, 10]), u = Math.sqrt(g * r) * pick([1.2, 1.4, 1.6]); return pick([() => ({ q: 'A car upside down at the top of a loop. Build its free-body diagram.', fbd: { ...FBX.looptop(), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 270, gap: 'looptop', why: 'The track is above the car and pushes it down, towards the centre.', tol: 15 }], decoys: [D_CENTRI, D_MOTION] }, w: 'Both point down, to the centre.' }),
      () => ({ q: `${m} kg at the top of a loop, R = ${r} m, at ${f3(u)} m/s. N =`, num: { v: m * (u * u / r - g), u: 'N', miss: [[m * (u * u / r + g), 'looptop', 'At the top N and mg point the same way: $N = mu^2/R - mg$.'], [(m * u * u) / r, 'looptop', 'Gravity helps too: subtract mg.']] }, w: `$N + mg = mu^2/R$.` })])(); } },
  zero: { name: 'One zero of height for every point', why: 'Pick the zero of U once (often the lowest point) and measure every height from it. The top of a loop of radius R is 2R above its bottom; only the difference in height turns into K.',
    alt: 'Sketch the levels on one vertical line: start, top of the loop, bottom. Speed at any point comes from how far it is below the start.',
    drill: () => { const h = pick([20, 25, 30, 35]), r = pick([5, 6, 8]); return { q: `From rest at ${h} m above the bottom of a smooth loop of radius ${r} m. Speed at the top of the loop =`, num: { v: Math.sqrt(2 * g * (h - 2 * r)), u: 'm/s', miss: [[Math.sqrt(2 * g * h), 'zero', 'That is the speed at the bottom. The top is 2R higher.'], [Math.sqrt(2 * g * (h - r)), 'zero', 'The top of the loop is 2R above the bottom, not R.']] }, w: `$u^2 = 2g(h - 2R)$.` }; } },
  collide: { name: 'Momentum for the hit, energy for the swing', why: 'In a collision where bodies stick, kinetic energy turns into heat and sound: only momentum is conserved, $mu = (m + M)V$. Afterwards, on the swing, there is no collision: now energy holds, $\\tfrac12V^2 = gy$.',
    alt: 'Cut the problem at the end of the impact. Before the cut: momentum. After it: energy. Never use energy across the cut.',
    drill: () => pick([() => ({ q: 'A bullet hits a hanging block and stays in it; the block swings up. Pick the law for each stage.', stages: { laws: [['p', 'Momentum conserved'], ['e', 'Energy conserved'], ['f', 'ΣF = ma']], rows: [{ text: 'The bullet stops inside the block (the impact).', law: 'p', miss: { e: ['collide', 'Kinetic energy is lost when bodies stick.'], f: ['collide', 'The impact force is unknown; momentum avoids it.'] } }, { text: 'Block and bullet swing up to height y.', law: 'e', miss: { p: ['collide', 'Gravity and the cords act: momentum is not conserved on the swing.'], f: ['collide', 'The force changes all the way up; energy avoids it.'] } }] }, w: 'Momentum for the hit, energy for the swing.' }),
      () => { const m = pick([0.01, 0.012, 0.02]), M = pick([1.5, 2, 2.5]), u = pick([250, 300, 380, 400]); return { q: `${m * 1000} g at ${u} m/s sticks in a ${M} kg block. V just after =`, num: { v: (m * u) / (m + M), u: 'm/s', miss: [[u * Math.sqrt(m / (m + M)), 'collide', 'That uses energy across the impact: energy is not conserved when they stick.'], [(m * u) / M, 'collide', 'The bullet moves with the block: divide by m + M.']] }, w: '$mu = (m + M)V$.' }; }])() },
  msign: { name: 'Momentum is a vector: a rebound flips the sign', why: 'Choose + one way. A ball moving at −5 m/s after bouncing has momentum −5m. The change is $p_2 - p_1$, so a rebound changes momentum by more than stopping does.',
    alt: 'Stopping a ball takes away its momentum; sending it back gives it the same again the other way. That is why a bounce hurts more than a catch.',
    drill: () => { const m = pick([0.2, 0.4, 0.5]), u1 = pick([4, 6, 8, 10]), u2 = pick([3, 4, 5, 6]); return { q: `${m} kg hits a wall at ${u1} m/s and bounces back at ${u2} m/s. Size of the impulse (N·s)?`, num: { v: m * (u1 + u2), u: 'N·s', miss: [[m * (u1 - u2), 'msign', 'Signs: $p_1 = +' + f3(m * u1) + '$, $p_2 = −' + f3(m * u2) + '$; the change is the sum of the sizes.'], [m * u1, 'msign', 'That is stopping it. It also comes back.']] }, w: `$J = m(u_2 - u_1) = ${m}(−${u2} − ${u1})$, size ${f3(m * (u1 + u2))}.` }; } },
  impulse: { name: 'Impulse is Δp; F_av = J/Δt', why: 'Not on the sheet: $\\vec J = \\sum\\vec F\\,\\Delta t = \\vec p_2 - \\vec p_1$, and the average force is $J/\\Delta t$. A longer contact gives a smaller force for the same Δp.',
    alt: 'Airbags and bent knees work by stretching Δt: same change in momentum, smaller force.',
    drill: () => { const m = pick([0.06, 0.15, 0.4]), u = pick([20, 30, 40]), dt = pick([0.002, 0.005, 0.01]); return { q: `A ${m} kg ball from rest leaves the racket at ${u} m/s after ${dt * 1000} ms of contact. $F_{av}$ =`, num: { v: (m * u) / dt, u: 'N', miss: [[m * u, 'impulse', 'That is the impulse. Divide by Δt.'], [(m * u) / (dt * 1000), 'impulse', 'Δt in seconds: ' + dt + ' s.']] }, w: `$F_{av} = mu/\\Delta t$.` }; } },
  keloss: { name: 'Energy is lost when bodies stick', why: 'In a completely inelastic collision K after is less than K before: the fraction lost is $M/(m + M)$ for a bullet into a block at rest. Only in an elastic collision is K conserved too.',
    alt: 'Work it out once: $K_2/K_1 = m/(m + M)$. A tiny bullet into a big block loses almost all of its kinetic energy.',
    drill: () => { const m = pick([1, 2, 3]), M = pick([1, 2, 3, 4]); return { q: `A ${m} kg cart hits a ${M} kg cart at rest and they stick. Fraction of K lost?`, num: { v: M / (m + M), u: '', miss: [[0, 'keloss', 'Kinetic energy is not conserved when they stick.'], [m / (m + M), 'keloss', 'That is the fraction kept.']] }, w: `$K_2/K_1 = m/(m + M)$, so ${f3(M / (m + M))} is lost.` }; } },
};
const pgaps = (ids) => Object.fromEntries(ids.map((k) => [k, PG[k]]));

/* ---- the method sheet: what a step rests on (First moves and Say why tap it). Each lab takes its lines. ---- */
const PSHEET = {
  fbd: 'A free-body diagram for each body', eq: '$\\sum \\vec F = 0$ (equilibrium)', nl: '$\\sum F = ma$, axis by axis', comp: '$A_x = A\\cos\\theta,\\ A_y = A\\sin\\theta$',
  mag: '$A = \\sqrt{A_x^2 + A_y^2}$', dir: '$\\tan\\theta = A_y/A_x$, then the quadrant', dot: '$\\vec A\\cdot\\vec B = A_xB_x + A_yB_y + A_zB_z = AB\\cos\\varphi$',
  k1: '$u = u_0 + at$', k2: '$x = x_0 + u_0t + \\tfrac12at^2$', k3: '$u^2 = u_0^2 + 2a(x - x_0)$', graph: 'Area under u–t = displacement',
  px: '$x = (u_0\\cos\\theta_0)t$', py: '$y = y_0 + (u_0\\sin\\theta_0)t - \\tfrac12gt^2$', puy: '$u_y = u_0\\sin\\theta_0 - gt$', spd: '$u = \\sqrt{u_x^2 + u_y^2}$',
  fk: '$f_k = \\mu_kN$', arad: '$\\sum F_{rad} = mu^2/R$', w: '$W = Fs\\cos\\varphi$', wke: '$W_{tot} = K_2 - K_1$', uel: '$U_{el} = \\tfrac12kx^2$',
  en: '$K_1 + U_1 = K_2 + U_2$', enw: '$K_1 + U_1 + W_{other} = K_2 + U_2$', mom: '$m_Au_{A1} + m_Bu_{B1} = (m_A + m_B)u_2$', imp: '$J = \\Delta p,\\ F_{av} = J/\\Delta t$',
};
const psheet = (ids) => ids.map((k) => [k, PSHEET[k]]);
/* an exam figure: an SVG body in the house frame */
const xsvg = (body, h = 210) => svg(body, 360, h, 'The exam figure');
