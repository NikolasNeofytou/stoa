/* LAPTOP LAYOUT (14 Dec 2026): from 1100px wide, a lab card that has a picture and a question becomes two panes,
   .lhs = figure, problem paper and answer sheet (sticky), .rhs = question, answers, feedback, next. Phones never wrap.
   Works by watching the page, so the engines and the hand-made labs need no changes; style.css has the layout. */
(() => {
  if (!window.matchMedia) return;
  const mq = matchMedia('(min-width:1100px)'), L = ['fig', 'xfig', 'paper', 'sheet'], ASK = '.q,.opts,.type,form,.score,.bugl,.chips';
  const isL = (k) => L.some((x) => k.classList.contains(x));
  const full = (k) => isL(k) && !!(k.textContent.trim() || k.querySelector('svg,canvas,img,pre,table'));
  const wrap = (c) => {
    const kids = [...c.children];
    if (!kids.some(full) || !kids.some((k) => !isL(k) && (k.matches(ASK) || k.querySelector(ASK)))) return;
    const l = document.createElement('div'), r = document.createElement('div');
    l.className = 'lhs'; r.className = 'rhs';
    kids.forEach((k) => (isL(k) ? l : r).appendChild(k));
    c.append(l, r); c.classList.add('two-up');
  };
  const tidy = (c) => { // something appended to a wrapped card later (a Next button) joins its pane
    const l = c.querySelector(':scope>.lhs'), r = c.querySelector(':scope>.rhs');
    [...c.children].forEach((k) => { if (k !== l && k !== r) (isL(k) ? l : r).appendChild(k); });
  };
  const unwrap = (c) => {
    [...c.querySelectorAll(':scope>.lhs,:scope>.rhs')].forEach((p) => { p.replaceWith(...p.childNodes); });
    c.classList.remove('two-up');
  };
  const fix = () => document.querySelectorAll('.card').forEach((c) => (!mq.matches ? c.classList.contains('two-up') && unwrap(c) : c.classList.contains('two-up') ? tidy(c) : wrap(c)));
  const go = () => { fix(); new MutationObserver(fix).observe(document.body, { childList: true, subtree: true }); };
  (mq.addEventListener ? mq.addEventListener('change', fix) : mq.addListener(fix));
  document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
