// African Savanna Bull Elephant (Z Rank · 6,000 kg · 3.5m Shoulder · 2.2m Ivory Tusks) Core Motion Catalog
// Phase 1 (10 Core Motions) + Phase 2 (24 Extended Motions) = 34 Total Motions across 6 Filter Groups!
// Built from Line 1 to ALL 16 Distilled Invariants:
//   - Authentic African Bull Ethology: Flared ears on Trumpet/Mock-Charge vs Pinned-back ears & tucked trunk on Full Charge!
//   - Zero unintended foot floats, zero foot teleports, zero PPT FX, zero echo on 2.5D snap_turn!
//   - Ohtani-grade path-sampled Ivory-Gold Tusk Uppercut & Savanna-Wind Trunk Whip Ribbons!

import { buildElephantRig, asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './elephant-rig.js?v=20261221_092647_codex';
import { PHASE2_SHEETS, sampleElephantPhase2 } from './elephant-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, abs, pow } = Math;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '01 사바나 제왕' },
  { id: 'fierce', label: '02 머스트 노려봄' },
  { id: 'roar',   label: '03 110dB 트럼펫' },
  { id: 'charge', label: '04 분노 돌격' },
  { id: 'hurt',   label: '05 피격' },
  { id: 'tired',  label: '06 탈진' },
  { id: 'front',  label: '07 정면 위압' },
];

