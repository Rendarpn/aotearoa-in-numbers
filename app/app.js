// AOTEAROA IN NUMBERS — router and page rendering.
// One job: turn the hash route into a page, and keep every control
// on the page doing what it says it does.

const view = document.getElementById('view');

const state = {
  year: 2024,
  region: 'auckland',
  sortKey: 'pop',
  sortDir: -1,
  query: '',
  stand: { age: 38, region: 'auckland', work: 'employed' },
  standShown: true,
};

function route() {
  const hash = (location.hash || '#/overview').replace(/^#\//, '');
  const name = ['overview', 'people', 'economy', 'prices', 'work', 'regions', 'sources'].includes(hash) ? hash : 'overview';
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-route') === name);
  });
  window.scrollTo(0, 0);
  if (name === 'overview') renderOverview();
  else if (name === 'people') renderPeople();
  else if (name === 'economy') renderEconomy();
  else if (name === 'prices') renderPrices();
  else if (name === 'work') renderWork();
  else if (name === 'regions') renderRegions();
  else renderSources();
}

window.addEventListener('hashchange', route);

// ---- shared bits ----

function srcLine(code) {
  return '<p class="src">Source: ' + SOURCES.wb + ', ' + code + ' · Checked ' + CHECKED + '.</p>';
}

function yearSlider() {
  return '<div class="year-bar"><label for="yearRange">Year</label>' +
    '<input type="range" id="yearRange" min="2015" max="2024" step="1" value="' + state.year + '" aria-label="Choose a year">' +
    '<span class="year-readout" id="yearReadout">' + state.year + '</span>' +
    '<span class="year-note">Move the slider — every figure and chart on this page re-draws for that year.</span></div>';
}

function wireYearSlider() {
  const slider = document.getElementById('yearRange');
  if (!slider) return;
  slider.addEventListener('input', () => {
    state.year = parseInt(slider.value, 10);
    document.getElementById('yearReadout').textContent = state.year;
    route();
  });
}

function deltaText(series, year, unit, decimals) {
  const d = changeOnLastYear(series, year);
  if (d === null) return 'First year of the series.';
  const sign = d > 0 ? '+' : '';
  const cls = d >= 0 ? 'up' : 'down';
  const arrow = d >= 0 ? '▲' : '▼';
  const shown = (decimals == null || decimals === 0) ? fmtInt(d) : d.toFixed(decimals);
  return '<b class="' + cls + '">' + arrow + ' ' + sign + shown + unit + '</b> on the previous year';
}

function kpiCard(label, value, delta, source) {
  return '<div class="kpi"><div class="kpi-label">' + label + '</div>' +
    '<div class="kpi-value">' + value + '</div>' +
    '<div class="kpi-delta">' + delta + '</div>' +
    '<div class="kpi-src">' + source + '</div></div>';
}

// ---- overview ----

