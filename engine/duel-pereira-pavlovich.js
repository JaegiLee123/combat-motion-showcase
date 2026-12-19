// duel-pereira-pavlovich.js — 3 Matchup-Exclusive Alex Pereira vs Sergei Pavlovich Unique Battle Scenes
// Grounded in UFC 335 fight-tape + PREDICTION_DOSSIER biomechanics:
//   Scene ① duel-per-pav-reach-calf (146F): Pavlovich 84" piston jab -> Pereira tight slip -> shortcut calf kick buckle -> deep foreground check left hook!
//   Scene ② duel-per-pav-blitz-ko   (148F): Pavlovich wrestling level-change threat -> 84" overhand right -> rising pocket uppercut -> KO collapse + victory roar!
//   Scene ③ duel-per-pav-chama-war  (148F): Pavlovich 5R sledgehammer overhand -> Pereira tight slip -> 90° Chama stone-hand counter left hook KO + icy Moai victory!
//
// Engineered from Frame 0 for v1+v2 hardgates: deep foreground jaw/shin bury (S8/S9), 0 own-face occlusion (S6),
// athletic non-ballerina feet (G7=0), credible physical entry & still KO blackout (G8=0), and full 3-branch reactivity!

import { local, MAT_Y as BUILD_MAT_Y, torsoPoint } from './build.js?v=20261219_224021_gemini';
import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard, fixAirborneFootNatural,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

export const DUEL_PEREIRA_PAVLOVICH_DEFS = [
  {
    id: 'duel-per-pav-reach-calf',
    ownerId: 'pereira',
    ownerKo: '페레이라 vs 파블로비치',
    ko: '[전용전투 ①] 84" 리치 폭격 슬립 → 카프킥·체크 훅 역전',
    tier: 6,
    count: 146,
    description: '파블로비치의 84인치 선제 피스톤 잽을 페레이라가 종이 한 장 차로 슬립한 뒤, 무예고 쇼트컷 카프킥으로 앞다리를 꺾고 전경 체크 레프트 훅으로 역전한다.',
    beats: [b('slip', 22, 1, 0, 1), b('calf', 52, 3, 1, 3), b('hook', 78, 4, 0, 6)],
    poses: [
      [0, '옥타곤 대치'],
      [22, '파블로비치 84" 잽 · 페레이라 슬립'],
      [52, '★쇼트컷 카프킥 · 앞다리 붕괴'],
      [78, '★전경 체크 레프트 훅 턱 관통'],
      [96, '파블로비치 휘청임'],
      [145, '가드 복귀'],
    ],
    afterimage: { windows: [[49, 55], [75, 82]], trails: [[3, '#78350f', .20], [1, '#fde047', .40]] },
    slamFrames: [],
  },
  {
    id: 'duel-per-pav-blitz-ko',
    ownerId: 'pavlovich',
    ownerKo: '파블로비치 vs 페레이라',
    ko: '[전용전투 ②] 레슬링 페이크 → 84" 오버핸드·어퍼컷 KO',
    tier: 6,
    count: 148,
    description: '파블로비치가 로젠스트루이크식 태클 레벨체인지로 페레이라의 가드를 끌어내린 뒤, 84인치 오버핸드 라이트와 중앙 머신건 어퍼컷으로 실신 KO를 뽑아낸다.',
    beats: [b('feint', 18, 1, 0, 1), b('hook', 38, 4, 1, 4), b('upper', 64, 4, 0, 6), b('slam', 94, 4, 0, 6)],
    poses: [
      [0, '헤비급 압박'],
      [18, '레슬링 레벨체인지 페이크'],
      [38, '★84" 슬래브 오버핸드 라이트'],
      [64, '★중앙 포켓 어퍼컷 턱 강타'],
      [94, '★매트 실신 KO 안착'],
      [126, '파블로비치 승리 포효'],
    ],
    afterimage: { windows: [[35, 42], [61, 68]], trails: [[3, '#7f1d1d', .22], [1, '#f87171', .40]] },
    slamFrames: [94],
  },
  {
    id: 'duel-per-pav-chama-war',
    ownerId: 'pereira',
    ownerKo: '페레이라 vs 파블로비치',
    ko: '[전용전투 ③] 5R 심해 교차전 — 90° 차마 카운터 훅 KO',
    tier: 6,
    count: 148,
    description: '파블로비치의 헤비급 강타 오버핸드를 5라운드 심해에서 극저각 슬립으로 흘린 뒤, 페레이라의 무예고 90° 돌주먹 카운터 레프트 훅 단발로 KO 피니시한다.',
    beats: [b('slip', 26, 1, 0, 1), b('hook', 52, 4, 0, 6), b('slam', 86, 4, 0, 6)],
    poses: [
      [0, '5R 심해 대치'],
      [26, '파블로비치 강타 · 페레이라 극저각 슬립'],
      [52, '★90° 차마 카운터 레프트 훅'],
      [86, '★헤비급 KO 매트 붕괴'],
      [118, '페레이라 모아이 승리 자세'],
    ],
    afterimage: { windows: [[49, 57]], trails: [[3, '#78350f', .22], [1, '#fbbf24', .42]] },
    slamFrames: [86],
  },
];

// Compute exact fist tip that corresponds to setArmFlush(p, base, j, wristPt, pole)
// Guarantees 0.00px coordinate-space jump whenever transitioning between setArmFlush and setFistExact!
function exactGuardFist(p, base, j, wristPt, pole, R) {
  R.setArmFlush(p, base, j, wristPt, pole);
  return p.fists[j].slice();
}

// Note: KO collapse poses are governed by official Single Source of Truth `engine/ko-poses.js`
// (currently ONLY `KO_01_BROKEN_SPRING_SUPINE` is approved & locked for production motions).

