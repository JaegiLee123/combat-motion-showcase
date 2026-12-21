import { drawPixelView } from '../face-sampling.js?v=20261221_092647_codex';
// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg) 16-Bit Korean Autumn Mountain Pine & Oak Ridge Stage Renderer
// Stages: mountain (Warm misty autumn sunrise behind dark charcoal boar -> RAZOR silhouette contrast!), canyon, paper, green

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './boar-rig.js?v=20261221_092647_codex';
import { paintBoar, paintBoarEcho } from './boar-art.js?v=20261221_092647_codex';
import { sampleBoarPose } from './boar-motion.js?v=20261221_092647_codex';
import { drawBoarWaterBackdrop, drawBoarWaterForeground } from './boar-water.js?v=20261221_092647_codex';
import { drawBoarSwipeBack, drawBoarSwipeFront } from './boar-fx.js?v=20261221_092647_codex';

const { sin, floor, round, PI } = Math;
const rnd = (i) => { const x = sin(i * 91.37 + 14.23) * 197313; return x - floor(x); };

const STAGE_SCALE = 1.5;
const STAGE_W = round(LOGICAL_W * STAGE_SCALE); // 720
const STAGE_H = round(LOGICAL_H * STAGE_SCALE); // 405

const logicalCanvas = document.createElement('canvas');
logicalCanvas.width = STAGE_W;
logicalCanvas.height = STAGE_H;
const lctx = logicalCanvas.getContext('2d');
lctx.imageSmoothingEnabled = false;

// Distinct Atmospheric Korean Autumn Mountain Mist Sunrise:
// Bright warm amber-mist sky behind the dark charcoal-umber giant wild boar so EVERY dorsal bristle & ivory tusk pops!
function bakeMountainSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  const bands = [
    [0,   28, '#283644'], [28,  58, '#415562'], [58,  90, '#6a7c7d'],
    [90, 124, '#9ea492'], [124, 158, '#cfa87e'], [158, 198, '#e3be8d'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Pale autumn mountain mist sun glow on upper-left ridge (backlights boar crest cleanly!)
  c.fillStyle = 'rgba(255, 240, 206, 0.22)';
  c.beginPath(); c.arc(96, 108, 44, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 248, 224, 0.42)';
  c.beginPath(); c.arc(96, 108, 22, 0, PI * 2); c.fill();
  c.fillStyle = '#fff9e6';
  c.beginPath(); c.arc(96, 108, 12, 0, PI * 2); c.fill();

  // Far misty Korean granite mountain ridge (Baekdudaegan silhouette)
  c.fillStyle = '#797f79';
  c.beginPath();
  c.moveTo(0, 198); c.lineTo(48, 146); c.lineTo(114, 160); c.lineTo(186, 138);
  c.lineTo(254, 158); c.lineTo(328, 134); c.lineTo(404, 152);
  c.lineTo(458, 136); c.lineTo(480, 148); c.lineTo(480, 198); c.closePath();
  c.fill();

  // Midground warm autumn mist veil (keeps center background bright & clean behind dark boar!)
  c.fillStyle = 'rgba(232, 206, 168, 0.34)';
  c.fillRect(0, 144, LOGICAL_W, 56);

  // Mid-distance forested autumn hills
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 176 + sin(x * 0.018 + 0.6) * 6 + sin(x * 0.048) * 3;
    c.fillStyle = '#5c5446';
    c.fillRect(x, floor(h), 2, 224 - floor(h));
  }

  // Iconic gnarled Korean red pine (소나무) & autumn oak framing far-left and far-right edges ONLY!
  const drawPine = (px, baseY, sc, col) => {
    c.fillStyle = col;
    c.fillRect(px - 3 * sc, baseY - 62 * sc, 6 * sc, 62 * sc);
    const canopies = [
      [px - 22 * sc, baseY - 64 * sc, 44 * sc, 9 * sc],
      [px - 16 * sc, baseY - 72 * sc, 34 * sc, 8 * sc],
      [px - 26 * sc, baseY - 48 * sc, 28 * sc, 7 * sc],
      [px +  2 * sc, baseY - 52 * sc, 24 * sc, 7 * sc],
    ];
    for (const [cx, cy, cw, ch] of canopies) c.fillRect(cx, cy, cw, ch);
  };
  drawPine(34,  198, 1.15, '#2b2a22');
  drawPine(74,  196, 0.72, '#433e32');
  drawPine(446, 198, 1.18, '#2b2a22');
  drawPine(408, 196, 0.74, '#433e32');

  // Mossy granite boulder & autumn bracken shelf along lower horizon
  c.fillStyle = '#6c5a44'; c.fillRect(0, 196, LOGICAL_W, 28);
  c.fillStyle = '#8b7354'; c.fillRect(0, 196, LOGICAL_W, 7);
  c.fillStyle = '#b4946c'; c.fillRect(0, 196, LOGICAL_W, 2);
  return cv;
}