function renderOverview() {
  const y = state.year;
  const pop = valueAt(SERIES.pop, y);
  const gdp = valueAt(SERIES.gdp, y);
  const gdppc = valueAt(SERIES.gdppc, y);
  const cpi = valueAt(SERIES.cpi, y);
  const unemp = valueAt(SERIES.unemp, y);
  const life = valueAt(SERIES.life, y);

  let html = '<div class="page-head"><h2>New Zealand, in numbers</h2>' +
    '<p class="lede">One country, ten years of official statistics — population, money, prices, work and where ' +
    'everyone lives. Pick a year and the whole page re-draws.</p></div>';

  html += '<div class="hero"><div class="hero-text"><h2>Aotearoa, counted.</h2>' +
    '<p>From 4.61 million people in 2015 to 5.29 million in 2024, New Zealand grew, inflated, ' +
    'recovered and aged — and every step of it is in the official record. This site puts that record in plain language.</p></div>' +
    '<div class="hero-number"><div class="big">' + (pop / 1000000).toFixed(2) + ' <small>million</small></div>' +
    '<div class="cap">people in New Zealand, ' + y + ' · World Bank, ' + WB.pop + '</div></div></div>';

  html += yearSlider();

  html += '<div class="kpis">' +
    kpiCard('Population', fmtInt(pop), deltaText(SERIES.pop, y, '', 0).replace('▲ ', '▲ ').replace('▼ ', '▼ '), 'World Bank · ' + WB.pop + ' · ' + y) +
    kpiCard('GDP', fmtMoneyB(gdp), deltaText(SERIES.gdp, y, 'bn', 1), 'World Bank · ' + WB.gdp + ' · ' + y) +
    kpiCard('GDP per person', '$' + fmtInt(gdppc), deltaText(SERIES.gdppc, y, '', 0), 'World Bank · ' + WB.gdppc + ' · ' + y) +
    kpiCard('Inflation (CPI)', cpi.toFixed(2) + '%', deltaText(SERIES.cpi, y, ' pts', 2), 'World Bank · ' + WB.cpi + ' · ' + y) +
    kpiCard('Unemployment', unemp.toFixed(1) + '%', deltaText(SERIES.unemp, y, ' pts', 2), 'World Bank · ' + WB.unemp + ' · ' + y) +
    kpiCard('Life expectancy', life.toFixed(1) + ' years', deltaText(SERIES.life, y, ' yrs', 2), 'World Bank · ' + WB.life + ' · ' + y) +
    '</div>';

  html += '<div class="chart-grid"><div class="chart-card"><h4>Population, 2015–' + y + '</h4>' +
    '<p class="headline">New Zealand added <b>' + fmtInt(pop - SERIES.pop[0]) + ' people</b> in nine years — ' +
    'and ' + fmtInt(pop - valueAt(SERIES.pop, 2023)) + ' of them in the last year alone.</p>' +
    lineChart({ values: SERIES.pop, divisor: 1e6, unit: 'm', decimals: 2, highlightYear: y, color: '#14532d' }) +
    srcLine(WB.pop) + '</div>' +
    '<div class="chart-card"><h4>Inflation (CPI), 2015–' + y + '</h4>' +
    '<p class="headline">Prices rose <b>' + cpi.toFixed(2) + '%</b> in ' + y + ' — down from the decade peak of ' +
    '<b>7.17%</b> in 2022, but still above the calm years before 2021.</p>' +
    lineChart({ values: SERIES.cpi, unit: '%', decimals: 1, highlightYear: y, color: '#9b2c2c' }) +
    srcLine(WB.cpi) + '</div></div>';

  html += '<div class="section"><h3>The story in four numbers</h3>' +
    '<p class="hint">The decade at a glance — each number is a real, sourced figure.</p><div class="story">';
  for (const s of STORY_NUMBERS) {
    html += '<div class="story-item"><div class="n">' + s.big + '</div><div class="t">' + s.label + '</div>' +
      '<p>' + s.detail + '</p><div class="s">' + s.source + ' · Checked ' + CHECKED + '</div></div>';
  }
  html += '</div></div>';

  html += '<div class="section"><h3>Find yourself in the statistics</h3>' +
    '<p class="hint">Three questions place you in the real national distributions — ' +
    '<a href="#/work">Where do you stand?</a></p></div>';

  view.innerHTML = html;
  wireYearSlider();
}

// ---- people ----

