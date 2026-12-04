import * as THREE from 'three';

/**
 * Procedural 3D Particle Rose Generator with Enhanced Petal Clarity & Layering
 * 
 * Artistic Style:
 * - Thousands of luminous pinpoint particles (no solid meshes, 100% dot particles).
 * - Every petal has a clearly defined curved shape with dedicated perimeter rim highlights.
 * - Layered spiral whorls (heart core, inner cup, mid flare, outer reflexed petals).
 * - Rich color variations: deep velvety crimson, glowing ruby, and soft scarlet with rose-gold edge specks.
 * - Controlled central density to prevent excessive glare while maintaining depth.
 * - Stem, leaves, and ambient drifting stardust preserved.
 */
export function generateRoseParticles() {
  const positions = [];         // Bloomed target positions
  const budPositions = [];      // Bud / closed state positions
  const dissolvePositions = [];   // Exploded stardust positions
  const colors = [];            // Particle colors
  const sizes = [];             // Particle sizes
  const petalIndices = [];      // Petal ID
  const layers = [];            // 0: core, 1: inner, 2: mid, 3: outer, 4: stem, 5: leaves, 6: dust
  const isEdges = [];           // 1.0 for perimeter rim highlights, 0.0 for interior
  const randoms = [];           // Random seed for harmonic twinkling

  // Color Swatches
  const colVelvetCrimson = new THREE.Color(0x220106); // Dark base
  const colDeepGarnet    = new THREE.Color(0x4a030e); // Petal base
  const colRichRuby      = new THREE.Color(0x8a0518); // Mid body
  const colLuminousRuby  = new THREE.Color(0xbc0b27); // Upper body
  const colSoftScarlet   = new THREE.Color(0xe6223b); // Petal edge & face
  const colBrightScarlet = new THREE.Color(0xff3355); // Edge rim highlight
  const colRoseGlow      = new THREE.Color(0xff6b8b); // Fine edge sparkle
  const colGoldApex      = new THREE.Color(0xffc048); // Golden apex tip accent

  const colStemDark   = new THREE.Color(0x0a2213);
  const colStemMid    = new THREE.Color(0x134724);
  const colLeafBright = new THREE.Color(0x256e3b);
  const colLeafVein   = new THREE.Color(0x409b58);

  const colGoldDust  = new THREE.Color(0xffd166);
  const colRubyDust  = new THREE.Color(0xff4d6d);
  const colWhiteDust = new THREE.Color(0xfff5f7);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 deg

  // ==========================================
  // 1. PETAL LAYER CONFIGURATION
  // ==========================================
  // 5 Distinct Overlapping Layers:
  // Layer 0: Spiraling Heart Core (4 petals, tight spiral vortex, low density to avoid bright clump)
  // Layer 1: Inner Cup Whorl (5 petals, overlapping spiral)
  // Layer 2: Mid-Inner Blooming Whorl (6 petals, outward cup curvature)
  // Layer 3: Mid-Outer Grand Whorl (7 petals, spreading flare with ruffled lateral wings)
  // Layer 4: Outermost Reflexed Petals (8 petals, wide arched petals recurving downwards)
  const petalLayers = [
    {
      layerId: 0,
      count: 4,
      radiusBase: 0.10,
      heightOffset: 0.08,
      tiltBud: 0.04,
      tiltBloom: 0.16,
      curlStrength: 1.9,
      petalWidth: 0.30,
      petalLen: 0.82,
      rimPoints: 120,
      surfacePoints: 160,
      cupDepth: 0.35,
      reflexAmount: 0.08
    },
    {
      layerId: 1,
      count: 5,
      radiusBase: 0.22,
      heightOffset: 0.02,
      tiltBud: 0.09,
      tiltBloom: 0.38,
      curlStrength: 1.5,
      petalWidth: 0.52,
      petalLen: 1.10,
      rimPoints: 180,
      surfacePoints: 240,
      cupDepth: 0.38,
      reflexAmount: 0.15
    },
    {
      layerId: 2,
      count: 6,
      radiusBase: 0.40,
      heightOffset: -0.06,
      tiltBud: 0.16,
      tiltBloom: 0.68,
      curlStrength: 1.2,
      petalWidth: 0.74,
      petalLen: 1.38,
      rimPoints: 240,
      surfacePoints: 340,
      cupDepth: 0.42,
      reflexAmount: 0.26
    },
    {
      layerId: 3,
      count: 7,
      radiusBase: 0.60,
      heightOffset: -0.16,
      tiltBud: 0.24,
      tiltBloom: 0.98,
      curlStrength: 0.95,
      petalWidth: 0.96,
      petalLen: 1.62,
      rimPoints: 300,
      surfacePoints: 440,
      cupDepth: 0.45,
      reflexAmount: 0.42
    },
    {
      layerId: 4,
      count: 8,
      radiusBase: 0.82,
      heightOffset: -0.28,
      tiltBud: 0.32,
      tiltBloom: 1.32,
      curlStrength: 0.75,
      petalWidth: 1.22,
      petalLen: 1.85,
      rimPoints: 360,
      surfacePoints: 560,
      cupDepth: 0.48,
      reflexAmount: 0.65
    }
  ];

  let petalGlobalIndex = 0;

  petalLayers.forEach((layerCfg) => {
    for (let p = 0; p < layerCfg.count; p++) {
      // Golden ratio angle with gentle spiral elevation
      const petalAngle = (petalGlobalIndex * goldenAngle) + (p * 0.08);
      const cosA = Math.cos(petalAngle);
      const sinA = Math.sin(petalAngle);

      // Helper function to calculate 3D position on petal surface
      const calculatePetalPoint = (u, v, isRim) => {
        // u in [0, 1] from petal base to petal tip
        // v in [-1, 1] across petal width

        // Organic egg-shaped petal envelope: narrows at base, wide in upper third, rounded apex
        const widthEnvelope = Math.sin(Math.pow(u, 0.75) * Math.PI) * layerCfg.petalWidth;
        const localX = v * widthEnvelope;

        // Realistic edge ruffles (wavy petal margins)
        const ruffle = Math.sin(v * 7.5 + u * 3.5) * 0.05 * u;

        // Curvature:
        // Base is cylindrical / cupped: localZ ~ v^2 * curlStrength
        // Tip reflex: outer margin curls outwards/downwards
        const cup = (v * v) * layerCfg.curlStrength * (1.0 - u * 0.55) * layerCfg.cupDepth;
        const reflex = Math.pow(u, 2.2) * layerCfg.reflexAmount;
        const localZ = cup - reflex;

        const localY = u * layerCfg.petalLen + layerCfg.heightOffset + ruffle;

        // Bloom Transform (tilted outward around petal base)
        const tilt = layerCfg.tiltBloom;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        const bloomedLocalY = localY * cosT - localZ * sinT;
        const bloomedLocalZ = localY * sinT + localZ * cosT + layerCfg.radiusBase;

        const bloomX = localX * cosA - bloomedLocalZ * sinA;
        const bloomY = bloomedLocalY + 0.35; // Center blossom nicely
        const bloomZ = localX * sinA + bloomedLocalZ * cosA;

        // Bud Transform (tightly wrapped around vertical core)
        const budTilt = layerCfg.tiltBud;
        const cosBT = Math.cos(budTilt);
        const sinBT = Math.sin(budTilt);
        const budLocalRadius = layerCfg.radiusBase * 0.22 + (1.0 - u) * 0.08;
        const budLocalY = localY * 0.85 * cosBT - localZ * 0.25 * sinBT - 0.12;
        const budLocalZ = localY * sinBT + localZ * 0.25 * cosBT + budLocalRadius;

        const budX = (localX * 0.4) * cosA - budLocalZ * sinA;
        const budY = budLocalY + 0.15;
        const budZ = (localX * 0.4) * sinA + budLocalZ * cosA;

        // Dissolve Transform (swirling cosmic dispersion)
        const dist = 3.2 + Math.random() * 5.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI;
        const dissX = Math.cos(phi) * Math.cos(theta) * dist;
        const dissY = Math.sin(phi) * dist + (Math.random() - 0.5) * 1.5;
        const dissZ = Math.cos(phi) * Math.sin(theta) * dist;

        // Color Calculation:
        // Core/base is deep velvety crimson/garnet (never washes out)
        // Mid-petal is glowing ruby
        // Rim edge has luminous scarlet & soft pink-gold highlights
        let pColor = new THREE.Color();

        if (isRim) {
          // Perimeter edge points: clear, crisp, radiant highlights!
          if (u < 0.35) {
            pColor.lerpColors(colRichRuby, colSoftScarlet, u / 0.35);
          } else if (u < 0.85) {
            pColor.lerpColors(colSoftScarlet, colBrightScarlet, (u - 0.35) / 0.5);
          } else {
            // Apex tip: delicate luminous rose & gold specks
            pColor.lerpColors(colBrightScarlet, colRoseGlow, (u - 0.85) / 0.15);
            if (Math.abs(v) < 0.35 && Math.random() > 0.4) {
              pColor.lerp(colGoldApex, 0.65);
            }
          }
        } else {
          // Interior surface points: rich velvety depth, soft gradient
          if (layerCfg.layerId === 0) {
            // Center heart petals: deeper crimson to avoid central glare
            pColor.lerpColors(colVelvetCrimson, colDeepGarnet, u * 0.8);
          } else if (u < 0.3) {
            pColor.lerpColors(colVelvetCrimson, colDeepGarnet, u / 0.3);
          } else if (u < 0.7) {
            pColor.lerpColors(colDeepGarnet, colRichRuby, (u - 0.3) / 0.4);
          } else {
            pColor.lerpColors(colRichRuby, colLuminousRuby, (u - 0.7) / 0.3);
          }
        }

        // Slight natural variance between adjacent petals for depth distinction
        const petalShade = 1.0 - (petalGlobalIndex % 3) * 0.06;
        pColor.multiplyScalar(petalShade);

        // Particle Size:
        // Rim particles are slightly larger and sharper to define petal contours clearly
        const pSize = isRim
          ? 2.2 + Math.random() * 1.6
          : 1.4 + Math.random() * 1.4;

        positions.push(bloomX, bloomY, bloomZ);
        budPositions.push(budX, budY, budZ);
        dissolvePositions.push(dissX, dissY, dissZ);
        colors.push(pColor.r, pColor.g, pColor.b);
        sizes.push(pSize);
        petalIndices.push(petalGlobalIndex);
        layers.push(layerCfg.layerId);
        isEdges.push(isRim ? 1.0 : 0.0);
        randoms.push(Math.random(), Math.random(), Math.random());
      };

      // A) Generate PERIMETER RIM PARTICLES (Crisp outline of petal shape)
      // Left rim (u from 0 to 1, v = -1) -> Top arch (v from -1 to 1, u = 1) -> Right rim (u from 1 to 0, v = 1)
      const rimPts = layerCfg.rimPoints;
      for (let r = 0; r < rimPts; r++) {
        const t = r / rimPts; // Parameter around perimeter [0, 1]
        let u, v;

        if (t < 0.38) {
          // Left boundary edge: u goes 0 -> 1, v = -1
          const seg = t / 0.38;
          u = seg;
          v = -1.0 + (Math.random() - 0.5) * 0.06;
        } else if (t < 0.62) {
          // Top curved ruffled apex rim: u = 1, v goes -1 -> +1
          const seg = (t - 0.38) / 0.24;
          u = 1.0 - (Math.random() * 0.07);
          v = -1.0 + seg * 2.0;
        } else {
          // Right boundary edge: u goes 1 -> 0, v = +1
          const seg = (t - 0.62) / 0.38;
          u = 1.0 - seg;
          v = 1.0 + (Math.random() - 0.5) * 0.06;
        }

        calculatePetalPoint(u, v, true);
      }

      // B) Generate INTERIOR PETAL SURFACE PARTICLES (Soft velvet fill with curved striations)
      const surfPts = layerCfg.surfacePoints;
      // Use stratified concentric arch sampling for elegant dot rows
      for (let s = 0; s < surfPts; s++) {
        // Natural distribution: fewer particles at the crowded base, more spread across the body
        const u = 0.05 + Math.pow(Math.random(), 0.75) * 0.90;
        // Keep interior points safely inside the perimeter (|v| < 0.88)
        const vMargin = 0.88;
        const v = (Math.random() * 2 - 1) * vMargin;

        calculatePetalPoint(u, v, false);
      }

      petalGlobalIndex++;
    }
  });

  // ==========================================
  // 2. CALYX / SEPALS (5 green pointed sepals at flower base)
  // ==========================================
  const sepalCount = 5;
  const sepalPts = 320;
  for (let s = 0; s < sepalCount; s++) {
    const sepalAngle = (s * Math.PI * 2) / sepalCount + 0.3;
    const cosS = Math.cos(sepalAngle);
    const sinS = Math.sin(sepalAngle);

    for (let i = 0; i < sepalPts; i++) {
      const u = Math.random();
      const v = (Math.random() * 2 - 1) * (1.0 - u);

      const localX = v * 0.22;
      const localY = -u * 0.75 - 0.05;
      const localZ = 0.32 + Math.sin(u * Math.PI * 0.8) * 0.35 * (1.0 - u * 0.3);

      const bloomX = localX * cosS - localZ * sinS;
      const bloomY = localY + 0.25;
      const bloomZ = localX * sinS + localZ * cosS;

      const budZ = 0.22 + u * 0.15;
      const budX = (localX * 0.7) * cosS - budZ * sinS;
      const budY = (u * 0.7 - 0.2) + 0.1;
      const budZ_world = (localX * 0.7) * sinS + budZ * cosS;

      const dist = 3.0 + Math.random() * 4.0;
      const theta = Math.random() * Math.PI * 2;
      const dissX = Math.cos(theta) * dist;
      const dissY = -1.0 - Math.random() * 3.0;
      const dissZ = Math.sin(theta) * dist;

      const isSepalEdge = Math.abs(v) > (1.0 - u) * 0.8;
      const sColor = new THREE.Color().lerpColors(
        colStemDark,
        isSepalEdge ? colLeafBright : colStemMid,
        u
      );

      positions.push(bloomX, bloomY, bloomZ);
      budPositions.push(budX, budY, budZ_world);
      dissolvePositions.push(dissX, dissY, dissZ);
      colors.push(sColor.r, sColor.g, sColor.b);
      sizes.push(1.5 + Math.random() * 1.6);
      petalIndices.push(99);
      layers.push(4);
      isEdges.push(isSepalEdge ? 1.0 : 0.0);
      randoms.push(Math.random(), Math.random(), Math.random());
    }
  }

  // ==========================================
  // 3. STEM & THORNS (~4,000 points)
  // ==========================================
  const stemPts = 3800;
  for (let i = 0; i < stemPts; i++) {
    const t = Math.random();
    const y = 0.20 - t * 3.6;

    // Graceful organic S-curve
    const stemCurveX = Math.sin(t * Math.PI * 1.2) * 0.18 + Math.sin(t * 7.0) * 0.015;
    const stemCurveZ = Math.cos(t * Math.PI * 0.9) * 0.14;

    const radius = 0.075 - t * 0.015;
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * radius;

    let x = stemCurveX + Math.cos(angle) * r;
    let z = stemCurveZ + Math.sin(angle) * r;

    // 5 thorns
    const thornHeights = [0.25, 0.45, 0.62, 0.78, 0.90];
    let isThorn = false;
    for (let th = 0; th < thornHeights.length; th++) {
      if (Math.abs(t - thornHeights[th]) < 0.025 && Math.random() > 0.45) {
        const thornAngle = th * 2.399;
        const thornLen = (1.0 - Math.abs(t - thornHeights[th]) / 0.025) * 0.22;
        x += Math.cos(thornAngle) * thornLen;
        z += Math.sin(thornAngle) * thornLen;
        isThorn = true;
        break;
      }
    }

    let stColor = new THREE.Color().lerpColors(
      colStemDark,
      colStemMid,
      Math.sin(t * 12.0) * 0.5 + 0.5
    );
    if (isThorn) {
      stColor.lerp(colVelvetCrimson, 0.65);
    }

    const dist = 2.5 + Math.random() * 5.0;
    const thAngle = Math.random() * Math.PI * 2;

    positions.push(x, y, z);
    budPositions.push(x * 0.85, y, z * 0.85);
    dissolvePositions.push(Math.cos(thAngle) * dist, y + (Math.random() - 0.5) * 2.0, Math.sin(thAngle) * dist);
    colors.push(stColor.r, stColor.g, stColor.b);
    sizes.push(1.3 + Math.random() * 1.6);
    petalIndices.push(100);
    layers.push(4);
    isEdges.push(0.0);
    randoms.push(Math.random(), Math.random(), Math.random());
  }

  // ==========================================
  // 4. LEAVES (~5,000 points for 2 compound leaves)
  // ==========================================
  const leafConfigs = [
    { attachY: -0.85, angle: 0.8, tilt: 0.35, size: 0.95 },
    { attachY: -1.75, angle: 3.6, tilt: 0.45, size: 1.15 }
  ];

  leafConfigs.forEach((lcfg) => {
    const leaflets = [
      { offsetU: 0.75, offsetX: 0.0, scale: 1.0, rot: 0.0 },
      { offsetU: 0.45, offsetX: -0.32, scale: 0.75, rot: -0.55 },
      { offsetU: 0.45, offsetX: 0.32, scale: 0.75, rot: 0.55 },
    ];

    leaflets.forEach((lf) => {
      const pts = 850;
      for (let i = 0; i < pts; i++) {
        const u = Math.pow(Math.random(), 0.9);
        const serration = Math.sin(u * 28.0) * 0.06 * u;
        const baseWidth = Math.sin(u * Math.PI) * (0.38 + serration) * lf.scale;
        const v = (Math.random() * 2 - 1) * baseWidth;

        const arch = -Math.sin(u * Math.PI * 0.8) * 0.28 * lcfg.size;
        const veinFold = Math.abs(v) * 0.18;

        const lx = (lf.offsetX + v) * lcfg.size;
        const ly = arch - veinFold;
        const lz = (lf.offsetU + u * 0.6) * lcfg.size;

        const cosA = Math.cos(lcfg.angle + lf.rot);
        const sinA = Math.sin(lcfg.angle + lf.rot);

        const cosT = Math.cos(lcfg.tilt);
        const sinT = Math.sin(lcfg.tilt);

        const rotatedY = ly * cosT - lz * sinT + lcfg.attachY;
        const rotatedZ = ly * sinT + lz * cosT;

        const leafX = lx * cosA - rotatedZ * sinA;
        const leafY = rotatedY;
        const leafZ = lx * sinA + rotatedZ * cosA;

        let lfColor = new THREE.Color().lerpColors(colStemMid, colLeafBright, u * 0.7 + 0.2);
        const isVein = Math.abs(v) < 0.035;
        if (isVein) {
          lfColor.lerp(colLeafVein, 0.85);
        }

        const isLeafMargin = Math.abs(v) > baseWidth * 0.85;

        const dist = 3.0 + Math.random() * 5.0;
        const theta = Math.random() * Math.PI * 2;

        positions.push(leafX, leafY, leafZ);
        budPositions.push(leafX * 0.35, leafY, leafZ * 0.35);
        dissolvePositions.push(Math.cos(theta) * dist, leafY + (Math.random() - 0.5) * 2.0, Math.sin(theta) * dist);
        colors.push(lfColor.r, lfColor.g, lfColor.b);
        sizes.push(1.4 + Math.random() * 1.6);
        petalIndices.push(101);
        layers.push(5);
        isEdges.push(isLeafMargin || isVein ? 1.0 : 0.0);
        randoms.push(Math.random(), Math.random(), Math.random());
      }
    });
  });

  // ==========================================
  // 5. AMBIENT FLOATING DUST & FIREFLIES (~3,500 points)
  // ==========================================
  const dustPts = 3500;
  for (let i = 0; i < dustPts; i++) {
    const radius = 1.0 + Math.pow(Math.random(), 0.65) * 4.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI * 1.2;

    const x = Math.cos(phi) * Math.cos(theta) * radius;
    const y = Math.sin(phi) * radius + 0.2;
    const z = Math.cos(phi) * Math.sin(theta) * radius;

    const dissX = x * 1.8 + (Math.random() - 0.5) * 3.0;
    const dissY = y * 1.8 + (Math.random() - 0.5) * 3.0;
    const dissZ = z * 1.8 + (Math.random() - 0.5) * 3.0;

    let dColor = new THREE.Color();
    const type = Math.random();
    if (type < 0.45) {
      dColor.copy(colGoldDust);
    } else if (type < 0.8) {
      dColor.copy(colRubyDust);
    } else {
      dColor.copy(colWhiteDust);
    }

    positions.push(x, y, z);
    budPositions.push(x * 0.3, y * 0.3, z * 0.3);
    dissolvePositions.push(dissX, dissY, dissZ);
    colors.push(dColor.r, dColor.g, dColor.b);
    sizes.push(1.2 + Math.random() * 3.0);
    petalIndices.push(102);
    layers.push(6);
    isEdges.push(0.0);
    randoms.push(Math.random(), Math.random(), Math.random());
  }

  // Buffer Geometry
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aBudPosition', new THREE.Float32BufferAttribute(budPositions, 3));
  geometry.setAttribute('aDissolvePosition', new THREE.Float32BufferAttribute(dissolvePositions, 3));
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('aPetalIndex', new THREE.Float32BufferAttribute(petalIndices, 1));
  geometry.setAttribute('aLayer', new THREE.Float32BufferAttribute(layers, 1));
  geometry.setAttribute('aIsEdge', new THREE.Float32BufferAttribute(isEdges, 1));
  geometry.setAttribute('aRandom', new THREE.Float32BufferAttribute(randoms, 3));

  return geometry;
}
