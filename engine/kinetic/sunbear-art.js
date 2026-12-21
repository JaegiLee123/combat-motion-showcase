import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
// Malayan Sun Bear (S Rank · 65 kg · 1.4m · Borneo Rainforest) Unified Organic-Mesh 16-Bit Pixel Renderer
// Built from Line 1 with ALL 14 Distilled Quality Invariants:
//   1) UNIFIED NEAR BODY MASS: Stubby Tail Nub + Stocky Muscular Jet-Black Velvet Torso + Golden U-Shaped Chest Sun Patch
//      + Loose Neck/Rump Skin Folds + Near Plantigrade Hind [+ Quadruped Near Front] fused BEFORE shading!
//   2) CHARCOAL-INDIGO 3D VELVET COAT: Exact sampled RGB tones from malayan_sun_bear_pixel_sheet (reads sharply on rainforest backdrop!).
//   3) ICONIC GOLDEN-ORANGE HORSESHOE SUN PATCH: Jagged furry-edged crescent on chest (both 2D quadruped/bipedal & rotating 2.5D!).
//   4) MASSIVE 10cm PALE IVORY SICKLE CLAWS + 25cm EXTENDABLE PINK PREHENSILE TONGUE (06 tongue_honey_lick!).
//   5) IRONCLAD ARM Z-DEPTH (Z=3 100% opaque raised arm) + PIXEL-ACCURATE DUAL-EYE SHADED BLINK + FAST GPU ECHOES!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './sunbear-rig.js?v=20261221_092647_codex';
import { drawSunBearTorsoWounds, drawSunBearLegWounds, drawSunBearHeadCellWounds, normalizeDamage } from './sunbear-wounds.js?v=20261221_092647_codex';
import { drawSunBearPhysicalFX } from './sunbear-fx.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round, pow } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette sampled from malayan_sun_bear_pixel_sheet_1797686141025 & sunbear-heads-v2.png!
const PAL = {
  ink:         '#0e1017',
  inkRgb:      [14, 16, 23],
  // Sleek jet-black short velvet fur with cool charcoal-indigo volumetric highlights
  furHi:       '#4c5266',
  furLit:      '#383e4e',
  furMid:      '#272c38',
  furFlank:    '#1d212b',
  furDark:     '#141720',
  furDeep:     '#0c0e14',
  // Recessed far-side limb tones
  farFurHi:    '#2b303d',
  farFurMid:   '#1b1f29',
  farFurDark:  '#10121a',
  // Iconic golden-orange U-shaped horseshoe chest sun patch (`태양 무늬`)
  sunHi:       '#fae094',
  sunLit:      '#f0bd52',
  sunMid:      '#d9912a',
  sunDark:     '#9c5918',
  // Massive 10cm curved pale ivory sickle claws
  clawHi:      '#fff8e4',
  clawMid:     '#d6c096',
  clawDark:    '#241b12',
  // 25cm pink prehensile honey tongue
  tongueHi:    '#f8a4b8',
  tongueMid:   '#de6d88',
  tongueDark:  '#8f364d',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 76;
const HEAD_ANCHOR_Y = 82;
const HEAD_DRAW_SCALE = 0.445; // Compact proportional sun bear skull (~65kg!)

// Exact 0.5px pixel landmarks, DUAL-EYE sockets & PER-CELL CRANIUM SCALE CALIBRATION (measured from sunbear-heads-v2.png!)
// Guarantees ZERO skull ballooning/shrinking when switching normal <-> fierce <-> roar <-> bite <-> hurt <-> tired!
const CELL_META = {
  normal: {
    idx: 0, scaleMul: 1.000, anchorY: 82, nape: [52, 26], throat: [86, 138],
    eyes: [
      { cx:  93.5, cy: 61.5, rx: 10.5, ry: 6.8, rot:  0.04 },
      { cx: 136.5, cy: 61.5, rx:  8.2, ry: 6.5, rot: -0.04 },
    ],
    nostrilNear: [122, 86], nostrilFar: [134, 85], mouthSigh: [124, 108], mouth: [126, 106],
  },
  fierce: {
    idx: 1, scaleMul: 0.990, anchorY: 82, nape: [52, 26], throat: [86, 138],
    eyes: [
      { cx:  95.5, cy: 61.5, rx: 11.0, ry: 6.5, rot:  0.08 },
      { cx: 141.0, cy: 61.5, rx:  8.0, ry: 6.2, rot: -0.08 },
    ],
    nostrilNear: [128, 86], nostrilFar: [140, 85], mouthSigh: [126, 108], mouth: [130, 106],
  },
  roar: {
    idx: 2, scaleMul: 0.935, anchorY: 87, nape: [50, 26], throat: [84, 144], eyes: null,
    nostrilNear: [130, 66], nostrilFar: [142, 65], mouthSigh: [126, 104], mouth: [132, 102],
  },
  bite: {
    idx: 3, scaleMul: 0.915, anchorY: 87, nape: [50, 26], throat: [84, 144], eyes: null,
    nostrilNear: [136, 70], nostrilFar: [146, 69], mouthSigh: [130, 108], mouth: [136, 106],
  },
  hurt: {
    idx: 4, scaleMul: 0.970, anchorY: 83, nape: [52, 26], throat: [86, 138], eyes: null,
    nostrilNear: [130, 86], nostrilFar: [140, 85], mouthSigh: [126, 106], mouth: [130, 104],
  },
  tired: {
    idx: 5, scaleMul: 0.906, anchorY: 79, nape: [52, 26], throat: [86, 142],
    eyes: [
      { cx:  99.0, cy: 62.5, rx: 10.5, ry: 6.6, rot:  0.06 },
      { cx: 141.0, cy: 61.5, rx:  8.2, ry: 6.4, rot: -0.06 },
    ],
    nostrilNear: [132, 86], nostrilFar: [143, 85], mouthSigh: [128, 114], mouth: [132, 112],
  },
  front: {
    idx: 6, scaleMul: 0.978, anchorY: 82, nape: [96, 24], throat: [96, 144], eyes: null,
    nostrilNear: [90, 90], nostrilFar: [102, 90], mouthSigh: [96, 110], mouth: [96, 108],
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
  cv.width = img.width; cv.height = img.height;
  cv.getContext('2d').drawImage(img, 0, 0);
  return cv;
}

const pMainHead = new Promise((resolve) => {
  headImg.onload = () => { cleanHeadSheet = buildCleanHeadSheet(headImg); headSheetReady = true; resolve(); };
  headImg.onerror = () => resolve();
  headImg.src = new URL('../art/sunbear-heads-v2.png', import.meta.url).href;
});

const pTurnHead = new Promise((resolve) => {
  turnHeadImg.onload = () => { cleanTurnHeadSheet = buildCleanHeadSheet(turnHeadImg); turnHeadSheetReady = true; resolve(); };
  turnHeadImg.onerror = () => resolve();
  turnHeadImg.src = new URL('../art/sunbear-head-turn.png', import.meta.url).href;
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
  const meta = getCellMeta(rig.expression);
  const sc = HEAD_DRAW_SCALE * (meta.scaleMul || 1);
  const isFront = rig.expression === 'front';
  const anchorX = isFront ? 96 : HEAD_ANCHOR_X;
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

// Iconic 10cm Pale Ivory Sickle-Curved Malayan Sun Bear Claw (proportionally HUGE & razor curved!)
function drawSickleClaw(c, bx, by, ang, len, baseW, far, bendSign = 1) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy * bendSign, ny = dx * bendSign;
  const tipX = bx + dx * len + nx * (len * 0.24);
  const tipY = by + dy * len + ny * (len * 0.24);
  const midX = bx + dx * (len * 0.56) - nx * (len * 0.14);
  const midY = by + dy * (len * 0.56) - ny * (len * 0.14);

  c.save();
  c.beginPath();
  c.moveTo(bx - nx * baseW * 0.72, by - ny * baseW * 0.72);
  c.quadraticCurveTo(midX - nx * baseW * 0.34, midY - ny * baseW * 0.34, tipX, tipY);
  c.quadraticCurveTo(midX + nx * baseW * 0.44, midY + ny * baseW * 0.44, bx + nx * baseW * 0.58, by + ny * baseW * 0.58);
  c.closePath();
  c.fillStyle = far ? '#a89a82' : PAL.clawHi;
  c.fill();
  c.strokeStyle = PAL.clawDark;
  c.lineWidth = 0.85;
  c.stroke();
  c.restore();
}

function getLegSegs(leg) {
  if (leg.hind) {
    return [
      [leg.root,  leg.joint, 14.5, 11.2],
      [leg.joint, leg.ankle, 10.6,  8.2],
    ];
  }
  return [
    [leg.root,  leg.joint, 13.8, 10.4],
    [leg.joint, leg.ankle, 10.0,  7.8],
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

  // Broad plantigrade bear paw / curved climbing forepaw hull (true 2.5D 0° -> 90° -> 180° yaw orientation!)
  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.42) * 0.44;
    const pcx = ax + cos(pawAng) * 7.2;
    const pcy = ay + sin(pawAng) * 7.2;
    oval(c, pcx, pcy, 10.6, 8.2, fillStyle, pawAng);
    c.fillStyle = fillStyle;
    c.beginPath(); c.arc(ax, ay, 7.6, 0, PI * 2); c.fill();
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

    const baseF = leg.hind ? 13.8 : 13.2;
    const baseB = leg.hind ? 9.2 : 7.6; // Broad plantigrade bear heel on hind feet!
    const frontHalf = leg.hind ? 10.2 : 9.8;
    const rightExt = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseF, footDir) : mix(frontHalf, baseB, -footDir)) : baseF;
    const leftExt  = hasYaw ? (footDir >= 0 ? mix(frontHalf, baseB, footDir) : mix(frontHalf, baseF, -footDir)) : baseB;
    const fRight = rightExt;
    const fLeft  = -leftExt;
    const footRightTop = ft(fRight - (footDir >= 0 ? 1.2 : 0.2), footDir >= 0 ? -5.0 : -4.4);
    const footRightBot = ft(fRight, -0.3);
    const footLeftBot  = ft(fLeft, -0.3);
    const footLeftTop  = ft(fLeft + (footDir < 0 ? 1.2 : 0.2), footDir < 0 ? -5.0 : -4.4);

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

function paintLegInteriorDetails(c, leg, far, rig) {
  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);

  const uDx = jx - rx, uDy = jy - ry;
  const uAng = atan2(uDy, uDx);

  // 1) Seamless lower-limb volumetric shading (NEVER overpaint hip/shoulder root with hard circle -> ZERO 8x seam!)
  if (!far) {
    const midLower = mixPt(leg.joint, leg.ankle, 0.45);
    const lAng = atan2(ay - jy, ax - jx);
    softShade(c, [midLower[0] + 2.5, midLower[1] - 1.5], 7.5, 13, 92, 102, 126, 0.28, lAng);
    softShade(c, [midLower[0] - 4.5, midLower[1] + 2.0], 6.5, 12, 10, 12, 18, 0.30, lAng);
    const midUpper = mixPt(leg.root, leg.joint, 0.62);
    softShade(c, [midUpper[0] + 3.0, midUpper[1] - 1.0], 7.0, 11, 88, 98, 122, 0.22, uAng);
  }

  // 2) Short sleek velvet-black sheen strokes
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.3) / 14;
    const lat = (hash01(i * 17.1 + (leg.hind ? 5 : 23)) - 0.5) * 14;
    const fx = mix(rx, jx, t) + cos(uAng + PI * 0.5) * lat;
    const fy = mix(ry, jy, t) + sin(uAng + PI * 0.5) * lat;
    const col = !far && lat < 0 ? 'rgba(96, 106, 128, 0.38)' : 'rgba(12, 14, 20, 0.40)';
    drawFurStrand(c, fx, fy, uAng + (hash01(i * 9.3) - 0.5) * 0.16, 3.8, 0.9, col, 0.08);
  }
  c.restore();

  // 3) Crisp padded bear toe ridges (true 2.5D yaw-aware 0° -> 90° -> 180°!)
  if (biped <= 0.35) {
    const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
    const footDir = hasYaw ? cos(rig.yaw) : 1;
    const dirSign = footDir >= 0 ? 1 : -1;
    c.save();
    c.strokeStyle = far ? 'rgba(10, 12, 18, 0.80)' : 'rgba(72, 78, 94, 0.52)';
    c.lineWidth = 1.0;
    if (hasYaw && abs(footDir) < 0.46) {
      for (const tx of [-3.8, 0.0, 3.8]) {
        c.beginPath();
        c.moveTo(sx + tx, sy - 4.4);
        c.lineTo(sx + tx * 1.06, sy - 0.6);
        c.stroke();
      }
    } else {
      for (const tx of [2.4, 5.8, 9.2]) {
        c.beginPath();
        c.moveTo(sx + tx * dirSign, sy - 4.4);
        c.lineTo(sx + (tx + 1.0) * dirSign, sy - 0.6);
        c.stroke();
      }
    }
    c.restore();
  }

  if (rig) drawSunBearLegWounds(c, leg, rig, far);
}

