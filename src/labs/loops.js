/* Loops lab (COMP-113, Lecture 1 and the week 1 lab). You type what each loop leaves behind or prints. Every answer is
   worked out by running the same loop in JS; the wrong answers each slip gives are worked out the same way, so a typed
   slip is named. */
const QUICK_LOOP = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: `After ${c('for (i = 1; i <= 2; i++)')} finishes, i is…`, o: ['3', '2', '1'], w: 'The loop variable keeps the value that failed the test (slides 35–37).' },
  { q: 'A do … while body runs…', o: ['at least once', 'maybe not at all', 'exactly once'], w: 'The test is at the bottom (slide 42).' },
  { q: `${c('continue')} in a ${c('for')} loop jumps to…`, o: ['the step (i++), then the test', 'the test, skipping i++', 'after the loop'], w: 'In a for, the step still runs (slides 51–52).' },
  { q: `${c('break')} inside the inner of two loops leaves…`, o: ['the inner loop only', 'both loops', 'the function'], w: 'Only the innermost loop.' },
  { q: '"Stop on X or x" is the loop test…', o: [c("c != 'X' && c != 'x'"), c("c != 'X' || c != 'x'"), c("c == 'X' || c == 'x'")], w: 'Keep going while it is not X and not x. With || one test is always true.' },
  { q: `${c('total / count')} with two ints 17 and 4 gives…`, o: ['4', '4.25', '5'], w: 'Integer division drops the decimals. Write (double) total / count.' },
  { q: 'A running total starts…', o: ['at 0, before the loop', 'at 0, inside the loop', 'wherever, C++ sets it to 0'], w: 'Set before the loop. A variable never set holds rubbish (slide 26).' },
  { q: `${c('for (i = 0; i < n; i++)')} makes…`, o: ['n passes', 'n + 1 passes', 'n − 1 passes'], w: 'i = 0 … n − 1.' },
] });

/* ---- what the loop leaves behind ---- */
const LEFT = () => retry(() => {
  const kind = pick(['while', 'for', 'down']);
  let src, ans, why, diag;
  if (kind === 'while') { const s = pick([2, 3]), lim = R(10, 60), m = pick([2, 3]); let p = s; while (p <= lim) p = m * p; let prev = p / m;
    src = [`int product = ${s};`, `while (product <= ${lim})`, `    product = ${m} * product;`, 'cout << product << endl;']; ans = p; why = `It stops at the first value over ${lim}.`;
    diag = [[prev, 'loop-after', 'you stop at the last value that passed the test; the loop runs once more']]; }
  if (kind === 'for') { const a = R(1, 4), b = a + R(3, 7), st = pick([1, 2, 3]); let i = a; let n = 0; for (; i <= b; i += st) n++;
    src = ['int i, n = 0;', `for (i = ${a}; i <= ${b}; i = i + ${st})`, '    n++;', 'cout << i << " " << n << endl;']; ans = `${i} ${n}`; why = `i takes ${range(0, n - 1).map((k) => a + k * st).join(', ')}, then ${i} fails the test.`;
    diag = [[`${i - st} ${n}`, 'loop-after', 'i keeps the last value that passed; it keeps the one that failed'], [`${i} ${n + 1}`, 'loop-pass', 'you count the failing value as a pass']]; }
  if (kind === 'down') { const a = R(9, 15), st = pick([2, 3, 4]); let i = a; for (; i > 0; i -= st);
    src = ['int i;', `for (i = ${a}; i > 0; i = i - ${st})`, '    ;', 'cout << i << endl;']; ans = i; why = `${a}, ${a - st}, … down to ${i + st}, then ${i} fails i > 0.`;
    diag = [[i + st, 'loop-after', 'i keeps the last value that passed'], [0, 'loop-after', 'i stops at 0 exactly; it stops at the first value that fails']]; }
  if (String(ans) === String(diag[0][0])) return null;
  return { title: 'What the loop leaves', again: true, fig: code(src), steps: [T('What does it print?', ans, why, { line: `prints ${c(String(ans))}`, diag })] };
});

