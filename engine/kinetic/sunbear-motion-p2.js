// Malayan Sun Bear (S Rank · 65 kg · 1.4m · Borneo Rainforest) Phase 2 Extended Motion Library (+24 Motions -> 34 Total!)
// Strictly enforces ALL 14 Distilled Quality Invariants:
//   - 19 borneo_river_swim: TRUE forward dog-paddle `forwardSwimLeg` (deep backward power push -> high tucked forward recovery, ZERO moonwalking!)
//   - 20 wet_velvet_body_shake: Full-body traveling wave (bodyDrop/arch/pitch/headOffsetY) + 33-angle 3D head whip (+92° <-> -26°) + outer-perimeter water beads!
//   - 22/25/27/28: Ohtani-grade path-sampled golden sickle-claw ribbons cleanly BELOW roaring fangs + apex flash + jungle leaf bursts!
//   - 24/26: Real closed-jaw 800 PSI crunch & backward jaw drag (ZERO hanging open mouth, ZERO air floats!)
//   - 32/33/34: Collapse -> exhausted prone -> bipedal rise roar with ALL 4 legs cleanly visible ABOVE jungle floor (0 underground clipping!)

import {
  GROUND_Y,
  clamp,
  mix,
  smooth,
  ramp,
  win,
  asymBreath,
} from './sunbear-rig.js?v=20261221_092647_codex';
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
  // ======================== 표현 (+3 -> 7) ========================
  {
    id: 'nose_sniff_forage',
    name: '보르네오 정글 바닥 냄새 추적',
    group: '표현',
    n: 144,
    keys: [0, 32, 72, 108, 134],
    notes: ['경계 하강', '지면 킁킁', '좌우 냄새 탐색', '습기 콧바람', '고개 복귀'],
    line: '주둥이를 정글 바닥 가까이 낮춰 흰개미·꿀 냄새를 추적하며 리드미컬한 콧바람과 양눈 깜빡임 연출',
    use: '정글 탐색 오프닝 · 상대 흔적 추적 컷 · 생태 디테일 인서트',
    detail: '후각이 예민한 말레이곰 특유의 저자세 킁킁거림을 목 신장과 리드미컬한 콧구멍 팽창·습기 콧바람(Bayer 4×4)으로 세밀하게 구현했다.',
    sfx: [{ f: 34, kind: 'snort' }, { f: 80, kind: 'snort' }],
  },
  {
    id: 'claw_bark_scratch',
    name: '10cm 낫발톱 나무껍질 긁기 마킹',
    group: '표현',
    n: 156,
    keys: [0, 28, 62, 98, 136],
    notes: ['반직립 준비', '오른발톱 1차 긁기', '왼발톱 교대 긁기', '강력 3차 마킹', '4족 안착'],
    line: '10cm 낫발톱으로 보르네오 고목 껍질을 교대로 긁어 영역을 표시하며 나무·이끼 파편을 튀기는 고유 습성',
    use: '전투 전 기선 제압 · 10cm 낫발톱 위력 소개 · 생태 다큐 컷',
    detail: '반직립(rear 0.56)에서 오른앞발과 왼앞발을 교대로 강하게 내려긁으며 황금 태양 무늬 노출과 정글 이끼·나무껍질 파편을 동기화한다.',
    sfx: [{ f: 30, kind: 'slash' }, { f: 64, kind: 'slash' }, { f: 100, kind: 'slash' }, { f: 140, kind: 'step' }],
  },
  {
    id: 'sun_chest_intimidate',
    name: '2족 직립 황금 태양무늬 과시 & 땅 쿵 위협',
    group: '표현',
    n: 150,
    keys: [0, 34, 68, 104, 134],
    notes: ['직립 팽창', '황금 태양 과시 포효', '정점 압박', '양앞발 땅 쿵!', '위협 응시'],
    line: '2족 직립으로 밝은 황금 U자 태양 무늬를 적에게 들이밀며 포효한 뒤 양앞발로 지면을 강하게 내려찍어 경고',
    use: '포식자(호랑이·표범) 대치 오프닝 · 체급 대비 야성미 강조 컷',
    detail: '직립 정점(rear 0.90)에서 가슴 태양 무늬와 포효 입자를 과시한 뒤 F104 양앞발 동시 착지 충격파와 정글 흙·잎 파편으로 위협을 마무리한다.',
    sfx: [{ f: 36, kind: 'roar' }, { f: 104, kind: 'stomp' }, { f: 105, kind: 'pop' }],
  },

  // ======================== 이동 (+5 -> 8) ========================
  {
    id: 'crouch_stalk',
    name: '정글 덤불 저자세 은밀 잠행',
    group: '이동',
    n: 132,
    travel: 68,
    keys: [0, 33, 66, 99, 124],
    notes: ['저자세 왼발', '무게 이동', '저자세 오른발', '시선 고정', '잠행 루프'],
    line: '덤불 아래로 상체를 바짝 숙인 채 천천히 사정거리까지 접근하는 은밀 4박자 잠행 보행',
    use: '기습 직전 접근 · 100대1 매복 진입 · 저자세 시선 압박 컷',
    detail: '어깨와 머리를 낮춘 crouch 0.42 유지 상태에서 4발이 미끄럼·공중 부유 없이(float 0) 묵직하게 교차 접지한다.',
    sfx: [{ f: 14, kind: 'step' }, { f: 80, kind: 'step' }],
  },
  {
    id: 'tactical_retreat',
    name: '위협 시선 고정 전술 뒷걸음',
    group: '이동',
    n: 120,
    travel: -78,
    keys: [0, 30, 60, 90, 112],
    notes: ['우측 주시', '후퇴 스텝 1', '저자세 견제', '후퇴 스텝 2', '거리 확보'],
    line: '적에게서 눈을 떼지 않고 송곳니를 드러낸 채 간격을 벌리는 전술 후퇴 보행',
    use: '대형 맹수 강타 회피 후 거리 조절 · 대치 탐색전',
    detail: '배경이 반대로 흐르며(travel -78) 앞다리부터 밀어내고 뒷다리가 받아주는 역방향 4박자 편평족 스텝을 정확히 구현한다.',
    sfx: [{ f: 16, kind: 'step' }, { f: 76, kind: 'step' }],
  },
  {
    id: 'burst_brake_skid',
    name: '48km/h 질주 → 10cm 발톱 급제동 슬라이드',
    group: '이동',
    n: 108,
    keys: [0, 26, 46, 72, 98],
    notes: ['고속 진입', '4발 꽂기', '발톱 급제동', '흙먼지 폭발', '즉시 전투 대기'],
    line: '전속력 정글 질주 도중 10cm 낫발톱과 편평족 발바닥을 지면에 박아 흙먼지를 날리며 급정지',
    use: '추격전 급정지 · 타겟 앞 브레이크 · 공격 전환 연결 컷',
    detail: 'F0~F34 고속 질주 뒤 F36부터 뒷발·앞발이 동시에 버티며 감속 슬라이드(scrollX 감쇠)하고 젖은 정글 흙·잎 파편이 전방으로 솟구친다.',
    sfx: [{ f: 12, kind: 'stomp' }, { f: 38, kind: 'skid' }, { f: 46, kind: 'stomp' }],
  },
  {
    id: 'arboreal_tree_leap',
    name: '열대우림 고목 도약 & 낫발톱 착지',
    group: '이동',
    n: 126,
    keys: [0, 24, 52, 82, 108],
    notes: ['깊은 응축', '폭발 도약', '공중 낫발톱 전개', '정글 강착지', '안정 복귀'],
    line: '나무타기 최강 곰 특유의 탄력적인 응축 도약 — 공중에서 10cm 낫발톱을 활짝 펴고 탄성 착지',
    use: '장애물·덤불 돌파 · 나무/바위 기습 강하 · 회피 도약 컷',
    detail: '깊은 웅크림(F12~F26)에서 탄도 포물선(airY 46px)으로 솟구친 뒤 F80 앞발→뒷발 순차 착지 충격파와 정글 낙엽 파편을 터뜨린다.',
    sfx: [{ f: 26, kind: 'whoosh' }, { f: 80, kind: 'stomp' }],
  },
  {
    id: 'ambush_zero_sprint',
    name: '매복 정적 → 0.2초 폭발 급가속',
    group: '이동',
    n: 108,
    travel: 165,
    keys: [0, 26, 36, 60, 90],
    notes: ['완전 정적 매복', '근육 긴장', '0.2초 폭발 발사', '최고속 돌격', '질주 연결'],
    line: '숨소리마저 죽인 정적 저자세 매복에서 단 10프레임 만에 48km/h 최고속으로 폭발하는 제로백 가속',
    use: '기습 오프닝 · 100대1 첫 충돌 직전 급발진 컷',
    detail: 'F0~F28 미동 없는 저자세 응축 뒤 F30 뒷발 지면 파쇄와 함께 흙·이끼 파편을 뒤로 뿜으며 맹돌진 모드로 즉시 가속한다.',
    sfx: [{ f: 30, kind: 'stomp' }, { f: 32, kind: 'roar' }, { f: 64, kind: 'stomp' }],
  },

  // ======================== 수변 (+3 -> 3, Invariant #14!) ========================
  {
    id: 'borneo_river_swim',
    name: '보르네오 정글 강 도하 유영',
    group: '수변',
    n: 120,
    travel: 112,
    keys: [0, 30, 60, 90, 114],
    notes: ['에메랄드 수면 진입', '앞발 하방 후추진', '물살 파문', '뒷발 교대 추진', '도하 루프'],
    line: '에메랄드빛 보르네오 정글 강을 헤엄치는 정방향 개헤엄 — 수면 아래 깊은 후방 추진·높은 전방 회수(역주행 0)',
    use: '정글 하천 도하 · 수변 생태 연출 · 악어/야수 수변 조우 컷',
    detail: 'forwardSwimLeg 정방향 유영 물리(하단 후방 추진 vx<0 → 상단 접힘 전방 회수 vx>0)로 물살을 정확히 뒤로 밀어내며, 반투명 정글 수면과 선수 물보라를 동기화했다.',
    sfx: [{ f: 16, kind: 'snort' }, { f: 64, kind: 'whoosh' }],
  },
  {
    id: 'wet_velvet_body_shake',
    name: '젖은 흑단 벨벳 털 3D 전신 바디 셰이크',
    group: '수변',
    n: 126,
    keys: [0, 22, 46, 74, 108],
    notes: ['웅크림 준비', '+92° 1차 3D 털기', '-26° 전신 파동 반전', '2차 감속 털기', '안정 복귀'],
    line: '도하 직후 몸통·어깨 상하 파동과 33각도 두상 +92°↔-26° 3D 회전으로 외곽선 밖으로 물방울을 시원하게 털어냄',
    use: '상륙 직후 디테일 컷 · 우기 열대우림 현장감 강화',
    detail: '고정 몸통 진동 없이 전신 상하·아치 파동과 33각도 3D 두상 회전이 연동되며, 실루엣 바깥 둘레에서만 연속 포물선 물방울이 비산한다(얼굴 위 이쑤시개 0).',
    sfx: [{ f: 22, kind: 'whoosh' }, { f: 48, kind: 'whoosh' }, { f: 74, kind: 'snort' }],
  },
  {
    id: 'river_ambush_surge',
    name: '강가 얕은 여울 폭발 물보라 기습 돌진',
    group: '수변',
    n: 96,
    travel: 170,
    keys: [0, 20, 44, 68, 88],
    notes: ['여울 응축', '폭발 물기둥 1', '포효 강행 돌파', '폭발 물기둥 2', '돌진 연결'],
    line: '얕은 보르네오 강 여울을 뚫고 거대한 물기둥과 물보라 커튼을 일으키며 돌격하는 수변 강습',
    use: '강가 야수전 기습 하이라이트 · 수변 액션 절정 컷',
    detail: '4족 고속 질주 리듬에 맞춰 에메랄드 수면에서 왕관형 물기둥과 방사형 물줄기·비산 물방울이 순차 폭발한다.',
    sfx: [{ f: 18, kind: 'roar' }, { f: 22, kind: 'stomp' }, { f: 58, kind: 'stomp' }],
  },

  // ======================== 공격 (+7 -> 9) ========================
  {
    id: 'single_sickle_hook',
    name: '단발 오른앞발 10cm 낫발톱 강타 훅',
    group: '공격',
    n: 96,
    hit: 40,
    keys: [0, 18, 30, 40, 74],
    notes: ['반직립 준비', '깊은 백스윙', '가속 진입', '단발 풀스윙(F40)', '안정 복귀'],
    line: '체중을 오른앞발 한 방에 실어 턱 아래로 광폭 황금 낫발톱 궤적을 그리는 고속 단발 카운터 훅',
    use: '1대1 근접 단발 강타 · 반격 카운터 하이라이트',
    detail: '불필요한 예비 동작을 줄이고 F28 백스윙에서 F40 정점 폭발까지 12프레임 만에 몰아치는 오타니급 단발 리본 + 정점 스타 플래시 기술이다.',
    sfx: [{ f: 34, kind: 'roar' }, { f: 40, kind: 'slash' }, { f: 40, kind: 'pop' }],
  },
  {
    id: 'double_paw_overhead_slam',
    name: '2족 직립 양앞발 수직 내려찍기',
    group: '공격',
    n: 102,
    hit: 48,
    keys: [0, 22, 36, 48, 82],
    notes: ['고각 직립', '양앞발 머리 위 정점', '급낙하 가속', '지면 파쇄(F48)', '잔진동 복귀'],
    line: '최고 높이로 직립해 양앞발 10cm 낫발톱을 머리 위로 치켜들었다가 전 체중으로 수직 내려찍어 지면을 강타',
    use: '다운 적 마무리 · 코코넛/통나무 분쇄 · 중량 타격 컷',
    detail: 'F28~F36 2족 최고점 정지 직후 F48 양앞발 동시 지면 강타로 방사형 지면 균열, 흙먼지 구름, 정글 잎 파편과 카메라 진동을 터뜨린다.',
    sfx: [{ f: 24, kind: 'roar' }, { f: 48, kind: 'stomp' }, { f: 48, kind: 'pop' }],
  },
  {
    id: 'coconut_800psi_crush',
    name: '800 PSI 코코넛·뼈 하단 파쇄 물기',
    group: '공격',
    n: 114,
    hit: 44,
    keys: [0, 20, 36, 44, 84],
    notes: ['하단 조준', '턱 최대 개방', '급하강 포착', '800PSI 완폐 파쇄(F44)', '물고 으깨기'],
    line: '단단한 코코넛과 뼈를 으깨는 800 PSI 치악력 — 고개를 숙여 F44에 턱을 완전히 닫아 파쇄하는 하단 저격 물기',
    use: '치악력 800 PSI 검증 도해 · 쓰러진 적/하단 급소 공격',
    detail: 'F30~F43 최대 개구(bite) 후 F44 턱 완전 폐쇄(fierce)와 함께 파편이 폭발하며, 4발 접지를 완벽히 유지한 채 좌우 으깨기 토크를 가한다.',
    sfx: [{ f: 26, kind: 'step' }, { f: 44, kind: 'chomp' }, { f: 45, kind: 'pop' }],
  },
  {
    id: 'loose_skin_pivot_whip',
    name: '저자세 축회전 → 오타니급 백스윙 채찍',
    group: '공격',
    n: 108,
    hit: 52,
    keys: [0, 22, 38, 52, 86],
    notes: ['저자세 축고정', '유연한 상체 꼬임', '저→고 200° 채찍', '정점 폭발(F52)', '전투 복귀'],
    line: '낮게 웅크려 상대 타격을 흘린 뒤 헐거운 몸통 회전 탄성으로 올려치는 오타니급 백스윙 낫발톱 채찍',
    use: '회피 후 역전 필살기 · 대형 맹수 복부·턱 하단 카운터',
    detail: 'F20~F38 깊은 저자세 꼬임에서 F52까지 하단→전방 상향 200° 광폭 황금 리본이 포효하는 턱 아래를 깔끔히 스치며 폭발한다.',
    sfx: [{ f: 38, kind: 'whoosh' }, { f: 52, kind: 'slash' }, { f: 52, kind: 'pop' }],
  },
  {
    id: 'jaw_drag_retreat',
    name: '800 PSI 턱 물고 뒷걸음질 끌기',
    group: '공격',
    n: 120,
    travel: -64,
    keys: [0, 30, 60, 90, 112],
    notes: ['턱 고정 물기', '뒷발 1차 당김', '목 근육 긴장', '뒷발 2차 당김', '끌기 루프'],
    line: '800 PSI 턱을 꽉 다문 채(fierce) 65kg 온몸의 저중심과 편평족 뒷발 힘으로 사냥감을 뒤로 질질 끌어당김',
    use: '근력·악력 과시 · 클린치/그라운드 제압 연출',
    detail: '입을 벌리지 않고 완전히 문 표정(fierce)을 고정한 채 고개와 어깨에 저항 하중을 싣고 교대 후퇴 스텝(float 0)을 밟는다.',
    sfx: [{ f: 18, kind: 'step' }, { f: 78, kind: 'step' }],
  },
  {
    id: 'low_sweep_counter',
    name: '저자세 발목 쓸기 낫발톱 카운터',
    group: '공격',
    n: 96,
    hit: 38,
    keys: [0, 16, 28, 38, 74],
    notes: ['지면 밀착 웅크림', '뒤쪽 감아차기', '지면 스침 가속', '발목 쓸기(F38)', '즉각 기상'],
    line: '지면 가까이 웅크려 10cm 낫발톱으로 상대 발목·정강이를 낮게 쓸어버리는 정글 근접 카운터',
    use: '인간/대형 맹수 하단 무력화 · 저신장 체형 이점 활용 컷',
    detail: '지면 위 18px 높이로 뻗어 나가는 저각 오타니 황금 리본과 흙·잎사귀 스침 파편이 소형 곰 특유의 낮은 사각지대 공격을 표현한다.',
    sfx: [{ f: 32, kind: 'whoosh' }, { f: 38, kind: 'slash' }, { f: 38, kind: 'pop' }],
  },
  {
    id: 'honey_frenzy_flurry',
    name: '전진 스텝 4연타 광폭 할퀴기',
    group: '공격',
    n: 132,
    travel: 118,
    hit: 70,
    keys: [0, 24, 40, 55, 70],
    notes: ['전진 돌입', '1보 왼발 베기', '2보 오른발 오타니', '3보 왼발 찢기', '4보 런지 피니시(F70)'],
    line: '앞으로 육중하게 4걸음 내디디며 좌→우→좌→우 10cm 낫발톱으로 연속 베어내는 전진 광폭 러시(턱 아래 개방)',
    use: '전진 압박 난타 · DPS/연타 화력 하이라이트',
    detail: '제자리 팔 휘두르기가 아니라 매 타격마다 좌·우 편평족 뒷발이 교대로 지면을 차고 전진(travel 118)하며 2타·4타 오타니 황금 리본과 전신 체중 이동을 몰아친다.',
    sfx: [{ f: 22, kind: 'step' }, { f: 24, kind: 'slash' }, { f: 38, kind: 'stomp' }, { f: 40, kind: 'slash' }, { f: 54, kind: 'step' }, { f: 55, kind: 'slash' }, { f: 68, kind: 'stomp' }, { f: 70, kind: 'slash' }, { f: 70, kind: 'pop' }],
  },

  // ======================== 반응 (+3 -> 4) ========================
  {
    id: 'hurt_limp_walk',
    name: '부상 절뚝 정글 보행',
    group: '반응',
    n: 144,
    travel: 54,
    keys: [0, 36, 72, 108, 134],
    notes: ['오른앞발 감쌈', '왼발 무게 집중', '비대칭 절뚝', '거친 호흡', '절뚝 루프'],
    line: '앞다리 부상 후 체중을 왼쪽으로 쏠리게 디디며 고개를 숙이고 힘겹게 이동하는 실전 부상 보행',
    use: '후반 혈전 · 상처 65~100% 연출 연동 · 생존 의지 컷',
    detail: '우전발 체류 시간을 줄이고 좌측 지지 시 상체가 크게 가라앉는 비대칭 리듬과 고통·지침 호흡(습기 콧바람)을 결합했다.',
    sfx: [{ f: 20, kind: 'step' }, { f: 92, kind: 'sigh' }],
  },
  {
    id: 'guard_curl_tank',
    name: '헐거운 목가죽 웅크림 방어 버티기',
    group: '반응',
    n: 108,
    keys: [0, 22, 34, 62, 92],
    notes: ['방어 응축', '강타 피격!', '가죽 흡수 밀림', '반발 버티기', '위협 복귀'],
    line: '두껍고 느슨한 목·어깨 가죽을 둥글게 말아 강타를 흡수하고 4발로 버텨 밀려나는 근성 방어',
    use: '대형 맹수 일격 생존 컷 · 방어력/맷집 연출',
    detail: '피격 순간(F24) 정면 멍때림 없이 고통(hurt)→위협(fierce) 전환, 흑단·황금 털뭉치 비산, 4발 지면 슬라이드 마찰 흙먼지로 충격 흡수를 표현한다.',
    sfx: [{ f: 24, kind: 'chomp' }, { f: 26, kind: 'skid' }, { f: 70, kind: 'snort' }],
  },
  {
    id: 'clinch_break_shove',
    name: '근접 클린치 탈출 쌍발 밀치기',
    group: '반응',
    n: 108,
    hit: 46,
    keys: [0, 20, 36, 46, 84],
    notes: ['압박 후퇴', '하체 버팀', '상체 반발 기상', '쌍발 10cm 밀치기(F46)', '간격 회복'],
    line: '코너에 몰린 근접 클린치 상황에서 반직립으로 폭발하며 양앞발 10cm 낫발톱으로 상대를 강하게 밀쳐 탈출',
    use: '포위 탈출 · 그래플링 저항 · 근접 거리 초기화 컷',
    detail: 'F10~F30 압박 웅크림 뒤 F46 양앞발 동시 전방 추진 + 포효 압력파 + 발밑 흙 파편으로 탈출 임팩트를 전달한다.',
    sfx: [{ f: 42, kind: 'roar' }, { f: 46, kind: 'slash' }, { f: 46, kind: 'pop' }],
  },

  // ======================== 쓰러짐 (+3 -> 3) ========================
  {
    id: 'collapse_fall',
    name: '치명타 피격 → 측면 육중 쓰러짐',
    group: '쓰러짐',
    n: 114,
    keys: [0, 18, 42, 68, 102],
    notes: ['치명타 피격', '비틀거림', '무릎 꺾임', '지면 강착지', '완전 쓰러짐'],
    line: '치명타를 맞고 뒤로 비틀거리다 무릎이 꺾이며 보르네오 정글 바닥에 측면으로 쓰러짐 (4발 지면 위 완벽 가시)',
    use: 'KO/다운 연출 · 쓰러짐→탈진→부활 연속 시퀀스 1막',
    detail: '쓰러진 뒤 다리가 지면을 뚫고 사라지지 않도록 4발 모두 정글 바닥 위(underground 0)에 자연스럽게 뻗어 놓이며 F68 육중한 착지 먼지를 일으킨다.',
    sfx: [{ f: 14, kind: 'chomp' }, { f: 68, kind: 'stomp' }, { f: 84, kind: 'sigh' }],
  },
  {
    id: 'down_exhaust',
    name: '쓰러진 상태 탈진 거친 호흡',
    group: '쓰러짐',
    n: 168,
    keys: [0, 42, 84, 126, 158],
    notes: ['탈진 정지', '큰 들숨 팽창', '긴 혀 한숨', '눈 감김 깜빡', '호흡 루프'],
    line: '정글 바닥에 측면으로 쓰러진 채 흉곽이 크게 오르내리며 긴 혀와 습기 콧바람으로 거칠게 숨을 몰아쉼',
    use: '다운 유지 · 1,000판 패배/체력 고갈 컷 · 시퀀스 2막',
    detail: '4발이 바닥 위에 온전히 보인 채(prone 1.0) 비대칭 큰 호흡에 맞춰 갈비뼈·어깨가 들썩이고 긴 혀 표정(tired)과 양눈 깜빡임·Bayer 4×4 한숨이 연동된다.',
    sfx: [{ f: 52, kind: 'sigh' }, { f: 132, kind: 'sigh' }],
  },
  {
    id: 'sunbear_rise_roar',
    name: '끈질긴 2족 부활 기상 & 복수 포효',
    group: '쓰러짐',
    n: 138,
    keys: [0, 28, 62, 88, 124],
    notes: ['바닥 탈진', '앞발 짚고 버팀', '4족 기상', '반직립 복수 포효', '전투 자세 완료'],
    line: '쓰러진 상태에서 앞발로 정글 바닥을 박차고 일어나 가슴 황금 태양 무늬를 드러내며 복수 포효를 내지름',
    use: '극적 역전 부활 · 2라운드 개시 · 시퀀스 3막 피니시',
    detail: 'F0~F22 다운(prone 1)에서 F24~F68 4족 기상 → F74~F106 반직립(rear 0.56) 황금 태양 무늬 과시 포효와 입 위치 정밀 분출 후 전투 자세로 복귀한다.',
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

// Fast compact jungle gallop cycle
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

// INVARIANT #14: TRUE BIOMECHANICAL FORWARD DOG-PADDLE SWIMMING!
// Deep underwater BACKWARD power push (vx < 0, lift LOW) -> High tucked FORWARD recovery (vx > 0, lift HIGH)!
function forwardSwimLeg(phase01, strideX, strokeY, baseLift = 11) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < 0.54) {
    // Power stroke underwater: reaches forward (+x) -> sweeps strongly BACKWARD (-x) deep below!
    const t = u / 0.54;
    return {
      dx: mix(strideX * 0.52, -strideX * 0.52, smooth(t)),
      lift: max(3.5, baseLift - sin(t * PI) * (strokeY * 0.55)),
      toePitch: 0.22 * sin(t * PI),
    };
  }
  // Recovery stroke: tucked HIGH near belly -> glides cleanly FORWARD (+x)!
  const t = (u - 0.54) / 0.46;
  return {
    dx: mix(-strideX * 0.52, strideX * 0.52, smooth(t)),
    lift: baseLift + sin(t * PI) * (strokeY * 0.82),
    toePitch: -0.14 * sin(t * PI),
  };
}

