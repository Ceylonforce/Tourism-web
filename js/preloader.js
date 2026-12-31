// Saphaya Tour Agency — Futuristic Sri Lanka Telemetry & Logo Preloader
// 4-phase choreography: Sri Lanka Wireframe -> Gold Route Pulse -> Exact Logo Lockup -> Curtain Wipe

import { SL_LAND_PATH, SL_CITY_COORDS } from './atlas-geo.js';

const ROUTE_NODES = [
  { id: 'colombo', label: 'COLOMBO', labelDx: -12, labelDy: 3, anchor: 'end', at: 0.02 },
  { id: 'anuradhapura', label: 'ANURADHAPURA', labelDx: -12, labelDy: -6, anchor: 'end', at: 0.16 },
  { id: 'trincomalee', label: 'TRINCOMALEE', labelDx: 12, labelDy: -4, anchor: 'start', at: 0.29 },
  { id: 'sigiriya', label: 'SIGIRIYA', labelDx: 12, labelDy: 4, anchor: 'start', at: 0.42 },
  { id: 'kandy', label: 'KANDY', labelDx: -12, labelDy: 4, anchor: 'end', at: 0.54 },
  { id: 'ella', label: 'ELLA', labelDx: 12, labelDy: 2, anchor: 'start', at: 0.66 },
  { id: 'yala', label: 'YALA', labelDx: 12, labelDy: 6, anchor: 'start', at: 0.78 },
  { id: 'mirissa', label: 'MIRISSA', labelDx: 10, labelDy: 16, anchor: 'start', at: 0.90 },
  { id: 'galle', label: 'GALLE', labelDx: -12, labelDy: 12, anchor: 'end', at: 0.97 }
];

