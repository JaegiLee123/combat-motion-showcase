// Siberian (Amur) Tiger (X+ Rank · 270 kg) Authentic Multi-Directional Battle Wounds (0%..100% · YouTube-Safe)
// Replaces uniform parallel strokes with genuinely organic wild-predator battle wear:
//   - Tapered curved razor claw-rake clusters at wildly varied angles (-75 deg .. +145 deg, razor-sharp entry/exit!)
//   - Irregular jagged parted-fur scuff patches showing muted dusky hide & matted dark hair tufts
//   - Paired canine puncture indents with ruffled pale winter undercoat rims
//   - Per-expression safe facial wound zones STRICTLY excluding both amber eyes, salmon nose & mouth/fangs!
//   - 100% YouTube green-icon safe: earthy umber/dusky-plum/matted coat scuffs, ZERO bright dripping crimson gore!

import { clamp, mix } from './tiger-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, hypot, max } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function normalizeDamage(damage) {
  if (!damage) return { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 };
  return {
    head:      clamp(Number(damage.head ?? 0), 0, 100),
    neck:      clamp(Number(damage.neck ?? 0), 0, 100),
    torso:     clamp(Number(damage.torso ?? 0), 0, 100),
    frontLegs: clamp(Number(damage.frontLegs ?? 0), 0, 100),
    hindLegs:  clamp(Number(damage.hindLegs ?? 0), 0, 100),
    seed:      Number(damage.seed ?? 1) || 1,
  };
}

// 1) Organic tapered curved claw-gash ribbon (razor-thin entry/exit, ragged matted fur edge — ZERO blunt CSS lines!)
function drawTaperedGash(c, x, y, ang, len, maxW, bend, intensity, seed) {
  const a = clamp(intensity, 0, 1);
  if (a < 0.05) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;

  const steps = 6;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = (t - 0.5) * len;
    const curve = sin(t * PI) * bend + (hash(seed + i * 19) - 0.5) * 1.1;
    pts.push([x + dx * u + nx * curve, y + dy * u + ny * curve]);
  }

  const fillRibbon = (wScale, offX, offY, fill) => {
    const L = [], R = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Sharp tapered entry & exit (sin^1.35) + slight organic jaggedness!
      const jitter = 0.78 + hash(seed * 7 + i * 23) * 0.44;
      const w = maxW * wScale * Math.pow(sin(t * PI), 1.35) * jitter;
      L.push([pts[i][0] + offX + nx * w, pts[i][1] + offY + ny * w]);
      R.push([pts[i][0] + offX - nx * w, pts[i][1] + offY - ny * w]);
    }
    c.beginPath();
    c.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i <= steps; i++) c.lineTo(L[i][0], L[i][1]);
    for (let i = steps; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };

  c.save();
  // Subtle ruffled pale winter-undercoat rim exposed where fur parted
  fillRibbon(1.45, nx * 0.65, ny * 0.65, `rgba(218, 190, 158, ${(0.34 * a).toFixed(3)})`);
  // Matted dark-umber fur shadow lip
  fillRibbon(1.10, -nx * 0.3, -ny * 0.3, `rgba(54, 24, 16, ${(0.72 * a).toFixed(3)})`);
  // Muted dusky-mauve/brown shallow graze interior (strictly YouTube safe — no bright crimson!)
  fillRibbon(0.58, 0, 0, `rgba(118, 56, 44, ${(0.64 * a).toFixed(3)})`);
  c.restore();
}

// 2) Multi-claw curved predator rake (2~3 slightly converging curved slashes!)
function drawClawRake(c, x, y, ang, len, count, gap, bend, intensity, seed) {
  const nx = -sin(ang), ny = cos(ang);
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) * 0.5) * gap;
    const lenVar = len * (1 - Math.abs(i - (count - 1) * 0.5) * 0.16) * (0.88 + hash(seed + i * 11) * 0.22);
    const angVar = ang + (i - (count - 1) * 0.5) * 0.08;
    const shift = (hash(seed + i * 29) - 0.5) * 2.4;
    drawTaperedGash(
      c,
      x + nx * off + cos(ang) * shift,
      y + ny * off + sin(ang) * shift,
      angVar,
      lenVar,
      1.15 + hash(seed + i * 7) * 0.45,
      bend * (0.85 + hash(seed + i * 13) * 0.35),
      intensity * (0.82 + hash(seed + i * 5) * 0.25),
      seed + i * 41
    );
  }
}

