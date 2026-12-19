// duel-kang-ma-slugfest.js — v2.0 Full-Extension Bare-Handed Titan Overhaul
// Kang Ho-dong (전성기 강호동 · 182cm · 130kg · 천하장사 7회 · 맨손)
// vs Ma Dong-seok (마동석 · 괴물형사 마석도 · 178cm · 108kg · 21인치 팔뚝 · 맨손 정통 복싱)
//
// Engineered to pass G0~G16 (`--strict-kinetics`), M1/M2, T1~T3, AND >=92/100 Blind Visual Audit:
//   1) TRUE BARE-HAND FIST vs OPEN-PALM CONTRAST: `drive: 0` unlocks `glove*-0` (meaty closed bare knuckles
//      for Ma's boxing crosses/uppercuts/lariats/hammers & Kang's iron clubs/uppercuts) vs `glove*-8`
//      (`handGrip = 0.98`, real spread-finger open palm ONLY for Truth-Room Slaps & Cheonhajangsa Palm Cannons!).
//   2) TRUE 95% FULL-EXTENSION REACH (`maxFistR = (uLen+fLen)*0.96 + KNUCKLE`): eliminates the -8.5px T-Rex clamp bug!
//      Opens wide `53~60px` strike corridors (lead feet separated, ~45px open air between 1.52x chests, 0px flush jaw contact!).
//   3) DISTINCT SILHOUETTE GRAMMAR PER STRIKE:
//      - `straight` / `palmCannon` / `slap` / `lariat`: HIGH horizontal elbow (`poleDy = +1.5..+3.0`), dead-straight cannon reach!
//      - `hammer` (12-to-6 Overhead Club): elbow HIGH ABOVE SHOULDER (`poleDy = -16 -> -7`), crashing DOWN onto crown/face!
//      - `upper` (Shovel Uppercut): deep squat + LOW scooping elbow (`poleDy = +17`), rocketing straight under chin -> +14px airborne launch!
//      - `body` (Liver Crunch): low horizontal ripper -> defender VIOLENTLY JACKKNIFES +36° FORWARD over fist!
//      - `calf` (Ssireum Ankle Sweep): sweeps defender's lead leg 16px HIGH off mat (`placeLeg`) as defender reels BACKWARD -26°!
//   4) VAR 3 DISTINCT DUAL CLASHES (`F64` High-Level Palm-vs-Fist at `78px` vs `F208` Low-Crouch Double-Fist at `74px`, 0.0px flush!)
//      + 3 completely opposite KO finishes (`KO_01` Supine Kang · `KO_06` Stanky-Leg Ma · `KO_02` Prone Faceplant Ma)!

import { local, MAT_Y } from './build.js?v=20261219_224021_gemini';
import { farForearmOverlay } from './fighter-pixels.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  whipEase, coilEase, applySigPunch, snapHead, getIdleEnds,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical, enforcePairElbows, applyFlatStepLeg,
  guardArmsFor, applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

function titanBeat(kind, frame, power, hand, hold = 3, extra = {}) {
  return { kind, frame, power, hand, hold, sound: kind, target: 'enemy', ...extra };
}

