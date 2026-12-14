/* 1D arrays lab (COMP-113, Lecture 3, the week 2 lab and Homework 1). An array is a row of numbered boxes; you type
   what a fragment prints or a function returns. Every answer is worked out by running the same code in JS, and so is
   the wrong answer each slip gives, so a typed slip is named. */

/* one row of boxes with their indexes. hi: indexes to light; cur: the index being looked at */
const row = (a, { name = 'a', hi = [], cur = -1, dim = [] } = {}) => `<table class="cs-grid" aria-label="${esc(name)}"><tr><th>${esc(name)}</th>${a.map((_, i) => `<th>[${i}]</th>`).join('')}</tr><tr><th></th>${a.map((v, i) => `<td class="${hi.includes(i) ? 'hi' : ''}${dim.includes(i) ? ' dim' : ''}${cur === i ? ' cur' : ''}">${esc(v)}</td>`).join('')}</tr></table>`;
const list = (a) => `{${a.join(', ')}}`;
const sp = (a) => a.join(' ');

const QUICK_ARR = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: `For ${c('int a[5];')} the last place is…`, o: [c('a[4]'), c('a[5]'), c('a[1]')], w: 'Indexes run 0 to size − 1.' },
  { q: `${c('int a[5] = {2, 4};')} holds…`, o: ['2 4 0 0 0', '2 4 4 4 4', '2 4 and three unknown values'], w: 'The places you leave out become 0. Only an array with no { } at all holds rubbish.' },
  { q: `${c('a[5] = 9;')} for ${c('int a[5]')}…`, o: ['compiles and runs, and may overwrite something else', 'is a compile error', 'stops with an error message'], w: 'C++ does not check the index.' },
  { q: `${c('b = a;')} for two int arrays…`, o: ['does not compile: copy element by element', 'copies a into b', 'makes b another name for a'], w: '"invalid array assignment". Use a loop: b[i] = a[i].' },
  { q: `${c('if (a == b)')} for two int arrays compares…`, o: ['their addresses, so it is false even when the elements match', 'every element', 'only the first elements'], w: 'An array name is the address of its first place.' },
  { q: `To pass ${c('int numbers[10]')} to ${c('int sum(int list[], int size)')}, the call is…`, o: [c('sum(numbers, 10)'), c('sum(numbers[], 10)'), c('sum(numbers[10], 10)')], w: 'The bare name. numbers[10] is one int, and past the end.' },
  { q: 'A function changes list[0] of an array passed to it. In the caller…', o: ['the array changes: it went in by address', 'nothing changes: it was a copy', 'only if the parameter has &'], w: 'Arrays are never copied into a function.' },
  { q: 'Linear search: where does return -1 go?', o: ['after the loop', 'in an else inside the loop', 'before the loop'], w: 'Only once every place has been looked at do you know the key is missing.' },
] });

/* ---- start values: the rest become 0 ---- */
const INIT = () => retry(() => {
  const n = R(5, 7), k = R(1, 3), vals = range(1, k).map(() => R(1, 9));
  const a = range(0, n - 1).map((i) => (i < k ? vals[i] : 0));
  const rep = range(0, n - 1).map((i) => (i < k ? vals[i] : vals[k - 1]));
  const j = R(k, n - 1);
  const src = [`int a[${n}] = ${list(vals)};`, 'int i;', `for (i = 0; i < ${n}; i++)`, '    cout << a[i] << " ";', 'cout << endl;', `cout << a[${j}] + a[0] << endl;`];
  const ans = `${sp(a)}\n${a[j] + a[0]}`;
  return { title: 'Start values', again: true, fig: code(src), steps: [
    T('Type exactly what it prints, two lines.', ans, `The ${n - k} places left out become 0.`, { line: `<pre class="cs-code">${esc(ans)}</pre>`, diag: [[`${sp(rep)}\n${rep[j] + rep[0]}`, 'a1-init', 'the last value repeated; the places left out are 0'], [sp(vals) + `\n${a[j] + a[0]}`, 'a1-init', `the array had only ${k} places; it has ${n}`]] }),
    T(`How many places does ${c(`int b[] = ${list(vals)};`)} have?`, k, 'With no size the compiler counts the values.', { short: true }),
  ] };
});

