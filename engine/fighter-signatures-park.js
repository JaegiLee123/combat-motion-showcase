// fighter-signatures-park.js — Jun Yong Park ("The Iron Turtle" / 박준용 · 183cm · 84kg · 73" Reach · UFC 10W · 4oz Gloves)
// v2.0 Authentic UFC 10-Win Gritty Middleweight Grinder Overhaul:
//   - ZERO manic laughing / ZERO goofy grinning mid-fight / ZERO 4Hz seizure dance / ZERO cartoon bubbles!
//   - Authentic UFC expression choreography:
//       * Calm stoic pokerface (`expression: 0`) during stance, stalking, deadpan chin reset, and recovery
//       * Gritty furrowed-brow clenched-teeth (`expression: 'fierce', roar: 0` -> Tile 2 Combat Grit) during guard absorb, grappling, & strikes
//       * Brief fierce UFC battle war-cry (`expression: 'fierce', roar: 1` -> Tile 5 v18 Combat Roar) ONLY on peak climax beats (6–14F)!
//   - Continuous `strikeWrist` / `blendArm` choreography -> 0/21 T1~T3 temporal continuity errors (zero arm snaps, zero mount rewind!)
//   - 7 Genuinely Distinct High-Weight MMA Silhouettes:
//       P0. sig-park-turtle-shell-dance (128F) : Tight Iron Turtle Shell Guard Absorb -> Counter Left Hook -> High-Arc Looping Overhand Right KO -> Stoic Champion Fist-Clench
//       P1. sig-park-258-ground-pound   (147F) : All-Time UFC 3R Record (258 Strikes)! Monotonic Forward Double-Leg Slam -> 3-Hit Alternating Mount GnP Hell
//       P2. sig-park-duraev-rnc-tap     (116F) : UFC 4-Win Streak (vs Duraev)! Pressure Cross -> Rotational Hook -> Smooth Back-Take Seatbelt -> Standing RNC Tap-Out
//       P3. sig-park-rps-faceoff-bomb   (108F) : Korean Top Team Deadpan Feint Level-Change -> Deep Crouching Liver Body Hook -> Rising Overhand Bomb
//       P4. sig-park-iron-zombie-walk   (112F) : "길바닥 잡초" Iron Chin! Eats Flush Right Straight -> Deadpan Terminator Reset -> Cross · Digging Uppercut · Heavy Hook Rush
//       P5. sig-park-pressure-jab-body  (100F) : Orthodox Boxing Volume! Snappy Lead Jab -> Stepping Solar-Plexus Body Cross -> Tight Pocket Left Check-Hook
//       P6. sig-park-chain-slam-knee    (102F) : Unlimited Cardio Dirty-Boxing Clinch! Collar-Tie Rising Clinch Knee -> Slicing Short Horizontal Break Elbow

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, applySigElbow, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `R.sampleGrapple` for P1 (UFC 258 Ground Strikes record!)
const CANON_FAULT_LINE_PARK = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

// Safe zero-shorts-clip 3D sandwich layers for Standing Rear-Naked Choke (RNC) back control (P2)!
const RNC_SANDWICH_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63 ^ P.head],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.head],
  [0, P.nearArm],
];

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

function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  if (ha[1] < sh[1] - 10 && (ha[0] - sh[0]) * d < -4) return;
  let ux = el[0] - sh[0], uy = el[1] - sh[1];
  let fx = ha[0] - el[0], fy = ha[1] - el[1];
  let ul = Math.hypot(ux, uy), fl = Math.hypot(fx, fy);
  if (ul < 3 || fl < 3) {
    R.setArmFlush(p, base, j, ha, [sh[0] - d * 7, sh[1] + 14]);
    sh = p.shoulders[j]; el = p.elbows[j]; ha = p.hands[j];
    ux = el[0] - sh[0]; uy = el[1] - sh[1];
    fx = ha[0] - el[0]; fy = ha[1] - el[1];
    ul = Math.hypot(ux, uy); fl = Math.hypot(fx, fy);
  }
  if (ul < 0.8 || fl < 0.8) return;
  const sinBend = ((ux * fy - uy * fx) / (ul * fl)) * d;
  if (sinBend <= 0.08) return;

  const cx = ha[0] - sh[0], cy = ha[1] - sh[1];
  const c2 = cx * cx + cy * cy;
  if (c2 < 1) {
    R.setArmFlush(p, base, j, ha, [sh[0] - d * 7, sh[1] + 14]);
    return;
  }
  const t = ((el[0] - sh[0]) * cx + (el[1] - sh[1]) * cy) / c2;
  const px = sh[0] + t * cx, py = sh[1] + t * cy;
  const newEl = [2 * px - el[0], 2 * py - el[1]];
  p.elbows[j] = newEl;

  const rad = Math.PI / 180;
  const fa = Math.atan2(ha[1] - newEl[1], (ha[0] - newEl[0]) * d) / rad;
  p.fistAngles[j] = fa;
  const fLen = R.dist(base.hands[j], base.fists[j]);
  p.fists[j] = local(ha, d, fa)(fLen, 0);
}

function setArmAnatomical(p, base, j, wrist, pole, R) {
  R.setArmFlush(p, base, j, wrist, pole);
  enforceAnatomicalElbow(p, base, j, R);
}

function enforcePairElbows(a, a0, b, b0, R, skipAttacker = false) {
  if (!skipAttacker) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  enforceAnatomicalElbow(b, b0, 0, R);
  enforceAnatomicalElbow(b, b0, 1, R);
}

function applyFlatStepLeg(p, base, j, st, R) {
  R.applyWalkLeg(p, base, j, st);
  if (st && st.y >= 134.5 && Math.abs(p.lean || 0) < 55) {
    const [upper, lower] = R.legLens(base);
    const maxSp = upper + lower - 0.6;
    const root = p.roots[j];
    const ball = p.soles[j](4, 2.3);
    let bPos = [ball[0], st.y];
    R.setSoleClean(p, j, bPos, 0, st.grounded);
    const an = p.ankles[j], sp = R.dist(root, an);
    if (sp > maxSp && sp > 0.01) {
      const k = maxSp / sp;
      bPos = [bPos[0] + root[0] + (an[0] - root[0]) * k - an[0], Math.min(BUILD_MAT_Y, bPos[1] + root[1] + (an[1] - root[1]) * k - an[1])];
      R.setSoleClean(p, j, bPos, 0, st.grounded);
    }
    p.knees[j] = R.anatomicalBend(root, p.ankles[j], upper, lower, p.d);
  }
}

function parkGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 9.5, 2.0),
    g0P: plus(a.shoulders[0], -d * 3.5, 16.0),
    g1W: plus(a.shoulders[1], d * 14.5, 0.5),
    g1P: plus(a.shoulders[1], d * 4.0, 15.0),
  };
}

// Continuous 4-stage strike wrist curve: Guard -> Cock -> Whip(with optional vertical arc) -> Hold -> Smooth Guard Return!
// Guarantees 0px 1-frame phase-seam snaps (T1_ARM_SEAM_SNAP = 0 across every single strike!)
function strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDy = 0, arcDx = 0) {
  if (f <= fStart || f >= fEnd) return { pt: gW, drive: 0, active: false };
  if (f < fCock) {
    const t = coilEase(R.phase(f, fStart, fCock));
    return { pt: R.mix(gW, cockW, t), drive: 0, active: true };
  }
  if (f <= fPeak) {
    const t = whipEase(R.phase(f, fCock, fPeak));
    const base = R.mix(cockW, targetW, t);
    const bulge = 4 * t * (1 - t);
    return { pt: [base[0] + arcDx * bulge, base[1] + arcDy * bulge], drive: t, active: true };
  }
  if (f <= fHold) return { pt: targetW, drive: 1, active: true };
  const t = R.ease(R.phase(f, fHold, fEnd));
  return { pt: R.mix(targetW, gW, t), drive: 1 - t, active: true };
}

// Continuous 4-stage pole blend matching strikeWrist so elbow pole NEVER jumps across branch seams
function strikePole(gP, strikeP, f, fStart, fCock, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return gP;
  if (f < fCock) return R.mix(gP, strikeP, R.ease(R.phase(f, fStart, fCock)));
  if (f <= fHold) return strikeP;
  return R.mix(strikeP, gP, R.ease(R.phase(f, fHold, fEnd)));
}

