import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Mythic ZZ+ Rank Tyrannosaurus Rex (9.0 t · 12.8 m · 12,800 PSI) Unified Organic-Mesh 16-Bit Pixel Renderer
// Enforces ALL 15 Distilled Quality Invariants from Line 1:
//   #1 UNIFIED NEAR BODY MASS: 6-segment tail + caudofemoralis rump + ribcage torso + thick S-neck + near 3-segment digitigrade leg fused BEFORE shading/outline!
//   #2 AUTHENTIC AVIAN-THEROPOD ANATOMY: 3-segment digitigrade hind legs (knee forward, hock backward, 3-toed talon + rear dewclaw) & compact 2-fingered arms!
//   #3 EXACT SAMPLED PALETTE + PROCEDURAL PEBBLED SCALE TEXTURE: Sampled from trex_pixel_ref_sheet (olive-bronze scales, charcoal tiger stripes, ochre ribbed belly)!
//   #9 IRONCLAD Z-DEPTH: Far Leg/Arm (Z=0) -> Unified Body+Tail+NearLeg (Z=1) -> 2D/33-Angle Head (Z=2) -> Near 2-Fingered Arm (Z=3)!
//  #10 REPTILIAN SHADED EYELID BLINK on pixel-measured amber eye coords!
//  #15 EXACT PER-CELL CRANIUM SCALE & EYE LOCK (0px skull size jump across all 7 expressions & 33 angles)!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, FOOT_PAD_H, clamp, mix } from './trex-rig.js?v=20261221_092647_codex';
import { drawTrexTorsoWounds, drawTrexHeadCellWounds, normalizeDamage } from './trex-wounds.js?v=20261221_092647_codex';
import { drawTrexPhysicalFX } from './trex-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette sampled from trex_pixel_ref_sheet_1797691463415.jpg
const PAL = {
  ink:         '#1b1716',
  inkRgb:      [27, 23, 22],
  // Charcoal prehistoric dorsal tiger stripes
  stripeDeep:  '#242117',
  stripeMid:   '#323023',
  stripeSoft:  '#3f3e30',
  // Olive-bronze pebbled scales (5-tone volumetric shading)
  scaleHi:     '#96906a',
  scaleLit:    '#7e7958',
  scaleMid:    '#6c684c',
  scaleShd:    '#57553c',
  scaleDeep:   '#464531',
  // Dusty-ochre ribbed belly, throat & underside
  bellyHi:     '#ccc09c',
  bellyLit:    '#b8a57b',
  bellyMid:    '#9c9068',
  bellyShd:    '#7d7352',
  // Recessed far-side limb tones
  farHi:       '#56543d',
  farMid:      '#454431',
  farDeep:     '#333224',
  // Curved ivory 3-toed talons & 2-finger claws
  clawHi:      '#f2e8cc',
  clawMid:     '#c4ae82',
  clawDark:    '#5c4c34',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_DRAW_SCALE = 0.545; // Colossal 1.5m T-Rex skull (~84px logical length matching ref sheet 1:1!)

// Exact pixel-measured landmarks & per-cell cranium calibration (from trex_heads_qa_grid & trex_eyes_grid!)
// ALL 7 heads were pre-baked at uniform scale with eyes pinned at y=42.0 -> ±1px cranium lock guaranteed!
const CELL_META = {
  normal: {
    idx: 0, scaleMul: 1.000, anchorX: 46, anchorY: 74,
    nape: [42, 26], throat: [56, 118],
    eyes: [{ cx: 79.5, cy: 42.5, rx: 7.2, ry: 4.8, rot: 0.04 }],
    nostril: [139, 63], mouth: [136, 98],
  },
  fierce: {
    idx: 1, scaleMul: 1.000, anchorX: 46, anchorY: 74,
    nape: [42, 28], throat: [56, 120],
    eyes: [{ cx: 81.0, cy: 43.0, rx: 7.6, ry: 4.8, rot: 0.06 }],
    nostril: [139, 63], mouth: [134, 98],
  },
  roar: {
    idx: 2, scaleMul: 1.000, anchorX: 42, anchorY: 78,
    nape: [45, 28], throat: [54, 134],
    eyes: [{ cx: 73.5, cy: 42.0, rx: 7.0, ry: 4.8, rot: -0.05 }],
    nostril: [136, 36], mouth: [124, 96],
  },
  bite: {
    idx: 3, scaleMul: 0.975, anchorX: 52, anchorY: 76,
    nape: [46, 26], throat: [56, 126],
    eyes: [{ cx: 86.0, cy: 43.0, rx: 7.4, ry: 4.8, rot: 0.04 }],
    nostril: [145, 56], mouth: [138, 102],
  },
  hurt: {
    idx: 4, scaleMul: 1.000, anchorX: 46, anchorY: 74,
    nape: [42, 26], throat: [56, 118],
    eyes: null, // already grimacing shut
    nostril: [137, 63], mouth: [134, 98],
  },
  tired: {
    idx: 5, scaleMul: 1.000, anchorX: 46, anchorY: 74,
    nape: [42, 26], throat: [56, 118],
    eyes: [{ cx: 80.5, cy: 43.0, rx: 7.4, ry: 4.2, rot: 0.02 }],
    nostril: [139, 63], mouth: [134, 100],
  },
  front: {
    idx: 6, scaleMul: 1.000, anchorX: 96, anchorY: 72,
    nape: [96, 20], throat: [96, 130],
    eyes: [
      { cx: 70.0, cy: 42.0, rx: 6.4, ry: 4.2, rot:  0.08 },
      { cx: 122.0, cy: 42.0, rx: 6.4, ry: 4.2, rot: -0.08 },
    ],
    nostril: [96, 70], mouth: [96, 102],
  },
};

function getCellMeta(expr) { return CELL_META[expr] || CELL_META.normal; }

// Load baked head sprites
const headImg = new Image();
let cleanHeadSheet = null;
let headSheetReady = false;

const TURN_HEAD_COUNT = 33;
const turnHeadImg = new Image();
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

const BAYER4_NECK = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Pre-process side head cells cleanly: strip ONLY the artificial 3px circular neck cutoff ink line and
// apply a tight, clean 6px edge soften right along the back-left neck border (NO messy loose Bayer dot scatter!)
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
      if (cell <= 6) sideDir = 1;
      else if (cell >= 26) sideDir = -1;
      else sideDir = 0;
    }
    if (sideDir === 0) {
      // Front / 3-4 turnaround cells (7..25 & front): erase ONLY the overhanging artificial brown neck-ruff collar
      // below the natural anatomical U-shaped lower mandible (y = 100..122), preserving 100% of teeth & chin!
      const oxF = cell * HEAD_CELL_W;
      let sumL = 0, sumR = 0, cnt = 0;
      for (let y = 84; y <= 98; y++) {
        let xl = -1, xr = -1;
        for (let x = 0; x < HEAD_CELL_W; x++) {
          if (d[(y * cv.width + (oxF + x)) * 4 + 3] > 128) {
            if (xl < 0) xl = x;
            xr = x;
          }
        }
        if (xl >= 0 && xr > xl + 20) { sumL += xl; sumR += xr; cnt++; }
      }
      if (cnt > 0) {
        const cx = (sumL + sumR) / (2 * cnt);
        // Measure exact jaw width at y = 99..103 (right before the artificial neck collar flares outward!)
        let jL = 999, jR = -1;
        for (let y = 99; y <= 103; y++) {
          for (let x = 0; x < HEAD_CELL_W; x++) {
            if (d[(y * cv.width + (oxF + x)) * 4 + 3] > 128) {
              if (x < jL) jL = x;
              if (x > jR) jR = x;
            }
          }
        }
        const jawRx = max(24, ((jR - jL) * 0.5) * 0.94);
        const chinBottomY = 122.5;
        for (let y = 101; y < HEAD_CELL_H; y++) {
          const uY = (y - 100) / (chinBottomY - 100);
          const maxHalfW = uY >= 1.0 ? -1 : jawRx * Math.sqrt(max(0, 1 - uY * uY));
          for (let lx = 0; lx < HEAD_CELL_W; lx++) {
            const idx = (y * cv.width + (oxF + lx)) * 4;
            if (d[idx + 3] < 10) continue;
            const distFromCenter = abs(lx - cx);
            if (uY >= 1.0 || distFromCenter > maxHalfW + 1.2) {
              d[idx + 3] = 0;
            } else if (distFromCenter > maxHalfW - 1.4 || y > chinBottomY - 2.2) {
              // Subtle dark 1px chin rim so trimmed mandible reads crisply over the 3D neck
              d[idx] = round(d[idx] * 0.55);
              d[idx + 1] = round(d[idx + 1] * 0.55);
              d[idx + 2] = round(d[idx + 2] * 0.55);
            }
          }
        }
      }
      continue;
    }
    const ox = cell * HEAD_CELL_W;

    const rowEdge = new Int16Array(HEAD_CELL_H).fill(-1);
    const colBot  = new Int16Array(HEAD_CELL_W).fill(-1);
    for (let y = 0; y < HEAD_CELL_H; y++) {
      if (sideDir === 1) {
        for (let x = 0; x < 78; x++) {
          if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { rowEdge[y] = x; break; }
        }
      } else {
        for (let x = HEAD_CELL_W - 1; x >= HEAD_CELL_W - 78; x--) {
          if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { rowEdge[y] = x; break; }
        }
      }
    }
    for (let x = 0; x < HEAD_CELL_W; x++) {
      for (let y = HEAD_CELL_H - 1; y >= 40; y--) {
        if (d[(y * cv.width + (ox + x)) * 4 + 3] > 128) { colBot[x] = y; break; }
      }
    }

    const jawProtectX = sideDir === 1 ? 76 : (HEAD_CELL_W - 76);
    const maxThroatY  = (!isTurn && (cell === 2 || cell === 3)) ? 131 : (isTurn ? 120 : 116);
    for (let y = 34; y < HEAD_CELL_H; y++) {
      const ex = rowEdge[y];
      if (ex < 0) continue;
      for (let lx = 0; lx < HEAD_CELL_W; lx++) {
        const px = ox + lx;
        const idx = (y * cv.width + px) * 4;
        if (d[idx + 3] < 128) continue;

        // For 3/4 turnaround side cells (4..6 & 26..28), ALSO trim any artificial lower neck-collar overhang below y = 120!
        if (isTurn && ((cell >= 4 && cell <= 6) || (cell >= 26 && cell <= 28)) && y > 120) {
          d[idx + 3] = 0;
          continue;
        }

        const inNeckX = sideDir === 1 ? (lx <= jawProtectX) : (lx >= jawProtectX);
        if (!inNeckX) continue;

        // 1) Crisp hard-cut of ONLY the artificial downward neck stump strictly below the real jaw-hinge line (y > 116)
        //    so ZERO fuzzy chin-goatee ever protrudes beneath our slim concave S-curved throat!
        const distFromJawX = sideDir === 1 ? (jawProtectX - lx) : (lx - jawProtectX);
        if (y > maxThroatY + (distFromJawX < 8 ? (8 - distFromJawX) * 0.4 : 0)) {
          d[idx + 3] = 0;
          continue;
        }

        // 2) Clean strip of artificial 3px dark circular left-edge ink + tight 7px interior scale blend into body neck!
        const distSide = sideDir === 1 ? (lx - ex) : (ex - lx);
        const napeBlend = clamp((y - 34) / 14, 0, 1);
        const jawTaper = clamp(distFromJawX / 14, 0, 1);
        const stripSide = 3.0 * napeBlend;
        if (distSide < stripSide && jawTaper > 0.15) {
          d[idx + 3] = 0;
        } else {
          const aSide = clamp((distSide - stripSide) / 7.5, 0, 1);
          const keep = mix(1.0, aSide, napeBlend * jawTaper);
          if (keep < 0.99) d[idx + 3] = round(d[idx + 3] * keep);
        }
      }
    }
  }
  g.putImageData(imgData, 0, 0);
  return cv;
}

