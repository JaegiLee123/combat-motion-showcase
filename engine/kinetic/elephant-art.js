import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// African Savanna Bull Elephant (Z Rank · 6,000 kg · 3.5m Shoulder · 2.2m Tusks) GPU-Accelerated 16-Bit Renderer
// Built from Line 1 to ALL 16 Distilled Quality Invariants + Ref Bulk-Parity Invariant:
//   1) PURE GPU 4-NEIGHBOR INK OUTLINE (`blitWithGpuOutline`, ZERO CPU getImageData -> <2ms/F, 500+ FPS!)
//   2) EXACT SAMPLED PALETTE from african_bull_elephant_16bit_v2_1797728469090.jpg + cached 64x64 cracked-leather wrinkle tile!
//   3) AUTHENTIC LOXODONTA AFRICANA SILHOUETTE: shoulder-high crest, gentle concave saddle back, massive 59%-depth barrel torso,
//      columnar pillar legs (front elbow back, hind stifle knee forward) with cushioned feet & pale rounded toenails!
//   4) INVARIANT #4 (bellyOverShinFails = 0): BOTH near hind & near front columnar legs painted 100% OPAQUELY OVER belly/chest!
//   5) SEAMLESS 4-PART HYBRID HEAD: 7-expr/33-angle 16-bit skull + seamlessly fused 6-segment ringed muscular trunk +
//      socket-seated twin 2.2m curved ivory tusks + genuine 16-bit pixel-art giant African ear (`elephant-ear.png`)!
//   6) TRUE 2.5D TURNAROUND (`snap_turn`, echo = 0): symmetrical twin 3D flared giant ears + twin 3D tusks + 33-angle zero-ghost skull!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './elephant-rig.js?v=20261221_092647_codex';
import {
  drawElephantTorsoWounds,
  drawElephantLegWounds,
  drawElephantHeadCellWounds,
  drawElephantEarWounds,
  drawElephantTrunkWounds,
  normalizeDamage,
} from './elephant-wounds.js?v=20261221_092647_codex';
import { drawElephantPhysicalFX } from './elephant-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette sampled directly from african_bull_elephant_16bit_v2_1797728469090.jpg!
const PAL = {
  ink:        '#1b1c20',
  skinHi:     '#a4a096', // sunlit upper ridge & ear fold
  skinLit:    '#8b8982', // lit slate-gray hide
  skinMid:    '#767571', // classic weathered African elephant midtone
  skinShd:    '#5a5857', // sculptural body & crease shadow
  skinDeep:   '#403f42', // deep underbelly & skin-fold AO
  // Exact RGB sampled 1:1 from elephant-heads.png nasal bridge (q90/q75/mean/q15) -> ZERO color seam at 10x macro!
  trunkHi:    '#9a9b96',
  trunkLit:   '#8f908f',
  trunkMid:   '#7e7f81',
  trunkShd:   '#636468',
  trunkDeep:  '#44464b',
  ochreDust:  '#867460', // authentic savanna earth dusting on lower legs & belly
  ochreWarm:  '#9b846b',
  farHi:      '#666563',
  farMid:     '#4e4d4e',
  farDark:    '#353437',
  ivoryHi:    '#faf4e4',
  ivoryMid:   '#e8dcc0',
  ivoryShd:   '#c4b192',
  ivoryRoot:  '#99876d',
  nailHi:     '#dfd4bd',
  nailMid:    '#b6aa94',
  nailDark:   '#625b52',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_DRAW_SCALE = 0.505; // Commanding 6-ton African bull cranium matching full-body ref proportion!

// Exact pixel-measured landmarks & eyes from heads_coord_grid.png (earHinge seated deep inside solid skull temple!)
const CELL_META = {
  normal: {
    idx: 0, scaleMul: 1.000, anchorX: 74, anchorY: 76,
    nape: [38, 22], throat: [62, 134], earHinge: [62, 53],
    tuskNear: [116, 105], tuskFar: [130, 101], trunkBridge: [122, 88], mouth: [106, 126],
    eyes: [{ cx: 86.0, cy: 70.0, rx: 8.5, ry: 5.5, rot: 0.04 }],
  },
  fierce: {
    idx: 1, scaleMul: 1.000, anchorX: 74, anchorY: 76,
    nape: [38, 22], throat: [62, 134], earHinge: [62, 53],
    tuskNear: [116, 105], tuskFar: [130, 101], trunkBridge: [122, 88], mouth: [106, 124],
    eyes: [{ cx: 87.0, cy: 69.0, rx: 8.8, ry: 5.2, rot: 0.12 }],
  },
  roar: {
    idx: 2, scaleMul: 1.000, anchorX: 74, anchorY: 74,
    nape: [38, 20], throat: [62, 134], earHinge: [62, 51],
    tuskNear: [116, 95], tuskFar: [130, 92], trunkBridge: [120, 82], mouth: [110, 126],
    eyes: [{ cx: 94.5, cy: 62.5, rx: 8.2, ry: 5.4, rot: 0.04 }],
  },
  charge: {
    idx: 3, scaleMul: 1.000, anchorX: 74, anchorY: 76,
    nape: [38, 22], throat: [62, 134], earHinge: [62, 53],
    tuskNear: [116, 104], tuskFar: [130, 100], trunkBridge: [122, 88], mouth: [108, 122],
    eyes: [{ cx: 86.5, cy: 70.5, rx: 8.5, ry: 5.0, rot: 0.14 }],
  },
  hurt: {
    idx: 4, scaleMul: 1.000, anchorX: 74, anchorY: 76,
    nape: [38, 22], throat: [62, 134], earHinge: [62, 53],
    tuskNear: [116, 105], tuskFar: [130, 101], trunkBridge: [122, 88], mouth: [104, 124],
    eyes: null, // already tightly squeezed wincing!
  },
  tired: {
    idx: 5, scaleMul: 1.000, anchorX: 74, anchorY: 76,
    nape: [38, 22], throat: [62, 134], earHinge: [62, 53],
    tuskNear: [116, 105], tuskFar: [130, 101], trunkBridge: [122, 88], mouth: [106, 126],
    eyes: [{ cx: 84.5, cy: 71.0, rx: 9.0, ry: 5.6, rot: -0.06 }],
  },
  front: {
    idx: 6, scaleMul: 1.000, anchorX: 96, anchorY: 76,
    nape: [96, 18], throat: [96, 136], earHinge: [54, 52],
    tuskNear: [74, 118], tuskFar: [118, 118], trunkBridge: [96, 110], mouth: [96, 134],
    eyes: [
      { cx: 62.0, cy: 81.0, rx: 7.2, ry: 5.0, rot:  0.08 },
      { cx: 130.0, cy: 81.0, rx: 7.2, ry: 5.0, rot: -0.08 },
    ],
  },
};

function getCellMeta(expr) { return CELL_META[expr] || CELL_META.normal; }

// =========================================================================
// SPRITE LOADERS (7-Expr Heads + 33-Angle Turn Heads + Authentic 16-Bit Ear!)
// =========================================================================
const headImg = new Image();
let cleanHeadSheet = null;
let headSheetReady = false;

const TURN_HEAD_COUNT = 33;
const turnHeadImg = new Image();
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

const earImg = new Image();
let cleanEarCanvas = null;
let earSpriteReady = false;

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
      if (cell <= 5) sideDir = 1;
      else if (cell >= 27) sideDir = -1;
      else sideDir = 0;
    }
    const ox = cell * HEAD_CELL_W;

    // 1) Strip internal dark rear-neck & ear-hinge border + feather smoothly into neck/ear!
    // Keeps 100% crisp dark outline on exposed forehead crown, nose front & open jaw!
    if (sideDir !== 0) {
      const rowEdge = new Int16Array(HEAD_CELL_H).fill(-1);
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
      const neckProtectX = sideDir === 1 ? 82 : (HEAD_CELL_W - 82);
      for (let y = 26; y < HEAD_CELL_H; y++) {
        const ex = rowEdge[y];
        if (ex < 0) continue;
        for (let lx = 0; lx < HEAD_CELL_W; lx++) {
          const inNeckX = sideDir === 1 ? (lx <= neckProtectX) : (lx >= neckProtectX);
          if (!inNeckX) continue;
          const idx = (y * cv.width + (ox + lx)) * 4;
          if (d[idx + 3] < 20) continue;
          const distSide = sideDir === 1 ? (lx - ex) : (ex - lx);
          const luma = (d[idx] + d[idx + 1] + d[idx + 2]) / 3;
          // Erase the hard dark 3px cut-outline along rear neck/ear seam completely!
          if (distSide <= 3 || (distSide <= 6 && luma < 68)) {
            d[idx + 3] = 0;
            continue;
          }
          const napeBlend = clamp((y - 28) / 14, 0, 1);
          const jawTaper = clamp((sideDir === 1 ? (neckProtectX - lx) : (lx - neckProtectX)) / 22, 0, 1);
          const aSide = clamp((distSide - 3.5) / 11.0, 0, 1);
          const keep = mix(1.0, aSide, napeBlend * jawTaper);
          if (keep < 0.99) d[idx + 3] = round(d[idx + 3] * keep);
        }
      }
      // Also feather bottom-rear neck cut (below y=120, x<=82) so throat meets neck with ZERO dark triangle notch!
      for (let lx = 0; lx < HEAD_CELL_W; lx++) {
        const inRearBot = sideDir === 1 ? (lx <= 84) : (lx >= HEAD_CELL_W - 84);
        if (!inRearBot) continue;
        let by = -1;
        for (let y = HEAD_CELL_H - 1; y >= 100; y--) {
          if (d[(y * cv.width + (ox + lx)) * 4 + 3] > 20) { by = y; break; }
        }
        if (by < 118) continue;
        for (let y = by; y >= by - 10 && y >= 0; y--) {
          const idx = (y * cv.width + (ox + lx)) * 4;
          if (d[idx + 3] < 20) continue;
          const dist = by - y;
          if (dist <= 2) d[idx + 3] = 0;
          else d[idx + 3] = round(d[idx + 3] * clamp((dist - 2.0) / 8.0, 0, 1));
        }
      }
    }

    // 2) SURGICALLY TRIM ONLY THE RIGID PROTRUDING TRUNK STUB BELOW THE INTACT FOREHEAD & BROW!
    // ZERO brow/forehead/eye/cheek/mouth pixels are ever touched on ANY of the 7 expressions or 33 turnaround angles!
    const isRoar = !isTurn && cell === 2;
    if (isRoar) {
      // Roar cell (2): Forehead & right brow occupy y<=66 (100% PROTECTED!).
      // Open roaring mouth occupies x<=115, y>=90 (100% PROTECTED!).
      // Wider 14px smooth alpha feather lets 16-bit skull dissolve invisibly onto dynamic trunk underneath!
      for (let y = 67; y <= 108; y++) {
        for (let lx = 114; lx < HEAD_CELL_W; lx++) {
          const idx = (y * cv.width + (ox + lx)) * 4;
          if (d[idx + 3] < 10) continue;
          const tY = clamp((y - 67) / 35.0, 0, 1);
          const xCut = mix(135.0, 120.0, Math.pow(tY, 0.75));
          const yFade = clamp((y - 66) / 8.0, 0, 1);
          if (lx > xCut + 4 && yFade >= 0.99) {
            d[idx + 3] = 0;
          } else if (lx > xCut - 10) {
            const xKeep = clamp((xCut + 4 - lx) / 14.0, 0, 1);
            const keep = mix(1.0, xKeep, yFade);
            d[idx + 3] = round(d[idx + 3] * keep);
          }
        }
      }
    } else if (sideDir !== 0) {
      // Side cells (normal/fierce/charge/hurt/tired & 0°/180° turn):
      // Wider 14px smooth alpha feather lets 16-bit skull dissolve invisibly onto dynamic trunk underneath!
      for (let y = 84; y < HEAD_CELL_H; y++) {
        for (let lx = 0; lx < HEAD_CELL_W; lx++) {
          const mx = sideDir === 1 ? lx : (HEAD_CELL_W - 1 - lx);
          if (mx < 114) continue;
          const idx = (y * cv.width + (ox + lx)) * 4;
          if (d[idx + 3] < 10) continue;
          const yCut = 104.5 - (mx - 114) * 0.32;
          if (y > yCut + 3) {
            d[idx + 3] = 0;
          } else if (y > yCut - 11) {
            const keep = clamp((yCut + 3 - y) / 14.0, 0, 1);
            d[idx + 3] = round(d[idx + 3] * keep);
          }
        }
      }
    } else {
      // Frontal / 45° / 90° / 135° cells: wide 16px feather so 16-bit skull bridge melts invisibly onto trunk underneath!
      const noseX = !isTurn ? 96 : (cell <= 11 ? 110 : (cell >= 21 ? 82 : 96));
      const halfW = !isTurn || (cell >= 12 && cell <= 20) ? 24 : 20;
      for (let y = 102; y < HEAD_CELL_H; y++) {
        for (let lx = max(0, noseX - halfW - 6); lx <= min(HEAD_CELL_W - 1, noseX + halfW + 6); lx++) {
          const idx = (y * cv.width + (ox + lx)) * 4;
          if (d[idx + 3] < 10) continue;
          const distC = abs(lx - noseX);
          const yCut = 117.0 + max(0, distC - (halfW - 6)) * 1.15;
          if (y > yCut + 5) {
            d[idx + 3] = 0;
          } else if (y > yCut - 11) {
            const keep = clamp((yCut + 5 - y) / 16.0, 0, 1);
            d[idx + 3] = round(d[idx + 3] * keep);
          }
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
  headImg.src = new URL('../art/elephant-heads.png', import.meta.url).href;
});
const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildSeamlessHeadSheet(turnHeadImg, true); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/elephant-head-turn.png', import.meta.url).href;
});
function buildSeamlessEarCanvas(img) {
  const cv = document.createElement('canvas');
  cv.width = img.width;
  cv.height = img.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const imgData = g.getImageData(0, 0, cv.width, cv.height);
  const d = imgData.data;
  const W = cv.width, H = cv.height;

  const rightEdge = new Int16Array(H).fill(-1);
  for (let y = 0; y < H; y++) {
    for (let x = W - 1; x >= 60; x--) {
      if (d[(y * W + x) * 4 + 3] > 20) { rightEdge[y] = x; break; }
    }
  }

  for (let y = 0; y < H; y++) {
    // Smooth organic arch along top-right corner (y=8..36): eliminates the boxy cut shelf & blurry vertical wall into sky!
    const tArch = clamp((y - 8) / 28, 0, 1);
    const archMaxX = y < 36 ? (107 + 13 * Math.sqrt(tArch)) : 999;
    const re = min(rightEdge[y], floor(archMaxX));

    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const a = d[idx + 3];
      if (a < 6) { d[idx + 3] = 0; continue; }

      // 1) Trim wispy semi-transparent top-right cut wing so ZERO hazy wall ever protrudes into open sky!
      if (y < 36 && x > archMaxX) {
        d[idx + 3] = 0;
        continue;
      }

      // 2) Harmonize warm olive-khaki ear RGB [129, 128, 123] -> skull cool-slate family [113, 114, 117]!
      // Progressive cartilage shading into the temple root (x>98) merges ear & cranium into ONE monolithic hide!
      const rootShade = mix(1.0, 0.89, clamp((x - 98) / 26, 0, 1) * clamp((112 - y) / 26, 0, 1));
      d[idx]     = clamp(round(d[idx]     * 0.875 * rootShade), 0, 255);
      d[idx + 1] = clamp(round(d[idx + 1] * 0.885 * rootShade), 0, 255);
      d[idx + 2] = clamp(round(d[idx + 2] * 0.945 * rootShade), 0, 255);

      // 3) Dissolve the artificial dark vertical scissor-border along the temple-to-cheek root (y=14..106)
      // while preserving 100% crisp dark outline on the free-hanging lower ear lobe (y>106) & outer ear rim!
      if (y >= 14 && y <= 106 && re > 0) {
        const distR = re - x;
        const seamStrength = clamp((y - 14) / 10, 0, 1) * clamp((106 - y) / 14, 0, 1);
        if (seamStrength > 0.01 && distR <= 9) {
          const luma = (d[idx] + d[idx + 1] + d[idx + 2]) / 3;
          if (distR <= 2 || (distR <= 5 && luma < 66)) {
            d[idx + 3] = round(a * mix(1.0, 0.0, seamStrength));
          } else {
            const feather = clamp((distR - 2.0) / 7.0, 0, 1);
            d[idx + 3] = round(a * mix(1.0, feather, seamStrength));
          }
        }
      }
    }
  }
  g.putImageData(imgData, 0, 0);
  return cv;
}

