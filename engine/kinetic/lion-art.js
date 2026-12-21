import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// African Male Lion (X+ Rank · 220 kg · Serengeti King) Unified Organic-Mesh 16-Bit Pixel Renderer
// Built from Line 1 with ALL 12 Distilled Quality Invariants:
//   1) UNIFIED NEAR BODY MASS: Tail + Monotonic Rump Bridge + Sculpted Muscular Golden Torso + Layered Royal Mane Collar
//      + NearHind [+ Quadruped NearFront] + Classic Elbow Tuft + Dark Teardrop Tail Tuft fused BEFORE shading!
//   2) PURE 3D GOLDEN MUSCLE ANATOMY (NO stripes!): Sunlit tawny deltoid, ribcage taper, oblique hollow, haunch ridge & warm sand-cream belly.
//   3) SEAMLESS LAYERED ROYAL MANE: Exact sampled 6-tone espresso-chestnut-amber mane flowing from crown -> withers -> hanging chest brisket.
//   4) IRONCLAD ARM Z-DEPTH: Far Z=0 -> Unified Body+Mane Z=1 -> 2D Pixel Head (or 33-angle 3D headYaw) Z=2 -> 100% Opaque Raised Near Arm Z=3.
//   5) PIXEL-ACCURATE DUAL-EYE SHADED ALMOND BLINK (measured to 0.5px on lion_eyes_grid.png!).

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './lion-rig.js?v=20261221_092647_codex';
import { drawLionTorsoWounds, drawLionLegWounds, drawLionHeadCellWounds, normalizeDamage } from './lion-wounds.js?v=20261221_092647_codex';
import { drawLionPhysicalFX } from './lion-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette sampled directly from lion-heads.png & african_male_lion_16bit_sheet_v3!
const PAL = {
  ink:         '#21130b',
  inkRgb:      [33, 19, 11],
  // Sculpted golden-tawny African lion short coat (sampled BODY q92..q10!)
  goldHi:      '#e6b874', // sunlit dorsal & shoulder ridge
  goldLit:     '#d8a35c', // upper lit tawny
  goldMid:     '#c8904a', // primary mid tawny
  goldFlank:   '#b27b3c', // warm muscular flank
  goldDark:    '#915f2c', // anatomical muscle shadow
  goldDeep:    '#6c431d', // deep underside / groin shadow
  // Warm sand-cream underside (strictly tucked lower belly — NEVER bright white!)
  bellyHi:     '#efe0be',
  bellyMid:    '#d9c194',
  bellyShade:  '#ac9062',
  // Royal 6-tone African Lion Mane (sampled MANE q95..q10!)
  maneHi:      '#c48a4b', // sunlit golden crown/cheek lock highlight
  maneAmb:     '#a46c3d', // warm amber chestnut
  maneMid:     '#855331', // rich chestnut mid-mane
  maneDark:    '#673e26', // shaded umber mane
  maneDeep:    '#4d2c1b', // deep espresso chest/under-mane
  maneTip:     '#30180d', // darkest lower mane tips & tail tuft core
  // Recessed far-side limb tones (warm sunlit-umber shadow)
  farGoldHi:   '#a87740',
  farGoldMid:  '#8b5e2e',
  farGoldDark: '#613e1c',
  // Retractable 10cm curved feline claws
  clawHi:      '#fffbf0',
  clawMid:     '#cabfa8',
  clawDark:    '#291e16',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 68;
const HEAD_ANCHOR_Y = 82;
const HEAD_DRAW_SCALE = 0.535;

// Exact pixel landmarks & DUAL-EYE almond sockets verified pixel-by-pixel on scratch/lion_eyes_grid.png!
const CELL_META = {
  normal: {
    idx: 0, nape: [48, 34], throat: [82, 142],
    eyes: [
      { cx: 100.0, cy: 66.0, rx: 11.2, ry: 7.4, rot:  0.08 },
      { cx: 132.0, cy: 66.0, rx: 7.4,  ry: 6.8, rot: -0.06 },
    ],
    nostrilNear: [122, 95], nostrilFar: [134, 93], mouthSigh: [118, 114], mouth: [124, 112],
  },
  fierce: {
    idx: 1, nape: [48, 34], throat: [82, 142],
    eyes: [
      { cx: 101.0, cy: 65.0, rx: 11.4, ry: 7.0, rot:  0.10 },
      { cx: 134.5, cy: 65.0, rx: 7.4,  ry: 6.6, rot: -0.08 },
    ],
    nostrilNear: [124, 88], nostrilFar: [136, 86], mouthSigh: [120, 108], mouth: [126, 106],
  },
  roar: {
    idx: 2, nape: [48, 34], throat: [82, 146], eyes: null,
    nostrilNear: [134, 72], nostrilFar: [145, 70], mouthSigh: [126, 104], mouth: [134, 102],
  },
  bite: {
    idx: 3, nape: [48, 34], throat: [82, 142], eyes: null,
    nostrilNear: [134, 92], nostrilFar: [144, 90], mouthSigh: [128, 114], mouth: [134, 112],
  },
  hurt: {
    idx: 4, nape: [48, 34], throat: [82, 142], eyes: null,
    nostrilNear: [128, 92], nostrilFar: [138, 90], mouthSigh: [122, 112], mouth: [128, 110],
  },
  tired: {
    idx: 5, nape: [48, 34], throat: [82, 142],
    eyes: [
      { cx: 101.5, cy: 68.5, rx: 11.2, ry: 7.4, rot:  0.06 },
      { cx: 133.5, cy: 69.0, rx: 7.4,  ry: 6.8, rot: -0.06 },
    ],
    nostrilNear: [126, 94], nostrilFar: [137, 92], mouthSigh: [124, 114], mouth: [130, 112],
  },
  front: {
    idx: 6, nape: [96, 32], throat: [96, 148], eyes: null,
    nostrilNear: [90, 96], nostrilFar: [102, 96], mouthSigh: [96, 114], mouth: [96, 112],
  },
};

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hash01(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

const headImg = new Image();
let cleanHeadSheet = null;
let headSheetReady = false;

const TURN_HEAD_COUNT = 33;
const turnHeadImg = new Image();
let cleanTurnHeadSheet = null;
let turnHeadSheetReady = false;

function buildCleanHeadSheet(img) {
  const cv = document.createElement('canvas');
  cv.width = img.width;
  cv.height = img.height;
  const c = cv.getContext('2d');
  c.drawImage(img, 0, 0);
  return cv;
}

const pMainHead = new Promise((resolve) => {
  headImg.onload = () => { cleanHeadSheet = buildCleanHeadSheet(headImg); headSheetReady = true; resolve(); };
  headImg.onerror = () => resolve();
  headImg.src = new URL('../art/lion-heads.png', import.meta.url).href;
});

const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildCleanHeadSheet(turnHeadImg); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/lion-head-turn.png', import.meta.url).href;
});

export const ready = Promise.all([pMainHead, pTurnHead]);

const bufCanvas = document.createElement('canvas');
bufCanvas.width = BUF_W; bufCanvas.height = BUF_H;
const bctx = bufCanvas.getContext('2d', { willReadFrequently: true });

const massCanvas = document.createElement('canvas');
massCanvas.width = BUF_W; massCanvas.height = BUF_H;
const mctx = massCanvas.getContext('2d', { willReadFrequently: true });

const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W; legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d', { willReadFrequently: true });

const headFxCanvas = document.createElement('canvas');
headFxCanvas.width = HEAD_CELL_W; headFxCanvas.height = HEAD_CELL_H;
const hctx = headFxCanvas.getContext('2d');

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

// Tapered jagged curved lion mane lock (exact organic pixel-art hair clump!)
function drawManeLock(c, x0, y0, len, ang, baseW, curve, fill) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const mx = x0 + dx * (len * 0.52) + nx * curve;
  const my = y0 + dy * (len * 0.52) + ny * curve;
  const tx = x0 + dx * len + nx * (curve * 1.45);
  const ty = y0 + dy * len + ny * (curve * 1.45);

  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x0 + nx * baseW, y0 + ny * baseW);
  c.quadraticCurveTo(mx + nx * (baseW * 0.56), my + ny * (baseW * 0.56), tx, ty);
  c.quadraticCurveTo(mx - nx * (baseW * 0.48), my - ny * (baseW * 0.48), x0 - nx * baseW, y0 - ny * baseW);
  c.closePath();
  c.fill();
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