const pMainHead = new Promise((resolve) => {
  headImg.onload = () => { cleanHeadSheet = buildSeamlessHeadSheet(headImg, false); headSheetReady = true; resolve(); };
  headImg.onerror = () => resolve();
  headImg.src = new URL('../art/trex-heads.png', import.meta.url).href;
});

const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildSeamlessHeadSheet(turnHeadImg, true); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/trex-head-turn.png', import.meta.url).href;
});

export const ready = Promise.all([pMainHead, pTurnHead]);

// Pre-baked 64x64 ORGANIC 16-bit irregular pebbled dinosaur scale & skin-grain tile (ZERO repeating polka-dot grid!)
const scalePatternCanvas = document.createElement('canvas');
scalePatternCanvas.width = 64;
scalePatternCanvas.height = 64;
(function buildScaleTile() {
  const g = scalePatternCanvas.getContext('2d');
  const h = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
  // Organic irregular 16-bit reptilian pebble clusters & subtle vertical skin-fold micro-grain
  for (let i = 0; i < 240; i++) {
    const px = floor(h(i * 11.3 + 1) * 64);
    const py = floor(h(i * 17.9 + 2) * 64);
    const pw = h(i * 23.1) > 0.55 ? 2 : 1;
    const ph = h(i * 29.7) > 0.45 ? 2 : 1;
    const kind = h(i * 37.3);
    if (kind < 0.36) {
      // Subtle sunlit olive-pebble catch
      g.fillStyle = `rgba(196, 188, 144, ${(0.08 + h(i * 5) * 0.10).toFixed(3)})`;
    } else if (kind < 0.78) {
      // Soft dark reptilian scale crevice
      g.fillStyle = `rgba(28, 24, 16, ${(0.10 + h(i * 7) * 0.13).toFixed(3)})`;
    } else {
      // Warm earthy umber hide mottling (matches trex-heads.png neck skin!)
      g.fillStyle = `rgba(92, 74, 48, ${(0.10 + h(i * 9) * 0.10).toFixed(3)})`;
    }
    g.fillRect(px, py, pw, ph);
    // Tile wrap for seamless edges
    if (px + pw > 64) g.fillRect(px - 64, py, pw, ph);
    if (py + ph > 64) g.fillRect(px, py - 64, pw, ph);
  }
})();

// Reusable offscreen compositing buffers (720x405 = 1.5x logical crisp pixel art)
const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W; bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d');

const massCanvas = document.createElement('canvas');
massCanvas.width = BUF_W; massCanvas.height = BUF_H;
const mctx = massCanvas.getContext('2d');

const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W; legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d');

// Pure-GPU 1px dark ink outline scratch buffer (ZERO getImageData GPU->CPU readback stalls -> ~3-5ms/F 200FPS!!)
const olCanvas = document.createElement('canvas');
olCanvas.width = BUF_W; olCanvas.height = BUF_H;
const octx = olCanvas.getContext('2d');

const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W; headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

// Cached 16-bit pebbled scale tile patterns (allocated ONCE at module init, zero per-frame alloc!)
const patM = mctx.createPattern(scalePatternCanvas, 'repeat');
const patL = lctx.createPattern(scalePatternCanvas, 'repeat');

// Pure-GPU crisp 1px dark pixel ink outline (blits silhouette tinted #1b1716 at 4-neighbors + main layer on top!)
function blitWithGpuOutline(targetCtx, srcCanvas, inkCol = PAL.ink) {
  octx.clearRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';
  octx.drawImage(srcCanvas, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = inkCol;
  octx.fillRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';

  targetCtx.drawImage(olCanvas, -1, 0);
  targetCtx.drawImage(olCanvas,  1, 0);
  targetCtx.drawImage(olCanvas,  0, -1);
  targetCtx.drawImage(olCanvas,  0,  1);
  targetCtx.drawImage(srcCanvas, 0, 0);
}

// Bulletproof 100% solid convex tapered organic capsule between two points (ZERO bowtie/gap possible at any angle!)
function fillTaperedCapsule(c, p0, p1, r0, r1) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const d = hypot(dx, dy);
  c.beginPath(); c.arc(p0[0], p0[1], max(0.5, r0), 0, PI * 2); c.fill();
  c.beginPath(); c.arc(p1[0], p1[1], max(0.5, r1), 0, PI * 2); c.fill();
  if (d < 0.05) return;
  // Exact tangent points for smooth convex hull connecting circle(p0, r0) and circle(p1, r1)
  const dr = clamp((r0 - r1) / d, -0.96, 0.96);
  const sinT = Math.sqrt(max(0, 1 - dr * dr));
  const ux = dx / d, uy = dy / d;
  const nx = -uy, ny = ux;
  const ax = ux * dr + nx * sinT, ay = uy * dr + ny * sinT;
  const bx = ux * dr - nx * sinT, by = uy * dr - ny * sinT;
  c.beginPath();
  c.moveTo(p0[0] + ax * r0, p0[1] + ay * r0);
  c.lineTo(p1[0] + ax * r1, p1[1] + ay * r1);
  c.lineTo(p1[0] + bx * r1, p1[1] + by * r1);
  c.lineTo(p0[0] + bx * r0, p0[1] + by * r0);
  c.closePath();
  c.fill();
}

// Draw 3-toed bird-of-prey talon foot silhouette into current mask path
function fillTheropodFootMask(c, leg, facing = 1, isFrontView = false) {
  const [fx, fy] = leg.foot;
  const toeY = min(GROUND_Y - 0.5, fy + FOOT_PAD_H);
  c.save();
  if (isFrontView) {
    // Wide 3-toed splayed predator foot facing viewer!
    fillTaperedCapsule(c, [fx, fy - 2], [fx, toeY - 1.5], 5.4, 5.2);
    fillTaperedCapsule(c, [fx - 3, fy + 1], [fx - 10, toeY - 1], 3.4, 2.2);
    fillTaperedCapsule(c, [fx, fy + 1.5], [fx, toeY - 0.5], 3.8, 2.6);
    fillTaperedCapsule(c, [fx + 3, fy + 1], [fx + 10, toeY - 1], 3.4, 2.2);
  } else {
    const dir = facing;
    c.translate(fx, fy);
    c.rotate(leg.toeAngle * dir);
    // Thick ankle heel pad + 3 stepped muscular avian toes planted flat on GROUND_Y
    fillTaperedCapsule(c, [-dir * 4, -2], [dir * 16, FOOT_PAD_H - 2.3], 5.6, 3.0);
    // Middle longest toe extending forward
    fillTaperedCapsule(c, [dir * 6, FOOT_PAD_H - 3.0], [dir * 20, FOOT_PAD_H - 1.8], 3.2, 2.0);
    // Inner/outer splayed toe silhouette
    fillTaperedCapsule(c, [dir * 2, FOOT_PAD_H - 2.6], [dir * 13, FOOT_PAD_H - 1.5], 3.4, 2.2);
    // Rear hallux dewclaw spur on back of lower metatarsus!
    fillTaperedCapsule(c, [-dir * 3.5, -4.5], [-dir * 9.5, -0.5], 2.4, 1.4);
  }
  c.restore();
}

// Draw detailed horizontal reptilian toe scutes & sharp curved ivory talons ON TOP of shaded foot!
function drawTheropodTalonsDetail(c, leg, facing = 1, isFar = false, isFrontView = false) {
  const [fx, fy] = leg.foot;
  const toeY = min(GROUND_Y - 0.5, fy + FOOT_PAD_H);
  const clawMain = isFar ? '#8a7c5e' : PAL.clawMid;
  const clawSpec = isFar ? '#b4a482' : PAL.clawHi;

  c.save();
  if (isFrontView) {
    // 3 bold forward-facing curved ivory talons
    const toes = [[-10, 0], [0, 1.0], [10, 0]];
    for (const [ox, oy] of toes) {
      c.fillStyle = PAL.ink;
      c.beginPath();
      c.moveTo(fx + ox - 2.6, toeY - 3.6 + oy);
      c.lineTo(fx + ox + 2.6, toeY - 3.6 + oy);
      c.lineTo(fx + ox, toeY + 1.0 + oy);
      c.closePath(); c.fill();
      c.fillStyle = clawMain;
      c.beginPath();
      c.moveTo(fx + ox - 1.6, toeY - 3.1 + oy);
      c.lineTo(fx + ox + 1.6, toeY - 3.1 + oy);
      c.lineTo(fx + ox, toeY + 0.1 + oy);
      c.closePath(); c.fill();
      c.fillStyle = clawSpec;
      c.fillRect(fx + ox - 0.8, toeY - 2.8 + oy, 1.0, 1.8);
    }
    c.restore();
    return;
  }

  const dir = facing;
  c.translate(fx, fy);
  c.rotate(leg.toeAngle * dir);

  // Horizontal reptile scute scale ridges across ankle & toes
  c.strokeStyle = isFar ? 'rgba(24,22,16,0.45)' : 'rgba(27,23,22,0.52)';
  c.lineWidth = 1.0;
  for (let i = 0; i < 4; i++) {
    const sx = dir * (2 + i * 3.8);
    c.beginPath();
    c.moveTo(sx, FOOT_PAD_H - 4.6 + i * 0.25);
    c.lineTo(sx - dir * 1.2, FOOT_PAD_H - 1.4);
    c.stroke();
  }

  // Helper to draw a crisp curved predatory ivory talon
  const drawTalon = (tx, ty, len, h, flipBack = false) => {
    const d = flipBack ? -dir : dir;
    c.fillStyle = PAL.ink;
    c.beginPath();
    c.moveTo(tx, ty - h);
    c.quadraticCurveTo(tx + d * len * 0.72, ty - h * 0.85, tx + d * len, ty + 0.8);
    c.quadraticCurveTo(tx + d * len * 0.45, ty + 0.2, tx - d * 0.6, ty + 0.4);
    c.closePath(); c.fill();

    c.fillStyle = clawMain;
    c.beginPath();
    c.moveTo(tx + d * 0.5, ty - h * 0.75);
    c.quadraticCurveTo(tx + d * len * 0.64, ty - h * 0.65, tx + d * (len - 1.3), ty + 0.2);
    c.quadraticCurveTo(tx + d * len * 0.40, ty - 0.1, tx, ty);
    c.closePath(); c.fill();

    c.fillStyle = clawSpec;
    c.beginPath();
    c.moveTo(tx + d * 0.8, ty - h * 0.65);
    c.lineTo(tx + d * len * 0.55, ty - h * 0.45);
    c.lineTo(tx + d * len * 0.45, ty - h * 0.15);
    c.closePath(); c.fill();
  };

  // 3 front toes (far outer, center longest, near inner!) + rear hallux dewclaw!
  drawTalon(dir * 12.5, FOOT_PAD_H - 0.7, 5.4, 2.7, false);
  drawTalon(dir * 18.2, FOOT_PAD_H - 0.4, 6.8, 3.2, false);
  drawTalon(dir * 8.2,  FOOT_PAD_H - 0.2, 5.2, 2.8, false);
  drawTalon(-dir * 8.6, -0.3, 4.4, 2.3, true); // rear hallux dewclaw!
  c.restore();
}

