import {playJulien,julienSkills} from './fighter-signatures-julien.js?v=20261221_092647_codex';
import {signatures as tysonSkills} from './tyson-score.js?v=20261221_092647_codex';
import {playTyson} from './fighter-signatures-tyson.js?v=20261221_092647_codex';
import {ohtaniSkills,playOhtani} from './fighter-signatures-ohtani.js?v=20261221_092647_codex';
import {HM_DEFS} from './duel-hm-flight.js?v=20261221_092647_codex';
// fighter-signatures.js — 14-Fighter Bespoke 0.01% Signature Techniques Registry & Dispatcher (34 Signatures!)
// Single Source of Truth for metadata, frame counts, beats, keyframe pose labels, afterimage palettes, & slam matSquash!

import { sampleFighterSignaturesA } from './fighter-signatures-a.js?v=20261221_092647_codex';
import { sampleFighterSignaturesB } from './fighter-signatures-b.js?v=20261221_092647_codex';
import { sampleFighterSignaturesC } from './fighter-signatures-c.js?v=20261221_092647_codex';
import { DUEL_OLIVEIRA_LOPES_DEFS, sampleDuelOliveiraLopes } from './duel-oliveira-lopes.js?v=20261221_092647_codex';
import { DUEL_PEREIRA_PAVLOVICH_DEFS, sampleDuelPereiraPavlovich } from './duel-pereira-pavlovich.js?v=20261221_092647_codex';
import { NGANNOU_ATLAS_EXTRA_DEFS, sampleNgannouAtlasSuite } from './duel-ngannou-atlas.js?v=20261221_092647_codex';
import { NGANNOU_NUCLEAR_DEFS, sampleNgannouNuclear } from './sig-ngannou-nuclear.js?v=20261221_092647_codex';
import { DUEL_ASP_GANE_OVERDRIVE_DEFS, sampleDuelAspGaneOverdrive } from './duel-asp-gane-overdrive.js?v=20261221_092647_codex';
import { DUEL_TOP_MCG_EASYTOON_DEFS, sampleDuelTopMcgEasytoon } from './duel-top-mcg-easytoon.js?v=20261221_092647_codex';
import { DUEL_MICHEL_HWANG_SLUGFEST_DEFS, sampleDuelMichelHwangSlugfest } from './duel-michel-hwang-slugfest.js?v=20261221_092647_codex';
import { DUEL_KANG_MA_SLUGFEST_DEFS, sampleDuelKangMaSlugfest } from './duel-kang-ma-slugfest.js?v=20261221_092647_codex';
import { DUEL_MICHEL_FK_HWANG_COUNTER_DEFS, sampleDuelMichelFkHwangCounter } from './duel-michel-flying-knee-hwang-counter.js?v=20261221_092647_codex';
import { SATAN_SIGNATURE_DEFS, sampleSatanSignatures } from './fighter-signatures-satan.js?v=20261221_092647_codex';
import { HUMANOID_SIGNATURE_DEFS, sampleHumanoidSignatures } from './fighter-signatures-humanoids.js?v=20261221_092647_codex';
import { BRUCE_SIGNATURE_DEFS, sampleBruceSignatures } from './fighter-signatures-bruce.js?v=20261221_092647_codex';
import { YUJIRO_SIGNATURE_DEFS, sampleYujiroSignatures } from './fighter-signatures-yujiro.js?v=20261221_092647_codex';
import { CHEETAH_DEFS } from './fighter-signatures-cheetah.js?v=20261221_092647_codex';
import {MACHINE_DEFS,sampleMachine} from './duel-nga-machines.js?v=20261221_092647_codex';
import { SECOND,playSecond } from './duel-top-mak-second.js?v=20261221_092647_codex';
import { STRIDE, playStride } from './duel-jon-asp-step.js?v=20261221_092647_codex';
import { CROWN, playCrown } from './duel-jon-nga-cuts.js?v=20261221_092647_codex';
import {NIGHT_STAND,playStand} from './duel-pm-night.js?v=20261221_092647_codex';
import {SPECIALS,playSpecial} from './duel-pm-specials.js?v=20261221_092647_codex';
import {GRIP,playGrip} from './duel-pm-grip.js?v=20261221_092647_codex';
import {FORKS,playFork} from './duel-pm-forks.js?v=20261221_092647_codex';
import { EARTH, playEarth } from './duel-gane-asp-earth.js?v=20261221_092647_codex';
import { KM_CUTS, sampleKM } from './duel-kang-ma-cuts.js?v=20261221_092647_codex';
import { PP_DEFS, samplePP } from './duel-pp-report.js?v=20261221_092647_codex';
import { JONES_DEFS } from './duel-jones-ngannou.js?v=20261221_092647_codex';
import { DHK_MYTHS, sampleDhkMyth } from './fighter-signatures-dhk-myth.js?v=20261221_092647_codex';
import { DHK_DEFS, sampleDhk } from './fighter-signatures-dhk.js?v=20261221_092647_codex';
import { BAEKDU_DEFS, sampleBaekdu } from './fighter-signatures-baekdu.js?v=20261221_092647_codex';
import { MADONGSEOK_SIGNATURE_DEFS, sampleMaDongSeokSignatures } from './fighter-signatures-madongseok.js?v=20261221_092647_codex';
import { HWANGINSU_SIGNATURE_DEFS, sampleHwangInSuSignatures } from './fighter-signatures-hwanginsu.js?v=20261221_092647_codex';
import { MICHEL_PEREIRA_SIGNATURE_DEFS, sampleMichelPereiraSignatures } from './fighter-signatures-michelpereira.js?v=20261221_092647_codex';
import { GON_SIGNATURE_DEFS, sampleGonSignatures } from './fighter-signatures-gon.js?v=20261221_092647_codex';
import { KIM_SIGNATURE_DEFS, sampleKimSignatures } from './fighter-signatures-kim.js?v=20261221_092647_codex';
import { TRUMP_SIGNATURE_DEFS, sampleTrumpSignatures } from './fighter-signatures-trump.js?v=20261221_092647_codex';
import { ADESANYA_SIGNATURE_DEFS, sampleAdesanyaSignatures } from './fighter-signatures-adesanya.js?v=20261221_092647_codex';
import { PARK_SIGNATURE_DEFS, sampleParkSignatures } from './fighter-signatures-park.js?v=20261221_092647_codex';
import { PRATES_SIGNATURE_DEFS, samplePratesSignatures } from './fighter-signatures-prates.js?v=20261221_092647_codex';
import { MORALES_SIGNATURE_DEFS, sampleMoralesSignatures } from './fighter-signatures-morales.js?v=20261221_092647_codex';
import { TOPURIA_SIGNATURE_DEFS, sampleTopuriaSignatures } from './fighter-signatures-topuria.js?v=20261221_092647_codex';
import { MAKHACHEV_SIGNATURE_DEFS, sampleMakhachevSignatures } from './fighter-signatures-makhachev.js?v=20261221_092647_codex';
import { KHABIB_SIGNATURE_DEFS, sampleKhabibSignatures } from './fighter-signatures-khabib.js?v=20261221_092647_codex';
import { MCGREGOR_SIGNATURE_DEFS, sampleMcgregorSignatures } from './fighter-signatures-mcgregor.js?v=20261221_092647_codex';
import { GANE_SIGNATURE_DEFS, sampleGaneSignatures } from './fighter-signatures-gane.js?v=20261221_092647_codex';
import { DUEL_PARK_ADESANYA_DEFS, sampleDuelParkAdesanya } from './duel-park-adesanya.js?v=20261221_092647_codex';
import { DUEL_PARK_ADESANYA_B_DEFS, sampleDuelParkAdesanyaB } from './duel-park-adesanya-b.js?v=20261221_092647_codex';
import { DUEL_PRATES_MORALES_DEFS, sampleDuelPratesMorales } from './duel-prates-morales.js?v=20261221_092647_codex';
import { DUEL_TOPURIA_MAKHACHEV_DEFS, sampleDuelTopuriaMakhachev } from './duel-topuria-makhachev.js?v=20261221_092647_codex';
import { DUEL_TOPURIA_MAKHACHEV_B_DEFS, sampleDuelTopuriaMakhachevB } from './duel-topuria-makhachev-b.js?v=20261221_092647_codex';
import { DUEL_GANE_ASPINALL_DEFS, sampleDuelGaneAspinall } from './duel-gane-aspinall.js?v=20261221_092647_codex';
import { DUEL_GANE_ASPINALL_B_DEFS, sampleDuelGaneAspinallB } from './duel-gane-aspinall-b.js?v=20261221_092647_codex';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

