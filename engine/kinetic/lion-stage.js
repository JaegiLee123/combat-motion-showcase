import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// African Male Lion (X+ Rank · 220 kg) 16-Bit Serengeti Golden-Hour Savanna Stage Renderer (720x405 -> crisp 2x 1440x810)
// Stages: savanna (Golden Serengeti acacia & kopje mesa), canyon (100-vs-1 bridge), paper (clean inspection), green (chroma)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './lion-rig.js?v=20261221_092647_codex';
import { paintLion, paintLionEcho } from './lion-art.js?v=20261221_092647_codex';
import { sampleLionPose } from './lion-motion.js?v=20261221_092647_codex';
import { drawLionWaterBackdrop, drawLionWaterForeground } from './lion-water.js?v=20261221_092647_codex';
import { drawLionSwipeBack, drawLionSwipeFront } from './lion-fx.js?v=20261221_092647_codex';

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

// Pre-bake iconic 16-bit Serengeti golden-hour sky, warm African sun, kopje mesa & flat-topped acacia trees!
function bakeSavannaSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Warm dusk-indigo to glowing golden-amber Serengeti sunset bands (high contrast behind dark-brown lion mane!)
  const bands = [
    [0,   30, '#2a2436'], [30,  62, '#4a3542'], [62,  94, '#7d4a3d'],
    [94, 128, '#b86c3e'], [128, 162, '#df994e'], [162, 198, '#f2c97c'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Huge glowing golden African savanna sun low on right horizon
  c.fillStyle = 'rgba(255, 224, 138, 0.24)';
  c.beginPath(); c.arc(368, 134, 48, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 238, 178, 0.45)';
  c.beginPath(); c.arc(368, 134, 28, 0, PI * 2); c.fill();
  c.fillStyle = '#fff6d4';
  c.beginPath(); c.arc(368, 134, 17, 0, PI * 2); c.fill();

  // Distant hazy Kilimanjaro / Serengeti rocky kopje mesas
  c.fillStyle = '#8b573d';
  c.beginPath();
  c.moveTo(0, 196); c.lineTo(36, 152); c.lineTo(106, 148); c.lineTo(148, 178);
  c.lineTo(240, 164); c.lineTo(306, 160); c.lineTo(354, 184);
  c.lineTo(420, 146); c.lineTo(480, 156); c.lineTo(480, 196); c.closePath();
  c.fill();

  // Midground rolling golden-ochre savanna hills
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 176 + sin(x * 0.018 + 0.6) * 6 + sin(x * 0.045) * 2.5;
    c.fillStyle = '#623c26';
    c.fillRect(x, floor(h), 2, 224 - floor(h));
  }

  // Iconic flat-topped African Acacia tree silhouettes framing left & right edges (center stays clean!)
  const drawAcacia = (tx, baseY, sc, col) => {
    c.fillStyle = col;
    const th = round(38 * sc);
    // Slightly crooked trunk & V-fork branches
    c.fillRect(tx - round(1.5 * sc), baseY - th, round(3 * sc), th);
    c.fillRect(tx - round(12 * sc), baseY - th - round(6 * sc), round(12 * sc), round(2 * sc));
    c.fillRect(tx, baseY - th - round(8 * sc), round(14 * sc), round(2 * sc));
    // Broad layered flat-topped canopy
    c.fillRect(tx - round(34 * sc), baseY - th - round(12 * sc), round(68 * sc), round(5 * sc));
    c.fillRect(tx - round(26 * sc), baseY - th - round(16 * sc), round(52 * sc), round(5 * sc));
    c.fillRect(tx - round(14 * sc), baseY - th - round(19 * sc), round(28 * sc), round(3 * sc));
  };
  drawAcacia(52,  194, 1.15, '#3b2216');
  drawAcacia(112, 192, 0.72, '#593420');
  drawAcacia(422, 194, 1.10, '#3b2216');
  drawAcacia(348, 190, 0.62, '#693d24');

  // Sun-baked savanna tall grass horizon strip blending into foreground earth
  c.fillStyle = '#8f5d2c'; c.fillRect(0, 194, LOGICAL_W, 32);
  c.fillStyle = '#b9823c'; c.fillRect(0, 194, LOGICAL_W, 10);
  c.fillStyle = '#d9a452'; c.fillRect(0, 194, LOGICAL_W, 3);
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

  // Sun-baked Serengeti red-ochre savanna soil & dry golden grass tufts!
  c.fillStyle = '#28170c'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#4e2e17'; c.fillRect(0, 0, W, 28);
  c.fillStyle = '#88562b'; c.fillRect(0, 0, W, 14);
  c.fillStyle = '#bd8642'; c.fillRect(0, 0, W, 7);
  c.fillStyle = '#e0b060'; c.fillRect(0, 0, W, 3);
  for (let i = 0; i < 160; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 42);
    const pw = 5 + floor(rnd(i * 19 + 1) * 16);
    c.fillStyle = py < 12 ? '#9c6832' : py < 24 ? '#633c1e' : '#351f10';
    c.fillRect(px, py, pw, 2);
  }
  // Dry golden Serengeti grass blades along horizon strip
  for (let i = 0; i < 84; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 4);
    c.fillStyle = i % 3 === 0 ? '#e6be6c' : '#a87734';
    c.fillRect(gx, 2 - gh, 1.5, gh);
  }
  return cv;
}

const savannaSky = bakeSavannaSky();
const savannaGround = bakeGroundStrip('savanna');
const canyonGround = bakeGroundStrip('canyon');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H); return;
  }
  if (stage === 'paper') {
    c.fillStyle = '#e4dfd4'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#cbc3b2'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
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

  // Default: Golden Serengeti Savanna + warm drifting sunlit dust motes!
  c.drawImage(savannaSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(savannaGround, -off, GROUND_Y - 2);
  c.drawImage(savannaGround, 512 - off, GROUND_Y - 2);

  c.fillStyle = 'rgba(255, 228, 162, 0.45)';
  for (let i = 0; i < 20; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.38 + rnd(i * 7) * 0.4) + scrollX * 0.35)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 20)) - round(f * 0.14)) % (GROUND_Y - 14) + (GROUND_Y - 14)) % (GROUND_Y - 14);
    c.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, 1);
  }
}

export function renderLionFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleLionPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'savanna';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawLionWaterBackdrop(lctx, rig, scrollX);
  }

  // Lightweight max-2 echoes ONLY on high-speed dashes/slashes (ZERO ghosts on 3D snap_turn!)
  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    const trails = rig.echo > 0.55
      ? [[4, 0.20], [2, 0.34]]
      : [[3, 0.24]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = sampleLionPose(sheet, f - lag, opts);
        paintLionEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.chalkBursts)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawLionSwipeBack(lctx, rig, sampleLionPose, sheet, f, opts, true);
  }

  paintLion(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawLionSwipeFront(lctx, rig, sampleLionPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawLionWaterForeground(lctx, rig, scrollX, opts.fx !== false);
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
  displayCtx.fillStyle = '#140d08';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 22 : 14);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 6 : 0);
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
