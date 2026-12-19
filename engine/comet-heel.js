// Bespoke 60 Hz choreography for Kickboxing Tier-4 finisher "혜성 내려차기" (comet-heel).
// Incorporates full human anatomical ankle/wrist ROM constraints (biomechanics-rom.md) and user director polish:
//   Beat 0 (F30, rear leg): Grounded front-foot pivot -> high chamber -> explosive 2F high roundhouse with
//     anatomically plantarflexed instep (+28 deg, never hyper-extended past human ROM).
//   Transition (F34-F48): Forward stomp springboard -> deep grounded crouch load (0.00px foot lock, zero float).
//   Beat 1 (F49-F62, near leg): Explosive aerial leap -> -36 deg torso arch -> SD heroic extended sky-apex leg
//     held high through F62 with dorsiflexed heel-blade (-24 deg -> -18 deg) poised directly above opponent's skull.
//   Climax (F63 -> F64 -> F65-F70):
//     F63: Enlarged heel (119%) slams squarely onto the CROWN of opponent's skull (neutral heel lock +8 deg).
//     F64: 1-frame gravity slam — attacker body drops +7.2px while heel cleaves ~31px straight down through head!
//     F65-F70: Heavy downward press hold (zero upward drift) as defender's knees buckle.
//   Follow-through & Landing (F71-F79): Kicking leg rides down over collapsing opponent (F75) while rear foot
//     plants solidly, then heavy athletic stomp landing (F79) -> clean high-guard recovery (F107).
import {clamp, dist, local, mix} from './build.js?v=20261219_224021_gemini';
import {footPose, movePose, orbitPoint, stride} from './skill-backspin.js?v=20261219_224021_gemini';

const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ramp = (a, b, v) => smooth((v - a) / Math.max(.001, b - a));
const plus = (p, x, y) => [p[0] + x, p[1] + y];
const cycle = t => Math.sin(Math.PI * clamp(t, 0, 1));
const tilt = (p, angle) => [
  p[0] * Math.cos(angle * RAD) - p[1] * Math.sin(angle * RAD),
  p[0] * Math.sin(angle * RAD) + p[1] * Math.cos(angle * RAD),
];
const angleOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
const shortest = (from, to, t) => from + (((to - from + 540) % 360) - 180) * t;
const polar = (pt, length, angle) => plus(pt, length * Math.cos(angle * RAD), length * Math.sin(angle * RAD));
const dotTip = (w, d, angle, tip) => local(w, d, angle)(tip, 0);

function limited(start, end, length) {
  const span = dist(start, end);
  return span > length ? mix(start, end, length / span) : end;
}

function bendJoint(start, end, first, second, hint, fixedSide) {
  const vx = end[0] - start[0], vy = end[1] - start[1], len = Math.max(.001, Math.hypot(vx, vy));
  const reach = clamp(len, Math.abs(first - second) + .01, first + second - .01);
  const along = (first * first - second * second + reach * reach) / (2 * reach);
  const bend = Math.sqrt(Math.max(0, first * first - along * along));
  const pole = (vx * (hint[1] - start[1]) - vy * (hint[0] - start[0])) / len;
  const side = fixedSide ?? clamp(pole / 7, -1, 1);
  const mid = mix(start, end, clamp(along / reach, 0, 1));
  return plus(mid, -side * vy * bend / len, side * vx * bend / len);
}

function solePitch(p, j) {
  const s = p.soles[j];
  return Math.atan2(s(6, 0)[1] - s(0, 0)[1], (s(6, 0)[0] - s(0, 0)[0]) * p.d) / RAD;
}

// Compute foot pitch directly from anatomical ankle deviation relative to shin vector!
// ankleDev: 0 = 90° neutral (heel chop), +28 = plantarflexed instep (high kick), -24 = dorsiflexed heel-blade.
function pitchForAnkle(knee, ankle, d, ankleDev) {
  const shinAng = Math.atan2(ankle[1] - knee[1], (ankle[0] - knee[0]) * d) / RAD;
  return shinAng - 90 + ankleDev;
}

function setSole(p, j, point, angle, origin = [4, 2.3], mat = false) {
  const scale = p.size.foot * (j ? .93 : 1), at = local(point, p.d, angle);
  const sole = (x, y) => {
    const v = at((x - origin[0]) * scale, y - origin[1]);
    if (mat) v[1] = Math.min(v[1], 141);
    return v;
  };
  p.soles[j] = sole;
  p.feet[j] = sole(0, 0);
  p.ankles[j] = sole(-1.45, -4.9);
}

function legLengths(base) {
  return [
    Math.max(18.2 * base.size.leg, ...base.roots.map((r, j) => dist(r, base.knees[j]))),
    Math.max(16.4 * base.size.leg, ...base.knees.map((k, j) => dist(k, base.ankles[j]))),
  ];
}

function armLengths(base, j) {
  return [dist(base.shoulders[j], base.elbows[j]), dist(base.elbows[j], base.hands[j])];
}

function shiftBody(base, x, y, lean, roll = 0) {
  const p = {...base}, d = p.d;
  p.hip = plus(base.hip, x, y);
  function move(pt, turn) {
    const [dx, dy] = tilt([(pt[0] - base.hip[0]) * d, pt[1] - base.hip[1]], turn);
    return plus(p.hip, dx * d, dy);
  }
  p.head = move(base.head, lean * .81);
  p.shoulders = base.shoulders.map((pt, j) => plus(move(pt, lean), d * (j ? -.65 : 1) * roll, (j ? .15 : -.3) * roll));
  p.hands = base.hands.map((pt, j) => plus(p.shoulders[j], pt[0] - base.shoulders[j][0], pt[1] - base.shoulders[j][1]));
  p.elbows = base.elbows.map((pt, j) => plus(p.shoulders[j], pt[0] - base.shoulders[j][0], pt[1] - base.shoulders[j][1]));
  p.angle = base.angle + lean * .51;
  p.lean = base.lean + lean;
  p.pelvis = base.pelvis + lean * .27;
  p.belt = local(p.hip, d, p.pelvis);
  p.roots = [p.belt(2.8 * p.size.hip, 1), p.belt(-3.6 * p.size.hip, 1)];
  p.chin = local(p.head, d, p.angle)(13 * p.size.head, 5 * p.size.head);
  p.fistAngles = [...base.fistAngles];
  p.fists = base.fists.map(pt => plus(pt, x, y));
  for (const key of ['feet', 'soles', 'ankles', 'knees']) p[key] = [...base[key]];
  return p;
}

