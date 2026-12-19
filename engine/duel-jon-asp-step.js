// Jon Jones × Tom Aspinall. Independent studies, not simulated fight results.
// [frame, red hip, blue hip, action, caption]. Suffixes b and x are block and slip.
// Actor order never changes. Mirroring the stage does not exchange the actors.
import {ringMotion} from './duel-jon-nga-cuts.js?v=20261219_224021_gemini';
const {build,raw,support,follow,leg,fist,stance,mixPose,win,ramp,wave,mix,wrap}=ringMotion;
const types={j:'straight',r:'straight',h:'hook',u:'upper',b:'body',l:'calf',k:'front',e:'elbow',d:'slam',p:'pound',n:'knee'};
const step=[[0,86,209],[13,106,188],[23,121,182,'0j2b','긴 앞손에 닿은 장갑'],[26,121,182],[37,113,208],[46,109,215],[56,112,196]];
const studies=[
['닿을 듯 말 듯','거리 탐색 · 발부터 묻고, 어깨만 움직여 반응을 살핀다. 첫 잽과 두 번째 잽 사이에 누가 먼저 반응하는지 본다.',[
 [0,73,215],[16,89,204],[35,107,198],[49,100,215],[63,122,207],[81,119,226],[94,140,209],[99,147,207,'0j2b','장갑에 가볍게'],[102,147,207],
 [122,137,239],[146,157,237],[157,148,211,'1j2x','어깨가 먼저 움직인다'],[160,147,210],[173,117,218],[195,101,224],
 [215,99,200],[232,76,179],[247,94,158,'0j2','한 뼘 들어간 잽'],[250,94,158],[264,122,184,'0j2b','두 번째는 받아낸다'],
 [267,122,184],[285,105,216],[307,85,208],[330,109,193],[351,103,166,'1j2','돌아오는 잽'],[354,103,166],[372,91,192],[389,115,206],[413,128,233]],
 {feints:[[32,0],[60,1],[140,0],[208,1],[225,0],[320,1]],probe:[[19,0],[69,1],[127,0],[184,1],[297,0],[385,1]],shoe:[45,76,215,310]}],
['반걸음 뒤 원투','같은 출발 ① · 앞발이 떨어지자 어깨가 따라오고 두 손이 연이어 닿는다. 상대의 반격까지 기다리지 않고 먼저 빠진다.',[
 ...step,[64,111,176],[70,110,169,'1j2','파고드는 앞손'],[72,110,169],[82,96,148,'1r4','뒷손이 따라온다'],[84,96,148],[96,60,145],[108,60,169],
 [128,94,156,'0j2x','이미 빠진 머리'],[132,95,164],[145,107,210],[166,135,208],[180,147,211,'0k3','앞발로 다시 멀리'],[184,147,211],
 [207,141,246],[234,167,231,'0j2b','간격을 재는 글러브'],[239,167,231],[256,144,218],[265,143,197,'1b3','두 번째는 몸 쪽'],[269,143,197],
 [281,122,172,'1h3b','대각선 가드'],[284,122,172],[304,113,202],[324,99,222],[346,117,214]],
 {flash:[82],feints:[[44,1],[209,0]],burst:[61,254],shoe:[51,98,248]}],
['멈춘 발, 두 번째 박자','같은 출발 ② · 첫발은 멈춘다. 뻗은 손이 돌아올 때 끊었던 동작을 한 번 더 잇는다.',[
 ...step,[64,114,188],[78,122,202],[88,142,204,'0j2x','빈 곳에 떨어진 잽'],[90,142,202],[100,141,191],[107,132,181,'1u4','다시 들어오는 어깨'],[110,132,181],
 [127,98,154,'1r3b','긴 팔에 닿는다'],[131,98,154],[151,69,180],[176,96,163,'0l3','전진을 끊는 발'],[179,96,163],[202,110,198],
 [226,137,195,'0j2','먼저 찍고'],[230,137,195],[256,157,226],[269,177,239,'0j2b','가드에 멈춘다'],[273,177,239],[292,154,249],
 [320,146,233],[338,147,215],[349,144,199,'1r3','같은 동작에서 이번엔 바로'],[351,144,199],[369,113,183],[390,98,207]],
 {flash:[107],feints:[[44,1],[306,1]],halt:[67,313],burst:[96,338],shoe:[51,68,92,316]}],
['손 아래로 사라지다','같은 출발 ③ · 주먹을 기다린 순간 시선 아래로 사라진다. 바닥에 닿은 뒤 한쪽 팔을 짚고 다시 선다.',[
 ...step,[66,113,180],[80,114,163],[100,97,144],[112,85,99,'1d4','태클의 끝에서 매트 충돌'],[141,83,98],
 [161,85,102,'1p3b','겨우 올린 가드'],[179,87,106],[205,90,115],[236,96,139],[265,107,170],[283,103,164,'0j2b','다시 선 뒤 첫 확인'],[286,103,164],
 [311,76,170],[333,102,170,'0k3','거리를 길게 돌려놓는다'],[336,102,170],[356,109,214],[376,132,197,'1j2','발끝에 맞춘 잽'],[379,132,197],[408,115,213]],
 {flash:[112],feints:[[44,1]],falls:[[1,58,112,187,262,81,2,[184,115,16,9,10,-1]]],shoe:[51,70,232]}],
['같은 무릎, 다른 높이','먼 거리의 앞발 · 첫 번째에는 낮게, 다음에는 무릎만 든다. 마지막에는 몸통까지 뻗는다.',[
 [0,74,205],[25,107,182],[37,115,181,'0l3','발목 높이'],[40,115,181],[63,122,219],[83,142,215],[101,137,210],[125,125,224],
 [145,137,204],[159,123,177,'1r3b','장갑에 걸리는 오른손'],[163,123,177],[179,101,165,'0j2','다시 거리를 둔다'],[182,101,165],
 [208,89,192],[232,122,187,'0k4','이번엔 몸통'],[235,122,187],[249,130,231],[269,157,251],[290,177,235,'0j2b','뻗은 손에 막힌다'],[293,177,235],
 [317,155,235],[335,144,217],[357,150,204,'1b3','비운 몸통을 노린다'],[360,150,204],[376,127,177,'1h3','두 번째 손'],[380,127,177],
 [397,91,182],[416,114,181,'0l2','발을 멈추게 한다'],[419,114,181],[443,93,211]],
 {flash:[232],feints:[[12,0],[134,1],[268,1]],lift:[96,328],burst:[346],shoe:[111,342]}],
['철망에서 한숨 돌리기','클린치 회복 · 등에 닿은 철망이 한 번 울린다. 어깨에 기대 숨을 돌리고, 팔의 안팎을 바꾼 뒤 떨어진다.',[
 [0,129,253],[25,145,207,'0j2b','왼손이 막힌다'],[28,145,207],[49,123,194],[60,106,160,'1r3','연속 진입'],[63,106,160],[77,85,138,'1b3b','몸을 붙인다'],[81,85,138],
 [101,52,106],[122,39,86],[163,42,86],[213,45,93],[252,51,99],[290,74,121],[321,88,149],[346,101,159,'0e3','떨어지는 순간 짧은 팔'],[350,101,159],
 [371,97,208],[397,118,210],[417,136,197,'0j2','중앙으로 돌아가는 잽'],[421,136,197],[448,151,239],[473,147,225],[494,137,245]],
 {ties:[[88,320,0,'wall']],feints:[[395,1],[467,0]],burst:[49],extra:[[99,'drive'],[120,'mesh-latch'],[146,'mesh-release'],[181,'body-roll'],[254,'palm'],[308,'shoe']]}],
['긴 팔이 접히는 순간','손싸움과 역전 · 장갑을 쳐낸 뒤 겨드랑이 쪽에서 두 팔이 교차한다. 발이 걸리면서 무게가 반대편으로 넘어간다.',[
 [0,70,205],[23,95,194],[44,123,185,'0j2b','앞손으로 확인'],[47,123,185],[69,118,168,'1h3','짧게 돌아간 손'],[73,118,168],
 [93,107,161],[119,112,157],[161,126,172],[186,145,191],[201,156,199],[223,162,207],[250,213,225,'0d4','한쪽 발이 늦게 딸려온다'],
 [281,206,222],[298,208,223,'0p3','위에서 한 손'],[325,202,218],[354,193,229],[390,176,231],[416,146,210,'1j2b','일어나 공간을 찾는다'],[419,146,210],
 [438,146,234],[466,109,233]],
 {ties:[[83,198,1,'turn']],flash:[250],falls:[[0,195,250,324,395,224,1,[153,196,23,4,10,1,'trip']]],extra:[[117,'palm'],[157,'body-roll'],[187,'shoe']]}],
['바닥에서 되찾은 공간','포지션 회복 · 한쪽 다리가 눌린다. 옆으로 돌아 무릎을 다시 끼우고, 상대를 밀어낸 뒤 손을 짚어 일어난다.',[
 [0,155,269],[20,145,217],[36,137,197,'1j2b','잽을 받았다'],[39,137,197],[65,155,207,'0h3x','숙여 들어온다'],[68,155,207],
 [93,146,210],[121,133,190],[139,126,151,'1d4','버티던 축이 돌아간다'],[172,121,139],[188,122,138,'1p3b','충격을 막는 팔'],[208,122,143],
 [260,116,141],[311,104,152],[363,98,153],[405,94,162],[442,96,169],[464,95,191],[482,120,181,'0j2','자기 거리로 돌아온다'],[486,120,181],
 [517,143,209,'0k3b','들어올 때 길게'],[520,143,209],[550,127,239],[570,116,220]],
 {flash:[139],falls:[[1,77,139,314,436,122,1,[211,151,19,6,11,1]]],scramble:[201,434],extra:[[224,'body-roll'],[268,'shoe'],[312,'body-roll'],[365,'palm'],[406,'shoe']]}],
['흔들린 뒤의 선택','피격 회복 · 잠깐 앉았다가 손으로 바닥을 짚는다. 다시 달려드는 상대에게 몸을 붙여 속도를 낮추고 균형을 되찾는다.',[
 [0,132,235],[17,150,210,'0j2b','첫 앞손이 막힌다'],[20,150,210],[43,126,197],[58,118,171,'1r3','두 발로 따라간다'],[62,118,171],
 [74,104,154,'1h4','상체가 먼저 젖혀진다'],[77,104,154],[99,68,148],[135,72,140],[160,80,145],[188,88,142],[218,105,150],[247,101,144],[292,95,145],[322,109,158],[350,123,180],
 [378,109,195],[396,122,185,'0j2','회복 후엔 짧게 확인'],[399,122,185],[421,135,234],[450,159,226,'0k3','다시 긴 거리'],[453,159,226],[470,167,245],[501,139,231],[521,130,246]],
 {flash:[74],burst:[47],downs:[[74,132,197,0]],ties:[[195,353,0,'rest']],probe:[[370,0],[482,1]],extra:[[204,'drive'],[244,'body-roll'],[323,'palm']]}],
['들어오다 방향을 바꾸다','레슬링 공방 · 첫 시도에서는 다리를 빼며 버틴다. 매트까지 가지 못하자 상대의 옆으로 돌아서 다시 맞선다.',[
 [0,92,203],[15,107,182],[29,120,183,'0j2b','시선을 올린다'],[32,120,183],[58,112,202],[80,101,166],[103,84,143],[121,72,127],[146,66,125],[176,70,122],[193,73,128],[216,73,138],
 [230,97,138,'0h3x','낮아진 상대 위로 지나간다'],[235,122,120],[242,175,97],[255,199,121],[275,181,129,'1u4','돌아선 쪽에서 먼저'],[279,181,129],
 [306,231,146],[335,210,151,'0j2b','더 멀리 두는 손'],[338,210,151],[355,205,144],[376,198,162,'1r3x','어깨 밖으로 피한다'],[382,164,169],[389,117,191],
 [400,104,191],[418,126,180,'0h3','회전 끝에서 맞는 손'],[421,126,180],[439,108,214]],
 {stuffed:[71,207],pass:[[235,1],[382,0]],turns:[[244,389],[241,391]],flash:[275],extra:[[100,'drive'],[122,'body-roll'],[179,'shoe']]}],
['마지막 공방','마지막 종 · 탐색하던 손이 빨라지고 두 차례 자리가 바뀐다. 종이 울린 뒤에는 시선을 유지한 채 각자의 코너로 물러난다.',[
 [0,80,232],[22,107,203],[42,134,199,'0k3b','첫 앞발을 팔로 받는다'],[46,134,199],[63,136,232],[89,160,225,'1l3','이번에는 먼저 발을 내민다'],[93,160,225],
 [121,154,244],[144,143,203,'1j2','간격을 지운다'],[146,143,203],[158,122,175,'1r3b','옆으로 돌린 장갑'],[161,122,175],[179,87,156],
 [193,89,131,'1h3x','첫 번째 교차'],[199,123,119],[206,170,92],[221,179,108],[239,163,116,'0e4','옆으로 돌며 팔을 접는다'],[242,167,114],
 [258,175,71],[276,137,89,'0b3b','몸쪽으로 밀고 붙는다'],[280,143,85],[293,145,93],[308,149,102],[326,173,124,'1u3','밀려 나오던 어깨가 솟는다'],[329,173,124],
 [344,205,159,'0n3','물러나다 무릎을 올린다'],[347,213,159],[361,243,168],[383,231,191,'0j2x','두 번째 교차'],[389,198,202],[397,147,241],
 [413,163,232],[428,162,212,'1u4','숙인 어깨가 먼저 솟는다'],[432,162,212],[448,128,195],[471,139,188,'1h3b','다음 훅을 받는다'],[475,139,188],
 [491,128,199],[503,145,210],[516,166,214,'0e3','무릎을 내려놓고 팔을 접는다'],[519,166,214],[542,112,232],[564,86,251],[585,61,265]],
 {pass:[[199,0],[389,1]],turns:[[205,398],[208,395]],burst:[132,315,416],surgeTie:[284,317],lift:[493],flash:[239,428],feints:[[16,1],[109,0],[299,1]],bell:530,extra:[[530,'desk-bell']]}]
];

