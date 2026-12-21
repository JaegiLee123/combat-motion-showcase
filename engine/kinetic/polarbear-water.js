// Polar Bear (XX Rank · 500 kg) 16-Bit Arctic Ocean Sea-Ice Water, Floating Ice Floes & Blizzard Shake Renderer
// Powers Phase 2 Arctic water motions:
//   15 arctic_sea_swim · 16 blizzard_3d_shake · 17 ice_water_emerge_surge!
// Deep frigid sapphire-teal Arctic Ocean + floating jagged glacier-ice floes + crisp icy spray crowns +
// Invariant #9 outer-perimeter ballistic icy-water & snow beads strictly OUTSIDE the silhouette!

import { LOGICAL_W, LOGICAL_H, GROUND_Y, clamp } from './polarbear-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, floor, round, pow } = Math;

const hash = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawIceWaveCrown(c, cx, wy, spanW, peakH, seed, alpha, tint = 'rgba(204, 240, 255, ') {
  if (alpha < 0.04 || peakH < 1.5) return;
  const pts = 11;
  c.beginPath();
  c.moveTo(cx - spanW * 0.52, wy + 2);
  for (let i = 0; i <= pts; i++) {
    const t = i / pts;
    const x = cx + (t - 0.5) * spanW;
    const env = pow(sin(t * PI), 0.72);
    const spike = (i % 2 === 1) ? (0.76 + hash(seed + i * 13) * 0.48) : (0.28 + hash(seed + i * 7) * 0.24);
    const y = wy - peakH * env * spike;
    c.lineTo(x, y);
  }
  c.lineTo(cx + spanW * 0.52, wy + 2);
  c.closePath();
  c.fillStyle = `${tint}${alpha.toFixed(3)})`;
  c.fill();
}

function drawArcticWaterJet(c, ox, oy, ang, len, baseW, alpha) {
  if (alpha < 0.04 || len < 3) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const tx = ox + dx * len, ty = oy + dy * len;
  const mx = ox + dx * len * 0.46 + nx * 1.4, my = oy + dy * len * 0.46 + ny * 1.4;
  c.beginPath();
  c.moveTo(ox - nx * baseW, oy - ny * baseW);
  c.quadraticCurveTo(mx - nx * baseW * 0.42, my - ny * baseW * 0.42, tx, ty);
  c.quadraticCurveTo(mx + nx * baseW * 0.42, my + ny * baseW * 0.42, ox + nx * baseW, oy + ny * baseW);
  c.closePath();
  c.fillStyle = `rgba(124, 198, 228, ${(alpha * 0.85).toFixed(3)})`;
  c.fill();
  c.beginPath();
  c.moveTo(ox - nx * baseW * 0.45, oy - ny * baseW * 0.45);
  c.lineTo(tx, ty);
  c.lineTo(ox + nx * baseW * 0.35, oy + ny * baseW * 0.35);
  c.closePath();
  c.fillStyle = `rgba(236, 250, 255, ${(alpha * 0.90).toFixed(3)})`;
  c.fill();
}

// Floating 16-bit jagged Arctic drift-ice chunk bobbing on the ocean surface
function drawDriftIceChunk(c, x, y, w, h, seed) {
  c.save();
  // Submerged turquoise ice keel
  c.fillStyle = 'rgba(72, 148, 178, 0.52)';
  c.fillRect(round(x + 2), round(y + h - 1), round(w - 4), 4);
  // Crisp glacier-blue side face
  c.fillStyle = '#7aa7c2';
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x + 3, y + 1);
  c.lineTo(x + w * 0.52, y);
  c.lineTo(x + w - 2, y + 2);
  c.lineTo(x + w, y + h);
  c.closePath();
  c.fill();
  // Frost-lit snow cap
  c.fillStyle = '#dceef8';
  c.fillRect(round(x + 3), round(y + 1), round(w - 6), Math.max(2, round(h * 0.42)));
  // Deep slate pixel rim
  c.strokeStyle = '#182838';
  c.lineWidth = 0.8;
  c.stroke();
  c.restore();
}

// Frigid deep Arctic Ocean backdrop behind swimming / ice-surging Polar Bear
export function drawPolarBearWaterBackdrop(c, rig, scrollX) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const f = rig.f || 0;

  c.save();
  const g = c.createLinearGradient(0, wy, 0, LOGICAL_H);
  g.addColorStop(0.00, '#1f4f6b');
  g.addColorStop(0.30, '#153952');
  g.addColorStop(0.70, '#0d2538');
  g.addColorStop(1.00, '#071522');
  c.fillStyle = g;
  c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

  // Drifting background sea-ice floes behind the bear
  for (let i = 0; i < 4; i++) {
    const fx = ((floor(hash(i * 43 + 7) * 560) - round(scrollX * 0.72 + f * 0.35)) % 560 + 560) % 560 - 40;
    const bob = sin(f * 0.08 + i * 2.1) * 1.2;
    drawDriftIceChunk(c, fx, wy - 3 + bob, 22 + (i % 3) * 12, 5 + (i % 2) * 2, i * 11);
  }

  // Frigid Arctic current glints
  for (let i = 0; i < 30; i++) {
    const rx = ((floor(hash(i * 19 + 3) * LOGICAL_W) - round(scrollX * 1.15 + f * 1.3)) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
    const ry = wy + 4 + floor(hash(i * 11 + 7) * 42);
    const rw = 10 + floor(hash(i * 23) * 24);
    c.fillStyle = i % 3 === 0 ? 'rgba(186, 232, 252, 0.38)' : 'rgba(92, 162, 198, 0.32)';
    c.fillRect(rx, ry, rw, 1);
  }
  c.restore();
}

