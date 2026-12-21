import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Polar Bear (XX Rank · 500 kg) High-Contrast 16-Bit Arctic Aurora & Sea-Ice Stage Renderer (720x405 -> crisp 2x 1440x810)
// CRITICAL CONTRAST DESIGN:
//   Luminous creamy-ivory Polar Bear fur pops razor-sharply against deep midnight sapphire-teal Arctic twilight sky
//   with glowing emerald-cyan Aurora Borealis curtains & fractured slate-blue glacier pack-ice ground (NEVER washed-out white!)
// Stages: arctic (북극 오로라 해빙), twilight (북극 빙벽 황혼), paper (중간 슬레이트 검수지), green (크로마키)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './polarbear-rig.js?v=20261221_092647_codex';
import { paintPolarBear, paintPolarBearEcho } from './polarbear-art.js?v=20261221_092647_codex';
import { samplePolarBearPose } from './polarbear-motion.js?v=20261221_092647_codex';
import { drawPolarBearSwipeBack, drawPolarBearSwipeFront } from './polarbear-fx.js?v=20261221_092647_codex';
import { drawPolarBearWaterBackdrop, drawPolarBearWaterForeground } from './polarbear-water.js?v=20261221_092647_codex';

const { sin, cos, floor, round, PI } = Math;
const rnd = (i) => { const x = sin(i * 91.37 + 14.23) * 197313; return x - floor(x); };

const STAGE_SCALE = 1.5;
const STAGE_W = round(LOGICAL_W * STAGE_SCALE); // 720
const STAGE_H = round(LOGICAL_H * STAGE_SCALE); // 405

const logicalCanvas = document.createElement('canvas');
logicalCanvas.width = STAGE_W;
logicalCanvas.height = STAGE_H;
const lctx = logicalCanvas.getContext('2d');
lctx.imageSmoothingEnabled = false;

// Pre-bake deep sapphire-indigo Arctic twilight sky + shimmering emerald-cyan Aurora Borealis + distant midnight glaciers!
function bakeArcticSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Deep high-contrast twilight sky behind the luminous white-ivory Polar Bear!
  const bands = [
    [0,   32, '#091322'],
    [32,  68, '#0f1f36'],
    [68, 108, '#172e4c'],
    [108, 150, '#204064'],
    [150, 192, '#2b5177'],
    [192, 224, '#366085'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Subtle twinkling crisp Arctic stars in upper midnight band
  for (let i = 0; i < 42; i++) {
    const sx = floor(rnd(i * 19 + 5) * LOGICAL_W);
    const sy = 4 + floor(rnd(i * 23 + 11) * 76);
    c.fillStyle = i % 3 === 0 ? 'rgba(218, 244, 255, 0.72)' : 'rgba(164, 206, 236, 0.44)';
    c.fillRect(sx, sy, 1, 1);
  }

  // Iconic 16-bit emerald-teal-violet Aurora Borealis ribbon high above the bear's head!
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const wave1 = 44 + sin(x * 0.015 + 0.5) * 16 + sin(x * 0.042) * 5;
    const wave2 = 60 + sin(x * 0.011 + 2.2) * 12;
    const h1 = 18 + sin(x * 0.025) * 8;
    const intensity = 0.45 + 0.55 * Math.max(0, sin(x * 0.018 - 0.6));
    c.fillStyle = `rgba(56, 226, 178, ${(0.18 * intensity).toFixed(3)})`;
    c.fillRect(x, floor(wave1 - h1 * 0.6), 2, floor(h1));
    c.fillStyle = `rgba(98, 248, 224, ${(0.24 * intensity).toFixed(3)})`;
    c.fillRect(x, floor(wave1 - 2), 2, 5);
    c.fillStyle = `rgba(116, 148, 255, ${(0.10 * intensity).toFixed(3)})`;
    c.fillRect(x, floor(wave2 - 10), 2, 12);
  }

  // Distant dark-blue jagged Arctic glacier peaks & floating tabular icebergs (gives crisp foreground contrast!)
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const ridgeFar = 166 + sin(x * 0.014 + 0.4) * 14 + Math.abs(sin(x * 0.032 + 1.1)) * -14;
    c.fillStyle = '#18304a';
    c.fillRect(x, floor(ridgeFar), 2, 224 - floor(ridgeFar));
  }
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const ridgeNear = 184 + sin(x * 0.021 + 2.0) * 9 + Math.abs(sin(x * 0.046)) * -8;
    c.fillStyle = '#234261';
    c.fillRect(x, floor(ridgeNear), 2, 224 - floor(ridgeNear));
    // Cool moonlight highlight edge on sunlit left slopes
    if (cos(x * 0.021 + 2.0) < -0.15) {
      c.fillStyle = 'rgba(148, 206, 240, 0.34)';
      c.fillRect(x, floor(ridgeNear), 2, 2);
    }
  }

  // Dark Arctic open-water lead along horizon line (y = 202..224)
  c.fillStyle = '#11253a'; c.fillRect(0, 202, LOGICAL_W, 24);
  c.fillStyle = '#1b3854'; c.fillRect(0, 202, LOGICAL_W, 7);
  c.fillStyle = 'rgba(130, 198, 232, 0.35)'; c.fillRect(0, 202, LOGICAL_W, 1);
  return cv;
}

function bakeTwilightSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  // Arctic sunset violet-indigo twilight (warm amber horizon band + deep indigo upper sky -> massive white-bear contrast!)
  const bands = [
    [0,   36, '#15192e'],
    [36,  74, '#242947'],
    [74, 114, '#3a3b5c'],
    [114, 154, '#5a4d68'],
    [154, 190, '#7c5d6b'],
    [190, 224, '#43526b'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 172 + sin(x * 0.017 + 0.9) * 14 + sin(x * 0.041) * 6;
    c.fillStyle = '#25324a';
    c.fillRect(x, floor(h), 2, 224 - floor(h));
  }
  return cv;
}

function bakeSeaIceGround(style) {
  const W = 512, H = 64;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Textured glacier-blue fractured Arctic pack-ice slab (medium-dark blue-slate so white paws & snow billows POP!)
  const deepCol = style === 'twilight' ? '#131d2c' : '#102235';
  const wallCol = style === 'twilight' ? '#273850' : '#24415c';
  const slabCol = style === 'twilight' ? '#465d78' : '#426885';
  const topCol  = style === 'twilight' ? '#6d87a4' : '#6a94b2';
  const rimCol  = style === 'twilight' ? '#9cb6d0' : '#9cc6e0';

  c.fillStyle = deepCol; c.fillRect(0, 0, W, H);
  c.fillStyle = wallCol; c.fillRect(0, 0, W, 30);
  c.fillStyle = slabCol; c.fillRect(0, 0, W, 16);
  c.fillStyle = topCol;  c.fillRect(0, 0, W, 6);
  c.fillStyle = rimCol;  c.fillRect(0, 0, W, 2);

  // Geometric fractured ice facets & pressure-ridge seams scrolling cleanly with travel!
  for (let i = 0; i < 120; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 40);
    const pw = 6 + floor(rnd(i * 19 + 1) * 18);
    c.fillStyle = py < 12 ? '#59819e' : py < 26 ? '#1b354e' : '#0b1928';
    c.fillRect(px, py, pw, 2);
  }
  for (let x = 0; x < W; x += 32) {
    c.fillStyle = 'rgba(14, 30, 48, 0.55)';
    c.fillRect(x, 0, 2, 18);
    c.fillStyle = 'rgba(176, 224, 248, 0.36)';
    c.fillRect(x + 2, 2, 1, 12);
  }
  return cv;
}

const arcticSky = bakeArcticSky();
const twilightSky = bakeTwilightSky();
const arcticGround = bakeSeaIceGround('arctic');
const twilightGround = bakeSeaIceGround('twilight');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H); return;
  }
  if (stage === 'paper') {
    // Neutral mid-cool studio inspection paper (razor contrast for BOTH creamy-white fur AND #161e2b dark ink!)
    c.fillStyle = '#5a6e82'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#425364'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#253240'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
    return;
  }

  const sky = stage === 'twilight' ? twilightSky : arcticSky;
  const gnd = stage === 'twilight' ? twilightGround : arcticGround;
  c.drawImage(sky, 0, 0);

  // Subtle animated aurora shimmer wave in arctic mode
  if (stage !== 'twilight') {
    c.save();
    for (let k = 0; k < 4; k++) {
      const ax = ((k * 130 + round(f * 0.35)) % (LOGICAL_W + 80)) - 40;
      const ay = 34 + sin(f * 0.03 + k * 1.4) * 8;
      c.fillStyle = 'rgba(104, 250, 220, 0.08)';
      c.fillRect(ax, round(ay), 38, 12);
    }
    c.restore();
  }

  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(gnd, -off, GROUND_Y - 2);
  c.drawImage(gnd, 512 - off, GROUND_Y - 2);

  // Gently drifting crisp Arctic snow crystals (subtle, never obscuring character!)
  c.fillStyle = 'rgba(224, 246, 255, 0.52)';
  for (let i = 0; i < 20; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.40 + rnd(i * 7) * 0.45) + scrollX * 0.38)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 12)) + round(f * (0.22 + rnd(i * 11) * 0.25))) % (GROUND_Y - 6));
    c.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, 1);
  }
}

export function renderPolarBearFrame(displayCtx, sheet, f, opts = {}) {
  const rig = samplePolarBearPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'arctic';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawPolarBearWaterBackdrop(lctx, rig, scrollX);
  }

  // Invariant #11: ZERO echoes on 2.5D snap_turn, max-2 lightweight GPU-only fastEcho on dashes/ram/slashes!
  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    const trails = rig.echo > 0.55
      ? [[4, 0.22], [2, 0.36]]
      : [[3, 0.26]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = samplePolarBearPose(sheet, f - lag, opts);
        paintPolarBearEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.iceShards)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawPolarBearSwipeBack(lctx, rig, samplePolarBearPose, sheet, f, opts, true);
  }

  paintPolarBear(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawPolarBearSwipeFront(lctx, rig, samplePolarBearPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawPolarBearWaterForeground(lctx, rig, scrollX, opts.fx !== false);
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
  displayCtx.fillStyle = '#091322';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 20 : 12);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 8 : 0);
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
