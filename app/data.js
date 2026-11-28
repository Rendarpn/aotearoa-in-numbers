// AOTEAROA IN NUMBERS — figures file.
// Every number below was read live from the World Bank API
// (api.worldbank.org, country NZL, 2015–2024) or from Stats NZ
// Census 2023 / subnational estimates, and checked 28 Nov 2026.
// Nothing here is estimated by us: a missing value stays null
// and the site says so instead of inventing a figure.

const CHECKED = '28 Nov 2026';

const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

// World Bank indicator codes used on this page.
const WB = {
  pop: 'SP.POP.TOTL',
  gdp: 'NY.GDP.MKTP.CD',
  gdppc: 'NY.GDP.PCAP.CD',
  cpi: 'FP.CPI.TOTL.ZG',
  unemp: 'SL.UEM.TOTL.ZS',
  life: 'SP.DYN.LE00.IN',
  growth: 'NY.GDP.MKTP.KD.ZG',
  young: 'SP.POP.0014.TO.ZS',
  working: 'SP.POP.1564.TO.ZS',
  older: 'SP.POP.65UP.TO.ZS',
  labour: 'SL.TLF.TOTL.IN',
  exports: 'NE.EXP.GNFS.ZS',
  imports: 'NE.IMP.GNFS.ZS',
  services: 'NV.SRV.TOTL.ZS',
  industry: 'NV.IND.TOTL.ZS',
  agriculture: 'NV.AGR.TOTL.ZS',
};

// Annual series, oldest first (2015 → 2024).
const SERIES = {
  pop:     [4609400, 4714100, 4813600, 4900600, 4970300, 5072400, 5084600, 5081700, 5200000, 5290000],
  gdp:     [178.1, 189.0, 206.6, 211.7, 213.1, 213.3, 253.7, 249.7, 256.4, 261.5], // US$ billion
  gdppc:   [38649, 40088, 42912, 43204, 42872, 42055, 49902, 49142, 49302, 49432], // current US$
  cpi:     [0.29, 0.65, 1.85, 1.60, 1.62, 1.71, 3.94, 7.17, 5.73, 2.92], // % per year
  unemp:   [5.42, 5.15, 4.74, 4.34, 4.11, 4.60, 3.78, 3.30, 3.73, 4.72], // % of labour force
  life:    [81.61, 81.66, 81.86, 81.71, 82.06, 82.26, 82.21, 81.96, 81.76, 82.01], // years
  growth:  [3.73, 3.74, 3.32, 3.32, 2.32, -0.24, 4.30, 3.35, 1.81, -0.87], // % per year
  young:   [19.88, 19.63, 19.45, 19.31, 19.17, 19.02, 18.86, 18.64, 18.37, 18.12], // % aged 0–14
  working: [65.57, 65.66, 65.68, 65.63, 65.53, 65.36, 65.09, 64.91, 64.83, 64.69], // % aged 15–64
  older:   [14.56, 14.71, 14.87, 15.06, 15.30, 15.62, 16.05, 16.45, 16.80, 17.20], // % aged 65+
  labour:  [2526061, 2634836, 2732646, 2787916, 2819371, 2869748, 2904263, 2932530, 3034955, 3056019],
  exports: [27.95, 26.63, 27.59, 27.90, 27.32, 21.67, 22.33, 24.05, 23.63, 24.71], // % of GDP
  imports: [26.93, 25.85, 26.69, 28.00, 27.14, 22.16, 26.10, 29.16, 26.24, 25.96], // % of GDP
};

// Sector shares of value added — latest year the Bank published is 2023.
const SECTORS_2023 = [
  { name: 'Services', share: 68.2 },
  { name: 'Industry', share: 19.4 },
  { name: 'Agriculture, forestry & fishing', share: 4.0 },
];

// Census 2023 facts (Stats NZ, Tatauranga Aotearoa).
const CENSUS = {
  maoriShare: 17.8, // % of people who identify as Māori
  medianAge: 38.1,  // years
  source: 'Stats NZ, Census 2023',
};

// Short source lines shown under figures across the site.
const SOURCES = {
  wb: 'World Bank, World Development Indicators',
  wbApi: 'World Bank API (api.worldbank.org), indicator ',
  census: 'Stats NZ, Census 2023',
  subnational: 'Stats NZ, Subnational population estimates, June 2025',
};

function valueAt(series, year) {
  const i = YEARS.indexOf(year);
  return i < 0 ? null : series[i];
}

// Change on the previous year, in the series' own units (null at 2015).
function changeOnLastYear(series, year) {
  const i = YEARS.indexOf(year);
  if (i <= 0) return null;
  return series[i] - series[i - 1];
}

// The four numbers that tell the decade's story, each with its year.
const STORY_NUMBERS = [
  { big: '+680,600', label: 'more New Zealanders since 2015', detail: 'Population grew from 4.61m (2015) to 5.29m (2024).', source: SOURCES.wb + ', ' + WB.pop },
  { big: '7.17%', label: 'inflation at its 2022 peak', detail: 'The highest annual CPI rise of the decade; back to 2.92% by 2024.', source: SOURCES.wb + ', ' + WB.cpi },
  { big: '82.0', label: 'years of life expectancy in 2024', detail: 'Up from 81.6 in 2015 — among the longest-lived peoples on earth.', source: SOURCES.wb + ', ' + WB.life },
  { big: '17.2%', label: 'of the country is now 65 or older', detail: 'Up from 14.6% in 2015. New Zealand is ageing, steadily.', source: SOURCES.wb + ', ' + WB.older },
];

function fmtInt(n) {
  return Math.round(n).toLocaleString('en-NZ');
}

function fmtMoneyB(n) {
  return '$' + n.toFixed(1) + 'bn';
}
