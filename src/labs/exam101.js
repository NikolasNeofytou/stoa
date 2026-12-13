/* MATH-101 exam problems (13 Dec 2026). The practice paper for Midterm 2, question by question, answered by doing:
   fill the truth table cell by cell, put the induction proof's lines in order, type each Euclid remainder,
   give a verdict and its witness for Kn and degree questions, run Dijkstra and Kruskal on the figure itself.
   make(false) gives the paper's own numbers, make(true) new ones. Each wrong move names a gap with its fix loop. */
const C1 = '#1F4FE0', INK = '#111', MUT = '#8A8A8A', HAIR = '#D6D6D6';
const T$ = (b) => (b ? 'T' : 'F');

/* ---------- graphs: positions, weighted edges, drawn in the house style ---------- */
const ek = (u, v) => [u, v].sort().join('');
function gfig(P, E, o = {}) {
  const W = o.W || 360, H = o.H || 210, bold = o.bold || new Set(), dim = o.dim || new Set(), hiV = o.hiV || new Set();
  let s = '';
  for (const [u, v, w] of E) {
    const [x1, y1] = P[u], [x2, y2] = P[v], k = ek(u, v), b = bold.has(k), d = dim.has(k);
    s += line(x1, y1, x2, y2, { c: b ? C1 : d ? '#E4E4E4' : '#9C9C9C', w: b ? 3.4 : 1.4, dash: d ? '3 3' : '' });
    if (w !== undefined) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += txt(mx, my + 4, String(w), { size: 11, c: b ? C1 : d ? '#C4C4C4' : '#555', w: 800 }); }
  }
  for (const [v, [x, y]] of Object.entries(P)) {
    const on = hiV.has(v);
    s += `<circle cx="${N1(x)}" cy="${N1(y)}" r="${on ? 7.5 : 6}" fill="${on ? C1 : INK}"/>`;
    const [dx, dy] = (o.off && o.off[v]) || [0, -11];
    s += txt(x + dx, y + dy + 4, v, { size: 13, it: true, w: 900, c: on ? C1 : INK });
  }
  if (o.extra) s += o.extra;
  return svg(s, W, H, o.label || 'The network');
}
/* a small label box next to a vertex: the order it was boxed and its value (Dijkstra's working) */
const dbox = (x, y, ord, val, perm) => `<rect x="${N1(x - 17)}" y="${N1(y - 9)}" width="34" height="17" fill="${perm ? C1 : '#fff'}" stroke="${perm ? C1 : '#AFAFAF'}" stroke-width="1"/>` + `<text x="${N1(x)}" y="${N1(y + 4)}" text-anchor="middle" font-size="11" font-weight="800" fill="${perm ? '#fff' : '#555'}" style="stroke:none">${(perm && ord ? ord + '·' : '') + val}</text>`;

/* ---------- Dijkstra (Q6) ---------- */
const DPOS = { S: [24, 124], A: [92, 30], B: [92, 124], C: [92, 214], D: [178, 78], E: [178, 170], F: [264, 30], G: [264, 124], H: [264, 214], T: [346, 124] };
const DOFF = { S: [-12, 4], A: [-12, -4], B: [10, 17], C: [-12, 8], D: [-14, -4], E: [0, -11], F: [-12, -4], G: [11, -10], H: [-12, 8], T: [2, 17] };
const DBOX = { S: [24, 98], A: [128, 26], B: [50, 148], C: [128, 228], D: [178, 50], E: [178, 198], F: [300, 26], G: [300, 148], H: [300, 228], T: [346, 98] };
const DPAPER = 'SA8 SB12 SC13 AB3 AD13 BD7 BE14 CE11 DF3 DG5 EG1 EH2 FG2 FT13 GT9 GH5 HT5'.split(' ').map((t) => [t[0], t[1], +t.slice(2)]);
const wOf = (E, u, v) => { const e = E.find(([a, b]) => (a === u && b === v) || (a === v && b === u)); return e ? e[2] : null; };
const nbr = (E, u) => E.filter(([a, b]) => a === u || b === u).map(([a, b, w]) => [a === u ? b : a, w]);
function dijk(E, s, t) { // the run in letter order on ties: snapshots after each box
  const V = Object.keys(DPOS), lab = { [s]: 0 }, first = { [s]: 0 }, boxed = [], snaps = [{ lab: { ...lab }, boxed: [] }], ties = [];
  while (true) {
    const open = V.filter((v) => !boxed.includes(v) && lab[v] !== undefined).sort((a, b) => lab[a] - lab[b] || a.localeCompare(b));
    const u = open[0]; ties.push(open.filter((v) => v !== u && lab[v] === lab[u]));
    boxed.push(u);
    if (u !== t) for (const [v, w] of nbr(E, u)) if (!boxed.includes(v) && (lab[v] === undefined || lab[u] + w < lab[v])) { if (lab[v] === undefined) first[v] = lab[u] + w; lab[v] = lab[u] + w; }
    snaps.push({ lab: { ...lab }, boxed: boxed.slice() });
    if (u === t) break;
  }
  return { lab, first, boxed, snaps, ties };
}
function routeBack(E, D, t, s) { // predecessors along a quickest route, letter order on ties; also the other choices
  const out = []; let v = t;
  while (v !== s) {
    const c = nbr(E, v).filter(([u, w]) => D.lab[u] !== undefined && D.boxed.includes(u) && D.lab[u] + w === D.lab[v]).map(([u]) => u).sort();
    out.push([v, c[0], c.slice(1)]); v = c[0];
  }
  return out;
}
function mq6(fresh) {
  let E = DPAPER;
  if (fresh) E = retry(() => {
    const F = DPAPER.map(([u, v]) => [u, v, R(1, 14)]), D = dijk(F, 'S', 'T');
    if (D.ties.some((t) => t.length)) return null;
    const ups = D.boxed.filter((v) => D.first[v] !== D.lab[v]).length, rb = routeBack(F, D, 'T', 'S');
    return ups >= 2 && ups <= 4 && rb.length >= 3 && rb.every(([, , o]) => !o.length) && D.boxed.length >= 7 ? F : null;
  });
  const D = dijk(E, 'S', 'T'), RB = routeBack(E, D, 'T', 'S'), V = Object.keys(DPOS);
  const route = ['S', ...RB.map(([, u]) => u).reverse().slice(1), 'T'];
  const fig = (st) => {
    let k = 0, rt = 0;
    if (st && st[0] === 'd') k = +st.slice(1); else if (st && st[0] === 'r') { k = D.boxed.length; rt = +st.slice(1); } else if (st === 'end') { k = D.boxed.length; rt = RB.length; }
    const sn = D.snaps[Math.min(k, D.snaps.length - 1)];
    const bold = new Set(RB.slice(0, rt).map(([v, u]) => ek(u, v)));
    let extra = '';
    for (const v of V) {
      if (sn.lab[v] === undefined) continue;
      const perm = sn.boxed.includes(v); const [x, y] = DBOX[v];
      extra += dbox(x, y, sn.boxed.indexOf(v) + 1, sn.lab[v], perm);
    }
    return gfig(DPOS, E, { W: 370, H: 240, off: DOFF, bold, hiV: new Set(RB.slice(0, rt).flatMap(([v, u]) => [u, v])), extra, label: 'The road network with Dijkstra’s working' });
  };
  const steps = [];
  D.boxed.forEach((u, k) => {
    if (k === 0) return;
    const sn = D.snaps[k], last = D.boxed[k - 1], open = V.filter((v) => !sn.boxed.includes(v));
    const near = nbr(E, last).filter(([v]) => !sn.boxed.includes(v)).sort((a, b) => a[1] - b[1])[0];
    const miss = {};
    for (const v of open) {
      if (v === u) continue;
      if (sn.lab[v] === undefined) miss[v] = ['label', `${v} has no working value yet: no boxed vertex has a road to it.`];
      else if (sn.lab[v] === sn.lab[u]) miss[v] = [null, `${v} ties with ${u} at ${sn.lab[u]}. Either is fine on paper; this lab takes ties in letter order, so ${u} first.`, 'soft'];
      else if (near && near[0] === v) miss[v] = ['greedy', `${v} is the nearest to ${last}, but box the smallest working value on the whole graph: ${u} has ${sn.lab[u]}, ${v} has ${sn.lab[v]}.`];
      else miss[v] = ['greedy', `${u} has a smaller working value (${sn.lab[u]}) than ${v} (${sn.lab[v]}).`];
    }
    steps.push({ use: 'dij', why: k === 1, part: 'a', q: k === 1 ? 'S is boxed with 0 and its roads give working values. Tap the vertex to box next.' : 'Tap the vertex to box next.', tap: { zones: open.map((v) => [v, DPOS[v][0], DPOS[v][1], 0, 0, 15]), right: u, miss }, w: `${u} has the smallest working value, ${sn.lab[u]}.`, line: `Box ${u}: ${sn.lab[u]}`, gap: 'greedy', state: 'd' + k, after: 'd' + (k + 1) });
    if (D.first[u] !== D.lab[u]) {
      const via = D.boxed.slice(0, k).find((b) => wOf(E, b, u) !== null && D.snaps[k].lab[b] + wOf(E, b, u) === D.lab[u]);
      steps.push({ use: 'dij', part: 'a', q: `${u} first got the working value ${D.first[u]}. What is its value now that it is boxed?`, num: { v: D.lab[u], miss: [[D.first[u], 'update', `${D.first[u]} was its first value. When ${via} was boxed, ${via} gave a shorter road: ${D.lab[via]} + ${wOf(E, via, u)} = ${D.lab[u]}.`]] }, w: `Through ${via}: ${D.lab[via]} + ${wOf(E, via, u)} = ${D.lab[u]}, smaller than ${D.first[u]}.`, line: `${u}: ${D.first[u]} → ${D.lab[u]} (via ${via})`, gap: 'update', state: 'd' + (k + 1) });
    }
  });
  RB.forEach(([v, u, others], j) => {
    const zones = nbr(E, v).map(([x]) => x).filter((x) => D.lab[x] !== undefined).map((x) => [x, DPOS[x][0], DPOS[x][1], 0, 0, 15]);
    const miss = {};
    for (const [x] of zones) if (x !== u) miss[x] = others.includes(x) ? [null, `Also right: ${D.lab[x]} + ${wOf(E, x, v)} = ${D.lab[v]}. There is more than one quickest route; follow ${u} here.`, 'soft'] : ['back', `${D.lab[x]} + ${wOf(E, x, v)} = ${D.lab[x] + wOf(E, x, v)}, not ${D.lab[v]}.`];
    steps.push({ use: 'back', part: 'b', q: j === 0 ? `T is boxed with ${D.lab.T}. Trace back: tap the vertex its value came from.` : `And ${v}’s ${D.lab[v]} came from…`, tap: { zones, right: u, miss }, w: `${D.lab[u]} + ${wOf(E, u, v)} = ${D.lab[v]}.`, gap: 'back', state: 'r' + j, after: 'r' + (j + 1) });
  });
  steps.push({ part: 'b', q: 'Total driving time, in minutes:', num: { v: D.lab.T, u: 'min', miss: [[route.length - 1, null, 'That counts roads. Add their times.']] }, w: 'The boxed value at T.', line: `<b>Route ${route.join('–')}, ${D.lab.T} minutes</b>`, state: 'end' });
  return { marks: 14, fig, steps,
    states: { end: 'The quickest route' },
    text: 'The diagram shows a network of driving times, in minutes, along roads joining ten locations.',
    parts: [['a', 10, 'Use Dijkstra’s algorithm to find the quickest route from S to T.'], ['b', 4, 'State the route and the total driving time.']],
    trap: 'Box the smallest working value on the whole graph, not the nearest neighbour of the vertex you just boxed. And lower a working value whenever a newly boxed vertex gives a shorter road.' };
}

