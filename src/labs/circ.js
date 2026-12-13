/* ECE-100 helpers: circuit parts as glass SVG strings, current as moving beads, and the first-order formula.
   Built on phys.js (svg, txt, line, arr, plot, f3, fx). Scene text holds no $ (the engine reads $ as maths).
   Sign conventions follow the notes: v_L is + where i_L enters, so v_L = L di_L/dt. */
const ink = '#111', CO = '#1F4FE0';
/* subscripted scene names: iL -> i with a small L */
const sb = (a, b, rest = '') => `${a}<tspan font-size="72%" dy="3">${b}</tspan>${rest ? `<tspan dy="-3">${rest}</tspan>` : ''}`;
const IL = sb('i', 'L'), VL = sb('v', 'L');
/* a number for inside $…$: an ordinary minus sign */
const m3 = (v) => f3(v).replace('−', '-');
/* x(t) = x_f + [x(0+) - x_f] e^{-t/tau} */
const fo = (x0, xf, tau) => (t) => xf + (x0 - xf) * Math.exp(-t / tau);
/* its integral from 0 to t (for how far the beads have moved) */
const foInt = (x0, xf, tau) => (t) => xf * t + (x0 - xf) * tau * (1 - Math.exp(-t / tau));
/* ---- parts. Each takes its two ends; vertical parts run top to bottom ---- */
const wire = (pts, o = {}) => `<path d="M${pts.map(([x, y]) => N1(x) + ' ' + N1(y)).join('L')}" fill="none" stroke="${o.c || ink}" stroke-width="${o.w || 1.6}" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ''}/>`;
const node = (x, y) => `<circle cx="${N1(x)}" cy="${N1(y)}" r="2.8" fill="${ink}"/>`;
/* a resistor as a zigzag; vertical when x1 = x2. dead = greyed out (carries nothing) */
function res(x1, y1, x2, y2, lab = '', { dead = false, side = 1 } = {}) {
  const v = x1 === x2, L = v ? y2 - y1 : x2 - x1, n = 6, a = 6, c = dead ? '#BDBDBD' : ink;
  let d = `M${N1(x1)} ${N1(y1)}`;
  const P = (s, o) => (v ? [x1 + o, y1 + s] : [x1 + s, y1 - o]);
  const p0 = P(L * 0.18, 0); d += `L${N1(p0[0])} ${N1(p0[1])}`;
  for (let k = 0; k < n; k++) { const p = P(L * (0.18 + (0.64 * (k + 0.5)) / n), k % 2 ? -a : a); d += `L${N1(p[0])} ${N1(p[1])}`; }
  const p1 = P(L * 0.82, 0); d += `L${N1(p1[0])} ${N1(p1[1])}L${N1(x2)} ${N1(y2)}`;
  let s = `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
  if (lab) s += v ? txt(x1 + side * 12, (y1 + y2) / 2 + 4.5, lab, { a: side > 0 ? 'start' : 'end', size: 12, c: dead ? '#AAA' : ink }) : txt((x1 + x2) / 2, y1 - 12, lab, { size: 12, c: dead ? '#AAA' : ink });
  return s;
}
/* an inductor: four loops, with a frosted pane behind it that fills as it stores energy (e from 0 to 1) */
function ind(x1, y1, x2, y2, lab = '', { e = 0, side = 1 } = {}) {
  const v = x1 === x2, L = v ? y2 - y1 : x2 - x1, n = 4, s0 = L * 0.16, seg = (L * 0.68) / n, r = seg / 2;
  let s = '';
  if (e > 0.004) {
    const gw = 26, gl = L * 0.76; const gx = v ? x1 - gw / 2 : x1 + L * 0.12, gy = v ? y1 + L * 0.12 : y1 - gw / 2;
    s += `<rect x="${N1(gx)}" y="${N1(gy)}" width="${N1(v ? gw : gl)}" height="${N1(v ? gl : gw)}" fill="${CO}" fill-opacity="${(0.05 + 0.22 * e).toFixed(3)}" filter="url(#gsoft)"/>`;
  }
  let d = `M${N1(x1)} ${N1(y1)}`;
  if (v) { d += `L${N1(x1)} ${N1(y1 + s0)}`; for (let k = 0; k < n; k++) d += `A${N1(r)} ${N1(r)} 0 0 ${side > 0 ? 1 : 0} ${N1(x1)} ${N1(y1 + s0 + seg * (k + 1))}`; d += `L${N1(x2)} ${N1(y2)}`; }
  else { d += `L${N1(x1 + s0)} ${N1(y1)}`; for (let k = 0; k < n; k++) d += `A${N1(r)} ${N1(r)} 0 0 1 ${N1(x1 + s0 + seg * (k + 1))} ${N1(y1)}`; d += `L${N1(x2)} ${N1(y2)}`; }
  s += `<path d="${d}" fill="none" stroke="${CO}" stroke-width="2" stroke-linejoin="round"/>`;
  if (lab) s += v ? txt(x1 + side * (r + 10), (y1 + y2) / 2 + 4.5, lab, { a: side > 0 ? 'start' : 'end', size: 12 }) : txt((x1 + x2) / 2, y1 - r - 8, lab, { size: 12 });
  return s;
}
/* a dc source, vertical from y1 (top, +) to y2: long plate on top */
function bat(x, y1, y2, lab = '', { dead = false, right = false } = {}) {
  const m = (y1 + y2) / 2, c = dead ? '#BDBDBD' : ink;
  let s = line(x, y1, x, m - 4, { c, w: 1.6 }) + line(x, m + 4, x, y2, { c, w: 1.6 });
  s += line(x - 13, m - 4, x + 13, m - 4, { c, w: 2 }) + line(x - 7, m + 4, x + 7, m + 4, { c, w: 3.2 });
  s += txt(x + (right ? -17 : 17), m - 8, '+', { a: right ? 'end' : 'start', size: 11, c: dead ? '#AAA' : '#777' });
  if (lab) s += txt(x + (right ? 18 : -18), m + 4.5, lab, { a: right ? 'start' : 'end', size: 12, c: dead ? '#AAA' : ink });
  return s;
}
/* a switch from (x1, y) to (x2, y), or vertical when y2 is given: closed = flat blade. changed = cobalt */
function sw(x1, y1, x2, y2, closed, lab = '', { hot = false } = {}) {
  const v = x1 === x2, c = hot ? CO : ink;
  const a = v ? [x1, y1 + (y2 - y1) * 0.22] : [x1 + (x2 - x1) * 0.22, y1], b = v ? [x1, y1 + (y2 - y1) * 0.78] : [x1 + (x2 - x1) * 0.78, y1];
  const L = v ? b[1] - a[1] : b[0] - a[0];
  const tip = closed ? b : v ? [a[0] + L * 0.5, a[1] + L * 0.86] : [a[0] + L * 0.86, a[1] - L * 0.5];
  let s = line(x1, y1, a[0], a[1], { w: 1.6 }) + line(b[0], b[1], x2, y2, { w: 1.6 });
  s += line(a[0], a[1], tip[0], tip[1], { c, w: 2.4 });
  s += `<circle cx="${N1(a[0])}" cy="${N1(a[1])}" r="2.6" fill="#fff" stroke="${ink}" stroke-width="1.3"/><circle cx="${N1(b[0])}" cy="${N1(b[1])}" r="2.6" fill="#fff" stroke="${ink}" stroke-width="1.3"/>`;
  if (lab) s += v ? txt(x1 - 12, (y1 + y2) / 2 + 4, lab, { a: 'end', size: 11, c: hot ? CO : '#777' }) : txt((x1 + x2) / 2, y1 + 18, lab, { size: 11, c: hot ? CO : '#777' });
  return s;
}
/* + and - beside a vertical part, with a value */
const pm = (x, y1, y2, name, val, { c = CO, a = 'end' } = {}) => txt(x, y1 + 12, '+', { a, size: 12, c }) + txt(x, y2 - 2, '−', { a, size: 13, c }) + txt(x, (y1 + y2) / 2 + 2, name, { a, size: 12, c, it: true }) + (val !== '' ? txt(x, (y1 + y2) / 2 + 17, val, { a, size: 12, c }) : '');
/* current as beads moving along a polyline: q = how far the charge has moved (A·ms), k px per A·ms, i = present current */
function flow(pts, q, i, { k = 2, gap = 15, r = 2.7 } = {}) {
  if (Math.abs(i) < 0.01) return '';
  const segs = []; let tot = 0;
  for (let j = 1; j < pts.length; j++) { const L = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); segs.push([pts[j - 1], pts[j], tot, L]); tot += L; }
  const off = (((q * k) % gap) + gap) % gap, op = clamp(0.35 + Math.abs(i) * 0.25, 0.35, 1);
  let s = '';
  for (let d = off; d < tot - 2; d += gap) {
    const sg = segs.find((g) => d >= g[2] && d < g[2] + g[3]); if (!sg) continue;
    const u = (d - sg[2]) / sg[3], x = lerp(sg[0][0], sg[1][0], u), y = lerp(sg[0][1], sg[1][1], u);
    s += `<circle cx="${N1(x)}" cy="${N1(y)}" r="${r}" fill="url(#gbeadOn)" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}
