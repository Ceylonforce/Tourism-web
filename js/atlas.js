// Saphaya Sri Lanka — GPU-Composited Interactive Island Atlas & Route Explorer
// 60fps scroll-scrubbed regional zoom using native sticky + CSS transform/opacity only.

import { icon, renderStars, escapeHtml, formatUSD } from './icons.js';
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
function buildGreatCirclePoints([lat1, lon1], [lat2, lon2], steps = 44) {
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
  return pts;
}

function buildGreatCirclePath(fromLL, toLL, steps = 44) {
  const pts = buildGreatCirclePoints(fromLL, toLL, steps);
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

const ATLAS_RETURN_KEY = 'saphaya_atlas_return';

function saveAtlasReturnState(routeId, placeId = null) {
  try {
    sessionStorage.setItem(
      ATLAS_RETURN_KEY,
      JSON.stringify({ act: 2, routeId, placeId: placeId || null })
    );
  } catch {}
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
    <div class="atlas-dossier__tabs" role="tablist" aria-label="Select Sri Lanka route">
      ${ATLAS_ROUTES.map((r) => {
        const active = r.tourId === route.tourId;
        const shortDays = (r.daysTag || '').replace(/\s*\/\s*.*$/, '').toUpperCase();
        const shortName = r.shortLabel.split(' ')[0];
        return `
          <button
            type="button"
            class="atlas-dossier__tab ${active ? 'is-active' : ''}"
            role="tab"
            aria-selected="${active ? 'true' : 'false'}"
            data-dossier-route="${escapeHtml(r.tourId)}"
          >
            <span class="atlas-dossier__tab-days">${escapeHtml(shortDays)}</span>
            <span class="atlas-dossier__tab-name">${escapeHtml(shortName)}</span>
          </button>
        `;
      }).join('')}
    </div>
    <div class="atlas-dossier__media">
      <img src="${escapeHtml(coverImage)}" alt="${escapeHtml(title)}" loading="lazy" />
      <div class="atlas-dossier__media-scrim"></div>
      <span class="atlas-dossier__badge">${escapeHtml(duration)} · ${route.stops.length} Stops</span>
    </div>
    <div class="atlas-dossier__body">
      <div class="atlas-dossier__head">
        <h3 class="atlas-dossier__title">${escapeHtml(title)}</h3>
        <span class="atlas-dossier__mobile-meta">${route.stops.length} stops · Private A/C vehicle</span>
        <div class="atlas-dossier__mobile-price">
          <strong>${escapeHtml(price)}</strong>
          <small>/ guest</small>
        </div>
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
        <a href="#tour/${escapeHtml(slug)}?from=atlas&amp;route=${encodeURIComponent(route.tourId)}" data-atlas-details-route="${escapeHtml(route.tourId)}" class="btn btn--outline btn--sm">Details</a>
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

const GALLERY_BORDER_STRIPS = [
  'images/patterns/borders/border-1.png',
  'images/patterns/borders/border-2.png',
  'images/patterns/borders/border-3.png',
  'images/patterns/borders/border-4.png',
  'images/patterns/borders/border-5.png',
  'images/patterns/borders/border-6.png'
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
    .map(({ item, gIdx, placeId, pattern }, idx) => {
      const pat = GALLERY_PATTERNS[pattern] || GALLERY_PATTERNS.mandala;
      const place = PLACE_MAP.get(placeId);
      const placeLabel = place ? place.shortName : item.category;
      const borderSrc = GALLERY_BORDER_STRIPS[(idx % resolved.length) % GALLERY_BORDER_STRIPS.length];
      return `
        <button
          type="button"
          class="atlas-gal-card"
          data-gal-idx="${gIdx}"
          data-gal-place="${escapeHtml(placeId)}"
          data-pattern="${pattern}"
          aria-label="Inspect ${escapeHtml(item.title)}"
        >
          <span class="atlas-gal-card__depth" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--tl" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--tr" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--bl" aria-hidden="true"></span>
          <span class="atlas-gal-card__tick atlas-gal-card__tick--br" aria-hidden="true"></span>
          <span class="atlas-gal-card__photo">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            <span class="atlas-gal-card__meta">
              <span class="atlas-gal-card__top">
                <span>${escapeHtml(placeLabel)}</span>
                <span class="atlas-gal-card__motif">${escapeHtml(pat.label)}</span>
              </span>
              <span class="atlas-gal-card__title">${escapeHtml(item.title)}</span>
            </span>
          </span>
        </button>
        <div class="atlas-gal-sep" aria-hidden="true"><span class="atlas-gal-sep__pattern" style="background-image: url('${borderSrc}')"></span></div>
      `;
    })
    .join('');
}

function renderTraditionalWavesSvg() {
  const rows = [
    { group: 'a', y: 65, xs: [55, 285, 515, 745, 975, 1205] },
    { group: 'b', y: 195, xs: [170, 400, 860, 1090, 1320] },
    { group: 'c', y: 325, xs: [55, 285, 515, 975, 1205] },
    { group: 'a', y: 455, xs: [170, 400, 860, 1090, 1320] },
    { group: 'b', y: 585, xs: [55, 285, 515, 975, 1205] },
    { group: 'c', y: 725, xs: [170, 400, 630, 860, 1090, 1320] },
  ];

  const renderGroup = (group) =>
    rows
      .filter((r) => r.group === group)
      .flatMap((r) =>
        r.xs.map(
          (x) =>
            `<image class="atlas-wave-img" href="images/patterns/waves/wave-9.png" x="${x}" y="${r.y}" width="68" height="37" />`
        )
      )
      .join('\n          ');

  return `
    <svg class="atlas-waves-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
      <!-- Brick-staggered rolling sea of smaller wave-9.png across the Act 2 ocean backdrop -->
      <g class="atlas-waves__layer atlas-waves__layer--a">
          ${renderGroup('a')}
      </g>

      <g class="atlas-waves__layer atlas-waves__layer--b">
          ${renderGroup('b')}
      </g>

      <g class="atlas-waves__layer atlas-waves__layer--c">
          ${renderGroup('c')}
      </g>
    </svg>
  `;
}

/* Act 4 Promise Pillar → Sri Lanka Map metadata */
const PROMISE_LOOP_MS = 4200;

function renderPromiseAnimSvg(num) {
  switch (num) {
    case '01':
      // Private Chauffeur-Guide: sculpted luxury grand-touring steering wheel + pulsing brass hub
      return `
        <svg class="atlas-panim atlas-panim--steer" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5.2 11.2a14.2 14.2 0 0 1 2.4-3.6M30.8 11.2a14.2 14.2 0 0 0-2.4-3.6" stroke-width="1.1" opacity="0.45" />
          <g class="atlas-panim__wheel">
            <circle cx="18" cy="18" r="11.2" stroke-width="2.1" />
            <circle cx="18" cy="18" r="8.8" stroke-width="0.9" opacity="0.4" />
            <path d="M18 6.4v2.3" stroke-width="1.5" />
            <path d="M7.2 15.8c3.1 0.9 5.3 1.2 7.2 1.2M28.8 15.8c-3.1 0.9-5.3 1.2-7.2 1.2" stroke-width="1.8" />
            <path d="M7.4 18.6c2.8 0.4 4.9 0.5 6.8 0.4M28.6 18.6c-2.8 0.4-4.9 0.5-6.8 0.4" stroke-width="1.1" opacity="0.7" />
            <path d="M16.5 21.8V28.8M19.5 21.8V28.8" stroke-width="1.35" />
            <circle cx="18" cy="18" r="4.1" stroke-width="1.3" />
            <circle class="atlas-panim__hub" cx="18" cy="18" r="2.1" fill="currentColor" stroke="none" />
          </g>
        </svg>`;
    case '02':
      // Transparent Inclusions: verified shield + animated checkmark draw
      return `
        <svg class="atlas-panim atlas-panim--check" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path class="atlas-panim__shield" d="M18 6.5 27.5 10v7.6c0 5.6-3.9 9.7-9.5 11.9-5.6-2.2-9.5-6.3-9.5-11.9V10L18 6.5Z" />
          <path class="atlas-panim__tick" d="M13.5 18.2l3.1 3.1 6-6.3" pathLength="1" />
          <circle class="atlas-panim__spark" cx="24.5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>`;
    case '03':
      // Comfort-First Fleet: gliding touring van over scrolling road + cool A/C breeze
      return `
        <svg class="atlas-panim atlas-panim--fleet" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <g class="atlas-panim__breeze">
            <path d="M6.5 10.5h6" />
            <path d="M8.5 13.5h4.5" />
          </g>
          <g class="atlas-panim__van">
            <path d="M7.5 21.5v-5.2c0-1.4 1.1-2.5 2.5-2.5h11.2c1.2 0 2.2.6 2.8 1.6l2.4 3.4c.5.7 1.1 1.1 1.9 1.3.7.2 1.2.8 1.2 1.5v.9a1 1 0 0 1-1 1H27" />
            <path d="M10.5 22.5h11.5" />
            <circle cx="12.5" cy="22.8" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="24.3" cy="22.8" r="2.2" fill="currentColor" stroke="none" />
            <path d="M11 17.5h11.5" stroke-width="1.4" />
          </g>
          <line class="atlas-panim__road" x1="5.5" y1="27.5" x2="30.5" y2="27.5" stroke-dasharray="4 4" />
        </svg>`;
    case '04':
      // Direct Local Host: chat bubble with pulsing rings & sequential typing dots
      return `
        <svg class="atlas-panim atlas-panim--host" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle class="atlas-panim__ring" cx="26.5" cy="10.5" r="3" />
          <path d="M8 12.5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8.2a3 3 0 0 1-3 3H15.5l-5.2 4v-4H11a3 3 0 0 1-3-3v-8.2Z" />
          <circle class="atlas-panim__dot atlas-panim__dot--1" cx="14" cy="16.6" r="1.4" fill="currentColor" stroke="none" />
          <circle class="atlas-panim__dot atlas-panim__dot--2" cx="18" cy="16.6" r="1.4" fill="currentColor" stroke="none" />
          <circle class="atlas-panim__dot atlas-panim__dot--3" cx="22" cy="16.6" r="1.4" fill="currentColor" stroke="none" />
        </svg>`;
    default:
      return '';
  }
}

const PROMISE_MAP_META = {
  '01': {
    side: 'left',
    anchor: 'colombo',
    places: ['colombo', 'galle', 'kandy'],
    badge: 'CMB Arrival → Departure'
  },
  '02': {
    side: 'left',
    anchor: 'sigiriya',
    places: ['anuradhapura', 'sigiriya', 'trincomalee'],
    badge: 'Fixed USD · Zero Hidden Fees'
  },
  '03': {
    side: 'right',
    anchor: 'ella',
    places: ['kandy', 'nuwaraEliya', 'ella'],
    badge: 'A/C Sedans · Toyota KDH Vans'
  },
  '04': {
    side: 'right',
    anchor: 'yala',
    places: ['colombo', 'udawalawe', 'yala', 'mirissa', 'trincomalee'],
    badge: 'Kavishka & Local Field Team'
  }
};

/* Act 5 World Map Reviewer Origin Coordinates */
const REVIEWER_GEO_TABLE = [
  { match: 'munich', ll: [48.1351, 11.582], label: 'Munich' },
  { match: 'germany', ll: [50.1109, 8.6821], label: 'Germany' },
  { match: 'bristol', ll: [51.4545, -2.5879], label: 'Bristol' },
  { match: 'london', ll: [51.5074, -0.1278], label: 'London' },
  { match: 'united kingdom', ll: [51.5074, -0.1278], label: 'UK' },
  { match: 'lyon', ll: [45.764, 4.8357], label: 'Lyon' },
  { match: 'france', ll: [48.8566, 2.3522], label: 'France' },
  { match: 'melbourne', ll: [-37.8136, 144.9631], label: 'Melbourne' },
  { match: 'australia', ll: [-33.8688, 151.2093], label: 'Australia' },
  { match: 'stockholm', ll: [59.3293, 18.0686], label: 'Stockholm' },
  { match: 'sweden', ll: [59.3293, 18.0686], label: 'Sweden' },
  { match: 'toronto', ll: [43.6532, -79.3832], label: 'Toronto' },
  { match: 'canada', ll: [43.6532, -79.3832], label: 'Canada' },
  { match: 'singapore', ll: [1.3521, 103.8198], label: 'Singapore' },
  { match: 'dubai', ll: [25.2048, 55.2708], label: 'Dubai' },
  { match: 'tokyo', ll: [35.6762, 139.6503], label: 'Tokyo' },
  { match: 'zurich', ll: [47.3769, 8.5417], label: 'Zurich' },
  { match: 'amsterdam', ll: [52.3676, 4.9041], label: 'Amsterdam' },
  { match: 'new york', ll: [40.7128, -74.006], label: 'New York' },
  { match: 'usa', ll: [40.7128, -74.006], label: 'USA' }
];

function getReviewerGeo(countryStr = '') {
  const low = String(countryStr).toLowerCase();
  const hit = REVIEWER_GEO_TABLE.find((entry) => low.includes(entry.match));
  if (hit) return hit;
  const short = String(countryStr).split(',')[0].trim() || 'Guest';
  return { ll: [48.8566, 2.3522], label: short };
}

function buildReviewArcEntries(reviews = []) {
  return reviews.map((rev, idx) => {
    const geo = getReviewerGeo(rev.country);
    const pts = buildGreatCirclePoints(geo.ll, CMB_LL, 80);
    const vis = pts.filter(
      ([x, y], i) => (i % 2 === 0 || i === pts.length - 1) && x >= -24 && x <= 1464 && y >= -24 && y <= 844
    );
    const d = vis.length >= 2 ? `M ${vis.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}` : '';
    const pillW = Math.max(66, geo.label.length * 7.2 + 24);

    return {
      id: rev.id || `rev-${idx}`,
      d,
      pts,
      pillW,
      label: geo.label,
      name: rev.name || 'Guest',
      country: rev.country || ''
    };
  });
}

function placeReviewOriginBadges(entries = [], opts = {}) {
  const W = Math.max(320, opts.stageW || (typeof window !== 'undefined' ? window.innerWidth : 1440));
  const H = Math.max(420, opts.stageH || ((typeof window !== 'undefined' ? window.innerHeight : 900) - 78));
  const isMobile = W <= 900;
  const s = Math.max(W / 1440, H / 820);
  const visMinX = 720 - W / (2 * s);
  const visMaxX = 720 + W / (2 * s);
  const visMinY = 410 - H / (2 * s);
  const visMaxY = 410 + H / (2 * s);
  const topPx = opts.topReservedPx ?? (isMobile ? 132 : 120);
  const botPx = opts.botReservedPx ?? (isMobile ? 196 : 232);
  const minY = clamp(visMinY + topPx / s, 148, 390);
  const maxY = clamp(visMaxY - botPx / s, minY + 60, 535);

  const placed = [];
  const hitsSl = (b) => !(b.r < 688 || b.l > 756 || b.b < 380 || b.t > 466);

  return entries.map((entry) => {
    const minX = Math.max(110, visMinX + 16);
    const maxX = Math.max(minX + 10, Math.min(1320, visMaxX - entry.pillW - 14));
    const boxFor = (x, y) => ({ l: x - 9, r: x + 8 + entry.pillW + 6, t: y - 13, b: y + 13 });
    const isClear = (x, y) => {
      const rx = +x.toFixed(1);
      const ry = +y.toFixed(1);
      const b = boxFor(rx, ry);
      if (hitsSl(b)) return false;
      return !placed.some((p) => !(b.r + 2 < p.l || b.l > p.r + 2 || b.b + 2 < p.t || b.t > p.b + 2));
    };

    const inFrame = entry.pts.filter(([x, y]) => x >= minX && x <= maxX && y >= minY && y <= maxY);
    let chosen = inFrame.find(([x, y]) => isClear(x, y));

    if (!chosen && inFrame.length) {
      outer: for (const [px, py] of inFrame) {
        for (const dy of [-26, 26, -50, 50, -74, 74]) {
          for (const dx of [0, -28, 28, -56, 56]) {
            const cx = clamp(px + dx, minX, maxX);
            const cy = clamp(py + dy, minY, maxY);
            if (isClear(cx, cy)) {
              chosen = [cx, cy];
              break outer;
            }
          }
        }
      }
    }

    if (!chosen) {
      chosen = inFrame[0] || [clamp(720, minX, maxX), clamp(300, minY, maxY)];
    }

    const bx = +chosen[0].toFixed(1);
    const by = +chosen[1].toFixed(1);
    placed.push(boxFor(bx, by));

    return {
      ...entry,
      bx,
      by
    };
  });
}

function computeReviewArcs(reviews = []) {
  return placeReviewOriginBadges(buildReviewArcEntries(reviews));
}

function renderReviewCardHtml(r, idx, isClone = false) {
  return `
    <article
      class="atlas-rev-card"
      data-rev-card="${escapeHtml(r.id || `rev-${idx}`)}"
      data-rev-index="${idx}"
      ${isClone ? 'data-rev-clone="true" aria-hidden="true" tabindex="-1"' : 'tabindex="0"'}
    >
      <div class="atlas-rev-card__top">
        ${renderStars(r.rating, 13)}
        <span class="atlas-rev-card__date">${escapeHtml(r.date || '')}</span>
      </div>
      <p class="atlas-rev-card__text">“${escapeHtml(r.comment || '')}”</p>
      <div class="atlas-rev-card__author">
        <strong>${escapeHtml(r.name || '')}</strong>
        <span>${escapeHtml(r.country || '')}${r.tourTitle ? ` · ${escapeHtml(r.tourTitle)}` : ''}</span>
      </div>
    </article>
  `;
}

/* Act 4 Branded Saphaya Sapphire Gem Hub connecting all 11 Sri Lankan tourism cities */
function renderSapphireGemNetworkSvg() {
  const hubX = 254;
  const hubY = 422;

  const meshOrder = [
    'colombo',
    'anuradhapura',
    'trincomalee',
    'sigiriya',
    'ella',
    'yala',
    'udawalawe',
    'mirissa',
    'galle',
    'colombo'
  ];

  const meshPts = meshOrder.map((id) => PLACE_MAP.get(id)).filter(Boolean);
  const meshD =
    meshPts.length > 1
      ? meshPts
          .map((p, i) => (i === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`))
          .join(' ')
      : '';

  const labelOffsets = {
    colombo: { dx: -11, dy: -7, anchor: 'end' },
    anuradhapura: { dx: 10, dy: 3, anchor: 'start' },
    sigiriya: { dx: 12, dy: -5, anchor: 'start' },
    trincomalee: { dx: 11, dy: 3, anchor: 'start' },
    kandy: { dx: -11, dy: 5, anchor: 'end' },
    nuwaraEliya: { dx: -8, dy: 16, anchor: 'end' },
    ella: { dx: 11, dy: 4, anchor: 'start' },
    udawalawe: { dx: 11, dy: 4, anchor: 'start' },
    yala: { dx: 11, dy: 3, anchor: 'start' },
    mirissa: { dx: 0, dy: 17, anchor: 'middle' },
    galle: { dx: -11, dy: 4, anchor: 'end' }
  };

  const raysHtml = ATLAS_PLACES.map((p) => {
    const dx = p.x - hubX;
    const dy = p.y - hubY;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const bend = Math.min(26, len * 0.14) * (dx >= 0 ? 1 : -1);
    const cx = (hubX + p.x) / 2 + nx * bend;
    const cy = (hubY + p.y) / 2 + ny * bend;
    const d = `M ${hubX} ${hubY} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    return `
      <path class="atlas-gem-ray" data-gem-ray="${escapeHtml(p.id)}" d="${d}" />
      <path class="atlas-gem-ray__flow" data-gem-flow="${escapeHtml(p.id)}" d="${d}" />
    `;
  }).join('');

  const nodesHtml = ATLAS_PLACES.map((p) => {
    const off = labelOffsets[p.id] || { dx: 10, dy: 3, anchor: 'start' };
    return `
      <g class="atlas-gem-node" data-gem-node="${escapeHtml(p.id)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})">
        <circle class="atlas-gem-node__halo" cx="0" cy="0" r="9.5" />
        <polygon class="atlas-gem-node__diamond" points="0,-5.2 5.2,0 0,5.2 -5.2,0" />
        <text class="atlas-gem-node__label" x="${off.dx}" y="${off.dy}" text-anchor="${off.anchor}">${escapeHtml(p.shortName)}</text>
      </g>
    `;
  }).join('');

  return `
    <g class="atlas-gem-network" id="atlasGemNetwork" data-active-promise="01">
      <path class="atlas-gem-mesh" d="${meshD}" />
      ${raysHtml}
      ${nodesHtml}

      <!-- Scene 01: Private Chauffeur-Guide (looping route + steering medallion) -->
      <g class="atlas-promise-scene atlas-promise-scene--01 is-active" data-promise-scene="01">
        <path class="atlas-map-route" d="M 121.9 523.5 Q 165 445 237.2 468.8 Q 248 585 175.6 654.7 Q 108 612 121.9 523.5 Z" />
        <path class="atlas-map-route__flow" d="M 121.9 523.5 Q 165 445 237.2 468.8 Q 248 585 175.6 654.7 Q 108 612 121.9 523.5 Z" />
        <g class="atlas-map-tag atlas-map-tag--1" transform="translate(121.9 501)">
          <g class="atlas-map-tag__inner">
            <rect class="atlas-map-tag__bg" x="-26" y="-10" width="52" height="18" rx="2" />
            <text class="atlas-map-tag__text" x="0" y="2.5" text-anchor="middle">CMB</text>
          </g>
        </g>
        <g class="atlas-gem-hub" transform="translate(${hubX} ${hubY})">
          <circle class="atlas-gem-hub__aura" cx="0" cy="0" r="44" />
          <circle class="atlas-gem-hub__ring" cx="0" cy="0" r="35" />
          <circle class="atlas-gem-hub__disc" cx="0" cy="0" r="28" />
          <g class="atlas-map-wheel" fill="none" stroke="#0E2A47" stroke-linecap="round" stroke-linejoin="round">
            <path d="M -16.8 -8.8 A 18.8 18.8 0 0 1 -13.6 -13.5 M 16.8 -8.8 A 18.8 18.8 0 0 0 13.6 -13.5" stroke="#C29B57" stroke-width="1.3" opacity="0.7" />
            <circle cx="0" cy="0" r="14.8" stroke-width="2.6" />
            <circle cx="0" cy="0" r="11.6" stroke-width="1.05" opacity="0.38" />
            <path d="M 0 -15.2 L 0 -12.2" stroke="#C29B57" stroke-width="1.8" />
            <path d="M -14.2 -2.9 C -10.1 -1.7 -7.2 -1.3 -4.8 -1.3 M 14.2 -2.9 C 10.1 -1.7 7.2 -1.3 4.8 -1.3" stroke-width="2.2" />
            <path d="M -14.0 0.8 C -10.3 1.3 -7.5 1.4 -5.0 1.3 M 14.0 0.8 C 10.3 1.3 7.5 1.4 5.0 1.3" stroke-width="1.3" opacity="0.65" />
            <path d="M -2.0 5.0 L -2.0 14.2 M 2.0 5.0 L 2.0 14.2" stroke-width="1.7" />
            <circle cx="0" cy="0" r="5.4" stroke-width="1.6" />
            <circle cx="0" cy="0" r="2.8" fill="#C29B57" stroke="none" />
          </g>
          <text class="atlas-gem-hub__brand" x="0" y="-42" text-anchor="middle">01 · CHAUFFEUR</text>
        </g>
      </g>

      <!-- Scene 02: Transparent Inclusions (floating verified badges + shield medallion) -->
      <g class="atlas-promise-scene atlas-promise-scene--02" data-promise-scene="02">
        <g class="atlas-map-tag atlas-map-tag--1" transform="translate(198 292)">
          <g class="atlas-map-tag__inner">
            <rect class="atlas-map-tag__bg" x="-38" y="-10" width="76" height="18" rx="2" />
            <text class="atlas-map-tag__text" x="0" y="2.5" text-anchor="middle">✓ FIXED USD</text>
          </g>
        </g>
        <g class="atlas-map-tag atlas-map-tag--2" transform="translate(262 346)">
          <g class="atlas-map-tag__inner">
            <rect class="atlas-map-tag__bg" x="-36" y="-10" width="72" height="18" rx="2" />
            <text class="atlas-map-tag__text" x="0" y="2.5" text-anchor="middle">✓ ALL INCL.</text>
          </g>
        </g>
        <g class="atlas-map-tag atlas-map-tag--3" transform="translate(324 250)">
          <g class="atlas-map-tag__inner">
            <rect class="atlas-map-tag__bg" x="-31" y="-10" width="62" height="18" rx="2" />
            <text class="atlas-map-tag__text" x="0" y="2.5" text-anchor="middle">✓ 0 FEES</text>
          </g>
        </g>
        <g class="atlas-gem-hub" transform="translate(${hubX} ${hubY})">
          <circle class="atlas-gem-hub__aura" cx="0" cy="0" r="44" />
          <circle class="atlas-gem-hub__ring" cx="0" cy="0" r="35" />
          <circle class="atlas-gem-hub__disc" cx="0" cy="0" r="28" />
          <g fill="none" stroke="#0E2A47" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 0 -15 L 12.5 -10.5 V -0.5 C 12.5 7 7.3 12.5 0 15.2 C -7.3 12.5 -12.5 7 -12.5 -0.5 V -10.5 Z" />
            <path class="atlas-map-tick" d="M -5.8 -0.2 L -1.6 4 L 6.4 -4.5" stroke="#C29B57" stroke-width="2.5" pathLength="1" />
          </g>
          <text class="atlas-gem-hub__brand" x="0" y="-42" text-anchor="middle">02 · FIXED USD</text>
        </g>
      </g>

      <!-- Scene 03: Comfort-First Fleet (highland road + breeze waves + van medallion) -->
      <g class="atlas-promise-scene atlas-promise-scene--03" data-promise-scene="03">
        <path class="atlas-map-route atlas-map-route--highland" d="M 237.2 468.8 Q 224 504 260.4 520.1 Q 282 544 298.8 532.6" />
        <path class="atlas-map-route__flow atlas-map-route__flow--highland" d="M 237.2 468.8 Q 224 504 260.4 520.1 Q 282 544 298.8 532.6" />
        <g class="atlas-map-breeze-wrap" fill="none" stroke="#C29B57" stroke-width="1.5" stroke-linecap="round">
          <path class="atlas-map-breeze" d="M 192 486 Q 204 481 216 486" />
          <path class="atlas-map-breeze atlas-map-breeze--2" d="M 184 496 Q 198 491 212 496" />
        </g>
        <g class="atlas-map-tag atlas-map-tag--1" transform="translate(306 508)">
          <g class="atlas-map-tag__inner">
            <rect class="atlas-map-tag__bg" x="-36" y="-10" width="72" height="18" rx="2" />
            <text class="atlas-map-tag__text" x="0" y="2.5" text-anchor="middle">A/C FLEET</text>
          </g>
        </g>
        <g class="atlas-gem-hub" transform="translate(${hubX} ${hubY})">
          <circle class="atlas-gem-hub__aura" cx="0" cy="0" r="44" />
          <circle class="atlas-gem-hub__ring" cx="0" cy="0" r="35" />
          <circle class="atlas-gem-hub__disc" cx="0" cy="0" r="28" />
          <g class="atlas-map-van" fill="none" stroke="#0E2A47" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M -14 2.5 V -4.5 A 3 3 0 0 1 -11 -7.5 H 3.5 C 5.2 -7.5 6.8 -6.6 7.7 -5.1 L 10.6 -0.8 C 11.2 0 12.1 .5 13 .8 C 14 1.1 14.5 2 14.5 3 V 4.5 A 1.2 1.2 0 0 1 13.3 5.7 H 10.2" />
            <path d="M -9 5.5 H 6" />
            <path d="M -10 -3 H 4.5" stroke-width="1.4" />
            <circle cx="-7.5" cy="5.8" r="2.7" fill="#C29B57" stroke="none" />
            <circle cx="8" cy="5.8" r="2.7" fill="#C29B57" stroke="none" />
          </g>
          <line class="atlas-map-road" x1="-15" y1="11.5" x2="15" y2="11.5" stroke="#C29B57" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round" />
          <text class="atlas-gem-hub__brand" x="0" y="-42" text-anchor="middle">03 · A/C FLEET</text>
        </g>
      </g>

      <!-- Scene 04: Direct Local Host (island-wide radar rings + live beacons + lotus hub) -->
      <g class="atlas-promise-scene atlas-promise-scene--04" data-promise-scene="04">
        <circle class="atlas-map-radar atlas-map-radar--1" cx="${hubX}" cy="${hubY}" r="68" />
        <circle class="atlas-map-radar atlas-map-radar--2" cx="${hubX}" cy="${hubY}" r="116" />
        <circle class="atlas-map-radar atlas-map-radar--3" cx="${hubX}" cy="${hubY}" r="168" />
        <circle class="atlas-map-beacon atlas-map-beacon--1" cx="121.9" cy="523.5" r="7" />
        <circle class="atlas-map-beacon atlas-map-beacon--2" cx="323.9" cy="273.4" r="7" />
        <circle class="atlas-map-beacon atlas-map-beacon--3" cx="275.2" cy="596.9" r="7" />
        <circle class="atlas-map-beacon atlas-map-beacon--4" cx="369" cy="606.8" r="7" />
        <circle class="atlas-map-beacon atlas-map-beacon--5" cx="213" cy="670.5" r="7" />
        <g class="atlas-gem-hub" transform="translate(${hubX} ${hubY})">
          <circle class="atlas-gem-hub__aura" cx="0" cy="0" r="44" />
          <circle class="atlas-gem-hub__ring" cx="0" cy="0" r="35" />
          <circle class="atlas-gem-hub__disc" cx="0" cy="0" r="28" />
          <g transform="translate(-18 -24) scale(0.36)">
            <path d="M50 4C46 14 14 52 14 78c0 21.5 16.2 38 36 38s36-16.5 36-38C86 52 54 14 50 4z" fill="#0E2A47"/>
            <g fill="#FDFBF7">
              <path d="M50 44c6.2 9.5 8.8 19.5 7.4 29.8L50 85.5l-7.4-11.7C41.2 63.5 43.8 53.5 50 44z"/>
              <path d="M35.5 52.5c6.4 5.2 10.6 13.8 12.2 25.5L46 86c-8.2-4.5-12.5-13.2-10.5-33.5z"/>
              <path d="M64.5 52.5c2 20.3-2.3 29-10.5 33.5l-1.7-8c1.6-11.7 5.8-20.3 12.2-25.5z"/>
              <path d="M23.5 67c8.2 1.2 15 6.8 19.2 17.5L40 89c-8.8-2.2-14.6-8.4-16.5-22z"/>
              <path d="M76.5 67c-1.9 13.6-7.7 19.8-16.5 22l-2.7-4.5C61.5 73.8 68.3 68.2 76.5 67z"/>
              <path d="M29.5 87.5c6.8-.4 12.6 1.2 17.5 4.8-6.4 2.4-13.4 1.6-17.5-4.8z"/>
              <path d="M70.5 87.5c-4.1 6.4-11.1 7.2-17.5 4.8 4.9-3.6 10.7-5.2 17.5-4.8z"/>
            </g>
            <path d="M50 86v30" stroke="#C29B57" stroke-width="2.6" stroke-linecap="round" fill="none"/>
            <path d="M27 89.5c7.5 5.6 15.6 6.8 23 1.5 7.4 5.3 15.5 4.1 23-1.5" stroke="#C29B57" stroke-width="2.3" stroke-linecap="round" fill="none"/>
          </g>
          <circle class="atlas-map-live-dot" cx="19" cy="-19" r="5" fill="#C29B57" stroke="#FDFBF7" stroke-width="1.8" />
          <text class="atlas-gem-hub__brand" x="0" y="-42" text-anchor="middle">04 · 24/7 HOST</text>
        </g>
      </g>
    </g>
  `;
}

export function renderAtlasMarkup(tours = [], gallery = [], pillars = [], reviews = [], reviewStats = null, initialRouteId = null) {
  const initialRoute = ATLAS_ROUTES.find((r) => r.tourId === initialRouteId) || ATLAS_ROUTES[0];
  const initialPath = buildRoutePath(initialRoute.stops);
  const leftPillars = pillars.slice(0, 2);
  const rightPillars = pillars.slice(2, 4);
  const reviewArcs = computeReviewArcs(reviews);
  const avgStr = reviewStats?.avg || '4.8';
  const countNum = reviewStats?.count ?? reviews.length;

  const renderPillarBtn = (p, idx) => {
    const meta = PROMISE_MAP_META[p.num] || {
      side: idx < 2 ? 'left' : 'right',
      anchor: 'colombo',
      places: ['colombo'],
      badge: 'Saphaya Standard'
    };
    return `
      <button
        type="button"
        class="atlas-promise-card ${idx === 0 ? 'is-active' : ''}"
        data-promise-idx="${idx}"
        data-promise-side="${meta.side}"
        data-promise-anchor="${meta.anchor}"
        data-promise-places="${meta.places.join(',')}"
      >
        <span class="atlas-promise-card__head">
          <span class="atlas-promise-card__ident">
            <span class="atlas-promise-card__anim atlas-promise-card__anim--${escapeHtml(p.num)}" aria-hidden="true">${renderPromiseAnimSvg(p.num)}</span>
            <span class="atlas-promise-card__num">${escapeHtml(p.num)}</span>
          </span>
          <span class="atlas-promise-card__badge">${escapeHtml(meta.badge)}</span>
        </span>
        <span class="atlas-promise-card__title">${escapeHtml(p.title)}</span>
        <span class="atlas-promise-card__desc">${escapeHtml(p.description)}</span>
        <span class="atlas-promise-card__progress" aria-hidden="true"></span>
      </button>
    `;
  };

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

            <!-- Act 5: World Map Guest Voice origin arcs & interactive city badges -->
            <g class="atlas-world-reviews" id="atlasWorldReviewArcs">
              ${reviewArcs
                .map((arc, idx) => {
                  const pillW = Math.max(66, arc.label.length * 7.2 + 24);
                  return `
                    <path class="atlas-rev-arc" data-rev-arc="${escapeHtml(arc.id)}" d="${arc.d}" />
                    <g class="atlas-rev-origin" data-rev-origin="${escapeHtml(arc.id)}" data-rev-index="${idx}" transform="translate(${arc.bx} ${arc.by})">
                      <circle class="atlas-rev-origin__halo" cx="0" cy="0" r="8" />
                      <circle class="atlas-rev-origin__dot" cx="0" cy="0" r="3.4" />
                      <rect class="atlas-rev-origin__pill" x="8" y="-10" width="${pillW.toFixed(0)}" height="20" rx="2" />
                      <text class="atlas-rev-origin__text" x="15" y="3.5">${escapeHtml(arc.label)}</text>
                    </g>
                  `;
                })
                .join('')}
            </g>
          </svg>
        </div>

        <!-- Animated pulsing beacon (direct child of stage so it never scales up) -->
        <button type="button" class="atlas-beacon" id="atlasBeacon" aria-label="Zoom into Sri Lanka route map" tabindex="-1">
          <span class="atlas-beacon__ring"></span>
          <span class="atlas-beacon__ring atlas-beacon__ring--delayed"></span>
          <span class="atlas-beacon__dot"></span>
        </button>

        <!-- Layer 1.25: Traditional Sri Lankan Heritage Pattern Backdrop (Act 3 2D White Gallery only) -->
        <div class="atlas-pattern-bg" id="atlasPatternBg" aria-hidden="true">
          <div class="atlas-pattern-bg__elephants"></div>
          <img class="atlas-pattern-bg__mandala atlas-pattern-bg__mandala--tl" src="images/patterns/bg-mandala-medallion.png" alt="" />
          <img class="atlas-pattern-bg__mandala atlas-pattern-bg__mandala--tr" src="images/patterns/bg-mandala-medallion.png" alt="" />
          <img class="atlas-pattern-bg__mandala atlas-pattern-bg__mandala--bl" src="images/patterns/bg-mandala-medallion.png" alt="" />
          <img class="atlas-pattern-bg__mandala atlas-pattern-bg__mandala--br" src="images/patterns/bg-mandala-medallion.png" alt="" />
        </div>

        <!-- Layer 1.5: Traditional Sri Lankan Diya Rala Art Waves (Act 2 only) -->
        <div class="atlas-art-waves" id="atlasArtWaves" aria-hidden="true">
          ${renderTraditionalWavesSvg()}
        </div>

        <!-- Layer 1.75: Vibrant Animated Sri Lankan Liyawal (Liya Vela) Corner Scrollwork (Act 4 Promise only) -->
        <div class="atlas-liyawal-bg" id="atlasLiyawalBg" aria-hidden="true">
          <img class="atlas-liyawal atlas-liyawal--tl" src="images/patterns/ceylon-liyawal.png" alt="" />
          <img class="atlas-liyawal atlas-liyawal--tr" src="images/patterns/ceylon-liyawal.png" alt="" />
          <img class="atlas-liyawal atlas-liyawal--bl" src="images/patterns/ceylon-liyawal.png" alt="" />
          <img class="atlas-liyawal atlas-liyawal--br" src="images/patterns/ceylon-liyawal.png" alt="" />
        </div>

        <!-- Layer 2: Detailed Sri Lanka Teardrop (OSM ADM0 + 9 Provinces ADM1) & Interactive Routes -->
        <div class="atlas-layer atlas-layer--island" id="atlasIslandLayer">
          <div class="atlas-island-wrap" id="atlasIslandWrap">
            <svg class="atlas-island-svg" id="atlasIslandSvg" viewBox="0 0 520 760" aria-hidden="true">
              <path class="atlas-sl-land" d="${SL_LAND_PATH}" />
              <path class="atlas-sl-provinces" id="atlasProvinces" d="${SL_PROVINCES_PATH}" />
              <text class="atlas-island-watermark" id="atlasWatermark" x="260" y="724" text-anchor="middle">SRI LANKA</text>
              <path class="atlas-route-glow" id="atlasRouteGlow" pathLength="1" d="${initialPath}" />
              <path class="atlas-route-path" id="atlasRoutePath" pathLength="1" d="${initialPath}" />
              ${renderSapphireGemNetworkSvg()}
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
            <div class="atlas-map-cue" aria-hidden="true">Tap any city for 3D Blueprint</div>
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
              ${ATLAS_ROUTES.map((r) => {
                const tour = tours.find((t) => t.id === r.tourId);
                const pkgTitle = tour ? tour.title : r.shortLabel;
                const cleanTitle = pkgTitle.replace(/^\d+-Day\s+/i, '');
                const shortDays = r.daysTag.replace(/^0/, '');
                const pkgPrice = tour ? formatUSD(tour.pricePerPerson) : '';
                const isActiveRoute = r.tourId === initialRoute.tourId;
                return `
                  <button
                    type="button"
                    class="atlas-pkg-card ${isActiveRoute ? 'is-active' : ''}"
                    role="tab"
                    aria-selected="${isActiveRoute ? 'true' : 'false'}"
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

        <!-- Layer 5: Act 4 Saphaya Promise Pillars flanking Sri Lanka Map -->
        <div class="atlas-promise-overlay" id="atlasPromiseOverlay" aria-label="The Saphaya promise across Sri Lanka">
          <svg class="atlas-promise-callout" id="atlasPromiseCallout" aria-hidden="true">
            <path class="atlas-promise-callout__line" id="atlasPromiseLine" d="" />
            <circle class="atlas-promise-callout__dot" id="atlasPromiseDotStart" r="3.5" cx="-20" cy="-20" />
            <circle class="atlas-promise-callout__dot" id="atlasPromiseDotEnd" r="4.5" cx="-20" cy="-20" />
          </svg>

          <div class="atlas-promise-head">
            <div class="atlas-promise-head__text">
              <span class="eyebrow">The Saphaya Standard</span>
              <h2 class="atlas-promise-head__title">Four promises on <em>every mile</em></h2>
            </div>
            <div class="atlas-promise-head__nav">
              <button type="button" class="atlas-gal-bar__back" id="atlasPromiseBack">↑ Gallery</button>
              <button type="button" class="atlas-gal-bar__all" id="atlasPromiseNext">Guest Voices ↓</button>
            </div>
          </div>

          <div class="atlas-promise-tabs" role="tablist" aria-label="Choose a Saphaya promise">
            ${pillars
              .slice(0, 4)
              .map(
                (p, i) =>
                  `<button type="button" class="atlas-promise-tab ${i === 0 ? 'is-active' : ''}" data-promise-tab="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}"><span>${escapeHtml(p.num)}</span><span class="atlas-promise-tab__progress" aria-hidden="true"></span></button>`
              )
              .join('')}
          </div>

          <div class="atlas-promise-grid">
            <div class="atlas-promise-col atlas-promise-col--left">
              ${leftPillars.map((p, i) => renderPillarBtn(p, i)).join('')}
            </div>
            <div class="atlas-promise-col atlas-promise-col--right">
              ${rightPillars.map((p, i) => renderPillarBtn(p, i + 2)).join('')}
            </div>
          </div>
        </div>

        <!-- Layer 6: Act 5 World Map Guest Voices & Verified Reviews -->
        <div class="atlas-reviews-overlay" id="atlasReviewsOverlay" aria-label="Verified guest reviews from around the world">
          <div class="atlas-reviews-head">
            <div class="atlas-reviews-head__text">
              <span class="eyebrow">Guest Voices</span>
              <h2 class="atlas-reviews-head__title">Trusted by travelers from <em>abroad</em></h2>
              <p class="atlas-reviews-head__sub">${escapeHtml(avgStr)} / 5 average across ${countNum} published traveler reviews</p>
            </div>
            <div class="atlas-reviews-head__nav">
              <button type="button" class="atlas-gal-bar__back" id="atlasReviewsBack">↑ Our Promise</button>
              <a href="#reviews" class="atlas-gal-bar__all">Read All Reviews ${icon('arrow-right', 12)}</a>
            </div>
          </div>

          <div class="atlas-reviews-dock">
            <div class="atlas-reviews-viewport" id="atlasReviewsViewport">
              <div class="atlas-reviews-track" id="atlasReviewsGrid">
                ${reviews.map((r, idx) => renderReviewCardHtml(r, idx, false)).join('')}
                ${reviews.length > 1 ? reviews.map((r, idx) => renderReviewCardHtml(r, idx, true)).join('') : ''}
              </div>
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
  const reviews = Array.isArray(options.reviews) ? options.reviews : [];
  const onActChange = typeof options.onActChange === 'function' ? options.onActChange : () => {};

  const heroEl = root.querySelector('#heroWrap');
  const heroSlidesEl = root.querySelector('#heroSlides');
  const heroOverlayEl = root.querySelector('.hero-cinema__overlay');
  const patternBgEl = root.querySelector('#atlasPatternBg');
  const artWavesEl = root.querySelector('#atlasArtWaves');
  const liyawalBgEl = root.querySelector('#atlasLiyawalBg');
  const coastWestEl = root.querySelector('#atlasCoastWest');
  const coastEastEl = root.querySelector('#atlasCoastEast');
  const majorIslandEls = [...root.querySelectorAll('[data-major-island]')];
  const minorIslandsEl = root.querySelector('#atlasMinorIslands');
  const worldLabelsEl = root.querySelector('#atlasWorldLabels');
  const worldFlightsEl = root.querySelector('#atlasWorldFlights');
  const worldReviewArcsEl = root.querySelector('#atlasWorldReviewArcs');
  const revArcEls = [...root.querySelectorAll('[data-rev-arc]')];
  const revOriginEls = [...root.querySelectorAll('[data-rev-origin]')];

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
  const promiseOverlay = root.querySelector('#atlasPromiseOverlay');
  const gemNetworkEl = root.querySelector('#atlasGemNetwork');
  const gemRayEls = [...root.querySelectorAll('[data-gem-ray]')];
  const gemFlowEls = [...root.querySelectorAll('[data-gem-flow]')];
  const gemNodeEls = [...root.querySelectorAll('[data-gem-node]')];
  const promiseSceneEls = [...root.querySelectorAll('[data-promise-scene]')];
  const promiseCards = [...root.querySelectorAll('.atlas-promise-card')];
  const promiseTabs = [...root.querySelectorAll('[data-promise-tab]')];
  const promiseLine = root.querySelector('#atlasPromiseLine');
  const promiseDotStart = root.querySelector('#atlasPromiseDotStart');
  const promiseDotEnd = root.querySelector('#atlasPromiseDotEnd');
  const promiseBackBtn = root.querySelector('#atlasPromiseBack');
  const promiseNextBtn = root.querySelector('#atlasPromiseNext');
  const reviewsOverlay = root.querySelector('#atlasReviewsOverlay');
  const reviewsBackBtn = root.querySelector('#atlasReviewsBack');
  const revCards = [...root.querySelectorAll('[data-rev-card]')];

  const initialRouteObj = ATLAS_ROUTES.find((r) => r.tourId === options.initialRouteId) || ATLAS_ROUTES[0];
  let activeRouteId = initialRouteObj.tourId;
  let activePlaceId = null;
  let activePromiseIdx = 0;
  let promiseLoopTimer = null;
  let promiseHoverPaused = false;
  let gallery3dMode = false;
  let currentT = 0; // 0 = Hero, 1 = World Map, 2 = Sri Lanka Routes, 3 = Gallery, 4 = Promise, 5 = World Reviews
  let targetAct = 0;
  let isAnimating = false;
  let settleUntil = 0;
  let hasDrawnForEntry = false;
  let scaleRatioR = 10;
  let mobileFraming = {
    isMobile: false,
    act2: { y: 0, s: 1 },
    act3: { y: 0, s: 1 },
    act4: { y: 0, s: 1 }
  };
  const reviewArcEntries = buildReviewArcEntries(reviews);
  const revOriginMap = new Map();
  revOriginEls.forEach((el) => {
    const id = el.dataset.revOrigin;
    if (id) revOriginMap.set(id, el);
  });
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

  const isStaticViewport = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getTrackMetrics() {
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const sectionTop = window.scrollY + rect.top;
    const p = clamp(-rect.top / maxScroll, 0, 1);
    const isSticky = rect.top <= 4 && rect.bottom >= window.innerHeight - 4;
    return { rect, maxScroll, sectionTop, p, isSticky };
  }

  function clearPromiseCallout() {
    if (promiseLine) promiseLine.setAttribute('d', '');
    if (promiseDotStart) {
      promiseDotStart.setAttribute('cx', '-20');
      promiseDotStart.setAttribute('cy', '-20');
    }
    if (promiseDotEnd) {
      promiseDotEnd.setAttribute('cx', '-20');
      promiseDotEnd.setAttribute('cy', '-20');
    }
  }

  function clearPromiseHighlights() {
    clearPromiseCallout();
    pinBtns.forEach((btn) => btn.classList.remove('is-promise-lit'));
    gemNetworkEl?.classList.remove('has-active');
    gemRayEls.forEach((el) => el.classList.remove('is-active'));
    gemFlowEls.forEach((el) => el.classList.remove('is-active'));
    gemNodeEls.forEach((el) => el.classList.remove('is-active'));
    promiseSceneEls.forEach((el, i) => el.classList.toggle('is-active', i === 0));
    gemNetworkEl?.setAttribute('data-active-promise', '01');
  }

  function stopPromiseLoop() {
    if (promiseLoopTimer !== null) {
      window.clearInterval(promiseLoopTimer);
      promiseLoopTimer = null;
    }
  }

  function startPromiseLoop() {
    stopPromiseLoop();
    if (disposed || targetAct !== 4 || isStaticViewport() || promiseHoverPaused || promiseCards.length < 2) {
      return;
    }
    promiseLoopTimer = window.setInterval(() => {
      if (disposed || targetAct !== 4 || isStaticViewport() || promiseHoverPaused) {
        stopPromiseLoop();
        return;
      }
      setActivePromise(activePromiseIdx + 1);
    }, PROMISE_LOOP_MS);
  }

  function restartPromiseLoop() {
    stopPromiseLoop();
    startPromiseLoop();
  }

  function setActivePromise(idx) {
    if (!promiseCards.length) return;
    activePromiseIdx = ((idx % promiseCards.length) + promiseCards.length) % promiseCards.length;
    const activeCard = promiseCards[activePromiseIdx];
    promiseCards.forEach((card, i) => {
      const on = i === activePromiseIdx;
      card.classList.remove('is-active');
      if (on) {
        void card.offsetWidth;
        card.classList.add('is-active');
      }
    });
    promiseTabs.forEach((tab, i) => {
      const on = i === activePromiseIdx;
      tab.classList.remove('is-active');
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) {
        void tab.offsetWidth;
        tab.classList.add('is-active');
      }
    });

    const placeList = (activeCard.dataset.promisePlaces || '').split(',').filter(Boolean);
    const activeNum = String(activePromiseIdx + 1).padStart(2, '0');
    pinBtns.forEach((btn) => {
      btn.classList.toggle('is-promise-lit', placeList.includes(btn.dataset.atlasPin));
    });
    gemNetworkEl?.classList.toggle('has-active', placeList.length > 0);
    gemNetworkEl?.setAttribute('data-active-promise', activeNum);
    gemRayEls.forEach((el) => el.classList.toggle('is-active', placeList.includes(el.dataset.gemRay)));
    gemFlowEls.forEach((el) => el.classList.toggle('is-active', placeList.includes(el.dataset.gemFlow)));
    gemNodeEls.forEach((el) => el.classList.toggle('is-active', placeList.includes(el.dataset.gemNode)));
    promiseSceneEls.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.promiseScene === activeNum);
    });

    if (
      targetAct !== 4 ||
      !promiseOverlay ||
      !activeCard ||
      window.innerWidth <= 900
    ) {
      clearPromiseCallout();
      return;
    }

    const anchorId = activeCard.dataset.promiseAnchor;
    const anchorBtn = [...pinBtns].find((b) => b.dataset.atlasPin === anchorId);
    if (!anchorBtn) {
      clearPromiseCallout();
      return;
    }

    const ovRect = promiseOverlay.getBoundingClientRect();
    const cardRect = activeCard.getBoundingClientRect();
    const pinRect = anchorBtn.getBoundingClientRect();
    if (!ovRect.width || !cardRect.width || !pinRect.width) {
      clearPromiseCallout();
      return;
    }

    const isLeft = activeCard.dataset.promiseSide === 'left';
    const x1 = (isLeft ? cardRect.right : cardRect.left) - ovRect.left;
    const y1 = cardRect.top + cardRect.height / 2 - ovRect.top;
    const x2 = pinRect.left + pinRect.width / 2 - ovRect.left;
    const y2 = pinRect.top + pinRect.height / 2 - ovRect.top;
    const midX = x1 + (x2 - x1) * 0.45;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${midX.toFixed(1)} ${y1.toFixed(1)} L ${midX.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (promiseLine) promiseLine.setAttribute('d', d);
    if (promiseDotStart) {
      promiseDotStart.setAttribute('cx', x1.toFixed(1));
      promiseDotStart.setAttribute('cy', y1.toFixed(1));
    }
    if (promiseDotEnd) {
      promiseDotEnd.setAttribute('cx', x2.toFixed(1));
      promiseDotEnd.setAttribute('cy', y2.toFixed(1));
    }
  }

  function setActiveReviewHighlight(revId) {
    const hasActive = !!revId;
    worldReviewArcsEl?.classList.toggle('has-active', hasActive);
    revArcEls.forEach((el) => el.classList.toggle('is-active', el.dataset.revArc === revId));
    revOriginEls.forEach((el) => el.classList.toggle('is-active', el.dataset.revOrigin === revId));
    revCards.forEach((card) => card.classList.toggle('is-active', card.dataset.revCard === revId));
  }

  function getActAnchorTop(act, sectionTop, maxScroll) {
    if (act === 0) return sectionTop;
    if (act === 1) return sectionTop + maxScroll * 0.2;
    if (act === 2) return sectionTop + maxScroll * 0.4;
    if (act === 3) return sectionTop + maxScroll * 0.6;
    if (act === 4) return sectionTop + maxScroll * 0.8;
    return sectionTop + maxScroll * 0.94;
  }

  function syncResponsiveLayout() {
    const stageW = regionLayer?.clientWidth || window.innerWidth;
    const stageH = regionLayer?.clientHeight || Math.max(420, window.innerHeight - 78);
    const reviewsHeadEl = reviewsOverlay?.querySelector('.atlas-reviews-head');
    const reviewsDockEl = reviewsOverlay?.querySelector('.atlas-reviews-dock');
    const topReservedPx = (reviewsHeadEl?.offsetHeight || (stageW <= 900 ? 116 : 96)) + 16;
    const botReservedPx = (reviewsDockEl?.offsetHeight || (stageW <= 900 ? 178 : 214)) + 16;

    const placedArcs = placeReviewOriginBadges(reviewArcEntries, {
      stageW,
      stageH,
      topReservedPx,
      botReservedPx
    });
    placedArcs.forEach((arc) => {
      const originEl = revOriginMap.get(arc.id);
      if (originEl) {
        originEl.setAttribute('transform', `translate(${arc.bx} ${arc.by})`);
      }
    });

    if (window.innerWidth > 900 || isStaticViewport()) {
      mobileFraming.isMobile = false;
      if (islandWrap) islandWrap.style.transform = '';
      return;
    }

    const iStageH = islandLayer?.clientHeight || Math.max(440, window.innerHeight - 78);
    const wrapH = islandWrap?.offsetHeight || Math.min(window.innerHeight * 0.48, 395);
    const solveCorridor = (topPad, botPad, fTop, fBot, maxScale) => {
      const corridorH = Math.max(140, iStageH - topPad - botPad);
      const span = Math.max(1, (fBot - fTop) * wrapH);
      const s = clamp(corridorH / span, 0.52, maxScale);
      const corridorMid = topPad + corridorH / 2;
      const fMid = (fTop + fBot) / 2;
      const y = corridorMid - iStageH / 2 - (fMid - 0.5) * wrapH * s;
      return { y, s };
    };

    const sidebarEl = uiEl?.querySelector('.atlas-sidebar');
    const top2 = (sidebarEl?.offsetHeight || 46) + 16;
    const bot2 = (dossierEl?.offsetHeight || 168) + 18;

    const galBarEl = galOverlay?.querySelector('.atlas-gal-bar');
    const galLeftEl = galOverlay?.querySelector('.atlas-gal-col--left');
    const galRightEl = galOverlay?.querySelector('.atlas-gal-col--right');
    const ribH = galLeftEl?.offsetHeight || clamp(window.innerHeight * 0.15, 102, 136);
    const top3 = 8 + (galBarEl?.offsetHeight || 30) + 6 + ribH + 14;
    const bot3 = 10 + (galRightEl?.offsetHeight || ribH) + 14;

    const promHeadEl = promiseOverlay?.querySelector('.atlas-promise-head');
    const promTabsEl = promiseOverlay?.querySelector('.atlas-promise-tabs');
    const promGridEl = promiseOverlay?.querySelector('.atlas-promise-grid');
    const top4 = 12 + (promHeadEl?.offsetHeight || 86) + 12;
    const bot4 = 14 + (promTabsEl?.offsetHeight || 38) + 8 + Math.max(promGridEl?.offsetHeight || 134, 134) + 14;

    mobileFraming = {
      isMobile: true,
      act2: solveCorridor(top2, bot2, 0.1, 1.02, 0.96),
      act3: solveCorridor(top3, bot3, 0.09, 0.97, 0.86),
      act4: solveCorridor(top4, bot4, 0.09, 0.97, 0.88)
    };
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
    const pr = clamp(T - 3, 0, 1); // Act 3 → Act 4 (Gallery → 4 Promise Pillars on Sri Lanka)
    const rv = clamp(T - 4, 0, 1); // Act 4 → Act 5 (Sri Lanka → World Map Guest Voices)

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
        heroEl.style.setProperty('--hero-scroll-p', '0');
        heroOverlayEl.style.opacity = '1';
        heroOverlayEl.style.transform = 'translate3d(0, 0, 0)';
        heroSlidesEl.style.transform = 'scale(1)';
      } else if (u < 0.42) {
        const ov = smoothstep(0, 0.18, u);
        heroEl.style.setProperty('--hero-scroll-p', clamp(u / 0.36, 0, 1).toFixed(4));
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
      if (islandWrap) {
        islandWrap.style.transform = '';
      }
      if (island3d) {
        island3d.setActive(false);
      }
      if (provincesEl) provincesEl.style.opacity = '0';
      if (patternBgEl) patternBgEl.style.opacity = '0';
      if (artWavesEl) artWavesEl.style.opacity = '0';
      if (liyawalBgEl) liyawalBgEl.style.opacity = '0';
      if (watermarkEl) watermarkEl.style.opacity = '0';
      if (gemNetworkEl) gemNetworkEl.style.opacity = '0';
      if (worldReviewArcsEl) worldReviewArcsEl.style.opacity = '0';
      if (uiEl) {
        uiEl.style.opacity = '0';
        uiEl.style.transform = 'translate3d(-16px, 0, 0)';
      }
      if (pinsEl) pinsEl.style.opacity = '0';
      if (galOverlay) galOverlay.style.opacity = '0';
      if (promiseOverlay) promiseOverlay.style.opacity = '0';
      if (reviewsOverlay) reviewsOverlay.style.opacity = '0';
      stage.classList.remove('is-interactive', 'is-gallery-act', 'is-3d-gallery', 'is-promise-act', 'is-reviews-act');
    } else {
      const zoomE = easeInOutQuart(v) * (1 - easeInOutQuart(rv));
      const z = Math.pow(scaleRatioR, zoomE);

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

      // World coastlines glide continuously outward (Act 1→2) and smoothly back in (Act 4→5)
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

      const worldLabelsOpacity = Math.max(1 - smoothstep(0, 0.28, v), 0.78 * smoothstep(0.52, 0.94, rv));
      if (worldLabelsEl) worldLabelsEl.style.opacity = String(+worldLabelsOpacity.toFixed(4));

      const worldFlightsOpacity = Math.max(1 - smoothstep(0, 0.28, v), 0.26 * smoothstep(0.55, 0.95, rv));
      if (worldFlightsEl) {
        worldFlightsEl.style.opacity = String(+worldFlightsOpacity.toFixed(4));
        worldFlightsEl.style.visibility = worldFlightsOpacity > 0.01 ? 'visible' : 'hidden';
      }
      if (worldReviewArcsEl) {
        worldReviewArcsEl.style.opacity = String(+smoothstep(0.54, 0.96, rv).toFixed(4));
      }
      if (regionLayer) {
        const regionOpacity = Math.max(1 - smoothstep(0.28, 0.86, v), smoothstep(0.14, 0.72, rv));
        regionLayer.style.transform = `translate3d(0, 0, 0) scale(${z.toFixed(4)})`;
        regionLayer.style.opacity = String(+regionOpacity.toFixed(4));
      }

      // Seamless sub-pixel handoff: miniature ADM0 ↔ detailed ADM0 (0.0px drift both ways)
      const slWorldOpacity = Math.max(1 - smoothstep(0.14, 0.36, v), smoothstep(0.64, 0.86, rv));
      if (worldSlEl) {
        worldSlEl.style.strokeDasharray = `${(1 - sSl).toFixed(4)} 2`;
        worldSlEl.style.strokeDashoffset = `${(-sSl).toFixed(4)}`;
        worldSlEl.style.opacity = String(+slWorldOpacity.toFixed(4));
      }
      if (worldSlFillEl) {
        worldSlFillEl.style.opacity = String(+slWorldOpacity.toFixed(4));
      }
      if (islandLayer) {
        const islandOpacity = smoothstep(0.12, 0.34, v) * (1 - smoothstep(0.66, 0.88, rv));
        islandLayer.style.transform = `translate3d(0, 0, 0) scale(${(z / scaleRatioR).toFixed(4)})`;
        islandLayer.style.opacity = String(+islandOpacity.toFixed(4));
      }
      if (islandWrap) {
        if (mobileFraming.isMobile) {
          const gE = easeInOutCubic(g);
          const prE = easeInOutCubic(pr);
          const y23 = mobileFraming.act2.y + (mobileFraming.act3.y - mobileFraming.act2.y) * gE;
          const s23 = mobileFraming.act2.s + (mobileFraming.act3.s - mobileFraming.act2.s) * gE;
          const targetY = y23 + (mobileFraming.act4.y - y23) * prE;
          const targetS = s23 + (mobileFraming.act4.s - s23) * prE;
          const w = smoothstep(0.42, 0.96, v) * (1 - smoothstep(0.04, 0.58, rv));
          const frameY = targetY * w;
          const frameS = 1 + (targetS - 1) * w;
          islandWrap.style.transform = `translate3d(0, ${frameY.toFixed(2)}px, 0) scale(${frameS.toFixed(4)})`;
        } else {
          islandWrap.style.transform = '';
        }
      }

      // Act-level visibility envelopes
      const uiT = smoothstep(0.74, 1, v);
      const uiOut = 1 - smoothstep(0, 0.55, g);
      const galIn = smoothstep(0.35, 1, g);
      const galOut = 1 - smoothstep(0, 0.52, pr);
      const promIn = smoothstep(0.35, 1, pr);
      const promOut = 1 - smoothstep(0, 0.48, rv);
      const revIn = smoothstep(0.42, 1, rv);

      // Real 9 provinces & watermark remain visible across Acts 2–4, fade out for Act 5 world zoom
      if (provincesEl) {
        provincesEl.style.opacity = String(+(smoothstep(0.56, 0.9, v) * (1 - smoothstep(0.1, 0.45, rv))).toFixed(4));
      }
      // Ocean waves stay exclusively in Act 2
      if (artWavesEl) {
        artWavesEl.style.opacity = String(+(smoothstep(0.56, 0.92, v) * uiOut).toFixed(4));
      }
      // Vibrant animated Kandyan Liyawal scrollwork stays exclusively in Act 4
      if (liyawalBgEl) {
        liyawalBgEl.style.opacity = String(+(promIn * promOut).toFixed(4));
      }
      // Traditional elephant + mandala backdrop stays exclusively in Act 3 (2D White Gallery)
      if (patternBgEl) {
        patternBgEl.style.opacity = String(+(galIn * galOut).toFixed(4));
      }
      if (watermarkEl) {
        watermarkEl.style.opacity = String(+(smoothstep(0.68, 0.96, v) * (1 - smoothstep(0.08, 0.4, rv))).toFixed(4));
      }

      // Act 2: Sidebar & dossier
      if (uiEl) {
        uiEl.style.opacity = String(+(uiT * uiOut).toFixed(4));
        const shiftX = -16 * (1 - uiT) - 18 * (1 - uiOut);
        uiEl.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0)`;
        uiEl.style.pointerEvents = g >= 0.25 ? 'none' : '';
      }
      if (pinsEl) {
        pinsEl.style.opacity = String(+(smoothstep(0.76, 1, v) * (1 - smoothstep(0.05, 0.35, rv))).toFixed(4));
      }

      // Act 3: Counter-scrolling Left-UP & Right-DOWN gallery around Sri Lanka map
      if (galOverlay) {
        galOverlay.style.opacity = String(+(galIn * galOut).toFixed(4));
      }

      // Act 4: Saphaya 4 Promise Pillars flanking Sri Lanka map & Sapphire Gem Hub
      if (gemNetworkEl) {
        gemNetworkEl.style.opacity = String(+(promIn * promOut).toFixed(4));
      }
      if (promiseOverlay) {
        promiseOverlay.style.opacity = String(+(promIn * promOut).toFixed(4));
      }

      // Act 5: World Map Guest Voices & verified reviews
      if (reviewsOverlay) {
        reviewsOverlay.style.opacity = String(+revIn.toFixed(4));
      }

      stage.classList.toggle('is-interactive', v >= 0.85 && rv < 0.35);
      stage.classList.toggle('is-gallery-act', g >= 0.5 && pr < 0.5);
      stage.classList.toggle('is-promise-act', pr >= 0.5 && rv < 0.5);
      stage.classList.toggle('is-reviews-act', rv >= 0.5);
    }
  }

  function stepAnimation(now) {
    animRafId = null;
    if (disposed) return;

    const dt = lastNow ? Math.min(0.032, Math.max(0.001, (now - lastNow) / 1000)) : 1 / 60;
    lastNow = now;
    let duration = 1.05;
    if (currentT < 1 || targetAct === 0) {
      duration = 1.75;
    } else if (currentT >= 2 && targetAct >= 2 && currentT <= 4 && targetAct <= 4) {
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
      } else if (targetAct === 4) {
        setActivePromise(activePromiseIdx);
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

    if (targetAct !== 4) {
      stopPromiseLoop();
      promiseHoverPaused = false;
      promiseOverlay?.classList.remove('is-promise-paused');
    }

    if (targetAct < 2) {
      hasDrawnForEntry = false;
      gallery3dMode = false;
      clearPromiseHighlights();
      setActiveReviewHighlight(null);
      stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-route-drawn', 'is-promise-act', 'is-reviews-act');
      closePlace();
    } else if (targetAct === 3) {
      // Carry active 2D white or 3D blueprint mode straight into the gallery!
      clearHudCallout();
      clearPromiseHighlights();
      setActiveReviewHighlight(null);
      if (activePlaceId && is3dReady) {
        setGallery3dMode(true);
      } else {
        setGallery3dMode(false);
      }
    } else if (targetAct === 2 && prevAct === 3) {
      clearPromiseHighlights();
      setActiveReviewHighlight(null);
      stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-promise-act', 'is-reviews-act');
      if (activePlaceId && island3d) {
        island3d.focusPlace(activePlaceId);
        island3d.setActive(true);
        requestAnimationFrame(() => island3d?.resize());
      } else {
        island3d?.setActive(false);
      }
    } else if (targetAct === 4) {
      // Act 4: Saphaya 4 Promise Pillars flanking the clean 2D Sri Lanka map
      clearHudCallout();
      setActiveReviewHighlight(null);
      stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-reviews-act');
      island3d?.setActive(false);
      if (activePlaceId) closePlace();
      if (!hasDrawnForEntry) {
        hasDrawnForEntry = true;
        drawRoute(activeRouteId);
      }
      requestAnimationFrame(() => {
        setActivePromise(activePromiseIdx);
        startPromiseLoop();
      });
    } else if (targetAct === 5) {
      // Act 5: Zoom smoothly back out to World Map for verified guest voices
      clearHudCallout();
      clearPromiseHighlights();
      stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-promise-act');
      island3d?.setActive(false);
      if (activePlaceId) closePlace();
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
    dossierEl?.querySelectorAll('[data-dossier-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        drawRoute(btn.dataset.dossierRoute);
      });
    });

    dossierEl?.querySelector('[data-atlas-details-route]')?.addEventListener('click', () => {
      saveAtlasReturnState(activeRouteId, null);
    });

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
    if (detailLink) {
      detailLink.href = `#tour/${place.tourSlug}?from=atlas&route=${encodeURIComponent(activeRouteId)}&place=${encodeURIComponent(place.id)}`;
    }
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
      requestAnimationFrame(() => island3d?.resize());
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
  detailLink?.addEventListener('click', () => {
    saveAtlasReturnState(activeRouteId, activePlaceId);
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

  // Act 4 Promise Pillars navigation & interactive leader-line wiring
  promiseBackBtn?.addEventListener('click', () => {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(3, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(3);
  });
  promiseNextBtn?.addEventListener('click', () => {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(5, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(5);
  });
  promiseCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      promiseHoverPaused = true;
      promiseOverlay?.classList.add('is-promise-paused');
      stopPromiseLoop();
      setActivePromise(idx);
    });
    card.addEventListener('mouseleave', () => {
      promiseHoverPaused = false;
      promiseOverlay?.classList.remove('is-promise-paused');
      restartPromiseLoop();
    });
    card.addEventListener('focus', () => setActivePromise(idx));
    card.addEventListener('click', () => {
      setActivePromise(idx);
      restartPromiseLoop();
    });
  });
  promiseTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      setActivePromise(idx);
      restartPromiseLoop();
    });
  });

  // Act 5 World Map Guest Voices navigation & bidirectional arc highlights
  reviewsBackBtn?.addEventListener('click', () => {
    const { maxScroll, sectionTop } = getTrackMetrics();
    window.scrollTo({ top: getActAnchorTop(4, sectionTop, maxScroll), behavior: 'instant' });
    animateTo(4);
  });
  revCards.forEach((card) => {
    const id = card.dataset.revCard;
    card.addEventListener('mouseenter', () => setActiveReviewHighlight(id));
    card.addEventListener('mouseleave', () => setActiveReviewHighlight(null));
    card.addEventListener('focus', () => setActiveReviewHighlight(id));
    card.addEventListener('blur', () => setActiveReviewHighlight(null));
  });
  revOriginEls.forEach((origin) => {
    const id = origin.dataset.revOrigin;
    origin.addEventListener('mouseenter', () => setActiveReviewHighlight(id));
    origin.addEventListener('mouseleave', () => setActiveReviewHighlight(null));
    origin.addEventListener('click', () => {
      setActiveReviewHighlight(id);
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

  // Static / mobile / reduced-motion mode helper (runs on mount & dynamically on resize)
  function applyStaticMobileState() {
    if (animRafId !== null) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    isAnimating = false;
    hasDrawnForEntry = true;
    stopPromiseLoop();
    clearPromiseHighlights();
    setActiveReviewHighlight(null);
    clearHudCallout();
    gallery3dMode = false;
    openingStage.classList.add('is-static-mode');
    stage.classList.remove('is-gallery-act', 'is-3d-gallery', 'is-promise-act', 'is-reviews-act');
    stage.classList.add('is-static-mode', 'is-interactive', 'is-route-drawn');

    if (lastHeaderSolid !== null) {
      lastHeaderSolid = null;
      window.dispatchEvent(new CustomEvent('saphaya:header', { detail: { solid: null } }));
    }

    // Clear any leftover desktop inline styles so mobile CSS cascade renders cleanly
    [
      heroEl,
      heroOverlayEl,
      heroSlidesEl,
      uiEl,
      islandLayer,
      islandWrap,
      provincesEl,
      watermarkEl,
      pinsEl,
      galOverlay,
      promiseOverlay,
      reviewsOverlay,
      gemNetworkEl,
      patternBgEl,
      artWavesEl,
      liyawalBgEl,
      regionLayer,
      worldReviewArcsEl
    ].forEach((el) => {
      if (!el) return;
      el.style.clipPath = '';
      el.style.opacity = '';
      el.style.transform = '';
      el.style.pointerEvents = '';
    });

    if (heroEl) {
      heroEl.style.clipPath = 'none';
      heroEl.style.opacity = '1';
      heroEl.style.pointerEvents = 'auto';
    }
    if (heroOverlayEl) {
      heroOverlayEl.style.opacity = '1';
      heroOverlayEl.style.transform = 'none';
    }
    if (heroSlidesEl) {
      heroSlidesEl.style.transform = 'none';
    }
    if (!activePlaceId) {
      island3d?.setActive(false);
    }
  }

  // Initialize desktop 6-act state OR static mobile layout OR restored Act anchor
  const requestedAct = Number.isFinite(Number(options.initialAct))
    ? clamp(Math.round(Number(options.initialAct)), 0, 5)
    : 0;
  const requestedPlaceId =
    options.initialPlaceId && PLACE_MAP.has(options.initialPlaceId) ? options.initialPlaceId : null;

  if (isStaticViewport()) {
    currentT = 2;
    targetAct = 2;
    applyStaticMobileState();
    drawRoute(activeRouteId);
    if (requestedPlaceId) openPlace(requestedPlaceId);
  } else if (requestedAct > 0) {
    syncResponsiveLayout();
    scaleRatioR = computeScaleRatio();
    currentT = requestedAct;
    targetAct = requestedAct;
    renderStage(requestedAct);
    onActChange(requestedAct);
    if (requestedAct === 2) {
      hasDrawnForEntry = true;
      drawRoute(activeRouteId);
    } else if (requestedAct === 4) {
      requestAnimationFrame(() => {
        setActivePromise(activePromiseIdx);
        startPromiseLoop();
      });
    }
    const snapToRestoredAct = () => {
      if (disposed) return;
      const { maxScroll, sectionTop } = getTrackMetrics();
      window.scrollTo({ top: getActAnchorTop(requestedAct, sectionTop, maxScroll), behavior: 'instant' });
    };
    snapToRestoredAct();
    requestAnimationFrame(snapToRestoredAct);
    settleUntil = performance.now() + 500;
    if (requestedPlaceId) openPlace(requestedPlaceId);
  } else {
    syncResponsiveLayout();
    scaleRatioR = computeScaleRatio();
    renderStage(0);
  }

  // 6-Act wheel & trackpad-inertia guard (Hero ↔ World Map ↔ Journeys ↔ Gallery ↔ Promise ↔ World Reviews)
  function onWheel(e) {
    if (disposed || isStaticViewport()) return;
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
      // Act 2 → Act 3 (Journeys swap smoothly into counter-scrolling Left/Right Gallery)
      if (targetAct === 2 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(3, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(3);
        return;
      }
      // Act 3 → Act 4 (Gallery transitions into the 4 Promise Pillars flanking Sri Lanka)
      if (targetAct === 3 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(4, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(4);
        return;
      }
      // Act 4 → Act 5 (Sri Lanka zooms back out to World Map with Guest Voices)
      if (targetAct === 4 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(5, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(5);
        return;
      }
      // Act 5: release naturally downward into Tailor-Made CTA Band
    } else if (e.deltaY < 0) {
      // Act 5 → Act 4 (World Reviews zoom back into Sri Lanka Promise Pillars)
      if (targetAct === 5 && isSticky && p <= 0.96) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(4, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(4);
        return;
      }
      // Act 4 → Act 3 (Promise Pillars return to Gallery)
      if (targetAct === 4 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(3, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(3);
        return;
      }
      // Act 3 → Act 2 (Gallery returns to Journeys / City Blueprint plate)
      if (targetAct === 3 && isSticky) {
        e.preventDefault();
        window.scrollTo({ top: getActAnchorTop(2, sectionTop, maxScroll), behavior: 'instant' });
        animateTo(2);
        return;
      }
      // Act 2 → Act 1 (Sri Lanka zooms back out to World Map)
      if (targetAct === 2 && isSticky && p <= 0.56) {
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
    if (disposed || isStaticViewport()) return;

    const { rect, maxScroll, sectionTop, p } = getTrackMetrics();

    // Prevent leaving the sticky opening stage while animating between acts
    if (isAnimating && targetAct < 5 && rect.bottom < window.innerHeight) {
      window.scrollTo({ top: getActAnchorTop(targetAct, sectionTop, maxScroll), behavior: 'instant' });
      return;
    }

    if (!isAnimating && performance.now() >= settleUntil) {
      const bandAct = p >= 0.87 ? 5 : p >= 0.69 ? 4 : p >= 0.5 ? 3 : p >= 0.31 ? 2 : p >= 0.1 ? 1 : 0;
      if (bandAct !== targetAct && rect.top <= 4 && rect.bottom > 0) {
        if (bandAct < 5 && rect.bottom < window.innerHeight) {
          window.scrollTo({ top: getActAnchorTop(bandAct, sectionTop, maxScroll), behavior: 'instant' });
        }
        animateTo(bandAct);
      }
    }
  }

  function onScroll() {
    if (scrollRafId === null && !disposed) {
      scrollRafId = requestAnimationFrame(checkScrollState);
    }
  }

  // Native mobile vertical touch-swipe act navigation (keeps 3D orbit & horizontal sliders untouched)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchTracking = false;

  function shouldIgnoreTouchTarget(target) {
    if (!target || !target.closest) return false;
    return !!target.closest(
      '.atlas-3d-canvas-wrap, .atlas-pkg-list, .atlas-gal-col, .atlas-reviews-viewport, .hero-pills, .atlas-detail-card.bp-card, .atlas-3d-dock'
    );
  }

  function onTouchStart(e) {
    if (disposed || isStaticViewport() || e.touches.length !== 1) {
      touchTracking = false;
      return;
    }
    const modal = document.getElementById('modalRoot');
    if (modal && !modal.classList.contains('is-hidden')) {
      touchTracking = false;
      return;
    }
    if (shouldIgnoreTouchTarget(e.target)) {
      touchTracking = false;
      return;
    }
    const { rect, isSticky } = getTrackMetrics();
    const inStage = isSticky || (targetAct === 0 && rect.top <= 4 && rect.bottom > 0);
    if (!inStage) {
      touchTracking = false;
      return;
    }
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchTracking = true;
  }

  function onTouchMove(e) {
    if (!touchTracking || disposed || isStaticViewport() || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dy) <= 10 || Math.abs(dy) <= Math.abs(dx) * 1.25) return;

    const wantsNext = dy < 0 && targetAct < 5;
    const wantsPrev = dy > 0 && targetAct > 0;
    if (wantsNext || wantsPrev) {
      e.preventDefault();
    }
  }

  function onTouchEnd(e) {
    if (!touchTracking || disposed || isStaticViewport()) {
      touchTracking = false;
      return;
    }
    touchTracking = false;
    const touch = e.changedTouches && e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dy) < 34 || Math.abs(dy) <= Math.abs(dx) * 1.15) return;
    if (isAnimating || performance.now() < settleUntil) return;

    const { rect, maxScroll, sectionTop, isSticky } = getTrackMetrics();
    const inStage = isSticky || (targetAct === 0 && rect.top <= 4 && rect.bottom > 0);
    if (!inStage) return;

    if (dy < 0 && targetAct < 5) {
      const next = targetAct + 1;
      window.scrollTo({ top: getActAnchorTop(next, sectionTop, maxScroll), behavior: 'instant' });
      animateTo(next);
    } else if (dy > 0 && targetAct > 0) {
      const prev = targetAct - 1;
      window.scrollTo({ top: getActAnchorTop(prev, sectionTop, maxScroll), behavior: 'instant' });
      animateTo(prev);
    }
  }

  function onResize() {
    if (disposed) return;
    if (isStaticViewport()) {
      applyStaticMobileState();
      return;
    }
    if (stage.classList.contains('is-static-mode')) {
      openingStage.classList.remove('is-static-mode');
      stage.classList.remove('is-static-mode');
    }
    syncResponsiveLayout();
    scaleRatioR = computeScaleRatio();
    renderStage(currentT);
    if (targetAct === 4) {
      setActivePromise(activePromiseIdx);
    }
    if ((targetAct === 3 && gallery3dMode) || (targetAct === 2 && activePlaceId)) {
      island3d?.resize();
    }
    onScroll();
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  if (!isStaticViewport()) {
    checkScrollState();
  }

  return () => {
    disposed = true;
    stopPromiseLoop();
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
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('keydown', onKeyDown);
  };
}
