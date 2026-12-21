// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg · 12 cm Razor Tusks · 48 km/h Bullet Charge)
// OHTANI-GRADE 5-LAYER LUMINOUS SAKUGA ACTION FX ENGINE (ZERO PPT FX, ZERO CHUNKY NOODLE RIBBONS!)
//   - Linear-gradient tail-to-head 3-layer screen-blended luminous tusk ribbons (ember -> gold -> white-hot blade!)
//   - 5 fine gleaming blade & air-cut hairline tracks + 15 peeling micro-shimmer spark streaks
//   - Asymmetric Ohtani directional apex impact flash (radial volumetric glow + tilted shock ring + 13 razor needles + 34 glowing sparks!)
//   - Refined translucent loam/chalk bursts & directional earth shards (replaces chunky cartoon mud circles!)
//   - Supersonic bullet-charge aerodynamic shock cone & trailing slipstream wisps for Makhachev-style "피융팡!!!!" launches!

import { GROUND_Y, clamp } from './boar-rig.js?v=20261221_092647_codex';
import { drawBoarBreathFX } from './boar-breath.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, round, pow } = Math;
const TAU = PI * 2;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const randO = (i) => {
  const h = sin(i * 74.231 + 9.1) * 5013.554;
  return h - Math.floor(h);
};

function drawSoftGlow(c, x, y, rx, ry, hex6, opacity = 1, tilt = 0) {
  if (opacity <= 0.01 || rx <= 0 || ry <= 0) return;
  c.save();
  c.globalAlpha *= clamp(opacity, 0, 1);
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0.00, `${hex6}ff`);
  g.addColorStop(0.28, `${hex6}70`);
  g.addColorStop(0.62, `${hex6}22`);
  g.addColorStop(1.00, `${hex6}00`);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function drawPathStroke(c, pts, col, width, alpha) {
  if (!pts || pts.length < 2 || alpha <= 0.01) return;
  c.save();
  c.strokeStyle = col;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = width;
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.restore();
}

function drawOhtaniShard(c, x, y, x2, y2, width, col, alpha) {
  if (alpha <= 0.01) return;
  const d = hypot(x2 - x, y2 - y) || 0.01;
  const a = width * (y2 - y) / d;
  const b = width * (x - x2) / d;
  c.save();
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x + a, y + b);
  c.lineTo(x2, y2);
  c.lineTo(x - a, y - b);
  c.lineTo(x - (x2 - x) * 0.20, y - (y2 - y) * 0.20);
  c.closePath();
  c.fill();
  c.restore();
}

function drawSakugaShard(c, p, q, w, col) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const d = hypot(dx, dy) || 1;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  c.quadraticCurveTo(p[0] + dx * 0.27 - (dy / d) * w, p[1] + dy * 0.27 + (dx / d) * w, q[0], q[1]);
  c.quadraticCurveTo(p[0] + dx * 0.27 + (dy / d) * w * 0.65, p[1] + dy * 0.27 - (dx / d) * w * 0.65, p[0], p[1]);
  c.closePath();
  c.fill();
}