function drawFelineClaw(c, bx, by, ang, len, baseW, far, bendSign = 1) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy * bendSign, ny = dx * bendSign;
  const tipX = bx + dx * len + nx * (len * 0.14);
  const tipY = by + dy * len + ny * (len * 0.14);
  const midX = bx + dx * (len * 0.56) - nx * (len * 0.14);
  const midY = by + dy * (len * 0.56) - ny * (len * 0.14);

  c.save();
  c.beginPath();
  c.moveTo(bx - nx * baseW * 0.72, by - ny * baseW * 0.72);
  c.quadraticCurveTo(midX - nx * baseW * 0.30, midY - ny * baseW * 0.30, tipX, tipY);
  c.quadraticCurveTo(midX + nx * baseW * 0.42, midY + ny * baseW * 0.42, bx + nx * baseW * 0.55, by + ny * baseW * 0.55);
  c.closePath();
  c.fillStyle = far ? '#a89f92' : PAL.clawHi;
  c.fill();
  c.strokeStyle = PAL.clawDark;
  c.lineWidth = 0.85;
  c.stroke();
  c.restore();
}

function getLegSegs(leg) {
  if (leg.hind) {
    return [
      [leg.root,  leg.joint, 15.0, 11.4],
      [leg.joint, leg.hock,  10.8,  7.4],
      [leg.hock,  leg.ankle,  7.0,  6.2],
    ];
  }
  return [
    [leg.root,  leg.joint, 14.2, 10.6],
    [leg.joint, leg.ankle, 10.2,  7.6],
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

  // Subtle feathered warm-chestnut rear-elbow fur ruffle ONLY in 2D side-view (ZERO dark spikes, ZERO 2.5D flip bug!)
  if (rig && rig.yaw === null && !leg.hind && biped < 0.40 && prone < 0.40) {
    const ebAng = PI * 0.72;
    drawManeLock(c, jx - 7.8, jy - 0.5, 5.8, ebAng + 0.08, 2.0, 0.7, fillStyle);
    drawManeLock(c, jx - 7.4, jy + 2.4, 5.0, ebAng - 0.10, 1.8, 0.6, fillStyle);
  }

  // Continuous sculpted feline ankle-to-paw hull (true 2.5D 0° -> 90° -> 180° yaw orientation!)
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

    const baseF = leg.hind ? 12.6 : 13.8;
    const baseB = leg.hind ? 7.0 : 7.4;
    const frontHalf = leg.hind ? 9.4 : 10.2;
    const rightExt = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseF, footDir) : mix(frontHalf, baseB, -footDir)) : baseF;
    const leftExt  = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseB, footDir) : mix(frontHalf, baseF, -footDir)) : baseB;
    const fRight = rightExt;
    const fLeft  = -leftExt;
    const footRightTop = ft(fRight - (footDir >= 0 ? 1.2 : 0.2), footDir >= 0 ? -5.0 : -4.2);
    const footRightBot = ft(fRight, -0.3);
    const footLeftBot  = ft(fLeft, -0.3);
    const footLeftTop  = ft(fLeft + (footDir < 0 ? 1.2 : 0.2), footDir < 0 ? -5.0 : -4.2);

    c.beginPath();
    c.moveTo(shinL[0], shinL[1]);
    c.lineTo(shinR[0], shinR[1]);
    c.quadraticCurveTo(mix(shinR[0], footRightTop[0], 0.52) + 1.0, mix(shinR[1], footRightTop[1], 0.52), footRightTop[0], footRightTop[1]);
    c.lineTo(footRightBot[0], footRightBot[1]);
    c.lineTo(ft(fRight * 0.55, 0.2)[0], ft(fRight * 0.55, 0.2)[1]);
    c.lineTo(ft(fLeft * 0.55, 0.2)[0], ft(fLeft * 0.55, 0.2)[1]);
    c.lineTo(footLeftBot[0], footLeftBot[1]);
    c.lineTo(footLeftTop[0], footLeftTop[1]);
    c.quadraticCurveTo(mix(shinL[0], footLeftTop[0], 0.52) - 1.0, mix(shinL[1], footLeftTop[1], 0.52), shinL[0], shinL[1]);
    c.closePath();
    c.fillStyle = fillStyle;
    c.fill();
  }
}

