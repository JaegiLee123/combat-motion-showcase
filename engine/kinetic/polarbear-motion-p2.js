// Polar Bear (XX Rank · 500 kg · Arctic Sea-Ice Apex Predator) Phase 2 Extended Motion Library (+24 -> 34 Total!)
// Enforces ALL 16 Distilled Quality Invariants:
//   - 19 arctic_sea_swim: TRUE forward paddle swimming `forwardSwimLeg` (deep backward underwater push -> high tucked forward recovery, ZERO moonwalking!)
//   - 20 blizzard_3d_shake: Traveling full-body torque wave + 33-angle 3D head whip + outer-contour icy spray!
//   - 22 body_ram: Explosive 500kg icebreaker ram + cyan ghost echo + ice shatter!
//   - 23/26/27/28: Ohtani-grade path-sampled frost-cyan & white claw ribbons + advancing 4-step flurry!
//   - 25 skull_clamp_drag: 100% CLOSED fierce jaws (ZERO open-mouth dragging!)
//   - 29 surrounded_vigilance: Fast 0° <-> 180° left-right snaps (`frontFreeze <= 6`, ZERO blank front staring!)
//   - 32/33/34 collapse_fall -> down_exhaust -> polar_rise_roar: ALL 4 legs cleanly visible ABOVE GROUND_Y & ZERO foot teleports!

import {
  GROUND_Y,
  clamp,
  mix,
  smooth,
  ramp,
  win,
  asymBreath,
} from './polarbear-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;

