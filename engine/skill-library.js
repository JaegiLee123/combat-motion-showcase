// A beat is an authored drawing on the 60 Hz game timeline, not a real-world technique lesson.
import {skillLineage} from './skill-lineage.js?v=20261219_224021_gemini';
import {stageRouteBeats} from './route-motion.js?v=20261219_224021_gemini';
import {BASE_IDS,PARTS} from './wardrobe.js?v=20261219_224021_gemini';
import {SIGNATURE_SKILL_DEFS} from './fighter-signatures.js?v=20261219_224021_gemini';
export const ROUTES=['signature','common',...BASE_IDS];
export const routeName=key=>key==='signature'?`선수 시그니처 (${SIGNATURE_SKILL_DEFS.length})`:key==='common'?'공용':PARTS.base.items[BASE_IDS.indexOf(key)];
export const LEVELS=['','기초','응용','숙련','비기','전설','신화'];
// [kind, contact frame, impact strength, limb (near/far), held frames]
const b=(kind,frame,power=2,hand=0,hold=3)=>({kind,frame,power,hand,hold});
// Allow a grounded coil and three distinct profiles before the final snap.
const turnBeat=(kind,frame,power,hand,hold,turnFrames)=>({
 ...b(kind,frame,power,hand,hold),turn:{start:frame-turnFrames-10,pivot:frame-turnFrames}
});
// Pose angles are local to the side-on drawing. Accent is the slope of its impact smear.
const elbowArcs={
 cut:{wind:-145,fold:-151,accent:.55},cross:{wind:162,fold:-157,accent:.05},
 rise:{wind:126,fold:-140,accent:-.61},pivot:{wind:-153,fold:-163,accent:-.14}
};
const elbowBeat=(path,frame,power,hand=0,hold=3)=>({...b('elbow',frame,power,hand,hold),elbowArc:elbowArcs[path]});
const entries={
 common:[
  ['backstep','백스텝',1,'여운만 남기고 빠르게 거리를 벌린다.',[b('stepBack',22,1,0,1)]],
  ['one-two','원투',1,'앞손이 짧게 터진다. 그 손을 거두며 뒷어깨에 모은 힘이 두 번째 직선으로 이어진다.',[b('straight',22,2,0,2),b('straight',39,4,1,4)]],
  ['short-hook','훅',1,'팔과 어깨를 크게 당겨 잠깐 멈춘 뒤, 두 프레임 만에 휘감아 친다.',[b('hook',30,4,0,4)]],
  ['uppercut','어퍼컷',2,'한 걸음 파고들어 낮춘 장갑을 단숨에 올린다. 상대가 물러나거나 안으로 들어오는 타이밍에 따라 결과가 갈린다.',[b('upper',33,4,0,4)]],
  ['body-shot','바디샷',1,'낮게 모은 뒷손이 몸통에 꽂힌다. 맞은 선수는 한 박자 늦게 몸을 접는다.',[b('body',27,2,1)]],
  ['knee-strike','니킥',2,'한 발 전진해 도약하고 착지한 자리에서 다음 공방을 이어간다.',[b('jumpKnee',22,3,1,3)]],
  ['spinning-backfist','백스핀 블로우',3,'한 발 디디며 어깨를 감는다. 등을 거쳐 반대편으로 넘어온 장갑이 마지막 두 장에 가속한다.',[b('backfist',18,4,1,5)]],
  ['calf-kick','카프킥',1,'앞발에 체중을 싣고 뒷정강이를 낮게 휘두른다. 맞은 다리가 먼저 튕기고 골반이 뒤따라 흔들린다.',[b('calf',24,3,1)]],
  ['low-kick','로우킥',1,'양발을 디딘 채 몸통에 힘을 모은 뒤, 뒷발을 띄워 앞허벅지까지 한 번에 휘두른다.',[b('low',30,2,1)]],
  ['oblique-kick','오블리크킥',2,'비스듬한 직선 궤적으로 전진 중인 상대를 멈춰 세운다.',[b('oblique',31,2)]],
  ['tackle-defense','태클 방어 · 스프롤',2,'들어오는 태클을 받아낸 뒤 두 선수가 떨어져 대치를 되찾는다.',[b('sprawl',42,3),b('escape',73,2)],'defender'],
  ['ground-pound','태클 후 파운딩',2,'테이크다운에 성공한 선수가 상위 포지션을 잡고 세 차례 파운딩한다.',[b('shoot',35,2),b('slam',74,3,0,5),b('pound',100,2),b('pound',123,2,1),b('pound',149,4,0,6)]],
  // Ground game: a mounted fighter's strikes, and a front headlock that also answers a shot.
  ['mat-strikes','그라운드 앤 파운드',1,'상위 포지션에서 자세를 낮춘 채 좌우 주먹을 내리꽂는다.',[b('control',18,1),b('pound',38,2),b('pound',58,2,1),b('pound',80,3)]],
  ['guillotine','길로틴 초크',2,'파고드는 상대의 목을 겨드랑이에 감고 몸을 젖혀 조른다.',[b('clinch',22,1),b('choke',48,3,0,26)]]
 ],
 boxing:[
  ['double-jab','더블 잽',1,'앞손으로 짧게 한 번, 거둔 앞손으로 물러나는 상대를 따라 한 번 더 깊게 찌른다.',[b('straight',19,1,0,1),b('straight',32,2,0,3)]],
  ['check-hook','피벗 훅',1,'앞발을 축으로 돌며 어깨와 앞손을 길게 당겼다가, 들어오는 상대에게 큰 호를 그려 한 번에 터뜨린다.',[b('pivot',19,1,0,1),b('hook',37,4,0,3)]],
  ['shovel-hook','바디–어퍼 연계',2,'앞손을 몸통에 꽂고 낮게 거둔다. 이어 뒷손이 턱 아래에서 위로 터진다.',[b('body',24,3),b('upper',44,4,1)]],
  ['slip-cross','슬립',2,'상대 잽이 스칠 때 고개와 어깨를 비껴 빼고 가드로 돌아온다.',[{...b('slip',22,1,0,0),incoming:'straight',passThrough:5}]],
  ['weave-counter','위빙',3,'상대가 앞손 잽을 끝까지 뻗는 동안 머리를 낮췄다가 반대편에서 가드로 돌아온다.',[{...b('slip',34,1,0,0),incoming:'jab'}]],
  ['double-level','바디–헤드 연계',3,'앞손으로 몸통을 치고 장갑을 어깨 옆으로 감는다. 같은 손이 얼굴 높이에서 큰 훅으로 돌아온다.',[b('body',25,2),b('hook',43,3,0,5)]],
  ['rope-break','로프 브레이커',4,'백스텝 뒤 앞손 잽으로 다시 들어간다. 뒷손이 몸통을 치고, 감아 둔 앞손 훅이 크게 돌아온다.',[b('stepBack',18,1),b('straight',38,2),b('body',54,2,1),b('hook',75,4,0,6)]],
  ['midnight-bell','라스트 벨',4,'양손의 짧은 연타가 끊긴 뒤 마지막 어퍼컷이 종처럼 울린다.',[b('straight',22,1),b('hook',35,2,1),b('body',48,2),b('upper',75,4,1,8)]],
  ['ducking','덕킹',5,'잽이 머리 위를 스치는 순간 몸을 낮춰 파고든다. 낮은 자세에서 곧바로 후속 기술이 나간다.',[{...b('slip',19,1,0,0),incoming:'duck'}]],
  ['dempsey-roll','댐프시롤',6,'짧게 전진하며 8자로 상체를 흔들고 장갑을 뒤로 세웠다가 좌우 훅 여섯 발로 상대를 벽에 몰아붙인다.',[b('hook',28,2,0,3),b('hook',46,2,1,3),b('hook',62,2,0,3),b('hook',77,3,1,3),b('hook',91,3,0,3),b('hook',112,4,1,5)]],
  ['phantom-cross','일섬 크로스 카운터',6,'상대 펀치를 1px 스쳐 피한 뒤 번개처럼 상대를 관통해 반대편 등 뒤로 빠져나가며 지연 충격파로 턱을 날린다.',[b('slip',16,1,0,0),b('straight',30,4,1,8)]],
  ['chronos-liver','크로노스 리버 어센션',6,'번개 플리커 페인트로 가드를 끌어올린 뒤 영거리 리버 블로우로 간을 부수고, 시간차 붕괴로 접힌 턱을 승천 코크스크류 어퍼컷으로 하늘로 쏘아 올린다.',[b('feint',16,1,0,0),b('body',34,4,0,5),b('upper',66,4,1,8)]],
  ['typhoon-gazelle','태풍 가젤 오버핸드',6,'상대 원투를 극저각 피카부 위빙으로 스쳐 파고든 뒤, 지면 폭파 도약 가젤 훅으로 턱을 띄우고 온 체중을 실은 스매시 오버핸드로 마무리한다.',[b('slip',14,1,0,0),b('upper',34,4,0,5),b('hook',62,4,1,7)]],
  // UFC 335 Dedicated Fighter Signature Moves (Pereira & Pavlovich!)
  ['poatan-seuk-ppak','페레이라 슥-빡 (바디 페인트 → 돌주먹 레프트 훅)',4,'직립 로우리드핸드에서 소리 없이 바디 쪽으로 슥~ 파고들어 가드를 끌어내린 뒤, 앞발 체중 이동 직후 무예고 단거리 레프트 훅을 빡! 터뜨린다.',[b('feint',15,1,0,0),{...b('body',24,1,0,1),compactBody:true},b('hook',40,4,0,6)]],
  ['pavlovich-sledge-blitz','파블로비치 84인치 슬라브 핵폭격 3연타',4,'84인치 피스톤 잽으로 시야를 가린 직후, 로우 가드 위로 묵직한 오버핸드와 포켓 어퍼컷을 3연속으로 쏟아붓는다.',[b('straight',16,2,0,1),b('hook',31,3,1,3),b('upper',49,4,0,6)]],
  ['pavlovich-piston-cross','파블로비치 84인치 잽-잽-크로스 압박',3,'긴 리치의 더블 피스톤 잽으로 상대를 케이지 쪽으로 밀어붙인 뒤 뒷손 핵 스트레이트를 꽂는다.',[b('straight',16,1,0,1),b('straight',29,2,0,1),b('straight',46,4,1,5)]]
 ],
 wrestling:[
  ['level-change','레벨 체인지 테이크다운',1,'높이를 속인 뒤 낮은 진입으로 두 선수의 중심을 한데 모은다.',[b('shoot',29,2),b('control',53,2)]],
  ['body-lock','바디 록',1,'두 실루엣이 맞물린 채 짧게 들어 올려진다.',[b('clinch',27,2),b('lift',49,2)]],
  ['outside-trip','바깥걸이',2,'선 채로 맞붙은 구도가 옆으로 기울며 매트에 닿는다.',[b('clinch',23,1),b('trip',48,3)]],
  ['mat-return','매트 리턴',2,'떠오른 상대를 같은 자리의 매트로 돌려놓는다.',[b('lift',32,2),b('slam',57,3,0,5)]],
  ['reshoot','리샷 드라이브',3,'첫 충돌 뒤 한 박자를 더 낮춰 재진입한다.',[b('shoot',23,1),b('clinch',40,2),b('shoot',59,2),b('trip',81,3)]],
  ['ride-pound','라이트닝 라이드',3,'상위 포지션이 옆으로 바뀐 후 좌우 파운딩이 들어간다.',[b('trip',34,2),b('pass',54,2),b('pound',72,2,1),b('pound',92,3)]],
  ['sky-bridge','스카이 브리지',4,'높은 아치를 그린 두 선수가 바닥의 동심원 안에 떨어진다.',[b('clinch',25,2),b('lift',47,3),b('throw',74,3,0,7),b('slam',94,4,0,6)]],
  ['fault-line','단층 붕괴',4,'들어 올리기와 낙하 뒤 정적을 가르는 마지막 파운딩.',[b('shoot',25,2),b('lift',46,3),b('slam',73,4,0,7),b('pound',103,4,1,6)]],
  ['arm-triangle','암 트라이앵글',2,'사이드에서 상대의 팔과 목을 한꺼번에 감고 체중을 실어 조인다.',[b('control',20,1),b('pass',42,2),b('choke',66,3,0,26)]],
  ['meteor-splash','메테오 스플래시',5,'두 팔을 크게 펼쳐 공중을 가로지른다. 매트에 넘어진 상대 위로 단 한 번 묵직하게 떨어진다.',[b('splash',50,4,0,2)]],
  ['meteor-suplex','메테오 수플렉스',5,'허리를 잡은 두 선수가 뒤로 큰 호를 그린다. 상대 머리가 매트에 닿는 순간 한 번 크게 울린다.',[b('suplex',50,4,0,3)]],
  ['supernova-suplex','초신성 연속 수플렉스',6,'첫 잡기에 성공하면 허리를 놓지 않고 두 번 더 구른다. 짧은 두 번째 투척 뒤 가장 큰 세 번째 호가 이어진다.',[b('suplex',50,2,0,3),b('suplex',84,3,0,3),b('suplex',126,4,0,3)]],
  ['titan-powerbomb','천공 역전 파워밤',6,'정면에서 상대를 하늘 끝까지 뽑아 올려 잠깐 정지시킨 뒤, 수직으로 매트를 파쇄하며 내리꽂아 최대 스태미너를 으깬다.',[b('clinch',20,2,0,2),b('lift',42,3,0,2),b('slam',64,4,0,6)]],
  ['iron-wolf-smash','아이언 울프 체인 스매시',6,'초저각 앵클픽으로 앞다리를 낚아채 매트에 내동댕이친 뒤, 공중 점프 마운트로 덮쳐 3연 철퇴 해머피스트로 매트까지 으깬다.',[b('shoot',20,2,0,1),b('slam',48,3,0,4),b('pound',70,3,1,2),b('pound',84,3,0,2),b('pound',100,4,1,6)]],
  ['colossus-german','콜로서스 백 브리지 던지기',6,'상대 주먹 아래로 덕언더 잠입해 등 뒤 허리를 완전히 잠근 뒤, 180° 아치 저먼 수플렉스로 매트에 꽂고 놓지 않은 채 연속 2단 스파인 슬램으로 호흡을 으깬다.',[b('clinch',22,2,0,2),b('slam',48,3,0,5),b('slam',80,4,0,6)]]
 ],
 freestyle:[
  ['switch-cross','피벗 크로스',1,'방향을 바꾼 발 위로 뒷손이 곧게 따라온다.',[b('pivot',20,1),b('straight',40,2,1)]],
  ['level-feint','레벨 페인트',1,'낮게 속이는 첫 동작과 몸통에 닿는 두 번째 동작.',[b('feint',19,1),{...b('body',36,2),gatherFrom:25,impactStretch:.25,compactBody:true}]],
  ['dart-hook','다트 훅',2,'거리를 가로지르는 잔상이 끝날 때 훅이 따라온다.',[b('dash',21,1),b('hook',40,3)]],
  ['kick-cross','킥 크로스',2,'하단 킥과 반대손 직선이 대각선으로 이어진다.',[{...b('low',24,2),impactStretch:.20,swingFromStance:true},{...b('straight',46,3,1),impactStretch:.28,windReach:15}]],
  ['scramble-rise','스크램블 리버설',3,'구르는 두 실루엣이 자리를 바꾼 뒤 위쪽에서 멈춘다.',[b('roll',29,2),b('sweep',52,3),b('control',72,2)]],
  ['switchblade','스위치 블레이드',3,'카프킥을 찬 발이 공중에서 호를 그린다. 그 발로 착지하며 회전 뒷주먹을 잇는 프리스타일 연계.',[{...b('calf',22,2),impactStretch:.19,swingFromStance:true},{...b('backfist',49,3,1,5),turn:{start:25,plant:43},impactStretch:.28}]],
  ['afterimage','잔상 러시',4,'전진·펀치·무릎·회전 피니시가 다른 간격으로 폭발한다.',[b('dash',17,1),b('straight',32,2),b('knee',49,3,1),turnBeat('backfist',92,4,0,7,19)]],
  ['orbital-drop','궤도 강하',4,'옆으로 돈 궤도가 공중에서 꺾이며 큰 발차기로 떨어진다.',[b('pivot',21,1),turnBeat('spinKick',62,3,1,3,20),b('leapKick',92,4,0,7)]],
  ['showtime-kick','쇼타임 케이지 킥',6,'케이지 철망을 두 발로 차고 도약해 공중 180° 비틀기 날아차기를 꽂는다. 벽에 몰렸을 때 위력이 폭발하며 자리를 뒤바꾼다.',[b('dash',22,1,1,1),b('leapKick',44,4,0,6)]],
  ['mirage-knee','신기루 슛 비상슬',6,'완벽한 더블레그 태클 페이크로 상대의 손과 머리를 끌어내린 순간, 지면을 폭파하며 수직 플라잉 니로 띄운 뒤 공중 슈퍼맨 스매시로 내려찍는다.',[b('feint',18,1,0,0),b('jumpKnee',38,4,0,6),b('hook',58,4,1,7)]],
  ['phantom-tornado','팬텀 토네이도 스핀 콤보',6,'낮은 카프 스윕으로 중심을 무너뜨린 직후 180° 스핀 백피스트로 관자놀이를 베고, 회전 관성을 그대로 공중 360° 토네이도 하이킥으로 폭발시킨다.',[b('calf',18,2,1,3),b('backfist',38,3,0,5),b('spinKick',64,4,0,7)]]
 ],
 jiujitsu:[
  ['guard-pull','가드 풀',1,'서 있던 두 선수가 함께 내려가 아래쪽 가드 구도를 만든다.',[b('clinch',23,1),b('roll',48,2)]],
  ['hip-escape','힙 이스케이프',1,'매트에서 틈을 낸 뒤 다시 서거나 가드 풀로 다음 기술을 잇는다.',[b('control',24,1),b('escape',48,2)]],
  ['knee-slide','니 슬라이드 패스',2,'그라운드 가드에서 무릎이 가로질러 상대 다리 바깥에 닿는다.',[b('control',26,2),b('pass',54,2)]],
  ['back-take','백 테이크',3,'두 선수가 반원을 그린 뒤 등 뒤 포지션이 드러난다.',[b('clinch',25,1),b('roll',45,2),b('control',67,3)]],
  ['spiral-pass','나선 패스',4,'회전과 스윕, 패스가 나선처럼 한 호로 연결된다.',[b('roll',23,2),b('sweep',45,3),b('pass',66,3),b('control',84,4,0,6)]],
  ['rear-naked-choke','리어 네이키드 초크',3,'등 뒤를 잡은 채 팔을 목 앞으로 감아 조른다. 지친 상대는 버티지 못한다.',[b('control',20,2),b('choke',50,4,0,30)]],
  ['triangle-choke','트라이앵글 초크',3,'아래에서 두 다리로 상대의 목과 팔을 삼각형으로 가둔다.',[b('roll',22,1),b('choke',56,4,0,28)]],
  ['armbar','암바',4,'서 있을 때는 상대의 펀치를 낚아채 반격한다. 잡힌 상대는 버티거나 탈출하고, 공방이 길어지면 다른 주짓수 기술로 이어질 수 있다.',[b('control',20,1),b('pass',40,2),b('lock',68,4,0,28)]],
  ['ouroboros-chain','우로보로스 공중 체인',6,'선 자세에서 상대 목으로 도약해 360° 회전 플라잉 관절기를 잠그고, 탈출하려는 반동을 이용해 즉시 등 뒤 초크로 갈아타는 이중 덫.',[b('clinch',18,1,0,1),b('lock',44,3,0,12),b('choke',76,4,0,16)]],
  ['abyss-heelhook','심연 이마나리 힐 훅',6,'상대 타격 1px 아래로 360° 이마나리 롤로 잠입해 아시 가라미로 다리를 얽어 추락시킨 뒤, 치명적 인사이드 힐 훅으로 무릎 관절을 비튼다.',[b('dash',20,1,0,1),b('trip',44,3,0,4),b('lock',74,4,0,16)]],
  ['leviathan-crucifix','리바이어던 백 숄더락',6,'클린치 발걸이로 상대를 매트에 눕히고 풀마운트 초강타로 가드를 깨부순 뒤, 등 뒤에서 오른손목을 포획해 서서히 뒤로 비트는 해머락으로 어깨 관절을 괴롭게 꺾는다.',[b('clinch',20,1,0,1),b('trip',42,3,0,4),b('pound',58,3,0,4),b('choke',76,4,0,18)]]
 ],
 kickboxing:[
  ['inside-low','리드 로우킥',1,'앞다리가 짧은 하단 호를 그리고 제자리로 돌아온다.',[b('low',24,2)]],
  ['double-kick','더블 라운드',1,'같은 다리가 짧게 접혔다가 두 번째 원호를 그린다.',[b('round',23,1),b('round',43,2)]],
  ['side-stop','스톱 사이드킥',2,'반걸음 물러나 옆차기로 공간을 되찾는다.',[b('stepBack',19,1),b('side',43,3)]],
  ['dutch-combo','더치 콤비네이션',2,'양손 두 박자와 길게 울리는 하단 킥.',[b('straight',19,1),b('hook',34,2,1),b('low',55,3,1)]],
  ['question-kick','페인트 하이킥',3,'첫 박자의 페인트 뒤, 다음 박자에 상단 킥이 열린다.',[b('feint',23,1),b('high',47,3)]],
  ['wheel-kick','휠 킥',3,'피벗의 축 위로 뒤꿈치가 큰 원을 그린다.',[b('pivot',20,1),turnBeat('spinKick',64,3,1,5,20)]],
  ['comet-heel','혜성 내려차기',4,'상단에서 잠깐 머문 뒤 수직 잔광과 함께 내려온다.',[{...b('high',30,2,1,3),impactStretch:.25},{...b('axe',63,4,0,7),impactStretch:.18}]],
  ['redline','레드라인',4,'하단에서 상단으로 올라가는 세 번의 킥과 공중 마무리.',[b('low',21,1),b('round',39,2,1),b('high',61,3),b('leapKick',89,4,1,7)]],
  ['eclipse-wheel','이클립스 540° 더블 휠',6,'하단 회전 스윕으로 디딤다리를 베어 가드를 무너뜨린 뒤, 착지 없이 공중 540° 역회전 휠 킥으로 다리가 상한 상대를 처형한다.',[b('low',28,2,1,3),b('spinKick',56,4,0,7)]],
  ['valkyrie-thunder','발키리 롤링 썬더',6,'더치 훅과 로우킥으로 중심을 흔든 직후 공중 360° 전방 회전 도약으로 솟아올라, 중력을 실은 낙뢰 뒤꿈치로 가드째 정수리를 쪼갠다.',[b('hook',18,2,0,2),b('low',31,2,1,2),b('axe',58,4,0,7)]],
  ['tempest-question','템페스트 퀘스천 콤비네이션',6,'스냅 크로스·인사이드 카프·180° 퀘스천 하이킥 뒤 반대발 고속 뒤돌려차기(백스핀 사이드킥)로 가드째 상대를 멀리 날려 밀어버린다.',[b('straight',18,2,1,3),b('calf',34,3,0,3),b('high',58,3,0,5),b('side',82,4,1,7)]],
  ['poatan-calf-hook','페레이라 톡-빡 (쇼트컷 카프킥 → 레프트 훅)',3,'무예고 직립 쇼트컷 카프킥으로 상대 무게중심을 톡~ 흔든 직후 착지와 동시에 돌주먹 레프트 훅을 꽂는다.',[{...b('calf',22,2,1,2),impactStretch:.19,swingFromStance:true},b('hook',43,4,0,5)]]
 ],
 muaythai:[
  ['teep','앞발 티프',1,'들어 놓은 앞발이 직선으로 나가며 상대가 밀린다.',[b('front',27,2)]],
  ['cut-elbow','컷 엘보',1,'짧게 접힌 팔꿈치가 좁은 호를 그린다.',[elbowBeat('cut',26,2)]],
  ['check-return','체크 리턴',2,'상대의 킥을 정강이로 받아낸 뒤, 반대쪽 다리로 돌려찬다.',[b('check',21,1),b('round',47,3,1)]],
  ['knee-pair','더블 니',2,'번갈아 올라오는 무릎에 두 번의 충격음이 겹친다.',[
   {...b('knee',25,2),impactStretch:.66},{...b('knee',45,3,1),impactStretch:.78}
  ]],
  ['cross-elbow','교차 엘보',3,'엇갈리는 양쪽 팔꿈치가 화면에 두 획을 긋는다.',[elbowBeat('cross',23,2),elbowBeat('rise',44,3,1)]],
  ['turning-elbow','피벗 엘보',3,'피벗으로 각도가 바뀐 뒤 팔꿈치가 짧은 호를 그린다.',[b('pivot',22,1),elbowBeat('pivot',49,3,1,5)]],
  ['thunder-knee','뇌명 비상슬',4,'땅의 먼지가 먼저 갈라지고 선수가 솟아 무릎으로 마무리한다.',[b('dash',21,1),b('jumpKnee',53,4,0,7)]],
  ['eight-limbs','팔극 연무',4,'티프·팔꿈치·무릎이 이어지고 마지막 공중 타격에서 화면이 정지한다.',[b('front',20,1),elbowBeat('rise',38,2,1),b('knee',57,3),b('jumpKnee',86,4,1,8)]],
  ['asura-plum','아수라 팜 처형',6,'강철 가드로 파고들어 목덜미를 잠근 뒤 회피 불가 복부 니킥 두 방으로 상체를 접고, 하늘에서 12-to-6 수직 팔꿈치로 정수리를 절단한다.',[b('clinch',16,1,0,2),b('knee',32,3,1,3),b('knee',48,3,0,3),b('elbow',74,4,1,7)]],
  ['garuda-cartwheel','가루다 카트휠 절단',6,'한 손으로 매트를 짚고 물구나무 카트휠 킥으로 가드를 가르며 착지한 순간, 반동을 실은 180° 면도날 스피닝 백엘보로 관자놀이를 베어낸다.',[b('leapKick',32,3,0,4),elbowBeat('pivot',58,4,1,7)]],
  ['indra-tiger-knee','인드라 옹박 타이거 엘보',6,'묵직한 앞발 티프와 롱 풀익스텐션 파워 크로스로 자세를 무너뜨린 뒤, 상대 무릎을 디딤판 삼아 천공으로 도약해 무에보란 타이거 엘보로 정수리를 내려찍는다.',[b('front',18,2,0,3),b('straight',36,3,0,5),elbowBeat('cut',60,4,1,7)]]
 ]
};
const grappling=new Set(['suplex','shoot','sprawl','clinch','trip','throw','lift','slam','pound','pass','sweep','roll','control','escape','choke','lock']);
const matOpeners=new Set(['control','pound','pass','roll','sweep']);
export const entryTrackId=id=>id+'-entry';
// Release-local exposures shared by the dojo, the bout clock and the animation.
export const rearEnds={escape:48,tap:29,out:34};
export const backRide={anchor:100,period:32,checks:3,join:20};
export function backDemoEnd(kind){
 const first=backRide.anchor+backRide.period;
 const decision=first+1+SKILLS['rear-naked-choke'].hit+chokeCheckFrames;
 return ({guard:53,evade:first+rearEnds.escape,tackle:first+backRide.period+rearEnds.escape,
  tap:decision+rearEnds.tap,out:decision+rearEnds.out,release:decision+rearEnds.escape})[kind]??Infinity;
}
// The round engine plays the linked choke as a distinct skill with one lead-in cel.
// The dojo uses the same clock while showing both techniques in a single preview.
export function backRideDemo(kind,f){
 const {anchor,period}=backRide,age=f-anchor;
 if(age<0)return null;
 if(kind==='evade'||kind==='tackle'){
  const release=age-period*(kind==='evade'?1:2);
  return {age,escapeAge:release};
 }
 if(kind==='tap'||kind==='out'||kind==='followup'||kind==='release'){
  const linkAge=age-period;
  if(linkAge>=0){
   const check=1+SKILLS['rear-naked-choke'].hit;
   const release=kind==='followup'?-1:linkAge-check-chokeCheckFrames;
   return {age,linkAge,release,outcome:kind==='release'?'escape':kind};
  }
 }
 return {age};
}
// Lengths are measured from the last edited guard drawing to the next skill's F0.
export const guardRoutes={
 'back-take':{frames:30,accent:13,label:'등 뒤로 회전'},
 'spiral-pass':{frames:24,accent:12,label:'나선 회전'},
 'rear-naked-choke':{frames:42,accent:24,label:'뒤로 돌아붙기'},
 'triangle-choke':{frames:29,accent:15,label:'다리 교차'},
 armbar:{frames:36,accent:18,label:'팔 따라 회전'},
 'knee-slide':{frames:32,accent:17,label:'상하 역전'},
 'hip-escape':{frames:22,accent:10,label:'옆으로 빠지기'},
 stand:{frames:39,accent:25,label:'폴짝 기상'}
};
export const hipEscape={branch:56,catch:14,close:27,guardEnd:35};
export const hipGuardStart=hipEscape.branch+2,hipFollowAt=hipGuardStart+hipEscape.guardEnd+1;
export function hipGuardBeats(){
 const cut=Math.round((hipEscape.catch+hipEscape.close)/2);
 return SKILLS['guard-pull'].beats.map((b,i)=>({...b,frame:i?hipEscape.close:hipEscape.catch,start:i?cut:0,end:i?hipEscape.guardEnd:cut}));
}
export function hipDemoEnd(next){
 if(next==='blocked')return SKILLS['hip-escape'].beats[0].frame+25;
 if(next==='stand')return hipEscape.branch+guardRoutes.stand.frames;
 return hipFollowAt+guardDemoEnd(next)-(SKILLS['guard-pull'].count-1);
}
// Return the same skill clock and branch flags the bout stage uses.
export function hipDemoShot(next,f){
 if(next==='blocked')return {id:'hip-escape',f,ring:{response:'guard'}};
 if(f<=hipEscape.branch||next==='stand')return {id:'hip-escape',f,ring:{hipExit:next==='stand'?'stand':'guard'}};
 const age=Math.max(0,f-hipGuardStart);
 if(age<=hipEscape.guardEnd)return {id:'guard-pull',f:age,ring:{hipGuard:true}};
 return {id:'guard-pull',f:SKILLS['guard-pull'].count-1+f-hipFollowAt,ring:{guardNext:next}};
}
export function guardDemoEnd(next){
 const lock=SKILLS['guard-pull'].count-1,span=guardRoutes[next].frames;
 if(next==='stand')return lock+span;
 const target=SKILLS[next];
 if(next==='hip-escape')return lock+span+hipDemoEnd('stand');
 return lock+span+(next==='spiral-pass'?127:next==='armbar'?35:target.hit+14);
}
export const triangleEnds={escape:52,tap:29,out:34,followup:26};
export const sideTiming={bridge:32,release:52,kneeCheck:64};
export const chokeCheckFrames=24;
// The same exposures drive replay, judging, and dojo audio after the editable F127.
export const spiralMount={anchor:127,check:141,separated:156,stand:191,end:{escape:199,pound:207},
 punches:[b('pound',161,2,1,2),b('pound',183,3,0,2)].map(beat=>({...beat,start:beat.frame-13,end:beat.frame+12}))};
