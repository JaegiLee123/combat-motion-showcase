// Polar Bear (XX Rank · 500 kg · Arctic Sea-Ice) Pure Physical 16-Bit Glacier Sakuga + Ohtani-Grade Claw FX
// Strictly enforces Invariants #10 & #13:
//   - ZERO PPT FX (zero speed bars, zero comic stars, zero Wi-Fi arcs!)
//   - Ohtani-grade path-sampled 3-layer glacier-cyan & frost-white claw slash ribbon + 4 claw blade tracks + apex flash!
//   - Fractured glacier-ice shatter shards, snow-powder stomp billows, white fur tufts, mouth-locked Arctic roar blast!

import { GROUND_Y, clamp } from './polarbear-rig.js?v=20261221_092647_codex';
import { drawPolarBearBreathFX } from './polarbear-breath.js?v=20261221_092647_codex';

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

function drawArcticSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 14, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalAlpha = pow(a, 1.15);

  const arcCount = Math.max(3, round(count * 0.35));
  for (let i = 0; i < arcCount; i++) {
    const span = (hash(seed + i * 17) * 2 - 1) * coneHalf;
    const ang = dirBias + span;
    const r = (5 + (1 - pow(1 - u, 3)) * (22 + hash(seed + i * 29) * 18)) * scale;
    const len = 0.14 + hash(seed + i * 13) * 0.24;
    const col = i % 3 === 0 ? '#16202c' : (i % 3 === 1 ? '#70d8ff' : '#f4fbff');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.3 + hash(seed + i * 7) * 1.2) * a * scale, col);
  }
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.35 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (5 + 40 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 14 * scale;
    const tailLen = (4 + hash(seed + j * 23) * 8.5) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.5;
    const col = j % 3 === 0 ? '#16202c' : (j % 3 === 1 ? '#8ce4ff' : '#ffffff');
    drawSakugaShard(c, [px, py], [qx, qy], (0.65 + hash(seed + j * 11) * 1.1) * a * scale, col);
  }
  c.restore();
}

// Fractured glacier-ice surface crack radiating across sea-ice slab
function drawIceCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 4; s++) {
    x += dir * (len / 4) * (0.78 + hash(seed + s * 7) * 0.44);
    y += (hash(seed + s * 13) - 0.34) * 2.4;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(12, 26, 42, ${(alpha * 0.88).toFixed(3)})`;
  c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(196, 238, 255, ${(alpha * 0.72).toFixed(3)})`;
  c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

// Wide ground-skimming Arctic snow-powder & frost cloud billow
function drawSnowBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.72, 0, 0.74);
  if (a < 0.03) return;
  const puffs = [
    [-r * 0.72, -r * 0.14, r * 0.95, r * 0.42],
    [ r * 0.62, -r * 0.18, r * 1.02, r * 0.46],
    [ 0,        -r * 0.36, r * 0.90, r * 0.44],
  ];
  for (const [ox, oy, rx, ry] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2;
    const py = y + oy - t * 3.0;
    c.fillStyle = `rgba(88, 128, 158, ${(a * 0.48).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py + ry * 0.18, rx, ry, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(168, 212, 236, ${(a * 0.64).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, rx * 0.86, ry * 0.82, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(238, 250, 255, ${(a * 0.54).toFixed(3)})`;
    c.beginPath(); c.ellipse(px + rx * 0.14, py - ry * 0.22, rx * 0.52, ry * 0.50, 0, 0, PI * 2); c.fill();
  }
}

// Spinning faceted glacier-ice chunk / frost crystal debris
function drawIceChunkDebris(c, x, y, sz, rot, alpha, bright) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = bright
    ? `rgba(226, 248, 255, ${alpha.toFixed(3)})`
    : `rgba(118, 184, 218, ${alpha.toFixed(3)})`;
  c.beginPath();
  c.moveTo(-sz * 1.2, -sz * 0.2);
  c.lineTo(sz * 0.1, -sz * 1.1);
  c.lineTo(sz * 1.2, -sz * 0.1);
  c.lineTo(sz * 0.6, sz * 0.9);
  c.lineTo(-sz * 0.8, sz * 0.7);
  c.closePath();
  c.fill();
  c.strokeStyle = `rgba(22, 34, 48, ${(alpha * 0.65).toFixed(3)})`;
  c.lineWidth = 0.65;
  c.stroke();
  c.restore();
}

