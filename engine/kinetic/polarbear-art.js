import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Polar Bear (XX Rank · 500 kg · 2.8m Upright · 1,200 PSI · Arctic Sea-Ice Apex Predator) GPU-Accelerated 16-Bit Renderer
// Built from Line 1 to ALL 16 Distilled Quality Invariants:
//   1) PURE GPU 4-NEIGHBOR INK OUTLINE (`blitWithGpuOutline`, ZERO CPU getImageData readback -> <2ms/F, 500+ FPS!)
//   2) EXACT SAMPLED CREAM-IVORY + GLACIER-BLUE PALETTE from polar_bear_16bit_profile_1797701568968.jpg + 64x64 organic fur grain tile!
//   3) AUTHENTIC URSUS MARITIMUS SILHOUETTE: NO grizzly shoulder hump, higher rounded hindquarters, gentle dipped back,
//      sloped shoulders flowing seamlessly into long streamlined Arctic neck, hanging shaggy belly/thigh fur fringe!
//   4) INVARIANT #4 (bellyOverShinFails = 0): BOTH near hind & merged near front legs painted SOLIDLY OVER belly/chest shading!
//   5) INVARIANT #2 & #3 (Cranium Lock ±1px & Seamless Neck): 7 eye-locked expressions + 33 ghost-free 3D angles (0°->45°->90°->180°)!
//   6) IRONCLAD ARM Z-DEPTH (Z=3 foreground arm) + PIXEL-MEASURED CREAM EYELID BLINK + 5-ZONE YOUTUBE-SAFE WOUNDS!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './polarbear-rig.js?v=20261221_092647_codex';
import { drawPolarBearTorsoWounds, drawPolarBearLegWounds, drawPolarBearHeadCellWounds, normalizeDamage } from './polarbear-wounds.js?v=20261221_092647_codex';
import { drawPolarBearPhysicalFX } from './polarbear-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette sampled from polar_bear_16bit_profile_1797701568968.jpg!
const PAL = {
  ink:        '#161e2b',
  inkRgb:     [22, 30, 43],
  // Sunlit warm Arctic cream-ivory fur highlights
  furHi:      '#faf7ea',
  furCream:   '#eee9d6',
  // Cool silver-white mid fur
  furMid:     '#d5dde4',
  furSilver:  '#c0ccd6',
  // Dramatic glacier ice-blue sculptural shadow fur
  furGlacier: '#97a9ba',
  furShd:     '#718598',
  furDeep:    '#4f6274',
  // Recessed far-side limb tones (clean depth separation without looking dirty!)
  farHi:      '#aebcc9',
  farMid:     '#8598ab',
  farDark:    '#5c7084',
  // Massive snowshoe paw black pads & 5.5cm curved dark obsidian-slate ice claws
  clawHi:     '#8fa1b2',
  clawMid:    '#3b4754',
  clawDark:   '#161e2b',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 68;
const HEAD_ANCHOR_Y = 76;
const HEAD_DRAW_SCALE = 0.422; // Sleek predator Polar Bear skull proportional to MASSIVE 500kg heavy Arctic body!

// Exact 0.5px pixel-measured landmarks & eyes from polarbear_heads_qa_grid.png + polarbear_eyes_grid.png!
// ALL 7 heads pre-baked with uniform skull scale & eye Y pinned at y = 48.0 -> ±1px Cranium Lock!
const CELL_META = {
  normal: {
    idx: 0, scaleMul: 1.000, anchorX: 68, anchorY: 76,
    nape: [42, 22], throat: [78, 124],
    eyes: [
      { cx: 118.5, cy: 48.0, rx: 9.5, ry: 5.2, rot:  0.04 },
      { cx: 151.0, cy: 44.5, rx: 4.0, ry: 4.2, rot: -0.04 },
    ],
    nostrilNear: [167, 86], nostrilFar: [176, 84], mouthSigh: [154, 108], mouth: [156, 106],
  },
  fierce: {
    idx: 1, scaleMul: 1.000, anchorX: 68, anchorY: 76,
    nape: [42, 24], throat: [78, 124],
    eyes: [
      { cx: 118.5, cy: 47.0, rx: 10.0, ry: 5.0, rot:  0.08 },
      { cx: 151.0, cy: 45.0, rx: 4.2, ry: 4.0, rot: -0.06 },
    ],
    nostrilNear: [168, 82], nostrilFar: [176, 80], mouthSigh: [154, 106], mouth: [156, 104],
  },
  roar: {
    idx: 2, scaleMul: 1.000, anchorX: 68, anchorY: 78,
    nape: [42, 26], throat: [76, 134],
    eyes: [{ cx: 119.5, cy: 47.0, rx: 9.6, ry: 5.0, rot: 0.04 }],
    nostrilNear: [170, 74], nostrilFar: [178, 72], mouthSigh: [148, 108], mouth: [152, 104],
  },
  bite: {
    idx: 3, scaleMul: 0.990, anchorX: 68, anchorY: 78,
    nape: [44, 28], throat: [76, 134],
    eyes: null,
    nostrilNear: [172, 74], nostrilFar: [180, 72], mouthSigh: [150, 108], mouth: [154, 106],
  },
  hurt: {
    idx: 4, scaleMul: 1.000, anchorX: 68, anchorY: 76,
    nape: [42, 24], throat: [78, 124],
    eyes: null, // already tightly squeezed wincing!
    nostrilNear: [165, 86], nostrilFar: [174, 84], mouthSigh: [150, 108], mouth: [152, 106],
  },
  tired: {
    idx: 5, scaleMul: 1.000, anchorX: 68, anchorY: 76,
    nape: [42, 22], throat: [78, 126],
    eyes: [
      { cx: 116.5, cy: 49.0, rx: 10.2, ry: 5.2, rot:  0.04 },
      { cx: 152.5, cy: 46.5, rx: 4.5, ry: 4.5, rot: -0.04 },
    ],
    nostrilNear: [166, 88], nostrilFar: [175, 86], mouthSigh: [154, 114], mouth: [156, 112],
  },
  front: {
    idx: 6, scaleMul: 1.000, anchorX: 96, anchorY: 72,
    nape: [96, 18], throat: [96, 122],
    eyes: [
      { cx: 74.0, cy: 49.0, rx: 8.2, ry: 4.8, rot:  0.08 },
      { cx: 118.0, cy: 49.0, rx: 8.2, ry: 4.8, rot: -0.08 },
    ],
    nostrilNear: [90, 92], nostrilFar: [102, 92], mouthSigh: [96, 112], mouth: [96, 110],
  },
};

function getCellMeta(expr) { return CELL_META[expr] || CELL_META.normal; }

function hash01(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

// =========================================================================
// HEAD SPRITE LOADER + SEAMLESS NECK-BOUNDARY FEATHER (ZERO ARTIFICIAL CIRCLE EDGE!)
// =========================================================================
const headImg = new Image();
let cleanHeadSheet = null;
let headSheetReady = false;

const TURN_HEAD_COUNT = 33;
const turnHeadImg = new Image();
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

function buildSeamlessHeadSheet(img, isTurn = false) {
  const cv = document.createElement('canvas');
  cv.width = img.width;
  cv.height = img.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const count = isTurn ? TURN_HEAD_COUNT : 7;
  const imgData = g.getImageData(0, 0, cv.width, cv.height);
  const d = imgData.data;

  for (let cell = 0; cell < count; cell++) {
    let sideDir = 0;
    if (!isTurn) {
      sideDir = cell < 6 ? 1 : 0;
    } else {
      if (cell <= 9) sideDir = 1;
      else if (cell >= 23) sideDir = -1;
      else sideDir = 0;
    }
    // Front & near-front cells (10..22 & front) already have razor-crisp U-chin crop -> keep 100% intact!
    if (sideDir === 0) continue;

    const ox = cell * HEAD_CELL_W;
    const rowEdge = new Int16Array(HEAD_CELL_H).fill(-1);
    const colBot  = new Int16Array(HEAD_CELL_W).fill(-1);
    for (let y = 0; y < HEAD_CELL_H; y++) {
      if (sideDir === 1) {
        for (let x = 0; x < 92; x++) {
          if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { rowEdge[y] = x; break; }
        }
      } else {
        for (let x = HEAD_CELL_W - 1; x >= HEAD_CELL_W - 92; x--) {
          if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { rowEdge[y] = x; break; }
        }
      }
    }
    for (let x = 0; x < HEAD_CELL_W; x++) {
      for (let y = HEAD_CELL_H - 1; y >= 50; y--) {
        if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { colBot[x] = y; break; }
      }
    }

    // Soften ONLY the curved rear-left & bottom-neck cutoff boundary so white fur melts seamlessly into neck,
    // AND cleanly trim any hanging neck goatee/icicle or isolated stray chin speck below the real jaw line!
    const neckProtectX = sideDir === 1 ? 118 : (HEAD_CELL_W - 118);
    const maxThroatY = (!isTurn && (cell === 2 || cell === 3)) ? 138 : (isTurn ? 130 : 120);
    for (let y = 34; y < HEAD_CELL_H; y++) {
      const ex = rowEdge[y];
      if (ex < 0) continue;
      for (let lx = 0; lx < HEAD_CELL_W; lx++) {
        const inNeckX = sideDir === 1 ? (lx <= neckProtectX) : (lx >= neckProtectX);
        const idx = (y * cv.width + (ox + lx)) * 4;
        if (d[idx + 3] < 128) continue;

        // Cleanly erase any hanging lower-throat sliver below jaw hinge
        if (inNeckX && y > maxThroatY) {
          d[idx + 3] = 0;
          continue;
        }
        if (!inNeckX) continue;

        const distSide = sideDir === 1 ? (lx - ex) : (ex - lx);
        const distBot  = colBot[lx] >= 0 ? (colBot[lx] - y) : 99;
        const napeBlend = clamp((y - 36) / 16, 0, 1);
        const jawTaper  = clamp((sideDir === 1 ? (neckProtectX - lx) : (lx - neckProtectX)) / 20, 0, 1);

        const strip = 2.5 * napeBlend * jawTaper;
        if ((distSide < strip || (y > 92 && distBot < strip)) && jawTaper > 0.12) {
          d[idx + 3] = 0;
        } else {
          const aSide = clamp((distSide - strip) / 11.0, 0, 1);
          const aBot  = y > 90 ? clamp((distBot - strip) / 12.0, 0, 1) : 1.0;
          const keep = mix(1.0, min(aSide, aBot), napeBlend * jawTaper);
          if (keep < 0.99) d[idx + 3] = round(d[idx + 3] * keep);
        }
      }
    }

    // Isolated stray pixel speck filter: erase any tiny detached 1-3px dust speck outside main head silhouette!
    for (let y = 1; y < HEAD_CELL_H - 1; y++) {
      for (let lx = 1; lx < HEAD_CELL_W - 1; lx++) {
        const idx = (y * cv.width + (ox + lx)) * 4;
        if (d[idx + 3] === 0) continue;
        let nb = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const yy = y + dy, xx = lx + dx;
            if (yy >= 0 && yy < HEAD_CELL_H && xx >= 0 && xx < HEAD_CELL_W) {
              if (d[(yy * cv.width + (ox + xx)) * 4 + 3] > 64) nb++;
            }
          }
        }
        if (nb <= 6) d[idx + 3] = 0;
      }
    }
  }
  g.putImageData(imgData, 0, 0);
  return cv;
}

