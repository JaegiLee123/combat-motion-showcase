// Malayan Sun Bear (S Rank · 65 kg) 16-Bit Borneo Emerald Jungle River Water, Splash & Wet-Velvet Shake Renderer
// Powers Phase 2 water motions: 19 borneo_river_swim · 20 wet_velvet_body_shake · 21 river_ambush_surge!
// Translucent jade-emerald Borneo rainforest river palette + crisp serrated wave crowns + tapered water jets +
// Invariant #14 outer-perimeter continuous ballistic water beads (ZERO flickering face toothpicks, ZERO soap bubbles!)

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './sunbear-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(210, 246, 232, ') {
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
  c.fillStyle = `rgba(128, 206, 184, ${(alpha * 0.85).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(232, 255, 246, ${(alpha * 0.88).toFixed(3)})`;
  c.fill();
}

// Translucent jade-emerald Borneo rainforest river backdrop behind swimming/surging sun bear
export function drawSunBearWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 32);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#3a7a6b');
  g.addColorStop(0.28, '#285a50');
  g.addColorStop(0.68, '#193b35');
  g.addColorStop(1.00, '#0d221f');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Sunlit jungle canopy shimmer streaks drifting across Borneo river
  for (let i = 0; i < 32; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.25)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 3 + floor(hash(i * 11 + 7) * 40);
    const rw = 10 + floor(hash(i * 23) * 24);
    c.fillStyle = i % 3 === 0 ? 'rgba(210, 252, 234, 0.42)' : 'rgba(112, 186, 164, 0.34)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