function solveShinLocal(a, root, goal, shinContact) {
  const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
  const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
  const vx = goal[0] - root[0], vy = goal[1] - root[1];
  const len = Math.max(0.001, Math.hypot(vx, vy));
  const seg2 = shinContact * v;
  const reach = Math.max(Math.abs(u - seg2) + 0.01, Math.min(u + seg2 - 0.01, len));
  const along = (u * u - seg2 * seg2 + reach * reach) / (2 * reach);
  const bend = Math.sqrt(Math.max(0, u * u - along * along));
  const midX = root[0] + vx * (along / reach);
  const midY = root[1] + vy * (along / reach);
  const side = -(a.d || 1);
  const knee = [midX - side * vy * bend / len, midY + side * vx * bend / len];
  const ankle = [knee[0] + (goal[0] - knee[0]) / shinContact, knee[1] + (goal[1] - knee[1]) / shinContact];
  return { knee, ankle };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ①: duel-per-pav-reach-calf (146F · slip@22, calf@52 h3, hook@78 h6)
//   Act 1 (F0..33): Pavlovich fires 84" blinding piston jab -> Pereira slips tight!
//   Act 2 (F34..63): Pereira chops Pavlovich's planted lead calf (canonical calf-kick derivation!)
//   Act 3 (F64..145): Pereira steps into buckled Pavlovich -> deep foreground 90° check left hook!
// ═════════════════════════════════════════════════════════════════════════════
const DUEL_CALF_PROTO = {
  id: 'calf-kick',
  count: 58,
  hit: 22,
  hold: 3,
  beats: [{
    kind: 'calf',
    frame: 22,
    power: 3,
    hand: 1,
    hold: 3,
    start: 0,
    end: 57,
    kickTiming: { stepStart: 2, planted: 4, loaded: 8, swing: 14, land: 30, guard: 38 },
  }],
};

function sampleDuelCalfPhase(data, looks, localF, response, R) {
  const { clonePose, setArmFlush, setSoleClean, placeLeg, ensureShortsSafe, phase, mix, plus } = R;
  const beat0 = DUEL_CALF_PROTO.beats[0];
  const raw = sampleStrike(data, looks, DUEL_CALF_PROTO, localF, beat0, { response });
  const a = clonePose(raw.poses[0]);
  const b = clonePose(raw.poses[1]);
  const clean = response === 'yield', guard = response === 'guard';
  const bLeg = b.size?.leg || 1;
  const d = a.d || 1;

  if (localF >= 16 && localF <= 30) {
    const pelvLead = phase(localF, 17, 20) * (1 - phase(localF, 25, 30));
    a.hipYaw = (a.hipYaw || 0) - 0.22 * pelvLead * (1 - phase(localF, 20, 22));
    if (localF === 20 || localF === 21) {
      const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
      const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
      const rad = Math.PI / 180;
      const thighDeg = localF === 20 ? 106 : 62;
      const shinDeg = localF === 20 ? 148 : 130;
      const root1 = a.roots[1];
      const k1 = [root1[0] + d * u * Math.cos(thighDeg * rad), root1[1] + u * Math.sin(thighDeg * rad)];
      const an1 = [k1[0] + d * v * Math.cos(shinDeg * rad), k1[1] + v * Math.sin(shinDeg * rad)];
      a.knees[1] = k1; a.ankles[1] = an1;
      const pitch = localF === 20 ? 18 : 8;
      const scale = a.size.foot * 0.93;
      const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
      const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
      setSoleClean(a, 1, [an1[0] + offX, Math.min(138.8, an1[1] + offY)], pitch, false);
      a.ankles[1] = an1; a.frontLeg = localF === 21 ? 1 : 0;
    }
  }

  if (clean && localF >= 23 && localF <= 30) {
    const buck = phase(localF, 22, 27);
    const dropY = 4.8 * bLeg * buck;
    const pitchFwd = 9.0 * buck;
    const bRearBall = b.soles[1](4, 2.3);
    const bFrontBall = b.soles[0](4, 2.3);
    const inBuckleX = localF <= 25 ? d * 2.2 * phase(localF, 22, 25) : 0;
    b.hip = [b.hip[0], b.hip[1] + dropY];
    b.head = [b.head[0] - b.d * (-1.6 * buck), b.head[1] + dropY + 1.4 * buck];
    b.chin = [b.chin[0] - b.d * (-1.6 * buck), b.chin[1] + dropY + 1.4 * buck];
    b.lean = (b.lean || 0) + pitchFwd;
    b.shoulders = b.shoulders.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.elbows = b.elbows.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.hands = b.hands.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.fists = b.fists.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.roots = b.roots.map(pt => [pt[0], pt[1] + dropY]);
    const oldBelt = b.belt;
    b.belt = (x, y) => { const v = oldBelt(x, y); return [v[0], v[1] + dropY]; };
    placeLeg(b, raw.poses[1], 1, [bRearBall[0], Math.min(140.5, bRearBall[1])], 0, true, 16);
    const frontGrounded = bFrontBall[1] >= 139.2 && localF <= 25;
    placeLeg(b, raw.poses[1], 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 0, frontGrounded, 20);
    if (!frontGrounded) {
      setSoleClean(b, 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 6, false);
      b.ankles[0] = b.soles[0](-1.45, -4.9);
    }
    if (localF >= 26) {
      const cd = phase(localF, 25, 30);
      setArmFlush(b, b, 0, mix(b.hands[0], plus(b.shoulders[0], -5, 13), cd * 0.75), plus(b.shoulders[0], -1, 16));
    }
  }

  if (clean && localF >= 22 && localF <= 26) {
    const wAim = localF <= 25 ? 1.0 : 0.45;
    const upperShin = mix(b.knees[0], b.ankles[0], 0.36);
    const solved = solveShinLocal(a, a.roots[1], upperShin, 0.74);
    a.knees[1] = mix(a.knees[1], solved.knee, wAim);
    const targetAnkle = mix(a.ankles[1], solved.ankle, wAim);
    const pitch = localF <= 23 ? 6 : 12;
    const rad = Math.PI / 180;
    const scale = a.size.foot * 0.93;
    const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
    const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
    setSoleClean(a, 1, [targetAnkle[0] + offX, Math.min(140.2, targetAnkle[1] + offY)], pitch, false);
    a.ankles[1] = targetAnkle; a.frontLeg = 1;
  }

  if (localF >= 25 && localF <= 29) {
    const sep = (localF === 26 || localF === 27) ? 5.5 : 3.5;
    a.knees[1] = [a.knees[1][0] - d * sep * 0.7, a.knees[1][1]];
    a.ankles[1] = [a.ankles[1][0] - d * sep, a.ankles[1][1]];
    fixAirborneFootNatural(a, 1, R, 12, 4, 20);
  }
  if (localF < 26 && !guard) {
    idleDefGuard(b, raw.poses[1], R);
  }

  const lowW = phase(localF, 1, 7);
  const kickBal = phase(localF, 18, 22) * (1 - phase(localF, 25, 30));
  const lowWrist = mix(plus(a.hip, d * 15 * a.size.arm, -10 * a.size.torso), plus(a.shoulders[0], -d * 6 * a.size.arm, 11 * a.size.arm), 0.72 * kickBal);
  setArmFlush(a, a, 0, mix(a.hands[0], lowWrist, lowW), plus(a.shoulders[0], -d * 2 * kickBal, 16));
  const rearCheck = plus(a.head, d * 15.5 * a.size.head, 2.5 * a.size.head);
  setArmFlush(a, a, 1, mix(a.hands[1], rearCheck, lowW), plus(a.shoulders[1], d * 5, 14));

  if (localF >= 16 && localF <= 30) a.expression = 'fierce';
  if (localF >= 21 && localF <= 25) a.roar = 1;
  if (clean && localF >= 22 && localF <= 30) b.hurt = 1;
  if (guard && localF >= 19 && localF <= 27) b.expression = 'fierce';
  ensureShortsSafe(a, raw.poses[0], 0, true, 18);
  ensureShortsSafe(a, raw.poses[0], 1, localF < 14 || localF >= 30, 18);
  return { a, b };
}

function scenePerPavReachCalf(data, looks, f, beat, response, R) {
  const { rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, phase, pulse, ease, lerp, mix, plus, clamp } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const p0Raw = sampleStrike(data, looks, DUEL_CALF_PROTO, 0, DUEL_CALF_PROTO.beats[0], { response });
  const a0 = p0Raw.poses[0], b0 = p0Raw.poses[1];
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1, bArm = b0.size?.arm || 1;

  // ── Act 1 (F0..F31): Pavlovich fires 84" piston jab straight at Pereira -> Pereira slips tight underneath! ──
  if (f <= 31) {
    const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
    const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

    // Pavlovich fires a true DEAD-HORIZONTAL 84" piston jab (shoulder-to-chin level, ~+5deg, NEVER skyward "hurray"!)
    const bStep = whipEase(phase(f, 4, 18)) * (1 - ease(phase(f, 25, 31)));
    const bJab = f === 20 ? 0.14 : f === 21 ? 0.58 : (f >= 22 && f <= 24) ? 1.0 : (f > 24 && f <= 30) ? (1 - ease(phase(f, 24, 30))) : 0;
    const bX = b0.hip[0] - d * (6.0 * bLeg * bStep + 3.5 * bJab);
    const bY = b0.hip[1] + 0.8 * bLeg * bStep;
    let b = rigBody(b0, [bX, bY], 3.5 * bStep + 2.5 * bJab, { headDelta: -2 * bStep });
    if (bJab > 0.02) {
      b.hipYaw = 0.28 * bJab; b.chestYaw = 0.22 * bJab;
      b.shoulders[1] = [b.shoulders[1][0] - d * 5.0 * bJab, b.shoulders[1][1] - 0.5 * bJab];
    }
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 15, bf0 - d * 6.0 * bLeg, 3.8], [25, 31, bf0, 3.8]], f, R), -4);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * 4.5 * bLeg, 3.8], [26, 31, bf1, 3.8]], f, R), -4);
    // Rear guard hand (j=0) framed 14px in front of shoulder using b.d (NEVER 5px crushed onto deltoid / upside-down glove!)
    const bd = b.d;
    setArmFlush(b, b0, 0, plus(b.shoulders[0], bd * 14 * bArm, 4.5 * bArm), plus(b.shoulders[0], bd * 2 * bArm, 15.5 * bArm));
    const bJabRestPole = plus(b.shoulders[1], bd * 5 * bArm, 14 * bArm);
    const bJabFlatPole = plus(b.shoulders[1], bd * 4 * bArm, 4 * bArm);
    const bJabStart = exactGuardFist(b, b0, 1, plus(b.shoulders[1], bd * 14 * bArm, 3.0 * bArm), bJabRestPole, R);
    // Full-extension horizontal 84" piston jab whistling cleanly 4~6px in front of Pereira's pulled-back face (+6deg max!)
    const bJabEnd = [a0.head[0] - d * 5, b.shoulders[1][1] - 5.0];
    setFistExact(b, b0, 1, mix(bJabStart, bJabEnd, bJab), mix(bJabRestPole, bJabFlatPole, bJab), 0);
    b.frontArm = 0;
    if (f >= 16 && f <= 26) b.expression = 'fierce';

    // Pereira executes his signature tall kickboxer Matrix pull-back slip (-18.5deg lean back, -13px step back, athletic +5px knee bend -> ZERO frog squat, crisp daylight in front of nose!)
    const aSlip = phase(f, 12, 19) * (1 - phase(f, 25, 31));
    const aX = a0.hip[0] - d * 13.0 * aSlip;
    const aY = a0.hip[1] + 5.0 * aLeg * aSlip;
    let a = rigBody(a0, [aX, aY], -18.5 * aSlip, { headDelta: 9.0 * aSlip });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[11, 19, af0 - d * 10.0 * aLeg, 3.8], [25, 31, af0, 3.8]], f, R), -4);
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[10, 18, af1 - d * 12.0 * aLeg, 3.8], [25, 31, af1, 3.8]], f, R), -4);
    setArmFlush(a, a0, 0, plus(a.hip, d * 16 * aArm, -10 * a.size.torso), plus(a.shoulders[0], d * 2, 16));
    setArmFlush(a, a0, 1, plus(a.head, d * 12.5 * a.size.head, 4.0 * a.size.head), plus(a.shoulders[1], d * 3, 15));
    if (f >= 18) a.expression = 'fierce';

    if (f >= 28) {
      const c0 = sampleDuelCalfPhase(data, looks, 0, response, R);
      const wb = phase(f, 28, 31);
      a = blendPosesClean(a, c0.a, wb, a0);
      b = blendPosesClean(b, c0.b, wb, b0);
    }
    return { poses: [a, b], point: b.fists[1].slice(), trail: f >= 20 && f <= 24 ? [bJabStart, b.fists[1].slice()] : [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ── Act 2 (F32..F60): Shortcut Calf Kick (calf@52 = localF 22, hold 3 -> F52..55)! ──
  const localCalfF = f - 30;
  if (f <= 60) {
    const { a, b } = sampleDuelCalfPhase(data, looks, localCalfF, response, R);
    const point = mix(a.knees[1], a.ankles[1], 0.74);
    const trail = f >= 49 && f <= 55 ? [[a.hip[0] + 8, 134], [a.hip[0] + 22, 130], point.slice()] : [];
    return { poses: [a, b], point, trail, impactFrame: null, hitstopJitter: 0, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ── Act 3 (F61..F145): Seamless handoff -> Deep Foreground Check Left Hook (hook@78, hold 6 -> F78..84)! ──
  const { a: a60, b: b60 } = sampleDuelCalfPhase(data, looks, 30, response, R);
  const a0LeadX = a0.soles[0](4, 2.3)[0], a0RearX = a0.soles[1](4, 2.3)[0];
  const a60LeadX = a60.soles[0](4, 2.3)[0], a60RearX = a60.soles[1](4, 2.3)[0];
  const b0LeadX = b0.soles[0](4, 2.3)[0], b0RearX = b0.soles[1](4, 2.3)[0];
  const b60LeadX = b60.soles[0](4, 2.3)[0], b60RearX = b60.soles[1](4, 2.3)[0];

  const a60Dx = a60.hip[0] - a0.hip[0];
  const geom = solveStrikeGeometry(a0, b0, 0, 8.1, 0.886, clean, guard, R, a60Dx * d + 4.2, 9.0);
  const shDrop = 2.6 * a0.size.torso;

  const bSettle = phase(f, 60, 72);
  const bCrush = clean ? (f < 78 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 78, 83))) * (1 - phase(f, 84, 87))) : 0;
  const bWhip = clean ? whipEase(phase(f, 84, 89)) * (1 - ease(phase(f, 106, 126))) : 0;
  const bStagOut = clean ? whipEase(phase(f, 85, 98)) * (1 - ease(phase(f, 114, 132))) : 0;
  const bEv = evade ? phase(f, 68, 76) * (1 - phase(f, 108, 124)) : 0;
  const bGuardPush = guard ? whipEase(phase(f, 84, 89)) * (1 - ease(phase(f, 106, 124))) : 0;

  const b60HipDx = b60.hip[0] - b0.hip[0], b60HipDy = b60.hip[1] - b0.hip[1];
  let bHipX, bHipY, bLean, bHeadDelta;
  if (clean) {
    const preDuckW = 1 - phase(f, 77, 78);
    const wob = f >= 62 && f <= 77 ? Math.sin(phase(f, 62, 77) * Math.PI * 2.2) * (1 - phase(f, 75, 78)) : 0;
    const preX = lerp(b60HipDx, -d * geom.bStumbleClose, bSettle) * (1 - phase(f, 84, 94));
    bHipX = b0.hip[0] + preX + d * (1.8 * wob + 1.8 * bLeg * bCrush + 22 * bLeg * bStagOut);
    bHipY = b0.hip[1] + lerp(b60HipDy, Math.max(geom.bDuckHipY, 3.6 * bLeg), bSettle) * (1 - phase(f, 84, 98)) + (1.2 * Math.abs(wob) + 2.4 * bLeg * bCrush + 3.6 * bLeg * bWhip);
    bLean = lerp(b60.lean - b0.lean, Math.max(geom.bDuckLean, 10.5), bSettle) * preDuckW + 3.5 * wob - 4.5 * bCrush - 21.0 * bWhip;
    bHeadDelta = lerp(-4, Math.max(geom.bDuckLean * 0.25, 3), bSettle) * preDuckW + 2.0 * wob - 32.0 * bCrush - 26.0 * bWhip;
  } else if (evade) {
    bHipX = b0.hip[0] + lerp(b60HipDx, 0, bSettle) + d * 24 * bLeg * bEv;
    bHipY = b0.hip[1] + lerp(b60HipDy, 0, bSettle);
    bLean = lerp(b60.lean - b0.lean, 0, bSettle) - 14 * bEv; bHeadDelta = 0;
  } else {
    const gW = phase(f, 62, 74) * (1 - phase(f, 102, 120));
    bHipX = b0.hip[0] + lerp(b60HipDx, -d * geom.bStumbleClose, bSettle) * (1 - phase(f, 102, 120)) + d * 7 * bLeg * bGuardPush;
    bHipY = b0.hip[1] + lerp(b60HipDy, geom.bDuckHipY, gW);
    bLean = lerp(b60.lean - b0.lean, geom.bDuckLean, gW) - 5 * bGuardPush; bHeadDelta = 0;
  }
  let b = rigBody(b0, [bHipX, bHipY], bLean, { headDelta: bHeadDelta });
  if (clean && (bCrush > 0.1 || bWhip > 0.2)) snapHead(b, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.0 * bWhip);

  if (clean) {
    const bSF = b0LeadX - d * geom.bStumbleClose, bSR = b0RearX - d * geom.bStumbleClose * 0.65;
    applyWalkLeg(b, b0, 0, dashFoot(b60LeadX, [[60, 68, bSF, 3.4], [89, 97, b0LeadX + d * 22 * bLeg, 3.4], [115, 128, b0LeadX, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b60RearX, [[63, 71, bSR, 3.4], [85, 93, b0RearX + d * 22 * bLeg, 3.4], [118, 131, b0RearX, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(b60LeadX, [[60, 66, b0LeadX, 3.8], [68, 76, b0LeadX + d * 24 * bLeg, 4.0], [108, 122, b0LeadX, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b60RearX, [[67, 75, b0RearX + d * 24 * bLeg, 4.0], [110, 124, b0RearX, 4.0]], f, R), -6);
  } else {
    const bGF = b0LeadX - d * geom.bStumbleClose, bGR = b0RearX - d * geom.bStumbleClose * 0.6;
    applyWalkLeg(b, b0, 0, dashFoot(b60LeadX, [[60, 68, bGF, 3.6], [84, 92, b0LeadX + d * 7 * bLeg, 3.6], [104, 118, b0LeadX, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b60RearX, [[63, 71, bGR, 3.6], [86, 94, b0RearX + d * 7 * bLeg, 3.6], [107, 121, b0RearX, 3.6]], f, R), -6);
  }

  if (guard && f >= 66 && f <= 110) {
    // Smoothly enter & exit high guard shell without any 31px static teleport at F104->105!
    const gShellW = ease(phase(f, 66, 74)) * (1 - ease(phase(f, 96, 110)));
    idleDefGuard(b, b0, R);
    const iH0 = b.hands[0].slice(), iH1 = b.hands[1].slice();
    const iE0 = b.elbows[0].slice(), iE1 = b.elbows[1].slice();
    guardArms(b, b0, 8, 5);
    if (gShellW < 0.999) {
      const gH0 = b.hands[0].slice(), gH1 = b.hands[1].slice();
      const gE0 = b.elbows[0].slice(), gE1 = b.elbows[1].slice();
      setArmFlush(b, b0, 0, mix(iH0, gH0, gShellW), mix(iE0, gE0, gShellW));
      setArmFlush(b, b0, 1, mix(iH1, gH1, gShellW), mix(iE1, gE1, gShellW));
    }
    if (f >= 70 && f <= 102) b.expression = 'fierce';
  }
  else if (clean && f >= 78 && f <= 118) {
    // Smoothly blend hurt defender arms back toward idleDefGuard over F106..118 (ZERO 1-frame snap!)
    const outW = ease(phase(f, 106, 118));
    const rw = phase(f, 77, 80) * (1 - phase(f, 102, 111));
    idleDefGuard(b, b0, R);
    const g0 = b.hands[0].slice(), g1 = b.hands[1].slice();
    const gp0 = b.elbows[0].slice(), gp1 = b.elbows[1].slice();
    setArmFlush(b, b0, 0, mix(plus(b.shoulders[0], -10, 1 + 4 * (1 - rw)), g0, outW), mix(plus(b.shoulders[0], -4, 15), gp0, outW));
    setArmFlush(b, b0, 1, mix(plus(b.shoulders[1], -11, 5), g1, outW), mix(plus(b.shoulders[1], -3, 16), gp1, outW));
    if (f <= 110) { b.hurt = 1; b.expression = 'hurt'; }
  } else if (clean && f < 78) {
    // Smoothly blend from calf-kick handoff b60.hands -> hurt-low arms over F60..66 (ZERO 1-frame handoff snap!)
    const hW = ease(phase(f, 60, 66));
    setArmFlush(b, b0, 0, mix(b60.hands[0], plus(b.shoulders[0], -5, 13.5), hW), mix(b60.elbows[0], plus(b.shoulders[0], -1, 16), hW));
    setArmFlush(b, b0, 1, mix(b60.hands[1], plus(b.shoulders[1], -9, 10), hW), mix(b60.elbows[1], plus(b.shoulders[1], -1, 16), hW));
    b.hurt = 1;
    b.expression = 'hurt';
  } else idleDefGuard(b, b0, R);

  const stepInProg = ease(phase(f, 61, 72));
  const stepBackProg = ease(phase(f, 106, 124));
  const hookCoil = phase(f, 64, 74) * (1 - phase(f, 76, 78));
  const hookSnap = f === 76 ? 0.06 : f === 77 ? 0.54 : (f >= 78 && f <= 84) ? 1.0
    : f === 85 ? 0.74 : f === 86 ? 0.48 : f === 87 ? 0.26 : (f > 87 && f <= 98) ? 0.26 * (1 - ease(phase(f, 87, 98))) : 0;

  const pivotTurn = f < 75 ? 0 : f <= 78 ? ease(phase(f, 75, 78)) : f <= 84 ? 1.0 : (1 - ease(phase(f, 84, 98)));
  const aFollowCrush = clean ? (f < 78 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 78, 83))) * (1 - phase(f, 84, 96))) : 0;
  const aCloseX = d * geom.aStepClose * stepInProg * (1 - stepBackProg);
  const aHipX = a0.hip[0] + lerp(a60Dx, 0, stepBackProg) + aCloseX + d * (-3.8 * hookCoil + 4.4 * hookSnap + 11.4 * aLeg * aFollowCrush);
  const aHipY = a0.hip[1] + (3.6 * hookCoil + 2.4 * pivotTurn + settleSpring(f, 75, 1.4)) * aLeg;
  const aLean = -8.5 * hookCoil + 9.0 * pivotTurn;
  let a = rigBody(a0, [aHipX, aHipY], aLean, { headDelta: -aLean * 0.40 });
  if (hookCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.26 * hookCoil - 0.48 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.32 * hookCoil - 0.34 * pivotTurn;
    a.supportYaw = 0.65 * pivotTurn;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.2 * hookCoil + 1.2 * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const sL = dashFoot(a60LeadX, [[61, 69, a60LeadX + d * geom.aStepClose, 4.8], [106, 120, a0LeadX, 4.8]], f, R);
  const sR = dashFoot(a60RearX, [[65, 73, a60RearX + d * geom.aStepClose, 4.8], [110, 124, a0RearX, 4.8]], f, R);
  if (pivotTurn > 0.02 && sL.grounded) sL.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && sR.grounded) sR.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  setArmFlush(a, a0, 1, plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm), plus(a.shoulders[1], d * 5, 14));
  const lowGuardFist = plus(a.hip, d * 17 * aArm, -10 * a.size.torso);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 12.4 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);
  const hookTarget = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 7.0 * a.size.head, a.head[1] + 9.4 * a.size.head)]
    : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.5 * a.size.head)]
      : [a.shoulders[0][0] + d * geom.reachX, a.head[1] + 7.4 * a.size.head];

  if (clean && (f === 78 || f === 79)) a.impactGlove = { hand: 0, length: f === 78 ? 1.24 : 1.13, width: f === 78 ? 1.15 : 1.07 };
  if (f <= 75) {
    const tc = ease(phase(f, 64, 74));
    setFistExact(a, a0, 0, mix(lowGuardFist, coilFist, tc), mix(hookPole, coilPole, tc), 0);
  } else if (f <= 84) {
    const arcY = f === 77 ? 2.4 * aArm : 0;
    setFistExact(a, a0, 0, [lerp(coilFist[0], hookTarget[0], hookSnap), lerp(coilFist[1], hookTarget[1], hookSnap) + arcY], mix(coilPole, hookPole, hookSnap), 0);
    a.handDrive = [hookSnap, 0]; a.frontArm = 0;
  } else if (f <= 98) {
    const retP = f === 85 ? 0.34 : f === 86 ? 0.64 : f === 87 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 87, 98));
    setFistExact(a, a0, 0, [lerp(hookTarget[0], lowGuardFist[0], retP), lerp(hookTarget[1], lowGuardFist[1], retP) + (f <= 86 ? 2.4 * aArm : 0)], hookPole, 0);
    a.handDrive = [Math.max(0, 1 - retP), 0];
  } else {
    setFistExact(a, a0, 0, lowGuardFist, hookPole, 0);
  }

  if (f <= 94) a.expression = 'fierce';
  if (f >= 77 && f <= 83) a.roar = 1;

  if (f >= 130) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 130, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 130, 145);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 76 && f <= 81 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 78 || f === 79)
    ? { phase: f - 78, ink: '#0f172a', accent: f === 78 ? '#f59e0b' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 }
    : null;
  const hitstopJitter = clean && f >= 80 && f <= 82 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ②: duel-per-pav-blitz-ko (148F · feint@18, hook@38 h4, upper@64 h6, slam@94 h6)
