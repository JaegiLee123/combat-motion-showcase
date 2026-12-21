// African Savanna Bull Elephant (Z Rank · 6,000 kg) 16-Bit Zambezi River & Waterhole Renderer
// Powers Phase 2 Zambezi water motions:
//   15 river_snorkel_swim (iconic periscope trunk above water!) · 16 water_trunk_spray · 17 river_bank_surge!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './elephant-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawRiverWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(222, 240, 232, ') {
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

function drawRiverJet(c, ox, oy, ang, len, baseW, alpha) {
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
  c.fillStyle = `rgba(116, 178, 176, ${(alpha * 0.84).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.44, oy - ny * baseW * 0.44);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.34, oy + ny * baseW * 0.34);
  c.closePath();
  c.fillStyle = `rgba(238, 248, 242, ${(alpha * 0.90).toFixed(3)})`;
  c.fill();
}

export function drawElephantWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 40);
  const f = rig.f || 0;

  c.save();
  // Warm golden-dusk Zambezi savanna river (deep teal-olive reflecting sunset gold!)
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#2c595e');
  g.addColorStop(0.32, '#1e4248');
  g.addColorStop(0.72, '#132c33');
  g.addColorStop(1.00, '#0a191f');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Shimmering savanna sunlight river glints
  for (let i = 0; i < 32; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.25)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 4 + floor(hash(i * 11 + 7) * 44);
    const rw = 10 + floor(hash(i * 23) * 26);
    c.fillStyle = i % 3 === 0 ? 'rgba(246, 208, 144, 0.34)' : 'rgba(130, 188, 186, 0.30)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

export function drawElephantWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 40);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    fgG.addColorStop(0.00, 'rgba(42, 86, 92, 0.56)');
    fgG.addColorStop(0.35, 'rgba(26, 60, 66, 0.74)');
    fgG.addColorStop(0.75, 'rgba(14, 38, 44, 0.88)');
    fgG.addColorStop(1.00, 'rgba(8, 22, 26, 0.95)');
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    // Massive 6-ton submerged shadow
    c.fillStyle = 'rgba(6, 16, 20, 0.44)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 16, 84, 13, 0, 0, PI * 2);
    c.fill();

    // Crisp shimmering river waterline
    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.064 + f * 0.16 + scrollX * 0.08) * 1.4;
      const near = abs(x - cx) < 104;
      c.fillStyle = near ? 'rgba(242, 234, 212, 0.82)' : 'rgba(156, 202, 198, 0.48)';
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    // Wake rings radiating from massive 6-ton body
    const wakeAmp = w.wake ?? 0.55;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.048 + k / 3) % 1);
        const rx = 44 + p * 84;
        const a = (1 - p) * 0.48 * wakeAmp;
        c.strokeStyle = `rgba(232, 236, 224, ${a.toFixed(3)})`;
        c.lineWidth = 1.3;
        c.beginPath();
        c.ellipse(cx - p * 20, wy + 3 + p * 5.0, rx, 4.5 + p * 4.5, 0, 0, PI * 2);
        c.stroke();
      }
    }

    // Swimming bow wave
    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.headSocket ? rig.headSocket[0] : cx + 56) + 18;
      drawRiverWaveCrown(c, bowX, wy + 1, 44, 11.5 * bw, f * 3 + 7, 0.72 * bw, 'rgba(136, 194, 194, ');
      drawRiverWaveCrown(c, bowX + 4, wy + 1, 28, 7.8 * bw, f * 5 + 13, 0.88 * bw, 'rgba(242, 246, 236, ');
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.12 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 26 * t;
        const dy = wy - sin(t * PI) * (9.0 + hash(i * 11) * 8.0) * bw;
        c.fillStyle = `rgba(244, 250, 242, ${((1 - t) * 0.88).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    // Explosive river-bank surge columns (17 river_bank_surge)
    if (showFx && w.splashes && w.splashes.length) {
      for (let sIdx = 0; sIdx < w.splashes.length; sIdx++) {
        const sp = w.splashes[sIdx];
        const life = clamp(sp.life, 0, 1);
        if (life < 0.04) continue;
        const t = 1 - life;
        const sc = sp.scale || 1.15;
        const ox = sp.x;
        const crownH = (16 + sin(clamp(t * 1.4, 0, 1) * PI) * 32) * sc;
        const spanW = (40 + t * 58) * sc;

        drawRiverWaveCrown(c, ox, wy + 1, spanW, crownH, sIdx * 31 + 5, life * 0.78, 'rgba(104, 168, 172, ');
        drawRiverWaveCrown(c, ox + 2, wy + 1, spanW * 0.78, crownH * 0.84, sIdx * 41 + 11, life * 0.92, 'rgba(242, 248, 240, ');

        for (let j = 0; j < 7; j++) {
          const frac = (j / 6) - 0.5;
          const ang = -PI * 0.5 + frac * 1.38 + (sp.dir || 0) * 0.25;
          const len = (18 + hash(sIdx * 19 + j * 13) * 30) * sc * sin(clamp(t * 1.35, 0, 1) * PI);
          drawRiverJet(c, ox + frac * 24 * sc, wy, ang, len, (2.5 + hash(j * 7) * 1.6) * life, life * 0.88);
        }

        for (let k = 0; k < 16; k++) {
          const ang = -PI * 0.5 + (hash(sIdx * 29 + k * 17) - 0.5) * 1.85;
          const spd = (26 + hash(sIdx * 37 + k * 23) * 48) * sc;
          const px = ox + cos(ang) * spd * t + (sp.dir || 0) * 18 * t;
          const py = wy + sin(ang) * spd * t + 70 * t * t;
          if (py <= wy + 8) {
            c.fillStyle = k % 2 === 0
              ? `rgba(244, 250, 244, ${(life * 0.92).toFixed(3)})`
              : `rgba(130, 192, 196, ${(life * 0.84).toFixed(3)})`;
            c.fillRect(round(px), round(py), k % 3 === 0 ? 2.4 : 1.6, 1.6);
          }
        }
      }
    }
  }

  // Outer-perimeter ballistic droplets/dust strictly OUTSIDE silhouette on head_shake_shrug!
  if (showFx && w.shakeSpray > 0.05) {
    const amp = clamp(w.shakeSpray, 0, 1);
    const headPt = rig.headSocket || [cx + 58, GROUND_Y - 102];
    const shPt   = rig.shoulder   || [cx + 42, GROUND_Y - 104];
    const emitters = [
      [headPt[0] + 12, headPt[1] - 36, -0.58],
      [headPt[0] - 22, headPt[1] - 34, -2.30],
      [headPt[0] + 38, headPt[1] - 6,  -0.18],
      [headPt[0] - 38, headPt[1] + 10, -2.70],
      [shPt[0]   - 4,  shPt[1]   - 40, -1.70],
    ];
    for (let i = 0; i < 24; i++) {
      const em = emitters[i % emitters.length];
      const period = 13 + (i % 5) * 2.4;
      const phase = hash(i * 37 + 11);
      const t = ((f / period + phase) % 1);
      const fade = sin(t * PI) * (1 - t * 0.45) * amp;
      if (fade < 0.05) continue;
      const spread = (hash(i * 19 + 5) - 0.5) * 0.62;
      const ang = em[2] + spread;
      const spd = 24 + hash(i * 29 + 3) * 30;
      const px = em[0] + cos(ang) * spd * t;
      const py = em[1] + sin(ang) * spd * t + 36 * t * t;
      if (py > GROUND_Y - 3) continue;
      c.fillStyle = i % 2 === 0
        ? `rgba(222, 188, 142, ${(fade * 0.88).toFixed(3)})`
        : `rgba(176, 138, 98, ${(fade * 0.80).toFixed(3)})`;
      c.fillRect(round(px), round(py), i % 3 === 0 ? 2.2 : 1.6, 1.6);
    }
  }
  c.restore();
}
