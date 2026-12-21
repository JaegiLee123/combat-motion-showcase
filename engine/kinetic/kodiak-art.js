import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Kodiak Grizzly Bear (XX Rank · 600 kg · 2.9m Upright) Unified 16-Bit Fur-Sculpted Pixel Renderer
// Combines:
//   1) 2D realistic pixel-art 7-expression head sprite sheet (../art/kodiak-heads.png)
//   2) 100% code-controllable procedural quadruped + 2.9m bipedal-rearing grizzly body:
//      - Iconic elevated muscular shoulder hump with sunlit golden-grizzled mantle
//      - Layered shaggy serrated fur silhouette & 3-tone directional fur-tuft strokes
//      - Seamless fur-ruff head-to-neck fusion matching kodiak-heads.png exact RGB palette
//      - Capsule-union furry 2-Bone IK limbs (0% bowtie holes, 0% knee transparency, 0% ankle V-notches!)
//      - Plantigrade flat bear paws + unmistakable gleaming curved 10cm pale ivory claws
// Rendered in ONE unified 720x405 pixel buffer (1.5x logical -> exact integer 2x upscale to 1440x810)
// with a single unbroken 1px #1c1411 exterior outline (ZERO mixels!).

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './kodiak-rig.js?v=20261221_092647_codex';
import { drawBearTorsoWounds, drawBearLegWounds, drawBearHeadCellWounds, normalizeDamage } from './kodiak-wounds.js?v=20261221_092647_codex';
import { drawKodiakPhysicalFX } from './kodiak-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Palette pixel-sampled DIRECTLY from kodiak-heads.png & kodiak_grizzly_turnaround reference!
const PAL = {
  ink:         '#1c1411',
  inkRgb:      [28, 20, 17],
  furGold:     '#b5885e', // sunlit grizzled shoulder hump & dorsal tip highlights
  furHi:       '#a3754f', // exact kodiak-heads.png sunlit crown q85
  furLit:      '#916442', // exact kodiak-heads.png rear-ruff q90 / crown q50
  furMid:      '#7d5437', // exact kodiak-heads.png rear-ruff q75
  furChestnut: '#65422b', // exact kodiak-heads.png rear-ruff q50
  furDark:     '#4e3322', // exact kodiak-heads.png rear-ruff q25
  furDeep:     '#3b2518', // deep shaggy belly & crease shadow
  furShadow:   '#2b1a11',
  farHi:       '#5e3e29', // recessed warm umber for far limbs (no muddy grey!)
  farMid:      '#482f1f',
  farDark:     '#322015',
  clawHi:      '#efe5cf', // gleaming 10cm pale ivory claws!
  clawMid:     '#c4b496',
  clawDark:    '#382c24',
  padDark:     '#241814',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 56;
const HEAD_ANCHOR_Y = 86;
// Calibrated massive Kodiak Bear head-to-body ratio matching turnaround reference!
const HEAD_DRAW_SCALE = 0.475;

// Per-cell exact anatomical landmarks measured directly on kodiak_heads_grid_qa.png (192x168 cell space)
const CELL_META = {
  normal: { idx: 0, nape: [46, 26], throat: [76, 150], eye: { x: 87, y: 69, w: 11, h: 9 }, nostrilNear: [128, 112], nostrilFar: [141, 110], mouthSigh: [122, 134], mouth: [124, 128] },
  fierce: { idx: 1, nape: [46, 28], throat: [78, 150], eye: { x: 87, y: 67, w: 11, h: 9 }, nostrilNear: [132,  98], nostrilFar: [145,  96], mouthSigh: [124, 128], mouth: [128, 122] },
  roar:   { idx: 2, nape: [42, 26], throat: [74, 152], eye: null,                          nostrilNear: [132,  36], nostrilFar: [145,  34], mouthSigh: [134,  90], mouth: [142,  86] },
  bite:   { idx: 3, nape: [46, 26], throat: [76, 150], eye: null,                          nostrilNear: [140,  74], nostrilFar: [152,  72], mouthSigh: [124, 108], mouth: [130, 108] },
  hurt:   { idx: 4, nape: [44, 34], throat: [76, 150], eye: null,                          nostrilNear: [132, 104], nostrilFar: [144, 102], mouthSigh: [122, 132], mouth: [124, 128] },
  tired:  { idx: 5, nape: [44, 34], throat: [76, 150], eye: { x: 84, y: 78, w: 11, h: 8 }, nostrilNear: [132, 108], nostrilFar: [142, 106], mouthSigh: [122, 134], mouth: [124, 130] },
  front:  { idx: 6, nape: [44, 24], throat: [96, 152], eye: { x: 69, y: 69, w: 10, h: 9 }, nostrilNear: [ 88, 108], nostrilFar: [104, 108], mouthSigh: [ 96, 132], mouth: [ 96, 130] },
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

const TURN_HEAD_COUNT = 33;
let cleanHeadSheet = null;
let headSheetReady = false;
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

// Build seamless fur-feathered attachment head sheet once on load:
// Softly feathers ONLY the rear-left neck-ruff attachment zone (and lower ruff underside) so the shaggy
// fur melts organically into the procedural neck mane underneath, keeping ears, eyes, glossy wet nose,
// ivory fangs, and exterior cheek fur 100% razor-sharp!
function buildSeamlessBearHeadSheet(srcImg) {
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
    const isFront = meta.idx === 6;

    const xL = new Int16Array(H).fill(W);
    const yBot = new Int16Array(W).fill(-1);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] > 20) {
          if (x < xL[y]) xL[y] = x;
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
        if (!isFront) {
          // Profile cells: feather rear-left neck ruff below the left ear (y > 46, dLeft < 24px)
          const dLeft = x - xL[y];
          if (y > 46 && dLeft < 24) {
            const yIn = smooth(clamp((y - 46) / 14, 0, 1));
            // Strip dark exterior border along rear attachment ONLY
            const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
            if (dLeft <= 3 && lum < 44) {
              factor = 0;
            } else {
              // Slightly jagged fur-lock feather edge!
              const jag = sin(y * 0.55) * 2.5;
              const tL = smooth(clamp((dLeft - 3 + jag) / 18, 0, 1));
              factor = min(factor, mix(1, tL, yIn));
            }
          }
          // Softly blend bottom-left throat ruff into chest mane (keep muzzle/chin crisp!)
          if (y > 128 && x < 92 && yBot[x] > 136) {
            const dBot = yBot[x] - y;
            const xIn = smooth(clamp((92 - x) / 28, 0, 1));
            const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
            if (dBot <= 2 && lum < 44) factor = min(factor, mix(1, 0, xIn));
            else factor = min(factor, mix(1, smooth(clamp((dBot - 2) / 12, 0, 1)), xIn * 0.85));
          }
        } else {
          // Dead-front cell: softly blend ONLY bottom neck beard fringe (y > 138)
          if (y > 138 && yBot[x] > 144) {
            const dBot = yBot[x] - y;
            factor = min(factor, mix(1, smooth(clamp((dBot - 1) / 10, 0, 1)), 0.72));
          }
        }

        d[i + 3] = round(a * factor);
      }
    }
    g.putImageData(imgData, ox, 0);
  }
  return c;
}

// Subtle bottom-beard feathering for 33-angle 2.5D turnaround strip so the rotating bear skull
// melts cleanly onto the 3D shaggy chest collar while preserving crisp ears, cheek ruff & wet nose!
function buildSeamlessBearTurnSheet(srcImg) {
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
    const yBot = new Int16Array(W).fill(-1);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] > 20 && y > yBot[x]) yBot[x] = y;
      }
    }
    for (let y = 140; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (yBot[x] < 146) continue;
        const i = (y * W + x) * 4;
        const a = d[i + 3];
        if (a === 0) continue;
        const dBot = yBot[x] - y;
        if (dBot < 10) {
          const factor = smooth(clamp((dBot - 1) / 9, 0, 1));
          d[i + 3] = round(a * mix(1, factor, 0.72));
        }
      }
    }
    g.putImageData(imgData, ox, 0);
  }
  return c;
}