// Translucent foreground Borneo emerald river + wake ripples + explosive splash curtains + outer-perimeter shake beads!
export function drawSunBearWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 32);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    fgG.addColorStop(0.00, 'rgba(58, 128, 110, 0.54)');
    fgG.addColorStop(0.30, 'rgba(34, 86, 76, 0.72)');
    fgG.addColorStop(0.72, 'rgba(20, 52, 46, 0.86)');
    fgG.addColorStop(1.00, 'rgba(10, 28, 25, 0.94)');
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    // Submerged shadow beneath waterline
    c.fillStyle = 'rgba(8, 20, 18, 0.40)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 12, 64, 10.5, 0, 0, PI * 2);
    c.fill();

    // Undulating emerald-white meniscus foam around bear
    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.072 + f * 0.18 + scrollX * 0.08) * 1.2;
      const near = abs(x - cx) < 82;
      c.fillStyle = near ? 'rgba(224, 255, 242, 0.84)' : 'rgba(148, 214, 194, 0.48)';
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    // Radiating wake rings
    const wakeAmp = w.wake ?? 0.5;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.052 + k / 3) % 1);
        const rx = 34 + p * 72;
        const a = (1 - p) * 0.48 * wakeAmp;
        c.strokeStyle = `rgba(214, 252, 238, ${a.toFixed(3)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(cx - p * 18, wy + 3 + p * 4.5, rx, 3.8 + p * 4.2, 0, 0, PI * 2);
        c.stroke();
      }
    }

    // Swimming bow wave & paw-stroke splash crowns
    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.shoulder ? rig.shoulder[0] : cx + 34) + 16;
      drawWaveCrown(c, bowX, wy + 1, 34, 9.2 * bw, f * 3 + 7, 0.72 * bw, 'rgba(138, 214, 192, ');
      drawWaveCrown(c, bowX + 4, wy + 1, 22, 6.4 * bw, f * 5 + 13, 0.88 * bw, 'rgba(232, 255, 246, ');
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.13 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 22 * t;
        const dy = wy - sin(t * PI) * (8 + hash(i * 11) * 7) * bw;
        c.fillStyle = `rgba(236, 255, 248, ${((1 - t) * 0.88).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    // Explosive shallow-river ambush surge splash columns!
    if (showFx && w.splashes && w.splashes.length) {
      for (let sIdx = 0; sIdx < w.splashes.length; sIdx++) {
        const sp = w.splashes[sIdx];
        const life = clamp(sp.life, 0, 1);
        if (life < 0.04) continue;
        const t = 1 - life;
        const sc = sp.scale || 1.0;
        const ox = sp.x;
        const crownH = (12 + sin(clamp(t * 1.4, 0, 1) * PI) * 25) * sc;
        const spanW = (32 + t * 48) * sc;

        drawWaveCrown(c, ox, wy + 1, spanW, crownH, sIdx * 31 + 5, life * 0.74, 'rgba(92, 174, 152, ');
        drawWaveCrown(c, ox + 2, wy + 1, spanW * 0.78, crownH * 0.82, sIdx * 41 + 11, life * 0.88, 'rgba(230, 255, 244, ');

        for (let j = 0; j < 7; j++) {
          const frac = (j / 6) - 0.5;
          const ang = -PI * 0.5 + frac * 1.35 + (sp.dir || 0) * 0.25;
          const len = (14 + hash(sIdx * 19 + j * 13) * 26) * sc * sin(clamp(t * 1.35, 0, 1) * PI);
          drawWaterJet(c, ox + frac * 20 * sc, wy, ang, len, (2.1 + hash(j * 7) * 1.5) * life, life * 0.86);
        }

        for (let k = 0; k < 16; k++) {
          const ang = -PI * 0.5 + (hash(sIdx * 29 + k * 17) - 0.5) * 1.8;
          const spd = (22 + hash(sIdx * 37 + k * 23) * 42) * sc;
          const px = ox + cos(ang) * spd * t + (sp.dir || 0) * 14 * t;
          const py = wy + sin(ang) * spd * t + 66 * t * t;
          if (py <= wy + 8) {
            c.fillStyle = k % 2 === 0
              ? `rgba(234, 255, 246, ${(life * 0.90).toFixed(3)})`
              : `rgba(136, 214, 192, ${(life * 0.82).toFixed(3)})`;
            c.fillRect(round(px), round(py), k % 3 === 0 ? 2.2 : 1.5, 1.5);
          }
        }
      }
    }
  }

  // Invariant #14: Continuous ballistic centrifugal rainforest water beads strictly OUTSIDE the shaking bear outline!
  // ZERO flickering toothpick scratches drawn over the bear's face or black velvet coat!
  if (showFx && w.shakeSpray > 0.05) {
    const amp = clamp(w.shakeSpray, 0, 1);
    const headPt = rig.headSocket || [cx + 42, GROUND_Y - 68];
    const shPt   = rig.shoulder   || [cx + 32, GROUND_Y - 64];
    const midPt  = rig.midSpine   || [cx,      GROUND_Y - 64];
    const pelPt  = rig.pelvis     || [cx - 34, GROUND_Y - 64];
    const emitters = [
      [headPt[0] + 8,  headPt[1] - 28, -0.58], // crown top-front rim
      [headPt[0] - 12, headPt[1] - 26, -2.30], // crown top-back rim
      [headPt[0] + 30, headPt[1] - 4,  -0.16], // snout/cheek outer rim
      [headPt[0] + 24, headPt[1] + 20,  0.34], // chin/chest outer rim
      [shPt[0]   - 4,  shPt[1]   - 26, -1.70], // shoulders top outline
      [midPt[0],       midPt[1]  - 25, -1.55], // mid-back dorsal outline
      [pelPt[0]  - 5,  pelPt[1]  - 23, -2.10], // rump dorsal outline
      [pelPt[0]  - 22, pelPt[1]  - 4,  -2.75], // rear haunch outer rim
    ];
    for (let i = 0; i < 24; i++) {
      const em = emitters[i % emitters.length];
      const period = 13 + (i % 5) * 2.5;
      const phase = hash(i * 37 + 11);
      const t = ((f / period + phase) % 1);
      const fade = sin(t * PI) * (1 - t * 0.45) * amp;
      if (fade < 0.05) continue;
      const spread = (hash(i * 19 + 5) - 0.5) * 0.60;
      const ang = em[2] + spread;
      const spd = 22 + hash(i * 29 + 3) * 25;
      const vx = cos(ang) * spd;
      const vy = sin(ang) * spd;
      const px = em[0] + vx * t;
      const py = em[1] + vy * t + 32 * t * t;
      if (py > GROUND_Y - 3) continue;
      const dvx = vx * 0.065;
      const dvy = (vy + 64 * t) * 0.065;
      c.strokeStyle = i % 3 === 0
        ? `rgba(232, 255, 246, ${(fade * 0.86).toFixed(3)})`
        : `rgba(148, 224, 200, ${(fade * 0.74).toFixed(3)})`;
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px - dvx, py - dvy);
      c.stroke();
      c.fillStyle = `rgba(242, 255, 250, ${(fade * 0.94).toFixed(3)})`;
      c.fillRect(round(px), round(py), i % 4 === 0 ? 2 : 1.5, 1.5);
    }
  }
  c.restore();
}
