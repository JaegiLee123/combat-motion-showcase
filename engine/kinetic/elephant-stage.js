import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// African Savanna Bull Elephant (Z Rank · 6,000 kg) High-Contrast 16-Bit Kilimanjaro Savanna Stage Renderer
// Logical 480x270 -> 720x405 buffer -> crisp 2x 1440x810!
// CRITICAL CONTRAST DESIGN:
//   Weathered charcoal-slate bull elephant + gleaming warm-ivory 2.2m tusks POP sharply against
//   rich golden-amber Kilimanjaro savanna dusk sky, distant acacia silhouettes & ochre-earth plain!
// Stages: savanna (킬리만자로 사바나 황혼), twilight (세렝게티 밤노을), paper (중간 검수지), green (크로마키)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './elephant-rig.js?v=20261221_092647_codex';
import { paintElephant, paintElephantEcho } from './elephant-art.js?v=20261221_092647_codex';
import { sampleElephantPose } from './elephant-motion.js?v=20261221_092647_codex';
import { drawElephantSwipeBack, drawElephantSwipeFront } from './elephant-fx.js?v=20261221_092647_codex';
import { drawElephantWaterBackdrop, drawElephantWaterForeground } from './elephant-water.js?v=20261221_092647_codex';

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

function drawAcaciaTree(c, x, baseY, sc, col) {
  c.fillStyle = col;
  // Trunk & branching limbs
  c.fillRect(round(x - 1 * sc), round(baseY - 14 * sc), Math.max(1, round(2 * sc)), round(14 * sc));
  c.fillRect(round(x - 6 * sc), round(baseY - 18 * sc), round(6 * sc), Math.max(1, round(1.5 * sc)));
  c.fillRect(round(x + 1 * sc), round(baseY - 16 * sc), round(6 * sc), Math.max(1, round(1.5 * sc)));
  // Flat umbrella savanna canopy
  c.fillRect(round(x - 16 * sc), round(baseY - 21 * sc), round(32 * sc), Math.max(2, round(3.5 * sc)));
  c.fillRect(round(x - 11 * sc), round(baseY - 24 * sc), round(22 * sc), Math.max(2, round(3.0 * sc)));
}

function bakeSavannaSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  // Rich warm golden-hour African Savanna gradient — high value/hue contrast behind cool slate-charcoal elephant!
  const bands = [
    [0,   32, '#2d2438'],
    [32,  66, '#483244'],
    [66, 102, '#6d4448'],
    [102,138, '#965d48'],
    [138,174, '#be7f4c'],
    [174,206, '#d9a45e'],
    [206,228, '#e3be7a'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Huge low golden African sun behind Kilimanjaro horizon
  c.fillStyle = 'rgba(255, 224, 148, 0.22)';
  c.beginPath(); c.arc(364, 176, 46, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 236, 176, 0.56)';
  c.beginPath(); c.arc(364, 176, 26, 0, PI * 2); c.fill();
  c.fillStyle = '#fff3cc';
  c.beginPath(); c.arc(364, 176, 17, 0, PI * 2); c.fill();

  // Iconic snow-capped Mount Kilimanjaro flat-topped volcano silhouette in left distance!
  c.fillStyle = '#5c4146';
  c.beginPath();
  c.moveTo(16, 212);
  c.lineTo(74, 152);
  c.lineTo(106, 144);
  c.lineTo(146, 146);
  c.lineTo(188, 162);
  c.lineTo(244, 212);
  c.closePath();
  c.fill();
  // Warm rose-gold snow cap along Kilimanjaro summit
  c.fillStyle = '#f2d8b4';
  c.beginPath();
  c.moveTo(86, 150);
  c.lineTo(106, 144);
  c.lineTo(146, 146);
  c.lineTo(162, 153);
  c.lineTo(142, 157);
  c.lineTo(126, 153);
  c.lineTo(108, 159);
  c.closePath();
  c.fill();

  // Distant savanna hills & warm atmospheric haze band
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 196 + sin(x * 0.014 + 0.8) * 7 + sin(x * 0.036) * 3;
    c.fillStyle = '#704d3e';
    c.fillRect(x, floor(h), 2, 228 - floor(h));
  }
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 210 + sin(x * 0.022 + 2.1) * 4;
    c.fillStyle = '#583b2c';
    c.fillRect(x, floor(h), 2, 228 - floor(h));
  }

  // Iconic African acacia trees framing left & far right edges (never cluttering center elephant!)
  drawAcaciaTree(c, 42,  214, 1.15, '#3b261c');
  drawAcaciaTree(c, 82,  214, 0.72, '#4a3023');
  drawAcaciaTree(c, 428, 214, 1.25, '#3b261c');
  drawAcaciaTree(c, 456, 215, 0.76, '#4a3023');
  return cv;
}

function bakeTwilightSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const bands = [
    [0,   36, '#14172b'],
    [36,  74, '#242342'],
    [74, 114, '#3d2f4f'],
    [114,154, '#634054'],
    [154,194, '#8d594e'],
    [194,228, '#543c38'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }
  for (let i = 0; i < 34; i++) {
    const sx = floor(rnd(i * 19 + 5) * LOGICAL_W);
    const sy = 5 + floor(rnd(i * 23 + 11) * 70);
    c.fillStyle = 'rgba(255, 240, 214, 0.56)';
    c.fillRect(sx, sy, 1, 1);
  }
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 198 + sin(x * 0.017 + 0.9) * 8;
    c.fillStyle = '#2d2229';
    c.fillRect(x, floor(h), 2, 228 - floor(h));
  }
  drawAcaciaTree(c, 48,  214, 1.05, '#1d151a');
  drawAcaciaTree(c, 434, 214, 1.15, '#1d151a');
  return cv;
}

function bakeSavannaGround(style) {
  const W = 512, H = 64;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  const deepCol = style === 'twilight' ? '#241914' : '#3a2518';
  const midCol  = style === 'twilight' ? '#3d2b22' : '#63422b';
  const dustCol = style === 'twilight' ? '#583f30' : '#8d613e';
  const topCol  = style === 'twilight' ? '#745642' : '#b28252';
  const rimCol  = style === 'twilight' ? '#927058' : '#d6a870';

  c.fillStyle = deepCol; c.fillRect(0, 0, W, H);
  c.fillStyle = midCol;  c.fillRect(0, 0, W, 30);
  c.fillStyle = dustCol; c.fillRect(0, 0, W, 16);
  c.fillStyle = topCol;  c.fillRect(0, 0, W, 6);
  c.fillStyle = rimCol;  c.fillRect(0, 0, W, 2);

  // Cracked dry savanna earth pebbles & grass tufts scrolling cleanly with 6-ton travel!
  for (let i = 0; i < 130; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 38);
    const pw = 5 + floor(rnd(i * 19 + 1) * 16);
    c.fillStyle = py < 12 ? '#785032' : py < 26 ? '#493020' : '#261810';
    c.fillRect(px, py, pw, 2);
  }
  // Short sunlit savanna golden grass blades along top edge
  for (let x = 6; x < W; x += 22) {
    const gh = 2 + floor(rnd(x * 3) * 3);
    c.fillStyle = style === 'twilight' ? '#6c5a44' : '#caa058';
    c.fillRect(x, 0, 1, gh);
    c.fillRect(x + 2, 0, 1, Math.max(1, gh - 1));
  }
  return cv;
}

const savannaSky = bakeSavannaSky();
const twilightSky = bakeTwilightSky();
const savannaGround = bakeSavannaGround('savanna');
const twilightGround = bakeSavannaGround('twilight');

function drawBackdrop(c, stage, scrollX, f) {
  if (stage === 'green') {
    c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H); return;
  }
  if (stage === 'paper') {
    // Warm neutral studio inspection paper (razor contrast for BOTH slate-charcoal hide AND warm ivory tusks!)
    c.fillStyle = '#c8c4bc'; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    c.fillStyle = '#aba69c'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    c.fillStyle = '#5c5852'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
    return;
  }

  const sky = stage === 'twilight' ? twilightSky : savannaSky;
  const gnd = stage === 'twilight' ? twilightGround : savannaGround;
  c.drawImage(sky, 0, 0);

  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(gnd, -off, GROUND_Y - 2);
  c.drawImage(gnd, 512 - off, GROUND_Y - 2);

  // Gently drifting golden savanna dust motes in the sunlight
  c.fillStyle = 'rgba(255, 224, 156, 0.38)';
  for (let i = 0; i < 16; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.28 + rnd(i * 7) * 0.34) + scrollX * 0.35)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 16)) + round(sin(f * 0.03 + i) * 4)) % (GROUND_Y - 8));
    c.fillRect(sx, sy, 1, 1);
  }
}

