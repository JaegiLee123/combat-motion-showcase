// Siberian (Amur) Tiger (X+ Rank · 270 kg · 3.3m Body+Tail) Phase 2 Signature Animations (25 New Pure-Solo Motions: 10~34)
// Strictly enforces all 10 distilled quality invariants:
//   - 100% real-time 60fps predator kinetics (ZERO baked-in fake slow-mo or 5F frozen hitstop!)
//   - ZERO PPT FX (pure physical snow/water/sakuga splinters & 4-blade claw arcs!)
//   - TRUE bite jaw-clamp shut (roar/bite -> clenched fierce!)
//   - Locked expression on continuous running/swimming (ZERO distracting face flickering!)
//   - 0.00px IK error, 0 unintended floating feet, visible folded prone limbs & chin strictly above GROUND_Y!
//   - ZERO frantic bipedal paw trembling (victory_roar), ZERO vertical head nodding (face_flinch), ZERO blank front stare (crowd_brace)!

import { asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './tiger-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, pow, abs } = Math;

// Monotone cubic Hermite keyframe track (inspired by ohtani-motion.js):
// guarantees C1-smooth continuous sub-frame acceleration & whip arcs with ZERO rebound or buzzing!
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

// 30. face_flinch smooth weighted 3D left-right head shake curve: [f, headYaw(rad), headPitchAdd]
// Sweeps all the way through +82° (full 3D front-turning face!) -> -26° away -> +56° rebound -> 0° razor glare (ZERO buzzing!)
const FLINCH_SHAKE_TRACK = track([
  [0,   0.00,  0.00],
  [20,  0.00,  0.00],
  [30,  1.42,  0.04],  // +82° unmistakably turned toward camera (33-angle 3D front face!)
  [41, -0.44, -0.04],  // -25° brisk whip back past center into far profile
  [51,  0.96,  0.03],  // +55° lighter weighted rebound turn
  [61, -0.14, -0.01],  // damped settle
  [70,  0.00,  0.00],
  [84,  0.00,  0.00],
]);

// 21. snow_shake authentic heavy big-cat 3D torsional shake: [f, headYaw(rad), rollPhase, bodyDropAdd]
// Sweeps full 3D dead-front (+95°!) <-> away (-28°) at natural heavy feline cadence + body roll & weight shift!
const SNOW_SHAKE_TRACK = track([
  [0,   0.00,  0.00, 0.0],
  [14,  0.00,  0.00, 3.8], // Gather & dip shoulders low before shake
  [25,  1.58,  1.57, 5.2], // +91° full 3D dead-front whip #1!
  [36, -0.48,  3.14, 1.2], // -28° far-side roll #1!
  [47,  1.66,  4.71, 5.6], // +95° peak centrifugal whip #2!
  [58, -0.50,  6.28, 1.0], // -29° far-side roll #2!
  [69,  1.46,  7.85, 4.4], // +84° strong whip #3!
  [80, -0.36,  9.42, 1.4], // -21° far-side roll #3!
  [91,  0.84, 10.99, 2.6], // +48° damped deceleration
  [102, -0.12, 12.20, 0.8],
  [112, 0.00, 12.56, 0.0],
  [126, 0.00, 12.56, 0.0],
]);

// 27. tail_whip_pivot Ohtani-grade monotone cubic kinetic chain!
// [f, pawDxFromSh, pawDyFromSh, pawAng, pawWeight, headYaw, rearAmt]
// Deep low-back slot windup -> explosive hip-led 210° sweeping crescent arc cleanly below chin -> weighted follow-through!
const PIVOT_WHIP_TRACK = track([
  [0,   18,  44,  0.10, 0.00, 0.00, 0.00],
  [10,   2,  38,  0.62, 0.72, 0.92, 0.04], // Gather + 3D head turns sharply toward rear/flank threat!
  [18, -28,  38,  1.25, 0.98, 1.48, 0.08], // Deep low-back "slot" coil (+85° dead-front threat lock!)
  [24, -32,  34,  1.38, 1.00, 1.04, 0.16], // Hips & torso drive ahead while paw coils deep in slot!
  [28,  -2,  46,  0.86, 1.00, 0.34, 0.24], // Explosive low-sweep launch!
  [32,  46,  38,  0.26, 1.00, 0.06, 0.34], // Blinding acceleration sweeping through lower snow arc!
  [36,  78,   8, -0.26, 1.00, 0.00, 0.38], // APEX CONTACT! Outstretched shoulder-height slash cleanly BELOW roaring chin!
  [40,  66,  -2, -0.52, 1.00, 0.00, 0.34], // Clean crisp follow-through (never covers roaring jaw!)
  [46,  46,  24,  0.20, 0.90, 0.00, 0.20], // Weighted deceleration & recoil
  [54,  30,  42,  0.25, 0.45, 0.00, 0.06], // Re-plant near paw smoothly onto snow
  [60,  22,  48,  0.05, 0.00, 0.00, 0.00], // Grounded fierce guard
  [92,  18,  44,  0.00, 0.00, 0.00, 0.00],
]);

export const SHEETS_P2 = [
  // === 표현 (+4 -> 7종) ===
  {
    id: 'chuff_scent',
    name: '설원 냄새 추적과 플레멘 반응',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 42, 86, 132, 168],
    notes: ['경계 출발', '설면 저자세 냄새 추적', '고개 들며 플레멘 반응', '양안 깜빡임·경계 확인', '원위치 복귀'],
    line: '눈밭의 피·체취 흔적을 코끝으로 낮게 훑은 뒤, 고개를 들어 공기 중 냄새를 읽는 대형 고양이과 특유의 플레멘(Flehmen) 추적 동작입니다.',
    use: '추격 오프닝, 100명 기척 감지 인서트, 대진 빌드업 연출',
    detail: '어깨가 자연스레 내려가며 콧구멍 벌렁임과 겨울 입김이 분출된 뒤, 고개를 들어 사냥감을 식별하는 유연한 목·척추 아크.',
    sfx: [{ f: 46, kind: 'snort' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'chuff_warning',
    name: '18Hz 초저주파 위협 으르렁 · 발구르기',
    group: '표현',
    n: 132,
    travel: 0,
    keys: [0, 26, 48, 76, 114],
    notes: ['저자세 위협 코일', '오른앞발 경고 발구르기', '18Hz 초저주파 포효', '입 고정 미스트·설면 균열', '노려봄 복귀'],
    line: '상대의 근육을 일시 경직시킨다는 시베리아 호랑이 특유의 18Hz 초저주파 으르렁과 앞발 설면 경고 스탬프입니다.',
    use: '대치 기선제압, 100명 진영 위협 컷, 썸네일/오프닝 빌드업',
    detail: '오른앞발을 높이 들어 설면을 내리찍는 순간 눈보라·균열이 터지며 입 좌표 고정 포효 미스트가 정면 분출.',
    sfx: [{ f: 42, kind: 'stomp' }, { f: 48, kind: 'roar' }],
  },
  {
    id: 'victory_roar',
    name: '2족 직립 제왕의 포효',
    group: '표현',
    n: 156,
    travel: 0,
    keys: [0, 24, 58, 96, 138],
    notes: ['뒷발 코일 압축', '2족 직립 기립', '최고점 포효·10cm 발톱 전개', '안정적 앞발 균형 유지', '유연한 무음 착지'],
    line: '전투 승리 또는 맹수 대치 직전 2족으로 우뚝 솟아올라 설산이 울리도록 포효하는 시베리아 호랑이 제왕의 자세입니다.',
    use: '승리 세리머니, 100대 1 오프닝 등장, 맹수전 체급 과시',
    detail: '앞발 바들거림을 완전히 제거한 묵직하고 안정적인 2족 균형 + 앞면 팔 Z=3 최전경 고정 + 입 고정 겨울 포효 미스트.',
    sfx: [{ f: 34, kind: 'roar' }, { f: 134, kind: 'stomp' }],
  },
  {
    id: 'lick_paw',
    name: '교전 후 앞발 핥기와 발톱 털기',
    group: '표현',
    n: 168,
    travel: 0,
    keys: [0, 34, 72, 112, 150],
    notes: ['전투 종료 이완', '오른앞발 입가로 올림', '여유로운 앞발 핥기·눈감음', '발톱 튕겨 털어내기', '부드러운 착지'],
    line: '압도적 우위를 점한 뒤 여유롭게 오른앞발을 들어 핥고 10cm 발톱을 한 번 털어내는 최상위 고양이과 포식자의 여유입니다.',
    use: '라운드 간 브릿지, 압승 후 여유 인서트, 캐릭터성 강조 컷',
    detail: 'Z=3 앞발이 입가까지 자연스레 올라오며 양안 동기화 음영 눈감음과 미세한 고개 움직임, 마지막 발톱 털기 스냅까지 무부유 구현.',
    sfx: [{ f: 112, kind: 'whoosh' }, { f: 146, kind: 'step' }],
  },

  // === 이동 (+6 -> 8종) ===
  {
    id: 'snap_turn',
    name: '180° 2.5D 초고속 채찍 급선회',
    group: '이동',
    n: 96,
    travel: 0,
    keys: [0, 21, 24, 29, 68],
    notes: ['우측 매복 경계', '45° 맹수 회전 진입', '90° 정면 맹수 3D 교차', '180° 좌측 급제동 착지', '180° 원위치 재선회'],
    line: '33각도 맹수 두상 원화와 회전 3D 줄무늬 몸통으로 0.18초(11F) 만에 180°를 단숨에 꺾어 뒤를 잡는 2.5D 채찍 급선회입니다.',
    use: '100명 포위망 후방 급습 대응, 맹수전 각도 전환, 하이라이트 컷',
    detail: '0°→45°→90°→135°→180° 실사 도트 맹수 두상 + 입체 흰 가슴털·회전 줄무늬·채찍 꼬리 + 4겹 잔상 + 눈보라 급제동 착지.',
    sfx: [{ f: 18, kind: 'whoosh' }, { f: 29, kind: 'skid' }, { f: 62, kind: 'whoosh' }, { f: 73, kind: 'skid' }],
  },
  {
    id: 'side_stalk',
    name: '포위 횡이동 서클링',
    group: '이동',
    n: 120,
    travel: 64,
    keys: [0, 30, 60, 90, 112],
    notes: ['저자세 횡압박 시작', '앞발 교차 딛기', '어깨뼈 융기·시선 고정', '뒷발 묵직한 추종', '서클링 순환'],
    line: '먹잇감의 빈틈을 찾으며 낮은 자세로 어깨를 흔들지 않고 미끄러지듯 거리를 재는 고양이과 포위 서클링 보행입니다.',
    use: '1대1 탐색전, 코디악 불곰·실버백 눈치 싸움, 포위 대치 씬',
    detail: '단일 고정 매복 표정(fierce), 머리를 수평 고정한 저자세 4박자 횡보(부유 0건), 긴장한 꼬리 끝 S파동.',
    sfx: [{ f: 24, kind: 'step' }, { f: 84, kind: 'step' }],
  },
  {
    id: 'back_evade',
    name: '고양이과 스프링 백스텝 회피',
    group: '이동',
    n: 84,
    travel: 0,
    keys: [0, 12, 22, 34, 64],
    notes: ['공격 감지·앞발 밀어냄', '14F 후방 스프링 도약', '공중 균형·시선 유지', '설면 미끄럼 착지', '교차 스텝 원위치'],
    line: '상대의 일격을 보자마자 앞발로 눈밭을 차 0.23초 만에 뒤로 튕겨 나가는 고양이과 특유의 초탄력 스프링 백스텝입니다.',
    use: '불곰 훅·하마 돌진 회피 컷, 반격 직전 거리 벌리기',
    detail: '실시간 14F 후방 탄도 도약 + 잔상 + 4발 눈밭 브레이킹 착지(stompWave) 후 무부유 교차 스텝 복귀.',
    sfx: [{ f: 10, kind: 'whoosh' }, { f: 26, kind: 'skid' }],
  },
  {
    id: 'brake_skid',
    name: '65km/h 4발 10cm 발톱 설원 급제동',
    group: '이동',
    n: 90,
    travel: 80,
    keys: [0, 16, 30, 48, 76],
    notes: ['고속 질주 진입', '10cm 발톱 설면 박음', '엉덩이 낮춘 4발 풀브레이크', '눈보라 분출·정지', '교차 스텝 정렬'],
    line: '전속력 질주 중 10cm 발톱을 눈밭에 깊숙이 박아 엉덩이를 낮추고 눈보라를 일으키며 급제동하는 동작입니다.',
    use: '급습 직후 급정지, 절벽·장애물 앞 브레이크, 급선회 연결 컷',
    detail: '고속 진입 잔상 → 4발 100% 발톱 전개 + 설면 균열/눈보라 파우더 분출 → 흔들림 없는 무부유 자세 정렬.',
    sfx: [{ f: 16, kind: 'skid' }, { f: 32, kind: 'stomp' }],
  },
  {
    id: 'rock_vault',
    name: '3.5m 수직 탄력 도약',
    group: '이동',
    n: 96,
    travel: 0,
    keys: [0, 20, 34, 48, 76],
    notes: ['깊은 뒷다리 압축', '수직 폭발 도약', '3.5m 공중 정점·사지 수납', '유연한 무음 착지 흡수', '경계 복귀'],
    line: '시베리아 호랑이가 바위·장애물이나 인간 진영 위로 단숨에 3.5m를 솟구쳐 오르는 수직 탄력 점프입니다.',
    use: '고지대 점령, 방패벽 뛰어넘기, 공중 입체 기동 연출',
    detail: '실시간 26F 포물선 수직 점프(airY=54px) + 도약 시 뒷다리 풀신전 + 공중 사지 수납 + 착지 충격 흡수.',
    sfx: [{ f: 18, kind: 'whoosh' }, { f: 46, kind: 'stomp' }],
  },
  {
    id: 'stalk_sprint_burst',
    name: '매복 정적 → 0.2초 제로백 급가속',
    group: '이동',
    n: 108,
    travel: 220,
    keys: [0, 26, 40, 56, 86],
    notes: ['완전 정적 매복', '어깨뼈 융기·꼬리 틱', '0.2초 폭발 첫 발차기', '수평 로터리 급가속', '전속력 진입'],
    line: '숨소리마저 죽인 완전한 매복 정적에서 단 0.2초 만에 65km/h 질주로 폭발 가속하는 시베리아 호랑이 제로백 런치입니다.',
    use: '기습 개시 컷, 100대 1 카운트다운 스타트, 긴장→폭발 전환',
    detail: '정적 매복(F0..34) → F36 뒷다리 폭발 킥 + 대형 눈보라 분출 + 4겹 잔상 → 수평 로터리 갤럽 가속(단일 고정 표정).',
    sfx: [{ f: 36, kind: 'stomp' }, { f: 42, kind: 'whoosh' }, { f: 68, kind: 'step' }, { f: 96, kind: 'stomp' }],
  },

  // === 수변 (+3 -> 3종) ===
  {
    id: 'river_swim',
    name: '아무르 강 수영',
    group: '수변',
    n: 120,
    travel: 96,
    keys: [0, 30, 60, 90, 112],
    notes: ['얼음강 진입·수면 위 머리', '앞발 수중 추진', '물결 파문·수면 활강', '뒷발 교차 킥', '유영 순환'],
    line: '호랑이는 물을 좋아하는 대형 고양이과 맹수입니다. 차가운 아무르 강 위로 머리와 등줄기를 드러낸 채 힘차게 헤엄칩니다.',
    use: '강 도하 추격전, 하마·악어 수변 대결 도입, 생태 다큐 인서트',
    detail: '반투명 얼음강 수면 레이어 + 단일 고정 매복 표정(얼굴 깜빡임 0) + 수중 4발 교차 영법 + 동심원 파문 및 수면 포말.',
    sfx: [{ f: 14, kind: 'splash' }, { f: 74, kind: 'splash' }],
  },
  {
    id: 'snow_shake',
    name: '물·눈 털어내기 바디 셰이크',
    group: '수변',
    n: 126,
    travel: 0,
    keys: [0, 22, 46, 78, 112],
    notes: ['젖은 털 경직 준비', '머리→어깨 회전 셰이크', '최대 원심 눈·물방울 비산', '허리→꼬리 위상차 전달', '산뜻한 마무리'],
    line: '강에서 나오거나 눈보라를 맞은 뒤 머리부터 어깨·허리·꼬리 순으로 묵직하게 3D 좌우 회전하며 물기와 눈을 털어내는 바디 셰이크입니다.',
    use: '도하 직후 전투 진입, 눈폭풍 탈출 컷, 리얼한 생태 디테일',
    detail: '33각도 3D 두상 좌우 회전(+58°↔-25°) + 3D 원통 줄무늬 위상차 롤링(목→어깨→등→꼬리) + 방향 전환 정점 원심 물·눈방울 비산.',
    sfx: [{ f: 24, kind: 'whoosh' }, { f: 48, kind: 'splash' }, { f: 74, kind: 'whoosh' }],
  },
  {
    id: 'ice_splash_lunge',
    name: '아무르 강 수변 기습 돌진',
    group: '수변',
    n: 96,
    hit: 36,
    travel: 0,
    keys: [0, 18, 32, 42, 76],
    notes: ['얕은 강물 매복', '물기둥 폭발 도약 돌진', '물보라 왕관·포효 덮치기', '턱 완전 폐쇄·착수', '교차 스텝 복귀'],
    line: '얕은 아무르 강 여울에서 폭발적으로 뛰쳐나가 거대한 물기둥과 톱니 파도 왕관을 터뜨리며 덮치는 수변 기습기입니다.',
    use: '강가 매복 급습, 하마·곰과의 수변전 오프닝 충격 컷',
    detail: '실시간 16F 수변 도약 + 거대 톱니 물기둥·물방울(tiger-water.js) + 4겹 잔상 + 착수 즉시 턱 완전 폐쇄(fierce).',
    sfx: [{ f: 22, kind: 'splash' }, { f: 24, kind: 'roar' }, { f: 38, kind: 'splash' }],
  },

  // === 공격 (+6 -> 9종) ===
  {
    id: 'power_hook',
    name: '단발 오른앞발 450kgf 강타 훅',
    group: '공격',
    n: 90,
    hit: 34,
    travel: 0,
    keys: [0, 16, 28, 34, 68],
    notes: ['우측 체중 코일', '기립 백스윙 장전', '450kgf 오른앞발 스윙', 'Z=3 4갈래 발톱 궤적', '무음 착지 복귀'],
    line: '체중 270kg을 실어 오른앞발 한 방으로 450kgf 충격을 꽂아 넣는 시베리아 호랑이 최강의 단발 강타 훅입니다.',
    use: '1타 KO 하이라이트, 실버백·인간 원펀치 격파, 썸네일 액션',
    detail: '실시간 60fps 스윙(슬로모션 0) + 앞면 팔 Z=3 최전경 고정 + 4겹 잔상 + 4갈래 10cm 발톱 궤적 + 착지 충격파.',
    sfx: [{ f: 22, kind: 'roar' }, { f: 33, kind: 'slash' }, { f: 64, kind: 'stomp' }],
  },
  {
    id: 'leaping_rake',
    name: '공중 양앞발 수직 내려찍기',
    group: '공격',
    n: 96,
    hit: 40,
    travel: 0,
    keys: [0, 18, 32, 40, 74],
    notes: ['도약 코일 압축', '수직 도약·양팔 만세 장전', '양앞발 수직 강타 낙하', '설면 균열·눈폭발', '교차 스텝 복귀'],
    line: '높이 솟구쳐 오른 뒤 양앞발을 머리 위로 모아 아래로 내리찍어 설면까지 갈라버리는 공중 수직 내려찍기입니다.',
    use: '지상 제압 피니셔, 쓰러진 적 추격타, 방어 진형 파괴',
    detail: '실시간 16F 수직 체공 후 6F 고속 수직 낙하 찍기 + 수직 4갈래 발톱 궤적 + 대형 설면 균열(stompWave) + 무부유 복귀.',
    sfx: [{ f: 20, kind: 'roar' }, { f: 38, kind: 'slash' }, { f: 40, kind: 'stomp' }],
  },
  {
    id: 'low_sweep',
    name: '초저자세 하단 발목 후리기',
    group: '공격',
    n: 88,
    hit: 32,
    travel: 0,
    keys: [0, 16, 28, 34, 68],
    notes: ['초저자세 침잠', '오른앞발 후방 장전', '지면 스치는 10cm 하단 휩쓸기', '눈보라·4선 하단 궤적', '자세 복원'],
    line: '배가 눈밭에 닿을 듯 납작 엎드린 채 오른앞발을 지면 가까이 길게 뻗어 상대의 발목·정강이를 베어 넘기는 하단 후리기입니다.',
    use: '인간 100명 다리 쓸기, 대형 맹수 균형 무너뜨리기, 카운터',
    detail: '초저자세(crouch=0.92) 유지 + Z=3 앞발 지면 수평 풀리치 스윙 + 눈 파우더 비산 + 0 부유 3발 고정 지지.',
    sfx: [{ f: 28, kind: 'slash' }, { f: 32, kind: 'skid' }],
  },
  {
    id: 'pin_maul',
    name: '양발 찍어누르기 → 급소 마무리',
    group: '공격',
    n: 114,
    hit: 54,
    travel: 0,
    keys: [0, 22, 42, 54, 86],
    notes: ['짧은 덮치기 도약', '양앞발 대상 찍어누름', '개구 조준(roar→bite)', 'F54 턱 완전 폐쇄·찢기', '교차 스텝 복귀'],
    line: '양앞발로 사냥감을 설면에 꾹 눌러 고정한 뒤 입을 크게 벌렸다가 송곳니를 완전히 닫아(폐쇄) 급소를 마무리하는 연쇄 킬 콤보입니다.',
    use: '1대1 결판 피니셔, 포식 본능 클라이맥스 컷',
    detail: '짧은 덮치기 착지(stompWave) → F42~53 개구 조준 → F54 즉시 clenched `fierce` 턱 완전 폐쇄 + 좌우 찢기 반동 + 무부유 복귀.',
    sfx: [{ f: 22, kind: 'stomp' }, { f: 42, kind: 'roar' }, { f: 54, kind: 'chomp' }],
  },
  {
    id: 'tail_whip_pivot',
    name: '저자세 축회전 후방 견제',
    group: '공격',
    n: 92,
    hit: 36,
    travel: 0,
    keys: [0, 18, 30, 36, 62],
    notes: ['후방 기척·압축', '3D 후방 주시·슬롯 장전', '골반 선행·210° 채찍 스윙', 'F36 정점 섬광·실궤적 리본', '제동 착지·교차 복귀'],
    line: '후방 기척을 3D 고개 돌림으로 포착해 낮게 감았다가, 골반 선행·오른앞발 210° 풀스윙과 3.3m 꼬리 채찍을 실궤적 리본·섬광과 함께 터뜨리는 고속 견제기입니다.',
    use: '다수 포위 측후방 견제, 100대 1 난전 빈틈 차단 하이라이트 컷',
    detail: '오타니급 실궤적 샘플링 3중 스크린 리본 + 4갈래 발톱 잔상·스파크 + 정점 비대칭 섬광·파편 + 피벗/제동 설면 파편 버스트 + 3.3m 꼬리 풍압 궤적.',
    sfx: [{ f: 18, kind: 'skid' }, { f: 28, kind: 'whoosh' }, { f: 35, kind: 'slash' }, { f: 36, kind: 'pop' }, { f: 48, kind: 'stomp' }],
  },
  {
    id: 'drag_prey',
    name: '270kg 턱힘 사냥감 뒷걸음 끌기',
    group: '공격',
    n: 120,
    travel: -48,
    keys: [0, 28, 60, 92, 114],
    notes: ['턱 완전 폐쇄 고정(fierce)', '뒷다리 강한 버팀 당김', '어깨·목 근력 팽팽함', '2차 뒷걸음 끌기', '힘든 끌기 순환'],
    line: '자기 체중 이상의 사냥감을 턱으로 꽉 문(완전 폐쇄) 채 4발로 눈밭을 파고들며 뒤로 질질 끌어가는 압도적 괴력 시퀀스입니다.',
    use: '사냥 성공 엔딩 컷, 270kg 호랑이 괴력 증명 인서트',
    detail: '전 구간 clenched `fierce` 턱 고정(절대 입 벌리지 않음) + 낮게 버틴 목·어깨 + 힘찬 후진 교차 4박자 스텝 & 눈 파임.',
    sfx: [{ f: 16, kind: 'step' }, { f: 46, kind: 'skid' }, { f: 76, kind: 'step' }, { f: 106, kind: 'skid' }],
  },

  // === 반응 (+3 -> 4종) ===
  {
    id: 'limp_walk',
    name: '부상 절뚝 보행',
    group: '반응',
    n: 144,
    travel: 72,
    keys: [0, 36, 72, 108, 134],
    notes: ['부상 오른앞발 조심 딛기', '무게중심 침강', '뒷다리 힘겨운 추종', '지친 호흡·겨울 입김', '절뚝임 순환'],
    line: '치열한 교전 끝에 앞발에 부상을 입고 무게를 덜어내며 절뚝거리는 비대칭 부상 보행입니다.',
    use: '장기전 후반부 위기 연출, 100대 1 체력 고갈 서사 컷',
    detail: '비대칭 4박자 보행(부상 오른앞발 짧은 체공·낮은 디딤 + 고개 끄덕임 없는 처진 호흡 + 지친 겨울 입김, 부유 0건).',
    sfx: [{ f: 28, kind: 'step' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'face_flinch',
    name: '안면 강타 1회 젖힘 · 3D 털어내기',
    group: '반응',
    n: 84,
    travel: 0,
    keys: [0, 8, 31, 41, 68],
    notes: ['안면 피격·털 비산', '단호한 1회 고개 젖힘', '3D 좌측 털어내기(+48°)', '3D 우측 되감기(-22°)', '매서운 시선 복귀'],
    line: '얼굴에 정타를 허용해 단 한 번 고개가 젖혀진 뒤, 33각도 3D 두상 회전으로 머리를 좌우로 묵직하게 툭 털어내고 즉시 살기 어린 눈빛으로 되돌아보는 반응입니다.',
    use: '코디악·실버백 반격 허용 후 버팀 컷, 맷집 연출',
    detail: '진동형 평면 흔들림 제거 — 33각도 3D 두상 회전(+48°↔-22°) + 자연스러운 목·어깨 3D 추종 + 코바람 분출 후 즉각 `fierce` 복귀.',
    sfx: [{ f: 2, kind: 'chomp' }, { f: 28, kind: 'snort' }],
  },
  {
    id: 'crowd_brace',
    name: '다수 포위 저자세 경계 · 위협 스탬프',
    group: '반응',
    n: 144,
    travel: 0,
    keys: [0, 32, 64, 96, 130],
    notes: ['저자세 사방 경계', '앞발 위협 스탬프', '전투 포효·송곳니 노출', '낮은 좌우 무게이동', '포위 버팀 유지'],
    line: '사방에서 몰려드는 다수의 적을 향해 낮게 웅크린 채 앞발을 구르고 송곳니를 드러내며 전의를 불태우는 포위 방어 태세입니다.',
    use: '100대 1 포위망 대치 씬, 수적 열세 속 야수 본능 연출',
    detail: '정면 멍때리기(front) 0% — 전 구간 매복 노려봄(fierce) ↔ 포효(roar) + 입 고정 포효 미스트 + 앞발 경고 스탬프.',
    sfx: [{ f: 34, kind: 'stomp' }, { f: 62, kind: 'roar' }, { f: 112, kind: 'snort' }],
  },

  // === 쓰러짐 (+3 -> 3종) ===
  {
    id: 'stumble_fall',
    name: '피격 비틀거림 → 설원 붕괴',
    group: '쓰러짐',
    n: 108,
    travel: 0,
    keys: [0, 18, 42, 68, 98],
    notes: ['치명타 직격·털 비산', '1차 비틀 뒷걸음', '무릎 꺾임·균형 붕괴', '설원 붕괴 충격(prone)', '접힌 사지 완전 노출'],
    line: '치명적 연타를 맞고 두 걸음 비틀거리다 마침내 앞뒤 다리가 꺾이며 설원 위로 무너져 내리는 붕괴 시퀀스입니다.',
    use: 'KO 패배 컷, 쓰러짐→재기상 연속 시퀀스 1막',
    detail: '피격 털 비산 → 2보 교차 비틀거림 → 무릎 꺾임 → 완전 붕괴(prone=1) 시 접힌 앞·뒷발 설면 위 100% 노출 & 턱 지면 위 고정.',
    sfx: [{ f: 2, kind: 'chomp' }, { f: 20, kind: 'step' }, { f: 42, kind: 'step' }, { f: 68, kind: 'stomp' }],
  },
  {
    id: 'down_pant',
    name: '쓰러진 채 거친 호흡과 겨울 입김',
    group: '쓰러짐',
    n: 132,
    travel: 0,
    keys: [0, 32, 66, 98, 124],
    notes: ['설원 붕괴 탈진 상태', '가슴 팽창 들숨', '상향 반사 겨울 입김', '무거운 양안 깜빡임', '탈진 호흡 순환'],
    line: '설원에 쓰러진 상태에서 접힌 앞발 위로 턱을 겨우 지탱하며 거칠게 가슴을 들썩이고 하얀 겨울 입김을 뿜어내는 탈진 상태입니다.',
    use: 'KO 직후 연출, 쓰러짐→재기상 연속 시퀀스 2막, 극한 한계 컷',
    detail: 'prone=1.0 완전 접지(앞발 전방 신전·뒷무릎 측면 접힘 100% 가시) + 턱 지면 위 고정 + 설면 상향 반사 겨울 입김.',
    sfx: [{ f: 36, kind: 'snort' }, { f: 102, kind: 'sigh' }],
  },
  {
    id: 'fierce_rise',
    name: '투지 부활 · 4발 재기상 포효',
    group: '쓰러짐',
    n: 114,
    travel: 0,
    keys: [0, 24, 52, 78, 104],
    notes: ['붕괴 상태·눈 번쩍', '10cm 발톱 설면 박음', '앞발 푸시업·뒷다리 탄성', '4발 기상·투지 포효', '전투 자세 완전 복구'],
    line: '쓰러진 상태에서 10cm 발톱을 눈밭에 박고 앞발로 밀어 올려 4발로 다시 일어나 포효하는 최상위 포식자의 투지 부활입니다.',
    use: '역전극 부활 컷, 쓰러짐→재기상 연속 시퀀스 3막',
    detail: 'down_pant(prone=1)에서 오차 없이 직결 → 발톱 전개 + 앞발 푸시업 + 디지티그레이드 뒷다리 기립 → 입 고정 포효 미스트.',
    sfx: [{ f: 26, kind: 'skid' }, { f: 52, kind: 'step' }, { f: 74, kind: 'roar' }],
  },
];

// Prone folded feline paw coordinates: front paws stretched sphinx-style forward (elbow stays ABOVE snow!), hind knee folded up cleanly!
function proneFeet(cx, pr, crouch = 0) {
  const px = cx - 45;
  const shx = px + 92;
  return [
    { x: px + 6 - crouch * 10 + pr * 16,  lift: 0, toePitch: 0 }, // farHind
    { x: shx + 18 + crouch * 30 + pr * 54, lift: 0, toePitch: 0 }, // farFront
    { x: px - 12 - crouch * 10 + pr * 28, lift: 0, toePitch: 0 }, // nearHind (stifle folds high & visible!)
    { x: shx + 4 + crouch * 26 + pr * 62,  lift: 0, toePitch: 0 }, // nearFront (stretched cleanly forward ABOVE snow!)
  ];
}

export function sampleTigerPoseP2(sheet, f, s, h) {
  const { walkFoot, gallopLeg, buildCrossStepFeet, fatigueOpt, userRear, userCrouch, userClaws, headPitchOff, archOff } = h;
  const n = sheet.n;
  const u = (f % n) / n;

  // =========================================================================
  // 10. chuff_scent — 설원 냄새 추적과 플레멘 반응
  // =========================================================================
  if (sheet.id === 'chuff_scent') {
    const sniff = win(f, 16, 42, 74, 96);
    const flehmen = win(f, 92, 114, 142, 168);
    const sniffBob = sniff * sin(f * 0.34) * 2.2;

    s.crouch = max(userCrouch, sniff * 0.56);
    s.pitch = sniff * 0.14 - flehmen * 0.06;
    s.neckPitch = sniff * 0.34 - flehmen * 0.24;
    s.neckStretch = sniff * 5.0 + flehmen * 2.5;
    s.headPitch = headPitchOff + sniff * 0.28 - flehmen * 0.16 + sniffBob * 0.015;
    s.headOffsetY = sniff * 6.0 + sniffBob - flehmen * 3.0;
    s.nostrilFlare = max(s.nostrilFlare, sniff * 0.85 + flehmen * 0.95);
    s.steam = clamp(max(s.steam, sniff * 0.62 + flehmen * 0.50), 0, 1);
    s.tailWave = u * PI * 4;
    s.tailLift = mix(0.05, -0.28, sniff) + flehmen * 0.18;
    s.tailTension = 0.45 + sniff * 0.35;
    s.blink = win(f, 134, 138, 142, 146);
    s.earTwitch = sin(win(f, 84, 88, 94, 98) * PI) * 1.1;
    s.expression = flehmen > 0.38 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    return true;
  }

  // =========================================================================
  // 11. chuff_warning — 18Hz 초저주파 위협 으르렁 · 발구르기
  // =========================================================================
  if (sheet.id === 'chuff_warning') {
    const coil = win(f, 4, 22, 102, 126);
    const pawLift = win(f, 22, 32, 36, 42);
    const stomp = win(f, 40, 43, 48, 56);
    const roarEnv = win(f, 46, 52, 86, 102);

    s.crouch = max(userCrouch, coil * 0.52 + stomp * 0.22);
    s.pitch = -pawLift * 0.07 + stomp * 0.09 + roarEnv * 0.04;
    s.arch = archOff + coil * 0.18 + roarEnv * 0.20;
    s.neckStretch = roarEnv * 5.0;
    s.headPitch = headPitchOff - pawLift * 0.10 + stomp * 0.06 - roarEnv * 0.08;
    s.clawsOut = max(userClaws, clamp(coil * 0.92, 0, 1));
    s.tailWave = u * PI * 7;
    s.tailLift = -0.32 * coil + roarEnv * 0.22;
    s.tailTension = 0.95;
    s.expression = (f >= 46 && f <= 96) ? 'roar' : (coil > 0.2 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const px = s.cx - 45;
    const shx = px + 92;
    s.feet = [
      { x: px + 4 - coil * 6,   lift: 0, toePitch: 0 },
      { x: shx + 18 + coil * 16, lift: 0, toePitch: 0 },
      { x: px - 12 - coil * 8,  lift: 0, toePitch: 0 },
      { x: shx + 4 + coil * 18 + pawLift * 14, lift: pawLift * 24, toePitch: pawLift * 0.36 },
    ];
    if (f >= 42 && f <= 58) {
      s.stompWave = { x: shx + 28, y: GROUND_Y, life: 1 - (f - 42) / 16, scale: 1.05 };
      if (f <= 45) s.shake = { x: (f % 2 ? 3 : -3), y: (f % 3 ? 2 : -2) };
    }
    if (f >= 48 && f <= 90) {
      s.roarWave = { life: 1 - (f - 48) / 42, scale: 1.12 };
      s.steam = 0;
    }
    return true;
  }

  // =========================================================================
  // 12. victory_roar — 2족 직립 제왕의 포효 (ZERO frantic forepaw trembling!)
  // =========================================================================
  if (sheet.id === 'victory_roar') {
    const rise = ramp(f, 10, 32);
    const desc = 1 - ramp(f, 108, 136);
    const r = max(userRear, rise * desc * 0.94);
    const preCoil = win(f, 0, 8, 14, 24);
    const landAbs = win(f, 132, 137, 142, 152);
    const chestExpand = win(f, 32, 54, 92, 112);

    s.rear = r;
    s.crouch = max(userCrouch, preCoil * 0.42 + landAbs * 0.34);
    s.pitch = -chestExpand * 0.14;
    s.arch = archOff - chestExpand * 0.24;
    s.breath = chestExpand * 1.3;
    s.headPitch = headPitchOff - chestExpand * 0.22;
    s.clawsOut = max(userClaws, clamp(ramp(f, 16, 30) * (1 - ramp(f, 126, 146)), 0, 1));
    s.tailWave = u * PI * 4;
    s.tailLift = -0.34 * r;
    s.tailTension = 0.72;
    s.expression = (f >= 30 && f <= 106) ? 'roar' : (r > 0.25 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 34 && f <= 96) {
      s.roarWave = { life: 1 - (f - 34) / 62, scale: 1.24 };
      s.steam = 0;
    }

    const pelX = mix(s.cx - 45, s.cx - 22, r);
    const pelY = mix(GROUND_Y - 82, GROUND_Y - 68, r) + s.crouch * 22.5;
    const spAng = mix(-0.03, -1.16, r) + s.pitch;
    const shX = pelX + cos(spAng) * 92 * mix(1.0, 0.96, r);
    const shY = pelY + sin(spAng) * 92 * mix(1.0, 0.96, r);
    // Calm, regal, heavy feline sway — ZERO frantic trembling!
    const calmSway = sin(f * 0.08) * 1.6 * chestExpand;
    if (r > 0.04) {
      s.paws = [
        { x: shX + 46 + calmSway, y: shY + 14 - chestExpand * 10, ang: 0.22 - chestExpand * 0.12, spread: 1.25, weight: clamp(r / 0.6, 0, 1) },
        { x: shX + 34 - calmSway, y: shY + 26 - chestExpand * 8,  ang: 0.30 - chestExpand * 0.10, spread: 1.25, weight: clamp(r / 0.6, 0, 1) },
      ];
    }
    if (f >= 134 && f <= 150) {
      s.stompWave = { x: s.cx + 42, y: GROUND_Y, life: 1 - (f - 134) / 16, scale: 0.96 };
    }
    return true;
  }

  // =========================================================================
  // 13. lick_paw — 교전 후 앞발 핥기와 발톱 털기
  // =========================================================================
  if (sheet.id === 'lick_paw') {
    const raise = win(f, 14, 34, 126, 150);
    const lick1 = sin(win(f, 38, 46, 62, 70) * PI);
    const lick2 = sin(win(f, 70, 78, 94, 102) * PI);
    const flick = win(f, 106, 112, 118, 126);
    const lickAmt = lick1 + lick2;

    s.crouch = max(userCrouch, raise * 0.24);
    s.pitch = raise * 0.05;
    s.neckPitch = raise * 0.14 + lickAmt * 0.06;
    s.headPitch = headPitchOff + raise * 0.22 - lickAmt * 0.14;
    s.headOffsetY = raise * 4.0 + lickAmt * 2.5;
    s.clawsOut = max(userClaws, flick * 0.95);
    s.blink = max(win(f, 44, 52, 62, 70), win(f, 76, 84, 92, 100));
    s.tailWave = u * PI * 3;
    s.tailLift = -0.14 + sin(u * PI * 2) * 0.08;
    s.tailTension = 0.20 + flick * 0.55;
    s.expression = fatigueOpt >= 0.55 ? 'tired' : 'normal';

    const px = s.cx - 45;
    const shx = px + 92;
    const shY = (GROUND_Y - 82) + s.crouch * 22.5 + sin(mix(-0.03, 0.05, s.crouch) + s.pitch) * 92;
    if (raise > 0.02) {
      s.paws = [
        null, // farFront stays cleanly planted on snow!
        {
          x: shx + mix(24, 38, raise) + flick * 18,
          y: shY + mix(32, 26, raise) - lickAmt * 3 + flick * 6,
          ang: mix(0.15, -0.22, raise) + flick * 0.65,
          spread: 1.0 + flick * 0.35,
          weight: raise,
        },
      ];
    }
    return true;
  }

  // =========================================================================
  // 14. snap_turn — 180° 2.5D 초고속 채찍 급선회 (33-Angle Head + 3D Torso!)
  // =========================================================================
  if (sheet.id === 'snap_turn') {
    // 0..18: Right fierce crouch coil (yaw = 0)
    // 18..29: 11F EXPLOSIVE 180° WHIP TURN (0 -> PI) with 4-layer echoes!
    // 29..62: Hard snow-skid landing & fierce left guard (yaw = PI)
    // 62..73: 11F EXPLOSIVE RETURN WHIP (PI -> 0) with 4-layer echoes!
    // 73..96: Hard right plant & ready stance (yaw = 0)
    const t1 = clamp((f - 18) / 11, 0, 1);
    const t2 = clamp((f - 62) / 11, 0, 1);
    const inT1 = f >= 18 && f <= 29;
    const inT2 = f >= 62 && f <= 73;

    let yaw = 0;
    let yawVel = 0;
    if (f < 18) { yaw = 0; yawVel = 0; }
    else if (f <= 29) { yaw = smooth(t1) * PI; yawVel = sin(t1 * PI) * 0.55; }
    else if (f < 62) { yaw = PI; yawVel = 0; }
    else if (f <= 73) { yaw = PI * (1 - smooth(t2)); yawVel = -sin(t2 * PI) * 0.55; }
    else { yaw = 0; yawVel = 0; }

    const turnEnergy = inT1 ? sin(t1 * PI) : (inT2 ? sin(t2 * PI) : 0);
    const plant1 = win(f, 28, 31, 35, 42);
    const plant2 = win(f, 72, 75, 79, 86);
    const coil1 = win(f, 4, 15, 18, 22);
    const coil2 = win(f, 50, 59, 62, 66);

    s.yaw = yaw;
    s.yawVel = yawVel;
    s.cx = 236 - sin(yaw) * 4;
    s.crouch = max(userCrouch, (coil1 + coil2) * 0.36 + (plant1 + plant2) * 0.28 + turnEnergy * 0.16);
    s.arch = archOff + turnEnergy * 0.28 + (plant1 + plant2) * 0.22;
    s.pitch = (coil1 + coil2) * 0.05 + (plant1 + plant2) * 0.06;
    s.headPitch = headPitchOff - turnEnergy * 0.05;
    s.clawsOut = max(userClaws, 0.88);
    s.echo = 0; // INVARIANT A6: ZERO echo on 2.5D snap turn!
    s.tailWave = u * PI * 8;
    s.tailLift = turnEnergy * 0.30;
    s.tailTension = 0.96;
    s.expression = 'fierce';

    // 3D local-space pivot footwork (left/right alternating lift during whip so zero skating or floating!)
    const l1 = inT1 ? sin(clamp((t1 - 0.10) / 0.72, 0, 1) * PI) * 14 : (inT2 ? sin(clamp((t2 - 0.20) / 0.72, 0, 1) * PI) * 14 : 0);
    const l2 = inT1 ? sin(clamp((t1 - 0.25) / 0.70, 0, 1) * PI) * 16 : (inT2 ? sin(clamp((t2 - 0.08) / 0.70, 0, 1) * PI) * 16 : 0);
    s.feet = [
      { dxLocal: -4, dzLocal: -2, lift: l1, toePitch: l1 * 0.02 }, // 0: L Hind
      { dxLocal: +6, dzLocal: -3, lift: l2, toePitch: l2 * 0.02 }, // 1: L Front
      { dxLocal: -4, dzLocal: +2, lift: l2 * 0.75, toePitch: l2 * 0.015 }, // 2: R Hind
      { dxLocal: +6, dzLocal: +3, lift: l1 * 0.75, toePitch: l1 * 0.015 }, // 3: R Front
    ];

    if (inT1) {
      s.dust.push({ x: s.cx + 22, y: GROUND_Y, life: 1 - t1, size: 1.15 });
      s.dust.push({ x: s.cx - 28, y: GROUND_Y, life: 1 - t1, size: 0.95 });
    }
    if (f >= 29 && f <= 42) {
      s.stompWave = { x: s.cx - 38, y: GROUND_Y, life: 1 - (f - 29) / 13, scale: 1.02 };
      if (f <= 31) s.shake = { x: -3, y: 2 };
    }
    if (inT2) {
      s.dust.push({ x: s.cx - 22, y: GROUND_Y, life: 1 - t2, size: 1.15 });
      s.dust.push({ x: s.cx + 28, y: GROUND_Y, life: 1 - t2, size: 0.95 });
    }
    if (f >= 73 && f <= 86) {
      s.stompWave = { x: s.cx + 38, y: GROUND_Y, life: 1 - (f - 73) / 13, scale: 1.02 };
      if (f <= 75) s.shake = { x: 3, y: 2 };
    }
    return true;
  }

  // =========================================================================
  // 15. side_stalk — 포위 횡이동 서클링 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'side_stalk') {
    const dist = sheet.travel || 64;
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.12, 0.14, 2);
    s.scrollX = worldX(f);
    const cr = max(userCrouch, 0.54 + sin(u * PI * 4) * 0.06);
    s.crouch = cr;
    s.bodyDrop = sin(u * PI * 4) * 1.6 + fatigueOpt * 2.5;
    s.pitch = 0.04 + sin(u * PI * 4) * 0.018;
    s.arch = archOff - 0.14 + sin(u * PI * 4) * 0.10;
    s.headPitch = headPitchOff - 0.06;
    s.clawsOut = max(userClaws, 0.45);
    s.tailWave = u * PI * 6;
    s.tailLift = -0.34 + sin(u * PI * 2) * 0.10;
    s.tailTension = 0.78;
    s.expression = fatigueOpt >= 0.70 ? 'tired' : 'fierce';

    const stanceFrac = 0.72;
    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -41, liftH: 8, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +66, liftH: 9, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -57, liftH: 8, toeScale: 0.14 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +52, liftH: 9, toeScale: 0.14 }),
    ];
    return true;
  }

  // =========================================================================
  // 16. back_evade — 고양이과 스프링 백스텝 회피 (World-Locked Takeoff & Catch!)
  // =========================================================================
  if (sheet.id === 'back_evade') {
    const coil = win(f, 0, 7, 10, 14);
    const hopT = clamp((f - 10) / 14, 0, 1);
    const inAir = f >= 10 && f < 24;
    const arc = inAir ? sin(hopT * PI) : 0;
    const skid = win(f, 24, 28, 34, 44);
    const retT = clamp((f - 44) / 36, 0, 1);

    const backCx = 180;
    if (f < 10) s.cx = 228;
    else if (f < 24) s.cx = mix(228, backCx, hopT);
    else if (f < 44) s.cx = backCx;
    else s.cx = mix(backCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.55 + skid * 0.62);
    s.airY = arc * 22;
    s.spineStretch = -coil * 0.10 + arc * 0.14 - skid * 0.12;
    s.pitch = coil * 0.08 + (inAir ? mix(0.18, -0.16, hopT) : 0) + skid * 0.06;
    s.arch = archOff + arc * 0.32 + skid * 0.24;
    s.headPitch = headPitchOff - s.pitch * 0.55;
    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 14) * (1 - ramp(f, 66, 80)), 0, 1));
    s.echo = inAir ? clamp(0.38 + arc * 0.54, 0, 0.92) : 0;
    s.tailWave = u * PI * 8;
    s.tailLift = inAir ? 0.45 : -0.18;
    s.tailTension = 0.92;
    s.expression = f <= 44 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    if (f < 10) {
      s.feet = pinInPlaceFeet(228, [-41, +63, -57, +47]);
    } else if (inAir) {
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + 92 * (1 + s.spineStretch);
      s.feet = [
        { x: px - 8 - arc * 18,  lift: arc * 10, toePitch: -0.25 },
        { x: shx + 26 + arc * 16, lift: arc * 12, toePitch: 0.25 },
        { x: px - 18 - arc * 22, lift: arc * 11, toePitch: -0.28 },
        { x: shx + 14 + arc * 14, lift: arc * 10, toePitch: 0.22 },
      ];
    } else if (f < 44) {
      s.feet = pinInPlaceFeet(backCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(backCx, 228, retT, 9);
    }
    if (f >= 10 && f <= 20) s.dust.push({ x: 266, y: GROUND_Y, life: 1 - (f - 10) / 10, size: 1.05 });
    if (f >= 24 && f <= 38) {
      s.stompWave = { x: backCx + 36, y: GROUND_Y, life: 1 - (f - 24) / 14, scale: 0.98 };
      s.dust.push({ x: backCx + 48, y: GROUND_Y, life: 1 - (f - 24) / 14, size: 1.25 });
    }
    return true;
  }

  // =========================================================================
  // 17. brake_skid — 65km/h 4발 10cm 발톱 설원 급제동
  // =========================================================================
  if (sheet.id === 'brake_skid') {
    const enterT = clamp(f / 16, 0, 1);
    const skidEnv = win(f, 14, 22, 46, 62);
    const retT = clamp((f - 54) / 32, 0, 1);

    const startCx = 196;
    const stopCx = 258;
    if (f < 16) s.cx = mix(startCx, stopCx - 16, enterT);
    else if (f < 48) s.cx = mix(stopCx - 16, stopCx, 1 - pow(1 - clamp((f - 16) / 32, 0, 1), 2.6));
    else if (f < 54) s.cx = stopCx;
    else s.cx = mix(stopCx, 228, smooth(retT));

    s.scrollX = (1 - pow(1 - clamp(f / 46, 0, 1), 2.4)) * sheet.travel;
    s.crouch = max(userCrouch, skidEnv * 0.62);
    s.spineStretch = -skidEnv * 0.14;
    s.pitch = -skidEnv * 0.24; // Rump drops low while front legs brace forward into the snow!
    s.arch = archOff + skidEnv * 0.36;
    s.headPitch = headPitchOff + skidEnv * 0.18;
    s.clawsOut = max(userClaws, clamp(ramp(f, 10, 18) * (1 - ramp(f, 70, 86)), 0, 1));
    s.echo = f <= 26 ? 0.72 * (1 - f / 26) : 0;
    s.tailWave = u * PI * 8;
    s.tailLift = 0.42 * skidEnv;
    s.tailTension = 0.94;
    s.expression = f <= 62 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    if (f < 16) {
      const px = s.cx - 45;
      const shx = px + 92;
      s.feet = [
        gallopLeg(px + 2,   enterT * 0.6, 0.14, 26, 36, 14, true),
        gallopLeg(shx + 12, enterT * 0.6, 0.58, 36, 26, 14, false),
        gallopLeg(px - 8,   enterT * 0.6, 0.04, 28, 38, 15, true),
        gallopLeg(shx + 2,  enterT * 0.6, 0.68, 38, 28, 14, false),
      ];
    } else if (f < 54) {
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + 92 * (1 + s.spineStretch);
      s.feet = [
        { x: px + 16,  lift: 0, toePitch: 0 },
        { x: shx + 34, lift: 0, toePitch: 0 },
        { x: px + 4,   lift: 0, toePitch: 0 },
        { x: shx + 24, lift: 0, toePitch: 0 },
      ];
    } else {
      s.feet = buildCrossStepFeet(stopCx, 228, retT, 9, 0);
    }

    if (f >= 16 && f <= 48) {
      const life = 1 - (f - 16) / 32;
      s.dust.push({ x: s.cx + 76, y: GROUND_Y, life, size: 1.45 });
      s.dust.push({ x: s.cx - 18, y: GROUND_Y, life: life * 0.85, size: 1.15 });
      if (f >= 18 && f <= 34) {
        s.stompWave = { x: s.cx + 68, y: GROUND_Y, life: 1 - (f - 18) / 16, scale: 1.10 };
      }
      if (f >= 18 && f <= 26) s.shake = { x: (f % 2 ? 2 : -2), y: 1 };
    }
    return true;
  }

  // =========================================================================
  // 18. rock_vault — 3.5m 수직 탄력 도약
  // =========================================================================
  if (sheet.id === 'rock_vault') {
    const coil = win(f, 2, 16, 19, 23);
    const jumpT = clamp((f - 20) / 26, 0, 1);
    const inAir = f >= 20 && f <= 46;
    const arc = inAir ? sin(jumpT * PI) : 0;
    const landAbs = win(f, 45, 49, 55, 66);

    s.crouch = max(userCrouch, coil * 0.92 + landAbs * 0.65);
    s.airY = arc * 54;
    s.spineStretch = -coil * 0.14 + sin(jumpT * PI * 2) * (inAir ? 0.14 : 0);
    s.pitch = coil * 0.08 + (inAir ? mix(-0.46, 0.34, jumpT) : 0) + landAbs * 0.10;
    s.arch = archOff + coil * 0.25 + (inAir ? sin(jumpT * PI) * 0.34 : 0) + landAbs * 0.28;
    s.headPitch = headPitchOff - s.pitch * 0.45;
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 20) * (1 - ramp(f, 64, 80)), 0, 1));
    s.echo = inAir ? clamp(0.32 + arc * 0.56, 0, 0.88) : 0;
    s.tailWave = u * PI * 6;
    s.tailLift = inAir ? mix(0.40, 0.65, jumpT) : -0.25 * coil;
    s.tailTension = 0.86;
    s.expression = (f >= 12 && f <= 58) ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    if (inAir) {
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + 92 * (1 + s.spineStretch);
      const tuck = sin(jumpT * PI);
      s.feet = [
        { x: px - 12 - (1 - tuck) * 20, lift: tuck * 16, toePitch: -0.40 },
        { x: shx + 22 + (1 - tuck) * 16, lift: tuck * 18, toePitch: 0.35 },
        { x: px - 22 - (1 - tuck) * 22, lift: tuck * 16, toePitch: -0.44 },
        { x: shx + 12 + (1 - tuck) * 16, lift: tuck * 18, toePitch: 0.38 },
      ];
    }
    if (f >= 19 && f <= 30) s.dust.push({ x: s.cx - 44, y: GROUND_Y, life: 1 - (f - 19) / 11, size: 1.25 });
    if (f >= 46 && f <= 62) {
      s.stompWave = { x: s.cx + 20, y: GROUND_Y, life: 1 - (f - 46) / 16, scale: 1.12 };
      if (f <= 48) s.shake = { x: (f % 2 ? 3 : -3), y: 2 };
    }
    return true;
  }

  // =========================================================================
  // 19. stalk_sprint_burst — 매복 정적 → 0.2초 제로백 급가속 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'stalk_sprint_burst') {
    const worldX = buildBeatWorldX([
      { f0: 36, f1: 58, dist: 62, power: 1.35 },
      { f0: 58, f1: 76, dist: 46, power: 0.88 },
      { f0: 76, f1: 96, dist: 68, power: 1.25 },
      { f0: 96, f1: 108, dist: 40, power: 0.90 },
    ]);
    s.scrollX = worldX(f);
    const wait = 1 - smooth(clamp((f - 34) / 6, 0, 1));
    const burst = smooth(clamp((f - 36) / 10, 0, 1));
    const launchBoost = win(f, 36, 39, 48, 56);

    const f0 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 43, landF: 61, pinF: 69, bias: 8, liftH: 17 },
      { liftF: 80, landF: 98, pinF: 104, bias: 8, liftH: 18 },
    ], -43);
    const f2 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 40, landF: 58, pinF: 66, bias: 8, liftH: 18 },
      { liftF: 77, landF: 95, pinF: 102, bias: 8, liftH: 18 },
    ], -57);
    const f1 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 34, landF: 51, pinF: 60, bias: 10, liftH: 17 },
      { liftF: 69, landF: 87, pinF: 95, bias: 10, liftH: 18 },
      { liftF: 100, landF: 108, pinF: 108, bias: 6, liftH: 12 },
    ], +64);
    const f3 = worldLockedScheduledFoot(f, worldX, s.cx, [
      { liftF: 36, landF: 54, pinF: 63, bias: 10, liftH: 18 },
      { liftF: 72, landF: 90, pinF: 98, bias: 10, liftH: 18 },
      { liftF: 102, landF: 108, pinF: 108, bias: 6, liftH: 12 },
    ], +48);
    s.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 1.25);
    const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
    const cycle = ((max(0, f - 36)) / 36) % 1;
    const extWave = burst * sin((cycle - 0.24) * PI * 2);

    s.crouch = max(userCrouch, wait * 0.92 + burst * (0.24 + max(0, -extWave) * 0.16));
    s.spineStretch = -wait * 0.12 + burst * clamp(extWave * 0.16 + 0.04, -0.10, 0.20);
    s.airY = airEnv * 7.5;
    s.bodyDrop = wait * 3.0 + imp.frontImpact * 5.8 + imp.hindImpact * 4.0;
    s.arch = archOff - wait * 0.16 - burst * extWave * 0.40 - imp.maxImpact * 0.14;
    s.pitch = burst * (cos((cycle - 0.24) * PI * 2) * 0.08 + (imp.frontImpact - imp.hindImpact) * 0.07);
    s.neckPitch = -s.pitch * 0.62 + 0.06 * burst;
    s.headPitch = headPitchOff - wait * 0.08 - s.pitch * 0.52;
    s.clawsOut = max(userClaws, 0.85 + burst * 0.10);
    s.echo = clamp(launchBoost * 0.88 + airEnv * 0.42, 0, 0.92);
    s.tailWave = u * PI * 9;
    s.tailLift = mix(-0.44, 0.54 + extWave * 0.12, burst);
    s.tailTension = 0.92;
    s.expression = 'fierce';
    for (const d of imp.dust) s.dust.push(d);
    if (f >= 36 && f <= 52) {
      s.stompWave = { x: s.cx - 56, y: GROUND_Y, life: 1 - (f - 36) / 16, scale: 1.24 };
      s.dust.push({ x: s.cx - 64, y: GROUND_Y, life: 1 - (f - 36) / 16, size: 1.40 });
      if (f <= 40) s.shake = { x: 0, y: 4 };
    } else if (imp.frontImpact > 0.48) {
      s.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.85, scale: 0.94 };
      s.shake = { x: 0, y: Math.round(imp.frontImpact * 3.2) };
    }
    return true;
  }

  // =========================================================================
  // 20. river_swim — 아무르 강 수영 (head proud above icy waterline, locked fierce!)
  // =========================================================================
  if (sheet.id === 'river_swim') {
    const surfaceY = GROUND_Y - 36; // 188
    const stroke = (u * 2) % 1;
    const bob = sin(stroke * PI * 2) * 2.2;

    s.bodyDrop = 24 + bob;
    s.pitch = -0.10 + cos(stroke * PI * 2) * 0.025; // Shoulders & head proud above river waterline!
    s.neckPitch = -0.14;
    s.headPitch = headPitchOff + 0.05 + sin(stroke * PI * 2) * 0.02;
    s.headOffsetY = -5 + bob * 0.35;
    s.arch = archOff + sin(stroke * PI * 2) * 0.14;
    s.clawsOut = max(userClaws, 0.35);
    s.wetness = 0.92;
    s.tailWave = u * PI * 6;
    s.tailLift = 0.50 + sin(u * PI * 4) * 0.10; // Tail skims just at river surface!
    s.tailTension = 0.45;
    s.expression = fatigueOpt >= 0.75 ? 'tired' : 'fierce'; // LOCKED expression — ZERO flicker!
    s.scrollX = (f / n) * sheet.travel;

    const px = s.cx - 45;
    const shx = px + 92;
    // TRUE FORWARD FELINE DOG-PADDLE (정방향 수영 스트로크):
    //   [0..0.56): DEEP POWER STROKE -> plunges LOW underwater & sweeps BACKWARD (+fwd -> -back) propelling tiger FORWARD!
    //   [0.56..1): TUCKED RECOVERY  -> folds HIGH toward chest/belly & glides FORWARD (-back -> +fwd)!
    const forwardSwimLeg = (bx, phaseOff, fwdReach, backKick, lowLift, highLift) => {
      const p = ((stroke - phaseOff) % 1 + 1) % 1;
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
      forwardSwimLeg(px - 2,   0.50, 22, 24,  4, 24),
      forwardSwimLeg(shx + 12, 0.25, 25, 25,  6, 28),
      forwardSwimLeg(px - 10,  0.00, 22, 24,  4, 24),
      forwardSwimLeg(shx + 2,  0.75, 25, 25,  6, 28),
    ];

    const splashCycle = (stroke * 2) % 1;
    s.water = {
      surfaceY,
      wake: 1.0,
      splash: splashCycle < 0.38 ? { x: shx + 24, life: 1 - splashCycle / 0.38, scale: 0.52 } : null,
    };
    return true;
  }

  // =========================================================================
  // 21. snow_shake — 물·눈 털어내기 3D 바디 셰이크 (3D headYaw + cylindrical bodyTwist — ZERO phone-buzz!)
  // =========================================================================
  if (sheet.id === 'snow_shake') {
    const prep = win(f, 0, 14, 18, 26);
    const bodyEnv = win(f, 18, 30, 86, 108);
    const tailEnv = win(f, 26, 38, 94, 116);

    const [hYaw, rollPh, dropAdd] = SNOW_SHAKE_TRACK(f);
    const [hYawPrev] = SNOW_SHAKE_TRACK(max(0, f - 1));
    const hYawVel = hYaw - hYawPrev;

    s.cx = 228 + sin(rollPh) * 3.2 * bodyEnv;
    s.crouch = max(userCrouch, prep * 0.36 + bodyEnv * (0.28 + sin(rollPh) * 0.14));
    s.bodyDrop = dropAdd + sin(rollPh) * 2.4 * bodyEnv + fatigueOpt * 2.2;
    s.pitch = -prep * 0.04 + sin(rollPh - 0.5) * 0.055 * bodyEnv;
    s.arch = archOff - prep * 0.10 + cos(rollPh - 0.8) * 0.34 * bodyEnv;
    // Authentic weighted 3D left-right head shake (+95° dead-front <-> -29° away) + 3D cylindrical torso stripe roll!
    s.headYaw = hYaw;
    s.headYawVel = hYawVel;
    s.headPitch = headPitchOff + prep * 0.12 + abs(hYaw) * 0.03;
    s.headOffsetX = 0; // ZERO phone-buzzing flat X jitter!
    s.headOffsetY = prep * 3.0 + sin(rollPh) * 2.2 * bodyEnv;
    s.bodyTwist = bodyEnv * 1.0;
    s.bodyTwistPhase = rollPh;
    s.blink = win(f, 110, 114, 118, 122); // Calm blink right after finishing shake!
    // Centrifugal water/snow spray peaks sharply on each directional turn reversal!
    const sprayPulse = clamp(bodyEnv * (0.48 + clamp(abs(hYawVel) * 3.8, 0, 0.58)), 0, 1);
    s.furShake = sprayPulse;
    s.wetness = mix(0.95, 0.22, ramp(f, 22, 106));
    s.tailWave = u * PI * 4 + sin(rollPh - 2.2) * 1.65 * tailEnv;
    s.tailLift = 0.08 + tailEnv * 0.22;
    s.tailTension = 0.32 + tailEnv * 0.58;
    s.expression = bodyEnv > 0.12 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    // Slightly wider braced feline stance while shaking off ice water
    const brace = clamp(prep + bodyEnv, 0, 1);
    const px = s.cx - 45;
    const shx = px + 92;
    s.feet = [
      { x: px + 4 - brace * 5,  lift: 0, toePitch: 0 },
      { x: shx + 18 + brace * 8, lift: 0, toePitch: 0 },
      { x: px - 14 - brace * 6, lift: 0, toePitch: 0 },
      { x: shx + 2 + brace * 8,  lift: 0, toePitch: 0 },
    ];
    return true;
  }

  // =========================================================================
  // 22. ice_splash_lunge — 아무르 강 수변 기습 돌진
  // =========================================================================
  if (sheet.id === 'ice_splash_lunge') {
    const surfaceY = GROUND_Y - 22; // 202 shallow icy river rapid!
    const coil = win(f, 2, 16, 20, 24);
    const flightT = clamp((f - 22) / 16, 0, 1);
    const inAir = f >= 22 && f < 38;
    const arc = inAir ? sin(flightT * PI) : 0;
    const landAbs = win(f, 38, 42, 48, 56);
    const retT = clamp((f - 52) / 40, 0, 1);

    const startCx = 208;
    const landCx = 272;
    if (f < 22) s.cx = mix(228, startCx, ramp(f, 0, 16));
    else if (f < 38) s.cx = mix(startCx, landCx, flightT);
    else if (f < 52) s.cx = landCx;
    else s.cx = mix(landCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.85 + landAbs * 0.45);
    s.airY = arc * 32;
    s.spineStretch = -coil * 0.12 + arc * 0.22 - landAbs * 0.10;
    s.pitch = coil * 0.06 + (inAir ? mix(-0.28, 0.20, flightT) : 0) + landAbs * 0.08;
    s.headPitch = headPitchOff + (inAir ? mix(-0.18, 0.10, flightT) : -coil * 0.06);
    s.clawsOut = max(userClaws, clamp(ramp(f, 10, 20) * (1 - ramp(f, 74, 88)), 0, 1));
    s.echo = inAir ? clamp(0.45 + arc * 0.50, 0, 0.95) : 0;
    s.wetness = 0.90;
    s.tailWave = u * PI * 6;
    s.tailLift = inAir ? 0.46 : -0.22 * coil;
    s.tailTension = 0.92;
    if (f >= 22 && f <= 37) s.expression = 'roar';
    else if (f >= 38 && f <= 56) s.expression = 'fierce'; // Jaws snap shut on splash landing!
    else s.expression = coil > 0.2 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');

    if (f >= 23 && f <= 37) {
      s.roarWave = { life: 1 - (f - 23) / 14, scale: 1.04 };
      s.steam = 0;
    }

    if (f < 22) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 16), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.03, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 82) + s.crouch * 22.5 - s.airY;
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + cos(spAng) * 92 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 92 * (1 + s.spineStretch);
      s.feet = [
        { x: px - 16 - arc * 32, lift: arc * 10, toePitch: -0.44 },
        { x: shx + 40,           lift: arc * 10, toePitch: 0.28 },
        { x: px - 26 - arc * 36, lift: arc * 12, toePitch: -0.46 },
        { x: shx + 32,           lift: arc * 10, toePitch: 0.30 },
      ];
      const pawW = pow(arc, 0.45);
      s.paws = [
        { x: shx + 58, y: shy + 26, ang: 0.36, spread: 1.30, weight: pawW },
        { x: shx + 48, y: shy + 34, ang: 0.44, spread: 1.32, weight: pawW },
      ];
    } else if (f < 52) {
      s.feet = pinInPlaceFeet(landCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(landCx, 228, retT, 10);
    }

    let splash = null;
    if (f >= 21 && f <= 36) splash = { x: startCx + 18, life: 1 - (f - 21) / 15, scale: 1.25 };
    if (f >= 38 && f <= 58) {
      splash = { x: landCx + 42, life: 1 - (f - 38) / 20, scale: 1.48 };
      if (f <= 41) s.shake = { x: (f % 2 ? 4 : -4), y: 3 };
    }
    s.water = { surfaceY, wake: 1.0, splash };
    return true;
  }

  // =========================================================================
  // 23. power_hook — 단발 오른앞발 450kgf 강타 훅 (Real-time 60fps + Z=3!)
  // =========================================================================
  if (sheet.id === 'power_hook') {
    const rise = ramp(f, 4, 18);
    const desc = 1 - ramp(f, 48, 66);
    const r = max(userRear, rise * desc * 0.84);
    const wind = win(f, 14, 26, 29, 33);
    const swing = win(f, 29, 34, 40, 48);
    const landAbs = win(f, 64, 68, 74, 84);

    s.rear = r;
    s.crouch = max(userCrouch, landAbs * 0.34);
    s.pitch = -wind * 0.22 + swing * 0.28;
    s.arch = archOff - wind * 0.26 + swing * 0.34;
    s.headPitch = headPitchOff - wind * 0.14 + swing * 0.14;
    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 70, 84)), 0, 1));
    s.tailWave = u * PI * 7;
    s.tailLift = -0.28 * r;
    s.tailTension = 0.94;
    s.expression = (f >= 18 && f <= 46) ? 'roar' : (f > 46 && f <= 72 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 22 && f <= 44) { s.roarWave = { life: 1 - (f - 22) / 22, scale: 1.06 }; s.steam = 0; }

    const pelX = mix(s.cx - 45, s.cx - 22, r);
    const pelY = mix(GROUND_Y - 82, GROUND_Y - 68, r) + s.crouch * 22.5;
    const spAng = mix(-0.03, -1.16, r) + s.pitch;
    const shX = pelX + cos(spAng) * 92 * mix(1.0, 0.96, r);
    const shY = pelY + sin(spAng) * 92 * mix(1.0, 0.96, r);

    if (r > 0.04) {
      s.paws = [
        { x: shX + 36 - swing * 6, y: shY + 26 + swing * 8, ang: 0.26, spread: 1.10, weight: clamp(r / 0.62, 0, 1) },
        { x: shX + mix(28, 70, swing) - wind * 20, y: shY + mix(24, -12, wind) + swing * 32, ang: mix(0.20, 0.88, swing) - wind * 0.72, spread: 1.38, weight: clamp(r / 0.55, 0, 1) },
      ];
    }
    if (f >= 31 && f <= 44) {
      const life = 1 - (f - 31) / 13;
      s.clawSlash = { x: shX + 12, y: shY + 18, life, ang: 0.26, scale: 1.24, flip: false };
      s.echo = clamp(0.96 * life, 0, 0.96);
      if (f >= 33 && f <= 36) s.shake = { x: (f % 2 ? 5 : -5), y: (f % 3 ? 3 : -2) };
    }
    if (f >= 64 && f <= 80) {
      s.stompWave = { x: s.cx + 42, y: GROUND_Y, life: 1 - (f - 64) / 16, scale: 0.96 };
    }
    return true;
  }

  // =========================================================================
  // 24. leaping_rake — 공중 양앞발 수직 내려찍기
  // =========================================================================
  if (sheet.id === 'leaping_rake') {
    const coil = win(f, 2, 14, 18, 22);
    const flightT = clamp((f - 18) / 22, 0, 1);
    const inAir = f >= 18 && f < 40;
    const arc = inAir ? sin(flightT * PI) : 0;
    const slam = win(f, 38, 41, 48, 58);
    const retT = clamp((f - 54) / 38, 0, 1);

    const startCx = 216;
    const landCx = 266;
    if (f < 18) s.cx = mix(228, startCx, ramp(f, 0, 14));
    else if (f <= 40) s.cx = mix(startCx, landCx, flightT);
    else if (f < 54) s.cx = landCx;
    else s.cx = mix(landCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.90 + slam * 0.72);
    s.airY = arc * 48;
    s.spineStretch = -coil * 0.14 + arc * 0.16 - slam * 0.14;
    s.pitch = coil * 0.08 + (inAir ? mix(-0.52, 0.38, pow(flightT, 1.35)) : 0) + slam * 0.14;
    s.arch = archOff + coil * 0.22 - (inAir && flightT < 0.6 ? 0.30 : 0) + slam * 0.42;
    s.headPitch = headPitchOff + (inAir ? mix(-0.34, 0.24, flightT) : 0);
    s.clawsOut = max(userClaws, clamp(ramp(f, 8, 18) * (1 - ramp(f, 74, 88)), 0, 1));
    s.echo = inAir ? clamp(0.45 + arc * 0.52, 0, 0.96) : 0;
    s.tailWave = u * PI * 7;
    s.tailLift = inAir ? 0.50 : -0.25 * coil;
    s.tailTension = 0.95;
    s.expression = (f >= 18 && f <= 39) ? 'roar' : (f >= 40 && f <= 58 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 20 && f <= 38) { s.roarWave = { life: 1 - (f - 20) / 18, scale: 1.04 }; s.steam = 0; }

    if (f < 18) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 14), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.03, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 82) + s.crouch * 22.5 - s.airY;
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + cos(spAng) * 92 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 92 * (1 + s.spineStretch);
      const diveT = smooth(clamp((flightT - 0.52) / 0.48, 0, 1));
      s.feet = [
        { x: px - 14 - arc * 26, lift: arc * 14, toePitch: -0.45 },
        { x: shx + 36,           lift: arc * 12, toePitch: 0.28 },
        { x: px - 24 - arc * 30, lift: arc * 16, toePitch: -0.48 },
        { x: shx + 28,           lift: arc * 12, toePitch: 0.30 },
      ];
      const pawW = pow(arc, 0.35);
      s.paws = [
        { x: shx + mix(42, 54, diveT), y: shy + mix(-18, 48, diveT), ang: mix(-0.55, 0.92, diveT), spread: 1.35, weight: pawW },
        { x: shx + mix(32, 46, diveT), y: shy + mix(-10, 52, diveT), ang: mix(-0.48, 0.96, diveT), spread: 1.38, weight: pawW },
      ];
      if (f >= 35 && f <= 46) {
        s.clawSlash = { x: shx + 14, y: shy + 32, life: 1 - (f - 35) / 11, ang: 0.92, scale: 1.18, flip: false };
      }
    } else if (f < 54) {
      s.feet = pinInPlaceFeet(landCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(landCx, 228, retT, 10);
    }

    if (f >= 40 && f <= 58) {
      s.stompWave = { x: landCx + 52, y: GROUND_Y, life: 1 - (f - 40) / 18, scale: 1.42 };
      if (f <= 44) s.shake = { x: (f % 2 ? 5 : -5), y: (f % 2 ? 4 : -3) };
    }
    return true;
  }

  // =========================================================================
  // 25. low_sweep — 초저자세 하단 발목 후리기
  // =========================================================================
  if (sheet.id === 'low_sweep') {
    const low = win(f, 4, 18, 58, 82);
    const wind = win(f, 14, 24, 27, 31);
    const sweep = win(f, 27, 32, 40, 52);

    s.crouch = max(userCrouch, low * 0.94);
    s.spineStretch = -wind * 0.10 + sweep * 0.14;
    s.pitch = low * 0.06 + sweep * 0.04;
    s.arch = archOff - low * 0.16 + sweep * 0.22;
    s.headPitch = headPitchOff - low * 0.08 + sweep * 0.06;
    s.clawsOut = max(userClaws, clamp(low * 1.0, 0, 1));
    s.echo = (f >= 28 && f <= 39) ? 0.86 * (1 - (f - 28) / 11) : 0;
    s.tailWave = u * PI * 8;
    s.tailLift = -0.38 * low + sweep * 0.34;
    s.tailTension = 0.96;
    s.expression = (f >= 24 && f <= 44) ? 'roar' : (low > 0.2 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    const px = s.cx - 45 - s.spineStretch * 28;
    const shx = px + 92 * (1 + s.spineStretch);
    s.feet = [
      { x: px + 4 - low * 10,  lift: 0, toePitch: 0 },
      { x: shx + 18 + low * 18, lift: 0, toePitch: 0 },
      { x: px - 14 - low * 12, lift: 0, toePitch: 0 },
      { x: shx + 4 + low * 14, lift: 0, toePitch: 0 },
    ];

    const pawW = clamp(wind + sweep, 0, 1);
    if (pawW > 0.04) {
      s.paws = [
        null, // farFront remains firmly planted on snow!
        {
          x: shx + mix(24, 70, sweep) - wind * 24,
          y: GROUND_Y - 12 - wind * 10 + sweep * 2,
          ang: mix(-0.10, 0.20, sweep),
          spread: 1.38,
          weight: pawW,
        },
      ];
    }
    if (f >= 29 && f <= 42) {
      const life = 1 - (f - 29) / 13;
      s.clawSlash = { x: shx + 18, y: GROUND_Y - 16, life, ang: 0.05, scale: 1.06, flip: false };
      s.dust.push({ x: shx + 62, y: GROUND_Y, life, size: 1.25 });
      if (f >= 31 && f <= 33) s.shake = { x: 3, y: 1 };
    }
    return true;
  }

  // =========================================================================
  // 26. pin_maul — 양발 찍어누르기 → 개구 → F54 턱 완전 폐쇄 마무리!
  // =========================================================================
  if (sheet.id === 'pin_maul') {
    const hopT = clamp((f - 10) / 12, 0, 1);
    const inHop = f >= 10 && f <= 22;
    const pinHold = win(f, 22, 26, 74, 82);
    const biteDip = win(f, 50, 54, 72, 78);
    const retT = clamp((f - 76) / 34, 0, 1);

    const pinCx = 260;
    if (f < 10) s.cx = 228;
    else if (f <= 22) s.cx = mix(228, pinCx, hopT);
    else if (f < 76) s.cx = pinCx;
    else s.cx = mix(pinCx, 228, smooth(retT));

    s.airY = inHop ? sin(hopT * PI) * 18 : 0;
    s.crouch = max(userCrouch, pinHold * 0.56 + biteDip * 0.14);
    s.spineStretch = inHop ? 0.12 : (-pinHold * 0.05 + biteDip * 0.06);
    s.pitch = pinHold * 0.08 + biteDip * 0.06;
    s.neckPitch = pinHold * 0.16 + biteDip * 0.14;
    s.neckStretch = biteDip * 5.0;
    s.headPitch = headPitchOff + pinHold * 0.16 + biteDip * 0.12 - win(f, 38, 46, 50, 54) * 0.20;

    // Clenched lateral tear shudder AFTER jaws snap shut at F54!
    if (f >= 56 && f <= 72) {
      const env = sin(((f - 56) / 16) * PI);
      s.headOffsetX = sin((f - 56) * 1.55) * 3.0 * env;
      s.headOffsetY = cos((f - 56) * 1.55) * 1.8 * env;
    }

    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 92, 108)), 0, 1));
    s.echo = inHop ? 0.65 * sin(hopT * PI) : 0;
    s.tailWave = u * PI * 7;
    s.tailLift = -0.25 * pinHold + biteDip * 0.30;
    s.tailTension = 0.94;

    // TRUE BITE CYCLE: wide open (roar F38..49 -> bite F49..54) -> F54 SNAP COMPLETELY SHUT (clenched fierce!)
    if (f >= 38 && f < 49) s.expression = 'roar';
    else if (f >= 49 && f < 54) s.expression = 'bite';
    else if (f >= 54 && f <= 78) s.expression = 'fierce'; // JAWS CLAMPED SHUT!
    else if (f >= 6 && f < 38) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 39 && f <= 50) { s.roarWave = { life: 1 - (f - 39) / 11, scale: 0.84 }; s.steam = 0; }
    if (f >= 54 && f <= 65) {
      s.biteSnap = 1 - (f - 54) / 11;
      if (f <= 57) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 2 : -2) };
      s.steam = 0;
    }

    if (f < 10) {
      s.feet = pinInPlaceFeet(228, [-41, +63, -57, +47]);
    } else if (inHop) {
      const px = s.cx - 45;
      const shx = px + 92;
      const arc = sin(hopT * PI);
      s.feet = [
        { x: px - 10, lift: arc * 10, toePitch: -0.25 }, { x: shx + 28, lift: arc * 14, toePitch: 0.25 },
        { x: px - 20, lift: arc * 10, toePitch: -0.25 }, { x: shx + 18, lift: arc * 14, toePitch: 0.25 },
      ];
    } else if (f < 76) {
      s.feet = pinInPlaceFeet(pinCx, [-41, +68, -57, +56]);
    } else {
      s.feet = buildCrossStepFeet(pinCx, 228, retT, 9);
    }

    if (f >= 22 && f <= 36) {
      s.stompWave = { x: pinCx + 52, y: GROUND_Y, life: 1 - (f - 22) / 14, scale: 1.15 };
      if (f <= 24) s.shake = { x: 3, y: 2 };
    }
    return true;
  }

  // =========================================================================
  // 27. tail_whip_pivot — 저자세 축회전 후방 견제 (OHTANI-GRADE KINETIC CHAIN & MULTI-LAYER TRAIL!)
  // =========================================================================
  if (sheet.id === 'tail_whip_pivot') {
    const gatherT = clamp(f / 18, 0, 1);
    const driveT  = clamp((f - 20) / 16, 0, 1);
    const retT    = clamp((f - 58) / 30, 0, 1);

    const [pawDx, pawDy, pawAng, pawW, hYaw, rearAmt] = PIVOT_WHIP_TRACK(f);
    const [, , , , hYawPrev] = PIVOT_WHIP_TRACK(max(0, f - 1));
    const hYawVel = hYaw - hYawPrev;

    const coilCx = 208;
    const driveCx = 242;
    if (f < 18) s.cx = mix(228, coilCx, smooth(gatherT));
    else if (f < 20) s.cx = coilCx;
    else if (f < 36) s.cx = mix(coilCx, driveCx, smooth(driveT));
    else if (f < 58) s.cx = driveCx;
    else s.cx = mix(driveCx, 228, smooth(retT));

    const coil = win(f, 4, 18, 22, 29);
    const whip = win(f, 26, 35, 42, 54);
    const settle = win(f, 44, 50, 56, 66);

    s.rear = max(userRear, rearAmt);
    s.crouch = max(userCrouch, coil * 0.64 + settle * 0.44);
    s.spineStretch = -coil * 0.14 + whip * 0.18 - settle * 0.06;
    s.arch = archOff + coil * 0.26 - whip * 0.38 + settle * 0.16;
    s.pitch = coil * 0.08 - whip * 0.16 + settle * 0.06;
    s.headYaw = hYaw;
    s.headYawVel = hYawVel;
    s.headPitch = headPitchOff - whip * 0.14 + coil * 0.05;
    // Cylindrical torso rotational torque follow-through!
    s.bodyTwist = clamp(coil * 0.55 + whip * 0.78, 0, 0.85);
    s.bodyTwistPhase = mix(-1.2, 2.2, smooth(clamp((f - 14) / 26, 0, 1)));
    s.clawsOut = max(userClaws, clamp(ramp(f, 8, 16) * (1 - ramp(f, 64, 80)), 0, 1));
    s.echo = (f >= 27 && f <= 43) ? clamp(0.96 * sin(((f - 27) / 16) * PI), 0, 0.96) : 0;

    // Explosive 3.3m striped tail counter-whip sweeping cleanly in opposition!
    s.tailWave = u * PI * 5 + whip * PI * 2.8;
    s.tailLift = mix(-0.42, 0.82, whip);
    s.tailTension = 1.0;

    if (f >= 27 && f <= 44) s.expression = 'roar';
    else if (f >= 6 && f < 66) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 28 && f <= 43) {
      s.roarWave = { life: 1 - (f - 28) / 15, scale: 0.96 };
      s.steam = 0;
    }

    // Grounded weight-shifting footwork (0 floats across all 92 frames!)
    if (f < 18) {
      s.feet = buildCrossStepFeet(228, coilCx, gatherT, 8, s.crouch);
    } else if (f < 36) {
      s.feet = buildCrossStepFeet(coilCx, driveCx, driveT, 9, s.crouch);
    } else if (f < 58) {
      s.feet = pinInPlaceFeet(driveCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(driveCx, 228, retT, 9);
    }

    // Live shoulder anchor for exact 210° sweeping right near-paw trajectory!
    const r = smooth(clamp(s.rear, 0, 1));
    const cr = smooth(clamp(s.crouch, 0, 1));
    const pelX = mix(s.cx - 45, s.cx - 22, r) - s.spineStretch * 28;
    const pelY = mix(GROUND_Y - 82, GROUND_Y - 68, r) + cr * 22.5;
    const spAng = mix(mix(-0.03, 0.05, cr), -1.16, r) + s.pitch;
    const sLen = 92 * (1 + clamp(s.spineStretch, -0.18, 0.26)) * mix(1.0, 0.96, r);
    const shX = pelX + cos(spAng) * sLen;
    const shY = pelY + sin(spAng) * sLen;

    if (pawW > 0.02) {
      s.paws = [
        r > 0.08 ? { x: shX + 34, y: shY + 34, ang: 0.36, spread: 1.15, weight: clamp(r / 0.34, 0, 1) } : null,
        {
          x: shX + pawDx,
          y: min(GROUND_Y - 12, shY + pawDy),
          ang: pawAng,
          spread: 1.18 + whip * 0.30,
          weight: pawW,
        },
      ];
    }

    // OHTANI-GRADE PATH-SAMPLED 3-LAYER SCREEN RIBBON + 4 CLAW BLADES + GHOST CELS + TAIL RIBBON + APEX FLASH!
    const trailAlpha = ramp(f, 25, 29) * (1 - ramp(f, 40, 49));
    const apexDt = f - 36;
    if (trailAlpha > 0.02 || (apexDt >= 0 && apexDt <= 17)) {
      s.swipeTrail = {
        alpha: trailAlpha,
        length: 7.0,
        legIdx: 3,
        tailTrail: true,
        flash: (apexDt >= 0 && apexDt <= 17)
          ? { dt: apexDt, aim: [shX + 78, shY + 12], strength: 0.84, tilt: -0.22, dir: 1 }
          : null,
      };
    }

    // Ohtani-style twin ground snow/chalk shard bursts (pivot launch at F20 + braking plant at F35!)
    const bursts = [];
    if (f >= 20 && f <= 48) bursts.push({ x: coilCx - 38, y: GROUND_Y, age: f - 20, dir: -1, scale: 1.05 });
    if (f >= 35 && f <= 64) bursts.push({ x: driveCx + 52, y: GROUND_Y, age: f - 35, dir: +1, scale: 1.15 });
    if (bursts.length) s.chalkBursts = bursts;

    if (f >= 35 && f <= 38) s.shake = { x: (f % 2 ? 5 : -4), y: (f % 3 ? -3 : 2) };
    if (f >= 48 && f <= 62) s.stompWave = { x: driveCx + 42, y: GROUND_Y, life: 1 - (f - 48) / 14, scale: 0.96 };
    return true;
  }

  // =========================================================================
  // 28. drag_prey — 270kg 턱힘 사냥감 뒷걸음 끌기 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'drag_prey') {
    const dist = -(abs(sheet.travel) || 48);
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.22, 0.18, 2);
    s.scrollX = worldX(f);
    const pull = (u * 2) % 1;
    const tug = pow(sin(pull * PI), 1.4);

    s.crouch = max(userCrouch, 0.48 + tug * 0.16);
    s.spineStretch = 0.08 + tug * 0.06;
    s.pitch = 0.12 + tug * 0.05;
    s.arch = archOff + 0.18 + tug * 0.22;
    s.neckPitch = 0.22 + tug * 0.08;
    s.neckStretch = 5.5 + tug * 3.0;
    s.headPitch = headPitchOff + 0.24 - tug * 0.04;
    s.clawsOut = max(userClaws, 0.78);
    s.tailWave = u * PI * 4;
    s.tailLift = -0.28;
    s.tailTension = 0.65;
    s.expression = 'fierce';

    const stanceFrac = 0.72;
    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -41, liftH: 9, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +66, liftH: 8, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -57, liftH: 9, toeScale: 0.14, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +54, liftH: 8, toeScale: 0.14, dir: -1 }),
    ];
    if (tug > 0.55) {
      s.dust.push({ x: s.cx + 76, y: GROUND_Y, life: tug, size: 0.90 });
      s.dust.push({ x: s.cx - 58, y: GROUND_Y, life: tug * 0.8, size: 0.85 });
    }
    return true;
  }

  // =========================================================================
  // 29. limp_walk — 부상 절뚝 보행 (World-Locked Zero-Slip!)
  // =========================================================================
  if (sheet.id === 'limp_walk') {
    const dist = sheet.travel || 72;
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.24, 0.18, 1);
    s.scrollX = worldX(f);
    const limpDip = sin(u * PI * 2);
    const fav = max(0, sin((u - 0.72) * PI * 2));
    s.fatigue = max(fatigueOpt, 0.74);
    s.crouch = max(userCrouch, 0.22 + fav * 0.14);
    s.bodyDrop = 5.0 + fav * 4.5;
    s.pitch = 0.06 + fav * 0.05;
    s.arch = archOff - 0.10 + limpDip * 0.08;
    s.neckPitch = 0.16 + fav * 0.06;
    s.headPitch = headPitchOff + 0.20 + fav * 0.05;
    s.headOffsetY = 3.5 + fav * 2.0;
    s.tailWave = u * PI * 2;
    s.tailLift = -0.42;
    s.tailTension = 0.12;
    s.expression = 'tired';
    s.steam = clamp(0.32 + max(0, -asymBreath((u * 3) % 1)) * 0.70, 0, 1);

    s.feet = [
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.50, stanceFrac: 0.72, restOffset: -41, liftH: 8, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.22, stanceFrac: 0.76, restOffset: +63, liftH: 9, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.00, stanceFrac: 0.72, restOffset: -57, liftH: 8, toeScale: 0.12 }),
      worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.76, stanceFrac: 0.60, restOffset: +47, liftH: 6, toeScale: 0.16 }),
    ];
    return true;
  }

  // =========================================================================
  // 30. face_flinch — 안면 강타 1회 젖힘 & 자연스러운 3D 좌우 털어내기 (ZERO phone-buzz!)
  // =========================================================================
  if (sheet.id === 'face_flinch') {
    const hitRecoil = win(f, 0, 4, 10, 18);
    const shakeEnv  = win(f, 22, 28, 54, 66);
    const [hYaw, hPitchAdd] = FLINCH_SHAKE_TRACK(f);
    const [hYawPrev] = FLINCH_SHAKE_TRACK(max(0, f - 1));
    const hYawVel = hYaw - hYawPrev;

    s.hitFlash = win(f, 0, 2, 5, 10);
    s.furBounce = f <= 20 ? 1 - f / 20 : 0;
    s.crouch = max(userCrouch, hitRecoil * 0.20 + shakeEnv * 0.10);
    s.pitch = -hitRecoil * 0.12 + shakeEnv * 0.02;
    s.arch = archOff + hitRecoil * 0.30;
    // Strictly ONE clean recoil (F0..18) + natural 3D left-right head shake (+48° <-> -22°) — ZERO vibrating X buzz!
    s.headYaw = hYaw;
    s.headYawVel = hYawVel;
    s.headPitch = headPitchOff - hitRecoil * 0.28 + hPitchAdd;
    s.headOffsetX = -hitRecoil * 4.5;
    s.headOffsetY = 0;
    // Subtle neck-shoulder follow-through torsion synced to head turn!
    s.bodyTwist = shakeEnv * 0.32;
    s.bodyTwistPhase = hYaw * 1.8;
    s.nostrilFlare = max(hitRecoil * 0.9, shakeEnv * 0.85);
    s.steam = clamp(max(s.steam, win(f, 28, 34, 46, 54) * 0.78), 0, 1);
    s.tailWave = u * PI * 4;
    s.tailLift = -0.18 * hitRecoil + 0.14 * shakeEnv;
    s.tailTension = 0.68;
    s.expression = f <= 18 ? 'hurt' : 'fierce';
    if (f <= 4) s.shake = { x: -4, y: 2 };
    return true;
  }

  // =========================================================================
  // 31. crowd_brace — 다수 포위 저자세 경계 · 위협 발구르기 (ZERO blank front stare!)
  // =========================================================================
  if (sheet.id === 'crowd_brace') {
    const weave = sin(u * PI * 4);
    const pawLift = win(f, 22, 30, 32, 36);
    const stomp = win(f, 34, 37, 42, 50);
    const roarEnv = win(f, 58, 66, 98, 114);

    s.crouch = max(userCrouch, 0.56 + stomp * 0.18 + abs(weave) * 0.08);
    s.cx = 228 + weave * 5;
    s.pitch = 0.04 + stomp * 0.06 - roarEnv * 0.04;
    s.arch = archOff - 0.12 + roarEnv * 0.24;
    s.headPitch = headPitchOff - 0.08 - roarEnv * 0.10;
    s.clawsOut = max(userClaws, 0.86);
    s.tailWave = u * PI * 8;
    s.tailLift = -0.26 + roarEnv * 0.36;
    s.tailTension = 0.96;
    // STRICTLY combat fierce <-> roar (ZERO blank 'front' staring!)
    s.expression = (f >= 58 && f <= 108) ? 'roar' : 'fierce';

    const baseShx = 228 + 47;
    s.feet = [
      { x: 228 - 43, lift: 0, toePitch: 0 },
      { x: baseShx + 22, lift: 0, toePitch: 0 },
      { x: 228 - 59, lift: 0, toePitch: 0 },
      { x: baseShx + 6 + pawLift * 14, lift: pawLift * 20, toePitch: pawLift * 0.32 },
    ];
    if (f >= 35 && f <= 50) {
      s.stompWave = { x: baseShx + 26, y: GROUND_Y, life: 1 - (f - 35) / 15, scale: 1.02 };
      if (f <= 37) s.shake = { x: 3, y: 2 };
    }
    if (f >= 60 && f <= 104) {
      s.roarWave = { life: 1 - (f - 60) / 44, scale: 1.14 };
      s.steam = 0;
    }
    return true;
  }

  // =========================================================================
  // 32. stumble_fall — 피격 비틀거림 → 설원 붕괴 (visible folded limbs + chin > GROUND_Y!)
  // =========================================================================
  if (sheet.id === 'stumble_fall') {
    const shock = win(f, 0, 3, 10, 18);
    const step1 = clamp((f - 8) / 22, 0, 1);
    const step2 = clamp((f - 32) / 22, 0, 1);
    const drop = smooth(clamp((f - 50) / 22, 0, 1));
    const settle = smooth(clamp((f - 70) / 16, 0, 1));

    const cx1 = 212;
    const cx2 = 196;
    if (f < 8) s.cx = 228;
    else if (f < 32) s.cx = mix(228, cx1, smooth(step1));
    else if (f < 54) s.cx = mix(cx1, cx2, smooth(step2));
    else s.cx = cx2;

    s.prone = drop;
    s.bodyDrop = drop * 10.0 + shock * 3.0;
    s.crouch = max(userCrouch, (1 - drop) * ramp(f, 24, 52) * 0.55);
    s.pitch = -shock * 0.14 + drop * 0.06;
    s.arch = archOff + shock * 0.36 - drop * 0.16;
    s.neckPitch = drop * 0.16;
    s.headPitch = headPitchOff - shock * 0.24 + drop * 0.16;
    s.hitFlash = win(f, 0, 2, 5, 11);
    s.furBounce = f <= 24 ? 1 - f / 24 : 0;
    s.fatigue = max(fatigueOpt, clamp(0.45 + drop * 0.55, 0, 1));
    s.tailWave = u * PI * 3;
    s.tailLift = mix(-0.15, -0.48, drop);
    s.tailTension = 0.12;
    s.blink = settle > 0.5 ? win(f, 84, 90, 96, 102) : 0;
    s.expression = f <= 48 ? 'hurt' : 'tired';
    s.steam = clamp(drop * 0.65, 0, 1);

    if (f < 32) {
      s.feet = buildCrossStepFeet(228, cx1, step1, 8);
    } else if (f < 52) {
      s.feet = buildCrossStepFeet(cx1, cx2, step2, 6);
    } else {
      const pf = proneFeet(cx2, drop, 0);
      const sprawlLift = sin(drop * PI) * 3.5;
      s.feet = pf.map((ft, idx) => ({
        x: ft.x,
        lift: (idx === 1 || idx === 3) ? sprawlLift : 0,
        toePitch: 0,
      }));
    }

    if (f >= 68 && f <= 86) {
      s.stompWave = { x: cx2 + 12, y: GROUND_Y, life: 1 - (f - 68) / 18, scale: 1.24 };
      if (f <= 71) s.shake = { x: (f % 2 ? 4 : -4), y: 3 };
    }
    return true;
  }

  // =========================================================================
  // 33. down_pant — 쓰러진 채 거친 호흡과 겨울 입김 (prone=1.0 exact match!)
  // =========================================================================
  if (sheet.id === 'down_pant') {
    const pantPhase = (u * 2) % 1;
    const pant = asymBreath(pantPhase);
    const pantLag = asymBreath(pantPhase - 0.10);

    s.cx = 196;
    s.prone = 1.0;
    s.bodyDrop = 10.0 - pant * 1.4;
    s.pitch = 0.06 - pant * 0.015;
    s.arch = archOff - 0.16 + pant * 0.14;
    s.breath = pant * 1.45;
    s.bellyLag = pantLag * 0.90;
    s.breathPhase = pantPhase;
    s.neckPitch = 0.16 - pant * 0.02;
    s.headPitch = headPitchOff + 0.16 - pant * 0.025;
    s.fatigue = 1.0;
    s.nostrilFlare = max(0, -pant) * 0.96;
    s.steam = clamp(0.28 + max(0, -pant) * 0.92, 0, 1);
    s.blink = win(f, 52, 60, 72, 82);
    s.tailWave = u * PI * 2;
    s.tailLift = -0.48;
    s.tailTension = 0.08;
    s.expression = 'tired';
    s.feet = proneFeet(s.cx, 1.0, 0);
    return true;
  }

  // =========================================================================
  // 34. fierce_rise — 투지 부활 · 4발 재기상 포효 (seamless from down_pant!)
  // =========================================================================
  if (sheet.id === 'fierce_rise') {
    const liftFront = smooth(clamp((f - 18) / 28, 0, 1));
    const liftHind = smooth(clamp((f - 36) / 30, 0, 1));
    const pr = 1 - clamp(liftFront * 0.45 + liftHind * 0.55, 0, 1);
    const stepFwd = clamp((f - 42) / 36, 0, 1);
    const roarEnv = win(f, 70, 78, 98, 110);

    s.cx = mix(196, 228, smooth(stepFwd));
    s.prone = pr;
    s.bodyDrop = pr * 10.0;
    s.crouch = max(userCrouch, (1 - pr) * (1 - liftHind) * 0.65 + win(f, 52, 64, 72, 86) * 0.24);
    s.pitch = mix(0.06, -0.06, liftFront * (1 - liftHind)) - roarEnv * 0.08;
    s.arch = archOff - pr * 0.16 + roarEnv * 0.22;
    s.neckPitch = pr * 0.16 - roarEnv * 0.12;
    s.headPitch = headPitchOff + pr * 0.16 - roarEnv * 0.16;
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 24) * (1 - ramp(f, 96, 110)), 0, 1));
    s.fatigue = max(fatigueOpt, pr * 0.85);
    s.tailWave = u * PI * 5;
    s.tailLift = mix(-0.48, 0.20, liftHind);
    s.tailTension = mix(0.15, 0.90, liftHind);

    if (f < 18) s.expression = 'tired';
    else if (f < 70) s.expression = 'fierce';
    else if (f <= 104) s.expression = 'roar';
    else s.expression = 'fierce';

    if (f < 42) {
      s.feet = proneFeet(196, pr, s.crouch);
    } else {
      const fPr = proneFeet(s.cx, pr, s.crouch);
      const fWalk = buildCrossStepFeet(196, 228, stepFwd, 9, s.crouch);
      s.feet = fPr.map((fp, i) => ({
        x: mix(fp.x, fWalk[i].x, smooth(stepFwd)),
        lift: fWalk[i].lift * (1 - pr),
        toePitch: fWalk[i].toePitch * (1 - pr),
      }));
    }

    if (f >= 24 && f <= 38) s.dust.push({ x: 196 + 88, y: GROUND_Y, life: 1 - (f - 24) / 14, size: 0.95 });
    if (f >= 72 && f <= 104) {
      s.roarWave = { life: 1 - (f - 72) / 32, scale: 1.18 };
      s.steam = 0;
    }
    return true;
  }

  return false;
}
