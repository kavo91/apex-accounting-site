# Apex Accounting · marketing site

The public landing page for **Apex Accounting**: personal tax and finance for an Australian
household, self-hosted. *Find the fastest line through tax time.*

Live at **https://kavo91.github.io/apex-accounting-site/** (GitHub Pages, served from `main`, root folder).

## What is here

| Path | What it is |
|---|---|
| `index.html` | The whole page: hero, how it works, features, screens, your data, FAQ, early access. |
| `assets/site.css` | Styles. Rumble Strip brand: kerb blue `#2563FF`, kerb white `#F4F4F2`, kerb red `#E5322D`, asphalt `#111214`. Dark by default, light follows the system. |
| `assets/site.js` | The screens tab switcher (click or arrow keys). The page works without it. |
| `assets/fonts/` | Saira Condensed, Inter and JetBrains Mono, self-hosted (no font CDN). Each ships with its SIL Open Font License. |
| `assets/img/` | App screenshots (made-up test data only) and the social share image `og.png`. |
| `assets/icons/` | The racing-line mark, favicons and the touch icon. |

No build step, no trackers, no third-party requests. Open `index.html` or run
`python3 -m http.server` in this folder to preview.

## Rules for changes

- Screenshots must come from the synthetic test workspace, never real records.
- Keep it generic: no other product names, no personal or financial details.
- Claims on the page should match what the app actually does (see the app repo's README).
- Early access requests arrive as issues on this repo.

## Licence

Site code and copy © 2026 Outlap. Fonts are under the SIL Open Font License 1.1
(see `assets/fonts/*-OFL.txt`).
