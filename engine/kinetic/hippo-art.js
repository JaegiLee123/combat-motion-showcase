import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Hippopotamus (XXX Rank · 1,800 kg) Unified 16-Bit Pixel Renderer (Pass 5 — Seamless Head-Neck Fusion)
// Combines:
//   1) 2D realistic pixel-art 7-expression head sprite sheet (../art/hippo-heads.png)
//   2) 100% code-controllable procedural quadruped body (4 stout columnar IK pillar legs,
//      continuous shoulder->nape->brisket muscle bridge, warm mauve-slate palette matched directly
//      to hippo-heads.png, organic bull-hippo collar folds, subtle 1px scars)
// Rendered in ONE unified 720x405 pixel buffer (1.5x logical -> exact integer 2x upscale to 1440x810)
// so head and body share the exact same pixel density, palette harmony, and single exterior 1px ink outline!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './hippo-rig.js?v=20261221_092647_codex';
import { drawTorsoAndNeckWounds, drawLegWounds, drawHeadCellWounds, normalizeDamage } from './hippo-wounds.js?v=20261221_092647_codex';
import { drawNostrilFlare } from './hippo-breath.js?v=20261221_092647_codex';
import { drawHippoPhysicalFX } from './hippo-fx.js?v=20261221_092647_codex';
import { drawEarSpinSpray } from './hippo-water.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;

// Unified offscreen pixel buffer: 720x405 -> exact integer 2x blit onto 1440x810 canvas (ZERO mixels!)
const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE);
const BUF_H = round(LOGICAL_H * BUF_SCALE);

// Palette sampled directly from hippo-heads.png & bull hippo turnaround reference (warm taupe-slate + dusty mauve)
const PAL = {
  ink:         '#241e1f',
  inkRgb:      [36, 30, 31],
  wetRim:      '#9f9692',
  dorsalHi:    '#827776',
  dorsalMid:   '#6f6363',
  napeMatch:   '#635455', // exact top-nape sample from hippo-heads.png
  flankMid:    '#6b5e5f',
  flankLow:    '#5a4c4f',
  flankDeep:   '#46393d',
  bellyPink:   '#8b6867', // warm mauve-pink belly/brisket matching head dewlap
  bellyMid:    '#745658',
  bellyDark:   '#543e42',
  neckTop:     '#635455', // exact measured rear-neck ramp of hippo-heads.png
  neckMid:     '#755d5b',
  neckPink:    '#8a6966',
  neckPinkHi:  '#9b7671',
  creaseDark:  '#4d3b3f',
  creaseHi:    '#846c6a',
  scarHi:      '#9d827f',
  scarLo:      '#4f3e42',
  legHi:       '#786869',
  legMid:      '#645659',
  legDark:     '#4d3f44',
  legShade:    '#3a2e33',
  farHi:       '#55464a', // warm muted umber-slate (no cold heavy purple!)
  farMid:      '#45383d',
  farDark:     '#34292e',
  hoofHi:      '#9c8e88',
  hoofMid:     '#756764',
  hoofDark:    '#3b3033',
  tailDark:    '#342a2e',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 48;
const HEAD_ANCHOR_Y = 84;
// Anatomically calibrated ~77% head-to-torso ratio (matches real bull hippo turnaround ref!)
const HEAD_DRAW_SCALE = 0.44;

// Per-cell exact anatomical landmarks pixel-measured on hippo-heads.png (192x168 cell space)
// throat = under-jaw hinge; nostrilNear/nostrilFar = exact dual nostril cavities; mouthSigh = lip/maw exit!
const CELL_META = {
  normal: { idx: 0, earY: 46, nape: [46, 38], throat: [96, 148], eye: { x: 86, y: 58, w: 12, h: 10 }, nostrilNear: [135, 102], nostrilFar: [162, 102], mouthSigh: [154, 138], mouth: [156, 114] },
  fierce: { idx: 1, earY: 44, nape: [42, 38], throat: [88, 145], eye: { x: 86, y: 57, w: 12, h: 9  }, nostrilNear: [134,  92], nostrilFar: [162,  92], mouthSigh: [146, 128], mouth: [156, 110] },
  yawn:   { idx: 2, earY: 56, nape: [32, 47], throat: [84, 146], eye: null,                           nostrilNear: [125,  11], nostrilFar: [148,  12], mouthSigh: [138,  76], mouth: [155,  92] },
  bite:   { idx: 3, earY: 38, nape: [44, 31], throat: [78, 141], eye: null,                           nostrilNear: [136,  58], nostrilFar: [165,  58], mouthSigh: [144,  96], mouth: [155, 108] },
  hurt:   { idx: 4, earY: 44, nape: [42, 38], throat: [88, 146], eye: null,                           nostrilNear: [134,  94], nostrilFar: [162,  94], mouthSigh: [140, 127], mouth: [156, 112] },
  tired:  { idx: 5, earY: 54, nape: [40, 42], throat: [88, 148], eye: { x: 85, y: 63, w: 12, h: 8  }, nostrilNear: [134, 101], nostrilFar: [162, 101], mouthSigh: [142, 139], mouth: [156, 116] },
  front:  { idx: 6, earY: 40, nape: [50, 34], throat: [96, 148], eye: { x: 75, y: 56, w: 12, h: 10 }, nostrilNear: [118, 100], nostrilFar: [146,  98], mouthSigh: [138, 133], mouth: [146, 120] },
};
const CELL_BY_IDX = Object.values(CELL_META).sort((a, b) => a.idx - b.idx);

// Subtle Bayer 4x4 matrix for fine 16-bit organic hide grain
const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

let cleanHeadSheet = null;
let headSheetReady = false;
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;
const TURN_HEAD_COUNT = 33;

// Build seamless attachment head sheet once on load:
// Strips the artificial dark bust-cut border along the rear-left neck edge ONLY and feathers
// that rear attachment zone smoothly into the procedural bull-hippo neck collar underneath,
// keeping the ears, brow, eyes, snout, jaw, tusks, and exterior chin 100% crisp and intact!
function buildSeamlessHeadSheet(srcImg) {
  const c = document.createElement('canvas');
  c.width = srcImg.width;
  c.height = srcImg.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcImg, 0, 0);

  for (const meta of CELL_BY_IDX) {
    const ox = meta.idx * HEAD_CELL_W;
    const imgData = g.getImageData(ox, 0, HEAD_CELL_W, HEAD_CELL_H);
    const d = imgData.data;
    const W = HEAD_CELL_W;
    const H = HEAD_CELL_H;

    // Measure leftmost opaque x per row and bottommost/topmost opaque y per column
    const xL = new Int16Array(H).fill(W);
    const yBot = new Int16Array(W).fill(-1);
    const yTop = new Int16Array(W).fill(H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] > 20) {
          if (x < xL[y]) xL[y] = x;
          if (y > yBot[x]) yBot[x] = y;
          if (y < yTop[x]) yTop[x] = y;
        }
      }
    }

    const earY = meta.earY;
    const napeX = meta.nape[0];
    const throatX = meta.throat[0];
    const throatY = meta.throat[1];

    for (let y = earY; y < H; y++) {
      const leftEdge = xL[y];
      if (leftEdge >= W) continue;
      // Ramp feather cleanly below the left ear base so the ear + ear outline stay 100% crisp
      const yEnter = smooth(clamp((y - earY) / 10, 0, 1));

      for (let x = leftEdge; x < min(W, throatX + 14); x++) {
        const idx = (y * W + x) * 4;
        const a = d[idx + 3];
        if (a === 0) continue;

        const dLeft = x - leftEdge;
        const dBot = yBot[x] - y;
        const dTop = y - yTop[x];

        // Protect the exterior top-nape rim right behind the ear so the dorsal contour never dents
        if (x >= napeX - 6 && dTop <= 7 && y < earY + 18) continue;

        const luma = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;

        // 1) Strip the artificial dark bust-cut border ONLY on the rear-left cut edge
        if (dLeft <= 4 && y >= earY + 2 && luma < 95) {
          d[idx + 3] = 0;
          continue;
        }

        // 2) Trim hanging semicircular portrait-bust tab below the continuous throat-to-jaw chord!
        // Real jaw begins at x >= throatX; anything hanging below throatY to its left is bust cut.
        const jawClipY = throatY + max(0, (x - throatX) * 0.45);
        if (x < throatX + 6 && y > jawClipY) {
          d[idx + 3] = 0;
          continue;
        }

        // 3) Organic alpha feather across rear-left neck collar (dLeft = 3..30px)
        const tLeft = smooth(clamp((dLeft - 3) / 27, 0, 1));

        // 4) Smoothly blend lower dewlap edge into procedural brisket right above jawClipY
        const wBot = smooth(clamp((throatX + 4 - x) / 34, 0, 1));
        const distAboveClip = jawClipY - y;
        const tBot = y > 118 ? smooth(clamp(min(dBot - 2, distAboveClip) / 14, 0, 1)) : 1;
        const seamFactor = mix(1, tLeft * mix(1, tBot, wBot), yEnter);

        d[idx + 3] = round(a * seamFactor);
      }
    }

    g.putImageData(imgData, ox, 0);
  }
  return c;
}

