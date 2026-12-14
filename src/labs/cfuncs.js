/* Functions lab (COMP-113, Lecture 2 and the week 1 lab). Each call is a box with its own parameters and locals, his
   method on slides 37–47; a reference parameter is drawn as an arrow to the caller's variable. You type what prints. */
const QUICK_FN = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: 'A prototype is needed…', o: ['only when the definition comes after the call', 'for every function, main too', 'never in C++'], w: 'It tells the compiler the name, parameter types and return type before the call (slides 6–8).' },
  { q: `${c('void fun(int x)')} changes x. In the caller…`, o: ['nothing changes: x was a copy', 'the variable changes', 'it does not compile'], w: 'By value is the default (slide 53).' },
  { q: `${c('void fun(int &x)')} changes x. In the caller…`, o: ['the variable changes: x is another name for it', 'nothing changes', 'only if it returns x'], w: 'The & makes x a reference (slide 57).' },
  { q: `With ${c('void swap(int &a, int &b)')}, the call is…`, o: [c('swap(x, y);'), c('swap(&x, &y);'), c('swap(int &x, int &y);')], w: 'The & goes in the header; the call looks the same as by value.' },
  { q: 'Defaults go on…', o: ['the rightmost parameters, in the prototype', 'the leftmost parameters', 'any parameter, in the definition'], w: 'Once one has a default, every one to its right needs one (slide 28).' },
  { q: `${c('return x;')} in the middle of a function…`, o: ['ends the function at once', 'saves x and carries on', 'only ends the loop it is in'], w: 'Nothing after it runs (slide 33).' },
  { q: 'A local and a global share a name. Inside the function the name means…', o: ['the local; the global is hidden, not changed', 'the global', 'a compile error'], w: 'Slide 16.' },
  { q: `${c('int f(double x)')} returns ${c('x / 2')} with x = 7. It gives…`, o: ['3', '3.5', '4'], w: 'The value is turned into the return type, int: the .5 goes.' },
] });

/* a call box: name, then rows [[param, value, note]] */
const cbox = (name, rows, { hi = false } = {}) => sbox(name, 'call', rows.map(([p, v, ch]) => [p, v, ch]), { hi });

/* ---- by value or by reference ---- */
const REF = () => retry(() => {
  const p = R(1, 9), q = R(1, 9), A = R(2, 9), B = R(10, 20), g0 = R(0, 3);
  if (p === q) return null;
  const src = [`int g = ${g0};`, '', 'void change(int a, int &b)', '{', `    a = a + ${A};`, `    b = b + ${B};`, '    g = g + 1;', '}', '', 'int main()', '{', `    int p = ${p}, q = ${q};`, '    change(p, q);', '    cout << p << " " << q << " " << g << endl;', '}'];
  const ans = `${p} ${q + B} ${g0 + 1}`;
  const steps = [
    T(`Inside ${c('change(p, q)')}, after ${c(`a = a + ${A};`)}, what is ${c('a')}?`, p + A, `a starts as a copy of p, ${p}.`, { short: true }),
    T(`And ${c('p')} in main, at that moment?`, p, 'a is a copy. p is untouched.', { short: true, diag: [[p + A, 'fn-ref', 'a were another name for p; without & it is a copy']] }),
    T(`After ${c(`b = b + ${B};`)}, what is ${c('q')} in main?`, q + B, 'b is another name for q: the & draws the arrow.', { short: true, diag: [[q, 'fn-ref', 'b were a copy; the & makes it q']] }),
    T('What does main print?', ans, 'p kept its value, q got the change through b, and g is global so everyone sees the +1.', { line: `prints ${c(ans)}`, diag: [[`${p + A} ${q + B} ${g0 + 1}`, 'fn-ref', 'a were a reference too'], [`${p} ${q} ${g0 + 1}`, 'fn-ref', 'b were a copy'], [`${p} ${q + B} ${g0}`, 'fn-global', 'g were local to change; it is global, so main sees it']] }),
  ];
  const fig = (k) => two(code(src, k < 3 ? [4, 4, 5][k] : 13), `<div class="cs-lbl">Call boxes</div>` + (k < 3 ? cbox('change', [['a (copy of p)', String(k >= 1 ? p + A : p), k === 1], ['b → q', '(arrow)']], { hi: true }) : '') + cbox('main', [['p', String(p)], ['q', String(k >= 3 ? q + B : q), k === 3]]) + cbox('global', [['g', String(k >= 3 ? g0 + 1 : g0)]]));
  return { title: 'By value or by reference', again: true, fig, steps };
});

