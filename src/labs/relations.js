/* Relations lab (MATH-101 chapter 2). Exercise types from the midterm-1 map: 4 four forms, 5 classify,
   6 closures, 7 predecessors and Hasse; plus the rules. */
const QUICK_REL = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: 'Reflexive means…', o: ['$(x,x)\\in R$ for every $x$', '$(x,y)\\in R\\Rightarrow(y,x)\\in R$', '$(x,x)\\in R$ for some $x$'], w: 'Every element is related to itself: a loop at every dot.' },
  { q: 'Symmetric means…', o: ['$(x,y)\\in R\\Rightarrow(y,x)\\in R$', '$(x,y),(y,x)\\in R\\Rightarrow x=y$', '$(x,x)\\in R$ for every $x$'], w: 'Every arrow has a return arrow.' },
  { q: 'Antisymmetric means…', o: ['$(x,y),(y,x)\\in R\\Rightarrow x=y$', 'not symmetric', 'no loops'], w: 'No two-way arrows between different dots. It is NOT “not symmetric”: a relation can be both or neither.' },
  { q: 'Transitive means…', o: ['$(x,y),(y,z)\\in R\\Rightarrow(x,z)\\in R$', '$(x,y)\\in R\\Rightarrow(y,x)\\in R$', '$(x,y),(y,z)\\in R\\Rightarrow(z,x)\\in R$'], w: 'Every two-step path has a direct arrow.' },
  { q: 'An equivalence relation is…', o: ['reflexive, symmetric, transitive', 'reflexive, antisymmetric, transitive', 'symmetric, antisymmetric, transitive'], w: 'Equivalence: R, S, T.' },
  { q: 'A partial order is…', o: ['reflexive, antisymmetric, transitive', 'reflexive, symmetric, transitive', 'antisymmetric and transitive only'], w: 'Partial order: R, A, T.' },
  { q: 'On a digraph, antisymmetric looks like…', o: ['no two-way arrows between different dots', 'every arrow has a return arrow', 'no loops'], w: 'A pair going both ways with $x\\ne y$ breaks it.' },
  { q: 'A relation on $S$ with $|S|=4$ has a matrix of size…', o: ['$4\\times4$', '$4\\times1$', '$16\\times16$'], w: '“On $S$” means from $S$ to $S$: rows and columns are both $S$.' },
  { q: '$|A|=2$, $|B|=3$. How many relations from $A$ to $B$?', o: ['$2^6=64$', '$6$', '$2^5=32$'], w: 'A relation is any subset of $A\\times B$, which has $6$ pairs.' },
  { q: 'A Hasse diagram has…', o: ['no loops, no arrowheads, no shortcut edges', 'a loop at every element', 'an arrow for every pair'], w: 'Only immediate predecessors, drawn upward.' },
] });