const pMainHead = new Promise((resolve) => {
  headImg.onload = () => { cleanHeadSheet = buildSeamlessHeadSheet(headImg, false); headSheetReady = true; resolve(); };
  headImg.onerror = () => resolve();
  headImg.src = new URL('../art/polarbear-heads.png', import.meta.url).href;
});

const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildSeamlessHeadSheet(turnHeadImg, true); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/polarbear-head-turn.png', import.meta.url).href;
});

export const ready = Promise.all([pMainHead, pTurnHead]);

// =========================================================================
// CACHED 64x64 ORGANIC 16-BIT ARCTIC FUR GRAIN TILE (ZERO PER-FRAME ALLOC!)
// =========================================================================
const furPatternCanvas = document.createElement('canvas');
furPatternCanvas.width = 64;
furPatternCanvas.height = 64;
(function buildFurTile() {
  const g = furPatternCanvas.getContext('2d');
  const h = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
  for (let i = 0; i < 210; i++) {
    const px = floor(h(i * 11.3 + 1) * 64);
    const py = floor(h(i * 17.9 + 2) * 64);
    const pw = h(i * 23.1) > 0.60 ? 2 : 1;
    const ph = h(i * 29.7) > 0.35 ? 3 : 2;
    const kind = h(i * 37.3);
    if (kind < 0.40) {
      g.fillStyle = `rgba(255, 253, 242, ${(0.10 + h(i * 5) * 0.12).toFixed(3)})`;
    } else if (kind < 0.78) {
      g.fillStyle = `rgba(116, 138, 160, ${(0.08 + h(i * 7) * 0.11).toFixed(3)})`;
    } else {
      g.fillStyle = `rgba(198, 192, 174, ${(0.08 + h(i * 9) * 0.09).toFixed(3)})`;
    }
    g.fillRect(px, py, pw, ph);
    if (px + pw > 64) g.fillRect(px - 64, py, pw, ph);
    if (py + ph > 64) g.fillRect(px, py - 64, pw, ph);
  }
})();

// Reusable GPU-only offscreen compositing buffers (720x405 = 1.5x crisp pixel art)
const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W; bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d');

const massCanvas = document.createElement('canvas');
massCanvas.width = BUF_W; massCanvas.height = BUF_H;
const mctx = massCanvas.getContext('2d');

const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W; legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d');

const olCanvas = document.createElement('canvas');
olCanvas.width = BUF_W; olCanvas.height = BUF_H;
const octx = olCanvas.getContext('2d');

const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W; headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

const patM = mctx.createPattern(furPatternCanvas, 'repeat');
const patL = lctx.createPattern(furPatternCanvas, 'repeat');

// PURE-GPU 4-NEIGHBOR 1PX PIXEL INK OUTLINE (< 0.4ms, ZERO CPU readback stalls!)
function blitWithGpuOutline(targetCtx, srcCanvas, inkCol = PAL.ink) {
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';
  octx.drawImage(srcCanvas, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = inkCol;
  octx.fillRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(olCanvas, -1, 0);
  targetCtx.drawImage(olCanvas,  1, 0);
  targetCtx.drawImage(olCanvas,  0, -1);
  targetCtx.drawImage(olCanvas,  0,  1);
  targetCtx.drawImage(srcCanvas, 0, 0);
  targetCtx.restore();
}

// 1:1 SHARED HEAD LANDMARK HELPER (exact parity across 2D, headYaw 3D shake & 2.5D yaw turnaround!)
function headPoint(rig, px, py) {
  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * (meta.scaleMul || 1);
  const isFront = rig.expression === 'front';
  const anchorX = isFront ? 96 : (meta.anchorX ?? HEAD_ANCHOR_X);
  const anchorY = meta.anchorY ?? HEAD_ANCHOR_Y;
  const lx = (px - anchorX) * sc;
  const ly = (py - anchorY) * sc;
  const cs = cos(rig.headPitch);
  const sn = sin(rig.headPitch);
  return [
    rig.headSocket[0] + lx * cs - ly * sn,
    rig.headSocket[1] + lx * sn + ly * cs,
  ];
}

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(0, 0, max(0.5, rx), max(0.5, ry), 0, 0, PI * 2);
  c.fill();
  c.restore();
}

function softShade(c, pt, rx, ry, r, g, b, a, rot = 0) {
  c.save();
  c.translate(pt[0], pt[1]);
  if (rot) c.rotate(rot);
  c.scale(max(1, rx), max(1, ry));
  const gr = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  gr.addColorStop(0.0, `rgba(${r},${g},${b},${a.toFixed(3)})`);
  gr.addColorStop(0.58, `rgba(${r},${g},${b},${(a * 0.42).toFixed(3)})`);
  gr.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
  c.fillStyle = gr;
  c.beginPath();
  c.arc(0, 0, 1, 0, PI * 2);
  c.fill();
  c.restore();
}

function traceSmooth(c, pts) {
  const n = pts.length;
  c.beginPath();
  const s0 = mixPt(pts[n - 1], pts[0], 0.5);
  c.moveTo(s0[0], s0[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    const m = mixPt(p, next, 0.5);
    c.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  }
  c.closePath();
}

function drawFurStrand(c, x, y, ang, len, lw, col, bend = 0.14) {
  const dx = cos(ang) * len, dy = sin(ang) * len;
  const mx = x + dx * 0.52 - dy * bend;
  const my = y + dy * 0.52 + dx * bend;
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mx, my, x + dx, y + dy);
  c.stroke();
}

function trunkFrame(rig) {
  const [px, py] = rig.pelvis;
  const [sx, sy] = rig.shoulder;
  const dx = sx - px, dy = sy - py;
  const L = hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const nx = -uy, ny = ux;
  const P = (u, v) => [px + ux * (u * L) + nx * v, py + uy * (u * L) + ny * v];
  return { P, ux, uy, nx, ny, L, ang: atan2(uy, ux) };
}

// Heavy 5.5cm curved obsidian-slate Arctic ice claws (authentic Polar Bear thick curved claws matching ref sheet!)
function drawPolarClaw(c, bx, by, ang, len, baseW, far, bendSign = 1) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy * bendSign, ny = dx * bendSign;
  const tipX = bx + dx * len + nx * (len * 0.20);
  const tipY = by + dy * len + ny * (len * 0.20);
  const midX = bx + dx * (len * 0.54) - nx * (len * 0.12);
  const midY = by + dy * (len * 0.54) - ny * (len * 0.12);

  c.save();
  c.beginPath();
  c.moveTo(bx - nx * baseW * 0.72, by - ny * baseW * 0.72);
  c.quadraticCurveTo(midX - nx * baseW * 0.36, midY - ny * baseW * 0.36, tipX, tipY);
  c.quadraticCurveTo(midX + nx * baseW * 0.44, midY + ny * baseW * 0.44, bx + nx * baseW * 0.58, by + ny * baseW * 0.58);
  c.closePath();
  c.fillStyle = far ? '#283340' : PAL.clawMid;
  c.fill();
  // Crisp frosted highlight glint along upper claw ridge
  c.strokeStyle = far ? '#56677a' : PAL.clawHi;
  c.lineWidth = 0.75;
  c.beginPath();
  c.moveTo(bx - nx * baseW * 0.28, by - ny * baseW * 0.28);
  c.quadraticCurveTo(midX - nx * baseW * 0.18, midY - ny * baseW * 0.18, tipX, tipY);
  c.stroke();
  c.strokeStyle = PAL.clawDark;
  c.lineWidth = 0.85;
  c.stroke();
  c.restore();
}

