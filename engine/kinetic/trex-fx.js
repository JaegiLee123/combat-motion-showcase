// Mythic ZZ+ T-Rex Pure Physical 16-Bit Cretaceous Sakuga & Ohtani-Grade Tail-Whip FX
// Strictly enforces Invariants #5 & #12:
//   - ZERO PPT FX (zero speed bars, zero cartoon stars, zero Wi-Fi arcs!)
//   - Seismic 9-ton stomp earth cracks + wide ground-skimming volcanic shock billows + tumbling basalt boulders
//   - Mouth-locked 130 dB Jurassic infrasonic roar blast (air-pressure shards + saliva mist from jaw center!)
//   - 12,800 PSI jaw-clamp sakuga bone-shatter splinters
//   - Ohtani-grade path-sampled 3-layer volcanic magma-gold tail-whip ribbon + 3 foreground ghost cels + apex impact star flash!

import { GROUND_Y, clamp } from './trex-rig.js?v=20261221_092647_codex';
import { drawTrexBreathFX } from './trex-breath.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, round, floor, pow, atan2, min, max } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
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

function drawTaperedArc(c, cx, cy, r, a0, a1, maxThick, fill) {
  const steps = 16;
  const outer = [], inner = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const w = maxThick * pow(sin(t * PI), 1.4);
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
    const r = (6 + (1 - pow(1 - u, 3)) * (26 + hash(seed + i * 29) * 20)) * scale;
    const len = 0.16 + hash(seed + i * 13) * 0.24;
    const col = i % 3 === 0 ? '#1b1716' : (i % 3 === 1 ? '#f2a43b' : '#fff8de');
    drawTaperedArc(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.6 + hash(seed + i * 7) * 1.4) * a * scale, col);
  }
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.38 + hash(seed + j * 19 + 7) * 0.88;
    const dist = (6 + 44 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 16 * scale;
    const tailLen = (5 + hash(seed + j * 23) * 9.5) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.5;
    const col = j % 3 === 0 ? '#1b1716' : (j % 3 === 1 ? '#ffcf6e' : '#ffffff');
    drawSakugaShard(c, [px, py], [qx, qy], (0.8 + hash(seed + j * 11) * 1.2) * a * scale, col);
  }
  c.restore();
}

function drawVolcanicCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 5; s++) {
    x += dir * (len / 5) * (0.76 + hash(seed + s * 7) * 0.48);
    y += (hash(seed + s * 13) - 0.32) * 2.6;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(22, 16, 14, ${(alpha * 0.90).toFixed(3)})`;
  c.lineWidth = 2.0;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(214, 152, 76, ${(alpha * 0.56).toFixed(3)})`;
  c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.9);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.9);
  c.stroke();
  c.restore();
}

// Flat wide ground-skimming volcanic dust shockwave billows (NEVER tight brown blobs!)
function drawSeismicDustBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.78, 0, 0.80);
  if (a < 0.03) return;
  const puffs = [
    [-r * 0.85, -r * 0.14, r * 1.15, r * 0.42],
    [ r * 0.78, -r * 0.18, r * 1.22, r * 0.46],
    [ 0,        -r * 0.36, r * 1.05, r * 0.44],
  ];
  for (const [ox, oy, rx, ry] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2.5;
    const py = y + oy - t * 3.5;
    c.fillStyle = `rgba(74, 62, 46, ${(a * 0.52).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py + ry * 0.18, rx, ry, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(146, 130, 96, ${(a * 0.66).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, rx * 0.86, ry * 0.82, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(222, 206, 166, ${(a * 0.52).toFixed(3)})`;
    c.beginPath(); c.ellipse(px + rx * 0.14, py - ry * 0.22, rx * 0.52, ry * 0.48, 0, 0, PI * 2); c.fill();
  }
}

function drawBasaltRock(c, x, y, sz, rot, alpha) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = `rgba(42, 36, 30, ${alpha.toFixed(3)})`;
  c.beginPath();
  c.moveTo(-sz, -sz * 0.2); c.lineTo(sz * 0.1, -sz); c.lineTo(sz, -sz * 0.15);
  c.lineTo(sz * 0.6, sz * 0.85); c.lineTo(-sz * 0.75, sz * 0.65);
  c.closePath(); c.fill();
  c.fillStyle = `rgba(148, 134, 102, ${(alpha * 0.65).toFixed(3)})`;
  c.fillRect(-sz * 0.35, -sz * 0.55, sz * 0.5, sz * 0.35);
  c.restore();
}

