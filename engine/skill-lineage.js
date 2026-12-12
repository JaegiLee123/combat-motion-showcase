// A route is a training choice in this MMA game. Sources cover the underlying sport and actions.
export const REFERENCES={
 guillotine:['UFC 140 존스–마치다 경기 영상','https://www.ufc.com/video/45501'],
 boxing:['잉글랜드 복싱 교본','https://www.englandboxing.org/wp-content/uploads/2026/02/EB_Boxing-Coaching-Handbook-Part-1_09_02_26.pdf'],
 wrestling:['UWW 종목 안내','https://uww.org/node/14578'],
 matReturn:['USA Wrestling 매트 리턴','https://www.usawmembership.com/usa_wrestling_core_curriculum/1/download_pdf'],
 freestyle:['IMMAF 종목 안내','https://immaf.org/about/what-is-mma/'],
 jiujitsu:['IBJJF 경기 기록','https://ibjjf.com/news/deep-dive-into-nicholas-meregali-s-epic-run-at-pans'],
 kneePass:['IBJJF 니컷 패스 경기 기록','https://ibjjf.com/news/ibjjf-2022-year-in-review'],
 curriculum:['JJIF 종목별 기술 목록','https://jjif.sport/wp-content/uploads/2021/11/Graduation-System-Book_v11.pdf'],
 kickboxing:['WAKO 로킥 규정 제9장','https://wako.sport/wp-content/uploads/2022/10/WAKO-Rules-25.10.2022.-revision-3.pdf'],
 muaythai:['IFMA 규정 29.1','https://muaythai.sport/wp-content/uploads/2026/05/IFMA-Rules-and-Regulations-v3.057_110526.pdf'],
 kicks:['ONE 킥 종류','https://www.onefc.com/mma/martial-arts-kicks/'],
 flyingKnee:['ONE 마틴 응우옌 경기 영상','https://www.onefc.com/videos/martin-nguyens-flying-knee-knockout-from-all-angles/'],
 spin:['UFC 경기 기록','https://www.ufc.com/news/ufc-fight-island-5-night-moraes-vs-sandhagen-results'],
 elbow:['ONE 무에타이 회전 엘보 경기 기록','https://www.onefc.com/news/yukinori-ogasawara-scores-sensational-spinning-back-elbow-ko/'],
 calf:['UFC 경기 기록','https://www.ufc.com/news/when-a-game-plan-works-to-perfection-masvidal-mcgregor-poirier-dvalishvili-lewis'],
 oblique:['UFC 오블리크킥 언급','https://www.ufc.com/news/coach-conversation-ufc-330-islam-makhachev-vs-ian-machado-garry'],
 mma:['UFC MMA 종목 소개','https://www.ufc.com/intro-to-mma?language_content_entity=en']
};
// Entries describe the identifiable building blocks. Named game combinations are credited as such.
const origin={
 'meteor-splash':['창작 단발','프로레슬링 플라잉 바디 프레스'],'meteor-suplex':['창작 단발','프로레슬링의 후방 수플렉스'],'supernova-suplex':['창작 연계','놓지 않고 이어지는 회전 수플렉스'],'titan-powerbomb':['창작 단발','정면 고고도 리프트와 수직 파워밤','wrestling'],'iron-wolf-smash':['창작 연계','초저각 앵클픽·매트 슬램과 점프 마운트 3연 해머피스트','wrestling'],'colossus-german':['창작 연계','덕언더 바디락 180° 저먼 수플렉스와 연속 2단 스파인 슬램','wrestling'],
 'ducking':['회피 연계','덕킹과 후속 펀치'],'dempsey-roll':['연타','좌우 롤과 연속 훅'],'phantom-cross':['카운터 단발','슬립과 교차 크로스 카운터','boxing'],'chronos-liver':['창작 연계','플리커 페이크·지연 리버 블로우와 승천 코크스크류 어퍼컷','boxing'],'typhoon-gazelle':['창작 연계','극저각 피카부 위빙·도약 가젤 훅과 스매시 오버핸드 라이트','boxing'],
 'showtime-kick':['창작 단발','케이지 벽 반동 공중 180° 킥','freestyle'],'mirage-knee':['창작 연계','더블레그 태클 페이크·수직 비상슬과 공중 슈퍼맨 스매시','freestyle'],'phantom-tornado':['창작 연계','저공 카프 스윕·180° 스피닝 백피스트와 공중 360° 토네이도 하이킥','freestyle'],'ouroboros-chain':['창작 연계','스탠딩 플라잉 관절기와 등 뒤 초크 이중 전환','jiujitsu'],'abyss-heelhook':['서브미션 연계','타격 회피 이마나리 롤과 아시 가라미 인사이드 힐 훅','jiujitsu'],'leviathan-crucifix':['서브미션 연계','암드래그 백테이크와 크루시픽스 봉쇄 원암 네이키드 초크','jiujitsu'],
 'eclipse-wheel':['창작 연계','하단 회전 스윕과 무착지 공중 540° 휠 킥','kickboxing'],'valkyrie-thunder':['창작 연계','더치 훅·로우 셋업과 360° 공중제비 롤링 썬더','kickboxing'],'tempest-question':['창작 연계','스냅 크로스·인사이드 카프와 180° 골반 반전 퀘스천 마크 하이킥','kickboxing'],'asura-plum':['창작 연계','타이 팜 클린치 니킥과 공중 12-to-6 수직 엘보','muaythai'],'garuda-cartwheel':['창작 연계','한 손 매트 카트휠 킥과 180° 회전 백엘보','muaythai'],'indra-tiger-knee':['창작 연계','스톰프 티프·컷 엘보와 무릎 디딤판 도약 타이거 점핑 엘보','muaythai'],
 backstep:['스텝','거리 이탈','boxing'],'one-two':['연계','잽과 크로스','boxing'],'short-hook':['기본기','훅','boxing'],uppercut:['기본기','어퍼컷','boxing'],'body-shot':['기본기','보디 펀치','boxing'],
 'knee-strike':['응용기','전진 점프 니킥','flyingKnee'],'spinning-backfist':['기본기','회전 백피스트','spin'],'calf-kick':['기본기','카프킥','calf'],'low-kick':['기본기','로우킥','kickboxing'],'oblique-kick':['기본기','오블리크킥','oblique'],'tackle-defense':['방어','테이크다운 방어','curriculum'],'ground-pound':['MMA 연계','테이크다운과 그라운드 타격','mma'],
 'double-jab':['연계','앞손 스트레이트 두 번'],'check-hook':['연계','피벗과 훅'],'shovel-hook':['연계','보디 펀치와 어퍼컷'],'slip-cross':['회피','슬립'],'weave-counter':['회피','위빙'],'double-level':['연계','보디 펀치와 훅'],'rope-break':['창작 연계','백스텝과 펀치 연타'],'midnight-bell':['창작 연계','연타와 어퍼컷'],
 'level-change':['연계','레벨 체인지와 테이크다운'],'body-lock':['기본기','바디 록'],'outside-trip':['기본기','발걸기'],'mat-return':['기본기','매트 리턴','matReturn'],reshoot:['연계','재진입과 넘기기'],'ride-pound':['MMA 응용','레슬링 상위 제어와 MMA 파운딩','mma'],'sky-bridge':['창작 연계','들어 올리기와 던지기'],'fault-line':['MMA 창작 연계','레슬링 테이크다운과 MMA 파운딩','mma'],
 'switch-cross':['연계','피벗과 크로스','boxing'],'level-feint':['혼합 연계','레벨 페인트와 보디 펀치'],'dart-hook':['연계','전진 스텝과 훅','boxing'],'kick-cross':['혼합 연계','로우킥과 크로스'],'scramble-rise':['혼합 연계','스크램블과 상위 전환'],switchblade:['창작 연계','카프킥의 회전을 이어 착지하는 백피스트'],afterimage:['창작 연계','전진 스텝과 복합 타격'],'orbital-drop':['창작 연계','회전 킥과 공중 킥','kicks'],
 'guard-pull':['기본기','가드 풀'],'hip-escape':['기본기','힙 이스케이프','curriculum'],'knee-slide':['패스 변형','니컷 가드 패스','kneePass'],'back-take':['기본기','백 컨트롤 진입'],'rear-naked-choke':['서브미션','백 컨트롤에서 목 조르기'],'triangle-choke':['서브미션','가드에서 다리 삼각 조르기'],'armbar':['서브미션','팔 펴 꺾기'],'arm-triangle':['서브미션','머리와 팔 함께 조르기'],'mat-strikes':['MMA 연계','상위 포지션 타격','mma'],'guillotine':['서브미션','프런트 헤드록 조르기','guillotine'],'spiral-pass':['창작 연계','스윕과 가드 패스'],
 'inside-low':['기본기','앞다리 로우킥'],'double-kick':['연계','라운드킥 두 번'],'side-stop':['연계','백스텝과 사이드킥'],'dutch-combo':['연계','펀치와 로우킥'],'question-kick':['연계','페인트와 하이킥'],'wheel-kick':['기본기','회전 킥','kicks'],'comet-heel':['창작 연계','하이킥과 내려차기'],redline:['창작 연계','로우킥부터 공중 킥까지의 연속기'],
 teep:['기본기','티프','kicks'],'cut-elbow':['기본기','엘보'],'check-return':['연계','체크와 킥'],'knee-pair':['연계','교대 니킥'],'cross-elbow':['연계','좌우 엘보'],'turning-elbow':['연계','피벗과 엘보'],'thunder-knee':['창작 연계','전진과 공중 니킥'],'eight-limbs':['창작 연계','티프·엘보·니킥'],
 'poatan-seuk-ppak':['시그니처 연계','바디 페인트(슥)와 단거리 레프트 훅(빡)','boxing'],
 'poatan-calf-hook':['시그니처 연계','무예고 쇼트컷 카프킥(톡)과 레프트 훅(빡)','kickboxing'],
 'pavlovich-sledge-blitz':['시그니처 연계','84인치 피스톤 잽·오버핸드·포켓 어퍼컷 3연타','boxing'],
 'pavlovich-piston-cross':['시그니처 연계','84인치 더블 피스톤 잽과 뒷손 스트레이트','boxing']
};
export function skillLineage(id,base){
 const [form,foundation,reference=base]=origin[id];
 return {form,foundation,reference};
}