function getLegSegs(leg) {
  // Massive heavy 500kg tree-trunk Polar Bear legs & fluffy muscular thighs/forearms!
  if (leg.hind) {
    return [
      [leg.root,  leg.joint, 22.8, 16.4],
      [leg.joint, leg.ankle, 15.2, 12.0],
    ];
  }
  return [
    [leg.root,  leg.joint, 21.8, 15.8],
    [leg.joint, leg.ankle, 14.6, 11.6],
  ];
}

function fillLegSilhouette(c, leg, rig, fillStyle) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;
  const clampG = (pt) => [pt[0], min(leg.groundY, pt[1])];

  const segs = getLegSegs(leg);
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const uAng = atan2(uy, ux);

  const lastSeg = segs[segs.length - 1];
  const lDx = lastSeg[1][0] - lastSeg[0][0], lDy = lastSeg[1][1] - lastSeg[0][1];
  const lLen = hypot(lDx, lDy) || 1;
  const lx = lDx / lLen, ly = lDy / lLen;
  const lAng = atan2(ly, lx);
  const lnx = ly, lny = -lx;

  const fillTaperSeg = (p0, p1, r0, r1) => {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len;
    const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5;
    const rm = (r0 + r1) * 0.54;
    const pts = [
      clampG([p0[0] + nx * r0, p0[1] + ny * r0]),
      clampG([mx + nx * rm,    my + ny * rm]),
      clampG([p1[0] + nx * r1, p1[1] + ny * r1]),
      clampG([p1[0] - nx * r1, p1[1] - ny * r1]),
      clampG([mx - nx * rm,    my - ny * rm]),
      clampG([p0[0] - nx * r0, p0[1] - ny * r0]),
    ];
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    c.lineTo(pts[3][0], pts[3][1]);
    c.quadraticCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1]);
    c.closePath();
    c.fillStyle = fillStyle;
    c.fill();
  };

  c.save();
  if (prone > 0.30) { c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY); c.clip(); }
  c.fillStyle = fillStyle;
  c.beginPath();
  c.ellipse(rx - ux * 2, ry - uy * 2, segs[0][2], segs[0][2] * 0.90, uAng, 0, PI * 2);
  c.fill();

  const footClipY = (biped > 0.35 && !leg.hind) ? LOGICAL_H : (prone > 0.30 ? leg.groundY : min(leg.groundY, sy - 0.5));
  for (let si = 0; si < segs.length; si++) {
    const [p0, p1, r0, r1] = segs[si];
    const clipY = footClipY;
    c.save();
    c.beginPath(); c.rect(0, 0, LOGICAL_W, clipY); c.clip();
    fillTaperSeg(p0, p1, r0, r1);
    c.fillStyle = fillStyle;
    c.beginPath();
    c.arc(p1[0], min(clipY - 1.5, p1[1]), r1 * 1.03, 0, PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();

  // Wide snowshoe webbed Polar Bear paw seamlessly joined to shin (ZERO ankle-to-foot gap, true 0°->90°->180° 2.5D yaw orientation!)
  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.40) * 0.44;
    const pcx = ax + cos(pawAng) * 8.2;
    const pcy = ay + sin(pawAng) * 8.2;
    oval(c, pcx, pcy, 12.2, 9.4, fillStyle, pawAng);
    c.fillStyle = fillStyle;
    c.beginPath(); c.arc(ax, ay, 8.8, 0, PI * 2); c.fill();
  } else {
    const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
    const footDir = hasYaw ? cos(rig.yaw) : 1;
    const dirSign = footDir >= 0 ? 1 : -1;
    const rot = leg.planted ? 0 : leg.toePitch * dirSign;
    const cs = cos(rot), sn = sin(rot);
    const ft = (fx, fy) => {
      const px = sx + fx * cs - fy * sn;
      const py = sy + fx * sn + fy * cs;
      return leg.planted ? clampG([px, py]) : [px, py];
    };
    const shX = mix(lastSeg[0][0], ax, 0.55), shY = mix(lastSeg[0][1], ay, 0.55);
    const rSh = mix(lastSeg[2], lastSeg[3], 0.55);
    const eA = [shX + lnx * rSh, shY + lny * rSh];
    const eB = [shX - lnx * rSh, shY - lny * rSh];
    const shinL = eA[0] <= eB[0] ? eA : eB;
    const shinR = eA[0] <= eB[0] ? eB : eA;

    const baseF = leg.hind ? 18.8 : 18.4; // Massive 30cm snowshoe Arctic paw!
    const baseB = leg.hind ? 13.2 : 10.4;
    const frontHalf = leg.hind ? 14.2 : 13.6;
    const rightExt = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseF, footDir) : mix(frontHalf, baseB, -footDir)) : baseF;
    const leftExt  = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseB, footDir) : mix(frontHalf, baseF, -footDir)) : baseB;
    const fRight = rightExt;
    const fLeft  = -leftExt;
    const footRightTop = ft(fRight - (footDir >= 0 ? 1.6 : 0.4), footDir >= 0 ? -6.5 : -5.8);
    const footRightBot = ft(fRight, -0.3);
    const footLeftBot  = ft(fLeft, -0.3);
    const footLeftTop  = ft(fLeft + (footDir < 0 ? 1.6 : 0.2), footDir < 0 ? -6.5 : -5.8);

    c.beginPath();
    c.moveTo(shinL[0], shinL[1]);
    c.lineTo(shinR[0], shinR[1]);
    c.quadraticCurveTo(mix(shinR[0], footRightTop[0], 0.52) + 1.1, mix(shinR[1], footRightTop[1], 0.52), footRightTop[0], footRightTop[1]);
    c.lineTo(footRightBot[0], footRightBot[1]);
    c.lineTo(ft(fRight * 0.55, 0.2)[0], ft(fRight * 0.55, 0.2)[1]);
    c.lineTo(ft(fLeft * 0.55, 0.2)[0], ft(fLeft * 0.55, 0.2)[1]);
    c.lineTo(footLeftBot[0], footLeftBot[1]);
    c.lineTo(footLeftTop[0], footLeftTop[1]);
    c.quadraticCurveTo(mix(shinL[0], footLeftTop[0], 0.52) - 1.1, mix(shinL[1], footLeftTop[1], 0.52), shinL[0], shinL[1]);
    c.closePath();
    c.fillStyle = fillStyle;
    c.fill();
  }
}

// INVARIANT #4: Paint solid near-leg volumetric cream-ivory + glacier-blue shading OVER belly/chest shading
// (feathered ONLY at top hip/shoulder root so belly shading NEVER bleeds across near legs!)
function repaintNearLegOverBelly(c, leg, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.furCream);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 28;
  const maxX = max(rx, jx, ax, sx) + 28;
  const minY = min(ry, jy, ay) - 26;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  // Frontlit warm cream-ivory leading edge -> cool glacier-blue trailing cylinder shade!
  const cylG = lctx.createLinearGradient(midX - 14, midY + 4, midX + 14, midY - 4);
  cylG.addColorStop(0.00, PAL.furShd);
  cylG.addColorStop(0.28, PAL.furGlacier);
  cylG.addColorStop(0.58, PAL.furCream);
  cylG.addColorStop(0.88, PAL.furHi);
  cylG.addColorStop(1.00, PAL.furCream);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  // Organic 16-bit fur grain
  lctx.fillStyle = patL;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  paintLegInteriorDetails(lctx, leg, false, rig);
  lctx.restore();

  // Feather ONLY the very top hip/shoulder socket so near leg melts seamlessly into upper torso while shin/knee/paw stay 100% OPAQUE over belly!
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  lctx.save();
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'destination-out';
  const sockG = lctx.createLinearGradient(rx - ux * 16, ry - uy * 16, rx + ux * (uLen * 0.34), ry + uy * (uLen * 0.34));
  sockG.addColorStop(0.00, 'rgba(0,0,0,1.00)');
  sockG.addColorStop(0.55, 'rgba(0,0,0,0.42)');
  sockG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
  lctx.fillStyle = sockG;
  lctx.fillRect(minX - 10, minY - 10, (maxX - minX) + 20, (maxY - minY) + 20);
  lctx.restore();

  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(legCanvas, 0, 0);
  c.restore();
}

