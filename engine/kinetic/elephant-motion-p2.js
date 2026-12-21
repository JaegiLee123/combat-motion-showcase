// African Savanna Bull Elephant (Z Rank · 6,000 kg) Phase 2 Extended Motion Library (+24 -> 34 Total!)
// Enforces ALL 16 Distilled Quality Invariants:
//   - 15 river_snorkel_swim: Iconic elephant periscope snorkel trunk ABOVE Zambezi River + TRUE forward paddle (`forwardSwimLeg`, ZERO moonwalking!)
//   - 16 water_trunk_spray: Trunk scoops river water & blasts high-pressure sparkling water cannon!
//   - 21 juggernaut_ram: Explosive Makachev/Bulldozer 6-ton full-speed ram with clean fastEcho & pinned ears!
//   - 23 twin_tusk_sweep & 24 advance_trample_combo: Ohtani-grade path-sampled swipe ribbons & advancing 3-step stomp combo!
//   - 29 surrounded_vigilance: Fast 0° <-> 180° left-right 3D turns (`frontFreeze <= 6`, ZERO blank front staring!)
//   - 30 head_shake_shrug: Weighty 3D head yaw + giant ear slapping + outer-contour dust spray (ZERO phone vibration!)
//   - 32/33/34 collapse_fall -> down_exhaust -> titan_rise_roar: ALL 4 massive legs cleanly ABOVE GROUND_Y (ZERO underground clip / foot teleport!)

import {
  GROUND_Y,
  clamp,
  mix,
  smooth,
  ramp,
  win,
  asymBreath,
} from './elephant-rig.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;

// Verified Forward Swimming Stroke (Invariant #14: bottom push moves BACKWARD vx < 0, top tucked recovery moves FORWARD vx > 0!)
function forwardSwimLeg(phase, stride, liftH) {
  const u = ((phase % 1) + 1) % 1;
  const pushFrac = 0.56;
  if (u < pushFrac) {
    const s = u / pushFrac; // 0..1 underwater backward power stroke (+fwd -> -back, lowest lift)
    return {
      dx: mix(stride * 0.52, -stride * 0.52, smooth(s)),
      lift: 8 + sin(s * PI) * 4,
      toePitch: mix(-0.18, 0.25, s),
    };
  }
  const s = (u - pushFrac) / (1 - pushFrac); // 0..1 upper forward tucked recovery (-back -> +fwd, highest lift)
  return {
    dx: mix(-stride * 0.52, stride * 0.52, smooth(s)),
    lift: 8 + sin(s * PI) * liftH,
    toePitch: sin(s * PI) * 0.30,
  };
}

function ambleLeg(phase, stride, liftH) {
  const u = ((phase % 1) + 1) % 1;
  const duty = 0.74;
  if (u < duty) {
    const s = u / duty;
    return { dx: mix(stride * 0.5, -stride * 0.5, s), lift: 0, toePitch: 0 };
  }
  const s = (u - duty) / (1 - duty);
  return { dx: mix(-stride * 0.5, stride * 0.5, smooth(s)), lift: sin(s * PI) * liftH, toePitch: sin(s * PI) * 0.14 };
}

function reverseAmbleLeg(phase, stride, liftH) {
  const u = ((phase % 1) + 1) % 1;
  const duty = 0.74;
  if (u < duty) {
    const s = u / duty;
    return { dx: mix(-stride * 0.5, stride * 0.5, s), lift: 0, toePitch: 0 };
  }
  const s = (u - duty) / (1 - duty);
  return { dx: mix(stride * 0.5, -stride * 0.5, smooth(s)), lift: sin(s * PI) * liftH, toePitch: -sin(s * PI) * 0.12 };
}

