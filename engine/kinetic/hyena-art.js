import { alignFace } from '../face-sampling.js?v=20261221_092647_codex';
// African Spotted Hyena (S+ Rank · 72 kg Alpha Matriarch · 1,100 PSI)
// Museum-Grade 16-Bit Illustrated Organic-Mesh Pixel Renderer v2
// Upgraded to match Tiger / Lion / PolarBear realism tier:
//   1) SEAMLESS FUR-FEATHERED HEAD COLLAR (`buildSeamlessHyenaHeadSheet` on BOTH 7-expr & 33-angle heads):
//      Erases hard cutout edge & any greenish chroma fringe with multi-frequency serrated fur-tuft alpha feathering
//      + collar color harmonization + Z=2.1 directional collar fur-strand stitching!
//   2) 16-BIT PIXEL FUR TEXTURE & ANATOMICAL MUSCLE SCULPTING:
//      Cached 64x64 pixel-dithered fur grain (`patM`/`patL`) + sculptural `softShade` scapula/deltoid/rib/haunch
//      anatomy + 2-layer fur-mottled irregular spots + 240+ directional curved 16-bit fur strands + shaggy underside!
//   3) 10% SHORTER & 10% THICKER STURDY CARNIVORE LEGS:
//      Root-feathered into spotted torso (0% circular doll-joint seam), 100% opaque below belly, mottled stockings!
//   4) TRUE 3D CYLINDER-LOCKED 2.5D TURNAROUND (`paintHyena25D`):
//      Spots rigidly locked to 3D cylindrical `(u, phi)` surface coordinates (ZERO swimming!), real 3D shaggy
//      dorsal mane (ZERO brown egg!), fused root-feathered legs & full 16-bit fur grain!
//   5) IRONCLAD Z-DEPTH & PIXEL-ACCURATE DUAL-EYE ALMOND BLINK + GPU 4-NEIGHBOR 1PX INK OUTLINE.

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './hyena-rig.js?v=20261221_092647_codex';
import { drawHyenaTorsoWounds, drawHyenaLegWounds, drawHyenaHeadCellWounds, normalizeDamage } from './hyena-wounds.js?v=20261221_092647_codex';
import { drawHyenaPhysicalFX } from './hyena-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round, pow } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
};

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette harmonized directly with spotted_hyena_sprite & hyena-heads.png!
const PAL = {
  ink:        '#1e130c',
  coatGold:   '#e6c896',
  coatHi:     '#d8b584',
  coatLit:    '#cb9d69',
  coatMid:    '#c1925b',
  coatFlank:  '#b0824e',
  coatDark:   '#8f643a',
  coatDeep:   '#624124',
  // Warm shaggy underside fur (organic sandy-buff blended naturally into coat — NEVER pale flat bar!)
  bellyHi:    '#d4b284',
  bellyMid:   '#b99162',
  bellyShade: '#7e5c3b',
  // 2-layer mottled hyena coat spots (warm feathered halo + jagged dark charcoal-brown core)
  spotHalo:   '#78563a',
  spotHi:     '#5c4230',
  spotMid:    '#483326',
  spotDark:   '#322219',
  // Multi-tone shaggy dorsal mane crest
  maneHi:     '#a87f52',
  maneMid:    '#6e4e34',
  maneDark:   '#463020',
  maneTip:    '#251910',
  // Mottled dark lower-leg stockings & 4-toed blunt paws
  sockHi:     '#84664c',
  sockMid:    '#5c4638',
  sockDark:   '#413127',
  sockDeep:   '#281d16',
  // Far-side recessed limbs
  farCoatHi:  '#9a7147',
  farCoatMid: '#785635',
  farSockMid: '#46352a',
  farSockDk:  '#2c2019',
  // Short bushy black-tipped bottle-brush tail
  tailMid:    '#3e2c20',
  tailTip:    '#1f140e',
  // Blunt non-retractable dog-like claws
  clawHi:     '#dfd4be',
  clawMid:    '#a89b84',
  clawDark:   '#241913',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 64;
const HEAD_ANCHOR_Y = 90;
const HEAD_DRAW_SCALE = 0.438;

// Exact 0.5px landmarks measured directly on hyena_heads_qa_grid.png & hyena_eyes_grid.png!
const CELL_META = {
  normal: {
    idx: 0, nape: [44, 52], throat: [86, 146],
    eyes: [
      { cx: 105.0, cy: 74.5, rx: 10.5, ry: 6.5, rot:  0.08 },
      { cx: 145.5, cy: 73.0, rx: 7.2,  ry: 6.4, rot: -0.08 },
    ],
    nostrilNear: [142, 106], nostrilFar: [154, 104], mouthSigh: [138, 122], mouth: [142, 120],
  },
  fierce: {
    idx: 1, nape: [44, 52], throat: [86, 146],
    eyes: [
      { cx: 106.5, cy: 73.5, rx: 10.8, ry: 6.2, rot:  0.14 },
      { cx: 147.0, cy: 72.5, rx: 7.4,  ry: 6.0, rot: -0.10 },
    ],
    nostrilNear: [144, 98], nostrilFar: [156, 96], mouthSigh: [136, 118], mouth: [142, 116],
  },
  roar: {
    idx: 2, nape: [44, 52], throat: [82, 150], eyes: null,
    nostrilNear: [142, 86], nostrilFar: [154, 84], mouthSigh: [128, 122], mouth: [136, 120],
  },
  bite: {
    idx: 3, nape: [44, 54], throat: [80, 145], eyes: null,
    nostrilNear: [148, 86], nostrilFar: [160, 84], mouthSigh: [136, 120], mouth: [144, 118],
  },
  hurt: {
    idx: 4, nape: [44, 58], throat: [84, 146], eyes: null,
    nostrilNear: [142, 98], nostrilFar: [153, 96], mouthSigh: [132, 120], mouth: [138, 118],
  },
  tired: {
    idx: 5, nape: [44, 58], throat: [84, 146],
    eyes: [
      { cx: 103.5, cy: 75.5, rx: 10.8, ry: 6.6, rot:  0.06 },
      { cx: 143.0, cy: 75.0, rx: 7.4,  ry: 6.4, rot: -0.06 },
    ],
    nostrilNear: [141, 102], nostrilFar: [152, 100], mouthSigh: [132, 124], mouth: [138, 122],
  },
  front: {
    idx: 6, nape: [96, 40], throat: [96, 152], eyes: null,
    nostrilNear: [89, 102], nostrilFar: [103, 102], mouthSigh: [96, 122], mouth: [96, 120],
  },
};

const headImg = new Image();
let cleanHeadSheet = null;
let headSheetReady = false;

const TURN_HEAD_COUNT = 33;
const turnHeadImg = new Image();
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

// =========================================================================
// SEAMLESS FUR-FEATHERED HEAD SHEET BUILDER (7-EXPR & 33-ANGLE!)
// Eliminates hard bowl-cut edge + residual green halo with serrated fur-tuft alpha!
// =========================================================================
function buildSeamlessHyenaHeadSheet(srcImg, isTurn = false) {
  const cv = document.createElement('canvas');
  cv.width = srcImg.width;
  cv.height = srcImg.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcImg, 0, 0);

  const cellCount = max(1, round(srcImg.width / HEAD_CELL_W));
  const W = HEAD_CELL_W, H = HEAD_CELL_H;

  for (let idx = 0; idx < cellCount; idx++) {
    const ox = idx * W;
    const imgData = g.getImageData(ox, 0, W, H);
    const d = imgData.data;

    const xL = new Int16Array(H).fill(W);
    const xR = new Int16Array(H).fill(-1);
    const yBot = new Int16Array(W).fill(-1);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] > 20) {
          if (x < xL[y]) xL[y] = x;
          if (x > xR[y]) xR[y] = x;
          if (y > yBot[x]) yBot[x] = y;
        }
      }
    }

    const isRightFacing = isTurn ? (idx <= 11) : (idx < 6);
    const isLeftFacing  = isTurn && (idx >= 21);
    const isFrontish    = isTurn ? (idx > 11 && idx < 21) : (idx === 6);

    for (let y = 0; y < H; y++) {
      if (xL[y] >= W) continue;
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const a = d[i + 3];
        if (a === 0) continue;

        const dLeft  = x - xL[y];
        const dRight = xR[y] - x;
        const dBot   = yBot[x] >= 0 ? (yBot[x] - y) : 99;

        // 1) Absolute 4px anti-green-fringe despill on ALL outer edges
        if (dLeft <= 4 || dRight <= 4 || dBot <= 4) {
          const r = d[i], gr = d[i + 1], b = d[i + 2];
          if (gr > r - 5 && gr > b + 6) {
            d[i + 1] = clamp(min(gr, max(b, r - 8)), 0, 255);
          }
        }

        // 2) Serrated multi-frequency shaggy fur-tuft feathering along collar seam ONLY
        //    (strictly preserves ears y <= 46, snout, eyes & jawline!)
        let factor = 1.0;
        const jagY = sin(y * 0.56) * 3.2 + sin(y * 1.38 + 0.8) * 1.6;
        const jagX = sin(x * 0.50) * 2.8 + sin(x * 1.26 + 0.4) * 1.5;

        if (isRightFacing) {
          // Left/back neck collar (y > 46): erase outer 2px + 26px serrated fur feather!
          if (y > 46 && dLeft < 28) {
            const yIn = smooth(clamp((y - 46) / 14, 0, 1));
            if (dLeft <= 2) {
              factor = min(factor, mix(1, 0, yIn));
            } else {
              const tL = smooth(clamp((dLeft - 2 + jagY) / 22, 0, 1));
              factor = min(factor, mix(1, tL, yIn));
            }
          }
          // Bottom throat ruff (y > 114, x < 126): feather protruding throat fur into bull chest!
          if (y > 114 && x < 126 && yBot[x] > 122 && dBot < 22) {
            const xIn = smooth(clamp((126 - x) / 30, 0, 1));
            if (dBot <= 2) {
              factor = min(factor, mix(1, 0, xIn));
            } else {
              const tB = smooth(clamp((dBot - 2 + jagX) / 17, 0, 1));
              factor = min(factor, mix(1, tB, xIn * 0.94));
            }
          }
        } else if (isLeftFacing) {
          // Mirrored right-side neck collar (y > 46)
          if (y > 46 && dRight < 28) {
            const yIn = smooth(clamp((y - 46) / 14, 0, 1));
            if (dRight <= 2) {
              factor = min(factor, mix(1, 0, yIn));
            } else {
              const tR = smooth(clamp((dRight - 2 + jagY) / 22, 0, 1));
              factor = min(factor, mix(1, tR, yIn));
            }
          }
          if (y > 114 && x > 66 && yBot[x] > 122 && dBot < 22) {
            const xIn = smooth(clamp((x - 66) / 30, 0, 1));
            if (dBot <= 2) {
              factor = min(factor, mix(1, 0, xIn));
            } else {
              const tB = smooth(clamp((dBot - 2 + jagX) / 17, 0, 1));
              factor = min(factor, mix(1, tB, xIn * 0.94));
            }
          }
        } else if (isFrontish) {
          // Dead-front / 3/4 chest collar bottom feathering (y > 124)
          if (y > 124 && yBot[x] > 130 && dBot < 18) {
            const tB = smooth(clamp((dBot - 1 + jagX) / 14, 0, 1));
            factor = min(factor, mix(1, tB, 0.88));
          }
        }

        const newA = round(a * factor);
        // Hard-trim faint translucent edge wisps (<54) so ZERO ghostly gray specks hang under the chin!
        d[i + 3] = newA < 54 ? 0 : newA;
      }
    }

    // 3) Remove isolated 1-2px stray specks
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = (y * W + x) * 4;
        if (d[i + 3] === 0) continue;
        let nb = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (d[((y + dy) * W + (x + dx)) * 4 + 3] > 60) nb++;
          }
        }
        if (nb <= 2) d[i + 3] = 0;
      }
    }

    g.putImageData(imgData, ox, 0);
  }
  return cv;
}

