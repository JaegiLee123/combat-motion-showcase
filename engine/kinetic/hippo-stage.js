import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Hippopotamus (XXX Rank) 16-Bit Pixel Stage Renderer (480x270 logical -> 1440x810 crisp 3x)
// Stages: savanna (African riverbank), canyon (100-vs-1 bridge arena), paper (clean inspection), green (chroma)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './hippo-rig.js?v=20261221_092647_codex';
import { paintHippo, paintHippoEcho, getBreathLandmarks } from './hippo-art.js?v=20261221_092647_codex';
import { drawWaterBackdrop, drawWaterForeground } from './hippo-water.js?v=20261221_092647_codex';
import { sampleHippoPose } from './hippo-motion.js?v=20261221_092647_codex';

const { sin, cos, floor, round, PI, max, min } = Math;
const rnd = (i) => { const x = sin(i * 91.37 + 14.23) * 197313; return x - floor(x); };

// Native 720x405 pixel stage buffer (1.5x logical -> exact 2x integer upscale to 1440x810!)
// Keeps hippo pixels, scars, dual-nostril breath & mist droplets at razor-sharp 1:1 native pixel fidelity!
const STAGE_SCALE = 1.5;
const STAGE_W = round(LOGICAL_W * STAGE_SCALE); // 720
const STAGE_H = round(LOGICAL_H * STAGE_SCALE); // 405

const logicalCanvas = document.createElement('canvas');
logicalCanvas.width = STAGE_W;
logicalCanvas.height = STAGE_H;
const lctx = logicalCanvas.getContext('2d');
lctx.imageSmoothingEnabled = false;

// Pre-bake atmospheric 16-bit pixel riverbank & canyon backdrops once at 480x270
function bakeSavannaSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Stepped 16-bit African golden-teal riverbank sky
  const bands = [
    [0, 32, '#2d5c62'], [32, 64, '#44797a'], [64, 96, '#69998d'],
    [96, 128, '#9db99a'], [128, 156, '#d6cf9c'], [156, 184, '#f0d797'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }
  // Low sun halo
  c.fillStyle = 'rgba(255, 246, 206, 0.35)';
  c.beginPath(); c.arc(368, 124, 34, 0, PI * 2); c.fill();
  c.fillStyle = '#fff5cf';
  c.beginPath(); c.arc(368, 124, 16, 0, PI * 2); c.fill();

  // Distant savanna ridge & flat-top acacia silhouettes
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 152 + sin(x * 0.015) * 9 + sin(x * 0.043) * 4;
    c.fillStyle = '#6f8b7d';
    c.fillRect(x, floor(h), 2, 190 - floor(h));
  }
  // Acacia silhouettes
  for (const [ax, ay, sc] of [[68, 154, 1.0], [164, 158, 0.72], [312, 155, 0.85], [430, 152, 1.1]]) {
    c.fillStyle = '#435e54';
    c.fillRect(round(ax - 2 * sc), round(ay - 18 * sc), round(4 * sc), round(22 * sc));
    c.fillRect(round(ax - 22 * sc), round(ay - 22 * sc), round(44 * sc), round(6 * sc));
    c.fillRect(round(ax - 15 * sc), round(ay - 26 * sc), round(30 * sc), round(5 * sc));
  }

  // Shallow African river shimmer in mid-background (y=176..226, seamlessly meeting riverbank)
  c.fillStyle = '#386b72'; c.fillRect(0, 176, LOGICAL_W, 50);
  c.fillStyle = '#4e888a'; c.fillRect(0, 176, LOGICAL_W, 12);
  for (let i = 0; i < 42; i++) {
    const rx = floor(rnd(i * 7) * LOGICAL_W);
    const ry = 179 + floor(rnd(i * 13) * 28);
    const rw = 8 + floor(rnd(i * 19) * 24);
    c.fillStyle = ry < 189 ? '#f2df9e' : '#73adb0';
    c.fillRect(rx, ry, rw, 1);
  }
  // Distant riverbank reeds
  for (let i = 0; i < 65; i++) {
    const x = floor(rnd(i * 31) * LOGICAL_W);
    const h = 10 + floor(rnd(i * 17) * 18);
    c.fillStyle = i % 2 ? '#2c4c42' : '#3c634d';
    c.fillRect(x, 180 - h, 2, h);
  }
  return cv;
}

