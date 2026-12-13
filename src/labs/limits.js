/* MATH-195 · Limits (HW1, Ex 1–15, 17–20). A bead slides in from both sides, the numbers close in, then you do the
   algebra by typing: values (fractions, roots, ∞, −∞, does not exist) and cancelled expressions. */

/* ---- 01 The hole: 0/0 (HW1 Ex 3) ---- */
const fH = (x) => (x * x + 6 * x + 5) / (x * x - 3 * x - 4);
const HOLE = { xr: [-5, 2.5], yr: [-5.5, 1.5], xt: 1, yt: 1 };
function holeFig(t) {
  const s = Math.min(1, t / 5), xl = toward(-1, -1, s, 3.6), xR = toward(-1, 1, s, 3.2), end = t >= 5;
  const G = gp({ ...HOLE, fs: [{ f: fH }], holes: [[-1, -0.8]], beads: [[xl, fH(xl)], [xR, fH(xR)]], guides: end ? [[-1, -0.8, '−0.8']] : [], marks: [[-1, end ? '' : '−1']] });
  return svg(G.s, 360, 214, 'The graph of (x² + 6x + 5)/(x² − 3x − 4) with a hole at x = −1; two beads slide in from both sides');
}
const HO_W = () => ({ dur: 6, draw: holeFig,
  read: (t) => { const s = Math.min(1, t / 5), a = toward(-1, -1, s, 3.6), b = toward(-1, 1, s, 3.2); return [['x from left', fx(a, 3)], ['f(x)', f3(fH(a))], ['x from right', fx(b, 3)], ['f(x)', f3(fH(b))]]; },
  cap: (t) => (t < 1 ? 'Put x = −1 in: 0/0. That tells you nothing yet.' : t < 5 ? 'Slide in from both sides: f(x) closes in on one height.' : 'Both sides head for −0.8. That is the limit, though f(−1) has no value: a hole.') });
const HO_P = () => ({ title: 'The hole', scene: HO_W(), steps: [
  { q: 'Put $x = -1$ into the top, $x^2 + 6x + 5$:', num: { v: 0, miss: [[12, 'zero0', '$(-1)^2 = +1$ and $6(-1) = -6$: $1 - 6 + 5$.']] }, w: '$1 - 6 + 5 = 0$. The bottom is $1 + 3 - 4 = 0$ too.', at: 0 },
  { q: 'Top 0, bottom 0. So the limit…', o: ['is not known yet: factor first', 'is 0', 'does not exist'], g: { 1: 'zero0', 2: 'zero0' }, w: '$\\tfrac00$ is a signal, not an answer: top and bottom share a factor.', at: 0, to: 5 },
  { q: 'Both beads close in on one height. Type it:', num: { v: -0.8, keys: true, miss: [[0, 'zero0', '0 was only the top. Watch where the beads end up.'], [0.8, null, 'Sign: the beads are below the x-axis.']] }, w: '$-0.8 = -\\tfrac45$. Factor: $\\dfrac{(x+1)(x+5)}{(x+1)(x-4)} = \\dfrac{x+5}{x-4} \\to \\dfrac{4}{-5}$.', at: 5 },
  { q: 'And the value $f(-1)$ itself?', num: { v: 'dne', chips: true, miss: [[-0.8, 'hole', 'That is the limit. At $x = -1$ the formula gives $\\tfrac00$: no value, a hole.']] }, w: 'No value at $-1$. The limit only cares what happens near the point, not at it.', at: 6 },
] });
/* (x − a)(x − b) / ((x − a)(x − c)), multiplied out */
const holeCase = () => retry(() => { const a = R(-4, 4), b = R(-5, 5), c = R(-5, 5); if (a === 0 || new Set([a, b, c]).size < 3 || a === -b || a === -c) return null; const L = (a - b) / (a - c); return Math.abs(L) > 6 ? null : { a, b, c, L, top: [1, -(a + b), a * b], bot: [1, -(a + c), a * c] }; });
const holeGraph = (H, k) => { const f = (x) => polyF(H.top)(x) / polyF(H.bot)(x), lo = Math.floor(H.L) - 5; return svg(gp({ xr: [H.a - 4, H.a + 4], yr: [lo, lo + 10], fs: k >= 1 ? [{ f }] : [], holes: k >= 3 ? [[H.a, H.L]] : [], vas: [H.c], marks: [[H.a, String(H.a)]], guides: k >= 4 ? [[H.a, H.L, '']] : [], xt: 2, yt: 2 }).s, 360, 214); };
const HO_T = () => { const H = holeCase(), ex = `\\lim_{x \\to ${H.a}} \\dfrac{${polyTeX(H.top)}}{${polyTeX(H.bot)}}`; const Lt = frac(H.a - H.b, H.a - H.c);
  return { title: 'Factor and cancel', again: true, fig: (k) => holeGraph(H, k), steps: [
    { q: `$${ex}$. Put $x = ${H.a}$ into the top:`, num: { v: 0, miss: [[polyF(H.top)(-H.a), 'zero0', `Put in $${H.a}$, not $${-H.a}$.`]] }, w: 'Top and bottom are both 0.', line: `$x = ${H.a}$: $\\tfrac00$, so factor` },
    { q: 'Which factor do top and bottom share?', expr: { f: `x-(${H.a})`, ph: 'the shared factor', miss: [[`x+(${H.a})`, 'factor', `$x = ${H.a}$ makes the factor 0, so it is $x ${H.a < 0 ? '+ ' + -H.a : '- ' + H.a}$.`]] }, w: `It is 0 at $x = ${H.a}$.` },
    { q: 'Cancel it. What is left?', expr: { f: `(x-(${H.b}))/(x-(${H.c}))`, ph: 'the fraction left', miss: [[`(${-(H.a + H.b)}x+(${H.a * H.b}))/(${-(H.a + H.c)}x+(${H.a * H.c}))`, 'cancel', 'You cancelled the $x^2$ terms. Only a factor (a bracket multiplying everything) can cancel.'], [`(x-(${H.c}))/(x-(${H.b}))`, null, 'Upside down: the top keeps the top’s factor.']] }, w: 'Factor both, cancel the common bracket.', line: `$= \\lim_{x \\to ${H.a}} \\dfrac{${polyTeX([1, -H.b])}}{${polyTeX([1, -H.c])}}$` },
    { q: `Now let $x \\to ${H.a}$:`, num: { v: H.L, keys: true, miss: [[0, 'zero0', 'After cancelling the top is not 0 any more.'], ['dne', 'zero0', 'After cancelling, the bottom is not 0 at this point: the limit exists.'], [(-H.a - H.b) / (-H.a - H.c), null, `Put in $${H.a}$, not $${-H.a}$.`]] }, w: `$\\dfrac{${H.a} - (${H.b})}{${H.a} - (${H.c})}$.`, line: `<b>$= ${Lt}$</b>` },
  ] }; };