// Pre-process 33-angle optical-flow turnaround head strip:
// Angle-aware collar feathering so profile cells (0..7 right, 25..32 left) melt seamlessly
// into the shoulder/nape while front-facing cells (8..24) melt softly along the lower brisket!
function buildSeamlessTurnHeadSheet(srcImg) {
  const c = document.createElement('canvas');
  c.width = srcImg.width;
  c.height = srcImg.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcImg, 0, 0);

  const W = HEAD_CELL_W;
  const H = HEAD_CELL_H;
  for (let idx = 0; idx < TURN_HEAD_COUNT; idx++) {
    const ox = idx * W;
    const imgData = g.getImageData(ox, 0, W, H);
    const d = imgData.data;

    // 0 = full right profile (feather left neck), 0.5 = dead-front (feather lower collar only), 1 = full left profile (feather right neck)
    const u = idx / (TURN_HEAD_COUNT - 1);
    const rightProfileW = smooth(clamp((0.26 - u) / 0.22, 0, 1));
    const leftProfileW  = smooth(clamp((u - 0.74) / 0.22, 0, 1));
    const frontW        = 1 - max(rightProfileW, leftProfileW);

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

    for (let y = 0; y < H; y++) {
      if (xL[y] >= W) continue;
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const a = d[i + 3];
        if (a === 0) continue;

        let factor = 1;
        // Right-facing profile neck feather (left side of cell)
        if (rightProfileW > 0.01 && y > 46) {
          const dLeft = x - xL[y];
          const yIn = smooth(clamp((y - 46) / 14, 0, 1));
          const tL = smooth(clamp((dLeft - 2) / 22, 0, 1));
          factor = min(factor, mix(1, tL, rightProfileW * yIn));
        }
        // Left-facing profile neck feather (right side of cell)
        if (leftProfileW > 0.01 && y > 46) {
          const dRight = xR[y] - x;
          const yIn = smooth(clamp((y - 46) / 14, 0, 1));
          const tR = smooth(clamp((dRight - 2) / 22, 0, 1));
          factor = min(factor, mix(1, tR, leftProfileW * yIn));
        }
        // Front / 3/4 lower-collar underside soft blend into broad barrel chest
        if (frontW > 0.01 && y > 134 && yBot[x] > 142) {
          const dBot = yBot[x] - y;
          const tB = smooth(clamp((dBot - 1) / 10, 0, 1));
          factor = min(factor, mix(1, tB, frontW * 0.72));
        }

        d[i + 3] = round(a * factor);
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
      cleanHeadSheet = buildSeamlessHeadSheet(img);
      headSheetReady = true;
      resolve(cleanHeadSheet);
    };
    img.onerror = () => { headSheetReady = false; resolve(null); };
    img.src = new URL('../art/hippo-heads.png', import.meta.url).href;
  }),
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      cleanTurnHeadSheet = buildSeamlessTurnHeadSheet(img);
      turnHeadSheetReady = true;
      resolve(cleanTurnHeadSheet);
    };
    img.onerror = () => { turnHeadSheetReady = false; resolve(null); };
    img.src = new URL('../art/hippo-head-turn.png', import.meta.url).href;
  }),
]);

const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W;
bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d', { willReadFrequently: true });

// Dedicated scratch buffer for seamless upper-socket alpha feathering of foreground legs
const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W;
legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d');

// Dedicated scratch buffer for unified 2.5D volumetric turnaround barrel torso
const torsoCanvas = document.createElement('canvas');
torsoCanvas.width = BUF_W;
torsoCanvas.height = BUF_H;
const tctx = torsoCanvas.getContext('2d');

// Dedicated 192x168 scratch canvas for source-atop clipped per-expression head wounds
const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W;
headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

function getCellMeta(expr) {
  return CELL_META[expr] || CELL_META.normal;
}

function headPoint(rig, srcX, srcY) {
  const lx = (srcX - HEAD_ANCHOR_X) * HEAD_DRAW_SCALE * (rig.headScaleX || 1);
  const ly = (srcY - HEAD_ANCHOR_Y) * HEAD_DRAW_SCALE;
  const cs = cos(rig.headPitch), sn = sin(rig.headPitch);
  return [
    rig.headSocket[0] + lx * cs - ly * sn,
    rig.headSocket[1] + lx * sn + ly * cs,
  ];
}

function traceSmooth(c, pts) {
  c.beginPath();
  const last = pts[pts.length - 1];
  c.moveTo((pts[0][0] + last[0]) * 0.5, (pts[0][1] + last[1]) * 0.5);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % pts.length];
    c.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
  }
  c.closePath();
}

function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, max(0.5, rx), max(0.5, ry), rot, 0, PI * 2);
  c.fillStyle = fill;
  c.fill();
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