/* ---------- Kruskal (Q7) ---------- */
const KPOS = { A: [18, 102], B: [46, 184], C: [100, 22], D: [100, 102], E: [100, 184], F: [162, 22], G: [162, 102], H: [219, 22], I: [238, 102], J: [162, 184], K: [219, 184], L: [300, 62], M: [300, 145], N: [342, 102] };
const KOFF = { A: [-10, -4], B: [-4, 16], C: [0, -9], D: [10, 14], E: [0, 18], F: [0, -9], G: [9, 14], H: [0, -9], I: [6, 16], J: [0, 18], K: [0, 18], L: [10, -6], M: [6, 16], N: [11, -4] };
const KPAPER = 'AC1 CD2 AD2 CF3 FH7 FG3 HI3 HL7 DG5 GI6 IL5 LN4 AB4 DE4 EG6 IJ4 IM6 MN5 BE5 EJ7 JK3 KM3'.split(' ').map((t) => [t[0], t[1], +t.slice(2)]);
function dsu() { const p = {}; const f = (x) => (p[x] === undefined || p[x] === x ? x : (p[x] = f(p[x]))); return { f, join: (a, b) => { const x = f(a), y = f(b); if (x === y) return false; p[x] = y; return true; } }; }
function kruskal(E, forced = []) { // classes of equal length, in order; each with the lines that go in (letter order inside a class)
  const d = dsu(), tree = [], classes = [], n = Object.keys(KPOS).length;
  forced.forEach((k) => { const e = E.find(([u, v]) => ek(u, v) === k); d.join(e[0], e[1]); tree.push(e); });
  const rest = E.filter(([u, v]) => !forced.includes(ek(u, v))).sort((a, b) => a[2] - b[2] || ek(a[0], a[1]).localeCompare(ek(b[0], b[1])));
  for (const w of [...new Set(rest.map((e) => e[2]))]) {
    if (tree.length === n - 1) break;
    const cls = rest.filter((e) => e[2] === w), before = tree.map((e) => ek(e[0], e[1])), add = [];
    for (const e of cls) if (d.join(e[0], e[1])) { tree.push(e); add.push(ek(e[0], e[1])); }
    classes.push({ w, cls: cls.map((e) => ek(e[0], e[1])), add, before });
  }
  return { tree, classes, total: tree.reduce((a, e) => a + e[2], 0) };
}
/* does a chosen set of one length class work? it must keep the forest acyclic and leave no line of the class that could still go in */
function classTest(E, before, cls, sel) {
  const d = dsu(); before.forEach((k) => { const e = E.find(([u, v]) => ek(u, v) === k); d.join(e[0], e[1]); });
  for (const k of sel) { const e = E.find(([u, v]) => ek(u, v) === k); if (!d.join(e[0], e[1])) return ['cycle', `${k} would close a cycle: ${e[0]} and ${e[1]} are already joined through the tree.`, [k]]; }
  for (const k of cls) if (!sel.includes(k)) { const e = E.find(([u, v]) => ek(u, v) === k); if (d.f(e[0]) !== d.f(e[1])) return ['skip', `${k} joins two separate pieces, so it goes in.`, []]; }
  return null;
}
function cutBound(E, tree, k) { // the cheapest line, not in the tree, that reconnects the two pieces when tree line k is taken out
  const d = dsu(); tree.forEach((e) => { if (ek(e[0], e[1]) !== k) d.join(e[0], e[1]); });
  const across = E.filter((e) => ek(e[0], e[1]) !== k && !tree.includes(e) && d.f(e[0]) !== d.f(e[1])).sort((a, b) => a[2] - b[2]);
  const notAcross = E.filter((e) => !tree.includes(e) && d.f(e[0]) === d.f(e[1])).sort((a, b) => a[2] - b[2]);
  return { across, notAcross };
}
function mq7(fresh) {
  let E = KPAPER, jk = 'JK', forced = ['EG', 'HL'];
  if (fresh) ({ E, jk, forced } = retry(() => {
    const F = KPAPER.map(([u, v]) => [u, v, R(1, 9)]), K = kruskal(F);
    if (K.classes.length < 4 || K.classes.length > 8) return null;
    const cand = K.tree.filter((e) => { const c = cutBound(F, K.tree, ek(e[0], e[1])); return c.across.length >= 2 && c.across[0][2] > e[2] && c.across[1][2] > c.across[0][2]; });
    if (!cand.length) return null;
    const out = F.filter((e) => !K.tree.includes(e)); if (out.length < 2) return null;
    const f2 = shuffle(out).slice(0, 2).map((e) => ek(e[0], e[1])), e = pick(cand);
    return { E: F, jk: ek(e[0], e[1]), forced: f2 };
  }));
  const K = kruskal(E), Kc = kruskal(E, forced), jkE = E.find(([u, v]) => ek(u, v) === jk), cb = cutBound(E, K.tree, jk), up = cb.across[0][2];
  const fig = (st) => {
    let bold = new Set(), dim = new Set(), extra = '';
    const m = st && st.match(/^([ac])(\d+)$/);
    if (m) { const KK = m[1] === 'a' ? K : Kc, j = +m[2]; const done = KK.classes.slice(0, j); bold = new Set([...(m[1] === 'c' ? forced : []), ...done.flatMap((c) => c.add)]); done.forEach((c) => c.cls.forEach((k) => { if (!c.add.includes(k)) dim.add(k); })); }
    if (st === 'aend' || st === 'b') bold = new Set(K.tree.map((e) => ek(e[0], e[1])));
    if (st === 'cend') bold = new Set(Kc.tree.map((e) => ek(e[0], e[1])));
    if (st === 'b') { const [x1, y1] = KPOS[jkE[0]], [x2, y2] = KPOS[jkE[1]]; extra = `<circle cx="${N1((x1 + x2) / 2)}" cy="${N1((y1 + y2) / 2)}" r="13" fill="none" stroke="${C1}" stroke-width="2"/>`; }
    return gfig(KPOS, E.map(([u, v, w]) => [u, v, st === 'b' && ek(u, v) === jk ? 'x' : w]), { off: KOFF, bold, dim, extra, label: 'The estate network' });
  };
  const zones = (cls) => cls.map((k) => { const [x1, y1] = KPOS[k[0]], [x2, y2] = KPOS[k[1]]; return [k, (x1 + x2) / 2, (y1 + y2) / 2, 0, 0, 13]; });
  const clsSteps = (KK, part, tag, pre) => KK.classes.map((c, j) => ({ use: 'kru', why: j === 0 && part === 'a', part,
    q: `${j === 0 ? pre : ''}Lines of length ${c.w}: tap each one that goes into the tree${c.add.length ? '' : ' (maybe none)'}, then Check.`,
    multi: { zones: zones(c.cls), right: c.add, test: (sel) => classTest(E, c.before, c.cls, sel), hint: `Length ${c.w}: ${c.cls.join(', ')}.` },
    w: c.cls.length > 1 && c.add.length < c.cls.length ? `Each line that would join two vertices already connected closes a cycle and is rejected.` : 'Each joins two separate pieces.',
    line: c.cls.map((k) => `${k} ${c.w} ${c.add.includes(k) ? '✓' : '✗'}`).join(', '), gap: 'cycle', state: tag + j, after: tag + (j + 1) }));
  const steps = [
    ...clsSteps(K, 'a', 'a', ''),
    { part: 'a', q: 'Minimum length of power line (hundreds of metres):', num: { v: K.total, miss: [[E.reduce((a, e) => a + e[2], 0), 'cycle', 'That adds every line. Only the tree’s lines count.']] }, w: `Add the ${K.tree.length} tree lines.`, line: `<b>Total ${K.total} (hundred metres)</b>`, state: 'aend' },
    { use: 'cutr', why: true, part: 'b', q: `${jk} grows to x. Take ${jk} out of the tree: the cheapest line that reconnects the two pieces has length… (the largest x can be)`, num: { v: up, miss: [...cb.notAcross.filter((e) => e[2] !== up).slice(0, 2).map((e) => [e[2], 'cut', `${ek(e[0], e[1])} does not cross from one piece to the other.`]), ...cb.across.slice(1, 2).filter((e) => e[2] !== up).map((e) => [e[2], 'cut', `${ek(e[0], e[1])} crosses, but ${ek(cb.across[0][0], cb.across[0][1])} is cheaper.`])] }, w: `${ek(cb.across[0][0], cb.across[0][1])} (${up}) is the cheapest line across the gap: past ${up}, Kruskal would take it instead of ${jk}.`, gap: 'cut', state: 'b' },
    { part: 'b', q: 'And the smallest x can be (it was increased from…):', num: { v: jkE[2], miss: [[0, 'cut', `x was increased from ${jkE[2]}.`]] }, w: `It started at ${jkE[2]}.`, line: `<b>$${jkE[2]} \\lt x \\le ${up}$</b> (past ${up}, ${ek(cb.across[0][0], cb.across[0][1])} replaces ${jk})`, gap: 'cut', state: 'b' },
    ...clsSteps(Kc, 'c', 'c', `${forced.join(' and ')} are in already. `),
    { part: 'c', q: 'New minimum total length:', num: { v: Kc.total, miss: [[Kc.total - forced.reduce((a, k) => a + E.find(([u, v]) => ek(u, v) === k)[2], 0), 'cycle', `Count ${forced.join(' and ')} too: they are part of the network now.`], [K.total, 'cycle', 'That is part (a). The two lines already laid change the tree.']] }, w: `The tree lines, ${forced.join(' and ')} included.`, line: `<b>Total ${Kc.total}</b>`, state: 'cend' },
  ];
  return { marks: 14, fig, steps, states: { aend: 'Minimum spanning tree', b: `${jk} grows to x`, cend: `With ${forced.join(', ')} laid` },
    text: 'Power lines are laid along the roads of an industrial estate. Distances are in hundreds of metres. The company wants the least total length of line.',
    parts: [['a', 6, 'Use Kruskal’s algorithm for a minimum spanning tree and its length. List each line considered, added or not.'], ['b', 3, `The distance ${jk} increases to x and the tree does not change. Find the smallest interval for x.`], ['c', 5, `${forced.join(' and ')} are already installed. Use Kruskal again for the new minimum length.`]],
    trap: 'Reject a line when its two ends are already joined through the tree, even if it is short. For (b), only lines that cross the gap left by removing that line matter.' };
}