/* ---- 02 One side, then the other (HW1 Ex 5–7) ---- */
const fS = (x) => x / (x - 4);
function sideFig(t) {
  const l = t < 3.4, s = l ? t / 3 : (t - 3.6) / 3, xb = l ? toward(4, -1, s, 3) : toward(4, 1, Math.max(0, s), 3);
  const G = gp({ xr: [-1, 9], yr: [-12, 14], xt: 2, yt: 4, fs: [{ f: fS, b: l ? xb : 4 }, ...(l ? [] : [{ f: fS, a: 4, b: 9, op: 0.2 }, { f: fS, a: xb, b: 9 }])], vas: [4], beads: [[xb, fS(xb)]], marks: [[4, '4']] });
  return svg(G.s, 360, 214, 'The graph of x/(x − 4): a bead runs in from the left, then one from the right');
}
const SI_W = () => ({ dur: 7, draw: sideFig, read: (t) => { const l = t < 3.4, s = l ? t / 3 : (t - 3.6) / 3, xb = l ? toward(4, -1, s, 3) : toward(4, 1, Math.max(0, s), 3); return [['x', fx(xb, 3)], ['x − 4', fx(xb - 4, 3)], ['f(x)', f3(fS(xb))]]; },
  cap: (t) => (t < 3.4 ? 'From the left: top near 4, bottom a tiny negative. f → −∞.' : t < 6.6 ? 'From the right: the bottom is a tiny positive. f → +∞.' : 'The sides disagree: the two-sided limit does not exist.') });
const SI_P = () => ({ title: 'One side, then the other', scene: SI_W(), steps: [
  { q: 'Just left of 4, at $x = 3.99$, the bottom $x - 4$ is…', o: ['tiny and negative', 'tiny and positive', 'exactly 0'], g: { 1: 'side', 2: 'side' }, w: '$3.99 - 4 = -0.01$.', at: 0 },
  { q: '$\\lim_{x \\to 4^-} \\dfrac{x}{x - 4}$ =', num: { v: -Infinity, chips: true, miss: [[Infinity, 'side', 'Positive over a tiny negative is hugely negative.'], [0, 'side', 'A tiny bottom makes it huge, not 0.'], ['dne', 'side', 'One side only: it does go somewhere, down.']] }, w: '$\\dfrac{4}{0^-} \\to -\\infty$.', at: 0, to: 3.4 },
  { q: 'From the right, $\\lim_{x \\to 4^+}$ =', num: { v: Infinity, chips: true, miss: [[-Infinity, 'side', 'Right of 4 the bottom is positive.'], ['dne', 'side', 'One side only: it goes up.']] }, w: '$\\dfrac{4}{0^+} \\to +\\infty$.', at: 3.4, to: 7 },
  { q: 'And the two-sided $\\lim_{x \\to 4} \\dfrac{x}{x - 4}$?', num: { v: 'dne', chips: true, miss: [[Infinity, 'two', 'The left side went to −∞. Both sides must agree.'], [-Infinity, 'two', 'The right side went to +∞. Both sides must agree.']] }, w: 'Left $-\\infty$, right $+\\infty$: no single answer.', at: 7 },
] });
const SI_T = () => { const a = pick([-3, -2, -1, 1, 2, 3, 5]), sq = Math.random() < 0.3, k = sq ? pick([-6, -4, -3, 2, 3, 5]) : 0, p = sq ? 0 : retry(() => { const q = R(-6, 6); return q !== 0 && a + q !== 0 ? q : null; });
  const top = sq ? k : a + p, sg = Math.sign(top), Lm = sq ? sg * Infinity : -sg * Infinity, Lp = sg * Infinity, L2 = sq ? sg * Infinity : 'dne';
  const f = sq ? (x) => k / ((x - a) * (x - a)) : (x) => (x + p) / (x - a), ftex = sq ? `\\dfrac{${k}}{(x ${a < 0 ? '+ ' + -a : '- ' + a})^2}` : `\\dfrac{${polyTeX([1, p])}}{${polyTeX([1, -a])}}`;
  const inf = (v) => (v === Infinity ? '+\\infty' : v === -Infinity ? '-\\infty' : '\\text{does not exist}');
  const fig = (n) => svg(gp({ xr: [a - 5, a + 5], yr: [-12, 12], xt: 2, yt: 4, vas: [a], marks: [[a, String(a)]], fs: [...(n >= 2 ? [{ f, b: a }] : []), ...(n >= 3 ? [{ f, a }] : [])] }).s, 360, 214);
  const flip = (v) => (v === 'dne' ? Infinity : -v);
  return { title: 'Which side, which sign', again: true, fig, steps: [
    { q: `$f(x) = ${ftex}$. The top at $x = ${a}$:`, num: { v: top, miss: [[sq ? -k : p - a, null, `Put in $${a}$.`]] }, w: `${sg > 0 ? 'Positive' : 'Negative'}, and the bottom goes to 0: the limits are infinite.`, line: `top $\\to ${top}$, bottom $\\to 0$` },
    { q: `$\\lim_{x \\to ${a}^-} f(x)$ =`, num: { v: Lm, chips: true, miss: [[flip(Lm), sq ? 'side' : 'side', sq ? 'Squared, the bottom is positive on both sides.' : `Left of ${a}, $x - ${a}$ is negative.`], ['dne', 'side', 'One side always goes somewhere.']] }, w: sq ? 'A square is never negative.' : `Bottom tiny negative, top ${sg > 0 ? 'positive' : 'negative'}.`, line: `$\\lim_{x \\to ${a}^-} = ${inf(Lm)}$` },
    { q: `$\\lim_{x \\to ${a}^+} f(x)$ =`, num: { v: Lp, chips: true, miss: [[-Lp, 'side', `Right of ${a}, the bottom is positive.`], ['dne', 'side', 'One side always goes somewhere.']] }, w: 'Bottom tiny positive.', line: `$\\lim_{x \\to ${a}^+} = ${inf(Lp)}$` },
    { q: `Two-sided, $\\lim_{x \\to ${a}} f(x)$ =`, num: { v: L2, chips: true, miss: sq ? [['dne', 'two', 'Both sides went the same way: that is the answer.']] : [[Lp, 'two', 'The sides disagree.'], [Lm, 'two', 'The sides disagree.']] }, w: sq ? 'Both sides agree.' : 'The sides disagree.', line: `<b>$\\lim_{x \\to ${a}} = ${inf(L2)}$</b>` },
  ] }; };

