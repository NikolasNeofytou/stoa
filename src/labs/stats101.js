/* MATH-101 chapter 8, descriptive statistics, answered by doing (13 Dec 2026): tap the mode on the dot plot or the bar
   chart, type the median, mean, range, variance and standard deviation, combine means, and update summary data.
   Conventions from his lecture notes 8: variance = Σx²/n − x̄² (divide by n, the σ form, never n − 1); a grouped
   mean uses class midpoints; for an even n the median is the average of the two middle values.
   make(false) gives the homework's own numbers, make(true) new ones. */
const K1 = '#1F4FE0', KI = '#111';
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const sum = (a) => a.reduce((t, v) => t + v, 0);
const fmt = (v) => String(+v.toFixed(2));
const sigma = (xs) => { const n = xs.length, m = sum(xs) / n; return Math.sqrt(sum(xs.map((x) => x * x)) / n - m * m); };
const medOf = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/* a dot plot: one stack of dots per value; zones on each stack (for tapping the mode) */
function dotplot(xs, on = []) {
  const lo = Math.min(...xs), hi = Math.max(...xs), X = (v) => 30 + ((v - lo) / Math.max(1, hi - lo)) * 300, cnt = {};
  xs.forEach((v) => (cnt[v] = (cnt[v] || 0) + 1));
  const top = Math.max(...Object.values(cnt)), base = 22 + top * 16; let s = line(20, base + 12, 340, base + 12, { c: '#CFCFCF', w: 1 }); const zones = [];
  for (const [v, c] of Object.entries(cnt)) { const x = X(+v), hot = on.includes(+v);
    for (let k = 0; k < c; k++) s += `<circle cx="${N1(x)}" cy="${base - k * 16}" r="6.5" fill="${hot ? K1 : KI}"/>`;
    s += txt(x, base + 32, v, { size: 11, w: 800, c: '#555' }); zones.push([String(v), N1(x - 11), base - 10 - (c - 1) * 16, 22, c * 16 + 4]); }
  return { s: svg(s, 360, base + 42, 'Dot plot of the data'), zones };
}
/* a bar chart (gap) or histogram (touching bars) of a frequency table; zones on each bar */
function bars8(labs, fs, o = {}) {
  const n = labs.length, mx = Math.max(...fs), bw = 300 / n, H = 140, zones = [];
  let s = line(26, 160, 340, 160, { c: '#BDBDBD', w: 1 });
  labs.forEach((l, i) => { const h = (fs[i] / mx) * H, x = 30 + i * bw + (o.hist ? 0 : bw * 0.18), w = o.hist ? bw : bw * 0.64, hot = (o.on || []).includes(i);
    s += `<rect x="${N1(x)}" y="${N1(160 - h)}" width="${N1(w)}" height="${N1(h)}" fill="${hot ? K1 : '#E8ECF8'}" stroke="${hot ? K1 : '#9AAAD8'}" stroke-width="1"/>`;
    s += txt(x + w / 2, 154 - h, String(fs[i]), { size: 11, w: 800, c: hot ? K1 : '#555' }) + txt(x + w / 2, 176, l, { size: n > 5 ? 9.5 : 11, w: 700, c: '#555' });
    zones.push([String(i), N1(x), N1(160 - h), N1(w), N1(h)]); });
  if (o.cap) s += txt(340, 14, o.cap, { size: 10, c: '#999', a: 'end' });
  return { s: svg(s, 360, 186, o.label || 'Bar chart of the frequency table'), zones };
}

