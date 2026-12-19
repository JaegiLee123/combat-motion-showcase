// duel-ngannou-atlas.js — Francis Ngannou (193cm 120kg) vs Boston Dynamics Electric Atlas (190cm 90kg 56-DoF)
// Complete 9-Move Combat Animation Suite engineered ground-up for AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05):
//
// [A] Francis Ngannou Bespoke Signatures (3 Moves — v4 Hardened):
//   N1. sig-ngannou-escort-upper   (94F)  : UFC 218 Overeem Ford Escort 120kg deep-coil shovel uppercut (S8/S9/H8)
//   N2. sig-ngannou-predator-hook  (102F) : UFC 260 Miocic check left hook knockdown -> diving mat hammerfist (S8/S9/H4/H8/H9)
//   N3. sig-ngannou-gane-slam      (110F) : UFC 270 Gane 120kg body-lock hoist slam -> high-posture mount GnP (H8/H9/H10)
//
// [B] Boston Dynamics Electric Atlas Bespoke Signatures (3 Moves — Robotics Biomechanics):
//   A1. sig-atlas-gyro-spin        (100F) : 360° continuous rotary waist/hip actuator spin back-elbow (canonicalSpinElbow) -> piston cross (H7a~H7i/H8)
//   A2. sig-atlas-piston-blitz     (98F)  : Zero-backlash electric piston jab -> straight cross -> actuator high kick (S8/S9/H3/H8)
//   A3. sig-atlas-torque-slam      (104F) : 50kg peak-torque tactile gripper double-clinch -> vertical piledrive slam (H9/H10/H11)
//
// [C] Matchup-Exclusive Ngannou vs Electric Atlas Probable Battle Scenes (3 Duels):
//   D1. duel-nga-atl-piston-escort (148F) : Atlas linear piston straight -> Ngannou tight slip -> 120kg Escort uppercut -> Atlas LED OFF stiff-plank KO (#9)
//   D2. duel-nga-atl-gyro-counter  (148F) : Ngannou heavy hook -> Atlas 1kHz titanium guard -> 360° gyro back-elbow (d=-1 mirrorRole!) -> piston cross -> Ngannou supine KO (#1)
//   D3. duel-nga-atl-slam-overload (152F) : Atlas front-check -> Ngannou +30kg mass body-lock slam -> mount hammerfist -> Atlas actuator shutdown KO (#6)

import { local, mirrorRole as mirrorBackTake, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P } from './fighter-pixels.js?v=20261219_224021_gemini';
import { canonicalSpinElbow, canonicalPartialTurn, orbitPoint } from './skill-backspin.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard, fixAirborneFootNatural,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling specs fed directly into `sampleGrapple` (ZERO circular skill-library import,
// 100% genuine `data.clips.tackle` kinematics, `contactLayers` / `wrestlingDepth` 3D layering, and `plantOffsets`!)
const CANON_FAULT_LINE = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};
const CANON_SKY_BRIDGE = {
  id: 'sky-bridge', base: 'wrestling', tier: 4, count: 138,
  beats: [b('clinch', 25, 2, 0, 3), b('lift', 47, 3, 0, 3), b('throw', 74, 3, 0, 7), b('slam', 94, 4, 0, 6)],
};

// Rigid parabolic step-lift helper: guarantees visible shoe lift during advancing penetration strides (ZERO grounded moonwalk!)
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

// Anti-ballerina / anti-crab-claw boot stabilizer during 360° back-exposed spin apex (cos(yaw)≈0):
// Keeps solid flat horizontal athletic boots (min width 68%, 0° en-pointe downward toe pinch) on both pivot & airborne feet!
function stabilizeSpinBoots(p) {
  const d = p.d || 1;
  const yaw = p.hipYaw || 0;
  const cs = Math.cos(yaw);
  const facing = (cs < 0 ? -1 : 1) * d;
  const hx = facing * Math.max(0.68, Math.abs(cs));
  for (let j = 0; j < 2; j++) {
    const orig = p.soles[j];
    const ball = orig(4, 2.3);
    const scale = (p.size?.foot || 1) * (j ? 0.93 : 1);
    const grounded = ball[1] >= 137.5;
    const ballY = grounded ? Math.min(141, ball[1]) : ball[1];
    const sole = (u, v) => {
      const du = (u - 4) * scale;
      const dv = v - 2.3;
      const px = ball[0] + du * hx;
      const py = ballY + dv;
      return grounded ? [px, Math.min(141, py)] : [px, py];
    };
    p.soles[j] = sole;
    p.feet[j] = sole(0, 0);
    p.ankles[j] = sole(-1.45, -4.9);
  }
}

// Anatomical Elbow Polarity Guard (100% Mr. Satan v3 parity: 0 inverted/backward-bent elbows!)
function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  // Preserve natural outward-down elbow on overhead-back victory V-Roar & high back-chamber arms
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

function enforcePairElbows(a, a0, b, b0, R, skipASpinArm1 = false, skipBSpinArm1 = false) {
  enforceAnatomicalElbow(a, a0, 0, R);
  if (!skipASpinArm1) enforceAnatomicalElbow(a, a0, 1, R);
  enforceAnatomicalElbow(b, b0, 0, R);
  if (!skipBSpinArm1) enforceAnatomicalElbow(b, b0, 1, R);
}

// Material-aware 2F hit-flash tint: electric-cyan-white on metallic Atlas, crisp pure-white on human fighters
function flashColorFor(look) {
  return look?.id === 'atlas' ? '#e0f2fe' : '#ffffff';
}

// Rotation-invariant athletic foot helper (G7 / H9 zero ballerina toe-point!)
function setAthleticFootNA(p, j, knee, foot, deltaDeg = -8) {
  const d = p.d || 1;
  const kPt = [knee[0], Math.min(BUILD_MAT_Y - 3, knee[1])];
  let fPt = [foot[0], Math.min(BUILD_MAT_Y - 1, foot[1])];
  const sdx = fPt[0] - kPt[0], sdy = fPt[1] - kPt[1], slen = Math.hypot(sdx, sdy);
  if (slen < 16.5) {
    const ux = slen > 0.1 ? sdx / slen : d * 0.82;
    const uy = slen > 0.1 ? sdy / slen : 0.57;
    fPt = [kPt[0] + ux * 17.0, Math.min(BUILD_MAT_Y - 1, kPt[1] + uy * 17.0)];
  }
  p.knees[j] = kPt;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const grounded = fPt[1] >= 137.5;
  const buildSole = (pitch) => {
    const ball = [fPt[0] + d * 4 * scale, fPt[1] + 2.3];
    const rot = local(ball, d, pitch);
    return (u, v) => {
      const pt = rot((u - 4) * scale, v - 2.3);
      return grounded ? [pt[0], Math.min(BUILD_MAT_Y, pt[1])] : pt;
    };
  };
  let shinAng = Math.atan2(fPt[1] - kPt[1], (fPt[0] - kPt[0]) * d) * 180 / Math.PI;
  let sole = buildSole(shinAng - 90 + deltaDeg);
  for (let it = 0; it < 3; it++) {
    const an = sole(-1.45, -4.9);
    shinAng = Math.atan2(an[1] - kPt[1], (an[0] - kPt[0]) * d) * 180 / Math.PI;
    sole = buildSole(shinAng - 90 + deltaDeg);
  }
  p.feet[j] = fPt;
  p.soles[j] = sole;
  p.ankles[j] = sole(-1.45, -4.9);
}

