// Three original fantasy finishers. World coordinates, 60 drawings per second.
// The same hand and leg rig is used on clean contact, on a block and on a miss.
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
const sat=x=>Math.max(0,Math.min(1,x));
const ease=t=>t*t*(3-2*t);
const up=(f,a,b)=>ease(sat((f-a)/(b-a)));
const arc=(f,a,b)=>{const t=sat((f-a)/(b-a));return 4*t*(1-t);};
const wave=(f,a,b,c)=>up(f,a,b)*(1-up(f,b,c));
const path=(f,keys)=>{
 for(let i=1;i<keys.length;i++){
  const [a,x]=keys[i-1],[b,y]=keys[i];
  if(f<=b)return x+(y-x)*up(f,a,b);
 }
 return keys.at(-1)[1];
};
const key=(frame,kind,hand,power,hold)=>({frame,kind,hand,power,hold});
const myth=(id,ko,description,count,beats,poses,windows,color,both=false)=>({
 id,ko,description,ownerKo:'김동현',ownerId:'kim_dong_hyun',tier:6,
 count,beats,poses,slamFrames:beats.filter(b=>b.kind==='slam').map(b=>b.frame),
 afterimage:{windows,both,trails:[[6,color,.13],[3,color,.24],[1,'#fffce3',.32]]}
});
export const DHK_MYTHS=[
 myth('sig-dhk-myth-cicada','매미권 · 무한지옥','등에 붙은 매미킴. 두 번을 털어내도 놓지 않고, 마지막 몸부림까지 낙하에 싣는다.',156,
  [key(44,'clinch',0,2,2),key(71,'control',1,1,0),key(95,'control',0,1,0),key(117,'slam',0,4,6)],
  [[0,'시선 유도'],[14,'주먹 아래로'],[29,'배후 선점'],[44,'매미처럼 밀착'],[57,'다리 잠금'],[71,'첫 번째 버티기'],[95,'두 번째 버티기'],[105,'합동 체공'],[117,'지면 붕괴'],[133,'고정']],[[16,28],[36,44],[109,117]],'#65ffd4',true),
 myth('sig-dhk-myth-volt','스턴건 · 뇌광일섬','왼손에 푸른 전격이 모인다. 한 박자 멎은 상대가 뒤늦게 튕겨 날아간다.',123,
  [key(44,'straight',0,4,6)],[[0,'사우스포'],[14,'전류 축적'],[31,'무게 낮추기'],[40,'앞발 고정'],[44,'왼손 일섬'],[51,'지연 방전'],[64,'공중 회전'],[80,'착지 충격'],[100,'잔류 전류']],[[34,45],[51,59]],'#50aeff'),
 myth('sig-dhk-myth-chop','몽골리안 찹 · 천지붕괴','두 팔을 활짝 펴고 솟아올라 양손으로 찍는다. 상대가 무릎부터 꺾이고 매트가 갈라진다.',132,
  [key(57,'pound',0,4,7)],[[0,'양손 펼치기'],[17,'웅크리기'],[25,'도약'],[40,'두 팔이 열린 정점'],[51,'수직 낙하'],[57,'양손 동시 타격'],[66,'무릎 붕괴'],[83,'잔진동'],[105,'양팔 회수']],[[21,31],[48,57]],'#ff7b23')
];
function reach(R,p,rest,j,target,stretch=.08){
 const s=p.shoulders[j],dx=target[0]-s[0],dy=target[1]-s[1];
 R.setFistExact(p,rest,j,target,[s[0]-p.d*dy,s[1]+p.d*dx],stretch);
 const e=p.elbows[j],w=p.hands[j],x=w[0]-s[0],y=w[1]-s[1];
 if(((e[0]-s[0])*y-(e[1]-s[1])*x)*p.d>0){
  const q=((e[0]-s[0])*x+(e[1]-s[1])*y)/(x*x+y*y||1);
  p.elbows[j]=[2*(s[0]+q*x)-e[0],2*(s[1]+q*y)-e[1]];
  R.syncAllWrists(p,rest);
 }
}
function guard(R,p,base,h=0){
 for(let j=0;j<2;j++)reach(R,p,base,j,R.plus(p.head,p.d*(j?18:9),(j?9:6)-h));
}
function feet(R,p,base,f,tracks){
 for(let j=0;j<2;j++){
  const step=R.walkFoot(base.soles[j](4,2.3)[0],tracks[j],f);
  step.y=140.4-(140.4-step.y)*.76;
  step.pitch*=.5;
  R.applyWalkLeg(p,base,j,step,8);
 }
}
function finish(a,b,point,response,f,style,h,framing,opt={}){
 const age=f-h,clean=response==='yield',on=clean&&age>=0&&age<4;
 const color=style==='cicada'?'#48ffc3':style==='volt'?'#65dbff':'#ff8134';
 if(on){b.expression='hurt';b.hurt=1;}
 const flash=on&&age===0?{mode:style==='volt'?'cyan_void':'ink_void',phase:0,
   ink:style==='volt'?'#050939':style==='cicada'?'#031f1b':'#260c10',accent:color,
   rim:'#fffbee',cx:point[0],cy:point[1],rot:style==='volt'?-.15:1.5}:null;
 return {poses:[a,b],point,screenContact:true,contactMark:point,order:[1,0],layers:[[1,63],[0,63]],
  response,trail:[],framing,impactFrame:flash,dhkArt:{style,age,clean},defenderFlash:on?(age?.14:.39):0,
  defenderFlashColor:color,hitstopJitter:on&&age?(age%2?.8:-.8):0,defenderSquash:on&&age===0?(style==='volt'?{sx:.84,sy:1.1}:style==='chop'?{sx:1.06,sy:.98}:{sx:1.18,sy:.82}):null,...opt};
}

