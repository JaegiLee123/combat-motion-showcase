// One moving clinch, keyed in 320×160 ring space. Actor 0 is always Prates.
// The first kick, the single leg, the lift and the post are one connected action.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';

const hit=(frame,actor,kind,power,hand,label,block=false)=>({
 frame,actor,kind,power,hand,label,dir:actor?-1:1,
 reply:block?'block':undefined,hold:block?1:power===4?4:2,
 sound:block?'block':kind==='slam'?'slam':undefined
});
const beats=[
 hit(20,1,'straight',2,1,'모랄레스 · 앞손으로 가드를 올린다',true),
 hit(48,0,'front',3,0,'모랄레스 · 앞차기를 팔로 받는다',true),
 hit(164,1,'slam',4,0,'모랄레스 · 방향을 꺾어 매트로'),
 hit(192,1,'pound',3,0,'프라치스 · 아래에서 막는 첫 손',true),
 hit(298,1,'elbow',3,0,'모랄레스 · 풀리는 순간 짧은 엘보'),
 hit(323,0,'straight',4,0,'프라치스 · 한 발 나오며 왼손'),
 hit(347,1,'straight',3,1,'모랄레스 · 거리를 되찾는 잽')
];
export const GRIP={
 id:'duel-pra-mor-night-02',ko:'⑦ 킥을 안고 철망까지',tier:6,
 ownerId:'carlos_prates',ownerKo:'카를로스 프라치스',count:384,beats,
 description:'앞차기가 잡혀 한 발로 밀린 프라치스. 모랄레스가 두 번째로 방향을 틀자 균형이 무너진다. 프라치스가 손을 짚고 일어날 때까지 이어지는 가상 공방.',
 poses:[[0,'오른손을 열어 두고 기다린다'],[34,'앞발에 힘을 빼는 프라치스'],
 [58,'발목을 감싼 채 전진'],[79,'남은 발 하나로 밀려난다'],[107,'등이 철망에 닿는다'],
 [121,'프라치스 · 발을 빼고 허리를 세운다'],[142,'모랄레스 · 다시 낮추고 허리를 묶는다'],
 [155,'지지발이 뜬다'],[209,'프라치스 · 팔을 밀어 공간을 연다'],[226,'손바닥을 매트에 고정'],
 [251,'철망에 등을 기대고 한쪽 발을 세운다'],[271,'두 발이 닿은 뒤에야 손을 뗀다'],
 [282,'먼저 물러서는 모랄레스'],[361,'두 걸음 떨어져 다시 정면으로'],
 ...beats.map(b=>[b.frame,b.label])].sort((a,b)=>a[0]-b[0]),
 foley:[[14,'dash',2,-1],[65,'dash',2,-1],[107,'fence',4,-1],[147,'dash',2,-1],
  [164,'land',4,-1],[226,'land',1,-1],[252,'fence',2,-1],[318,'dash',3,1],[342,'dash',2,-1]]
};

const max1=v=>Math.min(1,Math.max(0,v));
const blend=(x,y,u)=>x+(y-x)*u;
const ease=u=>u*u*(3-2*u);
const ramp=(f,a,b)=>ease(max1((f-a)/(b-a)));
const span=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const arc=(f,a,b)=>Math.sin(Math.PI*max1((f-a)/(b-a)));
const BOX=[[0,5],[1,5],[0,26],[1,26],[0,32],[1,32]];
const GRAB=[[1,5],[0,5],[0,26],[1,26],[0,32],[1,32]];
const feetToHands=[[1,5],[0,5],[0,26],[1,10],[1,16],[0,32],[1,32]];
const bank=[
 [0,111,227],[10,129,223],[20,130,190],[22,130,190],[30,115,196],[36,126,212],
 [46,145,196],[48,145,196],[50,145,196],[59,139,186],
 [77,101,149],[108,40,78],[151,56,83],[166,59,83],[232,43,86],[262,36,79],
 [277,39,79],[288,45,102],[298,49,87],[300,49,87],[309,33,102],[313,37,112],
 [323,58,111],[326,58,111],[335,86,164],[339,92,172],[347,91,150],[349,91,150],
 [358,69,169],[368,83,196],[376,97,221],[383,111,227]
];

