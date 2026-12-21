import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Siberian (Amur) Tiger (X+ Rank · 270 kg · 3.3m Body+Tail) Unified Organic-Mesh 16-Bit Pixel Renderer v2
// Architectural Upgrade (eradicating ALL leg/tail seams, belly blobs, arm depth bleed, and box blinks):
//   1) UNIFIED NEAR BODY MASS SILHOUETTE: Tail + Flared Rump-Tail Root + Torso + Flank/Pectoral Webs +
//      Near Hind [+ Near Front in quadruped] are fused into ONE solid mask BEFORE shading & striping ->
//      zero vertical cardboard-cutout seams against the belly or chest!
//   2) 3D-SHADED SLEEK FELINE BELLY: ZERO puffy cream ovals ("shaving cream" eliminated); sleek tucked
//      underside shaded in 3D warm-cream -> cool-taupe ambient shadow with feathered fur transition!
//   3) IRONCLAD ARM Z-DEPTH: Far limbs strictly behind opaque torso; raised near arm (bipedalArm > 0.25)
//      100% opaque IN FRONT OF chest & far arm with soft chest cast-shadow + crisp lower forearm rim!
//   4) SINUOUS 5-POINT CURVED TIGER STRIPES: Organic curved brushstrokes wrapping 3D muscle volume
//      (zero rigid straight diamonds or uniform barcode bars)!
//   5) PIXEL-ACCURATE DUAL-EYE SHADED BLINK: Both near & far eyes close synchronously inside curved almond
//      eye sockets with 3-tone shaded feline eyelids & curved lash line (zero winking, zero flat box)!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './tiger-rig.js?v=20261221_092647_codex';
import { drawTigerTorsoWounds, drawTigerLegWounds, drawTigerHeadCellWounds, normalizeDamage } from './tiger-wounds.js?v=20261221_092647_codex';
import { drawTigerPhysicalFX } from './tiger-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette harmonized 1:1 with tiger-heads.png median neck fur [165, 99, 46] (#a5632e)!
const PAL = {
  ink:         '#181210',
  inkRgb:      [24, 18, 16],
  stripe:      '#1b1310',
  stripeSoft:  '#2e1e15',
  stripeEdge:  '#583116',
  orgGold:     '#dc9750', // sunlit dorsal & withers rim highlight
  orgHi:       '#cc7f3b', // rich sunlit Siberian amber-ochre
  orgLit:      '#b96c2c', // primary coat mid-light (matches head upper nape!)
  orgMid:      '#a35920', // exact tiger-heads.png neck median (#a5632e harmonized!)
  orgDark:     '#7b3e14', // deep muscular flank shadow
  orgDeep:     '#4c2208', // deep anatomical crease & underbelly shadow
  // Realistic 3D-shaded Siberian winter underside cream-taupe (NEVER flat glaring white!)
  wHi:         '#ede6d8', // sunlit upper cheek/chest winter ruff
  wLit:        '#d8cebd', // feathered flank winter cream
  wMid:        '#b5aa98', // shaded mid-belly cream-taupe
  wShade:      '#82786a', // 3D underside ambient shadow
  wDeep:       '#50473e', // deep belly/groin ambient occlusion
  // Recessed far-side limb tones (deep rich warm umber — crisp 3D depth separation!)
  farOrgHi:    '#84471c',
  farOrgMid:   '#623212',
  farOrgDark:  '#3c1c08',
  farWHi:      '#c4b9a8',
  farWShade:   '#8b8173',
  // Retractable razor feline claws
  clawHi:      '#fffbf0',
  clawMid:     '#c7bdb0',
  clawDark:    '#221a15',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 52;
const HEAD_ANCHOR_Y = 88;
const HEAD_DRAW_SCALE = 0.478;

// Exact pixel landmarks, Cranium Scale Lock (scaleMul/ayOff) & DUAL-EYE almond sockets!
// nape & throat tucked cleanly INSIDE the fur ruff so ZERO camel hump or white throat shelf protrudes!
const CELL_META = {
  normal: {
    idx: 0, scaleMul: 1.02, ayOff: 0, nape: [46, 46], throat: [66, 134],
    eyes: [
      { cx: 86.0, cy: 76.5, rx: 10.2, ry: 5.8, rot:  0.08 },
      { cx: 120.5, cy: 75.5, rx: 6.8, ry: 5.4, rot: -0.08 },
    ],
    nostrilNear: [116, 114], nostrilFar: [128, 112], mouthSigh: [114, 130], mouth: [118, 128],
  },
  fierce: {
    idx: 1, scaleMul: 1.00, ayOff: 0, nape: [46, 46], throat: [66, 134],
    eyes: [
      { cx: 89.5, cy: 75.5, rx: 10.2, ry: 5.6, rot:  0.10 },
      { cx: 127.5, cy: 73.5, rx: 6.6, ry: 5.2, rot: -0.10 },
    ],
    nostrilNear: [130, 102], nostrilFar: [142, 100], mouthSigh: [126, 126], mouth: [132, 124],
  },
  roar: {
    idx: 2, scaleMul: 0.945, ayOff: 3, nape: [44, 48], throat: [74, 136], eyes: null,
    nostrilNear: [142, 30], nostrilFar: [152, 28], mouthSigh: [136, 86], mouth: [146, 82],
  },
  bite: {
    idx: 3, scaleMul: 0.96, ayOff: 2, nape: [46, 46], throat: [72, 136], eyes: null,
    nostrilNear: [140, 74], nostrilFar: [150, 72], mouthSigh: [134, 110], mouth: [144, 106],
  },
  hurt: {
    idx: 4, scaleMul: 0.985, ayOff: 0, nape: [46, 46], throat: [68, 134], eyes: null,
    nostrilNear: [138, 104], nostrilFar: [148, 102], mouthSigh: [130, 126], mouth: [136, 124],
  },
  tired: {
    idx: 5, scaleMul: 0.985, ayOff: 0, nape: [46, 46], throat: [66, 134],
    eyes: [
      { cx: 89.5, cy: 77.0, rx: 10.4, ry: 5.8, rot:  0.08 },
      { cx: 128.0, cy: 75.5, rx: 6.6, ry: 5.4, rot: -0.08 },
    ],
    nostrilNear: [132, 108], nostrilFar: [144, 106], mouthSigh: [128, 130], mouth: [134, 128],
  },
  front: {
    idx: 6, scaleMul: 1.00, ayOff: 0, nape: [66, 52], throat: [96, 136],
    eyes: [
      { cx: 73.0, cy: 79.0, rx: 9.8, ry: 5.6, rot:  0.06 },
      { cx: 118.0, cy: 79.0, rx: 9.8, ry: 5.6, rot: -0.06 },
    ],
    nostrilNear: [90, 114], nostrilFar: [102, 114], mouthSigh: [96, 132], mouth: [96, 130],
  },
};
const CELL_BY_IDX = Object.values(CELL_META).sort((a, b) => a.idx - b.idx);

const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

let cleanHeadSheet = null;
let headSheetReady = false;
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;
const TURN_HEAD_COUNT = 33;

// =========================================================================
// SEAMLESS MULTI-FREQUENCY FUR-TUFT HEAD FEATHERING (BOTH 7-EXPR & 33-ANGLE!)
// Eliminates hard cutout edge, outer ink collar line & residual fringe across ALL cells!
// =========================================================================
function buildSeamlessTigerHeadSheet(srcImg, isTurn = false) {
  const c = document.createElement('canvas');
  c.width = srcImg.width;
  c.height = srcImg.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcImg, 0, 0);

  const W = HEAD_CELL_W, H = HEAD_CELL_H;
  const cellCount = max(1, round(srcImg.width / W));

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

        // 1) 4px anti-green-fringe edge despill
        if (dLeft <= 4 || dRight <= 4 || dBot <= 4) {
          const r = d[i], gr = d[i + 1], b = d[i + 2];
          if (gr > r - 4 && gr > b + 6) {
            d[i + 1] = clamp(min(gr, max(b, r - 6)), 0, 255);
          }
        }

        // 2) Silky smooth micro-pixel alpha feathering along hidden rear neck collar ONLY
        //    (ZERO periodic sawtooth comb teeth! Smooth alpha dissolves seamlessly into color-matched 16-bit neck!)
        let factor = 1.0;
        const microY = (hash01(y * 17.3 + idx * 5.7) - 0.5) * 2.8;
        const microX = (hash01(x * 19.1 + idx * 3.1) - 0.5) * 2.4;

        if (isRightFacing) {
          if (y > 44 && dLeft < 34) {
            const yIn = smooth(clamp((y - 44) / 14, 0, 1));
            if (dLeft <= 2) {
              factor = min(factor, mix(1, 0, yIn));
            } else {
              const tL = smooth(clamp((dLeft - 2 + microY) / 28, 0, 1));
              factor = min(factor, mix(1, tL, yIn));
            }
          }
          const throatCutX = (!isTurn && (idx === 2 || idx === 3)) ? 102 : 108;
          if (y > 120 && x < throatCutX && yBot[x] > 124 && dBot < 22) {
            const xIn = smooth(clamp((throatCutX - x) / 30, 0, 1));
            if (dBot <= 2) {
              factor = min(factor, mix(1, 0, xIn));
            } else {
              const tB = smooth(clamp((dBot - 2 + microX) / 18, 0, 1));
              factor = min(factor, mix(1, tB, xIn * 0.92));
            }
          }
        } else if (isLeftFacing) {
          if (y > 44 && dRight < 34) {
            const yIn = smooth(clamp((y - 44) / 14, 0, 1));
            if (dRight <= 2) {
              factor = min(factor, mix(1, 0, yIn));
            } else {
              const tR = smooth(clamp((dRight - 2 + microY) / 28, 0, 1));
              factor = min(factor, mix(1, tR, yIn));
            }
          }
          if (y > 120 && x > 84 && yBot[x] > 124 && dBot < 22) {
            const xIn = smooth(clamp((x - 84) / 30, 0, 1));
            if (dBot <= 2) {
              factor = min(factor, mix(1, 0, xIn));
            } else {
              const tB = smooth(clamp((dBot - 2 + microX) / 18, 0, 1));
              factor = min(factor, mix(1, tB, xIn * 0.92));
            }
          }
        } else if (isFrontish) {
          if (y > 126 && yBot[x] > 132 && dBot < 16) {
            const tB = smooth(clamp((dBot - 1 + microX) / 14, 0, 1));
            factor = min(factor, mix(1, tB, 0.85));
          }
        }

        const newA = round(a * factor);
        d[i + 3] = newA < 8 ? 0 : newA;
      }
    }

    // 3) Remove isolated 1-2px floating specks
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
  return c;
}

export const ready = Promise.all([
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      cleanHeadSheet = buildSeamlessTigerHeadSheet(img, false);
      headSheetReady = true;
      resolve(cleanHeadSheet);
    };
    img.onerror = () => { headSheetReady = false; resolve(null); };
    img.src = new URL('../art/tiger-heads.png', import.meta.url).href;
  }),
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      cleanTurnHeadSheet = buildSeamlessTigerHeadSheet(img, true);
      turnHeadSheetReady = true;
      resolve(cleanTurnHeadSheet);
    };
    img.onerror = () => { turnHeadSheetReady = false; resolve(null); };
    img.src = new URL('../art/tiger-head-turn.png', import.meta.url).href;
  }),
]);

// =========================================================================
// CACHED 64x64 16-BIT SIBERIAN WINTER FUR-GRAIN TILES (ZERO PER-FRAME ALLOC!)
// Matches the exact 16-bit pixel fur density of tiger-heads.png across body, white ruff & far limbs!
// =========================================================================
function makeFurTile(palette) {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 64, 64);
  for (let i = 0; i < 190; i++) {
    const x = hash01(i * 19.7 + 3.1) * 64;
    const y = hash01(i * 31.3 + 7.9) * 64;
    const len = 3.0 + hash01(i * 13.7) * 4.5;
    const ang = PI * 0.72 + (hash01(i * 41.1) - 0.5) * 0.34;
    const pick = i % 4;
    g.strokeStyle = palette[pick];
    g.lineWidth = pick === 0 ? 1.15 : 0.90;
    g.lineCap = 'round';
    for (const ox of [-64, 0, 64]) {
      for (const oy of [-64, 0, 64]) {
        const sx = x + ox, sy = y + oy;
        if (sx < -8 || sx > 72 || sy < -8 || sy > 72) continue;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + cos(ang) * len, sy + sin(ang) * len);
        g.stroke();
      }
    }
  }
  for (let i = 0; i < 140; i++) {
    const x = floor(hash01(i * 53.1 + 11) * 64);
    const y = floor(hash01(i * 29.3 + 5) * 64);
    g.fillStyle = i % 2 === 0 ? palette[4] : palette[5];
    g.fillRect(x, y, 1, 1);
  }
  return cv;
}
const furTileBody = makeFurTile([
  'rgba(104, 52, 16, 0.22)',
  'rgba(228, 158, 84, 0.20)',
  'rgba(74, 34, 10, 0.18)',
  'rgba(198, 118, 48, 0.18)',
  'rgba(86, 40, 12, 0.18)',
  'rgba(236, 168, 92, 0.18)',
]);
const furTileWhite = makeFurTile([
  'rgba(140, 130, 118, 0.20)',
  'rgba(250, 246, 238, 0.24)',
  'rgba(112, 104, 94, 0.18)',
  'rgba(224, 216, 202, 0.20)',
  'rgba(124, 114, 102, 0.16)',
  'rgba(255, 252, 244, 0.20)',
]);
const furTileFar = makeFurTile([
  'rgba(46, 22, 8, 0.24)',
  'rgba(148, 84, 36, 0.18)',
  'rgba(32, 14, 4, 0.22)',
  'rgba(116, 62, 24, 0.18)',
  'rgba(40, 18, 6, 0.18)',
  'rgba(136, 76, 32, 0.16)',
]);

// Dedicated offscreen echo canvas for sleek luminous Siberian amber-gold streaked speed ghosts!
const echoCanvas = document.createElement('canvas');
echoCanvas.width = BUF_W;
echoCanvas.height = BUF_H;
const ectx = echoCanvas.getContext('2d');

// Unified output buffer (720x405 -> exact integer 2x upscale to 1440x810)
const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W;
bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d', { willReadFrequently: true });

// Dedicated scratch layer for unified near-body mass (Tail + Torso + NearHind [+ NearFront])
const massCanvas = document.createElement('canvas');
massCanvas.width = BUF_W;
massCanvas.height = BUF_H;
const mctx = massCanvas.getContext('2d');
const mctxPatBody  = mctx.createPattern(furTileBody, 'repeat');
const mctxPatWhite = mctx.createPattern(furTileWhite, 'repeat');

// Dedicated scratch layer for individual far limbs or raised bipedal near arm
const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W;
legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d', { willReadFrequently: true });
const lctxPatBody = lctx.createPattern(furTileBody, 'repeat');
const lctxPatFar  = lctx.createPattern(furTileFar, 'repeat');

