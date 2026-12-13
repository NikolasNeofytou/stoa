/* MATH-101 Practice Midterm 1 (chapters 1-3: sets, relations, functions) and the pigeonhole principle, answered by doing
   (13 Dec 2026): tap every element of a set on the Venn diagram, tap the regions a described set lives in, fill the
   counting Venn from the centre out, tap the pairs of a relation on its grid, add the pairs a closure needs, tap the
   immediate predecessors on the Hasse diagram, type inverses and compositions. make(false) gives the paper's own
   numbers, make(true) new ones. Every wrong move names a gap with its fix loop. */
const K1 = '#1F4FE0', KI = '#111', KM = '#9A9A9A';
const co = (n, v) => (n === 1 ? v : n === -1 ? '-' + v : n + v);
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const brace = (a) => (a.length ? `\\{${a.join(', ')}\\}` : '\\emptyset');
const plural = (a) => (a.length === 1 ? `${a[0]} does` : `${a.join(', ')} do`);
/* a multi test: right ids, known wrong answers [[ids, gap, note]], else say what is extra or missing */
function setTest(right, wrongs, gap, say = (x) => x) {
  right = right.map(String);
  const W = wrongs.map(([w, g, n]) => [w.map(String), g, n]).filter(([w]) => w.length && !sameSet(w, right));
  return (sel) => {
    if (sameSet(sel, right)) return null;
    const extra = sel.filter((x) => !right.includes(x)), lack = right.filter((x) => !sel.includes(x));
    for (const [w, g, n] of W) if (sameSet(sel, w)) return [g, n, extra];
    if (extra.length) return [gap, `${plural(extra.map(say))} not belong (marked).`, extra];
    return [gap, lack.length === 1 ? 'One is missing.' : `${lack.length} are missing.`, []];
  };
}
const mstep = (right, wrongs, gap, zones, say) => ({ zones, right: right.map(String), test: setTest(right, wrongs, gap, say) });

/* ---------- Venn diagrams: elements placed in their regions (common.js venn() draws the glass circles) ---------- */
const VSLOT = { A: [[64, 80], [84, 70], [78, 96]], B: [[196, 80], [176, 70], [182, 96]], C: [[114, 176], [146, 176], [130, 190]], AB: [[120, 72], [140, 72], [130, 56]],
  AC: [[90, 124], [106, 126], [98, 140]], BC: [[170, 124], [154, 126], [162, 140]], ABC: [[130, 104], [130, 120]], out: [[22, 190], [44, 190], [66, 190], [22, 168]] };
const REGS = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'out'];
const regOf = (x, S) => ['A', 'B', 'C'].filter((n) => S[n].includes(x)).join('') || 'out';
const regIn = (k, pr) => pr(k.includes('A'), k.includes('B'), k.includes('C'));
function vennEls(S, U, o = {}) {
  const cnt = {}, pos = {}; let t = '';
  for (const x of U) { const k = regOf(x, S), j = (cnt[k] = (cnt[k] || 0) + 1), [px, py] = VSLOT[k][j - 1]; pos[x] = [px, py];
    t += `<text x="${px}" y="${py + 4.5}" text-anchor="middle" font-size="13" font-weight="800" fill="${o.on && o.on.includes(x) ? K1 : KI}" style="stroke:none">${x}</text>`; }
  return { s: venn({ shade: o.shade || [], names: o.names }).replace(/<\/svg>\s*$/, t + '</svg>'), zones: U.map((x) => [String(x), pos[x][0], pos[x][1], 0, 0, 10]) };
}
const regZones = () => REGS.map((k) => [k, VPOS[k][0], VPOS[k][1], 0, 0, k === 'ABC' ? 10 : 13]);

/* ---------- Q1 set operations on U = {1, ..., 12} ---------- */
const P1 = [
  ['a', 'B \\cup C', (a, b, c) => b || c, [[(a, b, c) => b && c, 'cup-cap', '∪ keeps everything in either set. ∩ keeps only the overlap.']]],
  ['b', 'A \\cap B', (a, b) => a && b, [[(a, b) => a || b, 'cup-cap', '∩ keeps only what is in both.']]],
  ['c', 'A^c', (a) => !a, [[(a) => a, 'comp', 'That is A itself. The complement is everything else in U.'], [(a, b, c) => !a && (b || c), 'comp', 'The numbers outside all three circles are in U and not in A: they belong too.']]],
  ['d', 'A - C', (a, b, c) => a && !c, [[(a, b, c) => c && !a, 'diff', 'That is C − A. A − C starts from A and removes what is in C.'], [(a, b, c) => a && c, 'diff', 'That is A ∩ C, the part you remove.']]],
  ['e', 'B \\mathbin{\\triangle} C', (a, b, c) => b !== c, [[(a, b, c) => b || c, 'sym', '△ is the union without the overlap: in exactly one of the two.'], [(a, b, c) => b && !c, 'sym', 'That is only B − C. Add C − B.'], [(a, b, c) => c && !b, 'sym', 'That is only C − B. Add B − C.']]],
  ['f', 'A \\cap B \\cap C', (a, b, c) => a && b && c, [[(a, b) => a && b, 'cup-cap', 'In all three: the middle region only.']]],
  ['g', '(A \\cup B)^c \\cap C', (a, b, c) => !(a || b) && c, [[(a, b) => !(a || b), 'brackets', 'That is $(A \\cup B)^c$. Now keep only what is also in C.'], [(a, b, c) => (a || b) && c, 'comp', 'You dropped the complement: outside $A \\cup B$.']]],
  ['h', '(A \\cap C) \\cup B^c', (a, b, c) => (a && c) || !b, [[(a, b, c) => (a && c) || b, 'comp', '$B^c$, not B: everything outside B.'], [(a, b, c) => a && c, 'brackets', 'That is only $A \\cap C$. Add everything outside B.'], [(a, b) => !b, 'brackets', 'That is only $B^c$. Add $A \\cap C$.']]],
];
const U12 = range(1, 12);
function mq1(fresh) {
  let S = { A: [1, 3, 7, 9, 10, 11], B: [4, 5, 6, 7, 10, 12], C: [4, 6, 8, 9, 11] };
  if (fresh) S = retry(() => { const T = { A: [], B: [], C: [] }; for (const x of U12) for (const n of 'ABC') if (Math.random() < 0.45) T[n].push(x);
    const cnt = {}; U12.forEach((x) => { const k = regOf(x, T); cnt[k] = (cnt[k] || 0) + 1; });
    if (REGS.some((k) => (cnt[k] || 0) > VSLOT[k].length) || ['A', 'B', 'C'].some((n) => T[n].length < 4)) return null;
    return P1.every(([p, , pr, W]) => { const r = U12.filter((x) => pr(...'ABC'.split('').map((n) => T[n].includes(x)))); return (p === 'f' || r.length) && W.every(([w]) => !sameSet(r, U12.filter((x) => w(...'ABC'.split('').map((n) => T[n].includes(x)))))); }) ? T : null; });
  const mem = (x) => ['A', 'B', 'C'].map((n) => S[n].includes(x)), of = (pr) => U12.filter((x) => pr(...mem(x)));
  const steps = P1.map(([p, tex, pr, W]) => { const r = of(pr); return { part: p, q: `Tap every element of $${tex}$, then check.`, multi: { ...mstep(r, W.map(([w, g, n]) => [of(w), g, n]), 'setop', vennEls(S, U12).zones), hint: 'Tap the numbers on the diagram. Nothing tapped means ∅.' },
    w: `$${tex} = ${brace(r)}$.`, line: `$${tex} = ${brace(r)}$`, gap: 'setop', state: 'q', after: 's' + p }; });
  const fig = (st) => { const P = P1.find((q) => 's' + q[0] === st); return vennEls(S, U12, P ? { shade: REGS.filter((k) => regIn(k, P[2])), on: of(P[2]) } : {}).s; };
  return { marks: 16, fig, steps, states: {}, text: `$U = \\{1, 2, \\dots, 12\\}$, $A = ${brace(S.A)}$, $B = ${brace(S.B)}$, $C = ${brace(S.C)}$. List the elements of each set.`,
    parts: P1.map(([p, tex]) => [p, 2, `$${tex}$`]), trap: '$B \\mathbin{\\triangle} C$ is the union without the overlap: do not drop an element that is in only one set. A complement includes the numbers outside every circle.' };
}

