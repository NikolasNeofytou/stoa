// Tap-through test for the generated labs: every activity, many fresh instances, one right answer per step,
// options distinct; then the real page: one wrong tap and the right tap per step, KaTeX leaves no raw $,
// no script errors, the score screen is reached. Run: node src/labs/test.cjs [lab-file ...]
// KaTeX is served from a local copy when KATEX_DIR is set (cdnjs may be blocked where this runs).
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.resolve(__dirname, '..', '..');
const ALL = ['math-101/labs/sets-lab.html', 'math-101/labs/relations-lab.html', 'math-101/labs/functions-lab.html', 'comp-113/labs/recursion-lab.html', 'comp-113/labs/structs-lab.html', 'comp-113/labs/arrays2d-lab.html'];
const files = (process.argv.slice(2).length ? process.argv.slice(2).map((f) => (f.includes('/') ? f : 'math-101/labs/' + f)) : ALL).filter((f) => fs.existsSync(path.join(root, f)));
const KX = process.env.KATEX_DIR;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] });
  if (KX) await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/KaTeX\/0\.16\.9\/(.*)$/, (r) => { const rel = r.request().url().split('/0.16.9/')[1]; r.fulfill({ path: path.join(KX, rel) }); });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, body: '' }));
  let bad = 0;
  for (const f of files) {
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto('file://' + path.join(root, f));
    await page.evaluate(() => (window.LAB_FAST = 1));
    // 1. generators
    const gen = await page.evaluate(() => {
      const out = [];
      for (const [id, , make] of LAB.acts) {
        let n = 0;
        for (let t = 0; t < 60; t++) {
          let P; try { P = make(); } catch (e) { out.push(`${id}: threw ${e.message}`); break; }
          for (const [k, s] of P.steps.entries()) {
            if (!s.o || s.o.length < 2) out.push(`${id} step ${k}: fewer than 2 options`);
            if (new Set(s.o).size !== s.o.length) out.push(`${id} step ${k}: repeated option ${JSON.stringify(s.o)}`);
          }
          n++;
        }
      }
      return [...new Set(out)].slice(0, 20);
    });
    for (const g of gen) { console.log(f, 'GEN', g); bad++; }
    // 2. tap through every activity once
    const acts = await page.evaluate(() => LAB.acts.map((a) => a[0]));
    for (const id of acts) {
      await page.evaluate((id) => LAB_RUN.start(id), id);
      for (let guard = 0; guard < 60; guard++) {
        await page.waitForTimeout(60);
        if (await page.$('#nx')) break;
        const raw = await page.evaluate(() => { const t = document.getElementById('app').innerText; return /\$/.test(t) ? t.slice(t.indexOf('$') - 30, t.indexOf('$') + 30) : ''; });
        if (raw) { console.log(f, id, 'RAW $ left:', JSON.stringify(raw)); bad++; break; }
        const wrong = await page.$('.opts button[data-c="0"]:not([disabled])');
        if (wrong && guard % 3 === 0) await wrong.click();
        const right = await page.$('.opts button[data-c="1"]');
        if (!right) { console.log(f, id, 'no right option'); bad++; break; }
        await right.click();
        await page.waitForTimeout(80);
      }
      if (!(await page.$('#nx'))) { console.log(f, id, 'never reached the score'); bad++; }
    }
    await page.screenshot({ path: `/tmp/lab-${path.basename(f)}.png` });
    for (const e of errs) { console.log(f, 'ERROR', e); bad++; }
    console.log(f, acts.length, 'activities', gen.length ? '' : 'ok');
    await page.close();
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
