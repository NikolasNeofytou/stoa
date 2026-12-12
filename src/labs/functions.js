/* Functions lab (MATH-101 chapter 3). Exercise types from the midterm-1 map: 8 is it a function, 9 injective /
   surjective / invertible, 10 rational bijection, 11 composition; plus arrow diagrams, the rules and pigeonhole. */
const QUICK_FN = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: 'Injective (one-to-one) means…', o: ['$f(a_1)=f(a_2)\\Rightarrow a_1=a_2$', 'every $b$ in the codomain is hit', '$a_1=a_2\\Rightarrow f(a_1)=f(a_2)$'], w: 'No two inputs share an output.' },
  { q: 'Surjective (onto) means…', o: ['every $b$ in the codomain is $f(a)$ for some $a$', 'no two inputs share an output', 'every $a$ has an image'], w: 'Nothing in the codomain is missed.' },
  { q: '$f$ is invertible exactly when it is…', o: ['bijective', 'injective', 'surjective'], w: 'Injective and surjective, both.' },
  { q: '$(f\\circ g)(x)=$', o: ['$f(g(x))$', '$g(f(x))$', '$f(x)\\,g(x)$'], w: '$g$ first, then $f$: read from the right.' },
  { q: '$f(x)=x/2$ from $\\mathbb{Z}$ to $\\mathbb{Z}$ is…', o: ['not a function', 'a bijection', 'injective but not surjective'], w: '$f(3)=\\tfrac32\\notin\\mathbb{Z}$: the codomain is part of the function.' },
  { q: '$f(x)=|x|$ on $\\mathbb{Z}$: injective?', o: ['No: $f(-1)=f(1)$', 'Yes', 'Only for $x\\ge0$, so yes'], w: 'Absolute value and the floor are almost never injective.' },
  { q: '$f(x)=x^2$ from $\\mathbb{R}$ to $[0,\\infty)$: surjective?', o: ['Yes: $a=\\sqrt b$', 'No: $-1$ is never hit', 'No: $f(-2)=f(2)$'], w: 'Surjective depends on the codomain. $-1$ is not in $[0,\\infty)$.' },
  { q: 'The range of $f$ is…', o: ['the set of outputs actually hit', 'the codomain', 'the domain'], w: 'Range $\\subseteq$ codomain. Equal exactly when $f$ is onto.' },
  { q: 'Pigeonhole: $n+1$ pigeons in $n$ holes means…', o: ['some hole has at least $2$', 'every hole has at least $2$', 'some hole is empty'], w: 'If every hole had at most $1$, there would be at most $n$ pigeons.' },
  { q: 'Generalised: $N$ objects in $k$ boxes, some box has at least…', o: ['$\\lceil N/k\\rceil$', '$\\lfloor N/k\\rfloor$', '$N-k$'], w: 'Round UP. $25$ in $12$ boxes: some box has $3$.' },
] });