const headReady = new Promise((resolve) => {
  const img = new Image();
  img.onload = () => {
    cleanHeadSheet = buildSeamlessBearHeadSheet(img);
    headSheetReady = true;
    resolve(cleanHeadSheet);
  };
  img.onerror = () => { headSheetReady = false; resolve(null); };
  img.src = new URL('../art/kodiak-heads.png', import.meta.url).href;
});

const turnReady = new Promise((resolve) => {
  const img = new Image();
  img.onload = () => {
    cleanTurnHeadSheet = buildSeamlessBearTurnSheet(img);
    turnHeadSheetReady = true;
    resolve(cleanTurnHeadSheet);
  };
  img.onerror = () => { turnHeadSheetReady = false; resolve(null); };
  img.src = new URL('../art/kodiak-head-turn.png', import.meta.url).href;
});

export const ready = Promise.all([headReady, turnReady]);

const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W;
bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d', { willReadFrequently: true });

const torsoCanvas = document.createElement('canvas');
torsoCanvas.width = BUF_W;
torsoCanvas.height = BUF_H;
const tctx = torsoCanvas.getContext('2d');

const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W;
legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d');

const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W;
headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

function getCellMeta(expr) {
  return CELL_META[expr] || CELL_META.normal;
}

function headPoint(rig, srcX, srcY) {
  const ax = rig.expression === 'front' ? 96 : HEAD_ANCHOR_X;
  const lx = (srcX - ax) * HEAD_DRAW_SCALE;
  const ly = (srcY - HEAD_ANCHOR_Y) * HEAD_DRAW_SCALE;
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

function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// Draw one fine curved 16-bit fur strand (replaces chunky wedges with genuine layered grizzly hair!)
function drawFurStrand(c, x, y, ang, len, lw, strokeStyle, curve = 0.18) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const mx = x + dx * len * 0.52 + nx * len * curve;
  const my = y + dy * len * 0.52 + ny * len * curve;
  const ex = x + dx * len, ey = y + dy * len;
  c.strokeStyle = strokeStyle;
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mx, my, ex, ey);
  c.stroke();
}

// Draw one soft shaggy edge-fur lock (pointing smoothly OUTWARD along coat flow — NEVER flat-topped inward!)
function drawEdgeFurLock(c, x, y, ang, len, halfW, fill) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  // Base buried slightly inward (-2px) so there is NEVER a floating step or flat cap!
  const bx = x - dx * 2.2, by = y - dy * 2.2;
  c.beginPath();
  c.moveTo(bx - nx * halfW, by - ny * halfW);
  c.quadraticCurveTo(x + dx * len * 0.45 - nx * halfW * 0.4, y + dy * len * 0.45 - ny * halfW * 0.4, x + dx * len, y + dy * len);
  c.quadraticCurveTo(x + dx * len * 0.45 + nx * halfW * 0.4, y + dy * len * 0.45 + ny * halfW * 0.4, bx + nx * halfW, by + ny * halfW);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// Helper: draw curved 10cm pale ivory grizzly bear claw (crisp tapered sickle blade!)
function drawCurvedClaw(c, bx, by, ang, len, thick, far, bendSign = 1) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy * bendSign, ny = dx * bendSign;
  const midX = bx + dx * len * 0.56 - nx * thick * 0.30;
  const midY = by + dy * len * 0.56 - ny * thick * 0.30;
  const tipX = bx + dx * len + nx * thick * 0.45;
  const tipY = by + dy * len + ny * thick * 0.45;

  c.beginPath();
  c.moveTo(bx - nx * (thick * 0.68), by - ny * (thick * 0.68));
  c.quadraticCurveTo(midX - nx * thick * 0.60, midY - ny * thick * 0.60, tipX, tipY);
  c.quadraticCurveTo(midX + nx * thick * 0.40, midY + ny * thick * 0.40, bx + nx * (thick * 0.58), by + ny * (thick * 0.58));
  c.closePath();
  c.fillStyle = PAL.clawDark;
  c.fill();

  c.beginPath();
  c.moveTo(bx - nx * (thick * 0.40), by - ny * (thick * 0.40));
  c.quadraticCurveTo(midX - nx * thick * 0.34, midY - ny * thick * 0.34, tipX - dx * 0.5, tipY - dy * 0.5);
  c.quadraticCurveTo(midX + nx * thick * 0.14, midY + ny * thick * 0.14, bx + nx * (thick * 0.30), by + ny * (thick * 0.30));
  c.closePath();
  c.fillStyle = far ? PAL.clawMid : PAL.clawHi;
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

