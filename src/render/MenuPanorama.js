/**
 * Procedural, pixel-art panorama for the title screen.
 *
 * Everything is drawn with rectangles at a tiny internal resolution and then
 * scaled up by CSS with `image-rendering: pixelated`, so the moving background
 * reads like a chunky in-game landscape instead of a smooth CSS gradient. The
 * drawing code is pure (no DOM access) which keeps it easy to regression test.
 */

export const PANORAMA_WIDTH = 480;
export const PANORAMA_HEIGHT = 270;
export const SCENE_DURATION = 9000;
export const SCENE_FADE = 1400;

export const PANORAMA_SCENES = [
  {
    name: 'равнина',
    skyTop: '#3d86c9',
    skyBottom: '#c6e6f2',
    sun: '#fff4b8',
    cloud: '#f4f7ef',
    hillFar: '#5b9a4e',
    hillNear: '#417e39',
    ground: '#69a748',
    groundDark: '#558c3a',
    feature: 'trees',
    leaf: '#2f6b2a',
    trunk: '#6b4a2b',
    water: '#3f7fb5',
  },
  {
    name: 'лес',
    skyTop: '#4a8fb5',
    skyBottom: '#cfe0d8',
    sun: '#fff1c0',
    cloud: '#eef3e6',
    hillFar: '#3c7248',
    hillNear: '#2c5c3a',
    ground: '#4d8a45',
    groundDark: '#3c7038',
    feature: 'forest',
    leaf: '#24552a',
    trunk: '#5b4028',
    water: '#386d91',
  },
  {
    name: 'пустыня',
    skyTop: '#e8a95f',
    skyBottom: '#f7ddb0',
    sun: '#fff0a1',
    cloud: '#f6e3c6',
    hillFar: '#d2a468',
    hillNear: '#bb8b55',
    ground: '#d9b877',
    groundDark: '#c39e60',
    feature: 'desert',
    leaf: '#4f8c4a',
    trunk: '#7a5a34',
    water: '#5aa0b8',
  },
  {
    name: 'заснеженная тайга',
    skyTop: '#587a9e',
    skyBottom: '#d9e6ed',
    sun: '#f4f7ff',
    cloud: '#ffffff',
    hillFar: '#9db4bd',
    hillNear: '#7f9aa5',
    ground: '#e8eef0',
    groundDark: '#c9d8dd',
    feature: 'pines',
    leaf: '#2f5b4b',
    trunk: '#5a4638',
    water: '#6f9cba',
  },
];

function parseHex(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixColor(a, b, t) {
  const ca = parseHex(a);
  const cb = parseHex(b);
  const amount = Math.max(0, Math.min(1, t));
  const channels = ca.map((value, i) => Math.round(value + (cb[i] - value) * amount));
  return `rgb(${channels[0]},${channels[1]},${channels[2]})`;
}

/** Tiny deterministic PRNG so every replay of a scene draws the same trees. */
function sceneRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Which two scenes are visible and how far the cross-fade has progressed. */
export function sceneAt(time) {
  const elapsed = Math.max(0, Number(time) || 0);
  const index = Math.floor(elapsed / SCENE_DURATION) % PANORAMA_SCENES.length;
  const local = elapsed % SCENE_DURATION;
  const fadeStart = SCENE_DURATION - SCENE_FADE;
  const blend = local > fadeStart ? (local - fadeStart) / SCENE_FADE : 0;
  return {
    index,
    next: (index + 1) % PANORAMA_SCENES.length,
    blend: Math.max(0, Math.min(1, blend)),
  };
}

function drawSky(ctx, scene, width, horizon) {
  const bands = 18;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = mixColor(scene.skyTop, scene.skyBottom, i / (bands - 1));
    const top = Math.floor((i * horizon) / bands);
    const bottom = Math.floor(((i + 1) * horizon) / bands);
    ctx.fillRect(0, top, width, bottom - top + 1);
  }
}

function drawSun(ctx, scene, time, width) {
  const x = Math.floor(width * 0.72 + Math.sin(time / 4200) * 5);
  ctx.fillStyle = scene.sun;
  ctx.globalAlpha *= 0.28;
  ctx.fillRect(x - 9, 14, 24, 24);
  ctx.globalAlpha /= 0.28;
  ctx.fillRect(x, 23, 12, 12);
}

function drawClouds(ctx, scene, time, width) {
  const baseAlpha = ctx.globalAlpha;
  ctx.globalAlpha = baseAlpha * 0.88;
  ctx.fillStyle = scene.cloud;
  for (let i = 0; i < 6; i++) {
    const drift = time * (0.004 + (i % 3) * 0.0016);
    const x = Math.floor(((i * 97 + drift) % (width + 130)) - 70);
    const y = 16 + ((i * 29) % 64);
    ctx.fillRect(x + 8, y, 34, 7);
    ctx.fillRect(x + 18, y - 7, 18, 7);
    ctx.fillRect(x, y + 7, 50, 6);
  }
  ctx.globalAlpha = baseAlpha;
}

function drawHills(ctx, scene, width, horizon, phase) {
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer === 0 ? scene.hillFar : scene.hillNear;
    const amplitude = layer === 0 ? 18 : 12;
    const offset = layer === 0 ? 0 : 8;
    for (let x = 0; x < width; x += 8) {
      const wave = Math.sin(x * 0.017 + phase + layer) * amplitude
        + Math.sin(x * 0.041 - phase * 0.7) * (amplitude / 2);
      const top = Math.floor(horizon - 20 - wave + offset);
      ctx.fillRect(x, top, 8, horizon - top + 1);
    }
  }
}

function drawGround(ctx, scene, width, height, horizon) {
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.fillStyle = scene.groundDark;
  for (let y = horizon + 6; y < height; y += 7) {
    ctx.fillRect(0, y, width, 1);
  }
}

