/* Recursion lab (COMP-113, Lecture 8 and the week 8 lab). Every answer is worked out by running the same rule in JS,
   so new numbers never need a new key. The stack is drawn as glass frames: newest on top, a returned frame fades. */
const QUICK_REC = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: 'A recursive function needs a base case. That is…', o: ['a case it solves without calling itself', 'the first call, from main', 'the largest value of n'], w: 'Rule 1 (slide 12): some case must be solved with no call.' },
  { q: 'Rule 2, progress, means every call…', o: ['moves closer to the base case', 'prints something', 'returns a bigger value'], w: 'Slide 12. Bad(n / 3 + 1) with n = 1 calls Bad(1) again forever.' },
  { q: 'With no base case, the program…', o: ['crashes when the stack fills', 'hangs quietly forever', 'returns 0'], w: 'Every call waits for another call. The stack runs out and it crashes (slide 13).' },
  { q: 'Each call of a recursive function has…', o: ['its own n and its own locals', 'one n shared by every call', 'no locals at all'], w: 'Every call gets a new frame on the stack (slide 11).' },
  { q: 'The stack is…', o: ['last in, first out', 'first in, first out', 'sorted by n'], w: 'The newest call finishes first.' },
  { q: `A ${c('cout')} BEFORE the recursive call runs…`, o: ['on the way down', 'on the way back up', 'only once'], w: 'Triangle prints its row first (slide 20).' },
  { q: `A ${c('cout')} AFTER the recursive call runs…`, o: ['on the way back up, in reverse order', 'on the way down', 'never'], w: 'This is how Rev() prints the numbers backwards (slides 29–30).' },
  { q: `${c('return fibonacci(n - 1) + fibonacci(n - 2);')} makes the calls into…`, o: ['a tree, left call first', 'a single line', 'a loop'], w: 'Two calls per call. The same values are worked out again and again (slide 34).' },
  { q: `On a C-string, ${c('word + 1')} is…`, o: ['the same word without its first letter', 'the next word', "word[0] + 1, a letter code"], w: 'It is the address of the second letter (Lecture 6).' },
  { q: `${c('1 / i')} with ${c('int i')} and i = 2 gives…`, o: ['0', '0.5', '1'], w: 'Integer division. Write 1.0 / i (week 8 lab).' },
] });

