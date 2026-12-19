// Kodiak Grizzly Bear (XX Rank · 600 kg) 16-Bit Alaskan Salmon-River Water & Splash Renderer
// Powers 16 river_wade · 17 salmon_pounce · 18 wet_shake · 19 river_charge!
// Uses crisp jagged wave crowns, asymmetric tapered spray jets & parabolic droplets (zero soap-bubble necklaces!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix } from './kodiak-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Jagged asymmetrical rushing-water crown sheet
function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(224, 240, 246, ') {
  if (alpha < 0.04 || peakH < 1.5) return;
  const pts = 11;
  c.beginPath();
  c.moveTo(cx - spanW * 0.52, wy + 2);
  for (let i = 0; i <= pts; i++) {
    const t = i / pts;
    const x = cx + (t - 0.5) * spanW;
    const env = pow(sin(t * PI), 0.72);
    const spike = (i % 2 === 1) ? (0.76 + hash(seed + i * 13) * 0.48) : (0.28 + hash(seed + i * 7) * 0.24);
    const y = wy - peakH * env * spike;
    c.lineTo(x, y);
  }
  c.lineTo(cx + spanW * 0.52, wy + 2);
  c.closePath();
  c.fillStyle = `${tint}${alpha.toFixed(3)})`;
  c.fill();
}

// Asymmetric tapered upward water spray jet
function drawWaterJet(c, ox, oy, ang, len, baseW, alpha) {
  if (alpha < 0.04 || len < 3) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const tx = ox + dx * len, ty = oy + dy * len;
  const mx = ox + dx * len * 0.46 + nx * 1.4, my = oy + dy * len * 0.46 + ny * 1.4;
  c.beginPath();
  c.moveTo(ox - nx * baseW, oy - ny * baseW);
  c.quadraticCurveTo(mx - nx * baseW * 0.42, my - ny * baseW * 0.42, tx, ty);
  c.quadraticCurveTo(mx + nx * baseW * 0.42, my + ny * baseW * 0.42, ox + nx * baseW, oy + ny * baseW);
  c.closePath();
  c.fillStyle = `rgba(210, 234, 242, ${(alpha * 0.85).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(246, 252, 255, ${(alpha * 0.78).toFixed(3)})`;
  c.fill();
}

// Back layer of rushing cold Alaskan river behind the bear
export function drawKodiakWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 24);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#3a7180');
  g.addColorStop(0.35, '#275361');
  g.addColorStop(0.75, '#193944');
  g.addColorStop(1.00, '#10242c');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Rushing cold river current streaks
  for (let i = 0; i < 28; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.4)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 34);
    const rw = 10 + floor(hash(i * 23) * 26);
    c.fillStyle = i % 3 === 0 ? 'rgba(218, 238, 244, 0.36)' : 'rgba(116, 170, 184, 0.34)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