const pEar = new Promise((resolve) => {
  earImg.onload = () => { cleanEarCanvas = buildSeamlessEarCanvas(earImg); earSpriteReady = true; resolve(); };
  earImg.onerror = () => resolve();
  earImg.src = new URL('../art/elephant-ear.png', import.meta.url).href;
});

export const ready = Promise.all([pMainHead, pTurnHead, pEar]);

// =========================================================================
// CACHED 64x64 16-BIT CRACKED ELEPHANT LEATHER & BAYER WRINKLE TILE!
// =========================================================================
const hideTileCanvas = document.createElement('canvas');
hideTileCanvas.width = 64;
hideTileCanvas.height = 64;
(function buildHideTile() {
  const g = hideTileCanvas.getContext('2d');
  const h = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
  // Fine horizontal & diagonal weathered leather creases + subtle 16-bit Bayer grain
  for (let i = 0; i < 190; i++) {
    const px = floor(h(i * 11.3 + 1) * 64);
    const py = floor(h(i * 17.9 + 2) * 64);
    const pw = h(i * 23.1) > 0.45 ? 3 : 2;
    const ph = 1;
    const kind = h(i * 37.3);
    if (kind < 0.36) {
      g.fillStyle = `rgba(176, 172, 160, ${(0.09 + h(i * 5) * 0.11).toFixed(3)})`;
    } else if (kind < 0.78) {
      g.fillStyle = `rgba(48, 46, 50, ${(0.12 + h(i * 7) * 0.14).toFixed(3)})`;
    } else {
      // Subtle warm savanna ochre earth grain inside hide fissures!
      g.fillStyle = `rgba(132, 110, 88, ${(0.10 + h(i * 9) * 0.10).toFixed(3)})`;
    }
    g.fillRect(px, py, pw, ph);
  }
  // Organic cracked vertical/diagonal leather crease micro-lines
  g.strokeStyle = 'rgba(42, 40, 44, 0.22)';
  g.lineWidth = 0.85;
  for (let k = 0; k < 14; k++) {
    const x0 = floor(h(k * 29 + 5) * 60);
    const y0 = floor(h(k * 41 + 9) * 56);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x0 + (h(k * 7) - 0.5) * 5, y0 + 5 + h(k * 13) * 6);
    g.stroke();
  }
})();
let hidePattern = null;

// =========================================================================
// REUSABLE OFFSCREEN BUFFERS + PURE GPU 4-NEIGHBOR INK OUTLINE (<2ms/F!)
// =========================================================================
const buf = document.createElement('canvas');
buf.width = BUF_W; buf.height = BUF_H;
const bctx = buf.getContext('2d');
bctx.imageSmoothingEnabled = false;

const massBuf = document.createElement('canvas');
massBuf.width = BUF_W; massBuf.height = BUF_H;
const mctx = massBuf.getContext('2d');
mctx.imageSmoothingEnabled = false;

const outlineBuf = document.createElement('canvas');
outlineBuf.width = BUF_W; outlineBuf.height = BUF_H;
const octx = outlineBuf.getContext('2d');
octx.imageSmoothingEnabled = false;

const headScratch = document.createElement('canvas');
headScratch.width = HEAD_CELL_W; headScratch.height = HEAD_CELL_H;
const hctx = headScratch.getContext('2d');
hctx.imageSmoothingEnabled = false;

const earScratch = document.createElement('canvas');
earScratch.width = 144; earScratch.height = 168;
const ectx = earScratch.getContext('2d');
ectx.imageSmoothingEnabled = false;

function blitWithGpuOutline(stageCtx, srcCanvas, inkColor = PAL.ink, alpha = 1.0) {
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.globalCompositeOperation = 'source-over';
  octx.clearRect(0, 0, BUF_W, BUF_H);
  octx.drawImage(srcCanvas, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = inkColor;
  octx.fillRect(0, 0, BUF_W, BUF_H);
  octx.globalCompositeOperation = 'source-over';

  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  stageCtx.imageSmoothingEnabled = false;
  stageCtx.globalAlpha = alpha;
  // Crisp 1-buffer-pixel 4-neighbor ink border around EVERY single silhouette edge!
  stageCtx.drawImage(outlineBuf, -1,  0);
  stageCtx.drawImage(outlineBuf,  1,  0);
  stageCtx.drawImage(outlineBuf,  0, -1);
  stageCtx.drawImage(outlineBuf,  0,  1);
  stageCtx.drawImage(srcCanvas,   0,  0);
  stageCtx.restore();
}

// =========================================================================
// CONTINUOUS TAPERED ORGANIC LIMB ENVELOPE (ZERO BOW-TIE / ZERO TRANSPARENT KNEE!)
// Uses convex quad + solid end-cap circles so Canvas 2D NEVER produces self-intersecting bow-tie arcs!
// =========================================================================
function fillTaperedLimbSegment(c, p0, p1, r0, r1, fill, capEnd = true) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const d = hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(p0[0] + nx * r0, p0[1] + ny * r0);
  c.lineTo(p1[0] + nx * r1, p1[1] + ny * r1);
  c.lineTo(p1[0] - nx * r1, p1[1] - ny * r1);
  c.lineTo(p0[0] - nx * r0, p0[1] - ny * r0);
  c.closePath();
  c.fill();
  c.beginPath(); c.arc(p0[0], p0[1], r0, 0, PI * 2); c.fill();
  if (capEnd) {
    c.beginPath(); c.arc(p1[0], p1[1], r1, 0, PI * 2); c.fill();
  }
}

// Build ONE mathematically unbroken, clockwise-wound union path for the ENTIRE columnar elephant leg
// (hip/shoulder -> thigh/upper-arm -> knee/elbow -> continuous shin -> ankle -> flat cushioned sole)!
// Guarantees ZERO ankle V-notch, ZERO flat step, ZERO knee tear, and ZERO sole bulge at ANY angle!
function buildColumnarLegPath(c, leg, rTop, rMid, rAnk, rFoot, isKicked) {
  const p0 = leg.root, p1 = leg.joint, p2 = leg.ankle, sole = leg.sole;
  const fx = sole[0], fy = sole[1];

  // Upper segment p0 -> p1 (clockwise quad + solid hip/shoulder & knee/elbow circles!)
  const dx0 = p1[0] - p0[0], dy0 = p1[1] - p0[1];
  const d0 = hypot(dx0, dy0) || 1;
  const nx0 = -dy0 / d0, ny0 = dx0 / d0;

  c.beginPath();
  // Clockwise hip/shoulder & knee/elbow caps
  c.moveTo(p0[0] + rTop, p0[1]);
  c.arc(p0[0], p0[1], rTop, 0, PI * 2, false);
  c.moveTo(p1[0] + rMid, p1[1]);
  c.arc(p1[0], p1[1], rMid, 0, PI * 2, false);

  // Clockwise upper thigh/arm quad
  c.moveTo(p0[0] - nx0 * rTop, p0[1] - ny0 * rTop);
  c.lineTo(p1[0] - nx0 * rMid, p1[1] - ny0 * rMid);
  c.lineTo(p1[0] + nx0 * rMid, p1[1] + ny0 * rMid);
  c.lineTo(p0[0] + nx0 * rTop, p0[1] + ny0 * rTop);
  c.closePath();

  // Continuous single-contour lower shin -> ankle -> cushioned flat footpad (ZERO ankle seam!)
  const shinDx = p2[0] - p1[0], shinDy = p2[1] - p1[1];
  if (isKicked) {
    const sAng = atan2(shinDy, shinDx);
    const ux = cos(sAng), uy = sin(sAng);
    const nx = -uy, ny = ux;
    const kL = [p1[0] + nx * rMid, p1[1] + ny * rMid];
    const kR = [p1[0] - nx * rMid, p1[1] - ny * rMid];
    const aL = [p2[0] + nx * rAnk, p2[1] + ny * rAnk];
    const aR = [p2[0] - nx * rAnk, p2[1] - ny * rAnk];
    const footDist = 8.5;
    const fL = [p2[0] + ux * footDist + nx * rFoot, p2[1] + uy * footDist + ny * rFoot];
    const fR = [p2[0] + ux * footDist - nx * rFoot, p2[1] + uy * footDist - ny * rFoot];
    c.moveTo(kR[0], kR[1]);
    c.quadraticCurveTo(aR[0], aR[1], fR[0], fR[1]);
    c.lineTo(fL[0], fL[1]);
    c.quadraticCurveTo(aL[0], aL[1], kL[0], kL[1]);
    c.closePath();
    return;
  }

  // Grounded / striding / rearing / collapsing columnar leg:
  // Single smooth continuous contour from knee (kR/kL) directly through ankle (aR/aL) to flat sole (footR/footL)!
  const effDy = max(6.0, shinDy);
  const effD = hypot(shinDx, effDy);
  const nx = -effDy / effD; // strictly <= 0 (LEFT)
  const ny =  shinDx / effD;
  const kL = [p1[0] + nx * rMid, min(fy - 2.0, p1[1] + ny * rMid)];
  const kR = [p1[0] - nx * rMid, min(fy - 2.0, p1[1] - ny * rMid)];
  const footR = [fx + rFoot + 0.8, fy];
  const footL = [fx - rFoot + 0.8, fy];

  // Smooth ankle transition control points: monotonically flares from tapered shin into broad cushioned footpad!
  const aRx = mix(p2[0] + rAnk, footR[0], 0.28);
  const aLx = mix(p2[0] - rAnk, footL[0], 0.28);
  const aRy = clamp(p2[1] - ny * (rAnk * 0.28), min(kR[1] + 2.0, fy - 4.5), fy - 2.2);
  const aLy = clamp(p2[1] + ny * (rAnk * 0.28), min(kL[1] + 2.0, fy - 4.5), fy - 2.2);

  c.moveTo(kR[0], kR[1]);
  c.quadraticCurveTo(aRx, aRy, footR[0], footR[1]);
  c.lineTo(footL[0], footL[1]);
  c.quadraticCurveTo(aLx, aLy, kL[0], kL[1]);
  c.closePath();
}