function plantLeg(p, base, j, ball, clarity = 1) {
  setSole(p, j, [ball.x, ball.y], ball.pitch, [4, 2.3], ball.y >= 139.8);
  const [upper, lower] = legLengths(base);
  const hip = p.roots[j], ankle = p.ankles[j];
  const side = -base.d;
  const natural = bendJoint(hip, ankle, upper, lower, base.knees[j], side);
  const rise = clamp((ankle[1] - hip[1]) * .52, lower * .56, lower * .94);
  const dx = Math.sqrt(Math.max(0, lower * lower - rise * rise));
  const clean = limited(hip, [ankle[0] + base.d * dx, ankle[1] - rise], upper * 1.02);
  const silhouette = 1 - ramp(lower * .40, lower * .64, ankle[1] - natural[1]);
  const singular = 1 - ramp((upper + lower) * .28, (upper + lower) * .60, dist(hip, ankle));
  let knee = mix(natural, clean, clarity * Math.max(silhouette, singular));
  // Preserve 3/4 stance rear-knee compression smoothly near rest pose so short physiques (155cm) stay within human ankle ROM.
  if (j === 1 && clarity < 1) {
    const restRel = [base.knees[1][0] - base.hip[0], base.knees[1][1] - base.hip[1]];
    knee = mix(plus(p.hip, restRel[0], restRel[1]), knee, clarity);
  }
  p.knees[j] = knee;
  // Guarantee grounded ankle stays within anatomical 2D ROM [-70°, +60°] across extreme 155cm-205cm builds.
  const shinAng = Math.atan2(ankle[1] - knee[1], (ankle[0] - knee[0]) * p.d) / RAD;
  const dev = (((ball.pitch - (shinAng - 90) + 540) % 360) - 180);
  if (dev < -70 || dev > 60) {
    setSole(p, j, [ball.x, ball.y], shinAng - 90 + clamp(dev, -70, 60), [4, 2.3], ball.y >= 139.8);
  }
}

function solveArm(p, base, j, wrist, angle, hint, side, minimum = 3.5) {
  const [upper, lower] = armLengths(base, j), shoulder = p.shoulders[j];
  const forward = (wrist[0] - shoulder[0]) * p.d;
  if (forward < minimum * p.size.arm) wrist = plus(wrist, p.d * (minimum * p.size.arm - forward), 0);
  wrist = limited(shoulder, wrist, (upper + lower) * .994);
  const flex = bendJoint(shoulder, wrist, upper, lower, hint, side ?? p.d);
  const mid = mix(shoulder, wrist, upper / (upper + lower)), span = dist(shoulder, wrist);
  const room = Math.max(0, Math.min(upper - dist(shoulder, mid), lower - dist(wrist, mid)));
  const compact = plus(mid, -.26 * room * p.d, .75 * room);
  const elbow = mix(compact, flex, ramp(.25, .77, span / (upper + lower)));
  p.elbows[j] = elbow;
  p.hands[j] = wrist;
  // Keep wrist aligned within human anatomical ROM relative to forearm
  const faAng = Math.atan2(wrist[1] - elbow[1], (wrist[0] - elbow[0]) * p.d) / RAD;
  const diff = (((angle - faAng + 540) % 360) - 180);
  const clampedAng = faAng + clamp(diff, -58, 58);
  p.fistAngles[j] = clampedAng;
  p.fists[j] = dotTip(wrist, p.d, clampedAng, 8.5 * (j ? .90 : p.glove));
}

function highGuard(p, base, j, weight) {
  const original = p.elbows[j], at = local(p.head, p.d, p.angle);
  const cheek = at((j ? 13 : 6.5) * p.size.head, (j ? 1.5 : 8.5) * p.size.head);
  const target = mix(p.hands[j], cheek, weight);
  solveArm(p, base, j, target, shortest(p.fistAngles[j], j ? -58 : -44, weight), plus(p.shoulders[j], -4 * p.d, 22));
  p.elbows[j] = mix(original, p.elbows[j], weight);
}

function swingBalanceArm(p, base, j, upperGoal, bendGoal, weight) {
  if (weight <= .001) return;
  const shoulder = p.shoulders[j], elbow = p.elbows[j], wrist = p.hands[j];
  const [uLen, fLen] = armLengths(base, j);
  const curU = angleOf(shoulder, elbow), curF = angleOf(elbow, wrist);
  const curBend = shortest(0, curF - curU, 1);
  const uAng = shortest(curU, upperGoal, weight);
  const fAng = uAng + shortest(curBend, bendGoal, weight);
  const lenU = dist(shoulder, elbow) * (1 - weight) + uLen * weight;
  const lenF = dist(elbow, wrist) * (1 - weight) + fLen * weight;
  p.elbows[j] = polar(shoulder, lenU, uAng);
  p.hands[j] = polar(p.elbows[j], lenF, fAng);
  const faAng = Math.atan2(p.hands[j][1] - p.elbows[j][1], (p.hands[j][0] - p.elbows[j][0]) * p.d) / RAD;
  p.fistAngles[j] = faAng + 8 * weight;
  p.fists[j] = dotTip(p.hands[j], p.d, p.fistAngles[j], 8.5 * (j ? .90 : p.glove));
}

// Target landmarks on opponent head:
//   Beat 0 (high kick): temple/front face -> local(head)(12.5, +3.5)
//   Beat 1 (axe kick):  CROWN (top of skull!) -> local(head)(+2.5, -11.5)
const headMark = p => local(p.head, p.d, p.angle)(12.5 * p.size.head, 3.5 * p.size.head);
const crownMark = p => local(p.head, p.d, p.angle)(2.5 * p.size.head, -11.5 * p.size.head);

// Anchor ankle so foot tip soles[j](8, 0.3) hits exact world point `tip` at `pitch`.
function ankleForTip(tip, pitch, footScale) {
  const off = tilt([9.45 * footScale, 5.2], pitch);
  return plus(tip, -off[0], -off[1]);
}

// Anchor ankle so HEEL soles[j](-3, 1.8) hits exact world point `heelPos` at `pitch`.
function ankleForHeel(heelPos, pitch, footScale) {
  const off = tilt([-1.55 * footScale, 6.7], pitch);
  return plus(heelPos, -off[0], -off[1]);
}