export const PHASE2_SHEETS = [
  // ======================== 표현 (+3 -> 6) ========================
  {
    id: 'dust_bath_toss',
    name: '코끝 사바나 적토 퍼올려 등짝 흙먼지 샤워',
    group: '표현',
    n: 156,
    keys: [0, 36, 68, 92, 134],
    notes: ['코 지면 하강', '적토 흙먼지 흡입', '머리 위로 휙 던지기', '등짝 적토 구름 샤워', '만족스러운 귀 부채질'],
    line: '뜨거운 사바나 태양과 해충을 막기 위해 코로 바닥의 붉은 흙먼지를 퍼 올려 어깨와 등짝 위로 흩뿌리는 아프리카 코끼리의 대표 생태 동작.',
    use: '생태 다큐 오프닝 · 6톤 야생 현장감 디테일 컷.',
    detail: 'F16~56 코 지면 접근(lift -0.44) → F62~88 머리 위로 휙 젖히며 F78부터 사바나 적토 구름(dustToss)이 등 위로 쏟아진다.',
    sfx: [{ f: 42, kind: 'snort' }, { f: 78, kind: 'whoosh' }],
  },
  {
    id: 'mock_charge_ear_flare',
    name: '가짜 돌진(모크 차지) 양귀 전개 & 지면 쿵 위협',
    group: '표현',
    n: 144,
    keys: [0, 28, 56, 86, 126],
    notes: ['경고 응축', '양귀 최대 방패 전개', '2보 급전진 모크 차지', '6톤 앞발 쿵! & 고개 흔들기', '위압적 대치 유지'],
    line: '진짜 돌진 직전 거대한 양귀를 최대로 펼친 채 두 걸음 폭발적으로 들이대며 6톤 앞발로 땅을 찍어 적을 얼어붙게 만드는 모크 차지.',
    use: '티렉스·사자 10마리 전초전 기선 제압 컷 · 가짜 돌진 vs 진짜 돌진(귀 밀착) 생태 비교 도해.',
    detail: 'F20~66 양귀 최대 전개(earFlare 1.25) + 2스텝 전진 → F82 6톤 앞발 경고 스톰프 + 흙먼지 기둥 & 짧은 트럼펫 경고음.',
    sfx: [{ f: 30, kind: 'trumpet' }, { f: 82, kind: 'stomp' }],
  },
  {
    id: 'musth_glare_3d',
    name: '머스트(발정기) 3D 45° 고개 노려봄 & 저주파 압박',
    group: '표현',
    n: 138,
    keys: [0, 28, 64, 98, 124],
    notes: ['머스트 저자세 응축', '3D 45° 노려봄 전개', '양귀 반전개·코 긴장', '측면 재조준', '공격 직전 대기'],
    line: '테스토스테론이 60배 치솟은 머스트 수컷이 33각도 실사 두상을 45°로 틀어 붉은 호박 눈으로 상대를 압도하는 초근접 페이스오프 컷.',
    use: '1:1 결전 직전 페이스오프 · 쇼츠 0.5초 시선 고정 훅.',
    detail: '무고스트 33각도 3D 두상(headYaw 0°→48°→0°) + 양귀 원근 연동으로 정면 멍때림 없이 강렬한 3/4 황소 시선을 유지한다.',
    sfx: [{ f: 34, kind: 'snort' }, { f: 78, kind: 'snort' }],
  },

  // ======================== 이동 (+5 -> 8) ========================
  {
    id: 'stealth_approach',
    name: '저자세 상아 수평 조준 묵직한 압박 접근',
    group: '이동',
    n: 138,
    travel: 76,
    keys: [0, 34, 68, 102, 128],
    notes: ['저자세 왼기둥', '쿠션 발바닥 무음 접지', '저자세 오른기둥', '2.2m 상아 조준 고정', '압박 접근 루프'],
    line: '6톤 체중에도 쿠션 지방 패드 발바닥 덕분에 소리 없이 다가와 2.2m 상아 끝을 적의 심장 높이에 맞추는 압박 접근.',
    use: '클린치 진입 · 티렉스/하마 거리 좁히기 긴장 컷.',
    detail: 'crouch 0.24 저자세 4족 앰블 보행(float 0, 미끄러짐 0)과 낮게 겨눈 상아·긴장된 코 자세를 정밀 동기화했다.',
    sfx: [{ f: 18, kind: 'step' }, { f: 86, kind: 'step' }],
  },
  {
    id: 'tactical_backstep',
    name: '상아 정면 고정 6톤 전술 뒷걸음',
    group: '이동',
    n: 126,
    travel: -74,
    keys: [0, 31, 63, 94, 118],
    notes: ['상아 정면 경계', '후퇴 기둥 스텝 1', '저자세 간격 확보', '후퇴 기둥 스텝 2', '반격 거리 유지'],
    line: '티렉스 강타 사거리에서 시선과 2.2m 상아를 떼지 않은 채 거대 기둥 다리로 묵직하게 물러나는 전술 후퇴.',
    use: '대형 공룡/맹수 반격 회피 후 돌진 가속 거리 확보 컷.',
    detail: '배경 역스크롤(travel -74)에 정확히 맞춘 역방향 4족 앰블 보행(float 0)으로 발 미끄러짐을 차단했다.',
    sfx: [{ f: 16, kind: 'step' }, { f: 78, kind: 'step' }],
  },
  {
    id: 'dust_skid_brake',
    name: '시속 40km 4발 브레이크 적토 폭발 급제동',
    group: '이동',
    n: 108,
    keys: [0, 24, 44, 72, 98],
    notes: ['40km/h 고속 진입', '4기둥 사바나 박아넣기', '적토 흙먼지 파도 폭발', '관성 버팀 완료', '즉시 상아 반격 대기'],
    line: '시속 40km 폭주 돌진 중 4개의 거대 기둥 다리를 사바나 대지에 박아 넣어 거대한 적토 먼지 파도를 전방으로 밀어내는 6톤 급제동.',
    use: '돌진 후 급정지 · 타겟 앞 브레이크 · 공격 연계 전환 컷.',
    detail: 'F0~F34 고속 돌진 후 F36부터 4발 동시 제동 슬라이드(scrollX 지수 감쇠)와 대규모 사바나 적토 구름·돌파편이 터진다.',
    sfx: [{ f: 10, kind: 'stomp' }, { f: 38, kind: 'skid' }, { f: 48, kind: 'stomp' }],
  },
  {
    id: 'trench_stride_surge',
    name: '바위·도랑 6톤 앞발 거양 돌파 (Power Surge)',
    group: '이동',
    n: 120,
    keys: [0, 24, 50, 78, 106],
    notes: ['뒷기둥 추진 응축', '앞가슴·양앞발 높게 들어올림', '도랑 위 대형 보폭 신장', '6톤 앞발 대지 강착지', '안정 복귀'],
    line: '생체역학 고증 100% — 코끼리는 4발이 동시에 뜨는 점프를 못 하는 대신, 뒷기둥으로 강하게 밀어 앞가슴을 높게 들어 장애물을 짓밟고 넘어간다.',
    use: '바위/쓰러진 적 돌파 · 야생 지형 극복 컷(비현실적 공중 점프 배제, 실제 생체역학 구현!).',
    detail: '뒷발은 항상 지면 지지(float 0)를 유지하며 앞가슴만 높게 도약 신장해 F76 6톤 앞발 강착지 충격파를 터뜨린다.',
    sfx: [{ f: 26, kind: 'whoosh' }, { f: 76, kind: 'stomp' }],
  },
  {
    id: 'zero_burst_charge',
    name: '정적 대치 → 0.25초 6톤 폭발 급발진',
    group: '이동',
    n: 108,
    travel: 168,
    keys: [0, 26, 38, 62, 92],
    notes: ['완전 정적 응축', '귀 뒤로 밀착·상아 낮춤', '0.25초 뒷기둥 폭발 발사', '6톤 불도저 가속', '폭주 돌진 연결'],
    line: '숨 막히는 정적 대치에서 거대한 귀를 단번에 뒤로 접으며 0.25초 만에 시속 40km 6톤 탱크로 폭발하는 급발진.',
    use: '결전 스타트 오프닝 · 카운터 급발진 진입 컷.',
    detail: 'F0~F28 미동 없는 긴장 응축 → F30 귀 핀백(earPin 0.94) + 뒷발 지면 파쇄와 함께 즉각 전속력 돌진으로 가속한다.',
    sfx: [{ f: 30, kind: 'stomp' }, { f: 32, kind: 'trumpet' }, { f: 64, kind: 'stomp' }],
  },

  // ======================== 수변 (+3 -> 3, Signature Zambezi River!) ========================
  {
    id: 'river_snorkel_swim',
    name: '잠베지강 코 스노클 정방향 도강 유영',
    group: '수변',
    n: 120,
    travel: 112,
    keys: [0, 30, 60, 90, 114],
    notes: ['강물 6톤 잠수 진입', '코 수면 위 스노클 호흡', '앞기둥 수중 후방 노젓기', '잠베지강 물살 돌파', '도강 유영 루프'],
    line: '코끼리만의 천부적 도강 능력 — 6톤 거체가 잠베지강 깊은 물에 잠긴 채 코만 잠망경(스노클)처럼 수면 위로 세워 숨 쉬며 4발로 힘차게 헤엄친다.',
    use: '하마·바다악어 수변전 대치 · 아프리카 도강 다큐 인서트.',
    detail: 'forwardSwimLeg 정방향 유영 물리(하단 후방 추진 vx<0 → 상단 접힘 전방 회수 vx>0, 역주행 0) + 수면 위로 솟은 스노클 코 + 황혼 강물 물결을 동기화했다.',
    sfx: [{ f: 18, kind: 'snort' }, { f: 66, kind: 'whoosh' }],
  },
  {
    id: 'water_trunk_spray',
    name: '물가 코 흡입 → 전방 고압 물대포 분사',
    group: '수변',
    n: 144,
    keys: [0, 32, 62, 92, 128],
    notes: ['강물 코 담그기', '물 10L 강력 흡입', '코 전방 조준 거양', '고압 물대포 분사 폭발', '시원한 물방울 안착'],
    line: '150kg 코로 강물 10리터를 단숨에 빨아들인 뒤 전방으로 고압 물줄기를 뿜어내는 코끼리 고유의 물대포 분사.',
    use: '물가 대치 견제 · 생태 특성 연출 · 사자/인간 시야 차단 컷.',
    detail: 'F12~54 코 수면 담그기 → F62~114 코 전방 거양 & 실시간 코끝 좌표 결속 고압 물줄기(waterSpray) 포물선 분사.',
    sfx: [{ f: 34, kind: 'snort' }, { f: 68, kind: 'whoosh' }],
  },
  {
    id: 'river_bank_surge',
    name: '강둑 수면 돌파 물기둥 6톤 강습',
    group: '수변',
    n: 96,
    travel: 170,
    keys: [0, 20, 44, 68, 88],
    notes: ['강둑 여울 응축', '6톤 물기둥 폭발 1', '상아 수평 강행 돌파', '6톤 물기둥 폭발 2', '돌격 연결'],
    line: '하마의 영역인 얕은 강물을 6톤 거구로 짓밟으며 거대한 물기둥을 하늘로 터뜨리고 돌진하는 수변 강습.',
    use: '하마(XXX) vs 아프리카 코끼리(Z) 수변 격돌 메인 컷.',
    detail: '발걸음마다 대형 물보라 크라운과 수직 물기둥(splashes)이 폭발하며 상아를 겨눈 6톤 강습이 이어진다.',
    sfx: [{ f: 18, kind: 'stomp' }, { f: 44, kind: 'trumpet' }, { f: 66, kind: 'stomp' }],
  },

  // ======================== 공격 (+7 -> 10) ========================
  {
    id: 'juggernaut_ram',
    name: '불도저급 6톤 초고속 이마·몸통 박치기',
    group: '공격',
    n: 114,
    keys: [10, 30, 44, 56, 98],
    notes: ['깊은 후방 압축 장전', '귀 밀착·0.18초 폭발 발사', '6톤 총알 몸통 박치기!', '4F 충격 히트스톱 폭발', '대지 슬라이드 정착'],
    line: '압축된 6,000kg 질량이 총알처럼 폭발해 장갑 이마와 2.2m 상아로 티렉스마저 뒤로 날려버리는 초고속 불도저 박치기.',
    use: '티렉스·하마 정면 격돌 결정 컷 · 100명 전열 분쇄 하이라이트.',
    detail: 'F8~32 깊은 압축 장전 → F34~50 단 16F 초고속 돌파 + 2겹 황금 fastEcho + F48 대형 충격파·돌파편·카메라 쉐이크.',
    hit: 48,
    sfx: [{ f: 34, kind: 'whoosh' }, { f: 48, kind: 'stomp' }, { f: 49, kind: 'pop' }],
  },
  {
    id: 'trunk_grab_slam',
    name: '150kg 코 휘감기 포획 → 공중 회전 바닥 내리꽂기',
    group: '공격',
    n: 150,
    keys: [12, 42, 76, 98, 134],
    notes: ['전방 코 뻗어 포획', '코 휘감아 조이기', '6톤 목·어깨 공중 들어올림', 'F98 바닥 수직 패대기!', '충격 먼지 복귀'],
    line: '사자나 인간을 150kg 근육 코로 꽉 감아 허공으로 들어 올린 뒤, 전신 체중을 실어 사바나 바닥에 수직으로 내리꽂는 그래플링 필살기.',
    use: '사자 10마리·인간 100명 상대 코 포획 패대기 시그니처 컷.',
    detail: 'F16~48 전방 최대 신장 포획(reach 1.32) → F52~84 코 감아 공중 최고점 거양(lift 1.28) → F86~98 수직 강타 슬램 + 지면 균열 폭발.',
    hit: 98,
    sfx: [{ f: 44, kind: 'whoosh' }, { f: 86, kind: 'slash' }, { f: 98, kind: 'stomp' }, { f: 99, kind: 'pop' }],
  },
  {
    id: 'twin_tusk_sweep',
    name: '오타니급 3D 좌우 2.2m 상아 쌍횡베기',
    group: '공격',
    n: 132,
    keys: [12, 38, 56, 82, 114],
    notes: ['3D 45° 좌측 장전', '1타 우측 광폭 상아 베기', '반대 어깨 토크 전환', '2타 역방향 상아 후려치기', '대치 안착'],
    line: '33각도 3D 두상과 6톤 목 근육 토크로 2.2m 쌍상아를 좌우로 광폭 휘둘러 포위한 적들을 일거에 쓸어버리는 2연타 횡베기.',
    use: '사자 무리·인간 100명 포위 돌파 광역기 · 오타니급 궤적 연출 컷.',
    detail: '3D 두상 회전(headYaw)과 상아 실좌표 샘플링 황금 3단 리본이 1타(F46~58)·2타(F74~86) 연속으로 정면을 가른다.',
    hit: 56,
    sfx: [{ f: 48, kind: 'slash' }, { f: 56, kind: 'pop' }, { f: 78, kind: 'slash' }, { f: 84, kind: 'pop' }],
  },
  {
    id: 'advance_trample_combo',
    name: '전진 스텝 3연타 짓밟기-상아-코 맹공 콤보',
    group: '공격',
    n: 162,
    travel: 152,
    keys: [12, 42, 78, 116, 146],
    notes: ['1타 전진 오른기둥 짓밟기', '2타 전진 왼기둥 짓밟기', '3타 2.2m 상아 어퍼컷', '피니시 150kg 코 강타', '전진 맹공 마무리'],
    line: '제자리 붙박이 없이 한 걸음씩 사바나를 밟고 전진하며 양앞발 짓밟기 → 2.2m 상아 띄우기 → 150kg 코 강타로 이어지는 Z등급 3연타 맹공.',
    use: '1,000판 시뮬레이션 결정적 압도 몽타주 · 하이라이트 연속 콤보 컷.',
    detail: 'Invariant #15 전진 스텝 콤보: 매 타격마다 좌·우 기둥 발이 교대로 전진 접지(scrollX 연속 전진)하며 지면 충격파와 오타니 상아 리본이 연쇄 폭발한다.',
    hit: 116,
    sfx: [{ f: 40, kind: 'stomp' }, { f: 76, kind: 'stomp' }, { f: 114, kind: 'slash' }, { f: 116, kind: 'pop' }],
  },
  {
    id: 'ground_headbutt_crush',
    name: '다운된 적 6톤 이마·무릎 압살 찍기',
    group: '공격',
    n: 132,
    keys: [12, 38, 56, 86, 118],
    notes: ['타겟 하단 포착', '앞가슴 압축·상아 내림', 'F56 6톤 이마·앞무릎 압살!', '지면 압박 유지', '묵직한 복귀'],
    line: '실제 아프리카 수컷 코끼리의 치명적 마무리 기술 — 쓰러진 사자·하마 위로 6톤 이마와 앞발을 그대로 짓눌러 뼈째 압살한다.',
    use: '다운 상태 마무리 킬 컷 · 하마/호랑이 압도 피니시.',
    detail: '깊은 저자세(crouch 0.68)에서도 양 앞무릎과 턱·상아가 GROUND_Y 위로 깔끔히 보존되며(지면 침투 0) F56 대형 지면 파쇄 충격파가 터진다.',
    hit: 56,
    sfx: [{ f: 56, kind: 'stomp' }, { f: 57, kind: 'pop' }],
  },
  {
    id: 'hind_pillar_kick',
    name: '배후 기습 차단 6톤 뒷발 기둥 백킥',
    group: '공격',
    n: 114,
    keys: [10, 30, 44, 58, 96],
    notes: ['배후 기습 감지', '앞기둥 체중 이동', '6F 6톤 뒷발 기둥 강타!', '후방 적토·바위 폭발', '4기둥 안정 복귀'],
    line: '등 뒤로 달려드는 사자나 맹수를 향해 앞기둥에 체중을 싣고 거대한 뒷발 기둥을 수평으로 뻗어 날려버리는 배후 카운터 킥.',
    use: '100:1 · 사자 10마리 배후 기습 카운터 컷.',
    detail: '앞발 2개가 100% 지면에 고정된 상태에서 근경 뒷발이 F36~46 폭발적으로 후방 신장해 F44 충격파와 바위 파편을 날린다.',
    hit: 44,
    sfx: [{ f: 38, kind: 'whoosh' }, { f: 44, kind: 'stomp' }, { f: 45, kind: 'pop' }],
  },
  {
    id: 'tusk_skewer_charge',
    name: '저자세 상아 관통 직선 돌진 & 튕겨올리기',
    group: '공격',
    n: 120,
    travel: 164,
    keys: [10, 34, 62, 76, 106],
    notes: ['상아 수평 고정 발진', '시속 40km 관통 질주', '접촉 순간 상아 튕겨올림!', '황금 섬광·돌파편 폭발', '관성 감속 정착'],
    line: '상아를 수평 창처럼 낮춰 시속 40km로 직선 관통 돌진한 뒤, 충돌 찰나에 목을 위로 튕겨 적을 공중으로 날려버리는 필살 돌격.',
    use: '티렉스·코뿔소·하마 정면 승부 결정타 컷.',
    detail: 'F0~F60 귀 밀착 직선 돌격(fastEcho) → F62~76 폭발적 상향 상아 플릭 + 오타니 황금 리본 + 대형 충돌 섬광.',
    hit: 70,
    sfx: [{ f: 16, kind: 'stomp' }, { f: 44, kind: 'stomp' }, { f: 68, kind: 'slash' }, { f: 70, kind: 'pop' }],
  },

  // ======================== 반응 (+3 -> 4) ========================
  {
    id: 'surrounded_vigilance',
    name: '사자 10마리 포위전 좌우 3D 고속 경계 (0°↔180°)',
    group: '반응',
    n: 144,
    keys: [0, 34, 68, 104, 134],
    notes: ['우측 경계', '180° 좌측 고속 스냅', '좌측 양귀 전개 위협', '0° 우측 즉각 복귀', '사방 포위 제압'],
    line: '사방에서 에워싼 사자 10마리나 인간 100명을 향해 33각도 3D 회전으로 좌우를 번갈아 제압하는 6톤 포위 경계.',
    use: '다수 포위전 중반 긴장 고조 컷(정면 멍때림 0!).',
    detail: '0°→180°(F20~42) 및 180°→0°(F88~110) 22F 고속 2.5D 스냅 회전(frontFreeze ≤ 5F, echo 0)으로 정면 멍때림을 원천 차단했다.',
    sfx: [{ f: 30, kind: 'snort' }, { f: 98, kind: 'trumpet' }],
  },
  {
    id: 'head_shake_shrug',
    name: '피격 3D 두상·거대 귀 펄럭임 털어내기',
    group: '반응',
    n: 126,
    keys: [0, 22, 46, 74, 108],
    notes: ['피격 웅크림', '+82° 1차 3D 두상 스윙', '거대 귀 어깨 강타 반전', '2차 감속 털어내기', '냉정 재조준'],
    line: '안면 충격을 받은 뒤 묵직한 33각도 3D 두상 회전과 거대한 양귀의 찰싹이는 반동으로 먼지와 충격을 시원하게 털어내는 동작.',
    use: '중타 피격 후 회복 컷 · 6톤 맷집 과시 인서트.',
    detail: '폰 진동식 X축 떨기 금지: 10~12F 묵직한 3D 두상 왕복 회전(headYaw) + 전신 파동 + 실루엣 바깥 적토 먼지 비산을 결합했다.',
    sfx: [{ f: 22, kind: 'whoosh' }, { f: 48, kind: 'whoosh' }, { f: 74, kind: 'snort' }],
  },
  {
    id: 'ear_shield_brace',
    name: '치명타 정면 버팀 · 장갑 이마 방어 & 반격 응축',
    group: '반응',
    n: 126,
    keys: [10, 34, 58, 86, 114],
    notes: ['4기둥 광폭 접지', '두꺼운 장갑 이마 전방 고정', '치명타 충격 흡수 버팀', '상아·근육 반격 응축', '즉시 반격 준비'],
    line: '4개의 나무기둥 다리를 넓게 벌려 사바나에 뿌리내리고 두께 4cm 가죽과 거대한 두개골 이마로 적의 필살기를 정면에서 받아내는 탱킹 자세.',
    use: '티렉스·하마·코뿔소 강타 버티기 방어 컷 · 6톤 맷집 도해.',
    detail: 'F28~76 4발 완전 접지 저자세 방어 + F52 충격 스파크·미세 지면 슬라이드 후 흔들림 없이 반격 자세로 복귀한다.',
    hit: 52,
    sfx: [{ f: 52, kind: 'stomp' }, { f: 84, kind: 'snort' }],
  },

  // ======================== 쓰러짐 (+3 -> 3) ========================
  {
    id: 'collapse_fall',
    name: '6톤 거구 치명타 붕괴 쓰러짐 (대지 진동)',
    group: '쓰러짐',
    n: 150,
    keys: [0, 34, 68, 98, 136],
    notes: ['치명타 비틀거림', '앞기둥 무릎 꺾임', '6톤 거구 측면 기울어짐', 'F98 대지 대충돌 붕괴!', '적토 구름·완전 다운'],
    line: '누적 치명타 끝에 난공불락이던 6,000kg 거구가 앞무릎부터 천천히 꺾이며 대지를 뒤흔드는 거대한 먼지 구름과 함께 무너지는 붕괴 컷.',
    use: '티렉스 결정타 패배 · 1,000판 시뮬레이션 KO 다운 연출 컷.',
    detail: 'F24~98 6톤 질량감의 2단계 무릎 꺾임 → F98 지면 강충돌 지진파. 쓰러진 뒤에도 4다리·상아·코 모두 GROUND_Y 위로 선명하게 노출된다(땅 뚫기 0!).',
    hit: 98,
    sfx: [{ f: 42, kind: 'sigh' }, { f: 98, kind: 'stomp' }, { f: 99, kind: 'pop' }],
  },
  {
    id: 'down_exhaust',
    name: '다운 극한 탈진 · 느린 흉곽 호흡 & 코끝 숨결',
    group: '쓰러짐',
    n: 180,
    keys: [0, 44, 90, 134, 168],
    notes: ['다운 완전 탈진', '느린 6톤 흉곽 들숨', '바닥 위 코끝 숨결', '지친 귀 미세 떨림', '탈진 루프'],
    line: '사바나 대지에 쓰러진 6톤 거구가 느리고 무겁게 흉곽을 오르내리며 바닥에 놓인 코끝에서 희미한 숨결을 뿜어내는 다운 탈진 루프.',
    use: '패배 판정 대기 · 극적 부활 직전 긴장 정적 컷.',
    detail: 'prone 1.0 상태에서 4다리가 지면 위로 자연스럽게 접혀 보이고, 3.0초(180F) 느린 비대칭 호흡과 코끝 바이엘 4×4 숨결이 순환한다.',
    sfx: [{ f: 88, kind: 'sigh' }],
  },
  {
    id: 'titan_rise_roar',
    name: '6톤 기상 → 대지 울림 부활 트럼펫 포효',
    group: '쓰러짐',
    n: 180,
    keys: [12, 52, 92, 130, 166],
    notes: ['다운 의지 각성', '앞기둥 사바나 짚어 올림', '6톤 거구 완전 기립', '양귀 전개 부활 트럼펫!', '제왕 전투 복귀'],
    line: '쓰러졌던 6,000kg 거구가 앞기둥 다리로 대지를 밀어내며 악착같이 일어서자마자, 양귀를 활짝 펼치고 부활의 110dB 트럼펫 포효를 터뜨린다.',
    use: '역전 드라마 하이라이트 · 쓰러짐→탈진→부활 3연속 시퀀스 피날레.',
    detail: 'F20~102 부드러운 prone 1→0 기상(다리 순간이동 0, 무릎 위 꺾임 0) → F114~164 양귀 최대 전개 & 하늘을 가르는 부활 트럼펫 포효.',
    hit: 126,
    sfx: [{ f: 52, kind: 'step' }, { f: 96, kind: 'stomp' }, { f: 124, kind: 'trumpet' }],
  },
];