function drawTaperedRibbon(c, cx, cy, r, a0, a1, maxThick, fill) {
  const steps = 16;
  const outer = [], inner = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = a0 + (a1 - a0) * t;
    const w = maxThick * pow(sin(t * PI), 1.45);
    outer.push([cx + cos(ang) * (r + w * 0.55), cy + sin(ang) * (r + w * 0.55)]);
    inner.push([cx + cos(ang) * (r - w * 0.45), cy + sin(ang) * (r - w * 0.45)]);
  }
  c.beginPath();
  c.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(outer[i][0], outer[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// =========================================================================
// OHTANI-GRADE ASYMMETRIC DIRECTIONAL APEX IMPACT FLASH (REFINED SAKUGA!)
// Radial volumetric ember-gold flare + tilted shock ellipse + 13 razor needles + 34 glowing micro-sparks!
// =========================================================================
export function drawOhtaniApexFlash(c, flashCfg) {
  if (!flashCfg) return;
  const dt = flashCfg.dt;
  if (dt < 0 || dt > 18) return;
  const [x, y] = flashCfg.aim;
  const k = flashCfg.strength || 0.82;
  const tilt = flashCfg.tilt ?? -0.22;
  const dir = flashCfg.dir ?? 1;

  c.save();
  c.globalCompositeOperation = 'screen';
  c.translate(x, y);
  c.rotate(tilt);
  if (dir < 0) c.scale(-1, 1);
  c.translate(-x, -y);

  const heat = Math.exp(-dt * 0.22);
  drawSoftGlow(c, x, y, 56 * k, 36 * k, '#ef7e18', heat * 0.68);
  drawSoftGlow(c, x, y, 25 * k, 18 * k, '#fff6c4', heat * 0.96);
  drawSoftGlow(c, x, y, 72 * k, 1.2 + 2.0 * heat, '#fff2b6', heat * 0.92, -0.06);

  if (dt < 9) {
    const fade = 1 - dt / 9;
    for (let i = 0; i < 13; i++) {
      const a = TAU * i / 13 + 0.31 * randO(i + 3);
      const span = (i % 3 === 0 ? 48 : 22) * (0.45 + 0.55 * randO(i + 17)) * k * fade;
      drawOhtaniShard(c, x, y, x + cos(a) * span, y + sin(a) * span, fade * (i % 2 ? 0.95 : 2.1), '#fffde2', fade);
    }
    // Tilted oblique shockwave ring
    c.save();
    c.translate(x, y);
    c.rotate(-0.28);
    c.scale(0.60, 1);
    c.strokeStyle = '#ffefb3';
    c.lineWidth = fade * 1.65;
    c.globalAlpha = fade * 0.82;
    c.beginPath();
    c.arc(0, 0, (8 + dt * 4.4) * k, 0.22, TAU - 0.78);
    c.stroke();
    c.restore();
  }

  for (let i = 0; i < 34; i++) {
    const age = dt - 0.20 - 1.6 * randO(i + 4);
    const life = 6 + 15 * randO(i + 101);
    if (age < 0 || age >= life) continue;
    const u = age / life;
    const a = i % 4 ? ((randO(i + 63) - 0.5) * 2.2) : TAU * randO(i + 52);
    const r = k * (6 + (1 - pow(1 - u, 2)) * (20 + randO(i + 23) * 62));
    const X = x + r * cos(a);
    const Y = y + r * sin(a) + u * u * 11;
    if (Y > GROUND_Y - 2) continue;
    const len = (1 - u) * (2.0 + randO(i + 15) * 10.0);
    const col = i % 3 === 0 ? '#ffffff' : (i % 5 === 0 ? '#ffe094' : '#f49a24');
    drawOhtaniShard(c, X, Y, X - len * cos(a), Y - len * sin(a), 0.22 + 0.45 * randO(i + 26), col, 1 - u);
    if (i % 6 === 0) drawSoftGlow(c, X, Y, 2.6, 2.6, '#f49a24', (1 - u) * 0.75);
  }
  c.restore();
}

// Crisp subtle ivory-amber splinter accents (clean, sharp, zero clutter)
function drawTuskImpactSplinter(c, ox, oy, life, scale = 1.0, dirBias = 0, coneHalf = PI, count = 12, seed = 11) {
  const a = clamp(life, 0, 1);
  if (a < 0.05) return;
  const u = 1 - a;
  c.save();
  c.globalCompositeOperation = 'screen';
  drawSoftGlow(c, ox, oy, 18 * scale * a, 12 * scale * a, '#ffaa38', a * 0.52, dirBias);
  drawSoftGlow(c, ox, oy, 8 * scale * a, 6 * scale * a, '#fffbe6', a * 0.82, dirBias);
  c.restore();

  c.save();
  c.globalAlpha = pow(a, 1.15);
  for (let j = 0; j < count; j++) {
    const theta = dirBias + (hash(seed + j * 41 + 3) * 2 - 1) * coneHalf;
    const vel = 0.42 + hash(seed + j * 19 + 7) * 0.88;
    const dist = (4 + 38 * (1 - pow(1 - u, 2.2))) * vel * scale;
    const px = ox + cos(theta) * dist;
    const py = oy + sin(theta) * dist + u * u * 14 * scale;
    const tailLen = (4.0 + hash(seed + j * 23) * 8.5) * a * scale;
    const qx = px - cos(theta) * tailLen;
    const qy = py - sin(theta) * tailLen + u * 2.2;
    const col = j % 4 === 0 ? '#18110c' : (j % 2 === 0 ? '#ffd98e' : '#fffef5');
    drawOhtaniShard(c, px, py, qx, qy, (0.45 + hash(seed + j * 11) * 0.75) * a * scale, col, 0.92);
  }
  c.restore();
}

function drawGroundCrack(c, ox, oy, dir, len, seed, alpha) {
  c.save();
  c.lineCap = 'round';
  let x = ox, y = oy;
  const pts = [[x, y]];
  for (let s = 1; s <= 5; s++) {
    x += dir * (len / 5) * (0.76 + hash(seed + s * 7) * 0.48);
    y += (hash(seed + s * 13) - 0.34) * 2.3;
    pts.push([x, y]);
  }
  c.strokeStyle = `rgba(22, 14, 10, ${(alpha * 0.90).toFixed(3)})`;
  c.lineWidth = 1.65;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.strokeStyle = `rgba(224, 186, 134, ${(alpha * 0.62).toFixed(3)})`;
  c.lineWidth = 0.85;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - 0.8);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] - 0.8);
  c.stroke();
  c.restore();
}