/* ---- down the page, back up: the stack for one return rule ---- */
const RULES = [
  () => { const A = pick([2, 3]), C = pick([-1, 1, 2]), B = R(1, 3);
    return { f: 'p', base: 0, B, src: [`int p(int n)`, `{`, `    if (n == 0)`, `        return ${B};`, `    else`, `        return p(n - 1) * ${A} ${C < 0 ? '-' : '+'} ${Math.abs(C)};`, `}`],
      step: (v) => v * A + C, show: (k) => `p(${k - 1}) * ${A} ${C < 0 ? '-' : '+'} ${Math.abs(C)}`, wrong: (v) => [v * A, v + C, (v + C) * A, v * A - C] }; },
  () => ({ f: 'sum', base: 0, B: 0, src: ['int sum(int n)', '{', '    if (n == 0)', '        return 0;', '    else', '        return n + sum(n - 1);', '}'],
    step: (v, k) => k + v, show: (k) => `${k} + sum(${k - 1})`, wrong: (v, k) => [v, k, k + v + 1, k * v] }),
  () => { const A = pick([2, 3]), B = R(1, 4);
    return { f: 'f', base: 1, B, src: ['int f(int n)', '{', '    if (n == 1)', `        return ${B};`, '    else', `        return ${A} * f(n - 1) + n;`, '}'],
      step: (v, k) => A * v + k, show: (k) => `${A} * f(${k - 1}) + ${k}`, wrong: (v, k) => [A * v, A * (v + k), v + k, A * v + k - 1] }; },
];
const STACK = () => retry(() => {
  const r = pick(RULES)(); const n = r.base + R(3, 4); const F = r.f;
  const vals = { [r.base]: r.B }; for (let k = r.base + 1; k <= n; k++) vals[k] = r.step(vals[k - 1], k);
  if (Object.values(vals).some((v) => Math.abs(v) > 999)) return null;
  const D = n - r.base; const steps = [];
  for (let k = n; k > r.base; k--) steps.push({ q: `${c(F + '(' + k + ')')} is not the base case. What does it call?`, o: [c(`${F}(${k - 1})`), c(`${F}(${k})`), c(`${F}(${k + 1})`)], w: `Progress: each call is one closer to ${c(F + '(' + r.base + ')')}. ${c(F + '(' + k + ')')} waits on that line.`, line: `${F}(${k}) = ${esc(r.show(k))}` });
  steps.push({ q: `${c(F + '(' + r.base + ')')} is the base case. It returns…`, o: opts(String(r.B), [String(r.step(r.B, r.base + 1)), '0', '1', String(r.B + 1)], 3), w: 'Nothing waits any more. Now the values travel back up.', line: `<b>${F}(${r.base}) = ${r.B}</b>` });
  for (let k = r.base + 1; k <= n; k++) {
    const v = vals[k - 1];
    if (v === vals[k]) return null;
    steps.push(T(`${c(F + '(' + (k - 1) + ')')} returned ${v}. So ${c(F + '(' + k + ')')} returns…`, vals[k], `${esc(r.show(k))} with ${F}(${k - 1}) = ${v} gives ${vals[k]}.`, { short: true, line: `${F}(${k}) = <b>${vals[k]}</b>`, diag: [[v, 'rec-wait', `${F}(${k}) handed back the inner value without finishing its own line`]] }));
  }
  steps.push(T(`How many calls of ${c(F)} were made in all?`, D + 1, `${F}(${n}) down to ${F}(${r.base}): ${D + 1} calls. At the base case ${D} of them were waiting.`, { short: true, diag: [[D, 'rec-base', 'the base-case call is left out: it is a call too']] }));
  const fig = (i) => { // the state after i answers
    const frames = [];
    const deep = Math.min(i, D);
    for (let j = 0; j <= deep; j++) { const k = n - j; frames.push({ call: `${F}(${k})`, note: k === r.base ? 'base case' : 'waits: ' + r.show(k) }); }
    const back = i - D; // answers given since the base case was reached
    for (let u = 0; u < back && u < frames.length; u++) { const fr = frames[frames.length - 1 - u]; fr.ret = vals[n - (frames.length - 1 - u)]; }
    const cur = i < D ? 5 : i === D ? 3 : -1;
    return two(code(r.src, cur), stack(frames));
  };
  return { title: 'Down and back up', again: true, fig, steps };
});

/* ---- output before or after the call ---- */
const ORDER = () => retry(() => {
  const n = R(3, 6), d = pick([1, 1, 2]); const kind = pick(['before', 'after', 'both']);
  const src = kind === 'both'
    ? ['void f(int n)', '{', '    cout << n << " ";', `    if (n > ${d})`, '    {', `        f(n - ${d});`, '        cout << n << " ";', '    }', '}']
    : kind === 'before'
      ? ['void f(int n)', '{', '    if (n > 0)', '    {', '        cout << n << " ";', `        f(n - ${d});`, '    }', '}']
      : ['void f(int n)', '{', '    if (n > 0)', '    {', `        f(n - ${d});`, '        cout << n << " ";', '    }', '}'];
  const toks = [];
  const run = (k) => { if (kind === 'both') { toks.push(k); if (k > d) { run(k - d); toks.push(k); } } else if (k > 0) { if (kind === 'before') toks.push(k); run(k - d); if (kind === 'after') toks.push(k); } };
  run(n);
  const calls = []; for (let k = n; kind === 'both' ? true : k > 0; k -= d) { calls.push(k); if (kind === 'both' && k <= d) break; }
  const last = kind === 'both' ? calls[calls.length - 1] : calls[calls.length - 1] - d; // the call that does nothing more
  const s = toks.join(' ') + ' ';
  const down = calls.join(' ') + ' ', up = calls.slice().reverse().join(' ') + ' ';
  const wrongs = kind === 'both' ? [down, down + calls.slice(0, -1).reverse().join(' ') + ' ' + calls[calls.length - 1] + ' ', up + down] : kind === 'before' ? [up, down + up] : [down, up + down];
  const why = kind === 'both' ? ['each call prints only once', 'the last call prints again on the way back', 'it prints back up, then down'] : kind === 'before' ? ['the cout ran on the way back up', 'every number printed twice'] : ['the cout ran on the way down', 'every number printed twice'];
  const diag = wrongs.map((x, j) => [x, 'rec-order', why[j]]);
  const steps = [
    { q: `The ${c('cout')} sits…`, o: kind === 'both' ? ['before AND after the call', 'only before the call', 'only after the call'] : kind === 'before' ? ['before the call: it runs on the way down', 'after the call: it runs on the way back up'] : ['after the call: it runs on the way back up', 'before the call: it runs on the way down'], w: kind === 'both' ? 'Once on the way down, and again on the way up for every call that made a call.' : kind === 'before' ? 'Each call prints, then calls. The numbers come out in calling order.' : 'Each call waits for the inner call to finish, then prints. Reverse order.' },
    T(`Which call is the last, the one that calls nothing? Type the call.`, `f(${last})`, kind === 'both' ? `f(${last}) prints, but ${last} > ${d} is false, so it calls nothing.` : `f(${last}) fails ${c('n > 0')} and does nothing.`, { short: true, code: true, diag: [[`f(${last + d})`, 'rec-base', `the call that fails the test is not counted as a call`]] }),
    T(`What does ${c(`f(${n});`)} print?`, s, kind === 'both' ? `Down: ${down.trim()}. Back up, every call but the last prints again: ${calls.slice(0, -1).reverse().join(' ')}.` : `${toks.length} numbers, ${kind === 'before' ? 'in calling order' : 'in reverse calling order'}.`, { diag, line: `prints ${c(s)}` }),
  ];
  const fig = (i) => code(src) + (i === steps.length ? out(s) : out('', `f(${n}); prints`));
  return { title: 'Before or after the call', again: true, fig, steps };
});

