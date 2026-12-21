// EP13 actor takes. Frame numbers are zero based in the original 60 Hz space.
// No dependency on a film director, arena, score, or opponent.
import {sample,track,batPoint,readyTrunk,ramp,GROUND} from '../ohtani-motion.js?v=20261221_092647_codex';
import {metal} from '../ohtani-art.js?v=20261221_092647_codex';
import {glow} from '../ohtani-fx.js?v=20261221_092647_codex';
const pi=Math.PI,rad=pi/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ready=[...readyTrunk],grip=[9.5,-21,13,-20,49],feet=[15.2,-19.5,0,0,0,0,0];
const pulse=(f,a,b,c)=>ramp(f,a,b)*(1-ramp(f,b,c));
const pick=(f,list)=>list.filter(([n])=>n<=f).at(-1)?.[1]??'lock';
const hit=(frame,kind='strike',barrel=34)=>({frame,kind,barrel});
const swing=k=>['strike','miss','jam'].includes(k.kind);
function clip(id,name,count,thumb,description,marks,events=[],seed=null){
 const blows=events.filter(swing),key=events.find(e=>e.kind==='strike')??events[0];
 return {id,name,count,thumb,description,marks,events,seed,episode:13,
   hit:blows.find(e=>e.kind==='strike')?.frame??null,cue:key?.frame??thumb,
   effects:events.some(e=>!['step','release','pose'].includes(e.kind)),
   echo:{windows:blows.map(({frame,kind})=>[frame-(kind==='jam'?3:5),frame+(kind==='jam'?1:5)]),
    trails:[[5,'#114da9',.22],[3,'#2ca9f0',.28],[1,'#b9f6ff',.34]]}};
}
export const episodeClips=[
 clip('read','시선 전환과 그립 잠금',102,31,'상대를 발견하고 체중을 뒤에 실으며 준비합니다. 시선이 먼저 옮겨가고 배트가 한 박자 뒤에 올라갑니다.',
  [[0,'대기'],[13,'감지'],[30,'주시'],[49,'그립 잠금'],[68,'장전'],[90,'정렬']]),
 clip('advance','앞발 진입',48,17,'앞발을 짧게 내디딘 뒤 뒷발로 간격을 맞춥니다. 오른쪽으로 32픽셀 이동합니다.',
  [[0,'준비'],[6,'밀기'],[18,'앞발 착지'],[33,'뒷발 정리']], [hit(18,'step')]),
 clip('retreat','거리 회수',52,19,'뒷발부터 빼고 배트는 어깨에 남깁니다. 왼쪽으로 32픽셀 이동합니다.',
  [[0,'경계'],[6,'뒷발 이동'],[19,'중심 이동'],[36,'앞발 회수']],[hit(19,'step')]),
 clip('intercept','진입 차단 풀스윙',121,62,'페인트에 바로 반응하지 않고 발을 심은 뒤 한 번에 회전합니다. 5027번의 1.03초 결판에 맞춘 동작입니다.',
  [[0,'주시'],[19,'앞발 모으기'],[40,'체중 싣기'],[52,'착지'],[56,'골반 회전'],[60,'가속'],[62,'타점'],[73,'감아 돌기'],[95,'회수']],[hit(62)],5027),
 clip('whiff','헛스윙과 빈틈',119,65,'예상한 거리에서 상대가 빠집니다. 타격 섬광 없이 배럴이 헛돌고 뒷발이 앞으로 끌려옵니다.',
  [[0,'탐색'],[36,'시선 고정'],[51,'페인트'],[60,'빗나감'],[71,'과회전'],[83,'제동'],[104,'재장전']],[hit(60,'miss')],5709),
 clip('jam','근접에 막힌 스윙',77,31,'거리가 사라져 손잡이 쪽에서 걸립니다. 팔꿈치가 먼저 접히고 배럴이 짧게 튑니다.',
  [[0,'장전'],[22,'짧은 진입'],[31,'가로막힘'],[35,'반동'],[51,'밀착'],[62,'분리']],[hit(31,'jam',15)],5709),
 clip('stagger','피격 후 버티기',96,33,'가까이 들어온 상대에게 옆구리를 맞고, 발을 다시 딛고 배트를 끌어안습니다.',
  [[0,'경계'],[17,'진입'],[23,'피격'],[30,'상체 접힘'],[43,'버티기'],[67,'호흡'],[83,'회복']],[hit(23,'hurt')]),
 clip('rally','헛스윙 뒤 세 번의 반격',204,125,'5028번 초반부입니다. 헛스윙과 피격을 거쳐 짧은 타격, 역방향 스윙, 다시 정방향 스윙으로 이어집니다.',
  [[0,'주시'],[42,'디딤'],[52,'헛스윙'],[67,'피격'],[77,'자세 회복'],[93,'근접 타격'],[110,'역회전 준비'],[125,'역방향 타격'],[144,'다시 장전'],[160,'세 번째 타격'],[185,'호흡 불안']],
  [hit(52,'miss'),hit(67,'hurt'),hit(93,'strike',18),hit(125,'strike',29),hit(160,'strike',31)],5028),
 clip('winded','지친 호흡과 흔들림',152,71,'윗손을 풀어 옆구리를 짚고, 아랫손으로는 배트 끝이 바닥에 닿기 직전까지 버팁니다. 처음과 끝이 연결됩니다.',
  [[0,'버티기'],[32,'들숨'],[62,'휘청임'],[93,'무게 회수'],[121,'긴 날숨']]),
 clip('collapse','뒤늦은 주저앉음',135,87,'지친 자세에서 그립이 풀리고 배트가 바닥에 튑니다. 골반과 등이 차례로 닿고 여운만 남습니다.',
  [[0,'호흡 불안'],[21,'무릎 꺾임'],[35,'배트 놓침'],[51,'배트 낙하'],[65,'엉덩이 접지'],[86,'등 접지'],[99,'가라앉음']],
  [hit(35,'release'),hit(51,'metal'),hit(65,'seat'),hit(86,'ground')],5028),
 clip('confirm','결판 확인과 숨 고르기',146,84,'스윙 회수 후 결과를 살피며 배트를 낮춥니다. 어깨 힘을 풀고 한 번 숨을 내쉰 뒤 다시 준비합니다.',
  [[0,'경계'],[19,'확인'],[48,'배트 내리기'],[73,'호흡'],[98,'고개 들기'],[124,'회수']]),
 clip('challenge','다음 상대와 대치',194,100,'오른쪽에 새로운 상대가 나타납니다. 시선을 따라 배트를 짧게 내밀고, 손을 당겨 다시 어깨에 올립니다.',
  [[0,'준비'],[21,'인기척'],[53,'몸 열기'],[89,'상대 지목'],[122,'응시'],[146,'그립 회수'],[174,'승부 준비']])
];
const posture=(torso,bat,face,footwork)=>({body:track(torso),bat:track(bat),face,feet:footwork&&track(footwork)});
const read=posture([
 [0,...ready],[13,1,37.6,9,1,3,0,1],[28,-2,37,11,-13,8,1,5],
 [43,-1,35.4,10,-15,10,2,2],[67,4.6,35.5,1,-12,5,-1,-3],
 [79,3,36.4,2,-8,3,-1,-1],[101,...ready]
],[
 [0,...grip],[16,9,-20,13,-19,45],[34,7,-17.4,15,-24,35],[50,7.5,-17.9,14,-21,31],
 [62,10,-20,13,-23,42],[71,11,-23.4,13,-22,62],[83,10,-22.4,13,-25,54],[101,...grip]
],[[0,'calm'],[12,'blink'],[16,'surprise'],[27,'focus'],[43,'lock'],[64,'grit'],[76,'lock'],[95,'calm']]);
const confirm=posture([
 [0,...ready],[17,-1,36,17,14,7,0,9],[33,-1.5,35.5,19,17,9,.4,12],
 [47,.5,37,14,15,5,.6,10],[66,3,38,10,16,2,.2,6],[81,3,37.2,9,13,3,-.8,10],
 [97,2,37.8,9,12,1,-.6,-2],[113,2,37,9,12,4,-.3,2],[145,...ready]
],[
 [0,...grip],[19,7,-19,15,-3,38],[32,3,-16,16,29,32],[44,-2,-13,15,99,16],
 [55,-16,-11,11,147,-12],[68,-19,-9,9,154,-35],[80,-20,-8,9,161,-49],
 [101,-19,-8,9,160,-44],[115,-16,-10,12,151,-30],[126,-6,-13,16,89,19],
 [136,7,-20,15,0,50],[145,...grip]
],[[0,'calm'],[14,'focus'],[35,'lock'],[49,'blink'],[52,'focus'],[70,'breath'],[85,'blink'],[93,'calm'],[100,'smirk'],[120,'focus'],[142,'calm']]);
const challenge=posture([
 [0,...ready],[19,2,37.5,10,6,3,-.2,3],[36,.5,37.9,15,19,2,.6,-6],
 [58,0,36.8,19,28,5,1,-3],[76,2,35.2,24,19,6,1,0],[86,-1,35,41,48,8,1,2],
 [93,-3.1,36,52,66,4,1,-2],[112,-2.3,36.6,49,62,3,1,-3],
 [134,-2,36,41,51,4,2,1],[154,1,35.8,18,22,7,.5,3],
 [174,3.5,36,2,-7,4,-1,-2],[193,...ready]
],[
 [0,...grip],[25,10,-21,13,-20,39],[44,7,-20,14,-4,43],[60,3,-15,16,33,26],
 [78,-6,-12,15,115,7],[87,-16,-16,12,154,1],[94,-22,-20,9,172,11],
 [106,-21,-19,10,173,7],[124,-20,-18.5,10,170,6],[134,-18,-17,11,166,3],
 [148,-11,-13,13,139,-12],[161,-3,-15,16,69,31],[171,9,-21.4,14,-5,61],
 [181,11,-22,13,-22,53],[193,...grip]
],[[0,'calm'],[19,'blink'],[22,'focus'],[37,'lock'],[51,'smirk'],[75,'focus'],[84,'grit'],[93,'lock'],[132,'focus'],[154,'blink'],[158,'lock'],[190,'calm']]);
const jam=posture([
 [0,...ready],[13,4,36,0,-7,5,-1,1],[22,1,34.7,12,-5,9,-1,5],
 [27,-2,34,46,21,7,.6,6],[30,-4,34.5,68,49,6,2,5],[31,-4.5,34.7,74,62,7,3,6],
 [33,-3.6,33.5,77,70,10,3,9],[36,0,32,66,54,12,1,11],[41,1,32.8,53,44,10,1,7],
 [52,-1.7,33,57,58,13,2,6],[62,.5,35,39,35,8,1,5],[76,...ready]
],[
 [0,...grip],[16,12,-22,13,-18,55],[23,9,-19,15,-8,43],
 [28,2,-16,17,22,21],[30,-7,-16,17,72,13],[31,-14,-17,13,132,7],
 [32,-14,-17,12,146,11],[35,-9,-15,14,123,42],[41,-9,-13,15,117,36],
 [52,-14,-16,12,142,24],[61,-11,-15,15,119,26],[69,3,-18,17,26,41],[76,...grip]
],[[0,'calm'],[13,'focus'],[25,'lock'],[31,'surprise'],[35,'grit'],[45,'drive'],[53,'lock'],[72,'calm']]);
const stagger=posture([
 [0,...ready],[14,1,36,12,2,5,0,1],[23,-1,35.7,22,19,7,1,2],
 [24,-1,35.4,21,24,13,1,-3],[27,2,31.7,16,32,24,2,11],
 [32,5,29.8,9,14,31,3,26],[40,7,31,3,3,24,1,19],[50,4,33,11,10,12,1,13],
 [58,3.4,34,14,14,8,1,8],[72,2,33,9,9,14,1,12],[86,1,36,5,1,6,.5,3],[95,...ready]
],[
 [0,...grip],[20,8,-20,14,-5,41],[24,6,-19,15,1,37],[30,0,-15,17,15,17],
 [37,-10,-11,14,23,-6],[44,-15,-10,13,52,-23],[50,-18,-12,12,121,-35],[57,-17,-14,12,146,-18],
 [66,-8,-14,15,149,18],[74,-5,-13,15,93,40],[84,6,-17,14,14,37],[95,...grip]
],[[0,'calm'],[12,'lock'],[23,'surprise'],[28,'breath'],[36,'grit'],[49,'lock'],[64,'breath'],[78,'focus'],[91,'calm']]);

