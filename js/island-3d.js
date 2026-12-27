// Saphaya Sri Lanka — Geometric White-Outlined 3D Blueprint Map & City Landmarks (Three.js WebGL)
// Opens when a destination is tapped: translucent blueprint glass cores + crisp white CAD edges.

const SCALE = 1 / 85;
const CX = 260;
const CY = 380;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function toXZ(sx, sy) {
  return [(sx - CX) * SCALE, (sy - CY) * SCALE];
}

/* Parse SVG path subpaths containing M / L / Z commands with space or comma separators */
export function parseSvgSubpaths(d) {
  if (!d) return [];
  const subpaths = [];
  const chunks = d.split(/[Mm]/).filter((s) => s.trim().length > 0);
  const numRe = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;

  for (const chunk of chunks) {
    const nums = [];
    let match;
    while ((match = numRe.exec(chunk)) !== null) {
      nums.push(parseFloat(match[0]));
    }
    if (nums.length < 4) continue;

    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = nums[i];
      const y = nums[i + 1];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      if (pts.length === 0) {
        pts.push([x, y]);
      } else {
        const prev = pts[pts.length - 1];
        if (Math.hypot(x - prev[0], y - prev[1]) >= 0.15) {
          pts.push([x, y]);
        }
      }
    }
    if (pts.length > 2) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 0.15) {
        pts.pop();
      }
    }
    if (pts.length >= 2) {
      subpaths.push(pts);
    }
  }
  return subpaths;
}

export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function distToPolygonEdge(x, y, poly) {
  let minSq = Infinity;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 1e-9) {
      t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / lenSq, 0, 1);
    }
    const px = a[0] + t * dx;
    const py = a[1] + t * dy;
    const ex = x - px;
    const ey = y - py;
    const dSq = ex * ex + ey * ey;
    if (dSq < minSq) minSq = dSq;
  }
  return Math.sqrt(minSq);
}

/* Geographically positioned Sri Lanka highland massifs in 520 × 760 island space */
const MASSIFS = [
  { x: 263, y: 518, amp: 0.86, rx: 46, ry: 52 }, // Pidurutalagala / Nuwara Eliya
  { x: 234, y: 534, amp: 0.68, rx: 30, ry: 32 }, // Adam's Peak / Peak Wilderness
  { x: 278, y: 546, amp: 0.64, rx: 34, ry: 26 }, // Horton Plains / Haputale
  { x: 305, y: 530, amp: 0.58, rx: 30, ry: 28 }, // Ella / Namunukula
  { x: 274, y: 452, amp: 0.54, rx: 26, ry: 38 }, // Knuckles Range
  { x: 242, y: 472, amp: 0.32, rx: 42, ry: 44 }, // Kandy / Matale Hills
  { x: 215, y: 604, amp: 0.26, rx: 32, ry: 22 }, // Sinharaja Ridge
  { x: 256, y: 368, amp: 0.15, rx: 14, ry: 14 }  // Sigiriya / Ritigala Inselberg
];

export function computeRawElevation(sx, sy) {
  let sum = 0;
  for (let i = 0; i < MASSIFS.length; i++) {
    const m = MASSIFS[i];
    const nx = (sx - m.x) / m.rx;
    const ny = (sy - m.y) / m.ry;
    const d2 = nx * nx + ny * ny;
    if (d2 < 9) {
      sum += m.amp * Math.exp(-d2 * 0.92);
    }
  }
  const base = Math.min(0.95, sum);
  if (base <= 0.002) return 0;

  const ridge =
    (Math.sin(sx * 0.095 + sy * 0.04) * Math.cos(sy * 0.11 - sx * 0.03) * 0.55 +
      Math.sin(sx * 0.18 - sy * 0.14) * 0.45) *
    0.035;
  return Math.max(0, Math.min(0.98, base + ridge * smoothstep(0.08, 0.45, base)));
}