function bakeGroundStrip(style) {
  const W = 512, H = 64;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  if (style === 'canyon') {
    c.fillStyle = '#202d2b'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#536255'; c.fillRect(0, 0, W, 14);
    c.fillStyle = '#8b9379'; c.fillRect(0, 0, W, 5);
    c.fillStyle = '#bfc29f'; c.fillRect(0, 0, W, 2);
    for (let x = 0; x < W; x += 28) {
      c.fillStyle = '#263431'; c.fillRect(x, 0, 2, 16);
      c.fillStyle = '#3c4a42'; c.fillRect(x + 2, 14, 24, 18);
    }
    return cv;
  }

  // Packed Korean mountain trail loam + pale granite pebbles + fallen russet oak leaves (high-contrast hoof reference!)
  c.fillStyle = '#1b1410'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#36281e'; c.fillRect(0, 0, W, 28);
  c.fillStyle = '#5c4632'; c.fillRect(0, 0, W, 14);
  c.fillStyle = '#886c4c'; c.fillRect(0, 0, W, 7);
  c.fillStyle = '#b29268'; c.fillRect(0, 0, W, 3);
  for (let i = 0; i < 160; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 42);
    const pw = 5 + floor(rnd(i * 19 + 1) * 16);
    c.fillStyle = py < 12 ? '#6e563e' : py < 24 ? '#483626' : '#261b14';
    c.fillRect(px, py, pw, 2);
  }
  // Distinct pale granite trail stones & autumn leaves so zero-moonwalk hoof footing reads crystal clear!
  for (let i = 0; i < 28; i++) {
    const sx = floor(rnd(i * 41 + 11) * W);
    const sy = 5 + floor(rnd(i * 17 + 7) * 10);
    c.fillStyle = i % 3 === 0 ? '#c8bca6' : (i % 3 === 1 ? '#b66936' : '#7a6856');
    c.fillRect(sx, sy, 4, 2);
  }
  for (let i = 0; i < 68; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 4);
    c.fillStyle = i % 3 === 0 ? '#b67d42' : '#6c6838';
    c.fillRect(gx, 2 - gh, 1.5, gh);
  }
  return cv;
}