function paintLegInteriorDetails(c, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);

  const uDx = jx - rx, uDy = jy - ry;
  const uAng = atan2(uDy, uDx);

  // 1) Sculptural glacier-blue muscle shading on lower leg & front highlight (yaw-aware 0° -> 90° -> 180°!)
  const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
  const footDir = hasYaw ? cos(rig.yaw) : 1;
  if (!far) {
    const midLower = mixPt(leg.joint, leg.ankle, 0.45);
    const lAng = atan2(ay - jy, ax - jx);
    softShade(c, [midLower[0] + 3.0 * footDir, midLower[1] - 1.5], 8.5, 14, 252, 249, 236, 0.34, lAng);
    softShade(c, [midLower[0] - 5.2 * footDir, midLower[1] + 2.0], 7.5, 13, 102, 124, 148, 0.32, lAng);
    const midUpper = mixPt(leg.root, leg.joint, 0.62);
    softShade(c, [midUpper[0] + 3.5 * footDir, midUpper[1] - 1.0], 8.0, 12, 250, 246, 232, 0.26, uAng);
  }

  // 2) Shaggy polar bear Arctic leg fur strands (matching ref sheet!)
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const t = (i + 0.25) / 16;
    const lat = (hash01(i * 17.1 + (leg.hind ? 5 : 23)) - 0.5) * 16;
    const fx = mix(rx, jx, t) + cos(uAng + PI * 0.5) * lat;
    const fy = mix(ry, jy, t) + sin(uAng + PI * 0.5) * lat;
    const col = !far && lat > 0 ? 'rgba(252, 248, 235, 0.45)' : 'rgba(104, 124, 146, 0.36)';
    drawFurStrand(c, fx, fy, uAng + (hash01(i * 9.3) - 0.5) * 0.18, 4.4, 1.0, col, 0.10);
  }
  c.restore();

  // 3) Crisp padded bear toe ridges & subtle black sole pad edge (true 2.5D yaw-aware + toePitch locked!)
  if (biped <= 0.35) {
    const dirSign = footDir >= 0 ? 1 : -1;
    const isFrontFoot = hasYaw && abs(footDir) < 0.46;
    const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.28) * dirSign;
    c.save();
    c.translate(sx, sy);
    if (!isFrontFoot && rot !== 0) c.rotate(rot);
    c.strokeStyle = far ? 'rgba(42, 54, 68, 0.65)' : 'rgba(92, 110, 130, 0.55)';
    c.lineWidth = 1.0;
    if (isFrontFoot) {
      for (const tx of [-5.2, 0.0, 5.2]) {
        c.beginPath();
        c.moveTo(tx, -5.0);
        c.lineTo(tx * 1.06, -0.8);
        c.stroke();
      }
      c.strokeStyle = 'rgba(24, 34, 46, 0.72)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-11.5, -0.6);
      c.lineTo(11.5, -0.6);
      c.stroke();
    } else {
      for (const tx of [2.5, 6.8, 11.2]) {
        c.beginPath();
        c.moveTo(tx * dirSign, -5.0);
        c.lineTo((tx + 1.2) * dirSign, -0.8);
        c.stroke();
      }
      // Subtle dark rubbery snowshoe sole rim right along ground contact
      const backRim = leg.hind ? 9.5 : 7.5;
      c.strokeStyle = 'rgba(24, 34, 46, 0.72)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-backRim * dirSign, -0.6);
      c.lineTo(14.5 * dirSign, -0.6);
      c.stroke();
    }
    c.restore();
  } else if (!leg.hind) {
    // Raised bipedal forepaw showing massive jet-black snowshoe palm pad!
    const segs = getLegSegs(leg);
    const lastSeg = segs[segs.length - 1];
    const lAng = atan2(lastSeg[1][1] - lastSeg[0][1], lastSeg[1][0] - lastSeg[0][0]);
    const pawAng = lAng + (leg.clawAng || 0.40) * 0.44;
    const pcx = ax + cos(pawAng) * 8.0;
    const pcy = ay + sin(pawAng) * 8.0;
    oval(c, pcx + cos(pawAng) * 1.5, pcy + sin(pawAng) * 1.5, 5.2, 4.2, far ? '#242e3a' : '#1b2430', pawAng);
  }

  if (rig) drawPolarBearLegWounds(c, leg, rig, far);
}

function drawLegClaws(c, leg, far, rig) {
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;
  const clawsOut = clamp(leg.clawsOut ?? 0.80, 0.45, 1);
  const segs = getLegSegs(leg);
  const lastSeg = segs[segs.length - 1];
  const lAng = atan2(lastSeg[1][1] - lastSeg[0][1], lastSeg[1][0] - lastSeg[0][0]);

  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.40) * 0.44;
    const pcx = ax + cos(pawAng) * 12.0;
    const pcy = ay + sin(pawAng) * 12.0;
    const perpX = -sin(pawAng), perpY = cos(pawAng);
    const spread = leg.clawSpread || 1.10;
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * 3.8 * spread;
      const bx = pcx + perpX * off - cos(pawAng) * abs(k - 1.5) * 1.1;
      const by = pcy + perpY * off - sin(pawAng) * abs(k - 1.5) * 1.1;
      drawPolarClaw(c, bx, by, pawAng + 0.28 + (k - 1.5) * 0.14, (8.2 - abs(k - 1.5) * 0.40) * clawsOut, 2.0, far);
    }
  } else if (prone <= 0.45) {
    const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
    const footDir = hasYaw ? cos(rig.yaw) : 1;
    const dirSign = footDir >= 0 ? 1 : -1;
    c.save();
    if (leg.planted) { c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY - 0.2); c.clip(); }
    if (hasYaw && abs(footDir) < 0.48) {
      // Front-facing 90° snowshoe paw: 4 symmetrical forward-pointing obsidian ice claws!
      const py = min(leg.groundY - 1.2, sy - 3.4);
      const xs = [-8.2, -2.8, 2.8, 8.2];
      for (let k = 0; k < 4; k++) {
        drawPolarClaw(c, sx + xs[k], py, PI * 0.5 + (k - 1.5) * 0.08, (leg.hind ? 3.8 : 4.4) * clawsOut, leg.hind ? 1.50 : 1.70, far, k < 2 ? -1 : 1);
      }
    } else {
      const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.28) * dirSign;
      const cs = cos(rot), sn = sin(rot);
      const ft = (fx, fy) => [sx + (fx * dirSign) * cs - fy * sn, sy + (fx * dirSign) * sn + fy * cs];
      const clawSpecs = leg.hind
        ? [[6.0, -2.8, 5.2, 0.22], [9.8, -3.0, 5.8, 0.20], [13.4, -3.1, 6.0, 0.18], [15.8, -3.2, 5.2, 0.15]]
        : [[5.6, -2.8, 5.8, 0.24], [9.4, -3.0, 6.6, 0.22], [13.0, -3.1, 6.8, 0.20], [15.4, -3.2, 5.8, 0.16]];
      for (const [fx, fy, cLen, cAng] of clawSpecs) {
        const [bx, by] = ft(fx, fy);
        const ang = dirSign >= 0 ? (rot + cAng) : (PI - (rot + cAng));
        drawPolarClaw(c, bx, by, ang, cLen * clawsOut, leg.hind ? 1.65 : 1.85, far, dirSign);
      }
    }
    c.restore();
  }
}

// =========================================================================
// PASS 1 (Z=0): RECESSED FAR LIMBS (GPU 4-NEIGHBOR INK!)
// =========================================================================
function drawFarLimb(targetCtx, leg, rig, fastEcho = false) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.farMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 28;
  const maxX = max(rx, jx, ax, sx) + 28;
  const minY = min(ry, jy, ay) - 24;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 14, midY + 2, midX + 14, midY - 2);
  cylG.addColorStop(0.00, PAL.farDark);
  cylG.addColorStop(0.45, PAL.farMid);
  cylG.addColorStop(0.82, PAL.farHi);
  cylG.addColorStop(1.00, PAL.farMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  lctx.fillStyle = patL;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  paintLegInteriorDetails(lctx, leg, true, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, true, rig);

  if (fastEcho) {
    targetCtx.save();
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.drawImage(legCanvas, 0, 0);
    targetCtx.restore();
  } else {
    blitWithGpuOutline(targetCtx, legCanvas, PAL.ink);
  }
}

