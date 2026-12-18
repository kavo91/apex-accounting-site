import { chromium } from '/home/claude/australian-tax-tool/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', deviceScaleFactor: 2 });
for (const [id, n] of [['worth-heading','worth'],['caps-heading','caps'],['cap-plan-heading','plan']]) {
  await p.goto('http://localhost:8765/demo/#/super'); await p.waitForTimeout(2500);
  const box = await p.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; e.scrollIntoView(); window.scrollBy(0, -60); return true; }, id);
  await p.waitForTimeout(1200); console.log(n, box);
  await p.screenshot({ path: `/home/claude/demo-build/hi/${n}.png` });
}
await b.close();
