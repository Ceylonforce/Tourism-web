// Saphaya Sri Lanka — GPU-Composited Interactive Island Atlas & Route Explorer
// 60fps scroll-scrubbed regional zoom using native sticky + CSS transform/opacity only.

import { icon, escapeHtml, formatUSD } from './icons.js';
import { openBookingModal, openQuoteModal, openGalleryLightbox } from './booking.js';
import {
  WORLD_SCALE,
  WORLD_CENTER_LON,
  WORLD_CENTER_MY,
  SL_SCALE,
  WORLD_MAIN_WEST,
  WORLD_MAIN_EAST,
  WORLD_SL_PATH,
  WORLD_MAJOR_ISLANDS,
  WORLD_MINOR_ISLANDS,
  SL_LAND_PATH,
  SL_PROVINCES_PATH,
  SL_CITY_COORDS
} from './atlas-geo.js';
import { createIsland3D } from './island-3d.js';

/* Smooth Catmull-Rom → Cubic Bézier SVG path builder (for tour routes) */
function smoothPath(points, closed = false, tension = 0.2) {
  if (!points || points.length < 2) return '';
  const n = points.length;
  const pt = (i) => {
    if (closed) return points[(i + n) % n];
    return points[Math.max(0, Math.min(n - 1, i))];
  };

  let d = `M ${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  const count = closed ? n : n - 1;

  for (let i = 0; i < count; i++) {
    const p0 = pt(i - 1);
    const p1 = pt(i);
    const p2 = pt(i + 1);
    const p3 = pt(i + 2);

    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }

  return closed ? `${d} Z` : d;
}

/* 11 Curated Destinations projected from real GPS coordinates via SL_CITY_COORDS */
export const ATLAS_PLACES = [
  {
    id: 'colombo',
    name: 'Colombo & Airport',
    shortName: 'Colombo',
    region: 'Western Gateway',
    ...SL_CITY_COORDS.colombo,
    image: 'images/destinations/colombo.jpg',
    signature: 'CMB Arrival & Coastal Capital',
    bestSeason: 'Year-Round',
    code: 'LKA-01',
    coords: '6.9271° N · 79.8612° E',
    elevation: '12m · Coastal Capital',
    drive: '40m from CMB',
    description:
      'Your private chauffeur meets you at Bandaranaike International Airport (CMB) — opening smoothly onto colonial architecture, oceanfront promenades, and curated dining.',
    tourSlug: '12-day-grand-sri-lanka'
  },
  {
    id: 'anuradhapura',
    name: 'Anuradhapura',
    shortName: 'Anuradhapura',
    region: 'Sacred Ancient Capital',
    ...SL_CITY_COORDS.anuradhapura,
    image: 'images/destinations/anuradhapura-panorama.jpg',
    signature: 'Two-Millennia-Old Stupas',
    bestSeason: 'May – Sep & Jan – Mar',
    code: 'LKA-02',
    coords: '8.3114° N · 80.4037° E',
    elevation: '81m · Ancient Plains',
    drive: '3h 45m from CMB',
    description:
      'Sri Lanka’s earliest royal capital preserves colossal brick stupas, tranquil monasteries, and the revered Sri Maha Bodhi tree beneath wide northern skies.',
    tourSlug: '15-day-ultimate-explorer'
  },
  {
    id: 'sigiriya',
    name: 'Sigiriya Lion Rock',
    shortName: 'Sigiriya',
    region: 'Cultural Triangle',
    ...SL_CITY_COORDS.sigiriya,
    image: 'images/destinations/sigiriya-panorama.jpg',
    signature: '5th-Century Sky Citadel',
    bestSeason: 'Jan – Apr & Jul – Sep',
    code: 'LKA-03',
    coords: '7.9570° N · 80.7603° E',
    elevation: '349m · Basalt Monolith',
    drive: '3h 30m from CMB',
    description:
      'Rising 200 metres above central jungle canopy, this UNESCO rock fortress holds mirror-wall poetry, celestial frescoes, and terraced royal water gardens.',
    tourSlug: '7-day-classic-ceylon'
  },
  {
    id: 'trincomalee',
    name: 'Trincomalee',
    shortName: 'Trincomalee',
    region: 'Unspoiled East Coast',
    ...SL_CITY_COORDS.trincomalee,
    image: 'images/destinations/trincomalee.jpg',
    signature: 'Nilaveli & Pigeon Island Reef',
    bestSeason: 'May – Oct',
    code: 'LKA-04',
    coords: '8.5874° N · 81.2152° E',
    elevation: '8m · East Bay Reef',
    drive: '5h 15m from CMB',
    description:
      'Sweeping alabaster bays, crystalline east-coast snorkeling reefs, and cliffside shrines framed by calm Indian Ocean horizons.',
    tourSlug: '15-day-ultimate-explorer'
  },
  {
    id: 'kandy',
    name: 'Sacred City of Kandy',
    shortName: 'Kandy',
    region: 'Hill Capital',
    ...SL_CITY_COORDS.kandy,
    image: 'images/destinations/kandy-panorama.jpg',
    signature: 'Temple of the Sacred Tooth',
    bestSeason: 'Dec – Apr & Aug Perahera',
    code: 'LKA-05',
    coords: '7.2906° N · 80.6337° E',
    elevation: '500m · Royal Hill Basin',
    drive: '3h 00m from CMB',
    description:
      'Cradled around a misty highland lake, Sri Lanka’s last royal kingdom safeguards sacred Buddhist heritage, botanical avenues, and living ceremonial dance.',
    tourSlug: '7-day-classic-ceylon'
  },
  {
    id: 'nuwaraEliya',
    name: 'Nuwara Eliya',
    shortName: 'Nuwara Eliya',
    region: 'Emerald Tea Country',
    ...SL_CITY_COORDS.nuwaraEliya,
    image: 'images/destinations/nuwara-eliya-tea-entrance.jpg',
    signature: 'High-Grown Ceylon Estates',
    bestSeason: 'Jan – May',
    code: 'LKA-06',
    coords: '6.9497° N · 80.7891° E',
    elevation: '1,868m · Tea Highlands',
    drive: '4h 45m from CMB',
    description:
      'Cool mountain air, manicured slopes of high-grown Ceylon tea, cascading waterfalls, and heritage planters’ bungalows perched above the clouds.',
    tourSlug: '5-day-highlands-safari'
  },
  {
    id: 'ella',
    name: 'Ella & Nine Arch Bridge',
    shortName: 'Ella',
    region: 'Central Highlands',
    ...SL_CITY_COORDS.ella,
    image: 'images/destinations/ella-panorama.jpg',
    signature: 'Iconic Highland Rail',
    bestSeason: 'Year-Round (Best Jan – May)',
    code: 'LKA-07',
    coords: '6.8667° N · 81.0466° E',
    elevation: '1,041m · Mountain Gap',
    drive: '5h 30m from CMB',
    description:
      'Home to Sri Lanka’s celebrated blue-train crossing over the colonial Nine Arch viaduct, ridge walks on Little Adam’s Peak, and unhurried valley views.',
    tourSlug: '5-day-highlands-safari'
  },
  {
    id: 'udawalawe',
    name: 'Udawalawe',
    shortName: 'Udawalawe',
    region: 'Wild Elephant Plains',
    ...SL_CITY_COORDS.udawalawe,
    image: 'images/destinations/udawalawe.jpg',
    signature: 'Private 4×4 Elephant Safari',
    bestSeason: 'Year-Round',
    code: 'LKA-08',
    coords: '6.4746° N · 80.8987° E',
    elevation: '115m · Savannah Plains',
    drive: '3h 45m from CMB',
    description:
      'Open grasslands and shimmering reservoirs offering some of Asia’s most reliable, intimate encounters with wild Sri Lankan elephant herds.',
    tourSlug: '5-day-highlands-safari'
  },
  {
    id: 'yala',
    name: 'Yala National Park',
    shortName: 'Yala',
    region: 'Wild South',
    ...SL_CITY_COORDS.yala,
    image: 'images/gallery/leopard.jpg',
    signature: 'Dawn Leopard Tracking',
    bestSeason: 'Feb – Jul',
    code: 'LKA-09',
    coords: '6.3728° N · 81.5169° E',
    elevation: '30m · Coastal Wilderness',
    drive: '4h 30m from CMB',
    description:
      'Coastal lagoons meeting dry-zone forest shelter one of the world’s highest densities of wild Sri Lankan leopards alongside elephants and sloth bears.',
    tourSlug: '10-day-essential-island'
  },
  {
    id: 'mirissa',
    name: 'Mirissa Bay',
    shortName: 'Mirissa',
    region: 'Southern Coast',
    ...SL_CITY_COORDS.mirissa,
    image: 'images/destinations/down-south-panorama.jpg',
    signature: 'Blue Whales & Palm Coves',
    bestSeason: 'Nov – Apr',
    code: 'LKA-10',
    coords: '5.9483° N · 80.4716° E',
    elevation: '6m · Southern Bay',
    drive: '2h 30m from CMB',
    description:
      'Crescent turquoise coves, palm-crowned headlands, and early-morning voyages into deep Indian Ocean channels frequented by blue whales.',
    tourSlug: '12-day-grand-sri-lanka'
  },
  {
    id: 'galle',
    name: 'Galle Dutch Fort',
    shortName: 'Galle',
    region: 'UNESCO Coast',
    ...SL_CITY_COORDS.galle,
    image: 'images/destinations/galle.jpg',
    signature: '17th-Century Sea Ramparts',
    bestSeason: 'Nov – Apr',
    code: 'LKA-11',
    coords: '6.0329° N · 80.2168° E',
    elevation: '14m · Fortified Peninsula',
    drive: '2h 05m from CMB',
    description:
      'Lantern-lit cobblestone lanes, Dutch-colonial verandas, independent boutiques, and golden-hour ocean walks atop centuries-old stone bastions.',
    tourSlug: '7-day-classic-ceylon'
  }
];

const PLACE_MAP = new Map(ATLAS_PLACES.map((p) => [p.id, p]));

/* 4 Interactive Private Tour Routes linked to store tour IDs */
const ATLAS_ROUTES = [
  {
    tourId: '7-day-classic-ceylon',
    shortLabel: '7-Day Classic',
    daysTag: '07 Days',
    vibe: 'Heritage · Highlands · Safari',
    stops: ['colombo', 'sigiriya', 'kandy', 'nuwaraEliya', 'ella', 'yala', 'mirissa', 'galle']
  },
  {
    tourId: '5-day-highlands-safari',
    shortLabel: '5-Day Highlands',
    daysTag: '05 Days',
    vibe: 'Tea Country · Elephants · Coast',
    stops: ['colombo', 'kandy', 'nuwaraEliya', 'ella', 'udawalawe', 'mirissa']
  },
  {
    tourId: '10-day-essential-island',
    shortLabel: '10-Day Essential',
    daysTag: '10 Days',
    vibe: 'Cultural Triangle · Rail · Yala',
    stops: ['colombo', 'sigiriya', 'kandy', 'nuwaraEliya', 'ella', 'yala', 'mirissa']
  },
  {
    tourId: '15-day-ultimate-explorer',
    shortLabel: '15-Day Explorer',
    daysTag: '15 Days',
    vibe: 'Ancient North · East Coast · South',
    stops: ['colombo', 'anuradhapura', 'sigiriya', 'trincomalee', 'kandy', 'nuwaraEliya', 'ella', 'yala', 'mirissa', 'galle']
  }
];

/* Editorial cartographic labels for Natural Earth world view (1440×820) */
const WORLD_LABELS = [
  // Oceans & Seas
  { text: 'Indian Ocean', x: 642, y: 658, kind: 'ocean' },
  { text: 'Arabian Sea', x: 505, y: 344, kind: 'ocean' },
  { text: 'Bay of Bengal', x: 826, y: 348, kind: 'ocean' },
  { text: 'South China Sea', x: 1104, y: 344, kind: 'ocean' },
  { text: 'Red Sea', x: 232, y: 260, kind: 'ocean', rotate: 58 },
  // Countries & Continents
  { text: 'INDIA', x: 690, y: 312, kind: 'country' },
  { text: 'SAUDI ARABIA', x: 294, y: 242, kind: 'country' },
  { text: 'AFRICA', x: 192, y: 448, kind: 'country' },
  { text: 'CHINA', x: 1078, y: 128, kind: 'country' },
  { text: 'MYANMAR', x: 912, y: 276, kind: 'country' },
  { text: 'THAILAND', x: 968, y: 360, kind: 'country' },
  { text: 'AUSTRALIA', x: 1274, y: 768, kind: 'country' },
  // Islands
  { text: 'SRI LANKA', x: 720, y: 456, kind: 'hero-island' },
  { text: 'Maldives', x: 612, y: 474, kind: 'island' },
  { text: 'Andaman Is.', x: 858, y: 396, kind: 'island' },
  { text: 'Madagascar', x: 328, y: 728, kind: 'island' },
  { text: 'Sumatra', x: 954, y: 514, kind: 'island' },
  { text: 'Java', x: 1056, y: 594, kind: 'island' },
  { text: 'Borneo', x: 1110, y: 488, kind: 'island' },
  { text: 'Philippines', x: 1252, y: 352, kind: 'island' },
  { text: 'Japan', x: 1342, y: 118, kind: 'island' }
];

const mercY = (lat) =>
  (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;

function projWorldLL(lat, lon) {
  return [
    720 + (lon - WORLD_CENTER_LON) * WORLD_SCALE,
    410 + (WORLD_CENTER_MY - mercY(lat)) * WORLD_SCALE
  ];
}

/* Exact spherical great-circle geodesic (3D slerp) projected to Web Mercator & clipped to map bounds */
function buildGreatCirclePath([lat1, lon1], [lat2, lon2], steps = 44) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const toVec = (la, lo) => [
    Math.cos(la * rad) * Math.cos(lo * rad),
    Math.cos(la * rad) * Math.sin(lo * rad),
    Math.sin(la * rad)
  ];
  const a = toVec(lat1, lon1);
  const b = toVec(lat2, lon2);
  const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);

  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const w1 = sinO < 1e-6 ? 1 - f : Math.sin((1 - f) * omega) / sinO;
    const w2 = sinO < 1e-6 ? f : Math.sin(f * omega) / sinO;
    const x = w1 * a[0] + w2 * b[0];
    const y = w1 * a[1] + w2 * b[1];
    const z = w1 * a[2] + w2 * b[2];
    const la = Math.atan2(z, Math.hypot(x, y)) * deg;
    const lo = Math.atan2(y, x) * deg;
    pts.push(projWorldLL(la, lo));
  }

  const vis = pts.filter(([x, y]) => x >= -24 && x <= 1464 && y >= -24 && y <= 844);
  if (vis.length < 2) return '';
  return `M ${vis.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
}

/* 10 real nonstop Colombo (CMB) routes using exact airport GPS & great-circle geodesics */
const CMB_LL = [7.1808, 79.8841];
const RUH_XY = projWorldLL(24.9576, 46.6988);
const DXB_XY = projWorldLL(25.2532, 55.3657);
const BOM_XY = projWorldLL(19.0896, 72.8656);
const SEZ_XY = projWorldLL(-4.6743, 55.5218);
const MLE_XY = projWorldLL(4.1918, 73.5291);
const BKK_XY = projWorldLL(13.69, 100.7501);
const NRT_XY = projWorldLL(35.772, 140.3929);
const SIN_XY = projWorldLL(1.3644, 103.9915);

const WORLD_FLIGHTS = [
  {
    id: 'london-in',
    d: buildGreatCirclePath([51.47, -0.4543], CMB_LL),
    dir: 'in',
    dur: '14.5s',
    begin: '-2s',
    hub: { label: 'London · LHR', showDot: false, lx: 368, ly: 64 }
  },
  {
    id: 'riyadh-out',
    d: buildGreatCirclePath(CMB_LL, [24.9576, 46.6988]),
    dir: 'out',
    dur: '13s',
    begin: '-6.5s',
    hub: {
      label: 'Riyadh',
      showDot: true,
      x: +RUH_XY[0].toFixed(1),
      y: +RUH_XY[1].toFixed(1),
      lx: +RUH_XY[0].toFixed(1),
      ly: +(RUH_XY[1] - 10).toFixed(1)
    }
  },
  {
    id: 'dubai-in',
    d: buildGreatCirclePath([25.2532, 55.3657], CMB_LL),
    dir: 'in',
    dur: '11s',
    begin: '-4s',
    hub: {
      label: 'Dubai',
      showDot: true,
      x: +DXB_XY[0].toFixed(1),
      y: +DXB_XY[1].toFixed(1),
      lx: +(DXB_XY[0] + 6).toFixed(1),
      ly: +(DXB_XY[1] - 11).toFixed(1)
    }
  },
  {
    id: 'mumbai-in',
    d: buildGreatCirclePath([19.0896, 72.8656], CMB_LL),
    dir: 'in',
    dur: '8.5s',
    begin: '-1s',
    hub: {
      label: 'Mumbai',
      showDot: true,
      x: +BOM_XY[0].toFixed(1),
      y: +BOM_XY[1].toFixed(1),
      lx: +(BOM_XY[0] - 26).toFixed(1),
      ly: +(BOM_XY[1] + 2).toFixed(1)
    }
  },
  {
    id: 'seychelles-out',
    d: buildGreatCirclePath(CMB_LL, [-4.6743, 55.5218]),
    dir: 'out',
    dur: '12.5s',
    begin: '-8s',
    hub: {
      label: 'Seychelles',
      showDot: true,
      x: +SEZ_XY[0].toFixed(1),
      y: +SEZ_XY[1].toFixed(1),
      lx: +SEZ_XY[0].toFixed(1),
      ly: +(SEZ_XY[1] + 14).toFixed(1)
    }
  },
  {
    id: 'male-out',
    d: buildGreatCirclePath(CMB_LL, [4.1918, 73.5291]),
    dir: 'out',
    dur: '7.5s',
    begin: '-3.5s',
    hub: {
      label: 'Malé',
      showDot: true,
      x: +MLE_XY[0].toFixed(1),
      y: +MLE_XY[1].toFixed(1)
    }
  },
  {
    id: 'bangkok-in',
    d: buildGreatCirclePath([13.69, 100.7501], CMB_LL),
    dir: 'in',
    dur: '10.5s',
    begin: '-5.5s',
    hub: {
      label: 'Bangkok',
      showDot: true,
      x: +BKK_XY[0].toFixed(1),
      y: +BKK_XY[1].toFixed(1),
      lx: +BKK_XY[0].toFixed(1),
      ly: +(BKK_XY[1] - 11).toFixed(1)
    }
  },
  {
    id: 'tokyo-in',
    d: buildGreatCirclePath([35.772, 140.3929], CMB_LL),
    dir: 'in',
    dur: '16s',
    begin: '-3s',
    hub: {
      label: 'Tokyo',
      showDot: true,
      x: +NRT_XY[0].toFixed(1),
      y: +NRT_XY[1].toFixed(1),
      lx: 1364,
      ly: 82
    }
  },
  {
    id: 'singapore-out',
    d: buildGreatCirclePath(CMB_LL, [1.3644, 103.9915]),
    dir: 'out',
    dur: '10.5s',
    begin: '-1.5s',
    hub: {
      label: 'Singapore',
      showDot: true,
      x: +SIN_XY[0].toFixed(1),
      y: +SIN_XY[1].toFixed(1),
      lx: +(SIN_XY[0] + 6).toFixed(1),
      ly: +(SIN_XY[1] - 12).toFixed(1)
    }
  },
  {
    id: 'melbourne-out',
    d: buildGreatCirclePath(CMB_LL, [-37.669, 144.841]),
    dir: 'out',
    dur: '15.5s',
    begin: '-9.5s',
    hub: { label: 'Melbourne · MEL', showDot: false, lx: 1142, ly: 774 }
  }
];

/* Crisp miniature jet silhouette pointing along +X for SVG rotate="auto" */
const PLANE_SHAPE_D =
  'M 6,0 L 1.2,-1.1 L -2.6,-5.8 L -4.1,-5.8 L -1.8,-1.1 L -5.2,-0.8 L -6.6,-2.4 L -7.6,-2.4 L -6.6,0 L -7.6,2.4 L -6.6,2.4 L -5.2,0.8 L -1.8,1.1 L -4.1,5.8 L -2.6,5.8 L 1.2,1.1 Z';

/* Unbroken continuous paths uniting the exact vertical center line (x=720) →
   smooth turn / clockwise spiral around Sri Lanka → real Natural Earth coastlines */
function stripMove(d) {
  return d.replace(/^M[^L]+/, '');
}

const EAST_LEAD_D = 'M 720 0 L 720 410 C 720 398 712 394.7 704.2 394.7';
const WEST_LEAD_D = 'M 720 820 L 720 410 C 720 400 712 396 704.2 394.7';
const SL_SPIRAL_LEAD_D =
  'M 720 410 C 720 376 764 378 764 412 C 764 450 724 466 692 446 C 670 432 674 384 713.4 387.3';

const EAST_FULL_D = `${EAST_LEAD_D} ${stripMove(WORLD_MAIN_EAST)}`;
const WEST_FULL_D = `${WEST_LEAD_D} ${stripMove(WORLD_MAIN_WEST)}`;
const SL_FULL_D = `${SL_SPIRAL_LEAD_D} ${stripMove(WORLD_SL_PATH)}`;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuart(t) {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function smoothstep(edge0, edge1, x) {
  const u = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return u * u * (3 - 2 * u);
}

function buildRoutePath(stopIds) {
  const pts = stopIds.map((id) => PLACE_MAP.get(id)).filter(Boolean).map((p) => [p.x, p.y]);
  return smoothPath(pts, false, 0.22);
}

function getRouteDossierHtml(route, tours) {
  const tour = tours.find((t) => t.id === route.tourId) || tours[0];
  const price = tour ? formatUSD(tour.pricePerPerson) : '$480';
  const duration = tour ? tour.duration : route.daysTag;
  const slug = tour ? tour.slug : route.tourId;
  const title = tour ? tour.title : route.shortLabel;
  const summary = tour ? tour.summary : route.vibe;
  const coverImage = tour ? tour.image : PLACE_MAP.get(route.stops[0])?.image || '';

  return `
    <div class="atlas-dossier__media">
      <img src="${escapeHtml(coverImage)}" alt="${escapeHtml(title)}" loading="lazy" />
      <div class="atlas-dossier__media-scrim"></div>
      <span class="atlas-dossier__badge">${escapeHtml(duration)} · ${route.stops.length} Stops</span>
    </div>
    <div class="atlas-dossier__body">
      <div class="atlas-dossier__head">
        <h3 class="atlas-dossier__title">${escapeHtml(title)}</h3>
        <p class="atlas-dossier__summary">${escapeHtml(summary)}</p>
      </div>
      <div class="atlas-dossier__label">Interactive Route Stops</div>
      <div class="atlas-stops-list" role="list">
        ${route.stops
          .map((id, idx) => {
            const place = PLACE_MAP.get(id);
            if (!place) return '';
            return `
              <button type="button" class="atlas-stop-row" data-dossier-stop="${escapeHtml(place.id)}" role="listitem">
                <span class="atlas-stop-row__num">${String(idx + 1).padStart(2, '0')}</span>
                <span class="atlas-stop-row__text">
                  <strong>${escapeHtml(place.shortName)}</strong>
                  <span>${escapeHtml(place.region)}</span>
                </span>
                <span class="atlas-stop-row__arrow">${icon('chevron-right', 14)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="atlas-dossier__perks">
        <span>${icon('check', 12)} Private Chauffeur</span>
        <span>${icon('car', 12)} A/C Fleet</span>
        <span>${icon('compass', 12)} CMB Transfers</span>
      </div>
    </div>
    <div class="atlas-dossier__foot">
      <div class="atlas-dossier__foot-top">
        <div class="atlas-dossier__price">
          <span>From</span>
          <strong>${escapeHtml(price)}</strong>
          <small>/ guest</small>
        </div>
        <span class="atlas-dossier__note">Private vehicle incl.</span>
      </div>
      <div class="atlas-dossier__btns">
        <a href="#tour/${escapeHtml(slug)}" class="btn btn--outline btn--sm">Details</a>
        <button type="button" class="btn btn--primary btn--sm" data-atlas-book-route="${escapeHtml(route.tourId)}">Book Route</button>
      </div>
    </div>
  `;
}

/* Authentic uploaded Sri Lankan traditional pattern swatches */
const GALLERY_PATTERNS = {
  mandala: { label: 'Kandyan Lotus', src: 'images/patterns/ceylon-mandala.jpg' },
  elephant: { label: 'Perahera Weave', src: 'images/patterns/ceylon-elephant.jpg' },
  borders: { label: 'Liya Vela Border', src: 'images/patterns/ceylon-borders.jpg' }
};

/* Authentic Sri Lankan Pala Pethi (overlapping pointed lotus petals) + Kundirakkan bead trim */
function renderPalaPethiStrip() {
  const petals = Array.from({ length: 18 }, (_, i) => {
    const x = i * 24;
    return `
      <g transform="translate(${x}, 0)">
        <path d="M0 10 C4 3 8 2 12 1 C16 2 20 3 24 10" fill="none" stroke="currentColor" stroke-width="0.85" />
        <path d="M5 10 C8 5.5 10 4.5 12 3.8 C14 4.5 16 5.5 19 10" fill="none" stroke="currentColor" stroke-width="0.65" opacity="0.7" />
        <line x1="12" y1="1.6" x2="12" y2="9.5" stroke="currentColor" stroke-width="0.55" opacity="0.65" />
        <path d="M12 10 L14 12 L12 14 L10 12 Z" fill="currentColor" opacity="0.8" />
      </g>
    `;
  }).join('');

  return `
    <svg class="atlas-pala-pethi" viewBox="0 0 432 14" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="10" x2="432" y2="10" stroke="currentColor" stroke-width="0.65" opacity="0.55" />
      ${petals}
    </svg>
  `;
}

const LEFT_GALLERY_SPEC = [
  { id: 'g1', placeId: 'sigiriya', pattern: 'mandala' },
  { id: 'g2', placeId: 'ella', pattern: 'borders' },
  { id: 'g5', placeId: 'nuwaraEliya', pattern: 'elephant' },
  { id: 'g6', placeId: 'kandy', pattern: 'mandala' },
  { id: 'g11', placeId: 'anuradhapura', pattern: 'borders' }
];

const RIGHT_GALLERY_SPEC = [
  { id: 'g3', placeId: 'yala', pattern: 'elephant' },
  { id: 'g4', placeId: 'mirissa', pattern: 'mandala' },
  { id: 'g10', placeId: 'udawalawe', pattern: 'elephant' },
  { id: 'g12', placeId: 'galle', pattern: 'borders' },
  { id: 'g17', placeId: 'trincomalee', pattern: 'mandala' }
];

function renderAtlasGalleryColumn(specs, gallery) {
  const resolved = specs
    .map((spec, i) => {
      let gIdx = gallery.findIndex((g) => g.id === spec.id);
      if (gIdx < 0) gIdx = Math.min(gallery.length - 1, i);
      const item = gallery[gIdx];
      if (!item) return null;
      return { item, gIdx, placeId: spec.placeId, pattern: spec.pattern };
    })
    .filter(Boolean);

  if (!resolved.length) return '';
  const doubled = [...resolved, ...resolved];

  return doubled
    .map(({ item, gIdx, placeId, pattern }) => {
      const pat = GALLERY_PATTERNS[pattern] || GALLERY_PATTERNS.mandala;
      const place = PLACE_MAP.get(placeId);
      const placeLabel = place ? place.shortName : item.category;
      return `
        <button
          type="button"
          class="atlas-gal-card"
          data-gal-idx="${gIdx}"
          data-gal-place="${escapeHtml(placeId)}"
          data-pattern="${pattern}"
          style="--pattern-img: url('${pat.src}')"
          aria-label="Inspect ${escapeHtml(item.title)}"
        >
          <span class="atlas-gal-card__depth" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--tl" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--tr" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--bl" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--br" aria-hidden="true"></span>
          <span class="atlas-gal-card__band" aria-hidden="true"></span>
          <span class="atlas-gal-card__trim" aria-hidden="true">${renderPalaPethiStrip()}</span>
          <span class="atlas-gal-card__photo">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            ${
              item.type === 'video'
                ? `<span class="atlas-gal-card__play">${icon('play', 14)}</span><span class="atlas-gal-card__dur">${escapeHtml(item.duration || '02:00')}</span>`
                : ''
            }
          </span>
          <span class="atlas-gal-card__meta">
            <span class="atlas-gal-card__top">
              <span>${escapeHtml(placeLabel)}</span>
              <span class="atlas-gal-card__motif">${escapeHtml(pat.label)}</span>
            </span>
            <span class="atlas-gal-card__title">${escapeHtml(item.title)}</span>
          </span>
          <span class="atlas-gal-card__band atlas-gal-card__band--bot" aria-hidden="true"></span>
        </button>
      `;
    })
    .join('');
}

export function renderAtlasMarkup(tours = [], gallery = []) {
  const initialRoute = ATLAS_ROUTES[0];
  const initialPath = buildRoutePath(initialRoute.stops);

  return `
    <div class="atlas-stage" id="atlasStage">
        <!-- Lazy-loaded full-bleed photo backdrop (populated only on pin click) -->
        <div class="atlas-backdrop" id="atlasBackdrop" aria-hidden="true">
          <img class="atlas-backdrop__img" id="atlasBackdropImg" alt="" />
          <div class="atlas-backdrop__scrim"></div>
        </div>

        <!-- Zoomed-out editorial intro -->
        <div class="atlas-intro" id="atlasIntro">
          <span class="eyebrow">Discover Sri Lanka</span>
          <h2 class="atlas-intro__title">One teardrop island<br /><em>four timeless worlds</em></h2>
        </div>

        <!-- Layer 1: Natural Earth 1:50m World Coastlines (unbroken line → spiral → real coastlines) -->
        <div class="atlas-layer atlas-layer--region" id="atlasRegionLayer" aria-hidden="true">
          <svg class="atlas-region-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            <defs>
              <path id="leadMeasureWest" d="${WEST_LEAD_D}" />
              <path id="leadMeasureEast" d="${EAST_LEAD_D}" />
              <path id="leadMeasureSl" d="${SL_SPIRAL_LEAD_D}" />
            </defs>
            <path class="atlas-region-coast atlas-draw-coast" id="atlasCoastWest" pathLength="1" d="${WEST_FULL_D}" />
            <path class="atlas-region-coast atlas-draw-coast" id="atlasCoastEast" pathLength="1" d="${EAST_FULL_D}" />
            ${WORLD_MAJOR_ISLANDS.map(
              (isl, idx) =>
                `<path class="atlas-region-coast atlas-draw-coast" data-major-island="${idx}" pathLength="1" d="${isl.d}" />`
            ).join('')}
            <path class="atlas-region-coast atlas-minor-islands" id="atlasMinorIslands" d="${WORLD_MINOR_ISLANDS}" />
            <path class="atlas-region-sl-fill" id="atlasWorldSlFill" fill="rgba(14, 42, 71, 0.14)" stroke="none" d="${WORLD_SL_PATH}" />
            <path class="atlas-region-sl-stroke" id="atlasWorldSl" fill="none" pathLength="1" d="${SL_FULL_D}" />

            <!-- Oceans, countries & islands labels -->
            <g class="atlas-world-labels" id="atlasWorldLabels">
              ${WORLD_LABELS.map((lbl) => {
                const rot = lbl.rotate ? ` transform="rotate(${lbl.rotate} ${lbl.x} ${lbl.y})"` : '';
                return `<text class="atlas-wlabel atlas-wlabel--${lbl.kind}" x="${lbl.x}" y="${lbl.y}"${rot}>${escapeHtml(lbl.text)}</text>`;
              }).join('')}
            </g>

            <!-- International flight arcs & animated aeroplanes (GPU SMIL animateMotion) -->
            <g class="atlas-world-flights" id="atlasWorldFlights">
              ${WORLD_FLIGHTS.map((f) => {
                const hubDot = f.hub.showDot
                  ? `<circle class="atlas-flight-hub" cx="${f.hub.x}" cy="${f.hub.y}" r="2.2" />`
                  : '';
                const hubCity = f.hub.lx
                  ? `<text class="atlas-flight-city" x="${f.hub.lx}" y="${f.hub.ly}">${escapeHtml(f.hub.label)}</text>`
                  : '';
                return `
                  <path id="flightRoute-${f.id}" class="atlas-flight-arc atlas-flight-arc--${f.dir}" d="${f.d}" />
                  ${hubDot}
                  ${hubCity}
                  <g class="atlas-plane atlas-plane--${f.dir}">
                    <path d="${PLANE_SHAPE_D}" />
                    <animateMotion dur="${f.dur}" begin="${f.begin}" repeatCount="indefinite" rotate="auto">
                      <mpath href="#flightRoute-${f.id}" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.1;0.9;1" dur="${f.dur}" begin="${f.begin}" repeatCount="indefinite" />
                  </g>
                `;
              }).join('')}
            </g>
          </svg>
        </div>

        <!-- Animated pulsing beacon (direct child of stage so it never scales up) -->
        <button type="button" class="atlas-beacon" id="atlasBeacon" aria-label="Zoom into Sri Lanka route map" tabindex="-1">
          <span class="atlas-beacon__ring"></span>
          <span class="atlas-beacon__ring atlas-beacon__ring--delayed"></span>
          <span class="atlas-beacon__dot"></span>
        </button>

        <!-- Layer 2: Detailed Sri Lanka Teardrop (OSM ADM0 + 9 Provinces ADM1) & Interactive Routes -->
        <div class="atlas-layer atlas-layer--island" id="atlasIslandLayer">
          <div class="atlas-island-wrap" id="atlasIslandWrap">
            <svg class="atlas-island-svg" id="atlasIslandSvg" viewBox="0 0 520 760" aria-hidden="true">
              <path class="atlas-sl-land" d="${SL_LAND_PATH}" />
              <path class="atlas-sl-provinces" id="atlasProvinces" d="${SL_PROVINCES_PATH}" />
              <text class="atlas-island-watermark" id="atlasWatermark" x="260" y="724" text-anchor="middle">SRI LANKA</text>
              <path class="atlas-route-glow" id="atlasRouteGlow" pathLength="1" d="${initialPath}" />
              <path class="atlas-route-path" id="atlasRoutePath" pathLength="1" d="${initialPath}" />
            </svg>

            <div class="atlas-pins" id="atlasPins">
              ${ATLAS_PLACES.map((p) => {
                const left = ((p.x / 520) * 100).toFixed(2);
                const top = ((p.y / 760) * 100).toFixed(2);
                return `
                  <button
                    type="button"
                    class="atlas-pin"
                    data-atlas-pin="${escapeHtml(p.id)}"
                    style="left:${left}%;top:${top}%;"
                    aria-label="${escapeHtml(p.name)} — ${escapeHtml(p.region)}"
                  >
                    <span class="atlas-pin__marker">
                      <span class="atlas-pin__dot"></span>
                      <span class="atlas-pin__num" data-stop-num></span>
                    </span>
                    <span class="atlas-pin__label">${escapeHtml(p.shortName)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Layer 2B: Interactive 3D Blueprint Sri Lanka Stage (opens ONLY when a city is tapped) -->
        <div class="atlas-3d-stage" id="atlas3dStage" aria-hidden="true">
          <button type="button" class="atlas-3d-back" id="atlas3dBack">← Back to Map</button>
          <svg class="atlas-hud-callout" id="atlasHudCallout" aria-hidden="true">
            <path class="atlas-hud-callout__glow" id="atlasHudGlow" d="" />
            <path class="atlas-hud-callout__line" id="atlasHudLine" d="" />
            <circle class="atlas-hud-callout__dot" id="atlasHudDotStart" r="3.5" cx="-20" cy="-20" />
            <circle class="atlas-hud-callout__dot" id="atlasHudDotEnd" r="3" cx="-20" cy="-20" />
          </svg>
          <div class="atlas-3d-canvas-wrap" id="atlas3dCanvasWrap">
            <div class="atlas-3d-pins" id="atlas3dPins">
              ${ATLAS_PLACES.map((p) => `
                <button
                  type="button"
                  class="atlas-pin atlas-pin--3d"
                  data-pin-three="${escapeHtml(p.id)}"
                  aria-label="${escapeHtml(p.name)} — ${escapeHtml(p.region)}"
                >
                  <span class="atlas-pin__marker">
                    <span class="atlas-pin__dot"></span>
                    <span class="atlas-pin__num" data-stop-num></span>
                  </span>
                  <span class="atlas-pin__label">${escapeHtml(p.shortName)}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="atlas-3d-dock">
            <span class="atlas-3d-hint" id="atlas3dHint">Drag to orbit · Tap any city</span>
            <div class="atlas-3d-controls" id="atlas3dControls" role="toolbar" aria-label="3D map controls">
              <button type="button" class="atlas-3d-btn" id="atlas3dZoomOut" aria-label="Zoom out 3D map">−</button>
              <button type="button" class="atlas-3d-btn" id="atlas3dZoomIn" aria-label="Zoom in 3D map">+</button>
              <button type="button" class="atlas-3d-btn atlas-3d-btn--text" id="atlas3dTopView" aria-label="Toggle top-down view">Top</button>
              <button type="button" class="atlas-3d-btn atlas-3d-btn--text" id="atlas3dReset" aria-label="Overview full island">Overview</button>
            </div>
          </div>
        </div>

        <!-- Layer 3: Balanced 3-Column Travel Planning Studio -->
        <div class="atlas-ui" id="atlasUi">
          <aside class="atlas-sidebar" aria-label="Choose a curated Sri Lanka journey">
            <button type="button" class="atlas-back-world" id="atlasBackWorld">← World Map</button>
            <div class="atlas-sidebar__head">
              <span class="eyebrow atlas-ui__eyebrow">Curated Journeys</span>
              <h2 class="atlas-sidebar__title">Plan your <em>Sri Lanka</em> route</h2>
            </div>

            <div class="atlas-pkg-list" role="tablist" aria-label="Available journey packages">
              ${ATLAS_ROUTES.map((r, idx) => {
                const tour = tours.find((t) => t.id === r.tourId);
                const pkgTitle = tour ? tour.title : r.shortLabel;
                const cleanTitle = pkgTitle.replace(/^\d+-Day\s+/i, '');
                const shortDays = r.daysTag.replace(/^0/, '');
                const pkgPrice = tour ? formatUSD(tour.pricePerPerson) : '';
                return `
                  <button
                    type="button"
                    class="atlas-pkg-card ${idx === 0 ? 'is-active' : ''}"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    data-atlas-route="${escapeHtml(r.tourId)}"
                  >
                    <div class="atlas-pkg-card__row">
                      <span class="atlas-pkg-card__title">${escapeHtml(cleanTitle)}</span>
                      ${pkgPrice ? `<strong class="atlas-pkg-card__price">${escapeHtml(pkgPrice)}</strong>` : ''}
                    </div>
                    <div class="atlas-pkg-card__meta">${escapeHtml(shortDays)} · ${r.stops.length} Stops</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="atlas-sidebar__foot">
              <button type="button" class="atlas-custom-link" id="atlasCustomQuote">
                Tailor a custom route ${icon('arrow-right', 13)}
              </button>
              <a href="#tours" class="atlas-all-link">View all ${tours.length || 5} tours</a>
            </div>
          </aside>

          <div class="atlas-right-col">
            <article class="atlas-dossier" id="atlasDossier" aria-live="polite">
              ${getRouteDossierHtml(initialRoute, tours)}
            </article>

            <article class="atlas-detail-card bp-card" id="atlasDetailCard" aria-live="polite" aria-hidden="true">
              <span class="bp-card__mark bp-card__mark--tl" aria-hidden="true"></span>
              <span class="bp-card__mark bp-card__mark--tr" aria-hidden="true"></span>
              <span class="bp-card__mark bp-card__mark--bl" aria-hidden="true"></span>
              <span class="bp-card__mark bp-card__mark--br" aria-hidden="true"></span>

              <div class="bp-card__top">
                <div class="bp-card__eyebrow">
                  <span class="bp-card__region" id="atlasDetailRegion"></span>
                  <span class="bp-card__coords" id="atlasDetailCoords"></span>
                </div>
                <button type="button" class="bp-card__close" id="atlasDetailClose" aria-label="Close destination details">
                  ${icon('x', 15)}
                </button>
              </div>

              <div class="bp-card__body">
                <h3 class="bp-card__title" id="atlasDetailTitle"></h3>
                <p class="bp-card__desc" id="atlasDetailDesc"></p>

                <div class="bp-card__facts">
                  <div class="bp-card__fact">
                    <span>Highlight</span>
                    <strong id="atlasDetailSig"></strong>
                  </div>
                  <div class="bp-card__fact">
                    <span>Best Season</span>
                    <strong id="atlasDetailSeason"></strong>
                  </div>
                </div>

                <div class="bp-card__note" id="atlasDetailNote"></div>

                <div class="bp-card__actions">
                  <a href="#tour/7-day-classic-ceylon" class="bp-btn bp-btn--brass" id="atlasDetailLink">Explore Route ${icon('arrow-right', 13)}</a>
                  <button type="button" class="bp-btn bp-btn--outline" id="atlasDetailBook">Book Trip</button>
                </div>
              </div>

              <div class="bp-card__foot">
                <button type="button" class="bp-card__step" id="atlasDetailPrev" aria-label="Previous destination">← Prev</button>
                <span class="bp-card__idx" id="atlasDetailIdx">01 / 11</span>
                <button type="button" class="bp-card__step" id="atlasDetailNext" aria-label="Next destination">Next →</button>
              </div>
            </article>
          </div>
        </div>

        <!-- Layer 4: Act 3 Counter-Scrolling Sri Lankan Traditional Pattern Gallery (Left UP · Right DOWN) -->
        <div class="atlas-gal-overlay" id="atlasGalleryOverlay" aria-label="Sri Lanka heritage photo gallery">
          <div class="atlas-gal-bar">
            <button type="button" class="atlas-gal-bar__back" id="atlasGalBack">↑ Journeys</button>
            <div class="atlas-gal-bar__switch" role="group" aria-label="Gallery map theme">
              <button type="button" class="atlas-gal-bar__btn is-active" id="atlasGalMode2d" aria-pressed="true">2D White</button>
              <button type="button" class="atlas-gal-bar__btn" id="atlasGalMode3d" aria-pressed="false">3D Blueprint</button>
            </div>
            <a href="#gallery" class="atlas-gal-bar__all">Full Gallery ${icon('arrow-right', 12)}</a>
          </div>

          <div class="atlas-gal-col atlas-gal-col--left" aria-label="Gallery column scrolling upward">
            <div class="atlas-gal-track">
              ${renderAtlasGalleryColumn(LEFT_GALLERY_SPEC, gallery)}
            </div>
          </div>

          <div class="atlas-gal-col atlas-gal-col--right" aria-label="Gallery column scrolling downward">
            <div class="atlas-gal-track">
              ${renderAtlasGalleryColumn(RIGHT_GALLERY_SPEC, gallery)}
            </div>
          </div>
        </div>
    </div>
  `;
}

export function mountIslandAtlas(root, tours = [], options = {}) {
  const track = root.querySelector('#homeOpening');
  const openingStage = root.querySelector('#openingStage');
  const stage = root.querySelector('#atlasStage');
  if (!track || !openingStage || !stage) return () => {};

  const gallery = Array.isArray(options.gallery) ? options.gallery : [];
  const onActChange = typeof options.onActChange === 'function' ? options.onActChange : () => {};

  const heroEl = root.querySelector('#heroWrap');
  const heroSlidesEl = root.querySelector('#heroSlides');
  const heroOverlayEl = root.querySelector('.hero-cinema__overlay');
  const coastWestEl = root.querySelector('#atlasCoastWest');
  const coastEastEl = root.querySelector('#atlasCoastEast');
  const majorIslandEls = [...root.querySelectorAll('[data-major-island]')];
  const minorIslandsEl = root.querySelector('#atlasMinorIslands');
  const worldLabelsEl = root.querySelector('#atlasWorldLabels');
  const worldFlightsEl = root.querySelector('#atlasWorldFlights');

  const introEl = root.querySelector('#atlasIntro');
  const regionLayer = root.querySelector('#atlasRegionLayer');
  const worldSlEl = root.querySelector('#atlasWorldSl');
  const worldSlFillEl = root.querySelector('#atlasWorldSlFill');
  const leadMeasureWest = root.querySelector('#leadMeasureWest');
  const leadMeasureEast = root.querySelector('#leadMeasureEast');
  const leadMeasureSl = root.querySelector('#leadMeasureSl');
  const islandLayer = root.querySelector('#atlasIslandLayer');
  const islandWrap = root.querySelector('#atlasIslandWrap');
  const stage3d = root.querySelector('#atlas3dStage');
  const back3dBtn = root.querySelector('#atlas3dBack');
  const canvasWrap3d = root.querySelector('#atlas3dCanvasWrap');
  const hint3d = root.querySelector('#atlas3dHint');
  const zoomIn3d = root.querySelector('#atlas3dZoomIn');
  const zoomOut3d = root.querySelector('#atlas3dZoomOut');
  const topView3d = root.querySelector('#atlas3dTopView');
  const reset3d = root.querySelector('#atlas3dReset');
  const provincesEl = root.querySelector('#atlasProvinces');
  const watermarkEl = root.querySelector('#atlasWatermark');
  const pinsEl = root.querySelector('#atlasPins');
  const uiEl = root.querySelector('#atlasUi');
  const routeGlow = root.querySelector('#atlasRouteGlow');
  const routePath = root.querySelector('#atlasRoutePath');
  const dossierEl = root.querySelector('#atlasDossier');
  const customQuoteBtn = root.querySelector('#atlasCustomQuote');
  const routeTabs = root.querySelectorAll('[data-atlas-route]');
  const pinBtns = root.querySelectorAll('[data-atlas-pin]');
  const pinBtns3d = root.querySelectorAll('[data-pin-three]');
  const backdrop = root.querySelector('#atlasBackdrop');
  const backdropImg = root.querySelector('#atlasBackdropImg');
  const hudGlow = root.querySelector('#atlasHudGlow');
  const hudLine = root.querySelector('#atlasHudLine');
  const hudDotStart = root.querySelector('#atlasHudDotStart');
  const hudDotEnd = root.querySelector('#atlasHudDotEnd');
  const detailCard = root.querySelector('#atlasDetailCard');
  const detailClose = root.querySelector('#atlasDetailClose');
  const detailCoords = root.querySelector('#atlasDetailCoords');
  const detailRegion = root.querySelector('#atlasDetailRegion');
  const detailTitle = root.querySelector('#atlasDetailTitle');
  const detailDesc = root.querySelector('#atlasDetailDesc');
  const detailSig = root.querySelector('#atlasDetailSig');
  const detailSeason = root.querySelector('#atlasDetailSeason');
  const detailNote = root.querySelector('#atlasDetailNote');
  const detailPrev = root.querySelector('#atlasDetailPrev');
  const detailNext = root.querySelector('#atlasDetailNext');
  const detailIdx = root.querySelector('#atlasDetailIdx');
  const detailLink = root.querySelector('#atlasDetailLink');
  const detailBook = root.querySelector('#atlasDetailBook');
  const beaconBtn = root.querySelector('#atlasBeacon');
  const backWorldBtn = root.querySelector('#atlasBackWorld');
  const galOverlay = root.querySelector('#atlasGalleryOverlay');
  const galBackBtn = root.querySelector('#atlasGalBack');
  const galMode2dBtn = root.querySelector('#atlasGalMode2d');
  const galMode3dBtn = root.querySelector('#atlasGalMode3d');
  const galCards = root.querySelectorAll('.atlas-gal-card');

  let activeRouteId = ATLAS_ROUTES[0].tourId;
  let activePlaceId = null;
  let gallery3dMode = false;
  let currentT = 0; // 0 = Hero, 1 = World Map, 2 = Sri Lanka Routes, 3 = Sri Lanka Counter-Scroll Gallery
  let targetAct = 0;
  let isAnimating = false;
  let settleUntil = 0;
  let hasDrawnForEntry = false;
  let scaleRatioR = 10;
  let animRafId = null;
  let lastHeaderSolid = null;
  let lastNow = 0;
  let scrollRafId = null;
  let drawRafId = null;
  let disposed = false;
  let island3d = null;
  let is3dReady = false;
  let viewportObserver = null;

  const pinElMap3d = new Map();
  pinBtns3d.forEach((btn) => {
    const id = btn.dataset.pinThree;
    if (id) pinElMap3d.set(id, btn);
  });

  function clearHudCallout() {
    if (hudLine) hudLine.setAttribute('d', '');
    if (hudGlow) hudGlow.setAttribute('d', '');
    if (hudDotStart) {
      hudDotStart.setAttribute('cx', '-20');
      hudDotStart.setAttribute('cy', '-20');
    }
    if (hudDotEnd) {
      hudDotEnd.setAttribute('cx', '-20');
      hudDotEnd.setAttribute('cy', '-20');
    }
  }

  function updateHudCallout(pos) {
    if (
      !pos ||
      !activePlaceId ||
      targetAct === 3 ||
      stage.classList.contains('is-gallery-act') ||
      !stage3d ||
      !canvasWrap3d ||
      !detailCard ||
      window.innerWidth <= 900
    ) {
      clearHudCallout();
      return;
    }
    const stageRect = stage3d.getBoundingClientRect();
    const canvasRect = canvasWrap3d.getBoundingClientRect();
    const cardRect = detailCard.getBoundingClientRect();
    if (!stageRect.width || !cardRect.width) {
      clearHudCallout();
      return;
    }
    const x1 = canvasRect.left - stageRect.left + pos.x;
    const y1 = canvasRect.top - stageRect.top + pos.y;
    const x2 = cardRect.left - stageRect.left - 2;
    const y2 = cardRect.top - stageRect.top + 48;
    const midX = x2 - Math.min(72, Math.max(24, (x2 - x1) * 0.34));
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${midX.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (hudLine) hudLine.setAttribute('d', d);
    if (hudGlow) hudGlow.setAttribute('d', d);
    if (hudDotStart) {
      hudDotStart.setAttribute('cx', x1.toFixed(1));
      hudDotStart.setAttribute('cy', y1.toFixed(1));
    }
    if (hudDotEnd) {
      hudDotEnd.setAttribute('cx', x2.toFixed(1));
      hudDotEnd.setAttribute('cy', y2.toFixed(1));
    }
  }

  // Measure exact geometric split ratios between lead-in vertical/spiral paths & real coastlines
  function measureRatio(leadEl, fullEl, fallback) {
    try {
      const fullLen = fullEl?.getTotalLength?.() || 0;
      const leadLen = leadEl?.getTotalLength?.() || 0;
      if (fullLen > 0 && leadLen > 0) {
        return clamp(leadLen / fullLen, 0.02, 0.95);
      }
    } catch {
      /* fallback below */
    }
    return fallback;
  }

  const sWest = measureRatio(leadMeasureWest, coastWestEl, 0.14);
  const sEast = measureRatio(leadMeasureEast, coastEastEl, 0.12);
  const sSl = measureRatio(leadMeasureSl, worldSlEl, 0.65);

  const isStatic =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth <= 900;

  function getTrackMetrics() {
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const sectionTop = window.scrollY + rect.top;
    const p = clamp(-rect.top / maxScroll, 0, 1);
    const isSticky = rect.top <= 4 && rect.bottom >= window.innerHeight - 4;
    return { rect, maxScroll, sectionTop, p, isSticky };
  }

  function getActAnchorTop(act, sectionTop, maxScroll) {
    if (act === 0) return sectionTop;
    if (act === 1) return sectionTop + maxScroll * 0.3;
    if (act === 2) return sectionTop + maxScroll * 0.6;
    return sectionTop + maxScroll * 0.88;
  }

  function computeScaleRatio() {
    if (!regionLayer || !islandWrap) return 10;
    const regionW = regionLayer.offsetWidth || window.innerWidth;
    const regionH = regionLayer.offsetHeight || window.innerHeight;
    const wrapH = islandWrap.offsetHeight || Math.min(window.innerHeight * 0.74, 640);
    const regionPxPerUnit = Math.max(regionW / 1440, regionH / 820);
    const islandPxPerUnit = wrapH / 760;
    const rawR = (islandPxPerUnit * SL_SCALE) / (regionPxPerUnit * WORLD_SCALE);
    return Number.isFinite(rawR) && rawR > 1.5 ? rawR : 10;
  }

  function renderStage(T) {
    const u = clamp(T, 0, 1); // Act 0 → Act 1 (Hero → Vertical Line → Spiral → Draw World Map)
    const v = clamp(T - 1, 0, 1); // Act 1 → Act 2 (World Map → Sri Lanka Routes)
    const g = clamp(T - 2, 0, 1); // Act 2 → Act 3 (Journeys → Left/Right Counter-Scrolling Gallery)

    // Keep header solid/dark-ink in sync cleanly during Act 0 ↔ Act 1
    const shouldSolid = T >= 0.22;
    if (lastHeaderSolid !== shouldSolid) {
      lastHeaderSolid = shouldSolid;
      window.dispatchEvent(new CustomEvent('saphaya:header', { detail: { solid: shouldSolid } }));
    }

    // A. Hero collapses horizontally from below header straight into exact center line (u ∈ [0, 0.40])
    if (heroEl && heroOverlayEl && heroSlidesEl) {
      if (u <= 0.001) {
        heroEl.style.clipPath = 'none';
        heroEl.style.opacity = '1';
        heroEl.style.pointerEvents = 'auto';
        heroOverlayEl.style.opacity = '1';
        heroOverlayEl.style.transform = 'translate3d(0, 0, 0)';
        heroSlidesEl.style.transform = 'scale(1)';
      } else if (u < 0.42) {
        const ov = smoothstep(0, 0.18, u);
        heroOverlayEl.style.opacity = String(+(1 - ov).toFixed(4));
        heroOverlayEl.style.transform = `translate3d(0, ${(14 * ov).toFixed(2)}px, 0)`;

        const collapse = easeInOutQuart(clamp((u - 0.04) / 0.32, 0, 1));
        const insetX = 49.94 * collapse;
        const headerPx = 78 * collapse;
        heroEl.style.clipPath = `inset(${headerPx.toFixed(1)}px ${insetX.toFixed(3)}% 0px ${insetX.toFixed(3)}%)`;
        heroEl.style.opacity = String(+(1 - smoothstep(0.3, 0.38, u)).toFixed(4));
        heroEl.style.pointerEvents = 'none';
        heroSlidesEl.style.transform = `scale(${(1 + 0.05 * collapse).toFixed(4)})`;
      } else {
        heroEl.style.opacity = '0';
        heroEl.style.pointerEvents = 'none';
      }
    }

    // B. Unbroken vertical line → clockwise spiral around Sri Lanka → real World Coastlines (v <= 0)
    if (v <= 0) {
      if (regionLayer) {
        regionLayer.style.opacity = String(+smoothstep(0.28, 0.36, u).toFixed(4));
        regionLayer.style.transform = 'translate3d(0, 0, 0) scale(1)';
      }

      // Unified West & East paths: vertical center line peels directly into India's real coastlines
      const kCoast = easeInOutCubic(clamp((u - 0.36) / 0.54, 0, 1));
      const kRetract = easeInOutCubic(clamp((u - 0.36) / 0.28, 0, 1));
      const coastWidth = `${(1.3 - 0.55 * smoothstep(0.36, 0.62, u)).toFixed(3)}px`;

      if (coastWestEl) {
        const headW = sWest + (1 - sWest) * kCoast;
        const tailW = sWest * kRetract;
        coastWestEl.style.strokeDasharray = `${Math.max(0, headW - tailW).toFixed(4)} 2`;
        coastWestEl.style.strokeDashoffset = `${(-tailW).toFixed(4)}`;
        coastWestEl.style.strokeWidth = coastWidth;
      }
      if (coastEastEl) {
        const headE = sEast + (1 - sEast) * kCoast;
        const tailE = sEast * kRetract;
        coastEastEl.style.strokeDasharray = `${Math.max(0, headE - tailE).toFixed(4)} 2`;
        coastEastEl.style.strokeDashoffset = `${(-tailE).toFixed(4)}`;
        coastEastEl.style.strokeWidth = coastWidth;
      }

      // Graceful spiral emerging from center (720,410) wrapping into the real Sri Lanka teardrop
      if (worldSlEl) {
        const headSl = easeInOutCubic(clamp((u - 0.36) / 0.36, 0, 1));
        const tailSl = sSl * easeInOutCubic(clamp((u - 0.44) / 0.28, 0, 1));
        worldSlEl.style.strokeDasharray = `${Math.max(0, headSl - tailSl).toFixed(4)} 2`;
        worldSlEl.style.strokeDashoffset = `${(-tailSl).toFixed(4)}`;
        worldSlEl.style.opacity = String(+smoothstep(0.35, 0.4, u).toFixed(4));
      }
      if (worldSlFillEl) {
        worldSlFillEl.style.opacity = String(+smoothstep(0.66, 0.84, u).toFixed(4));
      }

      // 12 major real islands draw only AFTER the main coastline wave leaves India
      majorIslandEls.forEach((el, idx) => {
        const delay = WORLD_MAJOR_ISLANDS[idx]?.delay || 0;
        const islDraw = easeOutCubic(clamp((u - 0.6 - delay * 0.75) / 0.28, 0, 1));
        el.style.strokeDashoffset = String(+(1 - islDraw).toFixed(4));
        el.style.opacity = String(+smoothstep(0, 0.25, islDraw).toFixed(4));
      });

      // Minor real archipelagos (Maldives, Andaman/Nicobar, islets) gently appear
      if (minorIslandsEl) {
        minorIslandsEl.style.opacity = String(+smoothstep(0.72, 0.94, u).toFixed(4));
      }

      // World map labels & flight corridors arrive softly once coastlines are drawn
      if (worldLabelsEl) {
        worldLabelsEl.style.opacity = String(+smoothstep(0.74, 0.96, u).toFixed(4));
      }
      if (worldFlightsEl) {
        const flightsIn = smoothstep(0.78, 1, u);
        worldFlightsEl.style.opacity = String(+flightsIn.toFixed(4));
        worldFlightsEl.style.visibility = flightsIn > 0.01 ? 'visible' : 'hidden';
      }
      if (introEl) {
        const introIn = smoothstep(0.76, 1, u);
        introEl.style.opacity = String(+introIn.toFixed(4));
        introEl.style.transform = `translate3d(0, ${(16 * (1 - introIn)).toFixed(2)}px, 0)`;
        introEl.style.pointerEvents = introIn > 0.7 ? 'auto' : 'none';
      }
      if (beaconBtn) {
        const beaconIn = smoothstep(0.76, 1, u);
        beaconBtn.style.opacity = String(+beaconIn.toFixed(4));
        beaconBtn.style.transform = `translate3d(-50%, -50%, 0) scale(${(0.6 + 0.4 * beaconIn).toFixed(4)})`;
        beaconBtn.style.pointerEvents = beaconIn > 0.7 ? 'auto' : 'none';
      }
      if (islandLayer) {
        islandLayer.style.opacity = '0';
        islandLayer.style.transform = `translate3d(0, 0, 0) scale(${(1 / scaleRatioR).toFixed(4)})`;
      }
      if (island3d) {
        island3d.setActive(false);
      }
      if (provincesEl) provincesEl.style.opacity = '0';
      if (watermarkEl) watermarkEl.style.opacity = '0';
      if (uiEl) {
        uiEl.style.opacity = '0';
        uiEl.style.transform = 'translate3d(-16px, 0, 0)';
      }
      if (pinsEl) pinsEl.style.opacity = '0';
      if (galOverlay) {
        galOverlay.style.opacity = '0';
      }
      stage.classList.remove('is-interactive', 'is-gallery-act', 'is-3d-gallery');
    } else {
      const e = easeInOutQuart(v);
      const z = Math.pow(scaleRatioR, e);

      // Intro headline & beacon softly exit
      const introFade = smoothstep(0, 0.24, v);
      if (introEl) {
        introEl.style.opacity = String(+(1 - introFade).toFixed(4));
        introEl.style.transform = `translate3d(0, ${(-18 * introFade).toFixed(2)}px, 0)`;
        introEl.style.pointerEvents = v > 0.2 ? 'none' : 'auto';
      }
      if (beaconBtn) {
        const beaconFade = smoothstep(0, 0.2, v);
        beaconBtn.style.opacity = String(+(1 - beaconFade).toFixed(4));
        beaconBtn.style.transform = `translate3d(-50%, -50%, 0) scale(${(1 - 0.18 * beaconFade).toFixed(4)})`;
        beaconBtn.style.pointerEvents = v > 0.2 ? 'none' : 'auto';
      }

      // World coastlines glide continuously outward past viewport edges while softly dissolving
      if (coastWestEl) {
        coastWestEl.style.strokeDasharray = `${(1 - sWest).toFixed(4)} 2`;
        coastWestEl.style.strokeDashoffset = `${(-sWest).toFixed(4)}`;
        coastWestEl.style.strokeWidth = '0.75px';
      }
      if (coastEastEl) {
        coastEastEl.style.strokeDasharray = `${(1 - sEast).toFixed(4)} 2`;
        coastEastEl.style.strokeDashoffset = `${(-sEast).toFixed(4)}`;
        coastEastEl.style.strokeWidth = '0.75px';
      }
      majorIslandEls.forEach((el) => {
        el.style.strokeDashoffset = '0';
        el.style.opacity = '1';
      });
      if (minorIslandsEl) minorIslandsEl.style.opacity = '1';
      const worldMetaFade = 1 - smoothstep(0, 0.28, v);
      if (worldLabelsEl) worldLabelsEl.style.opacity = String(+worldMetaFade.toFixed(4));
      if (worldFlightsEl) {
        worldFlightsEl.style.opacity = String(+worldMetaFade.toFixed(4));
        worldFlightsEl.style.visibility = worldMetaFade > 0.01 ? 'visible' : 'hidden';
      }
      if (regionLayer) {
        const regionFade = smoothstep(0.28, 0.86, v);
        regionLayer.style.transform = `translate3d(0, 0, 0) scale(${z.toFixed(4)})`;
        regionLayer.style.opacity = String(+(1 - regionFade).toFixed(4));
      }

      // Seamless sub-pixel handoff: miniature ADM0 → detailed ADM0 (0.0px drift at every frame)
      const slZoomFade = 1 - smoothstep(0.14, 0.36, v);
      if (worldSlEl) {
        worldSlEl.style.strokeDasharray = `${(1 - sSl).toFixed(4)} 2`;
        worldSlEl.style.strokeDashoffset = `${(-sSl).toFixed(4)}`;
        worldSlEl.style.opacity = String(+slZoomFade.toFixed(4));
      }
      if (worldSlFillEl) {
        worldSlFillEl.style.opacity = String(+slZoomFade.toFixed(4));
      }
      if (islandLayer) {
        islandLayer.style.transform = `translate3d(0, 0, 0) scale(${(z / scaleRatioR).toFixed(4)})`;
        islandLayer.style.opacity = String(+smoothstep(0.12, 0.34, v).toFixed(4));
      }

      // Real 9 provinces & watermark quietly emerge once Sri Lanka fills the frame
      if (provincesEl) {
        provincesEl.style.opacity = String(+smoothstep(0.56, 0.9, v).toFixed(4));
      }
      if (watermarkEl) {
        watermarkEl.style.opacity = String(+smoothstep(0.68, 0.96, v).toFixed(4));
      }

      // Sidebar & dossier arrive cleanly in Act 2, then dissolve gracefully into Act 3 gallery
      const uiT = smoothstep(0.74, 1, v);
      const uiOut = 1 - smoothstep(0, 0.55, g);
      if (uiEl) {
        uiEl.style.opacity = String(+(uiT * uiOut).toFixed(4));
        const shiftX = -16 * (1 - uiT) - 18 * (1 - uiOut);
        uiEl.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0)`;
        uiEl.style.pointerEvents = g >= 0.25 ? 'none' : '';
      }
      if (pinsEl) {
        pinsEl.style.opacity = String(+smoothstep(0.76, 1, v).toFixed(4));
      }

      // Layer 4: Counter-scrolling Left-UP & Right-DOWN gallery around Sri Lanka map
      if (galOverlay) {
        const galIn = smoothstep(0.35, 1, g);
        galOverlay.style.opacity = String(+galIn.toFixed(4));
      }

      stage.classList.toggle('is-interactive', v >= 0.85);
      stage.classList.toggle('is-gallery-act', g >= 0.5);
    }
  }

  function stepAnimation(now) {
    animRafId = null;
    if (disposed) return;

    const dt = lastNow ? Math.min(0.032, Math.max(0.001, (now - lastNow) / 1000)) : 1 / 60;
    lastNow = now;
    let duration = 1.0;
    if (currentT < 1 || targetAct === 0) {
      duration = 1.75;
    } else if (currentT >= 2 && targetAct >= 2) {
      duration = 0.72;
    }
    const speed = 1 / duration;

    if (currentT < targetAct) {
      currentT = Math.min(targetAct, currentT + dt * speed);
    } else if (currentT > targetAct) {
      currentT = Math.max(targetAct, currentT - dt * speed);
    }

    renderStage(currentT);

    // Draw tour route right as camera lands on Sri Lanka
    if (targetAct === 2 && currentT >= 1.92 && !hasDrawnForEntry) {
      hasDrawnForEntry = true;
      drawRoute(activeRouteId);
    }

    if (currentT !== targetAct) {
      animRafId = requestAnimationFrame(stepAnimation);
    } else {
      isAnimating = false;
      settleUntil = performance.now() + 420;
      lastNow = 0;
      if (targetAct === 3 && gallery3dMode && island3d) {
        island3d.resize();
      } else if (targetAct === 2 && activePlaceId && island3d) {
        island3d.resize();
      }
    }
  }

  function setGallery3dMode(is3d) {
    gallery3dMode = !!is3d;
    stage.classList.toggle('is-3d-gallery', gallery3dMode && targetAct === 3);
    galMode2dBtn?.classList.toggle('is-active', !gallery3dMode);
    galMode3dBtn?.classList.toggle('is-active', gallery3dMode);
    galMode2dBtn?.setAttribute('aria-pressed', !gallery3dMode ? 'true' : 'false');
    galMode3dBtn?.setAttribute('aria-pressed', gallery3dMode ? 'true' : 'false');

    if (targetAct === 3) {
      if (gallery3dMode && island3d) {
        clearHudCallout();
        island3d.focusPlace(null);
        island3d.resetView();
        island3d.setActive(true);
        requestAnimationFrame(() => island3d?.resize());
      } else {
        island3d?.setActive(false);
      }
    }
  }

  function animateTo(nextAct) {
    if (nextAct === targetAct) return;
    const prevAct = targetAct;
    targetAct = nextAct;
    isAnimating = true;
    onActChange(targetAct);

    if (targetAct < 2) {
      hasDrawnForEntry = false;
      gallery3dMode = false;
      stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-route-drawn');
      closePlace();
    } else if (targetAct === 3) {
      // Carry active 2D white or 3D blueprint mode straight into the gallery!
      clearHudCallout();
      if (activePlaceId && is3dReady) {
        setGallery3dMode(true);
      } else {
        setGallery3dMode(false);
      }
    } else if (targetAct === 2 && prevAct === 3) {
      stage.classList.remove('is-gallery-act', 'is-3d-gallery');
      if (activePlaceId && island3d) {
        island3d.focusPlace(activePlaceId);
        island3d.setActive(true);
        requestAnimationFrame(() => island3d?.resize());
      } else {
        island3d?.setActive(false);
      }
    }

    if (animRafId === null && !disposed) {
      lastNow = 0;
      animRafId = requestAnimationFrame(stepAnimation);
    }
  }

  function setPinHighlight(placeId, active) {
    pinBtns.forEach((btn) => {
      if (btn.dataset.atlasPin === placeId) {
        btn.classList.toggle('is-highlighted', active);
      }
    });
    pinBtns3d.forEach((btn) => {
      if (btn.dataset.pinThree === placeId) {
        btn.classList.toggle('is-highlighted', active);
      }
    });
    island3d?.highlightPlace(active ? placeId : null);
  }

  function bindDossierInteractions() {
    dossierEl?.querySelector('[data-atlas-book-route]')?.addEventListener('click', (e) => {
      const tourId = e.currentTarget.dataset.atlasBookRoute;
      openBookingModal({ type: 'tour', itemId: tourId });
    });

    dossierEl?.querySelectorAll('[data-dossier-stop]').forEach((btn) => {
      const placeId = btn.dataset.dossierStop;
      btn.addEventListener('mouseenter', () => setPinHighlight(placeId, true));
      btn.addEventListener('mouseleave', () => setPinHighlight(placeId, false));
      btn.addEventListener('focus', () => setPinHighlight(placeId, true));
      btn.addEventListener('blur', () => setPinHighlight(placeId, false));
      btn.addEventListener('click', () => {
        setPinHighlight(placeId, false);
        openPlace(placeId);
      });
    });
  }

  function applyRoutePins(route) {
    const orderMap = new Map();
    route.stops.forEach((id, idx) => orderMap.set(id, idx + 1));

    const updatePinSet = (btns, dataKey) => {
      btns.forEach((btn) => {
        const id = btn.dataset[dataKey];
        const stopNum = orderMap.get(id);
        const numEl = btn.querySelector('[data-stop-num]');
        if (stopNum) {
          btn.classList.add('is-on-route');
          btn.classList.remove('is-off-route');
          if (numEl) numEl.textContent = String(stopNum);
        } else {
          btn.classList.remove('is-on-route');
          btn.classList.add('is-off-route');
          if (numEl) numEl.textContent = '';
        }
      });
    };

    updatePinSet(pinBtns, 'atlasPin');
    updatePinSet(pinBtns3d, 'pinThree');
  }

  function drawRoute(routeId) {
    const route = ATLAS_ROUTES.find((r) => r.tourId === routeId) || ATLAS_ROUTES[0];
    activeRouteId = route.tourId;

    routeTabs.forEach((tab) => {
      const active = tab.dataset.atlasRoute === route.tourId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const d = buildRoutePath(route.stops);
    stage.classList.remove('is-route-drawn');
    if (routeGlow) routeGlow.setAttribute('d', d);
    if (routePath) routePath.setAttribute('d', d);

    applyRoutePins(route);
    island3d?.setRoute(route.stops, true);

    if (dossierEl) {
      dossierEl.innerHTML = getRouteDossierHtml(route, tours);
      bindDossierInteractions();
    }

    if (drawRafId) cancelAnimationFrame(drawRafId);
    drawRafId = requestAnimationFrame(() => {
      drawRafId = requestAnimationFrame(() => {
        if (!disposed) stage.classList.add('is-route-drawn');
      });
    });
  }

  function openPlace(placeId) {
    const place = PLACE_MAP.get(placeId);
    if (!place) return;
    const wasOpen = !!activePlaceId;
    activePlaceId = place.id;

    // Lazy-load high-res full-bleed background only on click
    if (backdropImg && backdropImg.getAttribute('src') !== place.image) {
      backdropImg.src = place.image;
    }

    const placeIndex = Math.max(0, ATLAS_PLACES.findIndex((p) => p.id === place.id));
    if (detailRegion) detailRegion.textContent = place.region;
    if (detailCoords) detailCoords.textContent = place.coords || '';
    if (detailTitle) detailTitle.textContent = place.name;
    if (detailDesc) detailDesc.textContent = place.description;
    if (detailSig) detailSig.textContent = place.signature;
    if (detailSeason) detailSeason.textContent = place.bestSeason;
    if (detailNote) detailNote.textContent = [place.elevation, place.drive].filter(Boolean).join(' · ');
    if (detailIdx) detailIdx.textContent = `${String(placeIndex + 1).padStart(2, '0')} / ${String(ATLAS_PLACES.length).padStart(2, '0')}`;
    if (detailLink) detailLink.href = `#tour/${place.tourSlug}`;
    if (detailCard) {
      detailCard.setAttribute('aria-hidden', 'false');
      if (wasOpen) {
        detailCard.classList.remove('is-switching');
        void detailCard.offsetWidth;
        detailCard.classList.add('is-switching');
      }
    }

    pinBtns.forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.atlasPin === place.id);
    });
    pinBtns3d.forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.pinThree === place.id);
    });

    stage.classList.add('is-detail-open');
    if (stage3d) stage3d.setAttribute('aria-hidden', 'false');
    if (topView3d) {
      topView3d.textContent = 'Top';
      topView3d.classList.remove('is-active');
    }
    if (island3d) {
      island3d.focusPlace(place.id, { fromOverview: !wasOpen });
      island3d.setActive(true);
      island3d.resize();
    }
  }

  function closePlace() {
    if (!activePlaceId) return;
    activePlaceId = null;
    stage.classList.remove('is-detail-open');
    if (stage3d) stage3d.setAttribute('aria-hidden', 'true');
    if (detailCard) detailCard.setAttribute('aria-hidden', 'true');
    pinBtns.forEach((btn) => btn.classList.remove('is-selected'));
    pinBtns3d.forEach((btn) => btn.classList.remove('is-selected'));
    if (topView3d) {
      topView3d.textContent = 'Top';
      topView3d.classList.remove('is-active');
    }
    clearHudCallout();
    island3d?.focusPlace(null);
    island3d?.setActive(false);
  }

  function scrollToZoomedView() {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(2, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(2);
  }

  function scrollToWorldView() {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(1, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(1);
  }

  // Event wiring
  routeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      drawRoute(tab.dataset.atlasRoute);
    });
  });

  pinBtns.forEach((btn) => {
    const id = btn.dataset.atlasPin;
    btn.addEventListener('click', () => {
      if (activePlaceId === id) {
        closePlace();
      } else {
        openPlace(id);
      }
    });
  });

  pinBtns3d.forEach((btn) => {
    const id = btn.dataset.pinThree;
    btn.addEventListener('mouseenter', () => island3d?.highlightPlace(id));
    btn.addEventListener('mouseleave', () => island3d?.highlightPlace(null));
    btn.addEventListener('focus', () => island3d?.highlightPlace(id));
    btn.addEventListener('blur', () => island3d?.highlightPlace(null));
    btn.addEventListener('click', () => {
      openPlace(id);
    });
  });

  function stepPlace(dir) {
    if (!ATLAS_PLACES.length) return;
    const curIdx = ATLAS_PLACES.findIndex((p) => p.id === activePlaceId);
    const base = curIdx >= 0 ? curIdx : 0;
    const nextIdx = (base + dir + ATLAS_PLACES.length) % ATLAS_PLACES.length;
    openPlace(ATLAS_PLACES[nextIdx].id);
  }
  detailPrev?.addEventListener('click', () => stepPlace(-1));
  detailNext?.addEventListener('click', () => stepPlace(1));

  back3dBtn?.addEventListener('click', closePlace);

  // Compact 3D control buttons
  zoomIn3d?.addEventListener('click', () => island3d?.nudgeZoom(-1.05));
  zoomOut3d?.addEventListener('click', () => island3d?.nudgeZoom(1.05));
  topView3d?.addEventListener('click', () => {
    if (!island3d) return;
    const isTop = island3d.toggleTopView();
    topView3d.textContent = isTop ? '3D' : 'Top';
    topView3d.classList.toggle('is-active', isTop);
  });
  reset3d?.addEventListener('click', () => {
    if (!island3d) return;
    island3d.resetView();
    if (topView3d) {
      topView3d.textContent = 'Top';
      topView3d.classList.remove('is-active');
    }
  });

  detailClose?.addEventListener('click', closePlace);
  backdrop?.addEventListener('click', closePlace);
  detailBook?.addEventListener('click', () => {
    const place = PLACE_MAP.get(activePlaceId);
    openBookingModal({ type: 'tour', itemId: place ? place.tourSlug : activeRouteId });
  });
  beaconBtn?.addEventListener('click', scrollToZoomedView);
  backWorldBtn?.addEventListener('click', scrollToWorldView);
  customQuoteBtn?.addEventListener('click', () => openQuoteModal());

  // Act 3 Gallery controls & map-linked card hover/click
  galBackBtn?.addEventListener('click', () => {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(2, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(2);
  });
  galMode2dBtn?.addEventListener('click', () => setGallery3dMode(false));
  galMode3dBtn?.addEventListener('click', () => {
    if (is3dReady) setGallery3dMode(true);
  });
  galCards.forEach((card) => {
    const placeId = card.dataset.galPlace;
    const galIndex = Number(card.dataset.galIdx);
    card.addEventListener('mouseenter', () => {
      if (placeId) setPinHighlight(placeId, true);
    });
    card.addEventListener('mouseleave', () => {
      if (placeId) setPinHighlight(placeId, false);
    });
    card.addEventListener('click', () => {
      openGalleryLightbox(gallery, galIndex);
    });
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && activePlaceId) {
      closePlace();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Initialize pin numbers & right-hand trip planner dossier
  applyRoutePins(ATLAS_ROUTES[0]);
  bindDossierInteractions();

  // Lazily mount 3D blueprint island (activated ONLY when a city is tapped)
  if (canvasWrap3d) {
    createIsland3D(canvasWrap3d, {
      places: ATLAS_PLACES,
      landPath: SL_LAND_PATH,
      provincesPath: SL_PROVINCES_PATH,
      pinEls: pinElMap3d,
      onSelectPlace: (placeId) => {
        openPlace(placeId);
      },
      onHoverPlace: (placeId) => {
        pinBtns3d.forEach((btn) => {
          btn.classList.toggle('is-highlighted', !!placeId && btn.dataset.pinThree === placeId);
        });
      },
      onFirstInteract: () => {
        hint3d?.classList.add('is-hidden');
      },
      onSelectedScreenPos: updateHudCallout
    }).then((ctrl) => {
      if (!ctrl) return;
      if (disposed) {
        ctrl.destroy();
        return;
      }
      island3d = ctrl;
      is3dReady = true;
      stage.classList.add('is-3d-ready');
      const curRoute = ATLAS_ROUTES.find((r) => r.tourId === activeRouteId) || ATLAS_ROUTES[0];
      island3d.setRoute(curRoute.stops, false);
      if (activePlaceId) {
        island3d.focusPlace(activePlaceId, { fromOverview: true });
        island3d.setActive(true);
        island3d.resize();
      }
    });
  }

  // Pause WebGL automatically when user scrolls past Act 2 into Tours/Reviews/Footer
  if (typeof IntersectionObserver !== 'undefined') {
    viewportObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && island3d) {
          island3d.setViewportVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.02 }
    );
    viewportObserver.observe(track);
  }

  // Static / mobile / reduced-motion mode: instant Hero stacked above interactive Sri Lanka Atlas
  if (isStatic) {
    currentT = 2;
    targetAct = 2;
    hasDrawnForEntry = true;
    scaleRatioR = computeScaleRatio();
    openingStage.classList.add('is-static-mode');
    stage.classList.add('is-static-mode', 'is-interactive', 'is-route-drawn');
    renderStage(2);
    if (heroEl && heroOverlayEl && heroSlidesEl) {
      heroEl.style.clipPath = 'none';
      heroEl.style.opacity = '1';
      heroEl.style.pointerEvents = 'auto';
      heroOverlayEl.style.opacity = '1';
      heroOverlayEl.style.transform = 'none';
      heroSlidesEl.style.transform = 'none';
    }
    return () => {
      disposed = true;
      viewportObserver?.disconnect();
      island3d?.destroy();
      island3d = null;
      if (drawRafId !== null) cancelAnimationFrame(drawRafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }

  // Compute exact pixel ratio & render initial Act 0 (Hero) state
  scaleRatioR = computeScaleRatio();
  renderStage(0);

  // 4-Act wheel & trackpad-inertia guard (Hero ↔ World Map ↔ Sri Lanka Journeys ↔ Sri Lanka Gallery)
  function onWheel(e) {
    if (disposed) return;
    const modal = document.getElementById('modalRoot');
    if (modal && !modal.classList.contains('is-hidden')) return;

    const { rect, maxScroll, sectionTop, p, isSticky } = getTrackMetrics();
    const now = performance.now();
    const onScreen = rect.top < window.innerHeight && rect.bottom > 0;

    // Absorb trackpad inertia while animating or during post-landing settle window
    if ((isAnimating || now < settleUntil) && onScreen) {
      e.preventDefault();
      return;
    }

    if (e.deltaY > 0) {
      // Act 0 → Act 1 (Hero collapses into vertical line → draws World Map)
      if (targetAct === 0 && (isSticky || (rect.top <= 4 && rect.bottom > 0))) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(1, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(1);
        return;
      }
      // Act 1 → Act 2 (World Map zooms smoothly into Sri Lanka Journeys)
      if (targetAct === 1 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(2, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(2);
        return;
      }
      // Act 2 → Act 3 (Journeys swap smoothly into counter-scrolling Left/Right Gallery around the map)
      if (targetAct === 2 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(3, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(3);
        return;
      }
      // Act 3: release naturally downward into Promise Strip
    } else if (e.deltaY < 0) {
      // Act 3 → Act 2 (Gallery returns to Journeys / City Blueprint plate)
      if (targetAct === 3 && isSticky && p <= 0.94) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(2, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(2);
        return;
      }
      // Act 2 → Act 1 (Sri Lanka zooms back out to World Map)
      if (targetAct === 2 && isSticky && p <= 0.72) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(1, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(1);
        return;
      }
      // Act 1 → Act 0 (World Map erases into vertical line → expands back to Hero)
      if (targetAct === 1 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(0, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(0);
        return;
      }
    }
  }

  // Fallback for direct scrollbar drags or fast overshoots
  function checkScrollState() {
    scrollRafId = null;
    if (disposed) return;

    const { rect, maxScroll, sectionTop, p } = getTrackMetrics();

    // Prevent leaving the sticky opening stage while animating between acts
    if (isAnimating && targetAct < 3 && rect.bottom < window.innerHeight) {
      window.scrollTo({ top: getActAnchorTop(targetAct, sectionTop, maxScroll), behavior: 'instant' });
      return;
    }

    if (!isAnimating && performance.now() >= settleUntil) {
      if (targetAct === 0 && p >= 0.1) {
        const nextAct = p >= 0.74 ? 3 : p >= 0.45 ? 2 : 1;
        window.scrollTo({ top: getActAnchorTop(nextAct, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(nextAct);
      } else if (targetAct === 1 && p >= 0.45) {
        const nextAct = p >= 0.74 ? 3 : 2;
        if (rect.bottom < window.innerHeight) {
          window.scrollTo({ top: getActAnchorTop(nextAct, sectionTop, maxScroll), behavior: 'instant' });
        }
        animateTo(nextAct);
      } else if (targetAct === 1 && p <= 0.08) {
        animateTo(0);
      } else if (targetAct === 2 && p >= 0.74) {
        if (rect.bottom < window.innerHeight) {
          window.scrollTo({ top: getActAnchorTop(3, sectionTop, maxScroll), behavior: 'instant' });
        }
        animateTo(3);
      } else if (targetAct === 2 && p <= 0.1) {
        animateTo(0);
      } else if (targetAct === 2 && p <= 0.4 && rect.top <= 4) {
        animateTo(1);
      } else if (targetAct === 3 && p <= 0.1) {
        animateTo(0);
      } else if (targetAct === 3 && p <= 0.68 && rect.top <= 4) {
        animateTo(2);
      }
    }
  }

  function onScroll() {
    if (scrollRafId === null && !disposed) {
      scrollRafId = requestAnimationFrame(checkScrollState);
    }
  }

  function onResize() {
    if (disposed) return;
    scaleRatioR = computeScaleRatio();
    renderStage(currentT);
    onScroll();
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  checkScrollState();

  return () => {
    disposed = true;
    viewportObserver?.disconnect();
    island3d?.destroy();
    island3d = null;
    window.dispatchEvent(new CustomEvent('saphaya:header', { detail: { solid: null } }));
    if (animRafId !== null) cancelAnimationFrame(animRafId);
    if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
    if (drawRafId !== null) cancelAnimationFrame(drawRafId);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
  };
}
