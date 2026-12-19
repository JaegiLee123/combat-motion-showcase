// Malayan Sun Bear (S Rank · 65 kg) 16-Bit Bayer 4x4 Humid Rainforest Exhale & Sigh Breath Mist
// Subtle warm translucent mist rising naturally from exact nostril / mouth landmarks (scales with 0..100% fatigue!)

import { GROUND_Y, clamp, mix } from './sunbear-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, floor, round, pow } = Math;

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hash(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

function drawBayerPuff(c, cx, cy, r, alpha) {
  if (alpha < 0.04 || r < 1.0) return;
  const ir = Math.ceil(r);
  const bx0 = round(cx) - ir;
  const by0 = round(cy) - ir;
  const r2 = r * r;
  c.fillStyle = `rgba(232, 242, 232, ${(alpha * 0.44).toFixed(3)})`;
  for (let dy = -ir; dy <= ir; dy++) {
    for (let dx = -ir; dx <= ir; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const fall = 1 - d2 / r2;
      const px = bx0 + (dx + ir);
      const py = by0 + (dy + ir);
      const thr = (BAYER4[py & 3][px & 3] + 0.5) / 16;
      if (fall * alpha * 1.45 > thr) {
        c.fillRect(px, py, 1, 1);
      }
    }
  }
}

export function drawSunBearBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  const steam = clamp(rig.steam || 0, 0, 1);
  const sigh = clamp(rig.sigh || 0, 0, 1);
  const fatigue = clamp(rig.fatigue || 0, 0, 1);
  const intensity = Math.max(steam, sigh);
  if (intensity < 0.06) return;

  const f = rig.f || 0;
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((f % 90) / 90);
  const isSigh = sigh > 0.18;
  const srcPt = isSigh ? landmarks.mouthSigh : landmarks.nearNostril;
  const farPt = isSigh ? null : landmarks.farNostril;

  c.save();
  const count = isSigh ? 9 : (fatigue > 0.5 ? 7 : 5);
  const maxDist = isSigh ? 34 : mix(16, 26, fatigue);
  const baseR = isSigh ? 5.2 : mix(2.6, 4.0, fatigue);

  for (let i = 0; i < count; i++) {
    const u = ((phase * 1.65 + i / count) % 1);
    const fade = pow(sin(u * PI), 0.72) * (1 - u * 0.55) * intensity;
    if (fade < 0.06) continue;
    const jitterY = (hash(i * 17 + 3) - 0.5) * 4.5;
    const px = srcPt[0] + 2 + u * maxDist + sin(u * 4.2 + i) * 1.8;
    const rawPy = srcPt[1] + jitterY - pow(u, 1.35) * (isSigh ? 14 : 11);
    const py = Math.min(GROUND_Y - 3, rawPy);
    const rad = baseR * (0.65 + u * 0.95);
    drawBayerPuff(c, px, py, rad, fade * 0.72);
    if (farPt && i % 2 === 0) {
      drawBayerPuff(c, farPt[0] + 1 + u * (maxDist * 0.85), Math.min(GROUND_Y - 3, farPt[1] + jitterY * 0.8 - pow(u, 1.35) * 9), rad * 0.78, fade * 0.52);
    }
  }
  c.restore();
}
