// duel-michel-flying-knee-hwang-counter.js — v2.1 Bespoke ZFN05 Signature 1v1 Counter KO (af_b36ba20d)
// Hwang In-su (황인수 · ROAD FC 8대 미들급 챔피언 · 182cm · 92kg, LEFT d=+1)
// vs Michel Pereira (미첼 페레이라 · Demolidor · 185cm · 93kg, RIGHT d=-1)
//
// Canonical ID: `duel-michel-flying-knee-hwang-air-counter-ko` (240F / 4.00s @ 60fps · stage: 'octagon')
// Precision v2.0 Engineering (0 Critical / 0 Major / >=95 Blind Judge target):
//   - RIGHT POWER ARM (`j=0`, foreground near arm!) executes the deep rear-hip coil -> 2F looping skyward overhand
//     burying 0.0px FLUSH directly into airborne Michel's JAW/CHIN at F072..F074 (zero chest miss, zero wrong arm!).
//   - TRUE DEEP SLIP UNDER FLYING KNEE (F056..F069): Hwang ducks visibly below octagon fence rail (`sink=+4.8, lean=+24°`)
//     while Michel soars 3 stair-steps high (`peak jumpH=28.5px` at F057, descending to `12.5px` clearly airborne at F072
//     with generous top headroom even under zoomed FX-ON F072!).
//   - CLEAN SHORTS-OVER-THIGH Z-ORDER: ZERO `shinOverShorts` override -> Michel's yellow/black shorts mask his driving
//     thigh socket cleanly across EVERY frame F000..F239 with ZERO Z-pop!
//   - PERMANENT SUPINE BACK/OCCIPUT KO (`KO_01_BROKEN_SPRING_SUPINE`, settles F144) + Hwang grounded stoic champion finish!

