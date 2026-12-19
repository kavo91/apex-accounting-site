# Apex Accounting · marketing site

The public landing page for **Apex Accounting**: personal tax and finance for an Australian
household, self-hosted. *Find the fastest line through tax time.*

Live at **https://kavo91.github.io/apex-accounting-site/** (GitHub Pages, served from `main`, root folder).

## What is here

| Path | What it is |
|---|---|
| `index.html` | The whole page: hero with the Home screen, receipts and the tax agent workbook, invoicing for sole traders, the BAS and Income and GST, property and loans (depreciation line by line), super and net worth, the whole return question by question, your data (one Docker container), FAQ, early access. Plain editorial layout: real demo screenshots beside short prose, no card grids. |
| `assets/site.css` | Styles. Rumble Strip brand: kerb blue `#2563FF`, kerb white `#F4F4F2`, kerb red `#E5322D`, asphalt `#111214`. Light by default, dark follows the system. |
| `assets/fonts/` | Saira Condensed, Inter and JetBrains Mono, self-hosted (no font CDN). Each ships with its SIL Open Font License. |
| `assets/img/` | Screenshots of the live demo (`app-*.webp`, made-up data only, taken at 2x from `demo/` with the sidebar and demo banner cropped from section shots), the invoice PDF `invoice-pdf.webp`, and the social share image `og.png`. Last taken 19 Dec 2026 from the Apex code at release apex-2026.12.19. |
| `assets/icons/` | The racing-line mark, favicons and the touch icon. |
| `demo/` | The live demo: the real Apex web app (built with relative paths), answering its `/api` calls from `demo-data.json`, a recording of Apex's own made-up demo workspace. `demo-shim.js` serves those answers and refuses every change. |

The landing page has no build step, no trackers, no third-party requests. Open `index.html` or run
`python3 -m http.server` in this folder to preview.

## Refreshing the demo

`tools/demo/` holds the scripts. From a checkout of the Apex repo, with its dependencies
installed: build `web/` with `--base=./`, run the app locally on synthetic data only
(`tools.pgtest` + `tools.e2e.run`, with `tools/demo/caddy` standing in for Caddy), let
`tools/demo/record.mjs` make the demo workspace and visit every screen, then
`python3 tools/demo/assemble.py <dist> <recording.json> demo`. The assemble step drops the
service worker, swaps any personal or other-product names for generic words, and wires
in the shim. Never record from a live copy of Apex.

## Rules for changes

- Screenshots must come from the synthetic test workspace, never real records.
- Keep it generic: no other product names, no personal or financial details.
- Claims on the page should match what the app actually does (see the app repo's README).
- Early access requests arrive as issues on this repo.

## Licence

Site code and copy © 2026 Outlap. Fonts are under the SIL Open Font License 1.1
(see `assets/fonts/*-OFL.txt`).