function drawClawSlash(c, slash) {
  const life = clamp(slash.life, 0, 1);
  if (life < 0.03) return;
  const sc = slash.scale || 1.0;
  const progress = 1 - life;
  const cx = slash.x, cy = slash.y;
  const baseAng = slash.ang ?? -0.15;
  const flipArc = slash.flip ? -1 : 1;

  c.save();
  const radii = [44 * sc, 50 * sc, 56 * sc, 62 * sc];
  for (let i = 0; i < radii.length; i++) {
    const r = radii[i];
    const spread = 0.07 * (i - 1.5);
    const a0 = baseAng - 0.90 * flipArc + progress * 0.36 * flipArc + spread;
    const a1 = baseAng + 0.86 * flipArc + progress * 0.14 * flipArc + spread;
    const sA = a0 < a1 ? a0 : a1;
    const eA = a0 < a1 ? a1 : a0;
    drawTaperedRibbon(c, cx, cy, r - 0.9, sA, eA, (2.7 - i * 0.15) * life, `rgba(16, 28, 42, ${(life * 0.56).toFixed(3)})`);
    drawTaperedRibbon(c, cx, cy, r, sA + 0.04, eA - 0.02, (2.4 - i * 0.12) * life, `rgba(116, 218, 255, ${(life * 0.78).toFixed(3)})`);
    drawTaperedRibbon(c, cx, cy, r + 0.8, sA + 0.08, eA - 0.04, (1.8 - i * 0.10) * life, `rgba(244, 252, 255, ${(life * 0.96).toFixed(3)})`);
  }
  if (life > 0.40) {
    const tipAng = baseAng + 0.48 * flipArc;
    drawArcticSplinter(c, cx + cos(tipAng) * 54 * sc, cy + sin(tipAng) * 54 * sc, (life - 0.34) / 0.66, 0.58 * sc, tipAng, 0.85, 8, 79);
  }
  c.restore();
}