function traceColumnarLegPath(c, leg) {
  const rTop  = leg.hind ? 25.3 : 23.7;
  const rMid  = leg.hind ? 17.4 : 16.5;
  const rAnk  = leg.hind ? 14.3 : 14.1;
  const rFoot = leg.hind ? 16.3 : 16.7;
  const shinDy = leg.ankle[1] - leg.joint[1];
  const isKicked = leg.hind && (shinDy < 14 || abs(leg.toePitch || 0) > 0.30);
  c.save();
  if (!isKicked) {
    c.beginPath();
    c.rect(-20, -20, LOGICAL_W + 40, leg.sole[1] + 20);
    c.clip();
  }
  buildColumnarLegPath(c, leg, rTop, rMid, rAnk, rFoot, isKicked);
  c.fill('nonzero');
  c.restore();
}

// Render ONE complete columnar elephant leg with weathered leather wrinkles, savanna ochre dusting & pale rounded toenails!
function drawColumnarLeg(c, leg, rig, far, featherTop = false) {
  const p0 = leg.root, p1 = leg.joint, p2 = leg.ankle, sole = leg.sole;
  const hi   = far ? PAL.farHi   : PAL.skinLit;
  const mid  = far ? PAL.farMid  : PAL.skinMid;
  const dark = far ? PAL.farDark : PAL.skinShd;
  const deep = far ? '#28272a'   : PAL.skinDeep;
  const rTop  = leg.hind ? 25.1 : 23.3;
  const rMid  = leg.hind ? 17.2 : 16.3;
  const rAnk  = leg.hind ? 13.9 : 13.6;
  const rFoot = leg.hind ? 16.3 : 16.7;
  const shinDx = p2[0] - p1[0], shinDy = p2[1] - p1[1];
  const isKicked = leg.hind && (shinDy < 14 || abs(leg.toePitch || 0) > 0.30);

  // 1) Solid opaque base pillar + clip ALL interior shading strictly inside the unbroken continuous leg path!
  c.save();
  if (!isKicked) {
    c.beginPath();
    c.rect(-20, -20, LOGICAL_W + 40, sole[1] + 20);
    c.clip();
  }
  buildColumnarLegPath(c, leg, rTop, rMid, rAnk, rFoot, isKicked);
  c.fillStyle = mid;
  c.fill('nonzero');
  c.clip('nonzero');

  // 2) Directional cylindrical volume shading: sunlit front-top rim & shadowed back-inner curve (clipped 100% inside leg!)
  const dx1 = p1[0] - p0[0], dy1 = p1[1] - p0[1];
  const d1 = hypot(dx1, dy1) || 1;
  const frontX1 = dy1 / d1, frontY1 = -dx1 / d1;
  const sSign = frontX1 >= 0 ? 1 : -1;

  // Front sunlit bevel along upper pillar & continuous lower shin to foot
  fillTaperedLimbSegment(c,
    [p0[0] + frontX1 * sSign * (rTop * 0.28), p0[1] + frontY1 * sSign * (rTop * 0.28)],
    [p1[0] + frontX1 * sSign * (rMid * 0.28), p1[1] + frontY1 * sSign * (rMid * 0.28)],
    rTop * 0.54, rMid * 0.54, hi, true);
  fillTaperedLimbSegment(c,
    [p1[0] + 4.0, p1[1]],
    [isKicked ? p2[0] + 3.5 : sole[0] + 5.0, isKicked ? p2[1] : sole[1]],
    rMid * 0.56, rFoot * 0.56, hi, true);

  // Back sculptural shadow side (starts cleanly below hip/shoulder socket on near legs -> ZERO dark circle seam!)
  const shdStart = far ? p0 : mixPt(p0, p1, 0.34);
  const shdR0 = far ? (rTop * 0.56) : (rTop * 0.44);
  fillTaperedLimbSegment(c,
    [shdStart[0] - 5.3, shdStart[1] + 2],
    [p1[0] - 5.0, p1[1]],
    shdR0, rMid * 0.50, dark, true);
  fillTaperedLimbSegment(c,
    [p1[0] - 5.0, p1[1]],
    [isKicked ? p2[0] - 4.5 : sole[0] - 5.5, isKicked ? p2[1] : sole[1]],
    rMid * 0.54, rFoot * 0.54, dark, true);

  // Authentic warm Savanna red-ochre earth dusting along lower shin & foot
  if (!far) {
    const ochreG = c.createLinearGradient(0, min(p1[1], p2[1]) - 4, 0, max(sole[1], p2[1] + 8));
    ochreG.addColorStop(0.0, 'rgba(134, 116, 96, 0.0)');
    ochreG.addColorStop(0.5, 'rgba(134, 116, 96, 0.34)');
    ochreG.addColorStop(1.0, 'rgba(148, 122, 92, 0.52)');
    c.fillStyle = ochreG;
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  // Soft seamless shoulder/hip melt into barrel torso on near legs!
  if (!far && featherTop) {
    const meltG = c.createRadialGradient(p0[0], p0[1] - 3, 2, p0[0], p0[1] - 2, rTop * 1.15);
    meltG.addColorStop(0.0, PAL.skinMid);
    meltG.addColorStop(0.6, 'rgba(118, 117, 113, 0.65)');
    meltG.addColorStop(1.0, 'rgba(118, 117, 113, 0)');
    c.fillStyle = meltG;
    c.beginPath(); c.arc(p0[0], p0[1] - 2, rTop * 1.15, 0, PI * 2); c.fill();
  }

  // Cracked leather texture overlay
  if (!hidePattern) hidePattern = c.createPattern(hideTileCanvas, 'repeat');
  if (hidePattern && !far) {
    c.save();
    c.globalAlpha = 0.65;
    c.fillStyle = hidePattern;
    traceColumnarLegPath(c, leg);
    c.restore();
  }

  // 3) Authentic horizontal elephant knee/elbow/ankle skin fold creases (crisp 16-bit dark+lit double arcs!)
  const drawJointCreases = (pt, rad, count) => {
    c.lineCap = 'round';
    for (let k = 0; k < count; k++) {
      const oy = (k - (count - 1) * 0.5) * 4.2;
      const w = rad * (0.72 - abs(k - 1) * 0.12);
      c.strokeStyle = deep;
      c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(pt[0] - w * 0.68, pt[1] + oy);
      c.quadraticCurveTo(pt[0] + 1, pt[1] + oy + 2.0, pt[0] + w * 0.72, pt[1] + oy - 0.4);
      c.stroke();
      c.strokeStyle = far ? 'rgba(120,118,114,0.24)' : 'rgba(176,172,162,0.40)';
      c.lineWidth = 0.80;
      c.beginPath();
      c.moveTo(pt[0] - w * 0.62, pt[1] + oy - 1.1);
      c.quadraticCurveTo(pt[0] + 1, pt[1] + oy + 0.9, pt[0] + w * 0.66, pt[1] + oy - 1.5);
      c.stroke();
    }
  };
  drawJointCreases(p1, rMid, 3);
  if (!isKicked) {
    drawJointCreases(mixPt(p1, p2, 0.58), rAnk * 1.02, 2);
    drawJointCreases(p2, rAnk, 2);
  }

  // 4) Broad cushioned elephant foot base & authentic pale rounded ivory toenails (4 front / 3 hind, true 2.5D 0° -> 90° -> 180°!)
  const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
  const footDir = hasYaw ? cos(rig.yaw) : 1;
  const nailBase = leg.hind ? [-7.4, 0.0, 7.2] : [-9.4, -3.0, 3.4, 9.1];
  const nailShift = (leg.hind ? 3.0 : 3.4) * footDir;
  const nailOffsets = nailBase.map((v) => v + nailShift);
  if (isKicked) {
    const sAng = atan2(shinDy, shinDx);
    c.save();
    c.translate(p2[0], p2[1]);
    c.rotate(sAng - PI * 0.5);
    c.fillStyle = 'rgba(38, 36, 40, 0.54)';
    c.fillRect(-14, 6.5, 29, 2.0);
    for (let n = 0; n < nailOffsets.length; n++) {
      const nx = nailOffsets[n] * 0.85, ny = 6.0;
      const isOuter = footDir >= 0 ? (n === nailOffsets.length - 1) : (n === 0);
      const nw = isOuter ? 2.4 : 2.9;
      c.fillStyle = PAL.ink;
      c.beginPath(); c.ellipse(nx, ny, nw + 0.7, 2.3, 0, 0, PI * 2); c.fill();
      c.fillStyle = far ? PAL.nailDark : PAL.nailMid;
      c.beginPath(); c.ellipse(nx, ny, nw, 1.8, 0, 0, PI * 2); c.fill();
      if (!far) {
        c.fillStyle = PAL.nailHi;
        c.beginPath(); c.ellipse(nx + 0.2 * footDir, ny - 0.4, nw * 0.58, 0.9, 0, 0, PI * 2); c.fill();
      }
    }
    c.restore();
  } else {
    const fx = sole[0], fy = sole[1];
    c.fillStyle = 'rgba(38, 36, 40, 0.52)';
    c.fillRect(round(fx - 14.2), round(fy - 1.8), 29.4, 1.8);
    for (let n = 0; n < nailOffsets.length; n++) {
      const nx = fx + nailOffsets[n];
      const ny = fy - 2.6;
      const isOuter = footDir >= 0 ? (n === nailOffsets.length - 1) : (n === 0);
      const nw = isOuter ? 2.6 : 3.2;
      c.fillStyle = PAL.ink;
      c.beginPath(); c.ellipse(nx, ny, nw + 0.7, 2.5, 0, 0, PI * 2); c.fill();
      c.fillStyle = far ? PAL.nailDark : PAL.nailMid;
      c.beginPath(); c.ellipse(nx, ny, nw, 1.9, 0, 0, PI * 2); c.fill();
      if (!far) {
        c.fillStyle = PAL.nailHi;
        c.beginPath(); c.ellipse(nx + 0.3 * footDir, ny - 0.5, nw * 0.62, 1.0, 0, 0, PI * 2); c.fill();
      }
    }
  }

  // 5) Soft curved lower-shin shadow edge ONLY below knee/elbow (ZERO sharp wireframe V-line across bent elbows!)
  if (featherTop && !far && !isKicked && shinDy > 18) {
    const shMid = mixPt(p1, p2, 0.5);
    c.strokeStyle = 'rgba(36, 34, 38, 0.32)';
    c.lineWidth = 1.0;
    c.beginPath();
    c.moveTo(p1[0] - rMid * 0.92, p1[1] + 4);
    c.quadraticCurveTo(shMid[0] - rMid * 0.90, shMid[1], p2[0] - rAnk * 0.92, p2[1] - 2);
    c.stroke();
  }

  // Per-zone YouTube-safe leg battle scars!
  if (rig) drawElephantLegWounds(c, leg, rig, far);
  c.restore();
}

// =========================================================================
// DYNAMIC 6-SEGMENT SEAMLESS 16-BIT MUSCULAR TRUNK WITH 2-FINGER AFRICAN TIP!
// =========================================================================
function drawMuscularTrunk(c, rig, isFrontal = false) {
  const pts = rig.trunkPts;
  if (!pts || pts.length < 7) return;
  // Base radius matches intact skull nasal bridge 1:1 with generous rounded root dome (ZERO notch on ANY angle!)
  const radii = isFrontal
    ? [11.6, 10.2, 8.8, 7.4, 6.2, 5.2, 4.4]
    : [13.4, 11.2, 9.3, 7.7, 6.4, 5.3, 4.4];
  const dmg = normalizeDamage(rig.damage);

  const leftPts = [], rightPts = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[max(0, i - 1)];
    const next = pts[min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const d = hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    const r = radii[i];
    leftPts.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    rightPts.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }

  // Root entry tangent & smooth full rounded hemispherical root cap buried organically inside the skull nasal bridge!
  const r0dx = pts[1][0] - pts[0][0], r0dy = pts[1][1] - pts[0][1];
  const r0d = hypot(r0dx, r0dy) || 1;
  const r0tx = r0dx / r0d, r0ty = r0dy / r0d;
  const rootCapL = [leftPts[0][0] - r0tx * (radii[0] * 0.65), leftPts[0][1] - r0ty * (radii[0] * 0.65)];
  const rootCapR = [rightPts[0][0] - r0tx * (radii[0] * 0.65), rightPts[0][1] - r0ty * (radii[0] * 0.65)];
  const rootBack = [pts[0][0] - r0tx * (radii[0] * 0.95), pts[0][1] - r0ty * (radii[0] * 0.95)];

  c.save();
  // 1) Base solid continuous tapered muscular trunk silhouette with smooth rounded nasal-bridge root dome!
  c.beginPath();
  c.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) c.lineTo(leftPts[i][0], leftPts[i][1]);
  const tip = pts[pts.length - 1];
  const prevTip = pts[pts.length - 2];
  const tAng = atan2(tip[1] - prevTip[1], tip[0] - prevTip[0]);
  const tipR = radii[6];
  const tx = cos(tAng), ty = sin(tAng);
  const tnx = -ty, tny = tx;
  c.lineTo(tip[0] + tx * 3.8 + tnx * (tipR * 0.72), tip[1] + ty * 3.8 + tny * (tipR * 0.72)); // Upper finger tip
  c.quadraticCurveTo(tip[0] + tx * 0.5, tip[1] + ty * 0.5, tip[0] + tx * 2.8 - tnx * (tipR * 0.65), tip[1] + ty * 2.8 - tny * (tipR * 0.65)); // Lower finger
  for (let i = rightPts.length - 1; i >= 0; i--) c.lineTo(rightPts[i][0], rightPts[i][1]);
  // Full rounded dome hugging back inside the intact skull bridge so high/mid/low angles NEVER expose a notch!
  c.quadraticCurveTo(rootCapR[0], rootCapR[1], rootBack[0], rootBack[1]);
  c.quadraticCurveTo(rootCapL[0], rootCapL[1], leftPts[0][0], leftPts[0][1]);
  c.closePath();

  // Base exact skull-sampled cool-slate leather fill (matches elephant-heads.png nasal bridge 1:1!)
  c.fillStyle = PAL.trunkMid;
  c.fill();

  // Clip all interior 16-bit shading, dither grain, creases & wounds cleanly inside the trunk!
  c.clip();

  // Sunlit dorsal/front highlight ribbon along upper-outer curve of trunk
  c.strokeStyle = PAL.trunkLit;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    c.lineWidth = radii[i] * 0.96;
    c.beginPath();
    c.moveTo(mixPt(pts[i], leftPts[i], 0.30)[0], mixPt(pts[i], leftPts[i], 0.30)[1]);
    c.lineTo(mixPt(pts[i+1], leftPts[i+1], 0.30)[0], mixPt(pts[i+1], leftPts[i+1], 0.30)[1]);
    c.stroke();
  }
  // Bright sunlit top edge highlight
  c.strokeStyle = PAL.trunkHi;
  for (let i = 0; i < pts.length - 1; i++) {
    c.lineWidth = radii[i] * 0.32;
    c.beginPath();
    c.moveTo(mixPt(pts[i], leftPts[i], 0.56)[0], mixPt(pts[i], leftPts[i], 0.56)[1]);
    c.lineTo(mixPt(pts[i+1], leftPts[i+1], 0.56)[0], mixPt(pts[i+1], leftPts[i+1], 0.56)[1]);
    c.stroke();
  }
  // Underside sculptural shadow ribbon along inner curve
  c.strokeStyle = PAL.trunkShd;
  for (let i = 0; i < pts.length - 1; i++) {
    c.lineWidth = radii[i] * 0.88;
    c.beginPath();
    c.moveTo(mixPt(pts[i], rightPts[i], 0.52)[0], mixPt(pts[i], rightPts[i], 0.52)[1]);
    c.lineTo(mixPt(pts[i+1], rightPts[i+1], 0.52)[0], mixPt(pts[i+1], rightPts[i+1], 0.52)[1]);
    c.stroke();
  }

  // 16-Bit Cracked Elephant Hide Texture Parity (matches skull & body grain 1:1!)
  if (!hidePattern) hidePattern = c.createPattern(hideTileCanvas, 'repeat');
  if (hidePattern) {
    c.save();
    c.globalAlpha = 0.72;
    c.fillStyle = hidePattern;
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    c.restore();
  }

  // Refined organic 16-bit transverse trunk creases matching skull bridge pixel spacing & contrast!
  for (let i = 0; i < pts.length - 1; i++) {
    const subs = 3;
    for (let s = 0; s < subs; s++) {
      const u = (s + 0.38) / subs;
      const globalU = (i + u) / (pts.length - 1);
      // Since feathered 16-bit skull sits ON TOP of root, keep crisp matching creases right underneath so blend is 100% seamless!
      const rootFade = clamp(0.48 + globalU * 3.5, 0.48, 1.0);
      const pL = mixPt(leftPts[i], leftPts[i + 1], u);
      const pR = mixPt(rightPts[i], rightPts[i + 1], u);
      const pC = mixPt(pts[i], pts[i + 1], u);
      const segDx = pts[i+1][0] - pts[i][0], segDy = pts[i+1][1] - pts[i][1];
      const segD = hypot(segDx, segDy) || 1;
      const fx = segDx / segD, fy = segDy / segD;

      c.strokeStyle = `rgba(68, 70, 75, ${(0.58 * rootFade).toFixed(3)})`;
      c.lineWidth = 0.90;
      c.beginPath();
      c.moveTo(mixPt(pL, pC, 0.08)[0], mixPt(pL, pC, 0.08)[1]);
      c.quadraticCurveTo(pC[0] + fx * 1.4, pC[1] + fy * 1.4, mixPt(pR, pC, 0.08)[0], mixPt(pR, pC, 0.08)[1]);
      c.stroke();

      c.strokeStyle = `rgba(158, 160, 156, ${(0.36 * rootFade).toFixed(3)})`;
      c.lineWidth = 0.70;
      c.beginPath();
      c.moveTo(mixPt(pL, pC, 0.14)[0] - fx * 1.0, mixPt(pL, pC, 0.14)[1] - fy * 1.0);
      c.quadraticCurveTo(pC[0] + fx * 0.3, pC[1] + fy * 0.3, mixPt(pR, pC, 0.14)[0] - fx * 1.0, mixPt(pR, pC, 0.14)[1] - fy * 1.0);
      c.stroke();
    }
  }

  // Subtle dark recessed inner nostril shadow at trunk tip between the two fingers
  c.fillStyle = '#241e20';
  c.beginPath();
  c.ellipse(tip[0] + tx * 0.8, tip[1] + ty * 0.8, 2.2, 1.5, tAng, 0, PI * 2);
  c.fill();

  // Head/trunk battle scratches
  drawElephantTrunkWounds(c, pts, dmg.head, dmg.seed);
  c.restore();

  // Subtle dark rim ONLY past nasal bridge (starting smoothly at i=1, NEVER creating a cut line across root!)
  c.save();
  c.strokeStyle = 'rgba(27, 28, 32, 0.86)';
  c.lineWidth = 1.0;
  c.beginPath();
  c.moveTo(leftPts[1][0], leftPts[1][1]);
  for (let i = 2; i < leftPts.length; i++) c.lineTo(leftPts[i][0], leftPts[i][1]);
  c.stroke();
  c.beginPath();
  c.moveTo(rightPts[1][0], rightPts[1][1]);
  for (let i = 2; i < rightPts.length; i++) c.lineTo(rightPts[i][0], rightPts[i][1]);
  c.stroke();
  c.restore();
}