export function chokeHoldFrame(beat,age){
 const swing=Math.min(beat.hold,8);
 return beat.frame+Math.round(swing*(1-Math.cos(2*Math.PI*age/chokeCheckFrames))*.5);
}
export const armbarEscapes={
 early:{snap:4,clear:6,redStand:47,stand:53,end:60},
 escape:{snap:8,clear:10,redStand:52,stand:59,end:66}
};
const contactLabels={
 stepBack:'거리 이탈',dash:'전진',pivot:'축 전환',feint:'페인트',slip:'회피',check:'체크',parry:'패리',
 shoot:'태클 진입',sprawl:'태클 방어',escape:'거리 회복',control:'포지션 고정',clinch:'클린치',lift:'들어 올리기',
 slam:'매트 충돌',pound:'파운딩',pass:'가드 패스',sweep:'포지션 역전',roll:'회전',trip:'넘어뜨리기',throw:'던지기',choke:'조르기',lock:'관절 꺾기'
};
const retiredSweeps=new Set(['scissor-sweep','pendulum','tidal-reversal']);
export const currentSkillId=id=>id==='supernova-splash'?'supernova-suplex':id==='darce-choke'?'arm-triangle':retiredSweeps.has(id)?'spiral-pass':id;
export function currentMoveList(ids){
 return Array.isArray(ids)&&ids.some(id=>currentSkillId(id)!==id)?[...new Set(ids.map(currentSkillId))]:ids;
}
export const SKILLS={};
for(const [base,rows] of Object.entries(entries)){
 for(const [id,ko,tier,description,beats,role='attacker'] of rows){
  const last=beats.at(-1),recovery=id==='spinning-backfist'?41:tier===4?38:31;
  // The incoming jab runs its full 100-frame clip minus its five on-hit frames.
  const count=id==='phantom-cross'?84:id==='titan-powerbomb'?104:id==='showtime-kick'?86:id==='ouroboros-chain'?116:id==='eclipse-wheel'?94:id==='asura-plum'?108:
   id==='chronos-liver'?102:id==='iron-wolf-smash'?122:id==='mirage-knee'?98:id==='abyss-heelhook'?118:id==='valkyrie-thunder'?106:id==='garuda-cartwheel'?100:
   id==='typhoon-gazelle'?104:id==='colossus-german'?112:id==='phantom-tornado'?106:id==='leviathan-crucifix'?116:id==='tempest-question'?122:id==='indra-tiger-knee'?104:
   beats[0].kind==='suplex'?last.frame+43:beats[0].kind==='splash'?last.frame+43:id==='ducking'?34:id==='weave-counter'?95:last.frame+last.hold+recovery;
  const cuts=beats.slice(1).map((next,i)=>next.turn?.start??next.gatherFrom??Math.round((beats[i].frame+beats[i].hold+next.frame)/2));
  beats.forEach((beat,i)=>{beat.start=i?cuts[i-1]:0;beat.end=cuts[i]??(count-1);});
  stageRouteBeats(id,beats);
  const drawings=new Map([[Math.max(1,beats[0].frame-12),'예비 동작']]);
  for(const [i,beat] of beats.entries()){
   if(beat.kind==='pound')drawings.set(beat.frame-7,'주먹 장전');
   else if(beat===last&&beat.power>=3)drawings.set(beat.frame-5,
    ['jumpKnee','leapKick','axe'].includes(beat.kind)?'공중 정점':beat.kind==='knee'?'무릎 상승':beat.kind==='slam'?'낙하':'접촉 직전');
   drawings.set(beat.frame,contactLabels[beat.kind]||(beats.length>1?(i+1)+'타':'접촉'));
  }
  drawings.set(last.frame+last.hold+6,['control','pass'].includes(last.kind)?'상위 안정':'회수');
  drawings.set(count-9,'마무리');
  if(id==='ground-pound'||id==='tackle-defense'){
   drawings.delete(beats[0].frame-12);
   for(const [f,label] of [[21,'두 발 접지'],[32,'낮은 장전'],[34,'진입 발산']])drawings.set(f,label);
   if(id==='ground-pound'){
    drawings.set(60,'들어 올리기');drawings.set(73,'매트 충돌 직전');
    for(const beat of beats.filter(b=>b.kind==='pound')){
     drawings.set(beat.frame-2,'무릎 지지 · 장전 끝');
     drawings.set(beat.frame-1,'주먹 발산');
    }
   }
  }
  if(id==='spinning-backfist'){
   last.turnFrames=9;
   const launch=last.frame-last.turnFrames;
   drawings.clear();
   for(const [f,label] of [[3,'전진 디딤'],[launch-3,'어깨 장전'],[launch,'회전 직전'],
    [launch+3,'어깨 너머'],[launch+5,'등이 보이는 회전'],[last.frame-2,'반대쪽 옆얼굴'],
    [last.frame-1,'장갑 가속'],[last.frame,'공방 판정'],
    [last.frame+last.hold+6,'회전 마무리'],[count-4,'전진 위치에서 가드']])drawings.set(f,label);
  }
  if(id==='low-kick'||id==='calf-kick'){
   const calf=id==='calf-kick',h=last.frame,planted=calf?4:6,land=h+last.hold+(calf?4:7);
   const timing=last.kickTiming={stepStart:calf?3:4,planted,loaded:calf?9:13,swing:h-9,land,guard:land+7};
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[timing.stepStart,'디딤 시작'],[planted,'체중 교대'],
    [timing.loaded,calf?'낮은 장전 유지':'두 발 딛고 몸통 장전'],[calf?timing.swing:timing.swing+1,calf?'스윙 직전':'뒷발 출발'],
    [h-2,calf?'낮고 짧은 호':'넓은 스윙'],[h-1,'발산'],[h,calf?'종아리 접촉':'허벅지 접촉'],
    [h+last.hold+1,calf?'발이 먼저 튕김':'무릎과 골반 반동'],[land,'뒷발 착지'],[land+2,'앞발 정리 스텝'],[timing.guard,'양발 전투 가드']])drawings.set(f,label);
  }else if(beats.length===1&&['low','oblique','front'].includes(last.kind)){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[last.frame-6,'다리 장전'],[last.frame-1,'스윙'],[last.frame,'접촉'],[last.frame+last.hold+6,'회수'],[count-1,'가드']])drawings.set(f,label);
  }
  if(id==='body-shot'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[last.frame-6,'낮게 장전'],[last.frame-2,'발산 직전'],
    [last.frame-1,'뒷손 발산'],[last.frame,'공방 판정'],[last.frame+last.hold+4,'장갑 회수와 상대 반응'],[count-1,'가드']])drawings.set(f,label);
  }
  if(id==='knee-strike'){
   drawings.clear();
   for(const [f,label] of [[6,'전진 디딤'],[13,'무게 싣기'],[last.frame-3,'지면 장전'],[last.frame-2,'도약'],[last.frame-1,'무릎 발산'],[last.frame,'공방 판정'],[28,'반동'],[38,'착지'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(id==='double-jab'){
   drawings.clear();
   for(const [f,label] of [[12,'앞발 접지'],[17,'첫 잽 장전'],[18,'앞손 발산'],[19,'첫 접촉'],
    [25,'앞손 회수'],[30,'두 번째 장전'],[31,'다시 발산'],[32,'두 번째 접촉'],[42,'전진 가드']])drawings.set(f,label);
  }
  if(id==='one-two'){
   const [jab,cross]=beats;
   drawings.clear();
   for(const [f,label] of [[jab.frame-6,'앞손 장전'],[jab.frame-1,'잽 발산'],[jab.frame,'첫 접촉'],
    [jab.frame+jab.hold+4,'앞손 회수 · 뒷어깨 장전'],[cross.frame-1,'뒷손 발산'],[cross.frame,'두 번째 접촉'],
    [cross.frame+cross.hold+5,'큰 반동'],[count-1,'가드 복귀']])drawings.set(f,label);
  }
  if(id==='weave-counter'){
   drawings.clear();
   const h=beats[0].frame;
   for(const [f,label] of [[0,'대치'],[h-10,'한쪽 어깨에 싣기'],[h-5,'머리 낮추기'],[h,'잽 아래 통과'],
    [h+6,'반대편으로 체중 이동'],[h+16,'시선 들기'],[count-1,'가드 복귀']])drawings.set(f,label);
  }
  if(id==='slip-cross'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[13,'시선 고정'],[16,'어깨를 비껴 빼기'],[19,'잔상 사이로 회피'],
    [22,'잽이 스쳐 감'],[29,'낮은 가드'],[count-1,'가드 복귀']])drawings.set(f,label);
  }
  if(id==='ducking'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[11,'잽을 읽는 순간'],[16,'급강하'],[19,'글러브 아래'],[26,'전진 디딤'],[33,'후속타 장전']])drawings.set(f,label);
  }
  if(beats[0].kind==='suplex'){
   drawings.clear();
   const marks=[[0,'대치'],[10,'옆으로 진입'],[19,'허리 잡기'],[34,'들어 올리기 직전'],[41,'상대가 뜬 순간'],[47,'뒤로 그린 호'],[50,'첫 매트 충돌']];
   if(beats.length>1)marks.push([61,'잡은 채 구르기'],[70,'두 번째 준비'],[78,'낮은 호'],[84,'두 번째 충돌'],[100,'회전 연결'],[109,'마지막 준비'],[118,'가장 높은 호'],[126,'마지막 충돌']);
   marks.push([last.frame+11,'손을 놓는 순간'],[count-1,'바뀐 자리에서 대치']);
   for(const [f,label] of marks)drawings.set(f,label);
  }
  if(beats[0].kind==='splash'){
   drawings.clear();
   const marks=[[0,'대치'],[10,'돌진을 받아냄'],[23,'상대 매트 착지'],[30,'두 발로 장전'],[35,'도약'],[44,'공중 실루엣'],[50,'첫 스플래시']];
   for(const [f,label] of marks)drawings.set(f,label);
   drawings.set(count-1,'대치 복귀');
  }
  if(id==='dempsey-roll'){
   drawings.clear();drawings.set(12,'낮은 진입');
   for(const [i,beat] of beats.entries()){
    drawings.set(beat.frame-5,(i+1)+'타 · 뒤로 세워 장전');
    drawings.set(beat.frame-1,'발산');
    drawings.set(beat.frame,(i+1)+'타 · '+(beat.hand?'뒷손':'앞손')+' 훅');
   }
   drawings.set(count-1,'전진 가드');
  }
  if(id==='midnight-bell'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[20,'앞손 장전'],[22,'잽'],[33,'뒷어깨 감기'],[35,'훅'],[46,'몸통 장전'],[48,'바디샷'],
    [67,'낮게 모으기'],[73,'장전 끝'],[74,'어퍼컷 발산'],[75,'마지막 벨'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(id==='rope-break'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'백스텝'],[36,'앞손 장전'],[38,'잽 판정'],[52,'낮게 모은 뒷손'],
    [54,'바디샷 판정'],[73,'앞어깨 감기'],[74,'훅 발산'],[75,'훅 판정'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(id==='double-level'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[15,'앞손 낮추기'],[23,'몸통 장전'],[24,'바디샷 발산'],[25,'몸통 판정'],
    [33,'앞손 회수'],[41,'어깨 옆 장전'],[42,'헤드 훅 발산'],[43,'얼굴 판정'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(id==='shovel-hook'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[14,'몸통 낮추기'],[22,'앞손 장전'],[23,'바디샷 발산'],[24,'몸통 판정'],
    [32,'앞손 회수 · 체중 교대'],[42,'뒷손 장전'],[43,'어퍼컷 발산'],[44,'턱 판정'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(id==='check-hook'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[8,'앞발에 무게 싣기'],[19,'피벗'],[27,'어깨와 장갑 당기기'],
    [35,'장전 끝'],[36,'훅 발산'],[37,'공방 판정'],[45,'회전 마무리'],[count-1,'각도를 바꾼 가드']])drawings.set(f,label);
  }
  if(id==='short-hook'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[15,'어깨와 팔 당기기'],[24,'정지'],[29,'스윙'],[30,'충돌'],[39,'반동'],[count-1,'가드 복귀']])drawings.set(f,label);
  }
  if(id==='uppercut'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[17,'전진 디딤'],[27,'장갑 장전'],[32,'상승'],[33,'공방 판정'],[42,'반동'],[count-1,'전진 가드']])drawings.set(f,label);
  }
  if(beats[0].routeInk!==undefined){
   drawings.clear();drawings.set(0,'대치');
   for(const b of beats){
    if(b.turn?.plant){
     drawings.set(b.turn.start,'찬 발로 회전 이어가기');
     drawings.set(b.turn.start+8,'공중에서 발이 그리는 호');
     drawings.set(b.turn.plant,'찬 발 착지 · 뒷주먹 연결');
    }else if(b.turn){
     drawings.set(b.turn.start,'발을 받아 체중 싣기');
     drawings.set(b.turn.pivot,'반대 방향으로 감은 어깨');
     drawings.set(b.frame-12,'어깨 너머 · 등');
     drawings.set(b.frame-7,'반대쪽 옆모습');
    }
    if(b.routeInk){
     const release=b.frame-b.releaseFrames;
     if(b.kind==='axe')drawings.set(release-5,'지면 발산');
     drawings.set(release,b.turn?'회전 가속':b.kind==='axe'?'발꿈치 정점':b.kind==='jumpKnee'||b.kind==='leapKick'?'지면 발산':'장전 끝');
     drawings.set(b.frame-1,'발산');
    }
    drawings.set(b.frame,contactLabels[b.kind]??'공방 판정');
   }
   drawings.set(count-1,'이동한 위치에서 균형 회복');
  }
  if(id==='knee-slide'){
   drawings.clear();
   for(const [f,label] of [[0,'오픈 가드 대치'],[18,'높은 무릎 쐐기 장전'],[26,'1타 · 쐐기 & 언더훅'],
    [45,'뒷발 추진 압축 장전'],[52,'폭발 니-컷 돌파'],[54,'2타 · 매트 슬램 · 사이드 완착'],
    [64,'사이드 컨트롤 압박'],[count-1,'피니시 연계 태세']])drawings.set(f,label);
  }
  if(id==='comet-heel'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[12,'앞발 디딤'],[22,'하이킥 장전'],[29,'하이킥 발산'],[30,'1타 · 하이킥'],
    [41,'전방 착지'],[48,'지면 압축 장전'],[50,'공중 도약'],[58,'혜성 공중 정점'],[62,'정점 · 급강하 직전'],
    [63,'2타 · 정수리 강타'],[64,'수직 혜성 절단'],[75,'압박 팔로우스루'],[79,'착지 반동'],[count-1,'전진 전투 가드']])drawings.set(f,label);
  }
  if(id==='armbar'){
   drawings.clear();
   for(const [f,label] of [[0,'손을 잡고 버팀'],[19,'두 번째 당김'],[38,'부분 이완'],[55,'세 번째 당김'],[74,'부분 이완'],[91,'네 번째 당김']])drawings.set(f,label);
  }
  if(id==='phantom-cross'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[12,'상대 펀치 선공'],[16,'1px 극저각 슬립'],[23,'일섬 발도 압축 장전'],[27,'★관통 카운터 직격'],[30,'★반대편 등 뒤 잔심 착지'],[33,'★지연 일섬 충격파 폭발'],[64,'180° 피벗 턴'],[83,'자리 교대 가드 완료']])drawings.set(f,label);
  }
  if(id==='titan-powerbomb'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[14,'낮은 진입'],[20,'정면 클린치 포획'],[28,'딥 스쿼트 장전'],[42,'천공 수직 리프트'],[50,'공중 체공 정점'],[62,'수직 급강하'],[64,'★매트 압궤 파워밤'],[70,'탄성 바운스'],[103,'상위 제압 복귀']])drawings.set(f,label);
  }
  if(id==='showtime-kick'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[13,'벽 쪽 가속 후퇴'],[22,'★케이지 철망 두 발 접지'],[33,'공중 180° 도약 정점'],[43,'공중 스냅 발산'],[44,'★쇼타임 킥 직격'],[62,'반대편 공중 착지'],[85,'자리 교대 가드 완료']])drawings.set(f,label);
  }
  if(id==='ouroboros-chain'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'공중 거미 도약 · 포획'],[30,'360° 나선 회전 낙하'],[38,'매트 강하'],[44,'★1차 덫 · 플라잉 암바'],[62,'탈출 반동 · 등 뒤 전환'],[76,'★2차 덫 · 리어 초크'],[115,'이탈 · 스탠딩 복귀']])drawings.set(f,label);
  }
  if(id==='eclipse-wheel'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[16,'낮은 회전 장전'],[28,'★1타 · 하단 회전 스윕'],[36,'무착지 공중 도약'],[48,'공중 540° 이중 회전'],[55,'뒤꿈치 발산'],[56,'★2타 · 이클립스 휠 킥'],[93,'균형 착지 · 가드']])drawings.set(f,label);
  }
  if(id==='asura-plum'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[11,'강철 가드 맞딜 전진'],[16,'타이 팜 목 클린치 포획'],[32,'★1타 · 복부 니킥'],[48,'★2타 · 스위치 니킥'],[66,'공중 12-to-6 정점'],[74,'★수직 팔꿈치 정수리 절단'],[107,'무에타이 가드 복귀']])drawings.set(f,label);
  }
  if(id==='chronos-liver'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[16,'플리커 상단 페이크'],[29,'극저각 리버 장전'],[34,'★영거리 리버 블로우'],[48,'시간차 리버 붕괴'],[64,'코크스크류 압축 장전'],[66,'★승천 코크스크류 어퍼컷'],[101,'아웃복서 가드 복귀']])drawings.set(f,label);
  }
  if(id==='iron-wolf-smash'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[20,'★초저각 앵클픽 포획'],[36,'회전 리프트 전환'],[48,'★체인 매트 슬램'],[60,'공중 점프 마운트'],[70,'1차 철퇴 해머피스트'],[84,'2차 철퇴 해머피스트'],[100,'★최종 쇄골 해머피스트'],[121,'스탠드업 가드 복귀']])drawings.set(f,label);
  }
  if(id==='mirage-knee'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'더블레그 태클 페이크'],[24,'지면 폭파 도약'],[36,'공중 무릎 압축 장전'],[38,'★수직 사쿠가 플라잉 니'],[58,'★공중 추격 슈퍼맨 스매시'],[74,'착지 · 탄성 백스텝'],[97,'프리스타일 가드 복귀']])drawings.set(f,label);
  }
  if(id==='abyss-heelhook'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[20,'★1px 이마나리 롤 잠입'],[34,'아시 가라미 다리 얽기'],[44,'★강제 전도 매트 추락'],[74,'★인사이드 힐 훅 완전 잠금'],[96,'테크니컬 스탠드업'],[117,'주짓수 가드 복귀']])drawings.set(f,label);
  }
  if(id==='valkyrie-thunder'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'★1타 · 더치 리드 훅'],[31,'★2타 · 강습 로우킥'],[46,'360° 공중제비 역립 정점'],[58,'★3타 · 롤링 썬더 뒤꿈치 절단'],[74,'한 손 매트 텀블링 기상'],[105,'킥복싱 가드 복귀']])drawings.set(f,label);
  }
  if(id==='garuda-cartwheel'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'한 손 매트 물구나무 전환'],[32,'★1타 · 가루다 카트휠 킥'],[46,'착지 축발 180° 피벗'],[58,'★2타 · 면도날 스피닝 백엘보'],[76,'회전 회수 피벗'],[99,'무에타이 가드 복귀']])drawings.set(f,label);
  }
  if(id==='typhoon-gazelle'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[14,'극저각 피카부 위빙'],[28,'딥 스쿼트 스프링 압축'],[34,'★1타 · 도약 가젤 어퍼훅'],[54,'체중 전방 이동 장전'],[62,'★2타 · 스매시 오버핸드 라이트'],[103,'피카부 가드 정착']])drawings.set(f,label);
  }
  if(id==='colossus-german'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[16,'덕언더 팔 아래 잠입'],[22,'★등 뒤 바디락 완전 포획'],[36,'천공 백 브리지 정점'],[48,'★1타 · 180° 저먼 수플렉스'],[68,'허리 유지 연속 리프트'],[80,'★2타 · 2단 스파인 크레이터 슬램'],[111,'컴뱃 베이스 기상 복귀']])drawings.set(f,label);
  }
  if(id==='phantom-tornado'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'★1타 · 저공 카프 스윕'],[30,'180° 등 노출 피벗 회전'],[38,'★2타 · 면도날 스피닝 백피스트'],[54,'공중 360° 스위치 도약'],[64,'★3타 · 토네이도 하이킥'],[105,'스톰프 착지 가드 복귀']])drawings.set(f,label);
  }
  if(id==='leviathan-crucifix'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[20,'★클린치 칼라타이 포획'],[42,'★발걸이 테이크다운 · 풀마운트'],[58,'★마운트 초강타 파운딩'],[68,'백마운트 등 뒤 전환'],[76,'★백 숄더락 손목 포획'],[92,'극한 어깨 뒤꺾기'],[115,'주짓수 가드 복귀']])drawings.set(f,label);
  }
  if(id==='tempest-question'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'★1타 · 롱 스냅 크로스'],[34,'★2타 · 인사이드 카프킥'],[50,'로우 페이크 무릎 장전(가드 하강)'],[58,'★3타 · 퀘스천 마크 하이킥'],[75,'축발 고정 180° 등 노출 회전'],[82,'★4타 · 반대발 중단 파워 뒤돌려차기'],[121,'회전 착지 가드 복귀']])drawings.set(f,label);
  }
  if(id==='indra-tiger-knee'){
   drawings.clear();
   for(const [f,label] of [[0,'대치'],[18,'★1타 · 스톰프 앞발 티프'],[36,'★2타 · 풀익스텐션 파워 크로스'],[50,'상대 무릎 디딤판 수직 도약'],[60,'★3타 · 옹박 타이거 점핑 엘보'],[103,'무에보란 착지 가드 복귀']])drawings.set(f,label);
  }
  const poses=[...drawings].sort((a,b)=>a[0]-b[0]);
  const slug=id==='slip-cross'?'slip':id==='weave-counter'?'weave':id;
  // A standalone demonstration can establish how both sprites reached the mat.
  // Negative exposures keep the bout clock and saved editor keys in authored coordinates.
  const entryFrames=matOpeners.has(beats[0].kind)?60:0;
  SKILLS[id]={...skillLineage(id,base),id,slug,ko,en:slug.toUpperCase(),base,tier,description,role,beats,count,entryFrames,hit:last.frame,hold:last.hold,poses,motion:grappling.has(beats[0].kind)?'grapple':'strike'};
  if(id==='armbar')SKILLS[id].entryPoses=[[0,'대치'],[12,'펀치 접촉'],[18,'반격'],[29,'착지'],[37,'기준 자세'],[43,'첫 당김'],[59,'부분 이완']];
  if(id==='rear-naked-choke')SKILLS[id].entryPoses=[[0,'대치'],[15,'기습 접촉'],[19,'급회전'],[25,'도약 직전'],[34,'허리에 매달림'],[40,'중심 무너짐'],[49,'매트 착지'],[59,'본편 연결']];
  if(id==='spiral-pass')SKILLS[id].entryPoses=[[0,'대치'],[15,'먼저 파고들기'],[23,'접촉'],[34,'중심 무너짐'],[48,'매트 착지'],[59,'본편 연결']];
  if(id==='triangle-choke')SKILLS[id].entryPoses=[[0,'대치'],[8,'파란 선수 전진'],[20,'반응'],[26,'도약'],[32,'교차'],[40,'매트 착지'],[59,'본편 연결']];
 }
}
// Register all 12-Fighter x 2 = 24 Bespoke 0.01% Signature Techniques!
for(const def of SIGNATURE_SKILL_DEFS){
 const beats=def.beats.map(bt=>({...bt}));
 const cuts=beats.slice(1).map((next,i)=>Math.round((beats[i].frame+beats[i].hold+next.frame)/2));
 beats.forEach((beat,i)=>{beat.start=i?cuts[i-1]:0;beat.end=cuts[i]??(def.count-1);});
 const last=beats.at(-1);
 SKILLS[def.id]={
  id:def.id,slug:def.id,ko:def.ko,en:def.id.toUpperCase(),base:'signature',
  ownerId:def.ownerId,ownerKo:def.ownerKo,tier:def.tier,description:def.description,...(def.section?{section:def.section}:{}),...(def.foley?{foley:def.foley}:{}),
  ...(def.special?{special:def.special}:{}),
  ...(def.legPasses?.length?{legPasses:def.legPasses}:{}),
  role:'attacker',beats,count:def.count,entryFrames:0,hit:last.frame,hold:last.hold,
  ...(def.id.startsWith("duel-nga-m-")?{machine:def.duelPair[1]}:{}),poses:def.poses,motion:grappling.has(beats[0].kind)?'grapple':'strike',
  afterimage:def.afterimage,slamFrames:def.slamFrames||[],
  ...(def.groundZoom?{groundZoom:def.groundZoom}:{})
 };
}
export const skillsFor=base=>Object.values(SKILLS).filter(skill=>skill.base===base);
export const currentBeat=(skill,frame)=>skill.beats.find(beat=>frame<beat.end)||skill.beats.at(-1);
