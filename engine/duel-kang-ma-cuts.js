// The edited clock is 60 Hz. Simulation timestamps are kept separately in qa/kang-ma-cuts.ko.md.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';

const clip=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const ramp=(t,a,b)=>{const x=clip(t,a,b);return x*x*(3-2*x)};
const win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const lerp=(a,b,t)=>a+(b-a)*t;
const make=([frame,actor,kind,power,hand,label,reply],cross=false)=>({
 frame,actor,kind,power,hand,label,reply,hold:reply?1:power===4?4:2,
 dir:(actor?-1:1)*(cross&&frame>101&&frame<321?-1:1),sound:reply==='block'?'block':kind
});
const counters=[
 [22,0,'frame',2,1,'마동석 · 먼저 어깨를 막는다','block'],
 [49,0,'frame',2,0,'두 번째 진입 · 뒷발을 뺀다','block'],
 [76,1,'hook',3,0,'카운터가 스친다','slip'],
 [94,0,'straight',2,1,'마동석 · 뻗은 팔 밑으로','slip'],
 [121,1,'upper',4,0,'마동석 · 돌아나오며 짧은 어퍼컷'],
 [147,1,'body',3,1,'옆구리로 한 단 낮게'],
 [174,1,'straight',4,0,'강호동이 붙는 순간의 오른손'],
 [210,1,'body',3,0,'상체를 흔들고 복부로'],
 [238,1,'body',3,1,'마동석 · 짧은 왼손 보디'],
 [264,0,'hook',4,0,'강호동 · 밀어붙이는 오버핸드'],
 [288,1,'hook',3,0,'마동석 · 물러서다 되돌려 친다'],
 [312,1,'hook',3,1,'강호동 · 빈틈으로 파고든다','slip'],
 [340,1,'body',3,1,'마동석 · 돌아서서 몸통에'],
 [370,1,'straight',4,0,'오른손이 꽂힌 직후 손을 거둔다'],
 [413,1,'straight',3,1,'왼손으로 진입을 끊는다'],
 [448,0,'frame',2,1,'마동석 · 다시 허리를 지킨다','block'],
 [490,1,'hook',4,1,'힘을 모아 마지막 왼손 카운터']
].map(c=>make(c,true));
const standing=[
 [28,1,'straight',4,0,'마동석 · 먼저 닿은 오른손'],
 [39,0,'hook',3,0,'강호동 · 버티며 오버핸드'],
 [72,1,'straight',3,0,'카운터 아래로 진입','slip']
].map(c=>make(c));
const matHits=[242,261,282,305,322,342,360,390,410,439].map((f,i)=>make([
 f,0,'pound',[3,2,3,3,2,3,2,3,2,4][i],[0,1,0,1,0,0,1,0,1,1][i],i===9?'상위 압박 종료':'마운트 · '+(i+1)+'번째 파운딩'
]));
const wrestling=[...standing,make([110,1,'knee',3,0,'마동석 · 첫 무릎']),
 make([152,1,'knee',3,0,'두 번째 무릎에도 풀리지 않는 두 팔']),
 make([210,0,'slam',4,0,'들배지기 · 바닥 접촉'])];
function cut(id,ko,count,description,cues,extra){
 return {id:'duel-kang-ma-cut-'+id,ko,ownerId:'kang_hodong',ownerKo:'강호동 × 마동석',tier:6,count,description,
  beats:cues.filter(b=>b.reply!=='slip'),
  poses:[...extra,...cues.map(b=>[b.frame,b.label])].sort((a,b)=>a[0]-b[0])};
}
const wrap=[[0,'첫 발을 누가 먼저 떼나'],[88,'강호동 · 허리를 감는다'],[175,'허리를 낮춰 무게를 싣는다'],[191,'두 발이 매트에서 떨어진다']];
export const KM_CUTS=[
 cut('pressure','① 잡히기 전 두 번의 반격',480,'1번 · 맞교환 뒤 허리 싸움. 두 번 버틴 마동석을 들어 매트로 이어간다.',[...wrestling,...matHits],[...wrap,[228,'상위 자세 확보'],[460,'추가타를 멈춘다']]),
 cut('counter','② 철망을 등지고 뒤집은 거리',576,'20번 · 진입을 세 번 끊고 두 차례 자리를 바꾼다. 오른손을 다친 뒤 마지막 한 걸음.',counters,
 [[0,'거리를 선점한다'],[101,'마동석이 길을 비운다'],[185,'오른쪽 철망'],[321,'밀리며 짧게 돈다'],[385,'오른손을 감싼다'],[514,'매트에 무너진다']]),
 cut('street','③ 같은 들배지기, 다른 바닥',288,'보너스 · 1번 시드를 주차장으로 옮겼을 때. 같은 높이에서 갈리는 결말.',wrestling,[...wrap,[224,'추가 공방 없이 정지']])
];