function drawLegClaws(c, leg, far, rig) {
  const [ax, ay] = leg.ankle;
  const [sx, sy] = leg.sole;
  const biped = clamp(leg.bipedalArm || 0, 0, 1);
  const prone = rig ? clamp(rig.prone || 0, 0, 1) : 0;
  const clawsOut = clamp(leg.clawsOut ?? 0.72, 0.35, 1); // Sun bear's 10cm sickle claws are ALWAYS non-retractable & visible!
  const segs = getLegSegs(leg);
  const lastSeg = segs[segs.length - 1];
  const lAng = atan2(lastSeg[1][1] - lastSeg[0][1], lastSeg[1][0] - lastSeg[0][0]);

  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.42) * 0.44;
    const pcx = ax + cos(pawAng) * 10.6;
    const pcy = ay + sin(pawAng) * 10.6;
    const perpX = -sin(pawAng), perpY = cos(pawAng);
    const spread = leg.clawSpread || 1.12;
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * 3.4 * spread;
      const bx = pcx + perpX * off - cos(pawAng) * abs(k - 1.5) * 1.0;
      const by = pcy + perpY * off - sin(pawAng) * abs(k - 1.5) * 1.0;
      drawSickleClaw(c, bx, by, pawAng + 0.32 + (k - 1.5) * 0.14, (9.8 - abs(k - 1.5) * 0.45) * clawsOut, 1.9, far);
    }
  } else if (prone <= 0.42) {
    const hasYaw = rig && rig.yaw !== null && rig.yaw !== undefined;
    const footDir = hasYaw ? cos(rig.yaw) : 1;
    const dirSign = footDir >= 0 ? 1 : -1;
    c.save();
    if (leg.planted) { c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY - 0.2); c.clip(); }
    if (hasYaw && abs(footDir) < 0.48) {
      // Front-facing 90° sun bear paw: 4 symmetric forward-pointing sickle claws!
      const py = min(leg.groundY - 1.2, sy - 3.0);
      const xs = [-6.2, -2.1, 2.1, 6.2];
      for (let k = 0; k < 4; k++) {
        drawSickleClaw(c, sx + xs[k], py, PI * 0.5 + (k - 1.5) * 0.10, (leg.hind ? 4.4 : 5.2) * clawsOut, leg.hind ? 1.40 : 1.60, far, k < 2 ? -1 : 1);
      }
    } else {
      const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.28) * dirSign;
      const cs = cos(rot), sn = sin(rot);
      const ft = (fx, fy) => [sx + (fx * dirSign) * cs - fy * sn, sy + (fx * dirSign) * sn + fy * cs];
      const clawSpecs = leg.hind
        ? [[4.0, -2.6, 6.2, 0.20], [7.6, -2.8, 6.8, 0.18], [11.0, -3.0, 7.0, 0.16], [13.4, -3.2, 6.0, 0.14]]
        : [[3.6, -2.6, 7.6, 0.22], [7.2, -2.8, 8.6, 0.20], [10.6, -3.0, 9.0, 0.18], [13.2, -3.2, 7.8, 0.15]];
      for (const [fx, fy, cLen, cAng] of clawSpecs) {
        const [bx, by] = ft(fx, fy);
        const ang = dirSign >= 0 ? (rot + cAng) : (PI - (rot + cAng));
        drawSickleClaw(c, bx, by, ang, cLen * clawsOut, leg.hind ? 1.55 : 1.75, far, dirSign);
      }
    }
    c.restore();
  }
}

