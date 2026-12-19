// African Male Lion (X+ Rank · 220 kg) Approved 16-Bit Bayer 4x4 Translucent Exhale & Sigh Mist
// Warm dust-lit golden-savanna dawn breath (subtle, translucent, rises quickly & fades cleanly — zero steam-locomotive!)

import { GROUND_Y, clamp, mix } from './lion-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, floor, round, pow } = Math;

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function drawSoftPixelPuff(c, cx, cy, r, density, tone = 'cool') {
  const rad = Math.max(1.5, r);
  const x0 = floor(cx - rad - 1);
  const x1 = Math.ceil(cx + rad + 1);
  const y0 = floor(cy - rad - 1);
  const y1 = Math.ceil(cy + rad + 1);

  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const dx = px - cx, dy = py - cy;
      const dist = Math.hypot(dx, dy) / rad;
      if (dist >= 1.0) continue;
      const falloff = pow(1 - dist * dist, 1.45);
      const localD = density * falloff;
      const threshold = (BAYER4[(py & 3) + 0][(px & 3) + 0] + 0.5) / 16;
      if (localD > threshold) {
        const hi = dy < -rad * 0.15;
        c.fillStyle = tone === 'sigh'
          ? (hi ? 'rgba(255, 246, 224, 0.34)' : 'rgba(224, 206, 178, 0.24)')
          : (hi ? 'rgba(255, 244, 218, 0.38)' : 'rgba(222, 204, 174, 0.26)');
        c.fillRect(px, py, 1, 1);
      }
    }
  }
}

export function drawLionBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  const steam = clamp(rig.steam || 0, 0, 1);
  const sigh = clamp(rig.sigh || 0, 0, 1);
  if (steam < 0.06 && sigh < 0.06) return;

  const f = rig.f || 0;
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((f % 120) / 120);
  const isProne = (rig.prone || 0) > 0.5;
  const dirAng = (rig.headPitch || 0) + (isProne ? -0.34 : 0.10);
  const cA = cos(dirAng), sA = sin(dirAng);

  c.save();
  // 1) Crisp subtle nostril puffs on fatigue/panting exhale
  if (steam > 0.08 && sigh < 0.45) {
    const origins = [landmarks.nearNostril, landmarks.farNostril];
    for (let nIdx = 0; nIdx < origins.length; nIdx++) {
      const [ox, oy] = origins[nIdx];
      const count = 4;
      for (let i = 0; i < count; i++) {
        const age = ((phase * 1.85 + i / count + nIdx * 0.17) % 1);
        const fade = sin(age * PI) * pow(1 - age, 0.95);
        const dens = steam * fade * (nIdx === 0 ? 0.64 : 0.46);
        if (dens < 0.08) continue;
        const dist = 3 + age * mix(16, 28, steam);
        const lift = -pow(age, 1.35) * mix(11, 20, steam);
        const px = ox + cA * dist;
        const py = Math.min(GROUND_Y - 4, oy + sA * dist + lift);
        const rad = mix(2.0, 5.4, age) * mix(0.78, 1.12, steam);
        drawSoftPixelPuff(c, px, py, rad, dens, 'cool');
      }
    }
  }

  // 2) Long gentle rising savanna king sigh mist
  if (sigh > 0.08) {
    const [mx, my] = landmarks.mouthSigh || landmarks.mouth;
    const count = 7;
    for (let i = 0; i < count; i++) {
      const age = ((f * 0.022 + i / count) % 1);
      const fade = sin(age * PI) * pow(1 - age, 0.85);
      const dens = sigh * fade * 0.62;
      if (dens < 0.07) continue;
      const dist = 4 + age * 40;
      const lift = -pow(age, 1.25) * 24;
      const px = mx + cA * dist;
      const py = Math.min(GROUND_Y - 4, my + sA * dist * 0.5 + lift);
      const rad = mix(2.6, 6.8, age);
      drawSoftPixelPuff(c, px, py, rad, dens, 'sigh');
    }
  }
  c.restore();
}