// Translucent foreground Alaskan stream surface + meniscus foam + pounce/charge water curtains!
export function drawKodiakWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 24);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  // Translucent foreground water body covering submerged legs
  const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  fgG.addColorStop(0.00, 'rgba(66, 118, 132, 0.56)');
  fgG.addColorStop(0.28, 'rgba(42, 86, 100, 0.72)');
  fgG.addColorStop(0.70, 'rgba(24, 56, 68, 0.84)');
  fgG.addColorStop(1.00, 'rgba(14, 34, 42, 0.92)');
  c.fillStyle = fgG;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Dark submerged bear mass shadow beneath waterline
  c.fillStyle = 'rgba(12, 26, 32, 0.42)';
  c.beginPath();
  c.ellipse(cx + 4, wy + 12, 74, 11, 0, 0, PI * 2);
  c.fill();

  // Crisp undulating meniscus waterline & whitewater rapids foam around bear legs
  for (let x = 0; x < LOGICAL_W; x += 4) {
    const wave = sin(x * 0.065 + f * 0.16 + scrollX * 0.08) * 1.2;
    const dist = abs(x - cx);
    const nearBear = dist < 86;
    c.fillStyle = nearBear ? 'rgba(232, 246, 250, 0.78)' : 'rgba(176, 214, 224, 0.48)';
    c.fillRect(x, round(wy + wave), 4, nearBear ? 2 : 1);
  }

  // Wake ripples radiating around wading/charging bear
  const wakeAmp = w.wake ?? 0.5;
  if (wakeAmp > 0.05) {
    for (let k = 0; k < 3; k++) {
      const p = ((f * 0.045 + k / 3) % 1);
      const rx = 34 + p * 74;
      const a = (1 - p) * 0.45 * wakeAmp;
      c.strokeStyle = `rgba(220, 242, 248, ${a.toFixed(3)})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(cx + 8, wy + 4 + p * 5, rx, 3.2 + p * 2.5, 0, 0, PI * 2);
      c.stroke();
    }
  }

  // Explosive splash burst (for 17 salmon_pounce & 19 river_charge!)
  if (showFx && w.splash && w.splash.life > 0.03) {
    const sp = w.splash;
    const life = clamp(sp.life, 0, 1);
    const t = 1 - life;
    const sc = sp.scale || 1.0;
    const sx = sp.x ?? (cx + 44);

    drawWaveCrown(c, sx, wy + 1, (54 + t * 44) * sc, (18 + sin(t * PI) * 20) * sc, 13, life * 0.85, 'rgba(174, 214, 226, ');
    drawWaveCrown(c, sx, wy + 1, (42 + t * 32) * sc, (14 + sin(t * PI) * 16) * sc, 29, life * 0.92, 'rgba(240, 250, 254, ');

    for (let i = 0; i < 6; i++) {
      const side = (i % 2 === 0 ? 1 : -1);
      const ang = -PI * 0.5 + side * (0.18 + floor(i / 2) * 0.24) + (hash(i * 17) - 0.5) * 0.1;
      const jLen = (18 + hash(i * 11) * 28) * sin(clamp(t * 1.25) * PI) * sc;
      drawWaterJet(c, sx + side * (6 + i * 3), wy, ang, jLen, (3.2 - floor(i / 2) * 0.5) * sc, life);
    }

    for (let i = 0; i < 16; i++) {
      const side = (i % 2 === 0 ? 1 : -1);
      const vx = side * (14 + hash(i * 13 + 5) * 46) * sc;
      const vy = -(26 + hash(i * 23 + 1) * 48) * sc;
      const px = sx + vx * t;
      const py = wy - 2 + vy * t + 108 * t * t;
      if (py <= wy + 12) {
        c.fillStyle = i % 3 === 0 ? `rgba(255, 255, 255, ${(life * 0.92).toFixed(3)})` : `rgba(194, 228, 240, ${(life * 0.85).toFixed(3)})`;
        c.fillRect(round(px), round(py), i % 4 === 0 ? 2 : 1.5, i % 4 === 0 ? 2 : 1.5);
      }
    }
  }
  c.restore();
}

// Centrifugal water spray droplets flying off shaking shaggy fur (for 18 wet_shake!)
export function drawFurShakeSpray(c, rig, showFx) {
  if (!showFx || !rig.furShake || rig.furShake < 0.08) return;
  const amp = clamp(rig.furShake, 0, 1);
  const f = rig.f || 0;
  const [px, py] = rig.pelvis;
  const [sx, sy] = rig.shoulder;
  const [hx, hy] = rig.headSocket;

  c.save();
  const anchors = [
    [hx + 8, hy - 6], [sx, sy - 24], [(px + sx) * 0.5, (py + sy) * 0.5 - 18], [px - 6, py - 14],
  ];
  for (let a = 0; a < anchors.length; a++) {
    const [ox, oy] = anchors[a];
    for (let k = 0; k < 7; k++) {
      const cyc = ((f * 0.085 + a * 0.23 + k * 0.143) % 1);
      const ang = -PI * 0.92 + hash(a * 31 + k * 13) * PI * 0.84;
      const dist = (10 + hash(a * 17 + k * 7) * 34) * cyc;
      const dx = ox + cos(ang) * dist;
      const dy = oy + sin(ang) * dist + 28 * cyc * cyc;
      const al = sin(cyc * PI) * amp * 0.92;
      if (al < 0.08) continue;
      c.fillStyle = k % 2 === 0 ? `rgba(244, 252, 255, ${al.toFixed(3)})` : `rgba(182, 222, 236, ${al.toFixed(3)})`;
      c.fillRect(round(dx), round(dy), k % 3 === 0 ? 2 : 1.2, 1.5);
    }
  }
  c.restore();
}