/* ---------- Q2 express sets with A (evens), B (multiples of m), C (n ≤ N) ---------- */
function mq2(fresh) {
  const m = fresh ? pick([3, 5, 7]) : 5, N = fresh ? retry(() => { const n = R(14, 30); const k = Math.floor(n / m); return k >= 3 && k <= 6 && n % m ? n : null; }) : 21;
  const mult = range(1, N).filter((x) => x % m === 0), oddM = mult.filter((x) => x % 2), rest = range(1, N).filter((x) => x % 2 && x % m), Z = regZones();
  const reg = (k) => `$${{ AB: 'A \\cap B - C', ABC: 'A \\cap B \\cap C', BC: 'B \\cap C - A', C: 'C - (A \\cup B)' }[k] || k}$`;
  const steps = [
    { part: 'a', q: `$\\{${2 * m}n : n \\in \\mathbb{N}\\}$: tap every region its numbers fall in.`, multi: { ...mstep(['AB', 'ABC'], [[['ABC'], 'bound', `${2 * m}n goes on forever: ${2 * m * Math.ceil((N + 1) / (2 * m))} is bigger than ${N}, so it lies outside C.`]], 'region', Z, reg), hint: 'Tap the regions, then check.' }, w: `Even and multiples of ${m}: inside A and B, some inside C and some beyond ${N}.`, gap: 'region', state: 'r', after: 'a' },
    { part: 'a', q: 'So the set is…', o: ['$A \\cap B$', '$A \\cup B$', '$A \\cap B \\cap C$'], g: { 1: 'cup-cap', 2: 'bound' }, w: 'Both regions together: $A \\cap B$.', line: `$\\{${2 * m}n\\} = A \\cap B$`, gap: 'region', state: 'a' },
    { part: 'b', q: `$${brace(mult)}$: tap its regions.`, multi: { ...mstep(['BC', 'ABC'], [[['ABC'], 'region', `${oddM.join(' and ')} ${oddM.length > 1 ? 'are' : 'is'} odd: outside A.`], [['BC'], 'region', `${mult.filter((x) => x % 2 === 0).join(' and ')} ${mult.length - oddM.length > 1 ? 'are' : 'is'} even: inside A too.`]], 'region', Z, reg) }, w: 'Odd ones outside A, even ones inside A; all in B and C.', gap: 'region', state: 'r', after: 'b' },
    { part: 'b', q: 'So the set is…', o: ['$B \\cap C$', '$B \\cup C$', '$B - A$'], g: { 1: 'cup-cap', 2: 'diff' }, w: `Multiples of ${m} that are at most ${N}.`, line: `$${brace(mult)} = B \\cap C$`, gap: 'region', state: 'b' },
    { part: 'c', q: `$${brace(oddM)}$: tap its regions.`, multi: { ...mstep(['BC'], [[['BC', 'ABC'], 'diff', 'Only the odd ones: they are outside A.']], 'region', Z, reg) }, w: 'Odd multiples of ' + m + ' up to ' + N + ': in B and C, not in A.', gap: 'region', state: 'r', after: 'c' },
    { part: 'c', q: 'So the set is…', o: ['$(B - A) \\cap C$', '$B \\cap C$', '$(A - B) \\cap C$'], g: { 1: 'diff', 2: 'diff' }, w: 'Take the evens (A) out of $B \\cap C$.', line: `$${brace(oddM)} = (B - A) \\cap C$`, gap: 'region', state: 'c' },
    { part: 'd', q: `$${brace(rest)}$: tap its regions.`, multi: { ...mstep(['C'], [[['C', 'BC'], 'diff', `${oddM.join(', ')} ${oddM.length > 1 ? 'are' : 'is'} not in the set: they are multiples of ${m}.`]], 'region', Z, reg) }, w: `Odd, not a multiple of ${m}, at most ${N}: C with A and B taken out.`, gap: 'region', state: 'r', after: 'd' },
    { part: 'd', q: 'So the set is…', o: ['$C - (A \\cup B)$', '$C - A$', '$C - (A \\cap B)$'], g: { 1: 'diff', 2: 'brackets' }, w: 'Odd removes A, not a multiple of ' + m + ' removes B.', line: `$${brace(rest)} = C - (A \\cup B)$`, gap: 'region', state: 'd' },
    { part: 'e', q: `$\\{(x, y) : x = ${m}n,\\ y \\text{ odd}\\}$ is…`, o: ['$B \\times A^c$', '$A^c \\times B$', '$B \\cap A^c$'], g: { 1: 'pairs', 2: 'pairs' }, w: 'Ordered pairs: a Cartesian product, first coordinate from B, second from the odds $A^c$.', line: `$= B \\times A^c$`, gap: 'pairs', state: 'r' },
  ];
  const sh = { a: ['AB', 'ABC'], b: ['BC', 'ABC'], c: ['BC'], d: ['C'] };
  return { marks: 10, steps, states: {}, fig: (st) => venn({ shade: sh[st] || [], names: ['A', 'B', 'C'], U: 'ℕ' }),
    text: `$A = \\{2n : n \\in \\mathbb{N}\\}$ (evens), $B = \\{${m}n : n \\in \\mathbb{N}\\}$, $C = \\{n \\in \\mathbb{N} : n \\le ${N}\\}$. Express each set with set operations on A, B and C.`,
    parts: [['a', 2, `$\\{${2 * m}n : n \\in \\mathbb{N}\\}$`], ['b', 2, `$${brace(mult)}$`], ['c', 2, `$${brace(oddM)}$`], ['d', 2, `$${brace(rest)}$`], ['e', 2, `$\\{(x, y) : x = ${m}n,\\ y \\text{ odd}\\}$`]],
    trap: 'Find the regions first, then name them. A set of ordered pairs is a Cartesian product, never an intersection.' };
}

/* ---------- Q3 three-set counting: fill the Venn from the centre out ---------- */
function mq3(fresh) {
  let g = { ABC: 2, AB: 3, AC: 5, BC: 1, A: 4, B: 2, C: 7, out: 6 };
  if (fresh) g = retry(() => { const q = { ABC: R(1, 4), AB: R(1, 6), AC: R(1, 6), BC: R(1, 6), A: R(2, 9), B: R(2, 9), C: R(2, 9), out: R(2, 8) }; return new Set(Object.values(q)).size >= 6 ? q : null; });
  const nA = g.A + g.AB + g.AC + g.ABC, nB = g.B + g.AB + g.BC + g.ABC, nC = g.C + g.AC + g.BC + g.ABC, nAB = g.AB + g.ABC, nAC = g.AC + g.ABC, nBC = g.BC + g.ABC;
  const tot = nA + nB + nC - nAB - nAC - nBC + g.ABC, N = tot + g.out;
  const steps = [];
  const pair = (k, n, L) => steps.push({ part: 'f', q: `${L} only (not the third):`, num: { v: g[k], miss: [[n, 'ie-centre', `${n} includes the ${g.ABC} in the middle. Take them out: ${n} − ${g.ABC}.`]] }, w: `$${n} - ${g.ABC} = ${g[k]}$.`, line: `${L} only: $${n} - ${g.ABC} = ${g[k]}$`, gap: 'ie-centre', state: k });
  const one = (k, n, a, b, L, x, y) => steps.push({ part: 'f', q: `${L} only:`, num: { v: g[k], miss: [[n - x - y, 'ie-centre', `${x} and ${y} both contain the middle ${g.ABC}: you took it out twice. Subtract the region numbers ${g[a]}, ${g[b]} and ${g.ABC}.`], [n - g[a] - g[b], 'ie-centre', `Take the middle ${g.ABC} out too.`]] }, w: `$${n} - ${g[a]} - ${g[b]} - ${g.ABC} = ${g[k]}$.`, line: `${L} only: $${n} - ${g[a]} - ${g[b]} - ${g.ABC} = ${g[k]}$`, gap: 'ie-centre', state: k });
  pair('AB', nAB, 'Accounting and business'); pair('AC', nAC, 'Accounting and computing'); pair('BC', nBC, 'Business and computing');
  one('A', nA, 'AB', 'AC', 'Accounting', nAB, nAC); one('B', nB, 'AB', 'BC', 'Business', nAB, nBC); one('C', nC, 'AC', 'BC', 'Computing', nAC, nBC);
  steps.forEach((s) => (s.part = 'a'));
  steps.push({ part: 'a', q: 'At least one of the three:', num: { v: tot, miss: [[nA + nB + nC, 'ie-sum', 'That counts everyone in an overlap two or three times. Add the seven region numbers instead.'], [nA + nB + nC - nAB - nAC - nBC, 'ie-sum', `Add the middle back: $+ ${g.ABC}$.`]] }, w: `$${nA} + ${nB} + ${nC} - ${nAB} - ${nAC} - ${nBC} + ${g.ABC} = ${tot}$, the seven regions added.`, line: `$|A \\cup B \\cup C| = ${nA} + ${nB} + ${nC} - ${nAB} - ${nAC} - ${nBC} + ${g.ABC} = ${tot}$`, gap: 'ie-sum', state: 'all' });
  steps.push({ part: 'b', q: 'None of the three:', num: { v: g.out, miss: [[N - (nA + nB + nC), 'ie-sum', 'Use the true total from (a).']] }, w: `$${N} - ${tot}$.`, line: `None: $${N} - ${tot} = ${g.out}$`, state: 'out' });
  steps.push({ part: 'c', q: 'Only accounting:', num: { v: g.A, miss: [[nA, 'ie-centre', `${nA} is everyone in accounting, overlaps included.`]] }, w: 'Read the A-only region.', line: `Only accounting: ${g.A}`, gap: 'ie-centre', state: 'all' });
  steps.push({ part: 'd', q: 'Business or computing:', num: { v: nB + nC - nBC, miss: [[nB + nC, 'ie-sum', `The ${nBC} in both are counted twice: subtract once.`], [g.B + g.C, 'ie-sum', '"Or" includes the overlaps.']] }, w: `$|B \\cup C| = ${nB} + ${nC} - ${nBC}$.`, line: `$|B \\cup C| = ${nB} + ${nC} - ${nBC} = ${nB + nC - nBC}$`, gap: 'ie-sum', state: 'all' });
  steps.push({ part: 'e', q: 'Accounting and business, not computing:', num: { v: g.AB, miss: [[nAB, 'ie-centre', `Not computing: take out the ${g.ABC} in all three.`]] }, w: `$${nAB} - ${g.ABC}$.`, line: `$|(A \\cap B) - C| = ${g.AB}$`, gap: 'ie-centre', state: 'all' });
  const order = ['AB', 'AC', 'BC', 'A', 'B', 'C'];
  const fig = (st) => { const k = order.indexOf(st), lab = { ABC: g.ABC }; order.forEach((r, i) => { if (st === 'all' || st === 'out' || i < k) lab[r] = g[r]; }); if (st === 'out') lab.out = g.out; return venn({ labels: lab, cur: k >= 0 ? st : st === 'out' ? 'out' : null, names: ['A', 'B', 'C'] }); };
  return { marks: 10, fig, steps, states: {}, text: `Of ${N} students, ${nA} study accounting (A), ${nB} business (B) and ${nC} computer science (C). ${nAB} study A and B, ${nAC} study A and C, ${nBC} study B and C, and ${g.ABC} study all three.`,
    parts: [['a', 2, 'How many study at least one of the three?'], ['b', 2, 'How many study none?'], ['c', 2, 'How many study only accounting?'], ['d', 2, 'How many study business or computer science?'], ['e', 2, 'How many study accounting and business but not computer science?']],
    trap: 'Fill the diagram from the middle out, and subtract region numbers, not overlap totals: an overlap total already contains the middle.' };
}