/* ---- arrow diagrams ---- */
const ARROWS = () => retry(() => {
  const L = ['a', 'b', 'c', 'd', 'e'];
  const diagrams = [];
  // 1. not a function
  { const A = [1, 2, 3], B = L.slice(0, 3); const m = A.map((x) => [x, pick(B)]); const x0 = pick(A);
    const two = R(0, 1); let E = m.filter((e) => !(e[0] === x0 && !two));
    if (two) { const other = B.find((y) => y !== m.find((e) => e[0] === x0)[1]); E.push([x0, other]); }
    diagrams.push({ A, B, E, steps: [{ q: 'Is it a function?', o: [two ? `No: $${x0}$ has two arrows` : `No: $${x0}$ has no arrow`, 'Yes: every arrow lands in $B$', two ? 'Yes: every element of $A$ has an arrow' : 'Yes: no two arrows meet'], w: 'Each element of $A$ needs EXACTLY one arrow out.' }] }); }
  // 2. injective, not surjective
  { const A = [1, 2, 3], B = L.slice(0, 4); const im = shuffle(B).slice(0, 3); const E = A.map((x, i) => [x, im[i]]); const miss = B.find((y) => !im.includes(y));
    diagrams.push({ A, B, E, steps: [
      { q: 'Is it a function?', o: ['Yes', `No: $${miss}$ has no arrow in`], w: 'Every element of $A$ has exactly one arrow. Elements of $B$ may be missed.' },
      { q: 'Injective?', o: ['Yes: no two arrows meet', 'No: $B$ is bigger than $A$'], w: 'Different inputs, different outputs.' },
      { q: 'Surjective?', o: [`No: $${miss}$ is never hit`, 'Yes: every element of $A$ has an arrow'], w: 'Onto means every element of $B$ gets an arrow.' },
      { q: 'Range:', o: [`$\\{${im.slice().sort().join(',')}\\}$`, `$\\{${B.join(',')}\\}$`, `$\\{${A.join(',')}\\}$`], w: 'The outputs actually hit, not the whole codomain.' }] }); }
  // 3. surjective, not injective
  { const A = [1, 2, 3, 4], B = L.slice(0, 3); const im = shuffle(B.concat([pick(B)])); const E = A.map((x, i) => [x, im[i]]);
    const dup = B.find((y) => im.filter((z) => z === y).length === 2); const xs = A.filter((x, i) => im[i] === dup);
    diagrams.push({ A, B, E, steps: [
      { q: 'Injective?', o: [`No: $${xs[0]}$ and $${xs[1]}$ both go to $${dup}$`, 'Yes: every element of $B$ is hit'], w: 'Two inputs share an output.' },
      { q: 'Surjective?', o: ['Yes: every element of $B$ is hit', `No: $${dup}$ is hit twice`], w: 'Onto only asks that nothing in $B$ is missed.' },
      { q: 'Invertible?', o: ['No: not injective', 'Yes: it is onto'], w: 'Invertible needs bijective.' }] }); }
  const steps = []; const owner = [];
  diagrams.forEach((d, j) => d.steps.forEach((s) => { steps.push({ ...s, line: undefined }); owner.push(j); }));
  const draw = (d) => {
    const pos = {}; d.A.forEach((x, i) => (pos['A' + x] = [70, 30 + i * (150 / Math.max(d.A.length - 1, 1))])); d.B.forEach((y, i) => (pos['B' + y] = [200, 30 + i * (150 / Math.max(d.B.length - 1, 1))]));
    let s = `<svg viewBox="0 0 270 210" role="img" aria-label="Arrow diagram from A to B"><defs><marker id="ahf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9z" fill="var(--acc)"/></marker></defs>`;
    s += `<ellipse cx="70" cy="105" rx="34" ry="98" fill="none" stroke="var(--line)"/><ellipse cx="200" cy="105" rx="34" ry="98" fill="none" stroke="var(--line)"/><text x="22" y="18" font-style="italic" fill="var(--mut)">A</text><text x="240" y="18" font-style="italic" fill="var(--mut)">B</text>`;
    for (const [x, y] of d.E) { const [x1, y1] = pos['A' + x], [x2, y2] = pos['B' + y]; s += `<path d="M${x1 + 13} ${y1}L${x2 - 14} ${y2}" stroke="var(--acc)" stroke-width="2" marker-end="url(#ahf)"/>`; }
    for (const [id, [x, y]] of Object.entries(pos)) s += `<circle cx="${x}" cy="${y}" r="11" fill="var(--card)" stroke="var(--ink)" stroke-width="1.2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-style="${id[0] === 'B' ? 'italic' : 'normal'}">${id.slice(1)}</text>`;
    return s + '</svg>';
  };
  const fig = (k) => { const j = owner[Math.min(k, steps.length - 1)]; return `<p class="prop">Diagram ${j + 1} of 3</p>` + draw(diagrams[j]); };
  return { title: 'Arrow diagrams', again: true, fig, steps };
});