// Draw ONE continuous organic bull-hippo leg WITH FUSED FOOT PAD using a 100% self-intersection-proof
// capsule-union mask (upper thigh/arm + rounded knee/elbow disc + lower shin/forearm + fused foot pad).
// Mathematically immune to bowtie holes or vanishing knees at ANY bend angle (0°..179°)!
function drawLegUnionToScratch(targetCtx, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const prone = clamp(rig?.prone || 0, 0, 1);

  const cHi    = far ? PAL.farHi   : PAL.legHi;
  const cMid   = far ? PAL.farMid  : PAL.legMid;
  const cDark  = far ? PAL.farDark : PAL.legDark;

  const clampG = (pt) => [pt[0], min(leg.groundY, pt[1])];

  // Segment unit directions & perpendicular normals (NEVER flipped — each segment fills cleanly independently!)
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const unx = uy, uny = -ux;

  const lDx = ax - jx, lDy = ay - jy;
  const lLen = hypot(lDx, lDy) || 1;
  const lx = lDx / lLen, ly = lDy / lLen;
  const lnx = ly, lny = -lx;

  const rTop  = leg.hind ? 15.0 : 14.2;
  const rJnt  = mix(leg.hind ? 11.2 : 10.8, 9.4, prone);
  const rAnk  = mix(leg.hind ?  9.4 :  9.2, 7.0, prone);

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  // Helper: fill a smooth tapered organic limb segment (impossible to self-intersect!)
  const fillTaperSeg = (p0, p1, nx, ny, r0, r1) => {
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;
    const rm = (r0 + r1) * 0.52;
    const pts = [
      clampG([p0[0] + nx * r0, p0[1] + ny * r0]),
      clampG([mx + nx * rm,    my + ny * rm]),
      clampG([p1[0] + nx * r1, p1[1] + ny * r1]),
      clampG([p1[0] - nx * r1, p1[1] - ny * r1]),
      clampG([mx - nx * rm,    my - ny * rm]),
      clampG([p0[0] - nx * r0, p0[1] - ny * r0]),
    ];
    lctx.beginPath();
    lctx.moveTo(pts[0][0], pts[0][1]);
    lctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    lctx.lineTo(pts[3][0], pts[3][1]);
    lctx.quadraticCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1]);
    lctx.closePath();
    lctx.fillStyle = cMid;
    lctx.fill();
  };

  // 1) Build 100% SOLID UNION SILHOUETTE: upper socket dome + upper limb + rounded joint + lower limb + fused foot pad
  // Rounded upper muscle insertion dome
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.ellipse(rx - ux * 2, ry - uy * 2, rTop, rTop * 0.85, atan2(uy, ux), 0, PI * 2);
  lctx.fill();

  // Upper segment (hip->stifle or shoulder->elbow)
  fillTaperSeg([rx, ry], [jx, jy], unx, uny, rTop, rJnt);

  // Rounded knee/elbow muscle joint disc (guarantees 100% solid bend at EVERY acute angle, clamped above lifted sole & ground!)
  const jointClipY = prone > 0.55 ? leg.groundY : min(leg.groundY, sy - 0.5);
  lctx.save();
  lctx.beginPath();
  lctx.rect(0, 0, LOGICAL_W, jointClipY);
  lctx.clip();
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.arc(jx, min(jointClipY - 1.5, jy), rJnt * 1.03, 0, PI * 2);
  lctx.fill();
  lctx.restore();

  // Lower segment (stifle->ankle or elbow->wrist)
  fillTaperSeg([jx, jy], [ax, ay], lnx, lny, rJnt * 0.98, rAnk);

  // Rounded ankle cushion disc (clamped cleanly above lifted sole[1] AND ground -> ZERO bottom bulge!)
  const ankleClipY = prone > 0.55 ? leg.groundY : min(leg.groundY, sy - 0.5);
  lctx.save();
  lctx.beginPath();
  lctx.rect(0, 0, LOGICAL_W, ankleClipY);
  lctx.clip();
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.arc(ax, min(ankleClipY - 1.5, ay), rAnk * 1.02, 0, PI * 2);
  lctx.fill();
  lctx.restore();

  // Fused hippo foot pad bridged CONTINUOUSLY from lower shin edges straight into front toe & rear heel!
  // Eliminates diagonal shin-vs-foot V-notches at EVERY stride angle (-60°..+60°), planted or lifted!
  if (prone > 0.55) {
    const dir = leg.hind ? -1 : 1;
    const tipX = ax + dir * 9.5;
    lctx.save();
    lctx.beginPath();
    lctx.rect(0, 0, LOGICAL_W, leg.groundY);
    lctx.clip();
    lctx.fillStyle = cMid;
    lctx.beginPath();
    lctx.ellipse((ax + tipX) * 0.5, min(leg.groundY - 1, ay + 1.5), 9.5, 6.2, 0, 0, PI * 2);
    lctx.fill();
    lctx.restore();
  } else {
    const rot = leg.planted ? 0 : leg.toePitch;
    const cs = cos(rot), sn = sin(rot);
    const ft = (fx, fy) => {
      const px = sx + fx * cs - fy * sn;
      const py = sy + fx * sn + fy * cs;
      return leg.planted ? clampG([px, py]) : [px, py];
    };
    // Find guaranteed left(-X) and right(+X) edges on the lower shin just above the ankle
    const shX = mix(jx, ax, 0.56);
    const shY = mix(jy, ay, 0.56);
    const rSh = mix(rJnt * 0.98, rAnk, 0.56);
    const eA = [shX + lnx * rSh, shY + lny * rSh];
    const eB = [shX - lnx * rSh, shY - lny * rSh];
    const shinL = eA[0] <= eB[0] ? eA : eB;
    const shinR = eA[0] <= eB[0] ? eB : eA;

    const footDir = (rig && rig.yaw !== null && rig.yaw !== undefined) ? cos(rig.yaw) : 1;
    const rPadTop = mix(9.8, 10.8, max(0, footDir)) - mix(0, 0.2, max(0, -footDir));
    const rPadBot = mix(10.2, 11.4, max(0, footDir)) - mix(0, 0.6, max(0, -footDir));
    const lPadTop = -mix(9.8, 10.8, max(0, -footDir)) + mix(0, 0.2, max(0, footDir));
    const lPadBot = -mix(10.2, 11.4, max(0, -footDir)) + mix(0, 0.6, max(0, footDir));

    const footFrontTop = ft(rPadTop, -3.4);
    const footFrontBot = ft(rPadBot, -0.3);
    const footBackBot  = ft(lPadBot, -0.3);
    const footBackTop  = ft(lPadTop, -3.4);

    // Continuous hull from shin walls directly down into heel & toe (zero V-gap at any diagonal angle!)
    lctx.beginPath();
    lctx.moveTo(shinL[0], shinL[1]);
    lctx.lineTo(shinR[0], shinR[1]);
    lctx.quadraticCurveTo(mix(shinR[0], footFrontTop[0], 0.58) + 0.8, mix(shinR[1], footFrontTop[1], 0.55), footFrontTop[0], footFrontTop[1]);
    lctx.lineTo(footFrontBot[0], footFrontBot[1]);
    lctx.lineTo(ft(rPadBot * 0.57, 0.2)[0], ft(rPadBot * 0.57, 0.2)[1]);
    lctx.lineTo(ft(lPadBot * 0.42, 0.2)[0], ft(lPadBot * 0.42, 0.2)[1]);
    lctx.lineTo(footBackBot[0], footBackBot[1]);
    lctx.lineTo(footBackTop[0], footBackTop[1]);
    lctx.quadraticCurveTo(mix(shinL[0], footBackTop[0], 0.58) - 0.8, mix(shinL[1], footBackTop[1], 0.55), shinL[0], shinL[1]);
    lctx.closePath();
    lctx.fillStyle = cMid;
    lctx.fill();
  }

  // 2) Shade strictly INSIDE the union silhouette via source-atop (ONE continuous volumetric cylinder + foot!)
  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';

  const minX = min(rx, jx, ax, sx) - 24;
  const maxX = max(rx, jx, ax, sx) + 24;
  const minY = min(ry, jy, ay) - 22;
  const midX = (rx + ax) * 0.5;
  const midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 15, midY + 2, midX + 14, midY - 2);
  cylG.addColorStop(0.00, cDark);
  cylG.addColorStop(0.24, cMid);
  cylG.addColorStop(0.68, cMid);
  cylG.addColorStop(0.88, cHi);
  cylG.addColorStop(1.00, cMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, (leg.groundY - minY) + 18);

  // Soft ground-contact darkening toward the sole
  const footShade = lctx.createLinearGradient(0, sy - 9, 0, sy + 1);
  footShade.addColorStop(0.00, 'rgba(54, 42, 47, 0)');
  footShade.addColorStop(0.65, 'rgba(54, 42, 47, 0.34)');
  footShade.addColorStop(1.00, 'rgba(42, 32, 37, 0.62)');
  lctx.fillStyle = footShade;
  lctx.fillRect(minX, sy - 10, maxX - minX, 14);

  if (!far) {
    // Warm belly-flank tint on upper insertion so near leg melts naturally into torso
    const topTint = lctx.createLinearGradient(rx, ry - 10, rx, mix(ry, jy, 0.8) + 4);
    topTint.addColorStop(0.00, 'rgba(116, 94, 96, 0.80)');
    topTint.addColorStop(0.55, 'rgba(134, 102, 102, 0.38)');
    topTint.addColorStop(1.00, 'rgba(100, 86, 89, 0)');
    lctx.fillStyle = topTint;
    lctx.fillRect(minX, minY, maxX - minX, (leg.groundY - minY) + 14);

    // Subtle ankle cuff & gentle joint crease ONLY when near-standing (fades out cleanly on deep bend, prone, or front-on yaw!)
    const bendCos = ux * lx + uy * ly; // 1.0 = straight, 0 = 90°, <0 = deep fold
    const yawSideVis = (rig && rig.yaw !== null && rig.yaw !== undefined) ? smooth(clamp((abs(cos(rig.yaw)) - 0.32) / 0.45, 0, 1)) : 1;
    const foldVis = clamp((1 - prone * 1.6) * smooth((bendCos - 0.15) / 0.55) * yawSideVis, 0, 1);
    if (foldVis > 0.08) {
      lctx.save();
      lctx.globalAlpha = foldVis;
      lctx.lineCap = 'round';
      const jnx = (unx + lnx) * 0.5, jny = (uny + lny) * 0.5;
      const jl = hypot(jnx, jny) || 1;
      const bx = jnx / jl, by = jny / jl;
      lctx.strokeStyle = 'rgba(136, 118, 118, 0.28)';
      lctx.lineWidth = 1.2;
      lctx.beginPath();
      lctx.moveTo(jx - bx * 5.0, jy - by * 5.0 - 0.9);
      lctx.quadraticCurveTo(jx, jy + 0.5, jx + bx * 4.2, jy + by * 4.2 - 0.5);
      lctx.stroke();

      lctx.strokeStyle = 'rgba(58, 46, 51, 0.50)';
      lctx.lineWidth = 0.85;
      lctx.beginPath();
      lctx.moveTo(jx - bx * 5.0, jy - by * 5.0);
      lctx.quadraticCurveTo(jx, jy + 1.4, jx + bx * 4.2, jy + by * 4.2 + 0.4);
      lctx.stroke();

      lctx.strokeStyle = 'rgba(58, 46, 51, 0.34)';
      lctx.lineWidth = 0.8;
      lctx.beginPath();
      lctx.moveTo(ax - 5.0, ay - 1.2);
      lctx.quadraticCurveTo(ax + 0.5, ay + 0.3, ax + 5.4, ay - 1.4);
      lctx.stroke();
      lctx.restore();
    }
  } else {
    // Far legs emerge from underneath the massive 1.8-ton belly -> cast shadow at top
    const underShadow = lctx.createLinearGradient(rx, ry - 4, rx, jy + 6);
    underShadow.addColorStop(0.00, 'rgba(32, 23, 28, 0.78)');
    underShadow.addColorStop(0.58, 'rgba(36, 26, 31, 0.38)');
    underShadow.addColorStop(1.00, 'rgba(36, 26, 31, 0)');
    lctx.fillStyle = underShadow;
    lctx.fillRect(minX, minY, maxX - minX, (leg.groundY - minY) + 14);
  }

  // Bone-locked leg wounds (0..100% independent frontLegs / hindLegs, clipped cleanly inside limb!)
  if (rig) drawLegWounds(lctx, leg, rig, far);

  // Organic rounded toenails tucked cleanly INSIDE the fused foot silhouette
  if (prone <= 0.55) {
    lctx.save();
    lctx.translate(sx, sy);
    if (!leg.planted) lctx.rotate(leg.toePitch);
    const fd = (rig && rig.yaw !== null && rig.yaw !== undefined) ? cos(rig.yaw) : 1;
    const isFrontFoot = (rig && rig.yaw !== null && rig.yaw !== undefined) && abs(fd) < 0.35;
    const toeShift = 1.4 * fd;
    const toes = [-7.2 + toeShift, -2.4 + toeShift, 2.6 + toeShift, 7.2 + toeShift];
    for (let i = 0; i < toes.length; i++) {
      const tx = toes[i];
      oval(lctx, tx, -1.3, 2.3, 1.8, PAL.hoofDark);
      const isLit = isFrontFoot ? (i === 1 || i === 2) : (fd >= 0 ? i >= 2 : i <= 1);
      const hiOff = isFrontFoot ? 0 : (0.3 * (fd >= 0 ? 1 : -1));
      oval(lctx, tx + hiOff, -1.7, 1.7, 1.2, far ? PAL.farHi : (isLit ? PAL.hoofHi : PAL.hoofMid));
    }
    lctx.restore();
  } else if (!leg.hind) {
    const tipX = ax + 8.5;
    const tipY = min(leg.groundY - 1.2, ay + 2.2);
    oval(lctx, tipX - 2.2, tipY, 2.1, 1.5, PAL.hoofDark);
    oval(lctx, tipX - 1.9, tipY - 0.4, 1.5, 1.0, far ? PAL.farHi : PAL.hoofMid);
    oval(lctx, tipX + 1.6, tipY + 0.2, 2.1, 1.4, PAL.hoofDark);
    oval(lctx, tipX + 1.9, tipY - 0.2, 1.5, 0.9, far ? PAL.farHi : PAL.hoofHi);
  }
  lctx.restore();

  // 3) For FOREGROUND near-legs ONLY: feather strictly the top insertion buried INSIDE the opaque torso!
  // Clipped tightly above min(bellySafeY, jy - 5) so a bent knee or shin can NEVER be erased transparent!
  if (!far) {
    const anchorY = leg.hind ? rig.pelvis[1] + 24 : rig.shoulder[1] + 25;
    const eraseLimitY = min(anchorY, jy - 5, leg.groundY - 16);
    if (eraseLimitY > ry - 18) {
      lctx.save();
      lctx.beginPath();
      lctx.rect(0, 0, LOGICAL_W, eraseLimitY);
      lctx.clip();
      lctx.globalCompositeOperation = 'destination-out';
      const ex = rx + (leg.hind ? 2.0 : 0.5);
      const ey = ry - 8.5;
      lctx.translate(ex, ey);
      lctx.scale(1.42, 0.84);
      const fade = lctx.createRadialGradient(0, 0, 2, 0, 0, 20);
      fade.addColorStop(0.00, 'rgba(0, 0, 0, 1.00)');
      fade.addColorStop(0.45, 'rgba(0, 0, 0, 0.88)');
      fade.addColorStop(0.78, 'rgba(0, 0, 0, 0.34)');
      fade.addColorStop(1.00, 'rgba(0, 0, 0, 0.00)');
      lctx.fillStyle = fade;
      lctx.beginPath();
      lctx.arc(0, 0, 20, 0, PI * 2);
      lctx.fill();
      lctx.restore();
    }
  }

  // Blit cleanly onto main body buffer at 1:1 buffer pixels
  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