/* ---- Rev(): reading numbers, printing them back ---- */
const REV = () => retry(() => {
  const k = R(2, 4); const xs = shuffle(sample(range(2, 19), k));
  const both = pick([true, false]);
  const src = ['void Rev()', '{', '    int i;', '    cin >> i;', '    if (i != -1)', '    {', ...(both ? ['        cout << i << " ";'] : []), '        Rev();', '        cout << i << " ";', '    }', '}'];
  const s = (both ? xs.join(' ') + ' ' : '') + xs.slice().reverse().join(' ') + ' ';
  const typed = xs.concat([-1]).join(', ');
  const fwd = (both ? xs.join(' ') + ' ' : '') + xs.join(' ') + ' ';
  const steps = [
    T(`The user types ${typed}. What does ${c('Rev();')} print?`, s, both ? 'Each number on the way down, then again backwards on the way up.' : 'Nothing prints on the way down. Each call prints its own i on the way back up, newest first.', { line: `prints ${c(s)}`, diag: [[fwd, 'rec-order', 'the cout after the call ran on the way down'], [xs.join(' ') + ' ', 'rec-order', 'the cout after the call ran on the way down'], [xs.slice().reverse().join(' ') + ' -1 ', 'rec-base', 'the call that read -1 printed it, but its test fails']] }),
    T('When the user has just typed the -1, how many calls of Rev exist?', k + 1, `One per number typed, ${k}, plus the call that read the -1.`, { short: true, diag: [[k, 'rec-base', 'the call that read the -1 is left out: it is a call too']] }),
    T('And how many copies of i?', k + 1, 'Every call has its own i. That is why each one still knows its number on the way back.', { short: true, diag: [[1, 'rec-own', 'all the calls shared one i']] }),
    { q: 'What does it print if the very first number is -1?', o: ['nothing', c('-1 '), 'it never stops'], w: 'The first call reads -1, the test fails, it returns.' },
  ];
  const fig = (i) => { const frames = i === 0 ? [] : xs.map((x) => ({ call: 'Rev()', note: `i = ${x}` })).concat([{ call: 'Rev()', note: 'i = -1, returns' }]); return two(code(src), (i ? stack(frames, 'When -1 is typed') : out('', `types ${typed}`)) + (i ? out(s) : '')); };
  return { title: 'Rev(): backwards', again: true, fig, steps };
});