// Fill complete 3-segment avian-theropod digitigrade leg mass (massive thigh -> sculpted calf -> metatarsus -> talon foot!)
// At front-facing 3D yaw (frontFactor > 0.35), smoothly foreshortens lateral knee/hock Z-bend into powerful pillar thighs (ZERO frog/crab bow-legs!)
function fillDigitigradeLegMask(c, leg, facing = 1, isFrontView = false, frontFactor = 0, sideSign = 0) {
  const { hip, foot } = leg;
  // In 3D front view, knee bends FORWARD toward camera (Z), not sideways! Compress lateral bulge smoothly by frontFactor:
  const fPull = isFrontView ? clamp(frontFactor || 0.85, 0, 1) * 0.82 : 0;
  const pillarKneeX = mix(hip[0], foot[0], 0.44) + sideSign * 4.5;
  const pillarHockX = mix(hip[0], foot[0], 0.72) + sideSign * 2.0;
  const knee = [mix(leg.knee[0], pillarKneeX, fPull), leg.knee[1]];
  const hock = [mix(leg.hock[0], pillarHockX, fPull), leg.hock[1]];

  // 1) Massive bulging muscular thigh (femur)
  fillTaperedCapsule(c, hip, knee, isFrontView ? 17.5 : 21.5, isFrontView ? 12.2 : 12.6);
  const qx = mix(hip[0], knee[0], 0.48) + (isFrontView ? sideSign * 2.0 : facing * 5.2);
  const qy = mix(hip[1], knee[1], 0.48) - 2.0;
  c.beginPath();
  c.ellipse(qx, qy, isFrontView ? 13.0 : 15.5, 13.2, atan2(knee[1] - hip[1], knee[0] - hip[0]), 0, PI * 2);
  c.fill();
  // Front-facing muscular kneecap volume bulge!
  if (isFrontView) {
    c.beginPath(); c.ellipse(knee[0], knee[1] + 1, 11.5, 10.5, 0, 0, PI * 2); c.fill();
  }
  // 2) Sculpted gastrocnemius drumstick calf (tibia)
  fillTaperedCapsule(c, knee, hock, isFrontView ? 10.8 : 12.2, isFrontView ? 6.8 : 6.8);
  const cx = mix(knee[0], hock[0], 0.34) - (isFrontView ? 0 : facing * 3.8);
  const cy = mix(knee[1], hock[1], 0.34);
  c.beginPath();
  c.ellipse(cx, cy, 8.2, 6.2, atan2(hock[1] - knee[1], hock[0] - knee[0]), 0, PI * 2);
  c.fill();
  // 3) Strong digitigrade metatarsus ankle pillar
  fillTaperedCapsule(c, hock, foot, isFrontView ? 6.6 : 6.4, isFrontView ? 5.6 : 5.4);
  // 4) 3-toed talon foot + rear hallux
  fillTheropodFootMask(c, leg, facing, isFrontView);
}

// Draw far-side digitigrade hind leg in isolated buffer (Z=0, recessed darker tones + crisp 1px ink outline!)
function drawFarHindLeg(targetCtx, rig, isFrontView = false, frontFactor = 0) {
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.save();
  lctx.scale(BUF_SCALE, BUF_SCALE);

  const leg = rig.farLeg;
  const facing = rig.facing;
  lctx.fillStyle = PAL.farMid;
  fillDigitigradeLegMask(lctx, leg, facing, isFrontView, frontFactor, +1);

  // Volumetric shading & dark prehistoric stripes on far leg
  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const g = lctx.createLinearGradient(leg.hip[0] - 18, leg.hip[1] - 10, leg.foot[0] + 16, leg.foot[1] + 8);
  g.addColorStop(0, PAL.farDeep);
  g.addColorStop(0.45, PAL.farMid);
  g.addColorStop(0.78, PAL.farHi);
  g.addColorStop(1, PAL.farDeep);
  lctx.fillStyle = g;
  lctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Subtle dark stripes across far thigh/calf
  lctx.strokeStyle = 'rgba(27, 23, 22, 0.42)';
  lctx.lineWidth = 3.2;
  lctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const u = 0.25 + i * 0.28;
    const px = mix(leg.hip[0], leg.knee[0], u);
    const py = mix(leg.hip[1], leg.knee[1], u);
    lctx.beginPath();
    lctx.moveTo(px - 10, py - 5);
    lctx.lineTo(px + 9, py + 3);
    lctx.stroke();
  }
  // Pebbled scale tile (cached!)
  if (patL) { lctx.fillStyle = patL; lctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H); }
  lctx.restore();
  lctx.restore();

  blitWithGpuOutline(targetCtx, legCanvas, PAL.ink);

  // Talons crisply on top after outline
  targetCtx.save();
  targetCtx.scale(BUF_SCALE, BUF_SCALE);
  drawTheropodTalonsDetail(targetCtx, leg, facing, true, isFrontView);
  targetCtx.restore();
}

// Draw authentic tiny muscular 2-fingered T-Rex arm with seamless organic shoulder muscle blend (ZERO black shoulder ball cap!)
function drawTinyArm(targetCtx, arm, facing, isFar, blendShoulder = !isFar, shoulderCol = PAL.scaleMid) {
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.save();
  lctx.scale(BUF_SCALE, BUF_SCALE);

  const { shoulder, elbow, hand } = arm;
  lctx.fillStyle = isFar ? PAL.farMid : PAL.scaleMid;
  fillTaperedCapsule(lctx, shoulder, elbow, 4.4, 3.2);
  fillTaperedCapsule(lctx, elbow, hand, 3.2, 2.3);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  lctx.strokeStyle = isFar ? PAL.farHi : PAL.scaleHi;
  lctx.lineWidth = 2.4;
  lctx.lineCap = 'round';
  lctx.beginPath(); lctx.moveTo(shoulder[0], shoulder[1] - 1.2); lctx.lineTo(elbow[0], elbow[1] - 1.0); lctx.lineTo(hand[0], hand[1] - 0.8); lctx.stroke();

  if (!isFar) {
    lctx.strokeStyle = PAL.bellyLit;
    lctx.lineWidth = 2.0;
    lctx.beginPath(); lctx.moveTo(shoulder[0], shoulder[1] + 2.2); lctx.lineTo(elbow[0], elbow[1] + 1.6); lctx.lineTo(hand[0], hand[1] + 1.2); lctx.stroke();
  }
  lctx.restore();
  lctx.restore();

  blitWithGpuOutline(targetCtx, legCanvas, PAL.ink);

  // Softly paint over ONLY the upper shoulder-socket black cap so the arm grows organically out of the chest muscle!
  if (blendShoulder) {
    targetCtx.save();
    targetCtx.scale(BUF_SCALE, BUF_SCALE);
    targetCtx.fillStyle = shoulderCol;
    targetCtx.beginPath(); targetCtx.arc(shoulder[0], shoulder[1] - 1.0, 4.4, 0, PI * 2); targetCtx.fill();
    targetCtx.restore();
  }

  // Iconic 2 curved sharp theropod finger claws!
  targetCtx.save();
  targetCtx.scale(BUF_SCALE, BUF_SCALE);
  const ang = atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
  for (const spread of [-0.28, 0.26]) {
    const a = ang + spread;
    const tipX = hand[0] + cos(a) * 5.8;
    const tipY = hand[1] + sin(a) * 5.8 + 1.6;
    const midX = hand[0] + cos(a - 0.25 * facing) * 3.2;
    const midY = hand[1] + sin(a - 0.25 * facing) * 3.2;
    targetCtx.strokeStyle = PAL.ink;
    targetCtx.lineWidth = 2.4; targetCtx.lineCap = 'round';
    targetCtx.beginPath(); targetCtx.moveTo(hand[0], hand[1]); targetCtx.quadraticCurveTo(midX, midY, tipX, tipY); targetCtx.stroke();
    targetCtx.strokeStyle = isFar ? '#9d8f6e' : PAL.clawHi;
    targetCtx.lineWidth = 1.15;
    targetCtx.beginPath(); targetCtx.moveTo(hand[0], hand[1]); targetCtx.quadraticCurveTo(midX, midY, tipX - cos(a) * 0.8, tipY - sin(a) * 0.8); targetCtx.stroke();
  }
  targetCtx.restore();
}

// Compute exact world-space landmarks (nostril, mouth, nape, throat) from head draw transform!
// HARD INVARIANT: Exact 1:1 coordinate parity with drawTrexHeadIntoBuf across ALL yaw angles (0°..180°) -> ZERO neck detach!
export function computeTrexHeadLandmarks(rig, overrideExpr = null) {
  const expr = overrideExpr || rig.expr || 'normal';
  const meta = getCellMeta(expr);
  const usingTurn = abs(rig.headYawDeg) > 4;
  const yClamped = clamp(rig.headYawDeg, 0, 180);
  const yNorm = yClamped / 180;
  const scale = HEAD_DRAW_SCALE * (usingTurn ? 1.0 : meta.scaleMul);
  const ax = usingTurn ? mix(44, 148, yNorm) : meta.anchorX;
  const ay = usingTurn ? 74 : meta.anchorY;
  const shakeRecenter = (!rig.hasYaw && usingTurn) ? -rig.facing * clamp(abs(rig.headYawDeg) / 90, 0, 1) * 5.0 : 0;
  const hs = [rig.headSocket[0] + shakeRecenter, rig.headSocket[1]];
  const rot = usingTurn ? rig.headPitch * (0.45 + 0.55 * abs(cos(rig.yawRad))) : rig.headPitch;
  const flipX = !usingTurn && rig.facing < 0 ? -1 : 1;

  const toWorld = ([cx, cy]) => {
    const lx = (cx - ax) * scale * flipX;
    const ly = (cy - ay) * scale;
    const cR = cos(rot), sR = sin(rot);
    return [hs[0] + lx * cR - ly * sR, hs[1] + lx * sR + ly * cR];
  };

  let nosPt = meta.nostril;
  let mouPt = meta.mouth;
  let napeCell = meta.nape;
  let throatCell = meta.throat;
  if (usingTurn) {
    const tFront = 1 - abs(yNorm - 0.5) * 2; // 0 at 0/180deg, 1 at 90deg dead front
    const sign = rig.headYawDeg <= 90 ? 1 : -1;
    nosPt = [96 + sign * (1 - tFront) * 43, mix(63, 70, tFront)];
    mouPt = [96 + sign * (1 - tFront) * 38, mix(98, 102, tFront)];
    // Smoothly track the real skull-to-neck socket deep behind the turning 3D skull -> ZERO guillotine cut or gap!
    napeCell   = [mix(46, 146, yNorm), mix(28, 44, tFront)];
    throatCell = [mix(58, 134, yNorm), mix(116, 104, tFront)];
  }

  return {
    nostril: toWorld(nosPt),
    mouth: toWorld(mouPt),
    nape: toWorld(napeCell),
    throat: toWorld(throatCell),
    headCenter: hs,
    scale,
  };
}

