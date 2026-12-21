// Hippopotamus (XXX Rank · 1,800 kg) Phase 1 Core Video-Production Motions (18 Motions)
// Covers the complete 100-vs-1 long-form core arc:
//   Movement (4): trot, drift_stop, snap_turn, limp_walk
//   Expression/Biology (2): jaw_clap, heat_sweat
//   Combat/Crowd Control (5): head_sweep, snout_uppercut, flank_check, front_stomp, rider_shake
//   Hit/Weakness/Exhaustion (4): eye_flinch, front_buckle, crowd_brace, heat_stagger
//   Collapse/Recovery Loop (3): stumble_fall -> down_pant -> heavy_rise (seamless shared prone pose!)

import { asymBreath, clamp, mix, smooth, ramp, win } from './hippo-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs } = Math;

function blinkPulse(f, at, dur = 9) {
  if (f < at || f > at + dur) return 0;
  const u = (f - at) / dur;
  return u < 0.35 ? smooth(u / 0.35) : 1 - smooth((u - 0.35) / 0.65);
}

function quadFoot(baseX, phase, stanceFrac, strideLen, liftH) {
  const u = ((phase % 1) + 1) % 1;
  if (u < stanceFrac) {
    const t = u / stanceFrac;
    const x = baseX + (0.5 - t) * strideLen;
    return { x, lift: 0, toePitch: (t - 0.5) * 0.14, planted: true, strike: t < 0.08 };
  }
  const t = (u - stanceFrac) / (1 - stanceFrac);
  const adv = t < 0.72 ? smooth(t / 0.72) : 1 + sin(((t - 0.72) / 0.28) * PI) * 0.04;
  const x = baseX + (-0.5 + adv) * strideLen;
  const lift = sin(PI * Math.pow(t, 0.88)) * liftH;
  const toePitch = mix(-0.28, 0.18, smooth(t));
  return { x, lift, toePitch, planted: false, strike: false };
}

// Shared exact prone collapse stance so stumble_fall -> down_pant -> heavy_rise stitch seamlessly!
// Real bull-hippo prone anatomy: forelegs fold horizontally FORWARD along the dirt beneath the chin,
// hind legs fold horizontally BACKWARD along the dirt behind the haunch (bottom cushioned on GROUND_Y)!
const PRONE_DROP = 24;
function proneFeet(cx) {
  return [
    { x: cx - 64, lift: 0, toePitch: 0 },
    { x: cx + 88, lift: 0, toePitch: 0 },
    { x: cx - 82, lift: 0, toePitch: 0 },
    { x: cx + 76, lift: 0, toePitch: 0 },
  ];
}
function standFeet(cx) {
  return [
    { x: cx - 37, lift: 0, toePitch: 0 },
    { x: cx + 66, lift: 0, toePitch: 0 },
    { x: cx - 57, lift: 0, toePitch: 0 },
    { x: cx + 48, lift: 0, toePitch: 0 },
  ];
}
function lerpFeet(a, b, t) {
  return a.map((fa, i) => ({
    x: mix(fa.x, b[i].x, t),
    lift: mix(fa.lift || 0, b[i].lift || 0, t),
    toePitch: mix(fa.toePitch || 0, b[i].toePitch || 0, t),
  }));
}