/* ---- swap ---- */
const SWAP = () => retry(() => {
  const x = R(1, 9), y = R(10, 19), ref = pick([true, false]);
  const src = [`void swap(int ${ref ? '&' : ''}a, int ${ref ? '&' : ''}b)`, '{', '    int temp = a;', '    a = b;', '    b = temp;', '}', '', `int x = ${x}, y = ${y};`, 'swap(x, y);', 'cout << x << " " << y << endl;'];
  const ans = ref ? `${y} ${x}` : `${x} ${y}`;
  return { title: 'swap', again: true, fig: code(src), steps: [
    T('What prints?', ans, ref ? 'a and b are x and y: they swap.' : 'a and b are copies: the copies swap, x and y do not (slides 55–56).', { line: `prints ${c(ans)}`, diag: [[ref ? `${x} ${y}` : `${y} ${x}`, 'fn-ref', ref ? 'a and b were copies; the & makes them x and y' : 'a and b were x and y; without & they are copies']] }),
    T(`How many ${c('temp')} variables exist once main is back?`, 0, 'temp is local to swap: it goes when swap returns.', { short: true, diag: [[1, 'fn-local', 'a local outlived its function']] }),
  ] };
});

/* ---- a local with the global's name ---- */
const SCOPE = () => retry(() => {
  const G = R(1, 9), L = R(10, 20), d = R(2, 5);
  const src = [`int x = ${G};`, '', 'void f()', '{', `    int x = ${L};`, `    x = x + ${d};`, '    cout << x << " ";', '}', '', 'void h()', '{', `    x = x * 2;`, '}', '', 'int main()', '{', '    f();', '    cout << x << " ";', '    h();', '    cout << x << endl;', '}'];
  const ans = `${L + d} ${G} ${G * 2}`;
  return { title: 'Local or global', again: true, fig: code(src), steps: [
    T(`What does ${c('f()')} print?`, L + d, `Inside f, x means f's own local, ${L}.`, { short: true, diag: [[G + d, 'fn-local', 'f used the global; its own x hides it']] }),
    T('Then main prints the global x. Which value?', G, "f changed only its local. The global is hidden in f, not changed.", { short: true, diag: [[L + d, 'fn-local', "f's local x were the global"]] }),
    T('The whole line main prints:', ans, 'h has no local x, so x there is the global: it doubles.', { line: `prints ${c(ans)}`, diag: [[`${L + d} ${L + d} ${(L + d) * 2}`, 'fn-local', "f's local x were the global"], [`${L + d} ${G} ${G}`, 'fn-global', 'h changed a copy; a global is the same variable everywhere']] }),
  ] };
});

/* ---- calls inside calls ---- */
const NESTC = () => retry(() => {
  const p = R(2, 6), k = R(1, 3), m = pick([2, 3]);
  const tw = (v) => v * m; const q = tw(p) + tw(tw(k));
  const src = ['int times(int x)', '{', `    x = x * ${m};`, '    return x;', '}', '', `int p = ${p}, q;`, `q = times(p) + times(times(${k}));`, 'cout << p << " " << q << endl;'];
  return { title: 'Calls inside calls', again: true, fig: code(src), steps: [
    T(`${c(`times(${k})`)} returns…`, tw(k), `${k} × ${m}.`, { short: true }),
    T(`So ${c(`times(times(${k}))`)} is…`, tw(tw(k)), `Inside out: times(${tw(k)}).`, { short: true, diag: [[tw(k), 'fn-inside', 'the outer call were skipped']] }),
    T('What prints?', `${p} ${q}`, `x is a copy: p stays ${p}. q = ${tw(p)} + ${tw(tw(k))}.`, { line: `prints ${c(`${p} ${q}`)}`, diag: [[`${tw(p)} ${q}`, 'fn-ref', 'x = x * ' + m + ' changed p; x is a copy']] }),
  ] };
});