// Accurate Biological Scale Silhouettes vs 3.5m Shoulder (142px tall) 6,000kg African Bull Elephant!
// Scale: 1m ≈ 40.5px!
function drawScaleRef(c, refKey) {
  if (!refKey || refKey === 'off') return;
  const gx = 398;
  const gy = GROUND_Y;
  c.save();
  c.fillStyle = 'rgba(255, 232, 166, 0.16)';
  c.strokeStyle = 'rgba(255, 214, 122, 0.68)';
  c.lineWidth = 1.2;

  let label = '', hPx = 70, wPx = 22;
  if (refKey === 'human') {
    // Average Korean Male 1.74m -> 70.5px tall (barely reaches the elephant's lower belly/shoulder!)
    hPx = 70; wPx = 18; label = '김씨 174cm · 72kg';
    c.beginPath();
    c.arc(gx, gy - 62, 6.5, 0, PI * 2);
    c.rect(gx - 8, gy - 54, 16, 26);
    c.rect(gx - 7, gy - 28, 6, 28);
    c.rect(gx + 1, gy - 28, 6, 28);
    c.fill(); c.stroke();
  } else if (refKey === 'tiger') {
    // Siberian Tiger 1.05m shoulder · 260kg -> ~44px shoulder height, ~96px length
    hPx = 46; wPx = 82; label = '시베리아 호랑이 X+ · 260kg';
    c.beginPath();
    c.ellipse(gx - 2, gy - 28, 30, 12, 0, 0, PI * 2);
    c.arc(gx - 34, gy - 32, 9, 0, PI * 2);
    c.rect(gx - 24, gy - 22, 8, 22);
    c.rect(gx + 14, gy - 22, 8, 22);
    c.fill(); c.stroke();
  } else if (refKey === 'hippo') {
    // Nile Hippo 1.55m shoulder · 2.2t -> ~63px tall, ~110px wide
    hPx = 64; wPx = 98; label = '나일 하마 XXX · 2.2t';
    c.beginPath();
    c.ellipse(gx - 2, gy - 38, 38, 21, 0, 0, PI * 2);
    c.ellipse(gx - 42, gy - 38, 17, 13, 0, 0, PI * 2);
    c.rect(gx - 28, gy - 24, 11, 24);
    c.rect(gx + 14, gy - 24, 11, 24);
    c.fill(); c.stroke();
  } else if (refKey === 'trex') {
    // Authentic T-Rex 3.9m hip/head height · 9.0t silhouette (~158px tall!)
    hPx = 154; wPx = 116; label = '티렉스 ZZ+ · 9.0t';
    c.beginPath();
    c.moveTo(gx - 52, gy - 122); // snout top
    c.lineTo(gx - 28, gy - 144); // brow ridge
    c.lineTo(gx - 6,  gy - 134); // neck crest
    c.lineTo(gx + 28, gy - 114); // dorsal spine
    c.lineTo(gx + 68, gy - 102); // heavy horizontal tail
    c.lineTo(gx + 40, gy - 84);  // tail underside
    c.lineTo(gx + 18, gy - 70);  // thigh back
    c.lineTo(gx + 16, gy);       // hind foot
    c.lineTo(gx + 2,  gy);
    c.lineTo(gx - 2,  gy - 58);  // shin front
    c.lineTo(gx - 18, gy - 72);  // chest
    c.lineTo(gx - 26, gy - 104); // throat
    c.lineTo(gx - 48, gy - 106); // lower jaw
    c.closePath();
    c.fill(); c.stroke();
  }

  // Crisp height ruler dashed line & razor-readable pill label
  c.setLineDash([3, 3]);
  c.beginPath();
  c.moveTo(gx - wPx * 0.55, gy - hPx);
  c.lineTo(gx + wPx * 0.55, gy - hPx);
  c.stroke();
  c.setLineDash([]);
  c.font = 'bold 10px "Malgun Gothic", Consolas, sans-serif';
  const tw = c.measureText(label).width;
  const ly = Math.max(18, gy - hPx - 7);
  c.fillStyle = 'rgba(20, 14, 10, 0.72)';
  c.fillRect(round(gx - tw * 0.5 - 4), round(ly - 10), round(tw + 8), 13);
  c.fillStyle = '#ffe9b2';
  c.textAlign = 'center';
  c.fillText(label, gx, ly);
  c.restore();
}

export function renderElephantFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleElephantPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'savanna';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (stageMode !== 'green') {
    drawScaleRef(lctx, opts.scaleRef);
  }

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawElephantWaterBackdrop(lctx, rig, scrollX);
  }

  // Invariant #13: ZERO echo on 2.5D snap_turn, max-2 lightweight GPU fastEcho on juggernaut ram/charges!
  if (opts.fx !== false && !opts.bones && rig.echo > 0.05 && f >= 2 && (rig.yaw === null || rig.yaw === undefined)) {
    const trails = rig.echo > 0.55
      ? [[4, 0.22], [2, 0.36]]
      : [[3, 0.26]];
    for (const [lag, mult] of trails) {
      if (f >= lag) {
        const prevRig = sampleElephantPose(sheet, f - lag, opts);
        paintElephantEcho(lctx, prevRig, rig.echo * mult);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.rockShards)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawElephantSwipeBack(lctx, rig, sampleElephantPose, sheet, f, opts, true);
  }

  paintElephant(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawElephantSwipeFront(lctx, rig, sampleElephantPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawElephantWaterForeground(lctx, rig, scrollX, opts.fx !== false);
  }

  let shakeX = 0, shakeY = 0;
  if (opts.fx !== false && !opts.bones) {
    if (rig.shake) {
      shakeX = rig.shake.x || 0; shakeY = rig.shake.y || 0;
    } else if (rig.tuskSpark > 0.55) {
      shakeX = (f % 2 === 0 ? 1 : -1) * 5; shakeY = (f % 3 === 0 ? 1 : -1) * 4;
    } else if (rig.hitFlash > 0.4) {
      shakeX = -5; shakeY = 2;
    }
  }

  const W = displayCtx.canvas.width;
  const H = displayCtx.canvas.height;
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.fillStyle = '#181214';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 16 : 8);
    const focusY = rig.headSocket[1] + (zoom < 2.8 ? 10 : 4);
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
