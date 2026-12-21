// Malayan Sun Bear (S Rank · 65 kg) Pure Physical 16-Bit Jungle Sakuga + Ohtani-Grade 10cm Sickle-Claw FX
// Strictly enforces Invariants #5 & #12:
//   - ZERO PPT FX (zero speed bars, zero yellow stars, zero Wi-Fi arcs!)
//   - Ohtani-grade path-sampled 3-layer golden-ivory sickle-claw swing ribbon + 4 claw blade tracks + 3 foreground ghost cels + apex flash + tropical leaf/soil bursts!
//   - Damp Borneo soil puffs, flying emerald jungle leaves & moss shards, flying black velvet fur tufts, mouth-locked roar pressure blast!

import { GROUND_Y, clamp } from './sunbear-rig.js?v=20261221_092647_codex';
import { drawSunBearBreathFX } from './sunbear-breath.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, round, pow } = Math;
const TAU = PI * 2;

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
    const r = (5 + (1 - pow(1 - u, 3)) * (22 + hash(seed + i * 29) * 18)) * scale;
    const len = 0.14 + hash(seed + i * 13) * 0.24;
    const col = i % 3 === 0 ? '#14171f' : (i % 3 === 1 ? '#f0b648' : '#fffdf0');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.3 + hash(seed + i * 7) * 1.2) * a * scale, col);
  }
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.35 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (5 + 38 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 14 * scale;
    const tailLen = (4 + hash(seed + j * 23) * 8.0) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.5;
    const col = j % 3 === 0 ? '#14171f' : (j % 3 === 1 ? '#ffd684' : '#ffffff');
    drawSakugaShard(c, [px, py], [qx, qy], (0.65 + hash(seed + j * 11) * 1.1) * a * scale, col);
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
    y += (hash(seed + s * 13) - 0.34) * 2.2;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(18, 22, 16, ${(alpha * 0.86).toFixed(3)})`;
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(154, 174, 118, ${(alpha * 0.56).toFixed(3)})`;
  c.lineWidth = 0.85;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

function drawJungleDustBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.72, 0, 0.74);
  if (a < 0.03) return;
  // Flat wide ground-skimming shock-cloud billows (NEVER tight round brown potatoes!)
  const puffs = [
    [-r * 0.72, -r * 0.14, r * 0.95, r * 0.44],
    [ r * 0.62, -r * 0.18, r * 1.02, r * 0.48],
    [ 0,        -r * 0.36, r * 0.90, r * 0.46],
  ];
  for (const [ox, oy, rx, ry] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2;
    const py = y + oy - t * 2.8;
    c.fillStyle = `rgba(88, 78, 56, ${(a * 0.46).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py + ry * 0.18, rx, ry, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(154, 142, 108, ${(a * 0.64).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, rx * 0.86, ry * 0.82, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(212, 204, 168, ${(a * 0.48).toFixed(3)})`;
    c.beginPath(); c.ellipse(px + rx * 0.14, py - ry * 0.22, rx * 0.52, ry * 0.50, 0, 0, PI * 2); c.fill();
  }
}

