/* PHYS-150 · Lecture 4 · Newton's laws. Free-body diagrams, speed + distance → force (logged slip, 23 Nov),
   the Atwood machine (logged slip, 23 Nov). Forces are ink, the one being studied is cobalt. */
const FS = 0.45; // px per newton
/* ---- 01 Free-body diagram: a rope pulling up at 30° ---- */
const FM = 10, FTH = 30;
const Ff = (t) => Math.min(60, 12 * t);
const fsim = sim((s, dt, t) => { const a = (Ff(t) * Math.cos(FTH * DEG)) / FM; const u = s.u + a * dt; return { x: s.x + u * dt, u }; }, { x: 0, u: 0 }, 8);
function fbdFig(t) {
  const F = Ff(t), Nn = FM * g - F * Math.sin(FTH * DEG), a = (F * Math.cos(FTH * DEG)) / FM, st = fsim(t);
  const gy = 132, bx0 = 140, bw = 64, bh = 40, cx = bx0 + bw / 2, cy = gy - bh / 2;
  let s = line(14, gy, 346, gy, { w: 1.4 });
  const off = (st.x * 14) % 24; for (let x = 14 - off + 24; x < 346; x += 24) s += line(x, gy + 1, x - 6, gy + 7, { c: '#C9C9C9', w: 1 });
  s += box(bx0, gy - bh, bw, bh) + txt(bx0 + bw - 4, gy - bh - 6, '10 kg', { a: 'end', size: 11, c: '#777' });
  s += arr(cx, cy, cx, cy + FM * g * FS, { c: '#111', lab: 'mg', dx: 14, dy: -6 });
  s += arr(cx - 14, gy - bh, cx - 14, gy - bh - Nn * FS, { c: '#111', lab: 'N', dx: -12 });
  if (F > 0.5) { const rx = bx0 + bw, ry = cy; s += line(rx, ry, rx + 110 * Math.cos(FTH * DEG), ry - 110 * Math.sin(FTH * DEG), { c: '#BDBDBD', w: 1.2 }) + arr(rx, ry, rx + F * FS * 1.6 * Math.cos(FTH * DEG), ry - F * FS * 1.6 * Math.sin(FTH * DEG), { lab: 'F', w: 2.8 }); }
  s += line(cx - 14, gy - bh - FM * g * FS, cx + 14, gy - bh - FM * g * FS, { c: '#BDBDBD', dash: '3 3' }) + txt(cx + 18, gy - bh - FM * g * FS + 4, 'mg', { a: 'start', size: 10, c: '#999', w: 700 });
  if (a > 0.05) s += arr(cx + 40, gy + 22, cx + 40 + a * 9, gy + 22, { c: '#9A9A9A', w: 1.6, lab: 'a', dy: -1 });
  return svg(s, 360, 196);
}
const FB_W = () => ({ dur: 7, draw: fbdFig, read: (t) => [['F', rv(Ff(t), 'N')], ['N', rv(FM * g - Ff(t) * Math.sin(FTH * DEG), 'N')], ['a', rv((Ff(t) * Math.cos(FTH * DEG)) / FM, 'm/s²')]], cap: (t) => (t < 0.3 ? 'No pull: N = mg = 98.0 N.' : 'The rope lifts a little: N = mg − F sin 30°.') });
const FB_P = () => { const W = FB_W(); return { title: 'Free-body diagram', scene: W, steps: [
  { q: 'The rope pulls harder and harder, 30° above horizontal. N…', o: ['shrinks', 'stays at mg', 'grows'], w: 'Vertical balance: $N + F\\sin30° - mg = 0$, so $N = mg - F\\sin30°$.', at: 0, to: 5 },
  { q: 'Push down at 30° instead of pulling up. Then N is…', o: ['more than mg', 'less than mg', 'exactly mg'], w: 'Now the push presses the box into the floor: $N = mg + F\\sin30°$.', at: 5 },
  { q: 'The horizontal equation is…', o: ['$F\\cos30° = ma$', '$F = ma$', '$F\\sin30° = ma$'], w: 'Only the part of F along the floor speeds the box up.', at: 5 },
  { q: 'A box slides at constant velocity. The net force on it is…', o: ['zero', 'along the motion', 'equal to mg'], w: 'First law: constant velocity means $\\sum\\vec F = 0$.', at: 5 },
] }; };
const FB_T = () => retry(() => {
  const m = pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), u0 = R(3, 12), d = pick([1.5, 2, 2.5, 3, 4, 4.5, 5, 6, 8]);
  const a = (u0 * u0) / (2 * d), f = m * a, mu = f / (m * g), t = u0 / a;
  if (mu > 1.2 || mu < 0.05) return null;
  const fig = (k) => svg(ground(14, 346, 130) + box(60, 98, 46, 32, { lab: m + ' kg' }) + arr(83, 84, 133, 84, { lab: 'u₀', dy: -2 }) + (k >= 3 ? arr(60, 120, 60 - f * 3, 120, { c: '#111', lab: 'f', dy: -2 }) : '') + line(60, 150, 60 + d * 30, 150, { c: '#999', dash: '3 3' }) + txt(60 + d * 15, 166, d + ' m to stop', { size: 12, c: '#777' }) + line(60 + d * 30, 140, 60 + d * 30, 156, { c: '#999' }), 360, 176);
  const steps = [
    { part: 'a', q: `A ${m} kg block slides across a floor at ${u0} m/s and stops in ${d} m. Find the friction force. First…`, o: ['the acceleration, from kinematics', 'the force, from ΣF = ma', 'the time'], w: 'A force always comes from $\\sum F = ma$, so find a first. Two lectures, two steps.' },
    { part: 'b', q: 'No time given or asked, so $u^2 = u_0^2 + 2a\\Delta x$ gives $a$ =', o: nopts(-a, [a, -u0 / (2 * d), -(u0 * u0) / d], 'm/s²'), w: 'With u = 0 at the stop. Negative: against the motion.', line: `$0 = ${u0}^2 + 2a(${d}) \\Rightarrow a = ${f3(-a).replace('−', '-')}$ m/s²` },
    { part: 'c', q: 'Friction is the only horizontal force. Its size:', o: nopts(f, [m * g, a, f * g], 'N'), w: '$f = m|a|$, pointing against the motion. $\\sum F = ma$ is not on the sheet.', line: `$f = (${m})(${f3(a)}) = ${f3(f)}$ N` },
    { part: 'd', q: 'The coefficient of kinetic friction:', o: opts(f3(mu), [f3(a), f3(f), f3(mu * g)], 3), w: '$f_k = \\mu_kN$ with $N = mg$. The mass cancels: $\\mu_k = a/g$.', line: `$\\mu_k = \\dfrac{${f3(f)}}{(${m})(9.8)} = ${f3(mu)}$` },
    { part: 'e', q: 'How long does it take to stop?', o: nopts(t, [d / u0, u0 * a, (2 * u0) / a], 's'), w: '$u = u_0 + at$ with $u = 0$.', line: `<b>$t = ${u0}/${f3(a)} = ${f3(t)}$ s</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Speed and distance to force', again: true, fig, steps };
});

/* ---- 02 Atwood machine: 3 kg and 1 kg ---- */
const M1 = 3, M2 = 1, AA = ((M1 - M2) * g) / (M1 + M2), AT = M2 * (g + AA), ADUR = 1.5;
function atwFig(t) {
  const s_ = 0.5 * AA * t * t, px = 8, P = [180, 34], r = 22, xl = P[0] - r, xr = P[0] + r;
  const yl = 92 + s_ * px, yr = 128 - s_ * px; // heavy on the left goes down
  let s = line(120, 12, 240, 12, { w: 2 }) + line(P[0], 12, P[0], P[1], { w: 1.4 }) + `<circle cx="${P[0]}" cy="${P[1]}" r="${r}" fill="url(#gbead)" stroke="#1F4FE0" stroke-opacity=".5" filter="url(#gsh)"/><circle cx="${P[0]}" cy="${P[1]}" r="3" fill="#111"/>`;
  for (let k = 0; k < 4; k++) { const a = t * AA * 1.4 + (k * Math.PI) / 2; s += line(P[0], P[1], P[0] + 15 * Math.cos(a), P[1] + 15 * Math.sin(a), { c: '#1F4FE0', op: 0.3 }); }
  s += line(xl, P[1], xl, yl - 18, { w: 1.4 }) + line(xr, P[1], xr, yr - 14, { w: 1.4 });
  s += box(xl - 22, yl - 18, 44, 36, { lab: '3 kg' }) + box(xr - 16, yr - 14, 32, 28, { lab: '1 kg' });
  s += arr(xl - 30, yl - 10, xl - 30, yl - 10 - AT * 1.6, { lab: 'T', dx: -10 }) + arr(xl, yl + 18, xl, yl + 18 + M1 * g * 1.6, { c: '#111', lab: 'm₁g', dx: 18, dy: -4 });
  s += arr(xr + 24, yr - 8, xr + 24, yr - 8 - AT * 1.6, { lab: 'T', dx: 10 }) + arr(xr, yr + 14, xr, yr + 14 + M2 * g * 1.6, { c: '#111', lab: 'm₂g', dx: 18, dy: -4 });
  if (t > 0.05) s += arr(xl - 54, 110, xl - 54, 110 + 30, { c: '#9A9A9A', w: 1.6, lab: 'a', dx: -8 }) + arr(xr + 54, 120, xr + 54, 90, { c: '#9A9A9A', w: 1.6, lab: 'a', dx: 8 });
  return svg(s, 360, 226);
}
const AW_W = () => ({ dur: ADUR, speed: 0.4, draw: atwFig, read: (t) => [['a', rv(AA, 'm/s²')], ['T', rv(AT, 'N')], ['u', rv(AA * t, 'm/s')]], cap: () => 'One string: one T, one |a|. T sits between the weights.' });
const AW_P = () => { const W = AW_W(); return { title: 'Atwood machine', scene: W, steps: [
  { q: '3 kg and 1 kg over a pulley, released from rest. The 3 kg block…', o: ['goes down, the 1 kg goes up', 'stays put', 'falls freely at g'], w: 'The bigger weight wins, but it has to drag the 1 kg block along, so $a \\lt g$.', at: 0, to: ADUR },
  { q: 'The tension in the string is…', o: ['between the weights: 14.7 N', '29.4 N, the heavy weight', '9.8 N, the light weight', '39.2 N, the sum'], w: 'T must be more than 9.8 N (the 1 kg block speeds up upward) and less than 29.4 N (the 3 kg block speeds up downward).', at: ADUR },
  { q: 'Take + the way each block moves. The 1 kg block’s equation:', o: ['$T - m_2g = m_2a$', '$m_2g - T = m_2a$', '$T = m_2g$'], w: 'It moves up, so up is +: T is +, its weight is −.', at: ADUR },
  { q: 'And the 3 kg block’s:', o: ['$m_1g - T = m_1a$', '$T - m_1g = m_1a$', '$m_1g = m_1a$'], w: 'It moves down, so down is +. Add the two equations: T cancels.', at: ADUR },
  { q: 'Equal masses, given a nudge. They…', o: ['keep moving at the same speed', 'stop', 'speed up'], w: '$a = (m_1 - m_2)g/(m_1 + m_2) = 0$: constant velocity, the first law.', at: ADUR },
] }; };
const AW_T = () => retry(() => {
  const m2 = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), m1 = m2 + pick([0.5, 1, 1.5, 2, 3, 4]);
  const a = ((m1 - m2) * g) / (m1 + m2), T = m2 * (g + a);
  const fig = (k) => { let s = `<circle cx="180" cy="34" r="22" fill="url(#gbead)" stroke="#1F4FE0" stroke-opacity=".5" filter="url(#gsh)"/>` + line(120, 12, 240, 12, { w: 2 }) + line(180, 12, 180, 34, { w: 1.4 }) + line(158, 34, 158, 110) + line(202, 34, 202, 80) + box(136, 110, 44, 36, { lab: m1 + ' kg' }) + box(186, 80, 32, 28, { lab: m2 + ' kg' });
    if (k >= 2) s += arr(202, 80, 202, 50, { lab: 'T', dx: 12, w: 2 }) + arr(202, 108, 202, 108 + m2 * g * 2.4, { c: '#111', lab: 'm₂g', dx: 20, w: 2 });
    if (k >= 3) s += arr(158, 110, 158, 70, { lab: 'T', dx: -12, w: 2 }) + arr(158, 146, 158, 146 + Math.min(50, m1 * g * 2.4), { c: '#111', lab: 'm₁g', dx: -22, w: 2 });
    return svg(s, 360, 210); };
  const steps = [
    { part: 'a', q: `An Atwood machine holds ${m1} kg and ${m2} kg. Which way is + for each block?`, o: [`down for the ${m1} kg, up for the ${m2} kg`, 'up for both', 'down for both'], w: 'Take + the way each block will move. Then one |a| works for both.' },
    { part: 'b', q: `The ${m2} kg block (up is +):`, o: [`$T - ${f3(m2 * g)} = ${m2}a$`, `$${f3(m2 * g)} - T = ${m2}a$`, `$T = ${f3(m2 * g)}$`], w: 'Two forces on it: T up, weight down.', line: `$T - (${m2})(9.8) = ${m2}a$` },
    { part: 'c', q: `The ${m1} kg block (down is +):`, o: [`$${f3(m1 * g)} - T = ${m1}a$`, `$T - ${f3(m1 * g)} = ${m1}a$`, `$${f3(m1 * g)} = ${m1}a$`], w: 'Same string, same T.', line: `$(${m1})(9.8) - T = ${m1}a$` },
    { part: 'd', q: 'Add them: T cancels. The acceleration is…', o: nopts(a, [g, ((m1 - m2) * g) / m1, (m1 * g) / (m1 + m2)], 'm/s²'), w: '$(m_1 - m_2)g = (m_1 + m_2)a$.', line: `$a = \\dfrac{(${m1} - ${m2})(9.8)}{${m1 + m2}} = ${f3(a)}$ m/s²` },
    { part: 'e', q: 'Back into the light block’s equation, T =', o: nopts(T, [m2 * g, m1 * g, (m1 + m2) * g, m2 * (g - a)], 'N'), w: '$T = m_2(g + a)$.', line: `$T = ${m2}(9.8 + ${f3(a)}) = ${f3(T)}$ N` },
    { part: 'f', q: 'Check: T against the two weights.', o: [`between them: $${f3(m2 * g)} \\lt T \\lt ${f3(m1 * g)}$ N`, 'equal to the heavy weight', 'more than both'], w: `And $${f3(m1 * g)} - ${f3(T)} = ${f3(m1 * a)} = (${m1})(${f3(a)})$ ✓`, line: `<b>$a = ${f3(a)}$ m/s², $T = ${f3(T)}$ N, between the weights ✓</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Atwood, new masses', again: true, fig, steps };
});

const LAB = { key: 'p150newton', title: "Newton's laws", plates: [
  { id: 'fbd', title: 'Free-body diagram', watch: FB_W, predict: FB_P, turn: FB_T },
  { id: 'atwood', title: 'Atwood machine', watch: AW_W, predict: AW_P, turn: AW_T },
] };

/* ---- 13 Dec 2026, lecture-by-lecture research: build the free-body diagram before it plays, gaps named, and an
   exam problem (mock midterm Q4, the ring held by three chains). ---- */
LAB.gaps = pgaps(['fbd', 'nomotion', 'nmg', 'kinforce', 'atwood', 'axis', 'not']);
LAB.sheet = psheet(['fbd', 'eq', 'comp', 'nl', 'k3', 'fk']);
dress(LAB, { fbd: ['nmg', 'kinforce'], atwood: ['atwood', 'atwood'] }, {
  fbd: () => ({ nofig: true, q: 'A rope pulls the 10 kg box at 30° above the horizontal across a smooth floor. Build its free-body diagram first.', fbd: { ...FBX.flat('10 kg', 30), forces: [F_W(), { id: 'n', name: 'Normal force', lab: 'N', dir: 90, gap: 'nmg' }, { id: 't', name: 'Rope tension', lab: 'F', dir: 30, gap: 'fbd', why: 'It pulls along the rope, 30° above the horizontal.', tol: 12 }], decoys: [D_MOTION, { id: 'f', name: 'Friction', gap: 'fbd', note: 'The floor is smooth: no friction.' }] }, w: 'Weight, N and the rope: nothing else touches it.' }),
  atwood: () => ({ nofig: true, q: 'Atwood machine, 3 kg and 1 kg. Build the free-body diagram of the 3 kg block first.', fbd: { ...FBX.hang('3 kg'), forces: [F_W(), { id: 't', name: 'Tension', lab: 'T', dir: 90, gap: 'atwood' }], decoys: [D_MOTION, { id: 'w2', name: 'Weight of the 1 kg block', gap: 'atwood', note: 'The other block pulls on the string, not on this block: its effect arrives as T.' }] }, w: 'Weight down, T up. The same T pulls the 1 kg block up.' }),
});
function chains(fresh) {
  const m = fresh ? pick([60, 75, 80, 120]) : 90, th = fresh ? pick([35, 40, 55, 60]) : 50, W = m * g, s = Math.sin(th * DEG), c = Math.cos(th * DEG), T3 = W / s, T2 = T3 * c;
  const fig = () => xsvg(FBX.ring(th).bg + txt(186, 140, 'chain 1', { a: 'start', size: 11, c: '#777' }) + txt(96, 98, 'chain 2', { size: 11, c: '#777' }) + txt(186 + 45 / Math.tan(th * DEG) + 8, 60, 'chain 3', { a: 'start', size: 11, c: '#777' }) + txt(222, 100, th + '°', { size: 11, c: '#1F4FE0' }) + txt(180, 214, m + ' kg', { size: 11, c: '#777' }), 220);
  return { marks: 12, text: `A ${m}.0 kg sign hangs from a vertical chain (chain 1) tied to a light ring O. Chain 2 runs horizontally from O to a wall. Chain 3 runs from O up to the ceiling at ${th}.0° above the horizontal. The ring and chains are massless.`,
    parts: [['a', 3, 'Draw the free-body diagram of the ring O.'], ['b', 7, 'Find the tension in each of the three chains.'], ['c', 2, 'At what angle would chain 3 need to be for its tension to be twice the weight of the sign?']],
    fig, states: {}, trap: 'Ask which body the diagram is for: the ring, not the sign. The sign\'s weight reaches the ring as $T_1$; the ring itself has no weight.',
    steps: [
      { part: 'a', use: 'fbd', q: 'The free-body diagram of the ring O:', fbd: { ...FBX.ring(th, false), forces: [{ id: 't1', name: 'Chain 1 tension', lab: 'T₁', dir: 270, gap: 'fbd' }, { id: 't2', name: 'Chain 2 tension', lab: 'T₂', dir: 180, gap: 'fbd' }, { id: 't3', name: 'Chain 3 tension', lab: 'T₃', dir: th, gap: 'axis', tol: 10 }], decoys: [{ id: 'wr', name: 'Weight of the ring', gap: 'fbd', note: 'The ring is light: it has no weight of its own. The sign pulls down through chain 1.' }, D_MOTION] }, w: 'Three tensions, each pulling away along its chain.', line: 'Ring O: $T_1$ down, $T_2$ to the wall, $T_3$ up the chain at ' + th + '°.', gap: 'fbd' },
      { part: 'b', use: 'eq', q: '$T_1$ (the sign hangs in equilibrium) =', num: { v: W, u: 'N', miss: [[m, 'fbd', 'That is the mass. Weight is mg.']] }, w: 'The sign alone: $T_1 = mg$.', line: `$T_1 = mg = (${m})(9.8) = ${f3(W)}$ N`, gap: 'fbd' },
      { part: 'b', use: 'comp', why: true, q: 'Vertical balance at O gives $T_3$ =', num: { v: T3, u: 'N', miss: [[W / c, 'axis', 'The vertical part of $T_3$ is $T_3\\sin' + th + '°$.'], [W * s, 'axis', 'Divide by sin, do not multiply.'], [W, 'fbd', 'Only the vertical part of $T_3$ holds the sign.']] }, w: `$T_3\\sin${th}° = T_1$.`, line: `$\\sum F_y = 0:\\ T_3\\sin${th}° = ${f3(W)} \\Rightarrow T_3 = ${f3(T3)}$ N`, gap: 'axis' },
      { part: 'b', use: 'comp', q: 'Horizontal balance gives $T_2$ =', num: { v: T2, u: 'N', miss: [[T3 * s, 'axis', 'The horizontal part is $T_3\\cos' + th + '°$.'], [W, 'fbd', 'Chain 2 balances the sideways pull of chain 3, not the weight.']] }, w: `$T_2 = T_3\\cos${th}°$.`, line: `$\\sum F_x = 0:\\ T_2 = T_3\\cos${th}° = ${f3(T2)}$ N`, gap: 'axis' },
      { part: 'c', use: 'eq', q: 'For $T_3 = 2mg$, the angle is (degrees)', num: { v: 30, u: '°', miss: [[60, 'axis', 'From $T_3\\sin\\theta = mg$: sin θ = ½, so 30°.'], [Math.atan(2) / DEG, 'axis', 'It is sin θ = ½, not tan.']] }, w: '$2mg\\sin\\theta = mg$, so $\\sin\\theta = \\tfrac12$.', line: '$\\sin\\theta = \\tfrac12 \\Rightarrow \\theta = 30.0°$', gap: 'axis' },
    ] };
}
LAB.exams = [{ id: 'chains', src: 'MM Q4', title: 'A sign held by three chains', make: chains }];