// =========================================================================
// GLEAMING 2.2M CURVED IVORY BULL TUSKS (2D & 3D PROJECTED!)
// =========================================================================
function drawIvoryTuskCurve(c, basePt, midPt, tipPt, baseR, far = false, headDmg = 0) {
  const dx0 = midPt[0] - basePt[0], dy0 = midPt[1] - basePt[1];
  const d0 = hypot(dx0, dy0) || 1;
  const n0x = -dy0 / d0, n0y = dx0 / d0;

  const dx1 = tipPt[0] - midPt[0], dy1 = tipPt[1] - midPt[1];
  const d1 = hypot(dx1, dy1) || 1;
  const n1x = -dy1 / d1, n1y = dx1 / d1;

  c.save();
  c.beginPath();
  c.moveTo(basePt[0] + n0x * baseR, basePt[1] + n0y * baseR);
  c.quadraticCurveTo(midPt[0] + n1x * (baseR * 0.62), midPt[1] + n1y * (baseR * 0.62), tipPt[0], tipPt[1]);
  c.quadraticCurveTo(midPt[0] - n1x * (baseR * 0.56), midPt[1] - n1y * (baseR * 0.56), basePt[0] - n0x * baseR, basePt[1] - n0y * baseR);
  c.closePath();

  // Warm sunlit ivory gradient (slightly darker recessed tone for far tusk!)
  const g = c.createLinearGradient(basePt[0], basePt[1] - baseR, tipPt[0], tipPt[1] + baseR);
  if (far) {
    g.addColorStop(0.0, '#786a55');
    g.addColorStop(0.35, '#baa78a');
    g.addColorStop(0.75, '#d8c8a9');
    g.addColorStop(1.0, '#e8dcc0');
  } else {
    g.addColorStop(0.0, PAL.ivoryRoot);
    g.addColorStop(0.28, PAL.ivoryShd);
    g.addColorStop(0.62, PAL.ivoryMid);
    g.addColorStop(1.0, PAL.ivoryHi);
  }
  c.fillStyle = g;
  c.fill();

  // Clip inner sunlit rim & battle wear nicks
  c.save();
  c.clip();
  // Crisp sunlit cream-white specular ridge along upper ivory curve!
  c.strokeStyle = far ? 'rgba(248, 240, 222, 0.45)' : 'rgba(255, 253, 244, 0.88)';
  c.lineWidth = far ? 1.4 : 2.1;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(basePt[0] - n0x * (baseR * 0.48), basePt[1] - n0y * (baseR * 0.48));
  c.quadraticCurveTo(midPt[0] - n1x * (baseR * 0.30), midPt[1] - n1y * (baseR * 0.30), tipPt[0], tipPt[1]);
  c.stroke();

  // Darker grounded shadow curve along underside of ivory tusk
  c.strokeStyle = far ? 'rgba(72, 60, 48, 0.55)' : 'rgba(132, 114, 88, 0.56)';
  c.lineWidth = 2.0;
  c.beginPath();
  c.moveTo(basePt[0] + n0x * (baseR * 0.55), basePt[1] + n0y * (baseR * 0.55));
  c.quadraticCurveTo(midPt[0] + n1x * (baseR * 0.35), midPt[1] + n1y * (baseR * 0.35), tipPt[0], tipPt[1]);
  c.stroke();

  // Battle scuff rings near tusk root when heavily damaged!
  if (!far && headDmg > 0.30) {
    c.strokeStyle = `rgba(92, 68, 52, ${(headDmg * 0.65).toFixed(3)})`;
    c.lineWidth = 1.0;
    const pA = mixPt(basePt, midPt, 0.55);
    const pB = mixPt(midPt, tipPt, 0.35);
    c.beginPath();
    c.moveTo(pA[0] - 2, pA[1] - 3); c.lineTo(pA[0] + 3, pA[1] + 2);
    c.moveTo(pB[0] - 2, pB[1] - 2); c.lineTo(pB[0] + 2, pB[1] + 3);
    c.stroke();
  }
  c.restore();

  // Crisp 1px charcoal outline around gleaming tusk so it pops over trunk & background!
  c.strokeStyle = PAL.ink;
  c.lineWidth = 1.15;
  c.stroke();
  c.restore();
}