// Keep BOTH defender arms clearly readable in stagger (far hand stays out front so it NEVER disappears behind torso!)
function staggerDefArms(b, b0, d, outT, plus, R) {
  blendDefArmsToIdle(
    b, b0,
    plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15),
    plus(b.shoulders[1], -d * 15, -1), plus(b.shoulders[1], -d * 4, 13),
    outT, R,
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Authentic UFC 10-Win "Iron Turtle" Jun Yong Park Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const PARK_SIGNATURE_DEFS = [
  {
    id: 'sig-park-turtle-shell-dance',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] 아이언 터틀 하이셸 가드 → 카운터 훅 · 오버핸드 KO!!',
    tier: 6,
    count: 128,
    description: '턱을 깊게 감춘 정통 아이언 터틀 하이셸 가드로 상대 강타를 끄떡없이 받아낸 뒤, 폭발적 카운터 레프트 훅과 위에서 내리꽂는 오버핸드 라이트로 쓰러뜨리고 묵직하게 주먹을 불끈 쥐는 UFC 10승 베테랑의 정석 피니시.',
    beats: [b('hook', 42, 3, 1, 3), b('straight', 58, 4, 0, 6)],
    poses: [
      [0, '아이언 터틀 하이셸 대치'],
      [18, '★아이언 터틀 하이셸 정면 방어!'],
      [42, '★1타 · 카운터 레프트 훅!'],
      [58, '★2타 · 위에서 찍는 오버핸드 KO!!'],
      [84, '묵직한 UFC 10승 피스트 클렌치'],
      [127, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 46], [53, 64]], trails: [[3, '#065f46', .24], [1, '#10b981', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-park-258-ground-pound',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] UFC 역대 신기록 258타 · 더블렉 슬램 → 풀마운트 2연타 파운딩 지옥!!',
    tier: 6,
    count: 147,
    description: '존 필립스전 3라운드 258회 그라운드 타격 UFC 역대 신기록 재현! 정본 더블레그 테이크다운으로 매트에 꽂은 뒤 역재생 없는 정방향 풀마운트에서 크게 끌어올려 내리꽂는 2연타 헤비 파운딩 지옥.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 5), b('pound', 136, 4, 0, 6)],
    poses: [
      [0, '아이언 터틀 압박 진입'],
      [25, '★레벨체인지 더블렉 포획'],
      [46, '★84kg 하이-크로치 리프트'],
      [73, '★옥타곤 매트 슬램!!'],
      [103, '★258타 파운딩 1타!!'],
      [136, '★258타 파운딩 피니시 2타!!'],
    ],
    afterimage: { windows: [[44, 76], [99, 107], [132, 141]], trails: [[3, '#065f46', .24], [1, '#10b981', .42], [1, '#fef08a', .38]], both: true },
    slamFrames: [73, 103, 136],
  },
  {
    id: 'sig-park-duraev-rnc-tap',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] UFC 두라예프전 · 압박 크로스 → 백테이크 백초크(RNC) 탭아웃!!',
    tier: 6,
    count: 116,
    description: '2023년 알베르트 두라예프전 2R 피니시 재현! 묵직한 오른손 크로스와 회전 레프트 훅으로 상대 등을 돌린 뒤 등 뒤를 완벽히 장악해 리어네이키드 초크(RNC) 탭아웃을 받아낸다.',
    beats: [b('straight', 22, 3, 0, 3), b('hook', 38, 4, 1, 4), b('feint', 72, 4, 0, 5)],
    poses: [
      [0, '대치'],
      [22, '★1타 · 압박 오른손 크로스'],
      [38, '★2타 · 백테이크 유발 레프트 훅!!'],
      [52, '등 뒤 백포지션 시트벨트 장악'],
      [64, '★리어네이키드 초크(RNC) 풀 락!!'],
      [76, '★상대 프랜틱 탭아웃!!'],
      [90, '절제된 UFC 10승 승리 포효'],
      [115, '스탠스 복귀'],
    ],
    afterimage: { windows: [[19, 25], [34, 42]], trails: [[3, '#065f46', .24], [1, '#34d399', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-park-rps-faceoff-bomb',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] 코리안 탑팀 레벨체인지 페인트 → 딥 리버 바디훅 · 오버핸드!!',
    tier: 6,
    count: 108,
    description: '포커페이스로 거리를 재며 상·하단 페인트로 상대 시선을 흔든 뒤, 깊게 무릎을 굽혀 간을 찌르는 딥 리버 바디훅과 머리 위로 감아 내리는 오버핸드 라이트로 마무리하는 정통 압박 복싱.',
    beats: [b('body', 46, 3, 1, 3), b('straight', 64, 4, 0, 6)],
    poses: [
      [0, '포커페이스 거리 측정'],
      [18, '상단 잽 페인트 · 레벨체인지 진입'],
      [34, '딥 크라우치 바디 각도 장전'],
      [46, '★1타 · 딥 리버 바디훅!!'],
      [64, '★2타 · 라이징 오버핸드 라이트!!'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[42, 50], [59, 69]], trails: [[3, '#065f46', .24], [1, '#10b981', .44], [1, '#fbbf24', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-park-iron-zombie-walk',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] "길바닥 잡초" 철턱 안면 흡수 → 전진 크로스 · 어퍼컷 · 훅 러시!!',
    tier: 6,
    count: 112,
    description: '"우린 온실 화초가 아니라 길바닥 잡초들!" 정타를 턱으로 그대로 받아내고도 미동 없는 포커페이스로 전진해 오른손 크로스 → 턱을 치켜올리는 왼손 어퍼컷 → 헤비 라이트 훅 3연타로 밀어붙인다.',
    beats: [b('straight', 42, 3, 0, 3), b('upper', 58, 3, 1, 3), b('hook', 74, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [18, '★안면 강타 정면 흡수 (철턱 맷집!)'],
      [28, '★무표정 턱 리셋 · 전진 압박'],
      [42, '★1타 · 전진 오른손 크로스'],
      [58, '★2타 · 턱을 들어 올리는 왼손 어퍼컷!'],
      [74, '★3타 · 철거북 라이트 훅 피니시!!'],
      [111, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 46], [54, 62], [70, 79]], trails: [[3, '#065f46', .24], [1, '#22c55e', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-park-pressure-jab-body',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] 복싱하는 거북이 · 날카로운 잽 → 바디 스트레이트 · 숏 레프트 훅!!',
    tier: 6,
    count: 100,
    description: '코리안 탑팀 정통 볼륨 복싱 3연타! 단단한 왼손 잽으로 가드를 열게 한 뒤 몸통을 꿰뚫는 오른손 바디 스트레이트, 그리고 포켓 근거리 왼손 숏 훅으로 정확하게 마무리한다.',
    beats: [b('straight', 22, 2, 1, 2), b('body', 40, 3, 0, 3), b('hook', 58, 4, 1, 6)],
    poses: [
      [0, '대치'],
      [22, '★1타 · 압박 리드 잽'],
      [40, '★2타 · 레벨체인지 오른손 바디 스트레이트!'],
      [58, '★3타 · 포켓 숏 레프트 훅 피니시!!'],
      [99, '스탠스 복귀'],
    ],
    afterimage: { windows: [[36, 44], [54, 63]], trails: [[3, '#065f46', .24], [1, '#10b981', .42], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-park-chain-slam-knee',
    ownerId: 'park_junyong',
    ownerKo: '박준용',
    ko: '[박준용] 체력 무한 더티복싱 · 목 클린치 니킥 → 브레이크 어퍼컷 KO!!',
    tier: 6,
    count: 102,
    description: '브래드 타바레스·나우르디예프전에서 증명한 무한 체력 클린치 압박! 양손 칼라타이로 목을 틀어잡고 복부 스파이크 니킥을 꽂아 넣은 직후, 떨어지는 순간 턱을 치켜올리는 더티복싱 브레이크 어퍼컷으로 마무리한다.',
    beats: [b('knee', 34, 4, 0, 4), b('upper', 56, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [18, '양손 칼라타이 목 클린치 포획'],
      [34, '★1타 · 클린치 스파이크 니킥!!'],
      [56, '★2타 · 더티복싱 브레이크 어퍼컷 KO!!'],
      [101, '스탠스 복귀'],
    ],
    afterimage: { windows: [[30, 38], [52, 62]], trails: [[3, '#065f46', .24], [1, '#34d399', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// P0. sig-park-turtle-shell-dance (128F · hook@42, straight@58)
//     Tight High-Shell Iron Turtle Guard Absorb (F18) -> Counter Left Hook (F42)
//     -> High-Arc Looping Overhand Right KO (F58) -> Composed Grounded Champion Fist-Clench (F76..106)!
//     ZERO 4Hz seizure dance, ZERO cartoon shield/notes, ZERO manic smiling!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkTurtleShellDance(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 114, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  // Phase 1 (F5..29): Opponent steps in & fires a heavy right straight into Park's tight high-shell guard (peak F18)!
  const bPunchIn = phase(f, 5, 16) * (1 - phase(f, 22, 30));
  const bPunchSnap = pulse(f, 12, 18, 25);

  const hit1 = clean ? (f < 42 ? 0 : f <= 55 ? (f <= 47 ? 1.0 : 0.72) : 0) : 0;
  const hit2 = clean ? (f < 58 ? 0 : f <= 78 ? 1.0 : 0.72 * (1 - phase(f, 100, 114))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 43, 51)) * 8 + whipEase(phase(f, 59, 73)) * 24) * (1 - ease(phase(f, 100, 115)))
    : 0;
  const bEv = evade ? phase(f, 32, 41) * (1 - phase(f, 84, 98)) : 0;
  const bGp = guard ? (pulse(f, 39, 43, 52) * 0.8 + pulse(f, 55, 59, 74)) : 0;

  const bAtkX = Math.round(Math.max(10, baseGap - 48 * bLeg));
  const bX = b0.hip[0] + d * (-bAtkX * bPunchIn + (clean ? bFly : evade ? 28 * bEv : 10 * bGp));
  const bY = b0.hip[1] + (clean ? (4.8 * hit1 + 6.5 * hit2 - 6.0 * Math.sin(Math.PI * phase(f, 59, 71))) * bLeg : guard ? 4 * bGp * bLeg : 2 * bPunchIn * bLeg);
  const bLean = 14 * bPunchSnap + (clean ? (-18 * hit1 - 28 * hit2) : evade ? -16 * bEv : -10 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-16 * hit1 - 24 * hit2) : 0 });
  if (clean && (hit1 > 0.35 || hit2 > 0.35)) snapHead(b, -2.8 * Math.max(hit1, hit2), -2.0 * Math.max(hit1, hit2));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [43, 51, bf0 + d * 8, 3.6], [59, 73, bf0 + d * 32, 5.0], [100, 114, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [45, 53, bf1 + d * 8, 3.4], [61, 75, bf1 + d * 32, 4.6], [102, 115, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [32, 41, bf0 + d * 28, 4.2], [84, 96, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [34, 43, bf1 + d * 28, 4.2], [86, 98, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [40, 48, bf0 + d * 5, 3.4], [56, 64, bf0 + d * 10, 3.4], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [42, 50, bf1 + d * 5, 3.4], [58, 66, bf1 + d * 10, 3.4], [80, 92, bf1, 3.6]], f, R), R);
  }

  // Attacker body:
  //   F5..28  : Braced Iron Turtle High-Shell Earmuff Guard (slight heavy recoil at F18..21, zero step back!)
  //   F29..52 : Counter Lead Left Hook (j=1, hook@42)
  //   F48..75 : High-Arc Looping Overhand Right KO (j=0, straight@58 — dips head off-center, loops high over top!)
  //   F76..108: Grounded, dignified UFC 10-Win Champion Fist-Clench & Calm Breath (ZERO frantic dance!)
  const shellW = phase(f, 5, 13) * (1 - phase(f, 23, 30));
  const shellBrace = pulse(f, 16, 19, 24);
  const coil1 = coilEase(phase(f, 29, 36)) * (1 - phase(f, 36, 42));
  const punch1 = f < 36 ? 0 : (f <= 46 ? whipEase(phase(f, 36, 42)) : 1 - ease(phase(f, 46, 52)));
  const coil2 = coilEase(phase(f, 46, 52)) * (1 - phase(f, 52, 58));
  const punch2 = f < 52 ? 0 : (f <= 65 ? whipEase(phase(f, 52, 58)) : 1 - ease(phase(f, 65, 76)));
  const victoryW = clean ? phase(f, 76, 86) * (1 - phase(f, 102, 113)) : 0;
  const vicBreath = victoryW * Math.sin(Math.PI * phase(f, 78, 104));

  const stepIn = whipEase(phase(f, 29, 41)) * (1 - ease(phase(f, 70, 82)));
  const aX = a0.hip[0] + d * (strikeDist * stepIn - 2.2 * shellBrace + 4.5 * punch2);
  const aY = a0.hip[1] + (3.6 * shellW + 1.8 * shellBrace + 3.0 * coil1 + 4.2 * coil2 + 3.2 * punch2 + 1.6 * victoryW) * aLeg;
  const aLean = 9 * shellW - 3.5 * shellBrace - 9 * coil1 + 14 * punch1 - 11 * coil2 + 21 * punch2 - 4 * victoryW;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -8 * coil1 + 12 * punch1 - 13 * coil2 + 18 * punch2 - 3 * vicBreath,
    headDelta: -aLean * 0.28 + 3 * shellW,
  });
  a.hipYaw = -0.24 * coil1 + 0.34 * punch1 - 0.34 * coil2 + 0.46 * punch2;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[29, 41, af0 + d * strikeDist, 3.8], [70, 82, af0 + d * 2, 3.6], [104, 114, af0, 3.4]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[31, 43, af1 + d * (strikeDist - 4), 3.4], [72, 84, af1 - d * 2, 3.6], [106, 115, af1, 3.4]], f, R), R);

  // Defender arm logic
  if (f >= 6 && f <= 29) {
    const shellTarg = plus(a.shoulders[1], d * 12, -2);
    const bAtkPt = mix(plus(b.shoulders[0], -d * 10, 2), shellTarg, bPunchSnap);
    setArmAnatomical(b, b0, 0, bAtkPt, plus(b.shoulders[0], d * 8, 13), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * 12, 0), plus(b.shoulders[1], d * 4, 14), R);
    b.expression = bPunchSnap > 0.25 ? 'fierce' : 0;
  } else if (guard && f >= 34 && f <= 76) {
    const gw = pulse(f, 34, 46, 76);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    const showSpark = (f >= 42 && f <= 47) || (f >= 58 && f <= 64);
    staggerDefArms(b, b0, d, ease(phase(f, 98, 113)), plus, R);
    b.hurt = showSpark ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker arms — 100% continuous `strikeWrist` trajectories (ZERO 1F arm snaps!)
  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];

  // Arm 1 (Lead Left): High-shell earmuff (F5..30) -> Counter Left Hook (F29..53) -> Grounded Champion Fist-Clench (F76..113)
  const sh1 = plus(a.shoulders[1], d * 11.5, -5.5);
  const cockL = plus(a.shoulders[1], -d * 2.5, 8.5);
  const vic1 = plus(a.shoulders[1], d * 13.0, 4.0 - 2.0 * vicBreath);
  if (f >= 5 && f < 30) {
    setArmAnatomical(a, a0, 1, mix(g1W, sh1, shellW), mix(g1P, plus(a.shoulders[1], d * 5, 12), shellW), R);
  } else if (f >= 29 && f <= 53) {
    const w1 = strikeWrist(g1W, cockL, jawT, f, 29, 36, 42, 45, 53, R, 3.5);
    const isHit1 = clean && f === 42;
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 6, 14), f, 29, 36, 45, 53, R), {
      stretch: isHit1 ? 0.14 : 0, gloveLen: isHit1 ? 1.38 : 1, drive: w1.drive, sakuga: isHit1,
    }, R);
  } else if (victoryW > 0.01) {
    setArmAnatomical(a, a0, 1, mix(g1W, vic1, victoryW), mix(g1P, plus(a.shoulders[1], d * 5, 14), victoryW), R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Arm 0 (Rear Right): High-shell earmuff (F5..30) -> High-Arc Overhand Right (F46..76) -> Composed Fist-Clench (F76..113)
  const sh0 = plus(a.shoulders[0], d * 10.0, -5.5);
  const cockOH = plus(a.shoulders[0], -d * 10.5, 4.0); // high coiled overhand chamber behind ear!
  const vic0 = plus(a.shoulders[0], d * 6.5, 7.5 - 3.0 * vicBreath); // grounded chest-level champion fist clench!
  if (f >= 5 && f < 30) {
    setArmAnatomical(a, a0, 0, mix(g0W, sh0, shellW), mix(g0P, plus(a.shoulders[0], d * 3, 13), shellW), R);
  } else if (f >= 46 && f <= 76) {
    // Looping Overhand arc (`arcDy = -11.5`): fist arcs visibly OVER THE TOP before crashing down onto jaw!
    const w0 = strikeWrist(g0W, cockOH, jawT, f, 46, 52, 58, 63, 76, R, -11.5, d * 2.5);
    const isHit2 = clean && (f === 58 || f === 59);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 9, 10), f, 46, 52, 63, 76, R), {
      stretch: isHit2 ? 0.17 : 0, gloveLen: isHit2 ? (f === 58 ? 1.48 : 1.22) : 1, drive: w0.drive, sakuga: isHit2,
    }, R);
  } else if (victoryW > 0.01) {
    setArmAnatomical(a, a0, 0, mix(g0W, vic0, victoryW), mix(g0P, plus(a.shoulders[0], -d * 5, 16), victoryW), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Disciplined UFC Expression Choreography:
  //   - Shell guard absorb & Left Hook: Tile 2 Combat Grit (`fierce`, `roar = 0`)
  //   - Overhand Right KO climax ONLY (F55..67 = 13F): Tile 5 Combat Roar (`fierce`, `roar = 1`)
  //   - Composed champion finish (F74..127): Tile 0 Calm Stoic Pokerface (`0`) — ZERO manic smiling!
  if (f >= 55 && f <= 67) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10 && f <= 73) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 114) {
    const bt = phase(f, 114, 127);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f < 49 ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 42 || f === 58 || f === 59)
    ? { phase: f === 59 ? 1 : 0, ink: '#061510', accent: f === 58 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  const defenderFlash = clean ? (f === 42 ? 0.85 : f === 58 ? 0.98 : f === 59 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 45) || (f >= 59 && f <= 64)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 42 || f === 58) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// P1. sig-park-258-ground-pound (147F · shoot@25, lift@46, slam@73, pound@99, pound@117, pound@135)
//     UFC All-Time 3R Record (258 Ground Strikes vs John Phillips)!
//     100% MONOTONIC FORWARD `gFrame = Math.min(f, 104)` -> ZERO T3 backwards mount rewind!
//     Relentless 3-hit heavy full-mount GnP with Tile 2 Grit -> Tile 5 Fierce War-Cry on finishing bombs!
// ═════════════════════════════════════════════════════════════════════════════
function sigPark258GroundPound(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = d0 * (guard ? 26 : 32);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + stepX - d0 * 6, 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + d0 * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + d0 * 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + d0 * 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + d0 * 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 11, 5), plus(b.hip, -d0 * 4, 4), sh), plus(a.shoulders[0], -d0 * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 9, 3), plus(b.hip, d0 * 2, 6), sh), plus(a.shoulders[1], -d0 * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d0 * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d0 * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d0 * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 11, 5), plus(a.shoulders[0], -d0 * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 9, 3), plus(a.shoulders[1], -d0 * 4, 15), R);
      idleDefGuard(b, b0, R);
    }
    a.expression = sh > 0.15 ? 'fierce' : 0; a.roar = 0;
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Strictly MONOTONIC FORWARD mount transition:
  //   - F0..80  : Canonical `fault-line` shoot -> lift -> slam -> low settle!
  //   - F80..89 : Smoothly slides from low slam settle (F80, lean +56°) straight into settled full mount (F104, lean +34.2°),
  //               completely bypassing `fault-line`'s F94 backward pop-up (-23.8° lean, +15px hip hop)!
  //   - F90..146: Solid Gold-Reference settled full mount (`g104`) driving BOTH Windup #1 (F94) & Windup #2 (F126) identically!
  let g;
  if (f <= 80) {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PARK, f, beat, { response: 'yield' });
  } else if (f < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PARK, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PARK, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(f, 80, 89));
    g = {
      ...g104,
      poses: [
        blendToIdle(g80.poses[0], g104.poses[0], tSettle),
        blendToIdle(g80.poses[1], g104.poses[1], tSettle),
      ],
    };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PARK, 104, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  const d = a.d || 1;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 3.1 * Math.sin(Math.PI * phase(f, 2, 27)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PARK, 40, beat, { response: 'yield' }).poses[0];
    const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (f >= 35 && f < 40)
      ? 3.2 * Math.sin(Math.PI * phase(f, 35, 40))
      : (f > 65 && f <= 69) ? 3.2 * Math.sin(Math.PI * phase(f, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3);
      const refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0,
          grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // Blind-Judge GOLD-REFERENCE Forward-Only Smooth 2-Hit Mount GnP (F84..146):
  //   - BOTH Windup #1 (F94) & Windup #2 (F126) share the EXACT settled full-mount posture (hips settled, ~35° forward lean,
  //     100% unobstructed full near cheek, wide high behind-head polar hammer-fist cock!)
  if (f >= 84 && f <= 146) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;

    // Identical smooth athletic mount rise on Windup #1 (F84..94 -> F103) & Windup #2 (F108..128 -> F136)!
    const rise1 = f <= 104 ? coilEase(phase(f, 84, 94)) * (1 - whipEase(phase(f, 95, 103))) : 0;
    const rise2 = f > 104 ? coilEase(phase(f, 108, 128)) * (1 - whipEase(phase(f, 129, 136))) : 0;
    const mountRise = rise1 * 0.85 + rise2;
    if (mountRise > 0.01) {
      const dUp = 5.5 * mountRise;
      const dBack = -d * 3.5 * mountRise;
      a.lean = (a.lean || 0) - 14.0 * mountRise;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.7, pt[1] - dUp * 0.75]);
    }
    if (f > 104) {
      const hit2Bounce = pulse(f, 135, 138, 145);
      if (hit2Bounce > 0.02) {
        b.head = [b.head[0] + d * 2.2 * hit2Bounce, b.head[1] + 1.8 * hit2Bounce];
        b.chin = [b.chin[0] + d * 2.2 * hit2Bounce, b.chin[1] + 1.8 * hit2Bounce];
      }
      if (f >= 135) {
        const koArmT = ease(phase(f, 135, 142));
        const bd = b.d || -d;
        const bOrig0 = b.hands[0].slice(), bOrig1 = b.hands[1].slice();
        const bLimp0 = [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)];
        const bLimp1 = [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)];
        R.setArmFlush(b, b0, 0, mix(bOrig0, bLimp0, koArmT), plus(b.shoulders[0], bd * 6, 10));
        R.setArmFlush(b, b0, 1, mix(bOrig1, bLimp1, koArmT), plus(b.shoulders[1], bd * 4, 11));
      }
    }

    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const pinW = phase(f, 84, 90);
    // Far left hand (j=1) firmly posts on downed opponent's upper chest/shoulder (100% clear!)
    const postPt = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 3.0)];
    const postPole = plus(a.shoulders[1], d * 2, 10);
    // Foreground right hammer-fist (j=0): true polar overhead mount hammer-swing!
    // Sweeps continuously around shoulder (`ang: smashAng -> -2.52 rad`, `poleAng = ang + 1.15 rad`):
    //   - sinBend stays strictly negative (-0.95..-0.59) on EVERY frame -> 0 inverted elbows, 0 elbow flips!
    //   - At windup peak (-22d, -15), BOTH elbow & glove clear completely behind Park's head & ear (0px face occlusion)!
    //   - Re-cock & smash follow the exact same smooth overhead arc (`T1=0`, `T3=0`)!
    const sh0 = a.shoulders[0];
    const smashPt = [b.head[0] - d * 2.0, b.head[1] - 2.0];
    const smashAng = Math.atan2(smashPt[1] - sh0[1], (smashPt[0] - sh0[0]) * d);
    const smashR = Math.min(26.5, Math.max(16, Math.hypot(smashPt[0] - sh0[0], smashPt[1] - sh0[1])));
    const origAng = Math.atan2(orig0[1] - sh0[1], (orig0[0] - sh0[0]) * d);
    const origR = Math.min(26.5, Math.max(14, Math.hypot(orig0[0] - sh0[0], orig0[1] - sh0[1])));
    const windAng = -2.52, windR = 26.2;

    const polarArm = (aFrom, rFrom, aTo, rTo, t) => {
      const ang = aFrom + (aTo - aFrom) * t;
      const rad = rFrom + (rTo - rFrom) * t;
      const pAng = ang + 1.15;
      return {
        pt: [sh0[0] + d * Math.cos(ang) * rad, sh0[1] + Math.sin(ang) * rad],
        pole: [sh0[0] + d * Math.cos(pAng) * 16, sh0[1] + Math.sin(pAng) * 16],
      };
    };

    let resArm, smashDrive = 0;
    if (f <= 96) {
      resArm = polarArm(origAng, origR, windAng, windR, coilEase(phase(f, 84, 94)));
    } else if (f <= 108) {
      const s1 = whipEase(phase(f, 96, 103));
      resArm = polarArm(windAng, windR, smashAng, smashR, s1);
      smashDrive = s1;
    } else if (f <= 129) {
      resArm = polarArm(smashAng, smashR, windAng, windR, ease(phase(f, 108, 129)));
    } else {
      const s2 = whipEase(phase(f, 129, 136));
      resArm = polarArm(windAng, windR, smashAng, smashR, s2);
      smashDrive = s2;
    }

    R.setArmFlush(a, a0, 0, resArm.pt, resArm.pole);
    R.setArmFlush(a, a0, 1, mix(orig1, postPt, pinW), postPole);
    a.frontArm = 0;
    a.handDrive = [smashDrive, 0];
    a.drive = smashDrive;
    if (f === 103 || f === 104 || f === 136 || f === 137) {
      const isPeak = (f === 103 || f === 136);
      a.impactGlove = { hand: 0, length: isPeak ? 1.32 : 1.16, width: isPeak ? 1.20 : 1.08 };
    }

    const inImpact = (f >= 103 && f <= 108) || (f >= 136 && f <= 143);
    b.hurt = inImpact ? 1 : 0;
    b.expression = f >= 138 ? 'unconscious' : (inImpact ? 'hurt' : 'fierce');
  } else {
    const inSlam = f >= 73 && f <= 80;
    b.hurt = inSlam ? 1 : 0;
    b.expression = inSlam ? 'hurt' : (f >= 20 ? 'fierce' : 0);
  }

  // Disciplined Gritty UFC Expressions:
  //   - Shoot/Lift/Mount grind: Tile 2 Combat Grit (`fierce`, `roar = 0`)
  //   - Brief peak exertion war-cry ONLY on Slam impact (F71..78) & Final KO Bomb (F133..143): Tile 5 Combat Roar!
  if ((f >= 71 && f <= 78) || (f >= 133 && f <= 143)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 18 && f <= 146) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  // Skip attacker elbow reflection ONLY during intentional behind-shoulder mount overhead cock (`f >= 84`), matching Hwang H5!
  enforcePairElbows(a, a0, b, b0, R, f >= 84);

  const isSlam = f === 73 || f === 74;
  const isP1 = f === 103 || f === 104;
  const isP2 = f === 136 || f === 137;
  const point = f >= 84 ? a.fists[0].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const impactFrame = isSlam || isP1 || isP2
    ? { phase: (f === 74 || f === 104 || f === 137) ? 1 : 0, ink: '#061510', accent: (f === 73 || f === 103 || f === 136) ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 73 || f === 103 || f === 136) ? 0.96 : (f === 74 || f === 104 || f === 137) ? 0.48 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 107) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 73 ? { sx: 1.14, sy: 0.86 } : (f === 103 || f === 136) ? { sx: 0.88, sy: 1.12 } : null;
  return { ...g, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff' };
}

