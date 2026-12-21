// African Savanna Bull Elephant (Z Rank · 6,000 kg) Pure Physical 16-Bit Savanna Sakuga + Ohtani-Grade Tusk/Trunk FX
// Strictly enforces ALL Anti-PPT Invariants:
//   - ZERO PPT FX (zero speed bars, zero comic stars, zero Wi-Fi arcs!)
//   - Ohtani-grade path-sampled 3-layer Ivory-Gold Tusk Uppercut & Savanna-Wind Trunk Whip Ribbons!
//   - 6-Ton Seismic Savanna Bedrock Cracks, Flying Savanna Boulders, Ochre Dust-Bath Clouds & Trunk Water-Cannon Jet!
//   - Trumpet Blast strictly anchored to LIVE lifted trunkTip + mouth landmarks!

import { GROUND_Y, clamp } from './elephant-rig.js?v=20261221_092647_codex';
import { drawElephantBreathFX } from './elephant-breath.js?v=20261221_092647_codex';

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

function drawImpactSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 14, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalAlpha = pow(a, 1.12);

  const arcCount = Math.max(3, round(count * 0.35));
  for (let i = 0; i < arcCount; i++) {
    const span = (hash(seed + i * 17) * 2 - 1) * coneHalf;
    const ang = dirBias + span;
    const r = (6 + (1 - pow(1 - u, 3)) * (24 + hash(seed + i * 29) * 20)) * scale;
    const len = 0.14 + hash(seed + i * 13) * 0.24;
    const col = i % 3 === 0 ? '#241a12' : (i % 3 === 1 ? '#f5c76a' : '#fff9e6');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.4 + hash(seed + i * 7) * 1.3) * a * scale, col);
  }
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.38 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (6 + 44 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 15 * scale;
    const tailLen = (4.5 + hash(seed + j * 23) * 9.0) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.5;
    const col = j % 3 === 0 ? '#2b1e15' : (j % 3 === 1 ? '#ffcf74' : '#fffbef');
    drawSakugaShard(c, [px, py], [qx, qy], (0.7 + hash(seed + j * 11) * 1.15) * a * scale, col);
  }
  c.restore();
}

// 6-Ton Seismic Savanna Bedrock Crack
function drawEarthCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 5; s++) {
    x += dir * (len / 5) * (0.76 + hash(seed + s * 7) * 0.48);
    y += (hash(seed + s * 13) - 0.34) * 2.8;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(28, 18, 12, ${(alpha * 0.90).toFixed(3)})`;
  c.lineWidth = 2.0;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(218, 174, 120, ${(alpha * 0.68).toFixed(3)})`;
  c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.9);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.9);
  c.stroke();
  c.restore();
}

// Heavy Savanna Red-Ochre Dust Cloud Billow
function drawSavannaDustBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.74, 0, 0.76);
  if (a < 0.03) return;
  const puffs = [
    [-r * 0.72, -r * 0.14, r * 0.96, r * 0.44],
    [ r * 0.64, -r * 0.18, r * 1.04, r * 0.48],
    [ 0,        -r * 0.38, r * 0.92, r * 0.46],
  ];
  for (const [ox, oy, rx, ry] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2;
    const py = y + oy - t * 3.5;
    c.fillStyle = `rgba(104, 72, 46, ${(a * 0.50).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py + ry * 0.18, rx, ry, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(176, 134, 92, ${(a * 0.66).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, rx * 0.86, ry * 0.82, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(228, 198, 154, ${(a * 0.52).toFixed(3)})`;
    c.beginPath(); c.ellipse(px + rx * 0.14, py - ry * 0.22, rx * 0.52, ry * 0.50, 0, 0, PI * 2); c.fill();
  }
}

// Spinning Savanna Rock/Earth Boulder Debris
function drawSavannaRockDebris(c, x, y, sz, rot, alpha, light) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = light
    ? `rgba(182, 146, 108, ${alpha.toFixed(3)})`
    : `rgba(104, 76, 54, ${alpha.toFixed(3)})`;
  c.beginPath();
  c.moveTo(-sz * 1.2, -sz * 0.2);
  c.lineTo(sz * 0.1, -sz * 1.1);
  c.lineTo(sz * 1.2, -sz * 0.1);
  c.lineTo(sz * 0.6, sz * 0.95);
  c.lineTo(-sz * 0.8, sz * 0.72);
  c.closePath();
  c.fill();
  c.strokeStyle = `rgba(28, 20, 15, ${(alpha * 0.72).toFixed(3)})`;
  c.lineWidth = 0.7;
  c.stroke();
  c.restore();
}