/* ---- 4. a relation in four forms ---- */
const FOUR = () => retry(() => {
  const A = sample(range(1, 6), 3), B = sample(range(1, 8), 3);
  const rules = [
    ['x+y\\text{ is odd}', (x, y) => (x + y) % 2 === 1, (x, y) => `$${x}+${y}=${x + y}$ is ${(x + y) % 2 ? 'odd' : 'even'}.`],
    ['x\\lt y', (x, y) => x < y, (x, y) => `$${x}${x < y ? '<' : '\\not<'}${y}$.`],
    ['x\\mid y', (x, y) => y % x === 0, (x, y) => `$${y}=${x}\\cdot${y / x === Math.floor(y / x) ? y / x : '?'}$`.replace('?', '') + (y % x === 0 ? '' : '') ],
  ];
  const k = R(5, 9);
  rules.push([`x+y\\ge ${k}`, (x, y) => x + y >= k, (x, y) => `$${x}+${y}=${x + y}$, ${x + y >= k ? '' : 'not '}at least $${k}$.`]);
  const [rt, f, why0] = pick(rules);
  const why = rt === 'x\\mid y' ? (x, y) => (y % x === 0 ? `$${y}=${x}\\cdot${y / x}$, so $${x}\\mid${y}$.` : `$${y}\\div${x}$ is not a whole number.`) : why0;
  const pairs = []; for (const x of A) for (const y of B) pairs.push([x, y, f(x, y)]);
  const Rp = pairs.filter((p) => p[2]);
  if (Rp.length < 2 || Rp.length > 6) return null;
  const steps = [];
  steps.push({ part: 'a', q: '$|A\\times B|=$', o: ['$9$', '$6$', '$3$'], w: '$|A|\\cdot|B|=3\\cdot3$.', line: '$|A\\times B|=9$' });
  for (const [x, y, inR] of pairs) steps.push({ part: 'b', q: `$(${x},${y})\\in R$?`, o: inR ? ['Yes', 'No'] : ['No', 'Yes'], w: why(x, y), cell: [x, y] });
  const pairTeX = (ps) => `\\{${ps.map(([x, y]) => `(${x},${y})`).join(',')}\\}`;
  steps[steps.length - 1].line = `$R=${pairTeX(Rp)}$`;
  // function?
  const outs = A.map((x) => [x, Rp.filter((p) => p[0] === x).length]);
  const bad = outs.find(([, n]) => n !== 1);
  const fine = outs.find(([, n]) => n === 1);
  let fo;
  if (bad) {
    const right = `No: $${bad[0]}$ has ${bad[1] === 0 ? 'no arrow' : bad[1] + ' arrows'}`;
    fo = [right, 'Yes: every element of $A$ has an arrow', fine ? `No: $${fine[0]}$ has two arrows` : 'Yes: it is a relation'];
  } else {
    fo = ['Yes: every element of $A$ has exactly one arrow', `No: some element of $B$ has no arrow in`, 'No: a relation is never a function'];
  }
  steps.push({ part: 'c', q: 'Is $R$ a function from $A$ to $B$?', o: fo, w: 'A function sends EVERY element of $A$ to EXACTLY one element of $B$. Elements of $B$ may be missed or shared.', line: `Function: ${fo[0]}.` });
  const inv = Rp.map(([x, y]) => [y, x]);
  const notR = pairs.filter((p) => !p[2]);
  steps.push({ part: 'd', q: '$R^{-1}=$', o: [`$${pairTeX(inv)}$`, `$${pairTeX(Rp)}$`, `$${pairTeX(notR.slice(0, Rp.length))}$`], w: 'Swap every pair: $(x,y)\\in R$ gives $(y,x)\\in R^{-1}$.', line: `$R^{-1}=${pairTeX(inv)}$` });
  if (new Set(steps[steps.length - 1].o).size < 3) return null;
  const pos = {}; A.forEach((x, i) => (pos['a' + x] = [60, 40 + i * 60])); B.forEach((y, i) => (pos['b' + y] = [200, 40 + i * 60]));
  const fig = (kk) => {
    const shown = new Set(); let cur = null;
    steps.forEach((s, j) => { if (!s.cell) return; if (j < kk && pairs.find((p) => p[0] === s.cell[0] && p[1] === s.cell[1])[2]) shown.add(s.cell.join()); if (j === kk) cur = s.cell.join(); });
    const done = (x, y) => steps.findIndex((s) => s.cell && s.cell[0] === x && s.cell[1] === y) < kk;
    let t = `<table class="t"><tr><th></th>${B.map((y) => `<th>${y}</th>`).join('')}</tr>`;
    for (const x of A) t += `<tr><th>${x}</th>${B.map((y) => { const c = cur === x + ',' + y; return `<td class="${c ? 'cur' : done(x, y) ? 'ok' : ''}">${done(x, y) ? (f(x, y) ? 'T' : 'F') : ''}</td>`; }).join('')}</tr>`;
    t += '</table>';
    // bipartite arrows
    let s = `<svg viewBox="0 0 260 200" role="img" aria-label="Digraph from A to B"><defs><marker id="ah4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9z" fill="var(--acc)"/></marker></defs>`;
    s += `<text x="60" y="16" text-anchor="middle" font-style="italic" fill="var(--mut)">A</text><text x="200" y="16" text-anchor="middle" font-style="italic" fill="var(--mut)">B</text>`;
    for (const k2 of shown) { const [x, y] = k2.split(',').map(Number); const [x1, y1] = pos['a' + x], [x2, y2] = pos['b' + y]; s += `<path d="M${x1 + 14} ${y1}L${x2 - 15} ${y2}" stroke="var(--acc)" stroke-width="2" marker-end="url(#ah4)"/>`; }
    for (const [id, [x, y]] of Object.entries(pos)) s += `<circle cx="${x}" cy="${y}" r="13" fill="var(--card)" stroke="var(--ink)" stroke-width="1.3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15">${id.slice(1)}</text>`;
    s += '</svg>';
    return `<p class="prop">$A=${setTeX(A)}$, $B=${setTeX(B)}$, $R=\\{(x,y)\\in A\\times B: ${rt}\\}$.</p><div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap"><div>${t}</div><div style="flex:1;min-width:160px;max-width:220px">${s}</div></div>`;
  };
  return { title: 'Four forms', again: true, fig, steps };
});