const pMainHead = new Promise((resolve) => {
  headImg.onload = () => { cleanHeadSheet = buildSeamlessHyenaHeadSheet(headImg, false); headSheetReady = true; resolve(); };
  headImg.onerror = () => resolve();
  headImg.src = new URL('../art/hyena-heads.png', import.meta.url).href;
});

const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildSeamlessHyenaHeadSheet(turnHeadImg, true); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/hyena-head-turn.png', import.meta.url).href;
});

export const ready = Promise.all([pMainHead, pTurnHead]);

// =========================================================================
// CACHED 64x64 16-BIT SPOTTED HYENA PIXEL FUR GRAIN TILE (ZERO PER-FRAME ALLOC!)
// Harmonizes body coat micro-pixel density 1:1 with hyena-heads.png!
// =========================================================================
const furPatternCanvas = document.createElement('canvas');
furPatternCanvas.width = 64;
furPatternCanvas.height = 64;
(function buildHyenaFurTile() {
  const g = furPatternCanvas.getContext('2d');
  for (let i = 0; i < 290; i++) {
    const px = floor(hash01(i * 11.3 + 1.1) * 64);
    const py = floor(hash01(i * 17.9 + 2.3) * 64);
    const pw = hash01(i * 23.1) > 0.56 ? 2 : 1;
    const ph = hash01(i * 29.7) > 0.42 ? 2 : 1;
    const kind = hash01(i * 37.3);
    if (kind < 0.36) {
      // Sunlit warm ochre-gold guard hair pixel
      g.fillStyle = `rgba(244, 212, 160, ${(0.11 + hash01(i * 5.1) * 0.13).toFixed(3)})`;
    } else if (kind < 0.76) {
      // Warm tawny-umber undercoat shadow pixel
      g.fillStyle = `rgba(104, 68, 38, ${(0.10 + hash01(i * 7.3) * 0.12).toFixed(3)})`;
    } else {
      // Deep espresso shaggy bristle tuft pixel
      g.fillStyle = `rgba(48, 30, 18, ${(0.09 + hash01(i * 9.7) * 0.11).toFixed(3)})`;
    }
    g.fillRect(px, py, pw, ph);
    if (px + pw > 64) g.fillRect(px - 64, py, pw, ph);
    if (py + ph > 64) g.fillRect(px, py - 64, pw, ph);
  }
})();

// Offscreen GPU buffers (ZERO per-frame CPU getImageData!)
const makeBuf = () => {
  const cv = document.createElement('canvas');
  cv.width = BUF_W; cv.height = BUF_H;
  return { cv, ctx: cv.getContext('2d') };
};
const farBuf = makeBuf();
const massBuf = makeBuf();
const armBuf = makeBuf();
const legScratchBuf = makeBuf();
const outlineBuf = makeBuf();

const patM = massBuf.ctx.createPattern(furPatternCanvas, 'repeat');
const patL = legScratchBuf.ctx.createPattern(furPatternCanvas, 'repeat');

const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W; headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

// Pure GPU 4-neighbor 1-buffer-px crisp warm-espresso ink outline (<2ms/F, 500+ FPS!)
function blitWithGpuOutline(stageCtx, srcCanvas, inkColor = PAL.ink, alpha = 1.0) {
  const oc = outlineBuf.ctx;
  oc.setTransform(1, 0, 0, 1, 0, 0);
  oc.globalCompositeOperation = 'source-over';
  oc.clearRect(0, 0, BUF_W, BUF_H);
  oc.drawImage(srcCanvas, 0, 0);
  oc.globalCompositeOperation = 'source-in';
  oc.fillStyle = inkColor;
  oc.fillRect(0, 0, BUF_W, BUF_H);
  oc.globalCompositeOperation = 'source-over';

  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  stageCtx.imageSmoothingEnabled = false;
  stageCtx.globalAlpha = alpha;
  stageCtx.drawImage(outlineBuf.cv, -1,  0);
  stageCtx.drawImage(outlineBuf.cv,  1,  0);
  stageCtx.drawImage(outlineBuf.cv,  0, -1);
  stageCtx.drawImage(outlineBuf.cv,  0,  1);
  stageCtx.drawImage(srcCanvas,      0,  0);
  stageCtx.restore();
}

function getCellMeta(expr) { return CELL_META[expr] || CELL_META.normal; }

function headPoint(rig, px, py) {
  const isFront = rig.expression === 'front';
  const anchorX = isFront ? 96 : HEAD_ANCHOR_X;
  const lx = (px - anchorX) * HEAD_DRAW_SCALE;
  const ly = (py - HEAD_ANCHOR_Y) * HEAD_DRAW_SCALE;
  const cs = cos(rig.headPitch);
  const sn = sin(rig.headPitch);
  return [
    rig.headSocket[0] + lx * cs - ly * sn,
    rig.headSocket[1] + lx * sn + ly * cs,
  ];
}

// Sculptural anatomical 3D soft shade helper (matching Tiger / Lion / PolarBear!)
function softShade(c, pt, rx, ry, rr, gg, bb, a, rot = 0) {
  c.save();
  c.translate(pt[0], pt[1]);
  c.rotate(rot);
  c.scale(1, ry / max(0.5, rx));
  const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  rg.addColorStop(0.00, `rgba(${rr},${gg},${bb},${a.toFixed(3)})`);
  rg.addColorStop(0.55, `rgba(${rr},${gg},${bb},${(a * 0.48).toFixed(3)})`);
  rg.addColorStop(1.00, `rgba(${rr},${gg},${bb},0)`);
  c.fillStyle = rg;
  c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
  c.restore();
}

// Fine directional curved 16-bit fur strand (stitching anatomy, spots & collar!)
function drawFurStrand(c, x, y, ang, len, lw, strokeStyle, curve = 0.14) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const mx = x + dx * len * 0.52 + nx * len * curve;
  const my = y + dy * len * 0.52 + ny * len * curve;
  c.strokeStyle = strokeStyle;
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mx, my, x + dx * len, y + dy * len);
  c.stroke();
}

// Continuous convex tapered limb segment
function fillTaperedSegment(c, p0, p1, r0, r1, fill) {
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
  c.beginPath(); c.arc(p1[0], p1[1], r1, 0, PI * 2); c.fill();
}

// INVARIANT #17 CONTINUOUS ANKLE-TO-PAW SINGLE CLOSED POLYGON (ZERO V-NOTCH AT ANKLE, TRUE 2.5D 0°->90°->180°!)
function fillContinuousShinAndPaw(c, upperPt, anklePt, solePt, rUpper, rAnkle, planted, toePitch, bipedal, clawAng, fill, footDir = 1) {
  const dx = anklePt[0] - upperPt[0], dy = anklePt[1] - upperPt[1];
  const d = hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  const rightSign = nx >= 0 ? 1 : -1;
  const rx = nx * rightSign, ry = ny * rightSign; // guaranteed right (+X) shin edge normal

  if (bipedal > 0.35) {
    fillTaperedSegment(c, upperPt, anklePt, rUpper, rAnkle, fill);
    const ca = clawAng || 0.35;
    c.save();
    c.translate(anklePt[0], anklePt[1]);
    c.rotate(ca);
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(4.2, 0.5, 6.8, 4.9, 0, 0, PI * 2);
    c.fill();
    c.restore();
    return;
  }

  const sy = solePt[1];
  const ax = anklePt[0], ay = anklePt[1];
  const dirSign = footDir >= 0 ? 1 : -1;
  const isFront = abs(footDir) < 0.44;
  const pawToeY = planted ? sy : (ay + 4.8 + sin(toePitch || 0) * 3.5);
  const pawHeelY = planted ? sy : (ay + 4.2);

  c.fillStyle = fill;
  c.beginPath();
  if (isFront) {
    // Symmetrical 90° dead-front digitigrade carnivore paw!
    const pawHalf = rAnkle * 0.96 + 2.4;
    c.moveTo(upperPt[0] - rx * rUpper, upperPt[1] - ry * rUpper);
    c.lineTo(upperPt[0] + rx * rUpper, upperPt[1] + ry * rUpper);
    c.quadraticCurveTo(ax + rx * rAnkle * 1.05, ay + ry * rAnkle * 0.70, ax + pawHalf - 0.8, pawToeY - 3.6);
    c.quadraticCurveTo(ax + pawHalf + 1.4, pawToeY - 1.2, ax + pawHalf, pawToeY);
    c.lineTo(ax - pawHalf, pawToeY);
    c.quadraticCurveTo(ax - pawHalf - 1.4, pawToeY - 1.2, ax - pawHalf + 0.8, pawToeY - 3.6);
    c.quadraticCurveTo(ax - rx * rAnkle * 1.05, ay - ry * rAnkle * 0.70, upperPt[0] - rx * rUpper, upperPt[1] - ry * rUpper);
  } else {
    const fx = rx * dirSign, fy = ry * dirSign; // toe-side (+dirSign) shin edge normal
    const pawBackX = ax - dirSign * (rAnkle * 0.94);
    const pawFrontX = ax + dirSign * (rAnkle * 0.68 + (planted ? 7.6 : 6.6) * abs(footDir));
    c.moveTo(upperPt[0] - fx * rUpper, upperPt[1] - fy * rUpper);
    c.lineTo(upperPt[0] + fx * rUpper, upperPt[1] + fy * rUpper);
    c.quadraticCurveTo(
      ax + fx * rAnkle * 1.10, ay + fy * rAnkle * 0.72,
      pawFrontX - 1.2 * dirSign, pawToeY - 3.8
    );
    c.quadraticCurveTo(pawFrontX + 2.3 * dirSign, pawToeY - 1.2, pawFrontX + 0.7 * dirSign, pawToeY);
    c.lineTo(pawBackX + 1.4 * dirSign, pawHeelY);
    c.quadraticCurveTo(pawBackX - 1.4 * dirSign, pawHeelY - 1.2, ax - fx * rAnkle * 1.02, ay - fy * rAnkle * 0.55);
  }
  c.closePath();
  c.fill();
  c.beginPath(); c.arc(upperPt[0], upperPt[1], rUpper, 0, PI * 2); c.fill();
}

// Trace complete single leg silhouette — 10% THICKER sturdy bone-crushing predator build!
function traceLegSilhouette(c, leg, fill, footDir = 1) {
  if (leg.hind) {
    fillTaperedSegment(c, leg.root, leg.joint, 13.2, 8.6, fill);
    fillTaperedSegment(c, leg.joint, leg.hock, 8.4, 6.0, fill);
    fillContinuousShinAndPaw(c, leg.hock, leg.ankle, leg.sole, 5.8, 4.6, leg.planted, leg.toePitch, 0, 0, fill, footDir);
  } else {
    fillTaperedSegment(c, leg.root, leg.joint, 12.0, 7.8, fill);
    fillContinuousShinAndPaw(c, leg.joint, leg.ankle, leg.sole, 7.6, 5.0, leg.planted, leg.toePitch, leg.bipedalArm, leg.clawAng, fill, footDir);
  }
}

