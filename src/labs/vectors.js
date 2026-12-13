/* PHYS-150 · Lecture 1 · Vectors. Components by quadrant, adding by components, dot against cross
   (logged slip, 23 Nov: the cross product given as the dot product). */
const sub = (a, b) => `${a}<tspan font-size="70%" dy="3">${b}</tspan>`;
const O = [180, 112];
/* an angle arc from a0 to a1 (degrees, maths sense) at the origin */
const arc = (cx, cy, r, a0, a1, c = '#777') => { if (Math.abs(a1 - a0) < 1) return ''; const p = (a) => [cx + r * Math.cos(a * DEG), cy - r * Math.sin(a * DEG)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${N1(x0)} ${N1(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${N1(x1)} ${N1(y1)}" fill="none" stroke="${c}" stroke-width="1.2"/>`; };
const axes = (x0 = 40, x1 = 320, y0 = 18, y1 = 206) => line(x0, O[1], x1, O[1], { c: '#BDBDBD' }) + line(O[0], y0, O[0], y1, { c: '#BDBDBD' }) + txt(x1 - 2, O[1] - 7, '+x', { a: 'end', size: 11, c: '#777' }) + txt(O[0] - 8, y0 + 8, '+y', { a: 'end', size: 11, c: '#777' });
/* a vector from the origin with its two components drawn on the axes; grow 0..1 brings the components in */
function compFig(A, ang, grow = 1, sc = 16, name = 'A') {
  const tx = O[0] + A * sc * Math.cos(ang * DEG), ty = O[1] - A * sc * Math.sin(ang * DEG), k = ease(grow);
  let s = axes();
  if (k > 0) s += line(tx, ty, tx, O[1], { c: '#9A9A9A', dash: '3 3', op: k }) + line(tx, ty, O[0], ty, { c: '#9A9A9A', dash: '3 3', op: k })
    + arr(O[0], O[1], lerp(O[0], tx, k), O[1], { c: '#111', w: 2, lab: k > 0.9 ? sub(name, 'x') : '', dy: tx > O[0] ? 14 : 14 })
    + arr(O[0], O[1], O[0], lerp(O[1], ty, k), { c: '#111', w: 2, lab: k > 0.9 ? sub(name, 'y') : '', dx: tx > O[0] ? -18 : 18 });
  const a = ((ang % 360) + 360) % 360;
  s += arc(O[0], O[1], 24, 0, a) + arr(O[0], O[1], tx, ty, { lab: name, w: 2.8 }) + ball(O[0], O[1], 4);
  return s;
}
const quad = (a) => { a = ((a % 360) + 360) % 360; if (a < 0.5 || Math.abs(a - 180) < 0.5 || a > 359.5) return 'On the x axis: no y component.'; if (Math.abs(a - 90) < 0.5 || Math.abs(a - 270) < 0.5) return 'On the y axis: no x component.'; return a < 90 ? 'Quadrant I: both components positive.' : a < 180 ? 'Quadrant II: x negative, y positive.' : a < 270 ? 'Quadrant III: both negative.' : 'Quadrant IV: x positive, y negative.'; };

/* ---- 01 Components ---- */
const COMP_W = () => ({ dur: 12, draw: (t) => svg(compFig(5, (t / 12) * 360)), read: (t) => { const a = (t / 12) * 360; return [['θ', fx(a, 0) + '°'], ['Aₓ', rv(5 * Math.cos(a * DEG), 'm')], ['A<sub>y</sub>', rv(5 * Math.sin(a * DEG), 'm')]]; }, cap: (t) => quad((t / 12) * 360) });
const compScene = (A, ang) => ({ dur: 1.4, draw: (t) => svg(compFig(A, ang, t / 1.4)) });
const COMP_P = () => ({ title: 'Components', steps: [
  { q: 'This vector is 140° from +x. Its components are…', o: ['$A_x \\lt 0$, $A_y > 0$', '$A_x > 0$, $A_y > 0$', '$A_x \\lt 0$, $A_y \\lt 0$', '$A_x > 0$, $A_y \\lt 0$'], w: 'Quadrant II: it points left (x negative) and up (y positive).', scene: compScene(5, 140), at: 0, to: 1.4 },
  { q: 'A vector points 25° to the left of the +y axis. Its angle from +x is…', o: ['115°', '65°', '25°', '−25°'], w: 'Start at +x, turn 90° to +y, then 25° more: 115°. Then $A_x = A\\cos115°$ comes out negative by itself.', scene: compScene(5, 115), at: 0, to: 1.4 },
  { q: '$\\vec A = (-3, -4)$ m. The calculator gives $\\arctan\\frac{-4}{-3} = 53.1°$. The real direction is…', o: ['233.1°, add 180°', '53.1°', '−53.1°', '126.9°'], w: 'Both components negative: quadrant III. The calculator cannot tell (−3, −4) from (3, 4), so add 180°.', scene: compScene(5, 233.13), at: 0, to: 1.4 },
  { q: 'A vector of 5.00 m at 233.1°. Its magnitude from the components is…', o: ['$\\sqrt{(-3)^2 + (-4)^2} = 5$ m', '$-3 - 4 = -7$ m', '$3 + 4 = 7$ m'], w: 'Square, add, root. The signs disappear when squared. Not on the sheet: know it.' },
] });
/* exam-style directions: [words, angle from +x] */
const DIRS = [(a) => [`${a}° above the +x axis`, a], (a) => [`${a}° to the left of the +y axis`, 90 + a], (a) => [`${a}° below the −x axis`, 180 + a], (a) => [`${a}° below the +x axis`, -a], (a) => [`${a}° above the −x axis`, 180 - a]];
const COMP_T = () => retry(() => {
  const A = R(30, 90) / 10, B = R(30, 90) / 10;
  const [da, aa] = pick(DIRS)(pick([20, 25, 30, 35, 40, 50, 55, 60, 65])), [db, bb] = pick(DIRS)(pick([15, 20, 30, 35, 40, 45, 50, 60, 70]));
  const ga = Number(da.split('°')[0]), gb = Number(db.split('°')[0]);
  const Ax = A * Math.cos(aa * DEG), Ay = A * Math.sin(aa * DEG), Bx = B * Math.cos(bb * DEG), By = B * Math.sin(bb * DEG);
  const Rx = Ax + Bx, Ry = Ay + By, Rm = Math.hypot(Rx, Ry);
  if (Rm < 1 || Math.abs(Rx) < 0.3 || Math.abs(Ry) < 0.3) return null;
  const dir = ((Math.atan2(Ry, Rx) / DEG) + 360) % 360, raw = Math.atan(Ry / Rx) / DEG;
  const st = [];
  const comp = (nm, M, ang, gv, xy) => { const v = xy === 'x' ? M * Math.cos(ang * DEG) : M * Math.sin(ang * DEG); const o = nopts(v, [xy === 'x' ? M * Math.sin(ang * DEG) : M * Math.cos(ang * DEG), -v, xy === 'x' ? M * Math.cos(gv * DEG) : M * Math.sin(gv * DEG), xy === 'x' ? M * Math.sin(gv * DEG) : M * Math.cos(gv * DEG)], 'm'); return o && { q: `$${nm}_${xy}$ =`, o, w: `Angle from +x first: ${f3(ang < 0 ? ang + 360 : ang)}°. Then $${nm}_${xy} = ${nm}\\${xy === 'x' ? 'cos' : 'sin'}\\theta$ carries its own sign.`, line: `$${nm}_${xy} = ${f3(M)}\\${xy === 'x' ? 'cos' : 'sin'}(${f3(ang < 0 ? ang + 360 : ang)}°) = ${f3(v).replace('−', '-')}$ m` }; };
  for (const s of [comp('A', A, aa, ga, 'x'), comp('A', A, aa, ga, 'y'), comp('B', B, bb, gb, 'x'), comp('B', B, bb, gb, 'y')]) { if (!s) return null; st.push(s); }
  const o5 = nopts(Rx, [Ax - Bx, Math.abs(Ax) + Math.abs(Bx), Bx - Ax], 'm'), o6 = nopts(Ry, [Ay - By, Math.abs(Ay) + Math.abs(By), By - Ay], 'm');
  const o7 = nopts(Rm, [A + B, Math.abs(Rx) + Math.abs(Ry), Math.abs(A - B)], 'm');
  const o8 = opts(f3(dir) + '°', [f3(raw) + '°', f3((raw + 360) % 360) + '°', f3((dir + 180) % 360) + '°', f3(90 - raw) + '°'], 4);
  if (!o5 || !o6 || !o7 || !o8) return null;
  st.push({ q: '$R_x = A_x + B_x$ =', o: o5, w: 'Add matching components, signs and all.', line: `$R_x = ${f3(Rx).replace('−', '-')}$ m` });
  st.push({ q: '$R_y = A_y + B_y$ =', o: o6, w: 'Same for y.', line: `$R_y = ${f3(Ry).replace('−', '-')}$ m` });
  st.push({ q: 'The magnitude $R$ =', o: o7, w: '$R = \\sqrt{R_x^2 + R_y^2}$. Never $A + B$ unless they point the same way.', line: `$R = \\sqrt{R_x^2 + R_y^2} = ${f3(Rm)}$ m` });
  st.push({ q: 'Its direction, counter-clockwise from +x:', o: o8, w: `$R_x ${Rx > 0 ? '>' : '\\lt'} 0$, $R_y ${Ry > 0 ? '>' : '\\lt'} 0$: quadrant ${dir < 90 ? 'I' : dir < 180 ? 'II' : dir < 270 ? 'III' : 'IV'}. ${Rx < 0 ? 'The calculator\'s arctan is off by 180°.' : ''}`, line: `<b>$R = ${f3(Rm)}$ m at ${f3(dir)}° from +x</b>` });
  const sc = 78 / Math.max(A, B, Rm);
  const fig = (k) => { const P = (M, a) => [O[0] + M * sc * Math.cos(a * DEG), O[1] - M * sc * Math.sin(a * DEG)]; const [ax, ay] = P(A, aa), [bx, by] = P(B, bb);
    let s = axes() + arr(O[0], O[1], ax, ay, { c: '#111', lab: 'A', w: 2.2 }) + arr(O[0], O[1], bx, by, { c: '#111', lab: 'B', w: 2.2 });
    if (k >= 4) s += arr(ax, ay, ax + (bx - O[0]), ay + (by - O[1]), { c: '#9A9A9A', w: 1.4, dash: true });
    if (k >= 6) s += arr(O[0], O[1], O[0] + Rx * sc, O[1] - Ry * sc, { lab: 'R', w: 3 });
    return svg(s + ball(O[0], O[1], 4)); };
  return { title: 'Add by components', again: true, fig, steps: [{ q: `$A = ${f3(A)}$ m, ${da}. $B = ${f3(B)}$ m, ${db}. First: the angle of $\\vec A$ from +x is…`, o: opts(f3(((aa % 360) + 360) % 360) + '°', [f3(ga) + '°', f3((180 - aa + 360) % 360) + '°', f3((90 - aa + 360) % 360) + '°', f3((aa + 180 + 360) % 360) + '°'], 4), w: 'Measure every angle from +x, counter-clockwise. Then sin and cos give the signs for you.' }, ...st] };
});

/* ---- 02 Dot or cross ---- */
const AANG = 15, AM = 4, BM = 3, SC = 22;
function dotFig(phi) {
  const a = AANG * DEG, b = (AANG + phi) * DEG;
  const ax = O[0] + AM * SC * Math.cos(a), ay = O[1] - AM * SC * Math.sin(a), bx = O[0] + BM * SC * Math.cos(b), by = O[1] - BM * SC * Math.sin(b);
  const pr = BM * Math.cos(phi * DEG), fx_ = O[0] + pr * SC * Math.cos(a), fy = O[1] - pr * SC * Math.sin(a);
  let s = `<path d="M${N1(O[0])} ${N1(O[1])}L${N1(ax)} ${N1(ay)}L${N1(ax + bx - O[0])} ${N1(ay + by - O[1])}L${N1(bx)} ${N1(by)}Z" fill="#1F4FE0" fill-opacity=".1" stroke="#1F4FE0" stroke-opacity=".3" filter="url(#gsoft)"/>`;
  s += line(O[0] - 110 * Math.cos(a), O[1] + 110 * Math.sin(a), O[0] + 140 * Math.cos(a), O[1] - 140 * Math.sin(a), { c: '#DADADA' });
  s += line(bx, by, fx_, fy, { c: '#9A9A9A', dash: '3 3' });
  s += line(O[0], O[1], fx_, fy, { c: '#1F4FE0', w: 6, op: 0.35 });
  s += arc(O[0], O[1], 20, AANG, AANG + (((phi % 360) + 360) % 360));
  s += arr(O[0], O[1], ax, ay, { c: '#111', lab: 'A', w: 2.4 }) + arr(O[0], O[1], bx, by, { lab: 'B', w: 2.6 }) + ball(O[0], O[1], 4);
  s += txt(18, 196, 'shaded area = |A × B|', { a: 'start', size: 11, c: '#777', w: 700 }) + txt(18, 212, 'thick part of A’s line × A = A · B', { a: 'start', size: 11, c: '#777', w: 700 });
  return svg(s, 360, 220);
}
const dcap = (p) => { p = ((p % 360) + 360) % 360; if (p < 3 || p > 357) return 'Same direction: A · B = AB, A × B = 0.'; if (Math.abs(p - 90) < 4 || Math.abs(p - 270) < 4) return 'Perpendicular: A · B = 0, |A × B| = AB, the largest.'; if (Math.abs(p - 180) < 3) return 'Opposite: A · B = −AB, A × B = 0.'; return p < 90 || p > 270 ? 'φ under 90°: A · B positive.' : 'φ over 90°: A · B negative.'; };
const DOT_W = () => ({ dur: 14, draw: (t) => dotFig((t / 14) * 360), read: (t) => { const p = (t / 14) * 360; return [['φ', fx(p, 0) + '°'], ['A · B', rv(AM * BM * Math.cos(p * DEG), 'm²')], ['A × B', rv(AM * BM * Math.sin(p * DEG), 'm² k̂')]]; }, cap: (t) => dcap((t / 14) * 360) });
const dotScene = (p0, p1) => ({ dur: 1.6, draw: (t) => dotFig(lerp(p0, p1, ease(t / 1.6))) });
const DOT_P = () => ({ title: 'Dot or cross', steps: [
  { q: 'Turn $\\vec B$ until it is perpendicular to $\\vec A$. Then $\\vec A\\cdot\\vec B$ is…', o: ['$0$', '$AB$', '$-AB$'], w: '$\\cos 90° = 0$: the shadow of $\\vec B$ on $\\vec A$ shrinks to nothing.', scene: dotScene(40, 90), at: 0, to: 1.6 },
  { q: 'Keep turning until $\\vec B$ points opposite to $\\vec A$. Then $|\\vec A\\times\\vec B|$ is…', o: ['$0$', '$AB$', '$2AB$'], w: '$\\sin 180° = 0$: the parallelogram is squashed flat, no area.', scene: dotScene(90, 180), at: 0, to: 1.6 },
  { q: 'Which one is a plain number, with no direction?', o: ['$\\vec A\\cdot\\vec B$', '$\\vec A\\times\\vec B$'], w: 'Dot: a number. Cross: a vector, perpendicular to both (along $\\hat k$ for vectors in the xy-plane).', scene: dotScene(180, 180), at: 0 },
  { q: '$\\hat\\imath\\times\\hat\\jmath$ =', o: ['$\\hat k$', '$-\\hat k$', '$0$', '$1$'], w: 'Right-hand rule, x then y gives +z. And $\\hat\\jmath\\times\\hat\\imath = -\\hat k$.' },
  { q: '$\\vec B\\times\\vec A$ =', o: ['$-\\vec A\\times\\vec B$', '$\\vec A\\times\\vec B$', '$0$'], w: 'Swapping the order flips the cross product. The dot product does not care about order.' },
  { q: 'For $\\vec A = (A_x, A_y)$ and $\\vec B = (B_x, B_y)$, the dot product is…', o: ['$A_xB_x + A_yB_y$', '$A_xB_y - A_yB_x$', '$A_xB_x - A_yB_y$'], w: 'Dot: same letters, plus, a number. Cross: crossed letters, minus, along $\\hat k$. Your 23 Nov slip.' },
] });
const DOT_T = () => retry(() => {
  const nz = () => pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const ax = nz(), ay = nz(), bx = nz(), by = nz();
  const dot = ax * bx + ay * by, cz = ax * by - ay * bx;
  if (!dot || !cz || Math.abs(dot) === Math.abs(cz)) return null;
  const A = Math.hypot(ax, ay), B = Math.hypot(bx, by), AB = A * B, phi = Math.acos(dot / AB) / DEG;
  const n = (v) => (v < 0 ? `(${v})` : `${v}`), V = (x, y) => `${x}\\hat\\imath ${y < 0 ? '-' : '+'} ${Math.abs(y)}\\hat\\jmath`;
  const sc = 80 / Math.max(A, B);
  const fig = () => svg(axes() + arr(O[0], O[1], O[0] + ax * sc, O[1] - ay * sc, { c: '#111', lab: 'A', w: 2.4 }) + arr(O[0], O[1], O[0] + bx * sc, O[1] - by * sc, { lab: 'B', w: 2.6 }) + ball(O[0], O[1], 4));
  const o4 = opts(f3(phi) + '°', [f3(180 - phi) + '°', f3(90 - phi) + '°', f3(Math.asin(Math.min(1, Math.abs(cz) / AB)) / DEG) + '°'], 4);
  const o5 = opts(f3(Math.abs(cz) / AB), [f3(dot / AB), f3(Math.abs(dot) / AB), f3(1 - Math.abs(dot) / AB)], 3);
  if (!o4 || !o5) return null;
  return { title: 'Both products', again: true, fig, steps: [
    { part: 'a', q: `$\\vec A = (${V(ax, ay)})$ m, $\\vec B = (${V(bx, by)})$ m. $\\vec A\\cdot\\vec B$ =`, o: [`$${dot}$ m²`, `$${cz}$ m²`, `$${ax * bx - ay * by}$ m²`, `$${ax * by + ay * bx}$ m²`].filter((v, i, a) => a.indexOf(v) === i), w: 'Same letters, plus: $A_xB_x + A_yB_y$. A number.', line: `$\\vec A\\cdot\\vec B = ${n(ax)}${n(bx)} + ${n(ay)}${n(by)} = ${dot}$ m²` },
    { part: 'b', q: '$\\vec A\\times\\vec B$ =', o: [`$${cz}\\,\\hat k$ m²`, `$${dot}\\,\\hat k$ m²`, `$${-cz}\\,\\hat k$ m²`, `$${cz}$ m², a number`], w: 'Crossed letters, minus: $A_xB_y - A_yB_x$, along $\\hat k$.', line: `$\\vec A\\times\\vec B = (${n(ax)}${n(by)} - ${n(ay)}${n(bx)})\\hat k = ${cz}\\,\\hat k$ m²` },
    { part: 'c', q: '$AB$ (the product of the magnitudes) =', o: nopts(AB, [A + B, Math.hypot(ax + bx, ay + by), Math.abs(dot) + Math.abs(cz)], 'm²'), w: `$A = \\sqrt{${ax * ax + ay * ay}}$, $B = \\sqrt{${bx * bx + by * by}}$.`, line: `$AB = \\sqrt{${ax * ax + ay * ay}}\\sqrt{${bx * bx + by * by}} = ${f3(AB)}$ m²` },
    { part: 'd', q: 'The angle from $\\cos\\varphi = \\dfrac{\\vec A\\cdot\\vec B}{AB}$:', o: o4, w: `$\\cos\\varphi = ${dot}/${f3(AB)} = ${f3(dot / AB).replace('−', '-')}$.${dot < 0 ? ' Negative: the angle is over 90°.' : ''}`, line: `$\\varphi = ${f3(phi)}°$` },
    { part: 'e', q: 'Check with the cross product: $\\sin\\varphi = \\dfrac{|\\vec A\\times\\vec B|}{AB}$ =', o: o5, w: `$${Math.abs(cz)}/${f3(AB)}$, and $\\sin^2\\varphi + \\cos^2\\varphi = 1$ checks out. (Arcsin alone can't tell ${f3(phi)}° from ${f3(180 - phi)}°; cos can.)`, line: `<b>$\\sin\\varphi = ${f3(Math.abs(cz) / AB)}$, $\\cos^2 + \\sin^2 = 1$ ✓</b>` },
  ] };
});

const LAB = { key: 'p150vec', title: 'Vectors', plates: [
  { id: 'comp', title: 'Components', watch: COMP_W, predict: COMP_P, turn: COMP_T },
  { id: 'dot', title: 'Dot or cross', watch: DOT_W, predict: DOT_P, turn: DOT_T },
] };

/* ---- 13 Dec 2026, lecture-by-lecture research: place the vector before the numbers, gaps named, and an exam
   problem (mock midterm Q1, three forces on a ring). ---- */
LAB.gaps = pgaps(['axis', 'dotcross']);
LAB.sheet = psheet(['comp', 'mag', 'dir', 'dot', 'eq']);
dress(LAB, { comp: ['axis', 'axis'], dot: ['dotcross', 'dotcross'] }, {
  comp: () => ({ nofig: true, q: 'Place $\\vec A$ = 150 N at 35° to the left of the +y axis, before any numbers.', vec: { mag: 150, dir: 125, max: 200, step: 50, lab: 'A', u: 'N', gap: { dir: 'axis' } }, w: 'From +x that is 90° + 35° = 125°: $A_x$ negative, $A_y$ positive.' }),
});
function forces3(fresh) {
  const F1 = fresh ? pick([150, 180, 200]) : 180, a1 = fresh ? pick([30, 35, 40]) : 35, F2 = fresh ? pick([220, 260, 300]) : 260, a2 = fresh ? pick([20, 25, 30]) : 25, F3 = fresh ? pick([100, 120, 150]) : 120;
  const t2 = 90 + a2, c = (F, t) => [F * Math.cos(t * DEG), F * Math.sin(t * DEG)], [x1, y1] = c(F1, a1), [x2, y2] = c(F2, t2), Rx = x1 + x2, Ry = y1 + y2 - F3, R = Math.hypot(Rx, Ry);
  let th = Math.atan2(Ry, Rx) / DEG; if (th < 0) th += 360; const th4 = (th + 180) % 360, phi = t2 - a1;
  const fig = () => { const O = [180, 110], S = 0.32; let s = line(40, 110, 320, 110, { w: 1, c: '#999' }) + line(180, 200, 180, 14, { w: 1, c: '#999' }) + txt(326, 114, '+x', { a: 'start', size: 11, it: true, c: '#777' }) + txt(186, 18, '+y', { a: 'start', size: 11, it: true, c: '#777' });
    for (const [F, t, l] of [[F1, a1, 'F₁'], [F2, t2, 'F₂'], [F3, 270, 'F₃']]) { const [a, b] = tip(O[0], O[1], F * S, t); s += arr(O[0], O[1], a, b, { c: '#111', lab: l }); }
    return xsvg(s + txt(232, 104, a1 + '°', { size: 11, c: '#1F4FE0' }) + txt(162, 60, a2 + '°', { size: 11, c: '#1F4FE0' })); };
  return { marks: 14, text: `Three forces act on a small ring at the origin: $\\vec F_1 = ${F1}$ N at ${a1}.0° above the +x axis; $\\vec F_2 = ${F2}$ N at ${a2}.0° to the left of the +y axis; $\\vec F_3 = ${F3}$ N straight down.`,
    parts: [['a', 6, 'Find the x- and y-components of each force.'], ['b', 4, 'Find the magnitude and direction of the resultant.'], ['c', 2, 'What fourth force would keep the ring in equilibrium?'], ['d', 2, 'Using the components, find the angle between $\\vec F_1$ and $\\vec F_2$.']],
    fig, states: {}, trap: '$\\vec F_2$ is measured from +y, not from +x: turn it into ' + t2 + '° first. And the calculator\'s $\\tan^{-1}$ cannot see the quadrant.',
    steps: [
      { part: 'a', use: 'comp', q: 'Place $\\vec F_2$ first.', vec: { mag: F2, dir: t2, max: Math.ceil(F2 / 100) * 100, step: 50, lab: 'F₂', u: 'N', gap: { dir: 'axis' } }, w: `From +x: 90° + ${a2}° = ${t2}°.`, line: `$\\vec F_2$ at ${t2}° from +x`, gap: 'axis' },
      { part: 'a', use: 'comp', why: true, q: '$F_{2x}$ =', num: { v: x2, u: 'N', miss: [[F2 * Math.sin(a2 * DEG), 'axis', 'Sign: $\\vec F_2$ leans left of +y, so $F_{2x}$ is negative.'], [F2 * Math.cos(a2 * DEG), 'axis', 'Measure the angle from +x: ' + t2 + '°.']] }, w: `$${F2}\\cos ${t2}°$.`, line: `$F_{2x} = ${F2}\\cos ${t2}° = ${f3(x2)}$ N`, gap: 'axis' },
      { part: 'a', use: 'comp', q: '$F_{2y}$ =', num: { v: y2, u: 'N', miss: [[F2 * Math.sin(a2 * DEG), 'axis', 'That is the x-part size: from +x it is ' + t2 + '°.']] }, w: `$${F2}\\sin ${t2}°$.`, line: `$F_{2y} = ${f3(y2)}$ N`, gap: 'axis' },
      { part: 'a', use: 'comp', q: '$F_{1x}$ and then the rest go the same way. $F_{1x}$ =', num: { v: x1, u: 'N', miss: [[y1, 'axis', 'That is the y-part: x goes with cos.']] }, w: `$${F1}\\cos ${a1}°$; $F_{1y} = ${f3(y1)}$ N, $F_{3x} = 0$, $F_{3y} = -${F3}$ N.`, line: `$F_{1x} = ${f3(x1)}$, $F_{1y} = ${f3(y1)}$; $F_{3x} = 0$, $F_{3y} = -${F3}$ N`, gap: 'axis' },
      { part: 'b', use: 'mag', q: '$R = \\sqrt{R_x^2 + R_y^2}$ =', num: { v: R, u: 'N', miss: [[Math.hypot(Rx, y1 + y2 + F3), 'axis', '$F_3$ points down: $F_{3y}$ is negative.'], [F1 + F2 - F3, 'axis', 'Forces add as vectors, by components.']] }, w: `$R_x = ${f3(Rx)}$ N, $R_y = ${f3(Ry)}$ N.`, line: `$R_x = ${f3(Rx)}$, $R_y = ${f3(Ry)}$, $R = ${f3(R)}$ N`, gap: 'axis' },
      { part: 'b', use: 'dir', q: 'Its direction, in degrees from +x (anticlockwise) =', num: { v: th, u: '°', miss: [[th - 180, 'axis', 'Check the quadrant from the signs of $R_x$ and $R_y$.'], [90 - th, 'axis', 'That is from the y axis.']] }, w: `$\\tan^{-1}(${f3(Ry)}/${f3(Rx)})$, then the quadrant.`, line: `$\\theta = ${f3(th)}°$ from +x`, gap: 'axis' },
      { part: 'c', use: 'eq', q: 'The fourth force: same size, opposite way. Its direction from +x =', num: { v: th4, u: '°', miss: [[th, 'axis', 'That is the resultant itself; the balancing force points the other way.'], [-th, 'axis', 'Opposite means +180°, not a mirror.']] }, w: 'Add 180°.', line: `$\\vec F_4$: ${f3(R)} N at ${f3(th4)}° from +x`, gap: 'axis' },
      { part: 'd', use: 'dot', why: true, q: 'From $\\vec F_1\\cdot\\vec F_2 = F_1F_2\\cos\\varphi$, the angle φ =', num: { v: phi, u: '°', miss: [[90 - phi, 'dotcross', 'cos φ, not sin φ: the dot product gives the cosine.'], [180 - phi, 'axis', 'Check the sign of the dot product.']] }, w: `$\\cos\\varphi = (F_{1x}F_{2x} + F_{1y}F_{2y})/(F_1F_2)$.`, line: `$\\vec F_1\\cdot\\vec F_2 = ${f3(x1 * x2 + y1 * y2)}$, $\\varphi = ${f3(phi)}°$`, gap: 'dotcross' },
    ] };
}
LAB.exams = [{ id: 'forces3', src: 'MM Q1', title: 'Three forces on a ring', make: forces3 }];
