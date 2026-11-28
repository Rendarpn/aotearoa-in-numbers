// AOTEAROA IN NUMBERS — hand-drawn SVG charts.
// No chart library: every chart is a string of SVG built from the
// verified series in data.js, so the first load stays tiny.

const CHART_W = 640;
const CHART_H = 260;
const PAD = { left: 58, right: 14, top: 16, bottom: 30 };

function niceTicks(min, max, count) {
  const span = max - min || 1;
  const step = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const s = nice * mag;
  const ticks = [];
  for (let v = Math.ceil(min / s) * s; v <= max + 1e-9; v += s) ticks.push(v);
  return ticks;
}

function fmtTick(v, decimals) {
  if (Math.abs(v) >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'k';
  return v.toFixed(decimals == null ? 1 : decimals);
}

// Line chart over YEARS. opts: {values, unit, decimals, highlightYear,
// color, divisor} — divisor rescales big values before drawing
// (e.g. 1e6 turns a population series into millions).
function lineChart(opts) {
  const values = opts.values.map((v) => v / (opts.divisor || 1));
  const years = YEARS;
  const w = CHART_W, h = CHART_H;
  const iw = w - PAD.left - PAD.right;
  const ih = h - PAD.top - PAD.bottom;
  let min = Math.min.apply(null, values);
  let max = Math.max.apply(null, values);
  const pad = (max - min) * 0.12 || 1;
  min -= pad; max += pad;
  const x = (i) => PAD.left + (i / (years.length - 1)) * iw;
  const y = (v) => PAD.top + (1 - (v - min) / (max - min)) * ih;
  const ticks = niceTicks(min, max, 4);
  const out = [];
  out.push('<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart" role="img" aria-label="Line chart, ' + years[0] + ' to ' + years[years.length - 1] + '">');
  for (const t of ticks) {
    out.push('<line x1="' + PAD.left + '" y1="' + y(t).toFixed(1) + '" x2="' + (w - PAD.right) + '" y2="' + y(t).toFixed(1) + '" class="grid"/>');
    out.push('<text x="' + (PAD.left - 8) + '" y="' + (y(t) + 4).toFixed(1) + '" class="tick" text-anchor="end">' + fmtTick(t, opts.decimals) + (opts.unit || '') + '</text>');
  }
  for (let i = 0; i < years.length; i++) {
    out.push('<text x="' + x(i).toFixed(1) + '" y="' + (h - 8) + '" class="tick" text-anchor="middle">' + years[i] + '</text>');
  }
  const line = values.map((v, i) => (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
  const area = line + ' L' + x(years.length - 1).toFixed(1) + ',' + (PAD.top + ih) + ' L' + x(0).toFixed(1) + ',' + (PAD.top + ih) + ' Z';
  out.push('<path d="' + area + '" class="area" fill="' + (opts.color || '#14532d') + '"/>');
  out.push('<path d="' + line + '" class="line" stroke="' + (opts.color || '#14532d') + '"/>');
  for (let i = 0; i < years.length; i++) {
    const hot = opts.highlightYear === years[i];
    out.push('<circle cx="' + x(i).toFixed(1) + '" cy="' + y(values[i]).toFixed(1) + '" r="' + (hot ? 6 : 3.5) + '" class="' + (hot ? 'dot hot' : 'dot') + '"/>');
    if (hot) {
      out.push('<text x="' + x(i).toFixed(1) + '" y="' + (y(values[i]) - 12).toFixed(1) + '" class="hot-label" text-anchor="middle">' + fmtTick(values[i], opts.decimals) + (opts.unit || '') + '</text>');
    }
  }
  out.push('</svg>');
  return out.join('');
}

// Horizontal bars for one year of age shares (or any labelled values).
// rows: [{label, value, color}]
function barChart(rows, unit) {
  const w = CHART_W, h = 40 + rows.length * 52;
  const out = [];
  out.push('<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart bars" role="img" aria-label="Bar chart">');
  const max = Math.max.apply(null, rows.map((r) => r.value));
  rows.forEach((r, i) => {
    const y = 18 + i * 52;
    const bw = Math.max(4, (r.value / max) * (w - 220));
    out.push('<text x="0" y="' + (y + 15) + '" class="bar-label">' + r.label + '</text>');
    out.push('<rect x="150" y="' + y + '" width="' + bw.toFixed(1) + '" height="26" rx="4" fill="' + (r.color || '#14532d') + '"/>');
    out.push('<text x="' + (150 + bw + 10).toFixed(1) + '" y="' + (y + 18) + '" class="bar-value">' + r.value.toFixed(1) + (unit || '') + '</text>');
  });
  out.push('</svg>');
  return out.join('');
}