// 110dB Elephant Trumpet Blast anchored strictly to LIVE lifted trunkTip + open mouth!
function drawTrumpetBlast(c, wave, landmarks, rig) {
  const life = clamp(wave.life, 0, 1);
  if (life < 0.05) return;
  const sc = wave.scale || 1.0;
  const t = 1 - life;
  const origin = (landmarks && landmarks.trunkTip) ? landmarks.trunkTip : [295, 110];
  const dir = (landmarks && landmarks.trunkTipDir) ? landmarks.trunkTipDir : [0.7, -0.7];
  const aimAng = Math.atan2(dir[1], dir[0]);

  c.save();
  for (let i = 0; i < 18; i++) {
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.54;
    const ang = aimAng + spread;
    const speed = 0.55 + hash(i * 17 + 1) * 0.90;
    const dist = (6 + t * 58 * speed) * sc;
    const px = origin[0] + cos(ang) * dist;
    const py = origin[1] + sin(ang) * dist;
    const tail = (5.5 + hash(i * 11) * 10.5) * life * sc;
    if (i % 3 === 0) {
      c.fillStyle = `rgba(255, 244, 212, ${(life * 0.88).toFixed(3)})`;
      c.fillRect(round(px), round(py), 1.8, 1.8);
    } else {
      const col = i % 2 === 0
        ? `rgba(248, 206, 126, ${(life * 0.64).toFixed(3)})`
        : `rgba(255, 246, 224, ${(life * 0.52).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (0.9 + hash(i * 7) * 1.0) * life, col);
    }
  }
  c.restore();
}

// High-pressure trunk water cannon jet (16 water_trunk_spray)
function drawTrunkWaterSpray(c, sp, landmarks) {
  const life = clamp(sp.life, 0, 1);
  if (life < 0.04 || !landmarks || !landmarks.trunkTip) return;
  const ox = landmarks.trunkTip[0], oy = landmarks.trunkTip[1];
  const dir = landmarks.trunkTipDir || [0.85, -0.5];
  const baseAng = Math.atan2(dir[1], dir[0]);
  const f = sp.f || 0;
  c.save();
  // Core frothy pressurized stream
  for (let i = 0; i < 24; i++) {
    const phase = ((f * 0.085 + i / 24) % 1);
    const spread = (hash(i * 31 + 7) - 0.5) * (0.28 + phase * 0.32);
    const ang = baseAng + spread;
    const spd = (42 + hash(i * 19) * 56) * (sp.scale || 1);
    const px = ox + cos(ang) * spd * phase;
    const py = oy + sin(ang) * spd * phase + 54 * phase * phase;
    if (py > GROUND_Y + 4) continue;
    const a = sin(phase * PI) * life;
    if (a < 0.05) continue;
    const tail = 5.5 * a;
    if (i % 3 === 0) {
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], 1.6 * a, `rgba(232, 250, 255, ${(a * 0.92).toFixed(3)})`);
    } else {
      c.fillStyle = i % 2 === 0
        ? `rgba(148, 214, 236, ${(a * 0.86).toFixed(3)})`
        : `rgba(240, 252, 255, ${(a * 0.90).toFixed(3)})`;
      c.fillRect(round(px), round(py), i % 4 === 0 ? 2.4 : 1.6, 1.6);
    }
  }
  c.restore();
}

// Iconic Savanna Dust-Bath Cloud tossed generously over shoulders & saddle back (04 dust_bath_toss)
function drawDustBathToss(c, dt) {
  const life = clamp(dt.life, 0, 1);
  if (life < 0.04) return;
  const t = 1 - life;
  const ox = dt.x, oy = dt.y;
  c.save();
  for (let i = 0; i < 24; i++) {
    const ang = -2.65 + (hash(i * 19 + 3) - 0.5) * 1.15;
    const spd = 38 + hash(i * 29 + 5) * 68;
    const px = ox + cos(ang) * spd * t;
    const py = oy + sin(ang) * spd * t + 56 * t * t;
    const r = (6.0 + t * 12.0) * (0.72 + hash(i * 11) * 0.6);
    if (i % 2 === 0) {
      drawSavannaDustBillow(c, px, py, r * 0.82, life * 0.88, i * 17);
    } else {
      c.fillStyle = i % 3 === 0
        ? `rgba(226, 178, 122, ${(life * 0.90).toFixed(3)})`
        : `rgba(164, 114, 74, ${(life * 0.82).toFixed(3)})`;
      c.fillRect(round(px), round(py), 2.4, 2.4);
    }
  }
  c.restore();
}

export function drawElephantPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  drawElephantBreathFX(c, rig, landmarks, showFx);
  if (rig.roarWave) drawTrumpetBlast(c, rig.roarWave, landmarks, rig);
  if (rig.waterSpray) drawTrunkWaterSpray(c, rig.waterSpray, landmarks);
  if (rig.dustToss) drawDustBathToss(c, rig.dustToss);

  if (rig.tuskSpark > 0.14 && landmarks && landmarks.tuskTipNear) {
    const s = clamp(rig.tuskSpark, 0, 1);
    const [tx, ty] = landmarks.tuskTipNear;
    drawImpactSplinter(c, tx + 4, ty - 2, s, 0.88, -0.35, 1.1, 16, 47);
  }

  // 6-Ton Seismic Stomp / Titan Crush Shockwave!
  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.15;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawEarthCrack(c, ox - 6, oy + 0.5, -1, 36 * sc, 17, life);
    drawEarthCrack(c, ox + 6, oy + 0.5, +1, 40 * sc, 29, life);
    const spread = (14 + t * 38) * sc;
    drawSavannaDustBillow(c, ox - spread * 0.74, oy - 1, (8.5 + t * 6.5) * sc, life, 11);
    drawSavannaDustBillow(c, ox + spread * 0.74, oy - 1, (8.5 + t * 6.5) * sc, life, 23);
    const shardN = sw.shatter ? 18 : 12;
    for (let i = 0; i < shardN; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (16 + hash(i * 13 + 7) * 44) * sc;
      const vy = -(22 + hash(i * 19 + 3) * (sw.shatter ? 46 : 32)) * sc;
      const px = ox + vx * t;
      const py = oy - 2 + vy * t + 74 * t * t;
      if (py <= oy + 5) {
        drawSavannaRockDebris(c, px, py, (1.6 + hash(i * 7) * (sw.shatter ? 2.4 : 1.6)) * sc, t * side * 8 + i, life, i % 2 === 0);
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
      drawSavannaDustBillow(c, d.x - t * 6, d.y - 1, (5.2 + t * 4.2) * sz, life, i * 17 + 3);
      for (let k = 0; k < 2; k++) {
        const vx = -(9 + hash(i * 29 + k * 11) * 18) * sz;
        const vy = -(11 + hash(i * 13 + k * 7) * 16) * sz;
        const px = d.x + vx * t;
        const py = d.y - 1 + vy * t + 46 * t * t;
        if (py <= d.y + 3) {
          drawSavannaRockDebris(c, px, py, 1.35 * sz, t * 6 + k, life * 0.9, k === 1);
        }
      }
    }
    c.restore();
  }
}

// =========================================================================
// OHTANI-GRADE PATH-SAMPLED IVORY-GOLD TUSK SLASH & TRUNK WHIP RIBBON!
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
  g.addColorStop(0.00, `rgba(${r},${g0},${b},${(0.45 * opacity).toFixed(3)})`);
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
  drawSoftGlow(c, x, y, r * 1.45, r * 1.25, '#f6c86a', opacity * 0.72, 0);
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    const rad = i % 2 === 0 ? r * 1.28 : r * 0.24;
    const px = x + cos(a) * rad, py = y + sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, r * 0.30, 0, PI * 2); c.fill();
  c.restore();
}

function sampleWeaponPoints(pr, mode) {
  if (mode === 'trunk' && pr.trunkPts && pr.trunkPts.length >= 7) {
    return { tip: pr.trunkPts[6], base: pr.trunkPts[3] };
  }
  // Default: 2.2m Ivory Tusk tip & base derived directly from headSocket + headPitch!
  const hs = pr.headSocket;
  if (!hs) return null;
  const ang = pr.headPitch || 0;
  const ca = cos(ang), sa = sin(ang);
  const len = 46 * (pr.tuskLen || 1.0);
  // Tusk base near cheek (+16, +18), curving up to tip (+16 + len, +2)
  const bx = hs[0] + 16 * ca - 18 * sa;
  const by = hs[1] + 16 * sa + 18 * ca;
  const tx = hs[0] + (16 + len) * ca - 1 * sa;
  const ty = hs[1] + (16 + len) * sa + 1 * ca;
  return { tip: [tx, ty], base: [bx, by] };
}

function sampleSwipePath(samplePose, sheet, f, opts, tr) {
  const mode = tr.mode || 'tusk';
  const span = tr.span ?? 10;
  const fStart = Math.max(tr.f0 ?? 0, f - span);
  const fEnd = Math.min(f, tr.f1 ?? f);
  if (fEnd - fStart < 2) return null;
  const tips = [], bases = [];
  for (let k = fStart; k <= fEnd; k++) {
    const pr = samplePose(sheet, k, opts);
    const wp = sampleWeaponPoints(pr, mode);
    if (wp) { tips.push(wp.tip); bases.push(wp.base); }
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

export function drawElephantSwipeBack(c, rig, samplePose, sheet, f, opts, showFx) {
  if (!showFx) return;
  if (rig.rockShards && rig.rockShards.length) {
    c.save();
    for (let i = 0; i < rig.rockShards.length; i++) {
      const cb = rig.rockShards[i];
      const age = f - cb.f0;
      const dur = cb.dur || 28;
      if (age < 0 || age > dur) continue;
      const t = age / dur;
      const a = pow(1 - t, 1.32);
      for (let k = 0; k < (cb.n || 12); k++) {
        const ang = (cb.ang ?? -1.2) + (randO(i * 47 + k * 13) - 0.5) * (cb.spread ?? 1.4);
        const spd = (20 + randO(i * 31 + k * 7) * 48) * (cb.scale || 1);
        const px = cb.x + cos(ang) * spd * t;
        const py = cb.y + sin(ang) * spd * t + 50 * t * t;
        if (py <= GROUND_Y + 4) {
          drawSavannaRockDebris(c, px, py, (1.5 + randO(k * 19) * 1.6) * (cb.scale || 1), t * 9 + k, a * 0.92, k % 2 === 0);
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
    outer.push([ox + (ox - bx) * 0.22 * w, oy + (oy - by) * 0.22 * w]);
    inner.push([ox - (ox - bx) * 0.72 * w, oy - (oy - by) * 0.72 * w]);
  }
  fillBandPolygon(c, outer, inner, '#2b1c12', 0.46 * life);
}

export function drawElephantSwipeFront(c, rig, samplePose, sheet, f, opts, showFx) {
  if (!showFx || !rig.swipeTrail) return;
  const tr = rig.swipeTrail;
  const path = sampleSwipePath(samplePose, sheet, f, opts, tr);
  if (!path) return;
  const life = clamp(tr.life ?? 1, 0, 1);
  const { tips, bases } = path;
  const n = tips.length;
  const isTrunk = tr.mode === 'trunk';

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

  fillBandPolygon(c, midOut, midIn, isTrunk ? '#d6a464' : '#f7c862', 0.72 * life);
  fillBandPolygon(c, coreOut, coreIn, '#fff9e8', 0.94 * life);

  // Twin parallel gleaming ivory/wind velocity tracks!
  c.save();
  c.lineCap = 'round';
  const trackCount = isTrunk ? 3 : 2;
  for (let k = 0; k < trackCount; k++) {
    const frac = isTrunk ? (-0.28 + k * 0.22) : (-0.18 + k * 0.24);
    c.strokeStyle = k === trackCount - 1
      ? `rgba(255, 252, 238, ${(0.92 * life).toFixed(3)})`
      : `rgba(248, 204, 114, ${(0.80 * life).toFixed(3)})`;
    c.lineWidth = k === trackCount - 1 ? 1.8 : 1.15;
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

  const lastTip = tips[n - 1];
  if (tr.apex > 0.15 && lastTip) {
    drawApexFlash(c, lastTip[0], lastTip[1], 19 * (tr.scale || 1) * tr.apex, '#fffbef', tr.apex * 0.95);
    drawImpactSplinter(c, lastTip[0], lastTip[1], tr.apex * 0.85, 0.62 * (tr.scale || 1), tr.dir ?? -0.25, 0.95, 9, 91);
  }
}