// Solve ankle & foot pitch simultaneously so BOTH contact point AND anatomical ankle angle are exact!
function solveKickContact(root, target, thigh, shin, footScale, d, desiredAnkleDev, useHeel, maxSpanScale = .996, straightBlend = 0) {
  const maxSpan = (thigh + shin) * maxSpanScale;
  const kneeHint = useHeel ? plus(root, 16, -6) : plus(root, 14, -18);
  let pitch = useHeel ? -80 : -90;
  let ankle = target, knee = kneeHint;
  for (let i = 0; i < 6; i++) {
    const raw = useHeel ? ankleForHeel(target, pitch, footScale) : ankleForTip(target, pitch, footScale);
    ankle = limited(root, raw, maxSpan);
    const bent = bendJoint(root, ankle, thigh, shin, kneeHint, -1);
    knee = straightBlend > 0 ? mix(bent, mix(root, ankle, thigh / (thigh + shin)), straightBlend) : bent;
    pitch = pitchForAnkle(knee, ankle, d, desiredAnkleDev);
  }
  const raw = useHeel ? ankleForHeel(target, pitch, footScale) : ankleForTip(target, pitch, footScale);
  ankle = limited(root, raw, maxSpan);
  const bent = bendJoint(root, ankle, thigh, shin, kneeHint, -1);
  knee = straightBlend > 0 ? mix(bent, mix(root, ankle, thigh / (thigh + shin)), straightBlend) : bent;
  pitch = pitchForAnkle(knee, ankle, d, desiredAnkleDev);
  return {knee, ankle, pitch};
}

// ---------------------------------------------------------------------------
// Defender (opponent) choreography: yield (clean), guard (overhead roof), evade (clean backstep)
// ---------------------------------------------------------------------------
function cometRival(base, shape, f, mode) {
  const {h1, r1, h2, r2, end, duck, step1, step2, evadeDist} = shape;
  const block = mode === 'guard', miss = mode === 'evade', clean = !block && !miss;
  const leg = base.size.leg;

  const x1 = clean ? step1 * ramp(r1 + 1, r1 + 11, f) : 0;
  const x2 = clean ? step2 * ramp(r2 + 2, r2 + 16, f) : block ? 3 * leg * ramp(r2 + 1, r2 + 12, f) : 0;
  const xEvade = miss ? evadeDist * ramp(12, h1 - 2, f) : 0;
  const baseX = x1 + x2 + xEvade;

  if (f === 0) return base;
  if (f === end) return movePose(base, baseX);

  const ready = ramp(0, 10, f) * (1 - ramp(end - 14, end, f));

  // Beat 0 (High kick) reaction
  const hit1Snap = clean ? ramp(h1 - .5, h1, f) * (1 - ramp(r1 + 3, r1 + 15, f)) : 0;
  const hit1Follow = clean ? ramp(r1, r1 + 4, f) * (1 - ramp(r1 + 5, r1 + 18, f)) : 0;
  const guard1 = block ? ramp(h1 - 12, h1 - 2, f) * (1 - ramp(r1 + 4, r1 + 13, f)) : 0;
  const guard1Impact = block ? ramp(h1 - .5, h1 + 1, f) * (1 - ramp(r1 + 1, r1 + 8, f)) : 0;

  // Beat 1 (Comet Axe Kick) crushing vertical reaction:
  //   F63: crisp crown shock (head stays high enough for clean crown contact!)
  //   F64: immediate vertical cleave compression (+5.5px hip drop as heel slices down!)
  //   F65..F75: deep buckling knee collapse (+14.2px hip drop, chin slammed to chest!)
  const hit2Crown = clean ? ramp(h2 - .5, h2, f) * (1 - ramp(r2 + 6, r2 + 22, f)) : 0;
  const hit2Cleave = clean ? ramp(h2, h2 + 1, f) * (1 - ramp(r2 + 8, r2 + 25, f)) : 0;
  const hit2Crush = clean ? (.42 * ramp(h2, h2 + 1, f) + .58 * ramp(h2 + 3, r2 + 4, f)) * (1 - ramp(r2 + 9, r2 + 28, f)) : 0;
  const guard2 = block ? ramp(h2 - 14, h2 - 3, f) * (1 - ramp(r2 + 5, r2 + 18, f)) : 0;
  const guard2Impact = block ? (.42 * ramp(h2 - .5, h2, f) + .58 * ramp(h2, h2 + 3, f)) * (1 - ramp(r2 + 4, r2 + 15, f)) : 0;

  const evadeLean = miss ? ramp(13, h1 - 2, f) * (1 - ramp(h2 + 4, h2 + 20, f)) : 0;

  const hipX = baseX + (clean ? 3.8 * hit1Follow + 2.4 * hit2Crush : block ? 1.8 * guard1Impact + 1.2 * guard2Impact : 0);
  const hipY = duck * ready
    + (clean ? 1.8 * hit1Follow + 1.8 * leg * hit2Crown + 12.6 * leg * hit2Crush : 0)
    + (block ? 1.5 * guard1Impact + 5.0 * leg * guard2Impact : 0);
  const lean = (clean ? -12 * hit1Snap - 14 * hit1Follow + 3 * hit2Crown + 21 * hit2Crush : 0)
    + (block ? -7 * guard1Impact + 5 * guard2Impact - 2 * guard2 : 0)
    - 14 * evadeLean;

  const p = shiftBody(base, hipX, hipY, lean, clean ? -2.5 * hit1Follow + 3.8 * hit2Crush : 0);

  if (clean) {
    p.head = plus(p.head, 4.2 * hit1Snap + 3.5 * hit1Follow, -1.6 * hit1Snap);
    p.angle += -16 * hit1Snap - 12 * hit1Follow;
    p.head = plus(p.head, -.4 * hit2Crown + 2.2 * hit2Crush, 1.8 * hit2Crown + 2.6 * hit2Cleave + 4.4 * hit2Crush);
    p.angle += 7 * hit2Crown + 10 * hit2Cleave + 14 * hit2Crush;
  } else if (block) {
    p.head = plus(p.head, 1.4 * guard1Impact, 1.8 * guard2Impact);
    p.angle += -5 * guard1Impact + 6 * guard2Impact;
  }
  p.chin = local(p.head, p.d, p.angle)(13 * p.size.head, 5 * p.size.head);

  // Two-foot staggered steps (zero foot slide!)
  for (let j = 0; j < 2; j++) {
    const fn = base.soles[j], home = fn(4, 2.3);
    const groundY = Math.max(home[1], 140.45);
    const homeGrounded = [home[0], home[1] + (groundY - home[1]) * ready];
    let ball = homeGrounded;
    if (clean) {
      const s1a = j ? r1 + 1 : r1 + 6, s1b = j ? r1 + 7 : r1 + 12;
      const after1 = stride(homeGrounded, plus(homeGrounded, step1, 0), f, s1a, s1b, Math.min(4.2, Math.abs(step1) * .32));
      const s2a = j ? r2 + 2 : r2 + 9, s2b = j ? r2 + 10 : r2 + 17;
      ball = stride(after1, plus(after1, step2, 0), f, s2a, s2b, Math.min(4.8, Math.abs(step2) * .30));
    } else if (block) {
      const ba = j ? r2 + 1 : r2 + 6, bb = j ? r2 + 7 : r2 + 12;
      ball = stride(homeGrounded, plus(homeGrounded, 3 * leg, 0), f, ba, bb, 2.2);
    } else if (miss) {
      const ea = j ? 12 : 19, eb = j ? 21 : h1 - 2;
      ball = stride(homeGrounded, plus(homeGrounded, evadeDist, 0), f, ea, eb, 4.5);
    }
    const pitch = solePitch(base, j) * (1 - ready * .4) + (clean && j === 0 ? 6 * hit2Crush : 0);
    plantLeg(p, base, j, {x: ball[0], y: ball[1], pitch}, ready);
    highGuard(p, base, j, .55 * ready);
  }

  // Defender guard arms: tight temple high-guard on Beat 0, TRUE OVERHEAD ROOF-GUARD on Beat 1!
  if (block) {
    if (guard1 > .001 && shape.cleanMarks?.[0]) {
      const target = shape.cleanMarks[0];
      const sh0 = p.shoulders[0];
      const toT = Math.atan2(target[1] - sh0[1], (target[0] - sh0[0]) * p.d) / RAD;
      const angle = clamp(toT, -88, -32);
      const tipOff = local([0, 0], p.d, angle)(8.5 * p.glove, 0);
      const wrist0 = plus(target, -tipOff[0], -tipOff[1]);
      solveArm(p, base, 0, mix(p.hands[0], wrist0, guard1), shortest(p.fistAngles[0], angle, guard1), plus(sh0, 6, 12), p.d, -30);
      const rearRoof = local(p.head, p.d, p.angle)(14 * p.size.head, -2 * p.size.head);
      solveArm(p, base, 1, mix(p.hands[1], rearRoof, guard1), shortest(p.fistAngles[1], -74, guard1), plus(p.shoulders[1], 4, 14), p.d, -30);
    }
    if (guard2 > .001 && shape.cleanMarks?.[1]) {
      // High overhead double-forearm roof guard meeting the heel directly above the crown!
      const target = shape.cleanMarks[1];
      const sh0 = p.shoulders[0];
      const toT = Math.atan2(target[1] - sh0[1], (target[0] - sh0[0]) * p.d) / RAD;
      const angle = clamp(toT, -105, -55);
      const tipOff = local([0, 0], p.d, angle)(8.5 * p.glove, 0);
      const wrist0 = plus(target, -tipOff[0], -tipOff[1]);
      solveArm(p, base, 0, mix(p.hands[0], wrist0, guard2), shortest(p.fistAngles[0], angle, guard2), plus(sh0, -4, 4), p.d, -34);
      const rearRoof = plus(target, 5, -2);
      const tipOff1 = local([0, 0], p.d, -90)(8.5 * .90, 0);
      solveArm(p, base, 1, mix(p.hands[1], plus(rearRoof, -tipOff1[0], -tipOff1[1]), guard2), shortest(p.fistAngles[1], -90, guard2), plus(p.shoulders[1], 2, 4), p.d, -34);
    }
  } else if (clean && hit2Crush > .01) {
    for (let j = 0; j < 2; j++) {
      const dropW = plus(p.hands[j], (j ? 4 : -4) * hit2Crush, 9 * hit2Crush);
      solveArm(p, base, j, dropW, shortest(p.fistAngles[j], -20, hit2Crush * .6), p.elbows[j], p.d, -8);
    }
  }

  p.hurt = clean && ((f >= h1 && f <= r1 + 9) || (f >= h2 && f <= r2 + 14)) ? 1 : 0;
  p.squash = clean ? (.045 * hit1Snap + .092 * hit2Crown) : block ? (.02 * guard1Impact + .038 * guard2Impact) : 0;
  if (clean && (f >= h2 && f <= r2 + 7)) p.expression = 1;
  return p;
}

