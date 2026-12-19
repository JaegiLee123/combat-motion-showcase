// Siberian (Amur) Tiger (X+ Rank · 270 kg) 16-Bit Icy Amur River Water, Snow-Spray & Fur-Shake Renderer
// Powers Phase 2 water/taiga motions: 20 river_swim · 21 snow_shake · 22 ice_splash_lunge!
// Pure crisp jagged wave crowns, tapered upward water jets & centrifugal spray droplets (ZERO cartoon soap bubbles!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './tiger-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(224, 240, 248, ') {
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
  c.fillStyle = `rgba(202, 230, 242, ${(alpha * 0.85).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(248, 253, 255, ${(alpha * 0.80).toFixed(3)})`;
  c.fill();
}

// Cold Amur River backdrop behind swimming/splashing tiger
export function drawTigerWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 36);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#36697d');
  g.addColorStop(0.32, '#234c5e');
  g.addColorStop(0.72, '#163442');
  g.addColorStop(1.00, '#0d202b');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  for (let i = 0; i < 30; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.3)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 42);
    const rw = 10 + floor(hash(i * 23) * 26);
    c.fillStyle = i % 3 === 0 ? 'rgba(222, 242, 250, 0.38)' : 'rgba(112, 168, 188, 0.34)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

// Translucent foreground Amur river surface + floating ice floes + swimming wake + explosive splash curtains!
export function drawTigerWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 36);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  fgG.addColorStop(0.00, 'rgba(62, 114, 134, 0.56)');
  fgG.addColorStop(0.28, 'rgba(38, 82, 102, 0.72)');
  fgG.addColorStop(0.70, 'rgba(22, 52, 68, 0.86)');
  fgG.addColorStop(1.00, 'rgba(12, 30, 42, 0.94)');
  c.fillStyle = fgG;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Submerged body shadow beneath icy waterline
  c.fillStyle = 'rgba(10, 22, 30, 0.42)';
  c.beginPath();
  c.ellipse(cx + 2, wy + 13, 76, 12, 0, 0, PI * 2);
  c.fill();

  // Undulating meniscus foam around swimming tiger
  for (let x = 0; x < LOGICAL_W; x += 4) {
    const wave = sin(x * 0.068 + f * 0.17 + scrollX * 0.08) * 1.2;
    const near = abs(x - cx) < 92;
    c.fillStyle = near ? 'rgba(236, 248, 255, 0.80)' : 'rgba(176, 214, 228, 0.48)';
    c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
  }

  // Wake ripples radiating around tiger
  const wakeAmp = w.wake ?? 0.5;
  if (wakeAmp > 0.05) {
    for (let k = 0; k < 3; k++) {
      const p = ((f * 0.048 + k / 3) % 1);
      const rx = 38 + p * 78;
      const a = (1 - p) * 0.46 * wakeAmp;
      c.strokeStyle = `rgba(222, 244, 252, ${a.toFixed(3)})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(cx + 10, wy + 4 + p * 6, rx, 3.2 + p * 2.5, 0, 0, PI * 2);
      c.stroke();
    }
  }

  // Explosive water/ice splash burst (for 22 ice_splash_lunge & 20 river_swim strokes!)
  if (showFx && w.splash && w.splash.life > 0.03) {
    const sp = w.splash;
    const life = clamp(sp.life, 0, 1);
    const t = 1 - life;
    const sc = sp.scale || 1.0;
    const sx = sp.x ?? (cx + 46);

    drawWaveCrown(c, sx, wy + 1, (54 + t * 44) * sc, (18 + sin(t * PI) * 20) * sc, 13, life * 0.85, 'rgba(174, 214, 230, ');
    drawWaveCrown(c, sx, wy + 1, (42 + t * 32) * sc, (14 + sin(t * PI) * 16) * sc, 29, life * 0.92, 'rgba(244, 252, 255, ');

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
        c.fillStyle = i % 3 === 0 ? `rgba(255, 255, 255, ${(life * 0.92).toFixed(3)})` : `rgba(196, 232, 246, ${(life * 0.85).toFixed(3)})`;
        c.fillRect(round(px), round(py), i % 4 === 0 ? 2 : 1.5, i % 4 === 0 ? 2 : 1.5);
      }
    }
  }
  c.restore();
}

// Centrifugal water & snow-powder droplets flying off shaking winter tiger fur (for 21 snow_shake!)
export function drawTigerShakeSpray(c, rig, showFx) {
  if (!showFx || !rig.furShake || rig.furShake < 0.08) return;
  const amp = clamp(rig.furShake, 0, 1);
  const f = rig.f || 0;
  const [px, py] = rig.pelvis;
  const [sx, sy] = rig.shoulder;
  const [hx, hy] = rig.headSocket;

  c.save();
  const anchors = [
    [hx + 12, hy - 8], [hx + 16, hy + 12], [sx, sy - 22], [(px + sx) * 0.5, (py + sy) * 0.5 - 18], [px - 6, py - 14],
  ];
  for (let a = 0; a < anchors.length; a++) {
    const [ox, oy] = anchors[a];
    for (let k = 0; k < 12; k++) {
      const cyc = ((f * 0.088 + a * 0.21 + k * 0.087) % 1);
      const ang = -PI * 0.98 + hash(a * 31 + k * 13) * PI * 1.15;
      const dist = (12 + hash(a * 17 + k * 7) * 52) * cyc;
      const dx = ox + cos(ang) * dist;
      const dy = oy + sin(ang) * dist + 22 * cyc * cyc;
      const al = sin(cyc * PI) * amp * 0.96;
      if (al < 0.08) continue;
      if (k % 3 === 0) {
        c.strokeStyle = `rgba(250, 254, 255, ${al.toFixed(3)})`;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(dx, dy);
        c.lineTo(dx - cos(ang) * 7.2, dy - sin(ang) * 7.2);
        c.stroke();
      } else {
        c.fillStyle = k % 2 === 0 ? `rgba(252, 254, 255, ${al.toFixed(3)})` : `rgba(176, 224, 246, ${al.toFixed(3)})`;
        c.fillRect(round(dx), round(dy), k % 4 === 0 ? 2.6 : 1.8, 2.0);
      }
    }
  }
  c.restore();
}
