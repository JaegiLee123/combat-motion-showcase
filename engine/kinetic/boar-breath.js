// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg)
// Approved 16-Bit Volumetric Backlit Bayer 4x4 Dual-Nostril Cold Mountain Mist & Deep Sigh Engine
// Ported directly from approved hippo-breath.js architecture (ZERO stray water droplets, ZERO dot dribble!):
//   - Dedicated 720x405 offscreen volumetric 3-pass mist buffer (cool shadow -> backlit mist core -> sunlit rim)
//   - Stepped translucent Bayer 4x4 quantization [0, 48, 98, 148] with brisk clean dissipation
//   - Only emits naturally during exhale/snort/fatigue windows — NEVER flickers raw dots on attacks!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './boar-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, floor, round, pow } = Math;

const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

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
    fat,
    sg,
    heavy,
    nostrilAngle: mix(0.14, 0.44, smooth(fat)) + sg * 0.08,
    mouthAngle:   mix(0.24, 0.52, smooth(heavy)) + sg * 0.08,
    nostrilReach: mix(18, 44, smooth(fat)) + sg * 12,
    mouthReach:   mix(16, 40, smooth(heavy)) + sg * 14,
    nostrilRad0:  mix(1.3, 2.3, heavy) + sg * 0.35,
    nostrilRad1:  mix(5.2, 10.8, heavy) + sg * 2.4,
    mouthRad0:    mix(1.8, 3.2, heavy) + sg * 0.6,
    mouthRad1:    mix(6.8, 13.4, heavy) + sg * 3.4,
    spread:       mix(0.18, 0.34, heavy) + sg * 0.08,
    // Crisp autumn cold-mountain mist rises gently on snorts, settles slightly when exhausted
    gravDrift:    mix(-7.5, 7.5, smooth(heavy)) + sg * 4.5,
    flowSpeed:    mix(0.076, 0.044, smooth(heavy)) * (1 - sg * 0.14),
    density:      mix(0.54, 0.76, heavy),
  };
}

