/* Structures lab (COMP-113, Lecture 7, Lecture 6 slides 51–54, the week 7 lab). Each struct is a glass card of its
   members; a member that just changed turns cobalt. Answers come from the same values the cards are drawn from. */
const QUICK_ST = () => ({ title: 'Rules', quick: true, fig: '', steps: [
  { q: 'A struct definition must end with…', o: [c('};'), c('}'), c(');')], w: 'The classic error: the semicolon after the closing brace (slide 6).' },
  { q: `${c('struct Time { int hour; int minute; };')} creates…`, o: ['a new type, no variable yet', 'a variable called Time', 'an array of two ints'], w: 'Then declare one: Time t; (slide 7).' },
  { q: `To set a char member: ${c('char title[20];')}`, o: [c('strcpy(m.title, "Heat");'), c('m.title = "Heat";'), c("m.title[] = 'Heat';")], w: 'An array cannot be assigned. Use strcpy (slides 11 and 15).' },
  { q: `Compare two char members:`, o: [c('strcmp(a.name, b.name) == 0'), c('a.name == b.name'), c('a.name = b.name')], w: '== on two arrays compares their addresses: always false for different arrays.' },
  { q: `${c('b = a;')} for two structs…`, o: ['copies every member, arrays too', 'makes b another name for a', 'is an error'], w: 'Afterwards they are separate: changing b leaves a alone.' },
  { q: `${c('void f(Movie m)')} changes ${c('m.year')}. In main…`, o: ['nothing changes: f had a copy', 'the movie changes', 'it does not compile'], w: 'A whole struct goes by value. Use Movie &m to change the caller\'s (slide 31).' },
  { q: `${c('Temp *p = &t;')} Reach num1 through p:`, o: [c('p->num1'), c('p.num1'), c('*p.num1')], w: 'A pointer takes ->. (*p).num1 is the same thing. *p.num1 is an error: the dot binds first.' },
  { q: `${c('Temp *arr = new Temp[3];')} Reach num1 of the third:`, o: [c('arr[2].num1'), c('arr[2]->num1'), c('arr->num1[2]')], w: 'arr[2] is already a struct, so it takes the dot.' },
  { q: `${c('Event list[10];')} Year inside the member when, of element 2:`, o: [c('list[2].when.Year'), c('list.when[2].Year'), c('list[2].Year.when')], w: 'Index on the array, then one dot per level (slide 20).' },
  { q: `A search over an array of structs puts ${c('return -1;')}…`, o: ['after the loop', 'in an else inside the loop', 'before the loop'], w: 'Inside the loop it would leave at the first element that does not match.' },
] });