function drawRoarBlast(c, wave, landmarks, rig) {
  const life = clamp(wave.life, 0, 1);
  if (life < 0.05) return;
  const sc = wave.scale || 1.0;
  const t = 1 - life;
  const aimAng = (rig && rig.headPitch ? rig.headPitch : 0) - 0.10;
  const ox = landmarks && landmarks.mouth ? (landmarks.mouth[0] + cos(aimAng) * 4) : 275;
  const oy = landmarks && landmarks.mouth ? (landmarks.mouth[1] + sin(aimAng) * 4) : 130;

  c.save();
  for (let i = 0; i < 16; i++) {
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.48;
    const ang = aimAng + spread;
    const speed = 0.55 + hash(i * 17 + 1) * 0.85;
    const dist = (6 + t * 54 * speed) * sc;
    const px = ox + cos(ang) * dist;
    const py = oy + sin(ang) * dist + t * t * 8 * sc;
    const tail = (5 + hash(i * 11) * 9.5) * life * sc;
    if (i % 3 === 0) {
      c.fillStyle = `rgba(238, 252, 255, ${(life * 0.88).toFixed(3)})`;
      c.fillRect(round(px), round(py), 1.6, 1.6);
    } else {
      const col = i % 2 === 0
        ? `rgba(174, 232, 255, ${(life * 0.62).toFixed(3)})`
        : `rgba(232, 248, 255, ${(life * 0.50).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (0.85 + hash(i * 7) * 0.95) * life, col);
    }
  }
  c.restore();
}

export function drawPolarBearPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  drawPolarBearBreathFX(c, rig, landmarks, showFx);
  if (rig.clawSlash) drawClawSlash(c, rig.clawSlash);
  if (rig.roarWave) drawRoarBlast(c, rig.roarWave, landmarks, rig);

  if (rig.biteSnap > 0.14 && landmarks) {
    const s = clamp(rig.biteSnap, 0, 1);
    const [mx, my] = landmarks.mouth;
    drawArcticSplinter(c, mx + 6, my - 1, s, 0.78, 0, 1.05, 14, 41);
  }

  // Flying creamy-ivory & frosted fur tufts on hit impact!
  if (rig.furBounce > 0.08) {
    const b = clamp(rig.furBounce, 0, 1);
    const t = 1 - b;
    const ox = rig.shoulder[0] - 2;
    const oy = rig.shoulder[1] + 2;
    c.save();
    for (let i = 0; i < 12; i++) {
      const ang = -1.5 + (i / 11) * 3.0;
      const dist = 6 + t * (22 + hash(i * 19) * 24);
      const fx = ox + cos(ang) * dist;
      const fy = oy + sin(ang) * dist + 15 * t * t;
      c.strokeStyle = i % 3 === 0
        ? `rgba(250, 246, 232, ${(b * 0.94).toFixed(3)})`
        : (i % 2 === 0 ? `rgba(182, 206, 224, ${(b * 0.90).toFixed(3)})` : `rgba(112, 138, 160, ${(b * 0.86).toFixed(3)})`);
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx + cos(ang + 0.5) * 5.0, fy + sin(ang + 0.5) * 5.0);
      c.stroke();
    }
    c.restore();
  }

  // Stomp / Seal-Hole Ice-Break Shatter Wave!
  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.0;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawIceCrack(c, ox - 4, oy + 0.5, -1, 28 * sc, 17, life);
    drawIceCrack(c, ox + 4, oy + 0.5, +1, 32 * sc, 29, life);
    const spread = (11 + t * 32) * sc;
    drawSnowBillow(c, ox - spread * 0.72, oy - 1, (7.0 + t * 5.4) * sc, life, 11);
    drawSnowBillow(c, ox + spread * 0.72, oy - 1, (7.0 + t * 5.4) * sc, life, 23);
    const shardN = sw.shatter ? 16 : 10;
    for (let i = 0; i < shardN; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (14 + hash(i * 13 + 7) * 38) * sc;
      const vy = -(20 + hash(i * 19 + 3) * (sw.shatter ? 40 : 28)) * sc;
      const px = ox + vx * t;
      const py = oy - 2 + vy * t + 70 * t * t;
      if (py <= oy + 5) {
        drawIceChunkDebris(c, px, py, (1.5 + hash(i * 7) * (sw.shatter ? 2.1 : 1.4)) * sc, t * side * 8 + i, life, i % 2 === 0);
      }
    }
    c.restore();
  }

  if (rig.dust && rig.dust.length) {
    c.save();
    for (let i = 0; i < rig.dust.length; i++) {
      const d = rig.dust[i];
      const life = clamp(d.life, 0, 1);
      if (life < 0.04) continue;
      const sz = d.size || 1.0;
      const t = 1 - life;
      drawSnowBillow(c, d.x - t * 6, d.y - 1, (4.4 + t * 3.6) * sz, life, i * 17 + 3);
      for (let k = 0; k < 2; k++) {
        const vx = -(8 + hash(i * 29 + k * 11) * 16) * sz;
        const vy = -(10 + hash(i * 13 + k * 7) * 14) * sz;
        const px = d.x + vx * t;
        const py = d.y - 1 + vy * t + 44 * t * t;
        if (py <= d.y + 3) {
          drawIceChunkDebris(c, px, py, 1.2 * sz, t * 6 + k, life * 0.9, k === 1);
        }
      }
    }
    c.restore();
  }
}

// =========================================================================
// OHTANI-GRADE PATH-SAMPLED GLACIER-CYAN & FROST-WHITE CLAW SWING RIBBON
// =========================================================================
function drawSoftGlow(c, x, y, rx, ry, hex6, opacity = 1, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(Math.max(1, rx), Math.max(1, ry));
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  const r = parseInt(hex6.slice(1, 3), 16);
  const g0 = parseInt(hex6.slice(3, 5), 16);
  const b = parseInt(hex6.slice(5, 7), 16);
  g.addColorStop(0.00, `rgba(${r},${g0},${b},${(0.42 * opacity).toFixed(3)})`);
  g.addColorStop(0.45, `rgba(${r},${g0},${b},${(0.18 * opacity).toFixed(3)})`);
  g.addColorStop(1.00, `rgba(${r},${g0},${b},0)`);
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, 1, 0, PI * 2); c.fill();
  c.restore();
}

function drawApexFlash(c, x, y, r, color, opacity = 1) {
  if (opacity < 0.04 || r < 2) return;
  c.save();
  c.globalAlpha = opacity;
  drawSoftGlow(c, x, y, r * 1.4, r * 1.2, '#7ce4ff', opacity * 0.72, 0);
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    const rad = i % 2 === 0 ? r * 1.25 : r * 0.24;
    const px = x + cos(a) * rad, py = y + sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, r * 0.30, 0, PI * 2); c.fill();
  c.restore();
}

function pawTipOf(rig, pawIdx) {
  const leg = rig.legs && rig.legs[pawIdx];
  if (!leg) return null;
  const dx = leg.ankle[0] - leg.joint[0];
  const dy = leg.ankle[1] - leg.joint[1];
  const len = hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  return [leg.ankle[0] + ux * 16, leg.ankle[1] + uy * 16];
}

function pawElbowOf(rig, pawIdx) {
  const leg = rig.legs && rig.legs[pawIdx];
  if (!leg) return null;
  return [leg.ankle[0], leg.ankle[1]];
}

function sampleSwipePath(samplePose, sheet, f, opts, tr) {
  const pawIdx = tr.pawIdx ?? 3;
  const span = tr.span ?? 11;
  const fStart = Math.max(tr.f0 ?? 0, f - span);
  const fEnd = Math.min(f, tr.f1 ?? f);
  if (fEnd - fStart < 2) return null;
  const tips = [], bases = [];
  for (let k = fStart; k <= fEnd; k++) {
    const pr = samplePose(sheet, k, opts);
    const tip = pawTipOf(pr, pawIdx);
    const base = pawElbowOf(pr, pawIdx);
    if (tip && base) { tips.push(tip); bases.push(base); }
  }
  return tips.length >= 3 ? { tips, bases } : null;
}

function fillBandPolygon(c, outerPts, innerPts, fill, alpha = 1) {
  if (outerPts.length < 2) return;
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(outerPts[0][0], outerPts[0][1]);
  for (let i = 1; i < outerPts.length; i++) c.lineTo(outerPts[i][0], outerPts[i][1]);
  for (let i = innerPts.length - 1; i >= 0; i--) c.lineTo(innerPts[i][0], innerPts[i][1]);
  c.closePath();
  c.fill();
  c.restore();
}

export function drawPolarBearSwipeBack(c, rig, samplePose, sheet, f, opts, showFx) {
  if (!showFx) return;
  if (rig.iceShards && rig.iceShards.length) {
    c.save();
    for (let i = 0; i < rig.iceShards.length; i++) {
      const cb = rig.iceShards[i];
      const age = f - cb.f0;
      const dur = cb.dur || 26;
      if (age < 0 || age > dur) continue;
      const t = age / dur;
      const a = pow(1 - t, 1.35);
      for (let k = 0; k < (cb.n || 10); k++) {
        const ang = (cb.ang ?? -1.2) + (randO(i * 47 + k * 13) - 0.5) * (cb.spread ?? 1.4);
        const spd = (18 + randO(i * 31 + k * 7) * 44) * (cb.scale || 1);
        const px = cb.x + cos(ang) * spd * t;
        const py = cb.y + sin(ang) * spd * t + 46 * t * t;
        if (py <= GROUND_Y + 4) {
          drawIceChunkDebris(c, px, py, (1.4 + randO(k * 19) * 1.4) * (cb.scale || 1), t * 9 + k, a * 0.92, k % 2 === 0);
        }
      }
    }
    c.restore();
  }
  const tr = rig.swipeTrail;
  if (!tr) return;
  const path = sampleSwipePath(samplePose, sheet, f, opts, tr);
  if (!path) return;
  const life = clamp(tr.life ?? 1, 0, 1);
  const { tips, bases } = path;
  const n = tips.length;
  const outer = [], inner = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const w = pow(u, 0.72) * (1 - pow(Math.max(0, u - 0.88) / 0.12, 2) * 0.15);
    const ox = tips[i][0], oy = tips[i][1];
    const bx = bases[i][0], by = bases[i][1];
    outer.push([ox + (ox - bx) * 0.20 * w, oy + (oy - by) * 0.20 * w]);
    inner.push([ox - (ox - bx) * 0.72 * w, oy - (oy - by) * 0.72 * w]);
  }
  // Layer 1 (Back): Deep Arctic sapphire-navy outer swipe sheath
  fillBandPolygon(c, outer, inner, '#13263a', 0.44 * life);
}

export function drawPolarBearSwipeFront(c, rig, samplePose, sheet, f, opts, showFx) {
  if (!showFx || !rig.swipeTrail) return;
  const tr = rig.swipeTrail;
  const path = sampleSwipePath(samplePose, sheet, f, opts, tr);
  if (!path) return;
  const life = clamp(tr.life ?? 1, 0, 1);
  const { tips, bases } = path;
  const n = tips.length;

  const midOut = [], midIn = [], coreOut = [], coreIn = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const w = pow(u, 0.78);
    const ox = tips[i][0], oy = tips[i][1];
    const bx = bases[i][0], by = bases[i][1];
    const dx = ox - bx, dy = oy - by;
    midOut.push([ox + dx * 0.14 * w, oy + dy * 0.14 * w]);
    midIn.push([ox - dx * 0.44 * w, oy - dy * 0.44 * w]);
    coreOut.push([ox + dx * 0.06 * w, oy + dy * 0.06 * w]);
    coreIn.push([ox - dx * 0.18 * w, oy - dy * 0.18 * w]);
  }

  // Layer 2: Luminous glacier ice-cyan mid ribbon
  fillBandPolygon(c, midOut, midIn, '#70dcff', 0.68 * life);
  // Layer 3: Pure white razor frost-claw leading edge!
  fillBandPolygon(c, coreOut, coreIn, '#f4fcff', 0.94 * life);

  // 4 parallel razor ice-claw tracks carving cleanly through the air
  c.save();
  c.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const frac = -0.34 + k * 0.15;
    c.strokeStyle = k % 2 === 0
      ? `rgba(255, 255, 255, ${(0.90 * life).toFixed(3)})`
      : `rgba(132, 226, 255, ${(0.78 * life).toFixed(3)})`;
    c.lineWidth = k === 3 ? 1.55 : 1.05;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const ox = tips[i][0], oy = tips[i][1];
      const bx = bases[i][0], by = bases[i][1];
      const px = ox + (ox - bx) * frac;
      const py = oy + (oy - by) * frac;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  }
  c.restore();

  // Apex star flash + frost splinter spray at peak strike frame!
  const lastTip = tips[n - 1];
  if (tr.apex > 0.15 && lastTip) {
    drawApexFlash(c, lastTip[0], lastTip[1], 17 * (tr.scale || 1) * tr.apex, '#f4fcff', tr.apex * 0.95);
    drawArcticSplinter(c, lastTip[0], lastTip[1], tr.apex * 0.85, 0.56 * (tr.scale || 1), tr.dir ?? 0.2, 0.9, 8, 91);
  }
}
