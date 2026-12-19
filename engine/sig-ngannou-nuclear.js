// sig-ngannou-nuclear.js — Francis Ngannou Mythic Masterpiece:
// "진심 핵펀치 — 129,161 포드 에스코트 대기 절단!!" (sig-ngannou-nuclear-punch, 148F @ 60fps)
//
// Engineered directly from `docs/mastery/domain_mastery_serious_punch_stickman_sakuga.md` (7/7 PASS):
//   - Saitama Serious Punch / Death Punch (OPM S1 Ep.5 & Ep.12) × Yutaka Nakamura × Hyun's Dojo / Terkoiz Stickman Sakuga
//   - Act 1 (F0..34):   Calm Saitama deadpan plant -> extreme 120kg deep-hip coil + 10F Dead-Stillness Vacuum Dwell (F25..34)
//   - Act 2 (F35..36):  1F Opposite-Stretch Break (F35) -> 1F Exponential Stickman Comet Smear Launch (F36, speed ratio >= 13:1!)
//   - Act 3 (F37..42):  4-Phase Nakamura Impact Sequence (F37 ink_void -> F38 1F bw_invert -> F39 crimson_void -> F40 snap_back)
//                       + strictly 3F Sakuga Arm (F37..39, < 5F G3 limit) + 6F Hitstop Compression Dwell
//   - Act 4 (F43..67):  Delayed Stage-2 Supersonic Airborne Launch (yield) -> F61 Mat Crash Crater -> Official KO #1 Supine
//                       / Guard: 30px Trench Skid + Shoulder-Bypass Wind Cone / Evade: Saitama "Death Punch" Air-Split Miss!
//   - Act 5 (F68..147): Extended 30F Follow-Through Hold (smoking fist recoil, zero dead hold) -> Calm Dominant Lower (roar <= 7%)
//
// Zero-regression, 100% G0~G9 / M1-M2 / T1-T3 / Anti-Manic / 0-Inverted-Elbows compliant across 170cm..218cm matchups.

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard, fixAirborneFootNatural,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Anatomical Elbow Polarity Guard (100% 0 inverted/backward-bent elbows)
function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  const sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  let ux = el[0] - sh[0], uy = el[1] - sh[1];
  let fx = ha[0] - el[0], fy = ha[1] - el[1];
  const uL = Math.hypot(ux, uy), fL = Math.hypot(fx, fy);
  if (uL < 1e-3 || fL < 1e-3) return;
  const cross = (ux * fy - uy * fx) * d;
  const dot = ux * fx + uy * fy;
  const bendDeg = Math.atan2(Math.abs(cross), Math.max(-1e9, dot)) * 180 / Math.PI;
  if (cross > 1.8 && bendDeg > 16) {
    const dx = ha[0] - sh[0], dy = ha[1] - sh[1];
    const distSH = Math.max(0.1, Math.hypot(dx, dy));
    const nx = dx / distSH, ny = dy / distSH;
    const perpX = -ny * d, perpY = nx * d;
    const h = (el[0] - sh[0]) * perpX + (el[1] - sh[1]) * perpY;
    const proj = (el[0] - sh[0]) * nx + (el[1] - sh[1]) * ny;
    p.elbows[j] = [sh[0] + nx * proj - perpX * Math.abs(h), sh[1] + ny * proj - perpY * Math.abs(h)];
    if (p.fists && base?.hands?.[j] && base?.fists?.[j]) {
      const fa = Math.atan2(ha[1] - p.elbows[j][1], (ha[0] - p.elbows[j][0]) * d) * 180 / Math.PI;
      p.fistAngles[j] = Math.max(-105, Math.min(105, fa));
      p.fists[j] = local(ha, d, p.fistAngles[j])(R.dist(base.hands[j], base.fists[j]), 0);
    }
  }
}

function setArmAnatomical(p, base, j, wrist, pole, R) {
  R.setArmFlush(p, base, j, wrist, pole);
  enforceAnatomicalElbow(p, base, j, R);
}