/* ---- 03 Far out: x → ∞ (HW1 Ex 11–13) ---- */
const fI = (x) => (3 * x + 1) / (2 * x - 5);
function infFig(t) {
  const s = Math.min(1, t / 6), L = 6 * Math.pow(100, s), xb = 0.9 * L;
  const G = gp({ xr: [-L, L], yr: [-4, 6], xt: Math.pow(10, Math.floor(Math.log10(L))), yt: 1.5, has: [1.5], vas: L < 60 ? [2.5] : [], fs: [{ f: fI, n: 600 }], beads: [[xb, fI(xb)]] });
  return svg(G.s + txt(G.X(-L) + 8, G.Y(1.5) - 6, 'y = 1.5', { a: 'start', size: 12, c: '#777' }), 360, 214, 'The graph of (3x + 1)/(2x − 5), zooming out until it is flat at 1.5');
}
const IN_W = () => ({ dur: 8, draw: infFig, read: (t) => { const x = 0.9 * 6 * Math.pow(100, Math.min(1, t / 6)); return [['x', f3(x)], ['3x + 1', f3(3 * x + 1)], ['2x − 5', f3(2 * x - 5)], ['f(x)', fx(fI(x), 3)]]; },
  cap: (t) => (t < 3 ? 'Zoom out. The +1 and the −5 stop mattering.' : 'Far out it is 3x over 2x: the curve settles at 3/2.') });
const IN_P = () => ({ title: 'Far out', scene: IN_W(), steps: [
  { q: 'At $x = 1000$, the top $3x + 1$ is mostly…', o: ['the $3x$', 'the $+1$', 'both equally'], g: { 1: 'deg', 2: 'deg' }, w: '3000 against 1: the top power wins.', at: 0, to: 8 },
  { q: '$\\lim_{x \\to \\infty} \\dfrac{3x + 1}{2x - 5}$ =', num: { v: 1.5, keys: true, miss: [[-0.2, 'deg', '$1/(-5)$ uses the constants. Far out, the top powers win.'], [Infinity, 'deg', 'Top and bottom grow at the same rate: it settles.'], [3, 'lead', 'Divide by the bottom’s 2 too.']] }, w: '$\\dfrac{3x}{2x} = \\dfrac32$.', at: 8 },
  { q: 'HW1 Ex 13: $\\lim_{x \\to \\infty} \\dfrac{6 - x^3}{7x^3 + 3}$ =', num: { v: -1 / 7, keys: true, miss: [[1 / 7, 'lead', 'The top’s leading term is $-x^3$: its sign comes along.'], [2, 'deg', '6/3 uses the constants.'], [-Infinity, 'deg', 'Same power on top and bottom: it settles.']] }, w: '$\\dfrac{-x^3}{7x^3} = -\\dfrac17$.', at: 8 },
  { q: 'HW1 Ex 11: $\\lim_{x \\to \\infty} (1 + 2x - 3x^5)$ =', num: { v: -Infinity, chips: true, miss: [[Infinity, 'lead', '$-3x^5$ wins, and it is negative.'], ['dne', 'deg', '$\\infty - \\infty$ is not the end: the top power $-3x^5$ decides.']] }, w: 'Like $-3x^5$: huge and negative.', at: 8 },
] });
const IN_T = () => { const kind = pick(['eq', 'eq', 'lo', 'hi']), n = kind === 'lo' ? R(1, 2) : R(1, 3), m = kind === 'eq' ? n : kind === 'lo' ? n + R(1, 2) : n - R(1, Math.min(2, n)) || 1;
  const a = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), b = pick([-5, -3, -2, 2, 3, 4, 5, 7]);
  const top = Array(n + 1).fill(0); top[0] = a; top[n] = R(1, 9) * pick([-1, 1]); const bot = Array(m + 1).fill(0); bot[0] = b; bot[m] = R(1, 9) * pick([-1, 1]);
  if (m - n === 0 && top[n] / bot[m] === a / b) top[n]++;
  const L = n === m ? a / b : n < m ? 0 : Math.sign(a / b) * Infinity;
  const ex = `\\lim_{x \\to \\infty} \\dfrac{${polyTeX(top)}}{${polyTeX(bot)}}`;
  return { title: 'Top powers win', again: true, steps: [
    { q: `$${ex}$. Keep only the top power of the top and of the bottom, then simplify:`, expr: { f: `(${a}/${b})x^(${n - m})`, dom: { x: [1.2, 3] }, miss: [[`(${top[n]}/${bot[m]})`, 'deg', 'Those are the constants. Keep the highest powers.']] }, w: `$\\dfrac{${polyTeX([a, ...Array(n).fill(0)])}}{${polyTeX([b, ...Array(m).fill(0)])}}$.`, line: `$\\approx \\dfrac{${polyTeX([a, ...Array(n).fill(0)])}}{${polyTeX([b, ...Array(m).fill(0)])}}$ far out` },
    { q: 'So the limit is', num: { v: L, chips: n > m, keys: n === m, miss: [[top[n] / bot[m], 'deg', 'That uses the constants.'], ...(n === m ? [[-a / b, 'lead', 'Check the signs of the leading terms.'], [Infinity, 'deg', 'Same power: it settles at the ratio.']] : n < m ? [[a / b, 'deg', 'The bottom’s power is higher: the bottom wins, so it goes to 0.']] : [[-L, 'lead', 'Check the sign of the ratio.'], [a / b, 'deg', 'The top’s power is higher: it does not settle.']])] }, w: n === m ? 'Same power: the ratio of the leading coefficients.' : n < m ? 'Bigger power underneath: it goes to 0.' : 'Bigger power on top: it blows up, with the sign of the ratio.', line: `<b>$= ${n === m ? frac(a, b) : n < m ? '0' : sgnTeX(L)}$</b>` },
  ] }; };

