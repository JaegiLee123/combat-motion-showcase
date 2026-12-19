// A travelling, authored exchange. All coordinates are in the 320 x 160 game ring.
// Index 0 is always Jones. Facing, camera position and overlap never swap IDs.
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';

const cues=[
 // time, performer, action, power, limb, label, scripted defence
 [16,0,'straight',2,1,'존스 · 앞손 탐색','block'],
 [36,0,'front',3,0,'존스 · 밀어차기'],
 [60,1,'body',3,0,'은가누 · 파고들어 몸통'],
 [77,1,'hook',3,1,'은가누 · 왼훅','block'],
 [94,0,'straight',2,1,'은가누 · 잽 아래로 통과','slip'],
 [119,1,'hook',4,0,'은가누 · 돌아서며 훅'],
 [139,0,'elbow',3,0,'존스 · 짧은 팔꿈치'],
 [161,1,'straight',3,1,'은가누 · 전진 스트레이트','block'],
 [179,1,'body',3,0,'은가누 · 보디 훅'],
 [200,1,'upper',4,0,'은가누 · 치받는 어퍼컷'],
 [218,0,'leapKick',4,0,'존스 · 철망 반동 킥'],
 [251,0,'straight',3,1,'존스 · 추격 잽'],
 [269,0,'knee',3,0,'존스 · 리드 니'],
 [288,1,'straight',3,0,'은가누 · 안면 반격','block'],
 [312,1,'hook',4,0,'존스 · 훅 바깥으로 피벗','slip'],
 [340,0,'front',3,0,'존스 · 각도 바꿔 밀어차기'],
 [367,1,'straight',3,0,'은가누 · 파워 크로스'],
 [385,0,'straight',2,1,'존스 · 스텝 잽','block'],
 [401,1,'body',3,1,'은가누 · 왼손 보디'],
 [418,1,'hook',4,0,'은가누 · 오른손 훅'],
 [444,0,'elbow',4,0,'존스 · 파고드는 팔꿈치'],
 [467,1,'upper',4,0,'은가누 · 반 박자 어퍼컷']
];
const kick=k=>k==='calf'||k==='front'||k==='leapKick'||k==='knee';
const events=cues.map(([frame,actor,kind,power,hand,label,reply])=>({
 frame,actor,kind,power,hand,label,reply,hold:reply?1:power===4?3:2,
 dir:(actor?-1:1)*(frame>100&&frame<320?-1:1),sound:reply==='block'?'block':undefined
}));
export const RUSH={
 id:'duel-jon-nga-rush',ko:'⑥ 철망 반동 · 교차 난타',ownerId:'jon_jones',ownerKo:'존 존스',
 tier:6,count:504,description:'은가누가 잽 밑으로 빠져 철망까지 몰아붙인다. 존스가 철망을 차고 돌아와 추격한다. 두 번의 자리 교환이 있는 창작 대결.',
 beats:events.filter(b=>b.reply!=='slip'),
 poses:[[0,'존스 vs 은가누 · 거리 싸움'],...events.map(b=>[b.frame,b.label]),
 [100,'첫 교차 · 은가누의 반대편 진입'],[208,'존스 · 철망 지지'],[213,'존스 · 반동 돌진'],
 [319,'두 번째 교차 · 존스의 바깥 돌기'],[476,'다시 긴 거리로']].sort((a,b)=>a[0]-b[0])
};