/* ---- 5. classify ---- */
const RELS = [
  { r: 'x-y\\text{ is even}', on: '\\mathbb{Z}', v: 'EQUIVALENCE RELATION',
    R: [1, 'Yes: $x-x=0$ is even', 'No: $(1,2)\\notin R$'], S: [1, 'Yes: $y-x=-(x-y)$ is even too', 'No: $(2,4)\\in R$ but $(4,2)\\notin R$'],
    A: [0, 'No: $(1,3),(3,1)\\in R$ but $1\\ne3$', 'Yes: it is symmetric, so it is antisymmetric'], T: [1, 'Yes: $x-z=(x-y)+(y-z)$, even plus even', 'No: $(1,3),(3,5)\\in R$ but $(1,5)\\notin R$'] },
  { r: 'x\\le y', on: '\\mathbb{Z}', v: 'PARTIAL ORDER',
    R: [1, 'Yes: $x\\le x$', 'No: $(2,1)\\notin R$'], S: [0, 'No: $(1,2)\\in R$ but $(2,1)\\notin R$', 'Yes: $x\\le y$ gives $y\\le x$'],
    A: [1, 'Yes: $x\\le y$ and $y\\le x$ give $x=y$', 'No: it is not symmetric'], T: [1, 'Yes: $x\\le y\\le z$ gives $x\\le z$', 'No: $(1,2),(2,3)\\in R$ but $(1,3)\\notin R$'] },
  { r: 'x+y\\ge0', on: '\\mathbb{Z}', v: 'NEITHER',
    R: [0, 'No: $(-1,-1)\\notin R$, since $-2<0$', 'Yes: $x+x\\ge0$'], S: [1, 'Yes: $y+x=x+y\\ge0$', 'No: $(1,-1)\\in R$ but $(-1,1)\\notin R$'],
    A: [0, 'No: $(1,2),(2,1)\\in R$ but $1\\ne2$', 'Yes: $x+y\\ge0$ and $y+x\\ge0$ give $x=y$'], T: [0, 'No: $(-1,1),(1,-1)\\in R$ but $(-1,-1)\\notin R$', 'Yes: add the two inequalities'] },
  { r: 'x\\mid y', on: '\\mathbb{N}', v: 'PARTIAL ORDER',
    R: [1, 'Yes: $x=1\\cdot x$', 'No: $(2,3)\\notin R$'], S: [0, 'No: $1\\mid2$ but $2\\nmid1$', 'Yes: $x\\mid y$ gives $y\\mid x$'],
    A: [1, 'Yes: $x\\mid y$ and $y\\mid x$ in $\\mathbb{N}$ give $x=y$', 'No: $(-1,1),(1,-1)\\in R$'], T: [1, 'Yes: $y=ax$, $z=by$ give $z=(ab)x$', 'No: $(2,4),(4,8)\\in R$ but $(2,8)\\notin R$'] },
  { r: 'x\\lt y', on: '\\mathbb{Z}', v: 'NEITHER',
    R: [0, 'No: $1<1$ is false, so $(1,1)\\notin R$', 'Yes: $(1,2)\\in R$'], S: [0, 'No: $(1,2)\\in R$ but $(2,1)\\notin R$', 'Yes: $x\\lt y$ gives $y\\lt x$'],
    A: [1, 'Yes: $x\\lt y$ and $y\\lt x$ never both happen, so it holds', 'No: it is not reflexive'], T: [1, 'Yes: $x\\lt y\\lt z$ gives $x\\lt z$', 'No: $(1,2),(2,3)\\in R$ but $(1,3)\\notin R$'] },
  { r: '|x-y|\\le1', on: '\\mathbb{Z}', v: 'NEITHER',
    R: [1, 'Yes: $|x-x|=0\\le1$', 'No: $(1,3)\\notin R$'], S: [1, 'Yes: $|y-x|=|x-y|$', 'No: $(1,2)\\in R$ but $(2,1)\\notin R$'],
    A: [0, 'No: $(1,2),(2,1)\\in R$ but $1\\ne2$', 'Yes: $|x-y|\\le1$ forces $x=y$'], T: [0, 'No: $(1,2),(2,3)\\in R$ but $(1,3)\\notin R$, since $|1-3|=2$', 'Yes: $|x-z|\\le|x-y|+|y-z|\\le1$'] },
  { r: 'x^2=y^2', on: '\\mathbb{Z}', v: 'EQUIVALENCE RELATION',
    R: [1, 'Yes: $x^2=x^2$', 'No: $(1,-1)\\notin R$'], S: [1, 'Yes: $x^2=y^2$ gives $y^2=x^2$', 'No: $(2,-2)\\in R$ but $(-2,2)\\notin R$'],
    A: [0, 'No: $(1,-1),(-1,1)\\in R$ but $1\\ne-1$', 'Yes: $x^2=y^2$ gives $x=y$'], T: [1, 'Yes: $x^2=y^2=z^2$', 'No: $(1,-1),(-1,1)\\in R$ but $(1,1)\\notin R$'] },
  { r: 'xy>0', on: '\\mathbb{Z}', v: 'NEITHER',
    R: [0, 'No: $(0,0)\\notin R$, since $0\\cdot0=0$', 'Yes: $x\\cdot x=x^2>0$'], S: [1, 'Yes: $yx=xy>0$', 'No: $(1,2)\\in R$ but $(2,1)\\notin R$'],
    A: [0, 'No: $(1,2),(2,1)\\in R$ but $1\\ne2$', 'Yes: $xy>0$ and $yx>0$ give $x=y$'], T: [1, 'Yes: $xy>0$, $yz>0$ put $x,y,z$ on the same side of $0$, so $xz>0$', 'No: $(-1,-2),(-2,1)\\in R$ but $(-1,1)\\notin R$'] },
];
const CLASSIFY = () => {
  const X = pick(RELS);
  const names = { R: 'Reflexive', S: 'Symmetric', A: 'Antisymmetric', T: 'Transitive' };
  const why = { R: 'Check $(x,x)$ for EVERY $x$. One failing $x$ is enough for “no”.', S: 'Take any $(x,y)\\in R$ and ask whether $(y,x)\\in R$.', A: 'Look for two different numbers related both ways. None means yes.', T: 'Two steps $x\\to y\\to z$: is $x\\to z$ there? A “no” needs three numbers.' };
  const steps = ['R', 'S', 'A', 'T'].map((k) => ({ q: `${names[k]}?`, o: [X[k][1], X[k][2]], w: why[k], line: `<b>${names[k]}:</b> ${X[k][1]}.` }));
  const all = ['EQUIVALENCE RELATION', 'PARTIAL ORDER', 'NEITHER'];
  steps.push({ q: 'Verdict:', o: [X.v, ...all.filter((v) => v !== X.v)], w: 'Equivalence: R, S, T. Partial order: R, A, T. Anything else: neither.', line: `<b>${X.v}</b>` });
  return { title: 'Classify', again: true, fig: `<p class="prop">$R=\\{(x,y):${X.r}\\}$ on $${X.on}$.</p>`, steps };
};