/* ---------- Q4 a relation between two sets: pairs on a grid, matrix, function, inverse ---------- */
function latt(X, Y, on, o = {}) { // x across, y up; returns svg + zones
  const W = 360, dx = Math.min(64, 250 / Math.max(1, X.length - 1)), dy = Math.min(46, 130 / Math.max(1, Y.length - 1)), x0 = 70, y0 = 40 + dy * (Y.length - 1), H = y0 + 30;
  let s = line(x0 - 20, y0 + 14, x0 + dx * (X.length - 1) + 24, y0 + 14, { c: '#CFCFCF', w: 1 }) + line(x0 - 20, y0 + 14, x0 - 20, y0 - dy * (Y.length - 1) - 18, { c: '#CFCFCF', w: 1 });
  const zones = [];
  X.forEach((x, i) => (s += txt(x0 + dx * i, y0 + 30, String(x), { size: 12, w: 800, c: '#555' })));
  Y.forEach((y, j) => (s += txt(x0 - 34, y0 - dy * j + 4, String(y), { size: 12, w: 800, c: '#555' })));
  X.forEach((x, i) => Y.forEach((y, j) => { const px = x0 + dx * i, py = y0 - dy * j, k = `${x},${y}`, in_ = on.includes(k); s += `<circle cx="${px}" cy="${py}" r="${in_ ? 6.5 : 4}" fill="${in_ ? K1 : '#C9C9C9'}"/>`; zones.push([k, px, py, 0, 0, 13]); }));
  s += txt(x0 + dx * (X.length - 1) + 30, y0 + 30, o.xl || 'x', { size: 12, it: true, c: '#777' }) + txt(x0 - 34, y0 - dy * (Y.length - 1) - 22, o.yl || 'y', { size: 12, it: true, c: '#777' });
  return { s: svg(s, W, H + 12, o.label || 'The pairs as a grid of dots'), zones };
}
function bip(X, Y, P) { // the digraph between two sets
  const W = 360, H = 200, yA = (i) => 26 + (i * 150) / Math.max(1, X.length - 1), yB = (j) => 26 + ((j + 0.5) * 150) / Y.length;
  let s = '';
  for (const [x, y] of P) s += arr(80, yA(X.indexOf(x)), 272, yB(Y.indexOf(y)), { c: K1, w: 1.8 });
  X.forEach((x, i) => (s += `<circle cx="70" cy="${yA(i)}" r="5" fill="${KI}"/>` + txt(52, yA(i) + 4, String(x), { size: 13, w: 800 })));
  Y.forEach((y, j) => (s += `<circle cx="282" cy="${yB(j)}" r="5" fill="${KI}"/>` + txt(300, yB(j) + 4, String(y), { size: 13, w: 800 })));
  return svg(s + txt(70, 196, 'A', { size: 13, it: true, c: '#777' }) + txt(282, 196, 'B', { size: 13, it: true, c: '#777' }), W, H, 'The digraph of R');
}
const RULES = [
  ['x + y \\text{ is odd}', (x, y) => (x + y) % 2 === 1], ['x + y \\text{ is even}', (x, y) => (x + y) % 2 === 0], ['x \\gt y', (x, y) => x > y],
  ['x + y \\le 4', (x, y) => x + y <= 4], ['y \\text{ divides } x', (x, y) => x % y === 0], ['x - y \\ge 1', (x, y) => x - y >= 1],
];
function mq4(fresh) {
  const [rt, rf] = fresh ? pick(RULES.slice(1)) : RULES[0], A = [1, 2, 3, 4], B = fresh ? pick([[1, 2], [1, 2, 3]]) : [1, 2];
  const AB = A.flatMap((x) => B.map((y) => [x, y])), Rp = AB.filter(([x, y]) => rf(x, y)), Rk = Rp.map(([x, y]) => `${x},${y}`), pt = (P) => P.map(([x, y]) => `(${x}, ${y})`).join(', ');
  const isF = A.every((x) => Rp.filter(([a]) => a === x).length === 1), lacks = A.filter((x) => !Rp.some(([a]) => a === x)), many = A.filter((x) => Rp.filter(([a]) => a === x).length > 1);
  const L1 = latt(A, B, []), Inv = Rp.map(([x, y]) => `${y},${x}`), L2 = latt(B, A, [], { xl: 'y', yl: 'x' });
  const fo = isF ? ['Yes: every x in A has exactly one arrow out', 'No: two arrows arrive at the same y', 'No: not every pair of A × B is in R']
    : [lacks.length ? `No: ${lacks[0]} has no arrow out` : `No: ${many[0]} has two arrows out`, 'Yes: every y in B is hit', 'Yes: R is a set of pairs'];
  const steps = [
    { part: 'a', q: '$|A \\times B|$ =', num: { v: A.length * B.length, miss: [[A.length + B.length, 'cart', '$|A \\times B| = |A| \\cdot |B|$: one pair for each choice of x and y.']] }, w: `$${A.length} \\times ${B.length}$.`, line: `$A \\times B$ = {${pt(AB)}}, ${AB.length} pairs`, gap: 'cart', state: 'g' },
    { part: 'b', q: `Tap every pair $(x, y)$ with $${rt}$.`, multi: { ...mstep(Rk, [[AB.filter(([x, y]) => !rf(x, y)).map(([x, y]) => `${x},${y}`), 'rel-rule', 'Those are exactly the pairs that fail the rule.']], 'rel-rule', L1.zones, (k) => `(${k})`) }, w: 'Check the rule for each dot.', line: `$R$ = {${pt(Rp)}}`, gap: 'rel-rule', state: 'g', after: 'R' },
    { part: 'c', q: 'How many arrows does the digraph of R have?', num: { v: Rp.length, miss: [[AB.length, 'cart', 'Only pairs in R get an arrow, not all of $A \\times B$.']] }, w: 'One arrow per pair of R.', line: 'Digraph: ' + Rp.map(([x, y]) => `$${x} \\to ${y}$`).join(', ') + `, ${Rp.length} arrows`, state: 'R', after: 'd' },
    ...B.map((y) => ({ part: 'd', q: `Matrix of R: fill the column $y = ${y}$.`, grid: { head: ['$x$'], rows: A.map((x) => [String(x)]), col: `$y = ${y}$`, ans: A.map((x) => (rf(x, y) ? 'T' : 'F')), why: () => ['rel-rule', 'T where $(x, ' + y + ') \\in R$, F where it is not.'] }, w: `T where $${rt}$.`, line: `column ${y}: ${A.map((x) => (rf(x, y) ? 'T' : 'F')).join(' ')}`, gap: 'rel-rule', state: 'd' })),
    { part: 'e', q: 'Is R a function from A to B?', o: fo, g: { 1: 'func', 2: 'func' }, w: 'A function: every element of A has exactly one arrow out. What arrives at B does not matter.', line: `${fo[0].split(':')[0]}: ${fo[0].split(': ')[1]}`, gap: 'func', state: 'd' },
    { part: 'f', q: 'Tap every pair of $R^{-1}$.', multi: { ...mstep(Inv, [[Rk.filter((k) => L2.zones.some(([z]) => z === k)), 'inverse', 'Those are pairs of R. The inverse flips each pair: (x, y) becomes (y, x).']], 'inverse', L2.zones, (k) => `(${k})`) }, w: 'Flip every pair.', line: `$R^{-1}$ = {${Rp.map(([x, y]) => `(${y}, ${x})`).join(', ')}}`, gap: 'inverse', state: 'i' },
  ];
  const fig = (st) => (st === 'g' ? L1.s : st === 'R' ? latt(A, B, Rk).s : st === 'i' ? L2.s : bip(A, B, Rp));
  return { marks: 12, fig, steps, states: {}, text: `$R = \\{(x, y) : ${rt}\\}$ is a relation between $A = \\{1, 2, 3, 4\\}$ and $B = ${brace(B)}$.`,
    parts: [['a', 2, 'Find $A \\times B$.'], ['b', 2, 'List the pairs of R.'], ['c', 2, 'Draw the digraph of R.'], ['d', 2, 'Write the matrix of R.'], ['e', 2, 'Is R a function? Justify.'], ['f', 2, 'List the pairs of $R^{-1}$.']],
    trap: 'A function needs exactly one arrow out of every element of A. Two arrows landing on the same element of B is fine.' };
}

/* ---------- Q5 classify a relation on Z: verdicts, then a witness for every "no" ---------- */
const PROPS = ['reflexive', 'symmetric', 'antisymmetric', 'transitive'];
const CLS = [ // [rule, [R, S, A, T], {prop: [right witness, wrong, wrong]}, kind]
  ['x + y \\ge 0', [0, 1, 0, 0], { reflexive: ['$(-1, -1)$: $-2 \\lt 0$', '$(1, 1)$: $2 \\ge 0$', '$(0, 0)$: $0 \\ge 0$'], antisymmetric: ['$(1, 2)$ and $(2, 1)$, but $1 \\ne 2$', '$(1, 1)$ and $(1, 1)$', '$(-1, 1)$ and $(1, -1)$, but $-1 \\ne 1$, so it is fine'], transitive: ['$(-1, 1)$, $(1, -1)$, but not $(-1, -1)$', '$(1, 2)$, $(2, 3)$, and $(1, 3)$', '$(0, 1)$, $(1, 0)$, and $(0, 0)$'] }, 'neither'],
  ['xy \\ge 0', [1, 1, 0, 0], { antisymmetric: ['$(1, 2)$ and $(2, 1)$, but $1 \\ne 2$', '$(2, 2)$ and $(2, 2)$', '$(0, 5)$ and $(5, 0)$, and $0 = 0$'], transitive: ['$(1, 0)$, $(0, -1)$, but not $(1, -1)$', '$(1, 2)$, $(2, 3)$, and $(1, 3)$', '$(-1, -2)$, $(-2, -3)$, and $(-1, -3)$'] }, 'neither'],
  ['x - y \\text{ is even}', [1, 1, 0, 1], { antisymmetric: ['$(1, 3)$ and $(3, 1)$, but $1 \\ne 3$', '$(2, 2)$ and $(2, 2)$', '$(1, 2)$ and $(2, 1)$'] }, 'an equivalence relation'],
  ['x \\le y', [1, 0, 1, 1], { symmetric: ['$(1, 2) \\in R$ but $(2, 1) \\notin R$', '$(2, 2) \\in R$ and $(2, 2) \\in R$', '$(3, 1) \\notin R$ and $(1, 3) \\in R$, so it is fine'] }, 'a partial order'],
  ['|x - y| \\le 1', [1, 1, 0, 0], { antisymmetric: ['$(1, 2)$ and $(2, 1)$, but $1 \\ne 2$', '$(1, 1)$ and $(1, 1)$', '$(1, 3)$ and $(3, 1)$'], transitive: ['$(1, 2)$, $(2, 3)$, but not $(1, 3)$', '$(1, 1)$, $(1, 2)$, and $(1, 2)$', '$(0, 1)$, $(1, 0)$, and $(0, 0)$'] }, 'neither'],
  ['x \\lt y', [0, 0, 1, 1], { reflexive: ['$(1, 1)$: $1 \\lt 1$ is false', '$(1, 2)$: $1 \\lt 2$', '$(0, 1)$: $0 \\lt 1$'], symmetric: ['$(1, 2) \\in R$ but $(2, 1) \\notin R$', '$(1, 1) \\notin R$', '$(2, 1) \\notin R$ and $(1, 2) \\notin R$'] }, 'neither'],
];
function mq5(fresh) {
  const [rt, V, Wt, kind] = fresh ? pick(CLS.slice(1)) : CLS[0], yn = (b) => (b ? 'yes' : 'no');
  const gOf = { reflexive: 'refl', symmetric: 'symm', antisymmetric: 'anti', transitive: 'trans' };
  const steps = [{ part: 'a', q: 'Fill the verdicts: tap each cell for yes or no.', grid: { head: ['property'], rows: PROPS.map((p) => [p]), col: 'R?', vals: ['yes', 'no'], ans: V.map(yn), why: (bad) => [gOf[PROPS[bad[0]]], `Look again at ${PROPS[bad[0]]}: ${{ reflexive: 'is (x, x) in R for every x, negatives too?', symmetric: 'swap x and y: does the rule still hold?', antisymmetric: 'can you find x ≠ y with both (x, y) and (y, x) in R?', transitive: 'try a chain through 0 or a negative number.' }[PROPS[bad[0]]]}`] },
    w: 'Test negatives and 0, not only positive numbers.', line: PROPS.map((p, i) => `${p}: <b>${yn(V[i])}</b>`).join(' · '), gap: 'witness', state: 'r' }];
  PROPS.forEach((p, i) => { if (V[i] || !Wt[p]) return; steps.push({ part: 'a', q: `A witness that R is not ${p}:`, o: Wt[p], g: { 1: 'witness', 2: 'witness' }, w: 'A counterexample must satisfy the "if" part and break the "then" part.', line: `not ${p}: ${Wt[p][0]}`, gap: 'witness', state: 'r' }); });
  const ks = ['an equivalence relation', 'a partial order', 'neither'];
  steps.push({ part: 'b', q: 'So R is…', o: [kind, ...ks.filter((k) => k !== kind)], g: { 1: 'eqpo', 2: 'eqpo' }, w: 'Equivalence: reflexive, symmetric, transitive. Partial order: reflexive, antisymmetric, transitive.', line: `R is <b>${kind}</b>`, gap: 'eqpo', state: 'r' });
  return { marks: 10, steps, states: {}, fig: () => `<div class="fx">$$R = \\{(x, y) \\in \\mathbb{Z}^2 : ${rt}\\}$$</div>`, text: `Let $R = \\{(x, y) : ${rt}\\}$ on $\\mathbb{Z}$. Is it reflexive, symmetric, antisymmetric, transitive? Equivalence relation, partial order or neither?`,
    parts: [['a', 8, 'Decide each property, with a counterexample for every "no".'], ['b', 2, 'Equivalence relation, partial order or neither?']], trap: 'On $\\mathbb{Z}$ the counterexamples usually need 0 or a negative number.' };
}