function getTusk2DPoints(rig, far = false) {
  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * meta.scaleMul;
  const ang = rig.headPitch;
  const ca = cos(ang), sa = sin(ang);
  const toW = (cx, cy) => {
    const lx = (cx - meta.anchorX) * sc;
    const ly = (cy - meta.anchorY) * sc;
    return [rig.headSocket[0] + lx * ca - ly * sa, rig.headSocket[1] + lx * sa + ly * ca];
  };
  const sock = far ? meta.tuskFar : meta.tuskNear;
  const basePt = toW(sock[0], sock[1]);
  const len = (far ? 43 : 49) * (rig.tuskLen || 1.0);
  // Iconic sweeping upward bull tusk curve!
  const midOffX = len * 0.52, midOffY = far ? 12.5 : 15.0;
  const tipOffX = len,        tipOffY = far ? -5.0 : -3.5;
  const midPt = [basePt[0] + midOffX * ca - midOffY * sa, basePt[1] + midOffX * sa + midOffY * ca];
  const tipPt = [basePt[0] + tipOffX * ca - tipOffY * sa, basePt[1] + tipOffX * sa + tipOffY * ca];
  return { basePt, midPt, tipPt, baseR: far ? 4.4 : 5.6 };
}

// Razor-crisp 16-bit upper-lip tusk socket crease (ZERO blurry radial-gradient sticker circle on face!)
function drawTuskSocketFold(c, basePt, headPitch, r) {
  c.save();
  c.translate(basePt[0], basePt[1]);
  c.rotate(headPitch + 0.18);
  // Crisp narrow crescent lip pocket using exact skull cool-slate tones + dithered edge (NEVER blurs over cheek!)
  c.fillStyle = PAL.trunkShd;
  c.beginPath();
  c.moveTo(-r * 0.42, -r * 0.94);
  c.quadraticCurveTo(r * 0.36, -r * 0.48, r * 0.30, 0);
  c.quadraticCurveTo(r * 0.34, r * 0.56, -r * 0.42, r * 0.94);
  c.quadraticCurveTo(-r * 0.06, 0, -r * 0.42, -r * 0.94);
  c.closePath();
  c.fill();
  // Crisp 1px charcoal emergence crease right where ivory leaves the upper lip!
  c.strokeStyle = 'rgba(27, 28, 32, 0.88)';
  c.lineWidth = 1.0;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-r * 0.20, -r * 0.92);
  c.quadraticCurveTo(r * 0.40, 0, -r * 0.20, r * 0.92);
  c.stroke();
  c.restore();
}

// =========================================================================
// AUTHENTIC 16-BIT ARTICULATED GIANT AFRICAN EAR (`elephant-ear.png`!)
// =========================================================================
function drawGiantAfricanEar(c, hingePt, headPitch, rig, side = 'near', widthScale = 1.0, flipX = false, mode = 'side') {
  if (!earSpriteReady || !cleanEarCanvas || widthScale < 0.06) return;
  const dmg = normalizeDamage(rig.damage);
  const earDmg = Math.max(dmg.head * 0.65, dmg.neck * 0.85);
  const flare = clamp(rig.earFlare ?? 0.2, 0, 1.3);
  const pin   = clamp(rig.earPin ?? 0, 0, 1);
  const flap  = rig.earFlap || 0;

  // Render color-harmonized, seamless-root ear sprite into scratch buffer (with damage & far-depth shading)
  ectx.setTransform(1, 0, 0, 1, 0, 0);
  ectx.clearRect(0, 0, 144, 168);
  ectx.drawImage(cleanEarCanvas, 0, 0);
  if (earDmg > 0.05) {
    ectx.save();
    ectx.globalCompositeOperation = 'source-atop';
    drawElephantEarWounds(ectx, 144, 168, earDmg, dmg.seed + (side === 'far' ? 19 : 0));
    ectx.restore();
  }
  if (side === 'far') {
    ectx.save();
    ectx.globalCompositeOperation = 'source-atop';
    ectx.fillStyle = 'rgba(22, 24, 30, 0.34)';
    ectx.fillRect(0, 0, 144, 168);
    ectx.restore();
  }

  // Exact scale matching full-body reference giant African ear (~62px tall!)
  const isFront = mode === 'front';
  const baseSc = side === 'far' && !isFront ? 0.405 : 0.445;

  // Real African Elephant Ear Biomechanics:
  //   1) Base rotation is LOCKED 1:1 to `headPitch` (ZERO detachment at extreme ±35°..+45° head pitch!).
  //   2) Flare / Flap / Pin act primarily through horizontal perspective fanning (`sx`) + capped organic swing:
  //      - side-profile: ±0.048 rad (±2.7°) subtle cartilage flex so top edge stays anchored to skull crown!
  //      - frontal/3D: symmetrical outward fan + upward wing lift on flare, tucked back on pin!
  const sxFactor = isFront
    ? (1.0 + flare * 0.24 - pin * 0.26 + flap * 0.12)
    : (1.0 + flare * 0.22 - pin * 0.24 + flap * 0.11);
  const syFactor = 1.0 + flare * 0.06 - pin * 0.05;
  const sx = (flipX ? -1 : 1) * baseSc * widthScale * sxFactor;
  const sy = baseSc * syFactor;

  const bioSwing = isFront
    ? (flipX ? -1 : 1) * clamp(flare * 0.08 + flap * 0.05 - pin * 0.09, -0.10, 0.11)
    : (flipX ? -1 : 1) * clamp(flare * 0.042 + flap * 0.032 - pin * 0.045, -0.048, 0.048);
  const earRot = headPitch + bioSwing;

  // Soft cast shadow of giant ear ONLY onto side-profile neck/shoulder behind it (NEVER in open sky at 90° front!)
  if (side === 'near' && !isFront && widthScale > 0.45 && rig.expression !== 'front' && abs(sin(rig.yaw || 0)) < 0.55) {
    c.save();
    c.translate(hingePt[0] - (flipX ? -3 : 3), hingePt[1] + 5);
    c.rotate(earRot);
    c.scale(sx, sy);
    c.fillStyle = 'rgba(22, 22, 26, 0.28)';
    c.beginPath();
    c.ellipse(-52, 42, 48, 56, -0.16, 0, PI * 2);
    c.fill();
    c.restore();
  }

  // Crisp 16-bit skull-locked temple cartilage bridge under side-profile near ear root (1.0x headPitch, cool-slate matched!)
  if (side === 'near' && !isFront && widthScale > 0.45 && rig.expression !== 'front' && abs(sin(rig.yaw || 0)) < 0.55) {
    c.save();
    c.translate(hingePt[0], hingePt[1]);
    c.rotate(headPitch);
    const dirSign = flipX ? -1 : 1;
    c.fillStyle = PAL.trunkMid;
    c.beginPath();
    c.ellipse(-3.5 * dirSign, 2.0, 6.2, 13.5, 0.08 * dirSign, 0, PI * 2);
    c.fill();
    if (hidePattern) {
      c.save();
      c.clip();
      c.globalAlpha = 0.45;
      c.fillStyle = hidePattern;
      c.fillRect(-14, -16, 28, 34);
      c.restore();
    }
    c.restore();
  }

  c.save();
  c.translate(hingePt[0], hingePt[1]);
  c.rotate(earRot);
  c.scale(sx, sy);
  c.imageSmoothingEnabled = false;
  // Solid temple cartilage pivot pinned inside cleanEarCanvas at (118, 44) -> stays locked onto skull at ALL pitches/flares/pins!
  c.drawImage(earScratch, -118, -44);
  c.restore();
}

// =========================================================================
// MASSIVE 6,000KG UNIFIED NEAR TORSO + SHOULDER PEAK + SADDLE BACK + NEAR LEGS!
// =========================================================================
function buildElephantTorsoPoints(rig) {
  const { pelvis, lumbar, midSpine, shoulder, neckMid, headSocket, breath, bellyLag, rear, crouch, prone } = rig;
  const r = rear || 0;
  const pr = prone || 0;
  const sAng = rig.spineAng;
  const cS = cos(sAng), sS = sin(sAng);
  const nX = sS, nY = -cS; // dorsal up-normal

  const P = (u, v) => {
    let bx, by;
    if (u <= 0.36) {
      const t = u / 0.36;
      bx = mix(pelvis[0], lumbar[0], t);
      by = mix(pelvis[1], lumbar[1], t);
    } else if (u <= 0.64) {
      const t = (u - 0.36) / 0.28;
      bx = mix(lumbar[0], midSpine[0], t);
      by = mix(lumbar[1], midSpine[1], t);
    } else if (u <= 1.0) {
      const t = (u - 0.64) / 0.36;
      bx = mix(midSpine[0], shoulder[0], t);
      by = mix(midSpine[1], shoulder[1], t);
    } else {
      const t = clamp((u - 1.0) / 0.25, 0, 1.3);
      bx = mix(shoulder[0], headSocket[0], t * 0.78);
      by = mix(shoulder[1], headSocket[1], t * 0.78);
    }
    return [bx + nX * v, by + nY * v];
  };

  // Exact ref-calibrated dorsal silhouette (african_bull_elephant_16bit_v2):
  //   Shoulder peak HIGHEST (+38.5) -> concave saddle dip (+29.5) -> rounded hindquarters (+35.5) -> smooth rump slope!
  //   Deep 6-ton barrel chest & belly (-47.5 at mid-belly -> midTorso ~ 82px = 58% of H, bellyClear ~ 34% of H!)
  const bExp = breath * 2.2;
  const bellyDrop = bellyLag * 2.4 + bExp * 0.7;

  const topPts = [
    P(-0.31,   6.0),                        // full rounded rear buttock cleanly enclosing upper hind thigh (ZERO step!)
    P(-0.22,  25.5),                        // upper curved buttock -> true anatomical tailhead!
    P( 0.02,  36.0),                        // pelvis / rump crest
    P( 0.22,  34.5),                        // descending into African saddle dip
    P( 0.44,  30.0 + bExp * 0.3),           // iconic African concave saddle back!
    P( 0.68,  34.5 + bExp * 0.4),           // rising powerfully toward withers
    P( 0.88,  39.5 + r * 3.0),              // HIGHEST POINT: massive muscular shoulder peak!
    P( 1.04,  35.0),                        // thick bull neck crest merging seamlessly into skull crown!
  ];
  const botPts = [
    P( 1.04, -33.0),                        // thick lower throat/brisket melting into lower jaw!
    P( 0.86, -50.5 - bellyDrop * 0.4),      // massive deep brisket / chest (matches Ref midTorso=0.596!)
    P( 0.60, -56.5 - bellyDrop),            // deep 6-ton barrel ribcage & heavy belly!
    P( 0.32, -54.0 - bellyDrop * 0.9),      // heavy savanna bull belly flank (matches Ref bellyClear=0.340!)
    P( 0.08, -43.0 - pr * 4.0),             // massive deep hind thigh tuck!
    P(-0.24, -22.0),                        // rear ham / inner thigh cleanly supporting upper buttock!
    P(-0.26,  -5.0),                        // lower buttock curve
  ];

  // Seamless neck bridge directly into exact head cell nape & throat (ZERO neck detach even on extreme upward gore!)
  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * meta.scaleMul;
  const ch = cos(rig.headPitch), sh = sin(rig.headPitch);
  const toH = (pt) => {
    const lx = (pt[0] - meta.anchorX) * sc;
    const ly = (pt[1] - meta.anchorY) * sc;
    return [headSocket[0] + lx * ch - ly * sh, headSocket[1] + lx * sh + ly * ch];
  };
  const headNape   = toH(meta.nape);
  const rawThroat  = toH(meta.throat);
  // Push neck-throat socket slightly forward-upward behind lower jaw -> ZERO dark V-gap under chin!
  const headThroat = [rawThroat[0] + 6.0, rawThroat[1] - 3.5];
  // Smoothly blend shoulder-to-nape crest so upward roar/uppercut NEVER leaves a notch behind ear top!
  topPts[topPts.length - 1] = mixPt(P(0.94, 38.0), headNape, 0.52);

  return { P, topPts, botPts, headNape, headThroat };
}