/* ---- 6. closures ---- */
const CLOSE = () => retry(() => {
  const V = ['a', 'b', 'c', 'd'];
  const all = []; for (const x of V) for (const y of V) all.push([x, y]);
  const Rr = shuffle(all.filter(([x, y]) => x !== y)).slice(0, R(3, 4));
  const key = (p) => p.join('');
  const has = (S0, p) => S0.some((q) => key(q) === key(p));
  const sortP = (ps) => ps.slice().sort((p, q) => (key(p) < key(q) ? -1 : 1));
  const T = (ps) => (ps.length ? `\\{${sortP(ps).map(([x, y]) => `(${x},${y})`).join(',')}\\}` : '\\text{nothing}');
  const refl = V.map((x) => [x, x]).filter((p) => !has(Rr, p));
  const sym = Rr.filter(([x, y]) => !has(Rr, [y, x])).map(([x, y]) => [y, x]);
  const passes = []; let cur = Rr.slice();
  for (let t = 0; t < 5; t++) {
    const add = [];
    for (const [x, y] of cur) for (const [y2, z] of cur) if (y === y2 && !has(cur, [x, z]) && !has(add, [x, z])) add.push([x, z]);
    passes.push(add); if (!add.length) break; cur = cur.concat(add);
  }
  if (passes.length < 2 || passes.length > 4 || !passes[0].length) return null;
  const wrongsFor = (right, base) => {
    const extra = all.find((p) => !has(right, p) && !has(base, p));
    const w = [];
    if (right.length > 1) w.push(right.slice(1));
    if (extra) w.push(right.concat([extra]));
    if (right.length) w.push([]);
    return w;
  };
  const steps = [];
  const mk = (q, right, base, why, stage) => { const o = opts(right, wrongsFor(right, base), 3, (v) => sortP(v).map(key).join()); if (!o) return false; steps.push({ q, o: o.map((v) => `$${T(v)}$`), w: why, line: `${q.replace(':', '')}: $${T(right)}$`, stage, add: right }); return true; };
  if (!mk('Reflexive closure adds:', refl, Rr, 'Add every missing loop $(x,x)$.', 'r')) return null;
  if (!mk('Symmetric closure adds:', sym, Rr, 'Add the reverse of each pair that is missing it.', 's')) return null;
  let base = Rr.slice();
  for (const [j, add] of passes.entries()) {
    if (!mk(`Transitive closure, pass ${j + 1} adds:`, add, base, add.length ? 'For every $(x,y)$ and $(y,z)$ already there, add $(x,z)$ if it is missing.' : 'Nothing new, so stop: this is the transitive closure.', 't' + j)) return null;
    base = base.concat(add);
  }
  const pos = { a: [55, 50], b: [205, 50], c: [205, 170], d: [55, 170] };
  const fig = (k) => {
    const s = steps[Math.min(k, steps.length - 1)]; const doneK = k > 0 ? steps[k - 1] : null;
    let edges = Rr.map(([x, y]) => [x, y]);
    const stage = doneK && doneK.stage[0] === s.stage[0] && k < steps.length ? doneK.stage : doneK ? doneK.stage : null;
    if (stage && stage[0] === 't') { const upto = +stage.slice(1); for (let j = 0; j <= upto; j++) passes[j].forEach((p) => edges.push([p[0], p[1], j === upto ? 'new' : ''])); }
    else if (stage === 'r') refl.forEach((p) => edges.push([p[0], p[1], 'new']));
    else if (stage === 's') sym.forEach((p) => edges.push([p[0], p[1], 'new']));
    return `<p class="prop">$R=${T(Rr)}$ on $\\{a,b,c,d\\}$.</p>` + digraph({ pos, edges, w: 260, h: 215 });
  };
  return { title: 'Closures', again: true, fig, steps };
});