/* ---- copy on = ---- */
const FILMS = [['Alien', 1979], ['Heat', 1995], ['Up', 2009], ['Jaws', 1975], ['Coco', 2017], ['Rocky', 1976], ['Avatar', 2009]];
const COPY = () => retry(() => {
  const [[t1, y1], [t2]] = shuffle(FILMS).slice(0, 2); const y2 = y1 + R(1, 30);
  const src = ['struct Movie', '{', '    char title[20];', '    int year;', '};', '', `Movie a = {"${t1}", ${y1}};`, 'Movie b;', 'b = a;', `b.year = ${y2};`, `strcpy(b.title, "${t2}");`, 'cout << a.title << " " << a.year << endl;', 'cout << b.title << " " << b.year << endl;'];
  const st = [ // [a, b] after each answer
    [[t1, y1], null], [[t1, y1], [t1, y1]], [[t1, y1], [t1, y2]], [[t1, y1], [t2, y2]], [[t1, y1], [t2, y2]]];
  const cur = [8, 9, 10, 11, -1];
  const steps = [
    T(`After ${c('b = a;')}, ${c('b.year')} is…`, y1, '= copies every member, the title too.', { short: true, line: `b = a: b is "${t1}", ${y1}`, diag: [[0, 'st-copy', 'you think b = a copies nothing']] }),
    T(`Now ${c(`b.year = ${y2};`)} runs. ${c('a.year')} is…`, y1, 'Two separate variables. b changed, a did not.', { short: true, line: `b.year = ${y2}, a.year still ${y1}`, diag: [[y2, 'st-copy', 'you think b = a links the two, so a changes with b']] }),
    { q: `Why ${c(`strcpy(b.title, "${t2}")`)} and not ${c(`b.title = "${t2}"`)}?`, o: ['an array cannot be assigned', 'strcpy is faster', 'both work'], w: 'title is a char array. Only strcpy can fill it.' },
    T('What do the two lines print?', `${t1} ${y1}\n${t2} ${y2}`, 'a was never touched after the copy; b has both new members.', { line: `${c(`${t1} ${y1}`)} then ${c(`${t2} ${y2}`)}`, diag: [[`${t2} ${y2}\n${t2} ${y2}`, 'st-copy', 'you treat a and b as one struct'], [`${t1} ${y2}\n${t2} ${y2}`, 'st-copy', 'a.year follows b.year']] }),
  ];
  const card = (nm, v, prev) => v ? sbox(nm, 'Movie', [['title', `"${v[0]}"`, prev && prev[0] !== v[0]], ['year', String(v[1]), prev && prev[1] !== v[1]]]) : sbox(nm, 'Movie', [['title', '?'], ['year', '?']]);
  const fig = (i) => { const [a, b] = st[i], pb = i ? st[i - 1][1] : null; return two(code(src, cur[i]), `<div class="cs-lbl">Memory</div><div class="cs-two">${card('a', a)}${card('b', b, pb)}</div>`); };
  return { title: 'Copy on =', again: true, fig, steps };
});

/* ---- by value or by reference ---- */
const NAMES = ['Nikos', 'Maria', 'Eleni', 'Andreas', 'Sofia', 'Petros'];
const BYREF = () => {
  const ref = pick([true, false]); const nm = pick(NAMES); const s0 = R(10, 60), x = R(3, 15);
  const src = ['struct Player', '{', '    char name[20];', '    int score;', '};', '', `void bonus(Player ${ref ? '&' : ''}p, int extra)`, '{', '    p.score = p.score + extra;', '}', '', `Player pl = {"${nm}", ${s0}};`, `bonus(pl, ${x});`, 'cout << pl.score << endl;'];
  const after = ref ? s0 + x : s0;
  const steps = [
    { q: `${c('bonus')} takes ${c(ref ? 'Player &p' : 'Player p')}. So p is…`, o: ref ? ['another name for pl', 'a copy of pl'] : ['a copy of pl', 'another name for pl'], w: ref ? 'The & makes p a reference: it is pl.' : 'No &: a whole struct goes by value, as a copy.' },
    T(`Inside bonus, after the line runs, ${c('p.score')} is…`, s0 + x, `${s0} + ${x}.`, { short: true, line: `p.score = ${s0 + x}` }),
    T('Back in main, what prints?', after, ref ? 'p was pl, so pl changed.' : 'The copy changed and was thrown away on return.', { short: true, line: `prints <b>${after}</b>`, diag: [[ref ? s0 : s0 + x, 'st-byval', ref ? 'you take p for a copy; the & makes it pl' : 'you take p for pl; without & it is a copy']] }),
    { q: ref ? 'Which header would leave pl unchanged?' : 'Which header would change pl?', o: ref ? [c('void bonus(Player p, int extra)'), c('void bonus(Player &p, int &extra)'), c('void bonus(Player &p, int extra)')] : [c('void bonus(Player &p, int extra)'), c('void bonus(Player p, int &extra)'), c('void bonus(Player *p, int extra)')], w: ref ? 'Without & it works on a copy.' : 'The & goes on the struct. (A pointer would also need p->score and a call with &pl.)' },
  ];
  const fig = (i) => { const inside = i >= 2 ? s0 + x : s0; const main = i >= 3 ? after : s0;
    const cards = ref ? sbox('pl  (p inside bonus)', 'Player', [['name', `"${nm}"`], ['score', String(i >= 2 ? s0 + x : s0), i === 2]], { hi: i === 1 || i === 2 })
      : `<div class="cs-two">${sbox('pl', 'Player', [['name', `"${nm}"`], ['score', String(main)]])}${i >= 1 && i < 3 ? sbox('p, the copy', 'Player', [['name', `"${nm}"`], ['score', String(inside), i === 2]], { hi: true }) : ''}</div>`;
    return two(code(src, i === 0 ? 12 : i === 1 || i === 2 ? 8 : 13), `<div class="cs-lbl">Memory</div>${cards}`); };
  return { title: 'By value or by reference', again: true, fig, steps };
};

