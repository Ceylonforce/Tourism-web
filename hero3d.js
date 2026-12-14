import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

(function initCeylon3DHero() {
  const canvas = document.getElementById('hero3dCanvas');
  const heroSection = document.getElementById('home');
  if (!canvas || !heroSection) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 768;

  // Track disposable resources for clean teardown
  const disposables = [];
  const track = (res) => {
    disposables.push(res);
    return res;
  };

  // =========================================================================
  // 1. RENDERER (ACES Filmic Tone Mapping + Soft Shadows) & SCENE + FOG
  // =========================================================================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isMobile();
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  // Warm golden-hour atmospheric haze blending distant ridges into the horizon
  scene.fog = new THREE.FogExp2(0xd6b082, 0.0085);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 420);
  const baseCamPos = new THREE.Vector3(0, 8.2, 26);
  camera.position.copy(baseCamPos);

  // =========================================================================
  // 2. POST-PROCESSING (EffectComposer + Subtle Golden UnrealBloomPass)
  // =========================================================================
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.42, // gentle strength
    0.68, // soft radius
    0.78  // high threshold so only sun, sky glow, and bright highlights bloom
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // =========================================================================
  // 3. VOLUMETRIC-STYLE ATMOSPHERIC SKY DOME SHADER & GOLDEN-HOUR SUN
  // =========================================================================
  const sunDirection = new THREE.Vector3(0.08, 0.24, -0.96).normalize();

  const skyGeo = track(new THREE.SphereGeometry(260, 32, 24));
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uSunDir: { value: sunDirection.clone() },
        uZenith: { value: new THREE.Color(0x1f3332) },   // deep dusk-emerald zenith
        uMidSky: { value: new THREE.Color(0x6d7564) },   // misty sage mid-sky
        uHorizon: { value: new THREE.Color(0xe6be8a) },  // warm golden-hour horizon
        uSunColor: { value: new THREE.Color(0xfff3d4) }, // luminous solar disc
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uZenith;
        uniform vec3 uMidSky;
        uniform vec3 uHorizon;
        uniform vec3 uSunColor;
        varying vec3 vWorldDir;

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);

          // Multi-band golden-hour atmospheric gradient
          vec3 col = mix(uHorizon, uMidSky, smoothstep(0.0, 0.28, h));
          col = mix(col, uZenith, smoothstep(0.22, 0.78, h));

          // Mie forward-scattering golden glow around the sun
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float halo = pow(sunDot, 10.0) * 0.55;
          float corona = pow(sunDot, 72.0) * 0.95;
          float disc = smoothstep(0.9985, 0.9994, sunDot) * 2.2;

          col += vec3(1.0, 0.78, 0.48) * halo;
          col += uSunColor * (corona + disc);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Lighting: Directional Sun (Soft Shadows) + Hemisphere Bounce + Warm Ridge Rim Light
  const hemiLight = new THREE.HemisphereLight(0xf6dfb8, 0x1a2c20, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe1ad, 2.5);
  sunLight.position.copy(sunDirection).multiplyScalar(95);
  sunLight.castShadow = !isMobile();
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.camera.left = -75;
  sunLight.shadow.camera.right = 75;
  sunLight.shadow.camera.top = 60;
  sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Subtle cool-emerald front fill so shaded slopes keep rich botanical detail
  const fillLight = new THREE.DirectionalLight(0x88a89a, 0.55);
  fillLight.position.set(-25, 18, 45);
  scene.add(fillLight);

  // =========================================================================
  // 4. PROCEDURAL NOISE & PBR SURFACE TEXTURES (BUMP + ROUGHNESS)
  // =========================================================================
  function hash2D(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function valueNoise2D(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2D(ix, iy);
    const b = hash2D(ix + 1, iy);
    const c = hash2D(ix, iy + 1);
    const d = hash2D(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm2D(x, y, octaves = 5) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      val += amp * valueNoise2D(x * freq, y * freq);
      freq *= 2.04;
      amp *= 0.5;
    }
    return val;
  }

  function createTerrainDetailTextures() {
    const size = 256;
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');
    const bImg = bCtx.createImageData(size, size);

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d');
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n = fbm2D((x / size) * 14, (y / size) * 14, 4);
        const idx = (y * size + x) * 4;
        const bv = Math.floor(n * 255);
        bImg.data[idx] = bv;
        bImg.data[idx + 1] = bv;
        bImg.data[idx + 2] = bv;
        bImg.data[idx + 3] = 255;

        const rv = Math.floor((0.68 + n * 0.28) * 255);
        rImg.data[idx] = rv;
        rImg.data[idx + 1] = rv;
        rImg.data[idx + 2] = rv;
        rImg.data[idx + 3] = 255;
      }
    }
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const bumpTex = track(new THREE.CanvasTexture(bumpCanvas));
    const roughTex = track(new THREE.CanvasTexture(roughCanvas));
    [bumpTex, roughTex].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(14, 14);
    });
    return { bumpTex, roughTex };
  }

  const { bumpTex, roughTex } = createTerrainDetailTextures();

  // =========================================================================
  // 5. REAL DISPLACED 3D CEYLON HIGHLANDS TERRAIN + COASTAL LAKE WATER
  // =========================================================================
  const terrainW = 240;
  const terrainD = 190;
  const segX = isMobile() ? 90 : 148;
  const segZ = isMobile() ? 75 : 120;
  const terrainGeo = track(new THREE.PlaneGeometry(terrainW, terrainD, segX, segZ));
  terrainGeo.rotateX(-Math.PI / 2);

  function getTerrainHeight(x, z) {
    // 1. Central heroic Ceylon peak at (0, -14) rising partially in front of the 3D CEYLON title
    const dPeak = Math.hypot((x - 0.5) * 0.068, (z + 14) * 0.085);
    const heroPeak = Math.exp(-dPeak * dPeak) * 14.5;

    // 2. Left & right valley walls framing the vista
    const leftRidge = Math.exp(-Math.pow((x + 36) / 26, 2) - Math.pow((z + 24) / 48, 2)) * 18.5;
    const rightRidge = Math.exp(-Math.pow((x - 40) / 28, 2) - Math.pow((z + 28) / 48, 2)) * 20.5;

    // 3. Distant highland mountain range behind CEYLON (z = -58..-88)
    const farRange =
      Math.exp(-Math.pow((z + 68) / 24, 2)) *
      (15.0 + Math.sin(x * 0.065) * 6.5 + Math.cos(x * 0.11 + 1.2) * 4.5);

    // 4. Multi-octave rocky/forest fBM displacement
    const noise = (fbm2D((x + 120) * 0.038, (z + 120) * 0.038, 5) - 0.42) * 11.5;
    const micro = (fbm2D((x + 40) * 0.14, (z + 40) * 0.14, 3) - 0.5) * 2.2;

    // 5. Gentle lowland coastal/valley basin right in front of the camera (z = 4..20)
    const basin = Math.exp(-Math.pow(x / 24, 2) - Math.pow((z - 8) / 14, 2)) * -5.2;

    return heroPeak + leftRidge + rightRidge + farRange + noise + micro + basin - 2.6;
  }

  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, getTerrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();

  // Elevation & slope-based PBR vertex coloring (emerald valleys, tea moss, sunlit rock cliffs)
  const normAttr = terrainGeo.attributes.normal;
  const colors = new Float32Array(posAttr.count * 3);
  const cLowland = new THREE.Color(0x1a3324);  // deep tropical forest floor
  const cMoss = new THREE.Color(0x2d4d32);     // Ceylon tea-country green
  const cRock = new THREE.Color(0x5a4c3e);     // warm granite cliff face
  const cCrest = new THREE.Color(0x806e4f);    // sunlit golden ridge crest
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const ny = normAttr.getY(i); // 1 = flat, < 0.78 = steep rock cliff
    const elevT = THREE.MathUtils.clamp((y + 3) / 22, 0, 1);
    const slopeRock = THREE.MathUtils.clamp((0.82 - ny) * 3.8, 0, 1);

    tmpCol.copy(cLowland).lerp(cMoss, Math.min(1, elevT * 1.35));
    tmpCol.lerp(cCrest, Math.pow(elevT, 2.2) * 0.65);
    tmpCol.lerp(cRock, slopeRock * 0.8);

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      bumpMap: bumpTex,
      bumpScale: 0.45,
      roughnessMap: roughTex,
      roughness: 0.9,
      metalness: 0.04,
    })
  );

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(0, 0, -24);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = !isMobile();
  scene.add(terrainMesh);

  // Shimmering Coastal / Valley Lagoon Water catching the golden sun
  const waterGeo = track(new THREE.PlaneGeometry(180, 110, 1, 1));
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x203a38,
      roughness: 0.16,
      metalness: 0.35,
      bumpMap: bumpTex,
      bumpScale: 0.08,
      transparent: true,
      opacity: 0.9,
    })
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -1.8, -6);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // =========================================================================
  // 6. TUCKED 3D "CEYLON" TITLE PLANE (PHYSICALLY BEHIND THE CENTRAL PEAK!)
  // =========================================================================
  function createCeylonTitlePlane() {
    const cw = 2048;
    const ch = 512;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d');

    const drawText = () => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 310px "Cormorant", Georgia, serif';
      ctx.shadowColor = 'rgba(255, 224, 160, 0.35)';
      ctx.shadowBlur = 32;
      ctx.fillStyle = '#f6efe2';
      // Wide-tracked letter spacing
      const letters = 'CEYLON'.split('');
      const spacing = 54;
      const totalW =
        letters.reduce((acc, chItem) => acc + ctx.measureText(chItem).width, 0) +
        spacing * (letters.length - 1);
      let cursorX = (cw - totalW) / 2;
      for (const chItem of letters) {
        const lw = ctx.measureText(chItem).width;
        ctx.fillText(chItem, cursorX + lw / 2, ch * 0.54);
        cursorX += lw + spacing;
      }
    };

    drawText();
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        drawText();
        tex.needsUpdate = true;
      });
    }

    const geo = track(new THREE.PlaneGeometry(54, 13.5));
    const mat = track(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        fog: true,
        opacity: 0.96,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    // Placed behind the front peak (z = -38) so the central peak (z = -38 world) occludes its base!
    mesh.position.set(0, 12.6, -48);
    scene.add(mesh);
    return mesh;
  }

  const ceylonTitleMesh = createCeylonTitlePlane();

  // =========================================================================
  // 7. MULTI-DEPTH VOLUMETRIC-LOOKING 3D CLOUD & VALLEY MIST LAYERS
  // =========================================================================
  function createSoftCloudTexture() {
    const s = 256;
    const c = document.createElement('canvas');
    c.width = s;
    c.height = s;
    const ctx = c.getContext('2d');

    const puffs = [
      [128, 132, 86, 0.45],
      [82, 140, 62, 0.36],
      [176, 138, 64, 0.36],
      [108, 108, 58, 0.32],
      [152, 112, 54, 0.3],
    ];
    for (const [px, py, pr, pa] of puffs) {
      const grad = ctx.createRadialGradient(px, py - pr * 0.18, pr * 0.08, px, py, pr);
      grad.addColorStop(0, `rgba(255, 244, 224, ${pa})`);
      grad.addColorStop(0.55, `rgba(232, 206, 172, ${pa * 0.5})`);
      grad.addColorStop(1, 'rgba(214, 176, 130, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const cloudTex = createSoftCloudTexture();
  const cloudGeo = track(new THREE.PlaneGeometry(1, 1));
  const cloudSprites = [];

  const cloudConfigs = [
    // Valley floor mist curling between front ridge and water
    { count: 9, zMin: -28, zMax: -6, yMin: 1.5, yMax: 5.5, scaleMin: 18, scaleMax: 34, opacity: 0.34, speed: 0.45 },
    // Mid-ridge clouds drifting past CEYLON
    { count: 10, zMin: -58, zMax: -34, yMin: 11, yMax: 22, scaleMin: 26, scaleMax: 48, opacity: 0.44, speed: 0.32 },
    // High sunlit sky clouds
    { count: 8, zMin: -95, zMax: -65, yMin: 24, yMax: 38, scaleMin: 40, scaleMax: 68, opacity: 0.38, speed: 0.22 },
  ];

  cloudConfigs.forEach((cfg) => {
    for (let i = 0; i < cfg.count; i++) {
      const mat = track(
        new THREE.MeshBasicMaterial({
          map: cloudTex,
          transparent: true,
          opacity: cfg.opacity * (0.75 + Math.random() * 0.45),
          depthWrite: false,
          fog: true,
        })
      );
      const mesh = new THREE.Mesh(cloudGeo, mat);
      const sx = cfg.scaleMin + Math.random() * (cfg.scaleMax - cfg.scaleMin);
      mesh.scale.set(sx, sx * (0.46 + Math.random() * 0.14), 1);
      mesh.position.set(
        (Math.random() - 0.5) * 140,
        cfg.yMin + Math.random() * (cfg.yMax - cfg.yMin),
        cfg.zMin + Math.random() * (cfg.zMax - cfg.zMin)
      );
      scene.add(mesh);
      cloudSprites.push({
        mesh,
        speed: cfg.speed * (0.7 + Math.random() * 0.6),
        boundX: 82,
      });
    }
  });

  // =========================================================================
  // 8. SPLINE-ANIMATED ARTICULATED 3D SOARING BIRDS (CatmullRomCurve3)
  // =========================================================================
  function createArticulatedBird(scale, bodyHex, tipHex) {
    const bird = new THREE.Group();
    const bodyMat = track(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.58, metalness: 0.08 }));
    const wingMat = track(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.55, side: THREE.DoubleSide }));
    const tipMat = track(new THREE.MeshStandardMaterial({ color: tipHex, roughness: 0.5, side: THREE.DoubleSide }));
    const beakMat = track(new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.4 }));

    const torso = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 14, 10)), bodyMat);
    torso.scale.set(0.72, 0.66, 2.35);
    bird.add(torso);

    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 12, 10)), bodyMat);
    head.position.set(0, 0.09, 0.72);
    bird.add(head);

    const beak = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.24, 8)), beakMat);
    beak.rotation.x = Math.PI / 2 + 0.14;
    beak.position.set(0, 0.04, 0.96);
    bird.add(beak);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(-0.34, -0.78);
    tailShape.quadraticCurveTo(0, -0.94, 0.34, -0.78);
    tailShape.closePath();
    const tail = new THREE.Mesh(track(new THREE.ShapeGeometry(tailShape)), tipMat);
    tail.rotation.x = -Math.PI / 2 + 0.08;
    tail.position.set(0, 0.03, -0.62);
    bird.add(tail);

    function buildWing(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.17, 0.06, 0.14);

      const innerShape = new THREE.Shape();
      innerShape.moveTo(0, 0.22);
      innerShape.quadraticCurveTo(side * 0.65, 0.35, side * 1.18, 0.12);
      innerShape.lineTo(side * 1.12, -0.34);
      innerShape.quadraticCurveTo(side * 0.55, -0.45, 0, -0.26);
      innerShape.closePath();
      const innerMesh = new THREE.Mesh(track(new THREE.ShapeGeometry(innerShape)), wingMat);
      innerMesh.rotation.x = -Math.PI / 2;
      shoulder.add(innerMesh);

      const elbow = new THREE.Group();
      elbow.position.set(side * 1.14, 0, -0.08);

      const outerShape = new THREE.Shape();
      outerShape.moveTo(0, 0.2);
      outerShape.quadraticCurveTo(side * 0.7, 0.16, side * 1.28, -0.22);
      outerShape.quadraticCurveTo(side * 0.62, -0.36, 0, -0.24);
      outerShape.closePath();
      const outerMesh = new THREE.Mesh(track(new THREE.ShapeGeometry(outerShape)), tipMat);
      outerMesh.rotation.x = -Math.PI / 2;
      elbow.add(outerMesh);

      shoulder.add(elbow);
      return { shoulder, elbow };
    }

    const leftWing = buildWing(-1);
    const rightWing = buildWing(1);
    bird.add(leftWing.shoulder, rightWing.shoulder);
    bird.scale.setScalar(scale);
    return { group: bird, leftWing, rightWing };
  }

  const birdSpecs = [
    {
      scale: 0.92,
      body: 0xf4ead6,
      tip: 0x3b2a19,
      speed: 0.042,
      offset: 0.0,
      flapFreq: 4.0,
      curve: new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-15, 11.2, 6),
          new THREE.Vector3(-4, 13.4, -4),
          new THREE.Vector3(14, 12.0, -2),
          new THREE.Vector3(16, 9.8, 9),
          new THREE.Vector3(2, 10.6, 12),
          new THREE.Vector3(-14, 10.2, 11),
        ],
        true
      ),
    },
    {
      scale: 0.56,
      body: 0xe8dcc4,
      tip: 0x4b3621,
      speed: 0.034,
      offset: 0.35,
      flapFreq: 4.7,
      curve: new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-22, 15.5, -14),
          new THREE.Vector3(-5, 17.8, -24),
          new THREE.Vector3(18, 16.4, -18),
          new THREE.Vector3(12, 14.2, -6),
          new THREE.Vector3(-10, 14.8, -8),
        ],
        true
      ),
    },
    {
      scale: 0.42,
      body: 0xdccbb0,
      tip: 0x332415,
      speed: 0.028,
      offset: 0.68,
      flapFreq: 5.2,
      curve: new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(24, 18.0, -28),
          new THREE.Vector3(6, 20.2, -36),
          new THREE.Vector3(-20, 18.5, -30),
          new THREE.Vector3(-8, 16.8, -18),
          new THREE.Vector3(14, 17.2, -20),
        ],
        true
      ),
    },
  ];

  const birds = birdSpecs.map((spec) => {
    const b = createArticulatedBird(spec.scale, spec.body, spec.tip);
    scene.add(b.group);
    return { ...b, ...spec };
  });

  // =========================================================================
  // 9. WIND-SWAYING 3D FOREGROUND BOTANICAL FOLIAGE (TROPICAL FERNS)
  // =========================================================================
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(-0.35, 1.4, -0.08, 3.2);
  frondShape.quadraticCurveTo(0, 3.5, 0.08, 3.2);
  frondShape.quadraticCurveTo(0.35, 1.4, 0, 0);
  const frondGeo = track(new THREE.ShapeGeometry(frondShape, 10));
  const frondMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16291b,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );

  const foliageClusters = [];
  const clusterPositions = [
    [-10.5, 2.2, 18.2, 0.45],
    [-8.4, 1.6, 19.2, 0.25],
    [10.5, 2.1, 18.2, -0.45],
    [8.2, 1.5, 19.3, -0.25],
  ];

  clusterPositions.forEach(([cx, cy, cz, lean], ci) => {
    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);
    for (let k = 0; k < 5; k++) {
      const m = new THREE.Mesh(frondGeo, frondMat);
      m.rotation.z = lean + (k - 2) * 0.28;
      m.rotation.x = -0.22 - (k % 2) * 0.14;
      m.rotation.y = (k - 2) * 0.22;
      const sc = 0.85 + (k % 3) * 0.28;
      m.scale.setScalar(sc);
      cluster.add(m);
    }
    scene.add(cluster);
    foliageClusters.push({ group: cluster, phase: ci * 1.4, baseZ: lean });
  });

  // =========================================================================
  // 10. SUNLIT FLOATING DUST / POLLEN / EMBER PARTICLES (THREE.Points)
  // =========================================================================
  function createParticleTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 244, 210, 1)');
    g.addColorStop(0.45, 'rgba(225, 186, 105, 0.55)');
    g.addColorStop(1, 'rgba(225, 186, 105, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return track(new THREE.CanvasTexture(c));
  }

  const pCount = isMobile() ? 90 : 200;
  const pPositions = new Float32Array(pCount * 3);
  const pSpeeds = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 44;
    pPositions[i * 3 + 1] = Math.random() * 18 + 1;
    pPositions[i * 3 + 2] = Math.random() * 34 - 14;
    pSpeeds[i] = 0.35 + Math.random() * 0.85;
  }

  const pGeo = track(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = track(
    new THREE.PointsMaterial({
      map: createParticleTexture(),
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const dustPoints = new THREE.Points(pGeo, pMat);
  scene.add(dustPoints);

  // =========================================================================
  // 11. SMOOTH DAMPED CAMERA RIG (MOUSE + SCROLL + BREATHING) & LIFECYCLE
  // =========================================================================
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let scrollProgress = 0;
  let heroInView = true;

  const onMouseMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', onMouseMove, { passive: true });
  }

  // Sync camera forward push with GSAP ScrollTrigger (if present) or native scroll
  const updateScroll = () => {
    const h = window.innerHeight || 1;
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / h));
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const onResize = () => {
    const w = heroSection.clientWidth || window.innerWidth;
    const h = heroSection.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  };
  onResize();
  window.addEventListener('resize', onResize);

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      ([entry]) => {
        heroInView = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(heroSection);
  }

  const clock = new THREE.Clock();
  const tmpPos = new THREE.Vector3();
  const tmpAhead = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  let rafId = 0;

  const renderFrame = (t) => {
    // Smooth damped pointer & breathing camera rig
    smoothX += (pointerX - smoothX) * 0.045;
    smoothY += (pointerY - smoothY) * 0.045;

    const breatheX = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.45;
    const breatheY = reducedMotion ? 0 : Math.cos(t * 0.45) * 0.28;

    camera.position.x = baseCamPos.x + smoothX * 3.8 + breatheX;
    camera.position.y = baseCamPos.y - smoothY * 1.9 + breatheY - scrollProgress * 2.2;
    camera.position.z = baseCamPos.z - scrollProgress * 9.5;
    camera.lookAt(smoothX * 1.2, 8.6 - smoothY * 0.8 - scrollProgress * 2.6, -26);

    // Subtle CEYLON title tuck-sink behind the front mountain as user scrolls
    ceylonTitleMesh.position.y = 12.6 - scrollProgress * 4.8;

    // Gentle animated water ripples
    waterMat.bumpMap.offset.x = t * 0.018;
    waterMat.bumpMap.offset.y = t * 0.012;

    // Drift 3D cloud & valley mist layers
    for (const c of cloudSprites) {
      c.mesh.position.x += c.speed * 0.025;
      if (c.mesh.position.x > c.boundX) c.mesh.position.x = -c.boundX;
    }

    // Spline-animated 3D birds with realistic flapping, gliding & banking
    for (const b of birds) {
      const u = (t * b.speed + b.offset) % 1;
      const uAhead = (u + 0.006) % 1;
      b.curve.getPointAt(u, tmpPos);
      b.curve.getPointAt(uAhead, tmpAhead);
      b.curve.getTangentAt(u, tmpTan);

      b.group.position.copy(tmpPos);
      b.group.lookAt(tmpAhead);
      // Natural banking into turns
      b.group.rotation.z += -tmpTan.x * 0.42;

      const glide = Math.max(0.16, Math.sin(t * 0.42 + b.offset * 8.0) * 0.5 + 0.5);
      const flap = Math.sin(t * b.flapFreq + b.offset * 10.0) * 0.56 * glide;
      const tipLag = Math.sin(t * b.flapFreq + b.offset * 10.0 - 0.65) * 0.44 * glide;

      b.leftWing.shoulder.rotation.z = -flap - 0.12 * (1 - glide);
      b.leftWing.elbow.rotation.z = -tipLag;
      b.rightWing.shoulder.rotation.z = flap + 0.12 * (1 - glide);
      b.rightWing.elbow.rotation.z = tipLag;
    }

    // Gentle wind sway on 3D foreground tropical foliage
    for (const f of foliageClusters) {
      f.group.rotation.z = Math.sin(t * 1.15 + f.phase) * 0.045;
      f.group.rotation.x = Math.cos(t * 0.85 + f.phase) * 0.025;
    }

    // Floating sunlit dust & pollen motes
    const arr = dustPoints.geometry.attributes.position.array;
    for (let i = 0; i < pCount; i++) {
      arr[i * 3] += 0.008 * pSpeeds[i];
      arr[i * 3 + 1] += Math.sin(t * 0.7 + i) * 0.004;
      if (arr[i * 3] > 22) arr[i * 3] = -22;
    }
    dustPoints.geometry.attributes.position.needsUpdate = true;

    composer.render();
  };

  if (reducedMotion) {
    renderFrame(1.2);
  } else {
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!heroInView) return;
      renderFrame(clock.getElapsedTime());
    };
    rafId = requestAnimationFrame(animate);
  }

  // Clean WebGL resource disposal on page unload
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('scroll', updateScroll);
    window.removeEventListener('resize', onResize);
    if (io) io.disconnect();
    disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
    composer.dispose();
    renderer.dispose();
  });
})();