export async function createIsland3D(containerEl, options = {}) {
  if (!containerEl) return null;

  let THREE;
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch {
    return null;
  }

  const {
    places = [],
    landPath = '',
    provincesPath = '',
    pinEls = new Map(),
    onSelectPlace = () => {},
    onHoverPlace = () => {},
    onFirstInteract = () => {},
    onSelectedScreenPos = () => {}
  } = options;

  const landSubpaths = parseSvgSubpaths(landPath);
  if (!landSubpaths.length) return null;
  const coastPoly = landSubpaths.reduce((a, b) => (b.length > a.length ? b : a), landSubpaths[0]);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  const getSize = () => ({
    w: Math.max(1, containerEl.clientWidth || 760),
    h: Math.max(1, containerEl.clientHeight || 680)
  });

  const { w: initW, h: initH } = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initW, initH);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'atlas-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D blueprint map of Sri Lanka');
  renderer.domElement.setAttribute('role', 'img');
  containerEl.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 80);

  // Full-island & city-focus spherical orbit camera defaults (generous margin — zero south clipping)
  const DEFAULT_AZIMUTH = -0.24;
  const DEFAULT_POLAR = 0.68;
  const DEFAULT_DIST = 10.6;
  const FOCUS_POLAR = 0.74;
  const FOCUS_DIST = 6.8;
  const TOP_POLAR = 0.16;

  let userHasDragged = false;
  let isTopView = false;
  let isActive = false;
  let isVisibleInViewport = true;
  let isDisposed = false;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;

  let targetAzimuth = DEFAULT_AZIMUTH;
  let targetPolar = DEFAULT_POLAR;
  let targetDist = DEFAULT_DIST;
  const targetLook = new THREE.Vector3(0, 0.1, 0.08);

  let curAzimuth = DEFAULT_AZIMUTH;
  let curPolar = TOP_POLAR;
  let curDist = DEFAULT_DIST;
  const curLook = new THREE.Vector3(0, 0.1, 0.08);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const disposables = [];
  const trackGeo = (g) => {
    disposables.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.push(m);
    return m;
  };

  function getElevation(sx, sy) {
    if (!pointInPolygon(sx, sy, coastPoly)) return 0;
    const raw = computeRawElevation(sx, sy);
    if (raw <= 0.002) return 0;
    const edgeDist = distToPolygonEdge(sx, sy, coastPoly);
    return raw * smoothstep(4, 26, edgeDist);
  }

  // ---------- 1. Translucent Blueprint Glass Base Slab + Crisp White CAD Outlines ----------
  const shape = new THREE.Shape();
  coastPoly.forEach(([sx, sy], i) => {
    const [x, z] = toXZ(sx, sy);
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();

  const SLAB_DEPTH = 0.22;
  const slabGeo = trackGeo(
    new THREE.ExtrudeGeometry(shape, {
      depth: SLAB_DEPTH,
      bevelEnabled: false,
      curveSegments: 1
    })
  );
  // rotateX(-PI/2): (X, Y, Z_ext) -> (X, Z_ext, -Y) => (x, Z_ext, z)
  slabGeo.rotateX(-Math.PI / 2);
  slabGeo.translate(0, -SLAB_DEPTH, 0);

  const slabFillMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x071a30,
      transparent: true,
      opacity: 0.34,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    })
  );
  worldGroup.add(new THREE.Mesh(slabGeo, slabFillMat));

  // Upper crisp white coastline perimeter
  const upperPts = coastPoly.map(([sx, sy]) => {
    const [x, z] = toXZ(sx, sy);
    return new THREE.Vector3(x, 0.008, z);
  });
  worldGroup.add(
    new THREE.LineLoop(
      trackGeo(new THREE.BufferGeometry().setFromPoints(upperPts)),
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94 }))
    )
  );

  // Lower ice-white base perimeter
  const lowerPts = coastPoly.map(([sx, sy]) => {
    const [x, z] = toXZ(sx, sy);
    return new THREE.Vector3(x, -SLAB_DEPTH, z);
  });
  worldGroup.add(
    new THREE.LineLoop(
      trackGeo(new THREE.BufferGeometry().setFromPoints(lowerPts)),
      trackMat(new THREE.LineBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.34 }))
    )
  );

  // Vertical architectural CAD struts along the island cliff wall
  const strutVerts = [];
  for (let i = 0; i < coastPoly.length; i += 9) {
    const [x, z] = toXZ(coastPoly[i][0], coastPoly[i][1]);
    strutVerts.push(x, 0.008, z, x, -SLAB_DEPTH, z);
  }
  const strutGeo = trackGeo(new THREE.BufferGeometry());
  strutGeo.setAttribute('position', new THREE.Float32BufferAttribute(strutVerts, 3));
  worldGroup.add(
    new THREE.LineSegments(
      strutGeo,
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24 }))
    )
  );

  // ---------- 2. Geometric Low-Poly Highland Blueprint Facets & Wireframe ----------
  const GX = 36;
  const GZ = 54;
  const MIN_X = 94;
  const MAX_X = 426;
  const MIN_Y = 82;
  const MAX_Y = 678;

  const gridCount = (GX + 1) * (GZ + 1);
  const insideArr = new Uint8Array(gridCount);
  const elevArr = new Float32Array(gridCount);
  const posArr = new Float32Array(gridCount * 3);

  for (let iz = 0; iz <= GZ; iz++) {
    const sy = MIN_Y + ((MAX_Y - MIN_Y) * iz) / GZ;
    for (let ix = 0; ix <= GX; ix++) {
      const sx = MIN_X + ((MAX_X - MIN_X) * ix) / GX;
      const idx = iz * (GX + 1) + ix;
      const inside = pointInPolygon(sx, sy, coastPoly);
      insideArr[idx] = inside ? 1 : 0;

      const elev = inside
        ? computeRawElevation(sx, sy) * smoothstep(4, 26, distToPolygonEdge(sx, sy, coastPoly))
        : 0;
      elevArr[idx] = elev;

      const [x, z] = toXZ(sx, sy);
      posArr[idx * 3] = x;
      posArr[idx * 3 + 1] = elev + 0.004;
      posArr[idx * 3 + 2] = z;
    }
  }

  const indices = [];
  for (let iz = 0; iz < GZ; iz++) {
    for (let ix = 0; ix < GX; ix++) {
      const a = iz * (GX + 1) + ix;
      const b = a + 1;
      const c = a + (GX + 1);
      const d = c + 1;

      if (
        insideArr[a] &&
        insideArr[c] &&
        insideArr[b] &&
        (elevArr[a] > 0.004 || elevArr[c] > 0.004 || elevArr[b] > 0.004)
      ) {
        indices.push(a, c, b);
      }
      if (
        insideArr[b] &&
        insideArr[c] &&
        insideArr[d] &&
        (elevArr[b] > 0.004 || elevArr[c] > 0.004 || elevArr[d] > 0.004)
      ) {
        indices.push(b, c, d);
      }
    }
  }

  const reliefGeo = trackGeo(new THREE.BufferGeometry());
  reliefGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  reliefGeo.setIndex(indices);

  worldGroup.add(
    new THREE.Mesh(
      reliefGeo,
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x0c2747,
          transparent: true,
          opacity: 0.26,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1
        })
      )
    )
  );
  worldGroup.add(
    new THREE.LineSegments(
      trackGeo(new THREE.WireframeGeometry(reliefGeo)),
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }))
    )
  );

  // ---------- 3. Draped 9 Province Borders ----------
  const provSubpaths = parseSvgSubpaths(provincesPath);
  const provVerts = [];
  for (const sub of provSubpaths) {
    for (let i = 0; i < sub.length - 1; i++) {
      const [x1, y1] = sub[i];
      const [x2, y2] = sub[i + 1];
      const [wx1, wz1] = toXZ(x1, y1);
      const [wx2, wz2] = toXZ(x2, y2);
      provVerts.push(wx1, getElevation(x1, y1) + 0.014, wz1, wx2, getElevation(x2, y2) + 0.014, wz2);
    }
  }
  const provGeo = trackGeo(new THREE.BufferGeometry());
  provGeo.setAttribute('position', new THREE.Float32BufferAttribute(provVerts, 3));
  worldGroup.add(
    new THREE.LineSegments(
      provGeo,
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36 }))
    )
  );

  // ---------- 4. Blueprint Coordinate Compass Reticle Plane (y = -0.26) ----------
  const reticleGroup = new THREE.Group();
  reticleGroup.position.y = -0.26;

  function makeCircleLoop(radius, segments, opacity) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.LineLoop(
      trackGeo(new THREE.BufferGeometry().setFromPoints(pts)),
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity }))
    );
  }
  reticleGroup.add(makeCircleLoop(2.6, 72, 0.14));
  reticleGroup.add(makeCircleLoop(3.95, 96, 0.09));

  const axisGeo = trackGeo(new THREE.BufferGeometry());
  axisGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -4.4, 0, 0, 4.4, 0, 0,
        0, 0, -4.4, 0, 0, 4.4
      ],
      3
    )
  );
  reticleGroup.add(
    new THREE.LineSegments(
      axisGeo,
      trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 }))
    )
  );
  worldGroup.add(reticleGroup);

  // ---------- 5. 11 Geometric White-Outlined 3D City Landmark Models ----------
  const coreMatShared = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x081d36,
      transparent: true,
      opacity: 0.44,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    })
  );

  function addBlueprintPart(group, geo, edgeMat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    trackGeo(geo);
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    if (rx || ry || rz) holder.rotation.set(rx, ry, rz);
    if (sx !== 1 || sy !== 1 || sz !== 1) holder.scale.set(sx, sy, sz);

    const core = new THREE.Mesh(geo, coreMatShared);
    const edges = new THREE.LineSegments(trackGeo(new THREE.EdgesGeometry(geo, 16)), edgeMat);
    holder.add(core);
    holder.add(edges);
    group.add(holder);
    return holder;
  }

  function buildTargetReticle(edgeMat) {
    const g = new THREE.Group();
    const segs = 28;
    const r = 0.17;
    const circlePts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      circlePts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    g.add(new THREE.LineLoop(trackGeo(new THREE.BufferGeometry().setFromPoints(circlePts)), edgeMat));

    const ticksGeo = trackGeo(new THREE.BufferGeometry());
    const tIn = 0.14;
    const tOut = 0.23;
    ticksGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          tIn, 0, 0, tOut, 0, 0,
          -tIn, 0, 0, -tOut, 0, 0,
          0, 0, tIn, 0, 0, tOut,
          0, 0, -tIn, 0, 0, -tOut
        ],
        3
      )
    );
    g.add(new THREE.LineSegments(ticksGeo, edgeMat));
    g.position.y = 0.018;
    return g;
  }

  function buildLandmarkMesh(placeId) {
    const g = new THREE.Group();
    const model = new THREE.Group();
    g.add(model);

    const edgeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72
      })
    );

    const reticleMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.35
      })
    );

    // Architectural blueprint plinth
    addBlueprintPart(model, new THREE.CylinderGeometry(0.115, 0.135, 0.036, 8), edgeMat, 0, 0.018, 0);

    let tipHeight = 0.48;
    switch (placeId) {
      case 'colombo': {
        // Lotus Tower — faceted column + lotus bud crown + tall spire
        addBlueprintPart(model, new THREE.CylinderGeometry(0.028, 0.048, 0.29, 8), edgeMat, 0, 0.18, 0);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.072, 0.034, 0.095, 8), edgeMat, 0, 0.34, 0);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.016, 0.068, 0.085, 8), edgeMat, 0, 0.425, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.018, 0.16, 6), edgeMat, 0, 0.535, 0);
        tipHeight = 0.66;
        break;
      }
      case 'anuradhapura': {
        // Ruwanwelisaya Stupa — stepped square terrace + geometric dome + harmika & spire
        addBlueprintPart(model, new THREE.BoxGeometry(0.18, 0.04, 0.18), edgeMat, 0, 0.056, 0);
        addBlueprintPart(
          model,
          new THREE.SphereGeometry(0.105, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
          edgeMat,
          0,
          0.076,
          0
        );
        addBlueprintPart(model, new THREE.BoxGeometry(0.045, 0.038, 0.045), edgeMat, 0, 0.195, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.022, 0.13, 6), edgeMat, 0, 0.275, 0);
        tipHeight = 0.45;
        break;
      }
      case 'sigiriya': {
        // Sigiriya Lion Rock — architectural blueprint wireframe matching real ~660m × 370m × 200m table monolith
        const sigiriyaGroup = new THREE.Group();
        sigiriyaGroup.rotation.y = -0.32;
        model.add(sigiriyaGroup);

        const contourMat = trackMat(
          new THREE.LineBasicMaterial({
            color: 0xaad4ff,
            transparent: true,
            opacity: 0.42
          })
        );

        // 1. Sculpted rounded-rectangular table monolith with undercut belly & overhanging cliff walls
        const rings = [
          { y: 0.022, sx: 1.32, sz: 1.36, crag: 0.08 }, // Broad forested talus skirt
          { y: 0.058, sx: 1.16, sz: 1.18, crag: 0.06 }, // Lower rocky hillside
          { y: 0.092, sx: 0.94, sz: 0.92, crag: 0.04 }, // Undercut rock belly / waist
          { y: 0.125, sx: 1.01, sz: 1.01, crag: 0.04 }, // Lower sheer cliff swell
          { y: 0.162, sx: 1.06, sz: 1.05, crag: 0.04 }, // Iconic overhanging cliff brow
          { y: 0.194, sx: 1.02, sz: 1.00, crag: 0.03 }, // Upper cliff shoulder
          { y: 0.212, sx: 0.96, sz: 0.94, crag: 0.015 } // Flat summit plateau rim
        ];
        const segs = 22;
        const baseRx = 0.142;
        const baseRz = 0.086;

        const ringPts = rings.map((r, ri) => {
          const pts = [];
          for (let i = 0; i < segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            // Superellipse (rounded rectangular table-rock footprint)
            const exp = 0.72;
            const sxShape = Math.sign(ca) * Math.pow(Math.abs(ca), exp);
            const szShape = Math.sign(sa) * Math.pow(Math.abs(sa), exp);
            // Natural granite fissures & subtle cleft on right flank (a ~ 0.15) for the stairway
            const cleft = ri >= 2 ? -0.075 * Math.exp(-Math.pow(Math.atan2(Math.sin(a - 0.18), Math.cos(a - 0.18)) / 0.28, 2)) : 0;
            const crag =
              1 +
              0.055 * Math.sin(a * 4 + 0.6) +
              0.038 * Math.cos(a * 7 - 0.9) +
              r.crag * Math.sin(a * 5 + ri * 1.3) +
              cleft;
            pts.push([sxShape * baseRx * r.sx * crag, r.y, szShape * baseRz * r.sz * crag]);
          }
          return pts;
        });

        // Solid occluded core mesh
        const verts = [];
        const pushTri = (a, b, c) => {
          verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        };
        for (let r = 0; r < rings.length - 1; r++) {
          for (let i = 0; i < segs; i++) {
            const next = (i + 1) % segs;
            const v00 = ringPts[r][i];
            const v01 = ringPts[r][next];
            const v10 = ringPts[r + 1][i];
            const v11 = ringPts[r + 1][next];
            pushTri(v00, v10, v11);
            pushTri(v00, v11, v01);
          }
        }
        const topCenter = [0, rings[rings.length - 1].y, 0];
        const botCenter = [0, rings[0].y, 0];
        const topRing = ringPts[ringPts.length - 1];
        const botRing = ringPts[0];
        for (let i = 0; i < segs; i++) {
          const next = (i + 1) % segs;
          pushTri(topCenter, topRing[next], topRing[i]);
          pushTri(botCenter, botRing[i], botRing[next]);
        }

        const rockGeo = trackGeo(new THREE.BufferGeometry());
        rockGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        rockGeo.computeVertexNormals();
        sigiriyaGroup.add(new THREE.Mesh(rockGeo, coreMatShared));

        // Clean architectural quad-grid wireframe (horizontal contour strata + vertical rock fissures, no messy diagonals)
        const primaryLines = [];
        const secondaryLines = [];
        const pushSeg = (arr, a, b) => arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        for (let r = 0; r < rings.length; r++) {
          const isKeyContour = r === 0 || r === 2 || r === 4 || r === rings.length - 1;
          const target = isKeyContour ? primaryLines : secondaryLines;
          for (let i = 0; i < segs; i++) {
            pushSeg(target, ringPts[r][i], ringPts[r][(i + 1) % segs]);
          }
        }
        for (let i = 0; i < segs; i++) {
          const isMajorRib = i % 2 === 0;
          const target = isMajorRib ? primaryLines : secondaryLines;
          for (let r = 0; r < rings.length - 1; r++) {
            pushSeg(target, ringPts[r][i], ringPts[r + 1][i]);
          }
        }
        const priLineGeo = trackGeo(new THREE.BufferGeometry());
        priLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(primaryLines, 3));
        sigiriyaGroup.add(new THREE.LineSegments(priLineGeo, edgeMat));

        const secLineGeo = trackGeo(new THREE.BufferGeometry());
        secLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(secondaryLines, 3));
        sigiriyaGroup.add(new THREE.LineSegments(secLineGeo, contourMat));

        // 2. Stepped Royal Citadel Summit Complex (covering the broad flat plateau)
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.235, 0.011, 0.125), edgeMat, -0.004, 0.217, 0);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.185, 0.013, 0.098), edgeMat, -0.012, 0.229, -0.004);
        // Upper palace terraces & pavilions
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.088, 0.016, 0.064), edgeMat, -0.036, 0.243, -0.012);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.048, 0.013, 0.038), edgeMat, -0.042, 0.257, -0.014);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.064, 0.014, 0.056), edgeMat, 0.046, 0.241, -0.006);
        // Sunken royal water cistern & lower stepped terrace on east/front edge
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.048, 0.01, 0.038), edgeMat, 0.044, 0.228, 0.036);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.056, 0.011, 0.034), edgeMat, -0.022, 0.232, 0.034);
        // Summit connecting stairway
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.018, 0.016, 0.026), edgeMat, 0.018, 0.235, 0.012, 0.45, 0, 0);

        // 3. Ascending Cliff-Face Stairway & Lion Terrace Bastions (right/front-right flank)
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.044, 0.016, 0.036), edgeMat, 0.132, 0.105, 0.024);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.022, 0.068, 0.02), edgeMat, 0.136, 0.152, 0.022, 0, 0, 0.16);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.02, 0.056, 0.02), edgeMat, 0.154, 0.068, 0.034, 0, 0, 0.48);

        // 4. Lower Ceremonial Boulder-Garden Entrance Terraces & Central Steps (front foreground)
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.118, 0.018, 0.058), edgeMat, 0.005, 0.046, 0.105);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.088, 0.016, 0.044), edgeMat, 0.005, 0.063, 0.094);
        addBlueprintPart(sigiriyaGroup, new THREE.BoxGeometry(0.026, 0.018, 0.042), edgeMat, -0.002, 0.042, 0.134, 0.42, 0, 0);

        // 5. Architectural wireframe jungle canopy clusters around base & summit rim for scale
        const treeSpots = [
          [-0.145, 0.052, 0.065, 0.016],
          [-0.092, 0.056, 0.112, 0.015],
          [0.095, 0.052, 0.115, 0.016],
          [0.168, 0.048, -0.042, 0.015],
          [-0.108, 0.228, 0.026, 0.012],
          [0.088, 0.228, -0.036, 0.012]
        ];
        treeSpots.forEach(([tx, ty, tz, tr]) => {
          addBlueprintPart(sigiriyaGroup, new THREE.IcosahedronGeometry(tr, 0), contourMat, tx, ty, tz);
        });

        tipHeight = 0.39;
        break;
      }
      case 'trincomalee': {
        // Koneswaram Temple — 3-tier stepped gopuram pyramid
        addBlueprintPart(model, new THREE.BoxGeometry(0.14, 0.085, 0.105), edgeMat, 0, 0.078, 0);
        addBlueprintPart(model, new THREE.BoxGeometry(0.108, 0.065, 0.085), edgeMat, 0, 0.153, 0);
        addBlueprintPart(model, new THREE.BoxGeometry(0.078, 0.055, 0.065), edgeMat, 0, 0.213, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.036, 0.065, 4), edgeMat, 0, 0.273, 0, 0, Math.PI / 4, 0);
        tipHeight = 0.42;
        break;
      }
      case 'kandy': {
        // Temple of the Sacred Tooth — octagonal pavilion + dual-tier Kandyan roof
        addBlueprintPart(model, new THREE.CylinderGeometry(0.1, 0.1, 0.115, 8), edgeMat, 0, 0.094, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.132, 0.1, 8), edgeMat, 0, 0.20, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.085, 0.1, 8), edgeMat, 0, 0.276, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.016, 0.075, 6), edgeMat, 0, 0.355, 0);
        tipHeight = 0.49;
        break;
      }
      case 'nuwaraEliya': {
        // Tea Highlands Estate — colonial pitched-roof bungalow + geometric hills
        addBlueprintPart(model, new THREE.OctahedronGeometry(0.068, 0), edgeMat, -0.075, 0.065, 0.035);
        addBlueprintPart(model, new THREE.OctahedronGeometry(0.058, 0), edgeMat, 0.075, 0.06, -0.03);
        addBlueprintPart(model, new THREE.BoxGeometry(0.13, 0.095, 0.09), edgeMat, 0, 0.085, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.108, 0.082, 4), edgeMat, 0, 0.173, 0, 0, Math.PI / 4, 0);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.012, 0.012, 0.055, 6), edgeMat, 0.038, 0.185, -0.015);
        tipHeight = 0.38;
        break;
      }
      case 'ella': {
        // Nine Arch Bridge — viaduct deck + rhythmic geometric piers
        addBlueprintPart(model, new THREE.BoxGeometry(0.28, 0.03, 0.065), edgeMat, 0, 0.205, 0);
        [-0.1, -0.033, 0.033, 0.1].forEach((px) => {
          addBlueprintPart(model, new THREE.BoxGeometry(0.03, 0.155, 0.055), edgeMat, px, 0.115, 0);
        });
        addBlueprintPart(model, new THREE.BoxGeometry(0.26, 0.016, 0.025), edgeMat, 0, 0.228, 0);
        tipHeight = 0.40;
        break;
      }
      case 'udawalawe': {
        // Sculptural geometric elephant figure
        addBlueprintPart(model, new THREE.BoxGeometry(0.11, 0.09, 0.15), edgeMat, 0, 0.125, -0.01);
        addBlueprintPart(model, new THREE.OctahedronGeometry(0.052, 0), edgeMat, 0, 0.165, 0.085);
        addBlueprintPart(model, new THREE.BoxGeometry(0.018, 0.072, 0.052), edgeMat, -0.052, 0.165, 0.068);
        addBlueprintPart(model, new THREE.BoxGeometry(0.018, 0.072, 0.052), edgeMat, 0.052, 0.165, 0.068);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.012, 0.02, 0.095, 6), edgeMat, 0, 0.12, 0.125, 0.36, 0, 0);
        [
          [-0.034, -0.055],
          [0.034, -0.055],
          [-0.034, 0.032],
          [0.034, 0.032]
        ].forEach(([lx, lz]) => {
          addBlueprintPart(model, new THREE.BoxGeometry(0.028, 0.075, 0.028), edgeMat, lx, 0.068, lz);
        });
        tipHeight = 0.36;
        break;
      }
      case 'yala': {
        // Yala 4×4 Open-Sided Safari Jeep — blueprint wireframe with bullbar, roll-cage canopy, tiered seats & spare tire
        const jeep = new THREE.Group();
        jeep.rotation.y = -0.42;
        model.add(jeep);

        const detailMat = trackMat(
          new THREE.LineBasicMaterial({
            color: 0xaad4ff,
            transparent: true,
            opacity: 0.52
          })
        );

        // 4 chunky off-road wheels + axles (sitting cleanly on plinth top y = 0.036)
        const wheelCoords = [
          [0.074, 0.058],
          [0.074, -0.058],
          [-0.072, 0.058],
          [-0.072, -0.058]
        ];
        wheelCoords.forEach(([wx, wz]) => {
          addBlueprintPart(jeep, new THREE.CylinderGeometry(0.032, 0.032, 0.024, 12), edgeMat, wx, 0.068, wz, Math.PI / 2, 0, 0);
        });
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.006, 0.006, 0.112, 6), detailMat, 0.074, 0.068, 0, Math.PI / 2, 0, 0);
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.006, 0.006, 0.112, 6), detailMat, -0.072, 0.068, 0, Math.PI / 2, 0, 0);

        // Raised chassis, lower body tub & front hood
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.215, 0.016, 0.088), detailMat, 0.002, 0.074, 0);
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.228, 0.04, 0.104), edgeMat, 0.002, 0.102, 0);
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.078, 0.02, 0.096), edgeMat, 0.074, 0.128, 0);

        // Front bullbar / bumper guard & dual headlights
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.018, 0.034, 0.108), edgeMat, 0.124, 0.106, 0);
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.009, 0.009, 0.012, 8), detailMat, 0.12, 0.118, 0.034, 0, 0, Math.PI / 2);
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.009, 0.009, 0.012, 8), detailMat, 0.12, 0.118, -0.034, 0, 0, Math.PI / 2);

        // Tilted windshield frame & off-road snorkel
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.01, 0.058, 0.098), edgeMat, 0.036, 0.16, 0, 0, 0, 0.22);
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.005, 0.005, 0.078, 6), detailMat, 0.048, 0.156, 0.055, 0, 0, 0.18);

        // Open-sided safari roll-cage pillars
        [
          [-0.022, 0.047],
          [-0.022, -0.047],
          [-0.102, 0.047],
          [-0.102, -0.047]
        ].forEach(([px, pz]) => {
          addBlueprintPart(jeep, new THREE.BoxGeometry(0.008, 0.072, 0.008), edgeMat, px, 0.156, pz);
        });

        // Raised safari sun-canopy roof & luggage rack
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.158, 0.012, 0.108), edgeMat, -0.034, 0.194, 0);
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.126, 0.014, 0.088), detailMat, -0.046, 0.207, 0);

        // Tiered safari viewing benches inside the open rear cabin
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.034, 0.022, 0.084), detailMat, -0.024, 0.133, 0);
        addBlueprintPart(jeep, new THREE.BoxGeometry(0.034, 0.028, 0.084), detailMat, -0.078, 0.138, 0);

        // Rear-mounted spare off-road tire
        addBlueprintPart(jeep, new THREE.CylinderGeometry(0.028, 0.028, 0.022, 10), edgeMat, -0.122, 0.112, 0, 0, 0, Math.PI / 2);

        tipHeight = 0.35;
        break;
      }
      case 'mirissa': {
        // Mirissa faceted palm + geometric coastal wave arc
        addBlueprintPart(model, new THREE.TorusGeometry(0.115, 0.018, 5, 10, Math.PI), edgeMat, 0, 0.048, -0.02);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.013, 0.022, 0.19, 6), edgeMat, -0.02, 0.13, 0.01, 0, 0, -0.22);
        for (let i = 0; i < 5; i++) {
          const ang = (i * Math.PI * 2) / 5;
          const frond = addBlueprintPart(
            model,
            new THREE.ConeGeometry(0.024, 0.105, 4),
            edgeMat,
            Math.cos(ang) * 0.042,
            0.23,
            0.01 + Math.sin(ang) * 0.042,
            0,
            -ang,
            -1.15
          );
          frond.rotation.order = 'YXZ';
        }
        tipHeight = 0.39;
        break;
      }
      case 'galle': {
        // Galle Fort Lighthouse — octagonal tower + lantern gallery + beacon cone
        addBlueprintPart(model, new THREE.CylinderGeometry(0.038, 0.058, 0.26, 8), edgeMat, 0, 0.166, 0);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.05, 0.05, 0.018, 8), edgeMat, 0, 0.30, 0);
        addBlueprintPart(model, new THREE.CylinderGeometry(0.028, 0.028, 0.048, 8), edgeMat, 0, 0.333, 0);
        addBlueprintPart(model, new THREE.ConeGeometry(0.042, 0.052, 8), edgeMat, 0, 0.382, 0);
        tipHeight = 0.52;
        break;
      }
      default: {
        addBlueprintPart(model, new THREE.OctahedronGeometry(0.072, 0), edgeMat, 0, 0.14, 0);
        tipHeight = 0.35;
      }
    }

    const reticle = buildTargetReticle(reticleMat);
    g.add(reticle);

    g.userData = {
      placeId,
      tipHeight,
      model,
      edgeMat,
      reticle,
      reticleMat,
      scaleCur: 1,
      scaleTarget: 1,
      onRoute: false
    };

    g.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.placeId = placeId;
      }
    });

    return g;
  }

  const landmarkMap = new Map();
  const pickableMeshes = [];
  const landmarkGroup = new THREE.Group();
  worldGroup.add(landmarkGroup);

  for (const place of places) {
    const [wx, wz] = toXZ(place.x, place.y);
    const surfaceY = getElevation(place.x, place.y);
    const lm = buildLandmarkMesh(place.id);
    lm.position.set(wx, surfaceY, wz);
    lm.userData.surfaceY = surfaceY;
    lm.userData.wx = wx;
    lm.userData.wz = wz;
    landmarkGroup.add(lm);
    landmarkMap.set(place.id, lm);
    lm.traverse((obj) => {
      if (obj.isMesh) {
        pickableMeshes.push(obj);
      }
    });
  }

  // ---------- 6. Crisp Blueprint Arched Route Hairline + Glowing Tracer ----------
  const routeLineMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xf4d898,
      transparent: true,
      opacity: 0.82
    })
  );

  const sparkGroup = new THREE.Group();
  sparkGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.042, 10, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8df }))
    )
  );
  const haloPts = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    haloPts.push(new THREE.Vector3(Math.cos(a) * 0.082, 0, Math.sin(a) * 0.082));
  }
  const sparkHalo = new THREE.LineLoop(
    trackGeo(new THREE.BufferGeometry().setFromPoints(haloPts)),
    trackMat(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 }))
  );
  sparkGroup.add(sparkHalo);
  sparkGroup.visible = false;
  worldGroup.add(sparkGroup);

  let routeLine = null;
  let routeCurve = null;
  let routeTotalVerts = 0;
  let routeAnimT = 1;
  let selectedPlaceId = null;
  let hoveredPlaceId = null;

  function setRoute(stopIds = [], animate = true) {
    const onRouteSet = new Set(stopIds);
    landmarkMap.forEach((lm, id) => {
      lm.userData.onRoute = onRouteSet.has(id);
    });
    updateLandmarkTargets();

    if (routeLine) {
      worldGroup.remove(routeLine);
      routeLine.geometry.dispose();
      routeLine = null;
    }
    routeCurve = null;
    routeTotalVerts = 0;
    sparkGroup.visible = false;

    const validPts = [];
    for (const id of stopIds) {
      const lm = landmarkMap.get(id);
      if (lm) {
        validPts.push(new THREE.Vector3(lm.userData.wx, lm.userData.surfaceY + 0.085, lm.userData.wz));
      }
    }
    if (validPts.length < 2) return;

    const archedPts = [];
    for (let i = 0; i < validPts.length; i++) {
      archedPts.push(validPts[i]);
      if (i < validPts.length - 1) {
        const a = validPts[i];
        const b = validPts[i + 1];
        const dist = a.distanceTo(b);
        const archLift = clamp(0.18 + dist * 0.085, 0.18, 0.36);
        const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
        mid.y = Math.max(a.y, b.y) + archLift;
        archedPts.push(mid);
      }
    }

    routeCurve = new THREE.CatmullRomCurve3(archedPts, false, 'centripetal', 0.5);
    const sampled = routeCurve.getPoints(120);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(sampled);
    routeTotalVerts = sampled.length;
    routeLine = new THREE.Line(lineGeo, routeLineMat);
    routeAnimT = animate ? 0 : 1;
    if (animate) {
      lineGeo.setDrawRange(0, 0);
    } else {
      sparkGroup.visible = true;
    }
    worldGroup.add(routeLine);
  }

  function updateLandmarkTargets() {
    landmarkMap.forEach((lm, id) => {
      if (id === selectedPlaceId) {
        lm.userData.scaleTarget = 1.38;
        lm.userData.edgeMat.color.setHex(0xfff3d1);
        lm.userData.reticleMat.color.setHex(0xfff3d1);
      } else if (id === hoveredPlaceId) {
        lm.userData.scaleTarget = 1.24;
        lm.userData.edgeMat.color.setHex(0xffffff);
        lm.userData.reticleMat.color.setHex(0xffffff);
      } else {
        lm.userData.scaleTarget = lm.userData.onRoute ? 1.0 : 0.82;
        lm.userData.edgeMat.color.setHex(0xffffff);
        lm.userData.reticleMat.color.setHex(0xffffff);
      }
    });
  }

  function focusPlace(placeId, opts = {}) {
    const fromOverview = !!opts.fromOverview;
    selectedPlaceId = placeId || null;
    updateLandmarkTargets();

    if (selectedPlaceId && landmarkMap.has(selectedPlaceId)) {
      const lm = landmarkMap.get(selectedPlaceId);
      targetLook.set(lm.userData.wx * 0.72, lm.userData.surfaceY + 0.16, lm.userData.wz * 0.72);
      targetDist = FOCUS_DIST;
      targetPolar = FOCUS_POLAR;
      isTopView = false;
      if (fromOverview) {
        // Dramatic smooth 2D → 3D blueprint rise transition on city tap
        curPolar = 0.24;
        curDist = 9.4;
        curAzimuth = DEFAULT_AZIMUTH;
        targetAzimuth = DEFAULT_AZIMUTH;
        curLook.set(0, 0.08, 0.08);
      }
    } else {
      targetLook.set(0, 0.1, 0.08);
      targetDist = DEFAULT_DIST;
      targetPolar = isTopView ? TOP_POLAR : DEFAULT_POLAR;
      if (!userHasDragged && !isTopView) {
        targetAzimuth = DEFAULT_AZIMUTH;
      }
    }
  }

  function highlightPlace(placeId) {
    hoveredPlaceId = placeId || null;
    updateLandmarkTargets();
  }

  // No-op kept for API compatibility (blueprint uses unlit crisp lines/glass)
  function setDetailMode() {}

  function setEntryProgress() {}

  function nudgeZoom(delta) {
    targetDist = clamp(targetDist + delta, 4.6, 12.2);
  }

  function toggleTopView() {
    isTopView = !isTopView;
    userHasDragged = true;
    targetPolar = isTopView ? TOP_POLAR : DEFAULT_POLAR;
    if (isTopView) {
      targetAzimuth = 0;
    }
    return isTopView;
  }

  function resetView() {
    isTopView = false;
    userHasDragged = false;
    targetAzimuth = DEFAULT_AZIMUTH;
    targetPolar = DEFAULT_POLAR;
    targetDist = DEFAULT_DIST;
    targetLook.set(0, 0.1, 0.08);
  }

  // ---------- 7. Pointer Drag & Raycast Picking ----------
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let travel = 0;
  let internalHoveredId = null;

  function updatePointerNdc(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickPlace(e) {
    updatePointerNdc(e);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    return hits.length > 0 ? hits[0].object.userData.placeId || null : null;
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    travel = 0;
    try {
      renderer.domElement.setPointerCapture(pointerId);
    } catch {
      /* ignore */
    }
  }

  function onPointerMove(e) {
    if (dragging && e.pointerId === pointerId) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      travel += Math.hypot(dx, dy);

      if (travel > 5) {
        if (!userHasDragged) {
          userHasDragged = true;
          onFirstInteract();
        }
        isTopView = false;
        targetAzimuth -= dx * 0.0068;
        targetPolar = clamp(targetPolar - dy * 0.0055, 0.18, 1.18);
      }
      return;
    }

    const hitId = pickPlace(e);
    if (hitId !== internalHoveredId) {
      internalHoveredId = hitId;
      renderer.domElement.style.cursor = hitId ? 'pointer' : '';
      highlightPlace(hitId);
      onHoverPlace(hitId);
    }
  }

  function onPointerUp(e) {
    if (!dragging || e.pointerId !== pointerId) return;
    dragging = false;
    try {
      renderer.domElement.releasePointerCapture(pointerId);
    } catch {
      /* ignore */
    }
    pointerId = null;

    if (travel < 6) {
      const hitId = pickPlace(e);
      if (hitId) {
        onSelectPlace(hitId);
      }
    }
  }

  function onPointerLeave() {
    if (internalHoveredId) {
      internalHoveredId = null;
      renderer.domElement.style.cursor = '';
      highlightPlace(null);
      onHoverPlace(null);
    }
  }

  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);

  // ---------- 8. Depth-Aware Projection for Dedicated 3D Blueprint Pins ----------
  const projVec = new THREE.Vector3();
  const camWorldPos = new THREE.Vector3();

  function projectPins() {
    const cw = canvas.clientWidth || initW;
    const ch = canvas.clientHeight || initH;
    camera.getWorldPosition(camWorldPos);

    pinEls.forEach((el, id) => {
      const lm = landmarkMap.get(id);
      if (!lm) return;

      projVec.set(
        lm.userData.wx,
        lm.userData.surfaceY + lm.userData.tipHeight * lm.userData.scaleCur + 0.08,
        lm.userData.wz
      );
      const distToCam = projVec.distanceTo(camWorldPos);
      projVec.project(camera);

      if (projVec.z > 1) {
        el.style.visibility = 'hidden';
        return;
      }
      const px = (projVec.x * 0.5 + 0.5) * cw;
      const py = (-projVec.y * 0.5 + 0.5) * ch;
      const depthScale = clamp(1.06 - (distToCam - 6.0) * 0.03, 0.84, 1.12);
      const zIdx = id === selectedPlaceId ? 40 : id === hoveredPlaceId ? 35 : Math.max(1, Math.round(30 - distToCam));

      el.style.visibility = 'visible';
      el.style.zIndex = String(zIdx);
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
    });

    if (selectedPlaceId && landmarkMap.has(selectedPlaceId)) {
      const lm = landmarkMap.get(selectedPlaceId);
      projVec.set(
        lm.userData.wx,
        lm.userData.surfaceY + lm.userData.tipHeight * lm.userData.scaleCur * 0.65,
        lm.userData.wz
      );
      projVec.project(camera);
      if (projVec.z <= 1) {
        onSelectedScreenPos({
          x: (projVec.x * 0.5 + 0.5) * cw,
          y: (-projVec.y * 0.5 + 0.5) * ch,
          width: cw,
          height: ch
        });
      } else {
        onSelectedScreenPos(null);
      }
    } else {
      onSelectedScreenPos(null);
    }
  }

  // ---------- 9. Main Render Loop (runs ONLY when city 3D blueprint is open) ----------
  function renderFrame(now) {
    rafId = null;
    if (isDisposed || !isActive || !isVisibleInViewport) return;

    const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
    lastTime = now;
    elapsed += dt;

    const damp = 1 - Math.exp(-8.5 * dt);
    const swayAz = !userHasDragged && !isTopView ? Math.sin(elapsed * 0.35) * 0.035 : 0;

    curAzimuth += (targetAzimuth + swayAz - curAzimuth) * damp;
    curPolar += (targetPolar - curPolar) * damp;
    curDist += (targetDist - curDist) * damp;
    curLook.lerp(targetLook, damp);

    const sinP = Math.sin(curPolar);
    camera.position.set(
      curLook.x + curDist * sinP * Math.sin(curAzimuth),
      curLook.y + curDist * Math.cos(curPolar),
      curLook.z + curDist * sinP * Math.cos(curAzimuth)
    );
    camera.lookAt(curLook);

    // Animate landmark scales, white edge brightness & target reticles
    landmarkMap.forEach((lm, id) => {
      const s = lm.userData.scaleCur + (lm.userData.scaleTarget - lm.userData.scaleCur) * damp;
      lm.userData.scaleCur = s;
      lm.userData.model.scale.setScalar(s);

      const isSelected = id === selectedPlaceId;
      const isHovered = id === hoveredPlaceId;
      const targetEdgeOp = isSelected ? 1.0 : isHovered ? 0.96 : lm.userData.onRoute ? 0.65 : 0.42;
      lm.userData.edgeMat.opacity += (targetEdgeOp - lm.userData.edgeMat.opacity) * damp;

      const targetRetOp = isSelected ? 0.95 : isHovered ? 0.8 : lm.userData.onRoute ? 0.42 : 0.2;
      lm.userData.reticleMat.opacity += (targetRetOp - lm.userData.reticleMat.opacity) * damp;

      const pulse = isSelected ? 1.18 + Math.sin(elapsed * 4.2) * 0.09 : 1.0;
      lm.userData.reticle.scale.setScalar(s * pulse);
      lm.userData.reticle.rotation.y = isSelected ? elapsed * 0.35 : 0;
    });

    // Animate blueprint route hairline draw + gliding tracer
    if (routeLine && routeTotalVerts > 1) {
      if (routeAnimT < 1) {
        routeAnimT = Math.min(1, routeAnimT + dt / 0.85);
        const eased = 1 - Math.pow(1 - routeAnimT, 3);
        const count = Math.max(2, Math.floor(eased * routeTotalVerts));
        routeLine.geometry.setDrawRange(0, count);
        if (routeAnimT >= 1 && routeCurve) {
          sparkGroup.visible = true;
        }
      }
      if (routeCurve && sparkGroup.visible) {
        const pt = routeCurve.getPointAt((elapsed * 0.09) % 1);
        sparkGroup.position.copy(pt);
        sparkHalo.rotation.y = elapsed * 1.4;
      }
    }

    renderer.render(scene, camera);
    projectPins();

    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (rafId === null && !isDisposed && isActive && isVisibleInViewport) {
      lastTime = 0;
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setActive(active) {
    isActive = !!active;
    if (isActive) startLoop();
    else stopLoop();
  }

  function setViewportVisible(visible) {
    isVisibleInViewport = !!visible;
    if (isVisibleInViewport) startLoop();
    else stopLoop();
  }

  function resize() {
    if (isDisposed) return;
    const { w, h } = getSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (isActive && isVisibleInViewport) {
      renderer.render(scene, camera);
      projectPins();
    }
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(containerEl);
  }

  function destroy() {
    if (isDisposed) return;
    isDisposed = true;
    stopLoop();
    resizeObserver?.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    if (routeLine) {
      routeLine.geometry.dispose();
      routeLine = null;
    }
    disposables.forEach((item) => {
      try {
        item.dispose?.();
      } catch {
        /* ignore */
      }
    });
    renderer.dispose();
    canvas.remove();
  }

  return {
    setActive,
    setViewportVisible,
    setEntryProgress,
    setRoute,
    focusPlace,
    highlightPlace,
    setDetailMode,
    nudgeZoom,
    toggleTopView,
    resetView,
    resize,
    destroy
  };
}
