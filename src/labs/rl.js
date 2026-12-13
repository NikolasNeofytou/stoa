/* ECE-100 · First-order RL circuits (Nilsson 7.1–7.5), from the midterm-2 notes (first-order-examples, exam-first-order,
   spot-it-start-it). The recipe: i_L(0-) from dc (L a wire), i_L(0+) = i_L(0-), i_L(inf) and R_Th after the switch,
   tau = L/R_Th, then x(t) = x_f + [x(0+) - x_f] e^(-t/tau). Times in ms (mH over ohms gives ms). */
const LN2 = Math.log(2);
/* two small graphs under a circuit: i_L on the left, v_L on the right, against scene time */
function graphs(t, T, fi, [ilo, ihi], fv, [vlo, vhi], { ghost = true, extra = '' } = {}) {
  return plot({ x: 30, y: 166, w: 140, h: 96, T, f: fi, lo: ilo, hi: ihi, t, lab: sb('i', 'L', ' (A)'), n: 220, ghost })
    + plot({ x: 204, y: 166, w: 140, h: 96, T, f: fv, lo: vlo, hi: vhi, t, lab: sb('v', 'L', ' (V)'), n: 220, ghost }) + extra;
}
const gx = (x0, w, T) => (s) => x0 + (s / T) * w; // scene time -> x on a graph
const gy = (y0, h, lo, hi) => (v) => y0 + h - ((v - lo) / (hi - lo)) * h;

/* ---- 01 The current rises: switch closes on a source, a resistor and an empty inductor ---- */
const R1c = { V: 12, R: 4, L: 20 }, R1tau = R1c.L / R1c.R, R1f = R1c.V / R1c.R; // 5 ms, 3 A
const R1pre = 0.7, R1k = 6, R1dur = R1pre + (6 * R1tau) / R1k;
const r1tc = (t) => (t - R1pre) * R1k;
const r1i = (t) => { const c = r1tc(t); return c < 0 ? 0 : fo(0, R1f, R1tau)(c); };
const r1v = (t) => { const c = r1tc(t); return c < 0 ? 0 : R1c.V * Math.exp(-c / R1tau); };
/* the series loop: source on the left, switch and resistor on top, inductor on the right */
function riseCirc({ V, R, L, closed, i = 0, q = 0, vL = '', e = 0, labs = true }) {
  const Lp = [[50, 50], [50, 26], [230, 26], [230, 118], [50, 118], [50, 94]];
  let s = wire([[50, 50], [50, 26], [70, 26]]) + wire([[120, 26], [140, 26]]) + wire([[205, 26], [230, 26], [230, 40]]) + wire([[230, 104], [230, 118], [50, 118], [50, 94]]);
  s += bat(50, 50, 94, labs ? V + ' V' : '') + sw(70, 26, 120, 26, closed, 't = 0', { hot: closed }) + res(140, 26, 205, 26, labs ? R + ' Ω' : '') + ind(230, 40, 230, 104, labs ? L + ' mH' : '', { e, side: -1 });
  if (vL !== '') s += pm(246, 40, 104, VL, vL, { a: 'start' });
  s += flow(Lp, q, i, { k: 2.4 });
  return s;
}
function riseFig(t, ghost = true) {
  const i = r1i(t), v = r1v(t), c = r1tc(t);
  let s = riseCirc({ ...R1c, closed: c >= 0, i, q: c < 0 ? 0 : foInt(0, R1f, R1tau)(c), vL: ghost ? V(v) : '', e: (i / R1f) ** 2 });
  const X = gx(30, 140, R1dur), Y = gy(166, 96, 0, 3.4), ts = R1pre + R1tau / R1k;
  let ex = line(30, Y(R1f), 170, Y(R1f), { c: '#C9C9C9', dash: '3 3' }) + txt(172, Y(R1f) + 4, '3', { a: 'start', size: 10, c: '#777' });
  if (t >= ts || ghost) ex += line(X(ts), Y(0), X(ts), Y(0.632 * R1f), { c: '#9A9A9A', dash: '3 3' }) + line(30, Y(0.632 * R1f), X(ts), Y(0.632 * R1f), { c: '#9A9A9A', dash: '3 3' }) + txt(X(ts), Y(0) + 13, 'τ', { size: 11, c: '#777', it: true }) + (t >= ts && ghost ? txt(X(ts) + 4, Y(0.632 * R1f) - 5, '63%', { a: 'start', size: 10, c: CO }) : '');
  s += graphs(t, R1dur, r1i, [0, 3.4], r1v, [0, 13.4], { ghost, extra: ex });
  return svg(s, 360, 290, 'A source, resistor and inductor in series; the switch closes and the current rises');
}
const RI_W = (ghost = true) => ({ dur: R1dur, draw: (t) => riseFig(t, ghost),
  read: (t) => [['t', tms(r1tc(t))], ['i<sub>L</sub>', A(r1i(t))], ['v<sub>L</sub>', V(r1v(t))], ['v<sub>R</sub>', V(R1c.R * r1i(t))]],
  cap: (t) => { const c = r1tc(t); return c < 0 ? 'Switch open: nothing flows.' : c < 0.6 ? 'Closed. The current starts at 0, so all 12 V is across L.' : c < R1tau * 1.15 && c > R1tau * 0.85 ? 'One τ = L/R = 5 ms: 63% of the way to 3 A.' : c < 4.5 * R1tau ? 'The current climbs, the inductor voltage falls: R and L share the 12 V.' : 'After 5τ: L is a wire, 3 A flows, v_L = 0.'; } });
