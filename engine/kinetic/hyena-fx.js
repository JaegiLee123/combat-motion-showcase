// African Spotted Hyena (S+ Rank · 72 kg · 1,100 PSI Bone-Crushing Jaws)
// Pure Physical 16-Bit Savanna Dusk Sakuga + Bone-Shatter Bite + Ohtani-Grade Swing FX
// Strictly enforces Invariants #5 & #12 (ZERO PPT FX, ZERO Wi-Fi arcs, ZERO 8-point yellow stars!)

import { GROUND_Y, clamp } from './hyena-rig.js?v=20261221_092647_codex';
import { drawHyenaBreathFX } from './hyena-breath.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const randO = (i) => {
  const h = sin(i * 74.231 + 9.1) * 5013.554;
  return h - Math.floor(h);
};

function drawSakugaShard(c, p, q, w, col) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const d = hypot(dx, dy) || 1;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  c.quadraticCurveTo(p[0] + dx * 0.27 - (dy / d) * w, p[1] + dy * 0.27 + (dx / d) * w, q[0], q[1]);
  c.quadraticCurveTo(p[0] + dx * 0.27 + (dy / d) * w * 0.65, p[1] + dy * 0.27 - (dx / d) * w * 0.65, p[0], p[1]);
  c.closePath();
  c.fill();
}

function drawTaperedRibbon(c, cx, cy, r, a0, a1, maxThick, fill) {
  const steps = 16;
  const outer = [], inner = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const w = maxThick * pow(sin(t * PI), 1.45);
    outer.push([cx + cos(ang) * (r + w * 0.55), cy + sin(ang) * (r + w * 0.55)]);
    inner.push([cx + cos(ang) * (r - w * 0.45), cy + sin(ang) * (r - w * 0.45)]);
  }
  c.beginPath();
  c.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(outer[i][0], outer[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// 1,100 PSI Bone-Crushing Sakuga Splinter Burst (ivory bone chips + dark ink + amber-gold shock!)
function drawBoneCrushSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 14, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalAlpha = pow(a, 1.15);

  const arcCount = Math.max(3, round(count * 0.35));
  for (let i = 0; i < arcCount; i++) {
    const span = (hash(seed + i * 17) * 2 - 1) * coneHalf;
    const ang = dirBias + span;
    const r = (5 + (1 - pow(1 - u, 3)) * (24 + hash(seed + i * 29) * 19)) * scale;
    const len = 0.14 + hash(seed + i * 13) * 0.24;
    const col = i % 3 === 0 ? '#1e130c' : (i % 3 === 1 ? '#e6a856' : '#fff8e8');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.3 + hash(seed + i * 7) * 1.2) * a * scale, col);
  }
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.35 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (5 + 40 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 15 * scale;
    const tailLen = (4 + hash(seed + j * 23) * 8.0) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.6;
    const col = j % 3 === 0 ? '#1e130c' : (j % 3 === 1 ? '#f2d9b4' : '#fffdf4');
    drawSakugaShard(c, [px, py], [qx, qy], (0.65 + hash(seed + j * 11) * 1.15) * a * scale, col);
  }
  c.restore();
}

function drawGroundCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 4; s++) {
    x += dir * (len / 4) * (0.78 + hash(seed + s * 7) * 0.44);
    y += (hash(seed + s * 13) - 0.34) * 2.4;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(34, 22, 14, ${(alpha * 0.86).toFixed(3)})`;
  c.lineWidth = 1.45;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(218, 178, 124, ${(alpha * 0.56).toFixed(3)})`;
  c.lineWidth = 0.82;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

function drawBadlandsDustBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.82, 0, 0.84);
  if (a < 0.03) return;
  const puffs = [
    [-r * 0.44, -r * 0.14, r * 0.72],
    [ r * 0.36, -r * 0.24, r * 0.82],
    [ 0,        -r * 0.48, r * 0.78],
  ];
  for (const [ox, oy, pr] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2;
    const py = y + oy - t * 3.6;
    c.fillStyle = `rgba(98, 68, 42, ${(a * 0.52).toFixed(3)})`;
    c.beginPath(); c.arc(px, py + pr * 0.20, pr, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(176, 134, 86, ${(a * 0.76).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, pr * 0.88, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(236, 206, 158, ${(a * 0.64).toFixed(3)})`;
    c.beginPath(); c.arc(px + pr * 0.18, py - pr * 0.22, pr * 0.54, 0, PI * 2); c.fill();
  }
}

function drawBadlandsDebris(c, x, y, sz, rot, alpha, isGrass) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (isGrass) {
    c.fillStyle = `rgba(182, 144, 78, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 1.6, 0);
    c.quadraticCurveTo(0, -sz * 0.45, sz * 1.6, -sz * 0.2);
    c.quadraticCurveTo(0, sz * 0.28, -sz * 1.6, 0);
    c.fill();
  } else {
    c.fillStyle = `rgba(88, 62, 38, ${alpha.toFixed(3)})`;
    c.fillRect(-sz * 0.7, -sz * 0.5, sz * 1.4, sz);
    c.fillStyle = `rgba(218, 184, 132, ${(alpha * 0.72).toFixed(3)})`;
    c.fillRect(-sz * 0.5, -sz * 0.5, sz * 0.8, sz * 0.4);
  }
  c.restore();
}

// =========================================================================
// OHTANI-GRADE PATH-SAMPLED BONE-CRUSHER SWING RIBBON (INVARIANT #12!)
// =========================================================================
function collectSwingPath(samplePoseFn, sheet, f, opts, tr) {
  const legIdx = tr.legIdx ?? 3;
  const fStart = tr.fStart ?? Math.max(0, f - 10);
  const fEnd = Math.min(f, tr.fEnd ?? f);
  const span = Math.max(1, fEnd - fStart);
  const steps = Math.min(26, Math.max(8, round(span * 2.2)));
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const sf = fStart + (i / steps) * (fEnd - fStart);
    const r = samplePoseFn(sheet, sf, opts);
    const leg = r.legs && r.legs[legIdx];
    if (!leg) continue;
    const tip = leg.ankle || leg.sole;
    const jnt = leg.joint || leg.root;
    const dx = tip[0] - jnt[0], dy = tip[1] - jnt[1];
    const d = hypot(dx, dy) || 1;
    const dir = r.facing < 0 ? -1 : 1;
    const rawX = tip[0] + (dx / d) * 6.5;
    const wx = dir < 0 ? (r.cx * 2 - rawX) : rawX;
    const wy = tip[1] + (dy / d) * 6.5;
    pts.push([wx, wy, jnt[0], jnt[1]]);
  }
  return pts;
}

function drawSampledRibbon(c, pts, maxW, col, alpha) {
  if (pts.length < 3 || alpha < 0.03) return;
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const t = i / (pts.length - 1);
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(pts.length - 1, i + 1)];
    const tx = p1[0] - p0[0], ty = p1[1] - p0[1];
    const td = hypot(tx, ty) || 1;
    const nx = -ty / td, ny = tx / td;
    const w = maxW * pow(sin(t * PI), 0.72) * (0.28 + 0.72 * t);
    L.push([pts[i][0] + nx * w * 0.55, pts[i][1] + ny * w * 0.55]);
    R.push([pts[i][0] - nx * w * 0.45, pts[i][1] - ny * w * 0.45]);
  }
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath();
  c.fill();
  c.restore();
}

export function drawHyenaSwipeBack(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  if (rig.chalkBursts) {
    for (const cb of rig.chalkBursts) {
      const life = clamp(cb.life || 0, 0, 1);
      if (life < 0.05) continue;
      const dir = rig.facing < 0 ? -1 : 1;
      const x = dir < 0 ? (rig.cx * 2 - cb.x) : cb.x;
      drawBadlandsDustBillow(c, x, cb.y, (cb.r || 12) * (1.25 - life * 0.35), life, cb.seed || 7);
    }
  }
  const tr = rig.swipeTrail;
  if (!tr) return;
  const life = clamp(tr.life || 0, 0, 1);
  if (life < 0.05) return;
  const pts = collectSwingPath(samplePoseFn, sheet, f, opts, tr);
  if (pts.length < 3) return;
  drawSampledRibbon(c, pts, (tr.width || 18) * 1.15, '#1e130c', life * 0.44);
  drawSampledRibbon(c, pts, (tr.width || 18) * 0.92, '#c8843c', life * 0.52);
}

export function drawHyenaSwipeFront(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx || !rig.swipeTrail) return;
  const tr = rig.swipeTrail;
  const life = clamp(tr.life || 0, 0, 1);
  if (life < 0.05) return;
  const pts = collectSwingPath(samplePoseFn, sheet, f, opts, tr);
  if (pts.length < 3) return;

  c.save();
  c.globalCompositeOperation = 'screen';
  drawSampledRibbon(c, pts, (tr.width || 18) * 0.72, '#f0b65a', life * 0.64);
  drawSampledRibbon(c, pts, (tr.width || 18) * 0.34, '#fff8e2', life * 0.88);
  c.restore();

  // 4 blunt-claw speed tracks + apex splinter flash
  c.save();
  c.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const off = (k - 1.5) * 3.0;
    c.strokeStyle = k === 1 || k === 2
      ? `rgba(255, 248, 224, ${(life * 0.76).toFixed(3)})`
      : `rgba(232, 176, 98, ${(life * 0.56).toFixed(3)})`;
    c.lineWidth = k === 1 || k === 2 ? 1.4 : 0.95;
    c.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) c.moveTo(p[0], p[1] + off);
      else c.lineTo(p[0], p[1] + off);
    }
    c.stroke();
  }
  if (tr.apex && life > 0.45) {
    const tip = pts[pts.length - 1];
    drawBoneCrushSplinter(c, tip[0], tip[1], (life - 0.35) / 0.65, tr.apexScale || 0.85, 0, PI * 0.9, 10, 41);
  }
  c.restore();
}

