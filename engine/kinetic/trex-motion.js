// Mythic ZZ+ Rank Tyrannosaurus Rex (9.0 t · 12.8 m · 12,800 PSI · Late Cretaceous)
// 10 MYTHIC CORE MOTIONS — Engineered with ALL 15 Distilled Quality Invariants:
//   01 cretaceous_idle       (240F, 표현) : Heavy 9-ton breathing, counter-balance tail sway, reptilian eyelid blink
//   02 seismic_stomp_walk    (144F, 이동) : Earth-shaking bipedal stride with alternating seismic stomp shockwaves
//   03 apex_45kmh_charge     (84F,  이동) : Low-slung horizontal predator sprint (locked fierce, tail rudder!)
//   04 snap_turn_25d         (128F, 이동) : 0deg -> 90deg dead-front binocular glare -> 180deg (echo=0, float=0!)
//   05 jaw_12800psi_crush    (114F, 공격) : 60deg roar/bite gape -> F40 JAWS CLAMPED SHUT (fierce!) + 3D head-thrash tear
//   06 ohtani_tail_whip      (116F, 공격) : 200deg counter-rotation whip + Ohtani path-sampled 3-layer magma-gold ribbon!
//   07 advancing_bite_flurry (132F, 공격) : Invariant #15 dynamic 3-step forward-advancing stomping bite rampage!
//   08 seismic_foot_stomp    (108F, 공격) : High 3-toed talon lift -> meteoric F44 9-ton stomp shattering basalt earth!
//   09 counter_thrash_shake  (120F, 반응) : Hit stagger -> full-body traveling wave + 33-angle 3D head whip -> counter roar!
//   10 infrasonic_king_roar  (198F, 표현) : Iconic Jurassic Park towering skyward King Roar -> heavy steaming exhaustion!

import { GROUND_Y, buildTrexRig, clamp, mix, smooth, easeOut, easeIn } from './trex-rig.js?v=20261221_092647_codex';
import { PHASE2_SHEETS } from './trex-motion-p2.js?v=20261221_092647_codex';
import { pulsedWorldX, buildBeatWorldX, worldLockedCyclicFoot, worldLockedScheduledFoot } from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;
const TAU = PI * 2;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '경계 · 평상' },
  { id: 'fierce', label: '사나운 위협' },
  { id: 'roar',   label: '60° 제왕 포효' },
  { id: 'bite',   label: '포식 물어뜯기' },
  { id: 'hurt',   label: '피격 고통' },
  { id: 'tired',  label: '지침 · 헐떡임' },
  { id: 'front',  label: '정면 양안 응시' },
];

// Smooth bipedal avian-theropod gait helper: alternates near & far digitigrade feet with clean arch lift & zero float!
function bipedStep(phase, strideHalf, liftH, metaBase = 0.24) {
  const p = ((phase % 1) + 1) % 1;
  // 0.00..0.44 swing forward in air (clean parabolic arch); 0.44..1.00 planted pushing backward on GROUND_Y!
  if (p < 0.44) {
    const u = p / 0.44;
    const x = mix(-strideHalf, strideHalf, smooth(u));
    const lift = sin(u * PI) * liftH;
    const metaTilt = metaBase + sin(u * PI) * 0.24;
    return { x, lift, metaTilt, planted: false, impact: 0 };
  }
  const u = (p - 0.44) / 0.56;
  const x = mix(strideHalf, -strideHalf, u);
  const impact = u < 0.26 ? 1 - u / 0.26 : 0;
  return { x, lift: 0, metaTilt: mix(0.10, metaBase + 0.16, u), planted: true, impact };
}