function renderPeople() {
  const y = state.year;
  const rows = [
    { label: 'Aged 0–14', value: valueAt(SERIES.young, y), color: '#1b6b3a' },
    { label: 'Aged 15–64', value: valueAt(SERIES.working, y), color: '#14532d' },
    { label: 'Aged 65+', value: valueAt(SERIES.older, y), color: '#c9a227' },
  ];
  let html = '<div class="page-head"><h2>People</h2>' +
    '<p class="lede">Who lives in New Zealand, how old they are, and how that is changing.</p></div>';
  html += yearSlider();
  html += '<div class="chart-grid"><div class="chart-card"><h4>Population, 2015–' + y + '</h4>' +
    '<p class="headline">In ' + y + ', <b>' + fmtInt(valueAt(SERIES.pop, y)) + ' people</b> lived in New Zealand — ' +
    'up ' + (valueAt(SERIES.pop, y) / SERIES.pop[0] * 100 - 100).toFixed(1) + '% on 2015.</p>' +
    lineChart({ values: SERIES.pop, divisor: 1e6, unit: 'm', decimals: 2, highlightYear: y }) +
    srcLine(WB.pop) + '</div>' +
    '<div class="chart-card"><h4>Age structure, ' + y + '</h4>' +
    '<p class="headline">The country is ageing: <b>' + valueAt(SERIES.older, y).toFixed(1) + '% are 65 or older</b>, ' +
    'up from 14.6% in 2015, while children fell to ' + valueAt(SERIES.young, y).toFixed(1) + '%.</p>' +
    barChart(rows, '%') +
    '<p class="src">Source: ' + SOURCES.wb + ', ' + WB.young + ' / ' + WB.working + ' / ' + WB.older + ' · Checked ' + CHECKED + '.</p></div></div>';

  html += '<div class="section"><div class="story">' +
    '<div class="story-item"><div class="n">17.8%</div><div class="t">identify as Māori</div>' +
    '<p>Nearly one in five New Zealanders identified as Māori in Census 2023 — up from 16.5% in 2018.</p>' +
    '<div class="s">' + CENSUS.source + ' · Checked ' + CHECKED + '</div></div>' +
    '<div class="story-item"><div class="n">38.1</div><div class="t">median age, in years</div>' +
    '<p>Half the country is older than 38.1 and half is younger (Census 2023). Compare yourself on the Work page.</p>' +
    '<div class="s">' + CENSUS.source + ' · Checked ' + CHECKED + '</div></div>' +
    '<div class="story-item"><div class="n">34.0%</div><div class="t">live in Auckland</div>' +
    '<p>Auckland alone holds 1,816,000 people — more than the whole South Island combined (1,256,600).</p>' +
    '<div class="s">' + SOURCES.subnational + ' · Checked ' + CHECKED + '</div></div>' +
    '<div class="story-item"><div class="n">82.0</div><div class="t">years of life expectancy</div>' +
    '<p>A baby born in 2024 can expect 82.0 years — 81.6 in 2015, 82.3 at the 2020 peak.</p>' +
    '<div class="s">' + SOURCES.wb + ', ' + WB.life + ' · Checked ' + CHECKED + '</div></div>' +
    '</div></div>';

  html += '<div class="section"><h3>Where people live</h3>' +
    '<p class="hint">The full regional picture — map, table and densities — is on the ' +
    '<a href="#/regions">Regions</a> page.</p></div>';

  view.innerHTML = html;
  wireYearSlider();
}

// ---- economy ----

function renderEconomy() {
  const y = state.year;
  const gdp = valueAt(SERIES.gdp, y);
  const growth = valueAt(SERIES.growth, y);
  const exp = valueAt(SERIES.exports, y);
  const imp = valueAt(SERIES.imports, y);
  let html = '<div class="page-head"><h2>Economy</h2>' +
    '<p class="lede">How much New Zealand makes, how fast it grows, and what it is made of.</p></div>';
  html += yearSlider();
  html += '<div class="kpis">' +
    kpiCard('GDP', fmtMoneyB(gdp), deltaText(SERIES.gdp, y, 'bn', 1), 'World Bank · ' + WB.gdp + ' · ' + y) +
    kpiCard('GDP growth', growth.toFixed(2) + '%', deltaText(SERIES.growth, y, ' pts', 2), 'World Bank · ' + WB.growth + ' · ' + y) +
    kpiCard('GDP per person', '$' + fmtInt(valueAt(SERIES.gdppc, y)), deltaText(SERIES.gdppc, y, '', 0), 'World Bank · ' + WB.gdppc + ' · ' + y) +
    '</div>';
  html += '<div class="chart-grid"><div class="chart-card"><h4>GDP, 2015–' + y + '</h4>' +
    '<p class="headline">The economy was worth <b>' + fmtMoneyB(gdp) + '</b> in ' + y + ' — ' +
    (gdp / SERIES.gdp[0] * 100 - 100).toFixed(0) + '% larger than in 2015 in current dollars.</p>' +
    lineChart({ values: SERIES.gdp, unit: 'bn', decimals: 0, highlightYear: y }) +
    srcLine(WB.gdp) + '</div>' +
    '<div class="chart-card"><h4>Real GDP growth, 2015–' + y + '</h4>' +
    '<p class="headline">Growth in ' + y + ' was <b>' + growth.toFixed(2) + '%</b> — ' +
    (growth < 0 ? 'the economy shrank, the only fall of the decade outside 2020.' : 'after the 2021 rebound of 4.30%, growth has cooled every year since.') + '</p>' +
    lineChart({ values: SERIES.growth, unit: '%', decimals: 1, highlightYear: y, color: '#1b6b3a' }) +
    srcLine(WB.growth) + '</div></div>';

  html += '<div class="section"><h3>What the economy is made of — 2023</h3>' +
    '<p class="hint">Shares of value added. 2024 sector splits were not yet published by the World Bank when we checked, so we show 2023 — the latest year available — and say so.</p>' +
    '<div class="chart-card">' + barChart(SECTORS_2023.map((s) => ({ label: s.name, value: s.share, color: '#14532d' })), '%') +
    '<p class="src">Source: ' + SOURCES.wb + ', ' + WB.services + ' / ' + WB.industry + ' / ' + WB.agriculture + ' (2023) · Checked ' + CHECKED + '.</p></div></div>';

  html += '<div class="section"><h3>Trade with the world — ' + y + '</h3>' +
    '<p class="hint">Exports of goods and services were <b>' + exp.toFixed(1) + '% of GDP</b>; imports were ' +
    '<b>' + imp.toFixed(1) + '% of GDP</b>. New Zealand buys slightly more than it sells.</p>' +
    '<p class="src">Source: ' + SOURCES.wb + ', ' + WB.exports + ' / ' + WB.imports + ' · Checked ' + CHECKED + '.</p></div>';

  view.innerHTML = html;
  wireYearSlider();
}