function bakeGroundStrip(style) {
  const W = 512, H = 64;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  if (style === 'canyon') {
    // 100-vs-1 broken stone terrace bridge ground (matches terrace.html palette)
    c.fillStyle = '#202d2b'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#536255'; c.fillRect(0, 0, W, 14);
    c.fillStyle = '#8b9379'; c.fillRect(0, 0, W, 5);
    c.fillStyle = '#bfc29f'; c.fillRect(0, 0, W, 2);
    for (let x = 0; x < W; x += 28) {
      c.fillStyle = '#263431'; c.fillRect(x, 0, 2, 16);
      c.fillStyle = '#3c4a42'; c.fillRect(x + 2, 14, 24, 18);
    }
    for (let i = 0; i < 90; i++) {
      const gx = floor(rnd(i * 11) * W);
      c.fillStyle = i % 3 ? '#6c8b57' : '#96ad68';
      c.fillRect(gx, 0, 3, 2);
    }
    return cv;
  }

  // Muddy sunlit savanna riverbank earth
  c.fillStyle = '#212b27'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#474337'; c.fillRect(0, 2, W, 24);
  c.fillStyle = '#7b684b'; c.fillRect(0, 0, W, 11);
  c.fillStyle = '#a88d60'; c.fillRect(0, 0, W, 5);
  c.fillStyle = '#d8bc82'; c.fillRect(0, 0, W, 2);
  // Cracked mud stones & riverbank grass tufts
  for (let i = 0; i < 160; i++) {
    const px = floor(rnd(i * 5) * W);
    const py = 4 + floor(rnd(i * 13) * 44);
    const pw = 3 + floor(rnd(i * 7) * 10);
    c.fillStyle = py < 14 ? '#63533c' : '#2e332c';
    c.fillRect(px, py, pw, 2);
  }
  for (let i = 0; i < 80; i++) {
    const gx = floor(rnd(i * 23) * W);
    c.fillStyle = i % 2 ? '#4d6f49' : '#7d9859';
    c.fillRect(gx, 0, 2, 3);
  }
  return cv;
}

function bakeCanyonSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const bands = [
    [0, 44, '#1b3134'], [44, 96, '#274646'], [96, 150, '#3a6158'], [150, 214, '#567c68'],
  ];
  for (const [y0, y1, col] of bands) { c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0); }
  // Ancient mossy jungle ruins & hanging vines
  for (const [x, w] of [[42, 26], [148, 18], [336, 30], [428, 22]]) {
    c.fillStyle = '#284540'; c.fillRect(x, 42, w, 174);
    c.fillStyle = '#3c6055'; c.fillRect(x + 2, 42, 4, 174);
  }
  for (let i = 0; i < 16; i++) {
    const vx = 18 + i * 31;
    const vl = 36 + floor(rnd(i * 19) * 84);
    c.fillStyle = '#233f39'; c.fillRect(vx, 0, 2, vl);
  }
  // Canyon river below bridge
  c.fillStyle = '#24484d'; c.fillRect(0, 232, LOGICAL_W, 38);
  return cv;
}

let cache = null;
function ensureCache() {
  if (cache) return cache;
  cache = {
    savannaSky: bakeSavannaSky(),
    savannaGnd: bakeGroundStrip('savanna'),
    canyonSky: bakeCanyonSky(),
    canyonGnd: bakeGroundStrip('canyon'),
  };
  return cache;
}

function drawBackdrop(c, stage, scrollX) {
  const bg = ensureCache();
  if (stage === 'paper') {
    c.fillStyle = '#eaece5'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#cfd6cf'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#8b9890'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
    const step = 30;
    const off = ((round(scrollX) % step) + step) % step;
    for (let x = -off; x < LOGICAL_W; x += step) {
      c.fillStyle = '#9aa69f'; c.fillRect(x, GROUND_Y, 1, 7);
    }
    return;
  }
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    return;
  }

  const sky = stage === 'canyon' ? bg.canyonSky : bg.savannaSky;
  const gnd = stage === 'canyon' ? bg.canyonGnd : bg.savannaGnd;
  c.drawImage(sky, 0, 0);

  // Seamless scrolling ground locked 1:1 to hippo world travel!
  const gw = gnd.width;
  const sx = ((round(scrollX) % gw) + gw) % gw;
  c.drawImage(gnd, -sx, GROUND_Y - 2);
  c.drawImage(gnd, gw - sx, GROUND_Y - 2);
}

