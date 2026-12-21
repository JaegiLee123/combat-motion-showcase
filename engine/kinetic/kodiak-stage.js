import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Kodiak Grizzly Bear (XX Rank · 600 kg) 16-Bit Pixel Stage Renderer (720x405 -> crisp 2x 1440x810)
// Stages: alaska (Alaskan spruce mountain & salmon river), canyon (100-vs-1 bridge), paper (clean inspection), green (chroma)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './kodiak-rig.js?v=20261221_092647_codex';
import { paintKodiak, paintKodiakEcho } from './kodiak-art.js?v=20261221_092647_codex';
import { sampleKodiakPose } from './kodiak-motion.js?v=20261221_092647_codex';
import { drawKodiakWaterBackdrop, drawKodiakWaterForeground } from './kodiak-water.js?v=20261221_092647_codex';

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

// Pre-bake 16-bit Alaskan Kodiak island golden-mist mountain, spruce forest & salmon river backdrop!
function bakeAlaskaSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Crisp northern golden-hour mountain sky bands
  const bands = [
    [0, 30, '#263a47'], [30, 62, '#3a5562'], [62, 94, '#597882'],
    [94, 126, '#8da4a3'], [126, 154, '#c9c8b4'], [154, 182, '#e8d7b3'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }
  // Low northern autumn sun glow
  c.fillStyle = 'rgba(255, 246, 218, 0.32)';
  c.beginPath(); c.arc(386, 114, 32, 0, PI * 2); c.fill();
  c.fillStyle = '#fff8e2';
  c.beginPath(); c.arc(386, 114, 14, 0, PI * 2); c.fill();

  // Distant faceted 16-bit alpine snow-capped Kodiak mountain peaks (sharp sunlit/shadow faces, zero sine worm!)
  const peaks = [
    [52, 92, 128], [136, 104, 110], [228, 86, 148], [332, 98, 134], [434, 82, 152],
  ];
  for (const [px, py, halfW] of peaks) {
    const baseY = 182;
    // Left shadowed alpine slope (cool slate-blue)
    c.fillStyle = '#48606a';
    c.beginPath(); c.moveTo(px - halfW, baseY); c.lineTo(px, py); c.lineTo(px + 10, baseY); c.closePath(); c.fill();
    // Right sunlit alpine slope (warm mountain blue-grey)
    c.fillStyle = '#627c85';
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + halfW, baseY); c.lineTo(px + 6, baseY); c.closePath(); c.fill();
    // Jagged snow cap on upper 34% of peak (sunlit snow on right, cool blue-shadow snow on left!)
    const sH = round((baseY - py) * 0.34);
    const sWL = round(halfW * 0.34);
    const sWR = round(halfW * 0.36);
    c.fillStyle = '#b4c8d1';
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px - sWL, py + sH);
    c.lineTo(px - round(sWL * 0.45), py + sH - 5);
    c.lineTo(px - 2, py + sH + 4);
    c.lineTo(px + 2, py + sH);
    c.closePath(); c.fill();

    c.fillStyle = '#eef2ee';
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + sWR, py + sH);
    c.lineTo(px + round(sWR * 0.52), py + sH - 6);
    c.lineTo(px + round(sWR * 0.15), py + sH + 4);
    c.lineTo(px, py + sH - 2);
    c.closePath(); c.fill();
  }

  // Midground forested spruce foothills
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 154 + sin(x * 0.02 + 2.4) * 8 + sin(x * 0.055) * 4;
    c.fillStyle = '#334d44';
    c.fillRect(x, floor(h), 2, 190 - floor(h));
  }
  // Jagged Alaskan spruce tree line silhouettes
  for (let i = 0; i < 42; i++) {
    const tx = floor(i * 12 + rnd(i * 7) * 6);
    const th = 14 + floor(rnd(i * 19) * 22);
    const ty = 178;
    const col = i % 3 === 0 ? '#223831' : '#2b453b';
    c.fillStyle = col;
    for (let y = 0; y < th; y += 2) {
      const hw = round((y / th) * (4 + (y % 6 === 0 ? 2 : 0)));
      c.fillRect(tx - hw, ty - th + y, hw * 2 + 1, 2);
    }
  }

  // Rushing cold blue-slate Alaskan salmon river in midground (y=178..224)
  c.fillStyle = '#2d5764'; c.fillRect(0, 178, LOGICAL_W, 48);
  c.fillStyle = '#40707c'; c.fillRect(0, 178, LOGICAL_W, 10);
  for (let i = 0; i < 48; i++) {
    const rx = floor(rnd(i * 11) * LOGICAL_W);
    const ry = 181 + floor(rnd(i * 17) * 26);
    const rw = 8 + floor(rnd(i * 23) * 22);
    c.fillStyle = ry < 190 ? '#e2dfcb' : (i % 3 === 0 ? '#8ab4bf' : '#588a96');
    c.fillRect(rx, ry, rw, 1);
  }
  return cv;
}