// ---- prices ----

function renderPrices() {
  const y = state.year;
  const cpi = valueAt(SERIES.cpi, y);
  let html = '<div class="page-head"><h2>Prices</h2>' +
    '<p class="lede">What inflation did to New Zealanders\' money — the calm years, the 2022 spike, and the way back.</p></div>';
  html += yearSlider();
  html += '<div class="chart-card"><h4>Consumer price inflation, 2015–' + y + '</h4>' +
    '<p class="headline">In ' + y + ', prices rose <b>' + cpi.toFixed(2) + '%</b>. ' +
    'The decade\'s story is the spike: 3.94% in 2021, <b>7.17% in 2022</b>, then 5.73% in 2023 as it fell back.</p>' +
    lineChart({ values: SERIES.cpi, unit: '%', decimals: 1, highlightYear: y, color: '#9b2c2c' }) +
    srcLine(WB.cpi) + '</div>';

  html += '<div class="section"><h3>Inflation, year by year</h3>' +
    '<table class="data"><thead><tr><th>Year</th><th class="num">CPI inflation</th><th>What it meant</th></tr></thead><tbody>';
  const notes = {
    2015: 'Barely moving — the calmest year of the decade.',
    2016: 'Still under 1%.',
    2017: 'Back toward 2%.',
    2018: 'Settled around 1.6%.',
    2019: 'Steady at 1.6%.',
    2020: 'Pandemic year, prices barely stirred.',
    2021: 'The climb begins.',
    2022: 'The decade peak — the fastest price rises in a generation.',
    2023: 'Falling, but still high.',
    2024: 'Back inside the 1–3% target band.',
  };
  for (let i = YEARS.length - 1; i >= 0; i--) {
    html += '<tr><td>' + YEARS[i] + '</td><td class="num">' + SERIES.cpi[i].toFixed(2) + '%</td><td>' + notes[YEARS[i]] + '</td></tr>';
  }
  html += '</tbody></table>' + srcLine(WB.cpi) + '</div>';

  view.innerHTML = html;
  wireYearSlider();
}

// ---- work & "Where do you stand?" ----