function drawOrganicLeg(c, leg, far, rig) {
  drawLegUnionToScratch(c, leg, far, rig);
}

function drawSeamlessNearLeg(targetCtx, leg, rig) {
  drawLegUnionToScratch(targetCtx, leg, false, rig);
}

function drawTail(c, rig) {
  const pts = rig.tail;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const w0 = 5.2 - i * 1.1;
    const w1 = 4.0 - i * 1.0;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    poly(c, [
      [a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1],
      [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0],
    ], PAL.flankLow);
    poly(c, [
      [a[0] + nx * (w0 * 0.4), a[1] + ny * (w0 * 0.4)], [b[0] + nx * (w1 * 0.4), b[1] + ny * (w1 * 0.4)],
      [b[0] - nx * (w1 * 0.2), b[1] - ny * (w1 * 0.2)], [a[0] - nx * (w0 * 0.2), a[1] - ny * (w0 * 0.2)],
    ], PAL.dorsalMid);
  }
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const ang = atan2(tip[1] - prev[1], tip[0] - prev[0]);
  c.save();
  c.translate(tip[0], tip[1]);
  c.rotate(ang);
  poly(c, [[-2, -2.5], [4, -4.5], [10, -2], [11.5, 0.5], [8.5, 3.5], [3, 4], [-2, 2.5]], PAL.tailDark);
  c.restore();
}