export const SIGNATURE_SKILL_DEFS = [
  // 1. Alex Pereira
  {
    id: 'sig-pereira-left-hook',
    ownerId: 'pereira',
    ownerKo: '알렉스 페레이라',
    ko: '[페레이라] 무예고 90° 돌주먹 레프트 훅',
    tier: 6,
    count: 90,
    description: '로우리드 바디 페인트로 가드를 끌어내린 직후, 앞발 피벗 GRF와 90° 이하 압축 팔꿈치로 2프레임 만에 턱을 날리는 포아탄의 시그니처 레프트 훅.',
    beats: [b('feint', 14, 1, 0, 1), b('hook', 36, 4, 0, 6)],
    poses: [[0, '모아이 대치'], [14, '로우리드 바디 페인트'], [32, '앞발 피벗 압축'], [36, '★무예고 돌주먹 훅'], [64, '회수'], [89, '가드 복귀']],
    afterimage: { windows: [[33, 40]], trails: [[3, '#78350f', .20], [1, '#fbbf24', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-pereira-shortcut-calf',
    ownerId: 'pereira',
    ownerKo: '알렉스 페레이라',
    ko: '[페레이라] 무동요 쇼트컷 카프킥 → 체크 훅',
    tier: 6,
    count: 86,
    description: '상체 움직임 없는 쇼트컷 노-스위치 카프킥으로 상대 앞다리를 튕겨낸 뒤, 착지와 동시에 체크 레프트 훅으로 마무리한다.',
    beats: [b('calf', 26, 3, 1, 3), b('hook', 48, 4, 0, 6)],
    poses: [[0, '대치'], [26, '★쇼트컷 카프킥'], [38, '즉각 착지'], [48, '★체크 레프트 훅'], [85, '가드 복귀']],
    afterimage: { windows: [[23, 29], [45, 52]], trails: [[3, '#78350f', .20], [1, '#fde047', .38]] },
    slamFrames: [],
  },

  // 2. Sergei Pavlovich
  {
    id: 'sig-pavlovich-sledge-blitz',
    ownerId: 'pavlovich',
    ownerKo: '세르게이 파블로비치',
    ko: '[파블로비치] 84" 슬래브 해머 3연 핵폭격',
    tier: 6,
    count: 98,
    description: '84인치 피스톤 잽으로 시야를 가린 뒤 헤비급 오버핸드 라이트와 포켓 어퍼컷을 3연속으로 쏟아붓는 파블로비치식 블리츠.',
    beats: [b('straight', 18, 2, 0, 2), b('hook', 38, 4, 1, 4), b('upper', 58, 4, 0, 6)],
    poses: [[0, '대치'], [18, '★1타 · 84" 피스톤 잽'], [38, '★2타 · 슬래브 오버핸드'], [58, '★3타 · 포켓 어퍼컷'], [97, '가드 복귀']],
    afterimage: { windows: [[35, 42], [55, 62]], trails: [[3, '#7f1d1d', .20], [1, '#f87171', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-pavlovich-russian-upper',
    ownerId: 'pavlovich',
    ownerKo: '세르게이 파블로비치',
    ko: '[파블로비치] 수직 압축 머신건 어퍼-훅',
    tier: 6,
    count: 92,
    description: '하이 가드 수직 무릎 압축(Triple Extension)에서 중앙을 뚫는 뒷손 머신건 어퍼컷과 앞손 훅으로 연속 타격한다.',
    beats: [b('upper', 32, 4, 1, 5), b('hook', 54, 4, 0, 6)],
    poses: [[0, '대치'], [22, '수직 무릎 압축'], [32, '★중앙 머신건 어퍼컷'], [54, '★연속 리드 훅'], [91, '가드 복귀']],
    afterimage: { windows: [[29, 36], [51, 58]], trails: [[3, '#7f1d1d', .20], [1, '#fb923c', .38]] },
    slamFrames: [],
  },

  // 3. Tom Aspinall
  {
    id: 'sig-aspinall-blitz-12',
    ownerId: 'aspinall',
    ownerKo: '톰 아스피날',
    ko: '[아스피날] 라이트급 스피드 탄성 1-2 블리츠',
    tier: 6,
    count: 88,
    description: '114kg 거구로 미들급 탄성 바운스와 어깨 페이크를 넣은 뒤, 눈 깜짝할 새 스텝 잽-일직선 파이프 라이트 크로스를 꽂고 빠져나온다.',
    beats: [b('feint', 12, 1, 0, 1), b('straight', 24, 2, 0, 2), b('straight', 39, 4, 1, 6)],
    poses: [[0, '탄성 대치'], [12, '어깨 마이크로 페인트'], [24, '★초고속 스텝 잽'], [39, '★파이프 라이트 크로스'], [62, '탄성 아웃스텝'], [87, '가드 복귀']],
    afterimage: { windows: [[21, 27], [36, 43]], trails: [[3, '#0c4a6e', .20], [1, '#38bdf8', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-aspinall-speed-tackle',
    ownerId: 'aspinall',
    ownerKo: '톰 아스피날',
    ko: '[아스피날] 타격 페이크 → 번개 블래스트 태클·파운딩',
    tier: 6,
    count: 104,
    description: '1-2 블리츠와 똑같은 어깨 페인트에서 순식간에 레벨 체인지 블래스트 더블레그로 매트에 꽂고 마운트 2연 파운딩을 쏟아붓는다.',
    beats: [b('feint', 12, 1, 0, 1), b('slam', 40, 4, 0, 5), b('pound', 62, 3, 1, 3), b('pound', 76, 4, 0, 5)],
    poses: [[0, '대치'], [12, '타격 페이크'], [24, '번개 더블레그 진입'], [40, '★블래스트 매트 슬램'], [62, '★마운트 1타'], [76, '★마운트 피니시'], [103, '가드 복귀']],
    afterimage: { windows: [[24, 41], [73, 79]], trails: [[3, '#0c4a6e', .20], [1, '#7dd3fc', .38]], both: true },
    slamFrames: [40],
  },

  // 4. Francis Ngannou
  {
    id: 'sig-ngannou-escort-upper',
    ownerId: 'ngannou',
    ownerKo: '프란시스 은가누',
    ko: '[은가누] 포드 에스코트 리드 셔블 어퍼컷',
    tier: 6,
    count: 96,
    description: '120kg 전 체중을 뒤에서 앞으로 실어 올리는 포드 에스코트급 셔블 어퍼컷으로 상대를 공중으로 띄워 날려 버린다.',
    beats: [b('upper', 38, 4, 0, 7)],
    poses: [[0, '대치'], [26, '120kg 딥 코일 장전'], [38, '★포드 에스코트 어퍼컷'], [48, '상대 체공 부양'], [95, '가드 복귀']],
    afterimage: { windows: [[34, 43]], trails: [[4, '#7c2d12', .20], [2, '#f97316', .32], [1, '#fef08a', .44]] },
    slamFrames: [],
  },
  {
    id: 'sig-ngannou-predator-hook',
    ownerId: 'ngannou',
    ownerKo: '프란시스 은가누',
    ko: '[은가누] 프레데터 체크 훅 → 추격 해머피스트',
    tier: 6,
    count: 98,
    description: '앞발 피벗 체크 레프트 훅으로 상대를 매트에 눕힌 뒤, 전속력으로 돌진해 내려찍는 프레데터 추격 해머피스트 피니시.',
    beats: [b('hook', 30, 4, 0, 5), b('pound', 64, 4, 0, 6)],
    poses: [[0, '대치'], [30, '★체크 레프트 훅 다운'], [48, '매트 추락'], [64, '★추격 해머피스트'], [97, '가드 복귀']],
    afterimage: { windows: [[27, 34], [60, 68]], trails: [[3, '#7c2d12', .20], [1, '#fb923c', .40]] },
    slamFrames: [64],
  },

  // 5. Mike Tyson
  ...tysonSkills,
  ...julienSkills,

  // 6. Jon Jones
  {
    id: 'sig-jones-oblique-elbow',
    ownerId: 'jon_jones',
    ownerKo: '존 존스',
    ko: '[존 존스] 84.5" 오블리크 킥 → 180° 스피닝 백엘보',
    tier: 6,
    count: 98,
    description: '84.5인치 리치의 오블리크 무릎 스톰프로 상대 중심을 묶은 직후, 앞발 피벗 180° 등 노출 회전 면도날 백엘보로 관자놀이를 벤다.',
    beats: [b('oblique', 26, 3, 0, 3), b('elbow', 54, 4, 1, 6)],
    poses: [[0, '대치'], [26, '★오블리크 무릎 스톰프'], [47, '180° 등 노출 피벗'], [54, '★스피닝 백엘보'], [97, '가드 복귀']],
    afterimage: { windows: [[46, 58]], trails: [[3, '#713f12', .20], [1, '#facc15', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-jones-standing-guillotine',
    ownerId: 'jon_jones',
    ownerKo: '존 존스',
    ko: '[존 존스] 하이-엘보 스탠딩 길로틴 실신 드롭',
    tier: 6,
    count: 104,
    description: '마치다전 명장면. 칼라타이에서 하이-엘보 스탠딩 길로틴으로 목을 감아 젖혀 실신시킨 뒤 차갑게 바닥으로 떨군다.',
    beats: [b('clinch', 20, 2, 0, 2), b('choke', 46, 4, 0, 20), b('slam', 78, 4, 0, 5)],
    poses: [[0, '대치'], [20, '칼라타이 포획'], [46, '★스탠딩 길로틴 크랭크'], [60, '상대 실신 탈력'], [78, '★매트 실신 드롭'], [103, '가드 복귀']],
    afterimage: { windows: [[74, 81]], trails: [[2, '#713f12', .20], [1, '#fde047', .34]] },
    slamFrames: [78],
  },

  ...ohtaniSkills,

  // 8. Kang Ho-dong
  {
    id: 'sig-kang-deulbaejigi',
    ownerId: 'kang_hodong',
    ownerKo: '전성기 강호동',
    ko: '[강호동] 천하장사 130kg 공중 들배지기 패대기',
    tier: 6,
    count: 104,
    description: '샅바·허리 밀착 후 130kg 고관절 폭발 신전으로 상대 무게중심을 허공에 뽑아 올려 마찰력을 0으로 만든 뒤 회전 패대기친다.',
    beats: [b('clinch', 20, 2, 0, 2), b('lift', 44, 3, 0, 4), b('slam', 60, 4, 0, 7)],
    poses: [[0, '대치'], [20, '샅바 허리 밀착'], [30, '130kg 딥 스쿼트'], [44, '★공중 뽑아 올리기'], [60, '★천하장사 들배지기 슬램'], [103, '가드 복귀']],
    afterimage: { windows: [[48, 63]], trails: [[3, '#1e3a8a', .20], [1, '#60a5fa', .38]], both: true },
    slamFrames: [60],
  },
  {
    id: 'sig-kang-japchigi',
    ownerId: 'kang_hodong',
    ownerKo: '전성기 강호동',
    ko: '[강호동] 지렛대 180° 역회전 잡채기 메치기',
    tier: 6,
    count: 96,
    description: '힘겨루기에서 상대의 전진 반력을 역이용해 본인 상체를 회전축 삼아 180° 급강하 잡채기로 매트에 꽂는다.',
    beats: [b('clinch', 18, 2, 0, 2), b('slam', 46, 4, 0, 7)],
    poses: [[0, '대치'], [18, '힘겨루기 유도'], [36, '180° 지렛대 회전축'], [46, '★잡채기 급강하 슬램'], [95, '가드 복귀']],
    afterimage: { windows: [[36, 49]], trails: [[3, '#7f1d1d', .20], [1, '#fb923c', .38]], both: true },
    slamFrames: [46],
  },

  // 9. Eddie Hall
  {
    id: 'sig-eddie-500kg-slam',
    ownerId: 'eddie_hall',
    ownerKo: '에디 홀',
    ko: '[에디 홀] 500kg 데드리프트 천공 크레이터 파워밤',
    tier: 6,
    count: 106,
    description: '세계 최초 500kg 데드리프트 자세의 하체 드라이브로 상대를 머리 위까지 수직 견인해 정지시킨 뒤 매트를 파쇄하는 파워밤.',
    beats: [b('clinch', 20, 2, 0, 2), b('lift', 46, 3, 0, 5), b('slam', 62, 4, 0, 7)],
    poses: [[0, '대치'], [28, '500kg 데드리프트 스쿼트'], [46, '★수직 오버헤드 견인'], [51, '공중 정지 홀드'], [62, '★크레이터 파워밤'], [105, '가드 복귀']],
    afterimage: { windows: [[52, 65]], trails: [[3, '#7f1d1d', .22], [1, '#fde047', .40]], both: true },
    slamFrames: [62],
  },
  {
    id: 'sig-eddie-beast-overhand',
    ownerId: 'eddie_hall',
    ownerKo: '에디 홀',
    ko: '[에디 홀] 165kg 비스트 불도저 철퇴 오버핸드 연타',
    tier: 6,
    count: 94,
    description: '165kg 전차 질량으로 정면 돌파해 전 체중 회내(Pronation) 철퇴 오버핸드 라이트와 후속 왼손 클럽을 연달아 꽂는다.',
    beats: [b('hook', 38, 4, 1, 5), b('hook', 58, 4, 0, 6)],
    poses: [[0, '대치'], [22, '165kg 불도저 돌진'], [38, '★비스트 오버핸드 라이트'], [58, '★후속 철퇴 레프트 훅'], [93, '가드 복귀']],
    afterimage: { windows: [[35, 42], [55, 62]], trails: [[3, '#7f1d1d', .20], [1, '#ef4444', .40]] },
    slamFrames: [],
  },

  // 10. Shaquille O'Neal
  {
    id: 'sig-shaq-black-tornado',
    ownerId: 'shaq',
    ownerKo: '전성기 샤킬 오닐',
    ko: '[샤킬 오닐] 150kg 포스트 백다운 → 블랙 토네이도 스핀',
    tier: 6,
    count: 98,
    description: '150kg 거구의 NBA 포스트 백다운 어깨 범프로 상대를 밀어낸 뒤 폭발적 드롭스텝 180° 블랙 토네이도 스핀 엘보를 꽂는다.',
    beats: [b('body', 22, 3, 0, 3), b('elbow', 50, 4, 1, 6)],
    poses: [[0, '대치'], [22, '★150kg 포스트 백다운 범프'], [43, '드롭스텝 180° 스핀'], [50, '★블랙 토네이도 엘보'], [97, '가드 복귀']],
    afterimage: { windows: [[42, 54]], trails: [[3, '#4c1d95', .22], [1, '#fde047', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-shaq-shatter-dunk',
    ownerId: 'shaq',
    ownerKo: '전성기 샤킬 오닐',
    ko: '[샤킬 오닐] 216cm 백보드 파쇄 투핸드 슬램 덩크',
    tier: 6,
    count: 102,
    description: '216cm 거인이 양발로 하늘 높이 도약해 공중에서 양손으로 정수리를 매트에 내리꽂는 림 브레이커 다운워드 슬램.',
    beats: [b('slam', 46, 4, 0, 7)],
    poses: [[0, '대치'], [18, '양발 수직 압축'], [35, '216cm 공중 정점'], [46, '★백보드 파쇄 덩크 슬램'], [101, '가드 복귀']],
    afterimage: { windows: [[35, 50]], trails: [[4, '#4c1d95', .20], [2, '#a855f7', .32], [1, '#fde047', .44]] },
    slamFrames: [46],
  },

  // 11. Choi Hong-man
  {
    id: 'sig-choi-skyscraper-knee',
    ownerId: 'choi',
    ownerKo: '파랑머리 최홍만',
    ko: '[최홍만] 218cm 빰 클린치 마천루 2연 니킥',
    tier: 6,
    count: 98,
    description: '218cm 테크노 골리앗이 높은 타점에서 상대 목덜미를 빰 클린치로 끌어내려 2연속 마천루 수직 스피어 니킥을 꽂는다.',
    beats: [b('clinch', 18, 2, 0, 2), b('knee', 36, 4, 1, 4), b('knee', 56, 4, 0, 6)],
    poses: [[0, '대치'], [18, '218cm 빰 클린치'], [36, '★1타 · 마천루 스피어 니'], [56, '★2타 · 스위치 스피어 니'], [97, '가드 복귀']],
    afterimage: { windows: [[33, 39], [53, 60]], trails: [[3, '#1e3a8a', .20], [1, '#38bdf8', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-choi-goliath-hammer',
    ownerId: 'choi',
    ownerKo: '파랑머리 최홍만',
    ko: '[최홍만] 235cm 리치 잽 → 테크노 골리앗 수직 해머',
    tier: 6,
    count: 96,
    description: '235cm 초장거리 잽으로 거리를 묶은 뒤 정수리 위에서 수직으로 내리찍는 테크노 골리앗 오버헤드 철퇴 훅.',
    beats: [b('straight', 22, 2, 0, 2), b('hook', 48, 4, 1, 7)],
    poses: [[0, '대치'], [22, '★235cm 초장거리 잽'], [42, '정수리 위 수직 장전'], [48, '★골리앗 철퇴 해머'], [95, '가드 복귀']],
    afterimage: { windows: [[44, 52]], trails: [[3, '#1e3a8a', .20], [1, '#7dd3fc', .40]] },
    slamFrames: [48],
  },

  // 12. Silverback Gorilla
  {
    id: 'sig-silverback-chest-charge',
    ownerId: 'silverback',
    ownerKo: '수컷 우두머리 실버백',
    ko: '[실버백] 이족 가슴 두드리기 포효 → 사족 너클 폭주 슬램',
    tier: 6,
    count: 102,
    description: '영장류 실전 위협 행동: 양손 교차 가슴 두드리기와 송곳니 포효 직후, 사족 너클 질주로 폭발 돌진해 화물열차처럼 충돌한다.',
    beats: [b('feint', 18, 1, 0, 2), b('slam', 52, 4, 0, 7)],
    poses: [[0, '야수 대치'], [18, '가슴 두드리기 · 송곳니 포효'], [40, '사족 너클 폭주 질주'], [52, '★실버백 화물열차 충돌'], [101, '야수 복귀']],
    afterimage: { windows: [[42, 56]], trails: [[4, '#14532d', .20], [2, '#ef4444', .30], [1, '#fde047', .42]] },
    slamFrames: [52],
  },
  {
    id: 'sig-silverback-cross-hammer',
    ownerId: 'silverback',
    ownerKo: '수컷 우두머리 실버백',
    ko: '[실버백] G14a 교차 중력 압쇄 해머 2연타',
    tier: 6,
    count: 96,
    description: '고릴라 고유 교차 해머(G14a): 한 팔을 지면에 낮게 지지하고 반대 팔만 귀 뒤로 깊게 감아 2연속 중력 하향 압쇄로 내려찍는다.',
    beats: [b('hook', 32, 4, 0, 5), b('hook', 58, 4, 1, 7)],
    poses: [[0, '야수 대치'], [24, '오른팔 지지 · 왼팔 귀뒤 코일'], [32, '★1타 · 좌측 하향 해머'], [50, '왼팔 지지 · 오른팔 귀뒤 코일'], [58, '★2타 · 우측 압쇄 해머'], [95, '야수 복귀']],
    afterimage: { windows: [[29, 36], [55, 62]], trails: [[3, '#14532d', .20], [1, '#fb923c', .40]] },
    slamFrames: [32, 58],
  },

  // 13. Charles Oliveira (5 Bespoke Signatures — Chute Boxe × UFC Record 17 Subs)
  {
    id: 'sig-oliveira-chute-teep',
    ownerId: 'oliveira',
    ownerKo: '찰스 올리베이라',
    ko: '[올리베이라] 슈트복스 스냅 티프 → 공중 플라잉 스피어 니',
    tier: 6,
    count: 94,
    description: '슈트복스 직립 전진 스탠스에서 명치에 꽂는 스냅 앞발 티프로 상체를 접은 뒤, 지면을 차고 도약해 턱에 꽂는 공중 플라잉 스피어 니.',
    beats: [b('front', 24, 3, 0, 3), b('jumpKnee', 56, 4, 1, 6)],
    poses: [[0, '슈트복스 대치'], [24, '★1타 · 명치 스냅 티프'], [45, '지면 도약 압축'], [56, '★2타 · 공중 플라잉 스피어 니'], [93, '가드 복귀']],
    afterimage: { windows: [[21, 27], [51, 60]], trails: [[3, '#064e3b', .22], [1, '#fbbf24', .42]] },
    slamFrames: [],
  },
  {
    id: 'sig-oliveira-chute-combo',
    ownerId: 'oliveira',
    ownerKo: '찰스 올리베이라',
    ko: '[올리베이라] 슈트복스 쇼트 레프트 훅 → 오버핸드 라이트',
    tier: 6,
    count: 94,
    description: '챈들러 KO·게이치 다운의 원형. 압박 하이마치로 거리를 지운 뒤 짧은 앞손 훅으로 관자놀이를 흔들고 전진 오버핸드 라이트 캐논을 꽂는다.',
    beats: [b('hook', 30, 4, 0, 4), b('straight', 54, 4, 1, 6)],
    poses: [[0, '슈트복스 대치'], [30, '★1타 · 쇼트 레프트 훅'], [48, '체중 전진 코일'], [54, '★2타 · 오버핸드 라이트 캐논'], [93, '가드 복귀']],
    afterimage: { windows: [[27, 34], [51, 58]], trails: [[3, '#064e3b', .22], [1, '#10b981', .36], [1, '#fbbf24', .42]] },
    slamFrames: [],
  },
  {
    id: 'sig-oliveira-plum-knees',
    ownerId: 'oliveira',
    ownerKo: '찰스 올리베이라',
    ko: '[올리베이라] 74" 타이 빰 2연 스피어 니 → 12-to-6 엘보',
    tier: 6,
    count: 100,
    description: '74인치 긴 팔로 목덜미를 타이 빰 클린치로 끌어내려 2연속 복부 스피어 니킥을 꽂은 뒤, 하늘에서 수직 12-to-6 컷 엘보로 정수리를 베어낸다.',
    beats: [b('clinch', 18, 2, 0, 2), b('knee', 36, 4, 1, 4), b('knee', 52, 4, 0, 4), b('elbow', 72, 4, 1, 6)],
    poses: [[0, '대치'], [18, '74" 타이 빰 클린치'], [36, '★1타 · 복부 스피어 니'], [52, '★2타 · 스위치 스피어 니'], [72, '★3타 · 12-to-6 컷 엘보'], [99, '가드 복귀']],
    afterimage: { windows: [[33, 39], [49, 55], [68, 76]], trails: [[3, '#064e3b', .22], [1, '#fbbf24', .42]] },
    slamFrames: [],
  },
  {
    id: 'sig-oliveira-backpack-rnc',
    ownerId: 'oliveira',
    ownerKo: '찰스 올리베이라',
    ko: '[올리베이라] 인간 백팩 등 뒤 포획 → RNC 실신 드롭',
    tier: 6,
    count: 112,
    description: 'UFC 역대 최다 17서브미션의 상징(포이리에·게이치·감롯). 암드래그로 상대를 돌려 세워 등에 매달린 인간 백팩 훅에서 리어 네이키드 초크로 실신시킨다.',
    beats: [b('clinch', 18, 2, 0, 2), b('choke', 52, 4, 0, 24), b('slam', 86, 4, 0, 5)],
    poses: [[0, '대치'], [18, '암드래그 팔 포획'], [39, '★인간 백팩 등 뒤 점프'], [52, '★리어 네이키드 초크 크랭크'], [66, '상대 실신 탈력'], [86, '★매트 실신 드롭'], [111, '가드 복귀']],
    afterimage: { windows: [[28, 39], [82, 89]], trails: [[3, '#064e3b', .22], [1, '#10b981', .38]] },
    slamFrames: [86],
  },
  {
    id: 'sig-oliveira-snap-guillotine',
    ownerId: 'oliveira',
    ownerKo: '찰스 올리베이라',
    ko: '[올리베이라] 카운터 스냅다운 하이엘보 길로틴 → 풀가드',
    tier: 6,
    count: 104,
    description: '전진 압박하는 상대의 목을 74인치 리치로 스냅다운 포획해 하이엘보 길로틴을 잠근 채 클로즈드 풀가드로 끌어내려 실신시킨다.',
    beats: [b('clinch', 18, 2, 0, 2), b('trip', 38, 3, 0, 3), b('choke', 54, 4, 0, 24)],
    poses: [[0, '대치'], [18, '카운터 스냅다운 포획'], [38, '★풀가드 매트 인입'], [54, '★하이엘보 길로틴 크랭크'], [68, '상대 실신 탈력'], [103, '테크니컬 스탠드업']],
    afterimage: { windows: [[32, 40]], trails: [[2, '#064e3b', .20], [1, '#fbbf24', .36]] },
    slamFrames: [38],
  },

  // 14. Diego Lopes (5 Bespoke Signatures — Entram Heavy Finisher × BJJ Black Belt)
  {
    id: 'sig-lopes-spinning-elbow',
    ownerId: 'lopes',
    ownerKo: '디에고 로페스',
    ko: '[로페스] 180° 카운터 스피닝 백엘보 다운 → 추격 파운딩',
    tier: 6,
    count: 104,
    description: 'Noche UFC(2025.09) 진 실바 R2 4:48 TKO 명장면. 압박해 들어오는 상대를 향해 180° 등 노출 카운터 스피닝 백엘보로 눕힌 뒤 추격 파운딩을 꽂는다.',
    beats: [b('elbow', 38, 4, 1, 5), b('slam', 54, 3, 0, 3), b('pound', 72, 4, 1, 6)],
    poses: [[0, '엔트람 대치'], [30, '180° 등 노출 카운터 스핀'], [38, '★1타 · 스피닝 백엘보 다운'], [54, '매트 추락'], [72, '★2타 · 추격 해머 파운딩'], [103, '가드 복귀']],
    afterimage: { windows: [[28, 42], [69, 76]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .38], [1, '#fbbf24', .42]] },
    slamFrames: [54, 72],
  },
  {
    id: 'sig-lopes-garcia-blitz',
    ownerId: 'lopes',
    ownerKo: '디에고 로페스',
    ko: '[로페스] 엔트람 포켓 3연 콤보 (어퍼 → 훅 → 크로스 KO)',
    tier: 6,
    count: 96,
    description: '스티브 가르시아·소디크 유수프·팻 사바티니 피니시의 원형. 초근접 포켓에서 어퍼컷-채찍 레프트 훅-라이트 크로스 3연속 폭격으로 턱을 뚫는다.',
    beats: [b('upper', 24, 3, 1, 3), b('hook', 42, 4, 0, 4), b('straight', 60, 4, 1, 6)],
    poses: [[0, '엔트람 대치'], [24, '★1타 · 포켓 어퍼컷'], [42, '★2타 · 채찍 레프트 훅'], [60, '★3타 · 라이트 크로스 KO'], [95, '가드 복귀']],
    afterimage: { windows: [[21, 27], [39, 46], [57, 64]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-lopes-calf-counter',
    ownerId: 'lopes',
    ownerKo: '디에고 로페스',
    ko: '[로페스] 헤비 아웃사이드 카프킥 → 카운터 라이트 훅 다운',
    tier: 6,
    count: 92,
    description: '볼카노프스키 1·2차전 연속 녹다운 셋업. 묵직한 아웃사이드 카프킥으로 앞다리를 꺾어 반격을 유도한 뒤 슬립 카운터 라이트 훅으로 턱을 꽂는다.',
    beats: [b('calf', 24, 3, 1, 3), b('hook', 48, 4, 1, 6)],
    poses: [[0, '엔트람 대치'], [24, '★1타 · 헤비 카프킥'], [41, '반격 유도 슬립 코일'], [48, '★2타 · 카운터 라이트 훅 KD'], [91, '가드 복귀']],
    afterimage: { windows: [[21, 27], [45, 52]], trails: [[3, '#7f1d1d', .22], [1, '#fbbf24', .42]] },
    slamFrames: [],
  },
  {
    id: 'sig-lopes-blast-elbows',
    ownerId: 'lopes',
    ownerKo: '디에고 로페스',
    ko: '[로페스] 폭발 레벨체인지 블래스트 슬램 → 마운트 2연 엘보',
    tier: 6,
    count: 106,
    description: '진 실바전 1라운드 압도 시퀀스. 폭발적 레벨 체인지 블래스트 더블레그로 매트를 뚫고 상위 마운트에서 면도날 2연 수직 엘보를 내려찍는다.',
    beats: [b('shoot', 22, 2, 0, 2), b('slam', 40, 4, 0, 5), b('elbow', 62, 4, 1, 4), b('elbow', 78, 4, 0, 6)],
    poses: [[0, '대치'], [22, '폭발 레벨체인지 태클'], [40, '★블래스트 매트 슬램'], [62, '★1타 · 마운트 면도날 엘보'], [78, '★2타 · 컷 피니시 엘보'], [105, '가드 복귀']],
    afterimage: { windows: [[24, 42], [59, 65], [75, 81]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .40]], both: true },
    slamFrames: [40, 62, 78],
  },
  {
    id: 'sig-lopes-flying-armbar',
    ownerId: 'lopes',
    ownerKo: '디에고 로페스',
    ko: '[로페스] 점핑 트라이앵글 → 하이-익스텐션 플라잉 암바',
    tier: 6,
    count: 108,
    description: 'UFC 데뷔전 개빈 터커 POTN(1R 1:38) 피니시! 점핑 가드 트라이앵글로 끌어내린 뒤 90° 힙 피벗으로 오른팔을 완전히 신전시키는 플라잉 암바 체인.',
    beats: [b('clinch', 18, 2, 0, 2), b('trip', 38, 3, 0, 3), b('lock', 58, 4, 0, 26)],
    poses: [[0, '대치'], [18, '칼라타이 점핑 도약'], [38, '★점핑 트라이앵글 매트 인입'], [58, '★90° 힙 피벗 암바 완전 신전'], [72, '상대 다급한 탭아웃'], [107, '테크니컬 스탠드업']],
    afterimage: { windows: [[24, 39], [54, 62]], trails: [[3, '#7f1d1d', .22], [1, '#fbbf24', .40]] },
    slamFrames: [38],
  },
  // 15. Matchup-Exclusive Oliveira vs Lopes Unique Battle Scenes (3 Scenes)
  ...DUEL_OLIVEIRA_LOPES_DEFS,
  // 16. Matchup-Exclusive Pereira vs Pavlovich UFC 335 Unique Battle Scenes (3 Scenes)
  ...DUEL_PEREIRA_PAVLOVICH_DEFS,
  // 17. Ngannou vs Boston Dynamics Electric Atlas Suite (Ngannou #3 + Atlas 3 Sigs + 3 Matchup Duels)
  ...NGANNOU_ATLAS_EXTRA_DEFS,
  // 18. Mr. Satan World Martial Arts Champion Suite (7 Bespoke Signatures)
  ...SATAN_SIGNATURE_DEFS,
  // 19. Bruce Lee Jeet Kune Do Dragon Suite (7 Bespoke Signatures)
  ...BRUCE_SIGNATURE_DEFS,
  // 20. Yujiro Hanma ("The Ogre") Ground-Strongest Creature Suite (7 Bespoke Signatures)
  ...YUJIRO_SIGNATURE_DEFS,
  // 21. Ma Dong-seok (Monster Detective Ma Seok-do) Suite (6 Bespoke Signatures)
  ...MADONGSEOK_SIGNATURE_DEFS,
  // 22. Hwang In-su (ROAD FC 8th Middleweight Champion) Suite (6 Bespoke Signatures)
  ...HWANGINSU_SIGNATURE_DEFS,
  // 23. Michel Pereira ("Demolidor" · UFC 10W · ZFN 05) Suite (6 Bespoke Signatures)
  ...MICHEL_PEREIRA_SIGNATURE_DEFS,
  // 24. Adult Gon Freecss ("곤육맨" · HxH Ep. 131) Suite (7 Bespoke Signatures)
  ...GON_SIGNATURE_DEFS,
  // 25. Kim Jong-un (16-Bit Retro Arcade Satire Boss) Suite (7 Bespoke Signatures)
  ...KIM_SIGNATURE_DEFS,
  // 26. Donald Trump (16-Bit Retro Arcade Satire Boss) Suite (7 Bespoke Signatures)
  ...TRUMP_SIGNATURE_DEFS,
  // 27. Israel "The Last Stylebender" Adesanya (193cm · 84kg · UFC MW Champ) Suite (7 Bespoke Signatures)
  ...ADESANYA_SIGNATURE_DEFS,
  // 28. Jun Yong Park ("The Iron Turtle" / 박준용 · 183cm · 84kg · UFC 10W) Suite (7 Bespoke Signatures)
  ...PARK_SIGNATURE_DEFS,
  // 28c. Carlos "The Nightmare" Prates (카를로스 프라치스 · 185cm · 85kg · 78" Reach · UFC 7-1 All KO/TKO) Suite (6 Bespoke Signatures)
  ...PRATES_SIGNATURE_DEFS,
  // 28d. Michael "Spider-Man / La Araña" Morales (마이클 모랄레스 · 183cm · 87kg · 79" Reach · 19-0 Undefeated · UFC 7-0) Suite (6 Bespoke Signatures)
  ...MORALES_SIGNATURE_DEFS,
  // 28f. Ilia "El Matador" Topuria (일리아 토푸리아 · 170cm · 70.3kg · 69" Reach · UFC 2-Division Champion) Suite (6 Bespoke Signatures)
  ...TOPURIA_SIGNATURE_DEFS,
  // 28g. Islam Makhachev (이슬람 마카체프 · 178cm · 84kg · 70.5" Reach · UFC P4P #1 · 2-Division Champion) Suite (6 Bespoke Signatures)
  ...MAKHACHEV_SIGNATURE_DEFS,
  // 28i. Khabib "The Eagle" Nurmagomedov (하빕 누르마고메도프 · 178cm · 80kg · 70" Reach · 29-0 Undefeated UFC LW GOAT) Suite (6 Bespoke Signatures)
  ...KHABIB_SIGNATURE_DEFS,
  // 28j. Conor "The Notorious" McGregor (코너 맥그리거 · 175cm · 77kg · 74" Reach · UFC First Simultaneous 2-Div Champ) Suite (6 Bespoke Signatures)
  ...MCGREGOR_SIGNATURE_DEFS,
  // 28k. Ciryl "Bon Gamin" Gane (시릴 간 · 193cm · 112kg · 81" Reach · UFC Interim HW Champ · 13-0 Muay Thai) Suite (6 Make-Weight Parity Signatures)
  ...GANE_SIGNATURE_DEFS,
  // 28b. Matchup-Exclusive Jun Yong Park vs Israel Adesanya Bidirectional Anime Clash Suite (10 Scenes: D1~D10)
  ...DUEL_PARK_ADESANYA_DEFS,
  ...DUEL_PARK_ADESANYA_B_DEFS,
  // 28e. Matchup-Exclusive UFC 336 Carlos Prates vs Michael Morales Bidirectional Clash Suite (5 Scenes)
  ...DUEL_PRATES_MORALES_DEFS,
  // 28h. Matchup-Exclusive Ilia Topuria vs Islam Makhachev Realistic Superfight Suite (10 Scenes: TM1~TM10)
  ...DUEL_TOPURIA_MAKHACHEV_DEFS,
  ...DUEL_TOPURIA_MAKHACHEV_B_DEFS,
  // 28l. Matchup-Exclusive Ciryl Gane vs Tom Aspinall Realistic Heavyweight Superfight Suite (10 Scenes: GA1~GA10)
  ...DUEL_GANE_ASPINALL_DEFS,
  ...DUEL_GANE_ASPINALL_B_DEFS,
  // 29. 11 New Humanoid Robots (S / A / B / C / D Tiers) Bespoke Signatures
  ...HUMANOID_SIGNATURE_DEFS,
  // 30. Francis Ngannou Mythic Masterpiece: Serious Nuclear Punch (Saitama × Stickman Sakuga)
  ...NGANNOU_NUCLEAR_DEFS,
  // 31. Tom Aspinall vs Ciryl Gane 8.60s (516F) Stickman Overdrive 20-Hit Rapid Exchange Special Pattern
  ...DUEL_ASP_GANE_OVERDRIVE_DEFS,
  // 32. Ilia Topuria vs Conor McGregor 6.80s (408F) EasyToon Pure-Impact Slugfest
  ...DUEL_TOP_MCG_EASYTOON_DEFS,
  // 33. Michel Pereira vs Hwang In-su 3x 5.6s~6.0s EasyToon × Stickman Slugfest Variations (G0~G16 Certified)
  ...DUEL_MICHEL_HWANG_SLUGFEST_DEFS,
  // 34. Kang Ho-dong vs Ma Dong-seok 3x 5.7s~6.1s Heavy-Titan Bare-Handed Slugfest Variations (G0~G16 Certified)
  ...DUEL_KANG_MA_SLUGFEST_DEFS,
  // 35. ZFN05 Signature 1v1: Michel Pereira Flying Knee -> Hwang In-su Mid-Air Counter KO (af_b36ba20d)
  ...DUEL_MICHEL_FK_HWANG_COUNTER_DEFS,
  ...BAEKDU_DEFS,
  ...JONES_DEFS,
  ...PP_DEFS,
  ...CROWN,
  ...STRIDE,
  ...SECOND,
  ...EARTH,
  NIGHT_STAND[0], GRIP, NIGHT_STAND[1], ...FORKS, ...SPECIALS,
  ...KM_CUTS,
  ...MACHINE_DEFS,
  ...CHEETAH_DEFS,
  ...HM_DEFS,
  ...DHK_MYTHS,
  ...DHK_DEFS,
];

export const FIGHTER_SIG_IDS = new Set(SIGNATURE_SKILL_DEFS.map(d => d.id));
export const SIGNATURE_DEF_MAP = Object.fromEntries(SIGNATURE_SKILL_DEFS.map(d => [d.id, d]));

export function sampleFighterSignature(data, looks, skill, f, beat, response, R) {
  if(skill.id.startsWith('sig-julien-'))return playJulien(data,looks,skill,f,response,R);
  if(skill.id.startsWith('sig-tyson-'))return playTyson(data,looks,skill,f,response,R);
  if(skill.id.startsWith('sig-ohtani-'))return playOhtani(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-pra-mor-night-')) {
    const part=Number(skill.id.slice(-2));
    const s=(part>=6?playSpecial:part===2?playGrip:part>3?playFork:playStand)(data,looks,skill,f,response,R);
    s.night=part;
    s.rush={...s.rush,accent:s.rush.actor?'#bc9aff':'#ff6943'};
    return s;
  }
  if (skill.id.startsWith('duel-nga-m-')) return sampleMachine(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-top-mak-second-')) return playSecond(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-jon-asp-step-')) return playStride(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-jon-nga-cut-')) return playCrown(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-gane-asp-earth-')) return playEarth(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-kang-ma-cut-')) return sampleKM(data,looks,skill,f,response,R);
  if (skill.id.startsWith('duel-pp-report')) return samplePP(data,looks,skill,f,response,R);
  if (skill.id.startsWith('sig-dhk-myth-')) return sampleDhkMyth(data, looks, skill, f, beat, response, R);
  if (skill.id.startsWith('sig-dhk-')) return sampleDhk(data, looks, skill, f, beat, response, R);
  if (skill.id.startsWith('sig-baekdu-')) return sampleBaekdu(data, looks, skill, f, beat, response, R);
  return sampleDuelMichelFkHwangCounter(data, looks, skill, f, beat, response, R)
    || sampleDuelKangMaSlugfest(data, looks, skill, f, beat, response, R)
    || sampleDuelMichelHwangSlugfest(data, looks, skill, f, beat, response, R)
    || sampleDuelTopMcgEasytoon(data, looks, skill, f, beat, response, R)
    || sampleDuelAspGaneOverdrive(data, looks, skill, f, beat, response, R)
    || sampleNgannouNuclear(data, looks, skill, f, beat, response, R)
    || sampleHumanoidSignatures(data, looks, skill, f, beat, response, R)
    || sampleDuelGaneAspinallB(data, looks, skill, f, beat, response, R)
    || sampleDuelGaneAspinall(data, looks, skill, f, beat, response, R)
    || sampleDuelTopuriaMakhachevB(data, looks, skill, f, beat, response, R)
    || sampleDuelTopuriaMakhachev(data, looks, skill, f, beat, response, R)
    || sampleDuelPratesMorales(data, looks, skill, f, beat, response, R)
    || sampleDuelParkAdesanyaB(data, looks, skill, f, beat, response, R)
    || sampleDuelParkAdesanya(data, looks, skill, f, beat, response, R)
    || sampleGaneSignatures(data, looks, skill, f, beat, response, R)
    || sampleMcgregorSignatures(data, looks, skill, f, beat, response, R)
    || sampleKhabibSignatures(data, looks, skill, f, beat, response, R)
    || sampleMakhachevSignatures(data, looks, skill, f, beat, response, R)
    || sampleTopuriaSignatures(data, looks, skill, f, beat, response, R)
    || sampleMoralesSignatures(data, looks, skill, f, beat, response, R)
    || samplePratesSignatures(data, looks, skill, f, beat, response, R)
    || sampleParkSignatures(data, looks, skill, f, beat, response, R)
    || sampleAdesanyaSignatures(data, looks, skill, f, beat, response, R)
    || sampleTrumpSignatures(data, looks, skill, f, beat, response, R)
    || sampleKimSignatures(data, looks, skill, f, beat, response, R)
    || sampleGonSignatures(data, looks, skill, f, beat, response, R)
    || sampleMichelPereiraSignatures(data, looks, skill, f, beat, response, R)
    || sampleHwangInSuSignatures(data, looks, skill, f, beat, response, R)
    || sampleMaDongSeokSignatures(data, looks, skill, f, beat, response, R)
    || sampleYujiroSignatures(data, looks, skill, f, beat, response, R)
    || sampleBruceSignatures(data, looks, skill, f, beat, response, R)
    || sampleSatanSignatures(data, looks, skill, f, beat, response, R)
    || sampleNgannouAtlasSuite(data, looks, skill, f, beat, response, R)
    || sampleFighterSignaturesA(data, looks, skill, f, beat, response, R)
    || sampleFighterSignaturesB(data, looks, skill, f, beat, response, R)
    || sampleFighterSignaturesC(data, looks, skill, f, beat, response, R)
    || sampleDuelOliveiraLopes(data, looks, skill, f, beat, response, R)
    || sampleDuelPereiraPavlovich(data, looks, skill, f, beat, response, R);
}