// Native 192x168 head scratch buffer for dual-eye shaded pixel blink + facial wounds
const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W;
headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

function getCellMeta(expr) {
  return CELL_META[expr] || CELL_META.normal;
}

function headPoint(rig, srcX, srcY) {
  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * (meta.scaleMul || 1);
  const ax = rig.expression === 'front' ? 96 : HEAD_ANCHOR_X;
  const ay = HEAD_ANCHOR_Y + (meta.ayOff || 0);
  const lx = (srcX - ax) * sc;
  const ly = (srcY - ay) * sc;
  const cs = cos(rig.headPitch), sn = sin(rig.headPitch);
  return [
    rig.headSocket[0] + lx * cs - ly * sn,
    rig.headSocket[1] + lx * sn + ly * cs,
  ];
}

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, max(0.5, rx), max(0.5, ry), rot, 0, PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function softShade(c, pt, rx, ry, rr, gg, bb, a, rot = 0) {
  c.save();
  c.translate(pt[0], pt[1]);
  c.rotate(rot);
  c.scale(1, ry / max(0.5, rx));
  const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  rg.addColorStop(0.0, `rgba(${rr},${gg},${bb},${a.toFixed(3)})`);
  rg.addColorStop(0.55, `rgba(${rr},${gg},${bb},${(a * 0.48).toFixed(3)})`);
  rg.addColorStop(1.0, `rgba(${rr},${gg},${bb},0)`);
  c.fillStyle = rg;
  c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
  c.restore();
}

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

function drawFelineClaw(c, bx, by, ang, len, thick, far, bendSign = 1) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy * bendSign, ny = dx * bendSign;
  const midX = bx + dx * len * 0.52 - nx * thick * 0.44;
  const midY = by + dy * len * 0.52 - ny * thick * 0.44;
  const tipX = bx + dx * len + nx * thick * 0.68;
  const tipY = by + dy * len + ny * thick * 0.68;

  c.beginPath();
  c.moveTo(bx - nx * (thick * 0.68), by - ny * (thick * 0.68));
  c.quadraticCurveTo(midX - nx * thick * 0.60, midY - ny * thick * 0.60, tipX, tipY);
  c.quadraticCurveTo(midX + nx * thick * 0.42, midY + ny * thick * 0.42, bx + nx * (thick * 0.54), by + ny * (thick * 0.54));
  c.closePath();
  c.fillStyle = PAL.clawDark;
  c.fill();

  c.beginPath();
  c.moveTo(bx - nx * (thick * 0.36), by - ny * (thick * 0.36));
  c.quadraticCurveTo(midX - nx * thick * 0.32, midY - ny * thick * 0.32, tipX - dx * 0.5, tipY - dy * 0.5);
  c.quadraticCurveTo(midX + nx * thick * 0.14, midY + ny * thick * 0.14, bx + nx * (thick * 0.28), by + ny * (thick * 0.28));
  c.closePath();
  c.fillStyle = far ? PAL.clawMid : PAL.clawHi;
  c.fill();
}

// Sinuous curved organic tiger stripe ribbon (supports smooth 5-point curves — ZERO straight stiff diamonds!)
function drawOrganicStripe(c, pts, widths, col = PAL.stripe) {
  if (pts.length < 2) return;
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[max(0, i - 1)];
    const next = pts[min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const d = hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    const w = widths[i];
    left.push([p[0] + nx * w, p[1] + ny * w]);
    right.push([p[0] - nx * w, p[1] - ny * w]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i++) {
    if (i < left.length - 1) {
      c.quadraticCurveTo(left[i][0], left[i][1], (left[i][0] + left[i + 1][0]) * 0.5, (left[i][1] + left[i + 1][1]) * 0.5);
    } else {
      c.lineTo(left[i][0], left[i][1]);
    }
  }
  c.lineTo(right[right.length - 1][0], right[right.length - 1][1]);
  for (let i = right.length - 2; i >= 0; i--) {
    if (i > 0) {
      c.quadraticCurveTo(right[i][0], right[i][1], (right[i][0] + right[i - 1][0]) * 0.5, (right[i][1] + right[i - 1][1]) * 0.5);
    } else {
      c.lineTo(right[i][0], right[i][1]);
    }
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
}

// Paint sinuous 5-point curved tiger stripes wrapping around a limb segment's 3D cylinder!
function paintCurvedLimbStripes(c, p0, p1, count, rSpan, archAmt, tilt, seed, stripeCol, edgeCol) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const len = hypot(dx, dy) || 1;
  const axU = dx / len, ayU = dy / len;
  const pxU = -ayU, pyU = axU;
  for (let s = 0; s < count; s++) {
    const t = (s + 0.52) / (count + 0.35);
    const bx = mix(p0[0], p1[0], t);
    const by = mix(p0[1], p1[1], t);
    const wave = (hash01(seed + s * 17) - 0.5) * 2.2;
    const wPeak = 1.65 + hash01(seed + s * 13) * 0.85;
    // 5-point sinuous curve wrapping cleanly around the muscle cylinder!
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const f = (k / 4) * 2 - 1; // -1 .. +1 across limb width
      const across = f * rSpan * 0.94;
      const along = f * tilt + (1 - f * f) * archAmt + sin(f * PI) * wave;
      pts.push([bx + pxU * across + axU * along, by + pyU * across + ayU * along]);
    }
    const ws = [0.25, wPeak * 0.82, wPeak, wPeak * 0.78, 0.25];
    if (edgeCol) drawOrganicStripe(c, pts, ws.map((w) => w + 0.45), edgeCol);
    drawOrganicStripe(c, pts, ws, stripeCol);
  }
}

function trunkFrame(rig) {
  const [hx, hy] = rig.pelvis;
  const [sx, sy] = rig.shoulder;
  const L = hypot(sx - hx, sy - hy) || 1;
  const ux = (sx - hx) / L;
  const uy = (sy - hy) / L;
  const nx = -uy;
  const ny = ux;
  return {
    L,
    ang: atan2(sy - hy, sx - hx),
    P: (u, v) => [hx + ux * (u * L) + nx * v, hy + uy * (u * L) + ny * v],
  };
}

function traceSmooth(c, pts) {
  c.beginPath();
  const last = pts[pts.length - 1];
  c.moveTo((pts[0][0] + last[0]) * 0.5, (pts[0][1] + last[1]) * 0.5);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i], nxt = pts[(i + 1) % pts.length];
    c.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
  }
  c.closePath();
}

// =========================================================================
// SILHOUETTE GEOMETRY HELPERS (used BOTH in unified body mass & solo limbs!)
// =========================================================================

function getLegSegs(leg) {
  return leg.hock
    ? [[leg.root, leg.joint, 17.8, 11.2], [leg.joint, leg.hock, 11.0, 6.8], [leg.hock, leg.ankle, 6.8, 6.4]]
    : [[leg.root, leg.joint, 16.8, 10.6], [leg.joint, leg.ankle, 10.4, 7.6]];
}

// Fill ONE leg's unified capsule + smooth ankle/paw hull onto any canvas!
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
    const rm = (r0 + r1) * 0.53;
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
  if (prone > 0.30) {
    c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY); c.clip();
  }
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

  // Continuous ankle-to-paw hull (sculpted rounded feline paw with true 2.5D 0° -> 90° -> 180° yaw orientation!)
  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.35) * 0.42;
    const pcx = ax + cos(pawAng) * 7.6;
    const pcy = ay + sin(pawAng) * 7.6;
    oval(c, pcx, pcy, 11.0, 8.4, fillStyle, pawAng);
    c.fillStyle = fillStyle;
    c.beginPath(); c.arc(ax, ay, 7.8, 0, PI * 2); c.fill();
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

    const baseF = leg.hind ? 13.8 : 15.6;
    const baseB = leg.hind ? 7.2 : 7.6;
    const frontHalf = leg.hind ? 9.8 : 10.8;
    const rightExt = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseF, footDir) : mix(frontHalf, baseB, -footDir)) : baseF;
    const leftExt  = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseB, footDir) : mix(frontHalf, baseF, -footDir)) : baseB;

    if (hasYaw && abs(footDir) < 0.44) {
      // Symmetrical plump front-facing feline velvet paw at 90° dead-front!
      const footRTop = ft(rightExt - 1.2, -5.8);
      const footRMid = ft(rightExt + 0.6, -2.8);
      const footRBot = ft(rightExt - 0.5, -0.2);
      const footLBot = ft(-(leftExt - 0.5), -0.2);
      const footLMid = ft(-(leftExt + 0.6), -2.8);
      const footLTop = ft(-(leftExt - 1.2), -5.8);
      c.beginPath();
      c.moveTo(shinL[0], shinL[1]);
      c.lineTo(shinR[0], shinR[1]);
      c.quadraticCurveTo(mix(shinR[0], footRTop[0], 0.55) + 0.8, mix(shinR[1], footRTop[1], 0.55), footRTop[0], footRTop[1]);
      c.quadraticCurveTo(footRMid[0], footRMid[1], footRBot[0], footRBot[1]);
      c.lineTo(footLBot[0], footLBot[1]);
      c.quadraticCurveTo(footLMid[0], footLMid[1], footLTop[0], footLTop[1]);
      c.quadraticCurveTo(mix(shinL[0], footLTop[0], 0.55) - 0.8, mix(shinL[1], footLTop[1], 0.55), shinL[0], shinL[1]);
      c.closePath();
      c.fillStyle = fillStyle;
      c.fill();
    } else {
      // Sleek feline metacarpal wrist dip -> plump arched cushioned tiger paw dome (cleanly mirrored for dirSign = -1!)
      const fFront = (dirSign >= 0 ? rightExt : leftExt) * dirSign;
      const fBack  = -(dirSign >= 0 ? leftExt : rightExt) * dirSign;
      const shinToe  = dirSign >= 0 ? shinR : shinL;
      const shinHeel = dirSign >= 0 ? shinL : shinR;
      const wristFront   = ft(fFront * 0.34, -9.8);
      const footFrontTop = ft(fFront - 2.0 * dirSign, -6.6);
      const footFrontMid = ft(fFront + 1.0 * dirSign, -3.4);
      const footFrontBot = ft(fFront - 0.5 * dirSign, -0.2);
      const footBackBot  = ft(fBack + 0.8 * dirSign, -0.2);
      const footBackTop  = ft(fBack - 0.2 * dirSign, -4.8);

      c.beginPath();
      c.moveTo(shinHeel[0], shinHeel[1]);
      c.lineTo(shinToe[0], shinToe[1]);
      c.quadraticCurveTo(mix(shinToe[0], wristFront[0], 0.55) - 0.6 * dirSign, mix(shinToe[1], wristFront[1], 0.55), wristFront[0], wristFront[1]);
      c.quadraticCurveTo(mix(wristFront[0], footFrontTop[0], 0.60) + 1.2 * dirSign, footFrontTop[1] - 1.2, footFrontTop[0], footFrontTop[1]);
      c.quadraticCurveTo(footFrontMid[0], footFrontMid[1], footFrontBot[0], footFrontBot[1]);
      c.lineTo(ft(fFront * 0.50, 0.2)[0], ft(fFront * 0.50, 0.2)[1]);
      c.lineTo(ft(fBack * 0.50, 0.2)[0], ft(fBack * 0.50, 0.2)[1]);
      c.lineTo(footBackBot[0], footBackBot[1]);
      c.quadraticCurveTo(ft(fBack - 0.8 * dirSign, -2.2)[0], ft(fBack - 0.8 * dirSign, -2.2)[1], footBackTop[0], footBackTop[1]);
      c.quadraticCurveTo(mix(shinHeel[0], footBackTop[0], 0.54) - 0.8 * dirSign, mix(shinHeel[1], footBackTop[1], 0.54), shinHeel[0], shinHeel[1]);
      c.closePath();
      c.fillStyle = fillStyle;
      c.fill();
    }
  }
}