// Sleek golden lion tail + strictly monotonic cubic rump bridge + iconic teardrop bushy tail tuft!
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
    // Sleek lion tail tapers thinner than tiger's (9.5 -> 5.6 -> 3.0) before flaring into teardrop tuft!
    const rad = i === 0 ? 9.8 : (i === 1 ? 6.4 : mix(4.6, 2.9, (frac - 0.14) / 0.86));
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
  for (let i = n - 1; i >= 1; i--) {
    const mid = mixPt(right[i], right[i - 1], 0.5);
    c.quadraticCurveTo(right[i][0], right[i][1], mid[0], mid[1]);
  }
  c.lineTo(right[0][0], right[0][1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();

  // Iconic sleek pointed teardrop dark bushy lion tail tuft (ONE unified brush — ZERO ugly crab-claw fork!)
  const pPrev = pts[n - 2];
  const tip = pts[n - 1];
  const tAng = atan2(tip[1] - pPrev[1], tip[0] - pPrev[0]);
  const tdx = cos(tAng), tdy = sin(tAng);
  const tnx = -tdy, tny = tdx;
  const basePt = mixPt(pPrev, tip, 0.55);
  const midPt  = [tip[0] + tdx * 4.5, tip[1] + tdy * 4.5];
  const endPt  = [tip[0] + tdx * 15.0, min(GROUND_Y - 5, tip[1] + tdy * 15.0)];
  c.fillStyle = fillStyle;
  c.beginPath();
  c.moveTo(basePt[0] + tnx * 2.8, basePt[1] + tny * 2.8);
  c.quadraticCurveTo(midPt[0] + tnx * 7.0, midPt[1] + tny * 7.0, endPt[0], endPt[1]);
  c.quadraticCurveTo(midPt[0] - tnx * 6.8, midPt[1] - tny * 6.8, basePt[0] - tnx * 2.8, basePt[1] - tny * 2.8);
  c.closePath();
  c.fill();

  // Strictly monotonic tangent cubic dorsal envelope from upper back P(-0.02,-23.5) onto tail[1]->tail[2] (0px dent!)
  const pBack = P(-0.02, -23.5);
  const cp1   = P(-0.18, -22.5);
  const t1Outer = right[1][1] < left[1][1] ? right[1] : left[1];
  const t2Outer = right[2][1] < left[2][1] ? right[2] : left[2];
  const t2Inner = right[2][1] < left[2][1] ? left[2]  : right[2];
  const cp2 = mixPt(cp1, t1Outer, 0.65);
  c.beginPath();
  c.moveTo(pBack[0], pBack[1]);
  c.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], t1Outer[0], t1Outer[1]);
  c.lineTo(t2Outer[0], t2Outer[1]);
  c.lineTo(t2Inner[0], t2Inner[1]);
  c.lineTo(P(-0.12, 11)[0], P(-0.12, 11)[1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();
}

function paintTailDetails(c, rig) {
  const pts = rig.tail;
  if (!pts || pts.length < 3) return;
  const n = pts.length;
  const pPrev = pts[n - 2];
  const tip = pts[n - 1];
  const tAng = atan2(tip[1] - pPrev[1], tip[0] - pPrev[0]);
  const tdx = cos(tAng), tdy = sin(tAng);
  const tnx = -tdy, tny = tdx;
  const basePt = mixPt(pPrev, tip, 0.52);
  const midPt  = [tip[0] + tdx * 4.5, tip[1] + tdy * 4.5];
  const endPt  = [tip[0] + tdx * 16.5, tip[1] + tdy * 16.5];

  c.save();
  // Subtle underside golden shadow along sleek tail shaft
  c.strokeStyle = 'rgba(104, 64, 28, 0.40)';
  c.lineWidth = 2.8;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(pts[1][0], pts[1][1] + 2.4);
  for (let i = 2; i < n; i++) c.lineTo(pts[i][0], pts[i][1] + 2.4);
  c.stroke();

  // Rich 3-tone dark-espresso teardrop lion tail tuft!
  const tg = c.createLinearGradient(basePt[0], basePt[1] - 4, endPt[0], endPt[1] + 4);
  tg.addColorStop(0.00, PAL.maneMid);
  tg.addColorStop(0.32, PAL.maneDeep);
  tg.addColorStop(0.75, PAL.maneTip);
  tg.addColorStop(1.00, '#1a0c06');
  c.fillStyle = tg;
  c.beginPath();
  c.moveTo(basePt[0] + tnx * 3.8, basePt[1] + tny * 3.8);
  c.quadraticCurveTo(midPt[0] + tnx * 9.5, midPt[1] + tny * 9.5, endPt[0], endPt[1]);
  c.quadraticCurveTo(midPt[0] - tnx * 9.2, midPt[1] - tny * 9.2, basePt[0] - tnx * 3.8, basePt[1] - tny * 3.8);
  c.closePath();
  c.fill();
  // Sunlit chestnut fur wisps inside the dark teardrop tuft
  drawFurStrand(c, basePt[0] + tdx * 2, basePt[1] + tdy * 2 - 1.5, tAng - 0.12, 7.5, 1.2, PAL.maneAmb, 0.08);
  drawFurStrand(c, basePt[0] + tdx * 4, basePt[1] + tdy * 4 + 0.5, tAng + 0.10, 6.5, 1.0, PAL.maneDark, -0.06);
  c.restore();
}

// Sculpted muscle highlights, warm cream-tan toes, dark elbow tuft & wounds on each lion limb!
function paintLegInteriorDetails(c, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const hock = leg.hock;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);

  const segs = getLegSegs(leg);
  const lastSeg = segs[segs.length - 1];
  const uDx = jx - rx, uDy = jy - ry;
  const uAng = atan2(uDy, uDx);
  const lDx = lastSeg[1][0] - lastSeg[0][0], lDy = lastSeg[1][1] - lastSeg[0][1];
  const lLen = hypot(lDx, lDy) || 1;
  const lx = lDx / lLen, ly = lDy / lLen;

  // 1) Sunlit golden-tawny cylindrical limb volume perpendicular to bone axis (ZERO dark circular smudge on upper hip!)
  if (!far) {
    const unx = -sin(uAng), uny = cos(uAng);
    const midUpper = mixPt(leg.root, leg.joint, 0.50);
    // Keep front/upper facing edge sunlit golden, subtle warm flank shade along rear edge only
    const signLit = unx >= 0 ? 1 : -1;
    const limbG = c.createLinearGradient(
      midUpper[0] - unx * signLit * 14, midUpper[1] - uny * signLit * 14,
      midUpper[0] + unx * signLit * 14, midUpper[1] + uny * signLit * 14
    );
    limbG.addColorStop(0.00, PAL.goldFlank);
    limbG.addColorStop(0.32, PAL.goldMid);
    limbG.addColorStop(0.72, PAL.goldLit);
    limbG.addColorStop(1.00, PAL.goldHi);
    fillLegSilhouette(c, leg, rig, limbG);
    softShade(c, [midUpper[0] + 4, midUpper[1] - 2], 10, 15, 244, 206, 136, 0.30, uAng);
    softShade(c, [midUpper[0] - 7, midUpper[1] + 5], 7, 13, 134, 86, 40, 0.22, uAng);
    if (leg.hind && hock) {
      const shinMid = mixPt(leg.joint, hock, 0.52);
      softShade(c, [shinMid[0] - 4, shinMid[1] + 2], 6.5, 12, 128, 82, 38, 0.22, atan2(hock[1] - jy, hock[0] - jx));
    }
  }

  // 2) Warm golden-cream paw toes (subtle natural warm transition — true 2.5D yaw-aware!)
  const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
  const footDir = hasYaw ? cos(rig.yaw) : 1;
  const dirSign = footDir >= 0 ? 1 : -1;
  const pawOrigin = hock ? mixPt(hock, leg.ankle, 0.35) : mixPt(leg.joint, leg.ankle, 0.48);
  const pawTipX = biped > 0.35 ? ax + lx * 14 : sx + 5 * footDir;
  const pawTipY = biped > 0.35 ? ay + ly * 14 : sy + 2;
  c.save();
  const pawG = c.createLinearGradient(pawOrigin[0], pawOrigin[1], pawTipX, pawTipY);
  pawG.addColorStop(0.00, 'rgba(240, 214, 162, 0.00)');
  pawG.addColorStop(0.55, 'rgba(240, 214, 162, 0.14)');
  pawG.addColorStop(0.84, far ? 'rgba(186, 146, 94, 0.55)' : 'rgba(238, 208, 152, 0.72)');
  pawG.addColorStop(1.00, far ? 'rgba(162, 124, 74, 0.70)' : 'rgba(224, 192, 134, 0.85)');
  c.fillStyle = pawG;
  c.beginPath();
  c.arc(biped > 0.35 ? ax + lx * 7 : sx + 3 * footDir, biped > 0.35 ? ay + ly * 7 : sy - 5, 18, 0, PI * 2);
  c.fill();
  c.restore();

  // 3) Subtle feathered warm-chestnut rear-elbow fur ruffle ONLY in 2D side-view (matches reference naturally!)
  if (rig && rig.yaw === null && !leg.hind && biped < 0.40 && (rig.prone || 0) < 0.40) {
    const ebAng = PI * 0.72;
    drawManeLock(c, jx - 7.4, jy - 0.5, 6.2, ebAng + 0.08, 2.2, 0.7, far ? PAL.maneDeep : '#7a4a24');
    drawManeLock(c, jx - 7.0, jy + 2.4, 5.4, ebAng - 0.10, 1.9, 0.6, far ? PAL.maneDark : '#8f5a2e');
    if (!far) drawFurStrand(c, jx - 6.8, jy + 0.2, ebAng + 0.04, 5.0, 0.95, PAL.maneAmb, 0.06);
  }

  // 4) Fine directional 1px short golden lion fur grain
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const t = (i + 0.3) / 18;
    const lat = (hash01(i * 17.1 + (leg.hind ? 5 : 23)) - 0.5) * 16;
    const fx = mix(rx, jx, t) + cos(uAng + PI * 0.5) * lat;
    const fy = mix(ry, jy, t) + sin(uAng + PI * 0.5) * lat;
    const col = !far && lat < 0 ? 'rgba(244, 204, 134, 0.40)' : 'rgba(114, 70, 30, 0.34)';
    drawFurStrand(c, fx, fy, uAng + (hash01(i * 9.3) - 0.5) * 0.18, 4.2, 0.95, col, 0.08);
  }
  c.restore();

  // 5) Crisp rounded feline toe-creases defining 4 strong padded lion toes (true 2.5D 0° -> 90° -> 180°!)
  if (biped <= 0.35) {
    c.save();
    c.strokeStyle = far ? 'rgba(42, 26, 14, 0.78)' : 'rgba(56, 34, 18, 0.78)';
    c.lineWidth = 1.05;
    if (hasYaw && abs(footDir) < 0.46) {
      for (const tx of [-3.8, 0.0, 3.8]) {
        c.beginPath();
        c.moveTo(sx + tx, sy - 4.6);
        c.lineTo(sx + tx * 1.06, sy - 0.5);
        c.stroke();
      }
    } else {
      for (const tx of [2.2, 5.8, 9.4]) {
        c.beginPath();
        c.moveTo(sx + tx * dirSign, sy - 4.6);
        c.lineTo(sx + (tx + 1.0) * dirSign, sy - 0.5);
        c.stroke();
      }
    }
    c.restore();
  }

  if (rig) drawLionLegWounds(c, leg, rig, far);
}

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
      c.strokeStyle = 'rgba(72, 42, 18, 0.34)';
      c.lineWidth = 1.25;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(mix(rx, jx, 0.30), mix(ry, jy, 0.30) - 6);
      c.quadraticCurveTo(jx, jy - 8, mix(jx, ax, 0.55), mix(jy, ay, 0.55) - 5);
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
      const xs = [-5.8, -1.9, 1.9, 5.8];
      for (let k = 0; k < 4; k++) {
        drawFelineClaw(c, sx + xs[k], py, PI * 0.5 + (k - 1.5) * 0.08, (leg.hind ? 3.8 : 4.5) * clawsOut, leg.hind ? 1.25 : 1.50, far, k < 2 ? -1 : 1);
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
// PASS 1 (Z=0): RECESSED FAR LIMBS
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

  fillLegSilhouette(lctx, leg, rig, PAL.farGoldMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, leg.hock ? leg.hock[0] : jx, ax, sx) - 28;
  const maxX = max(rx, jx, leg.hock ? leg.hock[0] : jx, ax, sx) + 28;
  const minY = min(ry, jy, leg.hock ? leg.hock[1] : jy, ay) - 24;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 14, midY + 2, midX + 14, midY - 2);
  cylG.addColorStop(0.00, PAL.farGoldDark);
  cylG.addColorStop(0.35, PAL.farGoldMid);
  cylG.addColorStop(0.72, PAL.farGoldHi);
  cylG.addColorStop(1.00, PAL.farGoldMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const usG = lctx.createLinearGradient(rx - ux * 6, ry - uy * 6, jx + ux * 8, jy + uy * 8);
  usG.addColorStop(0.00, 'rgba(34, 18, 10, 0.72)');
  usG.addColorStop(0.65, 'rgba(42, 24, 14, 0.24)');
  usG.addColorStop(1.00, 'rgba(42, 24, 14, 0.00)');
  lctx.fillStyle = usG;
  lctx.fillRect(minX - 4, minY - 4, (maxX - minX) + 8, (maxY - minY) + 8);

  paintLegInteriorDetails(lctx, leg, true, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, true, rig);

  if (!fastEcho) {
    const { x0, y0, w, h } = lionBufBounds(rig);
    quantizeCanvasRect(lctx, x0, y0, w, h);
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// Soft Cohesive Shaggy Hair Lock (ZERO dark black offset shadow spikes — smooth painterly pixel-art fur!)
function drawCohesiveManeWave(c, x0, y0, len, ang, baseW, curve, colBase, colHi) {
  const nx = -sin(ang), ny = cos(ang);
  drawManeLock(c, x0, y0, len, ang, baseW, curve, colBase);
  if (colHi) {
    drawManeLock(c, x0 + nx * 0.55, y0 + ny * 0.55 - 0.5, len * 0.78, ang, baseW * 0.45, curve * 0.88, colHi);
  }
}

// Anatomical Royal Lion Mane Silhouette matching african_male_lion_16bit_sheet_v3:
//   - Organic concave shaggy dorsal cascade (u=0.72..0.88) exposing sculpted golden muscular shoulder!
//   - Lush shaggy chest & hanging brisket mane draping cleanly down the front of the chest!
//   - Serrated overlapping downward locks along the ENTIRE rear contour -> ZERO straight diagonal border!
function fillRoyalManeSilhouette(c, rig, P, napePt, throatPt, scapPeak, fillStyle) {
  const sway = (rig.maneSway || 0) * 2.6;
  const r = rig.rear || 0;
  const pr = rig.prone || 0;
  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];

  // Exact concave anatomical mane boundary from approved reference (exposes golden muscular shoulder!)
  const napeTop     = [napePt[0] + 8, napePt[1] - 2];
  const withersTip  = P(0.70, -21.5);
  const shConcave1  = P(0.79, -12.5);
  const shConcave2  = P(0.86,   1.5);
  const chestSide   = P(0.91,  18.5 - pr * 5 + r * 3);
  const brisketBot  = clampG(P(0.99, 34.5 - pr * 10 + r * 4));
  const frontBreast = clampG(P(1.08, 21.0 - pr * 8 + r * 5));

  const maneHull = [
    napeTop,
    [mix(napeTop[0], withersTip[0], 0.50) + sway * 0.3, mix(napeTop[1], withersTip[1], 0.50) - 2.0],
    withersTip,
    shConcave1,
    shConcave2,
    chestSide,
    brisketBot,
    frontBreast,
    clampG([throatPt[0] + 6, throatPt[1] - 1]),
  ];
  traceSmooth(c, maneHull);
  c.fillStyle = fillStyle;
  c.fill();

  const { ang } = trunkFrame(rig);
  const backAng = ang + PI;
  // Soft serrated dorsal cascade locks hugging the upper nape-to-withers curve
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const pt = mixPt(napeTop, withersTip, 0.16 + t * 0.84);
    const lAng = mix(backAng - 0.14, backAng - 0.36, t) + sway * 0.02;
    drawManeLock(c, pt[0], pt[1] + 1.2, 8.0 + (i % 2) * 2.2, lAng, 3.2, 1.0, fillStyle);
  }
  // Organic serrated rear collar locks curving DOWN-BACK along the concave shoulder edge (DESTROYS any straight line!)
  const rearBorder = [withersTip, shConcave1, shConcave2, chestSide];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const segF = t * (rearBorder.length - 1);
    const si = min(rearBorder.length - 2, floor(segF));
    const pt = mixPt(rearBorder[si], rearBorder[si + 1], segF - si);
    const lAng = mix(backAng - 0.38, PI * 0.68 - r * 0.52, t) + sway * 0.02;
    drawManeLock(c, pt[0] + 2.0, pt[1], 7.8 + (i % 3) * 1.8, lAng, 3.0, 0.9, fillStyle);
  }
  // Thick hanging chest/brisket locks draping smoothly down the front breast
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const pt = mixPt(chestSide, frontBreast, 0.12 + t * 0.84);
    const lAng = PI * 0.56 + (t - 0.5) * 0.36 - r * 0.65 + sway * 0.025;
    const lockLen = min(13.5, max(5.0, (GROUND_Y - 2) - pt[1]));
    drawManeLock(c, pt[0], pt[1] - 2.0, lockLen, lAng, 3.6, (t - 0.5) * 1.4, fillStyle);
  }
}

