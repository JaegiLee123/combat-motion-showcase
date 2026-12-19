// fighter-signatures-mcgregor.js — Conor "The Notorious" McGregor (코너 맥그리거 · 175cm · 77kg · 74" Reach · UFC First Simultaneous 2-Div Champ)
// 6 Iconic Evidence-Based UFC Signatures (0% overlap with Khabib KH0..KH5, Makhachev IM0..IM5, or Topuria IT0..IT5!):
//   CM0. sig-mcgregor-ufc194-13sec-ko       (144F) : UFC 194 vs José Aldo — Karate Fade-Back Pull-Counter Slip -> Stepping Celtic Cross KO (KO ②)!
//   CM1. sig-mcgregor-ufc205-alvarez-4piece (136F) : UFC 205 Double-Champ vs Eddie Alvarez — Rapid 4-Piece Machine-Gun Pocket Combo!
//   CM2. sig-mcgregor-ufc246-shoulder-headkick(130F): UFC 246 40s vs Cerrone — Clinch Double Shoulder Strikes -> Break-Back High Headkick -> Finishing Cross!
//   CM3. sig-mcgregor-teep-spinning-backkick(124F) : UFC 189 Karate-Taekwondo — Lead Front Teep Kick -> 180° Turning Spinning Back Kick (Heel Thrust)!
//   CM4. sig-mcgregor-bolo-uppercut-left    (118F) : Mystic Mac Precision — Sweeping Low-to-High Bolo Uppercut -> Lead Trap-Touch -> Pinpoint Celtic Cross!
//   CM5. sig-mcgregor-billionaire-left-ko   (148F) : "The Notorious" — 2-Step Billionaire Strut Swagger -> Lightning Dart-In Celtic Cross KO (KO ①)!
//
// Zero Circular Imports: Uses shared helpers strictly from build.js, ko-poses.js, skill-backspin.js, fighter-signatures-a.js, and duel-topuria-makhachev.js.

import { local } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import { orbitPoint } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  strikeWrist,
  strikePole,
  guardArmsFor,
  applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Smooth synced hip & foot stride (identical ease(t) curve, low 3.0px athletic skim -> 0px hip jump T1, 0px moonwalk M1, 0px flamingo foot yank!)
function syncedStepX(homeX, steps, f, R) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, b, toX] of steps) {
    if (f < a) return x;
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    return lerp(x, toX, ease(t));
  }
  return x;
}

