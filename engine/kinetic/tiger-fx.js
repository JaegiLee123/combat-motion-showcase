// Siberian (Amur) Tiger (X+ Rank · 270 kg) Pure Physical 16-Bit Sakuga Action FX (ZERO PPT FX from Day 1!)
// Strictly enforces Invariant #5 (pingpong-distill):
//   - ZERO horizontal speed bars, ZERO 8-point yellow starbursts, ZERO concentric Wi-Fi `)))` parentheses!
//   - Organic asymmetric ink (#191412) + razor-ivory (#fffaf0) sakuga splinters (silver-fx.js physical grammar)
//   - 4-blade gleaming feline retractable-claw slash arcs
//   - Roar cold-air mist & saliva spray jet dynamically locked to live landmarks.mouth
//   - Stage-adaptive snow-powder plumes & kicked ice/pine clods (taiga) or riverbank dust/cracks (canyon)

import { GROUND_Y, clamp } from './tiger-rig.js?v=20261221_092647_codex';
import { drawTigerBreathFX } from './tiger-breath.js?v=20261221_092647_codex';
import { drawTigerShakeSpray } from './tiger-water.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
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

function drawSakugaSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 14, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalAlpha = pow(a, 1.15);

  const arcCount = Math.max(3, round(count * 0.35));
  for (let i = 0; i < arcCount; i++) {
    const span = (hash(seed + i * 17) * 2 - 1) * coneHalf;
    const ang = dirBias + span;
    const r = (5 + (1 - pow(1 - u, 3)) * (24 + hash(seed + i * 29) * 20)) * scale;
    const len = (0.14 + hash(seed + i * 13) * 0.24);
    const col = i % 3 === 0 ? '#191412' : (i % 3 === 1 ? '#f2a44c' : '#fffcf2');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.3 + hash(seed + i * 7) * 1.3) * a * scale, col);
  }

  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.35 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (5 + 42 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 15 * scale;
    const tailLen = (4 + hash(seed + j * 23) * 8.5) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.8;
    const col = j % 3 === 0 ? '#191412' : (j % 3 === 1 ? '#ffd69e' : '#ffffff');
    drawSakugaShard(c, [px, py], [qx, qy], (0.65 + hash(seed + j * 11) * 1.2) * a * scale, col);
  }
  c.restore();
}

function drawGroundCrack(c, ox, oy, dir, len, seed, alpha, snow) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 4; s++) {
    x += dir * (len / 4) * (0.78 + hash(seed + s * 7) * 0.44);
    y += (hash(seed + s * 13) - 0.34) * 2.4;
    pts.push([x, y]);
  }
  c.strokeStyle = snow ? `rgba(54, 78, 96, ${(alpha * 0.82).toFixed(3)})` : `rgba(26, 20, 16, ${(alpha * 0.85).toFixed(3)})`;
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = snow ? `rgba(244, 250, 255, ${(alpha * 0.72).toFixed(3)})` : `rgba(176, 152, 118, ${(alpha * 0.45).toFixed(3)})`;
  c.lineWidth = 0.85;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