/* ---- Fibonacci: the tree ---- */
const FIB = () => {
  const n = pick([4, 5]); let calls = 0; const cnt = {};
  const f = (k) => { calls++; cnt[k] = (cnt[k] || 0) + 1; return k < 2 ? k : f(k - 1) + f(k - 2); };
  const val = f(n);
  // the tree, laid out by leaves
  const nodes = []; let leaf = 0;
  const lay = (k, depth) => { const me = { k, depth, kids: [] }; nodes.push(me); if (k >= 2) { me.kids = [lay(k - 1, depth + 1), lay(k - 2, depth + 1)]; me.x = (me.kids[0].x + me.kids[1].x) / 2; } else { me.x = leaf++; } return me; };
  const root = lay(n, 0); const W = Math.max(leaf - 1, 1); const maxD = Math.max(...nodes.map((d) => d.depth));
  const X = (x) => 18 + (x / W) * 304, Y = (d) => 18 + (d / maxD) * 150;
  const tree = (hi) => { let s = `<svg viewBox="0 0 340 190" role="img" aria-label="The tree of calls for fibonacci(${n})">`;
    for (const d of nodes) for (const k of d.kids) s += `<path d="M${X(d.x)} ${Y(d.depth)}L${X(k.x)} ${Y(k.depth)}" stroke="#B9C6EE" stroke-width="1.5"/>`;
    for (const d of nodes) { const on = hi !== null && d.k === hi; s += `<circle cx="${X(d.x)}" cy="${Y(d.depth)}" r="11" fill="${on ? 'url(#gbeadOn)' : 'url(#gbead)'}" stroke="#1F4FE0" stroke-opacity=".5" filter="url(#gsh)"/><text x="${X(d.x)}" y="${Y(d.depth) + 4.5}" text-anchor="middle" font-size="12" fill="${on ? '#fff' : 'var(--ink)'}">${d.k}</text>`; }
    return s + '</svg>'; };
  const src = ['long fibonacci(long n)', '{', '    if (n == 0 || n == 1)', '        return n;', '    else', '        return fibonacci(n - 1) + fibonacci(n - 2);', '}'];
  const steps = [
    { q: `${c(`fibonacci(${n})`)} calls two things. Which runs first?`, o: [c(`fibonacci(${n - 1})`), c(`fibonacci(${n - 2})`), 'both at once'], w: 'Left call first: it runs all the way down before the right one starts.' },
    { q: 'How many base cases does it have?', o: ['two: n == 0 and n == 1', 'one: n == 0', 'none'], w: 'Each call asks for n − 1 and n − 2, so it needs two places to stop.' },
    T(`What does ${c(`fibonacci(${n})`)} return?`, val, `0, 1, 1, 2, 3, 5: fibonacci(${n}) = ${val}.`, { short: true, line: `fibonacci(${n}) = <b>${val}</b>`, diag: [[n + 1, 'rec-tree', 'it counted calls down a single line instead of adding the two branches']] }),
    T('How many calls are made in all (count every circle)?', calls, `${calls} circles in the tree.`, { short: true, line: `${calls} calls`, diag: [[n + 1, 'rec-tree', 'each call made only one call, a line instead of a tree']] }),
    T(`How many times is ${c('fibonacci(2)')} worked out?`, cnt[2], 'The same value again and again: why it is slow (slide 34).', { short: true, line: `fibonacci(2) worked out ${cnt[2]} times`, diag: [[1, 'rec-tree', 'you assume a value worked out once is remembered; every call starts again']] }),
  ];
  const fig = (i) => code(src) + tree(i >= 4 ? 2 : null);
  return { title: 'Fibonacci: the tree', fig, steps };
};