/* ---------- S1 a list of numbers (HW 1a) ---------- */
function ms1(fresh) {
  let xs = [12, 17, 22, 8, 11, 15, 12, 10, 8];
  if (fresh) xs = retry(() => { const a = Array.from({ length: R(8, 10) }, () => R(5, 30)), c = {}; a.forEach((v) => (c[v] = (c[v] || 0) + 1)); const m = Math.max(...Object.values(c)), modes = Object.keys(c).filter((k) => c[k] === m); return m >= 2 && modes.length <= 2 ? a : null; });
  const n = xs.length, s = xs.slice().sort((a, b) => a - b), Sx = sum(xs), Sxx = sum(xs.map((x) => x * x)), mean = Sx / n, vr = Sxx / n - mean * mean, sd = Math.sqrt(vr);
  const c = {}; xs.forEach((v) => (c[v] = (c[v] || 0) + 1)); const mx = Math.max(...Object.values(c)), modes = Object.keys(c).filter((k) => c[k] === mx).map(Number);
  const med = medOf(s), rawMid = n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2, D = dotplot(xs);
  const vrRound = Sxx / n - r1(mean) ** 2;
  const steps = [
    { part: 'a', q: 'Tap every mode on the dot plot.', multi: { zones: D.zones, right: modes.map(String), test: (sel) => { const r = modes.map(String); if (sel.length === r.length && sel.every((x) => r.includes(x))) return null; const ex = sel.filter((x) => !r.includes(x)); if (ex.length) return ['mode-bi', `${ex.join(', ')} ${ex.length > 1 ? 'appear' : 'appears'} fewer times than the tallest stack.`, ex]; return ['mode-bi', 'Two stacks are equally tall: the data has two modes.', []]; }, hint: 'The mode is the tallest stack. There can be more than one.' }, w: `Mode${modes.length > 1 ? 's' : ''}: ${modes.join(' and ')}.`, line: `Mode${modes.length > 1 ? 's' : ''}: <b>${modes.join(', ')}</b>`, gap: 'mode-bi', state: 'd', after: 'm' },
    { part: 'a', q: `Median (n = ${n}):`, num: { v: med, miss: [[rawMid, 'sort', 'That is the middle of the list as given. Put the values in order first.'], ...(n % 2 ? [] : [[s[n / 2 - 1], 'med-even', `n is even: average the ${n / 2}th and ${n / 2 + 1}th values.`], [s[n / 2], 'med-even', `n is even: average the ${n / 2}th and ${n / 2 + 1}th values.`]])] }, w: `In order: ${s.join(', ')}. ${n % 2 ? `The ${(n + 1) / 2}th value.` : `Average of the ${n / 2}th and ${n / 2 + 1}th.`}`, line: `In order: ${s.join(', ')}. Median <b>${fmt(med)}</b>`, gap: 'sort', state: 'm' },
    { part: 'a', q: 'Mean:', num: { v: mean, miss: [[Sx / (n - 1), 'sd-n', `Divide by n = ${n}.`], [Sx, null, `That is Σx. Divide by n.`]] }, w: `$\\bar x = \\tfrac{${Sx}}{${n}} = ${fmt(mean)}$.`, line: `$\\bar x = \\dfrac{\\sum x}{n} = \\dfrac{${Sx}}{${n}} = ${fmt(r2(mean))}$`, gap: 'sd-n', state: 'm' },
    { part: 'a', q: 'Range:', num: { v: s[n - 1] - s[0], miss: [[mx, 'range-x', 'Range is largest − smallest value.']] }, w: `$${s[n - 1]} - ${s[0]}$.`, line: `Range $= ${s[n - 1]} - ${s[0]} = ${s[n - 1] - s[0]}$`, gap: 'range-x', state: 'm' },
    { part: 'a', q: `$\\sum x^2$ =`, num: { v: Sxx, miss: [[Sx * Sx, 'sumsq', '$\\sum x^2$ squares each value first, then adds. $(\\sum x)^2$ is a different number.']] }, w: `$${xs.map((x) => x + '^2').join(' + ')}$.`, line: `$\\sum x^2 = ${Sxx}$`, gap: 'sumsq', state: 'm' },
    { part: 'a', q: 'Variance $\\sigma^2$:', num: { v: vr, miss: [[(Sxx - n * mean * mean) / (n - 1), 'sd-n', `His notes divide by n = ${n}, not n − 1.`], [Sxx / n, 'var-mean', `Subtract $\\bar x^2$: $\\tfrac{${Sxx}}{${n}} - ${fmt(r2(mean))}^2$.`], ...(Math.abs(vrRound - vr) / vr > 0.022 ? [[vrRound, 'round-early', `You squared the rounded mean ${r1(mean)}. Keep $\\bar x = ${fmt(mean)}…$ unrounded until the end.`]] : [])] }, w: `$\\tfrac{${Sxx}}{${n}} - (${fmt(mean)})^2$.`, line: `$\\sigma^2 = \\dfrac{\\sum x^2}{n} - \\bar x^2 = \\dfrac{${Sxx}}{${n}} - ${fmt(r2(mean))}^2 = ${fmt(r2(vr))}$`, gap: 'var-mean', state: 'm' },
    { part: 'a', q: 'Standard deviation $\\sigma$:', num: { v: sd, miss: [[vr, 'sd-root', 'That is the variance. σ is its square root.'], [Math.sqrt((Sxx - n * mean * mean) / (n - 1)), 'sd-n', 'Divide by n, not n − 1.']] }, w: `$\\sqrt{${fmt(r2(vr))}}$.`, line: `$\\sigma = \\sqrt{${fmt(r2(vr))}} = ${fmt(r2(sd))}$`, gap: 'sd-root', state: 'm' },
  ];
  return { marks: 12, steps, states: {}, fig: (st) => (st === 'm' ? dotplot(xs, modes).s : D.s), text: `Find the mean, mode(s), median, range, variance and standard deviation of: ${xs.join(', ')}. Give answers to 1 decimal place.`,
    parts: [['a', 12, 'Mean, mode(s), median, range, variance and standard deviation.']], trap: 'Sort before the median. Two equal tallest stacks means two modes. Variance divides by n, then subtracts the mean squared; keep the mean unrounded.' };
}

