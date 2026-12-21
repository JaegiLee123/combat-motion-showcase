import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
// Mythic ZZ+ T-Rex Sunlit Cretaceous Hell Creek Stage & Main Render Orchestrator
// Bright golden-amber volcanic horizon in the center so the olive-obsidian T-Rex silhouette pops with razor contrast!
// Distant smoking volcano + framing prehistoric cycads & giant ferns at outer edges + cracked volcanic earth + drifting embers.

import { LOGICAL_W, LOGICAL_H, GROUND_Y, buildTrexRig, clamp } from './trex-rig.js?v=20261221_092647_codex';
import { drawTrex } from './trex-art.js?v=20261221_092647_codex';

const { sin, cos, PI, floor, round, abs } = Math;

const stageCanvas = document.createElement('canvas');
stageCanvas.width = LOGICAL_W;
stageCanvas.height = LOGICAL_H;
const sctx = stageCanvas.getContext('2d');

function hash(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

// Crisp 16-bit rugged Cretaceous prehistoric cycad & araucaria silhouette framing outer edges ONLY!
function drawCretaceousFernTree(c, x, groundY, h, colTrunk, colLeaf, variant = 0) {
  // Tapered rugged scaly prehistoric trunk
  const wBot = variant === 1 ? 8 : 6;
  const wTop = 4;
  c.fillStyle = colTrunk;
  c.beginPath();
  c.moveTo(x - wBot * 0.5, groundY);
  c.lineTo(x - wTop * 0.5, groundY - h);
  c.lineTo(x + wTop * 0.5, groundY - h);
  c.lineTo(x + wBot * 0.5, groundY);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(20, 16, 12, 0.36)';
  for (let y = groundY - h + 6; y < groundY; y += 5) c.fillRect(round(x - wTop * 0.5), round(y), wTop, 2);

  // Rugged layered prehistoric fronds
  const topY = groundY - h;
  c.fillStyle = colLeaf;
  const scale = variant === 1 ? 1.25 : 0.92;
  const fronds = [
    [-28, -4, -15, -15], [-24, 9, -12, -3], [-12, -20, -4, -13],
    [ 28, -4,  15, -15], [ 24, 9,  12, -3], [ 12, -20,  4, -13],
  ];
  for (const [ex, ey, cx, cy] of fronds) {
    c.beginPath();
    c.moveTo(x, topY);
    c.quadraticCurveTo(x + cx * scale, topY + (cy - 4) * scale, x + ex * scale, topY + ey * scale);
    c.quadraticCurveTo(x + cx * scale, topY + (cy + 3) * scale, x, topY + 3);
    c.closePath(); c.fill();
  }
}

function drawCretaceousStage(c, scrollX, f) {
  // 1) Sunlit golden-amber volcanic Cretaceous sky (bright pale amber in center behind T-Rex!)
  const bands = [
    [0,   28, '#4a453c'],
    [28,  58, '#695f4b'],
    [58,  92, '#917f5d'],
    [92, 134, '#bca778'],
    [134, 178, '#dfd09e'], // Bright luminous mist band right behind torso & head for razor silhouette pop!
    [178, 206, '#c7b482'],
  ];
  for (const [y0, y1, col] of bands) {
    c.fillStyle = col;
    c.fillRect(0, y0, LOGICAL_W, y1 - y0);
  }

  // Sun disk glowing through volcanic golden haze (slightly right-of-center)
  const sunX = 336 - (scrollX * 0.04) % 480;
  c.fillStyle = 'rgba(255, 244, 198, 0.22)';
  c.beginPath(); c.arc(sunX, 118, 46, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 248, 214, 0.42)';
  c.beginPath(); c.arc(sunX, 118, 26, 0, PI * 2); c.fill();
  c.fillStyle = '#fff9df';
  c.beginPath(); c.arc(sunX, 118, 13, 0, PI * 2); c.fill();

  // 2) Distant Hell Creek smoking volcanic caldera ridge (parallax 0.10)
  const vx = ((368 - scrollX * 0.10) % 560 + 560) % 560 - 40;
  // Smoke plume drifting calmly upward from caldera
  c.fillStyle = 'rgba(108, 98, 82, 0.30)';
  for (let i = 0; i < 6; i++) {
    const px = vx + i * 11 + sin(f * 0.02 + i) * 3;
    const py = 74 - i * 9;
    c.beginPath(); c.ellipse(px, py, 12 + i * 5, 6 + i * 2.5, 0, 0, PI * 2); c.fill();
  }
  // Distant jagged basalt mountain range
  c.fillStyle = '#7e7459';
  c.beginPath();
  c.moveTo(0, 196);
  c.lineTo(42, 152); c.lineTo(96, 170); c.lineTo(164, 146); c.lineTo(222, 168);
  c.lineTo(298, 156); c.lineTo(vx - 54, 174); c.lineTo(vx - 11, 78); c.lineTo(vx + 11, 78);
  c.lineTo(vx + 58, 172); c.lineTo(480, 154); c.lineTo(480, 196);
  c.closePath(); c.fill();
  // Subtle molten amber caldera glow lip
  c.fillStyle = 'rgba(255, 166, 72, 0.65)';
  c.fillRect(round(vx - 8), 77, 16, 3);

  // 3) Midground misty prehistoric hills & outer-edge cycad forest (parallax 0.25)
  c.fillStyle = '#625c44';
  c.beginPath();
  c.moveTo(0, 210);
  for (let x = 0; x <= LOGICAL_W; x += 24) {
    const h = 182 + sin((x + scrollX * 0.25) * 0.022) * 10 + cos((x + scrollX * 0.25) * 0.05) * 5;
    c.lineTo(x, h);
  }
  c.lineTo(LOGICAL_W, 210); c.closePath(); c.fill();

  // Framing rugged prehistoric cycads strictly at outer left/right edges (varied heights & canopy!)
  const treeSpan = 520;
  for (const [base, ht, vr] of [[18, 68, 1], [54, 42, 0], [442, 46, 0], [472, 74, 1]]) {
    const tx = ((base - scrollX * 0.36) % treeSpan + treeSpan) % treeSpan - 20;
    drawCretaceousFernTree(c, tx, 206, ht, '#3e3a2a', '#484530', vr);
  }

  // 4) Sunlit flat prehistoric valley floor & cracked volcanic basalt earth (GROUND_Y = 224!)
  c.fillStyle = '#9c8c64';
  c.fillRect(0, 204, LOGICAL_W, 18);
  c.fillStyle = '#7c6e4e';
  c.fillRect(0, 216, LOGICAL_W, 8);
  // Crisp ground line highlight
  c.fillStyle = '#b4a174';
  c.fillRect(0, GROUND_Y - 1, LOGICAL_W, 2);
  // Dark volcanic basalt earth layers below GROUND_Y
  c.fillStyle = '#473e30';
  c.fillRect(0, GROUND_Y + 1, LOGICAL_W, 14);
  c.fillStyle = '#322b22';
  c.fillRect(0, GROUND_Y + 15, LOGICAL_W, 16);
  c.fillStyle = '#221d17';
  c.fillRect(0, GROUND_Y + 31, LOGICAL_W, LOGICAL_H - (GROUND_Y + 31));

  // Scrolling ground pebbles, volcanic cracks & low ferns (moves 1:1 with travel!)
  const off = ((scrollX % 64) + 64) % 64;
  for (let gx = -off; gx < LOGICAL_W + 64; gx += 32) {
    const id = round(gx + scrollX);
    c.fillStyle = '#5c503c';
    c.fillRect(round(gx + 4), GROUND_Y + 4, 14, 2);
    c.fillStyle = '#2c251d';
    c.fillRect(round(gx + 12), GROUND_Y + 11, 10, 3);
    c.fillStyle = '#a89668';
    c.fillRect(round(gx + 22), GROUND_Y + 2, 5, 2);
    if ((abs(id) % 3) === 0) {
      c.fillStyle = '#4f5534';
      c.fillRect(round(gx + 8), GROUND_Y - 4, 3, 4);
      c.fillRect(round(gx + 11), GROUND_Y - 3, 2, 3);
    }
  }

  // Subtle drifting golden-amber volcanic embers in background sky
  for (let i = 0; i < 12; i++) {
    const ex = ((hash(i * 19) * LOGICAL_W + f * (0.35 + hash(i * 7) * 0.45) - scrollX * 0.25) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ey = ((hash(i * 31) * 195 - f * (0.25 + hash(i * 11) * 0.35)) % 195 + 195) % 195;
    c.fillStyle = i % 3 === 0 ? 'rgba(255, 196, 98, 0.72)' : 'rgba(255, 240, 192, 0.48)';
    c.fillRect(round(ex), round(ey), 1.5, 1.5);
  }
}

function drawCanyonStage(c, scrollX) {
  const g = c.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#5a7894'); g.addColorStop(0.55, '#9ab2c2'); g.addColorStop(1, '#d8cfb8');
  c.fillStyle = g; c.fillRect(0, 0, LOGICAL_W, GROUND_Y);
  c.fillStyle = '#7a6856';
  c.beginPath(); c.moveTo(0, 212); c.lineTo(80, 148); c.lineTo(190, 174); c.lineTo(310, 138); c.lineTo(420, 168); c.lineTo(480, 144); c.lineTo(480, 212); c.closePath(); c.fill();
  c.fillStyle = '#6a5d4e'; c.fillRect(0, GROUND_Y - 2, LOGICAL_W, 48);
  c.fillStyle = '#483e34'; c.fillRect(0, GROUND_Y + 12, LOGICAL_W, 34);
  const off = ((scrollX % 48) + 48) % 48;
  c.fillStyle = '#8b7b68';
  for (let x = -off; x < LOGICAL_W + 48; x += 48) c.fillRect(round(x), GROUND_Y + 2, 26, 4);
}

function drawPaperStage(c) {
  c.fillStyle = '#ebe5d4'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  c.strokeStyle = 'rgba(90, 82, 66, 0.14)'; c.lineWidth = 1;
  for (let x = 0; x < LOGICAL_W; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, LOGICAL_H); c.stroke(); }
  for (let y = 0; y < LOGICAL_H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(LOGICAL_W, y); c.stroke(); }
  c.fillStyle = '#cfc5ab'; c.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
  c.fillStyle = '#6e6450'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1.5);
}