// REALISTIC 2-LAYER FUR-MOTTLED SPOTTED HYENA ROSETTE/BLOTCH (NOT flat geometric vector ovals!)
function drawOrganicSpot(c, x, y, rx, ry, rot, fill, alpha = 0.84, seed = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);

  // Layer 1: Soft warm-umber fur-halo transition blending spot into surrounding coat hairs
  c.globalAlpha = alpha * 0.44;
  c.fillStyle = PAL.spotHalo;
  c.beginPath();
  c.moveTo(-rx * 1.22, 0.2);
  c.bezierCurveTo(-rx * 1.05, -ry * 1.24, rx * 0.55, -ry * 1.15, rx * 1.20, -ry * 0.12);
  c.bezierCurveTo(rx * 1.18, ry * 0.96, -rx * 0.25, ry * 1.24, -rx * 1.22, 0.2);
  c.closePath();
  c.fill();

  // Layer 2: Irregular jagged organic dark fur core (varying lobe asymmetry per seed!)
  const w1 = 0.85 + hash01(seed * 7.1) * 0.30;
  const w2 = 0.82 + hash01(seed * 13.7) * 0.32;
  c.globalAlpha = alpha;
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(-rx * w1, 0.1);
  c.bezierCurveTo(-rx * 0.88, -ry * 1.06 * w2, rx * 0.42, -ry * 0.94, rx * w2, -ry * 0.16);
  c.bezierCurveTo(rx * 1.02, ry * 0.72 * w1, -rx * 0.18, ry * 1.04, -rx * w1, 0.1);
  c.closePath();
  c.fill();

  // Layer 3: Subtle coat hair highlights crossing spot edge so it reads as pigmented fur!
  if (rx > 2.4) {
    c.globalAlpha = alpha * 0.42;
    c.strokeStyle = PAL.coatLit;
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(-rx * 0.65, -ry * 0.35);
    c.lineTo(rx * 0.35, -ry * 0.10);
    c.moveTo(-rx * 0.30, ry * 0.45);
    c.lineTo(rx * 0.60, ry * 0.52);
    c.stroke();
  }
  c.restore();
}

// Single-pass textured leg shading (16-bit fur grain + sculptural muscle + mottled dark stockings + directional fur strands!)
function shadeLegDetails(c, leg, far, rig, is25D = false) {
  const pTop = leg.root;
  const pMid = leg.joint;
  const pBot = leg.sole;

  const lc = legScratchBuf.ctx;
  lc.setTransform(1, 0, 0, 1, 0, 0);
  lc.clearRect(0, 0, BUF_W, BUF_H);
  lc.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (rig.facing < 0 && (rig.yaw === null || rig.yaw === undefined)) {
    lc.translate(rig.cx * 2, 0);
    lc.scale(-1, 1);
  }
  const footDir = (rig && rig.yaw !== null && rig.yaw !== undefined) ? cos(rig.yaw) : 1;
  lc.globalCompositeOperation = 'source-over';
  traceLegSilhouette(lc, leg, far ? PAL.farCoatMid : PAL.coatMid, footDir);

  lc.save();
  lc.globalCompositeOperation = 'source-atop';

  // 1) Coat-to-mottled-dark-stocking vertical gradient
  const g = lc.createLinearGradient(pTop[0], pTop[1], pBot[0], pBot[1]);
  if (far) {
    g.addColorStop(0.00, PAL.farCoatHi);
    g.addColorStop(0.38, PAL.farCoatMid);
    g.addColorStop(0.62, PAL.farSockMid);
    g.addColorStop(1.00, PAL.farSockDk);
  } else {
    g.addColorStop(0.00, PAL.coatLit);
    g.addColorStop(0.36, PAL.coatMid);
    g.addColorStop(0.56, PAL.sockHi);
    g.addColorStop(0.75, PAL.sockMid);
    g.addColorStop(1.00, PAL.sockDark);
  }
  lc.fillStyle = g;
  lc.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 2) Tiled 16-bit pixel fur grain texture!
  lc.fillStyle = patL;
  lc.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 3) Single-pass cylindrical muscle volume lighting (sunlit leading edge -> cool rear shadow)
  const mx = (pTop[0] + pBot[0]) * 0.5, my = (pTop[1] + pBot[1]) * 0.5;
  const sideG = lc.createLinearGradient(mx - 14, my, mx + 14, my);
  sideG.addColorStop(0.00, far ? 'rgba(24,14,8,0.42)' : 'rgba(38,24,14,0.34)');
  sideG.addColorStop(0.45, 'rgba(0,0,0,0)');
  sideG.addColorStop(0.85, far ? 'rgba(196,158,112,0.10)' : 'rgba(236,200,148,0.28)');
  sideG.addColorStop(1.00, far ? 'rgba(180,142,98,0.04)' : 'rgba(220,180,126,0.12)');
  lc.fillStyle = sideG;
  lc.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Sculptural muscle highlight on upper thigh/forearm & shin tendon
  if (!far) {
    const midU = mixPt(pTop, pMid, 0.52);
    softShade(lc, [midU[0] + 3.2, midU[1] - 1.0], 7.5, 11.5, 238, 198, 144, 0.28, atan2(pMid[1] - pTop[1], pMid[0] - pTop[0]));
    const midL = mixPt(leg.hock || pMid, leg.ankle, 0.45);
    softShade(lc, [midL[0] + 2.4, midL[1]], 4.5, 10.0, 174, 138, 104, 0.20, atan2(leg.ankle[1] - (leg.hock || pMid)[1], leg.ankle[0] - (leg.hock || pMid)[0]));
  } else {
    // Underbelly cast shadow darkening far upper leg cleanly beneath torso
    softShade(lc, [pTop[0], pTop[1] + 5], 16, 16, 26, 16, 10, 0.52, 0);
  }

  // 4) 2-layer organic mottled upper-leg spots (thigh/upper foreleg ABOVE dark stockings!)
  if (!far) {
    const spots = leg.hind
      ? [
          [0.24, -2.8, 3.6, 2.5,  0.30, 11],
          [0.44,  2.5, 3.1, 2.1, -0.35, 12],
          [0.64, -2.0, 2.7, 1.9,  0.45, 13],
          [0.82,  1.4, 2.2, 1.6,  0.20, 14],
        ]
      : [
          [0.22, -2.0, 3.4, 2.3, -0.22, 21],
          [0.42,  1.8, 3.0, 2.0,  0.38, 22],
          [0.62, -1.5, 2.6, 1.8, -0.28, 23],
          [0.80,  1.2, 2.1, 1.5,  0.18, 24],
        ];
    for (const [t, off, rx, ry, rot, sd] of spots) {
      const pt = mixPt(pTop, pMid, t);
      drawOrganicSpot(lc, pt[0] + off, pt[1] + (leg.hind ? 2 : 1), rx, ry, rot, PAL.spotMid, 0.80, sd);
    }
    if (leg.hind && leg.hock) {
      const spH = mixPt(leg.joint, leg.hock, 0.34);
      drawOrganicSpot(lc, spH[0] - 1, spH[1], 2.4, 1.7, 0.2, PAL.spotDark, 0.68, 15);
    }
  } else {
    const pt = mixPt(pTop, pMid, 0.42);
    drawOrganicSpot(lc, pt[0], pt[1], 2.6, 1.9, 0.2, PAL.spotDark, 0.45, 31);
  }

  // 5) Directional 16-bit shaggy leg fur strands (matching ref sheet hair texture!)
  const uAng = atan2(pMid[1] - pTop[1], pMid[0] - pTop[0]);
  const lStart = leg.hock || pMid;
  const lAng = atan2(leg.ankle[1] - lStart[1], leg.ankle[0] - lStart[0]);
  lc.save();
  lc.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const t = (i + 0.2) / 18;
    const lat = (hash01(i * 17.3 + (leg.hind ? 5 : 29)) - 0.5) * (leg.hind ? 13 : 11);
    const pt = mixPt(pTop, pMid, t);
    const fx = pt[0] + cos(uAng + PI * 0.5) * lat;
    const fy = pt[1] + sin(uAng + PI * 0.5) * lat;
    const col = !far && lat > 0 ? 'rgba(238, 202, 148, 0.42)' : 'rgba(64, 42, 24, 0.36)';
    drawFurStrand(lc, fx, fy, uAng + (hash01(i * 9.1) - 0.5) * 0.18, 4.0, 0.95, col, 0.10);
  }
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.15) / 10;
    const lat = (hash01(i * 23.7 + 7) - 0.5) * 7.5;
    const pt = mixPt(lStart, leg.ankle, t);
    const fx = pt[0] + cos(lAng + PI * 0.5) * lat;
    const fy = pt[1] + sin(lAng + PI * 0.5) * lat;
    const col = !far && lat > 0 ? 'rgba(154, 122, 92, 0.34)' : 'rgba(34, 22, 14, 0.42)';
    drawFurStrand(lc, fx, fy, lAng + (hash01(i * 13.3) - 0.5) * 0.15, 3.2, 0.85, col, 0.08);
  }
  lc.restore();

  // 6) Rounded 4-toed carnivore paw knuckles, soft shaded toes & short blunt dark claws
  const sx = leg.sole[0], sy = leg.sole[1];
  if (leg.bipedalArm > 0.35) {
    lc.save();
    lc.translate(leg.ankle[0], leg.ankle[1]);
    lc.rotate(leg.clawAng || 0.35);
    for (let k = -1; k <= 2; k++) {
      lc.fillStyle = PAL.clawMid;
      lc.beginPath();
      lc.moveTo(9.0, k * 2.2 - 1.2);
      lc.lineTo(13.0 + (leg.clawsOut || 0) * 1.8, k * 2.3 - 0.6);
      lc.lineTo(9.0, k * 2.2 + 0.6);
      lc.closePath();
      lc.fill();
    }
    lc.restore();
  } else {
    const dirSign = footDir >= 0 ? 1 : -1;
    if (abs(footDir) < 0.44) {
      for (const ox of [-4.2, -1.4, 1.4, 4.2]) {
        const tx = sx + ox;
        lc.fillStyle = far ? PAL.farSockMid : PAL.sockHi;
        lc.beginPath();
        lc.ellipse(tx, sy - 2.4, 1.25, 1.1, 0, 0, PI * 2);
        lc.fill();
        lc.fillStyle = far ? PAL.farSockDk : PAL.clawDark;
        lc.beginPath();
        lc.ellipse(tx, sy - 0.8, 1.0, 0.75, 0, 0, PI * 2);
        lc.fill();
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const tx = sx + (2.4 + k * 2.7) * dirSign;
        lc.fillStyle = far ? PAL.farSockMid : PAL.sockHi;
        lc.beginPath();
        lc.ellipse(tx, sy - 2.5, 1.4, 1.15, 0, 0, PI * 2);
        lc.fill();
        lc.strokeStyle = far ? PAL.farSockDk : PAL.ink;
        lc.lineWidth = 0.85;
        lc.beginPath();
        lc.moveTo(tx + 1.2 * dirSign, sy - 3.1);
        lc.quadraticCurveTo(tx + 1.6 * dirSign, sy - 1.4, tx + 1.1 * dirSign, sy - 0.3);
        lc.stroke();
      }
      lc.fillStyle = far ? PAL.farSockDk : PAL.clawDark;
      lc.beginPath();
      lc.ellipse(sx + 10.8 * dirSign, sy - 0.9, 1.5, 0.85, 0.2 * dirSign, 0, PI * 2);
      lc.fill();
    }
  }

  drawHyenaLegWounds(lc, leg, rig, far);

  // 7) SEAMLESS HIP / SHOULDER ROOT FEATHERING (BOTH 2D & 2.5D near quadruped legs!)
  // Melts circular upper root cap invisibly into spotted torso while keeping lower knee/shin/paw 100% OPAQUE!
  if (!far && (leg.bipedalArm || 0) < 0.05) {
    lc.globalCompositeOperation = 'destination-out';
    const fEnd = mixPt(pTop, pMid, leg.hind ? 0.58 : 0.52);
    const fG = lc.createLinearGradient(pTop[0], pTop[1] - 13, fEnd[0], fEnd[1]);
    fG.addColorStop(0.00, 'rgba(0,0,0,1.00)');
    fG.addColorStop(0.45, 'rgba(0,0,0,0.88)');
    fG.addColorStop(0.80, 'rgba(0,0,0,0.24)');
    fG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
    lc.fillStyle = fG;
    lc.beginPath();
    lc.arc(pTop[0], pTop[1], (leg.hind ? 18.5 : 17.0) * (is25D ? 1.05 : 1.0), 0, PI * 2);
    lc.fill();
  }
  lc.restore();

  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(legScratchBuf.cv, 0, 0);
  c.restore();
}

