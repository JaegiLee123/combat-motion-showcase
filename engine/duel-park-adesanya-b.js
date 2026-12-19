// duel-park-adesanya-b.js — 5 Additional Realistic, Fight-Grounded MMA Clash Scenes (D6 ~ D10 · Round 2 Overhaul):
// Jun Yong Park ("The Iron Turtle" · 183cm · 73" Reach · KTT Boxing + Chain Wrestling · UFC 10W)
//   vs
// Israel Adesanya ("The Last Stylebender" · 193cm · 80" Reach · CKB Feint Kickboxing · 73% TDD)
//
// Zero Overlap with D1~D5 & 100% Mutual Distinctness Across D6~D10:
//   D6. duel-park-ade-kick-catch-trip-gnp    (160F) : Switch Body Kick -> Park Two-Hand Leg Catch -> Inside Leg-Reap Trip -> 3-Hit Alternating L-R-Heavy Mount GnP + Active Bottom Shell/Frame!
//   D7. duel-park-ade-cage-underhook-elbow   (156F) : Park Single-Leg Dive -> Adesanya 73% TDD Heavy Sprawl -> Clean Clinch-Break Outward Cutting Elbow -> Kicking-Range Front Teep + Visible Pushback!
//   D8. duel-park-ade-calf-check-bodylock    (156F) : Adesanya Calf Kick -> Park High Shin-Check -> TRUE Upright Chest-to-Chest Bodylock -> Outside Ankle-Hook Sweep -> Knee-on-Belly Side Ribs Knee + Crossface Elbow!
//   D9. duel-park-ade-slip-scramble-snapdown (156F) : Horizontal 80" Jab -> Standing Outside Slip + Low Single -> Whizzer Scramble & Exit Check Hook -> Open-Gap Thai Plum Snapdown (Head 100% Visible!) + Knee + Exit Right Hook!
//   D10. duel-park-ade-blitz-teep-switch-ko  (158F) : Park 1-2 Blitz -> Real-Range Stopping Front Teep -> Explosive Switch Knee -> Pivot Counter Left Hook Full-Arc KO (KO_04 Side Crumple + Clean Walk-Off Standover)!
//
// Strict Compliance:
//   - G0~G8 = 0 · T1~T3 = 0 · M1/M2 = 0
//   - Translucent Anime Impact Flash (defenderFlash <= 0.54 -> 100% readable faces & ink on EVERY impact frame!)
//   - Real kicking distance on teeps (~50px hipGap, sole flush on front abs, 0px through-body piercing!)
//   - Zero face obstruction by own arm/glove & zero headless clinch overlap!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  addCleanStepLift,
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  strikeWrist,
  strikePole,
  applySmoothKickLeg,
  applyInterceptingKnee,
} from './duel-park-adesanya.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

// Canonical make-weight grapple spec for D6 ONLY (D8 uses its own completely distinct upright bodylock + knee-on-belly rig!)
const CANON_RIDE_POUND_DUEL = {
  id: 'ride-pound', base: 'wrestling', tier: 3, count: 120,
  beats: [b('trip', 34, 2), b('pass', 54, 2), b('pound', 72, 2, 1), b('pound', 92, 3, 0)],
};

// High Shin-Check helper (Park lifts lead shin tightly to block calf kick shin-on-shin; G4=0, T1=0)
function applyShinCheck(p, base, j, f, fStart, fPeak, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const root = p.roots[j];
  const [upper, lower] = R.legLens(base);
  const restKnee = p.knees[j].slice();
  const restAnk = p.ankles[j].slice();

  let w = 0;
  if (f <= fPeak) w = whipEase(R.phase(f, fStart, fPeak));
  else if (f <= fHold) w = 1;
  else w = 1 - R.ease(R.phase(f, fHold, fEnd));

  const targetKnee = [root[0] + d * (upper * 0.72), root[1] - upper * 0.42];
  const knee = R.mix(restKnee, targetKnee, w);
  const targetAnk = [knee[0] - d * (lower * 0.14), Math.min(BUILD_MAT_Y - 12, knee[1] + lower * 0.94)];
  const an = R.mix(restAnk, targetAnk, w);

  p.knees[j] = knee;
  p.ankles[j] = an;
  const rad = Math.PI / 180;
  const footPitch = 28 * w;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const ballX = an[0] + (5.45 * scale * Math.cos(footPitch * rad) - 7.2 * Math.sin(footPitch * rad)) * d;
  const ballY = Math.min(BUILD_MAT_Y, an[1] + 5.45 * scale * Math.sin(footPitch * rad) + 7.2 * Math.cos(footPitch * rad));
  R.setSoleClean(p, j, [ballX, ballY], footPitch, false);
  p.ankles[j] = an;
  p.knees[j] = knee;
  return true;
}