/* ---------- Kn (Q4) and degrees (Q5): verdict and witness ---------- */
function knSVG(n, lab) {
  const r = 70, cx = 180, cy = 92, P = Array.from({ length: n }, (_, i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)]);
  let s = ''; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s += line(P[i][0], P[i][1], P[j][0], P[j][1], { c: '#AFAFAF', w: 1 });
  P.forEach(([x, y]) => (s += `<circle cx="${N1(x)}" cy="${N1(y)}" r="5" fill="${INK}"/>`));
  return svg(s + txt(cx, 186, lab || `K${n}`, { size: 14, it: true, w: 900 }), 360, 196, 'A complete graph');
}
function mq4(fresh) {
  const n = fresh ? R(14, 30) : 20, en = (n * (n - 1)) / 2, m = fresh ? R(7, 15) : 12, p = fresh ? pick([5, 6]) : 6;
  const em = (m * (m - 1)) / 2, ep = (p * (p - 1)) / 2, odd = (m - 1) % 2 === 1;
  const steps = [
    { use: 'kn', part: 'a', q: `$K_n$ has ${en} edges. n =`, num: { v: n, miss: [[n - 1, 'kn', `$\\tfrac{n(n-1)}{2} = ${en}$, so $n(n-1) = ${2 * en} = ${n}\\cdot${n - 1}$: n is the bigger factor.`], [2 * en, 'kn', 'That is $n(n-1)$. Find n.'], [en, 'kn', 'Edges are $\\tfrac{n(n-1)}{2}$, not n.']] }, w: `$n(n-1) = ${2 * en} = ${n}\\cdot${n - 1}$.`, line: `$\\tfrac{n(n-1)}{2} = ${en} \\Rightarrow n(n-1) = ${2 * en} \\Rightarrow n = ${n}$`, gap: 'kn', state: 'a' },
    { use: 'kn', part: 'b', q: `Every vertex of $K_{${m}}$ has degree…`, num: { v: m - 1, miss: [[m, 'euler', `A vertex is joined to every other vertex, not to itself: ${m} − 1.`]] }, w: `Joined to the other ${m - 1}.`, line: `In $K_{${m}}$ every vertex has degree ${m - 1}`, gap: 'euler', state: 'b' },
    { use: 'euler', why: true, part: 'b', q: `So $K_{${m}}$ is…`, o: odd ? [`not Euler: degree ${m - 1} is odd`, 'Euler: it is connected', `Euler: ${m} is even`] : [`Euler: connected and degree ${m - 1} is even`, `not Euler: ${m} is odd`, 'not Euler: it has too many edges'], g: { 1: 'euler', 2: 'euler' }, w: 'Euler: connected, and every degree even. Look at the degree, not at n.', line: odd ? `Degree ${m - 1} is odd, so <b>not Euler</b>` : `Connected, every degree ${m - 1} even, so <b>Euler</b>`, gap: 'euler', state: 'b' },
    { use: 'dirac', part: 'c', q: `Dirac needs every degree at least…`, num: { v: m / 2, miss: [[m - 1, 'dirac', `Dirac compares each degree with n/2 = ${m}/2.`], [m, 'dirac', `n/2, so ${m}/2.`]] }, w: `$n/2 = ${m / 2}$.`, gap: 'dirac', state: 'b' },
    { use: 'dirac', why: true, part: 'c', q: `So $K_{${m}}$ is…`, o: [`Hamiltonian: ${m - 1} ≥ ${m / 2}`, `not Hamiltonian: ${m - 1} < ${m}`, 'not decided by Dirac'], g: { 1: 'dirac', 2: 'dirac' }, w: `Every degree ${m - 1} is at least ${m / 2}, so Dirac says Hamiltonian.`, line: `$\\deg = ${m - 1} \\ge ${m}/2$ for every vertex, so <b>Hamiltonian</b> (Dirac)`, gap: 'dirac', state: 'b' },
    { use: 'kn', part: 'd', q: `$K_${p}$ has how many edges?`, num: { v: ep, miss: [[p * (p - 1), 'kn', 'Each edge counted twice: halve it.'], [p * p, 'kn', '$\\tfrac{n(n-1)}{2}$.']] }, w: `$\\tfrac{${p}\\cdot${p - 1}}{2}$.`, line: `$K_${p}$: $v = ${p}$, $e = ${ep}$`, gap: 'kn', state: 'd' },
    { use: 'planar', why: true, part: 'd', q: 'If it were planar, e could be at most $3v - 6$ =', num: { v: 3 * p - 6, miss: [[3 * p, 'planar', 'Do not forget the − 6.'], [2 * p - 4, 'planar', '$2v - 4$ is for graphs with no triangles. $K_n$ has triangles: $3v - 6$.']] }, w: `$3(${p}) - 6 = ${3 * p - 6}$.`, line: `Planar would need $e \\le 3v - 6 = ${3 * p - 6}$, but $e = ${ep} > ${3 * p - 6}$: <b>not planar</b>`, gap: 'planar', state: 'd' },
    { use: 'kn', part: 'e', q: `$K_{${m}}$ has how many edges?`, num: { v: em, miss: [[m * (m - 1), 'kn', 'Halve it: each edge has two ends.']] }, w: `$\\tfrac{${m}\\cdot${m - 1}}{2}$.`, gap: 'kn', state: 'b' },
    { use: 'planar', part: 'e', q: '$3v - 6$ =', num: { v: 3 * m - 6, miss: [[3 * m, 'planar', 'Do not forget the − 6.']] }, w: `$3(${m}) - 6$.`, line: `$e = ${em} > 3v - 6 = ${3 * m - 6}$: <b>not planar</b>`, gap: 'planar', state: 'b' },
  ];
  return { marks: 15, fig: (st) => (st === 'a' ? knSVG(8, 'Kn') : knSVG(st === 'd' ? p : Math.min(m, 12))), steps, states: { a: '$K_n$', b: `$K_{${m}}$`, d: `$K_${p}$` },
    text: 'Consider $K_n$, the complete graph on n vertices.',
    parts: [['a', 3, `Find n for which $K_n$ has ${en} edges.`], ['b', 3, `Is $K_{${m}}$ an Euler graph?`], ['c', 3, `Is $K_{${m}}$ a Hamilton graph?`], ['d', 3, `Prove that $K_${p}$ is not planar.`], ['e', 3, `Is $K_{${m}}$ planar?`]],
    trap: 'Euler depends on the degree n − 1, not on n. Dirac and e ≤ 3v − 6 only work one way: failing Dirac proves nothing, and passing e ≤ 3v − 6 proves nothing.' };
}
function mq5(fresh) {
  let P = { x: 4, a: 2, b: 2, d1: 12, d2: 10, d3: 9 };
  if (fresh) P = retry(() => { const q = { x: R(2, 6), a: R(1, 3), b: pick([1, 2, 3]), d1: R(9, 14), d2: 0, d3: 0 }; q.d2 = q.d1 - R(1, 2); q.d3 = q.d2 - R(1, 2); const v = q.x + q.x + q.a + q.b * q.x, S = q.x * q.d1 + (q.x + q.a) * q.d2 + q.b * q.x * q.d3; return S % 2 === 0 && q.d3 >= v / 2 && q.d1 < v && S / 2 > 3 * v - 6 ? q : null; });
  const { x, a, b, d1, d2, d3 } = P, v = 2 * x + a + b * x, Sd = x * d1 + (x + a) * d2 + b * x * d3, e = Sd / 2, f = 2 - v + e;
  const coef = d1 + d2 + b * d3, cst = a * d2;
  const odd = [[x, d1], [x + a, d2], [b * x, d3]].filter(([, d]) => d % 2).reduce((s, [c]) => s + c, 0);
  const steps = [
    { use: 'hand', why: true, part: 'a', q: 'x =', num: { v: x, miss: [[(e - cst) / coef, 'hand', `The degrees add up to $2e = ${2 * e}$, not ${e}.`], [(2 * e) / coef, null, `You dropped the ${cst} from the (x + ${a}) term.`]] }, w: `$${coef}x + ${cst} = 2(${e}) = ${2 * e}$.`, line: `$\\sum\\deg = ${d1}x + ${d2}(x + ${a}) + ${d3}(${b === 1 ? '' : b}x) = ${coef}x + ${cst} = 2e = ${2 * e} \\Rightarrow x = ${x}$`, gap: 'hand', state: 'a' },
    { part: 'a', q: 'Number of vertices:', num: { v, miss: [[v - a, null, `Count the (x + ${a}) group in full.`], [(2 + b) * x - a, null, 'Check the three groups again.']] }, w: `$x + (x + ${a}) + ${b === 1 ? '' : b}x$.`, line: `$v = ${x} + ${x + a} + ${b * x} = ${v}$`, state: 'a' },
    { use: 'euler', part: 'b', q: 'How many vertices have odd degree?', num: { v: odd, miss: [[0, 'euler', 'Look at each degree: is it odd?']] }, w: 'Count every group whose degree is odd.', gap: 'euler', state: 'a' },
    { use: 'euler', part: 'b', q: 'So G is…', o: odd ? [`not Euler: ${odd} vertices have odd degree`, 'Euler: it is connected', `Euler: ${e} edges is even`] : ['Euler: connected and every degree even', 'not Euler: some degrees are big', 'not Euler: too many edges'], g: { 1: 'euler', 2: 'euler' }, w: 'Euler needs every degree even.', line: odd ? `${odd} vertices of odd degree, so <b>not Euler</b>` : 'Connected, all degrees even, so <b>Euler</b>', gap: 'euler', state: 'a' },
    { use: 'dirac', part: 'c', q: 'Dirac needs every degree at least…', num: { v: v / 2, miss: [[v, 'dirac', 'n/2, half the vertices.'], [d3, 'dirac', `That is the smallest degree. Dirac compares it with $v/2$.`]] }, w: `$v/2 = ${v / 2}$.`, gap: 'dirac', state: 'a' },
    { use: 'dirac', why: true, part: 'c', q: 'So G is…', o: [`Hamiltonian: the smallest degree ${d3} ≥ ${v / 2}`, `not Hamiltonian: ${d3} < ${d1}`, 'not decided by Dirac'], g: { 1: 'dirac', 2: 'dirac' }, w: `Even the smallest degree, ${d3}, is at least ${v / 2}.`, line: `$\\min\\deg = ${d3} \\ge v/2 = ${v / 2}$, so <b>Hamiltonian</b> (Dirac)`, gap: 'dirac', state: 'a' },
    { use: 'vef', why: true, part: 'd', q: 'If G were planar, f =', num: { v: f, miss: [[e - v - 2, 'faces', `$v - e + f = 2$ gives $f = 2 - v + e$: plus 2.`], [v - e + 2, 'faces', 'Signs: $f = 2 - v + e$.']] }, w: `$f = 2 - ${v} + ${e}$.`, line: `$v - e + f = 2 \\Rightarrow f = 2 - ${v} + ${e} = ${f}$`, gap: 'faces', state: 'a' },
    { use: 'planar', part: 'd', q: 'But planar needs $e \\le 3v - 6$ =', num: { v: 3 * v - 6, miss: [[3 * v, 'planar', 'Do not forget the − 6.']] }, w: `$3(${v}) - 6$.`, line: `$e = ${e} > 3v - 6 = ${3 * v - 6}$: <b>not planar</b>`, gap: 'planar', state: 'a' },
  ];
  return { marks: 14, steps, fig: () => `<div class="degs">${[[x, d1], [x + a, d2], [b * x, d3]].map(([c, d], i) => `<div><b>${['x', `x + ${a}`, `${b === 1 ? '' : b}x`][i]}</b><span>vertices of degree ${d}</span></div>`).join('')}<div><b>${e}</b><span>edges</span></div></div>`,
    states: {}, text: `G is connected, with x vertices of degree ${d1}, (x + ${a}) vertices of degree ${d2} and ${b === 1 ? '' : b}x vertices of degree ${d3}. G has ${e} edges.`,
    parts: [['a', 4, 'Find x and the number of vertices.'], ['b', 3, 'Is G an Euler graph?'], ['c', 3, 'Is G Hamiltonian?'], ['d', 4, 'If G were planar, how many faces? Then prove G is not planar.']],
    trap: 'The degrees add up to 2e, not e. Dirac needs the smallest degree to reach v/2.' };
}