// ---------------------------------------------------------------------------
// Attacker kinematics (identical across clean/guard/evade at F0..F63 so evade never tracks!)
// ---------------------------------------------------------------------------
function cometActor(base, shape, f, mode = 'yield') {
  const {h1, r1, h2, r2, end, step1X, leapAdvance, airHeight, highTarget, axeTarget, highLevel, axeLevel} = shape;
  const leg = base.size.leg;
  const [thigh, shin] = legLengths(base);
  const nearFoot = base.size.foot, farFoot = base.size.foot * .93;
  const blocked = mode === 'guard';

  const finalAdvance = step1X + leapAdvance;
  if (f === 0) return base;
  if (f === end) return movePose(base, finalAdvance);

  const ready = ramp(0, 8, f) * (1 - ramp(end - 14, end, f));

  // Beat 0: Rear-leg high roundhouse kick (hand=1, F30, hold=3 -> release=33)
  const step1 = ramp(2, 12, f);
  const load1 = ramp(10, 21, f) * (1 - ramp(27, 30, f));
  const highChamber = ramp(20, 27, f) * (1 - ramp(r1 + 1, 41, f));
  const highSnap = clamp((f - 28) / 2, 0, 1) ** 1.15;
  const highExt = highSnap * (1 - ramp(r1 + 1, 39, f));
  const highTurn = (.14 * ramp(12, 22, f) + .86 * highSnap) * (1 - ramp(r1 + 1, 41, f));

  // Transition F34-F48: Forward stomp -> deep grounded crouch (0.00px foot lock, NO floating foot!)
  const crouchLoad = ramp(40, 48, f) * (1 - ramp(48, 51, f));

  // Beat 1: Jumping Comet Axe Kick (hand=0, F63 crown smash -> F64 1-frame gravity cleave -> F65-F70 heavy hold -> F75 crush follow-through -> F79 stomp!)
  const apexHold = ramp(54, 57, f) * (1 - ramp(61, 63, f));
  // Airborne lift: rockets high F49->55, stays towering F56->62, stays high on F63 crown hit,
  // then DROPS +7.2px in ONE SINGLE FRAME on F64 (user's exact gravity slam!) and settles heavily through F70 without bouncing back up!
  const airUp = clamp((f - 48) / 7, 0, 1);
  const airUpEase = 1 - (1 - airUp) ** 2.4;
  // On guard, the roof-guard checks the drop slightly higher; on clean/evade, full gravity slam!
  const cleaveDrop = f <= 63 ? 0 : blocked
    ? (3.2 * leg * ramp(63, 65, f) * (1 - ramp(r2, 76, f)))
    : (7.4 * leg * clamp(f - 63, 0, 1) + 1.8 * leg * ramp(64, r2, f)) * (1 - ramp(r2, 76, f));
  const airFall = clamp((f - r2) / 6, 0, 1) ** 1.45;
  const air = f <= 63 ? airUpEase : Math.max(0, 1 - airFall);

  // Heavy stomp cushion on F78-F86 (peaking cleanly right at F79 landing!)
  const landCushion = cycle(ramp(76, 86, f));

  const hipX = step1X * (.62 * step1 + .38 * ramp(14, 28, f))
    - 3.4 * leg * load1
    + leapAdvance * (.18 * ramp(35, 43, f) + .68 * ramp(48, 60, f) + .14 * ramp(r2, 79, f))
    - 2.8 * leg * crouchLoad
    + (f >= 64 && f <= 76 && !blocked ? .6 * leg * (1 - ramp(r2, 76, f)) : 0);

  const hipY = 4.2 * leg * load1
    + (highLevel - 3.2 * leg) * highExt
    + 11.0 * leg * crouchLoad
    + axeLevel * ramp(49, 63, f) * (1 - ramp(r2 + 2, 84, f))
    - airHeight * air
    + cleaveDrop
    + 6.2 * leg * landCushion;

  // Torso lean:
  //   F49..F61: -36° bold sky-apex arch pulling SD head clear left of the vertical blade leg
  //   F62: -24° starting hip snap while leg stays towering overhead
  //   F63: -4° upright guillotine snap onto crown
  //   F64..F70: +9° forward crunch pouring full body mass into the vertical cleave!
  const apexArch = ramp(49, 56, f) * (1 - ramp(61, 63, f));
  const crownSnap = ramp(61, 63, f) * (1 - ramp(63, 64, f));
  const cleaveCrunch = ramp(63, 64, f) * (1 - ramp(r2 + 2, 83, f));
  const lean = 5 * load1
    - 27 * highExt
    + 22 * crouchLoad
    - 36 * apexArch
    - 4 * crownSnap
    + (blocked ? 2 : 9) * cleaveCrunch
    + 9 * landCushion;

  const p = shiftBody(base, hipX, hipY, lean, -3.2 * highExt + 3.0 * crouchLoad - 3.2 * apexHold + 4.4 * cleaveCrunch);
  p.squash = base.squash + .05 * load1 + .115 * crouchLoad - .065 * apexHold + .065 * landCushion;

  // Pelvis & chest yaw during Beat 0 rear-leg high kick
  const hipYaw = -78 * RAD * highTurn;
  const chestYaw = -48 * RAD * highTurn;
  if (Math.abs(highTurn) > .001) {
    p.hipYaw = hipYaw;
    p.chestYaw = chestYaw;
    p.turnAngle = -.15 * highTurn;
    p.shoulders = p.shoulders.map((v, k) => orbitPoint(v, p.hip, chestYaw, (k ? -1 : 1) * 6.1 * p.size.chest));
    const belt = local(p.hip, p.d, p.pelvis);
    p.belt = (x, y) => belt(x * (1 - .25 * highTurn), y + .12 * x * highTurn);
    p.roots = p.roots.map((v, k) => orbitPoint(v, p.hip, hipYaw, (k ? -1 : 1) * 4.2 * p.size.hip));
  }

  // --- Foot anchors (100% locked grounded support, ZERO sliding, ZERO F45-48 float!) ---
  const home0 = base.soles[0](4, 2.3);
  const home1 = base.soles[1](4, 2.3);
  const ground0 = Math.max(home0[1], 140.35);
  const ground1 = Math.max(home1[1], 140.75);

  const plant0A = [home0[0] + step1X, ground0];
  const final0 = [home0[0] + finalAdvance, home0[1]];
  const final1 = [home1[0] + finalAdvance, home1[1]];
  const launch1 = [plant0A[0] - 11.5 * leg, ground1];
  const land1 = [final1[0] + 4 * leg, ground1];
  const land0 = [final0[0] + 6 * leg, ground0];

  // --- LEG 0 (Lead Leg): Pivot on Beat 0 -> Heroic Sky-Apex & 2-Frame Comet Axe Cleave on Beat 1 ---
  if (f <= 48) {
    // Steps to plant0A (F2-F12), then stays 100% LOCKED on the mat through F48 (fixes F45-48 float!)
    const ball0 = stride([home0[0], home0[1]], plant0A, f, 2, 12, 4.2 * leg);
    const pivotYaw = 76 * RAD * highTurn;
    const pitch0 = solePitch(base, 0) * (1 - step1) + 4 * crouchLoad;
    if (pivotYaw > .02) {
      footPose(p, base, 0, ball0, pivotYaw, pitch0 * RAD, 1, bendJoint, Math.min(1, step1));
      p.supportYaw = pivotYaw;
      p.footDepth = [1.05 * Math.sin(pivotYaw) * nearFoot, 0];
    } else {
      plantLeg(p, base, 0, {x: ball0[0], y: ball0[1], pitch: pitch0}, ready);
    }
  } else if (f <= 79) {
    const root = p.roots[0];
    const rise = ramp(48, 56, f);
    const hover = f >= 56 && f <= 61 ? Math.sin(((f - 56) / 5) * Math.PI) * 1.8 * leg : 0;

    // SD heroic apex reach (1.10x: reads powerfully tall over opponent's skull while staying < 1.18 exag limit!)
    const apexSpan = (thigh + shin) * 1.10;
    const maxSpan = (thigh + shin) * .996;
    const apexAnkleGoal = [
      root[0] + .60 * apexSpan + (f >= 60 && f <= 62 ? (f - 60) * 3.0 * leg : 0),
      root[1] - .80 * apexSpan - hover,
    ];
    const apexAnkle = limited(root, apexAnkleGoal, apexSpan);

    // F63 Crown contact: exact HEEL soles[0](-3, 1.8) hits crownMark with neutral heel lock (+8° ankleDev!)
    const crownSol = solveKickContact(root, axeTarget, thigh, shin, nearFoot, p.d, 8, true, .996, .65);

    // F64 Vertical cleave destination: plunges ~31px straight down through head into upper chest (neutral-dorsiflexed -8°!)
    const cleaveGoal = blocked
      ? plus(axeTarget, -2 * leg, 5 * leg)
      : plus(axeTarget, -4.5 * leg, 31 * leg);
    const cleaveSol = solveKickContact(root, cleaveGoal, thigh, shin, nearFoot, p.d, blocked ? 4 : -8, true, .996);

    // F70 end-of-hold heavy press (subtle +4px downward settle from F64, ZERO upward drift!)
    const holdEndGoal = blocked
      ? plus(axeTarget, -2 * leg, 7 * leg)
      : plus(cleaveGoal, 2.5 * leg, 4.5 * leg);
    const holdEndSol = solveKickContact(root, holdEndGoal, thigh, shin, nearFoot, p.d, 4, true, .996);

    // F75 crush follow-through: leg rides forward-down over the collapsing opponent's shoulders/back!
    const crushGoal = blocked
      ? [land0[0] + 2 * leg, 118]
      : [axeTarget[0] - 1 * leg, Math.min(116, axeTarget[1] + 44 * leg)];
    const crushSol = solveKickContact(root, crushGoal, thigh, shin, nearFoot, p.d, 12, true, .996);

    const startAnkle = [plant0A[0] - 5.45 * nearFoot, plant0A[1] - 7.2];
    const landAnkle = [land0[0] - 5.45 * nearFoot, land0[1] - 7.2];

    let ankle, knee, ankleDev;
    if (f <= 62) {
      // Sweeping crescent ascent (F49-F56) -> towering sky-apex hang time held ALL THE WAY through F62!
      // F62 poises directly above the opponent's crown (y ~ 42) so F62 -> F63 -> F64 is a massive vertical drop!
      const midCtrl = [root[0] + .84 * maxSpan, root[1] - .18 * maxSpan];
      const a1 = mix(startAnkle, midCtrl, rise);
      const a2 = mix(midCtrl, apexAnkle, rise);
      let pos = mix(a1, a2, rise);
      if (f === 62) {
        // Hold sky-high directly over opponent's crown, poised to drop like a guillotine!
        pos = limited(root, [lerp(apexAnkle[0], crownSol.ankle[0], .38) + 4 * leg, apexAnkle[1] + 4.5 * leg], apexSpan);
      }
      ankle = pos;
      const straightKnee = mix(root, ankle, thigh / (thigh + shin));
      const bentKnee = bendJoint(root, ankle, thigh, shin, plus(root, 18 * leg, -16 * leg), -1);
      const straightness = ramp(52, 56, f);
      knee = mix(bentKnee, straightKnee, .84 * straightness);
      // Human dorsiflexed heel-blade: +10° launch -> -24° sky-apex heel cock -> -18° F62 drop poise!
      ankleDev = lerp(lerp(10, -24, ramp(49, 56, f)), -18, ramp(60, 62, f));
    } else if (f === 63) {
      // *** F63 CROWN SMASH: Enlarged heel (119%) slams squarely onto the top of the skull! ***
      ankle = crownSol.ankle;
      knee = crownSol.knee;
      ankleDev = 8;
      if (!blocked && mode === 'yield') {
        p.partScales = {...(p.partScales || {}), 'feet/0': 1.19};
      }
    } else if (f <= r2) {
      // *** F64 (1-FRAME GRAVITY CLEAVE) -> F65..F70 (HEAVY PRESS HOLD, ZERO UPWARD DRIFT!) ***
      const tHold = ramp(64, r2, f);
      ankle = limited(root, mix(cleaveSol.ankle, holdEndSol.ankle, tHold), maxSpan);
      knee = bendJoint(root, ankle, thigh, shin, plus(root, 15 * leg, -4 * leg), -1);
      ankleDev = lerp(blocked ? 4 : -8, 4, tHold);
    } else if (f <= 75) {
      // *** F71..F75 CRUSH FOLLOW-THROUGH: Rides down over collapsing opponent's back/shoulders! ***
      const tCrush = ramp(r2, 75, f);
      ankle = limited(root, mix(holdEndSol.ankle, crushSol.ankle, tCrush), maxSpan);
      knee = bendJoint(root, ankle, thigh, shin, plus(root, 14 * leg, -2 * leg), -1);
      ankleDev = lerp(4, 12, tCrush);
    } else {
      // *** F76..F79 HEAVY GROUNDED STOMP LANDING (0.00px slide!) ***
      const tLand = ramp(75, 79, f);
      const midDrop = [lerp(crushSol.ankle[0], landAnkle[0], .55), lerp(crushSol.ankle[1], landAnkle[1], .60)];
      ankle = f === 79 ? landAnkle : mix(mix(crushSol.ankle, midDrop, tLand), landAnkle, tLand);
      knee = bendJoint(root, ankle, thigh, shin, plus(root, 18 * leg, 4 * leg), -1);
      const natPitch = pitchForAnkle(knee, ankle, p.d, 12);
      const finalPitch = shortest(natPitch, 4, smooth(tLand));
      p.knees[0] = knee;
      setSole(p, 0, ankle, finalPitch, [-1.45, -4.9], f >= 79);
      if (f < 79) {
        const bot = Math.max(p.soles[0](-5, 1.7)[1], p.soles[0](4, 2.3)[1], p.soles[0](9, 1)[1]);
        if (bot > 139.2) setSole(p, 0, plus(ankle, 0, 139.2 - bot), finalPitch, [-1.45, -4.9]);
      }
      ankleDev = null;
    }

    if (ankleDev !== null) {
      const pitch = pitchForAnkle(knee, ankle, p.d, ankleDev);
      p.knees[0] = knee;
      setSole(p, 0, ankle, pitch, [-1.45, -4.9], false);
      const bot = Math.max(p.soles[0](-5, 1.7)[1], p.soles[0](4, 2.3)[1], p.soles[0](9, 1)[1]);
      if (bot > 139.5) setSole(p, 0, plus(ankle, 0, 139.5 - bot), pitch, [-1.45, -4.9]);
    }
  } else {
    // F80..F107: Grounded at land0, then short step back to final0 (F85-F95)
    const ball0 = stride(land0, final0, f, 85, 95, 3.2 * leg);
    const pitch0 = shortest(4, solePitch(base, 0), ramp(79, 95, f));
    plantLeg(p, base, 0, {x: ball0[0], y: ball0[1], pitch: pitch0}, ready);
  }

  // --- LEG 1 (Rear Leg): Anatomically Plantarflexed High Kick (Beat 0) -> Stomp -> Tucked Trail -> F75 Landing ---
  if (f <= 20) {
    plantLeg(p, base, 1, {x: home1[0], y: ground1, pitch: solePitch(base, 1) + 14 * load1}, ready);
  } else if (f <= 41) {
    const root = p.roots[1];
    const startAnkle = [home1[0] - 5.45 * farFoot, ground1 - 7.2];
    const stompAnkle = [launch1[0] - 5.45 * farFoot, ground1 - 7.2];

    const chamberKnee = polar(root, thigh * .96, -54);
    const chamberAnkle = polar(chamberKnee, shin * .92, 118);

    // Beat 0 contact: exact foot tip hits highTarget with natural K-1 plantarflexed instep (+28° ankleDev!)
    const hitSol = solveKickContact(root, highTarget, thigh, shin, farFoot, p.d, 28, false, .996);

    let knee, ankle, pitch;
    if (f <= r1) {
      const ch = ramp(20, 27, f);
      const whip = highSnap;
      const curKnee = mix(mix(p.knees[1], chamberKnee, ch), hitSol.knee, whip);
      const curAnkle = mix(mix(startAnkle, chamberAnkle, ch), hitSol.ankle, whip);
      const passArc = cycle(whip) * 5.5 * leg;
      knee = plus(curKnee, 0, -passArc * .4);
      ankle = limited(root, plus(curAnkle, 0, -passArc), (thigh + shin) * .996);
      // Anatomical ankle: relaxed +14° on chamber -> crisp +28° plantarflexed instep on high-kick snap!
      const dev = lerp(lerp(0, 16, ch), 28, whip);
      pitch = pitchForAnkle(knee, ankle, p.d, dev);
    } else {
      // F34 -> F41: Smooth forward stomp to launch1 with natural ankle recovery
      const rec = ramp(r1, 41, f);
      const midKnee = plus(mix(hitSol.knee, polar(root, thigh * .95, 25), .5), 4 * leg, -4 * leg);
      const midAnkle = plus(mix(hitSol.ankle, stompAnkle, .5), 2 * leg, -6 * leg);
      knee = mix(mix(hitSol.knee, midKnee, rec), bendJoint(root, stompAnkle, thigh, shin, plus(root, 10, 6), -1), rec);
      ankle = mix(mix(hitSol.ankle, midAnkle, rec), stompAnkle, rec);
      const startPitch = pitchForAnkle(knee, ankle, p.d, 22);
      pitch = shortest(startPitch, 4, smooth(rec));
    }
    p.knees[1] = knee;
    setSole(p, 1, ankle, pitch, [-1.45, -4.9], f >= 40);
    if (f < 40) {
      const bot = Math.max(p.soles[1](-5, 1.7)[1], p.soles[1](4, 2.3)[1], p.soles[1](9, 1)[1]);
      if (bot > 139.5) setSole(p, 1, plus(ankle, 0, 139.5 - bot), pitch, [-1.45, -4.9]);
    }
  } else if (f <= 48) {
    plantLeg(p, base, 1, {x: launch1[0], y: ground1, pitch: 4 + 10 * crouchLoad}, 1);
  } else if (f <= 75) {
    // Airborne tucked trailing leg (natural relaxed +15° ankle while airborne, plants solidly at F75!)
    const root = p.roots[1];
    const tuck = ramp(48, 55, f) * (1 - ramp(r2, 75, f));
    const groundBall = mix(launch1, land1, ramp(49, 75, f));
    const airborneBall = plus(p.hip, -13 * leg, 22 * leg);
    const ball = [
      lerp(groundBall[0], airborneBall[0], tuck),
      Math.min(ground1, lerp(groundBall[1], airborneBall[1], tuck) - 4 * leg * air),
    ];
    plantLeg(p, base, 1, {x: ball[0], y: ball[1], pitch: 4}, 1);
    if (tuck > .05) {
      const tuckedKnee = polar(root, thigh * .94, 58);
      p.knees[1] = mix(p.knees[1], tuckedKnee, tuck * .65);
      // Set natural relaxed airborne ankle (+16° plantarflexion) so trailing foot never over-dorsiflexes!
      const airPitch = pitchForAnkle(p.knees[1], p.ankles[1], p.d, 16);
      const blendPitch = shortest(4, airPitch, tuck);
      setSole(p, 1, p.ankles[1], blendPitch, [-1.45, -4.9], false);
    }
  } else {
    // F76..F107: Anchored at land1 while front foot stomps (F79), then clean recovery step F88-F98!
    const ball1 = stride(land1, final1, f, 88, 98, 3.0 * leg);
    const pitch1 = shortest(4, solePitch(base, 1), ramp(75, 98, f));
    plantLeg(p, base, 1, {x: ball1[0], y: ball1[1], pitch: pitch1}, ready);
  }

  // --- Arms: Tight High Guard + Athletic Counter-Balance Swings (within human wrist ROM!) ---
  for (let k = 0; k < 2; k++) highGuard(p, base, k, .76 * ready);
  swingBalanceArm(p, base, 1, 148, -32, highExt * .85 + highChamber * .25);

  if (crouchLoad > .01) {
    swingBalanceArm(p, base, 0, 74, -85, crouchLoad * .55);
    swingBalanceArm(p, base, 1, 68, -90, crouchLoad * .45);
  }

  const aerialBalance = ramp(49, 57, f) * (1 - ramp(r2 + 2, 80, f));
  if (aerialBalance > .01) {
    const nearUpper = shortest(155, 174, cleaveCrunch);
    const nearBend = shortest(-48, -22, cleaveCrunch);
    swingBalanceArm(p, base, 0, nearUpper, nearBend, aerialBalance * .88);
    const farTarget = local(p.head, p.d, p.angle)(14 * p.size.head, (2 + 4 * cleaveCrunch) * p.size.head);
    solveArm(p, base, 1, mix(p.hands[1], farTarget, aerialBalance), shortest(p.fistAngles[1], -58, aerialBalance), p.elbows[1], p.d, -6);
  }

  p.frontLeg = (f >= 23 && f <= 39) ? 1 : 0;
  p.frontArm = 0;
  p.shinOverShorts = (f >= 24 && f <= 36) || (f >= 51 && f <= 75);
  p.grip = base.grip * (1 - .85 * ready);
  p.handDrive = [0, 0];
  p.drive = 0;

  return p;
}