function paintRoyalManeDetails(c, rig, P, napePt, throatPt, scapPeak) {
  const sway = (rig.maneSway || 0) * 2.6;
  const r = rig.rear || 0;
  const pr = rig.prone || 0;
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const twistShift = twistAmp > 0.01 ? sin(twistPh) * twistAmp * 3.8 : 0;
  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];

  const napeTop     = [napePt[0] + 8, napePt[1] - 2];
  const withersTip  = P(0.70, -21.5 + twistShift * 0.30);
  const shConcave1  = P(0.79, -12.5 + twistShift * 0.40);
  const shConcave2  = P(0.86,   1.5 + twistShift * 0.35);
  const chestSide   = P(0.91,  18.5 - pr * 5 + r * 3);
  const brisketBot  = clampG(P(0.99, 34.5 - pr * 10 + r * 4));
  const frontBreast = clampG(P(1.08, 21.0 - pr * 8 + r * 5));

  c.save();
  // 1) Rich multi-stop sunlit-amber to deep-espresso mane base volume
  const mg = c.createLinearGradient(napeTop[0], napeTop[1] - 6, brisketBot[0], brisketBot[1] + 6);
  mg.addColorStop(0.00, PAL.maneAmb);
  mg.addColorStop(0.26, PAL.maneMid);
  mg.addColorStop(0.58, PAL.maneDark);
  mg.addColorStop(0.84, PAL.maneDeep);
  mg.addColorStop(1.00, PAL.maneTip);
  fillRoyalManeSilhouette(c, rig, P, napePt, throatPt, scapPeak, mg);

  const { ang } = trunkFrame(rig);
  const backAng = ang + PI;

  // 2) Cohesive feathered rear border locks blending smoothly onto golden shoulder skin (ZERO straight triangle edge!)
  const rearBorder = [withersTip, shConcave1, shConcave2, chestSide];
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const segF = t * (rearBorder.length - 1);
    const si = min(rearBorder.length - 2, floor(segF));
    const pt = mixPt(rearBorder[si], rearBorder[si + 1], segF - si);
    const lAng = mix(backAng - 0.38, PI * 0.66 - r * 0.52, t) + sway * 0.02;
    const baseC = t > 0.65 ? PAL.maneDeep : (t > 0.32 ? PAL.maneDark : PAL.maneMid);
    const hiC   = t > 0.65 ? PAL.maneDark : (t > 0.32 ? PAL.maneMid  : PAL.maneAmb);
    drawCohesiveManeWave(c, pt[0] + 3.0, pt[1], 8.6 + (i % 3) * 1.8, lAng, 3.0, 1.0, baseC, hiC);
  }

  // 3) Lush hanging brisket/chest locks draping down the front breast
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const base = mixPt(chestSide, frontBreast, 0.10 + t * 0.86);
    const lAng = PI * 0.56 + (t - 0.5) * 0.38 - r * 0.65 + sway * 0.025;
    const len = min(14.0, max(5.5, (GROUND_Y - 2) - base[1] + 2));
    drawCohesiveManeWave(c, base[0], base[1] - 4.0, len, lAng, 3.4, (t - 0.5) * 1.6, PAL.maneDeep, PAL.maneDark);
  }

  // 4) Dense flowing mid-mane interior waves + fine 1px directional curved hair strands (like african_male_lion_16bit_sheet_v3!)
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const base = mixPt([napeTop[0] - 2, napeTop[1] + 3], [throatPt[0] + 2, throatPt[1] - 4], t);
    const lAng = mix(backAng - 0.44, PI * 0.60 - r * 0.52, t) + sway * 0.02;
    const baseC = t > 0.62 ? PAL.maneDeep : (t > 0.30 ? PAL.maneDark : PAL.maneMid);
    const hiC   = t > 0.62 ? PAL.maneDark : (t > 0.30 ? PAL.maneAmb  : PAL.maneHi);
    drawCohesiveManeWave(c, base[0], base[1], 11.5 + (i % 2) * 2.5, lAng, 3.2, 1.2, baseC, hiC);
  }

  // Fine pixel-art hair grooves following curved neck-to-chest gravity flow
  for (let i = 0; i < 36; i++) {
    const t = hash01(i * 19.7 + 2);
    const depth = hash01(i * 31.3 + 5);
    const leftPt  = mixPt(withersTip, chestSide, t);
    const rightPt = mixPt(napeTop, frontBreast, t);
    const pt = mixPt(leftPt, rightPt, 0.18 + depth * 0.72);
    const fAng = mix(backAng - 0.48, PI * 0.58 - r * 0.55, t) + (hash01(i * 13.1) - 0.5) * 0.22;
    const col = i % 3 === 0
      ? (t < 0.45 ? PAL.maneHi : PAL.maneAmb)
      : (i % 3 === 1 ? PAL.maneMid : PAL.maneTip);
    drawFurStrand(c, pt[0], pt[1], fAng, 6.2 + (i % 3) * 1.8, 1.0, col, 0.18);
  }
  c.restore();
}

