/* Sets lab (MATH-101 chapter 1). Exercise types from the midterm-1 map: 1 set expressions, 2 express a set,
   3 inclusion–exclusion, 12 set laws; plus the rules. */
const QUICK_SETS = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: '$x\\in A\\cup B$ means $x$ is…', o: ['in $A$ or in $B$ (or both)', 'in both $A$ and $B$', 'in exactly one of them'], w: '$\\cup$ is “or”, and it includes both.' },
  { q: '$x\\in A-B$ means $x$ is…', o: ['in $A$ and not in $B$', 'in $B$ and not in $A$', 'in both'], w: 'Start in $A$, then throw out what is in $B$.' },
  { q: '$A\\triangle B$ is…', o: ['what is in exactly one of $A$, $B$', 'what is in both', 'what is in neither'], w: '$A\\triangle B=(A-B)\\cup(B-A)$.' },
  { q: '“$A$ or $C$ but not both” is…', o: ['$A\\triangle C$', '$A\\cup C$', '$A\\cap C$'], w: '“But not both” throws out the overlap: symmetric difference.' },
  { q: 'In this course $\\mathbb{N}$ is…', o: ['$\\{1,2,3,\\dots\\}$', '$\\{0,1,2,\\dots\\}$', 'all integers'], w: 'The notes start $\\mathbb{N}$ at $1$. So in $\\mathbb{N}$, the complement of the evens is the odds.' },
  { q: '$|A|=3$. Then $|\\mathcal{P}(A)|=$', o: ['$8$', '$6$', '$9$'], w: 'Each element is in or out of a subset: $2^3=8$.' },
  { q: '$|A|=3$, $|B|=4$. Then $|A\\times B|=$', o: ['$12$', '$7$', '$64$'], w: 'One pair for each first element and each second element: $3\\cdot4$.' },
  { q: '$(A\\cup B)^c=$', o: ['$A^c\\cap B^c$', '$A^c\\cup B^c$', '$A\\cap B$'], w: 'De Morgan: the complement swaps $\\cup$ and $\\cap$.' },
  { q: '$A-B$ written with $\\cap$:', o: ['$A\\cap B^c$', '$A^c\\cap B$', '$A\\cup B^c$'], w: 'In $A$ and in the complement of $B$.' },
  { q: '$\\varnothing$ and $\\{\\varnothing\\}$:', o: ['$\\{\\varnothing\\}$ has one element', 'they are the same set', 'both have no elements'], w: '$\\{\\varnothing\\}$ is a box holding an empty box.' },
  { q: 'With characteristic vectors, $\\cap$ is bit by bit…', o: ['AND', 'OR', 'XOR'], w: 'In both sets: both bits $1$. $\\cup$ is OR, $\\triangle$ is XOR.' },
] });

/* region of x for sets a,b,c */
const regionOf = (x, a, b, c) => (a.includes(x) ? 'A' : '') + (b.includes(x) ? 'B' : '') + (c.includes(x) ? 'C' : '') || 'out';
const EXPR = () => retry(() => {
  const U = range(1, 12);
  const A = sample(U, R(5, 6)), B = sample(U, R(5, 6)), C = sample(U, R(4, 6));
  const Ac = S.d(U, A), AuB = S.u(A, B), AuBc = S.d(U, AuB);
  const labels = {}; for (const x of U) { const k = regionOf(x, A, B, C); labels[k] = labels[k] ? labels[k] + ',' + x : '' + x; }
  if (Object.values(labels).some((t) => t.length > 9)) return null; // keep regions readable
  const reg = (set) => [...new Set(set.map((x) => regionOf(x, A, B, C)))];
  const items = [
    ['a', 'B\\cup C', S.u(B, C), [S.i(B, C), S.x(B, C)], 'Everything in $B$, then add what $C$ has that $B$ does not.'],
    ['b', 'A\\cap B', S.i(A, B), [S.u(A, B), S.d(A, B)], 'Only what appears in both lists.'],
    ['c', 'A^c', Ac, [S.d(U, B), A, S.d(U, C)], '$A^c=U-A$: every number from $1$ to $12$ that is not in $A$.'],
    ['d', 'A-C', S.d(A, C), [S.d(C, A), S.i(A, C)], 'Start from $A$, cross out what is also in $C$.'],
    ['e', 'B\\triangle C', S.x(B, C), [S.u(B, C), S.i(B, C)], 'In exactly one of $B$, $C$: the union without the overlap.'],
    ['f', '(A\\cup B)^c', AuBc, [S.u(S.d(U, A), S.d(U, B)), AuB, Ac], 'Brackets first: $A\\cup B$, then everything in $U$ outside it.'],
    ['f', '(A\\cup B)^c\\cap C', S.i(AuBc, C), [S.u(AuBc, C), S.d(C, AuBc), S.i(Ac, C)], 'Keep from the last line only what is also in $C$.'],
  ];
  const steps = [];
  for (const [part, e, right, wrongs, why] of items) {
    const o = opts(right, wrongs, 3, (v) => v.join(','));
    if (!o || o.length < 3) return null;
    steps.push({ part, q: `$${e}=$`, o: o.map(set$), w: why, line: `$${e}=${setTeX(right)}$`, reg: reg(right) });
  }
  const fig = (k) => `<p class="prop">$U=\\{1,\\dots,12\\}$, $A=${setTeX(A)}$, $B=${setTeX(B)}$, $C=${setTeX(C)}$.</p>` + venn({ labels, shade: k > 0 ? steps[k - 1].reg : [] });
  return { title: 'Set expressions', again: true, fig, steps };
});