// =========================================================================
// ICONIC GOLDEN-ORANGE U-SHAPED HORSESHOE CHEST SUN PATCH (`태양 무늬`)
// =========================================================================
function paintGoldenSunChestPatch(c, rig, P, throatPt, chestFront) {
  const r = rig.rear || 0;
  // Anatomically faithful side-profile visibility: hidden behind the near shoulder in pure quadruped (ZERO floating yellow spot on bicep!),
  // then dramatically revealed across the broad front chest as the bear rears upright (02 Hangzhou / 07 Ohtani / 10 Roar)!
  // (In 05 snap_turn, Branch A renders the full 3D rotating golden U-crescent independently as the chest faces the viewer!)
  const vis = smooth((r - 0.18) / 0.28);
  if (vis < 0.02) return;
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const twistOff = twistAmp > 0.01 ? sin(twistPh) * twistAmp * 3.5 : 0;

  c.save();
  c.globalAlpha *= vis;
  // Quadruped (r < 0.25): tucked strictly on the ANTERIOR brisket/lower throat BELOW the chin (ZERO yellow sticker on the side of the near shoulder/arm!)
  // Bipedal (r >= 0.25): expands proudly across the broad front chest into the iconic Hangzhou golden horseshoe U-crescent!
  const sunCenter = mixPt(P(1.06, 18.0 + twistOff), P(0.76, 17.5 + twistOff), r);
  const g = c.createLinearGradient(sunCenter[0] - 10, sunCenter[1] - 12, sunCenter[0] + 14, sunCenter[1] + 12);
  g.addColorStop(0.00, PAL.sunDark);
  g.addColorStop(0.32, PAL.sunMid);
  g.addColorStop(0.72, PAL.sunLit);
  g.addColorStop(1.00, PAL.sunHi);

  const pTopBack  = P(mix(1.05, 0.90, r), mix(13.5,  6.0, r) + twistOff);
  const pMidBack  = P(mix(1.02, 0.78, r), mix(18.0,  8.0, r) + twistOff);
  const pApex     = P(mix(1.00, 0.65, r), mix(22.5, 17.5, r) + twistOff);
  const pFrontBot = P(mix(1.08, 0.78, r), mix(24.5, 24.5, r) + twistOff);
  const pTopFront = P(mix(1.16, 0.98, r), mix(16.0, 21.5, r) + twistOff);
  const pInnerTop = P(mix(1.11, 0.92, r), mix(14.0, 14.5, r) + twistOff);
  const pInnerMid = P(mix(1.06, 0.79, r), mix(18.5, 15.8, r) + twistOff);

  c.fillStyle = g;
  c.beginPath();
  c.moveTo(pTopBack[0], pTopBack[1]);
  c.quadraticCurveTo(pMidBack[0], pMidBack[1], pApex[0], pApex[1]);
  c.quadraticCurveTo(pFrontBot[0], pFrontBot[1], pTopFront[0], pTopFront[1]);
  c.lineTo(pInnerTop[0], pInnerTop[1]);
  c.quadraticCurveTo(pInnerMid[0], pInnerMid[1], pTopBack[0], pTopBack[1]);
  c.closePath();
  c.fill();

  const borderPts = [pTopBack, pMidBack, pApex, pFrontBot, pTopFront];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const sf = t * (borderPts.length - 1);
    const si = min(borderPts.length - 2, floor(sf));
    const pt = mixPt(borderPts[si], borderPts[si + 1], sf - si);
    drawFurStrand(c, pt[0], pt[1], PI * 0.58 + (hash01(i * 19) - 0.5) * 0.9, 3.6, 1.15, i % 2 ? PAL.sunLit : PAL.sunMid, 0.14);
  }
  c.restore();
}

