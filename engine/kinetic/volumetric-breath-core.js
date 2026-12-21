// Shared 16-Bit Volumetric Backlit Bayer 4x4 Cold/Warm Breath Mist Core (720x405 Offscreen Buffer)
// Eliminates scattered 1px nostril water-droplet artifacts across all kinetic wild animals while
// preserving each species' authentic atmospheric tint, nostril/mouth/trunk-tip geometry & fatigue response.

const { sin, cos, PI, min, max, floor, round, pow } = Math;

const LOGICAL_W = 480;
const LOGICAL_H = 270;
const BUF_SCALE = 1.5;
const BUF_W = round(LOGICAL_W * BUF_SCALE); // 720
const BUF_H = round(LOGICAL_H * BUF_SCALE); // 405

const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const fxCanvas = document.createElement('canvas');
fxCanvas.width = BUF_W;
fxCanvas.height = BUF_H;
const fctx = fxCanvas.getContext('2d', { willReadFrequently: true });

function emitVolumetricStream(c, origin, baseAngle, reach, r0, r1, strength, phase, prof, opts) {
  if (strength <= 0.04 || !origin) return;
  const {
    count = 18,
    scale = 1.0,
    seed = 1,
    isMouth = false,
    groundY = 224,
    shCol = [122, 134, 144],
    midCol = [228, 234, 238],
    hiCol = [255, 250, 238],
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

    const dist = reach * scale * (1 - pow(1 - t, isMouth ? 2.15 : 2.50));
    const side = (i % 2 === 0 ? 1 : -1);
    const j1 = hash01(seed * 17.3 + i * 9.1) - 0.5;
    const j2 = hash01(seed * 31.7 + i * 5.3) - 0.5;
    const coneW = (0.55 + dist * prof.spread * (0.42 + t * 0.62));
    const curlOsc = sin(t * PI * 1.75 + i * 1.15 + seed) * coneW * 0.46;
    const vortex = side * pow(t, 1.12) * coneW * 0.34 + curlOsc + j1 * coneW * 0.40;

    const droop = pow(t, 1.48) * prof.gravDrift * scale * (isMouth ? 1.12 : 1.0);
    let px = origin[0] + dirX * dist + perpX * vortex + j2 * 1.5;
    let py = origin[1] + dirY * dist + perpY * vortex + droop;

    const floorLimit = groundY - 4.5;
    if (py > floorLimit) {
      const overflow = py - floorLimit;
      py = floorLimit - overflow * 0.14;
      px += overflow * 0.62;
    }

    const rad = mix(r0, r1, pow(t, 0.72)) * scale * (0.80 + hash01(seed * 43 + i * 3.7) * 0.36);
    const birth = smooth(clamp(t / 0.06, 0, 1));
    const decay = pow(max(0, 1 - t * 1.08), isMouth ? 1.88 : 2.12);
    const alpha = clamp(strength * prof.density * birth * decay * (isMouth ? 0.72 : 0.78), 0, 1);
    if (alpha <= 0.025) continue;

    const stretch = mix(isMouth ? 1.40 : 1.72, 1.10, smooth(t));
    const tilt = baseAngle + side * t * 0.36 + (py >= floorLimit - 2 ? -baseAngle * 0.48 : 0);

    puffs.push({ px, py, rad, stretch, tilt, alpha, t });

    const pad = rad * stretch + 4;
    if (px - pad < bounds.x0) bounds.x0 = px - pad;
    if (py - pad < bounds.y0) bounds.y0 = py - pad;
    if (px + pad > bounds.x1) bounds.x1 = px + pad;
    if (py + pad > bounds.y1) bounds.y1 = py + pad;
  }

  // Pass 0: Soft launch throat right at nostril / mouth / trunk-tip exit
  for (let s = 0; s < 4; s++) {
    const nt = (s + 0.35) / 4;
    const d0 = reach * scale * 0.20 * nt;
    let nx = origin[0] + dirX * d0;
    let ny = min(groundY - 4, origin[1] + dirY * d0 + pow(nt, 1.4) * prof.gravDrift * scale * 0.12);
    const nr = mix(r0 * 0.75, r0 * 1.85, nt) * scale;
    const na = clamp(strength * prof.density * (1 - nt * 0.50) * 0.44, 0, 1);
    c.save();
    c.translate(nx, ny);
    c.rotate(baseAngle);
    c.scale(1.48, 0.88);
    const ng = c.createRadialGradient(0, 0, nr * 0.08, 0, 0, nr);
    ng.addColorStop(0.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${na.toFixed(3)})`);
    ng.addColorStop(0.6, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},${(na * 0.44).toFixed(3)})`);
    ng.addColorStop(1.0, `rgba(${midCol[0]},${midCol[1]},${midCol[2]},0)`);
    c.fillStyle = ng;
    c.beginPath(); c.arc(0, 0, nr, 0, PI * 2); c.fill();
    c.restore();
    if (nx - nr * 2 < bounds.x0) bounds.x0 = nx - nr * 2;
    if (ny - nr * 2 < bounds.y0) bounds.y0 = ny - nr * 2;
    if (nx + nr * 2 > bounds.x1) bounds.x1 = nx + nr * 2;
    if (ny + nr * 2 > bounds.y1) bounds.y1 = ny + nr * 2;
  }

  // Pass 1: Cool Atmospheric Underbelly Shadow
  for (const p of puffs) {
    c.save();
    c.translate(p.px - 0.9, p.py + 1.3);
    c.rotate(p.tilt);
    c.scale(p.stretch, 1);
    const g = c.createRadialGradient(0, 0, p.rad * 0.08, 0, 0, p.rad);
    const a = p.alpha * 0.36;
    g.addColorStop(0.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.62, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},${(a * 0.46).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${shCol[0]},${shCol[1]},${shCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, p.rad, 0, PI * 2); c.fill();
    c.restore();
  }

  // Pass 2: Volumetric Mid Mist Core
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

  // Pass 3: Warm Backlit Rim Highlight
  for (const p of puffs) {
    if (p.t > 0.72) continue;
    c.save();
    c.translate(p.px + 0.9, p.py - 1.0);
    c.rotate(p.tilt);
    c.scale(p.stretch, 0.92);
    const hr = p.rad * 0.82;
    const g = c.createRadialGradient(0, 0, hr * 0.06, 0, 0, hr);
    const a = p.alpha * (1 - p.t * 0.84) * 0.36;
    g.addColorStop(0.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${a.toFixed(3)})`);
    g.addColorStop(0.58, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},${(a * 0.42).toFixed(3)})`);
    g.addColorStop(1.0, `rgba(${hiCol[0]},${hiCol[1]},${hiCol[2]},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, hr, 0, PI * 2); c.fill();
    c.restore();
  }
}

function quantizeBayerBounds(bounds, tiers = [48, 98, 148]) {
  const x0 = max(0, floor(bounds.x0 * BUF_SCALE) - 2);
  const y0 = max(0, floor(bounds.y0 * BUF_SCALE) - 2);
  const x1 = min(BUF_W, round(bounds.x1 * BUF_SCALE) + 2);
  const y1 = min(BUF_H, round(bounds.y1 * BUF_SCALE) + 2);
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 2 || h <= 2) return;

  const img = fctx.getImageData(x0, y0, w, h);
  const d = img.data;
  const [t1, t2, t3] = tiers;

  for (let py = 0; py < h; py++) {
    const wy = y0 + py;
    const rowOff = py * w;
    for (let px = 0; px < w; px++) {
      const idx = (rowOff + px) * 4;
      const a = d[idx + 3];
      if (a < 14) { d[idx + 3] = 0; continue; }
      const wx = x0 + px;
      const bNorm = (BAYER4[wy & 3][wx & 3] + 0.5) / 16;
      const scaled = (a / 255) * 2.95;
      const baseBand = floor(scaled);
      const band = min(3, baseBand + ((scaled - baseBand) > bNorm ? 1 : 0));
      if (band === 0) {
        d[idx + 3] = 0;
      } else {
        d[idx + 3] = band === 1 ? t1 : (band === 2 ? t2 : t3);
        d[idx]     = round(d[idx] / 10) * 10;
        d[idx + 1] = round(d[idx + 1] / 10) * 10;
        d[idx + 2] = round(d[idx + 2] / 10) * 10;
      }
    }
  }
  fctx.putImageData(img, x0, y0);
}

/**
 * Render species-customized volumetric backlit Bayer 4x4 mist onto targetCtx in its CURRENT logical coordinate space.
 * streams: Array<{ origin: [x,y], angle: rad, reach, r0, r1, strength, phase, count?, scale?, seed?, isMouth?, shCol?, midCol?, hiCol? }>
 */
export function renderVolumetricMist(targetCtx, streams, cfg = {}) {
  const active = streams.filter((s) => s && s.origin && (s.strength || 0) > 0.04);
  if (!active.length) return;

  const groundY = cfg.groundY ?? 224;
  const prof = {
    spread: cfg.spread ?? 0.26,
    gravDrift: cfg.gravDrift ?? -6.5,
    density: cfg.density ?? 0.70,
  };

  const bounds = { x0: LOGICAL_W, y0: LOGICAL_H, x1: 0, y1: 0 };
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, BUF_W, BUF_H);
  fctx.setTransform(BUF_SCALE, 0, 0, BUF_SCALE, 0, 0);

  for (const s of active) {
    emitVolumetricStream(
      fctx, s.origin, s.angle, s.reach, s.r0, s.r1, s.strength, s.phase, prof,
      {
        count: s.count ?? 18,
        scale: s.scale ?? 1.0,
        seed: s.seed ?? 7,
        isMouth: !!s.isMouth,
        groundY,
        shCol: s.shCol || cfg.shCol || [122, 134, 144],
        midCol: s.midCol || cfg.midCol || [228, 234, 238],
        hiCol: s.hiCol || cfg.hiCol || [255, 250, 238],
        bounds,
      }
    );
  }

  fctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bounds.x1 > bounds.x0 && bounds.y1 > bounds.y0) {
    quantizeBayerBounds(bounds, cfg.tiers || [48, 98, 148]);
    // Tightly blit ONLY into targetCtx's active logical coordinate space (auto-honors 1.0x, 1.5x, flip & zoom!)
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.drawImage(fxCanvas, 0, 0, BUF_W, BUF_H, 0, 0, LOGICAL_W, LOGICAL_H);
    targetCtx.restore();
  }
}