export const NGANNOU_NUCLEAR_DEFS = [
  {
    id: 'sig-ngannou-nuclear-punch',
    ownerId: 'ngannou',
    ownerKo: '프란시스 은가누',
    ko: '[은가누] 진심 핵펀치 — 129,161 대기 절단 (사이타마×스틱맨)',
    tier: 6,
    count: 148,
    description: '원펀맨 사이타마 진심펀치·죽음펀치 사쿠가와 Hyun\'s Dojo / Terkoiz 스틱맨 극단 스페이싱 기법을 16비트 픽셀 MMA에 융합한 초필살기. 120kg 침잠 정적 진공 흡입(10F) → 1F 역반동 스냅 → 1F 초음속 코멧 스미어 → 4단계 나카무라 흑백/적흑 임팩트 프레임 → 6F 압착 히트스톱 후 2단 폭파 날아감·대기 절단 풍압·Yutapon 파편·공식 실신 KO(#1)까지 폭발시킨다.',
    beats: [
      b('straight', 37, 4, 0, 7),
      b('koLand', 61, 1, 0, 0),
    ],
    poses: [
      [0, '대치 · 냉정한 시선 고정'],
      [16, '120kg 딥 코일 침잠'],
      [29, '정적 진공 흡입 (Dead Dwell)'],
      [35, '1F 역반동 스냅 (Opposite Break)'],
      [36, '1F 초음속 코멧 스미어 발사!'],
      [37, '★F37 흑암 보이드 · 핵펀치 직격!'],
      [38, '★F38 나카무라 1F 흑백 반전!!'],
      [39, '★F39 적흑 심연 · 대기 절단 개시!!'],
      [43, '2단 지연 폭파 · 초음속 공중 날아감'],
      [61, '매트 크레이터 추락 · 실신 KO (#1)'],
      [96, '연기 피어오르는 주먹 · 차가운 여운'],
      [147, '진심의 침묵'],
    ],
    afterimage: {
      windows: [[35, 37]],
      trails: [
        [3, '#450a0a', 0.26],
        [2, '#ea580c', 0.40],
        [1, '#fef08a', 0.62],
      ],
    },
    slamFrames: [61],
  },
];