// Fill seamless flared tail silhouette + strictly monotonic cubic rump-to-tail dorsal curve (ZERO 1px dent at 16x!)
function fillTailSilhouette(c, rig, P, fillStyle) {
  const pts = rig.tail;
  if (!pts || pts.length < 3) return;
  const n = pts.length;
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[max(0, i - 1)];
    const next = pts[min(n - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const d = hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    const frac = i / (n - 1);
    // Tucked monotonic tail base strictly inside rump silhouette (ZERO dorsal 2px tooth!)
    const rad = i === 0 ? 8.0 : (i === 1 ? 6.8 : mix(6.0, 4.4, (frac - 0.14) / 0.86));
    left.push([p[0] + nx * rad, p[1] + ny * rad]);
    right.push([p[0] - nx * rad, p[1] - ny * rad]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < n; i++) {
    const mid = mixPt(left[i - 1], left[i], 0.5);
    c.quadraticCurveTo(left[i - 1][0], left[i - 1][1], mid[0], mid[1]);
  }
  c.lineTo(left[n - 1][0], left[n - 1][1]);
  const tip = pts[n - 1];
  c.lineTo(right[n - 1][0], right[n - 1][1]);
  for (let i = n - 1; i >= 1; i--) {
    const mid = mixPt(right[i], right[i - 1], 0.5);
    c.quadraticCurveTo(right[i][0], right[i][1], mid[0], mid[1]);
  }
  c.lineTo(right[0][0], right[0][1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();
  // Guaranteed seamless rounded feline club tail tip (ZERO arc winding notch at any bend angle!)
  c.beginPath();
  c.arc(tip[0], tip[1], 4.9, 0, PI * 2);
  c.fillStyle = fillStyle;
  c.fill();

  // Strictly C1-tangent rump-to-tail dorsal curve (starts strictly inside outlinePts dorsal contour -> ZERO bump or dip at 16x!)
  const pBack = P(0.02, -23.8);
  const t1Outer = right[1][1] < left[1][1] ? right[1] : left[1];
  const t2Outer = right[2][1] < left[2][1] ? right[2] : left[2];
  const t2Inner = right[2][1] < left[2][1] ? left[2]  : right[2];
  const cp1   = P(-0.10, -22.2);
  const cp2   = mixPt(P(-0.18, -17.8), t1Outer, 0.52);
  c.beginPath();
  c.moveTo(pBack[0], pBack[1]);
  c.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], t1Outer[0], t1Outer[1]);
  c.lineTo(t2Outer[0], t2Outer[1]);
  c.lineTo(t2Inner[0], t2Inner[1]);
  c.lineTo(P(-0.10, 10)[0], P(-0.10, 10)[1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();
}

// Paint tail rings, sunlit orange-to-cream tail gradient & black club tip strictly onto the tail segments!
function paintTailDetails(c, rig) {
  const pts = rig.tail;
  if (!pts || pts.length < 3) return;
  const n = pts.length;
  c.save();
  // Clip cleanly to tail ribbon (starting past rump root so rump shading stays warm orange!)
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[max(0, i - 1)];
    const next = pts[min(n - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const d = hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    const frac = i / (n - 1);
    const rad = (i === 0 ? 8.5 : mix(6.6, 4.8, frac)) + 0.8;
    left.push([p[0] + nx * rad, p[1] + ny * rad]);
    right.push([p[0] - nx * rad, p[1] - ny * rad]);
  }
  c.beginPath();
  c.moveTo(left[1][0], left[1][1]);
  for (let i = 2; i < n; i++) c.lineTo(left[i][0], left[i][1]);
  const tip = pts[n - 1];
  c.lineTo(right[n - 1][0], right[n - 1][1]);
  for (let i = n - 2; i >= 1; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  // Full 360° tip circle inside clip path -> 100% solid charcoal club tip at every bend angle!
  c.moveTo(tip[0] + 6.4, tip[1]);
  c.arc(tip[0], tip[1], 6.4, 0, PI * 2);
  c.clip();

  // Warm sunlit tiger orange root transitioning gradually to warm ivory-cream outer tail rings!
  const g = c.createLinearGradient(pts[1][0], pts[1][1], tip[0], tip[1]);
  g.addColorStop(0.00, 'rgba(189, 120, 59, 0.00)');
  g.addColorStop(0.22, 'rgba(202, 134, 70, 0.72)');
  g.addColorStop(0.65, 'rgba(222, 206, 178, 0.88)');
  g.addColorStop(1.00, 'rgba(236, 228, 212, 0.95)');
  c.fillStyle = g;
  c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Underside cylindrical tail shadow
  c.strokeStyle = 'rgba(72, 42, 22, 0.34)';
  c.lineWidth = 4.0;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(pts[1][0], pts[1][1] + 3.2);
  for (let i = 2; i < n; i++) c.lineTo(pts[i][0], pts[i][1] + 3.2);
  c.stroke();

  // 7 crisp organic dark charcoal tail rings (curved slightly around cylindrical tail!)
  for (let r = 0; r < 7; r++) {
    const fIdx = 1.15 + r * 0.78;
    if (fIdx >= n - 1.05) break;
    const i0 = min(n - 2, floor(fIdx));
    const t = fIdx - i0;
    const cx = mix(pts[i0][0], pts[i0 + 1][0], t);
    const cy = mix(pts[i0][1], pts[i0 + 1][1], t);
    const ang = atan2(pts[i0 + 1][1] - pts[i0][1], pts[i0 + 1][0] - pts[i0][0]);
    const nx = -sin(ang), ny = cos(ang);
    const ux = cos(ang), uy = sin(ang);
    const bandW = r >= 5 ? 2.8 : 2.3;
    c.strokeStyle = PAL.stripe;
    c.lineWidth = bandW;
    c.beginPath();
    c.moveTo(cx - nx * 8 - ux * 1.2, cy - ny * 8 - uy * 1.2);
    c.quadraticCurveTo(cx + ux * 1.2, cy + uy * 1.2, cx + nx * 8 - ux * 1.2, cy + ny * 8 - uy * 1.2);
    c.stroke();
  }

  // Solid charcoal-black rounded club tip (painted cleanly after ribbon clip, still inside source-atop silhouette -> ZERO winding cutout!)
  c.restore();
  const prev = pts[n - 2];
  c.fillStyle = PAL.stripe;
  c.beginPath(); c.arc(mix(prev[0], tip[0], 0.72), mix(prev[1], tip[1], 0.72), 6.0, 0, PI * 2); c.fill();
  c.beginPath(); c.arc(tip[0], tip[1], 5.8, 0, PI * 2); c.fill();
}

// Paint detailed shading, sculpted cream paws, sinuous stripes, toe creases & wounds on a leg region!
function paintLegInteriorDetails(c, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const hock = leg.hock;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;

  const segs = getLegSegs(leg);
  const lastSeg = segs[segs.length - 1];
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const uAng = atan2(uDy, uDx);
  const lDx = lastSeg[1][0] - lastSeg[0][0], lDy = lastSeg[1][1] - lastSeg[0][1];
  const lLen = hypot(lDx, lDy) || 1;
  const lx = lDx / lLen, ly = lDy / lLen;

  const stripeCol = far ? 'rgba(24, 18, 15, 0.84)' : PAL.stripe;
  const edgeCol = far ? null : PAL.stripeEdge;

  // 1) Sculpted warm-cream paws ONLY at the lower paw/toes + 3D knuckle & tendon volume!
  const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
  const footDir = hasYaw ? cos(rig.yaw) : 1;
  const dirSign = footDir >= 0 ? 1 : -1;
  const pawOrigin = hock ? mixPt(hock, leg.ankle, 0.30) : mixPt(leg.joint, leg.ankle, 0.42);
  const pawTipX = biped > 0.35 ? ax + lx * 14 : sx + 5 * footDir;
  const pawTipY = biped > 0.35 ? ay + ly * 14 : sy + 2;
  c.save();
  const pawG = c.createLinearGradient(pawOrigin[0], pawOrigin[1], pawTipX, pawTipY);
  pawG.addColorStop(0.00, 'rgba(232, 224, 210, 0.00)');
  pawG.addColorStop(0.46, 'rgba(232, 224, 210, 0.12)');
  pawG.addColorStop(0.76, far ? 'rgba(174, 165, 154, 0.80)' : 'rgba(234, 226, 212, 0.90)');
  pawG.addColorStop(1.00, far ? 'rgba(122, 114, 105, 0.94)' : 'rgba(192, 182, 168, 0.96)');
  c.fillStyle = pawG;
  c.beginPath();
  c.arc(biped > 0.35 ? ax + lx * 7 : sx + 3 * footDir, biped > 0.35 ? ay + ly * 7 : sy - 5, 19.5, 0, PI * 2);
  c.fill();
  // Anatomical limb musculature highlights & shadowed rear edge (quadriceps/deltoid dome + Achilles tendon crease!)
  if (!far) {
    softShade(c, [mix(rx, jx, 0.46) + 3.5, mix(ry, jy, 0.46) - 2.0], 11.5, 16.0, 232, 162, 92, 0.32, uAng);
    softShade(c, [mix(rx, jx, 0.56) - 6.5, mix(ry, jy, 0.56) + 2.5], 9.0, 15.0, 68, 30, 10, 0.34, uAng);
    if (hock) {
      softShade(c, [mix(jx, hock[0], 0.5) - 4.0, mix(jy, hock[1], 0.5)], 5.5, 11.0, 56, 24, 8, 0.32, atan2(hock[1] - jy, hock[0] - jx));
    }
  }
  c.restore();

  // 2) Subtle velvety limb fur texture painted STRICTLY UNDER stripes (ZERO orange scratch slashes on black stripes!)
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const segPick = i < 14 ? 0 : 1;
    const pA = segPick === 0 ? leg.root : leg.joint;
    const pB = segPick === 0 ? leg.joint : (hock || leg.ankle);
    const sAng = atan2(pB[1] - pA[1], pB[0] - pA[0]);
    const t = ((i % 14) + 0.3) / 14;
    const lat = (hash01(i * 17.1 + (leg.hind ? 5 : 23)) - 0.5) * (segPick === 0 ? 15 : 10);
    const fx = mix(pA[0], pB[0], t) + cos(sAng + PI * 0.5) * lat;
    const fy = mix(pA[1], pB[1], t) + sin(sAng + PI * 0.5) * lat;
    const col = !far
      ? (lat < -1 ? 'rgba(230, 156, 84, 0.28)' : 'rgba(84, 40, 14, 0.24)')
      : 'rgba(48, 22, 8, 0.22)';
    drawFurStrand(c, fx, fy, sAng + (hash01(i * 9.3) - 0.5) * 0.16, 3.0 + (i % 2) * 0.8, 0.85, col, 0.06);
  }
  c.restore();

  // 3) Crisp regal curved tiger limb stripes painted CLEANLY OVER velvety coat!
  if (leg.hind) {
    paintCurvedLimbStripes(c, mixPt(leg.root, leg.joint, 0.36), leg.joint, 2, 13.4, 2.3, 2.8, 17, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, leg.joint, hock, 3, 9.4, 1.8, 2.2, 71, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, hock, leg.ankle, 2, 6.2, 1.2, -1.0, 89, stripeCol, edgeCol);
  } else {
    const startFrac = biped > 0.25 ? 0.30 : 0.34;
    paintCurvedLimbStripes(c, mixPt(leg.root, leg.joint, startFrac), leg.joint, 2, 13.0, -1.9, -2.2, 43, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, leg.joint, leg.ankle, 3, 9.2, -1.7, -1.8, 103, stripeCol, edgeCol);
  }

  // 4) Sculpted 4-toe rounded feline velvet murder-mittens (plump domed toes, shaded pad underside & arched knuckles!)
  if (biped <= 0.35) {
    const isFrontFoot = hasYaw && abs(footDir) < 0.44;
    c.save();
    // Subtle shaded paw-pad cushion shadow grounding the paw
    c.fillStyle = far ? 'rgba(32, 22, 15, 0.54)' : 'rgba(54, 40, 28, 0.46)';
    c.beginPath();
    c.ellipse(sx + (isFrontFoot ? 0 : 3.0 * dirSign), sy - 1.2, 8.8, 1.5, 0, 0, PI * 2);
    c.fill();
    // Plump sunlit velvet-cream toe domes (4 symmetric front toes at 90°, mirrored staggered knuckles at 0°/180°!)
    const toeDomes = isFrontFoot
      ? [[-6.0, -3.6, 2.3, 2.1], [-2.0, -4.3, 2.6, 2.3], [2.0, -4.3, 2.6, 2.3], [6.0, -3.6, 2.3, 2.1]]
      : [[0.2 * dirSign, -4.0, 2.5, 2.2], [4.0 * dirSign, -4.5, 2.7, 2.4], [8.0 * dirSign, -4.3, 2.6, 2.3], [11.6 * dirSign, -3.5, 2.3, 2.0]];
    for (const [kx, ky, krx, kry] of toeDomes) {
      if (!far) {
        softShade(c, [sx + kx, sy + ky], krx, kry, 252, 246, 234, 0.66);
        softShade(c, [sx + kx + 0.4 * dirSign, sy + ky + 1.8], krx * 0.9, kry * 0.7, 138, 126, 112, 0.40);
      } else {
        softShade(c, [sx + kx, sy + ky], krx, kry, 184, 174, 160, 0.36);
      }
    }
    // Delicate curved organic inter-toe shadows (NEVER rigid straight vertical dashes!)
    c.strokeStyle = far ? 'rgba(34, 24, 18, 0.68)' : 'rgba(66, 50, 36, 0.68)';
    c.lineWidth = 1.05;
    c.lineCap = 'round';
    if (isFrontFoot) {
      for (const [tx, topY] of [[-4.0, -5.0], [0.0, -5.4], [4.0, -5.0]]) {
        c.beginPath();
        c.moveTo(sx + tx, sy + topY);
        c.quadraticCurveTo(sx + tx * 1.08, sy + topY * 0.46, sx + tx * 1.05, sy - 0.5);
        c.stroke();
      }
    } else {
      for (const [tx, topY] of [[2.2, -5.2], [6.1, -5.5], [10.0, -4.8]]) {
        c.beginPath();
        c.moveTo(sx + (tx - 0.8) * dirSign, sy + topY);
        c.quadraticCurveTo(sx + (tx + 0.9) * dirSign, sy + topY * 0.46, sx + (tx + 0.4) * dirSign, sy - 0.5);
        c.stroke();
      }
    }
    c.restore();
  }

  if (rig) drawTigerLegWounds(c, leg, rig, far);
}

// Draw retractable 10cm curved razor claws on top of paw silhouette!
function drawLegClaws(c, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;
  const clawsOut = clamp(leg.clawsOut || 0, 0, 1);
  const segs = getLegSegs(leg);
  const lastSeg = segs[segs.length - 1];
  const lAng = atan2(lastSeg[1][1] - lastSeg[0][1], lastSeg[1][0] - lastSeg[0][0]);

  if (biped > 0.35 && !leg.hind) {
    if (clawsOut > 0.15) {
      const pawAng = lAng + (leg.clawAng || 0.35) * 0.42;
      const pcx = ax + cos(pawAng) * 11.4;
      const pcy = ay + sin(pawAng) * 11.4;
      const perpX = -sin(pawAng), perpY = cos(pawAng);
      const spread = leg.clawSpread || 1.15;
      for (let k = 0; k < 4; k++) {
        const off = (k - 1.5) * 3.6 * spread;
        const bx = pcx + perpX * off - cos(pawAng) * abs(k - 1.5) * 1.1;
        const by = pcy + perpY * off - sin(pawAng) * abs(k - 1.5) * 1.1;
        drawFelineClaw(c, bx, by, pawAng + 0.24 + (k - 1.5) * 0.14, (9.4 - abs(k - 1.5) * 0.45) * clawsOut, 1.95, far);
      }
    }
  } else if (prone > 0.42) {
    if (!far) {
      c.save();
      c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY - 0.5); c.clip();
      c.strokeStyle = 'rgba(28, 18, 12, 0.68)';
      c.lineWidth = 1.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(mix(rx, jx, 0.20), mix(ry, jy, 0.20) - 7);
      c.quadraticCurveTo(jx, jy - 9, mix(jx, ax, 0.68), mix(jy, ay, 0.68) - 6);
      c.stroke();
      c.restore();
    }
  } else if (clawsOut > 0.22) {
    const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
    const footDir = hasYaw ? cos(rig.yaw) : 1;
    const dirSign = footDir >= 0 ? 1 : -1;
    c.save();
    if (leg.planted) {
      c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY - 0.2); c.clip();
    }
    if (hasYaw && abs(footDir) < 0.46) {
      const py = min(leg.groundY - 1.2, sy - 3.0);
      const xs = [-6.2, -2.0, 2.0, 6.2];
      for (let k = 0; k < 4; k++) {
        drawFelineClaw(c, sx + xs[k], py, PI * 0.5 + (k - 1.5) * 0.08, (leg.hind ? 3.8 : 4.6) * clawsOut, leg.hind ? 1.25 : 1.50, far, k < 2 ? -1 : 1);
      }
    } else {
      const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.28) * dirSign;
      const cs = cos(rot), sn = sin(rot);
      const ft = (fx, fy) => [sx + (fx * dirSign) * cs - fy * sn, sy + (fx * dirSign) * sn + fy * cs];
      const clawSpecs = leg.hind
        ? [[4.4, -2.5, 4.4, 0.14], [8.0, -2.6, 5.0, 0.12], [11.2, -2.8, 5.2, 0.10], [13.0, -3.0, 4.4, 0.08]]
        : [[3.8, -2.6, 5.4, 0.16], [7.6, -2.8, 6.4, 0.14], [11.0, -3.0, 6.8, 0.12], [13.5, -3.2, 5.8, 0.09]];
      for (const [fx, fy, cLen, cAng] of clawSpecs) {
        const [bx, by] = ft(fx, fy);
        const ang = dirSign >= 0 ? (rot + cAng) : (PI - (rot + cAng));
        drawFelineClaw(c, bx, by, ang, cLen * clawsOut, leg.hind ? 1.35 : 1.65, far, dirSign);
      }
    }
    c.restore();
  }
}

// =========================================================================
// PASS 1: RECESSED FAR LIMBS (100% opaque warm-shadowed plane BEHIND torso!)
// =========================================================================
function drawFarLimb(targetCtx, leg, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.farOrgMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, leg.hock ? leg.hock[0] : jx, ax, sx) - 26;
  const maxX = max(rx, jx, leg.hock ? leg.hock[0] : jx, ax, sx) + 26;
  const minY = min(ry, jy, leg.hock ? leg.hock[1] : jy, ay) - 24;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 14, midY + 2, midX + 14, midY - 2);
  cylG.addColorStop(0.00, PAL.farOrgDark);
  cylG.addColorStop(0.35, PAL.farOrgMid);
  cylG.addColorStop(0.72, PAL.farOrgHi);
  cylG.addColorStop(1.00, PAL.farOrgMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  // 64x64 16-bit pixel fur grain texture locked to limb root (zero wallpaper sliding!)
  if (lctxPatFar) {
    lctx.save();
    lctx.translate(rx, ry);
    lctx.fillStyle = lctxPatFar;
    lctx.fillRect(minX - rx, minY - ry, maxX - minX, maxY - minY);
    lctx.restore();
  }

  // Underbelly & brisket cast shadow darkening upper far leg smoothly where it emerges from beneath chest/torso
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const usG = lctx.createLinearGradient(rx - ux * 6, ry - uy * 6, jx + ux * 14, jy + uy * 14);
  usG.addColorStop(0.00, 'rgba(20, 11, 6, 0.82)');
  usG.addColorStop(0.55, 'rgba(24, 14, 8, 0.42)');
  usG.addColorStop(1.00, 'rgba(28, 16, 10, 0.00)');
  lctx.fillStyle = usG;
  lctx.fillRect(minX - 4, minY - 4, (maxX - minX) + 8, (maxY - minY) + 8);

  paintLegInteriorDetails(lctx, leg, true, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, true, rig);

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 2: UNIFIED NEAR BODY MASS (Tail + Torso + NearHind [+ Quadruped NearFront])
// All silhouettes MERGED FIRST -> shaded, 3D-belly-lit & striped as ONE continuous tiger!
// =========================================================================
function drawUnifiedNearBodyMass(targetCtx, rig, mergeNearFront) {
  const { P, ang } = trunkFrame(rig);
  const meta = getCellMeta(rig.expression);
  const r = rig.rear || 0;
  const cr = rig.crouch || 0;
  const arch = rig.arch * 4.8;
  const swell = rig.breath * 1.8;
  const sag = rig.bellyLag * 0.8;
  const scap = rig.scapulaLift || 0;
  const nearHind = rig.legs[2];
  const nearFront = rig.legs[3];

  const napePt   = headPoint(rig, meta.nape[0], meta.nape[1]);
  const napeIn   = headPoint(rig, meta.nape[0] + 24, meta.nape[1] + 16);
  const throatIn = headPoint(rig, meta.throat[0] + 14, meta.throat[1] - 18);
  const throatPt = headPoint(rig, meta.throat[0] + 2, meta.throat[1] - 1);

  // Deep rounded convex feline brisket/sternum keel smoothly meeting upper humerus (ZERO 90° shelf slicing across farFront!)
  const scapPeak = P(0.84, -27.5 - scap * 0.85 - arch * 0.35 + r * 4);
  const napeMid = [
    mix(scapPeak[0], napePt[0], 0.54),
    mix(scapPeak[1], napePt[1], 0.50) - 0.5,
  ];
  const chestFront = P(1.05, 24.5 + swell * 0.4 + r * 5);
  const brisketPt = [
    mix(chestFront[0], throatPt[0], 0.46) + 4.0,
    mix(chestFront[1], throatPt[1], 0.46) + 4.0,
  ];

  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];
  const outlinePts = [
    P(-0.24,   4),
    P(-0.21, -13),
    P(-0.08, -23.5),
    P( 0.10, -25.5 - arch * 0.5),
    P( 0.42, -21.5 - arch * 0.7 + cr * 3.0),
    P( 0.68, -25.0 - scap * 0.55 - arch * 0.4),
    scapPeak,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P( 0.72,  26.5 + sag * 0.5 + swell * 0.6 + r * 4)),
    clampG(P( 0.45,  22.0 + sag * 0.5 + swell * 0.5 + r * 2)),
    clampG(P( 0.18,  17.0 + sag * 0.3 + r * 2)),
    clampG(P(-0.06,  15.5 + r * 2)),
    clampG(P(-0.20,  12.5)),
  ];

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  // --- STEP A: MERGE ALL UNIFIED SILHOUETTES INTO ONE SOLID ORGANIC MASS ---
  // 1) Tail + flared tangent rump-tail bridge
  fillTailSilhouette(mctx, rig, P, PAL.orgMid);

  // 2) Sleek feline torso & neck (ZERO hanging oval shaving-cream blobs!)
  traceSmooth(mctx, outlinePts);
  mctx.fillStyle = PAL.orgMid;
  mctx.fill();

  // 3) Near hind leg + strictly inset bone-tangent feline flank-fold fascia (ZERO protruding hook at any leg angle!)
  fillLegSilhouette(mctx, nearHind, rig, PAL.orgMid);
  if ((rig.prone || 0) < 0.45) {
    const flankA = clampG(P(0.28, 17.0));
    const flankB = mixPt(nearHind.root, nearHind.joint, 0.72);
    mctx.beginPath();
    mctx.moveTo(P(0.04, 2)[0], P(0.04, 2)[1]);
    mctx.lineTo(flankA[0], flankA[1]);
    mctx.quadraticCurveTo(mix(flankA[0], flankB[0], 0.52), mix(flankA[1], flankB[1], 0.52) - 1.2, flankB[0], min(GROUND_Y - 4, flankB[1]));
    mctx.lineTo(nearHind.root[0], nearHind.root[1]);
    mctx.closePath();
    mctx.fillStyle = PAL.orgMid;
    mctx.fill();
  }

  // 4) Near front leg + strictly inset bone-tangent armpit & pectoral webs (ZERO protruding corner hooks across all 34 motions!)
  if (mergeNearFront) {
    fillLegSilhouette(mctx, nearFront, rig, PAL.orgMid);
    if ((rig.prone || 0) < 0.45) {
      const pitA = clampG(P(0.62, 22.0));
      const pitB = mixPt(nearFront.root, nearFront.joint, 0.70);
      mctx.beginPath();
      mctx.moveTo(P(0.82, 2)[0], P(0.82, 2)[1]);
      mctx.lineTo(pitA[0], pitA[1]);
      mctx.quadraticCurveTo(mix(pitA[0], pitB[0], 0.52), mix(pitA[1], pitB[1], 0.52) - 1.5, pitB[0], min(GROUND_Y - 4, pitB[1]));
      mctx.lineTo(nearFront.root[0], nearFront.root[1]);
      mctx.closePath();
      mctx.fillStyle = PAL.orgMid;
      mctx.fill();

      const chestB = mixPt(nearFront.root, nearFront.joint, 0.50);
      mctx.beginPath();
      mctx.moveTo(chestFront[0], chestFront[1]);
      mctx.quadraticCurveTo(mix(chestFront[0], chestB[0], 0.52), mix(chestFront[1], chestB[1], 0.52), chestB[0], min(GROUND_Y - 4, chestB[1]));
      mctx.lineTo(nearFront.root[0], nearFront.root[1] - 2);
      mctx.closePath();
      mctx.fillStyle = PAL.orgMid;
      mctx.fill();
    }
  }

  // --- STEP B: UNIFIED LIGHTING, 3D-SHADED CREAM BELLY, ANATOMY & SINUOUS STRIPES INSIDE ONE MASK ---
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  // 1) Continuous sunlit Siberian winter orange lighting across ENTIRE unified tiger (back -> rump -> tail root -> shoulder -> legs!)
  const topPt = P(0.50, -34);
  const botPt = P(0.50,  58);
  const cyl = mctx.createLinearGradient(topPt[0], topPt[1], botPt[0], botPt[1]);
  cyl.addColorStop(0.00, PAL.orgGold);
  cyl.addColorStop(0.18, PAL.orgHi);
  cyl.addColorStop(0.42, PAL.orgLit);
  cyl.addColorStop(0.68, PAL.orgMid);
  cyl.addColorStop(0.88, PAL.orgDark);
  cyl.addColorStop(1.00, PAL.orgDeep);
  mctx.fillStyle = cyl;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 1b) 64x64 16-bit pixel fur-grain texture locked to pelvis (ZERO smooth flat plastic paint, ZERO wallpaper swimming!)
  if (mctxPatBody) {
    mctx.save();
    mctx.translate(rig.pelvis[0], rig.pelvis[1]);
    mctx.fillStyle = mctxPatBody;
    mctx.fillRect(-rig.pelvis[0], -rig.pelvis[1], LOGICAL_W, LOGICAL_H);
    mctx.restore();
  }

  // 2) 100% OPAQUE SPLIT ANATOMICAL CREAM UNDERSIDE (ZERO white sitting under orange shoulder or hind thigh -> ZERO semi-transparent look!)
  const wG = mctx.createLinearGradient(...P(0.50, 8), ...P(0.50, 28));
  wG.addColorStop(0.00, PAL.wHi);
  wG.addColorStop(0.32, PAL.wLit);
  wG.addColorStop(0.64, PAL.wMid);
  wG.addColorStop(0.88, PAL.wShade);
  wG.addColorStop(1.00, PAL.wDeep);

  // Zone A: Silky softly feathered athletic Siberian winter belly strictly between hind thigh & front shoulder (ZERO hard vertical step or combed ticks!)
  const bellyZoneA = [
    P(0.28, 18.0),
    P(0.37, 14.5),
    P(0.49, 14.5),
    P(0.58, 16.5),
    P(0.63, 21.5),
    clampG(P(0.60, 29.0)),
    clampG(P(0.46, 28.0)),
    clampG(P(0.29, 24.0)),
  ];
  mctx.save();
  traceSmooth(mctx, bellyZoneA);
  const bellySoftG = mctx.createLinearGradient(...P(0.46, 13.5), ...P(0.46, 28.5));
  bellySoftG.addColorStop(0.00, 'rgba(218, 208, 192, 0.00)');
  bellySoftG.addColorStop(0.26, 'rgba(222, 214, 198, 0.86)');
  bellySoftG.addColorStop(0.55, PAL.wLit);
  bellySoftG.addColorStop(0.82, PAL.wMid);
  bellySoftG.addColorStop(1.00, PAL.wShade);
  mctx.fillStyle = bellySoftG;
  mctx.fill();
  if (mctxPatWhite) {
    mctx.clip();
    mctx.translate(rig.pelvis[0], rig.pelvis[1]);
    mctx.fillStyle = mctxPatWhite;
    mctx.fillRect(-rig.pelvis[0], -rig.pelvis[1], LOGICAL_W, LOGICAL_H);
  }
  mctx.restore();

  // Zone B: Softly feathered Siberian winter throat & front brisket strictly on front chest contour (ZERO blocky white patch next to dark far leg!)
  const bibBackTop = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 6);
  const bibBackMid = [mix(chestFront[0], throatPt[0], 0.50) - 4.0, mix(chestFront[1], throatPt[1], 0.50)];
  const bibBackBot = clampG(P(1.02, 24.5));
  const chestBibPts = [
    bibBackTop,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    bibBackBot,
    bibBackMid,
  ];
  mctx.save();
  traceSmooth(mctx, chestBibPts);
  const chestBibG = mctx.createLinearGradient(bibBackMid[0] - 2, bibBackMid[1], brisketPt[0] + 6, brisketPt[1] - 2);
  chestBibG.addColorStop(0.00, 'rgba(185, 172, 154, 0.00)');
  chestBibG.addColorStop(0.32, 'rgba(202, 192, 176, 0.72)');
  chestBibG.addColorStop(0.68, PAL.wLit);
  chestBibG.addColorStop(1.00, PAL.wHi);
  mctx.fillStyle = chestBibG;
  mctx.fill();
  mctx.restore();

  // Sculpted 270kg Amur big-cat anatomical musculature (sunlit tawny-gold dorsal/deltoid/haunch crests + deep oblique & axilla contours!)
  if (mergeNearFront) {
    const [shx, shy] = nearFront.root;
    const [elx, ely] = nearFront.joint;
    const armAng = atan2(ely - shy, elx - shx);
    softShade(mctx, [mix(shx, elx, 0.22) + 4, mix(shy, ely, 0.22) - 5], 17, 12, 238, 166, 86, 0.38, armAng);
    softShade(mctx, [mix(shx, elx, 0.54) - 9, mix(shy, ely, 0.54) + 3], 11, 17, 72, 34, 10, 0.32, armAng);
  }
  softShade(mctx, P(0.48, -13), 30, 12, 236, 164, 86, 0.32, ang);
  softShade(mctx, P(0.30,  10), 17,  9, 76, 36, 12, 0.24, ang - 0.12);
  softShade(mctx, P(0.14,  13), 13, 10, 72, 32, 10, 0.26, ang - 0.22);
  softShade(mctx, P(0.80, -18 - scap * 0.4), 27, 14, 240, 170, 92, 0.42, ang + 0.1);
  softShade(mctx, P(0.02, -13), 26, 14, 234, 162, 86, 0.38, ang - 0.05);
  softShade(mctx, P(0.50,  18), 38,  8, 66, 30, 10, 0.18, ang);

  // Seamless neck-collar harmonization locked 1:1 to tiger-heads.png median neck RGB [165, 99, 46]
  const [shx0, shy0] = rig.shoulder;
  const [hx0, hy0] = rig.headSocket;
  const collarCx = mix(shx0 + 6, hx0 + 4, 0.62);
  softShade(mctx, [collarCx, napePt[1] + 12], 32, 18, 165, 99, 46, 0.50, 0.08);

  // Subtle velvety under-stripe winter coat micro-shading (STRICTLY BEFORE stripes -> ZERO scratchy orange slashes over black stripes!)
  mctx.lineCap = 'round';
  for (let i = 0; i < 110; i++) {
    const u = -0.20 + hash01(i * 19.3 + 3.7) * 1.18;
    const v = -24 + hash01(i * 29.7 + 7.1) * 44;
    const pt = P(u, v);
    const furAng = ang + PI * 0.80 + (hash01(i * 11.1) - 0.5) * 0.16 - r * 0.34;
    const isBelly = u > 0.28 && u < 0.62 && v > 14.5;
    const col = isBelly
      ? 'rgba(244, 238, 226, 0.24)'
      : (v < -8 ? 'rgba(238, 176, 102, 0.26)' : 'rgba(118, 60, 20, 0.22)');
    drawFurStrand(mctx, pt[0], pt[1], furAng, 2.6 + (i % 3) * 0.7, 0.85, col, 0.06);
  }

  // 3) Tail rings, gradient & black club tip (painted cleanly inside the unified tail+rump!)
  paintTailDetails(mctx, rig);

  // 4) REGAL, CLEAN, CALLIGRAPHIC PANTHERA TIGRIS ALTAICA STRIPES!
  //    - Every dorsal ribbon wraps cleanly OVER the spine contour (v0 = -30, zero floating spear-tips!)
  //    - Harmonious anatomical S-curve rhythm flowing across haunch -> ribcage -> shoulder
  //    - ZERO ugly upside-down chicken-foot tridents! Only crisp natural paired ribbons & dorsal V-splits!
  //    - Painted CLEANLY AFTER coat shading so stripes read velvety jet-black (matching tiger-heads.png 1:1!)
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const stripeSpecs = [
    // [u0, v0, u2, v2, curv, wPeak, pairDu, pairScale]
    [-0.17, -28, -0.08,   6, -0.055, 2.3, null, 0],
    [-0.07, -30,  0.03,  11, -0.048, 2.7, -0.038, 0.62],
    [ 0.07, -30,  0.14,  15, -0.038, 2.8,  null, 0],
    [ 0.18, -30,  0.23,  11, -0.028, 2.1,  null, 0],
    [ 0.28, -30,  0.34,  17, -0.036, 3.0,  0.042, 0.65],
    [ 0.43, -30,  0.47,  16, -0.028, 2.5,  null, 0],
    [ 0.54, -30,  0.59,  17, -0.034, 2.9,  0.044, 0.64],
    [ 0.68, -31 - scap * 0.4, 0.71, 13, -0.026, 2.7, null, 0],
    [ 0.79, -32 - scap * 0.5, 0.82,  8, -0.018, 2.5, null, 0],
    [ 0.89, -30 - scap * 0.3, 0.92,  3, -0.012, 2.0, null, 0],
  ];
  for (const [u0, v0, u2, v2, curv, wp, pairDu, pairScale] of stripeSpecs) {
    const uMid = (u0 + u2) * 0.5;
    const rollV = twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(uMid, 0, 1)) * 2.1) * twistAmp * 6.2 : 0;
    const rollC = twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(uMid, 0, 1)) * 2.1) * twistAmp * 0.032 : 0;
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      const u = mix(u0, u2, t) + sin(t * PI) * (curv + rollC);
      const v = mix(v0, v2, t) + rollV * (0.45 + 0.55 * sin(t * PI));
      pts.push(P(u, v));
    }
    const ws = [wp * 0.95, wp * 0.92, wp * 0.86, wp * 0.54, 0.18];
    drawOrganicStripe(mctx, pts, ws.map((w) => w + 0.46), PAL.stripeEdge);
    drawOrganicStripe(mctx, pts, ws, PAL.stripe);
    // Authentic Siberian dorsal paired twin-ribbon (joins cleanly at spine -> graceful slender twin curve!)
    if (pairDu !== null) {
      const pPts = [];
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const u = mix(u0 + pairDu * 0.35, u2 + pairDu, t) + sin(t * PI) * (curv * 0.85 + rollC);
        const v = mix(v0, mix(v0, v2, 0.78), t) + rollV * (0.45 + 0.55 * sin(t * PI));
        pPts.push(P(u, v));
      }
      const pws = [wp * pairScale * 0.9, wp * pairScale * 0.85, wp * pairScale * 0.72, wp * pairScale * 0.42, 0.16];
      drawOrganicStripe(mctx, pPts, pws.map((w) => w + 0.40), PAL.stripeEdge);
      drawOrganicStripe(mctx, pPts, pws, PAL.stripe);
    }
  }
  // 2 Graceful Anatomical Torso-to-Limb Bridge Stripes flowing smoothly from rump->thigh & scapula->shoulder!
  if ((rig.prone || 0) < 0.40) {
    const hipTop = P(-0.02, -4);
    const hipMid = mixPt(nearHind.root, nearHind.joint, 0.25);
    const hipEnd = [mix(nearHind.root[0], nearHind.joint[0], 0.42) + 4, mix(nearHind.root[1], nearHind.joint[1], 0.42)];
    drawOrganicStripe(mctx, [hipTop, hipMid, hipEnd], [0.35, 2.1, 0.25], PAL.stripeEdge);
    drawOrganicStripe(mctx, [hipTop, hipMid, hipEnd], [0.25, 1.7, 0.20], PAL.stripe);
    if (mergeNearFront) {
      const shTop = P(0.76, -8);
      const shMid = mixPt(nearFront.root, nearFront.joint, 0.23);
      const shEnd = [mix(nearFront.root[0], nearFront.joint[0], 0.42) - 4, mix(nearFront.root[1], nearFront.joint[1], 0.42)];
      drawOrganicStripe(mctx, [shTop, shMid, shEnd], [0.35, 2.0, 0.25], PAL.stripeEdge);
      drawOrganicStripe(mctx, [shTop, shMid, shEnd], [0.25, 1.6, 0.20], PAL.stripe);
    }
  }
  // 2 clean swept nape collar stripes harmonizing smoothly with tiger-heads.png cheek/nape markings!
  const napeS1 = [mixPt(scapPeak, napePt, 0.40), [mix(shx0, hx0, 0.52), mix(scapPeak[1], throatPt[1], 0.34)], [mix(shx0, hx0, 0.64), mix(scapPeak[1], throatPt[1], 0.54)]];
  const napeS2 = [mixPt(scapPeak, napePt, 0.72), [mix(shx0, hx0, 0.78), mix(napePt[1], throatPt[1], 0.34)], [mix(shx0, hx0, 0.88), mix(napePt[1], throatPt[1], 0.50)]];
  drawOrganicStripe(mctx, napeS1, [1.8, 1.7, 0.25], PAL.stripe);
  drawOrganicStripe(mctx, napeS2, [1.6, 1.5, 0.25], PAL.stripe);

  // 5) Paint sculpted cream paws, crisp regal limb stripes, toe creases & wounds directly inside the unified mass!
  if ((rig.prone || 0) > 0.35) {
    mctx.save();
    mctx.strokeStyle = 'rgba(42, 22, 10, 0.38)';
    mctx.lineWidth = 4.2;
    mctx.lineCap = 'round';
    mctx.beginPath();
    mctx.moveTo(nearHind.root[0], nearHind.root[1] + 2);
    mctx.quadraticCurveTo(nearHind.joint[0] + 4, nearHind.joint[1] + 3, nearHind.hock[0], nearHind.hock[1] + 2);
    mctx.stroke();
    const hg = mctx.createLinearGradient(nearHind.joint[0], nearHind.joint[1] - 12, nearHind.hock[0], nearHind.sole[1]);
    hg.addColorStop(0.00, PAL.orgGold);
    hg.addColorStop(0.35, PAL.orgHi);
    hg.addColorStop(0.75, PAL.orgMid);
    hg.addColorStop(1.00, PAL.orgDark);
    fillLegSilhouette(mctx, nearHind, rig, hg);
    if (mctxPatBody) {
      mctx.save();
      mctx.translate(nearHind.root[0], nearHind.root[1]);
      fillLegSilhouette(mctx, { ...nearHind, root: [0, 0], joint: [nearHind.joint[0] - nearHind.root[0], nearHind.joint[1] - nearHind.root[1]], hock: nearHind.hock ? [nearHind.hock[0] - nearHind.root[0], nearHind.hock[1] - nearHind.root[1]] : null, ankle: [nearHind.ankle[0] - nearHind.root[0], nearHind.ankle[1] - nearHind.root[1]], sole: [nearHind.sole[0] - nearHind.root[0], nearHind.sole[1] - nearHind.root[1]], groundY: nearHind.groundY - nearHind.root[1] }, rig, mctxPatBody);
      mctx.restore();
    }
    mctx.restore();
  }
  paintLegInteriorDetails(mctx, nearHind, false, rig);
  if (mergeNearFront) {
    if ((rig.prone || 0) > 0.35) {
      mctx.save();
      const fg = mctx.createLinearGradient(nearFront.root[0], nearFront.root[1] - 10, nearFront.ankle[0], nearFront.sole[1]);
      fg.addColorStop(0.00, PAL.orgHi);
      fg.addColorStop(0.55, PAL.orgMid);
      fg.addColorStop(1.00, PAL.orgDark);
      fillLegSilhouette(mctx, nearFront, rig, fg);
      mctx.restore();
    }
    paintLegInteriorDetails(mctx, nearFront, false, rig);
  }

  // 7) Per-zone YouTube-safe torso wounds
  drawTigerTorsoWounds(mctx, rig, P);

  mctx.restore();

  // 8) Retractable claws on near hind [& merged near front]
  drawLegClaws(mctx, nearHind, false, rig);
  if (mergeNearFront) {
    drawLegClaws(mctx, nearFront, false, rig);
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 3 (BIPEDAL / AERIAL ONLY): 100% OPAQUE FOREGROUND NEAR ARM (IRONCLAD Z-DEPTH!)
// Strictly IN FRONT OF chest AND far arm — ZERO bleed-through, soft chest shadow + crisp rim!
// =========================================================================
function drawRaisedNearArmForeground(targetCtx, leg, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  // 1) Soft cast shadow onto chest directly beneath the raised near forearm (gives unmistakable 3D Z-separation!)
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  targetCtx.strokeStyle = 'rgba(24, 14, 8, 0.32)';
  targetCtx.lineWidth = 14;
  targetCtx.lineCap = 'round';
  targetCtx.beginPath();
  targetCtx.moveTo(mix(rx, jx, 0.45) + 3, mix(ry, jy, 0.45) + 5);
  targetCtx.lineTo(jx + 4, jy + 6);
  targetCtx.lineTo(ax + 3, ay + 6);
  targetCtx.stroke();
  targetCtx.restore();

  // 2) Render 100% OPAQUE sunlit near arm on legCanvas
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.orgMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 26;
  const maxX = max(rx, jx, ax, sx) + 26;
  const minY = min(ry, jy, ay) - 24;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 15, midY + 8, midX + 15, midY - 8);
  cylG.addColorStop(0.00, PAL.orgDark);
  cylG.addColorStop(0.28, PAL.orgMid);
  cylG.addColorStop(0.68, PAL.orgHi);
  cylG.addColorStop(1.00, PAL.orgGold);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  // 64x64 16-bit pixel fur grain texture matching sunlit torso 1:1 (locked to shoulder root!)
  if (lctxPatBody) {
    lctx.save();
    lctx.translate(rx, ry);
    lctx.fillStyle = lctxPatBody;
    lctx.fillRect(minX - rx, minY - ry, maxX - minX, maxY - minY);
    lctx.restore();
  }

  paintLegInteriorDetails(lctx, leg, false, rig);

  // Crisp anatomical dark rim along BOTH forearm edges & around cream paw separating near arm sharply from cheek ruff & chest!
  const fDx = ax - jx, fDy = ay - jy;
  const fLen = hypot(fDx, fDy) || 1;
  const fnx = -fDy / fLen, fny = fDx / fLen;
  const rimSign = fny >= 0 ? 1 : -1;
  lctx.strokeStyle = 'rgba(30, 18, 12, 0.78)';
  lctx.lineWidth = 2.0;
  lctx.lineCap = 'round';
  lctx.beginPath();
  lctx.moveTo(jx + fnx * rimSign * 9.6, jy + fny * rimSign * 9.6);
  lctx.lineTo(ax + fnx * rimSign * 7.2, ay + fny * rimSign * 7.2);
  lctx.stroke();
  // Subtle crisp top contour separating cream near wrist/paw cleanly against white cheek ruff!
  lctx.strokeStyle = 'rgba(44, 28, 18, 0.56)';
  lctx.lineWidth = 1.4;
  lctx.beginPath();
  lctx.moveTo(mix(jx, ax, 0.45) - fnx * rimSign * 8.2, mix(jy, ay, 0.45) - fny * rimSign * 8.2);
  lctx.lineTo(ax - fnx * rimSign * 7.2, ay - fny * rimSign * 7.2);
  lctx.stroke();
  lctx.restore();

  drawLegClaws(lctx, leg, false, rig);

  // Quantize raised near arm in pixel space BEFORE feathering the top shoulder root!
  const { x0, y0, w, h } = tigerBufBounds(rig);
  quantizeCanvasRect(lctx, x0, y0, w, h);

  // Feather ONLY the extreme top-back shoulder socket edge (0..22% strictly over orange scapula -> seamless deltoid merge!)
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  lctx.save();
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'destination-out';
  const sockG = lctx.createLinearGradient(rx - ux * 14, ry - uy * 14, rx + ux * (uLen * 0.24), ry + uy * (uLen * 0.24));
  sockG.addColorStop(0.00, 'rgba(0,0,0,0.92)');
  sockG.addColorStop(0.45, 'rgba(0,0,0,0.38)');
  sockG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
  lctx.fillStyle = sockG;
  lctx.fillRect(minX - 10, minY - 14, (maxX - minX) + 20, (maxY - minY) + 28);
  lctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 4: SEAMLESS 2D PIXEL HEAD + PIXEL-ACCURATE DUAL-EYE SHADED BLINK!
// =========================================================================
function drawDualEyeShadedBlink(c, meta, blinkAmt) {
  if (!meta.eyes || blinkAmt <= 0.12) return;
  const b = smooth(clamp(blinkAmt, 0, 1));
  for (const eye of meta.eyes) {
    c.save();
    c.translate(eye.cx, eye.cy);
    c.rotate(eye.rot);

    // Clip strictly to the anatomical almond eye socket (NEVER spills onto white eyebrow!)
    c.beginPath();
    c.ellipse(0, 0, eye.rx, eye.ry, 0, 0, PI * 2);
    c.clip();

    // Upper eyelid descends 100% cleanly across the golden iris while lower lid rises gently to meet it!
    const topY = -eye.ry - 2;
    const lidBottomY = mix(-eye.ry + 0.5, eye.ry * 0.62, b);

    // Shaded realistic feline eyelid gradient (blends seamlessly with dark brow socket above -> warm amber lid -> dark lash rim!)
    const lidG = c.createLinearGradient(0, topY, 0, lidBottomY + 2);
    lidG.addColorStop(0.00, '#5e391e');
    lidG.addColorStop(0.28, '#9e6232');
    lidG.addColorStop(0.62, '#b6743c');
    lidG.addColorStop(0.88, '#663a1c');
    lidG.addColorStop(1.00, '#1e140f');

    c.fillStyle = lidG;
    c.beginPath();
    c.moveTo(-eye.rx - 2, topY);
    c.lineTo( eye.rx + 2, topY);
    c.lineTo( eye.rx + 2, lidBottomY);
    c.quadraticCurveTo(0, lidBottomY + 2.0 * b, -eye.rx - 2, lidBottomY - 0.5);
    c.closePath();
    c.fill();

    // Lower lid rises smoothly to cover remaining bottom sclera/iris so 100% blink shows ZERO peeking iris!
    if (b > 0.25) {
      const loT = (b - 0.25) / 0.75;
      const loTopY = mix(eye.ry + 2, lidBottomY - 0.6, loT);
      const loG = c.createLinearGradient(0, loTopY, 0, eye.ry + 2);
      loG.addColorStop(0.00, '#4a2c18');
      loG.addColorStop(0.35, '#9d683b');
      loG.addColorStop(1.00, '#c4905c');
      c.fillStyle = loG;
      c.fillRect(-eye.rx - 2, loTopY, (eye.rx + 2) * 2, eye.ry * 2);
    }

    // Crisp curved dark feline closed-lash crescent (authentic big-cat calm blink!)
    c.strokeStyle = '#191412';
    c.lineWidth = 2.0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-eye.rx * 0.90, lidBottomY - 0.5);
    c.quadraticCurveTo(0, lidBottomY + 2.2 * b, eye.rx * 0.92, lidBottomY + 0.2);
    c.stroke();

    c.restore();
  }
}

function drawTigerHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const hYaw = rig.headYaw || 0;
  const hYawVel = rig.headYawVel || 0;
  const headPct = normalizeDamage(rig.damage).head;

  // Seamless 3D Head-Yaw Turn on 2D Body (positive headYaw turns toward/across camera using 33-angle tiger-head-turn.png!)
  if (hYaw > 0.035 && turnHeadSheetReady && cleanTurnHeadSheet) {
    const uTurn = clamp(hYaw / PI, 0, 1);
    const tIdx = clamp(round(uTurn * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
    const sx = tIdx * HEAD_CELL_W;
    const tSin = clamp(sin(min(hYaw, PI * 0.5)), 0, 1);
    const depthPop = 1 + tSin * 0.068;
    const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
    const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
    // Anchor stays locked squarely on the muscular neck socket from 0° (52,88) through 90° dead-front (74,85) -> ZERO neck gap!
    const ax = mix(HEAD_ANCHOR_X, 74, tSin) * HEAD_DRAW_SCALE * depthPop;
    const ay = mix(HEAD_ANCHOR_Y, 85, tSin) * HEAD_DRAW_SCALE * depthPop;

    let headSrc = cleanTurnHeadSheet;
    let srcX = sx;
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.globalCompositeOperation = 'source-over';
      hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawTigerHeadCellWounds(hctx, 'front', headPct, dmgNorm.seed);
      hctx.restore();
      headSrc = headFxCanvas;
      srcX = 0;
    }

    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.translate(rig.headSocket[0], rig.headSocket[1]);
    // Natural feline head roll coupled with 3D yaw + dynamic rotational motion shear!
    c.rotate(rig.headPitch + sin(hYaw) * 0.14);
    const shear = clamp(-hYawVel * 0.14, -0.085, 0.085);
    if (abs(shear) > 0.002) c.transform(1, 0, shear, 1, 0, 0);
    alignFace(c);
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
    c.restore();
    return;
  }

  const meta = getCellMeta(rig.expression);
  const sx = meta.idx * HEAD_CELL_W;
  const sc = HEAD_DRAW_SCALE * (meta.scaleMul || 1);
  const dw = HEAD_CELL_W * sc;
  const dh = HEAD_CELL_H * sc;
  const ax = (rig.expression === 'front' ? 96 : HEAD_ANCHOR_X) * sc;
  const ay = (HEAD_ANCHOR_Y + (meta.ayOff || 0)) * sc;

  const needsFx = headPct > 0 || (meta.eyes && rig.blink > 0.12);
  let headSrc = cleanHeadSheet;
  let srcX = sx;

  if (needsFx) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);

    // 1) Shaded dual-eye pixel blink in native 192x168 head space (BOTH eyes close smoothly together!)
    if (meta.eyes && rig.blink > 0.12) {
      drawDualEyeShadedBlink(hctx, meta, rig.blink);
    }

    // 2) Facial wounds clipped strictly to head alpha (eyes/nose/mouth excluded)
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawTigerHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
      hctx.restore();
    }
    headSrc = headFxCanvas;
    srcX = 0;
  }

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(rig.headSocket[0], rig.headSocket[1]);
  c.rotate(rig.headPitch + (hYaw < 0 ? hYaw * 0.16 : 0));

  // Subtle 3D away-turn perspective foreshortening when headYaw < 0 (whipping head away toward far shoulder!)
  if (hYaw < -0.025) {
    const away = clamp(-hYaw, 0, 0.55);
    const sx3d = cos(away * 1.15);
    const sy3d = 1 - away * 0.035;
    const shearX = clamp(-hYawVel * 0.08, -0.05, 0.05);
    const skewY = -away * 0.14;
    c.transform(sx3d, skewY, shearX, sy3d, 0, 0);
  } else if (abs(rig.earTwitch) > 0.05) {
    c.scale(1 + rig.earTwitch * 0.008, 1 - rig.earTwitch * 0.01);
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);

  if (rig.hitFlash > 0.2) {
    c.globalAlpha = rig.hitFlash * 0.28;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();
}