function drawGreenStage(c) {
  c.fillStyle = '#00ff00'; c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  c.fillStyle = '#00d800'; c.fillRect(0, GROUND_Y, LOGICAL_W, 1);
}

// Phase 2: Hell Creek Sunlit Cretaceous River Foreground Water Overlay (rendered OVER submerged lower legs when waterLevel > 0!)
function drawHellCreekWaterOverlay(c, rig, scrollX, f) {
  const wl = rig.waterLevel || 0;
  if (wl <= 1) return;
  const wy = round(GROUND_Y - wl);
  c.save();
  // Translucent amber-teal Cretaceous river depth layers (lets 3-seg swimming legs stay visibly legible underwater!)
  const wg = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  wg.addColorStop(0.00, 'rgba(92, 146, 134, 0.52)');
  wg.addColorStop(0.28, 'rgba(54, 102, 98, 0.64)');
  wg.addColorStop(0.75, 'rgba(28, 58, 60, 0.78)');
  wg.addColorStop(1.00, 'rgba(18, 36, 40, 0.88)');
  c.fillStyle = wg;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Crisp sunlit golden-foam waterline crest + scrolling current ripples
  const off = ((scrollX * 1.15 + f * 1.2) % 48 + 48) % 48;
  c.fillStyle = 'rgba(232, 244, 224, 0.72)';
  for (let x = -off; x < LOGICAL_W + 48; x += 24) {
    const waveY = wy + round(sin((x + f * 2) * 0.08) * 1.2);
    c.fillRect(round(x), waveY, 16, 1.5);
  }
  c.fillStyle = 'rgba(186, 226, 212, 0.34)';
  for (let row = 0; row < 3; row++) {
    const ry = wy + 6 + row * 10;
    const rOff = ((scrollX * (1.0 - row * 0.15) + f * (0.9 + row * 0.2)) % 64 + 64) % 64;
    for (let x = -rOff; x < LOGICAL_W + 64; x += 40) {
      c.fillRect(round(x + row * 11), ry, 18 - row * 3, 1.5);
    }
  }
  // White foaming wake rings right around T-Rex's submerged chest & legs!
  const wakeXs = [rig.nearLeg.foot[0], rig.farLeg.foot[0], rig.pelvis[0] + rig.facing * 26];
  for (const wx of wakeXs) {
    c.strokeStyle = 'rgba(236, 248, 236, 0.66)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(wx, wy + 1.5, 16 + sin(f * 0.25) * 3, 2.8, 0, 0, PI * 2);
    c.stroke();
  }
  c.restore();
}

