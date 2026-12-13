/* 2D arrays lab (COMP-113, Lecture 4, the week 3 lab, homework 1). The array is a grid of glass cells: the cells a
   step is about light up in cobalt. Every value is computed from the same grid the page draws. */
const QUICK_2D = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: `${c('int g[3][5];')} has…`, o: ['3 rows and 5 columns', '5 rows and 3 columns', '8 ints'], w: 'Row first, then column (slide 5): 15 ints.' },
  { q: `Its bottom-right element is…`, o: [c('g[2][4]'), c('g[3][5]'), c('g[4][2]')], w: 'Both indexes count from 0.' },
  { q: `${c('int x[2][3] = {1, 2, 3, 4, 5};')} Row 1 is…`, o: [c('4 5 0'), c('4 5'), c('3 4 5')], w: 'No inner braces: it fills row by row, the rest is 0 (slide 8).' },
  { q: `${c('int x[2][3] = {{1, 2}, {4}};')} Row 0 is…`, o: [c('1 2 0'), c('1 2 4'), c('1 2')], w: 'Inner braces fill each row from the left.' },
  { q: 'Which size may be left empty?', o: [`only the first: ${c('int c[][2]')}`, `only the second: ${c('int c[2][]')}`, 'either'], w: 'The compiler needs the length of a row.' },
  { q: 'A function that takes a 2D array needs…', o: [`the column size: ${c('int m[][COLS]')}`, `no sizes: ${c('int m[][]')}`, `the row size: ${c('int m[ROWS][]')}`], w: 'm[i][j] is i * COLS + j places from the start (slides 17–19).' },
  { q: 'The main diagonal of an N × N grid is…', o: [c('a[i][i]'), c('a[i][N - 1 - i]'), c('a[0][i]')], w: 'One loop. The other diagonal is a[i][N - 1 - i].' },
  { q: `${c('total = 0;')} inside the outer loop, before the inner one, gives…`, o: ['one total per row', 'one total for the grid', 'a total that restarts every element'], w: 'A statement runs once per pass of the loop whose body it is in (slide 13).' },
  { q: 'One column is…', o: ['a fixed j and a loop over i', 'a fixed i and a loop over j', 'a loop over i with j = i'], w: 'Slide 11.' },
  { q: 'The product of all elements starts at…', o: ['1', '0', 'a[0][0] * 0'], w: 'Week 3 Ex 1. Starting at 0 makes everything 0.' },
] });

const rand2 = (r, k, lo = 0, hi = 9) => Array.from({ length: r }, () => Array.from({ length: k }, () => R(lo, hi)));
const rowStr = (a, i) => a[i].join(' ');

/* ---- initialising: three forms ---- */
const INIT = () => retry(() => {
  const form = pick(['full', 'flat', 'rows']); let lit, a;
  const v = sample(range(1, 9), 6);
  if (form === 'full') { a = [v.slice(0, 3), v.slice(3, 6)]; lit = `{{${a[0].join(', ')}}, {${a[1].join(', ')}}}`; }
  if (form === 'flat') { const m = R(4, 5); const f = v.slice(0, m); a = [f.slice(0, 3), f.slice(3).concat(Array(6 - m).fill(0))]; lit = `{${f.join(', ')}}`; }
  if (form === 'rows') { const r0 = v.slice(0, R(1, 2)), r1 = v.slice(2, 2 + R(1, 2)); a = [r0.concat(Array(3 - r0.length).fill(0)), r1.concat(Array(3 - r1.length).fill(0))]; lit = `{{${r0.join(', ')}}, {${r1.join(', ')}}}`; }
  const src = [`int x[2][3] = ${lit};`, '', 'for (int i = 0; i < 2; i++)', '{', '    for (int j = 0; j < 3; j++)', '        cout << x[i][j] << " ";', '    cout << endl;', '}'];
  const cells = shuffle([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]).slice(0, 2);
  const flatAll = a[0].concat(a[1]);
  const steps = cells.map(([i, j]) => ({ q: `${c(`x[${i}][${j}]`)} is…`, o: opts(String(a[i][j]), [String(flatAll[(i * 3 + j + 1) % 6]), String(a[1 - i][j]), '0', String(a[i][(j + 1) % 3]), String(a[i][j] + 1), String(a[i][j] + 2)], 3), w: form === 'flat' ? 'Row by row: three for row 0, then row 1; anything missing is 0.' : form === 'rows' ? 'Each { } fills its own row from the left; the rest of the row is 0.' : 'Row i, column j, both from 0.', line: `x[${i}][${j}] = ${a[i][j]}` }));
  const wrongRow = (form === 'rows' && flatAll.filter((z) => z).slice(3).join(' ')) || rowStr(a, 0);
  steps.push({ q: 'The second line printed:', o: opts(c(rowStr(a, 1) + ' '), [c(wrongRow + ' '), c(a[1].filter((z) => z).join(' ') + ' '), c(rowStr(a, 0) + ' ')], 3), w: 'Row 1, all three columns, zeros included.', line: `row 1: ${c(rowStr(a, 1))}` });
  const fig = (i) => two(code(src), `<div class="cs-lbl">x</div>` + grid(a.map((r, ri) => r.map((z, j) => (i === steps.length || cells.slice(0, i).some(([p, q]) => p === ri && q === j) ? z : '?'))), { hi: i < cells.length ? [cells[i].join(',')] : i === steps.length - 1 ? ['1,0', '1,1', '1,2'] : [], name: 'x' }));
  return { title: 'Initialising', again: true, fig, steps };
});