/* ---- break and continue: a pass at a time ---- */
const BRK = () => retry(() => {
  const m = pick([3, 4]), cap = R(9, 18);
  const src = ['int i = 0, sum = 0;', 'while (i < 10)', '{', '    i++;', `    if (i % ${m} == 0)`, '        continue;', '    sum = sum + i;', `    if (sum > ${cap})`, '        break;', '}', 'cout << i << " " << sum << endl;'];
  const rows = []; let i = 0, sum = 0;
  while (i < 10) { i++; if (i % m === 0) { rows.push([i, sum, 'continue']); continue; } sum += i; if (sum > cap) { rows.push([i, sum, 'break']); break; } rows.push([i, sum, '']); }
  if (rows.length < 4 || rows.length > 7) return null;
  // what you get if continue also skipped... (no skip) and if break were missing
  let i2 = 0, s2 = 0; while (i2 < 10) { i2++; s2 += i2; if (s2 > cap) break; }
  const steps = rows.map(([ii, ss, what], k) => T(`Pass ${k + 1}: after it, what is ${c('sum')}?`, ss, what === 'continue' ? `${ii} % ${m} is 0: continue skips the rest of this pass, so sum stays ${ss}.` : what === 'break' ? `sum = ${ss} > ${cap}: break leaves the loop.` : `i = ${ii}, so sum becomes ${ss}.`, { short: true, diag: what === 'continue' ? [[ss + ii, 'loop-cont', 'continue still lets the rest of the pass run']] : [] }));
  const last = rows[rows.length - 1];
  steps.push(T('So what does it print?', `${last[0]} ${last[1]}`, 'i and sum as the loop left them.', { line: `prints ${c(`${last[0]} ${last[1]}`)}`, diag: [[`${i2} ${s2}`, 'loop-cont', 'continue were not there']] }));
  const fig = (k) => two(code(src), `<div class="cs-lbl">Trace</div><table class="t"><tr><th>pass</th><th>i</th><th>sum</th><th></th></tr>${rows.slice(0, k).map(([ii, ss, w], j) => `<tr><td>${j + 1}</td><td>${ii}</td><td>${ss}</td><td>${w}</td></tr>`).join('')}</table>`);
  return { title: 'break and continue', again: true, fig, steps };
});

/* ---- do … while against while ---- */
const DOW = () => retry(() => {
  const n0 = R(3, 9), d = pick([2, 3]), lim = R(2, 9);
  let n = n0, s = 0; do { n -= d; s++; } while (n > lim);
  let w = n0, ws = 0; while (w > lim) { w -= d; ws++; }
  if (`${n} ${s}` === `${w} ${ws}`) return null;
  const src = [`int n = ${n0}, steps = 0;`, 'do', '{', `    n = n - ${d};`, '    steps++;', `} while (n > ${lim});`, 'cout << n << " " << steps << endl;'];
  return { title: 'do … while or while', again: true, fig: code(src), steps: [
    T('What does it print?', `${n} ${s}`, `The body runs first, then the test: ${s} pass${s > 1 ? 'es' : ''}.`, { line: `do … while: ${c(`${n} ${s}`)}`, diag: [[`${w} ${ws}`, 'loop-do', 'the test ran first, as in a while']] }),
    T(`Now the same body in a ${c(`while (n > ${lim})`)} with the test at the top. What prints?`, `${w} ${ws}`, n0 > lim ? 'Same test, checked before each pass.' : `${n0} > ${lim} is false at once: the body never runs.`, { line: `while: ${c(`${w} ${ws}`)}`, diag: [[`${n} ${s}`, 'loop-do', 'a while ran its body once before testing']] }),
  ] };
});

/* ---- the ; after for ---- */
const SEMI = () => {
  const n = R(4, 7);
  const src = ['int i, count = 0;', `for (i = 1; i <= ${n}; i++);`, '    count = count + i;', 'cout << i << " " << count << endl;'];
  return { title: 'The ; after for', again: true, fig: code(src), steps: [
    { q: `The ${c(';')} right after ${c('for (…)')} means…`, o: ['the loop body is empty; the next line runs once, after it', 'nothing: the indented line is the body', 'it does not compile'], w: 'An empty statement is the body. Slide 62 lists this error.' },
    T('What does it print?', `${n + 1} ${n + 1}`, `The loop just moves i to ${n + 1}; then count = 0 + ${n + 1} runs once.`, { line: `prints ${c(`${n + 1} ${n + 1}`)}`, diag: [[`${n + 1} ${(n * (n + 1)) / 2}`, 'loop-semi', 'the indented line were the body'], [`${n} ${n}`, 'loop-after', 'i stopped at the last value that passed']] }),
  ] };
};