/* ---------- Euclid (Q3): run it on the table ---------- */
function euclidRows(a, b) { const rows = []; while (b) { rows.push([a, Math.floor(a / b), b, a % b]); [a, b] = [b, a % b]; } return rows; }
function bezout(rows) { // g = x*rows[j][0] + y*rows[j][2], moved up from the bottom
  const m = rows.length - 2; let x = 1, y = -rows[m][1]; const chain = [`$${rows[m][3]} = ${rows[m][0]} - ${rows[m][1]}(${rows[m][2]})$`];
  for (let j = m - 1; j >= 0; j--) { [x, y] = [y, x - y * rows[j][1]]; chain.push(`$= ${x}(${rows[j][0]}) ${y < 0 ? '-' : '+'} ${Math.abs(y)}(${rows[j][2]})$`); }
  return { s: x, t: y, chain };
}
function mq3(fresh) {
  let [a, b] = [3960, 1092];
  if (fresh) [a, b] = retry(() => { const g = pick([6, 8, 9, 12, 14, 15, 18, 21, 24]), p = R(60, 400), q = R(20, p - 1); if (gcd(p, q) !== 1) return null; const r = euclidRows(g * p, g * q); return r.length >= 4 && r.length <= 6 ? [g * p, g * q] : null; });
  const rows = euclidRows(a, b), g = rows[rows.length - 1][2], { s, t, chain } = bezout(rows);
  const steps = rows.map(([x, q, y, r], j) => ({ use: 'div', why: j === 0, part: 'a', q: `$${x} = q\\cdot${y} + r$. r =`, num: { v: r, miss: [[q, 'euc-r', `${q} is the quotient (how many times ${y} fits). r is what is left: ${x} − ${q}·${y}.`], ...(q > 1 ? [[x - y, 'euc-r', `${y} fits ${q} times, not once.`]] : [])] }, w: `$${x} - ${q}(${y}) = ${r}$.`, line: `$${x} = ${q}(${y}) + ${r}$`, gap: 'euc-r', state: 'r' + j, after: 'r' + (j + 1) }));
  steps.push({ use: 'gcd', why: true, part: 'a', q: `gcd(${a}, ${b}) =`, num: { v: g, miss: [[0, 'euc-gcd', 'Stop at remainder 0; the gcd is the remainder just before it.'], [rows[rows.length - 1][0], 'euc-gcd', 'That is the last thing divided. The gcd is the last non-zero remainder.']] }, w: 'The last non-zero remainder.', line: `<b>gcd = ${g}</b>`, gap: 'euc-gcd', state: 'r' + rows.length });
  steps.push({ use: 'back', why: true, part: 'b', q: `Back-substitute from the bottom up. ${g} = ${a}s + ${b}t. s =`, num: { v: s, miss: [[-s, 'euc-back', 'Sign: a minus goes in front of every product you substitute.'], [t, 'euc-back', `That is the multiplier of ${b}.`]] }, w: 'Work from the second-last division upwards, replacing each remainder.', line: chain.join(' '), gap: 'euc-back', state: 'b' });
  steps.push({ part: 'b', q: 't =', num: { v: t, miss: [[-t, 'euc-back', 'Sign slip.'], [s, 'euc-back', `That is s.`]] }, w: `Check: ${a}(${s}) + ${b}(${t}) = ${a * s + b * t}.`, line: `<b>s = ${s}, t = ${t}</b>: ${a}(${s}) + ${b}(${t}) = ${g}`, gap: 'euc-back', state: 'b' });
  const fig = (st) => { const k = st === 'b' ? rows.length : +String(st).slice(1); return `<table class="eu"><tbody>${rows.slice(0, k + 1).map(([x, q, y, r], j) => `<tr class="${j < k ? 'dn' : 'cur'}"><td>${x}</td><td>=</td><td>${j < k ? q : '?'}</td><td>×</td><td>${y}</td><td>+</td><td>${j < k ? r : '?'}</td></tr>`).join('')}</tbody></table>`; };
  return { marks: 16, fig, steps, states: {}, text: `Find gcd(${a}, ${b}) by Euclid’s algorithm, then integers s and t with gcd = ${a}s + ${b}t.`,
    parts: [['a', 8, `Use Euclid’s algorithm to find gcd(${a}, ${b}).`], ['b', 8, `Hence find integers s and t such that gcd(${a}, ${b}) = ${a}s + ${b}t.`]],
    trap: 'The gcd is the last non-zero remainder. Going back up, each substitution brings a minus sign with it.' };
}