const quiet = (W) => ({ ...W, read: (t) => W.read(t).slice(0, 1), cap: () => '' }); // Predict: no numbers that give it away
const RI_P = () => { const W = quiet(RI_W(false)), t0 = R1pre + 0.12, tt = R1pre + R1tau / R1k; return { title: 'The current rises', scene: W, steps: [
  { q: 'The switch closes on an empty inductor. Right after…', o: ['$i_L = 0$ and $v_L = 12$ V', '$i_L = 3$ A and $v_L = 0$', '$i_L = 0$ and $v_L = 0$', '$i_L = 3$ A and $v_L = 12$ V'], w: '$i_L(0^+) = i_L(0^-) = 0$: it cannot jump. No current, no voltage on R, so all 12 V is on L. $v_L$ jumped.', at: R1pre - 0.1, to: t0 },
  { q: '$\\tau = L/R = 20\\text{ mH}/4\\,\\Omega = 5$ ms. At $t = \\tau$, $i_L$ has reached…', o: ['63% of 3 A: 1.90 A', 'half: 1.50 A', 'all of it: 3 A'], w: '$1 - e^{-1} = 0.632$ of the way. (2τ: 86.5%, 3τ: 95%.)', at: t0, to: tt },
  { q: 'Long after, the inductor is…', o: ['a wire: 3 A, and $v_L = 0$', 'an open circuit: $i_L = 0$', 'still holding 12 V'], w: 'At dc, $v_L = L\\,di/dt = 0$. The current settles at $V/R = 3$ A.', at: tt, to: R1dur },
  { q: 'Energy stored in L at the end:', o: ['$\\tfrac12Li^2$ = 90 mJ', '$Li^2$ = 180 mJ', '0: L is a wire now'], w: '$\\tfrac12(0.02)(3)^2 = 0.09$ J. A wire carrying current still holds energy in its field.', at: R1dur },
] }; };
const RI_T = () => retry(() => {
  const Vs = pick([6, 9, 12, 15, 18, 24, 30, 36, 48]), Rr = pick([2, 3, 4, 5, 6, 8, 10, 12]), Lm = pick([10, 15, 20, 30, 40, 50, 60, 80, 100]);
  const tau = Lm / Rr, If = Vs / Rr, tq = pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
  if (tq / tau < 0.25 || tq / tau > 3.5 || tau < 1 || tau > 40) return null;
  const it = If * (1 - Math.exp(-tq / tau)), th = tau * LN2;
  const fig = (k) => svg(riseCirc({ V: Vs, R: Rr, L: Lm, closed: k >= 1, vL: '' }) + (k >= 3 ? txt(250, 150, 'τ = ' + f3(tau) + ' ms', { a: 'start', size: 12, c: CO }) : '') + (k >= 2 ? txt(60, 150, IL + ' → ' + f3(If) + ' A', { a: 'start', size: 12, c: CO }) : ''), 360, 162);
  const steps = [
    { part: 'a', q: `${Vs} V, ${Rr} Ω and ${Lm} mH in series. The inductor holds no current before the switch closes at t = 0. $i_L(0^+)$ =`, o: nopts(0, [If, If / 2], 'A', 3), w: 'Continuity: $i_L(0^+) = i_L(0^-)$.', line: '$i_L(0^+) = i_L(0^-) = 0$' },
    { part: 'b', q: '$i_L(\\infty)$ =', o: nopts(If, [Vs * Rr, If / 2, Vs / (2 * Rr) + If], 'A'), w: 'At dc the inductor is a wire, so all of the source is across R.', line: `$i_L(\\infty) = ${Vs}/${Rr} = ${f3(If)}$ A` },
    { part: 'c', q: '$\\tau$ =', o: nopts(tau, [Rr * Lm, 2 * tau, tau / 2], 'ms'), w: '$\\tau = L/R$. mH over Ω gives ms.', line: `$\\tau = ${Lm}\\text{ mH}/${Rr}\\,\\Omega = ${f3(tau)}$ ms` },
    { part: 'd', q: 'So for $t \\ge 0$:', o: [`$i_L = ${f3(If)}(1 - e^{-t/${f3(tau)}})$ A`, `$i_L = ${f3(If)}e^{-t/${f3(tau)}}$ A`, `$i_L = ${f3(If)}(1 - e^{-${f3(tau)}t})$ A`], w: '$x_f + [x(0^+) - x_f]e^{-t/\\tau}$ with $x(0^+) = 0$. t in ms.', line: `$i_L = ${f3(If)}(1 - e^{-t/${f3(tau)}\\text{ ms}})$ A, $t \\ge 0$` },
    { part: 'e', q: `At t = ${tq} ms, $i_L$ =`, o: nopts(it, [If * Math.exp(-tq / tau), If * Math.min(1, tq / tau) * 0.9, If * (1 - Math.exp(-tau / tq))], 'A'), w: `Put t = ${tq} into the line above.`, line: `$i_L(${tq}\\text{ ms}) = ${f3(If)}(1 - e^{-${m3(tq / tau)}}) = ${f3(it)}$ A` },
    { part: 'f', q: '$v_L$ right after the switch closes:', o: nopts(Vs, [0, Vs / 2, If], 'V'), w: 'At $0^+$ no current flows, so $v_R = 0$ and all of V sits on L. Then $v_L = Ve^{-t/\\tau}$.', line: `$v_L(0^+) = ${Vs}$ V, $v_L = ${Vs}e^{-t/\\tau}$ V` },
    { part: 'g', q: 'When does $i_L$ reach half its final value?', o: nopts(th, [tau / 2, tau, 2 * tau], 'ms'), w: '$\\tfrac12 = 1 - e^{-t/\\tau}$, so $t = \\tau\\ln2$.', line: `<b>$t = \\tau\\ln2 = ${f3(th)}$ ms</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Switch on an RL loop', again: true, fig, steps };
});

/* ---- 02 The switch opens: the inductor keeps its current, its voltage jumps (notes, Example 3) ---- */
const D = { V: 24, Rs: 4, L: 20, Ra: 12, Rb: 6 }, Di0 = D.V / D.Rs, Dreq = par(D.Ra, D.Rb), Dtau = D.L / Dreq; // 6 A, 4 Ω, 5 ms
const Dpre = 0.9, Dk = 6, Ddur = Dpre + (6 * Dtau) / Dk;
const dtc = (t) => (t - Dpre) * Dk;
const di = (t) => { const c = dtc(t); return c < 0 ? Di0 : Di0 * Math.exp(-c / Dtau); };
const dv = (t) => { const c = dtc(t); return c < 0 ? 0 : -Dreq * Di0 * Math.exp(-c / Dtau); };
function decayCirc({ V, Rs, L, Ra, Rb, open, i = 0, q = 0, vL = '', e = 0, labs = true, ia = '', ib = '' }) {
  let s = wire([[30, 50], [30, 26], [44, 26]]) + wire([[96, 26], [104, 26]]) + wire([[146, 26], [310, 26]]) + wire([[310, 118], [30, 118], [30, 94]]);
  s += wire([[170, 26], [170, 40]]) + wire([[170, 104], [170, 118]]) + wire([[240, 26], [240, 40]]) + wire([[240, 104], [240, 118]]) + wire([[310, 26], [310, 40]]) + wire([[310, 104], [310, 118]]);
  s += bat(30, 50, 94, labs ? V + ' V' : '', { dead: open, right: true }) + res(44, 26, 96, 26, labs ? Rs + ' Ω' : '', { dead: open }) + sw(104, 26, 146, 26, !open, 't = 0', { hot: open });
  s += ind(170, 40, 170, 104, labs ? L + ' mH' : '', { e, side: -1 }) + res(240, 40, 240, 104, labs ? Ra + ' Ω' : '', { dead: !open }) + res(310, 40, 310, 104, labs ? Rb + ' Ω' : '', { dead: !open });
  s += node(170, 26) + node(170, 118) + node(240, 26) + node(240, 118);
  if (vL !== '') s += pm(184, 40, 104, VL, vL, { a: 'start' });
  if (!open) s += flow([[30, 50], [30, 26], [170, 26], [170, 118], [30, 118], [30, 94]], q, i, { k: 1.2 });
  else if (i > 0.01) {
    s += flow([[170, 26], [170, 118], [240, 118], [240, 26], [170, 26]], (q * Rb) / (Ra + Rb), (i * Rb) / (Ra + Rb), { k: 1.2 });
    s += flow([[170, 30], [170, 118], [310, 118], [310, 26], [174, 26]], (q * Ra) / (Ra + Rb), (i * Ra) / (Ra + Rb), { k: 1.2, gap: 15 });
  }
  if (ia) s += txt(252, 134, ia, { a: 'middle', size: 11, c: CO });
  if (ib) s += txt(322, 134, ib, { a: 'middle', size: 11, c: CO });
  return s;
}
function decayFig(t, ghost = true) {
  const i = di(t), v = dv(t), c = dtc(t), open = c >= 0;
  const q = c < 0 ? Di0 * c : Di0 * Dtau * (1 - Math.exp(-c / Dtau));
  let s = decayCirc({ ...D, open, i, q, vL: ghost ? V(v) : '', e: (i / Di0) ** 2, ia: ghost && open && i > 0.05 ? '↑ ' + f3((i * D.Rb) / (D.Ra + D.Rb)) + ' A' : '', ib: ghost && open && i > 0.05 ? '↑ ' + f3((i * D.Ra) / (D.Ra + D.Rb)) + ' A' : '' });
  const X = gx(30, 140, Ddur), ts = Dpre + Dtau / Dk, Yv = gy(166, 96, -26, 4);
  let ex = vmark(X(Dpre), 166, 96, '0');
  if (t >= Dpre && ghost) ex += txt(204 + (Dpre / Ddur) * 140 + 6, Yv(-24) + 4, '−24', { a: 'start', size: 10, c: CO });
  if (t >= ts) ex += vmark(X(ts), 166, 96, 'τ');
  s += graphs(t, Ddur, di, [0, 6.8], dv, [-26, 4], { ghost, extra: ex });
  return svg(s, 360, 290, 'A switch opens; the inductor current flows on through two resistors and dies away');
}
const DE_W = (ghost = true) => ({ dur: Ddur, draw: (t) => decayFig(t, ghost),
  read: (t) => [['t', tms(dtc(t))], ['i<sub>L</sub>', A(di(t))], ['v<sub>L</sub>', V(dv(t))], ['½Li²', rv(0.5 * 0.02 * di(t) ** 2, 'J')]],
  cap: (t) => { const c = dtc(t); return c < 0 ? 'Closed for a long time: L is a wire, 6 A, and it shorts both resistors.' : c < 0.8 ? 'Open. L keeps its 6 A: it now pushes it up through 12 Ω and 6 Ω.' : c < 4.5 * Dtau ? 'The inductor voltage jumped from 0 to −24 V. Both die away with τ = L/(12 ∥ 6) = 5 ms.' : 'All 0.36 J ended as heat in the two resistors.'; } });
const DE_P = () => { const W = quiet(DE_W(false)), t0 = Dpre + 0.1; return { title: 'The switch opens', scene: W, steps: [
  { q: 'Closed for a long time. $i_L(0^-)$ =', o: ['6 A: L shorts both resistors', '2 A', '0 A'], w: 'At dc L is a wire, so the 12 Ω and 6 Ω carry nothing: $24/4 = 6$ A.', at: Dpre - 0.3 },
  { q: 'The switch opens. Right after…', o: ['$i_L$ stays 6 A, $v_L$ jumps to −24 V', '$i_L$ drops to 0, $v_L$ stays 0', '$i_L$ stays 6 A, $v_L$ stays 0', '$i_L$ drops to 0, $v_L$ jumps to +24 V'], w: '$i_L$ cannot jump, so its 6 A goes up through $12 \\parallel 6 = 4\\,\\Omega$: $v_L = -(4)(6) = -24$ V. The minus is real: L delivers.', at: Dpre - 0.3, to: t0 },
  { q: 'Which resistance sets $\\tau$?', o: ['$12 \\parallel 6 = 4\\,\\Omega$: τ = 5 ms', '$4 + 12 \\parallel 6 = 8\\,\\Omega$: τ = 2.5 ms', '$12 + 6 = 18\\,\\Omega$: τ = 1.11 ms'], w: 'Only what L sees after the switch. The source branch is cut off.', at: t0, to: Ddur },
  { q: 'Where did the $\\tfrac12Li^2$ = 0.36 J go?', o: ['heat in the 12 Ω and 6 Ω', 'back into the source', 'it is still in L'], w: '0.12 J in the 12 Ω, 0.24 J in the 6 Ω (parallel: split by 1/R).', at: Ddur },
] }; };
const DE_T = () => retry(() => {
  const [Ra, Rb] = pick([[12, 6], [6, 3], [20, 5], [10, 10], [30, 6], [12, 4], [6, 6], [24, 8], [15, 10], [60, 20]]);
  const Vs = pick([12, 18, 24, 30, 36, 48, 60]), Rs = pick([2, 3, 4, 5, 6, 8, 10, 12]), Lm = pick([10, 20, 25, 40, 50, 60, 100]);
  const i0 = Vs / Rs, Req = par(Ra, Rb), tau = Lm / Req, v0 = -Req * i0, ia = (i0 * Rb) / (Ra + Rb), W = 0.5 * (Lm / 1000) * i0 * i0;
  if (i0 > 15 || tau < 1 || tau > 40) return null;
  const fig = (k) => svg(decayCirc({ V: Vs, Rs, L: Lm, Ra, Rb, open: k >= 1 }) + (k >= 4 ? txt(184, 150, 'τ = ' + f3(tau) + ' ms', { a: 'start', size: 12, c: CO }) : '') + (k >= 1 ? txt(30, 150, IL + ' = ' + f3(i0) + ' A', { a: 'start', size: 12, c: CO }) : ''), 360, 162);
  const steps = [
    { part: 'a', q: `The switch has been closed a long time and opens at t = 0. $i_L(0^-)$ =`, o: nopts(i0, [Vs / (Rs + Req), Vs / (Rs + Ra + Rb), 0], 'A'), w: 'At dc L is a wire: it shorts both resistors, so only the source resistor limits the current.', line: `$i_L(0^-) = ${Vs}/${Rs} = ${f3(i0)}$ A` },
    { part: 'b', q: '$i_L(0^+)$ =', o: nopts(i0, [0, i0 / 2], 'A', 3), w: 'Continuity. It is the same current, on a new path.', line: `$i_L(0^+) = ${f3(i0)}$ A` },
    { part: 'c', q: 'Resistance the inductor sees for $t > 0$:', o: nopts(Req, [Ra + Rb, Rs + Req, Rs + Ra + Rb], 'Ω'), w: 'The source branch is cut off. The two resistors sit side by side across L.', line: `$R_{eq} = ${Ra} \\parallel ${Rb} = ${f3(Req)}\\,\\Omega$` },
    { part: 'd', q: '$\\tau$ =', o: nopts(tau, [Lm / (Ra + Rb), Lm / (Rs + Req), Lm * Req], 'ms'), w: '$L/R_{eq}$.', line: `$\\tau = ${Lm}/${m3(Req)} = ${f3(tau)}$ ms, $i_L = ${f3(i0)}e^{-t/${f3(tau)}\\text{ ms}}$ A` },
    { part: 'e', q: '$v_L(0^+)$ =', o: nopts(v0, [-v0, 0, -Vs, v0 / 2], 'V'), w: 'The current goes up through the resistors: $v_L = -R_{eq}\\,i_L$. It jumps from 0.', line: `$v_L(0^+) = -(${m3(Req)})(${m3(i0)}) = ${m3(v0)}$ V` },
    { part: 'f', q: `Current in the ${Ra} Ω at $0^+$:`, o: nopts(ia, [(i0 * Ra) / (Ra + Rb), i0, i0 / 2], 'A'), w: `Current divider: the other resistor over the sum, $\\tfrac{${Rb}}{${Ra + Rb}}$ of it.`, line: `$i_{${Ra}\\Omega}(0^+) = ${m3(i0)} \\cdot \\tfrac{${Rb}}{${Ra + Rb}} = ${f3(ia)}$ A` },
    { part: 'g', q: 'Energy the resistors take in all:', o: nopts(W, [2 * W, W / 2, (Lm / 1000) * i0], 'J'), w: 'Natural response: all of the stored energy ends as heat.', line: `<b>$w = \\tfrac12(${Lm / 1000})(${m3(i0)})^2 = ${f3(W)}$ J</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Switch opens on an RL', again: true, fig, steps };
});

/* ---- 03 What τ does: the same loop with L doubled, and with R doubled ---- */
const TC = [ // [label, tau ms, final A, on]
  ['20 mH, 4 Ω', 5, 3, true], ['40 mH, 4 Ω', 10, 3, false], ['20 mH, 8 Ω', 2.5, 1.5, false]];
const Tpre = 0.3, Tk = 6, Tdur = Tpre + 30 / Tk;
const ttc = (t) => Math.max(0, (t - Tpre) * Tk);
function tauFig(t, ghost = true) {
  const x0 = 40, y0 = 20, w = 290, h = 190, X = (c) => x0 + (c / 30) * w, Y = gy(y0, h, 0, 3.4), c = ttc(t);
  let s = line(x0, y0, x0, y0 + h, { w: 1 }) + line(x0, y0 + h, x0 + w, y0 + h, { w: 1 });
  for (let k = 1; k <= 6; k++) s += line(X(5 * k), y0 + h, X(5 * k), y0 + h + 4, { w: 1 }) + txt(X(5 * k), y0 + h + 16, k === 1 ? '5 ms' : String(5 * k), { size: 10, c: '#777' });
  for (const v of [1.5, 3]) s += line(x0 - 4, Y(v), x0, Y(v), { w: 1 }) + txt(x0 - 7, Y(v) + 4, v + ' A', { a: 'end', size: 10, c: '#777' });
  s += txt(x0 + 4, y0 + 2, sb('i', 'L'), { a: 'start', size: 12, it: true });
  /* the 63%, 86%, 95%, 99% marks on the first curve, as it passes them */
  [[1, '63%'], [2, '86%'], [3, '95%'], [5, '99%']].forEach(([n, lab]) => { if (c >= 5 * n || ghost) { const yy = Y(3 * (1 - Math.exp(-n))); s += line(X(5 * n), yy, X(5 * n), y0 + h, { c: '#D3D3D3', dash: '2 3' }) + (c >= 5 * n && ghost ? txt(X(5 * n) + 3, y0 + h - 6, lab, { a: 'start', size: 10, c: CO }) : ''); } });
  TC.forEach(([lab, tau, If, on], j) => {
    const f = fo(0, If, tau), pts = (a, b) => { const P = []; for (let k = 0; k <= 120; k++) { const cc = a + ((b - a) * k) / 120; P.push([X(cc), Y(f(cc))]); } return P; };
    const path = (P) => 'M' + P.map(([a, b]) => N1(a) + ' ' + N1(b)).join('L');
    if (ghost) s += `<path d="${path(pts(0, 30))}" fill="none" stroke="#E0E0E0" stroke-width="1.4"/>`;
    if (c > 0) s += `<path d="${path(pts(0, c))}" fill="none" stroke="${on ? CO : j === 1 ? '#111' : '#8A8A8A'}" stroke-width="${on ? 2.6 : 1.8}"${j === 2 ? ' stroke-dasharray="5 3"' : ''}/>`;
    s += ball(X(c), Y(f(c)), on ? 6 : 5, on);
    const ly = 150 + 17 * j; // the key, in the empty corner under the curves
    s += `<path d="M206 ${ly}H230" stroke="${on ? CO : j === 1 ? '#111' : '#8A8A8A'}" stroke-width="${on ? 2.6 : 1.8}"${j === 2 ? ' stroke-dasharray="5 3"' : ''}/>` + txt(236, ly + 4, lab, { a: 'start', size: 11, c: on ? CO : j === 1 ? '#111' : '#666' });
  });
  return svg(s, 360, 236, 'Three RL step responses: the original, with L doubled, and with R doubled');
}
const TA_W = (ghost = true) => ({ dur: Tdur, draw: (t) => tauFig(t, ghost),
  read: (t) => { const c = ttc(t); return [['t', fx(c, 1) + ' ms'], ['20 mH, 4 Ω', A(fo(0, 3, 5)(c))], ['40 mH', A(fo(0, 3, 10)(c))], ['8 Ω', A(fo(0, 1.5, 2.5)(c))]]; },
  cap: (t) => { const c = ttc(t); return c < 2 ? '12 V each time. Same start, 0 A.' : c < 12 ? 'Double R: τ halves, but it heads for half the current.' : c < 26 ? 'Double L: τ doubles, same 3 A in the end.' : 'After 5τ a response is done (99.3%).'; } });
const TA_P = () => { const W = quiet(TA_W(false)); return { title: 'What τ does', scene: W, steps: [
  { q: 'Same 12 V and 4 Ω, L doubled to 40 mH. τ…', o: ['doubles: 10 ms', 'halves: 2.5 ms', 'stays 5 ms'], w: '$\\tau = L/R$: L on top.', at: 0 },
  { q: 'And where does it end?', o: ['3 A, the same', '1.5 A', '6 A'], w: 'At dc L is a wire whatever its size: $i = V/R$.', at: 0 },
  { q: 'Now R doubled to 8 Ω instead. Which is true?', o: ['τ halves and the final current halves', 'τ doubles, same final current', 'τ halves, same final current'], w: 'R is underneath in L/R, and in V/R.', at: 0, to: Tdur },
  { q: 'At $t = 3\\tau$ a response has gone…', o: ['95% of the way', '63% of the way', 'all the way'], w: '$1 - e^{-3} = 0.950$. $e^{-1} = 0.368$, $e^{-2} = 0.135$, $e^{-3} = 0.050$.', at: Tdur },
  { q: 'Call it done after about…', o: ['5τ (99.3%)', 'τ', '2τ'], w: '$e^{-5} = 0.0067$: under 1% left.', at: Tdur },
] }; };
/* Your turn: an exam-style Thévenin: source, R1, R2 across, then R3 to the inductor */
function thevCirc({ V, R1, R2, R3, L, closed }) {
  let s = wire([[30, 50], [30, 26], [42, 26]]) + wire([[88, 26], [100, 26]]) + wire([[150, 26], [184, 26]]) + wire([[250, 26], [300, 26], [300, 40]]);
  s += wire([[170, 26], [170, 40]]) + wire([[170, 104], [170, 118]]) + wire([[300, 104], [300, 118], [30, 118], [30, 94]]);
  s += bat(30, 50, 94, V + ' V', { right: true }) + sw(42, 26, 88, 26, closed, 't = 0', { hot: closed }) + res(100, 26, 150, 26, sb('R', '1', ' = ' + R1 + ' Ω')) + res(170, 40, 170, 104, sb('R', '2', ' = ' + R2 + ' Ω'), { side: 1 });
  s += res(184, 26, 250, 26, sb('R', '3', ' = ' + R3 + ' Ω')) + ind(300, 40, 300, 104, L + ' mH', { side: -1 }) + node(170, 26) + node(170, 118);
  s += arr(316, 56, 316, 88, { c: CO, w: 1.6 }) + txt(322, 76, IL, { a: 'start', size: 12, c: CO, it: true });
  return s;
}
const TA_T = () => retry(() => {
  const [R1, R2] = pick([[6, 3], [4, 4], [12, 6], [6, 12], [10, 10], [3, 6], [8, 8], [20, 5], [12, 4]]);
  const R3 = pick([1, 2, 3, 4, 5, 6, 8, 10]), Vs = pick([12, 18, 24, 30, 36, 48]), Lm = pick([10, 20, 30, 40, 60, 80]);
  const Rth = R3 + par(R1, R2), Vth = (Vs * R2) / (R1 + R2), If = Vth / Rth, tau = Lm / Rth, iT = If * (1 - Math.exp(-1));
  if (tau < 1 || tau > 40) return null;
  const fig = (k) => svg(thevCirc({ V: Vs, R1, R2, R3, L: Lm, closed: true }) + (k >= 2 ? txt(30, 150, sb('R', 'Th', ' = ' + f3(Rth) + ' Ω')) .replace('text-anchor="middle"', 'text-anchor="start"') : '') + (k >= 3 ? txt(200, 150, 'τ = ' + f3(tau) + ' ms', { a: 'start', size: 12, c: CO }) : ''), 360, 162);
  const steps = [
    { part: 'a', q: `The inductor is empty and the switch closes at t = 0. To find τ, look in from L's terminals with the source…`, o: ['off: a wire', 'off: an open circuit', 'left on'], w: 'A voltage source switched off is a short. (A current source would be an open.)' },
    { part: 'b', q: '$R_{Th}$ seen by the inductor:', o: nopts(Rth, [R1 + R2 + R3, R3, par(R1, R2), R1 + R3], 'Ω'), w: '$R_1 \\parallel R_2$ (the source is a wire), then $R_3$ in series.', line: `$R_{Th} = ${R1} \\parallel ${R2} + ${R3} = ${f3(Rth)}\\,\\Omega$` },
    { part: 'c', q: '$\\tau$ =', o: nopts(tau, [Lm / (R1 + R2 + R3), Lm / R3, Lm * Rth], 'ms'), w: '$L/R_{Th}$.', line: `$\\tau = ${Lm}/${m3(Rth)} = ${f3(tau)}$ ms` },
    { part: 'd', q: '$i_L(\\infty)$ =', o: nopts(If, [Vs / Rth, Vs / (R1 + R3), Vth / R3], 'A'), w: `L is a wire. The Thévenin voltage is the divider $${Vs}\\cdot\\tfrac{${R2}}{${R1 + R2}}$, then over $R_{Th}$.`, line: `$i_L(\\infty) = \\dfrac{v_{Th}}{R_{Th}} = \\dfrac{${m3(Vth)}}{${m3(Rth)}} = ${f3(If)}$ A` },
    { part: 'e', q: 'At $t = \\tau$, $i_L$ =', o: nopts(iT, [If * Math.exp(-1), If / 2, If], 'A'), w: '$1 - e^{-1} = 0.632$ of the final value.', line: `<b>$i_L(\\tau) = ${f3(If)}(1 - e^{-1}) = ${f3(iT)}$ A</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Find R_Th, then τ', again: true, fig, steps };
});

/* ---- 04 Two switchings: a switch shorts R2 at 0 and opens again at t1 (each switching starts a fresh problem) ---- */
const SW = { V: 12, R1: 2, R2: 4, L: 30 }, S0 = SW.V / (SW.R1 + SW.R2), Sf1 = SW.V / SW.R1, St1 = SW.L / SW.R1, Sf2 = S0, St2 = SW.L / (SW.R1 + SW.R2);
const St = 15, Si1 = fo(S0, Sf1, St1)(St); // t1 = 15 ms, i(t1) = 4.53 A
const Spre = 0.6, Sk = 8, Sdur = Spre + 40 / Sk;
const stc = (t) => (t - Spre) * Sk;
const si = (t) => { const c = stc(t); return c < 0 ? S0 : c < St ? fo(S0, Sf1, St1)(c) : fo(Si1, Sf2, St2)(c - St); };
const sv = (t) => { const c = stc(t), i = si(t); return c < 0 ? 0 : c < St ? SW.V - SW.R1 * i : SW.V - (SW.R1 + SW.R2) * i; };
const sq = (c) => (c < 0 ? S0 * c : c < St ? foInt(S0, Sf1, St1)(c) : foInt(S0, Sf1, St1)(St) + foInt(Si1, Sf2, St2)(c - St));
function twoCirc({ V, R1, R2, L, shut, i = 0, q = 0, vL = '', e = 0, labs = true, hot = false }) {
  let s = wire([[40, 75], [40, 50], [58, 50]]) + wire([[118, 50], [150, 50]]) + wire([[220, 50], [290, 50], [290, 64]]) + wire([[290, 126], [290, 140], [40, 140], [40, 115]]);
  s += wire([[140, 50], [140, 20], [160, 20]]) + wire([[210, 20], [230, 20], [230, 50]]) + node(140, 50) + node(230, 50);
  s += bat(40, 75, 115, labs ? V + ' V' : '', { right: true }) + res(58, 50, 118, 50, labs ? R1 + ' Ω' : '') + res(150, 50, 220, 50, labs ? R2 + ' Ω' : '', { dead: shut });
  s += sw(160, 20, 210, 20, shut, '', { hot }) + txt(220, 13, 'S', { a: 'start', size: 12, c: hot ? CO : '#777', it: true });
  s += ind(290, 64, 290, 126, labs ? L + ' mH' : '', { e, side: 1 });
  if (vL !== '') s += pm(272, 64, 126, VL, vL, { a: 'end' });
  const P = shut ? [[40, 75], [40, 50], [140, 50], [140, 20], [230, 20], [230, 50], [290, 50], [290, 140], [40, 140], [40, 115]] : [[40, 75], [40, 50], [290, 50], [290, 140], [40, 140], [40, 115]];
  s += flow(P, q, i, { k: 1.6 });
  return s;
}
function twoFig(t, ghost = true) {
  const c = stc(t), i = si(t), v = sv(t), shut = c >= 0 && c < St, hot = Math.abs(c) < 3 || Math.abs(c - St) < 3;
  let s = twoCirc({ ...SW, shut, i, q: sq(c), vL: ghost ? V(v) : '', e: (i / Sf1) ** 2, hot });
  const X = gx(30, 140, Sdur), Xv = gx(204, 140, Sdur), a = Spre, b = Spre + St / Sk;
  let ex = vmark(X(a), 166, 96, '0') + vmark(X(b), 166, 96, sb('t', '1')) + vmark(Xv(a), 166, 96, '') + vmark(Xv(b), 166, 96, '');
  s += graphs(t, Sdur, si, [0, 6.6], sv, [-17, 10], { ghost, extra: ex });
  return svg(s, 360, 290, 'A switch shorts one resistor, then opens again; the inductor current rises, then falls');
}
const TW_W = (ghost = true) => ({ dur: Sdur, draw: (t) => twoFig(t, ghost),
  read: (t) => [['t', tms(stc(t))], ['i<sub>L</sub>', A(si(t))], ['v<sub>L</sub>', V(sv(t))]],
  cap: (t) => { const c = stc(t); return c < 0 ? 'S open a long time: 12/(2 + 4) = 2 A.' : c < St ? 'S shorts the 4 Ω: heading for 6 A with τ₁ = 30/2 = 15 ms.' : c < St + 2 ? 'S opens at t₁ = 15 ms. The current holds 4.53 A; the inductor voltage jumps to −15.2 V.' : 'Back toward 2 A, now with τ₂ = 30/6 = 5 ms.'; } });
const TW_P = () => { const W = quiet(TW_W(false)), a = Spre, b = Spre + St / Sk; return { title: 'Two switchings', scene: W, steps: [
  { q: 'S has been open a long time. $i_L(0^-)$ =', o: ['2 A: 12/(2 + 4)', '6 A: 12/2', '0 A'], w: 'L is a wire at dc; the 2 Ω and 4 Ω are in series.', at: a - 0.3 },
  { q: 'S closes and shorts the 4 Ω. $i_L(0^+)$ =', o: ['still 2 A', '6 A', '0 A'], w: 'Continuity again. What changes at once is $v_L$: $12 - 2(2) = 8$ V.', at: a - 0.3, to: a + 0.15 },
  { q: 'It heads for…', o: ['6 A with τ₁ = 30/2 = 15 ms', '6 A with τ₁ = 30/6 = 5 ms', '2 A with τ₁ = 15 ms'], w: 'With the 4 Ω shorted, L sees only the 2 Ω: final $12/2 = 6$ A, $\\tau = L/2\\,\\Omega$.', at: a + 0.15, to: b - 0.02 },
  { q: 'At $t_1$ = 15 ms (one τ₁) S opens again. $i_L(t_1^+)$ =', o: ['4.53 A: where it got to', '6 A', '2 A'], w: '$6 + (2 - 6)e^{-1} = 4.53$ A. The value reached at $t_1$ is the new start.', at: b - 0.02, to: b + 0.1 },
  { q: 'From $t_1$ on, $i_L$ falls to…', o: ['2 A with τ₂ = 5 ms', '0 A with τ₂ = 5 ms', '2 A with τ₂ = 15 ms'], w: 'Back in series with 6 Ω: final 2 A, τ₂ = 30/6 = 5 ms. $i_L = 2 + 2.53e^{-(t - t_1)/5\\text{ ms}}$ A.', at: b + 0.1, to: Sdur },
] }; };
const TW_T = () => retry(() => {
  const Vs = pick([12, 18, 24, 30, 36]), R1 = pick([2, 3, 4, 5, 6]), R2 = pick([2, 4, 6, 8, 10, 12]), Lm = pick([20, 30, 40, 60]), m = pick([0.5, 1, 2]);
  const i0 = Vs / (R1 + R2), f1 = Vs / R1, t1v = Lm / R1, t1 = m * t1v, i1 = f1 + (i0 - f1) * Math.exp(-m), t2v = Lm / (R1 + R2);
  if (t1v > 40 || f1 > 15 || R1 === R2) return null;
  const fig = (k) => svg(twoCirc({ V: Vs, R1, R2, L: Lm, shut: k >= 1 && k < 3 }), 360, 150);
  const steps = [
    { part: 'a', q: `S (across the ${R2} Ω) has been open a long time. $i_L(0^-)$ =`, o: nopts(i0, [f1, Vs / R2, 0], 'A'), w: 'L is a wire at dc: both resistors in series.', line: `$i_L(0^-) = ${Vs}/(${R1} + ${R2}) = ${f3(i0)}$ A` },
    { part: 'b', q: `S closes at 0, shorting the ${R2} Ω. $i_L$ heads for…`, o: nopts(f1, [i0, Vs / R2, 2 * i0], 'A'), w: `Only the ${R1} Ω is left.`, line: `$i_L(\\infty) = ${Vs}/${R1} = ${f3(f1)}$ A` },
    { part: 'c', q: '… with $\\tau_1$ =', o: nopts(t1v, [t2v, Lm / R2, Lm * R1], 'ms'), w: 'L over what it sees now.', line: `$\\tau_1 = ${Lm}/${R1} = ${f3(t1v)}$ ms` },
    { part: 'd', q: `S opens again at $t_1 = ${f3(t1)}$ ms. $i_L(t_1^+)$ =`, o: nopts(i1, [f1, i0, f1 * (1 - Math.exp(-m)), i0 * Math.exp(-m)], 'A'), w: 'Evaluate the first piece at $t_1$; the current carries over.', line: `$i_L(t_1) = ${m3(f1)} + (${m3(i0)} - ${m3(f1)})e^{-${m}} = ${f3(i1)}$ A` },
    { part: 'e', q: 'After $t_1$, the time constant is…', o: nopts(t2v, [t1v, Lm / R2], 'ms', 3), w: 'Both resistors in series again.', line: `$\\tau_2 = ${Lm}/${R1 + R2} = ${f3(t2v)}$ ms` },
    { part: 'f', q: 'So for $t \\ge t_1$:', o: [`$i_L = ${f3(i0)} + ${f3(i1 - i0)}e^{-(t - t_1)/${f3(t2v)}}$ A`, `$i_L = ${f3(i0)} + ${f3(i1 - i0)}e^{-t/${f3(t2v)}}$ A`, `$i_L = ${f3(f1)} + ${f3(i1 - f1)}e^{-(t - t_1)/${f3(t2v)}}$ A`, `$i_L = ${f3(i0)} + ${f3(i1 - i0)}e^{-(t - t_1)/${f3(t1v)}}$ A`], w: 'A fresh problem from $t_1$: start $i_L(t_1)$, end $i_L(\\infty)$, its own τ, and the clock shifted by $t_1$.', line: `<b>$i_L = ${f3(i0)} + ${f3(i1 - i0)}e^{-(t - ${f3(t1)})/${f3(t2v)}}$ A, $t \\ge t_1$</b>` },
  ];
  if (steps.some((s) => !s.o)) return null;
  return { title: 'Two switchings', again: true, fig, steps };
});

const LAB = { key: 'e100rl', title: 'RL circuits', plates: [
  { id: 'rise', title: 'The current rises', watch: RI_W, predict: RI_P, turn: RI_T },
  { id: 'decay', title: 'The switch opens', watch: DE_W, predict: DE_P, turn: DE_T },
  { id: 'tau', title: 'What τ does', watch: TA_W, predict: TA_P, turn: TA_T },
  { id: 'twice', title: 'Two switchings', watch: TW_W, predict: TW_P, turn: TW_T },
] };

/* ---- Exam problems: the paper's own wording and numbers first, then new numbers ---- */
/* Problem 2 · An inductor and an opening switch (exam-first-order, Nilsson 7.1) · 13 marks */
function p2fig(st, { I, R1, R2, R3, L, v, iL, i1, i3, Req, va, vb }) {
  const dc = st === 'dc', on = st === 'given' || dc, after = st === 'off' || st === 'zero' || st === 'energy';
  const yT = 40, yB = 140;
  let s = wire([[24, 54], [24, yT], [96, yT]]) + wire([[150, yT], [184, yT]]) + wire([[250, yT], [300, yT], [300, 58]]) + wire([[300, 122], [300, yB], [24, yB], [24, 126]]);
  s += wire([[80, yT], [80, 58]]) + wire([[80, 122], [80, yB]]) + wire([[170, yT], [170, 58]]) + wire([[170, 122], [170, yB]]);
  s += isrc(24, 54, 126, I + ' A', { side: 1 });
  s += res(80, 58, 80, 122, sb('R', '1', ' ' + R1 + ' Ω'), { side: 1 });
  s += sw(96, yT, 150, yT, on, after ? 'open' : dc ? '' : 'opens at t = 0', { hot: st === 'off' || st === 'zero' });
  s += txt(98, 22, '+', { size: 12, c: '#777' }) + txt(123, 22, sb('v', 'sw'), { size: 12, c: '#777', it: true }) + txt(148, 22, '−', { size: 13, c: '#777' });
  s += res(170, 58, 170, 122, sb('R', '3', ' ' + R3 + ' Ω'), { side: 1 });
  s += res(184, yT, 250, yT, sb('R', '2', ' ' + R2 + ' Ω'));
  s += node(80, yT) + node(80, yB) + node(170, yT) + node(170, yB) + txt(80, yT - 8, 'a', { size: 12, it: true }) + txt(170, yT - 8, 'b', { size: 12, it: true });
  if (dc) s += wire([[300, 58], [300, 122]], { c: CO, w: 3.2 }) + txt(288, 94, 'L = wire', { a: 'end', size: 12, c: CO });
  else if (st === 'zero') s += isrc(300, 58, 122, f3(iL) + ' A', { down: true, hot: true, side: -1 });
  else s += ind(300, 58, 300, 122, L + ' mH', { side: -1, e: st === 'energy' ? 1 : 0 });
  if (st === 'given' || st === 'energy') s += arr(316, 74, 316, 104, { c: CO, w: 1.6 }) + txt(322, 93, IL, { a: 'start', size: 12, c: CO, it: true });
  if (dc) {
    s += txt(92, 154, '↓ ' + f3(i1) + ' A', { a: 'start', size: 11, c: CO }) + txt(182, 154, '↓ ' + f3(i3) + ' A', { a: 'start', size: 11, c: CO }) + txt(306, 154, '↓ ' + f3(iL) + ' A', { a: 'start', size: 11, c: CO });
    s += txt(217, 64, 'v = ' + f3(v) + ' V', { size: 12, c: CO });
  }
  if (st === 'off') s += arr(352, 90, 320, 90, { c: CO, w: 1.8 }) + txt(352, 112, 'looks in', { a: 'end', size: 11, c: CO }) + txt(217, 64, sb('R', '2', ' + ') + sb('R', '3', ' = ' + f3(Req) + ' Ω'), { size: 12, c: CO });
  if (st === 'zero') s += txt(92, 154, sb('v', 'a', ' = ' + f3(va) + ' V'), { a: 'start', size: 11, c: CO }) + txt(182, 154, sb('v', 'b', ' = ' + f3(vb) + ' V'), { a: 'start', size: 11, c: CO });
  if (st === 'energy') s += txt(200, 156, '½Li² → heat in R₂ and R₃', { size: 12, c: CO });
  return svg(s, 360, 162, 'The circuit of Problem 2 in its present state');
}
function p2(fresh) {
  let P = { I: 12, R1: 6, R2: 4, R3: 12, L: 80 };
  if (fresh) P = retry(() => { const q = { I: pick([6, 8, 9, 10, 12, 15, 18]), R1: pick([3, 4, 6, 8, 12]), R2: pick([2, 3, 4, 6, 8]), R3: pick([4, 6, 8, 12, 16]), L: pick([20, 40, 50, 60, 80, 100]) }; const tau = q.L / (q.R2 + q.R3); return tau >= 1 && tau <= 20 && new Set([q.R1, q.R2, q.R3]).size === 3 ? q : null; });
  const { I, R1, R2, R3, L } = P, G = 1 / R1 + 1 / R3 + 1 / R2, v = I / G, iL = v / R2, i1 = v / R1, i3 = v / R3;
  const Req = R2 + R3, tau = L / Req, k = 1000 / tau, va = I * R1, vb = -R3 * iL, w0 = 0.5 * (L / 1000) * iL * iL, W2 = (w0 * R2) / Req, W3 = (w0 * R3) / Req;
  const F = { ...P, v, iL, i1, i3, Req, va, vb };
  const ks = f3(k), e = `e^{-${ks}t}`;
  const steps = [
    { part: 'a', q: 'Closed a long time. Draw the circuit at $t < 0$ first, with the inductor as…', o: ['a wire: dc', 'an open circuit', `a ${f3(iL)} A source`], w: 'At dc, $v_L = L\\,di/dt = 0$: the inductor is a short.', state: 'given', after: 'dc' },
    { part: 'a', q: `Node voltage $v$: ${I} A into $R_1$, $R_3$ and $R_2$ side by side.`, o: nopts(v, [I * R1, I * R2, I / (1 / R1 + 1 / R3), I * Req], 'V'), w: 'One node equation, all three branches to ground.', line: `$v\\left(\\tfrac1{${R1}} + \\tfrac1{${R3}} + \\tfrac1{${R2}}\\right) = ${I} \\Rightarrow v = ${f3(v)}$ V`, state: 'dc' },
    { part: 'a', q: '$i_L(0^-)$, $i_{R1}$ and $i_{R3}$:', o: [`${f3(iL)} A, ${f3(i1)} A, ${f3(i3)} A`, `${f3(i1)} A, ${f3(iL)} A, ${f3(i3)} A`, `${f3(I)} A, 0, 0`, `${f3(I / 3)} A each`], w: `Each is $v$ over its resistor. Check: they add to ${I} A.`, line: `$i_L(0^-) = ${m3(v)}/${R2} = ${f3(iL)}$ A, $i_{R1} = ${f3(i1)}$ A, $i_{R3} = ${f3(i3)}$ A`, state: 'dc' },
    { part: 'b', q: 'For $t > 0$ the inductor sees…', o: [`$R_2 + R_3 = ${f3(Req)}\\,\\Omega$`, `$R_1 + R_2 + R_3 = ${f3(R1 + Req)}\\,\\Omega$`, `$R_2 + R_1 \\parallel R_3 = ${f3(R2 + par(R1, R3))}\\,\\Omega$`], w: 'The open switch cuts off the source and $R_1$. The loop is L, $R_2$, $R_3$ in series.', line: `$R = R_2 + R_3 = ${f3(Req)}\\,\\Omega$ ($R_1$ is cut off)`, state: 'off' },
    { part: 'b', q: '$\\tau$ =', o: nopts(tau, [L / (R1 + Req), L / (R2 + par(R1, R3)), L * Req], 'ms'), w: '$L/R$.', line: `$\\tau = ${L}\\text{ mH}/${f3(Req)}\\,\\Omega = ${f3(tau)}$ ms, $1/\\tau = ${ks}\\text{ s}^{-1}$`, state: 'off' },
    { part: 'c', q: '$i_L(0^+)$ and $i_L(\\infty)$:', o: [`${f3(iL)} A and 0`, `0 and ${f3(iL)} A`, `${f3(iL)} A and ${f3(iL)} A`], w: 'Continuity at $0^+$; no source in its loop afterwards, so it dies away.', state: 'given', after: 'zero' },
    { part: 'c', q: 'So $i_L(t)$ =', o: [`$${f3(iL)}${e}$ A`, `$${f3(iL)}(1 - ${e})$ A`, `$${f3(iL)}e^{-${f3(tau)}t}$ A`], w: 'Natural response: $i_L(0^+)e^{-t/\\tau}$. With t in seconds the rate is $1/\\tau$.', line: `$i_L(t) = ${f3(iL)}${e}$ A, $t \\ge 0$`, state: 'zero' },
    { part: 'd', q: '$v_{sw}(0^-)$ =', o: ['0: the switch is closed', `${f3(v)} V`, `${f3(va)} V`], w: 'A closed switch is a wire: no voltage across it.', line: '$v_{sw}(0^-) = 0$', state: 'given' },
    { part: 'd', q: 'For $t > 0$, $v_a$ =', o: nopts(va, [v, 0, I * (R1 + Req)], 'V'), w: `The source now drives $R_1$ alone: ${I} × ${R1}.`, line: `$v_a = ${I}(${R1}) = ${f3(va)}$ V`, state: 'zero' },
    { part: 'd', q: 'and $v_b$ =', o: [`$-${R3}\\,i_L = ${m3(vb)}${e}$ V`, `$+${R3}\\,i_L = ${m3(-vb)}${e}$ V`, `$-${R2}\\,i_L = ${m3(-R2 * iL)}${e}$ V`], w: '$i_L$ goes down through L and comes back up through $R_3$, so b sits below ground.', line: `$v_b = -${R3}\\,i_L = ${m3(vb)}${e}$ V`, state: 'zero' },
    { part: 'd', q: 'So $v_{sw} = v_a - v_b$ starts at… and settles to…', o: [`${f3(va - vb)} V, settling to ${f3(va)} V`, `${f3(va)} V, settling to 0`, `0, rising to ${f3(va)} V`, `${f3(va + vb)} V, settling to ${f3(va)} V`], w: 'At $0^+$ the two add; then $v_b$ dies away. The largest value is at $0^+$.', line: `$v_{sw} = ${f3(va)} + ${f3(-vb)}${e}$ V: ${f3(va - vb)} V at $0^+$, ${f3(va)} V final`, state: 'zero' },
    { part: 'e', q: 'Energy in L at $t = 0$:', o: nopts(w0, [2 * w0, w0 / 2, (L / 1000) * iL], 'J'), w: '$\\tfrac12Li^2$.', line: `$w(0) = \\tfrac12(${L / 1000})(${m3(iL)})^2 = ${f3(w0)}$ J`, state: 'energy' },
    { part: 'e', q: 'How do $R_2$ and $R_3$ share it?', o: [`${f3(W2)} J and ${f3(W3)} J`, `${f3(W3)} J and ${f3(W2)} J`, `${f3(w0 / 2)} J each`], w: `Same current in both (series), so in the ratio of R: ${R2} : ${R3}.`, line: `<b>$W_{R2} = ${f3(W2)}$ J, $W_{R3} = ${f3(W3)}$ J, total ${f3(W2 + W3)} J = $w(0)$</b>`, state: 'energy' },
  ];
  return { marks: 13, fig: (st) => p2fig(st, F), steps,
    states: { given: 'As drawn', dc: 't < 0 · dc: L is a wire', off: 't > 0 · look in from L', zero: 't = 0⁺ · L holds its current', energy: 'Where the energy goes' },
    text: `The switch between nodes $a$ and $b$ has been closed for a long time and opens at $t = 0$. $v_{sw}$ is the voltage across the switch, $+$ on the $a$ side. ${I} A, $R_1 = ${R1}\\,\\Omega$, $R_2 = ${R2}\\,\\Omega$, $R_3 = ${R3}\\,\\Omega$, $L = ${L}$ mH.`,
    parts: [['a', 3, 'Find $i_L(0^-)$ and the currents in $R_1$ and $R_3$ at $t = 0^-$.'], ['b', 2, 'Find the time constant for $t > 0$.'], ['c', 2, 'Find $i_L(t)$ for $t \\ge 0$.'], ['d', 3, 'Find $v_{sw}(0^-)$, $v_{sw}(0^+)$ and $v_{sw}(t)$. When is it largest, and what does it settle to?'], ['e', 3, 'Energy dissipated in $R_2$ and in $R_3$ for $t > 0$. Check the total.']],
    trap: "$R_1$ is not in $\\tau$: once the switch opens, the inductor's loop no longer reaches it, yet the source still sets $v_a$ on the other side of the switch. That is why $v_{sw}$ is largest at $0^+$." };
}
LAB.exams = [{ id: 'p2', src: 'P2', title: 'An inductor and an opening switch', make: p2 }];
