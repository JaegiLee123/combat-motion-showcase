// Giant Eurasian Wild Boar (X Rank · 250 kg) Mountain Stream Crossing, Mud-Wallow Splash & 3D Shake Spray Renderer
// Strictly enforces Invariant #14: exterior parabolic centrifugal droplets ONLY (ZERO interior flickering lines!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y } from './boar-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(202, 192, 174, ') {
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

function drawWaterJet(c, ox, oy, ang, len, baseW, alpha, muddy = false) {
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
  c.fillStyle = muddy
    ? `rgba(116, 92, 68, ${(alpha * 0.88).toFixed(3)})`
    : `rgba(148, 176, 184, ${(alpha * 0.84).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = muddy
    ? `rgba(186, 158, 126, ${(alpha * 0.84).toFixed(3)})`
    : `rgba(232, 244, 246, ${(alpha * 0.88).toFixed(3)})`;
  c.fill();
}

export function drawBoarWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const muddy = !!w.muddy;
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  if (muddy) {
    g.addColorStop(0.00, '#5a4938');
    g.addColorStop(0.30, '#403326');
    g.addColorStop(0.70, '#292018');
    g.addColorStop(1.00, '#16110d');
  } else {
    g.addColorStop(0.00, '#445e66');
    g.addColorStop(0.30, '#2e444c');
    g.addColorStop(0.70, '#1c2c34');
    g.addColorStop(1.00, '#101a20');
  }
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  for (let i = 0; i < 30; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.2)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 40);
    const rw = 10 + floor(hash(i * 23) * 24);
    c.fillStyle = muddy
      ? (i % 3 === 0 ? 'rgba(196, 168, 134, 0.34)' : 'rgba(128, 104, 80, 0.30)')
      : (i % 3 === 0 ? 'rgba(210, 232, 238, 0.38)' : 'rgba(130, 164, 174, 0.32)');
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

export function drawBoarWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const muddy = !!w.muddy;
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    if (muddy) {
      fgG.addColorStop(0.00, 'rgba(94, 76, 58, 0.60)');
      fgG.addColorStop(0.32, 'rgba(62, 48, 36, 0.78)');
      fgG.addColorStop(0.72, 'rgba(38, 29, 22, 0.90)');
      fgG.addColorStop(1.00, 'rgba(20, 15, 12, 0.96)');
    } else {
      fgG.addColorStop(0.00, 'rgba(72, 102, 112, 0.56)');
      fgG.addColorStop(0.32, 'rgba(46, 70, 78, 0.74)');
      fgG.addColorStop(0.72, 'rgba(26, 42, 50, 0.88)');
      fgG.addColorStop(1.00, 'rgba(14, 24, 30, 0.95)');
    }
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    c.fillStyle = 'rgba(12, 14, 16, 0.42)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 12, 66, 10, 0, 0, PI * 2);
    c.fill();

    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.068 + f * 0.17 + scrollX * 0.08) * 1.2;
      const near = abs(x - cx) < 84;
      c.fillStyle = muddy
        ? (near ? 'rgba(218, 192, 158, 0.76)' : 'rgba(156, 132, 104, 0.44)')
        : (near ? 'rgba(232, 246, 250, 0.84)' : 'rgba(164, 196, 206, 0.46)');
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    const wakeAmp = w.wake ?? 0.5;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.05 + k / 3) % 1);
        const rx = 36 + p * 74;
        const a = (1 - p) * 0.44 * wakeAmp;
        c.strokeStyle = muddy ? `rgba(212, 186, 152, ${a.toFixed(3)})` : `rgba(222, 240, 246, ${a.toFixed(3)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(cx - p * 16, wy + 3 + p * 5, rx, 3.8 + p * 4.2, 0, 0, PI * 2);
        c.stroke();
      }
    }

    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.shoulder ? rig.shoulder[0] : cx + 36) + 18;
      const cMid = muddy ? 'rgba(156, 128, 96, ' : 'rgba(168, 202, 212, ';
      const cTop = muddy ? 'rgba(224, 202, 172, ' : 'rgba(238, 248, 252, ';
      drawWaveCrown(c, bowX, wy + 1, 36, 9.5 * bw, f * 3 + 7, 0.74 * bw, cMid);
      drawWaveCrown(c, bowX + 4, wy + 1, 24, 6.8 * bw, f * 5 + 13, 0.86 * bw, cTop);
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.12 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 22 * t;
        const dy = wy - sin(t * PI) * (8 + hash(i * 11) * 7) * bw;
        c.fillStyle = `${cTop}${((1 - t) * 0.86).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    if (showFx && w.splashBurst > 0.05) {
      const sb = w.splashBurst;
      const sx = w.splashX ?? (cx + 18);
      const cMid = muddy ? 'rgba(136, 108, 78, ' : 'rgba(158, 194, 206, ';
      const cTop = muddy ? 'rgba(218, 194, 162, ' : 'rgba(238, 248, 252, ';
      drawWaveCrown(c, sx, wy + 2, 78 * (0.65 + sb * 0.45), 25 * sb, f * 7 + 19, 0.82 * sb, cMid);
      drawWaveCrown(c, sx + 5, wy + 2, 56 * (0.6 + sb * 0.4), 18 * sb, f * 11 + 29, 0.90 * sb, cTop);
      for (let i = 0; i < 6; i++) {
        const ang = -PI * 0.86 + (i / 5) * PI * 0.72;
        drawWaterJet(c, sx + (i - 2.5) * 8, wy - 2, ang, (14 + hash(i * 13 + f) * 16) * sb, 2.5 * sb, 0.84 * sb, muddy);
      }
    }
  }

  // INVARIANT #14: STRICTLY EXTERIOR parabolic centrifugal mud/water clods & droplets!
  if (showFx && w.shakeSpray > 0.05) {
    const sp = w.shakeSpray;
    const sh = rig.shoulder || [cx + 34, GROUND_Y - 68];
    const pe = rig.pelvis || [cx - 34, GROUND_Y - 58];
    const hd = rig.headSocket || [cx + 50, GROUND_Y - 62];
    const emitters = [
      [hd[0] + 12, hd[1] - 20, -0.55],
      [sh[0] + 4,  sh[1] - 26, -1.45],
      [pe[0] - 8,  pe[1] - 20, -2.35],
    ];
    for (let e = 0; e < emitters.length; e++) {
      const [ex, ey, baseAng] = emitters[e];
      for (let i = 0; i < 7; i++) {
        const age = ((f * 0.095 + e * 0.27 + i / 7) % 1);
        const ang = baseAng + (hash(e * 31 + i * 17) - 0.5) * 1.15;
        const speed = 19 + hash(e * 19 + i * 23) * 28;
        const px = ex + cos(ang) * speed * age;
        const py = ey + sin(ang) * speed * age + age * age * 32;
        if (py > GROUND_Y - 2) continue;
        const a = sin(age * PI) * sp * 0.88;
        c.fillStyle = muddy
          ? (i % 2 === 0 ? `rgba(116, 88, 62, ${a.toFixed(3)})` : `rgba(68, 50, 34, ${(a * 0.90).toFixed(3)})`)
          : (i % 2 === 0 ? `rgba(232, 244, 248, ${a.toFixed(3)})` : `rgba(148, 178, 188, ${(a * 0.85).toFixed(3)})`);
        c.fillRect(round(px), round(py), i % 3 === 0 ? 3 : 2, 2);
      }
    }
  }
  c.restore();
}