// Iconic Malayan Sun Bear Loose Wrinkly Skin Folds:
//   - Upright bipedal (r > 0.35): sagging Hangzhou lower-back / rump skin folds
//   - Quadruped neck-twist (wr > 0.25, r <= 0.35): subtle loose neck-scruff folds behind skull (ZERO weird dark dashes on quadruped butt!)
function paintLooseSkinFolds(c, rig, P) {
  const r = rig.rear || 0;
  const wr = rig.wrinkleAmt || 0;
  c.save();
  c.lineCap = 'round';
  if (r > 0.35) {
    const a = clamp((r - 0.35) / 0.55, 0, 1);
    const rumpFolds = [
      [P(-0.10, -14), P(0.02, -16), P(0.14, -12)],
      [P(-0.14,  -6), P(-0.02, -9), P(0.10,  -4)],
      [P(-0.15,   2), P(-0.04,  0), P(0.08,   4)],
    ];
    for (let i = 0; i < rumpFolds.length; i++) {
      const [p0, pm, p1] = rumpFolds[i];
      c.strokeStyle = `rgba(10, 12, 18, ${(a * 0.54).toFixed(3)})`;
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); c.stroke();
      c.strokeStyle = `rgba(74, 82, 102, ${(a * 0.28).toFixed(3)})`;
      c.lineWidth = 1.05;
      c.beginPath(); c.moveTo(p0[0] + 1.2, p0[1] - 1.4); c.quadraticCurveTo(pm[0] + 1.2, pm[1] - 1.4, p1[0] + 1.2, p1[1] - 1.4); c.stroke();
    }
  } else if (wr > 0.45 && (rig.bodyTwist || 0) > 0.15) {
    const a = clamp((rig.bodyTwist || 0), 0, 1);
    const n0 = P(0.84, -14), nm = P(0.88, -3), n1 = P(0.84, 7);
    c.strokeStyle = `rgba(10, 12, 18, ${(a * 0.52).toFixed(3)})`;
    c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(n0[0], n0[1]); c.quadraticCurveTo(nm[0], nm[1], n1[0], n1[1]); c.stroke();
    c.strokeStyle = `rgba(80, 88, 110, ${(a * 0.30).toFixed(3)})`;
    c.lineWidth = 1.0;
    c.beginPath(); c.moveTo(n0[0] + 1.3, n0[1]); c.quadraticCurveTo(nm[0] + 1.3, nm[1], n1[0] + 1.3, n1[1]); c.stroke();
  }
  c.restore();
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

  fillLegSilhouette(lctx, leg, rig, PAL.farFurMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 26;
  const maxX = max(rx, jx, ax, sx) + 26;
  const minY = min(ry, jy, ay) - 22;
  const maxY = max(leg.groundY, ay, sy) + 26;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 13, midY + 2, midX + 13, midY - 2);
  cylG.addColorStop(0.00, PAL.farFurDark);
  cylG.addColorStop(0.45, PAL.farFurMid);
  cylG.addColorStop(0.80, PAL.farFurHi);
  cylG.addColorStop(1.00, PAL.farFurMid);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  paintLegInteriorDetails(lctx, leg, true, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, true, rig);

  if (!fastEcho) {
    const { x0, y0, w, h } = bearBufBounds(rig);
    quantizeCanvasRect(lctx, x0, y0, w, h);
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 2 (Z=1): UNIFIED NEAR BODY MASS (Stubby Tail + Sleek Jet-Black Torso + Golden Sun Chest + Near Hind)
// =========================================================================
function drawUnifiedNearBodyMass(targetCtx, rig, mergeNearFront) {
  const { P, ang } = trunkFrame(rig);
  const meta = getCellMeta(rig.expression);
  const r = rig.rear || 0;
  const cr = rig.crouch || 0;
  const arch = rig.arch * 4.4;
  const swell = rig.breath * 1.6;
  const sag = rig.bellyLag * 0.8;
  const nearHind = rig.legs[2];
  const nearFront = rig.legs[3];

  const napePt   = headPoint(rig, meta.nape[0], meta.nape[1]);
  const napeIn   = headPoint(rig, meta.nape[0] + 18, meta.nape[1] + 14);
  const throatIn = headPoint(rig, meta.throat[0] + 12, meta.throat[1] - 16);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 2);

  const scapPeak = P(0.82, -23.5 - arch * 0.35 + r * 3);
  const napeMid = [mix(scapPeak[0], napePt[0], 0.50), mix(scapPeak[1], napePt[1], 0.44) - 2.0];
  const chestFront = P(0.96, 22.0 + swell * 0.4 + r * 4);
  const brisketPt = [mix(chestFront[0], throatPt[0], 0.52) - 1.0, mix(chestFront[1], throatPt[1], 0.52)];
  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];

  // Stocky, loose-skinned muscular Malayan Sun Bear torso silhouette!
  const torsoPts = [
    P(-0.24,   2),
    P(-0.20, -14),
    P(-0.04, -21.5 - arch * 0.35),
    P( 0.24, -22.5 - arch * 0.85),
    P( 0.54, -23.0 - arch * 0.90),
    scapPeak,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P(0.72, 23.5 + swell + sag * 0.5 + r * 3)),
    clampG(P(0.46, 21.5 + swell * 0.8 + sag + cr * 1.4)),
    clampG(P(0.20, 18.0 + sag * 0.7 + r * 2)),
    clampG(P(-0.02, 16.5 + r * 2)),
    P(-0.18, 13.0),
  ];

  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.clearRect(0, 0, BUF_W, BUF_H);
  mctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  mctx.globalCompositeOperation = 'source-over';

  // 1) MERGE ALL NEAR SILHOUETTES FIRST (ZERO seams!)
  // Tiny rounded stubby sun bear tail nub
  if (rig.tail && rig.tail.length >= 2) {
    const t0 = rig.tail[0], t1 = rig.tail[1];
    oval(mctx, mix(t0[0], t1[0], 0.5), mix(t0[1], t1[1], 0.5), 6.2, 4.6, PAL.furMid, atan2(t1[1] - t0[1], t1[0] - t0[0]));
  }
  traceSmooth(mctx, torsoPts);
  mctx.fillStyle = PAL.furMid;
  mctx.fill();

  fillLegSilhouette(mctx, nearHind, rig, PAL.furMid);
  // Seamless bear hip/flank web
  mctx.beginPath();
  mctx.moveTo(P(0.26, 16)[0], P(0.26, 16)[1]);
  mctx.quadraticCurveTo(mix(P(0.14, 16)[0], nearHind.joint[0], 0.50), mix(P(0.14, 16)[1], nearHind.joint[1], 0.45), nearHind.joint[0] + 6, nearHind.joint[1]);
  mctx.lineTo(nearHind.root[0] - 12, nearHind.root[1]);
  mctx.lineTo(P(-0.18, -6)[0], P(-0.18, -6)[1]);
  mctx.closePath();
  mctx.fill();

  if (mergeNearFront) {
    fillLegSilhouette(mctx, nearFront, rig, PAL.furMid);
    const [elx, ely] = nearFront.joint;
    mctx.beginPath();
    mctx.moveTo(P(0.56, 21)[0], P(0.56, 21)[1]);
    mctx.quadraticCurveTo(mix(P(0.68, 21)[0], elx, 0.55), mix(P(0.68, 21)[1], ely, 0.50), elx - 4, ely);
    mctx.lineTo(nearFront.root[0] + 10, nearFront.root[1]);
    mctx.lineTo(P(0.84, -12)[0], P(0.84, -12)[1]);
    mctx.closePath();
    mctx.fill();
  }

  // 2) PAINT VOLUMETRIC CHARCOAL-INDIGO VELVET FUR, GOLDEN SUN CHEST PATCH, WRINKLES & WOUNDS!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';

  const topP = mixPt(P(0.46, -30), [rig.shoulder[0] - 12, rig.shoulder[1] - 32], r * 0.78);
  const botP = mixPt(P(0.46, 26),  [rig.pelvis[0] + 14,   rig.pelvis[1] + 54],  r * 0.78);
  const furG = mctx.createLinearGradient(topP[0], topP[1], botP[0], botP[1]);
  furG.addColorStop(0.00, PAL.furHi);
  furG.addColorStop(0.28, PAL.furLit);
  furG.addColorStop(0.60, PAL.furMid);
  furG.addColorStop(0.86, PAL.furFlank);
  furG.addColorStop(1.00, PAL.furDark);
  mctx.fillStyle = furG;
  mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Volumetric 3D velvet sheen along back ridge, muscular shoulder & haunch
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const bTwist = (u) => twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(u, 0, 1)) * 2.0) * twistAmp * 4.0 : 0;

  softShade(mctx, P(0.40, -14 + bTwist(0.40)), 30, 10, 102, 112, 138, 0.36, ang);
  softShade(mctx, P(0.02, -12 + bTwist(0.02)), 20, 12, 92, 102, 126, 0.32, ang - 0.08);
  softShade(mctx, P(0.40, 18 + bTwist(0.40)),  30, 8,  10, 12, 18, 0.44, ang);

  // Fine directional short velvet fur sheen strokes
  mctx.lineCap = 'round';
  for (let i = 0; i < 120; i++) {
    const u = -0.20 + hash01(i * 19.3 + 3) * 0.96;
    const v = -20 + hash01(i * 29.7 + 7) * 38;
    const pt = P(u, v + bTwist(u) * 0.5);
    const furAng = ang + PI * 0.78 + (hash01(i * 11.1) - 0.5) * 0.22 - r * 0.32;
    const col = v < -6 ? 'rgba(98, 108, 134, 0.36)' : 'rgba(12, 14, 20, 0.36)';
    drawFurStrand(mctx, pt[0], pt[1], furAng, 3.8 + (i % 3) * 0.8, 0.9, col, 0.08);
  }

  // Iconic Golden-Orange U-Shaped Chest Sun Patch!
  paintGoldenSunChestPatch(mctx, rig, P, throatPt, chestFront);

  // Iconic Loose Sagging Skin Folds on rump/neck (especially prominent in Hangzhou bipedal stand!)
  paintLooseSkinFolds(mctx, rig, P);

  // Limb details
  paintLegInteriorDetails(mctx, nearHind, false, rig);
  if (mergeNearFront) {
    paintLegInteriorDetails(mctx, nearFront, false, rig);
  }

  // Per-zone YouTube-safe wounds
  drawSunBearTorsoWounds(mctx, rig, P);

  mctx.restore();

  // Huge 10cm pale ivory sickle claws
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

  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  targetCtx.strokeStyle = 'rgba(8, 10, 16, 0.42)';
  targetCtx.lineWidth = 13;
  targetCtx.lineCap = 'round';
  targetCtx.beginPath();
  targetCtx.moveTo(mix(rx, jx, 0.45) + 3, mix(ry, jy, 0.45) + 4);
  targetCtx.lineTo(jx + 4, jy + 5);
  targetCtx.lineTo(ax + 3, ay + 5);
  targetCtx.stroke();
  targetCtx.restore();

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, BUF_W, BUF_H);
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  fillLegSilhouette(lctx, leg, rig, PAL.furMid);

  lctx.save();
  lctx.globalCompositeOperation = 'source-atop';
  const minX = min(rx, jx, ax, sx) - 24;
  const maxX = max(rx, jx, ax, sx) + 24;
  const minY = min(ry, jy, ay) - 22;
  const maxY = max(leg.groundY, ay, sy) + 26;
  const midX = (rx + ax) * 0.5, midY = (ry + ay) * 0.5;
  const cylG = lctx.createLinearGradient(midX - 13, midY + 7, midX + 13, midY - 7);
  cylG.addColorStop(0.00, PAL.furDark);
  cylG.addColorStop(0.32, PAL.furMid);
  cylG.addColorStop(0.72, PAL.furLit);
  cylG.addColorStop(1.00, PAL.furHi);
  lctx.fillStyle = cylG;
  lctx.fillRect(minX, minY, maxX - minX, maxY - minY);

  paintLegInteriorDetails(lctx, leg, false, rig);
  lctx.restore();

  // Crisp subtle lower contour separating foreground black arm from black chest
  const faDx = ax - jx, faDy = ay - jy;
  const faLen = hypot(faDx, faDy) || 1;
  const fnx = -faDy / faLen, fny = faDx / faLen;
  const lowSign = fny > 0 ? 1 : -1;
  lctx.save();
  lctx.strokeStyle = 'rgba(104, 114, 138, 0.45)';
  lctx.lineWidth = 1.25;
  lctx.lineCap = 'round';
  lctx.beginPath();
  lctx.moveTo(jx - fnx * lowSign * 9.2, jy - fny * lowSign * 9.2);
  lctx.lineTo(ax - fnx * lowSign * 7.2, ay - fny * lowSign * 7.2);
  lctx.stroke();
  lctx.restore();

  drawLegClaws(lctx, leg, false, rig);

  if (!fastEcho) {
    const { x0, y0, w, h } = bearBufBounds(rig);
    quantizeCanvasRect(lctx, x0, y0, w, h);
  }

  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  lctx.save();
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'destination-out';
  const sockG = lctx.createLinearGradient(rx - ux * 9, ry - uy * 9, rx + ux * (uLen * 0.12), ry + uy * (uLen * 0.12));
  sockG.addColorStop(0.00, 'rgba(0,0,0,0.82)');
  sockG.addColorStop(0.55, 'rgba(0,0,0,0.20)');
  sockG.addColorStop(1.00, 'rgba(0,0,0,0.00)');
  lctx.fillStyle = sockG;
  lctx.fillRect(minX - 10, minY - 12, (maxX - minX) + 20, (maxY - minY) + 24);
  lctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(legCanvas, 0, 0);
  targetCtx.restore();
}