/* ---- injective / surjective for a formula ---- */
const FUNS = [
  { f: 'f(x)=3x+1', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [1, 'Yes: $3a_1+1=3a_2+1\\Rightarrow a_1=a_2$', 'No: $f(0)=f(1)$'], S: [0, 'No: $3x+1=2$ gives $x=\\tfrac13\\notin\\mathbb{Z}$, so $2$ is never hit', 'Yes: for $b$ take $a=\\tfrac{b-1}{3}$'] },
  { f: 'f(x)=3x+1', d: '\\mathbb{R}\\to\\mathbb{R}', I: [1, 'Yes: $3a_1+1=3a_2+1\\Rightarrow a_1=a_2$', 'No: $f(-1)=f(1)$'], S: [1, 'Yes: for $b\\in\\mathbb{R}$, $a=\\tfrac{b-1}{3}\\in\\mathbb{R}$ gives $f(a)=b$', 'No: $3x+1=2$ gives $x=\\tfrac13$'] },
  { f: 'f(x)=x^2', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [0, 'No: $f(-1)=1=f(1)$ but $-1\\ne1$', 'Yes: $a_1^2=a_2^2\\Rightarrow a_1=a_2$'], S: [0, 'No: $2$ is not the square of an integer', 'Yes: $b=(\\sqrt b)^2$'] },
  { f: 'f(x)=x^2', d: '\\mathbb{R}\\to[0,\\infty)', I: [0, 'No: $f(-2)=4=f(2)$ but $-2\\ne2$', 'Yes: $a_1^2=a_2^2\\Rightarrow a_1=a_2$'], S: [1, 'Yes: for $b\\ge0$ take $a=\\sqrt b$', 'No: $-1$ is never hit'] },
  { f: 'f(x)=|x|', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [0, 'No: $f(-1)=1=f(1)$', 'Yes: $|a_1|=|a_2|\\Rightarrow a_1=a_2$'], S: [0, 'No: $-1$ is never hit', 'Yes: for $b$ take $a=b$'] },
  { f: 'f(x)=\\lfloor x/2\\rfloor', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [0, 'No: $f(0)=0=f(1)$', 'Yes: halving is one-to-one'], S: [1, 'Yes: for $b$ take $a=2b$, $\\lfloor 2b/2\\rfloor=b$', 'No: $\\tfrac12$ is never hit'] },
  { f: 'f(x)=2x', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [1, 'Yes: $2a_1=2a_2\\Rightarrow a_1=a_2$', 'No: $f(-1)=-f(1)$'], S: [0, 'No: $2x=1$ gives $x=\\tfrac12\\notin\\mathbb{Z}$', 'Yes: for $b$ take $a=b/2$'] },
  { f: 'f(x)=x^3', d: '\\mathbb{R}\\to\\mathbb{R}', I: [1, 'Yes: $a_1^3=a_2^3\\Rightarrow a_1=a_2$', 'No: $f(-1)=-1$'], S: [1, 'Yes: for $b$ take $a=\\sqrt[3]{b}$', 'No: negative $b$ are never hit'] },
  { f: 'f(x)=\\begin{cases}x+1,&x\\ge0\\\\-x,&x\\lt 0\\end{cases}', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [0, 'No: $f(0)=1=f(-1)$', 'Yes: each piece is injective'], S: [0, 'No: $0$ is never hit ($x+1=0$ needs $x=-1$, $-x=0$ needs $x=0$)', 'Yes: the two pieces cover everything'] },
  { f: 'f(x)=\\begin{cases}2x,&x\\ge0\\\\-2x-1,&x\\lt 0\\end{cases}', d: '\\mathbb{Z}\\to\\mathbb{Z}', I: [1, 'Yes: each piece is injective and the ranges (even, odd) do not overlap', 'No: $f(0)=f(-1)$'], S: [0, 'No: $-1$ is never hit, every value is $\\ge0$', 'Yes: evens and odds are all hit'] },
];
const INJSURJ = () => {
  const X = pick(FUNS);
  const inv = X.I[0] && X.S[0];
  const steps = [
    { q: 'Injective?', o: [X.I[1], X.I[2]], w: X.I[0] ? 'Suppose $f(a_1)=f(a_2)$ and reach $a_1=a_2$: a general proof, not examples.' : 'One counterexample is enough: two inputs, one output.', line: `<b>Injective:</b> ${X.I[1]}.` },
    { q: 'Surjective?', o: [X.S[1], X.S[2]], w: X.S[0] ? 'Let $b$ be in the codomain, solve for $a$, and check $a$ is in the domain.' : 'Name one element of the codomain that is never hit, and say why.', line: `<b>Surjective:</b> ${X.S[1]}.` },
    { q: 'Invertible?', o: inv ? ['Yes: bijective', 'No: a formula with $x$ cannot be inverted'] : [`No: not ${X.I[0] ? 'surjective' : 'injective'}`, X.I[0] ? 'Yes: it is injective' : 'Yes: it is a function'], w: 'Invertible exactly when bijective.', line: `<b>Invertible:</b> ${inv ? 'yes' : 'no'}.` },
  ];
  return { title: 'One-to-one, onto', again: true, fig: `<p class="prop">$$${X.f},\\quad ${X.d}$$</p>`, steps };
};