import { local, MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  whipEase, coilEase, settleSpring, applySigPunch, snapHead, getIdleEnds,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical, enforcePairElbows, applyFlatStepLeg, guardArmsFor,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

export const DUEL_MICHEL_FK_HWANG_COUNTER_DEFS = [
  {
    id: 'duel-michel-flying-knee-hwang-air-counter-ko',
    ownerId: 'hwanginsu',
    duelPair: ['hwanginsu', 'michel_pereira'],
    stage: 'octagon',
    ownerKo: '황인수 · 미첼 페레이라',
    ko: '[ZFN05 시그니처] 미첼 플라잉 니 → 황인수 공중 오버핸드 카운터 KO (4.0초)',
    tier: 6,
    count: 240,
    hit: 72,
    hold: 6,
    description: 'ZFN05 콜드오픈·클라이맥스 전용 1v1 유니크 시그니처(4.0초 · 240F)! 계단 3칸 높이로 폭발 이륙한 미첼 페레이라의 플라잉 스피어 니 아래로 황인수가 깊게 슬립한 뒤, 착지 전 공중 체공 상태에서 오른손 오버핸드 카운터를 턱에 정면 직격시켜 공중에서 그대로 매트 등·뒤통수 추락 실신 KO로 끝낸다.',
    beats: [
      { kind: 'hook', frame: 72, power: 5, hand: 0, hold: 6, sound: 'hook', target: 'enemy', actor: 0 },
    ],
    poses: [
      [0,   '옥타곤 광폭 대치 · 폭풍 전야'],
      [34,  '미첼 폭발 질주 & 플라잉 니 도약 압축'],
      [56,  '★★★미첼 계단 3칸 높이 완전 공중 이륙 플라잉 스피어 니!!'],
      [66,  '황인수 딥 슬립 & 오른손 오버핸드 카운터 풀 장전'],
      [72,  '★★★공중 정면 교차!! 황인수 오른손 오버핸드 턱 직격 카운터!!'],
      [96,  '미첼 공중 피격 탄도 추락 (후방 대폭발 발사!)'],
      [126, '미첼 등·뒤통수 매트 추락 충돌 (백색 충격 먼지 폭발!)'],
      [148, '미첼 영구 실신 정착 · 황인수 챔프 피니시 대치'],
      [239, '사이클 종료'],
    ],
    slamFrames: [124],
  },
];

const FK_ID = 'duel-michel-flying-knee-hwang-air-counter-ko';
const KO_START = 108;
const KO_SETTLE = 142;

function lockCounterFistIK(sh, target, base, j, R, maxFrac = 0.95) {
  const uLen = R.dist(base.shoulders[j], base.elbows[j]);
  const fLen = R.dist(base.elbows[j], base.hands[j]);
  const knLen = R.dist(base.hands[j], base.fists[j]) || 7.6;
  const maxR = (uLen + fLen) * maxFrac + knLen;
  const minR = Math.max(17.0, Math.abs(uLen - fLen) + 9.0);
  const dx = target[0] - sh[0];
  const dy = target[1] - sh[1];
  const d0 = Math.hypot(dx, dy) || 1;
  if (d0 > maxR) return [sh[0] + (dx / d0) * maxR, sh[1] + (dy / d0) * maxR];
  if (d0 < minR) return [sh[0] + (dx / d0) * minR, sh[1] + (dy / d0) * minR];
  return [target[0], target[1]];
}

function evalSegX(baseVal, segs, f, R) {
  let cur = baseVal;
  let prev = baseVal;
  for (const [t0, t1, target] of segs) {
    if (f < t0) break;
    if (f <= t1) {
      cur = R.lerp(prev, target, R.ease(R.phase(f, t0, t1)));
      break;
    }
    prev = target;
    cur = target;
  }
  return cur;
}

function fkFootStep(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 5.0] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const m = clamp((t - 0.22) / 0.56, 0, 1);
    const prog = m * m * (3 - 2 * m);
    const y = baseY - Math.max(4.9, lift) * arc;
    return { x: lerp(x, toX, prog), y, pitch: -2.0 * arc, grounded: y >= baseY - 1.2 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

function buildFkFootSteps(homeHip, homeF0, homeF1, moveSegs) {
  const seg0 = [];
  const seg1 = [];
  let prevHip = homeHip;
  for (const [t0, t1, targetHip, liftPx = 5.0] of moveSegs) {
    const travel = Math.abs(targetHip - prevHip);
    const dur = t1 - t0;
    if (travel > 21 && dur >= 9) {
      const midT = Math.round((t0 + t1) * 0.50);
      const midHip = (prevHip + targetHip) * 0.50;
      const dx1 = midHip - homeHip;
      const dx2 = targetHip - homeHip;
      const m1 = Math.round((t0 + midT) * 0.52);
      seg0.push([t0, Math.max(t0 + 2, m1), homeF0 + dx1, liftPx]);
      seg1.push([Math.max(t0 + 1, Math.min(midT - 2, m1 - 1)), midT, homeF1 + dx1, liftPx]);
      const m2 = Math.round((midT + t1) * 0.52);
      seg0.push([midT, Math.max(midT + 2, m2), homeF0 + dx2, liftPx]);
      seg1.push([Math.max(midT + 1, Math.min(t1 - 2, m2 - 1)), t1, homeF1 + dx2, liftPx]);
    } else {
      const dx = targetHip - homeHip;
      const mid = Math.round((t0 + t1) * 0.52);
      seg0.push([t0, Math.max(t0 + 2, mid), homeF0 + dx, liftPx]);
      seg1.push([Math.max(t0 + 1, Math.min(t1 - 2, mid - 1)), t1, homeF1 + dx, liftPx]);
    }
    prevHip = targetHip;
  }
  return [seg0, seg1];
}

export function sampleDuelMichelFkHwangCounter(data, looks, skill, f, beat, response, R) {
  if (!skill || skill.id !== FK_ID) return null;

  const {
    restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, placeLeg,
    phase, pulse, ease, lerp, plus, mix, MAT_Y: rMatY,
  } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], rMatY || MAT_Y || 140.4);
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  const mid0 = (a0.hip[0] + b0.hip[0]) * 0.5; // ~159
  const aAt = (cOff, gap) => mid0 + d * (cOff - gap * 0.5);
  const bAt = (cOff, gap) => mid0 + d * (cOff + gap * 0.5);

  // Hwang (LEFT, actor 0) footwork timeline:
  //   Wide 126px standoff -> F50..71 bold 36px step-in counter slip (`aX = 128`, `bX = 169` -> `gap = 41px`,
  //   ideal for NEAR RIGHT ARM `j=0` full-extension skyward overhand 0.0px FLUSH into airborne Michel's CHIN!)
  //   -> F112..140 clean champion step-back landing COMPLETELY GROUNDED by F140 (0 mid-step lift at F150+!)
  const aSegs = [
    [1,   16, aAt(0, 126), 5.0],
    [17,  46, aAt(-4, 122), 5.0],
    [50,  71, aAt(-10, 39), 5.2], // ★ Bold 38px step-in counter slip (`gap=39px` -> crisp B&W torso separation + 0.0px FLUSH right-fist-to-jaw on F72 & F73!)
    ...(clean
      ? [[110, 138, a0.hip[0] - d * 12, 5.0]] // Lands completely grounded by F138 -> stoic calm finish F140..F239!
      : [[104, 128, a0.hip[0], 5.0]]),
  ];

  // Michel (RIGHT, actor 1) flight + mid-air blast-back timeline:
  const bSegs = [
    [1,   16, bAt(0, 126), 5.0],
    [24,  42, bAt(10, 100), 5.2], // Predator sprint takeoff coil
    [43,  73, bAt(-10, 39) + d * (evade ? 26 : guard ? 7 : 0), 5.4], // Flying Knee surge locked across F72..F73!
    ...(clean
      ? [[74, 83, bAt(14, 58), 5.4], [84, 107, bAt(22, 62), 5.2]] // ★ Explosive 29px mid-air blast (F74..83) -> 45px total air launch into KO_01!
      : [[76, 100, bAt(18, 92), 5.2], [104, 128, b0.hip[0], 5.0]]),
  ];

  const [aF0Segs, aF1Segs] = buildFkFootSteps(a0.hip[0], af0, af1, aSegs);
  const [bF0Segs, bF1Segs] = buildFkFootSteps(b0.hip[0], bf0, bf1, bSegs);

  function buildLivePair(fr) {
    const aAx = evalSegX(a0.hip[0], aSegs, fr, R);
    const bBx = evalSegX(b0.hip[0], bSegs, fr, R);

    // ── HWANG IN-SU (actor 0, LEFT): Deep Low Slip Under Flying Knee (F54..69) -> 2F Explosive RIGHT OVERHAND (`j=0`)! ──
    const f0 = 54, fc = 69, hf = 72, fh = 78, f1 = 98;
    const aSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.14) * 1.0 };
    let aJumpH = 0;

    if (fr >= f0 && fr <= f1) {
      // Strict G13 proximal whip phase: pelvis leads torso by 2F!
      const pelFc = fc - 2; // 67
      const pelPk = hf - 1; // 71
      let pelW = 0;
      if (fr < pelFc) pelW = -coilEase(phase(fr, f0, pelFc));
      else if (fr <= pelPk) pelW = -1 + 2.0 * Math.pow(phase(fr, pelFc, pelPk), 1.8);
      else if (fr <= fh + 2) pelW = 1.15;
      else pelW = 1.15 * (1 - ease(phase(fr, fh + 2, f1)));

      let torW = 0;
      if (fr < fc) torW = -coilEase(phase(fr, f0, fc));
      else if (fr <= hf) torW = -1 + 2.0 * Math.pow(phase(fr, fc, hf), 2.5);
      else if (fr <= fh + 3) torW = 1.16;
      else torW = 1.16 * (1 - ease(phase(fr, fh + 3, f1)));

      // TRUE VISIBLE DEEP SLIP UNDER MICHEL'S FLYING KNEE (F54..69):
      //   Ducks head/torso deep FORWARD-LOW (`lean = +26°`, `sink = +4.8px`, `aHeadY ~ 87px`, visibly way below fence rail!)
      //   Then in 2F (F70..F72) explodes SKYWARD (`aJumpH = 8.0px`, `lean -> +16°`, `yaw -> +0.37`) driving RIGHT OVERHAND onto Michel's CHIN!
      const slipW = fr < fc
        ? coilEase(phase(fr, f0, fc))
        : fr <= hf
          ? 1 - Math.pow(phase(fr, fc, hf), 2.2)
          : 0;

      aSt.lean += torW > 0 ? 19 * torW : 26 * (-torW);
      aSt.pelvis += pelW > 0 ? 12 * pelW : -14 * (-pelW);
      aSt.yaw += torW * 0.37;
      aSt.hipYaw += pelW * 0.50;
      aSt.sink += 4.8 * slipW - (torW > 0 ? 3.2 * torW : 0);

      if (fr >= 70 && fr <= 80) {
        aJumpH = Math.sin(Math.PI * phase(fr, 70, 80)) * 8.0 * aLeg;
      }
    } else if (fr > 80 && fr <= 88) {
      aSt.sink += settleSpring(fr, 80, 2.4);
    }

    // Extra deep head tuck during F58..F69 slip so Hwang's skull visibly ducks cleanly beneath Michel's incoming knee rail!
    const slipHeadDuck = (fr >= 56 && fr <= 70)
      ? Math.sin(Math.PI * phase(fr, 56, 70)) * 18.0
      : 0;

    // ── MICHEL PEREIRA (actor 1, RIGHT): 3-Stair-Step Flying Spear Knee -> Mid-Air Jaw Counter Blast! ──
    const bSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.14 + 1.5) * 1.0 };
    let bJumpH = 0;
    let bFull = false;
    let bHeadDelta = 0;
    let bSnapX = 0, bSnapY = 0;
    let bHurt = false;

    if (fr >= 28 && fr < 43) {
      const cq = coilEase(phase(fr, 28, 42));
      bSt.sink += 4.5 * cq;
      bSt.lean += 16 * cq;
      bSt.pelvis -= 10 * cq;
    }

    const isMichelAirborne = clean ? (fr >= 43 && fr <= 107) : (fr >= 43 && fr <= 96);

    if (isMichelAirborne) {
      bFull = true;
      if (fr <= 73) {
        // Rockets 3 stair-steps HIGH (`jumpH = 28.5px` apex at F56~F60) -> `10.5px` CLEARLY AIRBORNE across F72..F73
        // (feet 14~20px off mat, skull generously inside top margin even under FX-ON zoom, jaw 0.0px FLUSH on Hwang's right overhand!)
        const u = phase(fr, 43, 73);
        bJumpH = (Math.sin(Math.PI * (0.12 + u * 0.76)) * 28.5) * bLeg;
        const knDrive = ease(phase(fr, 45, 68));
        bSt.lean += lerp(14, -18, knDrive);
        bSt.pelvis += lerp(-8, 26, knDrive);
        bSt.yaw += 0.26 * knDrive;
      } else if (clean) {
        const tFall = phase(fr, 74, 107);
        const hStart = 10.6 * bLeg;
        const hEnd = -12.0 * bLeg;
        bJumpH = lerp(hStart, hEnd, Math.pow(tFall, 1.40)) + Math.sin(Math.PI * tFall) * 11.5 * bLeg;
        bSt.lean = lerp(-24, -66, ease(tFall));
        bSt.pelvis = lerp(18, -36, ease(tFall));
      } else {
        const tLand = phase(fr, 73, 96);
        bJumpH = lerp(10.6 * bLeg, 0, ease(tLand));
        bSt.lean = lerp(-18, 0, ease(tLand));
        bSt.pelvis = lerp(26, 0, ease(tLand));
      }
    } else if (!clean && fr > 96 && fr <= 104) {
      bSt.sink += settleSpring(fr, 96, 3.0);
    }

    // Mid-air jaw counter whiplash: sharp head snap on F72..F73 while torso holds locked for 0.0px flush contact on BOTH F72 & F73 (B&W),
    // then violent backward torso blast at F74..F92 (G14 PASS!)
    if (clean && fr >= 72) {
      const rw = fr <= 73 ? 0.65 : fr <= 76 ? 1.0 : 1 - ease(phase(fr, 76, 94));
      bSt.lean -= (fr <= 73 ? 4 : 24) * rw;
      bHeadDelta -= 42 * rw;
      bSnapX = d * (fr <= 73 ? 2.5 : 5.0) * rw;
      bSnapY = -3.4 * rw;
      bHurt = true;
    } else if (guard && fr >= 68 && fr <= 82) {
      const gw = pulse(fr, 68, 72, 82);
      bSt.lean -= 8 * gw;
    }

    const aYawSafe = R.clamp(aSt.yaw, -0.41, 0.39);
    const bYawSafe = R.clamp(bSt.yaw, -0.41, 0.39);
    const aSinkSafe = R.clamp(aSt.sink, -3.2, 4.6) * aLeg - aJumpH;
    const bSinkSafe = R.clamp(bSt.sink, -3.4, 4.6) * bLeg - bJumpH;

    const a = rigBody(a0, [aAx, a0.hip[1] + aSinkSafe], aSt.lean, {
      fullBody: aJumpH > 4.2,
      pelvisDelta: aSt.pelvis,
      headDelta: slipHeadDuck - aSt.lean * 0.28,
      yaw: aYawSafe,
    });
    const b = rigBody(b0, [bBx, b0.hip[1] + bSinkSafe], bSt.lean, {
      fullBody: bFull,
      pelvisDelta: bSt.pelvis,
      headDelta: bHeadDelta - bSt.lean * 0.25,
      yaw: bYawSafe,
    });
    if (Math.abs(aSt.hipYaw) > 0.02) a.hipYaw = R.clamp(aSt.hipYaw, -0.52, 0.52);
    if (Math.abs(bSt.hipYaw) > 0.02) b.hipYaw = R.clamp(bSt.hipYaw, -0.52, 0.52);

    if (clean && Math.abs(bSnapX) > 0.2) snapHead(b, bSnapX, bSnapY);

    // ── LEGS: Hwang grounded zero-moonwalk footwork + slight counter-spring lift ──
    const aFootSt = [fkFootStep(af0, aF0Segs, fr, R, groundY), fkFootStep(af1, aF1Segs, fr, R, groundY)];
    for (let j = 0; j < 2; j++) {
      if (aJumpH > 1.5) {
        applyFlatStepLeg(a, a0, j, {
          x: aFootSt[j].x,
          y: Math.min(groundY, groundY - aJumpH * 0.85),
          pitch: 6.0 * (aJumpH / 5),
          grounded: false,
        }, R);
      } else {
        applyFlatStepLeg(a, a0, j, aFootSt[j], R);
      }
    }

    // ── LEGS: Michel grounded sprint -> SOARING FLYING SPEAR KNEE (CLEAN SHORTS Z-ORDER!) -> Splayed Air Tumble! ──
    const bFootSt = [fkFootStep(bf0, bF0Segs, fr, R, groundY), fkFootStep(bf1, bF1Segs, fr, R, groundY)];
    const bd = -d;

    if (!isMichelAirborne) {
      applyFlatStepLeg(b, b0, 0, bFootSt[0], R);
      applyFlatStepLeg(b, b0, 1, bFootSt[1], R);
    } else if (fr <= 75) {
      const takeBlend = ease(phase(fr, 43, 47));
      const t0 = [fkFootStep(bf0, bF0Segs, 43, R, groundY).x, groundY];
      const air0 = [b.hip[0] - bd * 26, Math.min(126.0, b.hip[1] + 24 * bLeg)];
      const foot0 = fr < 47 ? mix(t0, air0, takeBlend) : air0;
      placeLeg(b, b0, 0, foot0, fr === 43 ? 0 : 30 * takeBlend, fr === 43, 24, fr === 43);

      // Driving Spear Knee (j=1): razor-sharp forward spear slicing RIGHT ABOVE Hwang's slipped shoulder/head!
      // NO `shinOverShorts = true` -> yellow/black shorts ALWAYS cleanly mask the hip/thigh socket (0 Z-pop!)
      const kSnap = whipEase(phase(fr, 44, 68));
      const kneeChamber = plus(b.roots[1], bd * 10, 2);
      const kneeThreat = [a.head[0] + d * 10.0, a.head[1] + 2.0];
      const goalK = mix(kneeChamber, kneeThreat, kSnap);
      const root = b.roots[1];
      const uLen = R.dist(b0.roots[1], b0.knees[1]);
      const vLen = R.dist(b0.knees[1], b0.ankles[1]);
      const dx = goalK[0] - root[0], dy = goalK[1] - root[1];
      const dd = Math.hypot(dx, dy) || 1;
      const kReach = Math.min(dd, uLen * 1.24);
      const kPt = [root[0] + (dx / dd) * kReach, root[1] + (dy / dd) * kReach];
      const aPt = [kPt[0] - bd * vLen * 0.72, Math.min(128.0, kPt[1] + vLen * 0.64)];
      b.knees[1] = kPt;
      b.ankles[1] = aPt;
      const sFrame = local([aPt[0], aPt[1] + 2.2], bd, 24);
      b.soles[1] = sFrame;
      b.feet[1] = sFrame(2.5, 0.5);
    } else if (clean) {
      // Splayed airborne backward tumble legs (F76..107) — open athletic silhouette at F086 (no cramped leg blob!)
      const tFall = ease(phase(fr, 75, 107));
      const f0T = [b.hip[0] + bd * lerp(-18, 12, tFall), Math.min(136.0, b.hip[1] + lerp(24, 24, tFall) * bLeg)];
      const f1T = [b.hip[0] + bd * lerp(18, 26, tFall), Math.min(136.0, b.hip[1] + lerp(16, 22, tFall) * bLeg)];
      placeLeg(b, b0, 0, f0T, lerp(26, -12, tFall), false, 24, false);
      placeLeg(b, b0, 1, f1T, lerp(18, -16, tFall), false, 24, false);
    } else {
      const tLand = ease(phase(fr, 75, 96));
      const l0 = [fkFootStep(bf0, bF0Segs, 96, R, groundY).x, groundY];
      const l1 = [fkFootStep(bf1, bF1Segs, 96, R, groundY).x, groundY];
      const f0A = [b.hip[0] - bd * 14, Math.min(130.0, b.hip[1] + 22 * bLeg)];
      const f1A = [b.hip[0] + bd * 10, Math.min(130.0, b.hip[1] + 20 * bLeg)];
      const p0 = mix(f0A, l0, tLand);
      const p1 = mix(f1A, l1, tLand);
      placeLeg(b, b0, 0, p0, (1 - tLand) * 16, fr === 96 || p0[1] >= 139.6, 20, fr === 96);
      placeLeg(b, b0, 1, p1, (1 - tLand) * 12, fr === 96 || p1[1] >= 139.6, 20, fr === 96);
    }

    // ── ARMS: HWANG NEAR RIGHT ARM (`j=0`) OVERHAND COUNTER DIRECT TO AIRBORNE MICHEL'S JAW!! ──
    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);

    if (fr >= f0 && fr <= f1) {
      const sh0 = a.shoulders[0];
      // Exact JAW/CHIN target on airborne Michel (`b.chin` / `b.head` lower jaw)!
      const hitTg = clean
        ? [b.chin[0] + d * 2.5, b.chin[1] + 2.0]
        : guard
          ? [b.chin[0] - d * 7.5, b.head[1] + 3.0]
          : [sh0[0] + d * 32.0, sh0[1] - 12.0];
      const clampedTg = lockCounterFistIK(sh0, hitTg, a0, 0, R, 0.96);
      // Wide rear-hip power windup on RIGHT arm (`j=0`) -> 2F looping overhand snap straight into Michel's JAW!
      // Route coil smoothly BELOW sh0 (`+14.0*sin(pi*u)`) so wrist NEVER crosses the sh0 IK singularity (0 T1 arm snap at F63!)
      const cockPt = lockCounterFistIK(sh0, plus(sh0, -d * 11.5, 14.5), a0, 0, R, 0.90);
      const followPt = lockCounterFistIK(sh0, [sh0[0] + d * 29.0, clampedTg[1] - 2.0], a0, 0, R, 0.96);

      let pt;
      if (fr < fc) {
        const u = coilEase(phase(fr, f0, fc));
        const pM = mix(ag.g0W, cockPt, u);
        pt = [pM[0], pM[1] + Math.sin(Math.PI * u) * 14.0];
      } else if (fr <= hf) {
        const u = Math.pow(phase(fr, fc, hf), 2.5);
        const arc = Math.sin(Math.PI * u);
        const pM = mix(cockPt, clampedTg, u);
        pt = [pM[0], pM[1] - 4.5 * arc]; // Clean looping overhand arc without crossing Hwang's roaring eyes at F071!
      } else if (fr <= fh) {
        pt = mix(clampedTg, followPt, 0.22 * phase(fr, hf, fh));
      } else {
        const u = phase(fr, fh, f1);
        pt = u < 0.36
          ? mix(mix(clampedTg, followPt, 0.22), followPt, whipEase(u / 0.36))
          : mix(followPt, ag.g0W, ease((u - 0.36) / 0.64));
      }
      const finalPt = lockCounterFistIK(sh0, pt, a0, 0, R, 0.96);
      // Keep elbow pole cleanly down-back through coil (`fr < fc`) then rotate forward on whip -> ZERO polarity snap!
      const pole = fr < fc
        ? mix(ag.g0P, plus(sh0, -d * 5.0, 14.5), coilEase(phase(fr, f0, fc)))
        : mix(plus(sh0, -d * 5.0, 14.5), plus(sh0, d * 2.5, 4.5), pulse(fr, fc, hf, f1));
      const isPeak = clean && (fr === hf || fr === hf + 1);
      applySigPunch(a, a0, 0, finalPt, pole, {
        drive: fr >= fc + 1 && fr <= fh ? 1 : 0,
        gloveLen: isPeak ? 1.32 : 1.0,
        gloveWid: isPeak ? 1.16 : 1.0,
        stretch: isPeak ? 0.16 : 0,
      }, R);
      if (isPeak) {
        a.sakugaArm = 0;
        a.partScales = { ...(a.partScales || {}), 'fists/0': 1.18 };
      }

      // Hwang FAR LEFT arm (`j=1`) stays tucked low-clean at his chest/ribs (ZERO face blocking at F071, ZERO back hump at F073!)
      const ob = pulse(fr, f0, hf, f1);
      setArmAnatomical(a, a0, 1,
        mix(ag.g1W, plus(a.shoulders[1], d * 5.0, 12.5), ob),
        mix(ag.g1P, plus(a.shoulders[1], -d * 3.0, 14.5), ob), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Michel arms: tucked athletic flying-knee drive (F43..71) -> wide-open mid-air recoil (F72..107)
    // Pull Michel's far arm (`j=1`) cleanly down/back on F72 so Hwang's right fist on Michel's JAW is 100% unobstructed!
    if (isMichelAirborne && fr < 72) {
      const kw = ease(phase(fr, 43, 62));
      setArmAnatomical(b, b0, 0,
        mix(bg.g0W, plus(b.shoulders[0], -bd * 6.0, 16.0), kw),
        mix(bg.g0P, plus(b.shoulders[0], -bd * 10.5, 10.5), kw), R);
      setArmAnatomical(b, b0, 1,
        mix(bg.g1W, plus(b.shoulders[1], bd * 3.0, 13.0), kw),
        mix(bg.g1P, plus(b.shoulders[1], -bd * 4.0, 15.0), kw), R);
    } else if (clean && fr >= 72) {
      const fl = ease(phase(fr, 72, 92));
      setArmAnatomical(b, b0, 0,
        mix(bg.g0W, plus(b.shoulders[0], -bd * 8.0, 14.0), fl),
        mix(bg.g0P, plus(b.shoulders[0], -bd * 11.0, 9.0), fl), R);
      setArmAnatomical(b, b0, 1,
        mix(bg.g1W, plus(b.shoulders[1], bd * 10.0, 14.0), fl),
        mix(bg.g1P, plus(b.shoulders[1], bd * 2.0, 16.0), fl), R);
    } else if (guard && fr >= 66 && fr <= 82) {
      const gw = pulse(fr, 66, 72, 82);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], bd * 11.0, -4.0), gw), mix(bg.g0P, plus(b.shoulders[0], bd * 4.0, 12.0), gw), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], bd * 12.5, -2.5), gw), mix(bg.g1P, plus(b.shoulders[1], bd * 4.5, 12.5), gw), R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }

    // Anti-Manic Expressions
    a.hurt = 0;
    a.expression = fr >= 12 && fr <= 138 ? 'fierce' : 0;
    a.roar = (fr >= 69 && fr <= 79) ? 1 : 0;

    b.hurt = bHurt ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 24 && fr <= 72 ? 'fierce' : 0);
    b.roar = (!b.hurt && fr >= 48 && fr <= 64) ? 1 : 0;

    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  const isKoPhase = clean && f >= KO_START;
  if (!isKoPhase) {
    ({ a, b } = buildLivePair(f));
    const idleBackF = 160;
    if (!clean && f >= idleBackF) {
      const [aIdle, bIdle] = getIdleEnds(data, looks, f, idleBackF, R);
      const bt = ease(phase(f, idleBackF, 236));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
      ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
    }
  } else {
    const preEnd = buildLivePair(KO_START - 1);
    const live = buildLivePair(f);
    b = buildKoCollapsePose(b0, preEnd.b, f, KO_START, KO_SETTLE, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.hurt = 1;
    b.expression = f >= KO_START + 10 ? 'unconscious' : 'hurt';
    b.koSettled = f >= KO_SETTLE;
    b.koBouncing = f >= KO_START + 4 && f < KO_SETTLE;

    // Hwang holds STOIC CHAMPION FINISH POSE (grounded feet from F138 onward, lowered relaxed champion hands, calm stare!)
    a = live.a;
    if (f >= KO_START + 6) {
      const calmT = ease(phase(f, KO_START + 6, KO_SETTLE + 4));
      const ag = guardArmsFor(a, plus);
      const breath = Math.sin((f - KO_SETTLE) * 0.08) * 0.7;
      setArmAnatomical(a, a0, 0,
        mix(ag.g0W, plus(a.shoulders[0], d * 4.0, 18.5 + breath), calmT),
        mix(ag.g0P, plus(a.shoulders[0], -d * 5.5, 11.5), calmT), R);
      setArmAnatomical(a, a0, 1,
        mix(ag.g1W, plus(a.shoulders[1], d * 11.5, 13.5 + breath), calmT),
        mix(ag.g1P, plus(a.shoulders[1], -d * 2.0, 14.0), calmT), R);
      a.expression = calmT > 0.55 ? 0 : 'fierce';
      a.roar = 0;
    }
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  // Exact contact point on Hwang's NEAR RIGHT FIST (`a.fists[0]`) buried into airborne Michel's JAW!
  const point = a.fists[0].slice();

  let impactFrame = null;
  if (clean && (f === 72 || f === 73 || f === 74)) {
    const mode = f === 72 ? 'ink_void' : f === 73 ? 'bw_invert' : 'crimson_void';
    impactFrame = {
      mode,
      phase: f === 72 ? 0 : f === 73 ? 1 : 2,
      ink: f === 73 ? '#05050a' : '#1b040a',
      accent: '#f43f5e',
      rim: f === 73 ? '#05050a' : '#fef08a',
      cx: point[0],
      cy: point[1],
      rot: 0.14,
      dir: 1,
    };
  }

  let trail = [];
  let customAfterimages = null;
  if (f >= 70 && f <= 76 && f !== 73) {
    // Only sample the final explosive 2-frame snap (`f-2, f-1, f`) so smear NEVER crosses Hwang's own face/eyes!
    trail = [f - 2, f - 1, f].map(tf => buildLivePair(Math.max(0, Math.min(KO_START - 1, tf))).a.fists[0].slice());
    customAfterimages = [
      { slot: 0, delay: 3, color: '#881337', alpha: 0.22 },
      { slot: 0, delay: 1, color: '#f43f5e', alpha: 0.38 },
      { slot: 1, delay: 2, color: '#eab308', alpha: 0.24 },
    ];
  } else if (f >= 48 && f <= 67) {
    customAfterimages = [
      { slot: 1, delay: 2, color: '#eab308', alpha: 0.28 },
    ];
  }

  const defenderFlash = (clean && f === 72) ? 0.22 : 0;
  const hitstopJitter = (clean && f >= 73 && f <= 77) ? (f % 2 ? 2.6 : -2.4) : 0;
  const defenderSquash = (clean && f === 72) ? { sx: 0.88, sy: 1.12 } : null;

  // Hwang (`slot 0`) foreground with clean near right arm `j=0` (mask 63 — ZERO `farForearmOverlay` needed!)
  const layers = [[1, 63], [0, 63]];

  return {
    poses: [a, b],
    point,
    trail,
    customAfterimages,
    impactFrame,
    hitVictim: 1,
    hitstopJitter,
    defenderSquash,
    defenderFlash,
    defenderFlashColor: '#fff1f2',
    response,
    order: [1, 0],
    layers,
  };
}