/* ---------- S2 a frequency table (HW 2, collar sizes) ---------- */
function ms2(fresh) {
  let xs = [15, 15.5, 16, 16.5, 17], fs = [4, 12, 32, 26, 8], what = 'collar size';
  if (fresh) { const st = pick([[38, 1, 'shoe size'], [15, 0.5, 'collar size'], [1, 1, 'number of pets']]); xs = range(0, 4).map((i) => st[0] + i * st[1]); what = st[2]; fs = retry(() => { const f = xs.map(() => R(3, 30)), m = Math.max(...f); return f.filter((v) => v === m).length === 1 ? f : null; }); }
  const n = sum(fs), Sfx = sum(xs.map((x, i) => x * fs[i])), Sfxx = sum(xs.map((x, i) => x * x * fs[i])), mean = Sfx / n, vr = Sfxx / n - mean * mean, sd = Math.sqrt(vr);
  const mi = fs.indexOf(Math.max(...fs)), cum = fs.map((_, i) => sum(fs.slice(0, i + 1))), at = (k) => xs[cum.findIndex((c) => c >= k)];
  const med = n % 2 ? at((n + 1) / 2) : (at(n / 2) + at(n / 2 + 1)) / 2, B = bars8(xs.map(String), fs, { cap: 'frequency' });
  const steps = [
    { part: 'a', q: 'Tap the mode on the chart.', tap: { zones: B.zones, right: String(mi), miss: {} }, w: `${xs[mi]}: frequency ${fs[mi]}, the tallest bar.`, line: `Mode: <b>${xs[mi]}</b> (frequency ${fs[mi]})`, gap: 'freq-w', state: 'b', after: 'mo' },
    { part: 'a', q: `n = ${n}. The median is the average of which two positions? The first:`, num: { v: n % 2 ? (n + 1) / 2 : n / 2, miss: [[n % 2 ? n / 2 : (n + 1) / 2, 'med-pos', n % 2 ? `n is odd: the ${(n + 1) / 2}th value on its own.` : `n is even: the ${n / 2}th and ${n / 2 + 1}th values.`], [Math.ceil(xs.length / 2), 'med-pos', 'Count people, not columns: positions run up to n.']] }, w: n % 2 ? `The ${(n + 1) / 2}th value.` : `The ${n / 2}th and ${n / 2 + 1}th.`, gap: 'med-pos', state: 'mo' },
    { part: 'a', q: 'Median:', num: { v: med, miss: [[xs[2], 'med-pos', 'That is the middle column. Count through the frequencies: running totals ' + cum.join(', ') + '.']].filter(([v]) => v !== med) }, w: `Running totals ${cum.join(', ')}.`, line: `Running totals ${cum.join(', ')}: median <b>${fmt(med)}</b>`, gap: 'med-pos', state: 'mo' },
    { part: 'a', q: 'Mean $\\bar x = \\dfrac{\\sum fx}{\\sum f}$:', num: { v: mean, miss: [[Sfx / xs.length, 'freq-n', `Divide by $\\sum f = ${n}$, the number of items, not by ${xs.length} columns.`], [sum(xs) / xs.length, 'freq-w', 'That is the average of the column headings. Weight each value by its frequency.']] }, w: `$\\sum fx = ${fmt(Sfx)}$, $\\sum f = ${n}$.`, line: `$\\bar x = \\dfrac{${fmt(Sfx)}}{${n}} = ${fmt(r2(mean))}$`, gap: 'freq-w', state: 'mo' },
    { part: 'b', q: `Which measure should the maker use to plan production of each ${what}?`, o: ['the mode: the size bought most often', 'the mean: it uses every value', 'the median: extreme values do not move it'], g: { 1: 'which', 2: 'which' }, w: 'The mode is an actual size and tells you which one sells most.', line: 'The <b>mode</b>: an actual value, the most common one.', gap: 'which', state: 'mo' },
    { part: 'c', q: 'Range:', num: { v: xs[4] - xs[0], miss: [[Math.max(...fs) - Math.min(...fs), 'range-x', 'Range of the values, not of the frequencies.']] }, w: `$${xs[4]} - ${xs[0]}$.`, line: `Range $= ${xs[4]} - ${xs[0]} = ${fmt(xs[4] - xs[0])}$`, gap: 'range-x', state: 'mo' },
    { part: 'c', q: '$\\sigma$:', num: { v: sd, miss: [[vr, 'sd-root', 'Square root of the variance.'], [Math.sqrt(Sfxx / n), 'var-mean', 'Subtract $\\bar x^2$ before the root.']] }, w: `$\\sigma^2 = \\tfrac{\\sum fx^2}{\\sum f} - \\bar x^2 = \\tfrac{${fmt(Sfxx)}}{${n}} - ${fmt(r2(mean))}^2$.`, line: `$\\sigma = \\sqrt{\\dfrac{${fmt(Sfxx)}}{${n}} - ${fmt(r2(mean))}^2} = ${fmt(r2(sd))}$`, gap: 'var-mean', state: 'mo' },
  ];
  return { marks: 10, steps, states: {}, fig: (st) => (st === 'mo' ? bars8(xs.map(String), fs, { cap: 'frequency', on: [mi] }).s : B.s), text: `A shop records ${what}s sold: ${xs.map((x, i) => `${x} (${fs[i]})`).join(', ')}, as value (frequency).`,
    parts: [['a', 5, 'Mode, median and mean.'], ['b', 2, 'Which measure should guide production?'], ['c', 3, 'Range and standard deviation.']], trap: 'Weight every value by its frequency and divide by Σf, the number of items, never by the number of columns.' };
}

