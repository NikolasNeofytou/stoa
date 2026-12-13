/* MATH-101 chapter 9, introduction to calculus, answered by doing (13 Dec 2026), after his HW sheet: read values and
   one-sided limits off a graph, type "does not exist" when the sides disagree, tap every x where f is not continuous
   and every x where it is not differentiable. Rules from his lecture notes 9: a limit exists iff both one-sided limits
   exist and are equal; continuous at c needs the limit, f(c), and the two equal; not differentiable where not
   continuous or at a corner. make(false) gives the lab's own graph, make(true) a new one. */
const LXR = [-4, 6], LYR = [-2, 5.5];
function lgraph(G, o = {}) {
  const fs = [{ f: G.p1, a: LXR[0], b: G.a }, { f: G.p2, a: G.a, b: G.c }, { f: G.p3, a: G.c, b: LXR[1] }];
  const holes = [[G.a, G.p1(G.a)], [G.b, G.p2(G.b)]], dots = [[G.a, G.p2(G.a)], [G.b, G.D], [LXR[0], G.p1(LXR[0])], [LXR[1], G.p3(LXR[1])]];
  const P = gp({ xr: LXR, yr: LYR, fs, holes, dots, xt: 1, yt: 1, marks: o.mark !== undefined ? [[o.mark, '']] : [], guides: o.guide ? [o.guide] : [] });
  const zones = range(LXR[0] + 1, LXR[1] - 1).map((v) => [String(v), N1(P.X(v)), N1(P.Y(0)), 0, 0, 11]);
  return { s: svg(P.s, 360, 214, 'The graph of f'), zones };
}
const PAPER9 = { a: -1, b: 2, c: 5, p1: (x) => 1 - 0.3 * (x + 1) ** 2, p2: (x) => 3 - (x + 1) / 3, p3: (x) => 1 + 2 * (x - 5), D: 4 };
function newGraph() {
  return retry(() => {
    const a = R(-3, 0), b = a + R(2, 3), c = b + R(2, 3); if (c > 5) return null;
    const J = R(0, 4), m = pick([-1, 1, -0.5, 0.5, 1 / 3, -1 / 3]), p2 = (x) => J + m * (x - a), vb = p2(b), vc = p2(c);
    if (![vb, vc].every((v) => Number.isInteger(+v.toFixed(6)) && v >= -1 && v <= 5)) return null;
    let L = R(-1, 4); if (L === J) return null; const s1 = pick([-0.3, 0.3, 0.5, -0.5]), p1 = (x) => L + s1 * (x - a) * Math.abs(x - a) * -1;
    if (p1(LXR[0]) < LYR[0] + 0.3 || p1(LXR[0]) > LYR[1] - 0.3) return null;
    const m3 = pick([2, -2, 1.5, -1.5]); if (m3 === m) return null; const p3 = (x) => vc + m3 * (x - c); if (p3(LXR[1]) < LYR[0] + 0.3 || p3(LXR[1]) > LYR[1] - 0.3) return null;
    const D = R(0, 5); if (D === vb) return null;
    return { a, b, c, p1, p2, p3, D };
  });
}
const nv = (v) => +(+v).toFixed(4);
function ml1(fresh) {
  const G = fresh ? newGraph() : PAPER9, { a, b, c, D } = G, L = nv(G.p1(a)), J = nv(G.p2(a)), H = nv(G.p2(b)), K = nv(G.p2(c)), base = lgraph(G);
  const tex = (v) => (Number.isInteger(v) ? String(v) : frac(Math.round(v * 3), 3));
  const lim = (at, side) => `$\\displaystyle\\lim_{x \\to ${at}${side ? '^' + side : ''}} f(x)$ =`;
  const steps = [
    { part: 'a', q: `$f(${a})$ =`, num: { v: J, chips: true, miss: [[L, 'dot', `The open circle at height ${tex(L)} is not a value. The filled dot at ${tex(J)} is f(${a}).`]] }, w: 'The filled dot.', line: `$f(${a}) = ${tex(J)}$`, gap: 'dot', state: 'm' + a },
    { part: 'a', q: `$f(${b})$ =`, num: { v: D, chips: true, miss: [[H, 'val-lim', `The curve heads for ${tex(H)}, but at x = ${b} itself there is a hole there; the value is the filled dot.`]] }, w: 'The filled dot above or below the hole.', line: `$f(${b}) = ${D}$`, gap: 'val-lim', state: 'm' + b },
    { part: 'a', q: `$f(${c})$ =`, num: { v: K, chips: true, miss: [] }, w: 'On the curve, at the corner.', line: `$f(${c}) = ${tex(K)}$`, state: 'm' + c },
    { part: 'b', q: lim(a, '-'), num: { v: L, chips: true, miss: [[J, 'one-side', 'From the left: follow the curve coming in from smaller x.']] }, w: 'Come in from the left: the curve heads for the open circle.', line: `$\\lim_{x \\to ${a}^-} f(x) = ${tex(L)}$`, gap: 'one-side', state: 'm' + a },
    { part: 'b', q: lim(a, '+'), num: { v: J, chips: true, miss: [[L, 'one-side', 'From the right: follow the curve coming in from bigger x.']] }, w: 'From the right the curve starts at the filled dot.', line: `$\\lim_{x \\to ${a}^+} f(x) = ${tex(J)}$`, gap: 'one-side', state: 'm' + a },
    { part: 'b', q: lim(a), num: { v: 'dne', chips: true, miss: [[L, 'two-sided', 'The two sides disagree, so the limit does not exist.'], [J, 'two-sided', 'The two sides disagree, so the limit does not exist.']] }, w: `Left ${tex(L)}, right ${tex(J)}: different, so it does not exist.`, line: `$\\lim_{x \\to ${a}} f(x)$ does not exist ($${tex(L)} \\ne ${tex(J)}$)`, gap: 'two-sided', state: 'm' + a },
    { part: 'b', q: lim(b, '-'), num: { v: H, chips: true, miss: [[D, 'val-lim', 'A limit is where the curve heads, not the lone dot.']] }, w: 'The curve heads for the hole.', line: `$\\lim_{x \\to ${b}^-} f(x) = ${tex(H)}$`, gap: 'val-lim', state: 'm' + b },
    { part: 'b', q: lim(b), num: { v: H, chips: true, miss: [[D, 'val-lim', `The value f(${b}) = ${D} does not matter for the limit.`], ['dne', 'val-lim', 'Both sides head for the same height: the limit exists, even with a hole.']] }, w: 'Both sides agree on the hole’s height.', line: `$\\lim_{x \\to ${b}} f(x) = ${tex(H)}$ (but $f(${b}) = ${D}$)`, gap: 'val-lim', state: 'm' + b },
    { part: 'b', q: lim(c), num: { v: K, chips: true, miss: [['dne', 'corner', 'A corner is still joined up: both sides reach the same height.']] }, w: 'Both sides meet at the corner.', line: `$\\lim_{x \\to ${c}} f(x) = ${tex(K)}$`, gap: 'corner', state: 'm' + c },
    { part: 'c', q: 'Tap every x where f is not continuous.', multi: { zones: base.zones, right: [String(a), String(b)], test: (sel) => { if (sel.length === 2 && sel.includes(String(a)) && sel.includes(String(b))) return null; if (sel.includes(String(c))) return ['corner', `At x = ${c} the graph is joined up: a corner is continuous.`, [String(c)]]; const ex = sel.filter((v) => ![a, b].map(String).includes(v)); if (ex.length) return ['cont', `The graph has no break at ${ex.join(', ')}.`, ex]; return [sel.includes(String(a)) ? 'removable' : 'cont', sel.includes(String(a)) ? `x = ${b} too: the limit is ${tex(H)} but f(${b}) = ${D}.` : `x = ${a} too: the graph jumps there.`, []]; }, hint: 'Tap the points on the x-axis, then check.' }, w: `Jump at ${a}; at ${b} the limit and the value differ.`, line: `Not continuous at $x = ${a}$ (jump) and $x = ${b}$ (limit $\\ne f(${b})$); continuous on $[-4, ${a}) \\cup (${a}, ${b}) \\cup (${b}, 6]$`, gap: 'cont', state: 'g', after: 'gc' },
    { part: 'd', q: 'Tap every x where f is not differentiable.', multi: { zones: base.zones, right: [a, b, c].map(String), test: (sel) => { const r = [a, b, c].map(String); if (sel.length === 3 && r.every((v) => sel.includes(v))) return null; const ex = sel.filter((v) => !r.includes(v)); if (ex.length) return ['corner', `f is smooth at ${ex.join(', ')}.`, ex]; if (!sel.includes(String(c))) return ['corner', `x = ${c} too: a corner has no single tangent.`, []]; return ['diff-cont', 'Not continuous means not differentiable: include every break.', []]; }, hint: 'Breaks and corners.' }, w: `${a} and ${b} (not continuous) and ${c} (corner).`, line: `Not differentiable at $x = ${a}, ${b}, ${c}$; differentiable on $(-4, ${a}) \\cup (${a}, ${b}) \\cup (${b}, ${c}) \\cup (${c}, 6)$`, gap: 'corner', state: 'gc', after: 'gd' },
  ];
  const fig = (st) => { if (st === 'g') return base.s; if (st === 'gc' || st === 'gd') { const P = lgraph(G, {}); const X = (v) => 30 + ((v - LXR[0]) / (LXR[1] - LXR[0])) * 318; const mk = (st === 'gc' ? [a, b] : [a, b, c]).map((v) => `<line x1="${N1(X(v))}" y1="12" x2="${N1(X(v))}" y2="190" stroke="#C8102E" stroke-width="1.2" stroke-dasharray="4 4"/>`).join(''); return P.s.replace(/<\/svg>\s*$/, mk + '</svg>'); } return lgraph(G, { mark: +st.slice(1) }).s; };
  return { marks: 18, steps, states: {}, fig, text: 'The graph of f on [−4, 6] is shown. Find each value or limit, if it exists, then the intervals where f is continuous and where it is differentiable.',
    parts: [['a', 3, `$f(${a})$, $f(${b})$, $f(${c})$`], ['b', 6, `Limits at $x = ${a}$, $${b}$ and $${c}$`], ['c', 5, 'Where is f continuous?'], ['d', 4, 'Where is f differentiable?']],
    trap: 'A filled dot is the value; an open circle is only where the curve heads. A corner is continuous but not differentiable.' };
}

