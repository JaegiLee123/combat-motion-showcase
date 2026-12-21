import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Siberian (Amur) Tiger (X+ Rank · 270 kg) 16-Bit Winter Taiga Birch Forest Stage Renderer (720x405 -> crisp 2x 1440x810)
// Stages: taiga (Snowy Siberian birch & spruce taiga), canyon (100-vs-1 bridge), paper (clean inspection), green (chroma)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './tiger-rig.js?v=20261221_092647_codex';
import { paintTiger, paintTigerEcho } from './tiger-art.js?v=20261221_092647_codex';
import { sampleTigerPose } from './tiger-motion.js?v=20261221_092647_codex';
import { drawTigerWaterBackdrop, drawTigerWaterForeground } from './tiger-water.js?v=20261221_092647_codex';
import { drawTigerSwipeBack, drawTigerSwipeFront } from './tiger-fx.js?v=20261221_092647_codex';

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

// Pre-bake 16-bit Siberian Amur winter birch forest, frost-rimmed hills & golden-hour snow sky!
function bakeTaigaSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Crisp cold blue-slate sky transitioning into pale Siberian winter sun horizon
  const bands = [
    [0, 32, '#1d2d3d'], [32, 66, '#2d465b'], [66, 100, '#49687e'],
    [100, 134, '#7997a8'], [134, 166, '#b6c9d2'], [166, 200, '#e3dfd3'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }
  // Low pale golden winter sun through frozen mist
  c.fillStyle = 'rgba(255, 245, 218, 0.28)';
  c.beginPath(); c.arc(372, 118, 34, 0, PI * 2); c.fill();
  c.fillStyle = '#fff9e8';
  c.beginPath(); c.arc(372, 118, 13, 0, PI * 2); c.fill();

  // Distant faceted snow-blanketed Sikhote-Alin mountain ridge
  const peaks = [
    [40, 118, 120], [150, 102, 138], [268, 114, 126], [392, 98, 148], [472, 120, 110],
  ];
  for (const [px, py, halfW] of peaks) {
    const baseY = 194;
    c.fillStyle = '#536d80';
    c.beginPath(); c.moveTo(px - halfW, baseY); c.lineTo(px, py); c.lineTo(px + 8, baseY); c.closePath(); c.fill();
    c.fillStyle = '#738fa0';
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + halfW, baseY); c.lineTo(px + 4, baseY); c.closePath(); c.fill();
    // Crisp snow drift ridge
    const sH = round((baseY - py) * 0.42);
    c.fillStyle = '#c8d8e2';
    c.beginPath(); c.moveTo(px, py); c.lineTo(px - round(halfW * 0.40), py + sH); c.lineTo(px + 2, py + sH - 4); c.closePath(); c.fill();
    c.fillStyle = '#f2f6f8';
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + round(halfW * 0.44), py + sH); c.lineTo(px, py + sH - 3); c.closePath(); c.fill();
  }

  // Deep snow-draped Siberian spruce forest foothills
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 166 + sin(x * 0.022 + 1.2) * 7 + sin(x * 0.05) * 3;
    c.fillStyle = '#293d3f';
    c.fillRect(x, floor(h), 2, 224 - floor(h));
  }
  for (let i = 0; i < 46; i++) {
    const tx = floor(i * 11 + rnd(i * 7) * 5);
    const th = 16 + floor(rnd(i * 19) * 26);
    const ty = 198;
    const col = i % 3 === 0 ? '#1c2d31' : '#25393d';
    c.fillStyle = col;
    for (let y = 0; y < th; y += 2) {
      const hw = round((y / th) * (4.5 + (y % 6 === 0 ? 1.8 : 0)));
      c.fillRect(tx - hw, ty - th + y, hw * 2 + 1, 2);
    }
    // Snow dusted pine tips
    c.fillStyle = 'rgba(222, 234, 242, 0.45)';
    c.fillRect(tx - 1, ty - th, 3, 2);
  }

  // Atmospheric misty Siberian birch trunks framing left & right edges (keeps center clear so tiger pops!)
  const birches = [
    [18, 6, 44], [48, 4, 72], [74, 5, 58], [108, 3, 96],
    [372, 3, 92], [404, 5, 62], [434, 4, 78], [462, 6, 48],
  ];
  for (let i = 0; i < birches.length; i++) {
    const [bx, bw, topY] = birches[i];
    const farTree = bw <= 4;
    c.fillStyle = farTree ? '#7f97a6' : '#9ab0bd';
    c.fillRect(bx, topY, bw, 200 - topY);
    c.fillStyle = farTree ? '#a4b9c5' : '#c6d5de';
    c.fillRect(bx + 1, topY, max(1, bw - 2), 200 - topY);
    // Subtle dark birch bark knots & tapered roots
    c.fillStyle = farTree ? '#465864' : '#31404a';
    for (let y = topY + 8; y < 196; y += 10 + floor(rnd(i * 31 + y) * 8)) {
      c.fillRect(bx, y, max(2, bw - (y % 2)), 1);
    }
    // Delicate upper winter twigs
    if (bw >= 5) {
      c.fillStyle = '#6c8493';
      c.fillRect(bx - 6, topY + 14, 6, 1);
      c.fillRect(bx + bw, topY + 26, 7, 1);
      c.fillStyle = '#c8d7e0';
      c.fillRect(bx - 5, topY + 13, 5, 1);
      c.fillRect(bx + bw, topY + 25, 6, 1);
    }
  }

  // Midground snowbank floor blending smoothly into foreground snow strip
  c.fillStyle = '#9bb3c2'; c.fillRect(0, 198, LOGICAL_W, 28);
  c.fillStyle = '#c5d6e0'; c.fillRect(0, 198, LOGICAL_W, 12);
  c.fillStyle = '#e6eff3'; c.fillRect(0, 198, LOGICAL_W, 4);
  return cv;
}