// =========================================================================
// REFINED OHTANI-STYLE TRANSLUCENT MOUNTAIN LOAM & CHALK BURST (ZERO CARTOON BROWN BALLS!)
// =========================================================================
function drawRefinedEarthBurst(c, ox, oy, radius, life, seed, dir = 1) {
  const a = clamp(life, 0, 1);
  if (a < 0.04) return;
  const u = 1 - a;
  const sc = radius / 11;
  c.save();
  // Soft atmospheric backlit loam haze puffs (translucent radial mist, NEVER solid cartoon balls!)
  for (let k = 0; k < 5; k++) {
    const r = randO(seed + k * 19 + 3);
    const spread = (r - 0.5) * 24 * sc + dir * u * (8 + k * 5) * sc;
    const lift = -sin(PI * clamp(u * 1.1, 0, 1)) * (4 + r * 11 * sc) - u * 4 * sc;
    const rx = (7 + 9 * u + r * 4) * sc;
    const ry = (3.4 + 4.8 * u + r * 2) * sc;
    drawSoftGlow(c, ox + spread, oy + lift - 1.5, rx, ry, k % 2 === 0 ? '#d8b482' : '#8a6846', a * 0.34);
  }
  // Crisp directional kicked loam shards, pebbles & warm autumn sparks!
  for (let j = 0; j < 14; j++) {
    const r = randO(seed + j * 31 + 7);
    const v = randO(seed + j * 17 + 11);
    const side = (j % 3 === 0 ? -dir : dir);
    const ang = side > 0 ? -(0.18 + r * 0.95) : -(PI - (0.18 + r * 0.95));
    const spd = (14 + v * 34) * sc;
    const X = ox + cos(ang) * spd * (1 - pow(1 - u, 1.9));
    const Y = Math.min(GROUND_Y, oy - 1 + sin(ang) * spd * u + u * u * 34 * sc);
    const len = (2.2 + r * 4.2) * a * sc;
    const col = j % 4 === 0 ? '#ffe9be' : (j % 3 === 0 ? '#c88442' : '#5e4630');
    drawOhtaniShard(c, X, Y, X - cos(ang) * len, Y - sin(ang) * len, (0.42 + r * 0.60) * sc, col, a * 0.88);
  }
  c.restore();
}

// =========================================================================
// OHTANI-GRADE 5-LAYER LUMINOUS GRADIENT TUSK / HOOF RIBBON ENGINE!
// =========================================================================
function buildHorizontalSweepPoints(rig, tr) {
  const dir = rig.facing < 0 ? -1 : 1;
  const rawHx = rig.headSocket[0] + 24 + (tr.ox || 0);
  const cx = dir < 0 ? (rig.cx * 2 - rawHx) : rawHx;
  const cy = Math.min(GROUND_Y - 12, rig.headSocket[1] + 4 + (tr.oy || 0));
  const rx = tr.rx || 80;
  const ry = tr.ry || 24;
  const tilt = (tr.tilt || 0) * dir;
  const sDir = (tr.sweepDir ?? 1) * dir;
  const u = clamp(tr.u ?? 0.75, 0.08, 1);

  const aStart = sDir > 0 ? -PI * 0.84 : PI * 0.78;
  const aEnd   = sDir > 0 ?  PI * 0.24 : -PI * 0.30;
  const headA  = aStart + (aEnd - aStart) * u;
  const tailA  = aStart + (aEnd - aStart) * Math.max(0, u - 0.78);
  const steps = 26;
  const cs = cos(tilt), sn = sin(tilt);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = tailA + (headA - tailA) * t;
    const ex = cos(ang) * rx;
    const ey = sin(ang) * ry;
    pts.push([cx + ex * cs - ey * sn, Math.min(GROUND_Y - 4, cy + ex * sn + ey * cs)]);
  }
  return pts;
}