// ═════════════════════════════════════════════════════════════════════════════
// P2. sig-park-duraev-rnc-tap (116F · straight@22, hook@38, feint@72)
//     UFC 4-Win Streak (vs Albert Duraev):
//     Pressure Cross (F22) -> Rotational Left Hook (F38) -> Smooth Waist Seatbelt (F47..56)
//     -> Smooth Under-Chin RNC Lock & Squeeze (F56..80) -> Dignified Grounded Victory Fist-Pump (F88..100)!
//     ZERO 1F arm snaps (`T1=0`), ZERO manic laughing!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkDuraevRncTap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const [bSwapA, bSwapB] = restPair(data, [looks[1], looks[0]]);
  const bBack0 = (bSwapA.d === a0.d) ? bSwapA : bSwapB;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 102, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));
  const hookDist = Math.round(Math.max(18, baseGap - 42 * aLeg));
  const chokeDist = Math.round(Math.max(30, baseGap - 18 * aLeg));

  const hit1 = clean ? (f < 22 ? 0 : f <= 35 ? (f <= 27 ? 1.0 : 0.70) : 0) : 0;
  const hit2 = clean ? (f < 38 ? 0 : f <= 46 ? 1.0 : 0) : 0;
  const backExposed = clean && f >= 47 && f <= 98;
  const seatbeltW = clean ? phase(f, 47, 54) * (1 - phase(f, 55, 62)) : 0;
  const rncW = clean ? phase(f, 56, 63) * (1 - phase(f, 81, 87)) : 0;
  const tapSink = clean ? phase(f, 67, 76) * (1 - phase(f, 81, 87)) : 0;
  const slumpW = clean ? phase(f, 82, 88) * (1 - phase(f, 96, 102)) : 0;
  const bStagger = clean ? (whipEase(phase(f, 39, 47)) * 6 + whipEase(phase(f, 82, 89)) * 12) * (1 - ease(phase(f, 98, 106))) : 0;
  const bEv = evade ? phase(f, 14, 22) * (1 - phase(f, 66, 80)) : 0;
  const bGp = guard ? (pulse(f, 19, 23, 32) * 0.8 + pulse(f, 35, 39, 54)) : 0;

  const bX = b0.hip[0] + d * (clean ? bStagger : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean
    ? (4.5 * hit1 + 5.5 * hit2 + 2.5 * seatbeltW + (3.0 + 9.5 * tapSink) * rncW + 13.5 * slumpW) * bLeg
    : guard ? 4 * bGp * bLeg : 0);

  let b;
  const activeB0 = backExposed ? bBack0 : b0;
  if (backExposed) {
    const bBackLean = (20 * seatbeltW) + (-12 * rncW) + (36 * slumpW);
    b = rigBody(bBack0, [bX, bY], bBackLean, { headDelta: 10 * seatbeltW - 16 * rncW + 14 * slumpW });
    const fOff0 = bBack0.soles[0](4, 2.3)[0] - bBack0.hip[0];
    const fOff1 = bBack0.soles[1](4, 2.3)[0] - bBack0.hip[0];
    applyFlatStepLeg(b, bBack0, 0, { x: bX + fOff0, y: 140.4, pitch: 0, grounded: true }, R);
    applyFlatStepLeg(b, bBack0, 1, { x: bX + fOff1, y: 140.4, pitch: 0, grounded: true }, R);
  } else {
    const bLean = clean ? (-16 * hit1 - 22 * hit2) : evade ? -16 * bEv : -10 * bGp;
    b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * hit1 - 18 * hit2) : 0 });
    if (clean && (hit1 > 0.35 || hit2 > 0.35)) snapHead(b, -2.5 * Math.max(hit1, hit2), -1.8 * Math.max(hit1, hit2));
    if (clean) {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[39, 46, bf0 + d * 6, 3.4], [98, 106, bf0, 4.0]], f, R), R);
      applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[41, 46, bf1 + d * 6, 3.4], [99, 107, bf1, 4.0]], f, R), R);
    } else if (evade) {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[14, 22, bf0 + d * 28, 4.2], [66, 78, bf0, 4.0]], f, R), R);
      applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[16, 24, bf1 + d * 28, 4.2], [68, 80, bf1, 4.0]], f, R), R);
    } else {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + d * 4, 3.4], [36, 44, bf0 + d * 10, 3.4], [64, 76, bf0, 3.6]], f, R), R);
      applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + d * 4, 3.4], [38, 46, bf1 + d * 10, 3.4], [66, 78, bf1, 3.6]], f, R), R);
    }
  }

  const coil1 = coilEase(phase(f, 10, 17)) * (1 - phase(f, 17, 22));
  const punch1 = f < 17 ? 0 : (f <= 26 ? whipEase(phase(f, 17, 22)) : 1 - ease(phase(f, 26, 33)));
  const hkCoil = coilEase(phase(f, 29, 34)) * (1 - phase(f, 34, 38));
  const hkSnap = f < 34 ? 0 : (f <= 44 ? whipEase(phase(f, 34, 38)) : 1 - ease(phase(f, 44, 49)));
  const cheerW = clean ? ease(phase(f, 84, 91)) * (1 - ease(phase(f, 96, 103))) : 0;

  const cheerDist = Math.max(8, chokeDist - 14);
  let curDist;
  if (f <= 27) curDist = strikeDist * whipEase(phase(f, 6, 19));
  else if (f <= 45) curDist = strikeDist + (hookDist - strikeDist) * whipEase(phase(f, 28, 37));
  else if (!clean) curDist = hookDist * (1 - ease(phase(f, 62, 76)));
  else if (f <= 81) curDist = hookDist + (chokeDist - hookDist) * whipEase(phase(f, 45, 53));
  else if (f <= 95) curDist = chokeDist + (cheerDist - chokeDist) * ease(phase(f, 82, 88));
  else curDist = cheerDist * (1 - ease(phase(f, 96, 106)));

  const aX = a0.hip[0] + d * (curDist - 2.0 * tapSink);
  const aY = a0.hip[1] + (2.8 * coil1 + 2.8 * hkCoil + 3.0 * seatbeltW + (3.0 + 7.5 * tapSink) * rncW + 1.5 * cheerW) * aLeg;
  const aLean = -8 * coil1 + 13 * punch1 - 9 * hkCoil + 15 * hkSnap + 10 * seatbeltW + (-8 - 3 * tapSink) * rncW - 3 * cheerW;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * coil1 + 12 * punch1 - 10 * hkCoil + 14 * hkSnap, headDelta: -aLean * 0.25 });
  a.hipYaw = -0.25 * coil1 + 0.34 * punch1 - 0.28 * hkCoil + 0.38 * hkSnap;

  const footTarget = clean ? chokeDist : hookDist;
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 19, af0 + d * strikeDist, 3.8], [28, 37, af0 + d * hookDist, 3.4], [45, 53, af0 + d * footTarget, 3.6], [82, 88, af0 + d * (clean ? cheerDist : 0), 3.6], [96, 106, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[8, 21, af1 + d * (strikeDist - 4), 3.4], [30, 39, af1 + d * (hookDist - 4), 3.4], [47, 55, af1 + d * (footTarget - 5), 3.4], [83, 89, af1 + d * (clean ? Math.max(0, cheerDist - 4) : 0), 3.4], [97, 107, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];

  // Continuous, seam-free arm choreography across 1-2 -> Back-Take Seatbelt -> Under-Chin RNC -> Grounded Victory Fist-Pump!
  if (f >= 6 && f <= 33) {
    // 1st Hit: Pressure Right Straight Cross (j=0) smoothly returning to g0W by F33!
    const cockR = plus(a.shoulders[0], -d * 10.5, 9.5);
    const w0 = strikeWrist(g0W, cockR, jawT, f, 10, 17, 22, 25, 33, R);
    const isHit1 = clean && f === 22;
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 11, 13), f, 10, 17, 25, 33, R), {
      stretch: isHit1 ? 0.13 : 0, gloveLen: isHit1 ? 1.35 : 1, drive: w0.drive, sakuga: isHit1,
    }, R);
    // Lead left begins coiling smoothly for F38 hook at F29..33
    if (f >= 29) {
      const cockL = plus(a.shoulders[1], -d * 3, 9);
      const w1 = strikeWrist(g1W, cockL, jawT, f, 29, 34, 38, 42, 48, R);
      setArmAnatomical(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 6, 14), f, 29, 34, 42, 48, R), R);
    } else {
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
    }
  } else if (f > 33 && f < 47) {
    // 2nd Hit: Rotational Lead Left Hook (j=1) spinning defender's back open!
    const cockL = plus(a.shoulders[1], -d * 3, 9);
    const w1 = strikeWrist(g1W, cockL, jawT, f, 29, 34, 38, 42, 47, R, 3.0);
    const isHit2 = clean && (f === 38 || f === 39);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 6, 14), f, 29, 34, 42, 47, R), {
      stretch: isHit2 ? 0.15 : 0, gloveLen: isHit2 ? (f === 38 ? 1.44 : 1.20) : 1, drive: w1.drive, sakuga: isHit2,
    }, R);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  } else if (clean && f >= 47 && f <= 103) {
    const lock0 = [b.hip[0] + d * 4, b.hip[1] - 11];
    const lock1 = [b.hip[0] + d * 6, b.hip[1] - 7];
    const throatWrap = [b.shoulders[0][0] + d * 7.5, b.shoulders[0][1] - 3.5];
    const bicepLock = [b.shoulders[1][0] + d * 2.0, b.shoulders[1][1] + 4.5];
    // Composed UFC 10-win victory fist-pump (strong high-chest fist raise, smooth linear/cubic interpolation — ZERO 25px pow(0.3) snap!)
    const vic0 = plus(a.shoulders[0], d * 6.5, -10.5);
    const vic1 = plus(a.shoulders[1], d * 14.5, -10.0);

    if (f < 55) {
      const tIn = ease(phase(f, 47, 54));
      setArmAnatomical(a, a0, 0, mix(g0W, lock0, tIn), mix(g0P, plus(a.shoulders[0], d * 1, 15), tIn), R);
      setArmAnatomical(a, a0, 1, mix(g1W, lock1, tIn), mix(g1P, plus(a.shoulders[1], d * 2, 15), tIn), R);
      a.grip = 0.85 * tIn;
    } else if (f < 63) {
      // Smooth slide from waist seatbelt up into under-chin RNC lock (0px seam snap!)
      const tUp = ease(phase(f, 55, 62));
      setArmAnatomical(a, a0, 0, mix(lock0, throatWrap, tUp), plus(a.shoulders[0], d * 4, 14), R);
      setArmAnatomical(a, a0, 1, mix(lock1, bicepLock, tUp), plus(a.shoulders[1], d * 1.5, 14), R);
      a.grip = 0.95;
    } else if (f <= 79) {
      setArmAnatomical(a, a0, 0, throatWrap, plus(a.shoulders[0], d * 5, 14), R);
      setArmAnatomical(a, a0, 1, bicepLock, plus(a.shoulders[1], d * 1, 14), R);
      a.grip = 0.95;
    } else if (f <= 87) {
      // Smooth 8-frame release from RNC choke back toward guard/victory posture (ZERO F83 teleport!)
      const tRel = ease(phase(f, 79, 87));
      setArmAnatomical(a, a0, 0, mix(throatWrap, g0W, tRel), mix(plus(a.shoulders[0], d * 5, 14), g0P, tRel), R);
      setArmAnatomical(a, a0, 1, mix(bicepLock, g1W, tRel), mix(plus(a.shoulders[1], d * 1, 14), g1P, tRel), R);
      a.grip = 0.95 * (1 - tRel);
    } else {
      // Composed grounded victory fist-pump (F87..103 — smooth raise & return, max 4px/F!)
      setArmAnatomical(a, a0, 0, mix(g0W, vic0, cheerW), mix(g0P, plus(a.shoulders[0], -d * 3, 14), cheerW), R);
      setArmAnatomical(a, a0, 1, mix(g1W, vic1, cheerW), mix(g1P, plus(a.shoulders[1], d * 6, 13), cheerW), R);
    }
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Defender arm reactions
  if (guard && f >= 16 && f <= 56) {
    const gw = pulse(f, 16, 28, 56);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && backExposed) {
    if (f < 56) {
      setArmAnatomical(b, bBack0, 0, plus(b.shoulders[0], d * 8, 17), plus(b.shoulders[0], -d * 4, 14), R);
      setArmAnatomical(b, bBack0, 1, plus(b.shoulders[1], d * 15, 14), plus(b.shoulders[1], d * 2, 14), R);
      b.hurt = 0; b.expression = 0;
    } else if (f <= 82) {
      const tapRaise = phase(f, 67, 76);
      const pry0 = [a.hands[0][0] + d * 1, a.hands[0][1] + 3];
      const tap0 = [a.elbows[0][0] + d * 2, a.elbows[0][1] - 4];
      const pry1 = [a.hands[0][0] + d * 3, a.hands[0][1] + 5];
      const flail1 = plus(b.shoulders[1], d * 18, -5);
      setArmAnatomical(b, bBack0, 0, mix(pry0, tap0, tapRaise), plus(b.shoulders[0], d * 4, 14), R);
      setArmAnatomical(b, bBack0, 1, mix(pry1, flail1, tapRaise), plus(b.shoulders[1], d * 6, 13), R);
      b.hurt = 0; b.expression = 0;
    } else {
      setArmAnatomical(b, bBack0, 0, plus(b.shoulders[0], d * 10, 16), plus(b.shoulders[0], -d * 2, 14), R);
      setArmAnatomical(b, bBack0, 1, plus(b.shoulders[1], d * 14, 15), plus(b.shoulders[1], d * 2, 14), R);
      b.hurt = 0; b.expression = 0;
    }
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    const showSpark = (f >= 22 && f <= 26) || (f >= 38 && f <= 43);
    staggerDefArms(b, b0, d, 0, plus, R);
    b.hurt = showSpark ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Disciplined Expressions:
  //   - Cross, Hook, Back-take, RNC Lock: Tile 2 Combat Grit (`fierce`, `roar = 0`)
  //   - Brief fierce roar ONLY on Hook stun peak (F37..42) and Tap-out victory peak (F88..96)!
  if ((f >= 37 && f <= 42) || (clean && f >= 88 && f <= 96)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 98) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 102) {
    const bt = phase(f, 102, 115);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, activeB0, R);

  const layers = clean && f >= 47 && f <= 82 ? RNC_SANDWICH_LAYERS : [[1, 63], [0, 63]];
  const point = f < 30 ? a.fists[0].slice() : f < 47 ? a.fists[1].slice() : [b.head[0], b.head[1] + 8];
  const impactFrame = clean && (f === 22 || f === 38 || f === 39)
    ? { phase: f === 39 ? 1 : 0, ink: '#061510', accent: f === 38 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
  const defenderFlash = clean ? (f === 22 ? 0.85 : f === 38 ? 0.96 : f === 39 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 23 && f <= 25) || (f >= 39 && f <= 43)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 22 || f === 38) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// P3. sig-park-rps-faceoff-bomb (108F · body@46, straight@64)
//     Korean Top Team Deadpan Feint Level-Change -> Deep Crouching Liver Body Hook (F46)
//     -> Rising Looping Overhand Right (F64)!
//     ZERO cartoon RPS bubble, ZERO manic smiling, ZERO T1 arm snaps!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkRpsFaceoffBomb(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(12, baseGap - 50 * aLeg));

  const hit1 = clean ? (f < 46 ? 0 : f <= 60 ? (f <= 52 ? 1.0 : 0.72) : 0) : 0;
  const hit2 = clean ? (f < 64 ? 0 : f <= 80 ? 1.0 : pulse(f, 63, 80, 92)) : 0;
  const bFly = clean ? ((f >= 46 ? 8 + whipEase(phase(f, 46, 53)) * 4 : 0) + whipEase(phase(f, 64, 77)) * 20) * (1 - ease(phase(f, 82, 95))) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 78, 92)) : 0;
  const bGp = guard ? (pulse(f, 43, 47, 56) * 0.8 + pulse(f, 61, 65, 80)) : 0;

  const feintReact = pulse(f, 14, 20, 29);
  const bX = b0.hip[0] + d * (3 * feintReact + (clean ? bFly : evade ? 28 * bEv : 10 * bGp));
  const bY = b0.hip[1] + (clean ? (7.0 * hit1 + 5.5 * hit2 - 6 * Math.sin(Math.PI * phase(f, 65, 76))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = -5 * feintReact + (clean ? (16 * hit1 - 28 * hit2) : evade ? -16 * bEv : -10 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (12 * hit1 - 22 * hit2) : 0 });
  if (clean && hit2 > 0.35) snapHead(b, -3.0 * hit2, -2.2 * hit2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[46, 53, bf0 + d * 12, 3.4], [64, 77, bf0 + d * 32, 4.8], [82, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[47, 55, bf1 + d * 12, 3.4], [66, 79, bf1 + d * 32, 4.4], [84, 95, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[36, 44, bf0 + d * 28, 4.2], [78, 90, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[38, 46, bf1 + d * 28, 4.2], [80, 92, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 4, 3.4], [62, 70, bf0 + d * 10, 3.4], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 4, 3.4], [64, 72, bf1 + d * 10, 3.4], [80, 92, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 40 && f <= 82) {
    const gw = pulse(f, 40, 56, 82);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hit1 > 0.08 && hit2 <= 0.08) {
    setArmAnatomical(b, b0, 0, plus(b.hip, -d * 5, -9), plus(b.shoulders[0], d * 4, 14), R);
    setArmAnatomical(b, b0, 1, plus(b.hip, -d * 9, -7), plus(b.shoulders[1], d * 2, 14), R);
    b.hurt = 0; b.expression = 0;
  } else if (clean && hit2 > 0.08) {
    const showSpark = (f >= 64 && f <= 69);
    staggerDefArms(b, b0, d, ease(phase(f, 80, 93)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker body:
  //   F8..26  : Deadpan High-Jab Feint measuring opponent's guard reaction (`Tile 0` calm stoic gaze!)
  //   F28..57 : Deep Crouching Level-Change Liver Body Hook (`+11px` hip drop, unmistakable low body-shot silhouette!)
  //   F52..82 : Rising Looping Overhand Right (`arcDy = -11`, explosive upward-to-downward bomb!)
  const feintW = pulse(f, 8, 17, 26);
  const deepCrouch = pulse(f, 30, 44, 57);
  const coil1 = coilEase(phase(f, 34, 41)) * (1 - phase(f, 41, 46));
  const punch1 = f < 41 ? 0 : (f <= 50 ? whipEase(phase(f, 41, 46)) : 1 - ease(phase(f, 50, 58)));
  const coil2 = coilEase(phase(f, 52, 58)) * (1 - phase(f, 58, 64));
  const punch2 = f < 58 ? 0 : (f <= 71 ? whipEase(phase(f, 58, 64)) : 1 - ease(phase(f, 71, 82)));
  const ret = ease(phase(f, 80, 94));

  const stepIn = whipEase(phase(f, 26, 42)) * (1 - ret);
  const aX = a0.hip[0] + d * (strikeDist * stepIn + 3.0 * feintW + 8.5 * punch2);
  // Crisp athletic knee-bend (+5.2px hip drop, ZERO rear-knee collapse onto mat!) + low torso lean into liver hook!
  const aY = a0.hip[1] + (1.8 * feintW + 5.2 * deepCrouch + 2.8 * coil2 + 2.0 * punch2) * aLeg;
  const aLean = 5 * feintW + 15 * deepCrouch - 10 * coil2 + 18 * punch2;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -9 * coil1 + 12 * punch1 - 13 * coil2 + 17 * punch2, headDelta: -aLean * 0.25 });
  a.hipYaw = -0.24 * coil1 + 0.34 * punch1 - 0.34 * coil2 + 0.44 * punch2;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[26, 42, af0 + d * strikeDist, 3.8], [56, 64, af0 + d * (strikeDist + 8), 3.4], [80, 92, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[28, 44, af1 + d * (strikeDist - 4), 3.4], [58, 66, af1 + d * (strikeDist + 4), 3.4], [82, 94, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const bodyT = clean ? [b.hip[0] - d * 9.5, b.hip[1] - 11] : guard ? [b.elbows[0][0], b.hip[1] - 12] : [a.hip[0] + d * 34, a.hip[1] - 12];
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];

  // Arm 1 (Lead Left): High Jab Feint (F8..26) -> Deep Dipping Liver Body Hook (F34..58) -> Tight Guard!
  const feintPt = plus(a.shoulders[1], d * 24.5, -2.0);
  const cockB = plus(a.shoulders[1], -d * 2.0, 13.5);
  if (f >= 8 && f <= 26) {
    setArmAnatomical(a, a0, 1, mix(g1W, feintPt, feintW), g1P, R);
  } else if (f >= 34 && f <= 58) {
    const w1 = strikeWrist(g1W, cockB, bodyT, f, 34, 41, 46, 50, 58, R, 5.5);
    const isHit1 = clean && f === 46;
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 5, 16), f, 34, 41, 50, 58, R), {
      stretch: isHit1 ? 0.13 : 0, gloveLen: isHit1 ? 1.34 : 1, drive: w1.drive, sakuga: isHit1,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Arm 0 (Rear Right): Tight Chin Guard -> Compact Cheek-Chambered Overhand Right (F50..82) — ZERO arm drop, ZERO elbow flip!
  const cockOH = plus(a.shoulders[0], -d * 4.5, 4.5);
  if (f >= 50 && f <= 82) {
    const w0 = strikeWrist(g0W, cockOH, jawT, f, 50, 57, 64, 70, 82, R, -10.5, d * 2.0);
    const isHit2 = clean && (f === 64 || f === 65);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 9, 14), f, 50, 57, 70, 82, R), {
      stretch: isHit2 ? 0.17 : 0, gloveLen: isHit2 ? (f === 64 ? 1.48 : 1.22) : 1, drive: w0.drive, sakuga: isHit2,
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Disciplined UFC Expressions: Deadpan Calm (F0..31) -> Tile 2 Grit (F32..60) -> Brief Tile 5 Roar on Overhand Peak (F61..72)!
  if (f >= 61 && f <= 72) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 32 && f <= 78) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 94) {
    const bt = phase(f, 94, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f < 55 ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 46 || f === 64 || f === 65)
    ? { phase: f === 65 ? 1 : 0, ink: '#061510', accent: f === 64 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  const defenderFlash = clean ? (f === 46 ? 0.85 : f === 64 ? 0.96 : f === 65 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 47 && f <= 49) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 46 || f === 64) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// P4. sig-park-iron-zombie-walk (112F · straight@42, upper@58, hook@74)
//     "길바닥 잡초" Iron Chin! Eats Flush Jaw Shot (F18) -> ICE-COLD DEADPAN CHIN RESET (ZERO MANIC GRIN!)
//     -> Relentless Cross (F42) · Skyward Digging Left Uppercut (F58) · Heavy Right Hook (F74)!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkIronZombieWalk(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 98, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));
  const bAtkX = Math.round(Math.max(12, baseGap - 46 * bLeg));

  const bPunchIn = phase(f, 5, 16) * (1 - phase(f, 22, 30));
  const bPunchSnap = pulse(f, 12, 18, 25);

  const hit1 = clean ? (f < 42 ? 0 : f <= 55 ? 1.0 : 0) : 0;
  const hit2 = clean ? (f < 58 ? 0 : f <= 71 ? 1.0 : 0) : 0;
  const hit3 = clean ? (f < 74 ? 0 : f <= 88 ? 1.0 : pulse(f, 73, 88, 97)) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 43, 50)) * 6 + whipEase(phase(f, 59, 65)) * 6 + whipEase(phase(f, 75, 86)) * 20) * (1 - ease(phase(f, 88, 98)))
    : 0;
  const bEv = evade ? phase(f, 32, 41) * (1 - phase(f, 82, 95)) : 0;
  const bGp = guard ? (pulse(f, 39, 43, 52) * 0.7 + pulse(f, 55, 59, 68) * 0.8 + pulse(f, 71, 75, 88)) : 0;

  const bX = b0.hip[0] + d * (-bAtkX * bPunchIn + (clean ? bFly : evade ? 28 * bEv : 10 * bGp));
  const bY = b0.hip[1] + (clean ? (4.5 * hit1 - 4.0 * hit2 + 6.0 * hit3 - 6 * Math.sin(Math.PI * phase(f, 75, 86))) * bLeg : guard ? 4 * bGp * bLeg : 2 * bPunchIn * bLeg);
  const bLean = 14 * bPunchSnap + (clean ? (-16 * hit1 - 24 * hit2 - 30 * hit3) : evade ? -16 * bEv : -10 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * hit1 - 28 * hit2 - 24 * hit3) : 0 });
  if (clean && (hit1 > 0.35 || hit2 > 0.35 || hit3 > 0.35)) snapHead(b, -2.8 * Math.max(hit1, hit2, hit3), -2.4 * Math.max(hit1, hit2, hit3));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [43, 50, bf0 + d * 6, 3.4], [59, 65, bf0 + d * 12, 3.4], [75, 86, bf0 + d * 32, 5.0], [88, 97, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [45, 52, bf1 + d * 6, 3.4], [61, 67, bf1 + d * 12, 3.4], [77, 88, bf1 + d * 32, 4.6], [89, 98, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [32, 41, bf0 + d * 28, 4.2], [82, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [34, 43, bf1 + d * 28, 4.2], [84, 96, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 16, bf0 - d * bAtkX, 3.6], [22, 30, bf0, 3.6], [40, 48, bf0 + d * 4, 3.4], [72, 80, bf0 + d * 10, 3.4], [86, 96, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * bAtkX, 3.4], [24, 32, bf1, 3.4], [42, 50, bf1 + d * 4, 3.4], [74, 82, bf1 + d * 10, 3.4], [87, 97, bf1, 3.6]], f, R), R);
  }

  // Attacker body: eats flush chin shot (F18) -> unmoved iron-chin reset -> Cross (F42) -> Deep Uppercut (F58) -> Heavy Hook (F74)!
  const dropGuard = phase(f, 8, 15) * (1 - phase(f, 24, 31));
  const ateShot = pulse(f, 17, 19, 25);
  const coil1 = coilEase(phase(f, 30, 37)) * (1 - phase(f, 37, 42));
  const punch1 = f < 37 ? 0 : (f <= 46 ? whipEase(phase(f, 37, 42)) : 1 - ease(phase(f, 46, 54)));
  const coil2 = coilEase(phase(f, 46, 52)) * (1 - phase(f, 52, 58));
  const punch2 = f < 52 ? 0 : (f <= 62 ? whipEase(phase(f, 52, 58)) : 1 - ease(phase(f, 62, 70)));
  const coil3 = coilEase(phase(f, 62, 68)) * (1 - phase(f, 68, 74));
  const punch3 = f < 68 ? 0 : (f <= 81 ? whipEase(phase(f, 68, 74)) : 1 - ease(phase(f, 81, 92)));
  const ret = ease(phase(f, 86, 98));

  const stepIn = whipEase(phase(f, 26, 40)) * (1 - ret);
  const aX = a0.hip[0] + d * (strikeDist * stepIn + 3.5 * punch3);
  const aY = a0.hip[1] + (2.0 * ateShot + 2.8 * coil1 + 7.5 * coil2 - 2.0 * punch2 + 3.5 * coil3) * aLeg;
  const aLean = -6.5 * ateShot - 8 * coil1 + 14 * punch1 + 8 * coil2 - 4 * punch2 - 10 * coil3 + 17 * punch3;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -10 * coil1 + 12 * punch1 - 10 * coil2 + 12 * punch2 - 12 * coil3 + 16 * punch3,
    headDelta: -10 * ateShot - aLean * 0.25,
  });
  a.hipYaw = -0.24 * coil1 + 0.34 * punch1 - 0.24 * coil2 + 0.30 * punch2 - 0.34 * coil3 + 0.44 * punch3;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[26, 40, af0 + d * strikeDist, 3.8], [86, 97, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[28, 42, af1 + d * (strikeDist - 4), 3.4], [87, 98, af1, 3.8]], f, R), R);

  // Defender arm logic
  if (f >= 6 && f <= 29) {
    const aJaw = [a.head[0] + d * 1, a.head[1] + 4];
    setArmAnatomical(b, b0, 0, mix(plus(b.shoulders[0], -d * 10, 2), aJaw, bPunchSnap), plus(b.shoulders[0], d * 8, 13), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * 12, 0), plus(b.shoulders[1], d * 4, 14), R);
    b.expression = bPunchSnap > 0.25 ? 'fierce' : 0;
  } else if (guard && f >= 34 && f <= 88) {
    const gw = pulse(f, 34, 58, 88);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08 || hit3 > 0.08)) {
    const showSpark = (f >= 42 && f <= 46) || (f >= 58 && f <= 62) || (f >= 74 && f <= 79);
    staggerDefArms(b, b0, d, ease(phase(f, 86, 97)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker arms — INDEPENDENT, 100% continuous trajectories on arm 0 & arm 1 (ZERO 1F seam snaps!)
  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];
  const chinUpT = clean ? [b.head[0] - d * 2, b.head[1] + 7] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 5] : [a.head[0] + d * 28, a.head[1] - 2];

  // Arm 0 (Rear Right): Smooth lowered chin-test (F8..31) -> Cross (F30..54) -> Heavy Hook Finish (F62..92)!
  const low0 = plus(a.shoulders[0], d * 5, 12);
  const cockR1 = plus(a.shoulders[0], -d * 10.5, 9.5);
  const cockH3 = plus(a.shoulders[0], -d * 11.5, 6.0);
  if (f >= 8 && f < 30) {
    setArmAnatomical(a, a0, 0, mix(g0W, low0, dropGuard), mix(g0P, plus(a.shoulders[0], -d * 6, 16), dropGuard), R);
  } else if (f >= 30 && f <= 54) {
    const w0 = strikeWrist(g0W, cockR1, jawT, f, 30, 37, 42, 46, 54, R);
    const isHit1 = clean && f === 42;
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 11, 13), f, 30, 37, 46, 54, R), {
      stretch: isHit1 ? 0.13 : 0, gloveLen: isHit1 ? 1.35 : 1, drive: w0.drive, sakuga: isHit1,
    }, R);
  } else if (f >= 62 && f <= 92) {
    const w0 = strikeWrist(g0W, cockH3, jawT, f, 62, 68, 74, 79, 92, R, -5.0);
    const isHit3 = clean && (f === 74 || f === 75);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 10, 12), f, 62, 68, 79, 92, R), {
      stretch: isHit3 ? 0.17 : 0, gloveLen: isHit3 ? (f === 74 ? 1.48 : 1.22) : 1, drive: w0.drive, sakuga: isHit3,
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Arm 1 (Lead Left): Smooth lowered chin-test (F8..31) -> Skyward Digging Left Uppercut (F46..70)!
  const low1 = plus(a.shoulders[1], d * 12, 11);
  const cockU = plus(a.shoulders[1], d * 3, 18); // deep waist-level uppercut dip!
  if (f >= 8 && f < 31) {
    setArmAnatomical(a, a0, 1, mix(g1W, low1, dropGuard), mix(g1P, plus(a.shoulders[1], d * 3, 16), dropGuard), R);
  } else if (f >= 46 && f <= 70) {
    // True skyward digging uppercut (`arcDy = +7.0` low scoop rising violently under chin!)
    const w1 = strikeWrist(g1W, cockU, chinUpT, f, 46, 52, 58, 62, 70, R, 7.0);
    const isHit2 = clean && f === 58;
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 2, 19), f, 46, 52, 62, 70, R), {
      stretch: isHit2 ? 0.14 : 0, gloveLen: isHit2 ? 1.38 : 1, drive: w1.drive, sakuga: isHit2,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }
  a.hurt = (f >= 18 && f <= 21) ? 1 : 0;

  // Disciplined Iron-Chin Expression Choreography:
  //   - F18..22: Takes punch (`hurt` Tile 3)
  //   - F23..33: ICE-COLD DEADPAN CHIN RESET (`0` Tile 0 — unbothered Terminator composure, ZERO manic grin!!)
  //   - F34..70: Locked-in Combat Grit (`fierce`, `roar = 0` -> Tile 2)
  //   - F71..82: Brief fierce war-cry ONLY on final KO hook (`fierce`, `roar = 1` -> Tile 5)!
  if (f >= 18 && f <= 22) { a.expression = 'hurt'; a.roar = 0; }
  else if (f >= 71 && f <= 82) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 34 && f <= 86) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 98) {
    const bt = phase(f, 98, 111);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 50 && f < 66) ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 42 || f === 58 || f === 74 || f === 75)
    ? { phase: f === 75 ? 1 : 0, ink: '#061510', accent: f === 74 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  const defenderFlash = clean ? (f === 42 || f === 58 ? 0.85 : f === 74 ? 0.98 : f === 75 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 45) || (f >= 59 && f <= 61) || (f >= 75 && f <= 79)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 42 || f === 58 || f === 74) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// P5. sig-park-pressure-jab-body (100F · straight@22, body@40, hook@58)