function drawTree(ctx, scene, x, base, scale = 1) {
  const trunkW = Math.max(3, Math.round(4 * scale));
  const trunkH = Math.round(12 * scale);
  ctx.fillStyle = scene.trunk;
  ctx.fillRect(x, base - trunkH, trunkW, trunkH);
  ctx.fillStyle = scene.leaf;
  const leafW = Math.round(18 * scale);
  const leafH = Math.round(10 * scale);
  ctx.fillRect(x - Math.round(leafW / 3), base - trunkH - leafH, leafW, leafH);
  ctx.fillRect(x - Math.round(leafW / 5), base - trunkH - leafH * 2, Math.round(leafW * 0.7), leafH);
  ctx.fillRect(x, base - trunkH - leafH * 3, Math.round(leafW * 0.45), leafH);
}

function drawPine(ctx, scene, x, base, scale = 1) {
  ctx.fillStyle = scene.trunk;
  ctx.fillRect(x, base - 10, 4, 10);
  ctx.fillStyle = scene.leaf;
  for (let i = 0; i < 4; i++) {
    const width = Math.round((18 - i * 4) * scale);
    ctx.fillRect(x - Math.floor(width / 2), base - 12 - i * 8, width, 8);
  }
  ctx.fillStyle = scene.ground;
  ctx.fillRect(x - 4, base - 12 - 3 * 8 - 8, 8, 3);
}

function drawCactus(ctx, scene, x, base, scale = 1) {
  ctx.fillStyle = scene.leaf;
  ctx.fillRect(x, base - Math.round(20 * scale), Math.round(7 * scale), Math.round(20 * scale));
  ctx.fillRect(x - Math.round(7 * scale), base - Math.round(15 * scale), Math.round(7 * scale), Math.round(4 * scale));
  ctx.fillRect(x - Math.round(7 * scale), base - Math.round(18 * scale), Math.round(3 * scale), Math.round(8 * scale));
  ctx.fillRect(x + Math.round(7 * scale), base - Math.round(12 * scale), Math.round(6 * scale), Math.round(4 * scale));
  ctx.fillRect(x + Math.round(10 * scale), base - Math.round(16 * scale), Math.round(3 * scale), Math.round(8 * scale));
}

function drawFeatures(ctx, scene, width, height, horizon, seed) {
  const random = sceneRandom(seed);
  const count = scene.feature === 'forest' ? 9 : scene.feature === 'trees' ? 5 : 6;
  for (let i = 0; i < count; i++) {
    const depth = 0.12 + random() * 0.55;
    const x = Math.floor(10 + random() * (width - 30));
    const base = Math.floor(horizon + 6 + depth * (height - horizon));
    const scale = 0.55 + depth * 0.8;
    if (scene.feature === 'desert') drawCactus(ctx, scene, x, base, scale);
    else if (scene.feature === 'pines') drawPine(ctx, scene, x, base, scale);
    else drawTree(ctx, scene, x, base, scale);
  }
}

function drawScene(ctx, scene, time, width, height, seed) {
  const horizon = Math.floor(height * 0.6);
  drawSky(ctx, scene, width, horizon);
  drawSun(ctx, scene, time, width);
  drawClouds(ctx, scene, time, width);
  drawHills(ctx, scene, width, horizon, seed * 0.37);
  drawGround(ctx, scene, width, height, horizon);
  drawFeatures(ctx, scene, width, height, horizon, seed + 17);

  // A narrow river catches the light and breaks up the flat foreground.
  const riverY = Math.floor(height * 0.86);
  ctx.fillStyle = scene.water;
  ctx.globalAlpha *= 0.75;
  ctx.fillRect(0, riverY, width, height - riverY);
  ctx.globalAlpha /= 0.75;
  ctx.fillStyle = scene.skyBottom;
  for (let x = 0; x < width; x += 24) {
    ctx.fillRect(x + Math.floor(Math.sin(time / 700 + x) * 3), riverY + 4, 10, 1);
  }
}

/** Draw one frame of the slowly cross-fading four-biome title panorama. */
export function drawPanoramaFrame(
  ctx,
  time,
  width = PANORAMA_WIDTH,
  height = PANORAMA_HEIGHT,
) {
  if (!ctx) return;
  const baseAlpha = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1;
  ctx.globalAlpha = 1;
  const { index, next, blend } = sceneAt(time);
  drawScene(ctx, PANORAMA_SCENES[index], time, width, height, index * 101 + 3);
  if (blend > 0) {
    ctx.globalAlpha = blend;
    drawScene(ctx, PANORAMA_SCENES[next], time, width, height, next * 101 + 3);
  }
  ctx.globalAlpha = baseAlpha;
}

/** Small RAF driver used by the game; the drawing itself stays DOM-free. */
export class MenuPanorama {
  constructor(canvas) {
    this.canvas = canvas ?? null;
    this.ctx = this.canvas?.getContext?.('2d') ?? null;
    this.running = false;
    this.frameId = 0;
    this.startedAt = 0;
    this.tick = (now) => this.frame(now);
  }

  start() {
    if (!this.ctx || this.running) return;
    this.running = true;
    this.startedAt = globalThis.performance?.now?.() ?? Date.now();
    this.frameId = globalThis.requestAnimationFrame?.(this.tick) ?? 0;
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this.frameId) globalThis.cancelAnimationFrame?.(this.frameId);
    this.frameId = 0;
  }

  frame(now) {
    if (!this.running) return;
    const time = (now ?? Date.now()) - this.startedAt;
    drawPanoramaFrame(this.ctx, time, this.canvas.width, this.canvas.height);
    this.frameId = globalThis.requestAnimationFrame?.(this.tick) ?? 0;
  }
}