const BASE_SHEETS = [
  {
    id: 'idle',
    name: '6톤 사바나 제왕 경계 & 귀 부채질·코 스윙 호흡',
    group: '표현',
    n: 240,
    keys: [0, 66, 126, 178, 218],
    notes: ['6톤 사바나 경계', '거대 귀 부채질', '코끝 사바나 탐색', '코끝 콧바람', '자연 눈깜빡임'],
    line: '6,000kg 아프리카 수컷 코끼리의 위엄 있는 사바나 경계. 거대한 아프리카 대륙형 귀를 부채질하며 150kg 근육 코를 느긋하게 흔들고 코끝 콧구멍에서 숨결을 내뿜는다.',
    use: '티렉스·사자 10마리·하마 대치 오프닝 · 체급 소개 · 나레이션 배경 컷. 귀 전개/코 들기/지침/부위별 상처 슬라이더를 실시간 조합해 검수할 수 있다.',
    detail: '4.0초(240F) 비대칭 호흡(38% 들숨·8% 홀드·54% 날숨). 원화 실측 체적(어깨 최고점·안장형 등·배 59%)에 귀 부채질·6절 코 스플라인·슬레이트 눈꺼풀 깜빡임을 동기화했다.',
    sfx: [{ f: 168, kind: 'snort' }],
  },
  {
    id: 'trumpet_roar',
    name: '상아 거양·양귀 전개 110dB 트럼펫 포효 (시그니처)',
    group: '표현',
    n: 198,
    keys: [12, 46, 86, 134, 178],
    notes: ['체중 응축·고개 낮춤', '거대 양귀 최대 전개', '코 수직 거양 110dB 포효', '2.2m 상아 하늘 겨냥', '대지 울림 안착'],
    line: '아프리카 코끼리의 상징 — 거대한 양귀를 방패처럼 최대 폭으로 활짝 펼치고 150kg 코를 하늘로 S자 말아 올려 110dB 트럼펫 포효를 터뜨린다.',
    use: '체급 위압감 쇼케이스 · 티렉스(ZZ+)와의 1:1 페이스오프 오프닝 훅.',
    detail: 'F16~50 양귀 최대 전개(earFlare 1.18) + 코 하늘 거양(lift 1.24) → F64~136 개구 트럼펫(roar) & 실시간 코끝 궤적 연동 110dB 음향 파편 → F148~180 묵직한 복귀.',
    hit: 74,
    sfx: [{ f: 62, kind: 'trumpet' }, { f: 168, kind: 'stomp' }],
  },
  {
    id: 'sigh',
    name: '6톤 거구 깊은 한숨 & 코끝 먼지 콧바람',
    group: '표현',
    n: 216,
    keys: [14, 62, 108, 154, 194],
    notes: ['묵직한 흉곽 들숨', '어깨 최대 팽창', '코끝 긴 사바나 한숨', '거대 귀·코 처짐', '탈진 여운'],
    line: '혈투 끝에 6,000kg 흉곽이 무겁게 가라앉으며 늘어진 코끝 콧구멍과 벌어진 입에서 따뜻한 사바나 숨결 한숨이 피어오른다.',
    use: '장기전 소강 상태 · 체력 고갈 나레이션 · 지침 70~100% 연출 컷.',
    detail: '3.6초(216F) 깊은 흉부 팽창 후 F84~172 길고 묵직한 한숨 배출. 코끝 콧구멍에서 16비트 바이엘 4×4 숨결·먼지가 위로 떠오르며 빠르게 소거된다.',
    sfx: [{ f: 88, kind: 'sigh' }],
  },
  {
    id: 'walk',
    name: '6톤 기둥 4족 대지 진동 행진 (Amble Gait)',
    group: '이동',
    n: 144,
    keys: [0, 36, 72, 108, 132],
    notes: ['우뒷발→우앞발 추진', '거대 귀 리듬 스윙', '좌뒷발→좌앞발 추진', '기둥 발바닥 100% 접지', '사바나 행진 루프'],
    line: '지름 50cm 쿠션 발바닥으로 사바나 대지를 묵직하게 밟으며 나아가는 코끼리 고유의 앰블(Amble) 동측 보행.',
    use: '세렝게티 행진 · 티렉스/사자 무리 전열 접근 컷. 사바나 지면 스크롤과 100% 동기화했다.',
    detail: '2.4초(144F) 1보행 주기(총 112px 이동). 각 발은 74% 지면 지지·26% 낮은 스윙으로 공중 부유(float 0)와 미끄러짐을 차단했다.',
    travel: 112,
    sfx: [{ f: 14, kind: 'step' }, { f: 86, kind: 'step' }],
  },
  {
    id: 'charge',
    name: '시속 40km 6톤 탱크 폭주 돌진 (Full Charge)',
    group: '이동',
    n: 96,
    keys: [0, 24, 48, 72, 86],
    notes: ['귀 뒤로 밀착·코 수납', '2.2m 상아 수평 조준', '6톤 기둥 폭주 스텝', '적토 먼지 기둥 폭발', '연속 불도저 돌격'],
    line: '실제 공격 시 아프리카 수컷의 전투 태세 — 거대한 귀를 목 뒤로 딱 붙이고 코를 가슴 아래로 말아 보호한 채 2.2m 상아를 수평 창처럼 겨누고 시속 40km로 돌진!',
    use: '거리 급접근 · 사자 10마리 포위망 분쇄 · 티렉스 정면 충돌 돌격 루프.',
    detail: '1.6초(96F) 동안 2회 고속 추진(총 218px 이동). 실제 동물행동학 고증(earPin 0.92 + trunk curl -0.82 보호)과 지면 흙먼지·돌파편을 동기화했다.',
    travel: 218,
    sfx: [{ f: 6, kind: 'stomp' }, { f: 30, kind: 'stomp' }, { f: 54, kind: 'stomp' }, { f: 78, kind: 'stomp' }],
  },
  {
    id: 'snap_turn',
    name: '2.5D 사바나 초고속 급선회 (33각 3D · 양귀 90° 전개)',
    group: '이동',
    n: 108,
    keys: [0, 20, 44, 66, 94],
    notes: ['우측 경계 응축', '45° 3D 선회 돌입', '90° 정면 양귀·쌍상아 위압', '180° 완전 역전', '6톤 사바나 급제동'],
    line: '배후 기습에 반응해 6,000kg 거구와 33각도 무잔상 실사 두상, 양쪽 거대 귀, 2.2m 쌍상아가 0°→45°→90°→180°로 입체 회전하는 압도적 2.5D 급선회.',
    use: '100:1 · 사자 10마리 포위전 배후 견제 · 90° 정면 돌격 위협 썸네일 하이라이트 컷.',
    detail: '무고스트 5키프레임(0°·45°·90°·135°·180°) 33각 두상 + 3D 쌍귀·쌍상아·6절 코 원근 투영. 잔상 0(echo=0)으로 60fps 선명도를 극대화했다.',
    sfx: [{ f: 18, kind: 'step' }, { f: 44, kind: 'trumpet' }, { f: 68, kind: 'skid' }],
  },
  {
    id: 'tusk_gore_uppercut',
    name: '2.2m 상아 하단 찔러 하늘로 퍼올리기 (시그니처 필살기)',
    group: '공격',
    n: 132,
    keys: [14, 42, 56, 68, 114],
    notes: ['머리·상아 지면 낮춤', '목·어깨 최대 응축', '7F 2.2m 상아 하늘 강타', '4F 히트스톱 황금 섬광', '6톤 대지 안착'],
    line: '하마·코뿔소·자동차를 종잇장처럼 하늘로 날려버리는 2.2m 상아 어퍼컷. 지면 가까이 숙였다가 6톤 목·어깨 근육으로 폭발적으로 퍼올린다.',
    use: '티렉스 복부 카운터 · 하마/코뿔소 결정타 띄우기 · 쇼츠 핵심 임팩트 컷.',
    detail: 'F12~44 깊은 저자세 상아 장전 → F46~56 10F 폭발적 수직 퍼올리기 + 실좌표 추적 3단 황금·상아 오타니 리본 + 4F 히트스톱 → F90~118 안정 복귀.',
    hit: 56,
    sfx: [{ f: 48, kind: 'slash' }, { f: 56, kind: 'pop' }, { f: 58, kind: 'trumpet' }],
  },
  {
    id: 'trunk_whip_slam',
    name: '150kg 근육 코 채찍 횡타 & 지면 분쇄 강타',
    group: '공격',
    n: 126,
    keys: [12, 38, 52, 64, 108],
    notes: ['코 머리 위 높게 감기', '어깨 토크 장전', '6F 150kg 근육 코 강타', '대지 균열·적토 폭발', '코 스윙 복귀'],
    line: '4만 개 근육 다발로 이뤄진 150kg 거대 코를 머리 위로 말아 올렸다가 채찍처럼 내리꽂아 대지를 가르는 파괴적 코 강타.',
    use: '인간 100명·사자 무리 광역 소탕 · 근접 기절 콤보 시동기.',
    detail: 'F12~40 코 최상단 감아 장전(lift 1.25) → F42~52 초고속 하향 채찍 스냅(lift -0.45) + 코끝 궤적 3단 바람 리본 + F52 지면 균열·돌파편 폭발.',
    hit: 52,
    sfx: [{ f: 44, kind: 'slash' }, { f: 52, kind: 'stomp' }, { f: 53, kind: 'pop' }],
  },
  {
    id: 'titan_stomp_crush',
    name: '2족 반기립 → 6톤 양앞발 수직 대지 분쇄 짓밟기',
    group: '공격',
    n: 126,
    keys: [12, 42, 54, 64, 108],
    notes: ['뒷기둥 체중 고정', '상체 거양·양앞발 들어올림', '최고점 6톤 위압 정지', 'F64 대지 분쇄 강착지', '지진 여진 복귀'],
    line: '거대한 앞가슴과 양앞발을 공중으로 끌어올린 뒤 6,000kg 전 체중을 수직으로 떨어뜨려 사바나 암반을 산산조각 내는 Z등급 최강 짓밟기.',
    use: '다운된 티렉스/사자 마무리 · 6톤 파괴력 도해 하이라이트 컷.',
    detail: 'F16~48 뒷다리 100% 지면 고정 + 반기립(rear 0.68) → F52~64 폭발적 중력 강하 → F64 초대형 대지 균열·바위 파편(shatter)·카메라 지진 쉐이크.',
    hit: 64,
    sfx: [{ f: 38, kind: 'trumpet' }, { f: 64, kind: 'stomp' }, { f: 65, kind: 'pop' }],
  },
  {
    id: 'hit_tired',
    name: '티렉스급 정면 강타 피격 반동 & 6톤 탈진',
    group: '반응',
    n: 168,
    keys: [8, 22, 44, 96, 144],
    notes: ['사바나 대치', '정면 강타 움찔', '4기둥 슬라이드 버팀', '거친 코끝 헐떡임', '지친 귀·코 처짐'],
    line: '티렉스급 치명타를 이마와 앞가슴에 맞고 반 보 밀려나며 움찔한 뒤, 무거운 귀와 코를 늘어뜨리며 거칠게 숨을 몰아쉬는 반응 동작.',
    use: '티렉스 1:1 혈투 누적 피해 · 부위별 상처 65~100% 연동 컷.',
    detail: 'F18~34 피격 반동(hurt 눈 질끈·히트플래시·지면 슬라이드 먼지) → F54~158 tired 탈진 표정 & 코끝 바이엘 4×4 거친 숨결.',
    hit: 20,
    sfx: [{ f: 20, kind: 'stomp' }, { f: 80, kind: 'sigh' }],
  },
];

