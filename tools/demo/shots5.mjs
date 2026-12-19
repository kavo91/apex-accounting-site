import { chromium } from '/home/claude/australian-tax-tool/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', deviceScaleFactor: 2 });
const go = async (r, re, n, open) => { await p.goto(`http://localhost:8765/demo/#/${r}`); await p.waitForTimeout(2500);
  if (open) { await p.getByRole('button', { name: open }).first().click().catch(()=>{}); await p.waitForTimeout(1200); }
  const ok = await p.evaluate((re) => { const e=[...document.querySelectorAll('h2,h3,h4,summary,button')].find(x=>new RegExp(re,'i').test(x.textContent)); if(!e) return false; e.scrollIntoView(); scrollBy(0,-70); return true; }, re);
  await p.waitForTimeout(1000); console.log(n, ok); await p.screenshot({ path: `hi/${n}.png` }); };
await go('business', '^Income and GST', 'biz-gst');
await go('tax', 'Partnerships, trusts', 'return-items', null);
await b.close();