function renderWork() {
  const y = state.year;
  const unemp = valueAt(SERIES.unemp, y);
  const labour = valueAt(SERIES.labour, y);
  const employed = Math.round(labour * (1 - unemp / 100));
  let html = '<div class="page-head"><h2>Work &amp; you</h2>' +
    '<p class="lede">Jobs, unemployment and the labour force — then three questions that place you in the picture.</p></div>';
  html += yearSlider();
  html += '<div class="chart-grid"><div class="chart-card"><h4>Unemployment, 2015–' + y + '</h4>' +
    '<p class="headline">In ' + y + ', <b>' + unemp.toFixed(1) + '%</b> of the labour force was unemployed — ' +
    'up from the decade low of 3.30% in 2022, but below the 5.42% of 2015.</p>' +
    lineChart({ values: SERIES.unemp, unit: '%', decimals: 1, highlightYear: y }) +
    srcLine(WB.unemp) + '</div>' +
    '<div class="chart-card"><h4>The labour force, ' + y + '</h4>' +
    '<p class="headline"><b>' + fmtInt(labour) + ' people</b> were in the labour force in ' + y + '. ' +
    'About <b>' + fmtInt(employed) + '</b> of them were employed.</p>' +
    '<p>That leaves roughly ' + fmtInt(valueAt(SERIES.pop, y) - labour) + ' people — children, students, ' +
    'retirees and others — outside the labour force altogether.</p>' +
    '<p class="src">Source: ' + SOURCES.wb + ', ' + WB.labour + ' and ' + WB.unemp + ' · Checked ' + CHECKED + '.</p></div></div>';

  html += '<div class="section" id="stand"><h3>Where do you stand?</h3>' +
    '<p class="hint">Answer three questions and this site places you in the real national distributions. ' +
    'Nothing you type leaves your browser.</p>' +
    '<div class="stand"><div class="stand-form">' +
    '<label for="standAge">Your age</label>' +
    '<input type="number" id="standAge" min="0" max="110" value="' + state.stand.age + '">' +
    '<label for="standRegion">Your region</label>' +
    '<select id="standRegion">' +
    REGIONS.map((r) => '<option value="' + r.id + '"' + (r.id === state.stand.region ? ' selected' : '') + '>' + r.name + '</option>').join('') +
    '</select>' +
    '<label for="standWork">Your work situation</label>' +
    '<select id="standWork">' +
    '<option value="employed"' + (state.stand.work === 'employed' ? ' selected' : '') + '>Employed</option>' +
    '<option value="unemployed"' + (state.stand.work === 'unemployed' ? ' selected' : '') + '>Looking for work</option>' +
    '<option value="studying"' + (state.stand.work === 'studying' ? ' selected' : '') + '>Studying</option>' +
    '<option value="retired"' + (state.stand.work === 'retired' ? ' selected' : '') + '>Retired</option>' +
    '<option value="outside"' + (state.stand.work === 'outside' ? ' selected' : '') + '>Not in the labour force</option>' +
    '</select>' +
    '<button class="btn" id="standGo" type="button">See where I stand</button>' +
    '</div><div class="stand-result" id="standResult"></div></div></div>';

  view.innerHTML = html;
  wireYearSlider();
  document.getElementById('standGo').addEventListener('click', () => {
    state.stand.age = Math.max(0, Math.min(110, parseInt(document.getElementById('standAge').value, 10) || 0));
    state.stand.region = document.getElementById('standRegion').value;
    state.stand.work = document.getElementById('standWork').value;
    state.standShown = true;
    showStandResult();
  });
  showStandResult();
}

function showStandResult() {
  const box = document.getElementById('standResult');
  if (!box) return;
  const age = state.stand.age;
  const region = regionById(state.stand.region);
  const y = 2024;
  const unemp = valueAt(SERIES.unemp, y);
  const labour = valueAt(SERIES.labour, y);
  const pop = valueAt(SERIES.pop, y);
  const employed = Math.round(labour * (1 - unemp / 100));

  const group = age <= 14 ? { name: 'children aged 0–14', share: valueAt(SERIES.young, y) }
    : age >= 65 ? { name: 'people aged 65 and over', share: valueAt(SERIES.older, y) }
    : { name: 'working-age people, 15–64', share: valueAt(SERIES.working, y) };
  const ageVsMedian = age > CENSUS.medianAge
    ? 'older than the median New Zealander (' + CENSUS.medianAge + ' years)'
    : age < CENSUS.medianAge
    ? 'younger than the median New Zealander (' + CENSUS.medianAge + ' years)'
    : 'exactly the median age of New Zealand (' + CENSUS.medianAge + ' years)';
  const oneIn = Math.round(100 / regionShare(region));

  let workLine;
  if (state.stand.work === 'employed') {
    workLine = 'You are one of about <b>' + fmtInt(employed) + ' employed New Zealanders</b> — ' +
      (100 - unemp).toFixed(1) + '% of the ' + fmtInt(labour) + '-strong labour force.';
  } else if (state.stand.work === 'unemployed') {
    workLine = 'You are one of about <b>' + fmtInt(labour - employed) + ' New Zealanders looking for work</b> — ' +
      'the unemployment rate is ' + unemp.toFixed(1) + '% (2024).';
  } else if (state.stand.work === 'studying') {
    workLine = 'Students sit mostly outside the labour force — about <b>' + fmtInt(pop - labour) + ' people</b>, ' +
      ((pop - labour) / pop * 100).toFixed(1) + '% of the country, are not in the labour force at all.';
  } else if (state.stand.work === 'retired') {
    workLine = 'Retirees are part of the ' + valueAt(SERIES.older, y).toFixed(1) + '% of New Zealanders aged 65 and over — ' +
      'a group that has grown every single year of the decade.';
  } else {
    workLine = 'About <b>' + ((pop - labour) / pop * 100).toFixed(1) + '% of New Zealanders</b> are outside the ' +
      'labour force — children, students, retirees and carers among them.';
  }

  box.innerHTML = '<h4>Here is where you stand</h4>' +
    '<p class="verdict">At <b>' + age + '</b>, you are ' + ageVsMedian + '.</p>' +
    '<ul>' +
    '<li><b>Age:</b> you belong to the ' + group.name + ' — ' + group.share.toFixed(1) + '% of the country (2024).</li>' +
    '<li><b>Place:</b> ' + region.name + ' holds ' + fmtInt(region.pop) + ' people — ' +
    regionShare(region).toFixed(1) + '% of New Zealand, about <b>1 in ' + oneIn + '</b> New Zealanders.</li>' +
    '<li><b>Work:</b> ' + workLine + '</li>' +
    '</ul>' +
    '<p class="src">Sources: World Bank, ' + WB.young + ' / ' + WB.working + ' / ' + WB.older + ' / ' + WB.unemp + ' / ' + WB.labour +
    ' (2024); ' + CENSUS.source + ' (median age); ' + SOURCES.subnational + '. Checked ' + CHECKED + '.</p>';
}