/* ---- nested loops: a pattern ---- */
const NEST = () => retry(() => {
  const rows = R(3, 5), ch = pick(['*', '#']), kind = pick(['tri', 'num', 'rect']);
  let src, out = [], wrong;
  if (kind === 'tri') { src = [`for (int i = 1; i <= ${rows}; i++)`, '{', '    for (int j = 1; j <= i; j++)', `        cout << '${ch}';`, '    cout << endl;', '}']; for (let i = 1; i <= rows; i++) out.push(ch.repeat(i)); wrong = [[range(1, rows).map(() => ch.repeat(rows)).join('\n'), 'loop-nest', 'the inner loop always ran to ' + rows + '; it runs to i'], [ch.repeat((rows * (rows + 1)) / 2), 'loop-nest', 'the endl were missing: it ends each row']]; }
  if (kind === 'num') { src = [`for (int i = 1; i <= ${rows}; i++)`, '{', `    for (int j = i; j <= ${rows}; j++)`, '        cout << j;', '    cout << endl;', '}']; for (let i = 1; i <= rows; i++) out.push(range(i, rows).join('')); wrong = [[range(1, rows).map((i) => range(1, rows - i + 1).join('')).join('\n'), 'loop-nest', 'j started at 1 each row; it starts at i']]; }
  if (kind === 'rect') { const k = R(2, 4); src = ['int i = 1, j;', `while (i <= ${rows})`, '{', '    j = 1;', `    while (j <= ${k})`, '    {', `        cout << '${ch}';`, '        j++;', '    }', '    cout << endl;', '    i++;', '}']; for (let i = 1; i <= rows; i++) out.push(ch.repeat(k)); wrong = [[[ch.repeat(k), ...Array(rows - 1).fill('')].join('\n'), 'loop-nest', 'j = 1 sat before the outer loop: the inner loop only runs on the first row']]; }
  const ans = out.join('\n');
  return { title: 'Nested loops: a pattern', again: true, fig: code(src), steps: [T('Type exactly what it prints, one row per line.', ans, 'The inner loop runs all the way for every pass of the outer one; endl ends each row.', { diag: wrong, line: `<pre class="cs-code">${esc(ans)}</pre>` })] };
});

/* ---- integer division ---- */
const DIV = () => retry(() => {
  const t = R(13, 40), n = pick([3, 4, 6, 8]); if (t % n === 0) return null;
  const a1 = Math.trunc(t / n), a2 = +(t / n).toFixed(5), r = t % n;
  const show = (x) => String(+x.toPrecision(6));
  const src = [`int total = ${t}, count = ${n};`, 'double avg1, avg2;', 'avg1 = total / count;', 'avg2 = (double) total / count;', 'cout << avg1 << " " << avg2 << " " << total % count << endl;'];
  return { title: 'Integer division', again: true, fig: code(src), steps: [
    T(`${c('avg1')} prints as…`, a1, `${t} / ${n} with two ints is ${a1}; the decimals go before the result reaches the double.`, { short: true, diag: [[show(a2), 'int-div', 'storing into a double kept the decimals; the division was already whole-number']] }),
    T(`${c('avg2')} prints as…`, show(a2), 'The cast makes total a double first, so the division keeps the decimals. cout shows up to 6 digits.', { short: true }),
    T(`${c('total % count')} is…`, r, `${t} = ${a1} × ${n} + ${r}.`, { short: true }),
    T('So the whole line:', `${a1} ${show(a2)} ${r}`, 'avg1 lost the decimals, avg2 kept them.', { line: `prints ${c(`${a1} ${show(a2)} ${r}`)}` }),
  ] };
});