const stand=createRushTrack(bank,beats.filter(b=>b.kind!=='slam'&&b.kind!=='pound'),{
 turns:[[999,1100],[999,1100]],flash:[323],delayed:true,compact:true,
 body(i,f,res,p){
  const fake=span(f,1,8,9,15),bob=span(f,25,31,34,42);
  p.rise+=(i?2.1:1.7)+Math.sin(f*.14+i)*.9;
  p.rise+=(i?6:1)*fake+(i?2:3)*bob;
  p.lean+=(i?10:-5)*fake+(i?-5:5)*bob;
  p.yaw+=(i?.26:-.24)*fake;
  return p;
 },
 after(R,h,ps,f,res,b){
  const free=1-span(f-b.frame,-11,-7,7,12);
  const [p,m]=ps;
  // Two clearly dissimilar high guards: right hand scouting, short jab twitch.
  knuckle(R,h[0],p,1,[p.head[0]+25,p.head[1]+7+2*Math.cos(f*.17)],free);
  knuckle(R,h[1],m,1,[m.head[0]-21-11*span(f,1,6,8,12),m.head[1]+6],free);
  // Enter the folded guard along a short arc. Target-space interpolation through
  // the shoulder would flip the two-link IK branch when the glove gets tucked.
  if(b.kind==='straight'&&b.actor===1&&f>=b.frame-11&&f<=b.frame-7){
   const t=ramp(f,b.frame-11,b.frame-7);
   fold(R,h[1],m,1,blend(45,133,t),blend(-56,-78,t));
  }
  if(f>=292&&f<=302){
   const e=span(f,292,298,300,307);
   fold(R,h[1],m,0,blend(133,-34,e),blend(-78,-132,e));
  }
 }
});

function fold(R,h,p,j,up,low){
 p.elbows[j]=R.local(p.shoulders[j],p.d,up)(R.dist(h.shoulders[j],h.elbows[j]),0);
 p.hands[j]=R.local(p.elbows[j],p.d,low)(R.dist(h.elbows[j],h.hands[j]),0);
 R.syncAllWrists(p,h);
}

