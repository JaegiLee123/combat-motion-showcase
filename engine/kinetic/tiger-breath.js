// Siberian (Amur) Tiger (X+ Rank · 270 kg) Crisp 16-Bit Bayer 4x4 Siberian Winter Breath Engine
// Locked to Director's approved subtle translucent fast-dissipating Bayer vapor + automatic prone upward deflection!

import { LOGICAL_W, LOGICAL_H, clamp, mix, smooth } from './tiger-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, floor, pow } = Math;

const BUF_SCALE = 1.5;
const BUF_W = Math.round(LOGICAL_W * BUF_SCALE);
const BUF_H = Math.round(LOGICAL_H * BUF_SCALE);

const fxCanvas = document.createElement('canvas');
fxCanvas.width = BUF_W;
fxCanvas.height = BUF_H;
const fctx = fxCanvas.getContext('2d', { willReadFrequently: true });

const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function getBreathProfile(fatigue, sigh) {
  const fat = clamp(fatigue, 0, 1);
  const sg = clamp(sigh, 0, 1);
  const hot = max(fat, sg);
  return {
    fat,
    nostrilAngle: mix(0.10, 0.34, fat) + sg * 0.14,
    mouthAngle:   mix(0.24, 0.44, fat) + sg * 0.14,
    nostrilReach: mix(14.5, 29.0, hot) + sg * 7.0,
    mouthReach:   mix(13.0, 27.0, hot) + sg * 8.5,
    nostrilRad0:  mix(1.2, 2.2, hot),
    nostrilRad1:  mix(4.2, 7.6, hot) + sg * 1.4,
    mouthRad0:    mix(1.7, 3.0, hot),
    mouthRad1:    mix(5.2, 9.2, hot) + sg * 2.0,
    spread:       mix(0.20, 0.35, hot) + sg * 0.08,
    gravDrift:    mix(-11.0, -5.5, fat) - sg * 1.5,
    density:      mix(0.32, 0.62, fat) + sg * 0.10,
    flowSpeed:    mix(0.022, 0.036, fat),
  };
}

