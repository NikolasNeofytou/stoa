/* Stoa background: a faint field of maths characters on white. Near the pointer (or a finger) the
   characters thicken and turn cobalt, like ink gathering; with no pointer a slow wave drifts across.
   Static (no motion) under prefers-reduced-motion. One canvas, fixed behind the page. */
(() => {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  // a page can bring its own characters: <script src="ascii-bg.js" data-ramp="...">, faint to dense
  const me = document.currentScript;
  const RAMP = [...((me && me.dataset.ramp) || ' ··:÷+×∘∩∪∈⊆∧∨¬⇒∀∃∑∫')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, cols, rows, cell, dpr, px = -1e4, py = -1e4, pAmp = 0, t0 = performance.now();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cell = W < 600 ? 16 : 18; cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `500 ${cell * 0.72}px Inter,system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  };
  const move = (x, y) => { px = x; py = y; pAmp = 1; };
  addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', (e) => move(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
  addEventListener('resize', size);
  size();
  const R = 150;
  const draw = (now) => {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    pAmp *= 0.985;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cell, y = j * cell;
      // drifting base field
      let v = 0.18 + 0.16 * Math.sin(i * 0.23 + t * 0.6) * Math.cos(j * 0.19 - t * 0.45) + 0.08 * Math.sin((i + j) * 0.11 + t * 0.3);
      // pointer bloom
      const d = Math.hypot(x - px, y - py), near = d < R ? (1 - d / R) ** 2 * pAmp : 0;
      v = Math.min(1, v + near * 0.95);
      const k = Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)));
      const ch = RAMP[k]; if (ch === ' ') continue;
      ctx.fillStyle = near > 0.08 ? `rgba(31,79,224,${0.15 + near * 0.45})` : `rgba(17,17,17,${0.05 + v * 0.07})`;
      ctx.fillText(ch, x, y);
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
})();