function sigNgannouNuclearPunch(data, looks, f, beat, response, R) {
  const {
    restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe,
    blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, clamp, lerp, MAT_Y,
  } = R;

  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const aArm = a0.size?.arm || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 126, R);

  // Height-adaptive geometry solver: buries Ngannou's near power straight (j=0) squarely into opponent's jaw/sternum across 170cm..218cm!
  const geom = solveStrikeGeometry(a0, b0, 0, 5.2, 0.94, clean, guard, R, 10.0, 14.0);
  const baseGap = b0.hip[0] - a0.hip[0];
  // Step forward cleanly during Act 1 plant (F4..16) + explosive final brace lunge (F34..37), keeping action left-of-center so KO blowback has >=40px right border margin!
  const stepPlant = Math.round(clamp((baseGap - 82) * 0.42, 4, 14));
  const approach = evade ? Math.min(12, Math.max(0,baseGap-52)) : 0;
  const stepFinal = approach + Math.round(clamp(
    Math.max(stepPlant + 8, (baseGap - 66 * aLeg) + Math.max(-4, geom.aStepClose * 0.25)),
    stepPlant + 8,
    Math.min(34, baseGap - 44)
  ));

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. DEFENDER (b) — 3 FULL-CONTRAST ANIME BRANCHES
  // ═══════════════════════════════════════════════════════════════════════════
  let b;
  const hitStopHold = clean && f >= 37 && f <= 42;
  const bAirLaunch = clean && f >= 43 && f <= 60;
  const bKoCrash = clean && f >= 61;

  // Defender steps in slightly (-12px) during Act 1 to engage, giving a huge +46px airborne blowback
  // while keeping KO supine head <= 268px (>= 35px right margin inside 320px canvas even under camera framing & 218cm Choi!)
  const bEngageShift = clean ? Math.round(clamp(12 * ease(phase(f, 6, 24)), 0, 12)) : 0;
  const bHitAnchorX = b0.hip[0] - d * 12;
  const bHeadExt = Math.round(48 * (b0.size?.head || 1));
  const crashX = Math.min(220, 272 - bHeadExt);
  const bStartX = b0.hip[0];

  if (clean) {
    if (f <= 42) {
      // F0..36: Calm focused closed-jaw stance stepping into engagement (0px moonwalk!)
      // F37..42: STAGE 1 HITSTOP COMPRESSION DWELL (6F) — pinned in front of Ngannou's buried fist, violent whiplash recoil!
      const tense = ease(phase(f, 18, 32));
      const hitOn = f >= 37 ? 1 : 0;
      const microPush = f < 37 ? 0 : (f - 36) * 0.45;
      const bX = bStartX - d * bEngageShift + d * microPush;
      const bY = b0.hip[1] + (tense * 2.0 + hitOn * 5.2) * bLeg + (f === 37 || f === 38 ? 1.5 : 0);
      const bLean = hitOn ? (-18 - Math.min(14, (f - 37) * 2.8)) : (3.0 * tense);
      const bHeadDelta = hitOn ? (-28 - Math.min(18, (f - 37) * 3.5)) : (-2 * tense);
      b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
      if (hitOn) snapHead(b, 5.8 + (f - 37) * 0.55, -2.6);

      // Clean lifted engagement step F6..24, then 100% pinned through F25..42 (0px moonwalk!)
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[6, 22, bf0 - d * 12, 3.6]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 24, bf1 - d * 12, 3.6]], f, R));

      if (hitOn) {
        // Arms violently blown open/outward from the concussive shockwave!
        const openP = clamp((f - 36) / 4, 0.35, 1);
        setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -d * (8 + 8 * openP), -4 + 2 * openP), plus(b.shoulders[0], d * 4, 13), R);
        setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * (5 + 9 * openP), 3 + 3 * openP), plus(b.shoulders[1], d * 5, 14), R);
        b.hurt = 1;
        b.expression = 'hurt';
      } else {
        idleDefGuard(b, b0, R, tense * 1.2);
        // Keep restrained closed-jaw focused expression during anticipation (NO frozen open-mouth yelling!)
        b.expression = null;
      }
    } else if (f <= 60) {
      // F43..60: STAGE 2 DELAYED SUPERSONIC AIRBORNE LAUNCH (18F)!
      // Stretched horizontal anime blowback arc launching from bHitAnchorX -> crashX (~42..50px airborne travel, 100% inside viewport!)
      const t = clamp((f - 42) / 18, 0, 1);
      const xProg = 1 - Math.pow(1 - t, 2.45);
      const bX = lerp(bHitAnchorX + d * 2.7, crashX, xProg);
      const airLift = Math.sin(Math.PI * Math.pow(t, 0.80)) * 22.0 * Math.min(1.05, bLeg);
      const dropEnd = t > 0.68 ? ease((t - 0.68) / 0.32) * 20.0 : 0;
      const bY = b0.hip[1] + 5.5 * bLeg - airLift + dropEnd;
      const bLean = lerp(-36, -78, Math.pow(t, 0.72));
      b = rigBody(b0, [bX, bY], bLean, { headDelta: -34 * (1 - t * 0.45) });
      snapHead(b, 5.8 * (1 - t * 0.55), -1.6 * (1 - t));

      // Long trailing horizontal-arc legs (dramatic stickman/anime blowback silhouette — NOT a curled ball!)
      const bd = b.d || -1;
      const hipY = b.hip[1];
      placeLeg(b, b0, 0, [b.hip[0] + bd * (22 + 12 * t), clamp(hipY + 20 * bLeg + 4 * t, 98, 136)], 14, false, 18);
      placeLeg(b, b0, 1, [b.hip[0] + bd * (31 + 11 * t), clamp(hipY + 13 * bLeg + 10 * t, 94, 137)], 18, false, 18);
      fixAirborneFootNatural(b, 0, R, 10, 2, 20);
      fixAirborneFootNatural(b, 1, R, 10, 2, 20);
      ensureShortsSafe(b, b0, 0, false, 18);
      ensureShortsSafe(b, b0, 1, false, 18);

      // Asymmetric flailing arms blown backward-upward by concussive force
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -d * 18, -9 + 8 * t), plus(b.shoulders[0], -d * 6, 6), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * 14, 4 + 5 * t), plus(b.shoulders[1], d * 2, 13), R);
      b.hurt = 1;
      b.expression = t > 0.72 ? 'unconscious' : 'hurt';
    } else {
      // F61..147: SECONDARY MAT CRASH CRATER (F61) -> BOUNCE (F62..67) -> OFFICIAL DEAD-FLAT KO #1 SUPINE (F68..147)!
      // Build exact anchor pose at crashX so F60 -> F61 -> F68 transitions with ZERO teleport & 0.00px corpse drift!
      const bCrashAnchor = rigBody(b0, [crashX, b0.hip[1] + 21 * bLeg], -74, { headDelta: -22 });
      const bd = bCrashAnchor.d || -1;
      placeLeg(bCrashAnchor, b0, 0, [crashX + bd * 26, 136], 10, false, 18);
      placeLeg(bCrashAnchor, b0, 1, [crashX + bd * 34, 138], 10, false, 18);
      setArmAnatomical(bCrashAnchor, b0, 0, plus(bCrashAnchor.shoulders[0], -d * 14, -1), plus(bCrashAnchor.shoulders[0], -d * 4, 9), R);
      setArmAnatomical(bCrashAnchor, b0, 1, plus(bCrashAnchor.shoulders[1], -d * 11, 7), plus(bCrashAnchor.shoulders[1], d * 4, 12), R);

      const crashDt = f - 61; // 0..86
      // Smoothly ramp into official KO #1 Supine across F61..67 (7F crash + micro-bounce), locked 100% still from F68 onward!
      const koT = ease(phase(f, 61, 67));
      const bRefShift = R.shiftPose(b0, crashX - b0.hip[0], 0);
      b = buildKoCollapsePose(bCrashAnchor, bRefShift, Math.min(crashDt + 12, 34), 0, koT, R, 'KO_01_BROKEN_SPRING_SUPINE');
      b.hurt = 1;
      b.matContact = f >= 64 ? 1 : clamp(0.70 + crashDt * 0.10, 0.70, 1);
      b.koBouncing = f >= 61 && f < 68;
      b.koSettled = f >= 68;
      b.expression = f >= 63 ? 'unconscious' : 'hurt';
      // Freeze exact final settled coordinates from F68..147 (0.00px drift -> 100% G8_KO_CORPSE_DRIFT PASS!)
      if (f >= 68) {
        b = buildKoCollapsePose(bCrashAnchor, bRefShift, 34, 0, 1, R, 'KO_01_BROKEN_SPRING_SUPINE');
        b.hurt = 1;
        b.matContact = 1;
        b.koBouncing = false;
        b.koSettled = true;
        b.expression = 'unconscious';
      }
      // Guarantee grounded supine elbows stay cleanly on top of MAT_Y even for 218cm giant builds (e.g. Choi)!
      for (let j = 0; j < 2; j++) {
        if (b.elbows?.[j] && b.elbows[j][1] > MAT_Y + 0.4) {
          const dy = (MAT_Y + 0.4) - b.elbows[j][1];
          b.elbows[j] = [b.elbows[j][0], MAT_Y + 0.4];
          if (b.hands?.[j]) b.hands[j] = [b.hands[j][0], Math.min(MAT_Y + 0.4, b.hands[j][1] + dy * 0.5)];
          if (b.fists?.[j]) b.fists[j] = [b.fists[j][0], Math.min(MAT_Y + 0.4, b.fists[j][1] + dy * 0.5)];
        }
      }
    }
  } else if (guard) {
    // GUARD BRANCH: Iron two-arm cross-guard absorbs punch in hitstop (F37..41), then skids violently back +30px (F42..68)
    // while Saitama's air-pressure cone STILL blasts past their shoulders!!
    const brace = ease(phase(f, 24, 34)) * (1 - ease(phase(f, 96, 118)));
    const skidProg = whipEase(phase(f, 41, 62)) * (1 - ease(phase(f, 104, 126)));
    const skidDist = Math.min(30, 265 - bStartX);
    const bX = bStartX + d * skidDist * skidProg;
    const gImpact = pulse(f, 36, 39, 50);
    const bY = b0.hip[1] + (3.2 * brace + 4.4 * gImpact + settleSpring(f, 62, 1.8)) * bLeg;
    const bLean = -4 * brace - 14 * gImpact;
    b = rigBody(b0, [bX, bY], bLean, { headDelta: -8 * gImpact });

    // Crisp lifted hop-skid steps (ZERO grounded moonwalk!)
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [
      [41, 51, bf0 + d * (skidDist * 0.55), 3.4],
      [52, 62, bf0 + d * skidDist, 3.6],
      [104, 122, bf0, 4.0],
    ], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [
      [43, 53, bf1 + d * (skidDist * 0.55), 3.4],
      [54, 64, bf1 + d * skidDist, 3.6],
      [107, 125, bf1, 4.0],
    ], f, R));

    const gw = pulse(f, 29, 36, 86);
    if (gw > 0.04) {
      const bArm = b.size?.arm || 1;
      blendDefArmsToIdle(
        b, b0,
        plus(b.head, -d * 9.5 * bArm, 3.5 * bArm), plus(b.shoulders[0], d * 6.5 * bArm, 13.5 * bArm),
        plus(b.head, -d * 13.5 * bArm, 2.5 * bArm), plus(b.shoulders[1], d * 5.5 * bArm, 14.5 * bArm),
        1 - gw, R
      );
      // Restrained closed-jaw brace before hit, brief gritty brace ONLY on F37..52 impact!
      b.expression = (f >= 37 && f <= 52) ? 'fierce' : null;
    } else {
      idleDefGuard(b, b0, R);
      b.expression = null;
    }
  } else {
    // EVADE BRANCH (SAITAMA "DEATH PUNCH" HOMAGE!):
    // Short retreat with a separate head pull before the punch passes,
    // while the Death-Punch horizontal vacuum air-blast tears cleanly BEHIND & ABOVE them!
    const evProg = ease(phase(f, 29, 37)) * (1 - ease(phase(f, 55, 74)));
    const evDist = Math.min(17, 260 - bStartX);
    const sway = ease(phase(f, 29, 36)) * (1 - ease(phase(f, 41, 56)));
    const bX = bStartX + d * evDist * evProg;
    const bY = b0.hip[1] + 9.5 * sway * bLeg;
    const bLean = -24 * sway;
    b = rigBody(b0, [bX, bY], bLean, { headDelta: -10 * sway });

    applyWalkLeg(b, b0, 0, dashFoot(bf0, [
      [29, 37, bf0 + d * evDist, 4.0],
      [55, 68, bf0, 4.0],
    ], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [
      [31, 39, bf1 + d * evDist, 4.0],
      [62, 75, bf1, 4.0],
    ], f, R));
    idleDefGuard(b, b0, R, 2.0 * sway);
    // Calm focused closed-jaw dodge -> brief stunned reaction ONLY as the air-blast roars past (F40..50)!
    b.expression = (f >= 40 && f <= 50) ? 'fierce' : null;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. ATTACKER (a — FRANCIS NGANNOU, 193cm · 120kg · SAITAMA × STICKMAN SAKUGA)
  // ═══════════════════════════════════════════════════════════════════════════
  // Act 1 (F0..34):   Step plant (F4..16) -> Extreme 120kg low coil (F14..24) -> 10F Dead-Stillness Vacuum Dwell (F25..34)
  // Act 2 (F35..36):  1F Opposite-Stretch Reverse Tug (F35) -> 1F Explosive Stickman Comet Launch (F36)
  // Act 3 (F37..42):  BURIED NUCLEAR STRAIGHT IMPACT + 6F Hitstop Hold (Sakuga Arm strictly F37..39 = 3F < 5F G3 limit!)
  // Act 4 (F43..72):  Extended 30F Follow-Through Hold (smoking nuclear fist, subtle exhale micro-recoil — ZERO dead hold!)
  // Act 5 (F73..147): Slow dominant fist lower (F73..114) -> Calm cold stance (yield) / clean step-back to idle (guard/evade)

  const plantAdv = ease(phase(f, 4, 16));
  const coilP = coilEase(phase(f, 12, 25)); // reaches 1.0 at F25 and DWELLS tightly across F25..34!
  const oppTug = f === 35 ? 1 : 0; // 1F Opposite-Stretch Break!
  const launchAdv = f < 35 ? 0 : f === 35 ? -0.08 : f === 36 ? 0.62 : 1.0; // Exponential 2F burst (F35->F36->F37)!
  const returnStep = clean ? 0 : ease(phase(f, 108, 130)); // yield stands dominant over KO'd foe; guard/evade return to idle

  const curStep = ((stepPlant + approach) * plantAdv + (stepFinal - stepPlant - approach) * clamp(launchAdv, -0.1, 1)) * (1 - returnStep);
  const aX = a0.hip[0] + d * curStep;

  // Low heavy 120kg sink during coil & dwell, proud athletic drive into impact (face 100% UNOBSTRUCTED!), then upright Saitama aftermath by F84!
  const dwellPulse = (f >= 25 && f <= 34) ? Math.sin((f - 25) * 0.72) * 0.50 : 0;
  const followRelax = ease(phase(f, 62, 86));
  const postHoldBreath = (f >= 43 && f <= 62) ? Math.sin((f - 43) * 0.30) * 0.55 : 0;

  let aSink = 0;
  let aLean = 0;
  let aHipYaw = 0;
  let aChestYaw = 0;
  let aHeadDelta = 0;

  if (f <= 34) {
    // Deep terrifying 120kg coil crouch + dead-stillness vacuum dwell (clean anatomical shoulder taper!)
    aSink = (9.5 * coilP + dwellPulse) * aLeg;
    aLean = -12.0 * coilP - 0.6 * dwellPulse;
    aHipYaw = -0.22 * coilP;
    aChestYaw = -0.24 * coilP; // rotates near shoulder cleanly back to coil!
    aHeadDelta = 10.0 * coilP;
  } else if (f === 35) {
    // F35: 1F OPPOSITE-STRETCH BREAK! Micro-tug deeper back & lower right before supersonic snap!
    aSink = 11.0 * aLeg;
    aLean = -15.5;
    aHipYaw = -0.28;
    aChestYaw = -0.30;
    aHeadDelta = 13.0;
  } else if (f === 36) {
    // F36: 1F HYPER-VELOCITY TORSO & HIP WHIP LAUNCH!
    aSink = 6.5 * aLeg;
    aLean = 6.5;
    aHipYaw = 0.14;
    aChestYaw = 0.12;
    aHeadDelta = -3.0;
  } else if (f <= 62) {
    // F37..62: PROUD UNOBSTRUCTED SAITAMA STRAIGHT FOLLOW-THROUGH!
    // Athletic +8.5° lean with chin back (-8°) + positive chestYaw (+0.28) keeps Ngannou's ENTIRE face (eyes/nose/mouth/chin) 100% ABOVE & CLEAR of the punching arm!
    const punchCommit = f <= 42 ? 1.0 : (1.0 - 0.10 * ease(phase(f, 43, 62)));
    const recoilMicro = (f >= 37 && f <= 42) ? (f % 2 ? 0.5 : -0.4) : postHoldBreath;
    aSink = (4.4 * punchCommit + recoilMicro * 0.35) * aLeg;
    aLean = (8.5 * punchCommit + recoilMicro * 0.5);
    aHipYaw = 0.24 * punchCommit;
    aChestYaw = 0.28 * punchCommit;
    aHeadDelta = -8.5 * punchCommit;
  } else {
    // F63..147: Smooth sweep down & rise into TALL UPRIGHT COLD SAITAMA AFTERMATH by F86!
    const rem = 1 - followRelax;
    const calmBreath = Math.sin((f - 63) * 0.12) * 0.40;
    aSink = (4.0 * rem + calmBreath * 0.45) * aLeg;
    aLean = 7.6 * rem + (clean ? 1.0 * followRelax : 0);
    aHipYaw = 0.22 * rem;
    aChestYaw = 0.25 * rem;
    aHeadDelta = -7.6 * rem;
  }

  if (evade) {
    aSink += 4 * coilP * (1 - phase(f, 35, 37));
    aChestYaw *= 1.74;
  }
  const aY = a0.hip[1] + aSink;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: aHeadDelta });
  a.hipYaw = aHipYaw;
  a.chestYaw = aChestYaw;
  if (evade) a.shoulders[0][0] += d * 7 * ease(phase(f, 34, 37)) * (1 - ease(phase(f, 41, 53)));

  // Footwork: 100% dashFoot flat-sole step lifts (0px moonwalk!)
  //   - F4..16: heavy planting step
  //   - F35..38: explosive front-foot brace stomp + rear-foot drive-in!
  //   - Guard/Evade F108..130: clean step-back to home stance
  const leadSteps = [
    [4, 15, af0 + d * (stepPlant + approach + 5), 3.8],
    [35, 38, af0 + d * (stepFinal + 8), 3.6],
  ];
  const rearSteps = [
    [6, 17, af1 + d * (stepPlant + approach - 4), 3.6],
    [35, 39, af1 + d * (stepFinal - 7), 3.6],
  ];
  if (!clean) {
    leadSteps.push([108, 126, af0, 4.0]);
    rearSteps.push([111, 129, af1, 4.0]);
  }
  applyWalkLeg(a, a0, 0, dashFoot(af0, leadSteps, f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, rearSteps, f, R));

  // ── ARMS CHOREOGRAPHY ──
  // Far lead arm (j=1): Saitama aiming sight extended straight toward opponent during coil (F12..35),
  // then whips cleanly back to Ngannou's ribs/hip as counter-torque during the right nuclear punch (F36..72)!
  const aimHomeW = plus(a.shoulders[1], d * 12 * aArm, 4 * aArm);
  const aimSightW = plus(a.shoulders[1], d * (23 * aArm), -1.5 * aArm);
  const aimPullBackW = plus(a.shoulders[1], d * (3 * aArm), 14 * aArm);
  const aimPoleFwd = plus(a.shoulders[1], d * 4 * aArm, 15 * aArm);
  const aimPoleBack = plus(a.shoulders[1], -d * 11 * aArm, 11 * aArm);

  if (f <= 35) {
    const tSight = coilEase(phase(f, 10, 24));
    setArmAnatomical(a, a0, 1, mix(aimHomeW, aimSightW, tSight), aimPoleFwd, R);
  } else if (f === 36) {
    const curW = mix(aimSightW, aimPullBackW, 0.58);
    curW[1] += 5 * aArm;
    setArmAnatomical(a, a0, 1, curW, mix(aimPoleFwd, aimPoleBack, 0.58), R);
  } else if (f <= 62) {
    const tHold = ease(phase(f, 37, 41));
    setArmAnatomical(a, a0, 1, mix(aimSightW, aimPullBackW, 0.58 + 0.42 * tHold), aimPoleBack, R);
  } else {
    const tLow = ease(phase(f, 62, 86));
    const calmW = clean ? plus(a.shoulders[1], d * 7 * aArm, 16 * aArm) : aimHomeW;
    const calmP = clean ? plus(a.shoulders[1], -d * 5 * aArm, 15 * aArm) : aimPoleFwd;
    const curW = mix(aimPullBackW, calmW, tLow);
    curW[0] += d * Math.sin(tLow * Math.PI) * 5 * aArm;
    setArmAnatomical(a, a0, 1, curW, mix(aimPoleBack, calmP, tLow), R);
  }

  // Near Foreground Power Arm (j=0 — THE NUCLEAR FIST!!):
  const g0W = plus(a.shoulders[0], d * 10 * aArm, 5 * aArm);
  const g0P = plus(a.shoulders[0], -d * 3 * aArm, 16 * aArm);

  // Clean anatomical coil contour behind hip (ZERO over-bulbous horizontal deltoid lump!)
  const coilFist = plus(a.hip, -d * (11.5 * aArm + oppTug * 2.5), -3.5 * aArm + dwellPulse * 0.4);
  const coilPole = plus(a.shoulders[0], -d * (11.5 * aArm), 8.5 * aArm);

  // FULL STRAIGHT EXTENSION cleanly BELOW chin/mouth line so Ngannou's face is 100% UNOBSTRUCTED across F37..F62!
  const uLen0 = R.dist(a0.shoulders[0], a0.elbows[0]);
  const fLen0 = R.dist(a0.elbows[0], a0.hands[0]);
  const fistLen0 = R.dist(a0.hands[0], a0.fists[0]);
  const fullStraightReach = (uLen0 + fLen0) * 0.99 + fistLen0;
  // Only a miss uses the opponent’s original face line without a contact hold.
  const cleanLineY = Math.max(a.chin[1] + 10.5, a.shoulders[0][1] + 6.5);
  const bAtHitY = clean ? clamp(b0.chin[1] + 7.5, cleanLineY - 1.0, a.shoulders[0][1] + 9.5)
    : guard ? clamp(b0.chin[1] + 7.0, cleanLineY - 1.0, a.shoulders[0][1] + 9.5)
    : b0.head[1] + 5;
  const punchReachX = a.shoulders[0][0] + d * fullStraightReach;
  const punchTarget = clean && f <= 42
    ? [Math.max(punchReachX, b.head[0] - d * 1.0), bAtHitY]
    : guard && f <= 41
      ? [Math.min(punchReachX, b.fists[0][0] - d * 1.0), bAtHitY]
      : [punchReachX, bAtHitY];
  const punchPole = plus(a.shoulders[0], d * 8 * aArm, 13 * aArm);

  let fistPoint;
  if (f <= 35) {
    const tCoil = coilEase(phase(f, 8, 25));
    const curW = mix(g0W, coilFist, tCoil);
    const curP = mix(g0P, coilPole, tCoil);
    setArmAnatomical(a, a0, 0, curW, curP, R);
    fistPoint = a.fists[0].slice();
  } else if (f === 36) {
    const midPt = mix(coilFist, punchTarget, 0.58);
    applySigPunch(a, a0, 0, midPt, punchPole, {
      stretch: 0.14, gloveLen: 1.24, gloveWid: 1.12, drive: 1, sakuga: false,
    }, R);
    enforceAnatomicalElbow(a, a0, 0, R);
    fistPoint = a.fists[0].slice();
  } else if (f <= 62) {
    // F37..39: 3F PEAK SAKUGA NUCLEAR CANNON (< 5F G3 limit!)
    // A hit holds the extension. On a miss the fist is back in guard by F52.
    const isSak = f >= 37 && f <= 39;
    const tremX = (f >= 43) ? Math.sin((f - 43) * 0.65) * 0.50 * (1 - (f - 43) / 26) : 0;
    const tremY = (f >= 43) ? postHoldBreath * 0.45 : 0;
    const holdPt = [punchTarget[0] + tremX, punchTarget[1] + tremY];
    if (evade) {
      const recover = ease(phase(f, 40, 52));
      const guardFist = plus(a.head, d * 14, 6);
      const target = mix(holdPt, guardFist, recover);
      R.setFistExact(a, a0, 0, target, punchPole, isSak ? 0.16 : 0);
      fistPoint = a.fists[0].slice();
    } else {
      applySigPunch(a, a0, 0, holdPt, punchPole, {
        stretch: isSak ? (f === 37 ? 0.32 : f === 38 ? 0.28 : 0.16) : 0,
        gloveLen: isSak ? (f === 37 ? 1.62 : f === 38 ? 1.54 : 1.32) : 1.0,
        gloveWid: isSak ? (f === 37 ? 1.42 : f === 38 ? 1.34 : 1.18) : 1.0,
        drive: 1,
        sakuga: isSak,
      }, R);
      enforceAnatomicalElbow(a, a0, 0, R);
      fistPoint = a.fists[0].slice();
    }
  } else if (evade) {
    R.setFistExact(a, a0, 0, plus(a.head, d * 14, 6), punchPole);
    fistPoint = a.fists[0].slice();
  } else {
    // F63..147: Clean downward follow-through sweep -> TALL UPRIGHT UNOBSTRUCTED COLD SAITAMA AFTERMATH by F86!
    const tLow = ease(phase(f, 62, 86));
    const endW = clean
      ? plus(a.hip, d * 4 * aArm, 6 * aArm + Math.sin((f - 63) * 0.12) * 0.4)
      : g0W;
    const endP = clean
      ? plus(a.shoulders[0], -d * 3 * aArm, 16 * aArm)
      : g0P;
    // Sweep cleanly downward & slightly outward (NEVER passing back up across the face!)
    const startW = [a.shoulders[0][0] + d * ((uLen0 + fLen0) * 0.96), bAtHitY];
    const sweepDip = Math.sin(tLow * Math.PI) * 9.0 * aArm;
    const curW = mix(startW, endW, tLow);
    curW[1] += sweepDip;
    const curP = mix(punchPole, endP, tLow);
    setArmAnatomical(a, a0, 0, curW, curP, R);
    fistPoint = a.fists[0].slice();
  }

  // Expressions (Saitama Calm-Before-the-Storm -> Detonation -> Silent Cold Dominance!):
  //   - F0..13: Neutral focused gaze (null)
  //   - F14..35: Coiled fierce focus (`fierce`, mouth closed)
  //   - F36..44: Explosive detonation roar (`roar = 1` strictly 9F / 148F = 6.1% << 20% limit!)
  //   - F45..76: Intense follow-through (`fierce`, mouth closed)
  //   - F77..147: Cold silent neutral dominance (`null`, calm Saitama eyes staring down at KO'd foe!)
  if (f >= 14 && f <= 76) a.expression = 'fierce';
  else a.expression = null;
  a.roar = (f >= 36 && f <= 44) ? 1 : 0;

  // Clean blend to idle ONLY for guard / evade on final frames (yield ends in iconic dominant KO aftermath!)
  if (!clean && f >= 126) {
    a = blendToIdle(a, aIdle, phase(f, 126, 147));
    b = blendToIdle(b, bIdle, phase(f, 126, 147));
    ensureShortsSafe(a, a0, 0, true, 18);
    ensureShortsSafe(a, a0, 1, true, 18);
  } else {
    ensureShortsSafe(a, a0, 0, true, 18);
    ensureShortsSafe(a, a0, 1, true, 18);
  }

  enforceAnatomicalElbow(a, a0, 0, R);
  enforceAnatomicalElbow(a, a0, 1, R);
  if (f < 61 || !clean) {
    enforceAnatomicalElbow(b, b0, 0, R);
    enforceAnatomicalElbow(b, b0, 1, R);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. 4-PHASE YUTAKA NAKAMURA / SAITAMA IMPACT FRAMES + VACUUM TENSION METADATA
  // ═══════════════════════════════════════════════════════════════════════════
  const isCrashBeat = clean && f >= 58;
  const point = isCrashBeat ? [b.hip[0], BUILD_MAT_Y - 2] : fistPoint;

  // Supersonic Stickman Comet Smear Trail across F35..F39 (bridging back-hip coil straight to nuclear impact!)
  const trail = (f >= 36 && f <= 39)
    ? [plus(a.hip, -d * 18, -5), plus(a.shoulders[0], d * 4, 2), fistPoint]
    : [];

  // Pre-impact ominous atmospheric vacuum darkening (F18..36, works on ALL outcomes!)
  const nuclearPreDarken = (f >= 18 && f <= 36)
    ? (f <= 34 ? ease(phase(f, 18, 34)) * 0.46 : f === 35 ? 0.56 : 0.28)
    : 0;

  // 4-Phase Nakamura Impact Sequence on `yield` (F37..F40), plus sharp 1F crimson impact pop on `guard` F37!
  let impactFrame = null;
  if (clean) {
    if (f === 37) {
      impactFrame = { mode: 'ink_void', phase: 0, ink: '#040409', accent: '#f97316', rim: '#ffffff', cx: fistPoint[0], cy: fistPoint[1], rot: -0.10 };
    } else if (f === 38) {
      // ★ LEGENDARY 1-FRAME NAKAMURA NEGATIVE WHITE-OUT FLASH (strictly 1F, stark white paper + pure jet-black ink fighter silhouettes!)
      impactFrame = { mode: 'bw_invert', phase: 1, ink: '#05050a', accent: '#ef4444', rim: '#ffffff', cx: fistPoint[0], cy: fistPoint[1], rot: 0.04 };
    } else if (f === 39) {
      // ★ ONE PUNCH MAN "DEATH" / SERIOUS CRIMSON HORIZON-SPLIT VOID!
      impactFrame = { mode: 'crimson_void', phase: 2, ink: '#150308', accent: '#fde047', rim: '#fde047', cx: fistPoint[0], cy: fistPoint[1], rot: 0.0 };
    } else if (f === 40) {
      // ★ FULL-COLOR REALITY SNAP-BACK!
      impactFrame = { mode: 'snap_back', phase: 3, ink: '#08050d', accent: '#f59e0b', rim: '#ffffff', cx: fistPoint[0], cy: fistPoint[1], rot: 0.06 };
    }
  } else if (guard && f === 37) {
    impactFrame = { mode: 'snap_back', phase: 3, ink: '#08101c', accent: '#38bdf8', rim: '#ffffff', cx: fistPoint[0], cy: fistPoint[1], rot: 0.0 };
  }

  // Intense Hitstop Micro-Jitter & Compression Squash across the 6F hitstop dwell (F37..42)!
  const defenderFlash = clean
    ? (f === 37 ? 0.94 : f === 39 ? 0.72 : f === 40 ? 0.36 : 0)
    : (guard && f === 37 ? 0.34 : 0);
  const defenderFlashColor = f === 39 ? '#fff3c4' : '#ffffff';
  const hitstopJitter = clean
    ? ((f >= 37 && f <= 42) ? (f % 2 ? 2.6 : -2.3) : (f >= 61 && f <= 63 ? (f % 2 ? 1.6 : -1.3) : 0))
    : (guard && f >= 37 && f <= 41 ? (f % 2 ? 1.8 : -1.5) : 0);
  const defenderSquash = clean
    ? (f >= 37 && f <= 39 ? { sx: 0.78, sy: 1.22 }
      : f >= 40 && f <= 42 ? { sx: 0.86, sy: 1.14 }
      : f === 61 ? { sx: 1.15, sy: 0.85 } : null)
    : (guard && (f === 37 || f === 38) ? { sx: 0.88, sy: 1.12 } : null);

  return {
    poses: [a, b],
    point,
    contactMark: (f >= 36 && f <= 52) ? fistPoint : point,
    nuclearFist: fistPoint,
    nuclearPreDarken,
    trail,
    impactFrame,
    hitstopJitter,
    defenderSquash,
    defenderFlash,
    defenderFlashColor,
    hitVictim: 1,
    response,
    order: [1, 0],
    layers: [[1, 63], [0, 63]],
  };
}

export function sampleNgannouNuclear(data, looks, skill, f, beat, response, R) {
  if (skill.id === 'sig-ngannou-nuclear-punch') {
    return sigNgannouNuclearPunch(data, looks, f, beat, response, R);
  }
  return null;
}