// =========================================================================
// PASS 4 (Z=2): SEAMLESS 2D PIXEL HEAD + DUAL-EYE BLINK + 25cm LONG TONGUE + 3D headYaw!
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
    // Warm golden-tan eye-ring eyelid gradient matching sunbear-heads-v2.png 1:1!
    const lidG = c.createLinearGradient(0, topY, 0, lidBottomY + 2);
    lidG.addColorStop(0.00, '#6e5234');
    lidG.addColorStop(0.32, '#ba9460');
    lidG.addColorStop(0.66, '#d8b47c');
    lidG.addColorStop(0.88, '#7a5a38');
    lidG.addColorStop(1.00, '#141720');

    c.fillStyle = lidG;
    c.beginPath();
    c.moveTo(-eye.rx - 2, topY);
    c.lineTo( eye.rx + 2, topY);
    c.lineTo( eye.rx + 2, lidBottomY);
    c.quadraticCurveTo(0, lidBottomY + 2.0 * b, -eye.rx - 2, lidBottomY - 0.3);
    c.closePath();
    c.fill();

    if (b > 0.22) {
      const loT = (b - 0.22) / 0.78;
      const loTopY = mix(eye.ry + 2, lidBottomY - 1.3, loT);
      const loG = c.createLinearGradient(0, loTopY, 0, eye.ry + 3);
      loG.addColorStop(0.00, '#5e452b');
      loG.addColorStop(0.38, '#b68f5c');
      loG.addColorStop(1.00, '#d8b47c');
      c.fillStyle = loG;
      c.fillRect(-eye.rx - 2, loTopY, (eye.rx + 2) * 2, eye.ry * 2.4);
    }

    c.strokeStyle = '#10121a';
    c.lineWidth = 2.0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-eye.rx * 0.90, lidBottomY - 0.5);
    c.quadraticCurveTo(0, lidBottomY + 2.0 * b, eye.rx * 0.92, lidBottomY + 0.2);
    c.stroke();
    c.restore();
  }
}