// Draw 2D 16-bit T-Rex head (7 expressions OR 33-angle turnaround) with reptilian eyelid blink & head scars!
function drawTrexHeadIntoBuf(targetCtx, rig, damage, overrideExpr = null) {
  const expr = overrideExpr || rig.expr || 'normal';
  const useTurn = abs(rig.headYawDeg) > 4 && turnHeadSheetReady && cleanTurnHeadSheet;
  if (!useTurn && (!headSheetReady || !cleanHeadSheet)) return;

  const meta = getCellMeta(expr);
  hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);

  let drawScale = HEAD_DRAW_SCALE * meta.scaleMul;
  let ax = meta.anchorX;
  let ay = meta.anchorY;
  let flipX = rig.facing < 0 ? -1 : 1;
  let rot = rig.headPitch;

  if (useTurn) {
    const yClamped = clamp(rig.headYawDeg, 0, 180);
    const cellIdx = clamp(round((yClamped / 180) * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
    hctx.drawImage(cleanTurnHeadSheet, cellIdx * HEAD_CELL_W, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    // Smoothly interpolate anchor X between fierce left-neck (44), dead-front center (96), and mirrored right-neck (148)!
    const u = yClamped / 180;
    ax = mix(44, 148, u);
    ay = 74;
    drawScale = HEAD_DRAW_SCALE;
    flipX = 1; // turnaround strip already contains exact left-right mirrored frames 17..32!
    rot = rig.headPitch * (0.45 + 0.55 * abs(cos(rig.yawRad)));
    drawTrexHeadCellWounds(hctx, abs(yClamped - 90) < 35 ? 'front' : 'fierce', damage);
  } else {
    hctx.drawImage(cleanHeadSheet, meta.idx * HEAD_CELL_W, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);

    // Reptilian nictitating-membrane / scaly eyelid blink directly on measured amber eye coords (Invariant #10!)
    if (rig.blink > 0.04 && meta.eyes) {
      const b = clamp(rig.blink, 0, 1);
      hctx.save();
      for (const eye of meta.eyes) {
        hctx.save();
        hctx.translate(eye.cx, eye.cy);
        hctx.rotate(eye.rot || 0);
        hctx.beginPath();
        hctx.ellipse(0, 0, eye.rx + 1.0, eye.ry + 0.8, 0, 0, PI * 2);
        hctx.clip();

        // Olive scaly upper eyelid lowering cleanly from brow
        const lidH = (eye.ry * 2.15) * b;
        const gLid = hctx.createLinearGradient(0, -eye.ry - 1, 0, -eye.ry + lidH);
        gLid.addColorStop(0, '#5a573e');
        gLid.addColorStop(0.75, '#726d4e');
        gLid.addColorStop(1, '#262318');
        hctx.fillStyle = gLid;
        hctx.fillRect(-eye.rx - 2, -eye.ry - 2, eye.rx * 2 + 4, lidH);

        // Lower lid rising slightly for organic reptilian squint
        const lowH = (eye.ry * 0.55) * b;
        hctx.fillStyle = '#4f4c37';
        hctx.fillRect(-eye.rx - 2, eye.ry + 1 - lowH, eye.rx * 2 + 4, lowH + 2);

        // Crisp dark eyelid crease when shut
        if (b > 0.65) {
          hctx.strokeStyle = PAL.ink;
          hctx.lineWidth = 1.6;
          hctx.beginPath();
          hctx.moveTo(-eye.rx, eye.ry * 0.2);
          hctx.quadraticCurveTo(0, eye.ry * 0.48, eye.rx, eye.ry * 0.15);
          hctx.stroke();
        }
        hctx.restore();
      }
      hctx.restore();
    }

    drawTrexHeadCellWounds(hctx, expr, damage);
  }

  targetCtx.save();
  targetCtx.scale(BUF_SCALE, BUF_SCALE);
  // Subtle centering adjustment when turning 33-angle 3D head on a side-view body (e.g. 09 counter_thrash_shake!)
  const shakeRecenter = (!rig.hasYaw && useTurn) ? -rig.facing * clamp(abs(rig.headYawDeg) / 90, 0, 1) * 5.0 : 0;
  targetCtx.translate(rig.headSocket[0] + shakeRecenter, rig.headSocket[1]);
  targetCtx.rotate(rot);
  targetCtx.scale(flipX, 1);
  const dw = HEAD_CELL_W * drawScale;
  const dh = HEAD_CELL_H * drawScale;
  targetCtx.imageSmoothingEnabled = false;
  alignFace(targetCtx);
  targetCtx.drawImage(headFxCanvas, -ax * drawScale, -ay * drawScale, dw, dh);
  targetCtx.restore();
}

// =================================================================================================
// BRANCH B: UNIFIED 2D ORGANIC-MESH BODY + 6-SEG TAIL + THICK S-NECK + NEAR 3-SEG DIGITIGRADE LEG
// =================================================================================================
function drawUnified2DBodyMass(targetCtx, rig, damage, headLm) {
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.save();
  mctx.scale(BUF_SCALE, BUF_SCALE);

  const { pelvis, midBack, chest, neckBase, headSocket, tail, nearLeg, facing } = rig;
  const headCenter = (headLm && headLm.headCenter) ? headLm.headCenter : headSocket;
  const napePt = headLm ? headLm.nape : [headCenter[0] - facing * 4, headCenter[1] - 20];
  const throatPt = headLm ? headLm.throat : [headCenter[0] + facing * 6, headCenter[1] + 20];

  // --- STEP 1: FUSE ENTIRE SILHOUETTE (Tail + Deep Rump + Massive Torso + Tangent S-Neck + Near Leg) ---
  mctx.fillStyle = PAL.scaleMid;

  // 1a. 6-segment thick tapering muscular tail (omitted from unified mass ONLY when standalone 3D horizontal whip takes over!)
  const tailRadii = [23.5, 19.5, 15.2, 11.4, 8.0, 5.0, 2.3];
  if (!rig.hasHorizSweep) {
    for (let i = 0; i < tail.length - 1; i++) {
      fillTaperedCapsule(mctx, tail[i], tail[i + 1], tailRadii[i], tailRadii[i + 1]);
    }
    fillTaperedCapsule(mctx, tail[0], pelvis, 24.0, 27.5);
  }

  // 1b. Massive deep theropod ribcage & rounded belly torso
  fillTaperedCapsule(mctx, pelvis, midBack, 27.5, 29.0);
  fillTaperedCapsule(mctx, midBack, chest, 29.0, 25.5);
  const bellyX = mix(pelvis[0], chest[0], 0.56);
  const bellyY = mix(pelvis[1], chest[1], 0.56) + 12.0;
  mctx.beginPath();
  mctx.ellipse(bellyX, bellyY, 34, 21.5, atan2(chest[1] - pelvis[1], chest[0] - pelvis[0]), 0, PI * 2);
  mctx.fill();

  // 1c. AUTHENTIC SLENDER S-CURVED THEROPOD CERVICAL NECK (matches trex_pixel_ref_sheet_1797691463415.jpg 1:1!)
  //     Concave dorsal shoulder-neck dip + proud concave inward throat tuck under jaw (NEVER a bloated sausage tube!)
  const backTop = [chest[0] - facing * 10, chest[1] - 23];
  const chestLow = [chest[0] + facing * 10, chest[1] + 22];
  // CONCAVE dorsal saddle dipping cleanly between horizontal back and elevated S-curved nape!
  const napeCtrl = [mix(backTop[0], napePt[0], 0.42), mix(backTop[1], napePt[1], 0.42) + 8.5];
  // CONCAVE inward throat tuck right beneath the heavy lower jaw -> crisp predatory jawline & defined chest!
  const throatCtrl = [mix(chestLow[0], throatPt[0], 0.56) - facing * 6.5, mix(chestLow[1], throatPt[1], 0.44) - 8.5];
  mctx.beginPath();
  mctx.moveTo(backTop[0], backTop[1]);
  mctx.quadraticCurveTo(napeCtrl[0], napeCtrl[1], napePt[0] + facing * 6, napePt[1] + 3);
  // Smooth organic curve tucking INSIDE the turning skull socket (NEVER a razor-sharp vertical guillotine cut!)
  mctx.quadraticCurveTo(headCenter[0] + facing * 8, headCenter[1], throatPt[0] + facing * 3, throatPt[1] - 2);
  mctx.quadraticCurveTo(throatCtrl[0], throatCtrl[1], chestLow[0], chestLow[1]);
  mctx.closePath();
  mctx.fill();
  // Slim anatomical cervical spine core (~55% of chest height, anchored into headCenter so 3D turn NEVER separates!)
  fillTaperedCapsule(mctx, chest, neckBase, 19.5, 14.5);
  fillTaperedCapsule(mctx, neckBase, headCenter, 14.5, 13.0);

  // Integrated organic dorsal osteoderm scute ridge fused INSIDE unified mask BEFORE ink outline!
  for (let i = 0; i < 8; i++) {
    const u = 0.04 + i * 0.115;
    const bx = mix(pelvis[0] - facing * 12, chest[0] + facing * 6, u);
    const by = mix(pelvis[1] - 25, chest[1] - 23, u);
    mctx.beginPath(); mctx.arc(bx, by, 3.0 - (i % 2) * 0.6, 0, PI * 2); mctx.fill();
  }

  // 1d. Near 3-segment avian-theropod digitigrade hind leg fused directly into pelvis & rump (ZERO SEAM!)
  fillDigitigradeLegMask(mctx, nearLeg, facing, false);

  // --- STEP 2: VOLUMETRIC 16-BIT SHADING, OCHRE BELLY, TIGER STRIPES & PEBBLED SCALES (source-atop!) ---
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  // 2a. Rich dorsal-to-ventral 5-step olive-bronze volumetric gradient across whole body!
  const bodyGrad = mctx.createLinearGradient(0, pelvis[1] - 46, 0, GROUND_Y);
  bodyGrad.addColorStop(0.00, PAL.scaleHi);
  bodyGrad.addColorStop(0.18, PAL.scaleLit);
  bodyGrad.addColorStop(0.45, PAL.scaleMid);
  bodyGrad.addColorStop(0.75, PAL.scaleShd);
  bodyGrad.addColorStop(1.00, PAL.scaleDeep);
  mctx.fillStyle = bodyGrad;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 2b. Sunlit dorsal ridge highlight running continuously from tail tip -> spine -> neck crest!
  mctx.strokeStyle = PAL.scaleHi;
  mctx.lineWidth = 7.5;
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  mctx.beginPath();
  mctx.moveTo(tail[5][0], tail[5][1] - 3);
  for (let i = 4; i >= 0; i--) mctx.lineTo(tail[i][0], tail[i][1] - tailRadii[i] * 0.72);
  mctx.lineTo(pelvis[0], pelvis[1] - 21);
  mctx.lineTo(midBack[0], midBack[1] - 23);
  mctx.lineTo(chest[0], chest[1] - 20);
  mctx.lineTo(neckBase[0], neckBase[1] - 16);
  mctx.lineTo(headSocket[0], headSocket[1] - 14);
  mctx.stroke();

  // 2c. Warm dusty-ochre ribbed belly, throat & tail underside (matches trex_pixel_ref_sheet 1:1!)
  mctx.fillStyle = PAL.bellyMid;
  // Tail underside ochre band
  for (let i = 0; i < tail.length - 1; i++) {
    const a = tail[i], b = tail[i + 1];
    const rA = tailRadii[i], rB = tailRadii[i + 1];
    fillTaperedCapsule(mctx, [a[0], a[1] + rA * 0.56], [b[0], b[1] + rB * 0.56], rA * 0.46, rB * 0.46);
  }
  // Ribbed ochre chest, hanging belly & throat underside
  mctx.beginPath();
  mctx.ellipse(bellyX + facing * 4, bellyY + 8, 34, 15.5, atan2(chest[1] - pelvis[1], chest[0] - pelvis[0]), 0, PI * 2);
  mctx.fill();
  mctx.fillStyle = PAL.bellyLit;
  mctx.beginPath();
  mctx.ellipse(chest[0] + facing * 10, chest[1] + 15, 22, 13.5, -0.25 * facing, 0, PI * 2);
  mctx.fill();
  fillTaperedCapsule(mctx, [chest[0] + facing * 12, chest[1] + 14], [headSocket[0] + facing * 4, headSocket[1] + 13], 11.5, 9.5);
  // Subtle ochre belly core highlight
  mctx.fillStyle = PAL.bellyHi;
  mctx.beginPath();
  mctx.ellipse(bellyX + facing * 8, bellyY + 11, 22, 7.5, atan2(chest[1] - pelvis[1], chest[0] - pelvis[0]), 0, PI * 2);
  mctx.fill();

  // 2c-bis. CLEAN VOLUMETRIC NECK-HEAD COLOR HARMONIZATION (NO fake parallel //// crayon lines!)
  //         Smooth olive-umber shadow right beneath the jaw hinge merging gradually into the warm ochre chest!
  const neckGrad = mctx.createLinearGradient(chest[0] - facing * 4, chest[1] + 6, headSocket[0] + facing * 10, headSocket[1] - 6);
  neckGrad.addColorStop(0.00, 'rgba(107, 88, 64, 0.00)');
  neckGrad.addColorStop(0.45, 'rgba(101, 88, 62, 0.48)');
  neckGrad.addColorStop(0.82, 'rgba(98, 84, 59, 0.86)');
  neckGrad.addColorStop(1.00, 'rgba(92, 80, 56, 0.95)');
  mctx.fillStyle = neckGrad;
  mctx.beginPath();
  mctx.ellipse(mix(chest[0], headSocket[0], 0.68), mix(chest[1], headSocket[1], 0.68) + 2, 26, 20, atan2(headSocket[1] - chest[1], headSocket[0] - chest[0]), 0, PI * 2);
  mctx.fill();

  // Soft volumetric underside jaw-cast shadow along concave throat curve (matches trex_pixel_ref_sheet!)
  mctx.strokeStyle = 'rgba(54, 44, 32, 0.42)';
  mctx.lineWidth = 3.2;
  mctx.lineCap = 'round';
  mctx.beginPath();
  mctx.moveTo(chestLow[0] + facing * 2, chestLow[1] - 2);
  mctx.quadraticCurveTo(throatCtrl[0], throatCtrl[1], throatPt[0] + facing * 2, throatPt[1] - 2);
  mctx.stroke();

  // Soft subtle belly-to-flank scale-fold creases (gentle organic contour, never harsh diagonal stripes)
  mctx.strokeStyle = 'rgba(84, 72, 48, 0.20)';
  mctx.lineWidth = 1.1;
  for (let k = 0; k < 5; k++) {
    const u = 0.18 + k * 0.16;
    const fx = mix(pelvis[0] + facing * 10, chest[0] + facing * 12, u);
    const fy = mix(pelvis[1] + 22, chest[1] + 19, u);
    mctx.beginPath();
    mctx.moveTo(fx - 3, fy - 2);
    mctx.quadraticCurveTo(fx + 2, fy + 2, fx + 5, fy + 4);
    mctx.stroke();
  }

  // 2d. ORGANIC PREHISTORIC DAPPLED MOTTLING (Embedded UNDER sunlit dorsal rim & thigh muscle — NEVER flat pasted marker bars!)
  const drawOrganicMottleSaddle = (x0, y0, x1, y1, topW, seed, alphaMul = 1.0) => {
    const dx = x1 - x0, dy = y1 - y0;
    const len = hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len;
    const bend = (sin(seed * 2.1) * 1.4 + facing * 1.6);
    const mx = (x0 + x1) * 0.5 + bend;
    const my = (y0 + y1) * 0.5;
    const w0 = topW * (0.95 + sin(seed * 3.7) * 0.16);
    const w1 = topW * 0.46;
    // Soft translucent tapered saddle polygon (broad along dorsal ridge, breaking organically down flank)
    mctx.fillStyle = `rgba(42, 40, 26, ${(0.44 * alphaMul).toFixed(3)})`;
    mctx.beginPath();
    mctx.moveTo(x0 - px * w0, y0 - py * w0);
    mctx.quadraticCurveTo(mx - px * w1, my - py * w1, x1, y1);
    mctx.quadraticCurveTo(mx + px * w1 * 0.85, my + py * w1 * 0.85, x0 + px * w0 * 0.9, y0 + py * w0 * 0.9);
    mctx.closePath();
    mctx.fill();
    // Subtle darker dappled inner ridge flecks (organic broken scale mottling, NOT solid black ink!)
    mctx.fillStyle = `rgba(28, 26, 17, ${(0.34 * alphaMul).toFixed(3)})`;
    for (let k = 0; k < 3; k++) {
      const f = 0.12 + k * 0.28 + sin(seed + k * 2.3) * 0.05;
      const fx = mix(x0, x1, f) + bend * (1 - abs(f - 0.5) * 2) * 0.5 + sin(seed * 5 + k) * 1.2;
      const fy = mix(y0, y1, f);
      const rx = max(1.1, w0 * (0.52 - f * 0.28));
      const ry = max(1.4, len * 0.12);
      mctx.beginPath();
      mctx.ellipse(fx, fy, rx, ry, atan2(dy, dx) + PI * 0.5, 0, PI * 2);
      mctx.fill();
    }
  };

  // Organic dorsal back & ribcage dappled saddles (irregular prehistoric spacing & varied lengths matching Ref Sheet!)
  const backMottles = [
    [0.02, 20, 3.8], [0.18, 26, 4.4], [0.35, 22, 3.6], [0.51, 29, 4.6],
    [0.68, 24, 4.0], [0.84, 19, 3.4], [0.98, 16, 3.1],
  ];
  for (let i = 0; i < backMottles.length; i++) {
    const [u, len, w] = backMottles[i];
    const sx = mix(pelvis[0] - facing * 10, chest[0] + facing * 6, u);
    const sy = mix(pelvis[1] - 25, chest[1] - 23, u);
    drawOrganicMottleSaddle(sx, sy, sx - facing * (3.5 + (i % 2) * 2.5), sy + len, w, i + 1.3, 0.92);
  }
  // Subtle organic nape mottling merging seamlessly into head sprite's dorsal scales
  for (let i = 0; i < 3; i++) {
    const u = 0.22 + i * 0.28;
    const sx = mix(chest[0], headCenter[0], u);
    const sy = mix(chest[1] - 18, headCenter[1] - 15, u);
    drawOrganicMottleSaddle(sx, sy, sx - facing * 3.0, sy + 13, 3.0, i + 9.1, 0.78);
  }
  // Organic tapered dappled saddles down the 6-segment muscular tail (embedded inside olive scales!)
  for (let i = 0; i < tail.length - 1; i++) {
    for (const [sub, wMul] of [[0.24, 1.05], [0.71, 0.88]]) {
      const tx = mix(tail[i][0], tail[i + 1][0], sub);
      const ty = mix(tail[i][1], tail[i + 1][1], sub);
      const r = mix(tailRadii[i], tailRadii[i + 1], sub);
      const ang = atan2(tail[i + 1][1] - tail[i][1], tail[i + 1][0] - tail[i][0]);
      const nx = -sin(ang), ny = cos(ang);
      const signUp = ny < 0 ? 1 : -1;
      drawOrganicMottleSaddle(
        tx + nx * signUp * r * 0.96, ty + ny * signUp * r * 0.96,
        tx - nx * signUp * r * 0.18, ty - ny * signUp * r * 0.18,
        max(1.5, r * 0.21 * wMul), i * 2.7 + sub * 5.0, 0.88
      );
    }
  }

  // 2e. 100% SOLID 3-SEGMENT NEAR LEG PAINTED OVER BELLY (ZERO beige-belly X-ray overlap on thigh, calf, OR metatarsus!)
  const { hip, knee, hock, foot } = nearLeg;
  const thighMid = [mix(hip[0], knee[0], 0.48), mix(hip[1], knee[1], 0.48)];
  const shinMid  = [mix(knee[0], hock[0], 0.46), mix(knee[1], hock[1], 0.46)];

  // 1) Crisp ambient-occlusion drop shadow hugging ONLY the front-edge contour where near leg overlaps IN FRONT OF belly!
  mctx.save();
  mctx.fillStyle = 'rgba(26, 22, 16, 0.50)';
  fillTaperedCapsule(mctx, [hip[0] + facing * 3, hip[1] + 4], [knee[0] + facing * 3.5, knee[1] + 2.5], 17.5, 13.4);
  fillTaperedCapsule(mctx, [knee[0] + facing * 2.5, knee[1] + 2.0], [hock[0] + facing * 2.0, hock[1] + 1.5], 13.0, 7.6);
  fillTaperedCapsule(mctx, [hock[0] + facing * 1.5, hock[1] + 1.0], [foot[0] + facing * 1.5, foot[1] + 0.5], 7.0, 6.0);
  mctx.restore();

  // 2) 100% OPAQUE muscular shin (tibia) + calf bulge + metatarsus + foot pad painted SOLIDLY OVER any belly pixels!
  const lowerLegGrad = mctx.createLinearGradient(0, min(knee[1], hock[1]) - 14, 0, GROUND_Y);
  lowerLegGrad.addColorStop(0.00, PAL.scaleMid);
  lowerLegGrad.addColorStop(0.45, PAL.scaleShd);
  lowerLegGrad.addColorStop(1.00, PAL.scaleDeep);
  mctx.fillStyle = lowerLegGrad;
  fillTaperedCapsule(mctx, knee, hock, 12.2, 6.8);
  const calfCx = mix(knee[0], hock[0], 0.34) - facing * 3.8;
  const calfCy = mix(knee[1], hock[1], 0.34);
  mctx.beginPath();
  mctx.ellipse(calfCx, calfCy, 8.2, 6.2, atan2(hock[1] - knee[1], hock[0] - knee[0]), 0, PI * 2);
  mctx.fill();
  fillTaperedCapsule(mctx, hock, foot, 6.4, 5.4);
  fillTheropodFootMask(mctx, nearLeg, facing, false);

  // 3) 100% OPAQUE muscular thigh (femur) painted OVER belly margin (feathered ONLY at top hip root into pelvis!)
  const thighGrad = mctx.createLinearGradient(hip[0] - facing * 10, hip[1] - 18, knee[0] + facing * 10, knee[1] + 10);
  thighGrad.addColorStop(0.00, 'rgba(114, 110, 74, 0.00)');
  thighGrad.addColorStop(0.22, 'rgba(114, 110, 74, 0.92)');
  thighGrad.addColorStop(0.55, PAL.scaleMid);
  thighGrad.addColorStop(0.84, PAL.scaleLit);
  thighGrad.addColorStop(1.00, PAL.scaleShd);
  mctx.fillStyle = thighGrad;
  fillTaperedCapsule(mctx, hip, knee, 20.5, 12.6);
  const qx = mix(hip[0], knee[0], 0.48) + facing * 5.0;
  const qy = mix(hip[1], knee[1], 0.48) - 2.0;
  mctx.beginPath();
  mctx.ellipse(qx, qy, 15.0, 12.8, atan2(knee[1] - hip[1], knee[0] - hip[0]), 0, PI * 2);
  mctx.fill();

  // 4) Soft curved posterior hamstring shadow + behind-knee crease so folded thigh & shin read clearly as two overlapping volumes!
  mctx.strokeStyle = 'rgba(32, 30, 20, 0.44)';
  mctx.lineWidth = 4.6;
  mctx.lineCap = 'round';
  mctx.beginPath();
  mctx.moveTo(mix(hip[0], knee[0], 0.18) - facing * 11, mix(hip[1], knee[1], 0.18) + 2);
  mctx.quadraticCurveTo(thighMid[0] - facing * 10, thighMid[1] + 6, knee[0] - facing * 7, knee[1] + 4);
  mctx.stroke();
  // Subtle knee-to-calf anatomical crease (clarifies folded leg silhouette cleanly on deep crouch, pin & collapse!)
  mctx.strokeStyle = 'rgba(28, 25, 18, 0.48)';
  mctx.lineWidth = 2.0;
  mctx.beginPath();
  mctx.moveTo(knee[0] + facing * 6, knee[1] + 5);
  mctx.quadraticCurveTo(shinMid[0] + facing * 5, shinMid[1] + 2, hock[0] + facing * 4, hock[1] + 1);
  mctx.stroke();

  // 5) Sunlit quadriceps outer muscle ridge & taut gastrocnemius shin highlight (matches Ref Sheet muscle light!)
  mctx.strokeStyle = 'rgba(164, 158, 114, 0.56)';
  mctx.lineWidth = 6.2;
  mctx.lineCap = 'round';
  mctx.beginPath();
  mctx.moveTo(hip[0] - facing * 1, hip[1] - 4);
  mctx.quadraticCurveTo(thighMid[0] + facing * 4.5, thighMid[1] - 3, knee[0] + facing * 3, knee[1] - 1);
  mctx.stroke();
  mctx.strokeStyle = 'rgba(182, 176, 130, 0.34)';
  mctx.lineWidth = 2.0;
  mctx.beginPath();
  mctx.moveTo(hip[0] + facing * 1, hip[1] - 2);
  mctx.quadraticCurveTo(thighMid[0] + facing * 5.5, thighMid[1] - 2, knee[0] + facing * 3.5, knee[1] - 1);
  mctx.stroke();
  mctx.strokeStyle = 'rgba(148, 142, 102, 0.48)';
  mctx.lineWidth = 4.2;
  mctx.beginPath();
  mctx.moveTo(knee[0] - facing * 1, knee[1] + 3);
  mctx.lineTo(hock[0] - facing * 1, hock[1] - 2);
  mctx.lineTo(foot[0] + facing * 2, foot[1] - 1);
  mctx.stroke();

  // 2e-bis. Translucent sunlit top-down dorsal rim glaze OVER mottling so stripes sit EMBEDDED inside lit scales!
  mctx.strokeStyle = 'rgba(176, 170, 126, 0.34)';
  mctx.lineWidth = 5.2;
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  mctx.beginPath();
  mctx.moveTo(tail[5][0], tail[5][1] - 2.5);
  for (let i = 4; i >= 0; i--) mctx.lineTo(tail[i][0], tail[i][1] - tailRadii[i] * 0.72);
  mctx.lineTo(pelvis[0], pelvis[1] - 21);
  mctx.lineTo(midBack[0], midBack[1] - 23);
  mctx.lineTo(chest[0], chest[1] - 20);
  mctx.lineTo(neckBase[0], neckBase[1] - 16);
  mctx.lineTo(headCenter[0], headCenter[1] - 13);
  mctx.stroke();

  // 2f. 16-bit Procedural Pebbled Dinosaur Scale Texture stamped across ENTIRE unified mass (cached!)
  if (patM) { mctx.fillStyle = patM; mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H); }

  // 2g. Per-Zone Organic YouTube-Safe Battle Scars (torso, neck, tail, legs)
  drawTrexTorsoWounds(mctx, rig, damage);

  mctx.restore(); // end source-atop
  mctx.restore(); // end BUF_SCALE

  // --- STEP 3: PURE-GPU CRISP 1PX OUTER PIXEL INK OUTLINE AROUND ENTIRE UNIFIED BODY MASS! ---
  blitWithGpuOutline(targetCtx, massCanvas, PAL.ink);

  // --- STEP 4: RAZOR-SHARP 3-TOED IVORY TALONS + HALLUX DEWCLAW ON NEAR FOOT! ---
  targetCtx.save();
  targetCtx.scale(BUF_SCALE, BUF_SCALE);
  drawTheropodTalonsDetail(targetCtx, nearLeg, facing, false, false);
  targetCtx.restore();
}

// Dedicated 3D-depth-sorted horizontal tail renderer (for 06 ohtani_tail_whip when tail whips behind Z<0 OR ACROSS FOREGROUND Z>0!)
function drawStandalone3DTail(targetCtx, rig, damage, inForeground) {
  const { tail, tailDepth } = rig;
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.save();
  mctx.scale(BUF_SCALE, BUF_SCALE);

  const baseRadii = [23.0, 19.5, 15.6, 12.0, 8.6, 5.4, 2.5];
  // Scale radii subtly by 3D Z-depth (closer to camera -> bolder muscular foreground volume!)
  const rad = (i) => baseRadii[i] * (1.0 + clamp(tailDepth ? tailDepth[i] : 0, -0.8, 1.0) * 0.26);

  mctx.fillStyle = inForeground ? PAL.scaleMid : PAL.farMid;
  for (let i = 0; i < tail.length - 1; i++) {
    fillTaperedCapsule(mctx, tail[i], tail[i + 1], rad(i), rad(i + 1));
  }

  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const gT = mctx.createLinearGradient(0, rig.pelvis[1] - 32, 0, GROUND_Y);
  if (inForeground) {
    gT.addColorStop(0.0, PAL.scaleHi);
    gT.addColorStop(0.35, PAL.scaleLit);
    gT.addColorStop(0.70, PAL.scaleMid);
    gT.addColorStop(1.0, PAL.scaleShd);
  } else {
    gT.addColorStop(0.0, PAL.farHi);
    gT.addColorStop(0.55, PAL.farMid);
    gT.addColorStop(1.0, PAL.farDeep);
  }
  mctx.fillStyle = gT;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Warm ochre tail underside highlight
  if (inForeground) {
    mctx.fillStyle = PAL.bellyMid;
    for (let i = 0; i < tail.length - 1; i++) {
      const rA = rad(i), rB = rad(i + 1);
      fillTaperedCapsule(mctx, [tail[i][0], tail[i][1] + rA * 0.56], [tail[i + 1][0], tail[i + 1][1] + rB * 0.56], rA * 0.44, rB * 0.44);
    }
  }
  // Organic tapered prehistoric mottled saddles wrapping around 3D tail cylinder (NEVER flat marker bars!)
  for (let i = 0; i < tail.length - 1; i++) {
    for (const sub of [0.26, 0.72]) {
      const tx = mix(tail[i][0], tail[i + 1][0], sub);
      const ty = mix(tail[i][1], tail[i + 1][1], sub);
      const r = mix(rad(i), rad(i + 1), sub);
      const ang = atan2(tail[i + 1][1] - tail[i][1], tail[i + 1][0] - tail[i][0]);
      const nx = -sin(ang), ny = cos(ang);
      const signUp = ny < 0 ? 1 : -1;
      const x0 = tx + nx * signUp * r * 0.96, y0 = ty + ny * signUp * r * 0.96;
      const x1 = tx - nx * signUp * r * 0.18, y1 = ty - ny * signUp * r * 0.18;
      const w0 = max(1.6, r * 0.22);
      const cxA = cos(ang), cyA = sin(ang);
      mctx.fillStyle = inForeground ? 'rgba(42, 40, 26, 0.44)' : 'rgba(28, 26, 17, 0.48)';
      mctx.beginPath();
      mctx.moveTo(x0 - cxA * w0, y0 - cyA * w0);
      mctx.quadraticCurveTo((x0 + x1) * 0.5 - cxA * w0 * 0.45, (y0 + y1) * 0.5 - cyA * w0 * 0.45, x1, y1);
      mctx.quadraticCurveTo((x0 + x1) * 0.5 + cxA * w0 * 0.45, (y0 + y1) * 0.5 + cyA * w0 * 0.45, x0 + cxA * w0, y0 + cyA * w0);
      mctx.closePath();
      mctx.fill();
    }
  }
  if (patM) { mctx.fillStyle = patM; mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H); }
  mctx.restore();
  mctx.restore();
  blitWithGpuOutline(targetCtx, massCanvas, PAL.ink);
}