// X sheet for the centre of each pelvis and the independent ribcage turn.
// [f, Prates x,y,tilt,twist, Morales x,y,tilt,twist].  Every plant has a separate exposure.
const roots=[
 [46,145,106,-20,-.20,196,109,3,.12],
 [50,145,106,-21,-.18,196,109,-3,.12],
 [55,144,108,-13,.06,196,113,12,.23],
 [61,142,103,-21,-.28,189,115,20,.38],
 [67,131,99,-19,-.34,178,111,22,.26],
 [73,116,111,-12,.17,163,114,16,-.16],
 [77,114,108,-21,.25,156,111,20,.07],
 [82,102,100,-13,-.27,144,109,13,-.34],
 [88,87,110,-20,.21,130,111,21,-.18],
 [92,86,108,-16,.21,127,113,21,.08],
 [99,62,101,-8,-.16,104,111,16,.41],
 [104,47,107,-16,.01,86,112,14,.13],
 [107,39,109,-12,.18,75,112,16,-.27],
 [111,41,112,-17,.26,77,108,4,-.11],
 [119,42,107,-7,-.13,80,114,21,.19],
 [126,45,109,7,-.17,90,113,23,.04],
 [134,49,112,4,.19,88,117,31,.14],
 [140,46,108,-3,.26,88,115,17,.34],
 [145,46,113,-9,.15,84,120,32,.45],
 [149,45,111,-8,-.21,76,119,36,.12],
 [153,49,99,-13,-.43,73,110,21,-.15],
 [156,55,94,-19,-.50,77,105,11,-.38],
 [159,62,97,-34,-.19,83,107,18,-.50],
 [161,63,104,-46,.16,83,112,20,-.24],
 [163,60,118,-68,.31,79,116,27,.03],
 [164,56,130,-82,.22,75,121,33,.17],
 [166,55,132,-79,.06,71,126,42,.23],
 [170,54,128,-69,-.09,72,119,23,.07],
 [176,55,129,-73,.06,74,121,26,.04],
 [182,55,130,-79,.13,73,119,10,.38],
 [188,56,129,-77,.19,75,117,-3,.59],
 [190,56,129,-73,.14,73,119,22,.25],
 [192,54,130,-79,-.07,69,123,39,-.23],
 [194,54,131,-80,-.11,69,124,41,-.29],
 [199,53,129,-73,-.17,73,121,24,.16],
 [205,52,128,-68,-.17,75,121,29,.06],
 [212,52,123,-62,.34,79,119,18,-.18],
 [218,51,129,-55,.31,86,119,21,-.37],
 [226,49,128,-40,.12,89,116,18,-.06],
 [234,42,124,-24,-.20,88,115,22,.26],
 [241,36,123,-13,-.33,82,116,24,.14],
 [247,35,120,-6,-.19,78,118,22,.05],
 [253,36,121,-12,-.01,78,120,31,-.24],
 [258,37,118,-4,.10,81,118,22,-.19],
 [265,37,111,6,.18,83,114,24,.18],
 [271,38,107,2,.04,81,110,15,.29],
 [278,40,110,7,-.15,84,109,2,.18],
 [282,42,109,2,-.24,90,108,-8,.09],
 [288,45,107,-4,-.13,102,109,-6,.16]
];
// Continuous slopes through a lift and the ballistic descent. Stop tangents at genuine reversals.
function keys(f,rows){
 let k=1;while(k<rows.length-1&&rows[k][0]<f)k++;
 const a=rows[k-1],b=rows[k],l=rows[k-2]||a,r=rows[k+1]||b,dt=b[0]-a[0];
 const t=max1((f-a[0])/dt),m=ease(t);
 const slope=(x,y,z,n)=>((z[n]-y[n])*(y[n]-x[n])<=0)?0:(z[n]-x[n])*dt/(z[0]-x[0]);
 return a.slice(1).map((value,j)=>blend(value,b[j+1],m)+t*(1-t)*((1-t)*slope(l,a,b,j+1)-t*slope(a,b,r,j+1)));
}
function knuckle(R,h,p,j,target,k=1){
 if(k<=0)return;
 const sh=p.shoulders[j],goal=R.mix(p.fists[j],target,k);
 const arm=R.dist(h.shoulders[j],h.elbows[j]),cuff=R.dist(h.elbows[j],h.hands[j]);
 const fore=cuff+R.dist(h.hands[j],h.fists[j]);
 const dx=(goal[0]-sh[0])*p.d,dy=goal[1]-sh[1];
 const span=Math.max(Math.abs(fore-arm)+.2,Math.min(arm+fore-.12,Math.hypot(dx,dy)));
 const a=Math.atan2(dy,dx),b=a+Math.acos((arm*arm+span*span-fore*fore)/(2*arm*span));
 p.elbows[j]=[sh[0]+p.d*arm*Math.cos(b),sh[1]+arm*Math.sin(b)];
 p.fists[j]=[sh[0]+p.d*span*Math.cos(a),sh[1]+span*Math.sin(a)];
 p.hands[j]=R.mix(p.elbows[j],p.fists[j],cuff/fore);
 p.fistAngles[j]=Math.atan2(p.fists[j][1]-p.elbows[j][1],p.d*(p.fists[j][0]-p.elbows[j][0]))/R.rad;
}
function pad(R,h,p,j,goal,angle){
 R.setSoleClean(p,j,goal,angle);
 const a=p.ankles[j],r=p.roots[j],lens=R.legLens(h),all=lens[0]+lens[1]-.06;
 const d=R.dist(a,r);
 if(d>all){
  R.setSoleClean(p,j,[goal[0]+(r[0]-a[0])*(1-all/d),goal[1]+(r[1]-a[1])*(1-all/d)],angle);
 }
 p.knees[j]=R.anatomicalBend(r,p.ankles[j],lens[0],lens[1],p.d);
}

// Independent foot plants. On the backwards hop the planted foot actually lifts, lands and compresses.
const pratesBack=[[47,134],[60,134],[73,108],[77,108],[88,78],[92,78],[105,31],[124,31],[133,37],[150,37],[155,44],[163,69],
 [165,69],[173,66],[197,66],[211,64],[222,56],[242,55],[249,30],[267,30],[279,30],[289,38]];
const moralesLead=[[47,178],[56,178],[67,160],[71,160],[80,132],[85,132],[94,105],[99,105],[107,61],[118,61],[126,69],[142,69],[150,55],[153,55],
 [162,83],[181,83],[192,75],[196,75],[205,85],[208,85],[221,71],[236,71],[245,60],[259,60],[268,65],[277,65],[287,82]];