// =========================================================================
// PASS 2 (Z=1): UNIFIED NEAR BODY MASS (Tail + Golden Muscular Torso + Royal Mane + NearHind [+ Quad NearFront])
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
  const napeIn   = headPoint(rig, meta.nape[0] + 22, meta.nape[1] + 15);
  const throatIn = headPoint(rig, meta.throat[0] + 12, meta.throat[1] - 18);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 4);

  const scapPeak = P(0.84, -29 - scap - arch * 0.35 + r * 4);
  const napeMid = [
    mix(scapPeak[0], napePt[0], 0.50),
    mix(scapPeak[1], napePt[1], 0.44) - 2.6,
  ];
  const chestFront = P(0.96, 23 + swell * 0.4 + r * 5);
  const brisketPt = [
    mix(chestFront[0], throatPt[0], 0.52) - 1.5,
    mix(chestFront[1], throatPt[1], 0.52) - 0.5,
  ];
  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];

  // Sleek, taut athletic African Lion torso silhouette (tucked feline waist + deep muscular ribcage!)
  const torsoPts = [
    P(-0.22,  2),
    P(-0.18, -16),
    P(-0.04, -23.5 - arch * 0.35),
    P( 0.24, -22.5 - arch * 0.90),
    P( 0.52, -23.0 - arch * 0.95),
    scapPeak,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P(0.74, 24.5 + swell + sag * 0.5 + r * 4)),
    clampG(P(0.50, 21.5 + swell * 0.8 + sag + cr * 1.5)),
    clampG(P(0.24, 15.5 + sag * 0.7)), // Classic sleek tucked lion athletic waist!
    clampG(P(0.02, 16.5)),
    P(-0.16, 13.5),
  ];

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  // 1) MERGE ALL NEAR SILHOUETTES FIRST (ZERO seams between tail, torso, mane, and near limbs!)
  fillTailSilhouette(mctx, rig, P, PAL.goldMid);
  traceSmooth(mctx, torsoPts);
  mctx.fillStyle = PAL.goldMid;
  mctx.fill();

  fillLegSilhouette(mctx, nearHind, rig, PAL.goldMid);
  // Anatomical flank web fusing hind thigh cleanly into tucked waist
  mctx.beginPath();
  mctx.moveTo(P(0.26, 14)[0], P(0.26, 14)[1]);
  mctx.quadraticCurveTo(mix(P(0.14, 14)[0], nearHind.joint[0], 0.52), mix(P(0.14, 14)[1], nearHind.joint[1], 0.45), nearHind.joint[0] + 6, nearHind.joint[1]);
  mctx.lineTo(nearHind.root[0] - 12, nearHind.root[1]);
  mctx.lineTo(P(-0.16, -6)[0], P(-0.16, -6)[1]);
  mctx.closePath();
  mctx.fill();

  if (mergeNearFront) {
    fillLegSilhouette(mctx, nearFront, rig, PAL.goldMid);
    const [elx, ely] = nearFront.joint;
    mctx.beginPath();
    mctx.moveTo(P(0.58, 22)[0], P(0.58, 22)[1]);
    mctx.quadraticCurveTo(mix(P(0.68, 22)[0], elx, 0.55), mix(P(0.68, 22)[1], ely, 0.50), elx - 4, ely);
    mctx.lineTo(nearFront.root[0] + 10, nearFront.root[1]);
    mctx.lineTo(P(0.86, -12)[0], P(0.86, -12)[1]);
    mctx.closePath();
    mctx.fill();
  }

  // Merge jagged Royal Mane Silhouette into the SAME unified mask so 1px dark umber outline hugs every mane lock!
  fillRoyalManeSilhouette(mctx, rig, P, napePt, throatPt, scapPeak, PAL.maneMid);

  // 2) PAINT ALL SHADING, MUSCLE ANATOMY, CREAM UNDERSIDE, TAIL TUFT & LAYERED MANE INSIDE MASK!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  const topP = P(0.46, -34 - scap);
  const botP = P(0.46, 28);
  const furG = mctx.createLinearGradient(topP[0], topP[1], botP[0], botP[1]);
  furG.addColorStop(0.00, PAL.goldHi);
  furG.addColorStop(0.28, PAL.goldLit);
  furG.addColorStop(0.62, PAL.goldMid);
  furG.addColorStop(0.86, PAL.goldFlank);
  furG.addColorStop(1.00, PAL.goldDark);
  mctx.fillStyle = furG;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Soft natural warm sand-gold underside belly shading (ZERO sharp white tape bar — blends seamlessly like african_male_lion_16bit_sheet_v3!)
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const bTwist = (u) => twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(u, 0, 1)) * 2.0) * twistAmp * 4.5 : 0;

  softShade(mctx, P(0.44, 17.5 + bTwist(0.44)), 34, 8.5, 236, 206, 150, 0.46, ang);
  softShade(mctx, P(0.44, 22.0 + bTwist(0.44)), 34, 6.0, 118, 76, 36, 0.36, ang);

  // Subtle 3D anatomical muscle modeling (ripped stripeless lion coat!)
  // Sunlit dorsal back ridge & muscular rump crest
  softShade(mctx, P(0.36, -15 + bTwist(0.36)), 32, 11, 246, 206, 136, 0.42, ang);
  softShade(mctx, P(0.02, -13 + bTwist(0.02)), 24, 14, 242, 198, 128, 0.36, ang - 0.08);
  // Subtle ribcage oblique muscle shadow & tucked waist hollow
  softShade(mctx, P(0.38, 6 + bTwist(0.38)), 26, 10, 124, 78, 34, 0.28, ang + 0.08);
  softShade(mctx, P(0.18, 9 + bTwist(0.18)), 16, 10, 114, 68, 28, 0.32, ang - 0.22);
  // Sculpted shoulder deltoid highlight (just below mane edge!)
  if (mergeNearFront) {
    const [shx, shy] = nearFront.root;
    const [elx, ely] = nearFront.joint;
    softShade(mctx, [mix(shx, elx, 0.36) + 3, mix(shy, ely, 0.36) - 2], 12, 16, 242, 196, 124, 0.34, atan2(ely - shy, elx - shx));
    softShade(mctx, [mix(shx, elx, 0.54) - 8, mix(shy, ely, 0.54) + 4], 11, 16, 106, 62, 26, 0.32, atan2(ely - shy, elx - shx));
  }

  // 3) Tail shading & iconic dark-espresso teardrop bushy tail tuft!
  paintTailDetails(mctx, rig);

  // 4) Fine directional 1px short sunlit savanna lion fur grain across torso & flanks
  mctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const u = -0.20 + hash01(i * 19.3 + 3) * 0.88;
    const v = -22 + hash01(i * 29.7 + 7) * 42;
    const pt = P(u, v + bTwist(u) * 0.6);
    const furAng = ang + PI * 0.76 + (hash01(i * 11.1) - 0.5) * 0.20 - r * 0.32;
    const isBelly = v > 13 && u > 0.20;
    const col = isBelly
      ? 'rgba(232, 212, 170, 0.44)'
      : (v < -8 ? 'rgba(246, 206, 136, 0.44)' : 'rgba(134, 84, 38, 0.32)');
    drawFurStrand(mctx, pt[0], pt[1], furAng, 4.2 + (i % 3) * 0.9, 0.95, col, 0.08);
  }

  // 5) Limb details (prone folded thigh gets clean sunlit cover so ZERO overlap mud!)
  if ((rig.prone || 0) > 0.35) {
    mctx.save();
    mctx.strokeStyle = 'rgba(54, 30, 14, 0.38)';
    mctx.lineWidth = 4.2;
    mctx.lineCap = 'round';
    mctx.beginPath();
    mctx.moveTo(nearHind.root[0], nearHind.root[1] + 2);
    mctx.quadraticCurveTo(nearHind.joint[0] + 4, nearHind.joint[1] + 3, nearHind.hock[0], nearHind.hock[1] + 2);
    mctx.stroke();
    const hg = mctx.createLinearGradient(nearHind.joint[0], nearHind.joint[1] - 12, nearHind.hock[0], nearHind.sole[1]);
    hg.addColorStop(0.00, PAL.goldHi);
    hg.addColorStop(0.45, PAL.goldMid);
    hg.addColorStop(1.00, PAL.goldDark);
    fillLegSilhouette(mctx, nearHind, rig, hg);
    mctx.restore();
  }
  paintLegInteriorDetails(mctx, nearHind, false, rig);
  if (mergeNearFront) {
    if ((rig.prone || 0) > 0.35) {
      mctx.save();
      const fg = mctx.createLinearGradient(nearFront.root[0], nearFront.root[1] - 10, nearFront.ankle[0], nearFront.sole[1]);
      fg.addColorStop(0.00, PAL.goldLit);
      fg.addColorStop(0.55, PAL.goldMid);
      fg.addColorStop(1.00, PAL.goldDark);
      fillLegSilhouette(mctx, nearFront, rig, fg);
      mctx.restore();
    }
    paintLegInteriorDetails(mctx, nearFront, false, rig);
  }

  // 6) LAYERED ROYAL MANE PAINTED CLEANLY OVER NECK, WITHERS & HANGING CHEST!
  paintRoyalManeDetails(mctx, rig, P, napePt, throatPt, scapPeak);

  // 7) Per-zone YouTube-safe organic lion wounds
  drawLionTorsoWounds(mctx, rig, P);

  mctx.restore();

  // 8) Retractable 10cm razor claws on near hind [& merged near front]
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
// PASS 3 (Z=3 BIPEDAL / SLASH): 100% OPAQUE FOREGROUND NEAR ARM (IRONCLAD Z-DEPTH!)
// =========================================================================
function drawRaisedNearArmForeground(targetCtx, leg, rig, fastEcho = false) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;

  // Cast shadow onto chest mane directly behind raised near arm
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  targetCtx.strokeStyle = 'rgba(28, 14, 6, 0.36)';
  targetCtx.lineWidth = 14;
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

  fillLegSilhouette(lctx, leg, rig, PAL.goldMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 26;
  const maxX = max(rx, jx, ax, sx) + 26;
  const minY = min(ry, jy, ay) - 24;
  const maxY = max(leg.groundY, ay, sy) + 28;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 15, midY + 8, midX + 15, midY - 8);
  cylG.addColorStop(0.00, PAL.goldDark);
  cylG.addColorStop(0.28, PAL.goldMid);
  cylG.addColorStop(0.68, PAL.goldLit);
  cylG.addColorStop(1.00, PAL.goldHi);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  paintLegInteriorDetails(lctx, leg, false, rig);
  lctx.restore();

  // Crisp subtle lower forearm edge contour separating golden arm clearly from chest mane
  const faDx = ax - jx, faDy = ay - jy;
  const faLen = hypot(faDx, faDy) || 1;
  const fnx = -faDy / faLen, fny = faDx / faLen;
  const lowSign = fny > 0 ? 1 : -1;
  lctx.save();
  lctx.strokeStyle = 'rgba(33, 19, 11, 0.72)';
  lctx.lineWidth = 1.4;
  lctx.lineCap = 'round';
  lctx.beginPath();
  lctx.moveTo(jx + fnx * lowSign * 10.2, jy + fny * lowSign * 10.2);
  lctx.lineTo(ax + fnx * lowSign * 7.8, ay + fny * lowSign * 7.8);
  lctx.stroke();
  lctx.restore();

  drawLegClaws(lctx, leg, false, rig);

  if (!fastEcho) {
    const { x0, y0, w, h } = lionBufBounds(rig);
    quantizeCanvasRect(lctx, x0, y0, w, h);
  }

  // Feather ONLY extreme back-top 10% socket edge over shoulder mane (NEVER exposes pale halo!)
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  lctx.save();
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'destination-out';
  const sockG = lctx.createLinearGradient(rx - ux * 10, ry - uy * 10, rx + ux * (uLen * 0.10), ry + uy * (uLen * 0.10));
  sockG.addColorStop(0.00, 'rgba(0,0,0,0.84)');
  sockG.addColorStop(0.55, 'rgba(0,0,0,0.22)');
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
// PASS 4 (Z=2): SEAMLESS 2D PIXEL HEAD + DUAL-EYE SHADED BLINK + 3D headYaw!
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
    // Warm golden-tawny shaded lion eyelid gradient (matches brow & cheek fur 1:1!)
    const lidG = c.createLinearGradient(0, topY, 0, lidBottomY + 2);
    lidG.addColorStop(0.00, '#784c24');
    lidG.addColorStop(0.30, '#b88246');
    lidG.addColorStop(0.65, '#cfa05c');
    lidG.addColorStop(0.88, '#7a4d24');
    lidG.addColorStop(1.00, '#26140a');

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
      loG.addColorStop(0.00, '#623c1c');
      loG.addColorStop(0.35, '#b68448');
      loG.addColorStop(1.00, '#d8aa66');
      c.fillStyle = loG;
      c.fillRect(-eye.rx - 2, loTopY, (eye.rx + 2) * 2, eye.ry * 2.4);
    }

    c.strokeStyle = '#21130b';
    c.lineWidth = 2.0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-eye.rx * 0.90, lidBottomY - 0.5);
    c.quadraticCurveTo(0, lidBottomY + 2.2 * b, eye.rx * 0.92, lidBottomY + 0.2);
    c.stroke();
    c.restore();
  }
}

function drawLionHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const hYaw = rig.headYaw || 0;
  const hYawVel = rig.headYawVel || 0;
  const headPct = normalizeDamage(rig.damage).head;

  // Seamless 3D Head-Yaw Turn on 2D Body using feature-warped 33-angle lion-head-turn.png!
  if (hYaw > 0.035 && turnHeadSheetReady && cleanTurnHeadSheet) {
    const uTurn = clamp(hYaw / PI, 0, 1);
    const tIdx = clamp(round(uTurn * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
    const sx = tIdx * HEAD_CELL_W;
    const tSin = clamp(sin(min(hYaw, PI * 0.5)), 0, 1);
    const depthPop = 1 + tSin * 0.068;
    const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
    const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
    const ax = mix(HEAD_ANCHOR_X, 82, tSin) * HEAD_DRAW_SCALE * depthPop;
    const ay = mix(HEAD_ANCHOR_Y, 83, tSin) * HEAD_DRAW_SCALE * depthPop;

    let headSrc = cleanTurnHeadSheet;
    let srcX = sx;
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.globalCompositeOperation = 'source-over';
      hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawLionHeadCellWounds(hctx, 'front', headPct, dmgNorm.seed);
      hctx.restore();
      headSrc = headFxCanvas;
      srcX = 0;
    }

    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.translate(rig.headSocket[0], rig.headSocket[1]);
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
      drawLionHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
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

  // Soft cohesive downward-cascading hair wisps blending the rear-bottom edge of head mane into body mane (ZERO porcupine spikes!)
  if (rig.expression !== 'front' && abs(hYaw) < 0.28) {
    c.save();
    const [hx, hy] = rig.headSocket;
    const sway = (rig.maneSway || 0) * 2.0;
    const seamPts = [
      [hx - 10, hy - 18,  9.0, PI * 0.78, 2.5, 0.8, PAL.maneMid,  PAL.maneAmb],
      [hx - 13, hy - 11, 10.0, PI * 0.74, 2.7, 0.9, PAL.maneMid,  PAL.maneAmb],
      [hx - 15, hy - 3,  10.4, PI * 0.70, 2.8, 1.0, PAL.maneDark, PAL.maneMid],
      [hx - 15, hy + 5,  10.4, PI * 0.66, 2.9, 1.0, PAL.maneDark, PAL.maneMid],
      [hx - 12, hy + 13, 10.2, PI * 0.62, 2.8, 0.9, PAL.maneDeep, PAL.maneDark],
      [hx - 7,  hy + 20,  9.6, PI * 0.58, 2.7, 0.7, PAL.maneDeep, PAL.maneDark],
      [hx - 1,  hy + 26,  9.0, PI * 0.54, 2.6, 0.6, PAL.maneDeep, PAL.maneDark],
    ];
    for (const [lx, ly, len, ang, bw, crv, cBase, cHi] of seamPts) {
      drawCohesiveManeWave(c, lx, ly, len, ang + sway * 0.02, bw, crv, cBase, cHi);
    }
    c.restore();
  }
}

// =========================================================================
// PASS 3B: TRUE 2.5D VOLUMETRIC ROTATING AFRICAN LION TORSO + FULL 3D ROYAL MANE (05 snap_turn!)
// =========================================================================
function drawVolumetricLionTurnTorso(targetCtx, rig) {
  const cY = cos(rig.yaw);
  const sY = sin(rig.yaw);
  const frontness = abs(sY);
  const [px, py] = rig.pelvis;
  const [mx, my] = rig.midSpine;
  const [shx, shy] = rig.shoulder;
  const [hcx, hcy] = rig.headCenter || rig.headSocket;
  const arch = rig.arch * 4.5;
  const swell = rig.breath * 1.6;
  const sag = rig.bellyLag * 0.8;
  const clampG = (y) => min(GROUND_Y - 2, y);

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  const rumpRx = mix(22, 23, frontness);
  const rumpRy = mix(24, 24, frontness);
  const shRx   = mix(24, 29, frontness); // Majestic broad lion mane & shoulder silhouette!
  const shRy   = mix(26, 28, frontness);
  const rumpCy = py - 2 + arch * 0.3;
  const shCy   = shy - 1 + swell * 0.3;
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 25 - arch) - 4;
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 24 + sag + swell));

  // 1) Rotating 3D sleek golden lion tail + dark teardrop tuft
  const pts = rig.tail;
  if (pts && pts.length >= 3) {
    const n = pts.length;
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], prev = pts[max(0, i - 1)], next = pts[min(n - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1];
      const d = hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      const rad = i === 0 ? 8.0 : mix(4.6, 2.9, i / (n - 1));
      left.push([p[0] + nx * rad, p[1] + ny * rad]);
      right.push([p[0] - nx * rad, p[1] - ny * rad]);
    }
    mctx.beginPath();
    mctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) mctx.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) mctx.lineTo(right[i][0], right[i][1]);
    mctx.closePath();
    mctx.fillStyle = PAL.goldMid;
    mctx.fill();
    // Teardrop tuft silhouette
    const pPrev = pts[n - 2], tip = pts[n - 1];
    const tAng = atan2(tip[1] - pPrev[1], tip[0] - pPrev[0]);
    oval(mctx, tip[0] + cos(tAng) * 5, tip[1] + sin(tAng) * 5, 8.5, 4.8, PAL.maneDeep, tAng);
  }

  // 2) Sleek golden muscular lion haunch, mid-trunk, and majestic thick mane collar!
  mctx.fillStyle = PAL.goldMid;
  mctx.beginPath(); mctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2); mctx.fill();
  if (abs(shx - px) > 2) {
    mctx.beginPath();
    mctx.moveTo(px - cY * 2, rumpCy - rumpRy + 2);
    mctx.quadraticCurveTo(mx, my - 23 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    mctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1));
    mctx.quadraticCurveTo(mx, clampG(my + 21 + sag), px - cY * 2, clampG(rumpCy + rumpRy - 2));
    mctx.closePath();
    mctx.fill();
  }
  mctx.beginPath(); mctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2); mctx.fill();

  // Thick 3D mane ruff silhouette hugging withers, shoulders & hanging chest during full 180° turn!
  const maneCx = mix(shx, hcx, 0.24);
  const maneCy = mix(shCy, hcy, 0.34) + 3;
  const maneRx = mix(30, 35, frontness);
  const maneRy = mix(30, 32, frontness);
  mctx.fillStyle = PAL.maneMid;
  mctx.beginPath(); mctx.ellipse(maneCx, maneCy, maneRx, maneRy, 0, 0, PI * 2); mctx.fill();
  for (let i = 0; i < 16; i++) {
    const a = -PI * 0.92 + (i / 15) * PI * 1.84;
    drawManeLock(mctx, maneCx + cos(a) * (maneRx * 0.76), maneCy + sin(a) * (maneRy * 0.76), 9.0, a + 0.14 * (cY >= 0 ? 1 : -1), 3.2, 0.7, PAL.maneDark);
  }

  // 3) Shade golden torso + layered 3D chestnut-espresso mane + tail tuft inside silhouette!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const leftEdge  = min(px - rumpRx, shx - shRx, maneCx - maneRx) - 8;
  const rightEdge = max(px + rumpRx, shx + shRx, maneCx + maneRx) + 8;
  const spanW = max(24, rightEdge - leftEdge);

  const cylV = mctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.goldHi);
  cylV.addColorStop(0.24, PAL.goldLit);
  cylV.addColorStop(0.52, PAL.goldMid);
  cylV.addColorStop(0.76, PAL.goldFlank);
  cylV.addColorStop(0.92, PAL.goldDark);
  cylV.addColorStop(1.00, PAL.goldDeep);
  mctx.fillStyle = cylV;
  mctx.fillRect(leftEdge - 60, topY - 10, spanW + 120, (botY - topY) + 40);

  // Cylindrical 3D limb-darkening & sliding sunset highlight (creates true 3D rotating-volume illusion!)
  const cylH = mctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.24 + frontness * 0.36;
  const sunPos = clamp(0.50 + cY * 0.18, 0.26, 0.74);
  cylH.addColorStop(0.00, `rgba(42, 22, 10, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(max(0.06, sunPos - 0.26), `rgba(56, 30, 14, ${(edgeDark * 0.32).toFixed(3)})`);
  cylH.addColorStop(sunPos, 'rgba(250, 214, 144, 0.24)');
  cylH.addColorStop(min(0.94, sunPos + 0.26), `rgba(56, 30, 14, ${(edgeDark * 0.36).toFixed(3)})`);
  cylH.addColorStop(1.00, `rgba(42, 22, 10, ${(edgeDark * 0.88).toFixed(3)})`);
  mctx.fillStyle = cylH;
  mctx.fillRect(leftEdge, topY - 10, spanW, (botY - topY) + 24);
  // Subtle depth-recession shade on receding rump when lion faces toward camera (90°!)
  if (frontness > 0.25) {
    softShade(mctx, [px, rumpCy], rumpRx * 1.15, rumpRy * 1.15, 44, 24, 12, frontness * 0.42);
  }

  // Soft feathered warm sand-gold underside belly shading (ZERO sharp white oval!)
  if (abs(shx - px) > 10) {
    softShade(mctx, [mx, clampG(my + 17 + sag * 0.5)], abs(shx - px) * 0.36, 7.5, 236, 206, 150, 0.44);
    softShade(mctx, [mx, clampG(my + 22 + sag * 0.5)], abs(shx - px) * 0.36, 5.5, 118, 76, 36, 0.34);
  }

  // Paint rich 3D rotating chestnut-espresso Royal Mane over front torso/withers/chest!
  const mg3 = mctx.createLinearGradient(maneCx, maneCy - maneRy, maneCx, maneCy + maneRy);
  mg3.addColorStop(0.00, PAL.maneAmb);
  mg3.addColorStop(0.32, PAL.maneMid);
  mg3.addColorStop(0.68, PAL.maneDark);
  mg3.addColorStop(1.00, PAL.maneTip);
  mctx.fillStyle = mg3;
  mctx.beginPath(); mctx.ellipse(maneCx, maneCy, maneRx * 1.02, maneRy * 1.02, 0, 0, PI * 2); mctx.fill();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2;
    const radF = 0.48 + (i % 3) * 0.16;
    const colBase = sin(a) < -0.15 ? PAL.maneMid : (sin(a) > 0.30 ? PAL.maneDeep : PAL.maneDark);
    const colHi   = sin(a) < -0.15 ? PAL.maneHi  : (sin(a) > 0.30 ? PAL.maneDark : PAL.maneAmb);
    drawCohesiveManeWave(mctx, maneCx + cos(a) * maneRx * radF, maneCy + sin(a) * maneRy * radF, 10.5, a + 0.18, 3.2, 0.9, colBase, colHi);
  }
  for (let i = 0; i < 22; i++) {
    const a = hash01(i * 17.3) * PI * 2;
    const rF = 0.25 + hash01(i * 29.1) * 0.65;
    drawFurStrand(mctx, maneCx + cos(a) * maneRx * rF, maneCy + sin(a) * maneRy * rF, PI * 0.52 + (cos(a) * 0.45), 6.5, 1.0, i % 2 ? PAL.maneAmb : PAL.maneTip, 0.16);
  }

  paintTailDetails(mctx, rig);
  softShade(mctx, [hcx, hcy + 20], 24 + frontness * 8, 10, 42, 20, 10, 0.34 + frontness * 0.22);
  mctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawLionHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  const depthPop = 1 + sin(rig.yaw) * 0.11; // Real 3D forward perspective swell as head swings toward camera!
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
    drawLionHeadCellWounds(hctx, 'front', dmgNorm.head, dmgNorm.seed);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

// =========================================================================
// UNIFIED PIXEL QUANTIZATION & SINGLE 1PX WARM-UMBER EXTERIOR INK OUTLINE
// =========================================================================
function lionBufBounds(rig) {
  const top = min(rig.headSocket[1], rig.shoulder[1], rig.pelvis[1], rig.tail[rig.tail.length - 1][1]) - 72;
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

function quantizeLionBody(rig) {
  const { x0, y0, w, h } = lionBufBounds(rig);
  quantizeCanvasRect(bctx, x0, y0, w, h);
}

function finalizeUnifiedSilhouette(rig) {
  const { x0, y0, w, h } = lionBufBounds(rig);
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
      if (luma > 38) needsInk[i] = 1;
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
    c.fillRect(kx - 8, gY - 114, 16, 22); c.strokeRect(kx - 8.5, gY - 114.5, 17, 23);
    c.fillRect(kx - 10, gY - 91, 20, 40); c.strokeRect(kx - 10.5, gY - 91.5, 21, 41);
    c.fillRect(kx - 8, gY - 51, 6, 51); c.fillRect(kx + 2, gY - 51, 6, 51);
    c.fillStyle = '#ffdf9a'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('김평균 C', kx, gY - 127); c.fillText('174cm·75kg', kx, gY - 118);
  }
  if (mode === 'gorilla' || mode === 'all') {
    const gx = mode === 'all' ? 372 : 386;
    c.strokeStyle = '#70ffdf'; c.fillStyle = 'rgba(112, 255, 223, 0.22)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(gx, gY - 46, 26, 24, -0.35, 0, PI * 2); c.fill(); c.stroke();
    c.fillRect(gx - 22, gY - 34, 11, 34); c.fillRect(gx + 10, gY - 34, 12, 34);
    c.fillStyle = '#70ffdf'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('실버백 X', gx, gY - 82); c.fillText('220kg', gx, gY - 73);
  }
  if (mode === 'tiger') {
    const tx = 374;
    c.strokeStyle = '#ff9842'; c.fillStyle = 'rgba(255, 152, 66, 0.20)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(tx, gY - 76, 54, 24, -0.05, 0, PI * 2); c.fill(); c.stroke();
    c.fillRect(tx - 38, gY - 56, 12, 56); c.fillRect(tx + 24, gY - 56, 12, 56);
    c.fillStyle = '#ffbc6b'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('시베리아 호랑이 X+ (270kg)', tx, gY - 108);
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
    c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, PI * 2); c.fill();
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
  dot(rig.pelvis, '#ff6b6b', 3); dot(rig.shoulder, '#ff6b6b', 3); dot(rig.headSocket, '#ff4757', 3.4);
  const lm = getBreathLandmarks(rig);
  dot(lm.nearNostril, '#70ffdf', 2.0); dot(lm.mouth, '#ff9ff3', 2.0);
  c.restore();
}

function renderLionIntoBuffer(rig, fastEcho = false) {
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  // Branch A: True 2.5D Cylindrical Turnaround (05 snap_turn!)
  if (rig.yaw !== null && rig.yaw !== undefined) {
    const sortedLegs = rig.legs.slice().sort((a, b) => (a.depthZ || 0) - (b.depthZ || 0));
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) < -2) drawFarLimb(bctx, leg, rig);
    }
    drawVolumetricLionTurnTorso(bctx, rig);
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) >= -2) {
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, BUF_W, BUF_H);
        lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
        lctx.globalCompositeOperation = 'source-over';
        fillLegSilhouette(lctx, leg, rig, PAL.goldMid);
        lctx.save();
        lctx.globalCompositeOperation = 'source-atop';
        const cyl = lctx.createLinearGradient(leg.root[0] - 12, leg.root[1], leg.ankle[0] + 12, leg.ankle[1]);
        cyl.addColorStop(0.0, PAL.goldHi); cyl.addColorStop(0.55, PAL.goldMid); cyl.addColorStop(1.0, PAL.goldDark);
        lctx.fillStyle = cyl; lctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        paintLegInteriorDetails(lctx, leg, false, rig);
        lctx.restore();
        drawLegClaws(lctx, leg, false, rig);
        bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.drawImage(legCanvas, 0, 0); bctx.restore();
        bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
      }
    }
    if (!fastEcho) {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      quantizeLionBody(rig);
      bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
    }
    drawTurnHeadIntoBuf(bctx, rig);
    if (!fastEcho) {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      finalizeUnifiedSilhouette(rig);
    }
    return;
  }

  // Branch B: Standard 2D Unified Organic-Mesh Pipeline
  const raisedNearArm = (rig.legs[3].bipedalArm || 0) > 0.25;

  // Z=0: Far Limbs strictly behind torso
  drawFarLimb(bctx, rig.legs[0], rig, fastEcho);
  drawFarLimb(bctx, rig.legs[1], rig, fastEcho);

  // Z=1: Unified Golden Muscular Lion Mass + Royal Mane Collar + Tail Tuft
  drawUnifiedNearBodyMass(bctx, rig, !raisedNearArm);

  if (!fastEcho) {
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    quantizeLionBody(rig);
  }

  // Z=2: 2D Pixel Head (or 33-angle 3D headYaw) + Dual-Eye Shaded Blink + Bridging Mane Locks
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawLionHeadIntoBuf(bctx, rig);

  // Z=3: 100% OPAQUE Raised Near Arm strictly IN FRONT OF mane, chest & far arm!
  if (raisedNearArm) {
    drawRaisedNearArmForeground(bctx, rig.legs[3], rig, fastEcho);
  }

  if (!fastEcho) {
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    finalizeUnifiedSilhouette(rig);
  }
}

export function paintLionEcho(ctx, rig, alpha = 0.22) {
  if (alpha < 0.03) return;
  const flipLeft = rig.facing < 0;
  // Lightweight GPU-only echo (skips CPU getImageData quantization/outline loops -> 15x faster, 0 lag!)
  renderLionIntoBuffer(rig, true);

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

export function paintLion(ctx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const landmarks = getBreathLandmarks(rig);
  const flipLeft = rig.facing < 0;

  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  const airFade = clamp(1 - (rig.airY || 0) / 85, 0.22, 1);
  const r = rig.rear || 0;
  const shCx = mix(rig.cx + 4, rig.pelvis[0] + 6, r);
  const shRx = mix(84 * (1 + (rig.spineStretch || 0) * 0.4), 46, r) * mix(0.75, 1, airFade);
  oval(ctx, shCx, GROUND_Y + 1, shRx, 6.0 * airFade, `rgba(26, 16, 8, ${(0.36 * airFade).toFixed(2)})`);
  for (const leg of rig.legs) {
    const a = clamp(1 - leg.lift / 32) * (leg.far ? 0.24 : 0.44);
    if (a > 0.04) oval(ctx, leg.sole[0], leg.groundY + 0.5, 12.5, 2.8, `rgba(22, 12, 6, ${a.toFixed(2)})`);
  }
  ctx.restore();

  renderLionIntoBuffer(rig);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (flipLeft) {
    ctx.translate(round(rig.cx * BUF_SCALE * 2), 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bufCanvas, 0, 0);
  ctx.restore();

  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  drawLionPhysicalFX(ctx, rig, landmarks, showFx);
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