const INCEX = () => retry(() => {
  const ctx = pick([
    ['students', 'Art', 'Biology', 'Chemistry', 'take'],
    ['people', 'tea', 'coffee', 'juice', 'drink'],
    ['students', 'French', 'German', 'Spanish', 'speak'],
  ]);
  const g = { ABC: R(1, 6), AB: R(2, 9), AC: R(2, 9), BC: R(2, 9), A: R(3, 15), B: R(3, 15), C: R(3, 15), out: R(2, 18) };
  const nA = g.A + g.AB + g.AC + g.ABC, nB = g.B + g.AB + g.BC + g.ABC, nC = g.C + g.AC + g.BC + g.ABC;
  const nAB = g.AB + g.ABC, nAC = g.AC + g.ABC, nBC = g.BC + g.ABC;
  const uni = g.A + g.B + g.C + g.AB + g.AC + g.BC + g.ABC, T = uni + g.out;
  const [who, a, b, c, verb] = ctx;
  const [La, Lb, Lc] = [a[0].toUpperCase(), b[0].toUpperCase(), c[0].toUpperCase()];
  const num = (v) => `$${v}$`;
  const items = [
    ['ABC', 'Centre: in all three', g.ABC, [nAB, nAB + nAC + nBC], `Given directly: $|${La}\\cap ${Lb}\\cap ${Lc}|$. Always fill the centre first.`],
    ['AB', `$${La}$ and $${Lb}$ only`, g.AB, [nAB, nAB - 2 * g.ABC, nAB + g.ABC], `$|${La}\\cap ${Lb}|-\\text{centre}=${nAB}-${g.ABC}$.`],
    ['AC', `$${La}$ and $${Lc}$ only`, g.AC, [nAC, nAC - 2 * g.ABC, nAC + g.ABC], `$|${La}\\cap ${Lc}|-\\text{centre}=${nAC}-${g.ABC}$.`],
    ['BC', `$${Lb}$ and $${Lc}$ only`, g.BC, [nBC, nBC - 2 * g.ABC, nBC + g.ABC], `$|${Lb}\\cap ${Lc}|-\\text{centre}=${nBC}-${g.ABC}$.`],
    ['A', `$${La}$ only`, g.A, [nA - nAB - nAC, nA - g.AB - g.AC, nA - nAB], `$|${La}|$ minus its two pair-only regions and the centre: $${nA}-${g.AB}-${g.AC}-${g.ABC}$.`],
    ['B', `$${Lb}$ only`, g.B, [nB - nAB - nBC, nB - g.AB - g.BC, nB - nBC], `$${nB}-${g.AB}-${g.BC}-${g.ABC}$.`],
    ['C', `$${Lc}$ only`, g.C, [nC - nAC - nBC, nC - g.AC - g.BC, nC - nAC], `$${nC}-${g.AC}-${g.BC}-${g.ABC}$.`],
    [null, 'At least one', uni, [nA + nB + nC, nA + nB + nC - nAB - nAC - nBC, uni + g.ABC], `$|${La}|+|${Lb}|+|${Lc}|-|${La}\\cap ${Lb}|-|${La}\\cap ${Lc}|-|${Lb}\\cap ${Lc}|+|${La}\\cap ${Lb}\\cap ${Lc}|$, or add the seven regions.`],
    ['out', 'None of the three', g.out, [T - nA - nB - nC, uni, T - uni + g.ABC], `Total minus at least one: $${T}-${uni}$.`],
    [null, `$${Lb}$ or $${Lc}$`, nB + nC - nBC, [nB + nC, g.B + g.C, nB + nC - g.BC], `$|${Lb}|+|${Lc}|-|${Lb}\\cap ${Lc}|=${nB}+${nC}-${nBC}$.`],
    [null, `$${La}$ and $${Lb}$ but not $${Lc}$`, g.AB, [nAB, g.A, nAB + g.ABC], `$|${La}\\cap ${Lb}|$ minus the centre: the region you already filled.`],
    [null, 'Exactly one', g.A + g.B + g.C, [nA + nB + nC - nAB - nAC - nBC, uni - g.ABC, g.A + g.B], 'The three “only” regions added up.'],
  ];
  const steps = [];
  for (const [key, label, right, wrongs, why] of items) {
    const o = opts(right, wrongs.filter((v) => v >= 0), 3);
    if (!o || o.length < 3) return null;
    steps.push({ q: `${label}:`, o: o.map(num), w: why, line: `${label}: <b>$${right}$</b>`, key });
  }
  const fig = (k) => {
    const labels = {}; let cur = null;
    steps.forEach((s, j) => { if (!s.key) return; if (j < k) labels[s.key] = g[s.key]; if (j === k) cur = s.key; });
    return `<p class="prop">Of $${T}$ ${who}, $${nA}$ ${verb} ${a}, $${nB}$ ${b}, $${nC}$ ${c}; $${nAB}$ ${a} and ${b}, $${nAC}$ ${a} and ${c}, $${nBC}$ ${b} and ${c}; $${g.ABC}$ all three. <span style="color:var(--mut)">($${La}$ ${a}, $${Lb}$ ${b}, $${Lc}$ ${c})</span></p>` + venn({ labels, cur, names: [La, Lb, Lc], U: `U = ${T}` });
  };
  return { title: 'Inclusion–exclusion', again: true, fig, steps };
});