// Pass under the guard, pivot behind the moving partner, then keep all four hooks
// linked to the partner's moving torso through the two bucks and the final fall.
function cicada(R,a0,b0,f,response){
 const clean=response==='yield',block=response==='guard';
 const jab=wave(f,6,19,36),duck=wave(f,2,17,34);
 if(!clean){
  const retreat=block?13:47,step=wave(f,7,36,88);
  const a=R.rigBody(a0,[115+52*step,107+11*duck+4*step],24*duck+9*step,{headDelta:-18*duck});
  const b=R.rigBody(b0,[198+retreat*wave(f,18,42,102),106+step],-9*step);
  feet(R,a,a0,f,[[[3,19,163],[20,34,184],[44,64,160],[68,93,139]],[[8,25,130],[25,40,146],[49,71,125],[72,97,102]]]);
  feet(R,b,b0,f,[0,1].map(j=>[[17+j*7,39+j*7,b0.soles[j](4,2)[0]+retreat],[55+j*6,99+j*6,b0.soles[j](4,2)[0]]]));
  const grip=wave(f,18,39,63);
  for(let j=0;j<2;j++){
   reach(R,a,a0,j,R.plus(a.shoulders[j],19+22*grip,(j?-4:-8)+(j?12:-4)*grip));
   reach(R,b,b0,j,R.plus(b.head,-15-(block?14:0)*grip,6+(j?5:-4)*grip));
  }
  a.grip=grip;a.expression=grip>.5?'stare':0;
  return finish(a,b,a.fists[0],response,f,'cicada',117,.04*grip);
 }
 const first=wave(f,55,70,83),second=wave(f,81,94,103);
 const toss=arc(f,97,117),drop=sat((f-106)/11)**2.4,settle=wave(f,117,121,134);
 const drift=path(f,[[0,198],[22,186],[50,182],[73,162],[93,177],[101,169],[117,132],[135,129]]);
 const weight=up(f,42,57),pull=wave(f,41,53,71),pulse=Math.sin(f*.23);
 const by=106+6*weight+6*first+4*second-22*toss+20*drop-2*settle+.6*pulse;
 const lean=6*jab+10*weight+21*first-22*second+56*drop-5*settle;
 const b=R.rigBody(b0,[drift,by],lean,{pelvisDelta:2*first-4*second+42*drop,headDelta:5*first-8*second-10*drop});
 if(f<97){
  feet(R,b,b0,f,[[[2,17,165],[49,68,141],[73,90,158],[90,97,153]],[[8,25,201],[54,76,180],[78,95,190]]]);
 }else{
  const u=up(f,97,117);
  for(let j=0;j<2;j++){
   const x=R.lerp(j?21:-16,j?39:25,u),y=140.4-toss*(j?24:29)-drop*(j?8:1);
   R.placeLeg(b,b0,j,[drift+x,y],0,y>138,11);
  }
 }
 const pivot=up(f,23,34),attach=up(f,32,46),hook=up(f,34,55);
 const dx=path(f,[[0,109],[9,115],[18,154],[30,225],[34,222]]);
 const ax=R.lerp(dx,drift+20+4*first-6*second-7*drop,attach);
 const ay=R.lerp(107+14*duck+8*wave(f,22,30,39),by-9-5*pull-9*drop-3*second+2*first,attach)-10*wave(f,32,40,50);
 const a=R.rigBody(a0,[ax,ay],41*duck+attach*(lean+3-7*first+3*second),{
  yaw:Math.PI*pivot,headDelta:-24*duck+attach*(-6+4*second-14*drop),pelvisDelta:attach*(4+32*drop)
 });
 if(f<34){
  feet(R,a,a0,f,[[[4,15,157],[15,25,199],[25,34,210]],[[8,20,157],[20,32,239]]]);
 }else{
  for(let j=0;j<2;j++){
   const x=R.lerp(j?239:210,drift+(j?4:-6)+13*drop,hook);
   const y=R.lerp(140.4,by+(j?7:14)-11*drop+1.4*pulse,hook)-9*arc(f,34,55);
   R.placeLeg(a,a0,j,[x,y],0,y>=139,8);
  }
 }
 const clamp=up(f,29,44);
 b.frontArm=f<35?1:0;
 for(let j=0;j<2;j++){
  const sh=a.shoulders[j],elbowClear=R.plus(sh,a.d*(j?19:13),j?6:9);
  const lock=R.plus(b.shoulders[1],j?1:-5,(j?12-7*drop:3)+2*first-4*second);
  reach(R,a,a0,j,R.mix(elbowClear,lock,clamp),.13);
  const guard=R.plus(b.head,j?-16-24*jab:-9,j?6-6*jab:7);
  const peel=R.plus(b.head,j?-5:13,(j?18:11)+6*first-4*second);
  const post=R.plus(b.hip,j?-26:-21,j?3:4);
  reach(R,b,b0,j,R.mix(R.mix(guard,peel,clamp),post,up(f,104,118)));
 }
 a.grip=clamp;a.expression=f>=105&&f<122?'fierce':f>=28?'stare':0;
 a.roar=f>=105&&f<122?1:0;b.expression=f>46?'hurt':0;
 const layers=f<13?[[1,63],[0,63]]:f<30?[[1,31],[0,63],[1,32]]:[[0,5],[1,31],[0,26],[1,32],[0,32]];
 const point=f<100?a.fists[0]:[b.hip[0]-16,139];
 return finish(a,b,point,response,f,'cicada',117,.12*wave(f,27,47,62)+.09*wave(f,60,78,94)-.14*toss+.19*wave(f,111,118,141),{layers});
}

