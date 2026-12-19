// Kodiak Grizzly Bear (XX Rank · 600 kg) Crisp 16-Bit Alaskan Cold-Air Breath & Deep Sigh Engine
// Uses the exact user-approved crisp Bayer 4x4 translucent fast-dissipating 16-bit vapor style!

import { LOGICAL_W, LOGICAL_H, clamp, mix, smooth } from './kodiak-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, floor, round, pow } = Math;

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE);
const BUF_H = round(LOGICAL_H * BUF_SCALE);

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

const fxCanvas = document.createElement('canvas');
fxCanvas.width = BUF_W;
fxCanvas.height = BUF_H;
const fctx = fxCanvas.getContext('2d', { willReadFrequently: true });

function getBreathProfile(fatigue, sigh) {
  const fat = clamp(fatigue || 0, 0, 1);
  const sg = clamp(sigh || 0, 0, 1);
  const heavy = clamp(max(fat, sg * 0.90), 0, 1);
  return {
    fat, sg, heavy,
    nostrilAngle: mix(0.08, 0.44, smooth(fat)) + sg * 0.08,
    mouthAngle:   mix(0.20, 0.50, smooth(heavy)) + sg * 0.08,
    nostrilReach: mix(20, 48, smooth(fat)) + sg * 13,
    mouthReach:   mix(16, 44, smooth(heavy)) + sg * 15,
    nostrilRad0:  mix(1.3, 2.3, heavy) + sg * 0.4,
    nostrilRad1:  mix(5.2, 11.4, heavy) + sg * 2.8,
    mouthRad0:    mix(1.8, 3.4, heavy) + sg * 0.7,
    mouthRad1:    mix(7.0, 14.5, heavy) + sg * 3.8,
    spread:       mix(0.16, 0.34, heavy) + sg * 0.08,
    gravDrift:    mix(-6.5, 9.5, smooth(heavy)) + sg * 5.0,
    flowSpeed:    mix(0.074, 0.044, smooth(heavy)) * (1 - sg * 0.16),
    density:      mix(0.54, 0.78, heavy),
    dropletCount: round(mix(5, 10, fat) + sg * 3),
  };
}

function emitPlumeStream(c, origin, baseAngle, reach, r0, r1, strength, phase, prof, opts) {
  if (strength <= 0.03) return;
  const { count = 22, scale = 1.0, seed = 1, isMouth = false, coolTint = false, bounds } = opts;
  const dirX = cos(baseAngle), dirY = sin(baseAngle);
  const perpX = -dirY, perpY = dirX;
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const jitter = (hash01(seed * 7.3 + i * 19.1) - 0.5) * (0.65 / count);
    const raw = (phase + i / count + jitter) % 1;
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
      rg.addColorStop(0.0, `rgba(148, 178, 188, ${a.toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(128, 160, 172, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(116, 148, 162, 0)');
    } else {
      rg.addColorStop(0.0, `rgba(182, 206, 214, ${a.toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(154, 182, 192, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(142, 170, 182, 0)');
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
      rg.addColorStop(0.0, `rgba(222, 238, 244, ${a.toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(188, 214, 224, ${(a * 0.48).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(176, 204, 216, 0)');
    } else {
      rg.addColorStop(0.0, `rgba(255, 250, 236, ${a.toFixed(3)})`);
      rg.addColorStop(0.52, `rgba(232, 240, 244, ${(a * 0.52).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(210, 228, 236, 0)');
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
      if (lum > 224)      { d[idx] = 250; d[idx + 1] = 247; d[idx + 2] = 236; }
      else if (lum > 186) { d[idx] = 216; d[idx + 1] = 232; d[idx + 2] = 238; }
      else                { d[idx] = 152; d[idx + 1] = 182; d[idx + 2] = 194; }
    }
  }
  fctx.putImageData(img, x0, y0);
  return { x0, y0, w, h };
}

export function drawKodiakBreathFX(ctx, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  const steam = clamp(rig.steam || 0, 0, 1);
  const sigh = clamp(rig.sigh || 0, 0, 1);
  const strength = max(steam, sigh * 0.95);
  if (strength <= 0.04) return;

  const prof = getBreathProfile(rig.fatigue || 0, sigh);
  const headAng = rig.headPitch || 0;
  const pr = clamp(rig.prone || 0, 0, 1);
  // When collapsed prone near dirt, deflect cold exhaust gently forward-upward off the frosty earth!
  const nostrilAng = mix(headAng + prof.nostrilAngle, -0.14, pr);
  const mouthAng = mix(headAng + prof.mouthAngle, -0.06, pr);
  const phase = rig.breathPhase !== undefined
    ? ((rig.breathPhase % 1) + 1) % 1
    : ((rig.f * prof.flowSpeed) % 1);

  const bounds = { x0: LOGICAL_W, y0: LOGICAL_H, x1: 0, y1: 0 };
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, BUF_W, BUF_H);
  fctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  // Far nostril stream
  emitPlumeStream(fctx, landmarks.farNostril, nostrilAng - 0.05, prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
    strength * 0.80, (phase + 0.13) % 1, prof, { count: 16, scale: 0.80, seed: 3, coolTint: true, bounds });
  // Parted mouth sigh/pant cloud when exhausted or sighing
  const mouthStrength = clamp(max(sigh * 1.05, smooth((prof.fat - 0.25) / 0.55) * strength * 0.88), 0, 1);
  if (mouthStrength > 0.05) {
    emitPlumeStream(fctx, landmarks.mouthSigh, mouthAng, prof.mouthReach, prof.mouthRad0, prof.mouthRad1,
      mouthStrength, (phase + 0.06) % 1, prof, { count: 22, scale: 1.0, seed: 7, isMouth: true, coolTint: false, bounds });
  }
  // Near nostril main stream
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