/* ---- Find the bug ---- */
const LBUGS = [
  () => B('Read letters until the user types X or x. The loop never ends. One line is wrong.', ['char c;', 'cin >> c;', "while (c != 'X' || c != 'x')", '{', '    count++;', '    cin >> c;', '}'], 2, ["while (c != 'X' && c != 'x')"], 'A char cannot be both, so one of the two != is always true. Keep going while it is not X and not x.', 'loop-and'),
  () => { const n = R(5, 9); return B(`Add up 1 to ${n}. One line is wrong.`, ['int i, sum;', `for (i = 1; i <= ${n}; i++)`, '    sum = sum + i;', 'cout << sum << endl;'], 0, ['int i, sum = 0;'], 'sum is never set: it starts with rubbish. Set it to 0 before the loop.', 'loop-init'); },
  () => { const n = R(5, 9); return B(`Print 1 to ${n}. It prints one number. One line is wrong.`, ['int i;', `for (i = 1; i <= ${n}; i++);`, '    cout << i << " ";'], 1, [`for (i = 1; i <= ${n}; i++)`], 'The ; after the for is an empty body: the cout runs once, after the loop.', 'loop-semi'); },
  () => B('Add up 1 to 20 but skip 10. It never stops. One line is wrong.', ['int number = 1, sum = 0;', 'while (number <= 20)', '{', '    if (number == 10)', '        continue;', '    sum = sum + number;', '    number++;', '}'], 4, ['    { number++; continue; }'], 'In a while, continue jumps to the test: number++ is skipped and number stays 10 for ever. Move number++ to the top, or step before continue.', 'loop-cont'),
  () => B('Print a 3 × 4 rectangle of stars. Only the first row prints. One line is wrong.', ['int i = 1, j = 1;', 'while (i <= 3)', '{', '    while (j <= 4)', '    {', "        cout << '*';", '        j++;', '    }', '    cout << endl;', '    i++;', '}'], 3, ['    for (j = 1; j <= 4; j++)', '    j = 1; while (j <= 4)'], 'j is never set back to 1, so after row one the inner test fails at once. Set j = 1 inside the outer loop (slide 54).', 'loop-nest'),
  () => B('Ask again while the number is outside 1 to 10. One line is wrong.', ['int x;', 'do', '{', '    cin >> x;', '} while (x < 1 && x > 10);'], 4, ['} while (x < 1 || x > 10);'], 'No number is both below 1 and above 10. Outside the range is x < 1 OR x > 10 (slide 44).', 'loop-and'),
  () => B('The average of the grades shows no decimals. One line is wrong.', ['int total = 0, count = 0, grade;', 'double average;', '// … grades read and added …', 'average = total / count;'], 3, ['average = (double) total / count;', 'average = double(total) / count;', 'average = (double)(total) / count;'], 'Two ints divide as whole numbers. Cast first (slide 27).', 'int-div'),
];
const LBUG = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(LBUGS).slice(0, 4).map((f) => f()) });