function traceSmoothPolygon(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % pts.length];
    const midX = (cur[0] + nxt[0]) * 0.5;
    const midY = (cur[1] + nxt[1]) * 0.5;
    c.quadraticCurveTo(cur[0], cur[1], midX, midY);
  }
  c.closePath();
}

  // Draw authentic thin curved African Elephant tail emerging organically from HIGH upper rump tailhead!
  // `inwardDir` (+1 when rump is left / -1 when rump is right in 2.5D 180°) keeps root tucked inside rump on BOTH sides!
  function drawElephantTail(c, tail, inwardDir = 1) {
    if (!tail || tail.length < 4) return;
    c.save();
    const tuckedRoot = [tail[0][0] + inwardDir * 7.5, tail[0][1] - 3.0];
    // Smooth continuous quadratic-sampled centerline (ZERO sharp elbow corner at tail1!)
    const mid01 = mixPt(tuckedRoot, tail[1], 0.55);
    const pts = [
      tuckedRoot,
      [mix(tuckedRoot[0], tail[0][0], 0.65), mix(tuckedRoot[1], tail[0][1], 0.65)],
      [mix(tail[0][0], tail[1][0], 0.45), mix(tail[0][1], tail[1][1], 0.45)],
      tail[1],
      mixPt(tail[1], tail[2], 0.5),
      tail[2],
      tail[3],
    ];
    void mid01;
    const rads = [3.6, 3.0, 2.5, 2.1, 1.75, 1.4, 1.05];
    const cols = [PAL.skinMid, PAL.skinMid, PAL.skinMid, PAL.skinShd, PAL.skinShd, PAL.skinDeep];
    for (let i = 0; i < pts.length - 1; i++) {
      fillTaperedLimbSegment(c, pts[i], pts[i + 1], rads[i], rads[i + 1], cols[i], i === pts.length - 2);
    }
    // Iconic coarse dark charcoal-black elephant tail hair tuft!
    const tip = tail[3], prev = tail[2];
    const ang = atan2(tip[1] - prev[1], tip[0] - prev[0]);
    c.translate(tip[0], tip[1]);
    c.rotate(ang);
    c.fillStyle = '#262528';
    c.beginPath();
    c.moveTo(-2, -1.0);
    c.quadraticCurveTo(4.5, -4.4, 9.5, -1.2);
    c.lineTo(11.5, 0.4);
    c.lineTo(9.0, 2.8);
    c.quadraticCurveTo(3.8, 4.2, -2, 1.0);
    c.closePath();
    c.fill();
    c.restore();
  }

// =========================================================================
// UNIFIED 2D NEAR BODY + LEGS + SKIN WRINKLES + WOUNDS PASS (mctx)
// =========================================================================
function drawUnifiedNearBody2D(rig) {
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';
  mctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  const { P, topPts, botPts, headNape, headThroat } = buildElephantTorsoPoints(rig);
  const outlinePts = [...topPts, headNape, headThroat, ...botPts];

  const nearHind  = rig.legs[2];
  const nearFront = rig.legs[3];

  // 1) UNIFIED SILHOUETTE MASK: Torso + Neck + Tail + Near Hind Leg + Near Front Leg (ALWAYS behind giant ear!)
  mctx.fillStyle = PAL.skinMid;
  traceSmoothPolygon(mctx, outlinePts);
  mctx.fill();
  drawElephantTail(mctx, rig.tail);
  traceColumnarLegPath(mctx, nearHind);
  traceColumnarLegPath(mctx, nearFront);

  // 2) INTERIOR 3D SCULPTURAL SHADING & ORGANIC WRINKLE FOLDS (`source-atop` ONLY inside silhouette!)
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  const sh = rig.shoulder, pel = rig.pelvis;
  // Vertical sunlit dorsal -> slate mid -> deep underbelly 3D cylinder gradient
  const bodyG = mctx.createLinearGradient(0, Math.min(sh[1], pel[1]) - 42, 0, Math.max(sh[1], pel[1]) + 54);
  bodyG.addColorStop(0.00, PAL.skinHi);
  bodyG.addColorStop(0.24, PAL.skinLit);
  bodyG.addColorStop(0.56, PAL.skinMid);
  bodyG.addColorStop(0.80, PAL.skinShd);
  bodyG.addColorStop(1.00, PAL.skinDeep);
  mctx.fillStyle = bodyG;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Sculpted sunlit shoulder ridge & rounded rump highlight (emphasizes African concave saddle back!)
  const drawHighlightCap = (pt, rx, ry, col, alpha) => {
    mctx.save();
    mctx.globalAlpha = alpha;
    mctx.fillStyle = col;
    mctx.beginPath();
    mctx.ellipse(pt[0], pt[1], rx, ry, -0.1, 0, PI * 2);
    mctx.fill();
    mctx.restore();
  };
  drawHighlightCap(P(0.86, 26), 24, 14, PAL.skinHi, 0.55); // massive shoulder crest light
  drawHighlightCap(P(0.06, 23), 26, 14, PAL.skinHi, 0.48); // rounded hip light

  // Warm savanna red-ochre earth dusting along lower flank & underbelly!
  const bellyPt = P(0.45, -36);
  const ochreG = mctx.createRadialGradient(bellyPt[0], bellyPt[1], 6, bellyPt[0], bellyPt[1], 56);
  ochreG.addColorStop(0.0, 'rgba(134, 114, 92, 0.34)');
  ochreG.addColorStop(0.65, 'rgba(122, 102, 82, 0.16)');
  ochreG.addColorStop(1.0, 'rgba(122, 102, 82, 0)');
  mctx.fillStyle = ochreG;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Cached 64x64 cracked elephant leather wrinkle grain tile!
  if (!hidePattern) hidePattern = mctx.createPattern(hideTileCanvas, 'repeat');
  if (hidePattern) {
    mctx.save();
    mctx.globalAlpha = 0.72;
    mctx.fillStyle = hidePattern;
    mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    mctx.restore();
  }

  // Authentic organic sweeping African Elephant skin folds (curved shoulder-armpit & hip-thigh creases, NOT vertical bars!)
  const twistShift = sin(rig.bodyTwistPhase || 0) * (rig.bodyTwist || 0) * 5;
  const foldArcs = [
    // Sweeping shoulder-blade to armpit diagonal tension folds (matching african_bull_elephant_16bit_v2!)
    [P(0.76, 18), P(0.72, -6 + twistShift * 0.2), P(0.80, -28), 0.42],
    [P(0.68, 14), P(0.63, -8 + twistShift * 0.2), P(0.72, -32), 0.36],
    [P(0.60,  8), P(0.57, -14),                    P(0.66, -36), 0.30],
    // Subtle curved lower belly hammock creases
    [P(0.24, -22), P(0.45, -33),                   P(0.66, -26), 0.34],
    [P(0.28, -12), P(0.46, -22),                   P(0.60, -16), 0.24],
    // Organic concentric rump-to-thigh hip folds!
    [P(0.18, 18), P(0.24, -4),                     P(0.16, -26), 0.40],
    [P(0.08, 14), P(0.14, -8),                     P(0.04, -28), 0.44],
    [P(-0.04, 10), P(0.02, -8),                    P(-0.08, -22), 0.38],
  ];
  mctx.lineCap = 'round';
  for (const [pT, pM, pB, alp] of foldArcs) {
    mctx.strokeStyle = `rgba(46, 44, 48, ${alp.toFixed(2)})`;
    mctx.lineWidth = 1.2;
    mctx.beginPath();
    mctx.moveTo(pT[0], pT[1]);
    mctx.quadraticCurveTo(pM[0], pM[1], pB[0], pB[1]);
    mctx.stroke();

    mctx.strokeStyle = `rgba(178, 174, 162, ${(alp * 0.44).toFixed(2)})`;
    mctx.lineWidth = 0.8;
    mctx.beginPath();
    mctx.moveTo(pT[0] + 1.1, pT[1] - 0.6);
    mctx.quadraticCurveTo(pM[0] + 1.1, pM[1] - 0.6, pB[0] + 1.1, pB[1] - 0.6);
    mctx.stroke();
  }

  // Deep underbelly AO grounding shadow along true lower belly line
  const uBot0 = P(0.10, -42), uBot1 = P(0.84, -47);
  mctx.strokeStyle = 'rgba(32, 30, 34, 0.62)';
  mctx.lineWidth = 9.0;
  mctx.beginPath();
  mctx.moveTo(uBot0[0], uBot0[1]);
  mctx.quadraticCurveTo(P(0.48, -57)[0], P(0.48, -57)[1], uBot1[0], uBot1[1]);
  mctx.stroke();

  // Per-zone YouTube-safe torso & neck battle wounds!
  drawElephantTorsoWounds(mctx, rig, P);

  // Tail painted BEHIND nearHind so it hangs cleanly off the upper rump — NEVER stamped onto the hind leg thigh!
  drawElephantTail(mctx, rig.tail);

  // INVARIANT #4 (bellyOverShinFails = 0): Paint BOTH near columnar legs 100% OPAQUELY OVER the belly,
  // while keeping BOTH strictly BEHIND the skull & giant African ear (ZERO ear piercing on rearing)!
  drawColumnarLeg(mctx, nearHind, rig, false, true);
  drawColumnarLeg(mctx, nearFront, rig, false, true);

  mctx.restore();
}

// =========================================================================
// HEAD + SYNCHRONIZED SLATE EYELID BLINK + WOUNDS (2D & 3D)
// =========================================================================
function paintElephantBlinkEyelids(c, meta, blink) {
  if (!meta.eyes || blink <= 0.05) return;
  const b = clamp(blink, 0, 1);
  for (const eye of meta.eyes) {
    c.save();
    c.translate(eye.cx, eye.cy);
    c.rotate(eye.rot || 0);
    // Almond clip strictly inside elephant eye socket (zero boxy rectangle!)
    c.beginPath();
    c.ellipse(0, 0, eye.rx * 1.12, eye.ry * 1.15, 0, 0, PI * 2);
    c.clip();
    const lidH = eye.ry * 2.15 * b;
    const g = c.createLinearGradient(0, -eye.ry * 1.15, 0, -eye.ry * 1.15 + lidH);
    g.addColorStop(0.0, PAL.skinLit);
    g.addColorStop(0.55, PAL.skinMid);
    g.addColorStop(1.0, PAL.skinShd);
    c.fillStyle = g;
    c.fillRect(-eye.rx * 1.3, -eye.ry * 1.25, eye.rx * 2.6, lidH);
    // Crisp curved dark elephant eyelid crease & heavy weathered upper skin fold (lands dead-center across eye!)
    const creaseY = mix(-eye.ry * 0.9, eye.ry * 0.35, b);
    c.strokeStyle = PAL.ink;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-eye.rx * 0.96, creaseY - 1.2);
    c.quadraticCurveTo(0, creaseY + 2.4, eye.rx * 0.96, creaseY - 1.0);
    c.stroke();
    // Secondary upper eyelid wrinkle ridge
    if (b > 0.45) {
      c.strokeStyle = PAL.skinDeep;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-eye.rx * 0.85, creaseY - 4.0);
      c.quadraticCurveTo(0, creaseY - 2.2, eye.rx * 0.85, creaseY - 3.8);
      c.stroke();
    }
    c.restore();
  }
}