/* ---- dot or arrow ---- */
const DOTS = [
  [`Temp t;`, 'num1 of t', 't.num1', ['t->num1', '*t.num1']],
  [`Temp t;\nTemp *p = &t;`, 'num1 of t, through p', 'p->num1', ['p.num1', '*p.num1']],
  [`Temp t;\nTemp *p = &t;`, 'num1 of t, through p, with a star', '(*p).num1', ['*p.num1', '*(p.num1)']],
  [`Temp *arr = new Temp[3];`, 'num2 of the first', 'arr[0].num2', ['arr[0]->num2', 'arr.num2[0]']],
  [`Temp *arr = new Temp[3];`, 'num2 of the first, without [ ]', 'arr->num2', ['arr.num2', '*arr->num2']],
  [`Temp list[5];`, 'num1 of the last', 'list[4].num1', ['list[5].num1', 'list->num1[4]']],
  [`Event e;`, 'the Year inside its member when', 'e.when.Year', ['e.Year.when', 'e->when.Year']],
  [`Event hist[10];`, 'the Year of element 3', 'hist[3].when.Year', ['hist.when[3].Year', 'hist[3]->when->Year']],
  [`Movie m;`, 'the first letter of its title', 'm.title[0]', ['m[0].title', 'm.title.0']],
  [`Temp *ptr = new Temp;`, 'free it', 'delete ptr;', ['delete [] ptr;', 'delete *ptr;']],
  [`Temp *arr = new Temp[3];`, 'free it', 'delete [] arr;', ['delete arr[3];', 'delete arr;']],
];
const ALT = { 'p->num1': ['(*p).num1'], 'arr->num2': ['(*arr).num2', 'arr[0].num2'], 'arr[0].num2': ['arr->num2', '(*arr).num2'], 'delete [] arr;': ['delete[] arr;'] };
const WHY = (x, right) => (x.startsWith('delete') ? (x.includes('[') && !right.includes('[') ? 'you free one new with delete [ ]' : 'you free a new [ ] array without the [ ]') : x.includes('->') && !right.includes('->') ? 'you treat a struct as a pointer: a struct takes the dot' : x.includes('.') && right.includes('->') ? 'you give a pointer the dot: a pointer takes ->' : x.startsWith('*') ? 'you expect * to run before the dot: it needs brackets' : 'you put the index in the wrong place: index the array, then one dot per level');
const DOT = () => {
  const items = shuffle(DOTS).slice(0, 6);
  const gapOf = (right) => (right.startsWith('delete') ? 'st-delete' : 'st-arrow');
  const steps = items.map(([d, what, right, wrong]) => T(`<span class="part">${esc(d.split('\n').pop())}</span>Type it: ${esc(what)}`, right, right.includes('->') ? 'A pointer is on the left, so ->.' : right.startsWith('delete') ? 'new … [ ] pairs with delete [ ]; plain new with plain delete.' : right.includes('(*') ? 'The brackets make * happen before the dot.' : 'A struct is on the left, so the dot.', { code: true, line: c(right), alt: ALT[right], diag: wrong.map((x) => [x, gapOf(right), WHY(x, right)]) }));
  const fig = (i) => { const d = items[Math.min(i, items.length - 1)][0]; return code(['struct Date { int Month; int Year; };', 'struct Temp { int num1; int num2; };', 'struct Event { char what[30]; Date when; };', 'struct Movie { char title[20]; int year; };', '', ...d.split('\n')]); };
  return { title: 'Dot or arrow', again: true, fig, steps };
};