export function renderTrexFrame(outCtx, sheet, fInt, state = {}) {
  const n = sheet.n || 1;
  const f = clamp(fInt, 0, n - 1);
  const baseParams = sheet.eval(f, state);

  // Merge live user rig inspection slider offsets cleanly!
  const merged = {
    ...baseParams,
    pitchDeg: (baseParams.pitchDeg || 0) + (state.spinePitchDeg || 0),
    arch: (baseParams.arch || 0) + (state.archOffset || 0),
    neckPitchDeg: (baseParams.neckPitchDeg || 0) + (state.neckPitchDeg || 0),
    headPitchDeg: (baseParams.headPitchDeg || 0) + (state.headPitchDeg || 0),
    tailWaveAmp: (baseParams.tailWaveAmp ?? 0.10) * (state.tailWaveScale ?? 1.0),
    headYawDeg: abs(state.headYawOffset || 0) > 1 ? state.headYawOffset : (baseParams.headYawDeg || 0),
    fatigue: Math.max(baseParams.fatigue || 0, state.fatigue || 0),
  };

  const rig = buildTrexRig(merged);
  const travel = sheet.travel || 0;
  const baseLap = travel * (state.lap || 0);
  const scrollX = (rig.scrollX !== null && rig.scrollX !== undefined)
    ? rig.scrollX + baseLap
    : travel * ((state.lap || 0) + f / n);

  // Draw crisp 480x270 stage
  sctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  const stageMode = state.stage || 'cretaceous';
  if (stageMode === 'cretaceous') drawCretaceousStage(sctx, scrollX, f);
  else if (stageMode === 'canyon') drawCanyonStage(sctx, scrollX);
  else if (stageMode === 'paper') drawPaperStage(sctx);
  else drawGreenStage(sctx);

  // Camera zoom, horizontal flip & subtle seismic camera shake
  sctx.save();
  const shake = state.fx !== false ? (rig.cameraShake || 0) : 0;
  const sx = shake > 0.1 ? (sin(f * 37.3) * shake) : 0;
  const sy = shake > 0.1 ? (cos(f * 51.7) * shake * 0.72) : 0;
  const zoom = clamp(state.zoom || 1, 1, 3.0);
  const pivotX = rig.pelvis[0] + 24;
  const pivotY = rig.pelvis[1] + 10;
  const focusT = clamp(zoom - 1, 0, 1);
  const focusX = LOGICAL_W * 0.5 + (pivotX - LOGICAL_W * 0.5) * focusT;
  const focusY = LOGICAL_H * 0.5 + (pivotY - LOGICAL_H * 0.5) * focusT;

  sctx.translate(LOGICAL_W * 0.5 + sx, LOGICAL_H * 0.5 + sy);
  sctx.scale(zoom * (state.flip ? -1 : 1), zoom);
  sctx.translate(-focusX, -focusY);

  const landmarks = drawTrex(sctx, rig, {
    fx: state.fx !== false,
    bones: !!state.bones,
    expr: state.expr || 'auto',
    damage: state.damage,
    scaleRef: state.scaleRef || 'off',
  });
  if (rig.waterLevel > 1 && stageMode !== 'green') {
    drawHellCreekWaterOverlay(sctx, rig, scrollX, f);
  }
  sctx.restore();

  // Nearest-neighbor pixel-perfect blit to 1440x810 display canvas!
  const ow = outCtx.canvas.width, oh = outCtx.canvas.height;
  outCtx.save();
  outCtx.imageSmoothingEnabled = false;
  outCtx.clearRect(0, 0, ow, oh);
  drawPixelView(outCtx, stageCanvas, 0, 0, LOGICAL_W, LOGICAL_H, ow, oh);
  outCtx.restore();

  return { rig, landmarks };
}
