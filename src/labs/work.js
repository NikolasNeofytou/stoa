/* PHYS-150 · Lecture 6 · Work and kinetic energy. The sign of work as a force turns, W_tot = K2 − K1 as bars,
   and the area under a spring's F–x line. Sheet: W = Fs cos φ, K = ½mu², W_tot = K2 − K1, P = F·u. */
/* ---- 01 The sign of work ---- */
const WF = 40, WS = 5;
function signFig(t) {
  const ph = (t / 9) * 180, gy = 140, bx = 130, bw = 60, bh = 40, cx = bx + bw / 2, cy = gy - bh / 2, K = 1.8;
  let s = line(14, gy, 346, gy, { w: 1.4 });
  const off = (t * 40) % 24; for (let x = 14 - off + 24; x < 346; x += 24) s += line(x, gy + 1, x - 6, gy + 7, { c: '#C9C9C9', w: 1 });
  s += box(bx, gy - bh, bw, bh);
  const fx_ = WF * K * Math.cos(ph * DEG), fy_ = WF * K * Math.sin(ph * DEG);
  s += line(cx, cy, cx + fx_, cy, { c: '#1F4FE0', w: 7, op: 0.3 }) + line(cx + fx_, cy, cx + fx_, cy - fy_, { c: '#9A9A9A', dash: '3 3' });
  s += arr(cx, cy, cx + fx_, cy - fy_, { lab: 'F', w: 2.8 }) + ball(cx, cy, 3.5);
  s += arr(cx - 40, gy + 26, cx + 40, gy + 26, { c: '#9A9A9A', w: 1.6, lab: 's', dx: 10, dy: -4 });
  const p = `M${cx + 20} ${cy}A20 20 0 0 0 ${N1(cx + 20 * Math.cos(ph * DEG))} ${N1(cy - 20 * Math.sin(ph * DEG))}`; if (ph > 2) s += `<path d="${p}" fill="none" stroke="#777"/>` + txt(cx + 30 * Math.cos((ph / 2) * DEG) + 6, cy - 30 * Math.sin((ph / 2) * DEG), 'φ', { size: 12, c: '#777', it: true });
  return svg(s, 360, 186);
}
const wsign = (ph) => (Math.abs(ph - 90) < 4 ? 'φ = 90°: no work at all.' : ph < 90 ? 'φ under 90°: the force helps, W > 0.' : 'φ over 90°: the force resists, W < 0.');
const SG_W = () => ({ dur: 9, draw: signFig, read: (t) => { const ph = (t / 9) * 180; return [['φ', fx(ph, 0) + '°'], ['F cos φ', rv(WF * Math.cos(ph * DEG), 'N')], ['W over 5 m', rv(WF * WS * Math.cos(ph * DEG), 'J')]]; }, cap: (t) => wsign((t / 9) * 180) });
const SG_P = () => { const W = SG_W(); return { title: 'The sign of work', scene: W, steps: [
  { q: 'Turn the force until it is perpendicular to the motion. Its work…', o: ['becomes zero', 'is largest', 'turns negative'], w: '$W = Fs\\cos90° = 0$: no part of F along the motion.', at: 0, to: 4.5 },
  { q: 'Keep turning past 90°. The work…', o: ['turns negative', 'stays zero', 'stays positive'], w: 'The part of F along s now points backwards: $\\cos\\varphi \\lt 0$.', at: 4.5, to: 9 },
  { q: 'Kinetic friction on a sliding box does…', o: ['negative work', 'positive work', 'no work'], w: 'Friction points against the motion: φ = 180°, $W = -fs$.', at: 9 },
  { q: 'The normal force on a box sliding across the floor does…', o: ['no work', 'positive work', 'negative work'], w: 'N is perpendicular to the floor, so to the motion.', at: 9 },
  { q: 'Gravity on a box you lift straight up does…', o: ['negative work', 'positive work', 'no work'], w: '$mg$ down, motion up: $W_{grav} = -mgh$. You do $+mgh$.', at: 9 },
] }; };
const SG_T = () => retry(() => {
  const m = pick([5, 8, 10, 12, 15, 20]), F = pick([30, 40, 50, 60, 80, 100]), ph = pick([20, 25, 30, 35, 37, 40, 45]), s_ = pick([2, 3, 4, 5, 6, 8, 10]), mu = pick([0.1, 0.15, 0.2, 0.25, 0.3]);
  const c = Math.cos(ph * DEG), sn = Math.sin(ph * DEG), WFv = F * s_ * c, N = m * g - F * sn, f = mu * N, Wf = -f * s_, Wt = WFv + Wf;
  if (N <= 0 || Wt <= 0) return null;
  const u = Math.sqrt((2 * Wt) / m);
  const fig = (k) => svg(ground(14, 346, 130) + box(110, 90, 60, 40, { lab: m + ' kg' }) + arr(170, 110, 170 + 70 * c, 110 - 70 * sn, { lab: 'F' }) + txt(196, 124, ph + '°', { a: 'start', size: 11, c: '#777' }) + (k >= 3 ? arr(110, 124, 70, 124, { c: '#111', lab: 'f', dy: -2 }) : '') + arr(100, 154, 200, 154, { c: '#9A9A9A', w: 1.6, lab: s_ + ' m', dx: 22, dy: -4 }), 360, 172);
  const steps = [
    { part: 'a', q: `A ${m} kg crate is pulled ${s_} m from rest by ${F} N at ${ph}° above horizontal; $\\mu_k = ${mu}$. Work by the pull:`, o: nopts(WFv, [F * s_, F * s_ * sn, F * c], 'J'), w: '$W = Fs\\cos\\varphi$ with φ the angle between F and s.', line: `$W_F = (${F})(${s_})\\cos${ph}° = ${f3(WFv)}$ J` },
    { part: 'b', q: 'The normal force:', o: nopts(N, [m * g, m * g + F * sn, m * g - F * c], 'N'), w: 'The pull lifts a little: $N = mg - F\\sin\\varphi$.', line: `$N = (${m})(9.8) - ${F}\\sin${ph}° = ${f3(N)}$ N` },
    { part: 'c', q: 'Kinetic friction:', o: nopts(f, [mu * m * g, mu * F, f * s_], 'N'), w: '$f_k = \\mu_kN$, with the reduced N.', line: `$f_k = ${mu}(${f3(N)}) = ${f3(f)}$ N` },
    { part: 'd', q: 'Work by friction:', o: nopts(Wf, [-Wf, -mu * m * g * s_, -f], 'J'), w: 'φ = 180°: $W_f = -f_ks$.', line: `$W_f = -(${f3(f)})(${s_}) = ${f3(Wf).replace('−', '-')}$ J` },
    { part: 'e', q: 'Total work (gravity and N do none):', o: nopts(Wt, [WFv, WFv - Wf, F * s_ + Wf], 'J'), w: 'Add the works, signs and all.', line: `$W_{tot} = ${f3(WFv)} ${Wf < 0 ? '-' : '+'} ${f3(Math.abs(Wf))} = ${f3(Wt)}$ J` },
    { part: 'f', q: 'Its speed at the end:', o: nopts(u, [Math.sqrt(Wt / m), (2 * Wt) / m, Math.sqrt((2 * WFv) / m)], 'm/s'), w: '$W_{tot} = K_2 - K_1 = \\tfrac12mu^2 - 0$.', line: `<b>$u = \\sqrt{2(${f3(Wt)})/${m}} = ${f3(u)}$ m/s</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Work on a crate', again: true, fig, steps };
});

/* ---- 02 Work–energy theorem: a steady push from rest ---- */
const EM = 2, EF = 10, EX = 8, ETe = Math.sqrt((2 * EX * EM) / EF);
const ex = (t) => Math.min(EX, (0.5 * EF * t * t) / EM);
function wkeFig(t) {
  const x = ex(t), u = Math.sqrt((2 * EF * x) / EM), X = (xx) => 100 + xx * 28, gy = 70;
  let s = ground(14, 346, gy) + box(X(x) - 36, gy - 30, 36, 30, { lab: '2 kg' }) + arr(X(x) - 66, gy - 15, X(x) - 38, gy - 15, { c: '#111', lab: 'F', dx: -40, dy: -12 });
  if (u > 0.2) s += arr(X(x) - 18, gy - 40, X(x) - 18 + u * 6, gy - 40, { lab: 'u', dy: -2 });
  s += plot({ x: 30, y: 98, w: 190, h: 74, T: EX, f: () => EF, lo: 0, hi: 13, t: x, lab: 'F (N)', tl: 'x', area: true });
  s += bars(256, 176, [['W', EF * x, 'pane'], ['K', 0.5 * EM * u * u, 'on']], 80, 76, 26, 18);
  return svg(s, 360, 196);
}
const WK_W = () => ({ dur: ETe, speed: 0.5, draw: wkeFig, read: (t) => { const x = ex(t); return [['x', rv(x, 'm')], ['W = Fx', rv(EF * x, 'J')], ['K = ½mu²', rv(EF * x, 'J')]]; }, cap: () => 'The area under F–x is the work, and it all becomes K.' });
const tAt = (x) => Math.sqrt((2 * x * EM) / EF);
const WK_P = () => { const W = WK_W(); return { title: 'Work–energy theorem', scene: W, steps: [
  { q: 'A steady 10 N net push from rest. After 2 m it has done 20 J. K is…', o: ['20 J', '10 J', '40 J'], w: '$W_{tot} = K_2 - K_1$, and $K_1 = 0$.', at: 0, to: tAt(2) },
  { q: 'Push four times as far. The speed becomes…', o: ['2× as big', '4× as big', '16× as big'], w: 'K grows 4×, and $K = \\tfrac12mu^2$, so u grows $\\sqrt4 = 2$×.', at: tAt(2), to: ETe },
  { q: 'If $W_{tot} = 0$, the speed…', o: ['does not change', 'is zero', 'doubles'], w: 'No net work, no change in K. (It may still be moving.)', at: ETe },
  { q: 'A 2 kg ball at 3 m/s has K =', o: ['9 J', '3 J', '18 J', '6 J'], w: '$\\tfrac12(2)(3^2) = 9$ J.', at: ETe },
] }; };
const WK_T = () => retry(() => {
  const m = pick([800, 1000, 1200, 1500]), u0 = pick([10, 12, 15, 18, 20, 25, 30]), mu = pick([0.4, 0.5, 0.6, 0.7, 0.8]);
  const K = 0.5 * m * u0 * u0, d = (u0 * u0) / (2 * mu * g), t = u0 / (mu * g), P = K / t;
  const fig = () => svg(ground(14, 346, 110) + `<g transform="translate(70 0)">${box(0, 84, 50, 22, { on: true })}<circle cx="10" cy="107" r="4" fill="#111"/><circle cx="40" cy="107" r="4" fill="#111"/></g>` + arr(95, 70, 155, 70, { lab: 'u₀', dy: -2 }) + line(120, 130, 320, 130, { c: '#999', dash: '3 3' }) + txt(220, 146, 'skid distance d ?', { size: 12, c: '#777' }), 360, 160);
  const steps = [
    { part: 'a', q: `A ${m} kg car at ${u0} m/s locks its wheels; $\\mu_k = ${mu}$. Its kinetic energy:`, o: nopts(K, [m * u0 * u0, m * u0, K / 2], 'J'), w: '$K = \\tfrac12mu^2$.', line: `$K_1 = \\tfrac12(${m})(${u0})^2 = ${f3(K)}$ J` },
    { part: 'b', q: 'Work by friction over a skid of length d:', o: ['$-\\mu_kmgd$', '$+\\mu_kmgd$', '$-\\mu_kmg$'], w: 'Friction opposes the motion, and $N = mg$ on a level road.', line: '$W_f = -\\mu_kmgd$' },
    { part: 'c', q: '$W_{tot} = K_2 - K_1$ with $K_2 = 0$. The skid distance:', o: nopts(d, [(u0 * u0) / (mu * g), u0 / (2 * mu * g), (u0 * u0) / (2 * g)], 'm'), w: 'The mass cancels: $d = u_0^2/(2\\mu_kg)$.', line: `$d = \\dfrac{${u0}^2}{2(${mu})(9.8)} = ${f3(d)}$ m` },
    { part: 'd', q: 'Twice the speed, same road. The skid is…', o: ['4× as long', '2× as long', 'the same'], w: 'd goes with $u_0^2$. Work–energy says it without kinematics.' },
    { part: 'e', q: `It takes ${f3(t)} s to stop. Average power of friction:`, o: nopts(P, [K * t, P / 2, mu * m * g * u0], 'W'), w: '$P_{av} = \\Delta W/\\Delta t$. (At the start, $P = fu_0$ is twice this.)', line: `<b>$P_{av} = \\dfrac{${f3(K)}}{${f3(t)}} = ${f3(P)}$ W</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Skid to a stop', again: true, fig, steps };
});

/* ---- 03 A spring: the work is the area under F–x ---- */
const KK = 200, KX = 0.2;
const kx = (t) => (KX * Math.min(t, 4)) / 4;
function sprFig(t) {
  const x = kx(t), X0 = 40, L0 = 150, px = 600, gy = 74, xe = X0 + L0 + x * px;
  let s = line(X0, gy - 30, X0, gy + 4, { w: 2.4 }) + ground(14, 346, gy + 4) + spring(X0, gy - 13, xe) + box(xe, gy - 26, 30, 26);
  s += line(X0 + L0, gy + 6, X0 + L0, gy + 14, { c: '#999' }) + txt(X0 + L0, gy + 26, 'x = 0', { size: 10, c: '#999' });
  if (x > 0.005) s += arr(xe + 30, gy - 13, xe + 30 + KK * x * 0.4, gy - 13, { c: '#111', lab: 'F', dy: -4 }) + arr(xe, gy - 34, xe - KK * x * 0.4, gy - 34, { c: '#9A9A9A', w: 1.6, lab: '', dy: -4 });
  s += plot({ x: 60, y: 104, w: 220, h: 80, T: KX, f: (xx) => KK * xx, lo: 0, hi: 44, t: x, lab: 'F (N)', tl: 'x (m)', area: true });
  s += txt(300, 150, '½kx²', { a: 'start', size: 13, c: '#1F4FE0', it: true });
  return svg(s, 360, 196);
}
const SP_W = () => ({ dur: 5, draw: sprFig, read: (t) => { const x = kx(t); return [['x', rv(x, 'm')], ['F = kx', rv(KK * x, 'N')], ['W you', rv(0.5 * KK * x * x, 'J')]]; }, cap: (t) => (kx(t) < KX ? 'F grows with x, so W is a triangle: ½kx².' : 'Spring’s own work: −4.00 J. Yours: +4.00 J.') });
const SP_P = () => { const W = SP_W(); return { title: 'Spring work', scene: W, steps: [
  { q: 'k = 200 N/m. Stretching to 0.10 m takes 1.0 J. To 0.20 m takes…', o: ['4.0 J', '2.0 J', '1.0 J'], w: '$\\tfrac12kx^2$: twice the stretch, four times the work (the triangle doubles both ways).', at: 2, to: 4 },
  { q: 'While you stretch it, the spring’s own work is…', o: ['negative, $-\\tfrac12kx^2$', 'positive', 'zero'], w: 'It pulls back against the motion. The sheet’s $W_{el} = \\tfrac12kx_1^2 - \\tfrac12kx_2^2$ is the spring’s work.', at: 4 },
  { q: '$W = Fs\\cos\\varphi$ only works when F is…', o: ['constant', 'zero', 'perpendicular'], w: 'For a changing force, the work is the area under F–x: $\\int F\\,dx$.', at: 4 },
] }; };
const SP_T = () => retry(() => {
  const k = pick([100, 150, 200, 250, 300, 400, 500, 800]), x = pick([0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25]), m = pick([0.2, 0.25, 0.4, 0.5, 1, 2]);
  const F = k * x, W = 0.5 * k * x * x, u = x * Math.sqrt(k / m), x2 = x / 2, W12 = 0.5 * k * (x * x - x2 * x2);
  const fig = () => svg(line(40, 50, 40, 110, { w: 2.4 }) + ground(14, 346, 110) + spring(40, 94, 140) + box(140, 78, 32, 32, { lab: m + ' kg' }) + line(190, 112, 190, 122, { c: '#999' }) + txt(190, 134, 'x = 0', { size: 10, c: '#999' }) + txt(165, 64, `compressed ${x} m`, { size: 12, c: '#777' }), 360, 150);
  const steps = [
    { part: 'a', q: `A spring, k = ${k} N/m, is compressed ${x} m against a ${m} kg block. Force needed to hold it:`, o: nopts(F, [W, k / x, 0.5 * F], 'N'), w: 'Hooke: $F = kx$ (not on the sheet).', line: `$F = (${k})(${x}) = ${f3(F)}$ N` },
    { part: 'b', q: 'Work done compressing it:', o: nopts(W, [F, k * x * x, 0.5 * k * x], 'J'), w: 'Area of the triangle under F–x: $\\tfrac12kx^2$.', line: `$W = \\tfrac12(${k})(${x})^2 = ${f3(W)}$ J` },
    { part: 'c', q: 'Released on a smooth floor, the block leaves at…', o: nopts(u, [Math.sqrt(W / m), (2 * W) / m, x * Math.sqrt(m / k)], 'm/s'), w: 'All the spring’s work becomes K: $\\tfrac12kx^2 = \\tfrac12mu^2$.', line: `$u = x\\sqrt{k/m} = ${f3(u)}$ m/s` },
    { part: 'd', q: `Work done by the spring as it goes from ${x} m to ${f3(x2)} m:`, o: nopts(W12, [W / 2, W - W12, 0.5 * k * x2 * x2], 'J'), w: 'The sheet: $W_{el} = \\tfrac12kx_1^2 - \\tfrac12kx_2^2$. The first half of the way gives ¾ of the energy.', line: `<b>$W_{el} = \\tfrac12(${k})(${x}^2 - ${f3(x2)}^2) = ${f3(W12)}$ J</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Spring launch', again: true, fig, steps };
});

const LAB = { key: 'p150work', title: 'Work and kinetic energy', plates: [
  { id: 'sign', title: 'The sign of work', watch: SG_W, predict: SG_P, turn: SG_T },
  { id: 'wke', title: 'Work–energy theorem', watch: WK_W, predict: WK_P, turn: WK_T },
  { id: 'spring', title: 'Spring work', watch: SP_W, predict: SP_P, turn: SP_T },
] };

/* ---- 13 Dec 2026, lecture-by-lecture research: a work ledger per force, F–x by drag, gaps named, and an exam
   problem (mock final Q4, a spring launch on a rough floor). ---- */
LAB.gaps = pgaps(['wsign', 'wtot', 'wel', 'wother', 'kinforce']);
LAB.sheet = psheet(['w', 'wke', 'uel', 'enw', 'fk', 'k1']);
dress(LAB, { sign: ['wsign', 'wsign'], wke: ['wtot', 'wtot'], spring: ['wel', 'wel'] }, {
  wke: () => ({ nofig: true, q: 'A 10 N push moves the 2 kg block 8 m from rest on a smooth floor. Fill the work ledger first, one row per force (one block = 10 J).', bars: { cols: [{ lab: 'W_F', v: 8, gap: 'wtot', name: 'The push' }, { lab: 'W_N', v: 0, gap: 'wsign', name: 'Normal force work' }, { lab: 'W_mg', v: 0, gap: 'wsign', name: 'Weight work' }, { lab: 'K₂', v: 8, gap: 'wtot' }], min: -2, max: 9 }, w: 'N and weight are at 90° to the motion: zero work. All 80 J of the push becomes K.' }),
  spring: () => ({ nofig: true, q: 'A 200 N/m spring is stretched to 0.20 m. Sketch its F–x line first; the shaded area is the work.', graph: { T: 0.2, lo: 0, hi: 50, lab: 'F (N)', tl: 'x (m)', tu: 'm', pts: [[0, 0, 'fix'], [0.2, 40, 'y', 'At 0.20 m', 'wel']], area: true }, w: 'A straight line up to kx = 40 N; the triangle is ½(0.2)(40) = 4 J.' }),
});
function launch(fresh) {
  let k, x, m, mu; do { k = fresh ? pick([400, 500, 600, 800]) : 600; x = fresh ? pick([0.1, 0.12, 0.15, 0.2]) : 0.15; m = fresh ? pick([1, 1.5, 2]) : 1.5; mu = fresh ? pick([0.2, 0.25, 0.3]) : 0.25; } while (0.5 * k * x * x < 3 * mu * m * g * x);
  const U = 0.5 * k * x * x, Wf = mu * m * g * x, K = U - Wf, u = Math.sqrt((2 * K) / m), d = K / (mu * m * g), a = mu * g, t = u / a;
  const x2 = fresh ? pick([0.1, 0.12, 0.14]) : 0.12, D = fresh ? pick([1.2, 1.5, 2]) : 1.5, mu2 = (0.5 * k * x2 * x2) / (m * g * D), bl = U / 6;
  const fig = () => xsvg(`<rect x="14" y="80" width="10" height="70" fill="#E9E9E9"/>` + ground(14, 346, 150) + spring(24, 132, 92, { n: 9 }) + box(92, 114, 40, 36, { lab: m + ' kg' }) + line(92, 162, 132, 162, { c: '#999', dash: '3 3' }) + txt(112, 176, x + ' m', { size: 11, c: '#777' }) + txt(250, 170, `rough all the way, μₖ = ${mu}`, { size: 11, c: '#777' }) + txt(58, 110, `k = ${k} N/m`, { size: 11, c: '#777' }));
  return { marks: 18, text: `A ${m} kg block is pushed against a horizontal spring ($k = ${k}$ N/m), compressing it ${x} m, and released from rest. The floor is rough, $\\mu_k = ${mu}$, all the way, including under the spring. The block leaves the spring at its natural length.`,
    parts: [['a', 2, 'How much elastic potential energy is stored?'], ['b', 5, "Find the block's speed as it leaves the spring."], ['c', 4, 'How far does it slide after leaving the spring?'], ['d', 3, 'Find its deceleration and how long it takes to stop.'], ['e', 4, `On another floor the spring is compressed ${x2} m and the block stops ${D} m from where it was released. Find $\\mu_k$.`]],
    fig, states: {}, trap: 'Friction acts under the spring too: it takes $\\mu_kmg \\times ' + x + '$ m before the block even leaves. And the sheet\'s $W_{el}$ is the spring\'s own work.',
    steps: [
      { part: 'a', use: 'uel', q: '$U_{el}$ =', num: { v: U, u: 'J', miss: [[k * x * x, 'wel', 'The ½ is missing: it is the area of a triangle.'], [k * x, 'wel', 'That is the force at full compression.']] }, w: '$\\tfrac12kx^2$.', line: `$U_{el} = \\tfrac12(${k})(${x})^2 = ${f3(U)}$ J`, gap: 'wel' },
      { part: 'b', use: 'enw', why: true, q: `The ledger from release to leaving the spring (one block = ${f3(bl)} J):`, bars: { groups: [['released', 0, 1], ['', 2, 2], ['leaves', 3, 4]], cols: [{ lab: 'U_el', v: 6, gap: 'wel' }, { lab: 'K₁', v: 0, gap: 'wother' }, { lab: 'W_oth', v: -Wf / bl, gap: 'wother', name: 'Friction work' }, { lab: 'U_el', v: 0, gap: 'wel', name: 'U_el at the end' }, { lab: 'K₂', v: K / bl, gap: 'wother', name: 'K as it leaves' }], min: -3, max: 7 }, w: 'The spring gives all its energy; friction under the spring takes a slice.', gap: 'wother' },
      { part: 'b', use: 'enw', q: 'Speed as it leaves the spring =', num: { v: u, u: 'm/s', miss: [[Math.sqrt((2 * U) / m), 'wother', 'Friction acts under the spring too.'], [Math.sqrt((2 * (U + Wf)) / m), 'wother', '$W_{other}$ is negative.']] }, w: `$${f3(U)} - ${f3(Wf)} = \\tfrac12(${m})u^2$.`, line: `$\\tfrac12(${m})u^2 = ${f3(U)} - ${mu}(${m})(9.8)(${x}) \\Rightarrow u = ${f3(u)}$ m/s`, gap: 'wother' },
      { part: 'c', use: 'wke', q: 'Distance after leaving the spring =', num: { v: d, u: 'm', miss: [[U / (mu * m * g), 'wother', 'That is from the release point, using all of U: some was already spent under the spring.'], [d + x, 'wother', 'Measure from where it leaves the spring.']] }, w: '$-\\mu_kmgd = 0 - K$.', line: `$d = \\dfrac{${f3(K)}}{${mu}(${m})(9.8)} = ${f3(d)}$ m`, gap: 'wother' },
      { part: 'd', use: 'k1', q: 'Time to stop after leaving the spring =', num: { v: t, u: 's', miss: [[u / (mu * m * g), 'kinforce', 'The deceleration is $\\mu_kg$: the force divided by m.'], [d / u, 'not', 'The speed is not constant: use $u = u_0 + at$ with $a = -\\mu_kg$.']] }, w: `$a = \\mu_kg = ${f3(a)}$ m/s², $t = u/a$.`, line: `$a = ${f3(a)}$ m/s², $t = ${f3(u)}/${f3(a)} = ${f3(t)}$ s`, gap: 'kinforce' },
      { part: 'e', use: 'enw', why: true, q: '$\\mu_k$ of the new floor =', num: { v: mu2, u: '', miss: [[(0.5 * k * x2 * x2) / (m * g * (D - x2)), 'wother', 'The friction acts over the whole ' + D + ' m, from release.'], [(k * x2 * x2) / (m * g * D), 'wel', 'The ½ in ½kx².']] }, w: '$\\tfrac12kx^2 = \\mu_kmgD$: all the spring energy goes into friction over D.', line: `$\\mu_k = \\dfrac{\\tfrac12(${k})(${x2})^2}{(${m})(9.8)(${D})} = ${f3(mu2)}$`, gap: 'wother' },
    ] };
}
LAB.exams = [{ id: 'launch', src: 'MF Q4', title: 'A spring launch on a rough floor', make: launch }];