// =========================================================================
// PASS 4B (Z=2.1): SEAMLESS WINTER FUR-COLLAR STITCHING OVER HEAD-NECK SEAM!
// Paints 16-bit overlapping nape russet tufts, collar stripe wisps & lush white winter
// cheek-ruff hairs directly across the feathered head boundary so ZERO seam survives at 6x zoom!
// =========================================================================
function drawTigerCollarStitching(c, rig) {
  if (!headSheetReady || rig.expression === 'front') return;
  const hYaw = rig.headYaw || 0;
  if (hYaw > 0.42) {
    // Head turned toward camera on 2D body: stitch centered winter chin-ruff onto front chest bib!
    const [hx, hy] = rig.headSocket;
    c.save();
    c.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      const t = (i / 19) * 2 - 1;
      const sx = hx + t * 18 + (hash01(i * 13.7) - 0.5) * 3;
      const sy = hy + 19 - abs(t) * 5 + (hash01(i * 7.3) - 0.5) * 2;
      const dir = PI * 0.5 + t * 0.45 + (hash01(i * 23.1) - 0.5) * 0.2;
      const col = i % 3 === 0 ? PAL.wLit : (i % 3 === 1 ? PAL.wMid : PAL.wShade);
      drawFurStrand(c, sx, sy, dir, 4.4 + (i % 3) * 1.1, 1.15, col, 0.12);
    }
    c.restore();
    return;
  }

  // Color-zone locked to EXACT tiger-heads.png pixel rows:
  //   y = 46..118 along left edge -> 100% Siberian orange/amber nape & side-neck fur + charcoal stripes!
  //   y = 122..144 along bottom-left edge -> shaded winter cream-taupe cheek-ruff sweeping DOWN-BACK into chest bib!
  const meta = getCellMeta(rig.expression);
  const napeTop   = headPoint(rig, meta.nape[0] + 1,  meta.nape[1] + 5);
  const napeMid   = headPoint(rig, meta.nape[0] - 9,  86);
  const orangeBot = headPoint(rig, meta.nape[0] - 4, 118);
  const ruffTop   = headPoint(rig, meta.throat[0] - 18, 125);
  const ruffBot   = headPoint(rig, meta.throat[0] + 2,  meta.throat[1] + 2);
  const [shx, shy] = rig.shoulder;
  const backAng = atan2(shy - napeMid[1], shx - napeMid[0]);

  c.save();
  c.lineCap = 'round';

  // 1) Upper Nape & Side-Neck Siberian Amber Fur Tufts (44 fine 16-bit layered hairs — ZERO chalky white bleed!)
  for (let i = 0; i < 44; i++) {
    const t = i / 43;
    const base = t < 0.52
      ? mixPt(napeTop, napeMid, t / 0.52)
      : mixPt(napeMid, orangeBot, (t - 0.52) / 0.48);
    const jx = (hash01(i * 19.1 + 2.3) - 0.5) * 6.0;
    const jy = (hash01(i * 31.7 + 4.1) - 0.5) * 4.5;
    const fAng = backAng + mix(-0.14, 0.34, t) + (hash01(i * 13.3) - 0.5) * 0.22;
    const len = 3.8 + (i % 4) * 1.15;
    const col = t < 0.24
      ? (i % 2 === 0 ? PAL.orgHi : PAL.orgLit)
      : (i % 4 === 0 ? PAL.orgLit : (i % 4 === 1 ? PAL.orgMid : (i % 4 === 2 ? PAL.orgDark : PAL.orgHi)));
    drawFurStrand(c, base[0] + jx, base[1] + jy, fAng, len, i % 3 === 0 ? 1.2 : 0.95, col, 0.12);
  }

  // 2) Collar-Stripe Continuity Fur Wisps (14 broken charcoal strands bridging head markings -> neck stripes!)
  for (let i = 0; i < 14; i++) {
    const band = i % 3;
    const uBand = band === 0 ? 0.20 : (band === 1 ? 0.50 : 0.78);
    const base = mixPt(napeTop, orangeBot, uBand);
    const spread = (floor(i / 3) - 2) * 2.0;
    const sx = base[0] + spread * 0.8 - 1.2;
    const sy = base[1] + spread * 0.6;
    const fAng = backAng + 0.36 + (hash01(i * 27.3) - 0.5) * 0.26;
    const col = i % 2 === 0 ? 'rgba(27, 19, 16, 0.74)' : 'rgba(88, 49, 22, 0.62)';
    drawFurStrand(c, sx, sy, fAng, 3.8 + (i % 3) * 1.0, 1.05, col, 0.10);
  }

  // 3) Lower Winter Cheek-Ruff & Throat-to-Chest Tuft Bridge (strictly under lower jaw/front throat, flowing smoothly DOWNWARD into chest bib!)
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const base = mixPt(headPoint(rig, meta.throat[0] - 8, 128), ruffBot, t);
    const jx = (hash01(i * 41.3 + 1.9) - 0.5) * 3.4;
    const jy = (hash01(i * 17.9 + 5.7) - 0.5) * 2.4;
    const fAng = mix(PI * 0.62, PI * 0.52, t) + (hash01(i * 29.1) - 0.5) * 0.16;
    const len = 3.0 + (i % 3) * 0.85;
    const col = t > 0.60
      ? (i % 2 === 0 ? PAL.wMid : PAL.wShade)
      : (i % 3 === 0 ? PAL.wLit : (i % 3 === 1 ? PAL.wMid : PAL.wHi));
    drawFurStrand(c, base[0] + jx, base[1] + jy, fAng, len, i % 3 === 0 ? 1.05 : 0.85, col, 0.10);
  }
  c.restore();
}

