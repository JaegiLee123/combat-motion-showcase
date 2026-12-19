// Hippopotamus (XXX Rank · 1,800 kg) High-Craft Physical 16-Bit Action FX
// Replaces primitive vector arcs/bars with grounded physical FX calibrated to sibling silver-life.js:
//   - Tapered razor-crescent wind/slash ribbons (0px knife tips, never overlapping snout)
//   - Branching earth cracks + shaded angular soil clods + grass blades + Bayer-dithered dust plumes
//   - Parabolic mist/mud droplets with real gravity & drag
//   - Zero floating flat rectangles, zero wireframe ellipses, zero Wi-Fi semicircles!

import { GROUND_Y, clamp, mix } from './hippo-rig.js?v=20261219_224021_gemini';
import { drawHippoBreathFX } from './hippo-breath.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, abs, hypot, floor, round } = Math;

const rnd = (k) => {
  const v = sin(k * 91.371 + 17.13) * 43758.5453;
  return v - floor(v);
};

// Tapered needle-point kinetic streak (thick blunt head -> razor 0px tail, like silver-fx.js slash)
function drawSlash(c, p, q, w, col) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const d = hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  c.quadraticCurveTo(p[0] + dx * 0.28 + nx * w, p[1] + dy * 0.28 + ny * w, q[0], q[1]);
  c.quadraticCurveTo(p[0] + dx * 0.28 - nx * w * 0.62, p[1] + dy * 0.28 - ny * w * 0.62, p[0], p[1]);
  c.closePath();
  c.fill();
}

// Variable-width tapered crescent arc (0px razor tips at both ends -> organic thick belly at middle!)
function drawTaperedCrescent(c, cx, cy, rx, ry, rot, a0, a1, maxThick, col) {
  const segs = 18;
  const outer = [];
  const inner = [];
  const cs = cos(rot), sn = sin(rot);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = mix(a0, a1, t);
    const bulge = Math.pow(sin(t * PI), 1.35) * maxThick;
    const ux = cos(a), uy = sin(a);
    const ox = ux * (rx + bulge * 0.65);
    const oy = uy * (ry + bulge * 0.65);
    const ix = ux * max(1, rx - bulge * 0.45);
    const iy = uy * max(1, ry - bulge * 0.45);
    outer.push([cx + ox * cs - oy * sn, cy + ox * sn + oy * cs]);
    inner.push([cx + ix * cs - iy * sn, cy + ix * sn + iy * cs]);
  }
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i < outer.length; i++) c.lineTo(outer[i][0], outer[i][1]);
  for (let i = inner.length - 1; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]);
  c.closePath();
  c.fill();
}

// Organic 16-bit layered dust puff (warm sunlit crown + ochre mid + umber shadow base, ZERO boxy squares!)
function drawDustPlume(c, x, y, r, alpha) {
  if (alpha < 0.03 || r < 1.5) return;
  c.save();
  // Soft layered billowing clusters (3 overlapping soft circles -> organic pixel smoke puff)
  const blobs = [
    [-r * 0.45, -r * 0.15, r * 0.68],
    [ r * 0.35, -r * 0.08, r * 0.62],
    [ 0,        -r * 0.42, r * 0.78],
  ];
  // Base earth shadow
  c.globalAlpha = alpha * 0.55;
  c.fillStyle = '#7e694a';
  for (const [bx, by, br] of blobs) {
    c.beginPath(); c.arc(round(x + bx), round(y + by + r * 0.15), br, 0, PI * 2); c.fill();
  }
  // Mid dusty ochre
  c.globalAlpha = alpha * 0.72;
  c.fillStyle = '#b99f72';
  for (const [bx, by, br] of blobs) {
    c.beginPath(); c.arc(round(x + bx), round(y + by), br * 0.86, 0, PI * 2); c.fill();
  }
  // Sunlit cream rim on top edge
  c.globalAlpha = alpha * 0.52;
  c.fillStyle = '#e7d6ae';
  c.beginPath(); c.arc(round(x - r * 0.1), round(y - r * 0.52), r * 0.52, 0, PI * 2); c.fill();
  c.restore();
}