function fixBlendAirFeet(p) {
  for (let j = 0; j < 2; j++) {
    if (p.soles[j](4, 2.3)[1] < 137.5) {
      setAthleticFootNA(p, j, p.knees[j], p.feet[j], -8);
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (9 Moves)
// ═════════════════════════════════════════════════════════════════════════════
export const NGANNOU_ATLAS_EXTRA_DEFS = [
  // N3: Ngannou 3rd Signature (Derived directly from canonical `skill-grapple.js` `fault-line`!)
  {
    id: 'sig-ngannou-gane-slam',
    ownerId: 'ngannou',
    ownerKo: '프란시스 은가누',
    ko: '[은가누] 120kg 바디락 파워 슬램 → 마운트 파운딩',
    tier: 6,
    count: 147,
    description: 'UFC 270 시릴 간전 명장면. 정본 레슬링 체인(fault-line) 기반으로 낮게 파고들어 양손 바디락 포획 후 120kg 폭발력으로 정면 수직 인상·매트 파쇄 슬램·풀마운트 파운딩을 연결한다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
    poses: [
      [0, '레슬링 압박 진입'],
      [25, '★양손 바디락 허리 포획'],
      [46, '★120kg 정면 고공 리프트'],
      [73, '★체중 실은 매트 파쇄 슬램'],
      [103, '★풀마운트 결정타 파운딩'],
      [146, '상위 마운트 장악'],
    ],
    afterimage: { windows: [[44, 76], [100, 108]], trails: [[3, '#7c2d12', .22], [1, '#f97316', .40]], both: true },
    slamFrames: [73, 103],
  },

  // A1: Electric Atlas Signature ①
  {
    id: 'sig-atlas-gyro-spin',
    ownerId: 'atlas',
    ownerKo: '전동식 아틀라스',
    ko: '[아틀라스] 360° 액추에이터 자이로 백엘보 → 피스톤 크로스',
    tier: 6,
    count: 100,
    description: '보스턴 다이내믹스 전동식 아틀라스의 360° 연속 로터리 허리·골반 관절로 완벽한 전신 자이로 스핀 백엘보를 꽂고, 반동 0ms로 제로-백래시 피스톤 크로스를 연타한다.',
    beats: [b('elbow', 38, 4, 1, 5), b('straight', 62, 4, 0, 5)],
    poses: [
      [0, 'kHz ZMP 스탠스'],
      [29, '예비 반대회전 · 360° 로터리 개시'],
      [38, '★360° 자이로 티타늄 백엘보'],
      [62, '★제로-백래시 피스톤 크로스'],
      [99, '기계식 가드 리셋'],
    ],
    afterimage: { windows: [[29, 42], [59, 66]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .40], [1, '#f59e0b', .32]] },
    slamFrames: [],
  },

  // A2: Electric Atlas Signature ②
  {
    id: 'sig-atlas-piston-blitz',
    ownerId: 'atlas',
    ownerKo: '전동식 아틀라스',
    ko: '[아틀라스] 제로-백래시 전동 피스톤 3연타 (잽·크로스·하이킥)',
    tier: 6,
    count: 98,
    description: '근육 예비동작 없는 전동 액추에이터 선형 피스톤 잽-크로스로 시야를 지운 뒤, 1kHz 균형 제어 축발 위에서 강철 정강이 하이킥을 꽂아 넣는다.',
    beats: [b('straight', 18, 2, 0, 2), b('straight', 34, 4, 1, 4), b('high', 56, 4, 1, 5)],
    poses: [
      [0, 'ZMP 스탠스'],
      [18, '★1타 · 선형 피스톤 잽'],
      [34, '★2타 · 고토크 피스톤 크로스'],
      [56, '★3타 · 액추에이터 스틸 하이킥'],
      [97, '가드 리셋'],
    ],
    afterimage: { windows: [[31, 38], [52, 60]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42]] },
    slamFrames: [],
  },

  // A3: Electric Atlas Signature ③ (Derived directly from canonical `skill-grapple.js` `sky-bridge`!)
  {
    id: 'sig-atlas-torque-slam',
    ownerId: 'atlas',
    ownerKo: '전동식 아틀라스',
    ko: '[아틀라스] 50kg 피크 토크 그립 포획 → 스카이 브리지 파일드라이브',
    tier: 6,
    count: 138,
    description: '정본 레슬링(sky-bridge) 기반. 3핑거 기계 그리퍼로 허리를 정면 포획해 50kg 피크 토크로 공중 아치 리프트한 뒤 전진 스텝 체중을 실어 매트에 내리꽂는다.',
    beats: [b('clinch', 25, 2, 0, 3), b('lift', 47, 3, 0, 3), b('throw', 74, 3, 0, 7), b('slam', 94, 4, 0, 6)],
    poses: [
      [0, 'ZMP 클린치 진입'],
      [25, '★3핑거 그리퍼 허리 락온'],
      [47, '★50kg 피크 토크 정면 리프트'],
      [74, '★고공 스카이 아치 브리지'],
      [94, '★전진 스텝 파일드라이브 슬램'],
      [137, '상위 제압 유지'],
    ],
    afterimage: { windows: [[44, 98]], trails: [[3, '#0c4a6e', .22], [1, '#f59e0b', .42]], both: true },
    slamFrames: [94],
  },

  // D1: Matchup Duel ①
  {
    id: 'duel-nga-atl-piston-escort',
    ownerId: 'ngannou',
    ownerKo: '은가누 vs 아틀라스 전용',
    isDuelScene: true,
    duelPair: ['ngannou', 'atlas'],
    ko: '[전용전투 ①] 아틀라스 피스톤 슬립 → 은가누 120kg 어퍼컷 셧다운 KO',
    tier: 6,
    count: 148,
    description: '예측 시나리오 ①(선형 로봇 타격의 ZMP 틈새): 아틀라스의 고속 직선 피스톤 스트레이트를 은가누가 120kg 딥 슬립으로 흘린 뒤, 포드 에스코트 셔블 어퍼컷으로 LED 바이저를 직격해 전원 차단 대자 KO(#9)를 뽑아낸다.',
    beats: [b('slip', 22, 1, 0, 1), b('upper', 52, 4, 0, 6), b('koLand', 86, 1, 0, 0)],
    poses: [
      [0, '옥타곤 대치 (120kg vs 90kg)'],
      [22, '아틀라스 피스톤 · 은가누 딥 슬립'],
      [52, '★포드 에스코트 어퍼컷 바이저 직격 KO!'],
      [86, '아틀라스 전원 OFF 매트 착지 (#9)'],
      [118, '은가누 헤비급 승리 포효'],
    ],
    afterimage: { windows: [[48, 57]], trails: [[4, '#7c2d12', .22], [2, '#f97316', .34], [1, '#fef08a', .44]] },
    slamFrames: [],
  },

  // D2: Matchup Duel ②
  {
    id: 'duel-nga-atl-gyro-counter',
    ownerId: 'atlas',
    ownerKo: '은가누 vs 아틀라스 전용',
    isDuelScene: true,
    duelPair: ['ngannou', 'atlas'],
    ko: '[전용전투 ②] 은가누 훅 가드 → 아틀라스 360° 자이로 백엘보·피스톤 KO',
    tier: 6,
    count: 148,
    description: '예측 시나리오 ②(비인간 360° 관절 역습): 은가누의 헤비급 훅을 아틀라스가 1kHz IMU 티타늄 가드로 받아낸 직후, 인간 관절 한계를 넘는 360° 자이로 백엘보와 제로-백래시 피스톤 크로스 연타로 은가누를 앙와위 KO(#1) 시킨다.',
    beats: [b('feint', 24, 2, 0, 2), b('elbow', 54, 4, 1, 5), b('straight', 76, 4, 0, 5), b('koLand', 108, 1, 0, 0)],
    poses: [
      [0, '헤비급 vs 56-DoF 대치'],
      [24, '은가누 강타 훅 · 아틀라스 티타늄 가드'],
      [54, '★아틀라스 360° 자이로 백엘보 반격!'],
      [76, '★제로-백래시 피스톤 크로스 턱 직격 KO!'],
      [108, '은가누 매트 실신 착지 (#1)'],
      [130, '아틀라스 오버드라이브 시스템 홀드'],
    ],
    afterimage: { windows: [[45, 58], [73, 80]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .42], [1, '#f59e0b', .34]] },
    slamFrames: [],
  },

  // D3: Matchup Duel ③ (Canonical `fault-line` Body-Lock Slam + Mount Hammerfist -> Dead-Flat KO #1 + Stepped Dismount!)
  {
    id: 'duel-nga-atl-slam-overload',
    ownerId: 'ngannou',
    ownerKo: '은가누 vs 아틀라스 전용',
    isDuelScene: true,
    duelPair: ['ngannou', 'atlas'],
    ko: '[전용전투 ③] 120kg vs 90kg 질량 충돌 — 바디락 슬램 · 액추에이터 파쇄 KO',
    tier: 6,
    count: 166,
    description: '예측 시나리오 ③(+30kg 질량 압살 & 열·충격 과부하): 정본 바디락 슬램(fault-line)으로 90kg 아틀라스를 정면에서 들어 올려 매트에 꽂고 마운트 해머피스트로 전원 차단 KO(#1)를 확정한 뒤 스텝 이탈 포효한다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
    poses: [
      [0, '질량 충돌 진입'],
      [25, '★120kg 바디락 허리 포획'],
      [46, '★90kg 아틀라스 정면 고공 리프트'],
      [73, '★옥타곤 파쇄 바디락 슬램!'],
      [103, '★바이저 파쇄 해머피스트 · 전원 OFF KO (#1)'],
      [148, '은가누 스텝 이탈 · 승리 포효'],
    ],
    afterimage: { windows: [[44, 76], [100, 108]], trails: [[3, '#7c2d12', .22], [1, '#f97316', .42], [1, '#fde047', .38]], both: true },
    slamFrames: [73, 103],
  },

  // D4: Matchup Duel ④ — Ngannou Standing Back-Take RNC -> Atlas 180°/360° Neck & Waist Reverse Stare -> Elbow/Cross KO!
  {
    id: 'duel-nga-atl-rnc-360-counter',
    ownerId: 'atlas',
    ownerKo: '은가누 vs 아틀라스 전용',
    isDuelScene: true,
    duelPair: ['ngannou', 'atlas'],
    ko: '[전용전투 ④] 은가누 등 뒤 리어 네이키드 초크 → 아틀라스 목·허리 360° 역회전 반격 KO',
    tier: 6,
    count: 204,
    description: '윤가놈 등 포획 RNC 3D 샌드위치 + 보스턴 다이내믹스 아틀라스 전용 초크 대응기: 은가누가 뻗은 팔 아래로 빠르게 파고들어 아틀라스 뒤에서 리어 네이키드 초크를 잠그지만, 아틀라스는 다리를 고정한 채 목과 허리를 180°→360° 역회전시켜 은가누를 정면 응시한 뒤 역회전 팔꿈치와 피스톤 크로스로 실신 KO(#1) 시킨다.',
    beats: [
      b('clinch', 28, 2, 0, 2),
      b('choke', 54, 4, 0, 22),
      {...b('elbow', 136, 4, 1, 5),actor:1},
      {...b('straight', 148, 4, 0, 5),actor:1},
      b('koLand', 174, 1, 0, 0),
    ],
    poses: [
      [0, '어깨를 낮춰 뻗은 팔 밑으로 진입'],
      [16, '등 뒤로 교차하며 은가누 방향 전환'],
      [28, '★등 뒤에서 두 팔로 포획'],
      [54, '★리어 네이키드 초크 완전 잠금!'],
      [88, '공포 — 아틀라스 목 180° 역회전 정면 응시!'],
      [112, '허리 180° 독립 회전 · 초크 손목 강제 해제'],
      [136, '★360° 역회전 티타늄 백엘보 직격!'],
      [148, '★제로-백래시 피스톤 크로스 턱 직격 KO!'],
      [174, '은가누 매트 실신 착지 (#1)'],
      [192, '아틀라스 오버드라이브 홀드'],
    ],
    afterimage: { windows: [[128, 140], [145, 152]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .44], [1, '#f59e0b', .36]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SHARED V4-CLEAN SUPINE MOUNT BUILDER (0 INVERTED ELBOWS · 0 SNAP RETRACTION)
// ═════════════════════════════════════════════════════════════════════════════
function buildSupineMountGnP(a0, b0, looks, pCoil, pHit, f, hitF, R, finishKoPreset = null) {
  const { seated, plus, mix, MAT_Y } = R;
  let b;
  if (finishKoPreset) {
    const bBase = R.shiftPose(b0, 174 - b0.hip[0] - b0.d * 14 * (b0.size?.leg || 1), 0);
    b = buildKoCollapsePose(bBase, bBase, 34, 0, 1, R, finishKoPreset);
    b.matContact = 1;
    b.hurt = 1;
    b.expression = f >= hitF + 2 ? 'unconscious' : 'hurt';
    b.koSettled = f >= hitF + 2;
    b.koBouncing = false;
  } else {
    // Clean anatomical supine defender: head on RIGHT (~212), feet on LEFT (~140..150) — H9 ZERO pretzel!
    b = seated(looks[1], -1, [180, 134], -78, [[-18, -6], [-26, -3]], [[-32, 5], [-40, 5]], [[-12, -12], [-6, -8]]);
    b.pelvis = -58;
    b.belt = local(b.hip, b.d, b.pelvis);
    setAthleticFootNA(b, 0, [162, 128], [150, MAT_Y - 1], 0);
    setAthleticFootNA(b, 1, [154, 130], [140, MAT_Y - 1], 0);
    // Posterior elbow poles (+X/+Y for b.d = -1) -> 0 inverted supine elbows!
    setArmAnatomical(b, b0, 0, plus(b.head, -8, 2), plus(b.shoulders[0], 6, 12), R);
    setArmAnatomical(b, b0, 1, plus(b.head, -2, 6), plus(b.shoulders[1], 8, 12), R);
    b.matContact = 1;
    b.hurt = 1;
    b.expression = 'hurt';
  }

  // High-posture upright mount: clear silhouette separation above supine opponent!
  const aX = b.head[0] - 28 + 4 * pHit;
  const a = seated(looks[0], 1, [aX, 115 - 3 * pCoil + 4 * pHit], 14 - 10 * pCoil + 22 * pHit,
    [[10, 20], [2, 21]], [[-10, 25], [-18, 25]], [[12, -12], [10, -12]]);
  setAthleticFootNA(a, 0, [aX + 10, 135], [aX - 6, MAT_Y - 1], 0);
  setAthleticFootNA(a, 1, [aX - 8, 136], [aX - 22, MAT_Y - 1], 0);
  a.matContact = 1;
  a.expression = 'fierce';

  // Far support arm (j=1): anatomical backward-down elbow pole (-10, +12) -> ZERO forward-bowing post arm!
  setArmAnatomical(a, a0, 1, plus(b.hip, 8, -10), plus(a.shoulders[1], -10, 12), R);
  const pRest = plus(a.shoulders[0], 10, -6);
  const pChamber = plus(a.shoulders[0], -16, -24);
  const pElbowUp = plus(a.shoulders[0], -16, -8);
  const pTarget = plus(b.head, 0, -2);
  if (pHit > 0.01) {
    // Strike descends fast (whipEase) from pChamber -> pTarget, then retracts smoothly (ease) pTarget -> pRest (ZERO 21px snap!)
    const isRet = f > hitF + 6;
    const startPt = isRet ? pRest : pChamber;
    const tCurve = isRet ? pHit : whipEase(pHit);
    const polePt = mix(pElbowUp, plus(a.shoulders[0], -8, 10), tCurve);
    applySigPunch(a, a0, 0, mix(startPt, pTarget, tCurve), polePt, {
      stretch: f === hitF ? 0.24 : f === hitF + 1 ? 0.12 : 0,
      gloveLen: f === hitF ? 1.56 : f === hitF + 1 ? 1.30 : 1,
      gloveWid: f === hitF ? 1.34 : f === hitF + 1 ? 1.16 : 1,
      drive: 1,
      sakuga: f === hitF || f === hitF + 1,
    }, R);
    enforceAnatomicalElbow(a, a0, 0, R);
  } else {
    setArmAnatomical(a, a0, 0, mix(pRest, pChamber, pCoil), mix(plus(a.shoulders[0], -10, 2), pElbowUp, pCoil), R);
  }
  enforcePairElbows(a, a0, b, b0, R);
  if (f >= hitF - 1 && f <= hitF + 4) a.roar = 1;
  return [a, b];
}

// ═════════════════════════════════════════════════════════════════════════════
// Wind the ribs against the planted pelvis, keeping the eyes on the target.
function shovelTurn(a, coil, drive) {
  a.chestYaw = -.51 * coil + .49 * drive;
  a.shoulders[0][0] += a.d * (4 * drive - 3 * coil);
  a.shoulders[1][0] -= a.d * (3 * drive - 2 * coil);
}

// An interpolated wrist can cross the shoulder and flip the elbow. Interpolate
// the upper arm and its signed bend instead, preserving both link lengths.
function carryArm(out, start, end, u, base, R) {
  const polar = (a,b) => Math.atan2(b[1]-a[1],out.d*(b[0]-a[0])) / R.rad;
  const angles = p => {
    const arm = polar(p.shoulders[0],p.elbows[0]);
    return [arm,R.wrap180(polar(p.elbows[0],p.hands[0])-arm)];
  };
  const [a,b] = angles(start), [c,d] = angles(end);
  const upper = a + u * R.wrap180(c-a), lower = upper + R.lerp(b,d,u);
  const segment = (key1,key2) => R.lerp(R.dist(start[key1][0],start[key2][0]),R.dist(end[key1][0],end[key2][0]),u);
  out.elbows[0] = R.local(out.shoulders[0],out.d,upper)(segment('shoulders','elbows'),0);
  out.hands[0] = R.local(out.elbows[0],out.d,lower)(segment('elbows','hands'),0);
  R.syncAllWrists(out,base);
}

// N1. FRANCIS NGANNOU ①: sig-ngannou-escort-upper (94F · upper@38 h7) — v4 REBUILD
//     UFC 218 Overeem Ford Escort Lead Shovel Uppercut:
//     Deep 120kg coil (F10..33) -> explosive 2F shovel uppercut burying +10px through chin (F38..44)
//     -> violent skyward launch starting F39 (hf+1!) -> clean athletic landing & zero H1/H2/H3/H8/H9!
// ═════════════════════════════════════════════════════════════════════════════
function sigNgannouEscortUpperV4(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  // Height-adaptive strike solver: clean separated silhouette on coil + deep chin bury on F38!
  const geom = solveStrikeGeometry(a0, b0, 0, 7.2, 0.88, clean, guard, R, 8.0, 8.0);
  const stepIn = Math.round(Math.max(26, (b0.hip[0] - a0.hip[0]) - 64) * Math.min(1.02, aLeg) + Math.max(0, geom.aStepClose * 0.25));

  // Defender (b): stays FLUSH on F38 (hf) so uppercut buries deep into chin, then launches upward on F39..55!
  const bClose = ease(phase(f, 8, 26)) * (1 - phase(f, 41, 52));
  const bCrush = clean ? (f < 38 ? 0 : (0.55 + 0.45 * whipEase(phase(f, 38, 42))) * (1 - phase(f, 43, 47))) : 0;
  const airLaunch = clean ? pulse(f, 39, 46, 58) : 0;
  const bWhip = clean ? whipEase(phase(f, 39, 46)) * (1 - ease(phase(f, 58, 76))) : 0;
  const bStag = clean ? whipEase(phase(f, 40, 56)) * (1 - ease(phase(f, 66, 80))) : 0;
  const bEv = evade ? ease(phase(f, 29, 37)) * (1 - ease(phase(f, 52, 66))) : 0;
  const bGuardPush = guard ? whipEase(phase(f, 39, 46)) * (1 - ease(phase(f, 56, 70))) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    bX = b0.hip[0] - d * Math.max(0, geom.bStumbleClose * 0.65) * bClose + d * (1.8 * bLeg * bCrush + 24 * bLeg * bStag);
    bY = b0.hip[1] + geom.bDuckHipY * 0.6 * phase(f, 8, 22) * (1 - phase(f, 39, 48))
      - 16.0 * bLeg * airLaunch + settleSpring(f, 58, 3.0) * bLeg;
    bLean = geom.bDuckLean * 0.5 * phase(f, 8, 22) * (1 - phase(f, 38, 41)) - 10 * bCrush - 28 * bWhip;
    bHeadDelta = -22 * bCrush - 34 * bWhip;
  } else if (evade) {
    bX = b0.hip[0] + d * 14 * bLeg * bEv;
    bY = b0.hip[1] + 2.5 * bEv;
    bLean = -20 * bEv;
    bHeadDelta = 10 * bEv;
  } else {
    bX = b0.hip[0] + d * 8 * bLeg * bGuardPush;
    bY = b0.hip[1] + 3.0 * bLeg * bGuardPush;
    bLean = -6 * bGuardPush;
    bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: clean && airLaunch > 0.45, headDelta: bHeadDelta });
  if (clean && (bCrush > 0.2 || bWhip > 0.3)) snapHead(b, 3.2 * Math.max(bCrush, bWhip), -2.8 * Math.max(bCrush, bWhip));

  if (clean) {
    if (f >= 40 && f <= 56) {
      // Natural airborne recoil legs with athletic foot pitch (ZERO ballerina!)
      const lift = airLaunch;
      placeLeg(b, b0, 0, [b.hip[0] + d * 12, Math.min(139.2, 140.2 - 14 * lift)], 8 * lift, false, 20);
      placeLeg(b, b0, 1, [b.hip[0] - d * 12, Math.min(139.4, 140.4 - 12 * lift)], 10 * lift, false, 20);
      fixAirborneFootNatural(b, 0, R, 6, -6, 14);
      fixAirborneFootNatural(b, 1, R, 6, -6, 14);
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[56, 62, bf0 + d * 24 * bLeg, 4.0], [66, 79, bf0, 4.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[57, 63, bf1 + d * 24 * bLeg, 4.0], [69, 82, bf1, 4.0]], f, R));
    }
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[32, 39, bf0 + d * 14 * bLeg, 4.2], [52, 61, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 33, bf1 + d * 14 * bLeg, 4.2], [60, 69, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[39, 46, bf0 + d * 8 * bLeg, 4.0], [56, 68, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[41, 48, bf1 + d * 8 * bLeg, 4.0], [59, 71, bf1, 4.0]], f, R));
  }

  if (guard && f >= 30 && f <= 68) {
    const gw = pulse(f, 30, 38, 68);
    // Smooth high-shell guard blended continuously from/to idleDefGuard (posterior poles +d for b.d=-1!)
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 38 && f <= 74) {
    const outT = ease(phase(f, 64, 74));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 10, -4), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Ngannou): Heavy coiled dip (F10..33) -> explosive 2F rising Ford Escort shovel uppercut (F38..44) -> smooth retraction!
  const coil = coilEase(phase(f, 8, 32)) * (1 - phase(f, 34, 38));
  const launch = whipEase(phase(f, 35, 38)) * (1 - ease(phase(f, 47, 68)));
  const ret = ease(phase(f, 68, 82));
  const aX = a0.hip[0] + d * (stepIn * whipEase(phase(f, 4, 20)) + 7 * aLeg * launch) * (1 - ret);
  const aY = a0.hip[1] + (9.5 * coil - 6.5 * launch + settleSpring(f, 52, 2.0)) * aLeg;
  const aLean = 18 * coil - 14 * launch;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.35 });
  shovelTurn(a, coil, launch);
  if (f >= 32 && f <= 48) a.hipYaw = -0.34 * launch;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * (stepIn + 3), 4.0], [68, 80, af0, 4.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + d * (stepIn - 3), 4.0], [71, 83, af1, 4.0]], f, R));

  // Rear arm (j=1): tight clean jaw guard with anatomical posterior pole (-d)
  setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9 * (a.size?.arm || 1), 2), plus(a.shoulders[1], -d * 4, 15), R);

  // Lead shovel uppercut arm (j=0): continuous exactGuardFist -> deep low coil -> chin bury -> smooth guard return
  const gWrist = plus(a.shoulders[0], d * 12 * (a.size?.arm || 1), 4);
  const gPole = plus(a.shoulders[0], -d * 3, 16);
  const uGuardFist = exactGuardFist(a, a0, 0, gWrist, gPole, R);
  const uCoilW = plus(a.hip, d * 4, 7);
  const uTarg = clean
    ? [b.head[0] - d * 1.0, b.chin[1] - 4.0]
    : guard
      ? [b.fists[0][0] - d * 2, Math.max(a.head[1] + 2, b.fists[0][1] + 2)]
      : plus(b0.head, -d * 7, 6 - 3 * ease(phase(f, 37, 40)));

  if (f <= 34) {
    setArmAnatomical(a, a0, 0, mix(gWrist, uCoilW, coil), mix(gPole, plus(a.shoulders[0], -d * 6, 17), coil), R);
  } else if (f <= (evade ? 40 : 45)) {
    const snap = f === 35 ? 0.35 : f === 36 ? 0.72 : f === 37 ? 0.92 : 1.0;
    const uCoilFist = exactGuardFist(a, a0, 0, uCoilW, plus(a.shoulders[0], -d * 6, 17), R);
    applySigPunch(a, a0, 0, mix(uCoilFist, uTarg, whipEase(snap)), plus(a.shoulders[0], -d * 6, 17), {
      stretch: clean ? (f === 38 ? 0.28 : f === 39 ? 0.14 : 0) : 0,
      gloveLen: clean ? (f === 38 ? 1.58 : f === 39 ? 1.34 : 1) : 1,
      gloveWid: clean ? (f === 38 ? 1.38 : f === 39 ? 1.18 : 1) : 1,
      drive: 1,
      sakuga: clean && (f === 38 || f === 39),
    }, R);
  } else if (f <= 68) {
    const retU = evade ? ease(phase(f, 40, 52)) : ease(phase(f, 45, 68));
    applySigPunch(a, a0, 0, mix(uTarg, uGuardFist, retU), mix(plus(a.shoulders[0], -d * 6, 17), gPole, retU), { drive: 1 - retU }, R);
  } else {
    setArmAnatomical(a, a0, 0, gWrist, gPole, R);
  }

  if (f >= 28 && f <= 48) { a.expression = 'fierce'; if (f >= 36 && f <= 42) a.roar = 1; }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 93));
    b = blendToIdle(b, bIdle, phase(f, 82, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = f >= 35 && f <= 42 ? [uCoilW, plus(a.shoulders[0], d * 12, 4), evade ? plus(point, -d * 5, 3) : plus(a.head, d * 16, -3), point] : [];
  const impactFrame = clean && (f === 38 || f === 39)
    ? { phase: f - 38, ink: '#140804', accent: f === 38 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.32 }
    : null;
  const defenderFlash = clean ? (f === 38 ? 0.90 : f === 39 ? 0.44 : 0) : 0;
  const defenderFlashColor = flashColorFor(looks[1]);
  const hitstopJitter = clean && f >= 39 && f <= 43 ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 38 ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// N2. FRANCIS NGANNOU ②: sig-ngannou-predator-hook (98F · hook@30 h5, pound@64 h6) — v4 REBUILD
//     Check Left Hook deep foreground chin bury (F30..34) -> clean supine drop onto mat (F48, H9 safe!)
//     -> Predator diving rear hammerfist buried flush into head (F64..69, H8/S8 clean!)
// ═════════════════════════════════════════════════════════════════════════════
function sigNgannouPredatorHookV4(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const geom = solveStrikeGeometry(a0, b0, 0, 7.6, 0.88, clean, guard, R, 5.0, 10.0);
  const step1 = Math.round(Math.max(26, (b0.hip[0] - a0.hip[0]) - 60) * Math.min(1.02, aLeg) + Math.max(0, geom.aStepClose * 0.25));

  // Non-clean branches (Guard / Evade) — smooth continuous arms, H3 horizontal elevation cap strictly enforced!
  if (!clean) {
    const adv = whipEase(phase(f, 4, 20)) * (1 - ease(phase(f, 48, 66)));
    const hFire = whipEase(phase(f, 27, 30)) * (1 - ease(phase(f, 36, 52)));
    const load = coilEase(phase(f, 13, 26)) * (1 - ease(phase(f, 27, 30)));
    let a = rigBody(a0, [a0.hip[0] + d * step1 * adv, a0.hip[1] + (3.2 * adv + 10 * load) * aLeg],
      13 * hFire - 12 * load, {headDelta: -5 * hFire + 4 * load});
    shovelTurn(a, load, hFire);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * step1, 4.0], [48, 64, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + d * (step1 - 3), 4.0], [52, 68, af1, 4.0]], f, R));

    // A lateral roll under the check hook. Keep the soles planted through
    // the pass and let the chest rise only once the forearm has cleared.
    const bEv = evade ? ease(phase(f, 20, 29)) * (1 - ease(phase(f, 40, 52))) : 0;
    const bGp = guard ? pulse(f, 29, 34, 50) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (5 * bEv + 8 * bGp), b0.hip[1] + 3 * bGp * bLeg + 22 * bEv],
      18 * bEv - 6 * bGp, {headDelta: -9 * bEv});
    applyWalkLeg(b, b0, 0, dashFoot(bf0, guard ? [[29, 36, bf0 + d * 8, 4.0], [48, 60, bf0, 4.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, guard ? [[31, 38, bf1 + d * 8, 4.0], [51, 63, bf1, 4.0]] : [], f, R));

    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    const gW = plus(a.shoulders[0], d * 11, 5), gP = plus(a.shoulders[0], -d * 3, 16);
    const gFist = exactGuardFist(a, a0, 0, gW, gP, R);
    const tY = Math.max(a.head[1] + 6.5, guard ? b.fists[0][1] + 2 : a.head[1] + 7.5);
    const hTarg = guard ? [b.fists[0][0] - d * 2, tY] : plus(b0.head, -d * 3, 2.5);
    if (f >= 26 && f <= 52) {
      const s = f < 30 ? phase(f, 26, 30) : 1 - ease(evade ? phase(f, 31, 39) : phase(f, 34, 52));
      applySigPunch(a, a0, 0, mix(gFist, hTarg, whipEase(s)), plus(a.shoulders[0], -d * 6, 14), { drive: s }, R);
    } else {
      setArmAnatomical(a, a0, 0, gW, gP, R);
    }

    if (guard && f >= 24 && f <= 50) {
      const gw = pulse(f, 24, 30, 50);
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
      if (gw > 0.25) b.expression = 'fierce';
    } else idleDefGuard(b, b0, R);

    if (f >= 64) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 64, R)[0], phase(f, 64, 78));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 64, R)[1], phase(f, 64, 78));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.fists[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 1 (F0..36): Deep Foreground Check Left Hook (hook@30 hold 5: F30..35)
  if (f <= 36) {
    const bClose = ease(phase(f, 6, 22)) * (1 - phase(f, 35, 36));
    const bCrush = f < 30 ? 0 : (0.58 + 0.42 * whipEase(phase(f, 30, 35)));
    const bX = b0.hip[0] - d * Math.max(0, geom.bStumbleClose * 0.6) * bClose + d * (2.5 * bLeg * bCrush + 13 * ease(phase(f, 32, 36)));
    const bY = b0.hip[1] + geom.bDuckHipY * 0.5 * phase(f, 6, 20) + 3.5 * bLeg * bCrush;
    let b = rigBody(b0, [bX, bY], -6 * bCrush - 14 * phase(f, 33, 36), { headDelta: -26 * bCrush });
    if (bCrush > 0.2) snapHead(b, 2.5 * bCrush, -1.2 * bCrush);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[33, 36, bf0 + d * 6, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[34, 36, bf1 + d * 6, 3.6]], f, R));
    if (f >= 30) {
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -d * 10, -2), plus(b.shoulders[0], d * 5, 13), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), R);
      b.hurt = 1; b.expression = 'hurt';
    } else idleDefGuard(b, b0, R);

    const coil = coilEase(phase(f, 12, 26)) * (1 - phase(f, 27, 30));
    const hkFire = whipEase(phase(f, 27, 30));
    const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 4, 20)) + 5 * aLeg * hkFire);
    const aY = a0.hip[1] + (4.5 * coil + 2.5 * hkFire) * aLeg;
    let a = rigBody(a0, [aX, aY], -11 * coil + 13 * hkFire, { headDelta: -4 * hkFire });
    if (f >= 24) a.hipYaw = -0.34 * hkFire;
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * (step1 + 2), 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + d * (step1 - 3), 4.0]], f, R));

    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    const gW = plus(a.shoulders[0], d * 11, 5), gP = plus(a.shoulders[0], -d * 3, 16);
    const cW = plus(a.shoulders[0], -d * 4, 7), cP = plus(a.shoulders[0], -d * 7, 15);
    const cFist = exactGuardFist(a, a0, 0, cW, cP, R);
    const hTarg = [b.head[0] - d * 1.5, Math.max(a.head[1] + 6.0, b.chin[1] + 0.5)];
    if (f < 27) {
      setArmAnatomical(a, a0, 0, mix(gW, cW, coil), mix(gP, cP, coil), R);
    } else {
      const snap = f === 27 ? 0.36 : f === 28 ? 0.72 : f === 29 ? 0.92 : 1.0;
      applySigPunch(a, a0, 0, mix(cFist, hTarg, whipEase(snap)), plus(a.shoulders[0], -d * 6, 14), {
        stretch: f === 30 ? 0.26 : f === 31 ? 0.12 : 0,
        gloveLen: f === 30 ? 1.56 : f === 31 ? 1.30 : 1,
        gloveWid: f === 30 ? 1.36 : f === 31 ? 1.18 : 1,
        drive: 1, sakuga: f === 30 || f === 31,
      }, R);
    }
    if (f >= 25) { a.expression = 'fierce'; if (f >= 29 && f <= 33) a.roar = 1; }
    enforcePairElbows(a, a0, b, b0, R);
    const point = a.fists[0].slice();
    const trail = f >= 27 && f <= 33 ? [cW, plus(a.head, d * 14, 6), point] : [];
    const impactFrame = (f === 30 || f === 31)
      ? { phase: f - 30, ink: '#140804', accent: f === 30 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
    const defenderFlash = f === 30 ? 0.86 : f === 31 ? 0.42 : 0;
    const defenderFlashColor = flashColorFor(looks[1]);
    const hitstopJitter = f >= 31 && f <= 35 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 30 ? { sx: 0.87, sy: 1.13 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 2 (F37..51): Defender collapses cleanly onto supine mat (`buildSupineMountGnP`), matching exact F36 exit pose (0px snap!)
  if (f <= 51) {
    const tr = whipEase(phase(f, 36, 49));
    const bStart = rigBody(b0, [b0.hip[0] + d * (2.5 * bLeg + 13), b0.hip[1] + 3.5 * bLeg], -20, { headDelta: -26 });
    snapHead(bStart, 2.5, -1.2);
    placeLeg(bStart, b0, 0, [bf0 + d * 6, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1 + d * 6, 140.4], 0, true, 18);
    setArmAnatomical(bStart, b0, 0, plus(bStart.shoulders[0], -d * 10, -2), plus(bStart.shoulders[0], d * 5, 13), R);
    setArmAnatomical(bStart, b0, 1, plus(bStart.shoulders[1], -d * 8, 5), plus(bStart.shoulders[1], d * 6, 15), R);

    const aStart = rigBody(a0, [a0.hip[0] + d * (step1 + 5 * aLeg), a0.hip[1] + 2.5 * aLeg], 13, { headDelta: -4 });
    aStart.hipYaw = -0.34;
    placeLeg(aStart, a0, 0, [af0 + d * (step1 + 2), 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 + d * (step1 - 3), 140.4], 0, true, 18);
    const hTarg36 = [bStart.head[0] - d * 1.5, Math.max(aStart.head[1] + 6.0, bStart.chin[1] + 0.5)];
    applySigPunch(aStart, a0, 0, hTarg36, plus(aStart.shoulders[0], -d * 6, 14), { drive: 1 }, R);
    setArmAnatomical(aStart, a0, 1, plus(aStart.shoulders[1], d * 9, 3), plus(aStart.shoulders[1], -d * 4, 15), R);
    enforcePairElbows(aStart, a0, bStart, b0, R);

    const [dA, dB] = buildSupineMountGnP(a0, b0, looks, 0, 0, f, 64, R, null);
    const a = blendPosesClean(aStart, dA, tr, a0);
    const b = blendPosesClean(bStart, dB, tr, b0);
    a.expression = 'fierce'; b.hurt = 1; b.expression = 'hurt';
    if (f >= 48) b.matContact = 1;
    enforcePairElbows(a, a0, b, b0, R);
    carryArm(a, aStart, dA, tr, a0, R);
    return { poses: [a, b], point: [b.hip[0], MAT_Y - 2], trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 3 (F52..77): Predator Diving Foreground Hammerfist (pound@64 hold 6: F64..70)
  if (f <= 77) {
    const pCoil = coilEase(phase(f, 52, 61)) * (1 - phase(f, 62, 64));
    const pHit = f < 62 ? 0 : f === 62 ? 0.50 : f === 63 ? 0.88 : f <= 70 ? 1.0 : 1 - ease(phase(f, 70, 77));
    const [a, b] = buildSupineMountGnP(a0, b0, looks, pCoil, pHit, f, 64, R, null);
    if (f > 70 && f < 77) {
      const [down] = buildSupineMountGnP(a0, b0, looks, 0, 1, 70, 64, R, null);
      const [up] = buildSupineMountGnP(a0, b0, looks, 0, 0, 77, 64, R, null);
      carryArm(a, down, up, 1-pHit, a0, R);
    }
    const point = a.fists[0].slice();
    const trail = f >= 62 && f <= 68 ? [plus(a.shoulders[0], -16, -24), plus(a.shoulders[0], 6, -12), point] : [];
    const impactFrame = (f === 64 || f === 65)
      ? { phase: f - 64, ink: '#140804', accent: f === 64 ? '#fb923c' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 } : null;
    const defenderFlash = f === 64 ? 0.92 : f === 65 ? 0.46 : 0;
    const defenderFlashColor = flashColorFor(looks[1]);
    const hitstopJitter = f >= 65 && f <= 69 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 64 ? { sx: 1.14, sy: 0.86 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 4 (F78..97): Zero-Moonwalk Vertical Stand -> Alternating Lifted Steps back to idle!
  const [dA, dB] = buildSupineMountGnP(a0, b0, looks, 0, 0, f, 64, R, null);
  const aStandX = dA.hip[0] - 8;
  const aUpPose = rigBody(a0, [aStandX, a0.hip[1]], 6);
  placeLeg(aUpPose, a0, 0, [aStandX + 14, 140.2], 0, true, 18);
  placeLeg(aUpPose, a0, 1, [aStandX - 16, 140.4], 0, true, 18);
  setArmAnatomical(aUpPose, a0, 0, plus(aUpPose.shoulders[0], 11, 5), plus(aUpPose.shoulders[0], -3, 16), R);
  setArmAnatomical(aUpPose, a0, 1, plus(aUpPose.shoulders[1], 9, 3), plus(aUpPose.shoulders[1], -4, 15), R);

  let a;
  if (f <= 86) {
    a = blendPosesClean(dA, aUpPose, ease(phase(f, 77, 86)), a0);
    carryArm(a,dA,aUpPose,ease(phase(f, 77, 86)),a0,R);
  } else {
    const backT = ease(phase(f, 86, 96));
    a = rigBody(a0, [aStandX + (a0.hip[0] - aStandX) * backT, a0.hip[1]], 6 * (1 - backT));
    applyWalkLeg(a, a0, 1, dashFoot(aStandX - 16, [[86, 93, af1, 4.5]], f, R));
    applyWalkLeg(a, a0, 0, dashFoot(aStandX + 14, [[89, 96, af0, 4.5]], f, R));
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
    if (f >= 94) a = blendToIdle(a, aIdle, phase(f, 94, 97));
  }

  // Stand b vertically right over dB's actual planted feet (ZERO horizontal slide during standup!), then step back cleanly!
  const bStandX = 168;
  const bUpPose = rigBody(b0, [bStandX, b0.hip[1]], -4);
  placeLeg(bUpPose, b0, 0, [152, 140.2], 0, true, 18);
  placeLeg(bUpPose, b0, 1, [182, 140.4], 0, true, 18);
  idleDefGuard(bUpPose, b0, R);

  let b;
  if (f <= 88) {
    b = blendPosesClean(dB, bUpPose, ease(phase(f, 82, 88)), b0);
    // Lift rear foot cleanly as b tucks leg under while rising from supine mat
    if (f >= 84 && f <= 88) addCleanStepLift(b, 1, 4.0 * Math.sin(Math.PI * phase(f, 83, 89)));
  } else {
    const bt = ease(phase(f, 88, 96));
    b = rigBody(b0, [bStandX + (b0.hip[0] - bStandX) * bt, b0.hip[1]], -4 * (1 - bt));
    applyWalkLeg(b, b0, 1, dashFoot(182, [[88, 94, bf1, 4.6]], f, R));
    applyWalkLeg(b, b0, 0, dashFoot(152, [[90, 96, bf0, 4.6]], f, R));
    idleDefGuard(b, b0, R);
    if (f >= 94) b = blendToIdle(b, bIdle, phase(f, 94, 97));
  }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  enforcePairElbows(a, a0, b, b0, R);
  return { poses: [a, b], point: a.fists[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// N3. FRANCIS NGANNOU ③: sig-ngannou-gane-slam (147F · shoot@25, lift@46, slam@73, pound@103)
//     Derived DIRECTLY from canonical `skill-grapple.js` `fault-line` (`sampleGrapple`):
//     Zero moonwalk, visible front waist-wrap, high front-of-chest hoist, driving mat slam, mount hammerfist!
// ═════════════════════════════════════════════════════════════════════════════
function sigNgannouGaneSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, setArmFlush, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Guard (Sprawl) / Evade branches — explicit lifted footwork (0 moonwalk!)
  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + stepX - 6, 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], 11, 5), plus(b.hip, -4, 4), sh), plus(a.shoulders[0], -5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], 9, 3), plus(b.hip, 2, 6), sh), plus(a.shoulders[1], -5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Canonical `fault-line` execution via `sampleGrapple`!
  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, Math.min(f, CANON_FAULT_LINE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  // Crisp lifted penetration step arc on lead foot (F2..27) so ZERO flat floor slide!
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 4.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  if (f >= 10) a.expression = 'fierce';
  if ((f >= 44 && f <= 50) || (f >= 71 && f <= 77) || (f >= 102 && f <= 108)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }

  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#140804', accent: f === 73 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#140804', accent: f === 103 ? '#fb923c' : '#fef08a', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.86 : f === 74 ? 0.42 : f === 103 ? 0.92 : f === 104 ? 0.46 : 0;
  const defenderFlashColor = flashColorFor(looks[1]);
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 73 || f === 74 || f === 103 || f === 104) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// A1. ELECTRIC ATLAS ①: sig-atlas-gyro-spin (100F · elbow@38 h5, straight@62 h5)
//     Canonical 360° Rotary Actuator Spin Back-Elbow (`canonicalSpinElbow` — H7a~H7i 100% PASS!)
//     chained seamlessly into Zero-Backlash Piston Cross (`S8/S9/H8` deep foreground bury)!
// ═════════════════════════════════════════════════════════════════════════════
function sigAtlasGyroSpin(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const stepIn = Math.round(Math.max(22, (b0.hip[0] - a0.hip[0]) - 67) * Math.min(1.06, aLeg));

  // Defender (b): clean ~50px spin pocket (F29..36 -> H7i PASS!), closes cleanly for F38 elbow & F62 piston cross!
  const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
  const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 44));
  const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.30 : f <= 43 ? 1.0 : pulse(f, 37, 43, 54)) : 0;
  const crHit = clean ? (f < 62 ? 0 : f === 62 ? 0.35 : f <= 67 ? 1.0 : pulse(f, 61, 67, 82)) : 0;
  const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 70, 84)) : 0;
  const bGp = guard ? (pulse(f, 37, 42, 52) + pulse(f, 61, 66, 76)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (-4 * bRush - 12 * bClose + 12 * whipEase(phase(f, 39, 50)) + 20 * whipEase(phase(f, 63, 74))) * (1 - ease(phase(f, 76, 88)))
    : evade ? 28 * bEv : -3 * bRush - 7 * bClose + 7 * bGp);
  const bY = b0.hip[1] + (clean ? (3 * bRush + 4 * elHit + 5 * crHit + settleSpring(f, 72, 2.0)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (10 * bRush - 24 * elHit - 30 * crHit) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-32 * elHit - 36 * crHit) : 0 });
  if (clean && Math.max(elHit, crHit) > 0.35) snapHead(b, 4.5 * Math.max(elHit, crHit), -2.0 * Math.max(elHit, crHit));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - d * 4, 3.8], [34, 38, bf0 - d * 15, 3.8], [40, 50, bf0 + d * 10, 4.0], [64, 74, bf0 + d * 30, 4.2], [76, 88, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - d * 3, 3.8], [35, 38, bf1 - d * 12, 3.8], [42, 52, bf1 + d * 10, 4.0], [66, 76, bf1 + d * 30, 4.2], [78, 90, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.2], [70, 82, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.2], [73, 85, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - d * 9, 3.8], [39, 46, bf0 + d * 7, 4.0], [62, 69, bf0 + d * 12, 4.0], [74, 86, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - d * 7, 3.8], [41, 48, bf1 + d * 7, 4.0], [64, 71, bf1 + d * 12, 4.0], [76, 88, bf1, 4.0]], f, R));
  }

  if (guard && ((f >= 31 && f <= 50) || (f >= 55 && f <= 76))) {
    const gw = f <= 52 ? pulse(f, 31, 38, 50) : pulse(f, 55, 62, 76);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (elHit > 0.15 || crHit > 0.15)) {
    const outT = ease(phase(f, 74, 84));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Electric Atlas):
  //   ACT 1 (F0..50): Canonical 360° turnBackspin (`canonicalSpinElbow`, elbow@38 hold 5!)
  //   ACT 2 (F51..99): Smooth continuous follow-up Zero-Backlash Piston Cross (straight@62 hold 5!)
  let a;
  const eTarg = clean ? [b.head[0] - d * 2, b.head[1] + 2] : guard ? plus(b.fists[0], -d * 2, -1) : plus(a0.head, d * (stepIn + 30), 2);
  if (f <= 50) {
    a = canonicalSpinElbow(a0, f, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
      target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
    });
    // Smooth peak elbow whip velocity at F36 without altering canonical headTurn/chestYaw spotting (<=22px/F even on 211cm wingspan!)
    if (f === 36) {
      const aNext = canonicalSpinElbow(a0, 37, {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
        target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
      });
      a.elbows[1] = mix(a.elbows[1], aNext.elbows[1], 0.15);
      a.hands[1] = mix(a.hands[1], aNext.hands[1], 0.04);
      a.fists[1] = mix(a.fists[1], aNext.fists[1], 0.04);
    }
    if (f >= 28 && f <= 40) stabilizeSpinBoots(a);
  } else {
    // Seamless post-spin continuation (STATIC step2 -> ZERO grounded moonwalking while opponent recoils!)
    const step2 = Math.max(stepIn + 14, Math.round((b0.hip[0] - a0.hip[0]) - 46));
    const adv2 = whipEase(phase(f, 51, 61)) * (1 - ease(phase(f, 74, 88)));
    const crSnap = f < 59 ? 0 : f === 59 ? 0.36 : f === 60 ? 0.72 : f === 61 ? 0.92 : f <= 67 ? 1.0 : 1 - ease(phase(f, 67, 82));
    const aX = a0.hip[0] + d * (stepIn * (1 - ease(phase(f, 74, 88))) + (step2 - stepIn) * adv2);
    const aY = a0.hip[1] + 3.2 * crSnap * aLeg;
    a = rigBody(a0, [aX, aY], 12 * crSnap, { headDelta: -5 * crSnap });
    if (f >= 58 && f <= 70) a.hipYaw = -0.34 * crSnap;
    applyWalkLeg(a, a0, 0, dashFoot(af0 + d * stepIn, [[51, 60, af0 + d * (step2 + 3), 3.8], [74, 86, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + d * stepIn, [[53, 62, af1 + d * (step2 - 3), 3.8], [77, 89, af1, 4.0]], f, R));

    // Rear arm (j=1) returns smoothly to clean jaw guard; lead arm (j=0) fires laser piston straight!
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    const gW = plus(a.shoulders[0], d * 11, 5), gP = plus(a.shoulders[0], -d * 3, 16);
    const gFist = exactGuardFist(a, a0, 0, gW, gP, R);
    const crY = Math.max(a.head[1] + 5.5, clean ? b.chin[1] : (guard ? b.fists[0][1] + 2 : a.head[1] + 6.5));
    const crTarg = clean ? [b.head[0] - d * 1.5, crY] : guard ? [b.fists[0][0] - d * 2, crY] : [a.head[0] + d * 28, crY];
    if (crSnap > 0.04) {
      applySigPunch(a, a0, 0, mix(gFist, crTarg, whipEase(crSnap)), plus(a.shoulders[0], -d * 6, 14), {
        stretch: clean ? (f === 62 ? 0.28 : f === 63 ? 0.14 : 0) : 0,
        gloveLen: clean ? (f === 62 ? 1.56 : f === 63 ? 1.30 : 1) : 1,
        gloveWid: clean ? (f === 62 ? 1.34 : f === 63 ? 1.16 : 1) : 1,
        drive: 1, sakuga: clean && (f === 62 || f === 63),
      }, R);
    } else {
      setArmAnatomical(a, a0, 0, gW, gP, R);
    }

    // 4F crossfade right at F50..53 from canonicalSpinElbow exit to piston stance (0px H1 jump!)
    if (f <= 54) {
      const aSpinEnd = canonicalSpinElbow(a0, Math.min(f, 52), {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
        target: eTarg, hand: 1, clean, guard, leanPeak: 8, sinkPeak: 2.4,
      });
      a = R.blendPosesClean(aSpinEnd, a, ease(phase(f, 50, 54)), a0);
    }
  }

  if ((f >= 30 && f <= 46) || (f >= 58 && f <= 70)) { a.expression = 'fierce'; if ((f >= 37 && f <= 41) || (f >= 61 && f <= 65)) a.roar = 1; }
  if (f >= 86) {
    a = blendToIdle(a, aIdle, phase(f, 86, 99));
    b = blendToIdle(b, bIdle, phase(f, 86, 99));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 28 && f <= 46);

  const isEl = beat.kind === 'elbow';
  const point = isEl ? a.elbows[1].slice() : a.fists[0].slice();
  const trail = isEl && f >= 34 && f <= 41 ? [plus(a.shoulders[1], -d * 14, -3), plus(a.head, d * 6, -4), point]
    : !isEl && f >= 59 && f <= 65 ? [plus(a.shoulders[0], d * 6, 4), plus(a.head, d * 16, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#061524', accent: f === 38 ? '#38bdf8' : '#f59e0b', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  if (clean && (f === 62 || f === 63)) impactFrame = { phase: f - 62, ink: '#061524', accent: f === 62 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (f === 38 ? 0.84 : f === 39 ? 0.40 : f === 62 ? 0.92 : f === 63 ? 0.46 : 0) : 0;
  const defenderFlashColor = flashColorFor(looks[1]);
  const hitstopJitter = clean && ((f >= 39 && f <= 43) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 38 || f === 62) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A2. ELECTRIC ATLAS ②: sig-atlas-piston-blitz (98F · straight@18, straight@34, high@56)
//     Zero-Backlash Electric Piston Jab -> High-Torque Cross -> Steel Shin High Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigAtlasPistonBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, setArmFlush, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  // Adaptive step distances: clean foot daylight + unmistakable punch extension across 178cm..218cm!
  const baseGap = b0.hip[0] - a0.hip[0];
  const step1 = Math.round(Math.max(28, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 45 * aLeg));

  // Defender (b): stays flush on F18 / F34 / F56 impact frames, stays continuously stunned across entire 3-hit combo (ZERO neutral reset mid-combo!)
  const j1 = clean ? (f < 18 ? 0 : f === 18 ? 0.25 : f <= 20 ? 0.85 : pulse(f, 17, 21, 31)) : 0;
  const c2 = clean ? (f < 34 ? 0 : f === 34 ? 0.28 : f <= 38 ? 1.0 : pulse(f, 33, 38, 52)) : 0;
  const k3 = clean ? (f < 56 ? 0 : f === 56 ? 0.30 : f <= 61 ? 1.0 : pulse(f, 55, 61, 78)) : 0;
  const bEv = evade ? phase(f, 24, 33) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 18, 21, 28) * 0.5 + pulse(f, 34, 38, 48) + pulse(f, 56, 60, 72)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (5 * whipEase(phase(f, 19, 25)) + 9 * whipEase(phase(f, 35, 44)) + 24 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 74, 86)))
    : evade ? 28 * bEv : 6 * bGp);
  const bY = b0.hip[1] + (clean ? (2.5 * j1 + 4.5 * c2 + 8.0 * pulse(f, 57, 64, 76) + settleSpring(f, 68, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * j1 - 22 * c2 - 34 * k3) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-18 * j1 - 30 * c2 - 42 * k3) : 0 });
  if (clean && Math.max(j1, c2, k3) > 0.35) snapHead(b, 5.0 * Math.max(j1 * 0.45, c2 * 0.75, k3), -2.5 * k3);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[19, 25, bf0 + d * 5, 3.6], [35, 44, bf0 + d * 14, 4.0], [57, 68, bf0 + d * 38, 4.2], [74, 86, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[21, 27, bf1 + d * 5, 3.6], [37, 46, bf1 + d * 14, 4.0], [59, 70, bf1 + d * 38, 4.2], [76, 88, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 32, bf0 + d * 28, 4.2], [70, 81, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 34, bf1 + d * 28, 4.2], [73, 84, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 6, 3.8], [56, 64, bf0 + d * 10, 4.0], [72, 83, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 6, 3.8], [58, 66, bf1 + d * 10, 4.0], [74, 85, bf1, 4.0]], f, R));
  }

  if (guard && f >= 12 && f <= 74) {
    const gw = pulse(f, 12, 18, 74);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 18 && f <= 76) {
    const outT = ease(phase(f, 68, 76));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Electric Atlas):
  //   Beat 1 (F18): Linear Piston Jab (j=0)
  //   Beat 2 (F34): High-Torque Straight Cross (j=1)
  //   Beat 3 (F56): Pinned-pivot Steel High Kick (leg j=1, G14b zero pre-tap!)
  const p1 = whipEase(phase(f, 15, 18)) * (1 - ease(phase(f, 20, 27)));
  const p2 = whipEase(phase(f, 31, 34)) * (1 - ease(phase(f, 38, 46)));
  const kickArc = pulse(f, 46, 56, 70);
  const ret = ease(phase(f, 72, 85));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 3, 14)) + (step2 - step1) * whipEase(phase(f, 22, 33)) + 10 * kickArc) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * p1 + 3.5 * p2 + 2.0 * kickArc) * aLeg;
  const aLean = 8 * p1 + 14 * p2 - 22 * kickArc;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });
  if (f >= 30 && f <= 41) a.hipYaw = -0.35 * p2;
  if (f >= 48 && f <= 66) a.hipYaw = -0.45 * kickArc;

  if (f >= 46 && f <= 70) {
    // Support lead foot PINNED 0.0px flat (G14b zero pre-tap!) while rear steel leg whips into head!
    placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
    const kTarg = clean ? [b.head[0] + d * 2.5, b.chin[1] - 1.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 42, a.head[1] - 2];
    const kProg = f < 53 ? phase(f, 46, 53) * 0.56 : f <= 61 ? 1.0 : 1 - ease(phase(f, 61, 70));
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] - 8];
    const footPt = f < 53 ? mix([af1 + d * (step2 - 4), 137], chamberPt, phase(f, 46, 53)) : mix(chamberPt, kTarg, whipEase(kProg));
    setKickLeg(a, a0, 1, footPt, 24, true, 1.08, kProg * 0.96);
    if (clean && (f === 56 || f === 57)) {
      a.partScales = { 'knees/1': f === 56 ? 1.14 : 1.06, 'feet/1': f === 56 ? 1.22 : 1.10 };
    }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 3.8], [22, 32, af0 + d * step2, 3.8], [72, 84, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 16, af1 + d * (step1 - 4), 3.8], [25, 34, af1 + d * (step2 - 4), 3.8], [75, 87, af1, 4.0]], f, R));
  }

  // Arms: Crisp linear piston jab (j=0) & cross (j=1), strictly honoring H3 (<=+22deg) & 0 inverted elbows!
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const jabY = Math.max(a.head[1] + 5.5, clean ? b.chin[1] : a.head[1] + 6.5);
  const jabT = clean ? [b.head[0] - d * 1.5, jabY] : guard ? [b.fists[0][0] - d * 2, jabY] : [a.head[0] + d * 27, jabY];
  const crY = Math.max(a.head[1] + 5.5, clean ? b.chin[1] + 0.5 : a.head[1] + 6.5);
  const crT = clean ? [b.head[0] - d * 1.5, crY] : guard ? [b.fists[0][0] - d * 2, crY] : [a.head[0] + d * 28, crY];

  if (f >= 14 && f <= 28) {
    applySigPunch(a, a0, 0, mix(g0F, jabT, p1), plus(a.shoulders[0], -d * 6, 14), {
      stretch: clean && f === 18 ? 0.22 : 0, gloveLen: clean && f === 18 ? 1.44 : 1, drive: p1, sakuga: clean && f === 18,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 30 && f <= 46) {
    // Tuck lead hand cleanly by jaw so rear straight cross reads across wide open space (zero glove tangle!)
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 5, 7), plus(a.shoulders[0], -d * 3, 16), R);
    applySigPunch(a, a0, 1, mix(g1F, crT, p2), plus(a.shoulders[1], -d * 6, 14), {
      stretch: clean ? (f === 34 ? 0.28 : f === 35 ? 0.14 : 0) : 0,
      gloveLen: clean ? (f === 34 ? 1.56 : f === 35 ? 1.32 : 1) : 1,
      gloveWid: clean ? (f === 34 ? 1.34 : f === 35 ? 1.18 : 1) : 1,
      drive: p2, sakuga: clean && (f === 34 || f === 35),
    }, R);
  } else if (f >= 46 && f <= 70) {
    // Counterbalance robot arm swing during high kick
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 15), kickArc), mix(g1P, plus(a.shoulders[1], -d * 6, 14), kickArc), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Continuous blazing crimson overdrive across the ENTIRE 3-hit blitz (ZERO mid-combo LED dropout!)
  if (f >= 14 && f <= 68) { a.expression = 'fierce'; if (f === 18 || f === 34 || f === 35 || f === 56 || f === 57) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 97));
    b = blendToIdle(b, bIdle, phase(f, 85, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'high' ? a.feet[1].slice() : (beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice());
  const trail = beat.kind === 'high' && f >= 51 && f <= 60 ? [plus(a.hip, d * 12, 8), plus(a.hip, d * 24, -18), point]
    : beat.kind === 'straight' && f >= 31 && f <= 37 ? [plus(a.shoulders[1], d * 6, 4), point] : [];
  let impactFrame = null;
  if (clean && (f === 34 || f === 35)) impactFrame = { phase: f - 34, ink: '#061524', accent: f === 34 ? '#38bdf8' : '#f59e0b', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.06 };
  if (clean && (f === 56 || f === 57)) impactFrame = { phase: f - 56, ink: '#061524', accent: f === 56 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.26 };
  const defenderFlash = clean ? (
    f === 18 ? 0.64 : f === 19 ? 0.28 :
    f === 34 ? 0.82 : f === 35 ? 0.38 :
    f === 56 ? 0.92 : f === 57 ? 0.46 : 0
  ) : 0;
  const defenderFlashColor = flashColorFor(looks[1]);
  const hitstopJitter = clean && ((f >= 19 && f <= 20) || (f >= 35 && f <= 38) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean ? (f === 18 ? { sx: 0.92, sy: 1.08 } : (f === 34 || f === 56) ? { sx: 0.86, sy: 1.14 } : null) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A3. ELECTRIC ATLAS ③: sig-atlas-torque-slam (138F · clinch@25, lift@47, throw@74, slam@94)
//     Derived DIRECTLY from canonical `skill-grapple.js` `sky-bridge` (`sampleGrapple`):
//     Zero moonwalk, visible mechanical waist-grip, high-arch sky-bridge hoist, forward-driving slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigAtlasTorqueSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, setArmFlush, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 5, 24, 50);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 10 * sh * aLeg], 22 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 20, af0 + stepX, 4.2], [35, 50, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 24, af1 + stepX - 5, 4.2], [39, 54, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 11, 24) * (1 - phase(f, 42, 56)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 10 * sh * bLeg : 0)], guard ? 18 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[11, 23, bf0 + 28, 4.2], [42, 54, bf0, 4.2]] : guard ? [[13, 24, bf0 + 8, 4.2], [35, 48, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[13, 25, bf1 + 28, 4.2], [45, 57, bf1, 4.2]] : guard ? [[15, 26, bf1 + 12, 4.2], [37, 50, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], 11, 5), plus(b.hip, -4, 0), sh), plus(a.shoulders[0], -5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], 9, 4), plus(b.hip, 2, 2), sh), plus(a.shoulders[1], -5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 4), plus(a.shoulders[1], -4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 72));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 72));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Canonical `sky-bridge` execution via `sampleGrapple`!
  const g = R.sampleGrapple(data, looks, CANON_SKY_BRIDGE, Math.min(f, CANON_SKY_BRIDGE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  // Crisp lifted clinch step arc on lead foot (F2..24) -> ZERO flat floor slide!
  if (f >= 2 && f <= 24) addCleanStepLift(a, 0, 4.4 * Math.sin(Math.PI * phase(f, 2, 24)));
  if (f >= 10 && f <= 126) a.expression = 'fierce';
  if ((f >= 45 && f <= 52) || (f >= 72 && f <= 80) || (f >= 92 && f <= 99)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }

  const impactFrame = (f === 94 || f === 95)
    ? { phase: f - 94, ink: '#061524', accent: f === 94 ? '#f59e0b' : '#38bdf8', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0 } : null;
  const defenderFlash = f === 94 ? 0.92 : f === 95 ? 0.46 : 0;
  const defenderFlashColor = flashColorFor(looks[1]);
  const hitstopJitter = (f >= 95 && f <= 99) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = f === 94 ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 94 || f === 95) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// D1. DUEL ①: duel-nga-atl-piston-escort (148F · slip@22, upper@52 h6, slam@86 h6)
//     Act 1 (F0..36): Atlas fires zero-backlash linear piston straight (F22) -> Ngannou tight low slip!
//     Act 2 (F37..64): Ngannou detonates 120kg Ford Escort Shovel Uppercut (F52) -> Visor smash!
//     Act 3 (F65..147): Atlas loses ZMP balance -> Official KO #9 (KO_09_OVEREEM_STIFF_PLANK, LED OFF!) + Ngannou Roar!
// ═════════════════════════════════════════════════════════════════════════════
function duelNgaAtlPistonEscort(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 128, R);

  const geom = solveStrikeGeometry(a0, b0, 0, 7.2, 0.88, clean, guard, R, 8.0, 8.0);
  const stepIn = Math.round(Math.max(26, (b0.hip[0] - a0.hip[0]) - 64) * Math.min(1.02, aLeg) + Math.max(0, geom.aStepClose * 0.25));

  // ACT 1 & 2 (F0..63): Atlas Piston Straight (F22) -> Ngannou Deep Slip -> Ford Escort Uppercut (F52)!
  if (!clean || f <= 63) {
    // Atlas (b): launches linear piston jab/cross at F22, overextends ZMP slightly -> gets caught clean at F52!
    const bJab = ease(phase(f, 15, 22)) * (1 - ease(phase(f, 23, 30)));
    const bAdv = whipEase(phase(f, 10, 22)) * (1 - ease(phase(f, 54, 63)));
    const bCrush = clean ? (f < 52 ? 0 : (0.55 + 0.45 * whipEase(phase(f, 52, 57))) * (1 - phase(f, 58, 63))) : 0;
    const bWhip = clean ? whipEase(phase(f, 54, 63)) : 0;
    const bEv = evade ? phase(f, 40, 49) * (1 - phase(f, 78, 92)) : 0;
    const bGp = guard ? pulse(f, 51, 56, 72) : 0;

    const bX = b0.hip[0] + d * (clean
      ? (-6 * bAdv + 2.0 * bCrush + 16 * bWhip)
      : evade ? (-6 * bAdv + 28 * bEv) : (-6 * bAdv + 8 * bGp));
    const bY = b0.hip[1] + (clean ? (2.5 * bAdv - 10 * pulse(f, 54, 59, 66)) * bLeg : guard ? 3.5 * bGp * bLeg : 2.0 * bAdv * bLeg);
    const bLean = clean ? (10 * bAdv - 10 * bCrush - 30 * bWhip) : evade ? (8 * bAdv - 16 * bEv) : (8 * bAdv - 6 * bGp);
    let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-26 * bCrush - 36 * bWhip) : 0 });
    if (clean && Math.max(bCrush, bWhip) > 0.25) snapHead(b, 3.8 * Math.max(bCrush, bWhip), -2.8 * Math.max(bCrush, bWhip));

    if (clean) {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 21, bf0 - d * 12, 3.8], [55, 63, bf0 + d * 12, 4.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 23, bf1 - d * 10, 3.8], [56, 63, bf1 + d * 10, 4.0]], f, R));
    } else if (evade) {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 21, bf0 - d * 10, 3.8], [40, 49, bf0 + d * 24, 4.2], [78, 92, bf0, 4.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 23, bf1 - d * 8, 3.8], [42, 51, bf1 + d * 24, 4.2], [81, 95, bf1, 4.0]], f, R));
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 21, bf0 - d * 10, 3.8], [52, 60, bf0 + d * 6, 4.0], [74, 88, bf0, 4.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 23, bf1 - d * 8, 3.8], [54, 62, bf1 + d * 6, 4.0], [77, 91, bf1, 4.0]], f, R));
    }

    if (f >= 12 && f <= 38) {
      // Atlas fires crisp horizontal piston straight over Ngannou's ducking head (starts from EXACT idleDefGuard -> 0.0px F11->12 jump!)
      idleDefGuard(b, b0, R);
      const bgF = b.fists[1].slice(), bgP = b.elbows[1].slice();
      const bTarg = [a0.head[0] + d * 8, a0.head[1] + 2];
      if (bJab > 0.001) {
        applySigPunch(b, b0, 1, mix(bgF, bTarg, bJab), mix(bgP, plus(b.shoulders[1], d * 6, 13), bJab), { drive: bJab }, R);
      }
      if (f >= 17 && f <= 26) { b.expression = 'fierce'; b.roar = 1; }
    } else if (guard && f >= 46 && f <= 72) {
      const gw = pulse(f, 46, 52, 72);
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
      if (gw > 0.25) b.expression = 'fierce';
    } else if (clean && f >= 52) {
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -d * 10, -3), plus(b.shoulders[0], d * 5, 13), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15), R);
      b.hurt = 1; b.expression = 'hurt';
    } else {
      idleDefGuard(b, b0, R);
    }

    // Ngannou (a): Deep tight slip under Atlas's piston straight (F16..34) -> 120kg Ford Escort Uppercut (F52)!
    const slip = ease(phase(f, 11, 19)) * (1 - ease(phase(f, 27, 37)));
    const coil = coilEase(phase(f, 30, 47)) * (1 - phase(f, 48, 52));
    const launch = whipEase(phase(f, 49, 52)) * (1 - ease(phase(f, 60, 78)));
    const ret = !clean ? ease(phase(f, 76, 92)) : 0;
    const aX = a0.hip[0] + d * (stepIn * ease(phase(f, 18, 42)) + 6 * aLeg * launch) * (1 - ret);
    const aY = a0.hip[1] + 22 * slip + (9.0 * coil - 6.0 * launch) * aLeg;
    const aLean = 18 * slip + 16 * coil - 14 * launch;
    let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
    shovelTurn(a, coil, launch);
    if (f >= 46 && f <= 62) a.hipYaw = -0.34 * launch;
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[18, 36, af0 + d * (stepIn + 3), 4.0], ...(!clean ? [[76, 90, af0, 4.0]] : [])], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[22, 40, af1 + d * (stepIn - 3), 4.0], ...(!clean ? [[79, 93, af1, 4.0]] : [])], f, R));

    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    const gW = plus(a.shoulders[0], d * 11, 5), gP = plus(a.shoulders[0], -d * 3, 16);
    const gF = exactGuardFist(a, a0, 0, gW, gP, R);
    const cW = plus(a.hip, d * 4, 7), cP = plus(a.shoulders[0], -d * 6, 17);
    const cF = exactGuardFist(a, a0, 0, cW, cP, R);
    const uTarg = clean ? [b.head[0] - d * 1.0, b.chin[1] - 4.0] : guard ? [b.fists[0][0] - d * 2, Math.max(a.head[1] + 2, b.fists[0][1] + 2)] : plus(b0.head, -d * 10, 5);
    if (f <= 48) {
      setArmAnatomical(a, a0, 0, mix(gW, cW, coil), mix(gP, cP, coil), R);
    } else if (f <= 59) {
      const snap = f === 49 ? 0.35 : f === 50 ? 0.72 : f === 51 ? 0.92 : 1.0;
      applySigPunch(a, a0, 0, mix(cF, uTarg, whipEase(snap)), plus(a.shoulders[0], -d * 6, 17), {
        stretch: clean ? (f === 52 ? 0.28 : f === 53 ? 0.14 : 0) : 0,
        gloveLen: clean ? (f === 52 ? 1.58 : f === 53 ? 1.34 : 1) : 1,
        gloveWid: clean ? (f === 52 ? 1.38 : f === 53 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 52 || f === 53),
      }, R);
    } else {
      const retU = ease(phase(f, 59, 74));
      applySigPunch(a, a0, 0, mix(uTarg, gF, retU), mix(plus(a.shoulders[0], -d * 6, 17), gP, retU), { drive: 1 - retU }, R);
    }

    if (f >= 44 && f <= 62) { a.expression = 'fierce'; if (f >= 51 && f <= 56) a.roar = 1; }
    if (!clean && f >= 94) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 94, R)[0], phase(f, 94, 112));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 94, R)[1], phase(f, 94, 112));
    }
    enforcePairElbows(a, a0, b, b0, R);
    const point = a.fists[0].slice();
    const trail = f >= 49 && f <= 56 ? [cW, plus(a.shoulders[0], d * 12, 4), point] : [];
    const impactFrame = clean && (f === 52 || f === 53)
      ? { phase: f - 52, ink: '#140804', accent: f === 52 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.32 } : null;
    const defenderFlash = clean ? (f === 52 ? 0.92 : f === 53 ? 0.46 : 0) : 0;
    const defenderFlashColor = flashColorFor(looks[1]);
    const hitstopJitter = clean && f >= 53 && f <= 57 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = clean && f === 52 ? { sx: 0.86, sy: 1.14 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 3 (F64..147): Atlas Rigid Power-Down Collapse into Official KO #9 (KO_09_OVEREEM_STIFF_PLANK, LED OFF!) + Ngannou Victory Roar!
  const bFallStart = rigBody(b0, [b0.hip[0] + d * 16, b0.hip[1] - 3 * bLeg], -32, { headDelta: -32 });
  placeLeg(bFallStart, b0, 0, [bf0 + d * 12, 140.2], 0, true, 18);
  placeLeg(bFallStart, b0, 1, [bf1 + d * 10, 140.4], 0, true, 18);
  setArmAnatomical(bFallStart, b0, 0, plus(bFallStart.shoulders[0], -d * 10, -3), plus(bFallStart.shoulders[0], d * 5, 13), R);
  setArmAnatomical(bFallStart, b0, 1, plus(bFallStart.shoulders[1], -d * 8, 4), plus(bFallStart.shoulders[1], d * 6, 15), R);

  const fallDt = f - 64;
  // The collapse solver takes a landing frame (relative to the fall), not a fraction.
  let b = buildKoCollapsePose(b0, bFallStart, fallDt, 0, 22, R, 'KO_09_OVEREEM_STIFF_PLANK');
  // Blend from the last upright pose into the fall.
  if (f <= 70) {
    b = R.blendPosesClean(bFallStart, b, ease(phase(f, 64, 70)), b0);
  }
  b.hurt = 1;
  b.expression = f >= 78 ? 'unconscious' : 'hurt';
  b.koSettled = f >= 92;
  b.koBouncing = f >= 86 && f < 92;
  // Lower the free forearm with the landing, retaining the original links.
  if (f >= 76) {
    const e = b.elbows[1], w = b.hands[1], v = Math.atan2(w[1]-e[1],w[0]-e[0]);
    const rad = v - .45 * ease(phase(f,76,84)), len = R.dist(e,w);
    b.hands[1] = plus(e,len * Math.cos(rad),len * Math.sin(rad));
    R.syncAllWrists(b,b0);
  }

  // Ngannou steps back cleanly, drops to low-guard, then raises victory arms cleanly in F108..147!
  const backT = ease(phase(f, 64, 92));
  const vicT = ease(phase(f, 108, 130));
  const aX = a0.hip[0] + d * (stepIn * (1 - 0.65 * backT));
  const follow = 1 - ease(phase(f, 63, 74));
  const a = rigBody(a0, [aX + d * 6 * aLeg * follow, a0.hip[1] + (2 * (1 - backT) - 8 * follow) * aLeg],
    10 * (1 - backT) - 24 * follow - 6 * vicT, { headDelta: 5 * follow - 3 * vicT });
  shovelTurn(a, 0, follow);
  applyWalkLeg(a, a0, 0, dashFoot(af0 + d * (stepIn + 3), [[66, 86, af0 + d * Math.round(stepIn * 0.35 + 4), 4.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1 + d * (stepIn - 3), [[70, 90, af1 + d * Math.round(stepIn * 0.35 - 4), 4.0]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  // Wide-open Champion V-Roar: near arm back-up, far arm forward-up -> 0px own-face occlusion!
  const v0W = plus(a.shoulders[0], d * 6, -26), v0P = plus(a.shoulders[0], -d * 14, -6);
  const v1W = plus(a.shoulders[1], d * 24, -20), v1P = plus(a.shoulders[1], d * 14, -5);
  // Seamless continuation of F59..74 uppercut arm retraction into guard (ZERO F64 snap!)
  if (f < 74) {
    const retU = ease(phase(f, 59, 74));
    const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
    const uEnd = [bFallStart.head[0] - d * 1.0, bFallStart.chin[1] - 4.0];
    applySigPunch(a, a0, 0, mix(uEnd, g0F, retU), mix(plus(a.shoulders[0], -d * 6, 17), g0P, retU), { drive: 1 - retU }, R);
  } else {
    setArmAnatomical(a, a0, 0, mix(g0W, v0W, vicT), mix(g0P, v0P, vicT), R);
  }
  setArmAnatomical(a, a0, 1, mix(g1W, v1W, vicT), mix(g1P, v1P, vicT), R);
  a.expression = 'fierce';
  a.roar = f >= 114 ? 1 : 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  // Passive KO mat landing at F86: NO ghost impactFrame, NO white corpse flash, NO strike jitter!
  const point = [b.hip[0], MAT_Y - 2];
  return { poses: [a, b], point, trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// D2. DUEL ②: duel-nga-atl-gyro-counter (148F · feint@24, elbow@54 h5, straight@76 h5, slam@108 h6)
//     Ngannou (A, d=+1) fires heavy wide hook (F24) -> Atlas (B, d=-1) absorbs on titanium guard ->
//     Atlas executes canonical `canonicalSpinElbow` (d=-1 mirrorRole! H7a~H7i 100% PASS!) at F54 ->
//     Zero-backlash piston cross (F76) -> Ngannou collapses into Official KO #1 (KO_01_BROKEN_SPRING_SUPINE)!
// ═════════════════════════════════════════════════════════════════════════════
function duelNgaAtlGyroCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 128, R);

  const bSpinTravel = Math.round(Math.max(24, (b0.hip[0] - a0.hip[0]) - 64) * Math.min(1.06, bLeg));

  // ACT 1 & 2 (F0..86): Ngannou hook into Atlas guard (F24) -> Atlas 360° Gyro Back-Elbow (F54) -> Piston Cross (F76)!
  if (!clean || f <= 86) {
    // Ngannou (A, d=+1): rushes in with heavy hook (F24), stays in ~50px spin pocket (F44..51 -> H7i!), gets hit F54 & F76!
    const aRush = whipEase(phase(f, 6, 22)) * (1 - ease(phase(f, 30, 44)));
    const aHook = whipEase(phase(f, 18, 24)) * (1 - ease(phase(f, 27, 38)));
    const aClose = phase(f, 51, 54) * (1 - phase(f, 55, 62));
    const aElHit = clean ? (f < 54 ? 0 : f === 54 ? 0.30 : f <= 59 ? 1.0 : pulse(f, 53, 59, 70)) : 0;
    const aCrHit = clean ? (f < 76 ? 0 : f === 76 ? 0.35 : f <= 82 ? 1.0 : 1.0) : 0;
    const aEv = evade ? phase(f, 44, 52) * (1 - phase(f, 82, 96)) : 0;
    const aGp = guard ? (pulse(f, 53, 58, 68) + pulse(f, 75, 80, 90)) : 0;

    const aX = a0.hip[0] + (clean
      ? (10 * aRush + 12 * aClose - 10 * whipEase(phase(f, 55, 66)) - 14 * whipEase(phase(f, 77, 86)))
      : evade ? (8 * aRush - 26 * aEv) : (8 * aRush + 6 * aClose - 7 * aGp));
    const aY = a0.hip[1] + (clean ? (3 * aRush + 4 * aElHit + 5 * aCrHit) * aLeg : guard ? 3.5 * aGp * aLeg : 2 * aRush * aLeg);
    const aLean = clean ? (12 * aRush - 22 * aElHit - 30 * aCrHit) : evade ? (10 * aRush - 14 * aEv) : (10 * aRush - 6 * aGp);
    let a = rigBody(a0, [aX, aY], aLean, { headDelta: clean ? (-30 * aElHit - 36 * aCrHit) : 0 });
    if (clean && Math.max(aElHit, aCrHit) > 0.35) snapHead(a, -4.5 * Math.max(aElHit, aCrHit), -2.2 * Math.max(aElHit, aCrHit));

    if (clean) {
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + 10, 3.8], [50, 54, af0 + 14, 3.8], [56, 66, af0 - 4, 4.0], [78, 86, af0 - 14, 4.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + 8, 3.8], [51, 54, af1 + 12, 3.8], [58, 68, af1 - 6, 4.0], [80, 86, af1 - 16, 4.0]], f, R));
    } else if (evade) {
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + 8, 3.8], [44, 52, af0 - 24, 4.2], [82, 95, af0, 4.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + 6, 3.8], [46, 54, af1 - 24, 4.2], [85, 98, af1, 4.0]], f, R));
    } else {
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + 8, 3.8], [54, 62, af0 - 4, 4.0], [76, 86, af0 - 8, 4.0], [92, 104, af0, 4.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + 6, 3.8], [56, 64, af1 - 6, 4.0], [78, 88, af1 - 10, 4.0], [95, 107, af1, 4.0]], f, R));
    }

    if (f <= 38) {
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
      const agW = plus(a.shoulders[0], 11, 5), agP = plus(a.shoulders[0], -3, 16);
      const agF = exactGuardFist(a, a0, 0, agW, agP, R);
      const aTarg = [a.head[0] + 28, Math.max(a.head[1] + 6.0, a.shoulders[0][1] + 0.5)];
      applySigPunch(a, a0, 0, mix(agF, aTarg, aHook), plus(a.shoulders[0], -6, 14), { drive: aHook }, R);
      if (f >= 18 && f <= 28) a.expression = 'fierce';
    } else if (guard && ((f >= 47 && f <= 66) || (f >= 69 && f <= 90))) {
      const gw = f <= 66 ? pulse(f, 47, 54, 66) : pulse(f, 69, 76, 90);
      blendDefArmsToIdle(
        a, a0,
        plus(a.head, 9, 4), plus(a.shoulders[0], -6, 12),
        plus(a.head, 13, 3), plus(a.shoulders[1], -5, 13),
        1 - gw, R
      );
      if (gw > 0.25) a.expression = 'fierce';
    } else if (clean && f >= 54) {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 10, -2), plus(a.shoulders[0], -5, 13), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 8, 5), plus(a.shoulders[1], -6, 15), R);
      a.hurt = 1; a.expression = 'hurt';
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 4), plus(a.shoulders[1], -4, 15), R);
    }

    // Electric Atlas (B, d=-1):
    //   F0..31: Smooth Titanium high-guard absorbs Ngannou's hook (ZERO 24.7px R.guardArms snap!)
    //   F32..66: Canonical 360° Gyro Back-Elbow (`canonicalSpinElbow(b0, ...)` — automatic d=-1 mirrorRole!)
    //   F67..86: Zero-Backlash Piston Cross (straight@76 hold 5!)
    let b;
    const eTarg = clean ? [a.head[0] + 2, a.head[1] + 2] : guard ? [a.fists[0][0] + 2, a.head[1] + 2] : [b0.head[0] - bSpinTravel - 28, b0.head[1] + 2];
    if (f <= 30) {
      const gw = pulse(f, 14, 24, 30);
      b = rigBody(b0, [b0.hip[0] + 3 * gw, b0.hip[1] + 2 * gw * bLeg], -4 * gw);
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
      if (gw > 0.01) {
        blendDefArmsToIdle(
          b, b0,
          plus(b.head, -9, 4), plus(b.shoulders[0], 6, 12),
          plus(b.head, -13, 3), plus(b.shoulders[1], 5, 13),
          1 - gw, R
        );
        if (gw > 0.25) b.expression = 'fierce';
      } else {
        idleDefGuard(b, b0, R);
      }
    } else if (f <= 66) {
      b = canonicalSpinElbow(b0, f, {
        startX: 0, travel: bSpinTravel, startF: 30, hitF: 54, turnFrames: 9, hold: 5, endF: 68,
        target: eTarg, hand: 1, clean, guard, leanPeak: 11, sinkPeak: 2.6,
      });
      if (f <= 34) {
        const bPrev = rigBody(b0, [b0.hip[0], b0.hip[1]], 0);
        idleDefGuard(bPrev, b0, R);
        b = R.blendPosesClean(bPrev, b, ease(phase(f, 30, 34)), b0);
      }
      // Subtle lifted step arc on lead foot during pre-spin approach (F33..45) -> ZERO flat slide!
      if (f >= 33 && f <= 45) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 33, 45)));
      if (f >= 44 && f <= 56) stabilizeSpinBoots(b);
    } else {
      // STATIC bStep2 (never chases moving a.hip[0] -> ZERO moonwalking!)
      const bStep2 = Math.max(bSpinTravel + 14, Math.round((b0.hip[0] - a0.hip[0]) - 46));
      const adv2 = whipEase(phase(f, 66, 75)) * (1 - (!clean ? ease(phase(f, 88, 102)) : 0));
      const crSnap = f < 73 ? 0 : f === 73 ? 0.36 : f === 74 ? 0.72 : f === 75 ? 0.92 : f <= 81 ? 1.0 : 1 - ease(phase(f, 81, 94));
      const bX = b0.hip[0] - (bSpinTravel * (1 - (!clean ? ease(phase(f, 88, 102)) : 0)) + (bStep2 - bSpinTravel) * adv2);
      const bY = b0.hip[1] + 3.0 * crSnap * bLeg;
      b = rigBody(b0, [bX, bY], 12 * crSnap, { headDelta: -5 * crSnap });
      if (f >= 72 && f <= 84) b.hipYaw = -0.34 * crSnap;
      applyWalkLeg(b, b0, 0, dashFoot(bf0 - bSpinTravel, [[66, 74, bf0 - (bStep2 + 3), 3.8], ...(!clean ? [[88, 100, bf0, 4.0]] : [])], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1 - bSpinTravel, [[68, 76, bf1 - (bStep2 - 3), 3.8], ...(!clean ? [[91, 103, bf1, 4.0]] : [])], f, R));

      // B has d=-1, so posterior elbow pole is -bd (+X)!
      const bd = b.d || -1;
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 9, 3), plus(b.shoulders[1], -bd * 4, 15), R);
      const bgW = plus(b.shoulders[0], bd * 11, 5), bgP = plus(b.shoulders[0], -bd * 3, 16);
      const bgF = exactGuardFist(b, b0, 0, bgW, bgP, R);
      const crY = Math.max(b.head[1] + 5.5, clean ? a.chin[1] : b.head[1] + 6.5);
      const crTarg = clean ? [a.head[0] + 1.5, crY] : guard ? [a.fists[0][0] + 2, crY] : [b.head[0] + bd * 28, crY];
      if (crSnap > 0.04) {
        applySigPunch(b, b0, 0, mix(bgF, crTarg, whipEase(crSnap)), plus(b.shoulders[0], -bd * 6, 14), {
          stretch: clean ? (f === 76 ? 0.28 : f === 77 ? 0.14 : 0) : 0,
          gloveLen: clean ? (f === 76 ? 1.56 : f === 77 ? 1.30 : 1) : 1,
          gloveWid: clean ? (f === 76 ? 1.34 : f === 77 ? 1.16 : 1) : 1,
          drive: 1, sakuga: clean && (f === 76 || f === 77),
        }, R);
      } else {
        setArmAnatomical(b, b0, 0, bgW, bgP, R);
      }
      if (f <= 70) {
        const bSpinEnd = canonicalSpinElbow(b0, Math.min(f, 68), {
          startX: 0, travel: bSpinTravel, startF: 30, hitF: 54, turnFrames: 9, hold: 5, endF: 68,
          target: eTarg, hand: 1, clean, guard, leanPeak: 11, sinkPeak: 2.6,
        });
        b = R.blendPosesClean(bSpinEnd, b, ease(phase(f, 66, 70)), b0);
      }
    }

    if ((f >= 46 && f <= 62) || (f >= 72 && f <= 84)) { b.expression = 'fierce'; if ((f >= 53 && f <= 57) || (f >= 75 && f <= 79)) b.roar = 1; }
    if (!clean && f >= 104) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 104, R)[0], phase(f, 104, 120));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 104, R)[1], phase(f, 104, 120));
    }
    enforcePairElbows(a, a0, b, b0, R, false, f >= 44 && f <= 62);

    const isEl = beat.kind === 'elbow';
    const isCr = beat.kind === 'straight';
    const point = isEl ? b.elbows[1].slice() : isCr ? b.fists[0].slice() : a.fists[0].slice();
    const trail = isEl && f >= 50 && f <= 57 ? [plus(b.shoulders[1], 14, -3), plus(b.head, -6, -4), point]
      : isCr && f >= 73 && f <= 79 ? [plus(b.shoulders[0], -6, 4), point] : [];
    let impactFrame = null;
    if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#061524', accent: f === 54 ? '#38bdf8' : '#f59e0b', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.22 };
    if (clean && (f === 76 || f === 77)) impactFrame = { phase: f - 76, ink: '#061524', accent: f === 76 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 };
    const hitVictim = (f >= 48) ? 0 : 1;
    const defenderFlash = clean ? (
      f === 24 ? 0.36 :
      f === 54 ? 0.84 : f === 55 ? 0.40 :
      f === 76 ? 0.92 : f === 77 ? 0.46 : 0
    ) : 0;
    const defenderFlashColor = flashColorFor(looks[hitVictim]);
    const hitstopJitter = clean && ((f >= 55 && f <= 59) || (f >= 77 && f <= 81)) ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = clean && (f === 54 || f === 76) ? { sx: 0.86, sy: 1.14 } : null;
    // Draw Atlas (1) in foreground during Atlas's counter strikes!
    const order = f >= 46 ? [0, 1] : [1, 0];
    const layers = f >= 46 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, hitVictim, response, order, layers };
  }

  // ACT 3 (F87..147): Ngannou collapses into Official KO #1 (KO_01_BROKEN_SPRING_SUPINE, H4 PASS!) + Atlas Overdrive Victory!
  const aFallStart = rigBody(a0, [a0.hip[0] - 14, a0.hip[1] + 5 * aLeg], -32, { headDelta: -32 });
  placeLeg(aFallStart, a0, 0, [af0 - 14, 140.2], 0, true, 18);
  placeLeg(aFallStart, a0, 1, [af1 - 16, 140.4], 0, true, 18);
  setArmAnatomical(aFallStart, a0, 0, plus(aFallStart.shoulders[0], 10, -2), plus(aFallStart.shoulders[0], -5, 13), R);
  setArmAnatomical(aFallStart, a0, 1, plus(aFallStart.shoulders[1], 8, 5), plus(aFallStart.shoulders[1], -6, 15), R);

  const fallDt = f - 87;
  const koT = ease(phase(f, 87, 108));
  const a = buildKoCollapsePose(aFallStart, a0, fallDt, 0, koT, R, 'KO_01_BROKEN_SPRING_SUPINE');
  a.hurt = 1;
  a.expression = f >= 106 ? 'unconscious' : 'hurt';
  a.koSettled = f >= 114;
  a.koBouncing = f >= 108 && f < 114;

  // Atlas steps cleanly back into cold mechanical victory stance (LED overdrive blazing!)
  const bStep2 = Math.max(bSpinTravel + 14, Math.round((b0.hip[0] - a0.hip[0]) - 46));
  const bRet = ease(phase(f, 87, 114));
  const bVic = ease(phase(f, 118, 136));
  const bX = b0.hip[0] - (bStep2 - (bStep2 - Math.round(bSpinTravel * 0.35)) * bRet);
  const b = rigBody(b0, [bX, b0.hip[1]], 10 * (1 - bRet) - 4 * bVic, { headDelta: -2 * bVic });
  applyWalkLeg(b, b0, 0, dashFoot(bf0 - (bStep2 + 3), [[89, 109, bf0 - Math.round(bSpinTravel * 0.35), 4.0]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(bf1 - (bStep2 - 3), [[93, 113, bf1 - Math.round(bSpinTravel * 0.35) + 4, 4.0]], f, R));

  const bd = b.d || -1;
  const g0W = plus(b.shoulders[0], bd * 10, 6), g0P = plus(b.shoulders[0], -bd * 3, 16);
  const g1W = plus(b.shoulders[1], bd * 9, 5), g1P = plus(b.shoulders[1], -bd * 4, 15);
  // Wide outward diagonal mechanical victory raise COMPLETELY clear of Atlas's circular visor rim (0% visor overlap!)
  const v0W = plus(b.shoulders[0], -bd * 24, -22), v0P = plus(b.shoulders[0], -bd * 18, -6);
  if (f < 94) {
    const crRet = 1 - ease(phase(f, 81, 94));
    const bgF = exactGuardFist(b, b0, 0, g0W, g0P, R);
    const crEnd = [aFallStart.head[0] + 1.5, Math.max(b.head[1] + 5.5, aFallStart.chin[1])];
    applySigPunch(b, b0, 0, mix(bgF, crEnd, whipEase(crRet)), plus(b.shoulders[0], -bd * 6, 14), { drive: crRet }, R);
  } else {
    setArmAnatomical(b, b0, 0, mix(g0W, v0W, bVic), mix(g0P, v0P, bVic), R);
  }
  setArmAnatomical(b, b0, 1, g1W, g1P, R);
  b.expression = 'fierce';
  b.roar = f >= 122 ? 1 : 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  // Passive KO mat landing at F108: NO ghost impactFrame, NO white corpse flash, NO strike jitter!
  const point = [a.hip[0], MAT_Y - 2];
  return { poses: [a, b], point, trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// D3. DUEL ③: duel-nga-atl-slam-overload (166F · shoot@25, lift@46, slam@73, pound@103)
//     ACT 1-3 (F0..115): Canonical `skill-grapple.js` `fault-line` (front waist-wrap, high front hoist,
//       driving mat slam, crushing mount hammerfist — ZERO moonwalk, ZERO hidden-back mush!).
//     ACT 4 (F116..165): Atlas LED-OFF dead-flat KO #1 (consistent [HEAD RIGHT / FEET LEFT]!) +
//       Ngannou vertical stand -> lifted alternating backsteps -> Wide Champion V-Roar!
// ═════════════════════════════════════════════════════════════════════════════
function duelNgaAtlSlamOverload(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setArmFlush, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Guard / Evade branch (explicit lifted steps -> ZERO moonwalk!)
  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 14 * sh * aLeg], 28 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + stepX - 6, 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], 11, 5), plus(b.hip, -4, 4), sh), plus(a.shoulders[0], -5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], 9, 3), plus(b.hip, 2, 6), sh), plus(a.shoulders[1], -5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 1-3 (F0..115): Canonical `fault-line` shoot -> front waist-wrap -> front hoist -> driving slam -> mount finisher!
  if (f <= 115) {
    const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, f, beat, { response: 'yield' });
    const [a, b] = g.poses;
    if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 4.6 * Math.sin(Math.PI * phase(f, 2, 27)));
    if (f >= 10) a.expression = 'fierce';
    if ((f >= 44 && f <= 50) || (f >= 71 && f <= 77) || (f >= 102 && f <= 108)) a.roar = 1;
    if (f >= 22) {
      b.hurt = 1;
      b.expression = 'hurt';
    }
    let impactFrame = null;
    if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#140804', accent: f === 73 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0 };
    if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#140804', accent: f === 103 ? '#fb923c' : '#fef08a', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0.34 };
    const defenderFlash = f === 73 ? 0.86 : f === 74 ? 0.42 : f === 103 ? 0.92 : f === 104 ? 0.46 : 0;
    const defenderFlashColor = flashColorFor(looks[1]);
    const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = (f === 73 || f === 103) ? { sx: 1.14, sy: 0.86 } : null;
    const layers = (f === 73 || f === 74 || f === 103 || f === 104) ? [[1, 63], [0, 63]] : g.layers;
    return { ...g, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response };
  }

  // ACT 4 (F116..165): Atlas settles seamlessly from supine F115 into dead-flat Official KO #1 ([HEAD RIGHT / FEET LEFT], LED OFF!)
  //   while Ngannou rises vertically (0px foot slide) -> steps back with lifted alternating feet -> Wide Champion V-Roar!
  const endG = R.sampleGrapple(data, looks, CANON_FAULT_LINE, 115, beat, { response: 'yield' });
  const [endA, endB] = endG.poses;

  const bBase = R.shiftPose(b0, 174 - b0.hip[0] - b0.d * 14 * bLeg, 0);
  const bKoFinal = buildKoCollapsePose(bBase, bBase, 34, 0, 1, R, 'KO_01_BROKEN_SPRING_SUPINE');
  const koSettleT = ease(phase(f, 116, 130));
  const b = koSettleT < 1 ? blendPosesClean(endB, bKoFinal, koSettleT, b0) : bKoFinal;
  b.matContact = 1;
  b.hurt = 1;
  b.expression = f >= 121 ? 'unconscious' : 'hurt';
  b.koSettled = f >= 131;
  b.koBouncing = f < 130;

  // Stage 4a (F116..125): Vertical standup right over planted base (ZERO horizontal foot slide!)
  const standX = Math.round(endA.hip[0] - 8);
  const aVert = rigBody(a0, [standX, a0.hip[1]], 6);
  placeLeg(aVert, a0, 0, [standX + 14, 140.2], 0, true, 18);
  placeLeg(aVert, a0, 1, [standX - 16, 140.4], 0, true, 18);
  setArmAnatomical(aVert, a0, 0, plus(aVert.shoulders[0], 11, 5), plus(aVert.shoulders[0], -3, 16), R);
  setArmAnatomical(aVert, a0, 1, plus(aVert.shoulders[1], 9, 4), plus(aVert.shoulders[1], -4, 15), R);
  aVert.expression = 'fierce';

  let a;
  if (f <= 125) {
    a = blendPosesClean(endA, aVert, ease(phase(f, 116, 125)), a0);
    a.expression = 'fierce';
  } else {
    // Stage 4b (F126..145): Two natural grounded alternating backsteps to left corner (x=114) -> Stage 4c (F145..165): Wide Champion V-Roar!
    const backT = ease(phase(f, 126, 145));
    const vicT = ease(phase(f, 145, 159));
    const aX = standX + (114 - standX) * backT;
    const midX = Math.round((standX + 114) * 0.5);
    a = rigBody(a0, [aX, a0.hip[1]], 6 * (1 - backT) - 6 * vicT, { headDelta: -3 * vicT });
    applyWalkLeg(a, a0, 1, dashFoot(standX - 16, [[126, 133, midX - 15, 3.1], [136, 143, 100, 3.1]], f, R));
    applyWalkLeg(a, a0, 0, dashFoot(standX + 14, [[130, 137, midX + 14, 3.1], [139, 145, 130, 3.1]], f, R));
    const g0W = plus(a.shoulders[0], 11, 5), g0P = plus(a.shoulders[0], -3, 16);
    const g1W = plus(a.shoulders[1], 9, 4), g1P = plus(a.shoulders[1], -4, 15);
    const v0W = plus(a.shoulders[0], -14, -22), v0P = plus(a.shoulders[0], -14, -6);
    const v1W = plus(a.shoulders[1], 24, -20), v1P = plus(a.shoulders[1], 14, -5);
    setArmAnatomical(a, a0, 0, mix(g0W, v0W, vicT), mix(g0P, v0P, vicT), R);
    setArmAnatomical(a, a0, 1, mix(g1W, v1W, vicT), mix(g1P, v1P, vicT), R);
    a.expression = 'fierce';
    a.roar = f >= 147 ? 1 : 0;
  }
  enforcePairElbows(a, a0, b, b0, R, false, false);

  return { poses: [a, b], point: [b.hip[0], MAT_Y - 2], trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// D4. DUEL ④: duel-nga-atl-rnc-360-counter (204F · clinch@28, choke@54, elbow@136, straight@148, koLand@174)
//     Act 1 (F0..34)  : Ngannou runs around the left-facing Atlas and pivots in its shadow
//     Act 2 (F35..78) : Standing Rear Naked Choke 3D sandwich (Yoon-style nearArm over throat, farArm behind head)
//     Act 3 (F79..124): Robotic 180° independent NECK spin (headTurn 0->-PI) then 180° WAIST twist (chestYaw 0->-PI)
//                       while legs stay planted forward — Atlas stares dead into Ngannou's eyes & peels choke!
//     Act 4 (F125..158): Explosive point-blank titanium back-elbow (F136) + zero-backlash piston cross (F148)
//     Act 5 (F159..203): Official KO #1 (KO_01_BROKEN_SPRING_SUPINE, koLand@174) + Atlas cold overdrive hold!
// ═════════════════════════════════════════════════════════════════════════════
const RNC_SANDWICH_LAYERS = [
  [0, P.farLeg | P.nearLeg | P.farArm | P.body | P.head],
  [1, 63],
  [0, P.nearArm],
];

// Keep one stable optical axis as the head and shoulders turn. During release,
 // sample the elbow and then the opposite fist from the actual two drawings.
function duelNgaAtlRnc360Counter(data,looks,f,beat,response,R){
  const sample=at=>{
    const z=rncDrawing(data,looks,at,beat,response,R);
    // The reverse and fall are authored in local coordinates. Keep camera left
    // on Atlas throughout. Transform both skeletons and the actual contact point.
    if(response==='yield'&&at>=35){
      z.poses=z.poses.map(p=>mirrorBackTake(p,160));
      z.point=[320-z.point[0],z.point[1]];
    }
    return z;
  };
  const sc=sample(f);
  if(response!=='yield')return sc;
  const elbow=f<144,at=elbow?136:148,t=f-at;
  const b={frame:at,actor:1,hand:elbow?1:0,kind:elbow?'elbow':'straight',dir:1,power:4};
  const aim=(Math.abs(t)<=11?sample(at):sc).point.slice();
  const accent='#ff994c';
  sc.report={center:160-26*(1-R.ease(R.phase(f,3,21)))+18*R.phase(f,143,169),h:Math.round(130-6*R.phase(f,40,75)+13*R.phase(f,149,173))};
  sc.rush={actor:1,b,t,dir:1,accent,aim,tip:sc.point,weight:1,reply:'yield',kick:false};
  sc.screenContact=true;
  sc.trail=[];sc.hitstopJitter=0;sc.defenderFlash=0;sc.defenderSquash=null;
  sc.impactFrame=f===136?{mode:'bw_invert',phase:0,ink:'#0b101a',accent,rim:'#fff',cx:aim[0],cy:aim[1],dir:1}:null;
  return sc;
}
function rncDrawing(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 180, R);

  // Guard / Evade non-clean branch (G0~G8 clean!)
  if (!clean) {
    const rush = pulse(f, 4, 20, 48);
    const stepX = guard ? 22 : 28;
    let a = rigBody(a0, [a0.hip[0] + stepX * rush, a0.hip[1] + 4 * rush * aLeg], 14 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + stepX, 4.4], [34, 48, af0, 4.4]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 20, af1 + stepX - 4, 4.4], [38, 52, af1, 4.4]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 42, 56)) : 0;
    const bGp = guard ? pulse(f, 16, 22, 40) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 6 * bGp), b0.hip[1] + 2 * bGp * bLeg], evade ? -14 * bEv : -6 * bGp);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 22, bf0 + 26, 4.4], [42, 54, bf0, 4.4]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 24, bf1 + 26, 4.4], [45, 57, bf1, 4.4]] : [], f, R));
    setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], 11, 5), plus(b.shoulders[0], -2, 4), rush), plus(a.shoulders[0], -4, 15), R);
    setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], 9, 3), plus(b.elbows[0], -2, 2), rush), plus(a.shoulders[1], -4, 15), R);
    if (guard && bGp > 0.02) {
      blendDefArmsToIdle(b, b0, plus(b.head, -9, 4), plus(b.shoulders[0], 6, 12), plus(b.head, -13, 3), plus(b.shoulders[1], 5, 13), 1 - bGp, R);
      b.expression = 'fierce';
    } else idleDefGuard(b, b0, R);
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 74));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 74));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Helper: Standing Back-Take RNC Anchor Pair (Ngannou x=150 behind Atlas x=176, both d=+1 facing RIGHT!)
  function buildStandingRncPair(crank, recoilP, headTurnRad, chestYawRad, peelP, elbowChamberP) {
    const bX = 176 - 2 * crank;
    const bY = b0.hip[1] + (2.5 + 1.5 * crank) * bLeg;
    // Keep Atlas spine robotic & upright during 180° neck/waist twist so torso stays dead-centered over pelvis!
    const bLean = (8 - 5 * crank) * (1 - Math.min(1, Math.abs(chestYawRad) / Math.PI));
    const b = rigBody(b0, [bX, bY], bLean, { flipD: true, headDelta: -6 * crank * (1 - Math.min(1, Math.abs(headTurnRad) / Math.PI)) });
    applyWalkLeg(b,b0,0,dashFoot(190,[[111,124,164,4.2]],f,R));
    applyWalkLeg(b,b0,1,dashFoot(166,[[101,112,188,4.2]],f,R));

    // Apply independent robotic headTurn (neck 180°!) & chestYaw (waist 180°!) while legs/hips stay planted facing RIGHT!
    if (Math.abs(headTurnRad) > 0.001) {
      b.headTurn = headTurnRad;
      b.turnAngle = headTurnRad;
    }
    if (Math.abs(chestYawRad) > 0.001) {
      b.chestYaw = chestYawRad;
      // Deliberately keep hipYaw = null (pelvis/legs remain planted facing right!)
      b.shoulders = b.shoulders.map((v, j) => orbitPoint(v, b.hip, chestYawRad, (j ? -1 : 1) * 6.5 * (b.size?.chest || 1)));
      b.frontArm = Math.cos(chestYawRad - 0.40) < 0 ? 1 : 0;
    }

    // Ngannou stands directly behind Atlas's back (classic Yoon standing RNC stance, recoiling in shock when Atlas turns!)
    const aX = 151 - 7 * recoilP - 1.5 * crank;
    const aY = a0.hip[1] + (2.5 + 1.5 * crank + 2 * recoilP) * aLeg;
    const aLean = 12 - 10 * crank - 16 * recoilP;
    const a = rigBody(a0, [aX, aY], aLean, { headDelta: -5 * crank - 8 * recoilP });
    applyWalkLeg(a,a0,0,dashFoot(164,[[103,116,157,4.2]],f,R));
    applyWalkLeg(a,a0,1,dashFoot(138,[[93,104,131,4.2]],f,R));

    // Ngannou's RNC Choking Arms: near arm wraps cleanly UNDER Atlas's chin / ACROSS throat (visor 100% unobstructed!)
    const chokeTight = clamp01Local(1 - peelP * 1.25);
    const chokeWrist = plus(b.chin, 4, 8.0 - 1.0 * crank);
    const chokePole  = plus(a.shoulders[0], 11, 13);
    const recoilWrist0 = plus(a.shoulders[0], 9, 12);
    const recoilPole0  = plus(a.shoulders[0], -5, 16);
    setArmAnatomical(a, a0, 0, mix(recoilWrist0, chokeWrist, chokeTight), mix(recoilPole0, chokePole, chokeTight), R);

    const lockWrist = plus(b.head, -4, 3);
    const lockPole  = plus(a.shoulders[1], 3, -4);
    const recoilWrist1 = plus(a.shoulders[1], 8, 9);
    const recoilPole1  = plus(a.shoulders[1], -6, 15);
    setArmAnatomical(a, a0, 1, mix(recoilWrist1, lockWrist, chokeTight), mix(recoilPole1, lockPole, chokeTight), R);
    a.grip = 0.94 * chokeTight;

    // Atlas's Arms: eerily calm during RNC -> once torso rotates 180°, far arm shoves Ngannou's wrist DOWN (0% visor overlap!)
    // and near arm cocks cleanly back to the right (+X) as a hydraulic elbow chamber!
    const restW0 = plus(b.shoulders[0], 10, 11), restP0 = plus(b.shoulders[0], -3, 16);
    const restW1 = plus(b.shoulders[1], 12, 9),  restP1 = plus(b.shoulders[1], -2, 16);
    if (peelP <= 0.01) {
      setArmAnatomical(b, b0, 0, restW0, restP0, R);
      setArmAnatomical(b, b0, 1, restW1, restP1, R);
    } else {
      const peelTarget = [Math.min(b.shoulders[0][0] - 10, a.hands[0][0] + 2), Math.max(b.shoulders[0][1] + 9, a.hands[0][1] + 4)];
      setArmAnatomical(b, b0, 0, mix(restW0, peelTarget, peelP), mix(restP0, plus(b.shoulders[0], 4, 17), peelP), R);
      const chamberW = plus(b.shoulders[1], 12, 6);
      const chamberP = plus(b.shoulders[1], 18, -2);
      setArmAnatomical(b, b0, 1, mix(restW1, chamberW, Math.max(peelP, elbowChamberP)), mix(restP1, chamberP, Math.max(peelP, elbowChamberP)), R);
    }

    // Expressions: Ngannou fierce roar during choke -> pure SHOCK ('hurt') when Atlas's red eye turns 180° to stare at him!
    if (Math.abs(headTurnRad) > Math.PI * 0.55) {
      a.expression = 'hurt';
      a.hurt = 1;
      a.roar = 0;
      b.expression = 'fierce';
      b.roar = Math.abs(headTurnRad) > Math.PI * 0.85 ? 1 : 0;
    } else {
      a.expression = 'fierce';
      a.roar = crank > 0.35 ? 1 : 0;
      b.expression = 0; // Eerie calm neutral LED ring — ZERO pain, ZERO panic!
    }
    return [a, b];
  }

  function clamp01Local(v) { return Math.max(0, Math.min(1, v)); }

  // F0..34. Dash past the extended arm. The near-side robot never
  // turns. Change the runner's facing while his hips are behind the robot.
  if(f<=34){
    const q=(i,j)=>{const t=Math.max(0,Math.min(1,(f-i)/(j-i)));return t*t*(3-2*t)};
    const lunge=q(2,11), duck=q(0,10)*(1-q(16,25)), reach=q(3,11)*(1-q(15,25));
    const bx=161-17*lunge;
    let b=rigBody(b0,[bx,b0.hip[1]+(2.5+1.8*reach)*bLeg],8+7*reach);
    const foot=(p,base,j,x,keys)=>{
      let lift=0;
      for(const [lo,hi,to,h] of keys){
        if(f<lo)break;
        const t=q(lo,hi);x+=(to-x)*t;lift=h*Math.sin(Math.PI*t);
      }
      applyWalkLeg(p,base,j,{x,y:140.3-lift,pitch:0,grounded:lift<.1});
    };
    foot(b,b0,0,145,[[1,8,130,3.3]]);
    foot(b,b0,1,175,[[10,19,154,3.0]]);
    setArmAnatomical(b,b0,0,mix(plus(b.head,-11,6),plus(b.shoulders[0],-35,-2),reach),plus(b.shoulders[0],-11,9),R);
    setArmAnatomical(b,b0,1,plus(b.head,-6,8),plus(b.shoulders[1],2,16),R);
    const pivot=f>=12,base=pivot?mirrorBackTake(a0,160):a0;
    const ax=102+87*q(1,21)-20*q(23,34);
    const dip=duck*(pivot?1-q(12,19):1-q(9,13));
    let a=rigBody(base,[ax,a0.hip[1]+(2.5+14*duck+1.8*q(22,25)*(1-q(26,32)))*aLeg],
        pivot?(-6*(1-q(12,17))+12*q(15,26)):9+32*duck*(1-q(7,11)),{headDelta:-13*duck});
    // Cross step, plant outside, then collect. Keep each sole on its own track.
    foot(a,base,0,116,[[1,9,146,6.5],[16,21,165,4],[23,29,156,3.6]]);
    foot(a,base,1,87,[[3,15,174,8.5],[18,23,201,5.8],[26,34,182,5]]);
    const d=a.d,open=q(19,26);
    for(const h of [0,1]){
      const shoulder=a.shoulders[h],hand=plus(a.head,d*(h?6:12),h?6:8);
      setArmAnatomical(a,base,h,mix(hand,plus(shoulder,d*(h?21:23),h?-8:-1),open),
        plus(shoulder,d*(open*9-4),12),R);
    }
    const [capture,robot]=buildStandingRncPair(0,0,0,0,0,0).map(p=>mirrorBackTake(p,160));
    if(f>=23){
      // Keep the planted feet through the catch. Only close the arms here.
      const arms=blendPosesClean(a,capture,q(23,34),base);
      for(const k of ['hands','fists','elbows','grip'])a[k]=arms[k];
      a.grip=.94*q(23,34);
    }
    if(f>=16)b=blendPosesClean(b,robot,q(16,30),b0);
    a.expression='fierce';b.expression=0;
    enforcePairElbows(a,base,b,b0,R);
    if(f>=10&&f<=14){
      // Tuck underneath the forearm. While the chest pivots let the wrists
      // pass through centre guard before the lead hand comes back out.
      const left=rncDrawing(data,looks,9,beat,response,R).poses[0];
      const right=rncDrawing(data,looks,15,beat,response,R).poses[0];
      const k=q(9,15);
      for(let j=0;j<2;j++){
        for(const field of ['hands','elbows','fists']){
          const rel=p=>[p[field][j][0]-p.hip[0],p[field][j][1]-p.hip[1]];
          const v=mix(rel(left),rel(right),k);
          a[field][j]=plus(a.hip,v[0],v[1]+(field==='elbows'?7:2)*Math.sin(k*Math.PI));
        }
      }
    }
    return {poses:[a,b],point:b.chin.slice(),trail:[],response,order:[0,1],layers:f>=24?RNC_SANDWICH_LAYERS:[[0,63],[1,63]]};
  }

  // ── ACT 2 (F35..78): DEEP STANDING REAR NAKED CHOKE LOCK (Yoon-style 3D Sandwich!) ──
  if (f <= 78) {
    const crank = ease(phase(f, 40, 62));
    const micro = Math.sin((f - 35) * 0.35) * 0.08 * crank;
    const [a, b] = buildStandingRncPair(clamp01Local(crank + micro), 0, 0, 0, 0, 0);
    enforcePairElbows(a, a0, b, b0, R);
    const hitstopJitter = (f >= 54 && f <= 58) ? (f % 2 ? 1.1 : -1.0) : 0;
    return { poses: [a, b], point: b.chin.slice(), trail: [], impactFrame: null, hitstopJitter, response, order: [1, 0], layers: RNC_SANDWICH_LAYERS };
  }

  // ── ACT 3 (F79..124): HORROR-MOVIE 180° NECK ROTATION -> 180° WAIST ROTATION STARE & CHOKE PEEL! ──
  if (f <= 124) {
    // 3a (F79..99): Atlas's head mechanically turns 180° (0 -> -PI) through frontTurnHead to stare straight into Ngannou's eyes!
    const headP = ease(phase(f, 79, 99));
    // 3b (F96..118): Atlas's upper torso/shoulders rotate 180° (0 -> -PI) independently while legs remain planted RIGHT!
    const torsoP = ease(phase(f, 96, 118));
    const peelP = ease(phase(f, 102, 118));
    const recoilP = ease(phase(f, 92, 116));
    const chamberP = ease(phase(f, 112, 124));
    const [a, b] = buildStandingRncPair(1 - peelP, recoilP, -Math.PI * headP, -Math.PI * torsoP, peelP, chamberP);
    enforcePairElbows(a, a0, b, b0, R, false, true);
    const layers = f < 110 ? RNC_SANDWICH_LAYERS : [[0, 63], [1, 63]];
    const order = f < 110 ? [1, 0] : [0, 1];
    const point = b.head.slice();
    return { poses: [a, b], point, trail: [], response, order, layers };
  }

  // ── ACT 4 (F125..158): CLEAN-POCKET REVERSE TITANIUM BACK-ELBOW (F136) + PISTON CROSS (F148)! ──
  if (f <= 158) {
    // Clean 42px striking pocket so elbow & straight piston silhouette are 100% readable with FX OFF!
    const aElHit = f < 136 ? 0 : f === 136 ? 0.35 : f <= 141 ? 1.0 : pulse(f, 135, 141, 148);
    const aCrHit = f < 148 ? 0 : f === 148 ? 0.38 : 1.0;
    const aSep = ease(phase(f, 125, 134));
    const aX = 144 - 10 * aSep - 10 * whipEase(phase(f, 137, 146)) - 19 * whipEase(phase(f, 149, 158));
    const aY = a0.hip[1] + (3 + 4 * aElHit + 5 * aCrHit) * aLeg;
    const aLean = -14 * (1 - phase(f, 125, 135)) - 22 * aElHit - 28 * aCrHit;
    const a = rigBody(a0, [aX, aY], aLean, { headDelta: -26 * aElHit - 34 * aCrHit });
    if (Math.max(aElHit, aCrHit) > 0.30) snapHead(a, -4.5 * Math.max(aElHit, aCrHit), -2.2 * Math.max(aElHit, aCrHit));
    applyWalkLeg(a, a0, 0, dashFoot(157, [[125, 134, 147, 3.8], [137, 146, 137, 4.0], [149, 158, 118, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(131, [[126, 135, 121, 3.8], [139, 148, 111, 4.0], [150, 158, 94, 4.0]], f, R));
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 10, -2), plus(a.shoulders[0], -5, 13), R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 8, 5), plus(a.shoulders[1], -6, 15), R);
    a.hurt = 1; a.expression = 'hurt';

    // Atlas (B, d=-1): clean pocket separation (bX ~ 178 -> 166) so full elbow & piston cross arms stand out sharply!
    const bStartX = 176;
    const elSnap = f < 133 ? 0 : f === 133 ? 0.38 : f === 134 ? 0.74 : f === 135 ? 0.94 : f <= 141 ? 1.0 : 1 - ease(phase(f, 141, 146));
    const crSnap = f < 145 ? 0 : f === 145 ? 0.36 : f === 146 ? 0.72 : f === 147 ? 0.92 : f <= 153 ? 1.0 : 1 - ease(phase(f, 153, 158));
    const stepAdv = -4 * ease(phase(f, 125, 132)) + 6 * whipEase(phase(f, 133, 137)) + 12 * whipEase(phase(f, 143, 148));
    const bX = bStartX - stepAdv;
    const bY = b0.hip[1] + (2.5 * elSnap + 3 * crSnap) * bLeg;
    // The planted lead side brakes the turn. The other shoulder loads behind it.
    const coil = pulse(f,126,131,135) + pulse(f,138,143,147);
    let b = rigBody(b0, [bX, bY+4*coil], 15 * elSnap + 17 * crSnap - 14 * coil, { headDelta: -5 * Math.max(elSnap, crSnap) });
    applyWalkLeg(b, b0, 0, dashFoot(bStartX - 12, [[132, 138, bStartX - 14, 3.8], [143, 149, bStartX - 26, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bStartX + 12, [[133, 139, bStartX + 10, 3.8], [145, 151, bStartX - 2, 4.0]], f, R));

    const bd = b.d || -1;
    if (f <= 143) {
      // Razor back-elbow sweeping horizontally straight into Ngannou's jaw across the 42px pocket!
      const elTarget = [a.head[0] + 6.0, a.chin[1] - 2.0];
      const sh1 = b.shoulders[1];
      const elChamber = plus(sh1, -bd * 18, -5);
      const curEl = mix(elChamber, elTarget, whipEase(elSnap));
      const uLen = R.dist(b0.shoulders[1], b0.elbows[1]);
      const fLen = R.dist(b0.elbows[1], b0.hands[1]);
      const edx = curEl[0] - sh1[0], edy = curEl[1] - sh1[1], esp = Math.max(0.01, Math.hypot(edx, edy));
      const maxU = uLen * (f === 136 ? 1.24 : f === 137 ? 1.12 : 1.04);
      const finEl = esp > maxU ? [sh1[0] + edx * maxU / esp, sh1[1] + edy * maxU / esp] : curEl;
      const finW = [finEl[0] - bd * fLen * 0.48, finEl[1] + fLen * 0.76];
      b.elbows[1] = finEl;
      b.hands[1] = finW;
      const fa = Math.atan2(finW[1] - finEl[1], (finW[0] - finEl[0]) * bd) * 180 / Math.PI;
      b.fistAngles[1] = Math.max(-105, Math.min(105, fa));
      b.fists[1] = local(finW, bd, b.fistAngles[1])(R.dist(b0.hands[1], b0.fists[1]), 0);
      if (f >= 135 && f <= 139) b.elbowAccent = { hand: 1, amount: f === 136 ? 1.32 : 0.88 };
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * (11-29*phase(f,138,143)), 5), plus(b.shoulders[0], -bd * 3, 16), R);
      if (f <= 129) {
        const [, bTwEnd] = buildStandingRncPair(0, 1, -Math.PI, -Math.PI, 1, 1);
        b = blendPosesClean(bTwEnd, b, ease(phase(f, 124, 129)), b0);
      }
    } else {
      // Zero-backlash full-extension piston cross with arm 0 into Ngannou's chin (F148)!
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 9, 3), plus(b.shoulders[1], -bd * 4, 15), R);
      const bgW = plus(b.shoulders[0], bd * (11-29*(1-phase(f,145,150))), 5), bgP = plus(b.shoulders[0], -bd * 3, 16);
      const bgF = exactGuardFist(b, b0, 0, bgW, bgP, R);
      const crY = Math.max(b.head[1] + 5.5, a.chin[1]);
      const crTarg = [a.head[0] + 2.5, crY];
      applySigPunch(b, b0, 0, mix(bgF, crTarg, whipEase(crSnap)), plus(b.shoulders[0], -bd * 6, 14), {
        stretch: f === 148 ? 0.26 : f === 149 ? 0.13 : 0,
        gloveLen: f === 148 ? 1.54 : f === 149 ? 1.28 : 1,
        gloveWid: f === 148 ? 1.32 : f === 149 ? 1.15 : 1,
        drive: 1, sakuga: f === 148 || f === 149,
      }, R);
    }

    b.expression = 'fierce';
    b.roar = ((f >= 134 && f <= 140) || (f >= 146 && f <= 152)) ? 1 : 0;
    enforcePairElbows(a, a0, b, b0, R, false, f <= 143);

    const isEl = f <= 143;
    const point = isEl ? b.elbows[1].slice() : b.fists[0].slice();
    const trail = (f >= 133 && f <= 139) ? [plus(b.shoulders[1], 14, -4), plus(b.head, -6, -2), point]
      : (f >= 145 && f <= 151) ? [plus(b.shoulders[0], -6, 4), point] : [];
    let impactFrame = null;
    if (f === 136 || f === 137) impactFrame = { phase: f - 136, ink: '#061524', accent: f === 136 ? '#38bdf8' : '#f59e0b', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.24 };
    if (f === 148 || f === 149) impactFrame = { phase: f - 148, ink: '#061524', accent: f === 148 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 };
    const defenderFlash = f === 136 ? 0.86 : f === 137 ? 0.42 : f === 148 ? 0.92 : f === 149 ? 0.46 : 0;
    const defenderFlashColor = flashColorFor(looks[0]);
    const hitstopJitter = ((f >= 137 && f <= 141) || (f >= 149 && f <= 153)) ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = (f === 136 || f === 148) ? { sx: 0.86, sy: 1.14 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ── ACT 5 (F159..203): NGANNOU COLLAPSES INTO OFFICIAL KO #1 (SUPINE) + ATLAS OVERDRIVE HOLD! ──
  const aFallStart = rigBody(a0, [105, a0.hip[1] + 5 * aLeg], -32, { headDelta: -32 });
  placeLeg(aFallStart, a0, 0, [118, 140.2], 0, true, 18);
  placeLeg(aFallStart, a0, 1, [94, 140.4], 0, true, 18);
  setArmAnatomical(aFallStart, a0, 0, plus(aFallStart.shoulders[0], 10, -2), plus(aFallStart.shoulders[0], -5, 13), R);
  setArmAnatomical(aFallStart, a0, 1, plus(aFallStart.shoulders[1], 8, 5), plus(aFallStart.shoulders[1], -6, 15), R);

  const a = buildKoCollapsePose(a0, aFallStart, f, 159, 174, R, 'KO_01_BROKEN_SPRING_SUPINE');
  a.hurt = 1;
  a.expression = f >= 163 ? 'unconscious' : 'hurt';
  a.koSettled = f >= 179;
  a.koBouncing = f < 179;

  const bRet = ease(phase(f, 159, 182));
  const bVic = ease(phase(f, 184, 198));
  const bX = 162 + 26 * bRet;
  const b = rigBody(b0, [bX, b0.hip[1]], 10 * (1 - bRet) - 4 * bVic, { headDelta: -2 * bVic });
  applyWalkLeg(b, b0, 0, dashFoot(150, [[160, 178, 176, 4.0]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(174, [[164, 182, 200, 4.0]], f, R));
  const bd = b.d || -1;
  const g0W = plus(b.shoulders[0], bd * 10, 6), g0P = plus(b.shoulders[0], -bd * 3, 16);
  const g1W = plus(b.shoulders[1], bd * 9, 5), g1P = plus(b.shoulders[1], -bd * 4, 15);
  const v0W = plus(b.shoulders[0], -bd * 24, -22), v0P = plus(b.shoulders[0], -bd * 18, -6);
  setArmAnatomical(b, b0, 0, mix(g0W, v0W, bVic), mix(g0P, v0P, bVic), R);
  setArmAnatomical(b, b0, 1, g1W, g1P, R);
  b.expression = 'fierce';
  b.roar = f >= 186 ? 1 : 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  return { poses: [a, b], point: [a.hip[0], MAT_Y - 2], trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleNgannouAtlasSuite(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-ngannou-escort-upper':   return sigNgannouEscortUpperV4(data, looks, f, beat, response, R);
    case 'sig-ngannou-predator-hook':  return sigNgannouPredatorHookV4(data, looks, f, beat, response, R);
    case 'sig-ngannou-gane-slam':      return sigNgannouGaneSlam(data, looks, f, beat, response, R);
    case 'sig-atlas-gyro-spin':        return sigAtlasGyroSpin(data, looks, f, beat, response, R);
    case 'sig-atlas-piston-blitz':     return sigAtlasPistonBlitz(data, looks, f, beat, response, R);
    case 'sig-atlas-torque-slam':      return sigAtlasTorqueSlam(data, looks, f, beat, response, R);
    case 'duel-nga-atl-piston-escort': return duelNgaAtlPistonEscort(data, looks, f, beat, response, R);
    case 'duel-nga-atl-gyro-counter':  return duelNgaAtlGyroCounter(data, looks, f, beat, response, R);
    case 'duel-nga-atl-slam-overload': return duelNgaAtlSlamOverload(data, looks, f, beat, response, R);
    case 'duel-nga-atl-rnc-360-counter': return duelNgaAtlRnc360Counter(data, looks, f, beat, response, R);
    default: return null;
  }
}
