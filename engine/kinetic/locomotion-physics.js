// Shared Zero-Slip World-Anchored Locomotion & Heavy Impact Physics Engine
// Eliminates foot-skating / moonwalking (0.00 px/frame stance slip) and replaces flat conveyor-belt
// scrolling with authentic species-specific pulsed propulsion and sharp asymmetric landing weight ("쿵! 쿵! 쿵!").

const { sin, cos, PI, max, min, pow, abs } = Math;
const TAU = PI * 2;

export function clamp(v, a = 0, b = 1) { return min(b, max(a, v)); }
export function mix(a, b, t) { return a + (b - a) * t; }
export function smooth(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }

/**
 * Seamless periodic world-X curve with pulsed propulsion velocity.
 * - Exact loop invariance: pulsedWorldX(f + period) === pulsedWorldX(f) + distPerCycle
 * - Velocity peaks at (1 + pulseAmp) * avgV when (f/period) === pulsePhase (push-off explosion)
 * - Velocity compresses to (1 - pulseAmp) * avgV at landing bite ("쿵!")
 * - Works for both forward (distPerCycle > 0) and backward retreat (distPerCycle < 0).
 */
export function pulsedWorldX(f, period, distPerCycle, pulseAmp = 0.28, pulsePhase = 0.0, harmonics = 1) {
  const A = clamp(pulseAmp, -0.45, 0.45);
  const t = f / period;
  const w = TAU * harmonics;
  return distPerCycle * (t + (A / w) * (sin(w * (t - pulsePhase)) - sin(-w * pulsePhase)));
}

/**
 * Piecewise C1 multi-beat world-X curve for 3-hit advancing combos, burst charges & rams.
 * Each segment: { f0, f1, dist, power? }
 * - Zero velocity before f0 and after f1 (eliminates ice-skating during windup coils & impact hitstops!).
 * - power > 1 sharpens acceleration (explosive burst); power < 1 front-loads lunge speed (quick snap!).
 */
export function buildBeatWorldX(segments, baseX = 0) {
  return (f) => {
    let x = baseX;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (f <= s.f0) continue;
      if (f >= s.f1) {
        x += s.dist;
      } else {
        const u = clamp((f - s.f0) / max(0.001, s.f1 - s.f0), 0, 1);
        const p = s.power ?? 1.0;
        const shaped = p === 1.0 ? smooth(u) : smooth(pow(u, p));
        x += s.dist * shaped;
      }
    }
    return x;
  };
}

/**
 * Exact Zero-Slip World-Pinned Cyclic Foot Solver.
 * Guarantees: scrollX(f) + foot.x === CONSTANT (0.000 px/frame slip) on every stance frame!
 *
 * IMPORTANT: Pass worldXFn(t) = scrollXFn(t) + (cxFn(t) - cx0).
 * Then foot.x = cx(f) + (pinWorld - worldXFn(f)) = cx0 + pinWorld - scrollXFn(f),
 * so scrollXFn(f) + foot.x === cx0 + pinWorld (100% nailed to the dirt even when cx oscillates!).
 */
export function worldLockedCyclicFoot(f, worldXFn, cfg) {
  const {
    cx,
    restOffset,
    period,
    phaseOffset = 0,
    stanceFrac = 0.52,
    liftH = 16,
    reachBias = 0,
    toeScale = 0.24,
    dir = 1,
    impactDur = 7.5,
  } = cfg;

  const age = ((f - phaseOffset * period) % period + period) % period;
  const cycleStart = f - age;
  const stanceDur = stanceFrac * period;
  const swingDur = max(1, period - stanceDur);

  const pinAt = (cs) => worldXFn(cs + stanceDur * 0.5) + restOffset + reachBias;
  const curW = worldXFn(f);

  if (age <= stanceDur) {
    const wx = pinAt(cycleStart);
    const x = cx + (wx - curW);
    const u = age / max(0.001, stanceDur);
    // Sharp asymmetric landing impact pulse ("쿵!") right on touchdown (age = 0)
    const impact = age < impactDur ? pow(1 - age / impactDur, 1.75) : 0;
    const pushOff = u > 0.64 ? smooth((u - 0.64) / 0.36) : 0;
    const strike = age < 3.0;
    const toePitch = -dir * pushOff * toeScale * 0.72;
    return {
      x,
      dx: x - (cx + restOffset),
      lift: 0,
      toePitch,
      planted: true,
      strike,
      impact,
      pushOff,
    };
  }

  // Swing phase: crisp whip-forward + decisive heavy downward stamp into next world pin!
  const u = clamp((age - stanceDur) / swingDur, 0, 1);
  const pre = pinAt(cycleStart);
  const next = pinAt(cycleStart + period);
  const shift = smooth(clamp((u - 0.03) / 0.89, 0, 1));
  const wx = mix(pre, next, shift);
  const x = cx + (wx - curW);
  const lift = liftH * pow(sin(u * PI), 0.74) * (0.94 + 0.14 * sin(u * PI * 2));
  const toePitch = dir * sin(u * PI) * toeScale * (1.0 - u * 1.15);
  return {
    x,
    dx: x - (cx + restOffset),
    lift,
    toePitch,
    planted: false,
    strike: false,
    impact: 0,
    pushOff: 0,
  };
}