export const PHASE1_SHEETS = [
  // --- 이동 (4) ---
  {
    id: 'trot',
    name: '빠른 트로트 추격',
    group: '이동',
    n: 96,
    keys: [0, 24, 48, 72, 86],
    notes: ['대각 추진', '몸통 부상', '반대 대각 착지', '묵직한 가속', '연속 추격'],
    line: '걷기보다 빠르고 전력 돌진보다 안정적인 묵직한 속보 추격. 대각선 다리 리듬으로 중거리 압박을 유지한다.',
    use: '도망치는 인간 무리를 쫓아가거나 전열 거리를 좁히는 추격 컷. 돌진 직전 전환 동작으로 쓴다.',
    detail: '1.6초(96F) 동안 2회 대각 트로트(총 176px 이동). 각 발은 60% 지면 지지 · 40% 스윙으로 1.8톤 중량감과 속도를 동시에 살렸다.',
    travel: 176,
    sfx: [{ f: 6, kind: 'step' }, { f: 30, kind: 'step' }, { f: 54, kind: 'step' }, { f: 78, kind: 'step' }],
  },
  {
    id: 'drift_stop',
    name: '1.8톤 급제동 드리프트',
    group: '이동',
    n: 132,
    keys: [10, 36, 56, 76, 104],
    notes: ['고속 진입', '앞발 강제동', '1.8톤 슬라이딩', '관성 반동', '위협 콧김 정지'],
    line: '전력 돌진 중 네 발굽을 지면에 깊게 박고 흙먼지를 일으키며 급제동한다. 1.8톤 뱃살과 목이 관성으로 앞쪽으로 쏠렸다가 되돌아온다.',
    use: '상대가 옆으로 피했거나 협곡 절벽·장애물 앞에서 급정지하는 긴장 컷. 실제 감속 스크롤을 동기화했다.',
    detail: 'F00~34 고속 진입 → F34~74 뒷다리 낮추고 앞다리 전방 버팀(실제 지면 감속 곡선 + 4발 흙먼지) → F74~128 관성 회복 후 분노 콧바람.',
    hit: 36,
    travel: 158,
    sfx: [{ f: 12, kind: 'step' }, { f: 36, kind: 'skid' }, { f: 88, kind: 'snort' }],
  },
  {
    id: 'snap_turn',
    name: '180° 급선회 스냅 턴',
    group: '이동',
    n: 144,
    keys: [14, 26, 32, 46, 99],
    notes: ['후방 포착·축적', '3/4 입체 선회', '90° 정면 3D 교차', '반대편 물기 착지', '복귀 3D 선회'],
    line: '둔해 보이는 덩치와 달리 뒷발을 축으로 순식간에 180° 선회한다. 33각 광학흐름(Optical Flow+SDF) 머리 회전과 3D 원통형 4족 궤도·Z정렬로 2D 도트에서 진짜 3D 입체 회전을 구현했다.',
    use: '100명 포위망에서 등 뒤를 치려다 역관광당하는 공포 컷. 2D인데도 3D 모델이 회전하는 듯한 입체 착시로 시선을 꽂는다.',
    detail: 'F18~46 33각 광학흐름 머리(0°→50°→90° 정면→130°→180°) + 3D 원통형 몸통 명암·4다리 타원 공전·동적 Z정렬 + F46 반대편 강착지·물기 위협 → F82~116 3D 복귀 선회.',
    hit: 46,
    travel: 0,
    sfx: [{ f: 28, kind: 'whoosh' }, { f: 46, kind: 'stomp' }, { f: 56, kind: 'snort' }, { f: 114, kind: 'step' }],
  },
  {
    id: 'limp_walk',
    name: '부상 절뚝 보행',
    group: '이동',
    n: 156,
    keys: [10, 48, 86, 108, 138],
    notes: ['성한 발 의지', '무거운 끌림', '부상 발 짧은 디딤', '통증 움찔', '거친 탈진 숨'],
    line: '다친 앞다리에 체중을 오래 싣지 못하고 절뚝거리며 전진한다. 다리 상처 슬라이더를 높일수록 절뚝임 폭이 더 깊어진다.',
    use: '3막 만신창이 상태에서도 포기하지 않고 걸어오는 처절한 연출. 앞/뒷다리 상처 %와 실시간 연동된다.',
    detail: '비대칭 보행(성한 앞발 80% 장기 지지 vs 부상 앞발 56% 짧은 디딤). F94~116 부상 발 하중 시 hurt 표정과 고개 떨굼을 넣었다.',
    travel: 72,
    sfx: [{ f: 16, kind: 'step' }, { f: 96, kind: 'sigh' }],
  },

  // --- 표현 · 생태 (2) ---
  {
    id: 'jaw_clap',
    name: '턱 딱!(Jaw Clap) 경고',
    group: '표현',
    n: 120,
    keys: [14, 44, 58, 72, 92],
    notes: ['긴장 수축', '150° 급개방', '3F 턱 딱! 충격', '목 반동', '위협 콧바람'],
    line: '느긋한 하품과 다른 실제 수컷 하마의 경고 습성. 턱을 빠르게 벌렸다가 단 3프레임 만에 딱! 닫아 음압 충격파를 터뜨린다.',
    use: '공격 1초 전 침묵을 깨는 경고 컷. 100명이 일제히 멈칫하는 심리전 장면의 시발점으로 쓴다.',
    detail: 'F22~48 급개방 → F48~56 8F 정적 홀드 → F57~60 3F 고속 폐구·음압 링·카메라 진동 → F78~110 경고 콧바람.',
    hit: 59,
    travel: 0,
    sfx: [{ f: 59, kind: 'clap' }, { f: 82, kind: 'snort' }],
  },
  {
    id: 'heat_sweat',
    name: '햇볕 과열 · 붉은 땀 발현',
    group: '표현',
    n: 192,
    keys: [12, 54, 96, 126, 166],
    notes: ['체온 상승', '아지랑이·분홍땀', '입 벌려 헐떡임', '극한 열기 한숨', '무거운 고개 떨굼'],
    line: '땀샘 없는 5cm 가죽이 햇볕에 달아오르며 분홍빛 자외선 차단 점액(히포수도릭산)이 배어 나오고 아지랑이와 거친 호흡이 치솟는다.',
    use: '100명 vs 하마 2막의 핵심 과학적 반전 컷. 강을 벗어난 하마가 열사병으로 체력이 급감하는 근거를 시각화한다.',
    detail: '유혈 없는 반투명 분홍 광택·미세 물방울과 등 위 열기 아지랑이. F104~164 입을 벌린 깊은 열기 한숨으로 전환한다.',
    travel: 0,
    sfx: [{ f: 56, kind: 'snort' }, { f: 112, kind: 'sigh' }],
  },

  // --- 공격 · 제압 (5) ---
  {
    id: 'head_sweep',
    name: '400kg 주둥이 불도저 들이받기',
    group: '공격',
    n: 126,
    keys: [16, 38, 52, 70, 102],
    notes: ['저공 수축 장전', '뒷다리 폭발 추진', '400kg 전방 대각 강타', '1.8톤 관성 정지', '위협 콧바람'],
    line: '400kg 거대 머리를 낮게 숙여 장전했다가 뒷다리 추진력과 함께 전방 대각선으로 강하게 들이받아 앞줄 전열을 쓸어 버린다.',
    use: '1막에서 앞을 막아선 방어선을 무너뜨리는 주력 돌파기. 2D 머리 비율 왜곡 없이 견고한 두개골 질량감과 전신 연동을 살렸다.',
    detail: 'F08~32 저공 수축(머리 +14°·목 압축) → F34~52 1.8톤 전방 돌진·대각 강타(F52 3F 히트스톱·공기 궤적·잔상 에코) → F66 뱃살 관성 지연.',
    hit: 52,
    travel: 0,
    sfx: [{ f: 42, kind: 'whoosh' }, { f: 52, kind: 'chomp' }, { f: 88, kind: 'snort' }],
  },
  {
    id: 'snout_uppercut',
    name: '주둥이 어퍼컷 띄우기',
    group: '공격',
    n: 120,
    keys: [18, 34, 50, 68, 96],
    notes: ['저공 숙임', '송곳니 걸기', '폭발 상향 띄우기', '앞발 재착지', '거친 콧김'],
    line: '주둥이를 땅 가까이 낮췄다가 뒷다리 추진력과 함께 강하게 치켜올려 정면의 상대를 공중으로 높게 띄워 버린다.',
    use: '정면에서 달려드는 공격수를 50cm 송곳니와 주둥이로 하늘로 날려 보내는 하이라이트 단타 컷.',
    detail: 'F10~32 머리 +20° 하향 수축 → F34~52 뒷다리 추진 + 머리 -20° 급상향·어퍼컷 스미어(F50 임팩트) → F66 앞발 착지 먼지.',
    hit: 50,
    travel: 0,
    sfx: [{ f: 42, kind: 'whoosh' }, { f: 50, kind: 'chomp' }, { f: 68, kind: 'step' }],
  },
  {
    id: 'flank_check',
    name: '1.8톤 장갑 어깨 · 몸통 폭주 박치기',
    group: '공격',
    n: 126,
    keys: [16, 32, 40, 62, 102],
    notes: ['깊은 용수철 수축', '8F 폭발 급가속', '1.8톤 정면 충돌·히트스톱', '지반 균열·관성 제동', '포효 콧김'],
    line: '1.8톤 몸체를 뒤로 깊게 수축했다가 단 8프레임 만에 장갑 어깨와 몸통 전체를 폭주하듯 들이받아 전방 대열을 통째로 날려 버린다.',
    use: '체급과 질량 차이가 가장 극적으로 드러나는 중량 필살기. 4F 히트스톱·어깨 공기 폭발·지면 균열·잔상 에코가 동시에 터진다.',
    detail: 'F06~32 -18px 후방 수축·고개 숙임 → F32~40 8F +44px 초고속 돌진(잔상 에코) → F40~43 4F 히트스톱·어깨 폭발파·대형 지면 균열·카메라 강진동.',
    hit: 40,
    travel: 0,
    sfx: [{ f: 33, kind: 'whoosh' }, { f: 40, kind: 'fall' }, { f: 42, kind: 'stomp' }, { f: 88, kind: 'snort' }],
  },
  {
    id: 'front_stomp',
    name: '앞발 강타 스톰프 충격파',
    group: '공격',
    n: 120,
    keys: [16, 44, 58, 72, 98],
    notes: ['뒷다리 체중 이동', '앞발 최대 거상', '1.8톤 지면 강타', '충격파·돌 파편', '압도적 정착'],
    line: '뒷다리에 무게를 싣고 육중한 앞발을 높이 들어 올린 뒤 지면을 쾅 내리찍어 충격파와 돌 파편을 사방으로 튀긴다.',
    use: '근접한 상대를 위축시키거나 쓰러진 목표를 위협하는 지진 컷. 비현실적 점프 없이 뒷다리 100% 접지를 지켰다.',
    detail: 'F24~48 뒷다리 고정 + 상체 -6.5° 들림 + 앞발 24px 상승 → F50~58 8F 급강하·F58 대형 지면 충격파·파편·상하 카메라 진동.',
    hit: 58,
    travel: 0,
    sfx: [{ f: 58, kind: 'stomp' }, { f: 86, kind: 'snort' }],
  },
  {
    id: 'rider_shake',
    name: '등에 매달린 인간 털어내기',
    group: '공격',
    n: 150,
    keys: [14, 42, 62, 90, 126],
    notes: ['등 하중 감지', '1차 격렬 비틀기', '척추 버킹 사출', '2차 반전 털기', '거친 호흡 정착'],
    line: '등과 목에 올라탄 공격수들을 떼어내기 위해 1.8톤 척추를 활처럼 튕기고 몸통과 머리를 격렬히 비틀어 사방으로 날려 버린다.',
    use: '100명 vs 하마 영상 최고의 명장면. 등에 올라타 조르려는 전략을 압도적 근력과 진동으로 파훼하는 컷.',
    detail: 'F22~108 3연속 척추 버킹 + 좌우 측면 롤 + front/fierce 고속 헤드 휩 + 원심 땀/흙먼지 방사(F62·F90 피크).',
    hit: 62,
    travel: 0,
    sfx: [{ f: 40, kind: 'whoosh' }, { f: 62, kind: 'stomp' }, { f: 90, kind: 'whoosh' }, { f: 118, kind: 'snort' }],
  },

  // --- 반응 · 약점 · 탈진 (4) ---
  {
    id: 'eye_flinch',
    name: '눈·안면 투척물 방어 고개 젓기',
    group: '반응',
    n: 126,
    keys: [14, 26, 44, 68, 102],
    notes: ['돌·모래 비래', '눈 질끈 방어', '고개 뒤로 움찔', '격렬 고개 젓기', '분노 재응시'],
    line: '인간 무리가 눈을 노려 던진 흙과 돌에 눈꺼풀을 질끈 감고 움찔한 뒤, 고개를 격렬하게 흔들어 털어내고 노려본다.',
    use: '2막에서 인간 100명이 5cm 가죽 대신 눈·코 약점을 공략하기 시작하는 전술 전환 장면.',
    detail: 'F08~34 날아온 자갈/먼지 튕김(F26) + 눈 완전 폐쇄 + hurt 반동 → F48~90 3연속 고속 헤드 셰이크·귀 털림 → F94 fierce 복귀.',
    hit: 26,
    travel: 0,
    sfx: [{ f: 26, kind: 'thud' }, { f: 56, kind: 'whoosh' }, { f: 88, kind: 'snort' }],
  },
  {
    id: 'front_buckle',
    name: '앞다리 무릎 꺾임',
    group: '반응',
    n: 132,
    keys: [16, 28, 52, 84, 114],
    notes: ['하중 한계', '앞무릎 급꺾임', '1.8톤 간신히 버팀', '힘겨운 밀어올림', '지친 복귀'],
    line: '누적 피격과 피로로 가까운 앞무릎이 갑자기 푹 꺾이며 상체가 바닥 직전까지 기울었다가 반대 발을 넓게 짚어 간신히 버텨 낸다.',
    use: '3막에서 하마가 처음으로 무너질 듯한 위기를 보여 주는 긴장 컷. 앞다리 상처 %가 높을수록 꺾임 깊이가 커진다.',
    detail: 'F28 앞무릎 급붕괴(상체 +17px 하강·hurt·먼지) → F46~74 반대 앞발 전방 지지로 추락 저지 → F78~126 힘겨운 재기립·탈진 호흡.',
    hit: 28,
    travel: 0,
    sfx: [{ f: 28, kind: 'thud' }, { f: 50, kind: 'step' }, { f: 88, kind: 'sigh' }],
  },
  {
    id: 'crowd_brace',
    name: '사방 포위 압박 버티기',
    group: '반응',
    n: 156,
    keys: [14, 36, 64, 88, 128],
    notes: ['네 발 넓게 고정', '1차 집단 압박', '밀림 저항', '2차 극한 압박', '폭발 콧김 반발'],
    line: '사방에서 달라붙어 밀어붙이는 인간 무리의 압력을 네 발굽을 넓게 박고 버텨 내며 1.8톤 질량으로 밀어낸다.',
    use: '수십 명이 동시에 체중을 실어 넘어뜨리려 하는 포위 교착 컷. 밀려나면서도 무너지지 않는 거수의 위압감을 담는다.',
    detail: 'F00~24 광폭 지지 자세 → F36 1차 밀림(-8px) + 저항 → F88 2차 강압박(-10px·버팀 진동) + F104 강력한 콧바람 반발.',
    hit: 36,
    travel: 0,
    sfx: [{ f: 36, kind: 'thud' }, { f: 88, kind: 'thud' }, { f: 106, kind: 'snort' }],
  },
  {
    id: 'heat_stagger',
    name: '열사병 · 극한 탈진 비틀거림',
    group: '반응',
    n: 180,
    keys: [16, 56, 94, 126, 160],
    notes: ['체온 한계 흔들림', '불안정 헛디딤', '고개 푹 떨굼', '입 벌린 극한 한숨', '위태로운 균형'],
    line: '체온 과열과 극한 탈진으로 균형을 잃고 좌우로 크게 비틀거리며 간신히 발을 헛짚어 서 있다. 붉은 땀과 깊은 한숨이 겹친다.',
    use: '3막 후반 승부가 인간 쪽으로 기울기 시작하는 결정적 위기 컷. 쓰러짐 직전 전조로 이어 붙이기 좋다.',
    detail: '지침도 최소 85% + 열기 아지랑이·분홍 땀 자동 발현. F56·F126 늦은 보정 발디딤과 반감긴 눈·지면 한숨 구름을 동기화했다.',
    travel: 0,
    sfx: [{ f: 58, kind: 'step' }, { f: 104, kind: 'sigh' }, { f: 128, kind: 'step' }],
  },

  // --- 쓰러짐 · 기상 반전 루프 (3 — 무이음 연결) ---
  {
    id: 'stumble_fall',
    name: '앞으로 고꾸라짐',
    group: '쓰러짐',
    n: 126,
    keys: [16, 36, 54, 68, 108],
    notes: ['중심 상실', '앞다리 접힘', '1.8톤 가슴 착지', '머리 지연 낙하', '엎드린 자세 정착'],
    line: '앞다리 지지력을 완전히 잃고 1.8톤 거구가 가슴과 배부터 땅에 묵직하게 꽂힌다. 머리가 10프레임 늦게 떨어지며 대형 먼지가 인다.',
    use: '쓰러짐→엎드려 숨고르기→재기상 3연속 시퀀스의 1번 컷. 마지막 프레임이 24번(엎드려 숨고르기) 첫 프레임과 정확히 이어진다.',
    detail: 'F24~54 앞다리 접힘·체중 급강하 → F54 1.8톤 지면 충돌(대형 충격파·상하 지진) → F64 머리 지연 착지 → F80~126 엎드린 정착 포즈.',
    hit: 54,
    travel: 0,
    sfx: [{ f: 34, kind: 'thud' }, { f: 54, kind: 'fall' }, { f: 84, kind: 'sigh' }],
  },
  {
    id: 'down_pant',
    name: '엎드려 거친 숨 고르기',
    group: '쓰러짐',
    n: 180,
    keys: [0, 38, 86, 118, 156],
    notes: ['엎드린 호흡', '깊은 지면 한숨', '고개 들기 시도', '힘 빠져 재하강', '거친 여운 숨'],
    line: '거대한 배를 바닥에 붙인 채 흉곽을 크게 들썩이며 거친 숨을 몰아쉰다. 고개를 들려다 다시 떨구며 땅 위로 긴 한숨을 뱉는다.',
    use: '"드디어 끝났나?" 정적을 만드는 3막 정지 호흡 컷. 23번(고꾸라짐) 뒤·25번(재기상) 앞에 몇 번이든 매끄럽게 반복 연결된다.',
    detail: '23번 종결 및 25번 시작과 동일한 엎드림 기준 자세(bodyDrop +29px) 유지. F86~116 미약한 기상 시도 후 F122 깊은 지면 한숨.',
    travel: 0,
    sfx: [{ f: 32, kind: 'sigh' }, { f: 122, kind: 'sigh' }],
  },
  {
    id: 'heavy_rise',
    name: '1.8톤 힘겹게 재기상',
    group: '쓰러짐',
    n: 168,
    keys: [14, 48, 84, 112, 144],
    notes: ['눈 번쩍 뜸', '앞발 지면 박기', '1.8톤 상체 일으킴', '뒷다리 완전 기상', '분노 콧김 복귀'],
    line: '완전히 쓰러진 줄 알았던 하마가 눈을 번쩍 뜨고 앞발로 땅을 짚어 1.8톤 거구를 힘겹게 다시 일으켜 세운다.',
    use: '3막 최고의 공포 반전("아직 안 끝났다!") 컷. 24번(엎드려 숨고르기)에서 이어져 정상 전투 자세로 100% 복귀한다.',
    detail: 'F00~24 눈 개방·fierce 전환 → F24~66 앞발 지지 1단 거상(근육 떨림) → F66~116 뒷다리 추진 완전 기립(F112 착지) → F128 흙 털기·콧김.',
    hit: 112,
    travel: 0,
    sfx: [{ f: 46, kind: 'step' }, { f: 112, kind: 'stomp' }, { f: 132, kind: 'snort' }],
  },
];

