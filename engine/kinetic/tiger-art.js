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

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './tiger-rig.js?v=20261219_224021_gemini';
import { drawTigerTorsoWounds, drawTigerLegWounds, drawTigerHeadCellWounds, normalizeDamage } from './tiger-wounds.js?v=20261219_224021_gemini';
import { drawTigerPhysicalFX } from './tiger-fx.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, abs, atan2, hypot, floor, round } = Math;
const mixPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

// Exact RGB palette harmonized directly with tiger-heads.png & siberian_tiger_turnaround reference
const PAL = {
  ink:         '#191412',
  inkRgb:      [25, 20, 18],
  stripe:      '#1e1714',
  stripeEdge:  '#4a2c17',
  orgGold:     '#e6a76a', // sunlit dorsal & withers highlight
  orgHi:       '#df9d64', // tiger-heads.png q92
  orgLit:      '#d4894c', // tiger-heads.png q75
  orgMid:      '#bd783b', // tiger-heads.png q45
  orgDark:     '#9d5e29', // warm flank shadow
  orgDeep:     '#734019', // deep anatomical muscle shadow
  // Realistic 3D-shaded feline underside cream-taupe (NEVER glaring flat shaving-cream white!)
  wHi:         '#ece6d8', // sunlit upper chest ruff
  wLit:        '#ded7c7', // feathered flank cream
  wMid:        '#c6beb0', // shaded mid-belly cream-taupe
  wShade:      '#9c9386', // 3D underside ambient shadow
  wDeep:       '#6e665c', // deep belly/groin ambient occlusion
  // Recessed far-side limb tones (warm natural shadow — never muddy grey glove!)
  farOrgHi:    '#a66632',
  farOrgMid:   '#844e23',
  farOrgDark:  '#5c3416',
  farWHi:      '#cfc5b6',
  farWShade:   '#9f9587',
  // Retractable razor feline claws
  clawHi:      '#fffbf0',
  clawMid:     '#c7bdb0',
  clawDark:    '#261f1a',
};

const HEAD_CELL_W = 192;
const HEAD_CELL_H = 168;
const HEAD_ANCHOR_X = 52;
const HEAD_ANCHOR_Y = 88;
const HEAD_DRAW_SCALE = 0.455;

// Exact pixel landmarks & DUAL-EYE almond sockets verified pixel-by-pixel on scratch/tiger_eyes_grid.png!
const CELL_META = {
  normal: {
    idx: 0, nape: [42, 34], throat: [78, 146],
    eyes: [
      { cx: 86.0, cy: 76.5, rx: 10.2, ry: 5.8, rot:  0.08 }, // near eye (preserves white brow above!)
      { cx: 120.5, cy: 75.5, rx: 6.8, ry: 5.4, rot: -0.08 }, // far eye
    ],
    nostrilNear: [116, 114], nostrilFar: [128, 112], mouthSigh: [114, 130], mouth: [118, 128],
  },
  fierce: {
    idx: 1, nape: [42, 34], throat: [80, 146],
    eyes: [
      { cx: 89.5, cy: 75.5, rx: 10.2, ry: 5.6, rot:  0.10 },
      { cx: 127.5, cy: 73.5, rx: 6.6, ry: 5.2, rot: -0.10 },
    ],
    nostrilNear: [130, 102], nostrilFar: [142, 100], mouthSigh: [126, 126], mouth: [132, 124],
  },
  roar: {
    idx: 2, nape: [42, 34], throat: [80, 146], eyes: null,
    nostrilNear: [142, 30], nostrilFar: [152, 28], mouthSigh: [136, 86], mouth: [146, 82],
  },
  bite: {
    idx: 3, nape: [42, 34], throat: [80, 146], eyes: null,
    nostrilNear: [140, 74], nostrilFar: [150, 72], mouthSigh: [134, 110], mouth: [144, 106],
  },
  hurt: {
    idx: 4, nape: [42, 34], throat: [80, 146], eyes: null,
    nostrilNear: [138, 104], nostrilFar: [148, 102], mouthSigh: [130, 126], mouth: [136, 124],
  },
  tired: {
    idx: 5, nape: [42, 34], throat: [80, 146],
    eyes: [
      { cx: 89.5, cy: 77.0, rx: 10.4, ry: 5.8, rot:  0.08 },
      { cx: 128.0, cy: 75.5, rx: 6.6, ry: 5.4, rot: -0.08 },
    ],
    nostrilNear: [132, 108], nostrilFar: [144, 106], mouthSigh: [128, 130], mouth: [134, 128],
  },
  front: {
    idx: 6, nape: [62, 50], throat: [96, 148],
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

function buildSeamlessTigerHeadSheet(srcImg) {
  const c = document.createElement('canvas');
  c.width = srcImg.width;
  c.height = srcImg.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcImg, 0, 0);

  for (const meta of CELL_BY_IDX) {
    const ox = meta.idx * HEAD_CELL_W;
    const imgData = g.getImageData(ox, 0, HEAD_CELL_W, HEAD_CELL_H);
    const d = imgData.data;
    const W = HEAD_CELL_W, H = HEAD_CELL_H;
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
          const dLeft = x - xL[y];
          if (y > 48 && dLeft < 22) {
            const yIn = smooth(clamp((y - 48) / 14, 0, 1));
            const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
            if (dLeft <= 2 && lum < 44) {
              factor = 0;
            } else {
              const jag = sin(y * 0.55) * 2.2;
              const tL = smooth(clamp((dLeft - 2 + jag) / 17, 0, 1));
              factor = min(factor, mix(1, tL, yIn));
            }
          }
          if (y > 128 && x < 96 && yBot[x] > 136) {
            const dBot = yBot[x] - y;
            const xIn = smooth(clamp((96 - x) / 28, 0, 1));
            const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
            if (dBot <= 2 && lum < 44) factor = min(factor, mix(1, 0, xIn));
            else factor = min(factor, mix(1, smooth(clamp((dBot - 2) / 12, 0, 1)), xIn * 0.88));
          }
        } else {
          if (y > 138 && yBot[x] > 144) {
            const dBot = yBot[x] - y;
            factor = min(factor, mix(1, smooth(clamp((dBot - 1) / 9, 0, 1)), 0.72));
          }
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
      cleanHeadSheet = buildSeamlessTigerHeadSheet(img);
      headSheetReady = true;
      resolve(cleanHeadSheet);
    };
    img.onerror = () => { headSheetReady = false; resolve(null); };
    img.src = new URL('../art/tiger-heads.png', import.meta.url).href;
  }),
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      cleanTurnHeadSheet = img;
      turnHeadSheetReady = true;
      resolve(cleanTurnHeadSheet);
    };
    img.onerror = () => { turnHeadSheetReady = false; resolve(null); };
    img.src = new URL('../art/tiger-head-turn.png', import.meta.url).href;
  }),
]);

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

