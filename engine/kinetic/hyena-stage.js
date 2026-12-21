import { drawPixelView } from '../face-sampling.js?v=20261221_092647_codex';
// African Spotted Hyena (S+ Rank · 72 kg) 16-Bit Serengeti Twilight Badlands & Termite Mound Stage Renderer
// Stages: badlands (Twilight crimson-indigo savanna dusk & termite mounds), canyon (100-vs-1 bridge), paper, green

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './hyena-rig.js?v=20261221_092647_codex';
import { paintHyena, paintHyenaEcho } from './hyena-art.js?v=20261221_092647_codex';
import { sampleHyenaPose } from './hyena-motion.js?v=20261221_092647_codex';
import { drawHyenaWaterBackdrop, drawHyenaWaterForeground } from './hyena-water.js?v=20261221_092647_codex';
import { drawHyenaSwipeBack, drawHyenaSwipeFront } from './hyena-fx.js?v=20261221_092647_codex';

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

// Distinct Atmospheric Twilight Serengeti Badlands: Deep violet-indigo dusk sky, pale rising savanna moon,
// crimson-amber horizon glow, jagged termite mounds & dry acacia silhouettes (RAZOR contrast behind sandy-ochre spotted coat!)
function bakeBadlandsSky() {
  const cv = document.createElement('canvas');
  cv.width = LOGICAL_W; cv.height = LOGICAL_H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;

  const bands = [
    [0,   32, '#171728'], [32,  64, '#262139'], [64,  96, '#432d45'],
    [96, 128, '#6e3d44'], [128, 162, '#a35643'], [162, 196, '#cf7e4e'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col; c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Faint evening stars in upper twilight sky
  c.fillStyle = 'rgba(245, 236, 214, 0.55)';
  for (let i = 0; i < 18; i++) {
    c.fillRect(floor(rnd(i * 31 + 5) * LOGICAL_W), 6 + floor(rnd(i * 19 + 3) * 58), 1, 1);
  }

  // Iconic pale rising African twilight moon on upper-right horizon
  c.fillStyle = 'rgba(255, 232, 186, 0.16)';
  c.beginPath(); c.arc(386, 98, 40, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 240, 206, 0.34)';
  c.beginPath(); c.arc(386, 98, 22, 0, PI * 2); c.fill();
  c.fillStyle = '#fff5dc';
  c.beginPath(); c.arc(386, 98, 13, 0, PI * 2); c.fill();

  // Distant dark basalt escarpment ridge
  c.fillStyle = '#4e2f34';
  c.beginPath();
  c.moveTo(0, 196); c.lineTo(44, 158); c.lineTo(118, 152); c.lineTo(170, 174);
  c.lineTo(252, 166); c.lineTo(318, 156); c.lineTo(372, 180);
  c.lineTo(436, 148); c.lineTo(480, 160); c.lineTo(480, 196); c.closePath();
  c.fill();

  // Midground dusky red-ochre savanna plains
  for (let x = 0; x < LOGICAL_W; x += 2) {
    const h = 178 + sin(x * 0.020 + 1.1) * 5 + sin(x * 0.052) * 2;
    c.fillStyle = '#3b2422';
    c.fillRect(x, floor(h), 2, 224 - floor(h));
  }

  // Iconic African Termite Mounds + Scrub Acacia framing left & right (center silhouette 100% clean!)
  const drawTermiteMound = (mx, baseY, sc, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(mx - 14 * sc, baseY);
    c.lineTo(mx - 8 * sc, baseY - 22 * sc);
    c.lineTo(mx - 3 * sc, baseY - 34 * sc);
    c.lineTo(mx + 2 * sc, baseY - 26 * sc);
    c.lineTo(mx + 6 * sc, baseY - 30 * sc);
    c.lineTo(mx + 13 * sc, baseY);
    c.closePath();
    c.fill();
  };
  drawTermiteMound(42,  196, 1.05, '#271716');
  drawTermiteMound(96,  194, 0.65, '#3b2421');
  drawTermiteMound(434, 196, 1.12, '#271716');
  drawTermiteMound(396, 194, 0.62, '#3b2421');

  // Dry thorny acacia on far-left edge
  c.fillStyle = '#241414';
  c.fillRect(68, 158, 3, 38);
  c.fillRect(46, 152, 46, 5);
  c.fillRect(54, 148, 32, 4);

  // Horizon red-earth scrub band
  c.fillStyle = '#5c3b28'; c.fillRect(0, 195, LOGICAL_W, 30);
  c.fillStyle = '#7c4f33'; c.fillRect(0, 195, LOGICAL_W, 8);
  c.fillStyle = '#9c6740'; c.fillRect(0, 195, LOGICAL_W, 2);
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

  // Cracked dusty dusk African badlands earth with pale savanna grass & bleached bone-pebble flecks!
  c.fillStyle = '#1b110d'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#362118'; c.fillRect(0, 0, W, 28);
  c.fillStyle = '#5f3b26'; c.fillRect(0, 0, W, 14);
  c.fillStyle = '#8b5c3a'; c.fillRect(0, 0, W, 7);
  c.fillStyle = '#b48050'; c.fillRect(0, 0, W, 3);
  for (let i = 0; i < 160; i++) {
    const px = floor(rnd(i * 7 + 3) * W);
    const py = 4 + floor(rnd(i * 13 + 5) * 42);
    const pw = 5 + floor(rnd(i * 19 + 1) * 16);
    c.fillStyle = py < 12 ? '#72492e' : py < 24 ? '#4a2e1d' : '#281810';
    c.fillRect(px, py, pw, 2);
  }
  // Distinct landmark stones along ground strip so zero-slip foot contact reads crystal clear!
  for (let i = 0; i < 24; i++) {
    const sx = floor(rnd(i * 41 + 11) * W);
    const sy = 5 + floor(rnd(i * 17 + 7) * 10);
    c.fillStyle = i % 3 === 0 ? '#c4aa8a' : '#7d5f47';
    c.fillRect(sx, sy, 4, 2);
  }
  for (let i = 0; i < 72; i++) {
    const gx = floor(rnd(i * 23 + 9) * W);
    const gh = 2 + floor(rnd(i * 29) * 4);
    c.fillStyle = i % 3 === 0 ? '#c4965a' : '#855a34';
    c.fillRect(gx, 2 - gh, 1.5, gh);
  }
  return cv;
}

const badlandsSky = bakeBadlandsSky();
const badlandsGround = bakeGroundStrip('badlands');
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

  c.drawImage(badlandsSky, 0, 0);
  const off = ((round(scrollX) % 512) + 512) % 512;
  c.drawImage(badlandsGround, -off, GROUND_Y - 2);
  c.drawImage(badlandsGround, 512 - off, GROUND_Y - 2);

  c.fillStyle = 'rgba(244, 212, 168, 0.36)';
  for (let i = 0; i < 18; i++) {
    const sx = ((floor(rnd(i * 17 + 3) * LOGICAL_W) - round(f * (0.36 + rnd(i * 7) * 0.4) + scrollX * 0.35)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const sy = ((floor(rnd(i * 23 + 9) * (GROUND_Y - 20)) - round(f * 0.14)) % (GROUND_Y - 14) + (GROUND_Y - 14)) % (GROUND_Y - 14);
    c.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, 1);
  }
}

export function renderHyenaFrame(displayCtx, sheet, f, opts = {}) {
  const rig = sampleHyenaPose(sheet, f, opts);

  const travel = sheet.travel || 0;
  const baseLapScroll = travel ? (opts.lap || 0) * travel : 0;
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLapScroll
    : (travel ? (f / sheet.n) * travel + baseLapScroll : 0);

  lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
  lctx.imageSmoothingEnabled = false;
  const stageMode = opts.stage || 'badlands';
  drawBackdrop(lctx, stageMode, scrollX, f);

  if (rig.water && !rig.water.shakeOnly && stageMode !== 'green') {
    drawHyenaWaterBackdrop(lctx, rig, scrollX);
  }

  // True world-shifted translucent speed trail ONLY when explicitly enabled on bullet-ram (ZERO overlapping 8-leg ghosts on runs!)
  if (opts.fx !== false && !opts.bones && rig.echo > 0.45 && f >= 3 && (rig.yaw === null || rig.yaw === undefined)) {
    for (const [lag, mult] of [[4, 0.22], [2, 0.32]]) {
      if (f >= lag) {
        const prevRig = sampleHyenaPose(sheet, f - lag, opts);
        const prevSc = (prevRig.scrollX !== null && prevRig.scrollX !== undefined) ? prevRig.scrollX + baseLapScroll : scrollX;
        const shiftX = (prevSc - scrollX) - 4 * lag;
        paintHyenaEcho(lctx, prevRig, rig.echo * mult, shiftX);
        lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
      }
    }
  }

  if (opts.fx !== false && !opts.bones && (rig.swipeTrail || rig.chalkBursts)) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawHyenaSwipeBack(lctx, rig, sampleHyenaPose, sheet, f, opts, true);
  }

  paintHyena(lctx, rig, opts);

  if (opts.fx !== false && !opts.bones && rig.swipeTrail) {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawHyenaSwipeFront(lctx, rig, sampleHyenaPose, sheet, f, opts, true);
  }

  if (rig.water && stageMode !== 'green') {
    lctx.setTransform(STAGE_SCALE, 0, 0, STAGE_SCALE, 0, 0);
    drawHyenaWaterForeground(lctx, rig, scrollX, opts.fx !== false);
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
  displayCtx.fillStyle = '#120d10';
  displayCtx.fillRect(0, 0, W, H);

  const zoom = opts.zoom || 1;
  if (zoom > 1.03) {
    const rawHeadX = rig.facing < 0 ? (rig.cx * 2 - rig.headSocket[0]) : rig.headSocket[0];
    const dir = rig.facing < 0 ? -1 : 1;
    const focusX = rawHeadX + dir * (zoom < 2.8 ? 20 : 12);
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