function drawJungleDebris(c, x, y, sz, rot, alpha, isLeaf) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (isLeaf) {
    c.fillStyle = `rgba(88, 152, 74, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 1.5, 0);
    c.quadraticCurveTo(0, -sz * 0.75, sz * 1.5, 0);
    c.quadraticCurveTo(0, sz * 0.75, -sz * 1.5, 0);
    c.fill();
  } else {
    c.fillStyle = `rgba(68, 52, 34, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz, -sz * 0.3); c.lineTo(sz * 0.2, -sz); c.lineTo(sz, -sz * 0.1);
    c.lineTo(sz * 0.5, sz * 0.8); c.lineTo(-sz * 0.7, sz * 0.6);
    c.closePath(); c.fill();
  }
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
  const radii = [42 * sc, 48 * sc, 54 * sc, 60 * sc];
  for (let i = 0; i < radii.length; i++) {
    const r = radii[i];
    const spread = 0.07 * (i - 1.5);
    const a0 = baseAng - 0.90 * flipArc + progress * 0.36 * flipArc + spread;
    const a1 = baseAng + 0.86 * flipArc + progress * 0.14 * flipArc + spread;
    const sA = a0 < a1 ? a0 : a1;
    const eA = a0 < a1 ? a1 : a0;
    drawTaperedRibbon(c, cx, cy, r - 0.8, sA, eA, (2.6 - i * 0.15) * life, `rgba(18, 20, 26, ${(life * 0.46).toFixed(3)})`);
    drawTaperedRibbon(c, cx, cy, r + 0.8, sA + 0.08, eA - 0.04, (2.2 - i * 0.12) * life, `rgba(255, 244, 208, ${(life * 0.94).toFixed(3)})`);
  }
  if (life > 0.40) {
    const tipAng = baseAng + 0.48 * flipArc;
    drawSakugaSplinter(c, cx + cos(tipAng) * 52 * sc, cy + sin(tipAng) * 52 * sc, (life - 0.34) / 0.66, 0.56 * sc, tipAng, 0.85, 8, 79);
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
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.48;
    const ang = aimAng + spread;
    const speed = 0.55 + hash(i * 17 + 1) * 0.85;
    const dist = (6 + t * 50 * speed) * sc;
    const px = ox + cos(ang) * dist;
    const py = oy + sin(ang) * dist + t * t * 9 * sc;
    const tail = (5 + hash(i * 11) * 9.0) * life * sc;
    if (i % 3 === 0) {
      c.fillStyle = `rgba(255, 250, 232, ${(life * 0.86).toFixed(3)})`;
      c.fillRect(round(px), round(py), 1.6, 1.6);
    } else {
      const col = i % 2 === 0
        ? `rgba(255, 238, 194, ${(life * 0.56).toFixed(3)})`
        : `rgba(196, 218, 190, ${(life * 0.42).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (0.85 + hash(i * 7) * 0.95) * life, col);
    }
  }
  c.restore();
}

export function drawSunBearPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  drawSunBearBreathFX(c, rig, landmarks, showFx);
  if (rig.clawSlash) drawClawSlash(c, rig.clawSlash);
  if (rig.roarWave) drawRoarBlast(c, rig.roarWave, landmarks, rig);

  if (rig.biteSnap > 0.14 && landmarks) {
    const s = clamp(rig.biteSnap, 0, 1);
    const [mx, my] = landmarks.mouth;
    drawSakugaSplinter(c, mx + 6, my - 1, s, 0.72, 0, 1.05, 12, 41);
  }

  // Flying sleek jet-black & sunlit-amber fur tufts on impact!
  if (rig.furBounce > 0.08) {
    const b = clamp(rig.furBounce, 0, 1);
    const t = 1 - b;
    const ox = rig.shoulder[0] - 2;
    const oy = rig.shoulder[1] + 2;
    c.save();
    for (let i = 0; i < 12; i++) {
      const ang = -1.5 + (i / 11) * 3.0;
      const dist = 6 + t * (20 + hash(i * 19) * 24);
      const fx = ox + cos(ang) * dist;
      const fy = oy + sin(ang) * dist + 15 * t * t;
      c.strokeStyle = i % 4 === 0
        ? `rgba(238, 182, 74, ${(b * 0.90).toFixed(3)})`
        : (i % 2 === 0 ? `rgba(54, 60, 76, ${(b * 0.92).toFixed(3)})` : `rgba(22, 24, 34, ${(b * 0.90).toFixed(3)})`);
      c.lineWidth = 1.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx + cos(ang + 0.5) * 4.8, fy + sin(ang + 0.5) * 4.8);
      c.stroke();
    }
    c.restore();
  }

  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.0;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawGroundCrack(c, ox - 4, oy + 0.5, -1, 24 * sc, 17, life);
    drawGroundCrack(c, ox + 4, oy + 0.5, +1, 28 * sc, 29, life);
    const spread = (10 + t * 28) * sc;
    drawJungleDustBillow(c, ox - spread * 0.72, oy - 1, (6.5 + t * 5.0) * sc, life, 11);
    drawJungleDustBillow(c, ox + spread * 0.72, oy - 1, (6.5 + t * 5.0) * sc, life, 23);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (14 + hash(i * 13 + 7) * 34) * sc;
      const vy = -(18 + hash(i * 19 + 3) * 28) * sc;
      const px = ox + vx * t;
      const py = oy - 2 + vy * t + 64 * t * t;
      if (py <= oy + 5) {
        drawJungleDebris(c, px, py, (1.4 + hash(i * 7) * 1.3) * sc, t * side * 7 + i, life, i % 2 === 0);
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
      drawJungleDustBillow(c, d.x - t * 6, d.y - 1, (4.2 + t * 3.4) * sz, life, i * 17 + 3);
      for (let k = 0; k < 2; k++) {
        const vx = -(8 + hash(i * 29 + k * 11) * 16) * sz;
        const vy = -(10 + hash(i * 13 + k * 7) * 14) * sz;
        const px = d.x + vx * t;
        const py = d.y - 1 + vy * t + 42 * t * t;
        if (py <= d.y + 3) {
          drawJungleDebris(c, px, py, 1.2 * sz, t * 6 + k, life * 0.9, k === 1);
        }
      }
    }
    c.restore();
  }
}

// =========================================================================
// OHTANI-GRADE PATH-SAMPLED GOLDEN-SUN SICKLE-CLAW SWING RIBBON & APEX FLASH
// =========================================================================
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

function drawJungleChalkBursts(c, rig, showFx) {
  if (!showFx || !rig.chalkBursts || !rig.chalkBursts.length) return;
  for (let bIdx = 0; bIdx < rig.chalkBursts.length; bIdx++) {
    const b = rig.chalkBursts[bIdx];
    const age = b.age;
    if (age < 0 || age > 30) continue;
    const dir = b.dir || 1;
    const sc = b.scale || 1.0;
    const ox = b.x, oy = b.y ?? GROUND_Y;
    c.save();
    for (let j = 0; j < 24; j++) {
      const r = randO(j + 31 * bIdx + 5);
      const v = randO(j + 120 + bIdx * 17);
      const life = 9 + 20 * randO(j + 34 + bIdx * 7);
      const u = clamp(age / life, 0, 1);
      if (u >= 0.99) continue;
      const X = ox + dir * ((2 * r - 1) * 5 + (1 - pow(1 - u, 2)) * (9 + 32 * v) * sc);
      const Y = oy - sin(PI * u) * (2.2 + r * r * 12 * sc);
      if (j < 9) {
        drawSoftGlow(c, X, Y, (5 + 6 * u) * sc, (2.2 + 4.0 * u) * sc, '#b4c98e', 0.28 * (1 - u));
      } else {
        drawOhtaniShard(c, X, Y, X + dir * (2.4 + 2.6 * r) * (1 - u), Y - 1.1, 0.45 + 0.65 * r, j % 3 === 0 ? '#9ed672' : '#d8c494', 0.88 * (1 - u));
      }
    }
    c.restore();
  }
}

function drawOhtaniApexFlash(c, flashCfg) {
  if (!flashCfg) return;
  const dt = flashCfg.dt;
  if (dt < 0 || dt > 18) return;
  const [x, y] = flashCfg.aim;
  const k = flashCfg.strength || 0.82;
  const tilt = flashCfg.tilt ?? -0.18;
  const dir = flashCfg.dir ?? 1;

  c.save();
  c.globalCompositeOperation = 'screen';
  c.translate(x, y);
  c.rotate(tilt);
  if (dir < 0) c.scale(-1, 1);
  c.translate(-x, -y);

  const heat = Math.exp(-dt * 0.22);
  drawSoftGlow(c, x, y, 50 * k, 32 * k, '#f29e20', heat * 0.70);
  drawSoftGlow(c, x, y, 24 * k, 16 * k, '#fff6cc', heat * 0.96);
  drawSoftGlow(c, x, y, 60 * k, 1.1 + 1.8 * heat, '#fff2ba', heat * 0.90, -0.08);

  if (dt < 9) {
    const fade = 1 - dt / 9;
    for (let i = 0; i < 13; i++) {
      const a = TAU * i / 13 + 0.31 * randO(i + 3);
      const span = (i % 3 === 0 ? 42 : 20) * (0.45 + 0.55 * randO(i + 17)) * k * fade;
      drawOhtaniShard(c, x, y, x + cos(a) * span, y + sin(a) * span, fade * (i % 2 ? 0.95 : 2.2), '#fffce4', fade);
    }
    c.save();
    c.translate(x, y); c.rotate(-0.28); c.scale(0.62, 1);
    c.strokeStyle = '#ffefb3'; c.lineWidth = fade * 1.5; c.globalAlpha = fade * 0.78;
    c.beginPath(); c.arc(0, 0, (7 + dt * 3.6) * k, 0.22, TAU - 0.78); c.stroke();
    c.restore();
  }

  for (let i = 0; i < 32; i++) {
    const age = dt - 0.25 - 1.8 * randO(i + 4);
    const life = 6 + 15 * randO(i + 101);
    if (age < 0 || age >= life) continue;
    const u = age / life;
    const a = i % 4 ? (0.0 + (randO(i + 63) - 0.5) * 2.1) : TAU * randO(i + 52);
    const r = k * (6 + (1 - pow(1 - u, 2)) * (16 + randO(i + 23) * 52));
    const X = x + r * cos(a);
    const Y = y + r * sin(a) + u * u * 11;
    if (Y > GROUND_Y - 2) continue;
    const len = (1 - u) * (1.8 + randO(i + 15) * 9.0);
    const col = i % 3 === 0 ? '#ffffff' : (i % 5 === 0 ? '#ffe094' : '#f2a428');
    drawOhtaniShard(c, X, Y, X - len * cos(a), Y - len * sin(a), 0.22 + 0.45 * randO(i + 26), col, 1 - u);
  }
  c.restore();
}

export function drawSunBearSwipeBack(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  drawJungleChalkBursts(c, rig, showFx);

  const tr = rig.swipeTrail;
  if (!tr || tr.alpha <= 0.02) return;
  const hist = tr.length || 8.0;
  const steps = 26;
  const samples = [];
  for (let i = 0; i < steps; i++) {
    const sf = Math.max(0, f - hist * (1 - i / (steps - 1)));
    samples.push(pawFrame(samplePoseFn(sheet, sf, opts), tr.legIdx ?? 3));
  }

  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = clamp(tr.alpha, 0, 1);
  drawSampledRibbon(c, samples, 0,  steps, 26.0, 0.65, '#f08618');
  drawSampledRibbon(c, samples, 5,  steps, 14.5, 0.92, '#ffcc4c');
  drawSampledRibbon(c, samples, 10, steps,  6.2, 0.98, '#fffce4');
  for (const [reach, lat, col, w, al, cut] of [
    [23.5, -6.0, '#f59c24', 2.2, 0.65, 0],
    [21.8, -3.2, '#ffe8aa', 0.90, 0.96, 3],
    [20.4,  0.0, '#ffffff', 1.50, 1.00, 5],
    [18.8, +3.6, '#fff4c6', 0.85, 0.92, 8],
  ]) {
    drawPathStroke(c, samples.slice(cut).map((s) => s.onPaw(reach, lat)), col, w, al);
  }
  c.restore();
}

export function drawSunBearSwipeFront(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  const tr = rig.swipeTrail;
  if (!tr) return;

  if (tr.alpha > 0.04) {
    const hist = Math.min(tr.length || 8.0, 7.4);
    const steps = 22;
    const samples = [];
    for (let i = 0; i < steps; i++) {
      const sf = Math.max(0, f - hist * (1 - i / (steps - 1)));
      samples.push(pawFrame(samplePoseFn(sheet, sf, opts), tr.legIdx ?? 3));
    }
    const lead = samples[samples.length - 1];
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = clamp(tr.alpha * 0.88, 0, 0.92);
    drawSampledRibbon(c, samples, 2,  steps, 20.0, 0.50, '#f08618');
    drawSampledRibbon(c, samples, 7,  steps, 11.5, 0.78, '#ffcc4c');
    drawSampledRibbon(c, samples, 11, steps,  5.0, 0.94, '#fffce4');

    drawPathStroke(c, samples.slice(4).map((s) => s.onPaw(22.0, -4.8)), '#ffbe48', 1.30, 0.80);
    drawPathStroke(c, samples.slice(6).map((s) => s.onPaw(20.6, -1.6)), '#fff3c4', 1.10, 0.94);
    drawPathStroke(c, samples.slice(6).map((s) => s.onPaw(19.8, +1.8)), '#ffffff', 1.40, 0.98);
    drawPathStroke(c, samples.slice(8).map((s) => s.onPaw(18.2, +5.0)), '#ffd276', 0.95, 0.82);

    for (const [idx, al] of [[8, 0.20], [13, 0.30], [18, 0.42]]) {
      const b = samples[idx];
      for (const lat of [-4.0, -1.3, 1.3, 4.0]) {
        drawPathStroke(c, [b.onPaw(8, lat * 0.7), b.onPaw(21, lat)], '#ffe6a4', 1.1, al);
      }
    }
    drawSoftGlow(c, lead.tip[0], lead.tip[1], 12.5, 9.5, '#ffbe45', 0.64);
    c.restore();
  }

  if (tr.flash) drawOhtaniApexFlash(c, tr.flash);
}