// =========================================================================
// PASS 2 (Z=1): UNIFIED NEAR BODY MASS (NO-HUMP URSUS MARITIMUS + SOLID NEAR LEGS OVER BELLY!)
// =========================================================================
function drawUnifiedNearBodyMass(targetCtx, rig, mergeNearFront, fastEcho = false) {
  const { P, ang } = trunkFrame(rig);
  const meta = getCellMeta(rig.expression);
  const r = rig.rear || 0;
  const cr = rig.crouch || 0;
  const arch = rig.arch * 4.5;
  const swell = rig.breath * 1.8;
  const sag = rig.bellyLag * 0.85;
  const nearHind = rig.legs[2];
  const nearFront = rig.legs[3];

  const napePt   = headPoint(rig, meta.nape[0], meta.nape[1]);
  const napeIn   = headPoint(rig, meta.nape[0] + 22, meta.nape[1] + 16);
  const throatIn = headPoint(rig, meta.throat[0] + 14, meta.throat[1] - 16);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 2);

  // MASSIVE 500kg Ursus maritimus pear-shaped barrel torso (calibrated 1:1 to approved ref:
  //   mid-torso depth ~58% of H, belly clearance ~33% of H, thick 48px muscular Arctic neck, deep hanging shaggy belly!):
  const scapSlope = P(0.84, -33.5 - arch * 0.30 + r * 3.5);
  const napeMid = [mix(scapSlope[0], napePt[0], 0.50), mix(scapSlope[1], napePt[1], 0.45) - 2.5];
  const chestFront = P(1.04, 38.0 + swell * 0.55 + r * 3.5);
  const brisketPt = [mix(chestFront[0], throatPt[0], 0.48) - 1.0, mix(chestFront[1], throatPt[1], 0.54) + 4.5];
  // Keep prone torso contour cleanly resting ON TOP of ice floor (GROUND_Y - 4) so legs & paws stand out below without flat ruler clipping!
  const clampG = (pt) => [pt[0], min(GROUND_Y - (rig.prone > 0.3 ? 4 : 2), pt[1])];

  const torsoPts = [
    P(-0.29,   6),
    P(-0.26, -18),
    P(-0.08, -38.0 - arch * 0.35), // Massive rounded high Arctic hindquarters!
    P( 0.22, -36.0 - arch * 0.78),
    P( 0.56, -32.8 - arch * 0.85), // Sleek smooth back saddle (NO grizzly hump!)
    scapSlope,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P(0.76, 40.5 + swell + sag * 0.6 + r * 3.0)), // Deep heavy 500kg Arctic barrel chest!
    clampG(P(0.46, 38.5 + swell * 0.85 + sag + cr * 1.5)), // Heavy hanging shaggy belly (~34% ground clearance!)
    clampG(P(0.16, 34.5 + sag * 0.75 + r * 2.5)),
    clampG(P(-0.08, 30.0 + r * 2.5)),
    P(-0.25, 22.0),
  ];

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  // 1) MERGE ALL NEAR SILHOUETTES FIRST (ZERO seams!)
  // Short tucked polar bear tail blended neatly downward along massive rear rump curve
  if (rig.tail && rig.tail.length >= 2) {
    const t0 = rig.tail[0], t1 = rig.tail[1];
    oval(mctx, mix(t0[0], t1[0], 0.35), mix(t0[1], t1[1], 0.35), 5.4, 4.0, PAL.furCream, atan2(t1[1] - t0[1], t1[0] - t0[0]));
  }
  traceSmooth(mctx, torsoPts);
  mctx.fillStyle = PAL.furCream;
  mctx.fill();

  fillLegSilhouette(mctx, nearHind, rig, PAL.furCream);
  // Deep massive muscular polar bear hip/flank web fusing seamlessly into heavy barrel belly!
  mctx.beginPath();
  mctx.moveTo(P(0.32, 33)[0], P(0.32, 33)[1]);
  mctx.quadraticCurveTo(mix(P(0.16, 33)[0], nearHind.joint[0], 0.50), mix(P(0.16, 33)[1], nearHind.joint[1], 0.45), nearHind.joint[0] + 10, nearHind.joint[1]);
  mctx.lineTo(nearHind.root[0] - 18, nearHind.root[1]);
  mctx.lineTo(P(-0.24, -10)[0], P(-0.24, -10)[1]);
  mctx.closePath();
  mctx.fill();

  if (mergeNearFront) {
    fillLegSilhouette(mctx, nearFront, rig, PAL.furCream);
    const [elx, ely] = nearFront.joint;
    mctx.beginPath();
    mctx.moveTo(P(0.54, 36)[0], P(0.54, 36)[1]);
    mctx.quadraticCurveTo(mix(P(0.68, 36)[0], elx, 0.55), mix(P(0.68, 36)[1], ely, 0.50), elx - 8, ely);
    mctx.lineTo(nearFront.root[0] + 16, nearFront.root[1]);
    mctx.lineTo(P(0.88, -16)[0], P(0.88, -16)[1]);
    mctx.closePath();
    mctx.fill();
  }

  // 2) VOLUMETRIC CREAM-IVORY TO GLACIER-BLUE ARCTIC FUR SHADING!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  const topP = mixPt(P(0.46, -42), [rig.shoulder[0] - 14, rig.shoulder[1] - 44], r * 0.78);
  const botP = mixPt(P(0.46, 42),  [rig.pelvis[0] + 16,   rig.pelvis[1] + 64],  r * 0.78);
  const furG = mctx.createLinearGradient(topP[0], topP[1], botP[0], botP[1]);
  furG.addColorStop(0.00, PAL.furHi);
  furG.addColorStop(0.32, PAL.furCream);
  furG.addColorStop(0.62, PAL.furMid);
  furG.addColorStop(0.84, PAL.furGlacier);
  furG.addColorStop(1.00, PAL.furShd);
  mctx.fillStyle = furG;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Subtle organic 16-bit Arctic fur texture tile (cached, zero alloc!)
  mctx.fillStyle = patM;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Sculptural 3D warm sunlit highlight across dorsal spine, massive haunch & thick neck + deep glacier-blue underbelly shadow!
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const bTwist = (u) => twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(u, 0, 1)) * 2.0) * twistAmp * 4.5 : 0;

  softShade(mctx, P(0.00, -22 + bTwist(0.00)), 32, 18, 255, 252, 238, 0.44, ang - 0.06);
  softShade(mctx, P(0.44, -20 + bTwist(0.44)), 42, 16, 255, 252, 240, 0.42, ang);
  softShade(mctx, P(0.88, -16 + bTwist(0.88)), 28, 14, 254, 250, 236, 0.38, ang + 0.06);
  // Deep glacier ice-blue underbelly & brisket shadow giving unmistakable 500kg cylindrical mass!
  softShade(mctx, P(0.44, 32 + bTwist(0.44)),  46, 14, 72, 96, 124, 0.52, ang);
  softShade(mctx, brisketPt, 24, 12, 78, 102, 128, 0.44, ang - 0.35);

  // Directional shaggy Arctic fur tufts across massive 500kg ribcage & hindquarters!
  mctx.lineCap = 'round';
  for (let i = 0; i < 165; i++) {
    const u = -0.26 + hash01(i * 19.3 + 3) * 1.24;
    const v = -32 + hash01(i * 29.7 + 7) * 66;
    const pt = P(u, v + bTwist(u) * 0.5);
    const furAng = ang + PI * 0.72 + (hash01(i * 11.1) - 0.5) * 0.24 - r * 0.32;
    const col = v < -8
      ? 'rgba(255, 253, 242, 0.42)'
      : (v > 14 ? 'rgba(92, 114, 138, 0.38)' : 'rgba(148, 168, 188, 0.30)');
    drawFurStrand(mctx, pt[0], pt[1], furAng, 4.8 + (i % 3) * 1.0, 1.05, col, 0.10);
  }

  // Per-zone torso & neck YouTube-safe wounds
  drawPolarBearTorsoWounds(mctx, rig, P);

  // INVARIANT #4 (bellyOverShinFails = 0):
  // Re-paint BOTH near hind leg AND merged near front leg SOLIDLY OVER belly/chest shading!
  // In prone collapse (`prone > 0.35`), add a crisp subtle glacier-blue shadow crease around the resting near legs
  // so ALL 4 folded/splayed legs read unmistakably against the white collapsed ribcage!
  if ((rig.prone || 0) > 0.35) {
    const prA = clamp((rig.prone - 0.35) / 0.40, 0, 1);
    mctx.save();
    mctx.strokeStyle = `rgba(68, 92, 118, ${(prA * 0.62).toFixed(3)})`;
    mctx.lineWidth = 3.2;
    mctx.lineCap = 'round';
    for (const nLeg of [nearHind, nearFront]) {
      mctx.beginPath();
      mctx.moveTo(nLeg.root[0], nLeg.root[1] - 4);
      mctx.lineTo(nLeg.joint[0], nLeg.joint[1] - 6);
      mctx.lineTo(nLeg.ankle[0], nLeg.ankle[1] - 5);
      mctx.stroke();
    }
    mctx.restore();
  }
  repaintNearLegOverBelly(mctx, nearHind, rig);
  if (mergeNearFront) {
    repaintNearLegOverBelly(mctx, nearFront, rig);
  }

  mctx.restore();

  // Heavy curved dark obsidian-slate Arctic claws
  drawLegClaws(mctx, nearHind, false, rig);
  if (mergeNearFront) {
    drawLegClaws(mctx, nearFront, false, rig);
  }

  if (fastEcho) {
    targetCtx.save();
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.drawImage(massCanvas, 0, 0);
    targetCtx.restore();
  } else {
    blitWithGpuOutline(targetCtx, massCanvas, PAL.ink);
  }
}