function drawTurnCollarStitching(c, rig) {
  if (!turnHeadSheetReady) return;
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY);
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const [shx, shy] = rig.shoulder;
  c.save();
  c.lineCap = 'round';
  // Side-ish nape + side-neck stitch (0°..65° and 115°..180° — strictly orange nape/neck, shaded cream ONLY at lower throat!)
  if (frontness < 0.80) {
    const sideStr = clamp((0.80 - frontness) / 0.55, 0, 1);
    const dirBack = cY >= 0 ? -1 : 1;
    const backAng = atan2(shy - hcy, shx - hcx);
    const nTufts = round(24 * sideStr);
    for (let i = 0; i < nTufts; i++) {
      const t = i / max(1, nTufts - 1);
      const sx = hcx + dirBack * (17 + sin(t * PI) * 4.5) + (hash01(i * 13.1) - 0.5) * 4;
      const sy = hcy - 17 + t * 34 + (hash01(i * 23.7) - 0.5) * 3.5;
      const isWhite = t > 0.76;
      const col = isWhite
        ? (i % 2 === 0 ? PAL.wLit : PAL.wMid)
        : (i % 3 === 0 ? PAL.orgHi : (i % 3 === 1 ? PAL.orgMid : PAL.orgDark));
      drawFurStrand(c, sx, sy, backAng + (t - 0.4) * 0.28, 3.6 + (i % 3) * 0.9, 1.0, col, 0.10);
    }
  }
  // Subtle shaded cheek-ruff melt into chest bib at 40°..140° (ZERO white icicle beard!)
  if (frontness > 0.40) {
    const frStr = clamp((frontness - 0.40) / 0.45, 0, 1);
    const nRuff = round(16 * frStr);
    for (let i = 0; i < nRuff; i++) {
      const t = (i / max(1, nRuff - 1)) * 2 - 1;
      const sx = hcx + t * (16 + frontness * 4) + (hash01(i * 19.7) - 0.5) * 2.5;
      const sy = hcy + 18 + (1 - abs(t)) * 4 + (hash01(i * 31.1) - 0.5) * 2.0;
      const ang = PI * 0.5 + t * 0.48 + (hash01(i * 11.3) - 0.5) * 0.16;
      const isOuter = abs(t) > 0.72;
      const col = isOuter
        ? (i % 2 === 0 ? PAL.orgLit : PAL.orgMid)
        : (i % 3 === 0 ? PAL.wLit : (i % 3 === 1 ? PAL.wMid : PAL.wShade));
      drawFurStrand(c, sx, sy, ang, 2.8 + (i % 2) * 0.9, 0.90, col, 0.10);
    }
  }
  c.restore();
}

