// duel-asp-gane-overdrive.js — 8.60-Second (516F @ 60fps) Anime × Stickman Overdrive Special Pattern:
// Tom Aspinall (196cm · 114.3kg · Electric Cyan Blitz) vs Ciryl "Bon Gamin" Gane (193cm · 112kg · Crimson-Gold Muay Thai)
//
// Engineered directly from `docs/mastery/domain_mastery_stickman_rapid_exchange_choreography.md` (7/7 PASS):
//   - ACT 1 (F0..74)   : High-tension opener -> Aspinall Cyan Flash-Step 1-2 Blitz (F24 parry, F38 Gane Matrix slip!)
//                        -> Gane slip-momentum counter check hook (F50) + Muay Thai liver roundhouse (F66)!
//   - ACT 2 (F75..174) : 7-Hit Staccato Stickman Parry-Counter Flurry (12~16F cadence!):
//                        F84 Asp body -> F96 Gane 81" sniper jab -> F108 Asp overhand -> F120 Gane liver hook
//                        -> F132 Asp rising upper -> F148 Gane spinning back-elbow clash -> F164 Asp duck counter hook!
//   - ACT 3 (F175..248): 12F Dual Vacuum Coil -> F198 SIMULTANEOUS HEAVYWEIGHT CROSS-COUNTER CLASH (`hitVictim: 'both'`)!
//                        F198 ink_void -> F199 1F Dual B&W Nakamura Invert -> F202..226 Dual Opposite Arena Skid Reset -> Breathing pause!
//   - ACT 4 (F249..354): Norio Matsumoto High-Low Vertical Aerial Exchange!
//                        F270 Gane low kick -> F286 Asp level-change body spear -> F306 Gane Flying Switch-Knee (airborne!)
//                        -> F324 Asp Spring Gazelle Uppercut (launches Gane!) -> F342 Gane mid-air desperate high kick landing!
//   - ACT 5 (F355..436): Aspinall Overdrive 3-Hit Blitz (F366 hook -> F380 liver -> F394 uppercut)
//                        -> F400..409 10F Cyan-Lightning Vacuum Dwell -> F410 1F Cyan Comet Smear
//                        -> F411..414 4-PHASE NAKAMURA SPACE-SHATTERING STRAIGHT (`ink_void` -> `bw_invert` -> `cyan_void` -> `snap_back`)!
//   - ACT 6 (F437..515): F437 Gane Mat Crater Crash -> Official KO #1 Supine (0px edge clip, 0.00px drift)
//                        + Aspinall unobstructed follow-through -> upright calm champion aftermath!
//
// Full 3-branch support (`yield` = KO finish / `guard` = heroic 36px overdrive skid / `evade` = Death-Punch lightning miss).
// 100% G0~G9 / M1-M2 / T1-T3 / Anti-Manic (roar <= 5%) / 0-inverted-elbows compliant across all 516 frames!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, settleSpring, fixAirborneFootNatural, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical, enforcePairElbows, applyFlatStepLeg,
  hitRecoil, strikeWrist, strikePole, guardArmsFor, applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';
import {
  gaSyncedX, gaStepFoot, gaGuardIdle, gaFlailArms, applyFoldedSpearKnee,
} from './duel-gane-aspinall.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

export const DUEL_ASP_GANE_OVERDRIVE_DEFS = [
  {
    id: 'duel-asp-gane-stickman-overdrive',
    ownerId: 'aspinall',
    ownerKo: '아스피날 vs 시릴 간 특수공방',
    isDuelScene: true,
    duelPair: ['aspinall', 'ciryl_gane'],
    ko: '[특수공방 ★8.6초] 아스피날 vs 시릴 간 — 스틱맨 초고속 20연 공방 · 시공간 파쇄 피니시!!',
    tier: 6,
    count: 516,
    description: 'Hyun\'s Dojo·Terkoiz 스틱맨 고속 공방 리듬과 마츠모토 노리오 고저차 체술·나카무라 유타카 1F 흑백 반전 사쿠가를 융합한 8.6초(516F) 특수 패턴. 아스피날(시안 번개)과 시릴 간(크림슨-골드 무에타이)이 7연 패링 난타 → 쌍방 동시 흑백 대충돌·옥타곤 횡단 스키드 → 플라잉 니·가젤 어퍼·공중 하이킥 고저차 교차 → 4-Phase 시공간 파쇄 피니시까지 쉴 틈 없이 격돌한다.',
    beats: [
      // ACT 1: Flash-step opener & slip counter
      b('straight', 24,  2, 1, 2, 0),
      b('slip',     38,  1, 0, 1, 0),
      b('hook',     50,  3, 1, 3, 1),
      b('round',    66,  3, 0, 3, 1),
      // ACT 2: 7-hit Staccato Stickman Parry-Counter Flurry!
      b('body',     84,  2, 0, 2, 0),
      b('straight', 96,  2, 1, 2, 1),
      b('hook',     108, 3, 0, 2, 0),
      b('hook',     120, 3, 1, 2, 1),
      b('upper',    132, 3, 0, 2, 0),
      b('elbow',    148, 3, 0, 3, 1),
      b('hook',     164, 3, 1, 3, 0),
      // ACT 3: SIMULTANEOUS HEAVYWEIGHT CROSS-COUNTER CLASH!!
      b('straight', 198, 4, 0, 5, 'both'),
      // ACT 4: High-Low Vertical Aerial Battle!
      b('low',      270, 3, 0, 3, 1),
      b('body',     286, 3, 0, 3, 0),
      b('jumpKnee', 306, 4, 0, 4, 1),
      b('upper',    324, 4, 0, 4, 0),
      b('high',     342, 3, 0, 3, 1),
      // ACT 5 & 6: Overdrive 3-Hit Blitz + 4-Phase Space-Shattering Finisher + Mat Crater KO!
      b('hook',     366, 3, 1, 2, 0),
      b('body',     380, 3, 0, 2, 0),
      b('upper',    394, 4, 1, 3, 0),
      b('straight', 411, 4, 0, 7, 0),
      b('koLand',   437, 1, 0, 0, 0),
    ],
    poses: [
      [0,   '대치 · 헤비급 초고속 신경전'],
      [24,  '★1막 · 아스피날 시안 플래시 블리츠'],
      [50,  '★시릴 간 매트릭스 슬립 → 체크 훅·바디킥'],
      [84,  '★2막 · 스틱맨 7연 고속 패링 난타 개시!!'],
      [148, '★시릴 간 회전 엘보 충돌 → 아스피날 덕킹 반격'],
      [198, '★★3막 · 쌍방 동시 크로스 대충돌 (1F 흑백 반전!!)'],
      [226, '옥타곤 양 끝 스키드 리셋 · 숨 고르기'],
      [306, '★4막 · 고저차 공중전 — 플라잉 스위치 니킥!'],
      [324, '★공중 가젤 어퍼컷 ↔ 필사 공중 하이킥!'],
      [366, '★5막 · 아스피날 오버드라이브 3연 추격!'],
      [405, '10F 시안 번개 진공 압축 (Dead Dwell)'],
      [411, '★★F411~414 시공간 파쇄 4-Phase 피니시!!'],
      [437, '매트 크레이터 추락 · 실신 KO (#1)'],
      [496, '차가운 헤비급 챔피언 여운'],
    ],
    afterimage: { windows: [], trails: [] },
    slamFrames: [437],
  },
];

// Living combat guard with subtle athletic breath & rhythm (eliminates statue-like static holds)
function gaLivingGuard(p, base, f, phaseOff, R, damp = 1) {
  const d = p.d || 1;
  const aArm = p.size?.arm || 1;
  const g = guardArmsFor(p, R.plus);
  const bx = Math.sin(f * 0.21 + phaseOff) * 1.15 * aArm * damp;
  const by = Math.cos(f * 0.21 + phaseOff) * 1.05 * aArm * damp;
  setArmAnatomical(p, base, 0, R.plus(g.g0W, d * bx, by), R.plus(g.g0P, d * bx * 0.35, by * 0.4), R);
  setArmAnatomical(p, base, 1, R.plus(g.g1W, d * bx * 1.1, -by * 0.8), R.plus(g.g1P, d * bx * 0.35, -by * 0.3), R);
}

// Anatomical face-clear high-shell cross-guard: elbows tucked down-back in front of ribs, gloves frame cleanly below eyeline!
function setCrossGuard(p, base, w, R, high = 0) {
  if (w <= 0.02) return;
  const d = p.d || 1;
  const aArm = p.size?.arm || 1;
  const g = guardArmsFor(p, R.plus);
  const w0 = R.plus(p.head, d * 11.0 * aArm, (6.0 - high) * aArm);
  const p0 = R.plus(p.shoulders[0], -d * 2.0 * aArm, 15.0 * aArm);
  const w1 = R.plus(p.head, d * 17.5 * aArm, (4.5 - high) * aArm);
  const p1 = R.plus(p.shoulders[1], -d * 1.5 * aArm, 15.0 * aArm);
  setArmAnatomical(p, base, 0, R.mix(g.g0W, w0, w), R.mix(g.g0P, p0, w), R);
  setArmAnatomical(p, base, 1, R.mix(g.g1W, w1, w), R.mix(g.g1P, p1, w), R);
}