// Breathing and hand fighting keep a clinch alive while the feet stay planted.
function tie(R,h,s,f,[a,b,side,kind]){
 const t=(f-a)/(b-a),w=win(f,a,a+15,b-17,b),wall=kind==='wall',rest=kind==='rest';
 const [A,B]=s.poses,breath=Math.sin(2*Math.PI*t*(rest?2.6:3.28));
 const inside=win(t,.13,.27,.45,.58),change=win(t,.4,.58,.70,.84);
 const release=ramp(t,.72,.97),stall=win(t,.03,.20,.52,.80),bump=wave(t,.07,.22);
 const x=(A.hip[0]+B.hip[0])*.5-5*bump+4*change;
 const gap=23.8-.4*stall+4*release,level=stall*(rest?13:5)+1.7*breath;
 const p=stance(R,h[0],x-gap,105+level-3*change,3+7*stall+6*change+breath*2,8-16*inside,.31*inside-.26*change);
 const q=stance(R,h[1],x+gap,106+2*bump+1.2*breath+4*change,5+7*inside-6*change,-5+9*inside,.35*change-.24*inside);
 const restHold=rest?win(t,.03,.18,.46,.74):0;
 const touch=win(t,.10,.16,.25,.42);
 for(let j=0;j<2;j++){
  const d=j?-1:1;
  leg(R,h[0],p,j,[p.hip[0]+d*(j?15+3*bump:13+5*inside),140.4-(wall&&j?5*wave(t,.43,.52):0)-5*wave(t,j?.27:.38,j?.37:.48)-6*wave(t,j?.55:.67,j?.67:.8)],j?12:3);
  leg(R,h[1],q,j,[q.hip[0]-d*(j?20+5*bump:13),140.4-(wall&&!j?5*wave(t,.18,.27):0)-5*wave(t,j?.56:.69,j?.65:.78)-6*wave(t,j?.29:.43,j?.43:.54)],j?10:6);
  const hold=[q.shoulders[j][0]+(j?1:-6),q.shoulders[j][1]+(j?1:14)-inside*7];
  const peel=[q.shoulders[j][0]-8,q.shoulders[j][1]+(j?7:0)+6*change];
  fist(R,h[0],p,j,R.mix(R.mix(hold,peel,change),[p.head[0]+(j?26:11),p.head[1]+11],release));
  if(rest)fist(R,h[0],p,j,j?[q.shoulders[1][0]+2,q.shoulders[1][1]-7]:[q.hip[0]-4,q.hip[1]-3],restHold);
  const post=[p.shoulders[j][0]+(j?0:8),p.shoulders[j][1]+(j?9:1)+inside*9-6*bump];
  const wrist=[p.fists[1-j][0]+4,p.fists[1-j][1]+(j?3:6)];
  fist(R,h[1],q,j,R.mix(R.mix(post,wrist,change),[q.head[0]-(j?18:9),q.head[1]+11],release));
 }
 if(rest&&t<.47){p.angle+=13*restHold;p.expression='hurt';p.hurt=stall*.36;}
 if(change>.5)p.expression='fierce';
 if(bump>.4)q.expression='fierce';
 s.poses=[mixPose(R,h[0],A,p,w),mixPose(R,h[1],B,q,w)];
 if(w>.14)s.layers=wrap(change>.61?1-side:side);
 if(wall)s.rail=touch;
}
// The bottom fighter turns onto a hip, gets a knee back inside, frames,
// scoots away and posts a hand before either foot takes the full load.
function guardReturn(R,h,s,f,[a,b]){
 const t=f-a,w=win(f,a,a+21,b-25,b);
 const bridge=wave(t,8,42),hip=ramp(t,27,74),recover=ramp(t,55,103);
 const push=ramp(t,108,153),rise=ramp(t,143,197),feet=ramp(t,185,224);
 const brace=win(t,103,140,179,203),lift=wave(t,143,178);
 const x=122-15*hip-13*push+4*rise+6*feet;
 const p=stance(R,h[0],x,130-4.5*bridge+4*hip-2.5*push-13*rise-15*feet,
   -74+28*hip+10*recover+22*push+26*rise-12*feet,-60+32*hip+25*rise,.29*hip-.25*rise);
 p.angle-=12*(1-hip);p.matContact=1-rise;
 const y=137-5*bridge+16*hip+18*push+5*feet;
 const q=stance(R,h[1],y,116+2*bridge+3*hip-11*push-3*feet,24+14*bridge-17*recover-14*push+8*feet,9,-.33*hip+.30*push);
 for(let j=0;j<2;j++){
  const knee=j?recover:hip;
  const tuck=win(t,j?60:26,j?88:51,j?132:116,j?161:148);
  const point=[x+(j?17:33)+knee*(j?10:6)-rise*(j?30:5),140.2-(j?11:22)*tuck-6*wave(t,j?162:178,j?185:206)];
  leg(R,h[0],p,j,point,j?14:-13*tuck);
  leg(R,h[1],q,j,[y+(j?26:11)-(j?7:27)*push,140.2-7*wave(t,j?108:137,j?137:169)],j?22-15*push:7);
  const hand=[q.shoulders[j][0]-6,q.shoulders[j][1]+(j?1:6)];
  const ready=[p.head[0]+(j?19:11),p.head[1]+(j?9:13)];
  const frame=R.mix(hand,ready,ramp(t,125,167));
  fist(R,h[0],p,j,j?frame:R.mix(frame,[79,135.5],brace));
  const challenge=[p.shoulders[j][0]+(j?11:4),p.shoulders[j][1]+(j?2:13)];
  const shove=R.mix(challenge,[p.knees[1-j][0]+4,p.knees[1-j][1]-4],win(t,34,61,111,150));
  fist(R,h[1],q,j,R.mix(shove,[q.head[0]-(j?22:10),q.head[1]+11],push));
 }
 p.expression=bridge>.4?'hurt':'fierce';q.angle-=lift*8;
 s.poses=[mixPose(R,h[0],s.poses[0],p,w),mixPose(R,h[1],s.poses[1],q,w)];
 if(w>.12)s.layers=t<56?[[1,5],[0,5],[0,26],[1,10],[1,16],[0,32],[1,32]]:
   t<149?[[1,5],[0,5],[1,26],[0,26],[1,32],[0,32]]:wrap(0);
}
function deny(R,h,s,f,[a,b]){
 const t=f-a,w=win(f,a,a+18,b-17,b),drive=win(t,7,29,44,70),press=win(t,21,47,69,94),turn=win(t,62,88,104,126);
 const [A,B]=s.poses,x=A.hip[0]-11*press+5*turn;
 const p=stance(R,h[0],x,104+9*press+3*drive,6+26*press+6*turn,8,turn*.32);
 const q=stance(R,h[1],x+59+13*press-4*turn,106+15*drive+13*press+7*turn,7+26*drive+20*press+12*turn,-8,-turn*.4);
 for(let j=0;j<2;j++){
   leg(R,h[0],p,j,[x+(j?-17-14*press:14-21*press),140.4-8*wave(t,j?21:30,j?31:42)],j?19:6);
   leg(R,h[1],q,j,[q.hip[0]+(j?18:-19)+10*press,140.4-6*wave(t,j?82:99,j?99:113)],j?17:5);
   fist(R,h[0],p,j,[q.shoulders[j][0]-(j?9:1),q.shoulders[j][1]-4-4*turn]);
   fist(R,h[1],q,j,[x+(j?8:12),p.hip[1]+(j?0:10)-16*turn]);
 }
 s.poses=[mixPose(R,h[0],A,p,w),mixPose(R,h[1],B,q,w)];
 if(w>.14)s.layers=wrap(t<54?1:0);
}
function choreograph(r){
 r.body=(i,f,res,v)=>{
  if(i){
   // The blue fighter rises lightly into range instead of loading a heavy hook.
   v.lean+=1.5+1.9*Math.sin(.147*f);v.rise+=-1.4+1.45*Math.sin(.254*f);
   for(const z of r.burst||[]){const t=f-z;
    v.lean+=win(t,-8,-3,1,8)*10;v.rise+=win(t,-11,-6,-1,7)*5;
   }
  }else{
   v.lean-=1.4;v.rise-=.9;
  }
  for(const [z,j] of r.probe||[]){
   const t=f-z;v.lean+=win(t,-8,0,1,12)*(i===j?5:-4);v.yaw+=.11*wave(t,-8,10);
  }
  for(const z of r.halt||[]){
   const halt=win(f,z-11,z-2,z+2,z+14);v.lean+=halt*(i?-10:4);v.rise+=halt*(i?6:1);
  }
  return v;
 };
 r.perform=(R,h,s,f,res)=>{
  const [p,q]=s.poses;
  for(const [z,i] of r.probe||[]){
   const pose=s.poses[i],w=win(f,z-9,z,z+2,z+12);
   fist(R,h[i],pose,1,[pose.head[0]+pose.d*(i?33:39),pose.head[1]+7],w);
   if(w>.2)pose.grip=.55*w;
   const b=s.poses[1-i];
   fist(R,h[1-i],b,1,[b.head[0]+b.d*17,b.head[1]-2],w*.57);
  }
  for(const z of r.halt||[]){
   const w=win(f,z-12,z-2,z+3,z+14);
   if(w){leg(R,h[1],q,0,R.mix(q.soles[0](4,2.3),[q.hip[0]-20,140.4],w),2);
    fist(R,h[1],q,1,[q.head[0]-26,q.head[1]+13],w);}
  }
  for(const z of r.lift||[]){
    const w=win(f,z-13,z-2,z+4,z+18);
    if(w){leg(R,h[0],p,0,R.mix(p.soles[0](4,2.3),[p.hip[0]+18,115],w),23*w);
      const sole=p.soles[1](4,2.3);leg(R,h[0],p,1,[sole[0],140.4],6);
      fist(R,h[1],q,1,[q.head[0]-15,q.head[1]+21],w);}
  }
  for(const z of r.ties||[])if(f>z[0]&&f<z[1])tie(R,h,s,f,z);
  if(r.scramble&&f>r.scramble[0]&&f<r.scramble[1])guardReturn(R,h,s,f,r.scramble);
  if(r.stuffed&&f>237&&f<247){
   const toe=q.soles[0](4,2.3);
   leg(R,h[1],q,0,[toe[0],toe[1]-6*wave(f,237,247)],11);
  }
  if(r.stuffed&&f>r.stuffed[0]&&f<r.stuffed[1])deny(R,h,s,f,r.stuffed);
  if(r.surgeTie&&f>=284&&f<=317){
   const w=win(f,284,294,304,317);
   for(const [i,z] of s.poses.entries()){
    const other=s.poses[1-i];
    fist(R,h[i],z,1,[other.shoulders[0][0]-3*z.d,other.shoulders[0][1]+5],w);
    fist(R,h[i],z,0,[other.hip[0]-6*z.d,other.hip[1]-6],w);
   }
   if(w>.2)s.layers=wrap(1);
  }
  if(r.bell&&f>=r.bell)for(const [i,a] of s.poses.entries()){
   const w=ramp(f,r.bell,r.bell+36);
   for(let j=0;j<2;j++)fist(R,h[i],a,j,[a.hip[0]+a.d*(j?16:7),a.hip[1]-5+2*Math.sin(f*.2)],w);
  }
 };
}
const clips=studies.map(([title,description,keys,extra])=>{
 const track=keys.map(([t,x,y])=>[t,x,y]),count=track.at(-1)[0];
 const cues=keys.filter(k=>k[3]).map(([f,x,y,code,label])=>{
  const [who,tag,strength,reply]=code;
  return [f,+who,types[tag],+strength,tag==='j'||tag==='u'?1:0,label,reply==='b'?'block':reply==='x'?'slip':null];
 });
 const r={title,description,track,count,cues,...extra};
 choreograph(r);build(r,-1);return r;
});
export const STRIDE=clips.map((r,i)=>({
 id:'duel-jon-asp-step-'+String(i+1).padStart(2,'0'),ko:'C'+String(i+1).padStart(2,'0')+'  '+r.title,ownerId:'jon_jones',ownerKo:'존 존스 × 톰 아스피날',tier:6,
 description:r.description,count:r.count,
 beats:r.events.filter(b=>b.reply!=='slip'),
 poses:[[0,r.title],...r.events.map(b=>[b.frame,b.label]),...(r.ties||[]).map(([t])=>[t,'밀착과 호흡']),
  ...(r.scramble?[[233,'엉덩이 이동'],[274,'무릎을 사이에'],[321,'공간 회복'],[365,'손을 짚는다'],[414,'다시 선다']]:[]),
  ...(r.probe||[]).map(([t])=>[t,'짧게 재기']),...(r.feints||[]).map(([t])=>[t,'어깨 페이크'])].sort((a,b)=>a[0]-b[0]),
 foley:[...(r.extra||[]),...(r.shoe||[]).map(t=>[t,'shoe']),...(r.probe||[]).map(([t])=>[t,'probe']),
  ...r.events.filter(e=>e.reply==='slip').map(e=>[e.frame,'whoosh']),
  ...(r.falls||[]).flatMap(([i,go,hit,a,b,c,k,entry])=>[[hit-entry[2]-8,'whoosh'],[hit-entry[2],'drive'],[hit,'canvas']]),
  ...(r.downs||[]).map(([t])=>[t+20,'canvas'])].sort((a,b)=>a[0]-b[0])
}));
const cache=new Map();
export function playStride(data,looks,sk,F,res,R){
 const index=+sk.id.slice(-2)-1,r=clips[index],f=Math.max(0,Math.min(r.count-1,Math.round(F)));
 if((index===2||index===3)&&f<=56)return playStride(data,looks,{...sk,...STRIDE[1]},f,res,R);
 const key=[index,res,...looks.flatMap(x=>[x.face,x.height,x.weight,x.muscle,x.base]),!!sk.captionSafe].join(':');
 let bank=cache.get(key);
 if(!bank){
  const h=R.restPair(data,looks);
  bank=Array.from({length:r.count},(_,k)=>raw(r,h,sk,k,res,R));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){support(R,h[i],bank,i,j);follow(R,h[i],bank,i,j);}
  cache.set(key,bank);if(cache.size>4)cache.delete(cache.keys().next().value);
 }
 const s=bank[f];
 return {...s,poses:s.poses.map(p=>({...p}))};
}