// One left cross. The first reaction travels through the head and torso. Only after
// the charge breaks does the partner leave the floor and turn onto the mat.
function volt(R,a0,b0,f,response){
 const t=f-44,clean=response==='yield',block=response==='guard',miss=!clean&&!block;
 const coil=wave(f,1,29,43),spring=wave(f,26,40,45),burst=wave(f,39,45,69);
 const run=path(f,[[0,104],[14,92],[25,95],[36,121],[41,129],[45,146],[55,152],[78,149],[101,143]]);
 const a=R.rigBody(a0,[run,107+8*coil+14*spring+2*burst+2*wave(f,46,51,67)],-29*coil+8*spring+22*burst,{pelvisDelta:-8*coil+7*wave(f,32,42,62),headDelta:12*coil-18*burst,yaw:-1.08*wave(f,23,37,44)});
 feet(R,a,a0,f,[[[0,16,112],[20,33,141],[33,42,170],[75,92,163]],[[4,19,76],[23,38,104],[41,57,132],[80,97,124]]]);
 const slip=wave(f,34,43,67)*(miss?1:0),defend=wave(f,30,42,67)*(block?1:0);
 const kick=(clean?1:block?.22:0)*up(t,0,4),breakout=clean?up(t,6,19):0;
 function recoil(g){
  const z=g-44,r=up(z,0,4),go=sat((z-6)/14);
  const x=204+4*r+35*(2*go-go*go),y=106-2*r-22*arc(z,6,32);
  const p=R.rigBody(b0,[x,y],-26*r-17*go,{headDelta:-19*r+8*go,pelvisDelta:-21*go});
  for(let j=0;j<2;j++){
   const base=j?215:183;
   const fy=140.4-(j?24:17)*arc(z,6,32);
   R.placeLeg(p,b0,j,[base+go*(j?12:24),fy],0,fy>139,14);
   const dest=R.plus(p.shoulders[j],j?-14+9*go:-15+31*go,(j?-17:15)-8*go);
   reach(R,p,b0,j,R.mix(R.plus(p.head,j?-18:-9,j?11:7),dest,r));
  }
  p.expression='hurt';p.hurt=1;
  return p;
 }
 let b;
 if(clean&&t>0){
  b=t<=19?recoil(f):buildKoCollapsePose(b0,recoil(63),f,63,83,R);
 }else{
  const x=198+6*up(f,0,20)+16*slip+14*kick;
  b=R.rigBody(b0,[x,106+5*slip+3*defend+Math.sin(.13*f)],-21*slip-12*kick,{headDelta:6*slip});
  feet(R,b,b0,f,[0,1].map(j=>{
   const home=j?215:183;
   return [[j*4,14+j*5,home],...(miss?[[32+j*5,39+j*5,home+16],[46+j*6,62+j*6,home]]:block?[[43+j*5,56+j*6,home+4]]:[])];
  }));
  guard(R,b,b0,12*defend-3*wave(f,21,42,54));
 }
 // Pull the striking arm in an arc, avoiding a shoulder singularity at full wind-up.
 const pull=up(f,4,30),extend=sat((t+5)/5)**3.6,retract=up(t,6,24);
 const sh=a.shoulders[0];sh[0]+=12*wave(t,-6,0,14);
 if(miss)sh[1]-=5*wave(t,-6,0,14);
 const angle=-.42-2.63*pull;
 const back=R.plus(sh,(15+11*pull)*Math.cos(angle),(15+11*pull)*Math.sin(angle));
 const target=[block?183:miss?198:193,miss?Math.max(76,b0.head[1]+4):76+4*up(t,0,5)];
 const fist=R.mix(back,target,extend);
 fist[1]-=(miss?2:12)*Math.sin(extend*Math.PI);
 reach(R,a,a0,0,R.mix(fist,R.plus(a.head,9,8),retract),.14);
 reach(R,a,a0,1,R.plus(a.shoulders[1],16+7*coil-26*burst,-8+23*burst));
 if(!miss&&Math.abs(t)<=1)a.impactGlove={hand:0,width:t?1.24:1.68,length:t?1.15:1.42};
 a.expression=t>=-3&&t<=7?'fierce':f<69?'stare':0;a.roar=Math.abs(t)<6?1:0;
 const mark=a.fists[0],trail=t>=-3&&t<=1?[R.plus(a.shoulders[0],-28,7),R.plus(mark,-26,-3),mark]:[];
 return finish(a,b,mark,response,f,'volt',44,.10*coil-.16*spring+.23*wave(t,-4,1,11)-.11*breakout+.14*up(t,37,60),{trail});
}