// ---- regions ----

function renderRegions() {
  let html = '<div class="page-head"><h2>Regions</h2>' +
    '<p class="lede">Sixteen regions, one country. Click a region on the map — or a row in the table — ' +
    'to see it up close.</p></div>';
  html += '<div class="regions-layout"><div><div class="map-panel">' + buildRegionMap(state.region) +
    '<p class="hint" style="margin:10px 0 0">Schematic map — shapes are simplified. North Island on top, South Island below.</p></div>' +
    '<div class="region-detail" id="regionDetail"></div></div>' +
    '<div><input class="search-box" id="regionSearch" type="search" placeholder="Search regions…" aria-label="Search regions" value="' + state.query + '">' +
    '<table class="data" id="regionTable"><thead><tr>' +
    '<th><button data-sort="name" type="button">Region ↕</button></th>' +
    '<th class="num"><button data-sort="pop" type="button">Population ↕</button></th>' +
    '<th class="num"><button data-sort="area" type="button">Area km² ↕</button></th>' +
    '<th class="num"><button data-sort="density" type="button">People / km² ↕</button></th>' +
    '</tr></thead><tbody id="regionRows"></tbody></table>' +
    '<p class="src">Source: ' + SOURCES.subnational + ' · Checked ' + CHECKED + '.</p></div></div>';

  view.innerHTML = html;
  drawRegionDetail();
  drawRegionRows();

  document.querySelector('.nz-map').addEventListener('click', (e) => {
    const poly = e.target.closest('[data-region]');
    if (!poly) return;
    state.region = poly.getAttribute('data-region');
    document.querySelectorAll('.region-shape').forEach((p) => {
      p.classList.toggle('selected', p.getAttribute('data-region') === state.region);
    });
    drawRegionDetail();
    drawRegionRows();
  });
  document.getElementById('regionSearch').addEventListener('input', (e) => {
    state.query = e.target.value;
    drawRegionRows();
  });
  document.querySelectorAll('#regionTable th button').forEach((b) => {
    b.addEventListener('click', () => {
      const key = b.getAttribute('data-sort');
      if (state.sortKey === key) state.sortDir *= -1;
      else { state.sortKey = key; state.sortDir = key === 'name' ? 1 : -1; }
      drawRegionRows();
    });
  });
}