function min(a, b) { return a < b ? a : b; }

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
    for (let i = 0; i < 90; i++) {
      const gx = floor(rnd(i * 11) * W);
      c.fillStyle = i % 3 ? '#6c8b57' : '#96ad68';
      c.fillRect(gx, 0, 3, 2);
    }
    return cv;
  }

  // Alaskan rocky mossy riverbank & spruce earth
  c.fillStyle = '#1b211e'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#3a342a'; c.fillRect(0, 0, W, 24);
  c.fillStyle = '#5e5242'; c.fillRect(0, 0, W, 12);
  c.fillStyle = '#8b7b63'; c.fillRect(0, 0, W, 4);
  c.fillStyle = '#afa183'; c.fillRect(0, 0, W, 2);
  // Mossy river pebbles & earth stratification
  for (let i = 0; i < 160; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 44);
    const pw = 4 + floor(rnd(i * 19 + 1) * 14);
    c.fillStyle = py < 12 ? '#4d4336' : py < 26 ? '#2b2620' : '#26302a';
    c.fillRect(px, py, pw, 2);
  }
  // Low tundra moss & grass tufts along bank edge
  for (let i = 0; i < 110; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 3);
    c.fillStyle = i % 3 === 0 ? '#6e8c56' : '#4a663d';
    c.fillRect(gx, 2 - gh, 2, gh);
  }
  return cv;
}

const alaskaSky = bakeAlaskaSky();
const alaskaGround = bakeGroundStrip('alaska');
const canyonGround = bakeGroundStrip('canyon');

function drawBackdrop(c, stage, scrollX) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00';
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    return;
  }
  if (stage === 'paper') {
    c.fillStyle = '#ddd7cb';
    c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#c2b9a8';
    c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#8f8678';
    c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
    return;
  }

  if (stage === 'canyon') {
    const bands = [
      [0, 38, '#1b2b33'], [38, 76, '#2e454d'], [76, 114, '#4c676c'],
      [114, 152, '#7c928e'], [152, 186, '#b5b8a4'], [186, 224, '#6d7b74'],
    ];
    for (const [y0, y1, col] of bands) {
      c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
    }
    const off = ((round(scrollX) % 512) + 512) % 512;
    c.drawImage(canyonGround, -off, GROUND_Y - 2);
    c.drawImage(canyonGround, 512 - off, GROUND_Y - 2);
    return;
  }

  // Default: Alaskan Kodiak mountain & salmon river
  c.drawImage(alaskaSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(alaskaGround, -off, GROUND_Y - 2);
  c.drawImage(alaskaGround, 512 - off, GROUND_Y - 2);
}

export function renderKodiakFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleKodiakPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'alaska';
  drawBackdrop(lctx, stageMode, scrollX);

  if (rig.water && stageMode !== 'green') {
    drawKodiakWaterBackdrop(lctx, rig, scrollX);
  }

  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    // High-energy bullet bursts (echo > 0.55) render 4 crisp staggered silhouette afterimages (silver-fx.js smear style!)
    const trails = rig.echo > 0.55
      ? [[7, 0.13], [5, 0.22], [3, 0.34], [1, 0.46]]
      : [[3, 0.28]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = sampleKodiakPose(sheet, f - lag, opts);
        paintKodiakEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  paintKodiak(lctx, rig, opts);

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawKodiakWaterForeground(lctx, rig, scrollX, opts.fx !== false);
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
  displayCtx.fillStyle = '#0d1517';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 28 : 18);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 8 : 0);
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
