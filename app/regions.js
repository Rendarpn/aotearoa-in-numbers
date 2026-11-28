// AOTEAROA IN NUMBERS — the 16 regions.
// Populations and areas: Stats NZ subnational population estimates,
// June 2025, as published in the "Regions of New Zealand" table
// (checked live 28 Nov 2026). Density is population ÷ land area.
// The map below is a SCHEMATIC: shapes are simplified so the whole
// country fits one panel, and the page says so. Positions follow the
// real geography — Northland at the top, Southland at the bottom.

const REGIONS = [
  { id: 'northland', name: 'Northland', maori: 'Te Tai Tokerau', pop: 201100, area: 12504, seat: 'Whangārei', iso: 'NZ-NTL' },
  { id: 'auckland', name: 'Auckland', maori: 'Tāmaki-makau-rau', pop: 1816000, area: 4941, seat: 'Auckland', iso: 'NZ-AUK' },
  { id: 'waikato', name: 'Waikato', maori: 'Waikato', pop: 532100, area: 23900, seat: 'Hamilton', iso: 'NZ-WKO' },
  { id: 'bay-of-plenty', name: 'Bay of Plenty', maori: 'Te Moana-a-Toi', pop: 351500, area: 12072, seat: 'Whakatāne', iso: 'NZ-BOP' },
  { id: 'gisborne', name: 'Gisborne', maori: 'Te Tairāwhiti', pop: 52700, area: 8385, seat: 'Gisborne', iso: 'NZ-GIS' },
  { id: 'hawkes-bay', name: "Hawke's Bay", maori: 'Te Matau-a-Māui', pop: 179700, area: 14138, seat: 'Napier', iso: 'NZ-HKB' },
  { id: 'taranaki', name: 'Taranaki', maori: 'Taranaki', pop: 130300, area: 7254, seat: 'Stratford', iso: 'NZ-TKI' },
  { id: 'manawatu', name: 'Manawatū-Whanganui', maori: 'Manawatū-Whanganui', pop: 260700, area: 22221, seat: 'Palmerston North', iso: 'NZ-MWT' },
  { id: 'wellington', name: 'Wellington', maori: 'Te Whanga-nui-a-Tara', pop: 543400, area: 8049, seat: 'Wellington', iso: 'NZ-WGN' },
  { id: 'tasman', name: 'Tasman', maori: 'Te Tai-o-Aorere', pop: 59900, area: 9616, seat: 'Richmond', iso: 'NZ-TAS' },
  { id: 'nelson', name: 'Nelson', maori: 'Whakatū', pop: 54300, area: 422, seat: 'Nelson', iso: 'NZ-NSN' },
  { id: 'marlborough', name: 'Marlborough', maori: 'Te Tauihu-o-te-waka', pop: 50800, area: 10458, seat: 'Blenheim', iso: 'NZ-MBH' },
  { id: 'west-coast', name: 'West Coast', maori: 'Te Tai Poutini', pop: 34700, area: 23245, seat: 'Greymouth', iso: 'NZ-WTC' },
  { id: 'canterbury', name: 'Canterbury', maori: 'Waitaha', pop: 698200, area: 44504, seat: 'Christchurch', iso: 'NZ-CAN' },
  { id: 'otago', name: 'Otago', maori: 'Ōtākou', pop: 253900, area: 31186, seat: 'Dunedin', iso: 'NZ-OTA' },
  { id: 'southland', name: 'Southland', maori: 'Murihiku', pop: 104800, area: 31196, seat: 'Invercargill', iso: 'NZ-STL' },
];

const NATIONAL_POP_2025 = REGIONS.reduce((s, r) => s + r.pop, 0);

function regionById(id) {
  return REGIONS.find((r) => r.id === id) || null;
}

function regionShare(region) {
  return (region.pop / NATIONAL_POP_2025) * 100;
}

function regionDensity(region) {
  return region.pop / region.area;
}

// Simplified polygons on a 360 × 540 canvas. Each point is [x, y].
// Rough geography only — the page labels the map schematic.
function shapePoints(id) {
  return (REGION_SHAPES[id] || []).map((p) => p.join(',')).join(' ');
}
const REGION_SHAPES = {
  'northland': [[168, 18], [186, 26], [182, 62], [172, 92], [158, 88], [150, 58], [156, 30]],
  'auckland': [[158, 92], [172, 94], [176, 108], [166, 116], [154, 108]],
  'waikato': [[140, 112], [166, 116], [176, 110], [188, 128], [182, 162], [160, 172], [138, 158], [128, 132]],
  'bay-of-plenty': [[188, 128], [214, 122], [238, 136], [232, 158], [206, 162], [182, 162]],
  'gisborne': [[238, 136], [258, 148], [262, 176], [244, 196], [232, 176], [232, 158]],
  'hawkes-bay': [[206, 162], [232, 158], [232, 176], [244, 196], [232, 222], [206, 224], [196, 196]],
  'taranaki': [[128, 132], [138, 158], [146, 182], [132, 198], [118, 182], [114, 152]],
  'manawatu': [[146, 182], [160, 172], [182, 162], [196, 196], [206, 224], [188, 244], [164, 240], [150, 214]],
  'wellington': [[164, 240], [188, 244], [198, 258], [186, 268], [166, 262], [156, 250]],
  'tasman': [[132, 282], [158, 278], [168, 292], [160, 312], [138, 314], [126, 298]],
  'nelson': [[168, 292], [182, 288], [188, 298], [178, 306], [166, 302]],
  'marlborough': [[188, 288], [214, 282], [226, 296], [216, 314], [192, 314], [188, 298]],
  'west-coast': [[126, 298], [138, 314], [150, 330], [142, 400], [128, 428], [112, 400], [110, 340]],
  'canterbury': [[150, 330], [168, 306], [192, 314], [216, 314], [210, 360], [196, 398], [164, 402], [142, 400]],
  'otago': [[142, 400], [164, 402], [196, 398], [188, 440], [168, 462], [140, 448], [128, 428]],
  'southland': [[128, 428], [140, 448], [168, 462], [162, 492], [138, 500], [116, 478], [112, 448]],
};

// Build the clickable schematic map. Selected region is filled gold;
// the rest are pounamu green. Each polygon carries its region id so
// app.js can wire one click handler on the whole svg.
function buildRegionMap(selectedId) {
  const parts = ['<svg viewBox="0 0 360 540" class="nz-map" role="img" aria-label="Schematic map of New Zealand regions">'];
  for (const r of REGIONS) {
    const sel = r.id === selectedId ? ' selected' : '';
    parts.push(
      '<polygon class="region-shape' + sel + '" data-region="' + r.id + '" points="' + shapePoints(r.id) + '">' +
      '<title>' + r.name + ' — ' + fmtInt(r.pop) + ' people</title></polygon>'
    );
  }
  // Small labels for the biggest regions; the table names them all.
  const labels = [
    ['Auckland', 168, 106], ['Waikato', 152, 142], ['Wellington', 176, 258],
    ['Canterbury', 178, 362], ['Otago', 158, 428], ['Southland', 140, 478],
  ];
  for (const [text, x, y] of labels) {
    parts.push('<text class="map-label" x="' + x + '" y="' + y + '" text-anchor="middle">' + text + '</text>');
  }
  parts.push('</svg>');
  return parts.join('');
}
