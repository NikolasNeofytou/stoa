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

/* ---- 13 Dec 2026, lecture-by-lecture research: one free-body diagram per body, gaps named, and an exam problem
   (mock final Q3: two pushed blocks and a hanging one). ---- */
LAB.gaps = pgaps(['fbd', 'nomotion', 'nmg', 'incline', 'static', 'centri', 'atwood', 'not', 'wother', 'wsign']);
LAB.sheet = psheet(['fbd', 'nl', 'fk', 'arad', 'k3', 'enw', 'w']);
dress(LAB, { tilt: ['static', 'incline'], hump: ['centri', 'centri'] }, {
  tilt: () => ({ nofig: true, q: 'The ramp is tilted to 20° and the block stays put. Build its free-body diagram first.', fbd: { ...FBX.incline(20), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 70, gap: 'nmg', why: 'N is perpendicular to the ramp.' }, { id: 'fs', name: 'Static friction', lab: 'f', dir: 160, gap: 'static', why: 'It holds the block from sliding down: up the ramp.' }], decoys: [{ id: 'down', name: 'Force down the slope', gap: 'fbd', note: 'The pull down the slope is part of the weight, not a separate force.' }, D_MOTION] }, w: 'Weight, N perpendicular to the ramp, friction up the ramp.' }),
  hump: () => ({ nofig: true, q: 'The car is at the very top of the hump, moving right. Build its free-body diagram first.', fbd: { ...FBX.hump(), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'centri' }], decoys: [D_CENTRI, D_MOTION] }, w: 'Only weight and N. Their difference is the net force to the centre.' }),
});
function pushed(fresh) {
  let mA, mB, mC, mu, d;
  do { mA = fresh ? pick([3, 4, 5]) : 4; mB = fresh ? pick([1, 2, 3]) : 2; mC = fresh ? pick([4, 5, 6, 7]) : 5; mu = fresh ? pick([0.15, 0.2, 0.25]) : 0.2; d = fresh ? pick([1, 1.5, 2]) : 1.5; } while (mC <= mu * (mA + mB) * 1.4);
  const M = mA + mB + mC, fr = mu * (mA + mB) * g, a = (mC * g - fr) / M, T = mC * (g - a), P = mB * (a + mu * g), u = Math.sqrt(2 * a * d);
  const UC = mC * g * d, Wo = -fr * d, K = UC + Wo, bl = UC / 6;
  const fig = () => xsvg(ground(14, 250, 120) + line(250, 120, 250, 200, { w: 1.4 }) + box(70, 54, 50, 66, { lab: 'A' }) + box(122, 92, 46, 28, { lab: 'B' }) + line(120, 60, 246, 60, { c: '#999', w: 1.4 }) + `<circle cx="252" cy="66" r="7" fill="#fff" stroke="#111" stroke-width="1.4"/>` + line(259, 66, 259, 140, { c: '#999', w: 1.4 }) + box(240, 140, 38, 34, { lab: 'C' }) + txt(95, 44, mA + ' kg', { size: 11, c: '#777' }) + txt(145, 84, mB + ' kg', { size: 11, c: '#777' }) + txt(290, 160, mC + ' kg', { a: 'start', size: 11, c: '#777' }) + txt(130, 140, 'μₖ = ' + mu, { size: 11, c: '#777' }));
  const body = (lab, w = 56, h = 40) => ({ bg: ground(14, 346, 160) + box(180 - w / 2, 160 - h, w, h, { lab }), at: [180, 160 - h / 2] });
  return { marks: 18, text: `Blocks A (${mA} kg, tall) and B (${mB} kg, low, in front of A and touching it) sit on a rough table. A light string from the top of A runs horizontally, clear above B, over a light frictionless pulley at the edge, down to a hanging block C (${mC} kg). For A and B, $\\mu_k = ${mu}$. Released from rest, C falls and A pushes B ahead of it.`,
    parts: [['a', 3, 'Draw a free-body diagram for each of A, B and C.'], ['b', 7, 'Find the acceleration, the tension, and the force A exerts on B.'], ['c', 2, `How fast is C moving when it has fallen ${d} m?`], ['d', 4, 'Find the same speed with energy, saying which forces go into $W_{other}$.'], ['e', 2, `How much work does the string do on A, and on C, over the ${d} m?`]],
    fig, states: {}, trap: 'The string passes above B: it never pulls B. B moves only because A pushes it, and both A and B feel friction, so both go into the friction term.',
    steps: [
      { part: 'a', use: 'fbd', q: 'Block A (moving right):', fbd: { ...body('A', 50, 66), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'nmg' }, { id: 't', name: 'String tension', lab: 'T', dir: 0, gap: 'fbd' }, { id: 'f', name: 'Kinetic friction', lab: 'f', dir: 180, gap: 'fbd', why: 'It opposes the sliding, so it points left.' }, { id: 'p', name: 'Push from B', lab: 'P', dir: 180, gap: 'fbd', why: 'A pushes B forward, so B pushes A back (third law).' }], decoys: [D_MOTION, { id: 'wc', name: 'Weight of C', gap: 'atwood', note: 'C pulls the string, not A: its effect on A arrives as T.' }] }, w: 'Five forces on A: weight, N, T forward, friction and B\'s push backward.', gap: 'fbd' },
      { part: 'a', use: 'fbd', q: 'Block B:', fbd: { ...body('B', 46, 28), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'nmg' }, { id: 'p', name: 'Push from A', lab: 'P', dir: 0, gap: 'fbd' }, { id: 'f', name: 'Kinetic friction', lab: 'f', dir: 180, gap: 'fbd' }], decoys: [{ id: 't', name: 'String tension', gap: 'fbd', note: 'The string runs clear above B: it does not touch it.' }, D_MOTION] }, w: 'B is pushed by A and held back by friction. No string on B.', gap: 'fbd' },
      { part: 'a', use: 'fbd', q: 'Block C (falling):', fbd: { ...FBX.hang('C'), forces: [F_W(), { id: 't', name: 'String tension', lab: 'T', dir: 90, gap: 'atwood' }], decoys: [D_MOTION] }, w: 'Weight down, T up; T is less than its weight because it speeds up downwards.', line: 'Three diagrams: A (mg, N, T, f, P), B (mg, N, P, f), C (mg, T).', gap: 'fbd' },
      { part: 'b', use: 'nl', why: true, q: 'Add the three equations (T and P cancel). a =', num: { v: a, u: 'm/s²', miss: [[(mC * g) / M, 'fbd', 'Friction on A and B is missing.'], [(mC * g - fr) / mC, 'atwood', 'All three blocks accelerate together: divide by the total mass.'], [(mC * g - mu * mA * g) / M, 'fbd', 'B slides on the table too: its friction counts.']] }, w: '$m_Cg - \\mu_k(m_A + m_B)g = (m_A + m_B + m_C)a$.', line: `$a = \\dfrac{(${mC})(9.8) - ${mu}(${mA + mB})(9.8)}{${M}} = ${f3(a)}$ m/s²`, gap: 'atwood' },
      { part: 'b', use: 'nl', q: 'From C alone, T =', num: { v: T, u: 'N', miss: [[mC * g, 'atwood', 'C speeds up downwards, so T is less than its weight.'], [mC * (g + a), 'atwood', 'Sign: + is down for C, $m_Cg - T = m_Ca$.']] }, w: '$m_Cg - T = m_Ca$.', line: `$T = m_C(g - a) = ${f3(T)}$ N`, gap: 'atwood' },
      { part: 'b', use: 'nl', q: 'From B alone, the push P =', num: { v: P, u: 'N', miss: [[mB * a, 'fbd', 'B also has friction to overcome: $P - \\mu_km_Bg = m_Ba$.'], [mu * mB * g, 'fbd', 'That only balances friction; B also accelerates.']] }, w: '$P - \\mu_km_Bg = m_Ba$.', line: `$P = m_B(a + \\mu_kg) = ${f3(P)}$ N`, gap: 'fbd' },
      { part: 'c', use: 'k3', q: `Speed after ${d} m =`, num: { v: u, u: 'm/s', miss: [[Math.sqrt(a * d), 'not', 'It is $u^2 = 2a\\Delta y$: the 2 is missing.'], [a * d, 'not', 'No time given: use $u^2 = u_0^2 + 2a\\Delta y$.']] }, w: 'From rest, no time: $u^2 = 2ad$.', line: `$u = \\sqrt{2(${f3(a)})(${d})} = ${f3(u)}$ m/s`, gap: 'not' },
      { part: 'd', use: 'enw', why: true, q: `The energy ledger for all three blocks (one block = ${f3(bl)} J): C's lost $U$, friction's $W_{other}$, the shared K.`, bars: { groups: [['start', 0, 1], ['', 2, 2], ['end', 3, 4]], cols: [{ lab: 'U₁', v: 6, gap: 'wother', name: "C's U at the start" }, { lab: 'K₁', v: 0, gap: 'wother' }, { lab: 'W_oth', v: Wo / bl, gap: 'wother', name: 'Friction work' }, { lab: 'U₂', v: 0, gap: 'wother' }, { lab: 'K₂', v: K / bl, gap: 'wother', name: 'K at the end' }], min: -4, max: 7 }, w: `Height lost by C is the only U; friction on A and B is $W_{other}$, negative; T and P are internal and cancel.`, line: `$${f3(UC)} - ${f3(fr * d)} = \\tfrac12(${M})u^2 \\Rightarrow u = ${f3(u)}$ m/s`, gap: 'wother' },
      { part: 'e', use: 'w', q: 'Work done by the string on A =', num: { v: T * d, u: 'J', miss: [[-T * d, 'wsign', 'On A the string pulls the way A moves: positive.'], [mC * g * d, 'atwood', 'Use T, not the weight of C.']] }, w: '$W = Td$, along the motion.', line: `$W_A = Td = ${f3(T * d)}$ J`, gap: 'wsign' },
      { part: 'e', use: 'w', q: 'Work done by the string on C =', num: { v: -T * d, u: 'J', miss: [[T * d, 'wsign', 'On C the string pulls up while C moves down: negative.']] }, w: 'Equal and opposite: inside the system the string does no net work, which is why it is not in (d).', line: `$W_C = -Td = ${f3(-T * d)}$ J`, gap: 'wsign' },
    ] };
}
LAB.exams = [{ id: 'pushed', src: 'MF Q3', title: 'Two pushed blocks and a hanging one', make: pushed }];