// Iconic 25cm Tapered Pink Prehensile Malayan Sun Bear Tongue (06 tongue_honey_lick — organic tapering polygon!)
function drawLongPrehensileTongue(c, rig, landmarks) {
  const ext = clamp(rig.tongueOut || 0, 0, 1);
  if (ext < 0.05 || !landmarks) return;
  if (rig.expression === 'tired') return;
  const [mx, my] = landmarks.mouth;
  const len = ext * 26.0;
  const wave = rig.tongueWave || 0;
  const ang = (rig.headPitch || 0) + 0.64 + sin(wave) * 0.16;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;

  const steps = 12;
  const spine = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sway = sin(wave - t * 1.55) * (t * 4.2);
    const droop = t * t * 3.0;
    spine.push([
      mx - 2.0 + dx * (len * t) + nx * sway,
      my + 0.5 + dy * (len * t) + ny * sway + droop,
    ]);
  }

  const buildRibbon = (halfBase, halfTip) => {
    const L = [], R = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pPrev = spine[max(0, i - 1)];
      const pNext = spine[min(steps, i + 1)];
      const tdx = pNext[0] - pPrev[0], tdy = pNext[1] - pPrev[1];
      const td = hypot(tdx, tdy) || 1;
      const pnx = -tdy / td, pny = tdx / td;
      const w = mix(halfBase, halfTip, pow(t, 0.85));
      L.push([spine[i][0] + pnx * w, spine[i][1] + pny * w]);
      R.push([spine[i][0] - pnx * w, spine[i][1] - pny * w]);
    }
    return { L, R };
  };

  const fillRibbon = (rib, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(rib.L[0][0], rib.L[0][1]);
    for (let i = 1; i <= steps; i++) c.lineTo(rib.L[i][0], rib.L[i][1]);
    // Smooth rounded tip cap
    const tip = spine[steps];
    c.quadraticCurveTo(tip[0] + dx * 2.2, tip[1] + dy * 2.2, rib.R[steps][0], rib.R[steps][1]);
    for (let i = steps - 1; i >= 0; i--) c.lineTo(rib.R[i][0], rib.R[i][1]);
    c.closePath();
    c.fill();
  };

  c.save();
  // Dark recessed open-mouth pocket anchoring tongue seamlessly inside snout
  c.fillStyle = '#240f15';
  c.beginPath();
  c.ellipse(mx - 2.0, my + 1.0, 4.2, 2.5, (rig.headPitch || 0) + 0.15, 0, PI * 2);
  c.fill();

  fillRibbon(buildRibbon(2.9, 1.45), '#2b1219');    // crisp 1px dark contour
  fillRibbon(buildRibbon(2.05, 0.90), PAL.tongueMid); // supple coral-pink body
  // Glossy wet upper-edge highlight ridge
  c.strokeStyle = PAL.tongueHi;
  c.lineWidth = 1.05;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(spine[0][0] + 0.4, spine[0][1] - 0.5);
  for (let i = 1; i <= steps; i++) c.lineTo(spine[i][0] + 0.3, spine[i][1] - 0.5);
  c.stroke();
  c.restore();
}

