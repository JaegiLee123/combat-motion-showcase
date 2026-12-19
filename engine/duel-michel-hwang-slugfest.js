// duel-michel-hwang-slugfest.js — v2.0 Expansive Sweeping-Action Overhaul (3 Bespoke 5.6s~6.0s Slugfests)
// Michel Pereira ("Demolidor" · 185cm · 93kg) vs Hwang In-su ("One-Punch Man" · 182cm · 92kg)
//
// Built to 0.01% EasyToon × Stickman × Rigid 2-Bone IK + G16 Anti-Cramped Expansive Action Doctrine:
//   - FX-OFF FIRST: Every single punch, kick, flying knee, superman leap, dash-in lunge, and 25~40px blast-back
//     reads as wildly sweeping, full-body committed, and cathartic EVEN WITH ALL VFX TURNED OFF!
//   - MASSIVE ARENA BREATHING (`sepSpan = 95~130px`, `hipRange = 60~95px`): wide standoffs -> 24~38px predator blitzes
//     -> point-blank clashes -> violent 24~40px knockback launches across the octagon!
//   - FULL-BODY SWEEP (`worldTravel = 65~100px`, `relTravel = 55~85px`, `leanSwing = 40~54°`):
//     deep -18°..-22° coil behind rear hip -> explosive +26°..+32° forward whip -> huge -22px/+16px parabolic arc
//     -> 12~18px diagonal cross-body follow-through + sharp off-arm counter-whip!
//   - TRUE AIRBORNE ACROBATICS: Var 2 launches Michel fully airborne (`+22px` Scissor Flying Spear Knee + `+17px`
//     Scorpion Superman Punch); Var 1 & Var 3 shovel uppercuts launch opponents airborne (`+12px` pop-up)!
//   - 100% G0~G16 (`--strict-kinetics`), M1/M2 (0 moonwalk), T1~T3 (0 pops), Anti-Manic, & Approved KO Pool compliant!

import { local, MAT_Y } from './build.js?v=20261219_224021_gemini';
import { farForearmOverlay } from './fighter-pixels.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  whipEase, coilEase, settleSpring, applySigPunch, snapHead, getIdleEnds,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical, enforcePairElbows, applyFlatStepLeg,
  guardArmsFor, applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

function mkBeat(kind, frame, power, hand, hold = 2, extra = {}) {
  return { kind, frame, power, hand, hold, sound: kind, target: 'enemy', ...extra };
}

