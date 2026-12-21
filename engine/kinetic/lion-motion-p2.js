// African Male Lion (X+ Rank · 220 kg · Serengeti King) Phase 2 Expansion — +24 Signature Motions (11~34, Total 34!)
// Built from Line 1 to ALL 13 Distilled Quality Invariants:
//   - 표현 (+4): 11 flehmen_scent · 12 territory_stomp · 13 king_rear_roar · 14 mane_groom_paw
//   - 이동 (+5): 15 pride_circle · 16 spring_backstep · 17 dust_brake_skid · 18 kopje_vault · 19 ambush_zero100
//   - 수변 (+3): 20 mara_river_swim · 21 mane_body_shake (3D headYaw+bodyTwist!) · 22 river_ambush_lunge
//   - 공격 (+6): 23 king_power_hook (Ohtani ribbon!) · 24 buffalo_slam · 25 savanna_low_sweep · 26 pin_and_clamp · 27 pivot_ohtani_whip · 28 prey_back_drag
//   - 반응 (+3): 29 mane_armor_tank (Lion exclusive!) · 30 injured_limp · 31 crowd_dominate
//   - 쓰러짐 (+3): 32 collapse_fall · 33 down_exhaust · 34 king_rise_roar

import { asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './lion-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, pow, abs } = Math;

function track(keys) {
  const slopes = keys.map((r, i) => r.map((v, j) => {
    if (j === 0 || i === 0 || i === keys.length - 1) return 0;
    const p = keys[i - 1], nx = keys[i + 1];
    const a = (v - p[j]) / (r[0] - p[0]);
    const b = (nx[j] - v) / (nx[0] - r[0]);
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  }));
  return (f) => {
    let i = 0;
    while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
    const p = keys[i], q = keys[i + 1];
    const d = q[0] - p[0] || 1;
    const t = clamp((f - p[0]) / d, 0, 1);
    const w = t * t * (3 - 2 * t);
    const out = [];
    for (let j = 1; j < p.length; j++) {
      out.push(p[j] + (q[j] - p[j]) * w + d * t * (1 - t) * ((1 - t) * slopes[i][j] - t * slopes[i + 1][j]));
    }
    return out;
  };
}

// 21. mane_body_shake — Heavy feline 3D torsional traveling-wave shake: [f, headYaw(rad), rollPhase, bodyDropAdd]
// Head -> shaggy mane -> shoulders -> spine arch -> hindquarters -> tail wave! (ZERO frozen statue torso!)
const LION_BODY_SHAKE_TRACK = track([
  [0,    0.00,  0.00, 0.0],
  [14,   0.00,  0.00, 4.2], // Lower shoulders & brace wide stance before shake
  [25,   1.56,  1.57, 5.4], // +90° dead-front heavy mane whip #1!
  [36,  -0.44,  3.14, 1.0], // -25° far-side counter-roll #1
  [47,   1.64,  4.71, 5.8], // +94° peak centrifugal water-shedding whip #2!
  [58,  -0.46,  6.28, 0.8], // -26° far-side counter-roll #2
  [69,   1.44,  7.85, 4.4], // +83° strong whip #3
  [80,  -0.34,  9.42, 1.4], // -19° damped far roll #3
  [91,   0.78, 10.99, 2.4], // +45° deceleration
  [102, -0.10, 12.20, 0.6],
  [112,  0.00, 12.56, 0.0],
  [126,  0.00, 12.56, 0.0],
]);

// 23. king_power_hook — Single-paw 420kgf Ohtani-grade crescent finisher cleanly BELOW roaring chin: [f, nDx, nDy, nAng]
const LION_POWER_HOOK_TRACK = track([
  [0,   18,  38,  0.14],
  [14,  -6,  34,  0.95],  // Rise & begin deep hip-slot coil
  [24, -26,  32,  1.38],  // Deep slot load behind hip!
  [29,  12,  54,  0.86],  // Wide low open-air scoop launch!
  [33,  62,  44,  0.30],  // Blinding crescent acceleration!
  [36,  84,  22, -0.14],  // APEX 420kgf IMPACT cleanly BELOW roaring chin!
  [41,  64,  18, -0.30],  // Crisp follow-through wrap (jaws 100% visible!)
  [52,  38,  36,  0.22],  // Weighted recoil
  [70,  20,  42,  0.10],  // Smooth landing
  [90,  18,  38,  0.14],
]);

// 27. pivot_ohtani_whip — Low pivot counter-hook (3D rear glance -> deep slot -> 210° Ohtani golden ribbon!):
// [f, pawDx, pawDy, pawAng, pawWeight, headYaw, bodyRoll]
const LION_PIVOT_WHIP_TRACK = track([
  [0,   18,  44,  0.00, 0.00, 0.00, 0.00],
  [10,   6,  42,  0.30, 0.45, 0.85, 0.04], // Rear threat detected -> crouch & whip head 3D toward camera!
  [18, -26,  38,  1.26, 0.98, 1.46, 0.08], // Deep low-back slot coil (+84° 3D dead-front lock!)
  [24, -30,  34,  1.38, 1.00, 1.02, 0.16], // Hips & spine drive ahead while paw stays coiled in slot!
  [28,   4,  50,  0.88, 1.00, 0.34, 0.24], // Explosive wide low-scoop launch!
  [32,  52,  42,  0.28, 1.00, 0.06, 0.34], // Blinding open-air acceleration!
  [36,  82,  20, -0.16, 1.00, 0.00, 0.38], // F36 APEX CONTACT cleanly BELOW roaring chin!
  [40,  66,  16, -0.32, 1.00, 0.00, 0.34], // Crisp unobstructed wrap
  [46,  44,  30,  0.20, 0.90, 0.00, 0.20], // Weighted deceleration
  [54,  28,  42,  0.24, 0.45, 0.00, 0.06], // Re-plant paw smoothly
  [60,  20,  46,  0.05, 0.00, 0.00, 0.00], // Grounded fierce guard
  [92,  18,  44,  0.00, 0.00, 0.00, 0.00],
]);

export const SHEETS_P2 = [
  // === 표현 (+4 -> 7종) ===
  {
    id: 'flehmen_scent',
    name: '초원 체취 추적 · 플레멘 반응',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 42, 86, 132, 168],
    notes: ['경계 출발', '초원 지면 체취 추적', '고개 들며 플레멘 반응', '양안 깜빡임·주변 확인', '제왕 자세 복원'],
    line: '사바나 초원 위 침입자나 사냥감의 체취를 낮게 훑은 뒤, 고개를 들어 공기 중 냄새를 판독하는 수사자의 플레멘(Flehmen) 반응입니다.',
    use: '영역 순찰 오프닝, 100명 기척 감지, 대결 빌드업 인서트',
    detail: '어깨가 자연스레 낮아지며 콧구멍 벌렁임·입김이 분출된 뒤 고개를 들어 방향을 식별하는 유연한 목·갈기 아크.',
    sfx: [{ f: 46, kind: 'snort' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'territory_stomp',
    name: '영역 경고 발구르기 · 저주파 으르렁',
    group: '표현',
    n: 132,
    travel: 0,
    keys: [0, 26, 48, 76, 114],
    notes: ['저자세 위협 코일', '오른앞발 경고 발구르기', '114dB 저주파 포효', '입 고정 기류·지반 균열', '노려봄 복귀'],
    line: '경계선을 넘은 상대를 향해 오른앞발로 사바나 대지를 내리찍고 흉곽을 울리는 저주파 포효로 영역을 선포합니다.',
    use: '대치 기선제압, 100대 1 진영 위협, 썸네일/오프닝 빌드업',
    detail: 'Z=3 오른앞발 상승→지반 강타(균열·황토 먼지) + 입 좌표 동적 고정 114dB 포효 기류.',
    sfx: [{ f: 42, kind: 'stomp' }, { f: 48, kind: 'roar' }],
  },
  {
    id: 'king_rear_roar',
    name: '2족 직립 세렝게티 제왕 포효',
    group: '표현',
    n: 156,
    travel: 0,
    keys: [0, 24, 58, 96, 138],
    notes: ['뒷발 코일 압축', '2족 직립 기립', '최고점 포효·갈기 팽창', '안정적 앞발 균형 유지', '묵직한 착지 복귀'],
    line: '전투 승리 또는 대형 맹수 대치 직전 2족으로 우뚝 솟아 풍성한 갈기를 과시하며 세렝게티가 울리도록 포효합니다.',
    use: '승리 세리머니, 체급 과시 오프닝, 호랑이·실버백 정면 대치',
    detail: '앞발 떨림 없는 안정적 2족 균형 + Z=3 앞팔 불투명 고정 + 입 고정 포효 기류 + 착지 충격파.',
    sfx: [{ f: 34, kind: 'roar' }, { f: 134, kind: 'stomp' }],
  },
  {
    id: 'mane_groom_paw',
    name: '교전 후 앞발 핥기와 발톱 털기',
    group: '표현',
    n: 168,
    travel: 0,
    keys: [0, 34, 72, 112, 150],
    notes: ['전투 종료 이완', '오른앞발 입가로 올림', '여유로운 앞발 핥기·눈감음', '10cm 발톱 털어내기', '부드러운 착지'],
    line: '압도적 승리를 거둔 뒤 여유롭게 오른앞발을 들어 핥고 10cm 발톱을 한 번 털어내는 백수의 왕의 여유입니다.',
    use: '라운드 브릿지, 압승 후 여유 인서트, 캐릭터성 강조 컷',
    detail: 'Z=3 오른앞발 입가 상승 + 양안 동기화 음영 눈감음 + 발톱 스냅 털기 + 무부유 착지.',
    sfx: [{ f: 112, kind: 'whoosh' }, { f: 146, kind: 'step' }],
  },

  // === 이동 (+5 -> 8종) ===
  {
    id: 'pride_circle',
    name: '포위 횡압박 서클링 보행',
    group: '이동',
    n: 120,
    travel: 64,
    keys: [0, 30, 60, 90, 112],
    notes: ['저자세 횡압박 시작', '앞발 교차 딛기', '어깨뼈 융기·시선 고정', '뒷발 묵직한 추종', '서클링 순환'],
    line: '사냥감의 퇴로를 차단하며 낮은 자세로 머리를 흔들지 않고 압박하며 맴도는 고양이과 포위 서클링입니다.',
    use: '1대1 탐색전, 호랑이·코디악 눈치 싸움, 포위 대치 씬',
    detail: '단일 고정 매복 표정(fierce), 수평 시선 고정 저자세 4박자 횡보(부유 0건), 긴장한 흑색 꼬리술 파동.',
    sfx: [{ f: 24, kind: 'step' }, { f: 84, kind: 'step' }],
  },
  {
    id: 'spring_backstep',
    name: '고양이과 탄력 백스텝 회피',
    group: '이동',
    n: 84,
    travel: 0,
    keys: [0, 12, 22, 34, 64],
    notes: ['공격 감지·앞발 밀어냄', '14F 후방 스프링 도약', '공중 균형·시선 유지', '황토 미끄럼 착지', '교차 스텝 원위치'],
    line: '상대의 강타를 읽자마자 앞발로 대지를 박차고 0.23초 만에 뒤로 튕겨 빠져나가는 고양이과 초탄력 백스텝입니다.',
    use: '호랑이 훅·곰 내려찍기·하마 돌진 회피, 반격 직전 거리 확보',
    detail: '실시간 14F 후방 탄도 도약 + 경량 잔상 + 4발 황토 브레이킹 착지(stompWave) + 무부유 교차 스텝 복귀.',
    sfx: [{ f: 10, kind: 'whoosh' }, { f: 26, kind: 'skid' }],
  },
  {
    id: 'dust_brake_skid',
    name: '80km/h 4발 10cm 발톱 사바나 급제동',
    group: '이동',
    n: 90,
    travel: 80,
    keys: [0, 16, 30, 48, 76],
    notes: ['고속 질주 진입', '10cm 발톱 대지 박음', '엉덩이 낮춘 4발 풀브레이크', '황토 먼지폭발·정지', '교차 스텝 정렬'],
    line: '전속력 질주 중 10cm 발톱을 건기 사바나 토양에 깊숙이 박고 황토 먼지 기둥을 일으키며 급제동합니다.',
    use: '급습 직후 급정지, 장애물 앞 브레이크, 급선회 연결 컷',
    detail: '경량 진입 잔상 → 4발 100% 발톱 전개 + 사바나 균열/황토 먼지 폭발 → 흔들림 없는 무부유 자세 정렬.',
    sfx: [{ f: 16, kind: 'skid' }, { f: 32, kind: 'stomp' }],
  },
  {
    id: 'kopje_vault',
    name: '3.2m 바위·진영 수직 탄력 도약',
    group: '이동',
    n: 96,
    travel: 0,
    keys: [0, 20, 34, 48, 76],
    notes: ['깊은 뒷다리 압축', '수직 폭발 도약', '3.2m 공중 정점·사지 수납', '유연한 착지 흡수', '경계 복귀'],
    line: '세렝게티 바위(코페)나 방패 진영 위로 단숨에 3.2m를 솟구쳐 뛰어넘는 수사자의 수직 탄력 점프입니다.',
    use: '고지대 점령, 100명 방패벽 뛰어넘기, 공중 입체 기동',
    detail: '실시간 26F 포물선 수직 점프(airY=52px) + 도약 시 뒷다리 풀신전 + 공중 사지 수납 + 착지 충격 흡수.',
    sfx: [{ f: 18, kind: 'whoosh' }, { f: 46, kind: 'stomp' }],
  },
  {
    id: 'ambush_zero100',
    name: '매복 정적 → 0.2초 제로백 급가속',
    group: '이동',
    n: 108,
    travel: 220,
    keys: [0, 26, 40, 56, 86],
    notes: ['완전 정적 매복', '어깨뼈 융기·꼬리술 틱', '0.2초 폭발 첫 발차기', '수평 로터리 급가속', '전속력 진입'],
    line: '숨소리마저 죽인 풀숲 매복 정적에서 단 0.2초 만에 80km/h 질주로 폭발 가속하는 사자의 제로백 런치입니다.',
    use: '기습 개시 컷, 100대 1 스타트, 긴장→폭발 전환',
    detail: '정적 매복(F0..34) → F36 뒷다리 폭발 킥 + 대형 황토 먼지 분출 → 수평 로터리 갤럽 가속(단일 고정 표정).',
    sfx: [{ f: 36, kind: 'stomp' }, { f: 42, kind: 'whoosh' }, { f: 68, kind: 'step' }, { f: 96, kind: 'stomp' }],
  },

  // === 수변 (+3 -> 3종) ===
  {
    id: 'mara_river_swim',
    name: '마라 강 도하 유영 · 황토 물결',
    group: '수변',
    n: 120,
    travel: 96,
    keys: [0, 30, 60, 90, 112],
    notes: ['마라 강 진입·수면 위 갈기', '앞발 수중 추진', '황금 물결·수면 활강', '뒷발 교차 킥', '유영 순환'],
    line: '악어가 도사리는 세렝게티 마라 강을 건너기 위해 풍성한 갈기와 머리를 수면 위로 치켜든 채 힘차게 헤엄칩니다.',
    use: '강 도하 추격전, 하마·악어 수변 대결 도입, 다큐 인서트',
    detail: '반투명 황토빛 마라 강 수면 레이어(`lion-water.js`) + 단일 고정 표정 + 수중 4발 교차 영법 + 파문·포말.',
    sfx: [{ f: 14, kind: 'splash' }, { f: 74, kind: 'splash' }],
  },
  {
    id: 'mane_body_shake',
    name: '젖은 갈기 · 황토 먼지 3D 바디 셰이크',
    group: '수변',
    n: 126,
    travel: 0,
    keys: [0, 28, 52, 76, 112],
    notes: ['젖은 갈기 경직 준비', '머리→갈기 3D 좌측 회전(+64°)', '최대 원심 물·먼지 비산(+70°)', '어깨→허리→꼬리 위상차', '산뜻한 마무리'],
    line: '마라 강 도하나 흙먼지 격전 직후 머리부터 풍성한 갈기·등·꼬리 순으로 3D 좌우 회전하며 물기와 황토를 털어냅니다.',
    use: '도하 직후 전투 진입, 흙먼지 격전 후 리얼 생태 디테일',
    detail: '33각도 3D 두상 좌우 회전(+70°↔-26°) + 3D 몸통 위상차 롤링(bodyTwist) + 방향 전환 정점 원심 물·먼지 비산.',
    sfx: [{ f: 24, kind: 'whoosh' }, { f: 48, kind: 'splash' }, { f: 74, kind: 'whoosh' }],
  },
  {
    id: 'river_ambush_lunge',
    name: '강가 여울 폭발 물보라 기습 돌진',
    group: '수변',
    n: 96,
    hit: 36,
    travel: 0,
    keys: [0, 18, 32, 42, 76],
    notes: ['얕은 여울 매복', '황금 물기둥 폭발 도약', '물보라 왕관·포효 덮치기', '턱 완전 폐쇄·착수', '교차 스텝 복귀'],
    line: '얕은 마라 강 여울에서 폭발적으로 뛰쳐나가 거대한 황토 물기둥과 톱니 파도 왕관을 터뜨리며 덮치는 기습기입니다.',
    use: '강가 매복 급습, 하마·악어와의 수변전 오프닝 충격 컷',
    detail: '실시간 16F 수변 도약 + 거대 톱니 물기둥·물방울(`lion-water.js`) + 착수 즉시 턱 완전 폐쇄(fierce).',
    sfx: [{ f: 22, kind: 'splash' }, { f: 24, kind: 'roar' }, { f: 38, kind: 'splash' }],
  },

  // === 공격 (+6 -> 9종) ===
  {
    id: 'king_power_hook',
    name: '단발 오른앞발 420kgf 제왕 훅',
    group: '공격',
    n: 90,
    hit: 36,
    travel: 0,
    keys: [0, 14, 24, 36, 70],
    notes: ['우측 체중 코일', '깊은 슬롯 백스윙 장전', '420kgf 황금 리본 훅', 'F36 정점 섬광·파편', '무음 착지 복귀'],
    line: '체중 220kg을 실어 오른앞발 한 방으로 420kgf 충격을 꽂아 넣는 수사자 최강의 단발 강타 훅입니다.',
    use: '1타 KO 하이라이트, 실버백·인간 원펀치 격파, 썸네일 액션',
    detail: '오타니급 3중 스크린 황금 리본 + 4발톱 속도선 + F36 정점 섬광 + 포효 턱 100% 비가림 + Z=3 앞팔 고정.',
    sfx: [{ f: 20, kind: 'roar' }, { f: 34, kind: 'slash' }, { f: 36, kind: 'pop' }, { f: 68, kind: 'stomp' }],
  },
  {
    id: 'buffalo_slam',
    name: '공중 양앞발 수직 내려찍기',
    group: '공격',
    n: 96,
    hit: 40,
    travel: 0,
    keys: [0, 18, 32, 40, 74],
    notes: ['도약 코일 압축', '수직 도약·양팔 만세 장전', '양앞발 수직 강타 낙하', '대지 균열·황토 폭발', '교차 스텝 복귀'],
    line: '아프리카 물소의 등에 올라타듯 높이 솟구쳐 양앞발을 머리 위로 모아 수직으로 내리찍는 중량 찍기입니다.',
    use: '대형 맹수 제압 피니셔, 쓰러진 적 추격타, 방어 진형 파괴',
    detail: '실시간 16F 수직 체공 후 6F 고속 수직 낙하 찍기 + 수직 4갈래 발톱 궤적 + 대형 지반 균열 + 무부유 복귀.',
    sfx: [{ f: 20, kind: 'roar' }, { f: 38, kind: 'slash' }, { f: 40, kind: 'stomp' }],
  },
  {
    id: 'savanna_low_sweep',
    name: '초저자세 하단 발목 후리기',
    group: '공격',
    n: 88,
    hit: 32,
    travel: 0,
    keys: [0, 16, 28, 34, 68],
    notes: ['초저자세 침잠', '오른앞발 후방 장전', '지면 스치는 10cm 하단 휩쓸기', '황토 먼지·4선 하단 궤적', '자세 복원'],
    line: '배가 사바나 초원에 닿을 듯 납작 엎드린 채 오른앞발을 지면 가까이 길게 뻗어 발목·정강이를 베어 넘깁니다.',
    use: '100명 다리 쓸기, 대형 맹수 균형 무너뜨리기, 하단 카운터',
    detail: '초저자세(crouch=0.92) 유지 + Z=3 앞발 지면 수평 풀리치 스윙 + 황토 비산 + 0 부유 3발 지지.',
    sfx: [{ f: 28, kind: 'slash' }, { f: 32, kind: 'skid' }],
  },
  {
    id: 'pin_and_clamp',
    name: '양발 찍어누르기 → 급소 폐쇄 마무리',
    group: '공격',
    n: 114,
    hit: 54,
    travel: 0,
    keys: [0, 22, 42, 54, 86],
    notes: ['짧은 덮치기 도약', '양앞발 대상 찍어누름', '개구 조준(roar→bite)', 'F54 턱 완전 폐쇄·질식 찢기', '교차 스텝 복귀'],
    line: '양앞발로 사냥감을 대지에 꾹 눌러 고정한 뒤 입을 크게 벌렸다가 송곳니를 완전히 닫아(폐쇄) 목을 제압하는 마무리 콤보입니다.',
    use: '1대1 결판 피니셔, 사자 특유의 목 질식 제압 클라이맥스',
    detail: '짧은 덮치기 착지(stompWave) → F42~53 개구 조준 → F54 즉시 clenched `fierce` 턱 완전 폐쇄 + 좌우 흔들기 반동.',
    sfx: [{ f: 22, kind: 'stomp' }, { f: 42, kind: 'roar' }, { f: 54, kind: 'chomp' }],
  },
  {
    id: 'pivot_ohtani_whip',
    name: '저자세 축회전 후방 견제 · 오타니급 실궤적',
    group: '공격',
    n: 92,
    hit: 36,
    travel: 0,
    keys: [0, 18, 30, 36, 62],
    notes: ['후방 기척·압축', '3D 후방 주시(+84°)·슬롯 장전', '골반 선행·210° 채찍 스윙', 'F36 정점 섬광·황금 리본', '제동 착지·교차 복귀'],
    line: '후방 기척을 3D 고개 돌림으로 포착해 낮게 감았다가, 골반 선행·오른앞발 210° 풀스윙과 흑색 꼬리술 채찍을 오타니급 실궤적 리본·섬광과 함께 터뜨립니다.',
    use: '다수 포위 측후방 견제, 100대 1 난전 빈틈 차단 하이라이트',
    detail: '오타니급 실궤적 3중 스크린 황금 리본 + 4갈래 발톱 잔상 + 정점 비대칭 섬광 + 피벗/제동 황토 파편 + 꼬리 풍압 궤적.',
    sfx: [{ f: 18, kind: 'skid' }, { f: 28, kind: 'whoosh' }, { f: 35, kind: 'slash' }, { f: 36, kind: 'pop' }, { f: 48, kind: 'stomp' }],
  },
  {
    id: 'prey_back_drag',
    name: '220kg 턱힘 사냥감 뒷걸음 끌기',
    group: '공격',
    n: 120,
    travel: -48,
    keys: [0, 28, 60, 92, 114],
    notes: ['턱 완전 폐쇄 고정(fierce)', '뒷다리 강한 버팀 당김', '어깨·갈기 근력 팽팽함', '2차 뒷걸음 끌기', '끌기 순환'],
    line: '쓰러뜨린 대형 사냥감을 턱으로 꽉 문(완전 폐쇄) 채 4발로 사바나 토양을 파고들며 뒤로 끌어가는 수사자의 괴력 시퀀스입니다.',
    use: '사냥 성공 엔딩 컷, 220kg 턱힘·악력 증명 인서트',
    detail: '전 구간 clenched `fierce` 턱 고정(절대 입 벌리지 않음) + 낮게 버틴 목·어깨 + 힘찬 후진 교차 4박자 스텝.',
    sfx: [{ f: 16, kind: 'step' }, { f: 46, kind: 'skid' }, { f: 76, kind: 'step' }, { f: 106, kind: 'skid' }],
  },

  // === 반응 (+3 -> 4종) ===
  {
    id: 'mane_armor_tank',
    name: '두꺼운 갈기 목 방어 · 강타 버팀',
    group: '반응',
    n: 108,
    travel: 0,
    keys: [0, 12, 30, 52, 86],
    notes: ['목 숙여 갈기 방패 전개', '강타 직격·갈기털 비산', '4발 지면 버팀 제동', '즉각 114dB 반격 포효', '전투 태세 복귀'],
    line: '아프리카 수사자만의 생존 무기인 두꺼운 갈기로 목 급소 강타를 받아내며 갈기털만 흩날린 채 곧장 반격 포효를 터뜨립니다.',
    use: '호랑이·하이에나·사자 라이벌전 갈기 방어 고증 컷, 맷집 연출',
    detail: '수사자 전용 고유 반응 — 턱 당김 갈기 방패 + 1회 충격 버팀·갈기털 비산 + 지면 4발 제동 + 즉각 `roar` 반격(멍때림 0%).',
    sfx: [{ f: 10, kind: 'chomp' }, { f: 14, kind: 'skid' }, { f: 46, kind: 'roar' }],
  },
  {
    id: 'injured_limp',
    name: '부상 앞발 절뚝 보행',
    group: '반응',
    n: 144,
    travel: 72,
    keys: [0, 36, 72, 108, 134],
    notes: ['부상 오른앞발 조심 딛기', '무게중심 침강', '뒷다리 힘겨운 추종', '지친 호흡·입김', '절뚝임 순환'],
    line: '치열한 라이벌전 끝에 앞발에 부상을 입고 무게를 덜어내며 절뚝거리는 비대칭 부상 보행입니다.',
    use: '장기전 후반 위기 연출, 100대 1 체력 고갈 서사 컷',
    detail: '비대칭 4박자 보행(부상 오른앞발 짧은 체공·낮은 디딤 + 고개 끄덕임 없는 처진 호흡 + 입김, 부유 0건).',
    sfx: [{ f: 28, kind: 'step' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'crowd_dominate',
    name: '100대 1 포위 저자세 경계 · 위협 스탬프',
    group: '반응',
    n: 144,
    travel: 0,
    keys: [0, 32, 64, 96, 130],
    notes: ['저자세 사방 경계', '앞발 위협 스탬프', '114dB 포효·송곳니 노출', '낮은 좌우 무게이동', '포위 버팀 유지'],
    line: '사방에서 몰려드는 다수의 적을 향해 낮게 웅크린 채 앞발을 구르고 114dB 포효로 진영을 압도하는 포위 방어 태세입니다.',
    use: '100대 1 포위망 대치 씬, 수적 열세 속 제왕의 기개',
    detail: '정면 멍때리기(front) 0% — 전 구간 매복 노려봄(fierce) ↔ 포효(roar) + 입 고정 포효 기류 + 앞발 경고 스탬프.',
    sfx: [{ f: 34, kind: 'stomp' }, { f: 62, kind: 'roar' }, { f: 112, kind: 'snort' }],
  },

  // === 쓰러짐 (+3 -> 3종) ===
  {
    id: 'collapse_fall',
    name: '치명타 비틀거림 → 사바나 붕괴',
    group: '쓰러짐',
    n: 108,
    travel: 0,
    keys: [0, 18, 42, 68, 98],
    notes: ['치명타 직격·갈기털 비산', '1차 비틀 뒷걸음', '무릎 꺾임·균형 붕괴', '사바나 붕괴 충격(prone)', '접힌 사지 완전 노출'],
    line: '치명적 연타를 맞고 두 걸음 비틀거리다 마침내 앞뒤 다리가 꺾이며 사바나 대지 위로 무너져 내리는 붕괴 시퀀스입니다.',
    use: 'KO 패배 컷, 쓰러짐→재기상 연속 시퀀스 1막',
    detail: '피격 갈기털 비산 → 2보 교차 비틀거림 → 무릎 꺾임 → 완전 붕괴(prone=1) 시 접힌 앞·뒷발 지면 위 100% 노출 & 턱 지면 위 고정.',
    sfx: [{ f: 2, kind: 'chomp' }, { f: 20, kind: 'step' }, { f: 42, kind: 'step' }, { f: 68, kind: 'stomp' }],
  },
  {
    id: 'down_exhaust',
    name: '쓰러진 채 거친 호흡과 얕은 입김',
    group: '쓰러짐',
    n: 132,
    travel: 0,
    keys: [0, 32, 66, 98, 124],
    notes: ['사바나 붕괴 탈진 상태', '가슴 팽창 들숨', '상향 반사 얕은 입김', '무거운 양안 깜빡임', '탈진 호흡 순환'],
    line: '대지에 쓰러진 상태에서 접힌 앞발 위로 턱을 겨우 지탱하며 거칠게 가슴을 들썩이고 뜨거운 숨을 몰아쉬는 탈진 상태입니다.',
    use: 'KO 직후 연출, 쓰러짐→재기상 연속 시퀀스 2막, 극한 한계 컷',
    detail: 'prone=1.0 완전 접지(앞발 전방 신전·뒷무릎 측면 접힘 100% 가시) + 턱 지면 위 고정 + 상향 반사 입김.',
    sfx: [{ f: 36, kind: 'snort' }, { f: 102, kind: 'sigh' }],
  },
  {
    id: 'king_rise_roar',
    name: '제왕의 부활 · 4발 재기상 포효',
    group: '쓰러짐',
    n: 120,
    travel: 0,
    keys: [0, 26, 56, 82, 108],
    notes: ['탈진 붕괴 상태 출발', '앞발 대지 짚고 상체 기상', '뒷다리 힘껏 딛고 완전 기립', '부활 114dB 제왕 포효', '전투 경계 복귀'],
    line: '완전히 무너졌던 상태에서 다시 앞발로 사바나 대지를 밀어내고 4발로 우뚝 일어서며 114dB 부활의 포효를 터뜨립니다.',
    use: '역전극 클라이맥스, 쓰러짐→재기상 연속 시퀀스 3막',
    detail: 'prone=1.0 → 앞발 버팀 상체 기상 → 뒷다리 딛기(공중부양 0건) → 입 고정 부활 포효 기류 → `fierce` 전투 복귀.',
    sfx: [{ f: 24, kind: 'step' }, { f: 52, kind: 'stomp' }, { f: 74, kind: 'roar' }],
  },
];

// Helpers shared across P2 motions
function walkFoot(baseX, u, phaseOff, stride, liftH, stance = 0.68) {
  const p = ((u - phaseOff) % 1 + 1) % 1;
  if (p < stance) {
    const t = p / stance;
    return { x: baseX + mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0 };
  }
  const t = (p - stance) / (1 - stance);
  const swing = smooth(t);
  return {
    x: baseX + mix(-stride * 0.5, stride * 0.5, swing),
    lift: sin(t * PI) * liftH,
    toePitch: sin(t * PI) * 0.24 - (t - 0.5) * 0.16,
  };
}

function gallopLeg(baseX, cycle, phaseOff, fwdReach, backKick, liftH, isHind) {
  const p = ((cycle - phaseOff) % 1 + 1) % 1;
  if (p < 0.34) {
    const t = p / 0.34;
    return { x: baseX + mix(fwdReach, -backKick * 0.72, t), lift: 0, toePitch: 0 };
  }
  if (p < 0.58) {
    const t = (p - 0.34) / 0.24;
    const s = smooth(t);
    return {
      x: baseX + mix(-backKick * 0.72, -backKick, s),
      lift: sin(t * PI * 0.5) * liftH * (isHind ? 0.95 : 0.85),
      toePitch: isHind ? -0.34 * s : 0.12,
    };
  }
  const t = (p - 0.58) / 0.42;
  const s = smooth(t);
  return {
    x: baseX + mix(-backKick, fwdReach, s),
    lift: cos(t * PI * 0.5) * liftH,
    toePitch: isHind ? mix(-0.34, 0.22, s) : mix(0.12, 0.28, s),
  };
}

function buildCrossStepFeet(cxFrom, cxTo, tRaw, liftH = 10, crouch = 0) {
  const t = clamp(tRaw, 0, 1);
  const offs = [
    [-38 - crouch * 4, 0.62, 1.00],
    [ 60 + crouch * 12, 0.00, 0.38],
    [-55 - crouch * 6, 0.20, 0.58],
    [ 44 + crouch * 10, 0.42, 0.80],
  ];
  return offs.map(([dx, a, b]) => {
    const p = clamp((t - a) / (b - a), 0, 1);
    const s = smooth(p);
    const lift = (p > 0.08 && p < 0.92) ? sin(p * PI) * liftH : 0;
    return { x: mix(cxFrom + dx, cxTo + dx, s), lift, toePitch: lift > 0.5 ? sin(p * PI) * 0.18 : 0 };
  });
}

// Compute anatomically grounded prone paws (clearly visible ON TOP of savanna earth, 0 underground clipping!)
function proneFeet(cx, pr) {
  const px = cx - 42;
  const shx = px + 84;
  return [
    { x: px + 6 + pr * 18,  lift: 0, toePitch: 0 },
    { x: shx + 17 + pr * 46, lift: 0, toePitch: 0 },
    { x: px - 11 + pr * 28, lift: 0, toePitch: 0 },
    { x: shx + 2 + pr * 56,  lift: 0, toePitch: 0 },
  ];
}

export function applyLionP2Pose(s, sheet, f, u, ctx) {
  const { fatigueOpt, userRear, userCrouch, userClaws, headPitchOff, archOff, baseBr } = ctx;

  // =========================================================================
  // 11. flehmen_scent — 초원 체취 추적 · 플레멘 반응
  // =========================================================================
  if (sheet.id === 'flehmen_scent') {
    const sniff = win(f, 12, 40, 70, 92);
    const liftHead = win(f, 82, 100, 134, 158);
    s.crouch = max(userCrouch, sniff * 0.36);
    s.pitch = sniff * 0.12 - liftHead * 0.06;
    s.neckPitch = sniff * 0.34 - liftHead * 0.24;
    s.neckStretch = sniff * 4.5 + liftHead * 2.5;
    s.headPitch = headPitchOff + sniff * 0.28 + sin(f * 0.32) * 0.02 * sniff - liftHead * 0.22;
    s.maneSway = sin(u * PI * 4) * 0.35 + sniff * 0.3;
    s.nostrilFlare = max(s.nostrilFlare, sniff * 0.85 + liftHead * 0.90);
    s.steam = clamp(max(s.steam, sniff * 0.45 + liftHead * 0.32), 0, 1);
    s.blink = win(f, 128, 132, 136, 140);
    s.tailLift = -0.10 * sniff + 0.14 * liftHead;
    s.expression = liftHead > 0.35 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    return true;
  }

  // =========================================================================
  // 12. territory_stomp — 영역 경고 발구르기 · 저주파 으르렁
  // =========================================================================
  if (sheet.id === 'territory_stomp') {
    const liftArm = win(f, 12, 26, 34, 41);
    const slam = win(f, 40, 43, 48, 58);
    const roarEnv = win(f, 44, 52, 86, 102);

    s.crouch = max(userCrouch, 0.20 + slam * 0.34 + roarEnv * 0.16);
    s.pitch = -liftArm * 0.08 + slam * 0.09 - roarEnv * 0.06;
    s.arch = archOff + slam * 0.22 + roarEnv * 0.18;
    s.neckStretch = roarEnv * 4.5;
    s.headPitch = headPitchOff - liftArm * 0.10 - roarEnv * 0.16;
    s.maneSway = -liftArm * 0.5 + roarEnv * sin(f * 0.40) * 0.5;
    s.clawsOut = max(userClaws, clamp(ramp(f, 14, 24) * (1 - ramp(f, 104, 120)), 0, 1));
    s.tailLift = 0.22 * roarEnv - 0.15 * slam;
    s.tailTension = 0.86;
    s.expression = (f >= 44 && f <= 94) ? 'roar' : (f >= 10 && f <= 116 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const shX = s.cx + 42;
    const shY = GROUND_Y - 80 + s.crouch * 21.5;
    if (liftArm > 0.04) {
      s.paws = [
        null,
        { x: shX + mix(12, 34, liftArm), y: shY + mix(56, 18, liftArm), ang: mix(0.10, 0.48, liftArm), spread: 1.25, weight: clamp(liftArm * 1.35, 0, 1) },
      ];
    }
    if (f >= 41 && f <= 58) {
      s.stompWave = { x: shX + 18, y: GROUND_Y, life: 1 - (f - 41) / 17, scale: 1.05 };
      if (f <= 44) s.shake = { x: (f % 2 ? 3 : -3), y: 2 };
    }
    if (f >= 46 && f <= 90) {
      s.roarWave = { life: 1 - (f - 46) / 44, scale: 1.15 };
      s.steam = 0;
    }
    return true;
  }

  // =========================================================================
  // 13. king_rear_roar — 2족 직립 세렝게티 제왕 포효
  // =========================================================================
  if (sheet.id === 'king_rear_roar') {
    const rise = ramp(f, 10, 32);
    const desc = 1 - ramp(f, 112, 136);
    const r = max(userRear, rise * desc * 0.88);
    const coil = win(f, 0, 10, 14, 22);
    const land = win(f, 132, 136, 142, 152);
    const roarEnv = win(f, 30, 42, 98, 114);

    s.rear = r;
    s.crouch = max(userCrouch, coil * 0.42 + land * 0.36);
    s.pitch = -roarEnv * 0.08 + land * 0.08;
    s.arch = archOff + roarEnv * 0.20;
    s.headPitch = headPitchOff - r * 0.14 - roarEnv * 0.12;
    s.maneSway = roarEnv * sin(f * 0.28) * 0.42;
    s.clawsOut = max(userClaws, clamp(r * 1.1, 0, 1));
    s.tailLift = -0.30 * r;
    s.tailTension = 0.84;
    s.expression = (f >= 30 && f <= 108) ? 'roar' : (f >= 14 && f <= 138 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const pelX = mix(s.cx - 42, s.cx - 20, r);
    const pelY = mix(GROUND_Y - 80, GROUND_Y - 66, r) + s.crouch * 21.5;
    const spAng = mix(-0.05, -1.16, r) + s.pitch;
    const shX = pelX + cos(spAng) * 84 * mix(1.0, 0.96, r);
    const shY = pelY + sin(spAng) * 84 * mix(1.0, 0.96, r);

    // Steady heavyweight royal posture (ZERO shaky twitching paws!)
    const sway = sin(f * 0.07) * 2.2;
    if (r > 0.04) {
      const w = clamp(r / 0.55, 0, 1);
      s.paws = [
        { x: shX + 46 + sway * 0.6, y: shY + 20 - roarEnv * 5, ang: 0.26, spread: 1.24, weight: w },
        { x: shX + 34 - sway * 0.6, y: shY + 32 - roarEnv * 4, ang: 0.38, spread: 1.26, weight: w },
      ];
    }
    if (f >= 34 && f <= 104) {
      s.roarWave = { life: 1 - (f - 34) / 70, scale: 1.24 };
      s.steam = 0;
    }
    if (f >= 134 && f <= 150) {
      s.stompWave = { x: s.cx + 38, y: GROUND_Y, life: 1 - (f - 134) / 16, scale: 0.96 };
    }
    return true;
  }

  // =========================================================================
  // 14. mane_groom_paw — 교전 후 앞발 핥기와 발톱 털기
  // =========================================================================
  if (sheet.id === 'mane_groom_paw') {
    const raisePaw = win(f, 12, 34, 126, 150);
    const flick = win(f, 108, 114, 119, 126);
    const lickWave = sin(f * 0.24) * win(f, 36, 46, 98, 108);

    s.crouch = max(userCrouch, raisePaw * 0.14);
    s.pitch = raisePaw * 0.05;
    s.neckPitch = raisePaw * 0.18 + lickWave * 0.04;
    s.headPitch = headPitchOff + raisePaw * 0.20 + lickWave * 0.08 - flick * 0.12;
    s.clawsOut = max(userClaws, flick * 0.95);
    s.blink = win(f, 48, 56, 88, 98);
    s.tailLift = -0.06 + sin(u * PI * 2) * 0.08;
    s.tailTension = 0.20;
    s.expression = fatigueOpt >= 0.55 ? 'tired' : 'normal';

    const shX = s.cx + 42;
    const shY = GROUND_Y - 80 + s.crouch * 21.5;
    if (raisePaw > 0.03) {
      // Positioned cleanly in front of chin/tongue (eyes & nose 100% unobstructed!)
      const px = shX + mix(12, 48, raisePaw) + flick * 18;
      const py = shY + mix(56, 28, raisePaw) + lickWave * 2.4 + flick * 6;
      s.paws = [
        null,
        { x: px, y: py, ang: mix(0.10, -0.22, raisePaw) + flick * 0.58, spread: 1.0 + flick * 0.35, weight: clamp(raisePaw * 1.4, 0, 1) },
      ];
    }
    return true;
  }

  // =========================================================================
  // 15. pride_circle — 포위 횡압박 서클링 보행 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'pride_circle') {
    const dist = sheet.travel || 64;
    const worldX = (t) => pulsedWorldX(t, sheet.n, dist, 0.12, 0.14, 2);
    s.scrollX = worldX(f);
    const cr = max(userCrouch, 0.52);
    s.crouch = cr;
    s.bodyDrop = sin(u * PI * 4) * 1.4 + fatigueOpt * 2.5;
    s.pitch = sin(u * PI * 4 + 0.5) * 0.02 + 0.03;
    s.arch = archOff - 0.08 + sin(u * PI * 4) * 0.12;
    s.neckPitch = 0.04;
    s.headPitch = headPitchOff - 0.06;
    s.maneSway = sin(u * PI * 4) * 0.50;
    s.clawsOut = max(userClaws, 0.45);
    s.tailWave = u * PI * 6;
    s.tailLift = -0.32;
    s.tailTension = 0.85;
    s.expression = 'fierce';

    const stanceFrac = 0.72;
    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.50, stanceFrac, restOffset: -38, liftH: 8, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.25, stanceFrac, restOffset: +62, liftH: 9, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.00, stanceFrac, restOffset: -54, liftH: 8, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.75, stanceFrac, restOffset: +46, liftH: 9, toeScale: 0.14 }),
    ];
    return true;
  }

  // =========================================================================
  // 16. spring_backstep — 고양이과 탄력 백스텝 회피
  // =========================================================================
  if (sheet.id === 'spring_backstep') {
    const push = win(f, 2, 10, 13, 18);
    const airT = clamp((f - 12) / 14, 0, 1);
    const inAir = f >= 12 && f < 26;
    const airArc = inAir ? sin(airT * PI) : 0;
    const land = win(f, 25, 29, 34, 42);
    const retT = clamp((f - 44) / 36, 0, 1);

    const startCx = 236, backCx = 202;
    if (f < 12) s.cx = startCx;
    else if (f < 26) s.cx = mix(startCx, backCx, smooth(airT));
    else if (f < 44) s.cx = backCx;
    else s.cx = mix(backCx, startCx, smooth(retT));

    s.crouch = max(userCrouch, push * 0.45 + land * 0.56);
    s.airY = airArc * 24;
    s.spineStretch = airArc * 0.12 - land * 0.08;
    s.pitch = push * 0.08 + (inAir ? mix(0.18, -0.14, airT) : 0) + land * 0.06;
    s.arch = archOff + airArc * 0.22 + land * 0.24;
    s.headPitch = headPitchOff - 0.06;
    s.maneSway = inAir ? 1.2 : -land * 0.6;
    s.clawsOut = max(userClaws, 0.78);
    s.echo = inAir ? clamp(0.42 + airArc * 0.42, 0, 0.84) : 0;
    s.tailLift = inAir ? 0.38 : -0.18 * land;
    s.tailTension = 0.90;
    s.expression = 'fierce';

    if (inAir) {
      const px = s.cx - 42 - s.spineStretch * 24;
      const shx = px + 84 * (1 + s.spineStretch);
      s.feet = [
        { x: px + 4,   lift: airArc * 10, toePitch:  0.22 },
        { x: shx + 28, lift: airArc * 12, toePitch: -0.26 },
        { x: px - 10,  lift: airArc * 10, toePitch:  0.24 },
        { x: shx + 14, lift: airArc * 12, toePitch: -0.24 },
      ];
    } else if (f >= 44) {
      s.feet = buildCrossStepFeet(backCx, startCx, retT, 9, s.crouch);
    } else {
      const px = s.cx - 42, shx = px + 84;
      s.feet = [
        { x: px + 4, lift: 0, toePitch: 0 }, { x: shx + 20, lift: 0, toePitch: 0 },
        { x: px - 12, lift: 0, toePitch: 0 }, { x: shx + 6, lift: 0, toePitch: 0 },
      ];
    }
    if (f >= 10 && f <= 20) s.dust.push({ x: startCx + 42, y: GROUND_Y, life: 1 - (f - 10) / 10, size: 1.05 });
    if (f >= 26 && f <= 40) {
      s.stompWave = { x: backCx + 36, y: GROUND_Y, life: 1 - (f - 26) / 14, scale: 0.96 };
      if (f <= 28) s.shake = { x: -3, y: 2 };
    }
    return true;
  }

  // =========================================================================
  // 17. dust_brake_skid — 80km/h 4발 10cm 발톱 사바나 급제동
  // =========================================================================
  if (sheet.id === 'dust_brake_skid') {
    const runPhase = 1 - ramp(f, 12, 22);
    const brake = win(f, 14, 24, 48, 62);
    const settleT = clamp((f - 60) / 26, 0, 1);

    s.scrollX = (1 - pow(1 - clamp(f / 52, 0, 1), 2.4)) * sheet.travel;
    s.crouch = max(userCrouch, 0.25 + brake * 0.56);
    s.spineStretch = runPhase * 0.14 - brake * 0.10;
    s.pitch = -brake * 0.16; // Haunches drop low while forelegs dig hard forward!
    s.arch = archOff + brake * 0.28;
    s.headPitch = headPitchOff + brake * 0.10;
    s.maneSway = -1.1 * runPhase + brake * 0.85;
    s.clawsOut = max(userClaws, clamp(0.85 + brake * 0.15, 0, 1));
    s.echo = runPhase > 0.2 ? runPhase * 0.72 : 0;
    s.tailLift = mix(0.45, -0.35, brake);
    s.tailTension = 0.94;
    s.expression = 'fierce';

    const px = s.cx - 42 - s.spineStretch * 24;
    const shx = px + 84 * (1 + s.spineStretch);
    if (f < 16) {
      const cyc = (f / 26) % 1;
      s.feet = [
        gallopLeg(px + 2, cyc, 0.14, 26, 36, 14, true),
        gallopLeg(shx + 12, cyc, 0.58, 36, 28, 13, false),
        gallopLeg(px - 8, cyc, 0.04, 30, 40, 15, true),
        gallopLeg(shx + 2, cyc, 0.68, 38, 30, 14, false),
      ];
    } else if (f < 60) {
      s.feet = [
        { x: px + 14 + brake * 12, lift: 0, toePitch: 0 },
        { x: shx + 34 + brake * 10, lift: 0, toePitch: 0 },
        { x: px + 2 + brake * 12,  lift: 0, toePitch: 0 },
        { x: shx + 22 + brake * 10, lift: 0, toePitch: 0 },
      ];
    } else {
      s.feet = buildCrossStepFeet(s.cx + 8, s.cx, settleT, 8, 0.20);
    }
    if (f >= 16 && f <= 48) {
      s.dust.push({ x: shx + 42, y: GROUND_Y, life: 1 - (f - 16) / 32, size: 1.35 });
      s.dust.push({ x: px + 10,  y: GROUND_Y, life: 1 - (f - 16) / 32, size: 1.05 });
    }
    if (f >= 18 && f <= 36) {
      s.stompWave = { x: shx + 34, y: GROUND_Y, life: 1 - (f - 18) / 18, scale: 1.15 };
      if (f <= 24 && f % 2 === 0) s.shake = { x: 3, y: 1 };
    }
    return true;
  }

  // =========================================================================
  // 18. kopje_vault — 3.2m 바위·진영 수직 탄력 도약
  // =========================================================================
  if (sheet.id === 'kopje_vault') {
    const coil = win(f, 2, 16, 20, 25);
    const flightT = clamp((f - 20) / 26, 0, 1);
    const inAir = f >= 20 && f < 46;
    const airArc = inAir ? sin(flightT * PI) : 0;
    const land = win(f, 45, 49, 55, 66);

    s.crouch = max(userCrouch, coil * 0.94 + land * 0.62);
    s.airY = airArc * 52;
    s.spineStretch = -coil * 0.14 + airArc * 0.16 - land * 0.10;
    s.pitch = coil * 0.08 + (inAir ? mix(-0.42, 0.34, flightT) : 0) + land * 0.08;
    s.arch = archOff + coil * 0.24 - airArc * 0.16 + land * 0.28;
    s.headPitch = headPitchOff + (inAir ? mix(-0.22, 0.16, flightT) : -coil * 0.08);
    s.maneSway = inAir ? mix(-1.2, 1.0, flightT) : 0;
    s.clawsOut = max(userClaws, clamp(airArc * 0.85, 0, 1));
    s.echo = inAir ? clamp(airArc * 0.68, 0, 0.68) : 0;
    s.tailLift = inAir ? mix(-0.35, 0.55, flightT) : -0.25 * coil;
    s.tailTension = 0.88;
    s.expression = inAir ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    if (inAir) {
      const px = s.cx - 42 - s.spineStretch * 24;
      const shx = px + 84 * (1 + s.spineStretch);
      const tuck = sin(flightT * PI);
      s.feet = [
        { x: px - 6 - (1 - tuck) * 18, lift: airArc * 14, toePitch: -0.35 },
        { x: shx + 22 + tuck * 8,      lift: airArc * 14, toePitch:  0.34 },
        { x: px - 18 - (1 - tuck) * 18, lift: airArc * 14, toePitch: -0.38 },
        { x: shx + 12 + tuck * 8,      lift: airArc * 14, toePitch:  0.36 },
      ];
    }
    if (f >= 19 && f <= 30) s.dust.push({ x: s.cx - 38, y: GROUND_Y, life: 1 - (f - 19) / 11, size: 1.25 });
    if (f >= 46 && f <= 62) {
      s.stompWave = { x: s.cx + 30, y: GROUND_Y, life: 1 - (f - 46) / 16, scale: 1.15 };
      if (f <= 49) s.shake = { x: 0, y: 3 };
    }
    return true;
  }

  // =========================================================================
  // 19. ambush_zero100 — 매복 정적 → 0.2초 제로백 급가속 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'ambush_zero100') {
    const worldX = buildBeatWorldX([
      { f0: 36, f1: 58, dist: 62, power: 1.35 },
      { f0: 58, f1: 76, dist: 46, power: 0.88 },
      { f0: 76, f1: 96, dist: 68, power: 1.25 },
      { f0: 96, f1: 108, dist: 40, power: 0.90 },
    ]);
    s.scrollX = worldX(f);
    const ambush = 1 - smooth(clamp((f - 34) / 6, 0, 1));
    const launch = smooth(clamp((f - 36) / 10, 0, 1));
    const launchBoost = win(f, 36, 39, 48, 56);

    const f0 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 43, landF: 61, pinF: 69, bias: 8, liftH: 17 },
      { liftF: 80, landF: 98, pinF: 104, bias: 8, liftH: 18 },
    ], -40);
    const f2 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 40, landF: 58, pinF: 66, bias: 8, liftH: 18 },
      { liftF: 77, landF: 95, pinF: 102, bias: 8, liftH: 18 },
    ], -54);
    const f1 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 34, landF: 51, pinF: 60, bias: 10, liftH: 17 },
      { liftF: 69, landF: 87, pinF: 95, bias: 10, liftH: 18 },
      { liftF: 100, landF: 108, pinF: 108, bias: 6, liftH: 12 },
    ], +60);
    const f3 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 36, landF: 54, pinF: 63, bias: 10, liftH: 18 },
      { liftF: 72, landF: 90, pinF: 98, bias: 10, liftH: 18 },
      { liftF: 102, landF: 108, pinF: 108, bias: 6, liftH: 12 },
    ], +46);
    s.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 1.25);
    const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
    const cycle = ((max(0, f - 36)) / 36) % 1;
    const extWave = launch * sin((cycle - 0.24) * PI * 2);

    s.crouch = max(userCrouch, ambush * 0.94 + launch * (0.24 + max(0, -extWave) * 0.16));
    s.spineStretch = -ambush * 0.10 + launch * clamp(extWave * 0.16 + 0.04, -0.10, 0.20);
    s.airY = airEnv * 7.5;
    s.bodyDrop = ambush * 3.0 + imp.frontImpact * 5.8 + imp.hindImpact * 4.0;
    s.arch = archOff - ambush * 0.18 - launch * extWave * 0.40 - imp.maxImpact * 0.14;
    s.pitch = launch * (cos((cycle - 0.24) * PI * 2) * 0.08 + (imp.frontImpact - imp.hindImpact) * 0.07);
    s.headPitch = headPitchOff - ambush * 0.07 - s.pitch * 0.52;
    s.maneSway = -launch * 1.25;
    s.clawsOut = max(userClaws, 0.72 + launch * 0.24);
    s.echo = clamp(launchBoost * 0.85 + airEnv * 0.40, 0, 0.88);
    s.tailWave = u * PI * 8;
    s.tailLift = mix(-0.42, 0.52 + extWave * 0.14, launch);
    s.tailTension = 0.96;
    s.expression = 'fierce';
    for (const d of imp.dust) s.dust.push(d);
    if (f >= 35 && f <= 52) {
      s.stompWave = { x: s.cx - 52, y: GROUND_Y, life: 1 - (f - 35) / 17, scale: 1.22 };
      s.dust.push({ x: s.cx - 58, y: GROUND_Y, life: 1 - (f - 35) / 17, size: 1.35 });
      if (f <= 40) s.shake = { x: 0, y: 4 };
    } else if (imp.frontImpact > 0.48) {
      s.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.85, scale: 0.94 };
      s.shake = { x: 0, y: Math.round(imp.frontImpact * 3.2) };
    }
    return true;
  }

  // =========================================================================
  // 20. mara_river_swim — 마라 강 도하 유영 · 정방향 개헤엄 스트로크!
  // =========================================================================
  if (sheet.id === 'mara_river_swim') {
    const cycle = (u * 2) % 1;
    const stroke = cycle * PI * 2;
    const bob = sin(stroke) * 2.4;
    s.bodyDrop = 16 + bob;
    s.pitch = -0.10 + cos(stroke) * 0.028; // Chin & crown proud above Mara River waterline!
    s.neckPitch = -0.14;
    s.headPitch = headPitchOff - 0.08 + sin(stroke) * 0.02;
    s.arch = archOff + sin(stroke) * 0.14;
    s.maneSway = -0.75 + sin(stroke) * 0.35;
    s.tailLift = 0.44 + sin(stroke) * 0.08;
    s.tailWave = u * PI * 6;
    s.tailTension = 0.48;
    s.expression = fatigueOpt >= 0.65 ? 'tired' : 'fierce'; // LOCKED expression — 0 flicker!
    s.scrollX = (f / sheet.n) * sheet.travel;

    const px = s.cx - 42;
    const shx = px + 84;
    // TRUE FORWARD FELINE DOG-PADDLE:
    //   [0..0.56): DEEP POWER STROKE -> plunges LOW underwater & sweeps BACKWARD (+fwd -> -back) propelling lion FORWARD!
    //   [0.56..1): TUCKED RECOVERY  -> folds HIGH toward chest/belly & glides FORWARD (-back -> +fwd)!
    const forwardSwimLeg = (bx, phaseOff, fwdReach, backKick, lowLift, highLift) => {
      const p = ((cycle - phaseOff) % 1 + 1) % 1;
      if (p < 0.56) {
        const t = p / 0.56;
        const sm = smooth(t);
        return {
          x: bx + mix(fwdReach, -backKick, sm),
          lift: lowLift + (1 - sin(t * PI)) * 4.0,
          toePitch: mix(0.28, -0.32, sm),
        };
      }
      const t = (p - 0.56) / 0.44;
      const sm = smooth(t);
      return {
        x: bx + mix(-backKick, fwdReach, sm),
        lift: lowLift + sin(t * PI) * (highLift - lowLift),
        toePitch: -0.44 * sin(t * PI),
      };
    };
    s.feet = [
      forwardSwimLeg(px + 0,   0.50, 20, 24,  4, 24),
      forwardSwimLeg(shx + 14, 0.25, 24, 24,  5, 27),
      forwardSwimLeg(px - 10,  0.00, 20, 24,  4, 24),
      forwardSwimLeg(shx + 4,  0.75, 24, 24,  5, 27),
    ];
    s.water = { surfaceY: GROUND_Y - 54, wake: 0.92, bowWave: 0.85 };
    return true;
  }

  // =========================================================================
  // 21. mane_body_shake — 젖은 갈기 · 황토 먼지 3D 바디 셰이크 (Full-Body Wave + Continuous Outer Ballistic Droplets!)
  // =========================================================================
  if (sheet.id === 'mane_body_shake') {
    const prep = win(f, 0, 14, 18, 26);
    const bodyEnv = win(f, 18, 30, 86, 108);
    const tailEnv = win(f, 26, 38, 94, 116);
    const [hYaw, rollPh, dropAdd] = LION_BODY_SHAKE_TRACK(f);
    const [hYawPrev] = LION_BODY_SHAKE_TRACK(max(0, f - 1));
    const hYawVel = hYaw - hYawPrev;

    s.crouch = max(userCrouch, 0.14 + prep * 0.22 + bodyEnv * 0.14);
    s.bodyDrop = dropAdd + sin(rollPh) * 3.6 * bodyEnv + fatigueOpt * 2.0;
    s.pitch = -prep * 0.04 + sin(rollPh - 0.5) * 0.072 * bodyEnv;
    s.arch = archOff - prep * 0.10 + cos(rollPh - 0.8) * 0.42 * bodyEnv;
    s.headYaw = hYaw;
    s.headYawVel = hYawVel;
    s.headPitch = headPitchOff + prep * 0.14 + abs(hYaw) * 0.03;
    s.headOffsetY = prep * 3.0 + sin(rollPh) * 2.6 * bodyEnv;
    s.bodyTwist = bodyEnv * 1.0;
    s.bodyTwistPhase = rollPh;
    s.maneSway = sin(rollPh) * 2.4 * bodyEnv;
    s.nostrilFlare = max(s.nostrilFlare, bodyEnv * 0.85);
    s.tailWave = u * PI * 4 + sin(rollPh - 2.2) * 1.9 * tailEnv;
    s.tailLift = 0.08 + tailEnv * 0.24;
    s.tailTension = 0.34 + tailEnv * 0.56;
    s.expression = bodyEnv > 0.12 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    s.blink = win(f, 108, 112, 118, 122); // Calm blink right after finishing shake!

    // Wider braced 4-paw stance absorbing 220kg rotational torque!
    const brace = clamp(prep + bodyEnv, 0, 1);
    const px = s.cx - 42;
    const shx = px + 84;
    s.feet = [
      { x: px + 4 - brace * 5,  lift: 0, toePitch: 0 },
      { x: shx + 17 + brace * 7, lift: 0, toePitch: 0 },
      { x: px - 12 - brace * 6, lift: 0, toePitch: 0 },
      { x: shx + 2 + brace * 7,  lift: 0, toePitch: 0 },
    ];

    // Smooth continuous ballistic water/dust droplets launching strictly outside the mane & back silhouette!
    const sprayAmp = clamp(bodyEnv * (0.55 + clamp(abs(hYawVel) * 3.8, 0, 0.45)), 0, 1);
    if (sprayAmp > 0.06) {
      s.water = { shakeOnly: true, shakeSpray: sprayAmp };
    }
    return true;
  }

  // =========================================================================
  // 22. river_ambush_lunge — 강가 여울 폭발 물보라 기습 돌진
  // =========================================================================
  if (sheet.id === 'river_ambush_lunge') {
    const coil = win(f, 2, 16, 20, 26);
    const flightT = clamp((f - 22) / 16, 0, 1);
    const inAir = f >= 22 && f < 38;
    const airArc = inAir ? sin(flightT * PI) : 0;
    const land = win(f, 37, 41, 46, 54);
    const retT = clamp((f - 50) / 40, 0, 1);

    const startCx = 210, landCx = 270;
    if (f < 22) s.cx = mix(228, startCx, ramp(f, 0, 16));
    else if (f < 38) s.cx = mix(startCx, landCx, flightT);
    else if (f < 50) s.cx = landCx;
    else s.cx = mix(landCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.90 + land * 0.52);
    s.airY = airArc * 34;
    s.spineStretch = -coil * 0.12 + airArc * 0.22 - land * 0.10;
    s.pitch = coil * 0.06 + (inAir ? mix(-0.28, 0.20, flightT) : 0) + land * 0.08;
    s.headPitch = headPitchOff + (inAir ? mix(-0.18, 0.08, flightT) : -coil * 0.06);
    s.maneSway = inAir ? -1.4 : 0;
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 22) * (1 - ramp(f, 74, 88)), 0, 1));
    s.echo = inAir ? clamp(0.45 + airArc * 0.45, 0, 0.88) : 0;
    s.tailLift = inAir ? 0.46 : -0.20 * coil;
    s.tailTension = 0.92;
    s.expression = (f >= 22 && f <= 37) ? 'roar' : (f >= 6 && f <= 56 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 23 && f <= 37) { s.roarWave = { life: 1 - (f - 23) / 14, scale: 1.05 }; s.steam = 0; }

    if (f < 22) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 16), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.05, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 80) + s.crouch * 21.5 - s.airY;
      const px = s.cx - 42 - s.spineStretch * 24;
      const shx = px + cos(spAng) * 84 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 84 * (1 + s.spineStretch);
      const hindTrail = sin(flightT * PI);
      s.feet = [
        { x: px - 14 - hindTrail * 32, lift: airArc * 10, toePitch: -0.44 * hindTrail },
        { x: shx + 40,                 lift: airArc * 10, toePitch: 0.28 },
        { x: px - 24 - hindTrail * 36, lift: airArc * 12, toePitch: -0.46 * hindTrail },
        { x: shx + 32,                 lift: airArc * 10, toePitch: 0.30 },
      ];
      const pawW = pow(sin(flightT * PI), 0.42);
      const drop = smooth(clamp((flightT - 0.45) / 0.55, 0, 1));
      s.paws = [
        { x: shx + 56, y: shy + mix(18, 42, drop), ang: mix(0.22, 0.56, drop), spread: 1.32, weight: pawW },
        { x: shx + 46, y: shy + mix(28, 48, drop), ang: mix(0.28, 0.62, drop), spread: 1.35, weight: pawW },
      ];
      if (f >= 32 && f <= 41) s.clawSlash = { x: shx + 14, y: shy + 24, life: 1 - (f - 32) / 9, ang: 0.32, scale: 1.02, flip: false };
    } else if (f < 50) {
      s.feet = pinInPlaceFeet(landCx, [-38, +60, -54, +44]);
    } else {
      s.feet = buildCrossStepFeet(landCx, 228, retT, 10);
    }

    const splashes = [];
    if (f >= 21 && f <= 42) splashes.push({ x: startCx - 16, life: 1 - (f - 21) / 21, scale: 1.18, dir: -0.5 });
    if (f >= 37 && f <= 62) splashes.push({ x: landCx + 38,  life: 1 - (f - 37) / 25, scale: 1.32, dir:  0.8 });
    s.water = { surfaceY: GROUND_Y - 20, wake: 0.75, bowWave: inAir ? 0 : 0.35, splashes };
    if (f >= 38 && f <= 41) s.shake = { x: (f % 2 ? 4 : -4), y: 2 };
    return true;
  }

  // =========================================================================
  // 23. king_power_hook — 단발 오른앞발 420kgf 제왕 훅 (Ohtani Golden Ribbon!)
  // =========================================================================
  if (sheet.id === 'king_power_hook') {
    const rise = ramp(f, 4, 18);
    const desc = 1 - ramp(f, 54, 72);
    const r = max(userRear, rise * desc * 0.78);
    const wind = win(f, 14, 24, 28, 33);
    const hitEnv = win(f, 31, 36, 42, 52);

    const [nDx, nDy, nAng] = LION_POWER_HOOK_TRACK(f);

    s.rear = r;
    s.crouch = max(userCrouch, win(f, 0, 5, 8, 14) * 0.35 + win(f, 68, 72, 78, 86) * 0.34);
    s.pitch = -wind * 0.16 + hitEnv * 0.22;
    s.arch = archOff - wind * 0.22 + hitEnv * 0.30;
    s.headPitch = headPitchOff - r * 0.08 + hitEnv * 0.06;
    s.maneSway = wind * 0.9 - hitEnv * 1.4;
    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 76, 86)), 0, 1));
    s.tailLift = -0.26 * r;
    s.tailTension = 0.94;
    s.expression = (f >= 16 && f <= 50) ? 'roar' : (f > 50 && f <= 76 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const pelX = mix(s.cx - 42, s.cx - 20, r);
    const pelY = mix(GROUND_Y - 80, GROUND_Y - 66, r) + s.crouch * 21.5;
    const spAng = mix(-0.05, -1.16, r) + s.pitch;
    const shX = pelX + cos(spAng) * 84 * mix(1.0, 0.96, r);
    const shY = pelY + sin(spAng) * 84 * mix(1.0, 0.96, r);

    if (r > 0.04) {
      const w = clamp(r / 0.55, 0, 1);
      s.paws = [
        { x: shX + 34, y: shY + 26, ang: 0.26, spread: 1.15, weight: w },
        { x: shX + nDx, y: shY + nDy, ang: nAng, spread: 1.24 + hitEnv * 0.32, weight: w },
      ];
    }

    const trailAlpha = ramp(f, 26, 30) * (1 - ramp(f, 40, 49));
    const apexDt = f - 36;
    if (trailAlpha > 0.02 || (apexDt >= 0 && apexDt <= 17)) {
      s.swipeTrail = {
        alpha: trailAlpha,
        length: 8.2,
        legIdx: 3,
        flash: (apexDt >= 0 && apexDt <= 17)
          ? { dt: apexDt, aim: [shX + 90, shY + 24], strength: 0.92, tilt: -0.18, dir: 1 }
          : null,
      };
      s.echo = clamp(trailAlpha * 0.84, 0, 0.84);
    }
    const bursts = [];
    if (f >= 25 && f <= 52) bursts.push({ x: s.cx - 34, y: GROUND_Y, age: f - 25, dir: -1, scale: 1.05 });
    if (f >= 35 && f <= 62) bursts.push({ x: s.cx + 12, y: GROUND_Y, age: f - 35, dir: +1, scale: 1.12 });
    if (bursts.length) s.chalkBursts = bursts;

    if (f >= 20 && f <= 46) { s.roarWave = { life: 1 - (f - 20) / 26, scale: 1.06 }; s.steam = 0; }
    if (f >= 35 && f <= 38) s.shake = { x: (f % 2 ? 5 : -4), y: (f % 3 ? -3 : 2) };
    if (f >= 68 && f <= 82) s.stompWave = { x: s.cx + 38, y: GROUND_Y, life: 1 - (f - 68) / 14, scale: 0.96 };
    return true;
  }

  // =========================================================================
  // 24. buffalo_slam — 공중 양앞발 수직 내려찍기
  // =========================================================================
  if (sheet.id === 'buffalo_slam') {
    const coil = win(f, 2, 16, 20, 25);
    const flightT = clamp((f - 20) / 20, 0, 1);
    const inAir = f >= 20 && f < 40;
    const airArc = inAir ? sin(flightT * PI) : 0;
    const slam = win(f, 38, 41, 48, 58);
    const retT = clamp((f - 56) / 34, 0, 1);

    const startCx = 216, slamCx = 258;
    if (f < 20) s.cx = mix(228, startCx, ramp(f, 0, 16));
    else if (f < 40) s.cx = mix(startCx, slamCx, flightT);
    else if (f < 56) s.cx = slamCx;
    else s.cx = mix(slamCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.90 + slam * 0.76);
    s.airY = airArc * 46;
    s.spineStretch = -coil * 0.14 + airArc * 0.14 - slam * 0.10;
    s.pitch = coil * 0.08 + (inAir ? mix(-0.46, 0.34, flightT) : 0) + slam * 0.14;
    s.arch = archOff + coil * 0.25 - airArc * 0.20 + slam * 0.34;
    s.headPitch = headPitchOff + (inAir ? mix(-0.24, 0.16, flightT) : 0);
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 22) * (1 - ramp(f, 76, 88)), 0, 1));
    s.echo = inAir ? clamp(0.42 + airArc * 0.45, 0, 0.86) : 0;
    s.tailLift = inAir ? 0.50 : -0.28 * coil;
    s.tailTension = 0.94;
    s.expression = (f >= 20 && f <= 41) ? 'roar' : (f >= 8 && f <= 58 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f < 20) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 16), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.05, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 80) + s.crouch * 21.5 - s.airY;
      const px = s.cx - 42 - s.spineStretch * 24;
      const shx = px + cos(spAng) * 84 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 84 * (1 + s.spineStretch);
      s.feet = [
        { x: px - 12, lift: airArc * 12, toePitch: -0.35 },
        { x: shx + 34, lift: airArc * 12, toePitch:  0.34 },
        { x: px - 22, lift: airArc * 12, toePitch: -0.38 },
        { x: shx + 24, lift: airArc * 12, toePitch:  0.36 },
      ];
      const pawW = pow(sin(flightT * PI), 0.4);
      const drop = smooth(clamp((flightT - 0.55) / 0.45, 0, 1));
      s.paws = [
        { x: shx + mix(44, 52, drop), y: shy + mix(-10, 48, drop), ang: mix(-0.62, 0.72, drop), spread: 1.35, weight: pawW },
        { x: shx + mix(34, 44, drop), y: shy + mix(-4,  52, drop), ang: mix(-0.56, 0.76, drop), spread: 1.35, weight: pawW },
      ];
      if (f >= 35 && f <= 44) s.clawSlash = { x: shx + 12, y: shy + 32, life: 1 - (f - 35) / 9, ang: 0.92, scale: 1.08, flip: false };
    } else if (f < 56) {
      s.feet = pinInPlaceFeet(slamCx, [-38, +60, -54, +44]);
    } else {
      s.feet = buildCrossStepFeet(slamCx, 228, retT, 10);
    }

    if (f >= 22 && f <= 39) { s.roarWave = { life: 1 - (f - 22) / 17, scale: 1.04 }; s.steam = 0; }
    if (f >= 40 && f <= 58) {
      s.stompWave = { x: slamCx + 48, y: GROUND_Y, life: 1 - (f - 40) / 18, scale: 1.32 };
      if (f <= 44) s.shake = { x: (f % 2 ? 5 : -5), y: (f % 2 ? 4 : -2) };
    }
    return true;
  }

  // =========================================================================
  // 25. savanna_low_sweep — 초저자세 하단 발목 후리기
  // =========================================================================
  if (sheet.id === 'savanna_low_sweep') {
    const low = win(f, 4, 18, 62, 80);
    const wind = win(f, 16, 24, 27, 31);
    const sweep = win(f, 27, 33, 40, 50);

    s.crouch = max(userCrouch, low * 0.66);
    s.pitch = low * 0.05;
    s.arch = archOff - low * 0.14 + sweep * 0.14;
    s.headPitch = headPitchOff - low * 0.05;
    s.clawsOut = max(userClaws, clamp(low * 1.1, 0, 1));
    s.tailLift = -0.28 * low;
    s.tailTension = 0.92;
    s.expression = low > 0.25 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    const shX = s.cx + 42;
    const shY = GROUND_Y - 80 + s.crouch * 21.5;
    const pawW = clamp(win(f, 14, 22, 46, 58) * 1.2, 0, 1);
    if (pawW > 0.04) {
      const px = shX + mix(14, -14, wind) + sweep * 62;
      const py = shY + mix(44, 34, wind) + sweep * 4;
      s.paws = [
        null,
        { x: px, y: min(GROUND_Y - 12, py), ang: mix(0.25, 0.04, sweep), spread: 1.30, weight: pawW },
      ];
    }
    if (f >= 30 && f <= 41) {
      s.clawSlash = { x: shX + 20, y: GROUND_Y - 18, life: 1 - (f - 30) / 11, ang: 0.05, scale: 0.96, flip: false };
      s.dust.push({ x: shX + 52, y: GROUND_Y, life: 1 - (f - 30) / 11, size: 1.18 });
    }
    return true;
  }

  // =========================================================================
  // 26. pin_and_clamp — 양발 찍어누르기 → 급소 폐쇄 마무리
  // =========================================================================
  if (sheet.id === 'pin_and_clamp') {
    const hopT = clamp((f - 5.5) / 16.5, 0, 1);
    const inHop = f >= 6 && f < 22;
    const hopArc = inHop ? sin(hopT * PI) : 0;
    const pinHold = win(f, 20, 26, 70, 82);
    const biteOpen = win(f, 38, 48, 52, 55);
    const clampHold = win(f, 53, 56, 70, 78);
    const retT = clamp((f - 76) / 34, 0, 1);

    const pinCx = 258;
    if (f < 6) s.cx = 228;
    else if (f < 22) s.cx = mix(228, pinCx, smooth(hopT));
    else if (f < 76) s.cx = pinCx;
    else s.cx = mix(pinCx, 228, smooth(retT));

    s.crouch = max(userCrouch, pinHold * 0.48);
    s.airY = hopArc * 22;
    s.spineStretch = hopArc * 0.14 + pinHold * 0.06;
    s.pitch = (inHop ? mix(-0.18, 0.12, hopT) : 0) + pinHold * 0.06 - biteOpen * 0.10 + clampHold * 0.06;
    s.neckStretch = pinHold * 4.5 + clampHold * 3.0;
    s.headPitch = headPitchOff - biteOpen * 0.14 + clampHold * 0.18;

    // Clamped suffocation head-pull torque (F56..70)
    if (f >= 56 && f <= 70) {
      const env = sin(((f - 56) / 14) * PI);
      s.headOffsetX = sin((f - 56) * 1.4) * 2.8 * env;
      s.headOffsetY = cos((f - 56) * 1.4) * 1.6 * env;
      s.headPitch += sin((f - 56) * 1.4) * 0.07 * env;
    }

    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 84, 102)), 0, 1));
    s.tailLift = inHop ? 0.35 : -0.22 * pinHold;
    s.tailTension = 0.94;

    // TRUE BITE CYCLE: wide open (roar -> bite) -> F54 SNAP COMPLETELY SHUT (clenched fierce!)
    if (f >= 38 && f < 49) s.expression = 'roar';
    else if (f >= 49 && f < 54) s.expression = 'bite';
    else if (f >= 54 && f <= 78) s.expression = 'fierce';
    else if (f >= 4 && f < 38) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 39 && f <= 52) { s.roarWave = { life: 1 - (f - 39) / 13, scale: 0.85 }; s.steam = 0; }
    if (f >= 54 && f <= 66) {
      s.biteSnap = 1 - (f - 54) / 12;
      if (f <= 57) s.shake = { x: (f % 2 ? 4 : -4), y: 2 };
      s.steam = 0;
    }

    if (f < 6) {
      s.feet = pinInPlaceFeet(228, [-38, +60, -54, +44]);
    } else if (inHop) {
      const px = s.cx - 42, shx = px + 84;
      s.feet = [
        { x: px - 8, lift: hopArc * 10, toePitch: -0.28 },
        { x: shx + 34, lift: hopArc * 12, toePitch: 0.24 },
        { x: px - 18, lift: hopArc * 10, toePitch: -0.30 },
        { x: shx + 24, lift: hopArc * 12, toePitch: 0.26 },
      ];
    } else if (f < 76) {
      s.feet = pinInPlaceFeet(pinCx, [-38, +66, -54, +54]);
    } else {
      s.feet = buildCrossStepFeet(pinCx, 228, retT, 9);
    }

    if (f >= 22 && f <= 36) {
      s.stompWave = { x: pinCx + 48, y: GROUND_Y, life: 1 - (f - 22) / 14, scale: 1.08 };
      if (f <= 25) s.shake = { x: 3, y: 2 };
    }
    return true;
  }

  // =========================================================================
  // 27. pivot_ohtani_whip — 저자세 축회전 후방 견제 · 오타니급 실궤적 리본!
  // =========================================================================
  if (sheet.id === 'pivot_ohtani_whip') {
    const [pawDx, pawDy, pawAng, pawW, hYaw, bodyRoll] = LION_PIVOT_WHIP_TRACK(f);
    const [, , , , hYawPrev] = LION_PIVOT_WHIP_TRACK(max(0, f - 1));
    const lowEnv = win(f, 4, 16, 56, 72);
    const coil = win(f, 10, 22, 26, 30);
    const whip = win(f, 27, 36, 42, 52);

    s.crouch = max(userCrouch, lowEnv * 0.62);
    s.pitch = coil * 0.08 - whip * 0.08;
    s.arch = archOff - coil * 0.20 + whip * 0.24;
    s.headYaw = hYaw;
    s.headYawVel = hYaw - hYawPrev;
    s.headPitch = headPitchOff - lowEnv * 0.06;
    s.bodyTwist = bodyRoll * 0.95;
    s.bodyTwistPhase = (f - 24) * 0.16;
    s.maneSway = coil * 1.1 - whip * 1.5;
    s.clawsOut = max(userClaws, clamp(ramp(f, 10, 18) * (1 - ramp(f, 60, 74)), 0, 1));
    s.tailWave = u * PI * 10;
    s.tailLift = mix(-0.18, 0.56, whip);
    s.tailTension = 0.98;
    s.expression = (f >= 28 && f <= 48) ? 'roar' : (f >= 6 && f <= 66 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const shX = s.cx + 42;
    const shY = GROUND_Y - 80 + s.crouch * 21.5;
    if (pawW > 0.03) {
      s.paws = [
        null,
        { x: shX + pawDx, y: shY + pawDy, ang: pawAng, spread: 1.24 + whip * 0.30, weight: pawW },
      ];
    }

    // OHTANI-GRADE PATH-SAMPLED 3-LAYER GOLDEN SWING RIBBON + 4 CLAW TRACKS + GHOST CELS + APEX FLASH!
    const trailAlpha = ramp(f, 25, 29) * (1 - ramp(f, 39, 48));
    const apexDt = f - 36;
    if (trailAlpha > 0.02 || (apexDt >= 0 && apexDt <= 17)) {
      s.swipeTrail = {
        alpha: trailAlpha,
        length: 8.4,
        legIdx: 3,
        flash: (apexDt >= 0 && apexDt <= 17)
          ? { dt: apexDt, aim: [shX + 88, shY + 22], strength: 0.92, tilt: -0.18, dir: 1 }
          : null,
      };
      s.echo = clamp(trailAlpha * 0.80, 0, 0.80);
    }
    if (f >= 29 && f <= 44) s.tailWhip = { life: 1 - (f - 29) / 15, scale: 1.08 };
    const bursts = [];
    if (f >= 18 && f <= 46) bursts.push({ x: s.cx - 46, y: GROUND_Y, age: f - 18, dir: -1, scale: 1.06 });
    if (f >= 35 && f <= 63) bursts.push({ x: s.cx + 18, y: GROUND_Y, age: f - 35, dir: +1, scale: 1.14 });
    if (bursts.length) s.chalkBursts = bursts;
    if (f >= 35 && f <= 38) s.shake = { x: (f % 2 ? 5 : -4), y: (f % 3 ? -3 : 2) };
    if (f >= 48 && f <= 62) s.stompWave = { x: shX + 18, y: GROUND_Y, life: 1 - (f - 48) / 14, scale: 0.94 };
    return true;
  }

  // =========================================================================
  // 28. prey_back_drag — 220kg 턱힘 사냥감 뒷걸음 끌기 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'prey_back_drag') {
    const dist = -(abs(sheet.travel) || 48);
    const worldX = (t) => pulsedWorldX(t, sheet.n, dist, 0.22, 0.18, 2);
    s.scrollX = worldX(f);
    const pullWave = sin(u * PI * 4);
    s.crouch = max(userCrouch, 0.44 + max(0, pullWave) * 0.14);
    s.pitch = 0.08 + pullWave * 0.03;
    s.neckPitch = 0.24;
    s.neckStretch = 5.5 + max(0, pullWave) * 2.5;
    s.headPitch = headPitchOff + 0.18;
    s.maneSway = 0.55;
    s.clawsOut = max(userClaws, 0.92);
    s.tailLift = -0.24;
    s.tailTension = 0.88;
    s.expression = 'fierce';

    const stanceFrac = 0.72;
    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.50, stanceFrac, restOffset: -38, liftH: 8, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.25, stanceFrac, restOffset: +62, liftH: 8, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.00, stanceFrac, restOffset: -54, liftH: 8, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.75, stanceFrac, restOffset: +48, liftH: 8, toeScale: 0.14, dir: -1 }),
    ];
    if (f % 30 < 12) s.dust.push({ x: s.cx + 66, y: GROUND_Y, life: 1 - (f % 30) / 12, size: 0.85 });
    return true;
  }

  // =========================================================================
  // 29. mane_armor_tank — 두꺼운 갈기 목 방어 · 강타 버팀 (African Lion Exclusive!)
  // =========================================================================
  if (sheet.id === 'mane_armor_tank') {
    const brace = win(f, 0, 8, 30, 42);
    const impact = win(f, 8, 11, 16, 24);
    const counter = win(f, 40, 50, 78, 94);
    const slideT = clamp((f - 10) / 16, 0, 1);
    const retT = clamp((f - 82) / 22, 0, 1);

    if (f < 10) s.cx = 228;
    else if (f < 26) s.cx = mix(228, 214, smooth(slideT));
    else if (f < 82) s.cx = 214;
    else s.cx = mix(214, 228, smooth(retT));

    s.hitFlash = win(f, 8, 10, 13, 17);
    s.furBounce = (f >= 8 && f <= 34) ? 1 - (f - 8) / 26 : 0; // Thick mane tufts explode off neck armor!
    s.crouch = max(userCrouch, brace * 0.54 + counter * 0.22);
    s.pitch = brace * 0.12 - counter * 0.10;
    s.arch = archOff + brace * 0.34 + counter * 0.18;
    // Tuck chin deep into thick mane shield on impact, then snap head forward to roar!
    s.neckPitch = brace * 0.24 - counter * 0.14;
    s.headPitch = headPitchOff + brace * 0.24 - counter * 0.18;
    s.headOffsetX = -impact * 4.5 + counter * 2.5;
    s.maneSway = -impact * 1.4 + counter * sin(f * 0.36) * 0.55;
    s.clawsOut = max(userClaws, 0.85);
    s.tailLift = -0.22 * brace + 0.26 * counter;
    s.tailTension = 0.92;
    s.expression = (f >= 8 && f <= 20) ? 'hurt' : (f >= 42 && f <= 84 ? 'roar' : 'fierce'); // ZERO blank front stare!

    if (f >= 44 && f <= 82) { s.roarWave = { life: 1 - (f - 44) / 38, scale: 1.18 }; s.steam = 0; }
    if (f >= 9 && f <= 13) s.shake = { x: -5, y: 2 };
    if (f >= 12 && f <= 26) {
      s.dust.push({ x: s.cx + 42, y: GROUND_Y, life: 1 - (f - 12) / 14, size: 1.15 });
      s.stompWave = { x: s.cx + 36, y: GROUND_Y, life: 1 - (f - 12) / 14, scale: 0.96 };
    }
    if (f < 26) {
      s.feet = buildCrossStepFeet(228, 214, slideT, 7);
    } else if (f < 82) {
      s.feet = pinInPlaceFeet(214, [-38, +62, -54, +48]);
    } else {
      s.feet = buildCrossStepFeet(214, 228, retT, 8);
    }
    return true;
  }

  // =========================================================================
  // 30. injured_limp — 부상 앞발 절뚝 보행 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'injured_limp') {
    const dist = sheet.travel || 72;
    const worldX = (t) => pulsedWorldX(t, sheet.n, dist, 0.24, 0.18, 1);
    s.scrollX = worldX(f);
    const dip = pow(max(0, sin(u * PI * 2)), 1.6);
    s.crouch = max(userCrouch, 0.20 + dip * 0.22);
    s.bodyDrop = 3.5 + dip * 5.0;
    s.pitch = 0.05 + dip * 0.04;
    s.neckPitch = 0.14;
    s.headPitch = headPitchOff + 0.16;
    s.maneSway = sin(u * PI * 2) * 0.32;
    s.fatigue = max(fatigueOpt, 0.72);
    s.steam = clamp(max(s.steam, 0.45 + max(0, -baseBr) * 0.45), 0, 1);
    s.tailLift = -0.34;
    s.tailTension = 0.14;
    s.expression = 'tired';
    s.blink = win(f, 88, 94, 100, 108);

    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.50, stanceFrac: 0.70, restOffset: -38, liftH: 8, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.22, stanceFrac: 0.72, restOffset: +58, liftH: 9, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.00, stanceFrac: 0.70, restOffset: -54, liftH: 8, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: sheet.n, phaseOffset: 0.74, stanceFrac: 0.60, restOffset: +42, liftH: 5, toeScale: 0.16 }),
    ];
    return true;
  }

  // =========================================================================
  // 31. crowd_dominate — 100대 1 포위 저자세 경계 · 위협 스탬프 (ZERO front stare!)
  // =========================================================================
  if (sheet.id === 'crowd_dominate') {
    const shift = sin(u * PI * 2) * 10;
    const stompLift = win(f, 22, 30, 34, 38);
    const roarEnv = win(f, 58, 66, 94, 108);

    s.cx = 228 + shift;
    s.crouch = max(userCrouch, 0.48 + roarEnv * 0.12);
    s.pitch = 0.04 - roarEnv * 0.09;
    s.arch = archOff + 0.14 + roarEnv * 0.22;
    s.neckStretch = roarEnv * 4.5;
    s.headPitch = headPitchOff - 0.06 - roarEnv * 0.16;
    s.maneSway = sin(u * PI * 4) * 0.55;
    s.clawsOut = max(userClaws, 0.88);
    s.tailWave = u * PI * 8;
    s.tailLift = -0.26 + roarEnv * 0.42;
    s.tailTension = 0.96;
    s.expression = (f >= 58 && f <= 102) ? 'roar' : 'fierce'; // Strictly fierce <-> roar!

    const px = s.cx - 42;
    const shx = px + 84;
    const shY = GROUND_Y - 80 + s.crouch * 21.5;
    s.feet = [
      { x: 228 - 38, lift: 0, toePitch: 0 },
      { x: 228 + 60, lift: 0, toePitch: 0 },
      { x: 228 - 54, lift: 0, toePitch: 0 },
      { x: 228 + 44, lift: 0, toePitch: 0 },
    ];
    if (stompLift > 0.04) {
      s.paws = [
        null,
        { x: shx + 22, y: shY + mix(52, 22, stompLift), ang: 0.32, spread: 1.25, weight: clamp(stompLift * 1.4, 0, 1) },
      ];
    }
    if (f >= 36 && f <= 52) {
      s.stompWave = { x: shx + 22, y: GROUND_Y, life: 1 - (f - 36) / 16, scale: 1.02 };
      if (f <= 38) s.shake = { x: 2, y: 2 };
    }
    if (f >= 60 && f <= 98) { s.roarWave = { life: 1 - (f - 60) / 38, scale: 1.18 }; s.steam = 0; }
    return true;
  }

  // =========================================================================
  // 32. collapse_fall — 치명타 비틀거림 → 사바나 붕괴 (100% visible prone limbs!)
  // =========================================================================
  if (sheet.id === 'collapse_fall') {
    const shock = win(f, 0, 3, 10, 18);
    const st1 = clamp((f - 10) / 18, 0, 1);
    const st2 = clamp((f - 32) / 18, 0, 1);
    const fallT = smooth(clamp((f - 48) / 22, 0, 1));

    if (f < 10) s.cx = 238;
    else if (f < 28) s.cx = mix(238, 224, smooth(st1));
    else if (f < 32) s.cx = 224;
    else if (f < 50) s.cx = mix(224, 212, smooth(st2));
    else s.cx = 212;

    s.hitFlash = win(f, 0, 2, 6, 12);
    s.furBounce = f <= 26 ? 1 - f / 26 : 0;
    s.prone = fallT;
    s.crouch = max(userCrouch, (1 - fallT) * (0.28 + st2 * 0.45));
    s.pitch = -shock * 0.14 + fallT * 0.06;
    s.arch = archOff + shock * 0.30 - fallT * 0.16;
    s.neckPitch = -shock * 0.12 + fallT * 0.18;
    s.headPitch = headPitchOff - shock * 0.24 + fallT * 0.16;
    s.fatigue = max(fatigueOpt, 0.55 + fallT * 0.45);
    s.tailLift = -0.35 * fallT;
    s.tailTension = mix(0.65, 0.12, fallT);
    s.expression = f < 56 ? 'hurt' : 'tired';
    s.blink = fallT > 0.8 ? win(f, 82, 88, 96, 104) : 0;

    if (f < 28) {
      s.feet = buildCrossStepFeet(238, 224, st1, 8, s.crouch);
    } else if (f < 50) {
      s.feet = buildCrossStepFeet(224, 212, st2, 7, s.crouch);
    } else {
      s.feet = proneFeet(212, fallT);
    }
    if (f <= 4) s.shake = { x: -5, y: 2 };
    if (f >= 68 && f <= 86) {
      s.stompWave = { x: 218, y: GROUND_Y, life: 1 - (f - 68) / 18, scale: 1.24 };
      if (f <= 71) s.shake = { x: 0, y: 4 };
    }
    return true;
  }

  // =========================================================================
  // 33. down_exhaust — 쓰러진 채 거친 호흡과 얕은 입김 (prone=1.0 fully grounded!)
  // =========================================================================
  if (sheet.id === 'down_exhaust') {
    const pantBr = asymBreath((u * 3) % 1);
    s.cx = 212;
    s.prone = 1.0;
    s.crouch = 0;
    s.breath = pantBr * 1.45;
    s.bellyLag = pantBr * 0.85;
    s.pitch = 0.06;
    s.arch = -0.14 + pantBr * 0.08;
    s.neckPitch = 0.18;
    s.headPitch = headPitchOff + 0.16 + pantBr * -0.025;
    s.fatigue = 1.0;
    s.steam = clamp(0.28 + max(0, -pantBr) * 0.72, 0, 1);
    s.sigh = win(f, 94, 104, 118, 128);
    s.blink = win(f, 88, 96, 110, 120);
    s.tailLift = -0.36;
    s.tailTension = 0.10;
    s.expression = 'tired';
    s.feet = proneFeet(212, 1.0);
    return true;
  }

  // =========================================================================
  // 34. king_rise_roar — 제왕의 부활 · 4발 재기상 포효 (0 floating rise!)
  // =========================================================================
  if (sheet.id === 'king_rise_roar') {
    const riseFront = smooth(clamp((f - 14) / 28, 0, 1));
    const riseFull  = smooth(clamp((f - 34) / 26, 0, 1));
    const roarEnv   = win(f, 66, 76, 102, 114);

    s.cx = mix(212, 228, riseFull);
    s.prone = 1 - riseFull;
    s.crouch = max(userCrouch, riseFront * (1 - riseFull) * 0.75 + (1 - ramp(f, 58, 72)) * riseFull * 0.28);
    s.pitch = mix(0.06, -0.06, riseFront) * (1 - riseFull) - roarEnv * 0.10;
    s.arch = archOff + roarEnv * 0.24;
    s.neckStretch = roarEnv * 5.0;
    s.headPitch = headPitchOff + mix(0.16, -0.04, riseFront) - roarEnv * 0.18;
    s.maneSway = roarEnv * sin(f * 0.38) * 0.5;
    s.clawsOut = max(userClaws, roarEnv * 0.85);
    s.tailLift = mix(-0.36, 0.34 * roarEnv, riseFull);
    s.tailTension = mix(0.12, 0.90, riseFull);
    s.expression = f < 26 ? 'tired' : (f >= 68 && f <= 108 ? 'roar' : 'fierce');

    if (f < 36) {
      s.feet = proneFeet(s.cx, s.prone);
    } else if (f < 62) {
      // Smooth grounded foot tuck from prone to standing (ZERO air float!)
      const tuck = smooth((f - 36) / 26);
      const pf = proneFeet(s.cx, 1 - tuck);
      const px = s.cx - 42, shx = px + 84;
      const sf = [
        { x: px + 6, lift: 0, toePitch: 0 }, { x: shx + 17, lift: 0, toePitch: 0 },
        { x: px - 11, lift: 0, toePitch: 0 }, { x: shx + 2, lift: 0, toePitch: 0 },
      ];
      s.feet = pf.map((p, i) => ({ x: mix(p.x, sf[i].x, tuck), lift: 0, toePitch: 0 }));
    }
    if (f >= 50 && f <= 66) s.stompWave = { x: s.cx + 28, y: GROUND_Y, life: 1 - (f - 50) / 16, scale: 0.96 };
    if (f >= 70 && f <= 106) { s.roarWave = { life: 1 - (f - 70) / 36, scale: 1.24 }; s.steam = 0; }
    return true;
  }

  return false;
}