// Translucent foreground frigid Arctic Ocean + floating brash ice + explosive splash columns + outer-contour 3D shake spray!
export function drawPolarBearWaterForeground(c, rig, scrollX, showFx) {
  const w = rig.water;
  if (!w) return;
  const wy = w.surfaceY ?? (GROUND_Y - 34);
  const f = rig.f || 0;
  const cx = rig.cx;

  c.save();
  if (!w.shakeOnly) {
    const fgG = c.createLinearGradient(0, wy, 0, LOGICAL_H);
    fgG.addColorStop(0.00, 'rgba(34, 88, 118, 0.56)');
    fgG.addColorStop(0.32, 'rgba(20, 58, 84, 0.74)');
    fgG.addColorStop(0.72, 'rgba(11, 34, 54, 0.88)');
    fgG.addColorStop(1.00, 'rgba(6, 18, 30, 0.95)');
    c.fillStyle = fgG;
    c.fillRect(0, wy, LOGICAL_W, LOGICAL_H - wy);

    // Submerged shadow beneath waterline
    c.fillStyle = 'rgba(5, 14, 24, 0.42)';
    c.beginPath();
    c.ellipse(cx + 2, wy + 13, 74, 11.5, 0, 0, PI * 2);
    c.fill();

    // Crisp icy meniscus waterline & churned foam
    for (let x = 0; x < LOGICAL_W; x += 4) {
      const wave = sin(x * 0.068 + f * 0.17 + scrollX * 0.08) * 1.3;
      const near = abs(x - cx) < 92;
      c.fillStyle = near ? 'rgba(224, 246, 255, 0.86)' : 'rgba(138, 202, 232, 0.52)';
      c.fillRect(x, round(wy + wave), 4, near ? 2 : 1);
    }

    // Radiating Arctic ocean wake rings
    const wakeAmp = w.wake ?? 0.55;
    if (wakeAmp > 0.05) {
      for (let k = 0; k < 3; k++) {
        const p = ((f * 0.05 + k / 3) % 1);
        const rx = 38 + p * 78;
        const a = (1 - p) * 0.48 * wakeAmp;
        c.strokeStyle = `rgba(206, 242, 255, ${a.toFixed(3)})`;
        c.lineWidth = 1.25;
        c.beginPath();
        c.ellipse(cx - p * 18, wy + 3 + p * 4.5, rx, 4.0 + p * 4.5, 0, 0, PI * 2);
        c.stroke();
      }
    }

    // Bow wave & paddling foam for 15 arctic_sea_swim
    if (showFx && w.bowWave > 0.05) {
      const bw = w.bowWave;
      const bowX = (rig.shoulder ? rig.shoulder[0] : cx + 40) + 18;
      drawIceWaveCrown(c, bowX, wy + 1, 38, 10.5 * bw, f * 3 + 7, 0.74 * bw, 'rgba(136, 206, 236, ');
      drawIceWaveCrown(c, bowX + 4, wy + 1, 24, 7.2 * bw, f * 5 + 13, 0.90 * bw, 'rgba(232, 248, 255, ');
      for (let i = 0; i < 6; i++) {
        const t = ((f * 0.13 + i / 6) % 1);
        const dx = bowX + 6 + (hash(i * 17 + 3) - 0.3) * 24 * t;
        const dy = wy - sin(t * PI) * (8.5 + hash(i * 11) * 7.5) * bw;
        c.fillStyle = `rgba(236, 252, 255, ${((1 - t) * 0.90).toFixed(3)})`;
        c.fillRect(round(dx), round(dy), 2, 2);
      }
    }

    // Explosive icy water surge + flying brash ice slabs (for 17 ice_water_emerge_surge!)
    if (showFx && w.splashes && w.splashes.length) {
      for (let sIdx = 0; sIdx < w.splashes.length; sIdx++) {
        const sp = w.splashes[sIdx];
        const life = clamp(sp.life, 0, 1);
        if (life < 0.04) continue;
        const t = 1 - life;
        const sc = sp.scale || 1.0;
        const ox = sp.x;
        const crownH = (14 + sin(clamp(t * 1.4, 0, 1) * PI) * 28) * sc;
        const spanW = (36 + t * 54) * sc;

        drawIceWaveCrown(c, ox, wy + 1, spanW, crownH, sIdx * 31 + 5, life * 0.78, 'rgba(104, 182, 218, ');
        drawIceWaveCrown(c, ox + 2, wy + 1, spanW * 0.78, crownH * 0.84, sIdx * 41 + 11, life * 0.92, 'rgba(234, 249, 255, ');

        for (let j = 0; j < 7; j++) {
          const frac = (j / 6) - 0.5;
          const ang = -PI * 0.5 + frac * 1.35 + (sp.dir || 0) * 0.25;
          const len = (16 + hash(sIdx * 19 + j * 13) * 28) * sc * sin(clamp(t * 1.35, 0, 1) * PI);
          drawArcticWaterJet(c, ox + frac * 22 * sc, wy, ang, len, (2.3 + hash(j * 7) * 1.5) * life, life * 0.88);
        }

        // Flying shattered glacier-ice crystals & frigid spray beads
        for (let k = 0; k < 16; k++) {
          const ang = -PI * 0.5 + (hash(sIdx * 29 + k * 17) - 0.5) * 1.8;
          const spd = (24 + hash(sIdx * 37 + k * 23) * 46) * sc;
          const px = ox + cos(ang) * spd * t + (sp.dir || 0) * 16 * t;
          const py = wy + sin(ang) * spd * t + 68 * t * t;
          if (py <= wy + 8) {
            if (k % 4 === 0) {
              // Spinning mini ice shard!
              c.save();
              c.translate(px, py);
              c.rotate(t * 8 + k);
              c.fillStyle = `rgba(214, 244, 255, ${(life * 0.94).toFixed(3)})`;
              c.fillRect(-2.2, -1.2, 4.4, 2.4);
              c.restore();
            } else {
              c.fillStyle = k % 2 === 0
                ? `rgba(238, 252, 255, ${(life * 0.92).toFixed(3)})`
                : `rgba(128, 204, 236, ${(life * 0.84).toFixed(3)})`;
              c.fillRect(round(px), round(py), k % 3 === 0 ? 2.2 : 1.5, 1.5);
            }
          }
        }
      }
    }

    // Foreground drifting ice floe chunks passing in front of waterline
    for (let i = 0; i < 3; i++) {
      const fx = ((floor(hash(i * 61 + 19) * 580) - round(scrollX * 1.28 + f * 0.55)) % 580 + 580) % 580 - 45;
      const bob = sin(f * 0.09 + i * 2.6) * 1.4;
      drawDriftIceChunk(c, fx, wy + 12 + i * 7 + bob, 16 + (i % 2) * 10, 4.5, i * 23);
    }
  }

  // Invariant #9: Continuous ballistic icy-water & snow beads strictly OUTSIDE the shaking bear silhouette!
  // ZERO toothpicks or stray strokes over the Polar Bear's face or white fur!
  if (showFx && w.shakeSpray > 0.05) {
    const amp = clamp(w.shakeSpray, 0, 1);
    const headPt = rig.headSocket || [cx + 52, GROUND_Y - 74];
    const shPt   = rig.shoulder   || [cx + 38, GROUND_Y - 71];
    const midPt  = rig.midSpine   || [cx,      GROUND_Y - 72];
    const pelPt  = rig.pelvis     || [cx - 42, GROUND_Y - 72];
    const emitters = [
      [headPt[0] + 10, headPt[1] - 32, -0.58],
      [headPt[0] - 14, headPt[1] - 30, -2.30],
      [headPt[0] + 34, headPt[1] - 4,  -0.16],
      [headPt[0] + 28, headPt[1] + 24,  0.34],
      [shPt[0]   - 4,  shPt[1]   - 36, -1.70],
      [midPt[0],       midPt[1]  - 36, -1.55],
      [pelPt[0]  - 6,  pelPt[1]  - 36, -2.10],
      [pelPt[0]  - 32, pelPt[1]  - 4,  -2.75],
    ];
    for (let i = 0; i < 28; i++) {
      const em = emitters[i % emitters.length];
      const period = 13 + (i % 5) * 2.4;
      const phase = hash(i * 37 + 11);
      const t = ((f / period + phase) % 1);
      const fade = sin(t * PI) * (1 - t * 0.45) * amp;
      if (fade < 0.05) continue;
      const spread = (hash(i * 19 + 5) - 0.5) * 0.62;
      const ang = em[2] + spread;
      const spd = 24 + hash(i * 29 + 3) * 28;
      const vx = cos(ang) * spd;
      const vy = sin(ang) * spd;
      const px = em[0] + vx * t;
      const py = em[1] + vy * t + 34 * t * t;
      if (py > GROUND_Y - 3) continue;
      const dvx = vx * 0.065;
      const dvy = (vy + 68 * t) * 0.065;
      c.strokeStyle = i % 3 === 0
        ? `rgba(232, 250, 255, ${(fade * 0.88).toFixed(3)})`
        : `rgba(136, 212, 245, ${(fade * 0.78).toFixed(3)})`;
      c.lineWidth = 1.15;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px - dvx, py - dvy);
      c.stroke();
      c.fillStyle = `rgba(244, 252, 255, ${(fade * 0.96).toFixed(3)})`;
      c.fillRect(round(px), round(py), i % 4 === 0 ? 2 : 1.5, 1.5);
    }
  }
  c.restore();
}