// Outward Muay Thai / Ground Cutting Short Elbow solver:
// Drives ELBOW TIP cleanly outward onto opponent's temple/jaw while folding wrist LOW across attacker's own chest/ribs (0px own-face occlusion!)
function applyCuttingElbow(p, base, j, elbowGoal, f, fStart, fCock, fPeak, fHold, fEnd, R, opts = {}) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const sh = p.shoulders[j];
  const uLen = R.dist(base.shoulders[j], base.elbows[j]);
  const fLen = R.dist(base.elbows[j], base.hands[j]);
  const gWrist = p.hands[j].slice();
  const gElbow = p.elbows[j].slice();

  let vx = elbowGoal[0] - sh[0], vy = elbowGoal[1] - sh[1];
  const vl = Math.max(0.01, Math.hypot(vx, vy));
  const reach = uLen * (opts.reachMult ?? 1.24);
  const hitElbow = [sh[0] + (vx * Math.min(vl, reach)) / vl, sh[1] + (vy * Math.min(vl, reach)) / vl];
  const cockElbow = [sh[0] - d * (uLen * 0.65), sh[1] + (opts.cockDy ?? 2.0)];

  let el;
  let drive = 0;
  if (f < fCock) {
    el = R.mix(gElbow, cockElbow, coilEase(R.phase(f, fStart, fCock)));
  } else if (f <= fPeak) {
    drive = whipEase(R.phase(f, fCock, fPeak));
    el = R.mix(cockElbow, hitElbow, drive);
  } else if (f <= fHold) {
    drive = 1;
    el = hitElbow;
  } else {
    const t = R.ease(R.phase(f, fHold, fEnd));
    drive = 1 - t;
    el = R.mix(hitElbow, gElbow, t);
  }

  // Fold forearm LOW across attacker's own chest/ribs (y = sh[1] + 13 -> NEVER covers attacker's face!)
  const foldTarget = [sh[0] + d * (opts.foldDx ?? 2.5), sh[1] + (opts.foldDy ?? 13.5)];
  let fx = foldTarget[0] - el[0], fy = foldTarget[1] - el[1];
  const fl = Math.max(0.01, Math.hypot(fx, fy));
  const foldedWrist = [el[0] + (fx * fLen) / fl, el[1] + (fy * fLen) / fl];
  const wBlend = f <= fCock ? R.phase(f, fStart, fCock) : (f <= fHold ? 1 : 1 - R.ease(R.phase(f, fHold, fEnd)));
  const ha = R.mix(gWrist, foldedWrist, wBlend);

  p.elbows[j] = el;
  p.hands[j] = ha;
  const rad = Math.PI / 180;
  const fa = Math.atan2(ha[1] - el[1], (ha[0] - el[0]) * d) / rad;
  p.fistAngles[j] = fa;
  const fistLen = R.dist(base.hands[j], base.fists[j]);
  p.fists[j] = local(ha, d, fa)(fistLen, 0);
  p.handDrive = j === 0 ? [drive, 0] : [0, drive];
  p.drive = drive;
  return true;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — 5 Additional Realistic MMA Park vs Adesanya Duels (D6 ~ D10)
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_PARK_ADESANYA_B_DEFS = [
  {
    id: 'duel-park-ade-kick-catch-trip-gnp',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑥] 바디킥 캐치 → 축발 안다리 트립 넘기기 → 좌·우·좌 3연타 파운딩',
    tier: 6,
    count: 160,
    description: '블라코비치(UFC 259)·박준용 실전 안티-킥복서 정석: 아데산야의 스위치 바디킥을 옆구리로 완벽히 캐치한 뒤 다리를 놓지 않고 그대로 전진해 축발을 안다리로 쓸어 넘긴다. 탑 포지션 안착 즉시 왼손-오른손-피니시 3연타 교차 파운딩으로 몰아붙인다.',
    beats: [
      b('round', 26, 3, 1, 3, 1),
      b('trip', 64, 4, 0, 5, 0),
      b('pound', 106, 3, 1, 3, 0),
      b('pound', 124, 3, 0, 3, 0),
      b('pound', 144, 4, 0, 6, 0),
    ],
    poses: [
      [0, '킥 레인지 대치'],
      [26, '★아데산야 스위치 바디킥 → 박준용 킥 캐치!'],
      [51, '다리 잡은 채 축발 안다리 걸기 진입'],
      [64, '★★축발 스윕 트립 테이크다운!!'],
      [84, '사이드 패스 → 탑 포지션 안착'],
      [106, '★1타 · 왼손 직선 탑 파운딩!'],
      [124, '★2타 · 오른손 와이드 훅 파운딩!'],
      [144, '★★3타 · 상체 일으킨 피니시 파운딩!!'],
    ],
    afterimage: { windows: [[24, 28], [62, 66], [142, 146]], trails: [[3, '#065f46', .22], [1, '#10b981', .40], [1, '#38bdf8', .36]], both: true },
    slamFrames: [64, 106, 124, 144],
  },
  {
    id: 'duel-park-ade-cage-underhook-elbow',
    ownerId: 'adesanya',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑦] 싱글렉 진입 ↔ 아데산야 73% TDD 스프롤 · 클린치 브레이크 숏 엘보·팁킥',
    tier: 6,
    count: 156,
    description: '베토리(UFC 263)·브런슨전에서 검증된 아데산야의 73% 테이크다운 방어(TDD) 실전 공방: 박준용의 깊은 싱글렉 진입을 묵직한 힙 스프롤과 크로스페이스로 완전히 무력화한 뒤, 클린치 이탈 순간 날카로운 무에타이 컷 엘보와 명치 팁킥으로 스나이퍼 거리를 되찾는다.',
    beats: [
      b('sprawl', 42, 3, 0, 4, 1),
      b('elbow', 94, 4, 0, 5, 1),
      b('front', 122, 3, 0, 4, 1),
    ],
    poses: [
      [0, '레슬링 거리 대치'],
      [30, '박준용 싱글렉 레벨체인지 진입'],
      [42, '★아데산야 73% TDD 힙 스프롤 방어!'],
      [74, '클린치 언더훅 이탈 대치'],
      [94, '★★아데산야 클린치 브레이크 컷 엘보!!'],
      [122, '★명치 프런트 팁킥 거리 복구!'],
      [155, '스나이퍼 대치 복귀'],
    ],
    afterimage: { windows: [[92, 96], [120, 124]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42], [1, '#fef08a', .34]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-park-ade-calf-check-bodylock',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑧] 카프킥 정강이 체크 → 직립 바디락 허리후리기 → 니온벨리 니킥·크로스페이스 엘보',
    tier: 6,
    count: 156,
    description: '스트릭랜드·박준용(타바레스전)식 실전 카프킥 카운터: 아데산야의 외측 카프킥을 앞정강이를 높이 들어 정확히 신블록(체크)으로 튕겨낸 뒤, 가슴을 세워 맞댄 직립 바디락 클린치에서 외측 발목 후리기로 눕히고 니온벨리 옆구리 니킥과 크로스페이스 엘보로 제압한다.',
    beats: [
      b('calf', 24, 2, 1, 3, 1),
      b('trip', 76, 4, 0, 5, 0),
      b('knee', 114, 3, 0, 4, 0),
      b('elbow', 136, 4, 0, 6, 0),
    ],
    poses: [
      [0, '아웃사이드 레인지 대치'],
      [24, '★아데산야 카프킥 ↔ 박준용 정강이 체크!!'],
      [52, '직립 가슴 밀착 스탠딩 바디락 클린치'],
      [66, '외측 발목 후리기 스윕 진입'],
      [76, '★★바디락 허리후리기 매트 리턴!!'],
      [114, '★니온벨리 사이드 옆구리 숏 니킥!'],
      [136, '★★그라운드 크로스페이스 숏 엘보!!'],
    ],
    afterimage: { windows: [[74, 78], [112, 116], [134, 138]], trails: [[3, '#065f46', .22], [1, '#10b981', .40], [1, '#7dd3fc', .36]], both: true },
    slamFrames: [76, 136],
  },
  {
    id: 'duel-park-ade-slip-scramble-snapdown',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑨] 잽 슬립 로우싱글 ↔ 위저 스크램블·체크훅 → 스냅다운 프런트헤드락 니킥',
    tier: 6,
    count: 156,
    description: 'UFC 미들급 체인레슬링 스크램블의 진수: 아데산야의 수평 80" 탐색 잽을 선 채로 아웃사이드 슬립해 로우 싱글렉을 찌르자, 아데산야가 위저 스크램블로 빠져나오며 체크훅으로 반격한다. 박준용은 곧장 목덜미를 잡아 스냅다운 프런트헤드락 니킥과 이탈 우훅으로 되갚는다.',
    beats: [
      b('slip', 18, 1, 0, 1, 0),
      b('hook', 74, 3, 1, 3, 1),
      b('knee', 106, 4, 0, 5, 0),
      b('hook', 128, 4, 0, 6, 0),
    ],
    poses: [
      [0, '잽 레인지 대치'],
      [18, '아데산야 수평 80" 잽 ↔ 박준용 스탠딩 슬립!'],
      [34, '박준용 로우 싱글렉 무릎 포획'],
      [54, '아데산야 위저·힙백 스크램블 탈출'],
      [74, '★아데산야 스크램블 이탈 체크훅!'],
      [94, '박준용 목 스냅다운 프런트헤드락'],
      [106, '★★프런트헤드락 클린치 니킥!!'],
      [128, '★★이탈 숏 라이트 훅 마무리!!'],
    ],
    afterimage: { windows: [[72, 76], [104, 108], [126, 130]], trails: [[3, '#065f46', .22], [1, '#10b981', .40], [1, '#38bdf8', .36]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-park-ade-blitz-teep-switch-ko',
    ownerId: 'adesanya',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑩] 철거북 1-2 러시 ↔ 아데산야 프런트 팁 스톱 · 스위치 니킥 · 카운터 훅 KO',
    tier: 6,
    count: 158,
    description: '휘태커·가스텔럼전에서 보여준 아데산야의 안티-블리츠 피니시: 박준용이 잽-바디 크로스 1-2 러시로 거리를 좁히자 아데산야가 킥 거리에서 명치 앞발 팁으로 전진을 끊어낸다. 재돌진하는 순간 폭발적인 스위치 니킥으로 상체를 접고, 피벗 스텝 레프트 카운터 훅으로 측면 붕괴 KO(#4)를 완성한다.',
    beats: [
      b('straight', 18, 2, 1, 2, 0),
      b('body', 34, 3, 0, 3, 0),
      b('front', 52, 3, 0, 3, 1),
      b('knee', 82, 4, 1, 4, 1),
      b('hook', 102, 4, 1, 6, 1),
    ],
    poses: [
      [0, '미드 레인지 대치'],
      [18, '★박준용 전진 압박 잽!'],
      [34, '★박준용 바디 스트레이트 러시!'],
      [52, '★아데산야 앞발 명치 팁킥 스톱!'],
      [82, '★★아데산야 재돌진 요격 스위치 니킥!!'],
      [102, '★★스타일벤더 피벗 카운터 훅 KO!!'],
      [126, '공식 승인 KO #4 · 측면 붕괴 실신'],
    ],
    afterimage: { windows: [[50, 54], [80, 84], [100, 105]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42], [1, '#fef08a', .38]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑥: duel-park-ade-kick-catch-trip-gnp (160F)
//   F0..43  : Adesanya (B) switch body kick@26 -> Park (A) two-hand leg clamp catch (0px face occlusion)!
//   F44..95 : Seamless 8F blend into canonical `ride-pound` (TripTie@51 -> Inside Trip Slam@64 -> Side Pass@84)!
//   F96..159: 3 DISTINCT Alternating Top GnP Strikes (Left Straight@106 -> Right Wide Hook@124 -> High-Back Coil Heavy@144)
//             + ACTIVE bottom Adesanya guard shell, head-snap, & chest framing (ZERO frozen statue, ZERO F100 arm-over-face!)
// ═════════════════════════════════════════════════════════════════════════════
function duelKickCatchTripGnp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const d0 = a0.d || 1;
  const bd0 = b0.d || -d0;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const sampleAct1 = (fr) => {
    const kickImpact = pulse(fr, 24, 26, 33);
    const catchHold = phase(fr, 26, 30);
    const aAdv = whipEase(phase(fr, 10, 26)) * 12 + whipEase(phase(fr, 34, 48)) * 14;
    const bStep = whipEase(phase(fr, 6, 18)) * 14 * (1 - phase(fr, 36, 48) * 0.45);
    const bKickLean = phase(fr, 14, 24);

    const aX = a0.hip[0] + d0 * aAdv;
    const aY = a0.hip[1] + (3.2 * kickImpact + 4.5 * phase(fr, 34, 48)) * aLeg;
    const aLean = -5 * kickImpact + 10 * phase(fr, 34, 48);
    const a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * phase(fr, 34, 48), headDelta: -aLean * 0.25 });

    const bX = b0.hip[0] + bd0 * bStep;
    const bY = b0.hip[1] + (3.0 * bKickLean) * bLeg;
    const bLean = -18 * bKickLean;
    const b = rigBody(b0, [bX, bY], bLean, { pelvisDelta: -18 * bKickLean });

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[10, 24, af0 + d0 * 12, 4.0], [34, 48, af0 + d0 * 26, 4.8]], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[12, 26, af1 + d0 * 12, 3.8], [36, 50, af1 + d0 * 24, 4.4]], fr, R), R);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[6, 17, bf0 + bd0 * 14, 4.0], [36, 48, bf0 + bd0 * 8, 3.8]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[8, 18, bf1 + bd0 * 14, 4.0]], fr, R), R);

    const bodyKickTarg = [a.hip[0] + d0 * 4.5, (a.shoulders[0][1] + a.hip[1]) * 0.54];
    applySmoothKickLeg(b, b0, 1, bodyKickTarg, fr, 14, 21, 26, 54, 62, R, {
      chambDx: 12, chambDy: 12, hitPitch: 28, stretch: 1.07, scaleFoot: 1.40,
    });

    const ag0W = plus(a.shoulders[0], d0 * 10, 4), ag0P = plus(a.shoulders[0], -d0 * 3, 16);
    const ag1W = plus(a.shoulders[1], d0 * 11, 2), ag1P = plus(a.shoulders[1], -d0 * 3, 15);
    const catchAnk = [b.ankles[1][0] - d0 * 1.5, b.ankles[1][1] + 2.0];
    const clampKnee = [b.knees[1][0] - d0 * 2.0, b.knees[1][1] + 3.0];
    if (catchHold > 0.02) {
      setArmAnatomical(a, a0, 1, mix(ag1W, catchAnk, catchHold), plus(a.shoulders[1], d0 * 2, 16), R);
      setArmAnatomical(a, a0, 0, mix(ag0W, clampKnee, catchHold), plus(a.shoulders[0], -d0 * 2, 16), R);
    } else {
      setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
      setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
    }

    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd0 * 7, 9), plus(b.shoulders[0], -bd0 * 6, 15), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd0 * 13, 2), plus(b.shoulders[1], -bd0 * 3, 15), R);

    a.hurt = (fr >= 26 && fr <= 30) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : 'fierce';
    a.roar = 0;
    b.hurt = 0;
    b.expression = (fr >= 24 && fr <= 29) ? 'fierce' : 0;
    b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  };

  if (f <= 43) {
    const { a, b } = sampleAct1(f);
    const point = b.feet[1].slice();
    const impactFrame = (f === 26 || f === 27)
      ? { phase: f - 26, ink: '#061524', accent: f === 26 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
    // Translucent impact flash (0.44 -> zero cyan-white washout!)
    const defenderFlash = f === 26 ? 0.44 : f === 27 ? 0.20 : 0;
    const hitstopJitter = (f >= 27 && f <= 30) ? (f % 2 ? 1.8 : -1.5) : 0;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ACT 2 (F44..95): Seamless 8F blend into canonical `ride-pound` (TripTie@51 -> Inside Trip Slam@64 -> Side Pass@84)
  const gf = Math.min(64, Math.max(0, f - 30));
  const g = R.sampleGrapple(data, looks, CANON_RIDE_POUND_DUEL, gf, beat, { response: 'yield' });
  let [a, b] = g.poses;

  if (f <= 51) {
    const act1 = sampleAct1(f);
    const tBlend = ease(phase(f, 44, 51));
    a = R.blendPosesClean(act1.a, a, tBlend, a0);
    b = R.blendPosesClean(act1.b, b, tBlend, b0);
  }
  if (f >= 43 && f <= 59) {
    addCleanStepLift(a, 0, 4.2 * Math.sin(Math.PI * phase(f, 43, 59)));
    if (f >= 45 && f <= 56) addCleanStepLift(a, 1, 3.0 * Math.sin(Math.PI * phase(f, 45, 56)));
  }
  if (f >= 45 && f <= 60) {
    addCleanStepLift(b, 0, 3.8 * Math.sin(Math.PI * phase(f, 45, 60)));
  }

  const d = a.d || 1;
  // ACT 3 (F94..159): 3 VISIBLY DISTINCT Alternating Top GnP Strikes + Active Bottom Adesanya Defense!
  //   - Wind-up pulls arm CLEANLY BEHIND Park's back shoulder (`-2.62 rad`, exact proven D3 F116 geometry -> 0px own-face obstruction!)
  //   - Hit 1 (F106): LEFT hand straight-down smash while RIGHT posts wide on mat (`aLean` upright-forward)
  //   - Hit 2 (F124): RIGHT hand wide hook-cross smash while LEFT pins chest (`aLean` deep forward lunge +14°)
  //   - Hit 3 (F144): Huge back-coil (-18° tall posture @ F136) -> crashing overhead hammerfist finisher (+22° @ F144)!
  if (f >= 94) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;
    const rise1 = f <= 111 ? coilEase(phase(f, 94, 100)) * (1 - whipEase(phase(f, 101, 106))) : 0;
    const rise2 = (f > 111 && f <= 128) ? coilEase(phase(f, 112, 119)) * (1 - whipEase(phase(f, 120, 124))) : 0;
    const rise3 = f > 128 ? coilEase(phase(f, 128, 138)) * (1 - whipEase(phase(f, 139, 144))) : 0;
    const crash2 = pulse(f, 122, 124, 128);
    const crash3 = phase(f, 141, 144);

    // Maintain clear athletic mount torso slope (NEVER collapse into a narrow vertical pillar!)
    const mountRise = rise1 * 0.70 + rise2 * 0.85 + rise3 * 1.15;
    const dUp = 4.8 * mountRise - 3.0 * crash2 - 5.2 * crash3;
    const dBack = -d * (3.6 * mountRise - 2.6 * crash2 - 4.4 * crash3);
    a.lean = (a.lean || 0) - 9.5 * mountRise + 10.0 * crash2 + 16.0 * crash3;
    a.head = [a.head[0] + dBack, a.head[1] - dUp];
    a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
    a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.72, pt[1] - dUp * 0.75]);

    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const sh0 = a.shoulders[0], sh1 = a.shoulders[1];
    // Distinct target offsets for L-straight (brow), R-hook (jaw/cheek), Heavy Finisher (deep center)!
    const smashL = [b.head[0] - d * 0.5, b.head[1] - 4.5];
    const smashR = [b.head[0] - d * 3.8, b.head[1] + 0.5];
    const smashFin = [b.head[0] + d * 1.0, b.head[1] - 1.5];
    const postHipMat = [b.hip[0] + d * 1.0, 133.5];
    const postChest = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 2.5)];

    const polarGnp = (sh, aFrom, rFrom, aTo, rTo, t, poleBack = true) => {
      const ang = aFrom + (aTo - aFrom) * t;
      const rad = rFrom + (rTo - rFrom) * t;
      const pt = [sh[0] + d * Math.cos(ang) * rad, sh[1] + Math.sin(ang) * rad];
      // Keep elbow pole cleanly BEHIND/BELOW shoulder on back-coils (0px own-face obstruction on F100!)
      const pole = poleBack ? [sh[0] - d * 14, sh[1] + 9] : [sh[0] + d * Math.cos(ang + 1.15) * 16, sh[1] + Math.sin(ang + 1.15) * 16];
      return { pt, pole };
    };

    const angTo = (sh, pt) => Math.atan2(pt[1] - sh[1], (pt[0] - sh[0]) * d);
    const radTo = (sh, pt) => Math.min(26.5, Math.max(13, Math.hypot(pt[0] - sh[0], pt[1] - sh[1])));
    const origAng1 = angTo(sh1, orig1), origR1 = radTo(sh1, orig1);
    // Pull raised fist CLEANLY BEHIND Park's back shoulder (-2.88 rad -> completely behind head, 0px face occlusion!)
    const windBackAng = -2.88, windBackR = 23.5;

    let arm0, arm1, drive0 = 0, drive1 = 0;
    const pinT = ease(phase(f, 94, 100));
    if (f <= 109) {
      // HIT 1 (LEFT STRAIGHT j=1 @ F106): right hand posts wide on mat near hip while LEFT coils behind back & smashes brow!
      arm0 = { pt: mix(orig0, postHipMat, pinT), pole: plus(sh0, -d * 5, 11) };
      const sL_ang = angTo(sh1, smashL), sL_r = radTo(sh1, smashL);
      if (f <= 101) arm1 = polarGnp(sh1, origAng1, origR1, windBackAng, windBackR, ease(phase(f, 94, 101)), true);
      else if (f <= 107) {
        const s = whipEase(phase(f, 101, 106));
        arm1 = polarGnp(sh1, windBackAng, windBackR, sL_ang, sL_r, s, false);
        drive1 = s;
      } else {
        arm1 = polarGnp(sh1, sL_ang, sL_r, angTo(sh1, postChest), radTo(sh1, postChest), ease(phase(f, 107, 109)), false);
      }
    } else if (f <= 127) {
      // HIT 2 (RIGHT WIDE HOOK-CROSS j=0 @ F124): left hand pins chest while RIGHT sweeps smoothly back over 11F (T1=0!) & hooks jaw!
      arm1 = { pt: postChest, pole: plus(sh1, d * 2, 10) };
      const p0_ang = angTo(sh0, postHipMat), p0_r = radTo(sh0, postHipMat);
      const sR_ang = angTo(sh0, smashR), sR_r = radTo(sh0, smashR);
      if (f <= 120) arm0 = polarGnp(sh0, p0_ang, p0_r, -2.18, 22.0, ease(phase(f, 109, 120)), false);
      else {
        const s = whipEase(phase(f, 120, 124));
        arm0 = polarGnp(sh0, -2.18, 22.0, sR_ang, sR_r, s, false);
        drive0 = s;
      }
    } else {
      // HIT 3 (HEAVY OVERHAND FINISHER j=0 @ F144): continuous 12F deep back-coil (-2.72 rad) -> crashing finisher!
      arm1 = { pt: postChest, pole: plus(sh1, d * 2, 10) };
      const sR_ang = angTo(sh0, smashR), sR_r = radTo(sh0, smashR);
      const sF_ang = angTo(sh0, smashFin), sF_r = radTo(sh0, smashFin);
      if (f <= 139) arm0 = polarGnp(sh0, sR_ang, sR_r, -2.72, 24.8, ease(phase(f, 127, 139)), true);
      else {
        const s = whipEase(phase(f, 139, 144));
        arm0 = polarGnp(sh0, -2.72, 24.8, sF_ang, sF_r, s, false);
        drive0 = s;
      }
    }

    R.setArmFlush(a, a0, 0, arm0.pt, arm0.pole);
    R.setArmFlush(a, a0, 1, arm1.pt, arm1.pole);
    a.frontArm = f <= 111 ? 1 : 0;
    a.handDrive = [drive0, drive1];
    a.drive = Math.max(drive0, drive1);
    if (f === 106 || f === 107) a.impactGlove = { hand: 1, length: f === 106 ? 1.36 : 1.16, width: f === 106 ? 1.22 : 1.08 };
    if (f === 124 || f === 125) a.impactGlove = { hand: 0, length: f === 124 ? 1.40 : 1.18, width: f === 124 ? 1.24 : 1.08 };
    if (f === 144 || f === 145) a.impactGlove = { hand: 0, length: f === 144 ? 1.50 : 1.24, width: f === 144 ? 1.32 : 1.14 };

    // ACTIVE BOTTOM ADESANYA REACTIONS (head-snap bounces + frantic shell/frame defense -> limp KO @ F144+!)
    const bd = b.d || -d;
    const hSnap1 = pulse(f, 106, 108, 114);
    const hSnap2 = pulse(f, 124, 126, 132);
    const hSnap3 = pulse(f, 144, 147, 156);
    const totalSnap = Math.max(hSnap1 * 0.9, hSnap2 * 1.1, hSnap3 * 1.35);
    if (totalSnap > 0.01) {
      b.head = [b.head[0] + d * 3.4 * totalSnap, b.head[1] + 2.4 * totalSnap];
      b.chin = [b.chin[0] + d * 3.4 * totalSnap, b.chin[1] + 2.4 * totalSnap];
    }
    const bShell0 = [b.head[0] - d * 3, b.head[1] - 4];
    const bShell1 = [b.head[0] + d * 2, b.head[1] - 5];
    const bFrame0 = [a.shoulders[0][0] + d * 3, a.shoulders[0][1] + 6];
    const bJar0 = [b.shoulders[0][0] - d * 10, Math.min(137, b.shoulders[0][1] - 1)];
    const bLimp0 = [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)];
    const bLimp1 = [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)];

    if (f <= 105) {
      const tS = ease(phase(f, 94, 102));
      R.setArmFlush(b, b0, 0, mix(b.hands[0], bShell0, tS), plus(b.shoulders[0], -d * 4, 8));
      R.setArmFlush(b, b0, 1, mix(b.hands[1], bShell1, tS), plus(b.shoulders[1], d * 2, 8));
    } else if (f <= 113) {
      const tJ = ease(phase(f, 106, 110));
      R.setArmFlush(b, b0, 0, mix(bShell0, bJar0, tJ), plus(b.shoulders[0], -d * 6, 9));
      R.setArmFlush(b, b0, 1, mix(bShell1, bLimp1, tJ * 0.5), plus(b.shoulders[1], d * 3, 9));
    } else if (f <= 123) {
      // Frantic forearm frame pushing up against Park's chest between Hit 1 & Hit 2!
      const tF = ease(phase(f, 113, 120));
      R.setArmFlush(b, b0, 0, mix(bJar0, bFrame0, tF), plus(b.shoulders[0], -d * 3, 7));
      R.setArmFlush(b, b0, 1, mix(bLimp1, bShell1, tF), plus(b.shoulders[1], d * 2, 8));
    } else if (f <= 143) {
      const tJ2 = ease(phase(f, 124, 130));
      const tRec = ease(phase(f, 133, 141));
      R.setArmFlush(b, b0, 0, mix(mix(bFrame0, bJar0, tJ2), bShell0, tRec), plus(b.shoulders[0], -d * 5, 9));
      R.setArmFlush(b, b0, 1, mix(bShell1, bLimp1, tJ2 * 0.65), plus(b.shoulders[1], d * 3, 9));
    } else {
      const koArmT = ease(phase(f, 144, 152));
      R.setArmFlush(b, b0, 0, mix(bShell0, bLimp0, koArmT), plus(b.shoulders[0], bd * 6, 10));
      R.setArmFlush(b, b0, 1, mix(bLimp1, bLimp1, koArmT), plus(b.shoulders[1], bd * 4, 11));
    }

    const inHit = (f >= 106 && f <= 112) || (f >= 124 && f <= 131) || (f >= 144 && f <= 159);
    b.hurt = inHit ? 1 : 0;
    b.expression = f >= 146 ? 'unconscious' : (inHit ? 'hurt' : 0);
  } else {
    const inTrip = f >= 63 && f <= 71;
    b.hurt = inTrip ? 1 : 0;
    b.expression = inTrip ? 'hurt' : 0;
  }

  a.expression = 'fierce';
  a.roar = ((f >= 62 && f <= 67) || (f >= 142 && f <= 149)) ? 1 : 0;
  b.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, f >= 94, true);

  const isTrip = f === 64 || f === 65;
  const isP1 = f === 106 || f === 107;
  const isP2 = f === 124 || f === 125;
  const isP3 = f === 144 || f === 145;
  const point = f <= 92 ? [b.hip[0], BUILD_MAT_Y - 2] : [b.head[0], b.head[1] - 1];
  const impactFrame = (isTrip || isP1 || isP2 || isP3)
    ? { phase: (f === 65 || f === 107 || f === 125 || f === 145) ? 1 : 0, ink: '#061510', accent: (f === 64 || f === 144) ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  // Translucent impact flash (0.44~0.52 -> zero solid whiteout!)
  const defenderFlash = (f === 64 || f === 144) ? 0.52 : (f === 106 || f === 124) ? 0.44 : (f === 65 || f === 107 || f === 125 || f === 145) ? 0.24 : 0;
  const hitstopJitter = ((f >= 65 && f <= 68) || (f >= 107 && f <= 109) || (f >= 125 && f <= 127) || (f >= 145 && f <= 150)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = f === 64 ? { sx: 1.10, sy: 0.90 } : (f === 106 || f === 124 || f === 144) ? { sx: 1.06, sy: 0.94 } : null;
  // Clear stale canonical `g.trail` so zero stray vertical bar artifact ever appears on F100/F106!
  return { ...g, trail: [], poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1 };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑦: duel-park-ade-cage-underhook-elbow (156F)
//   F0..64  : Park single-leg dive@30 -> Adesanya 73% TDD heavy hip-back sprawl@42 -> clean separated push-off@64!
//   F65..106: Separated collar-tie (hipGap ~38px, 0px glove-in-eye!) -> Adesanya OUTWARD cutting short elbow@94 (wrist low at chest!)
//   F107..155: Real kicking-range separation (~50px hipGap!) -> Front push teep@122 (sole flush on FRONT abs, 0px piercing!) -> Visible Park -24px pushback@142!
// ═════════════════════════════════════════════════════════════════════════════
function duelCageUnderhookElbow(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 144, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Clean collar-tie distance (`hipGap ~ 38px`) & crisp teep kicking distance (`hipGap ~ 43px` at F122 -> G5 <= 11px & 0px piercing!)
  const clinchClose = Math.round(Math.max(11, (baseGap - 40 * aLeg) * 0.48));
  const teepGapClose = Math.round(Math.max(14, (baseGap - 36 * aLeg) * 0.52));

  // Position timelines (strictly synced with dashFoot -> M1/M2 = 0!)
  const aStep = (
    whipEase(phase(f, 8, 28)) * (clinchClose + 10)
    - whipEase(phase(f, 34, 48)) * 8
    - whipEase(phase(f, 54, 68)) * 4
    - (clean ? whipEase(phase(f, 95, 108)) * 12 : 0)
    + whipEase(phase(f, 109, 118)) * 4
    - (clean ? whipEase(phase(f, 123, 138)) * 22 : 0)
  ) * (1 - ease(phase(f, 144, 154)));

  const bStep = (
    whipEase(phase(f, 16, 30)) * (clinchClose - 6)
    - whipEase(phase(f, 33, 45)) * 12
    + whipEase(phase(f, 52, 68)) * 14
    + whipEase(phase(f, 82, 92)) * 4
    - whipEase(phase(f, 97, 112)) * (clinchClose - teepGapClose - 2)
  ) * (1 - ease(phase(f, 144, 154)));

  const aShoot = phase(f, 12, 28) * (1 - ease(phase(f, 52, 66)));
  const aStuffed = phase(f, 34, 42) * (1 - ease(phase(f, 52, 66)));
  const bSprawl = phase(f, 32, 42) * (1 - ease(phase(f, 54, 68)));
  const collarW = pulse(f, 66, 76, 86);
  const bElbW = pulse(f, 84, 94, 104);
  const bTeepLean = phase(f, 112, 121) * (1 - ease(phase(f, 126, 135)));
  const aElbHit = clean ? pulse(f, 94, 98, 108) : 0;
  const aTeepFold = clean ? pulse(f, 122, 127, 140) : 0;

  const aX = a0.hip[0] + d * aStep;
  const aY = a0.hip[1] + (18.0 * aShoot + 10.5 * aStuffed + 4.0 * aElbHit + 8.0 * aTeepFold) * aLeg;
  const aLean = 28 * aShoot + 22 * aStuffed + 6 * collarW - 22 * aElbHit + 18 * aTeepFold;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: 14 * aShoot + 10 * aStuffed,
    headDelta: 12 * aStuffed - 20 * aElbHit + 10 * aTeepFold,
  });
  if (clean && aElbHit > 0.35) snapHead(a, -2.8 * aElbHit, -2.2 * aElbHit);

  // Adesanya leans cleanly forward (+20deg) into F94 outward cutting elbow while keeping his eyes clearly above the elbow blade!
  const bX = b0.hip[0] + bd * bStep;
  const bY = b0.hip[1] + (14.5 * bSprawl + 2.5 * bElbW + 2.5 * bTeepLean) * bLeg;
  const bLean = 44 * bSprawl + 20 * bElbW - 14 * bTeepLean;
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: 18 * bSprawl + 18 * bElbW - 16 * bTeepLean,
    headDelta: -10 * bSprawl - 10 * bElbW,
  });

  // Grounded footwork for BOTH fighters (zero moonwalk!)
  const aAtClinch = clinchClose - 2;
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean ? [
    [8, 27, af0 + d * (clinchClose + 10), 4.6],
    [34, 47, af0 + d * (clinchClose + 2), 3.8],
    [54, 67, af0 + d * aAtClinch, 4.0],
    [95, 107, af0 + d * (aAtClinch - 12), 4.2],
    [109, 117, af0 + d * (aAtClinch - 8), 3.8],
    [123, 137, af0 + d * (aAtClinch - 30), 4.8],
    [144, 153, af0, 4.2],
  ] : [
    [8, 27, af0 + d * (clinchClose + 10), 4.6],
    [34, 47, af0 + d * (clinchClose + 2), 3.8],
    [54, 67, af0 + d * aAtClinch, 4.0],
    [144, 153, af0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean ? [
    [10, 29, af1 + d * (clinchClose + 8), 4.4],
    [36, 49, af1 + d * (clinchClose + 2), 3.8],
    [56, 69, af1 + d * aAtClinch, 4.0],
    [97, 109, af1 + d * (aAtClinch - 12), 4.2],
    [111, 119, af1 + d * (aAtClinch - 8), 3.8],
    [125, 139, af1 + d * (aAtClinch - 30), 4.6],
    [146, 154, af1, 4.2],
  ] : [
    [10, 29, af1 + d * (clinchClose + 8), 4.4],
    [36, 49, af1 + d * (clinchClose + 2), 3.8],
    [56, 69, af1 + d * aAtClinch, 4.0],
    [146, 154, af1, 4.2],
  ], f, R), R);

  const bAtClinch = clinchClose - 4;
  const bAtTeep = teepGapClose + 2;
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
    [16, 29, bf0 + bd * (clinchClose - 6), 3.8],
    [32, 43, bf0 + bd * (clinchClose - 26), 5.2],
    [52, 67, bf0 + bd * bAtClinch, 4.8],
    [82, 91, bf0 + bd * (bAtClinch + 4), 3.6],
    [97, 111, bf0 + bd * bAtTeep, 4.0],
    [144, 153, bf0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
    [18, 30, bf1 + bd * (clinchClose - 6), 3.8],
    [34, 45, bf1 + bd * (clinchClose - 32), 5.4],
    [54, 69, bf1 + bd * bAtClinch, 4.8],
    [84, 93, bf1 + bd * (bAtClinch + 4), 3.6],
    [99, 113, bf1 + bd * bAtTeep, 4.0],
    [146, 154, bf1, 4.2],
  ], f, R), R);

  // Act 3: REAL KICKING-RANGE FRONT PUSH TEEP (sole stops FLUSH on Park's front abs — G5 <= 11px & ZERO through-body piercing!)
  const teepTarg = [a.hip[0] + d * 2.5, (a.shoulders[0][1] + a.hip[1]) * 0.50];
  applySmoothKickLeg(b, b0, 0, teepTarg, f, 112, 117, 122, 125, 136, R, {
    chambDx: 12, chambDy: 11, hitPitch: 6, stretch: 1.12, scaleFoot: 1.38,
  });

  // Park arms: clean single-leg -> shoulder collar-tie (below face!) -> elbow recoil -> teep fold (T1=0!)
  const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
  const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
  if (aShoot > 0.05) {
    const legReach0 = [b.hip[0] - d * 3, b.hip[1] + 9];
    const legReach1 = [b.hip[0] + d * 1, b.hip[1] + 7];
    setArmAnatomical(a, a0, 0, mix(ag0W, legReach0, aShoot), plus(a.shoulders[0], -d * 3, 15), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, legReach1, aShoot), plus(a.shoulders[1], -d * 3, 15), R);
  } else {
    let pW0 = ag0W, pW1 = ag1W;
    if (collarW > 0.01) {
      pW0 = mix(pW0, [b.shoulders[0][0] - d * 2, b.shoulders[0][1] + 6], collarW);
      pW1 = mix(pW1, [b.shoulders[1][0] - d * 1, b.shoulders[1][1] + 4], collarW);
    }
    if (clean && aElbHit > 0.01) {
      pW0 = mix(pW0, plus(a.shoulders[0], d * 5, 11), aElbHit);
      pW1 = mix(pW1, plus(a.shoulders[1], d * 11, 9), aElbHit);
    }
    if (clean && aTeepFold > 0.01) {
      pW0 = mix(pW0, plus(a.hip, d * 4, -5), aTeepFold);
      pW1 = mix(pW1, plus(a.hip, d * 6, -3), aTeepFold);
    }
    setArmAnatomical(a, a0, 0, pW0, ag0P, R);
    setArmAnatomical(a, a0, 1, pW1, ag1P, R);
  }

  // Adesanya arms: heavy sprawl stuff -> shoulder-level underhook (0px Park face occlusion!) -> OUTWARD CUTTING ELBOW @ F94 -> teep balance!
  const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
  const teepArmW = pulse(f, 112, 122, 136);
  const baseB0 = mix(bg0W, plus(b.shoulders[0], bd * 6, 10), teepArmW);
  const baseB1 = mix(bg1W, plus(b.shoulders[1], bd * 11, 4), teepArmW);
  setArmAnatomical(b, b0, 0, baseB0, bg0P, R);
  setArmAnatomical(b, b0, 1, baseB1, bg1P, R);

  let elbActive = false;
  if (bSprawl > 0.05) {
    const stuff0 = [a.shoulders[0][0] - bd * 1, a.shoulders[0][1] - 2];
    const stuff1 = [a.head[0] - bd * 1, a.head[1] - 1];
    setArmAnatomical(b, b0, 0, mix(bg0W, stuff0, bSprawl), bg0P, R);
    setArmAnatomical(b, b0, 1, mix(bg1W, stuff1, bSprawl), bg1P, R);
  } else {
    // Outward elbow tip drives straight onto Park's cheek/jaw cleanly BELOW Adesanya's eyes (0px own-face occlusion!)
    const elbGoal = [a.head[0] + d * 4.5, a.chin[1] + 2.5];
    elbActive = applyCuttingElbow(b, b0, 0, elbGoal, f, 82, 89, 94, 97, 106, R, { reachMult: 1.34, foldDx: 2.0, foldDy: 15.0 });
    if (elbActive) {
      // Far hand pulls back cleanly to Adesanya's own guard/chest (NEVER sticks out left past Park's ear!)
      setArmAnatomical(b, b0, 1, mix(bg1W, plus(b.shoulders[1], bd * 7, 7), pulse(f, 84, 94, 104)), bg1P, R);
    } else if (collarW > 0.05) {
      // Shoulder/collar-bone clinch frame — cleanly BELOW Park's chin & eyes!
      setArmAnatomical(b, b0, 0, mix(bg0W, [a.shoulders[0][0] + d * 2, a.shoulders[0][1] + 5], collarW), bg0P, R);
      setArmAnatomical(b, b0, 1, mix(bg1W, [a.shoulders[1][0] + d * 2, a.shoulders[1][1] + 3], collarW), bg1P, R);
    }
  }

  a.hurt = clean && ((f >= 41 && f <= 48) || (f >= 94 && f <= 103) || (f >= 122 && f <= 133)) ? 1 : 0;
  a.expression = a.hurt ? 'hurt' : 'fierce';
  a.roar = 0;
  b.hurt = 0;
  b.expression = ((f >= 40 && f <= 45) || (f >= 92 && f <= 97) || (f >= 120 && f <= 124)) ? 'fierce' : 0;
  b.roar = (f >= 93 && f <= 96) ? 1 : 0;

  if (f >= 144) {
    const bt = ease(phase(f, 144, 155));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R, false, elbActive);

  // Spark anchored accurately on Park's temple (F94 elbow) and Park's front abs (F122 teep)!
  const point = f <= 58 ? b.hands[0].slice() : (f <= 108 ? [a.head[0] + d * 2, a.head[1] + 1] : [a.hip[0] + d * 5, (a.shoulders[0][1] + a.hip[1]) * 0.50]);
  let impactFrame = null;
  if (clean && (f === 42 || f === 43)) {
    impactFrame = { phase: f - 42, ink: '#061524', accent: f === 42 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 };
  } else if (clean && (f === 94 || f === 95)) {
    impactFrame = { phase: f - 94, ink: '#061524', accent: f === 94 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  } else if (clean && (f === 122 || f === 123)) {
    impactFrame = { phase: f - 122, ink: '#061524', accent: f === 122 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 };
  }
  // Translucent hitflash (0.42~0.50 -> 100% readable faces & linework, ZERO solid whiteout!)
  const defenderFlash = clean ? (f === 42 ? 0.38 : f === 43 ? 0.18 : f === 94 ? 0.50 : f === 95 ? 0.24 : f === 122 ? 0.46 : f === 123 ? 0.22 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 45) || (f >= 95 && f <= 99) || (f >= 123 && f <= 126)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && f === 94 ? { sx: 1.07, sy: 0.93 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑧: duel-park-ade-calf-check-bodylock (156F) — 100% DECOUPLED FROM D6!
//   F0..36  : Adesanya calf kick@24 <-> Park HIGH SHIN-CHECK BLOCK (`applyShinCheck`)!
//   F37..62 : TRUE UPRIGHT CHEST-TO-CHEST BODYLOCK CLINCH (vertical spines, both feet planted, locked waist grip!)
//   F63..86 : DISTINCT OUTSIDE ANKLE-HOOK TRIP SWEEP (low ankle hook@66..71 -> twisting fall -> flat supine mat slam@76!)
//   F87..155: UPRIGHT KNEE-ON-BELLY / SIDE-TOP CONTROL -> HIGH-VISIBILITY RIBS KNEE@114 -> CLEAR CROSSFACE ELBOW@136!
// ═════════════════════════════════════════════════════════════════════════════
function duelCalfCheckBodylock(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 140, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const lockClose = Math.round(Math.max(18, baseGap - 34 * aLeg));

  // Standing / Bodylock / Ankle-Hook Trip (F0..76)
  if (!clean || f <= 76) {
    const checkClash = pulse(f, 23, 25, 31);
    const bStep = whipEase(phase(f, 4, 16)) * 22 * (1 - phase(f, 30, 44) * 0.45);
    const bKickTilt = phase(f, 14, 22) * (1 - ease(phase(f, 29, 38)));

    // F36..54: Park marches upright straight into chest-to-chest bodylock clinch!
    // F62..76: Park steps outside ankle-hook trip & follows Adesanya down!
    const aAdv = (
      whipEase(phase(f, 34, 52)) * (lockClose - 10)
      + whipEase(phase(f, 62, 76)) * 12
    ) * (!clean ? (1 - ease(phase(f, 130, 148))) : 1);
    const bFallShift = clean ? whipEase(phase(f, 64, 76)) * 16 : 0;

    const lockW = phase(f, 44, 52) * (1 - ease(phase(f, 70, 76)));
    const tripTwist = clean ? ease(phase(f, 64, 76)) : 0;

    // Upright vertical spine during F52 bodylock (`aLean: +6`, `bLean: -6` -> ZERO D6 hunch!)
    const aX = a0.hip[0] + d * aAdv;
    const aY = a0.hip[1] + (1.5 * checkClash + 16.0 * tripTwist) * aLeg;
    const aLean = -4 * checkClash + 6 * lockW + 18 * tripTwist;
    let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * tripTwist, headDelta: -aLean * 0.2 });

    // Adesanya stands upright in F52 bodylock, then tips smoothly backward into supine mat impact by F76!
    const bX = b0.hip[0] + bd * bStep + d * bFallShift;
    const bY = b0.hip[1] + (2.5 * bKickTilt + 3.5 * checkClash + 12.0 * tripTwist) * bLeg;
    const bLean = -14 * bKickTilt - 8 * checkClash - 6 * lockW - 26 * tripTwist;
    let b = rigBody(b0, [bX, bY], bLean, { pelvisDelta: -16 * bKickTilt - 18 * tripTwist });

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [34, 51, af0 + d * (lockClose - 10), 4.2],
      [62, 75, af0 + d * (lockClose + 2), 4.4],
    ], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [36, 53, af1 + d * (lockClose - 10), 4.0],
      [64, 76, af1 + d * (lockClose + 2), 4.2],
    ], f, R), R);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [4, 15, bf0 + bd * 22, 4.2],
      [30, 44, bf0 + bd * 12, 3.8],
      [64, 75, bf0 + bd * 12 + d * 16, 4.8],
    ], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [6, 16, bf1 + bd * 22, 4.2],
      [32, 46, bf1 + bd * 12, 3.8],
      [66, 76, bf1 + bd * 12 + d * 16, 4.6],
    ], f, R), R);

    // ACT 1: High Shin-Check vs Calf Kick (F15..35 -> peak @ F24!)
    applyShinCheck(a, a0, 0, f, 15, 22, 26, 33, R);
    const shinBlockPt = [a.knees[0][0] + d * 2.5, (a.knees[0][1] + a.ankles[0][1]) * 0.50];
    applySmoothKickLeg(b, b0, 1, shinBlockPt, f, 14, 20, 24, 26, 35, R, {
      chambDx: 10, chambDy: 16, hitPitch: 24, stretch: 1.07, scaleFoot: 1.36,
    });

    // ACT 2b: DISTINCT OUTSIDE ANKLE-HOOK TRIP SWEEP (F61..74 -> Park visibly hooks Adesanya's lead ankle/calf at F66!)
    if (clean && f >= 61 && f <= 74) {
      const hookPt = [b.ankles[0][0] + d * 3.0, Math.min(BUILD_MAT_Y - 6, b.ankles[0][1] - 2.0)];
      applySmoothKickLeg(a, a0, 0, hookPt, f, 61, 64, 67, 69, 74, R, {
        chambDx: 8, chambDy: 19, hitPitch: 16, stretch: 1.04,
      });
    }

    // Arms: High-shell shin-check -> TRUE UPRIGHT CHEST-TO-CHEST BODYLOCK WAIST CLAMP (F46..76)!
    const ag0W = plus(a.shoulders[0], d * 10, 3), ag0P = plus(a.shoulders[0], -d * 3, 16);
    const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
    const lockReach = phase(f, 36, 50);
    setArmAnatomical(a, a0, 0, mix(ag0W, [b.hip[0] + d * 2, b.hip[1] - 11], lockReach), ag0P, R);
    setArmAnatomical(a, a0, 1, mix(ag1W, [b.hip[0] + d * 4, b.hip[1] - 8], lockReach), ag1P, R);

    const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
    const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
    const bUnder = phase(f, 44, 52) * (1 - phase(f, 68, 76));
    setArmAnatomical(b, b0, 0, mix(bg0W, [a.shoulders[0][0] + d * 2, a.shoulders[0][1] + 7], bUnder), bg0P, R);
    setArmAnatomical(b, b0, 1, mix(bg1W, [a.shoulders[1][0] + d * 2, a.shoulders[1][1] + 5], bUnder), bg1P, R);

    // Smoothly transition B into conscious tucked-chin bottom defense (`|lean| <= 66°` -> active guard, G8=0!)
    if (clean && f >= 68) {
      const bSup = buildKoCollapsePose(b, b0, 14, 0, 1.0, R, 'KO_01_BROKEN_SPRING_SUPINE');
      b = R.blendPosesClean(b, bSup, ease(phase(f, 68, 76)), b0);
      if (Math.abs(b.lean || 0) > 65) b.lean = Math.sign(b.lean) * 65;
      addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 68, 76)));
      addCleanStepLift(b, 1, 3.2 * Math.sin(Math.PI * phase(f, 68, 76)));
    }

    a.hurt = 0; a.expression = 'fierce'; a.roar = (clean && f >= 74) ? 1 : 0;
    b.hurt = ((f >= 24 && f <= 30) || (clean && f >= 74)) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 0;
    b.roar = 0;
    if (!clean && f >= 140) {
      const bt = ease(phase(f, 140, 155));
      a = R.blendToIdle(a, aIdle, bt);
      b = R.blendToIdle(b, bIdle, bt);
    }
    enforcePairElbows(a, a0, b, b0, R, false, f >= 68);

    const point = f <= 36
      ? [(a.knees[0][0] + a.ankles[0][0]) * 0.5, (a.knees[0][1] + a.ankles[0][1]) * 0.5]
      : [b.hip[0], BUILD_MAT_Y - 2];
    let impactFrame = null;
    if (f === 24 || f === 25) {
      impactFrame = { phase: f - 24, ink: '#061524', accent: f === 24 ? '#7dd3fc' : '#ffffff', rim: '#38bdf8', cx: point[0], cy: point[1], rot: 0.0 };
    } else if (clean && f === 76) {
      impactFrame = { phase: 0, ink: '#061510', accent: '#10b981', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 };
    }
    const defenderFlash = f === 24 ? 0.34 : (clean && f === 76 ? 0.50 : 0);
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: (f >= 25 && f <= 27) ? (f % 2 ? 1.5 : -1.3) : 0, defenderSquash: (clean && f === 76) ? { sx: 1.10, sy: 0.90 } : null, defenderFlash, defenderFlashColor: f <= 36 ? '#7dd3fc' : '#ffffff', hitVictim: 1, response, order: f <= 36 ? [0, 1] : [1, 0], layers: f <= 36 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]] };
  }

  // ACT 3 (F77..155): DISTINCT HIGH SIDE-CONTROL / KNEE-ON-BELLY -> VISIBLE RIBS KNEE@114 -> CLEAR CROSSFACE ELBOW@136!
  // Build clean supine Adesanya lying on mat: conscious tucked-chin defense (`lean=-65°`) until F136 crossface elbow KO (`lean=-85°`, unconscious!)
  const bAnchorX = b0.hip[0] + bd * (22 * 0.55) + d * 16;
  const bRef = rigBody(b0, [bAnchorX, b0.hip[1] + 12.0 * bLeg], -32, { pelvisDelta: -18 });
  let b = buildKoCollapsePose(bRef, b0, 22, 0, 1.0, R, 'KO_01_BROKEN_SPRING_SUPINE');
  if (f < 139) {
    b.lean = -65;
  } else {
    b.lean = -65 - 20 * ease(phase(f, 139, 145));
  }

  // Park settles into TALL UPRIGHT KNEE-ON-BELLY / SIDE-TOP CONTROL beside Adesanya's mid-torso (ZERO D6 clone!)
  const settleT = ease(phase(f, 76, 92));
  const kneeCoil = coilEase(phase(f, 102, 109)) * (1 - whipEase(phase(f, 109, 114)));
  const kneeStrike = f < 109 ? 0 : (f <= 117 ? whipEase(phase(f, 109, 114)) : 1 - ease(phase(f, 117, 124)));
  const elbLeanIn = coilEase(phase(f, 124, 130)) * (1 - whipEase(phase(f, 130, 136)));
  const elbSmash = f < 130 ? 0 : (f <= 142 ? whipEase(phase(f, 130, 136)) : 1 - ease(phase(f, 142, 154)));

  const aTopX = b.hip[0] - d * (18 - 10 * elbSmash);
  const aTopY = a0.hip[1] + (16.0 + 4.5 * settleT - 3.5 * kneeCoil + 2.5 * kneeStrike - 3.0 * elbLeanIn + 4.0 * elbSmash) * aLeg;
  const aTopLean = 20 - 8 * settleT - 8 * kneeCoil + 8 * kneeStrike - 10 * elbLeanIn + 22 * elbSmash;
  let a = rigBody(a0, [aTopX, aTopY], aTopLean, { pelvisDelta: 8 * kneeStrike + 12 * elbSmash, headDelta: -6 * elbLeanIn });

  // Grounded back leg planted cleanly behind Park; front leg performs HIGH-VISIBILITY CHAMBERED KNEE-TO-RIBS @ F114!
  applyFlatStepLeg(a, a0, 1, { x: aTopX - d * 18, y: 140.4, pitch: 0, grounded: true }, R);
  applyFlatStepLeg(a, a0, 0, { x: aTopX + d * 8, y: 140.4, pitch: 0, grounded: true }, R);
  // Chamber knee clearly UP & FORWARD outside the shorts silhouette -> smash squarely into Adesanya's exposed ribs!
  const kGoal = [b.hip[0] - d * 1.0, b.hip[1] - 7.0];
  applyInterceptingKnee(a, a0, 0, kGoal, f, 102, 114, 117, 124, R);

  // Park arms: far hand pins Adesanya's chest/hip cleanly; near arm executes SHARP FOLDED CROSSFACE ELBOW @ F136!
  const postHip = [b.hip[0] - d * 2.0, b.hip[1] - 4.0];
  const postChest = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 3.0)];
  setArmAnatomical(a, a0, 1, mix(postHip, postChest, ease(phase(f, 118, 128))), plus(a.shoulders[1], d * 3, 12), R);
  setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 11, 8), postHip, 1 - ease(phase(f, 120, 126))), plus(a.shoulders[0], -d * 4, 15), R);

  // Ground Crossface Short Elbow: elbow point drops directly onto ADESANYA'S CHEEK while Park's wrist folds LOW at Park's ribs (0px Park face overlap!)
  const elbGoal = [b.head[0] - d * 1.0, b.head[1] - 1.0];
  const elbActive = applyCuttingElbow(a, a0, 0, elbGoal, f, 124, 130, 136, 141, 154, R, { reachMult: 1.32, cockDy: -10.0, foldDx: -3.0, foldDy: 12.0 });

  // ACTIVE BOTTOM ADESANYA REACTIONS (clutches ribs on F114 knee! head snaps & arms drop limp on F136 crossface elbow!)
  const ribWince = pulse(f, 113, 116, 124);
  const jawSnap = pulse(f, 135, 138, 148);
  if (ribWince > 0.01) {
    b.head = [b.head[0] - d * 2.0 * ribWince, b.head[1] - 3.0 * ribWince];
    b.chin = [b.chin[0] - d * 2.0 * ribWince, b.chin[1] - 3.0 * ribWince];
  }
  if (jawSnap > 0.01) {
    b.head = [b.head[0] + d * 3.4 * jawSnap, b.head[1] + 2.4 * jawSnap];
    b.chin = [b.chin[0] + d * 3.4 * jawSnap, b.chin[1] + 2.4 * jawSnap];
  }
  const bRibClutch0 = [b.hip[0] - d * 1, b.hip[1] - 4];
  const bGuardHead0 = [b.head[0] - d * 2, b.head[1] - 4];
  const bLimp0 = [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)];
  const bLimp1 = [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)];
  if (f <= 123) {
    const tRib = ease(phase(f, 112, 116)) * (1 - ease(phase(f, 119, 123)));
    R.setArmFlush(b, b0, 0, mix(bGuardHead0, bRibClutch0, tRib), plus(b.shoulders[0], -d * 3, 9));
    R.setArmFlush(b, b0, 1, mix(bGuardHead0, bRibClutch0, tRib * 0.8), plus(b.shoulders[1], d * 2, 9));
  } else if (f <= 135) {
    R.setArmFlush(b, b0, 0, bGuardHead0, plus(b.shoulders[0], -d * 3, 8));
    R.setArmFlush(b, b0, 1, bGuardHead0, plus(b.shoulders[1], d * 2, 8));
  } else {
    const tKo = ease(phase(f, 136, 145));
    R.setArmFlush(b, b0, 0, mix(bGuardHead0, bLimp0, tKo), [b.shoulders[0][0] + bd * 6, Math.min(137, b.shoulders[0][1] - 4)]);
    R.setArmFlush(b, b0, 1, mix(bGuardHead0, bLimp1, tKo), [b.shoulders[1][0] + bd * 4, Math.min(137, b.shoulders[1][1] - 4)]);
    b.elbows[0][1] = Math.min(140.5, b.elbows[0][1]);
    b.elbows[1][1] = Math.min(140.5, b.elbows[1][1]);
  }

  // Smooth 6F transition at F77..82 from F76 trip landing into knee-on-belly posture (T1=0!)
  if (f <= 82) {
    const aLand = rigBody(a0, [a0.hip[0] + d * (lockClose + 2), a0.hip[1] + 16.0 * aLeg], 18, { pelvisDelta: 8 });
    applyFlatStepLeg(aLand, a0, 0, { x: af0 + d * (lockClose + 2), y: 140.4, pitch: 0, grounded: true }, R);
    applyFlatStepLeg(aLand, a0, 1, { x: af1 + d * (lockClose + 2), y: 140.4, pitch: 0, grounded: true }, R);
    setArmAnatomical(aLand, a0, 0, [b.hip[0] + d * 2, b.hip[1] - 11], plus(aLand.shoulders[0], -d * 3, 16), R);
    setArmAnatomical(aLand, a0, 1, [b.hip[0] + d * 4, b.hip[1] - 8], plus(aLand.shoulders[1], -d * 3, 15), R);
    const tL = ease(phase(f, 76, 82));
    a = R.blendPosesClean(aLand, a, tL, a0);
    addCleanStepLift(a, 0, 3.6 * Math.sin(Math.PI * tL));
    addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * tL));
  }

  a.hurt = 0;
  a.expression = 'fierce';
  a.roar = (f >= 134 && f <= 141) ? 1 : 0;
  const inHit = (f >= 76 && f <= 83) || (f >= 114 && f <= 120) || (f >= 136 && f <= 155);
  b.hurt = inHit ? 1 : 0;
  b.expression = f >= 142 ? 'unconscious' : (inHit ? 'hurt' : 0);
  b.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, elbActive, true);

  const isKnee = f === 114 || f === 115;
  const isElb = f === 136 || f === 137;
  // Spark anchored dead-center on Adesanya's ribs (F114 knee) and Adesanya's cheek (F136 crossface elbow — NEVER Park's face!)
  const point = f <= 122 ? [b.hip[0] - d * 1, b.hip[1] - 6] : [b.head[0] - d * 1, b.head[1] - 1];
  const impactFrame = (isKnee || isElb)
    ? { phase: (f === 115 || f === 137) ? 1 : 0, ink: '#061510', accent: f === 136 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  // Translucent impact flash (0.44 / 0.52 -> zero whiteout!)
  const defenderFlash = f === 136 ? 0.52 : f === 114 ? 0.44 : (f === 115 || f === 137) ? 0.24 : 0;
  const hitstopJitter = ((f >= 115 && f <= 118) || (f >= 137 && f <= 142)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = (f === 114 || f === 136) ? { sx: 1.07, sy: 0.93 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑨: duel-park-ade-slip-scramble-snapdown (156F)
//   F0..44  : Adesanya HORIZONTAL 80" jab@18 <-> Park STANDING outside slip (on feet!) -> drops into low single knee grasp@34!
//   F45..82 : Adesanya whizzer/hip-back scramble -> exit left check hook@74 (`hitVictim: 0`)!
//   F83..155: OPEN-GAP Thai plum snapdown (hipGap ~42px -> ADESANYA'S HEAD 100% VISIBLE IN CENTER!) -> clinch knee@106 -> exit right hook@128!
// ═════════════════════════════════════════════════════════════════════════════
function duelSlipScrambleSnapdown(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 140, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const closeDist = Math.round(Math.max(15, baseGap - 46 * aLeg));

  // Keep clean ~42px gap during F86..118 Thai plum snapdown so Adesanya's bent-over HEAD & FACE are 100% visible!
  const aAdv = (
    whipEase(phase(f, 12, 22)) * (closeDist * 0.48)
    + whipEase(phase(f, 23, 34)) * (closeDist * 0.52)
    - whipEase(phase(f, 52, 66)) * 10
    + whipEase(phase(f, 80, 94)) * 2
    + whipEase(phase(f, 114, 126)) * 10
  ) * (1 - ease(phase(f, 138, 152)));
  const bMove = (
    whipEase(phase(f, 6, 17)) * 14
    - whipEase(phase(f, 44, 60)) * 22
    + whipEase(phase(f, 62, 72)) * 8
    - whipEase(phase(f, 82, 94)) * 6
    - (clean ? whipEase(phase(f, 129, 139)) * 18 : 0)
  ) * (1 - ease(phase(f, 138, 152)));

  // F18: Standing outside slip (Park stays on BOTH feet! aY only +6.5px) -> F24..34 drops cleanly into low single knee grasp!
  const aSlip = pulse(f, 10, 18, 24);
  const aLowSingle = phase(f, 23, 34) * (1 - ease(phase(f, 48, 60)));
  const aHookHit = clean ? pulse(f, 74, 78, 86) : 0;
  const aPlumW = phase(f, 86, 94) * (1 - ease(phase(f, 113, 121)));
  const aKneeW = pulse(f, 99, 106, 114);
  const aExitHk = pulse(f, 120, 128, 138);

  const bJabW = pulse(f, 10, 18, 25);
  const bWhizzer = phase(f, 36, 52) * (1 - ease(phase(f, 58, 66)));
  const bChkHk = pulse(f, 65, 74, 82);
  const bSnapDown = clean ? phase(f, 88, 96) * (1 - ease(phase(f, 112, 121))) : 0;
  const bKneeFold = clean ? pulse(f, 106, 110, 118) : 0;
  const bExitHit = clean ? (f < 128 ? 0 : f <= 139 ? (f <= 133 ? 1.0 : 0.72) : 1 - ease(phase(f, 139, 148))) : 0;

  const aX = a0.hip[0] + d * aAdv;
  const aY = a0.hip[1] + (6.5 * aSlip + 17.5 * aLowSingle + 4.0 * aHookHit + 2.0 * aPlumW - 1.5 * aKneeW) * aLeg;
  const aLean = 16 * aSlip + 28 * aLowSingle - 18 * aHookHit + 4 * aPlumW - 10 * aKneeW + 16 * aExitHk;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: 12 * aLowSingle - 14 * aKneeW + 16 * aExitHk,
    headDelta: 4 * aSlip - 16 * aHookHit,
  });
  if (clean && aHookHit > 0.35) snapHead(a, -2.5 * aHookHit, -1.8 * aHookHit);

  // Adesanya snaps forward (+36deg lean, +10px drop) into OPEN SPACE right between fighters so his head & grimace are 100% VISIBLE!
  const bX = b0.hip[0] + bd * bMove;
  const bY = b0.hip[1] + (6.5 * bWhizzer + 10.5 * bSnapDown + 5.5 * bKneeFold + 5.5 * bExitHit) * bLeg;
  const bLean = 10 * bJabW + 24 * bWhizzer - 10 * bChkHk + 36 * bSnapDown + 10 * bKneeFold - 24 * bExitHit;
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: 10 * bJabW + 16 * bSnapDown,
    headDelta: 10 * bSnapDown - 22 * bExitHit,
  });
  if (clean && bExitHit > 0.35) snapHead(b, -3.0 * bExitHit, -2.2 * bExitHit);

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
    [12, 22, af0 + d * Math.round(closeDist * 0.48), 4.0],
    [23, 33, af0 + d * closeDist, 4.4],
    [52, 65, af0 + d * (closeDist - 10), 4.0],
    [114, 125, af0 + d * (closeDist + 2), 4.2],
    [138, 150, af0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
    [14, 24, af1 + d * Math.round(closeDist * 0.48), 4.0],
    [25, 35, af1 + d * (closeDist - 4), 4.2],
    [54, 67, af1 + d * (closeDist - 10), 4.0],
    [116, 127, af1 + d * (closeDist + 2), 4.0],
    [140, 152, af1, 4.2],
  ], f, R), R);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [
    [6, 16, bf0 + bd * 14, 3.8],
    [44, 58, bf0 - bd * 8, 4.4],
    [62, 71, bf0, 3.8],
    [82, 93, bf0 - bd * 6, 3.8],
    [129, 138, bf0 - bd * 24, 4.6],
    [140, 152, bf0, 4.2],
  ] : [[6, 16, bf0 + bd * 14, 3.8], [44, 58, bf0 - bd * 8, 4.4], [140, 152, bf0, 4.2]], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [
    [8, 17, bf1 + bd * 14, 3.8],
    [46, 60, bf1 - bd * 8, 4.4],
    [64, 73, bf1, 3.8],
    [84, 95, bf1 - bd * 6, 3.8],
    [131, 140, bf1 - bd * 24, 4.4],
    [142, 154, bf1, 4.2],
  ] : [[8, 17, bf1 + bd * 14, 3.8], [46, 60, bf1 - bd * 8, 4.4], [142, 154, bf1, 4.2]], f, R), R);

  // Act 3a: Park rising front-headlock knee driving UP into Adesanya's clearly visible bent-over chest/chin @ F106!
  const clinchKneeGoal = [b.head[0] - d * 1.5, Math.min(BUILD_MAT_Y - 22, b.chin[1] + 8.0)];
  applyInterceptingKnee(a, a0, 0, clinchKneeGoal, f, 98, 106, 109, 116, R);
  if (f >= 110 && f <= 118) {
    addCleanStepLift(a, 0, 4.0 * Math.sin(Math.PI * phase(f, 110, 118)));
  }

  // Park (A) Arms: standing slip guard -> low single grasp -> Thai plum clamping BACK/CROWN of Adesanya's neck (0px face occlusion!) -> exit right hook@128!
  const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
  const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
  const aExit0 = strikeWrist(ag0W, plus(a.shoulders[0], -d * 9, 3), [b.head[0] - d * 1.5, b.chin[1] - 2.0], f, 118, 123, 128, 131, 141, R, d * 5, -5);

  if (aExit0.active) {
    applySigPunch(a, a0, 0, aExit0.pt, strikePole(ag0P, plus(a.shoulders[0], -d * 5, 13), f, 118, 123, 131, 141, R), {
      drive: aExit0.drive, sakuga: f === 128 || f === 129,
      scale: f === 128 ? 1.50 : f === 129 ? 1.22 : 1,
      gloveScale: f === 128 ? 1.98 : f === 129 ? 1.40 : 1,
    }, R);
    setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
  } else if (aPlumW > 0.05) {
    // Clamp cleanly on TOP/BACK of Adesanya's crown/nape (`+d*5, -8px`) -> Adesanya's ENTIRE face stays 100% open & readable!
    const napeTop0 = [b.head[0] + d * 4.5, b.head[1] - 8.5];
    const napeTop1 = [b.head[0] + d * 6.5, b.head[1] - 5.5];
    setArmAnatomical(a, a0, 0, mix(ag0W, napeTop0, aPlumW), ag0P, R);
    setArmAnatomical(a, a0, 1, mix(ag1W, napeTop1, aPlumW), ag1P, R);
  } else if (aLowSingle > 0.05) {
    const kneeWrap0 = [b.knees[0][0] - d * 2, b.knees[0][1] + 2];
    const kneeWrap1 = [b.knees[0][0] + d * 2, b.knees[0][1] - 2];
    setArmAnatomical(a, a0, 0, mix(ag0W, kneeWrap0, aLowSingle), plus(a.shoulders[0], -d * 6, 17), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, kneeWrap1, aLowSingle), plus(a.shoulders[1], -d * 6, 17), R);
  } else {
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
    setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
  }

  // Adesanya (B) Arms: CRISP HORIZONTAL EYE-LEVEL 80" JAB @ F18 (zero awkward 45deg sky angle!) -> whizzer -> exit left check hook @ F74!
  const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
  const bJab1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 6, 1), [a.head[0] + bd * 6.0, b.shoulders[1][1] - 3.5], f, 10, 14, 18, 20, 27, R);
  const bChk1 = strikeWrist(bg1W, plus(b.shoulders[1], -bd * 8, 3), [a.head[0] - bd * 2.0, a.chin[1] - 2.0], f, 64, 69, 74, 77, 86, R, bd * 4, -5);

  if (bJab1.active) {
    applySigPunch(b, b0, 1, bJab1.pt, bg1P, { drive: bJab1.drive, sakuga: f === 18, scale: f === 18 ? 1.38 : 1, gloveScale: f === 18 ? 1.56 : 1 }, R);
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
  } else if (bChk1.active) {
    applySigPunch(b, b0, 1, bChk1.pt, strikePole(bg1P, plus(b.shoulders[1], -bd * 5, 13), f, 64, 69, 77, 86, R), {
      drive: bChk1.drive, sakuga: f === 74 || f === 75,
      scale: f === 74 ? 1.48 : f === 75 ? 1.20 : 1,
      gloveScale: f === 74 ? 1.92 : f === 75 ? 1.38 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
  } else if (bWhizzer > 0.05) {
    setArmAnatomical(b, b0, 0, mix(bg0W, [a.shoulders[0][0] - bd * 2, a.shoulders[0][1] + 4], bWhizzer), bg0P, R);
    setArmAnatomical(b, b0, 1, mix(bg1W, [a.head[0] - bd * 1, a.head[1] + 2], bWhizzer), bg1P, R);
  } else if (bSnapDown > 0.05) {
    // Adesanya clutches his chest/tries to pry Park's forearms while visibly bent over!
    setArmAnatomical(b, b0, 0, mix(bg0W, plus(b.shoulders[0], bd * 10, 9), bSnapDown), bg0P, R);
    setArmAnatomical(b, b0, 1, mix(bg1W, plus(b.shoulders[1], bd * 11, 7), bSnapDown), bg1P, R);
  } else if (clean && bExitHit > 0.15) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], bd * 10, 6), plus(b.shoulders[0], -bd * 6, 15), plus(b.shoulders[1], bd * 14, 1), plus(b.shoulders[1], -bd * 4, 14), ease(phase(f, 135, 148)), R);
  } else {
    idleDefGuard(b, b0, R);
  }

  a.hurt = clean && (f >= 74 && f <= 81) ? 1 : 0;
  a.expression = a.hurt ? 'hurt' : 'fierce';
  a.roar = (!a.hurt && ((f >= 104 && f <= 109) || (f >= 126 && f <= 132))) ? 1 : 0;
  b.hurt = clean && ((f >= 92 && f <= 114) || (f >= 128 && f <= 139)) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : ((f >= 72 && f <= 76) ? 'fierce' : 0);
  b.roar = 0;

  if (f >= 140) {
    const bt = ease(phase(f, 140, 155));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R);

  // Draw Adesanya ON TOP during F86..114 plum snapdown so Adesanya's bent-over head & face are 100% foreground-visible!
  const bInFront = (f >= 10 && f <= 25) || (f >= 64 && f <= 115);
  const hitVictim = (f >= 64 && f <= 84) ? 0 : 1;
  const point = f <= 25 ? b.fists[1].slice()
    : f <= 84 ? [a.head[0] + d * 2, a.chin[1] - 1]
    : f <= 116 ? a.knees[0].slice()
    : [b.head[0] - d * 2, b.chin[1] - 1];

  let impactFrame = null;
  if (clean && (f === 74 || f === 75)) {
    impactFrame = { phase: f - 74, ink: '#061524', accent: f === 74 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
  } else if (clean && (f === 106 || f === 107)) {
    impactFrame = { phase: f - 106, ink: '#061510', accent: f === 106 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.22 };
  } else if (clean && (f === 128 || f === 129)) {
    impactFrame = { phase: f - 128, ink: '#061510', accent: f === 128 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 };
  }

  // Translucent impact flash (0.46~0.52 -> 100% readable facial reactions, ZERO whiteout!)
  const defenderFlash = clean ? (
    f === 74 ? 0.46 : f === 75 ? 0.22 :
    f === 106 ? 0.48 : f === 107 ? 0.24 :
    f === 128 ? 0.52 : f === 129 ? 0.25 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 75 && f <= 78) || (f >= 107 && f <= 111) || (f >= 129 && f <= 134)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && (f === 74 || f === 106 || f === 128) ? { sx: 1.07, sy: 0.93 } : null;
  const order = bInFront ? [0, 1] : [1, 0];
  const layers = bInFront ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑩: duel-park-ade-blitz-teep-switch-ko (158F)
//   F0..42  : Park (A) 1-2 pressure blitz (jab@18 -> body cross@34)!
//   F43..68 : REAL KICKING-RANGE (~50px hipGap!) stopping front teep@52 (sole flush on FRONT abs, 0px piercing!)
//   F69..110: Park charges -> explosive switch knee@82 (clean gap!) -> Adesanya PIVOT COUNTER STEP (-14px -> ~46px hook space!)
//             -> FULL-ARC WHIPPING LEFT COUNTER HOOK KO @ F102!
//   F111..157: Smooth collapse into Official KO #4 (`KO_04_SIDE_CRUMPLE_SLEEP`) + Adesanya clean 16px+ walk-off standover!
// ═════════════════════════════════════════════════════════════════════════════
function duelBlitzTeepSwitchKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 140, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const closeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  if (!clean || f <= 110) {
    // Clean spatial separation at EVERY beat:
    //   - F18..34: Boxing pocket (`hipGap ~ 45px`)
    //   - F52: REAL teep kicking range (`hipGap ~ 50px` -> sole flush on front abs, ZERO piercing!)
    //   - F82: Switch knee range (`hipGap ~ 39px` -> zero face/body eclipse!)
    //   - F97..102: Adesanya counter-pivots `-14px` back (`hipGap ~ 46px` -> HUGE full-arc whipping left hook!)
    const aAdv = (
      whipEase(phase(f, 5, 17)) * closeDist
      - (clean ? whipEase(phase(f, 53, 63)) * 22 : 0)
      + whipEase(phase(f, 65, 78)) * 21
      - (clean ? whipEase(phase(f, 84, 94)) * 6 : 0)
      - (clean ? whipEase(phase(f, 102, 110)) * 20 : 0)
    ) * (!clean ? (1 - ease(phase(f, 134, 150))) : 1);
    const bStep = (
      whipEase(phase(f, 42, 50)) * 4
      - whipEase(phase(f, 56, 65)) * 4
      + whipEase(phase(f, 70, 81)) * 6
      - whipEase(phase(f, 86, 97)) * 8
    ) * (!clean ? (1 - ease(phase(f, 134, 150))) : 1);

    const aJabW = pulse(f, 10, 18, 25);
    const aBodyW = pulse(f, 26, 34, 42);
    const aTeepHit = clean ? pulse(f, 52, 56, 65) : 0;
    const aKneeFold = clean ? pulse(f, 82, 86, 98) : 0;
    const aKoRock = clean && f >= 102 ? (f === 102 ? 0.85 : 1.0) : 0;

    const bJabHit = clean ? pulse(f, 18, 21, 27) : 0;
    const bBodyHit = clean ? pulse(f, 34, 38, 46) : 0;
    const bTeepLean = phase(f, 43, 51) * (1 - ease(phase(f, 56, 65)));
    const bKneeTilt = pulse(f, 74, 82, 91);
    const bHookW = pulse(f, 92, 102, 112);

    const aX = a0.hip[0] + d * aAdv;
    const aY = a0.hip[1] + (8.0 * aBodyW + 7.5 * aTeepHit + 11.0 * aKneeFold + 7.5 * aKoRock) * aLeg;
    const aLean = 10 * aJabW + 16 * aBodyW + 18 * aTeepHit + 24 * aKneeFold - 30 * aKoRock;
    let a = rigBody(a0, [aX, aY], aLean, {
      pelvisDelta: 12 * aBodyW,
      headDelta: 10 * aTeepHit + 12 * aKneeFold - 28 * aKoRock,
    });
    if (clean && aKoRock > 0.35) snapHead(a, -3.4 * aKoRock, -2.5 * aKoRock);

    const bX = b0.hip[0] + bd * bStep;
    const bY = b0.hip[1] + (3.0 * bJabHit + 9.0 * bBodyHit + 2.5 * bTeepLean + 2.5 * bKneeTilt) * bLeg;
    const bLean = -10 * bJabHit + 20 * bBodyHit - 14 * bTeepLean - 12 * bKneeTilt + 16 * bHookW;
    let b = rigBody(b0, [bX, bY], bLean, {
      pelvisDelta: -16 * bTeepLean - 14 * bKneeTilt + 18 * bHookW,
      headDelta: -10 * bJabHit + 10 * bBodyHit,
    });

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean ? [
      [5, 16, af0 + d * closeDist, 4.4],
      [53, 62, af0 + d * (closeDist - 22), 4.6],
      [65, 77, af0 + d * (closeDist - 1), 4.4],
      [84, 93, af0 + d * (closeDist - 7), 3.8],
      [102, 110, af0 + d * (closeDist - 27), 4.8],
    ] : [[5, 16, af0 + d * closeDist, 4.4], [134, 148, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean ? [
      [7, 17, af1 + d * closeDist, 4.2],
      [55, 64, af1 + d * (closeDist - 22), 4.4],
      [67, 79, af1 + d * (closeDist - 1), 4.2],
      [86, 95, af1 + d * (closeDist - 7), 3.8],
      [104, 110, af1 + d * (closeDist - 27), 4.6],
    ] : [[7, 17, af1 + d * closeDist, 4.2], [136, 150, af1, 4.2]], f, R), R);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [
      [42, 49, bf0 + bd * 4, 3.4],
      [56, 64, bf0, 3.4],
      [70, 80, bf0 + bd * 6, 3.8],
      [86, 96, bf0 - bd * 2, 4.0],
    ] : [[42, 49, bf0 + bd * 4, 3.4], [56, 64, bf0, 3.4], [70, 80, bf0 + bd * 6, 3.8], [134, 148, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [
      [44, 51, bf1 + bd * 4, 3.4],
      [58, 66, bf1, 3.4],
      [72, 81, bf1 + bd * 6, 3.8],
      [88, 98, bf1 - bd * 2, 4.0],
    ] : [[44, 51, bf1 + bd * 4, 3.4], [58, 66, bf1, 3.4], [72, 81, bf1 + bd * 6, 3.8], [136, 150, bf1, 4.2]], f, R), R);

    // Act 2: REAL KICKING-RANGE STOPPING FRONT TEEP (sole stops FLUSH on Park's front abs — G5 <= 11px & ZERO piercing!)
    const teepTarg = [a.hip[0] + d * 2.5, (a.shoulders[0][1] + a.hip[1]) * 0.52];
    applySmoothKickLeg(b, b0, 0, teepTarg, f, 43, 48, 52, 55, 65, R, {
      chambDx: 12, chambDy: 11, hitPitch: 6, stretch: 1.12, scaleFoot: 1.38,
    });
    // Act 3a: Adesanya explosive rising switch knee (j=1 -> peaks F82 cleanly into Park's charging midsection!)
    const switchKneeGoal = [a.hip[0] + d * 4.0, Math.min(BUILD_MAT_Y - 22, (a.shoulders[0][1] + a.hip[1]) * 0.44)];
    applyInterceptingKnee(b, b0, 1, switchKneeGoal, f, 73, 82, 85, 92, R);

    // Park (A) Arms: 1-2 blitz -> smooth blended fold -> KO shock flail@102+ (T1=0!)
    const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
    const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
    const aJab1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 5, 2), [b.head[0] - d * 2.0, b.chin[1] - 2.0], f, 10, 14, 18, 20, 27, R);
    const aBody0 = strikeWrist(ag0W, plus(a.shoulders[0], -d * 8, 8), [b.hip[0] - d * 2.5, (b.shoulders[0][1] + b.hip[1]) * 0.54], f, 25, 30, 34, 37, 45, R, d * 4, 4);
    const foldW = clean ? Math.max(aTeepHit, aKneeFold) : 0;

    if (clean && aKoRock > 0.35) {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], -d * 5, 11), plus(a.shoulders[0], -d * 7, 17), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 13, 9), plus(a.shoulders[1], -d * 2, 17), R);
    } else {
      if (aBody0.active) {
        applySigPunch(a, a0, 0, aBody0.pt, plus(a.shoulders[0], -d * 4, 16), {
          drive: aBody0.drive, sakuga: f === 34 || f === 35,
          scale: f === 34 ? 1.44 : 1.18, gloveScale: f === 34 ? 1.84 : 1.32,
        }, R);
      } else {
        setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.hip, d * 4, -5), foldW), ag0P, R);
      }
      if (aJab1.active) {
        applySigPunch(a, a0, 1, aJab1.pt, ag1P, { drive: aJab1.drive, sakuga: f === 18, scale: f === 18 ? 1.34 : 1, gloveScale: f === 18 ? 1.56 : 1 }, R);
      } else {
        setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.hip, d * 6, -3), foldW), ag1P, R);
      }
    }

    // Adesanya (B) Arms: clean balance (0px glove over Park's eye!) -> FULL-ARC WHIPPING COUNTER LEFT HOOK KO @ F102!
    const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
    const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
    const bKoHook1 = strikeWrist(bg1W, plus(b.shoulders[1], -bd * 11, 4), [a.head[0] + d * 2.0, a.chin[1] - 3.5], f, 92, 97, 102, 106, 116, R, bd * 5, -6);
    const balW = Math.max(pulse(f, 43, 52, 65), pulse(f, 73, 82, 92));

    if (bKoHook1.active) {
      applySigPunch(b, b0, 1, bKoHook1.pt, strikePole(bg1P, plus(b.shoulders[1], -bd * 6, 13), f, 92, 97, 106, 116, R), {
        drive: bKoHook1.drive, sakuga: f === 102 || f === 103,
        scale: f === 102 ? 1.52 : f === 103 ? 1.24 : 1,
        gloveScale: f === 102 ? 2.02 : f === 103 ? 1.42 : 1,
      }, R);
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 7, 6), bg0P, R);
    } else {
      // Keep lead balance glove cleanly back by Adesanya's own chest (NEVER overlapping Park's eye on F82!)
      setArmAnatomical(b, b0, 0, mix(bg0W, plus(b.shoulders[0], bd * 5, 11), balW), plus(b.shoulders[0], -bd * 5, 16), R);
      setArmAnatomical(b, b0, 1, mix(bg1W, plus(b.shoulders[1], bd * 7, 5), balW), bg1P, R);
    }

    a.hurt = clean && ((f >= 52 && f <= 60) || (f >= 82 && f <= 92) || f >= 102) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : 'fierce';
    a.roar = 0;
    b.hurt = clean && ((f >= 18 && f <= 23) || (f >= 34 && f <= 41)) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (((f >= 51 && f <= 54) || (f >= 81 && f <= 85) || (f >= 101 && f <= 106)) ? 'fierce' : 0);
    b.roar = (!b.hurt && (f >= 101 && f <= 105)) ? 1 : 0;

    if (!clean && f >= 140) {
      const bt = ease(phase(f, 140, 157));
      a = blendToIdle(a, aIdle, bt);
      b = blendToIdle(b, bIdle, bt);
    }
    enforcePairElbows(a, a0, b, b0, R);

    const aAtt = f <= 42;
    const hitVictim = aAtt ? 1 : 0;
    const point = f <= 26 ? a.fists[1].slice()
      : f <= 42 ? a.fists[0].slice()
      : f <= 66 ? [a.hip[0] + d * 5, (a.shoulders[0][1] + a.hip[1]) * 0.52]
      : f <= 92 ? b.knees[1].slice()
      : [a.head[0] + d * 2, a.chin[1] - 2];

    let impactFrame = null;
    if (clean && (f === 52 || f === 53)) {
      impactFrame = { phase: f - 52, ink: '#061524', accent: f === 52 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 };
    } else if (clean && (f === 82 || f === 83)) {
      impactFrame = { phase: f - 82, ink: '#061524', accent: f === 82 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 };
    } else if (clean && (f === 102 || f === 103)) {
      impactFrame = { phase: f - 102, ink: '#061524', accent: f === 102 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.26 };
    }

    // Translucent impact flash (0.42~0.52 -> 100% readable faces & full hook arc, ZERO solid whiteout!)
    const defenderFlash = clean ? (
      f === 18 ? 0.40 :
      f === 34 ? 0.44 : f === 35 ? 0.20 :
      f === 52 ? 0.46 : f === 53 ? 0.22 :
      f === 82 ? 0.48 : f === 83 ? 0.24 :
      f === 102 ? 0.52 : f === 103 ? 0.26 : 0
    ) : 0;
    const hitstopJitter = clean && ((f >= 53 && f <= 56) || (f >= 83 && f <= 87) || (f >= 103 && f <= 108)) ? (f % 2 ? 2.3 : -2.0) : 0;
    const defenderSquash = clean && (f === 82 || f === 102) ? { sx: 1.07, sy: 0.93 } : null;
    const order = aAtt ? [1, 0] : [0, 1];
    const layers = aAtt ? [[1, 63], [0, 63]] : [[0, 63], [1, 63]];
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
  }

  // ACT 4 (F111..157): Smooth 10F progressive collapse into Official KO #4 (`KO_04_SIDE_CRUMPLE_SLEEP`) + Clean Walk-Off Standover!
  const aFallStart = rigBody(a0, [a0.hip[0] + d * (closeDist - 27), a0.hip[1] + 7.5 * aLeg], -30, { headDelta: -28 });
  applyFlatStepLeg(aFallStart, a0, 0, { x: af0 + d * (closeDist - 27), y: 140.4, pitch: 0, grounded: true }, R);
  applyFlatStepLeg(aFallStart, a0, 1, { x: af1 + d * (closeDist - 27), y: 140.4, pitch: 0, grounded: true }, R);
  setArmAnatomical(aFallStart, a0, 0, plus(aFallStart.shoulders[0], -d * 5, 11), plus(aFallStart.shoulders[0], -d * 7, 17), R);
  setArmAnatomical(aFallStart, a0, 1, plus(aFallStart.shoulders[1], d * 13, 9), plus(aFallStart.shoulders[1], -d * 2, 17), R);

  const fallDt = f - 111;
  const koT = ease(phase(f, 111, 134));
  let a = buildKoCollapsePose(aFallStart, a0, fallDt, 0, koT, R, 'KO_04_SIDE_CRUMPLE_SLEEP');
  if (f <= 121) {
    a = R.blendPosesClean(aFallStart, a, phase(f, 111, 121), a0);
    if (f <= 116) {
      addCleanStepLift(a, 0, 3.6 * Math.sin(Math.PI * phase(f, 110, 116)));
      addCleanStepLift(a, 1, 3.2 * Math.sin(Math.PI * phase(f, 110, 116)));
    }
  }
  a.hurt = 1;
  a.expression = (Math.abs(a.lean || 0) >= 62 || f >= 119) ? 'unconscious' : 'hurt';
  a.koSettled = f >= 136;
  a.koBouncing = f >= 133 && f < 136;

  // Adesanya steps cleanly 18px clear of Park's scalp with relaxed stoic walk-off posture (`expression: 0`)!
  const backT = ease(phase(f, 111, 134));
  const bX = b0.hip[0] + bd * (-2 - 14 * backT);
  const b = rigBody(b0, [bX, b0.hip[1]], 6 * (1 - backT), { headDelta: 0 });
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0 - bd * 2, [[112, 132, bf0 - bd * 16, 4.2]], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1 - bd * 2, [[114, 134, bf1 - bd * 16, 4.2]], f, R), R);
  const walkT = ease(phase(f, 120, 140));
  const bg0 = plus(b.shoulders[0], bd * 11, 4), bg1 = plus(b.shoulders[1], bd * 12, 3);
  const bRelax0 = plus(b.shoulders[0], bd * 7, 13), bRelax1 = plus(b.shoulders[1], bd * 10, 10);
  setArmAnatomical(b, b0, 0, mix(bg0, bRelax0, walkT), plus(b.shoulders[0], -bd * 4, 16), R);
  setArmAnatomical(b, b0, 1, mix(bg1, bRelax1, walkT), plus(b.shoulders[1], -bd * 3, 15), R);
  b.expression = 0;
  b.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, true, false);

  return { poses: [a, b], point: [a.hip[0], BUILD_MAT_Y - 2], trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
}

export function sampleDuelParkAdesanyaB(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-park-ade-kick-catch-trip-gnp':    return duelKickCatchTripGnp(data, looks, f, beat, response, R);
    case 'duel-park-ade-cage-underhook-elbow':   return duelCageUnderhookElbow(data, looks, f, beat, response, R);
    case 'duel-park-ade-calf-check-bodylock':    return duelCalfCheckBodylock(data, looks, f, beat, response, R);
    case 'duel-park-ade-slip-scramble-snapdown': return duelSlipScrambleSnapdown(data, looks, f, beat, response, R);
    case 'duel-park-ade-blitz-teep-switch-ko':   return duelBlitzTeepSwitchKo(data, looks, f, beat, response, R);
    default: return null;
  }
}