// Each scoring pose is exposed before the defender gives up the next patch of mat.
const track=[
 [0,81,224],[7,95,206],[16,116,184],[18,116,184],[27,120,183],[36,132,184],[38,132,184],
 [48,136,239],[52,136,232],[60,136,187],[62,136,187],[70,112,179],[77,103,166],[79,103,166],
 [86,103,175],[90,106,169],[94,117,158],[100,139,117],[106,152,77],[111,151,74],
 [119,151,99],[121,151,99],[131,168,117],[139,158,113],[141,158,113],[150,163,82],
 [154,168,88],[161,188,123],[163,188,123],[173,211,150],[179,212,161],[181,212,161],
 [190,228,167],[195,229,170],[200,229,183],[202,229,183],
 [208,274,190],[210,282,193],[213,269,198],[218,246,193],[221,246,193],
 [230,216,118],[237,201,92],[243,194,89],[251,153,89],[253,153,89],
 [260,136,63],[269,94,64],[271,94,64],[279,111,39],[288,100,45],[290,100,45],
 [300,137,64],[306,142,73],[312,129,83],[318,94,106],[324,58,135],[331,57,134],
 [340,76,128],[342,76,128],[351,84,193],[357,85,201],[367,98,151],[369,98,151],
 [378,68,139],[385,75,141],[387,75,141],[394,90,168],[401,93,143],[403,93,143],
 [411,81,143],[418,82,134],[421,82,134],[431,37,117],[435,37,108],[444,64,109],
 [447,64,109],[456,93,171],[460,96,169],[467,103,154],[470,103,154],
 [479,50,167],[487,58,193],[497,77,220],[503,81,224]
];
const unit=x=>Math.max(0,Math.min(1,x));
const ramp=(f,l,h)=>{const t=unit((f-l)/(h-l));return t*t*(3-2*t)};
const win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));