// 3) Micro-layered ruffled/torn-fur graze cluster (tousled parted hairs + thin uneven skin scuffs — ZERO solid mud-leaf blobs!)
function drawFurAbrasion(c, x, y, rx, ry, rot, intensity, seed) {
  const a = clamp(intensity, 0, 1);
  if (a < 0.06) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.lineCap = 'round';

  // Soft recessed coat bruise tint (very subtle, integrates into orange & black stripes without blocking them!)
  const rg = c.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
  rg.addColorStop(0.0, `rgba(74, 34, 24, ${(0.34 * a).toFixed(3)})`);
  rg.addColorStop(0.6, `rgba(96, 48, 34, ${(0.18 * a).toFixed(3)})`);
  rg.addColorStop(1.0, 'rgba(96, 48, 34, 0)');
  c.fillStyle = rg;
  c.scale(1, ry / max(0.5, rx));
  c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
  c.scale(1, max(0.5, rx) / ry);

  // 3 tiny criss-crossing ragged micro-scratches inside the grazed fur
  for (let k = 0; k < 3; k++) {
    const ox = (hash(seed + k * 13) - 0.5) * rx * 0.9;
    const oy = (hash(seed + k * 23) - 0.5) * ry * 0.9;
    const ang = (hash(seed + k * 37) - 0.5) * 1.4;
    const l = (rx * 0.65 + hash(seed + k * 17) * rx * 0.55);
    c.strokeStyle = `rgba(62, 26, 18, ${(0.68 * a).toFixed(3)})`;
    c.lineWidth = 1.0;
    c.beginPath();
    c.moveTo(ox - cos(ang) * l * 0.5, oy - sin(ang) * l * 0.5);
    c.lineTo(ox + cos(ang) * l * 0.5, oy + sin(ang) * l * 0.5);
    c.stroke();
    c.strokeStyle = `rgba(128, 66, 52, ${(0.56 * a).toFixed(3)})`;
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(ox - cos(ang) * l * 0.35, oy - sin(ang) * l * 0.35);
    c.lineTo(ox + cos(ang) * l * 0.35, oy + sin(ang) * l * 0.35);
    c.stroke();
  }

  // Ruffled parted-fur strands sticking out around the grazed coat
  for (let i = 0; i < 8; i++) {
    const px = (hash(seed + i * 31) - 0.5) * rx * 1.5;
    const py = (hash(seed + i * 43) - 0.5) * ry * 1.5;
    const fa = (hash(seed + i * 53) - 0.5) * PI;
    const fl = 2.4 + hash(seed + i * 11) * 2.4;
    c.strokeStyle = i % 2 === 0
      ? `rgba(222, 192, 158, ${(0.48 * a).toFixed(3)})`
      : `rgba(56, 26, 16, ${(0.56 * a).toFixed(3)})`;
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + cos(fa) * fl, py + sin(fa) * fl);
    c.stroke();
  }
  c.restore();
}

// 4) Paired predator canine puncture marks (authentic bite dents!)
function drawCanineBiteMark(c, x, y, ang, spacing, intensity, seed) {
  const a = clamp(intensity, 0, 1);
  if (a < 0.06) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  c.save();
  for (const s of [-0.5, 0.5]) {
    const px = x + dx * s * spacing + nx * (hash(seed + s * 7) - 0.5);
    const py = y + dy * s * spacing + ny * (hash(seed + s * 13) - 0.5);
    // Ruffled pale fur ring
    c.fillStyle = `rgba(216, 188, 156, ${(0.32 * a).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, 2.8, 2.2, ang, 0, PI * 2); c.fill();
    // Deep dusky puncture dimple
    c.fillStyle = `rgba(56, 22, 16, ${(0.76 * a).toFixed(3)})`;
    c.beginPath(); c.ellipse(px, py, 1.7, 1.3, ang, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(114, 54, 42, ${(0.55 * a).toFixed(3)})`;
    c.beginPath(); c.arc(px + 0.3, py + 0.3, 0.8, 0, PI * 2); c.fill();
  }
  c.restore();
}