/* ---- each pass sees what the last pass wrote ---- */
const LIVE = () => retry(() => {
  const n = 5, a0 = range(1, n).map(() => R(1, 6)), op = pick(['+', '*']);
  const f = (x, y) => (op === '+' ? x + y : x * y);
  const a = a0.slice(); for (let i = 0; i < n - 1; i++) a[i + 1] = f(a[i], a[i + 1]);
  const stale = a0.slice(); for (let i = 0; i < n - 1; i++) stale[i + 1] = f(a0[i], a0[i + 1]);
  if (op === '*' && a[n - 1] > 999) return null;
  if (sp(a) === sp(stale)) return null;
  const src = [`int a[${n}] = ${list(a0)};`, 'int i;', `for (i = 0; i < ${n - 1}; i++)`, `    a[i + 1] = a[i] ${op} a[i + 1];`, `for (i = 0; i < ${n}; i++)`, '    cout << a[i] << " ";'];
  const a1 = a0.slice(); a1[1] = f(a0[0], a0[1]);
  return { title: 'Each pass sees the last', again: true, fig: (k) => two(code(src, k === 0 ? 3 : 5), row(k === 0 ? a1 : a, { hi: k === 0 ? [1] : [] })), steps: [
    T(`After the first pass (i = 0), what is ${c('a[1]')}?`, a1[1], `a[0] ${op} a[1] = ${a0[0]} ${op} ${a0[1]}.`, { short: true }),
    T('What does it print?', sp(a), `Pass i = 1 uses the new a[1], ${a1[1]}, not the old ${a0[1]}: every pass builds on the one before.`, { line: `prints ${c(sp(a))}`, diag: [[sp(stale), 'a1-live', 'each pass used the starting values; it uses what the pass before wrote'], [sp(a0), 'a1-live', 'the loop changed nothing']] }),
  ] };
});

/* ---- smallest and where it is ---- */
const MIN = () => retry(() => {
  const n = 6, a = range(1, n).map(() => R(1, 9)), le = pick([false, true]);
  const m = Math.min(...a), first = a.indexOf(m), last = a.lastIndexOf(m);
  if (first === last || first === 0) return null;
  const pos = le ? last : first, other = le ? first : last;
  const src = [`int list[${n}] = ${list(a)};`, 'int i, pos = 0;', `for (i = 1; i < ${n}; i++)`, `    if (list[i] ${le ? '<=' : '<'} list[pos])`, '        pos = i;', 'cout << list[pos] << " at " << pos << endl;'];
  const ans = `${m} at ${pos}`;
  return { title: 'Smallest and its place', again: true, fig: (k) => two(code(src), k === 0 ? row(a, { name: 'list' }) : row(a, { name: 'list', hi: [pos] })), steps: [
    T('What does it print?', ans, le ? `<= moves on equal values, so pos ends on the last ${m}.` : `< keeps the first ${m}: an equal value is not smaller.`, { line: `prints ${c(ans)}`, diag: [[`${m} at ${other}`, 'a1-tie', le ? '<= kept the first of equal values; it moves to the last' : '< moved to the last of equal values; it keeps the first'], [`${m} at ${pos + 1}`, 'a1-last', 'positions counted from 1; they count from 0']] }),
    T(`Someone writes ${c('int small = 0;')} and ${c('if (list[i] < small) small = list[i];')} for the same list. What is ${c('small')} at the end?`, 0, 'Nothing in the list is below 0, so the 0 you started with wins. Start from list[0].', { short: true, diag: [[m, 'a1-min0', 'small started from the list; it started from 0, which is not in it']] }),
  ] };
});