/* ---- return: ends the function, value turned into the return type ---- */
const RET = () => retry(() => {
  const n = R(5, 15), a = R(2, 9) * 2 + 1, cut = R(6, 12);
  const src = ['int half(double x)', '{', '    return x / 2;', '}', '', 'int check(int n)', '{', `    if (n > ${cut})`, '        return 1;', '    return 2;', '    cout << "end";', '}', '', `cout << half(${a}) << " " << check(${n}) << endl;`];
  const ans = `${Math.trunc(a / 2)} ${n > cut ? 1 : 2}`;
  return { title: 'return', again: true, fig: code(src), steps: [
    T(`${c(`half(${a})`)} gives…`, Math.trunc(a / 2), `${a} / 2 = ${a / 2} as a double, then turned into the return type int.`, { short: true, diag: [[String(a / 2), 'fn-return', 'the value kept its decimals; it becomes an int on return']] }),
    T(`${c(`check(${n})`)} gives…`, n > cut ? 1 : 2, n > cut ? `${n} > ${cut}: return 1 ends it.` : `${n} > ${cut} is false, so return 2.`, { short: true }),
    T('So the whole line:', ans, 'The cout << "end" after return 2 never runs.', { line: `prints ${c(ans)}`, diag: [[`${ans}end`, 'fn-return', 'code after a return still ran'], [`${a / 2} ${n > cut ? 1 : 2}`, 'fn-return', 'the return value kept its decimals']] }),
  ] };
});

/* ---- default parameters ---- */
const DEF = () => retry(() => {
  const d = R(2, 4), n2 = R(4, 6), ch = pick(['*', '#', '+']);
  const src = [`void row(char c, int n = ${d});`, '', 'void row(char c, int n)', '{', '    for (int i = 1; i <= n; i++)', '        cout << c;', '    cout << endl;', '}', '', `row('${ch}');`, `row('-', ${n2});`, "row('=', 0);", "row('o');"];
  const ans = [ch.repeat(d), '-'.repeat(n2), '', 'o'.repeat(d)].join('\n');
  const x = R(5, 9), y = R(10, 15);
  return { title: 'Default parameters', again: true, fig: code(src), steps: [
    T('Type exactly what the four calls print, one line each (an empty line too).', ans, `A missing n takes the default, ${d}. row('=', 0) prints only the endl.`, { line: `<pre class="cs-code">${esc(ans || ' ')}</pre>`, diag: [[[ch.repeat(d), '-'.repeat(n2), 'o'.repeat(d)].join('\n'), 'fn-default', "row('=', 0) printed nothing at all; it still prints the endl"], [['', '-'.repeat(n2), '', ''].join('\n'), 'fn-default', 'a missing n were 0; it takes the default']] }),
    T(`Now ${c('void f(int a = 1, int b = 2, int c = 3);')} prints a, b and c. What does ${c(`f(${x}, ${y});`)} print, as ${c('a b c')}?`, `${x} ${y} 3`, 'Arguments fill from the left; the missing one on the right takes its default.', { diag: [[`1 ${x} ${y}`, 'fn-default', 'the arguments filled from the right']] }),
  ] };
});