/* ---------- S3 grouped classes (HW 3, noise levels) ---------- */
function ms3(fresh) {
  let lo0 = 70, fs = [3, 5, 9, 14, 6, 2];
  if (fresh) { lo0 = pick([10, 20, 40, 50, 60]); fs = retry(() => { const f = range(1, 6).map(() => R(1, 16)), m = Math.max(...f); return f.filter((v) => v === m).length === 1 ? f : null; }); }
  const cls = fs.map((_, i) => [lo0 + 5 * i, lo0 + 5 * i + 4]), mids = cls.map(([a, b]) => (a + b) / 2), n = sum(fs), Sfx = sum(mids.map((m, i) => m * fs[i])), Sfxx = sum(mids.map((m, i) => m * m * fs[i]));
  const mean = Sfx / n, sd = Math.sqrt(Sfxx / n - mean * mean), mi = fs.indexOf(Math.max(...fs)), cum = fs.map((_, i) => sum(fs.slice(0, i + 1)));
  const pos = n % 2 ? (n + 1) / 2 : n / 2, medi = cum.findIndex((c) => c >= pos), labs = cls.map(([a, b]) => `${a}–${b}`), B = bars8(labs, fs, { hist: true, cap: 'frequency' });
  const steps = [
    { part: 'a', q: 'Tap the modal class.', tap: { zones: B.zones, right: String(mi), miss: {} }, w: `${labs[mi]}: the tallest bar.`, line: `Modal class: <b>${labs[mi]}</b>`, gap: 'freq-w', state: 'b' },
    { part: 'a', q: `Tap the median class (n = ${n}).`, tap: { zones: B.zones, right: String(medi), miss: Object.fromEntries(fs.map((_, i) => [String(i), ['med-pos', `Count through: running totals ${cum.join(', ')}. The ${pos}th value is in ${labs[medi]}.`]]).filter(([k]) => +k !== medi)) }, w: `Running totals ${cum.join(', ')}.`, line: `Median class: <b>${labs[medi]}</b> (the ${n % 2 ? pos + 'th value' : `${pos}th and ${pos + 1}th values`})`, gap: 'med-pos', state: 'b', after: 'md' },
    { part: 'b', q: `Midpoint of the class ${labs[0]}:`, num: { v: mids[0], miss: [[cls[0][0], 'mid', 'Midpoint = (lower + upper) / 2.'], [cls[0][1], 'mid', 'Midpoint = (lower + upper) / 2.'], [cls[0][0] + 2.5, 'mid', `Use the class limits as written: $(${cls[0][0]} + ${cls[0][1]})/2$.`]] }, w: `$(${cls[0][0]} + ${cls[0][1]})/2$.`, line: `Midpoints ${mids.join(', ')}`, gap: 'mid', state: 'md' },
    { part: 'b', q: 'Estimated mean:', num: { v: mean, miss: [[Sfx / fs.length, 'freq-n', `Divide by $\\sum f = ${n}$.`], [sum(mids) / mids.length, 'freq-w', 'Weight each midpoint by its frequency.']] }, w: `$\\tfrac{\\sum f x}{\\sum f} = \\tfrac{${Sfx}}{${n}}$ with x the midpoints.`, line: `$\\bar x \\approx \\dfrac{${Sfx}}{${n}} = ${fmt(r2(mean))}$`, gap: 'freq-w', state: 'md' },
    { part: 'b', q: 'Estimated $\\sigma$:', num: { v: sd, miss: [[Sfxx / n - mean * mean, 'sd-root', 'That is the variance. Take the square root.'], [Math.sqrt(Sfxx / n), 'var-mean', 'Subtract $\\bar x^2$ first.']] }, w: `$\\sqrt{\\tfrac{${Sfxx}}{${n}} - ${fmt(r2(mean))}^2}$.`, line: `$\\sigma \\approx \\sqrt{\\dfrac{${Sfxx}}{${n}} - ${fmt(r2(mean))}^2} = ${fmt(r2(sd))}$`, gap: 'var-mean', state: 'md' },
    { part: 'c', q: 'Why are these only estimates?', o: ['each value is replaced by its class midpoint', 'the sample is too small', 'the classes have different frequencies'], g: { 1: 'mid', 2: 'mid' }, w: 'We do not know the actual values inside each class, only how many there are.', line: 'Every value is replaced by its <b>class midpoint</b>.', gap: 'mid', state: 'md' },
  ];
  return { marks: 10, steps, states: {}, fig: (st) => (st === 'md' ? bars8(labs, fs, { hist: true, cap: 'frequency', on: [medi] }).s : B.s), text: `Noise levels (dB) at ${n} places: ${labs.map((l, i) => `${l} (${fs[i]})`).join(', ')}, as class (frequency).`,
    parts: [['a', 3, 'Modal class and median class.'], ['b', 5, 'Estimate the mean and standard deviation.'], ['c', 2, 'Why only estimates?']], trap: 'The median class comes from counting through the frequencies, not from the middle column.' };
}