/* ---- rational bijection ---- */
const lin = (a, b, v) => { let s = a === 0 ? '' : a === 1 ? v : a === -1 ? '-' + v : a + v; if (b) s += (s ? (b > 0 ? '+' : '-') : b < 0 ? '-' : '') + Math.abs(b); return s || '0'; };
const RATIONAL = () => retry(() => {
  const p = R(1, 5), q = R(-9, 12), r = R(1, 3), s = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const K = p * s - q * r;
  if (!K || !q || gcd(gcd(p, q), gcd(r, s)) !== 1) return null;
  const a0 = frac(-s, r), b0 = frac(p, r);
  const F = (v) => `\\dfrac{${lin(p, q, v)}}{${lin(r, s, v)}}`;
  const steps = [
    { part: 'a', q: 'Suppose $f(a_1)=f(a_2)$. Cross-multiply:', o: [`$(${lin(p, q, 'a_1')})(${lin(r, s, 'a_2')})=(${lin(p, q, 'a_2')})(${lin(r, s, 'a_1')})$`, `$(${lin(p, q, 'a_1')})(${lin(r, s, 'a_1')})=(${lin(p, q, 'a_2')})(${lin(r, s, 'a_2')})$`, `$${lin(p, q, 'a_1')}=${lin(p, q, 'a_2')}$`], w: 'Each numerator times the OTHER denominator.', line: `$f(a_1)=f(a_2)\\Rightarrow(${lin(p, q, 'a_1')})(${lin(r, s, 'a_2')})=(${lin(p, q, 'a_2')})(${lin(r, s, 'a_1')})$` },
    { part: 'a', q: 'Expand. The $a_1a_2$ terms and the constants cancel, leaving:', o: [`$${K}a_1=${K}a_2$`, `$${p * s + q * r}a_1=${p * s + q * r}a_2$`, `$${2 * p * r}a_1a_2=0$`], w: `$${p * s}a_1+${q * r === 0 ? 0 : '(' + q * r + ')'}a_2$ on the left against $${p * s}a_2+(${q * r})a_1$ on the right: $(${p * s}-(${q * r}))a_1=(${p * s}-(${q * r}))a_2$.`, line: `$\\Rightarrow ${K}a_1=${K}a_2\\Rightarrow a_1=a_2$. <b>Injective.</b>` },
    { part: 'b', q: `Let $b\\in B$. Solve $b=${F('a')}$ for $a$:`, o: [`$a=\\dfrac{${lin(-s, q, 'b')}}{${lin(r, -p, 'b')}}$`, `$a=\\dfrac{${lin(s, -q, 'b')}}{${lin(r, -p, 'b')}}$`, `$a=\\dfrac{${lin(r, s, 'b')}}{${lin(p, q, 'b')}}$`], w: `$b(${lin(r, s, 'a')})=${lin(p, q, 'a')}$, so $a(${lin(r, -p, 'b')})=${lin(-s, q, 'b')}$.`, line: `$b(${lin(r, s, 'a')})=${lin(p, q, 'a')}\\Rightarrow a=\\dfrac{${lin(-s, q, 'b')}}{${lin(r, -p, 'b')}}$` },
    { part: 'b', q: 'Why can you divide?', o: [`$b\\ne${b0}$, so $${lin(r, -p, 'b')}\\ne0$`, `$b\\ne${a0}$`, '$b\\ne0$'], w: `$${b0}$ is exactly the value left out of $B$.`, line: `Defined, since $b\\ne${b0}$.` },
    { part: 'b', q: `Why is $a\\ne${a0}$?`, o: [`It would give $${r * q}=${p * s}$, which is false`, 'Because $b\\in B$, nothing to check', 'It would give $b=0$'], w: `Put $a=${a0}$ and simplify: the $b$ terms cancel and leave $rq=ps$, false since $ps-qr=${K}\\ne0$.`, line: `$a=${a0}$ would give $${r * q}=${p * s}$, false. So $a\\in A$ and $f(a)=b$. <b>Surjective.</b>` },
    { part: 'c', q: '$f^{-1}(x)=$', o: [`$\\dfrac{${lin(-s, q, 'x')}}{${lin(r, -p, 'x')}}$`, `$${F('x').replace('\\dfrac{' + lin(p, q, 'x') + '}{' + lin(r, s, 'x') + '}', '\\dfrac{' + lin(r, s, 'x') + '}{' + lin(p, q, 'x') + '}')}$`, `$\\dfrac{${lin(s, -q, 'x')}}{${lin(r, -p, 'x')}}$`], w: 'The formula from (b), with $b$ written as $x$. Not $1/f$.', line: `$f^{-1}(x)=\\dfrac{${lin(-s, q, 'x')}}{${lin(r, -p, 'x')}}$` },
    { part: 'd', q: 'Domain and range of $f^{-1}$:', o: [`domain $x\\ne${b0}$, range $y\\ne${a0}$`, `domain $x\\ne${a0}$, range $y\\ne${b0}$`, 'domain and range $\\mathbb{R}$'], w: '$f^{-1}:B\\to A$. They swap.', line: `Domain of $f^{-1}$: $B=\\{x\\ne${b0}\\}$. Range: $A=\\{y\\ne${a0}\\}$.` },
    { part: 'e', q: `Check: $f(0)=${frac(q, s)}$. Then $f^{-1}(${frac(q, s)})=$`, o: ['$0$', `$${frac(s, q)}$`, `$${frac(-q, s)}$`], w: 'Undoing $f$ gives back the input.', line: `Check: $f(0)=${frac(q, s)}$ and $f^{-1}(${frac(q, s)})=0$ ✓` },
  ];
  for (const st of steps) if (new Set(st.o).size !== st.o.length) return null;
  return { title: 'Rational bijection', again: true, fig: `<p class="prop">$A=\\{x\\in\\mathbb{R}:x\\ne${a0}\\}$, $B=\\{x\\in\\mathbb{R}:x\\ne${b0}\\}$, $$f:A\\to B,\\quad f(x)=${F('x')}.$$</p>`, steps };
});