// A staggered two-hand rise, a tucked jump, then one synchronized downstroke.
function chop(R,a0,b0,f,response){
 const t=f-57,clean=response==='yield',block=response==='guard',miss=!clean&&!block;
 const load=wave(f,1,18,27),fly=arc(f,24,62),tuck=wave(f,23,40,60);
 const swing=wave(f,51,61,84),land=wave(f,56,65,86),settle=up(f,80,109);
 const ax=path(f,[[0,114],[15,106],[25,121],[40,138],[57,151],[68,157],[96,157]]);
 const dive=wave(f,45,57,65);
 const a=R.rigBody(a0,[ax,107+11*load-39*fly-22*dive+12*land+.65*Math.sin(f*.126)],18*load-20*tuck+32*swing,{headDelta:-13*load+12*tuck-24*swing,pelvisDelta:6*load-8*tuck+9*swing});
 if(f<24)feet(R,a,a0,f,[[[2,19,139]],[[5,21,98]]]);
 else if(f<=62){
  const u=sat((f-24)/38);
  for(let j=0;j<2;j++){
   const x=R.lerp(j?98:139,j?134:177,u)-(j?7:24)*tuck-(j?9:15)*wave(f,42,54,62);
   const y=140.4-fly*(j?48:43)-dive*(j?21:17)*(1-up(f,57,62));
   R.placeLeg(a,a0,j,[x,y],0,y>139,8);
  }
 }else feet(R,a,a0,f,[[[0,1,177],[85,101,179]],[[0,1,134],[73,88,139]]]);
 const avoid=miss?wave(f,32,56,100):0,stop=block?wave(f,35,56,81):0;
 const quake=clean?up(t,0,9):0,down=clean?up(t,10,27):0;
 function buckle(g){
  const z=g-57,fold=up(z,0,9),compress=wave(z,0,6,17);
  const p=R.rigBody(b0,[202+3*fold,106+21*fold+3*compress],6*fold+9*compress,{headDelta:19*compress,pelvisDelta:7*fold});
  for(let j=0;j<2;j++){
   R.placeLeg(p,b0,j,[(j?218:182)+(j?9:15)*fold,140.4-6*arc(z,0,9)],0,z>=9,7);
   reach(R,p,b0,j,R.plus(p.head,j?-18-5*fold:-10+12*fold,8+(j?15:20)*fold));
  }
  p.expression='hurt';p.hurt=1;return p;
 }
 let b;
 if(clean&&t>=0)b=t<=11?buckle(f):buildKoCollapsePose(b0,buckle(68),f,68,88,R);
 else{
  b=R.rigBody(b0,[202+38*avoid+6*stop,106+2*stop+Math.sin(f*.16)],-16*avoid-6*stop);
  feet(R,b,b0,f,[0,1].map(j=>{const x=j?218:182;return [[1,14,x],[32+6*j,50+6*j,x+(miss?38:0)],[64+j*5,94+j*5,x]];}));
  guard(R,b,b0,23*stop);
 }
 for(let j=0;j<2;j++){
  const sh=a.shoulders[j],rise=up(f,j?16:11,j?38:35),spread=wave(f,0,14,32);
  const angle=(j?-.25:-1.25)-(j?.62:1.04)*rise-(j?-.53:1.47)*spread;
  const pull=15+20*rise+6*spread;
  const high=R.plus(sh,Math.cos(angle)*pull,Math.sin(angle)*pull);
  const contact=[j?206:195,65+quake*24+3*up(t,1,10)-(block?4:0)];
  const drive=sat((t+7)/7)**3.2;
  const target=R.mix(high,contact,drive);
  target[0]+=(j?5:16)*Math.sin(drive*Math.PI);
  target[1]-=14*Math.sin(drive*Math.PI);
  const recover=up(t,9+j*2,32+j*4);
  const to=R.mix(target,R.plus(sh,j?17:10,21-28*settle),recover);
  sh[0]+=dive*(j?5:11);
  sh[1]+=2*dive;
  reach(R,a,a0,j,to,.20);
 }
 a.grip=.62*up(f,1,18)*(1-up(t,8,39));
 if(t>=-1&&t<=5)a.impactGlove={hand:0,width:1.36,length:1.20};a.expression=t>=-6&&t<=10?'fierce':f<84?'stare':0;a.roar=Math.abs(t)<9?1:0;
 const target=R.mix(a.fists[0],a.fists[1],.5);
 return finish(a,b,target,response,f,'chop',57,-.24*fly+.16*wave(t,-4,4,22)+.03*down);
}
export function sampleDhkMyth(data,looks,sk,f,beat,response,R){
 const [a,b]=R.restPair(data,looks);
 const fn=sk.id.endsWith('cicada')?cicada:sk.id.endsWith('volt')?volt:chop;
 return fn(R,a,b,f,response);
}