/* ---------- Q6 closures on {a, b, c, d}: tap the pairs to add ---------- */
const AB4 = ['a', 'b', 'c', 'd'];
function mgrid(R0, add = [], o = {}) { // rows = first element, columns = second
  let s = ''; const zones = [], X = (j) => 110 + j * 52, Y = (i) => 34 + i * 40;
  AB4.forEach((v, j) => (s += txt(X(j), 16, v, { size: 13, it: true, w: 900, c: '#555' })));
  AB4.forEach((v, i) => (s += txt(76, Y(i) + 4, v, { size: 13, it: true, w: 900, c: '#555' })));
  AB4.forEach((u, i) => AB4.forEach((v, j) => { const k = u + v, a = R0.includes(k), b = add.includes(k); s += `<circle cx="${X(j)}" cy="${Y(i)}" r="${a || b ? 7 : 3.5}" fill="${a ? KI : b ? K1 : '#CFCFCF'}"/>`; zones.push([k, X(j), Y(i), 0, 0, 14]); }));
  s += txt(300, 196, o.cap || 'row → column', { size: 10, c: '#999', a: 'end' });
  return { s: svg(s, 360, 200, 'The relation as a grid: a dot at row x, column y means (x, y) is in R'), zones };
}
const pairTeX = (P) => brace(P.map((k) => `(${k[0]}, ${k[1]})`));
const pairTxt = (P) => (P.length ? `{${P.map((k) => `(${k[0]}, ${k[1]})`).join(', ')}}` : '∅');
function passes(R0) { let cur = R0.slice(); const out = []; while (true) { const add = []; for (const p of cur) for (const q of cur) if (p[1] === q[0]) { const k = p[0] + q[1]; if (!cur.includes(k) && !add.includes(k)) add.push(k); } if (!add.length) return out; out.push(add); cur = cur.concat(add); } }
function mq6(fresh) {
  let R0 = ['bc', 'db', 'da', 'ad'];
  if (fresh) R0 = retry(() => { const r = sample(AB4.flatMap((u) => AB4.map((v) => u + v)).filter((k) => k[0] !== k[1]), R(4, 5)); const P = passes(r); return P.length >= 2 && P.length <= 3 && P.flat().length <= 7 && r.some((k) => !r.includes(k[1] + k[0])) ? r : null; });
  const loops = AB4.map((v) => v + v).filter((k) => !R0.includes(k)), rev = R0.map((k) => k[1] + k[0]).filter((k) => !R0.includes(k)), P = passes(R0), all = R0.concat(...P);
  const sorted = (a) => a.slice().sort(), G = mgrid(R0).zones, say = (k) => `(${k[0]}, ${k[1]})`;
  const steps = [
    { part: 'a', q: 'Reflexive closure: tap every pair you must add.', multi: { ...mstep(loops, [[rev, 'cl-refl', 'Those make it symmetric. Reflexive needs a loop (x, x) at every element.']], 'cl-refl', G, say), hint: 'Tap the dots to add, then check.' }, w: 'Add every missing loop $(x, x)$.', line: `Reflexive: ${pairTxt(sorted(R0.concat(loops)))}`, gap: 'cl-refl', state: 'R', after: 'ra' },
    { part: 'b', q: 'Symmetric closure: tap every pair you must add.', multi: { ...mstep(rev, [[loops, 'cl-sym', 'Loops make it reflexive. Symmetric needs the reverse of each pair.'], [R0.map((k) => k[1] + k[0]), 'cl-sym', `Some of those reverses are already in R: ${R0.filter((k) => R0.includes(k[1] + k[0])).map(say).join(', ')}.`]], 'cl-sym', G, say) }, w: 'For each $(x, y)$ add $(y, x)$ if it is missing.', line: `Symmetric: ${pairTxt(sorted(R0.concat(rev)))}`, gap: 'cl-sym', state: 'R', after: 'rb' },
    ...P.map((add, k) => { const cur = R0.concat(...P.slice(0, k)); return { part: 'c', q: `Transitive closure, pass ${k + 1}: tap every pair the chains give.`, multi: { ...mstep(add, [[loops.filter((l) => !add.includes(l)), 'cl-trans', 'A loop only comes from a chain x → y → x.']], 'cl-trans', mgrid(cur).zones, say), hint: 'Look for x → y → z: then add (x, z).' }, w: add.map((q) => { const y = AB4.find((y) => cur.includes(q[0] + y) && cur.includes(y + q[1])); return `$(${q[0]}, ${y}), (${y}, ${q[1]})$ give $(${q[0]}, ${q[1]})$`; }).join('; ') + '.', line: `Pass ${k + 1} adds ${pairTxt(add)}`, gap: 'cl-trans', state: 'p' + k, after: 'p' + (k + 1) }; }),
    { part: 'c', q: 'One more pass adds nothing. How many pairs are in the transitive closure?', num: { v: all.length, miss: [[all.length - P[P.length - 1].length, 'cl-trans', 'Keep going: pairs from the last pass can make new chains.']] }, w: 'R and every pass added.', line: `Transitive: ${pairTxt(sorted(all))} (${all.length} pairs)`, gap: 'cl-trans', state: 'p' + P.length },
  ];
  const fig = (st) => { if (st === 'ra') return mgrid(R0, loops).s; if (st === 'rb') return mgrid(R0, rev).s; const n = st[0] === 'p' ? +st.slice(1) : 0; return n ? mgrid(R0.concat(...P.slice(0, n - 1)), P[n - 1]).s : mgrid(R0).s; };
  return { marks: 9, fig, steps, states: {}, text: `$A = \\{a, b, c, d\\}$ and $R = ${pairTeX(R0)}$.`, parts: [['a', 3, 'Find the reflexive closure.'], ['b', 3, 'Find the symmetric closure.'], ['c', 3, 'Find the transitive closure.']],
    trap: 'The transitive closure takes passes: pairs added in one pass can make new chains in the next. Stop only when a pass adds nothing.' };
}

/* ---------- Q7 divisibility order: immediate predecessors on the Hasse diagram ---------- */
function hasseOf(E) {
  const dv = (a, b) => a !== b && b % a === 0, pre = (x) => E.filter((y) => dv(y, x)), imm = (x) => pre(x).filter((y) => !pre(x).some((z) => dv(y, z)));
  const lev = {}; E.slice().sort((a, b) => a - b).forEach((x) => (lev[x] = Math.max(-1, ...pre(x).map((y) => lev[y])) + 1));
  const L = Math.max(...Object.values(lev)), pos = {};
  for (let l = 0; l <= L; l++) { const bx = (x) => { const I = imm(x); return I.length ? I.reduce((t, y) => t + pos[y][0], 0) / I.length : 0; };
    const row = E.filter((x) => lev[x] === l).sort((a, b) => bx(a) - bx(b) || a - b); row.forEach((x, i) => (pos[x] = [180 + (i - (row.length - 1) / 2) * 74, 222 - l * (196 / Math.max(1, L))])); }
  return { pre, imm, lev, L, pos };
}
function hfig(E, H, upto, cur) {
  let s = '';
  E.forEach((x) => { if (upto.includes(x)) H.imm(x).forEach((y) => (s += line(H.pos[y][0], H.pos[y][1], H.pos[x][0], H.pos[x][1], { c: '#9C9C9C', w: 1.6 }))); });
  E.forEach((x) => { const [px, py] = H.pos[x], on = x === cur; s += `<circle cx="${N1(px)}" cy="${N1(py)}" r="13" fill="${on ? K1 : '#fff'}" stroke="${on ? K1 : '#BDBDBD'}" stroke-width="1.4"/>` + txt(px, py + 4.5, String(x), { size: 12, w: 800, c: on ? '#fff' : KI }); });
  return svg(s, 360, 240, 'Hasse diagram so far');
}
function mq7(fresh) {
  let E = [2, 3, 4, 6, 9, 10, 12, 24, 48];
  if (fresh) E = pick([[2, 4, 5, 10, 20, 25, 40, 50, 100], [2, 3, 5, 6, 9, 12, 18, 27, 36], [2, 3, 6, 7, 8, 12, 14, 24, 28]]);
  const H = hasseOf(E), zs = E.map((x) => [String(x), H.pos[x][0], H.pos[x][1], 0, 0, 14]), done = [];
  const steps = [];
  E.filter((x) => H.pre(x).length).forEach((x) => {
    const P = H.pre(x), I = H.imm(x);
    steps.push({ part: 'a', q: `Tap the immediate predecessors of ${x}.`, multi: { ...mstep(I, [[P, 'hasse-imm', `${P.filter((y) => !I.includes(y)).join(', ')} ${P.length - I.length > 1 ? 'divide' : 'divides'} ${x} through another element: ${P.filter((y) => !I.includes(y)).map((y) => `${y} | ${I.find((z) => z % y === 0)} | ${x}`).join(', ')}. Immediate means nothing in between.`]], 'hasse-div', zs.filter(([k]) => +k !== x)), hint: 'Tap them on the diagram, then check.' },
      w: `Predecessors ${P.join(', ')}; immediate ${I.join(', ')}.`, line: `${x}: predecessors ${P.join(', ')}; immediate <b>${I.join(', ')}</b>`, gap: 'hasse-imm', state: 'h' + x, after: 'd' + x });
    done.push(x);
  });
  const mins = E.filter((x) => !H.pre(x).length), maxs = E.filter((x) => !E.some((y) => y !== x && y % x === 0));
  steps.push({ part: 'b', q: 'Tap every minimal element.', multi: { ...mstep(mins, [], 'maximal', zs) }, w: 'Minimal: nothing below it.', line: `Minimal: <b>${mins.join(', ')}</b>`, gap: 'maximal', state: 'all' });
  steps.push({ part: 'b', q: 'Tap every maximal element.', multi: { ...mstep(maxs, [[[Math.max(...E)], 'maximal', `Maximal means nothing above it, not the biggest: ${maxs.filter((y) => y !== Math.max(...E)).join(', ')} ${maxs.length > 2 ? 'have' : 'has'} no multiple in the set either.`]], 'maximal', zs) }, w: 'Maximal: nothing above it in the diagram, even if it sits low.', line: `Maximal: <b>${maxs.join(', ')}</b>`, gap: 'maximal', state: 'all' });
  const fig = (st) => { if (st === 'all') return hfig(E, H, E, null); const x = +st.slice(1), d = done.slice(0, done.indexOf(x) + (st[0] === 'd' ? 1 : 0)); return hfig(E, H, d, x); };
  return { marks: 10, fig, steps, states: {}, text: `$R = \\{(x, y) : x \\text{ divides } y\\}$ is a partial order on $A = ${brace(E)}$. Find the predecessors and immediate predecessors, draw the Hasse diagram, and state the minimal and maximal elements.`,
    parts: [['a', 7, 'Immediate predecessors, hence the Hasse diagram.'], ['b', 3, 'Minimal and maximal elements.']], trap: 'Only immediate predecessors get a line in the Hasse diagram. A maximal element can sit low: it just has no multiple in the set.' };
}