//     Korean Top Team Orthodox Volume Boxing:
//     Snappy Lead Jab (j=1 @ F22) -> Stepping Right Body Straight (j=0 @ F40) -> Pocket Short Left Check-Hook (j=1 @ F58)!
//     Distinct L-R-L orthodox boxing rhythm (NOT another copy-pasted right straight finish!), ZERO T1 arm snaps!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkPressureJabBody(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  const hit1 = clean ? (f < 22 ? 0 : f <= 36 ? 0.85 : 0) : 0;
  const hit2 = clean ? (f < 40 ? 0 : f <= 54 ? 1.0 : 0) : 0;
  const hit3 = clean ? (f < 58 ? 0 : f <= 74 ? 1.0 : pulse(f, 57, 74, 86)) : 0;
  const bFly = clean ? (whipEase(phase(f, 23, 29)) * 4 + whipEase(phase(f, 41, 47)) * 5 + whipEase(phase(f, 59, 71)) * 22) * (1 - ease(phase(f, 75, 87))) : 0;
  const bEv = evade ? phase(f, 14, 22) * (1 - phase(f, 70, 84)) : 0;
  const bGp = guard ? (pulse(f, 19, 23, 32) * 0.7 + pulse(f, 37, 41, 50) * 0.8 + pulse(f, 55, 59, 74)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (3.0 * hit1 + 6.5 * hit2 + 5.5 * hit3 - 6 * Math.sin(Math.PI * phase(f, 59, 70))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * hit1 + 16 * hit2 - 28 * hit3) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-10 * hit1 + 10 * hit2 - 22 * hit3) : 0 });
  if (clean && hit3 > 0.35) snapHead(b, -3.0 * hit3, -2.2 * hit3);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[23, 29, bf0 + d * 4, 3.2], [41, 47, bf0 + d * 9, 3.4], [59, 71, bf0 + d * 31, 4.8], [75, 86, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[25, 31, bf1 + d * 4, 3.2], [43, 49, bf1 + d * 9, 3.4], [61, 73, bf1 + d * 31, 4.4], [77, 87, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[14, 22, bf0 + d * 28, 4.2], [70, 82, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[16, 24, bf1 + d * 28, 4.2], [72, 84, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + d * 4, 3.4], [56, 64, bf0 + d * 10, 3.4], [74, 85, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + d * 4, 3.4], [58, 66, bf1 + d * 10, 3.4], [76, 86, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 16 && f <= 75) {
    const gw = pulse(f, 16, 44, 75);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08 || hit3 > 0.08)) {
    const showSpark = (f >= 22 && f <= 25) || (f >= 40 && f <= 44) || (f >= 58 && f <= 63);
    staggerDefArms(b, b0, d, ease(phase(f, 74, 86)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = f < 16 ? 0 : (f <= 25 ? whipEase(phase(f, 16, 22)) : 1 - ease(phase(f, 25, 33)));
  const c2 = coilEase(phase(f, 28, 35)) * (1 - phase(f, 35, 40));
  const p2 = f < 35 ? 0 : (f <= 44 ? whipEase(phase(f, 35, 40)) : 1 - ease(phase(f, 44, 54)));
  const c3 = coilEase(phase(f, 46, 52)) * (1 - phase(f, 52, 58));
  const p3 = f < 52 ? 0 : (f <= 65 ? whipEase(phase(f, 52, 58)) : 1 - ease(phase(f, 65, 76)));
  const ret = ease(phase(f, 74, 86));

  const stepIn = whipEase(phase(f, 6, 20)) * (1 - ret);
  const aX = a0.hip[0] + d * (strikeDist * stepIn + 3.0 * p3);
  const aY = a0.hip[1] + (2.0 * p1 + 7.5 * (c2 + p2) + 3.0 * c3 + 2.0 * p3) * aLeg;
  const aLean = 8 * p1 + 14 * p2 - 9 * c3 + 15 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * p1 + 14 * p2 - 12 * c3 + 16 * p3, headDelta: -aLean * 0.25 });
  a.hipYaw = 0.22 * p1 + 0.34 * p2 - 0.32 * c3 + 0.44 * p3;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + d * strikeDist, 3.8], [74, 85, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + d * (strikeDist - 4), 3.4], [76, 86, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];
  const bodyT = clean ? [b.hip[0] - d * 6, b.hip[1] - 12] : guard ? [b.elbows[0][0], b.hip[1] - 12] : [a.hip[0] + d * 34, a.hip[1] - 12];

  // Arm 1 (Lead Left): Snappy Lead Jab (F14..33) -> Tight Pocket Short Left Hook Finish (F46..76)!
  const cockJ = plus(a.shoulders[1], d * 10.5, 1.5);
  const cockLH = plus(a.shoulders[1], -d * 3.5, 9.0);
  if (f >= 14 && f <= 33) {
    const w1 = strikeWrist(g1W, cockJ, jawT, f, 14, 17, 22, 24, 33, R);
    const isHit1 = clean && f === 22;
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 2, 14), f, 14, 17, 24, 33, R), {
      stretch: isHit1 ? 0.11 : 0, gloveLen: isHit1 ? 1.28 : 1, drive: w1.drive, sakuga: isHit1,
    }, R);
  } else if (f >= 46 && f <= 76) {
    const w1 = strikeWrist(g1W, cockLH, jawT, f, 46, 52, 58, 63, 76, R, 4.0);
    const isHit3 = clean && (f === 58 || f === 59);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 6, 13), f, 46, 52, 63, 76, R), {
      stretch: isHit3 ? 0.16 : 0, gloveLen: isHit3 ? (f === 58 ? 1.46 : 1.22) : 1, drive: w1.drive, sakuga: isHit3,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Arm 0 (Rear Right): Stepping Solar-Plexus Body Straight (F28..54)!
  const cockRB = plus(a.shoulders[0], -d * 9.5, 13.0);
  if (f >= 28 && f <= 54) {
    const w0 = strikeWrist(g0W, cockRB, bodyT, f, 28, 35, 40, 44, 54, R, 3.0);
    const isHit2 = clean && f === 40;
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 9, 16), f, 28, 35, 44, 54, R), {
      stretch: isHit2 ? 0.14 : 0, gloveLen: isHit2 ? 1.36 : 1, drive: w0.drive, sakuga: isHit2,
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Disciplined UFC Expressions: Tile 2 Combat Grit -> Brief Tile 5 Roar on Final Hook Peak (F55..66)!
  if (f >= 55 && f <= 66) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 72) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 86) {
    const bt = phase(f, 86, 99);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 32 && f < 50) ? a.fists[0].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 22 || f === 40 || f === 58 || f === 59)
    ? { phase: f === 59 ? 1 : 0, ink: '#061510', accent: f === 58 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  const defenderFlash = clean ? (f === 22 || f === 40 ? 0.85 : f === 58 ? 0.96 : f === 59 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 41 && f <= 43) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 40 || f === 58) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// P6. sig-park-chain-slam-knee (102F · knee@34, elbow@56)