export const PHASE1_IDS = new Set(PHASE1_SHEETS.map((s) => s.id));

// Compute procedural pose state for any Phase 1 motion (returns partial rig params merged in hippo-motion.js)
export function samplePhase1State(sheet, f, ctx) {
  const { cx, fatigue, dmg } = ctx;
  const n = sheet.n;
  const id = sheet.id;

  const out = {
    cx,
    bodyDrop: 0,
    pitch: 0,
    arch: 0,
    breath: 0,
    bellyLag: 0,
    neckPitch: 0,
    neckStretch: 0,
    headPitch: 0,
    headScaleX: 1,
    headOffsetX: 0,
    headOffsetY: 0,
    spineScale: 1,
    facing: 1,
    flankRoll: 0,
    prone: 0,
    echo: 0,
    jawOpen: 0,
    expression: fatigue >= 0.55 ? 'tired' : 'normal',
    blink: 0,
    earTwitch: 0,
    nostrilFlare: 0,
    tailWave: f * 0.05,
    tailLift: 0,
    feet: null,
    fatigue,
    hitFlash: 0,
    steam: 0,
    sigh: 0,
    biteSnap: 0,
    jawClap: 0,
    sweepArc: null,
    stompWave: null,
    shakeOff: 0,
    heatSweat: 0,
    incomingDebris: null,
    shake: null,
    scrollX: null,
    dust: [],
  };

  // 08: 빠른 트로트 추격 (Synchronized Diagonal Power Trot "쿵! 쿵!", 0.00px slip!)
  if (id === 'trot') {
    const cyc = (f / 48) % 1;
    const worldX = (t) => pulsedWorldX(t, 48, 84, 0.28, 0.16, 2);
    const liftH = mix(13.5, 9.5, fatigue);
    const stance = 0.48;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: 48, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: 48, phaseOffset: 0.04, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: 48, phaseOffset: 0.50, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: 48, phaseOffset: 0.54, stanceFrac: stance, liftH, toeScale: 0.20 });
    out.feet = [f0, f1, f2, f3];
    out.scrollX = worldX(f);
    const imp = evaluateQuadImpact(out.feet, 224, 1.25);

    const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2M = Math.max(c2F, c2H);
    const bounceLag = sin(((cyc - 0.07) * 2 - 0.18) * PI * 2);
    out.bodyDrop = 1.2 + c2M * 3.2 + sin(cyc * PI * 4) * 0.9 - imp.hindPush * 1.6;
    out.bellyLag = -bounceLag * 3.0 + c2M * 2.4;
    out.pitch = 0.030 + c2F * 0.032 - c2H * 0.020;
    out.arch = imp.hindPush * 0.16 - c2M * 0.09;
    out.neckStretch = 3.5 + imp.hindPush * 2.0;
    out.neckPitch = 0.03 + c2F * 0.028;
    out.headPitch = 0.02 + c2F * 0.032;
    out.breath = sin(cyc * PI * 2) * 1.15;
    out.expression = fatigue >= 0.68 ? 'tired' : 'fierce';
    out.tailLift = 0.44;
    out.tailWave = f * 0.15;
    out.steam = clamp(win(f % 48, 18, 26, 38, 46) * mix(0.62, 1.05, fatigue), 0, 1);
    out.nostrilFlare = clamp(0.55 + out.steam * 0.45, 0, 1);
    if (imp.maxImpact > 0.30) {
      out.shake = { x: (f % 2 === 0 ? 1 : -1) * imp.maxImpact * 1.4, y: imp.maxImpact * 2.6 };
    }
    out.dust.push(...imp.dust);
    return out;
  }

  // 09: 1.8톤 급제동 드리프트
  if (id === 'drift_stop') {
    // World travel decelerating curve: F00..34 fast run (0->96), F34..76 hard brake (96->158), F76..132 dead stop (158)
    let scroll = 0;
    if (f <= 34) {
      scroll = (f / 34) * 96;
    } else if (f <= 76) {
      const u = (f - 34) / 42;
      scroll = 96 + (1 - Math.pow(1 - u, 2.45)) * 62;
    } else {
      scroll = 158;
    }
    out.scrollX = scroll;

    const inRun = 1 - ramp(f, 28, 38);
    const brake = win(f, 30, 42, 66, 86);
    const recoil = win(f, 74, 86, 102, 122);

    if (f < 34) {
      const cyc = (f / 34) % 1;
      const f0 = quadFoot(cx - 37, cyc + 0.00, 0.58, 42, 13);
      const f2 = quadFoot(cx - 57, cyc + 0.12, 0.58, 42, 13);
      const f1 = quadFoot(cx + 66, cyc + 0.50, 0.58, 42, 13);
      const f3 = quadFoot(cx + 48, cyc + 0.62, 0.58, 42, 13);
      out.feet = [f0, f1, f2, f3];
      const bnd = sin(cyc * PI * 2);
      out.bodyDrop = -bnd * 4.2 + 2.0;
      out.pitch = 0.045 + cos(cyc * PI * 2) * 0.04;
      out.neckStretch = 5;
      out.expression = 'fierce';
      out.tailLift = 0.72;
      out.tailWave = f * 0.22;
      [f0, f1, f2, f3].forEach((ft, idx) => {
        if (ft.strike) out.dust.push({ x: ft.x - 6, y: 224 - (idx < 2 ? 3 : 0), life: 0.9, size: 1.3 });
      });
    } else {
      const skidT = smooth(clamp((f - 34) / 10));
      const settleT = smooth(clamp((f - 74) / 28));
      const frontPush = mix(24, 0, settleT) * skidT;
      const hindTuck = mix(10, 0, settleT) * skidT;
      const stepReset = sin(PI * clamp((f - 78) / 18)) * 7;
      out.feet = [
        { x: cx - 37 + hindTuck, lift: 0, toePitch: 0 },
        { x: cx + 66 + frontPush, lift: stepReset * 0.5, toePitch: 0 },
        { x: cx - 57 + hindTuck, lift: 0, toePitch: 0 },
        { x: cx + 48 + frontPush, lift: stepReset, toePitch: 0 },
      ];
      // Massive braking crouch (rear sinks low, front shoulders brace high -> negative pitch!)
      const jitter = (f >= 36 && f <= 66) ? ((f % 2 === 0 ? 1 : -1) * 1.1 * (1 - (f - 36) / 32)) : 0;
      out.cx = cx + brake * 11 - recoil * 4 + jitter;
      out.bodyDrop = brake * 7.8 - recoil * 1.6;
      out.pitch = -brake * 0.115 + recoil * 0.035;
      out.arch = brake * 0.34 - recoil * 0.12;
      // Forward inertia lag on heavy 1.8-ton belly & neck during hard deceleration!
      out.bellyLag = win(f, 38, 52, 68, 92) * 5.8 - recoil * 2.0;
      out.neckStretch = win(f, 36, 48, 60, 74) * 6.5 - win(f, 64, 78, 92, 114) * 4.5;
      out.neckPitch = brake * 0.10 - recoil * 0.09;
      out.headPitch = brake * 0.11 - recoil * 0.10;
      out.expression = f < 72 ? 'bite' : f < 108 ? 'fierce' : (fatigue >= 0.55 ? 'tired' : 'normal');
      out.jawOpen = f < 72 ? 32 * brake : 0;
      out.tailLift = brake * 0.85 + recoil * 0.25;
      out.tailWave = f * 0.18;
      out.steam = clamp(max(brake * 0.65, win(f, 82, 92, 112, 128) * 1.0), 0, 1);
      out.nostrilFlare = clamp(max(brake * 0.85, out.steam), 0, 1);
      if (f >= 34 && f <= 74) {
        const dLife = 1 - (f - 34) / 42;
        out.dust.push({ x: cx + 76 + frontPush * 0.5, y: 224, life: clamp(dLife * 1.1), size: 1.75 });
        out.dust.push({ x: cx + 52 + frontPush * 0.4, y: 224, life: clamp(dLife * 0.95), size: 1.5 });
        out.dust.push({ x: cx - 44, y: 224, life: clamp(dLife * 0.85), size: 1.3 });
      }
      if (f >= 36 && f <= 48) {
        out.shake = { x: (f % 2 === 0 ? -3 : 3), y: (f % 3 === 0 ? 2 : -1) };
      }
    }
    return out;
  }

  // 10: 180° 급선회 스냅 턴 (True 2D-to-3D Turnaround Illusion:
  // 33-angle DIS Optical-Flow + SDF head strip + 3D cylindrical 4-leg orbit + dynamic Z-sorting + cylindrical lighting!)
  if (id === 'snap_turn') {
    // F00..18: Alert + rear-pivot coil facing Right (yaw = null, facing = +1)
    // F18..46: Turn 1 (0° -> 90° dead-front -> 180° Left, 28F explosive 3D whip!)
    // F46..82: Landing slam + Bite snap threat facing Left (yaw = null, facing = -1)
    // F82..116: Turn 2 (180° -> 90° dead-front -> 0° Right, 34F heavy authoritative 3D return!)
    // F116..144: Settle & snort facing Right (yaw = null, facing = +1)
    const coil1 = win(f, 8, 17, 20, 26);
    const land1 = win(f, 44, 48, 52, 64);
    const land2 = win(f, 114, 118, 122, 132);

    if (f >= 18 && f < 46) {
      // Turn 1: True 3D Front-Pass (0 -> PI)
      const u = (f - 18) / 28;
      const su = smooth(u);
      const yaw = su * PI;
      const turning = sin(su * PI);
      // Angular velocity in rad/s for authentic centrifugal body/head lean
      const yawVel = (PI / (28 / 60)) * (6 * u * (1 - u));

      out.yaw = yaw;
      out.yawVel = yawVel;
      out.facing = 1;
      out.echo = 0; // INVARIANT A6: ZERO afterimage echo during 2.5D cylindrical turn!

      out.bodyDrop = coil1 * 4.0 - turning * 3.8 + land1 * 4.5;
      out.pitch = -turning * 0.065;
      out.arch = coil1 * 0.20 + turning * 0.30;
      out.bellyLag = turning * 3.6;
      out.neckStretch = -turning * 3.5;
      out.neckPitch = -turning * 0.06;
      out.headPitch = -turning * 0.06;
      out.tailLift = turning * 0.90;
      out.tailWave = f * 0.28;
      out.expression = 'normal';

      // Staggered 3D quadruped pivot footwork:
      // Leg 2 (Right Hind) stays planted as the 1.8-ton pivot post; Leg 0 steps around rear;
      // Front legs (Leg 3 & Leg 1) lift in staggered timing so they visibly orbit past each other in 3D!
      const lfLift = sin(clamp((u - 0.08) / 0.88) * PI) * 14.5;
      const rfLift = sin(clamp(u / 0.88) * PI) * 17.0;
      const lhLift = sin(clamp((u - 0.14) / 0.78) * PI) * 6.5;
      out.feet = [
        { lift: lhLift, dxLocal: sin(u * PI) * 8,  dzLocal: -sin(u * PI) * 3, toePitch: -0.14 * turning },
        { lift: lfLift, dxLocal: sin(u * PI) * 10, dzLocal: -sin(u * PI) * 4, toePitch: -0.22 * turning },
        { lift: 0,      dxLocal: 0,                dzLocal: 0,                toePitch: 0 },
        { lift: rfLift, dxLocal: -sin(u * PI) * 6, dzLocal: +sin(u * PI) * 5, toePitch: -0.26 * turning },
      ];
      out.nostrilFlare = clamp(0.45 + turning * 0.45, 0, 1);

      // Swirling pivot dust under the grounded rear hoof during high-torque mid-turn!
      if (f >= 22 && f <= 40) {
        const dLife = 1 - (f - 22) / 19;
        out.dust.push({ x: cx - 22 * cos(yaw), y: 224, life: clamp(dLife * 0.85), size: 1.15 });
      }
      return out;
    }

    if (f >= 82 && f < 116) {
      // Turn 2: True 3D Front-Pass Return (PI -> 0, slightly heavier & ultra-readable!)
      const u = (f - 82) / 34;
      const su = smooth(u);
      const yaw = (1 - su) * PI;
      const turning = sin(su * PI);
      const yawVel = -(PI / (34 / 60)) * (6 * u * (1 - u));

      out.yaw = yaw;
      out.yawVel = yawVel;
      out.facing = 1;
      out.echo = 0; // INVARIANT A6: ZERO afterimage echo during 2.5D cylindrical turn!

      out.bodyDrop = -turning * 2.8 + land2 * 3.2;
      out.pitch = -turning * 0.05;
      out.arch = turning * 0.22;
      out.bellyLag = turning * 2.8;
      out.neckStretch = -turning * 2.5;
      out.neckPitch = -turning * 0.05;
      out.headPitch = -turning * 0.05;
      out.tailLift = turning * 0.72;
      out.tailWave = f * 0.22;
      out.expression = 'normal';

      // Mirror pivot footwork: Leg 0 (Left Hind) stays planted as pivot post, Leg 2 steps around rear,
      // Front legs sweep smoothly back across the foreground!
      const rfLift = sin(clamp((u - 0.08) / 0.88) * PI) * 13.0;
      const lfLift = sin(clamp(u / 0.88) * PI) * 15.0;
      const rhLift = sin(clamp((u - 0.14) / 0.78) * PI) * 5.5;
      out.feet = [
        { lift: 0,      dxLocal: 0,                dzLocal: 0,                toePitch: 0 },
        { lift: lfLift, dxLocal: -sin(u * PI) * 6, dzLocal: -sin(u * PI) * 4, toePitch: -0.22 * turning },
        { lift: rhLift, dxLocal: sin(u * PI) * 7,  dzLocal: +sin(u * PI) * 3, toePitch: -0.12 * turning },
        { lift: rfLift, dxLocal: sin(u * PI) * 9,  dzLocal: +sin(u * PI) * 4, toePitch: -0.20 * turning },
      ];
      out.nostrilFlare = clamp(0.35 + turning * 0.35, 0, 1);

      if (f >= 88 && f <= 108) {
        const dLife = 1 - (f - 88) / 21;
        out.dust.push({ x: cx - 18 * cos(yaw), y: 224, life: clamp(dLife * 0.72), size: 1.0 });
      }
      return out;
    }

    // Side-profile phases: F00..18 (Right alert/coil), F46..82 (Left bite threat), F116..144 (Right settle)
    const isLeft = f >= 46 && f < 82;
    out.facing = isLeft ? -1 : 1;
    out.spineScale = 1.0;

    if (f < 18) {
      out.earTwitch = win(f, 4, 9, 13, 18) * sin(f * 0.9);
      out.bodyDrop = coil1 * 4.5;
      out.arch = coil1 * 0.22;
      out.tailLift = coil1 * 0.35;
      out.expression = 'normal';
    } else if (isLeft) {
      out.bodyDrop = land1 * 5.2;
      out.pitch = land1 * 0.045;
      out.arch = -land1 * 0.14;
      out.bellyLag = land1 * 4.2;
      out.neckStretch = land1 * 8;
      out.neckPitch = land1 * 0.06;
      out.headPitch = land1 * 0.05;
      out.tailLift = land1 * 0.60;
      if (f < 58) {
        out.expression = 'bite';
        out.jawOpen = 54 * (1 - clamp((f - 52) / 8));
      } else if (f < 74) {
        out.expression = 'fierce';
      } else {
        out.expression = 'normal'; // Smoothly closes mouth right before F82 Turn 2!
      }
    } else {
      out.bodyDrop = land2 * 3.4;
      out.bellyLag = land2 * 2.4;
      out.tailLift = land2 * 0.30;
      out.expression = 'normal';
    }

    out.tailWave = f * 0.18;
    out.steam = clamp(max(win(f, 54, 62, 74, 82) * 0.95, win(f, 122, 130, 138, 144) * 0.65), 0, 1);
    out.nostrilFlare = clamp(max(land1 * 0.85, out.steam), 0, 1);

    if (f >= 46 && f <= 56) {
      const life = 1 - (f - 46) / 10;
      out.stompWave = { x: cx + 52, y: 224, life, scale: 0.78 };
      out.dust.push({ x: cx + 50, y: 224, life, size: 1.5 });
      if (f <= 50) out.shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };
    }
    if (f >= 116 && f <= 125) {
      out.dust.push({ x: cx + 48, y: 224, life: 1 - (f - 116) / 9, size: 1.25 });
    }
    return out;
  }

  // 11: 부상 절뚝 보행 (asymmetric limp synced to leg damage!)
  if (id === 'limp_walk') {
    const legDmg = clamp(((dmg?.frontLegs || 0) + (dmg?.hindLegs || 0)) / 200, 0, 1);
    const limpAmp = 1 + legDmg * 0.45;
    const cyc = f / n; // 1 slow painful gait cycle in 156F

    const worldX = (t) => pulsedWorldX(t, n, 68, 0.22, 0.22, 1);
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: n, phaseOffset: 0.00, stanceFrac: 0.70, liftH: 6.5 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: n, phaseOffset: 0.24, stanceFrac: 0.74, liftH: 7.2 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: n, phaseOffset: 0.52, stanceFrac: 0.64, liftH: 4.8 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: n, phaseOffset: 0.72, stanceFrac: 0.58, liftH: 4.2 });
    out.feet = [f0, f1, f2, f3];
    out.scrollX = worldX(f);

    // Sharp asymmetric dip when hurt nearFront takes load around F90..118, followed by strained head-bob offload!
    const hurtLoad = win(f, 84, 98, 114, 134);
    const soundLift = win(f, 18, 36, 54, 72);
    out.bodyDrop = 3.6 + hurtLoad * 5.2 * limpAmp - soundLift * 1.8;
    out.pitch = 0.038 + hurtLoad * 0.055 * limpAmp - soundLift * 0.025;
    out.arch = -0.14 - hurtLoad * 0.16;
    out.flankRoll = hurtLoad * 0.35 * limpAmp;
    out.bellyLag = hurtLoad * 3.8 + sin(cyc * PI * 2) * 2.0;
    out.neckPitch = 0.06 + hurtLoad * 0.11;
    out.headPitch = 0.07 + hurtLoad * 0.14 - soundLift * 0.04;
    out.fatigue = max(fatigue, 0.65);
    out.breath = asymBreath(cyc * 1.5) * 1.35;
    out.expression = hurtLoad > 0.38 ? 'hurt' : 'tired';
    out.blink = max(hurtLoad * 0.68, blinkPulse(f, 40, 12));
    out.steam = clamp(max(win(f, 22, 36, 66, 86) * 0.72, win(f, 94, 108, 138, 154) * 1.0), 0, 1);
    out.sigh = hurtLoad * 0.78;
    out.nostrilFlare = out.steam;
    out.tailWave = f * 0.028;
    if (f1.strike) out.dust.push({ x: f1.x, y: 221, life: 0.75, size: 0.9 });
    if (f3.strike) out.dust.push({ x: f3.x, y: 224, life: 0.65, size: 0.8 });
    return out;
  }

  // 12: 턱 딱!(Jaw Clap) 경고
  if (id === 'jaw_clap') {
    const coil = win(f, 4, 18, 24, 34);
    const open = win(f, 22, 42, 54, 58);
    const clap = win(f, 56, 59, 61, 74);
    const snort = win(f, 76, 86, 102, 116);

    out.bodyDrop = coil * 4.5 - open * 3.2 + clap * 4.8;
    out.pitch = coil * 0.04 - open * 0.085 + clap * 0.065;
    out.arch = coil * 0.24 - open * 0.18 + clap * 0.28;
    out.neckStretch = -coil * 7 + open * 7 + clap * 3;
    out.neckPitch = coil * 0.08 - open * 0.17 + clap * 0.11;
    out.headPitch = coil * 0.08 - open * 0.21 + clap * 0.14;
    out.bellyLag = -open * 2.5 + win(f, 60, 66, 74, 88) * 5.0;
    out.tailLift = max(open * 0.65, clap * 0.85);
    out.tailWave = f * 0.14;

    if (f < 22) {
      out.expression = 'fierce';
      out.jawOpen = 8;
    } else if (f < 36) {
      out.expression = 'bite';
      out.jawOpen = mix(10, 82, ramp(f, 22, 36));
    } else if (f < 56) {
      out.expression = 'yawn';
      out.jawOpen = mix(82, 150, ramp(f, 36, 46));
    } else if (f < 59) {
      out.expression = 'bite';
      out.jawOpen = mix(150, 40, ramp(f, 56, 59));
    } else {
      out.expression = f < 104 ? 'fierce' : (fatigue >= 0.55 ? 'tired' : 'normal');
      out.jawOpen = 0;
    }

    out.jawClap = win(f, 58, 59, 62, 74);
    out.hitFlash = f === 59 ? 0.55 : 0;
    if (f >= 59 && f <= 63) out.shake = { x: (f % 2 === 0 ? 4 : -4), y: 2 };
    out.steam = snort * 0.96;
    out.nostrilFlare = clamp(max(open * 0.6, clap, snort), 0, 1);
    out.blink = max(blinkPulse(f, 59, 6), blinkPulse(f, 108, 9));
    return out;
  }

  // 13: 햇볕 과열 · 붉은 땀 발현 (히포수도릭산 분홍 광택 + 아지랑이 + 열기 한숨)
  if (id === 'heat_sweat') {
    const heat = 0.28 + smooth(clamp(f / 68)) * 0.72;
    const p1 = f / 78;
    const sighWin = win(f, 102, 122, 156, 184);
    const sighIn = win(f, 80, 96, 104, 114);

    out.heatSweat = heat;
    out.fatigue = max(fatigue, 0.58 + heat * 0.24);
    out.breath = asymBreath(p1) * 1.45 + sighIn * 0.8 - sighWin * 0.9;
    out.bellyLag = -asymBreath((f - 6) / 78) * 3.8 + sighWin * 3.6;
    out.bodyDrop = 2.8 + heat * 2.8 - sighIn * 2.0 + sighWin * 3.2;
    out.pitch = 0.025 + heat * 0.028 + sighWin * 0.025;
    out.arch = -0.14 - heat * 0.12 - sighWin * 0.14;
    out.neckPitch = 0.05 + heat * 0.05 + sighWin * 0.07;
    out.headPitch = 0.05 + heat * 0.06 + sighWin * 0.09 + sin(f * 0.08) * 0.015;
    out.expression = (f >= 40 || sighWin > 0.15) ? 'tired' : 'normal';
    out.jawOpen = 12 + heat * 16 + sighWin * 12;
    out.blink = max(sighWin * 0.65, blinkPulse(f, 44, 12), blinkPulse(f, 158, 12));
    out.earTwitch = win(f, 52, 58, 66, 74) * sin(f * 0.75) * 0.8;
    out.steam = clamp(max(win(f, 34, 48, 72, 92) * 0.82, sighWin * 1.0), 0, 1);
    out.sigh = clamp(sighWin * 1.02 + heat * 0.22, 0, 1.1);
    out.nostrilFlare = clamp(0.45 + out.steam * 0.55, 0, 1);
    out.tailWave = f * 0.032;
    return out;
  }

  // 14: 400kg 주둥이 불도저 들이받기 (ZERO rubber headScaleX distortion! Pure heavy bony skull momentum!)
  if (id === 'head_sweep') {
    const coil = win(f, 6, 26, 32, 40);
    const ram = win(f, 34, 50, 62, 92);
    const impact = win(f, 50, 52, 56, 68);
    const inHitstop = f >= 52 && f <= 55;

    out.cx = cx - coil * 10 + ram * 22 + (inHitstop ? (f % 2 === 0 ? 2.0 : -2.0) : 0);
    out.bodyDrop = coil * 6.2 + win(f, 34, 46, 52, 60) * 4.0 + impact * 2.5;
    out.pitch = coil * 0.065 - ram * 0.055;
    out.arch = coil * 0.30 - ram * 0.14 + impact * 0.24;
    out.neckStretch = -coil * 9 + ram * 13;
    out.neckPitch = coil * 0.20 - ram * 0.16;
    out.headPitch = coil * 0.24 - ram * 0.20;
    out.headScaleX = 1.0; // Strictly solid 400kg skull — ZERO rubber squishing!
    out.bellyLag = coil * 2.5 + win(f, 54, 62, 76, 98) * 5.8;
    out.tailLift = max(coil * 0.45, ram * 0.88);
    out.tailWave = f * 0.20;
    out.echo = win(f, 36, 48, 55, 62) * 0.95;

    if (f < 42) {
      out.expression = 'fierce';
    } else if (f < 66) {
      out.expression = 'bite';
      out.jawOpen = 52;
    } else if (f < 104) {
      out.expression = 'fierce';
    }

    const cxAt = (t) => cx - win(t, 6, 26, 32, 40) * 10 + win(t, 34, 50, 62, 92) * 20;
    const worldX = (t) => cxAt(t) - cx;
    out.feet = [
      worldLockedScheduledFoot(f, worldX, out.cx, [], -37),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 34, landF: 50, pinF: 52, liftH: 9 },
        { liftF: 80, landF: 98, pinF: 108, liftH: 7 },
      ], 66),
      worldLockedScheduledFoot(f, worldX, out.cx, [], -57),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 35, landF: 51, pinF: 52, liftH: 11 },
        { liftF: 84, landF: 102, pinF: 108, liftH: 8 },
      ], 48),
    ];

    if (f >= 46 && f <= 64) {
      out.sweepArc = { kind: 'horizontal', alpha: win(f, 46, 51, 56, 64), tilt: -0.18 };
    }
    out.hitFlash = f === 52 || f === 53 ? 0.9 : 0;
    if (f >= 51 && f <= 57) out.shake = { x: (f % 2 === 0 ? 7 : -6), y: 3 };
    if (f >= 48 && f <= 64) {
      out.dust.push({ x: out.cx + 38, y: 224, life: 1 - (f - 48) / 16, size: 1.4 });
    }
    out.steam = win(f, 84, 94, 110, 122) * 0.95;
    out.nostrilFlare = max(ram * 0.85, out.steam);
    return out;
  }

  // 15: 주둥이 어퍼컷 띄우기
  if (id === 'snout_uppercut') {
    const scoop = win(f, 6, 26, 34, 42);
    const toss = win(f, 36, 49, 60, 88);
    const apex = win(f, 47, 50, 54, 66);

    out.cx = cx - scoop * 8 + toss * 14;
    out.bodyDrop = scoop * 7.5 - toss * 5.8 + win(f, 66, 74, 82, 94) * 3.8;
    out.pitch = scoop * 0.115 - toss * 0.115;
    out.arch = scoop * 0.25 - toss * 0.24;
    out.neckStretch = -scoop * 5 + toss * 11;
    out.neckPitch = scoop * 0.26 - toss * 0.28;
    out.headPitch = scoop * 0.30 - toss * 0.36;
    out.bellyLag = -toss * 3.5 + win(f, 66, 74, 84, 98) * 4.8;
    out.tailLift = max(scoop * 0.35, toss * 0.85);
    out.tailWave = f * 0.18;

    if (f < 38) {
      out.expression = 'fierce';
      out.jawOpen = 14;
    } else if (f < 60) {
      out.expression = f < 50 ? 'bite' : 'yawn';
      out.jawOpen = f < 50 ? 65 : 135;
    } else if (f < 96) {
      out.expression = 'fierce';
    }

    const frontLift = win(f, 40, 50, 60, 70) * 11;
    out.feet = [
      { x: cx - 37 - scoop * 5, lift: 0, toePitch: 0 },
      { x: cx + 66 + toss * 10, lift: frontLift * 0.65, toePitch: -frontLift * 0.015 },
      { x: cx - 57 - scoop * 5, lift: 0, toePitch: 0 },
      { x: cx + 48 + toss * 12, lift: frontLift, toePitch: -frontLift * 0.02 },
    ];

    if (f >= 42 && f <= 62) {
      out.sweepArc = { kind: 'uppercut', alpha: win(f, 42, 48, 55, 62) };
    }
    out.echo = win(f, 38, 48, 54, 62) * 0.95;
    out.hitFlash = f === 50 || f === 51 ? 0.9 : 0;
    if (f >= 49 && f <= 54) out.shake = { x: 2, y: (f % 2 === 0 ? -6 : 4) };
    if (f >= 66 && f <= 76) {
      out.dust.push({ x: cx + 56, y: 224, life: 1 - (f - 66) / 10, size: 1.4 });
    }
    out.steam = win(f, 82, 92, 108, 118) * 0.9;
    out.nostrilFlare = max(apex * 0.85, out.steam);
    return out;
  }

  // 16: 1.8톤 장갑 어깨 · 몸통 폭주 박치기 (80/10/10 폭발 돌진 + 4F 히트스톱 + 어깨 공기폭발 + 대형 지면 균열!)
  if (id === 'flank_check') {
    const coil = win(f, 4, 24, 30, 34);
    const surgeT = smooth(clamp((f - 31) / 9)); // Explosive 8-frame freight-train burst F31..40!
    const returnT = smooth(clamp((f - 78) / 42));
    const slamHold = surgeT * (1 - returnT);
    const inHitstop = f >= 40 && f <= 43;
    const hitPulse = win(f, 39, 41, 45, 62);
    const recoil = win(f, 44, 54, 68, 86);

    out.cx = cx - coil * 18 + slamHold * 28 + (inHitstop ? (f % 2 === 0 ? 2.4 : -2.4) : 0);
    out.bodyDrop = coil * 8.8 + hitPulse * 5.2 + slamHold * 3.0;
    out.pitch = -coil * 0.075 + slamHold * 0.085 - recoil * 0.03;
    out.arch = coil * 0.36 + hitPulse * 0.42;
    out.flankRoll = -coil * 0.85 + slamHold * 1.25;
    out.neckStretch = -coil * 10 - slamHold * 6;
    out.neckPitch = coil * 0.14 + slamHold * 0.14;
    out.headPitch = coil * 0.18 + slamHold * 0.12;
    out.headScaleX = 1.0; // Solid armored skull — zero distortion!
    out.bellyLag = -coil * 2.5 + win(f, 42, 50, 64, 88) * 7.2;
    out.tailLift = max(coil * 0.5, slamHold * 0.92);
    out.tailWave = f * 0.24;
    out.echo = win(f, 31, 36, 44, 54) * 1.0;

    if (f < 30) out.expression = 'fierce';
    else if (f < 52) { out.expression = 'bite'; out.jawOpen = 44; }
    else if (f < 96) out.expression = 'fierce';
    else out.expression = fatigue >= 0.55 ? 'tired' : 'normal';

    const cxAt = (t) => cx - win(t, 4, 24, 30, 34) * 16 + smooth(clamp((t - 31) / 9)) * (1 - smooth(clamp((t - 78) / 42))) * 26;
    const worldX = (t) => cxAt(t) - cx;
    out.feet = [
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 32, landF: 40, pinF: 44, liftH: 9 },
        { liftF: 84, landF: 102, pinF: 118, liftH: 7 },
      ], -37),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 31, landF: 39, pinF: 44, liftH: 10 },
        { liftF: 88, landF: 108, pinF: 118, liftH: 7 },
      ], 66),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 33, landF: 41, pinF: 44, liftH: 10 },
        { liftF: 90, landF: 110, pinF: 118, liftH: 8 },
      ], -57),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 31, landF: 40, pinF: 44, liftH: 12 },
        { liftF: 94, landF: 114, pinF: 118, liftH: 8 },
      ], 48),
    ];

    out.hitFlash = (f >= 40 && f <= 42) ? 1.0 : f === 43 ? 0.55 : 0;
    if (f >= 39 && f <= 58) {
      const life = 1 - (f - 39) / 19;
      out.shoulderSlam = { x: out.cx + 118, y: 162, life };
      out.stompWave = { x: out.cx + 58, y: 224, life, scale: 1.48 };
      out.dust.push({ x: out.cx + 58, y: 224, life, size: 1.75 });
      out.dust.push({ x: out.cx - 42, y: 224, life: life * 0.9, size: 1.45 });
    }
    if (f >= 40 && f <= 48) {
      const dec = 1 - (f - 40) / 9;
      out.shake = { x: (f % 2 === 0 ? 9 : -8) * dec, y: (f % 3 === 0 ? 4 : -4) * dec };
    }
    out.steam = win(f, 76, 86, 108, 122) * 1.0;
    out.nostrilFlare = max(slamHold * 0.9, out.steam);
    return out;
  }

  // 17: 앞발 강타 스톰프 충격파 (뒷다리 100% 접지 유지 — 비현실적 점프 없음!)
  if (id === 'front_stomp') {
    const load = win(f, 6, 22, 28, 38);
    const raise = win(f, 22, 44, 50, 57);
    const slam = win(f, 56, 59, 64, 84);

    out.bodyDrop = load * 4.8 - raise * 5.2 + slam * 6.8;
    out.pitch = load * 0.03 - raise * 0.125 + slam * 0.085;
    out.arch = load * 0.18 - raise * 0.16 + slam * 0.34;
    out.neckStretch = -load * 4 - raise * 4 + slam * 5;
    out.neckPitch = -raise * 0.14 + slam * 0.12;
    out.headPitch = -raise * 0.16 + slam * 0.14;
    out.bellyLag = -raise * 3.5 + win(f, 60, 66, 76, 94) * 6.2;
    out.tailLift = max(raise * 0.65, slam * 0.85);
    out.tailWave = f * 0.16;

    out.expression = (f >= 32 && f <= 62) ? 'bite' : (f < 98 ? 'fierce' : (fatigue >= 0.55 ? 'tired' : 'normal'));
    out.jawOpen = (f >= 32 && f <= 62) ? 46 : 0;

    // Hind hooves stay 100% grounded; nearFront lifts 24px high then slams down in 8F!
    const nearLift = raise * 24;
    const farLift = raise * 7;
    out.feet = [
      { x: cx - 37 - raise * 4, lift: 0, toePitch: 0 },
      { x: cx + 66 + raise * 3, lift: farLift, toePitch: -raise * 0.12 },
      { x: cx - 57 - raise * 5, lift: 0, toePitch: 0 },
      { x: cx + 48 + raise * 10, lift: nearLift, toePitch: -raise * 0.28 },
    ];

    if (f >= 58 && f <= 78) {
      const life = 1 - (f - 58) / 20;
      out.stompWave = { x: cx + 52, y: 224, life, scale: 1.28 };
      out.dust.push({ x: cx + 52, y: 224, life, size: 1.85 });
      out.dust.push({ x: cx + 70, y: 224, life: life * 0.8, size: 1.3 });
    }
    out.hitFlash = f === 58 || f === 59 ? 0.65 : 0;
    if (f >= 58 && f <= 65) {
      const dec = 1 - (f - 58) / 8;
      out.shake = { x: (f % 2 === 0 ? 4 : -4) * dec, y: (f % 2 === 0 ? 7 : -5) * dec };
    }
    out.steam = win(f, 78, 88, 104, 116) * 0.96;
    out.nostrilFlare = max(raise * 0.7, slam, out.steam);
    return out;
  }

  // 18: 등에 매달린 인간 털어내기 (100명 vs 하마 클라이맥스 시그니처!)
  if (id === 'rider_shake') {
    const load = win(f, 4, 16, 20, 28);
    const thrash = win(f, 20, 32, 98, 114);
    const w1 = sin((f - 22) * 0.42);
    const w2 = cos((f - 22) * 0.68);
    const buck = sin((f - 24) * 0.34);

    out.cx = cx + thrash * w1 * 11;
    out.bodyDrop = load * 4.5 + thrash * (1.2 - abs(buck) * 6.8);
    out.pitch = thrash * buck * 0.145;
    out.arch = -load * 0.34 + thrash * (0.34 + buck * 0.48);
    out.flankRoll = thrash * w2 * 1.25;
    out.neckStretch = -load * 5 + thrash * w1 * 8;
    out.neckPitch = thrash * (w2 * 0.18 - 0.05);
    out.headPitch = thrash * (w1 * 0.25);
    out.headScaleX = 1.0;
    out.bellyLag = thrash * (-w1 * 5.8);
    out.tailLift = thrash * 0.95;
    out.tailWave = f * 0.38;
    out.earTwitch = thrash * w2;
    out.shakeOff = thrash;
    out.echo = thrash * 0.9;

    if (f < 20) {
      out.expression = 'hurt';
    } else if (f < 108) {
      out.expression = abs(w2) > 0.62 ? 'front' : (w1 > 0.2 ? 'bite' : 'fierce');
      out.jawOpen = out.expression === 'bite' ? 48 : 12;
    } else {
      out.expression = f < 134 ? 'fierce' : (fatigue >= 0.55 ? 'tired' : 'normal');
    }

    // Alternating front/hind bucks with dirt kicks (world-pinned planted hooves -> ZERO sliding!)
    const hindBuck = thrash * max(0, buck) * 15;
    const frontBuck = thrash * max(0, -buck) * 14;
    out.feet = [
      { x: cx - 37, lift: hindBuck * 0.72, toePitch: 0.18 * thrash },
      { x: cx + 66, lift: frontBuck * 0.72, toePitch: -0.18 * thrash },
      { x: cx - 57, lift: hindBuck, toePitch: 0.22 * thrash },
      { x: cx + 48, lift: frontBuck, toePitch: -0.22 * thrash },
    ];

    if (thrash > 0.35 && f % 6 === 0) {
      out.dust.push({ x: cx + w1 * 48, y: 224, life: 0.85, size: 1.3 });
    }
    if ((f >= 59 && f <= 66) || (f >= 87 && f <= 93)) {
      out.shake = { x: (f % 2 === 0 ? 5 : -5), y: (f % 3 === 0 ? -4 : 3) };
    }
    out.steam = clamp(max(thrash * 0.72, win(f, 114, 124, 138, 148) * 1.0), 0, 1);
    out.nostrilFlare = clamp(max(thrash * 0.9, out.steam), 0, 1);
    return out;
  }

  // 19: 눈·안면 투척물 방어 고개 젓기
  if (id === 'eye_flinch') {
    const flinch = win(f, 24, 30, 42, 54);
    const shakeW = win(f, 46, 54, 84, 96);
    const headOsc = sin((f - 46) * 0.72);

    out.cx = cx - flinch * 8;
    out.bodyDrop = flinch * 3.8 + shakeW * 1.6;
    out.pitch = -flinch * 0.065;
    out.arch = flinch * 0.22;
    out.neckStretch = -flinch * 10 - shakeW * 3;
    out.neckPitch = -flinch * 0.10 + shakeW * headOsc * 0.09;
    out.headPitch = -flinch * 0.15 + shakeW * headOsc * 0.18;
    out.headScaleX = 1.0;
    out.earTwitch = shakeW * headOsc;
    out.bellyLag = flinch * 3.2;
    out.shakeOff = shakeW * 0.65;
    out.tailWave = f * 0.12;

    if (f < 24) {
      out.expression = 'normal';
    } else if (f < 52) {
      out.expression = 'hurt';
      out.blink = 1.0;
    } else if (f < 92) {
      out.expression = abs(headOsc) > 0.65 ? 'front' : 'hurt';
      out.blink = 0.82;
    } else {
      out.expression = 'fierce';
      out.blink = blinkPulse(f, 108, 8);
    }

    if (f >= 8 && f <= 42) {
      out.incomingDebris = { progress: (f - 8) / 34, life: 1 - max(0, (f - 28) / 14) };
    }
    out.hitFlash = f === 26 || f === 27 ? 0.6 : 0;
    if (f >= 26 && f <= 30) out.shake = { x: -4, y: 1 };
    out.steam = win(f, 86, 94, 110, 122) * 0.95;
    out.nostrilFlare = max(shakeW * 0.7, out.steam);
    return out;
  }

  // 20: 앞다리 무릎 꺾임 (frontLegs damage amplifier!)
  if (id === 'front_buckle') {
    const fDmg = clamp((dmg?.frontLegs || 0) / 100, 0, 1);
    const dropScale = 1 + fDmg * 0.25;
    const buckle = win(f, 24, 34, 62, 108);
    const catchDrop = win(f, 26, 36, 48, 72);
    const heave = win(f, 76, 92, 108, 126);
    const strain = (f >= 38 && f <= 96) ? sin(f * 1.45) * 0.9 : 0;

    out.bodyDrop = clamp(buckle * 16.5 * dropScale, 0, 22) + strain * 0.5;
    out.pitch = buckle * 0.145 * dropScale - heave * 0.04;
    out.arch = -catchDrop * 0.24 + heave * 0.28;
    out.bellyLag = catchDrop * 4.5 + heave * 2.0;
    out.neckStretch = -catchDrop * 4 + buckle * 3;
    out.neckPitch = buckle * 0.12;
    out.headPitch = buckle * 0.10 + strain * 0.02;
    out.fatigue = max(fatigue, 0.62);

    if (f < 25) {
      out.expression = fatigue >= 0.4 ? 'tired' : 'normal';
    } else if (f < 66) {
      out.expression = 'hurt';
      out.jawOpen = 22;
    } else {
      out.expression = 'tired';
      out.jawOpen = 18;
    }
    out.blink = max(win(f, 26, 34, 48, 60) * 0.85, blinkPulse(f, 102, 11));

    // Near-front leg tucks slightly back as knee buckles; far-front braces under shoulder (zero elbow floor-poke!)
    const catchStep = smooth(clamp((f - 30) / 14)) * (1 - smooth(clamp((f - 90) / 30)));
    const catchLift = sin(PI * clamp((f - 30) / 14)) * 7;
    out.feet = [
      { x: cx - 37, lift: 0, toePitch: 0 },
      { x: cx + 62 + catchStep * 6, lift: catchLift, toePitch: 0 },
      { x: cx - 57, lift: 0, toePitch: 0 },
      { x: cx + 46 - buckle * 16, lift: 0, toePitch: buckle * 0.14 },
    ];

    if (f >= 28 && f <= 42) {
      out.dust.push({ x: cx + 40, y: 224, life: 1 - (f - 28) / 14, size: 1.35 });
    }
    if (f >= 28 && f <= 33) out.shake = { x: 2, y: 4 };
    out.steam = win(f, 70, 84, 110, 128) * 0.92;
    out.sigh = win(f, 74, 88, 112, 128) * 0.72;
    out.nostrilFlare = out.steam;
    return out;
  }

  // 21: 사방 포위 압박 버티기
  if (id === 'crowd_brace') {
    const stance = win(f, 4, 20, 134, 152);
    const wave1 = win(f, 30, 38, 52, 68);
    const wave2 = win(f, 80, 90, 106, 124);
    const pushBack = wave1 * 8 + wave2 * 11;
    const resist = win(f, 104, 116, 128, 144);
    const tremor = (wave1 > 0.3 || wave2 > 0.3) ? sin(f * 1.85) * 1.1 : 0;

    out.cx = cx - pushBack + resist * 5 + tremor;
    out.bodyDrop = stance * 5.8 + (wave1 + wave2) * 3.4;
    out.pitch = -wave1 * 0.045 - wave2 * 0.065 + resist * 0.04;
    out.arch = stance * 0.18 + (wave1 + wave2) * 0.24;
    out.flankRoll = sin(f * 0.14) * 0.35 * max(wave1, wave2);
    out.neckStretch = -(wave1 + wave2) * 6 + resist * 5;
    out.neckPitch = (wave1 + wave2) * 0.07;
    out.headPitch = (wave1 + wave2) * 0.06 - resist * 0.08;
    out.bellyLag = (wave1 + wave2) * 3.5;
    out.tailLift = max(wave1, wave2) * 0.45;
    out.tailWave = f * 0.13;

    if (wave2 > 0.55) {
      out.expression = 'hurt';
    } else if (resist > 0.25) {
      out.expression = 'bite';
      out.jawOpen = 38;
    } else {
      out.expression = 'fierce';
    }

    // Wide anchored 4-hoof plant resisting slide!
    const spread = stance * 10;
    out.feet = [
      { x: cx - 37 - spread - pushBack * 0.35, lift: 0, toePitch: 0 },
      { x: cx + 66 + spread - pushBack * 0.35, lift: 0, toePitch: 0 },
      { x: cx - 57 - spread - pushBack * 0.35, lift: 0, toePitch: 0 },
      { x: cx + 48 + spread - pushBack * 0.35, lift: 0, toePitch: 0 },
    ];

    if (f >= 34 && f <= 46) out.dust.push({ x: cx + 52, y: 224, life: 1 - (f - 34) / 12, size: 1.2 });
    if (f >= 86 && f <= 100) {
      out.dust.push({ x: cx + 48, y: 224, life: 1 - (f - 86) / 14, size: 1.45 });
      out.dust.push({ x: cx - 58, y: 224, life: 1 - (f - 86) / 14, size: 1.25 });
    }
    if ((f >= 35 && f <= 39) || (f >= 87 && f <= 92)) out.shake = { x: -3, y: 1 };
    out.steam = clamp(max(wave1 * 0.55, win(f, 100, 108, 128, 146) * 1.0), 0, 1);
    out.nostrilFlare = clamp(max(0.5, out.steam), 0, 1);
    return out;
  }

  // 22: 열사병 · 극한 탈진 비틀거림
  if (id === 'heat_stagger') {
    const cyc = f / n;
    const sway = sin(cyc * PI * 2);
    const sway2 = sin(cyc * PI * 4 + 0.6);
    const sighWin = win(f, 94, 112, 148, 172);

    out.fatigue = max(fatigue, 0.86);
    out.heatSweat = 0.88;
    out.cx = cx + sway * 11 + sway2 * 3;
    out.bodyDrop = 7.5 + abs(sway) * 4.8 + sighWin * 3.0;
    out.pitch = 0.055 + sway * 0.048 + sighWin * 0.03;
    out.arch = -0.22 - abs(sway) * 0.14;
    out.flankRoll = sway * 0.72;
    out.breath = asymBreath(f / 72) * 1.5;
    out.bellyLag = -asymBreath((f - 7) / 72) * 4.0 + sway2 * 2.4;
    out.neckPitch = 0.11 + abs(sway) * 0.05 + sighWin * 0.06;
    out.headPitch = 0.12 + sway * 0.07 + sighWin * 0.08;
    out.expression = 'tired';
    out.jawOpen = 24 + sighWin * 10;
    out.blink = clamp(0.42 + abs(sway) * 0.34 + sighWin * 0.25, 0, 0.92);
    out.tailWave = f * 0.022;

    // Clumsy wide stumble-correction steps at F46..62 and F114..132
    const st1 = sin(PI * clamp((f - 44) / 18));
    const st2 = sin(PI * clamp((f - 114) / 18));
    out.feet = [
      { x: cx - 37 + sway * 5, lift: st2 * 5, toePitch: 0 },
      { x: cx + 66 + sway * 8, lift: st1 * 5.5, toePitch: 0 },
      { x: cx - 57 + sway * 6, lift: 0, toePitch: 0 },
      { x: cx + 48 + sway * 10 + st1 * 7, lift: st1 * 7.5, toePitch: 0.12 * st1 },
    ];
    if (f >= 58 && f <= 68) out.dust.push({ x: cx + 56, y: 224, life: 1 - (f - 58) / 10, size: 1.15 });
    if (f >= 128 && f <= 138) out.dust.push({ x: cx - 36, y: 224, life: 1 - (f - 128) / 10, size: 1.1 });

    out.steam = clamp(max(win(f, 22, 36, 62, 80) * 0.85, sighWin * 1.0), 0, 1);
    out.sigh = clamp(sighWin * 1.05 + 0.25, 0, 1.12);
    out.nostrilFlare = clamp(0.55 + out.steam * 0.45, 0, 1);
    return out;
  }

  // 23: 앞으로 고꾸라짐 (Seamless Part 1 -> matches down_pant at F125!)
  if (id === 'stumble_fall') {
    const fallT = smooth(clamp((f - 18) / 36));
    const impactBounce = win(f, 54, 58, 63, 74);
    const headDrop = smooth(clamp((f - 48) / 22));
    const settle = smooth(clamp((f - 76) / 36));

    // Quadratic gravity acceleration into F54 belly slam!
    const grav = clamp((f - 18) / 36);
    const dropCurve = grav * grav * (2 - grav);
    out.cx = cx + fallT * 10;
    out.bodyDrop = mix(0, PRONE_DROP, dropCurve) - impactBounce * 2.2;
    out.prone = smooth(clamp((dropCurve - 0.35) / 0.65));
    out.pitch = win(f, 18, 42, 52, 68) * 0.15 + settle * 0.02;
    out.arch = -win(f, 26, 48, 56, 76) * 0.26 - settle * 0.18;
    out.bellyLag = win(f, 54, 60, 70, 92) * 6.5;
    out.neckPitch = mix(0, 0.12, headDrop);
    out.headPitch = -win(f, 44, 54, 58, 66) * 0.12 + mix(0, 0.12, headDrop);
    out.fatigue = max(fatigue, settle * 0.88);
    out.breath = settle * asymBreath((f - 76) / 90) * 1.2;

    if (f < 22) {
      out.expression = fatigue >= 0.4 ? 'tired' : 'normal';
    } else if (f < 72) {
      out.expression = 'hurt';
      out.jawOpen = 24;
    } else {
      out.expression = 'tired';
      out.jawOpen = 18;
    }
    out.blink = max(win(f, 48, 56, 68, 80) * 0.88, settle * 0.55);

    out.feet = lerpFeet(standFeet(out.cx), proneFeet(out.cx), dropCurve);
    if (f >= 54 && f <= 78) {
      const life = 1 - (f - 54) / 24;
      out.stompWave = { x: out.cx + 22, y: 224, life, scale: 1.38 };
      out.dust.push({ x: out.cx + 56, y: 224, life, size: 1.9 });
      out.dust.push({ x: out.cx - 32, y: 224, life: life * 0.9, size: 1.6 });
    }
    if (f >= 54 && f <= 62) {
      const dec = 1 - (f - 54) / 9;
      out.shake = { x: (f % 2 === 0 ? 5 : -5) * dec, y: (f % 2 === 0 ? 8 : -5) * dec };
    }
    out.steam = win(f, 76, 90, 114, 126) * 0.92;
    out.sigh = win(f, 78, 92, 114, 126) * 0.82;
    out.nostrilFlare = out.steam;
    out.tailWave = f * 0.03;
    return out;
  }

  // 24: 엎드려 거친 숨 고르기 (Seamless Part 2 — loopable prone rest!)
  if (id === 'down_pant') {
    const cyc = f / n;
    const tryLift = win(f, 76, 94, 108, 126);
    const sigh1 = win(f, 24, 40, 62, 78);
    const sigh2 = win(f, 116, 132, 158, 176);

    out.cx = cx + 10;
    out.prone = 1;
    out.fatigue = max(fatigue, 0.88);
    out.breath = asymBreath(cyc * 2.0) * 1.55;
    out.bellyLag = -asymBreath((cyc - 0.04) * 2.0) * 3.8;
    out.bodyDrop = PRONE_DROP - tryLift * 2.8 - out.breath * 1.1;
    out.pitch = 0.02 - tryLift * 0.045;
    out.arch = -0.18 + out.breath * 0.16 + tryLift * 0.12;
    out.neckPitch = 0.12 - tryLift * 0.11;
    out.headPitch = 0.12 - tryLift * 0.14;
    out.expression = 'tired';
    out.jawOpen = 18 + max(sigh1, sigh2) * 12;
    out.blink = clamp(0.55 - tryLift * 0.42 + max(sigh1, sigh2) * 0.32, 0.12, 0.90);
    out.feet = proneFeet(out.cx);
    out.steam = clamp(max(sigh1 * 0.92, sigh2 * 1.0), 0, 1);
    out.sigh = clamp(max(sigh1 * 0.85, sigh2 * 1.05), 0, 1.1);
    out.nostrilFlare = out.steam;
    out.tailWave = f * 0.022;
    return out;
  }

  // 25: 1.8톤 힘겹게 재기상 (Seamless Part 3 -> rises from down_pant to standing!)
  if (id === 'heavy_rise') {
    const wake = ramp(f, 8, 22);
    const push1 = smooth(clamp((f - 24) / 38)); // Chest halfway up
    const heave2 = smooth(clamp((f - 66) / 48)); // Hind legs drive full 1.8 tons upright!
    const strain = (f >= 32 && f <= 108) ? sin(f * 1.65) * 1.1 * (1 - abs((f - 70) / 42)) : 0;
    const standFactor = push1 * 0.48 + heave2 * 0.52;

    out.cx = cx + mix(10, 0, standFactor);
    out.bodyDrop = mix(PRONE_DROP, 0, standFactor) + strain * 0.6 - win(f, 108, 114, 118, 126) * 2.0;
    out.prone = smooth(clamp(1 - standFactor * 1.45));
    out.pitch = mix(0.02, 0, standFactor) - win(f, 28, 56, 72, 98) * 0.11 + win(f, 106, 114, 120, 130) * 0.04;
    out.arch = mix(-0.18, 0, standFactor) + win(f, 52, 84, 104, 124) * 0.34;
    out.neckStretch = win(f, 70, 96, 112, 132) * 5;
    out.neckPitch = mix(0.12, 0, wake * 0.6 + heave2 * 0.4) - win(f, 18, 42, 66, 94) * 0.09;
    out.headPitch = mix(0.12, 0, wake * 0.7 + heave2 * 0.3) - win(f, 16, 40, 68, 96) * 0.11;
    out.bellyLag = win(f, 108, 116, 126, 144) * 4.0;
    out.fatigue = max(fatigue, mix(0.88, 0.35, standFactor));

    if (f < 16) {
      out.expression = 'tired';
      out.blink = mix(0.55, 0, ramp(f, 6, 16));
    } else if (f < 118) {
      out.expression = (f >= 74 && f <= 106) ? 'bite' : 'fierce';
      out.jawOpen = (f >= 74 && f <= 106) ? 34 : 10;
    } else {
      out.expression = f < 152 ? 'fierce' : (fatigue >= 0.55 ? 'tired' : 'normal');
    }

    // Front hooves gather under chest first (F24..56), then hind hooves pull in (F68..112)!
    const fFront = smooth(clamp((f - 24) / 36));
    const fHind = smooth(clamp((f - 66) / 46));
    const pf = proneFeet(out.cx);
    const sf = standFeet(out.cx);
    const frontLift = sin(PI * clamp((f - 28) / 22)) * 6;
    const hindLift = sin(PI * clamp((f - 78) / 24)) * 7;
    out.feet = [
      { x: mix(pf[0].x, sf[0].x, fHind), lift: hindLift * 0.7, toePitch: 0 },
      { x: mix(pf[1].x, sf[1].x, fFront), lift: frontLift * 0.7, toePitch: 0 },
      { x: mix(pf[2].x, sf[2].x, fHind), lift: hindLift, toePitch: 0 },
      { x: mix(pf[3].x, sf[3].x, fFront), lift: frontLift, toePitch: 0 },
    ];

    if (f >= 44 && f <= 58) out.dust.push({ x: out.cx + 50, y: 224, life: 1 - (f - 44) / 14, size: 1.25 });
    if (f >= 110 && f <= 126) {
      const life = 1 - (f - 110) / 16;
      out.stompWave = { x: out.cx - 34, y: 224, life, scale: 0.92 };
      out.dust.push({ x: out.cx - 46, y: 224, life, size: 1.5 });
      if (f <= 115) out.shake = { x: 2, y: 4 };
    }
    out.shakeOff = win(f, 122, 130, 140, 148) * 0.48;
    out.steam = win(f, 124, 134, 152, 166) * 0.98;
    out.nostrilFlare = max(win(f, 70, 96, 114, 126) * 0.7, out.steam);
    out.tailLift = win(f, 84, 112, 132, 156) * 0.55;
    out.tailWave = f * 0.14;
    return out;
  }

  return null;
}