export const PHASE2_SHEETS = [
  // ======================== 표현 (+3 -> 6) ========================
  {
    id: 'ice_scent_sniff',
    name: '해빙 숨구멍 1.6km 후각 추적',
    group: '표현',
    n: 144,
    keys: [0, 32, 72, 108, 134],
    notes: ['경계 하강', '해빙 킁킁', '좌우 숨구멍 탐색', '영하 콧김', '고개 복귀'],
    line: '1.6km 밖 물범 냄새와 얼음 밑 1m 숨구멍을 감지하기 위해 긴 목을 해빙 가까이 낮춰 리드미컬하게 킁킁거리는 추적 동작.',
    use: '사냥 오프닝 · 해빙 탐색 컷 · 북극곰 후각 스펙 도해 인서트.',
    detail: '유선형 긴 목 신장과 콧구멍 팽창·영하 40도 바이엘 4×4 콧바람, 양눈 깜빡임을 정밀 동기화했다.',
    sfx: [{ f: 34, kind: 'snort' }, { f: 80, kind: 'snort' }],
  },
  {
    id: 'polar_threat_chuff',
    name: '2족 직립 흉곽 압박 & 빙판 쿵 위협',
    group: '표현',
    n: 150,
    keys: [0, 34, 68, 104, 134],
    notes: ['직립 팽창', '백색 흉곽 과시 포효', '2.8m 정점 압박', '양앞발 빙판 쿵!', '위협 응시'],
    line: '2.8m 직립으로 거대한 백색 흉곽을 과시하며 포효한 뒤 500kg 양앞발로 해빙을 강하게 내려찍어 얼음 파편을 튀기는 경고.',
    use: '코디악/호랑이 대치 오프닝 · 100대1 전초전 기선 제압 컷.',
    detail: 'F16~72 수직 직립(rear 0.88) & 포효 압력파 → F104 양앞발 동시 해빙 강타 균열·눈보라·얼음 파편 폭발.',
    sfx: [{ f: 36, kind: 'roar' }, { f: 104, kind: 'stomp' }, { f: 105, kind: 'pop' }],
  },
  {
    id: 'arctic_stare_growl',
    name: '백색 사신 저자세 3D 고개 응시',
    group: '표현',
    n: 138,
    keys: [0, 26, 62, 98, 124],
    notes: ['저자세 웅크림', '3D 45° 노려봄', '으르렁 영하 입김', '측면 재조준', '공격 준비'],
    line: '어깨를 낮춘 채 33각도 실사 두상을 45°로 틀어 상대를 날카롭게 노려보며 영하 콧김을 뿜어내는 사냥 직전 긴장 컷.',
    use: '클린치 전 대치 · 1:1 페이스오프 컷 · 쇼츠 훅 오프닝.',
    detail: '33각도 3D 두상 회전(headYaw 0→48°→0°)으로 정면 멍때림 없이 강렬한 3/4 사냥꾼 시선을 유지한다.',
    sfx: [{ f: 38, kind: 'snort' }, { f: 78, kind: 'snort' }],
  },

  // ======================== 이동 (+5 -> 8) ========================
  {
    id: 'ice_stalk',
    name: '물범 사냥 초저자세 빙판 잠행',
    group: '이동',
    n: 132,
    travel: 72,
    keys: [0, 33, 66, 99, 124],
    notes: ['저자세 왼발', '무게 이동', '저자세 오른발', '시선 고정', '빙판 잠행 루프'],
    line: '해빙에 몸을 바짝 낮추고 긴 목을 수평으로 뻗어 소리 없이 사정거리까지 접근하는 북극곰의 은밀 4박자 잠행.',
    use: '기습 직전 접근 · 100대1 매복 진입 · 사냥 다큐 컷.',
    detail: 'crouch 0.42 상태에서 4발이 미끄러짐·공중 부유 없이(float 0) 묵직하게 빙판을 밟으며 전진한다.',
    sfx: [{ f: 14, kind: 'step' }, { f: 80, kind: 'step' }],
  },
  {
    id: 'tactical_retreat',
    name: '송곳니 고정 전술 뒷걸음',
    group: '이동',
    n: 120,
    travel: -80,
    keys: [0, 30, 60, 90, 112],
    notes: ['우측 주시', '후퇴 스텝 1', '저자세 견제', '후퇴 스텝 2', '거리 확보'],
    line: '상대에게서 시선을 떼지 않고 송곳니를 드러낸 채 설피 발바닥으로 빙판을 짚으며 간격을 벌리는 전술 후퇴.',
    use: '대형 맹수 강타 회피 후 거리 조절 · 대치 탐색전.',
    detail: '배경이 반대로 흐르며(travel -80) 앞다리부터 밀어내고 뒷다리가 받아주는 역방향 4박자 스텝을 정확히 구현한다.',
    sfx: [{ f: 16, kind: 'step' }, { f: 76, kind: 'step' }],
  },
  {
    id: 'ice_skid_brake',
    name: '빙판 발톱 꽂기 얼음 파편 급제동',
    group: '이동',
    n: 108,
    keys: [0, 26, 46, 72, 98],
    notes: ['고속 진입', '4발 발톱 꽂기', '빙판 급제동 슬라이드', '얼음 파편 폭발', '즉시 전투 대기'],
    line: '시속 40km 질주 중 5.5cm 얼음 발톱을 해빙에 꽂아 눈보라와 빙판 파편을 전방으로 날리며 급정지하는 슬라이드 브레이크.',
    use: '추격전 급정지 · 타겟 앞 브레이크 · 공격 전환 연결 컷.',
    detail: 'F0~F34 고속 질주 뒤 F36부터 4발이 동시에 버티며 감속 슬라이드(scrollX 감쇠)하고 얼음 파편·눈보라 구름이 솟구친다.',
    sfx: [{ f: 12, kind: 'stomp' }, { f: 38, kind: 'skid' }, { f: 46, kind: 'stomp' }],
  },
  {
    id: 'ice_floe_leap',
    name: '유빙 간극 장거리 폭발 도약',
    group: '이동',
    n: 126,
    keys: [0, 24, 52, 82, 108],
    notes: ['깊은 응축', '폭발 도약', '공중 유선형 신장', '500kg 해빙 강착지', '안정 복귀'],
    line: '갈라진 북극 유빙 사이를 500kg 탄성으로 뛰어넘어 빙판을 울리며 강착지하는 1배속 실전 장거리 도약.',
    use: '유빙 돌파 · 빙벽 강하 · 회피 도약 컷(편집용 슬로우 미삽입 1배속 순정).',
    detail: '깊은 웅크림(F12~26)에서 탄도 포물선(airY 48px)으로 솟구친 뒤 F80 앞발→뒷발 순차 강착지 균열과 얼음 파편을 터뜨린다.',
    sfx: [{ f: 26, kind: 'whoosh' }, { f: 80, kind: 'stomp' }],
  },
  {
    id: 'ambush_zero_burst',
    name: '숨구멍 정적 매복 → 0.2초 폭발 급발진',
    group: '이동',
    n: 108,
    travel: 168,
    keys: [0, 26, 36, 60, 90],
    notes: ['완전 정적 매복', '근육 긴장', '0.2초 폭발 발사', '최고속 돌격', '질주 연결'],
    line: '얼음처럼 얼어붙은 저자세 매복에서 단 10프레임 만에 시속 40km 최고속으로 폭발하는 제로백 급발진.',
    use: '기습 오프닝 · 100대1 첫 충돌 직전 급발진 컷.',
    detail: 'F0~F28 미동 없는 저자세 응축 뒤 F30 뒷발 빙판 파쇄와 함께 얼음 파편을 뒤로 뿜으며 맹돌진 모드로 즉시 가속한다.',
    sfx: [{ f: 30, kind: 'stomp' }, { f: 32, kind: 'roar' }, { f: 64, kind: 'stomp' }],
  },

  // ======================== 수변 (+3 -> 3, Signature Ursus maritimus!) ========================
  {
    id: 'arctic_sea_swim',
    name: '북극해 100km 원양 정방향 유영',
    group: '수변',
    n: 120,
    travel: 118,
    keys: [0, 30, 60, 90, 114],
    notes: ['빙해 수면 진입', '설피 앞발 후방 노젓기', '유빙 사이 물살', '뒷발 타키 유영', '원양 유영 루프'],
    line: '쉬지 않고 100km 북극해를 건너는 바다곰의 정방향 유영 — 거대한 물갈퀴 앞발이 물을 강하게 뒤로 밀고 뒷발은 타키처럼 유선형으로 따른다.',
    use: '북극곰 해양 포유류(Ursus maritimus) 생태 컷 · 바다코끼리/범고래 조우 인서트.',
    detail: 'forwardSwimLeg 정방향 유영 물리(하단 후방 추진 vx<0 → 상단 접힘 전방 회수 vx>0, 역주행 0)와 부빙 떠다니는 북극해 수면을 동기화했다.',
    sfx: [{ f: 16, kind: 'snort' }, { f: 64, kind: 'whoosh' }],
  },
  {
    id: 'blizzard_3d_shake',
    name: '빙해 상륙 3D 전신 얼음물 털어내기',
    group: '수변',
    n: 126,
    keys: [0, 22, 46, 74, 108],
    notes: ['상륙 웅크림', '+88° 1차 3D 털기', '-24° 전신 파동 반전', '2차 감속 털기', '안정 복귀'],
    line: '얼음바다 상륙 직후 전신 상하 파동과 33각도 두상 3D 회전으로 외곽선 밖으로 얼음물과 눈발을 시원하게 털어냄.',
    use: '상륙 직후 디테일 컷 · 극지 생존 현장감 강화.',
    detail: '폰 진동식 X축 흔들기 없이 전신 상하·아치 파동과 33각도 3D 두상 회전이 연동되며 실루엣 바깥 둘레에서만 포물선 물방울이 비산한다.',
    sfx: [{ f: 22, kind: 'whoosh' }, { f: 48, kind: 'whoosh' }, { f: 74, kind: 'snort' }],
  },
  {
    id: 'ice_water_emerge_surge',
    name: '빙해 부빙 돌파 폭발 물보라 강습',
    group: '수변',
    n: 96,
    travel: 172,
    keys: [0, 20, 44, 68, 88],
    notes: ['부빙 여울 응축', '빙해 물기둥 폭발 1', '포효 강행 돌파', '빙해 물기둥 폭발 2', '돌진 연결'],
    line: '유빙이 떠다니는 차가운 북극해 얕은 해안을 뚫고 거대한 얼음 물기둥과 부빙 파편을 일으키며 돌격하는 수변 강습.',
    use: '해빙 수변전 기습 하이라이트 · 수변 액션 절정 컷.',
    detail: '4족 고속 질주 리듬에 맞춰 차가운 북극해 수면에서 왕관형 물기둥·방사형 물줄기·회전 얼음 파편이 순차 폭발한다.',
    sfx: [{ f: 18, kind: 'roar' }, { f: 22, kind: 'stomp' }, { f: 58, kind: 'stomp' }],
  },

  // ======================== 공격 (+7 -> 10) ========================
  {
    id: 'body_ram',
    name: '500kg 쇄빙선 몸통 박치기 (초고속 돌파)',
    group: '공격',
    n: 102,
    hit: 42,
    keys: [0, 18, 34, 42, 78],
    notes: ['저자세 쇄빙 응축', '폭발 가속 진입', '500kg 쇄빙선 충돌(F42)', '얼음 잔상 관통', '빙판 급제동 복귀'],
    line: '마카체프 태클처럼 총알같이 튀어나가 500kg 어깨와 흉곽으로 전면을 들이받아 날려버리는 쇄빙선 몸통 박치기.',
    use: '대형 맹수(코디악·하마) 정면 충돌 · 100명 전열 돌파 컷.',
    detail: 'F16~28 깊은 응축 후 F30~46 초고속 48px 돌진 + 시안 고스트 잔상(echo) + F42 대형 얼음 파편·카메라 진동 폭발.',
    sfx: [{ f: 28, kind: 'roar' }, { f: 42, kind: 'stomp' }, { f: 42, kind: 'pop' }],
  },
  {
    id: 'single_frost_hook',
    name: '단발 오른앞발 빙하 갈퀴 카운터 훅',
    group: '공격',
    n: 96,
    hit: 40,
    keys: [0, 18, 30, 40, 74],
    notes: ['반직립 준비', '깊은 백스윙', '가속 진입', '단발 풀스윙(F40)', '안정 복귀'],
    line: '체중을 오른앞발 한 방에 실어 턱 아래로 광폭 빙하 궤적 리본을 그리는 고속 단발 카운터 훅.',
    use: '1대1 근접 단발 강타 · 반격 카운터 하이라이트.',
    detail: 'F28 백스윙에서 F40 정점 폭발까지 12프레임 만에 몰아치는 오타니급 3단 빙하 리본 + 정점 스타 플래시 기술이다.',
    sfx: [{ f: 34, kind: 'roar' }, { f: 40, kind: 'slash' }, { f: 40, kind: 'pop' }],
  },
  {
    id: 'overhead_glacier_slam',
    name: '2.8m 직립 양앞발 해빙 분쇄 강타',
    group: '공격',
    n: 108,
    hit: 50,
    keys: [0, 22, 38, 50, 86],
    notes: ['2.8m 고각 직립', '양앞발 머리 위 정점', '급낙하 가속', '해빙 분쇄(F50)', '잔진동 복귀'],
    line: '2.8m 최고 높이로 직립해 양앞발 설피 발바닥을 머리 위로 치켜들었다가 500kg 체중으로 수직 내려찍어 해빙을 분쇄.',
    use: '다운 적 마무리 · 방패/빙벽 분쇄 · 중량 타격 컷.',
    detail: 'F28~F38 2족 최고점 정지 직후 F50 양앞발 동시 지면 강타로 방사형 얼음 균열, 눈보라 구름, 대형 얼음 파편을 터뜨린다.',
    sfx: [{ f: 24, kind: 'roar' }, { f: 50, kind: 'stomp' }, { f: 50, kind: 'pop' }],
  },
  {
    id: 'skull_clamp_drag',
    name: '1,200 PSI 완폐 고정 & 빙판 뒷걸음 끌기',
    group: '공격',
    n: 120,
    travel: -66,
    keys: [0, 30, 60, 90, 112],
    notes: ['1,200PSI 턱 고정', '뒷발 1차 당김', '긴 목 근육 긴장', '뒷발 2차 당김', '빙판 끌기 루프'],
    line: '1,200 PSI 턱을 100% 꽉 다문 채(fierce) 500kg 저중심과 설피 뒷발로 거대한 사냥감을 빙판 위로 질질 끌어올림.',
    use: '근력·악력 과시 · 물범/바다코끼리 인양 & 그라운드 제압 연출.',
    detail: '입을 벌리지 않고 100% 문 표정(fierce)을 고정한 채 고개와 긴 목에 저항 하중을 싣고 교대 후퇴 스텝(float 0)을 밟는다.',
    sfx: [{ f: 18, kind: 'step' }, { f: 78, kind: 'step' }],
  },
  {
    id: 'pivot_backhand_whip',
    name: '저자세 축회전 200° 오타니 빙하 채찍',
    group: '공격',
    n: 108,
    hit: 52,
    keys: [0, 22, 38, 52, 86],
    notes: ['저자세 축고정', '상체 꼬임 응축', '저→고 200° 채찍', '정점 폭발(F52)', '전투 복귀'],
    line: '낮게 웅크려 상대 강타를 흘린 뒤 긴 상체 회전 탄성으로 올려치는 오타니급 200° 백스윙 빙하 채찍.',
    use: '회피 후 역전 필살기 · 대형 맹수 복부·턱 하단 카운터.',
    detail: 'F20~F38 깊은 저자세 꼬임에서 F52까지 하단→전방 상향 200° 광폭 빙하 리본이 포효하는 턱 아래를 깔끔히 스치며 폭발한다.',
    sfx: [{ f: 38, kind: 'whoosh' }, { f: 52, kind: 'slash' }, { f: 52, kind: 'pop' }],
  },
  {
    id: 'low_ice_sweep',
    name: '저자세 빙판 스침 발목 갈퀴 카운터',
    group: '공격',
    n: 96,
    hit: 38,
    keys: [0, 16, 28, 38, 74],
    notes: ['빙판 밀착 웅크림', '뒤쪽 감아차기', '빙판 스침 가속', '발목 쓸기(F38)', '즉각 기상'],
    line: '해빙 가까이 웅크려 거대한 설피 앞발로 상대 발목·정강이를 낮게 쓸어 얼음 눈보라를 일으키는 하단 카운터.',
    use: '인간/대형 맹수 하단 무력화 · 하단 급습 컷.',
    detail: '지면 위 18px 높이로 뻗어 나가는 저각 오타니 빙하 리본과 얼음 파편 스침 연출로 묵직한 하단 타격감을 구현한다.',
    sfx: [{ f: 32, kind: 'whoosh' }, { f: 38, kind: 'slash' }, { f: 38, kind: 'pop' }],
  },
  {
    id: 'arctic_frenzy_flurry',
    name: '전진 4보 4연타 백색 사신 광폭 할퀴기',
    group: '공격',
    n: 132,
    travel: 124,
    hit: 70,
    keys: [0, 24, 40, 55, 70],
    notes: ['전진 돌입', '1보 왼발 베기', '2보 오른발 오타니', '3보 왼발 찢기', '4보 런지 피니시(F70)'],
    line: '앞으로 육중하게 4걸음 내디디며 좌→우→좌→우 설피 앞발톱으로 연속 베어내는 전진 광폭 러시(제자리 휘두르기 금지).',
    use: '전진 압박 난타 · DPS/연타 화력 하이라이트.',
    detail: '매 타격마다 좌·우 설피 뒷발이 교대로 빙판을 차고 전진(travel 124)하며 2타·4타 오타니 빙하 리본과 전신 체중 이동을 몰아친다.',
    sfx: [{ f: 22, kind: 'step' }, { f: 24, kind: 'slash' }, { f: 38, kind: 'stomp' }, { f: 40, kind: 'slash' }, { f: 54, kind: 'step' }, { f: 55, kind: 'slash' }, { f: 68, kind: 'stomp' }, { f: 70, kind: 'slash' }, { f: 70, kind: 'pop' }],
  },

  // ======================== 반응 (+3 -> 4) ========================
  {
    id: 'surrounded_vigilance',
    name: '100:1 포위 좌우 고속 경계',
    group: '반응',
    n: 144,
    keys: [0, 28, 56, 94, 128],
    notes: ['우측 저자세 경계', '좌측 고속 스냅', '배후 위협 으르렁', '우측 재스냅 복귀', '전방위 압박 완료'],
    line: '사방에서 몰려드는 100명 포위망을 향해 정면 멍때림 없이 좌우로 날카롭게 고개를 꺾어 견제하는 3D 포위 경계.',
    use: '100명 vs 북극곰 포위전 오프닝 · 다대일 긴장감 조성 컷.',
    detail: '정면 통과를 4프레임 이하로 압축(frontFreeze <= 6)하고 좌우 끝단에서 매섭게 으르렁거리며 영하 콧김을 분출한다.',
    sfx: [{ f: 28, kind: 'snort' }, { f: 94, kind: 'snort' }],
  },
  {
    id: 'hurt_limp_walk',
    name: '앞다리 부상 절뚝 빙판 보행',
    group: '반응',
    n: 144,
    travel: 56,
    keys: [0, 36, 72, 108, 134],
    notes: ['오른앞발 감쌈', '왼발 무게 집중', '비대칭 절뚝', '거친 영하 호흡', '절뚝 루프'],
    line: '앞다리 부상 후 체중을 왼쪽으로 쏠리게 디디며 긴 목을 숙이고 힘겹게 해빙을 건너는 실전 부상 보행.',
    use: '후반 혈전 · 상처 65~100% 연출 연동 · 생존 의지 컷.',
    detail: '우전발 체류 시간을 줄이고 좌측 지지 시 상체가 크게 가라앉는 비대칭 리듬과 고통·탈진 영하 콧김을 결합했다.',
    sfx: [{ f: 20, kind: 'step' }, { f: 92, kind: 'sigh' }],
  },
  {
    id: 'blubber_guard_tank',
    name: '11cm 지방층 웅크림 방어 & 쌍발 클린치 탈출',
    group: '반응',
    n: 114,
    hit: 56,
    keys: [0, 20, 34, 56, 92],
    notes: ['방어 응축', '강타 흡수 슬라이드', '반발 기상 준비', '쌍발 500kg 밀치기(F56)', '간격 회복'],
    line: '두꺼운 11cm 피하지방과 촘촘한 모피로 강타를 버텨낸 뒤 반직립으로 폭발하며 양앞발로 상대를 밀쳐 탈출.',
    use: '대형 맹수 일격 생존 · 코너 포위 탈출 & 근접 거리 초기화 컷.',
    detail: 'F22 강타 피격 시 백색 털뭉치 비산·빙판 마찰 슬라이드 후 F56 양앞발 동시 전방 추진 + 포효 압력파로 탈출한다.',
    sfx: [{ f: 22, kind: 'chomp' }, { f: 24, kind: 'skid' }, { f: 52, kind: 'roar' }, { f: 56, kind: 'slash' }, { f: 56, kind: 'pop' }],
  },

  // ======================== 쓰러짐 (+3 -> 3, ALL 4 Legs Visible ABOVE Ice Floor!) ========================
  {
    id: 'collapse_fall',
    name: '치명타 피격 → 500kg 빙판 측면 쓰러짐',
    group: '쓰러짐',
    n: 114,
    keys: [0, 18, 42, 68, 102],
    notes: ['치명타 피격', '비틀거림', '무릎 꺾임', '500kg 빙판 강착지', '완전 쓰러짐'],
    line: '치명타를 맞고 뒤로 비틀거리다 무릎이 꺾이며 500kg 거구가 빙판 위에 측면으로 쓰러짐 (4발 얼음 위 완벽 가시).',
    use: 'KO/다운 연출 · 쓰러짐→탈진→부활 연속 시퀀스 1막.',
    detail: '쓰러진 뒤 다리가 바닥을 뚫고 사라지지 않도록 4발 모두 빙판 위(underground 0, footTeleport 0)에 자연스럽게 접혀 뻗어 놓인다.',
    sfx: [{ f: 14, kind: 'chomp' }, { f: 68, kind: 'stomp' }, { f: 84, kind: 'sigh' }],
  },
  {
    id: 'down_exhaust',
    name: '빙판 다운 상태 거친 극지 탈진 호흡',
    group: '쓰러짐',
    n: 168,
    keys: [0, 42, 84, 126, 158],
    notes: ['탈진 정지', '큰 들숨 팽창', '영하 긴 한숨', '눈 감김 깜빡', '탈진 호흡 루프'],
    line: '북극 해빙에 쓰러진 채 500kg 흉곽이 크게 오르내리며 영하 40도 입김 한숨을 거칠게 몰아쉬는 극한 탈진 상태.',
    use: '다운 유지 · 1,000판 패배/체력 고갈 컷 · 시퀀스 2막.',
    detail: '4발이 빙판 위에 온전히 보인 채(prone 1.0) 비대칭 큰 호흡에 맞춰 어깨·갈비뼈가 들썩이고 탈진 표정(tired)·눈깜빡임·한숨이 연동된다.',
    sfx: [{ f: 52, kind: 'sigh' }, { f: 132, kind: 'sigh' }],
  },
  {
    id: 'polar_rise_roar',
    name: '빙판 박차기 2족 부활 기상 & 복수 포효',
    group: '쓰러짐',
    n: 138,
    keys: [0, 28, 62, 88, 124],
    notes: ['빙판 탈진', '앞발 짚고 버팀', '4족 기상', '반직립 복수 포효', '전투 자세 완료'],
    line: '쓰러진 상태에서 설피 앞발로 빙판을 박차고 일어나 2족 반직립으로 포효하며 전투에 복귀하는 극적 부활 시퀀스.',
    use: '극적 역전 부활 · 2라운드 개시 · 시퀀스 3막 피니시.',
    detail: 'F0~F22 다운(prone 1)에서 F24~F68 부드러운 4족 기상(발 순간이동 0) → F74~F106 반직립(rear 0.62) 복수 포효 후 전투 자세로 안착한다.',
    sfx: [{ f: 34, kind: 'step' }, { f: 76, kind: 'roar' }, { f: 112, kind: 'stomp' }],
  },
];