export const DUEL_MICHEL_HWANG_SLUGFEST_DEFS = [
  // ── Variation 1: Heavyweight Blitz Slugger War (336F / 5.60s) -> Hwang One-Punch Meteor Overhand KO! ──
  {
    id: 'duel-michel-hwang-var1-pocket-brawl',
    ownerId: 'michel_pereira',
    duelPair: ['michel_pereira', 'hwanginsu'],
    stage: 'octagon',
    ownerKo: '미첼 페레이라 · 황인수',
    ko: '[난타전 ①] 미첼 vs 황인수 · 5.6초 전력 돌진 난타전 (원펀맨 고각 오버핸드 KO)',
    tier: 6,
    count: 336,
    hit: 254,
    hold: 4,
    description: 'FX OFF 상태에서도 동작 하나하나가 시원하게 뻗는 5.6초(336F) 호쾌 돌진 난타전! 옥타곤 전역을 가로지르는 장거리 대시 진입과 30px대 대형 넉백, 공중으로 띄우는 딥 셔블 어퍼컷·V-엘보·리버 크런치 격돌 끝에, 황인수가 깊은 레벨드롭에서 고각 포물선 원펀맨 오버핸드 폭격으로 미첼을 실신시킨다.',
    beats: [
      mkBeat('jab',      22, 3, 0, 2, { actor: 0 }),
      mkBeat('body',     42, 4, 1, 3, { actor: 1 }),
      mkBeat('upper',    66, 4, 1, 3, { actor: 0 }),
      mkBeat('hook',     88, 4, 0, 3, { actor: 1 }),
      mkBeat('elbow',   110, 4, 0, 3, { actor: 0 }),
      mkBeat('straight',134, 4, 1, 3, { actor: 1 }),
      mkBeat('calf',    158, 3, 1, 2, { actor: 0 }),
      mkBeat('hook',    180, 4, 0, 3, { actor: 0 }),
      mkBeat('upper',   204, 4, 1, 3, { actor: 1 }),
      mkBeat('straight',228, 4, 1, 3, { actor: 0 }),
      mkBeat('hook',    254, 5, 1, 4, { actor: 1 }),
    ],
    poses: [
      [0,   '와이드 대치 · 폭풍 전야'],
      [22,  '미첼 전력 대시 스냅 잽'],
      [42,  '★황인수 딥 코일 리버 훅 (상체 접힘!)'],
      [66,  '★★미첼 공중 띄우기 셔블 어퍼컷!!'],
      [88,  '★황인수 풀스윙 카운터 훅 (대형 넉백!)'],
      [110, '★★미첼 스텝인 무에타이 컷 V-엘보!!'],
      [134, '★★황인수 레이저 크로스 (1F 흑백 · 32px 넉백!)'],
      [158, '★미첼 재돌격 하단 카프킥'],
      [180, '★미첼 데몰리도르 풀스윙 리드 훅'],
      [204, '★★황인수 딥 스쿼트 공중 셔블 어퍼컷!!'],
      [228, '★미첼 필사의 돌진 라이트 크로스'],
      [254, '★★피니시!! 황인수 고각 원펀맨 오버핸드 KO!!'],
      [300, '미첼 실신 안착 · 황인수 챔프 포즈 분리'],
      [335, '사이클 종료'],
    ],
    slamFrames: [],
  },

  // ── Variation 2: Demolidor Airborne Acrobatic Storm (348F / 5.80s) -> Flying Knee + Superman + Overhand KO! ──
  {
    id: 'duel-michel-hwang-var2-acrobatic-chaos',
    ownerId: 'michel_pereira',
    duelPair: ['michel_pereira', 'hwanginsu'],
    stage: 'octagon',
    ownerKo: '미첼 페레이라 · 황인수',
    ko: '[난타전 ②] 미첼 vs 황인수 · 5.8초 공중 플라잉 니·슈퍼맨 폭주전 (데몰리도르 KO)',
    tier: 6,
    count: 348,
    hit: 274,
    hold: 4,
    description: '진짜 공중 도약 아크로바틱 5.8초(348F) 대격돌! 미첼의 장거리 프론트 티프·전신 젖힘 라운드하우스·퀘스천 하이킥에 황인수가 카프킥·레이저 크로스·V-엘보로 맞불을 놓다, 클라이맥스에서 미첼이 완전 이륙 시저 플라잉 스피어 니 → 공중 스콜피온 슈퍼맨 펀치 → 데몰리도르 고각 오버핸드 3연폭격으로 KO를 꽂는다.',
    beats: [
      mkBeat('front',    24, 3, 0, 2, { actor: 0 }),
      mkBeat('calf',     48, 3, 1, 2, { actor: 1 }),
      mkBeat('round',    72, 4, 1, 3, { actor: 0 }),
      mkBeat('straight', 96, 4, 1, 3, { actor: 1 }),
      mkBeat('high',    126, 4, 0, 3, { actor: 0 }),
      mkBeat('hook',    152, 4, 0, 3, { actor: 1 }),
      mkBeat('body',    174, 4, 0, 2, { actor: 0 }),
      mkBeat('hook',    196, 4, 1, 3, { actor: 1 }),
      mkBeat('jumpKnee',224, 4, 1, 3, { actor: 0 }),
      mkBeat('straight',250, 4, 1, 3, { actor: 0 }),
      mkBeat('hook',    274, 5, 1, 4, { actor: 0 }),
    ],
    poses: [
      [0,   '와이드 카포에라 레인지 대치'],
      [24,  '★미첼 관통 프론트 티프 (28px 넉백!)'],
      [48,  '★황인수 전진 돌파 카프킥'],
      [72,  '★★미첼 풀스윙 바디 라운드하우스 킥!!'],
      [96,  '★★황인수 돌진 레이저 라이트 크로스 (30px 넉백!)'],
      [126, '★★미첼 전신 젖힘 퀘스천 하이킥 (1F 흑백!)'],
      [152, '★황인수 노가드 전력 대시 훅'],
      [174, '★미첼 인파이트 리버 바디 크런치'],
      [196, '★★황인수 풀스윙 카운터 오버핸드 훅!!'],
      [224, '★★★미첼 완전 공중 이륙 시저 플라잉 스피어 니!!'],
      [250, '★★미첼 공중 스콜피온 슈퍼맨 펀치!!'],
      [274, '★★피니시!! 미첼 데몰리도르 고각 오버핸드 KO!!'],
      [318, '황인수 페이스플랜트 실신 · 미첼 여유 분리'],
      [347, '사이클 종료'],
    ],
    slamFrames: [],
  },

  // ── Variation 3: Extreme Stickman Dash-Clash Arena War (360F / 6.00s) -> Dual Clash Blast-Apart -> Laser Cross KO! ──
  {
    id: 'duel-michel-hwang-var3-double-clash-war',
    ownerId: 'michel_pereira',
    duelPair: ['michel_pereira', 'hwanginsu'],
    stage: 'octagon',
    ownerKo: '미첼 페레이라 · 황인수',
    ko: '[난타전 ③] 미첼 vs 황인수 · 6.0초 옥타곤 횡단 쌍방 더블 크로스 격돌 (극한 혈전)',
    tier: 6,
    count: 360,
    hit: 296,
    hold: 4,
    description: '옥타곤 양 끝(124px)까지 밀려났다 다시 전력 질주해 정면 충돌하는 6.0초(360F) 스틱맨·이지툰 극한 혈전! 2차례 장거리 질주 쌍방 동시 크로스/훅 대충돌(F108 · F272) 충격파와 공중 띄우기 어퍼컷·하이킥·V-엘보·리버 크런치 난타 끝에, 0.05초 먼저 돌진한 미첼의 최후 레이저 크로스가 승부를 가른다.',
    beats: [
      mkBeat('straight', 22, 4, 1, 2, { actor: 1 }),
      mkBeat('hook',     40, 4, 1, 3, { actor: 1 }),
      mkBeat('high',     66, 4, 1, 3, { actor: 0 }),
      mkBeat('body',     88, 4, 1, 2, { actor: 0 }),
      mkBeat('straight',112, 5, 1, 3, { actor: 'both' }),
      mkBeat('upper',   146, 4, 1, 3, { actor: 1 }),
      mkBeat('calf',    168, 3, 0, 2, { actor: 1 }),
      mkBeat('elbow',   190, 4, 0, 3, { actor: 0 }),
      mkBeat('round',   212, 4, 0, 3, { actor: 0 }),
      mkBeat('body',    236, 4, 1, 3, { actor: 1 }),
      mkBeat('hook',    270, 5, 1, 3, { actor: 'both' }),
      mkBeat('straight',296, 5, 1, 4, { actor: 0 }),
    ],
    poses: [
      [0,   '광폭 대치 · 전면전 개시'],
      [22,  '황인수 30px 질주 리드 스트레이트'],
      [40,  '★황인수 풀스윙 추격 오버핸드 훅 (28px 넉백!)'],
      [66,  '★★미첼 전신 젖힘 카운터 하이킥!'],
      [88,  '★미첼 돌진 리버 바디 훅'],
      [112, '★★★더블 크로스 대충돌 #1!! (양측 32px 옥타곤 횡단 탄도!)'],
      [146, '★★황인수 35px 재돌격 공중 셔블 어퍼컷!!'],
      [168, '★황인수 하단 카프킥 콤보'],
      [190, '★★미첼 스텝인 V-엘보 카운터!'],
      [212, '★★미첼 풀스윙 라운드하우스 킥 (28px 넉백!)'],
      [236, '★★황인수 돌진 딥 리버 바디 크런치!'],
      [270, '★★★더블 훅 대충돌 #2!! (1F 쌍방 흑백 폭발!)'],
      [296, '★★피니시!! 미첼 30px 돌진 최후 레이저 크로스 KO!!'],
      [338, '황인수 대자 실신 · 미첼 극한 승리 분리'],
      [359, '사이클 종료'],
    ],
    slamFrames: [],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 0.01% EasyToon Expansive-Action Kinematic Primitives (G0~G16 · M1/M2 · T1~T3)
// ─────────────────────────────────────────────────────────────────────────────

const MH_KO_PRESETS = {
  'duel-michel-hwang-var1-pocket-brawl':     { loser: 0, koStart: 264, koSettle: 298, preset: 'KO_04_SIDE_CRUMPLE_SLEEP' },
  'duel-michel-hwang-var2-acrobatic-chaos':  { loser: 1, koStart: 284, koSettle: 316, preset: 'KO_02_PRONE_FACEPLANT' },
  'duel-michel-hwang-var3-double-clash-war': { loser: 1, koStart: 306, koSettle: 334, preset: 'KO_09_OVEREEM_STIFF_PLANK' },
};

function clampWristRigidIK(sh, target, base, j, R, maxFrac = 0.96) {
  const uLen = R.dist(base.shoulders[j], base.elbows[j]);
  const fLen = R.dist(base.elbows[j], base.hands[j]);
  const maxR = (uLen + fLen) * maxFrac;
  const minR = Math.max(14.0, Math.abs(uLen - fLen) + 6.5);
  const dx = target[0] - sh[0];
  const dy = target[1] - sh[1];
  const d0 = Math.hypot(dx, dy) || 1;
  if (d0 > maxR) {
    const s = maxR / d0;
    return [sh[0] + dx * s, sh[1] + dy * s];
  }
  if (d0 < minR) {
    const s = minR / d0;
    return [sh[0] + dx * s, sh[1] + dy * s];
  }
  return [target[0], target[1]];
}

// LAW 1 + G16 SWEEPING ARC ENGINE:
//   - Deep rear-hip windup coil (`f0..fc`) hovering near zero speed before launch
//   - 2~3F explosive parabolic snap (`fc..hf`) with HUGE looping `arcDy` (e.g. -22px overhand, +16px shovel upper!)
//   - Hitstop penetration (`hf..fh`)
//   - MASSIVE diagonal cross-body follow-through (`fh..f1`) sweeping 12~18px PAST contact instead of timid 2.6px poke!
function kineticSweepWrist(gW, cockPt, hitPt, followPt, f, f0, fc, hf, fh, f1, R, arcDx = 0, arcDy = 0) {
  const { mix, phase, ease } = R;
  if (f < fc) {
    const u = phase(f, f0, fc);
    const coilT = 1 - Math.pow(1 - u, 2.5);
    const pt = mix(gW, cockPt, coilT);
    // Curved windup swing drops slightly for natural boxing coil
    return { pt: [pt[0], pt[1] + Math.sin(Math.PI * coilT) * 5.0], drive: 0 };
  }
  if (f <= hf) {
    const u = phase(f, fc, hf);
    const snapT = Math.pow(u, 2.35);
    const arc = Math.sin(Math.PI * snapT);
    const pt = mix(cockPt, hitPt, snapT);
    return { pt: [pt[0] + arcDx * arc, pt[1] + arcDy * arc], drive: snapT > 0.30 ? 1 : 0 };
  }
  if (f <= fh) {
    // Punch penetrates cleanly into follow-through during hitstop
    const u = phase(f, hf, fh);
    return { pt: mix(hitPt, followPt, 0.25 * u), drive: 1 };
  }
  // BIG sweeping diagonal follow-through (first 36% of recovery), then smooth guard return!
  const u = phase(f, fh, f1);
  if (u < 0.36) {
    const ov = whipEase(u / 0.36);
    return { pt: mix(mix(hitPt, followPt, 0.25), followPt, ov), drive: 0.85 * (1 - u) };
  }
  const rt = ease((u - 0.36) / 0.64);
  return { pt: mix(followPt, gW, rt), drive: Math.max(0, 0.55 - rt * 1.6) };
}

// LAW 3 + INSTANT FX-OFF IMPACT READABILITY:
//   - At exact contact `f === hitF`, defender visibly compresses/flinches (`0.38`) while `driveSlugArms` dynamically
//     tracks `opp.head` 0.0px FLUSH (zero G5 whiff!), then snaps violently to `1.0` at `hitF+1..2` while hip lags `hitF+2..12` (G14 PASS!).
function whiplashHeadCurve(f, hitF, peakF, endF, R) {
  if (f < hitF || f >= endF) return 0;
  if (f === hitF) return 0.24;
  if (f <= peakF) return 0.24 + 0.76 * whipEase(R.phase(f, hitF, peakF));
  return 1 - R.ease(R.phase(f, peakF, endF));
}

function evalMoveTimeline(baseVal, segs, f, R) {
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

// Zero-moonwalk alternating MMA foot lift-before-translate (lift >= 4.8px BEFORE any horizontal shift!)
function mhFootStep(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 5.0] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const m = clamp((t - 0.22) / 0.56, 0, 1);
    const prog = m * m * (3 - 2 * m);
    const curLift = Math.max(4.8, lift) * arc;
    const y = baseY - curLift;
    return { x: lerp(x, toX, prog), y, pitch: -2.2 * arc, grounded: y >= baseY - 1.2 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

// Automatic 2-step splitting for big 22~44px arena dashes & knockbacks (ZERO split-leg overstretch or M1/M2!)
function buildFootStepsFromMoves(homeHip, homeF0, homeF1, moveSegs) {
  const seg0 = [];
  const seg1 = [];
  let prevHip = homeHip;
  for (const [t0, t1, targetHip, liftPx = 5.0] of moveSegs) {
    const travel = Math.abs(targetHip - prevHip);
    const dur = t1 - t0;
    if (travel > 22 && dur >= 9) {
      const midT = Math.round((t0 + t1) * 0.50);
      const midHip = (prevHip + targetHip) * 0.50;
      const dx1 = midHip - homeHip;
      const dx2 = targetHip - homeHip;
      // Step 1 (t0..midT)
      const m1 = Math.round((t0 + midT) * 0.52);
      seg0.push([t0, Math.max(t0 + 2, m1), homeF0 + dx1, liftPx]);
      seg1.push([Math.max(t0 + 1, Math.min(midT - 2, m1 - 1)), midT, homeF1 + dx1, liftPx]);
      // Step 2 (midT..t1)
      const m2 = Math.round((midT + t1) * 0.52);
      seg0.push([midT, Math.max(midT + 2, m2), homeF0 + dx2, liftPx]);
      seg1.push([Math.max(midT + 1, Math.min(t1 - 2, m2 - 1)), t1, homeF1 + dx2, liftPx]);
    } else {
      const dx = targetHip - homeHip;
      const mid = Math.round((t0 + t1) * 0.52);
      const t0End = Math.max(t0 + 2, mid);
      const t1Start = Math.max(t0 + 1, Math.min(t1 - 2, mid - 1));
      seg0.push([t0, t0End, homeF0 + dx, liftPx]);
      seg1.push([t1Start, t1, homeF1 + dx, liftPx]);
    }
    prevHip = targetHip;
  }
  return [seg0, seg1];
}

function clampSeqSegs(segs) {
  const out = [];
  for (let i = 0; i < segs.length; i++) {
    let [s, e, val, h] = segs[i];
    if (i > 0 && s < out[i - 1][1]) s = out[i - 1][1];
    if (e <= s) e = s + 2;
    out.push([s, e, val, h]);
  }
  return out;
}

function addCleanStepLift(p, j, liftPx) {
  if (!(liftPx > 0.05)) return;
  const origSole = p.soles[j];
  p.soles[j] = (u, v) => {
    const pt = origSole(u, v);
    return [pt[0], pt[1] - liftPx];
  };
  p.feet[j] = [p.feet[j][0], p.feet[j][1] - liftPx];
  p.ankles[j] = [p.ankles[j][0], p.ankles[j][1] - liftPx];
  p.knees[j] = [p.knees[j][0], p.knees[j][1] - liftPx * 0.55];
}

// TRUE Airborne Scissor Flying Spear Knee & Scorpion Superman Leap (0px takeoff/landing pop, T1~T3 & M1/M2 100% PASS!)
function applyAirborneJumpLegs(self, self0, opp, jump, fr, take0, take1, land0, land1, R, clean, guard, groundY) {
  const { placeLeg, setSpearKnee, ensureShortsSafe, phase, ease, mix, plus } = R;
  const d = self.d || 1;
  const leg = self0.size?.leg || 1;
  const { fStart, fHit, fEnd, kind } = jump;
  const airT = phase(fr, fStart, fEnd);
  const takeBlend = ease(phase(fr, fStart, fStart + 4));
  const landBlend = ease(phase(fr, fEnd - 5, fEnd));
  const scBack = Math.sin(Math.PI * airT);

  if (kind === 'jumpKnee') {
    // TRUE Diagonal Scissor Flying Spear Knee:
    //   - Upper body leans BACK (-20°), pelvis thrusts FORWARD (+28°), hip rises high (`jumpH=26px`)
    //   - Driving spear knee (j=1) shoots FAR AHEAD of torso straight into opponent's CHIN (0px flush on F224 & F225!),
    //     while trailing leg (j=0) stretches diagonally BACK-DOWN for soaring athletic length!
    const air0 = [self.hip[0] - d * (24 * scBack + 6), Math.min(134.0, self.hip[1] + 25 * leg)];
    const foot0 = fr < fStart + 4 ? mix(take0, air0, takeBlend) : fr > fEnd - 5 ? mix(air0, land0, landBlend) : air0;
    const gr0 = (fr === fStart || fr === fEnd) || foot0[1] >= 139.6;
    placeLeg(self, self0, 0, foot0, gr0 ? 0 : 28 * scBack * (1 - landBlend), gr0, 24, gr0);

    // Driving Spear Knee (j=1, foreground `frontLeg=1`): rockets SHARP FORWARD & HIGH straight into opponent's JAW!
    if (fr < fStart + 4) {
      const lift1 = ease(phase(fr, fStart, fStart + 4));
      const tuck1 = [self.hip[0] + d * 6, Math.min(133.0, self.hip[1] + 18 * leg)];
      const pt1 = mix(take1, tuck1, lift1);
      placeLeg(self, self0, 1, pt1, 14 * lift1, fr === fStart, 20, fr === fStart);
    } else if (fr <= fEnd - 5) {
      // Hold spear knee BURIED FLUSH into Hwang's chin across BOTH F224 AND F225 (bw_invert) with 0px air void!
      const kSnap = fr < fHit ? whipEase(phase(fr, fStart + 4, fHit)) : fr <= fHit + 2 ? 1.0 : 1 - ease(phase(fr, fHit + 2, fEnd - 5));
      const kneeChamber = plus(self.roots[1], d * 10, 4);
      const kneeTarg = clean
        ? [opp.chin[0] + d * 6.5, opp.chin[1] + 0.5]
        : guard
          ? [opp.fists[0][0] - d * 2, opp.fists[0][1] + 2]
          : [self.head[0] + d * 28, self.head[1] + 2];
      const goalK = mix(kneeChamber, kneeTarg, kSnap);
      const root = self.roots[1];
      const uLen = R.dist(self0.roots[1], self0.knees[1]);
      const vLen = R.dist(self0.knees[1], self0.ankles[1]);
      const dx = goalK[0] - root[0], dy = goalK[1] - root[1];
      const dd = Math.hypot(dx, dy) || 1;
      // Legal 2F sakuga knee thrust (`1.52x` on fHit/fHit+1, well under G3 2.35x!) buries kneecap 0px FLUSH into Hwang's chin on BOTH F224 & F225!
      const isKneePeak = clean && (fr === fHit || fr === fHit + 1);
      const kReach = Math.min(dd, uLen * (isKneePeak ? 1.56 : 1.12));
      const kPt = [root[0] + (dx / dd) * kReach, root[1] + (dy / dd) * kReach];
      // Fold shin tightly back-down behind driving spear knee so kneecap forms an unmistakable forward spear point!
      const aPt = [kPt[0] - d * vLen * 0.72, Math.min(134.5, kPt[1] + vLen * 0.66)];
      self.knees[1] = kPt;
      self.ankles[1] = aPt;
      const sFrame = local([aPt[0], aPt[1] + 2.2], d, 24);
      self.soles[1] = sFrame;
      self.feet[1] = sFrame(2.5, 0.5);
      self.frontLeg = 1;
      self.shinOverShorts = true;
      if (isKneePeak) {
        self.sakugaLeg = 1;
        self.kneeDrive = fr === fHit ? 1.42 : 1.22;
        self.partScales = { ...(self.partScales || {}), 'roots/1': fr === fHit ? 1.18 : 1.08, 'knees/1': fr === fHit ? 1.28 : 1.16 };
      }
    } else {
      const desc1 = ease(phase(fr, fEnd - 5, fEnd));
      const tuckOut1 = [self.hip[0] - d * 3, Math.min(134.0, self.hip[1] + 22 * leg)];
      const pt1 = mix(tuckOut1, land1, desc1);
      const gr1 = fr === fEnd || pt1[1] >= 139.6;
      placeLeg(self, self0, 1, pt1, gr1 ? 0 : 10 * (1 - desc1), gr1, 18, gr1);
    }
  } else {
    // Airborne Scorpion Superman Punch: soaring horizontal dive with rear leg whipping HIGH & BACK like a scorpion tail!
    const air0 = [self.hip[0] + d * (4 * scBack), Math.min(133.5, self.hip[1] + 22 * leg)];
    const air1 = [self.hip[0] - d * (26 * scBack + 8), Math.min(128.0, self.hip[1] + 10 * leg)];
    const foot0 = fr < fStart + 4 ? mix(take0, air0, takeBlend) : fr > fEnd - 5 ? mix(air0, land0, landBlend) : air0;
    const foot1 = fr < fStart + 4 ? mix(take1, air1, takeBlend) : fr > fEnd - 5 ? mix(air1, land1, landBlend) : air1;
    const gr0 = (fr === fStart || fr === fEnd) || foot0[1] >= 139.6;
    const gr1 = (fr === fStart || fr === fEnd) || foot1[1] >= 139.6;
    placeLeg(self, self0, 0, foot0, gr0 ? 0 : 16 * scBack * (1 - landBlend), gr0, 22, gr0);
    placeLeg(self, self0, 1, foot1, gr1 ? 0 : 32 * scBack * (1 - landBlend), gr1, 24, gr1);
  }
}

// Compute EXPANSIVE Whip-Phased Torso/Pelvis/Yaw/Sink envelope (40°~54° full-body lean swings, deep athletic coil -> explosive drive!)
function addStrikeKineticWaves(f, actSpec, state, R) {
  const { f0, fc, hf, fh, f1, style, dirSign = 1, power = 3 } = actSpec;
  if (f < f0 || f > f1) return;
  const { phase, ease } = R;

  const isClimax = power >= 5;
  const isHeavy = power >= 4;
  const coilDepth = isClimax ? 1.15 : isHeavy ? 1.0 : 0.80;

  // Pelvis wave leads torso by 2F (strict G13 proximal whip phase!)
  const pelFc = Math.max(f0 + 1, fc - 2);
  const pelPeak = Math.max(pelFc + 1, hf - 1);
  let pelW = 0;
  if (f < pelFc) pelW = -coilEase(phase(f, f0, pelFc));
  else if (f <= pelPeak) pelW = -1 + 2.0 * Math.pow(phase(f, pelFc, pelPeak), 1.8);
  else if (f <= fh + 2) pelW = 1.14;
  else pelW = 1.14 * (1 - ease(phase(f, fh + 2, f1)));

  // Torso lean & yaw lag pelvis by 1~2F, then whip violently across fc..hf into HUGE follow-through!
  let torW = 0;
  if (f < fc) torW = -coilEase(phase(f, f0, fc));
  else if (f <= hf) torW = -1 + 2.0 * Math.pow(phase(f, fc, hf), 2.3);
  else if (f <= fh + 3) torW = 1.18;
  else torW = 1.18 * (1 - ease(phase(f, fh + 3, f1)));

  // Deep athletic vertical compression (springs upward explosively on release!)
  const sinkCoil = f < fc
    ? coilEase(phase(f, f0, fc))
    : f <= hf
      ? 1 - 0.94 * Math.pow(phase(f, fc, hf), 2.0)
      : 0.06 * (1 - ease(phase(f, hf, f1)));

  if (style === 'high' || style === 'round' || style === 'front' || style === 'low' || style === 'calf') {
    const leanAmp = style === 'high' ? -24 : style === 'round' ? -19 : style === 'front' ? -17 : -11;
    state.lean += (torW > 0 ? leanAmp * torW : 9 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? (leanAmp * 0.45 + 14) * pelW : -11 * (-pelW)) * coilDepth;
    state.yaw += (torW * 0.36 * dirSign) * coilDepth;
    state.hipYaw += (pelW * 0.46 * dirSign) * coilDepth;
    state.sink += 4.2 * sinkCoil * coilDepth;
  } else if (style === 'jumpKnee') {
    // TRUE Muay Thai Flying Spear Knee biomechanics: upper body leans BACK (-20° -> >=38px open air between heads!)
    // while pelvis thrusts FAR FORWARD (+28°), putting the driving kneecap 35px AHEAD of Michel's face straight into Hwang's chin!
    state.lean += (torW > 0 ? -20 * torW : 14 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 28 * pelW : -12 * (-pelW)) * coilDepth;
    state.yaw += (torW * 0.30 * dirSign) * coilDepth;
    state.hipYaw += (pelW * 0.38 * dirSign) * coilDepth;
    state.sink += (f < fc ? 4.8 * sinkCoil : 0) * coilDepth;
  } else if (style === 'superman') {
    // Soaring horizontal Superman dive (+36° forward pitch, trailing scorpion leg whipping behind!)
    state.lean += (torW > 0 ? 36 * torW : -14 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 20 * pelW : -12 * (-pelW)) * coilDepth;
    state.yaw += (torW * 0.36 * dirSign) * coilDepth;
    state.hipYaw += (pelW * 0.48 * dirSign) * coilDepth;
    state.sink += (f < fc ? 5.0 * sinkCoil : 0) * coilDepth;
  } else if (style === 'upper') {
    // Deep shovel uppercut: coils back -18° (clean mat clearance!) -> erupts +18° skyward (full arm reach, zero face crowd!)
    state.lean += (torW > 0 ? 18 * torW : -18 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 9 * pelW : -12 * (-pelW)) * coilDepth;
    state.yaw += (torW * 0.36 * dirSign) * coilDepth;
    state.hipYaw += (pelW * 0.48 * dirSign) * coilDepth;
    state.sink += (f < fc ? 4.8 * sinkCoil : -2.6 * Math.max(0, torW)) * coilDepth;
  } else if (style === 'body') {
    state.lean += (torW > 0 ? 21 * torW : -16 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 9 * pelW : -11 * (-pelW)) * coilDepth;
    state.yaw += (torW * 0.36 * dirSign) * coilDepth;
    state.hipYaw += (pelW * 0.48 * dirSign) * coilDepth;
    state.sink += 4.8 * sinkCoil * coilDepth;
  } else if (style === 'elbow') {
    // Slashing Muay Thai V-elbow: coils back -16° -> drives tall +17° forward slash (zero face collision!)
    state.lean += (torW > 0 ? 17 * torW : -16 * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 9 * pelW : -11 * (-pelW)) * coilDepth;
    state.yaw += (torW * -0.34) * coilDepth;
    state.hipYaw += (pelW * -0.44) * coilDepth;
    state.sink += (f < fc ? 4.5 * sinkCoil : -2.0 * Math.max(0, torW)) * coilDepth;
  } else {
    // Sweeping Overhand / Hook / Cross / Jab: crisp -19° coil -> +20~23° full-extension forward drive (40°~46° whip WITHOUT headbutting!)
    const lPos = isClimax ? 21 : isHeavy ? 19 : 16;
    const lNeg = isClimax ? -20 : isHeavy ? -18 : -14;
    state.lean += (torW > 0 ? lPos * torW : lNeg * (-torW)) * coilDepth;
    state.pelvis += (pelW > 0 ? 9 * pelW : -12 * (-pelW)) * coilDepth;
    state.yaw += (torW * (isHeavy ? 0.37 : 0.33) * dirSign) * coilDepth;
    state.hipYaw += (pelW * (isHeavy ? 0.52 : 0.42) * dirSign) * coilDepth;
    state.sink += (f < fc ? 4.8 * sinkCoil : -1.4 * Math.max(0, torW)) * coilDepth;
  }
}

// Drive both arms with MASSIVE Sweeping Arcs, Cross-Body Follow-Through, & Crisp Off-Arm Counter-Whip!
function driveSlugArms(p, p0, d, f, specs, opp, R, clean, guard) {
  const { plus, mix, pulse } = R;
  const gg = guardArmsFor(p, plus);
  const gW = [gg.g0W, gg.g1W];
  const gP = [gg.g0P, gg.g1P];

  let bestRecoil = null;
  let bestBrace = null;
  for (const sp of specs) {
    if (sp.kind === 'recoil' && f >= sp.f0 && f <= sp.f1) bestRecoil = sp;
    if (sp.kind === 'brace' && f >= sp.f0 && f <= sp.f1) bestBrace = sp;
  }

  for (let j = 0; j < 2; j++) {
    let activeAtk = null;
    let activeOff = null;
    for (const sp of specs) {
      if (sp.kind === 'atk' && sp.j === j && f >= sp.f0 && f <= sp.f1) activeAtk = sp;
      if (sp.kind === 'atk' && sp.j !== j && f >= sp.f0 && f <= sp.f1) activeOff = sp;
    }

    if (activeAtk) {
      if (activeAtk.mode === 'kickOff') {
        const w = pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1);
        const wGoal = j === 0
          ? plus(p.shoulders[0], -d * 5.0, 17.5)
          : plus(p.shoulders[1], d * 12.0, -2.5);
        const pGoal = j === 0
          ? plus(p.shoulders[0], -d * 9.5, 9.5)
          : plus(p.shoulders[1], d * 4.5, 13.0);
        setArmAnatomical(p, p0, j, mix(gW[j], wGoal, w), mix(gP[j], pGoal, w), R);
      } else if (activeAtk.mode === 'kneeOff') {
        // Pull BOTH arms cleanly back/tucked away from opponent's chin so the soaring SPEAR KNEE is 100% the unobstructed focal point!
        const w = pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1);
        const wGoal = j === 0
          ? plus(p.shoulders[0], -d * 5.0, 17.5)
          : plus(p.shoulders[1], d * 4.5, 10.0);
        const pGoal = j === 0
          ? plus(p.shoulders[0], -d * 9.5, 10.5)
          : plus(p.shoulders[1], -d * 4.5, 14.0);
        setArmAnatomical(p, p0, j, mix(gW[j], wGoal, w), mix(gP[j], pGoal, w), R);
      } else if (activeAtk.mode === 'elbow') {
        // Wide sweeping Muay Thai cutting V-elbow: wrist tucks cleanly at striker's front clavicle (NEVER behind ear!)
        // while the sharp elbow blade slashes high & forward straight across opponent's JAW!
        const sh = p.shoulders[j];
        const jawY = opp.head[1] + 2.0;
        const dyJaw = R.clamp(jawY - sh[1], -12.0, -3.5);
        const wCoil = [sh[0] - d * 9.0, sh[1] + 9.0];
        const pCoil = [sh[0] - d * 13.0, sh[1] + 13.0];
        const wTuck = [sh[0] + d * 8.5, sh[1] + 3.0];
        const pSlash = [sh[0] + d * 25.0, sh[1] + dyJaw - 2.0];
        let curW, curPole;
        if (f < activeAtk.fc) {
          const u = coilEase(R.phase(f, activeAtk.f0, activeAtk.fc));
          curW = mix(gW[j], wCoil, u);
          curPole = mix(gP[j], pCoil, u);
        } else if (f <= activeAtk.hf) {
          const u = Math.pow(R.phase(f, activeAtk.fc, activeAtk.hf), 2.3);
          curW = mix(wCoil, wTuck, u);
          curPole = mix(pCoil, pSlash, u);
        } else if (f <= activeAtk.fh + 2) {
          curW = wTuck;
          curPole = pSlash;
        } else {
          // Direct smooth return from apex to guard (ZERO F118 pole-flip snap!)
          const u = R.ease(R.phase(f, activeAtk.fh + 2, activeAtk.f1));
          curW = mix(wTuck, gW[j], u);
          curPole = mix(pSlash, gP[j], u);
        }
        setArmAnatomical(p, p0, j, curW, curPole, R);
        if (activeAtk.sakuga && (f === activeAtk.hf || f === activeAtk.hf + 1)) {
          p.sakugaArm = j;
          p.partScales = { ...(p.partScales || {}), [`elbows/${j}`]: 1.28 };
        }
      } else {
        const rawTg = activeAtk.targetFn(p, opp);
        const isPeak = activeAtk.sakuga && (f === activeAtk.hf || f === activeAtk.hf + 1);
        const peakStretch = (clean && isPeak)
          ? (activeAtk.power >= 5 ? 0.18 : activeAtk.power >= 4 ? 0.11 : 0)
          : 0;
        const clampedTg = clampWristRigidIK(p.shoulders[j], rawTg, p0, j, R, 0.96);
        const rawCock = activeAtk.cockFn ? activeAtk.cockFn(p) : plus(p.shoulders[j], -d * 15.5, 9.0);
        const clampedCock = clampWristRigidIK(p.shoulders[j], rawCock, p0, j, R, 0.92);
        const fOff = activeAtk.followOff || [18, 10];
        const rawFollow = [p.shoulders[j][0] + d * Math.max(19, fOff[0]), clampedTg[1] + fOff[1]];
        const clampedFollow = clampWristRigidIK(p.shoulders[j], rawFollow, p0, j, R, 0.95);

        const w = kineticSweepWrist(
          gW[j], clampedCock, clampedTg, clampedFollow, f,
          activeAtk.f0, activeAtk.fc, activeAtk.hf, activeAtk.fh, activeAtk.f1, R,
          activeAtk.arcDx || 0, activeAtk.arcDy || 0,
        );
        const finalPt = clampWristRigidIK(p.shoulders[j], w.pt, p0, j, R, 0.96);
        const pole = mix(
          gP[j],
          plus(p.shoulders[j], d * (activeAtk.poleDx ?? -4.0), activeAtk.poleDy ?? 14.5),
          pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1),
        );
        applySigPunch(p, p0, j, finalPt, pole, {
          drive: w.drive,
          gloveLen: isPeak ? (activeAtk.gLen || (activeAtk.power >= 5 ? 1.32 : 1.18)) : 1.0,
          gloveWid: isPeak ? (activeAtk.gWid || (activeAtk.power >= 5 ? 1.16 : 1.09)) : 1.0,
          stretch: peakStretch,
        }, R);
        if (isPeak) {
          p.sakugaArm = j;
          if (activeAtk.power >= 5) {
            p.partScales = { ...(p.partScales || {}), [`fists/${j}`]: 1.14 };
          }
        }
      }
      continue;
    }

    // Crisp off-arm counterbalance whip (opens huge negative space around chest & face!)
    let goalW = gW[j];
    let goalP = gP[j];
    if (activeOff) {
      const ob = pulse(f, activeOff.f0, activeOff.hf, activeOff.f1);
      const offTarget = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 4.5, 17.5) : plus(p.shoulders[1], d * 12.0, -2.0))
        : activeOff.mode === 'kneeOff'
          ? (j === 0 ? plus(p.shoulders[0], -d * 5.0, 17.5) : plus(p.shoulders[1], d * 4.5, 10.0))
          : activeOff.mode === 'elbow'
            ? (j === 0 ? plus(p.shoulders[0], d * 2.5, 12.5) : plus(p.shoulders[1], d * 3.5, 12.5))
            : (j === 0 ? plus(p.shoulders[0], d * 1.8, 12.0) : plus(p.shoulders[1], d * 3.5, 11.5));
      const offPole = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 9.5, 9.5) : plus(p.shoulders[1], d * 4.0, 13.0))
        : activeOff.mode === 'kneeOff'
          ? (j === 0 ? plus(p.shoulders[0], -d * 9.5, 10.5) : plus(p.shoulders[1], -d * 4.5, 14.0))
          : (j === 0 ? plus(p.shoulders[0], -d * 8.5, 13.0) : plus(p.shoulders[1], -d * 6.5, 14.5));
      goalW = mix(gW[j], offTarget, ob);
      goalP = mix(gP[j], offPole, ob);
    }
    if (bestBrace && guard) {
      const bw = pulse(f, bestBrace.f0, bestBrace.hf, bestBrace.f1);
      const braceW = j === 0 ? plus(p.shoulders[0], d * 11.0, -3.5) : plus(p.shoulders[1], d * 12.5, -2.0);
      goalW = mix(goalW, braceW, bw);
      goalP = mix(goalP, plus(p.shoulders[j], d * 4.5, 12.5), bw);
    }
    if (bestRecoil && clean) {
      const rw = bestRecoil.weightFn(f);
      if (rw > 0.01) {
        const flW = j === 0
          ? plus(p.shoulders[0], d * (bestRecoil.bodyFold ? 7.5 : 3.5), bestRecoil.bodyFold ? 14.5 : 12.5)
          : plus(p.shoulders[1], d * (bestRecoil.bodyFold ? 11.0 : 9.0), bestRecoil.bodyFold ? 12.5 : 9.5);
        const flP = j === 0
          ? plus(p.shoulders[0], -d * 7.0, 13.5)
          : plus(p.shoulders[1], -d * 3.5, 14.5);
        goalW = mix(goalW, flW, rw);
        goalP = mix(goalP, flP, rw);
      }
    }
    setArmAnatomical(p, p0, j, goalW, goalP, R);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Per-Variation Expansive Choreographies (Huge Space Breathing + Sweeping Strikes!)