function buildUppercutBoomPoints(rig, tr) {
  const dir = rig.facing < 0 ? -1 : 1;
  const rawHx = rig.headSocket[0] + 18;
  const baseX = dir < 0 ? (rig.cx * 2 - rawHx) : rawHx;
  const u = clamp(tr.u ?? 0.85, 0.10, 1);
  const yBot = GROUND_Y - 12;
  const yTop = Math.max(22, rig.headSocket[1] - 82);
  const steps = 26;
  const pts = [];
  const t0 = Math.max(0, u - 0.85);
  for (let i = 0; i <= steps; i++) {
    const frac = t0 + (u - t0) * (i / steps);
    const bowX = (14 + sin(frac * PI) * 48 + frac * 14) * dir;
    const y = yBot + (yTop - yBot) * pow(frac, 0.80);
    pts.push([baseX + bowX, y]);
  }
  return pts;
}

function collectBoarSwingPath(samplePoseFn, sheet, f, opts, tr, rig) {
  const mode = tr.mode || 'tusk';
  if (mode === 'sweep_h') return buildHorizontalSweepPoints(rig, tr);
  if (mode === 'uppercut_boom') return buildUppercutBoomPoints(rig, tr);
  const legIdx = tr.legIdx ?? 3;
  const maxTrailF = mode === 'tusk' ? 7 : 9;
  const fEnd = Math.min(f, tr.fEnd ?? f);
  const fStart = Math.max(tr.fStart ?? 0, fEnd - maxTrailF);
  const span = Math.max(1, fEnd - fStart);
  const steps = Math.min(24, Math.max(10, round(span * 2.5)));
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const sf = fStart + u * (fEnd - fStart);
    const r = samplePoseFn(sheet, sf, opts);
    const dir = r.facing < 0 ? -1 : 1;
    if (mode === 'tusk') {
      const cs = cos(r.headPitch || 0), sn = sin(r.headPitch || 0);
      const bow = sin(u * PI) * 18 + u * 8;
      const lx = 36 + bow, ly = -2.0;
      const rawX = r.headSocket[0] + lx * cs - ly * sn;
      const wx = dir < 0 ? (r.cx * 2 - rawX) : rawX;
      const wy = Math.min(GROUND_Y - 20, r.headSocket[1] + lx * sn + ly * cs);
      pts.push([wx, wy]);
    } else {
      const leg = r.legs && r.legs[legIdx];
      if (!leg) continue;
      const tip = leg.sole || leg.ankle;
      const rawX = tip[0];
      const wx = dir < 0 ? (r.cx * 2 - rawX) : rawX;
      pts.push([wx, tip[1]]);
    }
  }
  return pts;
}

// Ohtani-grade linear-gradient tail-to-head translucent ribbon (ZERO flat noodle fills!)
function drawGradientRibbon(c, pts, startFrac, maxW, hex6, opacity) {
  if (pts.length < 3 || opacity < 0.02) return;
  const i0 = Math.min(pts.length - 3, Math.floor(pts.length * startFrac));
  const sub = pts.slice(i0);
  const L = [], R = [];
  for (let i = 0; i < sub.length; i++) {
    const t = i / (sub.length - 1);
    const p0 = sub[Math.max(0, i - 1)];
    const p1 = sub[Math.min(sub.length - 1, i + 1)];
    const tx = p1[0] - p0[0], ty = p1[1] - p0[1];
    const td = hypot(tx, ty) || 1;
    const nx = -ty / td, ny = tx / td;
    // Sleek razor taper: whisper-thin tail -> full volumetric belly near leading third -> needle-sharp tip!
    const env = pow(t, 0.72) * pow(sin(clamp(t * 0.92 + 0.08, 0, 1) * PI), 0.42);
    const w = maxW * env;
    L.push([sub[i][0] + nx * w * 0.56, sub[i][1] + ny * w * 0.56]);
    R.push([sub[i][0] - nx * w * 0.44, sub[i][1] - ny * w * 0.44]);
  }
  const pHead = sub[sub.length - 1];
  const pTail = sub[0];
  const g = c.createLinearGradient(pTail[0], pTail[1], pHead[0], pHead[1]);
  g.addColorStop(0.00, `${hex6}06`);
  g.addColorStop(0.42, `${hex6}76`);
  g.addColorStop(0.86, `${hex6}ee`);
  g.addColorStop(1.00, `${hex6}ff`);

  c.save();
  c.globalAlpha *= clamp(opacity, 0, 1);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath();
  c.fill();
  c.restore();
}