/* ---- search an array of structs ---- */
const SEARCH = () => retry(() => {
  const films = shuffle(FILMS).slice(0, 4); const bug = pick([true, false]); const k = R(1, 3); const yr = films[k][1];
  if (films.findIndex((f) => f[1] === yr) !== k) return null; // the year must be unique to that slot
  const src = ['int findYear(Movie list[], int size, int y)', '{', '    for (int i = 0; i < size; i++)', '    {', '        if (list[i].year == y)', '            return i;', ...(bug ? ['        else', '            return -1;'] : []), '    }', ...(bug ? [] : ['    return -1;']), '}'];
  const steps = []; let res = null;
  for (let i = 0; i < 4 && res === null; i++) {
    const hit = films[i][1] === yr;
    steps.push({ q: `i = ${i}: ${c(`list[${i}].year == ${yr}`)}?`, o: hit ? [`yes: return ${i}`, 'no, go on'] : bug ? ['no: so the else returns -1', 'no, go on to the next'] : ['no, go on to the next', 'no: return -1'], w: hit ? 'Found. return ends the whole function.' : bug ? 'The else is inside the loop: the first miss leaves the function.' : 'Nothing returns on a miss. The loop moves on.', line: `i = ${i}: ${films[i][1]} ${hit ? '= ' + yr + ', return ' + i : '≠ ' + yr}` });
    if (hit) res = i; else if (bug) res = -1;
  }
  steps.push(T(`So ${c(`findYear(list, 4, ${yr})`)} returns…`, res, bug ? 'It gave up at the first element. The fix: return -1 after the loop.' : `The film from ${yr} sits at index ${k}.`, { short: true, line: `returns <b>${res}</b>`, diag: bug ? [[k, 'st-search', 'you expect the else return -1 to wait for the loop; it leaves at the first miss']] : [[k + 1, 'st-index', 'you count indexes from 1']] }));
  const fig = (i) => { const at = Math.min(i, steps.length - 2); return two(code(src), `<div class="cs-lbl">list</div>` + grid([films.map((f) => f[1])], { cur: i < steps.length - 1 ? '0,' + at : null, name: 'year' })); };
  return { title: 'Search an array of structs', again: true, fig, steps };
});

/* ---- a pointer to a struct ---- */
const PTR = () => {
  const a = R(2, 9), b = R(10, 40), cc = R(50, 90);
  const src = ['struct Temp { int num1; int num2; };', '', 'Temp *ptr = new Temp;', `ptr->num1 = ${a};`, `(*ptr).num2 = ${b};`, 'Temp t = *ptr;', `t.num1 = ${cc};`, 'cout << ptr->num1 << " " << t.num1 << endl;', 'delete ptr;'];
  const steps = [
    { q: `${c('new Temp')} makes a struct with…`, o: ['no name: only ptr reaches it', 'the name ptr', 'the name Temp'], w: 'A heap box. ptr holds its address.' },
    { q: `${c(`ptr->num1 = ${a};`)} and ${c(`(*ptr).num2 = ${b};`)}…`, o: ['do the same kind of thing: follow ptr, set a member', 'set ptr itself', 'one of them is an error'], w: '-> is the short way to write (*ptr).', line: `heap box: num1 = ${a}, num2 = ${b}` },
    { q: `${c('Temp t = *ptr;')} gives t…`, o: ['a copy of the heap struct', 'the address in ptr', 'another name for the heap struct'], w: '*ptr is the struct itself, and = copies it.', line: `t = {${a}, ${b}}` },
    T('What prints?', `${a} ${cc}`, 't is a copy, so changing t.num1 leaves the heap struct alone.', { line: `prints ${c(`${a} ${cc}`)}`, diag: [[`${cc} ${cc}`, 'st-copy', 'you take t for another name for the heap struct; = copies it'], [`${a} ${a}`, 'st-copy', 't.num1 = … changed nothing']] }),
    { q: `Free the heap struct:`, o: [c('delete ptr;'), c('delete [] ptr;'), c('delete t;')], w: 'One new, one delete. t lives on the stack and goes by itself.' },
  ];
  const fig = (i) => { const heap = i >= 2 ? [['num1', String(a), i === 2], ['num2', String(b), i === 2]] : [['num1', '?'], ['num2', '?']];
    const t = i >= 3 ? sbox('t', 'Temp', [['num1', String(i >= 4 ? cc : a), i === 4], ['num2', String(b)]]) : '';
    return two(code(src, [2, 3, 5, 7, 8, -1][i]), `<div class="cs-lbl">ptr → heap</div>${sbox('(no name)', 'Temp on the heap', heap, { hi: true })}${t ? '<div class="cs-lbl">stack</div>' + t : ''}`); };
  return { title: 'A pointer to a struct', again: true, fig, steps };
};