/* ---- 04 √(x²) = |x| (HW1 Ex 15) ---- */
const fA = (x) => Math.sqrt(5 * x * x - 2) / (x + 3);
function absFig(t) {
  const r = t < 4, s = r ? t / 3.6 : (t - 4) / 3.6, xb = r ? 2 + 28 * Math.min(1, s) : -6 - 24 * Math.min(1, s);
  const G = gp({ xr: [-30, 30], yr: [-6, 6], xt: 10, yt: 2, has: [Math.sqrt(5), -Math.sqrt(5)], vas: [-3], fs: [{ f: fA, n: 600 }], beads: [[xb, fA(xb)]] });
  return svg(G.s + txt(G.X(30) - 4, G.Y(Math.sqrt(5)) - 6, '√5', { a: 'end', size: 12, c: '#777' }) + txt(G.X(-30) + 4, G.Y(-Math.sqrt(5)) + 16, '−√5', { a: 'start', size: 12, c: '#777' }), 360, 214, 'The graph of √(5x² − 2)/(x + 3): it settles at √5 on the right and −√5 on the left');
}
const AB_W = () => ({ dur: 8, draw: absFig, read: (t) => { const r = t < 4, s = r ? t / 3.6 : (t - 4) / 3.6, x = r ? 2 + 28 * Math.min(1, s) : -6 - 24 * Math.min(1, s); return [['x', f3(x)], ['top', f3(Math.sqrt(5 * x * x - 2))], ['bottom', f3(x + 3)], ['f(x)', fx(fA(x), 3)]]; },
  cap: (t) => (t < 4 ? 'Far right: top and bottom both positive. It settles at √5.' : 'Far left: the top is still positive (a root), the bottom negative. −√5.') });
const AB_P = () => ({ title: '√(x²) = |x|', scene: AB_W(), steps: [
  { q: '$\\lim_{x \\to +\\infty} \\dfrac{\\sqrt{5x^2 - 2}}{x + 3}$ =', num: { v: Math.sqrt(5), keys: true, show: '\\sqrt5', miss: [[5, 'absx', 'Out of the root it is $\\sqrt5$, not 5.'], [-Math.sqrt(5), 'absx', 'For positive $x$, $\\sqrt{x^2} = x$: no sign change.']] }, w: '$\\dfrac{\\sqrt5\\,x}{x} = \\sqrt5$.', at: 0, to: 4 },
  { q: 'Now $x$ is hugely negative. $\\sqrt{x^2}$ equals…', o: ['$-x$', '$x$', '$x^2$'], gap: 'absx', w: 'A root is never negative, and for negative $x$ the positive number is $-x$: $\\sqrt{x^2} = |x|$.', at: 4 },
  { q: 'HW1 Ex 15: $\\lim_{x \\to -\\infty} \\dfrac{\\sqrt{5x^2 - 2}}{x + 3}$ =', num: { v: -Math.sqrt(5), keys: true, show: '-\\sqrt5', miss: [[Math.sqrt(5), 'absx', 'Top positive, bottom negative: the answer is negative.'], [-5, 'absx', 'Out of the root it is $\\sqrt5$.']] }, w: '$\\dfrac{-\\sqrt5\\,x}{x} = -\\sqrt5$.', at: 4, to: 8 },
] });
const AB_T = () => { const A = pick([2, 3, 4, 5, 7, 9, 16]), c = pick([1, 2, 3]), b = pick([1, 2, 4, 5]), d = pick([-4, -2, 1, 3, 5]), dir = pick([1, -1]), rt = Math.sqrt(A), L = (dir * rt) / c;
  const rtx = Number.isInteger(rt) ? String(rt) : `\\sqrt{${A}}`, ex = `\\lim_{x \\to ${dir > 0 ? '+' : '-'}\\infty} \\dfrac{\\sqrt{${A}x^2 + ${b}}}{${polyTeX([c, d])}}`;
  return { title: 'Out of the root', again: true, steps: [
    { q: `$${ex}$. Here $\\sqrt{x^2}$ =`, o: dir > 0 ? ['$x$', '$-x$', '$x^2$'] : ['$-x$', '$x$', '$x^2$'], gap: 'absx', w: dir > 0 ? 'Positive $x$: $|x| = x$.' : 'Negative $x$: $|x| = -x$.', line: `$\\sqrt{${A}x^2 + ${b}} \\approx ${rtx}\\,${dir > 0 ? 'x' : '(-x)'}$` },
    { q: 'So the limit is', num: { v: L, keys: true, show: (L < 0 ? '-' : '') + (c === 1 ? rtx : `\\dfrac{${rtx}}{${c}}`), miss: [[-L, 'absx', dir > 0 ? 'Both positive here.' : 'The root is positive and the bottom negative: the answer is negative.'], [(dir * A) / c, 'absx', 'Take the root of the coefficient too.'], [dir * rt, null, `Divide by the bottom’s ${c}.`]].filter(([v]) => Math.abs(v - L) > 1e-9) }, w: `$\\dfrac{${rtx}${dir > 0 ? '' : '(-x)'}${dir > 0 ? 'x' : ''}}{${c === 1 ? '' : c}x}$.`, line: `<b>$= ${(L < 0 ? '-' : '') + (c === 1 ? rtx : `\\dfrac{${rtx}}{${c}}`)}$</b>` },
  ] }; };

/* ---- 05 sin θ / θ → 1 (HW1 Ex 17–20) ---- */
const sinc = (x) => Math.sin(x) / x;
function sinFig(t) {
  const s = Math.min(1, t / 6), th = 1.25 * Math.pow(1 - s, 1.4) + 0.04, cx = 70, cy = 150, r = 110;
  let c = `<path d="M${cx} ${cy}L${cx + r} ${cy}" stroke="#111" stroke-width="1"/><path d="M${N1(cx + r)} ${cy}A${r} ${r} 0 0 0 ${N1(cx + r * Math.cos(1.4))} ${N1(cy - r * Math.sin(1.4))}" fill="none" stroke="#DDD" stroke-width="1.2"/>`;
  c += `<path d="M${cx} ${cy}L${N1(cx + r * Math.cos(th))} ${N1(cy - r * Math.sin(th))}" stroke="#111" stroke-width="1.2"/>`;
  c += `<path d="M${N1(cx + r)} ${cy}A${r} ${r} 0 0 0 ${N1(cx + r * Math.cos(th))} ${N1(cy - r * Math.sin(th))}" fill="none" stroke="#1F4FE0" stroke-width="3.2"/>`;
  c += line(cx + r * Math.cos(th), cy, cx + r * Math.cos(th), cy - r * Math.sin(th), { w: 2.6 }) + txt(cx + r * Math.cos(th) - 8, cy - (r * Math.sin(th)) / 2 + 4, 'sin θ', { a: 'end', size: 12, it: true }) + txt(cx + r + 6, cy - (r * Math.sin(th)) / 2 + 4, 'θ', { a: 'start', size: 13, it: true, c: '#1F4FE0' });
  const xb = th, G = gp({ x: 196, y: 20, w: 156, h: 150, xr: [-1.6, 1.6], yr: [0, 1.25], xt: 0, yt: 0.5, fs: [{ f: sinc }], holes: [[0, 1]], beads: [[xb, sinc(xb)], [-xb, sinc(-xb)]], xl: 'x' });
  return svg(c + G.s, 360, 196, 'Left: an angle θ on a circle of radius 1, its arc and its sine; right: sin x / x heading for 1');
}
const SN_W = () => ({ dur: 7, draw: sinFig, read: (t) => { const th = 1.25 * Math.pow(1 - Math.min(1, t / 6), 1.4) + 0.04; return [['θ', fx(th, 3)], ['sin θ', fx(Math.sin(th), 3)], ['sin θ / θ', fx(sinc(th), 3)]]; },
  cap: (t) => (t < 4 ? 'Shrink the angle: the arc θ and the line sin θ get closer and closer.' : 'They end up the same length: sin θ / θ → 1.') });