/* ---- linear search: return -1 after the loop ---- */
const SEARCH = () => retry(() => {
  const n = 5, a = shuffle(range(1, 12)).slice(0, n), early = pick([false, true]);
  const at = R(1, n - 1), key = a[at];
  const src = ['int find(const int list[], int size, int key)', '{', '    int i;', '    for (i = 0; i < size; i++)', '    {', '        if (list[i] == key)', '            return i;', ...(early ? ['        else', '            return -1;', '    }'] : ['    }', '    return -1;']), '}'];
  const ans = early ? -1 : at;
  return { title: 'Search', again: true, fig: (k) => two(code(src), row(a, { name: 'list', hi: k === 0 ? [early ? 0 : at] : [] })), steps: [
    T(`${c('list')} holds ${list(a)}. What does ${c(`find(list, ${n}, ${key})`)} return?`, ans, early ? `list[0] is ${a[0]}, not ${key}, so the else returns -1 on the first pass. The loop never reaches place ${at}.` : `It looks at each place in turn and returns ${at} at list[${at}].`, { short: true, diag: early ? [[at, 'a1-early', 'the loop got past place 0; the else returns -1 there']] : [[at + 1, 'a1-last', 'positions counted from 1']] }),
    T(`And ${c(`find(list, ${n}, 99)`)}?`, -1, 'Not there: -1.', { short: true }),
  ] };
});

/* ---- arrays go in by address ---- */
const PASS = () => retry(() => {
  const n = 4, a = range(1, n).map(() => R(1, 9)), m = pick([2, 3]), d = R(1, 5);
  const src = ['void scale(int list[], int size, int x)', '{', '    int i;', '    for (i = 0; i < size; i++)', `        list[i] = list[i] * ${m};`, `    x = x + ${d};`, '}', '', `int a[${n}] = ${list(a)};`, 'int k = a[0];', `scale(a, ${n}, k);`, 'cout << a[0] << " " << a[3] << " " << k << endl;'];
  const ans = `${a[0] * m} ${a[3] * m} ${a[0]}`;
  return { title: 'Arrays go in by address', again: true, fig: code(src), steps: [
    T('What does it print?', ans, 'The array went in by address, so scale changed the caller\'s a. k went in by value: x was a copy.', { line: `prints ${c(ans)}`, diag: [[`${a[0]} ${a[3]} ${a[0]}`, 'a1-addr', 'the array were a copy; an array goes in by its address'], [`${a[0] * m} ${a[3] * m} ${a[0] + d}`, 'a1-addr', 'k changed; a single int goes in as a copy']] }),
  ] };
});

/* ---- sum, average, percentage ---- */
const AVG = () => retry(() => {
  const n = 4, a = range(1, n).map(() => R(3, 10)), t = a.reduce((x, y) => x + y, 0);
  if (t % n === 0) return null;
  const lim = R(5, 8), cnt = a.filter((v) => v >= lim).length;
  if (cnt === 0 || cnt === n) return null;
  const src = [`int marks[${n}] = ${list(a)};`, 'int i, total = 0, count = 0;', `for (i = 0; i < ${n}; i++)`, '{', '    total = total + marks[i];', `    if (marks[i] >= ${lim})`, '        count++;', '}', `cout << total / ${n} << " " << (double) total / ${n} << endl;`, `cout << count / ${n} * 100 << endl;`];
  const avg = t / n, pct = (cnt / n) * 100;
  const ans = `${Math.trunc(avg)} ${avg}\n0`;
  return { title: 'Sum and average', again: true, fig: code(src), steps: [
    T(`What is ${c('total')} after the loop?`, t, a.join(' + ') + '.', { short: true }),
    T('Type exactly what it prints, two lines.', ans, `total / ${n} is whole-number division, ${Math.trunc(avg)}; the cast keeps ${avg}. count / ${n} is ${cnt} / ${n}, which is 0 in ints, and 0 × 100 is 0.`, { line: `<pre class="cs-code">${esc(ans)}</pre>`, diag: [[`${avg} ${avg}\n0`, 'a1-div', 'int / int kept its decimals'], [`${Math.trunc(avg)} ${avg}\n${pct}`, 'a1-div', `${cnt} / ${n} gave ${cnt / n}; with two ints it is 0`], [`${avg} ${avg}\n${pct}`, 'a1-div', 'int / int kept its decimals']] }),
    T(`Fix the last line so it prints ${pct}. Type it.`, `cout << (double) count / ${n} * 100 << endl;`, 'Cast before dividing.', { code: true, re: `^cout<<(\\(double\\)count/${n}|count/\\(double\\)${n}|count\\*100\\.0/${n}|100\\.0\\*count/${n}|\\(double\\)count\\*100/${n}|double\\(count\\)/${n})(\\*100)?<<endl;?$`, line: c(`cout << (double) count / ${n} * 100 << endl;`) }),
  ] };
});

