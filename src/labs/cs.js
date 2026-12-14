/* COMP-113 helpers: code listings, the call stack, memory boxes, grids and char rows, all as glass.
   Everything here returns HTML. Code is escaped (C++ is full of < and &). No $ anywhere: the engine reads $ as maths. */
/* the playground the end screen links to (engine.js reads it) */
window.PLAY_PATH = '../playground/';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const c = (s) => `<code>${esc(s)}</code>`;
/* a listing; cur = the line about to run (or -1) */
const code = (lines, cur = -1) => `<pre class="cs-code">${lines.map((l, i) => `<span class="ln${i === cur ? ' on' : ''}">${esc(l) || ' '}</span>`).join('')}</pre>`;
/* the call stack, oldest at the bottom. frame: {call, note?, ret?} ; ret !== undefined means it has returned */
const stack = (frames, label = 'The stack') => {
  if (!frames.length) return '';
  let top = frames.length - 1; while (top >= 0 && frames[top].ret !== undefined) top--;
  return `<div><div class="cs-lbl">${label}</div><div class="cs-stack">${frames.map((f, i) => {
    const done = f.ret !== undefined;
    return `<div class="cs-frame${i === top && !done ? ' top' : ''}${done ? ' done' : ''}"><b>${esc(f.call)}</b><small>${f.note ? esc(f.note) : ''}</small>${done ? `<span class="rv">→ ${esc(f.ret)}</span>` : ''}</div>`;
  }).join('')}</div></div>`;
};
const out = (txt, label = 'Output') => `<div class="cs-out"><span>${label}</span><code>${txt === '' ? '&nbsp;' : esc(txt)}</code></div>`;
/* a struct as a glass card. fields: [[member, value, changed?]] */
const sbox = (name, type, fields, { ptr = false, hi = false } = {}) => `<div class="cs-struct${hi ? ' hi' : ''}"><div class="nm"><b>${esc(name)}</b><span>${esc(type)}</span></div>${fields.map(([m, v, ch]) => `<div class="fr${ch ? ' ch' : ''}"><span>${esc(m)}</span><code>${esc(v)}</code></div>`).join('')}</div>`;
/* a 2D grid. hi / dim: arrays of "i,j"; lab: row and column numbers */
const grid = (a, { hi = [], dim = [], cur = null, lab = true, name = '' } = {}) => {
  const H = new Set(hi), D = new Set(dim);
  let s = `<table class="cs-grid" aria-label="${esc(name || 'grid')}">`;
  if (lab) s += `<tr><th>${esc(name)}</th>${a[0].map((_, j) => `<th>[${j}]</th>`).join('')}</tr>`;
  a.forEach((row, i) => { s += `<tr>${lab ? `<th>[${i}]</th>` : ''}${row.map((v, j) => { const k = i + ',' + j; return `<td class="${H.has(k) ? 'hi' : ''}${D.has(k) ? ' dim' : ''}${cur === k ? ' cur' : ''}">${esc(v)}</td>`; }).join('')}</tr>`; });
  return s + '</table>';
};
/* a C-string as char boxes with indexes; at = the box word[0] points at now */
const chars = (str, { at = -1, name = '' } = {}) => {
  const cells = [...str].map((ch) => `'${ch}'`).concat(["'\\0'"]);
  return `<div class="cs-chars" aria-label="${esc(name)}">${cells.map((ch, i) => `<div class="ch${i === at ? ' at' : ''}${i < at ? ' past' : ''}${i === cells.length - 1 ? ' nul' : ''}"><code>${esc(ch)}</code><small>${i}</small></div>`).join('')}</div>`;
};
const two = (a, b) => `<div class="cs-two"><div>${a}</div><div>${b}</div></div>`;
/* a typed step: the learner types a (what prints, a value, an expression). diag: [[wrong answer, gap id, what it shows]] */
const tstrip = (s) => String(s).split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
const T = (q, a, w, { diag = [], alt, re, short, code: isCode, line } = {}) => {
  const seen = new Set([tstrip(a)]);
  const d = diag.filter(([x]) => { const k = tstrip(x); if (seen.has(k)) return false; seen.add(k); return true; }).map(([x, g, why]) => [String(x), g, why]);
  return { q, out: { a: String(a), diag: d, alt, re, short, code: isCode }, w, line };
};
/* a Find the bug step: src lines, the index of the wrong one, the right versions of it */
const B = (q, src, at, fix, w, gap, line) => ({ q, bug: { src, at, fix, gap }, w, line });