const EXPRESS = () => {
  const m = pick([3, 5, 7]);
  const inA = (x) => x % 2 === 0, inB = (x) => x % m === 0, inC = (x) => x <= 21;
  const items = [
    [`multiples of $${2 * m}$`, 'A\\cap B', ['A\\cup B', 'A-B'], (x) => inA(x) && inB(x), `${2 * m} is in, ${m} is out.`],
    ['the odd numbers', 'A^c', ['B^c', 'C^c'], (x) => !inA(x), 'In $\\mathbb{N}$, not even means odd: 7 is in, 8 is out.'],
    [`numbers up to $21$ that are even or a multiple of $${m}$`, '(A\\cup B)\\cap C', ['A\\cup B\\cup C', '(A\\cap B)\\cap C'], (x) => (inA(x) || inB(x)) && inC(x), `“or” is $\\cup$, “up to $21$” is $\\cap C$: ${m} is in, ${2 * 12} is out.`],
    [`odd multiples of $${m}$ up to $21$`, '(B-A)\\cap C', ['(A-B)\\cap C', 'B\\cap C'], (x) => inB(x) && !inA(x) && inC(x), `${m} is in, ${2 * m} is out (even).`],
    ['even numbers bigger than $21$', 'A-C', ['A\\cap C', 'C-A'], (x) => inA(x) && !inC(x), '22 is in, 20 is out.'],
    [`even or a multiple of $${m}$, but not both`, 'A\\triangle B', ['A\\cup B', 'A\\cap B'], (x) => inA(x) !== inB(x), `2 and ${m} are in, ${2 * m} is out.`],
    [`pairs $(x,y)$, $x$ even and at most $21$, $y$ a multiple of $${m}$`, '(A\\cap C)\\times B', ['B\\times(A\\cap C)', '(A\\cap C)\\cap B'], null, 'A set of pairs is a Cartesian product, first coordinates first.'],
  ];
  const steps = items.map(([d, r, w, f, why]) => ({ q: `${d}`, o: [r, ...w].map((t) => `$${t}$`), w: why, line: `${d}: $${r}$`, f }));
  const strip = (f) => { let s = '<svg viewBox="0 0 300 96" role="img" aria-label="The numbers 1 to 30">'; for (let x = 1; x <= 30; x++) { const i = (x - 1) % 10, j = Math.floor((x - 1) / 10); const on = f && f(x); s += `<rect x="${i * 30 + 1}" y="${j * 32 + 1}" width="28" height="30" fill="${on ? 'var(--acc)' : 'none'}" fill-opacity="${on ? 0.85 : 0}" stroke="var(--line)"/><text x="${i * 30 + 15}" y="${j * 32 + 21}" text-anchor="middle" font-size="13" fill="${on ? '#fff' : 'var(--ink)'}">${x}</text>`; } return s + '</svg>'; };
  const fig = (k) => `<p class="prop">$U=\\mathbb{N}$, $A=\\{2n:n\\in\\mathbb{N}\\}$, $B=\\{${m}n:n\\in\\mathbb{N}\\}$, $C=\\{n\\in\\mathbb{N}:n\\le21\\}$.</p>` + strip(k > 0 ? steps[k - 1].f : null);
  return { title: 'Express a set', again: true, fig, steps };
};