/* ---- composition ---- */
const COMPOSE = () => retry(() => {
  const a = R(2, 5), b = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), c = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const poly = (A2, A1, A0) => { let s = ''; const t = (k, v) => { if (!k) return; const sign = k < 0 ? '-' : s ? '+' : ''; const m = Math.abs(k); s += sign + (v && m === 1 ? '' : m) + v; }; t(A2, 'x^2'); t(A1, 'x'); t(A0, ''); return s || '0'; };
  const fg = [a, 0, a * c + b], gf = [a * a, 2 * a * b, b * b + c];
  const fg1 = a * (1 + c) + b, gf1 = (a + b) * (a + b) + c;
  if (fg1 === gf1) return null;
  const steps = [
    { q: '$(f\\circ g)(x)$ means…', o: ['$f(g(x))$', '$g(f(x))$', '$f(x)\\cdot g(x)$'], w: '$g$ first: put all of $g(x)$ into $f$.' },
    { q: '$(f\\circ g)(x)=$', o: [`$${poly(...fg)}$`, `$${poly(...gf)}$`, `$${poly(a, 0, c + b)}$`], w: `$f(x^2${c > 0 ? '+' : ''}${c})=${a}(x^2${c > 0 ? '+' : ''}${c})${b > 0 ? '+' : ''}${b}$.`, line: `$(f\\circ g)(x)=${a}(x^2${c > 0 ? '+' : ''}${c})${b > 0 ? '+' : ''}${b}=${poly(...fg)}$` },
    { q: '$(g\\circ f)(x)=$', o: [`$${poly(...gf)}$`, `$${poly(a * a, 0, b * b + c)}$`, `$${poly(...fg)}$`], w: `$(${lin(a, b, 'x')})^2${c > 0 ? '+' : ''}${c}$. Do not forget the middle term $2\\cdot${a}x\\cdot${b < 0 ? '(' + b + ')' : b}$.`, line: `$(g\\circ f)(x)=(${lin(a, b, 'x')})^2${c > 0 ? '+' : ''}${c}=${poly(...gf)}$` },
    { q: '$(f\\circ g)(1)$ and $(g\\circ f)(1)$:', o: [`$${fg1}$ and $${gf1}$`, `$${gf1}$ and $${fg1}$`, `both $${fg1}$`], w: 'Put $x=1$ into each line above.', line: `$(f\\circ g)(1)=${fg1}\\ne${gf1}=(g\\circ f)(1)$, so $f\\circ g\\ne g\\circ f$.` },
  ];
  for (const st of steps) if (new Set(st.o).size !== st.o.length) return null;
  return { title: 'Composition', again: true, fig: `<p class="prop">$f(x)=${lin(a, b, 'x')}$, $g(x)=x^2${c > 0 ? '+' : ''}${c}$.</p>`, steps };
});

