// Three.js scene for the hero: a dotted globe crossed by network lines, data packets that travel
// between its nodes, two orbit rings carrying the tech stack as code-style tags, and a faint </>
// core. HeroScene.jsx loads this module on demand once the page has loaded, so Three.js is never
// part of the initial JavaScript. Points and lines use small custom shaders with additive blending
// for a glow on the dark page: no lights, no textures except the tags, drawn once on a canvas.
// A mouse or pen can grab the globe and turn it in any direction (HeroScene.jsx wires the pointer).
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  LineSegments,
  PerspectiveCamera,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

const SETTINGS = {
  high: { points: 1400, ringPoints: 200, pulses: 22, maxPixelRatio: 2, antialias: true },
  low: { points: 650, ringPoints: 120, pulses: 12, maxPixelRatio: 1.5, antialias: false },
};

// Site colours as sRGB from 0 to 1.
const CORAL = [1, 0.42, 0.341]; // #ff6b57
const LIME = [0.831, 1, 0.227]; // #d4ff3a
const PALE = [0.94, 1, 0.78]; // a pale lime for the north pole

const RADIUS = 1.6;
const RING_A = 2.05;
const RING_B = 2.35;
// Far enough back that the outer ring stays inside the canvas's faded edge.
const CAMERA_Z = 9.5;
const BASE_TILT = 0.32;

// Fades whatever is on the far side of the globe, by its depth in view space (the camera looks down -z).
const FAR = -CAMERA_Z - 2;
const NEAR = -CAMERA_Z + 1.8;
const DEPTH_FADE = `smoothstep(${FAR.toFixed(2)}, ${NEAR.toFixed(2)}, mv.z)`;

// Each vertex carries a tone from 0 to 1; the palette turns it into a colour.
const PALETTE = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  vec3 tone(float t) {
    return t < 0.5 ? mix(uLow, uMid, t * 2.0) : mix(uMid, uHigh, t * 2.0 - 1.0);
  }
`;

const POINT_VERTEX = /* glsl */ `
  ${PALETTE}
  attribute float aTone;
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.7 + 0.3 * sin(uTime * (0.6 + aSeed * 1.4) + aSeed * 6.2832);
    vAlpha = mix(0.12, 1.0, ${DEPTH_FADE}) * twinkle;
    vColor = tone(aTone);
    gl_PointSize = uSize * uPixelRatio * (0.55 + 0.7 * aSeed) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const POINT_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float glow = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor, min(1.0, glow * glow * vAlpha));
  }
`;

const LINE_VERTEX = /* glsl */ `
  ${PALETTE}
  attribute float aTone;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vAlpha = mix(0.04, 1.0, ${DEPTH_FADE}) * uOpacity;
    vColor = tone(aTone);
    gl_Position = projectionMatrix * mv;
  }