// Render 1 frame onto the 1440x810 display canvas with crisp nearest-neighbor pixel upscale
export function renderHippoFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleHippoPose(sheet, f, opts);

  // Accumulate world ground scroll for moving gaits (walk / charge / trot / limp / decelerating drift)
  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  // Render onto native 720x405 pixel stage (exact 2x integer to 1440x810 display canvas!)
  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  drawBackdrop(lctx, opts.stage || 'savanna', scrollX);

  // Back-layer river surface for aquatic motions (skipped on pure chroma green)
  if (rig.water && opts.stage !== 'green') {
    drawWaterBackdrop(lctx, rig, scrollX);
  }

  // Subtle silhouette motion echo ONLY on 2D non-turn bursts (INVARIANT A6: ZERO echo on 2.5D yaw turnaround!)
  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 3 && (rig.yaw === null || rig.yaw === undefined)) {
    const prevRig = sampleHippoPose(sheet, f - 3, opts);
    paintHippoEcho(lctx, prevRig, rig.echo * 0.28);
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  }

  paintHippo(lctx, rig, opts);

  // Foreground translucent river surface + meniscus foam + breach splash curtains
  if (rig.water && opts.stage !== 'green') {
    drawWaterForeground(lctx, rig, getBreathLandmarks(rig), scrollX, opts.fx !== false);
  }

  // Subtle camera impact shake on 1,800 PSI bite chomp, seismic stomp, or heavy body collapse
  let shakeX = 0, shakeY = 0;
  if (opts.fx !== false && !opts.bones) {
    if (rig.shake) {
      shakeX = rig.shake.x || 0;
      shakeY = rig.shake.y || 0;
    } else if (rig.biteSnap > 0.55) {
      shakeX = (f % 2 === 0 ? 1 : -1) * 5;
      shakeY = (f % 3 === 0 ? 1 : -1) * 4;
    } else if (rig.hitFlash > 0.4) {
      shakeX = -5; shakeY = 2;
    }
  }

  const W = displayCtx.canvas.width;
  const H = displayCtx.canvas.height;
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.fillStyle = '#0d1517';
  displayCtx.fillRect(0, 0, W, H);

  // Optional Head-Zoom inspection camera OR dynamic cinematic camZoom (e.g. 41 front_charge!)
  const userZoom = opts.zoom || 1;
  const zoom = userZoom > 1.05 ? userZoom : (rig.camZoom || 1);
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const isAutoCam = userZoom <= 1.05;
    const focusX = isAutoCam ? (rig.cx + dir * 24) : (rawHeadX + dir * (zoom < 2.8 ? 36 : 24));
    const focusY = isAutoCam ? (rig.headSocket[1] + 6) : (rig.headSocket[1] + (zoom < 2.8 ? 8 : 0));
    const sw = STAGE_W / zoom;
    const sh = STAGE_H / zoom;
    const sx = clamp(focusX * STAGE_SCALE - sw * 0.5, 0, STAGE_W - sw);
    const sy = clamp(focusY * STAGE_SCALE - sh * 0.5, 0, STAGE_H - sh);
    if (opts.flip) {
      displayCtx.translate(W, 0);
      displayCtx.scale(-1, 1);
    }
    drawPixelView(displayCtx, logicalCanvas, sx, sy, sw, sh, W, H, shakeX, shakeY);
  } else {
    if (opts.flip) {
      displayCtx.translate(W, 0);
      displayCtx.scale(-1, 1);
    }
    drawPixelView(displayCtx, logicalCanvas, 0, 0, STAGE_W, STAGE_H, W, H, shakeX, shakeY);
  }
  displayCtx.restore();

  return rig;
}