/* ---- Find the bug ---- */
const FBUGS = [
  () => B('swap should swap x and y in main. One line is wrong.', ['void swap(int a, int b)', '{', '    int temp = a;', '    a = b;', '    b = temp;', '}'], 0, ['void swap(int &a, int &b)'], 'Without & swap works on copies (slides 55–58).', 'fn-ref'),
  () => B('This does not compile. One line is wrong.', ['void f(int a = 1, int b);', '', 'int main()', '{', '    f(5, 6);', '}'], 0, ['void f(int a = 1, int b = 2);', 'void f(int a, int b = 2);', 'void f(int a, int b);'], 'A default needs defaults on every parameter to its right (slide 28).', 'fn-default'),
  () => B('This does not compile. One line is wrong.', ['int add(int, int);', '', 'int main()', '{', '    cout << add(2, 3);', '}', '', 'double add(int a, int b)', '{', '    return a + b;', '}'], 7, ['int add(int a, int b)'], 'The definition must match the prototype (slide 8).', 'fn-proto'),
  () => B('This function should say whether n is even. One line is wrong.', ['int isEven(int n)', '{', '    if (n % 2 == 0)', '        return 1;', '    else', '        cout << "odd";', '}'], 5, ['        return 0;'], 'A function with a return type must return a value on every path (slide 59).', 'fn-return'),
  () => B('This does not compile. One line is wrong.', ['void show(int n)', '{', '    cout << n << endl;', '}', '', 'int main()', '{', '    int r = show(4);', '}'], 7, ['    show(4);'], 'A void call hands nothing back: it stands on its own line.', 'fn-return'),
  () => B('This does not compile. One line is wrong.', ['void addOne(int &x)', '{', '    x = x + 1;', '}', '', 'int main()', '{', '    int a = 4;', '    addOne(5);', '}'], 8, ['    addOne(a);'], 'A reference parameter needs a variable, not a number.', 'fn-ref'),
  () => B('This does not compile. One line is wrong.', ['void count()', '{', '    int total = 10;', '}', '', 'int main()', '{', '    count();', '    cout << total;', '}'], 8, ['    // total only exists inside count', ''], 'total is local to count: main cannot see it (slides 12–15). Remove the line, or return the value.', 'fn-local'),
];
const FBUG = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(FBUGS).slice(0, 4).map((f) => f()) });

/* ---- exam problem: mock midterm Question 3 (twin of slides 14–18, 33–35, 54–58) ---- */
const EXQ3 = () => retry(() => {
  const g0 = R(0, 2), p = R(2, 5), q = R(6, 9), A = 10, m = 2;
  const tw = (v) => v * m;
  // change(p, q): a copy of p, b is q; then change(q, p)
  let P = p, Q = q, G = g0; Q += A; G++; const l1 = `${P} ${Q} ${G}`; P += A; G++; const l2 = `${P} ${Q} ${G}`; const Q3 = tw(P) + tw(tw(1)); const l3 = `${P} ${Q3}`;
  const text = `<p>(a) What does this program print? (6)</p>${code([`int g = ${g0};`, '', 'void change(int a, int &b)', '{', '    a = a + 10;', '    b = b + 10;', '    g = g + 1;', '}', '', 'int twice(int x)', '{', '    x = x * 2;', '    return x;', '}', '', 'int main()', '{', `    int p = ${p}, q = ${q};`, '    change(p, q);', '    cout << p << " " << q << " " << g << endl;', '    change(q, p);', '    cout << p << " " << q << " " << g << endl;', '    q = twice(p) + twice(twice(1));', '    cout << p << " " << q << endl;', '}'])}<p>(b) Write <code>minMax</code>: it takes three ints and hands back the smallest and the largest. It returns nothing. Header, and a call for 7, 2 and 9. (5)</p>`;
  return { title: 'Exam · Q3 functions', exam: { src: 'Mock midterm Q3 · 11 marks · twin of slides 14–18, 33–35, 54–58', text, parts: [['a', 6], ['b', 5]] }, again: true, fig: '', steps: [
    { part: 'a', ...T('The first line:', l1, 'a is a copy of p, b is q, g is global.', { line: `(a) ${c(l1)}`, diag: [[`${p + A} ${q + A} ${g0 + 1}`, 'fn-ref', 'a were a reference too'], [`${p} ${q} ${g0 + 1}`, 'fn-ref', 'b were a copy']] }) },
    { part: 'a', ...T(`The second line, after ${c('change(q, p)')}:`, l2, 'Now b is p, so p changes; q goes in as a copy.', { line: `(a) ${c(l2)}`, diag: [[`${p} ${q + 2 * A} ${g0 + 2}`, 'fn-ref', 'the reference followed the name b to q; it follows the argument, p']] }) },
    { part: 'a', ...T('The third line:', l3, `twice(${P}) + twice(twice(1)) = ${tw(P)} + ${tw(tw(1))}; x is a copy so p is unchanged.`, { line: `(a) ${c(l3)}`, diag: [[`${tw(P)} ${Q3}`, 'fn-ref', 'twice changed p; x is a copy']] }) },
    { part: 'b', ...T('Type the header of minMax (any parameter names).', 'void minMax(int a, int b, int c, int &small, int &large)', 'Two results come back through two reference parameters; the return type is void.', { code: true, re: '^voidminMax\\(int\\w+,int\\w+,int\\w+,int&\\w+,int&\\w+\\);?$', line: `(b) ${c('void minMax(int a, int b, int c, int &small, int &large)')}`, diag: [['int minMax(int a, int b, int c)', 'fn-ref', 'one return value could carry two results'], ['void minMax(int a, int b, int c, int small, int large)', 'fn-ref', 'small and large came back without &']] }) },
    { part: 'b', ...T('Type the call for 7, 2 and 9, with variables s and l for the results.', 'minMax(7, 2, 9, s, l);', 'Pass the variables; the & is only in the header.', { code: true, re: '^minMax\\(7,2,9,s,l\\);?$', line: `(b) ${c('minMax(7, 2, 9, s, l);')}`, diag: [['minMax(7, 2, 9, &s, &l);', 'fn-ref', 'the call needed &; that is for pointers, not references']] }) },
  ] };
});

