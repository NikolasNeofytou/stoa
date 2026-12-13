/* MATH-195 · Continuity (HW1 Ex 9, 10, 16). Pieces that meet or jump, a k that makes them meet, and where a
   fraction breaks. Answers are typed values (∞, −∞, does not exist as chips) and taps on the number line. */

/* a piecewise function: pieces [{f, a, b, tex, inA, inB}] (inA/inB: the end belongs to this piece) */
const pw = (P) => (x) => { for (const p of P) { const inL = x > p.a || (x === p.a && p.inA), inR = x < p.b || (x === p.b && p.inB); if (inL && inR) return p.f(x); } return NaN; };
function pieceFig(P, { xr, yr, upto = P.length, xt = 1, yt = 1, extra = '', xl = 'x' }) {
  const ends = [], holes = [];
  P.slice(0, upto).forEach((p) => { for (const [e, inc] of [[p.a, p.inA], [p.b, p.inB]]) if (isFinite(e) && e >= xr[0] && e <= xr[1]) (inc ? ends : holes).push([e, p.f(e)]); });
  const G = gp({ xr, yr, xt, yt, xl, fs: P.slice(0, upto).map((p) => ({ f: p.f, a: p.a, b: p.b })), holes, dots: ends });
  return svg(G.s + extra, 360, 214, 'A function made of pieces');
}

/* ---- 01 Do the pieces meet? (HW1 Ex 9) ---- */
const J1 = (x) => x - 1, J2 = (x, u = 0) => 3 * x - 7 + u;
function joinFig(t) {
  const s = Math.min(1, t / 4), u = t > 5 ? 2 * ease((t - 5) / 2) : 0, xl = toward(3, -1, s, 3), xR = toward(3, 1, s, 2.2);
  const P = [{ f: J1, a: -Infinity, b: 3, inB: false }, { f: (x) => J2(x, u), a: 3, b: Infinity, inA: true }];
  const G = gp({ xr: [-1, 6], yr: [-3, 9], xt: 1, yt: 2, fs: [{ f: J1, b: 3 }, { f: (x) => J2(x, u), a: 3 }], holes: [[3, 2]], dots: t >= 4 ? [[3, J2(3, u)]] : [], beads: [[xl, J1(xl)], [xR, J2(xR, u)]], marks: [[3, '3']] });
  return svg(G.s, 360, 214, 'f is x − 1 left of 3 and 3x − 7 from 3 on; two beads slide in to x = 3');
}
const JO_W = () => ({ dur: 8, draw: joinFig, read: (t) => { const s = Math.min(1, t / 4), u = t > 5 ? 2 * ease((t - 5) / 2) : 0, a = toward(3, -1, s, 3), b = toward(3, 1, s, 2.2); return [['from left', f3(J1(a))], ['from right', f3(J2(b, u))], ['f(3)', f3(J2(3, u))]]; },
  cap: (t) => (t < 4 ? 'Left of 3 use x − 1, right of 3 use 3x − 7.' : t < 5 ? 'Both sides reach 2, and f(3) = 2: the pieces meet. Continuous.' : 'Lift one piece: now the sides disagree. A jump.') });
