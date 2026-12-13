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
  const nz = flatAll.filter((z) => z), runOn = [nz.slice(0, 3), nz.slice(3)].map((r) => r.concat(Array(3 - r.length).fill(0)));
  const steps = cells.map(([i, j]) => T(`${c(`x[${i}][${j}]`)} is…`, a[i][j], form === 'flat' ? 'Row by row: three for row 0, then row 1; anything missing is 0.' : form === 'rows' ? 'Each { } fills its own row from the left; the rest of the row is 0.' : 'Row i, column j, both from 0.', { short: true, line: `x[${i}][${j}] = ${a[i][j]}`, diag: [...(form === 'rows' ? [[runOn[i][j], 'ar-init', 'you ignore the inner braces and run the numbers on row by row']] : []), ...(i && j ? [[a[i - 1][j - 1], 'ar-index', 'you count rows and columns from 1']] : [])] }));
  const wrongRow = (form === 'rows' && runOn[1].join(' ')) || rowStr(a, 0);
  steps.push(T('Type the second line it prints.', rowStr(a, 1), 'Row 1, all three columns, zeros included.', { line: `row 1: ${c(rowStr(a, 1))}`, diag: [[wrongRow, form === 'rows' ? 'ar-init' : 'ar-index', form === 'rows' ? 'you ignore the inner braces and run the numbers on row by row' : 'you take row 1 for the first row'], [a[1].filter((z) => z).join(' '), 'ar-init', 'you leave out the places nobody filled: they are 0 and they print'], [rowStr(a, 0), 'ar-index', 'you take row 1 for the first row']] }));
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
    T('What prints?', res, where === 'grid' ? 'One running total for the whole grid.' : where === 'row' ? 'Slide 13: one total per row.' : 'It restarts at every element, so only the last column survives each row.', { line: `prints ${c(res)}`, diag: [[all, 'ar-reset', 'total = 0 runs once, before both loops'], [rows.join(' '), 'ar-reset', 'total = 0 runs once per row'], [lasts.join(' '), 'ar-reset', 'total = 0 runs for every element']] }),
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
    steps.push(T(`So ${p.name} adds up to…`, sum(p.cells), p.cells.map(([i, j]) => a[i][j]).join(' + ') + ' = ' + sum(p.cells) + '.', { short: true, line: `${p.name}: <b>${sum(p.cells)}</b>`, diag: [[sum(p.wr), 'ar-rowcol', p.name.includes('diag') ? 'you take the other diagonal' : 'you swap row and column: a row fixes i, a column fixes j']] })); order.push(p);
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
    T(`How many places from the start is ${c(`m[${i}][${j}]`)}?`, i * COLS + j, `i × COLS + j = ${i} × ${COLS} + ${j}. This is why the compiler needs COLS.`, { short: true, line: `m[${i}][${j}] is ${i * COLS + j} places in`, diag: [[j * COLS + i, 'ar-rowcol', 'you swap row and column'], [(i + 1) * COLS + j, 'ar-index', 'you count rows from 1']] }),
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
    T(`Row ${r} prints…`, ws[r], 'Up to the *, never the * itself.', { line: `row ${r}: ${c(ws[r])}`, diag: [[ws[r] + '*', 'ar-star', 'the * prints too: the test stops before it'], [ws[(r + 1) % 3], 'ar-index', 'you count rows from 1']] }),
    T(`How many times does ${c('cout << w[i][j];')} run in all?`, ws.join('').length, 'One per letter, no stars.', { short: true, line: `${ws.join('').length} letters`, diag: [[ws.join('').length + 3, 'ar-star', 'the * prints too: the test stops before it'], [3 * COLS, 'ar-star', 'the loop ignores the * and runs the whole row']] }),
  ];
  const fig = (k) => two(code(src), `<div class="cs-lbl">char w[3][${COLS}]</div>` + grid(g.map((row) => row.map((ch) => `'${ch}'`)), { cur: null, hi: k === 1 ? range(0, COLS - 1).map((j) => r + ',' + j) : k >= 2 ? [] : [], name: 'w' }));
  return { title: 'A char grid up to *', again: true, fig, steps };
};