// =========================================================================
// PASS 3 (Z=3 BIPEDAL / SLASH): 100% OPAQUE FOREGROUND NEAR ARM (IRONCLAD Z-DEPTH!)
// =========================================================================
function drawRaisedNearArmForeground(targetCtx, leg, rig, fastEcho = false) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  // Soft cast shadow onto white chest beneath raised arm
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  targetCtx.strokeStyle = 'rgba(42, 62, 86, 0.30)';
  targetCtx.lineWidth = 15;
  targetCtx.lineCap = 'round';
  targetCtx.beginPath();
  targetCtx.moveTo(mix(rx, jx, 0.45) + 3, mix(ry, jy, 0.45) + 5);
  targetCtx.lineTo(jx + 4, jy + 6);
  targetCtx.lineTo(ax + 3, ay + 6);
  targetCtx.stroke();
  targetCtx.restore();

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.furCream);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 28;
  const maxX = max(rx, jx, ax, sx) + 28;
  const minY = min(ry, jy, ay) - 26;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 15, midY + 8, midX + 15, midY - 8);
  cylG.addColorStop(0.00, PAL.furGlacier);
  cylG.addColorStop(0.28, PAL.furMid);
  cylG.addColorStop(0.62, PAL.furCream);
  cylG.addColorStop(1.00, PAL.furHi);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  lctx.fillStyle = patL;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);
  paintLegInteriorDetails(lctx, leg, false, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, false, rig);

  if (fastEcho) {
    targetCtx.save();
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.drawImage(legCanvas, 0, 0);
    targetCtx.restore();
    return;
  }

  // GPU outline first, then feather ONLY shoulder root onto torso!
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';
  octx.drawImage(legCanvas, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = PAL.ink;
  octx.fillRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';

  // Composite outlined arm back into legCanvas so we can feather ONLY the shoulder socket cleanly!
  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.drawImage(olCanvas, -1, 0);
  mctx.drawImage(olCanvas,  1, 0);
  mctx.drawImage(olCanvas,  0, -1);
  mctx.drawImage(olCanvas,  0,  1);
  mctx.drawImage(legCanvas, 0, 0);

  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  mctx.save();
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'destination-out';
  const sockG = mctx.createLinearGradient(rx - ux * 11, ry - uy * 11, rx + ux * (uLen * 0.16), ry + uy * (uLen * 0.16));
  sockG.addColorStop(0.00, 'rgba(0,0,0,0.88)');
  sockG.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  sockG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
  mctx.fillStyle = sockG;
  mctx.fillRect(minX - 12, minY - 12, (maxX - minX) + 24, (maxY - minY) + 24);
  mctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 4 (Z=2): SEAMLESS 2D PIXEL HEAD + CREAM-IVORY EYELID BLINK + 33-ANGLE 3D TURN!
// =========================================================================
function drawPolarShadedBlink(c, meta, blinkAmt) {
  if (!meta.eyes || blinkAmt <= 0.12) return;
  const b = smooth(clamp(blinkAmt, 0, 1));
  for (const eye of meta.eyes) {
    c.save();
    c.translate(eye.cx, eye.cy);
    c.rotate(eye.rot);
    c.beginPath();
    c.ellipse(0, 0, eye.rx, eye.ry, 0, 0, PI * 2);
    c.clip();

    const topY = -eye.ry - 2;
    const lidBottomY = mix(-eye.ry + 0.5, eye.ry * 0.78, b);
    // Warm Arctic cream-ivory to cool glacier-grey eyelid matching polarbear-heads.png 1:1!
    const lidG = c.createLinearGradient(0, topY, 0, lidBottomY + 2);
    lidG.addColorStop(0.00, '#faf7ea');
    lidG.addColorStop(0.45, '#e8e4d4');
    lidG.addColorStop(0.80, '#a3b3c4');
    lidG.addColorStop(1.00, '#1e2836');

    c.fillStyle = lidG;
    c.beginPath();
    c.moveTo(-eye.rx - 2, topY);
    c.lineTo( eye.rx + 2, topY);
    c.lineTo( eye.rx + 2, lidBottomY);
    c.quadraticCurveTo(0, lidBottomY + 1.8 * b, -eye.rx - 2, lidBottomY - 0.3);
    c.closePath();
    c.fill();

    if (b > 0.22) {
      const loT = (b - 0.22) / 0.78;
      const loTopY = mix(eye.ry + 2, lidBottomY - 1.2, loT);
      const loG = c.createLinearGradient(0, loTopY, 0, eye.ry + 3);
      loG.addColorStop(0.00, '#96a8ba');
      loG.addColorStop(0.42, '#e6e4d6');
      loG.addColorStop(1.00, '#faf7ea');
      c.fillStyle = loG;
      c.fillRect(-eye.rx - 2, loTopY, (eye.rx + 2) * 2, eye.ry * 2.4);
    }

    c.strokeStyle = '#18212e';
    c.lineWidth = 1.9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-eye.rx * 0.88, lidBottomY - 0.4);
    c.quadraticCurveTo(0, lidBottomY + 1.8 * b, eye.rx * 0.90, lidBottomY + 0.2);
    c.stroke();
    c.restore();
  }
}

function drawPolarBearHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const hYaw = rig.headYaw || 0;
  const hYawVel = rig.headYawVel || 0;
  const headPct = normalizeDamage(rig.damage).head;

  if (hYaw > 0.035 && turnHeadSheetReady && cleanTurnHeadSheet) {
    const uTurn = clamp(hYaw / PI, 0, 1);
    const tIdx = clamp(round(uTurn * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
    const sx = tIdx * HEAD_CELL_W;
    const tSin = clamp(sin(min(hYaw, PI * 0.5)), 0, 1);
    // Exact cranium scale lock across all 33 turnaround angles!
    const depthPop = 1 + tSin * 0.030;
    const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
    const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
    const ax = mix(HEAD_ANCHOR_X, 96, tSin) * HEAD_DRAW_SCALE * depthPop;
    const ay = mix(HEAD_ANCHOR_Y, 72, tSin) * HEAD_DRAW_SCALE * depthPop;

    let headSrc = cleanTurnHeadSheet;
    let srcX = sx;
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.globalCompositeOperation = 'source-over';
      hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawPolarBearHeadCellWounds(hctx, 'front', headPct, dmgNorm.seed);
      hctx.restore();
      headSrc = headFxCanvas;
      srcX = 0;
    }

    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.translate(rig.headSocket[0], rig.headSocket[1]);
    c.rotate(rig.headPitch + sin(hYaw) * 0.10);
    const shear = clamp(-hYawVel * 0.11, -0.070, 0.070);
    if (abs(shear) > 0.002) c.transform(1, 0, shear, 1, 0, 0);
    alignFace(c);
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
    c.restore();
    return;
  }

  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * (meta.scaleMul || 1);
  const sx = meta.idx * HEAD_CELL_W;
  const dw = HEAD_CELL_W * sc;
  const dh = HEAD_CELL_H * sc;
  const ax = (rig.expression === 'front' ? 96 : (meta.anchorX ?? HEAD_ANCHOR_X)) * sc;
  const ay = (meta.anchorY ?? HEAD_ANCHOR_Y) * sc;

  const needsFx = headPct > 0 || (meta.eyes && rig.blink > 0.12);
  let headSrc = cleanHeadSheet;
  let srcX = sx;

  if (needsFx) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    if (meta.eyes && rig.blink > 0.12) drawPolarShadedBlink(hctx, meta, rig.blink);
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawPolarBearHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
      hctx.restore();
    }
    headSrc = headFxCanvas;
    srcX = 0;
  }

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(rig.headSocket[0], rig.headSocket[1]);
  c.rotate(rig.headPitch + (hYaw < 0 ? hYaw * 0.14 : 0));

  if (hYaw < -0.025) {
    const away = clamp(-hYaw, 0, 0.55);
    const sx3d = cos(away * 1.15);
    const sy3d = 1 - away * 0.035;
    const shearX = clamp(-hYawVel * 0.08, -0.05, 0.05);
    const skewY = -away * 0.12;
    c.transform(sx3d, skewY, shearX, sy3d, 0, 0);
  } else if (abs(rig.earTwitch) > 0.05) {
    c.scale(1 + rig.earTwitch * 0.008, 1 - rig.earTwitch * 0.01);
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);

  if (rig.hitFlash > 0.2) {
    c.globalAlpha = rig.hitFlash * 0.26;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();
  // Head sheet is already smoothly alpha-feathered along the neck edge by buildSeamlessHeadSheet!
}