// Refined atmospheric snow/earth mist + crisp directional crystalline shards (ZERO cartoon cotton-ball marshmallows!)
function drawPowderBillow(c, x, y, r, life, seed, snow) {
  const t = 1 - life;
  const a = clamp(life * 0.72, 0, 0.74);
  if (a < 0.04) return;
  const sc = r / 6.5;
  c.save();
  for (let k = 0; k < 4; k++) {
    const r1 = hash(seed + k * 19 + 3);
    const spread = (r1 - 0.5) * 14 * sc;
    const lift = -sin(PI * clamp(t * 1.08, 0, 1)) * (2.5 + r1 * 6.5 * sc) - t * 2.5 * sc;
    const rx = (5.5 + 5.0 * t + r1 * 3.0) * sc;
    const ry = (2.4 + 2.8 * t + r1 * 1.4) * sc;
    const col = snow ? (k % 2 === 0 ? '#e6f4ff' : '#96bdd6') : (k % 2 === 0 ? '#d2b486' : '#806444');
    drawSoftGlow(c, x + spread, y + lift - 1.2, rx, ry, col, a * 0.42);
  }
  for (let j = 0; j < 7; j++) {
    const r1 = hash(seed + j * 31 + 7);
    const r2 = hash(seed + j * 17 + 11);
    const side = j % 2 === 0 ? 1 : -1;
    const ang = side > 0 ? -(0.22 + r1 * 0.92) : -(PI - (0.22 + r1 * 0.92));
    const spd = (8 + r2 * 22) * sc;
    const X = x + cos(ang) * spd * (1 - pow(1 - t, 1.8));
    const Y = Math.min(GROUND_Y, y - 0.8 + sin(ang) * spd * t + t * t * 24 * sc);
    const len = (1.8 + r1 * 3.2) * life * sc;
    const col = snow ? (j % 3 === 0 ? '#ffffff' : '#bfe4fa') : (j % 3 === 0 ? '#f6d8a8' : '#5e4630');
    drawOhtaniShard(c, X, Y, X - cos(ang) * len, Y - sin(ang) * len, (0.35 + r1 * 0.48) * sc, col, a * 0.86);
  }
  c.restore();
}

function drawDebrisClod(c, x, y, sz, rot, alpha, isPine, snow) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (isPine) {
    c.fillStyle = `rgba(46, 84, 58, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 1.4, 0);
    c.quadraticCurveTo(0, -sz * 0.5, sz * 1.4, -sz * 0.2);
    c.quadraticCurveTo(0, sz * 0.3, -sz * 1.4, 0);
    c.fill();
  } else if (snow) {
    c.fillStyle = `rgba(156, 186, 206, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz, -sz * 0.3); c.lineTo(sz * 0.2, -sz); c.lineTo(sz, -sz * 0.1);
    c.lineTo(sz * 0.5, sz * 0.8); c.lineTo(-sz * 0.7, sz * 0.6);
    c.closePath(); c.fill();
    c.fillStyle = `rgba(248, 252, 255, ${(alpha * 0.92).toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 0.6, -sz * 0.2); c.lineTo(sz * 0.2, -sz * 0.8); c.lineTo(sz * 0.7, -sz * 0.1);
    c.closePath(); c.fill();
  } else {
    c.fillStyle = `rgba(48, 36, 26, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz, -sz * 0.3); c.lineTo(sz * 0.2, -sz); c.lineTo(sz, -sz * 0.1);
    c.lineTo(sz * 0.5, sz * 0.9); c.lineTo(-sz * 0.7, sz * 0.7);
    c.closePath(); c.fill();
  }
  c.restore();
}

// OHTANI-GRADE 5-LAYER LUMINOUS SAKUGA 4-CLAW CRESCENT SLASH + RAZOR HAIRLINES + APEX FLASH!
// Replaces flat 4-wire grey arcs with fiery Siberian amber-gold & razor-ivory screen-blended swipe ribbons!
function drawGradientArcRibbon(c, cx, cy, r, a0, a1, maxThick, hex6, opacity) {
  if (opacity < 0.02) return;
  const steps = 22;
  const outer = [], inner = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const env = pow(t, 0.70) * pow(sin(clamp(t * 0.92 + 0.08, 0, 1) * PI), 0.45);
    const w = maxThick * env;
    outer.push([cx + cos(ang) * (r + w * 0.56), cy + sin(ang) * (r + w * 0.56)]);
    inner.push([cx + cos(ang) * (r - w * 0.44), cy + sin(ang) * (r - w * 0.44)]);
  }
  const p0 = outer[0], p1 = outer[steps];
  const g = c.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
  g.addColorStop(0.00, `${hex6}06`);
  g.addColorStop(0.42, `${hex6}78`);
  g.addColorStop(0.86, `${hex6}ee`);
  g.addColorStop(1.00, `${hex6}ff`);
  c.save();
  c.globalAlpha *= clamp(opacity, 0, 1);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(outer[i][0], outer[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]);
  c.closePath();
  c.fill();
  c.restore();
}

