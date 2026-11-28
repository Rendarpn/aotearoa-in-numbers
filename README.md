# Aotearoa in Numbers

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Rendarpn/aotearoa-in-numbers/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Rendarpn/aotearoa-in-numbers/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

**New Zealand's national statistics, made plain** — an entry for the
[make.fun "Make the best national statistics site" bounty](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

## What it is

A static site (no build step, no network at runtime) that presents ten
years of New Zealand's official statistics — population, economy, prices,
work and all 16 regions — with every figure sourced and dated.

- **Overview** — hero, six KPI cards, and a year slider (2015–2024) that
  re-draws every figure and chart on the page, plus two narrative charts
  and "the story in four numbers".
- **People** — population trend, age structure, Māori share (Census 2023),
  median age.
- **Economy** — GDP, real growth, sector shares, trade.
- **Prices** — CPI inflation trend and a year-by-year table.
- **Work & you** — unemployment, labour force, and **"Where do you stand?"**:
  answer three questions (age, region, work situation) and the site places
  you in the real national distributions.
- **Regions** — a clickable schematic map of all 16 regions with a
  sortable, searchable table (population, area, density).
- **Sources** — every figure's source and year, method note, and a
  disclaimer that this is an independent site, not Stats NZ.

## Data

All figures were verified live and checked 28 Nov 2026:

- World Bank, World Development Indicators, via the public World Bank API
  (`api.worldbank.org`, country NZL, 2015–2024)
- Stats NZ, Census 2023 (Māori share 17.8%, median age 38.1)
- Stats NZ, Subnational population estimates, June 2025 (regions)

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Or serve `app/` with any static HTTP server. The site works offline.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
