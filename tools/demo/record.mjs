// Drives the local app (synthetic only), makes the demo workspace, visits every screen and
// writes each /api answer it saw to recording.json.
import { chromium } from '/home/claude/australian-tax-tool/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const origin = process.env.FIN_E2E_ORIGIN; const ticket = fs.readFileSync(process.env.FIN_E2E_TICKET_FILE, 'utf8').trim();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: [`--host-resolver-rules=${process.env.FIN_E2E_RESOLVE}`, '--no-sandbox'] });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'en-AU', timezoneId: 'Australia/Brisbane', viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('WebAuthn.enable');
await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
const rec = {}; let recording = false;
page.on('response', async (r) => {
  const u = new URL(r.url()); if (!u.pathname.startsWith('/api/') || !recording) return;
  const req = r.request(); if (req.method() !== 'GET') { rec.__writes = rec.__writes || {}; rec.__writes[`${req.method()} ${u.pathname}`] = r.status(); return; }
  try {
    const type = r.headers()['content-type'] || '';
    if (/pdf|image\//.test(type)) { rec[u.pathname + u.search] = { status: r.status(), type, b64: 1, body: (await r.body()).toString('base64') }; return; }
    const body = await r.text(); rec[u.pathname + u.search] = { status: r.status(), type, body };
  } catch {}
});
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(origin + '/');
await page.getByText('Use a setup ticket').click();
await page.getByLabel('Setup ticket').fill(ticket);
await page.getByLabel('A name for this passkey').fill('Demo laptop');
await page.getByRole('button', { name: 'Create a passkey' }).click();
await page.getByLabel('Name of the person, business or trust').fill('Alex Example');
await page.getByRole('button', { name: 'Add person or business' }).click();
await page.getByText('Added Alex Example.').waitFor();
await page.goto(origin + '/#/account'); await page.waitForTimeout(1500);
await page.getByRole('button', { name: 'Make a demo workspace' }).click();
await page.waitForTimeout(6000);
if (process.env.SEED_HOOK) { const { seed } = await import(process.env.SEED_HOOK); await seed(page, origin); }
recording = true;
await page.goto(`${origin}/#/home`); await page.reload(); await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(3000);
for (const b of await page.getByRole('button', { name: 'Got it' }).all()) { await b.click().catch(()=>{}); }
await page.getByRole('button', { name: 'Hide from Home' }).click({ timeout: 3000 }).catch(()=>{}); await page.waitForTimeout(1000);
await page.reload(); await page.waitForTimeout(3000);
const seen = new Set(); const queue = [];
const harvest = async () => { for (const h of await page.$$eval('a[href^="#/"]', as => as.map(a => a.getAttribute('href')))) { const r = h.split('?')[0]; if (!seen.has(r)) { seen.add(r); queue.push(r); } } };
const base = (process.env.ROUTES || 'home,sort,proof,bills,cashflow,budgets,business,invoices,bas,properties,rental,tax,super,accounts,cards,documents,vehicles,history,exports,people,account,services,find').split(',');
for (const r of base) { const h = '#/' + r; if (!seen.has(h)) { seen.add(h); queue.push(h); } }
const skip = /sign|logout|end|delete|remove|reset/i;
while (queue.length) {
  const h = queue.shift();
  await page.goto(`${origin}/${h}`); await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(1800);
  if (!process.env.QUICK) await harvest();
  // Open folds and switch tabs inside the screen: these only read.
  const main = page.locator('main');
  for (const t of await main.getByRole('tab').all()) { await t.click({ timeout: 2000 }).catch(()=>{}); await page.waitForTimeout(700); }
  for (let i = 0; i < 40; i++) {
    const f = main.locator('button[aria-expanded="false"]').first();
    if (!(await f.count())) break;
    const name = (await f.textContent().catch(()=>'')) || '';
    if (skip.test(name)) { await f.evaluate(e => e.setAttribute('aria-expanded', 'skip')); continue; }
    await f.click({ timeout: 2000 }).catch(()=>{}); await page.waitForTimeout(400);
    await f.evaluate(e => { if (e.getAttribute('aria-expanded') === 'false') e.setAttribute('aria-expanded', 'skip'); }).catch(()=>{});
  }
  for (const d of await main.locator('details:not([open]) > summary').all()) { await d.click({ timeout: 1500 }).catch(()=>{}); }
  await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(800);
  await page.screenshot({ path: `shot-${h.slice(2).replace(/\W/g,'_') || 'root'}.png` });
  console.log('visited', h, Object.keys(rec).length, 'queue', queue.length);
}
// Invoices: open each one's email preview and PDF (reads only), so the demo can show them.
await page.goto(`${origin}/#/invoices`); await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(2000);
const main2 = page.locator('main');
for (const name of ['Preview PDF', 'Payments', 'Changes after issue', 'Comments', 'Preview and send']) {
  const all = await main2.getByRole('button', { name, exact: true }).all();
  for (const btn of all) {
    await btn.click({ timeout: 2000 }).catch(()=>{}); await page.waitForTimeout(900);
    if (name === 'Preview and send') { for (const d of await main2.getByRole('button', { name: 'Download PDF', exact: true }).all()) { await d.click({ timeout: 2000 }).catch(()=>{}); await page.waitForTimeout(700); } }
  }
}
await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(1000);
console.log('invoices done', Object.keys(rec).length);
fs.writeFileSync('recording.json', JSON.stringify(rec, null, 1));
await browser.close();