// ---------------------------------------------------------------------------
// Staging: Fit working distance & elevation for any physique pair (155cm..205cm)
// ---------------------------------------------------------------------------
export function stageCometHeel(base, other, skill) {
  const [b1, b2] = skill.beats;
  const h1 = b1.frame, r1 = h1 + b1.hold;
  const h2 = b2.frame, r2 = h2 + b2.hold;
  const end = skill.count - 1;
  const leg = base.size.leg, otherLeg = other.size.leg;
  const [thigh, shin] = legLengths(base);
  const fullLeg = thigh + shin;

  const heightDiff = base.hip[1] - other.hip[1];
  const duck = clamp(heightDiff * .78, 0, 24);
  const airHeight = clamp(34.5 * leg + Math.max(0, heightDiff * .55), 28, 42);

  const shape = {
    h1, r1, h2, r2, end, duck,
    step1: 15 * otherLeg,
    step2: 16 * otherLeg,
    evadeDist: 34 * Math.min(1.15, otherLeg),
    step1X: 20 * leg,
    leapAdvance: 14 * leg,
    airHeight,
    highLevel: clamp(-heightDiff * .40, -10, 6),
    axeLevel: clamp(-heightDiff * .16, -6, 6),
    highTarget: [0, 0],
    axeTarget: [0, 0],
    cleanMarks: [null, null],
  };

  shape.other = other;
  for (let pass = 0; pass < 5; pass++) {
    const f1 = cometRival(shape.other, shape, h1, 'yield');
    const f2 = cometRival(shape.other, shape, h2, 'yield');
    shape.highTarget = headMark(f1);
    shape.axeTarget = crownMark(f2);
    const a1 = cometActor(base, shape, h1, 'yield');
    const a2 = cometActor(base, shape, h2, 'yield');

    // Beat 0 (High kick, foot tip with +28° plantarflexed instep)
    const sol1 = solveKickContact(a1.roots[1], shape.highTarget, thigh, shin, base.size.foot * .93, base.d, 28, false, .996);
    const off1 = tilt([9.45 * base.size.foot * .93, 5.2], sol1.pitch);
    const dy1 = (shape.highTarget[1] - off1[1]) - a1.roots[1][1];
    const maxDy1 = fullLeg * .82;
    if (Math.abs(dy1) > maxDy1) {
      const needLift = Math.abs(dy1) - maxDy1;
      shape.duck = clamp(shape.duck + needLift * .65, 0, 28);
      shape.highLevel = clamp(shape.highLevel - needLift * .35, -12, 8);
    }
    const reach1 = fullLeg * .95;
    const dx1 = Math.sqrt(Math.max((reach1 * .35) ** 2, reach1 * reach1 - Math.min(maxDy1, Math.abs(dy1)) ** 2));
    const gap1 = (a1.roots[1][0] + dx1 + off1[0]) - shape.highTarget[0];

    // Beat 1 (Axe kick, HEEL onto CROWN with +8° neutral lock & straightBlend 0.65!)
    const sol2 = solveKickContact(a2.roots[0], shape.axeTarget, thigh, shin, base.size.foot, base.d, 8, true, .996, .65);
    const off2 = tilt([-1.55 * base.size.foot, 6.7], sol2.pitch);
    const dy2 = (shape.axeTarget[1] - off2[1]) - a2.roots[0][1];
    const maxDy2 = fullLeg * .80;
    if (Math.abs(dy2) > maxDy2) {
      shape.airHeight = clamp(shape.airHeight + (dy2 > 0 ? -1 : 1) * (Math.abs(dy2) - maxDy2), 20, 44);
    }
    const reach2 = fullLeg * .95;
    const dx2 = Math.sqrt(Math.max((reach2 * .35) ** 2, reach2 * reach2 - Math.min(maxDy2, Math.abs(dy2)) ** 2));
    const gap2 = (a2.roots[0][0] + dx2 + off2[0]) - shape.axeTarget[0];

    shape.other = movePose(shape.other, gap1);
    shape.leapAdvance = clamp(shape.leapAdvance + (gap1 - gap2), 2 * leg, 30 * leg);
  }

  const stagedFoe1 = cometRival(shape.other, shape, h1, 'yield');
  const stagedFoe2 = cometRival(shape.other, shape, h2, 'yield');
  shape.highTarget = headMark(stagedFoe1);
  shape.axeTarget = crownMark(stagedFoe2);
  const finalA1 = cometActor(base, shape, h1, 'yield');
  const finalA2 = cometActor(base, shape, h2, 'yield');
  shape.cleanMarks = [finalA1.soles[1](8, .3), finalA2.soles[0](-3, 1.8)];

  return shape;
}

export function cometHeelExchange(base, shape, beat, f, mode) {
  const actor = cometActor(base, shape, f, mode);
  const rival = cometRival(shape.other, shape, f, mode);
  const j = beat.hand;
  const axe = beat.kind === 'axe';
  const point = axe ? actor.soles[j](-3, 1.8) : actor.soles[j](8, .3);
  const miss = mode === 'evade';
  const markIdx = axe ? 1 : 0;
  const contactMark = !miss && f >= beat.frame ? shape.cleanMarks[markIdx] : undefined;
  return {
    poses: [actor, rival],
    point,
    contactMark,
    response: mode,
    landingMarks: [
      {f: 41, x: actor.soles[1](4, 2.3)[0]},
      {f: 49, x: actor.soles[0](4, 2.3)[0]},
      {f: 75, x: actor.soles[1](4, 2.3)[0], landing: true},
      {f: 79, x: actor.soles[0](4, 2.3)[0], landing: true},
    ],
  };
}