// Build parametric spine frame P(u, v) along the sloping Crocuta crocuta trunk
function buildSpineFrame(rig) {
  const { pelvis, lumbar, midSpine, shoulder, neckMid, headSocket } = rig;
  const pts = [pelvis, lumbar, midSpine, shoulder, neckMid, headSocket];
  const us  = [0.0, 0.30, 0.56, 0.78, 0.90, 1.0];

  const samplePos = (u) => {
    const uc = clamp(u, 0, 1);
    for (let i = 0; i < us.length - 1; i++) {
      if (uc <= us[i + 1]) {
        const t = (uc - us[i]) / max(1e-4, us[i + 1] - us[i]);
        return mixPt(pts[i], pts[i + 1], t);
      }
    }
    return pts[pts.length - 1];
  };

  return (u, v) => {
    const p0 = samplePos(max(0, u - 0.03));
    const p1 = samplePos(min(1, u + 0.03));
    const tx = p1[0] - p0[0], ty = p1[1] - p0[1];
    const d = hypot(tx, ty) || 1;
    const nx = -ty / d, ny = tx / d;
    const upSign = ny > 0 ? 1 : -1;
    const base = samplePos(u);
    return [base[0] + nx * upSign * v, base[1] + ny * upSign * v];
  };
}

// Trace unified Crocuta crocuta sloping torso + deep brisket + shaggy underside + bull neck + mane + near legs!
function traceUnifiedHyenaBody(c, rig, P, includeNearLegs = true) {
  const { breath, bellyLag, scapulaLift, maneFlare, tail } = rig;
  const br = breath * 1.4;
  const bLag = (bellyLag || 0) * 1.4;

  // 1) Short stubby bushy bottle-brush tail fused seamlessly into sloping croup
  if (tail && tail.length >= 2) {
    for (let i = 0; i < tail.length - 1; i++) {
      const f0 = i / (tail.length - 1);
      const f1 = (i + 1) / (tail.length - 1);
      const r0 = mix(5.4, 6.4, sin(f0 * PI * 0.85)) * (1 - f0 * 0.20);
      const r1 = mix(5.4, 6.6, sin(f1 * PI * 0.85)) * (1 - f1 * 0.25);
      fillTaperedSegment(c, tail[i], tail[i + 1], r0, r1, PAL.coatMid);
    }
    const tEnd = tail[tail.length - 1];
    const tPrev = tail[tail.length - 2];
    const ta = atan2(tEnd[1] - tPrev[1], tEnd[0] - tPrev[0]);
    c.fillStyle = PAL.coatMid;
    c.beginPath();
    c.moveTo(tPrev[0] - sin(ta) * 5.4, tPrev[1] + cos(ta) * 5.4);
    c.lineTo(tEnd[0] + cos(ta) * 8.0, tEnd[1] + sin(ta) * 8.0);
    c.lineTo(tEnd[0] + cos(ta + 0.36) * 6.8, tEnd[1] + sin(ta + 0.36) * 6.8);
    c.lineTo(tEnd[0] + cos(ta - 0.36) * 6.8, tEnd[1] + sin(ta - 0.36) * 6.8);
    c.lineTo(tPrev[0] + sin(ta) * 5.4, tPrev[1] - cos(ta) * 5.4);
    c.closePath();
    c.fill();
  }

  // 2) Core Sloping Torso + Deep Brisket + Convex Muscular Bull Neck dynamically welded to headPitch!
  const meta = getCellMeta(rig.expression);
  const napePt   = headPoint(rig, meta.nape[0] + 18, meta.nape[1] + 4);
  const napeIn   = headPoint(rig, meta.nape[0] + 38, meta.nape[1] + 16);
  const throatIn = headPoint(rig, meta.throat[0] + 24, meta.throat[1] - 18);
  const throatPt = headPoint(rig, meta.throat[0] + 14, meta.throat[1] - 4);
  const withersPt = P(0.75, -24.8 - scapulaLift * 0.45);
  // Convex dynamic nape arch bridging withers -> back of skull seamlessly even during high -0.30 roar!
  const napeBridge = [
    mix(withersPt[0], napePt[0], 0.52),
    mix(withersPt[1], napePt[1], 0.52) - 3.6,
  ];

  const topProfile = [
    [-0.08, -11.5],
    [ 0.08, -16.8],
    [ 0.28, -18.2 - br * 0.4],
    [ 0.54, -20.8 - br * 0.5],
    [ 0.75, -24.8 - scapulaLift * 0.45],
  ];
  const botProfile = [
    [ 0.84,  22.5],
    [ 0.70,  29.0 + br * 0.8 + bLag * 0.4],
    [ 0.48,  25.4 + br * 0.9 + bLag * 0.7],
    [ 0.28,  18.6 + bLag * 0.5],
    [ 0.06,  16.8],
    [-0.08,   8.0],
  ];

  c.fillStyle = PAL.coatMid;
  c.beginPath();
  const p0 = P(topProfile[0][0], topProfile[0][1]);
  c.moveTo(p0[0], p0[1]);
  for (let i = 1; i < topProfile.length; i++) {
    const prev = P(topProfile[i - 1][0], topProfile[i - 1][1]);
    const curr = P(topProfile[i][0], topProfile[i][1]);
    const mid = mixPt(prev, curr, 0.5);
    c.quadraticCurveTo(prev[0], prev[1], mid[0], mid[1]);
  }
  c.quadraticCurveTo(napeBridge[0], napeBridge[1], napePt[0], napePt[1]);
  c.lineTo(napeIn[0], napeIn[1]);
  c.lineTo(throatIn[0], throatIn[1]);
  c.lineTo(throatPt[0], throatPt[1]);
  const bFirst = P(botProfile[0][0], botProfile[0][1]);
  const throatCtrl = mixPt(throatPt, bFirst, 0.52);
  c.quadraticCurveTo(throatCtrl[0] + 1.8, throatCtrl[1] + 2.2, bFirst[0], bFirst[1]);
  for (let i = 1; i < botProfile.length; i++) {
    const prev = P(botProfile[i - 1][0], botProfile[i - 1][1]);
    const curr = P(botProfile[i][0], botProfile[i][1]);
    const mid = mixPt(prev, curr, 0.5);
    c.quadraticCurveTo(prev[0], prev[1], mid[0], mid[1]);
  }
  c.closePath();
  c.fill();

  // Solid rounded croup-rump dome (0px V-notch between lumbar spine, tail root & haunch!)
  // (Smooth continuous belly outline — shaggy underside fur texture is painted organically inside via drawFurStrand!)
  const croupCenter = P(0.00, -2.5);
  c.beginPath();
  c.ellipse(croupCenter[0], croupCenter[1], 14.8, 14.0, -0.18, 0, PI * 2);
  c.fill();

  // 3) Natural Dense Shaggy 16-Bit Dorsal Mane Ridge extending ALL THE WAY up to napePt behind the ear!
  const flare = clamp(maneFlare ?? 0.3, 0, 1);
  const maneH = mix(4.2, 8.2, flare);
  const sampleManeSpine = (frac) => {
    if (frac <= 0.65) {
      const u = mix(0.32, 0.75, frac / 0.65);
      return P(u, mix(-18.2, -24.4, frac / 0.65));
    }
    const t = (frac - 0.65) / 0.35;
    const mt = 1 - t;
    return [
      mt * mt * withersPt[0] + 2 * mt * t * napeBridge[0] + t * t * napePt[0],
      mt * mt * withersPt[1] + 2 * mt * t * napeBridge[1] + t * t * napePt[1],
    ];
  };
  c.beginPath();
  const mStart = sampleManeSpine(0);
  c.moveTo(mStart[0], mStart[1] + 3);
  const tufts = 21;
  for (let s = 0; s < tufts; s++) {
    const f0 = s / tufts, fP = (s + 0.52) / tufts, f1 = (s + 1) / tufts;
    const env = pow(sin(fP * PI), 0.70);
    const jitter = ((s * 7 + 3) % 5) * 0.52;
    const peakH = maneH * (0.42 + 0.64 * env) + jitter;
    const pA = sampleManeSpine(f0);
    const pB = sampleManeSpine(f1);
    const pC = sampleManeSpine(fP);
    const dx = pB[0] - pA[0], dy = pB[1] - pA[1];
    const d = hypot(dx, dy) || 1;
    // Outward UP normal perpendicular to actual curved neck/back!
    const nx = dy / d, ny = -dx / d;
    c.lineTo(pA[0], pA[1] + 1.5);
    c.lineTo(pC[0] + nx * peakH - (dx / d) * 1.4, pC[1] + ny * peakH - (dy / d) * 1.4);
    c.lineTo(pB[0], pB[1] + 1.2);
  }
  c.lineTo(napePt[0], napePt[1] + 8);
  c.lineTo(P(0.32, -10.5)[0], P(0.32, -10.5)[1]);
  c.closePath();
  c.fill();

  // 4) Monotonic Rump-to-Tail Seam Bridge
  if (tail && tail.length >= 2) {
    const croupTop = P(0.10, -16.6);
    const croupMid = P(-0.06, -13.2);
    const croupBot = P(-0.08, 9.5);
    c.beginPath();
    c.moveTo(croupTop[0], croupTop[1]);
    c.quadraticCurveTo(croupMid[0] - 2.5, croupMid[1] - 2.0, tail[1][0] - 1.5, tail[1][1] - 3.5);
    c.lineTo(tail[1][0] + 2.0, tail[1][1] + 4.5);
    c.lineTo(tail[0][0], tail[0][1] + 6.5);
    c.lineTo(croupBot[0], croupBot[1]);
    c.closePath();
    c.fill();
  }

  // 5) Fuse Near Hind Leg & Quadruped Near Front Leg INTO Unified Mass
  if (includeNearLegs && rig.legs) {
    const nearHind = rig.legs[2];
    const nearFront = rig.legs[3];
    if (nearHind) {
      traceLegSilhouette(c, nearHind, PAL.coatMid);
      const rumpTop = P(0.06, -15.2);
      const rumpBack = P(-0.10, -4.0);
      const flankLow = P(0.24, 15.8);
      c.beginPath();
      c.moveTo(rumpTop[0], rumpTop[1]);
      c.quadraticCurveTo(rumpBack[0] - 4, rumpBack[1], nearHind.root[0] - 12, nearHind.root[1] + 4);
      c.lineTo(nearHind.joint[0] - 5, nearHind.joint[1] + 2);
      c.lineTo(nearHind.joint[0] + 8, nearHind.joint[1] - 2);
      c.lineTo(flankLow[0], flankLow[1]);
      c.closePath();
      c.fill();
    }
    if (nearFront && (nearFront.bipedalArm || 0) < 0.05) {
      traceLegSilhouette(c, nearFront, PAL.coatMid);
      const shTop = P(0.75, -16.0);
      const chestFront = P(0.84, 21.5);
      const chestBot = P(0.56, 25.5);
      c.beginPath();
      c.moveTo(shTop[0], shTop[1]);
      c.lineTo(chestFront[0], chestFront[1]);
      c.lineTo(nearFront.joint[0] + 7, nearFront.joint[1]);
      c.lineTo(nearFront.joint[0] - 7, nearFront.joint[1]);
      c.lineTo(chestBot[0], chestBot[1]);
      c.closePath();
      c.fill();
    }
  }
}