// =================================================================================================
// BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND RENDERER (0deg -> 90deg DEAD FRONT -> 180deg)
// ZERO echo lag! When horizontal 3D tail sweeps in FOREGROUND (tailInFront), FUSES seamlessly into unified hip mass!
// =================================================================================================
function drawTurnaround25D(targetCtx, rig, damage) {
  const { pelvis, midBack, chest, neckBase, headSocket, tail, tailDepth, nearLeg, farLeg, nearArm, farArm, cY, sY, yawDeg } = rig;
  const frontFactor = abs(sY); // 0 at 0/180deg, 1 at 90deg dead front
  const isNearFront = frontFactor > 0.55;
  const tailInFront = rig.hasHorizSweep && rig.tailFrontZ > 0;

  // 1) If tail is BEHIND body (standard turnaround OR back-coil/return of horizontal whip), draw behind torso!
  if (!tailInFront) {
    drawStandalone3DTail(targetCtx, rig, damage, false);
  }

  // 2) Far leg behind torso (muscular front-pillar foreshortening at 90° dead-front!)
  drawFarHindLeg(targetCtx, rig, isNearFront, frontFactor);

  // 3) Unified rotating 3D barrel torso + ribbed ochre chest + slim S-neck + planted near leg [+ FOREGROUND WHIPPING TAIL FUSED INTO HIP!!]
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.save();
  mctx.scale(BUF_SCALE, BUF_SCALE);
  mctx.fillStyle = PAL.scaleMid;

  const torsoW = mix(22, 28.5, frontFactor);
  if (!rig.hasHorizSweep && frontFactor < 0.72) fillTaperedCapsule(mctx, tail[0], pelvis, 20.5, 25.0);
  mctx.beginPath();
  mctx.ellipse(pelvis[0], pelvis[1] + 1, torsoW, 25.0, 0, 0, PI * 2);
  mctx.fill();
  mctx.beginPath();
  mctx.ellipse(chest[0], chest[1] + 4, mix(21, 26.5, frontFactor), 24.5, 0, 0, PI * 2);
  mctx.fill();
  fillTaperedCapsule(mctx, pelvis, midBack, 25.0, 26.5);
  fillTaperedCapsule(mctx, midBack, chest, 26.5, 23.5);
  // Slim sculpted 3D neck matching the 2D S-curve thickness!
  fillTaperedCapsule(mctx, chest, neckBase, 18.5, 14.5);
  fillTaperedCapsule(mctx, neckBase, headSocket, 14.5, 13.5);
  fillDigitigradeLegMask(mctx, nearLeg, rig.facing, isNearFront, frontFactor, -1);

  // FUSE FOREGROUND 3D HORIZONTAL WHIPPING TAIL DIRECTLY INTO PELVIS/HIP SILHOUETTE (ZERO green circle button, ZERO black belly cut!!)
  const fgBaseRadii = [21.5, 18.5, 14.8, 11.4, 8.2, 5.2, 2.4];
  const fgRad = (i) => fgBaseRadii[i] * (1.0 + clamp(tailDepth ? tailDepth[i] : 0.4, -0.5, 1.0) * 0.22);
  if (tailInFront) {
    fillTaperedCapsule(mctx, pelvis, tail[0], 24.0, fgRad(0));
    for (let i = 0; i < tail.length - 1; i++) {
      fillTaperedCapsule(mctx, tail[i], tail[i + 1], fgRad(i), fgRad(i + 1));
    }
  }

  // Exact matching olive-bronze sunlit volumetric shading + warm dusty-ochre belly + umber neck harmonization!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const g3 = mctx.createLinearGradient(0, pelvis[1] - 46, 0, GROUND_Y);
  g3.addColorStop(0.00, PAL.scaleHi);
  g3.addColorStop(0.20, PAL.scaleLit);
  g3.addColorStop(0.50, PAL.scaleMid);
  g3.addColorStop(0.78, PAL.scaleShd);
  g3.addColorStop(1.00, PAL.scaleDeep);
  mctx.fillStyle = g3;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Rotating warm dusty-ochre ribbed belly & throat chest!
  const bellyShiftX = cY * 14;
  mctx.fillStyle = PAL.bellyMid;
  mctx.beginPath();
  mctx.ellipse(mix(pelvis[0], chest[0], 0.6) + bellyShiftX * 0.4, pelvis[1] + 15, mix(26, 22, frontFactor), 18, 0, 0, PI * 2);
  mctx.fill();
  mctx.fillStyle = PAL.bellyLit;
  mctx.beginPath();
  mctx.ellipse(chest[0] + bellyShiftX, chest[1] + 10, mix(14, 17, frontFactor), 20, 0, 0, PI * 2);
  mctx.fill();
  const nGrad3 = mctx.createLinearGradient(chest[0], chest[1] + 12, headSocket[0], headSocket[1] - 12);
  nGrad3.addColorStop(0.0, 'rgba(107, 88, 64, 0.0)');
  nGrad3.addColorStop(0.55, 'rgba(103, 86, 62, 0.72)');
  nGrad3.addColorStop(1.0, 'rgba(94, 80, 58, 0.95)');
  mctx.fillStyle = nGrad3;
  mctx.beginPath();
  mctx.ellipse(mix(chest[0], headSocket[0], 0.62), mix(chest[1], headSocket[1], 0.62) + 4, 24, 20, 0, 0, PI * 2);
  mctx.fill();

  // Ensure near leg lower segments stay cleanly SOLID over rotating ochre belly in 2.5D turnaround too!
  const legG3 = mctx.createLinearGradient(0, nearLeg.hip[1] - 8, 0, GROUND_Y);
  legG3.addColorStop(0.0, PAL.scaleMid);
  legG3.addColorStop(0.5, PAL.scaleShd);
  legG3.addColorStop(1.0, PAL.scaleDeep);
  mctx.fillStyle = legG3;
  fillDigitigradeLegMask(mctx, nearLeg, rig.facing, isNearFront, frontFactor, -1);

  // Organic tapered prehistoric mottled dorsal saddles matching 2D body 1:1 (NEVER flat marker bars!)
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    const sx = mix(pelvis[0] - 12 * cY, chest[0] + 10 * cY, u) + (u - 0.5) * 32 * frontFactor;
    const sy = mix(pelvis[1] - 25, chest[1] - 23, u);
    const w0 = 3.2 + (i % 2) * 0.8;
    const ex = sx - cY * 4, ey = sy + 20 + (i % 2) * 4;
    mctx.fillStyle = 'rgba(42, 40, 26, 0.44)';
    mctx.beginPath();
    mctx.moveTo(sx - w0, sy);
    mctx.quadraticCurveTo((sx + ex) * 0.5 + cY * 2 - w0 * 0.4, (sy + ey) * 0.5, ex, ey);
    mctx.quadraticCurveTo((sx + ex) * 0.5 + cY * 2 + w0 * 0.4, (sy + ey) * 0.5, sx + w0, sy);
    mctx.closePath();
    mctx.fill();
  }

  // If foreground horizontal tail is fused in unified mass, shade & band it organically across hip & tail!
  if (tailInFront) {
    mctx.fillStyle = PAL.bellyMid;
    for (let i = 0; i < tail.length - 1; i++) {
      const rA = fgRad(i), rB = fgRad(i + 1);
      fillTaperedCapsule(mctx, [tail[i][0], tail[i][1] + rA * 0.56], [tail[i + 1][0], tail[i + 1][1] + rB * 0.56], rA * 0.44, rB * 0.44);
    }
    // Organic tapered dappled saddles along foreground sweeping tail (UNDER sunlit dorsal rim!)
    for (let i = 0; i < tail.length - 1; i++) {
      for (const sub of [0.28, 0.74]) {
        const tx = mix(tail[i][0], tail[i + 1][0], sub);
        const ty = mix(tail[i][1], tail[i + 1][1], sub);
        const r = mix(fgRad(i), fgRad(i + 1), sub);
        const ang = atan2(tail[i + 1][1] - tail[i][1], tail[i + 1][0] - tail[i][0]);
        const nx = -sin(ang), ny = cos(ang);
        const signUp = ny < 0 ? 1 : -1;
        const x0 = tx + nx * signUp * r * 0.96, y0 = ty + ny * signUp * r * 0.96;
        const x1 = tx - nx * signUp * r * 0.16, y1 = ty - ny * signUp * r * 0.16;
        const w0 = max(1.6, r * 0.22);
        const cxA = cos(ang), cyA = sin(ang);
        mctx.fillStyle = 'rgba(42, 40, 26, 0.44)';
        mctx.beginPath();
        mctx.moveTo(x0 - cxA * w0, y0 - cyA * w0);
        mctx.quadraticCurveTo((x0 + x1) * 0.5 - cxA * w0 * 0.42, (y0 + y1) * 0.5 - cyA * w0 * 0.42, x1, y1);
        mctx.quadraticCurveTo((x0 + x1) * 0.5 + cxA * w0 * 0.42, (y0 + y1) * 0.5 + cyA * w0 * 0.42, x0 + cxA * w0, y0 + cyA * w0);
        mctx.closePath();
        mctx.fill();
      }
    }
    // Translucent sunlit olive crest OVER mottling + subtle underside shadow grounding foreground tail
    mctx.strokeStyle = 'rgba(176, 170, 126, 0.55)';
    mctx.lineWidth = 5.0;
    mctx.beginPath();
    for (let i = 0; i < tail.length; i++) {
      const tx = tail[i][0], ty = tail[i][1] - fgRad(i) * 0.58;
      if (i === 0) mctx.moveTo(tx, ty); else mctx.lineTo(tx, ty);
    }
    mctx.stroke();
    mctx.strokeStyle = 'rgba(27, 23, 22, 0.36)';
    mctx.lineWidth = 3.2;
    mctx.beginPath();
    for (let i = 0; i < tail.length; i++) {
      const tx = tail[i][0], ty = tail[i][1] + fgRad(i) * 0.85;
      if (i === 0) mctx.moveTo(tx, ty); else mctx.lineTo(tx, ty);
    }
    mctx.stroke();
  }

  if (patM) { mctx.fillStyle = patM; mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H); }
  drawTrexTorsoWounds(mctx, rig, damage);
  mctx.restore();
  mctx.restore();

  blitWithGpuOutline(targetCtx, massCanvas, PAL.ink);
  targetCtx.save();
  targetCtx.scale(BUF_SCALE, BUF_SCALE);
  drawTheropodTalonsDetail(targetCtx, nearLeg, rig.facing, false, isNearFront);
  targetCtx.restore();

  // 4) Both compact 2-fingered arms bracing on chest flanks (blended shoulder roots, zero dark shoulder balls!)
  const farArmFar = yawDeg < 70 || yawDeg > 110;
  drawTinyArm(targetCtx, farArm, rig.facing, farArmFar, true, farArmFar ? PAL.farMid : PAL.bellyLit);
  drawTinyArm(targetCtx, nearArm, rig.facing, false, true, isNearFront ? PAL.bellyLit : PAL.scaleMid);

  // 5) 33-angle binocular 3D T-Rex head
  drawTrexHeadIntoBuf(targetCtx, rig, damage);
}