function drawElephantHeadIntoBuf(c, rig) {
  const dmgNorm = normalizeDamage(rig.damage);
  const headPct = dmgNorm.head;
  const yawAbs = abs(rig.headYaw || 0);

  // Branch 1: 3D Head Yaw turn (musth_glare_3d, head_shake_shrug, surrounded_vigilance)
  if (yawAbs > 0.07 && turnHeadSheetReady) {
    const yawDeg = clamp((rig.headYaw || 0) * (180 / PI), -180, 180);
    // Map -180..+180 to 0..32 (0deg = right, 90deg = front, 180deg = left)
    const normDeg = yawDeg >= 0 ? yawDeg : (360 + yawDeg);
    const mappedDeg = normDeg <= 180 ? normDeg : (360 - normDeg);
    const idx = clamp(round((mappedDeg / 180) * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);

    hctx.setTransform(1, 0, 0, 1, 0, 0);
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanTurnHeadSheet, idx * HEAD_CELL_W, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    if (headPct > 0.01) {
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawElephantHeadCellWounds(hctx, mappedDeg > 55 && mappedDeg < 125 ? 'front' : 'normal', headPct, dmgNorm.seed);
      hctx.restore();
    }

    const sc = HEAD_DRAW_SCALE;
    const frontFactor = sin(clamp(mappedDeg, 0, 180) * PI / 180);
    const ancX = mix(74, 96, frontFactor);
    const ancY = 76;
    c.save();
    c.translate(rig.headSocket[0], rig.headSocket[1]);
    c.rotate(rig.headPitch * (1 - frontFactor * 0.6));
    c.scale(sc, sc);
    alignFace(c);
    c.drawImage(headScratch, -ancX, -ancY);
    c.restore();
    return;
  }

  // Branch 2: Standard 7-Expression 16-Bit Photorealistic Skull
  if (!headSheetReady) return;
  const meta = getCellMeta(rig.expression);
  hctx.setTransform(1, 0, 0, 1, 0, 0);
  hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
  hctx.drawImage(cleanHeadSheet, meta.idx * HEAD_CELL_W, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
  paintElephantBlinkEyelids(hctx, meta, rig.blink || 0);
  if (headPct > 0.01) {
    hctx.save();
    hctx.globalCompositeOperation = 'source-atop';
    drawElephantHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
    hctx.restore();
  }

  const sc = HEAD_DRAW_SCALE * meta.scaleMul;
  c.save();
  c.translate(rig.headSocket[0], rig.headSocket[1]);
  c.rotate(rig.headPitch);
  c.scale(sc, sc);
  alignFace(c);
  c.drawImage(headScratch, -meta.anchorX, -meta.anchorY);
  c.restore();
}

// =========================================================================
// 2.5D CYLINDRICAL TURNAROUND RENDERER (09 snap_turn, echo = 0!)
// =========================================================================
function drawElephant25D(c, rig) {
  const yaw = rig.yaw;
  const cY = cos(yaw);
  const sY = sin(yaw);
  const absSY = abs(sY);
  const dmg = normalizeDamage(rig.damage);

  // 1) Sort all 4 columnar legs by 3D depthZ (far legs behind torso, near legs in front!)
  const backLegs = rig.legs.filter((l) => l.depthZ < 0).sort((a, b) => a.depthZ - b.depthZ);
  const frontLegs = rig.legs.filter((l) => l.depthZ >= 0).sort((a, b) => a.depthZ - b.depthZ);

  // Draw far legs behind torso
  for (const leg of backLegs) drawColumnarLeg(c, leg, rig, true, false);

  // Draw rear tail tucked cleanly inside upper rump on BOTH 0° (cY>=0 -> +1) and 180° (cY<0 -> -1)!
  if (rig.depth.pelvis < rig.depth.shoulder + 12) drawElephantTail(c, rig.tail, cY >= 0 ? 1 : -1);

  // 2) Smooth Unified 3D Barrel Torso Silhouette (ZERO 3-balloon scalloped bumps! Matches 2D saddle-back 1:1!)
  const { pelvis, midSpine, shoulder, headSocket } = rig;
  const cxT = (pelvis[0] + shoulder[0]) * 0.5;
  const cyT = (pelvis[1] + shoulder[1]) * 0.5 + 3;
  const sideDir = cY >= 0 ? 1 : -1;
  const shSpan = mix(36, 40, absSY);
  const pelSpan = mix(34, 38, absSY);

  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';
  mctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  mctx.fillStyle = PAL.skinMid;
  if (absSY > 0.90) {
    // Near 90° dead-front/back: single smooth towering 6-ton barrel oval cleanly backing all 4 pillar roots!
    const t90 = clamp((absSY - 0.90) / 0.10, 0, 1);
    mctx.beginPath();
    mctx.ellipse(cxT, cyT + 1, mix(52, 44, t90), 43, 0, 0, PI * 2);
    mctx.fill();
  } else {
    // Smooth convex 2.5D saddle-back spline bridging pelvis -> midSpine -> shoulder with genuinely ROUNDED rump on BOTH 0° & 180°!
    const topL = [pelvis[0] - sideDir * pelSpan * 0.68, pelvis[1] - 20];
    const topP = [pelvis[0] + sideDir * 2, pelvis[1] - 34];
    const topM = [midSpine[0], midSpine[1] - 30];
    const topS = [shoulder[0], shoulder[1] - 38];
    const topF = [shoulder[0] + sideDir * shSpan * 0.72, shoulder[1] - 24];
    const botF = [shoulder[0] + sideDir * shSpan * 0.68, shoulder[1] + 42];
    const botM = [cxT, cyT + 53];
    const botP = [pelvis[0] - sideDir * pelSpan * 0.44, pelvis[1] + 38];
    const midR = [pelvis[0] - sideDir * pelSpan * 0.90, pelvis[1] + 5];
    const botL = [pelvis[0] - sideDir * pelSpan * 0.72, pelvis[1] + 24];
    traceSmoothPolygon(mctx, [topL, topP, topM, topS, topF, botF, botM, botP, botL, midR]);
    mctx.fill();
  }
  // Seamless thick muscular neck cylinder fully backing lower jaw & throat (ZERO 45° dark jaw gap!)
  fillTaperedLimbSegment(mctx, [shoulder[0], shoulder[1] + 2], [headSocket[0], headSocket[1] + 5], 32, 25, PAL.skinMid);

  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const g3 = mctx.createLinearGradient(0, cyT - 44, 0, cyT + 48);
  g3.addColorStop(0.0, PAL.skinHi);
  g3.addColorStop(0.3, PAL.skinLit);
  g3.addColorStop(0.65, PAL.skinMid);
  g3.addColorStop(1.0, PAL.skinDeep);
  mctx.fillStyle = g3;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  if (!hidePattern) hidePattern = mctx.createPattern(hideTileCanvas, 'repeat');
  if (hidePattern) {
    mctx.globalAlpha = 0.68;
    mctx.fillStyle = hidePattern;
    mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }
  mctx.restore();

  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(massBuf, 0, 0);
  c.restore();

  // 3) Near 3D legs painted solidly OVER barrel torso!
  for (const leg of frontLegs) drawColumnarLeg(c, leg, rig, false, true);

  // 4) 3D HEAD ASSEMBLY (Back Ear -> Far Tusk -> 33-Angle Zero-Ghost Skull -> 3D Trunk -> Near Tusk -> Near Flared Ear!)
  const deg = clamp((yaw / PI) * 180, 0, 180);
  const idx = clamp(round((deg / 180) * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);

  // Ear flare visibility in 3D:
  // At 0deg (facing right): right ear is near (facing viewer), left ear is hidden behind skull unless widely flared
  // At 90deg (dead front!): BOTH Left & Right Giant African Ears fan WIDE symmetrically left & right!!
  // At 180deg (facing left): left ear is near (facing viewer), right ear is hidden behind skull!
  const leftEarVis  = clamp(absSY * 0.92 + max(0, -cY) * 1.0 + rig.earFlare * 0.25, 0, 1.05);
  const rightEarVis = clamp(absSY * 0.92 + max(0,  cY) * 1.0 + rig.earFlare * 0.25, 0, 1.05);

  const ears = [
    { side: 'left',  p: rig.earLeft3D,  vis: leftEarVis,  flip: true  }, // projects outward to viewer's RIGHT when 90° front!
    { side: 'right', p: rig.earRight3D, vis: rightEarVis, flip: false }, // projects outward to viewer's LEFT when 90° front!
  ].sort((a, b) => a.p.z - b.p.z);

  // Draw far ear behind head
  const earMode3D = absSY > 0.55 ? 'front' : 'side';
  if (ears[0].vis > 0.14 && (absSY > 0.22 || rig.earFlare > 0.42)) {
    drawGiantAfricanEar(c, ears[0].p.pt, rig.headPitch, rig, 'far', ears[0].vis * mix(0.84, 0.80, absSY), ears[0].flip, earMode3D);
  }
  // At near-frontal angles (55°..125°), draw BOTH ears cleanly behind the cheek edges like a real charging bull!
  if (absSY > 0.65 && ears[1].vis > 0.14) {
    drawGiantAfricanEar(c, ears[1].p.pt, rig.headPitch, rig, 'near', ears[1].vis * 0.84, ears[1].flip, 'front');
  }

  // Sort Left & Right 3D Ivory Tusks by depthZ
  const tusks = [
    { pts: rig.tuskLeft3D,  z: rig.tuskLeft3D[2].z  },
    { pts: rig.tuskRight3D, z: rig.tuskRight3D[2].z },
  ].sort((a, b) => a.z - b.z);

  // Far tusk behind skull/trunk
  drawIvoryTuskCurve(c, tusks[0].pts[0].pt, tusks[0].pts[2].pt, tusks[0].pts[5].pt, 4.6, true, dmg.head);

  // 3D Trunk drawn RIGHT BEHIND feathered 33-angle 16-bit skull bridge -> ZERO dome seam over face!
  drawMuscularTrunk(c, rig, absSY > 0.45);

  // 33-Angle Zero-Ghost Skull (feathered nasal bridge dissolves seamlessly ON TOP of trunk root!)
  if (turnHeadSheetReady) {
    hctx.setTransform(1, 0, 0, 1, 0, 0);
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanTurnHeadSheet, idx * HEAD_CELL_W, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    if (dmg.head > 0.01) {
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawElephantHeadCellWounds(hctx, absSY > 0.55 ? 'front' : 'normal', dmg.head, dmg.seed);
      hctx.restore();
    }
    const sc = HEAD_DRAW_SCALE * mix(1.0, 1.04, absSY);
    const ancX = mix(cY >= 0 ? 74 : 118, 96, absSY);
    c.save();
    c.translate(headSocket[0], headSocket[1]);
    c.rotate(rig.headPitch);
    c.scale(sc, sc);
    alignFace(c);
    c.drawImage(headScratch, -ancX, -76);
    c.restore();
  }

  // Near tusk gleaming in front!
  drawIvoryTuskCurve(c, tusks[1].pts[0].pt, tusks[1].pts[2].pt, tusks[1].pts[5].pt, 5.6, false, dmg.head);

  // Near ear on side-profile angles (flapping over neck!)
  if (absSY <= 0.65 && ears[1].vis > 0.14) {
    drawGiantAfricanEar(c, ears[1].p.pt, rig.headPitch, rig, 'near', ears[1].vis, ears[1].flip, earMode3D);
  }
}

// =========================================================================
// LIVE LANDMARK COMPUTATION (TRUNK TIP NOSTRILS, MOUTH, TUSK TIPS, EAR HINGE!)
// =========================================================================
export function computeElephantLandmarks(rig) {
  const dir = rig.facing < 0 ? -1 : 1;
  const flipX = (x) => (dir < 0 ? rig.cx * 2 - x : x);
  const flipPt = (p) => [flipX(p[0]), p[1]];

  const pts = rig.trunkPts;
  const tipRaw = pts && pts.length >= 7 ? pts[6] : [rig.headSocket[0] + 30, rig.headSocket[1] + 50];
  const preRaw = pts && pts.length >= 7 ? pts[5] : [rig.headSocket[0] + 24, rig.headSocket[1] + 40];
  const ddx = (tipRaw[0] - preRaw[0]) * dir;
  const ddy = tipRaw[1] - preRaw[1];
  const dd = hypot(ddx, ddy) || 1;

  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * meta.scaleMul;
  const ca = cos(rig.headPitch), sa = sin(rig.headPitch);
  const toW = (p) => {
    const lx = (p[0] - meta.anchorX) * sc;
    const ly = (p[1] - meta.anchorY) * sc;
    return [rig.headSocket[0] + lx * ca - ly * sa, rig.headSocket[1] + lx * sa + ly * ca];
  };

  const mouthRaw = toW(meta.mouth);
  const earRaw   = toW(meta.earHinge);
  const tuskN    = rig.tuskRight3D ? rig.tuskRight3D[5].pt : getTusk2DPoints(rig, false).tipPt;

  return {
    trunkTip: flipPt(tipRaw),
    trunkTipDir: [ddx / dd, ddy / dd],
    mouth: flipPt(mouthRaw),
    earHinge: flipPt(earRaw),
    tuskTipNear: flipPt(tuskN),
  };
}

// =========================================================================
// LIGHTWEIGHT FAST ECHO (MAX 2 LAYERS, ZERO CPU READBACK, NEVER ON SNAP_TURN!)
// =========================================================================
export function paintElephantEcho(stageCtx, rig, alpha) {
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  bctx.globalCompositeOperation = 'source-over';
  bctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  bctx.save();
  if (rig.facing < 0) { bctx.translate(rig.cx * 2, 0); bctx.scale(-1, 1); }

  drawUnifiedNearBody2D(rig);
  bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.drawImage(massBuf, 0, 0); bctx.restore();
  drawMuscularTrunk(bctx, rig, false);
  drawElephantHeadIntoBuf(bctx, rig);
  const tn = getTusk2DPoints(rig, false);
  drawIvoryTuskCurve(bctx, tn.basePt, tn.midPt, tn.tipPt, tn.baseR, false, 0);
  bctx.restore();

  // Warm savanna gold-amber motion trail tint
  bctx.save();
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.globalCompositeOperation = 'source-atop';
  bctx.fillStyle = 'rgba(246, 188, 92, 0.52)';
  bctx.fillRect(0, 0, BUF_W, BUF_H);
  bctx.restore();

  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  stageCtx.globalAlpha = alpha;
  stageCtx.drawImage(buf, 0, 0);
  stageCtx.restore();
}

// =========================================================================
// MAIN 6,000KG Z-RANK AFRICAN ELEPHANT MASTER PAINTER!
// =========================================================================
export function paintElephant(stageCtx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const dmg = normalizeDamage(rig.damage);

  // 1) Heavy grounded contact shadow on Savanna Earth (omitted in chroma green mode!)
  if (opts.stage !== 'green' && (!rig.water || rig.water.shakeOnly)) {
    const airScale = clamp(1 - (rig.airY || 0) / 140, 0.45, 1.0);
    stageCtx.save();
    stageCtx.fillStyle = 'rgba(28, 18, 12, 0.44)';
    stageCtx.beginPath();
    stageCtx.ellipse(rig.cx + 4, GROUND_Y + 2, 102 * airScale, 9.5 * airScale, 0, 0, PI * 2);
    stageCtx.fill();
    stageCtx.fillStyle = 'rgba(18, 12, 8, 0.56)';
    for (const leg of rig.legs) {
      if (leg.lift < 16) {
        const s = clamp(1 - leg.lift / 16, 0.25, 1.0);
        stageCtx.beginPath();
        stageCtx.ellipse(rig.facing < 0 ? (rig.cx * 2 - leg.sole[0]) : leg.sole[0], leg.groundY + 1, 20 * s, 4.4 * s, 0, 0, PI * 2);
        stageCtx.fill();
      }
    }
    stageCtx.restore();
  }

  // 2) Render full articulated 6-ton Titan onto 720x405 offscreen buffer `bctx`
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  bctx.globalCompositeOperation = 'source-over';
  bctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  bctx.save();
  if (rig.facing < 0 && rig.yaw === null) {
    bctx.translate(rig.cx * 2, 0);
    bctx.scale(-1, 1);
  }

  if (rig.yaw !== null && rig.yaw !== undefined) {
    drawElephant25D(bctx, rig);
  } else {
    const meta = getCellMeta(rig.expression);
    const sc = HEAD_DRAW_SCALE * meta.scaleMul;
    const ca = cos(rig.headPitch), sa = sin(rig.headPitch);
    const toH = (p) => {
      const lx = (p[0] - meta.anchorX) * sc;
      const ly = (p[1] - meta.anchorY) * sc;
      return [rig.headSocket[0] + lx * ca - ly * sa, rig.headSocket[1] + lx * sa + ly * ca];
    };
    const earHinge = toH(meta.earHinge);
    // True skull-local far-temple hinge: rotates 1:1 with headPitch so far ear NEVER floats above snout on downward pitch!
    const farEarHinge = toH([meta.earHinge[0] + 44, meta.earHinge[1] + 5]);

    const yawFront = rig.expression === 'front' ? 1.0 : sin(clamp(abs(rig.headYaw || 0), 0, PI));

    // Z=0: Far Giant Ear peek when flared wide during threat/trumpet!
    if (rig.earFlare > 0.45 && yawFront < 0.45) {
      const peek = clamp((rig.earFlare - 0.45) * 0.85, 0, 0.46);
      drawGiantAfricanEar(bctx, farEarHinge, rig.headPitch, rig, 'far', peek, true, 'side');
    }

    // Z=0: Far Hind & Far Front Columnar Legs
    drawColumnarLeg(bctx, rig.legs[0], rig, true, false);
    drawColumnarLeg(bctx, rig.legs[1], rig, true, false);

    // Z=0.5: Far 2.2m Curved Ivory Tusk behind trunk & jaw (when side-profile!)
    if (yawFront < 0.45) {
      const tf = getTusk2DPoints(rig, true);
      drawIvoryTuskCurve(bctx, tf.basePt, tf.midPt, tf.tipPt, tf.baseR, true, dmg.head);
    }

    // Z=1: Unified Massive Near Body + Saddle Back + Near Legs (painted 100% opaquely over belly!)
    drawUnifiedNearBody2D(rig);
    bctx.save();
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.drawImage(massBuf, 0, 0);
    bctx.restore();

    // Z=2: Symmetrical/3D Ears seated high at skull temples & rotated 1:1 with ePitch when head turns frontward!
    if (yawFront >= 0.45) {
      const hs = rig.headSocket;
      const ePitch = rig.headPitch * (1 - yawFront * 0.6);
      const cEP = cos(ePitch), sEP = sin(ePitch);
      const rotF = (dx, dy) => [hs[0] + dx * cEP - dy * sEP, hs[1] + dx * sEP + dy * cEP];
      const templeY = -13.0;
      const leftDx  = -mix(13.0, 16.0, yawFront);
      const rightDx = +mix(12.5, 16.0, yawFront);
      drawGiantAfricanEar(bctx, rotF(leftDx, templeY),  ePitch, rig, 'near', mix(0.86, 0.84, yawFront), false, 'front');
      drawGiantAfricanEar(bctx, rotF(rightDx, templeY), ePitch, rig, 'far',  mix(0.62, 0.84, yawFront), true,  'front');
    }

    // Z=2.1: 6-Segment 16-Bit Muscular Trunk drawn RIGHT BEHIND feathered skull nasal bridge!
    // Result: 16-bit skull forehead, eye & nasal bridge dissolve smoothly ON TOP of trunk root -> ZERO visible dome seam at 10x macro!
    drawMuscularTrunk(bctx, rig, yawFront >= 0.45);

    // Z=2.3: 16-Bit Photorealistic Bull Skull (feathered nasal bridge seamlessly overlays trunk root!)
    drawElephantHeadIntoBuf(bctx, rig);

    // Z=2.6: Gleaming Curved Ivory Tusks + Organic Feathered Cheek-Lip Socket Fold!
    if (yawFront >= 0.45) {
      const hs = rig.headSocket;
      const spanL = mix(20, 33, yawFront);
      const spanR = mix(36, 33, yawFront);
      const rootL = [hs[0] - mix(-1, 11, yawFront), hs[1] + 20];
      const rootR = [hs[0] + mix(14, 11, yawFront), hs[1] + 20];
      drawIvoryTuskCurve(bctx, rootL, [hs[0] - spanL * 0.72, hs[1] + 32], [hs[0] - spanL, hs[1] + 17], 4.6, false, dmg.head);
      drawIvoryTuskCurve(bctx, rootR, [hs[0] + spanR * 0.72, hs[1] + 32], [hs[0] + spanR, hs[1] + 17], 5.0, false, dmg.head);
      drawTuskSocketFold(bctx, rootL, 0, 4.2);
      drawTuskSocketFold(bctx, rootR, 0, 4.4);
    } else {
      const tn = getTusk2DPoints(rig, false);
      drawIvoryTuskCurve(bctx, tn.basePt, tn.midPt, tn.tipPt, tn.baseR, false, dmg.head);
      drawTuskSocketFold(bctx, tn.basePt, rig.headPitch, tn.baseR);
    }

    // Z=2.8: Authentic 16-Bit Articulated Giant African Ear (ALWAYS cleanly drapes OVER neck & raised front shoulder!)
    if (yawFront < 0.45) {
      drawGiantAfricanEar(bctx, earHinge, rig.headPitch, rig, 'near', 1.0, false, 'side');
    }
  }
  bctx.restore();

  // Crisp arcade hit-pulse flash preserving 100% of 16-bit wrinkled leather detail!
  if (rig.hitFlash > 0.12) {
    bctx.save();
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.globalCompositeOperation = 'source-atop';
    bctx.fillStyle = `rgba(255, 240, 200, ${(rig.hitFlash * 0.24).toFixed(3)})`;
    bctx.fillRect(0, 0, BUF_W, BUF_H);
    bctx.restore();
  }

  // 3) GPU 4-Neighbor Crisp 1px Charcoal Outline Blit (<2ms/F!)
  blitWithGpuOutline(stageCtx, buf, PAL.ink, 1.0);

  // 4) Live Physical FX (Trunk-Tip Bayer Breath, Trumpet Blast, Seismic Stomp, Dust Bath, Water Cannon!)
  const landmarks = computeElephantLandmarks(rig);
  stageCtx.save();
  stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawElephantPhysicalFX(stageCtx, rig, landmarks, showFx && !showBones);

  // Optional Technical Bone / Joint / Ground Debug Overlay (`뼈대 보기`)
  if (showBones) {
    const fx = (x) => (rig.facing < 0 && rig.yaw === null ? rig.cx * 2 - x : x);
    stageCtx.strokeStyle = '#ffcf56';
    stageCtx.lineWidth = 1.6;
    stageCtx.beginPath();
    stageCtx.moveTo(fx(rig.pelvis[0]), rig.pelvis[1]);
    stageCtx.lineTo(fx(rig.lumbar[0]), rig.lumbar[1]);
    stageCtx.lineTo(fx(rig.midSpine[0]), rig.midSpine[1]);
    stageCtx.lineTo(fx(rig.shoulder[0]), rig.shoulder[1]);
    stageCtx.lineTo(fx(rig.headSocket[0]), rig.headSocket[1]);
    stageCtx.stroke();
    for (const leg of rig.legs) {
      stageCtx.strokeStyle = leg.far ? '#5ca8ff' : '#5ef2a8';
      stageCtx.beginPath();
      stageCtx.moveTo(fx(leg.root[0]), leg.root[1]);
      stageCtx.lineTo(fx(leg.joint[0]), leg.joint[1]);
      stageCtx.lineTo(fx(leg.ankle[0]), leg.ankle[1]);
      stageCtx.lineTo(fx(leg.sole[0]), leg.sole[1]);
      stageCtx.stroke();
    }
    if (rig.trunkPts) {
      stageCtx.strokeStyle = '#ff84c8';
      stageCtx.beginPath();
      stageCtx.moveTo(fx(rig.trunkPts[0][0]), rig.trunkPts[0][1]);
      for (let i = 1; i < rig.trunkPts.length; i++) stageCtx.lineTo(fx(rig.trunkPts[i][0]), rig.trunkPts[i][1]);
      stageCtx.stroke();
    }
    stageCtx.strokeStyle = 'rgba(255, 90, 90, 0.72)';
    stageCtx.beginPath(); stageCtx.moveTo(0, GROUND_Y); stageCtx.lineTo(LOGICAL_W, GROUND_Y); stageCtx.stroke();
  }
  stageCtx.restore();

  return landmarks;
}
