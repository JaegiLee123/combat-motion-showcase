// African Male Lion (X+ Rank · 220 kg) 16-Bit Mara River Savanna Water, Dust-Spray & Mane-Shake Renderer
// Powers Phase 2 riverbank/water motions: 20 mara_river_swim · 21 mane_body_shake · 22 river_ambush_lunge!
// Warm golden-ochre Serengeti river palette + crisp serrated wave crowns + tapered water jets + centrifugal spray (ZERO soap bubbles!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './lion-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(246, 224, 174, ') {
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
  c.fillStyle = `rgba(214, 178, 126, ${(alpha * 0.85).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(255, 242, 206, ${(alpha * 0.84).toFixed(3)})`;
  c.fill();
}

// Warm golden-amber Serengeti Mara River backdrop behind swimming/splashing lion
export function drawLionWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 36);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#7a5d3e');
  g.addColorStop(0.28, '#5a422b');
  g.addColorStop(0.68, '#3b2a1c');
  g.addColorStop(1.00, '#21160e');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Sunlit golden sunset shimmer streaks drifting across Mara River
  for (let i = 0; i < 32; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.25)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 42);
    const rw = 10 + floor(hash(i * 23) * 26);
    c.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 152, 0.42)' : 'rgba(182, 138, 86, 0.34)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