function buildRoutePath() {
  const pts = ROUTE_NODES.map((n) => SL_CITY_COORDS[n.id]).filter(Boolean);
  if (pts.length < 2) return '';
  const tension = 0.22;
  const segs = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    segs.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`
    );
  }
  return segs.join(' ');
}

function buildMapSvg() {
  const routeD = buildRoutePath();
  const nodesMarkup = ROUTE_NODES.map((n) => {
    const pt = SL_CITY_COORDS[n.id];
    if (!pt) return '';
    return `
      <g class="pl-node" data-node="${n.id}" transform="translate(${pt.x} ${pt.y})">
        <circle class="pl-node__halo" r="14" />
        <circle class="pl-node__ring" r="6.5" />
        <circle class="pl-node__dot" r="2.6" />
        <text class="pl-node__label" x="${n.labelDx}" y="${n.labelDy}" text-anchor="${n.anchor}">${n.label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="pl-map__svg" viewBox="55 60 410 645" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="plRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E7C97B" />
          <stop offset="55%" stop-color="#C8A24A" />
          <stop offset="100%" stop-color="#F5E1A8" />
        </linearGradient>
        <radialGradient id="plIslandFill" cx="50%" cy="48%" r="54%">
          <stop offset="0%" stop-color="#142946" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#070B14" stop-opacity="0.06" />
        </radialGradient>
        <filter id="plGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <!-- Minimal latitude / longitude telemetry hairlines & ticks -->
      <g class="pl-grid">
        <line x1="72" y1="210" x2="448" y2="210" />
        <line x1="72" y1="380" x2="448" y2="380" />
        <line x1="72" y1="550" x2="448" y2="550" />
        <line x1="175" y1="80" x2="175" y2="685" />
        <line x1="345" y1="80" x2="345" y2="685" />
        <path class="pl-grid__tick" d="M 72 204 v 12 M 448 204 v 12 M 72 374 v 12 M 448 374 v 12 M 72 544 v 12 M 448 544 v 12" />
        <text class="pl-grid__coord" x="76" y="202">09°N</text>
        <text class="pl-grid__coord" x="76" y="372">08°N</text>
        <text class="pl-grid__coord" x="76" y="542">07°N</text>
        <text class="pl-grid__coord" x="351" y="96">81°E</text>
      </g>

      <!-- Sri Lanka minimalist vector outline + inner topographic echo -->
      <path class="pl-island__fill" d="${SL_LAND_PATH}" fill="url(#plIslandFill)" />
      <path class="pl-island__topo" d="${SL_LAND_PATH}" transform="translate(260 380) scale(0.86) translate(-260 -380)" />
      <path class="pl-island__outline" id="plIslandOutline" d="${SL_LAND_PATH}" pathLength="1" />

      <!-- Gold Bezier Route Arc -->
      <path class="pl-route__ghost" d="${routeD}" />
      <path class="pl-route__active" id="plRoutePath" d="${routeD}" stroke="url(#plRouteGrad)" filter="url(#plGlow)" />

      <!-- City nodes -->
      ${nodesMarkup}

      <!-- Traveling gold sparkle/vector pulse -->
      <g class="pl-pulse" id="plRoutePulse" opacity="0">
        <circle class="pl-pulse__aura" r="14" />
        <path class="pl-pulse__spark" d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z" />
      </g>
    </svg>
  `;
}

export function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) {
    document.body.classList.remove('is-loading');
    return;
  }

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const mapMount = loader.querySelector('#plMapMount');
  const statusEl = loader.querySelector('#plStatus');
  const pctEl = loader.querySelector('#plPercent');
  const barEl = loader.querySelector('#plBar');
  const skipBtn = loader.querySelector('#plSkipBtn');

  let dismissed = false;
  let rafId = null;
  const timers = [];

  const addTimer = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const cleanup = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    while (timers.length) {
      window.clearTimeout(timers.pop());
    }
    window.removeEventListener('keydown', onKeyDown);
    skipBtn?.removeEventListener('click', onSkip);
  };

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    cleanup();
    loader.dataset.dismissed = 'true';
    loader.classList.add('is-leaving');
    document.body.classList.remove('is-loading');
    window.setTimeout(() => {
      loader.remove();
    }, prefersReduced ? 360 : 820);
  };

  const onSkip = () => dismiss();
  const onKeyDown = (e) => {
    if (e.key === 'Escape') dismiss();
  };

  window.addEventListener('keydown', onKeyDown);
  skipBtn?.addEventListener('click', onSkip);

  const waitForLoad = new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve();
    } else {
      window.addEventListener('load', resolve, { once: true });
    }
  });
  const waitForFonts =
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const assetsReady = Promise.all([waitForLoad, waitForFonts]).catch(() => {});

  // Hard failsafe so the user is never trapped
  addTimer(dismiss, 5200);

  // Reduced-motion path: immediately present the complete logo and exit cleanly
  if (prefersReduced) {
    loader.classList.add('is-logo-settled');
    if (statusEl) statusEl.textContent = 'SRI LANKA · READY';
    if (pctEl) pctEl.textContent = '100%';
    if (barEl) barEl.style.transform = 'scaleX(1)';
    Promise.all([assetsReady, new Promise((r) => addTimer(r, 700))]).then(dismiss);
    return;
  }

  // Mount futuristic Sri Lanka wireframe SVG
  if (mapMount) {
    mapMount.innerHTML = buildMapSvg();
  }

  const routePath = loader.querySelector('#plRoutePath');
  const routePulse = loader.querySelector('#plRoutePulse');
  const nodeEls = new Map();
  ROUTE_NODES.forEach((n) => {
    const el = loader.querySelector(`.pl-node[data-node="${n.id}"]`);
    if (el) nodeEls.set(n.id, el);
  });

  const routeLen = routePath ? routePath.getTotalLength() : 0;
  if (routePath && routeLen > 0) {
    routePath.style.strokeDasharray = `${routeLen}`;
    routePath.style.strokeDashoffset = `${routeLen}`;
  }

  // Start Phase 1 immediately on next paint
  requestAnimationFrame(() => {
    loader.classList.add('is-phase-map');
  });

  const PHASE1_END = 950;   // 0.00s -> 0.95s: Sri Lanka wireframe draws in
  const PHASE2_END = 2350;  // 0.95s -> 2.35s: Gold Bezier route arc & pulse across 9 cities
  const PHASE3_HOLD = 3550; // 2.35s -> 3.55s: Complete SAPHAYA logo settles + shimmer + hold

  let logoTriggered = false;
  let readyToExit = false;
  let sequenceDone = false;

  assetsReady.then(() => {
    readyToExit = true;
    if (sequenceDone) dismiss();
  });

  const startAt = performance.now();

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const tick = (now) => {
    if (dismissed) return;
    const elapsed = now - startAt;

    if (elapsed < PHASE1_END) {
      const p = Math.min(1, elapsed / PHASE1_END);
      const pct = Math.round(easeOutCubic(p) * 38);
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.transform = `scaleX(${Math.max(0.04, pct / 100)})`;
      if (statusEl) statusEl.textContent = 'SRI LANKA · TELEMETRY';
    } else if (elapsed < PHASE2_END) {
      const p = Math.min(1, (elapsed - PHASE1_END) / (PHASE2_END - PHASE1_END));
      const eased = easeInOutCubic(p);
      const pct = Math.round(38 + eased * 62);
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.transform = `scaleX(${pct / 100})`;
      if (statusEl) statusEl.textContent = 'SRI LANKA · ROUTING';

      if (routePath && routeLen > 0) {
        routePath.style.strokeDashoffset = `${routeLen * (1 - eased)}`;
        if (routePulse) {
          const pt = routePath.getPointAtLength(routeLen * eased);
          routePulse.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
          routePulse.setAttribute('opacity', p < 0.96 ? '1' : `${Math.max(0, (1 - p) * 25)}`);
        }
      }

      ROUTE_NODES.forEach((n) => {
        if (eased >= n.at) {
          nodeEls.get(n.id)?.classList.add('is-lit');
        }
      });
    } else {
      // Phase 3: Morph map back into atmospheric glow & settle complete SAPHAYA logo
      if (!logoTriggered) {
        logoTriggered = true;
        if (pctEl) pctEl.textContent = '100%';
        if (barEl) barEl.style.transform = 'scaleX(1)';
        if (statusEl) statusEl.textContent = 'SAPHAYA · SRI LANKA';
        if (routePath && routeLen > 0) routePath.style.strokeDashoffset = '0';
        if (routePulse) routePulse.setAttribute('opacity', '0');
        ROUTE_NODES.forEach((n) => nodeEls.get(n.id)?.classList.add('is-lit'));
        loader.classList.add('is-phase-logo');
      }

      if (elapsed >= PHASE3_HOLD) {
        sequenceDone = true;
        if (readyToExit) {
          dismiss();
          return;
        }
      }
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);
}