export const SHEETS = [...BASE_SHEETS, ...PHASE2_SHEETS];

function blinkPulse(f, at, dur = 9) {
  const u = (f - at) / dur;
  return (u >= 0 && u <= 1) ? sin(u * PI) : 0;
}

// Smooth 4-leg African Elephant Amble Gait (74% ground duty -> ZERO foot float, rock-solid heavy mass!)
export function elephantAmbleLeg(phase, stride, liftH) {
  const u = ((phase % 1) + 1) % 1;
  const duty = 0.74;
  if (u < duty) {
    const s = u / duty; // 0..1 grounded push back
    return { dx: mix(stride * 0.5, -stride * 0.5, s), lift: 0, toePitch: 0 };
  }
  const s = (u - duty) / (1 - duty); // 0..1 swing forward
  return {
    dx: mix(-stride * 0.5, stride * 0.5, smooth(s)),
    lift: sin(s * PI) * liftH,
    toePitch: sin(s * PI) * 0.14,
  };
}

// High-speed 40km/h Bulldozer Charge Gait (heavy rolling bounce, fast grounded drive!)
export function elephantChargeLeg(phase, stride, liftH) {
  const u = ((phase % 1) + 1) % 1;
  const duty = 0.56;
  if (u < duty) {
    const s = u / duty;
    return { dx: mix(stride * 0.52, -stride * 0.48, s), lift: 0, toePitch: 0 };
  }
  const s = (u - duty) / (1 - duty);
  return {
    dx: mix(-stride * 0.48, stride * 0.52, smooth(s)),
    lift: sin(s * PI) * liftH,
    toePitch: sin(s * PI) * 0.22,
  };
}