const JO_P = () => ({ title: 'Do the pieces meet?', scene: JO_W(), steps: [
  { q: '$f(x) = x - 1$ for $x \\lt 3$, $3x - 7$ for $x \\ge 3$. For $\\lim_{x \\to 3^-}$ use…', o: ['$x - 1$', '$3x - 7$', 'both'], g: { 1: 'which', 2: 'which' }, w: 'Left of 3 means $x \\lt 3$: the first piece.', at: 0 },
  { q: '$\\lim_{x \\to 3^-} f(x)$ =', num: { v: 2, miss: [[3, 'which', 'Put 3 into $x - 1$.']] }, w: '$3 - 1 = 2$.', at: 0, to: 4 },
  { q: '$\\lim_{x \\to 3^+} f(x)$ =', num: { v: 2 }, w: '$9 - 7 = 2$.', at: 4 },
  { q: 'Is $f$ continuous at 3?', o: ['yes: both sides give 2, and $f(3) = 2$', 'no: the formula changes there', 'only from the right'], g: { 1: 'three', 2: 'three' }, w: 'Three checks: $f(3)$ exists, the limit exists, they are equal. A change of formula is not a break.', at: 4, to: 8 },
] });
const JO_T = () => { const a = R(-2, 3), m1 = pick([-2, -1, 1, 2]), q1 = R(-3, 3), sq = Math.random() < 0.4, meet = Math.random() < 0.55, L = sq ? a * a + q1 : m1 * a + q1;
  const m2 = pick([-1, 1, 2, 3].filter((m) => m !== m1)), jump = meet ? 0 : pick([-3, -2, 2, 3]), q2 = L + jump - m2 * a, Rv = L + jump, rightHasA = Math.random() < 0.6, fa = rightHasA ? Rv : L;
  const P = [{ f: sq ? (x) => x * x + q1 : (x) => m1 * x + q1, a: -Infinity, b: a, inB: !rightHasA, tex: sq ? polyTeX([1, 0, q1]) : polyTeX([m1, q1]) }, { f: (x) => m2 * x + q2, a, b: Infinity, inA: rightHasA, tex: polyTeX([m2, q2]) }];
  const lo = Math.min(L, Rv) - 5, fig = (k) => pieceFig(P, { xr: [a - 4, a + 4], yr: [lo, lo + 12], upto: k >= 2 ? 2 : k >= 1 ? 1 : 0, yt: 2 });
  const fT = `f(x) = \\begin{cases} ${P[0].tex}, & x ${rightHasA ? '\\lt' : '\\le'} ${a} \\\\ ${P[1].tex}, & x ${rightHasA ? '\\ge' : '\\gt'} ${a} \\end{cases}`;
  return { title: 'Check the join', again: true, fig, steps: [
    { q: `$${fT}$. $\\lim_{x \\to ${a}^-} f(x)$ =`, num: { v: L, miss: [[Rv, 'which', 'That is the right-hand piece.']].filter(([v]) => v !== L) }, w: 'Left of the join: the first piece.', line: `$\\lim_{x \\to ${a}^-} = ${L}$` },
    { q: `$\\lim_{x \\to ${a}^+} f(x)$ =`, num: { v: Rv, miss: [[L, 'which', 'That is the left-hand piece.']].filter(([v]) => v !== Rv) }, w: 'Right of the join: the second piece.', line: `$\\lim_{x \\to ${a}^+} = ${Rv}$` },
    { q: `$\\lim_{x \\to ${a}} f(x)$ =`, num: { v: meet ? L : 'dne', chips: true, miss: meet ? [['dne', 'both', 'Both sides gave the same number.']] : [[L, 'both', 'The right side disagrees.'], [Rv, 'both', 'The left side disagrees.']] }, w: meet ? 'Both sides agree.' : 'The sides disagree: a jump.', line: `$\\lim_{x \\to ${a}} ${meet ? '= ' + L : '\\text{ does not exist}'}$` },
    { q: `$f(${a})$ =`, num: { v: fa, miss: [[rightHasA ? L : Rv, 'which', `Look at the signs: which piece has the $=$ at ${a}?`]].filter(([v]) => v !== fa) }, w: `The piece with $${rightHasA ? '\\ge' : '\\le'}$ owns $x = ${a}$.`, line: `$f(${a}) = ${fa}$` },
    { q: `Is $f$ continuous at $x = ${a}$?`, o: meet ? ['yes', 'no'] : ['no', 'yes'], gap: 'three', w: meet ? 'All three checks pass.' : 'The limit does not exist, so no.', line: `<b>${meet ? 'Continuous' : 'Not continuous'} at $x = ${a}$</b>` },
  ] }; };