/* ---- Find the bug (the confusions log, 18 Nov) ---- */
const SBUGS = [
  () => { const [f] = pick(FILMS); return B('Set the title of m. One line is wrong.', ['struct Movie', '{', '    char title[20];', '    int year;', '};', '', 'Movie m;', `m.title = "${f}";`, 'm.year = 2001;'], 7, [`strcpy(m.title, "${f}");`], 'An array cannot be assigned. Use strcpy (slide 11).', 'st-strcpy'); },
  () => B('The struct does not compile. One line is wrong.', ['struct Point', '{', '    int x;', '    int y;', '}', '', 'Point p = {3, 7};'], 4, ['};'], 'A struct definition ends with }; (slide 6).', 'st-semi'),
  () => B(`${c('findYear')} returns -1 unless the year is first. One line is wrong.`, ['int findYear(Movie m[], int n, int y)', '{', '    for (int i = 0; i < n; i++)', '    {', '        if (m[i].year == y)', '            return i;', '        else return -1;', '    }', '    return -1;', '}'], 6, ['', '        // nothing here'], 'return -1 inside the loop leaves at the first miss. Delete the line: the return -1 after the loop is enough. (Type nothing, or a comment.)', 'st-search'),
  () => B(`${c('isNamed')} never finds a match. One line is wrong.`, ['int isNamed(Student s, char key[])', '{', '    if (s.surname == key)', '        return 1;', '    return 0;', '}'], 2, ['    if (strcmp(s.surname, key) == 0)'], '== on two char arrays compares two addresses: always false. strcmp compares the letters.', 'st-strcpy'),
  () => { const k = R(1, 3); return B(`Set y of element ${k} to 9. One line is wrong.`, ['struct Point { int x; int y; };', '', 'Point *arr = new Point[4];', `arr[${k}]->y = 9;`, 'delete [] arr;'], 3, [`arr[${k}].y = 9;`], `arr[${k}] already follows the pointer: it is a struct, so it takes the dot.`, 'st-arrow'); },
  () => B('Free the array. One line is wrong.', ['struct Point { int x; int y; };', '', 'Point *arr = new Point[4];', 'arr[0].x = 1;', 'delete arr;'], 4, ['delete [] arr;', 'delete[] arr;'], 'new … [ ] pairs with delete [ ].', 'st-delete'),
  () => B(`${c('bonus')} should change the player's score in main. One line is wrong.`, ['struct Player { char name[20]; int score; };', '', 'void bonus(Player p, int extra)', '{', '    p.score = p.score + extra;', '}'], 2, ['void bonus(Player &p, int extra)'], 'A struct goes by value: bonus gets a copy. The & makes p the caller\'s struct.', 'st-byval'),
];
const SBUG = () => ({ title: 'Find the bug', again: true, fig: '', steps: shuffle(SBUGS).slice(0, 4).map((f) => f()) });
const SGAPS = {
  'st-copy': { name: 'b = a copies; then the two are separate', drill: () => { const x = R(1, 9), y = R(10, 30), z = R(40, 90); return T(code(['struct Point { int x; int y; };', '', `Point p = {${x}, ${y}};`, 'Point q;', 'q = p;', `q.x = ${z};`, 'cout << p.x << " " << q.x << endl;']) + 'What prints?', `${x} ${z}`, 'q = p copies; changing q.x leaves p alone.', { diag: [[`${z} ${z}`, 'st-copy', 'you take q for another name for p']] }); } },
  'st-byval': { name: 'A struct passed without & is a copy', drill: () => { const ref = pick([true, false]), s0 = R(10, 50), x = R(2, 9); return T(code(['struct Player { char name[20]; int score; };', '', `void bonus(Player ${ref ? '&' : ''}p, int extra)`, '{', '    p.score = p.score + extra;', '}', '', `Player pl = {"Maria", ${s0}};`, `bonus(pl, ${x});`, 'cout << pl.score << endl;']) + 'What prints?', ref ? s0 + x : s0, ref ? 'With & p is pl.' : 'Without & bonus changes a copy.', { short: true, diag: [[ref ? s0 : s0 + x, 'st-byval', ref ? 'you take p for a copy; the & makes it pl' : 'you take p for pl; without & it is a copy']] }); } },
  'st-arrow': { name: 'A pointer takes ->, a struct takes the dot', drill: () => { const [d, what, right, wrong] = pick(DOTS.filter((x) => !x[2].startsWith('delete'))); return T(code(['struct Date { int Month; int Year; };', 'struct Temp { int num1; int num2; };', 'struct Event { char what[30]; Date when; };', 'struct Movie { char title[20]; int year; };', '', ...d.split('\n')]) + `Type it: ${esc(what)}`, right, right.includes('->') ? 'A pointer on the left: ->.' : 'A struct on the left: the dot.', { code: true, alt: ALT[right], diag: wrong.map((x) => [x, 'st-arrow', WHY(x, right)]) }); } },
  'st-delete': { name: 'new [ ] pairs with delete [ ]', drill: () => { const arr = pick([true, false]); return T(code(['struct Temp { int num1; int num2; };', '', arr ? 'Temp *t = new Temp[5];' : 'Temp *t = new Temp;']) + 'Type the line that frees it.', arr ? 'delete [] t;' : 'delete t;', arr ? 'An array from new [ ] needs delete [ ].' : 'One new, one plain delete.', { code: true, diag: [[arr ? 'delete t;' : 'delete [] t;', 'st-delete', arr ? 'you free a new [ ] array without the [ ]' : 'you free one new with delete [ ]']] }); } },
  'st-search': { name: 'return -1 belongs after the loop', drill: () => retry(() => { const ys = shuffle(FILMS).slice(0, 4).map((f) => f[1]); const k = R(1, 3); if (ys.indexOf(ys[k]) !== k) return null; return T(code(['int findYear(int y[], int n, int key)', '{', '    for (int i = 0; i < n; i++)', '    {', '        if (y[i] == key)', '            return i;', '        else', '            return -1;', '    }', '    return -1;', '}']) + `${c('y')} holds ${ys.join(', ')}. What does ${c(`findYear(y, 4, ${ys[k]})`)} return?`, -1, 'The else leaves at i = 0: the first element does not match.', { short: true, diag: [[k, 'st-search', 'you expect the loop to get past the first miss']] }); }) },
  'st-strcpy': { name: 'Char members: strcpy to set, strcmp to compare', drill: () => SBUGS[pick([0, 3])]() },
  'st-semi': { name: 'A struct ends with };', drill: () => SBUGS[1]() },
  'st-index': { name: 'Indexes count from 0', drill: () => { const n = R(4, 8); return T(`${c(`Movie list[${n}];`)} Type the index of the last movie.`, n - 1, `0 to ${n - 1}.`, { short: true, diag: [[n, 'st-index', 'you take the size for the last index']] }); } },
};

const LAB = { key: 'c113stlab', title: 'Structures', acts: [
  ['rules', 'Rules', QUICK_ST],
  ['copy', 'Copy on =', COPY],
  ['byref', 'By value or by reference', BYREF],
  ['dot', 'Dot or arrow', DOT],
  ['search', 'Search an array of structs', SEARCH],
  ['ptr', 'A pointer to a struct', PTR],
  ['bugs', 'Find the bug', SBUG],
], gaps: SGAPS };
