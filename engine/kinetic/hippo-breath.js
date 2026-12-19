// Hippopotamus (XXX Rank · 1,800 kg) Crisp 16-Bit Dual-Nostril Breath & Deep Sigh Engine
// First 16-bit Bayer 4x4 backlit vapor version tuned with:
//   1) Lighter, sheerer transparency (stepped Bayer tiers [0, 52, 108, 162])
//   2) Faster, cleaner dissipation (brisker flowSpeed + steeper tail decay + trimmer reach)
//   - Twin-nostril 3D perspective (far nostril 0.82x cooler, near nostril 1.0x sunlit) + parted mouth sigh
//   - Live anatomical nostril flare dilation + 1px ballistic sparkling water-mist spray
//   - Fatigue (0% -> 100%) + Deep Sigh smoothly control origin drop, angle, size, and mouth sigh cloud

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix, smooth } from './hippo-rig.js?v=20261219_224021_gemini';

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

// Dedicated 720x405 offscreen pixel buffer for crisp 16-bit Bayer-dithered breath vapor
const fxCanvas = document.createElement('canvas');
fxCanvas.width = BUF_W;
fxCanvas.height = BUF_H;
const fctx = fxCanvas.getContext('2d', { willReadFrequently: true });

// 1) Live anatomical nostril flare dilation drawn right on the snout inside bufCanvas (720x405)
export function drawNostrilFlare(c, rig, landmarks) {
  const flare = clamp(max(rig.nostrilFlare || 0, (rig.steam || 0) * 0.85, (rig.sigh || 0) * 0.65));
  if (flare <= 0.08 || !landmarks) return;
  const { nearNostril, farNostril } = landmarks;
  const ang = rig.headPitch || 0;

  const paintHole = (pt, sc) => {
    const rx = (1.5 + flare * 1.05) * sc;
    const ry = (1.1 + flare * 0.85) * sc;
    c.save();
    c.translate(pt[0], pt[1]);
    c.rotate(ang - 0.18);
    c.fillStyle = `rgba(174, 118, 116, ${(flare * 0.42).toFixed(3)})`;
    c.beginPath(); c.ellipse(0, -0.25, rx + 0.75, ry + 0.60, 0, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(28, 17, 20, ${(0.40 + flare * 0.44).toFixed(3)})`;
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI * 2); c.fill();
    c.restore();
  };
  paintHole(farNostril, 0.84);
  paintHole(nearNostril, 1.0);
}

// First-version 16-bit vapor physics tuned slightly lighter & faster-dissipating!
function getBreathProfile(fatigue, sigh) {
  const fat = clamp(fatigue || 0, 0, 1);
  const sg = clamp(sigh || 0, 0, 1);
  const heavy = clamp(max(fat, sg * 0.90), 0, 1);

  return {
    fat,
    sg,
    heavy,
    // Snort (0%): crisp +6° forward -> Combat pant (50%): +20° -> Exhausted sigh (100%): +34° drooping plume
    nostrilAngle: mix(0.10, 0.50, smooth(fat)) + sg * 0.09,
    mouthAngle:   mix(0.24, 0.56, smooth(heavy)) + sg * 0.08,
    // Slightly trimmer reach so breath dissipates cleanly before over-extending
    nostrilReach: mix(22, 54, smooth(fat)) + sg * 14,
    mouthReach:   mix(18, 48, smooth(heavy)) + sg * 16,
    // Organic 16-bit puff radii
    nostrilRad0:  mix(1.4, 2.5, heavy) + sg * 0.4,
    nostrilRad1:  mix(5.6, 12.6, heavy) + sg * 3.0,
    mouthRad0:    mix(2.0, 3.8, heavy) + sg * 0.8,
    mouthRad1:    mix(7.6, 15.8, heavy) + sg * 4.2,
    spread:       mix(0.17, 0.36, heavy) + sg * 0.09,
    // Fresh warm snort curls slightly UP (-5px); exhausted sigh settles gently downward (+11..17px)
    gravDrift:    mix(-5.5, 11.5, smooth(heavy)) + sg * 6.0,
    // ~1.4x brisker flow speed for cleaner, faster dissipation!
    flowSpeed:    mix(0.072, 0.042, smooth(heavy)) * (1 - sg * 0.16),
    // Slightly sheerer vapor density
    density:      mix(0.56, 0.80, heavy),
    dropletCount: round(mix(6, 11, fat) + sg * 4),
  };
}

// Draw one volumetric backlit 3-tone puff stream onto fctx
function emitPlumeStream(c, origin, baseAngle, reach, r0, r1, strength, phase, prof, opts) {
  if (strength <= 0.03) return;
  const {
    count = 24,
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

    // Explosive nozzle launch -> brisk aerodynamic drag curl
    const dist = reach * scale * (1 - pow(1 - t, isMouth ? 2.15 : 2.50));

    const side = (i % 2 === 0 ? 1 : -1);
    const j1 = hash01(seed * 17.3 + i * 9.1) - 0.5;
    const j2 = hash01(seed * 31.7 + i * 5.3) - 0.5;
    const coneW = (0.6 + dist * prof.spread * (0.42 + t * 0.65));
    const curlOsc = sin(t * PI * 1.75 + i * 1.15 + seed) * coneW * 0.50;
    const vortex = side * pow(t, 1.12) * coneW * 0.38 + curlOsc + j1 * coneW * 0.44;

    const droop = pow(t, 1.55) * prof.gravDrift * scale * (isMouth ? 1.18 : 1.0);
    let px = origin[0] + dirX * dist + perpX * vortex + j2 * 1.8;
    let py = origin[1] + dirY * dist + perpY * vortex + droop;

    const floorLimit = GROUND_Y - 4.5;
    if (py > floorLimit) {
      const overflow = py - floorLimit;
      py = floorLimit - overflow * 0.14;
      px += overflow * 0.68;
    }

    const rad = mix(r0, r1, pow(t, 0.72)) * scale * (0.80 + hash01(seed * 43 + i * 3.7) * 0.40);

    // Steeper tail decay -> noticeably faster, cleaner dissipation!
    const birth = smooth(clamp(t / 0.055, 0, 1));
    const decay = pow(max(0, 1 - t * 1.04), isMouth ? 1.85 : 2.05);
    const alpha = clamp(strength * prof.density * birth * decay * (isMouth ? 0.74 : 0.80), 0, 1);
    if (alpha <= 0.02) continue;

    const stretch = mix(isMouth ? 1.45 : 1.85, 1.12, smooth(t));
    const tilt = baseAngle + side * t * 0.40 + (py >= floorLimit - 2 ? -baseAngle * 0.50 : 0);

    puffs.push({ px, py, rad, stretch, tilt, alpha, t });

    const pad = rad * stretch + 4;
    if (px - pad < bounds.x0) bounds.x0 = px - pad;
    if (py - pad < bounds.y0) bounds.y0 = py - pad;
    if (px + pad > bounds.x1) bounds.x1 = px + pad;
    if (py + pad > bounds.y1) bounds.y1 = py + pad;
  }

  // Pass 0: Soft misty launch throat right at nostril/mouth opening (zero rigid sticks!)
  const nozzleSteps = 5;
  for (let s = 0; s < nozzleSteps; s++) {
    const nt = (s + 0.35) / nozzleSteps;
    const d0 = reach * scale * 0.22 * nt;
    let nx = origin[0] + dirX * d0;
    let ny = origin[1] + dirY * d0 + pow(nt, 1.4) * prof.gravDrift * scale * 0.12;
    if (ny > GROUND_Y - 4) ny = GROUND_Y - 4;
    const nr = mix(r0 * 0.75, r0 * 2.0, nt) * scale;
    const na = clamp(strength * prof.density * (1 - nt * 0.48) * 0.48, 0, 1);
    c.save();
    c.translate(nx, ny);
    c.rotate(baseAngle);
    c.scale(1.55, 0.90);
    const ng = c.createRadialGradient(0, 0, nr * 0.08, 0, 0, nr);
    ng.addColorStop(0.0, `rgba(244, 248, 240, ${na.toFixed(3)})`);
    ng.addColorStop(0.6, `rgba(208, 226, 224, ${(na * 0.45).toFixed(3)})`);
    ng.addColorStop(1.0, 'rgba(208, 226, 224, 0)');
    c.fillStyle = ng;
    c.beginPath(); c.arc(0, 0, nr, 0, PI * 2); c.fill();
    c.restore();
    if (nx - nr * 2 < bounds.x0) bounds.x0 = nx - nr * 2;
    if (ny - nr * 2 < bounds.y0) bounds.y0 = ny - nr * 2;
    if (nx + nr * 2 > bounds.x1) bounds.x1 = nx + nr * 2;
    if (ny + nr * 2 > bounds.y1) bounds.y1 = ny + nr * 2;
  }

  // Pass 1: Cool River-Slate Shadow Underbelly
  const shCol = coolTint ? [96, 122, 128] : [112, 138, 142];
  for (const p of puffs) {
    c.save();
    c.translate(p.px - 1.0, p.py + 1.5);
    c.rotate(p.tilt);
    c.scale(p.stretch, 1);
    const g = c.createRadialGradient(0, 0, p.rad * 0.08, 0, 0, p.rad);
    const a = p.alpha * 0.42;
    g.addColorStop(0.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.62, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${(a * 0.48).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, p.rad, 0, PI * 2); c.fill();
    c.restore();
  }

  // Pass 2: Volumetric Mid Mist Core
  const midCol = coolTint ? [196, 214, 214] : [218, 232, 228];
  for (const p of puffs) {
    c.save();
    c.translate(p.px, p.py);
    c.rotate(p.tilt);
    c.scale(p.stretch, 1);
    const g = c.createRadialGradient(0, 0, p.rad * 0.08, 0, 0, p.rad * 0.96);
    const a = p.alpha * 0.50;
    g.addColorStop(0.0, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.56, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},${(a * 0.54).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, p.rad * 0.96, 0, PI * 2); c.fill();
    c.restore();
  }

  // Pass 3: Soft Warm Sunlit Top-Right Rim Highlight
  const hiCol = coolTint ? [232, 240, 232] : [254, 252, 234];
  for (const p of puffs) {
    if (p.t > 0.72) continue;
    c.save();
    c.translate(p.px + 1.1, p.py - 1.1);
    c.rotate(p.tilt);
    c.scale(p.stretch, 0.92);
    const hr = p.rad * 0.84;
    const g = c.createRadialGradient(0, 0, hr * 0.06, 0, 0, hr);
    const a = p.alpha * (1 - p.t * 0.85) * 0.34;
    g.addColorStop(0.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.58, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${(a * 0.42).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, hr, 0, PI * 2); c.fill();
    c.restore();
  }
}

// Convert smooth cloud buffer into crisp 16-bit Bayer 4x4 translucent pixel bands (tuned ~25% sheerer!)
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
      if (a < 12) {
        d[idx + 3] = 0;
        continue;
      }
      const wx = x0 + px;
      const bNorm = (BAYER4[wy & 3][wx & 3] + 0.5) / 16;
      const normA = a / 255;

      // Crisp, lightly translucent 16-bit Bayer tiers: 0 / 52 / 108 / 162 (~25% sheerer than original!)
      const scaled = normA * 3.05;
      const baseBand = floor(scaled);
      const frac = scaled - baseBand;
      const band = min(3, baseBand + (frac > bNorm ? 1 : 0));

      if (band === 0) {
        d[idx + 3] = 0;
      } else {
        d[idx + 3] = band === 1 ? 52 : band === 2 ? 108 : 162;
        d[idx]     = round(d[idx] / 10) * 10;
        d[idx + 1] = round(d[idx + 1] / 10) * 10;
        d[idx + 2] = round(d[idx + 2] / 10) * 10;
      }
    }
  }
  fctx.putImageData(img, x0, y0);
}

// Sparkling 1px ballistic aerosol water-mist spray droplets on nostrils & sighing mouth
function drawMistDroplets(c, origin, baseAngle, strength, phase, prof, count, seed, isMouth) {
  if (strength <= 0.14) return;
  c.save();
  for (let i = 0; i < count; i++) {
    const raw = (phase * 1.55 + i / count + hash01(seed + i * 7.3) * 0.25) % 1;
    const t = raw < 0 ? raw + 1 : raw;
    if (t > 0.78) continue;

    const spreadA = (hash01(seed * 11 + i * 13.7) - 0.5) * (isMouth ? 0.48 : 0.40);
    const spd = (isMouth ? 18 : 30) * (0.65 + hash01(seed * 23 + i * 5.1) * 0.60) * mix(1.05, 0.84, prof.heavy);
    const ang = baseAngle + spreadA;
    const px = origin[0] + cos(ang) * spd * t;
    const py = origin[1] + sin(ang) * spd * t + 0.5 * (isMouth ? 34 : 24) * t * t;
    if (py > GROUND_Y - 1) continue;

    c.globalAlpha = clamp(strength * (1 - t / 0.78) * (isMouth ? 0.52 : 0.68), 0, 1);
    c.fillStyle = i % 3 === 0 ? '#ffffff' : '#d5eceb';
    const pw = (t < 0.30 && !isMouth) ? 2 : 1;
    c.fillRect(round(px * BUF_SCALE), round(py * BUF_SCALE), pw, 1);
  }
  c.restore();
}

// Master entry point: composites crisp translucent 16-bit twin-nostril breath + deep sigh directly onto 720x405 stage!
export function drawHippoBreathFX(targetCtx, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  const steam = clamp(rig.steam || 0, 0, 1.25);
  const sigh = clamp(rig.sigh || 0, 0, 1.2);
  if (steam <= 0.03 && sigh <= 0.03) return;

  const prof = getBreathProfile(rig.fatigue || 0, sigh);
  const { nearNostril, farNostril, mouthSigh } = landmarks;

  const pitchShift = (rig.headPitch || 0) * 0.42;
  const baseNostrilAng = clamp(prof.nostrilAngle + pitchShift, 0.04, 0.58);
  const baseMouthAng   = clamp(prof.mouthAngle   + pitchShift * 0.38, 0.18, 0.64);

  const flowPhase = (rig.breathPhase !== undefined)
    ? rig.breathPhase
    : ((rig.f || 0) * prof.flowSpeed);

  const bounds = { x0: LOGICAL_W, y0: LOGICAL_H, x1: 0, y1: 0 };

  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, BUF_W, BUF_H);
  fctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  const nostrilPower = clamp(max(steam, sigh * 0.86), 0, 1);
  const mouthPower = clamp(
    max(
      sigh * 1.0,
      (prof.fat > 0.34 ? smooth((prof.fat - 0.34) / 0.50) * steam * 0.72 : 0)
    ),
    0, 1
  );

  // 1) Far nostril plume (recessed cooler 0.82x perspective jet)
  if (nostrilPower > 0.03) {
    emitPlumeStream(
      fctx, farNostril, baseNostrilAng - 0.07,
      prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
      nostrilPower * 0.85, flowPhase + 0.14, prof,
      { count: 22, scale: 0.82, seed: 3, isMouth: false, coolTint: true, bounds }
    );
  }

  // 2) Mouth sigh / heavy panting vapor cloud
  if (mouthPower > 0.03) {
    emitPlumeStream(
      fctx, mouthSigh, baseMouthAng,
      prof.mouthReach, prof.mouthRad0, prof.mouthRad1,
      mouthPower, flowPhase * 0.84 + 0.37, prof,
      { count: 26, scale: 1.0, seed: 19, isMouth: true, coolTint: false, bounds }
    );
  }

  // 3) Near nostril plume (closest sunlit jet)
  if (nostrilPower > 0.03) {
    emitPlumeStream(
      fctx, nearNostril, baseNostrilAng + 0.08,
      prof.nostrilReach, prof.nostrilRad0, prof.nostrilRad1,
      nostrilPower, flowPhase, prof,
      { count: 24, scale: 1.0, seed: 11, isMouth: false, coolTint: false, bounds }
    );
  }

  // Crisp translucent 16-bit Bayer 4x4 pixel-art quantization on native 720x405 grid
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bounds.x1 > bounds.x0 && bounds.y1 > bounds.y0) {
    pixelizeBreathBuffer(bounds);
  }

  // Subtle sparkling 1px water-mist spray droplets
  if (nostrilPower > 0.16) {
    drawMistDroplets(fctx, farNostril, baseNostrilAng - 0.08, nostrilPower * 0.72, flowPhase + 0.2, prof, Math.ceil(prof.dropletCount * 0.5), 41, false);
    drawMistDroplets(fctx, nearNostril, baseNostrilAng + 0.08, nostrilPower, flowPhase, prof, prof.dropletCount, 73, false);
  }
  if (mouthPower > 0.38) {
    drawMistDroplets(fctx, mouthSigh, baseMouthAng + 0.10, mouthPower * 0.75, flowPhase * 0.85, prof, round(3 + prof.sg * 4), 109, true);
  }

  // Blit crisp 720x405 breath FX at exact 1:1 native pixels onto 720x405 stage canvas
  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(fxCanvas, 0, 0);
  targetCtx.restore();
}