/* ---- where total = 0 sits ---- */
const TOTAL = () => {
  const a = rand2(3, 3, 1, 9); const where = pick(['grid', 'row', 'cell']);
  const src = where === 'grid'
    ? ['int total = 0;', 'for (int i = 0; i < 3; i++)', '{', '    for (int j = 0; j < 3; j++)', '        total += a[i][j];', '}', 'cout << total << endl;']
    : where === 'row'
      ? ['int total;', 'for (int i = 0; i < 3; i++)', '{', '    total = 0;', '    for (int j = 0; j < 3; j++)', '        total += a[i][j];', '    cout << total << " ";', '}']
      : ['int total;', 'for (int i = 0; i < 3; i++)', '{', '    for (int j = 0; j < 3; j++)', '    {', '        total = 0;', '        total += a[i][j];', '    }', '    cout << total << " ";', '}'];
  const rows = a.map((r) => r.reduce((s, z) => s + z, 0)), all = rows.reduce((s, z) => s + z, 0), lasts = a.map((r) => r[2]);
  const res = where === 'grid' ? String(all) : where === 'row' ? rows.join(' ') + ' ' : lasts.join(' ') + ' ';
  const steps = [
    { q: `${c('total = 0;')} runs…`, o: where === 'grid' ? ['once, before both loops', 'once per row', 'once per element'] : where === 'row' ? ['once per row', 'once, before both loops', 'once per element'] : ['once per element', 'once per row', 'once, before both loops'], w: 'Once per pass of the loop whose body it is in.' },
    { q: 'What prints?', o: opts(c(res), [c(String(all)), c(rows.join(' ') + ' '), c(lasts.join(' ') + ' '), c(a[0].join(' ') + ' ')], 3), w: where === 'grid' ? 'One running total for the whole grid.' : where === 'row' ? 'Slide 13: one total per row.' : 'It restarts at every element, so only the last column survives each row.', line: `prints ${c(res)}` },
  ];
  const fig = (i) => two(code(src), `<div class="cs-lbl">a</div>` + grid(a, { hi: i === 2 ? (where === 'cell' ? ['0,2', '1,2', '2,2'] : []) : [], name: 'a' }));
  return { title: 'Where total = 0 sits', again: true, fig, steps };
};

/* ---- one row, one column, the diagonals ---- */
const LINES = () => {
  const N = 4; const a = rand2(N, N, 0, 9); const r = R(0, 3), k = R(0, 3);
  const sum = (cells) => cells.reduce((s, [i, j]) => s + a[i][j], 0);
  const parts = [
    { name: `row ${r}`, code: `for (int j = 0; j < ${N}; j++)  s += a[${r}][j];`, cells: range(0, N - 1).map((j) => [r, j]), wr: range(0, N - 1).map((i) => [i, r]) },
    { name: `column ${k}`, code: `for (int i = 0; i < ${N}; i++)  s += a[i][${k}];`, cells: range(0, N - 1).map((i) => [i, k]), wr: range(0, N - 1).map((j) => [k, j]) },
    { name: 'the main diagonal', code: `for (int i = 0; i < ${N}; i++)  s += a[i][i];`, cells: range(0, N - 1).map((i) => [i, i]), wr: range(0, N - 1).map((i) => [i, N - 1 - i]) },
    { name: 'the other diagonal', code: `for (int i = 0; i < ${N}; i++)  s += a[i][${N} - 1 - i];`, cells: range(0, N - 1).map((i) => [i, N - 1 - i]), wr: range(0, N - 1).map((i) => [i, i]) },
  ];
  const steps = []; const order = [];
  for (const p of parts) {
    steps.push({ q: `Which loop adds up ${p.name}?`, o: opts(c(p.code), parts.filter((x) => x !== p).map((x) => c(x.code)), 3), w: p.name.startsWith('row') ? 'A row: fixed i, loop over j.' : p.name.startsWith('col') ? 'A column: fixed j, loop over i.' : p.name.includes('main') ? 'Same index twice.' : 'Columns run backwards: N − 1 − i.' }); order.push(null);
    steps.push({ q: `So ${p.name} adds up to…`, o: opts(String(sum(p.cells)), [String(sum(p.wr)), String(sum(p.cells) + 1), String(sum(p.cells) - 1)], 3), w: p.cells.map(([i, j]) => a[i][j]).join(' + ') + ' = ' + sum(p.cells) + '.', line: `${p.name}: <b>${sum(p.cells)}</b>` }); order.push(p);
  }
  const fig = (i) => { const p = i < steps.length ? order[i] : null; return `<div class="cs-lbl">int a[4][4]</div>` + grid(a, { hi: p ? p.cells.map((x) => x.join(',')) : [], name: 'a' }); };
  return { title: 'Rows, columns, diagonals', again: true, fig, steps };
};

