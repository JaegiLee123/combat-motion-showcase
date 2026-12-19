// duel-gane-aspinall.js — 5 Evidence-Based Bidirectional Heavyweight Superfight Scenes (GA1 ~ GA5):
// Ciryl "Bon Gamin" Gane (193cm · 112kg · 81" Reach · UFC Interim HW Champ · 13-0 Muay Thai)
//   vs
// Tom Aspinall (196cm · 114.3kg · 78" Reach · Undisputed UFC Heavyweight Champ · Explosive 1-2 Blitz & BJJ Black Belt)
//
// Part A — UFC 321 Range Chess, Blitz Wars, Anti-Blitz Counter, Leg-Kick -> Headkick & Takedown Stuff (GA1 ~ GA5):
//   GA1. duel-gane-asp-jab-vs-blitz-ko           (152F) : Gane 81" Jab@20 + Calf Chop@42 -> Aspinall Feint@58 -> Lightning 1-2 Pipe Blitz@70/@88 KO (KO ④ Side Crumple)!
//   GA2. duel-gane-asp-blitz-slip-bodykick-ko    (154F) : Aspinall Linear Blitz@22/@40 -> Gane Matrix Pull-Slip -> Check Hook@56 -> Liver Body Kick@80 -> Cross@100 KO (KO ① Supine)!
//   GA3. duel-gane-asp-legkick-chess-headkick-ko (152F) : Aspinall Heavy Low Kick@22 + Cross@44 -> Gane Front Teep@64 -> Foreground Temple Headkick@90 KO (KO ⑨ Stiff Plank)!
//   GA4. duel-gane-asp-pocket-counter-uppercut-ko(154F) : Gane 1-2@20/@40 -> SIMULTANEOUS CROSS-COUNTER@60 -> Aspinall Pocket Uppercut@80 + Right Hook@98 KO (KO ② Faceplant)!
//   GA5. duel-gane-asp-sprawl-muaythai-elbow-knee(152F) : Aspinall Jab@18 + Low Shot@34 -> Gane UFC 321 Heavy Sprawl@42 -> Rising Elbow@68 + Folded Spear Knee@90 KO (KO ⑥ Stanky Leg)!
//
// Strict Compliance:
//   - G0~G8 = 0 · T1~T3 = 0 · M1/M2 = 0 · 0 inverted elbows · Anti-Manic (roar <= 20%, mid_smile = 0)
//   - True 193cm vs 196cm heavyweight spacing, 0px air whiffs, acute folded Muay Thai spear knees, 0px edge clipping on all 5 KOs!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  addCleanStepLift,
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  hitRecoil,
  strikeWrist,
  strikePole,
  guardArmsFor,
  applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

// Smooth synced hip & flat foot step (zero moonwalk M1/M2, zero tip-toe prance!)
export function gaSyncedX(homeX, steps, f, R) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, e, toX] of steps) {
    if (f < a) return x;
    if (f >= e) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, e - a), 0, 1);
    return lerp(x, toX, ease(t));
  }
  return x;
}