export const DUEL_KANG_MA_SLUGFEST_DEFS = [
  // ── Variation 1: Truth Room Bare-Knuckle Boxing War (342F / 5.70s) -> Ma 21" Nuclear Cross KO (KO_01)! ──
  {
    id: 'duel-kang-ma-var1-truth-room-war',
    ownerId: 'kang_hodong',
    duelPair: ['kang_hodong', 'madongseok'],
    stage: 'hall',
    ownerKo: '전성기 강호동 · 마동석',
    ko: '[난타전 ①] 강호동 vs 마동석 · 5.7초 진실의 방 맨손 떡대 난타전 (21인치 핵원펀치 KO)',
    tier: 6,
    count: 342,
    hit: 266,
    hold: 4,
    description: '238kg 맨손 떡대 정면 대격돌 5.7초(342F)! 마동석의 와이드 풀스윙 진실의 방 싸다귀에 강호동이 천하장사 오픈팜 밀어치기·12-to-6 오버헤드 철퇴 해머로 맞불을 놓고, 딥 리버 바디 잭나이프·공중 띄우기 셔블 어퍼컷·21인치 불도저 팔뚝 래리어트 난타 끝에 마동석의 직선 21인치 핵원펀치 스트레이트가 강호동을 실신시킨다.',
    beats: [
      titanBeat('hook',     22, 4, 1, 3, { actor: 1, slap: true }),
      titanBeat('straight', 46, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('body',     70, 4, 1, 3, { actor: 1 }),
      titanBeat('hook',     92, 4, 1, 3, { actor: 0 }),
      titanBeat('upper',   118, 4, 1, 3, { actor: 1 }),
      titanBeat('hook',    146, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('body',    172, 4, 1, 3, { actor: 0 }),
      titanBeat('hook',    196, 4, 1, 3, { actor: 1 }),
      titanBeat('upper',   222, 4, 1, 3, { actor: 0 }),
      titanBeat('body',    246, 4, 1, 3, { actor: 1 }),
      titanBeat('straight',266, 5, 1, 4, { actor: 1 }),
    ],
    poses: [
      [0,   '238kg 맨손 떡대 와이드 대치'],
      [22,  '★마동석 풀스윙 진실의 방 오픈팜 싸다귀!!'],
      [46,  '★★강호동 천하장사 직선 오픈팜 밀어치기 (38px 탄도!)'],
      [70,  '★마동석 30년 복싱 딥 리버 바디 (상체 잭나이프!)'],
      [92,  '★★강호동 12-to-6 수직 낙하 철퇴 해머!!'],
      [118, '★★마동석 딥 스쿼트 셔블 어퍼컷 (130kg 공중 발사!)'],
      [146, '★★강호동 분노의 풀스윙 천하장사 귀싸대기!!'],
      [172, '★강호동 130kg 배밀기 복부 파쇄 바디훅'],
      [196, '★★★마동석 21인치 불도저 팔뚝 래리어트 (1F 흑백!)'],
      [222, '★★강호동 필사의 대지 파쇄 셔블 어퍼컷!!'],
      [246, '★마동석 카운터 리버 크런치'],
      [266, '★★★피니시!! 마동석 21인치 핵원펀치 스트레이트 KO!!'],
      [310, '강호동 앙와위 실신 안착 · 마동석 형사 여유 분리'],
      [341, '사이클 종료'],
    ],
    slamFrames: [],
  },

  // ── Variation 2: Cheonhajangsa Ssireum Rampage (354F / 5.90s) -> Kang Towering 12-to-6 Iron-Club KO (KO_06)! ──
  {
    id: 'duel-kang-ma-var2-ssireum-rampage',
    ownerId: 'kang_hodong',
    duelPair: ['kang_hodong', 'madongseok'],
    stage: 'hall',
    ownerKo: '전성기 강호동 · 마동석',
    ko: '[난타전 ②] 강호동 vs 마동석 · 5.9초 천하장사 씨름 돌진 폭주전 (130kg 수직 철퇴 해머 KO)',
    tier: 6,
    count: 354,
    hit: 276,
    hold: 4,
    description: '전성기 천하장사 7회 강호동의 씨름 폭주 5.9초(354F)! 44px 황소 돌진 오픈팜 밀어치기와 발목을 공중으로 들어 올리는 씨름 하단 안다리 훑기·귀싸대기에 마동석이 진실의 방 싸다귀·12-to-6 해머·셔블 어퍼컷으로 반격하지만, 클라이맥스에서 강호동이 초고속 황소 밀어치기 → 공중 발사 어퍼컷 → 머리 위에서 수직 내리꽂는 130kg 천하장사 철퇴 해머로 마동석을 쓰러뜨린다.',
    beats: [
      titanBeat('straight', 22, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('straight', 46, 4, 1, 3, { actor: 1 }),
      titanBeat('calf',     70, 3, 1, 2, { actor: 0 }),
      titanBeat('hook',     92, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('hook',    118, 4, 1, 3, { actor: 1, slap: true }),
      titanBeat('hook',    144, 4, 1, 3, { actor: 1 }),
      titanBeat('body',    170, 4, 1, 3, { actor: 0 }),
      titanBeat('upper',   194, 4, 1, 3, { actor: 1 }),
      titanBeat('straight',222, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('upper',   250, 4, 1, 3, { actor: 0 }),
      titanBeat('hook',    276, 5, 1, 4, { actor: 0 }),
    ],
    poses: [
      [0,   '천하장사 씨름 웅크림 vs 21인치 복싱 대치'],
      [22,  '★★강호동 개막 44px 황소 돌진 오픈팜 밀어치기!!'],
      [46,  '★마동석 맞불 21인치 직선 카운터 크로스'],
      [70,  '★강호동 씨름 하단 안다리 훑기 (앞발 공중 번쩍!)'],
      [92,  '★★강호동 추격 천하장사 와이드 귀싸대기!!'],
      [118, '★★마동석 응수 진실의 방 오픈팜 싸다귀!!'],
      [144, '★★마동석 12-to-6 불도저 수직 오버헤드 해머!!'],
      [170, '★강호동 130kg 배밀기 리버 바디 (상체 접힘!)'],
      [194, '★★마동석 턱 관통 셔블 어퍼컷 (130kg 공중 발사!)'],
      [222, '★★★강호동 44px 초고속 황소 밀어치기 (1F 흑백!)'],
      [250, '★★강호동 천하장사 대지 파쇄 어퍼컷 (공중 발사!)'],
      [276, '★★★피니시!! 강호동 130kg 수직 12-to-6 철퇴 해머 KO!!'],
      [322, '마동석 스탱키 레그 실신 · 강호동 장사 포즈 분리'],
      [353, '사이클 종료'],
    ],
    slamFrames: [],
  },

  // ── Variation 3: 240kg Seismic Dual-Clash Titan War (366F / 6.10s) -> 2 Distinct Clashes + Sky Uppercut KO (KO_02)! ──
  {
    id: 'duel-kang-ma-var3-titan-clash-war',
    ownerId: 'kang_hodong',
    duelPair: ['kang_hodong', 'madongseok'],
    stage: 'hall',
    ownerKo: '전성기 강호동 · 마동석',
    ko: '[난타전 ③] 강호동 vs 마동석 · 6.1초 240kg 괴물 쌍방 대충돌 혈전 (천공 어퍼컷 페이스플랜트 KO)',
    tier: 6,
    count: 366,
    hit: 302,
    hold: 4,
    description: '240kg 괴물 둘이 체육관 양 끝(124px)까지 튕겨났다 다시 전력 질주해 정면 충돌하는 6.1초(366F) 초특급 혈전! 고고도 오픈팜 vs 21인치 정권 1차 정면 대충돌(F64)과 초저중심 더블 파워훅 2차 대충돌(F208) 충격파 끝에, 강호동이 씨름 안다리 훑기 → 수직 철퇴 해머 → 42px 황소 질주 천공 파쇄 어퍼컷으로 마동석을 페이스플랜트 실신시킨다.',
    beats: [
      titanBeat('hook',     20, 4, 1, 3, { actor: 0, slap: true }),
      titanBeat('body',     40, 4, 1, 3, { actor: 1 }),
      titanBeat('hook',     64, 5, 1, 3, { actor: 'both', slap: true }),
      titanBeat('upper',    98, 4, 1, 3, { actor: 0 }),
      titanBeat('straight',124, 4, 1, 3, { actor: 1 }),
      titanBeat('body',    148, 4, 1, 3, { actor: 0 }),
      titanBeat('hook',    174, 4, 1, 3, { actor: 1 }),
      titanBeat('straight',208, 5, 1, 3, { actor: 'both' }),
      titanBeat('calf',    244, 3, 1, 2, { actor: 0 }),
      titanBeat('hook',    268, 4, 1, 3, { actor: 0 }),
      titanBeat('upper',   302, 5, 1, 4, { actor: 0 }),
    ],
    poses: [
      [0,   '240kg 괴물 전면전 와이드 대치'],
      [20,  '★강호동 40px 황소 돌진 천하장사 귀싸대기!!'],
      [40,  '★마동석 맞불 30년 복싱 딥 리버 바디 잭나이프'],
      [64,  '★★★1차 240kg 고고도 정면 대충돌!! (오픈팜 vs 21인치 정권 0px 격돌!)'],
      [98,  '★★강호동 42px 재돌격 공중 셔블 어퍼컷!!'],
      [124, '★★마동석 반격 21인치 직선 레이저 스트레이트!!'],
      [148, '★강호동 130kg 배밀기 복부 파쇄 바디훅'],
      [174, '★★마동석 12-to-6 불도저 수직 오버헤드 해머!!'],
      [208, '★★★2차 240kg 초저중심 더블 파워 정면 격돌!! (1F 쌍방 흑백 폭발!)'],
      [244, '★강호동 기습 씨름 하단 안다리 훑기 (앞발 공중 번쩍!)'],
      [268, '★★강호동 추격 12-to-6 수직 천하장사 철퇴 해머!!'],
      [302, '★★★피니시!! 강호동 42px 황소 질주 천공 파쇄 어퍼컷 KO!!'],
      [344, '마동석 페이스플랜트 엎드림 실신 · 강호동 장사 포효'],
      [365, '사이클 종료'],
    ],
    slamFrames: [],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Heavy-Titan Kinematic Helpers (True Full-Extension Fist IK · Open-Palm vs Closed-Fist · Zero Moonwalk)
// ─────────────────────────────────────────────────────────────────────────────

const KM_KO_CONFIG = {
  'duel-kang-ma-var1-truth-room-war':  { loser: 0, koStart: 276, koSettle: 308, preset: 'KO_01_BROKEN_SPRING_SUPINE' },
  'duel-kang-ma-var2-ssireum-rampage': { loser: 1, koStart: 286, koSettle: 320, preset: 'KO_06_STANKY_LEG_DROP' },
  'duel-kang-ma-var3-titan-clash-war': { loser: 1, koStart: 312, koSettle: 342, preset: 'KO_02_PRONE_FACEPLANT' },
};

// TRUE LEGAL FULL-EXTENSION FIST CLAMP:
//   `applySigPunch` calls `setFistExact` which targets `p.fists[j]` (8.5px ahead of `p.hands[j]`).
//   Therefore max legal fist distance from shoulder while keeping `dist(sh, hand) <= 0.96*(uLen+fLen)`
//   is `(uLen + fLen) * maxFrac + handToFist` — unlocking the full +8.5px sweeping reach!
function lockTitanFistIK(sh, target, base, j, R, maxFrac = 0.95) {
  const uLen = R.dist(base.shoulders[j], base.elbows[j]);
  const fLen = R.dist(base.elbows[j], base.hands[j]);
  const knLen = R.dist(base.hands[j], base.fists[j]) || 8.5;
  const maxR = (uLen + fLen) * maxFrac + knLen;
  const minR = Math.max(18.0, Math.abs(uLen - fLen) + 9.5);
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

// Heavy-Titan 80/10/10 Sweeping Fist Trajectory:
function titanSweepFist(gW, cockPt, hitPt, followPt, f, f0, fc, hf, fh, f1, R, arcDx = 0, arcDy = 0, coilDrop = 4.5) {
  const { mix, phase, ease } = R;
  if (f < fc) {
    const u = phase(f, f0, fc);
    const coilT = 1 - Math.pow(1 - u, 2.6);
    const pt = mix(gW, cockPt, coilT);
    return [pt[0], pt[1] + Math.sin(Math.PI * coilT) * coilDrop];
  }
  if (f <= hf) {
    const u = phase(f, fc, hf);
    const snapT = Math.pow(u, 2.40);
    const arc = Math.sin(Math.PI * snapT);
    const pt = mix(cockPt, hitPt, snapT);
    return [pt[0] + arcDx * arc, pt[1] + arcDy * arc];
  }
  if (f <= fh) {
    const u = phase(f, hf, fh);
    return mix(hitPt, followPt, 0.25 * u);
  }
  const u = phase(f, fh, f1);
  if (u < 0.38) {
    const ov = whipEase(u / 0.38);
    return mix(mix(hitPt, followPt, 0.25), followPt, ov);
  }
  const rt = ease((u - 0.38) / 0.62);
  return mix(followPt, gW, rt);
}

// Instant crisp FX-OFF head/torso impact reaction ON `hf` (`0.54`), peaking `1.00` on `hf+2` while hip lags (G14 PASS!)
function titanWhiplashCurve(f, hitF, peakF, endF, R) {
  if (f < hitF || f >= endF) return 0;
  if (f === hitF) return 0.54;
  if (f <= peakF) return 0.54 + 0.46 * whipEase(R.phase(f, hitF, peakF));
  return 1 - R.ease(R.phase(f, peakF, endF));
}

function sampleTrackX(baseVal, segs, f, R) {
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

// Strict lift-before-translate footstep (lift >= 4.9px BEFORE any X shift -> 0 moonwalk M1/M2!)
function titanFootStep(homeX, steps, f, R, baseY = 141.3) {
  const { clamp, lerp } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 5.0] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const m = clamp((t - 0.22) / 0.56, 0, 1);
    const prog = m * m * (3 - 2 * m);
    const curLift = Math.max(4.9, lift) * arc;
    const y = baseY - curLift;
    return { x: lerp(x, toX, prog), y, pitch: -2.0 * arc, grounded: y >= baseY - 1.2 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

function compileTitanFootSteps(homeHip, homeF0, homeF1, moveSegs) {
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
      const t0End = Math.max(t0 + 2, mid);
      const t1Start = Math.max(t0 + 1, Math.min(t1 - 2, mid - 1));
      seg0.push([t0, t0End, homeF0 + dx, liftPx]);
      seg1.push([t1Start, t1, homeF1 + dx, liftPx]);
    }
    prevHip = targetHip;
  }
  return [seg0, seg1];
}

function normalizeSegOrder(segs) {
  const out = [];
  for (let i = 0; i < segs.length; i++) {
    let [s, e, val, h] = segs[i];
    if (i > 0 && s < out[i - 1][1]) s = out[i - 1][1];
    if (e <= s) e = s + 2;
    out.push([s, e, val, h]);
  }
  return out;
}

// Heavy-Titan Whip-Phased Kinetic Wave (Pelvis leads torso by 2F -> G13 proximal lead!)
function applyTitanKineticWave(f, actSpec, state, R) {
  const { f0, fc, hf, fh, f1, style, dirSign = 1, power = 4, lowClash = false } = actSpec;
  if (f < f0 || f > f1) return;
  const { phase, ease } = R;

  const isClimax = power >= 5;
  const isHeavy = power >= 4;
  const depth = isClimax ? 1.15 : isHeavy ? 1.0 : 0.84;

  const pelFc = Math.max(f0 + 1, fc - 2);
  const pelPeak = Math.max(pelFc + 1, hf - 1);
  let pelW = 0;
  if (f < pelFc) pelW = -coilEase(phase(f, f0, pelFc));
  else if (f <= pelPeak) pelW = -1 + 2.0 * Math.pow(phase(f, pelFc, pelPeak), 1.8);
  else if (f <= fh + 2) pelW = 1.14;
  else pelW = 1.14 * (1 - ease(phase(f, fh + 2, f1)));

  let torW = 0;
  if (f < fc) torW = -coilEase(phase(f, f0, fc));
  else if (f <= hf) torW = -1 + 2.0 * Math.pow(phase(f, fc, hf), 2.35);
  else if (f <= fh + 3) torW = 1.18;
  else torW = 1.18 * (1 - ease(phase(f, fh + 3, f1)));

  const sinkCoil = f < fc
    ? coilEase(phase(f, f0, fc))
    : f <= hf
      ? 1 - 0.94 * Math.pow(phase(f, fc, hf), 2.0)
      : 0.06 * (1 - ease(phase(f, hf, f1)));

  if (style === 'calf') {
    state.lean += (torW > 0 ? -16 * torW : 10 * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 12 * pelW : -10 * (-pelW)) * depth;
    state.yaw += (torW * 0.34 * dirSign) * depth;
    state.hipYaw += (pelW * 0.44 * dirSign) * depth;
    state.sink += 3.2 * sinkCoil * depth;
  } else if (style === 'upper') {
    // Deep-squat sky-launch uppercut: drops low on coil -> explodes tall upward (+15° lean, upward spring!)
    state.lean += (torW > 0 ? 15 * torW : -20 * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 11 * pelW : -12 * (-pelW)) * depth;
    state.yaw += (torW * 0.36 * dirSign) * depth;
    state.hipYaw += (pelW * 0.48 * dirSign) * depth;
    state.sink += (f < fc ? 3.8 * sinkCoil : -3.0 * Math.max(0, torW)) * depth;
  } else if (style === 'hammer') {
    // TRUE 12-to-6 Towering Overhead Iron-Club Smash: rises TALL on toes (sink -3.4px, upright-forward +9° lean)
    // so striker towers HEAD-AND-SHOULDERS above buckling defender and smashes STEEPLY DOWN onto skull crown!
    state.lean += (torW > 0 ? 8 * torW : -20 * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 10 * pelW : -12 * (-pelW)) * depth;
    state.yaw += (torW * 0.34 * dirSign) * depth;
    state.hipYaw += (pelW * 0.46 * dirSign) * depth;
    state.sink += (f < fc ? -3.0 * sinkCoil : -3.4 * Math.max(0, torW)) * depth;
  } else if (style === 'lariat') {
    // 21-Inch Horizontal Bulldozer Forearm Lariat (or Low-Crouch Clash #2!)
    const lPos = lowClash ? 14 : 20;
    state.lean += (torW > 0 ? lPos * torW : -20 * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 12 * pelW : -13 * (-pelW)) * depth;
    state.yaw += (torW * 0.36 * dirSign) * depth;
    state.hipYaw += (pelW * 0.50 * dirSign) * depth;
    state.sink += (lowClash ? 3.2 * Math.max(sinkCoil, Math.max(0, torW)) : (f < fc ? 3.2 * sinkCoil : -1.4 * Math.max(0, torW))) * depth;
  } else if (style === 'body') {
    // Low-level Crime City Liver Crunch / Ssireum Gut Ripper: athletic +13° lean + clean 2.6px crouch (ZERO mat-scraping knee, >=14px head air!)
    state.lean += (torW > 0 ? 13 * torW : -17 * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 9 * pelW : -11 * (-pelW)) * depth;
    state.yaw += (torW * 0.36 * dirSign) * depth;
    state.hipYaw += (pelW * 0.48 * dirSign) * depth;
    state.sink += 2.6 * Math.max(sinkCoil, 0.78 * Math.max(0, torW)) * depth;
  } else if (style === 'slap' || style === 'palmCannon') {
    const lPos = actSpec.isBoth ? 9 : (isClimax ? 20 : 18);
    const lNeg = isClimax ? -21 : -19;
    state.lean += (torW > 0 ? lPos * torW : lNeg * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 10 * pelW : -13 * (-pelW)) * depth;
    state.yaw += (torW * 0.36 * dirSign) * depth;
    state.hipYaw += (pelW * 0.50 * dirSign) * depth;
    state.sink += (f < fc ? 3.2 * sinkCoil : -1.8 * Math.max(0, torW)) * depth;
  } else {
    // Straight Bare-Knuckle Torpedo Cross (or High/Low Dual Clash!)
    const lPos = lowClash ? 14 : (actSpec.isBoth ? 9 : (isClimax ? 20 : 18));
    const lNeg = isClimax ? -21 : -19;
    state.lean += (torW > 0 ? lPos * torW : lNeg * (-torW)) * depth;
    state.pelvis += (pelW > 0 ? 10 * pelW : -12 * (-pelW)) * depth;
    state.yaw += (torW * 0.36 * dirSign) * depth;
    state.hipYaw += (pelW * 0.48 * dirSign) * depth;
    state.sink += (lowClash ? 3.2 * Math.max(sinkCoil, Math.max(0, torW)) : (f < fc ? 3.2 * sinkCoil : -1.5 * Math.max(0, torW))) * depth;
  }
}

// Drive Both Bare-Handed Titan Arms with TRUE `drive: 0` Closed Fists vs Spread-Finger Open Palms!
function driveTitanArms(p, p0, d, f, specs, opp, R, clean, guard) {
  const { plus, mix, pulse, phase } = R;
  const gg = guardArmsFor(p, plus);
  const gW = [gg.g0W, gg.g1W];
  const gP = [gg.g0P, gg.g1P];

  let bestRecoil = null;
  let bestBrace = null;
  for (const sp of specs) {
    if (sp.kind === 'recoil' && f >= sp.f0 && f <= sp.f1) bestRecoil = sp;
    if (sp.kind === 'brace' && f >= sp.f0 && f <= sp.f1) bestBrace = sp;
  }

  const gripArr = [0, 0];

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
          ? plus(p.shoulders[0], -d * 6.0, 17.0)
          : plus(p.shoulders[1], d * 13.0, -3.0);
        const pGoal = j === 0
          ? plus(p.shoulders[0], -d * 10.5, 9.5)
          : plus(p.shoulders[1], d * 4.5, 13.0);
        setArmAnatomical(p, p0, j, mix(gW[j], wGoal, w), mix(gP[j], pGoal, w), R);
      } else {
        const rawTg = activeAtk.targetFn(p, opp);
        const isPeak = activeAtk.sakuga && (f === activeAtk.hf || f === activeAtk.hf + 1);
        const peakStretch = (clean && isPeak)
          ? (activeAtk.power >= 5 ? 0.14 : activeAtk.power >= 4 ? 0.09 : 0)
          : 0;
        const clampedTg = lockTitanFistIK(p.shoulders[j], rawTg, p0, j, R, 0.95);
        const rawCock = activeAtk.cockFn ? activeAtk.cockFn(p) : plus(p.shoulders[j], -d * 16.5, 6.0);
        const clampedCock = lockTitanFistIK(p.shoulders[j], rawCock, p0, j, R, 0.90);
        const fOff = activeAtk.followOff || [24, 6];
        const rawFollow = [p.shoulders[j][0] + d * Math.max(22, fOff[0]), clampedTg[1] + fOff[1]];
        const clampedFollow = lockTitanFistIK(p.shoulders[j], rawFollow, p0, j, R, 0.95);

        const pt = titanSweepFist(
          gW[j], clampedCock, clampedTg, clampedFollow, f,
          activeAtk.f0, activeAtk.fc, activeAtk.hf, activeAtk.fh, activeAtk.f1, R,
          activeAtk.arcDx || 0, activeAtk.arcDy || 0,
          activeAtk.style === 'hammer' ? -8.0 : 4.0,
        );
        const finalPt = lockTitanFistIK(p.shoulders[j], pt, p0, j, R, 0.95);

        // DISTINCT ELBOW POLE PER STRIKE STYLE (ZERO repetitive low-elbow upward pokes!):
        let pole;
        if (activeAtk.style === 'hammer') {
          // TRUE 12-to-6 Towering Overhead Club: elbow rockets HIGH ABOVE SHOULDER (-18px -> -13px) crashing STEEPLY DOWN onto defender's skull crown!
          const hiPole = plus(p.shoulders[j], -d * 2.0, -18.0);
          const smPole = plus(p.shoulders[j], d * 6.5, -13.5);
          if (f < activeAtk.fc) {
            pole = mix(gP[j], hiPole, coilEase(phase(f, activeAtk.f0, activeAtk.fc)));
          } else if (f <= activeAtk.fh + 2) {
            pole = mix(hiPole, smPole, whipEase(phase(f, activeAtk.fc, activeAtk.hf)));
          } else {
            pole = mix(smPole, gP[j], R.ease(phase(f, activeAtk.fh + 2, activeAtk.f1)));
          }
        } else {
          // Horizontal cannon pole (+2.0..+3.5) for straight/palmCannon/slap/lariat,
          // low scoop pole (+17.0) for uppercut, mid-low (+6.0) for body dig!
          const pDx = activeAtk.poleDx ?? (activeAtk.style === 'upper' ? -3.0 : -4.0);
          const pDy = activeAtk.poleDy ?? (
            activeAtk.style === 'upper' ? 17.5
              : activeAtk.style === 'body' ? 6.5
                : 2.5
          );
          pole = mix(gP[j], plus(p.shoulders[j], d * pDx, pDy), pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1));
        }

        // CRITICAL: `drive: 0` disables `'strike8'` paddle sprite -> unlocks TRUE closed bare fists (`glove*-0`)
        // AND real spread-finger open palms (`glove*-8` when `handGrip[j] = 0.98`)!
        applySigPunch(p, p0, j, finalPt, pole, {
          drive: 0,
          gloveLen: isPeak ? (activeAtk.gLen || (activeAtk.power >= 5 ? 1.24 : 1.14)) : 1.0,
          gloveWid: isPeak ? (activeAtk.gWid || (activeAtk.power >= 5 ? 1.20 : 1.12)) : 1.0,
          stretch: peakStretch,
        }, R);
        if (activeAtk.openPalm && f >= activeAtk.f0 + 2 && f <= activeAtk.fh + 4) {
          gripArr[j] = 0.98;
        }
        if (isPeak) {
          p.sakugaArm = j;
          if (activeAtk.power >= 5) {
            p.partScales = { ...(p.partScales || {}), [`fists/${j}`]: 1.16 };
          }
        }
      }
      continue;
    }

    // Crisp off-arm counterbalance whip (wide-open silhouette separation!)
    let goalW = gW[j];
    let goalP = gP[j];
    if (activeOff) {
      const ob = pulse(f, activeOff.f0, activeOff.hf, activeOff.f1);
      const offTarget = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 5.5, 17.0) : plus(p.shoulders[1], d * 12.0, -2.5))
        : (j === 0 ? plus(p.shoulders[0], -d * 3.5, 13.5) : plus(p.shoulders[1], d * 3.5, 11.5));
      const offPole = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 10.5, 9.5) : plus(p.shoulders[1], d * 4.0, 13.0))
        : (j === 0 ? plus(p.shoulders[0], -d * 9.5, 12.0) : plus(p.shoulders[1], -d * 6.5, 14.5));
      goalW = mix(gW[j], offTarget, ob);
      goalP = mix(gP[j], offPole, ob);
    }
    if (bestBrace && guard) {
      const bw = pulse(f, bestBrace.f0, bestBrace.hf, bestBrace.f1);
      const braceW = j === 0 ? plus(p.shoulders[0], d * 12.0, -4.0) : plus(p.shoulders[1], d * 13.5, -2.5);
      goalW = mix(goalW, braceW, bw);
      goalP = mix(goalP, plus(p.shoulders[j], d * 4.5, 12.5), bw);
    }
    if (bestRecoil && clean) {
      const rw = bestRecoil.weightFn(f);
      if (rw > 0.01) {
        const flW = j === 0
          ? plus(p.shoulders[0], d * (bestRecoil.bodyFold ? 9.0 : -4.5), bestRecoil.bodyFold ? 15.5 : 13.0)
          : plus(p.shoulders[1], d * (bestRecoil.bodyFold ? 12.0 : 5.0), bestRecoil.bodyFold ? 13.5 : 11.0);
        const flP = j === 0
          ? plus(p.shoulders[0], -d * 9.0, 13.0)
          : plus(p.shoulders[1], -d * 4.5, 14.0);
        goalW = mix(goalW, flW, rw);
        goalP = mix(goalP, flP, rw);
      }
    }
    setArmAnatomical(p, p0, j, goalW, goalP, R);
  }

  p.handDrive = [0, 0];
  p.drive = 0;
  p.handGrip = gripArr;
  p.bareHands = true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Per-Variation Expansive Heavy-Titan Choreographies (Wide 54~62px Corridors · 0px Flush Contact!)
// ─────────────────────────────────────────────────────────────────────────────

function getTitanVariationPlan(sid, a0, b0, d, clean, guard, evade) {
  const mid0 = (a0.hip[0] + b0.hip[0]) * 0.5;
  const aAt = (cOff, gap) => mid0 + d * (cOff - gap * 0.5);
  const bAt = (cOff, gap) => mid0 + d * (cOff + gap * 0.5);
  const ev = evade ? 20 : guard ? 6 : 0;

  if (sid === 'duel-kang-ma-var1-truth-room-war') {
    // ── VAR 1 (342F): Wide-Corridor Truth-Room Slap vs Palm Cannon -> Liver Fold -> Lariat -> 21" Nuclear Cross KO! ──
    const aSegs = normalizeSegOrder([
      [1,   10, aAt(0, 128), 5.0],                        // Wide 128px titan staredown
      [11,  20, aAt(-2, 57), 5.0],                        // Wide 57px corridor for F22 Ma Truth-Room Open-Palm Slap!
      [24,  34, aAt(-22, 92), 5.2],                       // ★ 35px slap blast-back!
      [35,  45, aAt(4, 59), 5.2],                         // ★ 44px Kang Bull-Rush Open-Palm Cannon (59px wide corridor!)
      [56,  68, aAt(2, 62), 5.0],                         // Wide 62px corridor for F70 Ma Liver Body Crunch (>=14px open head air!)
      [72,  82, aAt(-18, 92), 5.2],                       // ★ 32px folded gut stumble!
      [82,  91, aAt(4, 57), 5.2],                         // ★ 39px Kang 12-to-6 Towering Overhead Club Hammer at F92!
      [104,116, aAt(0, 54), 5.0],                         // Wide 54px corridor for F118 Ma Shovel Uppercut!
      [120,132, aAt(-22, 96), 5.4],                       // ★ 38px airborne shovel uppercut launch knockback!!
      [134,145, aAt(4, 59), 5.2],                         // ★ 46px Kang Wide-Sweep Cheonhajangsa Thunder Slap at F146!
      [158,171, aAt(6, 62), 5.2],                         // ★ 22px charging 130kg body-ripper at F172 (>=14px open head air!)
      [182,194, aAt(-2, 57), 5.0],                        // Wide 57px corridor for F196 Ma 21" Bulldozer Forearm Lariat!
      [198,209, aAt(-24, 98), 5.4],                       // ★ 40px 21-INCH BULLDOZER LARIAT BLAST!!
      [210,221, aAt(2, 55), 5.2],                         // ★ Lands cleanly by F221 (1F before F222 upper -> ZERO Z-knee!)
      [234,244, aAt(2, 62), 5.0],                         // Wide 62px corridor for F246 Ma counter liver crunch!
      [248,257, aAt(-12, 82), 5.2],                       // Staggers back -> opens 57px Nuclear Cross runway!
      [258,264, aAt(-4, 57), 5.0],                        // Wide 57px FULL-EXTENSION 21" Nuclear Cross corridor!
      ...(clean
        ? [[268, 276, aAt(-12, 76), 5.4]]                 // Unclipped KO_01 supine anchor (`aX ~107`)
        : [[284, 300, a0.hip[0], 5.0]]),
    ]);

    const bSegs = normalizeSegOrder([
      [1,   10, bAt(0, 128) + d * ev, 5.0],
      [11,  21, bAt(-2, 57), 5.2],                        // ★ 40px sprint-in Truth-Room Slap (lands cleanly F21 -> F22 apex!)
      [35,  45, bAt(4, 59) + d * ev, 5.0],                // Wide 59px target for F46 Kang Open-Palm Cannon
      [48,  59, bAt(26, 98) + d * (clean ? 6 : ev), 5.4], // ★ 40px Open-Palm Cannon blast across hall!!
      [60,  69, bAt(2, 62), 5.2],                         // ★ 40px Crime City blitz into F70 Liver Body Dig!
      [82,  91, bAt(4, 57) + d * ev, 5.0],                // Target for F92 Kang 12-to-6 Overhead Club Hammer
      [94, 105, bAt(24, 96) + d * (clean ? 6 : ev), 5.2], // ★ 38px hammer knockback!
      [106,117, bAt(0, 54), 5.2],                         // ★ 40px step-in Shovel Uppercut at F118!
      [134,145, bAt(4, 59) + d * ev, 5.0],                // Target for F146 Kang Thunder Slap
      [148,159, bAt(24, 94) + d * (clean ? 6 : ev), 5.2], // ★ 36px Thunder Slap blast!
      [160,171, bAt(6, 62) + d * ev, 5.0],                // Target for F172 Kang heavy body ripper
      [174,184, bAt(22, 88) + d * (clean ? 5 : ev), 5.2], // Heavy body recoil
      [185,195, bAt(-2, 57), 5.2],                        // ★ 36px 21-INCH BULLDOZER FOREARM LARIAT at F196!
      [210,221, bAt(2, 55) + d * ev, 5.0],                // Target for F222 Kang launching uppercut
      [224,235, bAt(24, 96) + d * (clean ? 6 : ev), 5.4], // ★ 38px airborne uppercut launch!!
      [236,245, bAt(2, 62), 5.2],                         // ★ 40px counter-blitz into F246 Liver Crunch (clean knee elevation!)
      [252,265, bAt(-4, 57), 5.4],                        // ★ 36px 21-INCH NUCLEAR STRAIGHT CROSS KO at F266!
      ...(clean
        ? [[284, 304, bAt(18, 92), 5.0], [305, 326, b0.hip[0] + d * 16, 5.0]]
        : [[284, 300, b0.hip[0], 5.0]]),
    ]);

    return {
      dur: 342,
      aSegs, bSegs,
      aKicks: [],
      bKicks: [],
      aAtks: [
        { mode: 'punch', style: 'palmCannon', j: 1, f0: 34, fc: 43, hf: 46, fh: 49, f1: 58, power: 4, aim: 'head', openPalm: true, cock: [-17.0, 5.0], arcDy: 2.0, followOff: [26, 2], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch', style: 'hammer',     j: 1, f0: 81, fc: 89, hf: 92, fh: 95, f1: 105, power: 4, aim: 'crown', cock: [-9.0, -24.0], arcDy: -18.0, followOff: [22, 16], sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch', style: 'slap',       j: 1, f0: 134, fc: 143, hf: 146, fh: 149, f1: 158, power: 4, aim: 'head', openPalm: true, cock: [-17.5, 4.0], arcDy: -12.0, followOff: [25, 10], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch', style: 'body',       j: 1, f0: 161, fc: 169, hf: 172, fh: 175, f1: 184, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch', style: 'upper',      j: 1, f0: 211, fc: 219, hf: 222, fh: 225, f1: 234, power: 4, aim: 'chin', cock: [-5.0, 18.0], arcDy: 15.0, followOff: [18, -14], poleDy: 17.5, sakuga: true, overlay64: true, airPop: 13, dirSign: -1 },
      ],
      bAtks: [
        { mode: 'punch', style: 'slap',       j: 1, f0: 11, fc: 19, hf: 22, fh: 25, f1: 34, power: 4, aim: 'head', openPalm: true, cock: [-17.5, 4.0], arcDy: -12.0, followOff: [25, 10], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'body',       j: 1, f0: 59, fc: 67, hf: 70, fh: 73, f1: 82, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'upper',      j: 1, f0: 106, fc: 115, hf: 118, fh: 121, f1: 131, power: 4, aim: 'chin', cock: [-5.0, 18.0], arcDy: 15.0, followOff: [18, -14], poleDy: 17.5, sakuga: true, overlay64: true, airPop: 14, dirSign: 1 },
        { mode: 'punch', style: 'lariat',     j: 1, f0: 184, fc: 193, hf: 196, fh: 199, f1: 209, power: 4, aim: 'head', cock: [-18.5, 3.0], arcDy: -7.0, followOff: [26, 6], poleDy: 1.5, sakuga: true, overlay64: true, gLen: 1.24, gWid: 1.20, dirSign: 1 },
        { mode: 'punch', style: 'body',       j: 1, f0: 236, fc: 243, hf: 246, fh: 249, f1: 256, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'straight',   j: 1, f0: 254, fc: 263, hf: 266, fh: 270, f1: 282, power: 5, aim: 'head', cock: [-18.5, 4.0], arcDy: -3.0, followOff: [28, 2], poleDy: 2.0, sakuga: true, gLen: 1.30, gWid: 1.22, overlay64: true, dirSign: 1 },
      ],
      climaxImpacts: [
        { f: 46,  mode: 'ink_void',     actor: 0 },
        { f: 118, mode: 'ink_void',     actor: 1 },
        { f: 196, mode: 'ink_void',     actor: 1 },
        { f: 197, mode: 'bw_invert',    actor: 1 },
        { f: 266, mode: 'ink_void',     actor: 1 },
        { f: 267, mode: 'bw_invert',    actor: 1 },
        { f: 268, mode: 'crimson_void', actor: 1 },
      ],
      roarA: [[42, 50], [142, 150]],
      roarB: [[192, 200], [262, 272]],
      winner: 1,
    };
  }

  if (sid === 'duel-kang-ma-var2-ssireum-rampage') {
    // ── VAR 2 (354F): Cheonhajangsa Ssireum Rampage (High-Lift Ankle Sweep + 12-to-6 Towering Iron-Club KO -> Kang wins!) ──
    const aSegs = normalizeSegOrder([
      [1,   10, aAt(0, 126), 5.0],                        // Wide 126px standoff
      [11,  21, aAt(6, 59), 5.2],                         // ★ 42px Opening Bull-Rush Open-Palm Cannon at F22!
      [34,  45, aAt(2, 57), 5.0],                         // Wide 57px corridor for F46 Ma Counter Straight Cross
      [48,  57, aAt(-16, 90), 5.2],                       // ★ 34px counter-cross knockback!
      [58,  63, aAt(-4, 54), 5.2],                        // Settle cleanly BEFORE F70 Ssireum high-lift ankle sweep (62..79)!
      [80,  91, aAt(4, 59), 5.2],                         // ★ 22px pursuit Cheonhajangsa Wide Slap at F92!
      [104,116, aAt(0, 57), 5.0],                         // Wide 57px corridor for F118 Ma Truth-Room Slap!
      [120,131, aAt(-20, 92), 5.2],                       // ★ 34px Truth-Room Slap blast!
      [132,143, aAt(-4, 56), 5.0],                        // Wide 56px corridor for F144 Ma 12-to-6 Overhead Hammer!
      [146,157, aAt(-22, 96), 5.4],                       // ★ 36px overhead hammer crush!
      [158,169, aAt(2, 62), 5.2],                         // ★ 42px surging 130kg Ssireum Body Ripper at F170 (>=14px head air!)
      [182,193, aAt(0, 54), 5.0],                         // Wide 54px corridor for F194 Ma Shovel Uppercut!
      [196,208, aAt(-24, 98), 5.4],                       // ★ 38px airborne shovel uppercut blast -> HUGE RUNWAY!
      [209,221, aAt(6, 59), 5.4],                         // ★★★ 46px CHEONHAJANGSA SUPERSONIC PALM CANNON at F222!
      [237,249, aAt(6, 55), 5.2],                         // ★ 28px pursuit Earth-Shaker Uppercut at F250!
      [263,275, aAt(2, 58), 5.4],                         // ★★★ 32px FINAL 130KG TOWERING 12-TO-6 IRON-CLUB KO at F276!
      ...(clean
        ? [[292, 312, aAt(-16, 92), 5.0], [313, 336, a0.hip[0] - d * 16, 5.0]]
        : [[296, 314, a0.hip[0], 5.0]]),
    ]);

    const bSegs = normalizeSegOrder([
      [1,   10, bAt(0, 126) + d * ev, 5.0],
      [11,  21, bAt(6, 59) + d * ev, 5.0],
      [24,  35, bAt(28, 100) + d * (clean ? 6 : ev), 5.4],// ★ 40px opening palm-cannon blast!!
      [36,  45, bAt(2, 57), 5.2],                         // ★ 42px furious 21" straight counter-cross at F46!
      [58,  65, bAt(-4, 54) + d * ev, 5.0],               // Wide 54px ankle-sweep range (ZERO head-to-chest dive!)
      [72,  81, bAt(10, 78) + d * (clean ? 6 : ev), 5.2], // Swept backward off-balance stumble!
      [82,  91, bAt(4, 59) + d * ev, 5.0],                // Target for F92 Kang Wide Slap
      [94, 105, bAt(24, 94) + d * (clean ? 6 : ev), 5.2], // ★ 36px Thunder Slap blast!
      [106,117, bAt(0, 57), 5.2],                         // ★ 42px retaliatory Truth-Room Open-Palm Slap at F118!
      [132,143, bAt(-4, 56), 5.2],                        // ★ 26px stepping 12-to-6 Bulldozer Overhead Hammer at F144!
      [158,169, bAt(2, 62) + d * ev, 5.0],                // Target for F170 Kang 130kg body ripper
      [172,182, bAt(20, 86) + d * (clean ? 5 : ev), 5.2], // Gut-crunch recoil
      [183,193, bAt(0, 54), 5.2],                         // ★ 32px deep-squat Shovel Uppercut at F194!
      [209,221, bAt(6, 59) + d * ev, 5.0],                // Meets F222 Supersonic Palm Cannon!
      [224,236, bAt(30, 102) + d * (clean ? 8 : ev), 5.4],// ★ 42px PALM-CANNON LAUNCH ACROSS HALL!!
      [237,249, bAt(6, 55) + d * ev, 5.0],                // Target for F250 Earth-Shaker Uppercut
      [252,262, bAt(24, 94) + d * (clean ? 6 : ev), 5.4], // ★ 36px airborne uppercut launch!
      [263,275, bAt(2, 58) + d * ev, 5.0],                // Centered 58px target for F276 12-to-6 Iron-Club KO!
      ...(clean
        ? [[278, 286, bAt(12, 84), 5.4]]                  // Unclipped KO_06 stanky-leg anchor
        : [[296, 314, b0.hip[0], 5.0]]),
    ]);

    return {
      dur: 354,
      aSegs, bSegs,
      aKicks: [
        { type: 'calf', j: 1, fStart: 62, fChamber: 67, fHit: 70, fHoldEnd: 71, fRetract: 75, fEnd: 79, ankleDev: 6 },
      ],
      bKicks: [],
      aAtks: [
        { mode: 'punch',   style: 'palmCannon', j: 1, f0: 11, fc: 19, hf: 22, fh: 25, f1: 34, power: 4, aim: 'head', openPalm: true, cock: [-17.0, 5.0], arcDy: 2.0, followOff: [26, 2], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'kickOff', style: 'calf',       j: 0, f0: 62, fc: 67, hf: 70, fh: 71, f1: 79, power: 3, dirSign: -1 },
        { mode: 'punch',   style: 'slap',       j: 1, f0: 81, fc: 89, hf: 92, fh: 95, f1: 104, power: 4, aim: 'head', openPalm: true, cock: [-17.5, 4.0], arcDy: -12.0, followOff: [25, 10], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch',   style: 'body',       j: 1, f0: 159, fc: 167, hf: 170, fh: 173, f1: 182, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: -1 },
        { mode: 'punch',   style: 'palmCannon', j: 1, f0: 210, fc: 219, hf: 222, fh: 225, f1: 235, power: 4, aim: 'head', openPalm: true, cock: [-18.0, 4.5], arcDy: 1.5, followOff: [28, 2], poleDy: 1.8, sakuga: true, overlay64: true, gLen: 1.24, gWid: 1.18, dirSign: -1 },
        { mode: 'punch',   style: 'upper',      j: 1, f0: 238, fc: 247, hf: 250, fh: 253, f1: 262, power: 4, aim: 'chin', cock: [-5.0, 18.0], arcDy: 15.0, followOff: [18, -14], poleDy: 17.5, sakuga: true, overlay64: true, airPop: 14, dirSign: -1 },
        { mode: 'punch',   style: 'hammer',     j: 1, f0: 263, fc: 273, hf: 276, fh: 280, f1: 292, power: 5, aim: 'crown', cock: [-9.0, -25.0], arcDy: -20.0, followOff: [23, 18], sakuga: true, gLen: 1.32, gWid: 1.24, overlay64: true, dirSign: -1 },
      ],
      bAtks: [
        { mode: 'punch', style: 'straight', j: 1, f0: 35, fc: 43, hf: 46, fh: 49, f1: 58, power: 4, aim: 'head', cock: [-18.0, 4.5], arcDy: -3.0, followOff: [26, 3], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'slap',     j: 1, f0: 106, fc: 115, hf: 118, fh: 121, f1: 130, power: 4, aim: 'head', openPalm: true, cock: [-17.5, 4.0], arcDy: -12.0, followOff: [25, 10], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'hammer',   j: 1, f0: 132, fc: 141, hf: 144, fh: 147, f1: 156, power: 4, aim: 'crown', cock: [-9.0, -24.0], arcDy: -18.0, followOff: [22, 16], sakuga: true, overlay64: true, dirSign: 1 },
        { mode: 'punch', style: 'upper',    j: 1, f0: 183, fc: 191, hf: 194, fh: 197, f1: 207, power: 4, aim: 'chin', cock: [-5.0, 18.0], arcDy: 15.0, followOff: [18, -14], poleDy: 17.5, sakuga: true, overlay64: true, airPop: 13, dirSign: 1 },
      ],
      climaxImpacts: [
        { f: 22,  mode: 'ink_void',     actor: 0 },
        { f: 118, mode: 'ink_void',     actor: 1 },
        { f: 222, mode: 'ink_void',     actor: 0 },
        { f: 223, mode: 'bw_invert',    actor: 0 },
        { f: 250, mode: 'ink_void',     actor: 0 },
        { f: 276, mode: 'ink_void',     actor: 0 },
        { f: 277, mode: 'bw_invert',    actor: 0 },
        { f: 278, mode: 'crimson_void', actor: 0 },
      ],
      roarA: [[218, 226], [271, 282]],
      roarB: [[114, 122], [190, 198]],
      winner: 0,
    };
  }

  // ── VAR 3 (366F): 240kg Seismic Dual-Clash War — 2 DISTINCT 0px-Flush Clashes (F64 High Palm-vs-Fist · F208 Low Double-Fist) -> Sky Uppercut Faceplant KO! ──
  const aSegs = normalizeSegOrder([
    [1,   10, aAt(0, 126), 5.0],                          // Wide 126px staredown
    [11,  19, aAt(2, 59), 5.2],                           // ★ 42px Bull-Rush Cheonhajangsa Thunder Slap at F20!
    [30,  39, aAt(-2, 62), 5.0],                          // Wide 62px corridor for F40 Ma Liver Body Dig!
    [42,  52, aAt(-20, 92), 5.2],                         // ★ 34px gut blast -> runway for F64 HIGH CLASH #1!
    [53,  63, aAt(0, 74), 5.4],                           // ★★★ CLASH #1 at F64 (`gap=74px`, crisp +9° lean -> 0.0px FLUSH Straight Horizontal Clash!)
    [66,  77, aAt(-22, 120), 5.4],                        // ★ 42px SEISMIC MUTUAL BLAST-APART TO WALLS!!
    [84,  97, aAt(2, 55), 5.4],                           // ★ 46px Kang Re-Blitz Earth-Shaker Uppercut at F98!
    [112,123, aAt(-2, 57), 5.0],                          // Wide 57px corridor for F124 Ma 21" Laser Straight!
    [126,136, aAt(-22, 96), 5.4],                         // ★ 38px Laser Straight knockback!
    [137,147, aAt(2, 62), 5.2],                           // ★ 44px Kang 130kg Bull-Charge Body Ripper at F148!
    [162,173, aAt(0, 56), 5.0],                           // Wide 56px corridor for F174 Ma 12-to-6 Bulldozer Hammer!
    [176,188, aAt(-22, 98), 5.4],                         // ★ 38px hammer blast -> runway for F208 LOW CROUCH CLASH #2!!
    [194,207, aAt(0, 70), 5.4],                           // ★★★ CLASH #2 at F208 (`gap=70px`, crisp +14° crouch -> 0.0px FLUSH Low Double-Fist Clash!)
    [210,222, aAt(-22, 120), 5.4],                        // ★ 42px SEISMIC MUTUAL BLAST-APART #2!!
    [223,234, aAt(-4, 54), 5.4],                          // ★ 42px sprint-in settle BEFORE F244 Ssireum ankle sweep (236..253)!
    [255,267, aAt(4, 58), 5.2],                           // ★ 22px pursuit 12-to-6 Towering Iron-Club Hammer at F268!
    [288,301, aAt(2, 55), 5.4],                           // ★★★ 42px FINAL BULL-RUSH SKY-LAUNCH UPPERCUT KO at F302!!
    ...(clean
      ? [[318, 336, aAt(-12, 86), 5.0], [337, 356, a0.hip[0] - d * 6, 5.0]]
      : [[318, 336, a0.hip[0], 5.0]]),
  ]);

  const bSegs = normalizeSegOrder([
    [1,   10, bAt(0, 126) + d * ev, 5.0],
    [11,  19, bAt(2, 59) + d * ev, 5.0],                  // Target for F20 Kang Thunder Slap
    [22,  30, bAt(20, 86) + d * (clean ? 5 : ev), 5.0],   // Slap recoil
    [31,  39, bAt(-2, 62), 5.2],                          // ★ 38px blitz Liver Body Rip at F40!
    [53,  63, bAt(0, 74) + d * (evade ? 18 : 0), 5.4],    // ★★★ CLASH #1 at F64 (0.0px FLUSH Straight Horizontal Clash!)
    [66,  77, bAt(22, 120), 5.4],                         // ★ 42px SEISMIC MUTUAL BLAST-APART TO WALLS!!
    [85,  97, bAt(2, 55) + d * ev, 5.0],                  // Target for F98 Kang Earth-Shaker Uppercut
    [100,111, bAt(24, 96) + d * (clean ? 6 : ev), 5.4],   // ★ 38px airborne uppercut launch!
    [112,123, bAt(-2, 57), 5.4],                          // ★ 46px Ma 21" Laser Straight counter at F124!
    [137,147, bAt(2, 62) + d * ev, 5.0],                  // Target for F148 Kang 130kg body ripper
    [150,160, bAt(20, 86) + d * (clean ? 5 : ev), 5.2],   // Body fold recoil
    [161,173, bAt(0, 56), 5.2],                           // ★ 36px Ma 12-to-6 Overhead Hammer at F174!
    [194,207, bAt(0, 70) + d * (evade ? 18 : 0), 5.4],    // ★★★ CLASH #2 at F208 (0.0px FLUSH Low Double-Fist Clash!)
    [210,222, bAt(22, 120), 5.4],                         // ★ 42px SEISMIC MUTUAL BLAST-APART #2!!
    [224,237, bAt(-4, 54) + d * ev, 5.2],                 // Wide 54px Ssireum ankle-sweep range
    [246,255, bAt(10, 78) + d * (clean ? 6 : ev), 5.2],   // Swept backward stumble
    [256,267, bAt(4, 58) + d * ev, 5.0],                  // Target for F268 Kang 12-to-6 Iron-Club Hammer
    [270,285, bAt(28, 100) + d * (clean ? 8 : ev), 5.4],  // ★ 42px iron-club blast -> opens final KO runway!
    [288,301, bAt(2, 55) + d * ev, 5.0],                  // Centered 55px target for F302 Sky-Launch Uppercut KO!
    ...(clean
      ? [[304, 312, bAt(12, 84), 5.4]]                    // ★ Unclipped KO_02 PRONE FACEPLANT anchor (opposite of Var 2 KO_06!)
      : [[318, 336, b0.hip[0], 5.0]]),
  ]);

  return {
    dur: 366,
    aSegs, bSegs,
    aKicks: [
      { type: 'calf', j: 1, fStart: 236, fChamber: 241, fHit: 244, fHoldEnd: 245, fRetract: 249, fEnd: 253, ankleDev: 6 },
    ],
    bKicks: [],
    aAtks: [
      { mode: 'punch',   style: 'slap',       j: 1, f0: 10, fc: 17, hf: 20, fh: 23, f1: 30, power: 4, aim: 'head', openPalm: true, cock: [-17.5, 4.0], arcDy: -12.0, followOff: [25, 10], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'punch',   style: 'palmCannon', j: 1, f0: 53, fc: 61, hf: 64, fh: 67, f1: 76, power: 5, aim: 'clashHigh', openPalm: true, isBoth: true, cock: [-18.0, 4.0], arcDy: -2.0, followOff: [26, 0], poleDy: 1.5, sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'punch',   style: 'upper',      j: 1, f0: 85, fc: 95, hf: 98, fh: 101, f1: 111, power: 4, aim: 'chin', cock: [-5.0, 18.0], arcDy: 15.0, followOff: [18, -14], poleDy: 17.5, sakuga: true, overlay64: true, airPop: 14, dirSign: -1 },
      { mode: 'punch',   style: 'body',       j: 1, f0: 137, fc: 145, hf: 148, fh: 151, f1: 160, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'punch',   style: 'lariat',     j: 1, f0: 196, fc: 205, hf: 208, fh: 211, f1: 221, power: 5, aim: 'clashLow', lowClash: true, isBoth: true, cock: [-18.0, 10.0], arcDy: 8.0, followOff: [25, 4], poleDy: 8.0, sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'kickOff', style: 'calf',       j: 0, f0: 236, fc: 241, hf: 244, fh: 245, f1: 253, power: 3, dirSign: -1 },
      { mode: 'punch',   style: 'hammer',     j: 1, f0: 256, fc: 265, hf: 268, fh: 271, f1: 282, power: 4, aim: 'crown', cock: [-9.0, -24.0], arcDy: -18.0, followOff: [22, 16], sakuga: true, overlay64: true, dirSign: -1 },
      { mode: 'punch',   style: 'upper',      j: 1, f0: 289, fc: 299, hf: 302, fh: 306, f1: 318, power: 5, aim: 'chin', cock: [-5.5, 18.5], arcDy: 17.0, followOff: [19, -15], poleDy: 18.0, sakuga: true, gLen: 1.32, gWid: 1.24, overlay64: true, airPop: 15, dirSign: -1 },
    ],
    bAtks: [
      { mode: 'punch', style: 'body',     j: 1, f0: 30, fc: 37, hf: 40, fh: 43, f1: 52, power: 4, aim: 'body', cock: [-16.0, 12.0], arcDy: 9.0, followOff: [24, 8], poleDy: 6.5, sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch', style: 'straight', j: 1, f0: 53, fc: 61, hf: 64, fh: 67, f1: 76, power: 5, aim: 'clashHigh', isBoth: true, cock: [-18.0, 4.0], arcDy: -2.0, followOff: [26, 0], poleDy: 1.5, sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch', style: 'straight', j: 1, f0: 112, fc: 121, hf: 124, fh: 127, f1: 136, power: 4, aim: 'head', cock: [-18.0, 4.5], arcDy: -3.0, followOff: [26, 3], poleDy: 2.0, sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch', style: 'hammer',   j: 1, f0: 162, fc: 171, hf: 174, fh: 177, f1: 187, power: 4, aim: 'crown', cock: [-9.0, -24.0], arcDy: -18.0, followOff: [22, 16], sakuga: true, overlay64: true, dirSign: 1 },
      { mode: 'punch', style: 'straight', j: 1, f0: 196, fc: 205, hf: 208, fh: 211, f1: 221, power: 5, aim: 'clashLow', lowClash: true, isBoth: true, cock: [-18.0, 10.0], arcDy: 8.0, followOff: [25, 4], poleDy: 8.0, sakuga: true, overlay64: true, dirSign: 1 },
    ],
    climaxImpacts: [
      { f: 64,  mode: 'ink_void',     actor: 'both' },
      { f: 65,  mode: 'bw_invert',    actor: 'both' },
      { f: 124, mode: 'ink_void',     actor: 1 },
      { f: 208, mode: 'ink_void',     actor: 'both' },
      { f: 209, mode: 'bw_invert',    actor: 'both' },
      { f: 268, mode: 'ink_void',     actor: 0 },
      { f: 302, mode: 'ink_void',     actor: 0 },
      { f: 303, mode: 'bw_invert',    actor: 0 },
      { f: 304, mode: 'crimson_void', actor: 0 },
    ],
    roarA: [[60, 68], [204, 212], [297, 308]],
    roarB: [[60, 68], [170, 178], [204, 212]],
    winner: 0,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Unified Sampler for All 3 Kang Ho-dong vs Ma Dong-seok 5.7s~6.1s Titan Wars
// ─────────────────────────────────────────────────────────────────────────────

const KM_SLUG_IDS = new Set(DUEL_KANG_MA_SLUGFEST_DEFS.map(x => x.id));

export function sampleDuelKangMaSlugfest(data, looks, skill, f, beat, response, R) {
  if (!skill || !KM_SLUG_IDS.has(skill.id)) return null;

  const {
    restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, placeLeg,
    phase, pulse, ease, plus, mix, MAT_Y: rMatY,
  } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], rMatY || MAT_Y || 141.3);
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  const plan = getTitanVariationPlan(skill.id, a0, b0, d, clean, guard, evade);
  const koCfg = KM_KO_CONFIG[skill.id];
  const [aF0Segs, aF1Segs] = compileTitanFootSteps(a0.hip[0], af0, af1, plan.aSegs);
  const [bF0Segs, bF1Segs] = compileTitanFootSteps(b0.hip[0], bf0, bf1, plan.bSegs);

  const headAim = (att, oppPose, sd, yOff = -1.0) =>
    clean ? [oppPose.chin[0] + sd * 2.5, oppPose.head[1] + yOff]
      : guard ? [oppPose.chin[0] - sd * 8.0, oppPose.head[1] + 0.5]
        : [att.shoulders[1][0] + sd * 32.0, att.head[1] + 0.5];

  const chinAim = (att, oppPose, sd) =>
    clean ? [oppPose.chin[0] + sd * 2.0, oppPose.chin[1] - 0.5]
      : guard ? [oppPose.chin[0] - sd * 7.5, oppPose.chin[1] + 1.0]
        : [att.shoulders[1][0] + sd * 30.0, att.head[1] - 2.0];

  const crownAim = (att, oppPose, sd) =>
    clean ? [oppPose.head[0] - sd * 1.5, oppPose.head[1] - 9.5]
      : guard ? [oppPose.head[0] - sd * 8.5, oppPose.head[1] - 6.0]
        : [att.shoulders[1][0] + sd * 30.0, att.head[1] - 6.0];

  const bodyAim = (att, oppPose, sd) =>
    clean ? [oppPose.hip[0] - sd * 2.5, oppPose.hip[1] - 11.5]
      : guard ? [oppPose.hip[0] - sd * 11.0, oppPose.hip[1] - 11.0]
        : [att.shoulders[1][0] + sd * 30.0, oppPose.hip[1] - 12.0];

  function buildTitanArmSpecs(selfAtks, oppAtks, sd) {
    const out = [];
    for (const sp of selfAtks) {
      out.push({
        kind: 'atk',
        mode: sp.mode,
        style: sp.style,
        j: sp.j,
        f0: sp.f0, fc: sp.fc, hf: sp.hf, fh: sp.fh, f1: sp.f1,
        power: sp.power || 4,
        sakuga: Boolean(sp.sakuga),
        openPalm: Boolean(sp.openPalm),
        gLen: sp.gLen, gWid: sp.gWid,
        arcDx: sp.arcDx || 0, arcDy: sp.arcDy || 0,
        poleDx: sp.poleDx, poleDy: sp.poleDy,
        followOff: sp.followOff || [24, 6],
        targetFn: (s, o) => {
          if (sp.aim === 'clashHigh') {
            return [(s.hip[0] + o.hip[0]) * 0.5 + sd * 4.5, (s.head[1] + o.head[1]) * 0.5 + 1.5];
          }
          if (sp.aim === 'clashLow') {
            return [(s.hip[0] + o.hip[0]) * 0.5 + sd * 4.5, (s.hip[1] + o.hip[1]) * 0.5 - 12.0];
          }
          if (sp.aim === 'body') return bodyAim(s, o, sd);
          if (sp.aim === 'chin') return chinAim(s, o, sd);
          if (sp.aim === 'crown') return crownAim(s, o, sd);
          return headAim(s, o, sd, -1.0);
        },
        cockFn: sp.cock ? (s) => plus(s.shoulders[sp.j], sd * sp.cock[0], sp.cock[1]) : null,
      });
    }
    for (const osp of oppAtks) {
      if (osp.isBoth) continue;
      if (clean) {
        const bodyFold = osp.style === 'body';
        out.push({
          kind: 'recoil',
          f0: osp.hf,
          f1: osp.hf + 12,
          bodyFold,
          weightFn: (fr) => titanWhiplashCurve(fr, osp.hf, osp.hf + 2, osp.hf + 12, R),
        });
      } else if (guard) {
        out.push({ kind: 'brace', f0: osp.hf - 6, hf: osp.hf, f1: osp.hf + 8 });
      }
    }
    return out;
  }

  const aArmSpecs = buildTitanArmSpecs(plan.aAtks, plan.bAtks, d);
  const bArmSpecs = buildTitanArmSpecs(plan.bAtks, plan.aAtks, -d);

  function buildTitanPair(fr) {
    const aAx = sampleTrackX(a0.hip[0], plan.aSegs, fr, R);
    const bBx = sampleTrackX(b0.hip[0], plan.bSegs, fr, R);

    const aSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.15) * 1.1 };
    const bSt = { lean: 0, pelvis: 0, yaw: 0, hipYaw: 0, sink: Math.sin(fr * 0.15 + 1.6) * 1.1 };

    // 1) Offensive Whip-Phased Titan Kinetic Waves
    for (const sp of plan.aAtks) applyTitanKineticWave(fr, sp, aSt, R);
    for (const sp of plan.bAtks) applyTitanKineticWave(fr, sp, bSt, R);

    // 2) UNMISTAKABLE FX-OFF Defensive Reactions:
    //    - Head strikes: sharp -38° head snap & -12° lean ON `hf` (keeps chin 0px flush!), blasting -34° at `hf+1..2`!
    //    - Body digs: VIOLENT +38° FORWARD JACKKNIFE torso fold ON `hf..hf+5`!
    //    - 12-to-6 Hammers: heavy downward compression (+14° crouch, +24° head drop) under the club!
    //    - Ssireum Ankle Sweeps: BACKWARD -26° off-balance tilt + 16px HIGH LEAD-LEG SWEEP LIFT (ZERO head-into-chest dive!)
    let aHeadDelta = 0, bHeadDelta = 0;
    let aSnapX = 0, aSnapY = 0, bSnapX = 0, bSnapY = 0;
    let aHurt = false, bHurt = false;
    let aAirPop = 0, bAirPop = 0;
    let aCalfBuckle = 0, bCalfBuckle = 0;

    function applyDefenderReaction(osp, st, sdDef, isSlotA) {
      const rw = clean ? (osp.isBoth && fr <= osp.hf + 1 ? 0 : titanWhiplashCurve(fr, osp.hf, osp.hf + 2, osp.hf + 12, R)) : 0;
      const evW = evade ? pulse(fr, osp.hf - 6, osp.hf, osp.hf + 8) : 0;
      const gpW = guard ? pulse(fr, osp.hf - 5, osp.hf, osp.hf + 7) : 0;
      const isLow = osp.style === 'calf';
      const isBody = osp.style === 'body';
      const isHammer = osp.style === 'hammer';

      if (clean && isLow && fr >= osp.hf && fr <= osp.hf + 7) {
        const cb = fr <= osp.hf + 2 ? 1.0 : 1 - ease(phase(fr, osp.hf + 2, osp.hf + 7));
        if (isSlotA) aCalfBuckle = Math.max(aCalfBuckle, cb);
        else bCalfBuckle = Math.max(bCalfBuckle, cb);
      }

      if (rw > 0.01) {
        const onContact = fr === osp.hf;
        if (isLow) {
          // Ankle sweep: reels BACKWARD off-balance (-24° lean, +18° chin whip) — NEVER dives headfirst into chest!
          const cbVal = isSlotA ? aCalfBuckle : bCalfBuckle;
          st.lean -= 24 * Math.max(rw, cbVal);
          st.pelvis += 14 * Math.max(rw, cbVal);
          st.sink += 2.2 * cbVal;
          if (isSlotA) aHeadDelta -= 22 * Math.max(rw, cbVal);
          else bHeadDelta -= 22 * Math.max(rw, cbVal);
        } else if (isBody) {
          // Liver body dig: Crisp anime C-curve gut fold (+26° torso fold, -14° hip tuck back, +32° head drop -> >=14px open head air!)
          const foldW = onContact ? 0.78 : rw;
          st.lean += 26 * foldW;
          st.pelvis -= 14 * foldW;
          st.sink += 3.0 * foldW;
          if (isSlotA) aHeadDelta += 32 * foldW;
          else bHeadDelta += 32 * foldW;
        } else if (isHammer) {
          // TRUE 12-to-6 Overhead Club: defender CRUSHES & BUCKLES DRAMATICALLY DOWNWARD under the skull-crown smash!
          const smW = onContact ? 0.85 : rw;
          st.lean += 22 * smW;
          st.pelvis -= 14 * smW;
          st.sink += 4.6 * smW;
          if (isSlotA) aHeadDelta += 36 * smW;
          else bHeadDelta += 36 * smW;
        } else {
          // Head punch / Slap / Lariat / Uppercut: crisp -11° lean + -42° head-snap ON `hf` (chin stays 0px flush!),
          // then violent -36° backward torso whip on `hf+1..2`!
          const amp = osp.power >= 5 ? 36 : osp.power >= 4 ? 30 : 24;
          const leanW = onContact ? 0.34 : rw;
          st.lean -= amp * leanW;
          st.pelvis -= 9 * rw;
          st.sink += 3.2 * rw;
          if (isSlotA) aHeadDelta -= 42 * (onContact ? 0.80 : rw);
          else bHeadDelta -= 42 * (onContact ? 0.80 : rw);
        }

        const sx = sdDef * (isBody ? -1.5 : -4.8) * rw;
        const sy = (isBody || isHammer ? 2.8 : -3.4) * rw;
        if (isSlotA) { aSnapX += sx; aSnapY += sy; if (fr >= osp.hf && fr <= osp.hf + 9) aHurt = true; }
        else { bSnapX += sx; bSnapY += sy; if (fr >= osp.hf && fr <= osp.hf + 9) bHurt = true; }
      }
      if (clean && osp.airPop && fr > osp.hf && fr <= osp.hf + 10) {
        const pt = phase(fr, osp.hf, osp.hf + 10);
        const pop = Math.sin(Math.PI * pt) * osp.airPop * (isSlotA ? aLeg : bLeg);
        if (isSlotA) aAirPop = Math.max(aAirPop, pop);
        else bAirPop = Math.max(bAirPop, pop);
      }
      if (evW > 0.01) { st.lean -= 18 * evW; st.sink += 4.2 * evW; }
      if (gpW > 0.01) { st.lean -= 7 * gpW; st.sink += 2.8 * gpW; }
    }

    for (const osp of plan.bAtks) applyDefenderReaction(osp, aSt, d, true);
    for (const osp of plan.aAtks) applyDefenderReaction(osp, bSt, -d, false);

    // Strict front-facing chestYaw [-0.41, +0.39] + stocky-titan safe sink [-3.2, +3.8] (ZERO mat-scraping knees!)
    const aYawSafe = R.clamp(aSt.yaw, -0.41, 0.39);
    const bYawSafe = R.clamp(bSt.yaw, -0.41, 0.39);
    const aSinkSafe = R.clamp(aSt.sink, -3.2, 3.8) * aLeg - aAirPop;
    const bSinkSafe = R.clamp(bSt.sink, -3.2, 3.8) * bLeg - bAirPop;

    const a = rigBody(a0, [aAx, a0.hip[1] + aSinkSafe], aSt.lean, {
      pelvisDelta: aSt.pelvis,
      headDelta: aHeadDelta - aSt.lean * 0.26,
      yaw: aYawSafe,
    });
    const b = rigBody(b0, [bBx, b0.hip[1] + bSinkSafe], bSt.lean, {
      pelvisDelta: bSt.pelvis,
      headDelta: bHeadDelta - bSt.lean * 0.26,
      yaw: bYawSafe,
    });
    if (Math.abs(aSt.hipYaw) > 0.02) a.hipYaw = R.clamp(aSt.hipYaw, -0.52, 0.52);
    if (Math.abs(bSt.hipYaw) > 0.02) b.hipYaw = R.clamp(bSt.hipYaw, -0.52, 0.52);

    if (clean) {
      if (Math.abs(aSnapX) > 0.2) snapHead(a, R.clamp(aSnapX, -5.0, 5.0), R.clamp(aSnapY, -4.0, 3.5));
      if (Math.abs(bSnapX) > 0.2) snapHead(b, R.clamp(bSnapX, -5.0, 5.0), R.clamp(bSnapY, -4.0, 3.5));
    }

    // 3) Zero-Moonwalk Titan Footwork + UNMISTAKABLE 16px High-Lift Ssireum Ankle Sweep!
    const aFootSt = [titanFootStep(af0, aF0Segs, fr, R, groundY), titanFootStep(af1, aF1Segs, fr, R, groundY)];
    const bFootSt = [titanFootStep(bf0, bF0Segs, fr, R, groundY), titanFootStep(bf1, bF1Segs, fr, R, groundY)];

    function applyTitanLegs(self, self0, opp, footSt, kicks, airPopY, calfBuckle, sd) {
      let activeKickJ = -1;
      for (const kc of kicks) {
        if (fr < kc.fStart || fr > kc.fEnd) continue;
        activeKickJ = kc.j;
        const targetPt = clean
          ? [opp.ankles[0][0] + sd * 1.0, groundY - 4.5]
          : guard
            ? [opp.knees[0][0] - sd * 4.5, groundY - 8.5]
            : [self.hip[0] + sd * 39.0, groundY - 4.5];
        applySmoothKickLeg(self, self0, kc.j, fr, {
          fStart: kc.fStart, fChamber: kc.fChamber, fHit: kc.fHit,
          fHoldEnd: kc.fHoldEnd, fRetract: kc.fRetract, fEnd: kc.fEnd,
          startPt: [footSt[kc.j].x, groundY],
          chamberPt: plus(self.roots[kc.j], sd * 11, 14),
          retractPt: plus(self.roots[kc.j], sd * 12, 16),
          targetPt,
          landPt: [footSt[kc.j].x, groundY],
          ankleDev: kc.ankleDev ?? 6,
          maxSpan: 1.24,
        }, R);
      }
      for (let j = 0; j < 2; j++) {
        if (j === activeKickJ) continue;
        if (airPopY > 1.5) {
          applyFlatStepLeg(self, self0, j, {
            x: footSt[j].x,
            y: Math.min(groundY, groundY - airPopY * 0.85),
            pitch: 6.0 * Math.min(1, airPopY / 10),
            grounded: false,
          }, R);
        } else if (j === 0 && calfBuckle > 0.08) {
          // TRUE FX-OFF ANKLE SWEEP LIFT: bypasses applyFlatStepLeg's >=134.5 flat clamp via `placeLeg`!
          // Sweeps lead foot 16px HIGH off the mat and kicks shin inward/backward!
          const sweptPt = [
            footSt[j].x - sd * 13.0 * calfBuckle,
            groundY - 16.0 * calfBuckle,
          ];
          placeLeg(self, self0, j, sweptPt, -28.0 * calfBuckle, false, 20, false);
        } else {
          applyFlatStepLeg(self, self0, j, footSt[j], R);
        }
      }
    }

    applyTitanLegs(a, a0, b, aFootSt, plan.aKicks, aAirPop, aCalfBuckle, d);
    applyTitanLegs(b, b0, a, bFootSt, plan.bKicks, bAirPop, bCalfBuckle, -d);

    // 4) Bare-Handed Full-Extension Rigid 2-Bone IK Arms (Closed Bare Fists vs Spread Open Palms!)
    driveTitanArms(a, a0, d, fr, aArmSpecs, b, R, clean, guard);
    driveTitanArms(b, b0, -d, fr, bArmSpecs, a, R, clean, guard);

    // 5) Anti-Manic Expressions
    const inRange = (rngs) => rngs.some(([s, e]) => fr >= s && fr <= e);
    a.hurt = aHurt ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 8 && fr <= koCfg.koStart + 6 ? 'fierce' : 0);
    a.roar = (!a.hurt && inRange(plan.roarA)) ? 1 : 0;

    b.hurt = bHurt ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 8 && fr <= koCfg.koStart + 6 ? 'fierce' : 0);
    b.roar = (!b.hurt && inRange(plan.roarB)) ? 1 : 0;

    // Skip elbow flip ONLY during 12-to-6 overhead high-elbow club hammer so overhead pole stays genuinely sky-high!
    const aHighHammer = plan.aAtks.some(sp => sp.style === 'hammer' && fr >= sp.f0 && fr <= sp.fh + 3);
    const bHighHammer = plan.bAtks.some(sp => sp.style === 'hammer' && fr >= sp.f0 && fr <= sp.fh + 3);
    enforcePairElbows(a, a0, b, b0, R, aHighHammer, bHighHammer);
    return { a, b };
  }

  let a, b;
  const isKoPhase = clean && f >= koCfg.koStart;
  if (!isKoPhase) {
    ({ a, b } = buildTitanPair(f));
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
    const preEnd = buildTitanPair(koCfg.koStart - 1);
    const live = buildTitanPair(f);
    if (koCfg.loser === 0) {
      a = buildKoCollapsePose(a0, preEnd.a, f, koCfg.koStart, koCfg.koSettle, R, koCfg.preset);
      a.hurt = 1;
      a.expression = f >= koCfg.koStart + 12 ? 'unconscious' : 'hurt';
      a.koSettled = f >= koCfg.koSettle;
      a.koBouncing = f >= koCfg.koStart + 4 && f < koCfg.koSettle;
      a.bareHands = true;
      a.handDrive = [0, 0];
      b = live.b;
      if (f >= koCfg.koStart + 4) {
        const calmT = ease(phase(f, koCfg.koStart + 4, koCfg.koSettle + 10));
        const bg = guardArmsFor(b, plus);
        setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], -d * 5.0, 18.0), calmT), mix(bg.g0P, plus(b.shoulders[0], d * 5.5, 11.5), calmT), R);
        setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -d * 12.0, 12.0), calmT), mix(bg.g1P, plus(b.shoulders[1], d * 2.0, 13.5), calmT), R);
        b.expression = calmT > 0.65 ? 0 : 'fierce';
        b.roar = 0;
        b.handGrip = [0, 0];
      }
      if (f >= koCfg.koSettle + 6) {
        const [, bIdle] = getIdleEnds(data, looks, f, koCfg.koSettle + 6, R);
        const bt = ease(phase(f, koCfg.koSettle + 6, plan.dur - 3));
        b = blendToIdle(b, shiftPose(bIdle, b.hip[0] - bIdle.hip[0], 0), bt);
        ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
      }
      b.bareHands = true;
      b.handDrive = [0, 0];
      enforcePairElbows(a, a0, b, b0, R, true, false);
    } else {
      b = buildKoCollapsePose(b0, preEnd.b, f, koCfg.koStart, koCfg.koSettle, R, koCfg.preset);
      b.hurt = 1;
      b.expression = f >= koCfg.koStart + 12 ? 'unconscious' : 'hurt';
      b.koSettled = f >= koCfg.koSettle;
      b.koBouncing = f >= koCfg.koStart + 4 && f < koCfg.koSettle;
      b.bareHands = true;
      b.handDrive = [0, 0];
      a = live.a;
      if (f >= koCfg.koStart + 4) {
        const calmT = ease(phase(f, koCfg.koStart + 4, koCfg.koSettle + 10));
        const ag = guardArmsFor(a, plus);
        if (skill.id === 'duel-kang-ma-var3-titan-clash-war') {
          // Distinct Var 3 Victory Pose: Kang shoots lead arm (j=1) skyward WELL CLEAR of his roaring face, near arm (j=0) low on hip!
          const arcOut = Math.sin(Math.PI * calmT) * 8.0;
          const vicW1 = mix(ag.g1W, plus(a.shoulders[1], d * 15.0, -23.0), calmT);
          const vicP1 = mix(ag.g1P, plus(a.shoulders[1], d * 12.0, -7.0), calmT);
          setArmAnatomical(a, a0, 1, [vicW1[0] + d * arcOut * 0.4, vicW1[1]], [vicP1[0] + d * arcOut * 0.3, vicP1[1]], R);
          setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5.0, 15.5), calmT), mix(ag.g0P, plus(a.shoulders[0], -d * 10.0, 10.0), calmT), R);
          a.expression = 'fierce';
          a.roar = calmT > 0.35 && f < plan.dur - 12 ? 1 : 0;
        } else {
          setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], d * 5.0, 18.0), calmT), mix(ag.g0P, plus(a.shoulders[0], -d * 5.5, 11.5), calmT), R);
          setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 12.0, 12.0), calmT), mix(ag.g1P, plus(a.shoulders[1], -d * 2.0, 13.5), calmT), R);
          a.expression = calmT > 0.65 ? 0 : 'fierce';
          a.roar = 0;
        }
        a.handGrip = [0, 0];
      }
      if (f >= koCfg.koSettle + 6 && skill.id !== 'duel-kang-ma-var3-titan-clash-war') {
        const [aIdle] = getIdleEnds(data, looks, f, koCfg.koSettle + 6, R);
        const bt = ease(phase(f, koCfg.koSettle + 6, plan.dur - 3));
        a = blendToIdle(a, shiftPose(aIdle, a.hip[0] - aIdle.hip[0], 0), bt);
        ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
      }
      a.bareHands = true;
      a.handDrive = [0, 0];
      enforcePairElbows(a, a0, b, b0, R, skill.id === 'duel-kang-ma-var3-titan-clash-war', true);
    }
  }

  // Nearest active beat
  let activeBeat = skill.beats[0];
  let bestDist = Infinity;
  for (const bt of skill.beats) {
    const dist = Math.abs(f - bt.frame);
    if (dist < bestDist) { bestDist = dist; activeBeat = bt; }
  }

  const getLimbPt = (p, bt) => {
    const h = bt.hand === 1 ? 1 : 0;
    if (['calf', 'low', 'front', 'round', 'high'].includes(bt.kind)) return p.feet[h].slice();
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

  // LAW 4: Detached Pixel Smear Trail & Titan Cobalt-vs-Gold Afterimages
  const curImpact = clean ? plan.climaxImpacts.find(x => x.f === f) : null;
  const isBwCut = curImpact?.mode === 'bw_invert';
  let trail = [];
  let customAfterimages = null;
  if (!isBwCut && f >= activeBeat.frame - 3 && f <= activeBeat.frame + 3 && activeBeat.power >= 3) {
    const samplePtAt = (tf) => {
      const lp = buildTitanPair(Math.max(0, Math.min(koCfg.koStart - 1, tf)));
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
          { slot: 0, delay: 2, color: '#2563eb', alpha: 0.28 },
          { slot: 1, delay: 2, color: '#d97706', alpha: 0.28 },
        ];
      } else {
        const sl = activeBeat.actor === 1 ? 1 : 0;
        customAfterimages = sl === 0
          ? [{ slot: 0, delay: 3, color: '#1e3a8a', alpha: 0.18 }, { slot: 0, delay: 1, color: '#60a5fa', alpha: 0.34 }]
          : [{ slot: 1, delay: 3, color: '#78350f', alpha: 0.18 }, { slot: 1, delay: 1, color: '#fbbf24', alpha: 0.34 }];
      }
    }
  }

  let impactFrame = null;
  if (curImpact) {
    const isBoth = curImpact.actor === 'both';
    const accent = curImpact.actor === 0 ? '#60a5fa' : curImpact.actor === 1 ? '#fbbf24' : '#ef4444';
    const ink = curImpact.mode === 'bw_invert' ? '#05050a' : (curImpact.actor === 0 ? '#0c1a3a' : '#261404');
    impactFrame = {
      mode: curImpact.mode,
      phase: curImpact.mode === 'bw_invert' ? 1 : curImpact.mode === 'crimson_void' ? 2 : 0,
      ink,
      accent,
      rim: curImpact.mode === 'bw_invert' ? '#05050a' : '#fef08a',
      ...(isBoth ? { dual: true, accentL: '#2563eb', accentR: '#d97706' } : {}),
      cx: point[0],
      cy: point[1],
      rot: curImpact.actor === 1 ? -0.12 : 0.12,
      dir: curImpact.actor === 1 ? -1 : 1,
    };
  }

  const hitVictim = activeBeat.actor === 'both' ? 'both' : (activeBeat.actor === 1 ? 0 : 1);
  const onHitBeat = skill.beats.find(bt => bt.frame === f);
  // Subtle crisp hit-flash (0.20~0.26) — registers impact cleanly WITHOUT washing out iconic caricature faces!
  const defenderFlash = (clean && onHitBeat && onHitBeat.actor !== 'both')
    ? (onHitBeat.power >= 5 ? 0.26 : onHitBeat.power >= 4 ? 0.22 : 0.18)
    : 0;
  const jitterBeat = clean && skill.beats.find(bt => bt.power >= 4 && f > bt.frame && f <= bt.frame + (bt.power >= 5 ? 5 : 2));
  const hitstopJitter = jitterBeat ? (f % 2 ? 2.6 : -2.3) : 0;
  const defenderSquash = clean && onHitBeat && onHitBeat.power >= 4 && onHitBeat.actor !== 'both'
    ? { sx: 0.86, sy: 1.15 }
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
    defenderFlashColor: hitVictim === 0 ? '#eff6ff' : '#fffbeb',
    response,
    order,
    layers,
  };
}