/* ---- neighbours: the last pair starts at size − 2 ---- */
const PAIRS = () => retry(() => {
  const n = 7, a = range(1, n).map(() => R(1, 4));
  let up = 0; for (let i = 0; i + 1 < n; i++) if (a[i] < a[i + 1]) up++;
  let eq = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (a[i] === a[j]) eq++;
  if (up === 0 || eq === 0) return null;
  const s1 = [`int a[${n}] = ${list(a)};`, 'int i, j, up = 0, same = 0;', `for (i = 0; i + 1 < ${n}; i++)`, '    if (a[i] < a[i + 1])', '        up++;', `for (i = 0; i < ${n}; i++)`, `    for (j = i + 1; j < ${n}; j++)`, '        if (a[i] == a[j])', '            same++;', 'cout << up << " " << same << endl;'];
  let eqAll = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (a[i] === a[j]) eqAll++;
  return { title: 'Neighbours and pairs', again: true, fig: (k) => two(code(s1), row(a)), steps: [
    T(`How many times does ${c('a[i] < a[i + 1]')} hold?`, up, `Pairs (0,1) up to (${n - 2},${n - 1}): ${n - 1} pairs. The last pair starts at size − 2.`, { short: true }),
    T('What does it print?', `${up} ${eq}`, 'j starts at i + 1: each pair once, nothing paired with itself.', { line: `prints ${c(`${up} ${eq}`)}`, diag: [[`${up} ${eqAll}`, 'a1-pairs', 'j started at 0; it starts at i + 1'], [`${up} ${2 * eq}`, 'a1-pairs', 'each pair counted twice; j starts at i + 1, so once']] }),
  ] };
});

/* ---- Find the bug (18 Nov and 14 Oct entries of the confusions log, mock Q4b) ---- */
const ABUGS1 = [
  () => B('This should print all five marks. One line is wrong.', ['int marks[5] = {7, 9, 6, 8, 5};', 'int i;', 'for (i = 0; i <= 5; i++)', '    cout << marks[i] << " ";'], 2, ['for (i = 0; i < 5; i++)', 'for (i = 0; i <= 4; i++)'], 'The last place is marks[4]. i <= 5 reads marks[5], past the end (14 Oct).', 'a1-last'),
  () => B('find should return the place of key, or -1. One line is wrong.', ['int find(const int list[], int size, int key)', '{', '    int i;', '    for (i = 0; i < size; i++)', '        if (list[i] == key) return i; else return -1;', '    return -1;', '}'], 4, ['        if (list[i] == key) return i;', '        if (list[i] == key)return i;'], 'The else gives up after one place (18 Nov). The return -1 after the loop is the only one needed.', 'a1-early'),
  () => B('same should be true when the two lists match. One line is wrong.', ['bool same(const int a[], const int b[], int size)', '{', '    int i;', '    for (i = 0; i < size; i++)', '        if (a[i] != b[i])', '            return false;', '    return a == b;', '}'], 6, ['    return true;'], 'a == b compares two addresses: always false. The loop has already checked every element (18 Nov).', 'a1-eq'),
  () => B('This should copy a into b. One line is wrong.', ['int a[3] = {1, 2, 3}, b[3];', 'int i;', 'b = a;', 'for (i = 0; i < 3; i++)', '    cout << b[i];'], 2, ['for (i = 0; i < 3; i++) b[i] = a[i];'], 'An array cannot be assigned. Copy element by element.', 'a1-eq'),
  () => B('This does not compile. One line is wrong.', ['int sum(const int list[], int size);', '', 'int main()', '{', '    int numbers[4] = {3, 1, 4, 1};', '    cout << sum(numbers[], 4);', '}'], 5, ['    cout << sum(numbers, 4);'], 'The call takes the bare name.', 'a1-addr'),
  () => B('This should find the largest mark. One line is wrong.', ['int marks[4] = {-3, -8, -1, -6};', 'int i, big = 0;', 'for (i = 0; i < 4; i++)', '    if (marks[i] > big)', '        big = marks[i];'], 1, ['int i, big = marks[0];'], 'Start from element 0: with all-negative marks a 0 start wins though it is not in the list.', 'a1-min0'),
  () => B('This should print the average as a decimal. One line is wrong.', ['int marks[4] = {9, 6, 8, 6};', 'int i, total = 0;', 'for (i = 0; i < 4; i++)', '    total = total + marks[i];', 'cout << total / 4;'], 4, ['cout << (double) total / 4;', 'cout << total / 4.0;', 'cout << double(total) / 4;'], 'int / int drops the decimals.', 'a1-div'),
  () => B('This should add up the marks. One line is wrong.', ['int marks[4] = {9, 6, 8, 6};', 'int i, total;', 'for (i = 0; i < 4; i++)', '    total = total + marks[i];', 'cout << total;'], 1, ['int i, total = 0;'], 'A total never set holds rubbish. Set it to 0 before the loop.', 'a1-init'),
];
const ABUG1 = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(ABUGS1).slice(0, 4).map((f) => f()) });