// Optional real-world scale comparison silhouettes (Kim Average 1.74m C / Tiger 270kg X+ / Elephant 6t Z!)
function drawScaleComparison(c, mode) {
  if (!mode || mode === 'off') return;
  // T-Rex stands ~148px tall (~4.0m hip-to-crown) -> 1m = 37.0 logical px!
  const pxPerM = 37.0;
  c.save();

  const drawTag = (x, topY, label, sub, col) => {
    c.font = 'bold 7px Consolas, monospace';
    c.textAlign = 'center';
    c.fillStyle = 'rgba(14, 12, 10, 0.78)';
    const w = Math.max(42, label.length * 5.2 + 8);
    c.fillRect(round(x - w * 0.5), round(topY - 19), round(w), 16);
    c.fillStyle = col;
    c.fillText(label, x, topY - 11);
    c.fillStyle = '#ddd2b8';
    c.font = '6px Consolas, monospace';
    c.fillText(sub, x, topY - 4);
  };

  if (mode === 'kim' || mode === 'all') {
    const x = mode === 'all' ? 430 : 418;
    const h = 1.74 * pxPerM; // ~64.4px tall — barely reaches T-Rex's knee/mid-thigh!!
    const y0 = GROUND_Y;
    c.fillStyle = 'rgba(116, 224, 255, 0.34)';
    c.strokeStyle = 'rgba(154, 240, 255, 0.85)';
    c.lineWidth = 1.1;
    // Human silhouette
    c.beginPath(); c.arc(x, y0 - h + 5.5, 4.8, 0, PI * 2); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(x - 6, y0 - h + 12); c.lineTo(x + 6, y0 - h + 12);
    c.lineTo(x + 5, y0 - h * 0.45); c.lineTo(x + 4, y0); c.lineTo(x + 1, y0);
    c.lineTo(x, y0 - h * 0.42); c.lineTo(x - 1, y0); c.lineTo(x - 4, y0);
    c.lineTo(x - 5, y0 - h * 0.45); c.closePath(); c.fill(); c.stroke();
    drawTag(x, y0 - h, '김평균 C', '1.74m · 70kg', '#8ce8ff');
  }

  if (mode === 'tiger' || mode === 'all') {
    const x = mode === 'all' ? 370 : 394;
    const h = 1.05 * pxPerM; // ~38.8px shoulder height
    const y0 = GROUND_Y;
    c.fillStyle = 'rgba(255, 168, 76, 0.34)';
    c.strokeStyle = 'rgba(255, 198, 122, 0.88)';
    c.lineWidth = 1.1;
    // Sleek organic Siberian Tiger silhouette (curved S-tail, arched back, round cat ears, feline head & 4 prowling legs!)
    c.beginPath();
    c.moveTo(x - 28, y0 - 28);
    c.quadraticCurveTo(x - 42, y0 - 24, x - 40, y0 - 8);
    c.quadraticCurveTo(x - 36, y0 - 10, x - 33, y0 - 18);
    c.quadraticCurveTo(x - 26, y0 - 22, x - 24, y0 - 26);
    c.quadraticCurveTo(x - 10, y0 - h + 2, x + 8, y0 - h);      // sleek spine to muscular shoulders
    c.lineTo(x + 15, y0 - h - 5); c.lineTo(x + 18, y0 - h - 2); // rounded feline ear
    c.quadraticCurveTo(x + 26, y0 - h - 1, x + 28, y0 - h + 6); // muzzle
    c.quadraticCurveTo(x + 25, y0 - h + 13, x + 17, y0 - h + 15); // jaw
    c.lineTo(x + 15, y0 - 18);
    c.lineTo(x + 18, y0); c.lineTo(x + 12, y0); c.lineTo(x + 8, y0 - 17); // front leg
    c.lineTo(x - 12, y0 - 17); // slim feline belly
    c.lineTo(x - 17, y0 - 9); c.lineTo(x - 15, y0); c.lineTo(x - 21, y0); // bent hind ankle
    c.lineTo(x - 24, y0 - 14); c.closePath();
    c.fill(); c.stroke();
    drawTag(x, y0 - h - 6, '호랑이 X+', '270kg · 1.05m', '#ffb96e');
  }

  if (mode === 'elephant' || mode === 'all') {
    const x = mode === 'all' ? 70 : 400;
    const h = 3.25 * pxPerM; // ~120px shoulder height (African Bush Elephant 6t Z-rank!)
    const y0 = GROUND_Y;
    c.fillStyle = 'rgba(255, 224, 128, 0.24)';
    c.strokeStyle = 'rgba(255, 228, 146, 0.78)';
    c.lineWidth = 1.2;
    // Sculpted organic African Bush Elephant silhouette (sloped back -> giant ear -> domed skull -> sweeping trunk -> ivory tusks -> pillar legs!)
    c.beginPath();
    c.moveTo(x - 40, y0 - 52);
    c.quadraticCurveTo(x - 36, y0 - h * 0.92, x - 4, y0 - h * 0.90); // sloped rump to shoulders
    c.quadraticCurveTo(x + 18, y0 - h * 1.02, x + 36, y0 - h * 0.96); // giant ear & domed head
    c.quadraticCurveTo(x + 54, y0 - h * 0.86, x + 52, y0 - h * 0.52); // forehead to trunk base
    c.quadraticCurveTo(x + 58, y0 - 28, x + 48, y0 - 12);             // sweeping trunk curve
    c.lineTo(x + 42, y0 - 14);
    c.quadraticCurveTo(x + 48, y0 - 32, x + 40, y0 - 56);             // inner trunk
    c.lineTo(x + 32, y0 - 54);
    c.lineTo(x + 30, y0); c.lineTo(x + 17, y0); c.lineTo(x + 15, y0 - 44); // front pillar leg
    c.lineTo(x - 16, y0 - 42);                                         // belly
    c.lineTo(x - 19, y0); c.lineTo(x - 32, y0); c.lineTo(x - 34, y0 - 48); // rear pillar leg
    c.closePath(); c.fill(); c.stroke();
    // Curved ivory tusk
    c.strokeStyle = 'rgba(255, 246, 210, 0.88)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x + 42, y0 - 66); c.quadraticCurveTo(x + 58, y0 - 58, x + 64, y0 - 70); c.stroke();
    drawTag(x + 4, y0 - h + 2, '코끼리 Z', '6.0t · 3.3m', '#ffe084');
  }

  c.restore();
}