function offsetCurve(pts, offN) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(pts.length - 1, i + 1)];
    const tx = p1[0] - p0[0], ty = p1[1] - p0[1];
    const td = hypot(tx, ty) || 1;
    const nx = -ty / td, ny = tx / td;
    out.push([pts[i][0] + nx * offN, pts[i][1] + ny * offN]);
  }
  return out;
}

export function drawBoarSwipeBack(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  if (rig.chalkBursts) {
    for (const cb of rig.chalkBursts) {
      const life = clamp(cb.life || 0, 0, 1);
      if (life < 0.04) continue;
      const dir = rig.facing < 0 ? -1 : 1;
      const x = dir < 0 ? (rig.cx * 2 - cb.x) : cb.x;
      drawRefinedEarthBurst(c, x, cb.y, cb.r || 14, life, cb.seed || 7, cb.dir || dir);
    }
  }
  const tr = rig.swipeTrail;
  if (!tr) return;
  const life = clamp(tr.life || 0, 0, 1);
  if (life < 0.04) return;
  const pts = collectBoarSwingPath(samplePoseFn, sheet, f, opts, tr, rig);
  if (pts.length < 3) return;
  const baseW = tr.width || 18;

  // Whisper-subtle dark espresso contrast rim ONLY behind bright leading wake so gold slash gleams sharply against sunrise sky!
  c.save();
  c.globalCompositeOperation = 'source-over';
  drawGradientRibbon(c, pts, 0.08, baseW * 1.15, '#1e120a', life * 0.28);
  c.restore();

  // Back luminous ember-amber atmospheric wake
  c.save();
  c.globalCompositeOperation = 'screen';
  drawGradientRibbon(c, pts, 0.00, baseW * 1.12, '#e86e14', life * 0.56);
  c.restore();
}

export function drawBoarSwipeFront(c, rig, samplePoseFn, sheet, f, opts, showFx) {
  if (!showFx) return;
  const tr = rig.swipeTrail;

  if (tr && (tr.life || 0) > 0.04) {
    const life = clamp(tr.life, 0, 1);
    const pts = collectBoarSwingPath(samplePoseFn, sheet, f, opts, tr, rig);
    if (pts.length >= 3) {
      const baseW = tr.width || 18;
      const isHeavy = tr.mode === 'sweep_h' || tr.mode === 'uppercut_boom';

      // Ohtani 3-Layer Luminous Screen-Blended Slash Ribbon (Ember -> Solar Gold -> Razor White-Hot Core!)
      c.save();
      c.globalCompositeOperation = 'screen';
      drawGradientRibbon(c, pts, 0.06, baseW * 0.96, '#f4861c', life * (isHeavy ? 0.62 : 0.48));
      drawGradientRibbon(c, pts, 0.20, baseW * 0.54, '#ffc84a', life * (isHeavy ? 0.88 : 0.72));
      drawGradientRibbon(c, pts, 0.36, baseW * 0.22, '#fffde6', life * (isHeavy ? 0.96 : 0.86));

      // 5 Razor-Fine Gleaming Twin-Tusk Blade & Air-Cut Hairline Tracks (Ohtani signature precision!)
      const tracks = [
        [-baseW * 0.36, '#ff9428', 1.25, 0.66, 0.05],
        [-baseW * 0.16, '#ffe6a2', 0.85, 0.92, 0.14],
        [ 0.0,          '#ffffff', 1.45, 0.98, 0.22],
        [+baseW * 0.17, '#fff2c2', 0.85, 0.90, 0.18],
        [+baseW * 0.38, '#a4e6ff', 0.65, 0.62, 0.30], // crisp cool air-shear counter-gleam!
      ];
      for (const [offN, col, lw, al, cutFrac] of tracks) {
        const sub = offsetCurve(pts.slice(Math.floor(pts.length * cutFrac)), offN);
        drawPathStroke(c, sub, col, lw, life * al);
      }

      // 14 Staggered Micro-Shimmer Spark Streaks peeling organically off the curved slash wake!
      for (let i = 0; i < 14; i++) {
        const s0 = Math.floor((0.12 + randO(i * 11 + 3) * 0.65) * pts.length);
        const sLen = 3 + Math.floor(randO(i * 17 + 7) * 5);
        const lat = (randO(i * 23 + 5) - 0.5) * baseW * 1.15;
        const seg = offsetCurve(pts.slice(s0, Math.min(pts.length, s0 + sLen)), lat);
        drawPathStroke(
          c, seg,
          i % 4 === 0 ? '#b8f0ff' : (i % 2 === 0 ? '#fff6d0' : '#ffb84a'),
          0.40 + randO(i * 7) * 0.50,
          life * 0.76
        );
      }

      // Hot specular tip glint right at the leading blade apex!
      const apex = pts[pts.length - 1];
      drawSoftGlow(c, apex[0], apex[1], isHeavy ? 18 : 12, isHeavy ? 13 : 9, '#ffbe42', life * 0.68);
      drawSoftGlow(c, apex[0], apex[1], isHeavy ? 7 : 5, isHeavy ? 6 : 4, '#ffffff', life * 0.92);
      c.restore();

      // Leading-edge kinetic splinter burst on peak frames
      if (life > 0.35 && !tr.flash) {
        const pPrev = pts[Math.max(0, pts.length - 3)];
        const dirAng = Math.atan2(apex[1] - pPrev[1], apex[0] - pPrev[0]);
        drawTuskImpactSplinter(c, apex[0], apex[1], life * 0.92, isHeavy ? 1.15 : 0.85, dirAng, 1.35, isHeavy ? 12 : 8, 41 + (tr.sweepDir || 0) * 7);
      }
    }
  }

  // Dedicated Ohtani Asymmetric Directional Apex Flash (on ALL heavy attack impacts!)
  if (tr && tr.flash) drawOhtaniApexFlash(c, tr.flash);
  if (rig.apexFlash) drawOhtaniApexFlash(c, rig.apexFlash);
}