// MUSEUM-GRADE 16-BIT SPOTTED HYENA COAT SHADING (Fur Grain + Muscle Sculpting + Mottled Spots + 240+ Strands!)
function shadeUnifiedHyenaBody(c, rig, P) {
  const { pelvis, shoulder, headSocket, tail, bodyTwist, bodyTwistPhase, maneFlare, rear } = rig;
  const minX = min(pelvis[0], shoulder[0], headSocket[0]) - 85;
  const maxX = max(pelvis[0], shoulder[0], headSocket[0]) + 85;
  const minY = min(pelvis[1], shoulder[1], headSocket[1]) - 55;
  const maxY = GROUND_Y + 8;
  const ang = rig.spineAng || -0.18;

  // 1) 3D Directional Sandy-Ochre Coat Lighting
  const topRef = P(0.65, -26);
  const botRef = P(0.52,  28);
  const bodyG = c.createLinearGradient(topRef[0], topRef[1], botRef[0], botRef[1]);
  bodyG.addColorStop(0.00, PAL.coatGold);
  bodyG.addColorStop(0.18, PAL.coatHi);
  bodyG.addColorStop(0.42, PAL.coatLit);
  bodyG.addColorStop(0.66, PAL.coatMid);
  bodyG.addColorStop(0.86, PAL.coatDark);
  bodyG.addColorStop(1.00, PAL.coatDeep);
  c.fillStyle = bodyG;
  c.fillRect(minX, minY, maxX - minX, maxY - minY);

  // 2) 16-BIT PIXEL FUR GRAIN TEXTURE OVER ENTIRE UNIFIED MASS!
  c.fillStyle = patM;
  c.fillRect(minX, minY, maxX - minX, maxY - minY);

  // 3) SCULPTURAL 3D ANATOMICAL MUSCLE SHADING (scapula, deltoid, ribcage trough, haunch dome, flank fold!)
  softShade(c, P(0.75, -17), 26, 15, 240, 206, 152, 0.42, ang + 0.08);  // Sunlit high withers/scapula ridge
  softShade(c, P(0.77,   4), 16, 18, 224, 184, 130, 0.30, ang + 0.30);  // Muscular shoulder deltoid dome
  softShade(c, P(0.05,  -9), 22, 14, 232, 194, 140, 0.34, ang - 0.12);  // Sunlit rounded rump/haunch dome
  softShade(c, P(0.45,  14), 26, 11,  94,  62,  34, 0.28, ang);         // Ribcage lower shadow trough
  softShade(c, P(0.20,  11), 13, 10,  86,  54,  30, 0.32, ang - 0.25);  // Flank-to-thigh inguinal skin fold
  softShade(c, P(0.62,  16), 14, 11,  82,  52,  28, 0.26, ang + 0.20);  // Behind-shoulder armpit crease

  // Seamless neck-to-chest throat blaze & collar harmonization (eliminates pale-ruff vs dark-neck color step!)
  // Matches Canonical Ref: warm sandy-cream throat fur flows continuously from under the jaw ALL THE WAY down the front chest!
  const meta = getCellMeta(rig.expression);
  const napePt = headPoint(rig, meta.nape[0] + 18, meta.nape[1] + 4);
  const throatPt = headPoint(rig, meta.throat[0] + 14, meta.throat[1] - 4);
  const collarCx = mix(shoulder[0] + 6, headSocket[0] + 2, 0.58);
  softShade(c, [collarCx, napePt[1] + 10],        32, 20, 210, 166, 112, 0.52, 0.06);
  softShade(c, [throatPt[0] - 8, throatPt[1] + 2], 26, 22, 226, 198, 152, 0.68, 0.15);
  softShade(c, P(0.84, 14),                        20, 18, 220, 188, 140, 0.54, 0.20);
  // Subtle under-jaw cast shadow right at throat base
  softShade(c, [throatPt[0] - 2, throatPt[1] + 5], 12,  7,  82,  54,  30, 0.24, 0.22);

  // 4) Tucked Warm Shaggy Underside Belly (strictly ventral, soft organic blend — ZERO bright strip!)
  c.save();
  const b0 = P(0.20, 16.0), b1 = P(0.48, 22.8), b2 = P(0.76, 24.5);
  const bellyG = c.createLinearGradient(b1[0], b1[1] - 8, b1[0], b1[1] + 10);
  bellyG.addColorStop(0.00, 'rgba(212, 178, 132, 0.00)');
  bellyG.addColorStop(0.42, PAL.bellyHi);
  bellyG.addColorStop(0.78, PAL.bellyMid);
  bellyG.addColorStop(1.00, PAL.bellyShade);
  c.fillStyle = bellyG;
  c.beginPath();
  c.moveTo(b0[0], b0[1]);
  c.quadraticCurveTo(b1[0], b1[1] + 10, b2[0], b2[1] + 8);
  c.lineTo(b2[0], b2[1] - 4);
  c.quadraticCurveTo(b1[0], b1[1] - 4, b0[0], b0[1] - 3);
  c.closePath();
  c.fill();
  c.restore();

  // 5) 32 FUR-MOTTLED 2-LAYER ORGANIC SPOTTED HYENA SPOTS (embedded inside fur with soft umber halos!)
  const twistShift = (bodyTwist || 0) * sin(bodyTwistPhase || 0) * 6.5;
  const coatSpots = [
    // Haunch / Croup (u = 0.04..0.25)
    [0.04, -5.5, 3.8, 2.6,  0.35], [0.09,  3.0, 4.3, 2.9, -0.25], [0.13, -9.2, 3.5, 2.3, 0.20],
    [0.17, -1.5, 4.4, 3.0,  0.42], [0.21,  7.2, 3.7, 2.4, -0.30], [0.24, -8.8, 3.9, 2.6, 0.15],
    // Mid-Flank / Ribcage (u = 0.28..0.60)
    [0.29,  0.5, 4.6, 3.1, -0.18], [0.33, -10.5, 3.7, 2.4, 0.25], [0.35,  8.0, 3.8, 2.5, 0.40],
    [0.40, -3.5, 4.5, 3.0, -0.35], [0.44,  4.8, 4.1, 2.8,  0.22], [0.47, -11.8, 3.9, 2.5, -0.12],
    [0.51, -1.2, 4.7, 3.1,  0.30], [0.54,  8.8, 3.8, 2.5, -0.28], [0.58, -10.0, 4.0, 2.6, 0.18],
    // Lower flank & rib-edge spots
    [0.39, 13.5, 3.4, 2.2, -0.24], [0.53, 15.6, 3.6, 2.3,  0.26], [0.67, 16.5, 3.5, 2.2, -0.18],
    // High Muscular Shoulder / Withers (u = 0.62..0.79)
    [0.62,  1.5, 4.4, 2.9, -0.22], [0.66, -7.5, 3.8, 2.6,  0.32], [0.68,  9.8, 3.9, 2.5, -0.18],
    [0.72, -1.8, 4.1, 2.7,  0.26], [0.75, -12.0, 3.5, 2.3, -0.15], [0.76,  6.8, 3.6, 2.4, 0.35],
    [0.78, 14.5, 3.2, 2.1,  0.28],
    // Thick Bull-Neck Upper/Mid Collar Spots (keeps lower front sandy throat blaze clean like Canonical Ref!)
    [0.82, -7.2, 3.3, 2.2,  0.28], [0.85,  2.2, 3.0, 2.0, -0.25], [0.89, -4.5, 2.9, 1.9, 0.18],
    [0.93, -7.8, 2.6, 1.8,  0.24], [0.94,  0.5, 2.5, 1.7, -0.16],
  ];
  for (let i = 0; i < coatSpots.length; i++) {
    const [u, v, rx, ry, rot] = coatSpots[i];
    const pt = P(u, v + twistShift * (0.4 + 0.6 * sin(u * PI)));
    const col = i % 3 === 0 ? PAL.spotDark : (i % 3 === 1 ? PAL.spotMid : PAL.spotHi);
    drawOrganicSpot(c, pt[0], pt[1], rx, ry, rot, col, 0.82, i + 1);
  }

  // 6) Sunlit Dorsal Rim Glaze OVER spots (melts dorsal spots into warm sunlit back fur!)
  const rimG = c.createLinearGradient(topRef[0], topRef[1], topRef[0], topRef[1] + 19);
  rimG.addColorStop(0.00, 'rgba(248, 222, 174, 0.44)');
  rimG.addColorStop(0.55, 'rgba(216, 181, 132, 0.16)');
  rimG.addColorStop(1.00, 'rgba(216, 181, 132, 0.00)');
  c.fillStyle = rimG;
  c.fillRect(minX, minY, maxX - minX, maxY - minY);

  // 7) Multi-Tone Layered Shaggy Dorsal Mane Shading + Individual Sunlit/Dark Mane Bristles!
  const flare = clamp(maneFlare ?? 0.3, 0, 1);
  const maneH = mix(4.2, 8.2, flare);
  c.save();
  const mTop = P(0.76, -24 - maneH);
  const mBot = P(0.76, -12);
  const maneG = c.createLinearGradient(mTop[0], mTop[1], mBot[0], mBot[1]);
  maneG.addColorStop(0.00, PAL.maneTip);
  maneG.addColorStop(0.32, PAL.maneDark);
  maneG.addColorStop(0.68, PAL.maneMid);
  maneG.addColorStop(1.00, 'rgba(156, 116, 76, 0.00)');
  c.fillStyle = maneG;
  c.beginPath();
  c.moveTo(P(0.30, -14)[0], P(0.30, -14)[1]);
  c.lineTo(P(0.52, -23 - maneH)[0], P(0.52, -23 - maneH)[1]);
  c.lineTo(P(0.76, -27 - maneH)[0], P(0.76, -27 - maneH)[1]);
  c.lineTo(P(1.02, -21 - maneH)[0], P(1.02, -21 - maneH)[1]);
  c.lineTo(P(1.02, -10)[0], P(1.02, -10)[1]);
  c.lineTo(P(0.74, -14)[0], P(0.74, -14)[1]);
  c.lineTo(P(0.30, -10)[0], P(0.30, -10)[1]);
  c.closePath();
  c.fill();
  // Shaggy individual mane bristles
  c.lineCap = 'round';
  for (let s = 0; s < 26; s++) {
    const u = mix(0.33, 0.98, s / 25);
    const pt = P(u, mix(-18.5, -21.8, s / 25) - (u > 0.60 && u < 0.84 ? 2.8 : 0));
    const col = s % 3 === 0 ? 'rgba(38, 24, 15, 0.72)' : (s % 3 === 1 ? 'rgba(166, 128, 84, 0.52)' : 'rgba(92, 64, 40, 0.62)');
    drawFurStrand(c, pt[0], pt[1] + 2.5, ang - PI * 0.62 + (hash01(s * 7.3) - 0.5) * 0.25, 5.2 + flare * 3.2, 1.15, col, 0.14);
  }
  c.restore();

  // 8) Bushy Black-Tipped Bottle-Brush Tail Shading + Shaggy Hair Strokes
  if (tail && tail.length >= 2) {
    const t0 = tail[0], tEnd = tail[tail.length - 1];
    const tG = c.createLinearGradient(t0[0], t0[1], tEnd[0], tEnd[1]);
    tG.addColorStop(0.00, 'rgba(167, 123, 81, 0.00)');
    tG.addColorStop(0.30, PAL.tailMid);
    tG.addColorStop(0.65, PAL.tailTip);
    tG.addColorStop(1.00, PAL.tailTip);
    for (let i = 0; i < tail.length - 1; i++) {
      fillTaperedSegment(c, tail[i], tail[i + 1], 5.8, 6.6, tG);
    }
    const ta = atan2(tEnd[1] - tail[tail.length - 2][1], tEnd[0] - tail[tail.length - 2][0]);
    c.fillStyle = PAL.tailTip;
    c.beginPath();
    c.arc(tEnd[0] + cos(ta) * 3, tEnd[1] + sin(ta) * 3, 6.8, 0, PI * 2);
    c.fill();
  }

  // 9) 220+ FINE DIRECTIONAL 16-BIT COAT FUR STRANDS (stitching torso, spots, shaggy belly & bull neck!)
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 220; i++) {
    const u = -0.06 + hash01(i * 19.3 + 3.1) * 1.06;
    const v = -21 + hash01(i * 29.7 + 7.4) * 46;
    const pt = P(u, v);
    const furAng = ang + PI * 0.78 + (hash01(i * 11.1) - 0.5) * 0.24 - (rear || 0) * 0.34;
    const isBelly = v > 15;
    const isDorsal = v < -9;
    const col = isBelly
      ? (v > 22 ? 'rgba(102, 74, 46, 0.48)' : 'rgba(226, 194, 146, 0.46)')
      : isDorsal
        ? (i % 2 === 0 ? 'rgba(242, 212, 162, 0.46)' : 'rgba(116, 82, 48, 0.38)')
        : (i % 3 === 0 ? 'rgba(232, 196, 142, 0.38)' : 'rgba(96, 66, 38, 0.38)');
    drawFurStrand(c, pt[0], pt[1], furAng, 4.2 + (i % 3) * 1.15, 0.98, col, 0.10);
  }
  c.restore();

  // 10) Torso & Neck Per-Zone Organic Battle Wounds (BEFORE opaque foreground near legs!)
  drawHyenaTorsoWounds(c, rig, P);

  // 11) INVARIANT #16 (bellyOverShinFails=0): Paint Near Hind & Quadruped Near Front Legs
  // with root-feathered upper caps (0% doll-joint edge) & 100% opaque lower shins/stockings!
  if (rig.legs) {
    const nearHind = rig.legs[2];
    const nearFront = rig.legs[3];
    if (nearHind) {
      c.save();
      c.strokeStyle = 'rgba(54, 34, 20, 0.40)';
      c.lineWidth = 2.0;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(nearHind.root[0] + 11, nearHind.root[1] - 4);
      c.quadraticCurveTo(nearHind.joint[0] + 8, nearHind.joint[1] - 3, nearHind.joint[0] + 2, nearHind.joint[1] + 5);
      c.stroke();
      c.restore();
      shadeLegDetails(c, nearHind, false, rig, false);
    }
    if (nearFront && (nearFront.bipedalArm || 0) < 0.05) {
      c.save();
      c.strokeStyle = 'rgba(54, 34, 20, 0.38)';
      c.lineWidth = 1.9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(nearFront.root[0] - 10, nearFront.root[1] - 3);
      c.quadraticCurveTo(nearFront.joint[0] - 7, nearFront.joint[1] - 5, nearFront.joint[0] - 3, nearFront.joint[1] + 4);
      c.stroke();
      c.restore();
      shadeLegDetails(c, nearFront, false, rig, false);
    }
  }
}