function emitPlumeStream(c, origin, angle, reach, r0, r1, strength, phase, prof, opts) {
  const { count, scale, seed, isMouth, coolTint, bounds } = opts;
  const dirX = cos(angle), dirY = sin(angle);
  const perpX = -dirY, perpY = dirX;
  const puffs = [];

  for (let i = 0; i < count; i++) {
    const raw = ((i / count) + phase) % 1;
    const t = raw < 0 ? raw + 1 : raw;
    const dist = reach * scale * (1 - pow(1 - t, isMouth ? 2.15 : 2.50));
    const side = (i % 2 === 0 ? 1 : -1);
    const j1 = hash01(seed * 17.3 + i * 9.1) - 0.5;
    const j2 = hash01(seed * 31.7 + i * 5.3) - 0.5;
    const coneW = (0.55 + dist * prof.spread * (0.42 + t * 0.65));
    const curlOsc = sin(t * PI * 1.75 + i * 1.15 + seed) * coneW * 0.50;
    const lat = side * coneW * 0.34 + curlOsc + j1 * coneW * 0.48;
    const px = origin[0] + dirX * dist + perpX * lat + j2 * 1.4;
    const py = origin[1] + dirY * dist + perpY * lat + pow(t, 1.55) * prof.gravDrift * scale;
    const rad = mix(r0, r1, pow(t, 0.74)) * scale * (0.78 + hash01(seed * 11 + i * 7) * 0.44);
    const fadeIn = smooth(clamp(t / 0.12, 0, 1));
    const fadeOut = pow(max(0, 1 - t), 1.48);
    const alpha = strength * prof.density * fadeIn * fadeOut;
    if (alpha < 0.025) continue;
    puffs.push({ x: px, y: py, rad, t, alpha });
    bounds.x0 = min(bounds.x0, px - rad - 3);
    bounds.y0 = min(bounds.y0, py - rad - 3);
    bounds.x1 = max(bounds.x1, px + rad + 3);
    bounds.y1 = max(bounds.y1, py + rad + 3);
  }
  for (const p of puffs) {
    const a = clamp(p.alpha * 0.50, 0, 0.70);
    const rg = c.createRadialGradient(p.x, p.y + p.rad * 0.14, p.rad * 0.08, p.x, p.y + p.rad * 0.14, p.rad * 1.06);
    if (coolTint) {
      rg.addColorStop(0.0, `rgba(156, 188, 202, ${a.toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(134, 168, 184, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(120, 156, 174, 0)');
    } else {
      rg.addColorStop(0.0, `rgba(192, 214, 224, ${a.toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(162, 190, 202, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(148, 178, 192, 0)');
    }
    c.fillStyle = rg;
    c.beginPath(); c.arc(p.x, p.y + p.rad * 0.14, p.rad * 1.06, 0, PI * 2); c.fill();
  }
  for (const p of puffs) {
    const rim = (1 - p.t * 0.34);
    const a = clamp(p.alpha * (coolTint ? 0.56 : 0.76) * rim, 0, 0.88);
    const hx = p.x + p.rad * 0.16, hy = p.y - p.rad * 0.22;
    const rg = c.createRadialGradient(hx, hy, p.rad * 0.05, hx, hy, p.rad * 0.80);
    if (coolTint) {
      rg.addColorStop(0.0, `rgba(226, 240, 248, ${a.toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(194, 218, 232, ${(a * 0.48).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(180, 208, 222, 0)');
    } else {
      rg.addColorStop(0.0, `rgba(252, 252, 248, ${a.toFixed(3)})`);
      rg.addColorStop(0.52, `rgba(234, 242, 248, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(214, 232, 242, 0)');
    }
    c.fillStyle = rg;
    c.beginPath(); c.arc(hx, hy, p.rad * 0.80, 0, PI * 2); c.fill();
  }
}

function quantizeBayerVapor(bounds) {
  const x0 = max(0, floor(bounds.x0 * BUF_SCALE) - 2);
  const y0 = max(0, floor(bounds.y0 * BUF_SCALE) - 2);
  const x1 = min(BUF_W, Math.ceil(bounds.x1 * BUF_SCALE) + 2);
  const y1 = min(BUF_H, Math.ceil(bounds.y1 * BUF_SCALE) + 2);
  const w = x1 - x0, h = y1 - y0;
  if (w <= 2 || h <= 2) return null;

  const img = fctx.getImageData(x0, y0, w, h);
  const d = img.data;
  for (let py = 0; py < h; py++) {
    const wy = y0 + py;
    const rowOff = py * w;
    for (let px = 0; px < w; px++) {
      const idx = (rowOff + px) * 4;
      const a = d[idx + 3];
      if (a < 10) { d[idx + 3] = 0; continue; }
      const wx = x0 + px;
      const bayer = (BAYER4[wy & 3][wx & 3] + 0.5) / 16;
      const norm = a / 255;
      const level = norm * 3.15 + (bayer - 0.5) * 0.90;
      let outA = 0;
      if (level >= 2.38)      outA = 160;
      else if (level >= 1.56) outA = 104;
      else if (level >= 0.82) outA = 50;
      else                    outA = 0;
      if (outA === 0) { d[idx + 3] = 0; continue; }
      d[idx + 3] = outA;
      const lum = d[idx] * 0.299 + d[idx + 1] * 0.587 + d[idx + 2] * 0.114;
      if (lum > 224)      { d[idx] = 250; d[idx + 1] = 250; d[idx + 2] = 248; }
      else if (lum > 186) { d[idx] = 216; d[idx + 1] = 234; d[idx + 2] = 244; }
      else                { d[idx] = 156; d[idx + 1] = 188; d[idx + 2] = 204; }
    }
  }
  fctx.putImageData(img, x0, y0);
  return { x0, y0, w, h };
}

export function drawTigerBreathFX(ctx, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  const steam = clamp(rig.steam || 0, 0, 1);
  const sigh = clamp(rig.sigh || 0, 0, 1);
  const strength = max(steam, sigh * 0.95);
  if (strength <= 0.04) return;

  const prof = getBreathProfile(rig.fatigue || 0, sigh);
  const headAng = rig.headPitch || 0;
  const pr = clamp(rig.prone || 0, 0, 1);
  const nostrilAng = mix(headAng + prof.nostrilAngle, -0.14, pr);
  const mouthAng = mix(headAng + prof.mouthAngle, -0.06, pr);
  const phase = rig.breathPhase !== undefined
    ? ((rig.breathPhase % 1) + 1) % 1
    : ((rig.f * prof.flowSpeed) % 1);

  const bounds = { x0: LOGICAL_W, y0: LOGICAL_H, x1: 0, y1: 0 };
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, BUF_W, BUF_H);
  fctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  emitPlumeStream(fctx, landmarks.farNostril, nostrilAng - 0.05, prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
    strength * 0.80, (phase + 0.13) % 1, prof, { count: 16, scale: 0.80, seed: 3, coolTint: true, bounds });
  const mouthStrength = clamp(max(sigh * 1.05, smooth((prof.fat - 0.25) / 0.55) * strength * 0.88), 0, 1);
  if (mouthStrength > 0.05) {
    emitPlumeStream(fctx, landmarks.mouthSigh, mouthAng, prof.mouthReach, prof.mouthRad0, prof.mouthRad1,
      mouthStrength, (phase + 0.06) % 1, prof, { count: 22, scale: 1.0, seed: 7, isMouth: true, coolTint: false, bounds });
  }
  emitPlumeStream(fctx, landmarks.nearNostril, nostrilAng, prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
    strength, phase, prof, { count: 22, scale: 1.0, seed: 1, coolTint: false, bounds });

  const box = quantizeBayerVapor(bounds);
  if (box) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(fxCanvas, box.x0, box.y0, box.w, box.h, box.x0 / BUF_SCALE, box.y0 / BUF_SCALE, box.w / BUF_SCALE, box.h / BUF_SCALE);
    ctx.restore();
  }
}