// Draw ONE continuous organic silhouette merging rump -> back -> shoulder hump -> convex nape ->
// head skull base -> warm mauve-pink dewlap/brisket -> chest -> barrel belly (ZERO step or seam!)
function drawTorsoAndNeck(c, rig) {
  const { P } = trunkFrame(rig);
  const meta = getCellMeta(rig.expression);
  const arch = rig.arch * 5.8;
  const swell = rig.breath * 2.1;
  const sag = rig.bellyLag * 1.05;
  const wet = rig.wetness;

  // Dynamic head-attached landmarks so nape & brisket stay locked at every pitch/stretch!
  const napePt   = headPoint(rig, meta.nape[0], meta.nape[1]);
  const napeIn   = headPoint(rig, meta.nape[0] + 22, meta.nape[1] + 14);
  const throatIn = headPoint(rig, meta.throat[0] + 12, meta.throat[1] - 20);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 1);

  const shCrest = P(0.84, -36 - arch * 0.35);
  const napeMid = [
    mix(shCrest[0], napePt[0], 0.55),
    mix(shCrest[1], napePt[1], 0.44) - 2.0, // gentle convex bull-hippo nape crest!
  ];

  const chestFloorRaw = P(0.92, 33 + sag * 0.48 + swell * 0.40);
  const clampG = (pt) => [pt[0], min(GROUND_Y - 1.5, pt[1])];
  const chestFloor = clampG(chestFloorRaw);
  const brisketPt = clampG([
    mix(chestFloor[0], throatPt[0], 0.54),
    mix(chestFloor[1], throatPt[1], 0.55) + 1.0, // smooth continuous chest brisket sweeping cleanly into the jaw!
  ]);

  const rollExpand = abs(rig.flankRoll || 0) * 3.8;
  // ONE continuous closed outline (eliminates triangular shoulder notch, rump-< spike & hanging jowl!)
  const outlinePts = [
    // Dorsal: rump -> arched back -> broad shoulder hump -> smooth convex nape -> behind left ear
    P(-0.34,   4),
    P(-0.29, -15),
    P(-0.14, -30),
    P( 0.06, -37 - arch * 0.45 - rollExpand * 0.5),
    P( 0.30, -39 - arch * 0.85 - rollExpand),
    P( 0.58, -38 - arch * 0.70 - rollExpand * 0.7),
    shCrest,
    napeMid,
    napePt,
    // Internal head-socket bridge (sits seamlessly underneath the feathered rear-left head collar)
    napeIn,
    throatIn,
    // Ventral: lower dewlap -> deep muscular pink brisket -> heavy barrel gut -> smooth rounded haunch
    clampG(throatPt),
    brisketPt,
    chestFloor,
    clampG(P( 0.70,  37 + sag * 0.85 + swell * 0.85 + rollExpand * 0.6)),
    clampG(P( 0.44,  39 + sag * 1.05 + swell * 0.95 + rollExpand * 0.7)),
    clampG(P( 0.18,  36 + sag * 0.80 + swell * 0.65 + rollExpand * 0.4)),
    clampG(P(-0.04,  31 + sag * 0.35)),
    clampG(P(-0.22,  29)),
    clampG(P(-0.32,  19)),
  ];

  // 1) Base unified torso+neck+brisket fill
  traceSmooth(c, outlinePts);
  c.fillStyle = PAL.flankMid;
  c.fill();

  c.save();
  traceSmooth(c, outlinePts);
  c.clip();

  // 2) Smooth cylindrical hide shading matching hippo-heads.png warm taupe-slate -> dusty mauve
  const topPt = P(0.45, -40);
  const botPt = P(0.45, 40);
  const cyl = c.createLinearGradient(topPt[0], topPt[1], botPt[0], botPt[1]);
  cyl.addColorStop(0.00, PAL.dorsalHi);
  cyl.addColorStop(0.20, PAL.dorsalMid);
  cyl.addColorStop(0.55, PAL.flankMid);
  cyl.addColorStop(0.74, PAL.flankLow);
  cyl.addColorStop(0.86, PAL.bellyPink);
  cyl.addColorStop(0.95, PAL.bellyMid);
  cyl.addColorStop(1.00, PAL.bellyDark);
  c.fillStyle = cyl;
  c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Helper for purely radial-feathered soft color blooms (ZERO hard geometric oval boundaries!)
  const softShade = (pt, rx, ry, r, g, b, a, rot = 0) => {
    c.save();
    c.translate(pt[0], pt[1]);
    c.rotate(rot);
    c.scale(1, ry / max(0.5, rx));
    const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    rg.addColorStop(0.0, `rgba(${r},${g},${b},${a})`);
    rg.addColorStop(0.48, `rgba(${r},${g},${b},${(a * 0.56).toFixed(3)})`);
    rg.addColorStop(0.80, `rgba(${r},${g},${b},${(a * 0.16).toFixed(3)})`);
    rg.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    c.fillStyle = rg;
    c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
    c.restore();
  };

  // 3) Seamless neck-collar & brisket color harmonization (100% soft radial blooms — ZERO hard ellipse arc!)
  const [sx, sy] = rig.shoulder;
  const [hx, hy] = rig.headSocket;
  const neckBlendG = c.createLinearGradient(sx - 24, sy, hx + 20, hy);
  neckBlendG.addColorStop(0.0, 'rgba(107, 94, 95, 0)');
  neckBlendG.addColorStop(0.45, 'rgba(117, 93, 91, 0.36)');
  neckBlendG.addColorStop(1.0, 'rgba(117, 93, 91, 0.72)');
  c.fillStyle = neckBlendG;
  c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Overlapping feathered neck/dewlap/brisket color blooms matching hippo-heads.png rear-neck RGB ramp
  const collarCx = mix(sx + 10, hx + 8, 0.62);
  softShade([collarCx, napePt[1] + 8],   46, 26,  99,  84,  85, 0.62,  0.08); // #635455 top-nape match
  softShade([collarCx, hy + 2],          50, 32, 117,  93,  91, 0.48,  0.00); // #755d5b mid-neck match
  softShade([collarCx + 2, throatPt[1] - 6], 48, 26, 148, 110, 106, 0.68, -0.06); // #946e6a warm pink dewlap/brisket
  softShade([collarCx - 2, throatPt[1] + 5], 40, 16,  94,  66,  70, 0.44,  0.00); // underside brisket shadow

  // 4) Soft feathered volumetric haunch & shoulder muscle shading (ZERO hard oval edges!)
  softShade(P(-0.08, -14), 28, 19, 140, 128, 126, 0.28, -0.16); // upper rump highlight
  softShade(P( 0.06,  14), 19, 21,  68,  54,  58, 0.24,  0.18); // soft rear flank hollow
  softShade(P( 0.80, -14), 24, 20, 138, 126, 124, 0.25,  0.14); // muscular shoulder highlight
  softShade(P( 0.64,   2), 14, 26,  68,  54,  58, 0.22, -0.06); // gentle behind-shoulder shadow

  // 5) Wet dorsal specular sheen along sunlit back ridge & upper nape
  if (wet > 0.08) {
    c.save();
    c.globalAlpha = clamp(wet * 0.78);
    poly(c, [
      P(-0.10, -31), P(0.14, -36 - arch * 0.6), P(0.40, -36 - arch * 0.7),
      P(0.34, -31 - arch * 0.5), P(0.04, -29),
    ], PAL.wetRim);
    poly(c, [
      P(0.54, -34 - arch * 0.6), P(0.84, -33 - arch * 0.3),
      P(0.78, -29 - arch * 0.2), P(0.50, -30 - arch * 0.4),
    ], PAL.wetRim);
    // Subtle dark wet-hide mottling patch on upper back (soft feathered!)
    softShade(P(0.16, -20 - arch * 0.4), 15, 7, 72, 60, 64, 0.45, -0.08);
    c.restore();
  }

  // 6) Warm dusty-pink belly, groin & brisket flush (continuous from groin to chin!)
  const bellyG = c.createRadialGradient(...P(0.46, 36 + sag * 0.8), 6, ...P(0.46, 32 + sag * 0.8), 64);
  bellyG.addColorStop(0, 'rgba(148, 106, 106, 0.65)');
  bellyG.addColorStop(0.55, 'rgba(136, 98, 99, 0.38)');
  bellyG.addColorStop(1, 'rgba(136, 98, 99, 0)');
  c.fillStyle = bellyG;
  c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 7) Authentic curved bull-hippo shoulder-to-neck collar folds with tapered gradient ends (ZERO blunt caps!)
  const f1Top = [mix(shCrest[0], napePt[0], 0.44), mix(shCrest[1], napePt[1], 0.44) + 6];
  const f1Mid = [mix(sx, hx, 0.26) - 6.0, mix(sy, hy, 0.44) + 6];
  const f1Bot = [mix(chestFloor[0], throatPt[0], 0.28) + 2, mix(chestFloor[1], throatPt[1], 0.28) - 4];

  const f2Top = [mix(shCrest[0], napePt[0], 0.72), mix(shCrest[1], napePt[1], 0.72) + 6];
  const f2Mid = [mix(sx, hx, 0.58) - 5.0, mix(sy, hy, 0.62) + 7];
  const f2Bot = [mix(chestFloor[0], throatPt[0], 0.60) + 3, mix(chestFloor[1], throatPt[1], 0.60) - 3];

  const drawCollarFold = (a, m, b, alpha) => {
    const hiG = c.createLinearGradient(a[0], a[1], b[0], b[1]);
    hiG.addColorStop(0.0, 'rgba(146, 118, 115, 0)');
    hiG.addColorStop(0.22, `rgba(146, 118, 115, ${(alpha * 0.48).toFixed(3)})`);
    hiG.addColorStop(0.78, `rgba(146, 118, 115, ${(alpha * 0.48).toFixed(3)})`);
    hiG.addColorStop(1.0, 'rgba(146, 118, 115, 0)');

    const shG = c.createLinearGradient(a[0], a[1], b[0], b[1]);
    shG.addColorStop(0.0, 'rgba(74, 56, 60, 0)');
    shG.addColorStop(0.20, `rgba(74, 56, 60, ${alpha.toFixed(3)})`);
    shG.addColorStop(0.80, `rgba(74, 56, 60, ${alpha.toFixed(3)})`);
    shG.addColorStop(1.0, 'rgba(74, 56, 60, 0)');

    c.lineCap = 'round';
    c.strokeStyle = hiG;
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(a[0] + 1.5, a[1]);
    c.quadraticCurveTo(m[0] + 1.6, m[1], b[0] + 1.5, b[1]);
    c.stroke();

    c.strokeStyle = shG;
    c.lineWidth = 1.05;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.quadraticCurveTo(m[0], m[1], b[0], b[1]);
    c.stroke();
  };
  drawCollarFold(f1Top, f1Mid, f1Bot, 0.36);
  drawCollarFold(f2Top, f2Mid, f2Bot, 0.30);

  // 8) Authentic hipposudoric acid ("red sweat") glistening sunscreen secretion during overheating!
  // Sleek rose-coral wet dorsal sheen + subtle trickling moisture streaks (zero gore / 100% YouTube safe!)
  const sweatAmt = clamp(rig.heatSweat || 0, 0, 1);
  if (sweatAmt > 0.03) {
    c.save();
    // Translucent glossy rose-amber sunscreen sheen hugging the sunlit dorsal ridge & shoulder
    softShade(P(0.28, -26), 62, 16, 188, 112, 118, 0.36 * sweatAmt, -0.04);
    softShade(P(0.66, -20), 42, 16, 196, 118, 122, 0.34 * sweatAmt, 0.12);
    c.globalAlpha = 0.44 * sweatAmt;
    poly(c, [
      P(0.02, -33 - arch * 0.5), P(0.32, -37 - arch * 0.7), P(0.64, -35 - arch * 0.5),
      P(0.56, -29 - arch * 0.4), P(0.18, -29 - arch * 0.4),
    ], '#d9989c');
    // Subtle vertical glistening moisture streaks along shoulder & flank folds (no scattered polka-dots!)
    const streakPos = [0.16, 0.34, 0.52, 0.68, 0.80];
    for (let i = 0; i < streakPos.length; i++) {
      const u = streakPos[i];
      const slide = ((rig.f * 0.11 + i * 5.7) % 20);
      const v = -24 + slide * 1.3;
      const [bx, by] = P(u, v);
      const lifeA = sin(clamp(slide / 20) * PI) * sweatAmt;
      if (lifeA < 0.1) continue;
      c.globalAlpha = lifeA * 0.52;
      c.fillStyle = '#b97880';
      c.fillRect(round(bx), round(by - 2), 1.4, 5.0);
      c.fillStyle = '#f2c8c6';
      c.fillRect(round(bx), round(by + 1.5), 1.1, 1.6);
    }
    c.restore();
  }

  // 9) Progressive 0..100% Per-Zone Battle Damage (torso · neck · rump portion of hindLegs)
  drawTorsoAndNeckWounds(c, rig, P, { shCrest, napePt, chestFloor, throatPt });

  c.restore();
}

