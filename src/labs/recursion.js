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
    const v = vals[k - 1]; const o = opts(String(vals[k]), r.wrong(v, k).map(String), 4);
    if (!o) return null;
    steps.push({ q: `${c(F + '(' + (k - 1) + ')')} returned ${v}. So ${c(F + '(' + k + ')')} returns…`, o, w: `${esc(r.show(k))} with ${F}(${k - 1}) = ${v} gives ${vals[k]}.`, line: `${F}(${k}) = <b>${vals[k]}</b>` });
  }
  steps.push({ q: `How many calls of ${c(F)} were made in all?`, o: [String(D + 1), String(D), String(D + 2)], w: `${F}(${n}) down to ${F}(${r.base}): ${D + 1} calls. At the base case ${D} of them were waiting.` });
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
  const o = opts(c(s), wrongs.map((x) => c(x)), 3); if (!o) return null;
  const steps = [
    { q: `The ${c('cout')} sits…`, o: kind === 'both' ? ['before AND after the call', 'only before the call', 'only after the call'] : kind === 'before' ? ['before the call: it runs on the way down', 'after the call: it runs on the way back up'] : ['after the call: it runs on the way back up', 'before the call: it runs on the way down'], w: kind === 'both' ? 'Once on the way down, and again on the way up for every call that made a call.' : kind === 'before' ? 'Each call prints, then calls. The numbers come out in calling order.' : 'Each call waits for the inner call to finish, then prints. Reverse order.' },
    { q: `Which call is the last, the one that calls nothing?`, o: opts(c(`f(${last})`), [c(`f(${last + d})`), c(`f(${last - d})`), c('f(0)'), c('f(1)')], 3), w: kind === 'both' ? `f(${last}) prints, but ${last} > ${d} is false, so it calls nothing.` : `f(${last}) fails ${c('n > 0')} and does nothing.` },
    { q: `What does ${c(`f(${n});`)} print?`, o, w: kind === 'both' ? `Down: ${down.trim()}. Back up, every call but the last prints again: ${calls.slice(0, -1).reverse().join(' ')}.` : `${toks.length} numbers, ${kind === 'before' ? 'in calling order' : 'in reverse calling order'}.`, line: `prints ${c(s)}` },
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
  const steps = [
    { q: `The user types ${typed}. What does ${c('Rev();')} print?`, o: opts(c(s), [c(xs.join(' ') + ' '), c((both ? xs.join(' ') + ' ' : '') + xs.join(' ') + ' '), c(xs.slice().reverse().join(' ') + ' -1 ')], 3), w: both ? 'Each number on the way down, then again backwards on the way up.' : 'Nothing prints on the way down. Each call prints its own i on the way back up, newest first.', line: `prints ${c(s)}` },
    { q: 'When the user has just typed the -1, how many calls of Rev exist?', o: [String(k + 1), String(k), String(k + 2)], w: `One per number typed, ${k}, plus the call that read the -1.` },
    { q: 'And how many copies of i?', o: [String(k + 1), '1', String(k)], w: 'Every call has its own i. That is why each one still knows its number on the way back.' },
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
    { q: `What does ${c(`fibonacci(${n})`)} return?`, o: opts(String(val), [String(val + 1), String(val - 1), String(val * 2), String(n)], 3), w: `0, 1, 1, 2, 3, 5: fibonacci(${n}) = ${val}.`, line: `fibonacci(${n}) = <b>${val}</b>` },
    { q: 'How many calls are made in all (count every circle)?', o: opts(String(calls), [String(calls - 2), String(calls + 2), String(n + 1)], 3), w: `${calls} circles in the tree.`, line: `${calls} calls` },
    { q: `How many times is ${c('fibonacci(2)')} worked out?`, o: opts(String(cnt[2]), [String(cnt[2] + 1), '1', String(cnt[2] - 1)], 3), w: 'The same value again and again: why it is slow (slide 34).', line: `fibonacci(2) worked out ${cnt[2]} times` },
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
  steps.push({ q: `So ${c(`countChar("${w}", '${ch}')`)} returns…`, o: opts(String(total), [String(total + 1), String(total - 1), String(w.length)], 3), w: `${total} times ${c(`'${ch}'`)}, and ${w.length + 1} calls in all, one per letter plus the empty word.`, line: `<b>${total}</b>` });
  const fig = (i) => code(src, i < w.length ? 4 : i === w.length ? 2 : -1) + `<div class="cs-lbl">${c('word')} in this call</div>` + chars(w, { at: Math.min(i, w.length), name: w });
  return { title: 'Recursion on a C-string', again: true, fig, steps };
});

/* ---- spot the two errors ---- */
const BUGS = () => {
  const src = ['#include <iostream>', 'using namespace std;', '', 'int countChar(char word[], char ch)', '{', '    if (word[0] == "\\0")', '        return 0;', '    else if (word[0] == ch)', '        return 1 + countChar(word + 1, ch);', '    else', '        countChar(word + 1, ch);', '}', '', 'int main()', '{', '    char w[] = "banana";', "    cout << countChar(w, 'a') << endl;", '    return 0;', '}'];
  const numbered = src.map((l, i) => `${String(i + 1).padStart(2)}  ${l}`);
  const steps = [
    { q: 'Line 6 compares with ' + c('"\\0"') + '. What is wrong?', o: [`${c('"\\0"')} is a string; the end mark is the char ${c("'\\0'")}`, 'nothing, both mean the end', `it should be ${c('word[1]')}`], w: 'Double quotes make a C-string (an address). A single char needs single quotes.', line: `line 6: ${c("word[0] == '\\0'")}` },
    { q: 'Line 11 calls ' + c('countChar(word + 1, ch);') + '. What is wrong?', o: [`its value is thrown away: it needs ${c('return')}`, 'it should be word - 1', 'nothing'], w: 'Without return the function falls off the end and returns garbage.', line: `line 11: ${c('return countChar(word + 1, ch);')}` },
    { q: 'With both fixed, what does it print?', o: ['3', '6', '2'], w: 'banana has three a\'s.', line: 'prints <b>3</b>' },
  ];
  return { title: 'Spot the two errors', fig: code(numbered), steps };
};

const LAB = { key: 'c113reclab', title: 'Recursion', acts: [
  ['rules', 'Rules', QUICK_REC],
  ['stack', 'Down and back up', STACK],
  ['order', 'Before or after the call', ORDER],
  ['rev', 'Rev(): backwards', REV],
  ['fib', 'Fibonacci: the tree', FIB],
  ['str', 'Recursion on a C-string', STRREC],
  ['bugs', 'Spot the two errors', BUGS],
] };