/* ---------- S4 combining means (HW 4, 5, 6) ---------- */
function ms4(fresh) {
  let [n1, m1, n2, m2] = [24, 1.62, 32, 1.74], [k, mk, a, b, c, M] = [12, 68, -10, -4, 8, 66], [p, mp, mq, mt] = [18, 70, 74, 71];
  if (fresh) {
    [n1, m1, n2, m2] = [R(10, 30), r2(1.5 + R(0, 15) / 100), R(10, 30), r2(1.65 + R(0, 15) / 100)];
    [k, mk, a, b, c, M] = retry(() => { const q = [R(8, 20), R(55, 80), -R(5, 12), -R(1, 4), R(3, 10), 0]; const tot = (q[0] + 3) * (q[1] - R(1, 4)); const x = (tot - q[0] * q[1] - (q[2] + q[3] + q[4])) / 3; q[5] = tot / (q[0] + 3); return Number.isInteger(x) && x > 40 && x < 95 ? q : null; });
    [p, mp, mq, mt] = retry(() => { const q = [R(10, 24), R(60, 75), 0, 0]; q[2] = q[1] + R(3, 8); q[3] = q[1] + R(1, q[2] - q[1] - 1); const nn = (q[0] * (q[3] - q[1])) / (q[2] - q[3]); return Number.isInteger(nn) && nn > 1 ? q : null; });
  }
  const mAll = (n1 * m1 + n2 * m2) / (n1 + n2), T = (k + 3) * M, x = (T - k * mk - (a + b + c)) / 3, nn = (p * (mt - mp)) / (mq - mt);
  const sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
  const steps = [
    { part: 'a', q: 'Mean of the whole class:', num: { v: mAll, miss: [[(m1 + m2) / 2, 'comb-w', `The groups have different sizes: weight each mean by its n. $\\tfrac{${n1}(${m1}) + ${n2}(${m2})}{${n1 + n2}}$.`]] }, w: `$\\dfrac{n_1\\bar x_1 + n_2\\bar x_2}{n_1 + n_2}$.`, line: `$\\bar x = \\dfrac{${n1}(${m1}) + ${n2}(${m2})}{${n1 + n2}} = ${fmt(r2(mAll))}$`, gap: 'comb-w', state: 'a' },
    { part: 'b', q: `Total of all ${k + 3} scores:`, num: { v: T, miss: [[k * M, 'comb-w', `There are ${k + 3} students now.`], [k * mk, 'comb-w', `That is the first ${k} only. Use the new mean ${M} for all ${k + 3}.`]] }, w: `$${k + 3} \\times ${M}$.`, line: `Total $= ${k + 3} \\times ${M} = ${T}$`, gap: 'comb-w', state: 'b' },
    { part: 'b', q: 'x =', num: { v: x, miss: [[(T - k * mk) / 3, null, `The three scores add up to $3x ${sg(a + b + c)}$: account for the ${a + b + c}.`]] }, w: `$${k}(${mk}) + 3x ${sg(a + b + c)} = ${T}$.`, line: `$${k * mk} + 3x ${sg(a + b + c)} = ${T} \\Rightarrow x = ${x}$`, state: 'b' },
    { part: 'c', q: 'How many students took it on the later day? n =', num: { v: nn, miss: [[nn + p, 'total', 'That is everyone. n is the later group.']] }, w: `$${p}(${mp}) + ${mq}n = ${mt}(${p} + n)$.`, line: `$${p}(${mp}) + ${mq}n = ${mt}(${p} + n) \\Rightarrow ${mq - mt}n = ${p * (mt - mp)} \\Rightarrow n = ${nn}$`, gap: 'total', state: 'c' },
    { part: 'c', q: 'Total number of students:', num: { v: nn + p, miss: [[nn, 'total', `Add the first ${p}.`]] }, w: `$${p} + ${nn}$.`, line: `Total: <b>${p + nn}</b> students`, gap: 'total', state: 'c' },
  ];
  return { marks: 9, steps, states: {}, fig: () => `<div class="fx">$$\\bar x = \\dfrac{n_1\\bar x_1 + n_2\\bar x_2}{n_1 + n_2}$$</div>`,
    text: `(a) ${n1} students have mean height ${m1} m, ${n2} others ${m2} m. (b) ${k} students averaged ${mk}; three more scored x ${sg(a)}, x ${sg(b)}, x ${sg(c)}, and the mean of all ${k + 3} is ${M}. (c) ${p} students averaged ${mp}; n more averaged ${mq}; the mean of all is ${mt}.`,
    parts: [['a', 3, 'Mean height of all the students.'], ['b', 3, 'Find x.'], ['c', 3, 'Total number of students.']], trap: 'Means of groups of different sizes never average straight: go through the totals, n times the mean.' };
}