// =========================================================================
// SLEEK AERODYNAMIC BULLET-CHARGE VAPOR CONE & SLIPSTREAM FX (MAKHACHEV "피융!!!!" FEEL!)
// Soft gradient-faded vapor cone wrapping AROUND the silhouette (NEVER stiff chopsticks over the face!)
// =========================================================================
function drawBulletChargeShockCone(c, rig) {
  const echo = clamp(rig.echo || 0, 0, 1);
  if (echo < 0.35 || !rig.headSocket || !rig.shoulder) return;
  const a = clamp((echo - 0.30) / 0.70, 0, 1);
  const hx = rig.headSocket[0] + 34;
  const hy = rig.headSocket[1] + 2;

  c.save();
  c.globalCompositeOperation = 'screen';

  // Soft gradient-faded parabolic aerodynamic vapor-cone arms sweeping cleanly ABOVE & BELOW the boar silhouette!
  const drawVaporArm = (sign, rMul, hex6, lw, al) => {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = hx + 12 - pow(t, 1.02) * (108 * rMul);
      const y = hy + sign * (7 + pow(t, 0.62) * (40 * rMul));
      pts.push([x, Math.min(GROUND_Y - 3, y)]);
    }
    const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
    g.addColorStop(0.00, `${hex6}cc`);
    g.addColorStop(0.35, `${hex6}66`);
    g.addColorStop(0.75, `${hex6}1c`);
    g.addColorStop(1.00, `${hex6}00`);
    drawPathStroke(c, pts, g, lw, a * al);
  };
  drawVaporArm(-1, 1.06, '#ffbe52', 3.4, 0.32);
  drawVaporArm(+1, 1.02, '#ffbe52', 3.0, 0.28);
  drawVaporArm(-1, 0.98, '#fff8de', 1.15, 0.56);
  drawVaporArm(+1, 0.94, '#fff8de', 1.00, 0.46);
  drawVaporArm(-1, 0.84, '#a6ecff', 0.70, 0.42);

  // Subtle nose-compression aerodynamic flare ahead of the tusks (never obscures the eyes!)
  drawSoftGlow(c, hx + 10, hy + 2, 24, 12, '#ffc458', a * 0.42);
  drawSoftGlow(c, hx + 12, hy + 2, 9, 5, '#ffffff', a * 0.55);

  // Fine trailing air-shear slipstream wisps peeling cleanly behind the body
  for (let k = 0; k < 7; k++) {
    const phase = ((rig.f * 0.42 + k * 0.17) % 1);
    const yOff = (k - 3) * 14 + sin(rig.f * 0.5 + k * 1.9) * 3;
    const xStart = rig.pelvis[0] + 18 - phase * 36;
    const len = 30 + (k % 3) * 18;
    const col = k % 3 === 0 ? '#ffffff' : (k % 3 === 1 ? '#ffd88a' : '#a2e8ff');
    drawOhtaniShard(c, xStart, hy + yOff, xStart - len, hy + yOff + (k - 3) * 1.8, 0.45 + (k % 2) * 0.35, col, a * (1 - phase * 0.70) * 0.54);
  }
  c.restore();
}