/* ---------- Q8 a piecewise function on Z: witnesses for "not injective" and "not surjective" ---------- */
function mq8(fresh) {
  let [p, k, q] = [2, 3, 7];
  if (fresh) [p, k, q] = retry(() => { const a = R(1, 4), b = R(2, 4), c = R(2, 9); const lo = range(-6, b - 1).map((x) => 2 * x + c), hit = (v) => (v - a >= b) || lo.includes(v); return q !== c && lo.some((v) => v - a >= b) && range(0, 10).some((v) => !hit(v)) ? [a, b, c] : null; });
  const f = (x) => (x >= k ? x + p : 2 * x + q), x0 = q - p >= k && 0 < k ? 0 : k - 1, v0 = f(x0), x1 = v0 - p;
  const strip = range(0, 10), hit = (v) => v - p >= k || (Number.isInteger((v - q) / 2) && (v - q) / 2 < k), miss = strip.filter((v) => !hit(v));
  const NL = (on) => { let s = line(20, 60, 340, 60, { c: '#CFCFCF', w: 1 }); strip.forEach((v, i) => { const x = 30 + i * 30, h = hit(v); s += `<circle cx="${x}" cy="60" r="${on && !h ? 7 : 4}" fill="${on ? (h ? '#CFCFCF' : K1) : '#9C9C9C'}"/>` + txt(x, 86, String(v), { size: 12, w: 800 }); }); return svg(s, 360, 100, 'The integers 0 to 10'); };
  const fx = `f(x) = \\begin{cases} x + ${p} & x \\ge ${k} \\\\ 2x ${q < 0 ? '-' : '+'} ${Math.abs(q)} & x \\lt ${k} \\end{cases}`;
  const steps = [
    { part: 'a', q: `$f(${x0})$ =`, num: { v: v0, miss: [[x0 + p, 'piece', `${x0} \\lt ${k}: use the second piece, $2x + ${q}$.`]] }, w: `$2(${x0}) + ${q}$.`, gap: 'piece', state: 'f' },
    { part: 'a', q: `Which $x \\ge ${k}$ gives the same value ${v0}?`, num: { v: x1, miss: [[(v0 - q) / 2, 'piece', `For $x \\ge ${k}$ use $x + ${p}$.`]] }, w: `$x + ${p} = ${v0}$.`, line: `$f(${x1}) = ${v0} = f(${x0})$ but $${x1} \\ne ${x0}$`, gap: 'piece', state: 'f' },
    { part: 'a', q: 'So f is…', o: [`not injective: two inputs give ${v0}`, 'injective: each piece is a straight line', 'injective: the pieces never meet'], g: { 1: 'inj', 2: 'inj' }, w: 'One shared value is enough to break injective.', line: '<b>Not injective.</b>', gap: 'inj', state: 'f' },
    { part: 'b', q: 'Tap every number from 0 to 10 that f never hits.', multi: { ...mstep(miss.map(String), [], 'surj', strip.map((v, i) => [String(v), 30 + i * 30, 60, 0, 0, 13])), hint: `Top piece: every integer from ${k + p} up. Bottom piece: 2x + ${q} for x below ${k}.` }, w: `Missed: ${miss.join(', ')}.`, line: `${miss[0]} is never hit: $x + ${p} = ${miss[0]}$ needs $x = ${miss[0] - p} \\lt ${k}$, and $2x + ${q} = ${miss[0]}$ needs $x = ${frac(miss[0] - q, 2)}$${(miss[0] - q) % 2 ? ' \\notin \\mathbb{Z}' : ` \\not\\lt ${k}`}`, gap: 'surj', state: 's', after: 'S' },
    { part: 'b', q: 'So f is…', o: [`not surjective: ${miss[0]} has no pre-image`, 'surjective: every x gives an integer', 'surjective: the pieces cover both parities'], g: { 1: 'surj', 2: 'surj' }, w: 'Surjective asks about the codomain: is every integer hit?', line: '<b>Not surjective.</b>', gap: 'surj', state: 'S' },
    { part: 'c', q: 'Is f invertible?', o: ['No: it is not a bijection', 'Yes: each piece can be solved for x', 'Yes: it is defined on all of $\\mathbb{Z}$'], g: { 1: 'bij', 2: 'bij' }, w: 'Invertible exactly when bijective.', line: 'Not bijective, so <b>not invertible</b>.', gap: 'bij', state: 'S' },
  ];
  return { marks: 8, steps, states: {}, fig: (st) => (st === 's' ? NL(false) : st === 'S' ? NL(true) : `<div class="fx">$$${fx}$$</div>`), text: `$f : \\mathbb{Z} \\to \\mathbb{Z}$, $${fx}$.`,
    parts: [['a', 3, 'Is f injective? Justify.'], ['b', 3, 'Is f surjective? Justify.'], ['c', 2, 'Is f invertible? Justify.']], trap: 'For a counterexample, give the actual numbers: two inputs with the same output, or one integer that is never an output.' };
}

/* ---------- Q9 a rational bijection: proof blocks, inverse and composition typed ---------- */
function mq9(fresh) {
  let [a, b, c, d, gp5, gr] = [4, 12, 2, 1, 5, 3];
  if (fresh) [a, b, c, d, gp5, gr] = retry(() => { const cc = pick([2, 3]), t = [cc * R(1, 3), R(1, 12), cc, R(1, 5), R(2, 6), R(1, 5)]; return t[3] % cc && t[1] * t[2] + t[0] * t[3] !== 0 ? t : null; });
  const k = b * c + a * d, fT = `\\dfrac{${a}x + ${b}}{${c}x - ${d}}`, ad = frac(d, c), ac = frac(a, c), sub = (v) => `(${a}${v} + ${b})(${c}${v === 'a_1' ? 'a_2' : 'a_1'} - ${d})`;
  const lines = [
    `Suppose $f(a_1) = f(a_2)$ for some $a_1, a_2 \\in A$.`,
    `Cross-multiply: $${sub('a_1')} = ${sub('a_2')}$`,
    `Expand: $${a * c}a_1a_2 - ${a * d}a_1 + ${b * c}a_2 - ${b * d} = ${a * c}a_1a_2 - ${a * d}a_2 + ${b * c}a_1 - ${b * d}$`,
    `So $${k}a_2 = ${k}a_1$, hence $a_1 = a_2$.`,
    'Therefore f is injective.',
  ];
  const steps = [
    { part: 'a', q: 'Put the proof in order. One line does not belong.', order: { lines, extra: [['Suppose $a_1 = a_2$; then $f(a_1) = f(a_2)$.', 'inj-dir', 'That is true of every function. Injective starts from $f(a_1) = f(a_2)$ and ends with $a_1 = a_2$.']] }, w: 'Start from equal outputs, end with equal inputs.', line: lines.join('<br>'), gap: 'inj-dir', state: 'f' },
    { part: 'b', q: `Let $y \\in B$. Solve $\\dfrac{${a}x + ${b}}{${c}x - ${d}} = y$ for x. $x =$`, expr: { f: `(${d}*y+${b})/(${c}*y-${a})`, vars: ['y'], miss: [[`(${c}*y-${a})/(${d}*y+${b})`, 'inv', 'Upside down.'], [`(${c}*y-${d})/(${a}*y+${b})`, 'inv', 'That is 1/f. Solve for x instead: multiply out, collect the x terms on one side.']] }, w: `$${a}x + ${b} = ${c}xy - ${d}y$, so $${co(d, 'y')} + ${b} = x(${c}y - ${a})$.`, line: `$x = \\dfrac{${co(d, 'y')} + ${b}}{${c}y - ${a}}$, defined as $y \\ne ${ac}$, and $x \\ne ${ad}$ (that would need $${c * d}y + ${b * c} = ${c * d}y - ${a * d}$, impossible). So f is <b>surjective</b>.`, gap: 'inv', state: 'f' },
    { part: 'c', q: '$f^{-1}(x) =$', expr: { f: `(${d}*x+${b})/(${c}*x-${a})`, miss: [[`(${c}*x-${d})/(${a}*x+${b})`, 'inv', 'That is $1/f(x)$, not the inverse.'], [`(${c}*x-${a})/(${d}*x+${b})`, 'inv', 'Upside down.']] }, w: 'The x from (b), with y renamed x.', line: `$f^{-1}(x) = \\dfrac{${co(d, 'x')} + ${b}}{${c}x - ${a}}$`, gap: 'inv', state: 'f' },
    { part: 'd', q: 'The domain of $f^{-1}$ is all reals except…', num: { v: a / c, miss: [[d / c, 'dom', `That is excluded from the range of $f^{-1}$. Its domain is B, the codomain of f.`]] }, w: `$x \\ne ${ac}$: the domain of $f^{-1}$ is B.`, line: `Domain of $f^{-1}$: $B = \\mathbb{R} - \\{${ac}\\}$`, gap: 'dom', state: 'f' },
    { part: 'd', q: 'The range of $f^{-1}$ is all reals except…', num: { v: d / c, miss: [[a / c, 'dom', 'Swapped: the range of $f^{-1}$ is A.']] }, w: `$${ad}$: the range is A.`, line: `Range of $f^{-1}$: $A = \\mathbb{R} - \\{${ad}\\}$`, gap: 'dom', state: 'f' },
    { part: 'e', q: `$g(x) = ${gp5}x^2 - ${gr}$. $(f \\circ g)(x)$ means…`, o: ['f(g(x)): g first', 'g(f(x)): f first', 'f(x) times g(x)'], g: { 1: 'comp-order', 2: 'comp-order' }, w: 'Read from the right: g acts first.', gap: 'comp-order', state: 'f' },
    { part: 'e', q: '$(f \\circ g)(x) =$', expr: { f: `(${a}*(${gp5}*x^2-${gr})+${b})/(${c}*(${gp5}*x^2-${gr})-${d})`, miss: [[`${gp5}*((${a}*x+${b})/(${c}*x-${d}))^2-${gr}`, 'comp-order', 'That is $g(f(x))$.']] }, w: `Put $${gp5}x^2 - ${gr}$ in place of x and simplify.`, line: `$(f \\circ g)(x) = \\dfrac{${a}(${gp5}x^2 - ${gr}) + ${b}}{${c}(${gp5}x^2 - ${gr}) - ${d}} = \\dfrac{${a * gp5}x^2 ${b - a * gr < 0 ? '-' : '+'} ${Math.abs(b - a * gr)}}{${c * gp5}x^2 - ${c * gr + d}}$`.replace(' + 0}', '}'), gap: 'comp-order', state: 'f' },
  ];
  return { marks: 15, steps, states: {}, fig: () => `<div class="fx">$$f(x) = ${fT}$$</div>`, text: `$A = \\mathbb{R} - \\{${ad}\\}$, $B = \\mathbb{R} - \\{${ac}\\}$, $f : A \\to B$, $f(x) = ${fT}$.`,
    parts: [['a', 3, 'Prove f is injective.'], ['b', 3, 'Prove f is surjective.'], ['c', 3, 'Find $f^{-1}$.'], ['d', 3, 'State the domain and range of $f^{-1}$.'], ['e', 3, `With $g(x) = ${gp5}x^2 - ${gr}$, find $(f \\circ g)(x)$.`]],
    trap: 'Injective starts from $f(a_1) = f(a_2)$. The domain of $f^{-1}$ is the codomain B of f, its range is A.' };
}