function drawSunBearHeadIntoBuf(c, rig) {
  if (!headSheetReady || !cleanHeadSheet) return;
  const hYaw = rig.headYaw || 0;
  const hYawVel = rig.headYawVel || 0;
  const headPct = normalizeDamage(rig.damage).head;

  if (hYaw > 0.035 && turnHeadSheetReady && cleanTurnHeadSheet) {
    const uTurn = clamp(hYaw / PI, 0, 1);
    const tIdx = clamp(round(uTurn * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
    const sx = tIdx * HEAD_CELL_W;
    const tSin = clamp(sin(min(hYaw, PI * 0.5)), 0, 1);
    // Calibrated cranium normalization across 33 turn angles (ZERO ballooning on 3D head twist!)
    const turnNorm = mix(0.990, 0.935, tSin);
    const depthPop = turnNorm * (1 + tSin * 0.030);
    const dw = HEAD_CELL_W * HEAD_DRAW_SCALE * depthPop;
    const dh = HEAD_CELL_H * HEAD_DRAW_SCALE * depthPop;
    const ax = mix(HEAD_ANCHOR_X, 90, tSin) * HEAD_DRAW_SCALE * depthPop;
    const ay = mix(HEAD_ANCHOR_Y, 82, tSin) * HEAD_DRAW_SCALE * depthPop;

    let headSrc = cleanTurnHeadSheet;
    let srcX = sx;
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.globalCompositeOperation = 'source-over';
      hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.drawImage(cleanTurnHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawSunBearHeadCellWounds(hctx, 'front', headPct, dmgNorm.seed);
      hctx.restore();
      headSrc = headFxCanvas;
      srcX = 0;
    }

    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.translate(rig.headSocket[0], rig.headSocket[1]);
    c.rotate(rig.headPitch + sin(hYaw) * 0.12);
    const shear = clamp(-hYawVel * 0.12, -0.075, 0.075);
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
  const ax = (rig.expression === 'front' ? 96 : HEAD_ANCHOR_X) * sc;
  const ay = (meta.anchorY ?? HEAD_ANCHOR_Y) * sc;

  const needsFx = headPct > 0 || (meta.eyes && rig.blink > 0.12);
  let headSrc = cleanHeadSheet;
  let srcX = sx;

  if (needsFx) {
    hctx.globalCompositeOperation = 'source-over';
    hctx.clearRect(0, 0, HEAD_CELL_W, HEAD_CELL_H);
    hctx.drawImage(cleanHeadSheet, sx, 0, HEAD_CELL_W, HEAD_CELL_H, 0, 0, HEAD_CELL_W, HEAD_CELL_H);
    if (meta.eyes && rig.blink > 0.12) drawDualEyeShadedBlink(hctx, meta, rig.blink);
    if (headPct > 0) {
      const dmgNorm = normalizeDamage(rig.damage);
      hctx.save();
      hctx.globalCompositeOperation = 'source-atop';
      drawSunBearHeadCellWounds(hctx, rig.expression, headPct, dmgNorm.seed);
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
    c.globalAlpha = rig.hitFlash * 0.28;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();

  // Seamless charcoal-black velvet fur strokes bridging rear-bottom head ruff into neck (ZERO sticker seam!)
  if (rig.expression !== 'front' && abs(hYaw) < 0.24) {
    c.save();
    const [hx, hy] = rig.headSocket;
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const fx = hx - mix(8, 16, sin(t * PI)) + (t > 0.65 ? (t - 0.65) * 20 : 0);
      const fy = hy + mix(-16, 20, t);
      drawFurStrand(c, fx, fy, PI * 0.72 - t * 0.22, 7.5, 2.6, t < 0.45 ? PAL.furLit : PAL.furMid, 0.14);
    }
    c.restore();
  }
}

// =========================================================================
// PASS 3B: TRUE 2.5D VOLUMETRIC ROTATING SUN BEAR TORSO + 3D GOLDEN CHEST SUN PATCH (05 snap_turn!)
// =========================================================================
function drawVolumetricBearTurnTorso(targetCtx, rig) {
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

  const rumpRx = mix(22, 24, frontness);
  const rumpRy = mix(22, 23, frontness);
  const shRx   = mix(23, 27, frontness);
  const shRy   = mix(24, 26, frontness);
  const rumpCy = py - 1 + arch * 0.3;
  const shCy   = shy - 1 + swell * 0.3;
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 23 - arch) - 4;
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 22 + sag + swell));

  // 1) Stubby tail nub + barrel velvet torso
  if (rig.tail && rig.tail.length >= 2) {
    oval(mctx, rig.tail[1][0], rig.tail[1][1], 5.5, 4.4, PAL.furMid, 0);
  }
  mctx.fillStyle = PAL.furMid;
  mctx.beginPath(); mctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2); mctx.fill();
  if (abs(shx - px) > 2) {
    mctx.beginPath();
    mctx.moveTo(px - cY * 2, rumpCy - rumpRy + 2);
    mctx.quadraticCurveTo(mx, my - 22 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    mctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1));
    mctx.quadraticCurveTo(mx, clampG(my + 20 + sag), px - cY * 2, clampG(rumpCy + rumpRy - 2));
    mctx.closePath();
    mctx.fill();
  }
  mctx.beginPath(); mctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2); mctx.fill();

  // 2) Shade charcoal-indigo 3D cylindrical volume + sliding highlight + rotating GOLDEN U-CHEST SUN PATCH!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const leftEdge  = min(px - rumpRx, shx - shRx) - 8;
  const rightEdge = max(px + rumpRx, shx + shRx) + 8;
  const spanW = max(24, rightEdge - leftEdge);

  const cylV = mctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.furHi);
  cylV.addColorStop(0.28, PAL.furLit);
  cylV.addColorStop(0.60, PAL.furMid);
  cylV.addColorStop(0.86, PAL.furFlank);
  cylV.addColorStop(1.00, PAL.furDeep);
  mctx.fillStyle = cylV;
  mctx.fillRect(leftEdge - 40, topY - 10, spanW + 80, (botY - topY) + 32);

  // Sliding 3D cylindrical rim shading & receding rump depth darkening
  const cylH = mctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.28 + frontness * 0.36;
  const sunPos = clamp(0.50 + cY * 0.18, 0.26, 0.74);
  cylH.addColorStop(0.00, `rgba(8, 10, 16, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(max(0.06, sunPos - 0.26), `rgba(14, 16, 24, ${(edgeDark * 0.35).toFixed(3)})`);
  cylH.addColorStop(sunPos, 'rgba(104, 116, 146, 0.26)');
  cylH.addColorStop(min(0.94, sunPos + 0.26), `rgba(14, 16, 24, ${(edgeDark * 0.38).toFixed(3)})`);
  cylH.addColorStop(1.00, `rgba(8, 10, 16, ${(edgeDark * 0.88).toFixed(3)})`);
  mctx.fillStyle = cylH;
  mctx.fillRect(leftEdge, topY - 10, spanW, (botY - topY) + 24);
  if (frontness > 0.25) {
    softShade(mctx, [px, rumpCy], rumpRx * 1.15, rumpRy * 1.15, 8, 10, 16, frontness * 0.44);
  }

  // Iconic Rotating 3D Golden-Orange Horseshoe Chest Sun Patch (shines proudly BELOW the chin at 90° dead-front!)
  const sunX = mix(shx + cY * 14, hcx, 0.42);
  const sunY = shCy + 14.5;
  const sunW = mix(10, 23, frontness);
  const sg = mctx.createLinearGradient(sunX, sunY - 12, sunX, sunY + 14);
  sg.addColorStop(0.00, PAL.sunHi);
  sg.addColorStop(0.55, PAL.sunLit);
  sg.addColorStop(1.00, PAL.sunMid);
  mctx.strokeStyle = sg;
  mctx.lineWidth = mix(5.4, 7.6, frontness);
  mctx.lineCap = 'round';
  mctx.beginPath();
  mctx.arc(sunX, sunY - 6, sunW * 0.72, PI * 0.14, PI * 0.86);
  mctx.stroke();

  softShade(mctx, [hcx, hcy + 18], 20 + frontness * 8, 9, 8, 10, 16, 0.36 + frontness * 0.22);
  mctx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(massCanvas, 0, 0);
  targetCtx.restore();
}

function drawTurnHeadIntoBuf(c, rig) {
  if (!turnHeadSheetReady || !cleanTurnHeadSheet) {
    drawSunBearHeadIntoBuf(c, rig);
    return;
  }
  const u = clamp(rig.yaw / PI, 0, 1);
  const idx = clamp(round(u * (TURN_HEAD_COUNT - 1)), 0, TURN_HEAD_COUNT - 1);
  const sx = idx * HEAD_CELL_W;

  const tSin = sin(rig.yaw);
  const turnNorm = mix(0.990, 0.935, tSin);
  const depthPop = turnNorm * (1 + tSin * 0.040);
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
    drawSunBearHeadCellWounds(hctx, 'front', dmgNorm.head, dmgNorm.seed);
    hctx.restore();
    headSrc = headFxCanvas;
    srcX = 0;
  }

  alignFace(c);
  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

function bearBufBounds(rig) {
  const top = min(rig.headSocket[1], rig.shoulder[1], rig.pelvis[1]) - 64;
  const x0 = max(2, floor((rig.cx - 170) * BUF_SCALE));
  const y0 = max(2, floor(max(0, top) * BUF_SCALE));
  const x1 = min(BUF_W - 2, floor((rig.cx + 170) * BUF_SCALE));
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
        const grain = (BAYER4[wy & 3][wx & 3] - 7.5) * 0.22 + h1 * 3.2;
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

function quantizeBearBody(rig) {
  const { x0, y0, w, h } = bearBufBounds(rig);
  quantizeCanvasRect(bctx, x0, y0, w, h);
}

function finalizeUnifiedSilhouette(rig) {
  const { x0, y0, w, h } = bearBufBounds(rig);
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
      if (luma > 20) needsInk[i] = 1;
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
    const snoutX = hcx + 14 * cY;
    const snoutY = hcy + 6 + 2 * sY;
    const sep = 4.5 * sY + 2.8 * abs(cY);
    return {
      nearNostril: [snoutX - sep * 0.5, snoutY],
      farNostril:  [snoutX + sep * 0.5, snoutY],
      mouthSigh:   [snoutX, snoutY + 8],
      mouth:       [snoutX, snoutY + 7],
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
    const kx = mode === 'all' ? 430 : 396;
    c.fillStyle = 'rgba(255, 202, 101, 0.22)';
    c.strokeStyle = '#ffca65';
    c.lineWidth = 1;
    c.fillRect(kx - 8, gY - 120, 16, 22); c.strokeRect(kx - 8.5, gY - 120.5, 17, 23);
    c.fillRect(kx - 10, gY - 97, 20, 42); c.strokeRect(kx - 10.5, gY - 97.5, 21, 43);
    c.fillRect(kx - 8, gY - 55, 6, 55); c.fillRect(kx + 2, gY - 55, 6, 55);
    c.fillStyle = '#ffdf9a'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('김평균 C', kx, gY - 134); c.fillText('174cm·75kg', kx, gY - 125);
  }
  if (mode === 'gorilla' || mode === 'all') {
    const gx = mode === 'all' ? 364 : 382;
    c.strokeStyle = '#70ffdf'; c.fillStyle = 'rgba(112, 255, 223, 0.22)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(gx, gY - 54, 28, 26, -0.35, 0, PI * 2); c.fill(); c.stroke();
    c.fillRect(gx - 22, gY - 38, 12, 38); c.fillRect(gx + 10, gY - 38, 12, 38);
    c.fillStyle = '#70ffdf'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('실버백 X', gx, gY - 92); c.fillText('220kg', gx, gY - 83);
  }
  if (mode === 'kodiak') {
    const kx = 368;
    c.strokeStyle = '#ffbc6b'; c.fillStyle = 'rgba(255, 188, 107, 0.20)'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(kx, gY - 78, 56, 32, -0.08, 0, PI * 2); c.fill(); c.stroke();
    c.fillRect(kx - 38, gY - 56, 16, 56); c.fillRect(kx + 22, gY - 56, 16, 56);
    c.fillStyle = '#ffbc6b'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center';
    c.fillText('코디악 불곰 XX (600kg)', kx, gY - 118);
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
    bone(leg.joint, leg.ankle, col, leg.far ? 1.5 : 1.9);
    bone(leg.ankle, leg.sole, col, 1.4);
    dot(leg.root, col, 2.2); dot(leg.joint, col, 2.4);
    dot(leg.sole, leg.planted ? '#38ff8c' : '#ff6b6b', 2.7);
  }
  bone(rig.pelvis, rig.lumbar, '#ff9f43', 2.2);
  bone(rig.lumbar, rig.midSpine, '#ff9f43', 2.2);
  bone(rig.midSpine, rig.shoulder, '#ff9f43', 2.2);
  bone(rig.shoulder, rig.neckMid, '#ff9f43', 2.0);
  bone(rig.neckMid, rig.headSocket, '#ff9f43', 2.0);
  dot(rig.pelvis, '#ff6b6b', 3); dot(rig.shoulder, '#ff6b6b', 3); dot(rig.headSocket, '#ff4757', 3.4);
  const lm = getBreathLandmarks(rig);
  dot(lm.nearNostril, '#70ffdf', 2.0); dot(lm.mouth, '#ff9ff3', 2.0);
  c.restore();
}

function renderSunBearIntoBuffer(rig, fastEcho = false) {
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, BUF_W, BUF_H);
  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  // Branch A: True 2.5D Cylindrical Turnaround (05 snap_turn!)
  if (rig.yaw !== null && rig.yaw !== undefined) {
    const sortedLegs = rig.legs.slice().sort((a, b) => (a.depthZ || 0) - (b.depthZ || 0));
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) < -2) drawFarLimb(bctx, leg, rig, fastEcho);
    }
    drawVolumetricBearTurnTorso(bctx, rig);
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) >= -2) {
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, BUF_W, BUF_H);
        lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
        lctx.globalCompositeOperation = 'source-over';
        fillLegSilhouette(lctx, leg, rig, PAL.furMid);
        lctx.save();
        lctx.globalCompositeOperation = 'source-atop';
        const cyl = lctx.createLinearGradient(leg.root[0] - 12, leg.root[1], leg.ankle[0] + 12, leg.ankle[1]);
        cyl.addColorStop(0.0, PAL.furLit); cyl.addColorStop(0.55, PAL.furMid); cyl.addColorStop(1.0, PAL.furDark);
        lctx.fillStyle = cyl; lctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        paintLegInteriorDetails(lctx, leg, false, rig);
        lctx.restore();
        drawLegClaws(lctx, leg, false, rig);
        bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.drawImage(legCanvas, 0, 0); bctx.restore();
        bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
      }
    }
    // Iconic Rotating 3D Golden-Orange Horseshoe Chest Sun Patch shining cleanly across the chest between shoulders!
    const frontness = abs(sin(rig.yaw));
    if (frontness > 0.30) {
      const aSun = smooth((frontness - 0.30) / 0.40);
      const [shx, shy] = rig.shoulder;
      const [hcx] = rig.headCenter || rig.headSocket;
      const sunX = mix(shx + cos(rig.yaw) * 10, hcx, 0.55);
      const sunY = shy + 14.5;
      const sunR = mix(7, 13.5, frontness);
      bctx.save();
      bctx.globalAlpha = aSun;
      const sg = bctx.createLinearGradient(sunX, sunY - 10, sunX, sunY + 12);
      sg.addColorStop(0.00, PAL.sunHi);
      sg.addColorStop(0.55, PAL.sunLit);
      sg.addColorStop(1.00, PAL.sunMid);
      bctx.strokeStyle = sg;
      bctx.lineWidth = mix(4.2, 6.2, frontness);
      bctx.lineCap = 'round';
      bctx.beginPath();
      bctx.arc(sunX, sunY - 5.5, sunR, PI * 0.16, PI * 0.84);
      bctx.stroke();
      bctx.restore();
    }
    if (!fastEcho) {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      quantizeBearBody(rig);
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

  drawFarLimb(bctx, rig.legs[0], rig, fastEcho);
  drawFarLimb(bctx, rig.legs[1], rig, fastEcho);
  drawUnifiedNearBodyMass(bctx, rig, !raisedNearArm);

  if (!fastEcho) {
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    quantizeBearBody(rig);
  }

  bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  drawSunBearHeadIntoBuf(bctx, rig);

  // Iconic 25cm pink prehensile tongue rendered seamlessly over open snout!
  if ((rig.tongueOut || 0) > 0.05) {
    drawLongPrehensileTongue(bctx, rig, getBreathLandmarks(rig));
  }

  if (raisedNearArm) {
    drawRaisedNearArmForeground(bctx, rig.legs[3], rig, fastEcho);
  }

  if (!fastEcho) {
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    finalizeUnifiedSilhouette(rig);
  }
}

export function paintSunBearEcho(ctx, rig, alpha = 0.22) {
  if (alpha < 0.03) return;
  const flipLeft = rig.facing < 0;
  renderSunBearIntoBuffer(rig, true);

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

export function paintSunBear(ctx, rig, opts = {}) {
  const showFx = opts.fx !== false;
  const showBones = !!opts.bones;
  const landmarks = getBreathLandmarks(rig);
  const flipLeft = rig.facing < 0;

  ctx.save();
  if (flipLeft) {
    ctx.translate(rig.cx * 2, 0);
    ctx.scale(-1, 1);
  }
  const airFade = clamp(1 - (rig.airY || 0) / 80, 0.22, 1);
  const r = rig.rear || 0;
  const shCx = mix(rig.cx + 2, rig.pelvis[0] + 4, r);
  const shRx = mix(70 * (1 + (rig.spineStretch || 0) * 0.4), 40, r) * mix(0.75, 1, airFade);
  oval(ctx, shCx, GROUND_Y + 1, shRx, 5.5 * airFade, `rgba(14, 18, 12, ${(0.38 * airFade).toFixed(2)})`);
  for (const leg of rig.legs) {
    const a = clamp(1 - leg.lift / 32) * (leg.far ? 0.24 : 0.46);
    if (a > 0.04) oval(ctx, leg.sole[0], leg.groundY + 0.5, 11.5, 2.6, `rgba(12, 15, 10, ${a.toFixed(2)})`);
  }
  ctx.restore();

  renderSunBearIntoBuffer(rig, false);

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
  drawSunBearPhysicalFX(ctx, rig, landmarks, showFx);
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