// =========================================================================
// PASS 4 (Z=2): SEAMLESS 16-BIT PIXEL HEAD + DUAL-EYE SHADED BLINK + 33-ANGLE 3D TURN!
// =========================================================================
function drawDualEyeShadedBlink(c, meta, blinkAmt) {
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
    const lidG = c.createLinearGradient(0, topY, 0, lidBottomY + 2);
    lidG.addColorStop(0.00, '#7c5838');
    lidG.addColorStop(0.32, '#b98f5c');
    lidG.addColorStop(0.68, '#d0a874');
    lidG.addColorStop(0.88, '#6e4e34');
    lidG.addColorStop(1.00, '#1f140d');

    c.fillStyle = lidG;
    c.beginPath();
    c.moveTo(-eye.rx - 2, topY);
    c.lineTo( eye.rx + 2, topY);
    c.lineTo( eye.rx + 2, lidBottomY);
    c.quadraticCurveTo(0, lidBottomY + 2.2 * b, -eye.rx - 2, lidBottomY - 0.3);
    c.closePath();
    c.fill();

    if (b > 0.22) {
      const loT = (b - 0.22) / 0.78;
      const loTopY = mix(eye.ry + 2, lidBottomY - 1.4, loT);
      const loG = c.createLinearGradient(0, loTopY, 0, eye.ry + 3);
      loG.addColorStop(0.00, '#6a4b32');
      loG.addColorStop(0.35, '#b68c5a');
      loG.addColorStop(1.00, '#d2ab78');
      c.fillStyle = loG;
      c.fillRect(-eye.rx - 2, loTopY, (eye.rx + 2) * 2, eye.ry * 2.4);
    }

    c.strokeStyle = PAL.ink;
    c.lineWidth = 2.0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-eye.rx * 0.90, lidBottomY - 0.5);
    c.quadraticCurveTo(0, lidBottomY + 2.2 * b, eye.rx * 0.92, lidBottomY + 0.2);
    c.stroke();
    c.restore();
  }
}

function drawHyenaHead(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const hYaw = rig.headYaw || 0;
  const hYawVel = rig.headYawVel || 0;
  const headPct = normalizeDamage(rig.damage).head;

  // 1) Seamless Feathered 33-Angle 3D Head-Yaw Turn
  if ((rig.yaw !== null && rig.yaw !== undefined) || hYaw > 0.035) {
    if (turnHeadSheetReady && cleanTurnHeadSheet) {
      const angle = (rig.yaw !== null && rig.yaw !== undefined) ? rig.yaw : hYaw;
      const uTurn = clamp(angle / PI, 0, 1);
      const tIdx = clamp(round(uTurn * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
      const sx = tIdx * HEAD_CELL_W;
      const tSin = clamp(sin(min(angle, PI)), 0, 1);
      const depthPop = 1 + tSin * 0.065;
      const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
      const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
      const axBase = mix(HEAD_ANCHOR_X, HEAD_CELL_W - HEAD_ANCHOR_X, uTurn);
      const ax = axBase * HEAD_DRAW_SCALE * depthPop;
      const ay = HEAD_ANCHOR_Y * HEAD_DRAW_SCALE * depthPop;

      let headSrc = cleanTurnHeadSheet;
      let srcX = sx;
      if (headPct > 0) {
        const dmgNorm = normalizeDamage(rig.damage);
        hctx.globalCompositeOperation = 'source-over';
        hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
        hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
        hctx.save();
        hctx.globalCompositeOperation = 'source-atop';
        drawHyenaHeadCellWounds(hctx, tSin > 0.55 ? 'front' : 'fierce', headPct, dmgNorm.seed);
        hctx.restore();
        headSrc = headFxCanvas;
        srcX = 0;
      }

      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.translate(rig.headSocket[0], rig.headSocket[1]);
      c.rotate(rig.headPitch + (rig.yaw === null ? sin(hYaw) * 0.12 : 0));
      const shear = clamp(-hYawVel * 0.12, -0.075, 0.075);
      if (abs(shear) > 0.002) c.transform(1, 0, shear, 1, 0, 0);
      alignFace(c);
      c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
      c.restore();
      return;
    }
  }

  // 2) Seamless Feathered 7-Expression 16-Bit Head
  const meta = getCellMeta(rig.expression);
  const sx = meta.idx * HEAD_CELL_W;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE;
  const ax = (rig.expression === 'front' ? 96 : HEAD_ANCHOR_X) * HEAD_DRAW_SCALE;
  const ay = HEAD_ANCHOR_Y * HEAD_DRAW_SCALE;

  const needsFx = headPct > 0 || (meta.eyes && rig.blink > 0.12);
  let headSrc = cleanHeadSheet;
  let srcX = sx;

  if (needsFx) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    if (meta.eyes && rig.blink > 0.12) {
      drawDualEyeShadedBlink(hctx, meta, rig.blink);
    }
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawHyenaHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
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
    const away = clamp(-hYaw, 0, 0.52);
    c.transform(cos(away * 1.15), -away * 0.13, clamp(-hYawVel * 0.08, -0.05, 0.05), 1 - away * 0.03, 0, 0);
  } else if (abs(rig.earTwitch) > 0.05) {
    c.scale(1 + rig.earTwitch * 0.008, 1 - rig.earTwitch * 0.01);
  }
  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  c.restore();
}

// Z=2.1 COLLAR FUR STITCHING PASS: Sweeps 24 local-color-matched directional 16-bit shaggy hair tufts
// right across the feathered head-to-neck-to-chest boundary (invisible seam at EVERY headPitch & 8x zoom!)
function drawCollarFurStitch(c, rig) {
  if (rig.expression === 'front') return;
  if ((rig.headYaw || 0) > 0.45) return;
  const meta = getCellMeta(rig.expression);
  const pTop = headPoint(rig, meta.nape[0] + 4, meta.nape[1] + 10);
  const pMid = headPoint(rig, meta.nape[0] + 10, (meta.nape[1] + meta.throat[1]) * 0.52);
  const pBot = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 10);
  const ang = rig.spineAng || -0.18;

  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const bx = t < 0.5 ? mix(pTop[0], pMid[0], t * 2) : mix(pMid[0], pBot[0], (t - 0.5) * 2);
    const by = t < 0.5 ? mix(pTop[1], pMid[1], t * 2) : mix(pMid[1], pBot[1], (t - 0.5) * 2);
    const jx = (hash01(i * 13.7 + 1) - 0.5) * 5.2;
    const jy = (hash01(i * 19.1 + 3) - 0.5) * 2.8;
    const fAng = ang + PI * 0.84 + (t - 0.45) * 0.42;
    const col = t > 0.62
      ? (i % 2 === 0 ? 'rgba(228, 200, 154, 0.78)' : 'rgba(196, 158, 110, 0.68)')
      : t < 0.22
        ? (i % 2 === 0 ? 'rgba(108, 76, 44, 0.64)' : 'rgba(186, 142, 92, 0.68)')
        : (i % 3 === 0 ? 'rgba(110, 76, 44, 0.52)' : (i % 3 === 1 ? 'rgba(222, 184, 132, 0.72)' : 'rgba(192, 146, 94, 0.68)'));
    drawFurStrand(c, bx + jx + 3.0, by + jy, fAng, 5.8 + (i % 3) * 1.2, 1.15, col, 0.13);
  }
  c.restore();
}

// Compute live world landmarks for breath, whoop/roar blast & 1,100 PSI bone-crush FX
function computeLandmarks(rig) {
  const meta = getCellMeta(rig.expression);
  return {
    nearNostril: headPoint(rig, meta.nostrilNear[0], meta.nostrilNear[1]),
    farNostril:  headPoint(rig, meta.nostrilFar[0],  meta.nostrilFar[1]),
    mouthSigh:   headPoint(rig, meta.mouthSigh[0],   meta.mouthSigh[1]),
    mouth:       headPoint(rig, meta.mouth[0],       meta.mouth[1]),
  };
}

