/* PHYS-150 · Lecture 3 · Motion in two dimensions. Split x and y (logged slip, 23 Nov: the horizontal throw),
   launches at an angle, uniform circular motion. */
/* ---- 01 Split x and y: one dropped, one thrown, same cliff ---- */
const SH = 19.6, SU = 10, ST = Math.sqrt((2 * SH) / g);
const SX = (x) => 92 + x * 10.5, SY = (y) => 178 - y * 7.4;
function splitFig(t) {
  t = Math.min(t, ST);
  let s = `<path d="M8 ${N1(SY(SH))}H92V${N1(SY(0))}" fill="none" stroke="#111" stroke-width="1.4"/>` + ground(92, 350, SY(0));
  for (let x = 12; x < 92; x += 9) s += line(x, SY(SH) + 1, x - 6, SY(SH) + 7, { c: '#C9C9C9', w: 1 });
  s += txt(84, SY(SH / 2), '19.6 m', { a: 'end', size: 11, c: '#777' });
  for (let k = 1; k * 0.25 < t - 0.01; k++) { const tk = k * 0.25, yk = SY(SH - 0.5 * g * tk * tk); s += `<circle cx="${N1(SX(0) + 8)}" cy="${N1(yk)}" r="5" fill="#9A9A9A" fill-opacity=".18"/><circle cx="${N1(SX(SU * tk))}" cy="${N1(yk)}" r="5" fill="#1F4FE0" fill-opacity=".16"/>`; }
  const y = SH - 0.5 * g * t * t, x = SU * t, uy = -g * t, py = SY(y), px = SX(x);
  s += line(SX(0) + 8, py, px, py, { c: '#1F4FE0', dash: '2 3', op: 0.6 });
  s += line(px, py, px, SY(0), { c: '#BDBDBD', dash: '2 3' }) + `<rect x="${N1(px - 5)}" y="${N1(SY(0) - 2)}" width="10" height="4" fill="#1F4FE0" opacity=".5"/>`;
  s += ball(SX(0) + 8, py, 7, false) + ball(px, py, 7);
  s += arr(px, py, px + SU * 2.2, py, { c: '#111', w: 1.6, lab: 'uₓ', dy: -2 }) + arr(px, py, px, py - uy * 2.2, { c: '#111', w: 1.6, lab: 'u' + '<tspan font-size="70%" dy="3">y</tspan>', dx: 8 });
  s += arr(px, py, px + SU * 2.2, py - uy * 2.2, { w: 2.6, lab: t > 0.2 ? 'u' : '' });
  return svg(s, 360, 226);
}
const SP_W = () => ({ dur: ST, draw: splitFig, read: (t) => { t = Math.min(t, ST); return [['t', fx(t, 2) + ' s'], ['x', rv(SU * t, 'm')], ['y', rv(SH - 0.5 * g * t * t, 'm')], ['uₓ', rv(SU, 'm/s')], ['u<sub>y</sub>', rv(-g * t, 'm/s')]]; }, cap: (t) => (t < ST - 0.02 ? 'Same height at every instant: x and y are independent.' : 'Both land at 2.00 s. The thrown one is 20.0 m out.') });
const SP_P = () => { const W = SP_W(); return { title: 'Split x and y', scene: W, steps: [
  { q: 'Same cliff: one ball is dropped, one is thrown sideways at 10 m/s. Which lands first?', o: ['together', 'the thrown one', 'the dropped one'], w: 'Both start with $u_y = 0$ and fall with the same $g$. The sideways speed changes nothing in y.', at: 0, to: ST },
  { q: 'During the flight, $u_x$ of the thrown ball…', o: ['stays 10 m/s', 'grows', 'shrinks'], w: 'Nothing pushes sideways: $a_x = 0$. Only $u_y$ changes.', at: ST },
  { q: 'Height given, speed given. What do you find first?', o: ['the time, from y alone', 'the range, from x', 'the final speed'], w: 'There is no single equation. The height fixes the time: $-19.6 = -\\tfrac12(9.8)t^2$, t = 2.00 s. Then x.', at: ST },
  { q: 'Its speed at landing is…', o: ['$\\sqrt{u_x^2 + u_y^2}$, 22.0 m/s', '$u_x + |u_y|$, 29.6 m/s', '$|u_y|$, 19.6 m/s'], w: '$u_y = -gt = -19.6$ m/s. Then $\\sqrt{10^2 + 19.6^2} = 22.0$ m/s. Not on the sheet: know it.', at: ST },
] }; };
const SP_T = () => retry(() => {
  const h = R(10, 60), u0 = R(5, 25); const t = Math.sqrt((2 * h) / g), x = u0 * t, uy = -g * t, u = Math.hypot(u0, uy), th = Math.atan(-uy / u0) / DEG;
  const fig = (k) => { const sx = 210 / Math.max(x, 1), sy = 130 / h, sc_ = Math.min(sx, sy); const X = (xx) => 92 + xx * sc_, Y = (yy) => 172 - yy * sc_;
    let s = `<path d="M8 ${N1(Y(h))}H92V${N1(Y(0))}" fill="none" stroke="#111" stroke-width="1.4"/>` + ground(92, 350, Y(0)) + txt(84, Y(h / 2), h + ' m', { a: 'end', size: 12, c: '#777' });
    const pts = []; for (let i = 0; i <= 30; i++) { const tt = (t * i) / 30; pts.push([X(u0 * tt), Y(h - 0.5 * g * tt * tt)]); }
    s += trail(pts) + ball(X(0), Y(h), 7) + arr(X(0), Y(h), X(0) + 40, Y(h), { lab: 'u₀', dy: -2 });
    if (k >= 3) s += line(X(0), Y(0) + 12, X(x), Y(0) + 12, { c: '#1F4FE0' }) + txt(X(x / 2), Y(0) + 26 > 196 ? Y(0) - 6 : Y(0) + 26, f3(x) + ' m', { size: 12, c: '#1F4FE0' });
    return svg(s, 360, 196); };
  const steps = [
    { part: 'a', q: `A stone is thrown horizontally at ${u0} m/s from a ${h} m tower. What do you find first?`, o: ['the time, from y alone', 'the range, from x alone', 'the speed at landing'], w: 'The height is the only thing known about the fall, so y gives the time.' },
    { part: 'b', q: 'Time in the air:', o: nopts(t, [(2 * h) / g, Math.sqrt(h / g), h / u0], 's'), w: '$-h = -\\tfrac12gt^2$ (the sheet\'s projectile y with $\\theta_0 = 0$).', line: `$-${h} = -\\tfrac12(9.8)t^2 \\Rightarrow t = ${f3(t)}$ s` },
    { part: 'c', q: 'How far out does it land?', o: nopts(x, [x / 2, (u0 * u0) / g, 2 * x], 'm'), w: '$x = u_0t$: no acceleration sideways.', line: `$x = (${u0})(${f3(t)}) = ${f3(x)}$ m` },
    { part: 'd', q: '$u_y$ at landing:', o: nopts(uy, [-uy, uy / 2, -Math.sqrt(g * h)], 'm/s'), w: '$u_y = -gt$: negative, downward.', line: `$u_y = -(9.8)(${f3(t)}) = ${f3(uy).replace('−', '-')}$ m/s` },
    { part: 'e', q: 'Speed at landing:', o: nopts(u, [u0 + Math.abs(uy), Math.abs(uy), Math.sqrt(u0 * u0 + Math.abs(uy))], 'm/s'), w: 'Put the two back together: $\\sqrt{u_x^2 + u_y^2}$.', line: `$u = \\sqrt{${u0}^2 + ${f3(-uy)}^2} = ${f3(u)}$ m/s` },
    { part: 'f', q: 'Angle below the horizontal:', o: opts(f3(th) + '°', [f3(90 - th) + '°', f3(Math.atan(h / x) / DEG) + '°', f3(Math.atan(-uy / u) / DEG) + '°'], 4), w: '$\\tan\\theta = |u_y|/u_x$. (Not h/x: the path is curved.)', line: `<b>$u = ${f3(u)}$ m/s at ${f3(th)}° below horizontal</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Thrown sideways', again: true, fig, steps };
});

/* ---- 02 Launch at an angle: 30°, 45°, 60° at the same speed ---- */
const AU = 20, ANGS = [30, 45, 60], AX = (x) => 26 + x * 7.5, AY = (y) => 180 - y * 7.5;
const apos = (th, t) => { const T = (2 * AU * Math.sin(th * DEG)) / g, tt = Math.min(t, T); return [AU * Math.cos(th * DEG) * tt, AU * Math.sin(th * DEG) * tt - 0.5 * g * tt * tt, tt, T]; };
function angleFig(t) {
  let s = ground(14, 350, AY(0));
  for (const th of ANGS) {
    const T = apos(th, 0)[3], pts = []; for (let i = 0; i <= 40; i++) { const [x, y] = apos(th, (Math.min(t, T) * i) / 40); pts.push([AX(x), AY(y)]); }
    s += trail(pts, { op: th === 45 ? 0.6 : 0.3, dash: th === 45 ? '' : '2 4', w: th === 45 ? 1.6 : 1.4 });
    const [x, y, tt] = apos(th, t); s += ball(AX(x), AY(y), 6.5, th === 45);
    if (tt >= T - 1e-6) s += txt(AX(x), AY(0) + 16, th + '°', { size: 12, c: th === 45 ? '#1F4FE0' : '#555' });
    if (th === 45 && tt < T - 1e-6) { const ux = AU * Math.cos(th * DEG), uy = AU * Math.sin(th * DEG) - g * tt; s += arr(AX(x), AY(y), AX(x) + ux * 1.8, AY(y) - uy * 1.8, { lab: 'u', w: 2.4 }); }
  }
  return svg(s, 360, 200);
}
const AN_W = () => ({ dur: 3.6, draw: angleFig, read: (t) => { const [x, y] = apos(45, t); return [['t', fx(Math.min(t, 3.53), 2) + ' s'], ['45°: x', rv(x, 'm')], ['y', rv(y, 'm')]]; }, cap: (t) => (Math.abs(t - 1.443) < 0.12 ? 'Top of the 45° path: u is horizontal, a is still g down.' : t < 3.53 ? '20 m/s at 30°, 45° and 60°.' : '30° and 60° land together at 35.3 m. 45° goes farthest: 40.8 m.') });
const AN_P = () => { const W = AN_W(); return { title: 'Launch at an angle', scene: W, steps: [
  { q: 'At the top of its path, the 45° ball’s velocity is…', o: ['horizontal, $u_0\\cos\\theta_0$', 'zero', 'vertical'], w: '$u_y = 0$ at the top, but $u_x$ never changes.', at: 0, to: 1.443 },
  { q: 'And its acceleration there is…', o: ['g, down', 'zero', 'horizontal'], w: 'Gravity is the only force, the whole way.', at: 1.443 },
  { q: '30° and 60° at the same speed. Which lands farther?', o: ['the same place', '30°', '60°'], w: '$R = u_0^2\\sin2\\theta_0/g$, and $\\sin60° = \\sin120°$. Complementary angles share a range.', at: 1.443, to: 3.6 },
  { q: 'Which stays in the air longest?', o: ['60°', '45°', '30°'], w: 'Time depends on $u_0\\sin\\theta_0$ only: $T = 2u_0\\sin\\theta_0/g$.', at: 3.6 },
  { q: 'On flat ground, the farthest angle is…', o: ['45°', '30°', '60°', '90°'], w: '$\\sin2\\theta_0$ is largest at $2\\theta_0 = 90°$.', at: 3.6 },
] }; };
const AN_T = () => retry(() => {
  const u0 = R(12, 30), th = pick([25, 30, 35, 37, 40, 50, 53, 55, 60, 65]);
  const ux = u0 * Math.cos(th * DEG), uy = u0 * Math.sin(th * DEG), tt = uy / g, H = (uy * uy) / (2 * g), T = 2 * tt, Rg = ux * T;
  const fig = () => { const sc_ = Math.min(300 / Rg, 120 / H); const X = (x) => 30 + x * sc_, Y = (y) => 176 - y * sc_; const pts = []; for (let i = 0; i <= 40; i++) { const s = (T * i) / 40; pts.push([X(ux * s), Y(uy * s - 0.5 * g * s * s)]); }
    return svg(ground(14, 350, Y(0)) + trail(pts) + arr(X(0), Y(0), X(0) + 46 * Math.cos(th * DEG), Y(0) - 46 * Math.sin(th * DEG), { lab: 'u₀' }) + txt(X(0) + 30, Y(0) - 6, th + '°', { a: 'start', size: 11, c: '#777' }) + ball(X(0), Y(0), 6), 360, 196); };
  const steps = [
    { part: 'a', q: `A ball is kicked at ${u0} m/s, ${th}° above flat ground. $u_{0x}$ =`, o: nopts(ux, [uy, u0, u0 * Math.tan(th * DEG)], 'm/s'), w: '$u_0\\cos\\theta_0$: the horizontal part, constant all flight.', line: `$u_{0x} = ${u0}\\cos${th}° = ${f3(ux)}$ m/s` },
    { part: 'b', q: '$u_{0y}$ =', o: nopts(uy, [ux, u0, uy / 2], 'm/s'), w: '$u_0\\sin\\theta_0$.', line: `$u_{0y} = ${u0}\\sin${th}° = ${f3(uy)}$ m/s` },
    { part: 'c', q: 'Time to the highest point:', o: nopts(tt, [T, u0 / g, ux / g], 's'), w: '$u_y = u_{0y} - gt = 0$.', line: `$t_{top} = ${f3(uy)}/9.8 = ${f3(tt)}$ s` },
    { part: 'd', q: 'Maximum height:', o: nopts(H, [(uy * uy) / g, (u0 * u0) / (2 * g), uy * tt], 'm'), w: '$0 = u_{0y}^2 - 2gH$.', line: `$H = \\dfrac{${f3(uy)}^2}{2(9.8)} = ${f3(H)}$ m` },
    { part: 'e', q: 'Total time in the air:', o: nopts(T, [tt, 4 * tt, (2 * u0) / g], 's'), w: 'Up and down are symmetric on flat ground.', line: `$T = 2t_{top} = ${f3(T)}$ s` },
    { part: 'f', q: 'Range:', o: nopts(Rg, [u0 * T, ux * tt, (u0 * u0) / g], 'm'), w: '$x = u_{0x}T$. Check: $u_0^2\\sin2\\theta_0/g$ gives the same.', line: `<b>$R = (${f3(ux)})(${f3(T)}) = ${f3(Rg)}$ m</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Kicked at an angle', again: true, fig, steps };
});

/* ---- 03 Circular motion: the speed doubles, the acceleration quadruples ---- */
const CR = 2, CC = [150, 104], CP = 62;
const cang = (t) => (t < 4 ? Math.PI * t : 4 * Math.PI + 2 * Math.PI * (t - 4));
const cu = (t) => (t < 4 ? Math.PI * CR : 2 * Math.PI * CR);
function circFig(t) {
  const a = cang(t), u = cu(t), ar = (u * u) / CR, px = CC[0] + CP * Math.cos(a), py = CC[1] - CP * Math.sin(a);
  let s = `<circle cx="${CC[0]}" cy="${CC[1]}" r="${CP}" fill="none" stroke="#111" stroke-width="1.2"/>` + line(CC[0], CC[1], px, py, { c: '#BDBDBD', dash: '3 3' }) + `<circle cx="${CC[0]}" cy="${CC[1]}" r="2.5" fill="#111"/>` + txt(CC[0] + 8, CC[1] + 16, 'R = 2 m', { a: 'start', size: 11, c: '#777' });
  const tx = -Math.sin(a), ty = -Math.cos(a);
  s += arr(px, py, px + tx * u * 6, py + ty * u * 6, { lab: 'u', w: 2.6 });
  const L = Math.min(ar * 1.1, CP - 6); s += arr(px, py, px + (CC[0] - px) / CP * L, py + (CC[1] - py) / CP * L, { c: '#111', w: 2, lab: '' });
  s += ball(px, py, 8);
  s += bars(278, 176, [['u', u, 'on'], ['a', ar, 'pane']], 80, 130, 26, 16);
  return svg(s, 360, 200);
}
const CI_W = () => ({ dur: 7.6, draw: circFig, read: (t) => [['T', t < 4 ? '2.00 s' : '1.00 s'], ['u', rv(cu(t), 'm/s')], ['a<sub>rad</sub>', rv(cu(t) ** 2 / CR, 'm/s²')]], cap: (t) => (t < 4 ? 'Constant speed, but u keeps turning: a points to the centre.' : 'Twice the speed: four times the acceleration.') });
const CI_P = () => { const W = CI_W(); return { title: 'Circular motion', scene: W, steps: [
  { q: 'Constant speed around a circle. The acceleration points…', o: ['toward the centre', 'along the velocity', 'nowhere: it is zero'], w: 'The speed stays, the direction of u keeps changing. That change points in: $a_{rad} = u^2/R$.', at: 0, to: 2 },
  { q: 'Now it goes twice as fast on the same circle. $a_{rad}$ becomes…', o: ['4× as big', '2× as big', 'the same'], w: '$a_{rad} = u^2/R$: the square of the speed.', at: 3.9, to: 6 },
  { q: 'Same speed on a circle twice as big:', o: ['half as big', '2× as big', '4× as big'], w: '$R$ is underneath: double R, half the acceleration.', at: 6 },
  { q: 'In $u = 2\\pi R/T$, T is…', o: ['the time for one lap', 'the time to stop', 'the tension'], w: 'The period. One lap, distance $2\\pi R$, takes time T.', at: 6 },
] }; };
const CI_T = () => retry(() => {
  const Rr = pick([0.5, 0.8, 1.2, 1.5, 2, 2.5, 3, 4, 5]), T = pick([0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]);
  const u = (2 * Math.PI * Rr) / T, a = (u * u) / Rr;
  if (a < 1 || a > 200) return null;
  const fig = () => svg(`<circle cx="180" cy="100" r="70" fill="none" stroke="#111" stroke-width="1.2"/>` + line(180, 100, 250, 100, { c: '#999', dash: '3 3' }) + txt(215, 94, Rr + ' m', { size: 12, c: '#777' }) + arr(250, 100, 250, 52, { lab: 'u', dx: 10 }) + arr(250, 100, 212, 100, { c: '#111', w: 2 }) + ball(250, 100, 8), 360, 200);
  const steps = [
    { part: 'a', q: `A stone on a ${Rr} m string goes round once every ${T} s. Its speed:`, o: nopts(u, [(Math.PI * Rr) / T, Rr / T, 2 * Math.PI * Rr * T], 'm/s'), w: 'One lap is $2\\pi R$ in time T.', line: `$u = \\dfrac{2\\pi(${Rr})}{${T}} = ${f3(u)}$ m/s` },
    { part: 'b', q: 'Its radial acceleration:', o: nopts(a, [u / Rr, u * u * Rr, (u * u) / (2 * Rr)], 'm/s²'), w: '$a_{rad} = u^2/R$, toward the centre.', line: `$a_{rad} = \\dfrac{${f3(u)}^2}{${Rr}} = ${f3(a)}$ m/s²` },
    { part: 'c', q: 'How many g is that?', o: opts(f3(a / g) + ' g', [f3(a * g) + ' g', f3(a / g / 2) + ' g', f3(Math.sqrt(a / g)) + ' g'], 4), w: 'Divide by 9.8.', line: `$a_{rad} = ${f3(a / g)}\\,g$` },
    { part: 'd', q: 'It now goes round twice as often (T halves). $a_{rad}$:', o: nopts(4 * a, [2 * a, a / 2, a], 'm/s²'), w: 'Half the period, twice the speed, four times $u^2/R$.', line: `<b>$a_{rad} = 4(${f3(a)}) = ${f3(4 * a)}$ m/s²</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Round on a string', again: true, fig, steps };
});

const LAB = { key: 'p150proj', title: 'Projectiles', plates: [
  { id: 'split', title: 'Split x and y', watch: SP_W, predict: SP_P, turn: SP_T },
  { id: 'angle', title: 'Launch at an angle', watch: AN_W, predict: AN_P, turn: AN_T },
  { id: 'circle', title: 'Circular motion', watch: CI_W, predict: CI_P, turn: CI_T },
] };