/* ---- Find the bug (the confusions log, 14 Oct, and the week 3 lab) ---- */
const ABUGS = [
  () => { const r = R(4, 6), k = R(3, 4); return B(`Print every row of ${c(`int m[${r}][${k}]`)}. It reads past the end. One line is wrong.`, [`for (int i = 0; i <= ${r}; i++)`, '{', `    for (int j = 0; j < ${k}; j++)`, '        cout << m[i][j] << " ";', '    cout << endl;', '}'], 0, [`for (int i = 0; i < ${r}; i++)`, `for (int i = 0; i <= ${r - 1}; i++)`], `The rows are 0 to ${r - 1}. i <= ${r} reads row ${r}, past the end.`, 'ar-index'); },
  () => B('The product of all the elements always comes out 0. One line is wrong.', ['int prod = 0;', 'for (int i = 0; i < ROWS; i++)', '    for (int j = 0; j < COLS; j++)', '        prod = prod * a[i][j];', 'cout << prod << endl;'], 0, ['int prod = 1;'], 'A product starts at 1. Starting at 0 makes everything 0 (week 3 Ex 1).', 'ar-start'),
  () => B('The function does not compile. One line is wrong.', ['const int COLS = 4;', '', 'void show(int m[][], int rows)', '{', '    for (int i = 0; i < rows; i++)', '        for (int j = 0; j < COLS; j++)', '            cout << m[i][j] << " ";', '}'], 2, ['void show(int m[][COLS], int rows)', 'void show(int m[][4], int rows)'], 'The compiler needs the length of a row: int m[][COLS] (slides 17–19).', 'ar-pass'),
  () => B('Mark test i against the key: question j of the test against question j of the key. One line is wrong.', ['for (int i = 0; i < TESTS; i++)', '{', '    score = 0;', '    for (int j = 0; j < QS; j++)', '        if (test[i][j] == answers[i])', '            score = score + 5;', '    cout << score << endl;', '}'], 4, ['        if (test[i][j] == answers[j])'], 'Inside the inner loop i does not move, so answers[i] is one fixed letter. Question j needs answers[j] (slides 15–16).', 'ar-rowcol'),
  () => { const k = R(0, 3); return B(`Add up column ${k} of ${c('int a[4][4]')}. One line is wrong.`, ['int total = 0;', 'for (int i = 0; i < 4; i++)', `    total += a[${k}][i];`, 'cout << total << endl;'], 2, [`    total += a[i][${k}];`], `That adds row ${k}. A column fixes j: a[i][${k}].`, 'ar-rowcol'); },
  () => { const r = R(3, 6), k = R(3, 6); return B(`Print the bottom-right element of ${c(`int g[${r}][${k}]`)}. One line is wrong.`, [`int g[${r}][${k}];`, '// … filled in …', `cout << g[${r}][${k}] << endl;`], 2, [`cout << g[${r - 1}][${k - 1}] << endl;`], `Both indexes count from 0: g[${r - 1}][${k - 1}].`, 'ar-index'); },
];
const ABUG = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(ABUGS).slice(0, 4).map((f) => f()) });
const AGAPS = {
  'ar-index': { name: 'Indexes run from 0 to size − 1', drill: () => { const r = R(3, 7), k = R(3, 8), ch = pick(['int', 'char', 'double']); return T(`${c(`${ch} g[${r}][${k}];`)} Type the bottom-right element.`, `g[${r - 1}][${k - 1}]`, `Rows 0 to ${r - 1}, columns 0 to ${k - 1}.`, { code: true, diag: [[`g[${r}][${k}]`, 'ar-index', 'the sizes were the last indexes']] }); } },
  'ar-init': { name: 'Inner braces fill each row; the rest is 0', drill: () => { const r0 = sample(range(1, 9), 2), r1 = [R(1, 9)]; return T(code([`int x[2][3] = {{${r0.join(', ')}}, {${r1.join(', ')}}};`]) + `Type row 0, then row 1, one per line, with spaces.`, `${r0.join(' ')} 0\n${r1.join(' ')} 0 0`, 'Each { } fills its own row from the left; the rest is 0.', { diag: [[`${r0.join(' ')} ${r1[0]}\n0 0 0`, 'ar-init', 'you ignore the inner braces'], [`${r0.join(' ')}\n${r1.join(' ')}`, 'ar-init', 'you leave out the places nobody filled: they are 0']] }); } },
  'ar-reset': { name: 'A statement runs once per pass of the loop it sits in', drill: () => { const a = rand2(3, 3, 1, 9); const rows = a.map((r) => r.reduce((s, z) => s + z, 0)); const run = rows.map((_, i) => rows.slice(0, i + 1).reduce((s, z) => s + z, 0)); return T(code(['int total = 0;', 'for (int i = 0; i < 3; i++)', '{', '    for (int j = 0; j < 3; j++)', '        total += a[i][j];', '    cout << total << " ";', '}']) + grid(a, { name: 'a' }) + 'What prints?', run.join(' '), 'total = 0 runs once, before both loops, so the totals carry on from row to row.', { diag: [[rows.join(' '), 'ar-reset', 'total = 0 ran once per row; here it runs once in all']] }); } },
  'ar-rowcol': { name: 'A row fixes i; a column fixes j', drill: () => { const a = rand2(3, 3, 0, 9), k = R(0, 2); const col = a.reduce((s, r) => s + r[k], 0), row = a[k].reduce((s, z) => s + z, 0); return T(code(['int s = 0;', 'for (int i = 0; i < 3; i++)', `    s += a[i][${k}];`]) + grid(a, { name: 'a' }) + `What is ${c('s')}?`, col, `a[i][${k}] is column ${k}: a fixed j.`, { short: true, diag: [[row, 'ar-rowcol', 'you add row ' + k + ' instead of column ' + k]] }); } },
  'ar-start': { name: 'A product starts at 1, a sum at 0', drill: () => ABUGS[1]() },
  'ar-pass': { name: 'A 2D-array parameter needs its column size', drill: () => ABUGS[2]() },
  'ar-star': { name: 'The loop test stops before the *', drill: () => { const w = pick(WORDS2); return T(code([`char w[] = "${w}*";`, "for (int j = 0; w[j] != '*'; j++)", '    cout << w[j];']) + 'What prints?', w, 'It stops when it sees the *, before printing it.', { diag: [[w + '*', 'ar-star', 'the * prints too']] }); } },
};

const LAB = { key: 'c113arrlab', title: '2D arrays', acts: [
  ['rules', 'Rules', QUICK_2D],
  ['init', 'Initialising', INIT],
  ['total', 'Where total = 0 sits', TOTAL],
  ['lines', 'Rows, columns, diagonals', LINES],
  ['pass', 'Passing to a function', PASS],
  ['chars', 'A char grid up to *', CHARS],
  ['bugs', 'Find the bug', ABUG],
], gaps: AGAPS };
