// Hippopotamus (XXX Rank · 1,800 kg) 16-Bit Aquatic River Surface, Submerged Masking & Splash FX
// Powers the 6 Hippo-exclusive aquatic motions:
//   26 water_ambush · 27 water_breach · 28 river_run · 29 ear_spin · 30 water_snort · 31 river_enter

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp, mix } from './hippo-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, abs, floor, round } = Math;

const rnd = (k) => {
  const v = sin(k * 73.19 + 11.41) * 31991.73;
  return v - floor(v);
};

// Back-layer river fill behind the hippo (merges seamlessly with savanna/canyon sky!)
export function drawWaterBackdrop(c, rig, scrollX = 0) {
  const w = rig.water;
  if (!w) return;
  const wy = round(w.level ?? 186);
  const f = rig.f || 0;

  c.save();
  // Deep sunlit African river body reaching from waterline to bottom of frame
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#3e7d82');
  g.addColorStop(0.18, '#2d636b');
  g.addColorStop(0.55, '#1e4a52');
  g.addColorStop(1.00, '#133138');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Crisp sunlit water horizon line
  c.fillStyle = '#89c4be';
  c.fillRect(0, wy, LOGICAL_W, 1.5);

  // Subtle horizontal river shimmer bands scrolling with travel
  for (let i = 0; i < 24; i++) {
    const sy = wy + 3 + (i % 8) * 4.5 + floor(rnd(i * 11) * 3);
    const sx = (((rnd(i * 19) * LOGICAL_W - scrollX * (0.45 + (i % 3) * 0.18) + f * 0.22) % (LOGICAL_W + 40)) + LOGICAL_W + 40) % (LOGICAL_W + 40) - 20;
    const sw = 10 + floor(rnd(i * 29) * 26);
    c.fillStyle = i % 3 === 0 ? 'rgba(235, 226, 174, 0.34)' : 'rgba(136, 198, 198, 0.32)';
    c.fillRect(round(sx), round(sy), sw, 1);
  }

  // Faint submerged riverbed floor stones visible near bottom during river_run
  if (w.riverbed) {
    c.fillStyle = 'rgba(28, 44, 42, 0.55)';
    c.fillRect(0, GROUND_Y - 2, LOGICAL_W, LOGICAL_H - GROUND_Y + 2);
    for (let i = 0; i < 22; i++) {
      const px = (((i * 28 - scrollX) % (LOGICAL_W + 30)) + LOGICAL_W + 30) % (LOGICAL_W + 30) - 15;
      c.fillStyle = i % 2 === 0 ? '#27403e' : '#35534e';
      c.fillRect(round(px), GROUND_Y + (i % 3) * 4, 8 + (i % 4) * 3, 2);
    }
  }
  c.restore();
}

// Tapered jagged water-jet ribbon (wide translucent seafoam base -> sharp ragged crest, ZERO round snowballs!)
function drawWaterJet(c, x0, y0, x1, y1, wBase, colBase, colTip, alpha) {
  if (alpha < 0.04) return;
  const dx = x1 - x0, dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  c.save();
  c.globalAlpha = alpha;
  // Teal-seafoam main sheet tapering cleanly to ragged tip
  c.fillStyle = colBase;
  c.beginPath();
  c.moveTo(x0 + nx * wBase, y0 + ny * wBase);
  c.quadraticCurveTo(x0 + dx * 0.52 + nx * (wBase * 0.65), y0 + dy * 0.52 + ny * (wBase * 0.65), x1, y1);
  c.quadraticCurveTo(x0 + dx * 0.48 - nx * (wBase * 0.48), y0 + dy * 0.48 - ny * (wBase * 0.48), x0 - nx * wBase, y0 - ny * wBase);
  c.closePath();
  c.fill();
  // Crisp white aerated foam leading edge
  c.fillStyle = colTip;
  c.beginPath();
  c.moveTo(x0 + dx * 0.35 + nx * (wBase * 0.42), y0 + dy * 0.35 + ny * (wBase * 0.42));
  c.lineTo(x1, y1);
  c.lineTo(x0 + dx * 0.45 - nx * (wBase * 0.16), y0 + dy * 0.45 - ny * (wBase * 0.16));
  c.closePath();
  c.fill();
  c.restore();
}