// Braking, loading and transfer are keyed to the floor. No ID swaps or camera flips.
const ring=[
 [0,66,205],[8,82,197],[15,105,193],[22,137,200],[24,137,200],[31,143,238],
 [38,148,250],[43,161,248],[49,182,242],[51,182,242],[58,164,258],[66,160,249],
 [72,155,221],[76,146,195],[80,126,198],[85,126,202],[89,143,209],[94,163,209],
 [97,178,206],[100,193,202],[103,215,191],[107,231,171],[111,232,158],[116,213,153],[121,208,155],[124,208,155],
 [131,190,112],[140,194,122],[147,192,135],[149,192,135],[158,232,154],[164,227,159],
 [174,214,161],[177,214,161],[185,276,187],[191,267,189],[201,258,173],[205,247,179],
 [210,234,184],[212,234,184],[220,257,198],[226,249,188],[232,240,173],
 [238,229,171],[240,229,171],[248,242,175],[255,219,154],[264,191,140],[267,191,140],
 [275,158,76],[280,145,68],[288,136,85],[290,136,85],[297,162,110],[304,132,91],[310,97,50],[312,89,49],[315,75,46],
 [318,61,47],[320,53,49],[323,44,64],[326,41,80],[332,45,95],[340,55,109],[342,55,109],
 [350,53,130],[357,50,115],[364,57,127],[370,76,129],[374,76,129],
 [382,35,121],[391,44,142],[399,63,165],[407,95,169],[413,112,172],[415,112,172],
 [424,93,194],[431,130,221],[440,172,249],[448,207,270],[450,207,270],[458,182,277],
 [464,163,260],[471,165,244],[479,177,255],[485,193,267],[490,196,252],[493,196,252],
 [502,150,232],[514,135,227],[529,135,235],[545,135,252],[563,135,248],[575,135,246]
];
function counterBody(i,f,response,p){
 const lunge=win(f,84,95,101,111),pivot=win(f,299,315,321,333);
 p.lean+=(i?-4:17)*lunge+(i?3:12)*pivot;
 p.rise+=(i?0:6)*lunge+(i?4:6)*pivot;
 p.yaw+=(i?-.52:.12)*lunge+(i?.43:-.24)*pivot;
 const drive=win(f,6,15,17,22)+win(f,33,41,43,48)+win(f,425,439,443,451);
 const stagger=win(f,177,183,187,199)+win(f,372,381,385,393);
 const weave=win(f,190,201,204,210)+win(f,223,230,233,238)+win(f,323,333,336,340);
 const retreat=win(f,374,384,397,410);
 if(!i){
  p.rise+=drive*8+5*stagger+win(f,467,480,485,490)*6;
  p.lean+=drive*21-18*stagger+win(f,462,477,484,490)*12;
  p.yaw+=drive*.28;
 }else{
  p.rise+=weave*7+retreat*3;
  p.lean+=weave*16-drive*10-13*retreat;
  p.head+=retreat*20;
  p.yaw+=weave*.44-retreat*.48;
 }
 return p;
}
function hand(R,h,p,j,goal,w,side=6){
 if(w<=0)return;
 const sh=p.shoulders[j];
 R.setFistExact(p,h,j,R.mix(p.fists[j],goal,w),[sh[0]-side*p.d,sh[1]+20],.025);
 R.syncAllWrists(p,h);
}
// Keep a missed punch on the original face line. Only the dodger changes level.
function missLine(R,home,poses,f,b){
 if(b.reply!=='slip')return;
 const t=f-b.frame,w=win(t,-5,-2,1,6);
 if(!w)return;
 const i=b.actor,p=poses[i],j=b.hand,pt=p.fists[j];
 const h=home[i],sh=p.shoulders[j];
 const goal=[pt[0]+p.d*1.5,Math.min(sh[1]-2,i?74:75)];
 hand(R,h,p,j,goal,w,3);
}
function reach(R,home,poses,f,res,b){
 missLine(R,home,poses,f,b);
 const [a,m]=poses;
 // Release the rear sole during the two turns, then put weight on it again.
 for(const [i,p,lo,hi] of [[0,a,105,114],[1,m,312,329]]){
  if(f<=lo||f>=hi)continue;
  const w=Math.sin(Math.PI*(f-lo)/(hi-lo)),ball=p.soles[1](4,2.3);
  R.placeLeg(p,home[i],1,[ball[0],ball[1]-w*(i?7:5)],w*13,false,22,true);
 }
 const catchStep=win(f,9,14,25,32)+win(f,36,41,52,59)+win(f,435,440,451,458);
 a.grip=Math.max(a.grip,catchStep*.94,win(f,88,92,98,104));
 if(catchStep){
  const low=b.frame===49?1:0;
  const brace=[m.hip[0]-16,m.hip[1]-18+low*9];
  hand(R,home[0],a,1-b.hand,[a.hip[0]+a.d*30,a.hip[1]-8],catchStep);
  const place=win(f-b.frame,-8,0,1,8);
  const sh=a.shoulders[b.hand];
  const seek=R.mix([sh[0]+23,sh[1]+4],brace,place);
  hand(R,home[0],a,b.hand,seek,catchStep);
  hand(R,home[1],m,0,[brace[0]+3,brace[1]-2],catchStep);
  hand(R,home[1],m,1,[a.shoulders[0][0]+10,a.shoulders[0][1]],catchStep*.5);
 }
 const catchArm=win(f,297,305,314,319);
 hand(R,home[1],m,1,[a.shoulders[1][0]-6,a.shoulders[1][1]+6],catchArm);
 if(catchArm>.28)m.grip=.66;
 const right=res==='yield'?win(f,373,381,489,523):0;
 const cradle=win(f,377,384,391,402);
 hand(R,home[1],m,0,[m.hip[0]-9,m.hip[1]-10-4*Math.sin(.18*f)],right);
 hand(R,home[1],m,1,[m.fists[0][0]-4,m.fists[0][1]-5],right*cradle);
 if(right>.25){m.grip=.54;m.expression=f<400?'hurt':'fierce'}
 const out=res==='yield'?ramp(f,512,544):0;
 for(let j=0;j<2;j++)hand(R,home[1],m,j,[m.hip[0]-(j?19:10)+2*Math.sin(f*.09+j),m.hip[1]+(j?-2:-7)],out);
}
// Ma draws the first entry past him. On the return the rail leaves no room for a long run.
const passBand=f=>win(f,87,96,106,117)-win(f,307,316,326,337);
const counter=createRushTrack(ring,counters,{cross:false,
 turns:[[110,327],[105,324]],passing:f=>Math.abs(passBand(f))>.22,pivotIndex:f=>f<200?0:1,
 lane:(i,f)=>(i?-1:1)*passBand(f)*4.6,
 layers:f=>passBand(f)>.01?[[1,5],[1,26],[1,32],[0,5],[0,26],[0,32]]:
  passBand(f)<-.01?[[0,5],[0,26],[0,32],[1,5],[1,26],[1,32]]:[[0,5],[1,5],[0,26],[1,26],[0,32],[1,32]],compact:true,delayed:true,tv:true,
 aim(pt,p,b){if(b.kind==='frame'){pt[0]=p.hip[0]-16;pt[1]=p.hip[1]-18+(b.frame===49?9:0);}},
 body:counterBody,after:reach,flash:[121,264,490]});
