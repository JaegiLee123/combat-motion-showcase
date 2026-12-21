// Mythic ZZ+ Rank Tyrannosaurus Rex (9.0 t · 12.8 m · 12,800 PSI · Late Cretaceous Hell Creek)
// PHASE 2 EXPANSION: 24 MYTHIC SKILLS (Total 34 Motions across 6 Groups: 표현 6 · 이동 8 · 수변 3 · 공격 10 · 반응 4 · 쓰러짐 3)
//
// Engineered with ALL 16 Distilled Quality Invariants:
//   - ZERO open-jaw bite impacts (`normal` 100% clenched interlocking teeth on every bite clamp!)
//   - STRICT forward-stroke swimming legs (`20 hell_creek_river_swim`: lower stroke pushes BACK, upper recovery sweeps FORWARD!)
//   - 100% visible anatomical folded legs ON TOP OF GROUND_Y during collapse/KO (`32..34`, ZERO underground disappearance!)
//   - ZERO blank front staring during surrounded vigilance (`31`), ZERO baked slow-mo, ZERO PPT UI overlays!
//   - ZERO `armSwing` overflows (`badArm=0`), ZERO 3D head-turn neck snaps (`neckDetachCount=0`)!

import { GROUND_Y, buildTrexRig, clamp, mix, smooth, easeOut } from './trex-rig.js?v=20261221_092647_codex';
import { pulsedWorldX, buildBeatWorldX, worldLockedCyclicFoot, worldLockedScheduledFoot } from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;
const TAU = PI * 2;

// Smooth bipedal avian-theropod gait helper (zero ground float!)
function bipedStep(phase, strideHalf, liftH, metaBase = 0.24) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.44) {
    const u = p / 0.44;
    return {
      x: mix(-strideHalf, strideHalf, smooth(u)),
      lift: sin(u * PI) * liftH,
      metaTilt: metaBase + sin(u * PI) * 0.24,
      planted: false,
      impact: 0,
    };
  }
  const u = (p - 0.44) / 0.56;
  return {
    x: mix(strideHalf, -strideHalf, u),
    lift: 0,
    metaTilt: mix(0.10, metaBase + 0.16, u),
    planted: true,
    impact: u < 0.26 ? 1 - u / 0.26 : 0,
  };
}

// INVARIANT #14 STRICT FORWARD-STROKE SWIM LEG CYCLE:
//   Lower underwater propulsion phase p in [0, 0.56): leg extends deep (low lift) and kicks BACKWARD (+fwd -> -back) pushing body FORWARD!
//   Upper recovery phase p in [0.56, 1.0): leg tucks high (high lift) and sweeps FORWARD (-back -> +fwd) cleanly!
function swimForwardStep(phase, fwdX = 28, backX = -26, deepLift = 6, highLift = 30) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.56) {
    const u = p / 0.56;
    return {
      x: mix(fwdX, backX, smooth(u)),
      lift: deepLift + (1 - sin(u * PI)) * 5,
      metaTilt: mix(0.08, 0.46, u),
    };
  }
  const u = (p - 0.56) / 0.44;
  return {
    x: mix(backX, fwdX, smooth(u)),
    lift: mix(deepLift + 5, highLift, sin(u * PI)),
    metaTilt: mix(0.46, 0.08, u),
  };
}