/* ---- 02 Find k so it joins ---- */
function kFig(t) {
  const k = 1.5 * ease(Math.min(1, t / 6));
  const G = gp({ xr: [-1, 4], yr: [-1, 10], xt: 1, yt: 2, fs: [{ f: (x) => k * x + 1, b: 2 }, { f: (x) => x * x, a: 2 }], holes: [[2, 2 * k + 1]], dots: [[2, 4]], marks: [[2, '2']] });
  return svg(G.s + txt(G.X(-0.8), G.Y(9.2), 'k = ' + fx(k, 2), { a: 'start', size: 14, c: '#1F4FE0' }), 360, 214, 'The left piece kx + 1 turns as k grows until it meets x² at x = 2');
}
const KK_W = () => ({ dur: 8, draw: kFig, read: (t) => { const k = 1.5 * ease(Math.min(1, t / 6)); return [['k', fx(k, 2)], ['left at 2: 2k + 1', fx(2 * k + 1, 2)], ['right at 2', '4']]; },
  cap: (t) => (t < 6 ? 'Turn the left piece by changing k…' : '…until 2k + 1 = 4: k = 1.5, and the pieces meet.') });
const KK_P = () => ({ title: 'Find k so it joins', scene: KK_W(), steps: [
  { q: '$f(x) = kx + 1$ for $x \\lt 2$, $x^2$ for $x \\ge 2$. The right side at 2 gives', num: { v: 4, miss: [[5, 'which', 'Right of 2 is $x^2$.']] }, w: '$2^2 = 4$.', at: 0 },
  { q: 'The left side at 2 gives $2k + 1$. Continuous needs $2k + 1 = 4$, so $k$ =', num: { v: 1.5, keys: true, miss: [[2.5, 'kset', '$2k = 4 - 1 = 3$.'], [4, 'kset', '4 is the height. Solve $2k + 1 = 4$.'], [2, 'kset', '$2k = 3$.']] }, w: '$k = \\tfrac32$.', at: 0, to: 8 },
] });
const KK_T = () => { const a = pick([-2, -1, 1, 2, 3]), b = R(-4, 4), c = pick([1, 2, -1]), d = R(-5, 5), Rv = c * a * a + d, k = (Rv - b) / a;
  if (!Number.isInteger(k * 2)) return KK_T();
  const G = (kk) => pieceFig([{ f: (x) => kk * x + b, a: -Infinity, b: a, inB: false }, { f: (x) => c * x * x + d, a, b: Infinity, inA: true }], { xr: [a - 3, a + 3], yr: [Rv - 8, Rv + 8], yt: 4 });
  return { title: 'Make it continuous', again: true, fig: (n) => G(n >= 3 ? k : 0), steps: [
    { q: `$f(x) = kx ${b < 0 ? '- ' + -b : '+ ' + b}$ for $x \\lt ${a}$, $${polyTeX([c, 0, d])}$ for $x \\ge ${a}$. Right side at $${a}$:`, num: { v: Rv, miss: [[-c * a * a + d, null, `$(${a})^2 = ${a * a}$.`]].filter(([v]) => v !== Rv) }, w: 'Put the join into the right-hand piece.', line: `right: $${Rv}$` },
    { q: `Left side at $${a}$, in terms of $k$:`, expr: { f: `${a}k+(${b})`, vars: ['k'], dom: { k: [0.5, 3] }, miss: a === 1 ? [] : [[`k+(${b})`, 'kset', `Put $x = ${a}$ in: $${a}k$.`]] }, w: 'Put the join into the left-hand piece.', line: `left: $${a}k ${b < 0 ? '- ' + -b : '+ ' + b}$` },
    { q: 'Set them equal. $k$ =', num: { v: k, keys: true, miss: [[(Rv + b) / a, 'kset', `Move the ${b} across: subtract it.`], [Rv / a, 'kset', `Do not forget the ${b}.`]].filter(([v]) => Math.abs(v - k) > 1e-9) }, w: `$${a}k = ${Rv} - (${b})$.`, line: `<b>$k = ${frac(Rv - b, a)}$</b>` },
  ] }; };