// All three returns start from the previous finish. Keeping a continuous
// unwrapped azimuth avoids a hidden teleport between right and left sweeps.
const hurtBody=[-1,33,25,29,14,1,9],hurtGrip=[-25,-6,6,163,-28];
const rally=posture([
 [0,...ready],[19,2,37,5,1,5,-1,2],[30,4,36,0,-7,6,-1,2],[42,0,34,13,-8,8,1,3],
 [47,-2,34,54,22,5,2,4],[50,-4,35,80,47,1,3,6],[52,-5,35.5,98,82,-2,3,7],
 [54,-5,36.2,112,115,-3,3,6],[59,-4,37.1,118,147,-5,1,0],[66,-4,37,111,141,-4,0,-3],
 [67,-4,37,109,138,-3,0,-2],[69,-3,34,104,130,9,1,3],[73,1,30,80,111,22,2,22],
 [78,3,29.8,62,69,28,2,21],[85,2,31,37,25,19,1,13],[90,-1,31,56,32,13,2,8],
 [93,-4,32,78,68,11,2.7,7],[95,-5,32,87,84,10,2.5,6],[99,-4,33,93,107,8,2,5],
 [109,-3,35,102,126,4,0,1],[116,-4,35,108,134,6,-1,4],[121,-2,34,69,111,10,-1,5],
 [124,0,33,46,81,9,-2,3],[125,2,33.5,39,61,7,-2,4],[128,4,34,13,15,2,-1,1],
 [136,4,35.5,2,-9,4,-1,2],[145,3,34,1,-12,7,-1,4],[151,1,33,24,-3,9,0,5],
 [156,-2,33,59,31,7,2,7],[160,-5,35,98,82,1,3,6],[163,-5,36,111,119,-4,3,4],
 [170,-3,37,114,143,-5,1,-3],[179,-2,36,90,113,2,1,2],[193,-1,34,44,52,11,2,6],[203,...hurtBody]
],[
 [0,...grip],[29,12,-23,12,-30,53],[42,11,-22,13,-14,42],[47,4,-17,17,14,20],
 [50,-8,-15,17,65,2],[51,-14,-14,14,109,-8],[52,-19,-15,11,147,-6],
 [53,-21,-16,8,180,3],[55,-21,-18,0,233,21],[60,-20,-22,-9,299,67],
 [66,-17,-20,-12,351,12],[69,-17,-18,-11,348,10],[74,-19,-13,1,288,-35],
 [78,-17,-12,5,240,-23],[81,-11,-14,9,201,-6],[87,0,-14,15,89,-29],[90,-2,-14,16,52,-13],
 [92,-7,-13,16,103,-13],[93,-13,-13.5,13,142,0],[94,-15,-14,11,176,-1],
 [98,-15,-16,5,216,5],[110,-16,-17,-5,226,27],[117,-14,-18,-6,239,18],
 [121,-16,-17,-4,235,2],[123,-16,-16,2,232,-12],[124,-18,-15,6,223,-14],
 [125,-18,-14,10,180,-9],[126,-16,-14,14,133,0],[129,-8,-16,17,63,24],
 [137,7,-18,14,5,36],[146,11,-21,13,-13,43],[151,10,-19,14,-9,32],
 [156,0,-15,18,29,8],[159,-14,-13,15,110,-17],[160,-19,-14,11,154,-10],
 [161,-21,-15,8,183,2],[164,-21,-20,-3,245,35],[171,-19,-22,-10,325,69],
 [179,-20,-19,-4,270,59],[185,-16,-16,5,226,22],[190,-14,-12,11,198,5],[194,-17,-9,10,172,-11],[198,-22,-7,8,168,-22],[203,...hurtGrip]
],[[0,'calm'],[17,'focus'],[36,'lock'],[48,'grit'],[56,'surprise'],[64,'focus'],[67,'surprise'],[70,'breath'],[77,'grit'],
 [89,'drive'],[100,'lock'],[115,'grit'],[125,'drive'],[133,'focus'],[150,'grit'],[160,'drive'],[175,'lock'],[187,'breath'],[199,'grit']],
 [[0,...feet],[18,...feet],[31,15,-14,0,3,0,14,0],[42,15,-24,0,0,2,0,0],[56,15,-24,0,0,44,0,1],
  [70,15,-24,0,0,37,0,.9],[87,15,-24,0,0,12,0,.35],[108,15,-24,0,0,35,0,.9],
  [120,15,-24,0,0,29,0,.7],[132,15,-24,0,0,4,0,.05],[148,15,-24,0,0,0,0,0],
  [167,15,-24,0,0,42,0,1],[179,15,-24,0,0,27,0,.6],[187,15,-24,0,0,10,0,.3],
  [194,15.2,-21,0,2,4,9,.2],[203,...feet]]);