const SN_P = () => ({ title: 'sin θ over θ', scene: SN_W(), steps: [
  { q: 'As θ shrinks, the arc θ and the line $\\sin\\theta$…', o: ['become the same length', 'stay different', 'the line gets longer'], gap: 'ktheta', w: 'Tiny arcs are almost straight.', at: 0, to: 7 },
  { q: '$\\lim_{\\theta \\to 0} \\dfrac{\\sin\\theta}{\\theta}$ =', num: { v: 1, miss: [[0, 'ktheta', '$\\tfrac00$ again; the picture says the two lengths match.']] }, w: 'Same length: ratio 1.', at: 7 },
  { q: 'HW1 Ex 19: $\\lim_{x \\to 0} \\dfrac{\\sin 6x}{\\sin 8x}$ =', num: { v: 0.75, keys: true, miss: [[1, 'ktheta', 'Each sine becomes 1 only over its own angle: $\\tfrac{\\sin 6x}{6x}\\cdot\\tfrac{8x}{\\sin 8x}\\cdot\\tfrac{6x}{8x}$.'], [4 / 3, 'ktheta', 'Upside down: the 6 stays on top.'], [48, 'ktheta', 'Divide the angles, do not multiply.']] }, w: '$\\tfrac{6x}{8x} = \\tfrac34$.', at: 7 },
  { q: 'HW1 Ex 17: $\\lim_{x \\to 0} \\dfrac{\\tan 7x}{\\sin 3x}$ =', num: { v: 7 / 3, keys: true, miss: [[1, 'ktheta', '$\\tfrac{\\tan 7x}{7x} \\to 1$ and $\\tfrac{3x}{\\sin 3x} \\to 1$; the $\\tfrac{7x}{3x}$ is left.'], [3 / 7, 'ktheta', 'Upside down.'], [21, 'ktheta', 'Divide the angles.']] }, w: '$\\tan\\theta/\\theta \\to 1$ too, so $\\tfrac73$.', at: 7 },
] });
const sinCase = () => { const a = R(2, 9), b = retry(() => { const q = R(2, 9); return q !== a ? q : null; }), k = pick(['ss', 'ts', 'sx', 'sq', 'rt']);
  if (k === 'ss') return { tex: `\\dfrac{\\sin ${a}x}{\\sin ${b}x}`, v: a / b, miss: [[1, 'ktheta', 'Each sine becomes 1 only over its own angle.'], [b / a, 'ktheta', 'Upside down.'], [a * b, 'ktheta', 'Divide the angles.']], show: frac(a, b) };
  if (k === 'ts') return { tex: `\\dfrac{\\tan ${a}x}{\\sin ${b}x}`, v: a / b, miss: [[1, 'ktheta', 'Each one becomes 1 only over its own angle.'], [b / a, 'ktheta', 'Upside down.']], show: frac(a, b) };
  if (k === 'sx') return { tex: `\\dfrac{\\sin ${a}x}{${b}x}`, v: a / b, miss: [[1 / b, 'ktheta', `$\\sin ${a}x$ needs ${a}x under it; the ${a} comes out.`], [1, 'ktheta', 'Only over its own angle.']], show: frac(a, b) };
  if (k === 'sq') return { tex: `\\dfrac{\\sin^2 ${a}x}{${b}x^2}`, v: (a * a) / b, miss: [[a / b, 'ktheta', `Squared: $(\\tfrac{\\sin ${a}x}{${a}x})^2 \\cdot \\tfrac{${a * a}x^2}{${b}x^2}$.`], [1 / b, 'ktheta', `The ${a} inside the sine comes out, squared.`]], show: frac(a * a, b) };
  return { tex: `\\sqrt{\\dfrac{\\sin ${a}x}{\\sin ${b}x}}`, v: Math.sqrt(a / b), miss: [[a / b, 'ktheta', 'Then take the root.'], [1, 'ktheta', 'Each sine becomes 1 only over its own angle.']], show: `\\sqrt{${frac(a, b)}}` };
};
const SN_T = () => ({ title: 'Each sine over its own angle', again: true, steps: [0, 1, 2].map(() => { const C = sinCase(); return { q: `$\\lim_{x \\to 0} ${C.tex}$ =`, num: { v: C.v, keys: true, show: C.show, miss: C.miss.filter(([v]) => Math.abs(v - C.v) > 1e-9) }, w: 'Put each trig function over its own angle; what is left is the angles’ ratio.', line: `$\\lim ${C.tex} = ${C.show}$`, gap: 'ktheta' }; }) });

const LAB = { key: 'm195lim', title: 'Limits', plates: [
  { id: 'hole', title: '0/0: the hole', watch: HO_W, predict: HO_P, turn: HO_T },
  { id: 'side', title: 'One side, then the other', watch: SI_W, predict: SI_P, turn: SI_T },
  { id: 'inf', title: 'Far out: x → ∞', watch: IN_W, predict: IN_P, turn: IN_T },
  { id: 'abs', title: '√(x²) = |x|', watch: AB_W, predict: AB_P, turn: AB_T },
  { id: 'sin', title: 'sin θ over θ', watch: SN_W, predict: SN_P, turn: SN_T },
] };

