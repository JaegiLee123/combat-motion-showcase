// Kodiak Grizzly Bear (XX Rank · 600 kg) Pure Physical 16-Bit Sakuga Action FX
// Modeled directly on silver-fx.js physical grammar:
//   - ZERO PowerPoint horizontal speed bars, ZERO 8-point clip-art starbursts, ZERO Wi-Fi `)))` arcs!
//   - Organic asymmetric ink (#1c1411) + ivory (#fff7e0) tapered splinters & shattered collision shards
//   - 4-blade curved ivory claw trails (no cartoon stars)
//   - Branching riverbank earth cracks, 3-tone billowing dust plumes, flying soil clods & pine needles
//   - Crisp 16-bit Bayer 4x4 Alaskan cold-air nostril breath, roar blast vapor & centrifugal wet spray

import { GROUND_Y, clamp, mix } from './kodiak-rig.js?v=20261219_224021_gemini';
import { drawKodiakBreathFX } from './kodiak-breath.js?v=20261219_224021_gemini';
import { drawFurShakeSpray } from './kodiak-water.js?v=20261219_224021_gemini';

const { sin, cos, PI, hypot, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Organic asymmetric razor-tapered sakuga shard (direct equivalent of silver-fx.js slash())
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

// Organic asymmetric tapered crescent used ONLY for curved claw arcs (never Wi-Fi `)))` stacks!)
function drawTaperedRibbon(c, cx, cy, r, a0, a1, maxThick, fill) {
  const steps = 16;
  const outer = [];
  const inner = [];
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

// Organic ink + warm-ivory shattered impact splinters (silver-fx.js splinter() grammar — ZERO cartoon stars!)
function drawSakugaSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 16, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalAlpha = pow(a, 1.15);

  // Shattered broken-ring air-fracture shards (irregular angles & lengths — never smooth Wi-Fi arcs!)
  const arcCount = Math.max(4, round(count * 0.38));
  for (let i = 0; i < arcCount; i++) {
    const span = (hash(seed + i * 17) * 2 - 1) * coneHalf;
    const ang = dirBias + span;
    const r = (5 + (1 - pow(1 - u, 3)) * (26 + hash(seed + i * 29) * 22)) * scale;
    const len = (0.14 + hash(seed + i * 13) * 0.24);
    const col = i % 3 === 0 ? '#1c1411' : (i % 3 === 1 ? '#d9a45b' : '#fff8e2');
    drawTaperedRibbon(c, ox, oy, r, ang - len * 0.5, ang + len * 0.5, (1.4 + hash(seed + i * 7) * 1.4) * a * scale, col);
  }

  // Ballistic ink + bone-ivory physical micro-splinters with gravity arc
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.35 + hash(seed + j * 19 + 7) * 0.85;
    const dist = (6 + 44 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 16 * scale;
    const tailLen = (4 + hash(seed + j * 23) * 9) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 3;
    const col = j % 3 === 0 ? '#1c1411' : (j % 3 === 1 ? '#f5dca4' : '#fffdf0');
    drawSakugaShard(c, [px, py], [qx, qy], (0.7 + hash(seed + j * 11) * 1.3) * a * scale, col);
  }
  c.restore();
}

function drawEarthCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 4; s++) {
    x += dir * (len / 4) * (0.78 + hash(seed + s * 7) * 0.44);
    y += (hash(seed + s * 13) - 0.34) * 2.5;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(26, 20, 16, ${(alpha * 0.85).toFixed(3)})`;
  c.lineWidth = 1.65;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(176, 152, 118, ${(alpha * 0.45).toFixed(3)})`;
  c.lineWidth = 0.85;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

function drawDustBillow(c, x, y, r, life, seed) {
  const t = 1 - life;
  const a = clamp(life * 0.80, 0, 0.82);
  if (a < 0.03) return;
  const puffs = [
    [-r * 0.44, -r * 0.14, r * 0.72],
    [ r * 0.36, -r * 0.24, r * 0.82],
    [ 0,        -r * 0.48, r * 0.78],
  ];
  for (const [ox, oy, pr] of puffs) {
    const px = x + ox + (hash(seed + ox) - 0.5) * 2;
    const py = y + oy - t * 3.2;
    c.fillStyle = `rgba(74, 62, 48, ${(a * 0.56).toFixed(3)})`;
    c.beginPath(); c.arc(px, py + pr * 0.20, pr, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(148, 130, 102, ${(a * 0.76).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, pr * 0.88, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(218, 202, 168, ${(a * 0.60).toFixed(3)})`;
    c.beginPath(); c.arc(px + pr * 0.18, py - pr * 0.22, pr * 0.54, 0, PI * 2); c.fill();
  }
}

function drawSoilClod(c, x, y, sz, rot, alpha, isPine = false) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (isPine) {
    c.fillStyle = `rgba(54, 92, 58, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 1.4, 0);
    c.quadraticCurveTo(0, -sz * 0.5, sz * 1.4, -sz * 0.2);
    c.quadraticCurveTo(0, sz * 0.3, -sz * 1.4, 0);
    c.fill();
  } else {
    c.fillStyle = `rgba(48, 36, 26, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz, -sz * 0.3); c.lineTo(sz * 0.2, -sz); c.lineTo(sz, -sz * 0.1);
    c.lineTo(sz * 0.5, sz * 0.9); c.lineTo(-sz * 0.7, sz * 0.7);
    c.closePath(); c.fill();
    c.fillStyle = `rgba(146, 122, 92, ${(alpha * 0.8).toFixed(3)})`;
    c.beginPath();
    c.moveTo(-sz * 0.6, -sz * 0.2); c.lineTo(sz * 0.2, -sz * 0.8); c.lineTo(sz * 0.7, -sz * 0.1);
    c.closePath(); c.fill();
  }
  c.restore();
}

// 10cm 4-Blade Physical Claw Slash Trail (curved tapered ivory trails + ink splinters, ZERO cartoon stars!)
function drawClawSlash(c, slash) {
  const life = clamp(slash.life, 0, 1);
  if (life < 0.03) return;
  const sc = slash.scale || 1.0;
  const progress = 1 - life;
  const cx = slash.x;
  const cy = slash.y;
  const baseAng = slash.ang ?? -0.15;
  const flipArc = slash.flip ? -1 : 1;

  c.save();
  const radii = [54 * sc, 62 * sc, 70 * sc, 78 * sc];
  for (let i = 0; i < radii.length; i++) {
    const r = radii[i];
    const spread = 0.075 * (i - 1.5);
    const a0 = baseAng - 0.88 * flipArc + progress * 0.36 * flipArc + spread;
    const a1 = baseAng + 0.82 * flipArc + progress * 0.14 * flipArc + spread;
    const sA = a0 < a1 ? a0 : a1;
    const eA = a0 < a1 ? a1 : a0;
    // Ink backing + razor pale-ivory 10cm claw arc
    drawTaperedRibbon(c, cx, cy, r - 0.8, sA, eA, (3.2 - i * 0.18) * life, `rgba(28, 20, 17, ${(life * 0.42).toFixed(3)})`);
    drawTaperedRibbon(c, cx, cy, r + 0.8, sA + 0.10, eA - 0.04, (2.2 - i * 0.12) * life, `rgba(255, 250, 236, ${(life * 0.90).toFixed(3)})`);
  }

  if (life > 0.42) {
    const tipAng = baseAng + 0.46 * flipArc;
    const tx = cx + cos(tipAng) * 66 * sc;
    const ty = cy + sin(tipAng) * 66 * sc;
    drawSakugaSplinter(c, tx, ty, (life - 0.35) / 0.65, 0.58 * sc, tipAng, 0.85, 8, 73);
  }
  c.restore();
}

// Realistic 16-Bit Roar Breath & Saliva Mist Jet — locked directly to live roaring jaws (ZERO Wi-Fi parentheses!)
function drawRoarBlast(c, wave, landmarks, rig) {
  const life = clamp(wave.life, 0, 1);
  if (life < 0.05) return;
  const sc = wave.scale || 1.0;
  const t = 1 - life;
  const aimAng = (rig && rig.headPitch ? rig.headPitch : 0) - 0.16;
  const ox = landmarks && landmarks.mouth ? (landmarks.mouth[0] + cos(aimAng) * 4) : (wave.x ?? 250);
  const oy = landmarks && landmarks.mouth ? (landmarks.mouth[1] + sin(aimAng) * 4) : (wave.y ?? 110);

  c.save();
  // Flying saliva/mist micro-droplets & tapered cold-air wind shear wisps shooting out of open fangs!
  for (let i = 0; i < 14; i++) {
    const spread = (hash(i * 23 + 5) * 2 - 1) * 0.48;
    const ang = aimAng + spread;
    const speed = 0.55 + hash(i * 17 + 1) * 0.85;
    const dist = (6 + t * 56 * speed) * sc;
    const px = ox + cos(ang) * dist;
    const py = oy + sin(ang) * dist + t * t * 10 * sc;
    const tail = (5 + hash(i * 11) * 9) * life * sc;
    if (i % 3 === 0) {
      // Crisp 1-2px saliva/frost spray speck
      c.fillStyle = `rgba(244, 248, 250, ${(life * 0.80).toFixed(3)})`;
      c.fillRect(round(px), round(py), 1.5, 1.5);
    } else {
      // Organic tapered translucent cold-air blast wisp
      const col = i % 2 === 0
        ? `rgba(232, 242, 246, ${(life * 0.52).toFixed(3)})`
        : `rgba(182, 206, 216, ${(life * 0.36).toFixed(3)})`;
      drawSakugaShard(c, [px, py], [px - cos(ang) * tail, py - sin(ang) * tail], (0.9 + hash(i * 7) * 1.1) * life, col);
    }
  }
  c.restore();
}

export function drawKodiakPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  // 1) Crisp 16-bit Bayer 4x4 Alaskan cold-air nostril & sigh breath
  drawKodiakBreathFX(c, rig, landmarks, showFx);

  // 2) Centrifugal wet-fur water spray (for 18 wet_shake!)
  if (rig.furShake > 0.06) {
    drawFurShakeSpray(c, rig, showFx);
  }

  // 3) 10cm 4-Blade Claw Slash Trail
  if (rig.clawSlash) {
    drawClawSlash(c, rig.clawSlash);
  }

  // 4) Realistic Roar Mist & Saliva Blast (locked strictly to live roaring jaws!)
  if (rig.roarWave) {
    drawRoarBlast(c, rig.roarWave, landmarks, rig);
  }

  // 5) 1,160 PSI Bite Chomp Physical Crunch Splinters (ZERO cartoon stars or Wi-Fi arcs!)
  if (rig.biteSnap > 0.14 && landmarks) {
    const s = clamp(rig.biteSnap, 0, 1);
    const [mx, my] = landmarks.mouth;
    drawSakugaSplinter(c, mx + 6, my - 1, s, 0.70, 0, 1.1, 12, 37);
  }

  // 6) Warning Jaw-Pop Sharp Dry-Snap Micro-Shards (ZERO Wi-Fi arcs!)
  if (rig.jawPop > 0.08 && landmarks) {
    const p = clamp(rig.jawPop, 0, 1);
    const [mx, my] = landmarks.mouth;
    drawSakugaSplinter(c, mx + 5, my - 1, p, 0.48, 0, 0.9, 8, 53);
  }

  // 7) 600kg Makhachev-Bullet Shoulder-Ram Physical Collision Splinters + Turf Spray!
  // ZERO horizontal PPT bars across the bear! ZERO cartoon star! ZERO Wi-Fi arcs!
  // Motion speed comes cleanly from 4-layer silhouette echoes + rear launch dirt blast + shattered physical impact splinters!
  if (rig.shoulderRam > 0.08) {
    const s = clamp(rig.shoulderRam, 0, 1);
    const t = 1 - s;
    const ox = rig.shoulder[0] + 62;
    const oy = rig.shoulder[1] + 6;
    // Asymmetric shattered ink+ivory collision splinters strictly at collision contact point!
    drawSakugaSplinter(c, ox, oy, s, 1.05, 0, 1.15, 18, 91);
    // Physical fur & dry grass/pine flecks blasted outward by 600kg impact!
    c.save();
    for (let i = 0; i < 8; i++) {
      const ang = -0.95 + (i / 7) * 1.9;
      const dist = 12 + t * (28 + hash(i * 19) * 32);
      const px = ox + cos(ang) * dist;
      const py = oy + sin(ang) * dist + 24 * t * t;
      drawSoilClod(c, px, py, 1.3 + hash(i * 13) * 1.1, t * 8 + i, s * 0.9, i % 2 === 0);
    }
    c.restore();
  }

  // 8) Thick-Winter-Coat Impact Absorption: Flying Loose Grizzled Fur Tufts + Micro-Dust (ZERO star sticker!)
  if (rig.furBounce > 0.08) {
    const b = clamp(rig.furBounce, 0, 1);
    const t = 1 - b;
    const ox = rig.shoulder[0] - 8;
    const oy = rig.shoulder[1] + 2;
    c.save();
    drawDustBillow(c, ox - t * 8, oy + 4, (5.5 + t * 4.5), b * 0.65, 67);
    for (let i = 0; i < 11; i++) {
      const ang = -1.45 + (i / 10) * 2.9;
      const dist = 6 + t * (22 + hash(i * 19) * 26);
      const fx = ox + cos(ang) * dist;
      const fy = oy + sin(ang) * dist + 18 * t * t;
      c.strokeStyle = i % 3 === 0
        ? `rgba(181, 136, 94, ${(b * 0.92).toFixed(3)})`
        : (i % 3 === 1 ? `rgba(98, 63, 40, ${(b * 0.88).toFixed(3)})` : `rgba(42, 25, 16, ${(b * 0.80).toFixed(3)})`);
      c.lineWidth = 1.45;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx + cos(ang + 0.55) * 4.8, fy + sin(ang + 0.55) * 4.8);
      c.stroke();
    }
    c.restore();
  }

  // 9) Ground-Digging Flying Turf, Pebbles & Pine Needles (for 15 ground_dig!)
  if (rig.digDebris && rig.digDebris.life > 0.04) {
    const dg = rig.digDebris;
    const life = clamp(dg.life, 0, 1);
    const t = 1 - life;
    const ox = dg.x, oy = dg.y ?? GROUND_Y;
    c.save();
    drawDustBillow(c, ox - 8 - t * 14, oy - 1, 6 + t * 5, life * 0.85, 31);
    for (let i = 0; i < 9; i++) {
      const vx = -(22 + hash(i * 17 + 3) * 44);
      const vy = -(22 + hash(i * 13 + 7) * 34);
      const px = ox + vx * t;
      const py = oy - 3 + vy * t + 78 * t * t;
      if (py <= oy + 4) {
        drawSoilClod(c, px, py, 1.5 + hash(i * 9) * 1.4, -t * 9 + i, life, i % 3 === 0);
      }
    }
    c.restore();
  }

  // 10) 600kg Heavy Landing Stomp Wave (branching earth cracks + billowing dust + flying soil & pine needles)
  if (rig.stompWave && rig.stompWave.life > 0.02) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const t = 1 - life;
    const sc = sw.scale || 1.0;
    const ox = sw.x, oy = sw.y ?? GROUND_Y;

    c.save();
    drawEarthCrack(c, ox - 4, oy + 0.5, -1, 30 * sc, 17, life);
    drawEarthCrack(c, ox + 4, oy + 0.5, +1, 34 * sc, 29, life);
    drawEarthCrack(c, ox - 1, oy + 1.8, -1, 18 * sc, 43, life * 0.8);
    drawEarthCrack(c, ox + 2, oy + 1.8, +1, 20 * sc, 59, life * 0.8);

    const spread = (12 + t * 34) * sc;
    drawDustBillow(c, ox - spread * 0.76, oy - 1, (8 + t * 6) * sc, life, 11);
    drawDustBillow(c, ox + spread * 0.76, oy - 1, (8 + t * 6) * sc, life, 23);

    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (14 + hash(i * 13 + 7) * 38) * sc;
      const vy = -(20 + hash(i * 19 + 3) * 32) * sc;
      const px = ox + vx * t;
      const py = oy - 2 + vy * t + 68 * t * t;
      if (py <= oy + 5) {
        drawSoilClod(c, px, py, (1.5 + hash(i * 7) * 1.4) * sc, t * side * 7 + i, life, i % 3 === 0);
      }
    }
    c.restore();
  }

  // 11) Footfall dust puffs & kicked riverbank soil/pine bits
  if (rig.dust && rig.dust.length) {
    c.save();
    for (let i = 0; i < rig.dust.length; i++) {
      const d = rig.dust[i];
      const life = clamp(d.life, 0, 1);
      if (life < 0.04) continue;
      const sz = d.size || 1.0;
      const t = 1 - life;
      drawDustBillow(c, d.x - t * 6, d.y - 1, (4.8 + t * 3.8) * sz, life, i * 17 + 3);
      for (let k = 0; k < 2; k++) {
        const vx = -(7 + hash(i * 29 + k * 11) * 18) * sz;
        const vy = -(10 + hash(i * 13 + k * 7) * 15) * sz;
        const px = d.x + vx * t;
        const py = d.y - 1 + vy * t + 44 * t * t;
        if (py <= d.y + 3) {
          drawSoilClod(c, px, py, 1.3 * sz, t * 6 + k, life * 0.9, k === 1);
        }
      }
    }
    c.restore();
  }
}