export function drawTigerTorsoWounds(c, rig, P) {
  const d = normalizeDamage(rig.damage);
  const tPct = d.torso / 100;
  const nPct = d.neck / 100;
  const hPct = d.hindLegs / 100;
  const sd = d.seed * 37;

  if (tPct > 0.02) {
    // Genuinely chaotic multi-directional combat wear across shoulder, ribcage & flank (NO parallel CSS lines!)
    const jU = (k, span) => (hash(sd + k * 13) - 0.5) * span;
    const jV = (k, span) => (hash(sd + k * 29) - 0.5) * span;
    const jA = (k, span) => (hash(sd + k * 47) - 0.5) * span;

    // 1) Low 10%+: Curved 3-claw horizontal-upward rake across mid ribcage (-24 deg!)
    if (tPct >= 0.08) {
      const p = P(0.56 + jU(1, 0.06), -6 + jV(1, 4));
      drawClawRake(c, p[0], p[1], -0.42 + jA(1, 0.35), 18, 3, 3.1, 3.2, clamp((tPct - 0.08) / 0.28 + 0.32), sd + 11);
    }
    // 2) 22%+: Irregular scraped fur abrasion patch on lower shoulder flank
    if (tPct >= 0.20) {
      const p = P(0.74 + jU(2, 0.05), 3 + jV(2, 4));
      drawFurAbrasion(c, p[0], p[1], 7.5, 4.8, 0.55 + jA(2, 0.6), clamp((tPct - 0.20) / 0.30 + 0.32), sd + 23);
    }
    // 3) 34%+: Steep downward-back cross-slash on rear flank (+118 deg!)
    if (tPct >= 0.32) {
      const p = P(0.30 + jU(3, 0.06), -5 + jV(3, 5));
      drawClawRake(c, p[0], p[1], 2.06 + jA(3, 0.35), 16, 2, 3.4, -2.6, clamp((tPct - 0.32) / 0.28 + 0.32), sd + 37);
    }
    // 4) 48%+: Paired canine bite puncture marks high on dorsal shoulder!
    if (tPct >= 0.46) {
      const p = P(0.66 + jU(4, 0.05), -15 + jV(4, 3));
      drawCanineBiteMark(c, p[0], p[1], 0.28 + jA(4, 0.5), 7.5, clamp((tPct - 0.46) / 0.25 + 0.38), sd + 51);
    }
    // 5) 60%+: Horizontal tearing slash across lower rib/belly transition (+12 deg!)
    if (tPct >= 0.58) {
      const p = P(0.42 + jU(5, 0.06), 10 + jV(5, 3));
      drawTaperedGash(c, p[0], p[1], 0.20 + jA(5, 0.35), 17, 1.55, -2.5, clamp((tPct - 0.58) / 0.26 + 0.35), sd + 67);
    }
    // 6) 72%+: Jagged fur abrasion + cross scratch near lumbar back
    if (tPct >= 0.70) {
      const p = P(0.20 + jU(6, 0.05), -11 + jV(6, 4));
      drawFurAbrasion(c, p[0], p[1], 6.8, 4.4, -0.75 + jA(6, 0.7), clamp((tPct - 0.70) / 0.28 + 0.35), sd + 83);
      drawTaperedGash(c, p[0] + 2, p[1] - 1, -1.12 + jA(7, 0.4), 13, 1.25, 2.0, clamp((tPct - 0.70) / 0.28 + 0.35), sd + 91);
    }
    // 7) 84%+: Heavy diagonal-up battle rake across withers/shoulder blade (-62 deg!)
    if (tPct >= 0.82) {
      const p = P(0.80 + jU(8, 0.04), -12 + jV(8, 3));
      drawClawRake(c, p[0], p[1], -1.08 + jA(8, 0.35), 14, 3, 2.8, -2.2, clamp((tPct - 0.82) / 0.18 + 0.40), sd + 109);
    }
  }

  if (nPct > 0.02) {
    if (nPct >= 0.10) {
      const p = P(0.90, -8);
      drawCanineBiteMark(c, p[0], p[1], -0.45 + (hash(sd + 121) - 0.5) * 0.4, 7.0, clamp((nPct - 0.10) / 0.30 + 0.35), sd + 121);
    }
    if (nPct >= 0.36) {
      const p = P(0.92, 6);
      drawClawRake(c, p[0], p[1], -0.22 + (hash(sd + 137) - 0.5) * 0.4, 13, 2, 3.0, 2.2, clamp((nPct - 0.36) / 0.32 + 0.35), sd + 137);
    }
    if (nPct >= 0.66) {
      const p = P(0.85, -16);
      drawFurAbrasion(c, p[0], p[1], 6.2, 4.0, 0.8, clamp((nPct - 0.66) / 0.34 + 0.35), sd + 151);
    }
  }

  if (hPct > 0.12) {
    const p1 = P(-0.06, -9);
    drawClawRake(c, p1[0], p1[1], -0.68 + (hash(sd + 163) - 0.5) * 0.4, 14, 2, 3.2, 2.4, clamp((hPct - 0.12) / 0.40 + 0.32), sd + 163);
    if (hPct > 0.55) {
      const p2 = P(-0.12, 3);
      drawFurAbrasion(c, p2[0], p2[1], 5.8, 4.2, -0.4, clamp((hPct - 0.55) / 0.45 + 0.32), sd + 179);
    }
  }
}