const opening=createRushTrack([[0,77,231],[9,94,213],[16,110,208],[22,125,197],[28,133,185],[30,133,185],
 [34,120,177],[39,132,183],[42,132,183],[50,146,229],[56,141,231],[63,135,210],[68,143,196],
 [72,147,196],[77,151,198],[88,155,198],[100,155,198]],standing,
 {compact:true,tv:true,delayed:true,flash:[],after:(R,h,p,f,res,b)=>missLine(R,h,p,f,b),body(i,f,res,p){
  if(!i){const coil=win(f,52,61,66,74);p.rise+=coil*6;p.lean+=coil*12;}
  return p;
 }});

// Keep the original forearm masks and foot anchors of the waist tie. A single
// wrestling plan feeds the lift and all ten hand changes, without pose resets.
const matClock=f=>f-137;
const liftKey=(kind,frame,power,hold)=>({kind,frame,power,hand:0,hold,actor:0});
const plan={id:'fault-line',base:'wrestling',tier:4,count:343,beats:[
 liftKey('shoot',25,2,3),liftKey('lift',46,3,3),liftKey('slam',73,4,5),
 ...matHits.map(b=>({...b,frame:matClock(b.frame)}))
]};
function gripTime(f){
 if(f<92)return lerp(20,31,ramp(f,74,92));
 if(f<173)return 31+1.3*Math.sin((f-92)*.076)-1.2*win(f,121,130,134,146);
 if(f<189)return lerp(31,46,ramp(f,173,189));
 if(f<202)return lerp(46,61,ramp(f,189,202));
 if(f<210)return 61+12*((f-202)/8)**1.35;
 return matClock(f);
}
function tie(R,home,pair,f){
 const [a,m]=pair;
 const right=f<132,t=f-(right?110:152);
 const wind=win(t,-16,-10,-4,0),lift=win(t,-5,0,2,12),snap=win(t,-3,0,2,9);
 const answer=win(t,0,4,6,14);
 const breathe=win(f,86,95,165,175);
 const step=win(f,115,129,135,145);
 const d=right?1:-1;
 const pressure=breathe*(1.6*Math.sin(.116*f)+2*step);
 // Raise the supporting torso, leave both feet on their own floor marks.
 const rock=(p,x,y)=>{
  const q=R.shiftPose(p,x,y);
  for(const k of ['ankles','feet','soles'])q[k]=p[k];
  for(let j=0;j<2;j++){
   q.knees[j]=[p.knees[j][0]+x*.44,p.knees[j][1]+y*.47];
  }
  return q;
 };
 const k=pair[0]=rock(a,pressure-answer*3,-breathe*2-4*answer+wind*1.8);
 const braced=rock(m,pressure+2*wind,-wind*2+1.5*snap);
 const torsion=wind*6-snap*9+step*4;
 const v=pair[1]=R.rigBody(braced,braced.hip,torsion,{pelvisDelta:0,headDelta:-torsion*.56,yaw:.22*snap});
 k.grip=.93;v.grip=.72;
 if(answer>.35)k.expression='hurt';
 if(snap>.2)v.expression='fierce';
 for(let j=0;j<2;j++){
  // Keep the wrap attached to the pelvis while the receiver shifts his weight.
  hand(R,home[0],k,j,[v.hip[0]+(j?7:3),v.hip[1]-(j?4:8)+d*step*2],breathe*.86);
  hand(R,home[1],v,j,[k.shoulders[j][0]+(j?2:-3),k.shoulders[j][1]-4+step*3],breathe*.88);
 }
 if(lift||wind){
  const root=v.roots[0],ang=lerp(2,right?78:89,lift)+snap*11-wind*23;
  const [thigh,shin]=R.legLens(home[1]);
  const knee=[root[0]-Math.sin(ang*R.rad)*thigh,root[1]+Math.cos(ang*R.rad)*thigh];
  const fold=lerp(-.45,right?.54:.32,lift)+snap*.27;
  const ankle=[knee[0]+shin*Math.sin(fold),knee[1]+shin*Math.cos(fold)];
  const w=win(t,-16,-10,3,12);
  const offset=R.local([0,0],v.d,34*w)(-5.45*v.size.foot,-7.2);
  const ball=R.mix(v.soles[0](4,2.3),[ankle[0]-offset[0],Math.min(135.8,ankle[1]-offset[1])],w);
  R.setSoleClean(v,0,ball,34*w);
  v.knees[0]=R.mix(v.knees[0],knee,w);
 }
}
function grip(R,data,looks,home,f,street){
 const gf=street&&f>210?73+.18*ramp(f,210,215):gripTime(f);
 const event=plan.beats.findLast(b=>gf>=b.frame-1)??plan.beats[0];
 const g=R.sampleGrapple(data,looks,plan,gf,event,{response:'yield'});
 if(f<175){
  tie(R,home,g.poses,f);
  // In this waist tie Ma's leading thigh passes between the chest and near arm.
  g.layers=[[0,5],[1,5],[0,10],[1,26],[1,32],[0,16],[1,128],[0,32]];
 }
 // During the hoist the near hand turns under the belt. Keep the wrist
 // and elbow on the same side as the supporting forearm until release.
 if(f>=175&&f<=210){
  const p=g.poses[0];
  const lock=win(f,175,184,205,210);
  const v=g.poses[1]=R.shiftPose(g.poses[1],-6.5*lock,0);
  hand(R,home[0],p,0,[v.hip[0]+2,v.hip[1]+2],lock*.95,9);
  p.grip=.45+.55*lock;
  if(f>=204&&f<209){
   const ball=p.soles[0](4,2.3);
   const plant=win(f,204,207,208,209);
   R.placeLeg(p,home[0],0,[ball[0],lerp(ball[1],140.4,plant)],lerp(12,6,plant),true);
  }
 }
 if(!street&&f>210&&f<221){
  const v=g.poses[1];
  const rebound=[129,131,129,126,124,123,123,124,125,125,126][f-210];
  g.poses[1]=R.shiftPose(v,0,rebound-v.hip[1]);
 }
 if(street&&f>210){
  const [a,v]=g.poses;
  const release=ramp(f,214,251),exhale=ramp(f,246,280);
  const base=R.sampleGrapple(data,looks,plan,85,event,{response:'yield'}).poses[0];
  const rise=R.blendPosesClean(a,base,release,home[0]);
  for(const q of ['soles','feet','knees','ankles'])rise[q]=a[q];
  g.poses[0]=R.shiftPose(rise,-release*4,0);
  for(const k of ['soles','feet','ankles'])g.poses[0][k]=a[k];
  const p=g.poses[0];
  p.angle-=12*exhale;
  for(let j=0;j<2;j++){
   hand(R,home[0],p,j,[p.hip[0]+(j?28-12*exhale:3+6*exhale),p.hip[1]+9-exhale*(j?18:5)],release);
   hand(R,home[1],v,j,[v.hip[0]+(j?25:12),135],release);
  }
  v.expression='hurt';
 }
 // Carry the falling near ankle under the knee, not through Kang's back.
 // Rotate the entire shoe around its knee, keeping shin length invariant.
 if(f>=207&&(street||f<225)){
  const v=g.poses[1],k=v.knees[0],ankle=v.ankles[0];
  const w=street?ramp(f,207,210):win(f,207,210,215,225);
  const a=Math.atan2(ankle[1]-k[1],ankle[0]-k[0]);
  const dest=Math.PI-Math.asin(Math.min(.94,Math.max(0,(132-k[1])/Math.max(1,R.dist(k,ankle)))));
  const angle=R.wrap180((dest-a)/R.rad)*w;
  const rotate=R.local(k,1,angle);
  const turn=pt=>rotate(pt[0]-k[0],pt[1]-k[1]);
  const sole=v.soles[0];
  v.soles[0]=(x,y)=>turn(sole(x,y));v.ankles[0]=turn(ankle);v.feet[0]=turn(v.feet[0]);
 }
 if(!street&&f>220){
  const [a,v]=g.poses;
  // A posting hand, a short bridge and a fading cover between the flurries.
  const bridge=win(f,264,267,268,272)+win(f,364,374,378,386);
  const shield=win(f,245,250,253,259)+win(f,285,293,297,303)+win(f,414,420,425,436);
  if(bridge){
   const q=R.shiftPose(v,-2*bridge,-4*bridge);
   q.head=v.head;q.chin=v.chin;q.soles=v.soles;q.ankles=v.ankles;q.feet=v.feet;
   g.poses[1]=q;
   hand(R,home[0],a,f<280?1:0,[v.hip[0]+17,135],bridge);
  }
  hand(R,home[1],v,0,[v.head[0]-13,v.head[1]-11],shield);
  if(f>=439){
   const release=ramp(f,442,468);
   for(let j=0;j<2;j++){
    hand(R,home[1],v,j,[v.hip[0]+(j?27:14),134],release);
    hand(R,home[0],a,j,[a.hip[0]+(j?20:6),a.hip[1]-8],release);
   }
   v.expression='hurt';
  }
 }
 return g;
}
const groundCues=[...wrestling,...matHits];
function grappleScene(R,data,looks,home,f,res,street){
 if(f<75)return opening(R,home,f,res);
 const g=grip(R,data,looks,home,f,street);
 if(f<89){
  const entry=opening(R,home,f,res);
  g.poses=g.poses.map((p,i)=>{
   const pose=R.blendPosesClean(entry.poses[i],p,ramp(f,74,89),home[i]);
   // Kang drives his rear heel back; Ma retracts the near foot a little later.
   const j=i?0:1,u=clip(f,i?78:75,i?89:88);
   const ball=R.mix(entry.poses[i].soles[j](4,2.3),p.soles[j](4,2.3),ramp(u,0,1));
   const arc=Math.sin(Math.PI*u);
   ball[1]-=arc*(i?5.3:6.4);
   R.placeLeg(pose,home[i],j,ball,arc*10,arc<.12,22,true);
   return pose;
  });
 }
 const events=street?wrestling:groundCues;
 const b=events.reduce((a,c)=>Math.abs(a.frame-f)<=Math.abs(c.frame-f)?a:c);
 const {actor,kind,dir}=b,t=f-b.frame;
 const reply=b.reply==='slip'?'evade':'yield';
 const tip=p=>kind==='slam'?[p[1].hip[0]+16,137]:kind==='knee'?p[1].knees[0]:p[actor].fists[b.hand];
 const point=tip(g.poses),anchor=t&&Math.abs(t)<=11&&b.frame>=89?tip(grip(R,data,looks,home,b.frame,street).poses):point;
 const accent=actor?'#ff9848':'#64e9ff';
 const flash=!t&&(kind==='slam'||b.frame===439);
 return {...g,point:anchor,trail:[],src:f,hitVictim:1-actor,screenContact:true,response:reply,
  rush:{actor,b,t,dir,accent,aim:anchor,reply,tip:point,weight:b.power===4?1:b.power===3?.78:.53,kick:kind==='knee',ground:kind==='slam',street},
  impactFrame:flash?{phase:0,mode:'bw_invert',ink:'#0b101a',accent,rim:'#fff',cx:point[0],cy:point[1],dir}:null};
}
export function sampleKM(data,looks,sk,f,res,R){
 const home=R.restPair(data,looks),second=sk.id.endsWith('counter'),street=sk.id.endsWith('street');
 const scene=second?counter(R,home,f,res):grappleScene(R,data,looks,home,f,res,street);
 if(second&&res==='yield'&&f>=495){
  const start=counter(R,home,495,res).poses[0];
  scene.poses[0]=buildKoCollapsePose(home[0],start,f,495,518,R);
 }
 const [a,m]=scene.poses,q=scene.rush;
 // The lead left must stay visible at the far rail, including the damaged-hand beat.
 if(second&&q.b.kind==='frame'&&Math.abs(q.t)<=5){
  scene.point=q.aim=a.fists[q.b.hand].slice();
 }
 if(second&&f>=393)scene.layers=[[0,5],[0,26],[0,32],[1,5],[1,26],[1,32]];
 
 const focus=win(q.t,-11,-1,2,13);
 const width=second?125+10*win(f,87,97,108,119)+11*ramp(f,497,525)-6*win(f,304,317,325,339)-8*win(f,372,383,392,412)
   :125-12*win(f,75,105,166,185)+10*win(f,176,191,201,212)+6*ramp(f,211,225);
 scene.report={center:(a.hip[0]+m.hip[0])/2+(second?0:7*ramp(f,184,212)),
  h:Math.round((sk.captionSafe?Math.max(137,width):width)+2*Math.cos(f*.043)-5*focus),timeline:f};
 scene.src=f;
 return scene;
}