function drawClawSlash(c, slash) {
  const life = clamp(slash.life, 0, 1);
  if (life < 0.03) return;
  const sc = slash.scale || 1.0;
  const progress = 1 - life;
  const cx = slash.x;
  const cy = slash.y;
  const baseAng = slash.ang ?? -0.15;
  const flipArc = slash.flip ? -1 : 1;

  const rMid = 60 * sc;
  const aStart = baseAng - 0.96 * flipArc + progress * 0.34 * flipArc;
  const aEnd   = baseAng + 0.88 * flipArc + progress * 0.14 * flipArc;

  c.save();
  // 1) Whisper-subtle dark espresso contrast rim behind the sweeping wake so gold pops sharply against bright snow!
  c.globalCompositeOperation = 'source-over';
  drawGradientArcRibbon(c, cx, cy, rMid, aStart, aEnd, 24 * sc * life, '#1a110b', life * 0.28);

  // 2) 3-layer luminous screen-blended Siberian amber-gold -> honey-gold -> hot ivory volumetric sweep ribbon!
  c.globalCompositeOperation = 'screen';
  drawGradientArcRibbon(c, cx, cy, rMid, aStart, aEnd, 25 * sc * life, '#eb6f12', life * 0.64);
  drawGradientArcRibbon(c, cx, cy, rMid + 1.2 * sc, aStart + (aEnd - aStart) * 0.16, aEnd, 14.5 * sc * life, '#ffbe3e', life * 0.90);
  drawGradientArcRibbon(c, cx, cy, rMid + 2.2 * sc, aStart + (aEnd - aStart) * 0.34, aEnd, 6.4 * sc * life, '#fffce6', life * 0.96);

  // 3) 4 razor-sharp 10cm retractable-claw blade speed tracks!
  const bladeTracks = [
    [51 * sc, '#ffa630', 1.35, 0.78, 0.08],
    [57 * sc, '#ffe8aa', 0.95, 0.95, 0.14],
    [63 * sc, '#ffffff', 1.50, 1.00, 0.20],
    [69 * sc, '#b4eeff', 0.85, 0.86, 0.26],
  ];
  for (const [r, col, lw, al, cut] of bladeTracks) {
    const pts = [];
    const sA = aStart + (aEnd - aStart) * cut;
    for (let i = 0; i <= 14; i++) {
      const ang = sA + (aEnd - sA) * (i / 14);
      pts.push([cx + cos(ang) * r, cy + sin(ang) * r]);
    }
    drawPathStroke(c, pts, col, lw * (0.55 + 0.45 * life), al * life);
  }

  // 4) 12 peeling micro-shimmer spark streaks flying off the curved claw wake!
  for (let i = 0; i < 12; i++) {
    const t0 = 0.22 + hash(i * 19 + 5) * 0.68;
    const a = aStart + (aEnd - aStart) * t0;
    const rad = (48 + hash(i * 31 + 11) * 26) * sc;
    const sx = cx + cos(a) * rad, sy = cy + sin(a) * rad;
    const tx = -sin(a) * flipArc, ty = cos(a) * flipArc;
    const len = (5 + hash(i * 13) * 9) * life * sc;
    drawOhtaniShard(c, sx, sy, sx + tx * len, sy + ty * len, (0.32 + hash(i * 7) * 0.45) * sc, i % 3 === 0 ? '#ffffff' : '#ffcf6e', life * 0.86);
  }

  // 5) Directional Ohtani apex impact flash right at the leading claw tip!
  if (life > 0.35) {
    const dt = Math.round((1 - life) * 14);
    const tipAng = aEnd - 0.14 * flipArc;
    const tx = cx + cos(tipAng) * (62 * sc);
    const ty = cy + sin(tipAng) * (62 * sc);
    drawOhtaniApexFlash(c, { dt, aim: [tx, ty], strength: 0.72 * sc, tilt: tipAng * 0.35, dir: 1 });
  }
  c.restore();
}