// Clean 4-beat plantigrade walk/stalk helper (0 floats!)
function bearWalkCycle(phase01, stride, liftMax, duty = 0.74, reverse = false) {
  const u = ((phase01 % 1) + 1) % 1;
  const dir = reverse ? -1 : 1;
  if (u < duty) {
    const t = u / duty;
    return { dx: dir * mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0 };
  }
  const t = (u - duty) / (1 - duty);
  return {
    dx: dir * mix(-stride * 0.5, stride * 0.5, smooth(t)),
    lift: pow(sin(t * PI), 0.82) * liftMax,
    toePitch: dir * sin(t * PI) * 0.14,
  };
}

function gallopCycle(phase01, stride, liftMax, duty = 0.44) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < duty) {
    const t = u / duty;
    return { dx: mix(stride * 0.52, -stride * 0.48, t), lift: 0, toePitch: 0 };
  }
  const t = (u - duty) / (1 - duty);
  return {
    dx: mix(-stride * 0.48, stride * 0.52, smooth(t)),
    lift: pow(sin(t * PI), 0.78) * liftMax,
    toePitch: sin(t * PI) * 0.22,
  };
}

// INVARIANT #8: TRUE BIOMECHANICAL FORWARD ARCTIC SWIMMING!
// Deep underwater BACKWARD power push (vx < 0, lift LOW) -> High tucked FORWARD recovery (vx > 0, lift HIGH)!
function forwardSwimLeg(phase01, strideX, strokeY, baseLift = 11) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < 0.54) {
    const t = u / 0.54;
    return {
      dx: mix(strideX * 0.52, -strideX * 0.52, smooth(t)),
      lift: max(3.5, baseLift - sin(t * PI) * (strokeY * 0.55)),
      toePitch: 0.22 * sin(t * PI),
    };
  }
  const t = (u - 0.54) / 0.46;
  return {
    dx: mix(-strideX * 0.52, strideX * 0.52, smooth(t)),
    lift: baseLift + sin(t * PI) * (strokeY * 0.82),
    toePitch: -0.14 * sin(t * PI),
  };
}

function blinkPulse(f, at, dur = 8) {
  const u = (f - at) / dur;
  return (u >= 0 && u <= 1) ? sin(u * PI) : 0;
}