/* ---------- pigeonhole (Functions HW Q12-Q15) ---------- */
function mqp(fresh) {
  const k = fresh ? R(2, 6) : 3, n = fresh ? R(120, 400) : 200, m = 7;
  const steps = [
    { part: 'a', q: 'People needed to be sure two share a birth month:', num: { v: 13, miss: [[12, 'php', '12 people could all have different months. One more forces a repeat.'], [24, 'php', 'Twelve months are the boxes: fill each once, then one more.']] }, w: '12 months, so 12 + 1.', line: '$12 + 1 = 13$ people', gap: 'php', state: 'p' },
    { part: 'b', q: `People needed to be sure ${k + 1} share a birth month:`, num: { v: 12 * k + 1, miss: [[12 * k, 'php', `${12 * k} could be exactly ${k} in each month. One more.`], [12 * (k + 1), 'php', `With $k = ${k}$ per box the formula is $k|B| + 1$.`], [12 * (k + 1) + 1, 'php', `To force ${k + 1} in a box, fill every box with ${k} first: $${k} \\cdot 12 + 1$.`]] }, w: `$k|B| + 1$ with $k = ${k}$ and $|B| = 12$.`, line: `$${k}(12) + 1 = ${12 * k + 1}$ people`, gap: 'php', state: 'p' },
    { part: 'c', q: `${n} students, 7 days of the week. At least how many were born on the same weekday?`, num: { v: Math.ceil(n / m), miss: [[Math.floor(n / m), 'php-ceil', `$${n} / 7 = ${(n / m).toFixed(2)}$: round up, since ${Math.floor(n / m)} in every day only covers ${7 * Math.floor(n / m)}.`], [n / m, 'php-ceil', 'Not a fraction: people come whole. Round up.']] }, w: `$\\lceil ${n}/7 \\rceil$.`, line: `$\\lceil ${n}/7 \\rceil = ${Math.ceil(n / m)}$`, gap: 'php-ceil', state: 'p' },
  ];
  return { marks: 6, steps, states: {}, fig: () => `<div class="fx">$$\\text{more than } k|B| \\text{ pigeons} \\Rightarrow \\text{some box holds } k + 1$$</div>`, text: 'The pigeonhole principle: people are pigeons, months or weekdays are the boxes.',
    parts: [['a', 2, 'How many people guarantee two with the same birth month?'], ['b', 2, `How many guarantee ${k + 1} with the same birth month?`], ['c', 2, `${n} students: at least how many share a weekday of birth?`]], trap: 'Fill every box as evenly as possible first; the next pigeon forces the extra one. With a division, round up.' };
}

/* ---------- the method sheet (Say why, First moves) ---------- */
const LAB = { key: 'm101y', title: 'Practice paper 1', plates: [] };
LAB.sheet = [
  ['venn', 'Shade the regions, then read off every element'],
  ['expr', 'Place a few elements on the Venn, then name the regions'],
  ['ie', 'Fill the Venn from the centre out, with region numbers'],
  ['iex', '$|A \\cup B| = |A| + |B| - |A \\cap B|$'],
  ['cart', '$|A \\times B| = |A| \\cdot |B|$; pairs make a product'],
  ['rel', 'Test the rule pair by pair'],
  ['func', 'Function: exactly one arrow out of each x'],
  ['rinv', '$R^{-1}$: flip every pair'],
  ['props', 'Reflexive, symmetric, antisymmetric, transitive: try 0 and negatives'],
  ['eqpo', 'Equivalence: R, S, T. Partial order: R, A, T'],
  ['clos', 'Closures: loops, reverses, then chains in passes'],
  ['hasse', 'Hasse: a line only to an immediate predecessor'],
  ['max', 'Maximal: nothing above it. Minimal: nothing below'],
  ['inj', 'Injective: $f(a_1) = f(a_2) \\Rightarrow a_1 = a_2$'],
  ['surj', 'Surjective: solve $f(x) = y$; x must lie in the domain'],
  ['bij', 'Invertible exactly when bijective'],
  ['invd', '$f^{-1} : B \\to A$: domain B, range A'],
  ['comp', '$(f \\circ g)(x) = f(g(x))$: g first'],
  ['php', 'Pigeonhole: $k|B| + 1$ forces $k + 1$ in a box'],
];
const USE = { q1: 'venn', q2: { e: 'cart', '*': 'expr' }, q3: { a: 'ie', b: 'iex', c: 'ie', d: 'iex', e: 'ie' }, q4: { a: 'cart', e: 'func', f: 'rinv', '*': 'rel' }, q5: { a: 'props', b: 'eqpo' }, q6: 'clos', q7: { a: 'hasse', b: 'max' },
  q8: { a: 'inj', b: 'surj', c: 'bij' }, q9: { a: 'inj', b: 'surj', c: 'surj', d: 'invd', e: 'comp' }, ph: 'php' };
const WHY = { q3: 'a', q4: 'e', q5: 'b', q7: 'b', q9: 'e' };
const tagUse = (id, make) => (fresh) => { const X = make(fresh), u = USE[id]; const seen = new Set();
  X.steps.forEach((s) => { if (seen.has(s.part)) return; seen.add(s.part); s.use = typeof u === 'string' ? u : u[s.part] || u['*']; if (WHY[id] === s.part) s.why = true; }); return X; };
LAB.exams = [
  { id: 'q1', src: 'Q1', title: 'Set operations on a Venn', make: mq1 },
  { id: 'q2', src: 'Q2', title: 'Express sets with A, B, C', make: mq2 },
  { id: 'q3', src: 'Q3', title: 'Three-set counting', make: mq3 },
  { id: 'q4', src: 'Q4', title: 'A relation between two sets', make: mq4 },
  { id: 'q5', src: 'Q5', title: 'Classify a relation on ℤ', make: mq5 },
  { id: 'q6', src: 'Q6', title: 'Closures', make: mq6 },
  { id: 'q7', src: 'Q7', title: 'Hasse diagram', make: mq7 },
  { id: 'q8', src: 'Q8', title: 'Injective, surjective: witnesses', make: mq8 },
  { id: 'q9', src: 'Q9', title: 'Inverse and composition', make: mq9 },
  { id: 'ph', src: 'PHP', title: 'Pigeonhole', make: mqp },
];
LAB.exams.forEach((e) => (e.make = tagUse(e.id, e.make)));

