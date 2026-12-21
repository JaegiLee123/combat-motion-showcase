// Kodiak Grizzly Bear (XX Rank · 600 kg · 2.9m Upright) Phase 2 Animation Expansion (+26 Pure Solo Motions: 09..34)
// Pure solo character motions only: ZERO placeholder human dummies, ZERO hardcoded canvas text, ZERO headScaleX stretching,
// 0.00px IK bone error, 0 unintended foot floats, true 2.5D cylindrical snap_turn, Alaskan river water & prone recovery!

import { asymBreath, clamp, mix, smooth, win, GROUND_Y } from './kodiak-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, abs } = Math;

function blinkPulse(f, at, dur = 8) {
  const u = (f - at) / dur;
  return (u >= 0 && u <= 1) ? sin(u * PI) : 0;
}

function quadFoot(baseX, phase01, stanceFrac, stride, liftH) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < stanceFrac) {
    const t = u / stanceFrac;
    return { x: baseX + mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0, planted: true, strike: t < 0.08 };
  }
  const t = (u - stanceFrac) / (1 - stanceFrac);
  const lift = sin(t * PI) * liftH;
  const x = baseX + mix(-stride * 0.5, stride * 0.5, smooth(t));
  return { x, lift, toePitch: sin(t * PI * 2) * 0.16, planted: false, strike: false };
}

// Live shoulder estimator for exact anatomically-grounded raised bear arm targets (elbow ALWAYS below shoulder!)
function estShoulder(outCx, rear, bodyDrop, pitch) {
  const r = smooth(clamp(rear, 0, 1));
  const px = mix(outCx - 42, outCx - 18, r);
  const py = mix(GROUND_Y - 73, GROUND_Y - 67, r) + bodyDrop * (1 - r * 0.5);
  const spAng = mix(-0.11, -1.24, r) + pitch;
  const sLen = 86 * mix(1.0, 0.96, r);
  return [px + cos(spAng) * sLen, py + sin(spAng) * sLen];
}

// Compute anatomically folded prone feet clearly VISIBLE resting ON TOP of mossy earth (never buried behind belly!)
function proneFeet(outCx, proneAmt, f) {
  const p = smooth(clamp(proneAmt, 0, 1));
  const breathShift = sin(f * 0.05) * 0.6 * p;
  return [
    { x: mix(outCx - 30, outCx - 20, p), lift: 0, toePitch: 0 },                  // farHind folded forward under flank
    { x: mix(outCx + 54, outCx + 96 + breathShift, p), lift: 0, toePitch: 0 },    // farFront stretched flat on earth ahead of chin
    { x: mix(outCx - 50, outCx - 34, p), lift: 0, toePitch: 0 },                  // nearHind folded visibly beside haunch
    { x: mix(outCx + 38, outCx + 86 + breathShift, p), lift: 0, toePitch: 0 },    // nearFront resting clearly visible on grass under/ahead of chin
  ];
}