/**
 * Exact Zero-Slip World-Pinned Scheduled Step Solver for multi-beat combos, bursts, rams & lunges.
 * `steps`: ordered array of { liftF, landF, pinF?, bias?, liftH?, toeScale? }
 * - Foot stays 100% locked to its current world pin during EVERY stance interval.
 * - During each [liftF..landF], cleanly arcs from previous pin to next pin and STAMPS down at landF!
 * - `initPinF` (default 0) and `initBias` (default 0) define the initial world pin before steps[0].liftF.
 */
export function worldLockedScheduledFoot(f, worldXFn, cx, steps, restOffset, opts = {}) {
  const defaultLiftH = opts.liftH ?? 16;
  const defaultToe = opts.toeScale ?? 0.22;
  const dir = opts.dir ?? 1;
  const impactDur = opts.impactDur ?? 8.0;
  const initPin = worldXFn(opts.initPinF ?? 0) + restOffset + (opts.initBias ?? 0);
  const curW = worldXFn(f);

  const pinOf = (k) => {
    if (k < 0) return initPin;
    const st = steps[k];
    const pf = st.pinF !== undefined ? st.pinF : st.landF;
    return worldXFn(pf) + restOffset + (st.bias ?? 0);
  };

  let activePinIdx = -1;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    if (f < st.liftF) break;
    if (f <= st.landF) {
      // Currently in swing for step i!
      const u = clamp((f - st.liftF) / max(0.001, st.landF - st.liftF), 0, 1);
      const pre = pinOf(i - 1);
      const next = pinOf(i);
      const shift = smooth(clamp((u - 0.03) / 0.90, 0, 1));
      const wx = mix(pre, next, shift);
      const x = cx + (wx - curW);
      const lh = st.liftH ?? defaultLiftH;
      const lift = lh * pow(sin(u * PI), 0.74) * (0.94 + 0.12 * sin(u * PI * 2));
      const toePitch = dir * sin(u * PI) * (st.toeScale ?? defaultToe) * (1.0 - u * 1.15);
      return {
        x,
        dx: x - (cx + restOffset),
        lift,
        toePitch,
        planted: false,
        strike: false,
        impact: 0,
        pushOff: 0,
      };
    }
    activePinIdx = i;
  }

  // Planted at activePinIdx!
  const wx = pinOf(activePinIdx);
  const x = cx + (wx - curW);
  let impact = 0;
  let strike = false;
  if (activePinIdx >= 0) {
    const age = f - steps[activePinIdx].landF;
    if (age >= 0 && age < impactDur) {
      impact = pow(1 - age / impactDur, 1.75);
      strike = age < 3.0;
    }
  }
  return {
    x,
    dx: x - (cx + restOffset),
    lift: 0,
    toePitch: 0,
    planted: true,
    strike,
    impact,
    pushOff: 0,
  };
}

/**
 * Zero-slip world-pinned stationary feet for in-place lunges, swipes, bites & uppercuts.
 * Keeps all planted feet nailed to baseCx + restOffset instead of roller-skating with transient cx!
 */
export function pinInPlaceFeet(baseCx, restOffsets, biases = null) {
  return restOffsets.map((off, i) => ({
    x: baseCx + off + (biases ? (biases[i] || 0) : 0),
    lift: 0,
    toePitch: 0,
    planted: true,
    strike: false,
    impact: 0,
    pushOff: 0,
  }));
}

/**
 * Helper to compute combined landing shock & asymmetric weight thud across a list of solved feet.
 * Returns { frontImpact, hindImpact, maxImpact, frontPush, hindPush, dustPoints }.
 */
export function evaluateQuadImpact(feet, groundY, dustScale = 1.25) {
  // Convention: [0: farHind, 1: farFront, 2: nearHind, 3: nearFront]
  const hindImpact = max(feet[0].impact || 0, feet[2].impact || 0);
  const frontImpact = max(feet[1].impact || 0, feet[3].impact || 0);
  const maxImpact = max(hindImpact, frontImpact);
  const hindPush = max(feet[0].pushOff || 0, feet[2].pushOff || 0);
  const frontPush = max(feet[1].pushOff || 0, feet[3].pushOff || 0);
  const dust = [];
  for (let i = 0; i < feet.length; i++) {
    const ft = feet[i];
    if (ft.impact > 0.14) {
      dust.push({
        x: ft.x - (i === 1 || i === 3 ? 2 : 6),
        y: groundY - (i < 2 ? 3 : 0),
        life: clamp(ft.impact * 1.05, 0, 1),
        size: dustScale * (i === 1 || i === 3 ? 1.08 : 0.92),
      });
    }
  }
  return { frontImpact, hindImpact, maxImpact, frontPush, hindPush, dust };
}