/* ---------- S5 summary data (HW 8) ---------- */
function ms5(fresh) {
  let n = 25, Sx = 136, Sxx = 878, add = [2, 6, 7];
  if (fresh) { const d = Array.from({ length: R(15, 30) }, () => R(1, 12)); n = d.length; Sx = sum(d); Sxx = sum(d.map((v) => v * v)); add = [R(0, 4), R(4, 9), R(8, 15)]; }
  const m = Sx / n, vr = Sxx / n - m * m, sd = Math.sqrt(vr), Sx2 = Sx + sum(add), Sxx2 = Sxx + sum(add.map((v) => v * v)), n2 = n + 3, m2 = Sx2 / n2, sd2 = Math.sqrt(Sxx2 / n2 - m2 * m2);
  const more = sd2 > sd;
  const steps = [
    { part: 'a', q: 'Mean:', num: { v: m, miss: [[Sxx / n, null, 'Mean uses $\\sum x$, not $\\sum x^2$.']] }, w: `$\\tfrac{${Sx}}{${n}}$.`, line: `$\\bar x = \\tfrac{${Sx}}{${n}} = ${fmt(r2(m))}$`, state: 's' },
    { part: 'a', q: '$\\sigma$:', num: { v: sd, miss: [[vr, 'sd-root', 'That is the variance.'], [Math.sqrt(Sxx / n), 'var-mean', 'Subtract $\\bar x^2$.'], [Math.sqrt((Sxx - n * m * m) / (n - 1)), 'sd-n', 'Divide by n.']] }, w: `$\\sqrt{\\tfrac{${Sxx}}{${n}} - ${fmt(r2(m))}^2}$.`, line: `$\\sigma = \\sqrt{\\tfrac{${Sxx}}{${n}} - ${fmt(r2(m))}^2} = ${fmt(r2(sd))}$`, gap: 'var-mean', state: 's' },
    { part: 'b', q: `Add ${add.join(', ')}. New $\\sum x$:`, num: { v: Sx2, miss: [] }, w: `$${Sx} + ${add.join(' + ')}$.`, line: `New $\\sum x = ${Sx2}$, $n = ${n2}$`, state: 's' },
    { part: 'b', q: 'New $\\sum x^2$:', num: { v: Sxx2, miss: [[Sxx + sum(add), 'sumsq', `Add the squares: $${add.map((v) => v + '^2').join(' + ')}$.`], [Sxx + sum(add) ** 2, 'sumsq', 'Square each new value separately, then add.']] }, w: `$${Sxx} + ${add.map((v) => v + '^2').join(' + ')}$.`, line: `New $\\sum x^2 = ${Sxx2}$`, gap: 'sumsq', state: 's' },
    { part: 'b', q: 'New mean:', num: { v: m2, miss: [[Sx2 / n, 'total', `There are ${n2} values now.`]] }, w: `$\\tfrac{${Sx2}}{${n2}}$.`, line: `New $\\bar x = ${fmt(r2(m2))}$`, gap: 'total', state: 's' },
    { part: 'b', q: 'New $\\sigma$:', num: { v: sd2, miss: [[Sxx2 / n2 - m2 * m2, 'sd-root', 'Square root.'], [Math.sqrt(Sxx2 / n2), 'var-mean', 'Subtract the new mean squared.']] }, w: `$\\sqrt{\\tfrac{${Sxx2}}{${n2}} - ${fmt(r2(m2))}^2}$.`, line: `New $\\sigma = ${fmt(r2(sd2))}$`, gap: 'var-mean', state: 's' },
    { part: 'c', q: 'The data became…', o: more ? [`more spread out: σ grew from ${fmt(r2(sd))} to ${fmt(r2(sd2))}`, 'less spread out: the mean went down', 'the same: only three values were added'] : [`less spread out: σ fell from ${fmt(r2(sd))} to ${fmt(r2(sd2))}`, 'more spread out: there are more values', 'the same: only three values were added'], g: { 1: 'spread', 2: 'spread' }, w: 'Compare the two standard deviations.', line: `σ ${more ? 'grew' : 'fell'}: <b>${more ? 'more' : 'less'} spread out</b>`, gap: 'spread', state: 's' },
  ];
  return { marks: 10, steps, states: {}, fig: () => `<div class="fx">$$\\sum x = ${Sx}, \\quad \\sum x^2 = ${Sxx}, \\quad n = ${n}$$</div>`, text: `Summary data: $\\sum x = ${Sx}$, $\\sum x^2 = ${Sxx}$, $n = ${n}$. Then ${add.join(', ')} are added.`,
    parts: [['a', 3, 'Mean and standard deviation.'], ['b', 5, 'The new mean and standard deviation.'], ['c', 2, 'More or less spread out?']], trap: 'New values add to Σx as themselves and to Σx² as their squares. Spread is read from σ, not from the mean.' };
}

const LAB = { key: 'm101s', title: 'Statistics', plates: [] };
LAB.sheet = [
  ['sort', 'Median: sort first; even n, average the middle two'],
  ['mean', '$\\bar x = \\dfrac{\\sum x}{n}$, or $\\dfrac{\\sum fx}{\\sum f}$ from a table'],
  ['var', '$\\sigma^2 = \\dfrac{\\sum x^2}{n} - \\bar x^2$ (divide by n)'],
  ['mid', 'Grouped data: use class midpoints'],
  ['mode', 'Mode: the most frequent value or class'],
  ['comb', 'Combine through totals: $n\\bar x$'],
  ['which', 'Mode for the most common item; median when there are extremes'],
];
const USE8 = { s1: 'mode', s2: { a: 'mode', b: 'which', c: 'var' }, s3: { a: 'mode', b: 'mid', c: 'mid' }, s4: 'comb', s5: { a: 'mean', b: 'var', c: 'var' } };
const tag8 = (id, make) => (fresh) => { const X = make(fresh), u = USE8[id], seen = new Set(); X.steps.forEach((s) => { if (seen.has(s.part)) return; seen.add(s.part); s.use = typeof u === 'string' ? u : u[s.part]; }); return X; };
LAB.exams = [
  { id: 's1', src: 'HW 1', title: 'A list of numbers', make: ms1 },
  { id: 's2', src: 'HW 2', title: 'A frequency table', make: ms2 },
  { id: 's3', src: 'HW 3', title: 'Grouped classes', make: ms3 },
  { id: 's4', src: 'HW 4–6', title: 'Combining means', make: ms4 },
  { id: 's5', src: 'HW 8', title: 'Summary data', make: ms5 },
];
LAB.exams.forEach((e) => (e.make = tag8(e.id, e.make)));