//   Pavlovich wrestling level-change threat (F18) -> 84" foreground overhand right (F38)
//   -> rising pocket uppercut (F64) -> physical KO collapse onto mat (F94) + grounded victory roar!
// ═════════════════════════════════════════════════════════════════════════════
function scenePerPavBlitzKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  const gOvh = solveStrikeGeometry(a0, b0, 1, 7.6, 0.94, clean, guard, R, 4.5, 10.5);
  const gUpp = solveStrikeGeometry(a0, b0, 0, 1.5, 0.90, clean, guard, R, 8.5, 2.0);
  const march2 = 5 * aLeg;
  const step1 = gOvh.aStepClose + 5.8 * aLeg;
  const step2 = gUpp.aStepClose + march2 + 1.0 * aLeg;
  const bIn1 = -d * gOvh.bStumbleClose;
  const bIn2 = -d * gUpp.bStumbleClose + d * march2;
  const bFoot1 = bf0 + bIn1, bFoot2 = bf0 + bIn2;
  const aLead1 = Math.min(af0 + d * (step1 + 1.0), bFoot1 - d * 12.5);
  const aLead2 = Math.min(af0 + d * (step2 + 1.0), bFoot2 - d * 12.5);

  const evalDefenderPreKo = (ff) => {
    const bait = phase(ff, 14, 22) * (1 - phase(ff, 37, 40));
    const baitArmHold = phase(ff, 14, 22) * (1 - phase(ff, 38, 41));
    const rocked = clean ? phase(ff, 38, 40) : 0;
    const c1 = clean ? (ff < 38 ? 0 : (0.60 + 0.40 * whipEase(phase(ff, 38, 41))) * (1 - phase(ff, 43, 47))) : 0;
    const c2 = clean ? (ff < 64 ? 0 : (0.60 + 0.40 * whipEase(phase(ff, 64, 69))) * (1 - phase(ff, 70, 74))) : 0;
    const w2 = clean ? whipEase(phase(ff, 70, 75)) : 0;
    const bEv = evade ? phase(ff, 26, 35) * (1 - phase(ff, 92, 112)) : 0;
    const bGuard = guard ? phase(ff, 30, 36) * (1 - phase(ff, 90, 110)) : 0;

    let bX, bY, bLean, bHeadDelta;
    if (clean) {
      const p1 = ease(phase(ff, 8, 30)), p2 = ease(phase(ff, 44, 60));
      const baseBx = lerp(lerp(0, bIn1, p1), bIn2, p2);
      const duckY = lerp(lerp(0, gOvh.bDuckHipY, p1), 0, p2);
      const duckL = lerp(lerp(0, gOvh.bDuckLean, p1), 0, p2) * (1 - phase(ff, 37, 38));
      bX = b0.hip[0] + baseBx + d * (2.0 * aLeg * c1 + 2.0 * aLeg * c2 + 8.0 * bLeg * w2);
      bY = b0.hip[1] + duckY + (2.0 * bait * (1 - phase(ff, 32, 37)) + 3.4 * rocked + 2.2 * c1 - 2.4 * c2 + 2.8 * w2) * bLeg;
      bLean = duckL + 5.0 * bait * (1 - phase(ff, 32, 37)) - 5.5 * rocked - 4.0 * c1 - 4.5 * c2 - 16.0 * w2;
      bHeadDelta = duckL * 0.25 - 22.0 * rocked - 26.0 * c1 - 26.0 * c2 - 18.0 * w2;
    } else if (evade) {
      bX = b0.hip[0] + d * 26 * bLeg * bEv; bY = b0.hip[1]; bLean = -14 * bEv; bHeadDelta = 0;
    } else {
      const p1 = ease(phase(ff, 8, 30)), p2 = ease(phase(ff, 44, 60)), pRet = ease(phase(ff, 90, 110));
      bX = b0.hip[0] + lerp(lerp(0, bIn1, p1), bIn2, p2) * (1 - pRet) + d * 6 * bLeg * bGuard;
      bY = b0.hip[1] + gOvh.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
      bLean = gOvh.bDuckLean * bGuard - 4.0 * bGuard; bHeadDelta = 0;
    }
    const bp = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
    if (clean && (c1 > 0.1 || c2 > 0.1 || w2 > 0.1)) snapHead(bp, 2.2 * c1 + 2.2 * c2 + 2.6 * w2, -1.4 * c1 - 2.6 * c2 - 1.4 * w2);
    if (clean) {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[9, 24, bFoot1, 3.4], [44, 56, bFoot2, 3.4]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[12, 27, bf1 + bIn1 * 0.75, 3.4], [47, 59, bf1 + bIn2 * 0.85, 3.4]], ff, R), -6);
    } else if (evade) {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[26, 35, bf0 + d * 26 * bLeg, 4.0], [92, 108, bf0, 4.0]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[28, 37, bf1 + d * 26 * bLeg, 4.0], [95, 111, bf1, 4.0]], ff, R), -6);
    } else {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[9, 24, bFoot1, 3.6], [44, 56, bFoot2 + d * 6 * bLeg, 3.6], [90, 108, bf0, 3.6]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[12, 27, bf1 + bIn1 * 0.75, 3.6], [47, 59, bf1 + bIn2 + d * 6 * bLeg, 3.6], [93, 111, bf1, 3.6]], ff, R), -6);
    }
    if (guard && ff >= 28 && ff <= 92) { guardArms(bp, b0, 9, 5); bp.expression = 'fierce'; }
    else if (clean && ff >= 38) {
      const hp = Math.max(c1, c2);
      setArmFlush(bp, b0, 0, plus(bp.shoulders[0], -9, 11 - 5 * hp), plus(bp.shoulders[0], -3, 16));
      setArmFlush(bp, b0, 1, plus(bp.shoulders[1], -11, 10 - 4 * hp), plus(bp.shoulders[1], -3, 16));
      bp.hurt = 1;
      bp.expression = 'hurt';
    } else if (baitArmHold > 0.05 && !evade) {
      setArmFlush(bp, b0, 0, mix(plus(bp.shoulders[0], -6, 5.5), plus(bp.hip, -10, -8), baitArmHold), plus(bp.shoulders[0], 2, 16));
      setArmFlush(bp, b0, 1, mix(plus(bp.head, -14.5, 3.5), plus(bp.shoulders[1], -6, 11), baitArmHold), plus(bp.shoulders[1], -3, 15));
    } else {
      idleDefGuard(bp, b0, R);
    }
    return { bp, c1, c2 };
  };

  let b, c1 = 0, c2 = 0;
  if (clean && f >= 74) {
    const startKo = evalDefenderPreKo(74);
    b = buildKoCollapsePose(b0, startKo.bp, f, 74, 94, R);
  } else {
    const res = evalDefenderPreKo(f);
    b = res.bp; c1 = res.c1; c2 = res.c2;
  }

  // ── Attacker (Pavlovich, a): level-change feint (F18) -> 84" looping far overhand (F38, frontArm=0!) -> rising vertical uppercut (F64, 0 own-face occ!) -> victory roar!
  const feintDip = pulse(f, 8, 18, 28);
  const aP1 = whipEase(phase(f, 4, 28));
  const aP2 = whipEase(phase(f, 45, 59));
  const vicStep = clean ? ease(phase(f, 94, 112)) : ease(phase(f, 92, 112));
  const baseAx = lerp(lerp(0, step1, aP1), step2, aP2) * (1 - vicStep) - (clean ? 14 * aLeg * vicStep : 0);

  const ovCoil = ease(phase(f, 26, 35)) * (1 - phase(f, 36, 38));
  const ovSnap = f === 36 ? 0.08 : f === 37 ? 0.56 : (f >= 38 && f <= 42) ? 1.0 : (f === 43 ? 0.68 : f === 44 ? 0.38 : f === 45 ? 0.16 : 0);
  const upDip = coilEase(phase(f, 52, 61)) * (1 - phase(f, 62, 64));
  const upSnap = f === 62 ? 0.08 : f === 63 ? 0.52 : (f >= 64 && f <= 70) ? 1.0 : (f === 71 ? 0.72 : f === 72 ? 0.44 : f === 73 ? 0.22 : f > 73 && f <= 84 ? 0.22 * (1 - ease(phase(f, 73, 84))) : 0);
  const vicPose = clean ? ease(phase(f, 108, 122)) : 0;

  const aX = a0.hip[0] + d * (baseAx - 2.4 * ovCoil + 9.0 * ovSnap + 11.5 * aLeg * c1 - 2.0 * upDip + 8.5 * upSnap + 8.0 * aLeg * c2);
  const aY = a0.hip[1] + (10.0 * feintDip + 3.0 * ovCoil + 2.2 * ovSnap + 8.5 * upDip + 2.4 * upSnap - 1.5 * vicPose) * aLeg;
  const aLean = 14.0 * feintDip - 6.0 * ovCoil + 12.0 * ovSnap + 9.0 * upDip + 3.5 * upSnap - 7.0 * vicPose;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 - 6.0 * vicPose });

  if (ovCoil > 0.02 || ovSnap > 0.02) {
    a.hipYaw = -0.24 * ovCoil + 0.52 * ovSnap; a.chestYaw = -0.30 * ovCoil + 0.42 * ovSnap; a.supportYaw = 0.60 * ovSnap;
    a.shoulders[1] = [a.shoulders[1][0] + d * (-2.2 * ovCoil + 2.6 * ovSnap), a.shoulders[1][1] + 0.4 * ovSnap];
  }
  if (upDip > 0.02 || upSnap > 0.02) {
    a.hipYaw = 0.28 * upDip - 0.46 * upSnap; a.chestYaw = 0.24 * upDip - 0.34 * upSnap; a.supportYaw = 0.55 * upSnap;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-1.5 * upDip + 8.8 * a0.size.chest * upSnap), a.shoulders[0][1] + 3.6 * upSnap];
  }

  const vicFootL = clean ? af0 - d * 14 * aLeg : af0;
  const vicFootR = clean ? af1 - d * 14 * aLeg : af1;
  const sL = dashFoot(af0, [[4, 18, aLead1, 3.8], [45, 56, aLead2, 3.8], [97, 110, vicFootL, 3.8]], f, R);
  const sR = dashFoot(af1, [[8, 22, af1 + d * (step1 - 1), 3.8], [48, 59, af1 + d * (step2 - 1), 3.8], [94, 107, vicFootR, 3.8]], f, R);
  const pwrTurn = Math.max(ovSnap, upSnap);
  if (pwrTurn > 0.02 && sR.grounded) sR.pitch += 6.0 * pwrTurn;
  if (pwrTurn > 0.02 && sL.grounded) sL.pitch += 4.0 * pwrTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  const gL = plus(a.shoulders[0], d * 5.0 * aArm, 6.5 * aArm);
  const gLPole = plus(a.shoulders[0], -d * 2.0 * aArm, 15.5 * aArm);
  const gR = plus(a.shoulders[1], d * 12.5 * aArm, 4.5 * aArm);
  const gRPole = plus(a.shoulders[1], d * 5.0 * aArm, 14.5 * aArm);
  // Compute exact fist positions matching setArmFlush(gL/gR) so ZERO 19.6px solver-swap teleport EVER happens!
  const gLFist = exactGuardFist(a, a0, 0, gL, gLPole, R);
  const gRFist = exactGuardFist(a, a0, 1, gR, gRPole, R);

  const ovCoilPole = plus(a.shoulders[1], -d * 8.0 * aArm, 9.0 * aArm);
  const ovPole = plus(a.shoulders[1], d * 4.0 * aArm, -3.5 * aArm);
  const upperPole = plus(a.shoulders[0], d * 6.5 * aArm, 24.0 * aArm);
  // Keep roarLPole strictly on the same cross-product side as gLPole (+90 -> +226) so left arm NEVER flips 180deg across shoulder!
  const roarLPole = plus(a.shoulders[0], d * 14 * aArm, 4 * aArm);
  const roarRPole = plus(a.shoulders[1], d * 13 * aArm, 4 * aArm);

  // Arm 1 (Far Right): feint (F0..26) -> anatomically forward-facing overhand load (F26..35, |fa|<65deg!) -> strike (F36..42) -> DIRECT smooth retract to gRFist (F43..49)!
  if (f <= 26) {
    const fR = mix(gR, plus(a.shoulders[1], d * 17 * aArm, 12 * aArm), feintDip);
    setArmFlush(a, a0, 1, fR, mix(gRPole, plus(a.shoulders[1], d * 3 * aArm, 16 * aArm), feintDip));
  } else if (f <= 49) {
    const oCoilPt = plus(a.shoulders[1], d * 3.5 * aArm, -1.5 * aArm);
    const oTarg = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 6.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.6 * a.size.head, a.head[1] + 9.2 * a.size.head)] : [a.shoulders[1][0] + d * gOvh.reachX, a.head[1] + 8.0 * a.size.head];
    if (f <= 35) {
      const wPole = ease(phase(f, 26, 35));
      setFistExact(a, a0, 1, mix(gRFist, oCoilPt, ovCoil), mix(gRPole, ovCoilPole, wPole), 0);
    } else if (f <= 42) {
      const arcLift = f === 37 ? -8.5 * aArm : 0;
      const swingPole = mix(ovCoilPole, ovPole, ovSnap);
      setFistExact(a, a0, 1, [lerp(oCoilPt[0], oTarg[0], ovSnap), lerp(oCoilPt[1], oTarg[1], ovSnap) + arcLift], swingPole, 0);
      a.handDrive = [0, ovSnap];
      if (clean && (f === 38 || f === 39)) a.impactGlove = { hand: 1, length: f === 38 ? 1.24 : 1.14, width: f === 38 ? 1.15 : 1.07 };
    } else {
      // Retract DIRECTLY from oTarg -> gRFist while smoothly returning ovPole -> gRPole (ZERO F46->47 31px teleport!)
      const ovRet = ease(phase(f, 42, 49));
      setFistExact(a, a0, 1, mix(oTarg, gRFist, ovRet), mix(ovPole, gRPole, ovRet), 0);
      a.handDrive = [0, Math.max(0, 1 - ovRet)];
    }
  } else if (clean && vicPose > 0.001) {
    const roarR = plus(a.shoulders[1], d * 12 * aArm, -15 * aArm);
    setArmFlush(a, a0, 1, mix(gR, roarR, vicPose), mix(gRPole, roarRPole, vicPose));
  } else {
    setArmFlush(a, a0, 1, gR, gRPole);
  }

  // Arm 0 (Near Left): feint (F0..26) -> guard (F27..51) -> smooth uppercut dip (F52..61) -> strike (F62..70) -> retract to EXACT gLFist (F71..84) -> guard (0.00px jump at F84->85!) -> smooth victory raise!
  if (f <= 26) {
    const fL = mix(gL, plus(a.shoulders[0], d * 16 * aArm, 13 * aArm), feintDip);
    setArmFlush(a, a0, 0, fL, mix(gLPole, plus(a.shoulders[0], d * 2 * aArm, 16 * aArm), feintDip));
  } else if (f >= 52 && f <= 84) {
    const uCoilPt = plus(a.hip, d * 9 * aArm, -1.5 * a.size.torso);
    const uTarg = clean ? [b.head[0] - d * 1.6, b.head[1] + 2.4]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1] + 2] : [a.shoulders[0][0] + d * gUpp.reachX, a.head[1] + 3.5 * a.size.head];
    if (f <= 61) {
      setFistExact(a, a0, 0, mix(gLFist, uCoilPt, upDip), mix(gLPole, upperPole, upDip), 0);
    } else if (f <= 70) {
      setFistExact(a, a0, 0, mix(uCoilPt, uTarg, upSnap), upperPole, 0);
      a.handDrive = [upSnap, 0];
      if (clean && (f === 64 || f === 65)) a.impactGlove = { hand: 0, length: f === 64 ? 1.26 : 1.14, width: f === 64 ? 1.16 : 1.07 };
    } else {
      const retP = f === 71 ? 0.34 : f === 72 ? 0.64 : f === 73 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 73, 84));
      setFistExact(a, a0, 0, mix(uTarg, gLFist, retP), mix(upperPole, gLPole, retP), 0);
      a.handDrive = [Math.max(0, 1 - retP), 0];
    }
  } else if (clean && vicPose > 0.001) {
    // Arc fist forward-and-up into heavyweight victory fist-pump (natural |fa|<90deg, NEVER bent backward over ear!)
    const roarL = plus(a.shoulders[0], d * 12 * aArm, -14 * aArm);
    const curL = mix(gL, roarL, vicPose);
    curL[0] += d * 4 * aArm * Math.sin(Math.PI * vicPose);
    setArmFlush(a, a0, 0, curL, mix(gLPole, roarLPole, vicPose));
  } else {
    setArmFlush(a, a0, 0, gL, gLPole);
  }
  a.frontArm = 0;

  // Continuous fierce intensity throughout KO collapse into victory roar (ZERO F84 deadpan reset!)
  if (f >= 14 && (clean || f <= 94)) a.expression = 'fierce';
  if ((f >= 37 && f <= 42) || (f >= 63 && f <= 70) || (clean && f >= 110)) a.roar = 1;

  if (!clean && f >= 115) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 115, R);
    a = blendToIdle(a, shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0), phase(f, 115, 140));
    b = blendToIdle(b, shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0), phase(f, 115, 140));
  }

  const point = beat.kind === 'hook' ? a.fists[1].slice() : beat.kind === 'slam' ? b.hip.slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 36 && f <= 41 ? [plus(a.shoulders[1], 0, -4), plus(a.shoulders[1], d * 16, -2), a.fists[1].slice()]
    : beat.kind === 'upper' && f >= 62 && f <= 67 ? [plus(a.hip, d * 10, -1), plus(a.shoulders[0], d * 14, 4), a.fists[0].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#14080c', accent: f === 38 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.20 };
  if (clean && (f === 64 || f === 65)) impactFrame = { phase: f - 64, ink: '#14060a', accent: f === 64 ? '#f43f5e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  const hitstopJitter = clean && ((f >= 40 && f <= 41) || (f >= 66 && f <= 68)) ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ③: duel-per-pav-chama-war (148F · slip@26, hook@52 h6, slam@86 h6)
//   5R pocket clash: Pavlovich lunges in swinging an 84" sledgehammer overhand (F26)
//   -> Pereira slips tight underneath -> detonates 90° Chama stone-hand counter left hook (F52)
//   -> Pavlovich collapses KO onto canvas (F86) + Pereira grounded icy Moai victory stance!
// ═════════════════════════════════════════════════════════════════════════════
function scenePerPavChamaWar(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1, bArm = b0.size?.arm || 1;

  const geom = solveStrikeGeometry(a0, b0, 0, 8.0, 0.885, clean, guard, R, 4.0, 10.0);
  const shDrop = 2.6 * a0.size.torso;

  const evalDefenderPreKo = (ff) => {
    const bLunge = whipEase(phase(ff, 6, 22)) * (1 - ease(phase(ff, 44, 52)));
    const bSwing = ff === 23 ? 0.14 : ff === 24 ? 0.56 : (ff >= 25 && ff <= 29) ? 1.0 : (ff > 29 && ff <= 47) ? (1 - ease(phase(ff, 29, 47))) : 0;
    const bClose = ease(phase(ff, 12, 42));
    const bCrush = clean ? (ff < 52 ? 0 : (0.60 + 0.40 * whipEase(phase(ff, 52, 57))) * (1 - phase(ff, 58, 62))) : 0;
    const bWhip = clean ? whipEase(phase(ff, 58, 64)) : 0;
    const bEv = evade ? phase(ff, 42, 50) * (1 - phase(ff, 92, 112)) : 0;
    const bGuard = guard ? phase(ff, 44, 51) * (1 - phase(ff, 90, 110)) : 0;

    let bX, bY, bLean, bHeadDelta;
    if (clean) {
      const preDuckW = phase(ff, 16, 42) * (1 - phase(ff, 51, 52));
      const overExt = phase(ff, 26, 36) * (1 - phase(ff, 51, 52)); // stays visibly off-balance & leaning forward into F52 (NO calm reset at F48..51!)
      bX = b0.hip[0] - d * (geom.bStumbleClose * bClose + 4 * bLeg * bLunge) + d * (1.8 * bLeg * bCrush + 9.0 * bLeg * bWhip);
      bY = b0.hip[1] + geom.bDuckHipY * phase(ff, 16, 42) + (-2.0 * bLunge * (1 - phase(ff, 29, 36)) + 3.0 * overExt + 2.4 * bCrush + 3.2 * bWhip) * bLeg;
      bLean = geom.bDuckLean * preDuckW + 7.5 * bSwing + 11.0 * overExt - 4.5 * bCrush - 21.0 * bWhip;
      bHeadDelta = geom.bDuckLean * 0.25 * preDuckW + 3.0 * overExt - 32.0 * bCrush - 26.0 * bWhip;
    } else if (evade) {
      bX = b0.hip[0] - d * 4 * bLeg * bLunge + d * 24 * bLeg * bEv;
      bY = b0.hip[1] + 2.5 * bLeg * bLunge; bLean = 12 * bSwing - 15 * bEv; bHeadDelta = 0;
    } else {
      const pRet = ease(phase(ff, 90, 110));
      bX = b0.hip[0] - d * geom.bStumbleClose * bClose * (1 - pRet) + d * 7 * bLeg * bGuard;
      bY = b0.hip[1] + geom.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
      bLean = geom.bDuckLean * bGuard + 10 * bSwing - 5 * bGuard; bHeadDelta = 0;
    }
    const bp = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
    if (clean && (bCrush > 0.1 || bWhip > 0.1)) snapHead(bp, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.2 * bWhip);

    const bFrontIn = bf0 - d * geom.bStumbleClose, bRearIn = bf1 - d * geom.bStumbleClose * 0.65;
    if (clean) {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[6, 19, bFrontIn, 3.6]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[10, 23, bRearIn, 3.6]], ff, R), -6);
    } else if (evade) {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[6, 18, bf0 - d * 4 * bLeg, 3.8], [42, 50, bf0 + d * 24 * bLeg, 4.0], [92, 108, bf0, 4.0]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[10, 22, bf1 - d * 3 * bLeg, 3.8], [44, 52, bf1 + d * 24 * bLeg, 4.0], [95, 111, bf1, 4.0]], ff, R), -6);
    } else {
      applyWalkLeg(bp, b0, 0, dashFoot(bf0, [[6, 19, bFrontIn, 3.6], [58, 66, bf0 + d * 7 * bLeg, 3.6], [90, 108, bf0, 3.6]], ff, R), -6);
      applyWalkLeg(bp, b0, 1, dashFoot(bf1, [[10, 23, bRearIn, 3.6], [60, 68, bf1 + d * 7 * bLeg, 3.6], [93, 111, bf1, 3.6]], ff, R), -6);
    }

    // Pavlovich arms STRICTLY use his OWN facing direction bp.d (-1) with >=14px forward guard clearance (ZERO backward -137deg elbow/glove inversion!)
    const bd = bp.d;
    const startle0 = plus(bp.shoulders[0], bd * 14 * bArm, 9 * bArm), startle0Pole = plus(bp.shoulders[0], bd * 2 * bArm, 16 * bArm);
    const startle1 = plus(bp.shoulders[1], bd * 16 * bArm, 8 * bArm), startle1Pole = plus(bp.shoulders[1], bd * 4 * bArm, 15 * bArm);
    const guard0 = plus(bp.shoulders[0], bd * 14 * bArm, 4.5 * bArm), guard0Pole = plus(bp.shoulders[0], bd * 2 * bArm, 15.5 * bArm);
    if (ff <= 44) {
      const toStartle = ease(phase(ff, 30, 44));
      setArmFlush(bp, b0, 0, mix(guard0, startle0, toStartle), mix(guard0Pole, startle0Pole, toStartle));
      bp.shoulders[1] = [bp.shoulders[1][0], bp.shoulders[1][1] - 0.5 * bSwing];
      const ovRestPole = plus(bp.shoulders[1], bd * 5 * bArm, 14 * bArm);
      const ovFlatPole = plus(bp.shoulders[1], bd * 3 * bArm, 4 * bArm);
      // Forward boxing guard fist (bd * 14 -> IN FRONT of Pavlovich, NOT +d*2 behind his shoulder!)
      const ovStartFist = exactGuardFist(bp, b0, 1, plus(bp.shoulders[1], bd * 14 * bArm, 3.0 * bArm), ovRestPole, R);
      const startle1Fist = exactGuardFist(bp, b0, 1, startle1, startle1Pole, R);
      // Horizontal heavy overhand right whistling cleanly 5~6px past Pereira's pulled-back jaw (+6deg max!)
      const ovEnd = [a0.head[0] + d * 2, bp.shoulders[1][1] - 5.0];
      if (ff <= 29) {
        const arcUp = ff === 24 ? -3.0 * bArm : 0;
        const wPole = ease(phase(ff, 20, 26));
        setFistExact(bp, b0, 1, [lerp(ovStartFist[0], ovEnd[0], bSwing), lerp(ovStartFist[1], ovEnd[1], bSwing) + arcUp], mix(ovRestPole, ovFlatPole, wPole), 0);
      } else {
        setFistExact(bp, b0, 1, mix(ovEnd, startle1Fist, toStartle), mix(ovFlatPole, startle1Pole, toStartle), 0);
      }
      bp.frontArm = 0;
      if (ff >= 18 && ff <= 34) bp.expression = 'fierce';
      else if (ff > 34) bp.expression = 'startle';
    } else if (guard && ff >= 44 && ff <= 92) {
      guardArms(bp, b0, 8, 5); bp.expression = 'fierce';
    } else if (clean && ff >= 52) {
      setArmFlush(bp, b0, 0, plus(bp.shoulders[0], -10, 3), plus(bp.shoulders[0], -4, 15));
      setArmFlush(bp, b0, 1, plus(bp.shoulders[1], -11, 5), plus(bp.shoulders[1], -3, 16));
      bp.hurt = 1;
      bp.expression = 'hurt';
    } else {
      setArmFlush(bp, b0, 0, startle0, startle0Pole);
      setArmFlush(bp, b0, 1, startle1, startle1Pole);
      bp.expression = 'startle';
    }
    return { bp, bCrush };
  };

  let b, bCrush = 0;
  if (clean && f >= 64) {
    const startKo = evalDefenderPreKo(64);
    b = buildKoCollapsePose(b0, startKo.bp, f, 64, 86, R);
  } else {
    const res = evalDefenderPreKo(f);
    b = res.bp; bCrush = res.bCrush;
  }

  // ── Attacker (Pereira, a): icy Matrix pull-back slip past Pavlovich's horizontal bomb (F26) -> step-in 90° Chama counter hook (F52..58) -> Moai victory stance!
  const stepProg = whipEase(phase(f, 29, 46));
  const vicStep = clean ? ease(phase(f, 88, 106)) : ease(phase(f, 92, 112));
  const slipDip = phase(f, 14, 22) * (1 - phase(f, 29, 37));
  const hookCoil = phase(f, 36, 49) * (1 - phase(f, 50, 52));
  const hookSnap = f === 50 ? 0.08 : f === 51 ? 0.54 : (f >= 52 && f <= 58) ? 1.0
    : f === 59 ? 0.72 : f === 60 ? 0.44 : f === 61 ? 0.22 : (f > 61 && f <= 74) ? 0.22 * (1 - ease(phase(f, 61, 74))) : 0;
  const pivotTurn = f < 49 ? 0 : f <= 52 ? ease(phase(f, 49, 52)) : f <= 58 ? 1.0 : (1 - ease(phase(f, 58, 74)));
  const aFollowCrush = clean ? (f < 52 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 52, 57))) * (1 - phase(f, 58, 70))) : 0;
  const vicPose = clean ? ease(phase(f, 102, 118)) : 0;

  const aX = a0.hip[0] + d * (geom.aStepClose * stepProg * (1 - vicStep) - (clean ? 12 * aLeg * vicStep : 0) - 7.5 * slipDip - 3.6 * hookCoil + 4.4 * hookSnap + 11.4 * aLeg * aFollowCrush);
  const aY = a0.hip[1] + (4.5 * slipDip + 3.4 * hookCoil + 2.2 * pivotTurn - 1.0 * vicPose) * aLeg;
  const aLean = -16.0 * slipDip - 7.0 * hookCoil + 10.0 * pivotTurn - 3.0 * vicPose;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: 8.0 * slipDip - (aLean + 16.0 * slipDip) * 0.35 });

  if (hookCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.24 * hookCoil - 0.54 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.30 * hookCoil - 0.38 * pivotTurn;
    a.supportYaw = 0.76 * pivotTurn;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.0 * hookCoil + 1.2 * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const vicFootL = clean ? af0 - d * 12 * aLeg : af0;
  const vicFootR = clean ? af1 - d * 12 * aLeg : af1;
  const sL = dashFoot(af0, [[13, 21, af0 - d * 9.0 * aLeg, 4.2], [29, 43, af0 + d * (geom.aStepClose + 2), 4.8], [91, 104, vicFootL, 4.8]], f, R);
  const sR = dashFoot(af1, [[12, 20, af1 - d * 11.0 * aLeg, 4.2], [32, 46, af1 + d * (geom.aStepClose - 1), 4.8], [88, 101, vicFootR, 4.8]], f, R);
  if (pivotTurn > 0.02 && sL.grounded) sL.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && sR.grounded) sR.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  const gR = plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm);
  const gRPole = plus(a.shoulders[1], d * 4, 15);
  const lowGuardW = plus(a.hip, d * 13 * aArm, -10 * a.size.torso);
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 12.2 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);
  // Compute exact fist corresponding to setArmFlush(lowGuardW) so victory transition has 0.00px solver jump!
  const lowGuardFist = exactGuardFist(a, a0, 0, lowGuardW, hookPole, R);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);

  if (clean && vicPose > 0.001) {
    // Grounded icy Moai Chama victory stance with forward-up raise (natural |fa|<90deg, NEVER crosses shoulder!)
    const chamaL = plus(a.shoulders[0], d * 13 * aArm, -13 * aArm);
    const chamaR = plus(a.shoulders[1], d * 15 * aArm, -16 * aArm);
    const chamaLPole = plus(a.shoulders[0], d * 14 * aArm, 4 * aArm);
    const chamaRPole = plus(a.shoulders[1], d * 13 * aArm, 3 * aArm);
    const curChamaL = mix(lowGuardW, chamaL, vicPose);
    curChamaL[0] += d * 4 * aArm * Math.sin(Math.PI * vicPose);
    setArmFlush(a, a0, 0, curChamaL, mix(hookPole, chamaLPole, vicPose));
    setArmFlush(a, a0, 1, mix(gR, chamaR, vicPose), mix(gRPole, chamaRPole, vicPose));
  } else {
    setArmFlush(a, a0, 1, gR, gRPole);
    const hookTarget = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 2.2, a.head[1] + 7.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.4 * a.size.head)]
        : [a.shoulders[0][0] + d * geom.reachX, a.head[1] + 8.0 * a.size.head];
    if (clean && (f === 52 || f === 53)) a.impactGlove = { hand: 0, length: f === 52 ? 1.24 : 1.13, width: f === 52 ? 1.15 : 1.07 };

    if (f <= 35) {
      setFistExact(a, a0, 0, mix(lowGuardFist, plus(a.hip, d * 15 * aArm, -6 * a.size.torso), slipDip), hookPole, 0);
    } else if (f <= 49) {
      setFistExact(a, a0, 0, mix(lowGuardFist, coilFist, hookCoil), mix(hookPole, coilPole, hookCoil), 0);
    } else if (f <= 58) {
      const arcY = f === 51 ? 2.2 * aArm : 0;
      setFistExact(a, a0, 0, [lerp(coilFist[0], hookTarget[0], hookSnap), lerp(coilFist[1], hookTarget[1], hookSnap) + arcY], mix(coilPole, hookPole, hookSnap), 0);
      a.handDrive = [hookSnap, 0]; a.frontArm = 0;
    } else if (f <= 74) {
      const retP = f === 59 ? 0.34 : f === 60 ? 0.64 : f === 61 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 61, 74));
      setFistExact(a, a0, 0, [lerp(hookTarget[0], lowGuardFist[0], retP), lerp(hookTarget[1], lowGuardFist[1], retP) + (f <= 60 ? 2.2 * aArm : 0)], hookPole, 0);
      a.handDrive = [Math.max(0, 1 - retP), 0];
    } else {
      setArmFlush(a, a0, 0, lowGuardW, hookPole);
    }
  }

  // Continuous fierce intensity across knockdown until Chama victory stare (ZERO F76->86->120 expression flip-flop!)
  if (f >= 46 && f <= 98) a.expression = 'fierce';
  if (f >= 51 && f <= 57) a.roar = 1;
  if (clean && f >= 99) a.expression = 0; // Iconic icy deadpan stone-faced Moai stare over KO'd opponent!

  if (!clean && f >= 115) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 115, R);
    a = blendToIdle(a, shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0), phase(f, 115, 140));
    b = blendToIdle(b, shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0), phase(f, 115, 140));
  }

  const point = beat.kind === 'slam' ? b.hip.slice() : a.fists[0].slice();
  const trail = f >= 50 && f <= 55 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 52 || f === 53)
    ? { phase: f - 52, ink: '#0f172a', accent: f === 52 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 }
    : null;
  const hitstopJitter = clean && f >= 54 && f <= 56 ? (f % 2 ? 1.7 : -1.4) : 0;
  const order = f <= 34 ? [0, 1] : [1, 0];
  const layers = f <= 34 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order, layers };
}

export function sampleDuelPereiraPavlovich(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-per-pav-reach-calf': return scenePerPavReachCalf(data, looks, f, beat, response, R);
    case 'duel-per-pav-blitz-ko':   return scenePerPavBlitzKo(data, looks, f, beat, response, R);
    case 'duel-per-pav-chama-war':  return scenePerPavChamaWar(data, looks, f, beat, response, R);
    default: return null;
  }
}