// Translucent foreground Mara River surface + wake ripples + explosive splash curtains + mane shake spray!
export function drawLionWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 36);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    fgG.addColorStop(0.00, 'rgba(128, 94, 58, 0.56)');
    fgG.addColorStop(0.30, 'rgba(84, 60, 36, 0.74)');
    fgG.addColorStop(0.72, 'rgba(50, 34, 20, 0.88)');
    fgG.addColorStop(1.00, 'rgba(28, 18, 10, 0.95)');
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    // Submerged body shadow beneath sunlit Mara waterline
    c.fillStyle = 'rgba(22, 13, 6, 0.42)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 13, 74, 11.5, 0, 0, PI * 2);
    c.fill();

    // Undulating golden-cream meniscus foam around lion
    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.068 + f * 0.17 + scrollX * 0.08) * 1.2;
      const near = abs(x - cx) < 90;
      c.fillStyle = near ? 'rgba(255, 236, 188, 0.82)' : 'rgba(220, 178, 118, 0.48)';
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    // Radiating wake rings
    const wakeAmp = w.wake ?? 0.5;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.048 + k / 3) % 1);
        const rx = 38 + p * 78;
        const a = (1 - p) * 0.46 * wakeAmp;
        c.strokeStyle = `rgba(255, 234, 182, ${a.toFixed(3)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(cx - p * 18, wy + 3 + p * 5, rx, 4.2 + p * 4.5, 0, 0, PI * 2);
        c.stroke();
      }
    }

    // Swimming bow wave & paw-stroke splash crowns
    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.shoulder ? rig.shoulder[0] : cx + 38) + 18;
      drawWaveCrown(c, bowX, wy + 1, 36, 9.5 * bw, f * 3 + 7, 0.72 * bw, 'rgba(232, 194, 136, ');
      drawWaveCrown(c, bowX + 4, wy + 1, 24, 6.8 * bw, f * 5 + 13, 0.86 * bw, 'rgba(255, 244, 212, ');
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.12 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 24 * t;
        const dy = wy - sin(t * PI) * (8 + hash(i * 11) * 7) * bw;
        c.fillStyle = `rgba(255, 246, 220, ${((1 - t) * 0.86).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    // Explosive riverbank ambush surge splash columns!
    if (showFx && w.splashes && w.splashes.length) {
      for (let sIdx = 0; sIdx < w.splashes.length; sIdx++) {
        const sp = w.splashes[sIdx];
        const life = clamp(sp.life, 0, 1);
        if (life < 0.04) continue;
        const t = 1 - life;
        const sc = sp.scale || 1.0;
        const ox = sp.x;
        const crownH = (12 + sin(clamp(t * 1.4, 0, 1) * PI) * 26) * sc;
        const spanW = (34 + t * 52) * sc;

        drawWaveCrown(c, ox, wy + 1, spanW, crownH, sIdx * 31 + 5, life * 0.74, 'rgba(176, 134, 84, ');
        drawWaveCrown(c, ox + 2, wy + 1, spanW * 0.78, crownH * 0.82, sIdx * 41 + 11, life * 0.88, 'rgba(255, 242, 204, ');

        for (let j = 0; j < 7; j++) {
          const frac = (j / 6) - 0.5;
          const ang = -PI * 0.5 + frac * 1.35 + (sp.dir || 0) * 0.25;
          const len = (14 + hash(sIdx * 19 + j * 13) * 28) * sc * sin(clamp(t * 1.35, 0, 1) * PI);
          drawWaterJet(c, ox + frac * 22 * sc, wy, ang, len, (2.2 + hash(j * 7) * 1.6) * life, life * 0.86);
        }

        for (let k = 0; k < 16; k++) {
          const ang = -PI * 0.5 + (hash(sIdx * 29 + k * 17) - 0.5) * 1.8;
          const spd = (24 + hash(sIdx * 37 + k * 23) * 44) * sc;
          const px = ox + cos(ang) * spd * t + (sp.dir || 0) * 14 * t;
          const py = wy + sin(ang) * spd * t + 68 * t * t;
          if (py <= wy + 8) {
            c.fillStyle = k % 2 === 0
              ? `rgba(255, 246, 216, ${(life * 0.90).toFixed(3)})`
              : `rgba(218, 178, 120, ${(life * 0.80).toFixed(3)})`;
            c.fillRect(round(px), round(py), k % 3 === 0 ? 2.2 : 1.5, 1.5);
          }
        }
      }
    }
  }

  // Continuous ballistic centrifugal water/dust droplets launching strictly OUTSIDE the shaking mane & dorsal outline!
  // ZERO flickering random toothpick scratches drawn over the lion's face or torso!
  if (showFx && w.shakeSpray > 0.05) {
    const amp = clamp(w.shakeSpray, 0, 1);
    const headPt = rig.headSocket || [cx + 46, GROUND_Y - 82];
    const shPt   = rig.shoulder   || [cx + 34, GROUND_Y - 78];
    const midPt  = rig.midSpine   || [cx,      GROUND_Y - 78];
    const pelPt  = rig.pelvis     || [cx - 38, GROUND_Y - 78];
    // Perimeter emitters strictly OUTSIDE the body/mane silhouette so droplets fan outward into open air!
    const emitters = [
      [headPt[0] + 10, headPt[1] - 32, -0.55], // crown top-front mane rim
      [headPt[0] - 14, headPt[1] - 30, -2.35], // crown top-back mane rim
      [headPt[0] + 34, headPt[1] - 6,  -0.15], // cheek front outer rim
      [headPt[0] + 28, headPt[1] + 24,  0.35], // lower chest mane outer rim
      [shPt[0]   - 4,  shPt[1]   - 28, -1.70], // withers top outline
      [midPt[0],       midPt[1]  - 26, -1.55], // mid-back dorsal outline
      [pelPt[0]  - 6,  pelPt[1]  - 24, -2.10], // rump dorsal outline
      [pelPt[0]  - 24, pelPt[1]  - 6,  -2.75], // rear haunch outer rim
    ];
    for (let i = 0; i < 24; i++) {
      const em = emitters[i % emitters.length];
      const period = 13 + (i % 5) * 2.5;
      const phase = hash(i * 37 + 11);
      const t = ((f / period + phase) % 1);
      const fade = sin(t * PI) * (1 - t * 0.45) * amp;
      if (fade < 0.05) continue;
      const spread = (hash(i * 19 + 5) - 0.5) * 0.62;
      const ang = em[2] + spread;
      const spd = 22 + hash(i * 29 + 3) * 26;
      const vx = cos(ang) * spd;
      const vy = sin(ang) * spd;
      const px = em[0] + vx * t;
      const py = em[1] + vy * t + 32 * t * t;
      if (py > GROUND_Y - 3) continue;
      // Crisp golden-white sunlit water bead + tiny motion streak
      const dvx = vx * 0.065;
      const dvy = (vy + 64 * t) * 0.065;
      c.strokeStyle = i % 3 === 0
        ? `rgba(255, 248, 224, ${(fade * 0.85).toFixed(3)})`
        : `rgba(232, 198, 138, ${(fade * 0.72).toFixed(3)})`;
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px - dvx, py - dvy);
      c.stroke();
      c.fillStyle = `rgba(255, 250, 232, ${(fade * 0.94).toFixed(3)})`;
      c.fillRect(round(px), round(py), i % 4 === 0 ? 2 : 1.5, 1.5);
    }
  }
  c.restore();
}
