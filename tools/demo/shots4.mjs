import { chromium } from '/home/claude/australian-tax-tool/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [scheme, routes] of [['dark', ['home','money','business','rental','tax']], ['light', ['home']]]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, deviceScaleFactor: 2 });
  for (const r of routes) { await p.goto(`http://localhost:8765/demo/#/${r}`); await p.waitForTimeout(2500); await p.screenshot({ path: `hi/r-${r}-${scheme}.png` }); }
  await p.close();
}
await b.close();