/* ---- 03 Where it breaks (HW1 Ex 16) ---- */
const fB = (x) => (x + 2) / (x * x - 4);
function breakFig(t) {
  const xb = -4.8 + 9.6 * Math.min(1, t / 6.5);
  const G = gp({ xr: [-5, 5], yr: [-5, 5], xt: 1, yt: 2, fs: [{ f: fB }], vas: [2], holes: [[-2, -0.25]], beads: [[xb, fB(xb)]] });
  return svg(G.s, 360, 214, 'The graph of (x + 2)/(x² − 4): a hole at x = −2 and a vertical asymptote at x = 2');
}
const BR_W = () => ({ dur: 7, draw: breakFig, read: (t) => { const xb = -4.8 + 9.6 * Math.min(1, t / 6.5); return [['x', fx(xb, 2)], ['x² − 4', fx(xb * xb - 4, 2)], ['f(x)', f3(fB(xb))]]; },
  cap: (t) => (t < 3.2 ? 'At x = −2 the bottom is 0: no value. The (x + 2) cancels, so it is a hole.' : 'At x = 2 the bottom is 0 and the top is not: it blows up.') });
/* a number line with candidate points to tap; zones per candidate, plus "none" */
function nline(cands, { none = false } = {}) {
  const X = (v) => 24 + ((v + 5.5) / 11) * 312; let s = line(14, 90, 346, 90, { w: 1.4 });
  for (let v = -5; v <= 5; v++) s += line(X(v), 85, X(v), 95, { w: 1 }) + txt(X(v), 114, String(v).replace('-', '−'), { size: 12, c: '#777' });
  for (const v of cands) if (!Number.isInteger(v)) s += line(X(v), 85, X(v), 95, { w: 1 }) + txt(X(v), 68, (v < 0 ? '−' : '') + (Math.abs(v) === 0.5 ? '½' : f3(Math.abs(v))), { size: 12, c: '#777' });
  if (none) s += `<rect x="286" y="14" width="58" height="30" fill="#fff" stroke="#111"/>` + txt(315, 34, 'none', { size: 13 });
  const zones = cands.map((v) => [String(v), X(v), 90, 0, 0, 11]).concat(none ? [['none', 286, 14, 58, 30]] : []);
  return { svg: svg(s, 360, 130, 'A number line: tap every x where f is not continuous'), zones, X };
}
const breakTest = (right, rem, extra) => (sel) => {
  const x = sel.filter((z) => !right.includes(z)); if (x.length) return [x.includes('none') ? 'zeros' : 'zeros', x.includes('none') ? 'There is at least one: find where the bottom is 0.' : `f is fine at ${x[0].replace('-', '−')}: the bottom is not 0 there.`, x];
  const lack = right.filter((z) => !sel.includes(z)); if (!lack.length) return null;
  if (rem.includes(lack[0])) return ['removable', `x = ${lack[0].replace('-', '−')} breaks too: the bottom is 0, so f has no value there, even though the factor cancels.`, []];
  return [extra || 'zeros', `You missed x = ${lack[0].replace('-', '−')}: find every zero of the bottom.`, []];
};
const BR_P = () => { return { title: 'Where it breaks', scene: BR_W(), steps: [
  { q: 'HW1 Ex 16(b): $f(x) = \\dfrac{x + 2}{x^2 - 4}$. Which $x$ make the bottom 0?', o: ['$x = 2$ and $x = -2$', 'only $x = 2$', 'only $x = 4$'], g: { 1: 'removable', 2: 'zeros' }, w: '$x^2 - 4 = (x - 2)(x + 2)$.', at: 0 },
  { q: 'At $x = -2$ the $(x + 2)$ cancels. $\\lim_{x \\to -2} f(x)$ =', num: { v: -0.25, keys: true, miss: [['dne', 'removable', 'Cancel first: $\\dfrac{1}{x - 2} \\to -\\tfrac14$.'], [0.25, null, '$\\dfrac{1}{-2 - 2}$.']] }, w: '$\\dfrac{1}{-4}$.', at: 0, to: 3.2 },
  { q: 'So is $f$ continuous at $x = -2$?', o: ['no: $f(-2)$ has no value (a hole)', 'yes: the limit exists'], g: { 1: 'removable' }, w: 'The limit exists, but $f(-2)$ does not: still a break, a removable one.', at: 3.2, to: 7 },
] }; };
const breakCase = () => pick([
  () => { const a = pick([-4, -3, -2, -1, 1, 2, 3]), b = pick([-3, -1, 0, 1, 2, 4].filter((v) => v !== a)); return { tex: `\\dfrac{${polyTeX([1, -a])}}{${polyTeX([1, -(a + b), a * b])}}`, right: [a, b], rem: [a], f: (x) => (x - a) / ((x - a) * (x - b)), lim: 1 / (a - b), at: a }; },
  () => { const c = pick([2, 1]), h = -1 / c; return { tex: `\\dfrac{x}{${polyTeX([c, 1, 0])}}`, right: [0, h], rem: [0], f: (x) => x / (c * x * x + x), lim: 1, at: 0, half: h }; },
  () => { const p = pick([-3, 1, 2, 5]), q = pick([1, 4, 9]); return { tex: `\\dfrac{${polyTeX([1, p])}}{${polyTeX([1, 0, q])}}`, right: [], rem: [], f: (x) => (x + p) / (x * x + q) }; },
])();
const BR_T = () => { const C = breakCase(), cands = [...new Set([-4, -3, -2, -1, 0, 1, 2, 3, 4, ...C.right])].sort((a, b) => a - b), NL = nline(cands, { none: true }), right = C.right.length ? C.right.map(String) : ['none'];
  const graph = () => svg(gp({ xr: [-5, 5], yr: [-5, 5], xt: 1, yt: 2, fs: [{ f: C.f }], holes: C.rem.map((r) => [r, C.f(r + 1e-7)]), vas: C.right.filter((r) => !C.rem.includes(r)) }).s, 360, 214);
  const steps = [{ q: `$f(x) = ${C.tex}$. Tap every $x$ where $f$ is not continuous (or none).`, multi: { zones: NL.zones, right, test: breakTest(right, C.rem.map(String)) }, w: C.right.length ? 'Where the bottom is 0.' : 'The bottom is never 0.', line: C.right.length ? `breaks at $x = ${C.right.map((r) => (Number.isInteger(r) ? r : frac(-1, Math.round(-1 / r)))).join(',\\ ')}$` : 'no breaks: continuous everywhere' }];
  if (C.rem.length) steps.push({ q: `At $x = ${C.at}$ the factor cancels. $\\lim_{x \\to ${C.at}} f(x)$ =`, num: { v: C.lim, keys: true, miss: [['dne', 'removable', 'Cancel first, then put the number in.']] }, w: 'Cancel, then substitute.', line: `$x = ${C.at}$: removable (limit $${frac(Math.round(C.lim * 60), 60)}$, no value)` },
    { q: `So at $x = ${C.at}$, $f$ is…`, o: ['not continuous: a hole', 'continuous: the limit exists'], g: { 1: 'removable' }, w: 'No value there, so not continuous.' });
  return { title: 'Find every break', again: true, fig: (k) => (k >= 1 ? graph() : NL.svg), steps };
};