function drawRegionDetail() {
  const box = document.getElementById('regionDetail');
  if (!box) return;
  const r = regionById(state.region);
  const rank = [...REGIONS].sort((a, b) => b.pop - a.pop).findIndex((x) => x.id === r.id) + 1;
  box.innerHTML = '<h4>' + r.name + '</h4><p class="maori">' + r.maori + ' · ' + r.iso + '</p>' +
    '<dl><dt>Population</dt><dd>' + fmtInt(r.pop) + ' (' + regionShare(r).toFixed(1) + '% of New Zealand)</dd>' +
    '<dt>Rank</dt><dd>#' + rank + ' of 16 by population</dd>' +
    '<dt>Land area</dt><dd>' + fmtInt(r.area) + ' km²</dd>' +
    '<dt>Density</dt><dd>' + regionDensity(r).toFixed(1) + ' people per km²</dd>' +
    '<dt>Council seat</dt><dd>' + r.seat + '</dd></dl>' +
    '<p class="src">Source: ' + SOURCES.subnational + ' · Checked ' + CHECKED + '.</p>';
}

function drawRegionRows() {
  const body = document.getElementById('regionRows');
  if (!body) return;
  const q = state.query.trim().toLowerCase();
  let rows = REGIONS.filter((r) => !q || r.name.toLowerCase().includes(q) || r.maori.toLowerCase().includes(q));
  const key = state.sortKey;
  rows.sort((a, b) => {
    const av = key === 'density' ? regionDensity(a) : a[key];
    const bv = key === 'density' ? regionDensity(b) : b[key];
    if (typeof av === 'string') return av.localeCompare(bv) * state.sortDir;
    return (av - bv) * state.sortDir;
  });
  body.innerHTML = rows.map((r) =>
    '<tr class="' + (r.id === state.region ? 'selected' : '') + '" data-region="' + r.id + '">' +
    '<td><strong>' + r.name + '</strong><br><span style="color:var(--muted);font-size:12px">' + r.maori + '</span></td>' +
    '<td class="num">' + fmtInt(r.pop) + '</td>' +
    '<td class="num">' + fmtInt(r.area) + '</td>' +
    '<td class="num">' + regionDensity(r).toFixed(1) + '</td></tr>'
  ).join('') || '<tr><td colspan="4">No region matches that search.</td></tr>';
  body.querySelectorAll('tr[data-region]').forEach((tr) => {
    tr.addEventListener('click', () => {
      state.region = tr.getAttribute('data-region');
      document.querySelectorAll('.region-shape').forEach((p) => {
        p.classList.toggle('selected', p.getAttribute('data-region') === state.region);
      });
      drawRegionDetail();
      drawRegionRows();
    });
  });
}

// ---- sources ----

function renderSources() {
  const items = [
    { title: 'World Bank, World Development Indicators', body: 'Population, GDP, GDP per person, inflation, unemployment, life expectancy, growth, age structure, labour force and trade — annual series 2015–2024, read live from the public World Bank API (api.worldbank.org/v2/country/NZL/indicator/…). Indicator codes are printed beside every figure on this site.' },
    { title: 'Stats NZ, Census 2023', body: 'Share of people identifying as Māori (17.8%) and median age (38.1 years).' },
    { title: 'Stats NZ, Subnational population estimates, June 2025', body: 'Population, land area and density for all 16 regions on the Regions page.' },
  ];
  let html = '<div class="page-head"><h2>Sources &amp; method</h2>' +
    '<p class="lede">Every figure on this site names its source and year where it appears. ' +
    'This page collects them in one place.</p></div><div class="src-list">';
  for (const it of items) {
    html += '<div class="src-item"><h4>' + it.title + '</h4><p>' + it.body + '</p>' +
      '<p class="checked">Checked ' + CHECKED + '</p></div>';
  }
  html += '</div><div class="section"><h3>Method</h3>' +
    '<p>Figures are shown exactly as their sources publish them. Where a source had not yet published a year ' +
    '(for example, the 2024 sector shares), the site shows the latest published year and says so — it never fills ' +
    'a gap with a guess. Percentages are rounded to one or two decimals; counts are rounded to the nearest person ' +
    'only where the source itself rounds. The "Where do you stand?" tool does arithmetic on the published figures ' +
    'shown beside its results, and nothing you type into it leaves your browser.</p></div>' +
    '<div class="disclaimer"><strong>Independent site.</strong> Aotearoa in Numbers is not Stats NZ ' +
    '(Tatauranga Aotearoa), not the New Zealand Government, and not affiliated with either. It re-presents ' +
    'public official statistics in plain language.</div>';
  view.innerHTML = html;
}

route();