// True 2.5D Volumetric Rotating Barrel Torso + Neck Collar (active when rig.yaw !== null)
// Renders rump sphere + central barrel + broad shoulder/chest sphere + neck collar as ONE unified
// silhouette, then applies real 3D cylindrical horizontal limb-darkening, shifting dorsal wet sheen,
// warm dusty-pink brisket glow, and curved pectoral/neck folds that smoothly orbit 0° -> 90° -> 180°!
function drawVolumetricTurnTorso(targetCtx, rig) {
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY); // 0 = pure side profile, 1 = dead-front 90°
  const [px, py] = rig.pelvis;
  const [mx, my] = rig.midSpine;
  const [shx, shy] = rig.shoulder;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const arch = rig.arch * 5.2;
  const swell = rig.breath * 2.0;
  const sag = rig.bellyLag * 0.95;
  const wet = rig.wetness;

  tctx.setTransform(1, 0, 0, 1, 0, 0);
  tctx.clearRect(0, 0, BUF_W, BUF_H);
  tctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  tctx.globalCompositeOperation = 'source-over';

  const clampG = (y) => min(GROUND_Y - 1.5, y);
  // Organic bull-hippo barrel proportions matched directly to drawTorsoAndNeck at 0°/180°
  // and swelling naturally into a massive 86px-wide humped bull chest/back at 90° dead-front!
  const rumpRx = mix(33, 40, frontness);
  const rumpRy = mix(30, 36, frontness);
  const shRx   = mix(32, 43, frontness);
  const shRy   = mix(33, 37, frontness);
  const rumpCy = py - mix(2.5, 4.5, frontness); // Tucks groin cleanly upward like F16 & raises dorsal crown at 90°!
  const shCy   = shy - mix(1.0, 0.5, frontness);
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 39 - arch * 0.85);
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 39 + sag + swell));

  // 1) Unified 3D barrel silhouette (organic arched back + haunch tuck + broad chest sphere + neck collar)
  tctx.fillStyle = PAL.flankMid;

  // Rear haunch / dorsal back dome
  tctx.beginPath();
  tctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2);
  tctx.fill();

  // Central arched barrel bridge spanning pelvis <-> shoulder (organic bull-hippo curve, never boxy!)
  const xMinCore = min(px, shx);
  const xMaxCore = max(px, shx);
  if (xMaxCore - xMinCore > 2) {
    tctx.beginPath();
    tctx.moveTo(px - cY * 4, rumpCy - rumpRy + 3);
    tctx.quadraticCurveTo(mx, my - 42 - arch * 0.9, shx + cY * 2, shCy - shRy + 2);
    tctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1 + sag * 0.5));
    tctx.quadraticCurveTo(mx + cY * 4, clampG(my + 42 + sag + swell), px - cY * 2, clampG(rumpCy + rumpRy - 1 + sag * 0.3));
    tctx.closePath();
    tctx.fill();
  }

  // Broad muscular front shoulder / barrel chest sphere (massively broad at 90° dead-front!)
  tctx.beginPath();
  tctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2);
  tctx.fill();

  // Smooth bull-hippo neck-collar bridge bolting chest seamlessly into the rotating head base
  const neckMidX = mix(shx, hcx, 0.56);
  const neckTopY = mix(shCy - shRy + 5, hcy - 22, 0.54);
  const neckBotY = clampG(mix(shCy + shRy - 1, hcy + 24, 0.56));
  const neckRx = mix(22, 33, frontness);
  const neckRy = max(17, (neckBotY - neckTopY) * 0.52);
  tctx.beginPath();
  tctx.ellipse(neckMidX, (neckTopY + neckBotY) * 0.5, neckRx, neckRy, 0, 0, PI * 2);
  tctx.fill();

  // Continuous nape-to-skull and brisket-to-chin bridge quad (prevents any neck notch at 25°..65°!)
  tctx.beginPath();
  tctx.moveTo(shx - cY * 6, shCy - shRy + 5);
  tctx.quadraticCurveTo(neckMidX, neckTopY - 2, hcx - cY * 14, hcy - 20);
  tctx.lineTo(hcx - cY * 10, clampG(hcy + 24));
  tctx.quadraticCurveTo(neckMidX, neckBotY + 1, shx - cY * 4, clampG(shCy + shRy - 1));
  tctx.closePath();
  tctx.fill();

  // 2) Shade strictly INSIDE the unified 3D silhouette (source-atop)
  tctx.save();
  tctx.globalCompositeOperation = 'source-atop';

  const leftEdge  = min(px - rumpRx, shx - shRx, hcx - 34) - 6;
  const rightEdge = max(px + rumpRx, shx + shRx, hcx + 34) + 6;
  const spanW = max(20, rightEdge - leftEdge);

  // Vertical dorsal -> flank -> warm mauve-pink belly/brisket ramp (identical palette to side view!)
  const cylV = tctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.dorsalHi);
  cylV.addColorStop(0.22, PAL.dorsalMid);
  cylV.addColorStop(0.54, PAL.flankMid);
  cylV.addColorStop(0.73, PAL.flankLow);
  cylV.addColorStop(0.86, PAL.bellyPink);
  cylV.addColorStop(0.95, PAL.bellyMid);
  cylV.addColorStop(1.00, PAL.bellyDark);
  tctx.fillStyle = cylV;
  tctx.fillRect(leftEdge, topY - 8, spanW, (botY - topY) + 18);

  const softBloom = (x, y, rx, ry, r, g, b, a, rot = 0) => {
    tctx.save();
    tctx.translate(x, y);
    tctx.rotate(rot);
    tctx.scale(1, ry / max(0.5, rx));
    const rg = tctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    rg.addColorStop(0.0, `rgba(${r},${g},${b},${a.toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(${r},${g},${b},${(a * 0.54).toFixed(3)})`);
    rg.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    tctx.fillStyle = rg;
    tctx.beginPath(); tctx.arc(0, 0, rx, 0, PI * 2); tctx.fill();
    tctx.restore();
  };

  // TRUE 3D CYLINDRICAL HORIZONTAL LIMB-DARKENING (the killer 2D->3D volume illusion!)
  // Darkens the curving left & right outer flanks as the round barrel faces toward camera,
  // while keeping the forward chest center & savanna upper-right sunlit ridge bright!
  const cylH = tctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.22 + frontness * 0.34;
  cylH.addColorStop(0.00, `rgba(42, 32, 37, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(0.22, `rgba(54, 42, 47, ${(edgeDark * 0.34).toFixed(3)})`);
  cylH.addColorStop(0.52, 'rgba(136, 120, 118, 0.14)');
  cylH.addColorStop(0.76, `rgba(148, 134, 130, ${(0.12 + 0.08 * frontness).toFixed(3)})`);
  cylH.addColorStop(1.00, `rgba(46, 35, 40, ${(edgeDark * 0.78).toFixed(3)})`);
  tctx.fillStyle = cylH;
  tctx.fillRect(leftEdge, topY - 8, spanW, (botY - topY) + 18);

  // Subtle depth separation between receding rump and advancing broad shoulder chest!
  if (frontness > 0.18) {
    softBloom(px, py - 12, rumpRx * 0.85, 22, 54, 43, 47, 0.28 * frontness);
    // Warm sunlit top shoulder-hump crown
    softBloom(shx + 6, shy - shRy * 0.58, shRx * 0.74, 18, 148, 136, 132, 0.34 * frontness);
  }

  // Seamless warm dusty-pink chest brisket & neck-collar flush right underneath rotating head!
  softBloom(mix(shx, hcx, 0.45), clampG(shy + 24), mix(44, 38, frontness), 22, 150, 108, 106, 0.66);
  softBloom(mix(shx, hcx, 0.65), hcy + 14, 34, 22, 132, 98, 96, 0.54);
  // Subtle cast shadow directly under lower chin/jowl onto the front barrel chest (anchors head in 3D!)
  softBloom(hcx, hcy + 26, 26 + frontness * 8, 11, 46, 34, 38, 0.34 + frontness * 0.22);

  // Wet dorsal specular sheen sliding smoothly across the rotating back ridge
  if (wet > 0.08) {
    tctx.save();
    tctx.globalAlpha = clamp(wet * 0.72);
    const sheenX = mix(mx + 8 * cY, shx + 6, frontness);
    const sheenY = topY + 9;
    oval(tctx, sheenX, sheenY, mix(34, 22, frontness), 4.5, PAL.wetRim, -0.06 * cY);
    if (frontness < 0.75) {
      oval(tctx, mix(px, mx, 0.45), topY + 11, 20 * (1 - frontness * 0.5), 3.6, PAL.wetRim, 0.05 * cY);
    }
    tctx.restore();
  }

  // Curved anatomical bull-hippo shoulder/pectoral folds that visibly orbit around the chest!
  tctx.lineCap = 'round';
  const foldSide = (sideSign, alpha) => {
    if (alpha < 0.06) return;
    const fx = shx + sideSign * mix(16, 26, frontness);
    tctx.strokeStyle = `rgba(146, 120, 118, ${(alpha * 0.48).toFixed(3)})`;
    tctx.lineWidth = 1.6;
    tctx.beginPath();
    tctx.moveTo(fx - sideSign * 4, shy - 16);
    tctx.quadraticCurveTo(fx + sideSign * 5, shy + 4, fx - sideSign * 3, shy + 24);
    tctx.stroke();
    tctx.strokeStyle = `rgba(68, 52, 56, ${alpha.toFixed(3)})`;
    tctx.lineWidth = 0.95;
    tctx.beginPath();
    tctx.moveTo(fx - sideSign * 5, shy - 15);
    tctx.quadraticCurveTo(fx + sideSign * 3.8, shy + 5, fx - sideSign * 4, shy + 25);
    tctx.stroke();
  };
  foldSide(+1, 0.32 * smooth(clamp((frontness + max(0, cY)) * 0.9, 0, 1)));
  foldSide(-1, 0.32 * smooth(clamp((frontness + max(0, -cY)) * 0.9, 0, 1)));

  tctx.restore();

  // Blit unified 3D barrel onto main pixel buffer at 1:1 native buffer pixels
  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(torsoCanvas, 0, 0);
  targetCtx.restore();
}

// Authentic bull-hippo anatomical limb-junction skin folds (matching turnaround reference!)
// Fades out smoothly as prone -> 1 so folded resting legs NEVER get sliced by stray lines!
function drawLimbAnatomicalFolds(c, rig) {
  const vis = clamp(1 - (rig.prone || 0) * 1.6, 0, 1);
  if (vis < 0.05) return;
  const nearHind = rig.legs[2];
  const nearFront = rig.legs[3];
  const [hrx, hry] = nearHind.root;
  const [hjx, hjy] = nearHind.joint;
  const [frx, fry] = nearFront.root;
  const [fjx, fjy] = nearFront.joint;

  c.save();
  c.globalAlpha = vis;
  c.lineCap = 'round';

  // 1) Near-hind groin/stifle fold: curves gently from belly underside up-and-back over upper thigh
  const hMidX = mix(hrx, hjx, 0.34);
  const hMidY = mix(hry, hjy, 0.34);
  c.strokeStyle = 'rgba(138, 114, 114, 0.26)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(hMidX + 7.5, hMidY + 5.5);
  c.quadraticCurveTo(hMidX + 12.0, hMidY - 0.5, hMidX + 8.0, hMidY - 8.0);
  c.stroke();

  c.strokeStyle = 'rgba(64, 50, 54, 0.42)';
  c.lineWidth = 0.85;
  c.beginPath();
  c.moveTo(hMidX + 6.5, hMidY + 6.2);
  c.quadraticCurveTo(hMidX + 11.0, hMidY + 0.2, hMidX + 7.2, hMidY - 7.4);
  c.stroke();

  // 2) Near-front shoulder/armpit cuff roll: curves organically across upper foreleg (matching reference!)
  const fMidX = mix(frx, fjx, 0.30);
  const fMidY = mix(fry, fjy, 0.30);
  c.strokeStyle = 'rgba(136, 120, 120, 0.26)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(fMidX - 10.5, fMidY + 2.8);
  c.quadraticCurveTo(fMidX - 1.5, fMidY - 2.2, fMidX + 8.5, fMidY + 1.5);
  c.stroke();

  c.strokeStyle = 'rgba(62, 48, 52, 0.46)';
  c.lineWidth = 0.85;
  c.beginPath();
  c.moveTo(fMidX - 11.0, fMidY + 3.8);
  c.quadraticCurveTo(fMidX - 1.5, fMidY - 1.0, fMidX + 9.0, fMidY + 2.5);
  c.stroke();

  c.restore();
}

// Compute tight pixel bounding box around hippo in 720x405 buffer space for fast pixel passes
function hippoBufBounds(rig) {
  const x0 = max(2, floor((rig.cx - 160) * BUF_SCALE));
  const y0 = max(2, floor((GROUND_Y - 165) * BUF_SCALE));
  const x1 = min(BUF_W - 2, floor((rig.cx + 165) * BUF_SCALE));
  const y1 = min(BUF_H - 2, floor((GROUND_Y + 12) * BUF_SCALE));
  return { x0, y0, w: max(0, x1 - x0), h: max(0, y1 - y0) };
}

// Pass A: Apply organic 16-bit leathery hide grain + subtle tonal quantization ONLY to procedural body pixels
function quantizeProceduralBody(rig) {
  const { x0, y0, w, h } = hippoBufBounds(rig);
  if (w <= 4 || h <= 4) return;
  const img = bctx.getImageData(x0, y0, w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const wy = y0 + py;
    const rowOff = py * w;
    for (let px = 0; px < w; px++) {
      const idx = (rowOff + px) * 4;
      if (d[idx + 3] >= 120) {
        d[idx + 3] = 255;
        const wx = x0 + px;
        // Organic deterministic hide micro-grain + subtle Bayer break (no regular woven 4x4 mesh!)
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
  bctx.putImageData(img, x0, y0);
}

// Composite seamless rear-feathered 2D realistic pixel head DIRECTLY into the unified 720x405 buffer!
function drawPixelHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const meta = getCellMeta(rig.expression);
  const sx = meta.idx * HEAD_CELL_W;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE;
  const ax = HEAD_ANCHOR_X * HEAD_DRAW_SCALE;
  const ay = HEAD_ANCHOR_Y * HEAD_DRAW_SCALE;

  c.save();
  // Filter smoothly at native source res during rotation/0.66x scale so 1px eye glints never vanish;
  // final 2x blit to 1440x810 stays crisp nearest-neighbor!
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(rig.headSocket[0], rig.headSocket[1]);
  c.rotate(rig.headPitch);

  const sxHead = rig.headScaleX || 1;
  if (abs(rig.earTwitch) > 0.05 || abs(sxHead - 1) > 0.002) {
    c.scale(sxHead * (1 + rig.earTwitch * 0.008), 1 - rig.earTwitch * 0.01);
  }

  const headPct = normalizeDamage(rig.damage).head;
  let headSrc = cleanHeadSheet;
  let srcX = sx;
  if (headPct > 0) {
    // Render progressive 0..100% head wounds strictly clipped via source-atop (inherits exact pixel + rear-neck feather alpha!)
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.save();
    hctx.globalCompositeOperation = 'source-atop';
    drawHeadCellWounds(hctx, rig.expression, headPct);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);

  // Alive eyelid blink overlay
  const eye = meta.eye;
  if (eye && rig.blink > 0.25) {
    const ex = eye.x * HEAD_DRAW_SCALE - ax;
    const ey = eye.y * HEAD_DRAW_SCALE - ay;
    const ew = max(2, eye.w * HEAD_DRAW_SCALE);
    const eh = max(1.6, eye.h * HEAD_DRAW_SCALE * clamp(rig.blink));
    c.fillStyle = PAL.neckPink;
    c.fillRect(ex, ey, ew, eh);
    c.fillStyle = PAL.ink;
    c.fillRect(ex, ey + eh - 0.8, ew, 0.8);
  }

  // Real bull-hippo high-speed propeller ear-flick flutter (during 29 ear_spin)
  if (rig.earSpin > 0.08) {
    const spin = rig.earSpin;
    const flutter = sin(rig.f * 1.95);
    const nearEarX = (meta.nape[0] + 16) * HEAD_DRAW_SCALE - ax;
    const nearEarY = (meta.earY - 4) * HEAD_DRAW_SCALE - ay;
    const farEarX  = (meta.nape[0] + 50) * HEAD_DRAW_SCALE - ax;
    const farEarY  = (meta.earY - 6) * HEAD_DRAW_SCALE - ay;
    c.save();
    for (const [ex, ey] of [[nearEarX, nearEarY], [farEarX, farEarY]]) {
      c.globalAlpha = spin * 0.65;
      c.fillStyle = PAL.neckPink;
      c.beginPath();
      c.ellipse(ex + flutter * 3.0, ey - abs(flutter) * 1.8, 3.8, 2.2, flutter * 0.7, 0, PI * 2);
      c.fill();
      c.globalAlpha = spin * 0.42;
      c.fillStyle = PAL.dorsalHi;
      c.beginPath();
      c.ellipse(ex - flutter * 2.8, ey + 1.2, 3.2, 1.8, -flutter * 0.6, 0, PI * 2);
      c.fill();
    }
    c.restore();
  }

  if (rig.hitFlash > 0.2) {
    c.globalAlpha = rig.hitFlash * 0.28;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();
}

// Render 33-angle Optical-Flow + SDF 2D-to-3D Turnaround Head (active when rig.yaw !== null!)
function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawPixelHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  // Authentic camera perspective: as the head sweeps closest to the viewer at 90°, scale pops +5.5%!
  const depthPop = 1 + sin(rig.yaw) * 0.055;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(hcx, hcy);
  c.rotate(rig.headPitch);

  // Subtle centrifugal turn lean (inspired by party-art.js shear during rapid turns!)
  const shear = clamp(-sin(rig.yaw) * (rig.yawVel || 0) * 0.014, -0.048, 0.048);
  if (abs(shear) > 0.002) {
    c.transform(1, 0, shear, 1, 0, 0);
  }

  const headPct = normalizeDamage(rig.damage).head;
  let headSrc = cleanTurnHeadSheet;
  let srcX = sx;
  if (headPct > 0) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.save();
    hctx.globalCompositeOperation = 'source-atop';
    drawHeadCellWounds(hctx, 'front', headPct);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

// Pass B: Snap merged (body + neck + head) alpha to crisp binary + draw ONE unbroken 1px #241e1f
// exterior silhouette outline (smart luma check prevents doubling up the head's existing face outline!)
function finalizeUnifiedSilhouette(rig) {
  const { x0, y0, w, h } = hippoBufBounds(rig);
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
      // Only request an exterior 1px dark outline next to skin/lit pixels (not next to head's existing dark ink!)
      const luma = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;
      if (luma > 58) needsInk[i] = 1;
    } else {
      d[idx + 3] = 0;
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
    const snoutX = hcx + 22 * cY;
    const snoutY = hcy + 6 + 3 * sY;
    const sep = 6.5 * sY + 4.5 * abs(cY);
    return {
      nearNostril: [snoutX - sep * 0.5, snoutY],
      farNostril:  [snoutX + sep * 0.5, snoutY],
      mouthSigh:   [snoutX, snoutY + 12],
      mouth:       [snoutX, snoutY + 10],
      nearEar:     [hcx - 12 * sY - 10 * cY, hcy - 21],
      farEar:      [hcx + 12 * sY + 4 * cY,  hcy - 21],
    };
  }
  const meta = getCellMeta(rig.expression);
  return {
    nearNostril: headPoint(rig, meta.nostrilNear[0], meta.nostrilNear[1]),
    farNostril:  headPoint(rig, meta.nostrilFar[0],  meta.nostrilFar[1]),
    mouthSigh:   headPoint(rig, meta.mouthSigh[0],   meta.mouthSigh[1]),
    mouth:       headPoint(rig, meta.mouth[0],       meta.mouth[1]),
    nearEar:     headPoint(rig, meta.nape[0] + 16,   meta.earY - 4),
    farEar:      headPoint(rig, meta.nape[0] + 50,   meta.earY - 6),
  };
}

export function getHeadLandmark(rig, kind = 'nostril') {
  const lm = getBreathLandmarks(rig);
  if (kind === 'mouth') return lm.mouth;
  if (kind === 'mouthSigh') return lm.mouthSigh;
  if (kind === 'farNostril') return lm.farNostril;
  return lm.nearNostril;
}

function drawHippoFX(c, rig, landmarks, showFx) {
  drawHippoPhysicalFX(c, rig, landmarks, showFx);
  if (rig.earSpin > 0.05) {
    drawEarSpinSpray(c, rig, [landmarks.nearEar, landmarks.farEar], showFx);
  }
}

// Clean, non-overlapping 1:1 anatomical scale comparison (Hippo shifted left to cx=158!)
export function drawScaleComparison(c, mode) {
  if (!mode || mode === 'off') return;
  c.save();
  const gY = GROUND_Y;

  if (mode === 'gorilla' || mode === 'both') {
    const gx = mode === 'both' ? 356 : 386;
    c.fillStyle = 'rgba(112, 255, 223, 0.20)';
    c.strokeStyle = '#70ffdf';
    c.lineWidth = 1;
    poly(c, [
      [gx - 26, gY - 38], [gx - 18, gY - 62], [gx - 4, gY - 68],
      [gx + 14, gY - 58], [gx + 26, gY - 38], [gx + 24, gY],
      [gx + 12, gY], [gx + 10, gY - 26], [gx - 12, gY - 28],
      [gx - 14, gY], [gx - 24, gY],
    ], 'rgba(112, 255, 223, 0.22)');
    c.stroke();
    c.fillStyle = '#70ffdf';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('실버백 X', gx, gY - 82);
    c.fillText('220kg (1/8)', gx, gY - 73);
  }

  if (mode === 'kim' || mode === 'both') {
    const kx = mode === 'both' ? 434 : 408;
    c.fillStyle = 'rgba(255, 202, 101, 0.22)';
    c.strokeStyle = '#ffca65';
    c.lineWidth = 1;
    c.fillRect(kx - 8, gY - 105, 16, 21);
    c.strokeRect(kx - 8.5, gY - 105.5, 17, 22);
    c.fillRect(kx - 10, gY - 83, 20, 36);
    c.strokeRect(kx - 10.5, gY - 83.5, 21, 37);
    c.fillRect(kx - 8, gY - 47, 6, 47);
    c.fillRect(kx + 2, gY - 47, 6, 47);
    c.fillStyle = '#ffdf9a';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('김평균 C', kx, gY - 118);
    c.fillText('174cm·75kg', kx, gY - 109);
  }

  c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  c.fillStyle = 'rgba(255, 255, 255, 0.62)';
  c.font = '7px Consolas, monospace';
  c.textAlign = 'left';
  for (const [cm, lbl] of [[50, '50cm'], [100, '100cm'], [150, '150cm'], [174, '174cm']]) {
    const y = round(gY - cm / 1.65);
    c.beginPath(); c.moveTo(6, y); c.lineTo(18, y); c.stroke();
    c.fillText(lbl, 21, y + 2.5);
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

  for (const leg of rig.legs.filter((l) => l.far)) {
    bone(leg.root, leg.joint, '#4dd8ff');
    bone(leg.joint, leg.ankle, '#4dd8ff');
    bone(leg.ankle, leg.sole, '#4dd8ff');
    dot(leg.root, '#4dd8ff', 2); dot(leg.joint, '#4dd8ff', 2.2);
    dot(leg.sole, leg.planted ? '#38ff8c' : '#ff6b6b', 2.6);
  }

  bone(rig.pelvis, rig.midSpine, '#ff9f43', 2.2);
  bone(rig.midSpine, rig.shoulder, '#ff9f43', 2.2);
  bone(rig.shoulder, rig.neckMid, '#ff9f43', 2.0);
  bone(rig.neckMid, rig.headSocket, '#ff9f43', 2.0);
  for (let i = 0; i < rig.tail.length - 1; i++) bone(rig.tail[i], rig.tail[i + 1], '#ffa502', 1.4);

  for (const leg of rig.legs.filter((l) => !l.far)) {
    bone(leg.root, leg.joint, '#ffe066', 1.9);
    bone(leg.joint, leg.ankle, '#ffe066', 1.9);
    bone(leg.ankle, leg.sole, '#ffe066', 1.6);
    dot(leg.root, '#ffe066', 2.3); dot(leg.joint, '#ffe066', 2.5);
    dot(leg.sole, leg.planted ? '#38ff8c' : '#ff6b6b', 2.8);
  }

  dot(rig.pelvis, '#ff6b6b', 3);
  dot(rig.shoulder, '#ff6b6b', 3);
  dot(rig.headSocket, '#ff4757', 3.4);
  const lm = getBreathLandmarks(rig);
  dot(lm.nearNostril, '#70ffdf', 2.0);
  dot(lm.farNostril,  '#4dd8ff', 1.8);
  dot(lm.mouthSigh,   '#ff9ff3', 2.0);
  c.restore();
}

// Helper: paint body parts in exact 3D Z-sorted order when rig.yaw !== null
function paintTurnBodyToBuf(c, rig) {
  const items = [
    { kind: 'tail', z: rig.depth ? rig.depth.tail : -50 },
    { kind: 'torso', z: 0 },
  ];
  for (let i = 0; i < rig.legs.length; i++) {
    items.push({ kind: 'leg', leg: rig.legs[i], z: rig.legs[i].depthZ ?? (rig.legs[i].far ? -15 : 15) });
  }
  items.sort((a, b) => a.z - b.z);
  for (const it of items) {
    if (it.kind === 'tail') drawTail(c, rig);
    else if (it.kind === 'torso') drawVolumetricTurnTorso(c, rig);
    else drawLegUnionToScratch(c, it.leg, it.z < 0, rig);
  }
}

export function paintHippoEcho(ctx, rig, alpha = 0.20) {
  if (alpha < 0.03) return;
  const hasYaw = rig.yaw !== null && rig.yaw !== undefined;
  const flipLeft = !hasYaw && rig.facing < 0;
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (hasYaw) {
    paintTurnBodyToBuf(bctx, rig);
    drawTurnHeadIntoBuf(bctx, rig);
  } else {
    drawTail(bctx, rig);
    drawOrganicLeg(bctx, rig.legs[0], true, rig);
    drawOrganicLeg(bctx, rig.legs[1], true, rig);
    drawTorsoAndNeck(bctx, rig);
    drawSeamlessNearLeg(bctx, rig.legs[2], rig);
    drawSeamlessNearLeg(bctx, rig.legs[3], rig);
    drawPixelHeadIntoBuf(bctx, rig);
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bufCanvas, 0, 0);
  ctx.restore();
}

export function paintHippo(ctx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const landmarks = getBreathLandmarks(rig);
  const hasYaw = rig.yaw !== null && rig.yaw !== undefined;
  const flipLeft = !hasYaw && rig.facing < 0;

  // 1) Grounded contact AO shadow (morphs elliptically in 3D during yaw turns!)
  if (!rig.water || rig.water.showGroundShadow) {
    ctx.save();
    if (flipLeft) {
      ctx.translate(rig.cx * 2, 0);
      ctx.scale(-1, 1);
    }
    if (hasYaw) {
      const frontness = abs(sin(rig.yaw));
      const shadowRx = mix(92, 54, frontness);
      const shadowRy = mix(6.5, 10.2, frontness);
      oval(ctx, rig.cx + 10 * cos(rig.yaw), GROUND_Y + 0.5, shadowRx, shadowRy, 'rgba(10, 14, 15, 0.36)');
    } else {
      const shadowRx = 92 * (rig.spineScale || 1);
      oval(ctx, rig.cx + 10 * (rig.spineScale || 1), GROUND_Y + 1, shadowRx, 6.5, 'rgba(10, 14, 15, 0.36)');
    }
    for (const leg of rig.legs) {
      const a = clamp(1 - leg.lift / 28) * (leg.far ? 0.28 : 0.48);
      oval(ctx, leg.sole[0], leg.groundY + 0.5, 13, 3.0, `rgba(8, 12, 14, ${a.toFixed(2)})`);
    }
    ctx.restore();
  }

  // 2) Render procedural body + continuous shoulder/nape/brisket onto unified 720x405 pixel buffer
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  if (hasYaw) {
    paintTurnBodyToBuf(bctx, rig);
  } else {
    drawTail(bctx, rig);
    drawOrganicLeg(bctx, rig.legs[0], true, rig);
    drawOrganicLeg(bctx, rig.legs[1], true, rig);
    drawTorsoAndNeck(bctx, rig);
    drawSeamlessNearLeg(bctx, rig.legs[2], rig);
    drawSeamlessNearLeg(bctx, rig.legs[3], rig);
    drawLimbAnatomicalFolds(bctx, rig);
  }

  // Pass A: Subtle 16-bit grain on procedural hide ONLY (no internal seam outline!)
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  quantizeProceduralBody(rig);

  // 3) Composite rear-feathered 2D realistic pixel head (or 33-angle 2.5D turnaround head!) into SAME 720x405 buffer
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (hasYaw) {
    drawTurnHeadIntoBuf(bctx, rig);
  } else {
    drawPixelHeadIntoBuf(bctx, rig);
  }
  drawNostrilFlare(bctx, rig, landmarks);

  // Pass B: Unified crisp binary silhouette + single unbroken 1px #241e1f exterior outline
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  finalizeUnifiedSilhouette(rig);

  // Blit unified 720x405 buffer at exact 1:1 native pixels onto 720x405 stage canvas (exact 2x to 1440x810!)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bufCanvas, 0, 0);
  ctx.restore();

  // 4) FX (ultra-realistic 16-bit twin-nostril breath, deep sigh clouds, mist droplets, Phase 1 FX, dust)
  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  drawHippoFX(ctx, rig, landmarks, showFx);
  ctx.restore();

  // 5) Scale comparison
  if (opts.scaleRef && opts.scaleRef !== 'off') {
    drawScaleComparison(ctx, opts.scaleRef);
  }

  // 6) Bone debug overlay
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