/* ---- 7. predecessors and Hasse ---- */
const HASSE = () => retry(() => {
  const N = pick([24, 30, 36, 40, 48, 60]);
  const divs = range(1, N).filter((d) => N % d === 0);
  const El = sample(divs, 6);
  const preds = (e) => El.filter((d) => d !== e && e % d === 0);
  const imm = (e) => preds(e).filter((d) => !preds(e).some((m) => m !== d && m % d === 0));
  const nonMin = El.filter((e) => preds(e).length);
  if (nonMin.length < 3) return null;
  const T = (a) => (a.length ? `\\{${a.join(',')}\\}` : '\\text{none}');
  const steps = [];
  for (const e of nonMin) {
    const p = preds(e), im = imm(e);
    const wr = [p, im.slice(1), im.concat(p.filter((d) => !im.includes(d)).slice(0, 1))].filter((v) => v.length);
    const o = opts(im, wr, 3, (v) => v.join());
    if (!o || o.length < 2) return null;
    steps.push({ q: `Predecessors of $${e}$: $${T(p)}$. Immediate predecessors:`, o: o.map((v) => `$${T(v)}$`), w: `Drop any predecessor that divides another predecessor of $${e}$: it is not directly below $${e}$.`, e });
  }
  const minimal = El.filter((e) => !preds(e).length), maximal = El.filter((e) => !El.some((f) => f !== e && f % e === 0));
  const om = opts(minimal, [El.slice(0, 1).concat(minimal.length > 1 ? [] : [El[1]]), El.filter((e) => !minimal.includes(e)).slice(0, 2), maximal], 3, (v) => v.join());
  const oM = opts(maximal, [El.slice(-1).concat(maximal.length > 1 ? [] : [El[El.length - 2]]), minimal, El.filter((e) => !maximal.includes(e)).slice(-2)], 3, (v) => v.join());
  if (!om || !oM) return null;
  steps.push({ q: 'Minimal elements:', o: om.map((v) => `$${T(v)}$`), w: 'Nothing below them: no predecessors.', line: `Minimal elements: $${T(minimal)}$` });
  steps.push({ q: 'Maximal elements:', o: oM.map((v) => `$${T(v)}$`), w: 'Nothing above them: they divide no other element.', line: `Maximal elements: $${T(maximal)}$` });
  // levels for the drawing
  const lev = {}; const L = (e) => (lev[e] !== undefined ? lev[e] : (lev[e] = imm(e).length ? 1 + Math.max(...imm(e).map(L)) : 0)); El.forEach(L);
  const byLev = {}; El.forEach((e) => (byLev[lev[e]] = (byLev[lev[e]] || []).concat(e)));
  const top = Math.max(...Object.keys(byLev).map(Number));
  const pos = {}; for (const [l, es] of Object.entries(byLev)) es.forEach((e, i) => (pos[e] = [130 + (i - (es.length - 1) / 2) * 70, 190 - (+l) * (top ? 160 / top : 0) - (top ? 0 : 80)]));
  const fig = (k) => {
    const doneE = steps.slice(0, k).filter((s) => s.e).map((s) => s.e); const curE = steps[k] && steps[k].e;
    let t = `<table class="t"><tr><th>Element</th><th>Predecessors</th><th>Immediate</th></tr>`;
    for (const e of El) t += `<tr><td>${e}</td><td>${preds(e).join(', ') || '–'}</td><td class="${e === curE ? 'cur' : ''}">${!preds(e).length ? '–' : doneE.includes(e) ? imm(e).join(', ') : ''}</td></tr>`;
    t += '</table>';
    let s = `<svg viewBox="0 0 260 210" role="img" aria-label="Hasse diagram">`;
    for (const e of doneE) for (const d of imm(e)) s += `<path d="M${pos[d][0]} ${pos[d][1]}L${pos[e][0]} ${pos[e][1]}" stroke="var(--acc)" stroke-width="2"/>`;
    for (const e of El) { const [x, y] = pos[e]; const on = !preds(e).length || doneE.includes(e); s += `<circle cx="${x}" cy="${y}" r="13" fill="var(--card)" stroke="${on ? 'var(--ink)' : 'var(--line)'}" stroke-width="1.3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="${on ? 'var(--ink)' : 'var(--mut)'}">${e}</text>`; }
    s += '</svg>';
    return `<p class="prop">$A=${setTeX(El)}$, $R=\\{(x,y): x\\text{ divides }y\\}$.</p><div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap"><div>${t}</div><div style="flex:1;min-width:170px;max-width:240px">${s}</div></div>`;
  };
  return { title: 'Hasse diagram', again: true, fig, steps };
});

const LAB = { key: 'rellab', title: 'Relations', acts: [
  ['rules', 'Rules', QUICK_REL],
  ['four', 'Four forms', FOUR],
  ['classify', 'Classify', CLASSIFY],
  ['closures', 'Closures', CLOSE],
  ['hasse', 'Hasse diagram', HASSE],
] };