// Irregular waterline foam crown polygon hugging wy (replaces round cartoon puffs!)
function drawWaveCrown(c, cx, wy, halfW, maxH, seed, alpha) {
  if (alpha < 0.04 || halfW < 3) return;
  const segs = 12;
  c.save();
  // Translucent teal surge sheet
  c.globalAlpha = alpha * 0.72;
  c.fillStyle = '#6db8ba';
  c.beginPath();
  c.moveTo(cx - halfW, wy + 2);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = cx - halfW + t * halfW * 2;
    const env = sin(t * PI);
    const jagged = 0.42 + rnd(seed + i * 19) * 0.75;
    const y = wy - env * maxH * jagged;
    c.lineTo(round(x), round(y));
  }
  c.lineTo(cx + halfW, wy + 2);
  c.closePath();
  c.fill();

  // Jagged bright white foam crest along the upper edge
  c.globalAlpha = alpha * 0.90;
  c.fillStyle = '#e8fbfa';
  c.beginPath();
  c.moveTo(cx - halfW * 0.85, wy);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const x = cx - halfW + t * halfW * 2;
    const env = sin(t * PI);
    const jagged = 0.42 + rnd(seed + i * 19) * 0.75;
    const y = wy - env * maxH * jagged;
    c.lineTo(round(x), round(y));
  }
  for (let i = segs - 1; i >= 1; i--) {
    const t = i / segs;
    const x = cx - halfW + t * halfW * 2;
    const env = sin(t * PI);
    const jagged = 0.42 + rnd(seed + i * 19) * 0.75;
    const y = wy - env * maxH * jagged + 2.5 + env * 2.5;
    c.lineTo(round(x), round(y));
  }
  c.closePath();
  c.fill();
  c.restore();
}

// Sparkling parabolic water droplet with tiny velocity streak
function drawDroplet(c, x, y, vx, vy, sz, alpha) {
  if (alpha < 0.05) return;
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = '#bfe7e8';
  c.fillRect(round(x - vx * 0.04), round(y - vy * 0.04), max(1, round(sz * 0.8)), max(1, round(sz * 0.8)));
  c.fillStyle = '#f2ffff';
  c.fillRect(round(x), round(y), max(1.5, sz), max(1.5, sz));
  c.restore();
}