const listQ = () => { const xs = Array.from({ length: R(5, 8) }, () => R(1, 20)); return { xs, n: xs.length, s: xs.slice().sort((a, b) => a - b) }; };
LAB.gaps = {
  sort: { name: 'Sort before the median', why: 'The median is the middle value of the data in order. The middle of the list as written means nothing.', alt: 'Cross off the smallest and the largest, pair by pair, until one (or two) are left.',
    drill: () => { const { xs, s } = listQ(); return { q: `Median of ${xs.join(', ')}:`, num: { v: medOf(s), miss: [] }, w: `In order: ${s.join(', ')}.` }; } },
  'med-even': { name: 'Even n: average the middle two', why: 'With an even number of values there is no single middle: the median is the average of the two middle values.', alt: '6 values: the 3rd and 4th.',
    drill: () => { const xs = Array.from({ length: 2 * R(2, 4) }, () => R(1, 30)), s = xs.slice().sort((a, b) => a - b), n = s.length; return { q: `Median of ${xs.join(', ')}:`, num: { v: medOf(s), miss: [[s[n / 2 - 1], 'med-even', 'Average the two middle values.'], [s[n / 2], 'med-even', 'Average the two middle values.']].filter(([v]) => v !== medOf(s)) }, w: `${s.join(', ')}: average of ${s[n / 2 - 1]} and ${s[n / 2]}.` }; } },
  'mode-bi': { name: 'There can be two modes', why: 'The mode is the most frequent value. If two values tie for most frequent, both are modes (bimodal).', alt: 'Count how often each value appears; every value with the top count is a mode.',
    drill: () => { const a = R(2, 9), b = a + R(2, 6), xs = shuffle([a, a, b, b, R(10, 14), R(15, 19), R(20, 25)]), D = dotplot(xs); return { q: 'Tap every mode.', multi: { zones: D.zones, right: [String(a), String(b)] }, fig: D.s, w: `${a} and ${b} both appear twice.` }; } },
  'sd-n': { name: 'Divide by n (his σ)', why: 'His notes use the population form: $\\sigma^2 = \\frac{\\sum (x - \\bar x)^2}{n} = \\frac{\\sum x^2}{n} - \\bar x^2$. The n − 1 version (sample variance, often s) is not the one he uses.', alt: 'Calculators show both: σx divides by n, sx by n − 1. Use σx.',
    drill: () => { const { xs, n } = listQ(), m = sum(xs) / n, vr = sum(xs.map((x) => x * x)) / n - m * m; return { q: `$\\sigma^2$ of ${xs.join(', ')}:`, num: { v: vr, miss: [[(vr * n) / (n - 1), 'sd-n', 'Divide by n.']] }, w: `$\\tfrac{\\sum x^2}{${n}} - \\bar x^2$.` }; } },
  'var-mean': { name: 'Variance: subtract the mean squared', why: '$\\sigma^2 = \\frac{\\sum x^2}{n} - \\bar x^2$. Forgetting $- \\bar x^2$ gives the mean of the squares, which is not a spread at all.', alt: 'Data 5, 5, 5 has no spread: $\\frac{75}{3} - 5^2 = 0$. Without subtracting you would get 25.',
    drill: () => { const xs = Array.from({ length: R(4, 6) }, () => R(1, 9)), n = xs.length, Sxx = sum(xs.map((x) => x * x)), m = sum(xs) / n; return { q: `${xs.join(', ')}: $\\sum x^2 = ${Sxx}$, $\\bar x = ${fmt(m)}$. $\\sigma^2$ =`, num: { v: Sxx / n - m * m, miss: [[Sxx / n, 'var-mean', 'Subtract $\\bar x^2$.']] }, w: `$\\tfrac{${Sxx}}{${n}} - ${fmt(m)}^2$.` }; } },
  'sd-root': { name: 'σ is the square root of the variance', why: 'The standard deviation is $\\sigma = \\sqrt{\\sigma^2}$: back in the same units as the data.', alt: 'Heights in metres give a variance in m²; the root brings it back to metres.',
    drill: () => { const v = R(2, 60); return { q: `$\\sigma^2 = ${v}$. $\\sigma$ =`, num: { v: Math.sqrt(v), miss: [[v, 'sd-root', 'Take the root.'], [v / 2, 'sd-root', 'Square root, not half.']] }, w: `$\\sqrt{${v}}$.` }; } },
  'round-early': { name: 'Keep the mean unrounded', why: 'Squaring a rounded mean magnifies the rounding. Keep every digit (calculator memory) until the final answer, then round to 1 decimal place.', alt: '$12.78^2 = 163.3$ but $12.8^2 = 163.8$: half a unit off before you even subtract.',
    drill: () => { const xs = Array.from({ length: 3 }, () => R(1, 20)), m = sum(xs) / 3; return { q: `Mean of ${xs.join(', ')}, squared, to 2 decimal places:`, num: { v: m * m, miss: [[r1(m) ** 2, 'round-early', 'You rounded the mean first.']].filter(([v]) => Math.abs(v - m * m) > 0.03 * m * m) }, w: `$(${fmt(m)}…)^2$.` }; } },
  sumsq: { name: 'Σx² squares first', why: '$\\sum x^2$ means square each value, then add. $(\\sum x)^2$ adds first, then squares: a much bigger number.', alt: 'For 1, 2, 3: $\\sum x^2 = 1 + 4 + 9 = 14$, but $(\\sum x)^2 = 36$.',
    drill: () => { const xs = Array.from({ length: 3 }, () => R(1, 9)); return { q: `$\\sum x^2$ for ${xs.join(', ')}:`, num: { v: sum(xs.map((x) => x * x)), miss: [[sum(xs) ** 2, 'sumsq', 'Square each first.']] }, w: xs.map((x) => `${x}²`).join(' + ') + '.' }; } },
  'med-pos': { name: 'Find the median by running totals', why: 'With a frequency table, add the frequencies as you go (running totals) until you pass the middle position: that value or class holds the median.', alt: 'Positions count items, not columns: 82 items means positions 41 and 42.',
    drill: () => { const fs = range(1, 5).map(() => R(2, 12)), n = sum(fs), cum = fs.map((_, i) => sum(fs.slice(0, i + 1))), p = n % 2 ? (n + 1) / 2 : n / 2, k = cum.findIndex((c) => c >= p), B = bars8(['A', 'B', 'C', 'D', 'E'], fs); return { q: `Tap the bar that holds the ${p}th item.`, tap: { zones: B.zones, right: String(k), miss: {} }, fig: B.s, w: `Running totals ${cum.join(', ')}.` }; } },
  'freq-n': { name: 'Divide by Σf', why: 'From a table, $\\bar x = \\frac{\\sum fx}{\\sum f}$. Σf is how many items there are; the number of columns is irrelevant.', alt: 'Write the table out as a list: you would divide by its length, Σf.',
    drill: () => { const xs = [1, 2, 3], fs = xs.map(() => R(2, 9)), n = sum(fs), S = sum(xs.map((x, i) => x * fs[i])); return { q: `Values 1, 2, 3 with frequencies ${fs.join(', ')}. Mean:`, num: { v: S / n, miss: [[S / 3, 'freq-n', 'Divide by Σf.']] }, w: `$\\tfrac{${S}}{${n}}$.` }; } },
  'freq-w': { name: 'Weight by frequency', why: 'Each value counts as many times as its frequency: multiply, add, divide by Σf. The mode is the value with the biggest frequency.', alt: 'Averaging the column headings treats a size sold once like a size sold thirty times.',
    drill: () => { const fs = [R(1, 4), R(10, 20), R(1, 4)]; return { q: `Sizes 40, 41, 42 sold ${fs.join(', ')} times. Mean size:`, num: { v: (40 * fs[0] + 41 * fs[1] + 42 * fs[2]) / sum(fs), miss: [[41, 'freq-w', 'Weight each size by its frequency.']].filter(([v]) => Math.abs(v - (40 * fs[0] + 41 * fs[1] + 42 * fs[2]) / sum(fs)) > 0.9) }, w: 'Σfx / Σf.' }; } },
  'range-x': { name: 'Range: largest − smallest value', why: 'Range = $x_{\\max} - x_{\\min}$ of the data values, never of the frequencies.', alt: 'In a table the values are the headings; the frequencies only say how many.',
    drill: () => { const { xs, s } = listQ(); return { q: `Range of ${xs.join(', ')}:`, num: { v: s[s.length - 1] - s[0], miss: [] }, w: `${s[s.length - 1]} − ${s[0]}.` }; } },
  mid: { name: 'Class midpoints', why: 'Grouped data loses the actual values; each class is represented by its midpoint (lower + upper)/2, which is why results are estimates.', alt: '70–74 holds 70, 71, 72, 73, 74: the middle one is 72.',
    drill: () => { const a = 5 * R(2, 18); return { q: `Midpoint of ${a}–${a + 4}:`, num: { v: a + 2, miss: [[a + 2.5, 'mid', `$(${a} + ${a + 4})/2$.`]] }, w: `$(${a} + ${a + 4})/2$.` }; } },
  which: { name: 'Which average to use', why: 'Mode: the most common actual value (sizes to stock, qualitative data). Median: when extreme values would drag the mean. Mean: uses every value, but extremes move it.', alt: 'A shop stocks the size people buy most: the mode. House prices with a few mansions: the median.',
    drill: () => pick([() => ({ q: 'Salaries in a firm with one very high earner: which average?', o: ['the median', 'the mean', 'the mode'], w: 'The extreme pulls the mean up; the median ignores it.' }), () => ({ q: 'A shop ordering shoe sizes: which average?', o: ['the mode', 'the mean', 'the median'], w: 'The size bought most often.' }), () => ({ q: 'Favourite colours of a class: which average?', o: ['the mode', 'the median', 'the mean'], w: 'Qualitative data: only the mode makes sense.' })])() },
  'comb-w': { name: 'Combine means through totals', why: 'The combined mean is (total of everything)/(number of everything) = $\\frac{n_1\\bar x_1 + n_2\\bar x_2}{n_1 + n_2}$. Averaging the two means only works if the groups are the same size.', alt: '1 person scoring 100 and 99 people scoring 0: the mean is 1, not 50.',
    drill: () => { const a = R(5, 30), b = R(5, 30), m1 = R(50, 80), m2 = R(50, 80); return { q: `${a} students averaged ${m1}, ${b} students averaged ${m2}. Mean of all:`, num: { v: (a * m1 + b * m2) / (a + b), miss: [[(m1 + m2) / 2, 'comb-w', 'Weight by group size.']].filter(([v]) => Math.abs(v - (a * m1 + b * m2) / (a + b)) > 0.5) }, w: `$\\tfrac{${a}(${m1}) + ${b}(${m2})}{${a + b}}$.` }; } },
  total: { name: 'Count everyone at the end', why: 'After adding new values, n grows: divide by the new total, and when asked for the total number, add both groups.', alt: 'Write n₁, n₂ and n₁ + n₂ down before computing.',
    drill: () => { const p = R(10, 25), q = R(2, 9); return { q: `${p} took the exam first and ${q} later. How many in total?`, num: { v: p + q, miss: [[q, 'total', 'Add both groups.']] }, w: `${p} + ${q}.` }; } },
  spread: { name: 'Spread is read from σ', why: 'More or less spread out is a comparison of standard deviations (or variances). The mean says where the data sits, not how spread it is.', alt: 'Bigger σ: values further from the mean on average.',
    drill: () => { const a = r2(R(10, 40) / 10), b = r2(R(10, 40) / 10); if (a === b) return { q: 'σ goes from 2 to 3. The data is…', o: ['more spread out', 'less spread out'], w: 'σ grew.' }; return { q: `σ goes from ${a} to ${b}. The data is…`, o: b > a ? ['more spread out', 'less spread out'] : ['less spread out', 'more spread out'], w: 'Compare σ.' }; } },
};