/* ---------- gaps: what a wrong move shows, and a fix loop for each ---------- */
const smallU = () => { const U = range(1, 8), A = sample(U, 4).sort((x, y) => x - y), B = sample(U, 4).sort((x, y) => x - y); return { U, A, B }; };
const twoQ = (tex, f, gap, W) => { const { U, A, B } = smallU(), r = U.filter((x) => f(A.includes(x), B.includes(x))); return { q: `$U = \\{1, \\dots, 8\\}$, $A = ${brace(A)}$, $B = ${brace(B)}$. Tap every element of $${tex}$.`, multi: mstep(r, (W || []).map(([w, g, n]) => [U.filter((x) => w(A.includes(x), B.includes(x))), g, n]), gap, U.map((x, i) => [String(x), 30 + i * 43, 40, 0, 0, 14])), fig: svg(U.map((x, i) => `<circle cx="${30 + i * 43}" cy="40" r="4" fill="#C9C9C9"/>` + txt(30 + i * 43, 66, String(x), { size: 13, w: 800 })).join(''), 360, 80, 'The numbers 1 to 8'), w: `$${tex} = ${brace(r)}$.` }; };
LAB.gaps = {
  setop: { name: 'Reading a set off the Venn', why: 'Work region by region: for each number, ask the question the expression asks (in A? in B? not in C?) and keep it only if every answer fits.', alt: 'Shade the regions first, then read off every number in the shading.',
    drill: () => pick([() => twoQ('A \\cap B', (a, b) => a && b, 'setop'), () => twoQ('A - B', (a, b) => a && !b, 'setop'), () => twoQ('(A \\cup B)^c', (a, b) => !(a || b), 'setop')])() },
  'cup-cap': { name: '∪ is either, ∩ is both', why: '$A \\cup B$: everything in A, in B, or in both. $A \\cap B$: only what is in both at once.', alt: '∪ looks like a cup: it holds everything poured in from both. ∩ is the cup upside down: only the overlap.',
    drill: () => pick([() => twoQ('A \\cup B', (a, b) => a || b, 'cup-cap', [[(a, b) => a && b, 'cup-cap', 'That is the overlap only.']]), () => twoQ('A \\cap B', (a, b) => a && b, 'cup-cap', [[(a, b) => a || b, 'cup-cap', 'That is everything in either.']])])() },
  comp: { name: 'The complement is everything else in U', why: '$A^c$ is every element of the universe U that is not in A, including the ones outside every circle.', alt: 'Start from the whole list of U and cross out A.',
    drill: () => twoQ('A^c', (a) => !a, 'comp', [[(a) => a, 'comp', 'That is A.'], [(a, b) => !a && b, 'comp', 'Also the numbers in neither set.']]) },
  diff: { name: 'A − B starts from A', why: '$A - B$ keeps the elements of A that are not in B. Order matters: $B - A$ is a different set.', alt: 'Read "A − B" as "A, but not B".',
    drill: () => pick([() => twoQ('A - B', (a, b) => a && !b, 'diff', [[(a, b) => b && !a, 'diff', 'That is B − A.']]), () => twoQ('B - A', (a, b) => b && !a, 'diff', [[(a, b) => a && !b, 'diff', 'That is A − B.']])])() },
  sym: { name: '△: in exactly one of the two', why: '$A \\mathbin{\\triangle} B = (A - B) \\cup (B - A)$: the union with the overlap taken out.', alt: 'Like "exclusive or": one or the other, not both.',
    drill: () => twoQ('A \\mathbin{\\triangle} B', (a, b) => a !== b, 'sym', [[(a, b) => a || b, 'sym', 'Take the overlap out.'], [(a, b) => a && !b, 'sym', 'Add B − A.']]) },
  brackets: { name: 'Inside the brackets first, then the rest', why: 'Work out the bracket as a set, then apply the operation outside it. Keep both parts of a union; keep only the common part of an intersection.', alt: 'Write the bracket\'s set down on its own line before you go on.',
    drill: () => pick([() => twoQ('(A \\cup B)^c', (a, b) => !(a || b), 'brackets'), () => twoQ('(A - B) \\cup (B - A)', (a, b) => a !== b, 'brackets'), () => twoQ('A^c \\cap B', (a, b) => !a && b, 'brackets')])() },
  region: { name: 'Find the regions, then name them', why: 'For a described set, place a few of its numbers on the Venn: which circles is each one inside? The regions they land in are the set.', alt: 'Test one number from the set and one just outside it: what is the difference?',
    drill: () => { const x = pick([6, 9, 10, 15, 20, 25, 3, 7]); const r = ['A', 'B', 'C'].filter((n, i) => [x % 2 === 0, x % 5 === 0, x <= 21][i]).join('') || 'out'; return { q: `A = evens, B = multiples of 5, C = $\\{n \\le 21\\}$. Tap the region where ${x} sits.`, tap: { zones: regZones(), right: r, miss: {} }, fig: venn({ names: ['A', 'B', 'C'], U: 'ℕ' }), w: `${x}: ${x % 2 ? 'odd' : 'even'}, ${x % 5 ? 'not ' : ''}a multiple of 5, ${x <= 21 ? 'at most' : 'more than'} 21.` }; } },
  bound: { name: 'C cuts the set off at N', why: 'C is the numbers up to N. A set that goes on forever cannot be inside C.', alt: 'Ask: is there an element bigger than N? Then the set is not inside C.',
    drill: () => { const N = R(15, 25), m = pick([10, 6, 15]); return { q: `Is $\\{${m}n : n \\in \\mathbb{N}\\}$ a subset of $C = \\{n \\le ${N}\\}$?`, o: [`No: ${m * Math.ceil((N + 1) / m)} is bigger than ${N}`, `Yes: ${m} ≤ ${N}`], w: 'It goes on forever.' }; } },
  pairs: { name: 'Pairs make a Cartesian product', why: 'A set of ordered pairs $(x, y)$ is a Cartesian product $X \\times Y$: x comes from the first set, y from the second.', alt: 'An intersection holds numbers, never pairs.',
    drill: () => { const [p, q] = pick([['B', 'A'], ['A', 'B'], ['A^c', 'B']]); return { q: `$\\{(x, y) : x \\in ${p},\\ y \\in ${q}\\}$ =`, o: [`$${p} \\times ${q}$`, `$${q} \\times ${p}$`, `$${p} \\cap ${q}$`], w: 'First coordinate first.' }; } },
  'ie-centre': { name: 'Overlap totals contain the middle', why: '"5 study A and B" counts the 2 who study all three as well. A and B only is 5 − 2. And A only takes away the region numbers, not the overlap totals, or the middle goes twice.', alt: 'Fill the diagram from the middle out, writing region numbers. Then add regions.',
    drill: () => { const m = R(1, 4), ab = m + R(1, 6); return { q: `${ab} study A and B, ${m} study all three. A and B only:`, num: { v: ab - m, miss: [[ab, 'ie-centre', 'Take the middle out.']] }, w: `$${ab} - ${m}$.` }; } },
  'ie-sum': { name: 'Inclusion–exclusion', why: '$|A \\cup B| = |A| + |B| - |A \\cap B|$: the overlap was counted twice. With three sets subtract the three pair overlaps and add the triple back.', alt: 'Or add the region numbers of the filled diagram: no formula needed.',
    drill: () => { const a = R(8, 20), b = R(8, 20), ab = R(2, 7); return { q: `$|A| = ${a}$, $|B| = ${b}$, $|A \\cap B| = ${ab}$. $|A \\cup B|$ =`, num: { v: a + b - ab, miss: [[a + b, 'ie-sum', 'Subtract the overlap once.']] }, w: `$${a} + ${b} - ${ab}$.` }; } },
  cart: { name: '|A × B| = |A|·|B|', why: 'One pair for every choice of first element and second element.', alt: 'Draw it as a grid: |A| columns, |B| rows.',
    drill: () => { const a = R(2, 6), b = R(2, 5); return { q: `$|A| = ${a}$, $|B| = ${b}$. $|A \\times B|$ =`, num: { v: a * b, miss: [[a + b, 'cart', 'Multiply.']] }, w: `$${a} \\cdot ${b}$.` }; } },
  'rel-rule': { name: 'Test the rule pair by pair', why: 'A pair is in R exactly when it makes the rule true. Put x and y in and check, one pair at a time.', alt: 'Make a little table: x down the side, y across the top, T or F in each cell.',
    drill: () => { const [rt, rf] = pick(RULES); const A = [1, 2, 3, 4], Bs = [1, 2], L = latt(A, Bs, []); const Rk = A.flatMap((x) => Bs.filter((y) => rf(x, y)).map((y) => `${x},${y}`)); return { q: `Tap every pair with $${rt}$.`, multi: mstep(Rk, [], 'rel-rule', L.zones), fig: L.s, w: `$R = \\{${Rk.map((k) => `(${k})`).join(', ')}\\}$.` }; } },
  func: { name: 'A function: exactly one arrow out of each x', why: 'R is a function from A to B when every element of A has exactly one partner in B. Elements of B can be hit many times or not at all.', alt: 'Look only at the left side of the arrow diagram: every dot needs exactly one arrow leaving it.',
    drill: () => { const P = pick([[[1, 2], [2, 1], [3, 1]], [[1, 1], [1, 2], [2, 2], [3, 1]], [[1, 2], [3, 1]]]), ok = [1, 2, 3].every((x) => P.filter(([a]) => a === x).length === 1); return { q: `$R = \\{${P.map(([x, y]) => `(${x}, ${y})`).join(', ')}\\}$ from $\\{1, 2, 3\\}$ to $\\{1, 2\\}$. Function?`, o: ok ? ['Yes', 'No'] : ['No', 'Yes'], fig: bip([1, 2, 3], [1, 2], P), w: 'Exactly one arrow out of 1, 2 and 3.' }; } },
  inverse: { name: 'The inverse flips every pair', why: '$R^{-1} = \\{(y, x) : (x, y) \\in R\\}$: same arrows, reversed.', alt: 'Read each pair backwards.',
    drill: () => { const x = R(1, 4), y = x + R(1, 3); return { q: `$(${x}, ${y}) \\in R$. Which pair is in $R^{-1}$?`, o: [`$(${y}, ${x})$`, `$(${x}, ${y})$`, `$(${-x}, ${-y})$`], w: 'Flip it.' }; } },
  refl: { name: 'Reflexive: (x, x) for every x', why: 'Reflexive needs every element related to itself, every single one, negatives included. One x with $(x, x) \\notin R$ breaks it.', alt: 'Put y = x in the rule. Does it hold for all x?',
    drill: () => { const [rt, ok, w] = pick([['x + y \\ge 0', 0, '$-1 + (-1) \\lt 0$'], ['xy \\ge 0', 1, '$x^2 \\ge 0$ always'], ['x \\lt y', 0, '$x \\lt x$ is false'], ['x - y \\text{ even}', 1, '$x - x = 0$ is even']]); return { q: `$${rt}$ on $\\mathbb{Z}$: reflexive?`, o: ok ? ['Yes', 'No'] : ['No', 'Yes'], w }; } },
  symm: { name: 'Symmetric: swap x and y', why: 'Symmetric: whenever $(x, y) \\in R$, also $(y, x) \\in R$. Swap the letters in the rule and see if it still holds.', alt: 'x + y and xy do not care about order; x ≤ y does.',
    drill: () => { const [rt, ok] = pick([['x + y \\ge 0', 1], ['x \\le y', 0], ['|x - y| \\le 1', 1], ['x \\lt y', 0]]); return { q: `$${rt}$ on $\\mathbb{Z}$: symmetric?`, o: ok ? ['Yes', 'No'] : ['No', 'Yes'], w: 'Swap x and y.' }; } },
  anti: { name: 'Antisymmetric: both ways only if equal', why: 'Antisymmetric: if $(x, y)$ and $(y, x)$ are both in R, then $x = y$. To break it, find $x \\ne y$ related both ways.', alt: 'Symmetric relations with two different related numbers are never antisymmetric.',
    drill: () => { const [rt, ok] = pick([['x + y \\ge 0', 0], ['x \\le y', 1], ['x - y \\text{ even}', 0], ['x \\lt y', 1]]); return { q: `$${rt}$ on $\\mathbb{Z}$: antisymmetric?`, o: ok ? ['Yes', 'No'] : ['No', 'Yes'], w: ok ? 'Both ways forces x = y (or never happens).' : 'Find x ≠ y related both ways.' }; } },
  trans: { name: 'Transitive: chains x → y → z', why: 'Transitive: $(x, y)$ and $(y, z)$ in R give $(x, z)$ in R. Try chains through 0 and negatives to break it.', alt: 'For x + y ≥ 0: (−1, 1) and (1, −1) are in R, but (−1, −1) is not.',
    drill: () => { const [rt, ok] = pick([['x + y \\ge 0', 0], ['x \\le y', 1], ['xy \\ge 0', 0], ['x - y \\text{ even}', 1]]); return { q: `$${rt}$ on $\\mathbb{Z}$: transitive?`, o: ok ? ['Yes', 'No'] : ['No', 'Yes'], w: 'Try a chain through 0 or a negative.' }; } },
  witness: { name: 'A counterexample must break the rule', why: 'To show a property fails, give numbers that meet its "if" part and break its "then" part. Numbers that happen to work show nothing.', alt: 'Write the property as "if …, then …", put your numbers in, and check both halves.',
    drill: () => pick([() => ({ q: 'Which shows $x + y \\ge 0$ is not reflexive?', o: ['$(-2, -2)$', '$(2, 2)$', '$(0, 0)$'], w: '$-4 \\lt 0$.' }), () => ({ q: 'Which shows $x \\le y$ is not symmetric?', o: ['$(1, 3)$', '$(3, 3)$', '$(3, 1)$'], w: '$(1, 3) \\in R$ but $(3, 1) \\notin R$.' }), () => ({ q: 'Which shows $|x - y| \\le 1$ is not transitive?', o: ['$(0, 1), (1, 2)$', '$(0, 1), (1, 0)$', '$(2, 2), (2, 3)$'], w: '$(0, 2) \\notin R$.' })])() },
  eqpo: { name: 'Equivalence or partial order', why: 'Equivalence relation: reflexive, symmetric, transitive. Partial order: reflexive, antisymmetric, transitive. Missing reflexive or transitive makes it neither.', alt: 'Both need reflexive and transitive; then symmetric gives equivalence, antisymmetric gives partial order.',
    drill: () => { const [v, k] = pick([['yes, yes, no, yes', 'an equivalence relation'], ['yes, no, yes, yes', 'a partial order'], ['no, yes, no, no', 'neither'], ['no, no, yes, yes', 'neither']]); return { q: `Reflexive, symmetric, antisymmetric, transitive: ${v}. So R is…`, o: [k, ...['an equivalence relation', 'a partial order', 'neither'].filter((x) => x !== k)], w: 'Check reflexive and transitive first.' }; } },
  'cl-refl': { name: 'Reflexive closure: add the loops', why: 'Add $(x, x)$ for every element that lacks it, and nothing else.', alt: 'On the grid: fill the diagonal.',
    drill: () => { const r = sample(AB4.flatMap((u) => AB4.map((v) => u + v)), 4), add = AB4.map((v) => v + v).filter((k) => !r.includes(k)), G = mgrid(r); return { q: `$R = ${pairTeX(r)}$. Tap the pairs the reflexive closure adds.`, multi: mstep(add, [], 'cl-refl', G.zones), fig: G.s, w: 'The missing diagonal dots.' }; } },
  'cl-sym': { name: 'Symmetric closure: add the reverses', why: 'For each $(x, y)$ in R, add $(y, x)$ if it is missing. Pairs already there in both directions need nothing.', alt: 'On the grid: mirror every dot in the diagonal.',
    drill: () => { const r = sample(AB4.flatMap((u) => AB4.map((v) => u + v)).filter((k) => k[0] !== k[1]), 3), add = r.map((k) => k[1] + k[0]).filter((k) => !r.includes(k)), G = mgrid(r); return { q: `$R = ${pairTeX(r)}$. Tap the pairs the symmetric closure adds.`, multi: mstep(add, [], 'cl-sym', G.zones), fig: G.s, w: 'Mirror each dot.' }; } },
  'cl-trans': { name: 'Transitive closure: chains, in passes', why: 'Look for $x \\to y \\to z$ and add $(x, z)$. New pairs can make new chains, so repeat until a pass adds nothing.', alt: 'Or by reach: from each element, which elements can you reach by following arrows? Those are its pairs.',
    drill: () => { const r = retry(() => { const q = sample(AB4.flatMap((u) => AB4.map((v) => u + v)).filter((k) => k[0] !== k[1]), 3); return passes(q).length ? q : null; }), add = passes(r)[0], G = mgrid(r); return { q: `$R = ${pairTeX(r)}$. Tap the pairs the first pass adds.`, multi: mstep(add, [], 'cl-trans', G.zones), fig: G.s, w: `Chains give $${pairTeX(add)}$.` }; } },
  'hasse-imm': { name: 'Immediate: nothing in between', why: 'y is an immediate predecessor of x when y divides x and no other element sits between them: no z with y | z | x.', alt: '2 | 12, but 2 | 4 | 12, so the line 2–12 is not drawn: you get from 2 to 12 through 4.',
    drill: () => { const E = pick([[2, 4, 8, 3, 12], [3, 6, 12, 2, 24], [5, 10, 20, 2, 40]]), H = hasseOf(E), x = Math.max(...E), zs = E.filter((y) => y !== x).map((y) => [String(y), H.pos[y][0], H.pos[y][1], 0, 0, 14]); return { q: `$A = ${brace(E)}$, divides. Tap the immediate predecessors of ${x}.`, multi: mstep(H.imm(x), [[H.pre(x), 'hasse-imm', 'Some of those divide through another element.']], 'hasse-imm', zs), fig: hfig(E, H, [], x), w: `Immediate: ${H.imm(x).join(', ')}.` }; } },
  'hasse-div': { name: 'Predecessors divide it', why: 'In the divisibility order, y comes before x exactly when y divides x. Numbers that do not divide x are not predecessors at all.', alt: 'Check x ÷ y: a whole number means y is a predecessor.',
    drill: () => { const x = pick([12, 18, 20, 24, 30]), c = pick([3, 4, 5, 6, 7, 8, 9]); return { q: `Does ${c} come before ${x} (divides)?`, o: x % c ? ['No', 'Yes'] : ['Yes', 'No'], w: `${x} ÷ ${c} = ${+(x / c).toFixed(2)}.` }; } },
  maximal: { name: 'Maximal: nothing above it', why: 'Maximal: no element of the set comes after it. Minimal: none comes before. A low element with no multiple in the set is maximal.', alt: 'In the Hasse diagram, maximal elements have no line going up.',
    drill: () => { const E = pick([[2, 3, 4, 9, 12], [2, 5, 4, 10, 20, 7], [3, 6, 9, 18, 5]]), H = hasseOf(E), mx = E.filter((x) => !E.some((y) => y !== x && y % x === 0)), zs = E.map((y) => [String(y), H.pos[y][0], H.pos[y][1], 0, 0, 14]); return { q: `$A = ${brace(E)}$, divides. Tap every maximal element.`, multi: mstep(mx, [], 'maximal', zs), fig: hfig(E, H, E, null), w: `Maximal: ${mx.join(', ')}.` }; } },
  piece: { name: 'Pick the piece by the condition', why: 'A piecewise function: check the condition on x first, then use that piece\'s formula.', alt: 'Say it aloud: "x is 2, 2 is less than 3, so the bottom formula".',
    drill: () => { const x = R(-2, 6); return { q: `$f(x) = x + 2$ for $x \\ge 3$, $2x + 7$ for $x \\lt 3$. $f(${x})$ =`, num: { v: x >= 3 ? x + 2 : 2 * x + 7, miss: [[x >= 3 ? 2 * x + 7 : x + 2, 'piece', 'Other piece.']] }, w: x >= 3 ? `${x} ≥ 3: $x + 2$.` : `${x} < 3: $2x + 7$.` }; } },
  inj: { name: 'Not injective: two inputs, one output', why: 'Injective: different inputs give different outputs. To break it, show two different inputs with the same output.', alt: 'In an arrow diagram, two arrows landing on the same point break injective.',
    drill: () => { const a = R(1, 5); return { q: `$f(x) = x^2 - ${a}$ on $\\mathbb{Z}$. Which pair shows f is not injective?`, o: ['$f(2) = f(-2)$', '$f(2) \\ne f(3)$', '$f(0) = -' + a + '$'], w: 'Two different inputs, same output.' }; } },
  surj: { name: 'Not surjective: an output never hit', why: 'Surjective: every element of the codomain is an output. To break it, find one value and show no input gives it.', alt: 'Solve f(x) = that value: the solution must lie in the domain, here an integer.',
    drill: () => ({ q: '$f(x) = 2x$ on $\\mathbb{Z}$. Which value is never hit?', o: ['3', '4', '0'], w: '$2x = 3$ gives $x = 1.5 \\notin \\mathbb{Z}$.' }) },
  bij: { name: 'Invertible means bijective', why: 'A function has an inverse exactly when it is injective and surjective. Failing either one is enough to say no.', alt: 'The inverse would need every output to come from exactly one input.',
    drill: () => { const [i, s] = pick([[1, 0], [0, 1], [0, 0], [1, 1]]); return { q: `f is ${i ? '' : 'not '}injective and ${s ? '' : 'not '}surjective. Invertible?`, o: i && s ? ['Yes', 'No'] : ['No', 'Yes'], w: 'Both needed.' }; } },
  'inj-dir': { name: 'Injective proofs start from equal outputs', why: 'To prove injective: suppose $f(a_1) = f(a_2)$, then show $a_1 = a_2$. The other direction holds for every function and proves nothing.', alt: 'Equal outputs in, equal inputs out.',
    drill: () => ({ q: 'An injectivity proof starts with…', o: ['Suppose $f(a_1) = f(a_2)$', 'Suppose $a_1 = a_2$', 'Suppose $f(a) = b$'], w: 'Start from equal outputs.' }) },
  inv: { name: 'Finding the inverse: solve for x', why: 'Write $y = f(x)$, multiply out, collect the x terms on one side, factor x out, divide. Then rename y as x.', alt: 'Check: $f^{-1}(f(3))$ must give 3.',
    drill: () => { const a = R(2, 5), b = R(1, 9), c = R(2, 4), d = R(1, 5); return { q: `$f(x) = \\dfrac{${a}x + ${b}}{${c}x - ${d}}$. $f^{-1}(x) =$`, expr: { f: `(${d}*x+${b})/(${c}*x-${a})`, miss: [[`(${c}*x-${d})/(${a}*x+${b})`, 'inv', 'That is 1/f.']] }, w: `$\\dfrac{${co(d, 'x')} + ${b}}{${c}x - ${a}}$.` }; } },
  dom: { name: 'Domain and range swap for the inverse', why: 'If $f : A \\to B$, then $f^{-1} : B \\to A$. Its domain is B and its range is A.', alt: 'For $\\frac{ax + b}{cx - d}$ the inverse breaks where its own bottom is 0: $x = a/c$.',
    drill: () => { const a = R(2, 7), c = R(2, 4), d = R(1, 5); return { q: `$f(x) = \\dfrac{${a}x + 1}{${c}x - ${d}}$. The domain of $f^{-1}$ excludes…`, num: { v: a / c, miss: [[d / c, 'dom', 'That one is excluded from the domain of f.']] }, w: `$x = ${frac(a, c)}$.` }; } },
  'comp-order': { name: 'f ∘ g: g goes first', why: '$(f \\circ g)(x) = f(g(x))$: work out g, then feed the result to f. Put the whole of g(x) in place of every x in f.', alt: 'Read from the right, the way the functions are applied.',
    drill: () => { const p = R(2, 5), q = R(1, 6); return { q: `$f(x) = x^2$, $g(x) = ${p}x + ${q}$. $(f \\circ g)(x) =$`, expr: { f: `(${p}*x+${q})^2`, miss: [[`${p}*x^2+${q}`, 'comp-order', 'That is g(f(x)).']] }, w: `$(${p}x + ${q})^2$.` }; } },
  php: { name: 'Pigeonhole: k|B| + 1', why: 'With |B| boxes, k|B| pigeons can sit exactly k per box. One more forces some box to hold k + 1.', alt: 'Worst case first: spread them as evenly as possible, then add one.',
    drill: () => { const b = pick([4, 7, 12, 26]), k = R(1, 4); return { q: `${b} boxes. Pigeons needed to force ${k + 1} in one box:`, num: { v: k * b + 1, miss: [[k * b, 'php', 'One more.'], [(k + 1) * b, 'php', `$${k} \\cdot ${b} + 1$.`]] }, w: `$${k}(${b}) + 1$.` }; } },
  'php-ceil': { name: 'Round the share up', why: 'n pigeons in m boxes: some box has at least $\\lceil n/m \\rceil$. Round up, because $\\lfloor n/m \\rfloor$ in every box leaves some pigeons over.', alt: '200 ÷ 7 = 28.6: 28 per day covers only 196 people, so some day has 29.',
    drill: () => { const n = R(50, 300), m = pick([5, 7, 12]); if (n % m === 0) return { q: `${n + 1} pigeons in ${m} boxes. Some box has at least…`, num: { v: Math.ceil((n + 1) / m), miss: [[Math.floor((n + 1) / m), 'php-ceil', 'Round up.']] }, w: 'Round up.' }; return { q: `${n} pigeons in ${m} boxes. Some box has at least…`, num: { v: Math.ceil(n / m), miss: [[Math.floor(n / m), 'php-ceil', 'Round up.']] }, w: `$\\lceil ${n}/${m} \\rceil$.` }; } },
};