const winded=posture([
 [0,...hurtBody],[23,-2,34.5,24,27,12,1,7],[38,1,34.8,17,20,10,-1,3],
 [55,3,31,10,18,20,1,16],[68,4,29.8,7,11,25,2,25],[80,2,30.5,12,12,24,2,20],
 [97,0,33.5,16,26,15,1,11],[119,-2,34,27,32,11,1,3],[142,-1.6,33,26,29,15,.8,10],[151,...hurtBody]
],[
 [0,...hurtGrip],[28,-24,-8,8,156,-24],[44,-25,-6,7,163,-28],
 [62,-28,-4,6,169,-38],[72,-29,-3,6,174,-41],[90,-27,-4,7,165,-35],
 [109,-24,-6,8,159,-29],[124,-23,-7.5,8,155,-26],[148,-25,-6,6,163,-28],[151,...hurtGrip]
],[[0,'grit'],[17,'lock'],[34,'focus'],[49,'breath'],[72,'blink'],[77,'grit'],[96,'focus'],[119,'blink'],[122,'breath'],[143,'grit']]);
const collapse=posture([
 [0,...hurtBody],[14,1,32,16,17,17,2,12],[23,1,30,14,16,20,2,17],
 [31,0,27.5,10,14,25,2,20],[38,-1,23.6,14,12,28,2,23],
 [48,-1,18,24,19,29,1,28],[54,1,19.5,24,20,27,1,23],
 [61,5,14,18,13,21,1,20],[65,8,8,13,11,8,1,17],[69,9,9,12,10,0,0,14],
 [74,10,8.1,14,13,-14,-1,-1],[81,11,8,19,20,-47,-1,-31],[85,11.5,8.3,23,25,-73,-1,-57],
 [86,11.5,8.1,23,26,-80,0,-68],[89,11.5,8.7,22,26,-74,0,-65],
 [96,11.5,8.2,22,26,-78,0,-69],[105,11.5,8.2,22,26,-77,0,-68],
 [120,11.5,8.25,22,26,-77.3,0,-68],[134,11.5,8.2,22,26,-77,0,-68]
],[
 [0,...hurtGrip],[15,-26,-5,7,166,-34],[24,-28,-4,7,171,-38],
 [35,-29,-4,7,174,-33],[50,-29,-4,7,174,-33]
],[[0,'grit'],[15,'breath'],[31,'blink'],[35,'grit'],[46,'breath'],[58,'focus'],[65,'blink'],[70,'breath'],[83,'blink']],
 [[0,...feet],[24,...feet],[34,15.2,-19.5,0,0,14,0,.2],[50,15.2,-19.5,0,0,37,0,.8],
  [54,9,-19.5,.55,0,12,0,.25],[59,-4,-19.5,.55,0,5,0,.05],
  [64,-10,-19.5,0,0,1,0,.1],[87,-10,-19.5,0,0,0,0,.1],[134,-10,-19.5,0,0,0,0,.1]]);