/* ---- exam problems (mock midterm, Questions 1 and 2: twins of his slides 49–52 and the week 1 lab) ---- */
const EXQ1 = () => retry(() => {
  const m = pick([3, 4]), cap = R(10, 16), n = R(4, 7), n0 = R(4, 7), d = pick([2, 3]), lim = R(4, 6);
  let i = 0, sum = 0; while (i < 10) { i++; if (i % m === 0) continue; sum += i; if (sum > cap) break; }
  let nn = n0, s = 0; do { nn -= d; s++; } while (nn > lim); let w = n0, ws = 0; while (w > lim) { w -= d; ws++; }
  if (`${nn} ${s}` === `${w} ${ws}`) return null;
  const text = `<p>(a) What does it print? (4)</p>${code(['int i = 0, sum = 0;', 'while (i < 10)', '{', '    i++;', `    if (i % ${m} == 0)`, '        continue;', '    sum = sum + i;', `    if (sum > ${cap})`, '        break;', '}', 'cout << i << " " << sum << endl;'])}<p>(b) What does it print? (3)</p>${code(['int i, count = 0;', `for (i = 1; i <= ${n}; i++);`, '    count = count + i;', 'cout << i << " " << count << endl;'])}<p>(c) What does it print? Then with a while, same test at the top. (3)</p>${code([`int n = ${n0}, steps = 0;`, 'do', '{', `    n = n - ${d};`, '    steps++;', `} while (n > ${lim});`, 'cout << n << " " << steps << endl;'])}`;
  return { title: 'Exam · Q1 loops', exam: { src: 'Mock midterm Q1 · 10 marks · twin of slides 49–52, 62', text, parts: [['a', 4], ['b', 3], ['c', 3]] }, again: true, fig: '', steps: [
    { part: 'a', ...T('What does (a) print?', `${i} ${sum}`, 'continue skips a multiple of ' + m + '; break leaves once sum passes ' + cap + '.', { line: `(a) ${c(`${i} ${sum}`)}` }) },
    { part: 'b', ...T('What does (b) print?', `${n + 1} ${n + 1}`, 'The ; is the body; count = count + i runs once.', { line: `(b) ${c(`${n + 1} ${n + 1}`)}`, diag: [[`${n + 1} ${(n * (n + 1)) / 2}`, 'loop-semi', 'the indented line were the body']] }) },
    { part: 'c', ...T('What does (c) print?', `${nn} ${s}`, 'Body first, then the test.', { line: `(c) do … while: ${c(`${nn} ${s}`)}`, diag: [[`${w} ${ws}`, 'loop-do', 'the test ran first']] }) },
    { part: 'c', ...T('And with the while?', `${w} ${ws}`, 'Test first.', { line: `(c) while: ${c(`${w} ${ws}`)}`, diag: [[`${nn} ${s}`, 'loop-do', 'a while ran its body once before testing']] }) },
  ] };
});
const EXQ2 = () => {
  const votes = shuffle(['y', 'n', 'Y', 'y', 'n', 'x', 'Y']).slice(0, R(4, 6)); const yes = votes.filter((v) => v === 'y' || v === 'Y').length;
  const src = ['char c;', 'int yes, other = 0;', '', 'cin >> c;', "while (c != 'Q' || c != 'q')", '{', "    if (c == 'y' || c == 'Y')", '    {', '        yes++;', '        continue;', '    }', '    other++;', '    cin >> c;', '}', 'cout << "Yes: " << yes << "  Other: " << other << endl;'];
  const text = `<p>Read votes until Q or q; count y or Y as yes, anything else as other. It compiles but has <b>three</b> errors. (a) Find and fix them (6). (b) What prints for the input <code>${votes.join(' ')} q</code>? (3)</p>`;
  return { title: 'Exam · Q2 the vote loop', exam: { src: 'Mock midterm Q2 · 9 marks · twin of the week 1 lab Ex 1', text, parts: [['a', 6], ['b', 3]] }, again: true, fig: '', steps: [
    { part: 'a', ...B('First error:', src, 1, ['int yes = 0, other = 0;'], 'yes is never set: it starts with rubbish.', 'loop-init', `line 2: ${c('int yes = 0, other = 0;')}`) },
    { part: 'a', ...B('Second error:', src, 4, ["while (c != 'Q' && c != 'q')"], 'With || the test is always true.', 'loop-and', `line 5: ${c("&&")}`) },
    { part: 'a', ...B('Third error:', src, 9, ['', '        cin >> c; continue;'], 'continue jumps to the test without reading the next vote: the same y counts for ever. Delete it (or read before it).', 'loop-cont', 'line 10: delete continue') },
    { part: 'b', ...T('Fixed, what does it print?', `Yes: ${yes}  Other: ${votes.length - yes}`, 'Every vote before the q counts once.', { alt: [`Yes: ${yes} Other: ${votes.length - yes}`], line: `(b) ${c(`Yes: ${yes}  Other: ${votes.length - yes}`)}`, diag: [[`Yes: ${yes}  Other: ${votes.length - yes + 1}`, 'loop-and', 'the q were counted as a vote']] }) },
  ] };
};