const moralesBack=[[47,206],[61,206],[72,179],[76,179],[86,148],[90,148],[99,122],[102,122],[111,91],[120,91],[128,108],[141,108],[152,99],[167,99],[180,95],[197,95],[205,103],[218,103],[228,108],[241,108],[249,98],[269,98],[279,99],[288,116]];
function stride(f,stops,hh=6) {
 let i=1;
 while(i<stops.length-1&&f>stops[i][0])i++;
 const [s,x]=stops[i-1],[e,y]=stops[i],r=ramp(f,s,e);
 const a=x===y?0:arc(f,s,e);
 return [blend(x,y,r),140.4-hh*a,14*a];
}
function wrestle(R,h,s,f,res){
 const w=span(f,48,56,276,288);
 const q=keys(f,roots);
 const breath=span(f,110,121,140,145)+span(f,170,178,226,235)+span(f,243,253,271,277);
 const spin=span(f,148,159,169,178);
 const floor=span(f,163,164,218,248);
 const p=s.poses.map((base,i)=>{
  const [x,y,lean,yaw]=q.slice(i*4,i*4+4);
  const hip=R.mix(base.hip,[x,y+breath*.6*Math.sin(.47*f+i)],w);
  const delta=blend(base.lean-h[i].lean,lean,.99*w);
  const pitch=blend(base.pelvis-h[i].pelvis,i?6+.22*lean:.66*lean,w);
  const b=R.rigBody(h[i],hip,delta,{pelvisDelta:pitch,yaw:blend(base.hipYaw||0,yaw,w),headDelta:-delta*(i?.39:.19)});
  b.chestYaw=b.hipYaw=blend(base.hipYaw||0,yaw,w);
  // Keep the eyes on the other fighter while the belt line rotates underneath.
  b.headTurn=b.chestYaw*.46;
  b.frontLeg=b.frontArm=0;
  b.matContact=i?0:floor;b.grip=i?.94:.43;
  if(i&&f>54&&f<211)b.expression='fierce';
  const recoil=span(f,106,108,110,117)+span(f,163,165,168,178);
  if(!i&&recoil>.2){b.expression='hurt';b.hurt=.8*recoil;b.angle+=7*recoil}
  if(i&&f>205&&f<219)b.angle-=9*arc(f,205,219);
  return b;
 });
 const [a,m]=p,base=s.poses;
 const evade=res==='evade';
 const onMat=span(f,158,167,203,235);
 const bend=span(f,130,135,146,152);
 const heel=span(f,151,157,164,172);
 for(let j=0;j<2;j++){
  const sole=(i,pos,pitch)=>{
   const u=base[i].feet[j],v=base[i].soles[j](6,0),angle=Math.atan2(v[1]-u[1],base[i].d*(v[0]-u[0]))/R.rad;
   pad(R,h[i],p[i],j,R.mix(base[i].soles[j](4,2.3),pos,w),blend(angle,pitch,w));
  };
  const [x,y,alpha]=stride(f,j?moralesBack:moralesLead,6-2.9*span(f,201,206,223,230));
  sole(1,[x,y-(j?1.5:2.5)*onMat-(j&&evade?10*arc(f,49,57):0)],alpha+(j?32:47)*onMat+(j?22:11)*bend);
  if(j){
   const [x,y,r]=stride(f,pratesBack,9-5.25*span(f,235,242,250,256));
   sole(0,[x,blend(y,98+6*spin,heel)-arc(f,156,164)*6],r*(1-heel)+23*heel);
  }else{
   const hold=span(f,43,51,99,119);
   const free=span(f,98,105,107,118);
   const [freeX,freeY,freeAngle]=stride(f,[[45,170],[60,168],[69,140],[74,140],[83,111],[90,111],[100,76],[104,76],[114,61],
    [144,61],[153,73],[166,97],[178,97],[191,88],[209,88],[222,74],[230,74],[239,58],[268,58],[280,58],[288,66]]);
   const hungX=blend(freeX,a.hip[0]+33+3*Math.cos((f-57)*.21),hold);
   const hungY=blend(freeY,a.hip[1]-12-7*Math.sin(f*.21)-free*7,hold);
   const folded=span(f,148,157,160,172);
   const hl=span(f,179,186,197,207);
   const lo=evade?0:hold;
   sole(0,[blend(evade?freeX:hungX,a.hip[0]+37,folded),blend(evade?freeY:hungY,90,folded)-hl*16-2*onMat],
    blend(freeAngle,-58,lo)-31*folded-7*onMat);
  }
 }
 // The shin is solved before the two closing hands. Their shared socket is the actual ankle, not a screen landmark.
 const pin=span(f,49,55,101,119);
 const bind=span(f,97,116,169,183);
 const post=span(f,211,226,235,249);
 const wall=span(f,233,246,268,277);
 const clamp=span(f,239,251,265,279);
 const peel=span(f,197,208,214,225);
 const coil=span(f,174,183,189,192);
 const t=ramp(f,190,192)*(1-ramp(f,194,203));
 const b=span(f,164,172,192,222);
 const ride=span(f,161,169,199,225);
 const pressure=span(f,116,130,135,143);
 for(let j=0;j<2;j++){
  const poseA=base[0],poseB=base[1];
  let g=[a.head[0]+(j?23:11),a.head[1]+(j?7:11)];
  const jab=span(f,60,69,77,95);
  if(j)g=R.mix(g,[m.head[0]-10,m.head[1]+5],.87*jab);
  if(!j)g=R.mix(g,[a.hip[0]-18,a.hip[1]-4],span(f,94,103,111,119));
  g=R.mix(g,[m.shoulders[j][0]-(j?5:10),m.shoulders[j][1]-(j?5:-2)],bind);
  const shield=j?[a.head[0]+18,a.head[1]-11]:[a.head[0]+9,a.head[1]-16];
  g=R.mix(g,shield,b);
  g=R.mix(g,[m.shoulders[j][0]-7,m.shoulders[j][1]-3],peel);
  if(!j){
   g=R.mix(g,[22,141],post);
   g=R.mix(g,[12,108],wall);
   a.handGrip=[1-.8*(post+wall),.5];
  } else g=R.mix(g,[m.shoulders[1][0]-5,m.shoulders[1][1]],clamp);
  const wrap=R.mix(poseA.fists[j],g,w);
  if(!j){
   wrap[0]+=8*arc(f,48,56)+7*arc(f,215,224);
   wrap[1]+=6*arc(f,268,278);
  }
  knuckle(R,h[0],a,j,wrap);
  let palm=[m.head[0]-(j?16:8),m.head[1]+10];
  const catchAt=evade?[a.shoulders[1][0]+7,a.shoulders[1][1]]:[a.ankles[0][0]+(j?-8:6),a.ankles[0][1]+(j?6:-4)];
  palm=R.mix(palm,catchAt,pin);
  const torso=[a.hip[0]+(j?1:7),a.hip[1]-(j?1:8)-pressure*8];
  palm=R.mix(palm,torso,bind);
  const cradle=[a.hip[0]+(j?2:5),a.hip[1]-(j?1:8)];
  palm=R.mix(palm,cradle,spin);
  palm=R.mix(palm,j?[a.hip[0]+1,131]:[a.hip[0]-15,116],ride);
  if(!j){
   palm=R.mix(palm,[m.shoulders[j][0]+12,m.shoulders[j][1]-28],coil);
   const q=evade?[a.head[0]+24,134]:[a.head[0]+10,a.head[1]-18];
   palm=R.mix(palm,q,t);
  }
  palm=R.mix(palm,[a.shoulders[j][0]+(j?5:2),a.shoulders[j][1]+(j?10:7)],clamp);
  knuckle(R,h[1],m,j,R.mix(poseB.fists[j],palm,w));
 }
 s.poses=p;
 s.layers=f<54?BOX:f<158?GRAB:f<226?feetToHands:GRAB;
}