/* ---- Exam: five limits from HW1 (Ex 3, 7, 13, 15, 19), 2 marks each; then new numbers ---- */
function hw1(fresh) {
  const H = fresh ? holeCase() : { a: -1, b: -5, c: 4, L: -0.8, top: [1, 6, 5], bot: [1, -3, -4] };
  const S = fresh ? { a: pick([2, 3, 4, 5]), p: pick([1, 2, 3]) } : { a: 4, p: 0 };
  const I = fresh ? { t: [-R(1, 3), 0, 0, R(2, 9)], b: [R(2, 9), 0, 0, R(1, 5)] } : { t: [-1, 0, 0, 6], b: [7, 0, 0, 3] };
  const A = fresh ? { A: pick([2, 3, 5, 7]), c: 1, d: pick([2, 3, 4]) } : { A: 5, c: 1, d: 3 };
  const T = fresh ? retry(() => { const a = R(2, 9), b = R(2, 9); return a !== b && gcd(a, b) === 1 ? { a, b } : null; }) : { a: 6, b: 8 };
  const fS2 = (x) => (x + S.p) / (x - S.a), fI2 = (x) => polyF(I.t)(x) / polyF(I.b)(x), fA2 = (x) => Math.sqrt(A.A * x * x - 2) / (x + A.d), fT = (x) => Math.sin(T.a * x) / Math.sin(T.b * x), fH2 = (x) => polyF(H.top)(x) / polyF(H.bot)(x);
  const LI = I.t[0] / I.b[0], LA = -Math.sqrt(A.A);
  const P = {
    a: { tex: `\\lim_{x \\to ${H.a}} \\dfrac{${polyTeX(H.top)}}{${polyTeX(H.bot)}}`, g: () => gp({ xr: [H.a - 4, H.a + 4], yr: [Math.floor(H.L) - 5, Math.floor(H.L) + 5], fs: [{ f: fH2 }], holes: [[H.a, H.L]], vas: [H.c], xt: 2, yt: 2, guides: [[H.a, H.L, '']] }), m: [[H.a, String(H.a)]] },
    b: { tex: `\\lim_{x \\to ${S.a}^+} \\dfrac{${polyTeX([1, S.p])}}{${polyTeX([1, -S.a])}}`, g: () => gp({ xr: [S.a - 5, S.a + 5], yr: [-12, 12], fs: [{ f: fS2 }], vas: [S.a], xt: 2, yt: 4 }), m: [[S.a, String(S.a)]] },
    c: { tex: `\\lim_{x \\to \\infty} \\dfrac{${polyTeX(I.t)}}{${polyTeX(I.b)}}`, g: () => gp({ xr: [-40, 40], yr: [-2, 2], fs: [{ f: fI2, n: 600 }], has: [LI], xt: 20, yt: 1 }), m: [] },
    d: { tex: `\\lim_{x \\to -\\infty} \\dfrac{\\sqrt{${A.A}x^2 - 2}}{x + ${A.d}}`, g: () => gp({ xr: [-40, 40], yr: [-4, 4], fs: [{ f: fA2, n: 600 }], has: [LA, -LA], vas: [-A.d], xt: 20, yt: 2 }), m: [] },
    e: { tex: `\\lim_{x \\to 0} \\dfrac{\\sin ${T.a}x}{\\sin ${T.b}x}`, g: () => gp({ xr: [-0.35, 0.35], yr: [0, 2], fs: [{ f: fT }], holes: [[0, T.a / T.b]], xt: 0, yt: 0.5, guides: [[0.0001, T.a / T.b, '']] }), m: [] },
  };
  const fig = (st) => { if (!st) return svg('', 360, 10); const k = st[0], done = st.length > 1, p = P[k]; return done ? svg(p.g().s, 360, 214, 'The graph of the limit in this part') : svg(line(40, 30, 320, 30, { c: '#E3E3E3' }) + txt(180, 24, 'its graph appears once you answer', { size: 12, c: '#999', w: 700 }), 360, 40, 'The graph appears once the part is answered'); };
  const rt = `\\sqrt{${A.A}}`;
  const steps = [
    { part: 'a', use: 'sub', q: `Put $x = ${H.a}$ in. Top and bottom give`, num: { v: 0, miss: [[polyF(H.top)(-H.a), 'zero0', `Put in $${H.a}$.`]] }, w: '$\\tfrac00$: factor.', gap: 'zero0', state: 'a', line: `$x = ${H.a}$ gives $\\tfrac00$` },
    { part: 'a', use: 'factor', why: true, q: 'Cancel the common factor. What is left?', expr: { f: `(x-(${H.b}))/(x-(${H.c}))`, miss: [[`(${-(H.a + H.b)}x+(${H.a * H.b}))/(${-(H.a + H.c)}x+(${H.a * H.c}))`, 'cancel', 'Only a factor can cancel, not the $x^2$ terms.']] }, w: `Both share $x ${H.a < 0 ? '+ ' + -H.a : '- ' + H.a}$.`, gap: 'factor', state: 'a', line: `$= \\lim \\dfrac{${polyTeX([1, -H.b])}}{${polyTeX([1, -H.c])}}$` },
    { part: 'a', q: 'The limit:', num: { v: H.L, keys: true, miss: [['dne', 'zero0', 'After cancelling the bottom is not 0: it exists.'], [0, 'zero0', 'After cancelling the top is not 0.']] }, w: '', gap: 'zero0', state: 'a', after: 'a+', line: `<b>$= ${frac(H.a - H.b, H.a - H.c)}$</b>` },
    { part: 'b', use: 'side', why: true, q: `Right of ${S.a}, the bottom is tiny and positive. The limit:`, num: { v: Infinity, chips: true, miss: [[-Infinity, 'side', 'Positive over a tiny positive is hugely positive.'], ['dne', 'two', 'One-sided: it goes somewhere.']] }, w: `$\\dfrac{${S.a + S.p}}{0^+}$.`, gap: 'side', state: 'b', after: 'b+', line: `<b>$\\dfrac{${S.a + S.p}}{0^+} \\to +\\infty$</b>` },
    { part: 'c', use: 'deg', why: true, q: 'Same top power on top and bottom. The limit:', num: { v: LI, keys: true, miss: [[-LI, 'lead', 'Keep the sign of each leading term.'], [I.t[3] / I.b[3], 'deg', 'Those are the constants.'], [-Infinity, 'deg', 'Same power: it settles.']] }, w: 'Ratio of the leading coefficients.', gap: 'deg', state: 'c', after: 'c+', line: `<b>$= ${frac(I.t[0], I.b[0])}$</b>` },
    { part: 'd', use: 'abs', why: true, q: 'Here $x \\to -\\infty$. The limit:', num: { v: LA, keys: true, show: '-' + rt, miss: [[-LA, 'absx', '$\\sqrt{x^2} = -x$ for negative $x$: the answer is negative.'], [-A.A, 'absx', 'The root of the coefficient.']] }, w: `$\\dfrac{${rt}\\,(-x)}{x}$.`, gap: 'absx', state: 'd', after: 'd+', line: `<b>$\\sqrt{x^2} = -x$, so $-${rt}$</b>` },
    { part: 'e', use: 'sinc', why: true, q: 'The limit:', num: { v: T.a / T.b, keys: true, miss: [[1, 'ktheta', 'Each sine becomes 1 only over its own angle.'], [T.b / T.a, 'ktheta', 'Upside down.']] }, w: `$\\tfrac{${T.a}x}{${T.b}x}$.`, gap: 'ktheta', state: 'e', after: 'e+', line: `<b>$= ${frac(T.a, T.b)}$</b>` },
  ];
  return { marks: 10, fig, steps, states: { a: '(a)', 'a+': '(a) its graph', b: '(b)', 'b+': '(b) its graph', c: '(c)', 'c+': '(c) its graph', d: '(d)', 'd+': '(d) its graph', e: '(e)', 'e+': '(e) its graph' },
    text: 'Find each limit, or say why it is ±∞ or does not exist.',
    parts: [['a', 2, `$${P.a.tex}$`], ['b', 2, `$${P.b.tex}$`], ['c', 2, `$${P.c.tex}$`], ['d', 2, `$${P.d.tex}$`], ['e', 2, `$${P.e.tex}$`]],
    trap: 'In (d), $\\sqrt{x^2}$ is $|x|$, so for $x \\to -\\infty$ it is $-x$. Writing $x$ gives the right number with the wrong sign, and loses the mark.' };
}
LAB.sheet = [
  ['sub', 'Put the number in first'],
  ['factor', '$\\tfrac00$: factor top and bottom, cancel the common factor'],
  ['side', 'Number over $0^\\pm$: the signs give $\\pm\\infty$'],
  ['deg', 'At $\\pm\\infty$: keep the top power of top and bottom'],
  ['abs', '$\\sqrt{x^2} = |x|$'],
  ['sinc', '$\\dfrac{\\sin kx}{kx} \\to 1$, $\\dfrac{\\tan kx}{kx} \\to 1$'],
];
LAB.exams = [{ id: 'hw1', src: 'HW1', title: 'Five limits', make: hw1 }];