/* ---------- Induction (Q2): proof blocks ---------- */
const FAMS = [
  { L: 'i(2i-1)', R: (n) => `\\tfrac16 ${n}(${n}+1)(4${n}-1)`, Rk1: '\\tfrac16 (k+1)(k+2)(4k+3)', T1: '(k+1)(2k+1)', a1: '\\tfrac16 (k+1)\\,[k(4k-1) + 6(2k+1)] = \\tfrac16 (k+1)(4k^2+11k+6)', base: [1, '1(2\\cdot1-1) = 1', '\\tfrac16(1)(2)(3) = 1'], b0: 0 },
  { L: 'i^2', R: (n) => `\\tfrac16 ${n}(${n}+1)(2${n}+1)`, Rk1: '\\tfrac16 (k+1)(k+2)(2k+3)', T1: '(k+1)^2', a1: '\\tfrac16 (k+1)\\,[k(2k+1) + 6(k+1)] = \\tfrac16 (k+1)(2k^2+7k+6)', base: [1, '1^2 = 1', '\\tfrac16(1)(2)(3) = 1'], b0: 0 },
  { L: '(2i-1)', R: (n) => `${n}^2`, Rk1: '(k+1)^2', T1: '(2k+1)', a1: 'k^2 + 2k + 1', base: [1, '2\\cdot1-1 = 1', '1^2 = 1'], b0: -1 },
  { L: 'i(i+1)', R: (n) => `\\tfrac13 ${n}(${n}+1)(${n}+2)`, Rk1: '\\tfrac13 (k+1)(k+2)(k+3)', T1: '(k+1)(k+2)', a1: '\\tfrac13 (k+1)(k+2)\\,[k + 3]', base: [2, '1\\cdot2 = 2', '\\tfrac13(1)(2)(3) = 2'], b0: 0 },
  { L: 'i^3', R: (n) => `\\tfrac14 ${n}^2(${n}+1)^2`, Rk1: '\\tfrac14 (k+1)^2(k+2)^2', T1: '(k+1)^3', a1: '\\tfrac14 (k+1)^2\\,[k^2 + 4(k+1)]', base: [1, '1^3 = 1', '\\tfrac14(1)(4) = 1'], b0: 0 },
];
const sumTeX = (F, top) => `\\sum_{i=1}^{${top}} ${F.L}`;
function mq2(fresh) {
  const F = fresh ? pick(FAMS.slice(1)) : FAMS[0];
  const lines = [
    `<b>Base case.</b> $n = 1$: left side $${F.base[1]}$, right side $${F.base[2]}$. ✓`,
    `<b>Hypothesis.</b> Assume $${sumTeX(F, 'k')} = ${F.R('k')}$ for some $k \\ge 1$.`,
    `<b>Goal.</b> Show $${sumTeX(F, 'k+1')} = ${F.Rk1}$.`,
    `$${sumTeX(F, 'k+1')} = ${F.R('k')} + ${F.T1}$, by the hypothesis`,
    `$= ${F.a1}$`,
    `$= ${F.Rk1}$, which is the goal.`,
    `So it holds for all $n \\ge 1$ by induction.`,
  ];
  const extra = [[`<b>Assume</b> $${sumTeX(F, 'k+1')} = ${F.Rk1}$.`, 'ind-assume', 'That assumes the very thing you have to prove. Assume it for k, then prove it for k + 1.']];
  const why = (j, pos) => (j === 3 && pos < 3 ? ['ind-assume', 'This line uses the hypothesis, so the hypothesis (and the goal) come before it.'] : j === 6 ? [null, 'The conclusion comes last, once the step is done.'] : j === 0 ? ['ind-base', 'The base case comes first.'] : [null, `Line ${pos + 1} is out of place. What must come before it?`]);
  const steps = [
    { use: 'ind', part: 'a', q: 'Base case: the left side at $n = 1$ is…', num: { v: F.base[0], miss: [[F.b0, 'ind-base', 'That is n = 0. The claim starts at n = 1.']] }, w: `$${F.base[1]}$, and the right side gives the same.`, gap: 'ind-base', state: 's' },
    { use: 'ih', why: true, part: 'a', q: 'Put the proof in order. One line does not belong.', order: { lines, extra, why }, w: 'Base case, hypothesis for k, goal for k + 1, then the step that uses the hypothesis.', line: lines.join('<br>'), gap: 'ind-assume', state: 's' },
  ];
  return { marks: 15, steps, states: {}, fig: () => `<div class="fx">$$${sumTeX(F, 'n')} = ${F.R('n')}$$</div>`,
    text: `Prove by induction that $${sumTeX(F, 'n')} = ${F.R('n')}$ for all natural numbers $n \\ge 1$.`, parts: [['a', 15, 'Prove it by induction.']],
    trap: 'Never assume the statement for k + 1. Assume it for k, write down the goal for k + 1, and use the hypothesis to get there.' };
}