export function drawBoarPhysicalFX(c, rig, landmarks, showFx) {
  drawBoarBreathFX(c, rig, landmarks, showFx);
  if (!showFx) return;

  // 1) Supersonic Bullet-Charge Shock Cone (ONLY on explosive bullet charges!)
  if ((rig.echo || 0) > 0.35) {
    drawBulletChargeShockCone(c, rig);
  }

  // 2) Refined Translucent Footstep & Takeoff Loam Dust + Directional Shards!
  if (rig.dust && rig.dust.length) {
    for (let i = 0; i < rig.dust.length; i++) {
      const d = rig.dust[i];
      const life = clamp(d.life || 0, 0, 1);
      if (life < 0.04) continue;
      const sz = d.size || 1.0;
      drawRefinedEarthBurst(c, d.x, d.y, 7.5 * sz, life, i * 19 + 5, -1);
    }
  }

  // 3) Heavy Cloven-Hoof Crater Cracks & Bidirectional Ohtani Loam Shockwaves!
  if (rig.stompWave && rig.stompWave.life > 0.04) {
    const sw = rig.stompWave;
    const life = clamp(sw.life, 0, 1);
    const sc = sw.scale || 1.0;
    const sx = sw.x ?? rig.cx;
    const sy = sw.y ?? GROUND_Y;
    drawGroundCrack(c, sx - 6, sy, -1, 26 * sc, 17, life * 0.94);
    drawGroundCrack(c, sx + 6, sy,  1, 32 * sc, 29, life * 0.94);
    drawRefinedEarthBurst(c, sx - 12 * sc, sy, 11 * sc, life * 0.90, 43, -1);
    drawRefinedEarthBurst(c, sx + 14 * sc, sy, 12.5 * sc, life * 0.92, 53, +1);
  }

  // 4) Tusk Gore / Jaw-Clack Crisp Spark & Splinter Accent anchored to landmarks!
  if (rig.biteSnap > 0.06 && landmarks) {
    const pt = landmarks.tuskTip || landmarks.mouth;
    drawTuskImpactSplinter(c, pt[0] + 6, pt[1] - 2, rig.biteSnap, 1.05, (rig.headPitch || 0) - 0.30, 1.35, 10, 71);
  }

  // 5) Thunderous Boar Roar Pressure & Cold-Air Spray Jet anchored to landmarks.mouth (ZERO Wi-Fi circles!)
  if (rig.roarWave && rig.roarWave.life > 0.05 && landmarks) {
    const rw = rig.roarWave;
    const life = clamp(rw.life, 0, 1);
    const sc = rw.scale || 1.0;
    const [mx, my] = landmarks.mouth;
    const ang = (rig.headPitch || 0) - 0.06;
    const u = 1 - life;
    c.save();
    for (let i = 0; i < 14; i++) {
      const spread = (hash(i * 23 + 5) * 2 - 1) * 0.44;
      const a = ang + spread;
      const spd = 0.55 + hash(i * 17 + 1) * 0.85;
      const dist = (6 + u * 54 * spd) * sc;
      const px = mx + cos(a) * dist;
      const py = my + sin(a) * dist + u * u * 8 * sc;
      const tail = (5 + hash(i * 11) * 9) * life * sc;
      const col = i % 3 === 0 ? '#fffaf0' : (i % 2 === 0 ? '#ffd894' : '#d6b690');
      drawOhtaniShard(c, px, py, px - cos(a) * tail, py - sin(a) * tail, (0.55 + hash(i * 7) * 0.70) * life, col, life * 0.74);
    }
    c.restore();
  }
}