// Helper for smooth reptilian eyelid blink pulses
function blinkPulse(f, startF, dur = 11) {
  if (f < startF || f > startF + dur) return 0;
  const u = (f - startF) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// Helper to sample exact historical 3D HORIZONTAL tail-tip trajectory for Ohtani-grade magma-gold bat-swing ribbon (06 ohtani_tail_whip!)
function buildOhtaniTailRibbonData(evalBase, curF, startF, endF, apexF) {
  if (curF < startF || curF > endF + 18) return null;
  const life = curF <= endF ? 1.0 : clamp(1 - (curF - endF) / 18, 0, 1);
  const sampleEnd = min(curF, endF);
  const sampleStart = max(startF, sampleEnd - 13);
  const pts = [];
  const depths = [];
  for (let sf = sampleStart; sf <= sampleEnd; sf += 0.75) {
    const r = buildTrexRig(evalBase(sf));
    // Sample outer tail barrel (tail[5..6]) + its 3D Z-depth for razor-tight Ohtani horizontal bat slash!
    pts.push([mix(r.tail[5][0], r.tail[6][0], 0.70), mix(r.tail[5][1], r.tail[6][1], 0.70)]);
    depths.push(r.tailDepth ? r.tailDepth[5] : 0.5);
  }
  if (pts.length < 3) return null;
  const ghosts = [];
  for (const offset of [6, 4, 2]) {
    const gf = sampleEnd - offset;
    if (gf >= startF) {
      const gr = buildTrexRig(evalBase(gf));
      ghosts.push({ a: gr.tail[4], b: gr.tail[6], z: gr.tailDepth ? gr.tailDepth[5] : 0.5 });
    }
  }
  let apex = null;
  if (curF >= apexF && curF <= apexF + 14) {
    const ar = buildTrexRig(evalBase(apexF));
    apex = ar.tail[6];
  }
  return { pts, depths, ghosts, apex, life, scale: 1.04, isHorizontal: true };
}

export const SHEETS = [
  // =========================================================================
  // 01. CRETACEOUS IDLE (240F, 표현)
  // =========================================================================
  {
    id: 'cretaceous_idle',
    name: '백악기 최상위 포식자 호흡 · 경계',
    group: '표현',
    n: 240,
    travel: 0,
    keys: [0, 58, 120, 178, 224],
    notes: ['중립 포식 자세', '깊은 폐활량 들숨', '파충류 눈깜빡임', '두상 경계 스캔', '무거운 콧김 복귀'],
    line: '9톤 거구의 느리고 육중한 호흡, 꼬리 무게추 미세 균형, 파충류 눈꺼풀 깜빡임과 콧김까지 구현한 기본 대기.',
    use: '대치 오프닝 · 체급 비교 · 스탯 카드 기본 컷',
    detail: '수평 균형 2족 보행 자세에서 6마디 꼬리가 부드러운 S자 파동을 유지하며, 지침도 슬라이더(0~100%)에 연동해 16비트 Bayer 4×4 콧바람이 자연스럽게 증폭됩니다.',
    sfx: { 148: 'snort' },
    eval(f, opts = {}) {
      const t = f / 240;
      const breath = sin(t * TAU * 2);
      const sway = sin(t * TAU);
      const fat = clamp(opts.fatigue || 0, 0, 1);
      const scan = f >= 140 && f <= 216 ? sin(((f - 140) / 76) * PI) : 0;
      const blink = max(blinkPulse(f, 94, 12), blinkPulse(f, 206, 11));
      const snort = f >= 146 && f <= 166 ? sin(((f - 146) / 20) * PI) * (0.45 + fat * 0.55) : 0;
      return {
        cx: 212 + sway * 1.8,
        pelvisY: 136 + breath * (1.8 + fat * 1.4),
        pitchDeg: -5 + breath * 1.8 + fat * 4.5,
        arch: 0.05 + breath * 0.03,
        neckPitchDeg: -22 - breath * 2.2 - scan * 5.0 + fat * 5.0,
        headPitchDeg: 6 + breath * 2.5 - scan * 6.0 + fat * 5.0,
        tailPitchDeg: 6 - breath * 1.8,
        tailWaveAmp: 0.11 + fat * 0.03,
        tailWavePhase: t * TAU * 2,
        nearFootX: 4,
        farFootX: 28,
        armSwing: breath * 0.18,
        armFlex: 0.36 + breath * 0.08,
        expr: fat >= 0.65 ? 'tired' : (scan > 0.35 ? 'fierce' : 'normal'),
        blink,
        fatigue: fat,
        breathPhase: t * TAU * 2,
        snort,
      };
    },
  },

  // =========================================================================
  // 02. SEISMIC STOMP WALK (144F, 이동)
  // =========================================================================
  {
    id: 'seismic_stomp_walk',
    name: '9톤 지진 발구름 보행 (물컵 진동)',
    group: '이동',
    n: 144,
    travel: 132,
    keys: [0, 32, 68, 104, 134],
    notes: ['왼발 들기', '왼발 9톤 착지 충격', '오른발 전진 스윙', '오른발 9톤 착지', '수평 균형 유지'],
    line: '쥬라기 공원 상징의 묵직한 2족 보행. 3발가락 발톱이 지면에 꽂힐 때마다 대지 균열과 지면 충격파가 퍼집니다.',
    use: '등장 워킹 · 상대 압박 접근 · 롱폼 추격전 빌드업',
    detail: '2보행 주기(72F/사이클 × 2)로 양쪽 3단 지행성 뒷다리가 번갈아 완전히 땅을 딛고(float=0), 착지 순간 골반 침하 + 화산재 먼지 충격파 + 꼬리 반작용 균형이 맞물립니다.',
    sfx: { 31: 'stomp', 67: 'stomp', 103: 'stomp', 139: 'stomp' },
    eval(f, opts = {}) {
      const baseCx = 212;
      const cyc = (f / 72) % 1;
      const scrollFn = (t) => pulsedWorldX(t, 72, 66, 0.26, 0.20, 2);
      const cxFn = (t) => baseCx + sin((t / 72) * TAU) * 3.0;
      const worldX = (t) => scrollFn(t) + (cxFn(t) - baseCx);
      const cx = cxFn(f);
      const near = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 4, period: 72, phaseOffset: 0.0, stanceFrac: 0.60, liftH: 23, reachBias: 1, impactDur: 13,
      });
      const far = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 16, period: 72, phaseOffset: 0.5, stanceFrac: 0.60, liftH: 23, reachBias: 1, impactDur: 13,
      });
      const maxImp = max(near.impact, far.impact);
      const strideSway = sin(cyc * TAU);
      const bob = -abs(sin(cyc * TAU)) * 4.5 + maxImp * 6.4;

      // Emit heavy seismic dust wave & cracks right under whichever foot just landed!
      let stompWave = null;
      if (near.impact > 0.08) stompWave = { x: near.x + 6, y: GROUND_Y, life: near.impact, scale: 1.04 };
      else if (far.impact > 0.08) stompWave = { x: far.x + 6, y: GROUND_Y, life: far.impact, scale: 0.94 };

      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY: 136 + bob,
        pitchDeg: -1 + strideSway * 4.2 + maxImp * 3.4,
        arch: 0.06 + abs(strideSway) * 0.04,
        neckPitchDeg: -20 - strideSway * 3.8 + maxImp * 2.5,
        headPitchDeg: 5 + strideSway * 4.2 + maxImp * 4.0,
        tailPitchDeg: 5 - strideSway * 4.0 - maxImp * 2.5,
        tailWaveAmp: 0.16,
        tailWavePhase: cyc * TAU * 2,
        nearFootX: near.x - cx,
        nearFootLift: near.lift,
        nearMetaTilt: near.planted ? 0.24 : 0.24 + (near.lift / 23) * 0.22,
        farFootX: far.x - cx,
        farFootLift: far.lift,
        farMetaTilt: far.planted ? 0.24 : 0.24 + (far.lift / 23) * 0.22,
        armSwing: -strideSway * 0.45,
        armFlex: 0.44,
        expr: (opts.fatigue || 0) >= 0.7 ? 'tired' : 'fierce',
        blink: blinkPulse(f, 88, 10),
        fatigue: opts.fatigue || 0,
        breathPhase: cyc * TAU * 2,
        stompWave,
        cameraShake: maxImp * 2.8,
      };
    },
  },

  // =========================================================================
  // 03. APEX 45KM/H CHARGE (84F, 이동)
  // =========================================================================
  {
    id: 'apex_45kmh_charge',
    name: '수평 미사일 45km/h 포식 질주',
    group: '이동',
    n: 84,
    travel: 240,
    keys: [0, 21, 42, 63, 80],
    notes: ['저자세 수평 축 정렬', '뒷다리 폭발 추진', '강렬한 돌진 스트라이드', '꼬리 방향타 고정', '고속 연쇄 주행'],
    line: '척추와 꼬리를 지면과 수평 일직선으로 꽂고 돌진하는 최상위 포식자 질주. 사나운 표정 고정(깜빡임·산만함 0%).',
    use: '고속 추격 · 지프차 추격 오마주 · 전투 개시 돌진',
    detail: '28F 초고속 스트라이드 × 3주기. 머리-등-꼬리가 수평 미사일 축으로 정렬되며, 발이 땅을 박찰 때마다 화산 암석 파편과 충격 먼지가 뒤로 터집니다.',
    sfx: { 0: 'stomp', 14: 'stomp', 28: 'stomp', 42: 'stomp', 56: 'stomp', 70: 'stomp' },
    eval(f, opts = {}) {
      const baseCx = 214;
      const cyc = (f / 28) % 1;
      const scrollFn = (t) => pulsedWorldX(t, 28, 80, 0.34, 0.22, 2);
      const cxFn = (t) => baseCx + sin((t / 28) * TAU * 2) * 3.5;
      const worldX = (t) => scrollFn(t) + (cxFn(t) - baseCx);
      const cx = cxFn(f);
      const near = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 2, period: 28, phaseOffset: 0.0, stanceFrac: 0.44, liftH: 28, reachBias: 4, impactDur: 7.0,
      });
      const far = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 12, period: 28, phaseOffset: 0.5, stanceFrac: 0.44, liftH: 28, reachBias: 4, impactDur: 7.0,
      });
      const maxImp = max(near.impact, far.impact);
      const drive = sin(cyc * TAU);
      const airEnv = (!near.planted && !far.planted) ? 1.0 : 0.0;
      const bob = -abs(drive) * 4.5 - airEnv * 3.2 + maxImp * 7.2;

      let stompWave = null;
      if (near.impact > 0.12) stompWave = { x: near.x + 4, y: GROUND_Y, life: near.impact, scale: 1.15 };
      else if (far.impact > 0.12) stompWave = { x: far.x + 4, y: GROUND_Y, life: far.impact, scale: 1.05 };

      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY: 141 + bob,
        pitchDeg: 11 + drive * 2.4 + maxImp * 3.6,     // Fierce horizontal predator missile!
        arch: 0.08 + maxImp * 0.04,
        neckPitchDeg: -18 - drive * 2.0 + maxImp * 2.4,
        neckExtend: 10 + max(near.pushOff, far.pushOff) * 4,
        headPitchDeg: -2 + drive * 2.2 + maxImp * 4.2,
        tailPitchDeg: 12 - drive * 2.0 - maxImp * 3.0, // Stiff horizontal balance rudder!
        tailWaveAmp: 0.06,
        tailWavePhase: cyc * TAU * 2,
        nearFootX: near.x - cx,
        nearFootLift: near.lift,
        nearMetaTilt: near.planted ? 0.28 : 0.28 + (near.lift / 28) * 0.24,
        farFootX: far.x - cx,
        farFootLift: far.lift,
        farMetaTilt: far.planted ? 0.28 : 0.28 + (far.lift / 28) * 0.24,
        armSwing: -drive * 0.55,
        armFlex: 0.65,
        expr: 'fierce',                 // Invariant #8: Locked fierce expression on sprint!
        fatigue: opts.fatigue || 0,
        breathPhase: cyc * TAU * 2,
        stompWave,
        echo: 0.42,
        cameraShake: maxImp * 3.4,
      };
    },
  },

  // =========================================================================
  // 04. 180° 2.5D CYLINDRICAL SNAP TURN (128F, 이동 — ECHO=0, FLOAT=0!)
  // =========================================================================
  {
    id: 'snap_turn_25d',
    name: '180° 2.5D 원통 급선회 (정면 양안 응시)',
    group: '이동',
    n: 128,
    travel: 0,
    keys: [0, 26, 38, 64, 98],
    notes: ['0° 우측 경계', '2.5D 원통 회전 개시', '90° 정면 양안 포식 응시', '180° 좌측 고정 대치', '역회전 0° 복귀'],
    line: '2D 측면에서 33각도 양안 정면(90°)을 관통해 180° 반대편까지 매끄럽게 도는 입체 급선회. 잔상 0 · 발 뜸 0.',
    use: '포위망 돌파 · 배후 기습 대응 · 3D 입체 쇼케이스 킬러 컷',
    detail: '원칙 #7/#13 엄수: 회전 중 잔상(echo) 0으로 60fps 렉 없이 선명한 2.5D 원통 회전. 90° 정면 구간에서 티렉스 특유의 양안 시야 정면 압박을 극대화합니다.',
    sfx: { 24: 'whoosh', 38: 'stomp', 94: 'whoosh', 108: 'stomp' },
    eval(f, opts = {}) {
      let yawDeg = 0;
      let stepLiftN = 0, stepLiftF = 0;
      let bodyDrop = 0;
      let stompWave = null;

      if (f < 22) {
        yawDeg = 0;
      } else if (f < 52) {
        // 0° -> 180° rapid 2.5D pivot (30F) passing dead-front 90° at F37!
        const u = (f - 22) / 30;
        yawDeg = smooth(u) * 180;
        bodyDrop = sin(u * PI) * 6.5;
        // Alternating pivot step so feet plant authentically without sliding!
        stepLiftN = u < 0.5 ? sin(u * 2 * PI) * 10 : 0;
        stepLiftF = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 10 : 0;
        if (f >= 48 && f <= 58) stompWave = { x: 224, y: GROUND_Y, life: 1 - (f - 48) / 10, scale: 0.72 };
      } else if (f < 84) {
        // Hold reversed 180° fierce stance cleanly!
        yawDeg = 180;
        bodyDrop = sin(((f - 52) / 32) * PI) * 1.8;
      } else if (f < 114) {
        // 180° -> 0° whip return passing dead-front 90° at F99!
        const u = (f - 84) / 30;
        yawDeg = 180 * (1 - smooth(u));
        bodyDrop = sin(u * PI) * 6.5;
        stepLiftF = u < 0.5 ? sin(u * 2 * PI) * 10 : 0;
        stepLiftN = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 10 : 0;
        if (f >= 110 && f <= 120) stompWave = { x: 214, y: GROUND_Y, life: 1 - (f - 110) / 10, scale: 0.72 };
      } else {
        yawDeg = 0;
      }

      const frontPeak = sin((yawDeg * PI) / 180);
      return {
        cx: 228,
        pelvisY: 136 + bodyDrop,
        pitchDeg: -5 + frontPeak * 4,
        arch: 0.05 + frontPeak * 0.06,
        neckPitchDeg: -22 - frontPeak * 4,
        headPitchDeg: 6 - frontPeak * 3,
        yawDeg,
        tailPitchDeg: 6 - frontPeak * 6,
        tailWaveAmp: 0.12,
        tailWavePhase: (f / 128) * TAU * 2,
        nearFootX: 4,
        nearFootLift: stepLiftN,
        farFootX: 26,
        farFootLift: stepLiftF,
        armFlex: 0.45 + frontPeak * 0.25,
        expr: 'fierce',
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 128) * TAU * 2,
        stompWave,
        echo: 0, // HARD INVARIANT #7/#13: ZERO ECHO!
      };
    },
  },

  // =========================================================================
  // 05. 12,800 PSI BONE-CRUSHING JAW CLAMP & THRASH TEAR (114F, 공격)
  // =========================================================================
  {
    id: 'jaw_12800psi_crush',
    name: '6톤 치악력(12,800 PSI) 분쇄 물기 · 3D 찢기',
    group: '공격',
    n: 114,
    hit: 40,
    travel: 0,
    keys: [0, 24, 40, 68, 100],
    notes: ['60° 턱 개방 축적', '전방 쇄도 개구', 'F40 턱 완전 폐쇄 분쇄!', '3D 두상 좌우 찢기', '승리 자세 복귀'],
    line: '60°로 거대한 턱을 벌려 돌진한 뒤, F40 명중 순간 턱을 완전히 닫아(치아 맞물림 폐쇄) 6톤 치악력으로 분쇄하고 좌우 3D로 찢습니다.',
    use: '필살기 결정타 · 대형 야수(코끼리·하마·트리케라톱스) 처형',
    detail: '원칙 #8 엄수: 개구(roar→bite) -> 명중 F40 턱 100% 완전 폐쇄(normal 맞물림) + 골절 스파크 폭발 -> 턱을 문 채 3D 좌우 찢기(±62°) -> 복귀.',
    sfx: { 16: 'roar', 40: 'chomp', 56: 'whoosh', 70: 'whoosh' },
    eval(f, opts = {}) {
      const baseCx = 208;
      const cxOf = (t) => {
        if (t < 26) return mix(208, 194, smooth(t / 26));
        if (t < 40) return mix(194, 236, easeIn((t - 26) / 14));
        if (t < 54) return 236 + (1 - (t - 40) / 14) * 4;
        if (t < 90) return mix(236, 218, smooth((t - 54) / 36));
        return mix(218, 208, smooth((t - 90) / 24));
      };
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);
      // Near leg stays 100% world-nailed as the 9-ton drive pivot; far leg takes an explosive F25..F39 lunge stomp & F90..108 return!
      const farStep = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 25, landF: 39, pinF: 40, bias: 10, liftH: 20 },
        { liftF: 90, landF: 108, pinF: 112, bias: 0, liftH: 15 },
      ], 28, { initPinF: 0, liftH: 18, impactDur: 10 });
      const nearFootX = (baseCx + 4) - cx;
      const nearFootLift = 0;
      const farFootX = farStep.x - cx;
      const farFootLift = farStep.lift;

      let pelvisY = 136, pitchDeg = -5, neckPitchDeg = -10, neckExtend = 0, headPitchDeg = 4;
      let headYawDeg = 0, tailPitchDeg = 6, expr = 'normal', biteSnap = 0, cameraShake = 0, echo = 0, stompWave = null;

      if (f < 26) {
        // Coil back + massive 60deg jaw opening!
        const u = smooth(f / 26);
        pelvisY = mix(136, 144, u);
        pitchDeg = mix(-5, -14, u);
        neckPitchDeg = mix(-10, -24, u);
        headPitchDeg = mix(4, -15, u);
        tailPitchDeg = mix(6, -6, u);
        expr = u > 0.25 ? 'roar' : 'fierce';
      } else if (f < 40) {
        // Explosive lunging strike with wide-open bite jaws!
        const u = easeIn((f - 26) / 14);
        pelvisY = mix(144, 142, u);
        pitchDeg = mix(-14, 10, u);
        neckPitchDeg = mix(-24, -4, u);
        neckExtend = mix(0, 24, u);
        headPitchDeg = mix(-15, -2, u);
        tailPitchDeg = mix(-6, 14, u);
        expr = 'bite'; // Wide-open lunging jaws right before impact!
        echo = u * 0.55;
      } else if (f < 54) {
        // F40 IMPACT! JAWS SLAMMED 100% COMPLETELY SHUT (`normal` clenched teeth!) + 12,800 PSI BONE SHATTER!
        const u = (f - 40) / 14;
        pelvisY = 142 + sin(u * PI) * 5 + farStep.impact * 4.5;
        pitchDeg = 10 + (1 - u) * 3;
        neckPitchDeg = -4 - u * 3;
        neckExtend = 24 - u * 4;
        headPitchDeg = 13 - u * 4; // Crisp downward chomp nod!
        tailPitchDeg = 14;
        expr = 'normal'; // HARD FIX: 100% SEALED-SHUT INTERLOCKING TEETH (NEVER parted fierce!)
        biteSnap = clamp(1 - u * 1.05, 0, 1);
        cameraShake = (1 - u) * 6.0;
        stompWave = { x: farStep.x + 6, y: GROUND_Y, life: 1 - u, scale: 1.04 };
      } else if (f < 90) {
        // Violent 3D predator head-thrash tear (holding jaws CLENCHED SHUT on prey!)
        const u = (f - 54) / 36;
        const thrash = sin(u * PI * 3.0) * (1 - u * 0.30);
        pelvisY = 144 - abs(thrash) * 3.5;
        pitchDeg = mix(10, 2, u) + thrash * 4.5;
        neckPitchDeg = mix(-7, -8, u) + thrash * 9;
        neckExtend = mix(20, 6, u);
        headPitchDeg = 9 + thrash * 10;
        // Smooth C1 ramp for 3D head turn toward camera (ZERO sudden 0°->30° 1-frame snap!)
        headYawDeg = abs(thrash) > 0.24 ? clamp(((abs(thrash) - 0.24) / 0.72) * 80, 0, 80) : 0;
        tailPitchDeg = mix(14, 8, u) - thrash * 6;
        expr = 'normal'; // Clenched shut throughout side-view thrash peaks!
        biteSnap = abs(thrash) > 0.72 ? (abs(thrash) - 0.72) * 2.4 : 0;
        cameraShake = abs(thrash) * 2.6;
      } else {
        // Triumphant recovery back to neutral apex stance
        const u = smooth((f - 90) / 24);
        pelvisY = mix(144, 136, u);
        pitchDeg = mix(2, -5, u);
        neckPitchDeg = mix(-8, -10, u);
        neckExtend = mix(6, 0, u);
        headPitchDeg = mix(9, 4, u);
        tailPitchDeg = mix(8, 6, u);
        expr = 'normal';
      }

      return {
        cx, pelvisY, pitchDeg, arch: 0.08, neckPitchDeg, neckExtend, headPitchDeg, headYawDeg,
        tailPitchDeg, tailWaveAmp: 0.12, tailWavePhase: (f / 114) * TAU * 2,
        nearFootX, nearFootLift, farFootX, farFootLift,
        armFlex: 0.65,
        expr, biteSnap, cameraShake, echo, stompWave,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 114) * TAU * 2,
      };
    },
  },

  // =========================================================================
  // 06. 180° APEX PREDATOR HORIZONTAL PIVOT TAIL SLAM (116F, 공격 — 우측 적 정면 타격 · 100% 2D 풀리치 임팩트!)
  // =========================================================================
  {
    id: 'ohtani_tail_whip',
    name: '180° 축회전 3톤 횡(橫) 꼬리 후려치기',
    group: '공격',
    n: 116,
    hit: 48,
    travel: 0,
    keys: [0, 22, 36, 48, 86],
    notes: ['우측 적 조준 · 하체 장전', '180° 2.5D 폭발 축회전', '전경 횡(橫) 오타니 스윙!', 'F48 180° 2D 풀리치 직격!', '배후 회전 우측 복귀'],
    line: '우측 정면의 적을 노리다 9톤 거구를 180° 순간 축회전시켜, 6m 근육 꼬리를 수평 전경(橫)으로 폭발 스윙해 100% 2D 풀리치(175px)로 적을 날려버리는 최강의 꼬리 일격.',
    use: '정면 대군 횡쓸기 무쌍 · 3톤 꼬리 홈런 넉백 피니시 킬러 컷',
    detail: '실제 몬스터헌터·악어·코모도 역학 그대로 0°→90°→180° 180° 완전 축회전! F48~F72 임팩트 정점은 100% 선명한 2D 측면 풀실루엣으로 우측 175px 최대 사거리 직격 + 단조 Z-락(뎁스 튐 0%)!',
    sfx: { 30: 'whoosh', 48: 'stomp' },
    eval(f, opts = {}) {
      const evalBase = (ff) => {
        let cx = 214, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
        let yawDeg = 0, tailSweepDeg = 0, tailWhip = 0, tailPitchDeg = -3.8, tailZLock = 'back';
        let expr = 'fierce', cameraShake = 0, stompWave = null, nearFootX = 4, farFootX = 28, nearFootLift = 0, farFootLift = 0;

        if (ff < 24) {
          // Phase 1 [0° CRISP 2D ANTICIPATION]: Plant pivot foot, drop 9-ton hips & coil tail deeper back-left (0° -> -24°)!
          const u = smooth(ff / 24);
          cx = mix(214, 226, u);
          pelvisY = mix(136, 146, u);
          pitchDeg = mix(-5, 4, u);
          neckPitchDeg = mix(-22, -16, u);
          headPitchDeg = mix(4, 8, u);
          yawDeg = 0;
          tailSweepDeg = mix(0, -24, u);
          tailWhip = mix(0, -0.20, u);
          tailZLock = 'back';
          nearFootX = 218 - cx;
          farFootX = 242 - cx;
        } else if (ff < 48) {
          // Phase 2 [EXPLOSIVE 180° HORIZONTAL 3D FOREGROUND OHTANI BAT-PIVOT: 0° -> 90° -> 180°!]:
          const rawU = (ff - 24) / 24;
          const u = smooth(rawU) * 0.35 + pow(rawU, 0.72) * 0.65;
          cx = mix(226, 210, u);
          pelvisY = mix(146, 134, u);
          pitchDeg = mix(4, -8, u);
          neckPitchDeg = mix(-16, -22, u);
          headPitchDeg = mix(8, 2, u);
          // Full 180° athletic pivot: 0° right -> 90° dead-front flash -> 180° crisp left profile!
          yawDeg = mix(0, 180, u);
          // Full 204° horizontal foreground sweep: -24° left -> +90° camera foreground (1.24x!) -> +180° FULL RIGHT SLAM!
          tailSweepDeg = mix(-24, 180, u);
          tailWhip = -0.20 * (1 - u) + 0.54 * sin(u * PI) * (1 - u * 0.25);
          // Single clean far-left Z transfer at F27 (when tail is 100% clear to the left -> ZERO mid-body pop!)
          tailZLock = ff >= 27 ? 'front' : 'back';
          nearFootLift = sin(u * PI) * 14;
          expr = u > 0.22 ? 'roar' : 'fierce';
        } else if (ff < 72) {
          // Phase 3 [F48..F72 HERO 100% 2D IMPACT POSE @ yaw=180°! FULL 175px RIGHTWARD TAIL SLAM!]:
          // At yawDeg=180 & tailSweepDeg=0, renderer smoothly uses Branch B (FULL 2D UNIFIED MASS mirrored left, tail fused 100% RIGHT!)
          const u = (ff - 48) / 24;
          const vib = sin(u * PI * 3.0) * (1 - u);
          cx = 210 - (1 - u) * 5;
          pelvisY = mix(134, 138, u) + (1 - u) * 3;
          pitchDeg = mix(-8, -6, u) - vib * 2.0;
          neckPitchDeg = mix(-22, -20, u);
          headPitchDeg = mix(2, 5, u);
          yawDeg = 180;
          tailSweepDeg = 0; // Seamless Branch B full-2D 6-segment tail pointing straight RIGHT (+175px reach!)
          // RAZOR-LEVEL HORIZONTAL alignment matching F47 & F73 sweep heights (ZERO 1-frame tail flicker anywhere!)
          tailPitchDeg = -5.2 + vib * 1.8;
          tailWhip = vib * 0.04;
          tailZLock = 'front'; // Stays locked foreground through entire follow-through!
          nearFootX = cx - 206;
          farFootX = cx - 182;
          expr = 'fierce';
          cameraShake = max(0, (1 - u * 1.45) * 7.2);
          if (ff < 64) {
            stompWave = { x: 204, y: GROUND_Y, life: clamp(1 - (ff - 48) / 16, 0, 1), scale: 1.25 };
          }
        } else if (ff < 100) {
          // Phase 4 [CLEAN ATHLETIC RETURN PIVOT: 180° -> 90° -> 0°, TAIL SWEEPING CLEANLY BEHIND BACK!]:
          const u = smooth((ff - 72) / 28);
          cx = mix(210, 214, u);
          pelvisY = mix(138, 136, u);
          pitchDeg = mix(-6, -5, u);
          neckPitchDeg = mix(-20, -22, u);
          headPitchDeg = mix(5, 4, u);
          yawDeg = mix(180, 0, u);
          // Smooth behind-the-back return: 180° right -> 270° behind torso -> 360° (=0° left!), ZERO depth pop!
          tailSweepDeg = mix(180, 360, u);
          tailZLock = ff < 74 ? 'front' : 'back';
          farFootLift = sin(u * PI) * 14;
          expr = 'fierce';
        } else {
          // Phase 5 [CRISP 2D SETTLE BACK TO 0° LOOP START]:
          const u = smooth((ff - 100) / 16);
          cx = 214; pelvisY = 136; pitchDeg = -5; neckPitchDeg = -22; headPitchDeg = 4;
          yawDeg = 0; tailSweepDeg = 0; tailZLock = 'back';
          expr = u > 0.45 ? 'normal' : 'fierce';
        }
        return {
          cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg, yawDeg,
          tailPitchDeg, tailSweepDeg, tailWhip, tailCurl: 0.0, tailZLock,
          tailWaveAmp: 0.04, tailWavePhase: (ff / 116) * TAU,
          nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.42, armFlex: 0.65,
          expr, cameraShake, stompWave,
          echo: 0,
          fatigue: opts.fatigue || 0,
          breathPhase: (ff / 116) * TAU * 2,
        };
      };

      const p = evalBase(f);
      p.tailRibbon = buildOhtaniTailRibbonData(evalBase, f, 28, 49, 48);
      return p;
    },
  },

  // =========================================================================
  // 07. ADVANCING 3-STEP BITE RAMPAGE FLURRY (132F, 공격 — INVARIANT #15!)
  // =========================================================================
  {
    id: 'advancing_bite_flurry',
    name: '전진 3연타 9톤 폭주 물어뜯기',
    group: '공격',
    n: 132,
    hit: 64,
    travel: 108,
    keys: [0, 28, 62, 94, 122],
    notes: ['1보 쿵! 전진 상단 물기', '2보 쿵! 중단 분쇄', '3보 쿵! 도약 하단 찢기', '연속 지진 발구름 추진', '폭주 종료 경계'],
    line: '제자리에 서지 않고 9톤 발을 쿵·쿵·쿵 번갈아 내디디며 앞으로 밀고 들어가 3연속 물어뜯기를 퍼붓는 전진 폭주 콤보.',
    use: '대군(100명·무리) 정면 돌파 · 압도적 연타 하이라이트',
    detail: '원칙 #15+#18 엄수: travel=108 3박자 펄스 추진 + 월드 고정 3연속 교대 발구름(F28·F62·F94 무문워크 0px 접지) + 각 타점(F30·F64·F96) 턱 완전 폐쇄 분쇄!',
    sfx: { 28: 'stomp', 31: 'chomp', 62: 'stomp', 65: 'chomp', 94: 'stomp', 97: 'chomp' },
    eval(f, opts = {}) {
      const baseCx = 204;
      const scrollFn = buildBeatWorldX([
        { f0: 6,  f1: 34, dist: 36, power: 1.55 },
        { f0: 40, f1: 68, dist: 36, power: 1.55 },
        { f0: 74, f1: 104, dist: 36, power: 1.65 },
      ]);
      const cxOf = (t) => {
        if (t < 38) return baseCx + sin((t / 38) * PI) * 11;
        if (t < 74) return baseCx + sin(((t - 38) / 36) * PI) * 12;
        if (t < 112) return baseCx + sin(((t - 74) / 38) * PI) * 13;
        return baseCx;
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      // Exact zero-slip alternating 9-ton advancing stomps synchronized 1:1 with the 3 bites!
      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 10,  landF: 28,  pinF: 29,  bias: 16, liftH: 25 }, // Beat 1 STOMP @ F28!
        { liftF: 76,  landF: 94,  pinF: 95,  bias: 16, liftH: 27 }, // Beat 3 FINISHER STOMP @ F94!
        { liftF: 112, landF: 126, pinF: 128, bias: 0,  liftH: 14 }, // Clean loop reset
      ], 4, { initPinF: 0, liftH: 24, impactDur: 11 });
      const far = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 44,  landF: 62,  pinF: 63,  bias: 12, liftH: 26 }, // Beat 2 STOMP @ F62!
        { liftF: 104, landF: 118, pinF: 120, bias: 0,  liftH: 15 }, // Clean loop reset
      ], 24, { initPinF: 0, liftH: 24, impactDur: 11 });
      const maxImp = max(near.impact, far.impact);

      // 3 distinct advancing stomping lunge strikes: [0..38], [38..74], [74..112], recovery [112..132]
      let seg = 0, u = 0;
      if (f < 38) { seg = 0; u = f / 38; }
      else if (f < 74) { seg = 1; u = (f - 38) / 36; }
      else if (f < 112) { seg = 2; u = (f - 74) / 38; }
      else { seg = 3; u = (f - 112) / 20; }

      let pelvisY = 138, pitchDeg = 2, neckPitchDeg = -8, neckExtend = 4, headPitchDeg = 4;
      let expr = 'fierce', biteSnap = 0, cameraShake = 0, stompWave = null, echo = 0;

      if (seg < 3) {
        const targetPitch = seg === 0 ? 4 : (seg === 1 ? 11 : 17);
        const targetHead  = seg === 0 ? -4 : (seg === 1 ? 8 : 11);

        if (u < 0.62) {
          const a = smooth(u / 0.62);
          pelvisY = 138 - sin(a * PI) * 5 + seg * 1.5 + maxImp * 6.8;
          pitchDeg = mix(-6, targetPitch, a) + maxImp * 3.0;
          neckPitchDeg = mix(-16, 4, a);
          neckExtend = mix(2, 20, a);
          headPitchDeg = mix(-10, targetHead, a);
          expr = a > 0.25 ? 'bite' : 'roar';
          echo = a * 0.45;
        } else {
          const b = (u - 0.62) / 0.38;
          pelvisY = 142 + (1 - b) * 4 + maxImp * 6.5;
          pitchDeg = targetPitch + (1 - b) * 4;
          neckPitchDeg = 4 - b * 10;
          neckExtend = mix(20, 6, b);
          headPitchDeg = targetHead + 6 + (1 - b) * 5;
          expr = 'normal'; // 100% CLENCHED-SHUT JAWS ON EVERY SINGLE CHOMP!
          biteSnap = clamp(1 - b * 1.35, 0, 1);
          cameraShake = max((1 - b) * (3.8 + seg * 1.1), maxImp * 4.4);
        }
      } else {
        const r = smooth(u);
        pelvisY = mix(142, 136, r) + maxImp * 3.5;
        pitchDeg = mix(12, -5, r);
        neckPitchDeg = mix(-6, -10, r);
        neckExtend = mix(6, 0, r);
        headPitchDeg = mix(10, 4, r);
        expr = r > 0.65 ? 'normal' : 'fierce';
      }

      if (near.impact > 0.10) stompWave = { x: near.x + 6, y: GROUND_Y, life: near.impact, scale: 1.18 + (seg === 2 ? 0.22 : 0) };
      else if (far.impact > 0.10) stompWave = { x: far.x + 6, y: GROUND_Y, life: far.impact, scale: 1.24 };
      cameraShake = max(cameraShake, maxImp * 4.2);

      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY, pitchDeg, arch: 0.08, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: 10 - pitchDeg * 0.45,
        tailWaveAmp: 0.14, tailWavePhase: (f / 132) * TAU * 3,
        nearFootX: near.x - cx, nearFootLift: near.lift,
        nearMetaTilt: near.planted ? 0.24 : 0.24 + (near.lift / 27) * 0.24,
        farFootX: far.x - cx, farFootLift: far.lift,
        farMetaTilt: far.planted ? 0.24 : 0.24 + (far.lift / 26) * 0.24,
        armSwing: sin((f / 36) * TAU) * 0.4, armFlex: 0.62,
        expr, biteSnap, cameraShake, stompWave, echo,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 132) * TAU * 3,
      };
    },
  },

  // =========================================================================
  // 08. SEISMIC 9-TON FOOT STOMP (108F, 공격)
  // =========================================================================
  {
    id: 'seismic_foot_stomp',
    name: '9톤 3발톱 대지 분쇄 찍어누르기',
    group: '공격',
    n: 108,
    hit: 44,
    travel: 0,
    keys: [0, 28, 44, 68, 96],
    notes: ['축발 체중 이동', '앞발 고고도 인상', 'F44 대지 분쇄 착지!', '화산 암반 균열 충격', '중립 복귀'],
    line: '9톤 체중을 지탱 발에 싣고 거대한 3발톱 뒷다리를 허리 높이까지 치켜올린 뒤 수직 낙하로 대지를 박살냅니다.',
    use: '지상 소형 적(인간·늑대·사자) 압살 피니시 · 지진 충격파 연출',
    detail: '무릎 전방 굴곡 + 발목 후방 굴곡의 정통 수각류 3단 다리 IK로 부자연스러운 꺾임 0%, F44 착지 순간 거대한 대지 균열과 암석 파편 폭발이 발생합니다.',
    sfx: { 18: 'roar', 44: 'stomp' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -10, headPitchDeg = 4;
      let tailPitchDeg = 6, nearFootX = 4, nearFootLift = 0, nearMetaTilt = 0.24, farFootX = 28;
      let expr = 'fierce', stompWave = null, cameraShake = 0, scaleBounce = 0;

      if (f < 32) {
        // Shift weight onto planted far leg (world-pinned at 240!) & hoist near 3-toed talon foot high!
        const u = smooth(f / 32);
        cx = mix(212, 202, u);
        pelvisY = mix(136, 128, u);
        pitchDeg = mix(-5, -18, u);
        neckPitchDeg = mix(-10, -20, u);
        headPitchDeg = mix(4, 14, u); // Looking straight down at victim beneath foot!
        tailPitchDeg = mix(6, -16, u);
        nearFootX = mix(4, 24, u);
        nearFootLift = mix(0, 44, u);
        nearMetaTilt = mix(0.24, 0.56, u);
        expr = u > 0.45 ? 'roar' : 'fierce';
      } else if (f < 44) {
        // Meteoric vertical slam down!
        const u = easeIn((f - 32) / 12);
        cx = mix(202, 220, u);
        pelvisY = mix(128, 148, u);
        pitchDeg = mix(-18, 12, u);
        neckPitchDeg = mix(-20, 4, u);
        headPitchDeg = mix(14, 18, u);
        tailPitchDeg = mix(-16, 16, u);
        nearFootX = mix(24, 34, u);
        nearFootLift = mix(44, 0, u);
        nearMetaTilt = mix(0.56, 0.18, u);
        expr = 'fierce';
      } else if (f < 72) {
        // F44 SEISMIC IMPACT! Massive basalt cracks + ground-skimming shock billows + flying stones!
        const u = (f - 44) / 28;
        cx = 220;
        pelvisY = 148 - smooth(u) * 6;
        pitchDeg = mix(12, 4, u);
        neckPitchDeg = mix(4, -6, u);
        headPitchDeg = mix(18, 8, u);
        tailPitchDeg = mix(16, 10, u);
        nearFootX = 34; nearFootLift = 0; nearMetaTilt = 0.20;
        expr = 'fierce';
        stompWave = { x: 220 + 38, y: GROUND_Y, life: 1 - u, scale: 1.48 };
        cameraShake = pow(1 - u, 1.8) * 6.8;
        scaleBounce = clamp(1 - u * 1.6, 0, 1);
      } else {
        // Step back cleanly to neutral stance (lifting near foot clearly above ground!)
        const u = smooth((f - 72) / 36);
        cx = mix(220, 212, u);
        pelvisY = mix(142, 136, u);
        pitchDeg = mix(4, -5, u);
        neckPitchDeg = mix(-6, -10, u);
        headPitchDeg = mix(8, 4, u);
        tailPitchDeg = mix(10, 6, u);
        nearFootX = mix(34, 4, u);
        nearFootLift = pow(sin(((f - 72) / 36) * PI), 0.72) * 20;
        expr = u > 0.72 ? 'normal' : 'fierce';
      }
      farFootX = 240 - cx; // Planted pivot leg 100% world-nailed!

      return {
        cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg,
        tailPitchDeg, tailWaveAmp: 0.10, tailWavePhase: (f / 108) * TAU * 2,
        nearFootX, nearFootLift, nearMetaTilt, farFootX,
        armFlex: 0.55,
        expr, stompWave, cameraShake, scaleBounce,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 108) * TAU * 2,
      };
    },
  },

  // =========================================================================
  // 09. HIT STAGGER -> 3D BODY THRASH SHAKE & COUNTER ROAR (120F, 반응)
  // =========================================================================
  {
    id: 'counter_thrash_shake',
    name: '피격 경직 → 3D 전신 털어내기 · 반격 포효',
    group: '반응',
    n: 120,
    travel: 0,
    keys: [0, 20, 52, 86, 112],
    notes: ['강타 피격 경직', '전신 웨이브 시동', '3D 두상 좌우 턴 털기', '반격 제왕 포효!', '전투 자세 회복'],
    line: '강한 충격을 맞고 뒤로 밀렸다가, 척추·꼬리 전신 웨이브와 33각도 입체 두상 털어내기로 먼지를 떨치고 반격 포효합니다.',
    use: '강적(코끼리·트리케라톱스) 반격 피격 연출 · 불굴의 맷집 컷',
    detail: '원칙 #11/#14 엄수: 스마트폰 진동(X 떨림) 완전 금지! 골반 침하·등 아치·꼬리 반작용 전신 웨이브와 함께 33각도 입체 두상이 0°↔72°로 실제 회전합니다.',
    sfx: { 6: 'stomp', 36: 'whoosh', 56: 'whoosh', 78: 'roar' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, arch = 0.05, neckPitchDeg = -10, headPitchDeg = 4;
      let headYawDeg = 0, tailPitchDeg = 6, tailWaveAmp = 0.12;
      let nearFootX = 4, farFootX = 28, expr = 'normal', scaleBounce = 0, roarWave = null, cameraShake = 0;

      if (f < 26) {
        // Heavy hit recoil stagger (feet stay firmly planted above GROUND_Y!)
        const u = smooth(f / 14);
        const settle = f > 14 ? smooth((f - 14) / 12) : 0;
        cx = mix(212, 192, u) + settle * 4;
        pelvisY = mix(136, 146, u) - settle * 2;
        pitchDeg = mix(-5, -16, u) + settle * 6;
        arch = -0.10 * u;
        neckPitchDeg = mix(-10, -24, u);
        headPitchDeg = mix(4, -18, u);
        tailPitchDeg = mix(6, -12, u);
        nearFootX = mix(4, 18, u);
        farFootX = mix(28, 38, u);
        expr = 'hurt';
        scaleBounce = f < 16 ? 1 - f / 16 : 0;
        cameraShake = f < 10 ? (1 - f / 10) * 4.5 : 0;
      } else if (f < 72) {
        // FULL-BODY TRAVELING TORQUE WAVE + 33-ANGLE 3D HEAD SHAKE!
        const u = (f - 26) / 46;
        const env = sin(u * PI);
        const wave = sin(u * PI * 3.5);
        cx = 196 + u * 16 + wave * 3.0 * env;
        pelvisY = 144 - env * 4 + sin(u * PI * 7) * 2.5 * env;
        pitchDeg = -10 + u * 8 + wave * 6.5 * env;
        arch = 0.04 + sin(u * PI * 3.5 - 0.8) * 0.18 * env;
        neckPitchDeg = -14 + wave * 11 * env;
        headPitchDeg = -4 + sin(u * PI * 3.5 - 0.5) * 10 * env;
        // Authentic 3D 33-angle skull shake passing smoothly across 0deg..76deg!
        headYawDeg = clamp(abs(wave) * 76 * env, 0, 78);
        tailPitchDeg = -4 + u * 10 - wave * 6.5 * env;
        tailWaveAmp = 0.16 * env + 0.08;
        nearFootX = mix(18, 6, smooth(u));
        farFootX = mix(38, 28, smooth(u));
        expr = 'fierce';
        scaleBounce = env * 0.72;
      } else if (f < 104) {
        // Counter-Roar intimidation blast!
        const u = (f - 72) / 32;
        const env = sin(u * PI);
        cx = 212 + env * 10;
        pelvisY = 136 - env * 6;
        pitchDeg = -5 - env * 12;
        neckPitchDeg = -10 - env * 14;
        headPitchDeg = 4 - env * 18;
        tailPitchDeg = 6 - env * 14;
        expr = u > 0.12 && u < 0.85 ? 'roar' : 'fierce';
        if (u > 0.16 && u < 0.84) {
          roarWave = { life: 1 - (u - 0.16) / 0.68, scale: 1.15 };
          cameraShake = env * 2.6;
        }
      } else {
        const u = smooth((f - 104) / 16);
        cx = 212; pelvisY = 136; pitchDeg = -5; neckPitchDeg = -10; headPitchDeg = 4;
        expr = u > 0.5 ? 'normal' : 'fierce';
      }
      // World-pin both planted 9-ton talon feet at 216 & 240 (0.00px slip across recoil & shake!)
      nearFootX = 216 - cx;
      farFootX = 240 - cx;

      return {
        cx, pelvisY, pitchDeg, arch, neckPitchDeg, headPitchDeg, headYawDeg,
        tailPitchDeg, tailWaveAmp, tailWavePhase: (f / 120) * TAU * 3.5,
        nearFootX, farFootX, armFlex: 0.52,
        expr, scaleBounce, roarWave, cameraShake,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 120) * TAU * 2,
      };
    },
  },

  // =========================================================================
  // 10. JURASSIC INFRASONIC KING ROAR & STEAMING BREATH (198F, 표현)
  // =========================================================================
  {
    id: 'infrasonic_king_roar',
    name: '쥬라기 제왕 하늘 포효 · 초저주파 130dB',
    group: '표현',
    n: 198,
    travel: 0,
    keys: [0, 32, 66, 128, 174],
    notes: ['심호흡 하강 압축', '하늘로 거구 직립 인상', '60° 제왕 130dB 포효!', '포효 여운 하강', '지친 화산 콧김 한숨'],
    line: '온몸을 낮춰 공기를 들이마신 뒤 하늘을 향해 웅장하게 치솟아 130dB 초저주파 제왕 포효를 터뜨리고 뜨거운 콧김으로 마무리합니다.',
    use: '시그니처 인트로 · 승리 세리머니 · 썸네일 킬러 컷',
    detail: '가슴이 하늘로 솟구칠 때 6마디 꼬리가 지면 가까이 내려와 9톤 무게중심을 잡고, 입 중심에서 초저주파 기류 파편이 사선 상향 분출됩니다.',
    sfx: { 22: 'snort', 48: 'roar', 92: 'roar', 152: 'sigh' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, arch = 0.05, neckPitchDeg = -10, headPitchDeg = 4;
      let tailPitchDeg = 6, expr = 'normal', roarWave = null, cameraShake = 0, sigh = 0, snort = 0;
      let nearFootX = 4, farFootX = 28, armFlex = 0.40;

      if (f < 36) {
        // Deep ominous inhale crouch compression
        const u = smooth(f / 36);
        cx = mix(212, 204, u);
        pelvisY = mix(136, 148, u);
        pitchDeg = mix(-5, 10, u);
        neckPitchDeg = mix(-10, -2, u);
        headPitchDeg = mix(4, 14, u);
        tailPitchDeg = mix(6, 14, u);
        expr = u > 0.5 ? 'fierce' : 'normal';
        snort = sin(u * PI) * 0.65;
      } else if (f < 126) {
        // TOWERING JURASSIC PARK KING ROAR!
        const rise = smooth(clamp((f - 36) / 22, 0, 1));
        const holdEnd = f > 106 ? smooth((f - 106) / 20) : 0;
        const k = rise * (1 - holdEnd * 0.35);
        const vib = sin((f - 36) * 0.65) * 1.4 * k;
        cx = mix(204, 218, k);
        pelvisY = mix(148, 126, k);
        pitchDeg = mix(10, -26, k) + vib;      // Towering skyward posture!
        arch = mix(0.04, 0.14, k);
        neckPitchDeg = mix(-2, -24, k) + vib;
        headPitchDeg = mix(14, -22, k) + vib;  // Skull angled skyward roaring!
        tailPitchDeg = mix(14, -15, k);        // Massive tail sweeps cleanly low as 9-ton counterweight!
        nearFootX = 216 - cx;
        farFootX = 240 - cx;
        armFlex = mix(0.40, 0.85, k);
        expr = f >= 46 && f <= 116 ? 'roar' : 'fierce';

        if (f >= 48 && f <= 114) {
          const waveCyc = ((f - 48) % 33) / 33;
          roarWave = { life: 1 - waveCyc, scale: 1.38 };
          // Commanding onset infrasonic thump ONLY (8F, ZERO 37F continuous buzz!)
          cameraShake = (f >= 48 && f <= 55) ? (1 - (f - 48) / 8) * 3.2 : 0;
        }
      } else if (f < 176) {
        // Settle heavily back down & exhale long steaming volcanic sigh!
        const u = smooth((f - 126) / 30);
        cx = mix(214, 212, u);
        pelvisY = mix(132, 140, u);
        pitchDeg = mix(-18, 2, u);
        neckPitchDeg = mix(-18, -4, u);
        headPitchDeg = mix(-14, 10, u);
        tailPitchDeg = mix(-14, 6, u);
        expr = f > 144 ? 'tired' : 'fierce';
        sigh = f >= 146 && f <= 174 ? sin(((f - 146) / 28) * PI) : 0;
      } else {
        const u = smooth((f - 176) / 22);
        cx = 212;
        pelvisY = mix(140, 136, u);
        pitchDeg = mix(2, -5, u);
        neckPitchDeg = mix(-4, -10, u);
        headPitchDeg = mix(10, 4, u);
        tailPitchDeg = 6;
        expr = u > 0.6 ? 'normal' : 'tired';
      }
      nearFootX = 216 - cx;
      farFootX = 240 - cx;

      return {
        cx, pelvisY, pitchDeg, arch, neckPitchDeg, headPitchDeg,
        tailPitchDeg, tailWaveAmp: 0.12, tailWavePhase: (f / 198) * TAU * 2,
        nearFootX, farFootX, armFlex,
        expr, roarWave, cameraShake, snort, sigh,
        fatigue: max(opts.fatigue || 0, sigh * 0.85),
        breathPhase: (f / 198) * TAU * 3,
      };
    },
  },
  ...PHASE2_SHEETS,
];