/* ---- recursion on a C-string: countChar(word + 1, ch) ---- */
const WORDS = ['banana', 'letter', 'coffee', 'river', 'array', 'pepper', 'stack', 'mammal', 'canal', 'level'];
const STRREC = () => retry(() => {
  const w = pick(WORDS); const letters = [...new Set(w)].filter((x) => w.split(x).length > 2); if (!letters.length) return null;
  const ch = pick(letters); const total = w.split(ch).length - 1;
  const src = ['int countChar(char word[], char ch)', '{', "    if (word[0] == '\\0')", '        return 0;', '    else if (word[0] == ch)', '        return 1 + countChar(word + 1, ch);', '    else', '        return countChar(word + 1, ch);', '}'];
  const steps = [...w].map((x, i) => ({
    q: `${c('word[0]')} is ${c(`'${x}'`)}. This call returns…`, o: x === ch ? [c(`1 + countChar(word + 1, '${ch}')`), c(`countChar(word + 1, '${ch}')`), c('1')] : [c(`countChar(word + 1, '${ch}')`), c(`1 + countChar(word + 1, '${ch}')`), c('0')],
    w: x === ch ? 'A match: one, plus whatever the rest of the word holds.' : 'No match: just the count in the rest of the word.', line: `"${w.slice(i)}": ${x === ch ? '1 + ' : ''}count("${w.slice(i + 1)}")`,
  }));
  steps.push({ q: `${c('word[0]')} is ${c("'\\0'")}: the word is empty. It returns…`, o: ['0', '1', c('countChar(word + 1, ch)')], w: 'The base case. Now the 1s add up on the way back.', line: '"": 0' });
  steps.push(T(`So ${c(`countChar("${w}", '${ch}')`)} returns…`, total, `${total} times ${c(`'${ch}'`)}, and ${w.length + 1} calls in all, one per letter plus the empty word.`, { short: true, line: `<b>${total}</b>`, diag: [[w.length, 'rec-wait', 'every call added 1, match or not']] }));
  const fig = (i) => code(src, i < w.length ? 4 : i === w.length ? 2 : -1) + `<div class="cs-lbl">${c('word')} in this call</div>` + chars(w, { at: Math.min(i, w.length), name: w });
  return { title: 'Recursion on a C-string', again: true, fig, steps };
});

/* ---- Find the bug: tap the wrong line, type it fixed (from the confusions log and his slides 13, 16) ---- */
const LET = ['a', 'e', 'n', 'p', 'r', 's'];
const RBUGS = [
  () => { const ch = pick(LET); return B(`${c('countChar')} should count the ${c(`'${ch}'`)}s in a word. One line is wrong.`, ['int countChar(char word[], char ch)', '{', '    if (word[0] == "\\0")', '        return 0;', '    else if (word[0] == ch)', '        return 1 + countChar(word + 1, ch);', '    else', '        return countChar(word + 1, ch);', '}'], 2, ["    if (word[0] == '\\0')"], `${c('"\\0"')} is a string, an address. The end mark is the char ${c("'\\0'")}, in single quotes.`, 'str-nul'); },
  () => B(`${c('countChar')} gives garbage for words with no match. One line is wrong.`, ['int countChar(char word[], char ch)', '{', "    if (word[0] == '\\0')", '        return 0;', '    else if (word[0] == ch)', '        return 1 + countChar(word + 1, ch);', '    else', '        countChar(word + 1, ch);', '}'], 7, ['        return countChar(word + 1, ch);'], 'The value of the inner call is thrown away. Without return the function falls off the end.', 'rec-return'),
  () => { const k = pick(['sum', 'total', 'add']); return B(`${c(k + '(n)')} should return 1 + 2 + … + n. It never stops. One line is wrong.`, [`int ${k}(int n)`, '{', '    if (n == 0)', '        return 0;', '    else', `        return n + ${k}(n);`, '}'], 5, [`        return n + ${k}(n - 1);`], 'No progress: the call must move towards the base case, n − 1 (rule 2, slide 12).', 'rec-base'); },
  () => B(`${c('fact(n)')} should return n!. It returns 0 for every n. One line is wrong.`, ['int fact(int n)', '{', '    if (n == 0)', '        return 0;', '    else', '        return n * fact(n - 1);', '}'], 3, ['        return 1;'], '0! is 1. With 0 at the bottom, every product is 0.', 'rec-base'),
  () => B(`${c('countChar')} crashes. One line is wrong.`, ['int countChar(char word[], char ch)', '{', "    if (word[0] == '\\0')", '        return 0;', '    else if (word[0] == ch)', '        return 1 + countChar(word - 1, ch);', '    else', '        return countChar(word + 1, ch);', '}'], 5, ['        return 1 + countChar(word + 1, ch);'], 'word - 1 walks backwards, out of the array. The rest of the word is word + 1.', 'rec-base'),
  () => { const B0 = R(2, 5); return B(`${c('power(b, e)')} should return b to the power e. It never reaches the base case. One line is wrong.`, ['int power(int b, int e)', '{', '    if (e == 0)', '        return 1;', '    else', '        return b * power(b - 1, e);', '}'], 5, ['        return b * power(b, e - 1);'], `It shrinks the wrong thing: e has to go down to reach e == 0. power(${B0}, 3) would call power(${B0 - 1}, 3), power(${B0 - 2}, 3), …`, 'rec-base'); },
];
const BUGS = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(RBUGS).slice(0, 4).map((f) => f()) });