// Muay Thai kick counterbalance: kicking-side near arm whips cleanly down-back while opposite hand glues to cheek guard!
function applyKickCounterbalance(p, base, w, R, whipScale = 1.0) {
  if (w <= 0.02) return;
  const d = p.d || 1;
  const aArm = p.size?.arm || 1;
  const g = guardArmsFor(p, R.plus);
  const whip0W = R.plus(p.shoulders[0], -d * (7.5 * whipScale) * aArm, (17.5 * whipScale + 4 * (1 - whipScale)) * aArm);
  const whip0P = R.plus(p.shoulders[0], -d * 5.0 * aArm, 10.5 * aArm);
  const guard1W = R.plus(p.head, d * 12.5 * aArm, 2.2 * aArm);
  const guard1P = R.plus(p.shoulders[1], -d * 2.2 * aArm, 14.5 * aArm);
  setArmAnatomical(p, base, 0, R.mix(g.g0W, whip0W, w), R.mix(g.g0P, whip0P, w), R);
  setArmAnatomical(p, base, 1, R.mix(g.g1W, guard1W, w), R.mix(g.g1P, guard1P, w), R);
}

// Helper: compute crisp punch arm WITH active off-arm kinetic counterbalance (never a 1-limb puppet!)
function applyTimedPunch(p, base, j, targetW, polePt, f, fStart, fCock, fPeak, fHold, fEnd, R, opts = {}) {
  const { cockDx = -10, cockDy = 4, arcDx = 0, arcDy = 0, stretch = 0, gloveLen = 1, gloveWid = 1, sakuga = false, offCb = true } = opts;
  const d = p.d || 1;
  const aArm = p.size?.arm || 1;
  const g = guardArmsFor(p, R.plus);
  const gW = j === 0 ? g.g0W : g.g1W;
  const gP = j === 0 ? g.g0P : g.g1P;
  const cockW = R.plus(p.shoulders[j], d * cockDx, cockDy);
  const sw = strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDx, arcDy);
  if (!sw.active) return false;
  const sp = strikePole(gP, polePt, f, fStart, fCock, fHold, fEnd, R);
  if (sw.drive > 0.35 && (stretch > 0 || gloveLen > 1)) {
    const isPeak = f >= fPeak && f <= Math.min(fHold, fPeak + 2);
    applySigPunch(p, base, j, sw.pt, sp, {
      stretch: isPeak ? stretch : 0,
      gloveLen: isPeak ? gloveLen : 1,
      gloveWid: isPeak ? gloveWid : 1,
      drive: sw.drive,
      sakuga: Boolean(sakuga && isPeak),
    }, R);
  } else {
    setArmAnatomical(p, base, j, sw.pt, sp, R);
    if (sw.drive > 0.15) {
      p.handDrive = p.handDrive ? p.handDrive.slice() : [0, 0];
      p.handDrive[j] = sw.drive;
    }
  }
  // Kinetic counterbalance on non-striking off-arm (1-j): frames slightly forward on chamber, pulls tight to ribs/cheek on impact!
  if (offCb) {
    const off = 1 - j;
    const ogW = off === 0 ? g.g0W : g.g1W;
    const ogP = off === 0 ? g.g0P : g.g1P;
    const frameW = R.plus(ogW, d * 3.8 * aArm, -0.8 * aArm);
    const pullW  = R.plus(ogW, -d * 4.2 * aArm, 3.0 * aArm);
    const pullP  = R.plus(p.shoulders[off], -d * 4.5 * aArm, 15.2 * aArm);
    let cbW = ogW, cbP = ogP;
    if (f < fCock) {
      const tc = coilEase(R.phase(f, fStart, fCock));
      cbW = R.mix(ogW, frameW, tc);
    } else if (f <= fPeak) {
      const td = whipEase(R.phase(f, fCock, fPeak));
      cbW = R.mix(frameW, pullW, td);
      cbP = R.mix(ogP, pullP, td);
    } else if (f <= fHold) {
      cbW = pullW;
      cbP = pullP;
    } else {
      const tr = R.ease(R.phase(f, fHold, fEnd));
      cbW = R.mix(pullW, ogW, tr);
      cbP = R.mix(pullP, ogP, tr);
    }
    setArmAnatomical(p, base, off, cbW, cbP, R);
  }
  return true;
}