// Capsule-Union Shaggy Kodiak Bear Leg Renderer + Continuous Ankle-to-Paw Hull + 10cm Curved Ivory Claws!
// Supports BOTH grounded quadruped pillars AND raised bipedal swiping clawed forelimbs seamlessly!
function drawBearLegToScratch(targetCtx, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;
  const hasYaw = !!(rig && rig.yaw !== null && rig.yaw !== undefined);
  const footDir = hasYaw ? cos(rig.yaw) : 1;

  const cHi    = far ? PAL.farHi   : PAL.furLit;
  const cMid   = far ? PAL.farMid  : PAL.furMid;
  const cDark  = far ? PAL.farDark : PAL.furDark;
  const cDeep  = far ? PAL.farDark : PAL.furDeep;

  const clampG = (pt) => [pt[0], min(leg.groundY, pt[1])];

  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const unx = uy, uny = -ux;

  const lDx = ax - jx, lDy = ay - jy;
  const lLen = hypot(lDx, lDy) || 1;
  const lx = lDx / lLen, ly = lDy / lLen;
  const lnx = ly, lny = -lx;

  // Massive chunky shaggy Kodiak muscular limbs (true 600kg furry bear pillars, zero skinny dog legs!)
  const rTop = leg.hind ? 20.0 : 19.2;
  const rJnt = leg.hind ? 13.8 : 13.6;
  const rAnk = leg.hind ? 10.6 : 11.2;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  const fillTaperSeg = (p0, p1, nx, ny, r0, r1) => {
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;
    const rm = (r0 + r1) * 0.53;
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

  // 1) Solid union silhouette: shoulder/hip socket dome + upper limb + elbow/knee disc + lower limb + soft rear fur feathering
  lctx.save();
  if (prone > 0.30) {
    lctx.beginPath();
    lctx.rect(0, 0, LOGICAL_W, leg.groundY);
    lctx.clip();
  }
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.ellipse(rx - ux * 2, ry - uy * 2, rTop, rTop * 0.90, atan2(uy, ux), 0, PI * 2);
  lctx.fill();

  fillTaperSeg([rx, ry], [jx, jy], unx, uny, rTop, rJnt);

  // Subtle organic downward fur feathering along back of upper arm/elbow & thigh (suppressed when prone on dirt!)
  const uAng = atan2(uy, ux);
  if (prone < 0.35) {
    for (let t = 0; t < 4; t++) {
      const u = 0.24 + t * 0.22;
      const fx = mix(rx, jx, u) - rJnt * 0.72;
      const fy = mix(ry, jy, u) + 2;
      drawEdgeFurLock(lctx, fx, fy, PI * 0.62 + t * 0.05, 5.2 + (t % 2) * 1.4, 3.6, cMid);
    }
  }

  const jointClipY = (biped > 0.35 && !leg.hind) ? LOGICAL_H : (prone > 0.42 ? leg.groundY : min(leg.groundY, sy - 0.5));
  lctx.save();
  lctx.beginPath(); lctx.rect(0, 0, LOGICAL_W, jointClipY); lctx.clip();
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.arc(jx, min(jointClipY - 1.5, jy), rJnt * 1.04, 0, PI * 2);
  lctx.fill();
  lctx.restore();

  fillTaperSeg([jx, jy], [ax, ay], lnx, lny, rJnt * 0.98, rAnk);

  const lAng = atan2(ly, lx);
  if (prone < 0.35) {
    for (let t = 0; t < 3; t++) {
      const u = 0.24 + t * 0.24;
      drawEdgeFurLock(lctx, mix(jx, ax, u) - rAnk * 0.76, mix(jy, ay, u), PI * 0.65, 4.0, 2.8, cMid);
    }
  }
  lctx.restore();

  // Rounded wrist/ankle cushion disc (clamped cleanly above lifted sole[1] AND ground -> ZERO bottom bulge!)
  const ankleClipY = (biped > 0.35 && !leg.hind) ? LOGICAL_H : (prone > 0.42 ? leg.groundY : min(leg.groundY, sy - 0.5));
  lctx.save();
  lctx.beginPath(); lctx.rect(0, 0, LOGICAL_W, ankleClipY); lctx.clip();
  lctx.fillStyle = cMid;
  lctx.beginPath();
  lctx.arc(ax, min(ankleClipY - 1.5, ay), rAnk * 1.02, 0, PI * 2);
  lctx.fill();
  lctx.restore();

  // Continuous ankle-to-paw hull (raised swiping paw OR prone ground-folded paw OR grounded 3D-oriented plantigrade bear paw!)
  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.35) * 0.5;
    const pcx = ax + cos(pawAng) * 8.0;
    const pcy = ay + sin(pawAng) * 8.0;
    oval(lctx, pcx, pcy, 12.2, 9.2, cMid, pawAng);
    lctx.beginPath();
    lctx.arc(ax, ay, rAnk, 0, PI * 2);
    lctx.fill();
  } else if (prone > 0.42) {
    // Collapsed prone resting bear paw: broad clearly visible resting bear paw lying flush ON mossy earth!
    const dir = leg.hind ? 1 : 1; // Hind leg folds forward-under flank, front forearm stretches forward!
    const pawLen = leg.hind ? 13.5 : 15.5;
    const tipX = ax + dir * pawLen * 0.68;
    const padY = min(leg.groundY - 3.4, ay + 1.5);
    lctx.save();
    lctx.beginPath();
    lctx.rect(0, 0, LOGICAL_W, leg.groundY);
    lctx.clip();
    lctx.fillStyle = cMid;
    lctx.beginPath();
    lctx.ellipse((ax + tipX) * 0.5, padY, pawLen, 6.4, 0, 0, PI * 2);
    lctx.fill();
    lctx.restore();
  } else {
    const dirSign = footDir >= 0 ? 1 : -1;
    const rot = leg.planted ? 0 : leg.toePitch * dirSign;
    const cs = cos(rot), sn = sin(rot);
    const ft = (fx, fy) => {
      const px = sx + fx * cs - fy * sn;
      const py = sy + fx * sn + fy * cs;
      return leg.planted ? clampG([px, py]) : [px, py];
    };
    const shX = mix(jx, ax, 0.56), shY = mix(jy, ay, 0.56);
    const rSh = mix(rJnt * 0.98, rAnk, 0.56);
    const eA = [shX + lnx * rSh, shY + lny * rSh];
    const eB = [shX - lnx * rSh, shY - lny * rSh];
    const shinL = eA[0] <= eB[0] ? eA : eB;
    const shinR = eA[0] <= eB[0] ? eB : eA;

    const baseF = leg.hind ? 14.5 : 15.0;
    const baseB = leg.hind ? 13.2 : 10.8;
    const frontHalf = leg.hind ? 12.6 : 12.2;
    const fFront = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseF, footDir) : mix(frontHalf, baseB, -footDir)) : baseF;
    const fBack  = -(hasYaw ? (footDir >= 0 ? mix(frontHalf, baseB, footDir) : mix(frontHalf, baseF, -footDir)) : baseB);
    const footFrontTop = ft(fFront - 1.2, -5.0);
    const footFrontBot = ft(fFront, -0.3);
    const footBackBot  = ft(fBack, -0.3);
    const footBackTop  = ft(fBack - 0.2, -4.6);

    lctx.beginPath();
    lctx.moveTo(shinL[0], shinL[1]);
    lctx.lineTo(shinR[0], shinR[1]);
    lctx.quadraticCurveTo(mix(shinR[0], footFrontTop[0], 0.55) + 1.0, mix(shinR[1], footFrontTop[1], 0.55), footFrontTop[0], footFrontTop[1]);
    lctx.lineTo(footFrontBot[0], footFrontBot[1]);
    lctx.lineTo(ft(fFront * 0.55, 0.2)[0], ft(fFront * 0.55, 0.2)[1]);
    lctx.lineTo(ft(fBack * 0.55, 0.2)[0], ft(fBack * 0.55, 0.2)[1]);
    lctx.lineTo(footBackBot[0], footBackBot[1]);
    lctx.lineTo(footBackTop[0], footBackTop[1]);
    lctx.quadraticCurveTo(mix(shinL[0], footBackTop[0], 0.55) - 1.0, mix(shinL[1], footBackTop[1], 0.55), shinL[0], shinL[1]);
    lctx.closePath();
    lctx.fillStyle = cMid;
    lctx.fill();
  }

  // 2) Shade strictly INSIDE the unified shaggy leg silhouette via source-atop!
  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';

  const minX = min(rx, jx, ax, sx) - 28;
  const maxX = max(rx, jx, ax, sx) + 28;
  const minY = min(ry, jy, ay) - 26;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 18, midY + 2, midX + 18, midY - 2);
  cylG.addColorStop(0.00, cDeep);
  cylG.addColorStop(0.24, cDark);
  cylG.addColorStop(0.62, cMid);
  cylG.addColorStop(0.86, cHi);
  cylG.addColorStop(1.00, cMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, (leg.groundY - minY) + 24);

  // Fine dense directional 16-bit hair strands flowing down the muscular limbs (ZERO polka dots!)
  lctx.lineCap = 'round';
  const paintLimbHair = (p0, p1, segAng, count, seedBase) => {
    for (let i = 0; i < count; i++) {
      const t = (i + 0.35) / count;
      const lat = (hash01(seedBase + i * 13.7) - 0.5) * 24;
      const fx = mix(p0[0], p1[0], t) + cos(segAng + PI * 0.5) * lat;
      const fy = mix(p0[1], p1[1], t) + sin(segAng + PI * 0.5) * lat;
      const isLit = lat < 1.5 && !far;
      const col = isLit
        ? (i % 3 === 0 ? 'rgba(182, 136, 94, 0.58)' : 'rgba(148, 102, 66, 0.54)')
        : (i % 2 === 0 ? 'rgba(42, 25, 16, 0.58)' : 'rgba(68, 44, 29, 0.52)');
      drawFurStrand(lctx, fx, fy, segAng + (hash01(seedBase + i * 7.1) - 0.5) * 0.22, 6.2 + (i % 3) * 1.4, 1.15, col, 0.12);
    }
  };
  paintLimbHair([rx, ry], [jx, jy], uAng, 34, leg.hind ? 11 : 41);
  paintLimbHair([jx, jy], [ax, ay], lAng, 26, leg.hind ? 71 : 101);

  // Dark chocolate-espresso lower ankles & paws shaded STRICTLY ALONG BONE AXIS (jx,jy -> ax,ay)!
  // Eliminates horizontal screen-space dark stripe when arms raise in 02 rear_roar or 05 paw_swipe!
  const pawTipX = biped > 0.35 ? ax + lx * 14 : sx;
  const pawTipY = biped > 0.35 ? ay + ly * 14 : sy + 4;
  const pawShade = lctx.createLinearGradient(jx, jy, pawTipX, pawTipY);
  pawShade.addColorStop(0.00, 'rgba(34, 20, 14, 0)');
  pawShade.addColorStop(0.45, 'rgba(34, 20, 14, 0.14)');
  pawShade.addColorStop(0.78, 'rgba(28, 17, 12, 0.46)');
  pawShade.addColorStop(1.00, 'rgba(20, 12, 9, 0.66)');
  lctx.fillStyle = pawShade;
  lctx.fillRect(minX - 6, minY - 6, (maxX - minX) + 12, (max(leg.groundY, ay, sy) - minY) + 32);

  if (biped <= 0.35) {
    // Crisp dark vertical toe-creases defining 4 chunky rounded furry bear toes (true 2.5D yaw-aware!)
    const dirSign = footDir >= 0 ? 1 : -1;
    lctx.strokeStyle = 'rgba(24, 15, 11, 0.75)';
    lctx.lineWidth = 1.05;
    if (hasYaw && abs(footDir) < 0.50) {
      for (const tx of [-4.2, 0.0, 4.2]) {
        lctx.beginPath();
        lctx.moveTo(sx + tx, sy - 4.8);
        lctx.lineTo(sx + tx * 1.06, sy - 0.5);
        lctx.stroke();
      }
    } else {
      for (const tx of [2.5, 6.5, 10.5]) {
        lctx.beginPath();
        lctx.moveTo(sx + tx * dirSign, sy - 4.8);
        lctx.lineTo(sx + (tx + 1.2) * dirSign, sy - 0.5);
        lctx.stroke();
      }
    }
  }

  if (!far) {
    // Harmonize upper near-limb fur tone ALONG THE ACTUAL UPPER BONE AXIS (root -> joint)
    // so shoulder/thigh matches torso coat smoothly at EVERY 360° angle (quadruped, rear, swipe)!
    const tmX0 = rx - ux * 12, tmY0 = ry - uy * 12;
    const tmX1 = rx + ux * (uLen * 0.78), tmY1 = ry + uy * (uLen * 0.78);
    const topMatch = lctx.createLinearGradient(tmX0, tmY0, tmX1, tmY1);
    topMatch.addColorStop(0.00, 'rgba(112, 74, 48, 0.88)');
    topMatch.addColorStop(0.50, 'rgba(98, 64, 42, 0.50)');
    topMatch.addColorStop(0.84, 'rgba(86, 56, 36, 0.16)');
    topMatch.addColorStop(1.00, 'rgba(86, 56, 36, 0)');
    lctx.fillStyle = topMatch;
    lctx.fillRect(minX - 6, minY - 6, (maxX - minX) + 12, (max(leg.groundY, ay, sy) - minY) + 32);
  } else {
    const usX0 = rx - ux * 6, usY0 = ry - uy * 6;
    const usX1 = jx + ux * 8, usY1 = jy + uy * 8;
    const underShadow = lctx.createLinearGradient(usX0, usY0, usX1, usY1);
    underShadow.addColorStop(0.00, 'rgba(24, 14, 10, 0.76)');
    underShadow.addColorStop(0.60, 'rgba(28, 17, 12, 0.34)');
    underShadow.addColorStop(1.00, 'rgba(28, 17, 12, 0)');
    lctx.fillStyle = underShadow;
    lctx.fillRect(minX - 6, minY - 6, (maxX - minX) + 12, (max(leg.groundY, ay, sy) - minY) + 32);
  }

  if (rig) drawBearLegWounds(lctx, leg, rig, far);
  lctx.restore();

  // 3) Draw 4 CLEARLY SEPARATED gleaming curved pale-ivory bear claws!
  if (biped > 0.35 && !leg.hind) {
    // Raised bipedal front paw: 4 splayed sickle-curved 10cm ivory claws!
    const pawAng = lAng + (leg.clawAng || 0.35) * 0.5;
    const pcx = ax + cos(pawAng) * 12.2;
    const pcy = ay + sin(pawAng) * 12.2;
    const perpX = -sin(pawAng), perpY = cos(pawAng);
    const spread = leg.clawSpread || 1;
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * 3.8 * spread;
      const bx = pcx + perpX * off - cos(pawAng) * abs(k - 1.5) * 1.1;
      const by = pcy + perpY * off - sin(pawAng) * abs(k - 1.5) * 1.1;
      drawCurvedClaw(lctx, bx, by, pawAng + 0.24 + (k - 1.5) * 0.14, 9.6 - abs(k - 1.5) * 0.5, 2.0, far);
    }
  } else if (prone > 0.42) {
    // Prone collapsed paws: clearly visible front & hind resting ivory claws clipped strictly ABOVE groundY!
    lctx.save();
    lctx.beginPath();
    lctx.rect(0, 0, LOGICAL_W, leg.groundY - 0.5);
    lctx.clip();
    const py = min(leg.groundY - 2.6, ay + 0.8);
    const cOff = leg.hind ? 10.5 : 13.5;
    const cLen = leg.hind ? 5.2 : 7.0;
    for (let k = 0; k < 4; k++) {
      drawCurvedClaw(lctx, ax + cOff + k * 2.2, py - 1.2 - k * 0.3, 0.06 + k * 0.03, cLen, leg.hind ? 1.35 : 1.7, far);
    }
    // Crisp dark top-edge contact crease so folded resting thigh/forearm reads DISTINCTLY over flank fur!
    if (!far) {
      lctx.strokeStyle = 'rgba(28, 17, 11, 0.72)';
      lctx.lineWidth = 1.65;
      lctx.lineCap = 'round';
      lctx.beginPath();
      lctx.moveTo(mix(rx, jx, 0.18), mix(ry, jy, 0.18) - rJnt * 0.65);
      lctx.quadraticCurveTo(jx, jy - rJnt * 0.82, mix(jx, ax, 0.72), mix(jy, ay, 0.72) - rAnk * 0.65);
      lctx.stroke();
      lctx.strokeStyle = 'rgba(182, 136, 94, 0.52)';
      lctx.lineWidth = 1.1;
      lctx.beginPath();
      lctx.moveTo(mix(rx, jx, 0.24), mix(ry, jy, 0.24) - rJnt * 0.50);
      lctx.quadraticCurveTo(jx, jy - rJnt * 0.66, mix(jx, ax, 0.68), mix(jy, ay, 0.68) - rAnk * 0.50);
      lctx.stroke();
    }
    lctx.restore();
  } else if (hasYaw && abs(footDir) < 0.55) {
    // Front-facing 3D turn paw: 4 symmetrical forward-pointing ivory claws cleanly across the broad front pad!
    const py = min(leg.groundY - 1.0, sy - 2.2);
    const xs = [-8.0, -3.0, 2.5, 7.5];
    for (let k = 0; k < 4; k++) {
      drawCurvedClaw(lctx, sx + xs[k], py, PI * 0.5 + (k - 1.5) * 0.12, leg.hind ? 4.4 : 5.6, leg.hind ? 1.4 : 1.75, far, k < 2 ? -1 : 1);
    }
  } else {
    // Grounded broad bear paw (mirrors cleanly for yaw > 90 deg, claws always hook downward toward earth!)
    const dirSign = footDir >= 0 ? 1 : -1;
    const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.24) * dirSign;
    const cs = cos(rot), sn = sin(rot);
    const ft = (fx, fy) => [sx + (fx * dirSign) * cs - fy * sn, sy + (fx * dirSign) * sn + fy * cs];
    const clawSpecs = leg.hind
      ? [[4.5, -2.0, 4.6, 0.36], [8.5, -2.1, 5.2, 0.32], [12.0, -2.2, 5.5, 0.28], [14.4, -2.5, 4.8, 0.24]]
      : [[3.5, -2.4, 6.2, 0.36], [7.8, -2.6, 7.6, 0.30], [11.8, -2.8, 8.2, 0.24], [14.8, -3.1, 7.2, 0.20]];
    for (const [fx, fy, cLen, cAng] of clawSpecs) {
      const [bx, by] = ft(fx, fy);
      const ang = dirSign >= 0 ? (rot + cAng) : (PI - (rot + cAng));
      drawCurvedClaw(lctx, bx, by, ang, cLen, leg.hind ? 1.45 : 1.85, far, dirSign);
    }
  }

  // 4) For FOREGROUND near-legs ONLY: TRUE BONE-AXIS SOCKET DISSOLVE along root -> joint!
  // When prone, keep dissolve gentle (only upper hip/shoulder socket) so the folded resting legs remain 100% visible!
  if (!far) {
    lctx.save();
    lctx.globalCompositeOperation = 'destination-out';
    const d0x = rx - ux * 10, d0y = ry - uy * 10;
    const dissolveSpan = mix(0.62, 0.34, prone);
    const d1x = rx + ux * (uLen * dissolveSpan), d1y = ry + uy * (uLen * dissolveSpan);
    const sockFade = lctx.createLinearGradient(d0x, d0y, d1x, d1y);
    sockFade.addColorStop(0.00, `rgba(0, 0, 0, ${mix(1.00, 0.72, prone).toFixed(2)})`);
    sockFade.addColorStop(0.28, `rgba(0, 0, 0, ${mix(0.86, 0.42, prone).toFixed(2)})`);
    sockFade.addColorStop(0.58, `rgba(0, 0, 0, ${mix(0.42, 0.14, prone).toFixed(2)})`);
    sockFade.addColorStop(0.84, `rgba(0, 0, 0, ${mix(0.10, 0.02, prone).toFixed(2)})`);
    sockFade.addColorStop(1.00, 'rgba(0, 0, 0, 0.00)');
    lctx.fillStyle = sockFade;
    lctx.fillRect(minX - 10, minY - 14, (maxX - minX) + 20, (max(leg.groundY, ay, sy) - minY) + 38);

    // Subtle feathered edge softener strictly around the upper root dome sides so limb melts into torso fur
    for (const side of [-1, 1]) {
      const ex = rx + ux * (uLen * 0.34) + unx * (side * rTop * 0.92);
      const ey = ry + uy * (uLen * 0.34) + uny * (side * rTop * 0.92);
      const sg = lctx.createRadialGradient(ex, ey, 1, ex, ey, 10.5);
      sg.addColorStop(0.0, 'rgba(0, 0, 0, 0.52)');
      sg.addColorStop(0.6, 'rgba(0, 0, 0, 0.16)');
      sg.addColorStop(1.0, 'rgba(0, 0, 0, 0.00)');
      lctx.fillStyle = sg;
      lctx.beginPath(); lctx.arc(ex, ey, 10.5, 0, PI * 2); lctx.fill();
    }
    lctx.restore();
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// Drape shaggy torso/flank coat fur strands smoothly OVER the upper near-leg insertions along bone direction!
function drawLegSocketFurBridge(c, rig) {
  const nearHind = rig.legs[2];
  const nearFront = rig.legs[3];
  c.save();
  c.lineCap = 'round';
  for (const leg of [nearHind, nearFront]) {
    const [rx, ry] = leg.root;
    const [jx, jy] = leg.joint;
    const dx = jx - rx, dy = jy - ry;
    const len = hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const baseAng = atan2(uy, ux);
    for (let i = 0; i < 18; i++) {
      const spread = ((i / 17) - 0.5) * 28;
      const along = 0.12 + hash01(i * 11.7 + (leg.hind ? 3 : 9)) * 0.34;
      const sx = rx + ux * (len * along) + nx * spread;
      const sy = ry + uy * (len * along) + ny * spread;
      const col = i % 3 === 0
        ? 'rgba(54, 33, 21, 0.52)'
        : (i % 3 === 1 ? 'rgba(108, 70, 46, 0.62)' : 'rgba(136, 92, 60, 0.50)');
      drawFurStrand(c, sx, sy, baseAng + (hash01(i * 7.3) - 0.5) * 0.24, 7.2 + (i % 3) * 1.8, 1.25, col, 0.12);
    }
  }
  c.restore();
}

function drawBearTail(c, rig) {
  const [b, t] = rig.tail;
  oval(c, (b[0] + t[0]) * 0.5, (b[1] + t[1]) * 0.5, 5.8, 4.8, PAL.furDark, atan2(t[1] - b[1], t[0] - b[0]));
}

// Draw ONE unified lush shaggy Kodiak Bear torso + iconic elevated muscular shoulder hump + thick neck ruff +
// bipedal expanded muscular chest — rendered with dense 1px directional 16-bit hair strands (ZERO flat spikes or polka dots!)
function drawBearTorsoAndNeck(c, rig) {
  const { P, ang } = trunkFrame(rig);
  const meta = getCellMeta(rig.expression);
  const r = rig.rear || 0;
  const arch = rig.arch * 5.0;
  const swell = rig.breath * 2.2;
  const sag = rig.bellyLag * 1.0;

  const napePt   = headPoint(rig, meta.nape[0], meta.nape[1]);
  const napeIn   = headPoint(rig, meta.nape[0] + 24, meta.nape[1] + 16);
  const throatIn = headPoint(rig, meta.throat[0] + 14, meta.throat[1] - 20);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 2);

  // Smooth massive elevated Kodiak shoulder hump flowing seamlessly into the head crown (zero neck dip!)
  const humpPeak = P(0.76, -42 - arch * 0.45 + r * 6);
  const napeMid = [
    mix(humpPeak[0], napePt[0], 0.50),
    mix(humpPeak[1], napePt[1], 0.44) - 3.0,
  ];
  const chestFront = P(0.96, 33 + swell * 0.6 + r * 8);
  const brisketPt = [
    mix(chestFront[0], throatPt[0], 0.50),
    mix(chestFront[1], throatPt[1], 0.52) + 3.0,
  ];

  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];
  const outlinePts = [
    P(-0.33,   6),
    P(-0.29, -15),
    P(-0.12, -29),
    P( 0.14, -34 - arch * 0.4),
    P( 0.44, -36 - arch * 0.7),
    humpPeak,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P( 0.68,  38 + sag * 0.8 + swell * 0.9 + r * 7)),
    clampG(P( 0.38,  37 + sag * 1.0 + swell * 0.8 + r * 5)),
    clampG(P( 0.12,  32 + sag * 0.6 + r * 4)),
    clampG(P(-0.10,  28 + r * 3)),
    clampG(P(-0.27,  21)),
  ];

  const traceSmooth = (pts) => {
    c.beginPath();
    const last = pts[pts.length - 1];
    c.moveTo((pts[0][0] + last[0]) * 0.5, (pts[0][1] + last[1]) * 0.5);
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i], nxt = pts[(i + 1) % pts.length];
      c.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
    }
    c.closePath();
  };

  c.save();
  traceSmooth(outlinePts);
  c.fillStyle = PAL.furChestnut;
  c.fill();

  // Organic hanging shaggy belly & throat-mane fringe (fades cleanly when prone so belly rests flat on earth!)
  const fringeVis = clamp(1 - (rig.prone || 0) * 2.8, 0, 1);
  if (fringeVis > 0.15) {
    for (let i = 0; i < 11; i++) {
      const u = -0.02 + i * 0.095;
      const v = (u > 0.28 && u < 0.78) ? 35 : 30;
      const pt = clampG(P(u, v + sag * 0.5 + r * 4));
      drawEdgeFurLock(c, pt[0], pt[1] - 1, PI * 0.56 + (i % 2 ? 0.12 : -0.08) - r * 0.35, (5.2 + (i % 3) * 1.1) * fringeVis, 3.8, PAL.furDark);
    }
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const bx = mix(throatPt[0], chestFront[0], t);
      const by = mix(throatPt[1], chestFront[1], t);
      drawEdgeFurLock(c, bx, by, PI * 0.46 + t * 0.14, 5.0 * fringeVis, 3.6, PAL.furChestnut);
    }
  }

  // Shade strictly INSIDE the plush silhouette
  traceSmooth(outlinePts);
  c.clip();

  // 1) Rich multi-tone sunlit grizzled chestnut -> deep chocolate-umber belly fur ramp
  const topPt = P(0.50, -45);
  const botPt = P(0.50, 44);
  const cyl = c.createLinearGradient(topPt[0], topPt[1], botPt[0], botPt[1]);
  cyl.addColorStop(0.00, PAL.furGold);
  cyl.addColorStop(0.18, PAL.furHi);
  cyl.addColorStop(0.42, PAL.furLit);
  cyl.addColorStop(0.64, PAL.furMid);
  cyl.addColorStop(0.80, PAL.furChestnut);
  cyl.addColorStop(0.92, PAL.furDark);
  cyl.addColorStop(1.00, PAL.furDeep);
  c.fillStyle = cyl;
  c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  const softShade = (pt, rx, ry, rr, gg, bb, a, rot = 0) => {
    c.save();
    c.translate(pt[0], pt[1]);
    c.rotate(rot);
    c.scale(1, ry / max(0.5, rx));
    const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    rg.addColorStop(0.0, `rgba(${rr},${gg},${bb},${a.toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(${rr},${gg},${bb},${(a * 0.55).toFixed(3)})`);
    rg.addColorStop(1.0, `rgba(${rr},${gg},${bb},0)`);
    c.fillStyle = rg;
    c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
    c.restore();
  };

  // 2) Sunlit golden-grizzled shoulder hump crown & upper back mantle!
  softShade(P(0.74, -24), 38, 22, 188, 144, 100, 0.56 + rig.wetness * 0.16, ang + 0.10);
  softShade(P(0.22, -22), 34, 18, 176, 132, 90, 0.40, ang - 0.06);
  // Deep umber shadow hollow behind massive shoulder blade & under belly
  softShade(P(0.46,  12), 28, 22,  46,  28, 18, 0.38, ang);
  softShade(P(0.32,  34), 60, 20,  32,  18, 12, 0.58, ang);

  // 3) Seamless neck-ruff color harmonization directly matching kodiak-heads.png rear-ruff RGB!
  const [shx, shy] = rig.shoulder;
  const [hx, hy] = rig.headSocket;
  const collarCx = mix(shx + 6, hx + 4, 0.58);
  softShade([collarCx, napePt[1] + 10],  42, 24, 145, 100, 66, 0.58, 0.1);
  softShade([collarCx, hy + 4],          46, 30, 125,  84, 55, 0.54, 0.0);
  softShade([collarCx, throatPt[1] - 4], 40, 22,  78,  51, 34, 0.64, 0.0);

  // 4) Bipedal muscular pectoral chest & shaggy sternum shadow when standing upright (rear > 0.12)!
  if (r > 0.12) {
    softShade(P(0.82, 16), 26, 18, 156, 110, 74, 0.46 * r, ang + 0.3);
    softShade(P(0.66, 28), 24, 15,  38,  22, 14, 0.46 * r, ang);
  }

  // 5) DENSE LAYERED 16-BIT FINE DIRECTIONAL HAIR STRANDS (authentic shaggy grizzly fur texture!)
  c.lineCap = 'round';
  // Stratum A: 110 dark-umber shadow fur separation lines flowing down-back across ribs & lower coat
  for (let i = 0; i < 110; i++) {
    const u = -0.26 + hash01(i * 17.3 + 1) * 1.24;
    const v = -12 + hash01(i * 29.1 + 3) * 52;
    const pt = P(u, v);
    const furAng = ang + PI * 0.66 + (hash01(i * 9.7) - 0.5) * 0.30 - r * 0.42;
    const col = v > 18 ? 'rgba(38, 22, 14, 0.62)' : 'rgba(56, 34, 22, 0.48)';
    drawFurStrand(c, pt[0], pt[1], furAng, 6.5 + hash01(i * 13.3) * 4.5, 1.15, col, 0.14);
  }
  // Stratum B: 130 mid-chestnut layered coat hairs across entire trunk & shoulder
  for (let i = 0; i < 130; i++) {
    const u = -0.28 + hash01(i * 23.7 + 7) * 1.28;
    const v = -34 + hash01(i * 31.3 + 5) * 66;
    const pt = P(u, v);
    const furAng = ang + PI * 0.72 + (hash01(i * 11.1) - 0.5) * 0.28 - r * 0.36;
    const col = i % 2 === 0 ? 'rgba(128, 86, 56, 0.56)' : 'rgba(98, 63, 40, 0.54)';
    drawFurStrand(c, pt[0], pt[1], furAng, 6.0 + hash01(i * 19.7) * 4.2, 1.20, col, 0.12);
  }
  // Stratum C: 95 sunlit golden-grizzled mantle hairs crowning shoulder hump, upper spine & neck ruff!
  for (let i = 0; i < 95; i++) {
    const u = -0.20 + hash01(i * 41.3 + 11) * 1.16;
    const humpLift = u > 0.48 ? -6 : 0;
    const v = -39 + humpLift + hash01(i * 19.9 + 2) * 28;
    const pt = P(u, v);
    const furAng = ang + PI * 0.76 + (hash01(i * 7.3) - 0.5) * 0.24 - r * 0.26;
    const col = (v < -24 && u > 0.36) ? 'rgba(202, 158, 114, 0.64)' : 'rgba(174, 128, 86, 0.56)';
    drawFurStrand(c, pt[0], pt[1], furAng, 5.8 + hash01(i * 27.1) * 3.8, 1.05, col, 0.10);
  }

  // 6) Per-zone YouTube-safe battle wounds
  drawBearTorsoWounds(c, rig, P);

  c.restore();
}