/* ---- exam problem: mock midterm Question 4 ---- */
const EXQ4 = () => retry(() => {
  const k = 3, vals = shuffle(range(2, 9)).slice(0, k), N = 6, le = pick([false, true]);
  const a = range(0, N - 1).map((i) => (i < k ? vals[i] : 0));
  const pos = le ? N - 1 : k, mv = Math.min(...vals), mvp = vals.indexOf(mv);
  const rev = a.slice().reverse().join(' ');
  const marks = range(1, 4).map(() => R(4, 10)), t = marks.reduce((x, y) => x + y, 0);
  if (t % 4 === 0) return null;
  const avgSrc = ['double average(int list[], int size)', '{', '    int i, total = 0;', '    for (i = 0; i <= size; i++)', '        total = total + list[i];', '    return total / size;', '}'];
  const text = `<p>(a) What does this fragment print? (4)</p>${code([`int a[${N}] = ${list(vals)};`, 'int i, small = a[0], pos = 0;', `for (i = 1; i < ${N}; i++)`, `    if (a[i] ${le ? '<=' : '<'} small)`, '    {', '        small = a[i];', '        pos = i;', '    }', 'cout << small << " at " << pos << endl;', `for (i = ${N - 1}; i >= 0; i--)`, '    cout << a[i] << " ";'])}<p>(b) This function should return the average of the first <code>size</code> numbers in <code>list</code>. It has two errors. Find them and correct them. What should <code>average(marks, 4)</code> return when marks holds ${marks.join(', ')}? (4)</p>${code(avgSrc)}`;
  return { title: 'Exam · Q4 arrays', exam: { src: 'Mock midterm Q4 · 8 marks · twin of the week 2 lab and HW1', text, parts: [['a', 4], ['b', 4]] }, again: true, fig: '', steps: [
    { part: 'a', ...T('The first line (a) prints:', `0 at ${pos}`, `a[${k}] to a[${N - 1}] are 0, and 0 is smaller than every value given. ${le ? '<= moves on to the last 0.' : '< keeps the first 0.'}`, { line: `(a) ${c(`0 at ${pos}`)}`, diag: [[`${mv} at ${mvp}`, 'a1-init', 'the array ended after the values given; the rest are 0'], [`0 at ${le ? k : N - 1}`, 'a1-tie', le ? '<= kept the first 0; it moves to the last' : '< moved to the last 0; it keeps the first']] }) },
    { part: 'a', ...T('The second line:', rev, 'From the last place down to a[0].', { line: `(a) ${c(rev)}`, diag: [[vals.slice().reverse().join(' '), 'a1-init', 'the zeros were left out']] }) },
    { part: 'b', ...B('(b) Tap the first error and type the corrected line.', avgSrc, 3, ['    for (i = 0; i < size; i++)', '    for (i = 0; i <= size - 1; i++)'], 'i <= size reads list[size], one past the last number.', 'a1-last', '(b) line 4: i < size') },
    { part: 'b', ...B('Now the second error: tap it and type the corrected line.', avgSrc, 5, ['    return (double) total / size;', '    return total / (double) size;', '    return double(total) / size;', '    return (double) total / (double) size;'], 'int / int drops the decimals before the double return type sees them.', 'a1-div', '(b) line 6: (double) total / size') },
    { part: 'b', ...T(`What should ${c('average(marks, 4)')} return?`, t / 4, `${marks.join(' + ')} = ${t}, and ${t} / 4 = ${t / 4}.`, { short: true, line: `(b) returns ${t / 4}`, diag: [[Math.trunc(t / 4), 'a1-div', 'the decimals were dropped']] }) },
  ] };
});

