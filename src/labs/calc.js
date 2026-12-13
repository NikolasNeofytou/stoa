/* MATH-195 helpers (with phys.js): a graph panel as SVG. Axes, a few ticks, curves that break at jumps and
   asymptotes, open holes, closed dots, glass beads. Scene text holds no $ (the engine reads $ as maths). */
let GPN = 0;
function gp({ x = 30, y = 10, w = 318, h = 182, xr, yr, fs = [], holes = [], dots = [], beads = [], vas = [], has = [], xt = 1, yt = 1, xl = 'x', yl = '', guides = [], marks = [] }) {
  const X = (v) => x + ((v - xr[0]) / (xr[1] - xr[0])) * w, Y = (v) => y + h - ((v - yr[0]) / (yr[1] - yr[0])) * h;
  const id = 'gc' + ++GPN + Math.random().toString(36).slice(2, 6);
  let s = `<defs><clipPath id="${id}"><rect x="${x}" y="${y - 3}" width="${w}" height="${h + 6}"/></clipPath></defs>`;
  const y0 = yr[0] <= 0 && yr[1] >= 0 ? Y(0) : y + h, x0 = xr[0] <= 0 && xr[1] >= 0 ? X(0) : x;
  s += line(x, y0, x + w, y0, { w: 1 }) + line(x0, y, x0, y + h, { w: 1 });
  const nl = (v) => (Number.isInteger(v) ? String(v).replace('-', '−') : f3(v)), mk = marks.map((m) => m[0]);
  const tk = (a, b, st) => { const out = []; if (!st) return out; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) if (Math.abs(v) > 1e-9) out.push(+v.toFixed(6)); return out; };
  for (const v of tk(xr[0], xr[1], xt)) { if (X(v) < x + 6 || X(v) > x + w - 6 || mk.some((m) => Math.abs(X(m) - X(v)) < 14)) continue; s += line(X(v), y0 - 3, X(v), y0 + 3, { w: 1 }) + txt(X(v), Math.min(y + h + 12, y0 + 14), nl(v), { size: 10, c: '#888', w: 700 }); }
  for (const v of tk(yr[0], yr[1], yt)) { if (Y(v) < y + 6 || Y(v) > y + h - 6) continue; s += line(x0 - 3, Y(v), x0 + 3, Y(v), { w: 1 }) + txt(x0 - 6, Y(v) + 3.5, nl(v), { a: 'end', size: 10, c: '#888', w: 700 }); }
  s += txt(x + w - 2, y0 - 6, xl, { a: 'end', size: 12, it: true, c: '#777' }) + (yl ? txt(x0 + 6, y + 10, yl, { a: 'start', size: 12, it: true }) : '');
  s += `<g clip-path="url(#${id})">`;
  for (const v of vas) s += line(X(v), y, X(v), y + h, { c: '#9A9A9A', dash: '4 4' });
  for (const v of has) s += line(x, Y(v), x + w, Y(v), { c: '#9A9A9A', dash: '4 4' });
  for (const [gx, gy, lab] of guides) { s += line(X(gx), Y(gy), x0, Y(gy), { c: '#1F4FE0', dash: '3 3', w: 1.2 }) + line(X(gx), Y(gy), X(gx), y0, { c: '#1F4FE0', dash: '3 3', w: 1.2 }); if (lab) s += txt(x0 + (X(gx) < x0 ? 6 : -6), Y(gy) - 6, lab, { a: X(gx) < x0 ? 'start' : 'end', size: 12, c: '#1F4FE0' }); }
  for (const F of fs) {
    const a = F.a === undefined ? xr[0] : Math.max(xr[0], F.a), b = F.b === undefined ? xr[1] : Math.min(xr[1], F.b), n = F.n || 260;
    let d = '', prev = null;
    for (let k = 0; k <= n; k++) {
      const xv = a + ((b - a) * k) / n, yv = F.f(xv), py = Y(yv);
      if (!isFinite(yv) || py < y - 2 * h || py > y + 3 * h || (prev !== null && Math.abs(py - prev) > 0.9 * h)) { prev = isFinite(yv) ? py : null; if (isFinite(yv) && py >= y - 2 * h && py <= y + 3 * h) d += 'M' + N1(X(xv)) + ' ' + N1(py); continue; }
      d += (prev === null ? 'M' : 'L') + N1(X(xv)) + ' ' + N1(py); prev = py;
    }
    s += `<path d="${d}" fill="none" stroke="${F.c || '#1F4FE0'}" stroke-width="${F.w || 2.4}" stroke-linejoin="round" stroke-linecap="round"${F.dash ? ` stroke-dasharray="${F.dash}"` : ''}${F.op ? ` opacity="${F.op}"` : ''}/>`;
  }
  s += '</g>';
  for (const [hx, hy] of holes) s += `<circle cx="${N1(X(hx))}" cy="${N1(Y(hy))}" r="4.6" fill="#fff" stroke="#1F4FE0" stroke-width="2"/>`;
  for (const [dx, dy, c] of dots) s += `<circle cx="${N1(X(dx))}" cy="${N1(Y(dy))}" r="4.6" fill="${c || '#1F4FE0'}"/>`;
  for (const [bx, by, on] of beads) if (isFinite(by) && Y(by) > y - 10 && Y(by) < y + h + 10) s += ball(X(bx), Y(by), 7, on !== false);
  for (const [mx, lab] of marks) s += line(X(mx), y0 - 7, X(mx), y0 + 7, { c: '#1F4FE0', w: 2 }) + (lab ? txt(X(mx), Math.min(y + h + 12, y0 + 18), lab, { size: 12, c: '#1F4FE0' }) : '');
  return { s, X, Y };
}
/* a bead sliding in towards a from one side (side = -1 left, +1 right), s from 0 to 1; never reaches a */
const toward = (a, side, s, d = 2.5) => a + side * (d * Math.pow(1 - Math.min(1, Math.max(0, s)), 1.7) + d * 0.004);
/* polynomial TeX from coefficients [c_n, ..., c_0] in variable v */
function polyTeX(cs, v = 'x') {
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => {
    const p = n - i; if (!c) return;
    const a = Math.abs(c), sign = c < 0 ? (s ? ' - ' : '-') : s ? ' + ' : '';
    const coef = a === 1 && p > 0 ? '' : String(a);
    s += sign + coef + (p > 0 ? v + (p > 1 ? '^{' + p + '}' : '') : '');
  });
  return s || '0';
}
/* the same as typed text (for answers checked by value) */
const polyTxt = (cs, v = 'x') => cs.map((c, i) => (c ? `(${c})*${v}^${cs.length - 1 - i}` : '')).filter(Boolean).join('+') || '0';
const polyF = (cs) => (x) => cs.reduce((a, c) => a * x + c, 0);
/* a fraction p/q as TeX (reduced, sign in front) and as typed text */
const fr = (p, q) => frac(p, q);
const sgnTeX = (v) => (v === Infinity ? '\\infty' : v === -Infinity ? '-\\infty' : v === 'dne' ? '\\text{does not exist}' : String(v));