// Per-choreography closures keep sampling deterministic across scrubs, comparisons and previews.
export function createRushTrack(track,events,cfg){
const segment=f=>Math.max(1,track.findIndex(row=>row[0]>=f));
const lerp=(a,b,t)=>a+(b-a)*t;
function path(i,f){
 const k=segment(f),a=track[k-1],b=track[k];
 const u=unit((f-a[0])/(b[0]-a[0])),dx=b[1+i]-a[1+i];
 // Glide through the middle of a dash. Ease out at the end of a rush.
 const r=Math.abs(dx)/(b[0]-a[0])>4?.42:1;
 return a[i+1]+dx*lerp(u,ramp(u,0,1),r);
}
const turns=cfg.turns??[[105,320],[102,323]];
function facing(i,f){
 const [a,b]=turns[i];
 return (i?-1:1)*(1-2*win(f,a-4,a+4,b-4,b+4));
}
const lane=cfg.lane??((i,f)=>!cfg.cross?0:(i?1:-1)*4.8*win(f,85,95,105,114)+(i?-1:1)*5*win(f,300,312,323,334));
// Alternate support feet in world space. Finish one plant before lifting the
// other, even in a two-frame transfer. The flying kick has its own two feet.
function step(i,j,f){
 const k=segment(f),a=track[k-1],b=track[k];
 const base=t=>path(i,t)+facing(i,t)*(j?(i?-10:-12):(i?18:21));
 const x0=base(a[0]),x1=base(b[0]),dist=Math.abs(x1-x0);
 const lead=(x1-x0)*facing(i,a[0])>0?0:1;
 const u=unit((f-a[0])/(b[0]-a[0]));
 const passing=cfg.passing?.(f)??(cfg.cross&&(f>=94&&f<=106||f>=312&&f<=324));
 const parts=passing?Math.max(1,Math.floor(dist/25)):Math.max(1,Math.ceil(dist/28)),t=Math.min(parts-.00001,u*parts);
 const split=passing?.23:.5;
 const p=unit((t%1-(j===lead?0:split))/(1-split));
 const lift=Math.sin(Math.PI*p)*(Math.min(dist*.57,4.4+dist*.04)+Math.max(0,lane(i,f))*.9);
 return [lerp(x0,x1,(Math.floor(t)+ramp(p,0,1))/parts),140.4-lift+lane(i,f)*.7,lift];
}
const nearest=f=>events.reduce((a,b)=>Math.abs(f-a.frame)<=Math.abs(f-b.frame)?a:b);
const isBody=b=>['front','body','knee'].includes(b.kind);
const power=b=>b.power===4?1:b.power===3?.78:.53;
const grade=(b,response)=>b.reply==='slip'||b.reply==='pull'?'evade':response==='evade'?'evade':b.reply==='block'?'guard':response;
function curve(f,b){
 const x=f-b.frame;
 return {x,load:win(x,-10,-6,-4,0),drive:win(x,-5,0,1,9),
  pull:win(x,-8,-2,3,9),lash:win(x,.3,3,4,10),settle:win(x,1,5,6,11)};
}
function body(R,h,i,f,response){
 const face=facing(i,f),d=face<0?-1:1;
 let lean=(i?4:-5)+2*Math.sin(f*.125+i),rise=(i?1.1:-1.4)+1.1*Math.sin(.16*f+i),head=0,yaw=0;
 let x=path(i,f),pain=0,fierce=0,shift=0;
 const direction=path(i,Math.min(track.at(-1)[0],f+1))-path(i,Math.max(0,f-1));
 const drive=Math.min(1,Math.abs(direction)/11);
 lean+=Math.max(-7,Math.min(12,direction*d*1.2))*(i||!cfg.wall?1:1-win(f,198,202,216,222));
 rise-=drive*1.6;
 for(const b of events){
  if(f<b.frame-10||f>b.frame+11)continue;
  const {x:t,load,drive:hit,pull,lash,settle}=curve(f,b);
  const k=b.kind,block=grade(b,response)==='guard';
  if(b.actor===i){
   const wind=b.reply==='slip'?5:k==='upper'?25:k==='elbow'?15:k==='front'?4:k==='hook'?28:19;
   const throwLean=kick(k)?(k==='knee'?-8:-23):k==='upper'?11:k==='body'?20:k==='elbow'?14:15;
   lean+=throwLean*hit-wind*load;
   rise+=load*(k==='upper'?9:k==='body'?6:3)+hit*(k==='body'?6:k==='upper'?-3:0);
   shift+=win(t,-8,-4,-2,6)*11;
   yaw+=.35*load-.33*hit;
   fierce+=hit;head-=5*hit;
  }else if(b.reply==='pull'){
   // The defender's lean is keyed by the choreography. No impulse on an empty line.
  }else if(k==='calf'){
   const avoid=grade(b,response)==='evade';
   lean+=avoid?-9*pull:10*settle;
   rise+=avoid?-2*pull:6*settle;
   if(!avoid)pain+=.48*lash;
  }else if(b.reply==='slip'){
   const pass=i?win(t,-9,-2,5,12):win(t,-9,-1,5,11);
   lean+=pass*(i?26:16);rise+=pass*(i?11:14);
   head-=12*pass;
  }else if(response==='evade'){
   const duck=!isBody(b)&&['hook','elbow'].includes(k);
   lean+=pull*(duck?33:-28);
   rise+=pull*(duck?20:4);
   x-=d*pull*(duck?2:isBody(b)?18:9);
  }else{
   const weight=block?.30:power(b);
   const react=b.frame>400?win(t,0,2.7,5,10):lash;
   lean+=weight*react*(isBody(b)?18:k==='upper'?-39:-32);
   rise+=weight*(isBody(b)?5:-2)*settle;
   head-=weight*lash*18;pain+=weight*lash;
  }
 }
 const wall=i||!cfg.wall?0:win(f,202,208,219,230);
 rise-=wall*(15+7*win(f,211,216,217,223));
 lean+=wall*(-16*win(f,201,206,207,212)+23*win(f,207,212,212,216));
 // At quarter turn the shoulders pass edge-on and the head spots the new lane.
 const turn=1-Math.abs(face);
 lean*=1-turn; yaw=lerp(yaw,(i?1.05:-1.05),turn);
 if(cfg.body)({x,lean,rise,head,yaw}=cfg.body(i,f,response,{x,lean,rise,head,yaw}));
 const hip=[x,h.hip[1]+rise+lane(i,f)];
 const p=R.rigBody(h,hip,lean,{flipD:d!==h.d,pelvisDelta:.18*lean+shift,headDelta:head-.47*lean,yaw});
 p.turnAngle=turn*yaw;p.hipYaw=yaw;p.chestYaw=yaw;
 p.frontArm=0;p.frontLeg=0;p.grip=i?.08:.38*(1-fierce);
 if(pain>.32){p.hurt=pain;p.expression='hurt'}else if(fierce>.22)p.expression='fierce';
 return p;
}
function target(R,p,b,reply){
 const d=b.dir;
 if(b.kind==='calf')return [path(1-b.actor,b.frame)-d*17,132];
 if(b.reply==='slip')return [path(1-b.actor,b.frame)+d*(b.actor?2:12),68];
 if(reply==='guard')return isBody(b)?[p.hip[0]-d*16,p.hip[1]-14]:[p.head[0]-d*17,p.head[1]+3];
 if(b.kind==='leapKick')return [p.head[0]-d*10,p.head[1]+4];
 if(b.kind==='knee')return [p.hip[0]-d*9,p.hip[1]-11];
 if(isBody(b))return [p.hip[0]-d*8,p.hip[1]-12];
 return [p.head[0]-d*8,p.head[1]+(b.kind==='upper'?5:2)];
}
function legs(R,p,h,i,f,b,aim,reply){
 const t=f-b.frame,d=p.d,angle=facing(i,f);
 const [upper,lower]=R.legLens(h);
 for(let j=0;j<2;j++){
  let [x,y,lift]=step(i,j,f),pitch=lift*1.5;
  const floor=140.4+lane(i,f)*.7;
  if(reply==='evade'&&i!==b.actor&&b.reply!=='slip'&&isBody(b)){
   const w=win(t,-9,-3,2,9);
   x-=d*14*w;
   y-=6*Math.sin(w*Math.PI);
  }
  if(cfg.wall&&!i&&f>=201&&f<=231){
   const tuck=win(f,202,208,213,223);
   const plant=win(f,202,208,212,217);
   const high=win(f,202,209,219,230);
   if(j===1){
    x=lerp(x,p.hip[0]+23,high);
    x=lerp(x,304,plant);
    y=lerp(y,p.hip[1]+23,high);
    y=lerp(y,103,plant);
    pitch=lerp(pitch,32,high)+plant*58;
   }else{
    x=lerp(x,p.hip[0]-17,tuck);
    y=lerp(y,p.hip[1]+18,high);
   }
  }
  if(b.kind==='calf'&&b.actor!==i&&!j){
   const lift=reply==='evade'?win(t,-11,-3,3,13):win(t,0,4,6,11);
   x-=d*lift*(reply==='evade'?22:9);
   y-=lift*(reply==='evade'?18:4);
   pitch+=23*lift;
  }
  if(b.actor===i&&j===0&&kick(b.kind)){
   const knee=b.kind==='knee',leap=b.kind==='leapKick';
   const lift=win(t,-8,-4,3,9),snap=win(t,-3,0,1,6);
   const coil=[p.hip[0]+d*(knee?8:17),p.hip[1]+(knee?19:13)];
   const to=knee?[aim[0]-d*5,aim[1]+23]:aim;
   [x,y]=R.mix(R.mix([x,y],coil,lift),to,snap);
   pitch=lerp(pitch,knee?33:-15,lift)+(knee?0:b.kind==='calf'?-8:-53)*snap;
   if(leap)p.drive=lift;
  }
  // Four separate step-throughs. Open a physical gap between the feet as
  // the far leg passes, with one planted shoe and a raised returning knee.
  const idx=cfg.pivotIndex?.(f)??(f<200?0:1);
  const middle=turns[i][idx],dt=f-middle;
  const pivot=1-Math.abs(angle);
  if(Math.abs(dt)<=4){
   const forward=(i===1)===(idx===0),pin=forward?0:1;
   const W=win(dt,-4,-1,1,4);
   const anchor=cfg.pivotIndex?path(i,middle)+(forward?-7:7):(forward?(i?95:79):(i?139:156));
   if(j===pin){
    x=lerp(x,anchor,W); y=lerp(y,floor,W);pitch*=1-W;
   }else{
    x=lerp(x,anchor+(forward?17:-18),W);
    y=lerp(y,floor-(forward?9:10),W);pitch=lerp(pitch,11,W);
   }
  }
  if(cfg.cross&&i===1&&j===0)y-=7*win(f,96,98,100,101);
  if(cfg.catchLeg&&!i&&f>=77&&f<=93){
   const tug=win(f,77,82,86,93);
   if(!j){x+=tug*4;y-=tug*8;pitch+=tug*17;}
   else{
    const hop=win(f,87,91,92,96);
    x=lerp(x,117,win(f,77,81,87,94));
    y=lerp(y,140.4,tug)-hop*4;pitch*=1-tug;
   }
  }
  R.setSoleClean(p,j,[x,y],pitch);
  if(pivot>.01){
   const old=p.soles[j],shrink=1-.24*pivot;
   p.soles[j]=(a,b)=>old(4+(a-4)*shrink,b);
   p.feet[j]=p.soles[j](0,0);p.ankles[j]=p.soles[j](-1.45,-4.9);
  }
  let knee=R.anatomicalBend(p.roots[j],p.ankles[j],upper,lower,d);
  if(pivot){
   const mid=R.mix(p.roots[j],p.ankles[j],.53);
   mid[0]+=(x>p.hip[0]?1:-1)*7;mid[1]-=3;
   knee=R.mix(knee,mid,pivot);
  }
  if(b.actor===i&&j===0&&b.kind==='knee')knee=R.mix(knee,aim,win(t,-3,0,1,6));
  p.knees[j]=knee;
 }
}
function gloves(R,p,h,i,f,b,aim,reply){
 const {x:t,pull}=curve(f,b),d=p.d,face=facing(i,f);
 const k=b.kind,actor=i===b.actor,pass=b.reply==='slip',turn=1-Math.abs(face);
 const snap=win(t,-3.6,0,pass?1:1.5,pass?6:8);
 const wind=(cfg.delayed?win(t,-12,-8,-3,0):win(t,-7.5,-4.5,-3,0))*
  (cfg.windIn?.(b,f)??1);
 for(let j=0;j<2;j++){
  const sh=p.shoulders[j],pulse=Math.sin(f*.18+i+j);
  const long=!cfg.compact&&!i&&j===1;
  const width=long?27+3*pulse:i?j?17:11:j?15:12;
  let to=[p.head[0]+d*(width+pulse),p.head[1]+(long?8:j?2:1)+pulse];
  if(cfg.tv)to=[p.head[0]+d*((i?j?20:12:j?26:10)+pulse),p.head[1]+(j?(i?9:11):14)+pulse];
  if(!actor&&k==='calf'){
   to[1]+=3*pull;
  }else if(!actor&&reply==='guard'){
   to=R.mix(to,[aim[0]+b.dir*(j?3:5),aim[1]+(j?-3:2)],pull);
  }else if(!actor&&reply==='yield'){
   const open=win(t,-7,-1,4,10);
   to=R.mix(to,[sh[0]+d*(j?19:13),sh[1]+(isBody(b)?-5:k==='leapKick'?12:j?3:10)],open);
  }else if(actor&&kick(k)){
   to=R.mix(to,[sh[0]+d*(j?20:-6),sh[1]+(j?-7:25)],snap);
  }else if(actor&&j===b.hand){
   const up=k==='upper',loop=k==='hook',elbow=k==='elbow';
   // Shift the shoulder with the rib cage. The forearm never changes depth on release.
   sh[0]+=d*((j?3:elbow?18:13)*snap-(j?6:2)*wind);
   const hand=[aim[0],aim[1]];
   const out=t<=0?unit((t+4)/4)**(pass&&cfg.passEase?cfg.passEase:cfg.delayed?5:3.6):snap;
   if(!pass)to=R.mix(to,[sh[0]+d*(j?13:12),sh[1]+(up?18:loop?5:1)],wind);
   to=R.mix(to,hand,out);
   to[1]+=(up?11:loop?-5:0)*Math.sin(out*Math.PI);
   if(elbow)to=R.mix(to,[aim[0]-d*12,aim[1]-13],out);
  }
  if(cfg.tv&&pass&&actor&&j===b.hand){
   const fly=win(t,-8,-3,1,5);
   to[1]=lerp(to[1],i?60:65,fly);
   if(i)to[0]-=7*win(t,-6,-3,0,3);
  }
  const pole=[sh[0]-d*(to[1]-sh[1]),sh[1]+Math.max(9,d*(to[0]-sh[0]))];
  R.setFistExact(p,h,j,to,pole,.052);
  if(actor&&j===b.hand&&!kick(k)){
   const pt=(a,deg,len)=>R.local(a,d,deg)(len,0);
   const arm=R.dist(h.shoulders[j],h.elbows[j]),fore=R.dist(h.elbows[j],h.hands[j]);
   const coil=pass?0:wind;
   const top=k==='upper'?116:k==='hook'?152:133;
   const low=k==='upper'?-42:-78;
   const projected=pt(sh,top,arm);
   p.elbows[j]=R.mix(p.elbows[j],projected,coil);
   if(k==='elbow')p.elbows[j]=R.mix(p.elbows[j],aim,snap);
   p.hands[j]=R.mix(p.hands[j],pt(projected,low,fore),coil);
   if(k==='elbow')p.hands[j]=R.mix(p.hands[j],pt(p.elbows[j],-112,fore),snap);
  }
  if(turn){
   const center=p.hip[0]+(j?8:-8)*(i?-1:1);
   p.elbows[j]=R.mix(p.elbows[j],[center,sh[1]+15],turn);
   p.hands[j]=R.mix(p.hands[j],[center,p.head[1]+10],turn);
  }
 }
 R.syncAllWrists(p,h);
}
function tip(p,b){
 if(b.kind==='knee')return p.knees[0];
 if(kick(b.kind))return p.soles[0](4,2.3);
 if(b.kind==='elbow')return p.elbows[0];
 return p.fists[b.hand];
}
const planes=[
 [[1,5],[1,26],[1,32],[0,5],[0,26],[0,32]],
 [[0,5],[0,26],[0,32],[1,5],[1,26],[1,32]]
];
return function sample(R,home,f,response){
 const b=nearest(f),actor=b.actor,victim=1-actor,t=f-b.frame,reply=grade(b,response);
 const poses=home.map((h,i)=>body(R,h,i,f,response));
 const fixed=body(R,home[victim],victim,b.frame,'yield');
 const aim=target(R,fixed,b,reply);
 if(cfg.aim)cfg.aim(aim,fixed,b,reply);
 poses.forEach((p,i)=>{
  legs(R,p,home[i],i,f,b,aim,reply);
  gloves(R,p,home[i],i,f,b,aim,reply);
 });
 if(cfg.after)cfg.after(R,home,poses,f,response,b,aim,reply);
 const point=tip(poses[actor],b);
 // Only exchange the whole-actor plane in clear space, never while crossing.
 const layers=!cfg.cross?PAIR_PLANES:f>=84&&f<113?planes[1]:(f>=203&&f<261||f>=299&&f<333)?planes[0]:PAIR_PLANES;
 const clean=reply==='yield',strong=b.power===4;
 const im=clean&&strong&&t===0&&(cfg.flash??[119,218,418,467]).includes(b.frame);
 const accent=actor?'#ff9848':'#64e9ff';
 const rush={actor,b,t,dir:b.dir,accent,aim,reply,tip:point,weight:power(b),kick:kick(b.kind)};
 return {poses,layers:cfg.layers?.(f)??layers,point,src:f,hitVictim:victim,response:reply,screenContact:true,rush,trail:[],
  impactFrame:im?{phase:0,mode:'bw_invert',ink:'#0b101a',accent,rim:'#ffffff',cx:point[0],cy:point[1],dir:b.dir}:null};
};
}
export const rushPair=createRushTrack(track,events,{cross:true,wall:true});