const mountainSky = bakeMountainSky();
const mountainGround = bakeGroundStrip('mountain');
const canyonGround = bakeGroundStrip('canyon');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H); return;
  }
  if (stage === 'paper') {
    c.fillStyle = '#e6e1d6'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#cdc5b4'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#928a7b'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
    return;
  }
  if (stage === 'canyon') {
    const bands = [
      [0, 38, '#1b2b33'], [38, 76, '#2e454d'], [76, 114, '#4c676c'],
      [114, 152, '#7c928e'], [152, 186, '#b5b8a4'], [186, 224, '#6d7b74'],
    ];
    for (const [y0, y1, col] of bands) { c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0); }
    const off = ((round(scrollX) % 512) + 512) % 512;
    c.drawImage(canyonGround, -off, GROUND_Y - 2);
    c.drawImage(canyonGround, 512 - off, GROUND_Y - 2);
    return;
  }

  c.drawImage(mountainSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(mountainGround, -off, GROUND_Y - 2);
  c.drawImage(mountainGround, 512 - off, GROUND_Y - 2);

  // Subtle drifting autumn oak leaves & mountain pollen motes
  for (let i = 0; i < 14; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.42 + rnd(i * 7) * 0.38) + scrollX * 0.35)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 22)) + round(f * 0.22 + sin(f * 0.06 + i) * 3)) % (GROUND_Y - 14) + (GROUND_Y - 14)) % (GROUND_Y - 14);
    c.fillStyle = i % 3 === 0 ? 'rgba(196, 116, 54, 0.58)' : 'rgba(248, 228, 192, 0.38)';
    c.fillRect(sx, sy, i % 3 === 0 ? 2 : 1, 1);
  }
}

export function renderBoarFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleBoarPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'mountain';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawBoarWaterBackdrop(lctx, rig, scrollX);
  }

  // True world-shifted 5-layer streaked bullet afterimage trail on explosive Makhachev-style launches (ZERO 8-leg bug on runs!)
  if (opts.fx !== false && !opts.bones && rig.echo > 0.25 && f >= 1 && (rig.yaw === null || rig.yaw === undefined)) {
    const layers = rig.echo > 0.85
      ? [[6, 0.11, 6.4], [4.5, 0.16, 6.2], [3, 0.23, 6.0], [2, 0.31, 5.8], [1, 0.40, 5.5]]
      : [[5, 0.14, 5.2], [3, 0.24, 5.0], [1.5, 0.34, 4.8]];
    for (const [lag, mult, spread] of layers) {
      if (f >= lag) {
        const prevRig = sampleBoarPose(sheet, f - lag, opts);
        const prevSc = (prevRig.scrollX !== null && prevRig.scrollX !== undefined) ? prevRig.scrollX + baseLapScroll : scrollX;
        const shiftX = (prevSc - scrollX) - spread * lag;
        paintBoarEcho(lctx, prevRig, rig.echo * mult, shiftX);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.chalkBursts)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawBoarSwipeBack(lctx, rig, sampleBoarPose, sheet, f, opts, true);
  }

  paintBoar(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.apexFlash)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawBoarSwipeFront(lctx, rig, sampleBoarPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawBoarWaterForeground(lctx, rig, scrollX, opts.fx !== false);
  }

  let shakeX = 0, shakeY = 0;
  if (opts.fx !== false && !opts.bones) {
    if (rig.shake) {
      shakeX = rig.shake.x || 0; shakeY = rig.shake.y || 0;
    } else if (rig.biteSnap > 0.55) {
      shakeX = (f % 2 === 0 ? 1 : -1) * 4; shakeY = (f % 3 === 0 ? 1 : -1) * 3;
    } else if (rig.hitFlash > 0.4) {
      shakeX = -5; shakeY = 2;
    }
  }

  const W = displayCtx.canvas.width;
  const H = displayCtx.canvas.height;
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.fillStyle = '#14110f';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 20 : 12);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 4 : 0);
    const sw = STAGE_W / zoom;
    const sh = STAGE_H / zoom;
    const sx = clamp(focusX * STAGE_SCALE - sw * 0.5, 0, STAGE_W - sw);
    const sy = clamp(focusY * STAGE_SCALE - sh * 0.5, 0, STAGE_H - sh);
    if (opts.flip) { displayCtx.translate(W, 0); displayCtx.scale(-1, 1); }
    drawPixelView(displayCtx, logicalCanvas, sx, sy, sw, sh, W, H, shakeX, shakeY);
  } else {
    if (opts.flip) { displayCtx.translate(W, 0); displayCtx.scale(-1, 1); }
    drawPixelView(displayCtx, logicalCanvas, 0, 0, STAGE_W, STAGE_H, W, H, shakeX, shakeY);
  }
  displayCtx.restore();

  return rig;
}
