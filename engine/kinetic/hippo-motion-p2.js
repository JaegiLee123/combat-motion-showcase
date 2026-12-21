// Hippopotamus (XXX Rank · 1,800 kg) Phase 2 Video-Production Motions (18 Solo Hippo Motions -> Total 43)
// Pure solo hippo animation assets (zero placeholder humans, zero hardcoded canvas infographic text —
// ready for direct compositing with official character assets and YouTube editing overlays!).
// Covers:
//   Aquatic/Riverbank (6): water_ambush, water_breach, river_run, ear_spin, water_snort, river_enter
//   Combat/Crowd Control (6): chomp_fling, low_chomp, jaw_miss, combo_rush, trample_plow, body_pin
//   Tactical Movement/Response (3): back_step, paw_scrape, rear_snap
//   Spec & Defense Poses (2): jaw_spec_pose, hide_armor_demo

import { GROUND_Y, asymBreath, clamp, mix, smooth, ramp, win } from './hippo-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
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

export const PHASE2_SHEETS = [
  // --- 수중 · 강가 특화 (6) ---
  {
    id: 'water_ambush',
    name: '수면 잠수 매복(눈·귀만 노출)',
    group: '수중',
    n: 180,
    keys: [0, 44, 82, 122, 156],
    notes: ['고요한 잠수', '눈 깜빡임', '정면 3/4 주시', '귀 미세 씰룩', '수면 콧김'],
    line: '아프리카 강 수면 위로 눈·귀·콧구멍만 살짝 내민 채 1.8톤 거구를 물속 그림자로 숨긴 잠수 매복 상태.',
    use: '오프닝 서스펜스 및 "강가에서 하마를 만나면 안 되는 이유" 도입 컷. 수면 위 잔물결과 반투명 수중 그림자를 동시에 살렸다.',
    detail: 'bodyDrop +34px · headPitch -15°로 눈·귀·콧구멍을 수면(y=184)에 정렬. F60~104 front 주시 + F112~148 수면 직상 콧김.',
    travel: 0,
    sfx: [{ f: 116, kind: 'snort' }],
  },
  {
    id: 'water_breach',
    name: '폭발 수면 돌파 기습',
    group: '수중',
    n: 132,
    keys: [10, 34, 48, 60, 102],
    notes: ['잠수 대기', '수면 폭발 솟구침', '150° 기습 개방', '물기둥·공중 물기', '수중 재착수'],
    line: '잠수 매복에서 순식간에 강물을 뚫고 150° 턱을 벌린 채 솟구쳐 대형 물기둥과 물방울 커튼을 터뜨린다.',
    use: '쇼츠·롱폼 1막 최고의 기습 킬러 컷. 26번(잠수 매복) 직후에 붙이면 완벽한 수중 매복→돌파 시퀀스가 완성된다.',
    detail: 'F24~50 bodyDrop +34→-10 급부상 + 150° yawn 개방 + 9단 물거품 커튼·18개 포물선 물방울 → F60 턱 강타 후 재착수.',
    hit: 48,
    travel: 0,
    sfx: [{ f: 34, kind: 'splash' }, { f: 60, kind: 'chomp' }, { f: 96, kind: 'splash' }],
  },
  {
    id: 'river_run',
    name: '강바닥 수중 돌진 보행',
    group: '수중',
    n: 120,
    keys: [0, 30, 60, 90, 108],
    notes: ['강바닥 추진', '부력 부상', '선수 파도 가르기', '반대 발 착지', '수중 가속'],
    line: '하마는 수영이 아니라 물속 강바닥을 발굽으로 박차고 달린다. 반투명 강물 아래 네 다리 움직임과 선수 물보라를 사실적으로 구현했다.',
    use: '"하마는 수영을 못하지만 물속 시속 15km로 달린다" 팩트 고증 컷. 강바닥 돌과 수면 선수 파도가 이동 속도에 맞춰 흐른다.',
    detail: '수면 투명도 68%로 강바닥 4족 바운드가 비치도록 설계. 120F 동안 136px 수중 전진 + 연속 선수 포말·물방울 스프레이.',
    travel: 136,
    sfx: [{ f: 14, kind: 'splash' }, { f: 74, kind: 'splash' }],
  },
  {
    id: 'ear_spin',
    name: '귀 프로펠러 물 털기',
    group: '수중',
    n: 126,
    keys: [12, 34, 54, 84, 108],
    notes: ['출수 고개 듦', '귀 고속 회전 시작', '물방울 사방 비산', '시원한 콧바람', '여유 복귀'],
    line: '물 밖으로 나온 하마가 양쪽 귀를 프로펠러처럼 고속 회전시켜 귓속 물기를 사방으로 털어 내는 실제 대표 생태 동작.',
    use: '긴장감을 잠깐 환기하거나 생태 리얼리티로 댓글 반응을 끌어내는 매력 컷. 귀 고속 진동과 반짝이는 포물선 물방울을 연동했다.',
    detail: '얕은 강가(y=204) 접지 상태. F24~74 양쪽 귀 프로펠러 플러터 + 14개 물방울 방사 비산 → F84 상쾌한 콧바람.',
    travel: 0,
    sfx: [{ f: 32, kind: 'whoosh' }, { f: 52, kind: 'whoosh' }, { f: 86, kind: 'snort' }],
  },
  {
    id: 'water_snort',
    name: '수면 물보라 콧바람',
    group: '수중',
    n: 132,
    keys: [12, 36, 52, 76, 110],
    notes: ['수면 들숨', '콧구멍 하강', '수면 콧바람 폭발', '물안개·파문 확산', '경계 유지'],
    line: '강 수면 바로 위에서 양쪽 콧구멍으로 강하게 숨을 뿜어 수면 파문과 하얀 물안개 보라를 전방으로 날린다.',
    use: '강가 영역을 침범한 인간 무리에게 보내는 1차 경고 컷. 콧바람 입김과 수면 물보라가 겹쳐 입체감이 극대화된다.',
    detail: 'chest-deep 잠수(y=186) 상태. F40~84 콧구멍 쌍제트 + 수면 충격 물안개·물방울 12종·전방 포말 파동 동시 분출.',
    hit: 48,
    travel: 0,
    sfx: [{ f: 46, kind: 'snort' }, { f: 50, kind: 'splash' }],
  },
  {
    id: 'river_enter',
    name: '강물 미끄러져 진입',
    group: '수중',
    n: 144,
    keys: [10, 42, 74, 108, 134],
    notes: ['강둑 진입', '앞발 입수 물보라', '가슴까지 잠김', '몸 낮춰 잠수', '매복 높이 정착'],
    line: '강둑에서 몸을 낮춰 물속으로 미끄러지듯 들어가 점점 깊게 잠기며 눈·귀만 남긴 매복 높이까지 가라앉는다.',
    use: '열사병 위기에서 강으로 피신하거나 지형 우위를 점하러 들어가는 전환 컷. 26번(잠수 매복)으로 자연스럽게 이어진다.',
    detail: '수위가 발목(y=226)에서 매복 수심(y=184)까지 연속 상승하며 F44·F84 2회 입수 포말·물방울 발생.',
    travel: 48,
    sfx: [{ f: 44, kind: 'splash' }, { f: 84, kind: 'splash' }],
  },

  // --- 실전 공격 · 공방 · 군중 제압 (6 — 순수 하마 단독 에셋) ---
  {
    id: 'chomp_fling',
    name: '물고 좌우 흔들어 내던지기',
    group: '공격',
    n: 162,
    keys: [16, 42, 68, 96, 128],
    notes: ['전진 포착', '턱 물기 고정', '좌우 격렬 흔들기', '상향 해방 사출', '거친 콧김 정착'],
    line: '전진해 대상을 턱으로 붙든 뒤 400kg 머리를 좌우로 두 번 강하게 흔들어 멀리 공중으로 내던지는 단독 동작.',
    use: '100명 중 최전방 상대를 제압하는 하이라이트 컷. 영상 편집 시 상대 캐릭터 에셋을 턱 앞쪽에 맞춰 합성해 쓴다.',
    detail: 'F42 포착·충격 → F46~94 좌우 2회 고속 흔들기·잔상 에코 → F96 상향 해방 스냅 → F128 콧바람 정착.',
    hit: 42,
    travel: 0,
    sfx: [{ f: 42, kind: 'chomp' }, { f: 66, kind: 'whoosh' }, { f: 96, kind: 'whoosh' }, { f: 130, kind: 'snort' }],
  },
  {
    id: 'low_chomp',
    name: '저공 땅 긁기 돌진 물기',
    group: '공격',
    n: 126,
    keys: [14, 38, 54, 72, 102],
    notes: ['턱 저공 하강', '지면 밀착 돌진', '1,800 PSI 저공 물기', '흙 고랑 비산', '위협 복귀'],
    line: '턱을 땅바닥 가까이 낮춘 채 돌진해 엎드린 대상을 향해 흙먼지를 갈며 강하게 물어뜯는다.',
    use: '낮게 엎드리거나 구르는 상대를 추격하는 저공 강습 컷. 지면 균열과 흙덩이가 입 앞쪽에서 거칠게 튄다.',
    detail: 'F14~46 headPitch +16°·bodyDrop +10 저공 진입 → F54 턱 분쇄 + 지면 흙 고랑 충격 → F84 복귀 콧김.',
    hit: 54,
    travel: 0,
    sfx: [{ f: 46, kind: 'whoosh' }, { f: 54, kind: 'chomp' }, { f: 88, kind: 'snort' }],
  },
  {
    id: 'jaw_miss',
    name: '빈턱 회피 공방(헛물기·반동)',
    group: '공방',
    n: 132,
    keys: [14, 38, 52, 74, 106],
    notes: ['예비 수축', '전진 개구', '허공 빈턱 딱!', '1.8톤 관성 쏠림', '자세 재정비'],
    line: '공격이 빗나가며 1,800 PSI 턱이 허공에서 닫히고, 1.8톤 전방 관성으로 앞발이 앞으로 쏠려 짧은 빈틈이 생긴다.',
    use: '상대가 간발의 차로 회피한 직후의 공방 전환 컷. 편집에서 회피 캐릭터를 정면에 합성하면 긴장감이 살아난다.',
    detail: 'F34~50 전진 개구 → F52 허공 음압 스냅(jawClap) → F56~84 전방 관성 쏠림·앞발 흙 미끄러짐 후 복귀.',
    hit: 52,
    travel: 0,
    sfx: [{ f: 44, kind: 'whoosh' }, { f: 52, kind: 'clap' }, { f: 64, kind: 'skid' }],
  },
  {
    id: 'combo_rush',
    name: '돌진 → 후려치기 → 물기 3단 연계',
    group: '공격',
    n: 186,
    keys: [18, 54, 68, 118, 158],
    notes: ['전력 돌진 진입', '주둥이 횡가속', '가로 후려치기 1타', '1,800 PSI 물기 2타', '폭발 콧김 마무리'],
    line: '돌진 속도를 줄이지 않고 400kg 주둥이 가로 후려치기를 휘두른 뒤, 곧바로 1,800 PSI 전진 물기까지 한 호흡에 잇는다.',
    use: '1막 초반 하마의 일방적 학살 몽타주 대표 컷. 3박자 콤보가 끊김 없이 연결돼 편집 리듬감을 끌어올린다.',
    detail: 'F00~50 가속 질주(스크롤 92px) → F68 front 교차 횡스윕 → F118 전진 턱 분쇄 임팩트·잔상 에코.',
    hit: 118,
    travel: 92,
    sfx: [{ f: 14, kind: 'step' }, { f: 34, kind: 'step' }, { f: 68, kind: 'whoosh' }, { f: 118, kind: 'chomp' }, { f: 150, kind: 'snort' }],
  },
  {
    id: 'trample_plow',
    name: '대열 돌파 트램플(밟고 지나가기)',
    group: '공격',
    n: 144,
    keys: [12, 46, 76, 104, 130],
    notes: ['전차 진입', '가슴 돌파 충격', '1.8톤 중량 행진', '발굽 흙먼지', '멈추지 않는 전진'],
    line: '앞을 막아선 방어선을 1.8톤 가슴으로 밀어붙인 뒤 멈추지 않고 탱크처럼 성큼성큼 밟고 넘어 통과한다.',
    use: '정면 스크럼 방어선이 질량 차이로 무너지는 돌파 컷. 하마 단독 레이어로 합성해 다수 인원 위를 통과시킬 수 있다.',
    detail: '144F 동안 184px 연속 전진. 고개를 낮춘 분노 표정 + 4발 강착지 흙먼지·F46 돌파 충격파.',
    hit: 46,
    travel: 184,
    sfx: [{ f: 20, kind: 'step' }, { f: 46, kind: 'stomp' }, { f: 76, kind: 'step' }, { f: 108, kind: 'step' }],
  },
  {
    id: 'body_pin',
    name: '쓰러진 적 몸통 압박',
    group: '공격',
    n: 132,
    keys: [14, 48, 66, 92, 116],
    notes: ['목표 포착 접근', '앞발 강타 봉쇄', '거대 주둥이 근접', '코앞 콧바람 압박', '지배적 응시'],
    line: '앞쪽 지면을 1.8톤 앞발로 쾅 찍어 봉쇄한 뒤, 거대한 주둥이를 아래로 바짝 낮춰 뜨거운 콧바람을 뿜는다.',
    use: '쓰러진 상대 에셋을 앞발 앞에 배치해 압도적 체급 차이와 공포를 클로즈업하는 제압 컷.',
    detail: 'F48 앞발 지면 강타·균열(stompWave) → F62~114 headPitch +14° 코앞 근접 + 콧바람 분출.',
    hit: 48,
    travel: 0,
    sfx: [{ f: 48, kind: 'stomp' }, { f: 74, kind: 'snort' }],
  },

  // --- 기동 · 전조 · 반응 보강 (3) ---
  {
    id: 'back_step',
    name: '뒷걸음 경계',
    group: '이동',
    n: 132,
    keys: [0, 34, 66, 98, 118],
    notes: ['정면 응시 유지', '앞발 후퇴 디딤', '뒷발 무게 이동', '안정적 거리 확보', '연속 후퇴'],
    line: '정면에서 눈을 떼지 않은 채 네 다리를 역순으로 옮기며 묵직하게 뒷걸음질해 포위 거리를 조절한다.',
    use: '다수 상대를 정면에 묶어 두고 강가나 유리한 지형으로 후퇴할 때 쓰는 역방향 보행 컷(지면 역스크롤 연동).',
    detail: '132F 1역보행 주기(-68px 역스크롤). 네 발 74% 접지 유지, 분노 표정 고정 + 경계 콧바람.',
    travel: -68,
    sfx: [{ f: 18, kind: 'step' }, { f: 84, kind: 'step' }],
  },
  {
    id: 'paw_scrape',
    name: '앞발 땅 파기(돌진 전조)',
    group: '표현',
    n: 126,
    keys: [14, 38, 62, 82, 108],
    notes: ['고개 낮춤', '1차 땅 긁기·흙 비산', '뜨거운 콧김', '2차 강한 땅 파기', '돌진 직전 응시'],
    line: '돌진 1초 전! 머리를 낮추고 앞발로 땅을 힘차게 두 번 긁어 흙덩이와 풀잎을 뒤로 튀기며 거친 콧바람을 내뿜는다.',
    use: '04번(전력 돌진) 직전에 붙여 긴장감을 극대화하는 전조 컷. 앞발 긁기마다 음영 흙덩이와 풀잎이 뒤로 날아간다.',
    detail: 'F30~52 1차 후방 긁기 + F70~94 2차 강한 긁기(각각 흙먼지·파편 분사) + F48·F88 압력 콧바람.',
    hit: 38,
    travel: 0,
    sfx: [{ f: 36, kind: 'skid' }, { f: 52, kind: 'snort' }, { f: 76, kind: 'skid' }, { f: 94, kind: 'snort' }],
  },
  {
    id: 'rear_snap',
    name: '후방·옆구리 기습 찌르기 급반사',
    group: '반응',
    n: 126,
    keys: [12, 24, 42, 68, 102],
    notes: ['경계 대기', '둔부 피격 움찔', '뒷발 급반사 걷어차기', '고개 돌려 위협', '경계 복귀'],
    line: '뒤쪽에서 기습 충격을 받자 흠칫 놀라며 육중한 뒷다리를 순식간에 뒤로 걷어차고 고개를 획 돌려 노려본다.',
    use: '100명 포위전 중 후방 기습을 뒷발 차기로 튕겨 내는 반격 컷. 뒤쪽에 상대 에셋을 합성해 쓴다.',
    detail: 'F24 둔부 피격(hurt) → F32~54 뒷다리 +20px 후방 킥·잔상 에코 + front 교차 경계 시선.',
    hit: 24,
    travel: 0,
    sfx: [{ f: 24, kind: 'thud' }, { f: 38, kind: 'whoosh' }, { f: 42, kind: 'stomp' }, { f: 84, kind: 'snort' }],
  },

  // --- 스펙 · 방어 연출 전용 (2 — 편집 자막 합성용 클린 캔버스) ---
  {
    id: 'jaw_spec_pose',
    name: '150° 턱 · 50cm 송곳니 스펙 포즈',
    group: '연출',
    n: 156,
    keys: [12, 34, 78, 122, 144],
    notes: ['스펙 자세 정렬', '150° 개구 고정', '송곳니·치악력 유지', '미세 근육 떨림', '자연 폐구'],
    line: '150° 개구각·50cm 송곳니·1,800 PSI 치악력 편집 자막/도해를 얹기 좋도록 턱 최대 개방을 안정적으로 유지하는 클린 포즈.',
    use: '1막 스펙 설명 구간 배경 컷. 캔버스 내 임의 텍스트 없이 순수 하마만 출력되어 편집 툴에서 자유롭게 그래픽을 얹을 수 있다.',
    detail: '4발 100% 접지 고정. F24~128 150° 최대 개구 안정 유지(미세 근육 떨림 + 비대칭 흉곽 호흡).',
    travel: 0,
    sfx: [{ f: 24, kind: 'yawn' }],
  },
  {
    id: 'hide_armor_demo',
    name: '5cm 방탄 가죽 무반응 버티기',
    group: '연출',
    n: 132,
    keys: [16, 44, 62, 84, 112],
    notes: ['평온 대기', '1차 타격 튕김', '무반응 눈 깜빡임', '2차 타격 튕김', '여유 콧바람'],
    line: '5cm 가죽 측면에 두 차례 강한 타격 충격이 닿아도 표면에서 먼지와 파동만 튕겨 나가고, 하마는 눈만 한 번 깜빡이며 꿈쩍도 안 한다.',
    use: '"맨손 타격이 5cm 가죽에 안 먹힌다" 시연 컷. 편집에서 옆쪽에 타격 캐릭터 에셋을 합성해 쓴다.',
    detail: 'F44·F84 측면 가죽 둔탁 튕김 파동(armorBounce) + 뱃살 1.4px 미세 떨림만 발생 + 평온한 눈 깜빡임·콧바람.',
    hit: 44,
    travel: 0,
    sfx: [{ f: 44, kind: 'thud' }, { f: 84, kind: 'thud' }, { f: 108, kind: 'snort' }],
  },
];