/* ---- Gaps ---- */
LAB.gaps = {
  zero0: { name: '0/0 means: factor', see: { plate: 'hole', from: 0, to: 6 },
    why: '$\\tfrac00$ is not an answer and not "undefined". It says top and bottom share a factor that is 0 there. Factor both, cancel it, then put the number in.',
    alt: 'If $x = a$ makes a polynomial 0, then $(x - a)$ is one of its factors. That is the bracket to look for in both.',
    drill: () => { const H = holeCase(); return { q: `$\\lim_{x \\to ${H.a}} \\dfrac{${polyTeX(H.top)}}{${polyTeX(H.bot)}}$ =`, num: { v: H.L, keys: true, miss: [[0, 'zero0', 'The top is 0 there, but so is the bottom: factor.'], ['dne', 'zero0', '$\\tfrac00$ does not mean it does not exist: factor.']] }, w: `Cancel $(x ${H.a < 0 ? '+ ' + -H.a : '- ' + H.a})$: $${frac(H.a - H.b, H.a - H.c)}$.` }; } },
  factor: { name: 'A root a gives the factor x − a', fig: () => holeGraph({ a: 2, b: -1, c: -3, L: 0.6, top: [1, -1, -2], bot: [1, 1, -6] }, 3),
    why: 'If the top is 0 at $x = a$, then $x - a$ divides it. At $x = 2$ the factor is $x - 2$; at $x = -3$ it is $x + 3$.',
    alt: 'Check by putting the number in: the factor must become 0. $x + 3$ at $x = -3$ is 0, so it is the right one.',
    drill: () => { const a = pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = pick([-3, -1, 1, 6]); return { q: `$${polyTeX([1, -(a + b), a * b])}$ is 0 at $x = ${a}$. Which factor does it have?`, expr: { f: `x-(${a})`, miss: [[`x+(${a})`, 'factor', `That factor is 0 at $x = ${-a}$.`]] }, w: `$x ${a < 0 ? '+ ' + -a : '- ' + a}$ is 0 at $x = ${a}$.` }; } },
  cancel: { name: 'Cancel factors, not terms', fig: () => holeGraph({ a: 2, b: -1, c: -3, L: 0.6, top: [1, -1, -2], bot: [1, 1, -6] }, 3),
    why: 'You may cancel a bracket that multiplies the whole top and the whole bottom. You may not cross out an $x^2$ in a sum: $\\dfrac{x^2 + 5}{x^2 + 1}$ is not $\\dfrac51$.',
    alt: 'Test with a number: at $x = 1$, $\\dfrac{x^2 + 5}{x^2 + 1} = 3$, while "cancelled" it would give 5.',
    drill: () => { const H = holeCase(); return { q: `Cancel: $\\dfrac{${polyTeX(H.top)}}{${polyTeX(H.bot)}}$ =`, expr: { f: `(x-(${H.b}))/(x-(${H.c}))`, miss: [[`(${-(H.a + H.b)}x+(${H.a * H.b}))/(${-(H.a + H.c)}x+(${H.a * H.c}))`, 'cancel', 'You crossed out the $x^2$ terms.']] }, w: `Factor: $(x ${H.a < 0 ? '+ ' + -H.a : '- ' + H.a})$ is in both.` }; } },
  hole: { name: 'The limit ignores the point itself', see: { plate: 'hole', from: 4, to: 6 },
    why: 'The limit asks where $f$ is heading as $x$ gets close to $a$. What happens exactly at $a$ (a hole, a different value, nothing) does not change it.',
    alt: 'Cover the point $x = a$ with your finger. The limit is what you can still tell from the graph around it.',
    drill: () => { const H = holeCase(); return { fig: holeGraph(H, 3), q: `This $f$ has a hole at $x = ${H.a}$. $\\lim_{x \\to ${H.a}} f(x)$ =`, num: { v: H.L, keys: true, miss: [['dne', 'hole', 'The hole has a height: that is the limit.']] }, w: 'The height of the hole.' }; } },
  side: { name: 'The side sets the sign', see: { plate: 'side', from: 0, to: 7 },
    why: 'Near $a$, the bottom is tiny. Left of $a$, $x - a$ is negative; right of $a$, positive. Top sign times bottom sign gives $+\\infty$ or $-\\infty$.',
    alt: 'Try a number: for $x \\to 4^-$ use $x = 3.99$ and work out the sign of top and bottom.',
    drill: () => { const a = pick([-3, -1, 2, 3, 5]), p = pick([-6, -2, 1, 4].filter((q) => q + a !== 0)), side = pick([-1, 1]), v = Math.sign(a + p) * side * Infinity; return { q: `$\\lim_{x \\to ${a}^${side < 0 ? '-' : '+'}} \\dfrac{${polyTeX([1, p])}}{${polyTeX([1, -a])}}$ =`, num: { v, chips: true, miss: [[-v, 'side', 'Check the sign of the top and of the bottom.'], ['dne', 'side', 'One side goes somewhere.']] }, w: `Top $\\to ${a + p}$, bottom $\\to 0^${side < 0 ? '-' : '+'}$.` }; } },
  two: { name: 'Two-sided needs both sides to agree', see: { plate: 'side', from: 3.4, to: 7 },
    why: '$\\lim_{x \\to a}$ exists only when the left and right limits are the same. $-\\infty$ on one side and $+\\infty$ on the other: does not exist.',
    alt: 'A squared bottom like $(x - 2)^2$ is positive on both sides, so both sides agree and the limit is $+\\infty$ (or $-\\infty$).',
    drill: () => { const a = pick([-2, 1, 3]), k = pick([-4, 3, 5]), sq = Math.random() < 0.5; return { q: `$\\lim_{x \\to ${a}} \\dfrac{${k}}{${sq ? `(x ${a < 0 ? '+ ' + -a : '- ' + a})^2` : polyTeX([1, -a])}}$ =`, num: { v: sq ? Math.sign(k) * Infinity : 'dne', chips: true, miss: sq ? [['dne', 'two', 'Squared: the same sign on both sides.']] : [[Infinity, 'two', 'The sides disagree.'], [-Infinity, 'two', 'The sides disagree.']] }, w: sq ? 'Both sides agree.' : 'Opposite signs on the two sides.' }; } },
  deg: { name: 'Far out, the top powers win', see: { plate: 'inf', from: 0, to: 8 },
    why: 'For huge $x$, only the highest power on top and on the bottom matter. Same power: the ratio of their coefficients. Higher on the bottom: 0. Higher on top: $\\pm\\infty$.',
    alt: 'Divide top and bottom by the highest power of the bottom. Every $\\tfrac{c}{x^k}$ goes to 0.',
    drill: () => { const n = R(1, 3), a = pick([-5, -3, 2, 4, 7]), b = pick([-2, 3, 5, 9].filter((q) => q !== a)), lower = Math.random() < 0.4, m = lower ? n + 1 : n; const top = [a, ...Array(n).fill(0)]; top[n] = R(1, 9); const bot = [b, ...Array(m).fill(0)]; bot[m] = R(1, 9); return { q: `$\\lim_{x \\to \\infty} \\dfrac{${polyTeX(top)}}{${polyTeX(bot)}}$ =`, num: { v: lower ? 0 : a / b, keys: true, miss: [[top[n] / bot[m], 'deg', 'Those are the constants.']].filter(([v]) => Math.abs(v - (lower ? 0 : a / b)) > 1e-9) }, w: lower ? 'Higher power underneath: 0.' : 'Ratio of the leading coefficients.' }; } },
  lead: { name: 'Leading coefficients, with their signs', see: { plate: 'inf', from: 4, to: 8 },
    why: 'The leading term is the highest power with its coefficient and its sign: in $6 - x^3$ it is $-x^3$. The sign comes into the answer.',
    alt: 'Write each polynomial with the highest power first: $6 - x^3 = -x^3 + 6$.',
    drill: () => { const n = R(2, 4), a = R(1, 7), b = R(2, 9), c = R(1, 9); return { q: `$\\lim_{x \\to \\infty} \\dfrac{${c} - ${a === 1 ? '' : a}x^{${n}}}{${b}x^{${n}} + 1}$ =`, num: { v: -a / b, keys: true, miss: [[a / b, 'lead', `The top’s leading term is $-${a === 1 ? '' : a}x^{${n}}$.`]] }, w: `$-\\tfrac{${a}}{${b}}$.` }; } },
  absx: { name: '√(x²) = |x|', see: { plate: 'abs', from: 4, to: 8 },
    why: 'A square root is never negative, so $\\sqrt{x^2} = |x|$. For $x \\to -\\infty$ that is $-x$, and the minus sign stays in the answer.',
    alt: 'Check with $x = -3$: $\\sqrt{(-3)^2} = 3 = -x$, not $x$.',
    drill: () => { const A = pick([4, 9, 16, 25]), c = pick([1, 2]), dir = pick([1, -1]), v = (dir * Math.sqrt(A)) / c; return { q: `$\\lim_{x \\to ${dir > 0 ? '+' : '-'}\\infty} \\dfrac{\\sqrt{${A}x^2 + 1}}{${c === 1 ? '' : c}x}$ =`, num: { v, keys: true, miss: [[-v, 'absx', dir < 0 ? 'Negative $x$: $\\sqrt{x^2} = -x$.' : 'Positive $x$: $\\sqrt{x^2} = x$.']] }, w: `$\\sqrt{${A}}\\,|x|$ over $${c === 1 ? '' : c}x$.` }; } },
  ktheta: { name: 'sin kx over kx → 1', see: { plate: 'sin', from: 0, to: 7 },
    why: '$\\dfrac{\\sin\\theta}{\\theta} \\to 1$ works for any angle that goes to 0, but the angle under the sine must match: $\\dfrac{\\sin 6x}{6x} \\to 1$, not $\\dfrac{\\sin 6x}{x}$.',
    alt: 'Multiply and divide so each sine sits over its own angle; the angles that are left over give the answer: $\\dfrac{\\sin 6x}{\\sin 8x} = \\dfrac{\\sin 6x}{6x}\\cdot\\dfrac{8x}{\\sin 8x}\\cdot\\dfrac{6x}{8x}$.',
    drill: () => { const C = sinCase(); return { q: `$\\lim_{x \\to 0} ${C.tex}$ =`, num: { v: C.v, keys: true, miss: C.miss.filter(([v]) => Math.abs(v - C.v) > 1e-9) }, w: `$${C.show}$.` }; } },
};
const tagL = (f, gs) => (...a) => { const P = f(...a); P.steps.forEach((s, i) => { if (gs[i] && !s.gap) s.gap = gs[i]; }); return P; };
const TAGS = { hole: [['zero0', 'zero0', 'zero0', 'hole'], ['zero0', 'factor', 'cancel', 'zero0']], side: [['side', 'side', 'side', 'two'], ['side', 'side', 'side', 'two']], inf: [['deg', 'deg', 'lead', 'lead'], ['deg', 'deg']], abs: [['absx', 'absx', 'absx'], ['absx', 'absx']], sin: [['ktheta', 'ktheta', 'ktheta', 'ktheta'], []] };
LAB.plates.forEach((p) => { const [pg, tg] = TAGS[p.id]; p.predict = tagL(p.predict, pg); p.turn = tagL(p.turn, tg); });