// Shaded angular earth clod (dark soil body + sunlit top rim, matching silver-life.js!)
function drawSoilClod(c, x, y, sz, rot, alpha) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(round(x), round(y));
  c.rotate(rot);
  c.fillStyle = '#3f3427';
  c.beginPath();
  c.moveTo(-sz, -sz * 0.35);
  c.lineTo(0, -sz * 0.95);
  c.lineTo(sz * 0.95, -sz * 0.1);
  c.lineTo(sz * 0.35, sz * 0.75);
  c.lineTo(-sz * 0.85, sz * 0.55);
  c.closePath();
  c.fill();
  // Sunlit top facet
  c.strokeStyle = '#d4b378';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(-sz * 0.8, -sz * 0.3);
  c.lineTo(0, -sz * 0.85);
  c.lineTo(sz * 0.8, -sz * 0.1);
  c.stroke();
  c.restore();
}

// Tumbling riverbank grass blade
function drawGrassBlade(c, x, y, sz, spin, alpha) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(round(x), round(y));
  c.rotate(spin);
  const w = sz * (0.22 + 0.78 * abs(cos(spin * 1.4)));
  c.fillStyle = '#536f45';
  c.beginPath();
  c.moveTo(-sz, 0);
  c.lineTo(-sz * 0.1, -w * 0.45);
  c.lineTo(sz, 0);
  c.lineTo(0, w * 0.35);
  c.closePath();
  c.fill();
  c.fillStyle = '#9bb067';
  c.beginPath();
  c.moveTo(-sz, 0);
  c.lineTo(0, -w * 0.38);
  c.lineTo(sz, 0);
  c.closePath();
  c.fill();
  c.restore();
}