`;

const LINE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

// Data packets: lime ones and a few coral ones (aWarm), each fading from its colour to a white core.
const PULSE_VERTEX = /* glsl */ `
  attribute float aAlpha;
  attribute float aWarm;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vWarm;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vAlpha = aAlpha * mix(0.15, 1.0, ${DEPTH_FADE});
    vWarm = aWarm;
    gl_PointSize = uSize * uPixelRatio / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const PULSE_FRAGMENT = /* glsl */ `
  uniform vec3 uPulse;
  uniform vec3 uWarm;
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float glow = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
    vec3 color = mix(mix(uPulse, uWarm, vWarm), vec3(1.0), glow * glow);
    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;

/** Evenly spread points on the globe (a Fibonacci lattice), toned from the south pole up. */
function globePoints(count) {
  const positions = new Float32Array(count * 3);
  const tones = new Float32Array(count);
  const seeds = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    positions[i * 3] = Math.cos(golden * i) * r * RADIUS;
    positions[i * 3 + 1] = y * RADIUS;
    positions[i * 3 + 2] = Math.sin(golden * i) * r * RADIUS;
    // Mostly lime, warming to coral only near the south pole.
    tones[i] = Math.pow((y + 1) / 2, 0.55);
    seeds[i] = Math.random();
  }
  return { positions, tones, seeds };
}

/** Small dots on a flat circle, toned between two values; the group around it sets the orbit's tilt. */
function ringPoints(count, radius, from, to) {
  const positions = new Float32Array(count * 3);
  const tones = new Float32Array(count);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    tones[i] = from + (to - from) * Math.abs(Math.sin(angle));
    seeds[i] = Math.random() * 0.6;
  }
  return { positions, tones, seeds };
}

/**
 * Links each point to some of its three nearest neighbours, dropping about half the links at
 * random so the lines read as a network rather than a mesh. Returns point index pairs.
 * O(n²) once at start-up: a few milliseconds.
 */
function networkEdges(positions, count) {
  const nearest = 3;
  const bestDistance = new Float64Array(nearest);
  const bestIndex = new Int32Array(nearest);
  const seen = new Set();
  const edges = [];
  for (let i = 0; i < count; i++) {
    bestDistance.fill(Infinity);
    bestIndex.fill(-1);
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    for (let j = 0; j < count; j++) {
      if (j === i) continue;
      const dx = positions[j * 3] - x;
      const dy = positions[j * 3 + 1] - y;
      const dz = positions[j * 3 + 2] - z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d >= bestDistance[nearest - 1]) continue;
      let slot = nearest - 1;
      while (slot > 0 && bestDistance[slot - 1] > d) {
        bestDistance[slot] = bestDistance[slot - 1];
        bestIndex[slot] = bestIndex[slot - 1];
        slot--;
      }
      bestDistance[slot] = d;
      bestIndex[slot] = j;
    }
    for (let slot = 0; slot < nearest; slot++) {
      const j = bestIndex[slot];
      if (j < 0 || Math.random() < 0.45) continue;
      const a = Math.min(i, j);
      const b = Math.max(i, j);
      if (seen.has(a * count + b)) continue;
      seen.add(a * count + b);
      edges.push(a, b);
    }
  }
  return edges;
}

function pointGeometry({ positions, tones, seeds }) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aTone", new BufferAttribute(tones, 1));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  return geometry;
}

function glowMaterial(vertexShader, fragmentShader, uniforms) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

/** A code-style tag ("● React.js") drawn once on a canvas: dark chip, lime outline, light text. */
function tagTexture(text) {
  const scale = 3; // drawn large so it stays sharp on high-density screens
  const fontSize = 15 * scale;
  const padX = 14 * scale;
  const dot = 5 * scale;
  const gap = 9 * scale;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = `600 ${fontSize}px ${MONO}`;
  const textWidth = Math.ceil(ctx.measureText(text).width);
  canvas.width = padX * 2 + dot * 2 + gap + textWidth;
  canvas.height = 34 * scale;
  const w = canvas.width;
  const h = canvas.height;
  const line = 2 * scale;
  const r = (h - line) / 2;
  ctx.beginPath();
  ctx.roundRect(line / 2, line / 2, w - line, h - line, r);
  ctx.fillStyle = "rgba(10, 10, 10, 0.82)";
  ctx.fill();
  ctx.lineWidth = line;
  ctx.strokeStyle = "rgba(212, 255, 58, 0.55)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(padX + dot, h / 2, dot, 0, Math.PI * 2);
  ctx.fillStyle = "#d4ff3a";
  ctx.fill();
  ctx.font = `600 ${fontSize}px ${MONO}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4f4f0";
  ctx.fillText(text, padX + dot * 2 + gap, h / 2 + scale);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: w / h };
}