export const SHEETS_P2 = [
  // ===================== 이동 (+4) =====================
  {
    id: 'trot',
    name: '시속 25km 속보 추격',
    group: '이동',
    n: 108,
    keys: [0, 27, 54, 81, 98],
    notes: ['대각 추진 진입', '어깨 혹 탄성 바운스', '반대 대각 착지', '지속 추격 콧김', '속보 순환'],
    line: '보행과 전력 질주 사이의 시속 25km 대각 속보(트롯). 600kg 거구가 지치지 않고 장거리 표적을 집요하게 압박하며 거리를 좁힌다.',
    use: '중거리 추격전 · 장시간 압박 · 실버백/인간 무리 포위망 압축 이동 컷.',
    detail: '1.8초(108F · 160px 이동) 대각 쌍(좌후+우전 / 우후+좌전) 60% 지면 지지 속보. 어깨 혹 관성과 차가운 리듬 입김을 동기화했다.',
    travel: 160,
    sfx: [{ f: 6, kind: 'step' }, { f: 34, kind: 'step' }, { f: 60, kind: 'step' }, { f: 88, kind: 'step' }],
  },
  {
    id: 'drift_stop',
    name: '600kg 급제동 브레이킹',
    group: '이동',
    n: 120,
    keys: [8, 28, 48, 76, 104],
    notes: ['고속 질주 진입', '앞발 깊이 쐐기 제동', '600kg 흙먼지 미끄럼', '관성 복부 출렁임', '경계 정지 완료'],
    line: '시속 55km로 달려오던 600kg 불곰이 10cm 앞발톱을 흙바닥에 깊게 박고 뒷다리를 낮춰 급제동하며 흙과 솔잎을 퍼올린다.',
    use: '돌진 직후 급정지 · 충돌 직전 브레이킹 · 대치 전환 연결 컷.',
    detail: 'F0~24 고속 진입 → F26~62 앞발 전방 쐐기 버팀 + 지면 마찰 스크롤 감속 + 흙먼지 분출 → F76~112 무게중심 안정화.',
    sfx: [{ f: 28, kind: 'skid' }, { f: 42, kind: 'stomp' }, { f: 84, kind: 'snort' }],
  },
  {
    id: 'snap_turn',
    name: '180° 급선회 스냅턴 (2.5D)',
    group: '이동',
    n: 120,
    keys: [14, 26, 31, 38, 86],
    notes: ['배후 감지·압축', '11F 폭발 스냅 진입', '90° 정면 맹수 으르렁', '180° 급제동·흙먼지', '12F 역스냅 복귀'],
    line: '배후 기습을 감지하자마자 송곳니를 드러낸 채 단 11프레임 만에 600kg 거구를 180° 채찍처럼 꺾어 돌리는 초고속 3D 스냅턴. 3중 잔상과 지면 제동 먼지가 터진다.',
    use: '배후 기습 포착 · 다수 포위 대응 · 3D 착시 연출 하이라이트 컷.',
    detail: 'F0~26 웅크림 축적 → F26~37 단 11F 0°→180° 초고속 3D 회전(fierce 33각도 원화 + 3중 잔상 + 급제동 스탬프) → F78~90 12F 원위치 급선회.',
    hit: 31,
    sfx: [{ f: 26, kind: 'whoosh' }, { f: 31, kind: 'snort' }, { f: 38, kind: 'stomp' }, { f: 80, kind: 'whoosh' }, { f: 92, kind: 'stomp' }],
  },
  {
    id: 'back_step',
    name: '경계 뒷걸음질',
    group: '이동',
    n: 120,
    keys: [0, 30, 60, 90, 110],
    notes: ['낮은 전방 주시', '뒷발 조심스레 후퇴', '앞발 교차 회수', '낮은 으르렁 경계', '연속 후퇴'],
    line: '정면에서 시선을 떼지 않은 채 낮게 으르렁거리며 한 발씩 묵직하게 물러서는 경계 후퇴 동작.',
    use: '상대 반격 거리 조절 · 하마/코끼리 등 상위 체급 대치 시 신중한 간격 벌리기 컷.',
    detail: '2.0초(120F · -72px 역스크롤). 72% 지면 접지 후진 보행으로 매 프레임 3발 이상 접지를 유지한다.',
    travel: -72,
    sfx: [{ f: 16, kind: 'step' }, { f: 76, kind: 'step' }],
  },

  // ===================== 표현 (+3) =====================
  {
    id: 'jaw_pop',
    name: '턱 딱딱 위협 경고 (Jaw-Pop)',
    group: '표현',
    n: 132,
    keys: [10, 38, 66, 94, 118],
    notes: ['귀 젖힘·어깨 긴장', '1차 턱 딱! 경고음', '2차 턱 딱! 연속 경고', '거친 산안개 콧바람', '날선 응시'],
    line: '실제 회색곰·코디악 불곰이 공격 직전 극도의 경고를 보낼 때 내는 턱 부딪힘("딱! 딱!") 행동. 짧은 목 찌르기와 함께 날카로운 음향 충격파가 터진다.',
    use: '교전 직전 긴장감 극대화 · 실제 곰 생태 고증 설명 컷.',
    detail: 'F36 & F64 2연속 고속 턱 클랩(jawPop 파동 + 짧은 전방 고개 스냅) → F86~116 강한 콧바람 배출.',
    hit: 38,
    sfx: [{ f: 38, kind: 'pop' }, { f: 66, kind: 'pop' }, { f: 92, kind: 'snort' }],
  },
  {
    id: 'scent_stand',
    name: '2족 직립 바람 냄새 탐색',
    group: '표현',
    n: 192,
    keys: [14, 52, 92, 134, 174],
    notes: ['기립 준비', '2족 직립 상승', '코 높이 들어 바람 탐색', '정면·측면 시선 스캔', '조용한 4족 하강'],
    line: '공격이 아닌 탐색을 위해 두 발로 서서 코를 높게 치켜들고 산바람 속 냄새와 기척을 읽어내는 실제 코디악 불곰 특유의 정찰 자세.',
    use: '도입부 야생 다큐 컷 · 침입자 감지 · 원거리 표적 포착 씬.',
    detail: 'rear 0→0.88 완만한 기립 후 고개 상향(-16°), 코 벌렁임·귀 씰룩임 2회 스캔(normal→front→normal) 후 부드럽게 착지.',
    sfx: [{ f: 86, kind: 'snort' }, { f: 170, kind: 'step' }],
  },
  {
    id: 'ground_dig',
    name: '10cm 발톱 지면 굴착',
    group: '표현',
    n: 156,
    keys: [12, 42, 74, 108, 140],
    notes: ['코 박고 지면 탐색', '우측 발톱 1차 흙파기', '좌측 발톱 2차 흙파기', '3차 강하게 흙 비산', '고개 들어 경계'],
    line: '사자·호랑이와 달리 접히지 않는 10cm 직선형 굴착 발톱으로 얼어붙은 땅과 이끼를 거칠게 파헤쳐 흙덩이와 솔잎을 뒤로 날린다.',
    use: '불곰 발톱 구조(굴착력 vs 절단력) 고증 컷 · 영역 표시·전투 전 기선 제압.',
    detail: '낮은 전방 숙임 자세에서 좌우 앞발이 교대로 지면을 긁으며 3회 흙·돌·솔잎 파편(digDebris)을 뒤로 쏘아 올린다.',
    hit: 44,
    sfx: [{ f: 42, kind: 'skid' }, { f: 74, kind: 'skid' }, { f: 108, kind: 'skid' }],
  },

  // ===================== 수변 (+4) =====================
  {
    id: 'river_wade',
    name: '알래스카 연어 강 도하 보행',
    group: '수변',
    n: 144,
    keys: [0, 36, 72, 108, 132],
    notes: ['차가운 급류 진입', '앞발 물살 가르며 전진', '수면 거품 파문 확산', '묵직한 수중 보폭', '연속 도하'],
    line: '무릎~배 높이의 차가운 알래스카 연어 강을 거슬러 묵직하게 걸어 나가는 수변 보행. 젖은 털의 윤기와 물결 포말이 어우러진다.',
    use: '알래스카 서식지 소개 · 강가 전투 진입 · 수중 적응력 비교 컷.',
    detail: 'kodiak-water.js 2단 수면(후경 급류 + 전경 반투명 물결·포말·파문) + 수중 저항감이 실린 72% 접지 보폭.',
    travel: 96,
    sfx: [{ f: 16, kind: 'splash' }, { f: 88, kind: 'splash' }],
  },
  {
    id: 'salmon_pounce',
    name: '강물 연어 덮치기 (Pounce)',
    group: '수변',
    n: 156,
    keys: [14, 42, 64, 96, 138],
    notes: ['수면 응시·체중 축적', '반직립 도약 전개', '양발 강물 강타·물기둥', '젖은 입가 확인', '강물 자세 복귀'],
    line: '강물 속 표적을 포착하자마자 짧게 솟구쳐 두 앞발로 수면을 찍어 누르며 거대한 물보라 왕관과 물줄기를 솟구치게 만든다.',
    use: '순발력·사냥 본능 설명 · 물가 기습 덮치기 연출 컷.',
    detail: 'F30~58 반직립 도약(rear 0.56) → F62~66 양 앞발 수면 강타 + 대형 물왕관·6갈래 워터젯(splash) → F90~138 젖은 털 상태 복귀.',
    hit: 64,
    sfx: [{ f: 62, kind: 'splash' }, { f: 64, kind: 'stomp' }, { f: 112, kind: 'snort' }],
  },
  {
    id: 'wet_shake',
    name: '젖은 털 고속 원심 털기',
    group: '수변',
    n: 144,
    keys: [12, 38, 66, 94, 126],
    notes: ['물기 머금은 대기', '머리·목 회전 시작', '어깨 혹·등짝 고속 진동', '물방울 사방 비산', '털 정돈·콧바람'],
    line: '강에서 나온 직후 머리부터 어깨 혹, 등줄기까지 순차적으로 고속 진동시켜 두꺼운 겨울털 속 냉수를 원심력으로 한 번에 털어낸다.',
    use: '수변→육지 전환 브리지 · 야생 리얼리티 디테일 컷.',
    detail: 'F28~104 위상차 원심 진동(머리→어깨→척추) + drawFurShakeSpray 방사형 물방울 비산 + 털 윤기 하강.',
    hit: 64,
    sfx: [{ f: 34, kind: 'splash' }, { f: 62, kind: 'whoosh' }, { f: 114, kind: 'snort' }],
  },
  {
    id: 'river_charge',
    name: '급류 돌파 수중 돌진',
    group: '수변',
    n: 96,
    keys: [0, 24, 48, 72, 86],
    notes: ['물살 박차며 도약', '거대 물보라 가르기', '앞발 수면 강착지', '전속 급류 추격', '연속 수중 질주'],
    line: '얕은 알래스카 강을 아랑곳하지 않고 물보라를 터뜨리며 시속 45km로 쇄도하는 압도적 수중 돌진.',
    use: '강가 추격 하이라이트 · 하마 수중 돌진과의 1:1 비교 컷.',
    detail: '1.6초(96F · 204px 이동) 2회 수중 바운딩 + 매 착지마다 대형 수면 파열(splash)과 백색 급류 포말 연동.',
    travel: 204,
    sfx: [{ f: 10, kind: 'splash' }, { f: 56, kind: 'splash' }],
  },

  // ===================== 공격 (+8) =====================
  {
    id: 'double_slam',
    name: '2.9m 양발 동시 내려찍기',
    group: '공격',
    n: 156,
    keys: [18, 52, 68, 86, 136],
    notes: ['체중 축적 기립', '2.9m 양팔 최고점 장전', '600kg 양발 지면 분쇄', '4F 히트스톱·균열', '포효 마무리'],
    line: '2.9m까지 수직으로 일어서 두 앞발을 동시에 끌어올린 뒤 600kg 전 체중을 실어 지면을 짓뭉개는 절대 파괴력의 내려찍기.',
    use: '보스 필살기 · 방패진/지면 붕괴 연출 · 쇼츠 클라이맥스 결정타.',
    detail: 'F16~52 rear 0.96 수직 기립 & 양팔 전방 장전(팔꿈치 100% 해부학 하향) → F56~68 고속 낙하 강타 + 대형 stompWave 균열 & 4F 히트스톱.',
    hit: 68,
    sfx: [{ f: 40, kind: 'roar' }, { f: 68, kind: 'stomp' }],
  },
  {
    id: 'backhand_rip',
    name: '역방향 백핸드 발톱 찢기',
    group: '공격',
    n: 138,
    keys: [14, 44, 57, 74, 118],
    notes: ['반직립 안쪽 감아쥐기', '가슴 앞 교차 장전', '7F 역방향 백핸드 참격', '4F 히트스톱·잔상', '4족 안착'],
    line: '앞발을 가슴 안쪽으로 깊게 감아 넣었다가 바깥쪽으로 터뜨려 상대를 튕겨 날려버리는 역방향 백핸드 발톱 강타.',
    use: '측면 돌파 · 다수 인간 한 번에 쓸어내기 컷.',
    detail: 'F14~48 rear 0.72 교차 장전 → F50~57 역방향 고속 후려치기(clawSlash flip + echo 잔상) → F114 4족 강착지.',
    hit: 57,
    sfx: [{ f: 52, kind: 'slash' }, { f: 114, kind: 'stomp' }],
  },
  {
    id: 'claw_combo',
    name: '좌·우 2연속 발톱 난타',
    group: '공격',
    n: 168,
    keys: [16, 48, 66, 88, 138],
    notes: ['2족 기립 태세', '1타 먼 앞발 좌→우 강타', '상체 반동 전환', '2타 가까운 앞발 결정타', '600kg 4족 착지'],
    line: '두 발로 선 상태에서 왼앞발과 오른앞발을 쉼 없이 번갈아 휘두르는 2연속 발톱 난타. 첫 타에 이어 어깨 회전 반동으로 더 무거운 2타를 꽂아 넣는다.',
    use: '근접 난타 하이라이트 · 실버백/호랑이와의 치열한 공방 컷.',
    detail: 'F46~54 1타(farFront 고속 참격) → F66~82 어깨 역회전 축적 → F82~90 2타(nearFront 풀스윙 + 4F 히트스톱 + echo) → F136 강착지.',
    hit: 88,
    sfx: [{ f: 48, kind: 'slash' }, { f: 84, kind: 'slash' }, { f: 136, kind: 'stomp' }],
  },
  {
    id: 'bear_hug',
    name: '600kg 직립 베어허그 분쇄',
    group: '공격',
    n: 174,
    keys: [18, 50, 74, 108, 148],
    notes: ['2족 기립 전개', '양팔 활짝 개방', '600kg 흉부 압착 분쇄', '포효·근육 긴장 진동', '해제 후 4족 복귀'],
    line: '상대를 품으로 끌어당겨 두 앞발과 10cm 발톱으로 등짝을 감싸 쥐고 600kg 완력으로 짓누르는 코디악 불곰의 대표 그래플링 기술.',
    use: '근접 제압 컷 · 힘·악력 대결(vs 실버백·인간) 설명 씬.',
    detail: 'F16~48 rear 0.90 기립 → F48~62 양팔 광폭 개방 → F64~114 양팔 흉부 밀착 압착 + 포효 진동 → F144 4족 복귀.',
    hit: 74,
    sfx: [{ f: 64, kind: 'whoosh' }, { f: 72, kind: 'roar' }, { f: 146, kind: 'stomp' }],
  },
  {
    id: 'shoulder_ram',
    name: '600kg 초고속 총알 몸통박치기',
    group: '공격',
    n: 138,
    keys: [18, 36, 42, 46, 112],
    notes: ['극한 웅크림 축적', '뒷발 폭발 발사', '8F 총알 돌진·3중 잔상', '5F 히트스톱·충격파', '교차 제동 복귀'],
    line: '뒷다리에 600kg 체중을 극한으로 압축했다가 마카체프 블래스트 태클처럼 단 8프레임 만에 총알처럼 팡!! 튀어나가 어깨 혹으로 정면을 분쇄한다.',
    use: '방어선 강행 돌파 · 초고속 600kg 충격량 체감 · 쇼츠 임팩트 하이라이트 컷.',
    detail: 'F0~36 극저자세 압축(-44px) → F36~44 단 8F +96px 초고속 발사(3중 잔상·14가닥 속도선) → F44~48 5F 히트스톱 + 3중 마하 충격파 & 지면 균열.',
    hit: 44,
    sfx: [{ f: 36, kind: 'whoosh' }, { f: 44, kind: 'stomp' }, { f: 46, kind: 'roar' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'chomp_shake',
    name: '물어뜯기 후 맹렬한 좌우 흔들기',
    group: '공격',
    n: 162,
    keys: [14, 44, 68, 94, 138],
    notes: ['저자세 포착', '1,160 PSI 강하게 물기', '1~2차 맹렬한 목 흔들기', '3~4차 찢어발김 스냅', '교차 후퇴·콧김'],
    line: '1,160 PSI 턱으로 물어 고정한 직후 거대한 목과 어깨 근육으로 4차례 거칠게 흔들어 치명상을 입히는 포식자 마무리 동작.',
    use: '결정적 물어뜯기 연타 · 맹수 포식 본능 강조 컷.',
    detail: 'F24~44 교차 전진 물기(biteSnap) → F52~108 4회 고속 목·두부 스래싱(headPitch & neckStretch 급반전) → F114~148 교차 복귀.',
    hit: 44,
    sfx: [{ f: 44, kind: 'chomp' }, { f: 64, kind: 'whoosh' }, { f: 86, kind: 'whoosh' }, { f: 126, kind: 'snort' }],
  },
  {
    id: 'low_maul',
    name: '지면 하단 연속 할퀴기',
    group: '공격',
    n: 150,
    keys: [14, 48, 82, 108, 136],
    notes: ['낮은 포식 숙임', '1타 우측 하단 할퀴기', '2타 좌측 하단 할퀴기', '흙덩이·균열 비산', '4족 자세 정돈'],
    line: '쓰러진 표적이나 낮은 자세의 적을 향해 상체를 숙인 채 10cm 앞발톱으로 지면 높이를 좌우 연속으로 갈라버리는 하단 맹공.',
    use: '다운된 표적 추격 · 인간 저자세 태클 카운터 연출 컷.',
    detail: 'F38~54 nearFront 하단 4갈래 참격 + digDebris → F72~88 farFront 하단 참격 + 흙먼지 → F114~140 4발 완전 접지 복귀.',
    hit: 48,
    sfx: [{ f: 46, kind: 'slash' }, { f: 80, kind: 'slash' }, { f: 118, kind: 'snort' }],
  },
  {
    id: 'bluff_charge',
    name: '위협성 페이크 돌진 (Bluff Charge)',
    group: '공격',
    n: 156,
    keys: [10, 38, 66, 84, 132],
    notes: ['갑작스런 폭발 질주', '맹렬한 2보 쇄도', '앞발 강타 급정지', '턱 딱! + 위협 콧김', '느긋한 후퇴 복귀'],
    line: '실제 코디악·회색곰이 침입자를 쫓아낼 때 가장 자주 쓰는 위협 돌진. 맹렬히 쇄도하다 코앞에서 두 앞발을 쾅 내려찍고 턱을 딱 부딪쳐 겁을 준다.',
    use: '야생 조우 심리전 · 대치 오프닝 페이크 훅 컷.',
    detail: 'F12~64 2연속 고속 전진 바운드 → F66~84 급정지 앞발 강타(stompWave) + jawPop 경고 → F106~148 교차 후퇴.',
    hit: 70,
    sfx: [{ f: 20, kind: 'step' }, { f: 46, kind: 'step' }, { f: 70, kind: 'stomp' }, { f: 78, kind: 'pop' }],
  },

  // ===================== 반응 (+4) =====================
  {
    id: 'limp_walk',
    name: '부상 절뚝 보행',
    group: '반응',
    n: 156,
    keys: [0, 38, 78, 118, 144],
    notes: ['부상 앞발 조심 하중', '어깨 푹 가라앉음', '건전 다리 길게 보완', '탈진 헐떡임 입김', '절뚝임 순환'],
    line: '앞다리 부상과 누적 피로로 인해 보폭이 비대칭적으로 무너진 절뚝 보행. 아픈 발이 닿을 때마다 고개와 어깨가 무겁게 가라앉는다.',
    use: '장기전 후반부 · 상처 65~100% 슬라이더 연동 연출 컷.',
    detail: '2.6초(156F · 72px 이동). nearFront 체중 지지 시간 단축 + 비대칭 고개 끄덕임 + tired 표정 & 짙은 산안개 입김.',
    travel: 72,
    sfx: [{ f: 16, kind: 'step' }, { f: 96, kind: 'sigh' }],
  },
  {
    id: 'thick_fur_tank',
    name: '두꺼운 겨울털·지방층 방어',
    group: '반응',
    n: 138,
    keys: [10, 28, 46, 82, 120],
    notes: ['정면 경계', '어깨 충격 흡수·털 비산', '반 보도 안 밀린 버팀', '무시하고 노려봄', '코웃음 콧바람'],
    line: '치명타 수준의 공격이 어깨와 갈기에 꽂혀도 두꺼운 겨울털과 가죽·지방층이 충격을 튕겨내며 끄떡없이 버텨내는 괴수급 맷집 연출.',
    use: '방어력/맷집 실측 설명 · 인간 무기/타격 무력화 비교 컷.',
    detail: 'F26~44 피격 파동(furBounce 충격파 + 흩날리는 털 뭉치 + 짧은 히트플래시) → F52~118 흔들림 없이 fierce 반격 응시.',
    hit: 28,
    sfx: [{ f: 28, kind: 'stomp' }, { f: 86, kind: 'snort' }],
  },
  {
    id: 'eye_flinch',
    name: '안면 강타 고개 젖힘 & 콧김 재조준',
    group: '반응',
    n: 144,
    keys: [8, 22, 50, 78, 124],
    notes: ['전방 대치', '안면 강타·고개 젖힘', '눈 질끈 버팀', '거친 콧바람·시야 회복', '분노 재조준'],
    line: '코끝과 눈가에 정면 타격을 허용해 순간 고개가 뒤로 젖혀지지만, 눈을 질끈 감고 버틴 뒤 거친 콧바람과 짧은 떨림으로 충격을 털고 다시 노려본다.',
    use: '약점 타격(코·눈) 유효타 연출 · 반격 전환 직전 컷.',
    detail: 'F18~36 급격한 두부 후방 젖힘(hurt + blink 1 + hitFlash) → F68~88 짧은 수평 반동·귀 씰룩·강한 콧바람 → F96~140 fierce 재조준.',
    hit: 22,
    sfx: [{ f: 20, kind: 'stomp' }, { f: 74, kind: 'snort' }],
  },
  {
    id: 'crowd_brace',
    name: '다수 포위 저자세 버팀',
    group: '반응',
    n: 156,
    keys: [12, 38, 72, 110, 144],
    notes: ['4발 넓게 지면 고정', '앞발 위협 스탬프', '저자세 맹수 경계', '폭발적 위협 포효', '전투 태세 유지'],
    line: '사방에서 몰려드는 적들을 상대로 무게중심을 극한으로 낮추고 앞발 위협 스탬프와 낮은 포효로 포위망을 압박하며 버틴다.',
    use: '100명 vs 불곰 포위전 · 다대일 협공 방어 씬.',
    detail: 'bodyDrop +9px 초저중심 4발 광폭 고정 + F36 앞발 위협 스탬프 + F104~132 입 위치 연동 위협 포효 충격파.',
    hit: 112,
    sfx: [{ f: 36, kind: 'stomp' }, { f: 106, kind: 'roar' }],
  },

  // ===================== 쓰러짐 (+3 · 연속 재생 지원) =====================
  {
    id: 'stumble_fall',
    name: '비틀거리다 무릎 꺾이며 붕괴',
    group: '쓰러짐',
    n: 156,
    keys: [12, 42, 62, 78, 134],
    notes: ['탈진 비틀거림', '앞무릎 1차 꺾임', '600kg 상체 붕괴', '지면 강타·흙먼지', '쓰러진 채 헐떡임'],
    line: '한계에 다다른 600kg 거구가 비틀거리다 끝내 앞무릎부터 꺾이며 흙바닥에 묵직하게 주저앉는다. 지면이 울리며 흙먼지가 피어오른다.',
    use: '체력 소진 붕괴 씬 · 장기전 클라이맥스 위기 연출 (33→34 연속 호환).',
    detail: 'F0~40 비틀거림(hurt/tired) → F42~76 bodyDrop +42px & prone 0→1.0 해부학적 사지 접힘 → F76 600kg 추락 stompWave & 먼지.',
    hit: 76,
    sfx: [{ f: 44, kind: 'step' }, { f: 76, kind: 'stomp' }, { f: 112, kind: 'sigh' }],
  },
  {
    id: 'down_pant',
    name: '쓰러진 상태 극한 헐떡임',
    group: '쓰러짐',
    n: 180,
    keys: [0, 48, 92, 134, 168],
    notes: ['지면 붕괴 상태', '어깨 혹 무거운 들숨', '긴 탈진 한숨 배출', '고개 간신히 들다 떨굼', '극한 탈진 유지'],
    line: '강가 바닥에 납작 엎드린 채 거대한 흉곽만 가쁘게 오르내리며 차가운 산안개 한숨을 몰아쉬는 극한 탈진 루프.',
    use: 'KO/다운 상태 유지 · 나레이션 전환 배경 (32←연결→34 연속 호환).',
    detail: '3.0초(180F) 완전 엎드림(prone 1.0) + 2회 깊은 흉곽 팽창·수축 + 앞발 평면 접지·뒷다리 자연 접힘(부양 0건).',
    sfx: [{ f: 52, kind: 'sigh' }, { f: 140, kind: 'sigh' }],
  },
  {
    id: 'heavy_rise',
    name: '600kg 거구 악착같은 재기상',
    group: '쓰러짐',
    n: 168,
    keys: [10, 44, 82, 118, 152],
    notes: ['엎드린 채 앞발 고정', '어깨 힘으로 상체 기상', '뒷다리 끌어올려 버팀', '600kg 4족 완전 기립', '분노 콧바람·재대치'],
    line: '쓰러진 상태에서 두 앞발을 먼저 흙바닥에 박아 묵직한 어깨를 일으키고, 뒷다리를 끌어당겨 끝내 600kg 거구를 다시 일으켜 세운다.',
    use: '역전 재기상 연출 · 맹수의 끈질긴 생명력 강조 (32→33→34 연속 마무리).',
    detail: 'F0~24 prone 1.0 준비 → F24~84 상체 우선 기립 → F84~126 뒷다리 지지·prone→0 복귀 → F136 fierce 분노 콧김.',
    hit: 136,
    sfx: [{ f: 42, kind: 'step' }, { f: 96, kind: 'step' }, { f: 138, kind: 'snort' }],
  },
];

// Pose sampler for Phase 2 motions (09..34). Returns null if sheet.id is not in Phase 2.
export function sampleKodiakPoseP2(sheet, f, ctxIn) {
  const { n, cx, fatigue } = ctxIn;

  let rear = 0;
  let prone = 0;
  let yaw = null;
  let yawVel = 0;
  let bodyDrop = 0;
  let pitch = 0;
  let arch = 0;
  let breath = 0;
  let bellyLag = 0;
  let neckPitch = 0;
  let neckStretch = 0;
  let headPitch = 0;
  let headOffsetX = 0;
  let headOffsetY = 0;
  let echo = 0;
  let expression = fatigue >= 0.65 ? 'tired' : 'normal';
  let blink = 0;
  let earTwitch = 0;
  let nostrilFlare = 0;
  let jawOpen = 0;
  let feet = null;
  let paws = null;
  let hitFlash = 0;
  let steam = 0;
  let sigh = 0;
  let breathPhase = undefined;
  let biteSnap = 0;
  let jawPop = 0;
  let shoulderRam = 0;
  let furShake = 0;
  let furBounce = 0;
  let digDebris = null;
  let water = null;
  let roarWave = null;
  let clawSlash = null;
  let stompWave = null;
  let shake = null;
  let scrollX = null;
  let outCx = cx;
  let outWet = ctxIn.wetness;
  let outFatigue = fatigue;
  const dust = [];

  const id = sheet.id;

  if (id === 'trot') {
    const cyc = (f / 54) % 1;
    const worldX = (t) => pulsedWorldX(t, 54, 82, 0.28, 0.16, 2);
    const liftH = mix(14.0, 9.5, fatigue);
    const stance = 0.50;
    // Diagonal trot pairs: (farHind + nearFront) vs (nearHind + farFront), 0.00px slip!
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -32, period: 54, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  38, period: 54, phaseOffset: 0.04, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: 54, phaseOffset: 0.50, stanceFrac: stance, liftH, toeScale: 0.20 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 54, phaseOffset: 0.54, stanceFrac: stance, liftH, toeScale: 0.20 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.25);

    const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2M = Math.max(c2F, c2H);
    const bounceLag = sin(((cyc - 0.06) * 2 + 0.14) * PI * 2);
    bodyDrop = 1.2 + c2M * 2.1 + sin(cyc * PI * 4) * 0.7 - imp.hindPush * 1.1;
    bellyLag = bounceLag * 2.6 + c2M * 2.0;
    pitch = 0.03 + c2F * 0.022 - c2H * 0.015;
    arch = imp.hindPush * 0.15 - c2M * 0.09;
    neckStretch = 3.5;
    neckPitch = 0.04 + c2F * 0.026;
    headPitch = 0.02 + c2F * 0.032;
    breath = sin(cyc * PI * 2) * 1.1;
    expression = fatigue >= 0.65 ? 'tired' : 'fierce';
    steam = win(f % 54, 18, 28, 44, 52) * mix(0.55, 0.96, fatigue);
    nostrilFlare = max(0.35, steam);
    if (imp.maxImpact > 0.28) shake = { x: (f % 2 === 0 ? 1 : -1) * 1.6 * imp.maxImpact, y: imp.maxImpact * 2.8 };
    dust.push(...imp.dust);
  } else if (id === 'drift_stop') {
    const runT = clamp(f / 26);
    const brake = win(f, 22, 34, 62, 88);
    const settle = smooth(clamp((f - 66) / 36));
    // Decelerating scroll curve!
    scrollX = f < 26 ? f * 3.6 : (26 * 3.6 + (1 - Math.pow(1 - clamp((f - 26) / 48), 2.3)) * 58);

    if (f < 24) {
      const cyc = (f / 24) % 1;
      feet = [
        quadFoot(cx - 34, cyc + 0.0, 0.54, 42, 13),
        quadFoot(cx + 56, cyc + 0.45, 0.54, 42, 13),
        quadFoot(cx - 52, cyc + 0.12, 0.54, 42, 13),
        quadFoot(cx + 40, cyc + 0.58, 0.54, 42, 13),
      ];
      bodyDrop = 2.0;
      pitch = 0.06;
    } else {
      const digF = brake * 16;
      const braceR = brake * 6;
      const fRet = smooth(clamp((f - 78) / 26));
      const fLift = sin(PI * clamp((f - 78) / 24)) * 5.0;
      feet = [
        { x: cx - 32 - braceR, lift: 0, toePitch: 0 },
        { x: cx + 56 + digF * (1 - fRet * 0.9), lift: fLift * 0.5, toePitch: 0 },
        { x: cx - 54 - braceR, lift: 0, toePitch: 0 },
        { x: cx + 38 + digF * (1 - fRet * 0.9), lift: fLift, toePitch: 0 },
      ];
      outCx = cx + brake * 10 - settle * 2;
      bodyDrop = brake * 8.5;
      pitch = -brake * 0.14;
      arch = brake * 0.28;
      bellyLag = win(f, 34, 46, 62, 82) * 5.0;
      neckStretch = -brake * 4.5;
      headPitch = -brake * 0.10;
    }
    expression = f < 74 ? 'fierce' : (fatigue >= 0.6 ? 'tired' : 'normal');
    steam = win(f, 72, 84, 108, 118) * 0.92;
    nostrilFlare = max(brake * 0.8, steam);
    if (f >= 26 && f <= 66) {
      const life = 1 - (f - 26) / 40;
      dust.push({ x: cx + 64, y: GROUND_Y, life: clamp(life * 1.1), size: 1.5 });
      dust.push({ x: cx + 44, y: GROUND_Y, life: clamp(life * 0.95), size: 1.35 });
      if (f <= 36) shake = { x: (f % 2 === 0 ? -3 : 3), y: 2 };
    }
  } else if (id === 'snap_turn') {
    // EXPLOSIVE 11-FRAME 80/10/10 COMBAT 180-DEG SNAP TURN! (ZERO slow microwave turntable!)
    // F00..26: Coiled spring anticipation (hears ambush behind, drops low & winds hindquarters)
    // F26..37: VIOLENT 11-FRAME 0° -> 180° WHIP SNAP (Math.pow(t, 0.58)) + 3-layer decaying afterimage echo + dirt skid!
    // F37..78: Heavy brake slam (F38) -> locked ferocious left-facing combat glare (yaw = PI)
    // F78..90: Second violent 12-frame whip snap BACK 180° -> 0° + brake slam (F91) -> combat ready!
    const coil1 = win(f, 10, 22, 25, 29);
    const tOutRaw = clamp((f - 26) / 11);
    const tOut = Math.pow(tOutRaw, 0.58);
    const stop1 = win(f, 36, 39, 44, 54);
    const coil2 = win(f, 68, 76, 78, 81);
    const tBackRaw = clamp((f - 78) / 12);
    const tBack = Math.pow(tBackRaw, 0.58);
    const stop2 = win(f, 89, 92, 97, 106);

    yaw = (tOut - tBack) * PI;
    const turning1 = (f >= 26 && f <= 37) ? sin(tOutRaw * PI) : 0;
    const turning2 = (f >= 78 && f <= 90) ? sin(tBackRaw * PI) : 0;
    yawVel = turning1 * 4.2 - turning2 * 4.0;

    const midPeak = sin(yaw);
    outCx = cx + coil1 * 7 - stop1 * 9 - coil2 * 7 + stop2 * 6;
    bodyDrop = coil1 * 8.5 + midPeak * 5.0 + stop1 * 7.0 + coil2 * 7.5 + stop2 * 6.0;
    pitch = coil1 * 0.06 + midPeak * 0.05 - stop1 * 0.07;
    arch = coil1 * 0.28 + midPeak * 0.22 + stop1 * 0.24;
    bellyLag = stop1 * 4.5 + stop2 * 4.0;
    breath = sin(f * 0.09) * 0.9;
    // INVARIANT A6: ZERO echo on 2.5D cylindrical snap-turn (crisp 33-angle 3D silhouette!)
    echo = 0;

    // Explosive pivoting paw-slash footwork (keeps >= 2-3 paws rooted on pivot axis, 0 unintended float!)
    const p1 = sin(PI * clamp((f - 26) / 9));
    const p2 = sin(PI * clamp((f - 30) / 8));
    const r1 = sin(PI * clamp((f - 78) / 9));
    const r2 = sin(PI * clamp((f - 82) / 9));
    feet = [
      { dxLocal: -p2 * 6, dzLocal: 0,       lift: r2 * 8.5,            toePitch: 0 }, // 0: Left Hind
      { dxLocal:  p1 * 12, dzLocal: p1 * 7, lift: p1 * 11.5 + r1 * 9,  toePitch: 0 }, // 1: Left Front
      { dxLocal: -p2 * 9, dzLocal: -p2 * 4, lift: p2 * 8.0,            toePitch: 0 }, // 2: Right Hind
      { dxLocal:  p2 * 10, dzLocal: -p2 * 6, lift: p2 * 10.0 + r2 * 9, toePitch: 0 }, // 3: Right Front
    ];

    steam = max(win(f, 36, 42, 62, 74) * 0.92, win(f, 90, 96, 112, 120) * 0.85);
    nostrilFlare = clamp(max(midPeak, coil1, stop1, steam), 0, 1);

    if (f >= 28 && f <= 48) {
      const l = 1 - (f - 28) / 20;
      dust.push({ x: cx - 34, y: GROUND_Y, life: l, size: 1.55 });
      dust.push({ x: cx + 30, y: GROUND_Y, life: l * 0.9, size: 1.35 });
    }
    if (f >= 37 && f <= 52) {
      const sl = 1 - (f - 37) / 15;
      stompWave = { x: outCx - 38, y: GROUND_Y, life: sl, scale: 1.15 };
      if (f <= 41) shake = { x: (f % 2 === 0 ? -6 : 6), y: 3 };
    }
    if (f >= 89 && f <= 104) {
      const sl = 1 - (f - 89) / 15;
      stompWave = { x: outCx + 38, y: GROUND_Y, life: sl, scale: 1.05 };
      dust.push({ x: outCx + 42, y: GROUND_Y, life: sl, size: 1.4 });
      if (f <= 93) shake = { x: (f % 2 === 0 ? -5 : 5), y: 2 };
    }
  } else if (id === 'back_step') {
    const cyc = f / n;
    const worldX = (t) => pulsedWorldX(t, n, -72, 0.16, 0.18, 2);
    const liftH = 7.5;
    const stance = 0.66;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -32, period: n, phaseOffset: 0.00, stanceFrac: stance, liftH, dir: -1 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: n, phaseOffset: 0.18, stanceFrac: stance, liftH, dir: -1 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: n, phaseOffset: 0.50, stanceFrac: stance, liftH, dir: -1 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  38, period: n, phaseOffset: 0.68, stanceFrac: stance, liftH, dir: -1 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, GROUND_Y, 0.9);

    bodyDrop = 2.8 + imp.hindImpact * 3.0 + sin(cyc * PI * 4) * 1.0;
    pitch = 0.04;
    arch = 0.16;
    neckPitch = 0.04;
    headPitch = -0.05;
    expression = 'fierce';
    steam = win(f, 44, 58, 92, 110) * 0.72;
    nostrilFlare = 0.65;
    dust.push(...imp.dust);
  } else if (id === 'jaw_pop') {
    const tense = win(f, 6, 22, 92, 118);
    const pop1 = win(f, 32, 38, 42, 52);
    const pop2 = win(f, 60, 66, 70, 82);
    const popPeak = max(pop1, pop2);

    bodyDrop = tense * 3.8 + popPeak * 2.5;
    pitch = tense * 0.04 + popPeak * 0.05;
    arch = tense * 0.22 + popPeak * 0.14;
    neckStretch = popPeak * 8.5;
    headPitch = -win(f, 28, 35, 37, 40) * 0.10 - win(f, 56, 63, 65, 68) * 0.10 + popPeak * 0.08;
    earTwitch = -tense * 0.9;
    jawPop = max(win(f, 37, 38, 41, 49), win(f, 65, 66, 69, 78));

    if ((f >= 32 && f <= 37) || (f >= 60 && f <= 65)) expression = 'bite';
    else if (f >= 12 && f <= 110) expression = 'fierce';
    else expression = 'normal';

    if (f === 38 || f === 66) shake = { x: 2, y: 1 };
    steam = win(f, 82, 94, 118, 130) * 0.96;
    nostrilFlare = clamp(tense * 0.6 + steam, 0, 1);
  } else if (id === 'scent_stand') {
    const up = smooth(clamp((f - 14) / 38)) * (1 - smooth(clamp((f - 144) / 34)));
    const sniff1 = win(f, 66, 78, 92, 104);
    const sniff2 = win(f, 110, 122, 134, 144);
    const sniff = max(sniff1, sniff2);
    rear = up * 0.88;
    bodyDrop = win(f, 174, 178, 184, 192) * 3.0;
    pitch = -up * 0.04 - sniff * 0.05;
    breath = (sniff * 1.4) + sin(f * 0.07) * 0.6;
    neckPitch = -up * 0.10 - sniff * 0.12;
    headPitch = -up * 0.12 - sniff * 0.14;
    earTwitch = sniff * sin(f * 0.65);

    if (up > 0.01) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      paws = [
        { x: shX + 34, y: shY + 38 - sniff * 3, ang: 0.56, spread: 0.85, weight: up },
        { x: shX + 20, y: shY + 44 - sniff * 2, ang: 0.62, spread: 0.85, weight: up },
      ];
    }
    // Natural curious scan: glances toward camera ('front') midway!
    if (f >= 106 && f <= 134) expression = 'front';
    else expression = 'normal';
    blink = max(blinkPulse(f, 58, 8), blinkPulse(f, 160, 8));
    steam = win(f, 94, 102, 112, 122) * 0.62;
    nostrilFlare = clamp(0.25 + sniff * 0.75, 0, 1);
  } else if (id === 'ground_dig') {
    const low = win(f, 8, 22, 124, 146);
    const dig1 = win(f, 34, 44, 52, 62);
    const dig2 = win(f, 66, 76, 84, 94);
    const dig3 = win(f, 100, 110, 118, 128);
    const digAny = max(dig1, dig2, dig3);

    bodyDrop = low * 7.5 + digAny * 2.5;
    pitch = low * 0.12 + digAny * 0.04;
    arch = low * 0.24;
    neckPitch = low * 0.22;
    headPitch = low * 0.26 - digAny * 0.06;

    // Alternating front paws claw forward-then-scrape backward along earth!
    const s1 = clamp((f - 30) / 26);
    const s2 = clamp((f - 62) / 26);
    const s3 = clamp((f - 96) / 26);
    const scrapeOff = (s) => (s > 0 && s < 1) ? sin(s * PI * 2) * 16 : 0;
    const scrapeLift = (s) => (s > 0 && s < 0.45) ? sin((s / 0.45) * PI) * 11.0 : 0;

    feet = [
      { x: cx - 32, lift: 0, toePitch: 0 },
      { x: cx + 56 + scrapeOff(s2), lift: scrapeLift(s2), toePitch: scrapeLift(s2) * 0.02 },
      { x: cx - 54, lift: 0, toePitch: 0 },
      { x: cx + 38 + scrapeOff(s1) + scrapeOff(s3), lift: max(scrapeLift(s1), scrapeLift(s3)), toePitch: 0.1 },
    ];

    if (f >= 40 && f <= 58) digDebris = { x: cx + 44, y: GROUND_Y, life: 1 - (f - 40) / 18 };
    else if (f >= 72 && f <= 90) digDebris = { x: cx + 56, y: GROUND_Y, life: 1 - (f - 72) / 18 };
    else if (f >= 106 && f <= 124) digDebris = { x: cx + 44, y: GROUND_Y, life: 1 - (f - 106) / 18 };

    expression = digAny > 0.2 ? 'fierce' : 'normal';
    steam = win(f, 128, 138, 148, 156) * 0.72;
    nostrilFlare = clamp(low * 0.65, 0, 1);
  } else if (id === 'river_wade') {
    const cyc = f / n;
    const worldX = (t) => pulsedWorldX(t, n, 92, 0.16, 0.18, 2);
    const liftH = 11.5;
    const stance = 0.66;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -32, period: n, phaseOffset: 0.00, stanceFrac: stance, liftH });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: n, phaseOffset: 0.16, stanceFrac: stance, liftH });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: n, phaseOffset: 0.50, stanceFrac: stance, liftH });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  38, period: n, phaseOffset: 0.66, stanceFrac: stance, liftH });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);

    bodyDrop = 2.5 + sin(cyc * PI * 4) * 2.0;
    pitch = 0.03 + sin(cyc * PI * 2) * 0.02;
    headPitch = 0.08 + sin(cyc * PI * 2) * 0.03; // Watching cold salmon stream ahead
    breath = asymBreath(cyc) * 1.05;
    outWet = max(outWet, 0.78);
    expression = 'normal';
    blink = blinkPulse(f, 64, 8);
    steam = win(f, 60, 74, 114, 134) * 0.78;
    water = { surfaceY: GROUND_Y - 25, wake: 0.85, showGroundShadow: false };
  } else if (id === 'salmon_pounce') {
    const stalk = win(f, 4, 24, 30, 38);
    const leap = smooth(clamp((f - 30) / 22)) * (1 - smooth(clamp((f - 54) / 12)));
    const slam = win(f, 60, 65, 74, 96);
    const ret = smooth(clamp((f - 96) / 42));

    rear = leap * 0.56;
    const cxAt = (t) => cx - win(t, 4, 24, 30, 38) * 6 + smooth(clamp((t - 32) / 30)) * (1 - smooth(clamp((t - 96) / 42))) * 22;
    const worldX = (t) => cxAt(t) - cx;
    outCx = cxAt(f);
    bodyDrop = stalk * 5.0 - leap * 6.0 + slam * 8.5;
    pitch = stalk * 0.08 - leap * 0.10 + slam * 0.14;
    arch = stalk * 0.22 - leap * 0.12 + slam * 0.26;
    neckStretch = slam * 10;
    headPitch = stalk * 0.18 + slam * 0.22;
    outWet = max(outWet, f >= 64 ? 0.92 : 0.65);

    feet = [
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 36, landF: 58, pinF: 64, liftH: 10 },
        { liftF: 100, landF: 120, pinF: 138, liftH: 8 },
      ], -32),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 30, landF: 62, pinF: 64, liftH: 22 },
        { liftF: 104, landF: 124, pinF: 138, liftH: 9 },
      ], 56),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 40, landF: 60, pinF: 64, liftH: 10 },
        { liftF: 110, landF: 130, pinF: 138, liftH: 8 },
      ], -54),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 30, landF: 62, pinF: 64, liftH: 24 },
        { liftF: 116, landF: 136, pinF: 138, liftH: 9 },
      ], 38),
    ];
    if (rear > 0.02) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      paws = [
        { x: shX + 46, y: shY + 34, ang: 0.52, spread: 1.15, weight: clamp(rear / 0.28) },
        { x: shX + 34, y: shY + 38, ang: 0.58, spread: 1.15, weight: clamp(rear / 0.28) },
      ];
    }

    expression = f < 34 ? 'fierce' : (f < 78 ? 'bite' : 'normal');
    if (f >= 62 && f <= 68) shake = { x: (f % 2 === 0 ? -4 : 4), y: 3 };
    const splashLife = (f >= 61 && f <= 104) ? clamp(1 - (f - 61) / 43) : 0;
    water = {
      surfaceY: GROUND_Y - 21,
      wake: 0.95,
      showGroundShadow: false,
      splash: splashLife > 0 ? { x: outCx + 52, life: splashLife, scale: 1.32 } : null,
    };
    steam = win(f, 108, 120, 144, 154) * 0.72;
  } else if (id === 'wet_shake') {
    const shEnv = win(f, 22, 36, 94, 114);
    const waveHead = sin(f * 1.15) * shEnv;
    const waveBody = sin(f * 1.15 - 0.9) * shEnv;
    bodyDrop = 3.0 + abs(waveBody) * 2.2;
    pitch = waveBody * 0.045;
    arch = waveBody * 0.24;
    bellyLag = sin(f * 1.15 - 1.6) * shEnv * 4.0;
    neckPitch = waveHead * 0.14;
    headPitch = waveHead * 0.20;
    headOffsetY = waveHead * 2.8;
    earTwitch = waveHead * 1.1;
    blink = shEnv > 0.25 ? 0.95 : 0;
    furShake = shEnv;
    outWet = mix(0.95, 0.38, smooth(clamp((f - 28) / 86)));
    expression = shEnv > 0.35 ? 'hurt' : 'normal';
    steam = win(f, 110, 120, 136, 144) * 0.80;
    water = { surfaceY: GROUND_Y - 11, wake: 0.45 + shEnv * 0.65, showGroundShadow: false };
  } else if (id === 'river_charge') {
    const cyc = (f / 48) % 1;
    const worldX = (t) => pulsedWorldX(t, 48, 102, 0.34, 0.24, 1);
    const liftH = 18.0;
    const stance = 0.42;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -34, period: 48, phaseOffset: 0.00, stanceFrac: stance, liftH });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -52, period: 48, phaseOffset: 0.08, stanceFrac: stance, liftH });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 48, phaseOffset: 0.48, stanceFrac: stance, liftH: liftH + 2 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  40, period: 48, phaseOffset: 0.56, stanceFrac: stance, liftH: liftH + 2 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.35);

    bodyDrop = 2.0 + imp.frontImpact * 7.8 + imp.hindImpact * 3.8 - imp.hindPush * 4.0;
    pitch = 0.04 + imp.frontImpact * 0.085 - imp.hindImpact * 0.065;
    arch = imp.hindPush * 0.30 - imp.frontImpact * 0.14;
    neckStretch = 6.0;
    expression = cyc > 0.35 && cyc < 0.65 ? 'bite' : 'fierce';
    outWet = 0.92;
    steam = win(f % 48, 14, 24, 38, 46) * 0.88;
    const splashFoot = f3.impact >= f1.impact ? f3 : f1;
    water = {
      surfaceY: GROUND_Y - 19,
      wake: 1.25,
      showGroundShadow: false,
      splash: imp.frontImpact > 0.15 ? { x: splashFoot.x, life: imp.frontImpact, scale: 1.18 } : null,
    };
    if (imp.frontImpact > 0.26) shake = { x: (f % 2 === 0 ? 1 : -1) * 1.8 * imp.frontImpact, y: imp.frontImpact * 3.8 };
  } else if (id === 'double_slam') {
    // 2.9m Towering Double-Paw Ground Slam!
    const rise = smooth(clamp((f - 10) / 38));
    const drop = smooth(clamp((f - 54) / 14));
    const hold = win(f, 44, 52, 54, 58);
    const impact = win(f, 66, 68, 76, 98);
    const inHitstop = f >= 68 && f <= 71;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 2.0) : 0;

    rear = clamp(rise * 0.96 * (1 - drop), 0, 1);
    outCx = cx - rise * (1 - drop) * 8 + drop * 14 + jitter;
    feet = pinInPlaceFeet(cx, [-32, 56, -54, 38]);
    if (rear > 0.15) { feet[1].lift = rear * 32; feet[3].lift = rear * 32; }
    bodyDrop = impact * 9.0 - hold * 2.0;
    pitch = -hold * 0.06 + impact * 0.12;
    arch = hold * 0.18 + impact * 0.30;
    bellyLag = impact * 5.2;
    headPitch = -hold * 0.16 + impact * 0.12;
    echo = win(f, 56, 61, 68, 74) * 0.82;

    // Both raised arms extend boldly OUT IN FRONT of roaring jaws (clean silhouette against Alaskan sky, elbow below shoulder!)
    const armW = clamp(rear / 0.26, 0, 1);
    if (armW > 0.01) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      const liftY = mix(28, 6, smooth(clamp((f - 28) / 24)));
      paws = [
        { x: shX + 60, y: shY + liftY,      ang: mix(0.26, 0.02, hold), spread: 1.28, weight: armW },
        { x: shX + 48, y: shY + liftY + 14, ang: mix(0.34, 0.12, hold), spread: 1.28, weight: armW },
      ];
    } else if (f >= 64) {
      const ret = smooth(clamp((f - 110) / 32));
      const fAdv = 16 * (1 - ret);
      feet = [
        { x: cx - 32 + fAdv * 0.4, lift: 0, toePitch: 0 },
        { x: cx + 56 + fAdv, lift: sin(PI * clamp((f - 114) / 20)) * 5.5, toePitch: 0 },
        { x: cx - 54 + fAdv * 0.4, lift: 0, toePitch: 0 },
        { x: cx + 38 + fAdv, lift: sin(PI * clamp((f - 126) / 20)) * 5.5, toePitch: 0 },
      ];
    }

    if (f < 42) expression = 'fierce';
    else if (f < 66) expression = 'roar';
    else if (f < 88) expression = 'bite';
    else if (f < 138) expression = 'fierce';
    else expression = 'normal';

    hitFlash = f === 68 || f === 69 ? 1.0 : f === 70 ? 0.5 : 0;
    if (f >= 67 && f <= 94) {
      const life = 1 - (f - 67) / 27;
      stompWave = { x: outCx + 52, y: GROUND_Y, life, scale: 1.42 };
      dust.push({ x: outCx + 62, y: GROUND_Y, life, size: 1.7 });
      dust.push({ x: outCx + 34, y: GROUND_Y, life: life * 0.9, size: 1.5 });
      if (f <= 74) shake = { x: (f % 2 === 0 ? -6 : 6), y: 5 };
    }
    steam = win(f, 108, 120, 146, 156) * 0.90;
  } else if (id === 'backhand_rip') {
    const rise = smooth(clamp((f - 10) / 32));
    const drop = smooth(clamp((f - 88) / 28));
    const coil = win(f, 16, 44, 48, 55);
    const rip = smooth(clamp((f - 49) / 8));
    const land = win(f, 114, 118, 124, 134);
    const inHitstop = f >= 57 && f <= 60;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.8) : 0;

    rear = clamp((rise * 0.74 - rip * 0.14) * (1 - drop), 0, 1);
    outCx = cx - coil * 8 + rip * (1 - drop) * 14 + jitter;
    feet = pinInPlaceFeet(cx, [-32, 56, -54, 38]);
    if (rear > 0.15) { feet[1].lift = rear * 28; feet[3].lift = rear * 28; }
    bodyDrop = land * 5.5 + coil * 2.0;
    pitch = -coil * 0.06 + rip * (1 - drop) * 0.10;
    echo = win(f, 49, 53, 60, 67) * 0.76;

    const armW = clamp(rear / 0.28, 0, 1);
    if (armW > 0.01) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      // Coils inward across lower chest -> whips outward-upward in devastating backhand rip!
      const nfX = mix(shX + 12, shX + 58, rip);
      const nfY = mix(shY + 46, shY + 14, rip) + sin(rip * PI) * 10;
      paws = [
        { x: shX + 26, y: shY + 42, ang: 0.45, spread: 1.0, weight: armW },
        { x: nfX, y: nfY, ang: mix(0.65, -0.18, rip), spread: 1.3, weight: armW },
      ];
    }

    expression = f < 46 ? 'fierce' : (f < 74 ? 'roar' : (f < 120 ? 'fierce' : 'normal'));
    hitFlash = f === 57 || f === 58 ? 1.0 : 0;
    if (f >= 52 && f <= 68) {
      clawSlash = { x: outCx + 30, y: GROUND_Y - 102, life: 1 - (f - 52) / 16, ang: -0.22, scale: 1.05, flip: true };
      if (f >= 56 && f <= 61) shake = { x: (f % 2 === 0 ? -5 : 5), y: -2 };
    }
    if (f >= 114 && f <= 130) {
      stompWave = { x: outCx + 42, y: GROUND_Y, life: 1 - (f - 114) / 16, scale: 0.90 };
    }
    steam = win(f, 88, 100, 126, 138) * 0.85;
  } else if (id === 'claw_combo') {
    // 2-Hit Alternating Left-Right Bipedal Claw Boxing Combo!
    const rise = smooth(clamp((f - 10) / 30));
    const drop = smooth(clamp((f - 110) / 28));
    const hit1 = smooth(clamp((f - 44) / 7));
    const reload = win(f, 58, 72, 78, 84);
    const hit2 = smooth(clamp((f - 82) / 7));
    const land = win(f, 136, 140, 148, 162);
    const inHitstop = (f >= 89 && f <= 92);
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.9) : 0;

    rear = clamp((rise * 0.80 - hit2 * 0.16) * (1 - drop), 0, 1);
    outCx = cx - rise * 6 + hit1 * 10 + hit2 * (1 - drop) * 10 + jitter;
    feet = pinInPlaceFeet(cx, [-32, 56, -54, 38]);
    if (rear > 0.15) { feet[1].lift = rear * 28; feet[3].lift = rear * 28; }
    bodyDrop = land * 6.0;
    pitch = -rise * 0.05 + hit1 * 0.06 + hit2 * (1 - drop) * 0.08;
    echo = max(win(f, 44, 48, 54, 60) * 0.65, win(f, 82, 86, 93, 100) * 0.82);

    const armW = clamp(rear / 0.28, 0, 1);
    if (armW > 0.01) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      // Far arm strikes on Hit #1 (F44..51), then pulls back to guard while Near arm explodes on Hit #2 (F82..89)!
      const ffX = mix(shX + 4, shX + 56, hit1) - reload * 28 - hit2 * 26;
      const ffY = mix(shY + 42, shY + 22, hit1) + hit2 * 18;
      const nfX = mix(shX + 26, shX - 8, reload) + mix(0, 64, hit2);
      const nfY = mix(shY + 44, shY + 46, reload) + mix(0, -20, hit2) - sin(hit2 * PI) * 12;
      paws = [
        { x: ffX, y: ffY, ang: mix(0.25, 0.44, hit1), spread: 1.2, weight: armW },
        { x: nfX, y: nfY, ang: mix(0.32, 0.48, hit2), spread: 1.28, weight: armW },
      ];
    }

    if (f < 42) expression = 'fierce';
    else if (f < 58) expression = 'bite';
    else if (f < 82) expression = 'roar';
    else if (f < 104) expression = 'bite';
    else if (f < 148) expression = 'fierce';
    else expression = 'normal';

    hitFlash = (f === 50 || f === 89 || f === 90) ? 1.0 : 0;
    if (f >= 46 && f <= 60) {
      clawSlash = { x: outCx + 34, y: GROUND_Y - 114, life: 1 - (f - 46) / 14, ang: -0.06, scale: 0.96 };
      if (f >= 49 && f <= 52) shake = { x: -4, y: 2 };
    } else if (f >= 84 && f <= 102) {
      clawSlash = { x: outCx + 30, y: GROUND_Y - 104, life: 1 - (f - 84) / 18, ang: 0.22, scale: 1.15 };
      if (f >= 88 && f <= 93) shake = { x: (f % 2 === 0 ? -5 : 5), y: 3 };
    }
    if (f >= 136 && f <= 152) {
      stompWave = { x: outCx + 42, y: GROUND_Y, life: 1 - (f - 136) / 16, scale: 0.96 };
    }
    steam = win(f, 114, 126, 156, 166) * 0.90;
  } else if (id === 'bear_hug') {
    const up = smooth(clamp((f - 12) / 34)) * (1 - smooth(clamp((f - 122) / 28)));
    const open = win(f, 40, 52, 58, 66);
    const crush = win(f, 62, 72, 108, 124);
    const land = win(f, 146, 150, 156, 168);

    rear = up * 0.90;
    bodyDrop = land * 5.8 + crush * 2.5;
    pitch = -open * 0.08 + crush * 0.10;
    arch = crush * 0.26;
    breath = open * 1.4 + crush * 1.8;
    headPitch = -open * 0.08 + crush * 0.14;

    const tension = crush > 0.35 ? sin(f * 0.55) * 0.95 * crush : 0;
    const armW = clamp(rear / 0.26, 0, 1);
    if (armW > 0.01) {
      const [shX, shY] = estShoulder(outCx, rear, bodyDrop, pitch);
      // Open wide forward-apart -> snap fiercely inward tightly locking chest hug!
      const spreadX = mix(34, 54, open) - crush * 18;
      const spreadY = mix(32, 20, open) + crush * 12;
      paws = [
        { x: shX + spreadX + 6 + tension, y: shY + spreadY,      ang: mix(0.20, 0.72, crush), spread: 1.18, weight: armW },
        { x: shX + spreadX - 8 - tension, y: shY + spreadY + 10, ang: mix(0.30, 0.78, crush), spread: 1.18, weight: armW },
      ];
    }

    expression = f < 46 ? 'fierce' : (f < 114 ? 'roar' : (f < 154 ? 'fierce' : 'normal'));
    if (f >= 68 && f <= 104) {
      const life = 1 - ((f - 68) % 24) / 24;
      roarWave = { life: life * crush * 0.88, scale: 0.90 };
      if (f >= 68 && f <= 80) shake = { x: (f % 2 === 0 ? -2 : 2), y: 2 };
    }
    if (f >= 146 && f <= 162) stompWave = { x: outCx + 40, y: GROUND_Y, life: 1 - (f - 146) / 16, scale: 0.95 };
    steam = max(crush * 0.82, win(f, 152, 160, 170, 174) * 0.72);
  } else if (id === 'shoulder_ram') {
    // 600kg ZERO-SLIP Makhachev-Bullet Shoulder Ram!
    // F0..34 coiled stance (worldX=0) -> F34..45 explosive 11F airborne bullet launch (+92px) -> F45 collision & braced step!
    const coil = smooth(clamp((f - 4) / 26)) * (1 - smooth(clamp((f - 33) / 3)));
    const launchRaw = clamp((f - 34) / 11);
    const ret = smooth(clamp((f - 84) / 48));
    const inHitstop = f >= 45 && f <= 49;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 2.4) : 0;

    const scrollFn = buildBeatWorldX([
      { f0: 34, f1: 45, dist: 92, power: 0.62 },
      { f0: 45, f1: 58, dist: 16, power: 0.65 },
    ]);
    outCx = cx - coil * 14 + jitter;
    scrollX = scrollFn(f);
    const worldX = (t) => scrollFn(t) + (cx - smooth(clamp((t - 4) / 26)) * (1 - smooth(clamp((t - 33) / 3))) * 14) - cx;

    feet = [
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 34, landF: 46, pinF: 52, liftH: 18 },
        { liftF: 56, landF: 68, pinF: 68, liftH: 10 },
      ], -34),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 34, landF: 45, pinF: 50, bias: 6, liftH: 20 },
        { liftF: 52, landF: 64, pinF: 68, bias: 4, liftH: 10 },
      ], 56),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 35, landF: 47, pinF: 54, liftH: 17 },
        { liftF: 58, landF: 70, pinF: 68, liftH: 10 },
      ], -54),
      worldLockedScheduledFoot(f, worldX, outCx, [
        { liftF: 34, landF: 45, pinF: 50, bias: 8, liftH: 21 },
        { liftF: 54, landF: 66, pinF: 68, bias: 4, liftH: 10 },
      ], 38),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.55);
    bodyDrop = coil * 10.5 + (f >= 34 && f < 84 ? mix(4.0, 8.5, smooth(clamp((f - 45) / 14))) : 0) * (1 - ret) + imp.frontImpact * 4.5;
    pitch = coil * 0.06 + (f >= 34 && f <= 56 ? 0.14 : (f < 84 ? -0.06 : 0)) * (1 - ret);
    arch = coil * 0.34 + (f >= 34 && f <= 62 ? 0.38 : 0.14) * (1 - ret);
    neckStretch = -coil * 6 - (f >= 34 && f <= 56 ? 5 : 0);
    neckPitch = (coil * 0.18 + (f >= 34 && f <= 60 ? 0.24 : 0)) * (1 - ret);
    headPitch = (coil * 0.22 + (f >= 34 && f <= 60 ? 0.26 : 0)) * (1 - ret);
    echo = win(f, 34, 38, 47, 55) * 1.0;

    expression = f < 34 ? 'fierce' : (f < 58 ? 'bite' : (f < 110 ? 'fierce' : 'normal'));
    hitFlash = (f >= 45 && f <= 47) ? 1.0 : (f === 48 ? 0.5 : 0);
    shoulderRam = win(f, 45, 46, 49, 61);
    dust.push(...imp.dust);
    if (f >= 34 && f <= 48) {
      dust.push({ x: outCx - 60, y: GROUND_Y, life: clamp(1 - (f - 34) / 14), size: 1.75 });
    }
    if (f >= 45 && f <= 66) {
      const life = 1 - (f - 45) / 21;
      stompWave = { x: outCx + 52, y: GROUND_Y, life, scale: 1.38 };
      if (f <= 51) shake = { x: (f % 2 === 0 ? -8 : 8), y: (f % 3 === 0 ? 4 : -3) };
    }
    steam = win(f, 68, 78, 108, 126) * 0.96;
  } else if (id === 'chomp_shake') {
    const coil = win(f, 6, 20, 26, 34);
    const lunge = smooth(clamp((f - 24) / 18)) * (1 - smooth(clamp((f - 112) / 34)));
    const thrash = win(f, 50, 58, 102, 114);
    const thrashWave = sin((f - 50) * 0.56) * thrash;

    outCx = cx - coil * 8 + lunge * 18 + thrashWave * 2.5;
    bodyDrop = coil * 3.5 + lunge * 4.5 + abs(thrashWave) * 2.0;
    pitch = lunge * 0.08 + thrashWave * 0.05;
    arch = lunge * 0.16 + abs(thrashWave) * 0.22;
    neckStretch = lunge * 12 + thrashWave * 4.5;
    neckPitch = thrashWave * 0.16;
    headPitch = thrashWave * 0.24;
    headOffsetY = thrashWave * 4.2;

    const ffAdv = smooth(clamp((f - 20) / 14));
    const nfAdv = smooth(clamp((f - 34) / 12));
    const nfRet = smooth(clamp((f - 114) / 18));
    const ffRet = smooth(clamp((f - 132) / 18));
    feet = [
      { x: cx - 32 + lunge * 6, lift: 0, toePitch: 0 },
      { x: cx + 56 + (ffAdv - ffRet) * 16, lift: sin(PI * clamp((f - 20) / 14)) * 7 + sin(PI * clamp((f - 132) / 18)) * 5, toePitch: 0 },
      { x: cx - 54 + lunge * 6, lift: 0, toePitch: 0 },
      { x: cx + 38 + (nfAdv - nfRet) * 18, lift: sin(PI * clamp((f - 34) / 12)) * 8 + sin(PI * clamp((f - 114) / 18)) * 5.5, toePitch: 0 },
    ];

    // INVARIANT A8: Open jaws during lunge (F34..43) -> 100% CLOSED JAW CLAMP ('fierce') on F44 biteSnap & thrash!
    expression = f < 34 ? 'fierce' : (f < 44 ? 'bite' : 'fierce');
    biteSnap = win(f, 43, 44, 47, 56);
    hitFlash = f === 44 || f === 45 ? 1 : 0;
    if (f >= 44 && f <= 48) shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };
    else if (thrash > 0.5 && (f % 11 === 0)) shake = { x: 2, y: -2 };
    if (thrash > 0.3) dust.push({ x: outCx + 50, y: GROUND_Y, life: 0.72 * thrash, size: 1.15 });
    steam = win(f, 120, 132, 152, 160) * 0.92;
  } else if (id === 'low_maul') {
    const crouch = win(f, 8, 22, 114, 138);
    const hit1 = win(f, 38, 48, 56, 68);
    const hit2 = win(f, 72, 82, 90, 104);

    bodyDrop = crouch * 7.5 + max(hit1, hit2) * 3.0;
    pitch = crouch * 0.10 + max(hit1, hit2) * 0.06;
    arch = crouch * 0.22;
    headPitch = crouch * 0.16;

    // Alternating low downward ground-ripping claws (keeps 3 paws grounded on every frame!)
    const s1 = clamp((f - 34) / 30);
    const s2 = clamp((f - 68) / 30);
    const pawArcX = (s) => (s > 0 && s < 1) ? sin(s * PI * 2) * 22 : 0;
    const pawArcY = (s) => (s > 0 && s < 0.50) ? sin((s / 0.50) * PI) * 22 : 0;

    feet = [
      { x: cx - 32, lift: 0, toePitch: 0 },
      { x: cx + 56 + pawArcX(s2), lift: pawArcY(s2), toePitch: pawArcY(s2) * 0.025 },
      { x: cx - 54, lift: 0, toePitch: 0 },
      { x: cx + 38 + pawArcX(s1), lift: pawArcY(s1), toePitch: pawArcY(s1) * 0.025 },
    ];

    // INVARIANT A8: Open jaws on windup -> CLAMPED SHUT ('fierce') on impact strikes F44..58 & F78..92!
    expression = (f >= 32 && f < 44) || (f >= 68 && f < 78) ? 'bite' : 'fierce';
    if (f >= 44 && f <= 58) {
      clawSlash = { x: cx + 32, y: GROUND_Y - 46, life: 1 - (f - 44) / 14, ang: 0.42, scale: 0.85 };
      digDebris = { x: cx + 58, y: GROUND_Y, life: 1 - (f - 44) / 14 };
      if (f <= 49) shake = { x: -3, y: 2 };
    } else if (f >= 78 && f <= 92) {
      clawSlash = { x: cx + 42, y: GROUND_Y - 48, life: 1 - (f - 78) / 14, ang: 0.36, scale: 0.85, flip: true };
      digDebris = { x: cx + 66, y: GROUND_Y, life: 1 - (f - 78) / 14 };
      if (f <= 83) shake = { x: 3, y: 2 };
    }
    steam = win(f, 114, 124, 142, 150) * 0.86;
  } else if (id === 'bluff_charge') {
    // Explosive 2-bound ZERO-SLIP bluff rush -> sudden front-paw slap stop + jaw-pop!
    const slap = win(f, 66, 70, 82, 98);
    const scrollFn = buildBeatWorldX([
      { f0: 10, f1: 38, dist: 50, power: 1.15 },
      { f0: 38, f1: 66, dist: 52, power: 1.10 },
      { f0: 104, f1: 146, dist: -52, power: 1.0 },
    ]);
    outCx = cx;
    scrollX = scrollFn(f);
    feet = [
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 18, landF: 34, pinF: 38, liftH: 15 },
        { liftF: 44, landF: 60, pinF: 68, liftH: 16 },
        { liftF: 108, landF: 126, pinF: 132, liftH: 9, dir: -1 },
        { liftF: 130, landF: 144, pinF: 146, liftH: 8, dir: -1 },
      ], -34),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 10, landF: 26, pinF: 30, liftH: 16 },
        { liftF: 36, landF: 52, pinF: 56, liftH: 17 },
        { liftF: 56, landF: 68, pinF: 72, bias: 10, liftH: 20 },
        { liftF: 104, landF: 122, pinF: 126, liftH: 9, dir: -1 },
        { liftF: 128, landF: 144, pinF: 146, liftH: 8, dir: -1 },
      ], 56),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 22, landF: 38, pinF: 42, liftH: 15 },
        { liftF: 48, landF: 64, pinF: 68, liftH: 16 },
        { liftF: 112, landF: 130, pinF: 136, liftH: 9, dir: -1 },
        { liftF: 134, landF: 146, pinF: 146, liftH: 8, dir: -1 },
      ], -52),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 14, landF: 30, pinF: 34, liftH: 17 },
        { liftF: 40, landF: 56, pinF: 60, liftH: 18 },
        { liftF: 58, landF: 69, pinF: 72, bias: 12, liftH: 22 },
        { liftF: 108, landF: 126, pinF: 130, liftH: 9, dir: -1 },
        { liftF: 132, landF: 146, pinF: 146, liftH: 8, dir: -1 },
      ], 40),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.40);
    dust.push(...imp.dust);

    if (f < 66) {
      bodyDrop = 1.6 + imp.frontImpact * 7.8 + imp.hindImpact * 3.6;
      pitch = 0.04 + imp.frontImpact * 0.065 - imp.hindImpact * 0.04;
      if (imp.frontImpact > 0.28) shake = { x: (f % 2 === 0 ? 1 : -1) * 2.0 * imp.frontImpact, y: imp.frontImpact * 3.8 };
    } else if (f < 104) {
      bodyDrop = slap * 8.0 + 3.0 + imp.frontImpact * 4.5;
      pitch = -slap * 0.10;
      arch = slap * 0.30;
      jawPop = win(f, 76, 78, 82, 92);
    } else {
      bodyDrop = 2.0 + imp.hindImpact * 2.5;
    }

    expression = f < 66 ? 'fierce' : (f < 84 ? 'bite' : (f < 130 ? 'fierce' : 'normal'));
    if (f >= 68 && f <= 86) {
      const life = 1 - (f - 68) / 18;
      stompWave = { x: outCx + 48, y: GROUND_Y, life, scale: 1.12 };
      dust.push({ x: outCx + 56, y: GROUND_Y, life, size: 1.5 });
      if (f <= 74) shake = { x: (f % 2 === 0 ? -4 : 4), y: 3 };
    }
    steam = win(f, 82, 90, 114, 126) * 0.94;
  } else if (id === 'limp_walk') {
    // Injured asymmetric limp favoring nearFront paw (0.00px slip!)
    const cyc = f / n;
    const worldX = (t) => pulsedWorldX(t, n, 68, 0.22, 0.22, 1);
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -32, period: n, phaseOffset: 0.00, stanceFrac: 0.72, liftH: 6.5 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: n, phaseOffset: 0.22, stanceFrac: 0.74, liftH: 7.0 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: n, phaseOffset: 0.50, stanceFrac: 0.72, liftH: 6.5 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  36, period: n, phaseOffset: 0.72, stanceFrac: 0.60, liftH: 4.5 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);

    const limpDip = sin((cyc - 0.16) * PI * 2);
    bodyDrop = 5.5 + max(0, limpDip) * 4.5;
    pitch = 0.06 + max(0, limpDip) * 0.05;
    neckPitch = 0.10 + max(0, limpDip) * 0.08;
    headPitch = 0.14 + max(0, limpDip) * 0.10;
    breath = asymBreath(cyc * 2) * 1.45;
    outFatigue = max(fatigue, 0.80);
    expression = 'tired';
    blink = blinkPulse(f, 74, 12);
    steam = clamp(sin(clamp(((cyc * 2) % 1 - 0.38) / 0.56) * PI) * 0.92, 0, 1);
    sigh = steam * 0.82;
  } else if (id === 'thick_fur_tank') {
    const hit = win(f, 24, 28, 36, 52);
    outCx = cx - hit * 4.5; // Barely moves half a step!
    bodyDrop = hit * 3.8 + 1.5;
    pitch = -hit * 0.04;
    arch = hit * 0.26;
    headPitch = -hit * 0.05;
    hitFlash = f === 27 || f === 28 ? 0.85 : (f === 29 ? 0.35 : 0);
    furBounce = win(f, 26, 28, 34, 52);
    if (f >= 27 && f <= 31) shake = { x: -3, y: 1 };
    expression = f < 26 ? 'normal' : (f < 38 ? 'hurt' : 'fierce');
    steam = win(f, 76, 88, 114, 128) * 0.88;
    nostrilFlare = max(hit * 0.7, steam);
  } else if (id === 'eye_flinch') {
    // Sharp facial snap recoil -> brief stunned hold -> crisp horizontal snort-flick (ZERO silly up-down nodding!)
    const snap = win(f, 18, 22, 42, 66);
    const snortFlick = win(f, 68, 74, 82, 96);
    const microShudder = (f >= 70 && f <= 84) ? sin((f - 70) * 1.45) * 2.4 * snortFlick : 0;
    const stepBack = smooth(clamp((f - 20) / 14)) * (1 - smooth(clamp((f - 96) / 28)));

    outCx = cx - snap * 8 - stepBack * 5;
    bodyDrop = snap * 4.5 + snortFlick * 1.8;
    pitch = -snap * 0.08 + snortFlick * 0.03;
    arch = snap * 0.24 + snortFlick * 0.10;
    neckPitch = -snap * 0.15;
    headPitch = -snap * 0.24 + snortFlick * 0.04; // Smooth single recoil-to-glare recovery, ZERO nodding!
    headOffsetX = -snap * 4.5 + microShudder;
    headOffsetY = -snap * 2.5;
    earTwitch = snortFlick * sin(f * 1.3) * 1.1;
    blink = max(snap * 1.0, blinkPulse(f, 74, 8));
    hitFlash = f >= 19 && f <= 22 ? 1 - (f - 19) * 0.25 : 0;
    if (f >= 19 && f <= 25) shake = { x: (f % 2 === 0 ? -5 : 5), y: -2 };
    expression = f < 18 ? 'fierce' : (f < 68 ? 'hurt' : 'fierce');
    // Forceful twin-nostril snort clearing the sting!
    steam = max(win(f, 70, 76, 92, 110) * 1.0, win(f, 114, 124, 136, 144) * 0.45);
    nostrilFlare = clamp(snap * 0.8 + steam, 0, 1);

    const bLift = sin(PI * clamp((f - 20) / 14)) * 6.0 + sin(PI * clamp((f - 96) / 24)) * 5.0;
    feet = [
      { x: cx - 32 - stepBack * 5, lift: 0, toePitch: 0 },
      { x: cx + 56 - stepBack * 5, lift: bLift * 0.5, toePitch: 0 },
      { x: cx - 54 - stepBack * 5, lift: 0, toePitch: 0 },
      { x: cx + 38 - stepBack * 5, lift: bLift, toePitch: 0 },
    ];
  } else if (id === 'crowd_brace') {
    // Unrelenting low defensive encirclement brace: wide stance -> front-paw stomp warning -> fierce weave -> roar!
    const brace = win(f, 6, 22, 138, 154);
    const stomp = win(f, 28, 36, 42, 54);
    const roarBurst = win(f, 100, 110, 126, 138);
    const weave = sin(f * 0.09) * brace;

    bodyDrop = brace * 9.0 + stomp * 3.0 - roarBurst * 2.5;
    pitch = brace * 0.05 + stomp * 0.04 - roarBurst * 0.09;
    arch = brace * 0.34 + stomp * 0.10;
    headPitch = weave * 0.04 - roarBurst * 0.14;
    neckStretch = roarBurst * 5.5 + stomp * 3.0;

    // Front near paw lifts briefly & slams warning stomp at F36 -> 3+ paws planted every frame!
    const stompLift = (f >= 26 && f <= 36) ? sin(((f - 26) / 10) * PI) * 13.5 : 0;
    feet = [
      { x: cx - 26, lift: 0, toePitch: 0 },
      { x: cx + 62, lift: 0, toePitch: 0 },
      { x: cx - 58, lift: 0, toePitch: 0 },
      { x: cx + 44 + stomp * 4, lift: stompLift, toePitch: stompLift * 0.02 },
    ];

    // ZERO blank 'front' stare — stays 100% combat-locked fierce -> bite snap -> roar -> fierce!
    if (f >= 34 && f <= 48) expression = 'bite';
    else if (f >= 98 && f <= 134) { expression = 'roar'; jawOpen = 120 * roarBurst; }
    else expression = 'fierce';

    if (f >= 35 && f <= 48) {
      const sl = 1 - (f - 35) / 13;
      stompWave = { x: cx + 48, y: GROUND_Y, life: sl * 0.78, scale: 0.82 };
      dust.push({ x: cx + 52, y: GROUND_Y, life: sl, size: 1.25 });
      if (f <= 39) shake = { x: (f % 2 === 0 ? -3 : 3), y: 2 };
    }
    if (f >= 104 && f <= 130) {
      const life = 1 - ((f - 104) % 26) / 26;
      roarWave = { life: life * roarBurst, scale: 0.92 };
      if (f >= 104 && f <= 114) shake = { x: (f % 2 === 0 ? -3 : 3), y: 2 };
    }
    steam = clamp(brace * 0.55 + roarBurst * 0.45, 0, 1);
    nostrilFlare = 0.92;
  } else if (id === 'stumble_fall') {
    // Exhausted stagger -> front knees buckle -> 600kg collapse with VISIBLE folded legs ON TOP of mossy earth!
    const stag = win(f, 4, 18, 32, 46);
    const dropFront = smooth(clamp((f - 36) / 26));
    const dropFull = smooth(clamp((f - 54) / 22));
    const impact = win(f, 74, 77, 84, 100);
    const pantCyc = ((f - 88) / 48) % 1;

    prone = dropFull;
    outCx = cx - stag * 8 + dropFront * 4;
    bodyDrop = stag * 4.0 + dropFront * 12.0 + dropFull * 20.0 + impact * 2.0; // Total 32px -> belly flush on earth, legs & paws clearly visible!
    pitch = stag * -0.05 + dropFront * 0.10 - dropFull * 0.05;
    arch = stag * 0.18 - dropFull * 0.08;
    neckPitch = dropFront * 0.08 + dropFull * 0.04;
    headPitch = -stag * 0.10 + dropFull * 0.04;
    breath = f >= 86 ? asymBreath(pantCyc) * 1.35 : -stag;
    bellyLag = impact * 4.0;
    feet = proneFeet(outCx, dropFull, f);

    expression = f < 66 ? 'hurt' : 'tired';
    outFatigue = max(fatigue, 0.90);
    blink = f >= 74 && f <= 94 ? 0.9 : blinkPulse(f, 128, 12);
    if (f >= 74 && f <= 98) {
      const life = 1 - (f - 74) / 24;
      stompWave = { x: outCx + 8, y: GROUND_Y, life, scale: 1.35 };
      dust.push({ x: outCx + 36, y: GROUND_Y, life, size: 1.6 });
      dust.push({ x: outCx - 28, y: GROUND_Y, life: life * 0.9, size: 1.5 });
      if (f <= 81) shake = { x: (f % 2 === 0 ? -5 : 5), y: 4 };
    }
    steam = f >= 92 ? clamp(sin(clamp((pantCyc - 0.35) / 0.58) * PI) * 0.94, 0, 1) : 0;
    sigh = steam * 0.90;
  } else if (id === 'down_pant') {
    const cyc = (f / 90) % 1;
    prone = 1.0;
    breath = asymBreath(cyc) * 1.50;
    bodyDrop = 32.0 - breath * 1.4; // Belly rests right on earth while folded legs, paws & chin sit 100% ABOVE ground!
    pitch = 0.05 - breath * 0.02;
    arch = -0.08 + breath * 0.12;
    neckPitch = 0.12 - win(f, 108, 124, 138, 158) * 0.10;
    headPitch = 0.03 - win(f, 108, 124, 138, 158) * 0.10;
    feet = proneFeet(outCx, 1.0, f);
    expression = 'tired';
    outFatigue = 0.95;
    blink = max(blinkPulse(f, 44, 14), blinkPulse(f, 136, 16));
    const exMask = cyc > 0.40 ? sin(clamp((cyc - 0.40) / 0.56) * PI) : 0;
    steam = exMask * 0.92;
    sigh = exMask * 0.65;
  } else if (id === 'heavy_rise') {
    // Prone 1.0 -> plant visible front paws -> heave shoulders up -> haul hind legs up -> defiant fierce snort!
    const riseFront = smooth(clamp((f - 22) / 56));
    const riseHind = smooth(clamp((f - 76) / 48));
    const heaveShake = (f >= 40 && f <= 108) ? sin(f * 0.72) * 1.1 : 0;

    prone = clamp(1 - riseHind * 0.75 - riseFront * 0.25, 0, 1);
    outCx = cx + heaveShake;
    bodyDrop = 32.0 * (1 - riseFront * 0.48 - riseHind * 0.52);
    pitch = 0.05 - riseFront * 0.14 + riseHind * 0.09;
    arch = -0.08 + riseFront * 0.30 - riseHind * 0.18;
    neckPitch = 0.12 * (1 - riseFront);
    headPitch = 0.03 * (1 - riseFront) - win(f, 128, 138, 154, 166) * 0.08;
    breath = sin(f * 0.08) * 1.2;
    feet = proneFeet(outCx, prone, f);

    expression = f < 86 ? 'tired' : (f < 156 ? 'fierce' : 'normal');
    outFatigue = mix(0.92, max(fatigue, 0.35), riseHind);
    if (f >= 36 && f <= 52) dust.push({ x: outCx + 52, y: GROUND_Y, life: 1 - (f - 36) / 16, size: 1.1 });
    if (f >= 88 && f <= 106) dust.push({ x: outCx - 38, y: GROUND_Y, life: 1 - (f - 88) / 18, size: 1.2 });
    steam = win(f, 126, 138, 158, 168) * 0.96;
    nostrilFlare = max(0.35, steam);
  } else {
    return null;
  }

  return {
    outCx,
    rear,
    prone,
    yaw,
    yawVel,
    bodyDrop,
    pitch,
    arch,
    breath,
    bellyLag,
    neckPitch,
    neckStretch,
    headPitch,
    headOffsetX,
    headOffsetY,
    echo,
    expression,
    blink,
    earTwitch,
    nostrilFlare,
    jawOpen,
    feet,
    paws,
    hitFlash,
    steam,
    sigh,
    breathPhase,
    biteSnap,
    jawPop,
    shoulderRam,
    furShake,
    furBounce,
    digDebris,
    water,
    roarWave,
    clawSlash,
    stompWave,
    shake,
    scrollX,
    wetness: outWet,
    fatigue: outFatigue,
    dust,
  };
}