/* ---- passing to a function ---- */
const PASS = () => {
  const COLS = pick([4, 5, 6]); const i = R(1, 3), j = R(0, COLS - 1);
  const steps = [
    { q: `Header for a function that prints a grid with ${COLS} columns:`, o: [c('void show(int m[][COLS], int rows)'), c('void show(int m[][], int rows, int cols)'), c('void show(int m[ROWS][], int rows)')], w: 'The column size goes in the header; the row count travels as a parameter.', line: c('void show(int m[][COLS], int rows)') },
    { q: 'The call from main:', o: [c('show(grid, 3);'), c('show(grid[][COLS], 3);'), c('show(grid[3][COLS]);')], w: 'Pass the name only, like a 1D array. The function gets the original.' },
    { q: `How many places from the start is ${c(`m[${i}][${j}]`)}?`, o: opts(String(i * COLS + j), [String(j * COLS + i), String(i + j), String((i + 1) * COLS + j)], 3), w: `i × COLS + j = ${i} × ${COLS} + ${j}. This is why the compiler needs COLS.`, line: `m[${i}][${j}] is ${i * COLS + j} places in` },
    { q: `A change to ${c('m[0][0]')} inside the function…`, o: ['stays in main\'s array', 'is lost on return', 'does not compile'], w: 'An array is never copied: the function works on the original (slide 17).' },
    { q: `Could a 5-column array go to ${c('int m[][4]')}?`, o: ['No: the column count must match exactly', 'Yes: the first 4 columns are used', 'Yes, the compiler adjusts'], w: 'It is a different type.' },
  ];
  const fig = (k) => { const g = Array.from({ length: 4 }, (_, r) => Array.from({ length: COLS }, (_, q) => r * COLS + q)); return code([`const int COLS = ${COLS};`]) + `<div class="cs-lbl">places from the start</div>` + grid(g, { hi: k === 2 || k === 3 ? [i + ',' + j] : [], name: 'm' }); };
  return { title: 'Passing to a function', again: true, fig, steps };
};

/* ---- a char grid read up to * ---- */
const WORDS2 = ['CODE', 'LOOP', 'GRID', 'ROW', 'ARRAY', 'CHAR', 'EXAM', 'TEST', 'NODE'];
const CHARS = () => {
  const ws = shuffle(WORDS2).slice(0, 3); const COLS = 6;
  const g = ws.map((w) => [...w, '*'].concat(Array(COLS - w.length - 1).fill('\\0')).slice(0, COLS));
  const src = ['for (int i = 0; i < 3; i++)', '{', '    for (int j = 0; j < COLS && w[i][j] != \'*\'; j++)', '        cout << w[i][j];', '    cout << endl;', '}'];
  const r = R(0, 2);
  const steps = [
    { q: 'Why does the test say j < COLS first?', o: ['so it never reads past the row if a * is missing', 'it is faster', 'the order does not matter'], w: '&& stops at the first false: w[i][COLS] is never read.' },
    { q: `Row ${r} prints…`, o: opts(c(ws[r]), [c(ws[r] + '*'), c(ws[r].slice(0, -1)), c(ws[(r + 1) % 3])], 3), w: 'Up to the *, never the * itself.', line: `row ${r}: ${c(ws[r])}` },
    { q: `How many times does ${c('cout << w[i][j];')} run in all?`, o: opts(String(ws.join('').length), [String(ws.join('').length + 3), String(3 * COLS), String(ws.join('').length - 3)], 3), w: 'One per letter, no stars.', line: `${ws.join('').length} letters` },
  ];
  const fig = (k) => two(code(src), `<div class="cs-lbl">char w[3][${COLS}]</div>` + grid(g.map((row) => row.map((ch) => `'${ch}'`)), { cur: null, hi: k === 1 ? range(0, COLS - 1).map((j) => r + ',' + j) : k >= 2 ? [] : [], name: 'w' }));
  return { title: 'A char grid up to *', again: true, fig, steps };
};

const LAB = { key: 'c113arrlab', title: '2D arrays', acts: [
  ['rules', 'Rules', QUICK_2D],
  ['init', 'Initialising', INIT],
  ['total', 'Where total = 0 sits', TOTAL],
  ['lines', 'Rows, columns, diagonals', LINES],
  ['pass', 'Passing to a function', PASS],
  ['chars', 'A char grid up to *', CHARS],
] };