/** The faint glyph at the globe's heart. */
function glyphTexture(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.font = `700 150px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(212, 255, 58, 0.9)";
  ctx.shadowBlur = 28;
  ctx.fillStyle = "#d4ff3a";
  ctx.fillText(text, 256, 136);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Builds the scene. Throws if the browser cannot create a WebGL context.
 * @param {{ canvas: HTMLCanvasElement, quality: "high" | "low", getScroll: () => number, tags?: string[] }} options
 */
export function createGlobeScene({ canvas, quality, getScroll, tags = [] }) {
  const settings = SETTINGS[quality];
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: settings.antialias,
    powerPreference: quality === "high" ? "high-performance" : "low-power",
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;
  camera.updateMatrixWorld();

  // tilt follows the pointer and scroll; drag holds the turns a mouse or pen gives the globe; spin
  // turns the globe on its axis. The orbit rings hang on tilt, so a drag turns the globe alone.
  const tilt = new Group();
  tilt.rotation.set(BASE_TILT, 0, -0.18);
  const drag = new Group();
  const spin = new Group();
  tilt.add(drag);
  drag.add(spin);
  scene.add(tilt);

  const palette = {
    uLow: { value: new Float32Array(CORAL) },
    uMid: { value: new Float32Array(LIME) },
    uHigh: { value: new Float32Array(PALE) },
  };

  // Globe dots and network lines.
  const globe = globePoints(settings.points);
  const edges = networkEdges(globe.positions, settings.points);
  const linePositions = new Float32Array(edges.length * 3);
  const lineTones = new Float32Array(edges.length);
  edges.forEach((point, k) => {
    linePositions.set(globe.positions.subarray(point * 3, point * 3 + 3), k * 3);
    lineTones[k] = globe.tones[point];
  });
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute("position", new BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute("aTone", new BufferAttribute(lineTones, 1));
  const globeGeometry = pointGeometry(globe);

  const pointMaterial = glowMaterial(POINT_VERTEX, POINT_FRAGMENT, {
    ...palette,
    uTime: { value: 0 },
    uSize: { value: 32 },
    uPixelRatio: { value: 1 },
  });
  const lineMaterial = glowMaterial(LINE_VERTEX, LINE_FRAGMENT, { ...palette, uOpacity: { value: 0.3 } });
  spin.add(new LineSegments(lineGeometry, lineMaterial), new Points(globeGeometry, pointMaterial));

  // Data packets: bright dots that hop from node to node along the network lines.
  const edgeCount = edges.length / 2;
  const pulseCount = edgeCount > 0 ? settings.pulses : 0;
  const pulsePositions = new Float32Array(pulseCount * 3);
  const pulseAlpha = new Float32Array(pulseCount);
  const pulseWarm = new Float32Array(pulseCount).map((_, p) => (p % 4 === 0 ? 1 : 0));
  const pulseEdge = new Int32Array(pulseCount);
  const pulseForward = new Uint8Array(pulseCount);
  const pulseProgress = new Float32Array(pulseCount);
  const pulseSpeed = new Float32Array(pulseCount);
  const pulseAge = new Float32Array(pulseCount);
  const pulseLife = new Float32Array(pulseCount);
  const linksOf = Array.from({ length: settings.points }, () => []);
  for (let e = 0; e < edgeCount; e++) {
    linksOf[edges[e * 2]].push(e);
    linksOf[edges[e * 2 + 1]].push(e);
  }

  const followLink = (p, fromNode) => {
    const links = linksOf[fromNode];
    const e = links.length > 0 ? links[(Math.random() * links.length) | 0] : (Math.random() * edgeCount) | 0;
    pulseEdge[p] = e;
    pulseForward[p] = edges[e * 2] === fromNode ? 1 : 0;
    pulseProgress[p] = 0;
  };

  const launch = (p, age) => {
    pulseEdge[p] = (Math.random() * edgeCount) | 0;
    pulseForward[p] = Math.random() < 0.5 ? 1 : 0;
    pulseProgress[p] = Math.random();
    pulseSpeed[p] = 1.2 + Math.random() * 1.6;
    pulseLife[p] = 3 + Math.random() * 3;
    pulseAge[p] = age;
  };
  for (let p = 0; p < pulseCount; p++) launch(p, Math.random() * 3);

  const pulseGeometry = new BufferGeometry();
  pulseGeometry.setAttribute("position", new BufferAttribute(pulsePositions, 3));
  pulseGeometry.setAttribute("aAlpha", new BufferAttribute(pulseAlpha, 1));
  pulseGeometry.setAttribute("aWarm", new BufferAttribute(pulseWarm, 1));
  const pulseMaterial = glowMaterial(PULSE_VERTEX, PULSE_FRAGMENT, {
    uPulse: { value: new Float32Array(LIME) },
    uWarm: { value: new Float32Array(CORAL) },
    uSize: { value: 56 },
    uPixelRatio: { value: 1 },
  });
  const pulses = new Points(pulseGeometry, pulseMaterial);
  // The pulses move every frame, so a bounding sphere measured once would go stale.
  pulses.frustumCulled = false;
  spin.add(pulses);

  const updatePulses = (dt) => {
    const p3 = globe.positions;
    for (let p = 0; p < pulseCount; p++) {
      pulseAge[p] += dt;
      if (pulseAge[p] >= pulseLife[p]) launch(p, 0);
      pulseProgress[p] += dt * pulseSpeed[p];
      if (pulseProgress[p] >= 1) {
        const e = pulseEdge[p];
        followLink(p, pulseForward[p] ? edges[e * 2 + 1] : edges[e * 2]);
      }
      const e = pulseEdge[p];
      const from = pulseForward[p] ? edges[e * 2] : edges[e * 2 + 1];
      const to = pulseForward[p] ? edges[e * 2 + 1] : edges[e * 2];
      const t = pulseProgress[p];
      for (let c = 0; c < 3; c++) {
        pulsePositions[p * 3 + c] = p3[from * 3 + c] + (p3[to * 3 + c] - p3[from * 3 + c]) * t;
      }
      pulseAlpha[p] = Math.sin((Math.PI * pulseAge[p]) / pulseLife[p]);
    }
    pulseGeometry.attributes.position.needsUpdate = true;
    pulseGeometry.attributes.aAlpha.needsUpdate = true;
  };
  updatePulses(0);

  // Orbit rings, each carrying two bright satellites round as it turns.
  const ringMaterial = glowMaterial(POINT_VERTEX, POINT_FRAGMENT, {
    ...palette,
    uTime: { value: 0 },
    uSize: { value: 36 },
    uPixelRatio: { value: 1 },
  });
  const satelliteGeometry = (radius, angles) => {
    const positions = angles.flatMap((angle) => [Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    geometry.setAttribute("aAlpha", new BufferAttribute(new Float32Array(angles.length).fill(0.9), 1));
    geometry.setAttribute("aWarm", new BufferAttribute(new Float32Array(angles.map((_, i) => i % 2)), 1));
    return geometry;
  };
  const ringAGeometry = pointGeometry(ringPoints(settings.ringPoints, RING_A, 0.55, 1));
  const ringBGeometry = pointGeometry(ringPoints(settings.ringPoints, RING_B, 0.1, 0.6));
  const satellitesAGeometry = satelliteGeometry(RING_A, [0.4, 3.6]);
  const satellitesBGeometry = satelliteGeometry(RING_B, [1.9, 5.2]);
  const ringA = new Points(ringAGeometry, ringMaterial);
  const ringB = new Points(ringBGeometry, ringMaterial);
  ringA.add(new Points(satellitesAGeometry, pulseMaterial));
  ringB.add(new Points(satellitesBGeometry, pulseMaterial));
  // "ZXY": each ring first leans toward the camera (x), then rolls on screen (z).
  const orbitA = new Group();
  orbitA.rotation.set(0.1, 0, -0.25, "ZXY");
  orbitA.add(ringA);
  const orbitB = new Group();
  orbitB.rotation.set(-0.62, 0, 0.55, "ZXY");
  orbitB.add(ringB);
  tilt.add(orbitA, orbitB);

  const geometries = [
    lineGeometry,
    globeGeometry,
    pulseGeometry,
    ringAGeometry,
    ringBGeometry,
    satellitesAGeometry,
    satellitesBGeometry,
  ];
  const materials = [pointMaterial, lineMaterial, pulseMaterial, ringMaterial];
  const textures = [];

  // The tech stack, as tags riding the two rings, spaced evenly between the satellites. They face
  // the camera and dim as they pass behind the globe.
  const TAG_HEIGHT = 0.2;
  let tagScale = 1;
  const tagSprites = tags.map((text, i) => {
    const { texture, aspect } = tagTexture(text);
    const material = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false });
    const sprite = new Sprite(material);
    sprite.renderOrder = 10;
    const onA = i % 2 === 0;
    const perRing = Math.ceil(tags.length / 2);
    const slot = Math.floor(i / 2);
    const angle = (slot / perRing) * Math.PI * 2 + (onA ? 1.2 : 0.2);
    const radius = onA ? RING_A : RING_B;
    sprite.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    (onA ? ringA : ringB).add(sprite);
    textures.push(texture);
    materials.push(material);
    return { sprite, aspect };
  });
  const sizeTags = () => {
    for (const { sprite, aspect } of tagSprites) sprite.scale.set(TAG_HEIGHT * tagScale * aspect, TAG_HEIGHT * tagScale, 1);
  };
  sizeTags();

  // A faint </> at the core, breathing slowly behind the network.
  const glyphMap = glyphTexture("</>");
  const glyphMaterial = new SpriteMaterial({
    map: glyphMap,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    opacity: 0.4,
  });
  const glyph = new Sprite(glyphMaterial);
  glyph.scale.set(1.5, 0.75, 1);
  glyph.renderOrder = -1;
  tilt.add(glyph);
  textures.push(glyphMap);
  materials.push(glyphMaterial);

  const worldPosition = new Vector3();
  const updateTags = () => {
    for (const { sprite } of tagSprites) {
      sprite.getWorldPosition(worldPosition).applyMatrix4(camera.matrixWorldInverse);
      const front = smoothstep(FAR + 0.6, NEAR - 0.4, worldPosition.z);
      sprite.material.opacity = 0.04 + 0.96 * front * front;
    }
  };

  let compiled = false;
  let disposed = false;
  let running = false; // frames are being drawn
  let wanted = false; // HeroScene asked for the animation
  let frameId = 0;
  let last = 0;
  let time = 0;
  let pointerX = 0;
  let pointerY = 0;
  let dragging = false;
  let pendingYaw = 0; // turns from pointer moves since the last frame
  let pendingPitch = 0;
  let yawSpeed = 0; // radians per second, kept after release so the globe coasts
  let pitchSpeed = 0;
  let spinRate = 1;

  // A turn about a screen axis becomes a turn about the same axis in tilt's frame, applied on the
  // parent side of the turns so far, so the globe follows the pointer however it is tilted.
  const axis = new Vector3();
  const turn = new Quaternion();
  const tiltInverse = new Quaternion();
  const turnGlobe = (yaw, pitch) => {
    if (!yaw && !pitch) return;
    tiltInverse.copy(tilt.quaternion).invert();
    axis.set(0, 1, 0).applyQuaternion(tiltInverse);
    drag.quaternion.premultiply(turn.setFromAxisAngle(axis, yaw));
    axis.set(1, 0, 0).applyQuaternion(tiltInverse);
    drag.quaternion.premultiply(turn.setFromAxisAngle(axis, pitch)).normalize();
  };
  const MAX_SPEED = 9;
  const clampSpeed = (speed) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
  const center = new Vector3();

  // Drawing before the shaders are compiled would compile them synchronously and block the page.
  const draw = () => {
    if (!compiled || disposed) return;
    updateTags();
    renderer.render(scene, camera);
  };

  const step = (dt) => {
    time += dt;
    const ease = 1 - Math.exp(-dt * 3);
    if (dragging) {
      // The speed follows the pointer, smoothed over a few frames, ready for the release.
      if (dt > 0) {
        yawSpeed += (clampSpeed(pendingYaw / dt) - yawSpeed) * 0.5;
        pitchSpeed += (clampSpeed(pendingPitch / dt) - pitchSpeed) * 0.5;
      }
      turnGlobe(pendingYaw, pendingPitch);
      pendingYaw = 0;
      pendingPitch = 0;
    } else if (yawSpeed || pitchSpeed) {
      turnGlobe(yawSpeed * dt, pitchSpeed * dt);
      const slow = Math.exp(-dt * 2.2);
      yawSpeed *= slow;
      pitchSpeed *= slow;
      if (Math.abs(yawSpeed) + Math.abs(pitchSpeed) < 0.002) yawSpeed = pitchSpeed = 0;
    }
    spinRate += ((dragging ? 0 : 1) - spinRate) * ease;
    spin.rotation.y += dt * 0.08 * spinRate;
    ringA.rotation.y += dt * 0.16;
    ringB.rotation.y -= dt * 0.11;
    const scroll = getScroll();
    tilt.rotation.x += (BASE_TILT + pointerY * 0.16 + scroll * 0.5 - tilt.rotation.x) * ease;
    tilt.rotation.y += (pointerX * 0.26 - tilt.rotation.y) * ease;
    // Sinks a little as the page scrolls, so it reads as further away than the text.
    tilt.position.y += (-scroll * 0.9 - tilt.position.y) * ease;
    glyphMaterial.opacity = 0.32 + 0.12 * Math.sin(time * 1.6);
    pointMaterial.uniforms.uTime.value = time;
    ringMaterial.uniforms.uTime.value = time;
    updatePulses(dt);
    draw();
  };

  const loop = (now) => {
    step(Math.min(0.05, Math.max(0, now - last) / 1000));
    last = now;
    frameId = requestAnimationFrame(loop);
  };

  const pause = () => {
    running = false;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const resume = () => {
    if (running || disposed || !wanted) return;
    running = true;
    last = performance.now();
    frameId = requestAnimationFrame(loop);
  };

  // Three.js keeps the scene's data and uploads it again if the browser restores a lost context.
  const onContextLost = () => pause();
  const onContextRestored = () => (wanted ? resume() : draw());
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  const ready = renderer.compileAsync(scene, camera).then(() => {
    compiled = true;
    draw();
  });

  const release = () => {
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    for (const texture of textures) texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return {
    /** Resolves once the shaders are compiled (in the background where the browser supports it). */
    ready,
    resize(width, height) {
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, settings.maxPixelRatio);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      for (const material of [pointMaterial, ringMaterial, pulseMaterial]) material.uniforms.uPixelRatio.value = ratio;
      // Tags keep a readable size on small canvases (phones), where the whole scene is smaller.
      tagScale = Math.min(1.7, Math.max(1, 620 / height));
      sizeTags();
      if (!running) draw();
    },
    /** Pointer position over the viewport, each axis from -1 to 1. */
    setPointer(x, y) {
      pointerX = x;
      pointerY = y;
    },
    /** Where the globe is drawn: its centre as fractions of the canvas's width and height, and its
     *  radius as a fraction of the canvas's height. */
    globeCircle() {
      camera.updateMatrixWorld();
      center.copy(tilt.position).project(camera);
      // The silhouette of a sphere seen in perspective is a little larger than its radius.
      const distance = CAMERA_Z - tilt.position.z;
      const angular = RADIUS / Math.sqrt(distance * distance - RADIUS * RADIUS);
      const r = angular / Math.tan((camera.fov * Math.PI) / 360) / 2;
      return { x: (center.x + 1) / 2, y: (1 - center.y) / 2, r };
    },
    /** While a drag holds the globe its own spin stops; on release it keeps turning and slows down. */
    setDragging(next) {
      dragging = next;
      pendingYaw = 0;
      pendingPitch = 0;
      // Grabbing a coasting globe stops it.
      if (next) yawSpeed = pitchSpeed = 0;
    },
    /** Turns the globe about the screen's vertical axis (yaw) and horizontal axis (pitch), in radians. */
    rotateBy(yaw, pitch) {
      if (running) {
        pendingYaw += yaw;
        pendingPitch += pitch;
      } else {
        // Still scenes (reduced motion) turn straight away, without coasting.
        turnGlobe(yaw, pitch);
        draw();
      }
    },
    start() {
      wanted = true;
      resume();
    },
    stop() {
      wanted = false;
      pause();
    },
    dispose() {
      disposed = true;
      wanted = false;
      pause();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      // Releasing mid-compile breaks Three.js's compile polling, so wait for it to finish.
      if (compiled) release();
      else ready.then(release, release);
    },
  };
}