export function drawTigerLegWounds(c, leg, rig, far) {
  if (far) return;
  const d = normalizeDamage(rig.damage);
  const pct = (leg.hind ? d.hindLegs : d.frontLegs) / 100;
  if (pct < 0.05) return;
  const sd = d.seed * 53 + (leg.hind ? 211 : 307);

  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.hock || leg.ankle;

  // Varied-angle curved claw nick on upper thigh / upper arm
  const m1 = [mix(rx, jx, 0.56), mix(ry, jy, 0.56)];
  const ang1 = leg.hind ? (-0.35 + (hash(sd + 1) - 0.5) * 0.5) : (0.18 + (hash(sd + 3) - 0.5) * 0.5);
  drawClawRake(c, m1[0], m1[1], ang1, 11, 2, 2.7, leg.hind ? 2.0 : -1.8, clamp(pct * 1.25), sd + 7);

  if (pct > 0.38) {
    // Contrasting angle scrape on lower forearm / tibia!
    const m2 = [mix(jx, ax, 0.44), mix(jy, ay, 0.44)];
    const ang2 = leg.hind ? (1.92 + (hash(sd + 11) - 0.5) * 0.4) : (-0.85 + (hash(sd + 13) - 0.5) * 0.4);
    drawTaperedGash(c, m2[0], m2[1], ang2, 10, 1.25, 1.6, clamp((pct - 0.38) / 0.45 + 0.32), sd + 19);
  }
  if (pct > 0.68) {
    const m3 = [mix(rx, jx, 0.72), mix(ry, jy, 0.72)];
    drawFurAbrasion(c, m3[0], m3[1], 5.2, 3.6, (hash(sd + 23) - 0.5) * 1.8, clamp((pct - 0.68) / 0.32 + 0.35), sd + 29);
  }
}

// Per-expression STRICTLY SAFE multi-directional facial wounds (192x168 cell space — ZERO contact with eyes, nose or jaws!)
// Each entry: [threshold, kind, x, y, ang, lenOrRx, extra]
const HEAD_WOUND_MAP = {
  profile: [
    [0.10, 'rake',  58, 104, -0.34, 24, 2],  // sweeping upward-forward cheek scuff below eye
    [0.28, 'gash',  82,  46,  0.14, 22, 2.2], // horizontal crown scratch ABOVE eyes
    [0.48, 'patch', 68, 130, -0.45, 12, 7.5], // ragged matted jaw-ruff scrape
    [0.66, 'gash',  48,  80,  1.28, 19, 2.1], // steep vertical-curved rear temple nick
    [0.82, 'bite',  42,  44,  0.55, 10, 0],   // ear-base bite scuff
  ],
  roar: [
    [0.10, 'rake',  60,  96, -0.52, 24, 2],
    [0.32, 'patch', 56, 118,  0.30, 11, 7.5],
    [0.54, 'gash',  64,  58,  0.12, 20, 2.0],
    [0.76, 'gash',  42,  72,  1.40, 17, 1.9],
  ],
  bite: [
    [0.10, 'rake',  58,  98, -0.40, 24, 2],
    [0.32, 'gash',  78,  46,  0.10, 22, 2.1],
    [0.54, 'patch', 58, 122, -0.35, 11, 7.5],
    [0.76, 'gash',  46,  74,  1.32, 18, 2.0],
  ],
  front: [
    [0.10, 'rake',  54, 104,  0.62, 18, 2],
    [0.30, 'gash',  92,  48, -0.10, 24, 2.1],
    [0.52, 'rake', 136, 104, -0.58, 18, 2],
    [0.74, 'patch', 60, 128,  0.25, 10, 7.0],
  ],
};

export function drawTigerHeadCellWounds(c, expr, headPct, seed = 1) {
  const p = clamp(headPct / 100, 0, 1);
  if (p < 0.03) return;
  const key = expr === 'roar' ? 'roar' : (expr === 'bite' ? 'bite' : (expr === 'front' ? 'front' : 'profile'));
  const marks = HEAD_WOUND_MAP[key];
  const sd = seed * 71;
  for (let i = 0; i < marks.length; i++) {
    const [thr, kind, x, y, ang, sz, extra] = marks[i];
    if (p < thr) continue;
    const str = clamp((p - thr) / 0.25 + 0.35, 0, 1);
    const aVar = ang + (hash(sd + i * 19) - 0.5) * 0.28;
    if (kind === 'rake') {
      drawClawRake(c, x, y, aVar, sz, extra, 5.2, 3.2, str, sd + i * 31);
    } else if (kind === 'gash') {
      drawTaperedGash(c, x, y, aVar, sz, extra, 2.6, str, sd + i * 37);
    } else if (kind === 'patch') {
      drawFurAbrasion(c, x, y, sz, extra, aVar, str, sd + i * 43);
    } else if (kind === 'bite') {
      drawCanineBiteMark(c, x, y, aVar, sz, str, sd + i * 47);
    }
  }
}
