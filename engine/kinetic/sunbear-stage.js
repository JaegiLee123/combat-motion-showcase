import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Malayan Sun Bear (S Rank · 65 kg) 16-Bit Borneo Tropical Rainforest Stage Renderer (720x405 -> crisp 2x 1440x810)
// Stages: rainforest (Misty emerald Borneo jungle + golden sunbeams + mossy earth), canyon, paper, green

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './sunbear-rig.js?v=20261221_092647_codex';
import { paintSunBear, paintSunBearEcho } from './sunbear-art.js?v=20261221_092647_codex';
import { sampleSunBearPose } from './sunbear-motion.js?v=20261221_092647_codex';
import { drawSunBearSwipeBack, drawSunBearSwipeFront } from './sunbear-fx.js?v=20261221_092647_codex';
import { drawSunBearWaterBackdrop, drawSunBearWaterForeground } from './sunbear-water.js?v=20261221_092647_codex';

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

// Pre-bake iconic 16-bit Borneo tropical rainforest with bright sunlit misty backdrop (HIGH CONTRAST behind jet-black Sun Bear!)
function bakeRainforestSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Bright misty emerald-sage to warm golden-cream canopy clearing so the jet-black sun bear pops razor-clearly!
  const bands = [
    [0,   28, '#26423d'], [28,  60, '#365f52'], [60,  94, '#4e806b'],
    [94, 130, '#72a384'], [130, 166, '#a5c49a'], [166, 200, '#d8dfb4'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Diagonal warm golden tropical sunbeams filtering cleanly through canopy clearing!
  c.save();
  c.fillStyle = 'rgba(255, 246, 198, 0.14)';
  for (const [bx, bw] of [[155, 36], [238, 48], [336, 32]]) {
    c.beginPath();
    c.moveTo(bx + 42, 0); c.lineTo(bx + 42 + bw, 0);
    c.lineTo(bx - 16 + bw, 204); c.lineTo(bx - 16, 204);
    c.closePath(); c.fill();
  }
  c.restore();

  // Soft misty distant Borneo rainforest ridge
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 152 + sin(x * 0.016 + 0.8) * 10 + sin(x * 0.044) * 4;
    c.fillStyle = '#5c8a72';
    c.fillRect(x, floor(h), 2, 204 - floor(h));
  }

  // Framing tropical dipterocarp tree trunks & hanging liana vines on left/right edges (center stays bright & clean!)
  const trunks = [
    [22, 12, '#2d4739', '#456953'], [64, 7, '#436954', '#5d886c'],
    [418, 9, '#395c49', '#527b62'], [454, 14, '#273e32', '#3d5e4b'],
  ];
  for (const [tx, tw, dark, lit] of trunks) {
    c.fillStyle = dark; c.fillRect(tx, 0, tw, 204);
    c.fillStyle = lit;  c.fillRect(tx + 2, 0, Math.max(2, tw - 5), 204);
  }
  // Lush layered canopy leaf clusters framing top-left & top-right corners
  const fronds = [
    [0, 0, 118, 34, '#213a30'], [0, 22, 74, 24, '#2e5140'],
    [362, 0, 118, 36, '#213a30'], [404, 24, 76, 22, '#2e5140'],
  ];
  for (const [fx, fy, fw, fh, col] of fronds) {
    c.fillStyle = col; c.fillRect(fx, fy, fw, fh);
  }
  // Delicate hanging jungle vines on outer edges
  c.fillStyle = '#385c45';
  c.fillRect(88, 0, 2, 92);
  c.fillRect(90, 62, 2, 46);
  c.fillRect(392, 0, 2, 84);
  c.fillRect(390, 56, 2, 40);

  // Soft sunlit fern & moss horizon floor
  c.fillStyle = '#5b7d4c'; c.fillRect(0, 192, LOGICAL_W, 34);
  c.fillStyle = '#7ba162'; c.fillRect(0, 192, LOGICAL_W, 10);
  c.fillStyle = '#a8c282'; c.fillRect(0, 192, LOGICAL_W, 3);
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

  // Mossy damp rainforest soil, fallen bark & bright tropical fern tufts!
  c.fillStyle = '#1b1d14'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#363222'; c.fillRect(0, 0, W, 26);
  c.fillStyle = '#595035'; c.fillRect(0, 0, W, 13);
  c.fillStyle = '#7c8c50'; c.fillRect(0, 0, W, 6);
  c.fillStyle = '#a6bc70'; c.fillRect(0, 0, W, 2);
  for (let i = 0; i < 150; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 42);
    const pw = 5 + floor(rnd(i * 19 + 1) * 14);
    c.fillStyle = py < 12 ? '#667542' : py < 24 ? '#423a27' : '#242218';
    c.fillRect(px, py, pw, 2);
  }
  for (let i = 0; i < 90; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 4);
    c.fillStyle = i % 3 === 0 ? '#a8cc74' : '#6e944c';
    c.fillRect(gx, 2 - gh, 1.5, gh);
  }
  return cv;
}

const rainforestSky = bakeRainforestSky();
const rainforestGround = bakeGroundStrip('rainforest');
const canyonGround = bakeGroundStrip('canyon');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H); return;
  }
  if (stage === 'paper') {
    c.fillStyle = '#e8e3d8'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#cfc8b8'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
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

  c.drawImage(rainforestSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(rainforestGround, -off, GROUND_Y - 2);
  c.drawImage(rainforestGround, 512 - off, GROUND_Y - 2);

  // Subtle drifting sunlit rainforest pollen / humidity motes!
  c.fillStyle = 'rgba(255, 246, 196, 0.48)';
  for (let i = 0; i < 18; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.28 + rnd(i * 7) * 0.35) + scrollX * 0.32)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 24)) - round(f * 0.12)) % (GROUND_Y - 16) + (GROUND_Y - 16)) % (GROUND_Y - 16);
    c.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, 1);
  }
}

export function renderSunBearFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleSunBearPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'rainforest';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawSunBearWaterBackdrop(lctx, rig, scrollX);
  }

  // Invariant #13: ZERO echoes on 2.5D snap_turn, max-2 lightweight GPU-only fastEcho on dashes/slashes!
  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    const trails = rig.echo > 0.55
      ? [[4, 0.20], [2, 0.34]]
      : [[3, 0.24]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = sampleSunBearPose(sheet, f - lag, opts);
        paintSunBearEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.chalkBursts)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawSunBearSwipeBack(lctx, rig, sampleSunBearPose, sheet, f, opts, true);
  }

  paintSunBear(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawSunBearSwipeFront(lctx, rig, sampleSunBearPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawSunBearWaterForeground(lctx, rig, scrollX, opts.fx !== false);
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
  displayCtx.fillStyle = '#0d1510';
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