function sampleAspGaneOverdrive(data, looks, f, beat, response, R) {
  const {
    restPair, rigBody, placeLeg, ensureShortsSafe,
    blendToIdle, phase, pulse, ease, mix, plus, clamp, lerp, MAT_Y,
  } = R;

  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const aArm = a0.size?.arm || 1, bArm = b0.size?.arm || 1;
  const aHome = a0.hip[0], bHome = b0.hip[0]; // ~124, ~196
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aOff0 = af0 - aHome, aOff1 = af1 - aHome;
  const bOff0 = bf0 - bHome, bOff1 = bf1 - bHome;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 492, R);

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. CONTINUOUS HORIZONTAL TIMELINE (6 ACTS · 0px MOONWALK · 0px TELEPORT!)
  // ═══════════════════════════════════════════════════════════════════════════
  // Aspinall (Slot 0, left, d = 1) horizontal X timeline
  const aStepsX = [
    [12, 23, 136], // Act 1: Flash-step blitz in!
    [29, 36, 141], // Cross press
    [66, 75, 130], // Pushed slightly by Gane's F66 body kick
    [76, 83, 137], // Act 2: Dash into crisp boxing pocket (50px breathing room!)
    [102, 108, 139],
    [142, 149, 129], // Crisp 10px brace step-back to absorb Gane's step-in Muay Thai elbow!
    [156, 163, 140], // Duck-in counter hook
    [172, 184, 120], // Act 3: Dramatic wide coil anchor!
    [194, 198, 124], // ★ Mutual cross-clash deep forward lunge (knuckle-to-knuckle center smash!)
    [202, 224, 88],  // ★ DUAL OPPOSITE ARENA SKID RESET (left side, head >= 70px safe!)
    [248, 264, 136], // Act 4: Flash-step center re-clash!
    [278, 286, 140], // Body spear drive
    [318, 324, 142], // Spring gazelle uppercut launch
    [336, 342, 134], // Guard high kick
    [356, 365, 137], // Act 5: Overdrive 3-hit flash blitz!
    [396, 404, 130], // ★ 6F Dead-Stillness Vacuum coil set
    [409, 411, 136], // ★ Explosive final brace lunge (52px full-arm extension silhouette!)
  ];
  if (!clean) {
    aStepsX.push([472, 494, aHome]);
  }
  const aX = gaSyncedX(aHome, aStepsX, f, R);

  // Ciryl Gane (Slot 1, right, d = -1) horizontal X timeline (up to F416; F417+ branches for yield KO / guard skid / evade sway)
  const bStepsPre = [
    [12, 23, 186], // Act 1: Meets blitz
    [31, 38, 192], // Matrix pull-slip!
    [44, 50, 187], // Check hook step
    [60, 66, 189], // Body roundhouse plant
    [76, 83, 187], // Act 2: Crisp boxing pocket!
    [140, 148, 174], // Explosive 13px step-in Muay Thai elbow lunge (45px clear silhouette spacing!)
    [164, 174, 196], // Rocked back by Aspinall's F164 counter hook
    [176, 186, 200], // Act 3: Dramatic wide coil anchor!
    [194, 198, 196], // ★ Mutual cross-clash deep forward lunge (symmetric center clash!)
    [202, 224, 232], // ★ DUAL OPPOSITE ARENA SKID RESET (right side, head <= 252px safe!)
    [248, 264, 188], // Act 4: Center re-clash!
    [296, 306, 182], // Flying switch-knee leap!
    [325, 336, 194], // Knocked upward/back by gazelle uppercut -> lands F342 high kick!
    [356, 365, 188], // Act 5: Caught by overdrive blitz
    [380, 396, 188], // Staggered upright into crosshairs (clean 52px arm-length corridor!)
  ];
  const bCrashX = 218; // Generous right-border breathing room behind Gane's supine bald crown!
  let bX;
  if (f <= 416) {
    bX = gaSyncedX(bHome, bStepsPre, f, R);
    if (clean && f >= 411) bX += (f - 410) * 0.42; // 6F hitstop micro-pressure (<= 2.5px)
    if (evade && f >= 404) {
      bX = lerp(bX, Math.min(246, bX + 34), whipEase(phase(f, 404, 411)));
    }
  } else if (clean) {
    if (f <= 436) {
      const t = clamp((f - 416) / 20, 0, 1);
      bX = lerp(188 + 2.5, bCrashX, 1 - Math.pow(1 - t, 2.4));
    } else {
      bX = bCrashX;
    }
  } else if (guard) {
    const skidP = whipEase(phase(f, 415, 438)) * (1 - ease(phase(f, 468, 492)));
    bX = 188 + 34 * skidP + (bHome - 188) * ease(phase(f, 472, 494));
  } else {
    const evHold = 1 - ease(phase(f, 466, 490));
    bX = lerp(bHome, 222, evHold);
  }

  // Foot step schedules synchronized 1:1 with hip timeline (ZERO moonwalk M1/M2!)
  const aFoot0Steps = aStepsX.map(([s, e, x]) => [s, e, x + aOff0, 3.05]);
  const aFoot1Steps = aStepsX.map(([s, e, x]) => [Math.min(e - 1, s + 1), e + 1, x + aOff1, 3.05]);
  const bFoot0Steps = bStepsPre.map(([s, e, x]) => [s, e, x + bOff0, 3.05]);
  const bFoot1Steps = bStepsPre.map(([s, e, x]) => [Math.min(e - 1, s + 1), e + 1, x + bOff1, 3.05]);
  if (guard) {
    bFoot0Steps.push([415, 426, 205 + bOff0, 3.05], [427, 438, 222 + bOff0, 3.05], [468, 492, bf0, 3.05]);
    bFoot1Steps.push([416, 427, 205 + bOff1, 3.05], [428, 439, 222 + bOff1, 3.05], [470, 494, bf1, 3.05]);
  } else if (evade) {
    bFoot0Steps.push([404, 411, 222 + bOff0, 3.05], [466, 490, bf0, 3.05]);
    bFoot1Steps.push([405, 412, 222 + bOff1, 3.05], [468, 492, bf1, 3.05]);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. VERTICAL ELEVATION, LEAN, YAW & HIT RECOILS (BOTH FIGHTERS)
  // ═══════════════════════════════════════════════════════════════════════════
  // Aspinall (Slot 0) torso & verticality
  const aHit50  = hitRecoil(f, 50, 53, 62, R, 0.85);
  const aHit66  = hitRecoil(f, 66, 70, 79, R, 0.90);
  const aHit120 = hitRecoil(f, 120, 122, 129, R, 0.78);
  const aClash  = hitRecoil(f, 198, 203, 228, R, 0.95);
  const aCheck270 = pulse(f, 267, 270, 278);
  const aBrace306 = pulse(f, 302, 307, 317);
  const aBrace96  = pulse(f, 92, 96, 102);
  const aBrace148 = pulse(f, 143, 148, 155);
  const aBrace342 = pulse(f, 338, 342, 349);
  const aDuck154  = pulse(f, 151, 157, 166);
  const aGazelleAir = pulse(f, 320, 325, 333) * 9.5 * aLeg;
  const aCoil190  = pulse(f, 180, 191, 197);
  const aClashDrive = pulse(f, 195, 198, 203);
  const aDash256  = pulse(f, 248, 256, 265);
  const aCoil405  = coilEase(phase(f, 396, 404)) * (1 - phase(f, 409, 411));
  const aOppTug410 = f === 409 ? 1 : 0;
  const aFinHold  = f >= 411 && f <= 452 ? 1 : 0;
  const aFinRelax = ease(phase(f, 452, 482));
  const aDwellBreath = (f >= 404 && f <= 408) ? Math.sin((f - 404) * 0.85) * 0.35 : 0;
  const aPostBreath  = (f >= 417 && f <= 452) ? Math.sin((f - 417) * 0.30) * 0.50 : 0;
  const aAliveDamp = (f >= 400 || (f >= 197 && f <= 202)) ? 0 : 1;
  const aAliveBob = Math.sin(f * 0.21) * 0.95 * aAliveDamp;

  let aSink = (
    aAliveBob
    + 2.8 * pulse(f, 14, 24, 31) + 3.2 * pulse(f, 31, 37, 45)
    + 4.2 * pulse(f, 78, 84, 91) + 2.8 * aBrace96 + 3.6 * pulse(f, 101, 107, 116)
    + 4.4 * pulse(f, 126, 130, 134) - 1.4 * pulse(f, 131, 134, 139)
    + 5.5 * aBrace148 + 5.5 * aDuck154
    + 7.5 * aCoil190 + 7.2 * aClashDrive + 5.2 * aDash256
    + 4.5 * aBrace306 + 3.2 * aBrace342
    + 6.5 * pulse(f, 280, 286, 296)
    + 3.4 * pulse(f, 360, 366, 374) + 5.2 * pulse(f, 374, 380, 387)
    + 4.4 * pulse(f, 387, 391, 395) - 1.4 * pulse(f, 393, 396, 400)
    + (8.8 * aCoil405 + aDwellBreath + aOppTug410 * 1.4) * (f >= 396 && f <= 410 ? 1 : 0)
    + (4.2 * aFinHold + aPostBreath * 0.3)
    + (f > 452 ? 4.2 * (1 - aFinRelax) + Math.sin((f - 452) * 0.12) * 0.35 : 0)
    + 3.5 * aHit66 + 4.5 * aClash
    + settleSpring(f, 224, 1.8) + settleSpring(f, 333, 1.8)
  ) * aLeg - aGazelleAir;

  let aLean = (
    Math.sin(f * 0.21) * 1.4 * aAliveDamp
    + 8 * pulse(f, 18, 25, 31) - 2.5 * pulse(f, 30, 33, 36) + 9 * pulse(f, 33, 38, 45)
    - 14 * aHit50 - 18 * aHit66 - 10 * aHit120
    - 4 * pulse(f, 78, 81, 84) + 10 * pulse(f, 81, 84, 91) - 7 * aBrace96
    - 5 * pulse(f, 101, 104, 107) + 12 * pulse(f, 105, 108, 117)
    - 4 * pulse(f, 126, 129, 132) + 9 * pulse(f, 129, 132, 140)
    - 12 * aBrace148 + 12 * aDuck154 + 11 * pulse(f, 160, 164, 173)
    - 14 * aCoil190 + 21 * aClashDrive - 18 * aClash * phase(f, 202, 212) + 15 * aDash256
    + 10 * pulse(f, 281, 286, 296) - 10 * aBrace306 + 11 * pulse(f, 320, 325, 334) - 8 * aBrace342
    - 4 * pulse(f, 360, 363, 366) + 10 * pulse(f, 363, 366, 374)
    - 4 * pulse(f, 374, 377, 380) + 11 * pulse(f, 377, 380, 387)
    - 4 * pulse(f, 387, 390, 393) + 10 * pulse(f, 391, 394, 400)
    - 12 * aCoil405 - 3 * aOppTug410
    + (f >= 411 && f <= 452 ? (9.0 + aPostBreath * 0.5) : f > 452 ? 9.0 * (1 - aFinRelax) : 0)
  );
  aLean = clamp(aLean, -26, 24);

  let aChestYaw = (
    0.18 * pulse(f, 18, 24, 30) - 0.12 * pulse(f, 30, 33, 36) + 0.20 * pulse(f, 33, 38, 45)
    + 0.24 * pulse(f, 78, 84, 91) - 0.14 * aBrace96
    - 0.16 * pulse(f, 101, 104, 107) + 0.26 * pulse(f, 105, 108, 117)
    + 0.22 * pulse(f, 126, 132, 139) - 0.22 * aBrace148
    - 0.16 * aDuck154 + 0.26 * pulse(f, 160, 164, 173)
    - 0.26 * aCoil190 + 0.30 * aClashDrive + 0.16 * aDash256
    + 0.26 * pulse(f, 280, 286, 295) - 0.16 * aBrace306 + 0.26 * pulse(f, 319, 324, 334) - 0.14 * aBrace342
    + 0.24 * pulse(f, 360, 366, 374) - 0.24 * pulse(f, 374, 380, 387) + 0.26 * pulse(f, 387, 394, 400)
    - 0.26 * aCoil405
    + (f >= 411 && f <= 452 ? 0.28 : f > 452 ? 0.28 * (1 - aFinRelax) : 0)
  );
  aChestYaw = clamp(aChestYaw, -0.34, 0.34);
  const aHeadDelta = -0.55 * aLean;
  let a = rigBody(a0, [aX, a0.hip[1] + aSink], aLean, { headDelta: aHeadDelta });
  a.chestYaw = aChestYaw;
  a.hipYaw = aChestYaw * 0.78;

  // Aspinall legs (100% synced flat steps; brief airborne tuck on F320..333 Gazelle Uppercut + F270 low-kick check!)
  if (f >= 320 && f <= 333 && aGazelleAir > 2.0) {
    placeLeg(a, a0, 0, [aX + aOff0 + 4, 140.4 - aGazelleAir * 0.85], 10, false, 18);
    placeLeg(a, a0, 1, [aX + aOff1 - 4, 140.4 - aGazelleAir * 0.95], 14, false, 18);
    fixAirborneFootNatural(a, 0, R, 8, 2, 18);
    fixAirborneFootNatural(a, 1, R, 10, 2, 18);
  } else {
    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, aFoot0Steps, f, R), R);
    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, aFoot1Steps, f, R), R);
    if (aCheck270 > 0.20) {
      // Crisp shin-check lift on lead leg (j=0) against Gane's F270 low kick!
      placeLeg(a, a0, 0, [aX + aOff0 + 2, 140.4 - 13 * aCheck270], 10 * aCheck270, false, 18);
      fixAirborneFootNatural(a, 0, R, 8, 2, 18);
    }
  }

  // Ciryl Gane (Slot 1, d = -1) torso, verticality, and 3-branch Act 5/6 ending!
  let b;
  const bSlip38   = pulse(f, 33, 38, 46);
  const bHit164   = hitRecoil(f, 164, 168, 178, R, 0.90);
  const bClash    = hitRecoil(f, 198, 203, 228, R, 0.95);
  const bHit286   = hitRecoil(f, 286, 289, 298, R, 0.82);
  const bKneeAir  = pulse(f, 298, 306, 316) * 19.5 * bLeg;
  const bPop324   = pulse(f, 324, 331, 342) * 16.5 * bLeg;
  const bHit366   = hitRecoil(f, 366, 369, 378, R, 0.85);
  const bHit380   = hitRecoil(f, 380, 383, 392, R, 0.88);
  const bHit394   = hitRecoil(f, 394, 398, 410, R, 0.92);
  const bCoil190  = pulse(f, 180, 191, 197);
  const bSpin148  = pulse(f, 141, 148, 157);

  if (clean && f >= 417 && f <= 436) {
    // STAGE 2 SUPERSONIC AIRBORNE LAUNCH (F417..436 -> MAT CRASH F437!)
    const t = clamp((f - 416) / 20, 0, 1);
    const airLift = Math.sin(Math.PI * Math.pow(t, 0.80)) * 22.0 * Math.min(1.05, bLeg);
    const dropEnd = t > 0.68 ? ease((t - 0.68) / 0.32) * 20.0 : 0;
    const bY = b0.hip[1] + 5.5 * bLeg - airLift + dropEnd;
    const bLean = lerp(-36, -78, Math.pow(t, 0.72));
    b = rigBody(b0, [bX, bY], bLean, { headDelta: -32 * (1 - t * 0.45) });
    snapHead(b, 5.5 * (1 - t * 0.55), -1.6 * (1 - t));
    const bd = b.d || -1;
    placeLeg(b, b0, 0, [b.hip[0] + bd * (21 + 11 * t), clamp(b.hip[1] + 20 * bLeg + 4 * t, 98, 136)], 14, false, 18);
    placeLeg(b, b0, 1, [b.hip[0] + bd * (30 + 10 * t), clamp(b.hip[1] + 13 * bLeg + 10 * t, 94, 137)], 18, false, 18);
    fixAirborneFootNatural(b, 0, R, 10, 2, 20);
    fixAirborneFootNatural(b, 1, R, 10, 2, 20);
    ensureShortsSafe(b, b0, 0, false, 18);
    ensureShortsSafe(b, b0, 1, false, 18);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -18, -9 + 8 * t), plus(b.shoulders[0], -6, 6), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -14, 4 + 5 * t), plus(b.shoulders[1], 2, 13), R);
    b.hurt = 1;
    b.expression = t > 0.72 ? 'unconscious' : 'hurt';
  } else if (clean && f >= 437) {
    // F437..515: MAT CRATER CRASH -> OFFICIAL DEAD-FLAT KO #1 SUPINE (0.00px DRIFT, 0px RIGHT CLIP!)
    const bCrashAnchor = rigBody(b0, [bCrashX, b0.hip[1] + 21 * bLeg], -74, { headDelta: -22 });
    const bd = bCrashAnchor.d || -1;
    placeLeg(bCrashAnchor, b0, 0, [bCrashX + bd * 24, 136], 10, false, 18);
    placeLeg(bCrashAnchor, b0, 1, [bCrashX + bd * 32, 138], 10, false, 18);
    setArmAnatomical(bCrashAnchor, b0, 0, plus(bCrashAnchor.shoulders[0], -14, -1), plus(bCrashAnchor.shoulders[0], -4, 9), R);
    setArmAnatomical(bCrashAnchor, b0, 1, plus(bCrashAnchor.shoulders[1], -11, 7), plus(bCrashAnchor.shoulders[1], 4, 12), R);
    const crashDt = f - 437;
    const koT = ease(phase(f, 437, 443));
    const bRefShift = R.shiftPose(b0, bCrashX - b0.hip[0], 0);
    if (f >= 444) {
      b = buildKoCollapsePose(bCrashAnchor, bRefShift, 34, 0, 1, R, 'KO_01_BROKEN_SPRING_SUPINE');
      b.hurt = 1; b.matContact = 1; b.koBouncing = false; b.koSettled = true; b.expression = 'unconscious';
    } else {
      b = buildKoCollapsePose(bCrashAnchor, bRefShift, Math.min(crashDt + 12, 34), 0, koT, R, 'KO_01_BROKEN_SPRING_SUPINE');
      b.hurt = 1; b.matContact = f >= 440 ? 1 : clamp(0.70 + crashDt * 0.10, 0.70, 1);
      b.koBouncing = true; b.koSettled = false; b.expression = f >= 439 ? 'unconscious' : 'hurt';
    }
    for (let j = 0; j < 2; j++) {
      if (b.elbows?.[j] && b.elbows[j][1] > MAT_Y + 0.4) {
        const dy = (MAT_Y + 0.4) - b.elbows[j][1];
        b.elbows[j] = [b.elbows[j][0], MAT_Y + 0.4];
        if (b.hands?.[j]) b.hands[j] = [b.hands[j][0], Math.min(MAT_Y + 0.4, b.hands[j][1] + dy * 0.5)];
        if (b.fists?.[j]) b.fists[j] = [b.fists[j][0], Math.min(MAT_Y + 0.4, b.fists[j][1] + dy * 0.5)];
      }
    }
  } else {
    // Active standing / flying-knee / airborne-pop / guard / evade Gane!
    const bFinHit = clean && f >= 411 && f <= 416 ? 1 : 0;
    const bEvSway = evade ? pulse(f, 404, 412, 444) : 0;
    const bGrdImp = guard ? pulse(f, 410, 414, 428) : 0;
    const bBrace24  = pulse(f, 20, 24, 30);
    const bBrace84  = pulse(f, 80, 84, 90);
    const bBrace108 = pulse(f, 104, 108, 114);
    const bBrace132 = pulse(f, 128, 132, 138);
    const bElbCoil  = pulse(f, 140, 144, 147);
    const bElbDrive = pulse(f, 145, 148, 155);
    const bClashDrive = pulse(f, 195, 198, 203);
    const bDash256  = pulse(f, 248, 256, 265);
    const bKick66   = pulse(f, 60, 66, 74);
    const bKick270  = pulse(f, 264, 270, 277);
    const bKick342  = pulse(f, 336, 342, 350);
    const bAliveDamp = (f >= 410 || (f >= 197 && f <= 202)) ? 0 : 1;
    const bAliveBob = Math.sin(f * 0.21 + 1.45) * 0.95 * bAliveDamp;

    const bSink = (
      bAliveBob
      + 3.0 * bBrace24 + 3.0 * bSlip38 + 3.0 * pulse(f, 45, 50, 57) + 3.2 * bKick66
      + 3.4 * bBrace84 + 2.8 * pulse(f, 90, 96, 103) + 3.6 * bBrace108
      + 4.2 * pulse(f, 114, 120, 127) + 3.4 * bBrace132
      + 5.0 * bElbCoil + 3.8 * bElbDrive
      + 3.5 * bHit164 + 7.5 * bCoil190 + 7.2 * bClashDrive + 4.5 * bClash + 5.2 * bDash256
      + 3.4 * bKick270 + 4.5 * bHit286 + 3.5 * bHit366 + 6.5 * bHit380 + 2.5 * bHit394
      + 5.2 * bFinHit + 9.5 * bEvSway + 4.4 * bGrdImp
      + settleSpring(f, 224, 1.8) + settleSpring(f, 316, 2.0) + settleSpring(f, 350, 1.8)
    ) * bLeg - bKneeAir - bPop324;

    let bLean = (
      Math.sin(f * 0.21 + 1.45) * 1.4 * bAliveDamp
      - 7 * bBrace24 - 22 * bSlip38 + 10 * pulse(f, 46, 50, 58) - 11 * bKick66
      - 7 * bBrace84 + 9 * pulse(f, 92, 96, 104) - 8 * bBrace108
      + 11 * pulse(f, 116, 120, 128) - 8 * bBrace132
      - 11 * bElbCoil + 15 * bElbDrive
      - 16 * bHit164 - 14 * bCoil190 + 21 * bClashDrive - 18 * bClash * phase(f, 202, 212) + 15 * bDash256
      - 10 * bKick270 + 16 * bHit286 + 10 * pulse(f, 299, 306, 315) - 22 * bPop324 / Math.max(1, 16.5 * bLeg)
      - 12 * bKick342
      - 14 * bHit366 + 18 * bHit380 - 20 * bHit394
      - (bFinHit ? (18 + Math.min(14, (f - 411) * 2.8)) : 0)
      - 24 * bEvSway - 14 * bGrdImp
    );
    bLean = clamp(bLean, -32, 24);
    const bHeadDelta = bFinHit ? (-28 - Math.min(16, (f - 411) * 3.0)) : (bHit394 > 0.2 ? -24 * bHit394 : -0.45 * bLean);
    b = rigBody(b0, [bX, b0.hip[1] + bSink], bLean, { headDelta: bHeadDelta });
    if (bFinHit) snapHead(b, 5.5 + (f - 411) * 0.5, -2.5);
    else if (bHit164 > 0.35 || bHit366 > 0.35 || bHit394 > 0.35) snapHead(b, 4.2 * Math.max(bHit164, bHit366, bHit394), -1.8);

    // Whole-body shoulder/hip torque across ALL offensive strikes & guard rolls (ZERO frozen-yaw beats!)
    let bChestYaw = (
      -0.14 * bBrace24 - 0.16 * bSlip38 + 0.26 * pulse(f, 45, 50, 58) + 0.28 * bKick66
      - 0.14 * bBrace84 + 0.20 * pulse(f, 90, 96, 103) - 0.16 * bBrace108
      + 0.26 * pulse(f, 114, 120, 127) - 0.14 * bBrace132
      - 0.26 * bElbCoil + 0.34 * bElbDrive
      - 0.26 * bCoil190 + 0.30 * bClashDrive + 0.16 * bDash256
      + 0.26 * bKick270 + 0.24 * pulse(f, 299, 306, 315) + 0.26 * bKick342
    );
    b.chestYaw = clamp(bChestYaw, -0.34, 0.34);
    b.hipYaw = b.chestYaw * 0.78;

    // Gane Legs: grounded synced flat steps + Kicks (F66 round, F270 low, F306 flying knee, F342 high kick!)
    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, bFoot0Steps, f, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, bFoot1Steps, f, R), R);

    if (f >= 58 && f <= 75) {
      // ACT 1 F66: Ciryl Gane Muay Thai Horizontal Liver Roundhouse Kick!
      applySmoothKickLeg(b, b0, 0, f, {
        fStart: 58, fChamber: 63, fHit: 66, fHoldEnd: 68, fRetract: 71, fEnd: 75,
        startPt: [bX + bOff0, 140.4],
        chamberPt: [bX - 18, 114],
        targetPt: [a.hip[0] + 6, a.hip[1] - 8],
        landPt: [bX + bOff0, 140.4],
        ankleDev: 14, maxSpan: 1.12, forceFront: true,
      }, R);
    } else if (f >= 263 && f <= 278) {
      // ACT 4 F270: Ciryl Gane Razor Low Kick!
      applySmoothKickLeg(b, b0, 0, f, {
        fStart: 263, fChamber: 267, fHit: 270, fHoldEnd: 272, fRetract: 275, fEnd: 278,
        startPt: [bX + bOff0, 140.4],
        chamberPt: [bX - 14, 128],
        targetPt: [a.knees[0][0] + 4, a.knees[0][1] + 5],
        landPt: [bX + bOff0, 140.4],
        ankleDev: 14, maxSpan: 1.10, forceFront: true,
      }, R);
    } else if (f >= 298 && f <= 316) {
      // ACT 4 F306: 13-0 MUAY THAI FLYING SWITCH-KNEE (AIRBORNE SPEAR KNEE!)
      applyFoldedSpearKnee(b, b0, 0, f, {
        fStart: 298, fChamber: 303, fHit: 306, fHoldEnd: 309, fRetract: 312, fEnd: 316,
        goalKnee: [a.shoulders[0][0] + 6, a.shoulders[0][1] + 1],
        startX: bX + bOff0, landX: bX + bOff0,
      }, R);
      // Trailing takeoff leg tucked naturally airborne during flying knee apex!
      if (bKneeAir > 4.0) {
        placeLeg(b, b0, 1, [bX + bOff1 + 8, Math.min(138, 140.4 - bKneeAir * 0.78)], 14, false, 18);
        fixAirborneFootNatural(b, 1, R, 10, 2, 20);
      }
    } else if (f >= 325 && f <= 335) {
      // Knocked airborne by Aspinall's F324 Gazelle Uppercut!
      if (bPop324 > 3.5) {
        placeLeg(b, b0, 0, [bX + bOff0 - 4, Math.min(137, 140.4 - bPop324 * 0.85)], 12, false, 18);
        placeLeg(b, b0, 1, [bX + bOff1 + 6, Math.min(138, 140.4 - bPop324 * 0.75)], 14, false, 18);
        fixAirborneFootNatural(b, 0, R, 10, 2, 18);
        fixAirborneFootNatural(b, 1, R, 10, 2, 18);
      }
    } else if (f >= 336 && f <= 351) {
      // ACT 4 F342: Desperate Mid-Air Recovery High Kick -> Crisp Landing!
      applySmoothKickLeg(b, b0, 0, f, {
        fStart: 336, fChamber: 339, fHit: 342, fHoldEnd: 344, fRetract: 347, fEnd: 351,
        startPt: [bX + bOff0, Math.min(139, 140.4 - bPop324 * 0.5)],
        chamberPt: [bX - 18, 104],
        targetPt: [a.head[0] + 9, a.head[1] + 2],
        landPt: [bX + bOff0, 140.4],
        ankleDev: 14, maxSpan: 1.14, forceFront: true,
      }, R);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. ARMS CHOREOGRAPHY — 20-BEAT BACK-AND-FORTH STICKMAN CONVERSATION!
  // ═══════════════════════════════════════════════════════════════════════════
  gaLivingGuard(a, a0, f, 0.0, R, aAliveDamp);
  if (!(clean && f >= 417)) gaLivingGuard(b, b0, f, 1.45, R, (f >= 410 || (f >= 197 && f <= 202)) ? 0 : 1);

  // Clean face-safe target heights (always below chin/eyes on follow-through!)
  const aCleanY = Math.max(a.chin[1] + 9.5, a.shoulders[0][1] + 5.5);
  const bCleanY = Math.max(b.chin[1] + 9.5, b.shoulders[0][1] + 5.5);
  const uLenA = R.dist(a0.shoulders[0], a0.elbows[0]), fLenA = R.dist(a0.elbows[0], a0.hands[0]), fiLenA = R.dist(a0.hands[0], a0.fists[0]);
  const aFullReach = (uLenA + fLenA) * 0.99 + fiLenA;

  // ── ASPINALL (Slot 0, d = 1) ARMS ──
  let aAct = false;
  if (f >= 18 && f <= 30) {
    // F24: Flash-Step Lead Jab (j=1)
    aAct = applyTimedPunch(a, a0, 1, [b.head[0] - 8, b.head[1] + 4], plus(a.shoulders[1], 4, 14), f, 18, 21, 24, 26, 30, R, { cockDx: 3, cockDy: 4 });
  } else if (f >= 31 && f <= 45) {
    // F38: Blazing Right Cross (whizzes past Gane's Matrix pull-slip! Smooth 4F whip avoids T1 F36 seam!)
    aAct = applyTimedPunch(a, a0, 0, [a.shoulders[0][0] + 35, aCleanY - 2], plus(a.shoulders[0], 4, 14), f, 31, 34, 38, 40, 45, R, { cockDx: -2, cockDy: 6, stretch: 0.12, gloveLen: 1.22 });
  } else if (f >= 78 && f <= 91) {
    // F84: Act 2 Staccato #1 — Body Hook!
    aAct = applyTimedPunch(a, a0, 0, [b.hip[0] - 6, b.hip[1] - 10], plus(a.shoulders[0], -2, 16), f, 78, 81, 84, 86, 91, R, { cockDx: -10, cockDy: 8, arcDy: 4 });
  } else if (f >= 101 && f <= 116) {
    // F108: Act 2 Staccato #3 — Heavy Overhand Right!
    aAct = applyTimedPunch(a, a0, 0, [b.head[0] - 7, b.head[1] + 5], plus(a.shoulders[0], 5, 11), f, 101, 105, 108, 110, 116, R, { cockDx: -12, cockDy: -2, arcDy: -6, stretch: 0.18, gloveLen: 1.32, sakuga: true });
  } else if (f >= 126 && f <= 139) {
    // F132: Act 2 Staccato #5 — Rising Pocket Uppercut!
    aAct = applyTimedPunch(a, a0, 0, [b.chin[0] - 6, b.chin[1] + 2], plus(a.shoulders[0], 2, 17), f, 126, 129, 132, 134, 139, R, { cockDx: -4, cockDy: 14, arcDy: 5 });
  } else if (f >= 157 && f <= 173) {
    // F164: Duck-Under Counter Left Hook (j=1)!
    aAct = applyTimedPunch(a, a0, 1, [b.head[0] - 3, b.head[1] + 4], plus(a.shoulders[1], 5, 13), f, 157, 161, 164, 167, 173, R, { cockDx: -6, cockDy: 6, arcDy: 4, stretch: 0.22, gloveLen: 1.38, sakuga: true });
  } else if (f >= 180 && f <= 207) {
    // ★ ACT 3 F198: MUTUAL HEAVYWEIGHT CROSS-COUNTER CLASH! (Symmetric knuckle-to-knuckle smash at center!)
    const clashY = Math.round((aCleanY + bCleanY) * 0.5);
    const clashPt = [Math.round((a.shoulders[0][0] + b.shoulders[0][0]) * 0.5) - 1, clashY];
    aAct = applyTimedPunch(a, a0, 0, clashPt, plus(a.shoulders[0], 4, 14), f, 180, 195, 198, 201, 207, R, { cockDx: -8, cockDy: 6, arcDy: 2.5, stretch: 0.22, gloveLen: 1.48, gloveWid: 1.28, sakuga: true });
  } else if (f >= 279 && f <= 295) {
    // ACT 4 F286: Level-Change Body Spear Straight!
    aAct = applyTimedPunch(a, a0, 0, [b.hip[0] - 5, b.hip[1] - 11], plus(a.shoulders[0], 4, 15), f, 279, 283, 286, 289, 295, R, { cockDx: -10, cockDy: 6, stretch: 0.16, gloveLen: 1.26 });
  } else if (f >= 317 && f <= 335) {
    // ACT 4 F324: Spring-Loaded Gazelle Uppercut!
    aAct = applyTimedPunch(a, a0, 0, [b.chin[0] - 4, b.chin[1] + 1], plus(a.shoulders[0], 2, 16), f, 317, 321, 324, 327, 335, R, { cockDx: -6, cockDy: 15, arcDy: 5, stretch: 0.24, gloveLen: 1.44, gloveWid: 1.26, sakuga: true });
  } else if (f >= 360 && f <= 374) {
    // ACT 5 F366: Overdrive #1 Lead Hook (j=1)!
    aAct = applyTimedPunch(a, a0, 1, [b.head[0] - 4, b.head[1] + 4], plus(a.shoulders[1], 5, 13), f, 360, 363, 366, 368, 374, R, { cockDx: -4, cockDy: 4, stretch: 0.16, gloveLen: 1.26 });
  } else if (f >= 374 && f <= 387) {
    // ACT 5 F380: Overdrive #2 Deep Liver Rip (j=0)!
    aAct = applyTimedPunch(a, a0, 0, [b.hip[0] - 5, b.hip[1] - 10], plus(a.shoulders[0], 2, 16), f, 374, 377, 380, 382, 387, R, { cockDx: -10, cockDy: 8, stretch: 0.16, gloveLen: 1.26 });
  } else if (f >= 387 && f <= 400) {
    // ACT 5 F394: Overdrive #3 Rising Chin Uppercut (j=1)!
    aAct = applyTimedPunch(a, a0, 1, [b.chin[0] - 4, b.chin[1] + 2], plus(a.shoulders[1], 3, 15), f, 387, 391, 394, 396, 400, R, { cockDx: -2, cockDy: 13, stretch: 0.20, gloveLen: 1.34, sakuga: true });
  } else if (f >= 400) {
    // ★ ACT 5/6 (F400..515): 10F CYAN VACUUM COIL -> 1F COMET SMEAR -> 4-PHASE SPACE-SHATTERING STRAIGHT -> UNOBSTRUCTED AFTERMATH!
    aAct = true;
    const g = guardArmsFor(a, plus);
    const aimSightW = plus(a.shoulders[1], 22 * aArm, -1 * aArm);
    const aimPullBackW = plus(a.shoulders[1], -7 * aArm, 10 * aArm);
    const aimPoleF = plus(a.shoulders[1], 4 * aArm, 15 * aArm);
    const aimPoleB = plus(a.shoulders[1], -10 * aArm, 14 * aArm);
    if (f <= 409) {
      setArmAnatomical(a, a0, 1, mix(g.g1W, aimSightW, coilEase(phase(f, 399, 404))), aimPoleF, R);
    } else if (f === 410) {
      const p410 = mix(aimSightW, aimPullBackW, 0.58);
      p410[1] += 6.5 * aArm;
      setArmAnatomical(a, a0, 1, p410, mix(aimPoleF, aimPoleB, 0.58), R);
    } else if (f <= 452) {
      const pbT = 0.58 + 0.42 * ease(phase(f, 411, 415));
      const curW1 = mix(aimSightW, aimPullBackW, pbT);
      curW1[1] += Math.sin(pbT * Math.PI) * 7.5 * aArm;
      setArmAnatomical(a, a0, 1, curW1, mix(aimPoleF, aimPoleB, pbT), R);
    } else {
      const calmW = clean ? plus(a.shoulders[1], 7 * aArm, 16 * aArm) : g.g1W;
      const calmP = clean ? plus(a.shoulders[1], -4.5 * aArm, 15.5 * aArm) : g.g1P;
      const curW1 = mix(aimPullBackW, calmW, aFinRelax);
      // Clean outward-downward arc prevents wrist passing through elbow (F459..461 flR >= 0.78!)
      curW1[0] += Math.sin(aFinRelax * Math.PI) * 7.0 * aArm;
      curW1[1] += Math.sin(aFinRelax * Math.PI) * 5.0 * aArm;
      setArmAnatomical(a, a0, 1, curW1, mix(aimPoleB, calmP, aFinRelax), R);
    }

    const coilFist = plus(a.hip, -(11.5 * aArm + aOppTug410 * 2.5), -3.5 * aArm + aDwellBreath * 0.35);
    const coilPole = plus(a.shoulders[0], -11.5 * aArm, 8.5 * aArm);
    const punchReachX = a.shoulders[0][0] + aFullReach;
    const punchTarget = clean && f <= 416
      ? [Math.max(punchReachX, b.head[0] - 2.0), aCleanY]
      : guard && f <= 415
        ? [Math.min(punchReachX + 2, b.fists[0][0] - 1.0), aCleanY]
        : [punchReachX, aCleanY];
    const punchPole = plus(a.shoulders[0], 8 * aArm, 13 * aArm);

    if (f <= 409) {
      const tc = coilEase(phase(f, 399, 404));
      setArmAnatomical(a, a0, 0, mix(g.g0W, coilFist, tc), mix(g.g0P, coilPole, tc), R);
    } else if (f === 410) {
      applySigPunch(a, a0, 0, mix(coilFist, punchTarget, 0.58), punchPole, {
        stretch: 0.14, gloveLen: 1.24, gloveWid: 1.12, drive: 1, sakuga: false,
      }, R);
    } else if (f <= 452) {
      const isSak = f >= 411 && f <= 413; // Strictly 3F (< 5F G3 limit!)
      const tremX = f >= 417 ? Math.sin((f - 417) * 0.65) * 0.45 * (1 - (f - 417) / 40) : 0;
      const tremY = f >= 417 ? aPostBreath * 0.40 : 0;
      applySigPunch(a, a0, 0, [punchTarget[0] + tremX, punchTarget[1] + tremY], punchPole, {
        stretch: isSak ? (f === 411 ? 0.32 : f === 412 ? 0.28 : 0.16) : 0,
        gloveLen: isSak ? (f === 411 ? 1.62 : f === 412 ? 1.54 : 1.32) : 1.0,
        gloveWid: isSak ? (f === 411 ? 1.42 : f === 412 ? 1.34 : 1.18) : 1.0,
        drive: 1, sakuga: isSak,
      }, R);
    } else {
      const endW = clean ? plus(a.hip, 4 * aArm, 6 * aArm + Math.sin((f - 452) * 0.12) * 0.35) : g.g0W;
      const endP = clean ? plus(a.shoulders[0], -3 * aArm, 16 * aArm) : g.g0P;
      const startW = [a.shoulders[0][0] + (uLenA + fLenA) * 0.96, aCleanY];
      const curW = mix(startW, endW, aFinRelax);
      curW[1] += Math.sin(aFinRelax * Math.PI) * 8.5 * aArm;
      setArmAnatomical(a, a0, 0, curW, mix(punchPole, endP, aFinRelax), R);
    }
  }

  // Aspinall defensive parries & flails when not actively punching
  if (!aAct) {
    const aParryW = Math.max(
      pulse(f, 92, 96, 102),
      pulse(f, 117, 120, 126),
      pulse(f, 143, 148, 155),
      pulse(f, 301, 306, 316),
      pulse(f, 338, 342, 349)
    );
    if (aParryW > 0.04) setCrossGuard(a, a0, aParryW, R, f >= 336 ? 2.5 : 0.5);
    else if (Math.max(aHit50, aHit66) > 0.15) gaFlailArms(a, a0, Math.max(aHit50, aHit66) * 0.65, R);
  }

  // ── CIRYL GANE (Slot 1, d = -1) ARMS (when not airborne-KO'd) ──
  if (!(clean && f >= 417)) {
    let bAct = false;
    if (f >= 44 && f <= 58) {
      // ACT 1 F50: Slip-Momentum Check Hook (j=1 — tight non-inverted boxing chamber!)
      bAct = applyTimedPunch(b, b0, 1, [a.head[0] + 4, a.head[1] + 4], plus(b.shoulders[1], -4, 14), f, 44, 47, 50, 52, 58, R, { cockDx: -1, cockDy: 7, stretch: 0.20, gloveLen: 1.34, sakuga: true });
    } else if (f >= 90 && f <= 103) {
      // ACT 2 F96: Staccato #2 — 81" Sniper Jab (j=1)!
      bAct = applyTimedPunch(b, b0, 1, [a.head[0] + 8, a.head[1] + 4], plus(b.shoulders[1], -4, 14), f, 90, 93, 96, 98, 103, R, { cockDx: 3, cockDy: 4 });
    } else if (f >= 114 && f <= 127) {
      // ACT 2 F120: Staccato #4 — Liver Counter Hook (j=1)!
      bAct = applyTimedPunch(b, b0, 1, [a.hip[0] + 7, a.hip[1] - 11], plus(b.shoulders[1], -2, 16), f, 114, 117, 120, 122, 127, R, { cockDx: -6, cockDy: 8, arcDy: 4 });
    } else if (f >= 141 && f <= 156) {
      // ACT 2 F148: Unmistakable Razor-Sharp Muay Thai Horizontal Spear Elbow (j=0) + Hip-Pull Counterbalance (j=1)!
      // Pure forward kinematics at 100% rest lengths: ELBOW TIP spears HIGH-FORWARD into Aspinall's guard while forearm folds
      // tightly BACK-HORIZONTAL below Gane's chin (glove tucked at rear ear/shoulder -> ZERO face overlap, ZERO glove wall!)
      const sh0 = b.shoulders[0];
      const uLenB = R.dist(b0.shoulders[0], b0.elbows[0]);
      const fLenB = R.dist(b0.elbows[0], b0.hands[0]);
      const fiLenB = R.dist(b0.hands[0], b0.fists[0]);
      let uAng, flexAng;
      if (f <= 145) {
        const tc = coilEase(phase(f, 141, 145));
        uAng = lerp(70, 98, tc);         // coils elbow down-back to load hip/torso torque
        flexAng = lerp(-114, -124, tc);
      } else if (f <= 148) {
        const tw = whipEase(phase(f, 145, 148));
        uAng = lerp(98, -14, tw);        // spears naked ELBOW POINT high-and-forward into Aspinall's guard!
        flexAng = lerp(-124, -156, tw);  // razor-tight acute fold back to shoulder/rear-ear (sinB=-0.41<0, face 100% clear!)
      } else if (f <= 150) {
        uAng = -14;
        flexAng = -156;
      } else {
        const tr = ease(phase(f, 150, 156));
        uAng = lerp(-14, 70, tr);
        flexAng = lerp(-156, -114, tr);
      }
      const uRad = uAng * Math.PI / 180;
      const fRad = (uAng + flexAng) * Math.PI / 180;
      const bd = -1;
      const finEl = [sh0[0] + bd * Math.cos(uRad) * uLenB, sh0[1] + Math.sin(uRad) * uLenB];
      const finW  = [finEl[0] + bd * Math.cos(fRad) * fLenB, finEl[1] + Math.sin(fRad) * fLenB];
      b.elbows[0] = finEl;
      b.hands[0] = finW;
      const fa = Math.atan2(finW[1] - finEl[1], (finW[0] - finEl[0]) * bd) * 180 / Math.PI;
      b.fistAngles[0] = fa;
      b.fists[0] = local(finW, bd, fa)(fiLenB, 0);
      if (f >= 147 && f <= 150) b.elbowAccent = { hand: 0, amount: f === 148 ? 1.30 : 0.85 };
      // Active opposite arm (j=1) counterbalance: rips cleanly down-back toward Gane's rear ribs/hip (visible torque!)
      const cbW = pulse(f, 142, 148, 156);
      const gb = guardArmsFor(b, plus);
      setArmAnatomical(b, b0, 1, mix(gb.g1W, plus(b.shoulders[1], 7 * bArm, 14 * bArm), cbW), mix(gb.g1P, plus(b.shoulders[1], 10 * bArm, 10 * bArm), cbW), R);
      bAct = true;
    } else if (f >= 180 && f <= 207) {
      // ★ ACT 3 F198: MUTUAL HEAVYWEIGHT CROSS-COUNTER CLASH! (Symmetric knuckle-to-knuckle center smash!)
      const clashY = Math.round((aCleanY + bCleanY) * 0.5);
      const clashPt = [Math.round((a.shoulders[0][0] + b.shoulders[0][0]) * 0.5) + 1, clashY];
      bAct = applyTimedPunch(b, b0, 0, clashPt, plus(b.shoulders[0], -4, 14), f, 180, 195, 198, 201, 207, R, { cockDx: -8, cockDy: 6, arcDy: 2.5, stretch: 0.22, gloveLen: 1.48, gloveWid: 1.28, sakuga: true });
    }

    if (!bAct) {
      const bParryW = Math.max(
        pulse(f, 20, 24, 30),
        pulse(f, 80, 84, 90),
        pulse(f, 104, 108, 114),
        pulse(f, 128, 132, 138),
        guard ? pulse(f, 405, 411, 456) : 0
      );
      const bKickCbW = Math.max(
        pulse(f, 59, 66, 74),
        pulse(f, 264, 270, 277),
        pulse(f, 336, 342, 350)
      );
      const bKneeCbW = pulse(f, 299, 306, 315);
      if (clean && f >= 411 && f <= 416) {
        const openP = clamp((f - 410) / 4, 0.35, 1);
        setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -(8 + 8 * openP), -4 + 2 * openP), plus(b.shoulders[0], 4, 13), R);
        setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -(5 + 9 * openP), 3 + 3 * openP), plus(b.shoulders[1], 5, 14), R);
      } else if (bKickCbW > 0.04) {
        applyKickCounterbalance(b, b0, bKickCbW, R, 1.0);
      } else if (bKneeCbW > 0.04) {
        applyKickCounterbalance(b, b0, bKneeCbW, R, 0.55);
      } else if (bParryW > 0.04) {
        setCrossGuard(b, b0, bParryW, R, f >= 128 && f <= 138 ? 1.5 : 0);
      } else if (Math.max(bHit164, bHit286, bHit366, bHit380, bHit394) > 0.15) {
        gaFlailArms(b, b0, Math.max(bHit164, bHit286, bHit366, bHit380, bHit394) * 0.65, R);
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. EXPRESSIONS (RESTRAINED ANTI-MANIC · ROAR <= 3.5% · CALM AFTERMATH!)
  // ═══════════════════════════════════════════════════════════════════════════
  const aBusy = (f >= 18 && f <= 42) || (f >= 78 && f <= 138) || (f >= 145 && f <= 172) || (f >= 184 && f <= 212) || (f >= 278 && f <= 348) || (f >= 358 && f <= 462);
  a.expression = (aHit50 > 0.35 || aHit66 > 0.35) ? 'hurt' : (f >= 139 && f <= 144 ? null : (aBusy ? 'fierce' : null));
  // Roar strictly ONLY on Mutual Clash (F197..201 = 5F) + Final Space-Shattering Overdrive (F410..417 = 8F) => 13F / 516F = 2.5% << 20%!
  a.roar = ((f >= 197 && f <= 201) || (f >= 410 && f <= 417)) ? 1 : 0;

  if (!(clean && f >= 417)) {
    const bHurtNow = (bHit164 > 0.30 || bHit286 > 0.30 || bHit366 > 0.25 || bHit380 > 0.25 || bHit394 > 0.20 || (clean && f >= 411));
    const bBusy = (f >= 46 && f <= 72) || (f >= 92 && f <= 156) || (f >= 184 && f <= 212) || (f >= 265 && f <= 350) || (guard && f >= 411 && f <= 430) || (evade && f >= 414 && f <= 424);
    b.expression = bHurtNow ? 'hurt' : (bBusy ? 'fierce' : null);
    b.hurt = bHurtNow ? 1 : 0;
    b.roar = ((f >= 197 && f <= 201) || (f >= 304 && f <= 309)) ? 1 : 0;
  }

  // Clean recovery to idle on non-KO branches (`guard`/`evade`)
  if (!clean && f >= 492) {
    a = blendToIdle(a, aIdle, phase(f, 492, 515));
    b = blendToIdle(b, bIdle, phase(f, 492, 515));
  }
  ensureShortsSafe(a, a0, 0, true, 18);
  ensureShortsSafe(a, a0, 1, true, 18);
  if (!(clean && f >= 417)) {
    ensureShortsSafe(b, b0, 0, true, 18);
    ensureShortsSafe(b, b0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, false, (clean && f >= 437));

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. DUAL-COLOR STICKMAN AFTERIMAGES, IMPACT FRAMES, CLASH POINT & FX PAYLOAD
  // ═══════════════════════════════════════════════════════════════════════════
  // Opt-in per-fighter colored flash-step afterimages (Aspinall = Electric Cyan, Gane = Crimson-Gold!)
  const customAfterimages = [];
  const aCyanDash = (f >= 14 && f <= 26) || (f >= 76 && f <= 85) || (f >= 104 && f <= 111) || (f >= 160 && f <= 167)
    || (f >= 195 && f <= 198) || (f >= 249 && f <= 265) || (f >= 320 && f <= 327) || (f >= 357 && f <= 368) || (f >= 409 && f <= 411);
  const bCrimDash = (f >= 34 && f <= 41) || (f >= 47 && f <= 53) || (f >= 63 && f <= 68) || (f >= 143 && f <= 151)
    || (f >= 195 && f <= 198) || (f >= 249 && f <= 265) || (f >= 299 && f <= 309) || (f >= 338 && f <= 345);
  if (aCyanDash) {
    customAfterimages.push({ slot: 0, delay: 3, color: '#0c4a6e', alpha: 0.24 });
    customAfterimages.push({ slot: 0, delay: 2, color: '#0284c7', alpha: 0.36 });
    customAfterimages.push({ slot: 0, delay: 1, color: '#7dd3fc', alpha: 0.54 });
  }
  if (bCrimDash) {
    customAfterimages.push({ slot: 1, delay: 3, color: '#4c0519', alpha: 0.24 });
    customAfterimages.push({ slot: 1, delay: 2, color: '#e11d48', alpha: 0.36 });
    customAfterimages.push({ slot: 1, delay: 1, color: '#facc15', alpha: 0.50 });
  }

  // Active impact/contact anchor point + dynamic trail
  let point = a.fists[0].slice();
  let trail = [];
  if (f >= 18 && f <= 30) { point = a.fists[1].slice(); trail = [plus(a.shoulders[1], -4, 4), point]; }
  else if (f >= 32 && f <= 44) { point = a.fists[0].slice(); trail = [plus(a.shoulders[0], -10, 2), point]; }
  else if (f >= 45 && f <= 57) { point = b.fists[1].slice(); trail = [plus(b.shoulders[1], 10, 4), plus(b.head, -4, 6), point]; }
  else if (f >= 59 && f <= 74) { point = b.feet[0].slice(); trail = [plus(b.knees[0], 10, 8), plus(b.ankles[0], 4, 2), point]; }
  else if (f >= 79 && f <= 90) { point = a.fists[0].slice(); trail = [plus(a.hip, -6, -4), point]; }
  else if (f >= 91 && f <= 102) { point = b.fists[1].slice(); trail = [plus(b.shoulders[1], 6, 4), point]; }
  else if (f >= 103 && f <= 115) { point = a.fists[0].slice(); trail = [plus(a.shoulders[0], -12, -4), plus(a.head, 4, -2), point]; }
  else if (f >= 115 && f <= 126) { point = b.fists[1].slice(); trail = [plus(b.hip, 8, -4), point]; }
  else if (f >= 127 && f <= 138) { point = a.fists[0].slice(); trail = [plus(a.hip, 2, 6), point]; }
  else if (f >= 142 && f <= 155) { point = b.elbows[0].slice(); trail = [plus(b.shoulders[0], 16, -2), plus(b.head, -4, 4), point]; }
  else if (f >= 158 && f <= 172) { point = a.fists[1].slice(); trail = [plus(a.shoulders[1], -8, 6), point]; }
  else if (f >= 193 && f <= 210) { point = [(a.fists[0][0] + b.fists[0][0]) * 0.5, (a.fists[0][1] + b.fists[0][1]) * 0.5]; trail = [plus(a.shoulders[0], -14, 2), point]; }
  else if (f >= 264 && f <= 277) { point = b.feet[0].slice(); trail = [plus(b.knees[0], 10, 6), point]; }
  else if (f >= 280 && f <= 294) { point = a.fists[0].slice(); trail = [plus(a.hip, -8, -4), point]; }
  else if (f >= 299 && f <= 315) { point = b.knees[0].slice(); trail = [plus(b.hip, 8, 12), point]; }
  else if (f >= 318 && f <= 334) { point = a.fists[0].slice(); trail = [plus(a.hip, -4, 10), point]; }
  else if (f >= 337 && f <= 350) { point = b.feet[0].slice(); trail = [plus(b.knees[0], 12, 10), point]; }
  else if (f >= 361 && f <= 373) { point = a.fists[1].slice(); trail = [plus(a.shoulders[1], -8, 4), point]; }
  else if (f >= 375 && f <= 386) { point = a.fists[0].slice(); trail = [plus(a.hip, -8, -4), point]; }
  else if (f >= 388 && f <= 399) { point = a.fists[1].slice(); trail = [plus(a.hip, 2, 8), point]; }
  else if (f >= 400 && f <= 432) { point = a.fists[0].slice(); trail = (f >= 410 && f <= 413) ? [plus(a.hip, -16, -4), plus(a.shoulders[0], 4, 2), point] : []; }
  else if (clean && f >= 433) { point = [b.hip[0], BUILD_MAT_Y - 2]; }

  // Pre-impact vacuum darkening on BOTH climaxes (Act 3 Dual Coil F184..197 & Act 5 Overdrive Coil F400..410!)
  const nuclearPreDarken = (f >= 184 && f <= 197)
    ? ease(phase(f, 184, 196)) * 0.40
    : (f >= 400 && f <= 410)
      ? (f <= 408 ? ease(phase(f, 400, 408)) * 0.48 : f === 409 ? 0.56 : 0.28)
      : 0;

  // Impact Frames — Strictly reserved for the TWO monumental climaxes (Act 3 Mutual Clash + Act 5 Final Finisher!)
  // Strictly ZERO consecutive 2F whiteouts (F199 = 1F dual B&W, F412 = 1F B&W)!
  let impactFrame = null;
  if (f === 198) {
    impactFrame = { mode: 'ink_void', phase: 0, ink: '#04060d', accent: '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08, dual: true };
  } else if (f === 199) {
    impactFrame = { mode: 'bw_invert', phase: 1, ink: '#05050a', accent: '#38bdf8', rim: '#f43f5e', cx: point[0], cy: point[1], rot: 0.0, dual: true };
  } else if (f === 200) {
    impactFrame = { mode: 'snap_back', phase: 3, ink: '#060a14', accent: '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.04 };
  } else if (clean && f === 411) {
    impactFrame = { mode: 'ink_void', phase: 0, ink: '#030812', accent: '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 };
  } else if (clean && f === 412) {
    impactFrame = { mode: 'bw_invert', phase: 1, ink: '#05050a', accent: '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.04 };
  } else if (clean && f === 413) {
    impactFrame = { mode: 'cyan_void', phase: 2, ink: '#041224', accent: '#38bdf8', rim: '#7dd3fc', cx: point[0], cy: point[1], rot: 0.0 };
  } else if ((clean && f === 414) || (guard && f === 411)) {
    impactFrame = { mode: 'snap_back', phase: 3, ink: '#040a16', accent: '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.06 };
  }

  // Bidirectional hitVictim routing for hitstop jitter, squash & flash!
  let hitVictim = 1;
  if (f >= 197 && f <= 203) hitVictim = 'both';
  else if ((f >= 49 && f <= 74) || (f >= 95 && f <= 102) || (f >= 119 && f <= 126) || (f >= 147 && f <= 154) || (f >= 269 && f <= 276) || (f >= 305 && f <= 312) || (f >= 341 && f <= 348)) {
    hitVictim = 0;
  }

  const defenderFlash = (f === 198) ? 0.22
    : (clean && f === 411) ? 0.88
    : (clean && f === 413) ? 0.36
    : (clean && f === 414) ? 0.26
    : (guard && f === 411) ? 0.32
    : ([50, 66, 164, 286, 306, 324, 366, 380, 394].includes(f) ? 0.42 : 0);
  const defenderFlashColor = (f === 413 || f === 198) ? '#e0f2fe' : '#ffffff';

  const hitstopJitter = (f >= 198 && f <= 202) ? (f % 2 ? 2.4 : -2.1)
    : (clean && f >= 411 && f <= 416) ? (f % 2 ? 2.6 : -2.3)
    : (clean && f >= 437 && f <= 439) ? (f % 2 ? 1.6 : -1.3)
    : (guard && f >= 411 && f <= 415) ? (f % 2 ? 1.8 : -1.5)
    : ([108, 148, 164, 306, 324, 394].some(hf => f >= hf && f <= hf + 2) ? (f % 2 ? 1.6 : -1.4) : 0);

  const defenderSquash = (f === 198 || f === 199) ? { sx: 0.86, sy: 1.14 }
    : (clean && f >= 411 && f <= 413) ? { sx: 0.84, sy: 1.16 }
    : (clean && f >= 414 && f <= 416) ? { sx: 0.88, sy: 1.12 }
    : (clean && f === 437) ? { sx: 1.14, sy: 0.86 }
    : (guard && (f === 411 || f === 412)) ? { sx: 0.88, sy: 1.12 }
    : null;

  const order = hitVictim === 0 ? [0, 1] : [1, 0];
  const layers = hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];

  return {
    poses: [a, b],
    point,
    contactMark: point,
    nuclearFist: a.fists[0].slice(),
    nuclearPreDarken,
    customAfterimages,
    trail,
    impactFrame,
    hitstopJitter,
    defenderSquash,
    defenderFlash,
    defenderFlashColor,
    hitVictim,
    response,
    order,
    layers,
  };
}

export function sampleDuelAspGaneOverdrive(data, looks, skill, f, beat, response, R) {
  if (skill.id === 'duel-asp-gane-stickman-overdrive') {
    return sampleAspGaneOverdrive(data, looks, f, beat, response, R);
  }
  return null;
}