export function drawHippoPhysicalFX(c, rig, landmarks, showFx) {
  if (!showFx) return;

  // 1) Approved 16-bit Bayer 4x4 dual-nostril breath + deep mouth sigh vapor (UNMODIFIED!)
  drawHippoBreathFX(c, rig, landmarks, showFx);

  // 2) 1,800 PSI Bite Snap Impact (tapered broken shock crescents + saliva/air mist bursts — ZERO flat bars!)
  if (rig.biteSnap > 0.05) {
    const [mx, my] = landmarks.mouth;
    const prog = 1 - rig.biteSnap;
    const ox = mx + 10;
    const oy = my + 1;
    c.save();
    // Broken razor-tapered shock crescents (dark ink shadow rim + warm sunlit ivory core)
    c.globalAlpha = clamp(rig.biteSnap * 0.85);
    drawTaperedCrescent(c, ox, oy, 8 + prog * 28, 12 + prog * 26, 0, -0.95, 0.88, 3.6 * rig.biteSnap, 'rgba(32, 24, 28, 0.45)');
    drawTaperedCrescent(c, ox + 1, oy, 7 + prog * 26, 11 + prog * 24, 0, -0.88, 0.82, 2.8 * rig.biteSnap, '#fff3d4');
    drawTaperedCrescent(c, ox + 2, oy, 11 + prog * 34, 14 + prog * 31, 0, -0.62, 0.58, 1.8 * rig.biteSnap, '#e5b96b');
    // Needle-point kinetic bursts & mist droplets
    for (let i = 0; i < 9; i++) {
      const a = -1.05 + (i / 8) * 2.1 + (rnd(i * 19) - 0.5) * 0.16;
      const r0 = 8 + prog * (16 + rnd(i * 31) * 18);
      const len = (5 + rnd(i * 47) * 9) * rig.biteSnap;
      const p0 = [ox + cos(a) * (r0 + len), oy + sin(a) * (r0 + len)];
      const p1 = [ox + cos(a) * r0, oy + sin(a) * r0];
      drawSlash(c, p0, p1, 0.8 + rnd(i * 13) * 0.9, i % 3 === 0 ? '#2b2226' : '#fff4d6');
    }
    c.restore();
  }

  // 3) Jaw-Clap Acoustic Warning Snap (realistic translucent pressurized air-snap puff + fine mist flecks!)
  if (rig.jawClap > 0.05) {
    const [mx, my] = landmarks.mouth;
    const prog = 1 - rig.jawClap;
    const ox = mx + 4;
    const oy = my + 2;
    c.save();
    // Thin translucent compressed-air ripple (never a thick opaque white bean!)
    c.globalAlpha = clamp(rig.jawClap * 0.42);
    drawTaperedCrescent(c, ox + 2, oy, 10 + prog * 26, 13 + prog * 24, 0, -0.95, 0.95, 1.35 * rig.jawClap, '#eaf6fa');
    c.globalAlpha = clamp(rig.jawClap * 0.26);
    drawTaperedCrescent(c, ox + 6, oy, 15 + prog * 36, 17 + prog * 32, 0, -0.78, 0.78, 0.95 * rig.jawClap, '#c2dfea');
    // Expanding translucent moisture mist cloud + fine pressurized droplets shooting from the slammed jaws
    const cloudR = 4 + prog * 14;
    const grad = c.createRadialGradient(ox + 6 + prog * 14, oy, 1, ox + 6 + prog * 14, oy, cloudR);
    grad.addColorStop(0, `rgba(236, 249, 252, ${(rig.jawClap * 0.34).toFixed(3)})`);
    grad.addColorStop(0.6, `rgba(205, 232, 240, ${(rig.jawClap * 0.16).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(195, 224, 234, 0)');
    c.globalAlpha = 1;
    c.fillStyle = grad;
    c.beginPath(); c.arc(ox + 6 + prog * 14, oy, cloudR, 0, PI * 2); c.fill();
    for (let i = 0; i < 9; i++) {
      const a = -0.82 + (i / 8) * 1.64 + (rnd(i * 17) - 0.5) * 0.12;
      const dist = 6 + prog * (22 + rnd(i * 23) * 16);
      const px = ox + cos(a) * dist;
      const py = oy + sin(a) * dist + prog * prog * 8;
      c.globalAlpha = clamp(rig.jawClap * 0.72);
      c.fillStyle = i % 2 === 0 ? '#f4fbff' : '#bfd6df';
      c.fillRect(round(px), round(py), 1.5, 1.5);
    }
    c.restore();
  }

  // 4) Kinetic Snout Sweep / Uppercut Air-Cut Ribbons (tucked right beside leading muzzle edge, feathered air look!)
  if (rig.sweepArc && rig.sweepArc.alpha > 0.04) {
    const sw = rig.sweepArc;
    const a = clamp(sw.alpha);
    const [mx, my] = landmarks.mouth;
    c.save();
    if (sw.kind === 'uppercut') {
      const ox = mx - 4;
      const oy = my + 12;
      c.globalAlpha = a * 0.22;
      drawTaperedCrescent(c, ox, oy, 24, 28, -0.18, -1.25, 0.12, 3.6 * a, '#2a2224');
      c.globalAlpha = a * 0.64;
      drawTaperedCrescent(c, ox + 2, oy - 1, 23, 27, -0.18, -1.18, 0.08, 2.4 * a, '#f6eed9');
      c.globalAlpha = a * 0.40;
      drawTaperedCrescent(c, ox + 6, oy - 2, 29, 33, -0.18, -1.02, -0.06, 1.4 * a, '#d8c59e');
      for (let i = 0; i < 5; i++) {
        const ang = -1.15 + i * 0.26;
        const r = 24 + (i % 2) * 8 + (1 - a) * 10;
        const p0 = [ox + cos(ang) * r, oy + sin(ang) * r];
        const p1 = [p0[0] + sin(ang) * 10 * a, p0[1] - cos(ang) * 10 * a];
        c.globalAlpha = a * 0.58;
        drawSlash(c, p0, p1, 0.8, i % 2 === 0 ? '#f8f2e2' : '#cfbea0');
      }
    } else {
      // Sweeps tightly right along the leading cheek/snout wake (zero detached gap!)
      const ox = mx - 4;
      const oy = my + 1;
      const tilt = sw.tilt || -0.06;
      c.globalAlpha = a * 0.22;
      drawTaperedCrescent(c, ox, oy, 27, 17, tilt, -0.92, 0.86, 3.8 * a, '#282024');
      c.globalAlpha = a * 0.66;
      drawTaperedCrescent(c, ox + 2, oy, 26, 16, tilt, -0.88, 0.82, 2.6 * a, '#f6eed9');
      c.globalAlpha = a * 0.42;
      drawTaperedCrescent(c, ox + 6, oy, 33, 21, tilt, -0.72, 0.68, 1.5 * a, '#d4c19a');
      for (let i = 0; i < 6; i++) {
        const yOff = -14 + i * 5.6;
        const xStart = ox + 16 + (i % 3) * 7 + (1 - a) * 14;
        const len = (9 + (i % 2) * 6) * a;
        c.globalAlpha = a * 0.55;
        drawSlash(c, [xStart + len, oy + yOff], [xStart, oy + yOff + 1], 0.75, i % 2 === 0 ? '#faf4e6' : '#c9b793');
      }
    }
    c.restore();
  }

  // 5) Seismic Ground Impact (Branching Earth Cracks + Layered Rolling Clay Dust Plumes + Shaded Clods + Grass!)
  if (rig.stompWave && rig.stompWave.life > 0.04) {
    const st = rig.stompWave;
    const life = clamp(st.life);
    const prog = 1 - life;
    const sx = st.x;
    const sy = st.y ?? GROUND_Y;
    const sc = st.scale || 1;
    c.save();

    // 5a) Dark impact depression + branching ground cracks (matching silver-life.js!)
    c.globalAlpha = clamp(life * 1.15) * 0.82;
    c.fillStyle = '#33291e';
    c.beginPath();
    c.ellipse(round(sx), round(sy + 1), 11 * sc, 2.2 * sc, 0, 0, PI * 2);
    c.fill();

    const crackSteps = min(4, 1 + floor(prog * 6));
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      let px = sx + dir * (6 + (i >> 1) * 4) * sc;
      let py = sy + 0.8;
      c.strokeStyle = i % 2 === 0 ? '#2b2219' : '#4a3a29';
      for (let k = 0; k < crackSteps; k++) {
        const nx = px + dir * (4.5 + rnd(i * 37 + k * 11) * 7.5) * sc;
        const ny = py + (0.6 + rnd(i * 19 + k * 23) * 2.2) * sc;
        c.lineWidth = max(0.7, 1.4 - k * 0.25);
        c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
        px = nx; py = ny;
      }
    }

    // 5b) Outward rolling organic clay dust plumes on BOTH sides
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const tier = (i >> 1);
      const u = clamp(prog * (1.15 - tier * 0.12));
      const roll = 1 - Math.pow(1 - u, 2.1);
      const px = sx + dir * (8 + (16 + tier * 15) * roll * sc);
      const py = sy - 1 - (5 + tier * 4) * roll * sc;
      const rad = (4.5 + 8.5 * roll + tier * 2.0) * sc;
      const a = sin(u * PI) * Math.pow(1 - u, 0.8) * 0.78;
      drawDustPlume(c, px, py, rad, a);
    }

    // 5c) Shaded tumbling earth clods & torn grass blades following real parabolic arcs
    const clodN = round(10 * sc);
    for (let i = 0; i < clodN; i++) {
      const seed = i * 43 + 7;
      const r = rnd(seed);
      const dir = i % 2 === 0 ? 1 : -1;
      const u = clamp((prog - (i % 3) * 0.05) / (0.72 + r * 0.28));
      if (u <= 0 || u >= 1) continue;
      const reach = dir * (10 + (26 + r * 32) * sc) * (u * (1.6 - 0.6 * u));
      const peakH = (12 + rnd(seed + 5) * 26) * sc;
      const px = sx + reach;
      const py = sy - 1 - 4 * u * (1 - u) * peakH;
      const alpha = clamp((1 - u) * 2.8);
      if (i % 4 === 0) {
        drawGrassBlade(c, px, py, 2.4 + r * 2.2, r * 12 + dir * u * 7, alpha * 0.9);
      } else {
        drawSoilClod(c, px, py, 1.3 + r * 1.8, r * 9 + dir * u * 5, alpha * 0.92);
      }
    }
    c.restore();
  }

  // 6) Rider Shake-Off / Head-Shake Physical Mud & Moisture Spray (ZERO Wi-Fi arcs! Strictly tangential droplets + hide dust!)
  if (rig.shakeOff > 0.05) {
    const amt = clamp(rig.shakeOff);
    const [bx, by] = rig.midSpine;
    c.save();
    for (let i = 0; i < 11; i++) {
      const seed = i * 59 + 13;
      const ph = ((rig.f * 0.085 + rnd(seed)) % 1);
      // Launch strictly from the outer dorsal crest & shoulders outward!
      const along = -42 + (i / 10) * 86;
      const startX = bx + along;
      const startY = by - 36 + abs(along) * 0.14;
      const dirX = along >= 0 ? 1 : -1;
      const vx = dirX * (18 + rnd(seed + 3) * 28) + sin(rig.f * 0.35 + i) * 6;
      const vy = -(18 + rnd(seed + 7) * 24);
      const px = startX + vx * ph;
      const py = startY + vy * ph + 44 * ph * ph;
      const alpha = sin(ph * PI) * (1 - ph) * amt * 0.92;
      if (alpha < 0.06) continue;
      if (i % 3 === 0) {
        // Fine sunlit dust/dander puff detaching from dry back
        drawDustPlume(c, px, py, 2.6 + ph * 3.8, alpha * 0.48);
      } else if (i % 3 === 1) {
        // Tapered water/sweat droplet flying tangentially with velocity tail
        const vdx = vx * 0.08, vdy = (vy + 88 * ph) * 0.08;
        c.globalAlpha = alpha * 0.85;
        drawSlash(c, [px, py], [px - vdx, py - vdy], 0.95, '#e8f3f4');
      } else {
        // Tiny flung dried-mud crumb
        drawSoilClod(c, px, py, 1.15 + rnd(seed + 9) * 0.9, ph * 8 + i, alpha * 0.85);
      }
    }
    c.restore();
  }

  // 7) Sun-Baked Overheating Air-Shimmer (delicate broken translucent heat-haze wisps above spine)
  if (rig.heatSweat > 0.18) {
    const hs = clamp(rig.heatSweat);
    const [bx, by] = rig.midSpine;
    c.save();
    for (let i = 0; i < 5; i++) {
      const u = ((rig.f * 0.015 + i * 0.21) % 1);
      const x0 = bx - 44 + i * 22;
      const y0 = by - 44 - u * 26;
      const a = sin(u * PI) * hs * 0.36;
      if (a < 0.04) continue;
      c.globalAlpha = a;
      c.strokeStyle = i % 2 === 0 ? '#f6e7bd' : '#edd0c8';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(x0 + sin(u * 9 + i) * 2.4, y0 + 8);
      c.quadraticCurveTo(x0 - sin(u * 9 + i) * 2.6, y0 + 4, x0 + sin(u * 9 + i) * 1.8, y0);
      c.stroke();
    }
    c.restore();
  }

  // 8) Incoming Thrown Pebbles & Sand Puff Deflecting off Brow (shaded stones + organic dust puff!)
  if (rig.incomingDebris && rig.incomingDebris.life > 0.04) {
    const db = rig.incomingDebris;
    const [mx, my] = landmarks.nearNostril;
    c.save();
    for (let i = 0; i < 6; i++) {
      const p = db.progress;
      const hit = p >= 0.44;
      let px, py;
      if (!hit) {
        const t = p / 0.44;
        px = mx + 76 * (1 - t) + (i - 2.5) * 6;
        py = my - 20 + i * 4.5 - sin(t * PI) * 9;
      } else {
        const t = (p - 0.44) / 0.56;
        px = mx + 5 + (16 + i * 7) * t;
        py = my - 13 + (i - 2.5) * 9 * t + t * t * 26;
      }
      drawSoilClod(c, px, py, i % 2 === 0 ? 1.8 : 1.3, p * 9 + i * 2, clamp(db.life * 0.95));
    }
    if (db.progress >= 0.38 && db.progress <= 0.82) {
      const dp = (db.progress - 0.38) / 0.44;
      drawDustPlume(c, mx + 2, my - 12 - dp * 5, 5 + dp * 9, (1 - dp) * 0.72);
    }
    c.restore();
  }

  // 9) Grounded Footstep & Skid Dust Plumes + Small Kicked Pebbles (replaces blocky rectangles!)
  for (let idx = 0; idx < rig.dust.length; idx++) {
    const p = rig.dust[idx];
    const life = clamp(p.life);
    const prog = 1 - life;
    const r = (3.8 + prog * 7.8) * (p.size || 1);
    drawDustPlume(c, p.x - prog * 7, p.y - 1 - prog * 3.5, r, life * 0.68);
    if ((p.size || 1) >= 1.15 && life > 0.25) {
      drawSoilClod(c, p.x - 4 - prog * 18, p.y - 2 - 4 * prog * (1 - prog) * 11, 1.35, prog * 6 + idx, life * 0.85);
      drawSoilClod(c, p.x + 5 + prog * 12, p.y - 2 - 4 * prog * (1 - prog) * 8, 1.1, -prog * 5 + idx, life * 0.75);
    }
  }

  // 10) 5cm Armor Hide Blunt Bounce Ripple (hide_armor_demo)
  if (rig.armorBounce && rig.armorBounce.life > 0.04) {
    const ab = rig.armorBounce;
    const life = clamp(ab.life);
    const prog = 1 - life;
    const bx = ab.x, by = ab.y;
    c.save();
    c.globalAlpha = life * 0.75;
    drawTaperedCrescent(c, bx, by, 5 + prog * 18, 6 + prog * 20, 0, -1.1, 1.1, 2.0 * life, '#f4ebd2');
    c.globalAlpha = life * 0.48;
    drawTaperedCrescent(c, bx + 2, by, 9 + prog * 26, 10 + prog * 28, 0, -0.85, 0.85, 1.2 * life, '#d6b67a');
    drawDustPlume(c, bx + 4 + prog * 8, by + 2, 3.5 + prog * 5.5, life * 0.58);
    c.restore();
  }

  // 11) 1.8-Ton Armored Shoulder / Body-Slam Explosive Air-Displacement Burst (16 flank_check!)
  if (rig.shoulderSlam && rig.shoulderSlam.life > 0.04) {
    const sl = rig.shoulderSlam;
    const life = clamp(sl.life);
    const prog = 1 - life;
    const sx = sl.x, sy = sl.y;
    c.save();
    // Heavy multi-layered tapered air-shock crescents blasting forward off the 1.8-ton armored shoulder
    c.globalAlpha = life * 0.45;
    drawTaperedCrescent(c, sx - 6, sy, 14 + prog * 36, 28 + prog * 34, 0, -1.12, 1.12, 6.2 * life, '#261e22');
    c.globalAlpha = life * 0.88;
    drawTaperedCrescent(c, sx - 2, sy, 13 + prog * 34, 27 + prog * 32, 0, -1.06, 1.06, 4.4 * life, '#fff4da');
    c.globalAlpha = life * 0.62;
    drawTaperedCrescent(c, sx + 4, sy, 18 + prog * 46, 32 + prog * 38, 0, -0.85, 0.85, 2.6 * life, '#dfbc76');
    // Forward supersonic wind-cut needles + flung dust plumes
    for (let i = 0; i < 10; i++) {
      const a = -0.95 + (i / 9) * 1.9 + (rnd(i * 29) - 0.5) * 0.12;
      const r0 = 12 + prog * (28 + rnd(i * 41) * 26);
      const len = (10 + rnd(i * 19) * 14) * life;
      const p0 = [sx + cos(a) * (r0 + len), sy + sin(a) * (r0 + len)];
      const p1 = [sx + cos(a) * r0, sy + sin(a) * r0];
      c.globalAlpha = life * 0.82;
      drawSlash(c, p0, p1, 1.0 + rnd(i * 13) * 0.8, i % 3 === 0 ? '#2b2226' : '#fff5dd');
    }
    drawDustPlume(c, sx + 12 + prog * 24, sy + 24, 7 + prog * 11, life * 0.65);
    c.restore();
  }
}