// Optional skeleton debug overlay (`뼈대 보기`)
function drawBonesOverlay(c, rig) {
  c.save();
  const line = (a, b, col, w = 1.6) => {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  };
  const dot = (p, col, r = 2.6) => {
    c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, PI * 2); c.fill();
  };

  // Spine & tail
  line(rig.pelvis, rig.midBack, '#ffd86e', 2.0);
  line(rig.midBack, rig.chest, '#ffd86e', 2.0);
  line(rig.chest, rig.neckBase, '#ff9f4a', 1.8);
  line(rig.neckBase, rig.headSocket, '#ff9f4a', 1.8);
  for (let i = 0; i < rig.tail.length - 1; i++) line(rig.tail[i], rig.tail[i + 1], '#78f2a8', 1.6);

  // Far & Near 3-segment digitigrade legs
  for (const [leg, col] of [[rig.farLeg, '#5cb4ff'], [rig.nearLeg, '#ff5c72']]) {
    line(leg.hip, leg.knee, col, 1.8);
    line(leg.knee, leg.hock, col, 1.8);
    line(leg.hock, leg.foot, col, 1.8);
    dot(leg.hip, col); dot(leg.knee, '#fff'); dot(leg.hock, '#ffe066'); dot(leg.foot, '#6effc8');
  }
  // Tiny arms
  for (const arm of [rig.farArm, rig.nearArm]) {
    line(arm.shoulder, arm.elbow, '#d699ff', 1.4);
    line(arm.elbow, arm.hand, '#d699ff', 1.4);
  }
  dot(rig.pelvis, '#ffffff', 3.4);
  dot(rig.headSocket, '#ff5252', 3.0);
  c.restore();
}