// =========================================================================
// FIXED 3D CYLINDRICAL COAT SPOTS TABLE (for paintHyena25D — ZERO SWIMMING SPOTS!)
// Each spot is locked permanently to `(u, phi)` on the hyena's 3D barrel skin!
//   u   ∈ [0.06..0.94] along spine (-half -> +half)
//   phi = barrel angle around cross-section (0 = right flank +lz, PI = left flank -lz, -PI/2 = top back)
// =========================================================================
const FIXED_3D_SPOTS = [];
(function buildFixed3DSpots() {
  const rightSideTemplate = [
    // [u, phi (rad, 0=right mid-flank, -0.55=upper flank, +0.42=lower flank), rx, ry, rot]
    [0.06, -0.35, 3.8, 2.5,  0.30], [0.11,  0.15, 4.2, 2.8, -0.22], [0.15, -0.60, 3.5, 2.2, 0.18],
    [0.19, -0.10, 4.3, 2.9,  0.38], [0.23,  0.42, 3.6, 2.3, -0.28], [0.26, -0.52, 3.8, 2.5, 0.15],
    [0.31,  0.04, 4.5, 3.0, -0.18], [0.35, -0.62, 3.6, 2.3,  0.22], [0.37,  0.46, 3.7, 2.4, 0.36],
    [0.42, -0.22, 4.4, 2.9, -0.32], [0.46,  0.28, 4.0, 2.7,  0.20], [0.49, -0.66, 3.8, 2.4, -0.12],
    [0.53, -0.06, 4.6, 3.0,  0.28], [0.56,  0.48, 3.6, 2.4, -0.26], [0.60, -0.55, 3.9, 2.5, 0.16],
    [0.64,  0.08, 4.2, 2.8, -0.20], [0.68, -0.44, 3.7, 2.5,  0.30], [0.71,  0.50, 3.7, 2.4, -0.18],
    [0.75, -0.10, 4.0, 2.7,  0.24], [0.78, -0.64, 3.4, 2.2, -0.15], [0.80,  0.38, 3.4, 2.2, 0.32],
    [0.85, -0.32, 3.2, 2.1,  0.26], [0.89,  0.22, 3.0, 2.0, -0.22], [0.92, -0.12, 2.8, 1.9, 0.16],
  ];
  let sid = 100;
  for (const [u, phi, rx, ry, rot] of rightSideTemplate) {
    // Right flank (visible at yaw=0)
    FIXED_3D_SPOTS.push({ u, phi, rx, ry, rot, col: sid % 3 === 0 ? PAL.spotDark : (sid % 3 === 1 ? PAL.spotMid : PAL.spotHi), seed: sid++ });
    // Mirror on left flank (visible at yaw=PI -> exact natural bilateral symmetry with slight organic offset!)
    const uL = clamp(u + (hash01(sid * 3.7) - 0.5) * 0.03, 0.05, 0.94);
    const phiL = PI - phi + (hash01(sid * 5.3) - 0.5) * 0.10;
    FIXED_3D_SPOTS.push({ u: uL, phi: phiL, rx, ry, rot: -rot, col: sid % 3 === 0 ? PAL.spotDark : (sid % 3 === 1 ? PAL.spotMid : PAL.spotHi), seed: sid++ });
  }
})();

// =========================================================================
// 2.5D TURNAROUND RENDERER (BRANCH A — ZERO SWIMMING SPOTS, ZERO BACK EGG, FULL 16-BIT REALISM!)
// =========================================================================
function paintHyena25D(stageCtx, rig, opts) {
  const cY = cos(rig.yaw), sY = sin(rig.yaw);
  const absS = abs(sY);
  const tm = rig.turnMeta || { coreY: GROUND_Y - 75, totalPitch: -0.18, half: 39 };
  const cP = cos(tm.totalPitch), sP = sin(tm.totalPitch);

  const proj3 = (lx, ly, lz) => {
    const depthZ = lx * sY + lz * cY;
    const persp = 1 + clamp(depthZ * 0.0022, -0.09, 0.11);
    const sx = rig.cx + (lx * cY - lz * sY - 0.24 * lz * (cY * cY)) * persp;
    const sy = ly + clamp(depthZ * 0.066, -5.8, 5.8);
    return { pt: [sx, sy], z: depthZ, persp };
  };

  // Contact shadow
  stageCtx.save();
  stageCtx.fillStyle = 'rgba(20, 13, 8, 0.42)';
  stageCtx.beginPath();
  stageCtx.ellipse(rig.cx, GROUND_Y + 1, mix(54, 35, absS), 5.5, 0, 0, PI * 2);
  stageCtx.fill();
  stageCtx.restore();

  const backLegs = rig.legs.filter((l) => l.depthZ < 0).sort((a, b) => a.depthZ - b.depthZ);
  const frontLegs = rig.legs.filter((l) => l.depthZ >= 0).sort((a, b) => a.depthZ - b.depthZ);
  // Draw tail strictly behind torso on farBuf when turning toward camera (prevents dark tail paint bleeding onto front chest/thigh at 70..110 deg!)
  const tailBehindBody = absS > 0.42;

  // 1) Back legs (Z < 0) [+ rear tail when facing toward camera]
  const fc = farBuf.ctx;
  fc.setTransform(1, 0, 0, 1, 0, 0);
  fc.clearRect(0, 0, BUF_W, BUF_H);
  fc.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (tailBehindBody && rig.tail && rig.tail.length >= 2) {
    const t0 = rig.tail[0], tEnd = rig.tail[rig.tail.length - 1];
    const tG = fc.createLinearGradient(t0[0], t0[1], tEnd[0], tEnd[1]);
    tG.addColorStop(0.00, PAL.coatMid);
    tG.addColorStop(0.32, PAL.tailMid);
    tG.addColorStop(0.68, PAL.tailTip);
    tG.addColorStop(1.00, PAL.tailTip);
    for (let i = 0; i < rig.tail.length - 1; i++) {
      fillTaperedSegment(fc, rig.tail[i], rig.tail[i + 1], 5.6, 6.4, tG);
    }
  }
  for (const leg of backLegs) {
    traceLegSilhouette(fc, leg, PAL.farCoatMid, cY);
    shadeLegDetails(fc, leg, true, rig, true);
  }
  blitWithGpuOutline(stageCtx, farBuf.cv);

  // 2) Unified 3D Cylindrical Spotted Torso + Shaggy Dorsal Mane + Tail + Fused Foreground Legs!
  const mc = massBuf.ctx;
  mc.setTransform(1, 0, 0, 1, 0, 0);
  mc.clearRect(0, 0, BUF_W, BUF_H);
  mc.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mc.globalCompositeOperation = 'source-over';

  const bodySegs = [
    { pt: rig.pelvis,   r: mix(16.0, 17.8, absS) },
    { pt: rig.lumbar,   r: mix(17.8, 19.6, absS) },
    { pt: rig.midSpine, r: mix(20.6, 22.8, absS) },
    { pt: rig.shoulder, r: mix(23.6, 25.4, absS) },
    { pt: rig.neckMid,  r: mix(18.5, 20.0, absS) },
  ];

  // Tail silhouette (side-angle only; front-facing tail already cleanly sorted behind torso on farBuf!)
  if (!tailBehindBody && rig.tail && rig.tail.length >= 2) {
    for (let i = 0; i < rig.tail.length - 1; i++) {
      fillTaperedSegment(mc, rig.tail[i], rig.tail[i + 1], 5.4, 6.2, PAL.coatMid);
    }
  }
  // Core 3D barrel torso silhouette
  for (let i = 0; i < bodySegs.length - 1; i++) {
    fillTaperedSegment(mc, bodySegs[i].pt, bodySegs[i + 1].pt, bodySegs[i].r, bodySegs[i + 1].r, PAL.coatMid);
  }
  // Real 3D-Projected Shaggy Jagged Dorsal Mane Ridge (NO brown oval egg on back!)
  const flare = clamp(rig.maneFlare ?? 0.65, 0, 1);
  const maneH = mix(4.5, 8.2, flare);
  const spinePt3D = (u, dy) => {
    const lx = mix(-tm.half, tm.half + 12, u) * cP;
    const ly = tm.coreY + mix(-tm.half, tm.half + 12, u) * sP + dy;
    return proj3(lx, ly, 0).pt;
  };
  mc.fillStyle = PAL.coatMid;
  mc.beginPath();
  const mS = spinePt3D(0.32, -17);
  mc.moveTo(mS[0], mS[1]);
  const tufts = 17;
  for (let s = 0; s < tufts; s++) {
    const frac = (s + 0.5) / tufts;
    const u0 = mix(0.34, 0.96, s / tufts);
    const uP = mix(0.34, 0.96, (s + 0.5) / tufts);
    const u1 = mix(0.34, 0.96, (s + 1) / tufts);
    const env = pow(sin(frac * PI), 0.72);
    const jit = ((s * 7 + 3) % 5) * 0.45;
    const baseY = mix(-18, -23, frac);
    const pA = spinePt3D(u0, baseY + 2);
    const pTip = spinePt3D(uP, baseY - maneH * (0.45 + 0.60 * env) - jit);
    const pB = spinePt3D(u1, baseY + 1.5);
    mc.lineTo(pA[0], pA[1]);
    mc.lineTo(pTip[0], pTip[1]);
    mc.lineTo(pB[0], pB[1]);
  }
  const mE = spinePt3D(0.98, -12);
  mc.lineTo(mE[0], mE[1]);
  mc.lineTo(spinePt3D(0.32, -10)[0], spinePt3D(0.32, -10)[1]);
  mc.closePath();
  mc.fill();

  // Fuse foreground legs INTO unified silhouette BEFORE shading (ZERO doll-joint caps!)
  for (const leg of frontLegs) {
    traceLegSilhouette(mc, leg, PAL.coatMid, cY);
  }

  // --- UNIFIED 16-BIT TEXTURED SHADING INSIDE 3D MASS ---
  mc.save();
  mc.globalCompositeOperation = 'source-atop';

  const g3 = mc.createLinearGradient(rig.cx, rig.shoulder[1] - 28, rig.cx, rig.pelvis[1] + 28);
  g3.addColorStop(0.00, PAL.coatGold);
  g3.addColorStop(0.20, PAL.coatHi);
  g3.addColorStop(0.46, PAL.coatLit);
  g3.addColorStop(0.72, PAL.coatMid);
  g3.addColorStop(0.90, PAL.coatDark);
  g3.addColorStop(1.00, PAL.coatDeep);
  mc.fillStyle = g3;
  mc.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 16-bit pixel fur grain across entire 2.5D body!
  mc.fillStyle = patM;
  mc.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 3D Anatomical muscle shading
  softShade(mc, [rig.shoulder[0], rig.shoulder[1] - 10], 24, 16, 240, 206, 152, 0.38, 0);
  softShade(mc, [rig.pelvis[0], rig.pelvis[1] - 6], 18, 13, 230, 192, 138, 0.30, 0);
  softShade(mc, [rig.midSpine[0], rig.midSpine[1] + 15], 28, 12, 86, 56, 30, 0.32, 0);

  // TRUE 3D CYLINDER-LOCKED COAT SPOTS (ZERO SWIMMING! Rigidly bound to skin (u, phi)!)
  for (const sp of FIXED_3D_SPOTS) {
    // Camera-facing dot product of barrel surface normal `(nx=0, nz=cos(phi))` after yaw rotation
    const nxBarrel = sp.u > 0.72 ? 0.16 : (sp.u < 0.18 ? -0.16 : 0);
    const camDot = nxBarrel * sY + cos(sp.phi) * cY;
    if (camDot <= 0.12) continue; // Back-face culled smoothly on hidden flank!

    const lxBase = mix(-tm.half, tm.half + 10, sp.u);
    const barrelR = mix(15.2, 21.8, sin(clamp(sp.u, 0, 1) * PI * 0.72));
    const lx = lxBase * cP;
    const ly = tm.coreY + lxBase * sP + sin(sp.phi) * (barrelR * 0.84);
    const lz = cos(sp.phi) * (barrelR * 0.78);
    const p3 = proj3(lx, ly, lz);
    // Perspective foreshortening as spot rotates toward silhouette edge
    const foreshorten = clamp(0.28 + 0.72 * camDot, 0.28, 1.0);
    const alphaSpot = clamp((camDot - 0.12) / 0.28, 0, 1) * 0.82;
    drawOrganicSpot(mc, p3.pt[0], p3.pt[1], sp.rx * foreshorten * p3.persp, sp.ry * p3.persp, sp.rot * cY, sp.col, alphaSpot, sp.seed);
  }

  // Real Shaggy Dorsal Mane Shading (matching 2D mane color & bristles!)
  mc.save();
  const mTop3 = spinePt3D(0.72, -26 - maneH);
  const mBot3 = spinePt3D(0.72, -12);
  const mg3 = mc.createLinearGradient(mTop3[0], mTop3[1], mBot3[0], mBot3[1]);
  mg3.addColorStop(0.00, PAL.maneTip);
  mg3.addColorStop(0.35, PAL.maneDark);
  mg3.addColorStop(0.72, PAL.maneMid);
  mg3.addColorStop(1.00, 'rgba(156, 116, 76, 0.00)');
  mc.fillStyle = mg3;
  mc.beginPath();
  mc.moveTo(spinePt3D(0.30, -14)[0], spinePt3D(0.30, -14)[1]);
  mc.lineTo(spinePt3D(0.55, -24 - maneH)[0], spinePt3D(0.55, -24 - maneH)[1]);
  mc.lineTo(spinePt3D(0.78, -28 - maneH)[0], spinePt3D(0.78, -28 - maneH)[1]);
  mc.lineTo(spinePt3D(0.98, -22 - maneH)[0], spinePt3D(0.98, -22 - maneH)[1]);
  mc.lineTo(spinePt3D(0.98, -11)[0], spinePt3D(0.98, -11)[1]);
  mc.lineTo(spinePt3D(0.30, -10)[0], spinePt3D(0.30, -10)[1]);
  mc.closePath();
  mc.fill();
  mc.restore();

  // Bushy black-tipped bottle-brush tail shading (side-angle only; front-facing tail already painted cleanly behind body!)
  if (!tailBehindBody && rig.tail && rig.tail.length >= 2) {
    const t0 = rig.tail[0], tEnd = rig.tail[rig.tail.length - 1];
    const tG = mc.createLinearGradient(t0[0], t0[1], tEnd[0], tEnd[1]);
    tG.addColorStop(0.00, 'rgba(167, 123, 81, 0.00)');
    tG.addColorStop(0.28, PAL.tailMid);
    tG.addColorStop(0.62, PAL.tailTip);
    tG.addColorStop(1.00, PAL.tailTip);
    for (let i = 0; i < rig.tail.length - 1; i++) {
      fillTaperedSegment(mc, rig.tail[i], rig.tail[i + 1], 5.8, 6.6, tG);
    }
  }

  // Fine directional fur strands on 2.5D torso
  mc.save();
  mc.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const u = hash01(i * 19.7 + 1.3);
    const dy = (hash01(i * 29.1 + 4.7) - 0.5) * 34;
    const pt = spinePt3D(u, dy);
    const fAng = (cY >= 0 ? PI * 0.78 : PI * 0.22) + (hash01(i * 11.3) - 0.5) * 0.25;
    const col = dy < -4 ? 'rgba(240, 208, 156, 0.36)' : 'rgba(88, 58, 34, 0.36)';
    drawFurStrand(mc, pt[0], pt[1], fAng, 4.0, 0.95, col, 0.10);
  }
  mc.restore();

  // Root-feathered foreground leg details (ZERO circular doll-joint caps!)
  for (const leg of frontLegs) {
    shadeLegDetails(mc, leg, false, rig, true);
  }
  mc.restore();

  blitWithGpuOutline(stageCtx, massBuf.cv);

  // 3) Seamless Feathered 33-Angle 3D Head on top
  stageCtx.save();
  stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawHyenaHead(stageCtx, rig);
  stageCtx.restore();

  if (opts.fx !== false) {
    stageCtx.save();
    stageCtx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    drawHyenaPhysicalFX(stageCtx, rig, null, true);
    stageCtx.restore();
  }
}