/* ---------- Truth table (Q1): fill it cell by cell ---------- */
const OPS = { and: ['\\land', (a, b) => a && b], or: ['\\lor', (a, b) => a || b], imp: ['\\Rightarrow', (a, b) => !a || b] };
function mq1(fresh) {
  let [x, y, z, o1, o2, o3, o4] = ['P', 'Q', 'R', 'and', 'imp', 'or', 'and'];
  if (fresh) { [x, y, z] = shuffle(['P', 'Q', 'R']); o1 = pick(['and', 'or']); o3 = pick(['or', 'and']); o4 = pick(['and', 'or']); o2 = 'imp'; }
  const rows = []; for (const P of [true, false]) for (const Q of [true, false]) for (const Rr of [true, false]) rows.push({ P, Q, R: Rr });
  const cols = [
    { tex: `\\neg ${x}`, f: (r) => !r[x], op: 'not' },
    { tex: `${y} ${OPS[o1][0]} ${z}`, f: (r) => OPS[o1][1](r[y], r[z]), op: o1 },
    { tex: `(\\neg ${x}) \\Rightarrow (${y} ${OPS[o1][0]} ${z})`, f: (r, c) => OPS.imp[1](c[0], c[1]), op: 'imp', pr: 0 },
    { tex: `${x} ${OPS[o4][0]} ${z}`, f: (r) => OPS[o4][1](r[x], r[z]), op: o4 },
    { tex: `${y} ${OPS[o3][0]} (${x} ${OPS[o4][0]} ${z})`, f: (r, c) => OPS[o3][1](r[y], c[3]), op: o3 },
    { tex: 'A', f: (r, c) => OPS[o2][1](c[2], c[4]), op: o2, pr: 2 },
  ];
  const vals = rows.map((r) => { const c = []; cols.forEach((C) => c.push(C.f(r, c))); return c; });
  const head = ['$P$', '$Q$', '$R$'];
  const whyOf = (k) => (bad, val) => {
    const C = cols[k];
    if (C.op === 'imp') { const premF = bad.every((r) => !vals[r][C.pr]); if (premF) return ['tt-imp', 'Where the left side is F, an implication is T, whatever the right side.']; return ['tt-imp', '$p \\Rightarrow q$ is F only when p is T and q is F.']; }
    if (C.op === 'and' || C.op === 'or') return ['tt-conn', C.op === 'and' ? '∧ is T only when both sides are T.' : '∨ is T when at least one side is T.'];
    return ['tt-conn', '¬ flips each value.'];
  };
  const steps = cols.map((C, k) => ({ use: k === 0 ? 'tt' : C.op === 'imp' ? 'imp' : 'tt', why: k === 2, part: 'a', q: `Fill the column $${C.tex}$.`, grid: { head: head.concat(cols.slice(0, k).map((c) => `$${c.tex}$`)), rows: rows.map((r, i) => [T$(r.P), T$(r.Q), T$(r.R), ...vals[i].slice(0, k).map(T$)]), col: `$${C.tex}$`, ans: vals.map((v) => T$(v[k])), why: whyOf(k) }, w: C.op === 'imp' ? 'An implication is F only in the T ⇒ F rows.' : C.op === 'not' ? '¬ flips each value.' : C.op === 'and' ? '∧: both T.' : '∨: at least one T.', line: `$${C.tex}$: ${vals.map((v) => T$(v[k])).join(' ')}`, gap: C.op === 'imp' ? 'tt-imp' : 'tt-conn', state: 's' }));
  const A = vals.map((v) => v[5]), kind = A.every(Boolean) ? 'a tautology' : A.every((v) => !v) ? 'a contradiction' : 'neither';
  steps.push({ part: 'a', q: 'So A is…', o: [kind, ...['a tautology', 'a contradiction', 'neither'].filter((t) => t !== kind)], w: 'Tautology: T in every row. Contradiction: F in every row.', line: `A is <b>${kind}</b>`, state: 's' });
  const form = `[(\\neg ${x}) \\Rightarrow (${y} ${OPS[o1][0]} ${z})] ${OPS[o2][0]} [${y} ${OPS[o3][0]} (${x} ${OPS[o4][0]} ${z})]`;
  return { marks: 12, steps, states: {}, fig: () => `<div class="fx">$$A = ${form}$$</div>`, text: `Complete the truth table for $A = ${form}$.`, parts: [['a', 12, 'Complete the truth table.']],
    trap: 'An implication with a false left side is true. Most lost marks on this question are in those rows.' };
}

/* ---------- the method sheet (Say why, First moves) ---------- */
const LAB = { key: 'm101x', title: 'Practice paper', plates: [] };
LAB.sheet = [
  ['tt', 'Truth table: one column per piece, inside out'],
  ['imp', '$p \\Rightarrow q$ is F only when p is T and q is F'],
  ['ind', 'Induction: check the base case $n = 1$'],
  ['ih', 'Assume it for k, prove it for k + 1'],
  ['div', 'Divide: $a = qb + r$, $0 \\le r \\lt b$'],
  ['gcd', 'gcd = last non-zero remainder'],
  ['back', 'Work back from the bottom (Euclid) or from T (Dijkstra)'],
  ['kn', '$K_n$: $\\tfrac{n(n-1)}{2}$ edges, every degree $n - 1$'],
  ['hand', '$\\sum \\deg v = 2e$'],
  ['euler', 'Euler graph: connected, every degree even'],
  ['dirac', 'Dirac: every $\\deg v \\ge n/2$ gives Hamiltonian'],
  ['vef', 'Planar: $v - e + f = 2$'],
  ['planar', 'Planar gives $e \\le 3v - 6$'],
  ['dij', 'Dijkstra: box the smallest working value'],
  ['kru', 'Kruskal: shortest line first, reject cycles'],
  ['cutr', 'A tree line can grow up to the cheapest line across its gap'],
];
LAB.exams = [
  { id: 'q1', src: 'Q1', title: 'Truth table', make: mq1 },
  { id: 'q2', src: 'Q2', title: 'Induction', make: mq2 },
  { id: 'q3', src: 'Q3', title: 'Euclid, then s and t', make: mq3 },
  { id: 'q4', src: 'Q4', title: 'Complete graphs Kn', make: mq4 },
  { id: 'q5', src: 'Q5', title: 'Degrees, Euler, Hamilton, planar', make: mq5 },
  { id: 'q6', src: 'Q6', title: 'Dijkstra: the quickest route', make: mq6 },
  { id: 'q7', src: 'Q7', title: 'Kruskal: the power lines', make: mq7 },
];

