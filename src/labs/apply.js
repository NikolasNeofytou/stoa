/* PHYS-150 · Lecture 5 · Applications of Newton's laws. Friction on a ramp tilted until it slips, an incline with
   kinetic friction, a car over a hump (circular dynamics). Forces ink, the one being studied cobalt. */
/* ---- 01 Tilt until it slips ---- */
const MS = 0.5, MK = 0.3, TS = Math.atan(MS) / DEG, TM = 5, TA = g * (Math.sin(TS * DEG) - MK * Math.cos(TS * DEG));
const tth = (t) => Math.min(TS, (TS * t) / 4);
const tsl = (t) => (t < 4 ? 0 : 0.5 * TA * (t - 4) ** 2);
function tiltFig(t) {
  const th = tth(t), c = Math.cos(th * DEG), sn = Math.sin(th * DEG), P0 = [36, 180], L = 290, ppm = 24;
  const along = (d, n = 0) => [P0[0] + d * c - n * sn, P0[1] - d * sn - n * c];
  const top = along(L);
  let s = `<path d="M${P0[0]} ${P0[1]}L${N1(top[0])} ${N1(top[1])}L${N1(top[0])} ${P0[1]}Z" fill="#F4F6FD" stroke="#111" stroke-width="1.4"/>` + ground(14, 350, P0[1]);
  const sl = Math.min(tsl(t) * ppm, 200), d = 236 - sl, bw = 46, bh = 28;
  const [bx, by] = along(d - bw / 2);
  s += box(bx, by - bh, bw, bh, { rot: -th, cx: bx, cy: by, lab: '' });
  const [cx, cy] = along(d, bh / 2);
  const W = TM * g, Nn = W * c, fs = t < 4 ? W * sn : MK * Nn, K = 1.3;
  s += arr(cx, cy, cx, cy + W * K, { c: '#111', lab: 'mg', dx: 14 });
  if (th > 2) { const [ax, ay] = [cx - W * sn * K * c, cy + W * sn * K * sn]; s += arr(cx, cy, ax, ay, { c: '#9A9A9A', w: 1.4, dash: true }) + arr(cx, cy, cx + W * c * K * sn, cy + W * c * K * c, { c: '#9A9A9A', w: 1.4, dash: true }); }
  const [nx, ny] = along(d, bh); s += arr(nx, ny, nx - Nn * K * sn, ny - Nn * K * c, { c: '#111', lab: 'N', dx: -6 });
  const [fx0, fy0] = along(d + bw / 2, 4); if (fs > 0.3) s += arr(fx0, fy0, fx0 + fs * K * c, fy0 - fs * K * sn, { lab: 'f', w: 2.8 });
  s += txt(P0[0] + 44, P0[1] - 6, fx(th, 1) + '°', { a: 'start', size: 11, c: '#777' });
  return svg(s, 360, 196);
}
const TI_W = () => ({ dur: 7, draw: tiltFig, read: (t) => { const th = tth(t), Nn = TM * g * Math.cos(th * DEG); return [['θ', fx(th, 1) + '°'], ['f', rv(t < 4 ? TM * g * Math.sin(th * DEG) : MK * Nn, 'N')], ['μₛN', rv(MS * Nn, 'N')]]; }, cap: (t) => (t < 3.9 ? 'Static friction matches mg sin θ, up to μₛN.' : t < 4.4 ? 'tan θ = μₛ = 0.50: it slips at 26.6°.' : 'Sliding: f = μₖN, a little less. It speeds up.') });
const TI_P = () => { const W = TI_W(); return { title: 'Tilt until it slips', scene: W, steps: [
  { q: 'The ramp tilts, the block holds. Static friction equals…', o: ['$mg\\sin\\theta$, just enough', '$\\mu_s mg\\cos\\theta$, always', '$mg$'], w: '$f_s \\le \\mu_sN$ is a limit, not a value. Until it slips, $f_s$ is exactly what balances $mg\\sin\\theta$.', at: 0, to: 3.6 },
  { q: 'It starts to slip when $\\tan\\theta$ reaches…', o: ['$\\mu_s$', '$\\mu_k$', '1'], w: '$mg\\sin\\theta = \\mu_s mg\\cos\\theta$: the mass cancels. Here $\\arctan0.50 = 26.6°$.', at: 3.6, to: 4.2 },
  { q: 'Once it slides, friction…', o: ['drops to $\\mu_kN$', 'stays the same', 'vanishes'], w: '$\\mu_k \\lt \\mu_s$: harder to start than to keep going. So the block speeds up.', at: 4.2, to: 7 },
  { q: 'The normal force on a ramp is…', o: ['$mg\\cos\\theta$', '$mg$', '$mg\\sin\\theta$'], w: 'Perpendicular to the slope only the $mg\\cos\\theta$ part presses in.', at: 7 },
] }; };
const TI_T = () => retry(() => {
  const m = pick([1, 2, 2.5, 3, 4, 5, 8, 10]), th = pick([25, 30, 35, 37, 40, 45, 50]), mu = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.4]), L = pick([2, 3, 4, 5, 6, 8]);
  const c = Math.cos(th * DEG), sn = Math.sin(th * DEG), N = m * g * c, f = mu * N, a = g * (sn - mu * c);
  if (a < 0.5) return null;
  const u = Math.sqrt(2 * a * L), t = Math.sqrt((2 * L) / a);
  const fig = () => { const P0 = [40, 176], Lp = 270, top = [P0[0] + Lp * c, P0[1] - Lp * sn]; const sc_ = Math.min(1, 150 / (Lp * sn)); const T2 = [P0[0] + Lp * c * sc_, P0[1] - Lp * sn * sc_];
    const bx = P0[0] + (Lp * 0.75 - 20) * c * sc_, by = P0[1] - (Lp * 0.75 - 20) * sn * sc_; void top;
    return svg(`<path d="M${P0[0]} ${P0[1]}L${N1(T2[0])} ${N1(T2[1])}L${N1(T2[0])} ${P0[1]}Z" fill="#F4F6FD" stroke="#111" stroke-width="1.4"/>` + ground(14, 350, P0[1]) + box(bx, by - 26, 40, 26, { rot: -th, cx: bx, cy: by, lab: m + ' kg' }) + txt(P0[0] + 40, P0[1] - 6, th + '°', { a: 'start', size: 12, c: '#777' }), 360, 196); };
  const steps = [
    { part: 'a', q: `A ${m} kg block slides from rest down a ${th}° slope, $\\mu_k = ${mu}$, ${L} m long. N =`, o: nopts(N, [m * g, m * g * sn, m * g / c], 'N'), w: 'Perpendicular to the slope: $N = mg\\cos\\theta$.', line: `$N = (${m})(9.8)\\cos${th}° = ${f3(N)}$ N` },
    { part: 'b', q: 'Kinetic friction:', o: nopts(f, [mu * m * g, mu * m * g * sn, N - f], 'N'), w: '$f_k = \\mu_kN$, up the slope.', line: `$f_k = ${mu}(${f3(N)}) = ${f3(f)}$ N` },
    { part: 'c', q: 'Along the slope, $mg\\sin\\theta - f_k = ma$, so a =', o: nopts(a, [g * sn, g * (sn + mu * c), g * (c - mu * sn)], 'm/s²'), w: 'The mass cancels: $a = g(\\sin\\theta - \\mu_k\\cos\\theta)$.', line: `$a = 9.8(\\sin${th}° - ${mu}\\cos${th}°) = ${f3(a)}$ m/s²` },
    { part: 'd', q: 'Speed at the bottom:', o: nopts(u, [a * L, Math.sqrt(2 * g * L * sn), Math.sqrt(a * L)], 'm/s'), w: '$u^2 = 0 + 2aL$. (The frictionless answer $\\sqrt{2gh}$ would be too big.)', line: `$u = \\sqrt{2(${f3(a)})(${L})} = ${f3(u)}$ m/s` },
    { part: 'e', q: 'Time to the bottom:', o: nopts(t, [L / u, Math.sqrt(L / a), u * a], 's'), w: '$L = \\tfrac12at^2$, or $t = u/a$.', line: `<b>$t = ${f3(t)}$ s</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Down a rough slope', again: true, fig, steps };
});

/* ---- 02 Over a hump ---- */
const HR = 20, HU = [7, 10, Math.sqrt(g * HR)], HP = 1.6; // three passes, each HP seconds plus a pause
const HC = [180, 230], HRP = 160, HA = 34; // the arc: centre, radius in px, half-angle in degrees
function humpFig(t) {
  const k = Math.min(2, Math.floor(t / (HP + 0.4))), tt = t - k * (HP + 0.4), u = HU[k], ph = clamp(tt / HP, 0, 1), ang = lerp(-HA, HA, ph);
  const P = (a, r = HRP) => [HC[0] + r * Math.sin(a * DEG), HC[1] - r * Math.cos(a * DEG)];
  let s = `<path d="M10 ${N1(P(-HA)[1])}L${N1(P(-HA)[0])} ${N1(P(-HA)[1])}A${HRP} ${HRP} 0 0 1 ${N1(P(HA)[0])} ${N1(P(HA)[1])}L350 ${N1(P(HA)[1])}" fill="none" stroke="#111" stroke-width="1.4"/>`;
  const [x, y] = P(ang, HRP + 11); s += box(x - 20, y - 11, 40, 22, { rot: ang, cx: x, cy: y, on: true });
  const nmg = Math.max(0, Math.cos(ang * DEG) - (u * u) / (g * HR)), K = 60;
  s += arr(x, y, x, y + K, { c: '#111', lab: 'mg', dx: 14 });
  const [nx, ny] = P(ang, HRP + 22); if (nmg > 0.01) s += arr(nx, ny, nx + nmg * K * Math.sin(ang * DEG), ny - nmg * K * Math.cos(ang * DEG), { lab: 'N', w: 2.8 }); else s += txt(nx, ny - 10, 'N = 0', { size: 13, c: '#1F4FE0' });
  s += line(HC[0], 92, HC[0], 150, { c: '#BDBDBD', dash: '3 3' }) + txt(HC[0] + 6, 150, 'R = 20 m', { a: 'start', size: 11, c: '#777' });
  [0, 1, 2].forEach((i) => (s += txt(24 + i * 66, 24, f3(HU[i]) + ' m/s', { a: 'start', size: 12, c: i === k ? '#1F4FE0' : '#BBB' })));
  return svg(s, 360, 200);
}
const HU_W = () => ({ dur: 3 * (HP + 0.4), draw: humpFig, read: (t) => { const k = Math.min(2, Math.floor(t / (HP + 0.4))), u = HU[k]; return [['u', rv(u, 'm/s')], ['at the top N', f3(Math.max(0, 1 - (u * u) / (g * HR))) + ' mg']]; }, cap: (t) => { const k = Math.min(2, Math.floor(t / (HP + 0.4))); return k < 2 ? 'At the top: mg − N = mu²/R, so N is less than mg.' : 'u = √(gR) = 14.0 m/s: N = 0 at the top, it just loses contact.'; } });
const HU_P = () => { const W = HU_W(); return { title: 'Over a hump', scene: W, steps: [
  { q: 'At the top of the hump, N is…', o: ['less than mg', 'equal to mg', 'more than mg'], w: 'The car moves on a circle, so the net force points down to the centre: $mg - N = mu^2/R$.', at: 0, to: HP / 2 },
  { q: 'Over the same hump, faster. N at the top…', o: ['is smaller', 'is larger', 'is the same'], w: '$N = m(g - u^2/R)$: more speed, less N. You feel lighter.', at: HP / 2, to: HP + 0.4 + HP / 2 },
  { q: 'At $u = \\sqrt{gR}$, N at the top is…', o: ['zero: it just loses contact', 'mg', '2mg'], w: '$g - u^2/R = 0$. Any faster and the road cannot hold it.', at: 2 * (HP + 0.4), to: 2 * (HP + 0.4) + HP / 2 },
  { q: 'At the bottom of a dip, N is…', o: ['more than mg', 'less than mg', 'mg'], w: 'Now the centre is above: $N - mg = mu^2/R$. You feel heavier.', at: 2 * (HP + 0.4) + HP / 2 },
  { q: 'At the top of a loop-the-loop, the smallest speed that keeps contact is…', o: ['$\\sqrt{gR}$', '0', '$\\sqrt{2gR}$'], w: 'Upside down, N and mg both point to the centre: $N + mg = mu^2/R$, with N ≥ 0.', at: 2 * (HP + 0.4) + HP / 2 },
] }; };
const HU_T = () => retry(() => {
  const m = pick([800, 1000, 1200, 1500, 1800]), Rr = pick([10, 15, 20, 25, 30, 40, 50]), umax = Math.sqrt(g * Rr), u = Math.round(umax * (0.4 + Math.random() * 0.5));
  const a = (u * u) / Rr, N = m * (g - a);
  if (u < 3 || N <= 0) return null;
  const fig = () => svg(`<path d="M10 120L80 120A140 140 0 0 1 280 120L350 120" fill="none" stroke="#111" stroke-width="1.4"/>` + box(160, 52, 40, 22, { on: true }) + arr(180, 63, 180, 123, { c: '#111', lab: 'mg', dx: 16 }) + arr(150, 50, 150, 22, { lab: 'N', dx: -12 }) + arr(200, 46, 230, 46, { lab: 'u', dy: -2 }), 360, 150);
  const steps = [
    { part: 'a', q: `A ${m} kg car drives over a hump of radius ${Rr} m at ${u} m/s. At the top its acceleration points…`, o: ['down, to the centre', 'up', 'nowhere: it is zero'], w: 'Moving on a circle: $a_{rad}$ points to the centre, which is below.' },
    { part: 'b', q: '$a_{rad}$ =', o: nopts(a, [u / Rr, u * u * Rr, g - a], 'm/s²'), w: '$u^2/R$.', line: `$a_{rad} = \\dfrac{${u}^2}{${Rr}} = ${f3(a)}$ m/s²` },
    { part: 'c', q: 'Down is +. The second law at the top:', o: ['$mg - N = mu^2/R$', '$N - mg = mu^2/R$', '$N + mg = mu^2/R$'], w: 'Weight down (+), N up (−).', line: `$mg - N = m\\dfrac{u^2}{R}$` },
    { part: 'd', q: 'N =', o: nopts(N, [m * g, m * (g + a), m * a], 'N'), w: 'Less than mg, as expected.', line: `$N = ${m}(9.8 - ${f3(a)}) = ${f3(N)}$ N` },
    { part: 'e', q: 'The fastest it can go over the top without leaving the road:', o: nopts(umax, [Math.sqrt(2 * g * Rr), g * Rr, umax / 2], 'm/s'), w: 'Set N = 0: $u = \\sqrt{gR}$.', line: `<b>$u_{max} = \\sqrt{(9.8)(${Rr})} = ${f3(umax)}$ m/s</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Over the hump', again: true, fig, steps };
});

const LAB = { key: 'p150apply', title: 'Applying Newton', plates: [
  { id: 'tilt', title: 'Friction on a ramp', watch: TI_W, predict: TI_P, turn: TI_T },
  { id: 'hump', title: 'Over a hump', watch: HU_W, predict: HU_P, turn: HU_T },
] };