/* a current arrow with its value, beside a wire */
const iarr = (x1, y1, x2, y2, lab) => arr(x1, y1, x2, y2, { c: CO, w: 1.8, lab, size: 11 });
/* readouts: time in ms (before the switch says so), amps and volts to 3 s.f. */
const tms = (tc) => (tc < 0 ? 'before 0' : fx(tc, 1) + ' ms');
const A = (v) => rv(v, 'A'), V = (v) => rv(v, 'V');
/* options from numbers with a unit; values that print the same are dropped */
const uopts = (right, wrongs, u, n = 4) => nopts(right, wrongs, u, n);
/* a nice resistor value pair and parallel */
const par = (a, b) => (a * b) / (a + b);
/* glass dashed marker on a plot: vertical at scene time s */
const vmark = (x, y, h, lab) => line(x, y, x, y + h, { c: '#9A9A9A', dash: '3 3' }) + (lab ? txt(x, y + h + 13, lab, { size: 11, c: '#777', it: true }) : '');
/* a current source, vertical from y1 (top) to y2: a circle with an arrow, up unless down = true */
function isrc(x, y1, y2, lab = '', { down = false, dead = false, hot = false, side = -1 } = {}) {
  const m = (y1 + y2) / 2, r = 13, c = dead ? '#BDBDBD' : hot ? CO : ink;
  let s = line(x, y1, x, m - r, { c, w: 1.6 }) + line(x, m + r, x, y2, { c, w: 1.6 });
  s += `<circle cx="${N1(x)}" cy="${N1(m)}" r="${r}" fill="#fff" stroke="${c}" stroke-width="${hot ? 2.2 : 1.6}"/>`;
  s += down ? arr(x, m - 8, x, m + 8, { c, w: 1.8 }) : arr(x, m + 8, x, m - 8, { c, w: 1.8 });
  if (lab) s += txt(x + side * (r + 6), m + 4.5, lab, { a: side < 0 ? 'end' : 'start', size: 12, c: dead ? '#AAA' : hot ? CO : ink });
  return s;
}