const LAB = { key: 'm195cont', title: 'Continuity', plates: [
  { id: 'join', title: 'Do the pieces meet?', watch: JO_W, predict: JO_P, turn: JO_T },
  { id: 'k', title: 'Find k so it joins', watch: KK_W, predict: KK_P, turn: KK_T },
  { id: 'breaks', title: 'Where it breaks', watch: BR_W, predict: BR_P, turn: BR_T },
] };

/* ---- Exam: HW1 Ex 10, a three-piece function; then new pieces ---- */
function hw10(fresh) {
  let c1 = -2, s2 = 1, m3 = 2, c3 = 0;
  if (fresh) ({ c1, s2, m3, c3 } = retry(() => { const q = { c1: pick([-3, -2, -1, 1, 2]), s2: pick([1, 2]), m3: pick([1, 2, 3]), c3: R(-3, 3) }; const at2 = 4 * q.s2, r2 = 2 * q.m3 + q.c3; return q.c1 !== 0 && Math.abs(at2 - r2) !== 1 ? q : null; }));
  const p1 = (t) => t + c1, p2 = (t) => s2 * t * t, p3 = (t) => m3 * t + c3;
  const L0 = c1, R0 = 0, L2 = 4 * s2, R2 = 2 * m3 + c3, m2 = L2 === R2;
  const P = [{ f: p1, a: -Infinity, b: 0, inB: false }, { f: p2, a: 0, b: 2, inA: true, inB: true }, { f: p3, a: 2, b: Infinity, inA: false }];
  const tex = `f(t) = \\begin{cases} ${polyTeX([1, c1], 't')}, & t \\lt 0 \\\\ ${polyTeX([s2, 0, 0], 't')}, & 0 \\le t \\le 2 \\\\ ${polyTeX([m3, c3], 't')}, & t \\gt 2 \\end{cases}`;
  const NL = nline([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
  const fig = (st) => (st === 'line' ? NL.svg : st === 'all' ? pieceFig(P, { xr: [-3, 4], yr: [-6, Math.max(9, R2 + 2, L2 + 2)], xt: 1, yt: 2, xl: 't' }) : svg(line(40, 30, 320, 30, { c: '#E3E3E3' }) + txt(180, 24, 'its graph appears at the end', { size: 12, c: '#999', w: 700 }), 360, 40, 'The graph appears at the end'));
  const right = m2 ? ['0'] : ['0', '2'];
  const steps = [
    { part: 'a', use: 'side', q: '$\\lim_{t \\to 0^-} f(t)$ =', num: { v: L0, miss: [[R0, 'which', 'Left of 0 is the first piece.']] }, w: 'First piece.', gap: 'which', state: 'given', line: `$\\lim_{t \\to 0^-} = ${L0}$` },
    { part: 'a', use: 'side', q: '$\\lim_{t \\to 0^+} f(t)$ =', num: { v: R0, miss: [[L0, 'which', 'Right of 0 is the middle piece.']] }, w: 'Middle piece.', gap: 'which', state: 'given', line: `$\\lim_{t \\to 0^+} = 0$` },
    { part: 'a', use: 'agree', why: true, q: '$\\lim_{t \\to 0} f(t)$ =', num: { v: 'dne', chips: true, miss: [[L0, 'both', 'The right side gave 0.'], [0, 'both', `The left side gave ${L0}.`]] }, w: 'The sides disagree.', gap: 'both', state: 'given', line: `<b>$\\lim_{t \\to 0}$ does not exist</b>` },
    { part: 'b', use: 'inside', why: true, q: '$\\lim_{t \\to 1} f(t)$ =', num: { v: s2, miss: [[m3 + c3, 'which', '1 is inside $0 \\le t \\le 2$.'], [1 + c1, 'which', '1 is inside $0 \\le t \\le 2$.']].filter(([v]) => v !== s2) }, w: 'Inside a piece: just put the number in.', gap: 'which', state: 'given', line: `<b>$\\lim_{t \\to 1} = ${s2}$</b>` },
    { part: 'c', use: 'side', q: '$\\lim_{t \\to 2^-} f(t)$ =', num: { v: L2, miss: [[R2, 'which', 'Left of 2 is the middle piece.']].filter(([v]) => v !== L2) }, w: 'Middle piece.', gap: 'which', state: 'given', line: `$\\lim_{t \\to 2^-} = ${L2}$` },
    { part: 'c', use: 'side', q: '$\\lim_{t \\to 2^+} f(t)$ =', num: { v: R2, miss: [[L2, 'which', 'Right of 2 is the last piece.']].filter(([v]) => v !== R2) }, w: 'Last piece.', gap: 'which', state: 'given', line: `$\\lim_{t \\to 2^+} = ${R2}$` },
    { part: 'c', use: 'agree', q: '$\\lim_{t \\to 2} f(t)$ =', num: { v: m2 ? L2 : 'dne', chips: true, miss: m2 ? [['dne', 'both', 'Both sides gave the same number.']] : [[L2, 'both', 'The sides disagree.'], [R2, 'both', 'The sides disagree.']] }, w: m2 ? 'Both sides agree.' : 'The sides disagree.', gap: 'both', state: 'given', line: `<b>$\\lim_{t \\to 2} ${m2 ? '= ' + L2 : '\\text{ does not exist}'}$</b>` },
    { part: 'd', use: 'three', why: true, q: 'Tap every $t$ where $f$ is not continuous.', multi: { zones: NL.zones, right, test: (sel) => { const x = sel.filter((z) => !right.includes(z)); if (x.length) return ['three', `At t = ${x[0].replace('-', '−')} one formula holds on both sides: no break.`, x]; const lack = right.filter((z) => !sel.includes(z)); return lack.length ? ['three', `At t = ${lack[0]} the sides disagree: a jump.`, []] : null; } }, w: 'Breaks only where the sides disagree.', gap: 'three', state: 'line', after: 'all', line: `<b>Not continuous at $t = ${right.join(',\\ ')}$</b>` },
  ];
  return { marks: 7, fig, steps, states: { given: 'the formula', line: 'tap the breaks', all: 'its graph' },
    text: `$${tex}$`, parts: [['a', 2, 'Find $\\lim_{t \\to 0} f(t)$.'], ['b', 1, 'Find $\\lim_{t \\to 1} f(t)$.'], ['c', 2, 'Find $\\lim_{t \\to 2} f(t)$.'], ['d', 2, 'Where is $f$ not continuous?']],
    trap: 'At a join the formula changes, so check each side with its own piece. At $t = 1$ nothing changes: just put 1 into $t^2$.' };
}
LAB.sheet = [
  ['side', 'One side: use the piece that holds on that side'],
  ['agree', 'Two-sided: exists only if both sides agree'],
  ['inside', 'Inside one piece: put the number in'],
  ['three', 'Continuous at $a$: $f(a)$ exists, the limit exists, they are equal'],
];
LAB.exams = [{ id: 'hw10', src: 'HW1·10', title: 'A three-piece function', make: hw10 }];

LAB.gaps = {
  which: { name: 'Use the piece that holds on that side', see: { plate: 'join', from: 0, to: 4 },
    why: 'For $x \\to a^-$ use the piece written for $x \\lt a$; for $x \\to a^+$ the piece for $x \\gt a$. The value $f(a)$ comes from the piece with the $=$ sign.',
    alt: 'Read the conditions as directions: "$x \\lt 3$" is everything to the left of 3 on the number line.',
    drill: () => { const a = R(-2, 3), m1 = pick([1, 2, -1]), q1 = R(-3, 3), m2 = pick([3, -2]), q2 = R(-3, 3), side = pick([-1, 1]), v = side < 0 ? m1 * a + q1 : m2 * a + q2; return { q: `$f(x) = ${polyTeX([m1, q1])}$ for $x \\lt ${a}$, $${polyTeX([m2, q2])}$ for $x \\ge ${a}$. $\\lim_{x \\to ${a}^${side < 0 ? '-' : '+'}} f(x)$ =`, num: { v, miss: [[side < 0 ? m2 * a + q2 : m1 * a + q1, 'which', 'That is the other piece.']].filter(([w]) => w !== v) }, w: side < 0 ? 'Left: the first piece.' : 'Right: the second piece.' }; } },
  both: { name: 'Check both sides at a join', see: { plate: 'join', from: 4, to: 8 },
    why: 'At a join, the two-sided limit exists only if the left piece and the right piece arrive at the same height. Different heights: it does not exist.',
    alt: 'Put the join into both formulas. Same number: that is the limit. Different: a jump, no limit.',
    drill: () => { const a = R(-1, 3), m1 = pick([1, 2]), q1 = R(-2, 2), m2 = pick([-1, 3]), meet = Math.random() < 0.5, q2 = m1 * a + q1 - m2 * a + (meet ? 0 : pick([-2, 2])); const L = m1 * a + q1, Rv = m2 * a + q2; return { q: `$f(x) = ${polyTeX([m1, q1])}$ for $x \\lt ${a}$, $${polyTeX([m2, q2])}$ for $x \\ge ${a}$. $\\lim_{x \\to ${a}} f(x)$ =`, num: { v: meet ? L : 'dne', chips: true, miss: meet ? [['dne', 'both', 'Both sides give the same number.']] : [[L, 'both', 'The right side disagrees.'], [Rv, 'both', 'The left side disagrees.']] }, w: `Left $${L}$, right $${Rv}$.` }; } },
  three: { name: 'Continuous = three checks', see: { plate: 'join', from: 3, to: 5 },
    why: 'Continuous at $a$ means: $f(a)$ has a value, $\\lim_{x \\to a} f(x)$ exists, and the two are equal. A change of formula at $a$ is fine if all three pass.',
    alt: 'You can draw it through $x = a$ without lifting the pen.',
    drill: () => { const a = R(-1, 3), m = pick([1, 2, -1]), q = R(-2, 2), L = m * a + q, bump = pick([0, 0, 2, -3]); return { q: `$f(x) = ${polyTeX([m, q])}$ for $x \\ne ${a}$, and $f(${a}) = ${L + bump}$. Continuous at $${a}$?`, o: bump ? ['no', 'yes'] : ['yes', 'no'], gap: 'three', w: bump ? `The limit is ${L}, but $f(${a}) = ${L + bump}$.` : 'All three checks pass.' }; } },
  kset: { name: 'Set the two sides equal, then solve', see: { plate: 'k', from: 0, to: 8 },
    why: 'For continuity at the join, put the join into the left piece and into the right piece, set them equal and solve for $k$.',
    alt: 'Write left $=$ right as one equation, e.g. $2k + 1 = 4$; then move the number across and divide.',
    drill: () => { const a = pick([1, 2, 3]), b = R(-3, 3), Rv = a * a + R(-2, 2), k = (Rv - b) / a; return { q: `$kx ${b < 0 ? '- ' + -b : '+ ' + b}$ for $x \\lt ${a}$ meets ${Rv === a * a ? '$x^2$' : `$x^2 ${Rv - a * a < 0 ? '- ' + (a * a - Rv) : '+ ' + (Rv - a * a)}$`} at $x = ${a}$ when $k$ =`, num: { v: k, keys: true, miss: [[(Rv + b) / a, 'kset', 'Subtract the constant, then divide.']].filter(([v]) => Math.abs(v - k) > 1e-9) }, w: `$${a}k ${b < 0 ? '- ' + -b : '+ ' + b} = ${Rv}$.` }; } },
  removable: { name: 'A hole is still a break', see: { plate: 'breaks', from: 0, to: 3.2 },
    why: 'When a factor cancels, the limit exists, but the original $f$ still has no value there ($\\tfrac00$). No value: not continuous. It is called removable.',
    alt: 'Continuity needs $f(a)$ itself. Cancelling changes the formula, not the function’s gap at $a$.',
    drill: () => { const a = pick([-3, -1, 2, 4]), b = pick([1, -2, 3].filter((v) => v !== a)); return { q: `$f(x) = \\dfrac{${polyTeX([1, -a])}}{${polyTeX([1, -(a + b), a * b])}}$. Is $f$ continuous at $x = ${a}$?`, o: ['no: a hole', 'yes: the factor cancels'], gap: 'removable', w: `$f(${a})$ is $\\tfrac00$: no value.` }; } },
  zeros: { name: 'Every zero of the bottom', see: { plate: 'breaks', from: 0, to: 7 },
    why: 'A fraction of polynomials breaks exactly where its bottom is 0. Factor the bottom and find every root, including $x = 0$ and fractions.',
    alt: '$2x^2 + x = x(2x + 1)$: zero at $x = 0$ and at $x = -\\tfrac12$. Do not divide by $x$ and lose the 0.',
    drill: () => { const C = breakCase(), cands = [...new Set([-4, -3, -2, -1, 0, 1, 2, 3, 4, ...C.right])].sort((a, b) => a - b), NL = nline(cands, { none: true }), right = C.right.length ? C.right.map(String) : ['none']; return { fig: NL.svg, q: `$f(x) = ${C.tex}$. Tap every break (or none).`, multi: { zones: NL.zones, right, test: breakTest(right, C.rem.map(String)) }, w: 'Where the bottom is 0.' }; } },
};
const tagC = (f, gs) => (...a) => { const P = f(...a); P.steps.forEach((s, i) => { if (gs[i] && !s.gap) s.gap = gs[i]; }); return P; };
const TAGS = { join: [['which', 'which', 'which', 'three'], ['which', 'which', 'both', 'which', 'three']], k: [['which', 'kset'], ['which', 'kset', 'kset']], breaks: [['zeros', 'removable', 'removable'], ['zeros', 'removable', 'removable']] };
LAB.plates.forEach((p) => { const [pg, tg] = TAGS[p.id]; p.predict = tagC(p.predict, pg); p.turn = tagC(p.turn, tg); });