export function sampleElephantPhase2(id, f, ctx) {
  const { baseFat, userCrouch, userHeadPitch, userArch } = ctx;

  if (id === 'dust_bath_toss') {
    const dip = ramp(f, 12, 46) * (1 - ramp(f, 56, 74));
    const toss = win(f, 60, 78, 92, 126);
    const cx = 214;
    return {
      cx,
      crouch: dip * 0.22,
      bodyDrop: dip * 5.0 - toss * 2.5,
      pitch: dip * 0.06 - toss * 0.05,
      neckPitch: dip * 0.14 - toss * 0.12,
      headPitch: userHeadPitch + dip * 0.26 - toss * 0.22,
      earFlare: 0.22 + toss * 0.48,
      earFlap: sin(f * 0.16) * 0.35,
      trunk: {
        lift: -dip * 0.44 + toss * 1.18,
        curl: 0.20 + dip * 0.35 + toss * 0.92,
        reach: 1.0 + dip * 0.24,
        sway: 0,
        whip: toss * 0.4,
      },
      expression: toss > 0.25 ? 'fierce' : 'normal',
      dust: dip > 0.5 ? [{ x: cx + 98, y: GROUND_Y, size: 0.85, life: clamp(1 - abs(f - 46) / 18, 0, 1) }] : [],
      dustToss: f >= 74 && f <= 126 ? { x: cx + 76, y: GROUND_Y - 120, life: clamp((126 - f) / 52, 0, 1) } : null,
      tailWag: 0.45,
    };
  }

  if (id === 'mock_charge_ear_flare') {
    const cxAt = (t) => 204 + ramp(t, 18, 66) * (1 - ramp(t, 98, 134)) * 32;
    const worldX = (t) => cxAt(t) - 204;
    const cx = cxAt(f);
    const stomp = win(f, 76, 82, 88, 108);
    const flare = win(f, 14, 30, 96, 132);
    const feet = [
      worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 20, landF: 40, pinF: 68, liftH: 12 },
        { liftF: 100, landF: 122, pinF: 136, liftH: 10 },
      ], -40),
      worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 24, landF: 46, pinF: 68, liftH: 18 },
        { liftF: 104, landF: 126, pinF: 136, liftH: 11 },
      ], 56),
      worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 38, landF: 58, pinF: 68, liftH: 12 },
        { liftF: 108, landF: 128, pinF: 136, liftH: 10 },
      ], -54),
      worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 44, landF: 81, pinF: 81, bias: 6, liftH: 28 },
        { liftF: 112, landF: 132, pinF: 136, liftH: 12 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.25);
    return {
      cx,
      crouch: stomp * 0.22 + imp.frontImpact * 0.14,
      bodyDrop: stomp * 6.0 + imp.frontImpact * 5.5 - flare * 2.0,
      pitch: -flare * 0.04 + stomp * 0.06 + imp.frontImpact * 0.04,
      headPitch: userHeadPitch - flare * 0.14 + stomp * 0.16,
      earFlare: 0.28 + flare * 1.00, // Giant African ears SNAP FULL WIDE!
      earFlap: flare > 0.5 ? sin(f * 0.42) * 0.32 : 0,
      earPin: 0,
      trunk: {
        lift: flare * 0.62 - stomp * 0.18,
        curl: 0.45 + flare * 0.35,
        reach: 1.0,
        sway: sin(f * 0.28) * 0.32 * flare,
        whip: 0,
      },
      feet,
      expression: flare > 0.25 ? 'roar' : 'fierce',
      roarWave: f >= 30 && f <= 60 ? { life: clamp((60 - f) / 30, 0, 1), scale: 0.95 } : null,
      stompWave: f >= 81 && f <= 112 ? { x: feet[3].x, y: GROUND_Y, life: clamp((112 - f) / 31, 0, 1), scale: 1.15 } : null,
      shake: f >= 81 && f <= 94 ? { x: sin(f * 3.1) * 4.5, y: cos(f * 2.8) * 4.5 } : null,
      dust: imp.dust,
    };
  }

  if (id === 'musth_glare_3d') {
    const turn = win(f, 16, 44, 92, 122);
    return {
      cx: 214,
      crouch: 0.14 + turn * 0.12,
      bodyDrop: 3.0 + turn * 2.5,
      pitch: 0.03 + turn * 0.02,
      headYaw: turn * (48 * PI / 180), // Sharp 48deg 3/4 bull musth glare!
      headPitch: userHeadPitch + 0.06,
      earFlare: 0.36 + turn * 0.48,
      earFlap: sin(f * 0.10) * 0.12,
      trunk: {
        lift: 0.08 + turn * 0.14,
        curl: 0.56 + turn * 0.22,
        reach: 0.96,
        sway: sin(f * 0.08) * 0.14,
        whip: 0,
      },
      expression: 'charge',
      steam: 0.34 + turn * 0.36,
      tailWag: 0.25,
    };
  }

  if (id === 'stealth_approach') {
    const cx = 214;
    const worldX = (t) => pulsedWorldX(t, 138, 76, 0.14, 0.18, 2);
    const feet = [
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -38, period: 138, phaseOffset: 0.00, stanceFrac: 0.74, liftH: 9 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 138, phaseOffset: 0.24, stanceFrac: 0.74, liftH: 9 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -52, period: 138, phaseOffset: 0.50, stanceFrac: 0.74, liftH: 9 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  44, period: 138, phaseOffset: 0.74, stanceFrac: 0.74, liftH: 9 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 0.65);
    const ph = f / 138;
    return {
      cx,
      scrollX: worldX(f),
      crouch: 0.26,
      bodyDrop: 4.5 + imp.frontImpact * 2.6 + sin(ph * PI * 4) * 1.0,
      pitch: 0.055 + imp.frontImpact * 0.02,
      neckPitch: 0.08,
      headPitch: userHeadPitch + 0.14,
      earFlare: 0.22,
      earPin: 0.38,
      trunk: { lift: -0.06, curl: -0.35, reach: 0.94, sway: sin(ph * PI * 2) * 0.12, whip: 0 },
      feet,
      expression: 'fierce',
      steam: 0.28,
      dust: imp.dust,
    };
  }

  if (id === 'tactical_backstep') {
    const cx = 216;
    const worldX = (t) => pulsedWorldX(t, 126, -74, 0.16, 0.18, 2);
    const feet = [
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -38, period: 126, phaseOffset: 0.00, stanceFrac: 0.74, liftH: 10, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 126, phaseOffset: 0.24, stanceFrac: 0.74, liftH: 10, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -52, period: 126, phaseOffset: 0.50, stanceFrac: 0.74, liftH: 10, dir: -1 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  44, period: 126, phaseOffset: 0.74, stanceFrac: 0.74, liftH: 10, dir: -1 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 0.70);
    const ph = f / 126;
    return {
      cx,
      scrollX: worldX(f),
      crouch: 0.18,
      bodyDrop: 3.0 + imp.hindImpact * 2.8 + sin(ph * PI * 4) * 1.2,
      pitch: -0.02 - imp.hindImpact * 0.02,
      headPitch: userHeadPitch + 0.08,
      earFlare: 0.58,
      earFlap: sin(ph * PI * 2) * 0.22,
      trunk: { lift: 0.12, curl: 0.52, reach: 0.96, sway: sin(ph * PI * 2) * 0.16, whip: 0 },
      feet,
      expression: 'fierce',
      steam: 0.34,
      dust: imp.dust,
    };
  }

  if (id === 'dust_skid_brake') {
    const runT = clamp(f / 36, 0, 1);
    const brakeT = ramp(f, 34, 46) * (1 - ramp(f, 76, 102));
    const scrollX = f <= 36 ? f * 4.8 : (36 * 4.8 + (1 - pow(1 - clamp((f - 36) / 48, 0, 1), 2.4)) * 78);
    const cx = 204 + runT * 24 + brakeT * 10;
    const ph = (f % 36) / 36;
    const runBlend = 1 - ramp(f, 30, 42);
    const fLH = ambleLeg(ph + 0.0, 62 * runBlend, 18 * runBlend);
    const fLF = ambleLeg(ph + 0.5, 62 * runBlend, 18 * runBlend);
    const fRH = ambleLeg(ph + 0.15, 62 * runBlend, 18 * runBlend);
    const fRF = ambleLeg(ph + 0.65, 62 * runBlend, 18 * runBlend);
    const dust = [];
    if (f >= 36 && f <= 94) {
      const life = clamp((94 - f) / 58, 0, 1);
      dust.push({ x: cx + 58, y: GROUND_Y, size: 1.65, life });
      dust.push({ x: cx - 42, y: GROUND_Y, size: 1.45, life });
      dust.push({ x: cx + 22, y: GROUND_Y, size: 1.25, life: life * 0.85 });
    }
    return {
      cx,
      scrollX,
      crouch: brakeT * 0.38,
      bodyDrop: brakeT * 8.5,
      pitch: -brakeT * 0.10 + runBlend * 0.04,
      headPitch: userHeadPitch - brakeT * 0.14 + runBlend * 0.12,
      earFlare: 0.20 + brakeT * 0.85,
      earPin: runBlend * 0.88,
      trunk: { lift: brakeT * 0.42 - runBlend * 0.08, curl: mix(-0.75, 0.55, brakeT), reach: 0.96, sway: 0, whip: 0 },
      feet: [
        { x: cx - 40 + fLH.dx - brakeT * 10, lift: fLH.lift },
        { x: cx + 56 + fLF.dx + brakeT * 16, lift: fLF.lift },
        { x: cx - 54 + fRH.dx - brakeT * 14, lift: fRH.lift },
        { x: cx + 44 + fRF.dx + brakeT * 18, lift: fRF.lift },
      ],
      expression: 'charge',
      shake: brakeT > 0.35 ? { x: sin(f * 3.0) * 3.2 * brakeT, y: cos(f * 2.5) * 2.5 * brakeT } : null,
      dust,
    };
  }

  if (id === 'trench_stride_surge') {
    // Authentic zero-slip 6-ton trench vault: front quarters rear over trench & SLAM at F76 while hind pillars step across!
    const coil = win(f, 8, 22, 26, 36);
    const surge = ramp(f, 26, 54) * (1 - ramp(f, 64, 76));
    const land = win(f, 74, 77, 86, 108);
    const scrollFn = buildBeatWorldX([
      { f0: 26, f1: 76, dist: 96, power: 1.05 },
      { f0: 76, f1: 96, dist: 16, power: 0.75 },
    ]);
    const cx = 212;
    const feet = [
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 32, landF: 54, pinF: 56, liftH: 15 },
        { liftF: 68, landF: 90, pinF: 96, liftH: 13 },
      ], -40),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 26, landF: 76, pinF: 96, liftH: 34 },
      ], 56),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 44, landF: 66, pinF: 68, liftH: 16 },
        { liftF: 78, landF: 98, pinF: 96, liftH: 13 },
      ], -54),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 28, landF: 76, pinF: 96, liftH: 38 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.45);
    return {
      cx,
      scrollX: scrollFn(f),
      rear: surge * 0.42,
      crouch: coil * 0.32 + land * 0.28 + imp.frontImpact * 0.18,
      spineStretch: surge * 0.12,
      bodyDrop: coil * 7.5 + land * 8.0 + imp.frontImpact * 5.0,
      pitch: coil * 0.06 - surge * 0.14 + land * 0.08,
      headPitch: userHeadPitch - surge * 0.22 + land * 0.14,
      earFlare: 0.24 + surge * 0.85,
      earPin: coil * 0.45,
      trunk: { lift: surge * 0.88 - land * 0.14, curl: 0.45 + surge * 0.42, reach: 1.06, sway: 0, whip: 0 },
      feet,
      paws: surge > 0.04 ? [
        { x: cx + 70, y: GROUND_Y - 34 - surge * 28, weight: surge, ang: 0.15 },
        { x: cx + 52, y: GROUND_Y - 28 - surge * 32, weight: surge, ang: 0.22 },
      ] : null,
      expression: surge > 0.2 ? 'roar' : 'charge',
      stompWave: f >= 76 && f <= 108 ? { x: feet[3].x, y: GROUND_Y, life: clamp((108 - f) / 32, 0, 1), scale: 1.35 } : null,
      shake: f >= 76 && f <= 88 ? { x: sin(f * 3.1) * 5.0, y: cos(f * 2.8) * 5.5 } : null,
      dust: imp.dust,
    };
  }

  if (id === 'zero_burst_charge') {
    // 0 -> 40km/h EXPLOSIVE ZERO-SLIP BURST: dead-still coiled stance (F0..28) -> 3 accelerating thunderous "쿵! 쿵! 쿵!" bounds!
    const still = 1 - ramp(f, 26, 34);
    const burst = ramp(f, 28, 40);
    const scrollFn = buildBeatWorldX([
      { f0: 28, f1: 54, dist: 50, power: 1.35 },
      { f0: 54, f1: 80, dist: 60, power: 1.05 },
      { f0: 80, f1: 108, dist: 64, power: 0.96 },
    ]);
    const cx = 216;
    const feet = [
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 36, landF: 52, pinF: 56, liftH: 16 },
        { liftF: 62, landF: 78, pinF: 84, liftH: 18 },
        { liftF: 88, landF: 104, pinF: 108, liftH: 18 },
      ], -40),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 28, landF: 44, pinF: 52, liftH: 19 },
        { liftF: 54, landF: 70, pinF: 78, liftH: 21 },
        { liftF: 80, landF: 96, pinF: 108, liftH: 21 },
      ], 56),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 40, landF: 56, pinF: 62, liftH: 16 },
        { liftF: 66, landF: 82, pinF: 88, liftH: 18 },
        { liftF: 92, landF: 106, pinF: 108, liftH: 18 },
      ], -54),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 31, landF: 48, pinF: 56, liftH: 20 },
        { liftF: 58, landF: 74, pinF: 82, liftH: 22 },
        { liftF: 84, landF: 100, pinF: 108, liftH: 22 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.48);
    return {
      cx,
      scrollX: scrollFn(f),
      crouch: still * 0.34 + burst * (0.14 + imp.frontImpact * 0.16),
      bodyDrop: still * 8.5 + burst * (2.2 + imp.frontImpact * 8.2 + imp.hindImpact * 4.2),
      pitch: still * 0.07 + burst * (0.045 + imp.frontImpact * 0.065 - imp.hindImpact * 0.04),
      headPitch: userHeadPitch + still * 0.16 + burst * (0.14 + imp.frontImpact * 0.07),
      earFlare: still * 0.65,
      earPin: burst * 0.94,
      trunk: { lift: -0.06, curl: mix(0.28, -0.82, burst), reach: 0.92, sway: 0, whip: 0 },
      feet,
      expression: 'charge',
      echo: win(f, 30, 38, 66, 98) * 0.52,
      stompWave: imp.frontImpact > 0.25 ? { x: feet[3].x, y: GROUND_Y, life: imp.frontImpact, scale: 1.18 } : null,
      shake: imp.maxImpact > 0.22 ? { x: (f % 2 === 0 ? 1 : -1) * imp.maxImpact * 3.0, y: imp.frontImpact * 5.0 + imp.hindImpact * 2.5 } : null,
      dust: imp.dust,
    };
  }

  if (id === 'river_snorkel_swim') {
    // ICONIC REAL ELEPHANT SWIMMING: Massive body submerged in Zambezi River, TRUNK RAISED HIGH AS PERISCOPE SNORKEL!
    const ph = f / 120;
    const cx = 216;
    const fLH = forwardSwimLeg(ph + 0.00, 56, 20);
    const fLF = forwardSwimLeg(ph + 0.32, 62, 22);
    const fRH = forwardSwimLeg(ph + 0.50, 56, 20);
    const fRF = forwardSwimLeg(ph + 0.82, 62, 22);
    const bob = sin(ph * PI * 2) * 3.2;
    return {
      cx,
      bodyDrop: 17 + bob, // Deep submerged 6-ton barrel in Zambezi River!
      pitch: -0.06 + sin(ph * PI * 2) * 0.025,
      neckPitch: -0.14,
      headPitch: userHeadPitch - 0.16,
      earFlare: 0.34,
      earFlap: sin(ph * PI * 4) * 0.32,
      trunk: {
        lift: 1.16 + sin(ph * PI * 2) * 0.06, // Iconic high periscope snorkel strictly ABOVE waterline!
        curl: 0.42,
        reach: 1.08,
        sway: sin(ph * PI * 2) * 0.12,
        whip: 0,
      },
      feet: [
        { x: cx - 38 + fLH.dx, lift: fLH.lift, toePitch: fLH.toePitch },
        { x: cx + 54 + fLF.dx, lift: fLF.lift, toePitch: fLF.toePitch },
        { x: cx - 52 + fRH.dx, lift: fRH.lift, toePitch: fRH.toePitch },
        { x: cx + 42 + fRF.dx, lift: fRF.lift, toePitch: fRF.toePitch },
      ],
      expression: 'normal',
      steam: 0.42, // Snorkel tip vapor puff above river!
      water: { surfaceY: GROUND_Y - 56, wake: 0.85, bowWave: 0.88 },
    };
  }

  if (id === 'water_trunk_spray') {
    const dip = ramp(f, 10, 40) * (1 - ramp(f, 52, 66));
    const spray = win(f, 58, 72, 114, 134);
    const cx = 212;
    return {
      cx,
      crouch: dip * 0.20,
      bodyDrop: 4 + dip * 5.0 - spray * 2.5,
      pitch: dip * 0.06 - spray * 0.06,
      headPitch: userHeadPitch + dip * 0.22 - spray * 0.20,
      earFlare: 0.26 + spray * 0.65,
      earFlap: sin(f * 0.18) * 0.28,
      trunk: {
        lift: -dip * 0.42 + spray * 0.82,
        curl: dip * 0.18 + spray * 0.26,
        reach: 1.0 + dip * 0.18 + spray * 0.24,
        sway: spray > 0.3 ? sin(f * 0.22) * 0.22 : 0,
        whip: 0,
      },
      expression: spray > 0.25 ? 'roar' : 'normal',
      waterSpray: spray > 0.18 ? { life: spray, f, scale: 1.25 } : null,
      water: { surfaceY: GROUND_Y - 20, wake: 0.55, bowWave: 0.2 },
    };
  }

  if (id === 'river_bank_surge') {
    const cx = 220;
    const worldX = (t) => pulsedWorldX(t, 48, 86, 0.30, 0.20, 2);
    const feet = [
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -40, period: 48, phaseOffset: 0.00, stanceFrac: 0.48, liftH: 22 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 48, phaseOffset: 0.46, stanceFrac: 0.48, liftH: 24 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: 48, phaseOffset: 0.08, stanceFrac: 0.48, liftH: 22 }),
      worldLockedCyclicFoot(f, worldX, { cx, restOffset:  44, period: 48, phaseOffset: 0.54, stanceFrac: 0.48, liftH: 24 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.35);
    const splashes = feet
      .filter((ft) => ft.impact > 0.12)
      .map((ft) => ({ x: ft.x, life: ft.impact, scale: 1.32, dir: 0.4 }));
    const ph = (f % 48) / 48;
    return {
      cx,
      scrollX: worldX(f),
      crouch: 0.16 + imp.frontImpact * 0.12,
      bodyDrop: 2.5 + imp.frontImpact * 7.2 + imp.hindImpact * 3.5,
      pitch: 0.04 + imp.frontImpact * 0.055 - imp.hindImpact * 0.035,
      headPitch: userHeadPitch + 0.10 + imp.frontImpact * 0.05,
      earFlare: 0.45,
      earPin: 0.65,
      trunk: { lift: 0.28, curl: 0.48, reach: 0.96, sway: sin(ph * PI * 2) * 0.2, whip: 0 },
      feet,
      expression: 'charge',
      shake: imp.frontImpact > 0.28 ? { x: (f % 2 === 0 ? 1 : -1) * 1.8 * imp.frontImpact, y: imp.frontImpact * 3.8 } : null,
      water: { surfaceY: GROUND_Y - 22, wake: 0.95, bowWave: 0.92, splashes },
    };
  }

  if (id === 'juggernaut_ram') {
    // MAKACHEV / BULLDOZER 6-TON ZERO-SLIP HIGH-SPEED RAM!
    // F0..26 deep coiled stance (worldX=0) -> F26..52 2 thunderous power bounds (+108px) -> F52 collision & braced hold!
    const coil = ramp(f, 8, 26) * (1 - ramp(f, 26, 32));
    const dash = ramp(f, 26, 50);
    const recover = ramp(f, 68, 108);
    const active = dash * (1 - recover);
    const scrollFn = buildBeatWorldX([
      { f0: 26, f1: 52, dist: 108, power: 1.25 },
      { f0: 52, f1: 64, dist: 14, power: 0.65 },
    ]);
    const cx = 216;
    const feet = [
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 30, landF: 44, pinF: 52, liftH: 18 },
        { liftF: 56, landF: 68, pinF: 68, liftH: 14 },
      ], -40),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 26, landF: 40, pinF: 44, liftH: 20 },
        { liftF: 44, landF: 56, pinF: 68, bias: 8, liftH: 18 },
      ], 56),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 34, landF: 48, pinF: 54, liftH: 19 },
        { liftF: 60, landF: 72, pinF: 68, liftH: 14 },
      ], -54),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 28, landF: 42, pinF: 46, liftH: 21 },
        { liftF: 46, landF: 58, pinF: 68, bias: 10, liftH: 19 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.55);
    const impact = f >= 50 && f <= 84;
    return {
      cx,
      scrollX: scrollFn(f),
      crouch: coil * 0.42 + active * 0.26 + imp.frontImpact * 0.14,
      bodyDrop: coil * 10.5 + active * 5.0 + imp.frontImpact * 5.5,
      pitch: coil * 0.08 + active * 0.11,
      neckPitch: active * 0.14,
      headPitch: userHeadPitch + coil * 0.14 + active * 0.22,
      earFlare: 0.10,
      earPin: 0.96, // EARS PINNED FLAT BACK!
      trunk: { lift: -0.10, curl: -0.90, reach: 0.85, sway: 0, whip: 0 },
      feet,
      expression: 'charge',
      echo: win(f, 26, 34, 50, 58) * 0.88,
      tuskSpark: win(f, 50, 52, 56, 64),
      stompWave: impact ? { x: cx + 74, y: GROUND_Y, life: clamp((84 - f) / 34, 0, 1), scale: 1.48, shatter: true } : null,
      shake: f >= 50 && f <= 64 ? { x: sin(f * 3.4) * 7.5, y: cos(f * 3.1) * 6.0 } : (imp.frontImpact > 0.3 ? { x: 0, y: imp.frontImpact * 4.2 } : null),
      dust: imp.dust,
    };
  }

  if (id === 'trunk_grab_slam') {
    const reach = ramp(f, 12, 42) * (1 - ramp(f, 54, 72));
    const liftUp = ramp(f, 52, 82) * (1 - ramp(f, 84, 96));
    const slam = ramp(f, 86, 98) * (1 - ramp(f, 114, 144));
    const cx = 212 + reach * 12 - liftUp * 8 + slam * 14;
    const inSwipe = f >= 86 && f <= 106;
    const apex = win(f, 96, 98, 102, 108);
    return {
      cx,
      rear: 0, // Rock-solid 4-pillar ground stance during trunk grab & slam!
      crouch: reach * 0.16 + slam * 0.32,
      bodyDrop: reach * 4.0 - liftUp * 2.5 + slam * 9.0,
      pitch: reach * 0.06 - liftUp * 0.10 + slam * 0.11,
      headPitch: userHeadPitch + reach * 0.14 - liftUp * 0.30 + slam * 0.36,
      earFlare: 0.25 + liftUp * 0.85 + slam * 0.60,
      trunk: {
        lift: reach * 0.12 + liftUp * 1.30 - slam * 0.48,
        curl: reach * 0.65 + liftUp * 1.05 + slam * 0.12,
        reach: 1.0 + reach * 0.32 + slam * 0.28,
        sway: 0,
        whip: slam * 0.85,
      },
      feet: pinInPlaceFeet(212, [-40, 56, -54, 44]),
      expression: liftUp > 0.25 ? 'roar' : 'charge',
      swipeTrail: inSwipe ? { mode: 'trunk', f0: 86, f1: 104, span: 8, life: clamp((108 - f) / 14, 0, 1), apex, dir: 0.8, scale: 1.25 } : null,
      stompWave: f >= 97 && f <= 132 ? { x: cx + 112, y: GROUND_Y, life: clamp((132 - f) / 35, 0, 1), scale: 1.40, shatter: true } : null,
      shake: f >= 97 && f <= 112 ? { x: sin(f * 3.3) * 6.5, y: cos(f * 3.0) * 6.5 } : null,
    };
  }

  if (id === 'twin_tusk_sweep') {
    const load1 = ramp(f, 8, 36) * (1 - ramp(f, 40, 48));
    const sw1 = win(f, 40, 54, 60, 72);
    const sw2 = win(f, 70, 84, 92, 114);
    const cx = 212 + sw1 * 14 + sw2 * 10;
    const headYaw = (-load1 * 0.65 + sw1 * 0.78 - sw2 * 0.82);
    const inS1 = f >= 42 && f <= 62;
    const inS2 = f >= 72 && f <= 92;
    return {
      cx,
      crouch: 0.20,
      bodyDrop: 4.5,
      pitch: 0.04,
      headYaw,
      headPitch: userHeadPitch + 0.10 - sw1 * 0.18 + sw2 * 0.08,
      earFlare: 0.38 + (sw1 + sw2) * 0.68,
      trunk: { lift: 0.35 + (sw1 + sw2) * 0.32, curl: 0.65, reach: 0.96, sway: headYaw * 1.4, whip: (sw1 + sw2) * 0.4 },
      feet: pinInPlaceFeet(212, [-40, 56, -54, 44]),
      expression: 'charge',
      tuskSpark: max(win(f, 52, 56, 58, 62), win(f, 80, 84, 86, 90)),
      swipeTrail: inS1
        ? { mode: 'tusk', f0: 42, f1: 60, span: 8, life: clamp((64 - f) / 14, 0, 1), apex: win(f, 52, 56, 58, 62), dir: -0.25, scale: 1.2 }
        : (inS2 ? { mode: 'tusk', f0: 72, f1: 90, span: 8, life: clamp((94 - f) / 14, 0, 1), apex: win(f, 80, 84, 86, 90), dir: 0.35, scale: 1.2 } : null),
      shake: (win(f, 52, 56, 58, 62) > 0.3 || win(f, 80, 84, 86, 90) > 0.3) ? { x: sin(f * 3.1) * 5.0, y: cos(f * 2.8) * 4.0 } : null,
    };
  }

  if (id === 'advance_trample_combo') {
    // TRUE ZERO-SLIP 3-BEAT ADVANCING TRAMPLE & TUSK GORE COMBO ("쿵! — 쿵! — 쾅!!")
    // World advances ONLY in 3 synchronized bursts; every planted pillar stays 100% locked to savanna earth (0.00px slip)!
    const scrollFn = buildBeatWorldX([
      { f0: 14, f1: 42, dist: 50, power: 1.15 },  // Beat 1: Right Front 6-ton Stomp (lands F42!)
      { f0: 50, f1: 78, dist: 52, power: 1.15 },  // Beat 2: Left Front 6-ton Stomp (lands F78!)
      { f0: 86, f1: 116, dist: 54, power: 1.20 }, // Beat 3: Explosive Tusk Uppercut Gore (F116!)
    ]);
    const cx = 214;
    const feet = [
      // farHind follows Beat 1 & Beat 3
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 24, landF: 44, pinF: 46, liftH: 14 },
        { liftF: 62, landF: 82, pinF: 84, liftH: 14 },
        { liftF: 94, landF: 114, pinF: 162, liftH: 15 },
      ], -40),
      // farFront delivers BEAT 2 crushing stomp at F78, then plants solidly for Beat 3!
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 50, landF: 78, pinF: 80, bias: 4, liftH: 36 },
        { liftF: 96, landF: 114, pinF: 162, bias: 0, liftH: 20 },
      ], 56),
      // nearHind drives behind Beat 1, Beat 2, Beat 3
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 30, landF: 50, pinF: 50, liftH: 14 },
        { liftF: 68, landF: 88, pinF: 86, liftH: 14 },
        { liftF: 102, landF: 122, pinF: 162, liftH: 15 },
      ], -54),
      // nearFront delivers BEAT 1 crushing stomp at F42, then drives BEAT 3 gore lunge at F108!
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 14, landF: 42, pinF: 44, bias: 4, liftH: 38 },
        { liftF: 86, landF: 108, pinF: 162, bias: 0, liftH: 26 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.48);
    const step1 = win(f, 14, 28, 36, 42);
    const step2 = win(f, 50, 64, 72, 78);
    const gore  = win(f, 94, 114, 124, 148);
    const hit1 = f >= 42 && f <= 66;
    const hit2 = f >= 78 && f <= 102;
    const inGoreSwipe = f >= 102 && f <= 126;
    return {
      cx,
      scrollX: scrollFn(f),
      rear: 0,
      crouch: imp.frontImpact * 0.24 + (hit1 || hit2 ? 0.10 : 0),
      bodyDrop: imp.frontImpact * 9.0 + imp.hindImpact * 3.5 - (step1 + step2) * 2.5 - gore * 2.5,
      pitch: -(step1 + step2) * 0.06 + imp.frontImpact * 0.07 - gore * 0.11,
      headPitch: userHeadPitch - gore * 0.48 + (step1 + step2) * 0.08 + imp.frontImpact * 0.08,
      earFlare: 0.35 + (step1 + step2) * 0.45 + gore * 0.85,
      trunk: { lift: 0.15 + gore * 1.12, curl: 0.50 + gore * 0.45, reach: 1.0, sway: sin(f * 0.14) * 0.22, whip: gore * 0.35 },
      feet,
      expression: gore > 0.2 ? 'roar' : 'charge',
      echo: max(win(f, 24, 34, 42, 46), win(f, 60, 70, 78, 82), win(f, 96, 106, 116, 122)) * 0.48,
      tuskSpark: win(f, 112, 116, 118, 124),
      swipeTrail: inGoreSwipe ? { mode: 'tusk', f0: 102, f1: 122, span: 9, life: clamp((126 - f) / 14, 0, 1), apex: win(f, 112, 116, 118, 124), dir: -0.55, scale: 1.25 } : null,
      stompWave: hit1
        ? { x: feet[3].x, y: GROUND_Y, life: clamp((66 - f) / 24, 0, 1), scale: 1.24 }
        : (hit2 ? { x: feet[1].x, y: GROUND_Y, life: clamp((102 - f) / 24, 0, 1), scale: 1.28 } : null),
      shake: (f >= 42 && f <= 50) || (f >= 78 && f <= 86) || (f >= 114 && f <= 126) ? { x: sin(f * 3.2) * 5.5, y: cos(f * 2.9) * 5.8 } : null,
      dust: imp.dust,
    };
  }

  if (id === 'ground_headbutt_crush') {
    const load = ramp(f, 10, 38) * (1 - ramp(f, 44, 52));
    const crush = ramp(f, 44, 56) * (1 - ramp(f, 92, 124));
    const cx = 212 + crush * 14;
    return {
      cx,
      crouch: load * 0.24 + crush * 0.56,
      bodyDrop: -load * 3.0 + crush * 10.0,
      pitch: -load * 0.08 + crush * 0.18,
      neckPitch: crush * 0.24,
      headPitch: userHeadPitch - load * 0.18 + crush * 0.36,
      earFlare: 0.22 + load * 0.55,
      earPin: crush * 0.72,
      trunk: { lift: load * 0.45 - crush * 0.34, curl: -crush * 0.72, reach: 0.90, sway: 0, whip: 0 },
      feet: pinInPlaceFeet(212, [-40, 56, -54, 44]),
      expression: 'charge',
      stompWave: f >= 55 && f <= 92 ? { x: cx + 82, y: GROUND_Y, life: clamp((92 - f) / 37, 0, 1), scale: 1.38, shatter: true } : null,
      shake: f >= 55 && f <= 70 ? { x: sin(f * 3.3) * 6.5, y: cos(f * 2.9) * 6.5 } : null,
    };
  }

  if (id === 'hind_pillar_kick') {
    const load = ramp(f, 8, 30) * (1 - ramp(f, 34, 42));
    const kick = win(f, 34, 44, 54, 78);
    const cx = 218 + kick * 10;
    return {
      cx,
      crouch: load * 0.24,
      bodyDrop: load * 5.0,
      pitch: 0.04 + kick * 0.14, // Weight shifts heavily forward onto front pillars!
      headPitch: userHeadPitch + kick * 0.14,
      earFlare: 0.30 + kick * 0.65,
      trunk: { lift: 0.10, curl: 0.45, reach: 0.96, sway: 0, whip: 0 },
      feet: [
        { x: cx - 40, lift: 0 },
        { x: cx + 56, lift: 0 },
        { x: cx - 52 - kick * 46, lift: kick * 32, toePitch: kick * 0.45 }, // Massive near hind pillar kicks straight back!
        { x: cx + 44, lift: 0 },
      ],
      expression: 'fierce',
      rockShards: f >= 43 && f <= 72 ? [{ x: cx - 110, y: GROUND_Y - 40, f0: 43, dur: 26, n: 14, ang: -2.6, spread: 1.1, scale: 1.15 }] : null,
      shake: f >= 43 && f <= 54 ? { x: sin(f * 3.2) * 5.0, y: cos(f * 2.8) * 4.0 } : null,
      dust: f >= 43 && f <= 72 ? [{ x: cx - 98, y: GROUND_Y, size: 1.3, life: clamp((72 - f) / 29, 0, 1) }] : [],
    };
  }

  if (id === 'tusk_skewer_charge') {
    // 2 thunderous zero-slip charge strides -> braced front-pillar plant at F68 -> explosive F72 upward tusk skewer flick!
    const scrollFn = buildBeatWorldX([
      { f0: 0, f1: 32, dist: 54, power: 1.05 },
      { f0: 32, f1: 68, dist: 62, power: 1.10 },
      { f0: 68, f1: 82, dist: 14, power: 0.65 },
    ]);
    const cx = 214;
    const feet = [
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 8, landF: 24, pinF: 30, liftH: 18 },
        { liftF: 40, landF: 58, pinF: 68, liftH: 19 },
        { liftF: 70, landF: 84, pinF: 82, liftH: 12 },
      ], -40),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 0, landF: 16, pinF: 22, liftH: 19 },
        { liftF: 30, landF: 46, pinF: 54, liftH: 21 },
        { liftF: 56, landF: 70, pinF: 82, bias: 6, liftH: 16 },
      ], 56),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 12, landF: 28, pinF: 34, liftH: 18 },
        { liftF: 44, landF: 62, pinF: 72, liftH: 19 },
        { liftF: 74, landF: 88, pinF: 82, liftH: 12 },
      ], -54),
      worldLockedScheduledFoot(f, scrollFn, cx, [
        { liftF: 3, landF: 19, pinF: 26, liftH: 20 },
        { liftF: 33, landF: 50, pinF: 58, liftH: 21 },
        { liftF: 58, landF: 72, pinF: 82, bias: 8, liftH: 17 },
      ], 44),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.45);
    const runT = 1 - ramp(f, 64, 78);
    const flick = win(f, 62, 72, 82, 106);
    const inSwipe = f >= 62 && f <= 82;
    const apex = win(f, 68, 72, 74, 80);
    return {
      cx,
      scrollX: scrollFn(f),
      crouch: runT * (0.20 + imp.frontImpact * 0.12),
      bodyDrop: runT * (3.0 + imp.frontImpact * 7.5 + imp.hindImpact * 3.5) - flick * 4.0,
      pitch: runT * (0.055 + imp.frontImpact * 0.055) - flick * 0.14,
      headPitch: userHeadPitch + runT * 0.18 - flick * 0.50,
      earFlare: 0.12 + flick * 0.96,
      earPin: runT * 0.92,
      trunk: { lift: -0.08 * runT + flick * 1.08, curl: mix(-0.84, 0.78, flick), reach: 0.92 + flick * 0.16, sway: 0, whip: flick * 0.4 },
      feet,
      expression: flick > 0.25 ? 'roar' : 'charge',
      echo: runT * 0.58,
      tuskSpark: apex,
      swipeTrail: inSwipe ? { mode: 'tusk', f0: 62, f1: 78, span: 8, life: clamp((82 - f) / 14, 0, 1), apex, dir: -0.6, scale: 1.25 } : null,
      stompWave: imp.frontImpact > 0.28 && runT > 0.2 ? { x: feet[3].x, y: GROUND_Y, life: imp.frontImpact, scale: 1.05 } : null,
      shake: apex > 0.2 ? { x: sin(f * 3.3) * 6.5 * apex, y: cos(f * 2.9) * 5.5 * apex } : (imp.frontImpact > 0.28 ? { x: 0, y: imp.frontImpact * 4.0 } : null),
      dust: imp.dust,
    };
  }

  if (id === 'surrounded_vigilance') {
    // Fast snappy 0° <-> 180° turns (frontFreeze <= 5F, ZERO blank front staring, echo = 0!)
    const t1 = ramp(f, 18, 42);
    const t2 = ramp(f, 88, 112);
    const yaw = (t1 - t2) * PI;
    const frontPeak = sin(yaw);
    return {
      cx: 216,
      crouch: 0.16,
      yaw,
      yawVel: 0,
      echo: 0,
      bodyDrop: 3.0,
      pitch: 0.02,
      headPitch: userHeadPitch,
      earFlare: 0.78 + frontPeak * 0.42, // Giant ears flared alertly!
      trunk: { lift: 0.24 + frontPeak * 0.26, curl: 0.56, reach: 0.98, sway: 0, whip: 0 },
      expression: 'fierce',
      steam: 0.40,
    };
  }

  if (id === 'head_shake_shrug') {
    // Weighty 10-12F 3D head yaw + giant ear slapping + traveling body wave + outer dust spray (ZERO phone vibration!)
    const active = win(f, 10, 22, 86, 112);
    const wave = sin((f - 14) * 0.24); // ~26F full cycle (~13F per side = heavy 1-ton skull momentum!)
    return {
      cx: 214,
      crouch: 0.14 * active,
      bodyDrop: 3.5 * active + sin(f * 0.24 - 0.8) * 2.0 * active,
      pitch: sin(f * 0.24 - 0.5) * 0.035 * active,
      arch: userArch + sin(f * 0.24 - 1.0) * 0.20 * active,
      bodyTwist: active,
      bodyTwistPhase: f * 0.24,
      headYaw: wave * (74 * PI / 180) * active,
      headPitch: userHeadPitch + 0.06 * active,
      earFlare: 0.35 + abs(wave) * 0.65 * active,
      earFlap: sin(f * 0.24 - 0.6) * 0.95 * active,
      trunk: { lift: 0.16 * active, curl: 0.45, reach: 1.0, sway: wave * 0.85 * active, whip: 0.65 * active },
      expression: active > 0.25 ? 'fierce' : 'normal',
      water: { shakeOnly: true, shakeSpray: active * 0.90 },
    };
  }

  if (id === 'ear_shield_brace') {
    const brace = ramp(f, 10, 32) * (1 - ramp(f, 94, 120));
    const impact = win(f, 48, 52, 56, 66);
    const cx = 216 - impact * 8;
    return {
      cx,
      crouch: brace * 0.38 + impact * 0.12,
      bodyDrop: brace * 9.0 + impact * 3.0,
      pitch: brace * 0.08,
      headPitch: userHeadPitch + brace * 0.24 - impact * 0.08,
      earFlare: 0.28 + brace * 0.52,
      earPin: impact * 0.55,
      trunk: { lift: -0.06, curl: -0.82 * brace, reach: 0.88, sway: 0, whip: 0 },
      feet: [
        { x: cx - 44 - brace * 10, lift: 0 },
        { x: cx + 60 + brace * 10, lift: 0 },
        { x: cx - 58 - brace * 12, lift: 0 },
        { x: cx + 48 + brace * 12, lift: 0 },
      ],
      expression: impact > 0.25 ? 'hurt' : 'charge',
      hitFlash: win(f, 50, 52, 54, 58),
      tuskSpark: impact,
      shake: impact > 0.2 ? { x: -4.5 * impact, y: 2.5 * impact } : null,
      dust: f >= 50 && f <= 80 ? [{ x: cx - 54, y: GROUND_Y, size: 1.25, life: clamp((80 - f) / 30, 0, 1) }] : [],
    };
  }

  if (id === 'collapse_fall') {
    // 2-stage 6-ton collapse: front knees buckle -> massive barrel settles heavily onto savanna dust!
    // ALL 4 massive legs stay cleanly visible ABOVE GROUND_Y!
    const stag = win(f, 10, 26, 36, 50);
    const kneeDrop = ramp(f, 34, 68);
    const fullDown = ramp(f, 64, 98);
    const crash = f >= 96 && f <= 136;
    const cx = 216 - stag * 12 - kneeDrop * 6;
    return {
      cx,
      crouch: kneeDrop * 0.45 * (1 - fullDown * 0.5),
      prone: fullDown,
      bodyDrop: stag * 4.0,
      pitch: -stag * 0.05 + kneeDrop * 0.12 - fullDown * 0.06,
      neckPitch: fullDown * 0.14,
      headPitch: userHeadPitch - stag * 0.14 + fullDown * 0.24,
      earFlare: 0.24 - fullDown * 0.14,
      earFlap: -fullDown * 0.35,
      trunk: { lift: -fullDown * 0.36, curl: 0.32 - fullDown * 0.22, reach: 1.0, sway: 0, whip: 0 },
      expression: fullDown > 0.5 ? 'tired' : (stag > 0.2 || kneeDrop > 0.2 ? 'hurt' : 'normal'),
      hitFlash: win(f, 12, 16, 18, 24),
      fatigue: Math.max(baseFat, fullDown * 0.90),
      steam: fullDown * 0.52,
      stompWave: crash ? { x: cx + 8, y: GROUND_Y, life: clamp((136 - f) / 40, 0, 1), scale: 1.65, shatter: true } : null,
      shake: f >= 96 && f <= 116 ? { x: sin(f * 3.0) * 7.5 * (1 - (f - 96) / 20), y: cos(f * 2.7) * 8.0 * (1 - (f - 96) / 20) } : null,
    };
  }

  if (id === 'down_exhaust') {
    const ph = f / 180;
    const br = asymBreath(ph);
    return {
      cx: 204,
      prone: 1.0,
      breath: br * 1.15,
      bellyLag: asymBreath(ph - 0.10),
      bodyDrop: br * -1.8,
      pitch: 0.06,
      neckPitch: 0.14,
      headPitch: userHeadPitch + 0.24 + br * -0.025,
      earFlare: 0.10,
      earFlap: -0.35 + br * 0.08,
      trunk: { lift: -0.36, curl: 0.12, reach: 1.0, sway: 0, whip: 0 },
      expression: 'tired',
      fatigue: Math.max(baseFat, 0.92),
      steam: clamp(-br * 0.65 + 0.45, 0, 1) * 0.78,
      sigh: clamp(-br, 0, 1) * 0.55,
      breathPhase: ph,
    };
  }

  if (id === 'titan_rise_roar') {
    // Smooth 6-ton recovery (prone 1 -> 0 with ZERO foot teleport or knee-above-back!) -> Victory Trumpet Roar!
    const riseT = ramp(f, 18, 98);
    const pr = 1 - riseT;
    const effort = win(f, 22, 48, 76, 98);
    const roarPeak = win(f, 108, 126, 154, 174);
    const cx = 204 + riseT * 10;
    return {
      cx,
      prone: pr,
      crouch: effort * 0.34,
      rear: 0, // ALL 4 6-ton pillars stay planted ROCK-SOLID on savanna earth during victory roar!
      bodyDrop: effort * 4.0 - roarPeak * 2.0,
      pitch: pr * 0.06 + effort * 0.08 - roarPeak * 0.09,
      neckPitch: pr * 0.14 - roarPeak * 0.22,
      headPitch: userHeadPitch + pr * 0.24 - roarPeak * 0.34,
      earFlare: mix(0.10, 0.28, riseT) + roarPeak * 0.98,
      earFlap: roarPeak > 0.3 ? sin(f * 0.36) * 0.28 : -pr * 0.35,
      trunk: {
        lift: mix(-0.36, 0.06, riseT) + roarPeak * 1.12,
        curl: mix(0.12, 0.40, riseT) + roarPeak * 0.72,
        reach: 1.0 + roarPeak * 0.10,
        sway: 0,
        whip: roarPeak * 0.2,
      },
      expression: roarPeak > 0.24 ? 'roar' : (pr > 0.45 ? 'tired' : 'fierce'),
      roarWave: roarPeak > 0.35 ? { life: clamp(1 - ((f - 122) % 24) / 24, 0, 1), scale: 1.22 } : null,
      stompWave: f >= 94 && f <= 120 ? { x: cx + 44, y: GROUND_Y, life: clamp((120 - f) / 26, 0, 1), scale: 1.05 } : null,
      shake: roarPeak > 0.5 ? { x: sin(f * 2.5) * 3.0 * roarPeak, y: cos(f * 2.8) * 2.2 * roarPeak } : null,
      fatigue: pr * 0.75,
    };
  }

  return null;
}
