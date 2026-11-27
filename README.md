# DealRadar — Black Friday 2026 Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/stevencau55552-svg/black-friday-deal-finder-01-anspeldam/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/stevencau55552-svg/black-friday-deal-finder-01-anspeldam/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealRadar is a static deal-finder site for Black Friday 2026. It lists 30
real deals across 7 stores (Amazon, Best Buy, Walmart, Home Depot, Ulta,
Nike, Woot) and 5 categories (Gaming, Electronics, Home & Kitchen, Beauty,
Fashion). Every price was found and checked on 27 Nov 2026 (WIB), and each
deal records when it was checked and where the price was read.

Each deal carries an honest "is it really a deal?" signal — new all-time
low, first discount, rare discount, strong price, store doorbuster badge,
routine sale price, or plainly "no price history" — together with the
evidence behind it. Discount percentages and the 0–100 deal score are
computed from the sale and usual prices, never typed by hand.

Features: live search, category/store/minimum-discount filters, five sort
orders (deal score, discount %, lowest price, $ savings, name), a detail
dialog with the full verdict and evidence, promo-code copy buttons, and a
responsive layout for desktop and phone. The site makes no network
requests at runtime; store links are plain links out.

## Layout

- `app/index.html` — page shell and controls
- `app/data.js` — the 30 checked deals (prices, sources, signals)
- `app/format.js` — money formatting, discount and deal-score math
- `app/app.js` — search/filter/sort state, card rendering, detail dialog
- `app/style.css` — the DealRadar theme (no external assets)
- `main.ts` — copies `app/` + `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-frontend.ts`
- `screenshots/` — captures of the running site (first by name is the cover)

Run the hand-in program with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