export const PHASE2_IDS = new Set(PHASE2_SHEETS.map((s) => s.id));

export function samplePhase2State(sheet, f, ctx) {
  const { cx, fatigue } = ctx;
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
    earSpin: 0,
    water: null,
    camZoom: 1,
    armorBounce: null,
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

  // 26: 수면 잠수 매복 (눈·귀·콧구멍만 수면 위로 노출!)
  if (id === 'water_ambush') {
    const bob = sin((f / n) * PI * 4) * 1.2;
    out.bodyDrop = 36 + bob;
    out.pitch = -0.015;
    out.neckPitch = -0.05;
    out.headPitch = -0.22 + sin((f / n) * PI * 2) * 0.02;
    out.breath = asymBreath(f / 140) * 0.65;
    out.expression = (f >= 60 && f <= 104) ? 'front' : 'normal';
    out.blink = max(blinkPulse(f, 42, 10), blinkPulse(f, 134, 9));
    out.earTwitch = win(f, 118, 123, 128, 134) * sin(f * 0.85);
    out.steam = win(f, 112, 124, 144, 158) * 0.72;
    out.nostrilFlare = out.steam * 0.9;
    out.water = {
      level: 175,
      opacity: 0.86,
      shadowHint: 0.95,
      ripple: 0.78,
      spanL: cx + 26,
      spanR: cx + 132,
      rippleX: cx + 84,
    };
    return out;
  }

  // 27: 폭발 수면 돌파 기습
  if (id === 'water_breach') {
    const surge = win(f, 22, 46, 62, 92);
    const chomp = win(f, 56, 60, 64, 74);
    const settleDepth = mix(34, 16, ramp(f, 70, 110));
    out.bodyDrop = mix(settleDepth, -10, surge) + chomp * 4.0;
    out.pitch = -surge * 0.15 + chomp * 0.06;
    out.arch = surge * 0.34 - chomp * 0.14;
    out.neckStretch = surge * 10 + chomp * 4;
    out.neckPitch = mix(-0.08, -0.18, surge) + chomp * 0.14;
    out.headPitch = mix(-0.24, -0.22, surge) + chomp * 0.18;
    out.echo = win(f, 26, 40, 52, 62) * 0.9;
    out.tailLift = surge * 0.8;

    if (f < 24) {
      out.expression = f > 12 ? 'fierce' : 'normal';
    } else if (f < 55) {
      out.expression = 'yawn';
      out.jawOpen = mix(25, 150, ramp(f, 24, 44));
    } else if (f < 61) {
      out.expression = 'bite';
      out.jawOpen = 58;
    } else {
      out.expression = 'fierce';
      out.jawOpen = 8;
    }

    const frontLift = surge * 20;
    out.feet = [
      { x: cx - 37, lift: 0, toePitch: 0 },
      { x: cx + 66 + surge * 14, lift: frontLift * 0.75, toePitch: -0.22 * surge },
      { x: cx - 57, lift: 0, toePitch: 0 },
      { x: cx + 48 + surge * 16, lift: frontLift, toePitch: -0.26 * surge },
    ];

    out.biteSnap = win(f, 59, 60, 63, 74);
    out.hitFlash = f === 60 || f === 61 ? 0.85 : 0;
    if (f >= 34 && f <= 46) out.shake = { x: (f % 2 === 0 ? 4 : -4), y: -5 };
    if (f >= 59 && f <= 64) out.shake = { x: (f % 2 === 0 ? -5 : 5), y: 4 };
    out.steam = win(f, 92, 102, 118, 130) * 0.92;
    out.nostrilFlare = max(surge * 0.85, out.steam);

    const splash1 = (f >= 30 && f <= 80) ? { x: cx + 52, life: 1 - (f - 30) / 50, scale: 1.48 } : null;
    const splash2 = (f >= 88 && f <= 122) ? { x: cx + 44, life: 1 - (f - 88) / 34, scale: 0.92 } : null;
    out.water = {
      level: mix(184, 192, ramp(f, 40, 96)),
      opacity: 0.80,
      shadowHint: 1 - surge * 0.75,
      ripple: 0.95,
      spanL: cx - 64,
      spanR: cx + 132,
      splash: splash1 || splash2,
    };
    return out;
  }

  // 28: 강바닥 수중 돌진 보행 (부력감 있는 강바닥 질주 + 무문워크 접지!)
  if (id === 'river_run') {
    const cyc = (f / 60) % 1;
    const worldX = (t) => pulsedWorldX(t, 60, 68, 0.26, 0.20, 2);
    const liftH = 14;
    const stance = 0.54;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: 60, phaseOffset: 0.00, stanceFrac: stance, liftH });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: 60, phaseOffset: 0.12, stanceFrac: stance, liftH });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: 60, phaseOffset: 0.48, stanceFrac: stance, liftH });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: 60, phaseOffset: 0.60, stanceFrac: stance, liftH });
    out.feet = [f0, f1, f2, f3];
    out.scrollX = worldX(f);
    const imp = evaluateQuadImpact(out.feet, GROUND_Y, 1.1);

    const bound = sin((cyc - 0.18) * PI * 2);
    out.bodyDrop = 16 - bound * 4.2 + imp.frontImpact * 4.5;
    out.pitch = -0.05 + cos(cyc * PI * 2) * 0.05;
    out.arch = bound * 0.22;
    out.neckStretch = 4;
    out.neckPitch = -0.08;
    out.headPitch = -0.14 - bound * 0.04;
    out.expression = 'fierce';
    out.tailLift = 0.45;
    out.tailWave = f * 0.16;
    out.steam = win(f % 60, 20, 30, 46, 56) * 0.75;
    out.nostrilFlare = 0.85;
    out.water = {
      level: 178,
      opacity: 0.66,
      riverbed: true,
      shadowHint: 0.45,
      ripple: 0.88,
      bowWave: 0.95,
      spanL: cx - 72,
      spanR: cx + 124,
    };
    return out;
  }

  // 29: 귀 프로펠러 물 털기
  if (id === 'ear_spin') {
    const lift = win(f, 8, 24, 72, 92);
    const spin = win(f, 22, 32, 64, 78);
    const snort = win(f, 80, 90, 108, 122);
    out.bodyDrop = -lift * 2.5 + snort * 2.0;
    out.pitch = -lift * 0.03;
    out.neckPitch = -lift * 0.08 + snort * 0.05;
    out.headPitch = -lift * 0.13 + spin * sin(f * 1.45) * 0.025 + snort * 0.06;
    out.earSpin = spin;
    out.earTwitch = spin * sin(f * 1.9);
    out.expression = 'normal';
    out.blink = max(win(f, 28, 36, 56, 68) * 0.55, blinkPulse(f, 98, 9));
    out.steam = snort * 0.92;
    out.nostrilFlare = max(spin * 0.4, out.steam);
    out.tailWave = f * 0.09;
    out.water = {
      level: 204,
      opacity: 0.72,
      showGroundShadow: true,
      ripple: 0.55 + spin * 0.35,
      spanL: cx - 72,
      spanR: cx + 82,
      rippleX: cx + 6,
    };
    return out;
  }

  // 30: 수면 물보라 콧바람
  if (id === 'water_snort') {
    const inhale = win(f, 4, 24, 34, 44);
    const blast = win(f, 40, 48, 76, 94);
    out.bodyDrop = 24 - inhale * 2.8 + blast * 3.0;
    out.pitch = -inhale * 0.03 + blast * 0.03;
    out.neckPitch = -inhale * 0.06 + blast * 0.04;
    out.headPitch = -0.18 - inhale * 0.06 + blast * 0.12;
    out.breath = inhale * 1.3 - blast * 1.4;
    out.expression = (f >= 32 && f <= 104) ? 'fierce' : 'normal';
    out.blink = max(blinkPulse(f, 44, 6), blinkPulse(f, 114, 9));
    out.steam = clamp(blast * 1.05, 0, 1);
    out.nostrilFlare = clamp(max(inhale * 0.5, blast), 0, 1);
    out.water = {
      level: 186,
      opacity: 0.80,
      shadowHint: 0.75,
      ripple: 0.7 + blast * 0.3,
      snortSpray: blast,
      spanL: cx - 54,
      spanR: cx + 132,
      rippleX: cx + 92,
    };
    return out;
  }

  // 31: 강물 미끄러져 진입
  if (id === 'river_enter') {
    const p = smooth(clamp((f - 10) / 118));
    const cyc = (f / 72) % 1;
    const walkWeight = 1 - ramp(f, 88, 124);
    const stride = 24 * walkWeight;
    const liftH = 7 * walkWeight;
    out.feet = [
      quadFoot(cx - 37, cyc + 0.00, 0.72, stride, liftH),
      quadFoot(cx + 66, cyc + 0.25, 0.72, stride, liftH),
      quadFoot(cx - 57, cyc + 0.50, 0.72, stride, liftH),
      quadFoot(cx + 48, cyc + 0.75, 0.72, stride, liftH),
    ];
    out.scrollX = p * 48;
    out.bodyDrop = mix(0, 34, p);
    out.pitch = sin(p * PI) * 0.07 - 0.02 * p;
    out.neckPitch = -0.06 * p;
    out.headPitch = mix(0.04, -0.25, smooth(clamp((p - 0.25) / 0.75)));
    out.expression = 'normal';
    out.blink = max(blinkPulse(f, 52, 9), blinkPulse(f, 126, 9));
    const sp1 = (f >= 40 && f <= 76) ? { x: cx + 56, life: 1 - (f - 40) / 36, scale: 0.82 } : null;
    const sp2 = (f >= 78 && f <= 116) ? { x: cx + 22, life: 1 - (f - 78) / 38, scale: 0.95 } : null;
    out.water = {
      level: mix(226, 184, p),
      opacity: mix(0.65, 0.84, p),
      showGroundShadow: p < 0.22,
      shadowHint: p * 0.9,
      ripple: 0.55 + p * 0.35,
      spanL: cx - 64,
      spanR: cx + 132,
      splash: sp1 || sp2,
    };
    return out;
  }

  // 32: 물고 좌우 흔들어 내던지기 (순수 하마 단독 동작)
  if (id === 'chomp_fling') {
    const baseCx = cx;
    const coil = win(f, 6, 22, 30, 40);
    const grab = win(f, 32, 42, 96, 108);
    const shakeW = win(f, 46, 54, 88, 96);
    const fling = win(f, 90, 98, 108, 134);
    const osc = sin((f - 46) * 0.55);

    out.cx = baseCx - coil * 10 + grab * 16 + fling * 10;
    out.feet = pinInPlaceFeet(baseCx, [-37, 66, -57, 48]);
    out.bodyDrop = coil * 4.5 + grab * 2.5 + fling * 0.5;
    out.pitch = -coil * 0.05 + shakeW * osc * 0.04 - fling * 0.05;
    out.arch = coil * 0.25 + shakeW * 0.22 - fling * 0.14;
    out.flankRoll = shakeW * osc * 0.95;
    out.neckStretch = -coil * 8 + grab * 10 + fling * 12;
    out.neckPitch = shakeW * osc * 0.14 - fling * 0.24;
    out.headPitch = shakeW * osc * 0.22 - fling * 0.30;
    out.headScaleX = 1.0;
    out.echo = max(shakeW * 0.75, fling * 0.95);
    out.tailLift = max(grab * 0.65, fling * 0.9);
    out.tailWave = f * 0.24;

    if (f < 36) out.expression = 'fierce';
    else if (f < 42) out.expression = 'yawn';
    else if (f < 94) out.expression = abs(osc) > 0.68 ? 'front' : 'bite';
    else if (f < 112) out.expression = 'yawn';
    else out.expression = 'fierce';

    out.biteSnap = win(f, 41, 42, 45, 55);
    out.hitFlash = f === 42 ? 0.85 : 0;
    if (f >= 42 && f <= 46) out.shake = { x: (f % 2 === 0 ? 5 : -5), y: 2 };
    if (f >= 95 && f <= 104) out.sweepArc = { kind: 'uppercut', alpha: win(f, 95, 98, 101, 104) };
    out.steam = win(f, 128, 138, 152, 160) * 0.92;
    out.nostrilFlare = max(grab * 0.7, out.steam);
    return out;
  }

  // 33: 저공 땅 긁기 돌진 물기
  if (id === 'low_chomp') {
    const baseCx = cx;
    const dip = win(f, 8, 30, 62, 92);
    const lunge = win(f, 34, 52, 64, 96);
    const snap = win(f, 52, 55, 58, 68);

    out.cx = baseCx - win(f, 6, 22, 30, 40) * 8 + lunge * 22;
    out.bodyDrop = dip * 11.5 + snap * 2.5;
    out.pitch = dip * 0.11;
    out.arch = dip * 0.24;
    out.neckStretch = lunge * 12;
    out.neckPitch = dip * 0.22;
    out.headPitch = dip * 0.24;
    out.echo = win(f, 36, 48, 54, 62) * 0.85;
    out.tailLift = lunge * 0.72;
    out.tailWave = f * 0.18;

    if (f < 36) out.expression = 'fierce';
    else if (f < 52) { out.expression = 'yawn'; out.jawOpen = 130; }
    else if (f < 56) { out.expression = 'bite'; out.jawOpen = 48; }
    else out.expression = 'fierce';

    const cxAt = (t) => baseCx - win(t, 6, 22, 30, 40) * 8 + win(t, 34, 52, 64, 96) * 20;
    const worldX = (t) => cxAt(t) - baseCx;
    out.feet = [
      worldLockedScheduledFoot(f, worldX, out.cx, [], -37),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 32, landF: 52, pinF: 54, liftH: 9 },
        { liftF: 78, landF: 96, pinF: 108, liftH: 7 },
      ], 66),
      worldLockedScheduledFoot(f, worldX, out.cx, [], -57),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 34, landF: 53, pinF: 54, liftH: 10 },
        { liftF: 82, landF: 100, pinF: 108, liftH: 8 },
      ], 48),
    ];

    out.biteSnap = win(f, 53, 54, 57, 68);
    if (f >= 54 && f <= 74) {
      out.stompWave = { x: out.cx + 114, y: GROUND_Y, life: 1 - (f - 54) / 20, scale: 0.95 };
      if (f <= 58) out.shake = { x: 4, y: 3 };
    }
    out.steam = win(f, 80, 90, 108, 120) * 0.9;
    out.nostrilFlare = max(lunge * 0.8, out.steam);
    return out;
  }

  // 34: 빈턱 회피 공방 (헛물기·반동)
  if (id === 'jaw_miss') {
    const baseCx = cx;
    const coil = win(f, 6, 22, 30, 40);
    const lunge = win(f, 34, 50, 74, 112);
    const over = win(f, 52, 62, 82, 112);

    out.cx = baseCx - coil * 9 + lunge * 24;
    out.bodyDrop = coil * 4.0 + over * 8.5;
    out.pitch = -coil * 0.05 + over * 0.095;
    out.arch = coil * 0.22 - over * 0.16;
    out.bellyLag = over * 5.6;
    out.neckStretch = -coil * 8 + lunge * 13;
    out.neckPitch = -win(f, 32, 48, 52, 58) * 0.14 + over * 0.14;
    out.headPitch = -win(f, 32, 48, 52, 58) * 0.16 + over * 0.16;
    out.tailLift = max(lunge * 0.8, over * 0.45);
    out.tailWave = f * 0.18;

    if (f < 32) out.expression = 'fierce';
    else if (f < 50) { out.expression = 'yawn'; out.jawOpen = 140; }
    else if (f < 54) { out.expression = 'bite'; out.jawOpen = 45; }
    else if (f < 84) out.expression = 'hurt';
    else out.expression = 'fierce';

    const cxAt = (t) => baseCx - win(t, 6, 22, 30, 40) * 9 + win(t, 34, 50, 74, 112) * 22;
    const worldX = (t) => cxAt(t) - baseCx;
    out.feet = [
      worldLockedScheduledFoot(f, worldX, out.cx, [], -37),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 34, landF: 52, pinF: 54, liftH: 9 },
        { liftF: 84, landF: 106, pinF: 116, liftH: 7 },
      ], 66),
      worldLockedScheduledFoot(f, worldX, out.cx, [], -57),
      worldLockedScheduledFoot(f, worldX, out.cx, [
        { liftF: 36, landF: 54, pinF: 54, liftH: 10 },
        { liftF: 88, landF: 110, pinF: 116, liftH: 8 },
      ], 48),
    ];

    out.jawClap = win(f, 51, 52, 56, 68);
    if (f >= 56 && f <= 74) out.dust.push({ x: out.cx + 66, y: GROUND_Y, life: 1 - (f - 56) / 18, size: 1.4 });
    out.steam = win(f, 84, 94, 114, 128) * 0.92;
    out.nostrilFlare = max(lunge * 0.75, out.steam);
    return out;
  }

  // 35: 돌진 -> 후려치기 -> 물기 3단 연계 (TRUE ZERO-SLIP 3-BEAT "쿵! 쿵! — 쾅! — 콰직!!" COMBO!)
  if (id === 'combo_rush') {
    const baseCx = cx;
    const scrollFn = buildBeatWorldX([
      { f0: 0, f1: 24, dist: 46, power: 1.05 },   // Stride 1 charge
      { f0: 24, f1: 50, dist: 48, power: 1.12 },  // Stride 2 charge slam
      { f0: 54, f1: 68, dist: 22, power: 1.20 },  // Beat 2 bulldozer head-bash lunge
      { f0: 104, f1: 118, dist: 24, power: 1.25 },// Beat 3 1,800 PSI finisher chomp lunge
    ]);
    out.cx = baseCx;
    out.scrollX = scrollFn(f);
    out.feet = [
      worldLockedScheduledFoot(f, scrollFn, baseCx, [
        { liftF: 0, landF: 16, pinF: 20, liftH: 14 },
        { liftF: 26, landF: 42, pinF: 50, liftH: 15 },
        { liftF: 58, landF: 72, pinF: 72, liftH: 10 },
        { liftF: 108, landF: 122, pinF: 132, liftH: 11 },
      ], -37),
      worldLockedScheduledFoot(f, scrollFn, baseCx, [
        { liftF: 10, landF: 26, pinF: 30, liftH: 15 },
        { liftF: 34, landF: 50, pinF: 52, liftH: 16 },
        { liftF: 54, landF: 68, pinF: 70, bias: 5, liftH: 12 },
        { liftF: 104, landF: 118, pinF: 132, bias: 6, liftH: 13 },
      ], 66),
      worldLockedScheduledFoot(f, scrollFn, baseCx, [
        { liftF: 4, landF: 20, pinF: 24, liftH: 14 },
        { liftF: 30, landF: 46, pinF: 52, liftH: 15 },
        { liftF: 62, landF: 76, pinF: 72, liftH: 10 },
        { liftF: 112, landF: 126, pinF: 132, liftH: 11 },
      ], -57),
      worldLockedScheduledFoot(f, scrollFn, baseCx, [
        { liftF: 14, landF: 30, pinF: 34, liftH: 16 },
        { liftF: 38, landF: 52, pinF: 54, liftH: 17 },
        { liftF: 56, landF: 70, pinF: 70, bias: 6, liftH: 13 },
        { liftF: 106, landF: 119, pinF: 132, bias: 7, liftH: 14 },
      ], 48),
    ];
    const imp = evaluateQuadImpact(out.feet, GROUND_Y, 1.35);
    out.dust.push(...imp.dust);

    if (f < 52) {
      out.bodyDrop = 1.5 + imp.frontImpact * 7.8 + imp.hindImpact * 3.8;
      out.pitch = 0.035 + imp.frontImpact * 0.068 - imp.hindImpact * 0.045;
      out.neckStretch = 6;
      out.expression = 'fierce';
      out.tailLift = 0.72;
      out.tailWave = f * 0.22;
      if (imp.frontImpact > 0.26) out.shake = { x: (f % 2 === 0 ? 1 : -1) * 2.0 * imp.frontImpact, y: imp.frontImpact * 4.0 };
    } else if (f < 96) {
      const ram = win(f, 54, 66, 74, 92);
      out.bodyDrop = 3.0 + ram * 3.5 + imp.frontImpact * 4.5;
      out.neckStretch = -win(f, 50, 58, 60, 64) * 8 + ram * 13;
      out.neckPitch = win(f, 50, 58, 60, 64) * 0.16 - ram * 0.14;
      out.headPitch = win(f, 50, 58, 60, 64) * 0.20 - ram * 0.18;
      out.headScaleX = 1.0;
      out.echo = win(f, 56, 66, 72, 80) * 0.95;
      out.expression = 'bite';
      if (f >= 62 && f <= 78) out.sweepArc = { kind: 'horizontal', alpha: win(f, 62, 67, 72, 78), tilt: -0.18 };
      if (f >= 67 && f <= 72) out.shake = { x: (f % 2 === 0 ? 6 : -5), y: 2 };
      out.tailLift = 0.85;
      out.tailWave = f * 0.22;
    } else {
      const coil = win(f, 94, 104, 108, 114);
      const lunge = win(f, 104, 118, 130, 162);
      const snap = win(f, 116, 118, 121, 132);
      out.bodyDrop = coil * 4.0 + snap * 2.2 + imp.frontImpact * 4.2;
      out.neckStretch = -coil * 7 + lunge * 13;
      out.neckPitch = -win(f, 106, 115, 117, 121) * 0.15 + snap * 0.06;
      out.headPitch = -win(f, 106, 115, 117, 121) * 0.18 + snap * 0.06;
      out.echo = win(f, 106, 116, 120, 128) * 0.9;
      if (f < 115) { out.expression = 'yawn'; out.jawOpen = 140; }
      else if (f < 119) { out.expression = 'bite'; out.jawOpen = 55; }
      else out.expression = 'fierce';
      out.biteSnap = win(f, 117, 118, 121, 133);
      out.hitFlash = f === 118 || f === 119 ? 0.9 : 0;
      if (f >= 118 && f <= 123) out.shake = { x: (f % 2 === 0 ? -6 : 6), y: 4 };
      out.steam = win(f, 144, 154, 172, 184) * 1.0;
      out.nostrilFlare = max(lunge * 0.85, out.steam);
    }
    return out;
  }

  // 36: 대열 돌파 트램플 (밟고 지나가기 — 무문워크 쿵! 쿵! 트램플!)
  if (id === 'trample_plow') {
    const cyc = (f / 48) % 1;
    const worldX = (t) => pulsedWorldX(t, 48, 60, 0.28, 0.16, 2);
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: 48, phaseOffset: 0.00, stanceFrac: 0.56, liftH: 13 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: 48, phaseOffset: 0.06, stanceFrac: 0.56, liftH: 14 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: 48, phaseOffset: 0.50, stanceFrac: 0.56, liftH: 13 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: 48, phaseOffset: 0.56, stanceFrac: 0.56, liftH: 14 });
    out.feet = [f0, f1, f2, f3];
    out.scrollX = worldX(f);
    const imp = evaluateQuadImpact(out.feet, GROUND_Y, 1.3);

    out.bodyDrop = 1.6 + imp.maxImpact * 6.5;
    out.pitch = 0.045 + imp.frontImpact * 0.045 - imp.hindImpact * 0.03;
    out.neckStretch = 5;
    out.headPitch = 0.08 + imp.frontImpact * 0.04;
    out.expression = 'fierce';
    out.tailLift = 0.55;
    out.tailWave = f * 0.16;
    out.steam = win(f % 48, 16, 24, 38, 46) * 0.85;
    out.nostrilFlare = 0.85;
    out.dust.push(...imp.dust);
    if (imp.frontImpact > 0.25) {
      out.stompWave = { x: f3.impact >= f1.impact ? f3.x : f1.x, y: GROUND_Y, life: imp.frontImpact, scale: 0.92 };
      out.shake = { x: (f % 2 === 0 ? 1 : -1) * 2.2 * imp.frontImpact, y: imp.frontImpact * 3.8 };
    }
    return out;
  }

  // 37: 쓰러진 적 몸통 압박 (코앞 콧바람 공포 컷)
  if (id === 'body_pin') {
    const baseCx = cx;
    const stepUp = smooth(clamp((f - 10) / 26)) * (1 - smooth(clamp((f - 110) / 20)));
    const liftF = win(f, 18, 34, 42, 48) * 18 + sin(PI * clamp((f - 110) / 18)) * 6;
    const slam = win(f, 47, 50, 56, 72);
    const loom = win(f, 56, 72, 108, 124);

    out.cx = baseCx + stepUp * 14;
    out.bodyDrop = -liftF * 0.22 + slam * 5.2 + loom * 6.5;
    out.pitch = -liftF * 0.005 + loom * 0.085;
    out.neckStretch = loom * 8;
    out.neckPitch = loom * 0.16;
    out.headPitch = loom * 0.22;
    out.expression = 'fierce';
    out.feet = [
      { x: out.cx - 37, lift: 0, toePitch: 0 },
      { x: out.cx + 66, lift: 0, toePitch: 0 },
      { x: out.cx - 57, lift: 0, toePitch: 0 },
      { x: out.cx + 48 + stepUp * 10, lift: liftF, toePitch: -liftF * 0.015 },
    ];
    if (f >= 48 && f <= 68) {
      out.stompWave = { x: out.cx + 58, y: GROUND_Y, life: 1 - (f - 48) / 20, scale: 1.05 };
      if (f <= 53) out.shake = { x: 3, y: 5 };
    }
    out.steam = win(f, 70, 80, 108, 124) * 1.0;
    out.nostrilFlare = max(loom * 0.75, out.steam);
    return out;
  }

  // 38: 뒷걸음 경계 (0.00px slip!)
  if (id === 'back_step') {
    const cyc = f / n;
    const worldX = (t) => pulsedWorldX(t, n, -68, 0.16, 0.18, 2);
    const liftH = 7.5;
    const stance = 0.68;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: n, phaseOffset: 0.00, stanceFrac: stance, liftH, dir: -1 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: n, phaseOffset: 0.26, stanceFrac: stance, liftH, dir: -1 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: n, phaseOffset: 0.50, stanceFrac: stance, liftH, dir: -1 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: n, phaseOffset: 0.76, stanceFrac: stance, liftH, dir: -1 });
    out.feet = [f0, f1, f2, f3];
    out.scrollX = worldX(f);
    const imp = evaluateQuadImpact(out.feet, GROUND_Y, 0.85);

    const dip = sin(cyc * PI * 4);
    out.bodyDrop = 2.0 + imp.hindImpact * 3.0 + dip * 1.2;
    out.pitch = -0.028 + sin(cyc * PI * 2) * 0.02;
    out.bellyLag = sin((cyc - 0.06) * PI * 4) * 2.5;
    out.neckPitch = 0.04;
    out.headPitch = 0.04;
    out.expression = 'fierce';
    out.blink = blinkPulse(f, 58, 9);
    out.steam = win(f, 68, 80, 104, 120) * 0.72;
    out.nostrilFlare = max(0.35, out.steam);
    out.tailWave = f * 0.07;
    out.dust.push(...imp.dust);
    return out;
  }

  // 39: 앞발 땅 파기 (돌진 전조!)
  if (id === 'paw_scrape') {
    const crouch = win(f, 6, 20, 108, 122);
    const sc1 = win(f, 26, 36, 46, 56);
    const sc2 = win(f, 66, 76, 86, 98);
    const scrape = max(sc1, sc2);
    const swipe1 = sin(PI * clamp((f - 28) / 22));
    const swipe2 = sin(PI * clamp((f - 68) / 24));
    const pawPull = (f >= 28 && f <= 50 ? swipe1 : 0) + (f >= 68 && f <= 92 ? swipe2 : 0);

    out.bodyDrop = crouch * 4.5 + scrape * 2.0;
    out.pitch = crouch * 0.055 + scrape * 0.03;
    out.arch = crouch * 0.24 + scrape * 0.16;
    out.neckPitch = crouch * 0.12 + scrape * 0.06;
    out.headPitch = crouch * 0.15 + scrape * 0.07;
    out.expression = 'fierce';
    out.tailLift = crouch * 0.65;
    out.tailWave = f * 0.16;

    // Near-front leg reaches forward then scrapes forcefully backward along dirt twice!
    const reachX = (f >= 26 && f <= 40 ? 12 * sin(PI * (f - 26) / 14) : 0)
                 + (f >= 66 && f <= 80 ? 14 * sin(PI * (f - 66) / 14) : 0);
    const pullBack = (f >= 36 && f <= 52 ? -20 * sin(PI * (f - 36) / 16) : 0)
                   + (f >= 76 && f <= 94 ? -24 * sin(PI * (f - 76) / 18) : 0);
    out.feet = [
      { x: cx - 37 - crouch * 4, lift: 0, toePitch: 0 },
      { x: cx + 66 + crouch * 4, lift: 0, toePitch: 0 },
      { x: cx - 57 - crouch * 4, lift: 0, toePitch: 0 },
      { x: cx + 48 + reachX + pullBack, lift: pawPull * 8.5, toePitch: -pawPull * 0.35 },
    ];

    if (f >= 38 && f <= 54) out.dust.push({ x: cx + 38, y: GROUND_Y, life: 1 - (f - 38) / 16, size: 1.35 });
    if (f >= 78 && f <= 96) out.dust.push({ x: cx + 34, y: GROUND_Y, life: 1 - (f - 78) / 18, size: 1.55 });
    out.steam = clamp(max(win(f, 44, 52, 64, 72) * 0.9, win(f, 88, 96, 114, 124) * 1.0), 0, 1);
    out.nostrilFlare = clamp(max(crouch * 0.6, out.steam), 0, 1);
    return out;
  }

  // 40: 후방·옆구리 기습 찌르기 급반사 (뒷발 걷어차기 + 고개 반턴!)
  if (id === 'rear_snap') {
    const baseCx = cx;
    const hit = win(f, 22, 26, 34, 44);
    const kick = win(f, 30, 40, 48, 62);
    const glare = win(f, 48, 60, 96, 114);

    out.cx = baseCx + hit * 7 - kick * 4;
    out.bodyDrop = hit * 4.2 - kick * 3.5 + glare * 1.8;
    out.pitch = hit * 0.06 + kick * 0.095;
    out.arch = hit * 0.32 + kick * 0.25;
    out.neckStretch = -glare * 7;
    out.headScaleX = 1.0;
    out.tailLift = max(hit * 0.75, kick * 0.95);
    out.tailWave = f * 0.25;
    out.echo = kick * 0.85;

    if (f < 22) out.expression = 'normal';
    else if (f < 42) out.expression = 'hurt';
    else if (f < 88) out.expression = 'front';
    else out.expression = 'fierce';

    // Near-hind leg snaps backward +20px up kicking away the flank threat!
    out.feet = [
      { x: out.cx - 37, lift: 0, toePitch: 0 },
      { x: out.cx + 66, lift: 0, toePitch: 0 },
      { x: out.cx - 57 - kick * 26, lift: kick * 20, toePitch: kick * 0.42 },
      { x: out.cx + 48, lift: 0, toePitch: 0 },
    ];
    out.hitFlash = f === 24 || f === 25 ? 0.75 : 0;
    if (f >= 40 && f <= 52) {
      out.dust.push({ x: out.cx - 84, y: GROUND_Y - 12, life: 1 - (f - 40) / 12, size: 1.3 });
      if (f <= 44) out.shake = { x: -4, y: 2 };
    }
    out.steam = win(f, 78, 88, 106, 120) * 0.95;
    out.nostrilFlare = max(glare * 0.75, out.steam);
    return out;
  }

  // 41: 150° 턱 · 50cm 송곳니 스펙 포즈 (4발 100% 접지 · 캔버스 텍스트 없음!)
  if (id === 'jaw_spec_pose') {
    const open = win(f, 8, 26, 128, 146);
    const tremor = open > 0.7 ? sin(f * 1.25) * 0.012 : 0;
    out.cx = cx;
    out.bodyDrop = 1.6 + asymBreath(f / 110) * 0.8;
    out.pitch = -open * 0.032;
    out.arch = -open * 0.10;
    out.neckStretch = open * 5;
    out.neckPitch = -open * 0.16;
    out.headPitch = -open * 0.21 + tremor;
    out.breath = asymBreath(f / 110) * 0.9;
    out.bellyLag = -asymBreath((f - 6) / 110) * 2.0;
    out.expression = open > 0.45 ? 'yawn' : open > 0.15 ? 'bite' : 'fierce';
    out.jawOpen = open * 150;
    out.nostrilFlare = open * 0.65;
    out.tailWave = f * 0.05;
    return out;
  }

  // 43: 5cm 방탄 가죽 무반응 버티기 (순수 하마 단독 — 타격 튕김 파동 + 무반응 깜빡임!)
  if (id === 'hide_armor_demo') {
    const hit1 = win(f, 44, 46, 50, 58);
    const hit2 = win(f, 84, 86, 90, 98);
    out.breath = asymBreath(f / 120) * 0.85;
    out.bellyLag = -asymBreath((f - 6) / 120) * 2.0 + (hit1 + hit2) * 1.4;
    out.expression = 'normal';
    out.blink = max(blinkPulse(f, 52, 11), blinkPulse(f, 92, 11));
    out.earTwitch = win(f, 60, 65, 70, 76) * sin(f * 0.8);
    out.steam = win(f, 102, 110, 122, 130) * 0.85;
    out.nostrilFlare = out.steam;
    out.tailWave = f * 0.045;

    if (f >= 44 && f <= 58) out.armorBounce = { x: cx + 22, y: GROUND_Y - 76, life: 1 - (f - 44) / 14 };
    else if (f >= 84 && f <= 98) out.armorBounce = { x: cx + 22, y: GROUND_Y - 76, life: 1 - (f - 84) / 14 };
    return out;
  }

  return null;
}