export function samplePolarBearPhase2(sheetId, f, st, ctx) {
  const { cx, fatigue } = ctx;

  switch (sheetId) {
    // 11: ICE SCENT SNIFF (144F)
    case 'ice_scent_sniff': {
      const dip = win(f, 8, 30, 114, 138);
      const sniffPulse = sin((f - 28) * 0.46) * dip;
      st.crouch = dip * 0.24;
      st.bodyDrop = dip * 4.5 + sniffPulse * 0.9;
      st.pitch = dip * 0.14;
      st.neckStretch = dip * 9.5;
      st.neckPitch = dip * 0.40 + sniffPulse * 0.04;
      st.headPitch = dip * 0.26 + sniffPulse * 0.06;
      st.earTwitch = win(f, 52, 58, 66, 74) * sin(f * 0.9);
      st.blink = blinkPulse(f, 96, 8);
      st.nostrilFlare = clamp(0.25 + max(0, sniffPulse) * 0.72, 0, 1);
      st.steam = clamp(dip * (0.45 + max(0, -sniffPulse) * 0.50), 0, 1);
      st.expression = fatigue >= 0.65 ? 'tired' : 'normal';
      return st;
    }

    // 12: POLAR THREAT CHUFF (150F)
    case 'polar_threat_chuff': {
      const rise = smooth(clamp((f - 10) / 28)) * (1 - smooth(clamp((f - 90) / 14)));
      const peak = win(f, 34, 48, 76, 92);
      const slam = win(f, 102, 106, 114, 130);
      st.rear = rise * 0.88;
      st.bodyDrop = slam * 6.5 - peak * 1.5;
      st.pitch = -peak * 0.06 + slam * 0.06;
      st.arch = -peak * 0.10 + slam * 0.12;
      st.neckStretch = peak * 5.0;
      st.headPitch = -peak * 0.14 + slam * 0.08;
      if (rise > 0.01) {
        const shX = cx - 18 + cos(-1.26) * 81;
        const shY = GROUND_Y - 68 + sin(-1.26) * 81;
        st.paws = [
          { x: shX + 46 + peak * 8, y: shY + 26 - peak * 10, ang: 0.22, spread: 1.15, weight: rise },
          { x: shX + 30 + peak * 6, y: shY + 36 - peak * 8,  ang: 0.34, spread: 1.15, weight: rise },
        ];
      }
      st.expression = f >= 34 && f <= 88 ? 'roar' : 'fierce';
      if (f >= 36 && f <= 84) {
        st.roarWave = { life: 1 - ((f - 36) % 24) / 24, scale: 1.04 };
      }
      if (f >= 104 && f <= 124) {
        const life = 1 - (f - 104) / 20;
        st.stompWave = { x: cx + 44, y: GROUND_Y, life, scale: 1.14, shatter: true };
        st.dust.push({ x: cx + 52, y: GROUND_Y, life, size: 1.45 });
        if (f <= 110) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 4 };
      }
      st.steam = clamp(0.42 + peak * 0.55, 0, 1);
      return st;
    }

    // 13: ARCTIC STARE GROWL (138F)
    case 'arctic_stare_growl': {
      const cr = win(f, 8, 26, 108, 130);
      const turn = win(f, 18, 42, 86, 114);
      const turnPrev = win(max(0, f - 1), 18, 42, 86, 114);
      st.crouch = cr * 0.30;
      st.bodyDrop = cr * 4.5 + sin(f * 0.14) * 1.2;
      st.pitch = cr * 0.08;
      st.neckStretch = cr * 5.0;
      st.headYaw = turn * 0.82; // Crisp fierce 47deg 3/4 stare (NEVER blank 90deg freeze!)
      st.headYawVel = (turn - turnPrev) * 0.82 * 60;
      st.expression = 'fierce';
      st.steam = clamp(0.45 + turn * 0.48, 0, 1);
      st.nostrilFlare = clamp(0.40 + turn * 0.55, 0, 1);
      return st;
    }

    // 14: ICE STALK (132F — World-Locked Low Arctic Stalk)
    case 'ice_stalk': {
      const n = 132;
      const dist = 72;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.12, 0.14, 2);
      st.scrollX = worldX(f);
      const liftH = 6.5;
      const stanceFrac = 0.72;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -36, liftH, toeScale: 0.10 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.18, stanceFrac, restOffset: +56, liftH, toeScale: 0.10 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -54, liftH, toeScale: 0.10 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.68, stanceFrac, restOffset: +38, liftH, toeScale: 0.10 });
      st.feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(st.feet, GROUND_Y, 0.55);
      const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
      const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
      const c2M = Math.max(c2F, c2H);
      st.crouch = 0.42;
      st.bodyDrop = 2.0 + sin((f / n) * PI * 4) * 0.9 + c2M * 1.4;
      st.pitch = 0.07 + (c2F - c2H) * 0.014;
      st.neckStretch = 8.0;
      st.neckPitch = 0.08;
      st.headPitch = -0.05;
      st.expression = 'fierce';
      st.steam = 0.48;
      return st;
    }

    // 15: TACTICAL RETREAT (120F — World-Locked Backward Retreat)
    case 'tactical_retreat': {
      const n = 120;
      const dist = -80;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.14, 2);
      st.scrollX = worldX(f);
      const liftH = 8.0;
      const stanceFrac = 0.68;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -36, liftH, toeScale: 0.12, dir: -1 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.16, stanceFrac, restOffset: +54, liftH, toeScale: 0.12, dir: -1 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -54, liftH, toeScale: 0.12, dir: -1 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.66, stanceFrac, restOffset: +38, liftH, toeScale: 0.12, dir: -1 });
      st.feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(st.feet, GROUND_Y, 0.72);
      st.crouch = 0.18;
      st.bodyDrop = 1.6 + sin((f / n) * PI * 4) * 1.1 + imp.maxImpact * 2.2;
      st.pitch = -0.04;
      st.neckPitch = 0.06;
      st.expression = 'fierce';
      st.steam = 0.55;
      for (const d of imp.dust) st.dust.push(d);
      return st;
    }

    // 16: ICE SKID BRAKE (108F)
    case 'ice_skid_brake': {
      const runPhase = 1 - smooth(clamp((f - 30) / 10));
      const skid = win(f, 32, 42, 68, 92);
      const scrollRun = min(f, 34) * 4.4;
      const scrollSkid = f > 34 ? (1 - pow(1 - clamp((f - 34) / 42), 2.4)) * 74 : 0;
      st.scrollX = scrollRun + scrollSkid;

      const cyc = (f / 26) % 1;
      const g0 = gallopCycle(cyc + 0.00, 44, 14);
      const g2 = gallopCycle(cyc + 0.12, 44, 14);
      const g1 = gallopCycle(cyc + 0.48, 44, 14);
      const g3 = gallopCycle(cyc + 0.60, 44, 14);

      st.feet = [
        { x: mix(cx - 38 + skid * 14, cx - 34 + g0.dx, runPhase), lift: g0.lift * runPhase, toePitch: g0.toePitch * runPhase },
        { x: mix(cx + 62 + skid * 18, cx + 56 + g1.dx, runPhase), lift: g1.lift * runPhase, toePitch: g1.toePitch * runPhase },
        { x: mix(cx - 56 + skid * 12, cx - 52 + g2.dx, runPhase), lift: g2.lift * runPhase, toePitch: g2.toePitch * runPhase },
        { x: mix(cx + 46 + skid * 18, cx + 40 + g3.dx, runPhase), lift: g3.lift * runPhase, toePitch: g3.toePitch * runPhase },
      ];
      st.crouch = skid * 0.34;
      st.bodyDrop = skid * 6.0;
      st.pitch = -skid * 0.14;
      st.arch = skid * 0.24;
      st.neckPitch = skid * 0.10;
      st.expression = f < 78 ? 'fierce' : (fatigue >= 0.6 ? 'tired' : 'normal');
      st.steam = clamp(0.55 + skid * 0.45, 0, 1);
      if (f >= 36 && f <= 74) {
        const life = 1 - (f - 36) / 38;
        st.dust.push({ x: cx + 68, y: GROUND_Y, life, size: 1.5 });
        st.dust.push({ x: cx + 46, y: GROUND_Y, life: life * 0.85, size: 1.3 });
        if (f <= 54) st.iceShards = [{ x: cx + 70, y: GROUND_Y - 4, f0: 36, dur: 24, n: 12, ang: -0.45, spread: 0.9, scale: 1.0 }];
      }
      return st;
    }

    // 17: ICE FLOE LEAP (126F — 1x real-time, ZERO baked slow-mo!)
    case 'ice_floe_leap': {
      const coil = win(f, 8, 22, 26, 36);
      const jumpU = clamp((f - 26) / 54, 0, 1);
      const air = sin(jumpU * PI);
      const inAir = f >= 26 && f <= 80;
      const land = win(f, 78, 82, 92, 112);

      st.crouch = coil * 0.44 + land * 0.34;
      st.airY = inAir ? pow(air, 0.88) * 48 : 0;
      st.bodyDrop = coil * 6.5 + land * 7.0;
      st.spineStretch = inAir ? air * 0.18 : 0;
      st.pitch = coil * -0.10 + (inAir ? mix(-0.24, 0.22, jumpU) : 0) + land * 0.08;
      st.arch = coil * 0.26 - (inAir ? air * 0.20 : 0);
      st.neckStretch = inAir ? air * 8.0 : 0;
      st.headPitch = inAir ? mix(-0.14, 0.12, jumpU) : 0;

      const reach = inAir ? air : 0;
      st.feet = [
        { x: cx - 34 - reach * 22, lift: reach * 12, toePitch: reach * 0.28 },
        { x: cx + 56 + reach * 24, lift: reach * 14, toePitch: -reach * 0.24 },
        { x: cx - 54 - reach * 24, lift: reach * 10, toePitch: reach * 0.26 },
        { x: cx + 38 + reach * 22, lift: reach * 12, toePitch: -reach * 0.22 },
      ];
      st.expression = inAir ? 'roar' : 'fierce';
      if (f >= 78 && f <= 98) {
        const life = 1 - (f - 78) / 20;
        st.stompWave = { x: cx + 44, y: GROUND_Y, life, scale: 1.22, shatter: true };
        st.dust.push({ x: cx + 56, y: GROUND_Y, life, size: 1.5 });
        st.dust.push({ x: cx - 36, y: GROUND_Y, life: life * 0.8, size: 1.25 });
        if (f <= 86) st.shake = { x: (f % 2 === 0 ? -5 : 5), y: 4 };
      }
      st.steam = clamp(0.45 + air * 0.50, 0, 1);
      return st;
    }

    // 18: AMBUSH ZERO BURST (108F — Static Freeze -> Explosive 2-Bound World-Locked Launch!)
    case 'ambush_zero_burst': {
      const wait = 1 - smooth(clamp((f - 24) / 6));
      const burst = smooth(clamp((f - 26) / 10));
      const worldX = buildBeatWorldX([
        { f0: 26, f1: 48,  dist: 52, power: 1.25 },
        { f0: 48, f1: 68,  dist: 38, power: 0.90 },
        { f0: 68, f1: 90,  dist: 48, power: 1.20 },
        { f0: 90, f1: 108, dist: 30, power: 0.92 },
      ]);
      st.scrollX = worldX(f);

      const f0 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 34, landF: 52, pinF: 62, bias: 8, liftH: 15 },
        { liftF: 72, landF: 90, pinF: 99, bias: 6, liftH: 16 },
      ], -40);
      const f2 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 38, landF: 56, pinF: 66, bias: 6, liftH: 15 },
        { liftF: 76, landF: 94, pinF: 101, bias: 6, liftH: 16 },
      ], -56);
      const f1 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 24, landF: 42, pinF: 52, bias: 8, liftH: 16 },
        { liftF: 62, landF: 80, pinF: 89, bias: 8, liftH: 17 },
        { liftF: 94, landF: 107, pinF: 108, bias: 4, liftH: 13 },
      ], +54);
      const f3 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 28, landF: 46, pinF: 56, bias: 6, liftH: 16 },
        { liftF: 66, landF: 84, pinF: 92, bias: 6, liftH: 17 },
        { liftF: 97, landF: 107, pinF: 108, bias: 4, liftH: 12 },
      ], +38);
      st.feet = [f0, f1, f2, f3];

      const imp = evaluateQuadImpact(st.feet, GROUND_Y, 1.35);
      const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
      st.airY = airEnv * 5.5;
      st.crouch = wait * 0.46;
      st.bodyDrop = wait * 7.0 + imp.frontImpact * 6.4 + imp.hindImpact * 4.2 - burst * 1.4;
      st.bellyLag = imp.maxImpact * 4.5;
      st.pitch = wait * 0.08 + burst * 0.05 + (imp.frontImpact - imp.hindImpact) * 0.07;
      st.arch = wait * 0.28 - imp.maxImpact * 0.14;
      st.neckStretch = 5.0 + burst * 6.8;
      st.echo = win(f, 30, 34, 48, 62) * 0.55;
      st.expression = f < 26 ? 'fierce' : (f < 48 ? 'roar' : 'fierce');
      for (const d of imp.dust) st.dust.push(d);
      if (f >= 26 && f <= 44) {
        const life = 1 - (f - 26) / 18;
        st.stompWave = { x: cx - 44, y: GROUND_Y, life, scale: 1.08 };
        st.dust.push({ x: cx - 48, y: GROUND_Y, life, size: 1.45 });
        if (f <= 32) st.shake = { x: 0, y: 4 };
      } else if (imp.frontImpact > 0.45) {
        st.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact, scale: 0.95 };
        st.shake = { x: 0, y: Math.round(imp.frontImpact * 3.5) };
      }
      st.steam = clamp(0.45 + burst * 0.50, 0, 1);
      return st;
    }

    // 19: ARCTIC SEA SWIM (120F — Signature Ursus maritimus 100km Ocean Swim, forwardSwimLeg!)
    case 'arctic_sea_swim': {
      const cyc = f / 120;
      // Polar bears row powerfully with giant webbed forepaws while trailing hind legs act as rudders!
      const swF1 = forwardSwimLeg(cyc * 2 + 0.00, 34, 15, 13);
      const swF3 = forwardSwimLeg(cyc * 2 + 0.50, 34, 15, 13);
      const swH0 = forwardSwimLeg(cyc * 2 + 0.25, 22, 10, 14);
      const swH2 = forwardSwimLeg(cyc * 2 + 0.75, 22, 10, 14);

      const bob = sin(cyc * PI * 4) * 2.2;
      st.bodyDrop = 19.0 + bob;
      st.pitch = -0.06 + sin(cyc * PI * 4 - 0.5) * 0.025;
      st.neckStretch = 11.5; // Classic streamlined polar bear swimming neck stretched flat over Arctic Ocean!
      st.neckPitch = -0.22;
      st.headPitch = -0.10 + sin(cyc * PI * 4) * 0.03;
      st.feet = [
        { x: cx - 50 + swH0.dx, lift: swH0.lift, toePitch: swH0.toePitch },
        { x: cx + 52 + swF1.dx, lift: swF1.lift, toePitch: swF1.toePitch },
        { x: cx - 64 + swH2.dx, lift: swH2.lift, toePitch: swH2.toePitch },
        { x: cx + 38 + swF3.dx, lift: swF3.lift, toePitch: swF3.toePitch },
      ];
      st.water = { surfaceY: GROUND_Y - 45, wake: 0.78, bowWave: 0.88 };
      st.expression = fatigue >= 0.65 ? 'tired' : 'normal';
      st.blink = blinkPulse(f, 58, 8);
      st.steam = clamp(0.50 + max(0, sin(cyc * PI * 4)) * 0.42, 0, 1);
      return st;
    }

    // 20: BLIZZARD 3D SHAKE (126F — Real 3D full-body traveling wave + 33-angle head whip + outer water beads!)
    case 'blizzard_3d_shake': {
      const env = win(f, 10, 22, 92, 114);
      const ph = (f - 12) * 0.30;
      const phPrev = (max(0, f - 1) - 12) * 0.30;
      const wave = sin(ph) * env;
      const wavePrev = sin(phPrev) * win(max(0, f - 1), 10, 22, 92, 114);

      // 33-angle 3D head whip (+84deg <-> -22deg, ZERO flat X-axis vibration!)
      const rawYaw = wave > 0 ? wave * 1.46 : wave * 0.38;
      const rawYawPrev = wavePrev > 0 ? wavePrev * 1.46 : wavePrev * 0.38;
      st.headYaw = rawYaw;
      st.headYawVel = (rawYaw - rawYawPrev) * 60;
      st.bodyTwist = env * 0.92;
      st.bodyTwistPhase = ph;
      st.crouch = env * 0.16;
      st.bodyDrop = env * 3.8 + sin(ph * 2) * env * 2.2;
      st.arch = sin(ph - 0.8) * env * 0.24;
      st.pitch = sin(ph - 0.4) * env * 0.06;
      st.headOffsetY = sin(ph) * env * 2.4;
      st.expression = env > 0.25 ? 'hurt' : (fatigue >= 0.6 ? 'tired' : 'normal');
      st.water = { shakeOnly: true, shakeSpray: env };
      st.steam = clamp(0.45 + env * 0.48, 0, 1);
      return st;
    }

    // 21: ICE WATER EMERGE SURGE (96F — World-Locked Water Surge Gallop)
    case 'ice_water_emerge_surge': {
      const period = 48;
      const distPerCycle = 86; // 172px total
      const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.34, 0.24, 1);
      st.scrollX = worldX(f);
      const cyc = (f % period) / period;
      const liftH = 17.0;
      const stanceFrac = 0.44;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -36, liftH, toeScale: 0.20 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.10, stanceFrac, restOffset: -54, liftH, toeScale: 0.20 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.48, stanceFrac, restOffset: +56, liftH, toeScale: 0.20 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.58, stanceFrac, restOffset: +40, liftH, toeScale: 0.20 });
      st.feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(st.feet, GROUND_Y, 1.2);
      const bound = sin((cyc - 0.22) * PI * 2);
      st.bodyDrop = -bound * 3.6 + 2.8 + imp.frontImpact * 5.2 + imp.hindImpact * 3.6;
      st.pitch = cos((cyc - 0.20) * PI * 2) * 0.07 + 0.03 + (imp.frontImpact - imp.hindImpact) * 0.05;
      st.arch = bound * 0.26 - imp.maxImpact * 0.12;
      st.neckStretch = 7.0;
      st.expression = cyc > 0.35 && cyc < 0.72 ? 'roar' : 'fierce';

      const splashes = [];
      for (const hitF of [22, 70]) {
        if (f >= hitF && f < hitF + 26) {
          splashes.push({ x: cx + 46, life: 1 - (f - hitF) / 26, scale: 1.18, dir: 1 });
        }
      }
      if (imp.frontImpact > 0.48) st.shake = { x: 0, y: Math.round(imp.frontImpact * 3.2) };
      st.water = { surfaceY: GROUND_Y - 22, wake: 0.92, bowWave: 0.85, splashes };
      st.steam = 0.78;
      return st;
    }

    // 22: BODY RAM (102F — 500kg Icebreaker Bullet Ram: World-Locked Push-Off -> Low Missile Launch -> Heavy Catch!)
    case 'body_ram': {
      const coil = win(f, 4, 22, 26, 34);
      const launch = smooth(clamp((f - 28) / 14));
      const settle = smooth(clamp((f - 58) / 34));
      const surge = launch * (1 - settle);
      const hitWin = win(f, 41, 42, 46, 54);
      const cxShiftFn = (t) => {
        const c = win(t, 4, 22, 26, 34);
        const l = smooth(clamp((t - 28) / 14));
        const s = smooth(clamp((t - 58) / 34));
        return -c * 14 + l * (1 - s) * 32;
      };
      const scrollFn = buildBeatWorldX([
        { f0: 26, f1: 44, dist: 56, power: 1.30 },
        { f0: 44, f1: 72, dist: 16, power: 0.75 },
      ]);
      const worldX = (t) => scrollFn(t) + cxShiftFn(t);
      st.scrollX = scrollFn(f);
      st.cx = cx + cxShiftFn(f);

      st.crouch = coil * 0.42 + surge * 0.16;
      st.bodyDrop = coil * 7.5 + hitWin * 6.5;
      st.pitch = -coil * 0.06 + surge * 0.14 + hitWin * 0.06;
      st.arch = coil * 0.24 - surge * 0.12;
      st.neckStretch = surge * 9.5;
      st.headPitch = surge * 0.14;
      st.echo = win(f, 29, 34, 46, 56) * 0.88;

      const runAir = sin(clamp((f - 29) / 13, 0, 1) * PI);
      st.airY = runAir * 11;
      const f0 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 29, landF: 45, pinF: 52, bias: 6, liftH: 15 },
        { liftF: 62, landF: 80, pinF: 90, bias: 0, liftH: 9 },
      ], -38);
      const f2 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 30, landF: 47, pinF: 54, bias: 4, liftH: 14 },
        { liftF: 70, landF: 88, pinF: 94, bias: 0, liftH: 9 },
      ], -56);
      const f1 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 26, landF: 42, pinF: 50, bias: 8, liftH: 14 },
        { liftF: 64, landF: 82, pinF: 90, bias: 0, liftH: 10 },
      ], +54);
      const f3 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 27, landF: 43, pinF: 51, bias: 6, liftH: 14 },
        { liftF: 72, landF: 90, pinF: 94, bias: 0, liftH: 10 },
      ], +38);
      st.feet = [f0, f1, f2, f3];

      st.expression = f < 30 ? 'fierce' : (f < 58 ? 'roar' : 'fierce');
      if (f >= 42 && f <= 66) {
        const life = 1 - (f - 42) / 24;
        st.stompWave = { x: st.cx + 66, y: GROUND_Y, life, scale: 1.28, shatter: true };
        st.iceShards = [{ x: st.cx + 76, y: GROUND_Y - 76, f0: 42, dur: 22, n: 14, ang: -0.1, spread: 1.4, scale: 1.15 }];
        if (f <= 48) st.shake = { x: (f % 2 === 0 ? -6 : 6), y: 5 };
      }
      st.steam = clamp(0.55 + surge * 0.45, 0, 1);
      return st;
    }

    // 23: SINGLE FROST HOOK (96F — Fast 12F Ohtani Counter Hook, World-Pinned Stance!)
    case 'single_frost_hook': {
      const rise = smooth(clamp((f - 6) / 18)) * (1 - smooth(clamp((f - 62) / 22)));
      const wind = win(f, 12, 28, 30, 36);
      const sw = smooth(clamp((f - 28) / 12));
      const drop = smooth(clamp((f - 58) / 24));
      const cxShiftFn = (t) => -win(t, 12, 28, 30, 36) * 8 + smooth(clamp((t - 28) / 12)) * (1 - smooth(clamp((t - 58) / 24))) * 18;
      st.rear = clamp(rise * 0.72, 0, 1);
      st.cx = cx + cxShiftFn(f);
      st.feet = [
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 22, landF: 36, pinF: 44, bias: 6, liftH: 8 },
          { liftF: 64, landF: 80, pinF: 86, bias: 0, liftH: 7 },
        ], -32),
        { x: cx + 53, lift: 0, toePitch: 0 },
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 28, landF: 40, pinF: 46, bias: 8, liftH: 8 },
          { liftF: 70, landF: 86, pinF: 90, bias: 0, liftH: 7 },
        ], -48),
        { x: cx + 37, lift: 0, toePitch: 0 },
      ];
      st.pitch = -wind * 0.06 + sw * (1 - drop) * 0.12;
      st.echo = win(f, 30, 36, 42, 48) * 0.65;
      const armW = clamp(st.rear / 0.25, 0, 1);
      if (armW > 0.01) {
        const spAng = mix(0.02, -1.26, st.rear) + st.pitch;
        const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 81;
        const shY = mix(GROUND_Y - 72.5, GROUND_Y - 68.0, st.rear) + sin(spAng) * 81;
        st.paws = [
          { x: shX + 26, y: shY + 34, ang: 0.36, spread: 1.0, weight: armW },
          { x: shX + mix(-24, 62, sw * (1 - drop * 0.5)), y: shY + mix(40, 20, sin(sw * PI * 0.75)), ang: mix(0.85, -0.22, sw), spread: 1.2, weight: armW },
        ];
      }
      st.expression = f >= 28 && f <= 54 ? 'roar' : 'fierce';
      if (f >= 31 && f <= 49) {
        const life = clamp(1 - max(0, f - 41) / 8, 0, 1);
        st.swipeTrail = { pawIdx: 3, f0: 30, f1: 42, span: 10, life, apex: win(f, 38, 40, 42, 46), scale: 1.08, dir: 0.1 };
      }
      if (f >= 40 && f <= 43) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };
      st.steam = 0.62;
      return st;
    }

    // 24: OVERHEAD GLACIER SLAM (108F — 2.8m Bipedal Double-Paw Smash, 14F continuous descent -> 0 teleports!)
    case 'overhead_glacier_slam': {
      const up = smooth(clamp((f - 8) / 26));
      const slam = smooth(clamp((f - 36) / 14));
      const hold = win(f, 50, 52, 68, 92);
      st.rear = clamp(up * (1 - slam) * 0.88, 0, 1);
      st.crouch = hold * 0.34;
      st.bodyDrop = hold * 7.5;
      st.pitch = -st.rear * 0.06 + hold * 0.15;
      const armW = smooth(clamp((f - 8) / 14)) * (1 - smooth(clamp((f - 36) / 14)));
      if (armW > 0.01) {
        const spAng = mix(0.025, -1.24, st.rear) + st.pitch;
        const shX = mix(cx - 44, cx - 18, st.rear) + cos(spAng) * 77;
        const shY = mix(GROUND_Y - 77.0, GROUND_Y - 61.5, st.rear) + sin(spAng) * 77;
        const hi = win(f, 16, 34, 38, 48);
        st.paws = [
          { x: shX + 36 + hi * 12, y: shY + 18 - hi * 16, ang: -0.22 + slam * 0.82, spread: 1.18, weight: armW },
          { x: shX + 22 + hi * 12, y: shY + 24 - hi * 14, ang: -0.18 + slam * 0.82, spread: 1.18, weight: armW },
        ];
      }
      st.expression = f >= 20 && f <= 52 ? 'roar' : 'fierce';
      if (f >= 50 && f <= 74) {
        const life = 1 - (f - 50) / 24;
        st.stompWave = { x: cx + 48, y: GROUND_Y, life, scale: 1.36, shatter: true };
        st.dust.push({ x: cx + 62, y: GROUND_Y, life, size: 1.6 });
        st.dust.push({ x: cx + 32, y: GROUND_Y, life: life * 0.9, size: 1.4 });
        if (f <= 58) st.shake = { x: (f % 2 === 0 ? -6 : 6), y: 5 };
      }
      st.steam = 0.72;
      return st;
    }

    // 25: SKULL CLAMP DRAG (120F — 100% CLOSED fierce jaws pulling backward, World-Locked 0.00px!)
    case 'skull_clamp_drag': {
      const n = 120;
      const dist = -66;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.22, 0.18, 2);
      st.scrollX = worldX(f);
      const cyc = f / n;
      const liftH = 6.5;
      const stanceFrac = 0.72;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -34, liftH, toeScale: 0.10, dir: -1 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.18, stanceFrac, restOffset: +52, liftH, toeScale: 0.10, dir: -1 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -54, liftH, toeScale: 0.10, dir: -1 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.68, stanceFrac, restOffset: +36, liftH, toeScale: 0.10, dir: -1 });
      st.feet = [f0, f1, f2, f3];
      const tug = sin(cyc * PI * 4);
      st.crouch = 0.34;
      st.bodyDrop = 5.0 + tug * 1.8;
      st.pitch = 0.06 - tug * 0.03;
      st.neckStretch = 8.5 + max(0, -tug) * 3.0;
      st.neckPitch = 0.16;
      st.headPitch = 0.14 + tug * 0.04;
      st.expression = 'fierce'; // 100% CLOSED clenched jaws!
      st.jawOpen = 0;
      st.steam = 0.68;
      return st;
    }

    // 26: PIVOT BACKHAND WHIP (108F — 200deg Low-to-High Ohtani Glacier Whip, World-Pinned Stance!)
    case 'pivot_backhand_whip': {
      const coil = win(f, 8, 28, 36, 44);
      const rise = smooth(clamp((f - 34) / 18)) * (1 - smooth(clamp((f - 74) / 24)));
      const sw = smooth(clamp((f - 38) / 14));
      const drop = smooth(clamp((f - 74) / 24));
      const cxShiftFn = (t) => -win(t, 8, 28, 36, 44) * 10 + smooth(clamp((t - 38) / 14)) * (1 - smooth(clamp((t - 74) / 24))) * 20;
      st.crouch = coil * 0.44;
      st.rear = clamp(rise * 0.76, 0, 1);
      st.cx = cx + cxShiftFn(f);
      st.feet = [
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 30, landF: 44, pinF: 52, bias: 6, liftH: 8 },
          { liftF: 78, landF: 96, pinF: 102, bias: 0, liftH: 7 },
        ], -32),
        { x: cx + 53, lift: 0, toePitch: 0 },
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 36, landF: 50, pinF: 56, bias: 8, liftH: 8 },
          { liftF: 84, landF: 102, pinF: 105, bias: 0, liftH: 7 },
        ], -48),
        { x: cx + 37, lift: 0, toePitch: 0 },
      ];
      st.pitch = coil * 0.10 - rise * 0.06;
      st.echo = win(f, 40, 46, 54, 60) * 0.68;
      const armW = smooth(clamp((f - 28) / 10)) * (1 - drop);
      if (armW > 0.01) {
        const spAng = mix(0.02, -1.26, st.rear) + st.pitch;
        const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 81;
        const shY = mix(GROUND_Y - 72.5, GROUND_Y - 68.0, st.rear) + sin(spAng) * 81;
        st.paws = [
          { x: shX + 24, y: shY + 34, ang: 0.40, spread: 1.0, weight: armW },
          { x: shX + mix(-26, 62, sw), y: shY + mix(42, 8, sw), ang: mix(1.05, -0.45, sw), spread: 1.24, weight: armW },
        ];
      }
      st.expression = f >= 38 && f <= 68 ? 'roar' : 'fierce';
      if (f >= 41 && f <= 62) {
        const life = clamp(1 - max(0, f - 53) / 9, 0, 1);
        st.swipeTrail = { pawIdx: 3, f0: 40, f1: 54, span: 12, life, apex: win(f, 50, 52, 54, 58), scale: 1.15, dir: -0.22 };
      }
      if (f >= 52 && f <= 55) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: -2 };
      st.steam = 0.65;
      return st;
    }

    // 27: LOW ICE SWEEP (96F — Ground-Skimming Snowshoe Ankle Sweep, 0 underground elbows!)
    case 'low_ice_sweep': {
      const cr = win(f, 6, 18, 62, 82);
      const sw = smooth(clamp((f - 26) / 12));
      const drop = smooth(clamp((f - 56) / 22));
      st.crouch = cr * 0.38;
      st.bodyDrop = cr * 5.0;
      st.pitch = cr * 0.10;
      const armW = smooth(clamp((f - 20) / 8)) * (1 - drop);
      if (armW > 0.01) {
        st.paws = [
          null,
          { x: cx + mix(12, 88, sw * (1 - drop * 0.4)), y: GROUND_Y - 22 - sin(sw * PI) * 8, ang: mix(0.55, -0.10, sw), spread: 1.18, weight: armW },
        ];
      }
      st.expression = f >= 26 && f <= 50 ? 'roar' : 'fierce';
      if (f >= 28 && f <= 48) {
        const life = clamp(1 - max(0, f - 39) / 9, 0, 1);
        st.swipeTrail = { pawIdx: 3, f0: 27, f1: 40, span: 10, life, apex: win(f, 36, 38, 40, 44), scale: 1.02, dir: 0.05 };
        st.dust.push({ x: cx + 76, y: GROUND_Y, life, size: 1.35 });
      }
      st.steam = 0.62;
      return st;
    }

    // 28: ARCTIC FRENZY FLURRY (132F — World-Locked 4-Step 4-Hit Advancing Claw Rush: "쿵! 탁! 쿵! 쾅!")
    case 'arctic_frenzy_flurry': {
      const up = smooth(clamp((f - 6) / 14)) * (1 - smooth(clamp((f - 96) / 24)));
      st.rear = clamp(up * 0.68, 0, 1);

      const scrollFn = buildBeatWorldX([
        { f0: 14, f1: 32, dist: 28, power: 1.25 },
        { f0: 32, f1: 48, dist: 30, power: 1.25 },
        { f0: 48, f1: 64, dist: 28, power: 1.25 },
        { f0: 64, f1: 86, dist: 38, power: 1.30 },
      ]);
      const cxShiftFn = (t) => (
        win(t, 16, 24, 27, 35) * 4 +
        win(t, 32, 40, 43, 51) * 7 +
        win(t, 47, 55, 58, 66) * 5 +
        win(t, 62, 70, 75, 92) * 14
      );
      const worldX = (t) => scrollFn(t) + cxShiftFn(t);
      st.scrollX = scrollFn(f);
      st.cx = cx + cxShiftFn(f);

      const f0 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 14, landF: 26, pinF: 36, bias: 6, liftH: 10 },
        { liftF: 46, landF: 58, pinF: 68, bias: 6, liftH: 11 },
        { liftF: 82, landF: 98, pinF: 112, bias: 0, liftH: 8 },
      ], -14);
      const f2 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 30, landF: 42, pinF: 52, bias: 6, liftH: 11 },
        { liftF: 62, landF: 76, pinF: 86, bias: 8, liftH: 12 },
        { liftF: 96, landF: 112, pinF: 122, bias: 0, liftH: 8 },
      ], -34);
      const frontBase0 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 6, landF: 118, pinF: 125, bias: 0, liftH: 24 },
      ], +52);
      const frontBase1 = worldLockedScheduledFoot(f, worldX, st.cx, [
        { liftF: 6, landF: 118, pinF: 125, bias: 0, liftH: 24 },
      ], +38);
      st.feet = [f0, frontBase0, f2, frontBase1];

      const imp = evaluateQuadImpact([f0, { planted: false, lift: 20, strike: false, x: st.cx }, f2, { planted: false, lift: 20, strike: false, x: st.cx }], GROUND_Y, 1.15);

      // 4 explosive alternating hits: F24 (far), F40 (near Ohtani), F55 (far), F70 (near Ohtani lunge finish!)
      const h1 = win(f, 16, 24, 27, 35);
      const h2s = win(f, 32, 40, 43, 51);
      const h3 = win(f, 47, 55, 58, 66);
      const h4 = win(f, 62, 70, 75, 92);
      st.bodyDrop = imp.hindImpact * 4.5 + sin(f * 0.35) * 1.4 * up;
      st.pitch = up * 0.08 + h4 * 0.10;
      st.echo = (h2s > 0.45 || h4 > 0.45) ? 0.64 : 0;

      const armW = clamp(st.rear / 0.24, 0, 1);
      if (armW > 0.01) {
        const spAng = mix(0.02, -1.26, st.rear) + st.pitch;
        const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 81;
        const shY = mix(GROUND_Y - 72.5, GROUND_Y - 68.0, st.rear) + sin(spAng) * 81;
        const farExt = max(h1, h3);
        const nearExt = max(h2s, h4);
        st.paws = [
          { x: shX + mix(12, 62, farExt),  y: shY + mix(36, 18, farExt),  ang: mix(0.60, -0.18, farExt),  spread: 1.15, weight: armW },
          { x: shX + mix(-14, 66, nearExt), y: shY + mix(42, 20, nearExt), ang: mix(0.82, -0.22, nearExt), spread: 1.22, weight: armW },
        ];
      }
      st.expression = f >= 18 && f <= 86 ? 'roar' : 'fierce';
      for (const d of imp.dust) st.dust.push(d);
      if (f >= 34 && f <= 47) {
        st.swipeTrail = { pawIdx: 3, f0: 33, f1: 42, span: 9, life: clamp(1 - max(0, f - 41) / 6, 0, 1), apex: win(f, 38, 40, 42, 45), scale: 1.04, dir: 0.12 };
      } else if (f >= 64 && f <= 80) {
        st.swipeTrail = { pawIdx: 3, f0: 63, f1: 72, span: 10, life: clamp(1 - max(0, f - 71) / 9, 0, 1), apex: win(f, 68, 70, 72, 76), scale: 1.20, dir: 0.08 };
        if (f >= 70 && f <= 73) st.shake = { x: (f % 2 === 0 ? -5 : 5), y: 4 };
      } else if (imp.hindImpact > 0.55) {
        st.shake = { x: 0, y: Math.round(imp.hindImpact * 2.5) };
      }
      st.steam = 0.78;
      return st;
    }

    // 29: SURROUNDED VIGILANCE (144F — Fast 0° <-> 180° snaps, frontFreeze <= 4, ZERO blank front staring!)
    case 'surrounded_vigilance': {
      // Hold fierce RIGHT (0..22), SNAP across front in 6F (22..28), hold fierce LEFT (28..88), SNAP back RIGHT in 6F (88..94), hold RIGHT (94..144)
      const snapL = smooth(clamp((f - 22) / 6));
      const snapR = smooth(clamp((f - 88) / 6));
      const yawNow = snapL * PI * (1 - snapR);
      const snapLPrev = smooth(clamp((max(0, f - 1) - 22) / 6));
      const snapRPrev = smooth(clamp((max(0, f - 1) - 88) / 6));
      const yawPrev = snapLPrev * PI * (1 - snapRPrev);

      st.headYaw = yawNow;
      st.headYawVel = (yawNow - yawPrev) * 60;
      st.crouch = 0.24 + sin(f * 0.09) * 0.05;
      st.bodyDrop = 3.8 + sin(f * 0.12) * 1.4;
      st.arch = 0.14;
      st.expression = (f >= 36 && f <= 74) || (f >= 102 && f <= 132) ? 'fierce' : 'fierce';
      st.steam = clamp(0.55 + win(f, 34, 42, 68, 80) * 0.40 + win(f, 100, 108, 128, 138) * 0.40, 0, 1);
      st.nostrilFlare = 0.85;
      return st;
    }

    // 30: HURT LIMP WALK (144F — World-Locked Asymmetric Limp)
    case 'hurt_limp_walk': {
      const n = 144;
      const dist = 56;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.24, 0.18, 1);
      st.scrollX = worldX(f);
      const cyc = f / n;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac: 0.76, restOffset: -36, liftH: 6.0, toeScale: 0.10 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.18, stanceFrac: 0.76, restOffset: +54, liftH: 6.0, toeScale: 0.10 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac: 0.76, restOffset: -54, liftH: 6.0, toeScale: 0.10 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.68, stanceFrac: 0.58, restOffset: +36, liftH: 10.5, toeScale: 0.16 });
      st.feet = [f0, f1, f2, f3];
      const dip = sin(cyc * PI * 2);
      st.bodyDrop = 4.5 + max(0, dip) * 4.5;
      st.pitch = 0.06 + max(0, dip) * 0.05;
      st.neckPitch = 0.14 + max(0, dip) * 0.06;
      st.headPitch = 0.16;
      st.expression = dip > 0.35 ? 'hurt' : 'tired';
      st.fatigue = max(fatigue, 0.75);
      st.steam = 0.72;
      st.sigh = max(0, dip) * 0.65;
      return st;
    }

    // 31: BLUBBER GUARD TANK & CLINCH SHOVE (114F — World-Locked Brace & Shove)
    case 'blubber_guard_tank': {
      const guard = win(f, 4, 18, 34, 44);
      const hit = win(f, 20, 22, 28, 38);
      const shove = smooth(clamp((f - 42) / 14)) * (1 - smooth(clamp((f - 76) / 24)));
      const cxShiftFn = (t) => (
        -smooth(clamp((t - 20) / 12)) * (1 - smooth(clamp((t - 46) / 18))) * 16 +
        smooth(clamp((t - 42) / 14)) * (1 - smooth(clamp((t - 76) / 24))) * 14
      );
      st.cx = cx + cxShiftFn(f);
      st.crouch = guard * 0.42;
      st.rear = clamp(shove * 0.66, 0, 1);
      st.feet = [
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 20, landF: 34, pinF: 36, bias: 0, liftH: 6 },
          { liftF: 44, landF: 56, pinF: 62, bias: 4, liftH: 8 },
          { liftF: 82, landF: 98, pinF: 105, bias: 0, liftH: 7 },
        ], -34),
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 22, landF: 36, pinF: 38, bias: 0, liftH: 6 },
          { liftF: 42, landF: 98, pinF: 105, bias: 0, liftH: 20 },
        ], +53),
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 24, landF: 38, pinF: 40, bias: 0, liftH: 6 },
          { liftF: 48, landF: 60, pinF: 66, bias: 4, liftH: 8 },
          { liftF: 88, landF: 104, pinF: 108, bias: 0, liftH: 7 },
        ], -50),
        worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
          { liftF: 24, landF: 38, pinF: 40, bias: 0, liftH: 6 },
          { liftF: 42, landF: 98, pinF: 105, bias: 0, liftH: 20 },
        ], +37),
      ];
      st.bodyDrop = guard * 6.5 + hit * 3.0;
      st.arch = guard * 0.28 - shove * 0.12;
      st.hitFlash = win(f, 20, 22, 24, 28);
      st.furBounce = win(f, 20, 22, 28, 42);
      const armW = clamp(st.rear / 0.25, 0, 1);
      if (armW > 0.01) {
        const spAng = mix(0.02, -1.26, st.rear) + st.pitch;
        const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 81;
        const shY = mix(GROUND_Y - 72.5, GROUND_Y - 68.0, st.rear) + sin(spAng) * 81;
        st.paws = [
          { x: shX + 54, y: shY + 24, ang: -0.10, spread: 1.2, weight: armW },
          { x: shX + 44, y: shY + 32, ang: -0.05, spread: 1.2, weight: armW },
        ];
      }
      st.expression = f >= 20 && f <= 36 ? 'hurt' : (f >= 44 && f <= 74 ? 'roar' : 'fierce');
      if (f >= 52 && f <= 72) {
        st.roarWave = { life: 1 - (f - 52) / 20, scale: 0.96 };
        st.dust.push({ x: st.cx + 38, y: GROUND_Y, life: 1 - (f - 52) / 20, size: 1.3 });
      }
      if (f >= 56 && f <= 59) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };
      st.steam = 0.68;
      return st;
    }

    // 32: COLLAPSE FALL (114F — ALL 4 Folded Legs Cleanly Visible ABOVE Ice Floor, 0 Foot Teleports!)
    case 'collapse_fall': {
      const hit = win(f, 10, 14, 22, 34);
      const stagger = smooth(clamp((f - 12) / 26));
      const drop = smooth(clamp((f - 36) / 34));
      const thud = win(f, 67, 70, 76, 88);

      st.cx = cx - stagger * 18;
      st.prone = drop;
      st.bodyDrop = hit * 4.5 + thud * 2.5;
      st.pitch = -hit * 0.14 + drop * 0.04;
      st.neckPitch = -hit * 0.22 + drop * 0.12;
      st.headPitch = -hit * 0.24 + drop * 0.16;
      st.hitFlash = win(f, 12, 14, 17, 22);
      st.furBounce = win(f, 12, 15, 24, 38);

      // Smoothly extend ALL 4 thick snowshoe legs CLEARLY VISIBLE on top of the ice floor!
      st.feet = [
        { x: mix(st.cx - 41, st.cx - 60, drop), lift: 0, toePitch: 0 },
        { x: mix(st.cx + 53, st.cx + 82, drop), lift: 0, toePitch: 0 },
        { x: mix(st.cx - 59, st.cx - 82, drop), lift: 0, toePitch: 0 },
        { x: mix(st.cx + 37, st.cx + 102, drop), lift: 0, toePitch: 0 },
      ];
      st.expression = f < 12 ? 'fierce' : (f < 72 ? 'hurt' : 'tired');
      st.fatigue = max(fatigue, drop * 0.90);
      st.steam = clamp(0.45 + drop * 0.45, 0, 1);
      st.sigh = win(f, 80, 90, 106, 114) * 0.85;
      if (f >= 68 && f <= 92) {
        const life = 1 - (f - 68) / 24;
        st.stompWave = { x: st.cx + 10, y: GROUND_Y, life, scale: 1.25 };
        st.dust.push({ x: st.cx + 36, y: GROUND_Y, life, size: 1.5 });
        st.dust.push({ x: st.cx - 28, y: GROUND_Y, life: life * 0.9, size: 1.4 });
        if (f <= 74) st.shake = { x: (f % 2 === 0 ? -5 : 5), y: 5 };
      }
      return st;
    }

    // 33: DOWN EXHAUST (168F — Prone Exhausted Breathing Loop, ALL 4 Legs Cleanly Visible!)
    case 'down_exhaust': {
      const cyc = f / 168;
      const b = asymBreath(cyc * 2);
      st.cx = cx - 18;
      st.prone = 1.0;
      st.breath = b * 1.85;
      st.bodyDrop = -b * 1.4;
      st.pitch = 0.04;
      st.arch = b * 0.14;
      st.neckPitch = 0.12 - b * 0.03;
      st.headPitch = 0.16 - b * 0.04;
      st.feet = [
        { x: st.cx - 60, lift: 0, toePitch: 0 },
        { x: st.cx + 82, lift: 0, toePitch: 0 },
        { x: st.cx - 82, lift: 0, toePitch: 0 },
        { x: st.cx + 102, lift: 0, toePitch: 0 },
      ];
      st.expression = 'tired';
      st.fatigue = 0.95;
      st.blink = max(blinkPulse(f, 38, 14), blinkPulse(f, 124, 16));
      const exU = (cyc * 2) % 1;
      const exM = exU > 0.44 ? sin(clamp((exU - 0.44) / 0.52) * PI) : 0;
      st.steam = exM * 0.96;
      st.sigh = exM * 0.92;
      return st;
    }

    // 34: POLAR RISE ROAR (138F — Smooth Prone -> Quadruped -> Bipedal Revenge Roar, 0 Teleports!)
    case 'polar_rise_roar': {
      const standUp = smooth(clamp((f - 20) / 46));
      const rearUp = smooth(clamp((f - 68) / 18)) * (1 - smooth(clamp((f - 104) / 20)));
      const roarPeak = win(f, 76, 86, 100, 112);

      st.cx = mix(cx - 18, cx, standUp);
      st.prone = 1 - standUp;
      st.rear = rearUp * 0.62;
      st.pitch = mix(0.04, 0, standUp) - roarPeak * 0.06;
      st.neckPitch = mix(0.12, 0, standUp) - roarPeak * 0.12;
      st.headPitch = mix(0.16, 0, standUp) - roarPeak * 0.14;

      // Smooth continuous foot transition from clearly splayed prone legs -> standing -> grounded combat stance!
      st.feet = [
        { x: mix(st.cx - 60, st.cx - 41, standUp), lift: 0, toePitch: 0 },
        { x: mix(st.cx + 82, st.cx + 53, standUp), lift: 0, toePitch: 0 },
        { x: mix(st.cx - 82, st.cx - 59, standUp), lift: 0, toePitch: 0 },
        { x: mix(st.cx + 102, st.cx + 37, standUp), lift: 0, toePitch: 0 },
      ];
      if (rearUp > 0.01) {
        const spAng = mix(0.025, -1.24, st.rear) + st.pitch;
        const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 77;
        const shY = mix(GROUND_Y - 77.0, GROUND_Y - 61.5, st.rear) + sin(spAng) * 77;
        st.paws = [
          { x: shX + 42, y: shY + 30 - roarPeak * 6, ang: 0.30, spread: 1.12, weight: rearUp },
          { x: shX + 26, y: shY + 38 - roarPeak * 5, ang: 0.42, spread: 1.12, weight: rearUp },
        ];
      }
      st.expression = f < 26 ? 'tired' : (f < 74 ? 'fierce' : (f < 110 ? 'roar' : 'fierce'));
      if (f >= 78 && f <= 106) {
        st.roarWave = { life: 1 - (f - 78) / 28, scale: 1.06 };
        if (f <= 88) st.shake = { x: (f % 2 === 0 ? -3 : 3), y: 2 };
      }
      if (f >= 118 && f <= 132) {
        const life = 1 - (f - 118) / 14;
        st.stompWave = { x: st.cx + 42, y: GROUND_Y, life, scale: 0.92 };
      }
      st.steam = clamp(0.50 + roarPeak * 0.48, 0, 1);
      return st;
    }

    default:
      return st;
  }
}