function emitPlumeStream(c, origin, baseAngle, reach, r0, r1, strength, phase, prof, opts) {
  if (strength <= 0.04) return;
  const {
    count = 20,
    scale = 1.0,
    seed = 1,
    isMouth = false,
    coolTint = false,
    bounds,
  } = opts;

  const dirX = cos(baseAngle);
  const dirY = sin(baseAngle);
  const perpX = -dirY;
  const perpY = dirX;

  const puffs = [];
  for (let i = 0; i < count; i++) {
    const jitter = (hash01(seed * 7.3 + i * 19.1) - 0.5) * (0.65 / count);
    const raw = (phase + i / count + jitter) % 1;
    const t = raw < 0 ? raw + 1 : raw;

    const dist = reach * scale * (1 - pow(1 - t, isMouth ? 2.15 : 2.55));
    const side = (i % 2 === 0 ? 1 : -1);
    const j1 = hash01(seed * 17.3 + i * 9.1) - 0.5;
    const j2 = hash01(seed * 31.7 + i * 5.3) - 0.5;
    const coneW = (0.55 + dist * prof.spread * (0.42 + t * 0.62));
    const curlOsc = sin(t * PI * 1.75 + i * 1.15 + seed) * coneW * 0.48;
    const vortex = side * pow(t, 1.12) * coneW * 0.36 + curlOsc + j1 * coneW * 0.42;

    const droop = pow(t, 1.50) * prof.gravDrift * scale * (isMouth ? 1.12 : 1.0);
    let px = origin[0] + dirX * dist + perpX * vortex + j2 * 1.6;
    let py = origin[1] + dirY * dist + perpY * vortex + droop;

    const floorLimit = GROUND_Y - 4.5;
    if (py > floorLimit) {
      const overflow = py - floorLimit;
      py = floorLimit - overflow * 0.14;
      px += overflow * 0.65;
    }

    const rad = mix(r0, r1, pow(t, 0.72)) * scale * (0.80 + hash01(seed * 43 + i * 3.7) * 0.38);
    const birth = smooth(clamp(t / 0.06, 0, 1));
    const decay = pow(max(0, 1 - t * 1.08), isMouth ? 1.90 : 2.15);
    const alpha = clamp(strength * prof.density * birth * decay * (isMouth ? 0.72 : 0.78), 0, 1);
    if (alpha <= 0.025) continue;

    const stretch = mix(isMouth ? 1.42 : 1.78, 1.10, smooth(t));
    const tilt = baseAngle + side * t * 0.38 + (py >= floorLimit - 2 ? -baseAngle * 0.50 : 0);

    puffs.push({ px, py, rad, stretch, tilt, alpha, t });

    const pad = rad * stretch + 4;
    if (px - pad < bounds.x0) bounds.x0 = px - pad;
    if (py - pad < bounds.y0) bounds.y0 = py - pad;
    if (px + pad > bounds.x1) bounds.x1 = px + pad;
    if (py + pad > bounds.y1) bounds.y1 = py + pad;
  }

  // Pass 0: Soft misty launch throat at nostril/mouth opening
  for (let s = 0; s < 5; s++) {
    const nt = (s + 0.35) / 5;
    const d0 = reach * scale * 0.22 * nt;
    let nx = origin[0] + dirX * d0;
    let ny = origin[1] + dirY * d0 + pow(nt, 1.4) * prof.gravDrift * scale * 0.12;
    if (ny > GROUND_Y - 4) ny = GROUND_Y - 4;
    const nr = mix(r0 * 0.75, r0 * 1.9, nt) * scale;
    const na = clamp(strength * prof.density * (1 - nt * 0.50) * 0.44, 0, 1);
    c.save();
    c.translate(nx, ny);
    c.rotate(baseAngle);
    c.scale(1.50, 0.88);
    const ng = c.createRadialGradient(0, 0, nr * 0.08, 0, 0, nr);
    ng.addColorStop(0.0, `rgba(248, 246, 238, ${na.toFixed(3)})`);
    ng.addColorStop(0.6, `rgba(218, 222, 226, ${(na * 0.44).toFixed(3)})`);
    ng.addColorStop(1.0, 'rgba(218, 222, 226, 0)');
    c.fillStyle = ng;
    c.beginPath(); c.arc(0, 0, nr, 0, PI * 2); c.fill();
    c.restore();
    if (nx - nr * 2 < bounds.x0) bounds.x0 = nx - nr * 2;
    if (ny - nr * 2 < bounds.y0) bounds.y0 = ny - nr * 2;
    if (nx + nr * 2 > bounds.x1) bounds.x1 = nx + nr * 2;
    if (ny + nr * 2 > bounds.y1) bounds.y1 = ny + nr * 2;
  }

  // Pass 1: Cool Mountain-Mist Shadow Underbelly
  const shCol = coolTint ? [108, 122, 134] : [126, 136, 144];
  for (const p of puffs) {
    c.save();
    c.translate(p.px - 0.9, p.py + 1.4);
    c.rotate(p.tilt);
    c.scale(p.stretch, 1);
    const g = c.createRadialGradient(0, 0, p.rad * 0.08, 0, 0, p.rad);
    const a = p.alpha * 0.38;
    g.addColorStop(0.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.62, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${(a * 0.46).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, p.rad, 0, PI * 2); c.fill();
    c.restore();
  }

  // Pass 2: Volumetric Mid Cold-Air Mist Core
  const midCol = coolTint ? [208, 218, 224] : [230, 234, 234];
  for (const p of puffs) {
    c.save();
    c.translate(p.px, p.py);
    c.rotate(p.tilt);
    c.scale(p.stretch, 1);
    const g = c.createRadialGradient(0, 0, p.rad * 0.08, 0, 0, p.rad * 0.96);
    const a = p.alpha * 0.48;
    g.addColorStop(0.0, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.56, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},${(a * 0.52).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, p.rad * 0.96, 0, PI * 2); c.fill();
    c.restore();
  }

  // Pass 3: Soft Warm Autumn-Sunlit Top Rim Highlight
  const hiCol = coolTint ? [238, 240, 236] : [255, 250, 236];
  for (const p of puffs) {
    if (p.t > 0.70) continue;
    c.save();
    c.translate(p.px + 1.0, p.py - 1.0);
    c.rotate(p.tilt);
    c.scale(p.stretch, 0.92);
    const hr = p.rad * 0.82;
    const g = c.createRadialGradient(0, 0, hr * 0.06, 0, 0, hr);
    const a = p.alpha * (1 - p.t * 0.85) * 0.34;
    g.addColorStop(0.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.58, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${(a * 0.40).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, hr, 0, PI * 2); c.fill();
    c.restore();
  }
}

function pixelizeBreathBuffer(bounds) {
  const x0 = max(0, floor(bounds.x0 * BUF_SCALE) - 2);
  const y0 = max(0, floor(bounds.y0 * BUF_SCALE) - 2);
  const x1 = min(BUF_W, round(bounds.x1 * BUF_SCALE) + 2);
  const y1 = min(BUF_H, round(bounds.y1 * BUF_SCALE) + 2);
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 2 || h <= 2) return;

  const img = fctx.getImageData(x0, y0, w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const wy = y0 + py;
    const rowOff = py * w;
    for (let px = 0; px < w; px++) {
      const idx = (rowOff + px) * 4;
      const a = d[idx + 3];
      if (a < 14) {
        d[idx + 3] = 0;
        continue;
      }
      const wx = x0 + px;
      const bNorm = (BAYER4[wy & 3][wx & 3] + 0.5) / 16;
      const normA = a / 255;

      // Crisp, light translucent 16-bit Bayer tiers: 0 / 48 / 98 / 148
      const scaled = normA * 2.95;
      const baseBand = floor(scaled);
      const frac = scaled - baseBand;
      const band = min(3, baseBand + (frac > bNorm ? 1 : 0));

      if (band === 0) {
        d[idx + 3] = 0;
      } else {
        d[idx + 3] = band === 1 ? 48 : band === 2 ? 98 : 148;
        d[idx]     = round(d[idx] / 10) * 10;
        d[idx + 1] = round(d[idx + 1] / 10) * 10;
        d[idx + 2] = round(d[idx + 2] / 10) * 10;
      }
    }
  }
  fctx.putImageData(img, x0, y0);
}

// Master entry point: composites crisp 16-bit Bayer backlit twin-nostril vapor cleanly onto 720x405 stage!
// ZERO stray dots or water droplets — strictly volumetric translucent mountain mist!
export function drawBoarBreathFX(targetCtx, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  // Suppress breath mist cleanly while rapid 3D head-turning/roaring mouth is wide open on non-sigh frames
  if (absHeadYaw(rig) > 0.35) return;
  const steam = clamp(rig.steam || 0, 0, 1.15);
  const sigh = clamp(rig.sigh || 0, 0, 1.15);
  if (steam <= 0.08 && sigh <= 0.06) return;

  const prof = getBreathProfile(rig.fatigue || 0, sigh);
  const { nearNostril, farNostril, mouthSigh } = landmarks;

  const pitchShift = (rig.headPitch || 0) * 0.45;
  const baseNostrilAng = clamp(prof.nostrilAngle + pitchShift, -0.35, 0.58);
  const baseMouthAng   = clamp(prof.mouthAngle   + pitchShift * 0.38, -0.20, 0.62);

  const flowPhase = (rig.breathPhase !== undefined)
    ? rig.breathPhase
    : ((rig.f || 0) * prof.flowSpeed);

  const bounds = { x0: LOGICAL_W, y0: LOGICAL_H, x1: 0, y1: 0 };

  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, BUF_W, BUF_H);
  fctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);
  if (rig.facing < 0 && (rig.yaw === null || rig.yaw === undefined)) {
    fctx.translate(rig.cx * 2, 0);
    fctx.scale(-1, 1);
  }

  const nostrilPower = clamp(max(steam, sigh * 0.80), 0, 1);
  const mouthPower = clamp(
    max(
      sigh * 1.0,
      (prof.fat > 0.36 ? smooth((prof.fat - 0.36) / 0.48) * steam * 0.68 : 0)
    ),
    0, 1
  );

  if (nostrilPower > 0.08) {
    emitPlumeStream(
      fctx, farNostril, baseNostrilAng - 0.07,
      prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
      nostrilPower * 0.80, flowPhase + 0.14, prof,
      { count: 18, scale: 0.82, seed: 3, isMouth: false, coolTint: true, bounds }
    );
  }
  if (mouthPower > 0.06) {
    emitPlumeStream(
      fctx, mouthSigh, baseMouthAng,
      prof.mouthReach, prof.mouthRad0, prof.mouthRad1,
      mouthPower, flowPhase * 0.84 + 0.37, prof,
      { count: 22, scale: 1.0, seed: 19, isMouth: true, coolTint: false, bounds }
    );
  }
  if (nostrilPower > 0.08) {
    emitPlumeStream(
      fctx, nearNostril, baseNostrilAng + 0.08,
      prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
      nostrilPower, flowPhase, prof,
      { count: 20, scale: 1.0, seed: 11, isMouth: false, coolTint: false, bounds }
    );
  }

  fctx.setTransform(1, 0, 0, 1, 0, 0);
  if (rig.facing < 0 && (rig.yaw === null || rig.yaw === undefined)) {
    // Flip bounds for pixelization across cx
    const rx0 = rig.cx * 2 - bounds.x1;
    const rx1 = rig.cx * 2 - bounds.x0;
    bounds.x0 = rx0;
    bounds.x1 = rx1;
  }
  if (bounds.x1 > bounds.x0 && bounds.y1 > bounds.y0) {
    pixelizeBreathBuffer(bounds);
  }

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(fxCanvas, 0, 0);
  targetCtx.restore();
}

function absHeadYaw(rig) {
  return Math.abs(rig.headYaw || 0);
}