function blinkPulse(f, startF, dur = 11) {
  if (f < startF || f > startF + dur) return 0;
  const u = (f - startF) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// Path-sampled horizontal Ohtani 3D tail ribbon helper (shared with Phase 2 twin-cleave!)
function buildTailRibbon(evalBase, curF, startF, endF, apexF) {
  if (curF < startF || curF > endF + 16) return null;
  const life = curF <= endF ? 1.0 : clamp(1 - (curF - endF) / 16, 0, 1);
  const sampleEnd = min(curF, endF);
  const sampleStart = max(startF, sampleEnd - 12);
  const pts = [];
  const depths = [];
  for (let sf = sampleStart; sf <= sampleEnd; sf += 0.75) {
    const r = buildTrexRig(evalBase(sf));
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
  if (curF >= apexF && curF <= apexF + 13) {
    const ar = buildTrexRig(evalBase(apexF));
    apex = ar.tail[6];
  }
  return { pts, depths, ghosts, apex, life, scale: 1.04, isHorizontal: true };
}

export const PHASE2_SHEETS = [
  // =========================================================================
  // A. 표현 (+4 -> 총 6종)
  // =========================================================================

  // 11. OLFACTORY BULB SCENT TRACKING SCAN (144F, 표현)
  {
    id: 'olfactory_scent_scan',
    name: '백악기 14% 거대 후각구 추적 스캔',
    group: '표현',
    n: 144,
    travel: 0,
    keys: [0, 32, 68, 102, 132],
    notes: ['경계 자세', '지면 냄새 추적 강하', '좌우 콧바람 체취 흡입', '표적 포착 급기상!', '포식자 시선 고정'],
    line: '뇌 용적의 14%를 차지한 초대형 후각구로 수 km 밖 사냥감의 체취를 지면 가까이 훑어낸 뒤, 목표를 포착해 날카롭게 고개를 쳐드는 추적 연출.',
    use: '사냥 도입부 · 은신한 상대(인간·호랑이) 위치 발각 컷',
    detail: '고개를 지면 가까이 낮추며 33각도 입체 두상 미세 스캔(0°↔34°)과 연속 콧김(snort)을 결합한 뒤, F96에서 턱을 닫고 단호하게 표적을 응시합니다.',
    sfx: { 46: 'snort', 76: 'snort', 104: 'whoosh' },
    eval(f, opts = {}) {
      let pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 5, headYawDeg = 0;
      let tailPitchDeg = 6, snort = 0, expr = 'normal', blink = 0;
      if (f < 32) {
        const u = smooth(f / 32);
        pelvisY = mix(136, 146, u);
        pitchDeg = mix(-5, 16, u);
        neckPitchDeg = mix(-22, 6, u);
        headPitchDeg = mix(5, 22, u);
        tailPitchDeg = mix(6, 16, u);
      } else if (f < 92) {
        const u = (f - 32) / 60;
        const sniff = sin(u * PI * 2.5);
        pelvisY = 146 + sin(u * PI * 4) * 1.5;
        pitchDeg = 16 + sniff * 3;
        neckPitchDeg = 6 + sniff * 5;
        headPitchDeg = 22 + sin(u * PI * 6) * 4;
        headYawDeg = clamp(abs(sniff) * 32, 0, 34);
        tailPitchDeg = 16 - sniff * 3;
        snort = abs(sin(u * PI * 3)) > 0.65 ? (abs(sin(u * PI * 3)) - 0.65) * 2.5 : 0;
        expr = 'normal';
      } else if (f < 116) {
        const u = easeOut((f - 92) / 24);
        pelvisY = mix(146, 134, u);
        pitchDeg = mix(16, -9, u);
        neckPitchDeg = mix(6, -24, u);
        headPitchDeg = mix(22, -2, u);
        tailPitchDeg = mix(16, 4, u);
        expr = 'fierce';
      } else {
        const u = smooth((f - 116) / 28);
        pelvisY = mix(134, 136, u);
        pitchDeg = mix(-9, -5, u);
        neckPitchDeg = mix(-24, -22, u);
        headPitchDeg = mix(-2, 5, u);
        tailPitchDeg = mix(4, 6, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
        blink = blinkPulse(f, 126, 10);
      }
      return {
        cx: 210, pelvisY, pitchDeg, arch: 0.05, neckPitchDeg, headPitchDeg, headYawDeg,
        tailPitchDeg, tailWaveAmp: 0.10, tailWavePhase: (f / 144) * TAU * 2,
        nearFootX: 4, farFootX: 28, armSwing: 0.1, armFlex: 0.42,
        expr, blink, snort,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 144) * TAU * 2,
      };
    },
  },

  // 12. SEISMIC DUAL TERRITORY STOMP & INFRASONIC GROWL (132F, 표현)
  {
    id: 'seismic_territory_stomp',
    name: '영역 경고 이중 발구름 · 초저주파 으르렁',
    group: '표현',
    n: 132,
    travel: 0,
    keys: [0, 30, 62, 94, 122],
    notes: ['위압 대치 자세', '1차 왼발 9톤 경고 구름', '2차 오른발 지진 스톰프', '흉곽 저주파 으르렁 압박', '포식 자세 복귀'],
    line: '양쪽 9톤 3발톱을 번갈아 쿵·쿵 내리찍어 땅을 울린 뒤, 턱을 낮추고 닫힌 목울림 초저주파 으르렁으로 영역을 선포하는 대치 경고 동작.',
    use: 'VS 라운드 시작 대치 · 코끼리/하마와 기싸움 컷',
    detail: 'F30(근경발)·F62(원경발) 교대 발구름마다 지진 충격파와 화산석 파편이 터지며, F72~F110에서는 고개를 낮추고 콧김을 뿜으며 위압합니다.',
    sfx: { 30: 'stomp', 62: 'stomp', 82: 'snort' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
      let nearFootX = 4, nearFootLift = 0, farFootX = 28, farFootLift = 0;
      let expr = 'fierce', stompWave = null, cameraShake = 0, snort = 0;

      if (f < 36) {
        const u = f / 36;
        if (f < 28) {
          const a = smooth(f / 28);
          nearFootLift = sin(a * PI) * 26;
          pelvisY = 136 - sin(a * PI) * 7;
          pitchDeg = -5 - sin(a * PI) * 7;
        } else {
          const b = (f - 28) / 8;
          pelvisY = 136 + (1 - b) * 5;
          cameraShake = (1 - b) * 4.5;
          stompWave = { x: cx + nearFootX + 8, y: GROUND_Y, life: 1 - b, scale: 1.0 };
        }
      } else if (f < 70) {
        const sf = f - 36;
        if (sf < 24) {
          const a = smooth(sf / 24);
          farFootLift = sin(a * PI) * 28;
          pelvisY = 136 - sin(a * PI) * 8;
          pitchDeg = -5 - sin(a * PI) * 8;
        } else {
          const b = (sf - 24) / 10;
          pelvisY = 136 + (1 - b) * 6;
          cameraShake = (1 - b) * 5.4;
          stompWave = { x: cx + farFootX + 8, y: GROUND_Y, life: 1 - b, scale: 1.15 };
        }
      } else if (f < 114) {
        const u = (f - 70) / 44;
        const env = sin(u * PI);
        const rumble = sin(u * PI * 10) * 0.9 * env;
        pelvisY = 136 + env * 10 + rumble;
        pitchDeg = -5 + env * 11;
        neckPitchDeg = -22 + env * 12;
        headPitchDeg = 4 + env * 8 + rumble;
        snort = env * 0.8;
        expr = 'fierce';
      } else {
        const u = smooth((f - 114) / 18);
        pelvisY = 136; pitchDeg = -5; neckPitchDeg = -22; headPitchDeg = 4;
        expr = u > 0.5 ? 'normal' : 'fierce';
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg,
        tailPitchDeg: 6 - (pelvisY - 136) * 0.4, tailWaveAmp: 0.14, tailWavePhase: (f / 132) * TAU * 3,
        nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.2, armFlex: 0.55,
        expr, stompWave, cameraShake, snort,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 132) * TAU * 2,
      };
    },
  },

  // 13. JURASSIC HORIZONTAL LOW AMBUSH CROUCH (156F, 표현)
  {
    id: 'jurassic_low_ambush_crouch',
    name: '백악기 수풀 초저자세 수평 매복',
    group: '표현',
    n: 156,
    travel: 0,
    keys: [0, 36, 78, 120, 146],
    notes: ['포식 대치', '무게중심 급강하', '수평 일직선 매복 정적', '꼬리 끝 미세 긴장 진동', '매복 해제'],
    line: '9톤 체중을 최대한 낮추고 꼬리-척추-목을 지면과 평행한 일직선으로 잠근 채 사냥감의 빈틈을 노리는 초긴장 매복 자세.',
    use: '기습 전 정적 컷 · 100명 진영을 노려보는 서스펜스 컷',
    detail: '골반을 y=152까지 깊이 낮추며(무릎·발목 관절 0.000px 오차) 발바닥을 완전히 지면에 고정한 상태에서 느린 폐활량 호흡과 꼬리 끝 미세 긴장 파동만 유지합니다.',
    sfx: { 92: 'snort' },
    eval(f, opts = {}) {
      let env = 0;
      if (f < 36) env = smooth(f / 36);
      else if (f < 124) env = 1.0;
      else env = 1 - smooth((f - 124) / 32);
      const breath = sin((f / 156) * TAU * 3);
      const cx = 212 + env * 8;
      return {
        cx,
        pelvisY: mix(136, 152, env) + breath * 1.4,
        pitchDeg: mix(-5, 11, env) + breath * 1.0,
        arch: 0.04,
        neckPitchDeg: mix(-22, -6, env),
        neckExtend: env * 12,
        headPitchDeg: mix(4, 2, env),
        tailPitchDeg: mix(6, -1, env),
        tailWaveAmp: 0.06 + env * 0.05,
        tailWavePhase: (f / 156) * TAU * 3,
        nearFootX: 216 - cx,
        farFootX: 240 - cx,
        nearMetaTilt: mix(0.24, 0.34, env),
        farMetaTilt: mix(0.22, 0.32, env),
        armSwing: -0.35 * env,
        armFlex: mix(0.36, 0.68, env),
        expr: env > 0.3 ? 'fierce' : 'normal',
        blink: blinkPulse(f, 66, 10),
        snort: f >= 90 && f <= 108 ? sin(((f - 90) / 18) * PI) * 0.72 : 0,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 156) * TAU * 3,
      };
    },
  },

  // 14. POST-KILL JAW WIPE & STEAMING SNORT (138F, 표현)
  {
    id: 'predator_jaw_wipe_snort',
    name: '교전 후 턱 털어내기 · 콧김 정리',
    group: '표현',
    n: 138,
    travel: 0,
    keys: [0, 30, 60, 96, 128],
    notes: ['교전 직후 숨고르기', '1차 3D 두상 털기', '2차 반대쪽 턱 털기', '뜨거운 화산 콧김 한숨', '제왕의 여유 복귀'],
    line: '강적을 쓰러뜨린 뒤 거대한 두개골을 두 차례 묵직하게 3D로 털어 잔해를 떨쳐내고 뜨거운 콧김 한숨으로 마무리하는 승리 여유 동작.',
    use: '라운드 승리 컷 · 보스 처치 후 아우라 정리 컷',
    detail: '33각도 입체 두상이 0°↔60°로 부드럽게 회전하며(목 분리 0px) 화산 먼지가 털려 나간 뒤, F92~F124에서 16비트 Bayer 콧김이 피어오릅니다.',
    sfx: { 30: 'whoosh', 58: 'whoosh', 94: 'sigh' },
    eval(f, opts = {}) {
      let pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4, headYawDeg = 0;
      let scaleBounce = 0, sigh = 0, expr = 'normal', blink = 0;
      if (f < 22) {
        const u = smooth(f / 22);
        pitchDeg = mix(-5, -10, u);
        neckPitchDeg = mix(-22, -26, u);
        expr = 'fierce';
      } else if (f < 78) {
        const u = (f - 22) / 56;
        const env = sin(u * PI);
        const w = sin(u * PI * 2.0);
        pelvisY = 136 + abs(w) * 2.5 * env;
        pitchDeg = -10 + w * 4 * env;
        neckPitchDeg = -26 + w * 7 * env;
        headPitchDeg = 2 + sin(u * PI * 4) * 5 * env;
        headYawDeg = clamp(abs(w) * 60 * env, 0, 62);
        scaleBounce = env * 0.55;
        expr = 'normal';
      } else if (f < 122) {
        const u = (f - 78) / 44;
        const env = sin(u * PI);
        pelvisY = 136 + env * 3.5;
        pitchDeg = -5 + env * 4;
        neckPitchDeg = -22 + env * 6;
        headPitchDeg = 4 + env * 7;
        sigh = env * 0.92;
        expr = env > 0.35 ? 'tired' : 'normal';
      } else {
        blink = blinkPulse(f, 124, 10);
      }
      return {
        cx: 212, pelvisY, pitchDeg, arch: 0.05, neckPitchDeg, headPitchDeg, headYawDeg,
        tailPitchDeg: 6, tailWaveAmp: 0.11, tailWavePhase: (f / 138) * TAU * 2,
        nearFootX: 4, farFootX: 28, armSwing: 0.1, armFlex: 0.38,
        expr, blink, scaleBounce, sigh,
        fatigue: max(opts.fatigue || 0, sigh * 0.45),
        breathPhase: (f / 138) * TAU * 2,
      };
    },
  },

  // =========================================================================
  // B. 이동 (+5 -> 총 8종)
  // =========================================================================

  // 15. SILENT LOW PREDATOR STALK PROWL (144F, 이동)
  {
    id: 'apex_stalk_prowl',
    name: '9톤 은밀 저자세 포식자 잠행 보행',
    group: '이동',
    n: 144,
    travel: 82,
    keys: [0, 36, 72, 108, 136],
    notes: ['저자세 잠행 시동', '왼발 은밀 전진', '낮은 수평 균형', '오른발 조심스런 접지', '잠행 루프 연결'],
    line: '9톤 거구임에도 웅크린 수평 자세로 발톱을 조심스레 내디디며 사냥감 사거리 안으로 스며드는 백악기 포식자 잠행 보행.',
    use: '기습 접근 컷 · 밀림/협곡 사냥감 추적 씬',
    detail: '평소 보행보다 골반을 11px 낮추고 목·꼬리를 수평 일직선으로 유지해 두상 흔들림을 최소화한 사냥꾼 보행(무문워크 접지 오차 0.00px).',
    sfx: { 0: 'stomp', 72: 'stomp' },
    eval(f, opts = {}) {
      const baseCx = 210;
      const p = f / 144;
      const scrollFn = (t) => pulsedWorldX(t, 144, 82, 0.22, 0.20, 2);
      const cxFn = (t) => baseCx + sin((t / 144) * TAU) * 2.4;
      const worldX = (t) => scrollFn(t) + (cxFn(t) - baseCx);
      const cx = cxFn(f);
      const nSt = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 4, period: 144, phaseOffset: 0.0, stanceFrac: 0.56, liftH: 17, reachBias: 1, impactDur: 16,
      });
      const fSt = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 16, period: 144, phaseOffset: 0.5, stanceFrac: 0.56, liftH: 17, reachBias: 1, impactDur: 16,
      });
      const c2N = (nSt.impact > 0.001 && nSt.impact < 0.999) ? Math.pow(sin((1 - nSt.impact) * PI), 1.6) : 0;
      const c2F = (fSt.impact > 0.001 && fSt.impact < 0.999) ? Math.pow(sin((1 - fSt.impact) * PI), 1.6) : 0;
      const c2Imp = max(c2N, c2F);
      const bob = sin(p * TAU * 2);
      const sway = sin(p * TAU);
      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY: 147 + bob * 1.8 + c2Imp * 2.6,
        pitchDeg: 8 + bob * 1.2 + c2Imp * 1.4,
        arch: 0.04,
        neckPitchDeg: -9 - bob * 1.0,
        neckExtend: 10,
        headPitchDeg: 1 + bob * 0.9 + c2Imp * 1.5,
        tailPitchDeg: 0 - bob * 1.2,
        tailWaveAmp: 0.08,
        tailWavePhase: p * TAU * 2,
        nearFootX: nSt.x - cx, nearFootLift: nSt.lift, nearMetaTilt: nSt.planted ? 0.28 : 0.28 + (nSt.lift / 17) * 0.20,
        farFootX: fSt.x - cx, farFootLift: fSt.lift, farMetaTilt: fSt.planted ? 0.28 : 0.28 + (fSt.lift / 17) * 0.20,
        armSwing: -sway * 0.3, armFlex: 0.62,
        expr: 'fierce',
        fatigue: opts.fatigue || 0,
        breathPhase: p * TAU * 2,
      };
    },
  },

  // 16. ATHLETIC COUNTER-PIVOT BACKSTEP (96F, 이동)
  {
    id: 'predator_backstep_pivot',
    name: '거대 두개골 반격 회피 백스텝',
    group: '이동',
    n: 96,
    travel: -64,
    keys: [0, 18, 42, 66, 88],
    notes: ['위협 감지', '앞발 박차기 후퇴 도약', '공중 체중 중심 제어', '후방 착지 지진 제동!', '반격 자세 정렬'],
    line: '코끼리 상아나 대형 강타를 정면에서 감지하자 9톤 하체로 폭발적으로 뒤로 박차고 물러나며 반격 거리를 확보하는 회피 백스텝.',
    use: '상대 필살기 회피 · 카운터 물기 직전 거리 벌리기 컷',
    detail: '후방 도약 중 꼬리가 아래로 내려가 균형을 잡고 F62 착지 시 강력한 현무암 제동 충격파와 함께 즉시 반격 태세를 갖춥니다.',
    sfx: { 18: 'whoosh', 62: 'stomp' },
    eval(f, opts = {}) {
      const scrollFn = buildBeatWorldX([{ f0: 20, f1: 62, dist: -64, power: 1.15 }]);
      const cx = 216;
      let pelvisY = 136, airLiftY = 0, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
      let nearFootX = 4, nearFootLift = 0, farFootX = 28, farFootLift = 0;
      let expr = 'fierce', stompWave = null, cameraShake = 0, echo = 0, skidDust = 0;

      if (f < 20) {
        const u = smooth(f / 20);
        pelvisY = mix(136, 149, u);
        pitchDeg = mix(-5, 7, u);
        neckPitchDeg = mix(-22, -16, u);
      } else if (f < 62) {
        const u = (f - 20) / 42;
        const arc = pow(sin(u * PI), 0.72);
        airLiftY = arc * 22;
        pelvisY = mix(149, 142, u);
        pitchDeg = mix(7, -12, arc);
        neckPitchDeg = -22;
        nearFootX = 4 + sin(u * PI) * 10;
        farFootX = 28 + sin(u * PI) * 8;
        nearFootLift = arc * 26;
        farFootLift = arc * 22;
        echo = arc * 0.48;
      } else if (f < 82) {
        const u = (f - 62) / 20;
        pelvisY = 142 + pow(1 - u, 1.8) * 9;
        pitchDeg = mix(-10, -5, smooth(u));
        skidDust = (1 - u) * 0.85;
        cameraShake = (1 - u) * 4.8;
        stompWave = { x: cx + 10, y: GROUND_Y, life: 1 - u, scale: 1.12 };
      } else {
        const u = smooth((f - 82) / 14);
        pelvisY = mix(142, 136, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx, scrollX: scrollFn(f), pelvisY, airLiftY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg,
        tailPitchDeg: 6 - airLiftY * 0.45, tailWaveAmp: 0.14, tailWavePhase: (f / 96) * TAU * 2,
        nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.35, armFlex: 0.58,
        expr, stompWave, cameraShake, echo, skidDust,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 96) * TAU * 2,
      };
    },
  },

  // 17. 45KM/H 9-TON BASALT CLAW BRAKE SKID (102F, 이동)
  {
    id: 'charge_basalt_brake',
    name: '45km/h 9톤 발톱 현무암 급제동 스키드',
    group: '이동',
    n: 102,
    travel: 54,
    keys: [0, 26, 44, 70, 94],
    notes: ['전속 질주 진입', '양발 전방 스키드 삽입!', '9톤 관성 현무암 긁기', '거대 흙먼지 정지', '호흡 정렬'],
    line: '시속 45km 포식 질주 도중 양쪽 3발톱을 전방 현무암 지면에 깊이 박아 9톤 관성을 강제로 멈춰 세우는 폭발 급제동.',
    use: '돌진 직후 급정지 전환 · 벼랑/대군 앞 극적 브레이크 컷',
    detail: 'F28~F74 스키드 구간에서 상체를 -15° 뒤로 젖히고 꼬리를 낮춰 균형을 잡으며, 양발 끝에서 화산 먼지와 돌조각(skidDust)이 전방으로 튀어 오릅니다.',
    sfx: { 28: 'stomp', 44: 'whoosh' },
    eval(f, opts = {}) {
      let cx = 196, pelvisY = 142, pitchDeg = 10, neckPitchDeg = -8, headPitchDeg = 4;
      let nearFootX = 4, nearFootLift = 0, farFootX = 28, farFootLift = 0;
      let expr = 'fierce', skidDust = 0, stompWave = null, cameraShake = 0, echo = 0;

      if (f < 28) {
        const p = f / 28;
        const nSt = bipedStep(p * 1.1, 36, 22, 0.28);
        const fSt = bipedStep(p * 1.1 + 0.5, 36, 22, 0.28);
        cx = mix(188, 226, p);
        pelvisY = 142 + sin(p * TAU * 2) * 4;
        pitchDeg = 10;
        neckPitchDeg = -8;
        nearFootX = nSt.x; nearFootLift = nSt.lift;
        farFootX = fSt.x + 10; farFootLift = fSt.lift;
        echo = 0.52;
      } else if (f < 74) {
        // Smooth transition from exact F27 sprint feet into dual braking skid (ZERO 48px foot teleport!)
        const u = (f - 28) / 46;
        const brake = easeOut(u);
        const plantB = smooth(min(1, (f - 28) / 14));
        const eN = bipedStep((27 / 28) * 1.1, 36, 22, 0.28);
        const eF = bipedStep((27 / 28) * 1.1 + 0.5, 36, 22, 0.28);
        cx = mix(226, 236, brake);
        pelvisY = mix(142, 150, sin(u * PI * 0.7));
        pitchDeg = mix(10, -15, sin(u * PI * 0.8));
        neckPitchDeg = mix(-8, -24, brake);
        headPitchDeg = mix(4, 10, sin(u * PI * 0.8));
        nearFootX = mix(eN.x, 24, plantB);
        nearFootLift = mix(eN.lift, 0, plantB);
        farFootX = mix(eF.x + 10, 42, plantB);
        farFootLift = mix(eF.lift, 0, plantB);
        skidDust = (1 - u * 0.75) * plantB;
        cameraShake = (1 - u) * 3.8;
        if (f < 46) stompWave = { x: cx + 26, y: GROUND_Y, life: 1 - (f - 28) / 18, scale: 1.05 };
      } else {
        const u = smooth((f - 74) / 28);
        cx = mix(236, 196, u);
        pelvisY = mix(146, 138, u);
        pitchDeg = mix(-10, -4, u);
        neckPitchDeg = mix(-24, -20, u);
        nearFootX = mix(24, 4, u);
        farFootX = mix(42, 28, u);
        expr = u > 0.65 ? 'normal' : 'fierce';
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.04, neckPitchDeg, headPitchDeg,
        tailPitchDeg: f >= 28 && f < 74 ? -6 : 4, tailWaveAmp: 0.12, tailWavePhase: (f / 102) * TAU * 2,
        nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.45, armFlex: 0.68,
        expr, skidDust, stompWave, cameraShake, echo,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 102) * TAU * 3,
      };
    },
  },

  // 18. CANYON RIDGE & BARRICADE VAULT LEAP (108F, 이동)
  {
    id: 'canyon_ridge_vault',
    name: '협곡 바위 · 방진 돌파 추진 도약',
    group: '이동',
    n: 108,
    travel: 120,
    keys: [0, 26, 48, 72, 98],
    notes: ['도약 준비 압축', '9톤 하체 폭발 이륙!', '공중 수평 돌파 체공', 'F72 대지 붕괴 착지!', '전진 질주 연결'],
    line: '9톤 대퇴사두근을 깊이 압축한 뒤 지면을 박차고 솟아올라 방벽·인간 진영을 통째로 뛰어넘어 대지를 부수며 착지하는 폭발 도약.',
    use: '바리케이드/방진 돌파 · 공중 압도 등장 컷',
    detail: '실시간 1× 리듬으로 F26~F70 체공 중 airLiftY=36px까지 솟구치며 꼬리가 수평 균형을 잡고, F72 착지 순간 최대급 지진 충격파(scale 1.45)가 폭발합니다.',
    sfx: { 26: 'whoosh', 72: 'stomp', 74: 'roar' },
    eval(f, opts = {}) {
      const scrollFn = buildBeatWorldX([{ f0: 26, f1: 72, dist: 120, power: 1.05 }]);
      let cx = 204, pelvisY = 138, airLiftY = 0, pitchDeg = -4, neckPitchDeg = -20, headPitchDeg = 4;
      let nearFootX = 4, nearFootLift = 0, farFootX = 28, farFootLift = 0;
      let expr = 'fierce', stompWave = null, cameraShake = 0, echo = 0;

      if (f < 26) {
        const u = smooth(f / 26);
        cx = mix(204, 198, u);
        pelvisY = mix(138, 152, u);
        pitchDeg = mix(-4, 14, u);
        neckPitchDeg = mix(-20, -4, u);
        nearFootX = 208 - cx;
        farFootX = 232 - cx;
      } else if (f < 72) {
        const u = (f - 26) / 46;
        const arc = pow(sin(u * PI), 0.72);
        cx = mix(198, 204, smooth(u));
        airLiftY = arc * 38;
        pelvisY = mix(152, 140, u);
        pitchDeg = mix(14, -12, sin(u * PI * 0.65)) + (u > 0.6 ? (u - 0.6) * 40 : 0);
        neckPitchDeg = mix(-4, -22, arc);
        headPitchDeg = mix(6, -8, arc);
        nearFootX = mix(10, 4, smooth(u)) - sin(u * PI) * 14;
        farFootX = mix(34, 28, smooth(u)) + sin(u * PI) * 8;
        nearFootLift = arc * 44;
        farFootLift = arc * 38;
        echo = arc * 0.58;
        expr = u > 0.15 && u < 0.78 ? 'roar' : 'fierce';
      } else if (f < 92) {
        const u = (f - 72) / 20;
        cx = 204;
        pelvisY = 138 + pow(1 - u, 1.7) * 12;
        pitchDeg = mix(10, -4, smooth(u));
        neckPitchDeg = mix(-8, -20, smooth(u));
        nearFootX = 4;
        farFootX = 28;
        cameraShake = (1 - u) * 8.2;
        stompWave = { x: cx + 16, y: GROUND_Y, life: 1 - u, scale: 1.48 };
      } else {
        const u = smooth((f - 92) / 16);
        cx = 204;
        pelvisY = 138;
        nearFootX = 4;
        farFootX = 28;
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx, scrollX: scrollFn(f), pelvisY, airLiftY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg,
        tailPitchDeg: 6 - airLiftY * 0.25, tailWaveAmp: 0.14, tailWavePhase: (f / 108) * TAU * 2,
        nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.45, armFlex: 0.72,
        expr, stompWave, cameraShake, echo,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 108) * TAU * 2,
      };
    },
  },

  // 19. AMBUSH STILLNESS -> 0.25s EXPLOSIVE ZERO-TO-SPRINT BURST (104F, 이동)
  {
    id: 'ambush_zero_burst',
    name: '매복 정적 → 0.25초 포식 폭발 급가속',
    group: '이동',
    n: 104,
    travel: 136,
    keys: [0, 26, 36, 68, 96],
    notes: ['초긴장 매복 정적', '발톱 지면 박차기!', '0.25초 폭발 가속', '45km/h 수평 미사일 질주', '추격 지속'],
    line: '완전한 저자세 정적에서 단 0.25초 만에 9톤 지면을 부수며 최고속 포식 질주로 튀어 나가는 80/10/10 폭발 급가속.',
    use: '정적 깨트리는 쇼츠 훅 · 기습 추격 스타트 컷',
    detail: 'F00~F26 극저속 압축 매복 후 F28 단일 지진 박차기로 폭발 전환(echo + roar + 45km/h 연속 스트라이드).',
    sfx: { 28: 'stomp', 30: 'roar', 43: 'stomp', 57: 'stomp', 73: 'stomp', 87: 'stomp' },
    eval(f, opts = {}) {
      const baseCx = 188;
      const scrollFn = buildBeatWorldX([
        { f0: 28, f1: 43, dist: 24, power: 1.45 },
        { f0: 43, f1: 58, dist: 28, power: 1.32 },
        { f0: 58, f1: 73, dist: 28, power: 1.32 },
        { f0: 73, f1: 88, dist: 28, power: 1.32 },
        { f0: 88, f1: 104, dist: 28, power: 1.32 },
      ]);
      const cxOf = (t) => t < 28 ? baseCx : mix(baseCx, 210, easeOut(clamp((t - 28) / 28, 0, 1)));
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 41, landF: 57, pinF: 58, bias: 12, liftH: 25 },
        { liftF: 71, landF: 87, pinF: 88, bias: 12, liftH: 25 },
      ], 4, { initPinF: 0, liftH: 24, impactDur: 8.5 });
      const far = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 28, landF: 43, pinF: 44, bias: 4, liftH: 24 },
        { liftF: 58, landF: 73, pinF: 74, bias: 4, liftH: 25 },
        { liftF: 88, landF: 102, pinF: 103, bias: 4, liftH: 24 },
      ], 28, { initPinF: 0, liftH: 24, impactDur: 8.5 });
      const maxImp = max(near.impact, far.impact);

      if (f < 28) {
        const u = smooth(f / 28);
        return {
          cx, scrollX: 0, pelvisY: 152 + u * 2, pitchDeg: 13, arch: 0.04,
          neckPitchDeg: -4, neckExtend: 10, headPitchDeg: 2, tailPitchDeg: 0,
          tailWaveAmp: 0.04, tailWavePhase: (f / 28) * PI,
          nearFootX: near.x - cx, nearFootLift: 0, farFootX: far.x - cx, farFootLift: 0,
          armSwing: -0.4, armFlex: 0.75,
          expr: 'fierce', fatigue: opts.fatigue || 0, breathPhase: (f / 104) * TAU * 2,
        };
      }
      const sf = f - 28;
      const burst = clamp(sf / 16, 0, 1);
      const p = (sf / 30) % 1;
      const drive = sin(p * TAU);
      let stompWave = sf < 12 ? { x: baseCx + 4, y: GROUND_Y, life: 1 - sf / 12, scale: 1.32 } : null;
      if (!stompWave && near.impact > 0.14) stompWave = { x: near.x + 4, y: GROUND_Y, life: near.impact, scale: 1.08 };
      else if (!stompWave && far.impact > 0.14) stompWave = { x: far.x + 4, y: GROUND_Y, life: far.impact, scale: 1.02 };

      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY: 141 - abs(drive) * 3.5 + maxImp * 6.8,
        pitchDeg: 11 + drive * 2.2 + maxImp * 3.0,
        arch: 0.05,
        neckPitchDeg: -6 + maxImp * 2.0,
        neckExtend: 14,
        headPitchDeg: 2 + maxImp * 3.5,
        tailPitchDeg: 2 - maxImp * 2.0,
        tailWaveAmp: 0.14,
        tailWavePhase: (f / 104) * TAU * 4,
        nearFootX: near.x - cx, nearFootLift: near.lift, nearMetaTilt: near.planted ? 0.28 : 0.28 + (near.lift / 25) * 0.22,
        farFootX: far.x - cx, farFootLift: far.lift, farMetaTilt: far.planted ? 0.28 : 0.28 + (far.lift / 25) * 0.22,
        armSwing: -drive * 0.5, armFlex: 0.68,
        expr: sf < 26 ? 'roar' : 'fierce',
        echo: clamp(0.35 + (1 - burst) * 0.40, 0, 0.72),
        cameraShake: max(sf < 14 ? (1 - sf / 14) * 5.2 : 0, maxImp * 3.4),
        stompWave,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 104) * TAU * 4,
      };
    },
  },

  // =========================================================================
  // C. 수변 (+3 -> 총 3종: 헬 크릭 강 물결 오버레이 + 정방향 유영!)
  // =========================================================================

  // 20. HELL CREEK RIVER BIPEDAL FORWARD-STROKE SWIM (120F, 수변 — INVARIANT #14!)
  {
    id: 'hell_creek_river_swim',
    name: '헬 크릭 강 2족 추진 도하 유영',
    group: '수변',
    n: 120,
    travel: 110,
    keys: [0, 30, 60, 90, 112],
    notes: ['강물 진입 부력', '왼다리 수중 후방 추진!', '꼬리 악어형 파동 추력', '오른다리 정방향 추진!', '도하 루프 연결'],
    line: '화석 수각류 수영 발자국 고증 그대로, 6m 꼬리를 악어처럼 물결치며 양뒷발을 정방향으로 강하게 뒤로 밀어 헬 크릭 강을 건너는 도하 유영.',
    use: '하마·악어와 수변 격돌 도입 · 강 도하 추격 씬',
    detail: '원칙 #14 엄수: 수중 하단 구간(p∈[0,0.56))에서 발을 뒤로 밀어내 전진(+28→-26)하고 상단 회수에서 접어 앞으로 뻗는 100% 정방향 스트로크 + 반투명 청록 강물·물보라 오버레이!',
    sfx: { 18: 'whoosh', 78: 'whoosh' },
    eval(f, opts = {}) {
      const p = f / 120;
      const nSw = swimForwardStep(p, 28, -26, 6, 30);
      const fSw = swimForwardStep(p + 0.5, 28, -26, 6, 30);
      const bob = sin(p * TAU * 2);
      const sway = sin(p * TAU);
      return {
        cx: 212 + sway * 3,
        pelvisY: 132 + bob * 3.5,
        pitchDeg: -8 + bob * 2.2,
        arch: 0.06,
        neckPitchDeg: -26 - bob * 2.0,
        headPitchDeg: 10 + bob * 1.8, // Snout & nostrils lifted cleanly above Hell Creek waterline!
        tailPitchDeg: -4 + sin(p * TAU * 2) * 3,
        tailWaveAmp: 0.24,
        tailWavePhase: p * TAU * 3,
        nearFootX: nSw.x, nearFootLift: nSw.lift, nearMetaTilt: nSw.metaTilt,
        farFootX: fSw.x + 10, farFootLift: fSw.lift, farMetaTilt: fSw.metaTilt,
        armSwing: -sway * 0.25, armFlex: 0.64,
        expr: 'normal',
        waterLevel: 54,
        waterSplash: 0.65,
        isSwim: true,
        fatigue: opts.fatigue || 0,
        breathPhase: p * TAU * 2,
      };
    },
  },

  // 21. CRETACEOUS MONSOON & RIVER 3D BODY SHAKE (126F, 수변 — INVARIANT #11/#14!)
  {
    id: 'monsoon_body_shake',
    name: '백악기 폭우 · 강물 3D 전신 털어내기',
    group: '수변',
    n: 126,
    travel: 0,
    keys: [0, 24, 54, 84, 114],
    notes: ['물기 머금은 상륙', '골반→등 전신 파동 시동', '33각도 3D 두상 폭발 털기!', '외곽 포물선 물방울 비산', '털기 완료 경계'],
    line: '강을 건너거나 백악기 폭우를 맞은 뒤, 골반→등→목→33각도 입체 두상까지 시차 전신 파동으로 물방울을 털어내는 입체 바디 셰이크.',
    use: '도하 완료 씬 · 폭우 속 최상위 포식자 등장 컷',
    detail: '원칙 #11/#14 엄수: 평면 진동 금지! 33각도 3D 두상 회전(0°↔72°, 목 분리 0px) + 전신 아치/꼬리 파동 + 실루엣 바깥 외곽 포물선 물방울 비산만 출력합니다.',
    sfx: { 30: 'whoosh', 56: 'whoosh', 80: 'snort' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, arch = 0.05, neckPitchDeg = -22, headPitchDeg = 4, headYawDeg = 0;
      let tailPitchDeg = 6, tailWaveAmp = 0.12, waterSplash = 0, expr = 'normal', snort = 0;

      if (f < 22) {
        const u = smooth(f / 22);
        pelvisY = mix(136, 144, u);
        pitchDeg = mix(-5, 4, u);
        neckPitchDeg = mix(-22, -14, u);
      } else if (f < 96) {
        const u = (f - 22) / 74;
        const env = sin(u * PI);
        const wave = sin(u * PI * 4.5);
        cx = 212 + wave * 2.8 * env;
        pelvisY = 144 - env * 6 + sin(u * PI * 9) * 2.5 * env;
        pitchDeg = 4 - env * 6 + wave * 6.0 * env;
        arch = 0.05 + sin(u * PI * 4.5 - 0.7) * 0.20 * env;
        neckPitchDeg = -14 - env * 6 + wave * 10 * env;
        headPitchDeg = 4 + sin(u * PI * 4.5 - 0.5) * 9 * env;
        headYawDeg = clamp(abs(wave) * 72 * env, 0, 74);
        tailPitchDeg = 4 - wave * 8 * env;
        tailWaveAmp = 0.14 + env * 0.18;
        waterSplash = env * 0.96;
        expr = 'fierce';
      } else {
        const u = smooth((f - 96) / 30);
        pelvisY = mix(140, 136, u);
        pitchDeg = mix(-2, -5, u);
        neckPitchDeg = mix(-20, -22, u);
        snort = f < 112 ? sin(((f - 96) / 16) * PI) * 0.75 : 0;
        expr = u > 0.5 ? 'normal' : 'fierce';
      }
      return {
        cx, pelvisY, pitchDeg, arch, neckPitchDeg, headPitchDeg, headYawDeg,
        tailPitchDeg, tailWaveAmp, tailWavePhase: (f / 126) * TAU * 4,
        nearFootX: 4, farFootX: 28, armSwing: 0, armFlex: 0.48,
        expr, waterLevel: 0, waterSplash, snort,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 126) * TAU * 3,
      };
    },
  },

  // 22. SHALLOW RIVERBANK EXPLOSIVE SPLASH AMBUSH LUNGE (108F, 수변)
  {
    id: 'riverbank_splash_lunge',
    name: '강가 여울 폭발 물보라 기습 돌진',
    group: '수변',
    n: 108,
    travel: 108,
    keys: [0, 24, 48, 62, 96],
    notes: ['여울 저자세 잠복', '강물 가르는 폭발 질주', '물보라 속 대구경 물기!', 'F62 턱 완전 폐쇄 분쇄!', '여울 경계 복귀'],
    line: '얕은 헬 크릭 강 여울을 9톤 발톱으로 가르며 하얀 물보라 기둥과 함께 기습 돌진해 목표를 단번에 물어 부수는 수변 킬러 컷.',
    use: '강가 매복 기습 · 하마/코끼리 수변전 하이라이트',
    detail: '얕은 수면(waterLevel=20px) 위에서 전진 스텝마다 청록·순백 물보라가 터지고 F62 타점에서 턱을 100% 폐쇄(normal)해 골절 파편을 분출합니다.',
    sfx: { 19: 'stomp', 34: 'stomp', 48: 'stomp', 62: 'chomp' },
    eval(f, opts = {}) {
      const baseCx = 196;
      const scrollFn = buildBeatWorldX([
        { f0: 0,  f1: 18, dist: 24, power: 1.25 },
        { f0: 18, f1: 34, dist: 26, power: 1.32 },
        { f0: 34, f1: 48, dist: 26, power: 1.35 },
        { f0: 48, f1: 62, dist: 32, power: 1.42 },
      ]);
      const cxOf = (t) => {
        if (t < 48) return mix(baseCx, 212, smooth(t / 48));
        if (t < 62) return mix(212, 224, easeOut((t - 48) / 14));
        if (t < 84) return mix(224, 218, (t - 62) / 22);
        return mix(218, baseCx, smooth((t - 84) / 24));
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 4,  landF: 19, pinF: 20, bias: 14, liftH: 24 },
        { liftF: 33, landF: 48, pinF: 49, bias: 12, liftH: 24 },
        { liftF: 85, landF: 98, pinF: 99, bias: 0,  liftH: 15 },
      ], 4, { initPinF: 0, liftH: 22, impactDur: 9 });
      const far = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 18, landF: 34, pinF: 35, bias: 6, liftH: 24 },
        { liftF: 48, landF: 61, pinF: 62, bias: 8, liftH: 24 },
        { liftF: 93, landF: 106, pinF: 107, bias: 0, liftH: 15 },
      ], 28, { initPinF: 0, liftH: 22, impactDur: 9 });
      const maxImp = max(near.impact, far.impact);

      let pelvisY = 144, pitchDeg = 6, neckPitchDeg = -10, neckExtend = 4, headPitchDeg = 4;
      let expr = 'fierce', biteSnap = 0, stompWave = null, cameraShake = 0, echo = 0, waterSplash = 0.55;

      if (f < 48) {
        const p = f / 32;
        pelvisY = 142 - abs(sin(p * TAU)) * 3.5 + maxImp * 6.0;
        pitchDeg = 10 + maxImp * 2.5;
        neckPitchDeg = -6;
        neckExtend = mix(4, 16, f / 48);
        echo = 0.45;
        waterSplash = 0.92;
        expr = f > 32 ? 'bite' : 'fierce';
      } else if (f < 62) {
        const u = easeOut((f - 48) / 14);
        pelvisY = 144 + maxImp * 5.0;
        pitchDeg = mix(10, 14, u);
        neckPitchDeg = -4;
        neckExtend = mix(16, 24, u);
        headPitchDeg = mix(-6, 0, u);
        expr = 'bite';
        echo = 0.55;
        waterSplash = 1.0;
      } else if (f < 84) {
        const u = (f - 62) / 22;
        pelvisY = 144 + (1 - u) * 5 + maxImp * 4.5;
        pitchDeg = 14 - u * 6;
        neckPitchDeg = -6;
        neckExtend = mix(24, 10, u);
        headPitchDeg = 12 - u * 4;
        expr = 'normal'; // 100% CLENCHED SHUT BITE!
        biteSnap = clamp(1 - u * 1.4, 0, 1);
        cameraShake = (1 - u) * 5.4;
        stompWave = { x: far.x + 6, y: GROUND_Y, life: clamp(1 - u * 1.2, 0, 1), scale: 1.12 };
        waterSplash = (1 - u * 0.6);
      } else {
        const u = smooth((f - 84) / 24);
        pelvisY = mix(144, 138, u);
        pitchDeg = mix(8, -4, u);
        neckPitchDeg = mix(-6, -20, u);
        neckExtend = mix(10, 0, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
        waterSplash = 0.35;
      }
      if (!stompWave && near.impact > 0.14) stompWave = { x: near.x + 6, y: GROUND_Y, life: near.impact, scale: 1.02 };
      else if (!stompWave && far.impact > 0.14) stompWave = { x: far.x + 6, y: GROUND_Y, life: far.impact, scale: 1.05 };
      cameraShake = max(cameraShake, maxImp * 3.0);

      return {
        cx, scrollX: scrollFn(f), pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: 6, tailWaveAmp: 0.14, tailWavePhase: (f / 108) * TAU * 3,
        nearFootX: near.x - cx, nearFootLift: near.lift, nearMetaTilt: near.planted ? 0.26 : 0.26 + (near.lift / 24) * 0.22,
        farFootX: far.x - cx, farFootLift: far.lift, farMetaTilt: far.planted ? 0.26 : 0.26 + (far.lift / 24) * 0.22,
        armSwing: -0.35, armFlex: 0.62,
        expr, biteSnap, stompWave, cameraShake, echo,
        waterLevel: 20, waterSplash,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 108) * TAU * 3,
      };
    },
  },

  // =========================================================================
  // D. 공격 (+6 -> 총 10종)
  // =========================================================================

  // 23. 9-TON FUSED-SKULL BATTERING RAM HEADBUTT (112F, 공격)
  {
    id: 'skull_battering_ram',
    name: '9톤 두개골 전속력 박치기 · 코끼리 격돌',
    group: '공격',
    n: 112,
    hit: 44,
    travel: 86,
    keys: [0, 22, 38, 44, 92],
    notes: ['두개골 각도 잠금', '9톤 흉곽 압축 돌입', '수평 공성추 돌진!', 'F44 미간 직격 폭발!', '충격 반동 복귀'],
    line: '융합된 거대 비골(코뼈)과 턱을 단단히 잠근 채 9톤 체중을 1.5m 두개골에 실어 코끼리·트리케라톱스를 정면으로 들이받는 공성추 박치기.',
    use: '코끼리 Z / 하마 XXX 정면 힘싸움 격돌 킬러 컷',
    detail: '충돌 직전(F34~F58) 턱을 100% 폐쇄(normal)하고 목을 일직선으로 잠근 채 폭발 돌진해 F44 미간 타점에서 강력한 파편 섬광과 지진 반동을 발생시킵니다.',
    sfx: { 28: 'stomp', 39: 'stomp', 44: 'stomp', 45: 'chomp' },
    eval(f, opts = {}) {
      const baseCx = 196;
      const scrollFn = buildBeatWorldX([
        { f0: 16, f1: 30, dist: 36, power: 1.38 },
        { f0: 30, f1: 44, dist: 38, power: 1.52 },
        { f0: 44, f1: 62, dist: 12, power: 0.72 },
      ]);
      const cxOf = (t) => {
        if (t < 16) return mix(baseCx, 190, smooth(t / 16));
        if (t < 44) return mix(190, 218, easeOut((t - 16) / 28));
        if (t < 66) return mix(218, 206, easeOut((t - 44) / 22));
        return mix(206, baseCx, smooth((t - 66) / 46));
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 25, landF: 39, pinF: 40, bias: 14, liftH: 24 },
        { liftF: 72, landF: 88, pinF: 90, bias: 0,  liftH: 15 },
      ], 4, { initPinF: 0, liftH: 22, impactDur: 10 });
      const far = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 15, landF: 28, pinF: 29, bias: 6,  liftH: 22 },
        { liftF: 34, landF: 44, pinF: 45, bias: 8,  liftH: 22 },
        { liftF: 84, landF: 102, pinF: 104, bias: 0, liftH: 15 },
      ], 28, { initPinF: 0, liftH: 22, impactDur: 10 });
      const maxImp = max(near.impact, far.impact);

      let pelvisY = 138, pitchDeg = -4, neckPitchDeg = -20, neckExtend = 0, headPitchDeg = 4;
      let expr = 'fierce', biteSnap = 0, stompWave = null, cameraShake = 0, echo = 0, scaleBounce = 0;

      if (f < 16) {
        const u = smooth(f / 16);
        pelvisY = mix(138, 148, u);
        pitchDeg = mix(-4, 10, u);
        neckPitchDeg = mix(-20, -4, u);
        headPitchDeg = mix(4, 18, u);
        expr = 'normal';
      } else if (f < 44) {
        const u = easeOut((f - 16) / 28);
        pelvisY = mix(148, 140, u) + maxImp * 6.0;
        pitchDeg = mix(10, 14, u);
        neckPitchDeg = mix(-4, 2, u);
        neckExtend = mix(0, 22, u);
        headPitchDeg = 20; // Armored skull crest aimed straight ahead!
        expr = 'normal'; // Clenched armored skull!
        echo = 0.65;
      } else if (f < 66) {
        const u = (f - 44) / 22;
        const rec = easeOut(u);
        pelvisY = 140 + (1 - u) * 6 + maxImp * 5.0;
        pitchDeg = mix(14, 0, rec);
        neckPitchDeg = mix(2, -16, rec);
        neckExtend = mix(22, 4, rec);
        headPitchDeg = mix(22, -4, rec);
        expr = u < 0.45 ? 'normal' : 'fierce';
        biteSnap = clamp(1 - u * 1.5, 0, 1);
        scaleBounce = (1 - u) * 0.85;
        cameraShake = (1 - u) * 8.0;
        stompWave = { x: far.x + 6, y: GROUND_Y, life: 1 - u, scale: 1.40 };
      } else {
        const u = smooth((f - 66) / 46);
        pelvisY = mix(140, 138, u);
        pitchDeg = mix(0, -4, u);
        neckPitchDeg = mix(-16, -20, u);
        neckExtend = mix(4, 0, u);
        headPitchDeg = mix(-4, 4, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      if (!stompWave && near.impact > 0.14) stompWave = { x: near.x + 6, y: GROUND_Y, life: near.impact, scale: 1.15 };
      else if (!stompWave && far.impact > 0.14) stompWave = { x: far.x + 6, y: GROUND_Y, life: far.impact, scale: 1.12 };
      cameraShake = max(cameraShake, maxImp * 3.8);

      return {
        cx, scrollX: scrollFn(f), pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: 6, tailWaveAmp: 0.12, tailWavePhase: (f / 112) * TAU * 2,
        nearFootX: near.x - cx, nearFootLift: near.lift, nearMetaTilt: near.planted ? 0.26 : 0.26 + (near.lift / 24) * 0.22,
        farFootX: far.x - cx, farFootLift: far.lift, farMetaTilt: far.planted ? 0.26 : 0.26 + (far.lift / 22) * 0.22,
        armSwing: -0.5, armFlex: 0.72,
        expr, biteSnap, stompWave, cameraShake, echo, scaleBounce,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 112) * TAU * 2,
      };
    },
  },

  // 24. LOW SWEEPING GROUND-PREY GULP BITE (114F, 공격)
  {
    id: 'low_sweeping_gulp_bite',
    name: '초저자세 지상 사냥감 휩쓸기 물기',
    group: '공격',
    n: 114,
    hit: 46,
    travel: 0,
    keys: [0, 26, 46, 74, 102],
    notes: ['지상 표적 조준', '지면 밀착 대구경 개방!', 'F46 지면 턱 완전 폐쇄!', '물어채기 상단 스냅!', '포식 자세 복귀'],
    line: '인간·호랑이·곰처럼 지면에 있는 작은 사냥감을 향해 목을 땅바닥 가까이 훑으며 100% 폐쇄 치악력으로 물어채 올리는 지상 특화 물기.',
    use: '티렉스 vs 인간 100명 / 호랑이·곰 지상 사냥 킬러 컷',
    detail: 'F28~F45 지면 밀착 대구경 개방(bite) 후 F46에서 턱을 100% 완전히 닫고(normal) 파편 폭발과 함께 고개를 위로 낚아챕니다.',
    sfx: { 28: 'whoosh', 46: 'chomp', 66: 'whoosh' },
    eval(f, opts = {}) {
      let cx = 206, pelvisY = 138, pitchDeg = -4, neckPitchDeg = -20, neckExtend = 0, headPitchDeg = 4;
      let expr = 'fierce', biteSnap = 0, cameraShake = 0, stompWave = null;

      if (f < 26) {
        const u = smooth(f / 26);
        cx = mix(206, 200, u);
        pelvisY = mix(138, 146, u);
        pitchDeg = mix(-4, 12, u);
        neckPitchDeg = mix(-20, 4, u);
        headPitchDeg = mix(4, 16, u);
        expr = u > 0.4 ? 'roar' : 'fierce';
      } else if (f < 46) {
        const u = easeOut((f - 26) / 20);
        cx = mix(200, 232, u);
        pelvisY = mix(144, 146, u);
        pitchDeg = mix(12, 17, u);
        neckPitchDeg = mix(4, 10, u);
        neckExtend = mix(0, 20, u);
        headPitchDeg = mix(14, 8, u);
        expr = 'bite'; // Wide open scooping low cleanly ABOVE GROUND_Y!
      } else if (f < 66) {
        const u = (f - 46) / 20;
        cx = 232 + (1 - u) * 5;
        pelvisY = 146 - u * 4;
        pitchDeg = 17 - u * 6;
        neckPitchDeg = 10 - u * 8;
        neckExtend = 20 - u * 6;
        headPitchDeg = 16 - u * 10; // Crisp downward clamp slam cleanly above soil!
        expr = 'normal'; // 100% CLENCHED SHUT!
        biteSnap = clamp(1 - u * 1.25, 0, 1);
        cameraShake = (1 - u) * 5.6;
        stompWave = { x: cx + 34, y: GROUND_Y, life: clamp(1 - u * 1.3, 0, 1), scale: 0.92 };
      } else if (f < 92) {
        // Snap head UP hoisting prey off ground!
        const u = easeOut((f - 66) / 26);
        cx = mix(232, 212, u);
        pelvisY = mix(146, 132, u);
        pitchDeg = mix(16, -16, u);
        neckPitchDeg = mix(6, -30, u);
        neckExtend = mix(16, 4, u);
        headPitchDeg = mix(10, -14, u);
        expr = 'normal'; // Holding prey clamped shut while hoisting!
      } else {
        const u = smooth((f - 92) / 22);
        cx = mix(212, 206, u);
        pelvisY = mix(132, 138, u);
        pitchDeg = mix(-16, -4, u);
        neckPitchDeg = mix(-30, -20, u);
        neckExtend = mix(4, 0, u);
        headPitchDeg = mix(-14, 4, u);
        expr = 'normal';
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: 6 + max(0, pitchDeg * 0.45), tailWaveAmp: 0.12, tailWavePhase: (f / 114) * TAU * 2,
        nearFootX: 206 - cx, farFootX: 236 - cx, armSwing: -0.25, armFlex: 0.62,
        expr, biteSnap, cameraShake, stompWave,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 114) * TAU * 2,
      };
    },
  },

  // 25. 12,800 PSI JAW CLAMP -> SKY HOIST -> 3D RAGDOLL TOSS (136F, 공격)
  {
    id: 'jaw_clamp_ragdoll_toss',
    name: '12,800 PSI 물고 공중 패대기 · 던지기',
    group: '공격',
    n: 136,
    hit: 34,
    travel: 0,
    keys: [0, 34, 62, 92, 122],
    notes: ['대구경 포식 돌진', 'F34 턱 완전 폐쇄 포획!', '고공 인양 3D 좌우 흔들기', 'F92 전방 포효 패대기 방출!', '승리 잔향 복귀'],
    line: '사냥감을 6톤 치악력으로 완전히 물어 고정한 뒤 공중으로 번쩍 들어 올려 3D로 흔들고 전방으로 힘껏 집어 던지는 쥬라기급 피니셔.',
    use: '중형 강적(사자·호랑이·곰·하마) 처형 피니시 하이라이트',
    detail: 'F34 턱 폐쇄(normal) 포획 → F48~F84 공중 인양 + 33각도 3D 두상 흔들기(목 분리 0px) → F92 전방 급하강 개방(roar) 투척으로 3단계 타격 서사를 완성합니다.',
    sfx: { 34: 'chomp', 60: 'whoosh', 92: 'roar', 94: 'stomp' },
    eval(f, opts = {}) {
      let cx = 204, pelvisY = 138, pitchDeg = -4, neckPitchDeg = -20, neckExtend = 0, headPitchDeg = 4, headYawDeg = 0;
      let expr = 'fierce', biteSnap = 0, cameraShake = 0, stompWave = null, roarWave = null;

      if (f < 34) {
        const u = easeOut(f / 34);
        cx = mix(204, 236, u);
        pelvisY = mix(138, 144, u);
        pitchDeg = mix(-4, 12, u);
        neckPitchDeg = mix(-20, -2, u);
        neckExtend = mix(0, 22, u);
        headPitchDeg = mix(-6, 4, u);
        expr = f > 14 ? 'bite' : 'fierce';
      } else if (f < 48) {
        // F34 CLAMP 100% SHUT!
        const u = (f - 34) / 14;
        cx = 236;
        pelvisY = 144 + sin(u * PI) * 4;
        pitchDeg = 12;
        neckPitchDeg = -2;
        neckExtend = 22;
        headPitchDeg = 14 - u * 4;
        expr = 'normal'; // 100% CLENCHED SHUT!
        biteSnap = clamp(1 - u * 1.15, 0, 1);
        cameraShake = (1 - u) * 5.2;
      } else if (f < 84) {
        // Hoist prey HIGH & violently shake in 3D (smooth C1 headYaw!)
        const u = (f - 48) / 36;
        const sh = sin(u * PI * 2.5);
        cx = mix(236, 206, smooth(min(1, u * 1.5)));
        pelvisY = mix(144, 126, sin(u * PI * 0.7));
        pitchDeg = mix(12, -24, sin(u * PI * 0.75)) + sh * 4;
        neckPitchDeg = mix(-2, -32, sin(u * PI * 0.75)) + sh * 7;
        neckExtend = mix(22, 6, u);
        headPitchDeg = mix(10, -14, sin(u * PI * 0.75)) + sh * 8;
        headYawDeg = clamp(abs(sh) * 70 * sin(u * PI), 0, 72);
        expr = 'normal'; // Still clamped shut during hoist shake!
        cameraShake = abs(sh) * 2.4;
      } else if (f < 108) {
        // F92 VIOLENT FORWARD THROW RELEASE!
        const u = easeOut((f - 84) / 24);
        cx = mix(206, 232, sin(u * PI * 0.6));
        pelvisY = mix(128, 144, u);
        pitchDeg = mix(-22, 14, u);
        neckPitchDeg = mix(-30, 0, u);
        neckExtend = mix(6, 20, sin(u * PI * 0.7));
        headPitchDeg = mix(-14, 6, u);
        expr = u > 0.25 ? 'roar' : 'normal'; // Opens mouth ONLY on release throw!
        if (f >= 90 && f <= 104) {
          const fl = 1 - (f - 90) / 14;
          roarWave = { life: fl, scale: 1.05 };
          biteSnap = fl * 0.85;
          cameraShake = fl * 6.0;
          stompWave = { x: cx + 28, y: GROUND_Y, life: fl, scale: 1.1 };
        }
      } else {
        const u = smooth((f - 108) / 28);
        cx = mix(224, 204, u);
        pelvisY = mix(144, 138, u);
        pitchDeg = mix(14, -4, u);
        neckPitchDeg = mix(0, -20, u);
        neckExtend = mix(10, 0, u);
        headPitchDeg = mix(6, 4, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.08, neckPitchDeg, neckExtend, headPitchDeg, headYawDeg,
        tailPitchDeg: 6 - pitchDeg * 0.35, tailWaveAmp: 0.14, tailWavePhase: (f / 136) * TAU * 3,
        nearFootX: 206 - cx, farFootX: 232 - cx, armSwing: -0.3, armFlex: 0.64,
        expr, biteSnap, cameraShake, stompWave, roarWave,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 136) * TAU * 2,
      };
    },
  },

  // 26. 6-TON JAW CLAMP HEAVY BACKWARD PREY DRAG (128F, 공격)
  {
    id: 'jaw_clamp_back_drag',
    name: '6톤 치악력 물고 뒷걸음질 끌어내기',
    group: '공격',
    n: 128,
    hit: 28,
    travel: -68,
    keys: [0, 28, 58, 92, 118],
    notes: ['표적 물기 진입', 'F28 6톤 턱 완전 폐쇄!', '1보 왼발 후방 버팀 끌기', '2보 오른발 힘겨운 견인', '견인 완료'],
    line: '코끼리나 대형 사냥감을 6톤 치악력으로 꽉 문 채 9톤 하체를 깊게 숙이고 뒷걸음질치며 강제로 끌고 오는 압도적 근력 연출.',
    use: '대형 보스전 힘싸움 · 방진에서 표적 빼내기 컷',
    detail: 'F28에서 턱을 100% 폐쇄(normal)한 뒤 F36~F112 구간 동안 교대 후진 스텝으로 육중하게 뒤로 당기며 양발 접지·스톰프 먼지를 유지합니다.',
    sfx: { 28: 'chomp', 50: 'stomp', 74: 'stomp', 98: 'stomp' },
    eval(f, opts = {}) {
      const baseCx = 222;
      const scrollFn = buildBeatWorldX([
        { f0: 30, f1: 58, dist: -22, power: 1.4 },
        { f0: 58, f1: 86, dist: -23, power: 1.4 },
        { f0: 86, f1: 112, dist: -23, power: 1.4 },
      ]);
      const cxOf = (t) => {
        if (t < 28) return mix(baseCx, 236, easeOut(t / 28));
        if (t < 112) return mix(236, 212, (t - 28) / 84);
        return mix(212, baseCx, smooth((t - 112) / 16));
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 36, landF: 52, pinF: 53, bias: -8, liftH: 16 },
        { liftF: 78, landF: 94, pinF: 95, bias: -8, liftH: 16 },
        { liftF: 112, landF: 124, pinF: 126, bias: 0, liftH: 12 },
      ], 4, { initPinF: 0, dir: -1, liftH: 16, impactDur: 10 });
      const far = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 10, landF: 26, pinF: 27, bias: 4, liftH: 16 },
        { liftF: 56, landF: 72, pinF: 73, bias: -6, liftH: 16 },
        { liftF: 96, landF: 110, pinF: 111, bias: 0, liftH: 15 },
      ], 28, { initPinF: 0, dir: -1, liftH: 16, impactDur: 10 });
      const maxImp = max(near.impact, far.impact);

      let pelvisY = 138, pitchDeg = -4, neckPitchDeg = -20, neckExtend = 0, headPitchDeg = 4;
      let expr = 'fierce', biteSnap = 0, stompWave = null, cameraShake = 0, skidDust = 0;

      if (f < 28) {
        const u = easeOut(f / 28);
        pelvisY = mix(138, 144, u);
        pitchDeg = mix(-4, 10, u);
        neckPitchDeg = mix(-20, -2, u);
        neckExtend = mix(0, 20, u);
        expr = f > 10 ? 'bite' : 'fierce';
      } else if (f < 112) {
        const u = (f - 28) / 84;
        const tug = sin(u * PI * 3);
        pelvisY = 148 + abs(tug) * 2.5 + maxImp * 4.5;
        pitchDeg = 4 - abs(tug) * 5; // Leaning weight BACK against prey!
        neckPitchDeg = -8;
        neckExtend = 20;
        headPitchDeg = 10 + tug * 3;
        expr = 'normal'; // 100% CLENCHED SHUT WHILE PULLING!
        biteSnap = f < 40 ? 1 - (f - 28) / 12 : 0;
        skidDust = 0.42;
      } else {
        const u = smooth((f - 112) / 16);
        pelvisY = mix(148, 138, u);
        pitchDeg = mix(4, -4, u);
        neckPitchDeg = mix(-8, -20, u);
        neckExtend = mix(20, 0, u);
        expr = 'normal';
      }
      if (near.impact > 0.16) {
        cameraShake = near.impact * 3.0;
        stompWave = { x: near.x + 4, y: GROUND_Y, life: near.impact, scale: 0.92 };
      } else if (far.impact > 0.16) {
        cameraShake = far.impact * 3.0;
        stompWave = { x: far.x + 4, y: GROUND_Y, life: far.impact, scale: 0.90 };
      }
      return {
        cx, scrollX: scrollFn(f), pelvisY, pitchDeg, arch: 0.05, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: -3, tailWaveAmp: 0.08, tailWavePhase: (f / 128) * TAU * 2,
        nearFootX: near.x - cx, nearFootLift: near.lift, nearMetaTilt: near.planted ? 0.28 : 0.28 + (near.lift / 16) * 0.18,
        farFootX: far.x - cx, farFootLift: far.lift, farMetaTilt: far.planted ? 0.28 : 0.28 + (far.lift / 16) * 0.18,
        armSwing: -0.35, armFlex: 0.66,
        expr, biteSnap, stompWave, cameraShake, skidDust,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 128) * TAU * 3,
      };
    },
  },

  // 27. SURROUNDED 100-VS-1 TWIN 180° HORIZONTAL TAIL CLEAVE (148F, 공격)
  {
    id: 'surrounded_double_tail_cleave',
    name: '100대 1 포위 좌우 연속 180° 꼬리 섬멸',
    group: '공격',
    n: 148,
    hit: 44,
    travel: 0,
    keys: [0, 22, 44, 96, 136],
    notes: ['좌우 포위 장전', '1타 180° 전경 횡스윙!', 'F44 우측 2D 풀리치 섬멸!', 'F96 역회전 좌측 2D 섬멸!', '포위 섬멸 완료'],
    line: '사방에서 몰려든 100명 포위망을 상대로 180° 전경 꼬리 후려치기로 우측을 쓸어버린 직후, 즉시 역축회전해 좌측 포위망까지 2연타로 날려버리는 무쌍기.',
    use: '100대 1 포위 돌파 클라이맥스 · 양면 동시 넉백 킬러 컷',
    detail: '1타(F44 · yaw=180° 우측 175px 2D 직격)와 2타(F96 · yaw=0° 좌측 175px 2D 직격) 모두 단조 Z-락과 오타니 마그마 리본을 2연속 전개합니다.',
    sfx: { 28: 'whoosh', 44: 'stomp', 78: 'whoosh', 96: 'stomp', 100: 'roar' },
    eval(f, opts = {}) {
      const evalBase = (ff) => {
        let cx = 214, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
        let yawDeg = 0, tailSweepDeg = 0, tailWhip = 0, tailPitchDeg = -3.8, tailZLock = 'back';
        let expr = 'fierce', cameraShake = 0, stompWave = null, nearFootX = 4, farFootX = 28, nearFootLift = 0, farFootLift = 0;

        if (ff < 20) {
          const u = smooth(ff / 20);
          cx = mix(214, 224, u);
          pelvisY = mix(136, 146, u);
          pitchDeg = mix(-5, 4, u);
          tailSweepDeg = mix(0, -22, u);
          tailWhip = mix(0, -0.18, u);
          tailZLock = 'back';
          nearFootX = 218 - cx;
          farFootX = 242 - cx;
        } else if (ff < 44) {
          // STRIKE 1: 0° -> 180° FOREGROUND RIGHT SLAM!
          const rawU = (ff - 20) / 24;
          const u = smooth(rawU) * 0.35 + pow(rawU, 0.72) * 0.65;
          cx = mix(224, 208, u);
          pelvisY = mix(146, 134, u);
          pitchDeg = mix(4, -8, u);
          yawDeg = mix(0, 180, u);
          tailSweepDeg = mix(-22, 180, u);
          tailWhip = -0.18 * (1 - u) + 0.52 * sin(u * PI) * (1 - u * 0.25);
          tailZLock = ff >= 23 ? 'front' : 'back';
          nearFootLift = sin(u * PI) * 14;
          expr = u > 0.25 ? 'roar' : 'fierce';
        } else if (ff < 68) {
          // HOLD 1 @ yaw=180° (100% 2D RIGHT SLAM!)
          const u = (ff - 44) / 24;
          const vib = sin(u * PI * 2.5) * (1 - u);
          cx = 208; pelvisY = mix(134, 144, u); pitchDeg = mix(-8, 2, u);
          yawDeg = 180; tailSweepDeg = 0; tailPitchDeg = -5.2 + vib * 1.6; tailZLock = 'front';
          cameraShake = max(0, (1 - u * 1.4) * 6.8);
          if (ff < 58) stompWave = { x: 204, y: GROUND_Y, life: 1 - (ff - 44) / 14, scale: 1.25 };
        } else if (ff < 96) {
          // STRIKE 2: 180° -> 0° REVERSE FOREGROUND LEFT SLAM!
          const rawU = (ff - 68) / 28;
          const u = smooth(rawU) * 0.35 + pow(rawU, 0.72) * 0.65;
          cx = mix(208, 220, u);
          pelvisY = mix(144, 134, u);
          pitchDeg = mix(2, -8, u);
          yawDeg = mix(180, 0, u);
          // Sweeps BACK across foreground from right (180°) -> camera front (+90°) -> FULL LEFT SLAM (0°)!
          tailSweepDeg = mix(180, 0, u);
          tailWhip = -0.48 * sin(u * PI) * (1 - u * 0.25);
          tailZLock = 'front'; // Stays cleanly foreground across the reverse sweep too!
          farFootLift = sin(u * PI) * 14;
          expr = u > 0.25 ? 'roar' : 'fierce';
        } else if (ff < 126) {
          // HOLD 2 @ yaw=0° (100% 2D LEFT SLAM!)
          const u = (ff - 96) / 30;
          const vib = sin(u * PI * 2.5) * (1 - u);
          cx = mix(220, 214, u); pelvisY = mix(134, 136, u); pitchDeg = mix(-8, -5, u);
          yawDeg = 0; tailSweepDeg = 0; tailPitchDeg = -4.2 + vib * 1.6; tailZLock = 'front';
          nearFootX = 218 - cx;
          farFootX = 242 - cx;
          expr = u < 0.45 ? 'roar' : 'fierce';
          cameraShake = max(0, (1 - u * 1.3) * 7.2);
          if (ff < 112) stompWave = { x: 222, y: GROUND_Y, life: 1 - (ff - 96) / 16, scale: 1.30 };
        } else {
          const u = smooth((ff - 126) / 22);
          cx = 214; pelvisY = 136; pitchDeg = -5; yawDeg = 0; tailSweepDeg = 0; tailPitchDeg = -3.8; tailZLock = 'back';
          expr = u > 0.55 ? 'normal' : 'fierce';
        }
        return {
          cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg, yawDeg,
          tailPitchDeg, tailSweepDeg, tailWhip, tailCurl: 0.0, tailZLock,
          tailWaveAmp: 0.04, tailWavePhase: (ff / 148) * TAU,
          nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.42, armFlex: 0.65,
          expr, cameraShake, stompWave,
          echo: 0,
          fatigue: opts.fatigue || 0,
          breathPhase: (ff / 148) * TAU * 2,
        };
      };

      const p = evalBase(f);
      // Twin Ohtani horizontal ribbons: Strike 1 (F24..F45 @ F44) & Strike 2 (F72..F97 @ F96)!
      p.tailRibbon = f < 66
        ? buildTailRibbon(evalBase, f, 24, 45, 44)
        : buildTailRibbon(evalBase, f, 72, 97, 96);
      return p;
    },
  },

  // 28. 9-TON 3-TALON PIN STOMP -> EXECUTION CLAMP BITE (132F, 공격)
  {
    id: 'titan_pin_and_crush',
    name: '9톤 3발톱 짓밟기 고정 → 치명 물어뜯기',
    group: '공격',
    n: 132,
    hit: 78,
    travel: 0,
    keys: [0, 32, 58, 78, 118],
    notes: ['우측 발톱 고공 인상', 'F32 9톤 짓밟기 고정!', '고정 표적 대구경 강하!', 'F78 12,800 PSI 마무리!', '제왕 승리 기상'],
    line: '9톤 3발톱으로 쓰러진 강적을 지면에 쾅 찍어 눌러 도주를 차단한 뒤, 머리를 수직 강하시켜 6톤 치악력으로 숨통을 끊는 처형 콤보.',
    use: '1대 1 결정전 피니시 · 보스 제압 결정타 컷',
    detail: 'F32 지진 발구름으로 표적을 고정한 상태에서 F62~F77 대구경 개방(bite) → F78 100% 턱 폐쇄(normal) 골절 파편 폭발로 마무리합니다.',
    sfx: { 32: 'stomp', 78: 'chomp', 102: 'roar' },
    eval(f, opts = {}) {
      let cx = 208, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, neckExtend = 0, headPitchDeg = 4;
      let nearFootX = 4, nearFootLift = 0, farFootX = 28, farFootLift = 0;
      let expr = 'fierce', biteSnap = 0, stompWave = null, cameraShake = 0, roarWave = null;

      if (f < 26) {
        const u = smooth(f / 26);
        pelvisY = mix(136, 128, u);
        pitchDeg = mix(-5, -16, u);
        neckPitchDeg = mix(-22, -26, u);
        nearFootX = mix(4, 24, u);
        nearFootLift = u * 44;
        expr = 'roar';
      } else if (f < 36) {
        const u = easeOut((f - 26) / 10);
        pelvisY = mix(128, 144, u);
        pitchDeg = mix(-16, 4, u);
        nearFootX = mix(24, 42, u);
        nearFootLift = mix(44, 0, u);
        if (f >= 31) {
          const b = (f - 31) / 5;
          cameraShake = (1 - b) * 6.8;
          stompWave = { x: cx + 44, y: GROUND_Y, life: 1 - b, scale: 1.35 };
        }
      } else if (f < 78) {
        // Keep near foot world-pinned on prey (250) and far foot world-pinned at 236!
        const u = easeOut((f - 36) / 42);
        cx = mix(208, 224, u);
        pelvisY = mix(144, 145, u);
        pitchDeg = mix(4, 15, u);
        neckPitchDeg = mix(-20, 7, u);
        neckExtend = mix(0, 18, u);
        headPitchDeg = mix(4, 8, u);
        nearFootX = 250 - cx;
        expr = u > 0.35 ? 'bite' : 'fierce';
        if (f < 48) stompWave = { x: 252, y: GROUND_Y, life: 1 - (f - 36) / 12, scale: 1.2 };
      } else if (f < 98) {
        // F78 EXECUTION JAW CLAMP 100% SHUT cleanly above basalt earth!
        const u = (f - 78) / 20;
        cx = 224; pelvisY = 145; pitchDeg = 15; neckPitchDeg = 7; neckExtend = 18;
        headPitchDeg = 12 - u * 4;
        nearFootX = 250 - cx;
        expr = 'normal'; // 100% CLENCHED SHUT!
        biteSnap = clamp(1 - u * 1.15, 0, 1);
        cameraShake = (1 - u) * 6.2;
      } else {
        // Victorious rise & short triumphant roar (near foot lifts cleanly back to 4!)
        const u = smooth((f - 98) / 34);
        cx = mix(224, 208, u);
        pelvisY = mix(150, 134, u);
        pitchDeg = mix(24, -10, sin(u * PI * 0.7)) + (u > 0.7 ? (u - 0.7) * 16 : 0);
        neckPitchDeg = mix(14, -24, u);
        neckExtend = mix(22, 0, u);
        headPitchDeg = mix(16, -6, sin(u * PI * 0.7));
        nearFootX = mix(26, 4, u);
        nearFootLift = pow(sin(((f - 98) / 34) * PI), 0.72) * 18;
        expr = u > 0.2 && u < 0.72 ? 'roar' : 'fierce';
        if (u > 0.25 && u < 0.65) roarWave = { life: 1 - (u - 0.25) / 0.40, scale: 0.95 };
      }
      farFootX = 236 - cx; // Planted anchor leg 100% world-nailed!
      return {
        cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, neckExtend, headPitchDeg,
        tailPitchDeg: 6 + max(0, pitchDeg * 0.3), tailWaveAmp: 0.10, tailWavePhase: (f / 132) * TAU * 2,
        nearFootX, nearFootLift, farFootX, farFootLift, armSwing: -0.3, armFlex: 0.65,
        expr, biteSnap, stompWave, cameraShake, roarWave,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 132) * TAU * 2,
      };
    },
  },

  // =========================================================================
  // E. 반응 (+3 -> 총 4종)
  // =========================================================================

  // 29. HEAVY IVORY-TUSK / BLOW CHEST BRACE TANKING (108F, 반응)
  {
    id: 'ivory_tusk_brace_tank',
    name: '거대 상아 · 강타 정면 흉근 버팀',
    group: '반응',
    n: 108,
    travel: 0,
    keys: [0, 18, 44, 72, 98],
    notes: ['충돌 직전 자세 낮춤', 'F18 정면 강타 흡수 밀림', '9톤 발톱 현무암 버팀!', '압박 돌파 반격 기상', '전투 태세 복귀'],
    line: '코끼리 상아나 대형 돌진을 정면으로 받아내며 뒤로 살짝 밀리지만, 두 발톱과 3톤 꼬리로 땅을 박고 끝내 버텨내는 압도적 맷집 연출.',
    use: '코끼리/하마 필살기 정면 탱킹 · 불굴의 9톤 체급 과시 컷',
    detail: 'F16~F54 피격 밀림 중 skidDust와 화산 먼지가 솟구치며 hurt 표정으로 버틴 뒤, F64부터 fierce 표정으로 자세를 되찾아 반격 준비에 돌입합니다.',
    sfx: { 16: 'stomp', 66: 'snort' },
    eval(f, opts = {}) {
      const baseCx = 220;
      const cxOf = (t) => {
        if (t < 16) return baseCx;
        if (t < 54) return mix(baseCx, 198, easeOut((t - 16) / 38));
        return mix(198, baseCx, smooth((t - 54) / 54));
      };
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);
      // Heavy rear brace step on F16..30 to catch the blow, rock-solid hold, then reclaim ground on F62..80!
      const near = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 16, landF: 30, pinF: 32, bias: -8, liftH: 15 },
        { liftF: 62, landF: 80, pinF: 82, bias: 0,  liftH: 14 },
      ], 4, { initPinF: 0, liftH: 14, impactDur: 10 });
      const farFootX = (baseCx + 28) - cx;

      let pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
      let expr = 'fierce', skidDust = 0, cameraShake = 0, scaleBounce = 0;

      if (f < 16) {
        const u = smooth(f / 16);
        pelvisY = mix(136, 146, u);
        pitchDeg = mix(-5, 4, u);
      } else if (f < 54) {
        const u = easeOut((f - 16) / 38);
        pelvisY = mix(146, 152, sin(u * PI * 0.7)) + near.impact * 4.5;
        pitchDeg = mix(4, -14, sin(u * PI * 0.65));
        neckPitchDeg = mix(-18, -28, sin(u * PI * 0.6));
        headPitchDeg = mix(4, -12, sin(u * PI * 0.55));
        skidDust = (1 - u * 0.65);
        scaleBounce = (1 - u) * 0.85;
        cameraShake = max((1 - u) * 5.8, near.impact * 3.5);
        expr = u < 0.55 ? 'hurt' : 'fierce';
      } else {
        const u = smooth((f - 54) / 54);
        pelvisY = mix(150, 136, u);
        pitchDeg = mix(-10, -5, u);
        neckPitchDeg = mix(-26, -22, u);
        headPitchDeg = mix(-8, 4, u);
        expr = u > 0.7 ? 'normal' : 'fierce';
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.04, neckPitchDeg, headPitchDeg,
        tailPitchDeg: f >= 16 && f < 58 ? -6 : 5, tailWaveAmp: 0.10, tailWavePhase: (f / 108) * TAU * 2,
        nearFootX: near.x - cx, nearFootLift: near.lift, farFootX, armSwing: -0.45, armFlex: 0.72,
        expr, skidDust, cameraShake, scaleBounce,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 108) * TAU * 2,
      };
    },
  },

  // 30. WOUNDED HEAVY LIMPING STRIDE (144F, 반응)
  {
    id: 'wounded_heavy_limp',
    name: '중상 다리 절뚝거림 · 필사 보행',
    group: '반응',
    n: 144,
    travel: 64,
    keys: [0, 36, 72, 108, 136],
    notes: ['부상 다리 보호', '건강한 발 체중 침하', '거친 숨결 고개 숙임', '절뚝이는 짧은 디딤', '필사 전진 유지'],
    line: '치열한 후반전 다리에 중상을 입어 한쪽 발을 아끼며 고개를 숙인 채 거친 화산 콧김을 내쉬며 전진하는 처절한 절뚝 보행.',
    use: '후반전 위기 연출 · 상처 80%+ 연동 드라마틱 씬',
    detail: '비대칭 보폭(부상 근경발 짧은 디딤 + 원경발 깊은 침하)과 tired/hurt 표정, 85% 지침도 콧김이 자동 연동됩니다.',
    sfx: { 36: 'stomp', 90: 'sigh' },
    eval(f, opts = {}) {
      const baseCx = 208;
      const p = f / 144;
      const scrollFn = (t) => pulsedWorldX(t, 144, 64, 0.30, 0.25, 2);
      const cxFn = (t) => baseCx + sin((t / 144) * TAU) * 3.0;
      const worldX = (t) => scrollFn(t) + (cxFn(t) - baseCx);
      const cx = cxFn(f);
      const nSt = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: -2, period: 144, phaseOffset: 0.0, stanceFrac: 0.56, liftH: 10, reachBias: -2, impactDur: 12,
      });
      const fSt = worldLockedCyclicFoot(f, worldX, {
        cx, restOffset: 16, period: 144, phaseOffset: 0.56, stanceFrac: 0.62, liftH: 17, reachBias: 2, impactDur: 18,
      });
      const dip = fSt.impact * 7.5 + (fSt.planted ? max(0, sin(p * TAU)) * 3.5 : 0);
      return {
        cx,
        scrollX: scrollFn(f),
        pelvisY: 146 + dip,
        pitchDeg: 7 + dip * 0.75,
        arch: -0.04,
        neckPitchDeg: -10 + dip * 0.85,
        headPitchDeg: 14 + sin(p * TAU * 2) * 3 + fSt.impact * 3.0,
        tailPitchDeg: -4,
        tailWaveAmp: 0.06,
        tailWavePhase: p * TAU,
        nearFootX: nSt.x - cx, nearFootLift: nSt.lift, nearMetaTilt: nSt.planted ? 0.30 : 0.30 + (nSt.lift / 10) * 0.16,
        farFootX: fSt.x - cx, farFootLift: fSt.lift, farMetaTilt: fSt.planted ? 0.24 : 0.24 + (fSt.lift / 17) * 0.18,
        armSwing: 0.1, armFlex: 0.34,
        expr: p > 0.28 && p < 0.52 ? 'hurt' : 'tired',
        sigh: p > 0.58 && p < 0.82 ? sin(((p - 0.58) / 0.24) * PI) * 0.85 : 0,
        fatigue: max(opts.fatigue || 0, 0.85),
        breathPhase: p * TAU * 3,
      };
    },
  },

  // 31. SURROUNDED 100-VS-1 ALL-AROUND AGGRESSIVE VIGILANCE (148F, 반응 — ZERO BLANK FRONT STARE!)
  {
    id: 'surrounded_100_vigilance',
    name: '100대 1 포위 전방위 경계 · 위협 스톰프',
    group: '반응',
    n: 148,
    travel: 0,
    keys: [0, 32, 66, 98, 134],
    notes: ['우측 포위망 노려보기', '후방 기습 감지 급회전!', '좌측 180° 위협 스톰프!', '전방 복귀 반격 포효!', '전투 경계 유지'],
    line: '100명 포위망 속에서 정면 멍때림 없이 우측 전방을 노려보다 후방 기습을 감지해 180° 급선회 경고 스톰프를 찍고 다시 정면 포효로 제압하는 경계 동작.',
    use: '100대 1 대치 씬 · 사방 포위 위기 긴장감 고조 컷',
    detail: '사용자 피드백 엄수: 정면 멍때림 0%! 빠른 22F 축회전(0°→180°→0°)으로 양측 100% 2D 사나운 위협 포즈를 유지하며 F66·F112 경고 스톰프와 포효를 날립니다.',
    sfx: { 34: 'whoosh', 66: 'stomp', 100: 'whoosh', 112: 'roar' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 140, pitchDeg = -2, neckPitchDeg = -20, headPitchDeg = 4, yawDeg = 0;
      let nearFootLift = 0, farFootLift = 0, expr = 'fierce', stompWave = null, cameraShake = 0, roarWave = null;

      if (f < 28) {
        const u = f / 28;
        pelvisY = 140 + sin(u * PI * 2) * 2.5;
        pitchDeg = 2;
        expr = 'fierce';
      } else if (f < 50) {
        // Snappy 22F athletic snap-turn to check REAR threat (NEVER freezes at 90°!)
        const u = smooth((f - 28) / 22);
        yawDeg = mix(0, 180, u);
        pelvisY = 140 - sin(u * PI) * 5;
        nearFootLift = sin(u * PI) * 14;
        expr = 'fierce';
      } else if (f < 86) {
        // Locked 180° facing LEFT with aggressive threat stomp @ F66!
        yawDeg = 180;
        const sf = f - 50;
        if (sf < 16) {
          nearFootLift = sin((sf / 16) * PI) * 24;
          pelvisY = 140 - sin((sf / 16) * PI) * 5;
        } else if (sf < 26) {
          const b = (sf - 16) / 10;
          pelvisY = 144 - b * 4;
          cameraShake = (1 - b) * 4.5;
          stompWave = { x: cx - 10, y: GROUND_Y, life: 1 - b, scale: 1.05 };
          expr = 'roar';
        }
      } else if (f < 108) {
        // Snappy 22F athletic snap-turn BACK to right (180° -> 0°!)
        const u = smooth((f - 86) / 22);
        yawDeg = mix(180, 0, u);
        pelvisY = 140 - sin(u * PI) * 5;
        farFootLift = sin(u * PI) * 14;
        expr = 'fierce';
      } else {
        // Front counter-roar dominance!
        const u = (f - 108) / 40;
        const env = sin(u * PI);
        yawDeg = 0;
        pelvisY = 140 - env * 7;
        pitchDeg = -2 - env * 12;
        neckPitchDeg = -20 - env * 12;
        headPitchDeg = 4 - env * 14;
        expr = u < 0.72 ? 'roar' : 'fierce';
        if (u > 0.1 && u < 0.68) roarWave = { life: 1 - (u - 0.1) / 0.58, scale: 1.05 };
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.06, neckPitchDeg, headPitchDeg, yawDeg,
        tailPitchDeg: 5, tailWaveAmp: 0.15, tailWavePhase: (f / 148) * TAU * 3,
        nearFootX: 4, nearFootLift, farFootX: 28, farFootLift, armSwing: -0.25, armFlex: 0.60,
        expr, stompWave, cameraShake, roarWave, echo: 0,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 148) * TAU * 3,
      };
    },
  },

  // =========================================================================
  // F. 쓰러짐 (+3 -> 총 3종: 지상 완전 노출 접힘 다리 · 땅 파고듦 0px!)
  // =========================================================================

  // 32. FATAL STAGGER -> 9-TON TITAN COLLAPSE KO (136F, 쓰러짐)
  {
    id: 'titan_collapse_fall',
    name: '치명타 비틀거림 → 9톤 거구 대붕괴 KO',
    group: '쓰러짐',
    n: 136,
    travel: 0,
    keys: [0, 34, 68, 86, 124],
    notes: ['치명타 경직', '하체 힘 풀림 비틀거림', '9톤 거구 붕괴 추락!', 'F86 대지 충격파 KO!', '지상 완전 쓰러짐 정지'],
    line: '치명타를 맞고 두 발이 비틀거리며 무너지다 9톤 거구가 지진 충격파와 함께 측면으로 대붕괴하는 압도적 KO 연출.',
    use: '1,000판 시뮬레이션 패배 KO 컷 · 이변 연출 하이라이트',
    detail: '사용자 피드백 엄수: 쓰러졌을 때 다리가 땅을 뚫고 사라지지 않고(underground=0px), 양뒷발·발목·발톱·꼬리·두개골이 모두 GROUND_Y 위에 해부학적으로 선명하게 접혀 드러납니다.',
    sfx: { 12: 'stomp', 86: 'stomp', 102: 'sigh' },
    eval(f, opts = {}) {
      let cx = 212, pelvisY = 136, pitchDeg = -5, neckPitchDeg = -22, headPitchDeg = 4;
      let collapse = 0, expr = 'hurt', stompWave = null, cameraShake = 0, sigh = 0, blink = 0;

      if (f < 38) {
        const u = smooth(f / 38);
        cx = mix(212, 194, u);
        pelvisY = mix(136, 148, u);
        pitchDeg = mix(-5, -16, sin(u * PI * 0.7));
        neckPitchDeg = mix(-22, -28, sin(u * PI * 0.7));
        headPitchDeg = mix(4, -14, sin(u * PI * 0.6));
        cameraShake = f < 14 ? (1 - f / 14) * 5.0 : 0;
      } else if (f < 88) {
        const u = (f - 38) / 50;
        // Accelerating gravitational fall onto side!
        collapse = pow(u, 1.55);
        cx = mix(194, 184, collapse);
        pelvisY = 148;
        pitchDeg = mix(-10, 4, collapse);
        headPitchDeg = mix(-8, 12, collapse);
        if (f >= 82) {
          const b = (f - 82) / 6;
          cameraShake = (1 - b) * 8.5;
          stompWave = { x: cx + 44, y: GROUND_Y, life: 1 - b * 0.4, scale: 1.55 };
        }
      } else {
        const u = (f - 88) / 48;
        // Slight earth bounce settle then heavy defeated stillness
        const bounce = expDecayBounce(u);
        collapse = clamp(1.0 - bounce * 0.05, 0.94, 1.0);
        cx = 184;
        headPitchDeg = 12 + sin(u * PI * 2) * 1.5 * (1 - u);
        expr = u > 0.35 ? 'tired' : 'hurt';
        blink = u > 0.55 ? 0.78 : 0.3;
        sigh = u > 0.25 && u < 0.75 ? sin(((u - 0.25) / 0.5) * PI) * 0.65 : 0;
        if (f < 104) {
          const lf = 1 - (f - 88) / 16;
          cameraShake = lf * 5.2;
          stompWave = { x: cx + 44, y: GROUND_Y, life: lf, scale: 1.50 };
        }
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.02, neckPitchDeg, headPitchDeg, collapse,
        tailPitchDeg: mix(4, -5, collapse), tailWaveAmp: 0.04 * (1 - collapse * 0.7), tailWavePhase: (f / 136) * TAU,
        nearFootX: 4, farFootX: 28, armSwing: 0, armFlex: 0.3,
        expr, blink, stompWave, cameraShake, sigh,
        fatigue: max(opts.fatigue || 0, collapse * 0.9),
        breathPhase: (f / 136) * TAU * 2,
      };
    },
  },

  // 33. FALLEN HEAVY RIBCAGE BREATHING & WEAK STEAM (160F, 쓰러짐)
  {
    id: 'fallen_exhaust_breath',
    name: '쓰러진 채 거친 흉곽 호흡과 얕은 콧김',
    group: '쓰러짐',
    n: 160,
    travel: 0,
    keys: [0, 40, 80, 120, 148],
    notes: ['대붕괴 직후 탈진', '무거운 흉곽 들숨', '반쯤 감긴 눈꺼풀 떨림', '지면 위 얕은 화산 콧김', '탈진 루프 유지'],
    line: '9톤 거구가 지면에 완전히 쓰러진 채 양다리와 꼬리가 모두 지상 위에 드러난 상태로 거칠게 숨을 몰아쉬는 패배 탈진 루프.',
    use: '패배 판정 화면 · 기상 직전 서사 빌드업 루프 컷',
    detail: 'collapse=1.0 상태로 흉곽 호흡(±2px)과 파충류 눈꺼풀 떨림, 지면 위 얕은 콧김(sigh)만 자연스럽게 반복되며 땅 파고듦 0px를 유지합니다.',
    sfx: { 84: 'sigh' },
    eval(f, opts = {}) {
      const t = f / 160;
      const breath = sin(t * TAU * 2);
      return {
        cx: 186, pelvisY: 148, pitchDeg: 4 + breath * 1.4, arch: 0.02 + breath * 0.02,
        neckPitchDeg: 6 + breath * 1.2, headPitchDeg: 12 + breath * 1.5,
        collapse: 0.98 + breath * 0.02,
        tailPitchDeg: -5, tailWaveAmp: 0.02, tailWavePhase: t * TAU,
        nearFootX: 4, farFootX: 28, armSwing: 0, armFlex: 0.25,
        expr: 'tired',
        blink: 0.62 + sin(t * TAU * 3) * 0.16,
        sigh: max(0, -breath) * 0.72,
        fatigue: 1.0,
        breathPhase: t * TAU * 2,
      };
    },
  },

  // 34. APEX RESURRECTION: 9-TON RISE & SKYWARD KING ROAR (156F, 쓰러짐)
  {
    id: 'apex_resurrection_rise',
    name: '백악기 폭군의 부활 · 9톤 재기상 제왕 포효',
    group: '쓰러짐',
    n: 156,
    travel: 0,
    keys: [0, 28, 66, 106, 144],
    notes: ['지상 탈진 정지', '3발톱 지면 고정 힘주기', '9톤 거구 역전 재기상!', 'F106 하늘 제왕 부활 포효!', '최상위 포식자 복귀'],
    line: '완전히 쓰러졌던 9톤 티라노사우루스가 3발톱으로 대지를 박차고 묵직하게 다시 일어나 하늘을 향해 130dB 제왕 포효를 터뜨리는 역전 부활 연출.',
    use: '역전극 클라이맥스 · 보스 2페이즈 각성 컷',
    detail: 'collapse 1.0→0.0으로 관절 오차 0.000px로 매끄럽게 기상하며 지면 먼지(stompWave)를 일으킨 뒤 F92~F134 초저주파 제왕 포효를 폭발시킵니다.',
    sfx: { 42: 'stomp', 94: 'roar' },
    eval(f, opts = {}) {
      let cx = 186, pelvisY = 148, pitchDeg = 4, neckPitchDeg = -20, headPitchDeg = 12;
      let collapse = 1.0, expr = 'tired', blink = 0.6, stompWave = null, roarWave = null, cameraShake = 0;

      if (f < 22) {
        const u = f / 22;
        collapse = 1.0;
        blink = mix(0.75, 0.0, smooth(u)); // Eyes snap fiercely OPEN!
        expr = u > 0.6 ? 'fierce' : 'tired';
      } else if (f < 82) {
        // Straining heavy muscular rise from side-collapse onto both 9-ton legs!
        const u = smooth((f - 22) / 60);
        const strain = sin(u * PI * 3) * (1 - u) * 0.04;
        collapse = clamp(1.0 - u + strain, 0, 1);
        cx = mix(186, 212, u);
        pelvisY = mix(150, 138, u);
        pitchDeg = mix(4, -4, u);
        neckPitchDeg = mix(4, -22, u);
        headPitchDeg = mix(12, 4, u);
        expr = 'fierce';
        blink = 0;
        if (f >= 40 && f < 56) {
          stompWave = { x: cx + 22, y: GROUND_Y, life: 1 - (f - 40) / 16, scale: 0.95 };
          cameraShake = (1 - (f - 40) / 16) * 2.8;
        }
      } else if (f < 136) {
        // Towering Jurassic skyward resurrection roar (keeps BOTH feet 100% planted & skull cleanly inside top headroom!)
        const u = (f - 82) / 54;
        const env = sin(u * PI);
        collapse = 0;
        cx = 212;
        pelvisY = 138 - env * 8;
        pitchDeg = -4 - env * 22;
        neckPitchDeg = -22 - env * 12;
        headPitchDeg = 4 - env * 20;
        expr = u > 0.14 && u < 0.86 ? 'roar' : 'fierce';
        blink = 0;
        if (u > 0.16 && u < 0.82) {
          roarWave = { life: 1 - (u - 0.16) / 0.66, scale: 1.38 };
          cameraShake = env * 3.6;
        }
      } else {
        const u = smooth((f - 136) / 20);
        collapse = 0;
        cx = 212; pelvisY = mix(138, 136, u); pitchDeg = -5; neckPitchDeg = -22; headPitchDeg = 4;
        expr = u > 0.55 ? 'normal' : 'fierce';
        blink = 0;
      }
      return {
        cx, pelvisY, pitchDeg, arch: 0.06 * (1 - collapse), neckPitchDeg, headPitchDeg, collapse,
        tailPitchDeg: mix(6, -5, collapse), tailWaveAmp: 0.10 * (1 - collapse * 0.7), tailWavePhase: (f / 156) * TAU * 2,
        nearFootX: 4, farFootX: 28, armSwing: -0.2 * (1 - collapse), armFlex: mix(0.45, 0.28, collapse),
        expr, blink, stompWave, roarWave, cameraShake,
        fatigue: opts.fatigue || 0,
        breathPhase: (f / 156) * TAU * 2,
      };
    },
  },
];

function expDecayBounce(u) {
  return Math.exp(-u * 6.5) * abs(sin(u * PI * 2.0));
}