export function drawHyenaPhysicalFX(c, rig, landmarks, showFx) {
  drawHyenaBreathFX(c, rig, landmarks, showFx);
  if (!showFx) return;

  // 1) Footstep & impact dust plumes right under exact landing paw coords!
  if (rig.dust && rig.dust.length) {
    for (let i = 0; i < rig.dust.length; i++) {
      const d = rig.dust[i];
      const life = clamp(d.life ?? 0.8, 0, 1);
      if (life < 0.05) continue;
      drawBadlandsDustBillow(c, d.x, d.y ?? GROUND_Y, d.r ?? 8, life, i * 19 + round(d.x));
      if (d.cracks && life > 0.35) {
        drawGroundCrack(c, d.x, GROUND_Y, 1, 14 * life, i * 11 + 3, life);
        drawGroundCrack(c, d.x, GROUND_Y, -1, 11 * life, i * 13 + 7, life);
      }
      if (life > 0.25) {
        for (let k = 0; k < 3; k++) {
          const ang = -PI * 0.85 + randO(i * 17 + k * 7) * PI * 0.7;
          const dist = (1 - life) * (10 + k * 7) + 3;
          drawBadlandsDebris(c, d.x + cos(ang) * dist, (d.y ?? GROUND_Y) + sin(ang) * dist, 1.8 + k * 0.4, ang, life * 0.85, k % 2 === 0);
        }
      }
    }
  }

  // 2) Stomp shockwave cracks & low dust jet
  if (rig.stompWave && rig.stompWave.life > 0.05) {
    const sw = rig.stompWave;
    const a = clamp(sw.life, 0, 1);
    const sc = sw.scale || 1.0;
    const x = sw.x ?? rig.cx;
    const y = sw.y ?? GROUND_Y;
    drawGroundCrack(c, x, y, 1, 22 * sc * (1.2 - a * 0.4), 19, a);
    drawGroundCrack(c, x, y, -1, 20 * sc * (1.2 - a * 0.4), 37, a);
    drawBadlandsDustBillow(c, x - 14 * sc * (1 - a), y, 11 * sc, a, 53);
    drawBadlandsDustBillow(c, x + 14 * sc * (1 - a), y, 12 * sc, a, 71);
  }

  // 3) 1,100 PSI Bone-Crushing Bite Snap Impact Burst locked to exact landmarks.mouth!
  if (rig.biteSnap > 0.06 && landmarks && landmarks.mouth) {
    const [mx, my] = landmarks.mouth;
    drawBoneCrushSplinter(c, mx + 6, my + 2, rig.biteSnap, 0.96, rig.headPitch || 0, PI * 0.72, 16, 23);
  }

  // 4) Iconic Hyena Whoop / Cackle Acoustic Shock Blast locked to landmarks.mouth (ZERO Wi-Fi arcs!)
  if (rig.roarWave && rig.roarWave.life > 0.05 && landmarks && landmarks.mouth) {
    const rw = rig.roarWave;
    const a = clamp(rw.life, 0, 1);
    const [mx, my] = landmarks.mouth;
    const dir = (rig.headPitch || 0) - 0.14;
    drawBoneCrushSplinter(c, mx + 10, my - 2, a * 0.82, (rw.scale || 1.0) * 0.92, dir, 0.56, 10, 61);
  }

  // 5) Flying spotted-fur & savanna dirt scatter on heavy hit / body shake
  if (rig.furBounce > 0.06) {
    const fb = rig.furBounce;
    const sh = rig.shoulder || [rig.cx + 30, GROUND_Y - 76];
    const pe = rig.pelvis || [rig.cx - 30, GROUND_Y - 62];
    for (let i = 0; i < 8; i++) {
      const base = i % 2 === 0 ? sh : pe;
      const ang = -PI * 0.9 + (i / 7) * PI * 0.8;
      const dist = 16 + (1 - fb) * 26 + hash(i * 19) * 10;
      const px = base[0] + cos(ang) * dist;
      const py = base[1] + sin(ang) * dist + (1 - fb) * (1 - fb) * 14;
      c.fillStyle = i % 3 === 0 ? `rgba(75, 56, 43, ${(fb * 0.85).toFixed(3)})` : `rgba(203, 157, 105, ${(fb * 0.85).toFixed(3)})`;
      c.fillRect(round(px), round(py), 2, 1.5);
    }
  }
}