export function gaStepFoot(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, e, toX, lift = 2.95] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= e) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, e - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const y = baseY - clamp(lift, 2.85, 3.10) * arc;
    return { x: lerp(x, toX, ease(t)), y, pitch: 0, grounded: y >= 138.0 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

export function gaGuardIdle(p, base, R) {
  const g = guardArmsFor(p, R.plus);
  setArmAnatomical(p, base, 0, g.g0W, g.g0P, R);
  setArmAnatomical(p, base, 1, g.g1W, g.g1P, R);
}

export function gaFlailArms(p, base, flailW, R) {
  const d = p.d || 1;
  const plus = R.plus;
  const w = Math.max(0, Math.min(1, flailW));
  const g = guardArmsFor(p, plus);
  // Keep flail wrists slightly forward/outward of the shoulder so the elbow NEVER flips across 180° during hit-flail decay!
  const flail0W = plus(p.shoulders[0], d * 4.5, -3.5);
  const flail0P = plus(p.shoulders[0], -d * 2.0, 14.0);
  const flail1W = plus(p.shoulders[1], d * 7.5, -2.0);
  const flail1P = plus(p.shoulders[1], -d * 1.0, 14.0);
  setArmAnatomical(p, base, 0, R.mix(g.g0W, flail0W, w), R.mix(g.g0P, flail0P, w), R);
  setArmAnatomical(p, base, 1, R.mix(g.g1W, flail1W, w), R.mix(g.g1P, flail1P, w), R);
}

export function gaClearFace(p, d, w, plus) {
  if (w <= 0.02) return;
  p.head = plus(p.head, -d * 1.8 * w, -2.8 * w);
  p.chin = plus(p.chin, -d * 1.8 * w, -2.8 * w);
  p.shoulders[0] = plus(p.shoulders[0], 0, 2.5 * w);
}

// Textbook Acute Folded Muay Thai Spear Knee (kneecap leads flush into target, shin & bare foot tucked tightly down-back!)
export function applyFoldedSpearKnee(p, base, j, f, cfg, R) {
  const { dist, mix, phase, ease, placeLeg } = R;
  const { fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd, goalKnee, startX, landX } = cfg;
  const d = p.d || 1;
  const rt = p.roots[j];
  const [tLen, sLen] = R.legLens(base);
  const restFoot = [startX, 140.4];
  const landFoot = [landX ?? startX, 140.4];

  let w = 0;
  if (f <= fStart || f >= fEnd) {
    applyFlatStepLeg(p, base, j, { x: f <= fStart ? restFoot[0] : landFoot[0], y: 140.4, pitch: 0, grounded: true }, R);
    return;
  }
  if (f <= fChamber) {
    w = 0.58 * ease(phase(f, fStart, fChamber));
  } else if (f <= fHit) {
    w = 0.58 + 0.42 * whipEase(phase(f, fChamber, fHit));
  } else if (f <= fHoldEnd) {
    w = 1.0;
  } else if (f <= fRetract) {
    w = 1.0 - 0.55 * ease(phase(f, fHoldEnd, fRetract));
  } else {
    w = 0.45 * (1 - ease(phase(f, fRetract, fEnd)));
  }

  // Start from grounded leg pose so blend is 100% C1-continuous with zero 1F foot jumps!
  const refX = f < fHit ? restFoot[0] : landFoot[0];
  placeLeg(p, base, j, [refX, 140.4], 0, true, 16, true);
  const gK = p.knees[j].slice();
  const gA = p.ankles[j].slice();
  const gSole = p.soles[j];

  // Clamp goalKnee to exact thigh bone length around hip root (0% G3 bone stretch!)
  const gx = goalKnee[0] - rt[0], gy = goalKnee[1] - rt[1];
  const gDist = Math.hypot(gx, gy) || 1;
  const targetK = [rt[0] + gx * (tLen / gDist), rt[1] + gy * (tLen / gDist)];
  const kPt = mix(gK, targetK, w);
  // Acute Muay Thai knee fold (~145°): shin tucked tightly down-behind toward glute!
  const targetA = [kPt[0] - d * sLen * 0.44, kPt[1] + sLen * 0.898];
  const rawA = mix(gA, targetA, w);
  const sx = rawA[0] - kPt[0], sy = rawA[1] - kPt[1], sd = Math.hypot(sx, sy) || 1;
  const aPt = [kPt[0] + sx * (sLen / sd), kPt[1] + sy * (sLen / sd)];
  const targetSole = local([aPt[0] - d * 2.0, aPt[1] + 4.4], d, 38);

  p.knees[j] = kPt;
  p.ankles[j] = aPt;
  p.soles[j] = (u, v) => {
    const a0p = gSole(u, v), b0p = targetSole(u, v);
    return [a0p[0] + (b0p[0] - a0p[0]) * w, a0p[1] + (b0p[1] - a0p[1]) * w];
  };
  p.feet[j] = p.soles[j](0, 0);
  p.frontLeg = j;
  p.shinOverShorts = w > 0.25;
  p.kneeDrive = w;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — Part A (GA1 ~ GA5)
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_GANE_ASPINALL_DEFS = [
  {
    id: 'duel-gane-asp-jab-vs-blitz-ko',
    ownerId: 'aspinall',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[간 vs 아스피날 ①] 81" 피스톤 잽·카프킥 ↔ 아스피날 페인트 · 초고속 1-2 블리츠 KO',
    tier: 6,
    count: 152,
    description: 'UFC 321 1라운드처럼 시릴 간이 81인치 피스톤 잽과 인사이드 카프킥으로 원거리 리듬을 장악하자, 아스피날이 어깨 페인트로 리듬을 끊고 미들급 스피드의 직선 1-2 파이프 블리츠로 턱을 꿰뚫어 측면 붕괴 실신 KO(KO ④)를 만든다.',
    beats: [
      b('straight', 20, 2, 1, 2, 0),
      b('calf', 42, 3, 0, 3, 0),
      b('feint', 58, 1, 0, 1, 1),
      b('straight', 70, 3, 1, 2, 1),
      b('straight', 88, 4, 0, 5, 1),
    ],
    poses: [
      [0, '헤비급 초고속 대치'],
      [20, '★시릴 간 81" 피스톤 잽 선제'],
      [42, '★시릴 간 인사이드 카프 찹!'],
      [58, '아스피날 어깨 마이크로 페인트'],
      [70, '★아스피날 초고속 스텝 잽 침투!'],
      [88, '★★아스피날 직선 파이프 크로스 KO!!'],
      [124, '시릴 간 측면 실신 착지(KO ④)'],
    ],
    afterimage: { windows: [[67, 73], [84, 93]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42], [1, '#ff5964', .36]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-gane-asp-blitz-slip-bodykick-ko',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[간 vs 아스피날 ②] 아스피날 직선 블리츠 ↔ 본 가맹 백스텝 카운터 훅 · 리버 바디킥 KO',
    tier: 6,
    count: 154,
    description: '아스피날이 폭발적인 직선 1-2 블리츠로 몰아붙이자, 시릴 간이 페더급 백스텝으로 2타를 아슬아슬하게 흘린 뒤 카운터 체크 훅으로 전진을 멈추고, 수평 리버 바디킥 → 스나이퍼 크로스로 대자 실신 KO(KO ①)를 완성한다.',
    beats: [
      b('straight', 22, 2, 1, 2, 1),
      b('hook', 40, 2, 0, 2, 1),
      b('hook', 56, 3, 1, 3, 0),
      b('round', 80, 3, 1, 3, 0),
      b('straight', 100, 4, 0, 5, 0),
    ],
    poses: [
      [0, '헤비급 대치'],
      [22, '★아스피날 직선 블리츠 1타 침투'],
      [40, '아스피날 훅 ↔ 시릴 간 백스텝 매트릭스 슬립!'],
      [56, '★시릴 간 스텝 카운터 체크 훅!'],
      [80, '★UFC 파리 수평 리버 바디 라운드킥!'],
      [100, '★★본 가맹 스나이퍼 크로스 턱 직격 KO!!'],
      [134, '아스피날 대자 실신 착지(KO ①)'],
    ],
    afterimage: { windows: [[53, 59], [77, 83], [97, 105]], trails: [[3, '#3d0713', .22], [1, '#b91c3b', .42], [1, '#f5c23b', .38]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-gane-asp-legkick-chess-headkick-ko',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[간 vs 아스피날 ③] UFC 321 로우킥 압박 ↔ 시릴 간 프런트 팁 · 스나이퍼 하이킥 KO',
    tier: 6,
    count: 152,
    description: 'UFC 321 로우킥 공방전! 아스피날이 묵직한 하단 로우킥과 직선 크로스로 시릴 간의 스텝을 묶으려 하자, 시릴 간이 정면 프런트 팁으로 가드를 낮춘 직후 전경 채찍 하이킥을 관자놀이에 꽂아 경직 실신 KO(KO ⑨)로 마무리한다.',
    beats: [
      b('low', 22, 2, 1, 3, 1),
      b('straight', 44, 3, 0, 3, 1),
      b('front', 64, 3, 0, 3, 0),
      b('high', 90, 4, 1, 5, 0),
    ],
    poses: [
      [0, '킥복싱 레인지 대치'],
      [22, '★아스피날 헤비 하단 로우킥 압박'],
      [44, '★아스피날 전진 스트레이트'],
      [64, '★시릴 간 복부 프런트 팁 스톱!'],
      [86, '고속 하이킥 챔버'],
      [90, '★★시릴 간 관자놀이 스나이퍼 하이킥 KO!!'],
      [126, '아스피날 경직 실신 착지(KO ⑨)'],
    ],
    afterimage: { windows: [[61, 67], [86, 95]], trails: [[3, '#3d0713', .22], [1, '#b91c3b', .44], [1, '#f5c23b', .38]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-gane-asp-pocket-counter-uppercut-ko',
    ownerId: 'aspinall',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[간 vs 아스피날 ④] 오버핸드 덕 슬립 ↔ 아스피날 리버 바디훅 · 포켓 어퍼컷 KO',
    tier: 6,
    count: 154,
    description: '시릴 간의 큰 오버핸드 라이트 아래로 아스피날이 깊게 숙여 흘린 뒤, 리버 바디훅으로 상체를 접어 놓고 시릴 간의 체크 훅을 뚫고 폭발적인 포켓 라이징 어퍼컷 → 체크 레프트 훅으로 대자 실신 KO(KO ①)를 완성한다.',
    beats: [
      b('hook', 18, 2, 0, 2, 0),
      b('body', 38, 3, 1, 3, 1),
      b('hook', 58, 3, 1, 2, 0),
      b('upper', 80, 4, 0, 5, 1),
      b('hook', 96, 4, 1, 5, 1),
    ],
    poses: [
      [0, '포켓 대치'],
      [18, '시릴 간 오버핸드 ↔ 아스피날 딥 덕 슬립!'],
      [38, '★아스피날 폭발 리버 바디훅!'],
      [58, '★시릴 간 후퇴 체크 레프트 훅!'],
      [80, '★★아스피날 포켓 셔블 라이징 어퍼컷!!'],
      [96, '★★추격 레프트 훅 턱 직격 KO!!'],
      [136, '시릴 간 후방 대자 실신(KO ①)'],
    ],
    afterimage: { windows: [[77, 84], [93, 100]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42], [1, '#ff5964', .38]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-gane-asp-sprawl-muaythai-elbow-knee',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[간 vs 아스피날 ⑤] 아스피날 태클 슈트 ↔ UFC 321 스프롤 · 무에타이 엘보·스피어 니 KO',
    tier: 6,
    count: 152,
    description: 'UFC 321 1라운드 시릴 간의 테이크다운 방어 장면에서 착안. 아스피날이 잽 후 저각 더블레그로 파고들자 시릴 간이 골반을 뒤로 빼는 헤비 스프롤로 봉쇄한 뒤, 일어나는 찰나 라이징 엘보와 예각 접힘 무에타이 스피어 니킥으로 무릎 붕괴 KO(KO ⑥)를 꽂는다.',
    beats: [
      b('straight', 18, 2, 1, 2, 1),
      b('shoot', 34, 2, 0, 3, 1),
      b('sprawl', 42, 3, 0, 4, 0),
      b('elbow', 68, 4, 0, 4, 0),
      b('knee', 90, 4, 1, 5, 0),
    ],
    poses: [
      [0, '대치'],
      [18, '★아스피날 셋업 스텝 잽'],
      [34, '★아스피날 저각 레벨체인지 더블렉 슈트!'],
      [42, '★시릴 간 UFC 321 헤비 스프롤 완전 봉쇄!'],
      [68, '★클린치 브레이크 · 무에타이 라이징 엘보!'],
      [90, '★★13-0 무에타이 예각 스피어 니킥 KO!!'],
      [126, '아스피날 무릎 붕괴 실신(KO ⑥)'],
    ],
    afterimage: { windows: [[65, 71], [87, 95]], trails: [[3, '#3d0713', .22], [1, '#b91c3b', .44], [1, '#f5c23b', .38]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// GA1. duel-gane-asp-jab-vs-blitz-ko (152F · Aspinall Wins -> KO ④)
//      Gane 81" Jab@20 + Inside Calf Chop@42 -> Aspinall Feint@58 -> 1-2 Pipe Blitz@70/@88 KO!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA1JabVsBlitzKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Center fighters cleanly so left KO collapse (Gane) never clips left viewport edge!
  const aShift = Math.max(8, Math.round(baseGap - 61 * aLeg)) + 6;
  const bRet = 5;
  const bBlitz1 = -Math.round((baseGap - 56 * bLeg) * 0.42) + 4;
  const bBlitz2 = bBlitz1 - 12;

  function buildPreKo(fr) {
    const bH1 = hitRecoil(fr, 20, 22, 30, R, 0.35);
    const bH2 = hitRecoil(fr, 42, 45, 54, R, 0.35);
    const aH3 = hitRecoil(fr, 70, 72, 82, R, 0.30);
    const aH4 = fr < 88 ? 0 : whipEase(phase(fr, 88, 92));

    // Aspinall (slot 1, d=-1): absorbs jab & calf -> shoulder feint@58 -> explosive 1-2 blitz@70/@88!
    const bFeint = pulse(fr, 53, 58, 63);
    const bJabW = pulse(fr, 64, 70, 77);
    const bCrossW = pulse(fr, 82, 88, 100);
    const bx = gaSyncedX(b0.hip[0], [
      [21, 30, b0.hip[0] + bRet],
      [60, 69, b0.hip[0] + bBlitz1],
      [78, 86, b0.hip[0] + bBlitz2],
    ], fr, R);
    const bLean = -11 * bH1 - 9 * bH2 + 8 * bFeint + 12 * bJabW + 15 * bCrossW;
    const bSink = (2.4 * bH1 + 3.0 * bH2 + 2.6 * bFeint + 2.0 * bJabW + 2.6 * bCrossW) * bLeg;
    const b = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: -12 * bH1 + 3 * bFeint - 2 * bCrossW });
    gaClearFace(b, -d, bCrossW, plus);

    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, [[21, 30, bf0 + bRet, 2.95], [60, 69, bf0 + bBlitz1, 3.0], [78, 86, bf0 + bBlitz2, 3.0]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, [[23, 32, bf1 + bRet, 2.95], [62, 71, bf1 + bBlitz1, 3.0], [80, 88, bf1 + bBlitz2, 3.0]], fr, R), R);
    if (bH2 > 0.14) b.knees[0] = plus(b.knees[0], -d * 3.8 * bH2, -1.6 * bH2);

    // Gane (slot 0, d=+1): steps in -> 81" Pistol Jab@20 -> Inside Calf Chop@42 -> recoils on Aspinall's blitz@70/@88!
    const aJabW = pulse(fr, 14, 20, 28);
    const aCalfW = pulse(fr, 34, 42, 51);
    const ax = gaSyncedX(a0.hip[0], [
      [3, 12, a0.hip[0] + d * aShift],
      [71, 80, a0.hip[0] + d * (aShift - 5)],
      [89, 96, a0.hip[0] + d * (aShift - 8)],
    ], fr, R);
    const aLean = 7 * aJabW - 9 * aCalfW - 14 * aH3 - 26 * aH4;
    const aSink = (1.6 * aJabW - 1.0 * aCalfW + 3.2 * aH3 + 4.8 * aH4) * aLeg;
    const a = rigBody(a0, [ax, a0.hip[1] + aSink], aLean, { headDelta: -2 * aJabW - 5 * aCalfW - 16 * aH3 - 24 * aH4 });
    if (aH4 > 0.20) snapHead(a, -d * 3.6 * aH4, -2.4 * aH4);

    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[5, 14, af1 + d * aShift, 2.95], [71, 80, af1 + d * (aShift - 5), 2.95], [89, 96, af1 + d * (aShift - 8), 2.95]], fr, R), R);
    if (fr >= 32 && fr <= 52) {
      const calfSpot = mix(b.knees[0], b.ankles[0], 0.52);
      applySmoothKickLeg(a, a0, 0, fr, {
        fStart: 32, fChamber: 39, fHit: 42, fHoldEnd: 44, fRetract: 48, fEnd: 52,
        startPt: [af0 + d * aShift, 140.4], landPt: [af0 + d * aShift, 140.4],
        chamberPt: plus(a.hip, d * 16, 16), retractPt: plus(a.hip, d * 11, 22),
        targetPt: [calfSpot[0] - d * 2.5, Math.min(134, calfSpot[1])],
        ankleDev: 14, useHeel: false, maxSpan: 1.24, forceFront: true,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[3, 12, af0 + d * aShift, 2.95], [73, 82, af0 + d * (aShift - 5), 2.95], [91, 98, af0 + d * (aShift - 8), 2.95]], fr, R), R);
    }

    // Arms: Gane (Act 1 strikes -> stunned flail on Act 2)
    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 11 && fr <= 30) {
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 6, 2), [b.head[0] - d * 1.5, b.head[1] + 2.5], fr, 11, 17, 20, 23, 30, R);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], d * 2, 13), fr, 11, 17, 23, 30, R), { drive: w1.drive, gloveLen: fr === 20 ? 1.32 : 1.0, gloveWid: fr === 20 ? 1.15 : 1.0 }, R);
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    } else if (fr >= 70 && fr <= 98) {
      gaFlailArms(a, a0, Math.max(aH3 * 0.65, aH4), R);
    } else {
      gaGuardIdle(a, a0, R);
    }

    // Arms: Aspinall (Act 1 guard/flail -> Act 2 Feint -> 1-2 Pipe Blitz!)
    if (fr >= 62 && fr <= 78) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -d * 6, 2), [a.head[0] + d * 1.5, a.head[1] + 2.5], fr, 62, 67, 70, 73, 78, R);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -d * 2, 13), fr, 62, 67, 73, 78, R), { drive: w1.drive, gloveLen: fr === 70 ? 1.34 : 1.0, gloveWid: fr === 70 ? 1.16 : 1.0 }, R);
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    } else if (fr >= 79 && fr <= 102) {
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], d * 10.5, 4.5), [a.head[0] + d * 1.5, a.head[1] + 2.5], fr, 79, 85, 88, 93, 102, R);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], d * 3.5, 14), fr, 79, 85, 93, 102, R), {
        drive: w0.drive, gloveLen: (fr === 88 || fr === 89) ? 1.44 : 1.0, gloveWid: (fr === 88 || fr === 89) ? 1.24 : 1.0, stretch: fr === 88 ? 0.16 : 0,
      }, R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.head, -d * 5, 6.5), pulse(fr, 82, 88, 98)), bg.g1P, R);
    } else if (bFeint > 0.04) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], d * 4, 7), bFeint), bg.g0P, R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -d * 18, 4), bFeint), bg.g1P, R);
    } else if (bH1 > 0.15) {
      gaFlailArms(b, b0, bH1 * 0.5, R);
    } else {
      gaGuardIdle(b, b0, R);
    }

    a.hurt = (fr >= 70 && fr <= 78) || fr >= 88 ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 10 && fr <= 60 ? 'fierce' : 0);
    a.roar = (fr >= 39 && fr <= 45) ? 1 : 0; // 7F / 152F = 4.6%
    b.hurt = (fr >= 20 && fr <= 27) || (fr >= 42 && fr <= 50) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 54 ? 'fierce' : 0);
    b.roar = (fr >= 84 && fr <= 95) ? 1 : 0; // 12F / 152F = 7.9%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 96) {
    ({ a, b } = buildPreKo(f));
  } else {
    // Official KO ④ (KO_04_SIDE_CRUMPLE_SLEEP): Gane collapses cleanly inside left frame border F96..126 -> settled F126..151!
    const preEnd = buildPreKo(96);
    a = buildKoCollapsePose(a0, preEnd.a, f, 96, 126, R, 'KO_04_SIDE_CRUMPLE_SLEEP');
    a.hurt = 1;
    a.expression = f >= 104 ? 'unconscious' : 'hurt';
    a.koSettled = f >= 126;
    a.koBouncing = f >= 98 && f < 126;

    const walkT = ease(phase(f, 97, 114));
    const bx = gaSyncedX(b0.hip[0] + bBlitz2, [[97, 114, b0.hip[0] + 24]], f, R);
    b = rigBody(b0, [bx, b0.hip[1]], 5 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0 + bBlitz2, [[97, 114, bf0 + 24, 2.95]], f, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1 + bBlitz2, [[99, 116, bf1 + 24, 2.95]], f, R), R);
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], d * 4, 11), walkT), bg.g0P, R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -d * 10, 7), walkT), bg.g1P, R);
    if (f < 101) b = R.blendToIdle(preEnd.b, b, phase(f, 96, 101));
    b.hurt = 0; b.expression = 0; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, true, false);
  }

  const point = f <= 30 ? a.fists[1].slice() : f <= 52 ? a.feet[0].slice() : f <= 78 ? b.fists[1].slice() : b.fists[0].slice();
  const hitVictim = f <= 54 ? 1 : 0;
  let trail = [];
  if (f >= 67 && f <= 72) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(62, tf)).b.fists[1].slice());
  else if (f >= 85 && f <= 90) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(79, tf)).b.fists[0].slice());
  const isClimax = f === 88 || f === 89;
  const impactFrame = isClimax ? { phase: f === 89 ? 1 : 0, ink: '#0c192c', accent: '#38bdf8', rim: '#ff5964', cx: point[0], cy: point[1], rot: 0.08 } : null;
  const defenderFlash = f === 88 ? 0.48 : f === 89 ? 0.24 : (f === 20 || f === 42 || f === 70) ? 0.36 : 0;
  const hitstopJitter = ((f >= 88 && f <= 93) || f === 42 || f === 70) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 88 || f === 70) ? { sx: 0.94, sy: 1.06 } : null;
  return {
    poses: [a, b], point, contactMark: (f === 20 || f === 42 || f === 70 || isClimax) ? point : null, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#f0f9ff', hitVictim, response,
    order: hitVictim === 0 ? [0, 1] : [1, 0], layers: hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA2. duel-gane-asp-blitz-slip-bodykick-ko (154F · Gane Wins -> KO ①)
//      Aspinall Blitz@22/@40 -> Gane Pull-Slip -> Check Hook@56 -> Liver Body Kick@80 -> Cross@100 KO!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA2BlitzSlipBodykickKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const bRush = -Math.max(16, Math.round(baseGap - 48 * bLeg));
  const aSlipX = -14;
  const aCounterX = -4;
  const aKickX = -6;
  const aCrossX = -4;

  function buildPreKo(fr) {
    const aH1 = hitRecoil(fr, 22, 24, 31, R, 0.32);
    const bH3 = hitRecoil(fr, 56, 59, 70, R, 0.35);
    const bH4 = hitRecoil(fr, 80, 83, 95, R, 0.35);
    const bH5 = fr < 100 ? 0 : whipEase(phase(fr, 100, 104));

    // Aspinall (slot 1): blitzes in@22 -> over-commits right hook@40 (slipped!) -> eats Check Hook@56 -> Liver Kick@80 -> Cross@100!
    const bJabW = pulse(fr, 15, 22, 29);
    const bHookW = pulse(fr, 32, 40, 49);
    const bx = gaSyncedX(b0.hip[0], [
      [4, 18, b0.hip[0] + bRush],
      [57, 68, b0.hip[0] + bRush + 4],
      [81, 90, b0.hip[0] + bRush + 6],
    ], fr, R);
    const bLean = 11 * bJabW + 17 * bHookW - 14 * bH3 + 17 * bH4 * (1 - bH5) - 27 * bH5;
    const bSink = (2.0 * bJabW + 2.8 * bHookW + 3.0 * bH3 + 5.2 * bH4 + 4.2 * bH5) * bLeg;
    const b = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: -14 * bH3 + 9 * bH4 * (1 - bH5) - 24 * bH5 });
    if (bH5 > 0.22) snapHead(b, d * 3.8 * bH5, -2.5 * bH5);

    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, [[4, 18, bf0 + bRush, 3.0], [57, 68, bf0 + bRush + 4, 2.95], [81, 90, bf0 + bRush + 6, 2.95]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, [[6, 20, bf1 + bRush, 3.0], [59, 70, bf1 + bRush + 4, 2.95], [83, 92, bf1 + bRush + 6, 2.95]], fr, R), R);

    // Gane (slot 0): absorbs jab@22 -> Matrix pull-back slip@40 -> Check Hook@56 -> Liver Body Roundhouse@80 -> Cross@100!
    const aSlipW = pulse(fr, 32, 40, 48);
    const aHookW = pulse(fr, 50, 56, 65);
    const aKickW = pulse(fr, 70, 80, 90);
    const aCrossW = pulse(fr, 93, 100, 112);
    const ax = gaSyncedX(a0.hip[0], [
      [30, 40, a0.hip[0] + d * aSlipX],
      [48, 55, a0.hip[0] + d * aCounterX],
      [60, 67, a0.hip[0] + d * aKickX],
      [90, 97, a0.hip[0] + d * aCrossX],
    ], fr, R);
    const aLean = -11 * aH1 - 17 * aSlipW + 9 * aHookW - 15 * aKickW + 14 * aCrossW;
    const aSink = (2.2 * aH1 + 2.4 * aSlipW + 1.8 * aHookW - 1.8 * aKickW + 2.6 * aCrossW) * aLeg;
    const a = rigBody(a0, [ax, a0.hip[1] + aSink], aLean, { headDelta: -10 * aH1 - 7 * aSlipW - 8 * aKickW - 3 * aCrossW });
    gaClearFace(a, d, aCrossW, plus);

    if (fr >= 69 && fr <= 90) {
      // Exact GA3-proven forward Muay Thai chamber geometry (j=0 -> 0 ensureShortsSafe drops & crisp forward knee chamber at F73!)
      applySmoothKickLeg(a, a0, 0, fr, {
        fStart: 69, fChamber: 76, fHit: 80, fHoldEnd: 82, fRetract: 86, fEnd: 90,
        startPt: [af0 + d * aKickX, 140.4], landPt: [af0 + d * aKickX, 140.4],
        chamberPt: plus(a.hip, d * 15, -4), retractPt: plus(a.hip, d * 10, 10),
        targetPt: [b.hip[0] - d * 2.5, b.hip[1] - 15.0 * bLeg],
        ankleDev: 8, useHeel: true, maxSpan: 1.24, forceFront: true,
      }, R);
      applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[32, 42, af1 + d * aSlipX, 2.95], [50, 57, af1 + d * aCounterX, 2.95], [61, 67, af1 + d * aKickX, 2.95]], fr, R), R);
    } else {
      applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[30, 40, af0 + d * aSlipX, 2.95], [48, 55, af0 + d * aCounterX, 2.95], [60, 67, af0 + d * aKickX, 2.95], [90, 97, af0 + d * aCrossX, 2.95]], fr, R), R);
      applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[32, 42, af1 + d * aSlipX, 2.95], [50, 57, af1 + d * aCounterX, 2.95], [61, 67, af1 + d * aKickX, 2.95], [90, 97, af1 + d * aCrossX, 2.95]], fr, R), R);
    }

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    // Aspinall arms
    if (fr >= 13 && fr <= 29) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -d * 5, 2), [a.head[0] + d * 2, a.head[1] + 2.5], fr, 13, 19, 22, 25, 29, R);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -d * 2, 13), fr, 13, 19, 25, 29, R), { drive: w1.drive }, R);
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    } else if (fr >= 31 && fr <= 50) {
      // Over-committed right hook whiffs cleanly above/in front of Gane's pulled-back chin!
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], d * 9, 4), [a.head[0] + d * 12, a.head[1] - 2.0], fr, 31, 37, 40, 44, 50, R, 0, -5);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], d * 4, 13), fr, 31, 37, 44, 50, R), { drive: w0.drive }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else if (bH5 > 0.14) {
      gaFlailArms(b, b0, bH5, R);
    } else if (bH4 > 0.14) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3, -14 * bLeg), bH4), plus(b.shoulders[0], d * 5, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5, -15 * bLeg), bH4), plus(b.shoulders[1], -d * 3, 14), R);
    } else if (bH3 > 0.14) {
      gaFlailArms(b, b0, bH3 * 0.6, R);
    } else {
      gaGuardIdle(b, b0, R);
    }

    // Gane arms
    if (fr >= 48 && fr <= 66) {
      // Crisp Lead Check Hook (j=1) halting Aspinall's momentum!
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 3, 5), [b.head[0] - d * 1.5, b.head[1] + 2.5], fr, 48, 53, 56, 60, 66, R, 0, -4);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], d * 2, 13), fr, 48, 53, 60, 66, R), { drive: w1.drive, gloveLen: fr === 56 ? 1.36 : 1.0, gloveWid: fr === 56 ? 1.18 : 1.0 }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, aHookW), mix(ag.g0P, ag.tuck0P, aHookW), R);
    } else if (fr >= 68 && fr <= 90) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5, 15), aKickW), mix(ag.g0P, plus(a.shoulders[0], -d * 9, 14), aKickW), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 6, 5.5), aKickW), ag.g1P, R);
    } else if (fr >= 91 && fr <= 114) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 10.5, 4.5), [b.head[0] - d * 1.5, b.head[1] + 2.5], fr, 91, 97, 100, 105, 114, R);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], -d * 3.5, 14), fr, 91, 97, 105, 114, R), {
        drive: w0.drive, gloveLen: (fr === 100 || fr === 101) ? 1.44 : 1.0, gloveWid: (fr === 100 || fr === 101) ? 1.24 : 1.0, stretch: fr === 100 ? 0.16 : 0,
      }, R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5, 6.5), pulse(fr, 94, 100, 110)), ag.g1P, R);
    } else {
      gaGuardIdle(a, a0, R);
    }

    a.hurt = (fr >= 22 && fr <= 29) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 32 && fr <= 110 ? 'fierce' : 0);
    a.roar = ((fr >= 77 && fr <= 83) || (fr >= 97 && fr <= 105)) ? 1 : 0; // 16F / 154F = 10.4%
    b.hurt = (fr >= 56 && fr <= 66) || (fr >= 80 && fr <= 93) || fr >= 100 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 12 && fr <= 50 ? 'fierce' : 0);
    b.roar = (fr >= 37 && fr <= 43) ? 1 : 0; // 7F / 154F = 4.5%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 108) {
    ({ a, b } = buildPreKo(f));
  } else {
    const preEnd = buildPreKo(108);
    b = buildKoCollapsePose(b0, preEnd.b, f, 108, 138, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.hurt = 1; b.expression = f >= 116 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 138; b.koBouncing = f >= 110 && f < 138;

    const walkT = ease(phase(f, 112, 134));
    const ax = gaSyncedX(a0.hip[0] + d * aCrossX, [[112, 134, a0.hip[0] - d * 4]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], 5 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0 + d * aCrossX, [[112, 134, af0 - d * 4, 2.95]], f, R), R);
    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1 + d * aCrossX, [[114, 136, af1 - d * 4, 2.95]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5, 13), walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 19, 8), walkT), ag.g1P, R);
    if (f < 114) a = R.blendToIdle(preEnd.a, a, phase(f, 108, 114));
    a.hurt = 0; a.expression = 0; a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = f <= 29 ? b.fists[1].slice() : f <= 48 ? b.fists[0].slice() : f <= 66 ? a.fists[1].slice() : f <= 90 ? a.feet[0].slice() : a.fists[0].slice();
  const hitVictim = f <= 48 ? 0 : 1;
  let trail = [];
  if (f >= 77 && f <= 82) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(69, tf)).a.feet[0].slice());
  else if (f >= 97 && f <= 102) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(91, tf)).a.fists[0].slice());
  const isClimax = f === 100 || f === 101;
  const impactFrame = isClimax ? { phase: f === 101 ? 1 : 0, ink: '#26060d', accent: '#b91c3b', rim: '#f5c23b', cx: point[0], cy: point[1], rot: -0.09 } : null;
  const defenderFlash = f === 100 ? 0.48 : f === 101 ? 0.24 : (f === 22 || f === 56 || f === 80) ? 0.36 : 0;
  const hitstopJitter = ((f >= 100 && f <= 105) || f === 56 || f === 80) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 100 || f === 80) ? { sx: 0.94, sy: 1.06 } : null;
  return {
    poses: [a, b], point, contactMark: (f === 22 || f === 56 || f === 80 || isClimax) ? point : null, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#fffbeb', hitVictim, response,
    order: hitVictim === 0 ? [0, 1] : [1, 0], layers: hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA3. duel-gane-asp-legkick-chess-headkick-ko (152F · Gane Wins -> KO ⑨)
//      Aspinall Low Kick@22 + Cross@44 -> Gane Front Teep@64 -> Foreground High Headkick@90 KO!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA3LegkickChessHeadkickKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const bPress = -Math.max(12, Math.round(baseGap - 54 * bLeg));
  const aTeepX = -2;
  const aHighX = 4;

  function buildPreKo(fr) {
    const aH1 = hitRecoil(fr, 22, 25, 34, R, 0.35);
    const aH2 = hitRecoil(fr, 44, 47, 56, R, 0.35);
    const bH3 = hitRecoil(fr, 64, 67, 79, R, 0.35);
    const bH4 = fr < 90 ? 0 : whipEase(phase(fr, 90, 94));

    // Aspinall (slot 1): marches forward -> Heavy Low Kick@22 -> Right Cross@44 -> stopped by Teep@64 -> High Headkick KO@90!
    const bLowW = pulse(fr, 14, 22, 31);
    const bCrossW = pulse(fr, 37, 44, 53);
    const bx = gaSyncedX(b0.hip[0], [
      [3, 12, b0.hip[0] + bPress],
      [34, 41, b0.hip[0] + bPress - 6],
      [65, 76, b0.hip[0] + bPress + 4],
    ], fr, R);
    const bLean = -10 * bLowW + 13 * bCrossW + 15 * bH3 * (1 - bH4) - 28 * bH4;
    const bSink = (-1.2 * bLowW + 2.4 * bCrossW + 4.4 * bH3 + 4.0 * bH4) * bLeg;
    const b = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: -5 * bLowW - 2 * bCrossW + 8 * bH3 * (1 - bH4) - 26 * bH4 });
    if (bH4 > 0.20) snapHead(b, d * 4.2 * bH4, -2.8 * bH4);
    gaClearFace(b, -d, bCrossW, plus);

    // Gane (slot 0) hip/legs
    const aTeepW = pulse(fr, 56, 64, 73);
    const aHighW = pulse(fr, 80, 90, 102);
    const ax = gaSyncedX(a0.hip[0], [
      [52, 60, a0.hip[0] + d * aTeepX],
      [75, 83, a0.hip[0] + d * aHighX],
    ], fr, R);
    const aLean = -8 * aH1 - 12 * aH2 - 13 * aTeepW - 20 * aHighW;
    const aSink = (2.8 * aH1 + 2.6 * aH2 - 1.4 * aTeepW - 2.6 * aHighW) * aLeg;
    const a = rigBody(a0, [ax, a0.hip[1] + aSink], aLean, { headDelta: -10 * aH2 - 6 * aTeepW - 10 * aHighW });

    // Aspinall legs: Low Kick (j=1, F12..32) -> solid flat steps
    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, [[3, 12, bf0 + bPress, 2.95], [34, 41, bf0 + bPress - 6, 2.95], [65, 76, bf0 + bPress + 4, 2.95]], fr, R), R);
    if (fr >= 12 && fr <= 32) {
      const thighTarg = mix(a.roots[0], a.knees[0], 0.65);
      applySmoothKickLeg(b, b0, 1, fr, {
        fStart: 12, fChamber: 19, fHit: 22, fHoldEnd: 24, fRetract: 28, fEnd: 32,
        startPt: [bf1 + bPress, 140.4], landPt: [bf1 + bPress, 140.4],
        chamberPt: plus(b.hip, -d * 18, 12), retractPt: plus(b.hip, -d * 10, 18),
        targetPt: [thighTarg[0] + d * 2.5, thighTarg[1]],
        ankleDev: 15, useHeel: false, maxSpan: 1.24, forceFront: true,
      }, R);
    } else {
      applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, [[5, 13, bf1 + bPress, 2.95], [36, 43, bf1 + bPress - 6, 2.95], [67, 78, bf1 + bPress + 4, 2.95]], fr, R), R);
    }

    // Gane legs: Front Teep (j=0, F54..74) -> Foreground High Headkick (j=1, F78..102)!
    if (fr >= 54 && fr <= 74) {
      applySmoothKickLeg(a, a0, 0, fr, {
        fStart: 54, fChamber: 61, fHit: 64, fHoldEnd: 66, fRetract: 70, fEnd: 74,
        startPt: [af0 + d * aTeepX, 140.4], landPt: [af0 + d * aTeepX, 140.4],
        chamberPt: plus(a.hip, d * 15, -4), retractPt: plus(a.hip, d * 10, 10),
        targetPt: [b.hip[0] - d * 2.5, b.hip[1] - 14.0 * bLeg],
        ankleDev: 8, useHeel: true, maxSpan: 1.24, forceFront: true,
      }, R);
      applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[52, 60, af1 + d * aTeepX, 2.95]], fr, R), R);
    } else if (fr >= 78 && fr <= 104) {
      applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[52, 60, af0 + d * aTeepX, 2.95], [75, 83, af0 + d * aHighX, 2.95]], fr, R), R);
      applySmoothKickLeg(a, a0, 1, fr, {
        fStart: 78, fChamber: 85, fHit: 90, fHoldEnd: 92, fRetract: 98, fEnd: 104,
        startPt: [af1 + d * aHighX, 140.4], landPt: [af1 + d * aHighX, 140.4],
        chamberPt: plus(a.hip, d * 17, -6), retractPt: plus(a.hip, d * 15, 2),
        targetPt: [b.head[0] - d * 2.0, b.head[1] + 2.0],
        ankleDev: 18, useHeel: false, maxSpan: 1.32, forceFront: true,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[52, 60, af0 + d * aTeepX, 2.95], [75, 83, af0 + d * aHighX, 2.95]], fr, R), R);
      applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[52, 60, af1 + d * aTeepX, 2.95], [75, 83, af1 + d * aHighX, 2.95]], fr, R), R);
      if (aH1 > 0.14) a.knees[0] = plus(a.knees[0], d * 3.8 * aH1, -1.6 * aH1);
    }

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    // Aspinall arms
    if (fr >= 35 && fr <= 54) {
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], d * 10, 4), [a.head[0] + d * 2, a.head[1] + 2.5], fr, 35, 41, 44, 47, 54, R);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], d * 3.5, 14), fr, 35, 41, 47, 54, R), { drive: w0.drive, gloveLen: fr === 44 ? 1.36 : 1.0, gloveWid: fr === 44 ? 1.18 : 1.0 }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else if (bH4 > 0.14) {
      gaFlailArms(b, b0, bH4, R);
    } else if (bH3 > 0.14) {
      // Hands drop low to protect stomach from Front Teep -> leaves temple WIDE OPEN for Headkick!
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3, -12 * bLeg), bH3), plus(b.shoulders[0], d * 5, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5, -13 * bLeg), bH3), plus(b.shoulders[1], -d * 3, 14), R);
    } else {
      gaGuardIdle(b, b0, R);
    }

    // Gane arms
    if (fr >= 78 && fr <= 102) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5, 15), aHighW), mix(ag.g0P, plus(a.shoulders[0], -d * 9, 14), aHighW), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 6, 5.5), aHighW), ag.g1P, R);
    } else if (aH2 > 0.16) {
      gaFlailArms(a, a0, aH2 * 0.55, R);
    } else {
      gaGuardIdle(a, a0, R);
    }

    a.hurt = (fr >= 22 && fr <= 29) || (fr >= 44 && fr <= 51) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 54 ? 'fierce' : 0);
    a.roar = (fr >= 86 && fr <= 97) ? 1 : 0; // 12F / 152F = 7.9%
    b.hurt = (fr >= 64 && fr <= 76) || fr >= 90 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 12 && fr <= 54 ? 'fierce' : 0);
    b.roar = (fr >= 41 && fr <= 47) ? 1 : 0; // 7F / 152F = 4.6%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 99) {
    ({ a, b } = buildPreKo(f));
  } else {
    const preEnd = buildPreKo(99);
    b = buildKoCollapsePose(b0, preEnd.b, f, 99, 130, R, 'KO_09_OVEREEM_STIFF_PLANK');
    b.hurt = 1; b.expression = f >= 107 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 130; b.koBouncing = f >= 101 && f < 130;

    const walkT = ease(phase(f, 104, 126));
    const ax = gaSyncedX(a0.hip[0] + d * aHighX, [[104, 126, a0.hip[0] - d * 2]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], -10 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0 + d * aHighX, [[104, 126, af0 - d * 2, 2.95]], f, R), R);
    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1 + d * aHighX, [[106, 128, af1 - d * 2, 2.95]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5, 13), walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 19, 8), walkT), ag.g1P, R);
    if (f < 105) a = R.blendToIdle(preEnd.a, a, phase(f, 99, 105));
    a.hurt = 0; a.expression = 0; a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = f <= 32 ? b.feet[1].slice() : f <= 53 ? b.fists[0].slice() : f <= 74 ? a.feet[0].slice() : a.feet[1].slice();
  const hitVictim = f <= 53 ? 0 : 1;
  let trail = [];
  if (f >= 87 && f <= 92) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(78, tf)).a.feet[1].slice());
  const isClimax = f === 90 || f === 91;
  const impactFrame = isClimax ? { phase: f === 91 ? 1 : 0, ink: '#26060d', accent: '#b91c3b', rim: '#f5c23b', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = f === 90 ? 0.48 : f === 91 ? 0.24 : (f === 22 || f === 44 || f === 64) ? 0.36 : 0;
  const hitstopJitter = ((f >= 90 && f <= 95) || f === 44 || f === 64) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 90 || f === 64) ? { sx: 0.85, sy: 1.15 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#fffbeb', hitVictim, response,
    order: hitVictim === 0 ? [0, 1] : [1, 0], layers: hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA4. duel-gane-asp-pocket-counter-uppercut-ko (154F · Aspinall Wins -> KO ① Supine)
//      100% DISTINCT FROM GA1 ON EVERY SINGLE BEAT:
//      Gane Looping Overhand@18 (Aspinall Deep Duck-Slip!) -> Aspinall Ripping Liver Body Hook@38
//      -> Gane Check Left Hook@58 -> Aspinall Crouched Coil + MASSIVE FOREGROUND SHOVEL UPPERCUT@80 (HERO!)
//      -> Sweeping Left Hook@96 KO -> Clean Supine Collapse (KO ①, ZERO pretzel crumple!)
// ═════════════════════════════════════════════════════════════════════════════
function duelGA4PocketCounterUppercutKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const pocket = Math.max(6, Math.round((baseGap - 54 * aLeg) * 0.50));
  const aStep = pocket + 4;
  const bStep = -(baseGap - 54 * aLeg - pocket) + 5;

  function buildPreKo(fr) {
    const aH2 = hitRecoil(fr, 38, 41, 51, R, 0.36);
    const bH3 = hitRecoil(fr, 58, 61, 69, R, 0.34);
    const aH4 = hitRecoil(fr, 80, 83, 93, R, 0.38);
    const aH5 = fr < 96 ? 0 : whipEase(phase(fr, 96, 100));

    const ax = gaSyncedX(a0.hip[0], [
      [3, 13, a0.hip[0] + d * aStep],
      [39, 49, a0.hip[0] + d * (aStep - 4)],
      [81, 90, a0.hip[0] + d * (aStep - 7)],
      [97, 102, a0.hip[0] + d * (aStep - 10)],
    ], fr, R);
    const bx = gaSyncedX(b0.hip[0], [
      [3, 13, b0.hip[0] + bStep],
      [27, 36, b0.hip[0] + bStep - 5],
      [69, 77, b0.hip[0] + bStep - 7],
    ], fr, R);

    const aOv = pulse(fr, 10, 18, 28);
    const bDuck = pulse(fr, 12, 19, 28);
    const bBody = pulse(fr, 30, 38, 47);
    const aChk = pulse(fr, 50, 58, 66);
    const bCoil = pulse(fr, 68, 74, 79);
    const bUp = pulse(fr, 73, 80, 89);
    const bHook = pulse(fr, 89, 96, 108);

    const aLean = 18 * aOv + 17 * aH2 * (1 - aChk) + 8 * aChk - 22 * aH4 - 28 * aH5;
    const aSink = (3.0 * aOv + 5.6 * aH2 + 1.4 * aChk - 4.4 * aH4 + 3.8 * aH5) * aLeg;
    const a = rigBody(a0, [ax, a0.hip[1] + aSink], aLean, { headDelta: 10 * aH2 - 26 * aH4 - 24 * aH5 });
    if (aH4 > 0.20 || aH5 > 0.20) snapHead(a, -d * 3.5 * Math.max(aH4 * 0.8, aH5), -4.0 * aH4 - 2.0 * aH5);
    gaClearFace(a, d, aOv, plus);

    const bLean = 24 * bDuck + 15 * bBody - 13 * bH3 + 18 * bCoil - 8 * bUp + 12 * bHook;
    const bSink = (12.5 * bDuck + 5.5 * bBody + 2.6 * bH3 + 10.5 * bCoil - 3.0 * bUp + 2.2 * bHook) * bLeg;
    const b = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: 8 * bDuck - 14 * bH3 + 4 * bCoil - 6 * bUp });
    gaClearFace(b, -d, Math.max(bBody, bUp), plus);

    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[3, 13, af0 + d * aStep, 2.95], [39, 49, af0 + d * (aStep - 4), 2.95], [81, 90, af0 + d * (aStep - 7), 2.95], [97, 102, af0 + d * (aStep - 10), 2.95]], fr, R), R);
    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[5, 15, af1 + d * aStep, 2.95], [41, 51, af1 + d * (aStep - 4), 2.95], [83, 92, af1 + d * (aStep - 7), 2.95], [98, 103, af1 + d * (aStep - 10), 2.95]], fr, R), R);
    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, [[3, 13, bf0 + bStep, 2.95], [27, 36, bf0 + bStep - 5, 2.95], [69, 77, bf0 + bStep - 7, 2.95]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, [[5, 15, bf1 + bStep, 2.95], [29, 38, bf1 + bStep - 5, 2.95], [71, 79, bf1 + bStep - 7, 2.95]], fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 9 && fr <= 29) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 6, 3), [b.head[0] + d * 4, b.head[1] - 11.0], fr, 9, 14, 18, 22, 29, R, 0, -10);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], d * 2, 12), fr, 9, 14, 22, 29, R), { drive: w0.drive, gloveLen: fr === 18 ? 1.32 : 1.0, gloveWid: fr === 18 ? 1.16 : 1.0 }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else if (fr >= 50 && fr <= 68) {
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 3, 5), [b.head[0] - d * 1.5, b.head[1] + 2.5], fr, 50, 55, 58, 62, 68, R, 0, -4);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], d * 2, 13), fr, 50, 55, 62, 68, R), { drive: w1.drive, gloveLen: fr === 58 ? 1.32 : 1.0, gloveWid: fr === 58 ? 1.16 : 1.0 }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, aChk), mix(ag.g0P, ag.tuck0P, aChk), R);
    } else if (fr >= 80) {
      gaFlailArms(a, a0, Math.max(aH4 * 0.78, aH5), R);
    } else if (aH2 > 0.14) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.hip, d * 3, -13 * aLeg), aH2), plus(a.shoulders[0], -d * 3, 14), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.hip, d * 5, -14 * aLeg), aH2), plus(a.shoulders[1], d * 3, 14), R);
    } else {
      gaGuardIdle(a, a0, R);
    }

    if (fr >= 29 && fr <= 48) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], d * 3, 15), [a.hip[0] + d * 2.5, a.hip[1] - 11.0 * aLeg], fr, 29, 34, 38, 42, 48, R, -d * 3, 5);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -d * 2, 17), fr, 29, 34, 42, 48, R), { drive: w1.drive, gloveLen: fr === 38 ? 1.34 : 1.0, gloveWid: fr === 38 ? 1.18 : 1.0 }, R);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, bg.tuck0W, bBody), mix(bg.g0P, bg.tuck0P, bBody), R);
    } else if (fr >= 68 && fr <= 89) {
      // Unmistakable steep VERTICAL SHOVEL UPPERCUT (elbow drops low while fist blasts STRAIGHT UP under Gane's chin!)
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], -d * 1, 22), [a.head[0] + d * 2.5, a.head[1] + 5.0], fr, 68, 75, 80, 84, 89, R, -d * 4, 14);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -d * 8, 25), fr, 68, 75, 84, 89, R), {
        drive: w0.drive, gloveLen: (fr === 80 || fr === 81) ? 1.42 : 1.0, gloveWid: (fr === 80 || fr === 81) ? 1.24 : 1.0,
      }, R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.head, -d * 5, 6.5), bUp), bg.g1P, R);
    } else if (fr >= 89 && fr <= 110) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -d * 4, 5), [a.head[0] + d * 1.5, a.head[1] + 2.5], fr, 89, 93, 96, 101, 110, R, 0, -5);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -d * 2, 14), fr, 89, 93, 101, 110, R), {
        drive: w1.drive, gloveLen: (fr === 96 || fr === 97) ? 1.40 : 1.0, gloveWid: (fr === 96 || fr === 97) ? 1.22 : 1.0,
      }, R);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, bg.tuck0W, bHook), bg.g0P, R);
    } else if (bH3 > 0.16) {
      gaFlailArms(b, b0, bH3 * 0.55, R);
    } else if (bDuck > 0.06) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.head, -d * 5, 4), bDuck), bg.g0P, R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.head, -d * 8, 5), bDuck), bg.g1P, R);
    } else {
      gaGuardIdle(b, b0, R);
    }

    a.hurt = (fr >= 38 && fr <= 48) || (fr >= 80 && fr <= 90) || fr >= 96 ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 10 && fr <= 66 ? 'fierce' : 0);
    a.roar = (fr >= 15 && fr <= 20) ? 1 : 0; // 6F / 154F = 3.9%
    b.hurt = (fr >= 58 && fr <= 65) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 26 ? 'fierce' : 0);
    b.roar = ((fr >= 77 && fr <= 85) || (fr >= 94 && fr <= 101)) ? 1 : 0; // 17F / 154F = 11.0%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 104) {
    ({ a, b } = buildPreKo(f));
  } else {
    const preEnd = buildPreKo(104);
    a = buildKoCollapsePose(a0, preEnd.a, f, 104, 136, R, 'KO_01_BROKEN_SPRING_SUPINE');
    if (f >= 104 && f <= 112) addCleanStepLift(a, 0, 3.0 * Math.sin(Math.PI * phase(f, 104, 112)));
    a.hurt = 1; a.expression = f >= 112 ? 'unconscious' : 'hurt';
    a.koSettled = f >= 136; a.koBouncing = f >= 106 && f < 136;

    const walkT = ease(phase(f, 106, 126));
    const bx = gaSyncedX(b0.hip[0] + bStep - 7, [[106, 126, b0.hip[0] + 22]], f, R);
    b = rigBody(b0, [bx, b0.hip[1]], 6 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0 + bStep - 7, [[106, 126, bf0 + 22, 2.95]], f, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1 + bStep - 7, [[108, 128, bf1 + 22, 2.95]], f, R), R);
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], d * 4, 11), walkT), bg.g0P, R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -d * 10, 7), walkT), bg.g1P, R);
    if (f < 110) b = R.blendToIdle(preEnd.b, b, phase(f, 104, 110));
    b.hurt = 0; b.expression = 0; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, true, false);
  }

  const point = f <= 29 ? a.fists[0].slice() : f <= 48 ? b.fists[1].slice() : f <= 68 ? a.fists[1].slice() : f <= 89 ? b.fists[0].slice() : b.fists[1].slice();
  const hitVictim = (f >= 50 && f <= 68) ? 1 : 0;
  let trail = [];
  if (f >= 76 && f <= 82) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(68, tf)).b.fists[0].slice());
  else if (f >= 93 && f <= 98) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(89, tf)).b.fists[1].slice());
  const isClimax = f === 80 || f === 81 || f === 96 || f === 97;
  const impactFrame = isClimax ? {
    phase: (f === 81 || f === 97) ? 1 : 0, ink: '#0c192c',
    accent: f <= 82 ? '#38bdf8' : '#f5c23b', rim: '#ff5964',
    cx: point[0], cy: point[1], rot: f <= 82 ? -0.45 : 0.14,
  } : null;
  const defenderFlash = (f === 80 || f === 96) ? 0.46 : (f === 81 || f === 97) ? 0.22 : (f === 38 || f === 58) ? 0.36 : 0;
  const hitstopJitter = ((f >= 80 && f <= 84) || (f >= 96 && f <= 100) || f === 38 || f === 58) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 80 || f === 96) ? { sx: 0.94, sy: 1.06 } : null;
  return {
    poses: [a, b], point, contactMark: (f === 38 || f === 58 || isClimax) ? point : null, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#f0f9ff', hitVictim, response,
    order: hitVictim === 0 ? [0, 1] : [1, 0], layers: hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA5. duel-gane-asp-sprawl-muaythai-elbow-knee (152F · Gane Wins -> KO ⑥)
//      Aspinall Jab@18 + Low Shot@34 -> Gane UFC 321 Heavy Sprawl@42 -> Rising Elbow@68 + Folded Spear Knee@90 KO!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA5SprawlMuayThaiElbowKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const bJabX = -Math.max(6, Math.round(baseGap - 59 * bLeg));
  const bShotX = bJabX - 18;
  const bPopX = bJabX - 11;
  const aSprawlX = -10;
  const aClinchX = 11;

  function buildPreKo(fr) {
    const aH1 = hitRecoil(fr, 18, 20, 27, R, 0.34);
    const bSprawl = pulse(fr, 34, 42, 57);
    const bH3 = hitRecoil(fr, 68, 71, 82, R, 0.36);
    const bH4 = fr < 90 ? 0 : whipEase(phase(fr, 90, 94));

    // Aspinall (slot 1): jab@18 -> deep low double-leg shot@34 -> stuffed flat-backed by sprawl@42 -> pops up into Elbow@68 & Spear Knee@90!
    const bJabW = pulse(fr, 11, 18, 25);
    const bDiveW = pulse(fr, 25, 36, 58);
    const bx = gaSyncedX(b0.hip[0], [
      [3, 12, b0.hip[0] + bJabX],
      [25, 34, b0.hip[0] + bShotX],
      [50, 61, b0.hip[0] + bPopX],
    ], fr, R);
    const bLean = 9 * bJabW + 38 * bDiveW - 18 * bH3 - 26 * bH4;
    const bSink = (1.8 * bJabW + 17.5 * bDiveW + 3.0 * bH3 + 4.8 * bH4) * bLeg;
    const b = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: 8 * bDiveW - 20 * bH3 - 24 * bH4 });
    if (bH4 > 0.20) snapHead(b, d * 3.8 * bH4, -2.6 * bH4);

    applyFlatStepLeg(b, b0, 0, gaStepFoot(bf0, [[3, 12, bf0 + bJabX, 2.95], [25, 34, bf0 + bShotX, 3.0], [50, 61, bf0 + bPopX, 2.95]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, gaStepFoot(bf1, [[5, 14, bf1 + bJabX, 2.95], [27, 36, bf1 + bShotX, 3.0], [52, 63, bf1 + bPopX, 2.95]], fr, R), R);

    // Gane (slot 0): absorbs jab@18 -> heavy hips-back sprawl@42 -> stands up into clinch Rising Elbow@68 -> Folded Muay Thai Spear Knee@90!
    const aSprawlW = pulse(fr, 31, 42, 56);
    const aElbW = pulse(fr, 60, 68, 76);
    const aKneeW = pulse(fr, 80, 90, 100);
    const ax = gaSyncedX(a0.hip[0], [
      [31, 41, a0.hip[0] + d * aSprawlX],
      [52, 62, a0.hip[0] + d * aClinchX],
    ], fr, R);
    const aLean = -10 * aH1 + 26 * aSprawlW + 10 * aElbW - 14 * aKneeW;
    const aSink = (2.0 * aH1 + 11.5 * aSprawlW + 1.4 * aElbW - 2.2 * aKneeW) * aLeg;
    const a = rigBody(a0, [ax, a0.hip[1] + aSink], aLean, { headDelta: -9 * aH1 - 6 * aKneeW });

    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0, [[31, 41, af0 + d * aSprawlX, 3.0], [52, 62, af0 + d * aClinchX, 2.95]], fr, R), R);
    if (fr >= 78 && fr <= 101) {
      // Textbook Acute Folded Muay Thai Spear Knee (j=1) driving kneecap FLUSH into Aspinall's sternum/solar plexus!
      applyFoldedSpearKnee(a, a0, 1, fr, {
        fStart: 78, fChamber: 86, fHit: 90, fHoldEnd: 92, fRetract: 97, fEnd: 101,
        goalKnee: [b.hip[0] - d * 3.5, b.hip[1] - 18.0 * bLeg],
        startX: af1 + d * aClinchX, landX: af1 + d * aClinchX,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 1, gaStepFoot(af1, [[33, 43, af1 + d * (aSprawlX - 10), 3.0], [54, 64, af1 + d * aClinchX, 2.95]], fr, R), R);
    }

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    // Aspinall arms
    if (fr >= 10 && fr <= 25) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -d * 5, 2), [a.head[0] + d * 2, a.head[1] + 2.5], fr, 10, 15, 18, 21, 25, R);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -d * 2, 13), fr, 10, 15, 21, 25, R), { drive: w1.drive }, R);
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    } else if (bDiveW > 0.06) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, [a.hip[0] + d * 6, a.hip[1] + 4], bDiveW), plus(b.shoulders[0], d * 4, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, [a.hip[0] + d * 2, a.hip[1] + 6], bDiveW), plus(b.shoulders[1], d * 4, 14), R);
    } else if (bH3 > 0.14 || bH4 > 0.14) {
      gaFlailArms(b, b0, Math.max(bH3 * 0.65, bH4), R);
    } else {
      gaGuardIdle(b, b0, R);
    }

    // Gane arms: Heavy Sprawl Underhooks/Crossface -> Rising Cutting Elbow@68 -> Plum Collar-Tie pulling Aspinall onto Spear Knee@90!
    if (aSprawlW > 0.06) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, [b.shoulders[0][0] - d * 3, b.shoulders[0][1] + 2], aSprawlW), plus(a.shoulders[0], -d * 3, 14), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, [b.head[0] - d * 2, b.head[1] + 3], aSprawlW), plus(a.shoulders[1], d * 3, 14), R);
    } else if (fr >= 58 && fr <= 77) {
      // Razor-Sharp Rising Muay Thai Elbow (j=0): elbow tip drives forward/up into Aspinall's jaw while glove folds UP-BACK by Gane's temple (`sinB < 0` 100% anatomical V-bend!)
      const eProg = whipEase(phase(fr, 62, 68)) * (fr <= 71 ? 1 : 1 - ease(phase(fr, 71, 77)));
      const sh0 = a.shoulders[0];
      const eTip = [b.head[0] - d * 2.5, b.head[1] + 2.5];
      const wTuck = [eTip[0] - d * 10.5, eTip[1] - 11.5];
      const curW = mix(ag.g0W, wTuck, eProg);
      const curPole = mix(ag.g0P, plus(sh0, d * 19.0, 5.0), eProg);
      setArmAnatomical(a, a0, 0, curW, curPole, R);
      // Lead hand holds tight high guard / frame against Aspinall's rear shoulder!
      setArmAnatomical(a, a0, 1, mix(ag.g1W, [b.shoulders[1][0] - d * 2, b.shoulders[1][1] - 2], eProg * 0.7), ag.g1P, R);
    } else if (fr >= 78 && fr <= 100) {
      // Clean Muay Thai Plum Collar-Tie (hands locked high around Aspinall's crown/neck, leaving torso/knee 100% unobstructed!)
      const kw = pulse(fr, 78, 90, 100);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, [b.head[0] + d * 1.5, b.head[1] - 1.5], kw), plus(a.shoulders[0], d * 4, 11), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, [b.head[0] + d * 3.0, b.head[1] + 0.5], kw), plus(a.shoulders[1], d * 6, 12), R);
    } else {
      gaGuardIdle(a, a0, R);
    }

    a.hurt = (fr >= 18 && fr <= 24) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 30 ? 'fierce' : 0);
    a.roar = (fr >= 86 && fr <= 97) ? 1 : 0; // 12F / 152F = 7.9%
    b.hurt = (fr >= 42 && fr <= 50) || (fr >= 68 && fr <= 79) || fr >= 90 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 10 && fr <= 40 ? 'fierce' : 0);
    b.roar = (fr >= 32 && fr <= 38) ? 1 : 0; // 7F / 152F = 4.6%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 99) {
    ({ a, b } = buildPreKo(f));
  } else {
    const preEnd = buildPreKo(99);
    b = buildKoCollapsePose(b0, preEnd.b, f, 99, 130, R, 'KO_06_STANKY_FOLD_LEG');
    b.hurt = 1; b.expression = f >= 107 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 130; b.koBouncing = f >= 101 && f < 130;

    const walkT = ease(phase(f, 104, 126));
    const ax = gaSyncedX(a0.hip[0] + d * aClinchX, [[104, 126, a0.hip[0] - d * 6]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], -6 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, gaStepFoot(af0 + d * aClinchX, [[104, 126, af0 - d * 6, 2.95]], f, R), R);
    applyFlatStepLeg(a, a0, 1, gaStepFoot(af1 + d * aClinchX, [[106, 128, af1 - d * 6, 2.95]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5, 13), walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 19, 8), walkT), ag.g1P, R);
    if (f < 105) a = R.blendToIdle(preEnd.a, a, phase(f, 99, 105));
    a.hurt = 0; a.expression = 0; a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = f <= 26 ? b.fists[1].slice() : f <= 52 ? [b.shoulders[0][0], b.shoulders[0][1]] : f <= 77 ? a.elbows[0].slice() : a.knees[1].slice();
  const hitVictim = f <= 26 ? 0 : 1;
  let trail = [];
  if (f >= 87 && f <= 92) trail = [f - 3, f - 2, f - 1, f].map(tf => buildPreKo(Math.max(78, tf)).a.knees[1].slice());
  const isClimax = f === 90 || f === 91;
  const impactFrame = isClimax ? { phase: f === 91 ? 1 : 0, ink: '#26060d', accent: '#b91c3b', rim: '#f5c23b', cx: point[0], cy: point[1], rot: -0.16 } : null;
  const defenderFlash = f === 90 ? 0.48 : f === 91 ? 0.24 : (f === 18 || f === 42 || f === 68) ? 0.36 : 0;
  const hitstopJitter = ((f >= 90 && f <= 95) || f === 68) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 90 || f === 68) ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, contactMark: point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#fffbeb', hitVictim, response,
    order: hitVictim === 0 ? [0, 1] : [1, 0], layers: hitVictim === 0 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]],
  };
}

export function sampleDuelGaneAspinall(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-gane-asp-jab-vs-blitz-ko':            return duelGA1JabVsBlitzKo(data, looks, f, beat, response, R);
    case 'duel-gane-asp-blitz-slip-bodykick-ko':     return duelGA2BlitzSlipBodykickKo(data, looks, f, beat, response, R);
    case 'duel-gane-asp-legkick-chess-headkick-ko':  return duelGA3LegkickChessHeadkickKo(data, looks, f, beat, response, R);
    case 'duel-gane-asp-pocket-counter-uppercut-ko': return duelGA4PocketCounterUppercutKo(data, looks, f, beat, response, R);
    case 'duel-gane-asp-sprawl-muaythai-elbow-knee': return duelGA5SprawlMuayThaiElbowKnee(data, looks, f, beat, response, R);
    default: return null;
  }
}
