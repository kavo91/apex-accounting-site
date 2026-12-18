import { chromium } from '/home/claude/australian-tax-tool/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
// [route, heading text to scroll to or '', name]
const jobs = [['home','','home'],['properties','','properties'],['super','Net worth','worth'],['loans','','loans'],['tax','','tax'],['bas','','bas'],['invoices','','invoices'],['money','','money'],['rental','','rental'],['proof','','proof']];
for (const [r, h, n] of jobs) {
  await p.goto(`http://localhost:8765/demo/#/${r}`); await p.waitForTimeout(2500);
  if (h) { const el = p.getByRole('heading', { name: h, exact: false }).first(); await el.scrollIntoViewIfNeeded().catch(()=>{}); await p.evaluate(() => window.scrollBy(0, -40)); await p.waitForTimeout(800); }
  await p.screenshot({ path: `/home/claude/demo-build/hi/${n}.png` });
}
console.log('errors', errs); await b.close();
