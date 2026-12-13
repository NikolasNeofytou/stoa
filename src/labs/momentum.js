/* PHYS-150 · Lecture 8 · Momentum, impulse and collisions. Only p = mu is on the sheet: impulse, conservation and
   the collision equations must be known by heart. Momentum is cobalt; heat is grey. */
/* signed bars around a middle baseline: items [[label, value, kind]] */
function sbars(x, mid, items, max, hmax = 44, bw = 24, gap = 16) {
  let s = line(x - 6, mid, x + items.length * (bw + gap) - gap + 6, mid, { w: 1 });
  items.forEach(([lab, v, kind], i) => { const h = (Math.abs(v) / max) * hmax, xx = x + i * (bw + gap); if (h > 0.3) s += `<rect x="${N1(xx)}" y="${N1(v >= 0 ? mid - h : mid)}" width="${bw}" height="${N1(h)}" fill="${kind === 'pane' ? 'url(#gpane)' : kind === 'heat' ? '#CFCFCF' : '#1F4FE0'}" stroke="#1F4FE0" stroke-opacity=".5"/>`; s += txt(xx + bw / 2, mid + hmax + 16, lab, { size: 11, it: true }); });
  return s;
}

/* ---- 01 Impulse: a ball off a wall (slow motion round the contact) ---- */
const IM = 0.4, IU1 = 6, IU2 = 5, IDT = 0.02, IJ = IM * (IU1 + IU2), IFP = (IJ * Math.PI) / (2 * IDT);
const IC0 = 1.4, IC1 = 2.6, IWALL = 300;
const iF = (t) => (t > IC0 && t < IC1 ? IFP * Math.sin((Math.PI * (t - IC0)) / (IC1 - IC0)) : 0);
const iP = (t) => { if (t <= IC0) return IM * IU1; if (t >= IC1) return -IM * IU2; const s = (t - IC0) / (IC1 - IC0); return IM * IU1 - IJ * (1 - Math.cos(Math.PI * s)) / 2; };
function impFig(t) {
  const r = 14; let x, sq = 0;
  if (t <= IC0) x = IWALL - r - (IC0 - t) * 120; else if (t >= IC1) x = IWALL - r - (t - IC1) * 100; else { sq = Math.sin((Math.PI * (t - IC0)) / (IC1 - IC0)); x = IWALL - r + sq * 4; }
  let s = line(IWALL, 20, IWALL, 110, { w: 2.4 }); for (let y = 24; y < 110; y += 9) s += line(IWALL + 1, y, IWALL + 7, y - 6, { c: '#C9C9C9', w: 1 });
  s += line(14, 104, IWALL, 104, { w: 1.2 });
  s += `<ellipse cx="${N1(x - sq * 3)}" cy="${N1(104 - r)}" rx="${N1(r * (1 - sq * 0.25))}" ry="${N1(r * (1 + sq * 0.12))}" fill="url(#gbeadOn)" filter="url(#gsh)"/>`;
  const p = iP(t); if (Math.abs(p) > 0.05) s += arr(x, 60, x + p * 18, 60, { lab: 'p', dy: -3 });
  if (iF(t) > 1) s += arr(IWALL - 2, 80, IWALL - 2 - iF(t) * 0.12, 80, { c: '#111', w: 2, lab: 'F', dy: -3 });
  s += plot({ x: 40, y: 130, w: 230, h: 64, T: 4, f: iF, lo: 0, hi: IFP * 1.1, t, lab: 'F on the ball', tl: 't', area: true, n: 120 });
  return svg(s, 360, 206);
}
const IM_W = () => ({ dur: 4, draw: impFig, read: (t) => [['p', rv(iP(t), 'kg·m/s')], ['F', rv(iF(t), 'N')]], cap: (t) => (t < IC0 ? '0.40 kg at 6.0 m/s toward the wall.' : t < IC1 ? 'Slow motion: 0.020 s of contact.' : 'Area under F–t = J = p₂ − p₁ = −4.40 kg·m/s. F_av = 220 N.') });
const IM_P = () => { const W = IM_W(); return { title: 'Impulse', scene: W, steps: [
  { q: 'Toward the wall is +. Before: $p_1 = (0.40)(6.0) = 2.40$. It bounces back at 5.0 m/s, so $p_2$ =', o: ['−2.00 kg·m/s', '+2.00 kg·m/s', '0'], w: 'Away from the wall is the − direction. Keep the sign.', at: 0, to: 4 },
  { q: 'So $\\Delta p = p_2 - p_1$ =', o: ['−4.40 kg·m/s', '−0.40 kg·m/s', '+4.40 kg·m/s'], w: '$-2.00 - 2.40$. A bounce reverses p, so the change is nearly double.', at: 4 },
  { q: 'The shaded area under the F–t graph is…', o: ['the impulse J = Δp', 'the work', 'the average force'], w: '$\\vec J = \\sum\\vec F\\,\\Delta t = \\vec p_2 - \\vec p_1$. Not on the sheet.', at: 4 },
  { q: 'Contact lasts 0.020 s. The average force on the ball:', o: ['220 N, away from the wall', '88 N', '4.40 N'], w: '$F_{av} = J/\\Delta t = 4.40/0.020$.', at: 4 },
  { q: 'An airbag gives the same Δp over a longer time. The average force is…', o: ['smaller', 'larger', 'the same'], w: '$F_{av} = \\Delta p/\\Delta t$: stretch the time, shrink the force.', at: 4 },
] }; };
const IM_T = () => retry(() => {
  const m = pick([0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5]), u1 = R(5, 30), u2 = R(2, u1 - 1), dt = pick([0.002, 0.005, 0.01, 0.02, 0.05]);
  const p1 = m * u1, p2 = -m * u2, J = p2 - p1, F = J / dt;
  const fig = () => svg(line(300, 30, 300, 120, { w: 2.4 }) + line(14, 114, 300, 114) + ball(200, 100, 14) + arr(220, 70, 270, 70, { lab: `${u1} m/s`, dy: -4 }) + arr(180, 140, 130, 140, { c: '#9A9A9A', lab: `${u2} m/s`, dy: -4 }), 360, 160);
  const steps = [
    { part: 'a', q: `A ${m} kg ball hits a wall at ${u1} m/s and bounces straight back at ${u2} m/s. Toward the wall is +. $p_1$ =`, o: nopts(p1, [-p1, u1, m * (u1 + u2)], 'kg·m/s'), w: '$p = mu$, the one line on the sheet.', line: `$p_1 = (${m})(${u1}) = ${f3(p1)}$ kg·m/s` },
    { part: 'b', q: '$p_2$ =', o: nopts(p2, [-p2, 0, p1 - p2], 'kg·m/s'), w: 'Moving away: negative.', line: `$p_2 = (${m})(-${u2}) = ${f3(p2).replace('−', '-')}$ kg·m/s` },
    { part: 'c', q: 'The impulse from the wall:', o: nopts(J, [p2 + p1, -J, m * (u2 - u1)], 'kg·m/s'), w: '$J = p_2 - p_1$: the signs make it add up.', line: `$J = ${f3(p2).replace('−', '-')} - ${f3(p1)} = ${f3(J).replace('−', '-')}$ kg·m/s` },
    { part: 'd', q: `Contact lasts ${dt} s. Average force:`, o: nopts(F, [-F, (p1 + p2) / dt, J * dt], 'N'), w: '$F_{av} = J/\\Delta t$. The minus sign means away from the wall.', line: `<b>$F_{av} = ${f3(J).replace('−', '-')}/${dt} = ${f3(F).replace('−', '-')}$ N</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Off the wall', again: true, fig, steps };
});

/* ---- 02 Collisions: stick, then bounce (the L8 gliders, corrected: u_B2 = 3.0, u_A2 = −1.0) ---- */
const MA = 0.5, MB = 0.3, UA = 2, UB = -2, UST = (MA * UA + MB * UB) / (MA + MB), UA2 = ((MA - MB) * UA + 2 * MB * UB) / (MA + MB), UB2 = ((MB - MA) * UB + 2 * MA * UA) / (MA + MB);
const RUN = 3.6, TC = 1.2, PX = 26, CX = 180;
function gstate(t) {
  const el = t >= RUN + 0.3, tt = el ? t - RUN - 0.3 : Math.min(t, RUN);
  if (tt < TC) return { el, xa: -(TC - tt) * UA, xb: (TC - tt) * -UB, ua: UA, ub: UB, hit: false };
  const d = tt - TC; return el ? { el, xa: UA2 * d, xb: UB2 * d, ua: UA2, ub: UB2, hit: true } : { el, xa: UST * d, xb: UST * d, ua: UST, ub: UST, hit: true };
}
function colFig(t) {
  const st = gstate(t), wa = 46, wb = 32, ty = 96;
  let s = line(10, ty, 350, ty, { w: 1.4 }); for (let x = 16; x < 350; x += 22) s += line(x, ty, x, ty + 5, { c: '#C9C9C9' });
  const xa = clamp(CX + st.xa * PX - wa, -60, 400), xb = clamp(CX + st.xb * PX, -60, 400);
  s += box(xa, ty - 26, wa, 26, { lab: 'A', on: true }) + box(xb, ty - 22, wb, 22, { lab: 'B' });
  if (Math.abs(st.ua) > 0.05) s += arr(xa + wa / 2, ty - 38, xa + wa / 2 + st.ua * MA * 30, ty - 38, { w: 2.2 });
  if (Math.abs(st.ub) > 0.05) s += arr(xb + wb / 2, ty - 34, xb + wb / 2 + st.ub * MB * 30, ty - 34, { w: 2.2 });
  const pa = MA * st.ua, pb = MB * st.ub, K = 0.5 * MA * st.ua ** 2 + 0.5 * MB * st.ub ** 2, K0 = 0.5 * MA * UA * UA + 0.5 * MB * UB * UB;
  s += txt(14, 22, st.el ? 'Elastic' : 'They stick', { a: 'start', size: 13, c: '#1F4FE0' });
  s += sbars(40, 160, [['p A', pa, 'on'], ['p B', pb, 'on'], ['p total', pa + pb, 'on']], 1.6, 40) + sbars(232, 160, [['K', K, 'pane'], ['lost', K0 - K, 'heat']], 1.6, 40);
  return svg(s, 360, 220);
}
const CO_W = () => ({ dur: 2 * RUN + 0.3, draw: colFig, read: (t) => { const st = gstate(t); return [['p total', rv(MA * st.ua + MB * st.ub, 'kg·m/s')], ['K total', rv(0.5 * MA * st.ua ** 2 + 0.5 * MB * st.ub ** 2, 'J')]]; }, cap: (t) => { const st = gstate(t); return !st.hit ? '0.50 kg at +2.0 m/s, 0.30 kg at −2.0 m/s.' : st.el ? 'Elastic: A −1.0, B +3.0 m/s. p and K both kept.' : 'Stuck at 0.50 m/s: p kept, K falls from 1.60 to 0.100 J.'; } });
const CO_P = () => { const W = CO_W(); return { title: 'Collisions', scene: W, steps: [
  { q: 'The gliders stick together. Total momentum after is…', o: ['the same, 0.400 kg·m/s', 'zero', 'larger'], w: 'No net external force along the track, so $\\sum p$ is conserved: $0.40 = 0.80u_2$, $u_2 = 0.50$ m/s.', at: 0, to: RUN },
  { q: 'And their kinetic energy…', o: ['drops', 'stays the same', 'grows'], w: '1.60 J before, 0.100 J after. Completely inelastic: the most K is lost.', at: RUN },
  { q: 'An elastic collision this time. Besides momentum, what is conserved?', o: ['kinetic energy', 'each glider’s speed', 'nothing else'], w: 'Elastic means K is kept too. (The slide’s answer for this case fails its own energy check; −1.0 and +3.0 m/s is right.)', at: RUN + 0.3, to: 2 * RUN + 0.3 },
  { q: 'Momentum is conserved when…', o: ['the net external force is zero', 'the collision is elastic', 'the bodies stick'], w: 'Inelastic or elastic, it does not matter. Write it component by component.', at: 2 * RUN + 0.3 },
] }; };
const CO_T = () => retry(() => {
  const mA = pick([0.5, 1, 1.5, 2, 3, 4, 1000, 1200]), big = mA > 100, mB = big ? pick([800, 1500, 2000]) : pick([0.5, 1, 2, 2.5, 3]), uA = big ? R(10, 25) : R(2, 8), uB = big ? -R(0, 15) : -R(0, 6);
  const p = mA * uA + mB * uB, u2 = p / (mA + mB), K1 = 0.5 * mA * uA * uA + 0.5 * mB * uB * uB, K2 = 0.5 * (mA + mB) * u2 * u2, fr = (K1 - K2) / K1;
  if (Math.abs(u2) < 0.05) return null;
  const un = big ? 'kg' : 'kg';
  const fig = () => svg(line(10, 110, 350, 110, { w: 1.4 }) + box(90, 82, 50, 28, { lab: 'A', on: true }) + box(220, 86, 40, 24, { lab: 'B' }) + arr(115, 66, 160, 66, { lab: `${uA} m/s`, dy: -4 }) + (uB ? arr(250, 48, 210, 48, { lab: `${-uB} m/s`, dy: -4 }) : txt(240, 70, 'at rest', { size: 12, c: '#777' })), 360, 130);
  const steps = [
    { part: 'a', q: `A (${mA} ${un}) moves at ${uA} m/s and hits B (${mB} ${un}) ${uB ? `moving toward it at ${-uB} m/s` : 'at rest'}. They stick. Total momentum (A’s way +):`, o: nopts(p, [mA * uA - mB * uB, mA * uA, (mA + mB) * (uA + uB)], 'kg·m/s'), w: 'B moves the other way: its momentum is negative.', line: `$p = (${mA})(${uA}) + (${mB})(${uB}) = ${f3(p).replace('−', '-')}$ kg·m/s` },
    { part: 'b', q: 'Their common velocity after:', o: nopts(u2, [p / mA, (uA + uB) / 2, -u2], 'm/s'), w: '$m_Au_{A1} + m_Bu_{B1} = (m_A + m_B)u_2$.', line: `$u_2 = \\dfrac{${f3(p).replace('−', '-')}}{${mA + mB}} = ${f3(u2).replace('−', '-')}$ m/s` },
    { part: 'c', q: 'Kinetic energy before:', o: nopts(K1, [0.5 * mA * uA * uA, 0.5 * (mA + mB) * (uA + uB) ** 2, mA * uA * uA + mB * uB * uB], 'J'), w: 'Each body’s $\\tfrac12mu^2$, added. Always positive.', line: `$K_1 = ${f3(K1)}$ J` },
    { part: 'd', q: 'Kinetic energy after:', o: nopts(K2, [K1, K1 - K2, 0.5 * (mA + mB) * u2], 'J'), w: '$\\tfrac12(m_A + m_B)u_2^2$.', line: `$K_2 = ${f3(K2)}$ J` },
    { part: 'e', q: 'Fraction of K lost:', o: opts(f3(100 * fr) + ' %', [f3(100 * (1 - fr)) + ' %', '0 %', f3(100 * (mB / (mA + mB))) + ' %'], 4), w: 'Into heat, sound and crumpling. Energy is not conserved when bodies stick.', line: `<b>$\\dfrac{K_1 - K_2}{K_1} = ${f3(100 * fr)}\\,\\%$ lost</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'They stick', again: true, fig, steps };
});

/* ---- 03 Ballistic pendulum: momentum for the hit, energy for the swing ---- */
const BM = 0.01, BMM = 2, BU = 300, BV = (BM * BU) / (BM + BMM), BH = (BV * BV) / (2 * g), BL = 1.5, BTH = Math.acos(1 - BH / BL) / DEG;
const BHIT = 1, BSW = 1.4;
function balFig(t) {
  const P = [200, 18], Lp = 120, th = t < BHIT ? 0 : (BTH * Math.sin(Math.min(1, (t - BHIT) / BSW) * Math.PI / 2)), a = th * DEG;
  const bx = P[0] + Lp * Math.sin(a), by = P[1] + Lp * Math.cos(a);
  let s = line(140, P[1], 260, P[1], { w: 2 }) + line(P[0], P[1], bx, by, { w: 1.3 }) + line(P[0], P[1], P[0], P[1] + Lp + 30, { c: '#DADADA', dash: '3 3' });
  s += box(bx - 20, by, 40, 30, { rot: -th, cx: bx, cy: by, on: t >= BHIT });
  if (t < BHIT) { const xb = lerp(20, P[0] - 20, t / BHIT); s += `<rect x="${N1(xb - 8)}" y="${N1(P[1] + Lp + 12)}" width="10" height="5" fill="#111"/>` + arr(xb + 4, P[1] + Lp + 2, xb + 34, P[1] + Lp + 2, { lab: 'u', dy: -2 }); }
  if (th > 0.5) { const hy = by + 30 * Math.cos(a); s += line(P[0] + 110, P[1] + Lp + 30, P[0] + 110, hy, { c: '#1F4FE0' }) + line(bx + 22, hy, P[0] + 114, hy, { c: '#1F4FE0', dash: '2 3', op: 0.5 }) + line(P[0], P[1] + Lp + 30, P[0] + 114, P[1] + Lp + 30, { c: '#1F4FE0', dash: '2 3', op: 0.5 }) + txt(P[0] + 116, (P[1] + Lp + 30 + hy) / 2 + 4, 'h', { a: 'start', size: 13, c: '#1F4FE0', it: true }); }
  const before = t < BHIT;
  s += txt(14, 22, before ? 'Before the hit' : t < BHIT + 0.15 ? 'The hit: momentum' : 'The swing: energy', { a: 'start', size: 13, c: '#1F4FE0' });
  s += sbars(28, 176, [['p', BM * BU, 'on']], 3.2, 40, 22) + sbars(80, 176, [['K', before ? 450 : th < BTH - 0.2 ? 0.5 * (BM + BMM) * BV * BV * (1 - (1 - Math.cos(a)) * BL / BH) : 0, 'pane'], ['U', before ? 0 : (BM + BMM) * g * BL * (1 - Math.cos(a)), 'pane']], 450, 40, 22);
  return svg(s, 360, 236);
}
const BA_W = () => ({ dur: BHIT + BSW + 0.4, speed: 0.6, draw: balFig, read: (t) => (t < BHIT ? [['bullet', '10 g at 300 m/s'], ['K', '450 J']] : [['V after hit', rv(BV, 'm/s')], ['K after hit', rv(0.5 * (BM + BMM) * BV * BV, 'J')], ['h', rv(BH, 'm')]]), cap: (t) => (t < BHIT ? '10 g bullet into a 2.00 kg block.' : 'p kept in the hit; 450 J → 2.24 J of K. Then K → U: h = 11.4 cm.') });
const BA_P = () => { const W = BA_W(); return { title: 'Ballistic pendulum', scene: W, steps: [
  { q: 'During the hit (the bullet stops inside the block), what is conserved?', o: ['momentum only', 'kinetic energy', 'both'], w: 'The bodies stick: completely inelastic. $mu = (m + M)V$.', at: 0, to: BHIT + 0.15 },
  { q: 'For the swing up, use…', o: ['energy: $\\tfrac12(m + M)V^2 = (m + M)gh$', 'momentum', 'neither'], w: 'Now gravity acts (and the string), so p changes; but only gravity does work: energy is conserved.', at: BHIT + 0.15, to: BHIT + BSW + 0.4 },
  { q: 'Why not energy from bullet to top in one go?', o: ['the hit turns most of the K into heat', 'gravity acts during the hit', 'the string stretches'], w: '450 J went in, only 2.24 J came out of the hit. Momentum for the impact, energy for the swing: two stages.', at: BHIT + BSW + 0.4 },
] }; };
const BA_T = () => retry(() => {
  const m = pick([0.005, 0.008, 0.01, 0.012, 0.015, 0.02]), M = pick([0.8, 1, 1.5, 2, 2.5, 3, 4]), hcm = pick([4, 5, 6, 8, 10, 12, 15, 20]), h = hcm / 100;
  const V = Math.sqrt(2 * g * h), u = ((m + M) * V) / m, fr = M / (m + M);
  const fig = () => svg(line(140, 18, 260, 18, { w: 2 }) + line(200, 18, 200, 120, { w: 1.3 }) + box(180, 120, 40, 30, {}) + `<rect x="60" y="132" width="10" height="5" fill="#111"/>` + arr(74, 122, 110, 122, { lab: 'u ?', dy: -2 }) + txt(240, 140, `rises ${hcm} cm`, { a: 'start', size: 12, c: '#777' }), 360, 170);
  const steps = [
    { part: 'a', q: `A ${m * 1000} g bullet lodges in a ${M} kg block on a string; the block rises ${hcm} cm. First find…`, o: ['the speed just after the hit, from the swing', 'the bullet speed, from energy', 'the bullet speed, from h alone'], w: 'Work backwards: the swing gives V, the hit gives u.' },
    { part: 'b', q: 'Speed of block + bullet just after the hit:', o: nopts(V, [2 * g * h, Math.sqrt(g * h), g * h], 'm/s'), w: '$\\tfrac12(m + M)V^2 = (m + M)gh$: the mass cancels.', line: `$V = \\sqrt{2(9.8)(${h})} = ${f3(V)}$ m/s` },
    { part: 'c', q: 'The bullet’s speed:', o: nopts(u, [(M * V) / m, Math.sqrt((2 * (m + M) * g * h) / m), V], 'm/s'), w: 'Momentum in the hit: $mu = (m + M)V$.', line: `$u = \\dfrac{(${m} + ${M})(${f3(V)})}{${m}} = ${f3(u)}$ m/s` },
    { part: 'd', q: 'What fraction of the bullet’s K is lost in the hit?', o: opts(f3(100 * fr) + ' %', [f3(100 * (1 - fr)) + ' %', '0 %', '50 %'], 4), w: 'For a stick with the target at rest, the fraction left is $m/(m + M)$.', line: `<b>lost: $\\dfrac{M}{m + M} = ${f3(100 * fr)}\\,\\%$</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Bullet and block', again: true, fig, steps };
});

const LAB = { key: 'p150mom', title: 'Momentum', plates: [
  { id: 'impulse', title: 'Impulse', watch: IM_W, predict: IM_P, turn: IM_T },
  { id: 'collide', title: 'Collisions', watch: CO_W, predict: CO_P, turn: CO_T },
  { id: 'ballistic', title: 'Ballistic pendulum', watch: BA_W, predict: BA_P, turn: BA_T },
] };