// =========================================================================
// PASS 3B: TRUE 2.5D VOLUMETRIC ROTATING SIBERIAN TIGER UNIFIED MASS (Torso + Tail + Near Limbs!)
// Fuses near-side limbs INTO massCanvas BEFORE shading, fur grain & striping ->
// ZERO detached circular shoulder/hip ball joints & 100% 1:1 visual parity with 2D Idle!
// =========================================================================
function drawVolumetricTigerTurnTorso(targetCtx, rig, nearLegs = []) {
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY);
  const [px, py] = rig.pelvis;
  const [mx, my] = rig.midSpine;
  const [shx, shy] = rig.shoulder;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const arch = rig.arch * 4.2;
  const swell = rig.breath * 1.6;
  const sag = rig.bellyLag * 0.8;

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  const clampG = (y) => min(GROUND_Y - 2, y);
  // Sleek 1:1 athletic Siberian Tiger proportions (sculpted predator shoulders + tapered feline waist!)
  const rumpRx = mix(21, 24, frontness);
  const rumpRy = mix(19, 21, frontness);
  const shRx   = mix(24, 29, frontness);
  const shRy   = mix(24, 26, frontness);
  const rumpCy = py - mix(1.0, 2.0, frontness);
  const shCy   = shy - mix(1.5, 2.2, frontness);
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 26 - arch);
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 24 + sag + swell));

  // 1) Rotating 3D striped tiger tail strictly tucked inside rump silhouette (ZERO dorsal 2px bump at 0..180°!)
  const pts = rig.tail;
  if (pts && pts.length >= 3) {
    const n = pts.length;
    const left = [], right = [];
    const rumpTopFloor = rumpCy - rumpRy + 3.5;
    for (let i = 0; i < n; i++) {
      const p = pts[i], prev = pts[max(0, i - 1)], next = pts[min(n - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1];
      const d = hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      const rad = i === 0 ? 7.2 : mix(6.0, 4.4, i / (n - 1));
      let lx = p[0] + nx * rad, ly = p[1] + ny * rad;
      let rx = p[0] - nx * rad, ry = p[1] - ny * rad;
      if (i === 0) { ly = max(ly, rumpTopFloor); ry = max(ry, rumpTopFloor); }
      left.push([lx, ly]);
      right.push([rx, ry]);
    }
    mctx.beginPath();
    mctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) mctx.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) mctx.lineTo(right[i][0], right[i][1]);
    mctx.closePath();
    mctx.fillStyle = PAL.orgMid;
    mctx.fill();
    const tTip = pts[n - 1];
    mctx.beginPath(); mctx.arc(tTip[0], tTip[1], 4.8, 0, PI * 2); mctx.fill();
  }

  // 2) Sleek tiger haunch, athletic mid-trunk, muscular shoulder & compact neck collar
  mctx.fillStyle = PAL.orgMid;
  mctx.beginPath(); mctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2); mctx.fill();
  if (abs(shx - px) > 2) {
    mctx.beginPath();
    mctx.moveTo(px - cY * 2, rumpCy - rumpRy + 2);
    mctx.quadraticCurveTo(mx, my - 23 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    mctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1));
    mctx.quadraticCurveTo(mx, clampG(my + 20 + sag), px - cY * 2, clampG(rumpCy + rumpRy - 2));
    mctx.closePath();
    mctx.fill();
  }
  mctx.beginPath(); mctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2); mctx.fill();
  const neckMidX = mix(shx, hcx, 0.56);
  const neckTopY = mix(shCy - shRy + 5, hcy - 16, 0.52);
  const neckBotY = clampG(mix(shCy + shRy - 2, hcy + 16, 0.56));
  mctx.beginPath();
  mctx.ellipse(neckMidX, (neckTopY + neckBotY) * 0.5, mix(17, 24, frontness), max(13, (neckBotY - neckTopY) * 0.48), 0, 0, PI * 2);
  mctx.fill();

  // 2b) FUSE ALL NEAR-SIDE 2.5D LIMBS + STRICTLY INSET FLANK/PECTORAL WEBS (ZERO detached ball-joints, ZERO protruding hooks!)
  for (const leg of nearLegs) {
    fillLegSilhouette(mctx, leg, rig, PAL.orgMid);
    if (abs(cY) > 0.25) {
      const webPt = mixPt(leg.root, leg.joint, 0.68);
      const anchorX = leg.hind ? mix(px, mx, 0.45) : mix(shx, mx, 0.40);
      const anchorY = leg.hind ? clampG(rumpCy + rumpRy - 4) : clampG(shCy + shRy - 4);
      mctx.beginPath();
      mctx.moveTo(leg.root[0], leg.root[1] - 4);
      mctx.lineTo(anchorX, anchorY);
      mctx.quadraticCurveTo(mix(anchorX, webPt[0], 0.50), mix(anchorY, webPt[1], 0.50) - 1.5, webPt[0], min(GROUND_Y - 4, webPt[1]));
      mctx.closePath();
      mctx.fillStyle = PAL.orgMid;
      mctx.fill();
    }
  }

  // 3) UNIFIED 16-bit fur grain, 3D musculature, tucked belly / chest bib & continuous forked stripes!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const leftEdge  = min(px - rumpRx, shx - shRx, hcx - 32) - 24;
  const rightEdge = max(px + rumpRx, shx + shRx, hcx + 32) + 24;
  const spanW = max(24, rightEdge - leftEdge);

  const cylV = mctx.createLinearGradient(0, topY, 0, GROUND_Y);
  cylV.addColorStop(0.00, PAL.orgGold);
  cylV.addColorStop(0.16, PAL.orgHi);
  cylV.addColorStop(0.38, PAL.orgLit);
  cylV.addColorStop(0.64, PAL.orgMid);
  cylV.addColorStop(0.86, PAL.orgDark);
  cylV.addColorStop(1.00, PAL.orgDeep);
  mctx.fillStyle = cylV;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 64x64 16-bit Siberian fur-grain tile locked to mid-spine across ENTIRE unified torso + near legs!
  if (mctxPatBody) {
    mctx.save();
    mctx.translate(mx, my);
    mctx.fillStyle = mctxPatBody;
    mctx.fillRect(-mx, -my, LOGICAL_W, LOGICAL_H);
    mctx.restore();
  }

  // 3D cylindrical horizontal limb-darkening & dorsal rim lighting
  const cylH = mctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.22 + frontness * 0.34;
  cylH.addColorStop(0.00, `rgba(38, 18, 8, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(0.24, `rgba(48, 24, 12, ${(edgeDark * 0.32).toFixed(3)})`);
  cylH.addColorStop(0.54, 'rgba(226, 152, 78, 0.16)');
  cylH.addColorStop(1.00, `rgba(38, 18, 8, ${(edgeDark * 0.78).toFixed(3)})`);
  mctx.fillStyle = cylH;
  mctx.fillRect(leftEdge, topY - 10, spanW, (GROUND_Y - topY) + 12);

  // Sculpted 3D musculature highlights (withers ridge, pectoral domes, haunch)
  softShade(mctx, [shx, shCy - shRy * 0.52], shRx * 0.72, 11, 232, 162, 86, 0.38);
  softShade(mctx, [px, rumpCy - rumpRy * 0.45], rumpRx * 0.70, 10, 224, 154, 82, 0.32);
  if (frontness > 0.38) {
    softShade(mctx, [shx - shRx * 0.45, shCy + 2], 12, 15, 224, 148, 72, 0.26 * frontness);
    softShade(mctx, [shx + shRx * 0.45, shCy + 2], 12, 15, 224, 148, 72, 0.26 * frontness);
  }

  // Anatomical 3D-shaded white belly & front chest bib (SLEEK tucked belly at 0°/180° matching 2D Idle 1:1 — NEVER a thick flat white block!)
  const chestG = mctx.createLinearGradient(shx, shCy + 2, shx, clampG(shCy + shRy + 6));
  chestG.addColorStop(0.00, PAL.wHi);
  chestG.addColorStop(0.36, PAL.wLit);
  chestG.addColorStop(0.72, PAL.wMid);
  chestG.addColorStop(1.00, PAL.wShade);
  const bibCx = shx + cY * 18;
  const bibCy = shCy + 11;
  const bibRx = mix(9.5, 20, frontness);
  const bibRy = mix(11.5, 18.5, frontness);
  mctx.save();
  mctx.beginPath();
  mctx.ellipse(bibCx, bibCy, bibRx, bibRy, 0, 0, PI * 2);
  if (abs(shx - px) > 16) {
    // Sleek tucked lower-belly strip STRICTLY between hind thigh and front shoulder (matches 2D bellyZoneA!)
    mctx.ellipse(mx, clampG(my + 20 + sag * 0.4), abs(shx - px) * 0.26, 6.2, 0, 0, PI * 2);
  }
  mctx.fillStyle = chestG;
  mctx.fill();
  if (mctxPatWhite) {
    mctx.clip();
    mctx.translate(mx, my);
    mctx.fillStyle = mctxPatWhite;
    mctx.fillRect(-mx, -my, LOGICAL_W, LOGICAL_H);
  }
  mctx.restore();

  // Subtle center-chest pectoral cleft shadow at 45°..135°
  if (frontness > 0.45) {
    softShade(mctx, [bibCx, bibCy + 4], 4.5, 13, 112, 102, 90, 0.34 * frontness);
  }

  // Scalloped winter chest-bib & belly fur tufts (eliminates smooth oval white edge!)
  mctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const a = -PI * 0.15 + (i / 17) * PI * 1.30;
    const fx = bibCx + cos(a) * bibRx * 0.96;
    const fy = bibCy + sin(a) * bibRy * 0.92;
    const col = i % 2 === 0 ? PAL.wLit : PAL.orgLit;
    drawFurStrand(mctx, fx, fy, a + PI * 0.18, 4.2, 1.2, col, 0.12);
  }

  // Subtle velvety under-stripe 3D coat shading (STRICTLY BEFORE stripes -> crisp regal jet-black stripes!)
  mctx.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const u = hash01(i * 19.3 + 4.1);
    const vNorm = hash01(i * 31.7 + 8.3) * 2 - 1;
    const fx = mix(leftEdge + 18, rightEdge - 18, u);
    const fy = mix(topY + 4, botY - 4, (vNorm + 1) * 0.5);
    const inBib = hypot((fx - bibCx) / max(1, bibRx), (fy - bibCy) / max(1, bibRy)) < 0.94;
    const fAng = frontness > 0.65
      ? PI * 0.5 + ((fx - shx) / max(10, shRx)) * 0.42
      : (cY >= 0 ? PI * 0.80 : PI * 0.20);
    const col = inBib
      ? 'rgba(244, 238, 226, 0.22)'
      : (vNorm < -0.35 ? 'rgba(238, 174, 98, 0.24)' : 'rgba(116, 56, 18, 0.20)');
    drawFurStrand(mctx, fx, fy, fAng, 2.6 + (i % 2) * 0.7, 0.85, col, 0.06);
  }

  // Rotating 3D regal calligraphic charcoal tiger stripes (wrap over spine top, ZERO chicken-foot tridents!)
  const sideVis = clamp(1 - (frontness - 0.66) / 0.30, 0, 1);
  if (sideVis > 0.05) {
    const stripeStations = [
      [-0.17, 2.3, 0],     [-0.06, 2.7, -0.04], [ 0.07, 2.7, 0], [ 0.18, 2.1, 0],
      [ 0.29, 2.9, 0.045], [ 0.43, 2.5, 0],     [ 0.55, 2.8, 0.045], [ 0.69, 2.6, 0],
      [ 0.80, 2.4, 0],     [ 0.90, 2.0, 0],
    ];
    for (let i = 0; i < stripeStations.length; i++) {
      const [frac, wp, pairDf] = stripeStations[i];
      const lx = mix(px, shx, frac) + (frac < 0 ? cY * frac * 24 : 0);
      const ly = mix(rumpCy, shCy, clamp(frac, 0, 1));
      const rxSpan = mix(rumpRy, shRy, clamp(frac, 0, 1)) * 1.08;
      const curv = cY * 5.6;
      const sPts = [
        [lx - curv * 0.55, ly - rxSpan],
        [lx + curv * 0.25, ly - rxSpan * 0.26],
        [lx - curv * 0.18, ly + rxSpan * 0.36],
        [lx + curv * 0.36, ly + rxSpan * 0.74],
      ];
      drawOrganicStripe(mctx, sPts, [wp * 0.95 * sideVis, (wp + 0.42) * sideVis, (wp * 0.78 + 0.30) * sideVis, 0.22 * sideVis], PAL.stripeEdge);
      drawOrganicStripe(mctx, sPts, [wp * 0.88 * sideVis, wp * sideVis, wp * 0.72 * sideVis, 0.18 * sideVis], PAL.stripe);
      if (pairDf !== 0) {
        const lx2 = mix(px, shx, frac + pairDf) + (frac < 0 ? cY * frac * 24 : 0);
        const pPts = [
          [mix(lx, lx2, 0.35) - curv * 0.45, ly - rxSpan],
          [lx2 + curv * 0.18, ly - rxSpan * 0.20],
          [lx2 - curv * 0.12, ly + rxSpan * 0.38],
        ];
        drawOrganicStripe(mctx, pPts, [wp * 0.58 * sideVis, wp * 0.52 * sideVis, 0.18 * sideVis], PAL.stripe);
      }
    }
  }
  // Curved diagonal shoulder/ribcage contour stripes ONLY near 60°..120° (strictly non-overlapping!)
  if (frontness > 0.58) {
    const flankA = clamp((frontness - 0.58) / 0.32, 0, 1);
    const bodySpanX = max(shRx, rumpRx) + abs(shx - px) * 0.34;
    const midFlankX = (shx + px) * 0.5;
    const midFlankY = (shCy + rumpCy) * 0.5;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const yOff = -15 + k * 9.2;
        const outerX = midFlankX + side * (bodySpanX * (0.98 - abs(yOff) * 0.008));
        const innerX = midFlankX + side * (bodySpanX * (0.50 - k * 0.03));
        const fPts = [
          [outerX, midFlankY + yOff - 5],
          [mix(outerX, innerX, 0.48), midFlankY + yOff],
          [innerX, midFlankY + yOff + 7],
        ];
        drawOrganicStripe(mctx, fPts, [0.50 * flankA, 2.5 * flankA, 0.35 * flankA], PAL.stripeEdge);
        drawOrganicStripe(mctx, fPts, [0.38 * flankA, 2.0 * flankA, 0.25 * flankA], PAL.stripe);
      }
    }
  }

  // Tail rings on 3D tail
  paintTailDetails(mctx, rig);

  // Paint near-side 2.5D limb details (cream paws, crisp regal stripes, toe cushions) cleanly inside the unified mass!
  for (const leg of nearLegs) {
    if (frontness > 0.52 && !leg.hind) {
      const [jx, jy] = leg.joint;
      const [ax, ay] = leg.ankle;
      mctx.save();
      mctx.strokeStyle = PAL.orgMid;
      mctx.lineWidth = 17;
      mctx.lineCap = 'round';
      mctx.beginPath();
      mctx.moveTo(mix(leg.root[0], jx, 0.55), mix(leg.root[1], jy, 0.55));
      mctx.lineTo(jx, jy);
      mctx.lineTo(ax, ay);
      mctx.stroke();
      mctx.restore();
    }
    paintLegInteriorDetails(mctx, leg, false, rig);
  }

  // Chin cast shadow onto chest bib at 45°..135°
  softShade(mctx, [hcx, hcy + 19], 24 + frontness * 8, 10, 44, 24, 14, 0.34 + frontness * 0.24);

  mctx.restore();

  // Retractable claws on near 2.5D limbs
  for (const leg of nearLegs) {
    drawLegClaws(mctx, leg, false, rig);
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawTigerHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  const depthPop = 1 + sin(rig.yaw) * 0.055;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(hcx, hcy);
  c.rotate(rig.headPitch);

  const shear = clamp(-sin(rig.yaw) * (rig.yawVel || 0) * 0.014, -0.048, 0.048);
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
    drawTigerHeadCellWounds(hctx, 'front', dmgNorm.head, dmgNorm.seed);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

// =========================================================================
// UNIFIED PIXEL QUANTIZATION & SINGLE 1PX EXTERIOR INK OUTLINE
// =========================================================================
function tigerBufBounds(rig) {
  const top = min(rig.headSocket[1], rig.shoulder[1], rig.pelvis[1], rig.tail[rig.tail.length - 1][1]) - 68;
  const x0 = max(2, floor((rig.cx - 190) * BUF_SCALE));
  const y0 = max(2, floor(max(0, top) * BUF_SCALE));
  const x1 = min(BUF_W - 2, floor((rig.cx + 185) * BUF_SCALE));
  const y1 = min(BUF_H - 2, floor((GROUND_Y + 12) * BUF_SCALE));
  return { x0, y0, w: max(0, x1 - x0), h: max(0, y1 - y0) };
}

function quantizeCanvasRect(ctx, x0, y0, w, h) {
  if (w <= 4 || h <= 4) return;
  const img = ctx.getImageData(x0, y0, w, h);
  const d = img.data;
  for (let py = 0; py < h; py++) {
    const wy = y0 + py;
    const rowOff = py * w;
    for (let px = 0; px < w; px++) {
      const idx = (rowOff + px) * 4;
      if (d[idx + 3] >= 120) {
        d[idx + 3] = 255;
        const wx = x0 + px;
        const h1 = (((wx * 73856093) ^ (wy * 19349663)) & 31) / 31 - 0.5;
        const grain = (BAYER4[wy & 3][wx & 3] - 7.5) * 0.24 + h1 * 3.8;
        const q = (v) => clamp(round((v + grain) / 5) * 5, 0, 255);
        d[idx]     = q(d[idx]);
        d[idx + 1] = q(d[idx + 1]);
        d[idx + 2] = q(d[idx + 2]);
      } else {
        d[idx + 3] = 0;
      }
    }
  }
  ctx.putImageData(img, x0, y0);
}

function quantizeTigerBody(rig) {
  const { x0, y0, w, h } = tigerBufBounds(rig);
  quantizeCanvasRect(bctx, x0, y0, w, h);
}

function finalizeUnifiedSilhouette(rig) {
  const { x0, y0, w, h } = tigerBufBounds(rig);
  if (w <= 4 || h <= 4) return;
  const img = bctx.getImageData(x0, y0, w, h);
  const d = img.data;
  const solid = new Uint8Array(w * h);
  const needsInk = new Uint8Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const idx = i * 4;
    if (d[idx + 3] >= 120) {
      solid[i] = 1;
      d[idx + 3] = 255;
    } else {
      d[idx + 3] = 0;
    }
  }

  // 1px Morphological Silhouette Polish across ALL 34 motions:
  //   a) Fill 1px concave pinholes (empty pixel surrounded by >=3 orthogonal solid pixels)
  //   b) Trim isolated 1px staircase teeth (solid pixel with <=1 orthogonal & <=2 8-connected neighbors)
  //   Strictly preserves sharp claws, ear tips & winter fur silhouettes while eliminating jagged contour notches!
  const fillList = [];
  for (let py = 1; py < h - 1; py++) {
    const rowOff = py * w;
    for (let px = 1; px < w - 1; px++) {
      const i = rowOff + px;
      if (!solid[i]) {
        const nb4 = solid[i - 1] + solid[i + 1] + solid[i - w] + solid[i + w];
        if (nb4 >= 3) fillList.push(i);
      }
    }
  }
  for (const i of fillList) {
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (const ni of [i - 1, i + 1, i - w, i + w]) {
      if (solid[ni]) {
        const nidx = ni * 4;
        sr += d[nidx]; sg += d[nidx + 1]; sb += d[nidx + 2]; cnt++;
      }
    }
    if (cnt > 0) {
      const idx = i * 4;
      d[idx] = round(sr / cnt); d[idx + 1] = round(sg / cnt); d[idx + 2] = round(sb / cnt); d[idx + 3] = 255;
      solid[i] = 1;
    }
  }
  const trimList = [];
  for (let py = 1; py < h - 1; py++) {
    const rowOff = py * w;
    for (let px = 1; px < w - 1; px++) {
      const i = rowOff + px;
      if (solid[i]) {
        const nb4 = solid[i - 1] + solid[i + 1] + solid[i - w] + solid[i + w];
        if (nb4 <= 1) {
          const nb8 = nb4 + solid[i - w - 1] + solid[i - w + 1] + solid[i + w - 1] + solid[i + w + 1];
          if (nb8 <= 2) trimList.push(i);
        }
      }
    }
  }
  for (const i of trimList) {
    solid[i] = 0;
    d[i * 4 + 3] = 0;
  }

  for (let i = 0; i < w * h; i++) {
    if (solid[i]) {
      const idx = i * 4;
      const luma = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;
      if (luma > 44) needsInk[i] = 1;
    }
  }

  const [ir, ig, ib] = PAL.inkRgb;
  for (let py = 1; py < h - 1; py++) {
    const rowOff = py * w;
    for (let px = 1; px < w - 1; px++) {
      const i = rowOff + px;
      if (!solid[i]) {
        if (needsInk[i - 1] || needsInk[i + 1] || needsInk[i - w] || needsInk[i + w]) {
          const idx = i * 4;
          d[idx] = ir; d[idx + 1] = ig; d[idx + 2] = ib; d[idx + 3] = 255;
        }
      }
    }
  }
  bctx.putImageData(img, x0, y0);
}

export function getBreathLandmarks(rig) {
  if (rig.yaw !== null && rig.yaw !== undefined && rig.headCenter) {
    const [hcx, hcy] = rig.headCenter;
    const cY = cos(rig.yaw), sY = sin(rig.yaw);
    const snoutX = hcx + 16 * cY;
    const snoutY = hcy + 8 + 2 * sY;
    const sep = 5.0 * sY + 3.2 * abs(cY);
    return {
      nearNostril: [snoutX - sep * 0.5, snoutY],
      farNostril:  [snoutX + sep * 0.5, snoutY],
      mouthSigh:   [snoutX, snoutY + 9],
      mouth:       [snoutX, snoutY + 8],
    };
  }
  const meta = getCellMeta(rig.expression);
  return {
    nearNostril: headPoint(rig, meta.nostrilNear[0], meta.nostrilNear[1]),
    farNostril:  headPoint(rig, meta.nostrilFar[0],  meta.nostrilFar[1]),
    mouthSigh:   headPoint(rig, meta.mouthSigh[0],   meta.mouthSigh[1]),
    mouth:       headPoint(rig, meta.mouth[0],       meta.mouth[1]),
  };
}

export function drawScaleComparison(c, mode) {
  if (!mode || mode === 'off') return;
  c.save();
  const gY = GROUND_Y;
  if (mode === 'kim' || mode === 'all') {
    const kx = mode === 'all' ? 436 : 398;
    c.fillStyle = 'rgba(255, 202, 101, 0.22)';
    c.strokeStyle = '#ffca65';
    c.lineWidth = 1;
    c.fillRect(kx - 8, gY - 114, 16, 22);
    c.strokeRect(kx - 8.5, gY - 114.5, 17, 23);
    c.fillRect(kx - 10, gY - 91, 20, 40);
    c.strokeRect(kx - 10.5, gY - 91.5, 21, 41);
    c.fillRect(kx - 8, gY - 51, 6, 51);
    c.fillRect(kx + 2, gY - 51, 6, 51);
    c.fillStyle = '#ffdf9a';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('김평균 C', kx, gY - 127);
    c.fillText('174cm·75kg', kx, gY - 118);
  }
  if (mode === 'gorilla' || mode === 'all') {
    const gx = mode === 'all' ? 372 : 386;
    c.strokeStyle = '#70ffdf';
    c.fillStyle = 'rgba(112, 255, 223, 0.22)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(gx, gY - 46, 26, 24, -0.35, 0, PI * 2);
    c.fill(); c.stroke();
    c.fillRect(gx - 22, gY - 34, 11, 34);
    c.fillRect(gx + 10, gY - 34, 12, 34);
    c.fillStyle = '#70ffdf';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('실버백 X', gx, gY - 82);
    c.fillText('220kg', gx, gY - 73);
  }
  if (mode === 'kodiak') {
    const bx = 374;
    c.strokeStyle = '#ffae57';
    c.fillStyle = 'rgba(255, 174, 87, 0.20)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(bx, gY - 74, 58, 36, -0.1, 0, PI * 2);
    c.fill(); c.stroke();
    c.fillRect(bx - 38, gY - 42, 16, 42);
    c.fillRect(bx + 22, gY - 42, 16, 42);
    c.fillStyle = '#ffbc6b';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('코디악 XX (600kg · 2.2배)', bx, gY - 120);
  }
  c.restore();
}

export function drawBonesOverlay(c, rig) {
  c.save();
  c.strokeStyle = '#38ff8c';
  c.lineWidth = 1;
  c.beginPath(); c.moveTo(0, GROUND_Y + 0.5); c.lineTo(LOGICAL_W, GROUND_Y + 0.5); c.stroke();

  const bone = (a, b, col, lw = 1.6) => {
    c.strokeStyle = col; c.lineWidth = lw;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  };
  const dot = (p, col, r = 2.4) => {
    c.fillStyle = col;
    c.beginPath(); c.arc(p[0], p[1], r, 0, PI * 2); c.fill();
  };

  for (const leg of rig.legs) {
    const col = leg.far ? '#4dd8ff' : '#ffe066';
    bone(leg.root, leg.joint, col, leg.far ? 1.5 : 1.9);
    if (leg.hock) {
      bone(leg.joint, leg.hock, col, leg.far ? 1.5 : 1.9);
      bone(leg.hock, leg.ankle, col, leg.far ? 1.4 : 1.7);
      dot(leg.hock, '#ff9ff3', 2.4);
    } else {
      bone(leg.joint, leg.ankle, col, leg.far ? 1.5 : 1.9);
    }
    bone(leg.ankle, leg.sole, col, 1.4);
    dot(leg.root, col, 2.2); dot(leg.joint, col, 2.4);
    dot(leg.sole, leg.planted ? '#38ff8c' : '#ff6b6b', 2.7);
  }

  bone(rig.pelvis, rig.lumbar, '#ff9f43', 2.2);
  bone(rig.lumbar, rig.midSpine, '#ff9f43', 2.2);
  bone(rig.midSpine, rig.shoulder, '#ff9f43', 2.2);
  bone(rig.shoulder, rig.neckMid, '#ff9f43', 2.0);
  bone(rig.neckMid, rig.headSocket, '#ff9f43', 2.0);
  for (let i = 0; i < rig.tail.length - 1; i++) bone(rig.tail[i], rig.tail[i + 1], '#f368e0', 1.4);

  dot(rig.pelvis, '#ff6b6b', 3);
  dot(rig.shoulder, '#ff6b6b', 3);
  dot(rig.headSocket, '#ff4757', 3.4);
  const lm = getBreathLandmarks(rig);
  dot(lm.nearNostril, '#70ffdf', 2.0);
  dot(lm.mouth, '#ff9ff3', 2.0);
  c.restore();
}

function renderTigerIntoBuffer(rig) {
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  // Branch A: True 2.5D Cylindrical Turnaround (14 snap_turn!)
  if (rig.yaw !== null && rig.yaw !== undefined) {
    const sortedLegs = rig.legs.slice().sort((a, b) => (a.depthZ || 0) - (b.depthZ || 0));
    const nearLegs = [];
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) < -2) drawFarLimb(bctx, leg, rig);
      else nearLegs.push(leg);
    }
    // Unified 2.5D near-mass: torso + tail + ALL near legs fused BEFORE shading, fur grain & striping (ZERO circular limb discs!)
    drawVolumetricTigerTurnTorso(bctx, rig, nearLegs);
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    quantizeTigerBody(rig);
    bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    drawTurnHeadIntoBuf(bctx, rig);
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    finalizeUnifiedSilhouette(rig);
    return;
  }

  // Branch B: Standard 2D Unified Organic-Mesh Pipeline
  const raisedNearArm = (rig.legs[3].bipedalArm || 0) > 0.25;

  // Z=0 (Furthest): Recessed Far Hind & Far Front strictly BEHIND torso & head
  drawFarLimb(bctx, rig.legs[0], rig);
  drawFarLimb(bctx, rig.legs[1], rig);

  // Z=1 (Middle): Unified Organic Near Body Mass (Tail + Torso + NearHind [+ Quadruped NearFront])
  drawUnifiedNearBodyMass(bctx, rig, !raisedNearArm);

  // Quantize procedural body layers before placing 2D pixel head
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  quantizeTigerBody(rig);

  // Z=2 (Head): Seamless silky-feathered 16-bit Pixel Head + Dual-Eye Shaded Blink (ZERO vector comb-sticks!)
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawTigerHeadIntoBuf(bctx, rig);

  // Z=3 (Closest to camera when bipedal/leaping!): 100% OPAQUE Raised Near Arm strictly IN FRONT OF chest, jaw ruff & far arm!
  if (raisedNearArm) {
    drawRaisedNearArmForeground(bctx, rig.legs[3], rig);
  }

  // Unified binary silhouette + single unbroken 1px #191412 exterior outline
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  finalizeUnifiedSilhouette(rig);
}

export function paintTigerEcho(ctx, rig, alpha = 0.22) {
  if (alpha < 0.03) return;
  const flipLeft = rig.facing < 0;
  renderTigerIntoBuffer(rig);

  // Sleek luminous Siberian amber-gold streaked speed ghost (subtle, clean trailing edge — ZERO muddy halo!)
  ectx.setTransform(1, 0, 0, 1, 0, 0);
  ectx.clearRect(0, 0, BUF_W, BUF_H);
  ectx.globalCompositeOperation = 'source-over';
  ectx.drawImage(bufCanvas, 0, 0);
  ectx.globalCompositeOperation = 'source-atop';
  const eg = ectx.createLinearGradient(0, 0, BUF_W, 0);
  eg.addColorStop(0.00, 'rgba(168, 72, 22, 0.65)');
  eg.addColorStop(0.45, 'rgba(232, 134, 48, 0.72)');
  eg.addColorStop(1.00, 'rgba(255, 224, 140, 0.85)');
  ectx.fillStyle = eg;
  ectx.fillRect(0, 0, BUF_W, BUF_H);
  ectx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(alpha * 0.54, 0, 0.34);
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(echoCanvas, 0, 0);
  ctx.restore();
}

export function paintTiger(ctx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const landmarks = getBreathLandmarks(rig);
  const flipLeft = rig.facing < 0;

  // 1) Grounded contact AO shadow
  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  const airFade = clamp(1 - (rig.airY || 0) / 85, 0.22, 1);
  const r = rig.rear || 0;
  const shCx = mix(rig.cx + 4, rig.pelvis[0] + 6, r);
  const shRx = mix(88 * (1 + (rig.spineStretch || 0) * 0.4), 48, r) * mix(0.75, 1, airFade);
  oval(ctx, shCx, GROUND_Y + 1, shRx, 6.0 * airFade, `rgba(12, 18, 24, ${(0.34 * airFade).toFixed(2)})`);
  for (const leg of rig.legs) {
    const a = clamp(1 - leg.lift / 32) * (leg.far ? 0.24 : 0.44);
    if (a > 0.04) oval(ctx, leg.sole[0], leg.groundY + 0.5, 12.5, 2.8, `rgba(10, 16, 22, ${a.toFixed(2)})`);
  }
  ctx.restore();

  // 2) Unified Organic Tiger Render
  renderTigerIntoBuffer(rig);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bufCanvas, 0, 0);
  ctx.restore();

  // 3) Pure Physical Sakuga & Winter Breath FX (ZERO PPT FX!)
  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  drawTigerPhysicalFX(ctx, rig, landmarks, showFx, opts.stage || 'taiga');
  ctx.restore();

  if (opts.scaleRef && opts.scaleRef !== 'off') {
    drawScaleComparison(ctx, opts.scaleRef);
  }

  if (showBones) {
    ctx.save();
    if (flipLeft) {
      ctx.translate(rig.cx * 2, 0);
      ctx.scale(-1, 1);
    }
    drawBonesOverlay(ctx, rig);
    ctx.restore();
  }
}