/* a drill from one step of an activity, with that activity's code put in the question (fix runs have no figure) */
const withCode = (mk, k) => { const a = mk(); const s = a.steps[k]; return { ...s, q: a.fig + s.q }; };

const FGAPS = {
  'fn-ref': { name: 'Without & a parameter is a copy; with & it is the caller\'s variable', drill: () => { const v = R(1, 9), d = R(2, 9), ref = pick([true, false]); return T(code([`void bump(int ${ref ? '&' : ''}n)`, '{', `    n = n + ${d};`, '}', '', `int k = ${v};`, 'bump(k);', 'cout << k;']) + 'What prints?', ref ? v + d : v, ref ? 'With & n is k.' : 'Without & n is a copy.', { short: true, diag: [[ref ? v : v + d, 'fn-ref', ref ? 'n were a copy' : 'n were k']] }); } },
  'fn-global': { name: 'A global is one variable that every function sees', drill: () => { const g = R(1, 5); return T(code([`int count = ${g};`, '', 'void tick()', '{', '    count++;', '}', '', 'tick();', 'tick();', 'cout << count;']) + 'What prints?', g + 2, 'Both calls change the one global.', { short: true, diag: [[g, 'fn-global', 'tick changed a copy of the global']] }); } },
  'fn-local': { name: 'A local with the global\'s name hides it, and dies with its function', drill: () => withCode(SCOPE, 1) },
  'fn-inside': { name: 'Nested calls work from the inside out', drill: () => withCode(NESTC, 1) },
  'fn-return': { name: 'return ends the function and turns the value into the return type', drill: () => withCode(RET, 0) },
  'fn-default': { name: 'Defaults sit on the right; missing arguments come off the right', drill: () => DEF().steps[1] },
  'fn-proto': { name: 'The prototype must match the definition', drill: () => FBUGS[2]() },
};

const LAB = { key: 'c113fnlab', title: 'Functions', acts: [
  ['rules', 'Rules', QUICK_FN],
  ['ref', 'By value or by reference', REF],
  ['swap', 'swap', SWAP],
  ['scope', 'Local or global', SCOPE],
  ['nest', 'Calls inside calls', NESTC],
  ['ret', 'return', RET],
  ['def', 'Default parameters', DEF],
  ['bugs', 'Find the bug', FBUG],
  ['x3', 'Exam · Q3 functions', EXQ3],
], gaps: FGAPS };