const A1GAPS = {
  'a1-last': { name: 'The last index is size − 1', drill: () => { const n = R(4, 9); return T(`For ${c(`int a[${n}];`)}, what is the last index?`, n - 1, 'Indexes run 0 to size − 1.', { short: true, diag: [[n, 'a1-last', 'the last index were the size']] }); } },
  'a1-init': { name: 'Places left out of { } become 0', drill: () => { const n = R(4, 6), v = R(2, 9), w = R(2, 9); return T(`${c(`int a[${n}] = {${v}, ${w}};`)} What is ${c(`a[${n - 1}]`)}?`, 0, 'Every place left out is 0.', { short: true, diag: [[w, 'a1-init', 'the last value repeated']] }); } },
  'a1-live': { name: 'Each pass sees what the pass before wrote', drill: () => withCode1(LIVE, 0) },
  'a1-tie': { name: '< keeps the first of equal values; <= moves to the last', drill: () => MIN().steps[0] },
  'a1-min0': { name: 'Start the smallest or largest from element 0, not 0', drill: () => MIN().steps[1] },
  'a1-early': { name: 'return -1 goes after the loop, not in an else', drill: () => ABUGS1[1]() },
  'a1-addr': { name: 'An array goes in by address; a single value is a copy', drill: () => PASS().steps[0] },
  'a1-div': { name: 'int / int drops the decimals: cast before dividing', drill: () => { const t = R(10, 40), n = pick([3, 4, 8]); if (t % n === 0) return T(`${c(`int total = ${t + 1}, n = ${n};`)} What does ${c('total / n')} give?`, Math.trunc((t + 1) / n), 'Whole-number division.', { short: true, diag: [[String((t + 1) / n), 'a1-div', 'int / int kept its decimals']] }); return T(`${c(`int total = ${t}, n = ${n};`)} What does ${c('total / n')} give?`, Math.trunc(t / n), 'Whole-number division.', { short: true, diag: [[String(t / n), 'a1-div', 'int / int kept its decimals']] }); } },
  'a1-eq': { name: 'Arrays are not compared or copied with == and =', drill: () => pick([ABUGS1[2], ABUGS1[3]])() },
  'a1-pairs': { name: 'Each pair once: the inner loop starts at i + 1', drill: () => PAIRS().steps[1] },
};
/* a drill from one step, with the activity's figure in the question (fix runs have no figure) */
function withCode1(mk, k) { const a = mk(); const s = a.steps[k]; const f = typeof a.fig === 'function' ? a.fig(k) : a.fig; return { ...s, q: f + s.q }; }
/* MIN, PASS and PAIRS steps refer to code: give the drills their code */
A1GAPS['a1-tie'].drill = () => withCode1(MIN, 0);
A1GAPS['a1-min0'].drill = () => withCode1(MIN, 1);
A1GAPS['a1-addr'].drill = () => withCode1(PASS, 0);
A1GAPS['a1-pairs'].drill = () => withCode1(PAIRS, 1);

const LAB = { key: 'c113arr1lab', title: '1D arrays', acts: [
  ['rules', 'Rules', QUICK_ARR],
  ['init', 'Start values', INIT],
  ['live', 'Each pass sees the last', LIVE],
  ['min', 'Smallest and its place', MIN],
  ['search', 'Search', SEARCH],
  ['pass', 'Arrays go in by address', PASS],
  ['avg', 'Sum and average', AVG],
  ['pairs', 'Neighbours and pairs', PAIRS],
  ['bugs', 'Find the bug', ABUG1],
  ['x4', 'Exam · Q4 arrays', EXQ4],
], gaps: A1GAPS };