/* ---- the gaps a slip can open, each with a fresh drill ---- */
const RGAPS = {
  'rec-wait': { name: 'A call waits, then finishes its own line', drill: () => retry(() => { const r = pick(RULES)(); const k = r.base + R(2, 4); let v = r.B; for (let j = r.base + 1; j < k; j++) v = r.step(v, j); const nv = r.step(v, k); if (Math.abs(nv) > 999 || nv === v) return null; return T(code(r.src) + `${c(r.f + '(' + (k - 1) + ')')} returned ${v}. So ${c(r.f + '(' + k + ')')} returns…`, nv, `${esc(r.show(k))} with ${r.f}(${k - 1}) = ${v}.`, { short: true, diag: [[v, 'rec-wait', 'the inner value came back without its own line being finished']] }); }) },
  'rec-order': { name: 'cout before the call prints going down, after it coming up', drill: () => { const n = R(3, 5), after = pick([true, false]); const src = ['void f(int n)', '{', '    if (n > 0)', '    {', ...(after ? ['        f(n - 1);', '        cout << n << " ";'] : ['        cout << n << " ";', '        f(n - 1);']), '    }', '}']; const down = range(1, n).reverse().join(' '), up = range(1, n).join(' '); return T(code(src) + `What does ${c(`f(${n});`)} print?`, after ? up : down, after ? 'After the call: each call prints on the way back, deepest first.' : 'Before the call: each call prints, then goes down.', { diag: [[after ? down : up, 'rec-order', after ? 'the cout ran before the call' : 'the cout ran after the call']] }); } },
  'rec-base': { name: 'The base case is a call too, and every call must reach it', drill: () => { const n = R(3, 6), d = pick([1, 2]); const src = ['void f(int n)', '{', `    if (n > 0)`, `        f(n - ${d});`, '}']; let k = n, calls = 0; while (true) { calls++; if (k <= 0) break; k -= d; } return T(code(src) + `How many calls does ${c(`f(${n});`)} make, counting the first?`, calls, `f(${n}) down to f(${k}), which fails n > 0 and stops: ${calls} calls.`, { short: true, diag: [[calls - 1, 'rec-base', 'the last call, the one that fails the test, is left out']] }); } },
  'rec-own': { name: 'Every call has its own n and its own locals', drill: () => { const k = R(2, 5); return T(code(['void Rev()', '{', '    int i;', '    cin >> i;', '    if (i != -1)', '    {', '        Rev();', '        cout << i << " ";', '    }', '}']) + `The user types ${k} numbers, then -1. How many copies of ${c('i')} exist when the -1 is read?`, k + 1, `One per call: ${k} numbers plus the call that read -1.`, { short: true, diag: [[1, 'rec-own', 'all the calls share one i']] }); } },
  'rec-tree': { name: 'Two calls per call make a tree', drill: () => { const n = pick([3, 4, 5]); let calls = 0; const f = (k) => { calls++; return k < 2 ? k : f(k - 1) + f(k - 2); }; f(n); return T(code(['long fibonacci(long n)', '{', '    if (n == 0 || n == 1)', '        return n;', '    else', '        return fibonacci(n - 1) + fibonacci(n - 2);', '}']) + `How many calls does ${c(`fibonacci(${n})`)} make in all?`, calls, `Draw the tree: ${calls} circles.`, { short: true, diag: [[n + 1, 'rec-tree', 'each call made one call, a line instead of a tree']] }); } },
  'rec-return': { name: "A recursive call's value must be returned", drill: () => RBUGS[1]() },
  'str-nul': { name: "The end mark is the char '\\0', in single quotes", drill: () => RBUGS[0]() },
};

const LAB = { key: 'c113reclab', title: 'Recursion', acts: [
  ['rules', 'Rules', QUICK_REC],
  ['stack', 'Down and back up', STACK],
  ['order', 'Before or after the call', ORDER],
  ['rev', 'Rev(): backwards', REV],
  ['fib', 'Fibonacci: the tree', FIB],
  ['str', 'Recursion on a C-string', STRREC],
  ['bugs', 'Find the bug', BUGS],
], gaps: RGAPS };