// Foreground translucent river overlay drawn AFTER the hippo!
// Submerges lower body under realistic tinted river water while faintly showing the massive lurking shadow,
// plus animated meniscus foam, expanding ripples, explosive breach plumes, bow waves, and ear-spin spray!
export function drawWaterForeground(c, rig, landmarks, scrollX = 0, showFx = true) {
  const w = rig.water;
  if (!w) return;
  const wy = round(w.level ?? 186);
  const f = rig.f || 0;
  const alphaTint = w.opacity ?? 0.76;
  const cx = rig.cx;

  c.save();

  // 1) Translucent foreground river sheet covering y >= wy (faintly reveals submerged 1.8-ton silhouette!)
  const fg = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  fg.addColorStop(0.00, `rgba(42, 102, 110, ${(alphaTint * 0.86).toFixed(2)})`);
  fg.addColorStop(0.24, `rgba(30, 80, 88, ${(alphaTint * 0.96).toFixed(2)})`);
  fg.addColorStop(0.65, `rgba(21, 60, 68, ${min(0.96, alphaTint + 0.12).toFixed(2)})`);
  fg.addColorStop(1.00, `rgba(14, 42, 50, 0.96)`);
  c.fillStyle = fg;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Subtle submerged dark mass hint directly under water surface when lurking/swimming
  if (w.shadowHint) {
    c.save();
    c.globalAlpha = w.shadowHint * 0.30;
    c.fillStyle = '#0c2329';
    c.beginPath();
    c.ellipse(round(cx + 8), round(wy + 16), 84, 15, 0, 0, PI * 2);
    c.fill();
    c.restore();
  }

  // 2) Animated wavy meniscus waterline & contact foam where hippo breaks the surface
  const spanL = w.spanL ?? (cx - 64);
  const spanR = w.spanR ?? (cx + 118);
  for (let x = round(spanL); x <= round(spanR); x += 4) {
    const wave = sin(x * 0.11 + f * 0.16) * 1.2;
    const edgeFade = sin(clamp((x - spanL) / max(1, spanR - spanL)) * PI);
    if (edgeFade < 0.08) continue;
    c.globalAlpha = edgeFade * 0.72;
    c.fillStyle = '#89cbc8';
    c.fillRect(x, round(wy + wave), 4, 1.5);
    if ((x + floor(f * 0.5)) % 12 < 5) {
      c.globalAlpha = edgeFade * 0.88;
      c.fillStyle = '#e5fbfa';
      c.fillRect(x, round(wy + wave - 0.6), 3, 1.2);
    }
  }

  // 3) Expanding concentric surface ripples around submerged head/body
  const ripAmt = w.ripple ?? 0.6;
  if (ripAmt > 0.05) {
    const ripCx = w.rippleX ?? (rig.headSocket[0] + 18);
    for (let i = 0; i < 3; i++) {
      const ph = ((f * 0.022 + i * 0.33) % 1);
      const rx = 20 + ph * 86;
      const ry = 2.4 + ph * 7.2;
      c.globalAlpha = (1 - ph) * ripAmt * 0.65;
      c.strokeStyle = i % 2 === 0 ? '#d8f6f5' : '#7ec2c2';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(round(ripCx), round(wy + 2 + ph * 4), rx, ry, 0, 0, PI);
      c.stroke();
    }
  }

  // 4) Foreground surface shimmer glints
  c.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    const sy = wy + 6 + (i % 7) * 8;
    const sx = (((rnd(i * 41) * LOGICAL_W - scrollX * (0.7 + (i % 3) * 0.25) - f * 0.35) % (LOGICAL_W + 40)) + LOGICAL_W + 40) % (LOGICAL_W + 40) - 20;
    const sw = 8 + floor(rnd(i * 53) * 20);
    c.fillStyle = i % 3 === 0 ? 'rgba(218, 248, 246, 0.28)' : 'rgba(98, 166, 170, 0.26)';
    c.fillRect(round(sx), round(sy), sw, 1);
  }

  if (!showFx) {
    c.restore();
    return;
  }

  // 5) Explosive Breach / Plunge Splash Curtain (Jagged Waterline Crown + Chaotic Tapered Spray Jets + Sparkling Droplets!)
  if (w.splash && w.splash.life > 0.04) {
    const sp = w.splash;
    const life = clamp(sp.life);
    const prog = 1 - life;
    const sx = sp.x ?? (cx + 42);
    const sc = sp.scale ?? 1.0;

    // 5a) Wide churning waterline foam crown hugging wy
    const crownEnv = sin(clamp(prog * 1.15) * PI) * Math.pow(life, 0.35);
    drawWaveCrown(c, sx, wy, (28 + prog * 48) * sc, (14 + sin(prog * PI) * 16) * sc, floor(sx), crownEnv * 0.92);

    // 5b) Chaotic asymmetrical tapered water-jet ribbons erupting from the waterline (ZERO soap-bubble beads!)
    const jetN = round(11 * sc);
    for (let i = 0; i < jetN; i++) {
      const seed = i * 53 + 11;
      const r = rnd(seed);
      const u = clamp((prog - (i % 3) * 0.04) / (0.68 + r * 0.32));
      if (u <= 0 || u >= 1) continue;
      const spread = (r - 0.5) * 2.0; // -1..+1 irregular
      const baseX = sx + spread * (18 + rnd(seed + 5) * 32) * sc;
      const reachX = spread * (16 + rnd(seed + 7) * 36) * u * sc;
      const peakH = (16 + rnd(seed + 13) * 36 * (1 - abs(spread) * 0.45)) * sc;
      const tipY = wy - 4 * u * (1 - u * 0.78) * peakH;
      const wBase = (2.6 + rnd(seed + 17) * 3.2) * (1 - u * 0.45) * sc;
      const a = sin(u * PI) * Math.pow(1 - u, 0.45) * 0.86;
      drawWaterJet(c, baseX, wy + 1, baseX + reachX, tipY, wBase, '#74c1c2', '#f0ffff', a);
    }

    // 5c) High-arc mixed-size sparkling water droplets bursting outward under gravity
    const dropN = round(26 * sc);
    for (let i = 0; i < dropN; i++) {
      const seed = i * 37 + 19;
      const r = rnd(seed);
      const u = clamp((prog - (i % 4) * 0.035) / (0.74 + r * 0.26));
      if (u <= 0 || u >= 1) continue;
      const dir = (r - 0.5) * 2;
      const vx = dir * (44 + rnd(seed + 3) * 72) * sc;
      const vy = -(38 + rnd(seed + 7) * 66) * sc;
      const px = sx + vx * u;
      const py = wy - 2 + vy * u + 84 * u * u * sc;
      if (py > wy + 6) continue;
      drawDroplet(c, px, py, vx, vy + 168 * u * sc, 1.1 + rnd(seed + 11) * 1.6, clamp((1 - u) * 2.4));
    }
  }

  // 6) Bow Wave & Riverbed Gallop Spray (jagged surging bow-crest hugging wy + spray streaks!)
  if (w.bowWave > 0.05) {
    const bw = clamp(w.bowWave);
    const bx = rig.headSocket[0] + 18;
    drawWaveCrown(c, bx - 6, wy, 28 * bw, 11 * bw, floor(f * 0.25) * 7, 0.84 * bw);
    for (let i = 0; i < 6; i++) {
      const ph = ((f * 0.095 + rnd(i * 29)) % 1);
      const x0 = bx + 6 - ph * 34;
      const tipX = x0 - (10 + rnd(i * 17) * 14) * ph;
      const tipY = wy - sin(ph * PI) * (10 + rnd(i * 13) * 12) * bw;
      drawWaterJet(c, x0, wy + 1, tipX, tipY, 2.2 * (1 - ph * 0.4), '#74c1c2', '#efffff', sin(ph * PI) * 0.72 * bw);
    }
    for (let i = 0; i < 10; i++) {
      const ph = ((f * 0.11 + rnd(i * 23)) % 1);
      const vx = -(22 + rnd(i * 17) * 42);
      const vy = -(20 + rnd(i * 31) * 30);
      const px = bx + 8 + vx * ph;
      const py = wy - 2 + vy * ph + 54 * ph * ph;
      if (py <= wy + 4) drawDroplet(c, px, py, vx, vy + 108 * ph, 1.3, sin(ph * PI) * 0.9 * bw);
    }
  }

  // 7) Water-Surface Snort Mist & Ripple Burst (during 30 water_snort)
  if (w.snortSpray > 0.05 && landmarks) {
    const ss = clamp(w.snortSpray);
    const [nx, ny] = landmarks.nearNostril;
    drawWaveCrown(c, nx + 26, wy, 22 * ss, 8 * ss, floor(f * 0.3) * 11, ss * 0.72);
    for (let i = 0; i < 14; i++) {
      const ph = ((f * 0.10 + rnd(i * 41)) % 1);
      const vx = 24 + rnd(i * 19) * 62;
      const vy = -15 + rnd(i * 29) * 18;
      const px = nx + vx * ph;
      const py = min(wy + 1, ny + vy * ph + 36 * ph * ph);
      drawDroplet(c, px, py, vx, vy + 72 * ph, 1.2 + (i % 2) * 0.6, (1 - ph) * ss * 0.92);
    }
  }

  c.restore();
}

// Ear-Spin Centrifugal Sparkling Water Droplets (works on land or water during 29 ear_spin!)
export function drawEarSpinSpray(c, rig, headEarPos, showFx = true) {
  if (!showFx || !rig.earSpin || rig.earSpin < 0.05 || !headEarPos) return;
  const amt = clamp(rig.earSpin);
  const f = rig.f || 0;
  c.save();
  for (const [ex, ey] of headEarPos) {
    for (let i = 0; i < 7; i++) {
      const ph = ((f * 0.14 + rnd(i * 53 + ex)) % 1);
      const ang = -PI * 0.95 + (i / 6) * PI * 1.1 + sin(f * 0.6 + i) * 0.2;
      const spd = 22 + rnd(i * 19) * 28;
      const vx = cos(ang) * spd;
      const vy = sin(ang) * spd - 8;
      const px = ex + vx * ph;
      const py = ey + vy * ph + 36 * ph * ph;
      drawDroplet(c, px, py, vx, vy + 72 * ph, 1.3 + (i % 2) * 0.6, sin(ph * PI) * amt * 0.92);
    }
  }
  c.restore();
}