// True 2.5D Volumetric Rotating Shaggy Kodiak Bear Torso + Elevated Golden Shoulder Hump (active when rig.yaw !== null!)
function drawVolumetricTurnTorso(targetCtx, rig) {
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY); // 0 = side profile, 1 = 90° dead-front!
  const [px, py] = rig.pelvis;
  const [mx, my] = rig.midSpine;
  const [shx, shy] = rig.shoulder;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const arch = rig.arch * 4.5;
  const swell = rig.breath * 2.0;
  const sag = rig.bellyLag * 0.9;

  tctx.setTransform(1, 0, 0, 1, 0, 0);
  tctx.clearRect(0, 0, BUF_W, BUF_H);
  tctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  tctx.globalCompositeOperation = 'source-over';

  const clampG = (y) => min(GROUND_Y - 2, y);
  // Calibrated 1:1 to 2D drawBearTorsoAndNeck athletic grizzly proportions (ZERO bloated camel hump or potato belly!):
  const rumpRx = mix(27, 31, frontness);
  const rumpRy = mix(26, 29, frontness);
  const shRx   = mix(28, 37, frontness);
  const shRy   = mix(31, 33, frontness);
  const rumpCy = py - mix(1.0, 2.0, frontness);
  const shCy   = shy - mix(1.5, 2.5, frontness);
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 33 - arch);
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 31 + sag + swell));

  tctx.fillStyle = PAL.furChestnut;

  // 1) Rear haunch / rump dome
  tctx.beginPath();
  tctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2);
  tctx.fill();

  // 2) Sleek muscular grizzly trunk bridge spanning pelvis <-> shoulder (tucked athletic belly!)
  const xMinCore = min(px, shx);
  const xMaxCore = max(px, shx);
  if (xMaxCore - xMinCore > 2) {
    tctx.beginPath();
    tctx.moveTo(px - cY * 3, rumpCy - rumpRy + 2);
    tctx.quadraticCurveTo(mx, my - 32 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    tctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1 + sag * 0.4));
    tctx.quadraticCurveTo(mx + cY * 3, clampG(my + 31 + sag + swell), px - cY * 2, clampG(rumpCy + rumpRy - 2 + sag * 0.25));
    tctx.closePath();
    tctx.fill();
  }

  // 3) Muscular elevated Kodiak shoulder crest & chest (framed cleanly behind ears, NOT towering over head!)
  tctx.beginPath();
  tctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2);
  tctx.fill();

  // 4) Thick shaggy neck ruff collar bolting seamlessly behind the rotating bear head
  const neckMidX = mix(shx, hcx, 0.56);
  const neckTopY = mix(shCy - shRy + 5, hcy - 20, 0.52);
  const neckBotY = clampG(mix(shCy + shRy - 2, hcy + 20, 0.56));
  const neckRx = mix(22, 30, frontness);
  const neckRy = max(16, (neckBotY - neckTopY) * 0.50);
  tctx.beginPath();
  tctx.ellipse(neckMidX, (neckTopY + neckBotY) * 0.5, neckRx, neckRy, 0, 0, PI * 2);
  tctx.fill();

  // Subtle hanging shaggy lower belly/chest fur fringe
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const fx = mix(min(px, shx) - 8, max(px, shx) + 8, t);
    const fy = clampG(mix(rumpCy + rumpRy, shCy + shRy, t) - 2);
    drawEdgeFurLock(tctx, fx, fy, PI * 0.52 + (i % 2 ? 0.1 : -0.1), 4.0, 3.2, PAL.furDark);
  }

  // 5) Shade strictly INSIDE the unified 3D shaggy silhouette via source-atop!
  tctx.save();
  tctx.globalCompositeOperation = 'source-atop';

  const leftEdge  = min(px - rumpRx, shx - shRx, hcx - 34) - 8;
  const rightEdge = max(px + rumpRx, shx + shRx, hcx + 34) + 8;
  const spanW = max(24, rightEdge - leftEdge);

  // Vertical sunlit golden-grizzled mantle -> chestnut -> deep chocolate belly ramp
  const cylV = tctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.furGold);
  cylV.addColorStop(0.20, PAL.furHi);
  cylV.addColorStop(0.45, PAL.furLit);
  cylV.addColorStop(0.68, PAL.furMid);
  cylV.addColorStop(0.84, PAL.furChestnut);
  cylV.addColorStop(0.94, PAL.furDark);
  cylV.addColorStop(1.00, PAL.furDeep);
  tctx.fillStyle = cylV;
  tctx.fillRect(leftEdge, topY - 8, spanW, (botY - topY) + 18);

  // TRUE 3D CYLINDRICAL HORIZONTAL LIMB-DARKENING (gives instant 3D mass volume at 45°..135°!)
  const cylH = tctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.24 + frontness * 0.36;
  cylH.addColorStop(0.00, `rgba(34, 20, 13, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(0.22, `rgba(48, 29, 19, ${(edgeDark * 0.38).toFixed(3)})`);
  cylH.addColorStop(0.54, 'rgba(162, 116, 78, 0.12)');
  cylH.addColorStop(0.76, `rgba(186, 140, 96, ${(0.10 + 0.10 * frontness).toFixed(3)})`);
  cylH.addColorStop(1.00, `rgba(38, 23, 15, ${(edgeDark * 0.80).toFixed(3)})`);
  tctx.fillStyle = cylH;
  tctx.fillRect(leftEdge, topY - 8, spanW, (botY - topY) + 18);

  const softBloom = (x, y, rx, ry, rr, gg, bb, a) => {
    tctx.save();
    tctx.translate(x, y);
    tctx.scale(1, ry / max(0.5, rx));
    const rg = tctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    rg.addColorStop(0.0, `rgba(${rr},${gg},${bb},${a.toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(${rr},${gg},${bb},${(a * 0.50).toFixed(3)})`);
    rg.addColorStop(1.0, `rgba(${rr},${gg},${bb},0)`);
    tctx.fillStyle = rg;
    tctx.beginPath(); tctx.arc(0, 0, rx, 0, PI * 2); tctx.fill();
    tctx.restore();
  };

  // Sunlit golden-grizzled crown on elevated shoulder crest & head-cast chin shadow onto front chest!
  softBloom(shx + 4, shCy - shRy * 0.52, shRx * 0.78, 17, 196, 150, 104, 0.42 + frontness * 0.16);
  softBloom(hcx, hcy + 22, 26 + frontness * 8, 12, 34, 20, 13, 0.36 + frontness * 0.24);

  // 220 authentic DIAGONAL shaggy grizzly hair strands matching 2D drawBearTorsoAndNeck (ZERO vertical rain stripes!)
  tctx.lineCap = 'round';
  const baseFlow = PI * 0.5 + cY * 0.68; // Sweeps back-downward at 0° (0.72*PI) & 180° (0.28*PI), fans cleanly at 90°!
  for (let i = 0; i < 220; i++) {
    const u = hash01(i * 19.3 + 5);
    const v = hash01(i * 31.7 + 9);
    const fx = mix(leftEdge + 6, rightEdge - 6, u);
    const fy = mix(topY + 4, botY - 4, v);
    const sideFan = (u - 0.5) * frontness * 0.65;
    const furAng = baseFlow + sideFan + (hash01(i * 11.1) - 0.5) * 0.28;
    const col = v < 0.24
      ? 'rgba(186, 142, 98, 0.54)'
      : (v > 0.72 ? 'rgba(38, 22, 14, 0.60)' : (i % 3 === 0 ? 'rgba(56, 34, 22, 0.52)' : (i % 3 === 1 ? 'rgba(118, 78, 50, 0.54)' : 'rgba(94, 60, 38, 0.52)')));
    drawFurStrand(tctx, fx, fy, furAng, 5.5 + (i % 3) * 1.4, 1.10, col, 0.14);
  }

  tctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(torsoCanvas, 0, 0);
  targetCtx.restore();
}

function kodiakBufBounds(rig) {
  const top = min(rig.headSocket[1], rig.shoulder[1], rig.pelvis[1]) - 68;
  const x0 = max(2, floor((rig.cx - 165) * BUF_SCALE));
  const y0 = max(2, floor(max(0, top) * BUF_SCALE));
  const x1 = min(BUF_W - 2, floor((rig.cx + 165) * BUF_SCALE));
  const y1 = min(BUF_H - 2, floor((GROUND_Y + 12) * BUF_SCALE));
  return { x0, y0, w: max(0, x1 - x0), h: max(0, y1 - y0) };
}

// Pass A: Crisp 16-bit organic fur micro-grain quantization on procedural body pixels
function quantizeBearBody(rig) {
  const { x0, y0, w, h } = kodiakBufBounds(rig);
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
        const h1 = (((wx * 73856093) ^ (wy * 19349663)) & 31) / 31 - 0.5;
        const grain = (BAYER4[wy & 3][wx & 3] - 7.5) * 0.28 + h1 * 4.6;
        const q = (v) => clamp(round((v + grain) / 6) * 6, 0, 255);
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

// Composite seamless rear-feathered 2D realistic pixel bear head directly into unified 720x405 buffer!
function drawBearHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const meta = getCellMeta(rig.expression);
  const sx = meta.idx * HEAD_CELL_W;
  const dw = HEAD_CELL_W * HEAD_DRAW_SCALE;
  const dh = HEAD_CELL_H * HEAD_DRAW_SCALE;
  const ax = (rig.expression === 'front' ? 96 : HEAD_ANCHOR_X) * HEAD_DRAW_SCALE;
  const ay = HEAD_ANCHOR_Y * HEAD_DRAW_SCALE;

  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.translate(rig.headSocket[0], rig.headSocket[1]);
  c.rotate(rig.headPitch);

  if (abs(rig.earTwitch) > 0.05) {
    c.scale(1 + rig.earTwitch * 0.008, 1 - rig.earTwitch * 0.01);
  }

  const headPct = normalizeDamage(rig.damage).head;
  let headSrc = cleanHeadSheet;
  let srcX = sx;
  if (headPct > 0) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.save();
    hctx.globalCompositeOperation = 'source-atop';
    drawBearHeadCellWounds(hctx, rig.expression, headPct);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);

  // Natural amber-eye eyelid blink overlay
  const eye = meta.eye;
  if (eye && rig.blink > 0.25) {
    const ex = eye.x * HEAD_DRAW_SCALE - ax;
    const ey = eye.y * HEAD_DRAW_SCALE - ay;
    const ew = max(2, eye.w * HEAD_DRAW_SCALE);
    const eh = max(1.6, eye.h * HEAD_DRAW_SCALE * clamp(rig.blink));
    c.fillStyle = PAL.furChestnut;
    c.fillRect(ex, ey, ew, eh);
    c.fillStyle = PAL.ink;
    c.fillRect(ex, ey + eh - 0.8, ew, 0.8);
  }

  if (rig.hitFlash > 0.2) {
    c.globalAlpha = rig.hitFlash * 0.28;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();
}

// Composite 33-angle Optical-Flow + SDF 2D-to-3D Turnaround Head (active when rig.yaw !== null!)
function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawBearHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  // Foreground perspective scale pop (+5.5% at 90° dead-front) + centrifugal turn shear!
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
    drawBearHeadCellWounds(hctx, 'front', headPct);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

// Pass B: Snap merged (fur body + shaggy neck + 2D head) alpha to binary + draw ONE unbroken 1px #1c1411 exterior outline
function finalizeUnifiedSilhouette(rig) {
  const { x0, y0, w, h } = kodiakBufBounds(rig);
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
      const luma = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;
      if (luma > 46) needsInk[i] = 1;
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
    const snoutX = hcx + 18 * cY;
    const snoutY = hcy + 9 + 2 * sY;
    const sep = 5.5 * sY + 3.5 * abs(cY);
    return {
      nearNostril: [snoutX - sep * 0.5, snoutY],
      farNostril:  [snoutX + sep * 0.5, snoutY],
      mouthSigh:   [snoutX, snoutY + 10],
      mouth:       [snoutX, snoutY + 9],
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

// 1:1 anatomical scale comparison (Kodiak Bear 600kg · 2.9m upright vs Kim C, Silverback X, Hippo XXX!)
export function drawScaleComparison(c, mode) {
  if (!mode || mode === 'off') return;
  c.save();
  const gY = GROUND_Y;

  if (mode === 'kim' || mode === 'all') {
    const kx = mode === 'all' ? 436 : 398;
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

  if (mode === 'gorilla' || mode === 'all') {
    const gx = mode === 'all' ? 374 : 386;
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
    c.fillText('220kg', gx, gY - 73);
  }

  if (mode === 'hippo') {
    const hx = 365;
    c.strokeStyle = '#ff7d8d';
    c.lineWidth = 1;
    c.fillStyle = 'rgba(255, 125, 141, 0.20)';
    c.beginPath();
    c.ellipse(hx, gY - 64, 72, 34, 0, 0, PI * 2);
    c.fill(); c.stroke();
    c.fillRect(hx - 48, gY - 36, 16, 36);
    c.fillRect(hx + 28, gY - 36, 16, 36);
    c.fillStyle = '#ff9aa8';
    c.font = 'bold 8px Consolas, monospace';
    c.textAlign = 'center';
    c.fillText('하마 XXX (1,800kg · 3배)', hx, gY - 108);
  }

  c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  c.fillStyle = 'rgba(255, 255, 255, 0.62)';
  c.font = '7px Consolas, monospace';
  c.textAlign = 'left';
  for (const [cm, lbl] of [[100, '1.0m'], [174, '1.74m(인간)'], [250, '2.5m'], [290, '2.9m(직립)']]) {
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
  dot(lm.mouthSigh, '#ff9ff3', 2.0);
  c.restore();
}

// Paint rotating 3D Kodiak body parts in exact Z-sorted order when rig.yaw !== null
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
    if (it.kind === 'tail') drawBearTail(c, rig);
    else if (it.kind === 'torso') drawVolumetricTurnTorso(c, rig);
    else drawBearLegToScratch(c, it.leg, it.z < 0, rig);
  }
}

export function paintKodiakEcho(ctx, rig, alpha = 0.20) {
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
    drawBearTail(bctx, rig);
    drawBearLegToScratch(bctx, rig.legs[0], true, rig);
    drawBearLegToScratch(bctx, rig.legs[1], true, rig);
    drawBearTorsoAndNeck(bctx, rig);
    drawBearLegToScratch(bctx, rig.legs[2], false, rig);
    drawBearLegToScratch(bctx, rig.legs[3], false, rig);
    drawLegSocketFurBridge(bctx, rig);
    drawBearHeadIntoBuf(bctx, rig);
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

export function paintKodiak(ctx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const landmarks = getBreathLandmarks(rig);
  const hasYaw = rig.yaw !== null && rig.yaw !== undefined;
  const flipLeft = !hasYaw && rig.facing < 0;

  // 1) Grounded contact AO shadow (morphs cleanly for bipedal rear, 3D yaw turn & river wading!)
  if (!rig.water || rig.water.showGroundShadow) {
    ctx.save();
    if (flipLeft) {
      ctx.translate(rig.cx * 2, 0);
      ctx.scale(-1, 1);
    }
    if (hasYaw) {
      const frontness = abs(sin(rig.yaw));
      const shRx = mix(84, 52, frontness);
      const shRy = mix(6.5, 10.2, frontness);
      oval(ctx, rig.cx + 8 * cos(rig.yaw), GROUND_Y + 0.5, shRx, shRy, 'rgba(10, 12, 10, 0.36)');
    } else {
      const r = rig.rear || 0;
      const shCx = mix(rig.cx + 8, rig.pelvis[0] + 6, r);
      const shRx = mix(84, 52, r);
      oval(ctx, shCx, GROUND_Y + 1, shRx, 6.5, 'rgba(10, 12, 10, 0.36)');
    }
    for (const leg of rig.legs) {
      const a = clamp(1 - leg.lift / 32) * (leg.far ? 0.28 : 0.48);
      if (a > 0.04) oval(ctx, leg.sole[0], leg.groundY + 0.5, 14, 3.2, `rgba(8, 10, 8, ${a.toFixed(2)})`);
    }
    ctx.restore();
  }

  // 2) Render shaggy Kodiak body + muscular shoulder hump + legs onto unified 720x405 pixel buffer
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  if (hasYaw) {
    paintTurnBodyToBuf(bctx, rig);
  } else {
    drawBearTail(bctx, rig);
    drawBearLegToScratch(bctx, rig.legs[0], true, rig);
    drawBearLegToScratch(bctx, rig.legs[1], true, rig);
    drawBearTorsoAndNeck(bctx, rig);
    drawBearLegToScratch(bctx, rig.legs[2], false, rig);
    drawBearLegToScratch(bctx, rig.legs[3], false, rig);
    if ((rig.prone || 0) < 0.55) drawLegSocketFurBridge(bctx, rig);
  }

  // Pass A: Crisp 16-bit organic fur grain on procedural body
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  quantizeBearBody(rig);

  // 3) Composite rear-feathered 2D realistic pixel bear head (or 33-angle 2.5D turnaround head!) into SAME 720x405 buffer
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (hasYaw) {
    drawTurnHeadIntoBuf(bctx, rig);
  } else {
    drawBearHeadIntoBuf(bctx, rig);
  }

  // Pass B: Unified crisp binary silhouette + single unbroken 1px #1c1411 exterior outline
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  finalizeUnifiedSilhouette(rig);

  // Blit unified 720x405 buffer at exact 1:1 native pixels onto 720x405 stage canvas!
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bufCanvas, 0, 0);
  ctx.restore();

  // 4) Physical combat & breath FX
  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  drawKodiakPhysicalFX(ctx, rig, landmarks, showFx);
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