function raw(R,h,f,response){
 const scene=stand(R,h,f,response);
 if(f>48&&f<288)wrestle(R,h,scene,f,response);
 const b=beats.reduce((a,b)=>Math.abs(a.frame-f)<Math.abs(b.frame-f)?a:b);
 const {actor,dir,kind,hand,power}=b,ps=scene.poses,p=ps[actor],t=f-b.frame;
 const reply=response==='evade'?'evade':b.reply==='block'?'guard':response;
 const ground=kind==='slam',kick=kind==='front';
 const point=ground?[ps[0].hip[0]-9,137]:kick?p.soles[0](4,2.3):kind==='elbow'?p.elbows[hand]:p.fists[hand];
 const focus=.35*(ps[0].head[0]+ps[1].head[0])+.15*(ps[0].hip[0]+ps[1].hip[0]);
 const nearWall=span(f,58,109,299,339);
 const mat=span(f,147,167,214,268);
 const accent=actor?'#b995ff':'#78fbd0';
 scene.report={center:focus+nearWall*2,h:Math.round(120-8*nearWall-16*mat-8*span(f,177,190,195,206)+8*arc(f,145,164)-6*span(f,311,321,325,335)),timeline:f};
 const thump=span(f,104,107,108,114)-.5*arc(f,114,119);
 const post=span(f,238,246,266,278);
 scene.ga={f,cage:f<370,impact:f-164,
   hold:{lock:false,x:17,y:97,pull:-4.5*thump-1.4*post,strain:1.1*thump+post}};
 scene.point=point;scene.src=f;scene.response=reply;scene.hitVictim=1-actor;
 scene.rush={actor,b,t,dir,accent,aim:point,reply,tip:point,weight:power===4?1:power===3?.77:.57,kick,ground};
 if(scene.impactFrame)scene.impactFrame.accent=accent;
 return scene;
}
export function playGrip(data,looks,skill,f,response,R){
 const home=R.restPair(data,looks);
 const frame=raw(R,home,f,response);
 const t=frame.rush.t;
 if(t&&Math.abs(t)<=8)frame.point=frame.rush.aim=raw(R,home,f-t,response).point;
 return frame;
}