// Dedicated scratch layer for individual far limbs or raised bipedal near arm
const legCanvas = document.createElement('canvas');
legCanvas.width = BUF_W;
legCanvas.height = BUF_H;
const lctx = legCanvas.getContext('2d', { willReadFrequently: true });

// Native 192x168 head scratch buffer for dual-eye shaded pixel blink + facial wounds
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

function drawFelineClaw(c, bx, by, ang, len, thick, far) {
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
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

  for (const [p0, p1, r0, r1] of segs) {
    fillTaperSeg(p0, p1, r0, r1);
    c.save();
    c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY); c.clip();
    c.fillStyle = fillStyle;
    c.beginPath();
    c.arc(p1[0], min(leg.groundY - 2, p1[1]), r1 * 1.03, 0, PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();

  // Continuous ankle-to-paw hull (sculpted rounded feline paw with clear toes even when prone — ZERO flat gray sausage!)
  if (biped > 0.35 && !leg.hind) {
    const pawAng = lAng + (leg.clawAng || 0.35) * 0.42;
    const pcx = ax + cos(pawAng) * 7.6;
    const pcy = ay + sin(pawAng) * 7.6;
    oval(c, pcx, pcy, 11.0, 8.4, fillStyle, pawAng);
    c.fillStyle = fillStyle;
    c.beginPath(); c.arc(ax, ay, 7.8, 0, PI * 2); c.fill();
  } else {
    const rot = leg.planted ? 0 : leg.toePitch;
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

    const fFront = leg.hind ? 12.6 : 13.8;
    const fBack  = leg.hind ? -7.0 : -7.4;
    const footFrontTop = ft(fFront - 1.2, -5.0);
    const footFrontBot = ft(fFront, -0.3);
    const footBackBot  = ft(fBack, -0.3);
    const footBackTop  = ft(fBack - 0.2, -4.2);

    c.beginPath();
    c.moveTo(shinL[0], shinL[1]);
    c.lineTo(shinR[0], shinR[1]);
    c.quadraticCurveTo(mix(shinR[0], footFrontTop[0], 0.52) + 1.0, mix(shinR[1], footFrontTop[1], 0.52), footFrontTop[0], footFrontTop[1]);
    c.lineTo(footFrontBot[0], footFrontBot[1]);
    c.lineTo(ft(fFront * 0.55, 0.2)[0], ft(fFront * 0.55, 0.2)[1]);
    c.lineTo(ft(fBack * 0.55, 0.2)[0], ft(fBack * 0.55, 0.2)[1]);
    c.lineTo(footBackBot[0], footBackBot[1]);
    c.lineTo(footBackTop[0], footBackTop[1]);
    c.quadraticCurveTo(mix(shinL[0], footBackTop[0], 0.52) - 0.8, mix(shinL[1], footBackTop[1], 0.52), shinL[0], shinL[1]);
    c.closePath();
    c.fillStyle = fillStyle;
    c.fill();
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
    // Monotonically tapering flared tail base (11.5px inside rump -> 8.2px -> 4.4px club tip)
    const rad = i === 0 ? 11.5 : (i === 1 ? 8.2 : mix(6.5, 4.4, (frac - 0.14) / 0.86));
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
  c.arc(tip[0], tip[1], 4.6, atan2(left[n - 1][1] - tip[1], left[n - 1][0] - tip[0]), atan2(right[n - 1][1] - tip[1], right[n - 1][0] - tip[0]));
  for (let i = n - 1; i >= 1; i--) {
    const mid = mixPt(right[i], right[i - 1], 0.5);
    c.quadraticCurveTo(right[i][0], right[i][1], mid[0], mid[1]);
  }
  c.lineTo(right[0][0], right[0][1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();

  // Strictly monotonic tangent cubic dorsal envelope from upper back P(-0.04,-24) onto outer tail[1]->tail[2]
  // Eliminates ANY 1px dip/notch where rump outline meets tail root!
  const pBack = P(-0.02, -24.5);
  const cp1   = P(-0.18, -23.5);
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
  c.arc(tip[0], tip[1], 5.6, atan2(left[n - 1][1] - tip[1], left[n - 1][0] - tip[0]), atan2(right[n - 1][1] - tip[1], right[n - 1][0] - tip[0]));
  for (let i = n - 2; i >= 1; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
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

  // Solid charcoal-black rounded club tip
  const prev = pts[n - 2];
  c.fillStyle = PAL.stripe;
  c.beginPath(); c.arc(mix(prev[0], tip[0], 0.72), mix(prev[1], tip[1], 0.72), 6.0, 0, PI * 2); c.fill();
  c.beginPath(); c.arc(tip[0], tip[1], 5.6, 0, PI * 2); c.fill();
  c.restore();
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

  // 1) Sculpted warm-cream paws ONLY at the lower paw/toes (warm Siberian orange stays rich down the shin like turnaround reference!)
  const pawOrigin = hock ? mixPt(hock, leg.ankle, 0.35) : mixPt(leg.joint, leg.ankle, 0.45);
  const pawTipX = biped > 0.35 ? ax + lx * 14 : sx + 5;
  const pawTipY = biped > 0.35 ? ay + ly * 14 : sy + 2;
  c.save();
  const pawG = c.createLinearGradient(pawOrigin[0], pawOrigin[1], pawTipX, pawTipY);
  pawG.addColorStop(0.00, 'rgba(232, 224, 210, 0.00)');
  pawG.addColorStop(0.50, 'rgba(232, 224, 210, 0.08)');
  pawG.addColorStop(0.78, far ? 'rgba(176, 168, 158, 0.78)' : 'rgba(228, 220, 206, 0.88)');
  pawG.addColorStop(1.00, far ? 'rgba(130, 122, 114, 0.94)' : 'rgba(202, 194, 180, 0.96)');
  c.fillStyle = pawG;
  c.beginPath();
  c.arc(biped > 0.35 ? ax + lx * 7 : sx + 3, biped > 0.35 ? ay + ly * 7 : sy - 5, 19, 0, PI * 2);
  c.fill();
  c.restore();

  // 2) Sinuous 5-point curved tiger stripes wrapping around the 3D limb cylinder (start BELOW hip/shoulder so ZERO stripe clash!)
  if (leg.hind) {
    paintCurvedLimbStripes(c, mixPt(leg.root, leg.joint, 0.28), leg.joint, 3, 14.2, 2.2, 3.0, 17, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, leg.joint, hock, 3, 9.6, 1.8, 2.2, 71, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, hock, leg.ankle, 2, 6.4, 1.2, -1.2, 89, stripeCol, edgeCol);
  } else {
    const startFrac = biped > 0.25 ? 0.30 : 0.26;
    paintCurvedLimbStripes(c, mixPt(leg.root, leg.joint, startFrac), leg.joint, 2, 13.8, -2.0, -2.4, 43, stripeCol, edgeCol);
    paintCurvedLimbStripes(c, leg.joint, leg.ankle, 3, 9.4, -1.6, -1.8, 103, stripeCol, edgeCol);
  }

  // 3) Fine directional 1px feline coat fur strands along limb muscles
  c.save();
  c.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const t = (i + 0.3) / 20;
    const lat = (hash01(i * 17.1 + (leg.hind ? 5 : 23)) - 0.5) * 18;
    const fx = mix(rx, jx, t) + cos(uAng + PI * 0.5) * lat;
    const fy = mix(ry, jy, t) + sin(uAng + PI * 0.5) * lat;
    const col = !far && lat < 0 ? 'rgba(238, 180, 114, 0.42)' : 'rgba(92, 48, 22, 0.38)';
    drawFurStrand(c, fx, fy, uAng + (hash01(i * 9.3) - 0.5) * 0.18, 4.6, 1.0, col, 0.08);
  }
  c.restore();

  // 4) Crisp rounded feline toe-creases defining 4 soft padded cat toes (active even when prone so paws read clearly!)
  if (biped <= 0.35) {
    c.save();
    c.strokeStyle = far ? 'rgba(32, 24, 18, 0.78)' : 'rgba(42, 32, 24, 0.76)';
    c.lineWidth = 1.05;
    for (const tx of [2.2, 5.8, 9.4]) {
      c.beginPath();
      c.moveTo(sx + tx, sy - 4.6);
      c.lineTo(sx + tx + 1.0, sy - 0.5);
      c.stroke();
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
    c.save();
    if (leg.planted) {
      c.beginPath(); c.rect(0, 0, LOGICAL_W, leg.groundY - 0.3); c.clip();
    }
    const rot = leg.planted ? 0 : clamp(leg.toePitch, -0.05, 0.28);
    const cs = cos(rot), sn = sin(rot);
    const ft = (fx, fy) => [sx + fx * cs - fy * sn, sy + fx * sn + fy * cs];
    const clawSpecs = leg.hind
      ? [[4.4, -2.5, 4.4, 0.14], [8.0, -2.6, 5.0, 0.12], [11.2, -2.8, 5.2, 0.10], [13.0, -3.0, 4.4, 0.08]]
      : [[3.8, -2.6, 5.4, 0.16], [7.6, -2.8, 6.4, 0.14], [11.0, -3.0, 6.8, 0.12], [13.5, -3.2, 5.8, 0.09]];
    for (const [fx, fy, cLen, cAng] of clawSpecs) {
      const [bx, by] = ft(fx, fy);
      drawFelineClaw(c, bx, by, rot + cAng, cLen * clawsOut, leg.hind ? 1.35 : 1.65, far);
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

  // Underbelly cast shadow darkening upper far leg cleanly under torso
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  const usG = lctx.createLinearGradient(rx - ux * 6, ry - uy * 6, jx + ux * 8, jy + uy * 8);
  usG.addColorStop(0.00, 'rgba(26, 15, 10, 0.72)');
  usG.addColorStop(0.65, 'rgba(30, 18, 12, 0.24)');
  usG.addColorStop(1.00, 'rgba(30, 18, 12, 0.00)');
  lctx.fillStyle = usG;
  lctx.fillRect(minX - 4, minY - 4, (maxX - minX) + 8, (maxY - minY) + 8);

  paintLegInteriorDetails(lctx, leg, true, rig);
  lctx.restore();

  drawLegClaws(lctx, leg, true, rig);

  // Quantize raised near arm in pixel space BEFORE compositing in front of head/chest!
  const { x0, y0, w, h } = tigerBufBounds(rig);
  quantizeCanvasRect(lctx, x0, y0, w, h);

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
  const napeIn   = headPoint(rig, meta.nape[0] + 22, meta.nape[1] + 15);
  const throatIn = headPoint(rig, meta.throat[0] + 12, meta.throat[1] - 18);
  const throatPt = headPoint(rig, meta.throat[0] - 4, meta.throat[1] - 4);

  const scapPeak = P(0.84, -30 - scap - arch * 0.35 + r * 4);
  const napeMid = [
    mix(scapPeak[0], napePt[0], 0.50),
    mix(scapPeak[1], napePt[1], 0.44) - 2.4,
  ];
  const chestFront = P(0.96, 23 + swell * 0.4 + r * 5);
  // Smooth tucked athletic chest/throat curve (ZERO sagging choux-cream chin lump!)
  const brisketPt = [
    mix(chestFront[0], throatPt[0], 0.52) - 1.5,
    mix(chestFront[1], throatPt[1], 0.52) - 0.5,
  ];

  const clampG = (pt) => [pt[0], min(GROUND_Y - 2, pt[1])];
  const outlinePts = [
    P(-0.24,   4),
    P(-0.21, -13),
    P(-0.08, -23),
    P( 0.12, -25 - arch * 0.5),
    P( 0.42, -22 - arch * 0.7 + cr * 3.0),
    P( 0.68, -26 - scap * 0.6 - arch * 0.4),
    scapPeak,
    napeMid,
    napePt,
    napeIn,
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P( 0.72,  27 + sag * 0.5 + swell * 0.6 + r * 4)), // Sleek athletic ribcage!
    clampG(P( 0.46,  23 + sag * 0.5 + swell * 0.5 + r * 2)), // Smooth feline waist tuck (ZERO stair step!)
    clampG(P( 0.18,  18 + sag * 0.3 + r * 2)),
    clampG(P(-0.06,  16 + r * 2)),
    clampG(P(-0.20,  13)),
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

  // 3) Near hind leg + organic sweeping flank-fold web joining lower belly smoothly into front of thigh!
  fillLegSilhouette(mctx, nearHind, rig, PAL.orgMid);
  if ((rig.prone || 0) < 0.45) {
    const flankA = clampG(P(0.24, 19));
    const flankB = mixPt(nearHind.root, nearHind.joint, 0.78);
    mctx.beginPath();
    mctx.moveTo(P(0.04, 8)[0], P(0.04, 8)[1]);
    mctx.lineTo(flankA[0], flankA[1]);
    mctx.quadraticCurveTo(mix(flankA[0], flankB[0], 0.48), mix(flankA[1], flankB[1], 0.48) - 2, flankB[0] + 6, min(GROUND_Y - 4, flankB[1]));
    mctx.lineTo(nearHind.root[0], nearHind.root[1]);
    mctx.closePath();
    mctx.fillStyle = PAL.orgMid;
    mctx.fill();
  }

  // 4) Near front leg + smooth pectoral-armpit web (when quadruped/crouch/running — ZERO vertical seam!)
  if (mergeNearFront) {
    fillLegSilhouette(mctx, nearFront, rig, PAL.orgMid);
    if ((rig.prone || 0) < 0.45) {
      const pitA = clampG(P(0.64, 24));
      const pitB = mixPt(nearFront.root, nearFront.joint, 0.74);
      mctx.beginPath();
      mctx.moveTo(P(0.82, 8)[0], P(0.82, 8)[1]);
      mctx.lineTo(pitA[0], pitA[1]);
      mctx.quadraticCurveTo(mix(pitA[0], pitB[0], 0.50), mix(pitA[1], pitB[1], 0.50) - 2.5, pitB[0] - 5, min(GROUND_Y - 4, pitB[1]));
      mctx.lineTo(nearFront.root[0], nearFront.root[1]);
      mctx.closePath();
      mctx.fillStyle = PAL.orgMid;
      mctx.fill();

      // Smooth curved pectoral blend into front chest
      const chestB = mixPt(nearFront.root, nearFront.joint, 0.45);
      mctx.beginPath();
      mctx.moveTo(chestFront[0], chestFront[1]);
      mctx.quadraticCurveTo(mix(chestFront[0], chestB[0], 0.5), mix(chestFront[1], chestB[1], 0.5), chestB[0] + 8, chestB[1] + 4);
      mctx.lineTo(nearFront.root[0], nearFront.root[1]);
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

  // 2) 100% OPAQUE SPLIT ANATOMICAL CREAM UNDERSIDE (ZERO white sitting under orange shoulder or hind thigh -> ZERO semi-transparent look!)
  const wG = mctx.createLinearGradient(...P(0.50, 8), ...P(0.50, 28));
  wG.addColorStop(0.00, PAL.wHi);
  wG.addColorStop(0.32, PAL.wLit);
  wG.addColorStop(0.64, PAL.wMid);
  wG.addColorStop(0.88, PAL.wShade);
  wG.addColorStop(1.00, PAL.wDeep);

  // Zone A: Tucked athletic belly STRICTLY between hind thigh (u >= 0.22) and front shoulder (u <= 0.68)!
  const bellyZoneA = [
    P(0.22, 17.5),
    P(0.32, 13.5),
    P(0.48, 13.5),
    P(0.62, 15.5),
    P(0.70, 20.5),
    clampG(P(0.66, 29)),
    clampG(P(0.46, 28)),
    clampG(P(0.24, 24)),
  ];
  mctx.save();
  traceSmooth(mctx, bellyZoneA);
  mctx.fillStyle = wG;
  mctx.fill();
  mctx.restore();

  // Zone B: Front throat & narrow chest bib strictly IN FRONT of the near shoulder (NEVER behind front shoulder!)
  const chestBibPts = [
    P(0.92, 11.0),
    P(0.97,  3.5),
    throatIn,
    clampG(throatPt),
    clampG(brisketPt),
    clampG(chestFront),
    clampG(P(0.92, 26.0)),
    P(0.88, 19.0),
  ];
  mctx.save();
  traceSmooth(mctx, chestBibPts);
  mctx.fillStyle = wG;
  mctx.fill();
  mctx.restore();

  // Crisp 100% OPAQUE directional fur tufts ONLY along the real belly/chest fur edges (ZERO translucent smudge over shoulder or thigh!)
  mctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const u = 0.24 + (i / 15) * 0.42;
    const v = 14.2 + sin(u * 10) * 1.4;
    const pt = P(u, v);
    const col = i % 2 === 0 ? PAL.wLit : PAL.orgLit;
    drawFurStrand(mctx, pt[0], pt[1], ang + PI * 0.74, 4.4, 1.35, col, 0.10);
  }
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const pt = mixPt(P(0.95, 5), P(0.90, 22), t);
    const col = i % 2 === 0 ? PAL.wLit : PAL.orgLit;
    drawFurStrand(mctx, pt[0], pt[1], ang + PI * 0.65, 4.2, 1.35, col, 0.10);
  }

  // Subtle 3D anatomical muscle shadows (pure opaque-looking warm umber — ZERO white bleed-through!)
  if (mergeNearFront) {
    const [shx, shy] = nearFront.root;
    const [elx, ely] = nearFront.joint;
    softShade(mctx, [mix(shx, elx, 0.52) - 8, mix(shy, ely, 0.52) + 4], 11, 16, 108, 56, 22, 0.28, atan2(ely - shy, elx - shx));
  }
  softShade(mctx, P(0.16, 14), 13, 10, 112, 60, 26, 0.24, ang - 0.2);
  // Sunlit muscular scapula & rump highlights
  softShade(mctx, P(0.82, -18 - scap * 0.4), 28, 16, 238, 178, 114, 0.44, ang + 0.1);
  softShade(mctx, P(0.02, -13), 26, 15, 232, 168, 104, 0.34, ang - 0.05);

  // Seamless neck-collar harmonization matching tiger-heads.png orange nape & shaded winter throat ruff
  const [shx0, shy0] = rig.shoulder;
  const [hx0, hy0] = rig.headSocket;
  const collarCx = mix(shx0 + 6, hx0 + 4, 0.56);
  softShade(mctx, [collarCx, napePt[1] + 10],  36, 20, 212, 137,  76, 0.48, 0.08);
  softShade(mctx, [collarCx, throatPt[1] - 4], 24, 14, 226, 220, 206, 0.60, 0.00);

  // 3) Tail rings, gradient & black club tip (painted cleanly inside the unified tail+rump!)
  paintTailDetails(mctx, rig);

  // 4) MUSEUM-GRADE SINUOUS 5-POINT CURVED BRANCHING TIGER STRIPES across Torso (with optional 3D cylindrical bodyTwist roll!)
  const twistAmp = rig.bodyTwist || 0;
  const twistPh = rig.bodyTwistPhase || 0;
  const stripeSpecs = [
    // [uTop, vTop, uBot, vBot, curve, wPeak, forkU, forkV, forkU2, forkV2]
    [-0.17, -21, -0.11,   5, -0.05, 2.2, null, null, null, null],
    [-0.07, -23, -0.01,   7, -0.04, 2.5, -0.11,  2, null, null],
    [ 0.06, -24,  0.10,  11, -0.03, 2.0,  0.14,  4, null, null],
    [ 0.14, -24,  0.20,  17, -0.02, 2.6,  0.09,  8,  0.23,  8],
    [ 0.27, -23,  0.31,  18, -0.03, 2.1, null, null, null, null],
    [ 0.35, -23,  0.39,  19, -0.02, 2.7,  0.30,  8,  0.42,  6],
    [ 0.48, -23,  0.52,  19, -0.03, 2.2,  0.55,  5, null, null],
    [ 0.56, -24,  0.61,  19, -0.02, 2.5,  0.51, 10, null, null],
    [ 0.69, -26 - scap * 0.4, 0.72, 15, -0.03, 2.4, 0.64,  8, 0.76,  6],
    [ 0.79, -29 - scap * 0.6, 0.82,  8, -0.03, 2.6, 0.85,  2, null, null],
    [ 0.90, -28 - scap * 0.4, 0.93,  5, -0.02, 2.1, 0.85,  0, null, null],
  ];
  for (const [u0, v0, u2, v2, curv, wp, fu, fv, fu2, fv2] of stripeSpecs) {
    const uMid = (u0 + u2) * 0.5;
    // Phase-delayed 3D cylindrical barrel roll along spine (neck u=1 leads -> ribs -> rump u=0!)
    const rollV = twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(uMid, 0, 1)) * 2.1) * twistAmp * 6.2 : 0;
    const rollC = twistAmp > 0.01 ? sin(twistPh - (1.0 - clamp(uMid, 0, 1)) * 2.1) * twistAmp * 0.032 : 0;
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      const u = mix(u0, u2, t) + sin(t * PI) * (curv + rollC) + sin(t * PI * 2) * 0.008;
      const v = mix(v0, v2, t) + rollV * (0.45 + 0.55 * sin(t * PI));
      pts.push(P(u, v));
    }
    const ws = [0.4, wp * 0.82, wp, wp * 0.65, 0.28];
    drawOrganicStripe(mctx, pts, ws.map((w) => w + 0.45), PAL.stripeEdge);
    drawOrganicStripe(mctx, pts, ws, PAL.stripe);
    if (fu !== null) {
      drawOrganicStripe(mctx, [pts[2], mixPt(pts[2], P(fu, fv + rollV * 0.6), 0.55), P(fu, fv + rollV * 0.6)], [wp * 0.65, wp * 0.42, 0.25], PAL.stripe);
    }
    if (fu2 !== null) {
      drawOrganicStripe(mctx, [pts[1], mixPt(pts[1], P(fu2, fv2 + rollV * 0.5), 0.55), P(fu2, fv2 + rollV * 0.5)], [wp * 0.52, wp * 0.34, 0.25], PAL.stripe);
    }
  }
  // 2 curved nape/neck collar stripes seamlessly unifying head stripes with shoulder!
  const napeS1 = [mixPt(scapPeak, napePt, 0.45), [mix(shx0, hx0, 0.55), mix(scapPeak[1], throatPt[1], 0.34)], [mix(shx0, hx0, 0.68), mix(scapPeak[1], throatPt[1], 0.55)]];
  const napeS2 = [mixPt(scapPeak, napePt, 0.78), [mix(shx0, hx0, 0.82), mix(napePt[1], throatPt[1], 0.36)], [mix(shx0, hx0, 0.92), mix(napePt[1], throatPt[1], 0.52)]];
  drawOrganicStripe(mctx, napeS1, [0.35, 1.9, 0.3], PAL.stripe);
  drawOrganicStripe(mctx, napeS2, [0.35, 1.7, 0.3], PAL.stripe);

  // Subtle floating rib-edge stripe flecks
  for (const [u, v, len] of [[0.20, 12, 6], [0.44, 14, 6], [0.64, 14, 6], [0.77, 12, 5]]) {
    drawOrganicStripe(mctx, [P(u, v - len * 0.5), P(u + 0.025, v + len * 0.5)], [0.3, 1.25], PAL.stripe);
  }

  // 5) Paint sculpted cream paws, sinuous limb stripes, toe creases & wounds directly inside the unified mass!
  // When prone > 0.35, repaint folded nearHind with a clean sunlit orange thigh cover FIRST so hind stripes NEVER tangle with torso stripes underneath!
  if ((rig.prone || 0) > 0.35) {
    mctx.save();
    // Subtle cast shadow under the folded thigh separating it cleanly from collapsed flank
    mctx.strokeStyle = 'rgba(42, 22, 10, 0.38)';
    mctx.lineWidth = 4.2;
    mctx.lineCap = 'round';
    mctx.beginPath();
    mctx.moveTo(nearHind.root[0], nearHind.root[1] + 2);
    mctx.quadraticCurveTo(nearHind.joint[0] + 4, nearHind.joint[1] + 3, nearHind.hock[0], nearHind.hock[1] + 2);
    mctx.stroke();
    // Repaint clean sunlit orange fur over folded nearHind silhouette BEFORE adding its crisp thigh stripes!
    const hg = mctx.createLinearGradient(nearHind.joint[0], nearHind.joint[1] - 12, nearHind.hock[0], nearHind.sole[1]);
    hg.addColorStop(0.00, PAL.orgGold);
    hg.addColorStop(0.35, PAL.orgHi);
    hg.addColorStop(0.75, PAL.orgMid);
    hg.addColorStop(1.00, PAL.orgDark);
    fillLegSilhouette(mctx, nearHind, rig, hg);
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

  // 6) Fine directional 1px winter coat fur strands stitching torso, belly, rump & shoulders seamlessly!
  mctx.lineCap = 'round';
  for (let i = 0; i < 165; i++) {
    const u = -0.22 + hash01(i * 19.3 + 3) * 1.20;
    const v = -24 + hash01(i * 29.7 + 7) * 46;
    const pt = P(u, v);
    const furAng = ang + PI * 0.76 + (hash01(i * 11.1) - 0.5) * 0.22 - r * 0.34;
    const isBelly = v > 13 || (u > 0.85 && v > 4);
    const col = isBelly
      ? (v > 20 ? 'rgba(130, 122, 110, 0.44)' : 'rgba(232, 224, 210, 0.48)')
      : (v < -10 ? 'rgba(238, 178, 110, 0.44)' : 'rgba(138, 76, 32, 0.36)');
    drawFurStrand(mctx, pt[0], pt[1], furAng, 4.6 + (i % 3) * 1.1, 1.0, col, 0.09);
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

  // Feather ONLY the extreme top-back shoulder socket edge (0..12% strictly over orange scapula — NEVER exposing white chest underneath!)
  const uDx = jx - rx, uDy = jy - ry;
  const uLen = hypot(uDx, uDy) || 1;
  const ux = uDx / uLen, uy = uDy / uLen;
  lctx.save();
  lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  lctx.globalCompositeOperation = 'destination-out';
  const sockG = lctx.createLinearGradient(rx - ux * 12, ry - uy * 12, rx + ux * (uLen * 0.12), ry + uy * (uLen * 0.12));
  sockG.addColorStop(0.00, 'rgba(0,0,0,0.88)');
  sockG.addColorStop(0.50, 'rgba(0,0,0,0.28)');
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

  c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);

  if (rig.hitFlash > 0.2) {
    c.globalAlpha = rig.hitFlash * 0.28;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(headSrc, srcX, 0, HEAD_CELL_W, HEAD_CELL_H, -ax, -ay, dw, dh);
  }
  c.restore();
}

// =========================================================================
// PASS 3B: TRUE 2.5D VOLUMETRIC ROTATING SIBERIAN TIGER TORSO + 33-ANGLE FIERCE HEAD (for 14 snap_turn!)
// Calibrated 1:1 to 2D athletic Siberian Tiger silhouette (sleek feline waist, snow-white chest bib, rotating curved stripes!)
// =========================================================================
function drawVolumetricTigerTurnTorso(targetCtx, rig) {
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
  // Sleek 1:1 athletic tiger proportions (NOT bulky bear hump!)
  const rumpRx = mix(22, 26, frontness);
  const rumpRy = mix(20, 22, frontness);
  const shRx   = mix(24, 30, frontness);
  const shRy   = mix(25, 27, frontness);
  const rumpCy = py - mix(1.0, 2.0, frontness);
  const shCy   = shy - mix(1.5, 2.5, frontness);
  const topY   = min(rumpCy - rumpRy, shCy - shRy, my - 26 - arch);
  const botY   = clampG(max(rumpCy + rumpRy, shCy + shRy, my + 24 + sag + swell));

  // 1) Rotating 3D striped tiger tail behind rump!
  const pts = rig.tail;
  if (pts && pts.length >= 3) {
    const n = pts.length;
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], prev = pts[max(0, i - 1)], next = pts[min(n - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1];
      const d = hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      const rad = i === 0 ? 9.5 : mix(6.4, 4.4, i / (n - 1));
      left.push([p[0] + nx * rad, p[1] + ny * rad]);
      right.push([p[0] - nx * rad, p[1] - ny * rad]);
    }
    mctx.beginPath();
    mctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) mctx.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) mctx.lineTo(right[i][0], right[i][1]);
    mctx.closePath();
    mctx.fillStyle = PAL.orgMid;
    mctx.fill();
  }

  // 2) Sleek tiger haunch, athletic mid-trunk, muscular shoulder & neck collar
  mctx.fillStyle = PAL.orgMid;
  mctx.beginPath(); mctx.ellipse(px, rumpCy, rumpRx, rumpRy, 0, 0, PI * 2); mctx.fill();
  if (abs(shx - px) > 2) {
    mctx.beginPath();
    mctx.moveTo(px - cY * 2, rumpCy - rumpRy + 2);
    mctx.quadraticCurveTo(mx, my - 24 - arch * 0.7, shx + cY * 2, shCy - shRy + 2);
    mctx.lineTo(shx + cY * 2, clampG(shCy + shRy - 1));
    mctx.quadraticCurveTo(mx, clampG(my + 22 + sag), px - cY * 2, clampG(rumpCy + rumpRy - 2));
    mctx.closePath();
    mctx.fill();
  }
  mctx.beginPath(); mctx.ellipse(shx, shCy, shRx, shRy, 0, 0, PI * 2); mctx.fill();
  const neckMidX = mix(shx, hcx, 0.56);
  const neckTopY = mix(shCy - shRy + 4, hcy - 18, 0.52);
  const neckBotY = clampG(mix(shCy + shRy - 2, hcy + 18, 0.56));
  mctx.beginPath();
  mctx.ellipse(neckMidX, (neckTopY + neckBotY) * 0.5, mix(18, 25, frontness), max(14, (neckBotY - neckTopY) * 0.50), 0, 0, PI * 2);
  mctx.fill();

  // 3) Shade, snow-white chest bib & rotating curved stripes strictly inside silhouette!
  mctx.save();
  mctx.globalCompositeOperation = 'source-atop';
  const leftEdge  = min(px - rumpRx, shx - shRx, hcx - 32) - 8;
  const rightEdge = max(px + rumpRx, shx + shRx, hcx + 32) + 8;
  const spanW = max(24, rightEdge - leftEdge);

  const cylV = mctx.createLinearGradient(0, topY, 0, botY);
  cylV.addColorStop(0.00, PAL.orgGold);
  cylV.addColorStop(0.22, PAL.orgHi);
  cylV.addColorStop(0.50, PAL.orgLit);
  cylV.addColorStop(0.76, PAL.orgMid);
  cylV.addColorStop(0.92, PAL.orgDark);
  cylV.addColorStop(1.00, PAL.orgDeep);
  mctx.fillStyle = cylV;
  mctx.fillRect(leftEdge - 60, topY - 10, spanW + 120, (botY - topY) + 40);

  // 3D cylindrical horizontal limb-darkening
  const cylH = mctx.createLinearGradient(leftEdge, 0, rightEdge, 0);
  const edgeDark = 0.20 + frontness * 0.34;
  cylH.addColorStop(0.00, `rgba(38, 20, 10, ${edgeDark.toFixed(3)})`);
  cylH.addColorStop(0.24, `rgba(48, 26, 14, ${(edgeDark * 0.32).toFixed(3)})`);
  cylH.addColorStop(0.54, 'rgba(232, 168, 102, 0.14)');
  cylH.addColorStop(1.00, `rgba(38, 20, 10, ${(edgeDark * 0.78).toFixed(3)})`);
  mctx.fillStyle = cylH;
  mctx.fillRect(leftEdge, topY - 10, spanW, (botY - topY) + 24);

  // Snow-white 3D-shaded front chest bib & continuous lower belly matching 2D Siberian Tiger 1:1 across 0°..180°!
  const chestG = mctx.createLinearGradient(shx, shCy - 4, shx, clampG(shCy + shRy + 4));
  chestG.addColorStop(0.00, PAL.wHi);
  chestG.addColorStop(0.45, PAL.wLit);
  chestG.addColorStop(0.80, PAL.wMid);
  chestG.addColorStop(1.00, PAL.wShade);
  mctx.fillStyle = chestG;
  mctx.beginPath();
  mctx.ellipse(shx + cY * 14, shCy + 11, mix(14, 24, frontness), mix(13, 19, frontness), 0, 0, PI * 2);
  mctx.fill();
  if (abs(shx - px) > 8) {
    mctx.beginPath();
    mctx.ellipse(mx, clampG(my + 18 + sag * 0.5), abs(shx - px) * 0.34, 8.5, 0, 0, PI * 2);
    mctx.fill();
  }

  // Rotating 3D UV-locked charcoal tiger stripes across ENTIRE turning torso (rump + mid-trunk + outer shoulders!)
  // When near dead-front (frontness > 0.72), vertical rib stripes smoothly yield to curved shoulder-contour stripes -> ZERO crosshatch!
  const sideVis = clamp(1 - (frontness - 0.68) / 0.30, 0, 1);
  if (sideVis > 0.05) {
    const stripeStations = [-0.20, -0.06, 0.08, 0.22, 0.36, 0.50, 0.64, 0.78, 0.90];
    for (let i = 0; i < stripeStations.length; i++) {
      const frac = stripeStations[i];
      const lx = mix(px, shx, frac) + (frac < 0 ? cY * frac * 24 : 0);
      const ly = mix(rumpCy, shCy, clamp(frac, 0, 1));
      const rxSpan = mix(rumpRy, shRy, clamp(frac, 0, 1)) * 0.92;
      const curv = cY * 5.2;
      const sPts = [
        [lx - curv * 0.5, ly - rxSpan],
        [lx + curv * 0.3, ly - rxSpan * 0.22],
        [lx - curv * 0.2, ly + rxSpan * 0.42],
        [lx + curv * 0.4, ly + rxSpan * 0.80],
      ];
      drawOrganicStripe(mctx, sPts, [0.4 * sideVis, 2.3 * sideVis, 2.1 * sideVis, 0.35 * sideVis], PAL.stripe);
    }
  }
  // Curved diagonal ribcage/shoulder contour stripes ONLY near 60°..120° (strictly non-overlapping -> ZERO grid/crosshatch!)
  if (frontness > 0.62) {
    const flankA = clamp((frontness - 0.62) / 0.32, 0, 1);
    const bodySpanX = max(shRx, rumpRx) + abs(shx - px) * 0.35;
    const midFlankX = (shx + px) * 0.5;
    const midFlankY = (shCy + rumpCy) * 0.5;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const yOff = -15 + k * 9.5;
        const outerX = midFlankX + side * (bodySpanX * (0.98 - abs(yOff) * 0.008));
        const innerX = midFlankX + side * (bodySpanX * (0.50 - k * 0.03));
        const fPts = [
          [outerX, midFlankY + yOff - 5],
          [mix(outerX, innerX, 0.48), midFlankY + yOff],
          [innerX, midFlankY + yOff + 7],
        ];
        drawOrganicStripe(mctx, fPts, [0.45 * flankA, 2.2 * flankA, 0.35 * flankA], PAL.stripe);
      }
    }
  }

  // Tail rings on 3D tail
  paintTailDetails(mctx, rig);

  // Chin cast shadow onto chest bib at 45°..135°
  softShade(mctx, [hcx, hcy + 20], 24 + frontness * 8, 10, 44, 24, 14, 0.32 + frontness * 0.22);

  mctx.restore();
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
      const luma = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;
      if (luma > 44) needsInk[i] = 1;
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
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) < -2) drawFarLimb(bctx, leg, rig);
    }
    drawVolumetricTigerTurnTorso(bctx, rig);
    for (const leg of sortedLegs) {
      if ((leg.depthZ || 0) >= -2) {
        // Near-side limbs during 2.5D turn rendered 100% OPAQUE (ZERO destination-out semi-transparency over white chest!)
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, BUF_W, BUF_H);
        lctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
        lctx.globalCompositeOperation = 'source-over';
        fillLegSilhouette(lctx, leg, rig, PAL.orgMid);
        lctx.save();
        lctx.globalCompositeOperation = 'source-atop';
        const cyl = lctx.createLinearGradient(leg.root[0] - 12, leg.root[1], leg.ankle[0] + 12, leg.ankle[1]);
        cyl.addColorStop(0.0, PAL.orgHi); cyl.addColorStop(0.55, PAL.orgMid); cyl.addColorStop(1.0, PAL.orgDark);
        lctx.fillStyle = cyl; lctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        paintLegInteriorDetails(lctx, leg, false, rig);
        lctx.restore();
        drawLegClaws(lctx, leg, false, rig);
        bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.drawImage(legCanvas, 0, 0); bctx.restore();
        bctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
      }
    }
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

  // Z=2 (Head): Seamless 2D Realistic Pixel Head + Dual-Eye Shaded Blink (in front of neck & far arm!)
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