export function sampleElephantPose(sheet, f, opts = {}) {
  const id = typeof sheet === 'string' ? sheet : sheet.id;
  const baseFat = opts.tired ? Math.max(0.76, (opts.fatigue || 0) / 100) : clamp((opts.fatigue || 0) / 100, 0, 1);
  const userCrouch = clamp((opts.crouch || 0) / 100, 0, 1);
  const userEarFlare = (opts.earFlare !== undefined && opts.earFlare !== null) ? (opts.earFlare / 100) : null;
  const userTrunkLift = (opts.trunkLift !== undefined && opts.trunkLift !== null) ? ((opts.trunkLift - 30) / 70) : null;
  const userHeadPitch = ((opts.headPitchDeg || 0) * PI) / 180;
  const userArch = opts.archOffset || 0;
  const dmg = opts.damage || null;

  // Dispatch Phase 2 motions cleanly first!
  const p2 = sampleElephantPhase2(id, f, { baseFat, userCrouch, userHeadPitch, userArch, dmg });
  let s = p2;

  if (!s) {
    if (id === 'idle') {
      const ph = f / 240;
      const br = asymBreath(ph * 2);
      const sniff = win(f, 108, 124, 152, 168);
      const earWave = sin(ph * PI * 4) * 0.45 + sin(ph * PI * 6) * 0.20;
      const blink = max(blinkPulse(f, 206, 9), blinkPulse(f, 88, 8));
      const steamAmt = max(clamp(-br * 0.55 + baseFat * 0.65, 0, 1) * (0.28 + baseFat * 0.72), win(f, 162, 174, 198, 212) * 0.85);
      s = {
        cx: 214,
        crouch: userCrouch,
        breath: br,
        bellyLag: asymBreath(ph * 2 - 0.08),
        bodyDrop: br * -1.4 + baseFat * 2.0,
        pitch: br * -0.012 + baseFat * 0.016,
        arch: userArch + br * 0.06,
        headPitch: userHeadPitch - sniff * 0.10 + sin(ph * PI * 2) * 0.03 + baseFat * 0.08,
        earFlare: (userEarFlare !== null ? userEarFlare : 0.24) + max(0, earWave) * 0.18,
        earFlap: earWave,
        earPin: 0,
        trunk: {
          lift: (userTrunkLift !== null ? userTrunkLift : (0.04 + sniff * 0.16 - baseFat * 0.12)),
          curl: 0.44 + sin(ph * PI * 4) * 0.14 - baseFat * 0.15,
          reach: 1.0 + sniff * 0.08,
          sway: sin(ph * PI * 2) * 0.24,
          whip: 0,
        },
        expression: baseFat > 0.62 ? 'tired' : 'normal',
        blink,
        steam: steamAmt,
        breathPhase: (ph * 2) % 1,
        tailWag: sin(ph * PI * 4) * 0.35,
      };
    } else if (id === 'trumpet_roar') {
      const wind = win(f, 8, 26, 44, 62);
      const peak = win(f, 44, 66, 134, 166);
      const stomp = win(f, 162, 170, 176, 190);
      const vib = peak > 0.2 ? sin(f * 1.15) * 0.024 * peak : 0;
      const cx = 212;
      const dust = stomp > 0.15 ? [{ x: cx + 52, y: GROUND_Y, size: 1.15, life: clamp((184 - f) / 20, 0, 1) }] : [];
      s = {
        cx,
        crouch: wind * 0.22,
        rear: 0, // ALL 4 massive 6-ton pillars stay planted ROCK-SOLID on ground during trumpet roar!
        bodyDrop: wind * 6.5 - peak * 2.0 + stomp * 4.0,
        pitch: wind * 0.06 - peak * 0.09 + vib * 0.4,
        neckPitch: wind * 0.12 - peak * 0.22,
        headPitch: userHeadPitch + wind * 0.14 - peak * 0.34 + vib,
        earFlare: 0.28 + peak * 0.96, // HUGE African battle-shield ear spread!
        earFlap: peak > 0.3 ? sin(f * 0.35) * 0.28 * peak : 0,
        earPin: 0,
        trunk: {
          lift: -0.14 * wind + peak * 1.12, // Iconic sky-high S-curved trumpet hoist cleanly inside frame!
          curl: 0.35 + peak * 0.74,
          reach: 1.0 + peak * 0.12,
          sway: vib * 2.2,
          whip: peak * 0.18,
        },
        expression: peak > 0.26 ? 'roar' : (wind > 0.2 ? 'fierce' : 'normal'),
        roarWave: peak > 0.35 ? { life: clamp(1 - ((f - 62) % 26) / 26, 0, 1), scale: 1.18 } : null,
        stompWave: f >= 166 && f <= 192 ? { x: cx + 48, y: GROUND_Y, life: clamp((192 - f) / 26, 0, 1), scale: 0.95 } : null,
        // Brief regal onset blast ONLY (8F, ZERO 32F continuous trumpet jitter!)
        shake: (f >= 64 && f <= 71) ? { x: sin(f * 2.2) * 2.2, y: cos(f * 2.7) * 1.6 } : null,
        dust,
        tailWag: peak * 0.8,
      };
    } else if (id === 'sigh') {
      const inhale = win(f, 8, 56, 72, 92);
      const exhale = win(f, 76, 98, 166, 204);
      const blink = blinkPulse(f, 128, 18);
      s = {
        cx: 214,
        crouch: exhale * 0.18,
        breath: inhale * 1.15 - exhale * 1.05,
        bodyDrop: -inhale * 3.5 + exhale * 6.5,
        pitch: -inhale * 0.03 + exhale * 0.055,
        neckPitch: exhale * 0.16,
        headPitch: userHeadPitch - inhale * 0.08 + exhale * 0.22,
        earFlare: 0.16 - exhale * 0.10,
        earFlap: -exhale * 0.25,
        trunk: {
          lift: 0.06 * inhale - exhale * 0.28,
          curl: 0.42 - exhale * 0.32,
          reach: 1.02 + exhale * 0.06,
          sway: sin(f * 0.05) * 0.08,
          whip: 0,
        },
        expression: exhale > 0.22 ? 'tired' : 'normal',
        blink,
        sigh: exhale,
        steam: exhale * 0.85,
        breathPhase: clamp((f - 80) / 115, 0, 1),
        fatigue: Math.max(baseFat, exhale * 0.72),
      };
    } else if (id === 'walk') {
      const cx = 214;
      const worldX = (t) => pulsedWorldX(t, 144, 102, 0.16, 0.18, 2);
      // Real Elephant Amble phase offsets: LH(0.00) -> LF(0.24) -> RH(0.50) -> RF(0.74), 0.00px stance slip!
      const fLH = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -38, period: 144, phaseOffset: 0.00, stanceFrac: 0.68, liftH: 11, toeScale: 0.14 });
      const fLF = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 144, phaseOffset: 0.24, stanceFrac: 0.68, liftH: 11, toeScale: 0.14 });
      const fRH = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -52, period: 144, phaseOffset: 0.50, stanceFrac: 0.68, liftH: 11, toeScale: 0.14 });
      const fRF = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  44, period: 144, phaseOffset: 0.74, stanceFrac: 0.68, liftH: 11, toeScale: 0.14 });
      const feet = [fLH, fLF, fRH, fRF];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 0.85);
      const c2F = Math.max(0, ...[fLF, fRF].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
      const c2H = Math.max(0, ...[fLH, fRH].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
      const c2M = Math.max(c2F, c2H);
      const ph = f / 144;
      const weightDip = c2F * 1.8 + c2H * 1.1;
      s = {
        cx,
        scrollX: worldX(f),
        bodyDrop: weightDip + sin(ph * PI * 4) * 1.0 + baseFat * 1.8,
        bellyLag: sin((ph - 0.04) * PI * 4) * 1.5 + c2M * 1.5,
        pitch: c2F * 0.015 - c2H * 0.011 + sin(ph * PI * 4 - 0.6) * 0.012,
        arch: userArch + sin(ph * PI * 4) * 0.05 - c2M * 0.04,
        headPitch: userHeadPitch + c2F * 0.032 + sin(ph * PI * 2 - 0.4) * 0.032,
        earFlare: 0.25 + sin(ph * PI * 2) * 0.10,
        earFlap: sin(ph * PI * 2 + 0.5) * 0.48,
        trunk: {
          lift: 0.06 + sin(ph * PI * 2) * 0.07 - c2F * 0.04,
          curl: 0.42 + sin(ph * PI * 2 - 0.5) * 0.12,
          reach: 1.0,
          sway: sin(ph * PI * 2) * 0.34,
          whip: 0,
        },
        feet,
        expression: baseFat > 0.65 ? 'tired' : 'normal',
        blink: blinkPulse(f, 92, 8),
        steam: baseFat > 0.3 ? baseFat * 0.6 : 0.16,
        tailWag: sin(ph * PI * 2) * 0.55,
        dust: imp.dust,
      };
    } else if (id === 'charge') {
      // 6,000kg SEISMIC TANK CHARGE: 2 heavy paired-piston cycles (48F each = 4 thunderous "쿵! 쿵! 쿵! 쿵!" impacts!)
      // Pulsed worldX surges on hind thrust (0.18) and bites hard on front pillar slam (0.48), with 0.00px foot slip!
      const cx = 220;
      const worldX = (t) => pulsedWorldX(t, 48, 108, 0.34, 0.20, 2);
      const fLH = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -40, period: 48, phaseOffset: 0.00, stanceFrac: 0.46, liftH: 19, toeScale: 0.22 });
      const fRH = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: 48, phaseOffset: 0.08, stanceFrac: 0.46, liftH: 19, toeScale: 0.22 });
      const fLF = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 48, phaseOffset: 0.46, stanceFrac: 0.46, liftH: 21, toeScale: 0.24 });
      const fRF = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  44, period: 48, phaseOffset: 0.54, stanceFrac: 0.46, liftH: 21, toeScale: 0.24 });
      const feet = [fLH, fLF, fRH, fRF];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.48);
      // Delayed +3F belly inertia shock for 6-ton barrel weight!
      const fLag = f - 3;
      const lagLF = worldLockedCyclicFoot(fLag, worldX, { cx, restOffset: 56, period: 48, phaseOffset: 0.46, stanceFrac: 0.46, liftH: 21 });
      const lagRF = worldLockedCyclicFoot(fLag, worldX, { cx, restOffset: 44, period: 48, phaseOffset: 0.54, stanceFrac: 0.46, liftH: 21 });
      const lagImpact = max(lagLF.impact, lagRF.impact);

      const ph = (f % 48) / 48;
      // Sharp asymmetric 6-ton impact compression ("쿵!") on touchdown vs explosive upward drive on push-off!
      const thudDrop = imp.frontImpact * 8.6 + imp.hindImpact * 4.4 - imp.hindPush * 3.4;
      const hitStompX = fRF.impact >= fLF.impact ? fRF.x : fLF.x;
      s = {
        cx,
        scrollX: worldX(f),
        crouch: 0.16 + imp.frontImpact * 0.16,
        bodyDrop: 2.2 + thudDrop,
        bellyLag: lagImpact * 5.2 - imp.hindPush * 2.0,
        pitch: 0.045 + imp.frontImpact * 0.068 - imp.hindImpact * 0.042,
        neckPitch: 0.06 + imp.frontImpact * 0.055,
        headPitch: userHeadPitch + 0.14 + imp.frontImpact * 0.075 - imp.hindPush * 0.035,
        earFlare: 0.08,
        earPin: 0.94, // Authentic African Bull battle charge: EARS PINNED FLAT BACK!
        earFlap: 0,
        trunk: {
          lift: -0.08 - imp.frontImpact * 0.06,
          curl: -0.84,
          reach: 0.88,
          sway: sin(ph * PI * 2) * 0.08,
          whip: 0,
        },
        feet,
        expression: 'charge',
        echo: clamp(0.18 + imp.hindPush * 0.48, 0, 0.55),
        steam: 0.65,
        stompWave: imp.frontImpact > 0.24 ? { x: hitStompX, y: GROUND_Y, life: imp.frontImpact, scale: 1.05 } : null,
        // Crisp landing-synchronized vertical seismic thud (NOT continuous noisy buzz!)
        shake: imp.maxImpact > 0.22
          ? { x: (f % 2 === 0 ? 1 : -1) * imp.maxImpact * 2.2, y: imp.frontImpact * 4.6 + imp.hindImpact * 2.4 }
          : null,
        tailWag: 0.7,
        dust: imp.dust,
      };
    } else if (id === 'snap_turn') {
      // INVARIANT #13: ZERO ECHO (`echo = 0`), true 2.5D cylindrical turnaround 0° -> 45° -> 90° -> 180°!
      const crouchIn = win(f, 6, 18, 28, 42);
      const turnT = ramp(f, 20, 68);
      const yaw = turnT * PI;
      const yawVel = (f >= 20 && f <= 68) ? sin(turnT * PI) * 0.16 : 0;
      const brake = win(f, 62, 72, 84, 102);
      const frontPeak = sin(yaw);
      const dust = [];
      if (f >= 60 && f <= 94) {
        const life = clamp((94 - f) / 34, 0, 1);
        dust.push({ x: 175, y: GROUND_Y, size: 1.35, life });
        dust.push({ x: 255, y: GROUND_Y, size: 1.25, life });
      }
      s = {
        cx: 218 - brake * 6,
        crouch: crouchIn * 0.28 + brake * 0.16,
        yaw,
        yawVel,
        echo: 0, // Strictly ZERO echo on 2.5D turnaround!
        bodyDrop: crouchIn * 5.0 + brake * 3.5,
        pitch: crouchIn * 0.04 - frontPeak * 0.04,
        headPitch: userHeadPitch - frontPeak * 0.08,
        earFlare: 0.35 + frontPeak * 0.90 + brake * 0.25, // Giant twin ears fan HUGE at 90° dead-front!
        earFlap: frontPeak * 0.25,
        earPin: 0,
        trunk: {
          lift: 0.14 + frontPeak * 0.42,
          curl: 0.46 + frontPeak * 0.32,
          reach: 1.0,
          sway: -yawVel * 2.4,
          whip: 0,
        },
        feet: [
          { dxLocal: -sin(yaw) * 8,  dzLocal: 0, lift: sin(turnT * PI) * 10 },
          { dxLocal:  sin(yaw) * 10, dzLocal: 0, lift: sin(clamp(turnT * 1.4, 0, 1) * PI) * 14 },
          { dxLocal:  sin(yaw) * 8,  dzLocal: 0, lift: sin(clamp((turnT - 0.25) * 1.4, 0, 1) * PI) * 12 },
          { dxLocal: -sin(yaw) * 10, dzLocal: 0, lift: sin(turnT * PI) * 8 },
        ],
        expression: 'fierce',
        roarWave: frontPeak > 0.78 ? { life: clamp(1 - (abs(f - 44) / 14), 0, 1), scale: 0.95 } : null,
        steam: 0.45,
        dust,
      };
    } else if (id === 'tusk_gore_uppercut') {
      // SIGNATURE 2.2m TUSK UPPERCUT GORE + Zero-slip world-pinned step & Ohtani 3-Layer Golden-Ivory Ribbon!
      const cxAt = (t) => {
        const w = ramp(t, 8, 42) * (1 - ramp(t, 44, 52));
        const st = ramp(t, 44, 56);
        const h = 1 - ramp(t, 68, 108);
        return 210 + st * 22 * h - w * 8;
      };
      const worldX = (t) => cxAt(t) - 210;
      const wind = ramp(f, 8, 42) * (1 - ramp(f, 44, 52));
      const strike = ramp(f, 44, 56);
      const hold = 1 - ramp(f, 68, 108);
      const upPhase = strike * hold;
      const cx = cxAt(f);
      const inSwipe = f >= 44 && f <= 66;
      const apex = win(f, 54, 56, 60, 66);
      const stompImpact = f >= 54 && f <= 84;
      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [], -40),
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 43, landF: 55, pinF: 58, bias: 6, liftH: 15 },
          { liftF: 84, landF: 102, pinF: 112, bias: 0, liftH: 10 },
        ], 56),
        worldLockedScheduledFoot(f, worldX, cx, [], -54),
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 45, landF: 57, pinF: 58, bias: 8, liftH: 14 },
          { liftF: 90, landF: 108, pinF: 112, bias: 0, liftH: 10 },
        ], 44),
      ];
      s = {
        cx,
        crouch: wind * 0.36,
        rear: 0, // Rock-solid 4-pillar ground drive powering the 2.2m upward tusk gore!
        bodyDrop: wind * 9.0 - upPhase * 2.5,
        pitch: wind * 0.10 - upPhase * 0.10,
        neckPitch: wind * 0.26 - upPhase * 0.32,
        headPitch: userHeadPitch + wind * 0.44 - upPhase * 0.52, // Sweeps 2.2m tusks skyward!
        earFlare: 0.25 + upPhase * 0.95,
        earPin: wind * 0.65,
        trunk: {
          lift: -0.22 * wind + upPhase * 1.08,
          curl: -0.55 * wind + upPhase * 0.80,
          reach: 0.95 + upPhase * 0.14,
          sway: 0,
          whip: upPhase * 0.35,
        },
        feet,
        expression: upPhase > 0.25 ? 'roar' : (wind > 0.15 ? 'charge' : 'normal'),
        tuskSpark: apex,
        swipeTrail: inSwipe ? { mode: 'tusk', f0: 44, f1: 64, span: 9, life: clamp((68 - f) / 14, 0, 1), apex, dir: -0.65, scale: 1.25 } : null,
        rockShards: stompImpact ? [{ x: cx + 96, y: GROUND_Y - 36, f0: 55, dur: 26, n: 14, ang: -1.1, spread: 1.2, scale: 1.1 }] : null,
        shake: apex > 0.2 ? { x: sin(f * 3.1) * 6 * apex, y: cos(f * 2.7) * 5 * apex } : null,
        dust: stompImpact ? [{ x: cx + 52, y: GROUND_Y, size: 1.35, life: clamp((84 - f) / 30, 0, 1) }] : [],
        echo: win(f, 46, 50, 56, 62) * 0.52,
      };
    } else if (id === 'trunk_whip_slam') {
      // 150kg Muscular Trunk overhead coil -> supersonic slam onto savanna earth (world-pinned 4 pillars!)
      const wind = ramp(f, 8, 38) * (1 - ramp(f, 40, 48));
      const slam = ramp(f, 40, 52) * (1 - ramp(f, 68, 108));
      const cx = 212 + slam * 14 - wind * 6;
      const inSwipe = f >= 40 && f <= 62;
      const apex = win(f, 50, 52, 56, 62);
      s = {
        cx,
        crouch: slam * 0.28,
        rear: 0, // Rock-solid 4-pillar ground stance powering the 150kg trunk whip slam!
        bodyDrop: -wind * 2.0 + slam * 8.0,
        pitch: -wind * 0.06 + slam * 0.10,
        neckPitch: -wind * 0.18 + slam * 0.24,
        headPitch: userHeadPitch - wind * 0.28 + slam * 0.34,
        earFlare: 0.30 + wind * 0.72 + slam * 0.50,
        trunk: {
          lift: wind * 1.24 - slam * 0.46, // Overhead sky coil -> slams straight into savanna bedrock!
          curl: wind * 0.92 + slam * 0.10,
          reach: 1.0 + slam * 0.30,
          sway: 0,
          whip: win(f, 40, 46, 54, 64) * 1.15,
        },
        feet: pinInPlaceFeet(212, [-40, 56, -54, 44]),
        expression: (wind > 0.2 || slam > 0.2) ? 'charge' : 'normal',
        swipeTrail: inSwipe ? { mode: 'trunk', f0: 40, f1: 60, span: 8, life: clamp((64 - f) / 14, 0, 1), apex, dir: 0.75, scale: 1.2 } : null,
        stompWave: f >= 52 && f <= 84 ? { x: cx + 114, y: GROUND_Y, life: clamp((84 - f) / 32, 0, 1), scale: 1.25, shatter: true } : null,
        shake: f >= 52 && f <= 66 ? { x: sin(f * 3.5) * 5.5, y: cos(f * 3.1) * 5.5 } : null,
      };
    } else if (id === 'titan_stomp_crush') {
      // Semi-bipedal 6-Ton Vertical Bedrock Crush! Hind pillars pinned to world ground, front pillars rise high then smash down!
      const rise = ramp(f, 12, 46) * (1 - ramp(f, 52, 64));
      const crash = win(f, 60, 64, 72, 92);
      const cx = 212 + crash * 8;
      const rearAmt = rise * 0.68;
      s = {
        cx,
        rear: rearAmt,
        crouch: crash * 0.34,
        bodyDrop: crash * 9.5,
        pitch: -rise * 0.08 + crash * 0.09,
        neckPitch: -rise * 0.16 + crash * 0.14,
        headPitch: userHeadPitch - rise * 0.24 + crash * 0.22,
        earFlare: 0.28 + rise * 0.95 + crash * 0.40,
        trunk: {
          lift: rise * 1.08 - crash * 0.22,
          curl: rise * 0.85 + crash * 0.15,
          reach: 1.0,
          sway: 0,
          whip: 0,
        },
        feet: pinInPlaceFeet(212, [-40, 56, -54, 44]),
        paws: rise > 0.04 ? [
          { x: cx + 76, y: GROUND_Y - 34 - rise * 28, weight: rise, ang: 0.22 },
          { x: cx + 56, y: GROUND_Y - 28 - rise * 32, weight: rise, ang: 0.28 },
        ] : null,
        expression: rise > 0.22 ? 'roar' : (crash > 0.15 ? 'charge' : 'normal'),
        stompWave: f >= 63 && f <= 98 ? { x: cx + 48, y: GROUND_Y, life: clamp((98 - f) / 35, 0, 1), scale: 1.48, shatter: true } : null,
        shake: f >= 63 && f <= 80 ? { x: sin(f * 3.2) * 7.5 * (1 - (f - 63) / 18), y: cos(f * 2.9) * 8.0 * (1 - (f - 63) / 18) } : null,
        roarWave: rise > 0.65 ? { life: clamp(1 - (abs(f - 44) / 16), 0, 1), scale: 1.05 } : null,
      };
    } else if (id === 'hit_tired') {
      const cxAt = (t) => 216 - (ramp(t, 18, 42) * (1 - ramp(t, 130, 164))) * 18;
      const worldX = (t) => cxAt(t) - 216;
      const hit = win(f, 16, 21, 28, 42);
      const pant = ramp(f, 44, 62) * (1 - ramp(f, 152, 166));
      const br = asymBreath((f % 44) / 44);
      const cx = cxAt(f);
      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 18, landF: 32, pinF: 42, liftH: 8 },
          { liftF: 132, landF: 150, pinF: 164, liftH: 8 },
        ], -40, { dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 20, landF: 36, pinF: 42, liftH: 10 },
          { liftF: 138, landF: 156, pinF: 164, liftH: 9 },
        ], 56, { dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 24, landF: 40, pinF: 42, liftH: 8 },
          { liftF: 142, landF: 158, pinF: 164, liftH: 8 },
        ], -54, { dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [
          { liftF: 22, landF: 38, pinF: 42, liftH: 11 },
          { liftF: 146, landF: 162, pinF: 164, liftH: 9 },
        ], 44, { dir: -1 }),
      ];
      const dust = f >= 18 && f <= 46 ? [{ x: cx + 46, y: GROUND_Y, size: 1.15, life: clamp((46 - f) / 28, 0, 1) }] : [];
      s = {
        cx,
        crouch: hit * 0.18 + pant * 0.16,
        bodyDrop: hit * 5.0 + pant * 4.5 + br * -1.4,
        pitch: -hit * 0.08 + pant * 0.04,
        neckPitch: -hit * 0.14 + pant * 0.14,
        headPitch: userHeadPitch - hit * 0.26 + pant * 0.20,
        earFlare: 0.18 + hit * 0.45 - pant * 0.10,
        earFlap: -hit * 0.55 - pant * 0.25,
        trunk: {
          lift: hit * 0.28 - pant * 0.24,
          curl: 0.35 - pant * 0.28,
          reach: 1.0,
          sway: -hit * 0.45,
          whip: hit * 0.5,
        },
        feet,
        expression: hit > 0.2 ? 'hurt' : (pant > 0.2 ? 'tired' : 'normal'),
        hitFlash: win(f, 18, 20, 22, 27),
        fatigue: Math.max(baseFat, pant * 0.82),
        steam: pant * 0.78,
        sigh: pant > 0.5 ? (sin(f * 0.12) * 0.5 + 0.5) * 0.55 : 0,
        dust,
      };
    } else {
      s = { cx: 214 };
    }
  }

  // Apply explicit UI expression override if not 'auto'
  const finalExpr = (opts.expr && opts.expr !== 'auto') ? opts.expr : (s.expression || 'normal');
  const finalFat = clamp(Math.max(baseFat, s.fatigue || 0), 0, 1);

  return buildElephantRig({
    ...s,
    f,
    expression: finalExpr,
    fatigue: finalFat,
    crouch: clamp(Math.max(userCrouch, s.crouch || 0), 0, 1),
    earFlare: userEarFlare !== null && id === 'idle' ? userEarFlare : (s.earFlare ?? 0.24),
    arch: (s.arch ?? 0) + (id !== 'idle' ? userArch : 0),
    damage: dmg,
  });
}
