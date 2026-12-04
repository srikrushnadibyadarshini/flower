// GLSL Shaders for Cinematic 3D Particle Rose with High-Definition Petal Outlines

export const roseVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBloomProgress;    // 0.0 = bud, 1.0 = fully bloomed
  uniform float uDissolveProgress; // 0.0 = solid, 1.0 = exploded into stardust
  uniform float uAudioBass;
  uniform float uAudioTreble;
  uniform vec2  uMouse;
  uniform int   uColorTheme;       // 0: Crimson, 1: Velvet, 2: Amber, 3: Moonlit
  uniform float uPixelRatio;

  attribute vec3  aBudPosition;
  attribute vec3  aDissolvePosition;
  attribute vec3  aColor;
  attribute float aSize;
  attribute float aPetalIndex;
  attribute float aLayer;
  attribute float aIsEdge;        // 1.0 = perimeter rim highlight, 0.0 = interior
  attribute vec3  aRandom;

  varying vec3  vColor;
  varying float vAlpha;
  varying float vDistToCenter;
  varying float vLayer;
  varying float vIsEdge;

  void main() {
    vLayer = aLayer;
    vIsEdge = aIsEdge;
    
    // 1. STAGGERED BLOOM MORPHING
    // Outer petals unfold first, followed by middle, then innermost spiral
    float bloomDelay = (4.0 - aLayer) * 0.12;
    if (aLayer >= 4.0) bloomDelay = 0.0; // Stem & calyx already in place
    if (aLayer == 6.0) bloomDelay = 0.05; // Floating dust

    float layerBloom = clamp((uBloomProgress - bloomDelay) / 0.55, 0.0, 1.0);
    layerBloom = smoothstep(0.0, 1.0, layerBloom);

    // Interpolate between Bud and Bloomed positions
    vec3 currentPos = mix(aBudPosition, position, layerBloom);

    // 2. ORGANIC WIND & BREATHING SWAY
    float windFreq = uTime * 1.2 + aRandom.y * 3.14;
    float windSway = sin(windFreq) * 0.035 * (1.0 + currentPos.y * 0.2);
    currentPos.x += windSway;
    currentPos.z += cos(windFreq * 0.85) * 0.025;

    // 3. AUDIO REACTIVE PULSE
    if (aLayer < 4.0) {
      float heartbeat = uAudioBass * 0.16 * (1.0 - aLayer * 0.12);
      currentPos += normalize(vec3(currentPos.x, currentPos.y * 0.5, currentPos.z) + 0.001) * heartbeat;
      currentPos.y += sin(uTime * 8.0 + aPetalIndex) * (uAudioTreble * 0.05);
    } else if (aLayer == 6.0) {
      float dustSpin = uTime * 0.35 + aRandom.z * 6.28;
      currentPos.x += sin(dustSpin) * (0.15 + uAudioBass * 0.4);
      currentPos.z += cos(dustSpin) * (0.15 + uAudioBass * 0.4);
      currentPos.y += sin(uTime * 0.8 + aRandom.x * 6.28) * (0.2 + uAudioTreble * 0.5);
    }

    // 4. MOUSE PARALLAX DISPLACEMENT
    currentPos.x += uMouse.x * 0.22 * (1.0 + currentPos.y * 0.15);
    currentPos.y += uMouse.y * 0.22 * (1.0 + currentPos.y * 0.15);

    // 5. DISSOLVE STARDUST TRANSITION
    if (uDissolveProgress > 0.001) {
      float swirlAngle = uDissolveProgress * 4.5 * (1.0 + aRandom.x);
      mat2 swirlRot = mat2(cos(swirlAngle), -sin(swirlAngle), sin(swirlAngle), cos(swirlAngle));
      
      vec3 dissTarget = aDissolvePosition;
      dissTarget.xz = swirlRot * dissTarget.xz;
      dissTarget.y += sin(uTime * 2.0 + aRandom.y * 6.28) * 0.8;

      float dissSmooth = smoothstep(0.0, 1.0, uDissolveProgress);
      currentPos = mix(currentPos, dissTarget, dissSmooth);
    }

    // 6. COLOR THEME TRANSFORMS
    vec3 baseColor = aColor;

    if (uColorTheme == 1) {
      // Midnight Velvet (Deep violet, purple, magenta)
      if (aLayer < 4.0) {
        baseColor = vec3(baseColor.r * 0.60 + 0.12, baseColor.g * 0.08, baseColor.r * 0.82 + 0.22);
      }
    } else if (uColorTheme == 2) {
      // Enchanted Amber (Gilded golden rose, warm amber)
      if (aLayer < 4.0) {
        baseColor = vec3(baseColor.r * 1.08, baseColor.r * 0.70 + 0.05, baseColor.r * 0.10);
      }
    } else if (uColorTheme == 3) {
      // Moonlit Frost (Silver crystal with cyan-blue heart)
      if (aLayer < 4.0) {
        baseColor = vec3(baseColor.r * 0.45 + 0.38, baseColor.r * 0.60 + 0.42, baseColor.r * 0.88 + 0.35);
      }
    }

    // Dynamic shimmer/twinkle on petal rims
    float twinkle = sin(uTime * 3.8 + aRandom.z * 18.0) * 0.3 + 0.7;
    if (aIsEdge > 0.5) {
      // Petal rims shimmer subtly with audio treble
      baseColor *= (0.95 + twinkle * 0.35 + uAudioTreble * 0.45);
    } else {
      // Interior surface remains rich, deep, and velvety
      baseColor *= (0.85 + twinkle * 0.15);
    }

    vColor = baseColor;
    vDistToCenter = length(currentPos);

    // Calculate view position & perspective attenuation
    vec4 mvPosition = modelViewMatrix * vec4(currentPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // 7. POINT SIZE OPTIMIZATION FOR CRISP PETAL DEFINITION
    float sizeFactor = aSize * (105.0 / -mvPosition.z) * (uPixelRatio / 2.0);

    if (aLayer == 6.0) {
      // Ambient floating dust particles (soft bokeh)
      gl_PointSize = clamp(sizeFactor * 1.35 * (1.0 + uAudioTreble * 0.3), 1.5, 11.0);
    } else if (aIsEdge > 0.5) {
      // Perimeter rim particles: crisply defined luminous outline dots
      gl_PointSize = clamp(sizeFactor * (1.15 + uAudioTreble * 0.2), 1.8, 5.8);
    } else {
      // Petal interior surface dots: fine pinpoint velour texture
      gl_PointSize = clamp(sizeFactor * 0.85, 1.1, 4.0);
    }

    // Alpha fade for particles during bloom & dissolve
    float alpha = 0.95;
    if (aLayer == 6.0) {
      alpha = 0.75 + sin(uTime * 2.0 + aRandom.x * 6.28) * 0.25;
    } else if (aIsEdge > 0.5) {
      alpha = 0.98; // Edges are crisp and well-defined
    } else {
      alpha = 0.82; // Interiors stay slightly softer to create depth separation
    }
    vAlpha = alpha;
  }
`;

export const roseFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAudioTreble;

  varying vec3  vColor;
  varying float vAlpha;
  varying float vDistToCenter;
  varying float vLayer;
  varying float vIsEdge;

  void main() {
    // Distance from center of point sprite [0.0 to 0.5]
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);

    if (dist > 0.5) {
      discard;
    }

    // High-definition celestial particle falloff
    // Crisp outer edge + glowing luminous core
    float outerGlow = smoothstep(0.5, 0.04, dist);
    float innerCore = exp(-dist * 8.0);
    float particleShape = outerGlow * 0.65 + innerCore * 0.55;

    vec3 outColor = vColor;

    if (vIsEdge > 0.5) {
      // Edge rim particles: sparkling highlights that define the petal curves
      outColor = vColor * (0.95 + innerCore * 0.95);
    } else {
      // Surface particles: soft velvety dot texture
      outColor = vColor * (0.80 + innerCore * 0.50);
    }

    // Extra sparkle for ambient stardust
    if (vLayer == 6.0) {
      outColor += vec3(0.12, 0.09, 0.04) * (1.0 + uAudioTreble);
    }

    float finalAlpha = vAlpha * particleShape;
    gl_FragColor = vec4(outColor, finalAlpha);
  }
`;