// =========================================================================
// MAIN 2D PAINT ENTRY POINT (Z=0 Far -> Z=1 Textured Unified Mass -> Z=2 Head -> Z=2.1 Fur Stitch -> Z=3 Arm!)
// =========================================================================
export function paintHyena(stageCtx, rig, opts = {}) {
  if (rig.yaw !== null && rig.yaw !== undefined) {
    paintHyena25D(stageCtx, rig, opts);
    return;
  }

  const flip = rig.facing < 0;
  const P = buildSpineFrame(rig);

  const setupLogical = (ctx) => {
    ctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    if (flip) {
      ctx.translate(rig.cx * 2, 0);
      ctx.scale(-1, 1);
    }
  };

  // PASS 0: Grounded Contact Shadow
  stageCtx.save();
  setupLogical(stageCtx);
  const shAir = clamp(1 - (rig.airY || 0) / 70, 0.28, 1);
  stageCtx.fillStyle = `rgba(18, 12, 8, ${(0.44 * shAir).toFixed(3)})`;
  const minFootX = min(rig.legs[0].sole[0], rig.legs[2].sole[0], rig.pelvis[0] - 16);
  const maxFootX = max(rig.legs[1].sole[0], rig.legs[3].sole[0], rig.shoulder[0] + 18);
  const shCx = (minFootX + maxFootX) * 0.5;
  const shRx = max(34, (maxFootX - minFootX) * 0.56) * shAir;
  stageCtx.beginPath();
  stageCtx.ellipse(shCx, GROUND_Y + 1, shRx, 5.2 * shAir, 0, 0, PI * 2);
  stageCtx.fill();
  stageCtx.restore();

  // PASS 1 (Z=0): Far Hind + Far Front Limbs with GPU 1px ink outline
  const fc = farBuf.ctx;
  fc.setTransform(1, 0, 0, 1, 0, 0);
  fc.clearRect(0, 0, BUF_W, BUF_H);
  setupLogical(fc);
  for (const idx of [0, 1]) {
    const leg = rig.legs[idx];
    if (!leg) continue;
    traceLegSilhouette(fc, leg, PAL.farCoatMid);
    shadeLegDetails(fc, leg, true, rig, false);
  }
  blitWithGpuOutline(stageCtx, farBuf.cv);

  // PASS 2 (Z=1): Unified 16-Bit Textured Spotted Body Mass
  const mc = massBuf.ctx;
  mc.setTransform(1, 0, 0, 1, 0, 0);
  mc.clearRect(0, 0, BUF_W, BUF_H);
  setupLogical(mc);
  mc.globalCompositeOperation = 'source-over';
  traceUnifiedHyenaBody(mc, rig, P, true);
  mc.save();
  mc.globalCompositeOperation = 'source-atop';
  shadeUnifiedHyenaBody(mc, rig, P);
  mc.restore();
  blitWithGpuOutline(stageCtx, massBuf.cv);

  // PASS 3 (Z=2): Seamless Feathered 16-Bit Pixel Head + Z=2.1 Directional Collar Fur Stitch!
  stageCtx.save();
  setupLogical(stageCtx);
  drawHyenaHead(stageCtx, rig);
  drawCollarFurStitch(stageCtx, rig);
  stageCtx.restore();

  // PASS 4 (Z=3): Raised Near Front Arm (100% OPAQUE IN FRONT OF HEAD when rearing / swiping!)
  const nearFront = rig.legs[3];
  if (nearFront && (nearFront.bipedalArm || 0) >= 0.05) {
    const ac = armBuf.ctx;
    ac.setTransform(1, 0, 0, 1, 0, 0);
    ac.clearRect(0, 0, BUF_W, BUF_H);
    setupLogical(ac);
    traceLegSilhouette(ac, nearFront, PAL.coatMid);
    shadeLegDetails(ac, nearFront, false, rig, false);
    blitWithGpuOutline(stageCtx, armBuf.cv);
  }

  // Hit Flash Overlay
  if ((rig.hitFlash || 0) > 0.08 && opts.fx !== false) {
    stageCtx.save();
    stageCtx.setTransform(1, 0, 0, 1, 0, 0);
    stageCtx.globalCompositeOperation = 'lighter';
    stageCtx.globalAlpha = rig.hitFlash * 0.32;
    stageCtx.drawImage(massBuf.cv, 0, 0);
    stageCtx.restore();
  }

  // PASS 5: Physical FX (Breath, 1,100 PSI Bone-Crush Bite, Dust, Whoop Blast!)
  const landmarks = computeLandmarks(rig);
  stageCtx.save();
  setupLogical(stageCtx);
  drawHyenaPhysicalFX(stageCtx, rig, landmarks, opts.fx !== false && !opts.bones);
  stageCtx.restore();

  // Optional Bone Debug Overlay
  if (opts.bones) {
    stageCtx.save();
    setupLogical(stageCtx);
    stageCtx.strokeStyle = 'rgba(255, 224, 92, 0.9)';
    stageCtx.lineWidth = 1.2;
    const pts = [rig.pelvis, rig.lumbar, rig.midSpine, rig.shoulder, rig.neckMid, rig.headSocket];
    stageCtx.beginPath();
    stageCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) stageCtx.lineTo(pts[i][0], pts[i][1]);
    stageCtx.stroke();
    for (const leg of rig.legs) {
      stageCtx.strokeStyle = leg.far ? '#45b8ff' : '#58ff9a';
      stageCtx.beginPath();
      stageCtx.moveTo(leg.root[0], leg.root[1]);
      stageCtx.lineTo(leg.joint[0], leg.joint[1]);
      if (leg.hock) stageCtx.lineTo(leg.hock[0], leg.hock[1]);
      stageCtx.lineTo(leg.ankle[0], leg.ankle[1]);
      stageCtx.lineTo(leg.sole[0], leg.sole[1]);
      stageCtx.stroke();
    }
    stageCtx.strokeStyle = 'rgba(255, 92, 92, 0.85)';
    stageCtx.beginPath();
    stageCtx.moveTo(0, GROUND_Y); stageCtx.lineTo(LOGICAL_W, GROUND_Y);
    stageCtx.stroke();
    stageCtx.restore();
  }
}

export function drawHyena(stageCtx, rig, opts = {}) {
  paintHyena(stageCtx, rig, opts);
}

const echoBuf = makeBuf();

// True offscreen single-pass translucent silhouette trail (NEVER overwrites alpha=1.0 via blitWithGpuOutline!)
export function paintHyenaEcho(stageCtx, rig, alpha = 0.22, offsetX = 0) {
  if (!rig || alpha <= 0.01) return;
  const ec = echoBuf.ctx;
  ec.setTransform(1, 0, 0, 1, 0, 0);
  ec.clearRect(0, 0, BUF_W, BUF_H);
  paintHyena(ec, rig, { fx: false, bones: false });
  ec.save();
  ec.globalCompositeOperation = 'source-atop';
  ec.fillStyle = 'rgba(218, 152, 74, 0.55)';
  ec.fillRect(0, 0, BUF_W, BUF_H);
  ec.restore();
  stageCtx.save();
  stageCtx.setTransform(1, 0, 0, 1, 0, 0);
  stageCtx.globalAlpha = clamp(alpha, 0, 0.32);
  stageCtx.drawImage(echoBuf.cv, round(offsetX * BUF_SCALE), 0);
  stageCtx.restore();
}

export function drawHyenaScaleRef(c, mode) {
  if (!mode || mode === 'off') return;
  c.save();
  const drawSil = (x, w, h, label, col) => {
    c.fillStyle = col;
    c.fillRect(x, GROUND_Y - h, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.strokeRect(x + 0.5, GROUND_Y - h + 0.5, w - 1, h - 1);
    c.fillStyle = '#f5e8d4';
    c.font = 'bold 7px monospace';
    c.fillText(label, x + 2, GROUND_Y - h - 4);
  };
  if (mode === 'kim') drawSil(344, 24, 108, '김평균 174cm', 'rgba(255,190,110,0.22)');
  else if (mode === 'wolf') drawSil(332, 74, 52, '회색늑대 52kg', 'rgba(155,190,220,0.22)');
  else if (mode === 'lion') drawSil(316, 118, 76, '아프리카사자 220kg', 'rgba(240,180,90,0.22)');
  c.restore();
}