function drawRoarBlast(c, wave, landmarks, rig) {
  const life = clamp(wave.life, 0, 1);
  if (life < 0.05) return;
  const sc = wave.scale || 1.0;
  const t = 1 - life;
  const aimAng = (rig && rig.headPitch ? rig.headPitch : 0) - 0.12;
  const ox = landmarks && landmarks.mouth ? (landmarks.mouth[0] + cos(aimAng) * 4) : 260;
  const oy = landmarks && landmarks.mouth ? (landmarks.mouth[1] + sin(aimAng) * 4) : 130;

  c.save();
  for (let i = 0; i < 14; i++) {
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.46;
    const ang = aimAng + spread;
    const speed = 0.55 + hash(i * 17 + 1) * 0.85;
    const dist = (6 + t * 54 * speed) * sc;
    const px = ox + cos(ang) * dist;
    const py = oy + sin(ang) * dist + t * t * 9 * sc;
    const tail = (5 + hash(i * 11) * 9) * life * sc;
    if (i % 3 === 0) {
      c.fillStyle = `rgba(248, 252, 255, ${(life * 0.82).toFixed(3)})`;
      c.fillRect(round(px), round(py), 1.5, 1.5);
    } else {
      const col = i % 2 === 0
        ? `rgba(234, 244, 250, ${(life * 0.52).toFixed(3)})`
        : `rgba(186, 212, 224, ${(life * 0.36).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (0.85 + hash(i * 7) * 1.0) * life, col);
    }
  }
  c.restore();
}

export function drawTigerPhysicalFX(c, rig, landmarks, showFx, stageMode = 'taiga') {
  if (!showFx) return;
  const snow = stageMode === 'taiga';

  // 1) Crisp 16-bit Bayer 4x4 Siberian winter breath + water/snow fur shake spray
  drawTigerBreathFX(c, rig, landmarks, showFx);
  if (rig.furShake > 0.08) drawTigerShakeSpray(c, rig, showFx);

  // 2) 4-blade retractable-claw slash trail
  if (rig.clawSlash) drawClawSlash(c, rig.clawSlash);

  // 3) Roar cold-air mist & saliva spray jet (strictly mouth-locked!)
  if (rig.roarWave) drawRoarBlast(c, rig.roarWave, landmarks, rig);

  // 4) 1,050 PSI Canine Throat-Clamp Crunch Splinters
  if (rig.biteSnap > 0.14 && landmarks) {
    const s = clamp(rig.biteSnap, 0, 1);
    const [mx, my] = landmarks.mouth;
    drawSakugaSplinter(c, mx + 6, my - 1, s, 0.68, 0, 1.05, 12, 41);
  }

  // 5) Loose tangerine & white winter fur tufts flying on impact
  if (rig.furBounce > 0.08) {
    const b = clamp(rig.furBounce, 0, 1);
    const t = 1 - b;
    const ox = rig.shoulder[0] - 6;
    const oy = rig.shoulder[1] + 2;
    c.save();
    for (let i = 0; i < 10; i++) {
      const ang = -1.4 + (i / 9) * 2.8;
      const dist = 6 + t * (20 + hash(i * 19) * 24);
      const fx = ox + cos(ang) * dist;
      const fy = oy + sin(ang) * dist + 16 * t * t;
      c.strokeStyle = i % 3 === 0
        ? `rgba(242, 237, 226, ${(b * 0.90).toFixed(3)})`
        : (i % 3 === 1 ? `rgba(226, 128, 44, ${(b * 0.90).toFixed(3)})` : `rgba(28, 22, 18, ${(b * 0.80).toFixed(3)})`);
      c.lineWidth = 1.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx + cos(ang + 0.5) * 4.5, fy + sin(ang + 0.5) * 4.5);
      c.stroke();
    }
    c.restore();
  }

  // 6) Landing snow/earth shockwave
  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.0;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawGroundCrack(c, ox - 4, oy + 0.5, -1, 26 * sc, 17, life, snow);
    drawGroundCrack(c, ox + 4, oy + 0.5, +1, 30 * sc, 29, life, snow);

    const spread = (10 + t * 32) * sc;
    drawPowderBillow(c, ox - spread * 0.72, oy - 1, (7 + t * 5.5) * sc, life, 11, snow);
    drawPowderBillow(c, ox + spread * 0.72, oy - 1, (7 + t * 5.5) * sc, life, 23, snow);

    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (14 + hash(i * 13 + 7) * 38) * sc;
      const vy = -(18 + hash(i * 19 + 3) * 30) * sc;
      const px = ox + vx * t;
      const py = oy - 2 + vy * t + 66 * t * t;
      if (py <= oy + 5) {
        drawDebrisClod(c, px, py, (1.4 + hash(i * 7) * 1.3) * sc, t * side * 7 + i, life, i % 4 === 0, snow);
      }
    }
    c.restore();
  }

  // 7) Paw-kick snow/dust puffs
  if (rig.dust && rig.dust.length) {
    c.save();
    for (let i = 0; i < rig.dust.length; i++) {
      const d = rig.dust[i];
      const life = clamp(d.life, 0, 1);
      if (life < 0.04) continue;
      const sz = d.size || 1.0;
      const t = 1 - life;
      drawPowderBillow(c, d.x - t * 6, d.y - 1, (4.5 + t * 3.6) * sz, life, i * 17 + 3, snow);
      for (let k = 0; k < 2; k++) {
        const vx = -(8 + hash(i * 29 + k * 11) * 18) * sz;
        const vy = -(10 + hash(i * 13 + k * 7) * 14) * sz;
        const px = d.x + vx * t;
        const py = d.y - 1 + vy * t + 42 * t * t;
        if (py <= d.y + 3) {
          drawDebrisClod(c, px, py, 1.2 * sz, t * 6 + k, life * 0.9, k === 1 && !snow, snow);
        }
      }
    }
    c.restore();
  }
}

// =========================================================================
// OHTANI-GRADE PATH-SAMPLED SWING RIBBON, GHOST CELS, CHALK BURSTS & APEX FLASH
// Inspired directly by ohtani-fx.js: samples TRUE moving paw/claw & tail coordinates
// across 30 sub-frame pose snapshots for genuine volumetric whip speed!
// =========================================================================
const TAU = PI * 2;
const randO = (i) => {
  const h = sin(i * 74.231 + 9.1) * 5013.554;
  return h - Math.floor(h);
};

function drawSoftGlow(c, x, y, rx, ry, hex6, opacity = 1, tilt = 0) {
  if (opacity <= 0.01 || rx <= 0 || ry <= 0) return;
  c.save();
  c.globalAlpha *= clamp(opacity, 0, 1);
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0.00, `${hex6}ff`);
  g.addColorStop(0.28, `${hex6}70`);
  g.addColorStop(0.62, `${hex6}22`);
  g.addColorStop(1.00, `${hex6}00`);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function drawPathStroke(c, pts, col, width, alpha) {
  if (!pts || pts.length < 2 || alpha <= 0.01) return;
  c.save();
  c.strokeStyle = col;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = width;
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.restore();
}

function drawOhtaniShard(c, x, y, x2, y2, width, col, alpha) {
  if (alpha <= 0.01) return;
  const d = hypot(x2 - x, y2 - y) || 0.01;
  const a = width * (y2 - y) / d;
  const b = width * (x - x2) / d;
  c.save();
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x + a, y + b);
  c.lineTo(x2, y2);
  c.lineTo(x - a, y - b);
  c.lineTo(x - (x2 - x) * 0.20, y - (y2 - y) * 0.20);
  c.closePath();
  c.fill();
  c.restore();
}

// Compute live paw & 4-claw blade geometry from any sampled Tiger rig
function pawFrame(pose, legIdx = 3) {
  const leg = pose.legs[legIdx];
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;
  const lAng = Math.atan2(ay - jy, ax - jx);
  const pawAng = lAng + (leg.clawAng || 0.2) * 0.42;
  const cx = cos(pawAng), sy = sin(pawAng);
  const px = -sy, py = cx;
  const onPaw = (reach, lat = 0) => [ax + cx * reach + px * lat, ay + sy * reach + py * lat];
  return { onPaw, tip: onPaw(20, 0), wrist: [ax, ay], pawAng };
}

function drawSampledRibbon(c, samples, start, end, wide, opacity, hex6) {
  const a = samples.slice(start, end);
  if (a.length < 2) return;
  const top = [], bot = [];
  for (let i = 0; i < a.length; i++) {
    const s = a[i];
    const w = wide * pow((i + 1) / a.length, 0.78);
    top.push(s.onPaw(17.5 + w * 0.42,  w * 0.28));
    bot.push(s.onPaw(17.5 - w * 0.62, -w * 0.22));
  }
  const [x0, y0] = top[0];
  const [x1, y1] = top[top.length - 1];
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0.00, `${hex6}08`);
  g.addColorStop(0.45, `${hex6}7e`);
  g.addColorStop(1.00, `${hex6}f2`);
  c.save();
  c.fillStyle = g;
  c.globalAlpha *= clamp(opacity, 0, 1);
  c.beginPath();
  c.moveTo(x0, y0);
  for (const [u, v] of top) c.lineTo(u, v);
  for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
  c.closePath();
  c.fill();
  c.restore();
}

// Tail secondary wind-shear ribbon sampled from live tail tip!
function drawTailWhipRibbon(c, tailSamples, alpha) {
  if (tailSamples.length < 3 || alpha <= 0.02) return;
  const top = [], bot = [];
  for (let i = 0; i < tailSamples.length; i++) {
    const { tip, mid } = tailSamples[i];
    const w = 10.5 * pow((i + 1) / tailSamples.length, 0.82);
    const dx = tip[0] - mid[0], dy = tip[1] - mid[1];
    const d = hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    top.push([tip[0] + nx * w * 0.5, tip[1] + ny * w * 0.5]);
    bot.push([tip[0] - nx * w * 0.5, tip[1] - ny * w * 0.5]);
  }
  const [x0, y0] = top[0];
  const [x1, y1] = top[top.length - 1];
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0.00, '#3da8f508');
  g.addColorStop(0.50, '#72d4ff68');
  g.addColorStop(1.00, '#e8fbffe0');
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x0, y0);
  for (const [u, v] of top) c.lineTo(u, v);
  for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
  c.closePath();
  c.fill();
  drawPathStroke(c, tailSamples.slice(4).map((s) => s.tip), '#e6faff', 1.15, 0.85);
  c.restore();
}

// Ohtani-style snow/chalk ground pivot bursts (soft mist puffs + crisp flying snow/ice shards!)
function drawSnowChalkBursts(c, rig, showFx) {
  if (!showFx || !rig.chalkBursts || !rig.chalkBursts.length) return;
  for (let bIdx = 0; bIdx < rig.chalkBursts.length; bIdx++) {
    const b = rig.chalkBursts[bIdx];
    const age = b.age;
    if (age < 0 || age > 30) continue;
    const dir = b.dir || 1;
    const sc = b.scale || 1.0;
    const ox = b.x, oy = b.y ?? GROUND_Y;
    c.save();
    for (let j = 0; j < 26; j++) {
      const r = randO(j + 31 * bIdx + 5);
      const v = randO(j + 120 + bIdx * 17);
      const life = 9 + 20 * randO(j + 34 + bIdx * 7);
      const u = clamp(age / life, 0, 1);
      if (u >= 0.99) continue;
      const X = ox + dir * ((2 * r - 1) * 5 + (1 - pow(1 - u, 2)) * (9 + 34 * v) * sc);
      const Y = oy - sin(PI * u) * (2.2 + r * r * 13 * sc);
      if (j < 10) {
        drawSoftGlow(c, X, Y, (5 + 7 * u) * sc, (2.2 + 4.5 * u) * sc, '#b6dcf5', 0.30 * (1 - u));
      } else {
        drawOhtaniShard(c, X, Y, X + dir * (2.4 + 2.8 * r) * (1 - u), Y - 1.1, 0.45 + 0.65 * r, j % 3 === 0 ? '#ffffff' : '#bfe8ff', 0.88 * (1 - u));
      }
    }
    c.restore();
  }
}

// Ohtani-style asymmetric directional apex impact flash (13 uneven needles + tilted ring + 34 outward shards!)
function drawOhtaniApexFlash(c, flashCfg) {
  if (!flashCfg) return;
  const dt = flashCfg.dt;
  if (dt < 0 || dt > 18) return;
  const [x, y] = flashCfg.aim;
  const k = flashCfg.strength || 0.72;
  const tilt = flashCfg.tilt ?? -0.18;
  const dir = flashCfg.dir ?? 1;

  c.save();
  c.globalCompositeOperation = 'screen';
  c.translate(x, y);
  c.rotate(tilt);
  if (dir < 0) c.scale(-1, 1);
  c.translate(-x, -y);

  const heat = Math.exp(-dt * 0.22);
  drawSoftGlow(c, x, y, 52 * k, 34 * k, '#ff9424', heat * 0.68);
  drawSoftGlow(c, x, y, 24 * k, 17 * k, '#fff6c2', heat * 0.95);
  drawSoftGlow(c, x, y, 64 * k, 1.1 + 1.8 * heat, '#fff0b2', heat * 0.90, -0.08);

  if (dt < 9) {
    const fade = 1 - dt / 9;
    // 13 asymmetric razor impact needles (NEVER symmetrical PPT star!)
    for (let i = 0; i < 13; i++) {
      const a = TAU * i / 13 + 0.31 * randO(i + 3);
      const span = (i % 3 === 0 ? 44 : 21) * (0.45 + 0.55 * randO(i + 17)) * k * fade;
      drawOhtaniShard(c, x, y, x + cos(a) * span, y + sin(a) * span, fade * (i % 2 ? 0.95 : 2.2), '#fffce0', fade);
    }
    // Tilted oblique shock arc
    c.save();
    c.translate(x, y);
    c.rotate(-0.28);
    c.scale(0.62, 1);
    c.strokeStyle = '#ffefb3';
    c.lineWidth = fade * 1.5;
    c.globalAlpha = fade * 0.78;
    c.beginPath();
    c.arc(0, 0, (7 + dt * 3.8) * k, 0.22, TAU - 0.78);
    c.stroke();
    c.restore();
  }

  // 34 unequal outward-peeling micro-shards with gravity & ground clearance
  for (let i = 0; i < 34; i++) {
    const age = dt - 0.25 - 1.8 * randO(i + 4);
    const life = 6 + 15 * randO(i + 101);
    if (age < 0 || age >= life) continue;
    const u = age / life;
    const a = i % 4 ? (0.0 + (randO(i + 63) - 0.5) * 2.1) : TAU * randO(i + 52);
    const r = k * (6 + (1 - pow(1 - u, 2)) * (18 + randO(i + 23) * 58));
    const X = x + r * cos(a);
    const Y = y + r * sin(a) + u * u * 11;
    if (Y > GROUND_Y - 2) continue;
    const len = (1 - u) * (1.8 + randO(i + 15) * 9.5);
    const col = i % 3 === 0 ? '#ffffff' : (i % 5 === 0 ? '#8ae4ff' : '#ffaa38');
    drawOhtaniShard(c, X, Y, X - len * cos(a), Y - len * sin(a), 0.22 + 0.45 * randO(i + 26), col, 1 - u);
    if (i % 6 === 0) drawSoftGlow(c, X, Y, 2.5, 2.5, '#ff9f2e', (1 - u) * 0.75);
  }
  c.restore();
}

export function drawTigerSwipeBack(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  drawSnowChalkBursts(c, rig, showFx);

  const tr = rig.swipeTrail;
  if (!tr || tr.alpha <= 0.02) return;
  const hist = tr.length || 5.4;
  const steps = 28;
  const samples = [];
  const tailSamples = [];
  for (let i = 0; i < steps; i++) {
    const sf = Math.max(0, f - hist * (1 - i / (steps - 1)));
    const pRig = samplePoseFn(sheet, sf, opts);
    samples.push(pawFrame(pRig, tr.legIdx ?? 3));
    if (tr.tailTrail && pRig.tail && pRig.tail.length >= 8) {
      tailSamples.push({ tip: pRig.tail[7], mid: pRig.tail[5] });
    }
  }

  c.save();
  if (tr.tailTrail) drawTailWhipRibbon(c, tailSamples, tr.alpha * 0.85);

  // Subtle dark ink silhouette rim behind bright screen ribbon so the sweeping arc pops boldly even against bright winter snow & sky!
  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = clamp(tr.alpha * 0.36, 0, 0.38);
  drawSampledRibbon(c, samples, 0, steps, 30.0, 0.72, '#1d1410');
  c.restore();

  c.globalCompositeOperation = 'screen';
  c.globalAlpha = clamp(tr.alpha, 0, 1);

  // 3-layer luminous Siberian Tiger amber-gold claw smear ribbon (Ohtani-grade bold sweep!)
  drawSampledRibbon(c, samples, 0,  steps, 29.0, 0.68, '#eb7210');
  drawSampledRibbon(c, samples, 5,  steps, 16.0, 0.94, '#ffbe3d');
  drawSampledRibbon(c, samples, 11, steps,  7.0, 0.98, '#fffbe0');

  // 4 gleaming separate 10cm razor claw-blade speed lines + outer air-cut lines!
  const bladeLines = [
    [24.0, -6.5, '#ff8e1c', 2.4, 0.65, 0],
    [22.2, -3.8, '#ffe49e', 0.85, 0.96, 3],
    [20.8,  0.0, '#ffffff', 1.55, 1.00, 5],
    [19.2, +3.8, '#fff2c2', 0.85, 0.94, 8],
    [17.5, +7.2, '#ffa834', 1.25, 0.78, 10],
    [11.0, -1.0, '#72d4ff', 0.65, 0.72, 13],
  ];
  for (const [reach, lat, col, w, al, cut] of bladeLines) {
    drawPathStroke(c, samples.slice(cut).map((s) => s.onPaw(reach, lat)), col, w, al);
  }

  // 4 separately exposed crisp ghost claw-fan cels along the curve (exact Ohtani line 68!)
  for (const [idx, al] of [[7, 0.14], [13, 0.22], [18, 0.32], [23, 0.42]]) {
    const b = samples[idx];
    for (const lat of [-4.5, -1.5, 1.5, 4.5]) {
      drawPathStroke(c, [b.onPaw(7, lat * 0.7), b.onPaw(21, lat)], '#ffd98a', 1.15, al);
    }
    drawPathStroke(c, [b.onPaw(9, 0), b.onPaw(19, 0)], '#fffbe6', 2.4, al * 0.9);
  }

  // 15 staggered micro-shimmer spark streaks peeling off the curved claw wake!
  for (let i = 0; i < 15; i++) {
    const s0 = Math.floor(3 + randO(i) * 18);
    const sLen = 3 + Math.floor(randO(i + 62) * 7);
    const reach = 10 + randO(i + 34) * 14;
    const lat = (randO(i + 19) - 0.5) * 14;
    drawPathStroke(
      c,
      samples.slice(s0, Math.min(steps, s0 + sLen)).map((s) => s.onPaw(reach, lat)),
      i % 4 === 0 ? '#9be8ff' : '#ffe8a8',
      0.35 + randO(i + 26) * 0.45,
      0.72
    );
  }
  c.restore();
}

export function drawTigerSwipeFront(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  const tr = rig.swipeTrail;
  if (!tr) return;

  // Foreground specular leading sheen + hot claw-tip glint right IN FRONT of the sweeping paw!
  if (tr.alpha > 0.04) {
    const hist = Math.min(tr.length || 5.4, 3.2);
    const steps = 14;
    const samples = [];
    for (let i = 0; i < steps; i++) {
      const sf = Math.max(0, f - hist * (1 - i / (steps - 1)));
      samples.push(pawFrame(samplePoseFn(sheet, sf, opts), tr.legIdx ?? 3));
    }
    const lead = samples[samples.length - 1];
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = clamp(tr.alpha, 0, 1);
    drawPathStroke(c, samples.slice(4).map((s) => s.onPaw(20.5, 0)),    '#ffffff', 0.95, 0.85);
    drawPathStroke(c, samples.slice(5).map((s) => s.onPaw(19.0, -3.2)), '#ffe8a6', 0.55, 0.78);
    drawPathStroke(c, samples.slice(5).map((s) => s.onPaw(18.5, +3.2)), '#a6eeff', 0.45, 0.72);
    drawSoftGlow(c, lead.tip[0], lead.tip[1], 10.5, 8.5, '#ffbe45', 0.55);
    c.restore();
  }

  // Asymmetric Ohtani directional apex impact flash!
  if (tr.flash) drawOhtaniApexFlash(c, tr.flash);
}