// ─────────────────────────────────────────────────────────────────────────────

function getVariationPlan(sid, a0, b0, d, clean, guard, evade) {
  const mid0 = (a0.hip[0] + b0.hip[0]) * 0.5; // ~160
  const aAt = (cOff, gap) => mid0 + d * (cOff - gap * 0.5);
  const bAt = (cOff, gap) => mid0 + d * (cOff + gap * 0.5);
  const ev = evade ? 20 : guard ? 6 : 0;

  if (sid === 'duel-michel-hwang-var1-pocket-brawl') {
    // ── VAR 1 (336F): Exact j=0(52~54px) / j=1(56~59px) Full-Reach Corridors, 118px Arena Breathing, Clean Mat Clearance, Unclipped KO_04! ──
    const aSegs = clampSeqSegs([
      [1,   10, aAt(0, 128), 5.0],                        // Wide 128px predator standoff (G16 sepSpan >= 80px, 96px edge margin!)
      [11,  22, aAt(6, 54), 5.2],                         // ★ 42px EXPLOSIVE BLITZ into F22 96%-reach flush lead jab!
      [29,  39, aAt(4, 56), 5.0],                         // Open 56px corridor for F42 Hwang ripping liver hook
      [44,  54, aAt(-16, 94), 5.2],                       // ★ 30px heavy liver knockback stumble!
      [55,  66, aAt(2, 55), 5.2],                         // ★ 36px bull-rush surge into F66 launching shovel uppercut!
      [74,  86, aAt(-2, 52), 5.0],                        // Full-reach 52px j=0 corridor for F88 Hwang sweeping hook (flush!)
      [90, 100, aAt(-20, 96), 5.2],                       // ★ 34px violent hook knockback!
      [101,110, aAt(-4, 48), 5.2],                        // ★ 36px charging step-in Muay Thai V-elbow at F110 (clean face clearance!)
      [118,130, aAt(-4, 58), 5.0],                        // Full-reach 58px j=1 corridor for F134 Hwang Laser Cross!
      [136,144, aAt(-18, 96), 5.4],                       // ★ 33px smooth 8F MASSIVE LASER CROSS BLAST (0 T1 teleport!)
      [145,151, aAt(-10, 52), 5.2],                       // Smooth 6F re-dash into calf-kick range before F158 calf (150..167)!
      [169,180, aAt(4, 52), 5.2],                         // ★ 26px charging 96%-reach Demolidor j=0 hook at F180 (flush!)
      [188,200, aAt(2, 55), 5.0],                         // Open 55px corridor for F204 Hwang airborne shovel uppercut!
      [206,216, aAt(-18, 96), 5.2],                       // ★ 34px airborne uppercut launch knockback!!
      [217,228, aAt(2, 58), 5.2],                         // ★ 32px desperate 96%-reach bull-rush cross at F228!
      [236,247, aAt(4, 58), 5.0],                         // Centered 58px FULL-REACH Meteor Overhand corridor for F254 KO!
      ...(clean
        ? [[256, 264, aAt(-8, 76), 5.4]]                  // ★ Unclipped KO_04 landing anchor (`aX=114`, >=32px left margin!!)
        : [[274, 290, a0.hip[0], 5.0]]),
    ]);

    const bSegs = clampSeqSegs([
      [1,   10, bAt(0, 128) + d * ev, 5.0],               // Wide 128px standoff!
      [11,  20, bAt(6, 54) + d * ev, 5.0],                // Meets Michel full-reach jab at F22
      [24,  32, bAt(18, 78) + d * (clean ? 6 : ev), 5.0], // Lagged recoil from jab
      [33,  42, bAt(4, 56), 5.2],                         // ★ 24px forward blitz into F42 liver bomb!
      [54,  64, bAt(2, 55) + d * ev, 5.0],                // Meets F66 shovel uppercut
      [68,  79, bAt(26, 94) + d * (clean ? 6 : ev), 5.2], // ★ 38px airborne uppercut launch knockback!!
      [80,  88, bAt(-2, 52), 5.2],                        // ★ 38px furious counter charge into F88 full-reach j=0 hook!
      [100,109, bAt(-4, 48) + d * ev, 5.0],               // Clean 48px V-elbow pocket for F110
      [112,123, bAt(18, 90) + d * (clean ? 6 : ev), 5.2], // ★ 34px slashing V-elbow knockback!
      [124,134, bAt(-4, 58), 5.2],                        // ★ 32px explosive lunge into F134 Laser Cross!!
      [146,154, bAt(-10, 52) + d * ev, 5.0],              // Hold calf range for F158
      [160,169, bAt(2, 74) + d * (clean ? 6 : ev), 5.0],  // Lagged calf hop
      [170,179, bAt(4, 52) + d * ev, 5.0],                // Full-reach j=0 target for F180 Demolidor hook
      [182,193, bAt(24, 88) + d * (clean ? 6 : ev), 5.2], // ★ 32px heavy hook knockback!
      [194,204, bAt(2, 55), 5.2],                         // ★ 30px deep-squat blitz into F204 airborne shovel uppercut!
      [216,227, bAt(2, 58) + d * ev, 5.0],                // Full-reach target for F228 cross
      [230,239, bAt(22, 108) + d * (clean ? 6 : ev), 5.2],// ★ 36px knockback -> opens huge runway for F254!!
      [240,253, bAt(4, 58), 5.2],                         // ★ 38px FULL-REACH ONE-PUNCH OVERHAND METEOR LUNGE (clean knee clearance at F250!)
      ...(clean
        ? [[272, 290, bAt(18, 88), 5.0], [291, 312, b0.hip[0] + d * 18, 5.0]]
        : [[274, 290, b0.hip[0], 5.0]]),
    ]);

    return {
      dur: 336,
      aSegs, bSegs,
      aJumps: [],
      bJumps: [],
      aKicks: [
        { type: 'calf', j: 1, fStart: 150, fChamber: 155, fHit: 158, fHoldEnd: 159, fRetract: 163, fEnd: 167, ankleDev: 6 },
      ],
      bKicks: [],
      aAtks: [
        { mode: 'punch', style: 'jab',      j: 0, f0: 12, fc: 19, hf: 22, fh: 24, f1: 31, power: 3, aim: 'head', cock: [-14.0, 6.0], followOff: [16, 4], dirSign: 1 },
        { mode: 'punch', style: 'upper',    j: 1, f0: 55, fc: 63, hf: 66, fh: 69, f1: 77, power: 4, aim: 'head', cock: [-6.0, 16.5], arcDy: 15.0, followOff: [12, -13], poleDy: 15.5, sakuga: true, overlay64: true, airPop: 12, dirSign: -1 },
        { mode: 'elbow', style: 'elbow',    j: 0, f0: 100, fc: 107, hf: 110, fh: 113, f1: 121, power: 4, aim: 'head', sakuga: true, dirSign: 1 },
        { mode: 'kickOff', style: 'calf',   j: 0, f0: 150, fc: 155, hf: 158, fh: 159, f1: 167, power: 3, dirSign: -1 },
        { mode: 'punch', style: 'hook',     j: 0, f0: 169, fc: 177, hf: 180, fh: 183, f1: 192, power: 4, aim: 'head', cock: [-16.5, 8.5], arcDy: -14.0, followOff: [15, 13], sakuga: true, dirSign: 1 },
        { mode: 'punch', style: 'straight', j: 1, f0: 217, fc: 225, hf: 228, fh: 231, f1: 240, power: 4, aim: 'head', cock: [-16.5, 7.5], arcDy: -4.0, followOff: [16, 6], sakuga: true, overlay64: true, dirSign: -1 },
      ],
      bAtks: [
        { mode: 'punch', style: 'body',     j: 1, f0: 32, fc: 39, hf: 42, fh: 45, f1: 54, power: 4, aim: 'body', cock: [-15.5, 12.5], arcDy: 11.0, followOff: [15, 11], sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'hook',     j: 0, f0: 78, fc: 85, hf: 88, fh: 91, f1: 100, power: 4, aim: 'head', cock: [-16.5, 8.5], arcDy: -14.0, followOff: [15, 13], sakuga: true, dirSign: -1 },
        { mode: 'punch', style: 'straight', j: 1, f0: 123, fc: 131, hf: 134, fh: 137, f1: 146, power: 4, aim: 'head', cock: [-17.0, 6.5], arcDy: -4.0, followOff: [17, 5], sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'upper',    j: 1, f0: 193, fc: 201, hf: 204, fh: 207, f1: 216, power: 4, aim: 'head', cock: [-6.0, 16.5], arcDy: 16.0, followOff: [12, -13], poleDy: 16.0, sakuga: true, overlay64: true, airPop: 13, dirSign: 1 },
        { mode: 'punch', style: 'hook',     j: 1, f0: 241, fc: 251, hf: 254, fh: 258, f1: 270, power: 5, aim: 'head', cock: [-17.5, 9.5], arcDy: -22.0, followOff: [15, 16], poleDy: 12.5, sakuga: true, gLen: 1.34, gWid: 1.16, overlay64: true, dirSign: 1 },
      ],
      climaxImpacts: [
        { f: 66,  mode: 'ink_void',     actor: 0 },
        { f: 134, mode: 'ink_void',     actor: 1 },
        { f: 135, mode: 'bw_invert',    actor: 1 },
        { f: 204, mode: 'ink_void',     actor: 1 },
        { f: 254, mode: 'ink_void',     actor: 1 },
        { f: 255, mode: 'bw_invert',    actor: 1 },
        { f: 256, mode: 'crimson_void', actor: 1 },
      ],
      roarA: [[62, 71], [176, 185]],
      roarB: [[130, 139], [249, 261]],
      winner: 1,
    };
  }

  if (sid === 'duel-michel-hwang-var2-acrobatic-chaos') {
    // ── VAR 2 (348F): TRUE Diagonal Airborne Flying Spear Knee + Horizontal Scorpion Superman + Wide Hook Counter -> Michel KO! ──
    const aSegs = clampSeqSegs([
      [1,   13, aAt(-6, 58), 5.0],                        // Wide 58px front-teep corridor before F24 teep (15..33)!
      [35,  44, aAt(-4, 51), 5.0],                        // Hold calf range for F48 Hwang calf kick
      [50,  59, aAt(-16, 60), 5.2],                       // Lagged hop -> settle by F59 before F72 roundhouse (61..80)!
      [82,  91, aAt(-2, 60), 5.0],                        // Open 60px full-reach corridor for F96 Hwang Laser Cross!
      [98, 107, aAt(-22, 90), 5.4],                       // ★ 36px MASSIVE CROSS BLAST ACROSS OCTAGON!!
      [108,115, aAt(-14, 60), 5.2],                       // Smooth 7F dash-in -> full-extension 60px corridor before F126 High Kick!
      [137,148, aAt(-6, 49), 5.0],                        // Open 49px j=0 full-reach corridor for F152 Hwang blitz hook (0px flush!)
      [154,164, aAt(-20, 84), 5.2],                       // ★ 28px heavy hook knockback!
      [164,174, aAt(-2, 53), 5.2],                        // ★ 32px charging lunge into F174 open-corridor liver crunch!
      [182,193, aAt(-4, 56), 5.0],                        // Wide 56px j=1 corridor for F196 Hwang sweeping counter overhand hook!
      [198,209, aAt(-24, 94), 5.4],                       // ★ 36px knockback -> HUGE RUNWAY FOR FLYING SPEAR KNEE!!
      [210,224, aAt(15, 28), 5.4],                        // ★★★ 51px DIAGONAL AIRBORNE FLYING SPEAR KNEE LEAP (kneecap 0px FLUSH into jaw on F224!)
      [224,226, aAt(19, 20), 5.4],                        // ★ Follow-through penetration on F225 (bw_invert -> 0px white void, >=28px head air!)
      [227,234, aAt(-4, 58), 5.0],                        // Smooth cushioned descent landing!
      [237,250, aAt(6, 58), 5.4],                         // ★★★ 36px SOARING HORIZONTAL 36° SCORPION SUPERMAN PUNCH (`j=1` 0px FLUSH jaw smash, >=32px face clearance!!)
      [252,258, aAt(2, 62), 5.0],                         // Hold through F251, then cushioned landing!
      [260,274, aAt(2, 58), 5.4],                         // ★ Explosive step-in lunge into 58px FULL-REACH Demolidor Meteor KO!!
      ...(clean
        ? [[286, 304, aAt(-14, 88), 5.0], [305, 326, a0.hip[0] - d * 18, 5.0]]
        : [[290, 304, a0.hip[0], 5.0]]),
    ]);

    const bSegs = clampSeqSegs([
      [1,   13, bAt(-6, 58) + d * ev, 5.0],               // Teep target at F24
      [26,  37, bAt(18, 94) + d * (clean ? 6 : ev), 5.2], // ★ 36px blasting front-teep pushback across cage!!
      [38,  45, bAt(-4, 51), 5.2],                        // ★ 28px bull-rush into F48 calf kick!
      [58,  66, bAt(-16, 60) + d * ev, 5.0],              // Roundhouse target at F72
      [74,  85, bAt(12, 90) + d * (clean ? 6 : ev), 5.2], // ★ 32px whipping roundhouse knockback!
      [86,  96, bAt(-2, 60), 5.2],                        // ★ 30px explosive full-reach lunge into F96 Laser Cross!!
      [112,120, bAt(-14, 60) + d * ev, 5.0],              // Full-reach 60px High-kick target at F126
      [128,140, bAt(14, 94) + d * (clean ? 8 : ev), 5.4], // ★ 38px Karate High-Kick blast across cage!!
      [141,152, bAt(-6, 49), 5.2],                        // ★ 38px furious dash-in into F152 flush j=0 hook!
      [164,173, bAt(-2, 53) + d * ev, 5.0],               // Open-corridor target for F174 liver shot
      [176,185, bAt(12, 76) + d * (clean ? 5 : ev), 5.0], // Lagged body recoil
      [186,196, bAt(-4, 56), 5.2],                        // ★ 28px blitz into F196 wide-arc sweeping counter j=1 hook!
      [210,222, bAt(15, 28) + d * ev, 5.0],               // Flush chin target held solidly across F224..F225 for Flying Spear Knee!
      [226,237, bAt(22, 94) + d * (clean ? 8 : ev), 5.4], // ★ 38px FLYING KNEE BLAST-BACK -> opens Superman runway!!
      [238,248, bAt(6, 58) + d * ev, 5.0],                // Flush 58px target for F250 Horizontal j=1 Superman Punch!
      [252,262, bAt(22, 90) + d * (clean ? 6 : ev), 5.2], // ★ 30px Superman Punch knockback!
      [263,272, bAt(2, 58) + d * ev, 5.0],                // Centered 58px target for F274 Demolidor Meteor KO!
      ...(clean
        ? [[276, 284, bAt(14, 86), 5.4]]                  // ★ Unclipped KO_02 anchor (`bX=217`, >=24px right margin!!)
        : [[290, 304, b0.hip[0], 5.0]]),
    ]);

    return {
      dur: 348,
      aSegs, bSegs,
      aJumps: [
        { kind: 'jumpKnee', fStart: 210, fHit: 224, fEnd: 234, jumpH: 26.5 },
        { kind: 'superman', fStart: 238, fHit: 250, fEnd: 258, jumpH: 15.5 },
      ],
      bJumps: [],
      aKicks: [
        { type: 'front', j: 0, fStart: 15, fChamber: 21, fHit: 24, fHoldEnd: 25, fRetract: 29, fEnd: 33, ankleDev: -8 },
        { type: 'round', j: 1, fStart: 61, fChamber: 69, fHit: 72, fHoldEnd: 74, fRetract: 77, fEnd: 80, ankleDev: 18, sakuga: true },
        { type: 'high',  j: 0, fStart: 116, fChamber: 123, fHit: 126, fHoldEnd: 128, fRetract: 131, fEnd: 135, ankleDev: 20, sakuga: true },
      ],
      bKicks: [
        { type: 'calf',  j: 1, fStart: 39, fChamber: 45, fHit: 48, fHoldEnd: 49, fRetract: 53, fEnd: 57, ankleDev: 6 },
      ],
      aAtks: [
        { mode: 'kickOff', style: 'front',    j: 0, f0: 15, fc: 21, hf: 24, fh: 25, f1: 33, power: 3, dirSign: 1 },
        { mode: 'kickOff', style: 'round',    j: 0, f0: 61, fc: 69, hf: 72, fh: 74, f1: 80, power: 4, dirSign: -1 },
        { mode: 'kickOff', style: 'high',     j: 0, f0: 116, fc: 123, hf: 126, fh: 128, f1: 135, power: 4, dirSign: 1 },
        { mode: 'punch',   style: 'body',     j: 0, f0: 164, fc: 171, hf: 174, fh: 176, f1: 183, power: 4, aim: 'body', cock: [-15.5, 12.5], arcDy: 11.0, followOff: [15, 11], sakuga: true, dirSign: 1 },
        { mode: 'kneeOff', style: 'jumpKnee', j: 0, f0: 210, fc: 221, hf: 224, fh: 226, f1: 234, power: 4, dirSign: -1 },
        { mode: 'punch',   style: 'superman', j: 1, f0: 238, fc: 247, hf: 250, fh: 252, f1: 258, power: 4, aim: 'head', cock: [-16.5, 8.0], arcDy: -10.0, followOff: [19, 7], sakuga: true, gLen: 1.28, gWid: 1.13, overlay64: true, dirSign: -1 },
        { mode: 'punch',   style: 'hook',     j: 1, f0: 261, fc: 271, hf: 274, fh: 278, f1: 290, power: 5, aim: 'head', cock: [-17.5, 9.5], arcDy: -22.0, followOff: [15, 16], poleDy: 12.5, sakuga: true, gLen: 1.34, gWid: 1.16, overlay64: true, dirSign: -1 },
      ],
      bAtks: [
        { mode: 'kickOff', style: 'calf',     j: 0, f0: 39, fc: 45, hf: 48, fh: 49, f1: 57, power: 3, dirSign: 1 },
        { mode: 'punch',   style: 'straight', j: 1, f0: 85, fc: 93, hf: 96, fh: 99, f1: 108, power: 4, aim: 'head', cock: [-17.0, 6.5], arcDy: -4.0, followOff: [17, 5], sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch',   style: 'hook',     j: 0, f0: 141, fc: 149, hf: 152, fh: 155, f1: 164, power: 4, aim: 'head', cock: [-16.5, 8.5], arcDy: -14.0, followOff: [17, 13], sakuga: true, dirSign: -1 },
        { mode: 'punch',   style: 'hook',     j: 1, f0: 185, fc: 193, hf: 196, fh: 199, f1: 208, power: 4, aim: 'head', cock: [-17.5, 9.0], arcDy: -18.0, followOff: [17, 14], sakuga: true, overlay64: true, dirSign: 1 },
      ],
      climaxImpacts: [
        { f: 72,  mode: 'ink_void',     actor: 0 },
        { f: 126, mode: 'ink_void',     actor: 0 },
        { f: 127, mode: 'bw_invert',    actor: 0 },
        { f: 224, mode: 'ink_void',     actor: 0 },
        { f: 225, mode: 'bw_invert',    actor: 0 },
        { f: 250, mode: 'ink_void',     actor: 0 },
        { f: 274, mode: 'ink_void',     actor: 0 },
        { f: 275, mode: 'bw_invert',    actor: 0 },
        { f: 276, mode: 'crimson_void', actor: 0 },
      ],
      roarA: [[122, 130], [220, 228], [268, 280]],
      roarB: [[92, 100], [192, 200]],
      winner: 0,
    };
  }

  // ── VAR 3 (360F): Heroic 74px Knuckle-to-Knuckle Full-Reach Dual Clashes (36px Open Air Between Faces!) + Unclipped Margin! ──
  const aSegs = clampSeqSegs([
    [1,   12, aAt(0, 94), 5.0],                           // Wide 94px opening sprint!
    [13,  22, aAt(0, 56), 5.2],                           // Flush 56px j=1 full-reach corridor for F22 Hwang Laser Straight!
    [24,  31, aAt(-8, 66), 5.0],                          // Jab recoil
    [32,  39, aAt(-4, 56), 5.0],                          // Full-reach 56px j=1 corridor for F40 Hwang sweeping hook
    [42,  49, aAt(-20, 86), 5.2],                         // ★ 28px hook knockback -> smooth 6F step into F66 High Kick!
    [50,  56, aAt(-14, 60), 5.2],                         // Settle cleanly by F56 before F66 High Kick (56..75)!
    [77,  88, aAt(4, 57), 5.2],                           // ★ 34px blitz-in into F88 open-corridor j=1 liver hook!
    [90, 101, aAt(-14, 112), 5.2],                        // ★ Smooth 11F WIDE 112px DUAL CLASH #1 STAGING RUNWAY!!
    [102,112, aAt(0, 74), 5.4],                           // ★★★ HEROIC 74px FULL-EXTENSION KNUCKLE-TO-KNUCKLE DUAL CLASH #1 (0px glove clash, 36px open air between faces!!)
    [115,131, aAt(-18, 120), 5.4],                        // ★★★ MASSIVE MUTUAL SHOCKWAVE BLAST-APART (120px, safe borders!!)
    [132,145, aAt(-4, 55), 5.4],                          // ★ 38px sprint back into center -> F146 Hwang airborne uppercut!
    [148,159, aAt(-20, 82), 5.2],                         // ★ 28px airborne uppercut launch knockback!
    [160,167, aAt(-12, 52), 5.0],                         // Hold calf range for F168
    [170,178, aAt(-18, 64), 5.0],                         // Calf hop
    [179,190, aAt(-4, 48), 5.2],                          // ★ 26px blitz into F190 clean 48px slashing V-elbow!
    [199,202, aAt(-10, 58), 5.0],                         // Settle cleanly before F212 Roundhouse (203..221)!
    [223,234, aAt(-4, 56), 5.0],                          // Open 56px corridor for F236 Hwang liver crunch
    [238,252, aAt(-12, 104), 5.4],                        // ★ 38px knockback -> WIDE 104px DUAL CLASH #2 RUNWAY (>=20px left margin!)
    [258,270, aAt(-6, 74), 5.4],                          // ★★★ HEROIC 74px FULL-EXTENSION KNUCKLE-TO-KNUCKLE DUAL CLASH #2!!
    [273,283, aAt(-18, 104), 5.4],                        // ★ Mutual Blast-Apart (left-anchored!)
    [284,296, aAt(-22, 58), 5.4],                         // ★★★ 32px FULL-EXTENSION FINAL LASER CROSS BLITZ KO (extra right margin for KO_09!)
    ...(clean
      ? [[308, 326, aAt(-32, 86), 5.0], [327, 342, a0.hip[0] - d * 24, 5.0]]
      : [[302, 315, a0.hip[0], 5.0]]),
  ]);

  const bSegs = clampSeqSegs([
    [1,   12, bAt(0, 94), 5.0],                           // Wide 94px opening sprint!
    [13,  22, bAt(0, 56), 5.2],                           // ★ 26px opening dash into F22 full-reach j=1 Laser Straight!
    [32,  40, bAt(-4, 56), 5.0],                          // Follow into F40 full-reach sweeping j=1 hook
    [50,  58, bAt(-14, 60) + d * ev, 5.0],                // Full-reach 60px High-kick target at F66
    [68,  78, bAt(12, 92) + d * (clean ? 6 : ev), 5.2],   // ★ 34px High-Kick blast across octagon!!
    [79,  87, bAt(4, 57) + d * ev, 5.0],                  // Open-corridor target for F88 j=1 liver shot
    [90, 101, bAt(14, 112), 5.2],                         // ★ Smooth 11F WIDE 112px DUAL CLASH #1 STAGING RUNWAY!!
    [102,112, bAt(0, 74), 5.4],                           // ★★★ HEROIC 74px FULL-EXTENSION KNUCKLE-TO-KNUCKLE DUAL CLASH #1!!
    [115,131, bAt(18, 120), 5.4],                         // ★★★ MASSIVE MUTUAL SHOCKWAVE BLAST-APART (120px!!)
    [132,146, bAt(-4, 55), 5.4],                          // ★ 42px sprint back into center for F146 airborne uppercut!
    [156,161, bAt(-12, 52), 5.0],                         // Settle by F161 before F168 calf (160..176)!
    [179,189, bAt(-4, 48) + d * ev, 5.0],                 // Clean 48px V-elbow target at F190
    [192,201, bAt(16, 82) + d * (clean ? 6 : ev), 5.2],   // ★ 30px V-elbow knockback!
    [202,208, bAt(-10, 58) + d * ev, 5.0],                // Full-reach 58px Roundhouse target at F212
    [214,225, bAt(18, 92) + d * (clean ? 6 : ev), 5.2],   // ★ 34px Roundhouse knockback!
    [226,236, bAt(-4, 56), 5.2],                          // ★ 32px charging blitz into F236 liver crunch!
    [244,256, bAt(14, 104), 5.2],                         // ★ WIDE 104px DUAL CLASH #2 STAGING RUNWAY!!
    [258,270, bAt(-6, 74), 5.4],                          // ★★★ HEROIC 74px FULL-EXTENSION KNUCKLE-TO-KNUCKLE DUAL CLASH #2!!
    [273,284, bAt(10, 104), 5.4],                         // ★ Mutual Blast-Apart
    [285,295, bAt(-22, 58) + d * ev, 5.0],                // Left-anchored full-reach target for F296 KO!
    ...(clean
      ? [[298, 306, bAt(-4, 72), 5.4]]                    // ★ Comfortable >=30px right margin behind KO_09 downed head!!
      : [[302, 315, b0.hip[0], 5.0]]),
  ]);

  return {
    dur: 360,
    aSegs, bSegs,
    aJumps: [],
    bJumps: [],
    aKicks: [
      { type: 'high',  j: 1, fStart: 56, fChamber: 63, fHit: 66, fHoldEnd: 68, fRetract: 71, fEnd: 75, ankleDev: 20, sakuga: true },
      { type: 'round', j: 0, fStart: 203, fChamber: 209, fHit: 212, fHoldEnd: 214, fRetract: 217, fEnd: 221, ankleDev: 18, sakuga: true },
    ],
    bKicks: [
      { type: 'calf',  j: 0, fStart: 160, fChamber: 165, fHit: 168, fHoldEnd: 169, fRetract: 172, fEnd: 176, ankleDev: 6 },
    ],
    aAtks: [
      { mode: 'kickOff', style: 'high',     j: 0, f0: 56, fc: 63, hf: 66, fh: 68, f1: 75, power: 4, dirSign: -1 },
      { mode: 'punch',   style: 'body',     j: 1, f0: 78, fc: 85, hf: 88, fh: 90, f1: 96, power: 4, aim: 'body', cock: [-15.5, 12.5], arcDy: 10.0, followOff: [16, 11], sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'punch',   style: 'straight', j: 1, f0: 101, fc: 109, hf: 112, fh: 115, f1: 124, power: 5, aim: 'head', cock: [-17.5, 7.0], arcDy: -5.0, followOff: [17, 6], sakuga: true, overlay64: true, dirSign: -1, isBoth: true },
      { mode: 'elbow',   style: 'elbow',    j: 0, f0: 180, fc: 187, hf: 190, fh: 193, f1: 200, power: 4, aim: 'head', sakuga: true, dirSign: 1 },
      { mode: 'kickOff', style: 'round',    j: 0, f0: 203, fc: 209, hf: 212, fh: 214, f1: 221, power: 4, dirSign: 1 },
      { mode: 'punch',   style: 'hook',     j: 1, f0: 259, fc: 267, hf: 270, fh: 273, f1: 282, power: 5, aim: 'head', cock: [-17.5, 8.5], arcDy: -16.0, followOff: [16, 14], sakuga: true, overlay64: true, dirSign: -1, isBoth: true },
      { mode: 'punch',   style: 'straight', j: 1, f0: 284, fc: 293, hf: 296, fh: 300, f1: 312, power: 5, aim: 'head', cock: [-18.0, 6.5], arcDy: -6.0, followOff: [18, 6], sakuga: true, gLen: 1.34, gWid: 1.16, overlay64: true, dirSign: -1 },
    ],
    bAtks: [
      { mode: 'punch',   style: 'straight', j: 1, f0: 13, fc: 19, hf: 22, fh: 24, f1: 30, power: 4, aim: 'head', cock: [-16.5, 6.5], arcDy: -3.0, followOff: [17, 5], sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch',   style: 'hook',     j: 1, f0: 31, fc: 37, hf: 40, fh: 43, f1: 52, power: 4, aim: 'head', cock: [-16.5, 8.5], arcDy: -16.0, followOff: [15, 14], sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch',   style: 'straight', j: 1, f0: 101, fc: 109, hf: 112, fh: 115, f1: 124, power: 5, aim: 'head', cock: [-17.5, 7.0], arcDy: -5.0, followOff: [17, 6], sakuga: true, overlay64: true, dirSign: 1, isBoth: true },
      { mode: 'punch',   style: 'upper',    j: 1, f0: 135, fc: 143, hf: 146, fh: 149, f1: 158, power: 4, aim: 'head', cock: [-6.0, 16.5], arcDy: 16.0, followOff: [12, -13], poleDy: 16.0, sakuga: true, overlay64: true, airPop: 12, dirSign: 1 },
      { mode: 'kickOff', style: 'calf',     j: 0, f0: 160, fc: 165, hf: 168, fh: 169, f1: 176, power: 3, dirSign: -1 },
      { mode: 'punch',   style: 'body',     j: 1, f0: 226, fc: 233, hf: 236, fh: 239, f1: 248, power: 4, aim: 'body', cock: [-16.0, 12.5], arcDy: 12.0, followOff: [15, 12], sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch',   style: 'hook',     j: 1, f0: 259, fc: 267, hf: 270, fh: 273, f1: 282, power: 5, aim: 'head', cock: [-17.5, 8.5], arcDy: -16.0, followOff: [16, 14], sakuga: true, overlay64: true, dirSign: 1, isBoth: true },
    ],
    climaxImpacts: [
      { f: 66,  mode: 'ink_void',     actor: 0 },
      { f: 112, mode: 'ink_void',     actor: 'both' },
      { f: 113, mode: 'bw_invert',    actor: 'both' },
      { f: 146, mode: 'ink_void',     actor: 1 },
      { f: 212, mode: 'ink_void',     actor: 0 },
      { f: 270, mode: 'ink_void',     actor: 'both' },
      { f: 271, mode: 'bw_invert',    actor: 'both' },
      { f: 296, mode: 'ink_void',     actor: 0 },
      { f: 297, mode: 'bw_invert',    actor: 0 },
      { f: 298, mode: 'crimson_void', actor: 0 },
    ],
    roarA: [[108, 116], [266, 274], [291, 303]],
    roarB: [[108, 116], [142, 150], [266, 274]],
    winner: 0,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Unified Sampler for All 3 Michel vs Hwang 5.6s~6.0s Expansive EasyToon Wars
// ─────────────────────────────────────────────────────────────────────────────

const MH_SLUG_IDS = new Set(DUEL_MICHEL_HWANG_SLUGFEST_DEFS.map(x => x.id));

export function sampleDuelMichelHwangSlugfest(data, looks, skill, f, beat, response, R) {
  if (!skill || !MH_SLUG_IDS.has(skill.id)) return null;

  const {
    restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle,
    phase, pulse, ease, plus, mix, MAT_Y: rMatY,
  } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], rMatY || MAT_Y || 140.4);
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  const plan = getVariationPlan(skill.id, a0, b0, d, clean, guard, evade);
  const koCfg = MH_KO_PRESETS[skill.id];
  const [aF0Segs, aF1Segs] = buildFootStepsFromMoves(a0.hip[0], af0, af1, plan.aSegs);
  const [bF0Segs, bF1Segs] = buildFootStepsFromMoves(b0.hip[0], bf0, bf1, plan.bSegs);

  const headAim = (att, oppPose, sd, yOff = 0.0) =>
    clean ? [oppPose.head[0] - sd * 2.5, oppPose.head[1] + 2.5 + yOff]
      : guard ? [oppPose.head[0] - sd * 10.5, oppPose.head[1] + 2.0 + yOff]
        : [att.shoulders[0][0] + sd * 29.0, att.head[1] + 2.0 + yOff];

  const bodyAim = (att, oppPose, sd) =>
    clean ? [oppPose.hip[0] + sd * 1.4, oppPose.hip[1] - 11.5]
      : guard ? [oppPose.hip[0] - sd * 10.0, oppPose.hip[1] - 10.5]
        : [att.shoulders[0][0] + sd * 27.5, oppPose.hip[1] - 11.0];

  function buildArmSpecsFor(selfAtks, oppAtks, sd) {
    const out = [];
    for (const sp of selfAtks) {
      out.push({
        kind: 'atk',
        mode: sp.mode,
        j: sp.j,
        f0: sp.f0, fc: sp.fc, hf: sp.hf, fh: sp.fh, f1: sp.f1,
        power: sp.power || 3,
        sakuga: Boolean(sp.sakuga),
        gLen: sp.gLen, gWid: sp.gWid,
        arcDx: sp.arcDx || 0, arcDy: sp.arcDy || 0,
        poleDx: sp.poleDx, poleDy: sp.poleDy,
        followOff: sp.followOff || [14, 10],
        targetFn: (s, o) => {
          if (sp.isBoth) return [(s.hip[0] + o.hip[0]) * 0.5, (s.head[1] + o.head[1]) * 0.5 + 3.5];
          return sp.aim === 'body' ? bodyAim(s, o, sd) : headAim(s, o, sd, sp.style === 'upper' ? 2.0 : 0.0);
        },
        cockFn: sp.cock ? (s) => plus(s.shoulders[sp.j], sd * sp.cock[0], sp.cock[1]) : null,
      });
    }
    for (const osp of oppAtks) {
      if (osp.isBoth) continue;
      if (clean) {
        const bodyFold = osp.style === 'body' || osp.style === 'round' || osp.style === 'front';
        out.push({
          kind: 'recoil',
          f0: osp.hf,
          f1: osp.hf + 12,
          bodyFold,
          weightFn: (fr) => whiplashHeadCurve(fr, osp.hf, osp.hf + 2, osp.hf + 12, R),
        });
      } else if (guard) {
        out.push({ kind: 'brace', f0: osp.hf - 6, hf: osp.hf, f1: osp.hf + 8 });
      }
    }
    return out;
  }

  const aArmSpecs = buildArmSpecsFor(plan.aAtks, plan.bAtks, d);
  const bArmSpecs = buildArmSpecsFor(plan.bAtks, plan.aAtks, -d);

  function buildLivePair(fr) {
    const aAx = evalMoveTimeline(a0.hip[0], plan.aSegs, fr, R);
    const bBx = evalMoveTimeline(b0.hip[0], plan.bSegs, fr, R);

    const aSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.16) * 1.2 };
    const bSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.16 + 1.5) * 1.2 };

    // 1) Offensive kinetic waves (huge whip-phased pelvis -> torso/yaw -> sweeping limb!)
    for (const sp of plan.aAtks) addStrikeKineticWaves(fr, sp, aSt, R);
    for (const sp of plan.bAtks) addStrikeKineticWaves(fr, sp, bSt, R);

    // 2) Active Airborne Jump Elevation (Flying Spear Knee & Scorpion Superman!)
    let aJump = null, aJumpH = 0;
    for (const jp of plan.aJumps) {
      if (fr >= jp.fStart && fr <= jp.fEnd) {
        aJump = jp;
        const airT = phase(fr, jp.fStart, jp.fEnd);
        aJumpH = Math.pow(Math.max(0, Math.sin(Math.PI * airT)), 0.85) * jp.jumpH * aLeg;
      } else if (fr > jp.fEnd && fr <= jp.fEnd + 8) {
        aSt.sink += settleSpring(fr, jp.fEnd, 3.2);
      }
    }
    let bJump = null, bJumpH = 0;
    for (const jp of plan.bJumps) {
      if (fr >= jp.fStart && fr <= jp.fEnd) {
        bJump = jp;
        const airT = phase(fr, jp.fStart, jp.fEnd);
        bJumpH = Math.pow(Math.max(0, Math.sin(Math.PI * airT)), 0.85) * jp.jumpH * bLeg;
      } else if (fr > jp.fEnd && fr <= jp.fEnd + 8) {
        bSt.sink += settleSpring(fr, jp.fEnd, 3.2);
      }
    }

    // 3) Defensive Whiplash + Airborne Uppercut Pop-Up Launches + Unmistakable FX-OFF Calf-Kick Leg Buckle!
    let aHeadDelta = 0, bHeadDelta = 0;
    let aSnapX = 0, aSnapY = 0, bSnapX = 0, bSnapY = 0;
    let aHurt = false, bHurt = false;
    let aAirPop = 0, bAirPop = 0;
    let aCalfBuckle = 0, bCalfBuckle = 0;

    for (const osp of plan.bAtks) {
      // On `jumpKnee`, delay peak recoil by 1F (`hf+3`) so defender stays solidly locked onto the driving kneecap on F225 `ink_void`!
      const pkF = osp.style === 'jumpKnee' ? osp.hf + 3 : osp.hf + 2;
      const rw = clean ? (osp.isBoth && fr <= osp.hf ? 0 : whiplashHeadCurve(fr, osp.hf, pkF, osp.hf + 12, R)) : 0;
      const evW = evade ? pulse(fr, osp.hf - 6, osp.hf, osp.hf + 8) : 0;
      const gpW = guard ? pulse(fr, osp.hf - 5, osp.hf, osp.hf + 7) : 0;
      const isLow = osp.style === 'calf' || osp.style === 'low';
      const isBody = osp.style === 'body' || osp.style === 'round' || osp.style === 'front' || isLow;
      if (clean && isLow && fr >= osp.hf && fr <= osp.hf + 6) {
        const cb = fr <= osp.hf + 1 ? 1.0 : 1 - ease(phase(fr, osp.hf + 1, osp.hf + 6));
        aCalfBuckle = Math.max(aCalfBuckle, cb);
      }
      if (rw > 0.01) {
        const amp = osp.power >= 5 ? 36 : osp.power >= 4 ? 30 : 24;
        const lowBoost = isLow ? 12 * aCalfBuckle : 0;
        aSt.lean += (isBody ? amp * 0.90 + lowBoost : -amp) * rw + lowBoost * 0.6;
        aSt.pelvis += (isBody ? -7 : -9) * rw;
        aSt.sink += (isBody ? 5.5 : 3.8) * rw + (isLow ? 3.0 * aCalfBuckle : 0);
        aHeadDelta += (isBody ? 22 : -36) * rw + (isLow ? 12 * aCalfBuckle : 0);
        if (rw > 0.20) {
          aSnapX = Math.min(aSnapX, -d * 4.4 * rw);
          aSnapY = Math.min(aSnapY, isBody ? 2.0 * rw : -3.2 * rw);
        }
        if (fr >= osp.hf && fr <= osp.hf + 9) aHurt = true;
      }
      if (clean && osp.airPop && fr > osp.hf && fr <= osp.hf + 10) {
        const pt = phase(fr, osp.hf, osp.hf + 10);
        aAirPop = Math.max(aAirPop, Math.sin(Math.PI * pt) * osp.airPop * aLeg);
      }
      if (evW > 0.01) { aSt.lean -= 18 * evW; aSt.sink += 5.5 * evW; }
      if (gpW > 0.01) { aSt.lean -= 7 * gpW; aSt.sink += 3.5 * gpW; }
    }
    for (const osp of plan.aAtks) {
      // On `jumpKnee`, delay peak recoil by 1F (`hf+3`) so defender stays solidly locked onto the driving kneecap on F225 `ink_void`!
      const pkF = osp.style === 'jumpKnee' ? osp.hf + 3 : osp.hf + 2;
      const rw = clean ? (osp.isBoth && fr <= osp.hf ? 0 : whiplashHeadCurve(fr, osp.hf, pkF, osp.hf + 12, R)) : 0;
      const evW = evade ? pulse(fr, osp.hf - 6, osp.hf, osp.hf + 8) : 0;
      const gpW = guard ? pulse(fr, osp.hf - 5, osp.hf, osp.hf + 7) : 0;
      const isLow = osp.style === 'calf' || osp.style === 'low';
      const isBody = osp.style === 'body' || osp.style === 'round' || osp.style === 'front' || isLow;
      if (clean && isLow && fr >= osp.hf && fr <= osp.hf + 6) {
        const cb = fr <= osp.hf + 1 ? 1.0 : 1 - ease(phase(fr, osp.hf + 1, osp.hf + 6));
        bCalfBuckle = Math.max(bCalfBuckle, cb);
      }
      if (rw > 0.01) {
        const amp = osp.power >= 5 ? 36 : osp.power >= 4 ? 30 : 24;
        const lowBoost = isLow ? 12 * bCalfBuckle : 0;
        bSt.lean += (isBody ? amp * 0.90 + lowBoost : -amp) * rw + lowBoost * 0.6;
        bSt.pelvis += (isBody ? -7 : -9) * rw;
        bSt.sink += (isBody ? 5.5 : 3.8) * rw + (isLow ? 3.0 * bCalfBuckle : 0);
        bHeadDelta += (isBody ? 22 : -36) * rw + (isLow ? 12 * bCalfBuckle : 0);
        if (rw > 0.20) {
          bSnapX = Math.max(bSnapX, d * 4.4 * rw);
          bSnapY = Math.min(bSnapY, isBody ? 2.0 * rw : -3.2 * rw);
        }
        if (fr >= osp.hf && fr <= osp.hf + 9) bHurt = true;
      }
      if (clean && osp.airPop && fr > osp.hf && fr <= osp.hf + 10) {
        const pt = phase(fr, osp.hf, osp.hf + 10);
        bAirPop = Math.max(bAirPop, Math.sin(Math.PI * pt) * osp.airPop * bLeg);
      }
      if (evW > 0.01) { bSt.lean -= 18 * evW; bSt.sink += 5.5 * evW; }
      if (gpW > 0.01) { bSt.lean -= 7 * gpW; bSt.sink += 3.5 * gpW; }
    }

    // Strict front-facing chestYaw [-0.41, +0.39] (ZERO backPlanes skull flip!) + crisp athletic grounded sink [-3.5, +4.0] (ZERO mat-scraping knees!)
    const aYawSafe = R.clamp(aSt.yaw, -0.41, 0.39);
    const bYawSafe = R.clamp(bSt.yaw, -0.41, 0.39);
    const aSinkSafe = R.clamp(aSt.sink, -3.5, 4.0) * aLeg - aJumpH - aAirPop;
    const bSinkSafe = R.clamp(bSt.sink, -3.5, 4.0) * bLeg - bJumpH - bAirPop;

    const a = rigBody(a0, [aAx, a0.hip[1] + aSinkSafe], aSt.lean, {
      fullBody: aJumpH > 5,
      pelvisDelta: aSt.pelvis,
      headDelta: aHeadDelta - aSt.lean * 0.28,
      yaw: aYawSafe,
    });
    const b = rigBody(b0, [bBx, b0.hip[1] + bSinkSafe], bSt.lean, {
      fullBody: bJumpH > 5,
      pelvisDelta: bSt.pelvis,
      headDelta: bHeadDelta - bSt.lean * 0.28,
      yaw: bYawSafe,
    });
    if (Math.abs(aSt.hipYaw) > 0.02) a.hipYaw = R.clamp(aSt.hipYaw, -0.52, 0.52);
    if (Math.abs(bSt.hipYaw) > 0.02) b.hipYaw = R.clamp(bSt.hipYaw, -0.52, 0.52);

    if (clean) {
      if (Math.abs(aSnapX) > 0.2) snapHead(a, aSnapX, aSnapY);
      if (Math.abs(bSnapX) > 0.2) snapHead(b, bSnapX, bSnapY);
    }

    // 4) Zero-Moonwalk Synced Feet + Continuous Airborne Jumps + Smooth Anatomical Kicks!
    const aFootSt = [mhFootStep(af0, aF0Segs, fr, R, groundY), mhFootStep(af1, aF1Segs, fr, R, groundY)];
    const bFootSt = [mhFootStep(bf0, bF0Segs, fr, R, groundY), mhFootStep(bf1, bF1Segs, fr, R, groundY)];

    function applyLegsFor(self, self0, opp, footSt, kicks, activeJump, airPopY, calfBuckle, f0Segs, f1Segs, homeF0, homeF1, sd) {
      if (activeJump) {
        const t0 = [mhFootStep(homeF0, f0Segs, activeJump.fStart, R, groundY).x, groundY];
        const t1 = [mhFootStep(homeF1, f1Segs, activeJump.fStart, R, groundY).x, groundY];
        const l0 = [mhFootStep(homeF0, f0Segs, activeJump.fEnd, R, groundY).x, groundY];
        const l1 = [mhFootStep(homeF1, f1Segs, activeJump.fEnd, R, groundY).x, groundY];
        applyAirborneJumpLegs(self, self0, opp, activeJump, fr, t0, t1, l0, l1, R, clean, guard, groundY);
        return;
      }

      let activeKickJ = -1;
      for (const kc of kicks) {
        if (fr < kc.fStart || fr > kc.fEnd) continue;
        activeKickJ = kc.j;
        let targetPt, chamberOff;
        if (kc.type === 'calf') {
          targetPt = clean
            ? [opp.ankles[0][0] + sd * 1.5, groundY - 4.2]
            : guard
              ? [opp.knees[0][0] - sd * 4.5, groundY - 8.5]
              : [self.hip[0] + sd * 40.0, groundY - 4.8];
          chamberOff = [sd * 11, 14];
        } else if (kc.type === 'low') {
          targetPt = clean
            ? [opp.knees[0][0] + sd * 1.5, opp.knees[0][1] - 3.0]
            : guard
              ? [opp.knees[0][0] - sd * 5.0, opp.knees[0][1] - 4.0]
              : [self.hip[0] + sd * 39.0, opp.knees[0][1] - 2.0];
          chamberOff = [sd * 11, 12];
        } else if (kc.type === 'front') {
          targetPt = clean
            ? [opp.hip[0] - sd * 0.5, opp.hip[1] - 11.0]
            : guard
              ? [opp.hip[0] - sd * 11.0, opp.hip[1] - 10.0]
              : [self.hip[0] + sd * 39.0, opp.hip[1] - 11.5];
          chamberOff = [sd * 14, 15];
        } else if (kc.type === 'round') {
          targetPt = clean
            ? [opp.hip[0] + sd * 2.0, opp.hip[1] - 13.0]
            : guard
              ? [opp.hip[0] - sd * 10.5, opp.hip[1] - 11.5]
              : [self.hip[0] + sd * 39.0, opp.hip[1] - 14.0];
          chamberOff = [sd * 14, 14];
        } else {
          // High sweeping Karate kick!
          targetPt = clean
            ? [opp.head[0] + sd * 1.5, opp.head[1] + 2.0]
            : guard
              ? [opp.head[0] - sd * 10.5, opp.head[1] + 1.5]
              : [self.head[0] + sd * 36.0, self.head[1] - 4.0];
          chamberOff = [sd * 13, 3];
        }
        applySmoothKickLeg(self, self0, kc.j, fr, {
          fStart: kc.fStart, fChamber: kc.fChamber, fHit: kc.fHit,
          fHoldEnd: kc.fHoldEnd, fRetract: kc.fRetract, fEnd: kc.fEnd,
          startPt: [footSt[kc.j].x, groundY],
          chamberPt: plus(self.roots[kc.j], chamberOff[0], chamberOff[1]),
          retractPt: plus(self.roots[kc.j], Math.max(12, Math.abs(chamberOff[0])) * sd, Math.max(16, chamberOff[1] + 3)),
          targetPt,
          landPt: [footSt[kc.j].x, groundY],
          ankleDev: kc.ankleDev ?? 18,
          maxSpan: 1.24,
        }, R);
        if (kc.sakuga && (fr === kc.fHit || fr === kc.fHit + 1)) {
          self.sakugaLeg = kc.j;
          self.partScales = { ...(self.partScales || {}), [`knees/${kc.j}`]: 1.22, [`ankles/${kc.j}`]: 1.28, [`feet/${kc.j}`]: 1.32 };
        }
      }
      for (let j = 0; j < 2; j++) {
        if (j === activeKickJ) continue;
        if (airPopY > 1.5) {
          // Uppercut airborne pop-up launch: both feet lift naturally beneath airborne knees!
          const airSt = {
            x: footSt[j].x,
            y: Math.min(groundY, groundY - airPopY * 0.85),
            pitch: 6.5 * Math.min(1, airPopY / 10),
            grounded: false,
          };
          applyFlatStepLeg(self, self0, j, airSt, R);
        } else if (j === 0 && calfBuckle > 0.08) {
          // Unmistakable FX-OFF calf-kick leg buckle: lead ankle swept inward & lifted off canvas!
          const buckSt = {
            x: footSt[j].x - sd * 6.0 * calfBuckle,
            y: Math.min(groundY, footSt[j].y - 5.8 * calfBuckle),
            pitch: -18.0 * calfBuckle,
            grounded: false,
          };
          applyFlatStepLeg(self, self0, j, buckSt, R);
        } else {
          applyFlatStepLeg(self, self0, j, footSt[j], R);
        }
      }
    }

    applyLegsFor(a, a0, b, aFootSt, plan.aKicks, aJump, aAirPop, aCalfBuckle, aF0Segs, aF1Segs, af0, af1, d);
    applyLegsFor(b, b0, a, bFootSt, plan.bKicks, bJump, bAirPop, bCalfBuckle, bF0Segs, bF1Segs, bf0, bf1, -d);

    // 5) Sweeping Rigid 2-Bone IK Arms & Off-Arm Counter-Whip
    driveSlugArms(a, a0, d, fr, aArmSpecs, b, R, clean, guard);
    driveSlugArms(b, b0, -d, fr, bArmSpecs, a, R, clean, guard);

    // 6) Anti-Manic Combat Expressions (Tile 2 Fierce default, Tile 5 Roar <= 10% at climax apexes only!)
    const inRange = (rngs) => rngs.some(([s, e]) => fr >= s && fr <= e);
    a.hurt = aHurt ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 8 && fr <= koCfg.koStart + 6 ? 'fierce' : 0);
    a.roar = (!a.hurt && inRange(plan.roarA)) ? 1 : 0;

    b.hurt = bHurt ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 8 && fr <= koCfg.koStart + 6 ? 'fierce' : 0);
    b.roar = (!b.hurt && inRange(plan.roarB)) ? 1 : 0;

    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  const isKoPhase = clean && f >= koCfg.koStart;
  if (!isKoPhase) {
    ({ a, b } = buildLivePair(f));
    const idleBackF = plan.dur - 44;
    if (!clean && f >= idleBackF) {
      const [aIdle, bIdle] = getIdleEnds(data, looks, f, idleBackF, R);
      const bt = ease(phase(f, idleBackF, plan.dur - 4));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
      ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
    }
  } else {
    const preEnd = buildLivePair(koCfg.koStart - 1);
    const live = buildLivePair(f);
    if (koCfg.loser === 0) {
      a = buildKoCollapsePose(a0, preEnd.a, f, koCfg.koStart, koCfg.koSettle, R, koCfg.preset);
      a.hurt = 1;
      a.expression = f >= koCfg.koStart + 12 ? 'unconscious' : 'hurt';
      a.koSettled = f >= koCfg.koSettle;
      a.koBouncing = f >= koCfg.koStart + 4 && f < koCfg.koSettle;
      b = live.b;
      if (f >= koCfg.koStart + 4) {
        const calmT = ease(phase(f, koCfg.koStart + 4, koCfg.koSettle + 10));
        const bg = guardArmsFor(b, plus);
        setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], -d * 5.0, 18.0), calmT), mix(bg.g0P, plus(b.shoulders[0], d * 5.5, 11.5), calmT), R);
        setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -d * 12.0, 12.0), calmT), mix(bg.g1P, plus(b.shoulders[1], d * 2.0, 13.5), calmT), R);
        b.expression = calmT > 0.65 ? 0 : 'fierce';
        b.roar = 0;
      }
      if (f >= koCfg.koSettle + 6) {
        const [, bIdle] = getIdleEnds(data, looks, f, koCfg.koSettle + 6, R);
        const bt = ease(phase(f, koCfg.koSettle + 6, plan.dur - 3));
        b = blendToIdle(b, shiftPose(bIdle, b.hip[0] - bIdle.hip[0], 0), bt);
        ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
      }
      enforcePairElbows(a, a0, b, b0, R, true, false);
    } else {
      b = buildKoCollapsePose(b0, preEnd.b, f, koCfg.koStart, koCfg.koSettle, R, koCfg.preset);
      b.hurt = 1;
      b.expression = f >= koCfg.koStart + 12 ? 'unconscious' : 'hurt';
      b.koSettled = f >= koCfg.koSettle;
      b.koBouncing = f >= koCfg.koStart + 4 && f < koCfg.koSettle;
      a = live.a;
      if (f >= koCfg.koStart + 4) {
        const calmT = ease(phase(f, koCfg.koStart + 4, koCfg.koSettle + 10));
        const ag = guardArmsFor(a, plus);
        setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], d * 5.0, 18.0), calmT), mix(ag.g0P, plus(a.shoulders[0], -d * 5.5, 11.5), calmT), R);
        setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 12.0, 12.0), calmT), mix(ag.g1P, plus(a.shoulders[1], -d * 2.0, 13.5), calmT), R);
        a.expression = calmT > 0.65 ? 0 : 'fierce';
        a.roar = 0;
      }
      if (f >= koCfg.koSettle + 6) {
        const [aIdle] = getIdleEnds(data, looks, f, koCfg.koSettle + 6, R);
        const bt = ease(phase(f, koCfg.koSettle + 6, plan.dur - 3));
        a = blendToIdle(a, shiftPose(aIdle, a.hip[0] - aIdle.hip[0], 0), bt);
        ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
      }
      enforcePairElbows(a, a0, b, b0, R, false, true);
    }
  }

  // Nearest active beat for contact point, victim slot, detached smear trail, and farForearmOverlay(64)
  let activeBeat = skill.beats[0];
  let bestDist = Infinity;
  for (const bt of skill.beats) {
    const dist = Math.abs(f - bt.frame);
    if (dist < bestDist) { bestDist = dist; activeBeat = bt; }
  }

  const getLimbPt = (p, bt) => {
    const h = bt.hand === 1 ? 1 : 0;
    if (['calf', 'low', 'front', 'round', 'high'].includes(bt.kind)) return p.feet[h].slice();
    if (bt.kind === 'knee' || bt.kind === 'jumpKnee') return p.knees[h].slice();
    if (bt.kind === 'elbow') return p.elbows[h].slice();
    return p.fists[h].slice();
  };

  let point;
  if (activeBeat.actor === 'both') {
    const pa = getLimbPt(a, activeBeat), pb = getLimbPt(b, activeBeat);
    point = [(pa[0] + pb[0]) * 0.5, (pa[1] + pb[1]) * 0.5];
  } else {
    const src = activeBeat.actor === 1 ? b : a;
    point = getLimbPt(src, activeBeat);
  }

  // LAW 4: Detached Pixel Smear Trail & 2-Tier Color Afterimage (accentuates sweeping motion — never hides timid motion!)
  const curImpact = clean ? plan.climaxImpacts.find(x => x.f === f) : null;
  const isBwCut = curImpact?.mode === 'bw_invert';
  let trail = [];
  let customAfterimages = null;
  if (!isBwCut && f >= activeBeat.frame - 3 && f <= activeBeat.frame + 3 && activeBeat.power >= 3) {
    const samplePtAt = (tf) => {
      const lp = buildLivePair(Math.max(0, Math.min(koCfg.koStart - 1, tf)));
      if (activeBeat.actor === 'both') {
        const pa = getLimbPt(lp.a, activeBeat), pb = getLimbPt(lp.b, activeBeat);
        return [(pa[0] + pb[0]) * 0.5, (pa[1] + pb[1]) * 0.5];
      }
      return getLimbPt(activeBeat.actor === 1 ? lp.b : lp.a, activeBeat);
    };
    trail = [f - 3, f - 2, f - 1, f].map(samplePtAt);
    if (activeBeat.power >= 4) {
      if (activeBeat.actor === 'both') {
        customAfterimages = [
          { slot: 0, delay: 2, color: '#eab308', alpha: 0.30 },
          { slot: 1, delay: 2, color: '#e11d48', alpha: 0.30 },
        ];
      } else {
        const sl = activeBeat.actor === 1 ? 1 : 0;
        customAfterimages = sl === 0
          ? [{ slot: 0, delay: 3, color: '#854d0e', alpha: 0.20 }, { slot: 0, delay: 1, color: '#facc15', alpha: 0.38 }]
          : [{ slot: 1, delay: 3, color: '#881337', alpha: 0.20 }, { slot: 1, delay: 1, color: '#f43f5e', alpha: 0.38 }];
      }
    }
  }

  let impactFrame = null;
  if (curImpact) {
    const isBoth = curImpact.actor === 'both';
    const accent = curImpact.actor === 0 ? '#facc15' : curImpact.actor === 1 ? '#f43f5e' : '#38bdf8';
    const ink = curImpact.mode === 'bw_invert' ? '#05050a' : (curImpact.actor === 0 ? '#1c1404' : '#1b040a');
    impactFrame = {
      mode: curImpact.mode,
      phase: curImpact.mode === 'bw_invert' ? 1 : curImpact.mode === 'crimson_void' ? 2 : 0,
      ink,
      accent,
      rim: curImpact.mode === 'bw_invert' ? '#05050a' : '#fef08a',
      ...(isBoth ? { dual: true, accentL: '#0284c7', accentR: '#e11d48' } : {}),
      cx: point[0],
      cy: point[1],
      rot: curImpact.actor === 1 ? -0.12 : 0.12,
      dir: curImpact.actor === 1 ? -1 : 1,
    };
  }

  const hitVictim = activeBeat.actor === 'both' ? 'both' : (activeBeat.actor === 1 ? 0 : 1);
  const onHitBeat = skill.beats.find(bt => bt.frame === f);
  const defenderFlash = (clean && onHitBeat && onHitBeat.actor !== 'both')
    ? (onHitBeat.power >= 5 ? 0.44 : onHitBeat.power >= 4 ? 0.38 : 0.30)
    : 0;
  const jitterBeat = clean && skill.beats.find(bt => bt.power >= 4 && f > bt.frame && f <= bt.frame + (bt.power >= 5 ? 5 : 2));
  const hitstopJitter = jitterBeat ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && onHitBeat && onHitBeat.power >= 4
    ? { sx: 0.85, sy: 1.16 }
    : null;

  let maskA = 63;
  let maskB = 63;
  for (const sp of plan.aAtks) {
    if (sp.overlay64 && f >= sp.hf - 1 && f <= sp.hf + 2) maskA = 63 | farForearmOverlay;
  }
  for (const sp of plan.bAtks) {
    if (sp.overlay64 && f >= sp.hf - 1 && f <= sp.hf + 2) maskB = 63 | farForearmOverlay;
  }

  const slot0Front = activeBeat.actor !== 1;
  const order = slot0Front ? [1, 0] : [0, 1];
  const layers = order.map(sl => [sl, sl === 0 ? maskA : maskB]);

  return {
    poses: [a, b],
    point,
    trail,
    customAfterimages,
    impactFrame,
    hitVictim,
    hitstopJitter,
    defenderSquash,
    defenderFlash,
    defenderFlashColor: hitVictim === 0 ? '#fefce8' : '#fff1f2',
    response,
    order,
    layers,
  };
}
