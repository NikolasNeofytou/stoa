/* PHYS-150 helpers: numbers to three significant figures, and the scene's glass pieces as SVG strings.
   Letters follow the final's equation sheet: velocity is u, normal force N, g = 9.8 m/s².
   Scene text holds no $ (the engine reads $ as maths). Glass defs (#gbead, #gbeadOn, #gsheen, #gpane, #gsh, #gsoft)
   come with the Stoa bar. */
const g = 9.8;
const DEG = Math.PI / 180;
/* 3 significant figures, a real minus sign; trailing zeros kept (4.90) */
const f3 = (v) => { if (!isFinite(v)) return '–'; if (Math.abs(v) < 5e-4) return '0'; let s = v.toPrecision(3); if (s.includes('e')) s = String(Number(s)); return s.replace('-', '−'); };
const fx = (v, d = 1) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−');
/* a value with its unit, for options and readouts */
const q3 = (v, u = '') => f3(v) + (u ? ' ' + u : '');
/* options from numbers: the right one first, wrong ones dropped if they print the same */
const nopts = (right, wrongs, u = '', n = 4) => { const r = opts(q3(right, u), wrongs.filter((w) => isFinite(w)).map((w) => q3(w, u)), n); if (r) r.num = { v: right, u, wrong: wrongs.filter((w) => isFinite(w) && q3(w, u) !== q3(right, u)) }; return r; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, s) => a + (b - a) * s;
const ease = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));
const N1 = (n) => (+n).toFixed(1);

/* ---- SVG pieces ---- */
const svg = (body, w = 360, h = 210, label = 'Animation') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, s, { a = 'middle', c = '#111', size = 13, it = false, w = 800 } = {}) => `<text x="${N1(x)}" y="${N1(y)}" text-anchor="${a}" font-size="${size}" fill="${c}" font-weight="${w}"${it ? ' font-style="italic"' : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, { c = '#111', w = 1.2, dash = '', op = 1 } = {}) => `<path d="M${N1(x1)} ${N1(y1)}L${N1(x2)} ${N1(y2)}" stroke="${c}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`;
/* an arrow; c = cobalt for velocity and momentum, ink for forces, grey for components */
function arr(x1, y1, x2, y2, o = {}) {
  const c = o.c || '#1F4FE0', w = o.w || 2.4, op = o.op === undefined ? 1 : o.op;
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  if (L < 2) return o.lab && o.keep ? txt(x1 + (o.dx || 0), y1 + (o.dy || 0), o.lab, { c, size: o.size || 13, it: true }) : '';
  const ux = dx / L, uy = dy / L, hl = Math.min(9, L * 0.5), hw = hl * 0.55, bx = x2 - ux * hl, by = y2 - uy * hl;
  let s = `<g opacity="${op}"><path d="M${N1(x1)} ${N1(y1)}L${N1(bx)} ${N1(by)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"${o.dash ? ' stroke-dasharray="4 3"' : ''}/><path d="M${N1(x2)} ${N1(y2)}L${N1(bx - uy * hw)} ${N1(by + ux * hw)}L${N1(bx + uy * hw)} ${N1(by - ux * hw)}Z" fill="${c}"/></g>`;
  if (o.lab) s += txt(x2 + ux * 11 + (o.dx || 0), y2 + uy * 11 + 4.5 + (o.dy || 0), o.lab, { c, size: o.size || 13, it: true });
  return s;
}
/* a glass bead (a ball, a particle); on = cobalt glass, off = clear glass */
const ball = (x, y, r = 9, on = true) => on
  ? `<circle cx="${N1(x)}" cy="${N1(y)}" r="${r}" fill="url(#gbeadOn)" filter="url(#gsh)"/><circle cx="${N1(x)}" cy="${N1(y)}" r="${r}" fill="url(#gsheen)" opacity=".55"/>`
  : `<circle cx="${N1(x)}" cy="${N1(y)}" r="${r}" fill="url(#gbead)" stroke="#1F4FE0" stroke-opacity=".5" stroke-width="1" filter="url(#gsh)"/>`;
