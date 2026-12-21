// African Spotted Hyena (S+ Rank · 72 kg) 16-Bit Savanna Waterhole Crossing, Splash & Body-Shake Spray Renderer
// Powers Phase 2 water motions: 20 waterhole_swim · 21 mud_water_shake · 22 marsh_ambush_lunge!
// Strictly enforces Invariant #14: exterior parabolic centrifugal droplets ONLY (ZERO interior flickering lines, ZERO soap bubbles!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './hyena-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(226, 208, 178, ') {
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
  c.fillStyle = `rgba(182, 162, 134, ${(alpha * 0.84).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(246, 236, 214, ${(alpha * 0.86).toFixed(3)})`;
  c.fill();
}

export function drawHyenaWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#5a564c');
  g.addColorStop(0.28, '#403d37');
  g.addColorStop(0.68, '#282624');
  g.addColorStop(1.00, '#161516');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  for (let i = 0; i < 30; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.2)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 40);
    const rw = 10 + floor(hash(i * 23) * 24);
    c.fillStyle = i % 3 === 0 ? 'rgba(232, 206, 168, 0.38)' : 'rgba(154, 146, 134, 0.32)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

export function drawHyenaWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    fgG.addColorStop(0.00, 'rgba(98, 92, 80, 0.56)');
    fgG.addColorStop(0.30, 'rgba(64, 58, 50, 0.74)');
    fgG.addColorStop(0.72, 'rgba(38, 34, 30, 0.88)');
    fgG.addColorStop(1.00, 'rgba(20, 18, 18, 0.95)');
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    c.fillStyle = 'rgba(16, 14, 12, 0.42)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 12, 64, 10, 0, 0, PI * 2);
    c.fill();

    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.068 + f * 0.17 + scrollX * 0.08) * 1.2;
      const near = abs(x - cx) < 82;
      c.fillStyle = near ? 'rgba(244, 232, 204, 0.82)' : 'rgba(192, 178, 152, 0.46)';
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    const wakeAmp = w.wake ?? 0.5;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.05 + k / 3) % 1);
        const rx = 34 + p * 72;
        const a = (1 - p) * 0.44 * wakeAmp;
        c.strokeStyle = `rgba(240, 226, 198, ${a.toFixed(3)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(cx - p * 16, wy + 3 + p * 5, rx, 3.8 + p * 4.2, 0, 0, PI * 2);
        c.stroke();
      }
    }

    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.shoulder ? rig.shoulder[0] : cx + 34) + 16;
      drawWaveCrown(c, bowX, wy + 1, 34, 9.0 * bw, f * 3 + 7, 0.72 * bw, 'rgba(202, 186, 158, ');
      drawWaveCrown(c, bowX + 4, wy + 1, 22, 6.4 * bw, f * 5 + 13, 0.86 * bw, 'rgba(246, 238, 220, ');
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.12 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 22 * t;
        const dy = wy - sin(t * PI) * (8 + hash(i * 11) * 7) * bw;
        c.fillStyle = `rgba(246, 240, 224, ${((1 - t) * 0.86).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    if (showFx && w.splashBurst > 0.05) {
      const sb = w.splashBurst;
      const sx = w.splashX ?? (cx + 18);
      drawWaveCrown(c, sx, wy + 2, 76 * (0.65 + sb * 0.45), 24 * sb, f * 7 + 19, 0.80 * sb, 'rgba(196, 178, 150, ');
      drawWaveCrown(c, sx + 5, wy + 2, 54 * (0.6 + sb * 0.4), 17 * sb, f * 11 + 29, 0.90 * sb, 'rgba(248, 240, 222, ');
      for (let i = 0; i < 6; i++) {
        const ang = -PI * 0.86 + (i / 5) * PI * 0.72;
        drawWaterJet(c, sx + (i - 2.5) * 8, wy - 2, ang, (14 + hash(i * 13 + f) * 16) * sb, 2.4 * sb, 0.82 * sb);
      }
    }
  }

  // INVARIANT #14: STRICTLY EXTERIOR parabolic centrifugal water/mud droplets on body shake!
  if (showFx && w.shakeSpray > 0.05) {
    const sp = w.shakeSpray;
    const sh = rig.shoulder || [cx + 34, GROUND_Y - 76];
    const pe = rig.pelvis || [cx - 34, GROUND_Y - 62];
    const hd = rig.headSocket || [cx + 52, GROUND_Y - 88];
    const emitters = [
      [hd[0] + 10, hd[1] - 18, -0.55],
      [sh[0] + 4,  sh[1] - 22, -1.45],
      [pe[0] - 8,  pe[1] - 18, -2.35],
    ];
    for (let e = 0; e < emitters.length; e++) {
      const [ex, ey, baseAng] = emitters[e];
      for (let i = 0; i < 6; i++) {
        const age = ((f * 0.095 + e * 0.27 + i / 6) % 1);
        const ang = baseAng + (hash(e * 31 + i * 17) - 0.5) * 1.1;
        const speed = 18 + hash(e * 19 + i * 23) * 26;
        const px = ex + cos(ang) * speed * age;
        const py = ey + sin(ang) * speed * age + age * age * 30;
        if (py > GROUND_Y - 2) continue;
        const a = sin(age * PI) * sp * 0.85;
        c.fillStyle = i % 2 === 0
          ? `rgba(246, 238, 220, ${a.toFixed(3)})`
          : `rgba(176, 158, 132, ${(a * 0.85).toFixed(3)})`;
        c.fillRect(round(px), round(py), 2, 2);
      }
    }
  }
  c.restore();
}