function smoothStepFoot(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 2.6] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    // Low heavy athletic mat-skimming glide (2.85..3.05px satisfies M1/M2>=2.4px with pitch=0 flat sole -> ZERO tip-toe prance!)
    const y = baseY - clamp(lift, 2.85, 3.05) * arc;
    return { x: lerp(x, toX, ease(t)), y, pitch: 0, grounded: y >= 138.0 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

// Keep attacker's face/beard 100% unobstructed above his near punching shoulder/bicep (mirrors CM0 F40 geometry!)
function clearPunchFace(a, d, w, plus) {
  if (w <= 0.02) return;
  a.head = plus(a.head, -d * 2.2 * w, -3.4 * w);
  a.chin = plus(a.chin, -d * 2.2 * w, -3.4 * w);
  a.shoulders[0] = plus(a.shoulders[0], 0, 3.0 * w);
}

function idleDefGuard(bPose, b0, R) {
  const bg = guardArmsFor(bPose, R.plus);
  setArmAnatomical(bPose, b0, 0, bg.g0W, bg.g0P, R);
  setArmAnatomical(bPose, b0, 1, bg.g1W, bg.g1P, R);
}

function flailDefArms(bPose, b0, flailW, R) {
  const d = bPose.d || -1;
  const plus = R.plus;
  blendDefArmsToIdle(
    bPose, b0,
    plus(bPose.shoulders[0], -d * 5.0, -3.5), plus(bPose.shoulders[0], -d * 6.0, 13.0),
    plus(bPose.shoulders[1], -d * 10.0, -2.0), plus(bPose.shoulders[1], -d * 5.0, 14.0),
    1 - Math.max(0, Math.min(1, flailW)), R,
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — CONOR MCGREGOR (CM0 ~ CM5)
// ═════════════════════════════════════════════════════════════════════════════
export const MCGREGOR_SIGNATURE_DEFS = [
  {
    id: 'sig-mcgregor-ufc194-13sec-ko',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] UFC 194 13초 KO · 페이드백 풀카운터 켈틱 크로스 (KO ②)',
    tier: 6,
    count: 144,
    description: 'UFC 194 조제 알도전 13초 전설의 피니시. 상대가 펀치를 뻗으며 돌진하는 순간 가벼운 가라테 스텝으로 뒤로 빠져 펀치를 종이 한 장 차로 피한 뒤, 번개같이 밟고 들어가 켈틱 크로스 일격으로 안면 추락 실신 KO(KO ②)를 만든다.',
    beats: [
      b('feint', 20, 1, 0, 2),
      b('straight', 40, 4, 0, 5),
    ],
    poses: [
      [0, '블레이드 가라테-복싱 스탠스'],
      [20, '★상대 돌진 펀치 페이드백 풀카운터 슬립!'],
      [33, '뒷발 지면 폭발 켈틱 크로스 장전'],
      [40, '★★UFC 194 13초 켈틱 크로스 턱 직격 KO!!'],
      [84, '상대 안면 추락 실신 착지(KO ②)'],
      [143, '더 노토리어스 냉철한 스텝백'],
    ],
    afterimage: { windows: [[36, 45]], trails: [[3, '#0b3b1e', .24], [1, '#10b981', .42], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-mcgregor-ufc205-alvarez-4piece',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] UFC 205 두 체급 석권 · 포켓 4연타 머신건 피니시',
    tier: 6,
    count: 136,
    description: 'UFC 205 매디슨 스퀘어 가든 에디 알바레즈전 2라운드 피니시. 완벽한 거리 조절로 포켓에 진입해 리드 훅 → 켈틱 크로스 → 급상승 리드 어퍼컷 → 마무리 파워 크로스의 4연타 콤비네이션을 빈틈없이 꽂아 넣는다.',
    beats: [
      b('hook', 20, 2, 1, 2),
      b('straight', 40, 3, 0, 3),
      b('upper', 60, 3, 1, 3),
      b('straight', 84, 4, 0, 5),
    ],
    poses: [
      [0, '블레이드 가라테 스탠스'],
      [20, '★1타 리드 훅 (앞손 비가림 강타)'],
      [40, '★2타 레이저 켈틱 크로스'],
      [60, '★3타 딥 크라우치 리드 어퍼컷!'],
      [84, '★★4타 마무리 파워 켈틱 크로스!!'],
      [135, '챔피언 클린 리셋'],
    ],
    afterimage: { windows: [[17, 23], [37, 44], [57, 64], [80, 89]], trails: [[2, '#0b3b1e', .22], [1, '#10b981', .40], [1, '#f8fafc', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-mcgregor-ufc246-shoulder-headkick',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] UFC 246 40초 피니시 · 클린치 숄더 2연타 → 하이킥 → 크로스',
    tier: 6,
    count: 130,
    description: 'UFC 246 도널드 세로니전 40초 충격 피니시. 칼라타이 클린치에서 어깨를 폭발적으로 치켜올리는 숄더 스트라이크 2연타로 코와 턱을 흔든 뒤, 한 발 물러나며 채찍 같은 하이 헤드킥과 마무리 크로스로 경기를 끝낸다.',
    beats: [
      b('elbow', 24, 2, 0, 2),
      b('elbow', 38, 3, 0, 2),
      b('high', 68, 4, 1, 4),
      b('straight', 94, 4, 0, 5),
    ],
    poses: [
      [0, '블레이드 가라테 스탠스'],
      [24, '★클린치 숄더 스트라이크 1타!'],
      [38, '★클린치 숄더 스트라이크 2타 연격!'],
      [56, '클린치 이탈 및 하이킥 챔버'],
      [68, '★★채찍 하이 헤드킥 안면 작렬!!'],
      [94, '★★추격 마무리 켈틱 크로스!!'],
      [129, '깔끔한 원위치 복귀'],
    ],
    afterimage: { windows: [[64, 73], [90, 99]], trails: [[3, '#0b3b1e', .24], [1, '#10b981', .42], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-mcgregor-teep-spinning-backkick',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] UFC 189 가라테-태권도 · 피스톤 팁킥 → 180° 스피닝 휠·백킥',
    tier: 6,
    count: 126,
    description: 'UFC 189 채드 멘데스전과 전성기 가라테 스타일의 상징. 넓은 가라테 거리에서 직선 앞발 피스톤 팁킥으로 명치를 뚫은 직후, 딥 피벗 180도 회전으로 등 척추 문신을 드러내며 풀익스텐션 스피닝 휠·백킥을 꽂는다.',
    beats: [
      b('front', 27, 2, 0, 3),
      b('spinKick', 89, 4, 1, 5),
    ],
    poses: [
      [0, '와이드 가라테 바운스'],
      [21, '앞발 하이 체임버'],
      [27, '★앞발 가라테 피스톤 팁킥 명치 직격!'],
      [69, '딥 피벗 코일 장전'],
      [77, '180° 백스핀 축발 피벗 (척추 타투 노출)'],
      [89, '★★풀익스텐션 180° 스피닝 휠·백킥!!'],
      [125, '여유로운 가라테 착지 복귀'],
    ],
    afterimage: { windows: [[24, 30], [84, 94]], trails: [[3, '#0b3b1e', .24], [1, '#10b981', .42], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-mcgregor-bolo-uppercut-left',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] 미스틱 맥 레벨체인지 · 딥 크라우치 리버 바디훅 → 핸드트랩 · 켈틱 크로스',
    tier: 6,
    count: 118,
    description: '맥그리거 특유의 레벨체인지 거리 싸움. 깊은 크라우치로 복부 리버 바디훅을 꽂아 상대의 가드를 아래로 끌어내린 뒤, 74인치 앞손 트랩에 이어 열린 턱 정중앙으로 레이저 켈틱 크로스를 꽂는다.',
    beats: [
      b('body', 34, 3, 0, 3),
      b('jab', 50, 2, 1, 2),
      b('straight', 68, 4, 0, 5),
    ],
    poses: [
      [0, '블레이드 가라테 스탠스'],
      [24, '딥 크라우치 레벨체인지 장전'],
      [34, '★복부 리버 바디훅 직격 (가드 붕괴)!'],
      [50, '★74인치 앞손 가드 트랩 터치!'],
      [68, '★★열린 정중앙 켈틱 크로스 관통!!'],
      [117, '깔끔한 스텝백 복귀'],
    ],
    afterimage: { windows: [[31, 38], [64, 73]], trails: [[2, '#0b3b1e', .22], [1, '#10b981', .42], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-mcgregor-billionaire-left-ko',
    ownerId: 'conor_mcgregor',
    ownerKo: '코너 맥그리거',
    ko: '[맥그리거] 더 노토리어스 · 빌리어네어 스트럿 → 사우스포 왼손 오버핸드 KO (KO ①)',
    tier: 6,
    count: 148,
    description: '전 세계를 열광시킨 맥그리거의 트레이드마크 빌리어네어 스트럿(고무팔 2보 활보)으로 도발하듯 다가선 순간, 0.1초 만에 깊게 다이빙하며 문신 왼팔 오버핸드를 꽂아 대자 실신 KO(KO ①)로 눕힌다.',
    beats: [
      b('feint', 24, 1, 0, 2),
      b('straight', 54, 4, 1, 5),
    ],
    poses: [
      [0, '블레이드 가라테 스탠스'],
      [14, '★빌리어네어 스트럿 1보 (고무팔 스윙 활보!)'],
      [28, '★빌리어네어 스트럿 2보 (좌우 교차 스윙!)'],
      [46, '0.1초 스나이퍼 전환 · 사우스포 왼손 장전'],
      [54, '★★다이빙 사우스포 왼손 오버핸드 KO!!'],
      [96, '상대 대자 실신 붕괴 착지(KO ①)'],
      [147, '두 체급 챔피언 여유로운 스텝백'],
    ],
    afterimage: { windows: [[50, 59]], trails: [[3, '#0b3b1e', .24], [1, '#10b981', .44], [1, '#f8fafc', .38]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// CM0. sig-mcgregor-ufc194-13sec-ko (144F · feint@20, straight@40 -> KO ②!)
//      Opponent lunges forward throwing punch -> Conor fades back (karate pull-counter slip)
//      -> Springs forward detonating 13-second Celtic Cross -> Official KO ② (Prone Faceplant)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorUfc19413secKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const bRush = Math.max(12, Math.min(22, Math.round(baseGap * 0.22)));
  const aFade = -14;
  // Open Make-Weight 74" sniper pull-counter spacing (~56px hip gap -> full straight Celtic Cross across open air!)
  const aDart = Math.max(4, Math.round(baseGap - bRush - 56 * aLeg));

  function buildPreKo(fr) {
    const rushIn = ease(phase(fr, 6, 22));
    const h1 = clean ? (fr < 40 ? 0 : 1.0) : 0;
    const bFly = clean ? whipEase(phase(fr, 41, 52)) * 12 : 0;
    const bEv = evade ? phase(fr, 28, 38) * (1 - ease(phase(fr, 74, 92))) : 0;
    const bGp = guard ? pulse(fr, 38, 41, 56) : 0;
    const bRet = !clean ? (evade ? bEv * (bRush + 22) : guard ? bGp * 10 + ease(phase(fr, 64, 88)) * bRush : 0) : 0;
    const bShift = -bRush * rushIn + (clean ? bFly : bRet);
    // Keep opponent visibly overextended through F30..36 so Conor's pull-counter catches him mid-lunge (authentic UFC 194 timing!)
    const bPunchW = pulse(fr, 12, 24, 38);
    const bLean = clean
      ? (18 * bPunchW - 28 * h1)
      : (18 * bPunchW - 16 * bEv - 12 * bGp);
    const bY = b0.hip[1] + (3.4 * bPunchW + 4.8 * h1 + 3.8 * bGp) * bLeg;
    const b = rigBody(b0, [b0.hip[0] + d * bShift, bY], bLean, { headDelta: clean ? -28 * h1 : 0 });
    if (clean && h1 > 0.3 && fr > 40) snapHead(b, d * 4.4 * h1, -3.2 * h1);

    const bSegs0 = clean
      ? [[6, 20, bf0 - d * bRush, 4.2], [41, 51, bf0 - d * bRush + d * 12, 3.8]]
      : evade
        ? [[6, 20, bf0 - d * bRush, 4.2], [28, 38, bf0 + d * 22, 4.2], [74, 90, bf0, 4.0]]
        : [[6, 20, bf0 - d * bRush, 4.2], [38, 46, bf0 - d * bRush + d * 10, 3.6], [64, 86, bf0, 4.0]];
    const bSegs1 = clean
      ? [[8, 22, bf1 - d * bRush, 4.2], [42, 52, bf1 - d * bRush + d * 12, 3.8]]
      : evade
        ? [[8, 22, bf1 - d * bRush, 4.2], [30, 40, bf1 + d * 22, 4.2], [76, 92, bf1, 4.0]]
        : [[8, 22, bf1 - d * bRush, 4.2], [40, 48, bf1 - d * bRush + d * 10, 3.6], [66, 88, bf1, 4.0]];
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSegs0, fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, fr, R), R);

    // Defender's lunging right punch (F12..33) that whistles past Conor's faded-back chin!
    const bBg = guardArmsFor(b, plus);
    if (clean && fr >= 40) {
      flailDefArms(b, b0, 1.0, R);
    } else if (guard && bGp > 0.04) {
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 1.5), plus(b.shoulders[0], d * 5.0, 12.0), plus(b.head, -d * 11.0, 2.0), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
    } else if (bPunchW > 0.02) {
      const lungeTip = plus(b.shoulders[0], -d * 27.5, -2.5);
      const lungePole = plus(b.shoulders[0], -d * 7.5, 13.0);
      setArmAnatomical(b, b0, 0, mix(bBg.g0W, lungeTip, bPunchW), mix(bBg.g0P, lungePole, bPunchW), R);
      setArmAnatomical(b, b0, 1, bBg.g1W, bBg.g1P, R);
    } else {
      idleDefGuard(b, b0, R);
    }

    // Attacker (Conor): Fade-back karate pull-counter slip (F8..27) -> Crisp upright check-cross counter (F27..52)!
    // Hip & BOTH feet share identical syncedStepX timing (lift = 3.0px) -> 0px trailing-foot float on F30/F74!
    const slipW = pulse(fr, 8, 20, 30);
    const aSegs0 = [
      [8, 20, af0 + d * aFade, 3.0],
      [27, 39, af0 + d * aDart, 3.0],
      ...(!clean ? [[66, 84, af0, 3.0]] : []),
    ];
    const aSegs1 = [
      [8, 20, af1 + d * aFade, 3.0],
      [27, 39, af1 + d * aDart, 3.0],
      ...(!clean ? [[66, 84, af1, 3.0]] : []),
    ];
    const aHipSegs = [
      [8, 20, a0.hip[0] + d * aFade],
      [27, 39, a0.hip[0] + d * aDart],
      ...(!clean ? [[66, 84, a0.hip[0]]] : []),
    ];
    const aPosX = syncedStepX(a0.hip[0], aHipSegs, fr, R);
    const crossW = pulse(fr, 34, 40, 56);
    // Authentic UFC 194 Aldo pull-counter posture: leaning-BACK (-10°) tall sniper check-counter on rear heel (opposite diagonal to CM5 deep +26° forward lunge!)
    const aLean = -16 * slipW * (1 - crossW) - 10 * crossW;
    const aSink = (2.6 * slipW + 1.2 * crossW) * aLeg;
    const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -6 * slipW + 4 * crossW });

    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, aSegs0, fr, R), R);
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, aSegs1, fr, R), R);

    const ag = guardArmsFor(a, plus);
    const crossTarget = clean
      ? [b.head[0] - d * 1.5, b.head[1] + 2.0]
      : guard
        ? [b.head[0] - d * 9.0, b.head[1] + 2.0]
        : [a.head[0] + d * 32.0, a.head[1] + 2.0];
    const cock0 = plus(a.shoulders[0], -d * 10.5, 4.0);
    // Crisp 3F Make-Weight explosive sniper whip (hold coil until F37 -> razor straight snap F37..40!)
    const w0 = strikeWrist(ag.g0W, cock0, crossTarget, fr, 12, 37, 40, 45, 58, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 3.5, 13.5), fr, 12, 37, 45, 58, R);
    applySigPunch(a, a0, 0, w0.pt, p0, {
      drive: w0.drive,
      gloveLen: clean && (fr === 40 || fr === 41) ? 1.44 : 1.0,
      gloveWid: clean && (fr === 40 || fr === 41) ? 1.24 : 1.0,
      stretch: clean && fr === 40 ? 0.16 : 0,
    }, R);
    const leadGuard = fr >= 34 && fr <= 54
      ? mix(ag.g1W, plus(a.head, d * 5.0, 6.5), pulse(fr, 34, 40, 54))
      : mix(ag.g1W, plus(a.shoulders[1], d * 20.0, 1.0), slipW);
    setArmAnatomical(a, a0, 1, leadGuard, ag.g1P, R);

    a.hurt = 0;
    a.expression = (fr >= 14 && fr <= 56) ? 'fierce' : 0;
    a.roar = (fr >= 35 && fr <= 48) ? 1 : 0; // 14F / 144F = 9.7%
    b.hurt = clean && fr >= 40 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 14 && fr <= 30 ? 'fierce' : 0);
    b.roar = (fr >= 18 && fr <= 26 && !b.hurt) ? 1 : 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (!clean || f <= 52) {
    ({ a, b } = buildPreKo(f));
    if (!clean && f >= 88) {
      const bt = ease(phase(f, 88, 108));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    }
  } else {
    // Official KO ② (KO_02_PRONE_FACEPLANT): Continuous collapse F52..86 -> Settled motionless F86..143!
    const preEnd = buildPreKo(52);
    b = buildKoCollapsePose(b0, preEnd.b, f, 52, 86, R, 'KO_02_PRONE_FACEPLANT');
    b.hurt = 1;
    b.expression = f >= 60 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 86;
    b.koBouncing = f >= 54 && f < 86;

    // Conor smoothly steps back into calm Mystic Mac victory poise (early F58..82 clears fallen hair cleanly on F74!)
    const walkT = ease(phase(f, 58, 82));
    const ax = syncedStepX(a0.hip[0] + d * aDart, [[58, 82, a0.hip[0] - d * 4]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], 5 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0 + d * aDart, [[58, 82, af0 - d * 4, 2.6]], f, R), R);
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1 + d * aDart, [[58, 82, af1 - d * 4, 2.6]], f, R), R);
    const ag = guardArmsFor(a, plus);
    const vic0 = plus(a.shoulders[0], -d * 2.0, 12.5);
    const vic1 = plus(a.shoulders[1], d * 14.0, 8.5);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, vic0, walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, vic1, walkT), ag.g1P, R);
    if (f < 58) {
      a = blendToIdle(preEnd.a, a, phase(f, 52, 58));
    }
    a.hurt = 0;
    a.expression = 0; // Calm dignified Mystic Mac composure!
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = a.fists[0].slice();
  const trail = (f >= 37 && f <= 42)
    ? [f - 3, f - 2, f - 1, f].map((tf) => buildPreKo(Math.max(12, tf)).a.fists[0].slice())
    : [];
  const impactFrame = clean && (f === 40 || f === 41)
    ? { phase: f === 41 ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: -0.08 } : null;
  const defenderFlash = clean ? (f === 40 ? 0.48 : f === 41 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && (f >= 40 && f <= 45) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && f === 40 ? { sx: 0.85, sy: 1.15 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CM1. sig-mcgregor-ufc205-alvarez-4piece (136F · hook@20, straight@40, upper@60, straight@84)
//      UFC 205 Double-Champ 4-Piece Machine-Gun Pocket Combo:
//      Lead Hook (j=1, near tucked!) -> Celtic Cross (j=0) -> Rising Lead Uppercut (j=1, near tucked!) -> Finishing Celtic Cross (j=0)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorUfc205Alvarez4piece(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 114, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open Make-Weight boxing range (~57px hip gap -> zero foot tangle, full-reach crisp punches across open air!)
  const pocket1 = Math.max(4, Math.round(baseGap - 57 * aLeg));

  const h1 = clean ? pulse(f, 19, 21, 36) : 0;
  const h2 = clean ? pulse(f, 39, 41, 56) : 0;
  const h3 = clean ? pulse(f, 59, 61, 78) : 0;
  const h4 = clean ? (f < 84 ? 0 : f <= 104 ? 1.0 : 0.72 * (1 - phase(f, 104, 118))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 21, 30)) * 2 + whipEase(phase(f, 41, 50)) * 3 + whipEase(phase(f, 61, 70)) * 2 + whipEase(phase(f, 85, 102)) * 22) * (1 - ease(phase(f, 108, 124)))
    : 0;
  const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 100, 116)) : 0;
  const bGp = guard ? Math.max(pulse(f, 18, 21, 32), pulse(f, 38, 41, 52), pulse(f, 58, 61, 72), pulse(f, 82, 85, 98)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (3.0 * h1 + 3.6 * h2 - 5.5 * h3 + 6.5 * h4) * bLeg : 4.2 * bGp * bLeg);
  const bLean = clean ? (-15 * h1 - 20 * h2 - 26 * h3 - 30 * h4) : evade ? -16 * bEv : -12 * bGp;
  const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-16 * h1 - 22 * h2 - 32 * h3 - 28 * h4) : 0 });
  if (clean && Math.max(h1, h2, h3, h4) > 0.25) snapHead(b, d * 3.4 * Math.max(h1, h2, h3, h4), -3.2 * h3 - 1.8 * h4);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[21, 32, bf0 + d * 2, 3.2], [41, 52, bf0 + d * 5, 3.4], [61, 72, bf0 + d * 7, 3.4], [85, 102, bf0 + d * 29, 4.8], [108, 124, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[23, 34, bf1 + d * 2, 3.2], [43, 54, bf1 + d * 5, 3.4], [63, 74, bf1 + d * 7, 3.4], [87, 104, bf1 + d * 29, 4.6], [110, 126, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[12, 22, bf0 + d * 28, 4.4], [100, 116, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[14, 24, bf1 + d * 28, 4.4], [102, 118, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[19, 30, bf0 + d * 4, 3.4], [82, 94, bf0 + d * 10, 3.8], [102, 118, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[21, 32, bf1 + d * 4, 3.4], [84, 96, bf1 + d * 10, 3.8], [104, 120, bf1, 3.8]], f, R), R);
  }
  if (clean && Math.max(h1, h2, h3, h4) > 0.14) flailDefArms(b, b0, Math.max(h1, h2, h3, h4), R);
  else if (guard && bGp > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 1.5), plus(b.shoulders[0], d * 5.0, 12.0), plus(b.head, -d * 11.0, 2.0), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
  } else idleDefGuard(b, b0, R);
  b.hurt = clean && f >= 20 && f <= 114 ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : 0;

  const step1 = ease(phase(f, 3, 13));
  const stepBack = ease(phase(f, 100, 118));
  // Planted flat throughout pocket combo F13..100 (ZERO floating rear foot on F74!), staggered rear-first retreat F100..108 (flat on F114!)
  const aPosX = syncedStepX(a0.hip[0], [
    [3, 13, a0.hip[0] + d * pocket1],
    [100, 118, a0.hip[0]],
  ], f, R);
  const upDip = pulse(f, 50, 56, 66);
  const cross2 = pulse(f, 34, 40, 48);
  const cross4 = pulse(f, 77, 84, 96);
  // Crisp upright boxing lean (NEVER nose-diving behind near shoulder!) so roaring mouth/beard stays 100% clear on F40 & F84!
  const aLean = 5 * pulse(f, 14, 20, 30) + 2 * cross2 + 6 * upDip + 3 * cross4;
  const aSink = (2.2 * step1 + 5.8 * upDip + 1.8 * cross4) * aLeg * (1 - stepBack);
  const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -3 * upDip - 4 * Math.max(cross2, cross4) });
  clearPunchFace(a, d, Math.max(cross2, cross4), plus);

  // Staggered realistic MMA steps: lead advances first [3,9] -> rear closes [7,13] (flat by F14!); retreat: rear first [100,108] (flat by F114!) -> lead [108,118]
  applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [[3, 9, af0 + d * pocket1, 2.9], [108, 118, af0, 2.9]], f, R), R);
  applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [[7, 13, af1 + d * pocket1, 2.9], [100, 108, af1, 2.9]], f, R), R);

  const ag = guardArmsFor(a, plus);
  const hitHead = clean ? [b.head[0] - d * 2.0, b.head[1] + 5.5] : evade ? plus(a.shoulders[0], d * 28.0, -1.0) : plus(b.head, -d * 9.0, 5.0);
  const hitChin = clean ? [b.head[0] - d * 1.5, b.head[1] + 6.5] : evade ? plus(a.shoulders[1], d * 24.0, -3.0) : plus(b.head, -d * 8.0, 5.5);

  // Near Arm (j=0): TUCKS CLEANLY during Lead strikes; explosive 3F Make-Weight whips on F40 & F84!
  const tuckForLead = Math.max(pulse(f, 12, 20, 30), pulse(f, 50, 60, 70));
  if (f >= 30 && f <= 52) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 9.5, 4.5), hitHead, f, 30, 37, 40, 43, 52, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 3.5, 14.0), f, 30, 37, 43, 52, R);
    applySigPunch(a, a0, 0, w0.pt, p0, { drive: w0.drive, gloveLen: clean && f === 40 ? 1.32 : 1.0, gloveWid: clean && f === 40 ? 1.18 : 1.0 }, R);
  } else if (f >= 70 && f <= 104) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 11.0, 4.5), hitHead, f, 70, 81, 84, 89, 104, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 4.5, 14.0), f, 70, 81, 89, 104, R);
    applySigPunch(a, a0, 0, w0.pt, p0, { drive: w0.drive, gloveLen: clean && (f === 84 || f === 85) ? 1.44 : 1.0, gloveWid: clean && (f === 84 || f === 85) ? 1.24 : 1.0, stretch: clean && f === 84 ? 0.16 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, tuckForLead), mix(ag.g0P, ag.tuck0P, tuckForLead), R);
  }

  // Far/Lead Arm (j=1): Strike 1 Lead Hook (F20, 3F whip), Strike 3 Crisp Bent-Elbow Rising Uppercut Scoop (F60, 3F whip!)
  if (f >= 10 && f <= 31) {
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 6.0, 5.5), hitHead, f, 10, 17, 20, 23, 31, R, d * 2.0, 2.5);
    const p1 = strikePole(ag.g1P, plus(a.shoulders[1], d * 11.0, 8.0), f, 10, 17, 23, 31, R);
    applySigPunch(a, a0, 1, w1.pt, p1, { drive: w1.drive, gloveLen: clean && f === 20 ? 1.28 : 1.0, gloveWid: clean && f === 20 ? 1.16 : 1.0 }, R);
  } else if (f >= 49 && f <= 72) {
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 2.5, 18.5), hitChin, f, 49, 57, 60, 64, 72, R, d * 2.5, 7.5);
    const p1 = strikePole(ag.g1P, plus(a.shoulders[1], d * 5.0, 24.0), f, 49, 57, 64, 72, R);
    applySigPunch(a, a0, 1, w1.pt, p1, { drive: w1.drive, gloveLen: clean && f === 60 ? 1.34 : 1.0, gloveWid: clean && f === 60 ? 1.18 : 1.0 }, R);
  } else if ((f >= 34 && f <= 48) || (f >= 76 && f <= 96)) {
    const gw = Math.max(pulse(f, 34, 40, 48), pulse(f, 76, 84, 96));
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5.0, 6.5), gw), ag.g1P, R);
  } else {
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit (F14..75) -> Col 5 V-brow Roar ONLY on F76..93 (18F = 13.2%) -> Col 0 neutral!
  if (f >= 76 && f <= 93) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 75) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  let aOut = a, bOut = b;
  if (f >= 114) {
    const bt = ease(phase(f, 114, 135));
    aOut = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    bOut = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(aOut, a0, 0, true, 18); ensureShortsSafe(aOut, a0, 1, true, 18);
  }
  enforcePairElbows(aOut, a0, bOut, b0, R, false);

  const activeHand = (f <= 31 || (f >= 49 && f <= 71)) ? 1 : 0;
  const point = aOut.fists[activeHand].slice();
  let trail = [];
  if (f >= 57 && f <= 62) {
    trail = [[point[0] - d * 12, point[1] + 18], [point[0] - d * 7, point[1] + 11], [point[0] - d * 3, point[1] + 5], point.slice()];
  } else if ((f >= 37 && f <= 42) || (f >= 81 && f <= 86)) {
    trail = [[point[0] - d * 22, point[1] + 2], [point[0] - d * 14, point[1] + 1], [point[0] - d * 6, point[1]], point.slice()];
  }
  const isClimax = f === 60 || f === 61 || f === 84 || f === 85;
  const isSubHit = f === 20 || f === 40;
  const impactFrame = clean && isClimax
    ? { phase: (f === 61 || f === 85) ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: f < 70 ? -0.26 : -0.10 } : null;
  const defenderFlash = clean ? ((f === 60 || f === 84) ? 0.48 : (f === 61 || f === 85) ? 0.24 : isSubHit ? 0.36 : 0) : 0;
  const hitstopJitter = clean && ((f >= 84 && f <= 89) || f === 20 || f === 40 || f === 60) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 84 || f === 60) ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [aOut, bOut], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CM2. sig-mcgregor-ufc246-shoulder-headkick (130F · elbow@24, elbow@38, high@68, straight@94)