/* a glass block, its bottom-left corner at (x, y + h); rot in degrees about (cx, cy) */
const box = (x, y, w, h, { rot = 0, cx, cy, lab = '', on = false } = {}) => {
  const r = `<rect x="${N1(x)}" y="${N1(y)}" width="${N1(w)}" height="${N1(h)}" fill="url(#gpane)" stroke="#1F4FE0" stroke-opacity="${on ? 1 : 0.45}" stroke-width="${on ? 2 : 1.2}" filter="url(#gsh)"/>${lab ? txt(x + w / 2, y + h / 2 + 4.5, lab, { size: 12 }) : ''}`;
  return rot ? `<g transform="rotate(${N1(rot)} ${N1(cx === undefined ? x + w / 2 : cx)} ${N1(cy === undefined ? y + h : cy)})">${r}</g>` : r;
};
/* the ground: an ink line with grey hatching under it */
const ground = (x1, x2, y) => { let s = line(x1, y, x2, y, { w: 1.4 }); for (let x = x1 + 4; x < x2; x += 9) s += line(x, y + 1, x - 6, y + 7, { c: '#C9C9C9', w: 1 }); return s; };
/* a dotted trail through points [[x, y]] */
const trail = (pts, { c = '#1F4FE0', op = 0.45, dash = '2 4', w = 1.6 } = {}) => (pts.length > 1 ? `<path d="M${pts.map(([x, y]) => N1(x) + ' ' + N1(y)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round" opacity="${op}"/>` : '');
/* a small graph: f on [0, T], drawn in cobalt up to time t (faint ahead), a bead at t */
function plot({ x, y, w, h, T, f, lo, hi, t = T, lab = '', tl = 't', n = 80, area = false, ghost = true }) {
  const X = (s) => x + (s / T) * w, Y = (v) => y + h - ((v - lo) / (hi - lo)) * h, y0 = Y(clamp(0, lo, hi));
  const pts = (a, b) => { const out = []; for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n; out.push([X(s), Y(f(s))]); } return out; };
  const path = (P) => 'M' + P.map(([a, b]) => N1(a) + ' ' + N1(b)).join('L');
  let s = line(x, y, x, y + h, { w: 1 }) + line(x, y0, x + w, y0, { w: 1 });
  if (ghost) s += `<path d="${path(pts(0, T))}" fill="none" stroke="#D3D3D3" stroke-width="1.6"/>`;
  const tt = clamp(t, 0, T);
  if (tt > 0) {
    const P = pts(0, tt);
    if (area) s += `<path d="${path(P)}L${N1(X(tt))} ${N1(y0)}L${N1(X(0))} ${N1(y0)}Z" fill="#1F4FE0" fill-opacity=".14"/>`;
    s += `<path d="${path(P)}" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  s += `<circle cx="${N1(X(tt))}" cy="${N1(Y(f(tt)))}" r="4" fill="url(#gbeadOn)"/>`;
  s += txt(x + 4, y + 2, lab, { a: 'start', size: 12, it: true }) + txt(x + w, y0 + 14, tl, { a: 'end', size: 11, it: true, c: '#777' });
  return s;
}
/* glass bars from a baseline: items [[label, value, kind]] ; kind 'on' cobalt, 'pane' pale glass, 'heat' grey */
function bars(x, base, items, max, hmax = 80, bw = 24, gap = 14) {
  let s = line(x - 6, base, x + items.length * (bw + gap) - gap + 6, base, { w: 1 });
  items.forEach(([lab, v, kind], i) => {
    const hh = (Math.abs(v) / max) * hmax, xx = x + i * (bw + gap), yy = v >= 0 ? base - hh : base;
    const fill = kind === 'heat' ? '#CFCFCF' : kind === 'pane' ? 'url(#gpane)' : '#1F4FE0';
    if (hh > 0.3) s += `<rect x="${N1(xx)}" y="${N1(yy)}" width="${bw}" height="${N1(hh)}" fill="${fill}" stroke="#1F4FE0" stroke-opacity="${kind === 'heat' ? 0 : 0.5}" stroke-width="1"${kind === 'on' || !kind ? ' filter="url(#gsh)"' : ''}/>`;
    s += txt(xx + bw / 2, base + 15, lab, { size: 12, it: true });
  });
  return s;
}
/* a spring as a zigzag from (x1, y) to (x2, y) */
const spring = (x1, y, x2, { n = 8, amp = 7, c = '#111' } = {}) => { const L = x2 - x1; let d = `M${N1(x1)} ${N1(y)}L${N1(x1 + L * 0.1)} ${N1(y)}`; for (let k = 0; k < n; k++) d += `L${N1(x1 + L * (0.1 + (0.8 * (k + 0.5)) / n))} ${N1(y + (k % 2 ? amp : -amp))}`; d += `L${N1(x1 + L * 0.9)} ${N1(y)}L${N1(x2)} ${N1(y)}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`; };
/* a readout value */
const rv = (v, u) => `${f3(v)}${u ? ' ' + u : ''}`;
/* time-stepped motion, so a scene can be scrubbed: integrate once, then look the state up by t */
function sim(step, s0, T, dt = 0.004) { const out = [s0]; let s = s0; for (let k = 1; k * dt <= T + 1e-9; k++) { s = step(s, dt, k * dt); out.push(s); } return (t) => out[Math.min(out.length - 1, Math.max(0, Math.round(t / dt)))]; }