const LAB = { key: 'm101l', title: 'Limits from a graph', plates: [] };
LAB.sheet = [
  ['val', 'f(c): the filled dot at x = c'],
  ['lim', 'Limit: where the curve heads from each side'],
  ['ex', 'A limit exists iff both one-sided limits are equal'],
  ['cont', 'Continuous at c: the limit exists, f(c) exists, and they are equal'],
  ['diff', 'Not differentiable: not continuous, or a corner'],
];
LAB.exams = [{ id: 'g1', src: 'HW 9', title: 'Read the graph', make: (fresh) => { const X = ml1(fresh), u = { a: 'val', b: 'lim', c: 'cont', d: 'diff' }, seen = new Set(); X.steps.forEach((s) => { if (seen.has(s.part)) return; seen.add(s.part); s.use = u[s.part]; if (s.part === 'c') s.why = true; }); return X; } }];

/* a tiny graph for the drills: one feature at x = 1 */
function mini(kind) {
  const f = (x) => 1 + 0.5 * x, fs = kind === 'jump' ? [{ f, a: -3, b: 1 }, { f: (x) => 3 + 0.5 * (x - 1), a: 1, b: 4 }] : kind === 'corner' ? [{ f, a: -3, b: 1 }, { f: (x) => 1.5 - 1.5 * (x - 1), a: 1, b: 4 }] : [{ f, a: -3, b: 4 }];
  const holes = kind === 'jump' ? [[1, 1.5]] : kind === 'hole' ? [[1, 1.5]] : [], dots = kind === 'jump' ? [[1, 3]] : kind === 'hole' ? [[1, 3.5]] : [];
  return svg(gp({ xr: [-3, 4], yr: [-1, 4.5], fs, holes, dots, marks: [[1, '1']] }).s, 360, 214, 'A graph with a feature at x = 1');
}
LAB.gaps = {
  dot: { name: 'Filled dot = value, open circle = no value', fig: () => mini('jump'), why: 'f(c) is the height of the filled dot at x = c. An open circle marks a height the curve reaches for but does not take.', alt: 'Ask: where would I put my pencil at exactly x = c? On the filled dot.',
    drill: () => pick([() => ({ q: '$f(1)$ =', num: { v: 3, chips: true, miss: [[1.5, 'dot', 'Open circle: not the value.']] }, fig: mini('jump'), w: 'The filled dot at 3.' }), () => ({ q: '$f(1)$ =', num: { v: 3.5, chips: true, miss: [[1.5, 'dot', 'Open circle.']] }, fig: mini('hole'), w: 'The filled dot at 3.5.' })])() },
  'val-lim': { name: 'The limit ignores the value at c', fig: () => mini('hole'), why: 'The limit is the height the curve approaches as x gets close to c, from both sides. What happens exactly at c (a dot elsewhere, or nothing at all) does not change it.', alt: 'Cover the line x = c with your finger: the limit is what you can still read.',
    drill: () => pick([() => ({ q: '$\\lim_{x \\to 1} f(x)$ =', num: { v: 1.5, chips: true, miss: [[3.5, 'val-lim', 'That is f(1).'], ['dne', 'val-lim', 'Both sides agree.']] }, fig: mini('hole'), w: 'Both sides head for 1.5.' }), () => ({ q: '$f(1)$ =', num: { v: 3.5, chips: true, miss: [[1.5, 'val-lim', 'That is the limit.']] }, fig: mini('hole'), w: 'The filled dot.' })])() },
  'one-side': { name: 'Left means from smaller x', fig: () => mini('jump'), why: '$x \\to c^-$: x comes in from the left, through values smaller than c. $x \\to c^+$: from the right.', alt: 'The minus sign points to the negative side of the number line.',
    drill: () => pick([() => ({ q: '$\\lim_{x \\to 1^-} f(x)$ =', num: { v: 1.5, chips: true, miss: [[3, 'one-side', 'That is the right side.']] }, fig: mini('jump'), w: 'From the left: 1.5.' }), () => ({ q: '$\\lim_{x \\to 1^+} f(x)$ =', num: { v: 3, chips: true, miss: [[1.5, 'one-side', 'That is the left side.']] }, fig: mini('jump'), w: 'From the right: 3.' })])() },
  'two-sided': { name: 'Sides disagree: does not exist', fig: () => mini('jump'), why: 'The two-sided limit exists only when both one-sided limits exist and are equal (Theorem 1 in his notes). At a jump they differ, so it does not exist.', alt: 'Two people walking in from either side must meet at the same height.',
    drill: () => pick([() => ({ q: '$\\lim_{x \\to 1} f(x)$ =', num: { v: 'dne', chips: true, miss: [[1.5, 'two-sided', 'Left only.'], [3, 'two-sided', 'Right only.']] }, fig: mini('jump'), w: '1.5 ≠ 3.' }), () => ({ q: '$\\lim_{x \\to 1} f(x)$ =', num: { v: 1.5, chips: true, miss: [['dne', 'two-sided', 'Both sides agree here.']] }, fig: mini('hole'), w: 'Both sides: 1.5.' })])() },
  removable: { name: 'A hole with a stray dot is not continuous', fig: () => mini('hole'), why: 'Continuous at c needs three things: the limit exists, f(c) exists, and they are equal. A hole with the dot somewhere else fails the last one.', alt: 'Could you draw through x = c without lifting the pencil? Not if you have to jump to the dot.',
    drill: () => pick([() => ({ q: 'Is f continuous at x = 1?', o: ['No: the limit 1.5 is not f(1) = 3.5', 'Yes: the limit exists'], fig: mini('hole'), w: 'Limit and value differ.' }), () => ({ q: 'Is f continuous at x = 1?', o: ['Yes: no break at all', 'No: 1 is marked'], fig: mini('smooth'), w: 'No break.' })])() },
  cont: { name: 'Continuous: limit = value', fig: () => mini('jump'), why: 'At a jump the limit does not exist; at a hole f(c) is missing or elsewhere. Both break continuity. Everywhere else on a joined-up curve, f is continuous.', alt: 'Pencil test: every place you must lift the pencil is a point of discontinuity.',
    drill: () => pick([() => ({ q: 'Is f continuous at x = 1?', o: ['No: it jumps', 'Yes: f(1) exists'], fig: mini('jump'), w: 'The limit does not exist.' }), () => ({ q: 'Is f continuous at x = 1?', o: ['Yes: the pieces meet', 'No: it changes direction'], fig: mini('corner'), w: 'A corner is joined up.' })])() },
  corner: { name: 'A corner: continuous, not differentiable', fig: () => mini('corner'), why: 'At a corner the graph is joined (continuous) but the slope jumps from one value to another, so there is no single tangent: not differentiable.', alt: 'Roll a ruler along the curve: at a corner it tips over suddenly.',
    drill: () => pick([() => ({ q: 'At x = 1, f is…', o: ['continuous, not differentiable', 'differentiable', 'not continuous'], fig: mini('corner'), w: 'A corner.' }), () => ({ q: 'At x = 1, f is…', o: ['differentiable', 'continuous, not differentiable', 'not continuous'], fig: mini('smooth'), w: 'Smooth: no corner, no break.' })])() },
  'diff-cont': { name: 'Not continuous → not differentiable', fig: () => mini('jump'), why: 'Differentiable at c implies continuous at c. So every point where f breaks is also a point where it is not differentiable.', alt: 'A tangent needs a single point to touch: at a break there is none.',
    drill: () => pick([() => ({ q: 'f jumps at x = 1. Differentiable there?', o: ['No', 'Yes'], fig: mini('jump'), w: 'Not continuous, so not differentiable.' }), () => ({ q: 'f has a hole at x = 1. Differentiable there?', o: ['No', 'Yes, if the sides are smooth'], fig: mini('hole'), w: 'Not continuous, so not differentiable.' })])() },
};