const LAWS = () => {
  const P = pick([
    { goal: 'A-(A\\cap B)=A-B', lines: [
      ['A\\cap(A\\cap B)^c', 'difference', 'A\\cap(A^c\\cap B^c)'],
      ['A\\cap(A^c\\cup B^c)', 'De Morgan', '(A\\cap A^c)\\cup B^c'],
      ['(A\\cap A^c)\\cup(A\\cap B^c)', 'distributive', '(A\\cup A^c)\\cap(A\\cup B^c)'],
      ['\\varnothing\\cup(A\\cap B^c)', 'complement', 'U\\cup(A\\cap B^c)'],
      ['A\\cap B^c', 'identity', 'A\\cup B^c'],
      ['A-B', 'difference', 'B-A']] , start: 'A-(A\\cap B)' },
    { goal: '(A\\cup B)-C=(A-C)\\cup(B-C)', lines: [
      ['(A\\cup B)\\cap C^c', 'difference', '(A\\cup B)\\cup C^c'],
      ['(A\\cap C^c)\\cup(B\\cap C^c)', 'distributive', '(A\\cup C^c)\\cap(B\\cup C^c)'],
      ['(A-C)\\cup(B-C)', 'difference', '(A-C)\\cap(B-C)']], start: '(A\\cup B)-C' },
    { goal: '(A\\cup B)\\cap(A\\cup B^c)=A', lines: [
      ['A\\cup(B\\cap B^c)', 'distributive', 'A\\cap(B\\cup B^c)'],
      ['A\\cup\\varnothing', 'complement', 'A\\cup U'],
      ['A', 'identity', 'U']], start: '(A\\cup B)\\cap(A\\cup B^c)' },
  ]);
  const laws = ['difference', 'De Morgan', 'distributive', 'complement', 'identity'];
  const steps = P.lines.map(([l, law, wrongLine], j) => {
    const wrongLaw = laws.find((x) => x !== law && (j === 0 || x !== P.lines[j - 1][1]));
    return { q: 'Next line, with its law:', o: [`$=${l}$ [${law}]`, `$=${l}$ [${wrongLaw}]`, `$=${wrongLine}$ [${law}]`], w: { difference: '$X-Y=X\\cap Y^c$.', 'De Morgan': 'The complement of an intersection is the union of the complements.', distributive: '$X\\cap(Y\\cup Z)=(X\\cap Y)\\cup(X\\cap Z)$, and the same with $\\cup$, $\\cap$ swapped.', complement: '$X\\cap X^c=\\varnothing$ and $X\\cup X^c=U$.', identity: '$X\\cup\\varnothing=X$ and $X\\cap U=X$.' }[law], line: `$=${l}$ <span style="color:var(--mut)">[${law}]</span>` };
  });
  return { title: 'Set laws', again: true, fig: `<p class="prop">Prove with the laws: $${P.goal}$.</p><p class="prop" style="color:var(--mut)">$${P.start}$</p>`, steps };
};

const LAB = { key: 'setslab', title: 'Sets', acts: [
  ['rules', 'Rules', QUICK_SETS],
  ['expr', 'Set expressions', EXPR],
  ['incex', 'Inclusion–exclusion', INCEX],
  ['express', 'Express a set', EXPRESS],
  ['laws', 'Set laws', LAWS],
] };