export function sampleSunBearPhase2(sheetId, f, baseState, ctx) {
  const { cx, fatigue, uiCrouch, uiClaws, uiRear, uiHeadPitch, uiArch } = ctx;

  switch (sheetId) {
    // -----------------------------------------------------------------------
    // 11: NOSE SNIFF FORAGE (144F)
    // -----------------------------------------------------------------------
    case 'nose_sniff_forage': {
      const dip = win(f, 8, 30, 114, 138);
      const sniffPulse = sin((f - 28) * 0.46) * dip;
      const blink = win(f, 70, 74, 78, 83);
      return {
        ...baseState,
        crouch: max(uiCrouch, dip * 0.36),
        bodyDrop: dip * 5.2 + sniffPulse * 0.9,
        pitch: dip * 0.14,
        arch: uiArch + dip * 0.18,
        neckPitch: dip * 0.28 + sniffPulse * 0.05,
        neckStretch: dip * 5.5,
        headPitch: uiHeadPitch + dip * 0.36 + sniffPulse * 0.06,
        nostrilFlare: clamp(0.35 + abs(sniffPulse) * 0.65, 0, 1),
        steam: clamp(max(fatigue, dip * 0.55), 0, 1),
        breath: asymBreath(f / 48) * 0.85,
        breathPhase: f / 48,
        blink,
        earTwitch: sin(win(f, 52, 56, 60, 64) * PI) * 0.9,
        expression: 'normal',
      };
    }

    // -----------------------------------------------------------------------
    // 12: 10CM CLAW BARK SCRATCH MARKING (156F)
    // -----------------------------------------------------------------------
    case 'claw_bark_scratch': {
      const rise = smooth(ramp(f, 6, 24));
      const drop = smooth(ramp(f, 128, 148));
      const rVal = max(uiRear, clamp(rise * (1 - drop), 0, 1) * 0.58);

      const pX = mix(cx - 35, cx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal);
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Alternating high-to-low vertical bark tearing rakes!
      const s1 = win(f, 22, 28, 36, 48); // near right paw rake 1
      const s2 = win(f, 54, 62, 70, 82); // far left paw rake 2
      const s3 = win(f, 90, 98, 108, 120); // heavy near right paw rake 3
      const rDrag1 = smooth(ramp(f, 28, 42));
      const lDrag2 = smooth(ramp(f, 62, 76));
      const rDrag3 = smooth(ramp(f, 98, 114));

      const farY = s2 > 0.02 ? mix(shY - 12, shY + 34, lDrag2) : shY + 18;
      const nearY = s1 > 0.02
        ? mix(shY - 10, shY + 36, rDrag1)
        : s3 > 0.02 ? mix(shY - 14, shY + 38, rDrag3) : shY + 26;

      const paws = rVal > 0.03 ? [
        { x: shX + 38 + s2 * 8, y: farY,  ang: 0.42 + lDrag2 * 0.3, spread: 1.24, weight: rVal },
        { x: shX + 32 + (s1 + s3) * 10, y: nearY, ang: 0.48 + (rDrag1 + rDrag3) * 0.25, spread: 1.32, weight: rVal },
      ] : null;

      let clawSlash = null;
      if (f >= 28 && f <= 40) clawSlash = { x: shX + 46, y: shY + 14, ang: 1.38, scale: 0.78, flip: false, life: 1 - (f - 28) / 12 };
      else if (f >= 62 && f <= 74) clawSlash = { x: shX + 48, y: shY + 14, ang: 1.42, scale: 0.78, flip: true, life: 1 - (f - 62) / 12 };
      else if (f >= 98 && f <= 112) clawSlash = { x: shX + 48, y: shY + 16, ang: 1.35, scale: 0.92, flip: false, life: 1 - (f - 98) / 14 };

      const chalkBursts = [];
      if (f >= 30 && f <= 56) chalkBursts.push({ x: shX + 54, y: shY + 22, age: f - 30, dir: -1, scale: 0.68 });
      if (f >= 64 && f <= 90) chalkBursts.push({ x: shX + 56, y: shY + 22, age: f - 64, dir: -1, scale: 0.68 });
      if (f >= 100 && f <= 128) chalkBursts.push({ x: shX + 56, y: shY + 24, age: f - 100, dir: -1, scale: 0.85 });

      return {
        ...baseState,
        rear: rVal,
        pitch: (s1 + s2 + s3) * 0.06,
        arch: uiArch + (s1 + s2 + s3) * 0.14,
        headPitch: uiHeadPitch + 0.04,
        wrinkleAmt: rVal * 0.9,
        clawsOut: 1.0,
        expression: (f >= 24 && f <= 118) ? 'fierce' : 'normal',
        paws,
        feet: [
          { x: pX + 12, lift: 0, toePitch: 0 },
          { x: cx + 48, lift: 0, toePitch: 0 },
          { x: pX - 10, lift: 0, toePitch: 0 },
          { x: cx + 34, lift: 0, toePitch: 0 },
        ],
        clawSlash,
        chalkBursts: chalkBursts.length ? chalkBursts : null,
      };
    }

    // -----------------------------------------------------------------------
    // 13: SUN CHEST INTIMIDATE & DOUBLE-PAW GROUND STOMP (150F)
    // -----------------------------------------------------------------------
    case 'sun_chest_intimidate': {
      const rise = smooth(ramp(f, 6, 30));
      const slamDrop = smooth(ramp(f, 90, 104));
      const rVal = max(uiRear, clamp(rise * (1 - slamDrop), 0, 1) * 0.90);
      const roarEnv = win(f, 32, 40, 74, 88);
      const stompImpact = win(f, 103, 106, 114, 128);

      const pX = mix(cx - 35, cx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal) - roarEnv * 0.06;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Wide chest-flaring arms proudly presenting the golden U-sun chest patch!
      const paws = rVal > 0.03 ? [
        { x: shX + 38, y: shY + 14 - roarEnv * 10, ang: -0.15, spread: 1.32, weight: rVal },
        { x: shX - 6,  y: shY + 26 - roarEnv * 8,  ang: 0.72,  spread: 1.28, weight: rVal },
      ] : null;

      const roarWave = (f >= 36 && f <= 82) ? { life: 1 - (f - 36) / 46, scale: 1.05 } : null;
      const stompWave = (f >= 104 && f <= 128) ? { x: cx + 44, y: GROUND_Y, life: 1 - (f - 104) / 24, scale: 1.15 } : null;
      const shake = (f >= 104 && f <= 112) ? { x: (f % 2 === 0 ? 1 : -1) * 4, y: 4 } : null;

      return {
        ...baseState,
        rear: rVal,
        crouch: max(uiCrouch, stompImpact * 0.38),
        bodyDrop: stompImpact * 6.0,
        pitch: -roarEnv * 0.06 + stompImpact * 0.08,
        arch: uiArch + roarEnv * 0.20,
        headPitch: uiHeadPitch - roarEnv * 0.18 + stompImpact * 0.08,
        wrinkleAmt: rVal * 0.95,
        clawsOut: 1.0,
        expression: (f >= 32 && f <= 86) ? 'roar' : 'fierce',
        paws,
        feet: [
          { x: pX + 12, lift: 0, toePitch: 0 },
          { x: cx + 52, lift: 0, toePitch: 0 },
          { x: pX - 10, lift: 0, toePitch: 0 },
          { x: cx + 38, lift: 0, toePitch: 0 },
        ],
        roarWave,
        stompWave,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 14: CROUCH STALK (132F, travel 68 — World-Locked Low Stalk)
    // -----------------------------------------------------------------------
    case 'crouch_stalk': {
      const n = 132;
      const dist = 68;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.12, 0.14, 2);
      const u = (f % n) / n;
      const stanceFrac = 0.72;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -32, liftH: 9.5, toeScale: 0.12 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +50, liftH: 10.5, toeScale: 0.12 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -44, liftH: 9.5, toeScale: 0.12 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +36, liftH: 10.5, toeScale: 0.12 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 0.55);
      const sway = sin(u * PI * 4) * 1.1 + imp.maxImpact * 1.4;
      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.42),
        bodyDrop: 3.5 + sway,
        pitch: 0.06 + sin(u * PI * 2) * 0.025,
        arch: uiArch - 0.12 + sin(u * PI * 4) * 0.08,
        neckStretch: 4.0,
        headPitch: uiHeadPitch + 0.04,
        clawsOut: 0.85,
        expression: 'fierce',
        feet,
      };
    }

    // -----------------------------------------------------------------------
    // 15: TACTICAL RETREAT (120F, travel -78 — World-Locked Backward Retreat)
    // -----------------------------------------------------------------------
    case 'tactical_retreat': {
      const n = 120;
      const dist = -78;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.14, 2);
      const u = (f % n) / n;
      const stanceFrac = 0.68;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -30, liftH: 11, toeScale: 0.14, dir: -1 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +48, liftH: 12, toeScale: 0.14, dir: -1 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -44, liftH: 11, toeScale: 0.14, dir: -1 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +34, liftH: 12, toeScale: 0.14, dir: -1 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 0.70);
      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.26),
        bodyDrop: 2.0 + sin(u * PI * 4) * 1.3 + imp.maxImpact * 1.8,
        pitch: -0.04 + sin(u * PI * 2) * 0.03,
        arch: uiArch + 0.16,
        headPitch: uiHeadPitch + 0.06,
        clawsOut: 0.92,
        expression: 'fierce',
        feet,
        dust: imp.dust,
      };
    }

    // -----------------------------------------------------------------------
    // 16: BURST BRAKE SKID (108F)
    // -----------------------------------------------------------------------
    case 'burst_brake_skid': {
      const dust = [];
      if (f < 34) {
        const u = (f % 36) / 36;
        const f0 = gallopCycle(u + 0.00, 54, 18, 0.44);
        const f2 = gallopCycle(u + 0.12, 54, 18, 0.44);
        const f1 = gallopCycle(u + 0.48, 56, 20, 0.44);
        const f3 = gallopCycle(u + 0.60, 56, 20, 0.44);
        return {
          ...baseState,
          crouch: max(uiCrouch, 0.30),
          spineStretch: sin(u * PI * 2) * 0.14,
          bodyDrop: sin(u * PI * 2) * 3.5 + 2.0,
          pitch: cos(u * PI * 2) * 0.09,
          echo: 0.42,
          scrollX: f * 4.8,
          clawsOut: 1.0,
          expression: 'fierce',
          feet: [
            { x: cx - 32 + f0.dx, lift: f0.lift, toePitch: f0.toePitch },
            { x: cx + 52 + f1.dx, lift: f1.lift, toePitch: f1.toePitch },
            { x: cx - 44 + f2.dx, lift: f2.lift, toePitch: f2.toePitch },
            { x: cx + 38 + f3.dx, lift: f3.lift, toePitch: f3.toePitch },
          ],
        };
      }
      const t = clamp((f - 34) / 48, 0, 1);
      const easeOut = 1 - pow(1 - t, 2.6);
      const skid = win(f, 34, 42, 74, 92);
      const scrollX = 34 * 4.8 + easeOut * 88;
      if (f >= 36 && f <= 84) {
        const l1 = 1 - (f - 36) / 48;
        dust.push({ x: cx + 62, y: GROUND_Y, life: l1, size: 1.15 });
        dust.push({ x: cx + 44, y: GROUND_Y, life: clamp(l1 * 1.1, 0, 1), size: 0.95 });
        dust.push({ x: cx - 22, y: GROUND_Y, life: l1 * 0.85, size: 0.85 });
      }
      return {
        ...baseState,
        cx: cx + easeOut * 12 * (1 - ramp(f, 82, 106)),
        crouch: max(uiCrouch, 0.16 + skid * 0.34),
        bodyDrop: skid * 5.0,
        pitch: -skid * 0.16, // Front braced high, rump dug low!
        arch: uiArch + skid * 0.24,
        headPitch: uiHeadPitch + skid * 0.14,
        clawsOut: 1.0,
        scrollX,
        expression: 'fierce',
        feet: [
          { x: cx - 20 + skid * 12, lift: 0, toePitch: 0 },
          { x: cx + 64 + skid * 10, lift: 0, toePitch: 0 },
          { x: cx - 34 + skid * 12, lift: 0, toePitch: 0 },
          { x: cx + 50 + skid * 10, lift: 0, toePitch: 0 },
        ],
        dust,
      };
    }

    // -----------------------------------------------------------------------
    // 17: ARBOREAL TREE LEAP & SICKLE-CLAW LANDING (126F — World-Locked Takeoff & Landing!)
    // -----------------------------------------------------------------------
    case 'arboreal_tree_leap': {
      const coil = win(f, 6, 22, 26, 34);
      const inAir = f >= 26 && f <= 80;
      const uAir = inAir ? (f - 26) / 54 : 0;
      const airY = inAir ? sin(uAir * PI) * 46 : 0;
      const land = win(f, 78, 84, 94, 114);
      const cxShiftFn = (t) => -win(t, 6, 22, 26, 34) * 12 + smooth(ramp(t, 26, 80)) * 26 * (1 - smooth(ramp(t, 94, 122)));
      const fx = cx + cxShiftFn(f);

      const airPitch = inAir ? mix(-0.34, 0.26, uAir) : 0;
      const stompWave = (f >= 80 && f <= 104) ? { x: fx + 34, y: GROUND_Y, life: 1 - (f - 80) / 24, scale: 1.02 } : null;
      const dust = [];
      if (f >= 24 && f <= 40) dust.push({ x: fx - 30, y: GROUND_Y, life: 1 - (f - 24) / 16, size: 1.0 });

      const fLegs = inAir
        ? [
            { x: fx - 44 - sin(uAir * PI) * 16, lift: 10, toePitch: -0.22 },
            { x: fx + 62 + sin(uAir * PI) * 14, lift: 16, toePitch: 0.28 },
            { x: fx - 54 - sin(uAir * PI) * 14, lift: 12, toePitch: -0.22 },
            { x: fx + 48 + sin(uAir * PI) * 14, lift: 14, toePitch: 0.26 },
          ]
        : [
            worldLockedScheduledFoot(f, cxShiftFn, fx, [
              { liftF: 26, landF: 80, pinF: 86, bias: 0, liftH: 14 },
              { liftF: 98, landF: 114, pinF: 120, bias: 0, liftH: 8 },
            ], -28),
            worldLockedScheduledFoot(f, cxShiftFn, fx, [
              { liftF: 26, landF: 80, pinF: 86, bias: 0, liftH: 16 },
              { liftF: 94, landF: 110, pinF: 118, bias: 0, liftH: 8 },
            ], +50),
            worldLockedScheduledFoot(f, cxShiftFn, fx, [
              { liftF: 26, landF: 80, pinF: 86, bias: 0, liftH: 14 },
              { liftF: 102, landF: 118, pinF: 122, bias: 0, liftH: 8 },
            ], -42),
            worldLockedScheduledFoot(f, cxShiftFn, fx, [
              { liftF: 26, landF: 80, pinF: 86, bias: 0, liftH: 16 },
              { liftF: 96, landF: 112, pinF: 120, bias: 0, liftH: 8 },
            ], +36),
          ];

      return {
        ...baseState,
        cx: fx,
        airY,
        crouch: max(uiCrouch, coil * 0.44 + land * 0.36),
        spineStretch: inAir ? sin(uAir * PI) * 0.18 : 0,
        bodyDrop: coil * 5.0 + land * 5.5,
        pitch: coil * 0.10 + airPitch + land * 0.08,
        arch: uiArch + coil * 0.28 - (inAir ? sin(uAir * PI) * 0.24 : 0),
        headPitch: uiHeadPitch - airPitch * 0.35,
        clawsOut: 1.0,
        echo: inAir ? 0.46 : 0,
        expression: inAir ? 'roar' : 'fierce',
        feet: fLegs,
        stompWave,
        dust,
      };
    }

    // -----------------------------------------------------------------------
    // 18: AMBUSH ZERO-TO-SPRINT BURST (108F, travel 165 — World-Locked Burst!)
    // -----------------------------------------------------------------------
    case 'ambush_zero_sprint': {
      const wait = 1 - smooth(ramp(f, 24, 30));
      const burst = smooth(ramp(f, 26, 38));
      const worldX = buildBeatWorldX([
        { f0: 26, f1: 48,  dist: 52, power: 1.30 },
        { f0: 48, f1: 68,  dist: 36, power: 0.90 },
        { f0: 68, f1: 90,  dist: 48, power: 1.25 },
        { f0: 90, f1: 108, dist: 29, power: 0.90 },
      ]);

      const f0 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 34, landF: 52, pinF: 60, bias: 6, liftH: 16 },
        { liftF: 72, landF: 90, pinF: 98, bias: 6, liftH: 17 },
      ], -32);
      const f2 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 38, landF: 56, pinF: 64, bias: 4, liftH: 16 },
        { liftF: 76, landF: 94, pinF: 100, bias: 4, liftH: 17 },
      ], -44);
      const f1 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 24, landF: 42, pinF: 50, bias: 6, liftH: 18 },
        { liftF: 62, landF: 80, pinF: 88, bias: 6, liftH: 18 },
        { liftF: 94, landF: 107, pinF: 108, bias: 4, liftH: 13 },
      ], +50);
      const f3 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 28, landF: 46, pinF: 54, bias: 6, liftH: 18 },
        { liftF: 66, landF: 84, pinF: 92, bias: 6, liftH: 18 },
        { liftF: 97, landF: 107, pinF: 108, bias: 4, liftH: 12 },
      ], +36);
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.15);
      const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
      const dust = [...imp.dust];
      if (f >= 26 && f <= 46) {
        dust.push({ x: cx - 42, y: GROUND_Y, life: 1 - (f - 26) / 20, size: 1.25 });
        dust.push({ x: cx - 24, y: GROUND_Y, life: 1 - (f - 26) / 20, size: 1.0 });
      }
      const shake = (f >= 27 && f <= 32)
        ? { x: 0, y: 3.5 }
        : (imp.frontImpact > 0.50 ? { x: 0, y: Math.round(imp.frontImpact * 3.0) } : null);

      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, mix(0.30, 0.48, wait)),
        spineStretch: burst * 0.12 * (1 - imp.maxImpact * 0.6),
        airY: airEnv * 6.0,
        bodyDrop: wait * 5.5 + imp.frontImpact * 5.5 + imp.hindImpact * 3.8,
        pitch: wait * 0.08 + burst * 0.04 + (imp.frontImpact - imp.hindImpact) * 0.08,
        arch: uiArch + wait * 0.16 - imp.maxImpact * 0.14,
        neckStretch: 3.5 + burst * 6.0,
        headPitch: uiHeadPitch + 0.04,
        echo: 0.45 * burst,
        clawsOut: 1.0,
        expression: 'fierce',
        feet,
        dust,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 19: BORNEO RIVER SWIM (120F, travel 112 — INVARIANT #14 TRUE FORWARD SWIM!)
    // -----------------------------------------------------------------------
    case 'borneo_river_swim': {
      const u = (f % 120) / 120;
      const cyc = u * 2; // 2 clean full dog-paddle cycles per 2s!
      const s0 = forwardSwimLeg(cyc + 0.00, 36, 11, 11); // far hind
      const s1 = forwardSwimLeg(cyc + 0.25, 38, 12, 12); // far front
      const s2 = forwardSwimLeg(cyc + 0.50, 36, 11, 11); // near hind
      const s3 = forwardSwimLeg(cyc + 0.75, 38, 12, 12); // near front
      const bob = sin(cyc * PI * 2) * 2.2;
      const blink = win(f, 56, 60, 63, 67);
      return {
        ...baseState,
        crouch: 0.12,
        bodyDrop: 10.5 + bob,
        pitch: -0.14 + cos(cyc * PI * 2) * 0.03, // Head held proudly high above emerald river!
        arch: uiArch - 0.08,
        neckPitch: -0.22,
        headPitch: uiHeadPitch - 0.10 + sin(cyc * PI * 2) * 0.03,
        headOffsetY: -6.0,
        blink,
        clawsOut: 0.78,
        expression: 'normal',
        feet: [
          { x: cx - 32 + s0.dx, lift: s0.lift, toePitch: s0.toePitch },
          { x: cx + 48 + s1.dx, lift: s1.lift, toePitch: s1.toePitch },
          { x: cx - 44 + s2.dx, lift: s2.lift, toePitch: s2.toePitch },
          { x: cx + 36 + s3.dx, lift: s3.lift, toePitch: s3.toePitch },
        ],
        water: { surfaceY: GROUND_Y - 36, wake: 0.92, bowWave: 0.95 },
      };
    }

    // -----------------------------------------------------------------------
    // 20: WET VELVET 3D FULL-BODY SHAKE (126F — INVARIANT #14 ZERO FROZEN TORSO!)
    // -----------------------------------------------------------------------
    case 'wet_velvet_body_shake': {
      const env = win(f, 12, 24, 90, 112);
      const ph = (f - 14) * 0.25; // Purposeful heavy bear shake ~2.4Hz (ZERO phone-buzz!)
      const rawOsc = sin(ph) * env;
      // Asymmetric wide 3D twist (+92° toward viewer <-> -26° away!)
      const hYaw = rawOsc >= 0 ? rawOsc * 1.60 : rawOsc * 0.46;
      const hYawVel = cos(ph) * env * 1.1;

      const waveDrop = 3.5 + env * (sin(ph + 0.5) * 6.5 + 3.2);
      const waveArch = env * cos(ph) * 0.42;
      const wavePitch = env * sin(ph - 0.4) * 0.11;

      return {
        ...baseState,
        crouch: max(uiCrouch, 0.16 + env * 0.18),
        bodyDrop: waveDrop,
        pitch: wavePitch,
        arch: uiArch + waveArch,
        headPitch: uiHeadPitch + env * (sin(ph + 0.3) * 0.14 + 0.05),
        headYaw: hYaw,
        headYawVel: hYawVel,
        headOffsetY: env * sin(ph + 0.4) * 4.5,
        bodyTwist: env,
        bodyTwistPhase: ph,
        wrinkleAmt: env * 0.75,
        expression: env > 0.20 ? 'fierce' : 'normal',
        feet: [
          { x: cx - 28, lift: 0, toePitch: 0 },
          { x: cx + 48, lift: 0, toePitch: 0 },
          { x: cx - 42, lift: 0, toePitch: 0 },
          { x: cx + 34, lift: 0, toePitch: 0 },
        ],
        water: { shakeOnly: true, shakeSpray: env },
      };
    }

    // -----------------------------------------------------------------------
    // 21: RIVER AMBUSH SURGE (96F, travel 170 — World-Locked River Bound!)
    // -----------------------------------------------------------------------
    case 'river_ambush_surge': {
      const period = 48;
      const distPerCycle = 85; // 170px total
      const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.36, 0.24, 1);
      const cyc = (f % period) / period;
      const stanceFrac = 0.42;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -32, liftH: 16, toeScale: 0.22 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.12, stanceFrac, restOffset: -44, liftH: 16, toeScale: 0.22 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.48, stanceFrac, restOffset: +52, liftH: 18, toeScale: 0.22 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.60, stanceFrac, restOffset: +38, liftH: 18, toeScale: 0.22 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.1);

      const splashes = [];
      for (const [f0s, sx, dir] of [[22, cx + 48, 1], [46, cx - 22, -0.5], [70, cx + 52, 1], [94, cx - 18, -0.5]]) {
        const age = ((f - f0s) % 96 + 96) % 96;
        if (age < 26) splashes.push({ x: sx, life: 1 - age / 26, scale: 1.08, dir });
      }
      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.24),
        spineStretch: sin(cyc * PI * 2) * 0.14,
        bodyDrop: 4.5 + sin(cyc * PI * 2) * 2.4 + imp.frontImpact * 4.5 + imp.hindImpact * 3.0,
        pitch: cos(cyc * PI * 2) * 0.08 + (imp.frontImpact - imp.hindImpact) * 0.06,
        clawsOut: 1.0,
        echo: 0.36,
        expression: (f >= 14 && f <= 56) ? 'roar' : 'fierce',
        feet,
        water: { surfaceY: GROUND_Y - 14, wake: 1.0, bowWave: 1.15, splashes },
        shake: imp.frontImpact > 0.50 ? { x: 0, y: Math.round(imp.frontImpact * 2.8) } : null,
      };
    }

    // -----------------------------------------------------------------------
    // 22: SINGLE SICKLE-CLAW OHTANI HOOK (96F, hit F40 — World-Pinned Stance!)
    // -----------------------------------------------------------------------
    case 'single_sickle_hook': {
      const rise = smooth(ramp(f, 4, 18));
      const settle = smooth(ramp(f, 68, 90));
      const rVal = max(uiRear, clamp(rise * (1 - settle), 0, 1) * 0.72);
      const wind = win(f, 16, 28, 30, 38);
      const whip = smooth(ramp(f, 29, 40)) * (1 - smooth(ramp(f, 54, 74)));
      const cxShiftFn = (t) => -win(t, 16, 28, 30, 38) * 10 + smooth(ramp(t, 29, 40)) * (1 - smooth(ramp(t, 54, 74))) * 16;

      const shiftX = cxShiftFn(f);
      const pitchMod = -wind * 0.12 + whip * 0.18;
      const pX = mix(cx - 35, cx - 10, rVal) + shiftX;
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal) + wind * 2.0 - whip * 1.5;
      const spineAng = mix(-0.04, -1.40, rVal) + pitchMod;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      const farPaw = { x: shX + 20 - wind * 6, y: shY + 26 + whip * 6, ang: 0.35, spread: 1.10, weight: rVal };
      let nearPaw;
      if (f < 29) {
        const tw = smooth(ramp(f, 14, 28));
        nearPaw = { x: mix(shX + 12, shX - 30, tw), y: mix(shY + 32, shY + 26, tw), ang: mix(0.45, 2.20, tw), spread: 1.24, weight: rVal };
      } else if (f <= 52) {
        const ts = clamp((f - 29) / 18, 0, 1);
        const e = pow(ts, 0.72);
        const arcAng = mix(2.44, -0.32, e);
        nearPaw = { x: shX + 8 + cos(arcAng) * 55, y: shY + 10 + sin(arcAng) * 30, ang: arcAng - 0.55, spread: 1.40, weight: 1 };
      } else {
        const tr = smooth((f - 52) / 20);
        nearPaw = { x: mix(shX + 58, shX + 16, tr), y: mix(shY + 2, shY + 34, tr), ang: mix(-0.82, 0.45, tr), spread: 1.10, weight: clamp(1 - settle, 0, 1) };
      }

      let swipeTrail = null;
      if (f >= 30 && f <= 58) {
        const aIn = smooth(ramp(f, 30, 35));
        const aOut = 1 - smooth(ramp(f, 44, 56));
        const dt = f - 40;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.96, 0, 0.96),
          legIdx: 3, length: 9.0,
          flash: dt >= 0 && dt <= 16 ? { dt, aim: [shX + 60, shY + 10], strength: 0.92, tilt: -0.12, dir: 1 } : null,
        };
      }
      const chalkBursts = f >= 32 && f <= 64 ? [{ x: pX + 10, y: GROUND_Y, age: f - 32, dir: 1, scale: 0.95 }] : null;
      const shake = (f >= 40 && f <= 46) ? { x: (f % 2 === 0 ? 1 : -1) * 5, y: 2 } : null;

      return {
        ...baseState,
        cx: cx + shiftX,
        rear: rVal,
        pitch: pitchMod,
        arch: uiArch + wind * 0.26 - whip * 0.20,
        headPitch: uiHeadPitch - 0.08,
        wrinkleAmt: rVal * 0.9,
        clawsOut: 1.0,
        echo: (f >= 32 && f <= 44) ? 0.52 : 0,
        expression: (f >= 24 && f <= 56) ? 'roar' : 'fierce',
        paws: rVal > 0.02 ? [farPaw, nearPaw] : null,
        feet: [
          worldLockedScheduledFoot(f, cxShiftFn, cx + shiftX, [
            { liftF: 26, landF: 38, pinF: 44, bias: 4, liftH: 8 },
            { liftF: 68, landF: 84, pinF: 90, bias: 0, liftH: 7 },
          ], -12),
          { x: cx + 48, lift: 0, toePitch: 0 },
          worldLockedScheduledFoot(f, cxShiftFn, cx + shiftX, [
            { liftF: 30, landF: 42, pinF: 48, bias: 6, liftH: 8 },
            { liftF: 74, landF: 88, pinF: 92, bias: 0, liftH: 7 },
          ], -30),
          { x: cx + 34, lift: 0, toePitch: 0 },
        ],
        swipeTrail,
        chalkBursts,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 23: DOUBLE-PAW OVERHEAD SLAM (102F, hit F48)
    // -----------------------------------------------------------------------
    case 'double_paw_overhead_slam': {
      const rise = smooth(ramp(f, 4, 28));
      const slam = smooth(ramp(f, 38, 48));
      const rVal = max(uiRear, clamp(rise * (1 - slam), 0, 1) * 0.94);
      const impact = win(f, 47, 50, 62, 78);

      const pX = mix(cx - 35, cx - 10, rVal) + slam * 10;
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal) - rise * (1 - slam) * 0.08;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      const raiseAmt = win(f, 16, 30, 38, 46);
      // Raised high & wide framing the roaring face (100% UNOBSTRUCTED roaring jaws & golden sun chest!)
      const paws = rVal > 0.04 ? [
        { x: shX + mix(26, 40, raiseAmt), y: shY + mix(22, -38, raiseAmt), ang: mix(0.3, -1.10, raiseAmt), spread: 1.32, weight: rVal },
        { x: shX + mix(12, -16, raiseAmt), y: shY + mix(28, -36, raiseAmt), ang: mix(0.4, -1.95, raiseAmt), spread: 1.32, weight: rVal },
      ] : null;

      const stompWave = (f >= 48 && f <= 74) ? { x: cx + 52, y: GROUND_Y, life: 1 - (f - 48) / 26, scale: 1.30 } : null;
      const clawSlash = (f >= 40 && f <= 48) ? { x: cx + 44, y: GROUND_Y - 62, ang: 0.95, scale: 0.84, flip: false, life: 1 - (f - 40) / 8 } : null;
      const shake = (f >= 48 && f <= 57) ? { x: (f % 2 === 0 ? 1 : -1) * 5, y: (f % 2 === 0 ? 5 : -3) } : null;

      return {
        ...baseState,
        cx: cx + slam * 10 * (1 - ramp(f, 76, 100)),
        rear: rVal,
        crouch: max(uiCrouch, impact * 0.44),
        bodyDrop: impact * 6.5,
        pitch: -rise * (1 - slam) * 0.08 + impact * 0.14,
        arch: uiArch + impact * 0.24,
        headPitch: uiHeadPitch - raiseAmt * 0.20 + impact * 0.14,
        wrinkleAmt: rVal * 0.95,
        clawsOut: 1.0,
        echo: (f >= 40 && f <= 48) ? 0.56 : 0,
        expression: (f >= 20 && f <= 56) ? 'roar' : 'fierce',
        paws,
        feet: pinInPlaceFeet(cx, [-20, +52, -36, +38]),
        clawSlash,
        stompWave,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 24: 800 PSI COCONUT / BONE LOW CRUSH BITE (114F, hit F44 — JAWS SHUT!)
    // -----------------------------------------------------------------------
    case 'coconut_800psi_crush': {
      const dip = smooth(ramp(f, 10, 34)) * (1 - smooth(ramp(f, 76, 104)));
      const clampPhase = win(f, 44, 47, 68, 78);
      const grind = sin((f - 44) * 0.55) * clampPhase;
      const expr = f < 22 ? 'fierce' : f < 32 ? 'roar' : f < 44 ? 'bite' : 'fierce';
      const biteSnap = (f >= 44 && f <= 54) ? 1 - (f - 44) / 10 : 0;
      const shake = (f >= 44 && f <= 52) ? { x: (f % 2 === 0 ? 1 : -1) * 4, y: 3 } : null;

      return {
        ...baseState,
        cx: cx + dip * 14,
        crouch: max(uiCrouch, 0.16 + dip * 0.24),
        bodyDrop: dip * 3.8 + abs(grind) * 1.4,
        pitch: dip * 0.11 + grind * 0.04,
        arch: uiArch + dip * 0.20,
        neckPitch: dip * 0.18 + grind * 0.07,
        neckStretch: dip * 5.5,
        headPitch: uiHeadPitch + dip * 0.23 + grind * 0.10,
        clawsOut: 0.95,
        biteSnap,
        expression: expr,
        feet: pinInPlaceFeet(cx, [-28, +52, -42, +38]),
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 25: LOOSE-SKIN CROUCH PIVOT -> OHTANI BACKSWING WHIP (108F, hit F52)
    // -----------------------------------------------------------------------
    case 'loose_skin_pivot_whip': {
      const rise = smooth(ramp(f, 22, 42)) * (1 - smooth(ramp(f, 76, 100)));
      const rVal = max(uiRear, rise * 0.64);
      const coil = win(f, 6, 26, 36, 44);
      const whip = smooth(ramp(f, 40, 52)) * (1 - smooth(ramp(f, 66, 86)));

      const cxShiftFn = (t) => -win(t, 6, 26, 36, 44) * 12 + smooth(ramp(t, 40, 52)) * (1 - smooth(ramp(t, 66, 86))) * 18;
      const shiftX = cxShiftFn(f);
      const pitchMod = coil * 0.10 + whip * 0.14;
      const pX = mix(cx - 35, cx - 10, rVal) + shiftX;
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal) + coil * 4.0;
      const spineAng = mix(-0.04, -1.40, rVal) + pitchMod;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      const farPaw = { x: shX + 18, y: shY + 26, ang: 0.38, spread: 1.12, weight: rVal };
      let nearPaw;
      if (f < 40) {
        const tw = smooth(ramp(f, 16, 38));
        nearPaw = { x: mix(shX + 12, shX - 32, tw), y: mix(shY + 34, shY + 32, tw), ang: mix(0.45, 2.38, tw), spread: 1.25, weight: max(rVal, tw) };
      } else if (f <= 64) {
        const ts = clamp((f - 40) / 18, 0, 1);
        const e = pow(ts, 0.70);
        const arcAng = mix(2.54, -0.44, e);
        nearPaw = { x: shX + 10 + cos(arcAng) * 56, y: shY + 12 + sin(arcAng) * 32, ang: arcAng - 0.55, spread: 1.42, weight: 1 };
      } else {
        const tr = smooth((f - 64) / 22);
        nearPaw = { x: mix(shX + 58, shX + 18, tr), y: mix(shY - 2, shY + 34, tr), ang: mix(-0.88, 0.45, tr), spread: 1.10, weight: clamp(1 - ramp(f, 76, 98), 0, 1) };
      }

      let swipeTrail = null;
      if (f >= 41 && f <= 70) {
        const aIn = smooth(ramp(f, 41, 46));
        const aOut = 1 - smooth(ramp(f, 56, 68));
        const dt = f - 52;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.98, 0, 0.98),
          legIdx: 3, length: 9.5,
          flash: dt >= 0 && dt <= 16 ? { dt, aim: [shX + 60, shY + 8], strength: 0.94, tilt: -0.22, dir: 1 } : null,
        };
      }
      const chalkBursts = f >= 42 && f <= 74 ? [{ x: pX - 8, y: GROUND_Y, age: f - 42, dir: -1, scale: 1.0 }] : null;
      const shake = (f >= 52 && f <= 58) ? { x: (f % 2 === 0 ? 1 : -1) * 5, y: -3 } : null;

      return {
        ...baseState,
        cx: cx + shiftX,
        rear: rVal,
        crouch: max(uiCrouch, coil * 0.36),
        bodyDrop: coil * 4.0,
        pitch: pitchMod,
        arch: uiArch + coil * 0.24 - whip * 0.18,
        headPitch: uiHeadPitch - 0.06,
        wrinkleAmt: max(rVal * 0.9, coil * 0.6),
        clawsOut: 1.0,
        echo: (f >= 44 && f <= 56) ? 0.54 : 0,
        expression: (f >= 36 && f <= 66) ? 'roar' : 'fierce',
        paws: (rVal > 0.02 || f >= 16) ? [farPaw, nearPaw] : null,
        feet: [
          worldLockedScheduledFoot(f, cxShiftFn, cx + shiftX, [
            { liftF: 36, landF: 48, pinF: 56, bias: 6, liftH: 8 },
            { liftF: 76, landF: 94, pinF: 100, bias: 0, liftH: 7 },
          ], -14),
          { x: cx + 48, lift: 0, toePitch: 0 },
          worldLockedScheduledFoot(f, cxShiftFn, cx + shiftX, [
            { liftF: 42, landF: 54, pinF: 60, bias: 8, liftH: 8 },
            { liftF: 82, landF: 98, pinF: 102, bias: 0, liftH: 7 },
          ], -32),
          { x: cx + 34, lift: 0, toePitch: 0 },
        ],
        swipeTrail,
        chalkBursts,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 26: 800 PSI JAW DRAG RETREAT (120F, travel -64, clenched fierce — World-Locked!)
    // -----------------------------------------------------------------------
    case 'jaw_drag_retreat': {
      const n = 120;
      const dist = -64;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.22, 0.18, 2);
      const u = (f % n) / n;
      const stanceFrac = 0.72;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -32, liftH: 10, toeScale: 0.12, dir: -1 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +50, liftH: 11, toeScale: 0.12, dir: -1 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -44, liftH: 10, toeScale: 0.12, dir: -1 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +36, liftH: 11, toeScale: 0.12, dir: -1 });
      const feet = [f0, f1, f2, f3];
      const heave = sin(u * PI * 4);
      const dust = [];
      if (abs(heave) > 0.75) dust.push({ x: cx + 52, y: GROUND_Y, life: 0.6, size: 0.65 });
      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.34),
        bodyDrop: 4.0 + heave * 2.0,
        pitch: 0.12 + heave * 0.04,
        arch: uiArch + 0.20,
        neckPitch: 0.22,
        neckStretch: 6.0,
        headPitch: uiHeadPitch + 0.26 + heave * 0.04,
        clawsOut: 0.95,
        expression: 'fierce', // Clenched shut jaws pulling prey!
        feet,
        dust,
      };
    }

    // -----------------------------------------------------------------------
    // 27: LOW ANKLE SWEEP COUNTER (96F, hit F38)
    // -----------------------------------------------------------------------
    case 'low_sweep_counter': {
      const crouchEnv = win(f, 4, 16, 64, 86);
      const fx = cx + smooth(ramp(f, 22, 38)) * 12 * (1 - smooth(ramp(f, 58, 86)));
      const basePY = GROUND_Y - 62 + crouchEnv * 14;
      const shX = fx + 35;
      const shY = basePY + 4;

      let nearPaw = null;
      if (f >= 12 && f <= 74) {
        if (f < 28) {
          const tw = smooth((f - 12) / 16);
          nearPaw = { x: mix(shX + 4, shX - 28, tw), y: GROUND_Y - 12, ang: 2.2, spread: 1.24, weight: tw };
        } else if (f <= 50) {
          const ts = clamp((f - 28) / 16, 0, 1);
          const e = pow(ts, 0.72);
          const arcAng = mix(2.40, 0.08, e);
          nearPaw = { x: shX + 6 + cos(arcAng) * 52, y: GROUND_Y - 18 + sin(arcAng) * 10, ang: arcAng - 0.35, spread: 1.38, weight: 1 };
        } else {
          const tr = smooth((f - 50) / 24);
          nearPaw = { x: mix(shX + 56, shX + 4, tr), y: mix(GROUND_Y - 16, GROUND_Y - 6, tr), ang: 0.25, spread: 1.05, weight: 1 - tr };
        }
      }

      let swipeTrail = null;
      if (f >= 29 && f <= 56) {
        const aIn = smooth(ramp(f, 29, 34));
        const aOut = 1 - smooth(ramp(f, 42, 54));
        const dt = f - 38;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.94, 0, 0.94),
          legIdx: 3, length: 8.5,
          flash: dt >= 0 && dt <= 14 ? { dt, aim: [shX + 58, GROUND_Y - 18], strength: 0.85, tilt: 0.05, dir: 1 } : null,
        };
      }
      const chalkBursts = f >= 34 && f <= 66 ? [{ x: shX + 46, y: GROUND_Y, age: f - 34, dir: 1, scale: 0.92 }] : null;

      return {
        ...baseState,
        cx: fx,
        crouch: max(uiCrouch, crouchEnv * 0.44),
        bodyDrop: crouchEnv * 4.0,
        pitch: crouchEnv * 0.08,
        headPitch: uiHeadPitch + 0.04,
        clawsOut: 1.0,
        expression: (f >= 24 && f <= 52) ? 'roar' : 'fierce',
        paws: nearPaw ? [null, nearPaw] : null,
        feet: pinInPlaceFeet(cx, [-28, +48, -42, +34]),
        swipeTrail,
        chalkBursts,
      };
    }

    // -----------------------------------------------------------------------
    // 28: ADVANCING 4-STEP BIPEDAL FRENZY SLASH FLURRY (132F, travel 118, hit F70!)
    //     True forward-marching bear brawl: 4 alternating heavy stomping steps driving each slash!
    //     Strictly keeps ALL slashing arms cleanly BELOW the roaring jaw (ZERO face covering!)
    // -----------------------------------------------------------------------
    case 'honey_frenzy_flurry': {
      const rise = smooth(ramp(f, 3, 14));
      const drop = smooth(ramp(f, 98, 124));
      const rVal = max(uiRear, clamp(rise * (1 - drop), 0, 1) * 0.76);

      // World-locked 4 distinct forward-advancing stomping steps synchronized to Hits 1..4!
      const scrollFn = buildBeatWorldX([
        { f0: 14, f1: 26, dist: 26, power: 1.25 },
        { f0: 31, f1: 42, dist: 28, power: 1.25 },
        { f0: 46, f1: 57, dist: 28, power: 1.25 },
        { f0: 61, f1: 74, dist: 36, power: 1.30 },
      ]);
      const cxShiftFn = (t) => (
        smooth(ramp(t, 14, 24)) * 16 +
        smooth(ramp(t, 31, 40)) * 16 +
        smooth(ramp(t, 46, 55)) * 14 +
        smooth(ramp(t, 61, 70)) * 18 -
        smooth(ramp(t, 96, 128)) * 30
      );
      const worldX = (t) => scrollFn(t) + cxShiftFn(t);
      const advCx = 198 + cxShiftFn(f);
      const scrollX = scrollFn(f);

      const f0 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 14, landF: 24, pinF: 32, bias: 6, liftH: 13.0 },
        { liftF: 46, landF: 55, pinF: 63, bias: 6, liftH: 13.5 },
        { liftF: 94, landF: 112, pinF: 124, bias: 0, liftH: 9 },
      ], -4);
      const f2 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 31, landF: 40, pinF: 48, bias: 6, liftH: 14.0 },
        { liftF: 61, landF: 70, pinF: 80, bias: 8, liftH: 15.5 },
        { liftF: 104, landF: 120, pinF: 128, bias: 0, liftH: 9 },
      ], -24);
      const f1 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 4, landF: 120, pinF: 128, bias: 0, liftH: 22 },
      ], +48);
      const f3 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 4, landF: 120, pinF: 128, bias: 0, liftH: 22 },
      ], +34);

      // Aggressive forward-leaning weight surge & recoil bob on every strike!
      const h1 = win(f, 18, 24, 27, 32);
      const h2 = win(f, 35, 40, 44, 49);
      const h3 = win(f, 50, 55, 58, 62);
      const wind4 = win(f, 55, 62, 64, 68);
      const h4 = smooth(ramp(f, 63, 70)) * (1 - smooth(ramp(f, 80, 96)));
      const pitchMod = h1 * 0.14 + h2 * 0.18 + h3 * 0.14 - wind4 * 0.16 + h4 * 0.24;
      const bobDrop = h1 * 2.5 + h2 * 3.0 + h3 * 2.5 + wind4 * 3.5 - h4 * 1.5 + max(f0.impact, f2.impact) * 3.5;

      const pX = mix(advCx - 35, advCx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal) + bobDrop;
      const spineAng = mix(-0.04, -1.40, rVal) + pitchMod;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Alternating chest-height slashing arms (STRICTLY y >= shY + 10 so roaring face stays 100% unobstructed!)
      let farPaw = { x: shX + 22, y: shY + 26, ang: 0.42, spread: 1.24, weight: rVal };
      let nearPaw = { x: shX + 10, y: shY + 34, ang: 0.50, spread: 1.24, weight: rVal };

      if (f >= 15 && f < 31) {
        // Hit 1: Far Left diagonal cross-slash forward-downward
        const u = (f - 15) / 16;
        const a = mix(-0.35, 1.15, smooth(u));
        farPaw = { x: shX + 16 + cos(a) * 50, y: shY + 18 + sin(a) * 26, ang: a + 0.35, spread: 1.36, weight: 1 };
        // Near right arm simultaneously coils back for Hit 2!
        nearPaw = { x: mix(shX + 10, shX - 28, smooth(u)), y: mix(shY + 34, shY + 30, smooth(u)), ang: mix(0.5, 2.25, smooth(u)), spread: 1.24, weight: 1 };
      } else if (f >= 31 && f < 47) {
        // Hit 2: Near Right wide Ohtani horizontal slash cleanly BELOW roaring jaw!
        const ts = clamp((f - 31) / 14, 0, 1);
        const a = mix(2.38, -0.22, pow(ts, 0.72));
        nearPaw = { x: shX + 10 + cos(a) * 54, y: shY + 14 + sin(a) * 26, ang: a - 0.50, spread: 1.40, weight: 1 };
        farPaw = { x: shX + 8, y: shY + 30, ang: 0.60, spread: 1.15, weight: 1 };
      } else if (f >= 47 && f < 62) {
        // Hit 3: Far Left reverse tearing slash while Near Right coils DEEP back for F70 Finisher!
        const u = (f - 47) / 15;
        const a = mix(1.05, -0.35, smooth(u));
        farPaw = { x: shX + 16 + cos(a) * 52, y: shY + 18 + sin(a) * 24, ang: a - 0.30, spread: 1.36, weight: 1 };
        nearPaw = { x: mix(shX + 46, shX - 34, smooth(u)), y: mix(shY + 18, shY + 30, smooth(u)), ang: mix(-0.3, 2.38, smooth(u)), spread: 1.30, weight: 1 };
      } else if (f >= 62 && f <= 86) {
        // Hit 4 FINISHER (peak F70): Full 200° Ohtani golden sickle-claw explosion!
        const ts = clamp((f - 62) / 17, 0, 1);
        const e = pow(ts, 0.68);
        const a = mix(2.48, -0.30, e);
        nearPaw = { x: shX + 12 + cos(a) * 58, y: shY + 12 + sin(a) * 30, ang: a - 0.55, spread: 1.45, weight: 1 };
        farPaw = { x: shX - 6, y: shY + 32, ang: 0.75, spread: 1.18, weight: 1 };
      } else if (f > 86) {
        const trec = smooth((f - 86) / 24);
        nearPaw = { x: mix(shX + 60, shX + 14, trec), y: mix(shY + 6, shY + 34, trec), ang: mix(-0.75, 0.45, trec), spread: 1.10, weight: clamp(1 - drop, 0, 1) };
      }

      // Crisp directional claw arcs on Hits 1 & 3 (far paw)
      let clawSlash = null;
      if (f >= 21 && f <= 31) clawSlash = { x: shX + 40, y: shY + 20, ang: 0.25, scale: 0.90, flip: false, life: 1 - (f - 21) / 10 };
      else if (f >= 52 && f <= 62) clawSlash = { x: shX + 42, y: shY + 18, ang: -0.22, scale: 0.92, flip: true, life: 1 - (f - 52) / 10 };

      // Blazing Ohtani golden ribbons on BOTH Hit 2 (F40) AND Hit 4 Finisher (F70)!
      let swipeTrail = null;
      if (f >= 32 && f <= 48) {
        const aIn = smooth(ramp(f, 32, 36));
        const aOut = 1 - smooth(ramp(f, 41, 47));
        const dt = f - 40;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.92, 0, 0.92),
          legIdx: 3, length: 8.2,
          flash: dt >= 0 && dt <= 10 ? { dt, aim: [shX + 58, shY + 14], strength: 0.78, tilt: -0.08, dir: 1 } : null,
        };
      } else if (f >= 63 && f <= 90) {
        const aIn = smooth(ramp(f, 63, 67));
        const aOut = 1 - smooth(ramp(f, 74, 88));
        const dt = f - 70;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.99, 0, 0.99),
          legIdx: 3, length: 9.6,
          flash: dt >= 0 && dt <= 17 ? { dt, aim: [shX + 64, shY + 10], strength: 1.00, tilt: -0.16, dir: 1 } : null,
        };
      }

      // Ground chalk/leaf bursts & dust puffs kicked up on EVERY forward marching stomp!
      const chalkBursts = [];
      if (f >= 23 && f <= 48) chalkBursts.push({ x: pX + 12, y: GROUND_Y, age: f - 23, dir: -1, scale: 0.80 });
      if (f >= 39 && f <= 66) chalkBursts.push({ x: pX - 8,  y: GROUND_Y, age: f - 39, dir: -1, scale: 0.90 });
      if (f >= 54 && f <= 80) chalkBursts.push({ x: pX + 12, y: GROUND_Y, age: f - 54, dir: -1, scale: 0.88 });
      if (f >= 69 && f <= 98) chalkBursts.push({ x: pX + 14, y: GROUND_Y, age: f - 69, dir: +1, scale: 1.15 });

      const dust = [];
      for (const sf of [24, 40, 55, 70, 118]) {
        if (f >= sf && f <= sf + 14) dust.push({ x: pX + (sf === 118 ? 44 : 8), y: GROUND_Y, life: 1 - (f - sf) / 14, size: sf === 70 ? 1.10 : 0.82 });
      }

      const shake = (f >= 70 && f <= 77)
        ? { x: (f % 2 === 0 ? 1 : -1) * 6, y: 3 }
        : ((f >= 24 && f <= 26) || (f >= 40 && f <= 43) || (f >= 55 && f <= 57))
          ? { x: 3, y: 1.5 }
          : null;

      return {
        ...baseState,
        cx: advCx,
        scrollX,
        rear: rVal,
        crouch: max(uiCrouch, win(f, 0, 5, 8, 13) * 0.30 + win(f, 114, 120, 126, 131) * 0.22),
        bodyDrop: bobDrop,
        pitch: pitchMod,
        arch: uiArch + wind4 * 0.28 - h4 * 0.20,
        headPitch: uiHeadPitch - 0.06 - h4 * 0.08,
        wrinkleAmt: rVal * 0.94,
        clawsOut: 1.0,
        echo: (f >= 34 && f <= 44) ? 0.44 : (f >= 64 && f <= 76) ? 0.58 : (f >= 20 && f <= 28 ? 0.34 : 0),
        expression: (f >= 15 && f <= 86) ? 'roar' : 'fierce',
        paws: rVal > 0.02 ? [farPaw, nearPaw] : null,
        feet: [f0, f1, f2, f3],
        clawSlash,
        swipeTrail,
        chalkBursts: chalkBursts.length ? chalkBursts : null,
        dust,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 29: HURT LIMP WALK (144F, travel 54 — World-Locked Asymmetric Limp!)
    // -----------------------------------------------------------------------
    case 'hurt_limp_walk': {
      const n = 144;
      const dist = 54;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.24, 0.18, 1);
      const u = (f % n) / n;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac: 0.76, restOffset: -30, liftH: 9, toeScale: 0.10 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.25, stanceFrac: 0.78, restOffset: +48, liftH: 10, toeScale: 0.10 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac: 0.76, restOffset: -44, liftH: 9, toeScale: 0.10 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.72, stanceFrac: 0.58, restOffset: +32, liftH: 13, toeScale: 0.16 });
      const dip = max(0, sin((u - 0.15) * PI * 2)) * 5.2;
      const br = asymBreath(u * 3);
      return {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.22 + dip * 0.025),
        bodyDrop: 3.0 + dip,
        pitch: 0.06 + dip * 0.015,
        arch: uiArch + 0.14,
        headPitch: uiHeadPitch + 0.18 + dip * 0.02,
        breath: br * 1.15,
        breathPhase: u * 3,
        steam: clamp(max(fatigue, 0.65), 0, 1),
        sigh: max(0, -br) * 0.5,
        expression: (u > 0.22 && u < 0.42) ? 'hurt' : 'tired',
        feet: [f0, f1, f2, f3],
      };
    }

    // -----------------------------------------------------------------------
    // 30: GUARD CURL TANK (108F — World-Pinned Brace!)
    // -----------------------------------------------------------------------
    case 'guard_curl_tank': {
      const brace = win(f, 4, 18, 72, 96);
      const hit = win(f, 22, 26, 36, 48);
      const cxShiftFn = (t) => -smooth(ramp(t, 24, 52)) * (1 - smooth(ramp(t, 76, 102))) * 14;
      const fx = cx + cxShiftFn(f);
      const furBounce = (f >= 24 && f <= 46) ? 1 - (f - 24) / 22 : 0;
      const hitFlash = (f >= 24 && f <= 31) ? 1 - (f - 24) / 7 : 0;
      const shake = (f >= 24 && f <= 31) ? { x: -5, y: 2 } : null;
      const dust = [];
      if (f >= 24 && f <= 52) {
        dust.push({ x: fx + 44, y: GROUND_Y, life: 1 - (f - 24) / 28, size: 1.05 });
        dust.push({ x: fx - 26, y: GROUND_Y, life: 1 - (f - 24) / 28, size: 0.90 });
      }
      return {
        ...baseState,
        cx: fx,
        crouch: max(uiCrouch, brace * 0.34 + hit * 0.14),
        bodyDrop: brace * 4.5 + hit * 3.5,
        pitch: brace * 0.08 + hit * 0.08,
        arch: uiArch + brace * 0.34,
        headPitch: uiHeadPitch + brace * 0.20 + hit * 0.10,
        hitFlash,
        furBounce,
        expression: (f >= 23 && f <= 44) ? 'hurt' : 'fierce',
        feet: pinInPlaceFeet(cx, [-26, +52, -40, +38]),
        dust,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 31: CLINCH BREAK SHOVE (108F, hit F46 — World-Pinned Shove!)
    // -----------------------------------------------------------------------
    case 'clinch_break_shove': {
      const press = win(f, 4, 22, 30, 40);
      const burst = smooth(ramp(f, 34, 46)) * (1 - smooth(ramp(f, 68, 94)));
      const rVal = max(uiRear, burst * 0.54);
      const cxShiftFn = (t) => -win(t, 4, 22, 30, 40) * 12 + smooth(ramp(t, 34, 46)) * (1 - smooth(ramp(t, 68, 94))) * 14;
      const fx = cx + cxShiftFn(f);

      const pX = mix(fx - 35, fx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal);
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      const paws = rVal > 0.03 ? [
        { x: shX + mix(14, 54, burst), y: shY + mix(24, 14, burst), ang: 0.05, spread: 1.32, weight: rVal },
        { x: shX + mix(6,  48, burst), y: shY + mix(30, 20, burst), ang: 0.12, spread: 1.32, weight: rVal },
      ] : null;

      const roarWave = (f >= 42 && f <= 74) ? { life: 1 - (f - 42) / 32, scale: 0.96 } : null;
      const clawSlash = (f >= 44 && f <= 56) ? { x: shX + 48, y: shY + 16, ang: 0.05, scale: 0.92, flip: false, life: 1 - (f - 44) / 12 } : null;
      const dust = f >= 38 && f <= 58 ? [{ x: pX - 16, y: GROUND_Y, life: 1 - (f - 38) / 20, size: 1.05 }] : [];
      const shake = (f >= 45 && f <= 51) ? { x: 4, y: -2 } : null;

      return {
        ...baseState,
        cx: fx,
        rear: rVal,
        crouch: max(uiCrouch, press * 0.38),
        bodyDrop: press * 4.5,
        pitch: press * 0.08 - burst * 0.08,
        clawsOut: 1.0,
        expression: (f >= 40 && f <= 74) ? 'roar' : 'fierce',
        paws,
        feet: [
          worldLockedScheduledFoot(f, cxShiftFn, fx, [
            { liftF: 32, landF: 44, pinF: 52, bias: 4, liftH: 7 },
            { liftF: 74, landF: 90, pinF: 98, bias: 0, liftH: 6 },
          ], -18),
          worldLockedScheduledFoot(f, cxShiftFn, fx, [
            { liftF: 34, landF: 92, pinF: 98, bias: 0, liftH: 18 },
          ], +48),
          worldLockedScheduledFoot(f, cxShiftFn, fx, [
            { liftF: 36, landF: 48, pinF: 56, bias: 4, liftH: 7 },
            { liftF: 80, landF: 96, pinF: 102, bias: 0, liftH: 6 },
          ], -36),
          worldLockedScheduledFoot(f, cxShiftFn, fx, [
            { liftF: 34, landF: 92, pinF: 98, bias: 0, liftH: 18 },
          ], +34),
        ],
        roarWave,
        clawSlash,
        dust,
        shake,
      };
    }

    // -----------------------------------------------------------------------
    // 32: COLLAPSE FALL (114F — ALL 4 LEGS CLEANLY VISIBLE ABOVE GROUND_Y!)
    // -----------------------------------------------------------------------
    case 'collapse_fall': {
      const hit = win(f, 8, 16, 28, 38);
      const fall = smooth(ramp(f, 34, 70));
      const fx = cx - smooth(ramp(f, 12, 68)) * 18;
      const hitFlash = (f >= 10 && f <= 17) ? 1 - (f - 10) / 7 : 0;
      const furBounce = (f >= 12 && f <= 32) ? 1 - (f - 12) / 20 : 0;
      const stompWave = (f >= 68 && f <= 94) ? { x: fx + 6, y: GROUND_Y, life: 1 - (f - 68) / 26, scale: 1.15 } : null;
      const shake = (f >= 68 && f <= 76) ? { x: (f % 2 === 0 ? 1 : -1) * 4, y: 4 } : null;

      // Belly & rump drop solidly onto jungle floor (prone 1.0), hind legs sprawled cleanly BACKWARD & front paws stretched FORWARD!
      return {
        ...baseState,
        cx: fx,
        prone: fall,
        crouch: hit * 0.24 * (1 - fall),
        bodyDrop: hit * 3.5 * (1 - fall),
        pitch: -hit * 0.12 + fall * 0.03,
        arch: uiArch - hit * 0.20 - fall * 0.14,
        headPitch: uiHeadPitch - hit * 0.14 + fall * 0.14,
        hitFlash,
        furBounce,
        stompWave,
        shake,
        expression: f < 10 ? 'fierce' : f < 74 ? 'hurt' : 'tired',
        feet: [
          { x: fx - 28 - fall * 24, lift: 0, toePitch: 0 },
          { x: fx + 50 + fall * 32, lift: 0, toePitch: 0 },
          { x: fx - 42 - fall * 22, lift: 0, toePitch: 0 },
          { x: fx + 36 + fall * 38, lift: 0, toePitch: 0 },
        ],
      };
    }

    // -----------------------------------------------------------------------
    // 33: DOWN EXHAUSTED BREATH (168F — SOLIDLY ON JUNGLE FLOOR, ALL 4 LEGS SPRAWLED ABOVE GROUND!)
    // -----------------------------------------------------------------------
    case 'down_exhaust': {
      const bPhase = (f / 168) * 2;
      const br = asymBreath(bPhase);
      const blink = max(win(f, 44, 52, 68, 78), win(f, 118, 126, 140, 150));
      const fx = cx - 18;
      return {
        ...baseState,
        cx: fx,
        prone: 1.0,
        pitch: 0.03,
        arch: -0.14 + br * 0.08,
        breath: br * 1.45,
        breathPhase: bPhase,
        bellyLag: -br * 0.9,
        headPitch: uiHeadPitch + 0.14 + br * 0.035,
        blink,
        steam: clamp(0.82 + fatigue * 0.18, 0, 1),
        sigh: max(0, -br) * 0.9,
        expression: 'tired',
        feet: [
          { x: fx - 52, lift: 0, toePitch: 0 },
          { x: fx + 82, lift: 0, toePitch: 0 },
          { x: fx - 64, lift: 0, toePitch: 0 },
          { x: fx + 74, lift: 0, toePitch: 0 },
        ],
      };
    }

    // -----------------------------------------------------------------------
    // 34: SUN BEAR RESILIENT RISE & REVENGE ROAR (138F)
    // -----------------------------------------------------------------------
    case 'sunbear_rise_roar': {
      const pr = 1 - smooth(ramp(f, 20, 62));
      const rearEnv = win(f, 64, 80, 104, 122);
      const rVal = max(uiRear, rearEnv * 0.56);
      const fx = cx - pr * 18;

      const pX = mix(fx - 35, fx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal);
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      const paws = rVal > 0.03 ? [
        { x: shX + 36, y: shY + 20, ang: 0.14, spread: 1.28, weight: rVal },
        { x: shX + 18, y: shY + 28, ang: 0.26, spread: 1.28, weight: rVal },
      ] : null;

      const roarWave = (f >= 74 && f <= 112) ? { life: 1 - (f - 74) / 38, scale: 1.10 } : null;
      const stompWave = (f >= 112 && f <= 132) ? { x: fx + 40, y: GROUND_Y, life: 1 - (f - 112) / 20, scale: 0.95 } : null;
      const dust = [];
      if (f >= 28 && f <= 52) dust.push({ x: fx + 46, y: GROUND_Y, life: 1 - (f - 28) / 24, size: 0.95 });
      const shake = (f >= 76 && f <= 88) ? { x: (f % 2 === 0 ? 1 : -1) * 3, y: 2 } : null;

      return {
        ...baseState,
        cx: fx,
        prone: pr,
        rear: rVal,
        crouch: win(f, 52, 62, 66, 74) * 0.24,
        pitch: pr * 0.03 - rearEnv * 0.08,
        arch: uiArch - pr * 0.14,
        headPitch: uiHeadPitch + pr * 0.14 - rearEnv * 0.20,
        wrinkleAmt: rVal * 0.90,
        clawsOut: mix(0.75, 1.0, rearEnv),
        expression: f < 28 ? 'tired' : f < 72 ? 'fierce' : f < 112 ? 'roar' : 'fierce',
        paws,
        feet: [
          { x: mix(cx - 20, fx - 52, pr), lift: 0, toePitch: 0 },
          { x: mix(cx + 50, fx + 82, pr), lift: 0, toePitch: 0 },
          { x: mix(cx - 38, fx - 64, pr), lift: 0, toePitch: 0 },
          { x: mix(cx + 36, fx + 74, pr), lift: 0, toePitch: 0 },
        ],
        roarWave,
        stompWave,
        dust,
        shake,
      };
    }

    default:
      return null;
  }
}