function max(a, b) { return a > b ? a : b; }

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

  // Crunchy sunlit Siberian snow crust over frozen taiga permafrost & pine litter
  c.fillStyle = '#18242e'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#364d5e'; c.fillRect(0, 0, W, 26);
  c.fillStyle = '#7593a8'; c.fillRect(0, 0, W, 14);
  c.fillStyle = '#c8dae5'; c.fillRect(0, 0, W, 7);
  c.fillStyle = '#eef5f8'; c.fillRect(0, 0, W, 3);
  for (let i = 0; i < 150; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 42);
    const pw = 5 + floor(rnd(i * 19 + 1) * 16);
    c.fillStyle = py < 12 ? '#98b4c6' : py < 24 ? '#4d677a' : '#233442';
    c.fillRect(px, py, pw, 2);
  }
  // Sparse frost-tipped dry taiga sedge blades poking through snowbank edge
  for (let i = 0; i < 72; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 3);
    c.fillStyle = i % 3 === 0 ? '#9ab09e' : '#657a6c';
    c.fillRect(gx, 2 - gh, 1.5, gh);
  }
  return cv;
}

const taigaSky = bakeTaigaSky();
const taigaGround = bakeGroundStrip('taiga');
const canyonGround = bakeGroundStrip('canyon');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00';
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    return;
  }
  if (stage === 'paper') {
    c.fillStyle = '#e0dbd0';
    c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#c6bfb0';
    c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#8f887b';
    c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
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

  // Default: Snowy Siberian Taiga Birch Forest + gentle drifting snow flurries!
  c.drawImage(taigaSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(taigaGround, -off, GROUND_Y - 2);
  c.drawImage(taigaGround, 512 - off, GROUND_Y - 2);

  // Subtle ambient winter snow flurries drifting across taiga air
  c.fillStyle = 'rgba(244, 250, 255, 0.52)';
  for (let i = 0; i < 22; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.45 + rnd(i * 7) * 0.5) + scrollX * 0.35)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 12)) + round(f * (0.28 + rnd(i * 11) * 0.3))) % (GROUND_Y - 10));
    c.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, 1);
  }
}

export function renderTigerFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleTigerPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'taiga';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && stageMode !== 'green') {
    drawTigerWaterBackdrop(lctx, rig, scrollX);
  }

  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    const trails = rig.echo > 0.55
      ? [[7, 0.13], [5, 0.22], [3, 0.34], [1, 0.46]]
      : [[3, 0.28]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = sampleTigerPose(sheet, f - lag, opts);
        paintTigerEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.chalkBursts)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawTigerSwipeBack(lctx, rig, sampleTigerPose, sheet, f, opts, true);
  }

  paintTiger(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawTigerSwipeFront(lctx, rig, sampleTigerPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawTigerWaterForeground(lctx, rig, scrollX, opts.fx !== false);
  }

  let shakeX = 0, shakeY = 0;
  if (opts.fx !== false && !opts.bones) {
    if (rig.shake) {
      shakeX = rig.shake.x || 0;
      shakeY = rig.shake.y || 0;
    } else if (rig.biteSnap > 0.55) {
      shakeX = (f % 2 === 0 ? 1 : -1) * 4;
      shakeY = (f % 3 === 0 ? 1 : -1) * 3;
    } else if (rig.hitFlash > 0.4) {
      shakeX = -5; shakeY = 2;
    }
  }

  const W = displayCtx.canvas.width;
  const H = displayCtx.canvas.height;
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.fillStyle = '#0c1218';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 24 : 16);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 6 : 0);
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