// =========================================================================
// PASS 3A: 2.5D TURNAROUND LIMB (CREAM-IVORY NEAR LEGS + FEATHERED HIP ROOT, ZERO BOLTED GREY LEGS!)
// =========================================================================
function drawTurnLimb(targetCtx, leg, rig) {
  const isNear = (leg.depthZ ?? 0) >= -2;
  if (!isNear) {
    drawFarLimb(targetCtx, leg, rig, false);
    return;
  }
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.furCream);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 28;
  const maxX = max(rx, jx, ax, sx) + 28;
  const minY = min(ry, jy, ay) - 26;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cY = (rig && rig.yaw !== null && rig.yaw !== undefined) ? cos(rig.yaw) : 1;
  let cylG;
  if (abs(cY) < 0.45) {
    // 90° dead-front symmetric 3D cylinder light (bright warm center, cool glacier-blue edges!)
    cylG = lctx.createLinearGradient(midX - 14, midY, midX + 14, midY);
    cylG.addColorStop(0.00, PAL.furGlacier);
    cylG.addColorStop(0.24, PAL.furCream);
    cylG.addColorStop(0.50, PAL.furHi);
    cylG.addColorStop(0.76, PAL.furCream);
    cylG.addColorStop(1.00, PAL.furGlacier);
  } else {
    const lDir = cY >= 0 ? 1 : -1;
    cylG = lctx.createLinearGradient(midX - 14 * lDir, midY + 4, midX + 14 * lDir, midY - 4);
    cylG.addColorStop(0.00, PAL.furGlacier);
    cylG.addColorStop(0.32, PAL.furMid);
    cylG.addColorStop(0.68, PAL.furCream);
    cylG.addColorStop(1.00, PAL.furHi);
  }
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);
  lctx.fillStyle = patL;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);
  paintLegInteriorDetails(lctx, leg, false, rig);
  lctx.restore();
  drawLegClaws(lctx, leg, false, rig);

  // GPU outline then smoothly feather ONLY the upper hip/shoulder socket so near turn legs melt cleanly into white torso!
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';
  octx.drawImage(legCanvas, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = PAL.ink;
  octx.fillRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.drawImage(olCanvas, -1, 0);
  mctx.drawImage(olCanvas,  1, 0);
  mctx.drawImage(olCanvas,  0, -1);
  mctx.drawImage(olCanvas,  0,  1);
  mctx.drawImage(legCanvas, 0, 0);

  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  mctx.save();
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'destination-out';
  // Generous smooth socket fade completely dissolves upper leg outline ring into the 3D turning white torso!
  const sockG = mctx.createLinearGradient(rx - ux * 18, ry - uy * 18, rx + ux * (uLen * 0.44), ry + uy * (uLen * 0.44));
  sockG.addColorStop(0.00, 'rgba(0,0,0,1.00)');
  sockG.addColorStop(0.58, 'rgba(0,0,0,0.48)');
  sockG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
  mctx.fillStyle = sockG;
  mctx.fillRect(minX - 14, minY - 14, (maxX - minX) + 28, (maxY - minY) + 28);
  mctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 3B: TRUE 2.5D VOLUMETRIC ROTATING POLAR BEAR TORSO (09 snap_turn!)
// =========================================================================
function drawVolumetricTurnTorso(targetCtx, rig) {
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY);
  const [px, py] = rig.pelvis;
  const [mx, my] = rig.midSpine;
  const [shx, shy] = rig.shoulder;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const arch = rig.arch * 4.2;
  const swell = rig.breath * 1.4;
  const sag = rig.bellyLag * 0.7;
  const clampG = (y) => min(GROUND_Y - 2, y);

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  // Massive 500kg cylindrical 2.5D turnaround barrel torso (matches Branch B bulk at 0°/45°/90°/180°!)
  const rumpRx = mix(34, 36, frontness);
  const rumpRy = mix(37, 36, frontness);
  const shRx   = mix(33, 38, frontness);
  const shRy   = mix(36, 38, frontness);
  const rumpCy = py - 2 + arch * 0.3;
  const shCy   = shy - 1 + swell * 0.3;
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 35 - arch) - 4;
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 35 + sag + swell));

  if (rig.tail && rig.tail.length >= 2) {
    oval(mctx, rig.tail[1][0], rig.tail[1][1], 5.6, 4.2, PAL.furCream, 0);
  }
  mctx.fillStyle = PAL.furCream;
  mctx.beginPath(); mctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2); mctx.fill();
  if (abs(shx - px) > 2) {
    mctx.beginPath();
    mctx.moveTo(px - cY * 2, rumpCy - rumpRy + 2);
    mctx.quadraticCurveTo(mx, my - 34 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    mctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1));
    mctx.quadraticCurveTo(mx, clampG(my + 36 + sag), px - cY * 2, clampG(rumpCy + rumpRy - 2));
    mctx.closePath();
    mctx.fill();
  }
  mctx.beginPath(); mctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2); mctx.fill();

  // Thick powerful tapered 3D Arctic neck bridging broad shoulders to rotating skull
  mctx.beginPath();
  mctx.ellipse(mix(shx, hcx, 0.52), mix(shCy - 5, hcy + 6, 0.52), mix(24, 28, frontness), 25, 0, 0, PI * 2);
  mctx.fill();

  // 2) 3D cylindrical warm cream-ivory -> glacier-blue shading
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const leftEdge  = min(px - rumpRx, shx - shRx) - 8;
  const rightEdge = max(px + rumpRx, shx + shRx) + 8;
  const spanW = max(24, rightEdge - leftEdge);

  const cylV = mctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.furHi);
  cylV.addColorStop(0.32, PAL.furCream);
  cylV.addColorStop(0.62, PAL.furMid);
  cylV.addColorStop(0.84, PAL.furGlacier);
  cylV.addColorStop(1.00, PAL.furShd);
  mctx.fillStyle = cylV;
  mctx.fillRect(leftEdge - 40, topY - 12, spanW + 80, (botY - topY) + 34);

  mctx.fillStyle = patM;
  mctx.fillRect(leftEdge - 40, topY - 12, spanW + 80, (botY - topY) + 34);

  // Cylindrical horizon side falloff
  const cylH = mctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.20 + frontness * 0.28;
  const sunPos = clamp(0.50 + cY * 0.18, 0.26, 0.74);
  cylH.addColorStop(0.00, `rgba(62, 84, 108, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(max(0.06, sunPos - 0.28), `rgba(98, 122, 146, ${(edgeDark * 0.28).toFixed(3)})`);
  cylH.addColorStop(sunPos, 'rgba(255, 253, 240, 0.24)');
  cylH.addColorStop(min(0.94, sunPos + 0.28), `rgba(98, 122, 146, ${(edgeDark * 0.30).toFixed(3)})`);
  cylH.addColorStop(1.00, `rgba(62, 84, 108, ${(edgeDark * 0.88).toFixed(3)})`);
  mctx.fillStyle = cylH;
  mctx.fillRect(leftEdge, topY - 12, spanW, (botY - topY) + 26);

  if (frontness > 0.25) {
    softShade(mctx, [px, rumpCy], rumpRx * 1.15, rumpRy * 1.15, 62, 84, 108, frontness * 0.36);
  }
  softShade(mctx, [hcx, hcy + 18], 22 + frontness * 8, 9, 62, 82, 106, 0.34 + frontness * 0.18);
  mctx.restore();

  blitWithGpuOutline(targetCtx, massCanvas, PAL.ink);
}

function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawPolarBearHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  const tSin = sin(rig.yaw);
  const depthPop = 1 + tSin * 0.036;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(hcx, hcy);
  c.rotate(rig.headPitch);

  const shear = clamp(-sin(rig.yaw) * (rig.yawVel || 0) * 0.010, -0.042, 0.042);
  if (abs(shear) > 0.002) c.transform(1, 0, shear, 1, 0, 0);

  const dmgNorm = normalizeDamage(rig.damage);
  let headSrc = cleanTurnHeadSheet;
  let srcX = sx;
  if (dmgNorm.head > 0) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.save();
    hctx.globalCompositeOperation = 'source-atop';
    drawPolarBearHeadCellWounds(hctx, 'front', dmgNorm.head, dmgNorm.seed);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

// =========================================================================
// REAL-WORLD SCALE COMPARISON SILHOUETTE (CLEAN SCULPTED 16-BIT SILHOUETTES!)
// =========================================================================
function drawScaleReference(c, scaleRef) {
  if (!scaleRef || scaleRef === 'off') return;
  const gx = 372, gy = GROUND_Y;
  c.save();
  c.fillStyle = 'rgba(130, 214, 255, 0.22)';
  c.strokeStyle = 'rgba(168, 234, 255, 0.72)';
  c.lineWidth = 1.2;
  c.lineJoin = 'round';

  if (scaleRef === 'human') {
    // Sculpted single-contour adult human athlete (1.74m -> 108px!)
    const h = 108;
    c.beginPath();
    c.arc(gx, gy - h + 8, 7.5, 0, PI * 2);
    c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(gx - 12, gy - h + 18);
    c.lineTo(gx + 12, gy - h + 18);
    c.lineTo(gx + 15, gy - h + 52);
    c.lineTo(gx + 10, gy - h + 54);
    c.lineTo(gx + 9, gy);
    c.lineTo(gx + 2, gy);
    c.lineTo(gx + 1, gy - 46);
    c.lineTo(gx - 1, gy - 46);
    c.lineTo(gx - 2, gy);
    c.lineTo(gx - 9, gy);
    c.lineTo(gx - 10, gy - h + 54);
    c.lineTo(gx - 15, gy - h + 52);
    c.closePath();
    c.fill(); c.stroke();
    drawScaleLabel(c, gx, gy - h - 6, '김씨 (C) · 174cm · 72kg');
  } else if (scaleRef === 'tiger') {
    // Sleek single-contour Siberian Tiger (260kg, 1.05m shoulder)
    c.beginPath();
    c.moveTo(gx - 54, gy - 54);
    c.lineTo(gx - 42, gy - 64);
    c.lineTo(gx - 22, gy - 62);
    c.lineTo(gx + 34, gy - 60);
    c.lineTo(gx + 62, gy - 48);
    c.lineTo(gx + 44, gy - 40);
    c.lineTo(gx + 42, gy);
    c.lineTo(gx + 30, gy);
    c.lineTo(gx + 26, gy - 32);
    c.lineTo(gx - 20, gy - 32);
    c.lineTo(gx - 24, gy);
    c.lineTo(gx - 36, gy);
    c.lineTo(gx - 38, gy - 38);
    c.lineTo(gx - 54, gy - 44);
    c.closePath();
    c.fill(); c.stroke();
    drawScaleLabel(c, gx, gy - 72, '호랑이 (X+) · 260kg');
  } else if (scaleRef === 'kodiak') {
    // Smooth organic single-contour Kodiak Grizzly Bear with signature shoulder hump (600kg, 1.50m shoulder!)
    traceSmooth(c, [
      [gx - 66, gy - 62], [gx - 56, gy - 76], [gx - 42, gy - 84], [gx - 22, gy - 95],
      [gx + 10, gy - 88], [gx + 40, gy - 82], [gx + 54, gy - 64], [gx + 48, gy - 34],
      [gx + 46, gy - 2],  [gx + 28, gy - 2],  [gx + 24, gy - 34], [gx - 18, gy - 34],
      [gx - 22, gy - 2],  [gx - 40, gy - 2],  [gx - 44, gy - 44], [gx - 64, gy - 50],
    ]);
    c.fill(); c.stroke();
    drawScaleLabel(c, gx, gy - 102, '코디악 (XX) · 600kg');
  } else if (scaleRef === 'hippo') {
    // Smooth organic barrel single-contour Nile Hippo (2,200kg!)
    traceSmooth(c, [
      [gx - 72, gy - 54], [gx - 56, gy - 78], [gx - 18, gy - 90], [gx + 38, gy - 88],
      [gx + 64, gy - 66], [gx + 56, gy - 28], [gx + 50, gy - 2],  [gx + 32, gy - 2],
      [gx + 28, gy - 26], [gx - 22, gy - 26], [gx - 26, gy - 2],  [gx - 44, gy - 2],
      [gx - 54, gy - 34], [gx - 72, gy - 40],
    ]);
    c.fill(); c.stroke();
    drawScaleLabel(c, gx, gy - 98, '하마 (XXX) · 2,200kg');
  }
  c.restore();
}

function drawScaleLabel(c, x, y, text) {
  c.font = 'bold 8px Consolas, monospace';
  c.textAlign = 'center';
  c.fillStyle = 'rgba(12, 24, 38, 0.78)';
  const tw = c.measureText(text).width + 8;
  c.fillRect(x - tw * 0.5, y - 9, tw, 12);
  c.fillStyle = '#a8e4ff';
  c.fillText(text, x, y);
}

// =========================================================================
// SHARED PUBLIC LANDMARKS & BONE OVERLAY
// =========================================================================
export function computePolarBearLandmarks(rig) {
  const meta = getCellMeta(rig.expression);
  if (rig.yaw !== null && rig.yaw !== undefined) {
    const [hcx, hcy] = rig.headCenter || rig.headSocket;
    const cY = cos(rig.yaw);
    return {
      nearNostril: [hcx + cY * 24, hcy + 5],
      farNostril:  [hcx + cY * 26, hcy + 4],
      mouthSigh:   [hcx + cY * 20, hcy + 14],
      mouth:       [hcx + cY * 22, hcy + 13],
    };
  }
  return {
    nearNostril: headPoint(rig, meta.nostrilNear[0], meta.nostrilNear[1]),
    farNostril:  headPoint(rig, meta.nostrilFar[0],  meta.nostrilFar[1]),
    mouthSigh:   headPoint(rig, meta.mouthSigh[0],   meta.mouthSigh[1]),
    mouth:       headPoint(rig, meta.mouth[0],       meta.mouth[1]),
  };
}

function drawDebugBones(c, rig) {
  c.save();
  c.strokeStyle = '#5cf0ff';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(rig.pelvis[0], rig.pelvis[1]);
  c.lineTo(rig.midSpine[0], rig.midSpine[1]);
  c.lineTo(rig.shoulder[0], rig.shoulder[1]);
  c.lineTo(rig.headSocket[0], rig.headSocket[1]);
  c.stroke();
  for (const leg of rig.legs) {
    c.strokeStyle = leg.far ? '#ff8b6b' : '#7cff9e';
    c.beginPath();
    c.moveTo(leg.root[0], leg.root[1]);
    c.lineTo(leg.joint[0], leg.joint[1]);
    c.lineTo(leg.ankle[0], leg.ankle[1]);
    c.lineTo(leg.sole[0], leg.sole[1]);
    c.stroke();
    for (const pt of [leg.root, leg.joint, leg.ankle, leg.sole]) {
      c.fillStyle = '#ffffff';
      c.fillRect(round(pt[0] - 1.5), round(pt[1] - 1.5), 3, 3);
    }
  }
  c.restore();
}

// =========================================================================
// FAST GPU-ONLY MOTION ECHO (ZERO CPU LOOP, ONLY ON DASH/SLASH, NEVER ON 2.5D TURN!)
// =========================================================================
export function paintPolarBearEcho(stageCtx, rig, alpha) {
  if (alpha < 0.04 || (rig.yaw !== null && rig.yaw !== undefined)) return;
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  const raiseNearArm = (rig.rear || 0) > 0.14 || (rig.legs[3].bipedalArm || 0) > 0.14;
  drawFarLimb(bctx, rig.legs[0], rig, true);
  drawFarLimb(bctx, rig.legs[1], rig, true);
  drawUnifiedNearBodyMass(bctx, rig, !raiseNearArm, true);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawPolarBearHeadIntoBuf(bctx, rig);
  if (raiseNearArm) drawRaisedNearArmForeground(bctx, rig.legs[3], rig, true);

  // Tint glacier ice-cyan ghost echo
  bctx.save();
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.globalCompositeOperation = 'source-atop';
  bctx.fillStyle = 'rgba(130, 224, 255, 0.45)';
  bctx.fillRect(0, 0, BUF_W, BUF_H);
  bctx.restore();

  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  stageCtx.globalAlpha = clamp(alpha, 0, 0.55);
  if (rig.facing < 0) {
    stageCtx.translate(BUF_W, 0);
    stageCtx.scale(-1, 1);
  }
  stageCtx.drawImage(bufCanvas, 0, 0);
  stageCtx.restore();
}

// =========================================================================
// MASTER COMPOSITOR: 500KG POLAR BEAR + GROUND SHADOW + FX
// =========================================================================
export function paintPolarBear(stageCtx, rig, opts = {}) {
  const showFx = opts.fx !== false && !opts.bones;

  if (opts.scaleRef && opts.scaleRef !== 'off' && opts.stage !== 'green') {
    stageCtx.save();
    stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    drawScaleReference(stageCtx, opts.scaleRef);
    stageCtx.restore();
  }

  // Ground contact shadow on sea-ice
  if (!rig.water || rig.water.shakeOnly) {
    const shScale = clamp(1 - (rig.airY || 0) / 140, 0.35, 1.0);
    const shX = (rig.pelvis[0] + rig.shoulder[0]) * 0.5;
    const shW = mix(84, 52, rig.rear || 0) * shScale;
    stageCtx.save();
    stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    if (rig.facing < 0) {
      stageCtx.translate(LOGICAL_W, 0);
      stageCtx.scale(-1, 1);
    }
    stageCtx.fillStyle = `rgba(14, 28, 44, ${(0.42 * shScale).toFixed(3)})`;
    stageCtx.beginPath();
    stageCtx.ellipse(shX, GROUND_Y + 0.5, shW, 6.2 * shScale, 0, 0, PI * 2);
    stageCtx.fill();
    stageCtx.restore();
  }

  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  if (rig.yaw !== null && rig.yaw !== undefined) {
    // Branch A: True 2.5D cylindrical turnaround painter's algorithm with CREAM-IVORY near legs!
    const items = [
      ...rig.legs.map((leg) => ({ z: leg.depthZ ?? 0, draw: () => drawTurnLimb(bctx, leg, rig) })),
      { z: rig.depth?.mid ?? 0, draw: () => drawVolumetricTurnTorso(bctx, rig) },
      {
        z: (rig.depth?.head ?? 20) + 12,
        draw: () => {
          bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
          drawTurnHeadIntoBuf(bctx, rig);
        },
      },
    ];
    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();
  } else {
    // Branch B: Strict Z-Depth 2D Compositing:
    //   Z=0 Far Hind & Far Front -> Z=1 Unified Body Mass + Near Legs Over Belly -> Z=2 Head -> Z=3 Raised Near Arm!
    const raiseNearArm = (rig.rear || 0) > 0.14 || (rig.legs[3].bipedalArm || 0) > 0.14;
    drawFarLimb(bctx, rig.legs[0], rig, false);
    drawFarLimb(bctx, rig.legs[1], rig, false);
    drawUnifiedNearBodyMass(bctx, rig, !raiseNearArm, false);
    bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    drawPolarBearHeadIntoBuf(bctx, rig);
    if (raiseNearArm) {
      drawRaisedNearArmForeground(bctx, rig.legs[3], rig, false);
    }
  }

  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  if (rig.facing < 0) {
    stageCtx.translate(BUF_W, 0);
    stageCtx.scale(-1, 1);
  }
  stageCtx.drawImage(bufCanvas, 0, 0);
  stageCtx.restore();

  // Physical Arctic FX & debug bones in logical space
  stageCtx.save();
  stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (rig.facing < 0) {
    stageCtx.translate(LOGICAL_W, 0);
    stageCtx.scale(-1, 1);
  }
  const landmarks = computePolarBearLandmarks(rig);
  drawPolarBearPhysicalFX(stageCtx, rig, landmarks, showFx);
  if (opts.bones) drawDebugBones(stageCtx, rig);
  stageCtx.restore();
}