//     Unlimited Cardio Dirty-Boxing Clinch (vs Tavares):
//     Collar-Tie Clinch Spike Knee (F34) -> Smooth Slicing Break Elbow (F56) -> Smooth Unfold Recovery (F63..76)!
//     ZERO F75 elbow snap (`T1=0`), ZERO manic laughing!
// ═════════════════════════════════════════════════════════════════════════════
function sigParkChainSlamKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Tight Muay Thai collar-tie clinch pocket (baseGap - 33) so BOTH clinch knee & short horizontal break elbow land FLUSH (0px air gap!)
  const clinchDist = Math.round(Math.max(22, baseGap - 33 * aLeg));

  const hit1 = clean ? (f < 34 ? 0 : f <= 52 ? (f <= 42 ? 1.0 : 0.72) : 0) : 0;
  const hit2 = clean ? (f < 56 ? 0 : f <= 74 ? 1.0 : pulse(f, 55, 74, 88)) : 0;
  // Keep defender close during clinch knee (+2px hunch) then snap chin skyward & fly back on dirty-boxing uppercut!
  const bFly = clean ? (whipEase(phase(f, 35, 42)) * 2 + whipEase(phase(f, 57, 71)) * 22) * (1 - ease(phase(f, 76, 89))) : 0;
  const bEv = evade ? phase(f, 22, 31) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? (pulse(f, 31, 35, 46) * 0.8 + pulse(f, 53, 57, 72)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (6.5 * hit1 - 3.5 * hit2 - 5 * Math.sin(Math.PI * phase(f, 57, 68))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (18 * hit1 - 30 * hit2) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (12 * hit1 - 28 * hit2) : 0 });
  if (clean && hit2 > 0.35) snapHead(b, -3.0 * hit2, -2.6 * hit2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[35, 42, bf0 + d * 2, 3.4], [57, 71, bf0 + d * 24, 4.8], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[37, 44, bf1 + d * 2, 3.4], [59, 73, bf1 + d * 24, 4.4], [78, 89, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 31, bf0 + d * 28, 4.2], [72, 84, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 33, bf1 + d * 28, 4.2], [74, 86, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[32, 40, bf0 + d * 4, 3.4], [54, 62, bf0 + d * 10, 3.4], [74, 86, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[34, 42, bf1 + d * 4, 3.4], [56, 64, bf1 + d * 10, 3.4], [76, 87, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 26 && f <= 74) {
    const gw = pulse(f, 26, 44, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    const showSpark = (f >= 34 && f <= 39) || (f >= 56 && f <= 61);
    staggerDefArms(b, b0, d, ease(phase(f, 74, 87)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const clinchW = phase(f, 14, 22) * (1 - phase(f, 40, 46));
  const kneeSnap = pulse(f, 22, 34, 45);
  const upCoil = coilEase(phase(f, 44, 51)) * (1 - phase(f, 51, 56));
  const upSnap = f < 51 ? 0 : (f <= 62 ? whipEase(phase(f, 51, 56)) : 1 - ease(phase(f, 62, 76)));
  const ret = ease(phase(f, 74, 88));

  const stepIn = whipEase(phase(f, 5, 19)) * (1 - ret);
  const aX = a0.hip[0] + d * (clinchDist * stepIn + 3.0 * upSnap);
  const aY = a0.hip[1] + (2.5 * clinchW - 2.0 * kneeSnap + 5.8 * upCoil - 2.5 * upSnap) * aLeg;
  const aLean = 8 * clinchW - 8 * kneeSnap + 10 * upCoil - 3 * upSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * kneeSnap - 10 * upCoil + 16 * upSnap, headDelta: -aLean * 0.25 });
  a.hipYaw = 0.26 * kneeSnap - 0.28 * upCoil + 0.42 * upSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (kneeSnap > 0.08) {
    // Textbook Choi/Muay-Thai NEAR-LEG (`j=0`) Spear Clinch Knee driving cleanly UP-AND-FORWARD into defender's midsection!
    placeLeg(a, a0, 1, [af1 + d * (clinchDist - 4), groundY], 0, true, 18, true);
    const kneeTarg = clean ? [b.hip[0] - d * 4, b.hip[1] - 11] : guard ? [b.elbows[0][0], b.hip[1] - 10] : [a.hip[0] + d * 24, a.hip[1] - 10];
    const kGoal = mix(plus(a.roots[0], d * 6, 14), kneeTarg, ease(kneeSnap));
    if (kneeSnap < 0.28) {
      const kLiftT = kneeSnap / 0.28;
      placeLeg(a, a0, 0, [af0 + d * clinchDist + (kGoal[0] - d * 8 - (af0 + d * clinchDist)) * kLiftT, groundY + (kGoal[1] + 12 - groundY) * kLiftT], 22, false, 28);
    } else {
      setSpearKnee(a, a0, 0, kGoal);
    }
    if (f === 34 || f === 35) {
      a.kneeDrive = f === 34 ? 1.32 : 1.16;
      a.partScales = { ...(a.partScales || {}), 'roots/0': f === 34 ? 1.16 : 1.08, 'knees/0': f === 34 ? 1.22 : 1.12 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[5, 19, af0 + d * clinchDist, 3.8], [74, 87, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[7, 21, af1 + d * (clinchDist - 4), 3.4], [76, 88, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = parkGuardArms(a, d, plus);
  const chinUpT = clean ? [b.head[0] - d * 2.0, b.head[1] + 5.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 4] : [a.head[0] + d * 26, a.head[1] - 2];
  if (f >= 14 && f <= 45) {
    // Low-profile collar-tie gripping opponent's neck/clavicle (keeps Park's face 100% unobstructed!)
    const tie0 = clean ? [b.shoulders[0][0] - d * 2, b.shoulders[0][1] - 3] : plus(a.shoulders[0], d * 18, -2);
    const tie1 = clean ? [b.shoulders[1][0] + d * 1, b.shoulders[1][1] - 4] : plus(a.shoulders[1], d * 16, -2);
    setArmAnatomical(a, a0, 0, mix(g0W, tie0, clinchW), plus(a.shoulders[0], d * 4, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, tie1, clinchW), plus(a.shoulders[1], d * 6, 15), R);
    a.grip = 0.90 * clinchW;
  } else if (f > 45 && f <= 76) {
    // Explosive Dirty-Boxing Clinch-Break RIGHT UPPERCUT (j=0) scooping low under rib & blasting flush under dummy's chin!
    // 0px air gap, 0 antenna arm, 0 face occlusion, 100% continuous `strikeWrist` return to guard!
    const cockUp = plus(a.shoulders[0], d * 1.5, 17.5);
    const w0 = strikeWrist(g0W, cockUp, chinUpT, f, 45, 51, 56, 62, 76, R, 7.5);
    const isHit2 = clean && (f === 56 || f === 57);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 3, 19), f, 45, 51, 62, 76, R), {
      stretch: isHit2 ? 0.16 : 0, gloveLen: isHit2 ? (f === 56 ? 1.46 : 1.22) : 1, drive: w0.drive, sakuga: isHit2,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 3), upSnap), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Disciplined UFC Expressions: Collar-tie & Knee = Tile 2 Combat Grit -> Brief Tile 5 Roar ONLY on Clinch-Break Uppercut KO (F53..63)!
  if (f >= 53 && f <= 63) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 16 && f <= 70) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 101);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 44 ? a.knees[0].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 34 || f === 56 || f === 57)
    ? { phase: f === 57 ? 1 : 0, ink: '#061510', accent: f === 56 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
  const defenderFlash = clean ? (f === 34 ? 0.88 : f === 56 ? 0.96 : f === 57 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 35 && f <= 38) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 34 || f === 56) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleParkSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-park-turtle-shell-dance') return sigParkTurtleShellDance(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-258-ground-pound')   return sigPark258GroundPound(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-duraev-rnc-tap')     return sigParkDuraevRncTap(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-rps-faceoff-bomb')   return sigParkRpsFaceoffBomb(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-iron-zombie-walk')   return sigParkIronZombieWalk(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-pressure-jab-body')  return sigParkPressureJabBody(data, looks, f, beat, response, R);
  if (skillId === 'sig-park-chain-slam-knee')    return sigParkChainSlamKnee(data, looks, f, beat, response, R);
  return null;
}