/* ---- pigeonhole ---- */
const PIGEON = () => retry(() => {
  const t = R(0, 2);
  if (t === 0) {
    const k = R(3, 7);
    return { title: 'Pigeonhole', again: true, fig: `<p class="prop">A drawer has socks in $${k}$ colours. How many socks must you take, in the dark, to be sure of two of the same colour?</p>`, steps: [
      { q: 'The holes are…', o: ['the colours', 'the socks', 'the pairs'], w: 'Socks (pigeons) go into colours (holes).' },
      { q: 'How many holes?', o: [`$${k}$`, `$${k + 1}$`, `$${2 * k}$`], w: `One hole per colour.` },
      { q: 'Socks needed:', o: [`$${k + 1}$`, `$${k}$`, `$${2 * k}$`], w: `$${k}$ socks could all be different colours. One more must repeat a colour.`, line: `<b>$${k + 1}$ socks</b>: $${k + 1}$ pigeons, $${k}$ holes.` },
    ] };
  }
  if (t === 1) {
    const N = R(25, 99); if (N % 12 === 0) return null; const c = Math.ceil(N / 12);
    return { title: 'Pigeonhole', again: true, fig: `<p class="prop">A class has $${N}$ students. At least how many must share a birth month?</p>`, steps: [
      { q: 'The holes are…', o: ['the $12$ months', 'the students', 'the days of the year'], w: 'Students go into months.' },
      { q: `$\\lceil ${N}/12\\rceil=$`, o: [`$${c}$`, `$${c - 1}$`, `$${N - 12}$`], w: `$${N}/12=${(N / 12).toFixed(2)}$, rounded UP.`, line: `$\\lceil ${N}/12\\rceil=${c}$` },
      { q: 'So…', o: [`some month has at least $${c}$ students`, `every month has at least $${c}$ students`, `some month has exactly $${c - 1}$ students`], w: `If every month had at most $${c - 1}$, there would be at most $${12 * (c - 1)}<${N}$ students.`, line: `<b>Some month has at least $${c}$ students.</b>` },
    ] };
  }
  const n = R(4, 11);
  return { title: 'Pigeonhole', again: true, fig: `<p class="prop">How many integers must you pick to be sure two of them leave the same remainder when divided by $${n}$?</p>`, steps: [
    { q: 'The holes are…', o: ['the possible remainders', 'the integers', 'the multiples of ' + n], w: 'Each integer goes into its remainder.' },
    { q: 'Possible remainders:', o: [`$0,1,\\dots,${n - 1}$: $${n}$ of them`, `$1,\\dots,${n}$: $${n}$ of them`, `$0,\\dots,${n}$: $${n + 1}$ of them`], w: `Dividing by $${n}$ leaves $0$ up to $${n - 1}$.` },
    { q: 'Integers needed:', o: [`$${n + 1}$`, `$${n}$`, `$${n - 1}$`], w: `$${n}$ integers could all have different remainders.`, line: `<b>$${n + 1}$ integers</b>: $${n + 1}$ pigeons, $${n}$ remainders.` },
  ] };
});

const LAB = { key: 'fnlab', title: 'Functions', acts: [
  ['rules', 'Rules', QUICK_FN],
  ['arrows', 'Arrow diagrams', ARROWS],
  ['injsurj', 'One-to-one, onto', INJSURJ],
  ['rational', 'Rational bijection', RATIONAL],
  ['compose', 'Composition', COMPOSE],
  ['pigeon', 'Pigeonhole', PIGEON],
] };