const LGAPS = {
  'loop-after': { name: 'The loop variable keeps the value that failed the test', drill: () => { const a = R(1, 5), b = a + R(3, 8), st = pick([2, 3]); let i = a; for (; i <= b; i += st); return T(code(['int i;', `for (i = ${a}; i <= ${b}; i = i + ${st})`, '    ;', 'cout << i << endl;']) + 'What prints?', i, `It stops at ${i}, the first value over ${b}.`, { short: true, diag: [[i - st, 'loop-after', 'i keeps the last value that passed']] }); } },
  'loop-pass': { name: 'Count the passes, not the failing value', drill: () => { const a = R(0, 3), b = a + R(4, 9); return T(`How many passes does ${c(`for (i = ${a}; i < ${b}; i++)`)} make?`, b - a, `i = ${a} … ${b - 1}.`, { short: true, diag: [[b - a + 1, 'loop-pass', 'the failing value counted as a pass']] }); } },
  'loop-cont': { name: 'continue ends this pass only', drill: () => { const n = R(6, 9), m = pick([3, 4]); let s = 0; for (let i = 1; i <= n; i++) { if (i % m === 0) continue; s += i; } return T(code(['int sum = 0;', `for (int i = 1; i <= ${n}; i++)`, '{', `    if (i % ${m} == 0)`, '        continue;', '    sum = sum + i;', '}', 'cout << sum;']) + 'What prints?', s, `Every i from 1 to ${n} except the multiples of ${m}.`, { short: true, diag: [[(n * (n + 1)) / 2, 'loop-cont', 'continue skipped nothing']] }); } },
  'loop-do': { name: 'do … while runs the body at least once', drill: () => { const n0 = R(1, 4), lim = R(5, 9); return T(code([`int n = ${n0}, k = 0;`, 'do', '{', '    n = n + 3;', '    k++;', `} while (n < ${lim} - 10);`, 'cout << k;']) + 'What prints?', 1, 'The test is false at once, but the body already ran once.', { short: true, diag: [[0, 'loop-do', 'the test ran first']] }); } },
  'loop-semi': { name: 'A ; after for (…) is an empty body', drill: () => { const n = R(3, 6); return T(code([`for (int k = 0; k < ${n}; k++);`, '    cout << "hi ";']) + 'What prints?', 'hi', 'The loop body is the ;. The cout runs once, after it.', { diag: [[Array(n).fill('hi').join(' '), 'loop-semi', 'the cout were the body']] }); } },
  'loop-nest': { name: 'The inner loop runs fully for each outer pass', drill: () => { const a = R(2, 4), b = R(2, 4); return T(code(['int count = 0;', `for (int i = 0; i < ${a}; i++)`, `    for (int j = 0; j < ${b}; j++)`, '        count++;', 'cout << count;']) + 'What prints?', a * b, `${a} × ${b}.`, { short: true, diag: [[a + b, 'loop-nest', 'the loops added instead of multiplying']] }); } },
  'loop-and': { name: '"Stop on X or x" keeps going while not X AND not x', drill: () => LBUGS[0]() },
  'loop-init': { name: 'Set a counter or total before the loop', drill: () => LBUGS[1]() },
  'int-div': { name: 'int / int drops the decimals', drill: () => { const a = R(7, 29), b = pick([2, 4, 5]); return a % b ? T(code([`int a = ${a}, b = ${b};`, 'double r = a / b;', 'cout << r;']) + 'What prints?', Math.trunc(a / b), 'The division is done in ints before it reaches the double.', { short: true, diag: [[String(a / b), 'int-div', 'a double on the left made the division keep decimals']] }) : LBUGS[6](); } },
};

const LAB = { key: 'c113looplab', title: 'Loops', acts: [
  ['rules', 'Rules', QUICK_LOOP],
  ['left', 'What the loop leaves', LEFT],
  ['brk', 'break and continue', BRK],
  ['dow', 'do … while or while', DOW],
  ['semi', 'The ; after for', SEMI],
  ['nest', 'Nested loops: a pattern', NEST],
  ['div', 'Integer division', DIV],
  ['bugs', 'Find the bug', LBUG],
  ['x1', 'Exam · Q1 loops', EXQ1],
  ['x2', 'Exam · Q2 the vote loop', EXQ2],
], gaps: LGAPS };