// Independent free arm targets are hip-relative after the handle is lost.
const freed=track([
 [35,-8,-10,13,-26,-6,7],[44,-6,-9,15,-23,-7,9],[51,2,-6,16,-17,-9,8],[57,10,-3,12,-12,-8,7],
 [65,19,2,11,-14,-7,6],[73,21,2,12,-12,-10,6],[78,18,2,15,-6,-13,8],
 [82,11,3,18,0,-12,6],[86,1,3,19,4,-8,4],[90,-2,2,18,6,-7,5],
 [98,0,3,17,5,-7,4],[109,1,3,16,4,-6,3],[134,1,3,16,4,-6,3]
]);
const takes={read,confirm,challenge,jam,stagger,rally,winded,collapse};
const windup=track([[0,-64],[18,-46],[34,-24],[46,-15],[52,-10],[56,-6.3],[59,-3.4],[60,-2.35],[61,-1.05],[62,0],[63,.42],[65,1.7],[69,5.3],[76,11],[92,24],[107,42],[120,58]]);
const miss=track([[0,-64],[21,-45],[39,-22],[49,-12],[55,-6],[58,-2.6],[59,-1.1],[60,0],[61,1.1],[63,3.4],[70,12],[78,18],[84,21],[98,33],[112,50],[118,58]]);
const settleAngle=track([[0,18],[3,14],[9,0],[11,-1],[15,2.2],[20,.7],[24,1.5],[27,1.2]]);
function release(f,grasp){
 // Two independent pivots. At F51 the wide end contacts the ground first.
 // Its contact point then anchors the handle until the second (knob) tap.
 const age=f-35,post=age-16,start=batPoint(grasp,0),cap=41.264;
 const tip=batPoint(grasp,37.7),pitch=Math.atan2(tip[1]-start[1],tip[0]-start[0]);
 const a=post<0?pitch+(18*rad-pitch)*age/16:settleAngle(post)[0]*rad;
 const z=grasp.ohtani.axis[2]*(1-ramp(age,0,13)),q=Math.sqrt(1-z*z);
 const axis=[Math.cos(a)*q,Math.sin(a)*q,z];
 const atFloor=GROUND-2.85-cap*Math.sin(18*rad);
 const hubY=start[1]+(atFloor-start[1])*(.36*age/16+.64*(age/16)**2);
 const spring=post>0?Math.max(0,Math.sin(post*pi/11))*Math.max(0,1-post/12)*3.6:0;
 const floor=Math.min(GROUND-2.85-cap*axis[1],GROUND-2.2+9.4*axis[1]);
 const hub=[start[0]+(post<0?age*.58:9.28+5.2*(1-Math.exp(-post*.093))),
   post<0?Math.min(hubY,floor):floor-spring];
 const point=d=>[hub[0]+axis[0]*d,hub[1]+axis[1]*d];
 return {hub,axis,loose:true,knob:point(-9.4),tip:point(cap),barrel:point(37.12)};
}
function step(base,s,f,face){
 const advancing=s.id==='advance',sign=advancing?-1:1,last=s.count-1;
 const early=ramp(f,4,advancing?18:19),late=ramp(f,19,advancing?33:36);
 const front=advancing?early:late,rear=advancing?late:early;
 const load=pulse(f,0,7,20),stop=pulse(f,18,32,last);
 const move=16*sign*ramp(f,2,39);
 const body=[ready[0]+move-sign*2.4*load+sign*1.35*stop,ready[1]-2.1*load-1.9*stop,
  ready[2]+9*load+14*stop,ready[3]-8*load+10*stop,ready[4]-sign*6*(load+stop),ready[5]+load,ready[6]+3*stop];
 const reach=pulse(f,5,21,last),swing=pulse(f,13,30,last);
 return sample(base,-64,{face:face??(f<6?'calm':f<30?'lock':f<last-3?'focus':'calm'),
   take:{body,feet:[15.2+16*sign*rear,-19.5+16*sign*front,3.9*Math.sin(pi*rear),4*Math.sin(pi*front),
    9*Math.sin(pi*rear),11*Math.sin(pi*front),0],
    bat:[9.5+sign*2.2*reach,-21+2*swing,13+reach,-20-7*reach,49-18*swing+sign*5*reach]}});
}
export function episodePose(base,s,f,face=null){
 const id=s.id;f=clamp(f,0,s.count-1);
 if(id==='advance'||id==='retreat')return step(base,s,f,face);
 if(id==='intercept'||id==='whiff'){
   const off=id==='whiff',phase=(off?miss:windup)(f)[0];
   const drag=off?pulse(f,60,76,108):0;
   const p=sample(base,phase,{face,reply:off?'evade':'yield',heightBias:off?14:2,
     take:{overrun:drag,wrap:true,behind:s.paired?phase>4.3&&phase<9.6:undefined}});
   return p;
 }
 const a=takes[id],body=a.body(f),bat=a.bat(f),plant=a.feet?a.feet(f):feet.slice();
 const take={body,bat,feet:plant};
 // Rotate the nearer upper arm around the chest before crossing onto the back plane.
 const cross=ramp(body[3],20,125);
 const turn=trackForearm(cross);
 take.arms=turn;
 if(s.paired&&id==='confirm')bat[4]+=24*pulse(f,31,44,54)+22*pulse(f,117,125,134);
 if(id==='rally'){
   if(s.paired){
     bat[4]-=15*pulse(f,89,92,93);
     bat[4]+=16*pulse(f,125,127,131);
     bat[4]-=17*pulse(f,155,158,160);
   }
   take.behind=(f>57.5&&f<70)||(f>165&&f<183);
   // When the hands disappear behind the shoulder, keep the steel tip
   // outside the helmet. Change the swing plane, never the shaft length.
   const hinge=pulse(f,59,61.7,65.2);
   bat[0]-=2*hinge;bat[1]-=2.1*hinge;bat[4]+=25*hinge;
   bat[4]-=9*pulse(f,62,65,69);
 }
 if(id==='jam'){
   const pivot=pulse(f,20,34,70);
   // The two-shot blocks the handle below the opponent's raised hand.
   if(s.paired){
     const deflect=ramp(f,28,31)*(1-ramp(f,49,64));
     bat[4]-=32*deflect;bat[1]+=4*deflect;
   }
   plant[4]=24*pivot;plant[6]=.7*pivot;
 }
 // The upper hand peels off AFTER the return and protects the struck
 // ribs. One wrist supports the knob in all three adjoining takes.
 if(id==='winded'||id==='collapse'||id==='rally'&&f>189){
   const k=id==='rally'?ramp(f,189,200):1;
   const down=id==='collapse'?ramp(f,0,35):0;
   take.offHand=k;
   take.brace=[-6.1-.16*body[4],-12.7+down*1.8,11.8];
   if(id==='rally'){
     // Peel the top glove up and towards the viewer before it crosses
     // the other wrist. The supporting wrist keeps its path downwards.
     const clear=pulse(f,189,194,200);
     take.lift=clear;
     bat[1]+=2.5*clear;
   }
   take.arms[1]=turn[1].map((v,i)=>v+k*([.47,1,-.62][i]-v));
 }
 if(id==='collapse'){
   const turnBack=ramp(f,68,87);
   body[3]+=turnBack*44;
   take.roll=body[4]*turnBack;
   const roll=ramp(f,29,63);
   const land=ramp(f,79,86);
   body[1]+=1.25*land;
   body[4]-=3*land-3.1*pulse(f,81,86,89)-.7*pulse(f,91,96,103);
   take.neck=body[4]*ramp(f,63,84)-11*land;
   take.knees=[[-.28-.32*roll,.04-1.1*roll,1-.56*roll],[-.8,.08-1.13*roll,1-.68*roll]];
   if(f>35){
     const h=freed(f);
     take.free=[h.slice(0,3),h.slice(3)];take.release=ramp(f,35,43);
     const plantArm=ramp(f,45,78),settle=ramp(f,77,86);
     const swing=ramp(f,35,47);
     take.arms=[[.86,.8-1.37*plantArm+1.07*settle,1.85],[.47-1.22*swing,.97-.17*swing-1.7*plantArm,-.52]];
   }
 }
 const p=sample(base,-64,{take,face:face??pick(f,a.face)});
 if(id==='collapse'&&f>35){
   p.shinOverShorts=f>=49;
   p.ohtani.loose=release(f,episodePose(base,s,35));p.matContact=ramp(f,62,86);
 }
 return p;
}
const trackForearm=u=>[[1.12-1.17*u,.78+.18*u,.15+.88*u],[-.67-.1*u,.84,-.04-.58*u]];
export function cuePoint(p,event){
 if(!event)return null;
 if(swing(event))return batPoint(p,event.barrel);
 if(event.kind==='hurt')return [p.hip[0]+8,p.hip[1]-9];
 if(event.kind==='ground')return [p.hip[0]-18,GROUND-1];
 if(event.kind==='seat')return [p.hip[0],GROUND-1];
 if(event.kind==='release')return batPoint(p,0);
 if(event.kind==='metal')return p.ohtani.loose.tip;
 return p.soles[1](5,2.4);
}
export function episodeEffect(s,f,at){
 const e=s.events.find(v=>swing(v)&&f>=v.frame-9&&f<=v.frame+12);
 if(!e)return null;
 const t=f-e.frame,blocked=e.kind==='jam',miss=e.kind==='miss';
 // Cut off old ribbons as soon as the handle rebounds or the next windup starts.
 if(blocked&&t>=2)return null;
 const pose=at(e.frame);
 const previous=s.events.filter(v=>swing(v)&&v.frame<e.frame).at(-1);
 const history=f-Math.max(e.frame-(blocked?4:10),previous?previous.frame+10:0);
 return {t,phase:t,at:u=>at(e.frame+u),style:blocked||e.barrel<20?'short':'barrel',history,
   strength:e.barrel<20?.62:1,skipChalk:blocked||s.id==='rally'&&f>65,
   aim:cuePoint(pose,e),reply:miss?'evade':blocked?'guard':'yield'};
}
export function prop(c,p){
 if(p.ohtani.loose)metal(c,p.ohtani.loose);
}
export function episodePaint(c,s,f,at){
 for(const e of s.events){
   const t=f-e.frame;
   if(t<0||t>=25||swing(e)||e.kind==='step'||e.kind==='release')continue;
   const [x,y]=cuePoint(at(e.frame),e);
   c.save();
   if(e.kind==='hurt'){
     // Short, muted red pinpricks only on the received contact.
     for(let i=0;i<7;i++){
       const u=t/(8+i*1.2);if(u>=1)continue;
       c.globalAlpha=.82*(1-u);
       c.fillStyle=i%3?'#b93148':'#fa6550';
       c.fillRect(x+(2+i*2.2)*u,y-(i%4+2)*4*u+10*u*u,.75+i%3*.32,.8);
     }
   }else{
     const amount=e.kind==='ground'?1:e.kind==='seat'?.55:.28;
     for(let j=0;j<22;j++){
       const u=t/(10+j%8*2);if(u>=1)continue;
       const dir=j%2?-1:1,q=(j*17%23)/23,dx=dir*(2+amount*(12+q*29)*(1-(1-u)**2));
       const dy=-(3+10*amount*q)*Math.sin(u*pi);
       c.globalAlpha=(1-u)*.7;
       if(j<8)glow(c,x+dx,y+dy*.55,4+u*7,2+u*4,'#a8c6de',amount*.63);
       c.fillStyle=j%3?'#bfd5ec':'#f7dfbf';c.fillRect(x+dx,y+dy,1.5-u,.8);
     }
   }
   c.restore();
 }
}