// Main character render pipeline (called by trex-stage.js into logical 480x270 canvas!)
export function drawTrex(c, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const damage = normalizeDamage(opts.damage);
  const overrideExpr = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const effExpr = overrideExpr || rig.expr || 'normal';

  // Optional Scale Comparison silhouettes behind T-Rex
  if (opts.scaleRef && opts.scaleRef !== 'off') drawScaleComparison(c, opts.scaleRef);

  // Contact shadow anchored cleanly under planted feet & hovering tail
  c.save();
  const shCx = (rig.nearLeg.foot[0] + rig.farLeg.foot[0]) * 0.5;
  const tailSpan = abs(rig.tail[4][0] - rig.headSocket[0]) * 0.38;
  c.fillStyle = 'rgba(20, 16, 12, 0.34)';
  c.beginPath();
  c.ellipse(shCx, GROUND_Y + 2.5, max(54, tailSpan), 7.5, 0, 0, PI * 2);
  c.fill();
  c.fillStyle = 'rgba(14, 11, 8, 0.44)';
  c.beginPath(); c.ellipse(rig.nearLeg.foot[0] + rig.facing * 5, GROUND_Y + 1.5, 22, 4.2, 0, 0, PI * 2); c.fill();
  c.beginPath(); c.ellipse(rig.farLeg.foot[0] + rig.facing * 5, GROUND_Y + 1.2, 19, 3.6, 0, 0, PI * 2); c.fill();
  c.restore();

  // Render full T-Rex sprite cleanly into BUF_W x BUF_H (720x405) offscreen buffer
  // Strict monotonic tail Z-layer (`rig.tailFrontZ > 0`): ribbon and tail stay locked in EXACT same Z-plane (ZERO depth flicker!)
  const landmarks = computeTrexHeadLandmarks(rig, effExpr);
  const tailInFront = rig.hasHorizSweep && rig.tailFrontZ > 0;
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  if (rig.hasYaw) {
    drawTurnaround25D(bctx, rig, damage);
  } else {
    if (rig.hasHorizSweep && !tailInFront) drawStandalone3DTail(bctx, rig, damage, false);
    drawFarHindLeg(bctx, rig, false);
    drawTinyArm(bctx, rig.farArm, rig.facing, true);
    drawUnified2DBodyMass(bctx, rig, damage, landmarks);
    drawTrexHeadIntoBuf(bctx, rig, damage, effExpr);
    drawTinyArm(bctx, rig.nearArm, rig.facing, false);
    if (tailInFront) drawStandalone3DTail(bctx, rig, damage, true);
  }

  // GPU-only fast motion-blur afterimage echo (ONLY on high-speed strikes/charges; ALWAYS 0 on 2.5D turnaround!)
  if (showFx && rig.echo > 0.05 && !rig.hasYaw) {
    c.save();
    for (let k = 2; k >= 1; k--) {
      c.globalAlpha = rig.echo * (k === 1 ? 0.24 : 0.12);
      c.drawImage(bufCanvas, -rig.facing * k * 9.5, 0, LOGICAL_W, LOGICAL_H);
    }
    c.restore();
  }

  // Blit crisp 16-bit T-Rex buffer onto stage
  c.save();
  alignFace(c);
  c.drawImage(bufCanvas, 0, 0, LOGICAL_W, LOGICAL_H);
  c.restore();

  // Physical Cretaceous Sakuga FX (breath, infrasonic roar blast, bite splinters, seismic stomp, Ohtani magma-gold tail ribbon!)
  drawTrexPhysicalFX(c, rig, landmarks, showFx);

  if (opts.bones) drawBonesOverlay(c, rig);
  return landmarks;
}