/* ---------- gaps: what a wrong move shows, and a fix loop for each ---------- */
const HEX = { P: [60, 60], Q: [180, 44], R: [300, 60], U: [60, 170], V: [180, 186], W: [300, 170] };
const HOFF = { P: [-14, 4], Q: [-14, 4], R: [14, 4], U: [-14, 4], V: [-14, 4], W: [14, 4] };
const HBOX = { P: [60, 34], Q: [180, 18], R: [300, 34], U: [60, 198], V: [180, 212], W: [300, 198] };
const zoneV = (vs, P = HEX) => vs.map((v) => [v, P[v][0], P[v][1], 0, 0, 16]);
const grid4 = (tex, f) => { const rows = [[true, true], [true, false], [false, true], [false, false]]; return { head: ['$p$', '$q$'], rows: rows.map(([p, q]) => [T$(p), T$(q)]), col: `$${tex}$`, ans: rows.map(([p, q]) => T$(f(p, q))) }; };
LAB.gaps = {
  'tt-imp': { name: 'A false premise makes ⇒ true', fig: () => `<div class="fx">$$\\begin{array}{cc|c} p & q & p \\Rightarrow q \\\\ \\hline T & T & T \\\\ T & F & F \\\\ F & T & T \\\\ F & F & T \\end{array}$$</div>`,
    why: '$p \\Rightarrow q$ is a promise: "if p, then q". It is broken only when p happens and q does not (T ⇒ F). When p is false, the promise was never tested, so it stands: T.',
    alt: 'Read $p \\Rightarrow q$ as $\\neg p \\lor q$. If p is F, then ¬p is T, and the whole "or" is T.',
    drill: () => pick([
      () => ({ q: 'Fill the column.', grid: grid4('p \\Rightarrow q', (p, q) => !p || q), w: 'F only in the T, F row.' }),
      () => ({ q: 'Fill the column.', grid: grid4('\\neg p \\Rightarrow q', (p, q) => p || q), w: 'The left side is ¬p: it is F when p is T, and then the implication is T.' }),
      () => ({ q: 'Fill the column.', grid: grid4('q \\Rightarrow p', (p, q) => !q || p), w: 'F only when q is T and p is F.' }),
    ])() },
  'tt-conn': { name: '∧ needs both, ∨ needs one',
    why: '∧ ("and") is T only when both sides are T. ∨ ("or") is T when at least one side is T, both included. ¬ flips the value.',
    alt: 'Think of ∧ as multiplication of 1s and 0s (one 0 makes 0), and ∨ as "is there at least one 1".',
    drill: () => pick([
      () => ({ q: 'Fill the column.', grid: grid4('p \\land q', (p, q) => p && q), w: 'Only the T, T row.' }),
      () => ({ q: 'Fill the column.', grid: grid4('p \\lor q', (p, q) => p || q), w: 'Every row except F, F.' }),
      () => ({ q: 'Fill the column.', grid: grid4('\\neg p \\land q', (p, q) => !p && q), w: 'p F and q T: only one row.' }),
      () => ({ q: 'Fill the column.', grid: grid4('p \\lor \\neg q', (p, q) => p || !q), w: 'F only when p is F and q is T.' }),
    ])() },
  'ind-assume': { name: 'Assuming what you have to prove',
    why: 'The hypothesis is the statement for k. The statement for k + 1 is the goal: you write it down to know where you are going, and you reach it using the hypothesis. Assuming it would be circular.',
    alt: 'Picture dominoes: you may assume domino k falls; you must show that it knocks over domino k + 1. You may not assume k + 1 falls.',
    drill: () => { const F = pick(FAMS); const lines = [`Base case: $n = 1$ checks. ✓`, `Assume $${sumTeX(F, 'k')} = ${F.R('k')}$.`, `Assume $${sumTeX(F, 'k+1')} = ${F.Rk1}$.`, `Then $${sumTeX(F, 'k+1')} = ${F.R('k')} + ${F.T1} = ${F.Rk1}$.`, 'True for all $n \\ge 1$.'];
      return { q: 'One line of this proof breaks the method. Tap it.', slip: { lines, bad: 2, note: 'It assumes the statement for k + 1, the thing to be proved.' }, w: 'Only the k case is assumed.' }; } },
  'ind-base': { name: 'Base case at the right n',
    why: 'The base case is the first n the claim is about. "For all natural numbers n ≥ 1" starts at 1: put n = 1 in both sides and check they agree.',
    alt: 'The sum $\\sum_{i=1}^{1}$ has exactly one term: the i = 1 term.',
    drill: () => { const F = pick(FAMS); return { q: `For $${sumTeX(F, 'n')}$, the left side at $n = 1$ is…`, num: { v: F.base[0], miss: [[F.b0, 'ind-base', 'That is n = 0.']] }, w: `$${F.base[1]}$.` }; } },
  'euc-r': { name: 'Quotient and remainder',
    why: 'In $a = qb + r$, q is how many whole times b fits into a, and r is what is left over, with $0 \\le r \\lt b$. The next row divides b by r.',
    alt: 'With a calculator: $a \\div b$, keep the whole part (q), then $r = a - qb$.',
    drill: () => { const b = R(40, 900), q = R(1, 7), r = R(1, b - 1), a = q * b + r; return { q: `$${a} = q\\cdot${b} + r$. r =`, num: { v: r, miss: [[q, 'euc-r', 'That is q.'], [a - b, 'euc-r', `${b} fits ${q} times.`]] }, w: `$q = ${q}$, $r = ${a} - ${q}(${b}) = ${r}$.` }; } },
  'euc-gcd': { name: 'The gcd is the last non-zero remainder',
    why: 'Keep dividing until a remainder is 0. The remainder in the row before that, the last non-zero one, is the gcd.',
    alt: 'In the last row, $x = q\\cdot g + 0$: g divides x exactly, and that g is the answer.',
    drill: () => { const g = pick([4, 6, 7, 9, 12, 15]), rows = euclidRows(g * R(30, 90), g * R(7, 29)); if (gcd(rows[0][0], rows[0][2]) !== g || rows.length < 3) return { q: 'gcd(12, 8) =', num: { v: 4, miss: [[0, 'euc-gcd', 'The last non-zero remainder.']] }, w: '12 = 1·8 + 4, 8 = 2·4 + 0.' }; return { q: `${rows.map(([x, q, y, r]) => `$${x} = ${q}(${y}) + ${r}$`).join(', ')}. gcd =`, num: { v: g, miss: [[0, 'euc-gcd', 'Not 0: the one before it.'], [rows[rows.length - 1][0], 'euc-gcd', 'That is the last number divided.']] }, w: `The last non-zero remainder is ${g}.` }; } },
  'euc-back': { name: 'Back-substitution signs',
    why: 'Each row gives $r = a - qb$. Start from the row that gives the gcd, then replace the smaller remainder by its own row, one at a time, collecting terms. Every substitution brings a minus.',
    alt: 'Check at the end: put s and t in, $as + bt$ must equal the gcd. If it gives minus the gcd, flip both signs.',
    drill: () => { const rows = euclidRows(...pick([[252, 198], [161, 28], [1071, 462], [390, 72], [550, 154]])); const { s, t } = bezout(rows); return { q: `gcd(${rows[0][0]}, ${rows[0][2]}) = ${rows[0][0]}s + ${rows[0][2]}t. s =`, num: { v: s, miss: [[-s, 'euc-back', 'Sign slip.'], [t, 'euc-back', 'That is t.']] }, w: `s = ${s}, t = ${t}.` }; } },
  kn: { name: 'Edges of Kn: n(n − 1)/2', fig: () => knSVG(5),
    why: 'Each of the n vertices is joined to the other n − 1. That counts every edge twice, once from each end, so $e = \\tfrac{n(n-1)}{2}$.',
    alt: 'K5 has 5 × 4 = 20 edge-ends, so 10 edges. To go back from e to n: $n(n-1) = 2e$, two consecutive numbers.',
    drill: () => pick([
      () => { const n = R(5, 25); return { q: `$K_{${n}}$ has how many edges?`, num: { v: (n * (n - 1)) / 2, miss: [[n * (n - 1), 'kn', 'Halve it.'], [n * n, 'kn', '$n(n-1)/2$.']] }, w: `$${n}\\cdot${n - 1}/2$.` }; },
      () => { const n = R(8, 30); return { q: `$K_n$ has ${(n * (n - 1)) / 2} edges. n =`, num: { v: n, miss: [[n - 1, 'kn', 'n is the bigger of the two factors.']] }, w: `$n(n-1) = ${n * (n - 1)} = ${n}\\cdot${n - 1}$.` }; },
    ])() },
  euler: { name: 'Euler: every degree even',
    why: 'A connected graph has an Euler circuit exactly when every vertex has even degree. In $K_n$ every degree is $n - 1$: so $K_n$ is Euler when n is odd.',
    alt: 'Each time the circuit passes through a vertex it uses two edges, one in and one out. So every vertex needs its edges in pairs.',
    drill: () => pick([
      () => { const n = R(5, 16); return { q: `Degree of each vertex in $K_{${n}}$:`, num: { v: n - 1, miss: [[n, 'euler', 'Not joined to itself.']] }, w: `${n} − 1.` }; },
      () => { const n = R(5, 16); return { q: `Is $K_{${n}}$ Euler?`, o: (n - 1) % 2 ? ['No: degree ' + (n - 1) + ' is odd', 'Yes: it is complete'] : ['Yes: degree ' + (n - 1) + ' is even', 'No: ' + n + ' is even'], w: 'Look at the degree n − 1.' }; },
    ])() },
  dirac: { name: 'Dirac works one way only',
    why: 'Dirac: if every vertex has degree at least $n/2$ (n ≥ 3), the graph is Hamiltonian. If some degree is smaller, Dirac says nothing: the graph may or may not be Hamiltonian.',
    alt: 'A plain cycle on 10 vertices has every degree 2, far below 5, and it is Hamiltonian. Failing Dirac proves nothing.',
    drill: () => pick([
      () => { const n = 2 * R(4, 10); return { q: `${n} vertices. Dirac needs every degree at least…`, num: { v: n / 2, miss: [[n, 'dirac', 'Half of n.'], [n - 1, 'dirac', 'Half of n.']] }, w: `$${n}/2$.` }; },
      () => { const n = R(8, 14), d = R(2, Math.floor(n / 2) - 1); return { q: `${n} vertices, smallest degree ${d}. By Dirac the graph is…`, o: ['not decided by Dirac', 'not Hamiltonian', 'Hamiltonian'], w: `${d} < ${n}/2, so Dirac does not apply. It could still be Hamiltonian (a cycle is).` }; },
    ])() },
  planar: { name: 'e ≤ 3v − 6 works one way only',
    why: 'Every simple planar graph (v ≥ 3) has $e \\le 3v - 6$. So $e > 3v - 6$ proves "not planar". But $e \\le 3v - 6$ does not prove planar.',
    alt: '$K_{3,3}$ has 9 edges and $3(6) - 6 = 12$: it passes the test, yet it is not planar.',
    drill: () => pick([
      () => { const v = R(5, 20); return { q: `v = ${v}. $3v - 6$ =`, num: { v: 3 * v - 6, miss: [[3 * v, 'planar', 'Minus 6.']] }, w: `$3(${v}) - 6$.` }; },
      () => { const v = R(6, 12), e = R(v, 3 * v - 6); return { q: `v = ${v}, e = ${e}, so $e \\le 3v - 6 = ${3 * v - 6}$. The graph is…`, o: ['not decided by this test', 'planar', 'not planar'], w: 'Passing the inequality proves nothing. Only failing it proves "not planar".' }; },
    ])() },
  hand: { name: 'The degrees add up to 2e',
    why: 'Every edge has two ends, so it adds 1 to the degree of two vertices. Adding all degrees counts each edge twice: $\\sum \\deg v = 2e$.',
    alt: 'Count handshakes: each handshake has two hands in it.',
    drill: () => pick([
      () => { const e = R(10, 60); return { q: `A graph has ${e} edges. Sum of all degrees:`, num: { v: 2 * e, miss: [[e, 'hand', 'Each edge has two ends.']] }, w: `$2(${e})$.` }; },
      () => { const n = R(4, 10), d = 2 * R(2, 5); return { q: `${n} vertices, each of degree ${d}. Edges:`, num: { v: (n * d) / 2, miss: [[n * d, 'hand', 'That is the degree sum, 2e.']] }, w: `$${n}(${d})/2$.` }; },
    ])() },
  faces: { name: 'Euler’s formula: v − e + f = 2',
    why: 'For a connected planar drawing, $v - e + f = 2$, counting the outside region as a face. So $f = 2 - v + e$.',
    alt: 'A triangle: 3 vertices, 3 edges, 2 faces (inside and outside). 3 − 3 + 2 = 2.',
    drill: () => { const v = R(5, 20), e = R(v, 3 * v - 6); return { q: `Connected planar, v = ${v}, e = ${e}. f =`, num: { v: 2 - v + e, miss: [[e - v - 2, 'faces', 'Plus 2.'], [v - e + 2, 'faces', 'Signs.']] }, w: `$2 - ${v} + ${e}$.` }; } },
  greedy: { name: 'Box the smallest value on the whole graph',
    why: 'Dijkstra boxes the vertex with the smallest working value anywhere on the graph, not the nearest neighbour of the vertex just boxed. A vertex reached earlier, from further back, can be the smaller one.',
    alt: 'Scan every unboxed working value on the page, top to bottom, and circle the smallest. Only then look at roads.',
    drill: () => retry(() => { const a = R(3, 7), r1 = R(2, 5), u = a + r1 - R(1, 2), v = r1 + R(1, 4), w = r1 + R(2, 6);
      const E = [['P', 'Q', a], ['Q', 'R', r1], ['P', 'U', u], ['Q', 'V', v], ['Q', 'W', w]];
      const lab = { P: 0, Q: a, R: a + r1, U: u, V: a + v, W: a + w };
      let extra = ''; for (const v2 of Object.keys(HEX)) extra += dbox(HBOX[v2][0], HBOX[v2][1], v2 === 'P' ? 1 : 2, lab[v2], v2 === 'P' || v2 === 'Q');
      const cand = ['R', 'U', 'V', 'W'].sort((x, y) => lab[x] - lab[y]), best = cand[0]; if (lab[cand[1]] === lab[best] || best !== 'U') return null;
      return { fig: gfig(HEX, E, { off: HOFF, extra, H: 225 }), q: 'P and Q are boxed. Tap the vertex to box next.', tap: { zones: zoneV(['R', 'U', 'V', 'W']), right: best, miss: Object.fromEntries(['R', 'U', 'V', 'W'].filter((x) => x !== best).map((x) => [x, ['greedy', x === 'R' ? `R is nearest to Q, but U's ${lab.U} is smaller than R's ${lab.R}.` : `${best} has ${lab[best]}, smaller than ${x}'s ${lab[x]}.`]])) }, w: `${best} has the smallest working value, ${lab[best]}.` }; }) },
  update: { name: 'Lower a value when a shorter road appears',
    why: 'When you box a vertex, look along each of its roads: if its value plus the road beats a neighbour’s working value, cross that out and write the smaller one.',
    alt: 'A working value is only the best so far. Every new box can improve it, never worsen it.',
    drill: () => { const b = R(4, 15), w = R(2, 8), d = b + w + R(1, 9); return { q: `D has working value ${d}. B is boxed with ${b} and has a road of ${w} to D. D’s working value is now…`, num: { v: b + w, miss: [[d, 'update', `${b} + ${w} = ${b + w} is smaller: cross out ${d}.`], [b, 'update', 'Add the road.']] }, w: `$\\min(${d},\\ ${b} + ${w}) = ${b + w}$.` }; } },
  back: { name: 'Tracing the route back',
    why: 'From T, find the neighbour whose boxed value plus the road equals T’s value exactly. Step to it and repeat until you reach S.',
    alt: 'Each boxed value is "where I came from" plus "the road I took". Undo one road at a time.',
    drill: () => { const t = R(20, 40), a = R(3, 9), b = R(3, 9), c = R(3, 9); const ok = pick(['Q', 'R', 'U']); const L = { Q: ok === 'Q' ? t - a : t - a + R(1, 4), R: ok === 'R' ? t - b : t - b + R(1, 4), U: ok === 'U' ? t - c : t - c + R(1, 4) };
      const E = [['Q', 'W', a], ['R', 'W', b], ['U', 'W', c]];
      let extra = dbox(HBOX.W[0], HBOX.W[1], 9, t, true); for (const v of ['Q', 'R', 'U']) extra += dbox(HBOX[v][0], HBOX[v][1], 0, L[v], true);
      return { fig: gfig({ Q: HEX.Q, R: HEX.R, U: HEX.U, W: HEX.W }, E, { off: HOFF, extra, H: 225 }), q: `W is boxed with ${t}. Tap where its value came from.`, tap: { zones: zoneV(['Q', 'R', 'U']), right: ok, miss: Object.fromEntries(['Q', 'R', 'U'].filter((v) => v !== ok).map((v) => [v, ['back', `${L[v]} + ${wOf(E, v, 'W')} = ${L[v] + wOf(E, v, 'W')}, not ${t}.`]])) }, w: `${L[ok]} + ${wOf(E, ok, 'W')} = ${t}.` }; } },
  cycle: { name: 'A line that closes a cycle is rejected',
    why: 'Kruskal takes lines from shortest up, and rejects any line whose two ends are already joined through lines taken so far: it would close a cycle, and a tree has none.',
    alt: 'Colour each connected piece of your tree. A line inside one colour is rejected; a line between two colours goes in and merges them.',
    drill: () => { const tree = [['P', 'Q'], ['Q', 'V'], ['R', 'W']], cands = shuffle([['P', 'V', 'in'], ['Q', 'R', 'out'], ['U', 'V', 'out']]);
      const E = [...tree.map(([u, v]) => [u, v, '']), ...cands.map(([u, v]) => [u, v, ''])], bad = cands.find((c) => c[2] === 'in');
      const zs = cands.map(([u, v]) => [ek(u, v), (HEX[u][0] + HEX[v][0]) / 2, (HEX[u][1] + HEX[v][1]) / 2, 0, 0, 14]);
      return { fig: gfig(HEX, E, { off: HOFF, H: 225, bold: new Set(tree.map(([u, v]) => ek(u, v))) }), q: 'Blue lines are in the tree. Which grey line would close a cycle?', tap: { zones: zs, right: ek(bad[0], bad[1]), miss: Object.fromEntries(cands.filter((c) => c !== bad).map(([u, v]) => [ek(u, v), ['cycle', `${u} and ${v} are in different pieces: it joins them.`]])) }, w: `${bad[0]} and ${bad[1]} are already joined through the tree.` }; } },
  cut: { name: 'How far a tree line can grow',
    why: 'Take the tree line out: the tree splits into two pieces. The tree only changes if some other line across that gap becomes cheaper. So the line can grow up to the cheapest line that crosses the gap.',
    alt: 'Ignore lines that stay inside one piece: they can never replace it.',
    drill: () => { const a = R(2, 5), p = a + R(1, 3), q = p + R(1, 3), r = R(1, a); return { q: `A tree line of length ${a} is taken out. Lines across the gap: ${q} and ${p}. A line inside one piece: ${r}. The tree line can grow up to…`, num: { v: p, miss: [[q, 'cut', `${p} also crosses and is cheaper.`], [r, 'cut', 'That one does not cross the gap.']] }, w: `The cheapest crossing line, ${p}.` }; } },
  label: { name: 'Only vertices with a value can be boxed',
    why: 'A vertex gets a working value only when a boxed vertex has a road to it. Until then it cannot be boxed.',
    alt: 'Write a value next to a vertex only after you box one of its neighbours.',
    drill: () => LAB.gaps.greedy.drill() },
};