// Mouth-locked 130 dB Cretaceous infrasonic roar pressure shock blast!
function drawInfrasonicRoarBlast(c, wave, landmarks, rig) {
  const life = clamp(wave.life, 0, 1);
  if (life < 0.04) return;
  const sc = wave.scale || 1.0;
  const t = 1 - life;
  const dir = rig.facing || 1;
  const aimAng = (rig && rig.headPitch ? rig.headPitch : -0.18) - 0.14;
  const ox = landmarks && landmarks.mouth ? (landmarks.mouth[0] + dir * 6) : 365;
  const oy = landmarks && landmarks.mouth ? (landmarks.mouth[1] - 2) : 95;

  c.save();
  // Pure kinetic wind-pressure streaks & expanding tapered acoustic shock arcs radiating cleanly from open maw!
  for (let i = 0; i < 24; i++) {
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.54;
    const ang = (dir < 0 ? PI - aimAng : aimAng) + spread;
    const speed = 0.58 + hash(i * 17 + 1) * 1.05;
    const dist = (10 + t * 88 * speed) * sc;
    const px = ox + cos(ang) * dist;
    const py = oy + sin(ang) * dist + t * t * 9 * sc;
    const tail = (10 + hash(i * 11) * 18.0) * life * sc;
    if (i % 4 === 0) {
      c.fillStyle = `rgba(255, 252, 236, ${(life * 0.94).toFixed(3)})`;
      c.fillRect(round(px), round(py), 2.4, 2.4);
    } else {
      const col = i % 2 === 0
        ? `rgba(255, 240, 186, ${(life * 0.86).toFixed(3)})`
        : `rgba(248, 192, 104, ${(life * 0.72).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (1.55 + hash(i * 7) * 1.55) * life * sc, col);
    }
  }
  c.restore();
}

// OHTANI-GRADE 3D HORIZONTAL PERSPECTIVE 3-LAYER VOLCANIC MAGMA-GOLD TAIL SWING RIBBON (Invariant #12!)
function drawOhtaniTailRibbon(c, ribbon) {
  if (!ribbon || !ribbon.pts || ribbon.pts.length < 3 || ribbon.life < 0.04) return;
  const pts = ribbon.pts;
  const depths = ribbon.depths || pts.map(() => 0.5);
  const life = clamp(ribbon.life, 0, 1);
  const sc = ribbon.scale || 1.0;

  const drawLayer = (maxW, col, alphaMul) => {
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const u = i / (pts.length - 1);
      const pPrev = pts[Math.max(0, i - 1)];
      const pNext = pts[Math.min(pts.length - 1, i + 1)];
      const dx = pNext[0] - pPrev[0], dy = pNext[1] - pPrev[1];
      const d = hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      // 3D perspective width swell as the horizontal tail sweeps RIGHT PAST THE CAMERA (depths[i] -> +1)!
      const zBoost = 0.68 + clamp(depths[i] ?? 0.4, -0.5, 1.0) * 0.72;
      const w = maxW * pow(sin(u * PI), 0.92) * (0.35 + u * 1.05) * zBoost * sc * life;
      left.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
      right.push([pts[i][0] - nx * w * 0.76, pts[i][1] - ny * w * 0.76]);
    }
    c.save();
    c.globalAlpha = life * alphaMul;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) c.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
    c.closePath();
    c.fill();
    c.restore();
  };

  // Layer 1: Dark obsidian-crimson outer edge (razor-sharp Ohtani bat arc, NEVER a bulky hanging surfboard!)
  drawLayer(8.0, '#2b140d', 0.40);
  // Layer 2: Blazing translucent volcanic magma-amber sweep body (hugs tail center tightly!)
  drawLayer(5.2, '#f49a30', 0.72);
  // Layer 3: Razor-sharp white-hot ivory shock core
  drawLayer(2.2, '#fff9e4', 0.94);

  // Twin parallel Ohtani horizontal air-slice wind tracks tightly hugging the sweeping tail blade!
  c.save();
  for (const [yOff, aMul, lw] of [[-4.5, 0.86, 1.3], [4.5, 0.62, 1.0]]) {
    c.strokeStyle = `rgba(255, 250, 232, ${(life * aMul).toFixed(3)})`;
    c.lineWidth = lw;
    c.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) c.moveTo(pts[i][0], pts[i][1] + yOff);
      else c.lineTo(pts[i][0], pts[i][1] + yOff);
    }
    c.stroke();
  }
  c.restore();

  // Foreground ghost-cel tail-tip speed silhouettes streaking horizontally across the camera!
  if (ribbon.ghosts && ribbon.ghosts.length) {
    c.save();
    ribbon.ghosts.forEach((g, idx) => {
      const ga = life * (0.22 + idx * 0.14);
      const zScale = 1.0 + clamp(g.z || 0.3, -0.4, 1.0) * 0.35;
      c.strokeStyle = `rgba(116, 108, 76, ${ga.toFixed(3)})`;
      c.lineWidth = (9 - idx * 1.6) * zScale * sc;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(g.a[0], g.a[1]);
      c.lineTo(g.b[0], g.b[1]);
      c.stroke();
    });
    c.restore();
  }

  // Right-side horizontal impact star flash + horizontal wind-shatter burst!
  if (ribbon.apex && life > 0.30) {
    const [ax, ay] = ribbon.apex;
    const fl = (life - 0.30) / 0.70;
    drawSakugaSplinter(c, ax, ay, fl, 1.20 * sc, -0.10, 1.25, 18, 83);
    c.save();
    c.globalAlpha = fl * 0.96;
    c.fillStyle = '#fff9e6';
    const rL = 26 * fl * sc, rS = 3.8 * fl * sc;
    c.beginPath();
    c.moveTo(ax - rL, ay); c.lineTo(ax - rS, ay - rS); c.lineTo(ax, ay - rL * 0.85);
    c.lineTo(ax + rS, ay - rS); c.lineTo(ax + rL, ay); c.lineTo(ax + rS, ay + rS);
    c.lineTo(ax, ay + rL * 0.85); c.lineTo(ax - rS, ay + rS);
    c.closePath(); c.fill();
    c.restore();
  }
}

export function drawTrexPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  drawTrexBreathFX(c, rig, landmarks, showFx);
  if (rig.tailRibbon) drawOhtaniTailRibbon(c, rig.tailRibbon);
  if (rig.roarWave) drawInfrasonicRoarBlast(c, rig.roarWave, landmarks, rig);

  // 12,800 PSI jaw clamp bone-shatter sakuga burst + sharp impact crunch flash right at clenched teeth!
  if (rig.biteSnap > 0.10 && landmarks && landmarks.mouth) {
    const s = clamp(rig.biteSnap, 0, 1);
    const [mx, my] = landmarks.mouth;
    const bx = mx + (rig.facing || 1) * 5;
    drawSakugaSplinter(c, bx, my, s, 1.08, rig.facing > 0 ? 0 : PI, 1.25, 18, 47);
    if (s > 0.45) {
      const fl = (s - 0.45) / 0.55;
      c.save();
      c.globalAlpha = fl * 0.92;
      c.fillStyle = '#fff9e4';
      const rL = 16 * fl, rS = 2.6 * fl;
      c.beginPath();
      c.moveTo(bx - rL, my); c.lineTo(bx - rS, my - rS); c.lineTo(bx, my - rL);
      c.lineTo(bx + rS, my - rS); c.lineTo(bx + rL, my); c.lineTo(bx + rS, my + rS);
      c.lineTo(bx, my + rL); c.lineTo(bx - rS, my + rS);
      c.closePath(); c.fill();
      c.restore();
    }
  }

  // Dust & scale grit scatter during counter thrash / heavy blow recoil
  if (rig.scaleBounce > 0.08) {
    const b = clamp(rig.scaleBounce, 0, 1);
    const t = 1 - b;
    const ox = rig.chest[0], oy = rig.chest[1] - 4;
    c.save();
    for (let i = 0; i < 14; i++) {
      const ang = -2.2 + (i / 13) * 3.4;
      const dist = 8 + t * (24 + hash(i * 19) * 32);
      const fx = ox + cos(ang) * dist;
      const fy = oy + sin(ang) * dist + 18 * t * t;
      drawBasaltRock(c, fx, fy, 1.6 + hash(i * 7) * 1.8, ang + t * 5, b * 0.88);
    }
    c.restore();
  }

  // Seismic 9-ton talon stomp earth shatter + wide shock dust billows + tumbling volcanic stones!
  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.0;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawVolcanicCrack(c, ox - 5, oy + 0.5, -1, 42 * sc, 17, life);
    drawVolcanicCrack(c, ox + 5, oy + 0.5, +1, 46 * sc, 29, life);
    const spread = (16 + t * 44) * sc;
    drawSeismicDustBillow(c, ox - spread * 0.76, oy - 1, (9.5 + t * 7.5) * sc, life, 11);
    drawSeismicDustBillow(c, ox + spread * 0.76, oy - 1, (9.5 + t * 7.5) * sc, life, 23);

    // Punchy radial volcanic basalt rock burst on heavy stomps!
    const rockCount = round(8 + sc * 6);
    for (let i = 0; i < rockCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const vx = side * (18 + hash(i * 31) * 44) * sc;
      const vy = -(30 + hash(i * 17) * 38) * sc;
      const rx = ox + vx * t;
      const ry = min(GROUND_Y - 1, oy - 2 + vy * t + 64 * t * t * sc);
      drawBasaltRock(c, rx, ry, (2.3 + hash(i * 13) * 2.8) * sc, t * 8 * side, life * 0.96);
    }
    if (sc >= 1.2 && life > 0.45) {
      drawSakugaSplinter(c, ox, oy - 4, (life - 0.45) / 0.55, 0.85 * sc, -PI * 0.5, 1.35, 12, 61);
    }
    c.restore();
  }

  // Phase 2: Heavy 9-ton basalt talon skid braking dust & pebbles (17 charge_basalt_brake / 29 ivory_tusk_brace_tank!)
  if (rig.skidDust > 0.05) {
    const sd = clamp(rig.skidDust, 0, 1);
    const phase = (rig.breathPhase || 0) * 2.2;
    c.save();
    for (const foot of [rig.nearLeg.foot, rig.farLeg.foot]) {
      drawSeismicDustBillow(c, foot[0] + rig.facing * 12, GROUND_Y - 1, 9 + sd * 6, sd * 0.88, round(foot[0]));
      for (let i = 0; i < 6; i++) {
        const u = ((phase + i * 0.21) % 1 + 1) % 1;
        const rx = foot[0] + rig.facing * (6 + u * (24 + hash(i * 17) * 22));
        const ry = GROUND_Y - 2 - sin(u * PI) * (10 + hash(i * 11) * 14);
        drawBasaltRock(c, rx, ry, 1.6 + hash(i * 7) * 1.6, u * 6, (1 - u) * sd * 0.9);
      }
    }
    c.restore();
  }

  // Phase 2: Hell Creek water splash arcs & exterior-only monsoon body-shake droplets (Invariant #14: ZERO dots inside face/body!)
  if (rig.waterSplash > 0.05) {
    const ws = clamp(rig.waterSplash, 0, 1);
    const phase = (rig.breathPhase || 0) * 1.8;
    const isShake = rig.waterLevel < 6; // High monsoon shake vs river wading splash
    c.save();
    if (isShake) {
      // Strictly OUTSIDE body/head/tail perimeter silhouette in continuous parabolic trajectories!
      const anchors = [
        [rig.pelvis[0] - 24, rig.pelvis[1] - 28, -2.35],
        [rig.midBack[0],     rig.midBack[1] - 32, -1.75],
        [rig.chest[0] + 10,  rig.chest[1] - 30, -1.25],
        [rig.headSocket[0] + 18, rig.headSocket[1] - 24, -0.70],
        [rig.tail[2][0],     rig.tail[2][1] - 18, -2.55],
      ];
      for (let a = 0; a < anchors.length; a++) {
        const [ox, oy, baseAng] = anchors[a];
        for (let k = 0; k < 5; k++) {
          const u = ((phase + a * 0.19 + k * 0.21) % 1 + 1) % 1;
          const ang = baseAng + (hash(a * 13 + k * 7) - 0.5) * 0.72;
          const dist = 10 + u * (28 + hash(a * 17 + k) * 26);
          const dx = ox + cos(ang) * dist;
          const dy = oy + sin(ang) * dist + u * u * 28;
          if (dy < GROUND_Y - 2) {
            const al = (1 - u) * ws * 0.90;
            // Crisp exterior parabolic water streak + droplet pixel (100% OUTSIDE silhouette!)
            c.strokeStyle = k % 2 === 0 ? `rgba(226, 248, 250, ${al.toFixed(3)})` : `rgba(154, 218, 224, ${al.toFixed(3)})`;
            c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(dx, dy);
            c.lineTo(dx - cos(ang) * 4.5, dy - sin(ang) * 4.5 - u * 3);
            c.stroke();
            c.fillStyle = `rgba(244, 254, 255, ${(al * 0.95).toFixed(3)})`;
            c.fillRect(round(dx), round(dy), 2, 2);
          }
        }
      }
    } else {
      // Riverbank wading / swimming sunlit turquoise-foam splash arcs erupting at water surface!
      const wy = GROUND_Y - rig.waterLevel;
      for (const foot of [rig.nearLeg.foot, rig.farLeg.foot]) {
        const ox = foot[0];
        for (let i = 0; i < 8; i++) {
          const u = ((phase + i * 0.17) % 1 + 1) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          const sx = ox + side * (5 + u * (16 + hash(i * 19) * 18));
          const sy = wy - sin(u * PI) * (10 + hash(i * 11) * 18) * ws;
          const al = (1 - u) * ws * 0.85;
          c.fillStyle = i % 3 === 0 ? `rgba(244, 252, 244, ${al.toFixed(3)})` : `rgba(154, 218, 208, ${al.toFixed(3)})`;
          c.fillRect(round(sx), round(sy), i % 3 === 0 ? 3 : 2, 2);
        }
      }
    }
    c.restore();
  }
}