//      UFC 246 40s Cerrone Finish:
//      Collar-Tie Clinch Double Shoulder Strikes (F24, F38) -> Clean Break-Back -> Whipping High Headkick (j=1, F68) -> Stepping Finishing Cross (j=0, F94)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorUfc246ShoulderHeadkick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 110, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Tight UFC 246 clinch (~42px) -> break back into TRUE headkick range (~58px actual hip gap after B's +6px push!) -> step forward into flush cross (~48px actual gap after B's +14px recoil!)
  const clinchX = Math.max(8, Math.round(baseGap - 42 * aLeg));
  const kickX = Math.max(4, Math.round(baseGap + 6 - 46 * aLeg));
  const crossX = Math.max(10, Math.round(baseGap + 14 - 48 * aLeg));

  const h1 = clean ? pulse(f, 24, 27, 35) : 0;
  const h2 = clean ? pulse(f, 38, 41, 52) : 0;
  // Instant explosive headkick snap RIGHT ON F68 (NOT delayed to F72!) sustaining wobble smoothly through F92!
  const h3 = clean ? (f < 68 ? 0 : f <= 74 ? 1.0 : 1 - ease(phase(f, 74, 93))) : 0;
  const h4 = clean ? (f < 94 ? 0 : f <= 108 ? 1.0 : 0.7 * (1 - phase(f, 108, 120))) : 0;
  const bFly = clean
    ? (5 * h1 + 6 * h2 + whipEase(phase(f, 40, 52)) * 6 + whipEase(phase(f, 69, 80)) * 8 + whipEase(phase(f, 95, 108)) * 20) * (1 - ease(phase(f, 112, 126)))
    : 0;
  const bEv = evade ? phase(f, 52, 64) * (1 - phase(f, 102, 118)) : 0;
  const bGp = guard ? Math.max(pulse(f, 22, 25, 44) * 0.65, pulse(f, 66, 69, 82), pulse(f, 92, 95, 106)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 26 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (-4.5 * h1 - 5.2 * h2 + 4.5 * h3 + 6.0 * h4) * bLeg : 4.2 * bGp * bLeg);
  const bLean = clean ? (-28 * h1 - 32 * h2 - 26 * h3 - 28 * h4) : evade ? -16 * bEv : -12 * bGp;
  const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-36 * h1 - 40 * h2 - 30 * h3 - 26 * h4) : 0 });
  if (clean && Math.max(h1, h2, h3, h4) > 0.25) snapHead(b, d * 4.6 * Math.max(h1, h2, h3, h4), -4.5 * Math.max(h1, h2) - 2.0 * h3);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[40, 52, bf0 + d * 6, 3.6], [69, 80, bf0 + d * 14, 4.0], [95, 108, bf0 + d * 34, 4.8], [112, 126, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[42, 54, bf1 + d * 6, 3.6], [71, 82, bf1 + d * 14, 4.0], [97, 110, bf1 + d * 34, 4.6], [114, 128, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[52, 64, bf0 + d * 26, 4.2], [102, 118, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[54, 66, bf1 + d * 26, 4.2], [104, 120, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[67, 78, bf0 + d * 6, 3.6], [93, 102, bf0 + d * 10, 3.6], [108, 122, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[69, 80, bf1 + d * 6, 3.6], [95, 104, bf1 + d * 10, 3.6], [110, 124, bf1, 3.6]], f, R), R);
  }
  if (clean && Math.max(h1, h2, h3, h4) > 0.14) flailDefArms(b, b0, Math.max(h1, h2, h3, h4), R);
  else if (guard && bGp > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 1.5), plus(b.shoulders[0], d * 5.0, 12.0), plus(b.head, -d * 11.0, 2.0), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
  } else idleDefGuard(b, b0, R);
  b.hurt = clean && f >= 24 && f <= 112 ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : 0;

  const inClinch = ease(phase(f, 4, 15)) * (1 - ease(phase(f, 43, 53)));
  const retMidX = Math.round(crossX * 0.50);
  const aPosX = syncedStepX(a0.hip[0], [
    [4, 15, a0.hip[0] + d * clinchX],
    [43, 52, a0.hip[0] + d * kickX],
    [83, 91, a0.hip[0] + d * crossX],
    [101, 119, a0.hip[0]],
  ], f, R);

  const dip1 = pulse(f, 16, 20, 23), heave1 = pulse(f, 21, 24, 30);
  const dip2 = pulse(f, 30, 34, 37), heave2 = pulse(f, 35, 38, 44);
  const heave = Math.max(heave1, heave2);
  const dip = Math.max(dip1, dip2);
  const kickLean = pulse(f, 56, 68, 81);
  const crossLean = pulse(f, 86, 94, 104);

  // Clinch shoulder strike -> deep -30° Make-Weight question-kick lean-back on open-range high headkick -> upright (+4°) finishing cross!
  const aLean = (4 * inClinch + 8 * heave) - 32 * kickLean + 4 * crossLean;
  const aSink = (5.0 * dip - 4.2 * heave - 2.6 * kickLean + 2.0 * crossLean) * aLeg;
  const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -2 * inClinch - 6 * heave - 11 * kickLean - 4 * crossLean });

  if (heave > 0.02) {
    a.shoulders[0] = plus(a.shoulders[0], d * 8.4 * heave, -2.2 * heave);
    a.shoulders[1] = plus(a.shoulders[1], -d * 1.5 * heave, 1.5 * heave);
    a.head = plus(a.head, -d * 2.8 * heave, -2.8 * heave);
    a.chin = plus(a.chin, -d * 2.8 * heave, -2.8 * heave);
  }
  clearPunchFace(a, d, crossLean, plus);

  // Crisp 2-step realistic MMA retreat (ZERO over-stride leg stretch -> rear foot j=1 100% FLAT 0.0px on F110!)
  applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [
    [4, 11, af0 + d * clinchX, 2.9],
    [43, 52, af0 + d * kickX, 2.9],
    [83, 91, af0 + d * crossX, 2.9],
    [106, 112, af0 + d * retMidX, 2.9],
    [114, 120, af0, 2.9],
  ], f, R), R);

  const isKicking = f >= 54 && f <= 82;
  if (!isKicking) {
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [
      [8, 15, af1 + d * clinchX, 2.9],
      [43, 52, af1 + d * kickX, 2.9],
      [83, 91, af1 + d * crossX, 2.9],
      [101, 107, af1 + d * retMidX, 2.9],
      [112, 119, af1, 2.9],
    ], f, R), R);
  } else {
    const startPt = [af1 + d * kickX, 140.4];
    const landPt = [af1 + d * kickX, 140.4];
    const chamberPt = plus(a.hip, d * 19, 3);
    const retractPt = plus(a.hip, d * 9, 12);
    const targetPt = clean
      ? plus(b.head, -d * 1.5, -5.5)
      : evade
        ? plus(a.hip, d * 36, -40)
        : plus(b.head, -d * 7.5, -5.5);
    // Hold crisp chamber until F65 -> explosive 3F Make-Weight TRUE HIGH HEADKICK whip (F65..68) landing flush on jaw/temple!
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 54, fChamber: 65, fHit: 68, fHoldEnd: 70, fRetract: 76, fEnd: 82,
      startPt, chamberPt, retractPt, targetPt, landPt,
      ankleDev: 18, useHeel: false, maxSpan: 1.24, forceFront: true,
    }, R);
  }

  const ag = guardArmsFor(a, plus);
  if (f >= 12 && f <= 46) {
    // UFC 246 Authentic Clinch Underhook: near arm tucks TIGHT DOWN to waist/hips so bare front deltoid juts cleanly into opponent's nose/chin!
    const clinchBlend = ease(phase(f, 12, 18)) * (1 - ease(phase(f, 40, 46)));
    const tie0 = plus(b.hip, -d * 1.5, -2.5);
    const tie1 = plus(b.shoulders[0], -d * 2.0, 2.0);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, tie0, clinchBlend), mix(ag.g0P, plus(a.hip, -d * 2.0, -3.5), clinchBlend), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, tie1, clinchBlend), mix(ag.g1P, plus(a.shoulders[1], d * 6.0, 12.0), clinchBlend), R);
  } else if (f >= 54 && f <= 80) {
    const kw = pulse(f, 56, 68, 79);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5.0, 15.0), kw), mix(ag.g0P, plus(a.shoulders[0], -d * 9.0, 14.0), kw), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 6.0, 5.0), kw), ag.g1P, R);
  } else if (f >= 82 && f <= 108) {
    const hitCross = clean ? [b.head[0] - d * 2.0, b.head[1] + 5.5] : evade ? plus(a.shoulders[0], d * 28.0, -1.0) : plus(b.head, -d * 9.0, 5.0);
    // Explosive 3F whip finishing cross (F91..94) across open boxing range!
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 10.5, 4.5), hitCross, f, 82, 91, 94, 98, 108, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 4.0, 14.0), f, 82, 91, 98, 108, R);
    applySigPunch(a, a0, 0, w0.pt, p0, { drive: w0.drive, gloveLen: clean && (f === 94 || f === 95) ? 1.42 : 1.0, gloveWid: clean && (f === 94 || f === 95) ? 1.22 : 1.0, stretch: clean && f === 94 ? 0.16 : 0 }, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5.0, 6.5), pulse(f, 86, 94, 104)), ag.g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F62..74 & F89..98 (23F = 17.7%) -> Col 0!
  if ((f >= 62 && f <= 74) || (f >= 89 && f <= 98)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 88) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  let aOut = a, bOut = b;
  if (f >= 110) {
    const bt = ease(phase(f, 110, 129));
    aOut = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    bOut = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(aOut, a0, 0, true, 18); ensureShortsSafe(aOut, a0, 1, true, 18);
  }
  enforcePairElbows(aOut, a0, bOut, b0, R, false);

  const point = (f >= 16 && f <= 44) ? aOut.shoulders[0].slice() : (f >= 54 && f <= 80) ? aOut.feet[1].slice() : aOut.fists[0].slice();
  let trail = [];
  if (f >= 65 && f <= 70) {
    trail = [[point[0] - d * 22, point[1] + 22], [point[0] - d * 13, point[1] + 13], [point[0] - d * 6, point[1] + 5], point.slice()];
  } else if (f >= 91 && f <= 96) {
    trail = [[point[0] - d * 22, point[1] + 2], [point[0] - d * 14, point[1] + 1], [point[0] - d * 6, point[1]], point.slice()];
  }
  const isClimax = f === 68 || f === 69 || f === 94 || f === 95;
  const impactFrame = clean && isClimax
    ? { phase: (f === 69 || f === 95) ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: f < 80 ? -0.24 : -0.08 } : null;
  const defenderFlash = clean ? ((f === 68 || f === 94) ? 0.48 : (f === 69 || f === 95) ? 0.24 : (f === 24 || f === 38) ? 0.34 : 0) : 0;
  const hitstopJitter = clean && ((f >= 68 && f <= 72) || (f >= 94 && f <= 98) || f === 24 || f === 38) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 68 || f === 94) ? { sx: 0.85, sy: 1.15 } : null;
  return {
    poses: [aOut, bOut], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CM3. sig-mcgregor-teep-spinning-backkick (124F · front@22, body@62)
//      UFC 189 Karate-Taekwondo Combo:
//      Lead Front Teep Kick (j=0, F22) -> 180° Back-Turning Spinning Back Kick Heel Thrust (j=1, F62) -> Full 360° Unwind!
//      100% G6b-compliant rotating hipYaw/chestYaw/belt (exposes Conor's vertical spine-helix back tattoo!) + airborne kicking foot!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorTeepSpinningBackkick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 102, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const teepX = Math.max(6, Math.round(baseGap - 48 * aLeg));
  const spinX = Math.max(12, Math.round(baseGap - 42 * aLeg));

  const h1 = clean ? pulse(f, 22, 25, 38) : 0;
  const h2 = clean ? (f < 62 ? 0 : f <= 86 ? 1.0 : 0.72 * (1 - phase(f, 86, 104))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 23, 35)) * 6 + whipEase(phase(f, 63, 80)) * 24) * (1 - ease(phase(f, 92, 110)))
    : 0;
  const bEv = evade ? phase(f, 44, 56) * (1 - phase(f, 88, 106)) : 0;
  const bGp = guard ? Math.max(pulse(f, 20, 23, 34) * 0.65, pulse(f, 60, 63, 78)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 26 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (3.2 * h1 + 6.8 * h2) * bLeg : 4.2 * bGp * bLeg);
  const bLean = clean ? (-10 * h1 + 22 * pulse(f, 62, 68, 86)) : evade ? -16 * bEv : -10 * bGp;
  const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-12 * h1 + 14 * pulse(f, 62, 68, 86)) : 0 });

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[23, 35, bf0 + d * 6, 3.6], [63, 80, bf0 + d * 30, 5.0], [92, 110, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[25, 37, bf1 + d * 6, 3.6], [65, 82, bf1 + d * 30, 4.8], [94, 112, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[44, 56, bf0 + d * 26, 4.2], [88, 106, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[46, 58, bf1 + d * 26, 4.2], [90, 108, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[21, 32, bf0 + d * 4, 3.4], [61, 74, bf0 + d * 10, 3.6], [88, 104, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[23, 34, bf1 + d * 4, 3.4], [63, 76, bf1 + d * 10, 3.6], [90, 106, bf1, 3.6]], f, R), R);
  }
  if (clean && h2 > 0.18) {
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3.0, -10.0), h2), plus(b.shoulders[0], d * 6.0, 14.0), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5.0, -11.0), h2), plus(b.shoulders[1], -d * 3.0, 14.0), R);
  } else if (clean && h1 > 0.15) {
    flailDefArms(b, b0, h1 * 0.65, R);
  } else if (guard && bGp > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.hip, -d * 6.0, -16.0), plus(b.shoulders[0], d * 4.0, 15.0), plus(b.hip, -d * 9.0, -15.0), plus(b.shoulders[1], -d * 2.0, 15.0), 1 - bGp, R);
  } else idleDefGuard(b, b0, R);
  b.expression = clean && ((f >= 22 && f <= 36) || (f >= 62 && f <= 98)) ? 'hurt' : 0;

  const aPosX = syncedStepX(a0.hip[0], [
    [3, 10, a0.hip[0] + d * teepX],
    [34, 42, a0.hip[0] + d * spinX],
    [92, 112, a0.hip[0]],
  ], f, R);

  const teepLean = pulse(f, 12, 22, 33);
  const backKickLean = pulse(f, 52, 62, 74);
  const aLean = -14 * teepLean - 20 * backKickLean;
  const aSink = (1.6 * teepLean + 2.4 * backKickLean) * aLeg;
  const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -4 * teepLean - 6 * backKickLean });

  // True Back-Turn Spinning Back Kick Yaw:
  //   - Peaks at 2.15 rad (~123°): sin(2.15) = +0.84 > 0.42 -> TRUE rearTorso (spine-helix tattoo, 0 front gorilla/tiger!)
  //     AND cos(2.15) = -0.55 < -0.25 -> G6b rotated shorts belt!
  //   - CRITICAL: Apply a.hipYaw / a.chestYaw / inverted a.belt AFTER applySmoothKickLeg so beltDownAxis() inside
  //     ensureShortsSafe NEVER sees mismatched side=+1 vs upright belt (which flung leg1 to 10:30 on F54)!
  const inSpin = f >= 42 && f <= 84;
  let spinYaw = 0;
  let isBackTorso = false;
  if (inSpin) {
    const PEAK_YAW = 2.15;
    if (f <= 54) spinYaw = PEAK_YAW * ease(phase(f, 42, 54));
    else if (f <= 67) spinYaw = PEAK_YAW;
    else spinYaw = PEAK_YAW * (1 - ease(phase(f, 67, 84)));

    isBackTorso = Math.sin(spinYaw) > 0.42;
    const spotTarget = pulse(f, 55, 62, 74);
    a.turnAngle = spinYaw * (1 - 0.82 * spotTarget);
    a.shoulders = a.shoulders.map((v, j) => orbitPoint(v, a.hip, spinYaw, (j ? -1 : 1) * 6.4 * a.size.chest));
    a.roots = a.roots.map((v, j) => orbitPoint(v, a.hip, spinYaw, (j ? -1 : 1) * 4.2 * a.size.hip));
  }

  if (f >= 10 && f <= 33) {
    const startPt = [af0 + d * teepX, 140.4];
    const chamberPt = plus(a.hip, d * 22, 12);
    const targetPt = clean
      ? plus(b.hip, -d * 2.0, -14.0)
      : evade
        ? plus(a.hip, d * 36, -14)
        : plus(b.hip, -d * 8.0, -14.0);
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 10, fChamber: 17, fHit: 22, fHoldEnd: 24, fRetract: 28, fEnd: 33,
      startPt, chamberPt, targetPt, landPt: startPt,
      ankleDev: -8, useHeel: true, maxSpan: 1.15, forceFront: true,
    }, R);
  } else if (inSpin) {
    // 100% pinned flat standing pivot foot (0.0px mat slide, grounded flat sole -> ZERO extreme tiptoe on F70!)
    const pivotX = af0 + d * spinX;
    const ball0 = [pivotX, 140.4];
    const cs = Math.cos(spinYaw), sn = Math.sin(spinYaw), sc = a0.size.foot;
    const pSole = (x, y) => {
      const u = (x - 4) * sc, v = y - 2.3;
      return [ball0[0] + d * (u * cs - v * 0.24 * sn), Math.min(141, ball0[1] + v - u * 0.05 * sn)];
    };
    a.soles[0] = pSole;
    a.feet[0] = pSole(0, 0);
    a.ankles[0] = pSole(-1.45, -4.9);
    const [uLen, vLen] = R.legLens(a0);
    a.knees[0] = R.anatomicalBend(a.roots[0], a.ankles[0], uLen, vLen, d * (Math.cos(spinYaw) >= 0 ? 1 : -1));
  } else {
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [
      [3, 10, af0 + d * teepX, 3.0],
      [34, 42, af0 + d * spinX, 3.2],
      [92, 112, af0, 3.0],
    ], f, R), R);
  }

  // Rear leg j=1 steps compactly under Conor's hip during F34..42 (synced with hip & foot0, planted solidly F42..46),
  // then lifts STRAIGHT UP into a TIGHT UNDER-HIP KNEE CHAMBER (x = hip.x + d*3, y = hip.y + 18 -> ZERO 10:30 backward leg & ZERO F43..50 slide!)
  const spinFoot1X = a0.hip[0] + d * (spinX + 2);
  const savedPelvis = a.pelvis;
  if (f >= 46 && f <= 80) {
    const startPt = [spinFoot1X, 140.4];
    const chamberPt = [a.hip[0] + d * 3, a.hip[1] + 18];
    const retractPt = [a.hip[0] + d * 2, a.hip[1] + 20];
    const targetPt = clean
      ? plus(b.hip, -d * 1.5, -14.0)
      : evade
        ? plus(a.hip, d * 38, -14)
        : plus(b.hip, -d * 8.0, -14.0);
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 46, fChamber: 55, fHit: 62, fHoldEnd: 66, fRetract: 73, fEnd: 80,
      startPt, chamberPt, retractPt, targetPt, landPt: startPt,
      ankleDev: -12, useHeel: true, maxSpan: 1.15, forceFront: f >= 57,
    }, R);
    // Keep leg1 (solid dark emerald back shorts) in front across the entire back-turn (F49..74),
    // while keeping shinOverShorts strictly off until F57 so the chambered knee stays behind the shorts hem!
    if (isBackTorso) { a.frontLeg = 1; }
    if (f < 57) { a.shinOverShorts = false; }
  } else {
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [
      [3, 10, af1 + d * teepX, 3.0],
      [34, 42, spinFoot1X, 3.6],
      [81, 89, af1 + d * spinX, 3.2],
      [92, 112, af1, 3.0],
    ], f, R), R);
  }
  // NOW set hipYaw, chestYaw, restored pelvis & G6b rotated shorts belt atomically AFTER applySmoothKickLeg!
  if (inSpin) {
    a.hipYaw = spinYaw;
    a.chestYaw = spinYaw;
    a.pelvis = savedPelvis;
    const hipSide = Math.cos(spinYaw);
    const baseBelt = local(a.hip, d, a.pelvis);
    a.belt = (u, v) => baseBelt(u * (hipSide < 0 ? -1 : 1) * (0.84 + 0.16 * Math.abs(hipSide)), v);
  }

  const ag = guardArmsFor(a, plus);
  if (inSpin) {
    const sw = pulse(f, 42, 58, 84);
    // Compact arms tucked cleanly in front of Conor's turned chest (rendered BEHIND back torso via layers when isBackTorso=true!)
    const g0Spin = plus(a.shoulders[0], -d * 4.0, 10.5);
    const p0Spin = plus(a.shoulders[0], -d * 2.0, 16.0);
    const g1Spin = plus(a.shoulders[1], d * 4.0, 10.0);
    const p1Spin = plus(a.shoulders[1], d * 2.0, 15.5);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, g0Spin, sw), mix(ag.g0P, p0Spin, sw), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, g1Spin, sw), mix(ag.g1P, p1Spin, sw), R);
  } else {
    const tw = pulse(f, 12, 22, 33);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 4.0, 13.5), tw), ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit (F10..55) -> Col 5 V-brow Roar ONLY on F56..71 (16F = 12.9%) -> Col 0!
  if (f >= 56 && f <= 71) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10 && f <= 55) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  let aOut = a, bOut = b;
  if (f >= 102) {
    const bt = ease(phase(f, 102, 123));
    aOut = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    bOut = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(aOut, a0, 0, true, 18); ensureShortsSafe(aOut, a0, 1, true, 18);
  }
  enforcePairElbows(aOut, a0, bOut, b0, R, inSpin);

  const point = f < 40 ? aOut.feet[0].slice() : aOut.feet[1].slice();
  const impactFrame = clean && (f === 62 || f === 63)
    ? { phase: f === 63 ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: 0.06 } : null;
  const defenderFlash = clean ? (f === 62 ? 0.48 : f === 63 ? 0.24 : f === 22 ? 0.36 : 0) : 0;
  const hitstopJitter = clean && ((f >= 62 && f <= 67) || f === 22) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && f === 62 ? { sx: 0.84, sy: 1.16 } : null;
  // During true back-turn (isBackTorso=true), z-order BOTH arms (4|32) cleanly BEHIND legs+back torso+head (1|2|8|16) so gloves NEVER paint on top of Conor's spine!
  const spinLayers = isBackTorso ? [[1, 63], [0, 4 | 32], [0, 1 | 2 | 8 | 16]] : [[1, 63], [0, 63]];
  return {
    poses: [aOut, bOut], point, trail: [], impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: spinLayers,
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CM4. sig-mcgregor-bolo-uppercut-left (118F · upper@34, jab@50, straight@68)
//      Mystic Mac Precision: Sweeping Low-to-High Bolo Uppercut (j=0) -> 74" Lead Guard-Trap Touch (j=1, near tucked!) -> Laser Celtic Cross (j=0)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorBoloUppercutLeft(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open Make-Weight body-to-head boxing range (~56px hip gap -> crystal-clear liver hook & laser cross across open air!)
  const pocketX = Math.max(4, Math.round(baseGap - 56 * aLeg));

  const h1 = clean ? pulse(f, 33, 36, 52) : 0;
  const h2 = clean ? pulse(f, 49, 52, 64) : 0;
  const h3 = clean ? (f < 68 ? 0 : f <= 88 ? 1.0 : 0.72 * (1 - phase(f, 88, 102))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 35, 44)) * 3 + whipEase(phase(f, 69, 86)) * 22) * (1 - ease(phase(f, 92, 108)))
    : 0;
  const bEv = evade ? phase(f, 22, 32) * (1 - phase(f, 84, 102)) : 0;
  const bGp = guard ? Math.max(pulse(f, 32, 35, 46), pulse(f, 48, 51, 60) * 0.65, pulse(f, 66, 69, 84)) : 0;

  // Defender doubles FORWARD (+22° fold!) from the deep liver body shot at F34 -> then snaps backward (-30°) on F68 Cross!
  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 26 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (6.8 * h1 + 2.0 * h2 + 6.5 * h3) * bLeg : 4.2 * bGp * bLeg);
  const bLean = clean ? (22 * h1 - 12 * h2 - 30 * h3) : evade ? -16 * bEv : -12 * bGp;
  const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 - 14 * h2 - 28 * h3) : 0 });
  if (clean && h3 > 0.25) snapHead(b, d * 3.6 * h3, -2.2 * h3);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[35, 46, bf0 + d * 3, 3.4], [69, 86, bf0 + d * 25, 4.8], [92, 108, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[37, 48, bf1 + d * 3, 3.4], [71, 88, bf1 + d * 25, 4.6], [94, 110, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 32, bf0 + d * 26, 4.2], [84, 102, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 34, bf1 + d * 26, 4.2], [86, 104, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[33, 44, bf0 + d * 4, 3.4], [67, 78, bf0 + d * 10, 3.6], [88, 102, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[35, 46, bf1 + d * 4, 3.4], [69, 80, bf1 + d * 10, 3.6], [90, 104, bf1, 3.6]], f, R), R);
  }
  if (clean && h1 > 0.16 && h3 < 0.1) {
    // Defender clutches ribs/gut folded over from liver shot!
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3.0, -10.0), h1), plus(b.shoulders[0], d * 5.0, 14.0), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5.0, -11.0), h1), plus(b.shoulders[1], -d * 3.0, 14.0), R);
  } else if (clean && Math.max(h2, h3) > 0.14) flailDefArms(b, b0, Math.max(h2 * 0.6, h3), R);
  else if (guard && bGp > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.hip, -d * 6.0, -14.0), plus(b.shoulders[0], d * 5.0, 14.0), plus(b.head, -d * 11.0, 2.0), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
  } else idleDefGuard(b, b0, R);
  b.hurt = clean && f >= 34 && f <= 96 ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : 0;

  const stepBack = ease(phase(f, 86, 104));
  // Staggered grounded footwork: advance done by F12 (100% FLAT on F14!), planted through F85, retreat rear-first [86,94] (100% FLAT on F100!)
  const aPosX = syncedStepX(a0.hip[0], [
    [3, 12, a0.hip[0] + d * pocketX],
    [86, 104, a0.hip[0]],
  ], f, R);
  const liverCrouch = pulse(f, 15, 31, 44);
  const crossDrive = pulse(f, 61, 68, 82);
  // Deep low athletic level-change crouch (+12px hip drop!) during F24..34 liver hook -> upright laser cross (+3° lean) on F68!
  const aLean = 8 * liverCrouch + 3 * crossDrive;
  const aSink = (11.8 * liverCrouch + 2.0 * crossDrive) * aLeg * (1 - stepBack);
  const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -7 * liverCrouch - 4 * crossDrive });
  clearPunchFace(a, d, Math.max(liverCrouch, crossDrive), plus);

  applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [[3, 9, af0 + d * pocketX, 2.9], [95, 104, af0, 2.9]], f, R), R);
  applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [[6, 12, af1 + d * pocketX, 2.9], [86, 94, af1, 2.9]], f, R), R);

  const ag = guardArmsFor(a, plus);
  // LOW BODY/LIVER target on F34 -> arm stays 100% BELOW Conor's roaring mouth & beard (0px face occlusion + unmistakable low-crouch body silhouette on Hero Panel 5!)
  const hitBody = clean ? plus(b.hip, -d * 2.5, -7.5) : evade ? plus(a.shoulders[0], d * 24.0, 11.0) : plus(b.hip, -d * 8.0, -7.5);
  const hitHead = clean ? [b.head[0] - d * 2.0, b.head[1] + 5.5] : evade ? plus(a.shoulders[0], d * 28.0, -1.0) : plus(b.head, -d * 9.0, 5.0);

  // Near arm (j=0): Deep Low-Crouch Bolo Liver Body Hook (F34, 3F whip!) -> Tucks cleanly at F44..56 -> Clear-Face Laser Cross (F68, 3F whip!)
  const tuckMid = pulse(f, 44, 50, 58);
  if (f >= 14 && f <= 44) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 6.5, 19.0), hitBody, f, 14, 31, 34, 37, 44, R, d * 4.5, 6.5);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 7.0, 20.0), f, 14, 31, 37, 44, R);
    applySigPunch(a, a0, 0, w0.pt, p0, { drive: w0.drive, gloveLen: clean && f === 34 ? 1.38 : 1.0, gloveWid: clean && f === 34 ? 1.20 : 1.0 }, R);
  } else if (f >= 57 && f <= 86) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 11.0, 4.5), hitHead, f, 57, 65, 68, 73, 86, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 4.2, 14.0), f, 57, 65, 73, 86, R);
    applySigPunch(a, a0, 0, w0.pt, p0, { drive: w0.drive, gloveLen: clean && (f === 68 || f === 69) ? 1.44 : 1.0, gloveWid: clean && (f === 68 || f === 69) ? 1.24 : 1.0, stretch: clean && f === 68 ? 0.16 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, tuckMid), mix(ag.g0P, ag.tuck0P, tuckMid), R);
  }

  // Lead 74" arm (j=1): Crisp fencing hand-trap touch at F50, tight cheek guard during Cross F68!
  if (f >= 42 && f <= 58) {
    const trapTarget = clean ? [b.head[0] - d * 4.5, b.head[1] + 5.0] : evade ? plus(a.shoulders[1], d * 26.0, -1.0) : plus(b.head, -d * 9.0, 4.5);
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 10.0, 4.0), trapTarget, f, 42, 46, 50, 52, 58, R);
    const p1 = strikePole(ag.g1P, plus(a.shoulders[1], d * 8.0, 12.0), f, 42, 46, 52, 58, R);
    applySigPunch(a, a0, 1, w1.pt, p1, { drive: w1.drive }, R);
  } else if (f >= 60 && f <= 80) {
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5.0, 6.5), pulse(f, 60, 68, 80)), ag.g1P, R);
  } else {
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit (F14..60) -> Col 5 V-brow Roar ONLY on F30..37 & F64..73 (18F = 15.3%) -> Col 0!
  if ((f >= 30 && f <= 37) || (f >= 64 && f <= 73)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 63) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  let aOut = a, bOut = b;
  if (f >= 96) {
    const bt = ease(phase(f, 96, 117));
    aOut = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    bOut = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(aOut, a0, 0, true, 18); ensureShortsSafe(aOut, a0, 1, true, 18);
  }
  enforcePairElbows(aOut, a0, bOut, b0, R, false);

  const point = (f >= 42 && f <= 57) ? aOut.fists[1].slice() : aOut.fists[0].slice();
  let trail = [];
  if (f >= 31 && f <= 36) {
    trail = [[point[0] - d * 16, point[1] + 14], [point[0] - d * 10, point[1] + 9], [point[0] - d * 4, point[1] + 4], point.slice()];
  } else if (f >= 65 && f <= 70) {
    trail = [[point[0] - d * 22, point[1] + 2], [point[0] - d * 14, point[1] + 1], [point[0] - d * 6, point[1]], point.slice()];
  }
  const impactFrame = clean && (f === 34 || f === 35 || f === 68 || f === 69)
    ? { phase: (f === 35 || f === 69) ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: f < 50 ? -0.28 : -0.08 } : null;
  const defenderFlash = clean ? ((f === 34 || f === 68) ? 0.48 : (f === 35 || f === 69) ? 0.24 : f === 50 ? 0.34 : 0) : 0;
  const hitstopJitter = clean && ((f >= 68 && f <= 73) || f === 34) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 34 || f === 68) ? { sx: 0.85, sy: 1.15 } : null;
  return {
    poses: [aOut, bOut], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CM5. sig-mcgregor-billionaire-left-ko (148F · feint@24, straight@54 -> KO ①!)
//      Iconic 2-Step BILLIONAIRE STRUT (Vince/Conor rubber-arm swagger walk, calm expression 0!)
//      -> 0.1s Snap to Sniper Chamber -> Lightning Dart-In Celtic Cross -> Official KO ① (Broken Spring Supine)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMcgregorBillionaireLeftKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open Make-Weight lunge distance (~54px hip gap -> long full-extension southpaw left bomb across open air!)
  const dartDist = Math.max(8, Math.round(baseGap - 54 * aLeg));
  const strut1 = Math.round(dartDist * 0.36);
  const strut2 = Math.round(dartDist * 0.68);

  function buildPreKo(fr) {
    const h1 = clean ? (fr < 54 ? 0 : 1.0) : 0;
    const bFly = clean ? whipEase(phase(fr, 55, 66)) * 8 : 0;
    const bEv = evade ? phase(fr, 42, 52) * (1 - ease(phase(fr, 84, 102))) : 0;
    const bGp = guard ? pulse(fr, 52, 55, 68) : 0;

    const bX = b0.hip[0] + d * (clean ? bFly : evade ? 26 * bEv : 10 * bGp);
    const bY = b0.hip[1] + (clean ? 5.2 * h1 * bLeg : 4.2 * bGp * bLeg);
    const bLean = clean ? -28 * h1 : evade ? -16 * bEv : -12 * bGp;
    const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -28 * h1 : 0 });
    if (clean && h1 > 0.3 && fr > 54) snapHead(b, d * 4.4 * h1, -3.0 * h1);

    const bSegs0 = clean
      ? [[55, 65, bf0 + d * 8, 4.0]]
      : evade
        ? [[42, 52, bf0 + d * 26, 4.2], [84, 100, bf0, 4.0]]
        : [[53, 64, bf0 + d * 10, 3.6], [76, 94, bf0, 3.6]];
    const bSegs1 = clean
      ? [[56, 66, bf1 + d * 8, 3.8]]
      : evade
        ? [[44, 54, bf1 + d * 26, 4.2], [86, 102, bf1, 4.0]]
        : [[55, 66, bf1 + d * 10, 3.6], [78, 96, bf1, 3.6]];
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSegs0, fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, fr, R), R);

    if (clean && fr >= 54) flailDefArms(b, b0, 1.0, R);
    else if (guard && bGp > 0.04) {
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 1.5), plus(b.shoulders[0], d * 5.0, 12.0), plus(b.head, -d * 11.0, 2.0), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
    } else idleDefGuard(b, b0, R);

    // Attacker (Conor): Grounded Alternating-Foot 2-Step Billionaire Strut (F4..34) -> Deep +22° Forward-Lunging SOUTHPAW LEFT (j=1 Tattooed Arm!) Overhand KO!
    // Alternating steps guarantee REAR FOOT j=1 IS 100% PLANTED FLAT ON MAT at F12, F20, F26, F36, F46 (coil!), F54 (KO!), & F82!
    const aHipSegs = [
      [4, 19, a0.hip[0] + d * strut1],
      [20, 34, a0.hip[0] + d * strut2],
      [39, 53, a0.hip[0] + d * dartDist],
      ...(!clean ? [[74, 92, a0.hip[0]]] : []),
    ];
    const aPosX = syncedStepX(a0.hip[0], aHipSegs, fr, R);

    const strutMask = phase(fr, 3, 8) * (1 - phase(fr, 33, 39));
    const strutPhase = phase(fr, 4, 34);
    const strutSwing = Math.sin(strutPhase * Math.PI * 2);
    const strutBounce = Math.abs(Math.sin(strutPhase * Math.PI * 2));
    const crossDrive = pulse(fr, 46, 54, 68);

    // Heavy grounded swagger (+0.9px drop) -> Deep +22° forward-lunging SOUTHPAW LEFT OVERHAND (opposite diagonal to CM0 leaning-back -10° sniper!)
    const aLean = (-7.0 + 3.5 * strutBounce) * strutMask + 22 * crossDrive;
    const aSink = (0.9 * strutBounce * strutMask + 6.8 * crossDrive) * aLeg;
    const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -5 * strutMask + 2 * crossDrive });
    if (strutMask > 0.05) a.ribExpansion = 0.55 * strutMask;

    // Alternating realistic MMA walk: Front foot advances first while rear stays 100% PLANTED FLAT -> Rear closes cleanly!
    // Check: F12 (j1 FLAT), F20 (both FLAT), F26 (j1 FLAT), F36 (both FLAT), F46 COIL (j1 100% PLANTED FLAT!), F54 KO (both FLAT)!
    const aSegs0 = [
      [4, 11, af0 + d * strut1, 2.9],
      [20, 27, af0 + d * strut2, 2.9],
      [39, 46, af0 + d * dartDist, 2.9],
      ...(!clean ? [[83, 92, af0, 2.9]] : []),
    ];
    const aSegs1 = [
      [13, 19, af1 + d * strut1, 2.9],
      [28, 34, af1 + d * strut2, 2.9],
      [47, 53, af1 + d * dartDist, 2.9],
      ...(!clean ? [[74, 82, af1, 2.9]] : []),
    ];
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, aSegs0, fr, R), R);
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, aSegs1, fr, R), R);

    const ag = guardArmsFor(a, plus);
    if (fr >= 3 && fr <= 39) {
      // ICONIC BILLIONAIRE STRUT RUBBER-ARM ALTERNATING WIDE LOW SWINGS!
      const w0Strut = plus(a.shoulders[0], d * (-15.5 * strutSwing - 2.0), 18.0 - 2.5 * Math.abs(strutSwing));
      const p0Strut = plus(a.shoulders[0], d * (-8.0 * strutSwing - 4.0), 17.5);
      const w1Strut = plus(a.shoulders[1], d * (16.5 * strutSwing + 2.0), 17.5 - 2.5 * Math.abs(strutSwing));
      const p1Strut = plus(a.shoulders[1], d * (6.0 * strutSwing - 3.0), 17.0);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, w0Strut, strutMask), mix(ag.g0P, p0Strut, strutMask), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, w1Strut, strutMask), mix(ag.g1P, p1Strut, strutMask), R);
    } else if (fr >= 40 && fr <= 72) {
      // SOUTHPAW LEFT-HAND OVERHAND BOMB (j=1 TATTOOED ARM! Renders BEHIND head -> 0.0px arm-over-face occlusion even at +22° deep dive!)
      // Near right arm (j=0) pulls cleanly LOW-BACK to hip/ribs as explosive counterweight!
      const hitLeftOver = clean ? [b.head[0] - d * 1.5, b.head[1] + 1.5] : guard ? [b.head[0] - d * 9.0, b.head[1] + 2.0] : [a.head[0] + d * 32.0, a.head[1] + 1.0];
      // Hold coil until F51 -> explosive 3F southpaw left overhand whip (F51..54)!
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], -d * 9.5, 2.0), hitLeftOver, fr, 40, 51, 54, 60, 72, R, d * 2.5, -11.0);
      const p1 = strikePole(ag.g1P, plus(a.shoulders[1], -d * 3.0, 12.0), fr, 40, 51, 60, 72, R);
      applySigPunch(a, a0, 1, w1.pt, p1, {
        drive: w1.drive,
        gloveLen: clean && (fr === 54 || fr === 55) ? 1.44 : 1.0,
        gloveWid: clean && (fr === 54 || fr === 55) ? 1.24 : 1.0,
        stretch: clean && fr === 54 ? 0.16 : 0,
      }, R);
      const cw = pulse(fr, 42, 54, 68);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.hip, -d * 9.0, -5.0), cw), mix(ag.g0P, plus(a.shoulders[0], -d * 10.0, 14.0), cw), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Anti-Manic Expressions: Billionaire Strut = CALM focus (Col 0, ZERO manic grin!), Sniper coil = Col 7 Grit, Climax = Col 5 Roar (14F = 9.5%)!
    a.hurt = 0;
    a.expression = (fr >= 40 && fr <= 66) ? 'fierce' : 0;
    a.roar = (fr >= 49 && fr <= 62) ? 1 : 0;
    b.hurt = clean && fr >= 54 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 0;
    b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (!clean || f <= 66) {
    ({ a, b } = buildPreKo(f));
    if (!clean && f >= 96) {
      const bt = ease(phase(f, 96, 118));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    }
  } else {
    // Official KO ① (KO_01_BROKEN_SPRING_SUPINE): Continuous collapse F66..102 -> Settled motionless F102..147!
    const preEnd = buildPreKo(66);
    b = buildKoCollapsePose(b0, preEnd.b, f, 66, 102, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.hurt = 1;
    b.expression = f >= 74 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 102;
    b.koBouncing = f >= 68 && f < 102;

    // Staggered KO walk-back: rear foot finishes [72,80] (100% FLAT on F82!), front foot [81,92]!
    const walkT = ease(phase(f, 72, 92));
    const ax = syncedStepX(a0.hip[0] + d * dartDist, [[72, 92, a0.hip[0] + d * 4]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], 6 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0 + d * dartDist, [[81, 92, af0 + d * 4, 2.9]], f, R), R);
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1 + d * dartDist, [[72, 80, af1 + d * 4, 2.9]], f, R), R);
    const ag = guardArmsFor(a, plus);
    const vic0 = plus(a.shoulders[0], -d * 2.0, 12.5);
    const vic1 = plus(a.shoulders[1], d * 14.0, 8.5);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, vic0, walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, vic1, walkT), ag.g1P, R);
    if (f < 72) {
      a = blendToIdle(preEnd.a, a, phase(f, 66, 72));
    }
    a.hurt = 0;
    a.expression = 0;
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = a.fists[1].slice();
  const trail = (f >= 51 && f <= 56)
    ? [f - 3, f - 2, f - 1, f].map((tf) => buildPreKo(Math.max(40, tf)).a.fists[1].slice())
    : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f === 55 ? 1 : 0, ink: '#062815', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: 0.36 } : null;
  const defenderFlash = clean ? (f === 54 ? 0.48 : f === 55 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && (f >= 54 && f <= 59) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && f === 54 ? { sx: 0.85, sy: 1.15 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ecfdf5', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleMcgregorSignatures(data, looks, skill, f, beat, response, R) {
  const id = typeof skill === 'string' ? skill : skill?.id;
  if (id === 'sig-mcgregor-ufc194-13sec-ko')        return sigMcgregorUfc19413secKo(data, looks, f, beat, response, R);
  if (id === 'sig-mcgregor-ufc205-alvarez-4piece')  return sigMcgregorUfc205Alvarez4piece(data, looks, f, beat, response, R);
  if (id === 'sig-mcgregor-ufc246-shoulder-headkick') return sigMcgregorUfc246ShoulderHeadkick(data, looks, f, beat, response, R);
  if (id === 'sig-mcgregor-teep-spinning-backkick') return sigMcgregorTeepSpinningBackkick(data, looks, f, beat, response, R);
  if (id === 'sig-mcgregor-bolo-uppercut-left')     return sigMcgregorBoloUppercutLeft(data, looks, f, beat, response, R);
  if (id === 'sig-mcgregor-billionaire-left-ko')    return sigMcgregorBillionaireLeftKo(data, looks, f, beat, response, R);
  return null;
}
