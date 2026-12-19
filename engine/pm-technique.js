import {kickPlan,impactBody,impactPose,impactLayers,legContact} from './pm-impact-pose.js?v=20261219_224021_gemini';
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const gate=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
const add=(p,dx,dy)=>[p[0]+dx,p[1]+dy];
const lerp=(a,b,t)=>a+(b-a)*t;
const at=(p,ref,x,y)=>add(ref,p.d*x,y);
const walk=(rows,f)=>{
 let k=rows.findIndex(x=>x[0]>=f);
 if(k===0)return rows[0].slice(1);
 if(k<0)return rows[rows.length-1].slice(1);
 const a=rows[k-1],b=rows[k],w=ease(f,a[0],b[0]);
 return a.slice(1).map((x,j)=>lerp(x,b[j+1],w));
};
const allFront=i=>[[1-i,5],[1-i,26],[1-i,32],[i,5],[i,26],[i,32]];

// Solve forearm and glove on one ray. The elbow keeps the same bend sign while
// the fist wraps around behind the shoulder and then crosses the face.
function aimGlove(R,h,p,j,x,w=1){
 if(w<=0)return;
 const sh=p.shoulders[j],g=R.mix(p.fists[j],x,w);
 const L=R.dist(h.shoulders[j],h.elbows[j]),M=R.dist(h.elbows[j],h.hands[j]),N=R.dist(h.hands[j],h.fists[j]);
 const rad=Math.min(L+M+N-.3,Math.max(11,R.dist(g,sh)));
 const a=Math.atan2(g[1]-sh[1],p.d*(g[0]-sh[0]));
 const turn=Math.acos(Math.max(-1,Math.min(1,(L*L+rad*rad-(M+N)**2)/(2*L*rad))));
 const e=p.elbows[j]=at(p,sh,L*Math.cos(a+turn),L*Math.sin(a+turn));
 const tip=p.fists[j]=at(p,sh,rad*Math.cos(a),rad*Math.sin(a));
 p.hands[j]=R.mix(e,tip,M/(M+N));
 p.fistAngles[j]=Math.atan2(tip[1]-e[1],p.d*(tip[0]-e[0]))/R.rad;
}
function pad(R,h,p,j,g,pitch=0){
 R.setSoleClean(p,j,g,pitch);
 const [th,sh]=R.legLens(h);
 p.knees[j]=R.anatomicalBend(p.roots[j],p.ankles[j],th,sh,p.d);
}
function foot(R,h,p,j,g,pitch,w){
 if(w<=0)return;
 const a=p.soles[j](0,0),z=p.soles[j](5,0);
 pad(R,h,p,j,R.mix(p.soles[j](4,2.3),g,w),lerp(Math.atan2(z[1]-a[1],p.d*(z[0]-a[0]))/R.rad,pitch,w));
}
function pivot(R,h,p,x,t){
 const w=gate(t,-13,-8,6,13);
 if(!w)return;
 const g=R.mix(p.soles[1](4,2.3),[x,140.4],w);
 const step=Math.sin(Math.PI*w);
 g[1]-=5.4*step;
 pad(R,h,p,1,g,step*9);
}
function shell(R,h,p,alpha,low=0){
 // One glove at the temple, one in front of the cheek. The low elbow closes first.
 aimGlove(R,h,p,0,at(p,p.head,9,-3+low*10),alpha);
 aimGlove(R,h,p,1,at(p,p.head,16,1+low*6),alpha);
}
// At profile reversal solving both arms from the new facing alone can move
// the elbow across the ribs in a single drawing. Carry the upper arm through
// vertical, then the forearm, in stage space. All link lengths stay fixed.
function turnGuard(R,h,p,j,t,initial){
 const w=gate(t,-6,-2,2,6);
 if(!w)return;
 const side=initial*(1-2*ease(t,-3.5,3.5));
 const sh=p.shoulders[j],e=p.elbows[j],g=p.fists[j];
 const L=R.dist(h.shoulders[j],h.elbows[j]),M=R.dist(h.elbows[j],h.hands[j]),N=R.dist(h.hands[j],h.fists[j]);
 const cross=(a,b)=>a+w*Math.atan2(Math.sin(b-a),Math.cos(b-a));
 const arm=cross(Math.atan2(e[1]-sh[1],e[0]-sh[0]),Math.PI/2-side*(j?.41:-.34));
 const hand=cross(Math.atan2(g[1]-e[1],g[0]-e[0]),-Math.PI/2+side*(j?.43:1.01));
 const mid=(p.shoulders[0][0]+p.shoulders[1][0])*.5;
 const shoulder=p.shoulders[j]=[lerp(sh[0],mid+(j?7:-7)*side,w),sh[1]];
 const elbow=p.elbows[j]=add(shoulder,L*Math.cos(arm),L*Math.sin(arm));
 const tip=p.fists[j]=add(elbow,(M+N)*Math.cos(hand),(M+N)*Math.sin(hand));
 p.hands[j]=R.mix(elbow,tip,M/(M+N));
 p.fistAngles[j]=Math.atan2(tip[1]-elbow[1],p.d*(tip[0]-elbow[0]))/R.rad;
}
function wide(R,h,p,b,t,aim,reply){
 if(t< -15||t>15)return;
 const j=b.hand,sh=p.shoulders[j],open=gate(t,-15,-11,11,15);
 const coil=gate(t,-15,-10,-8,-1),blast=gate(t,-8,0,3,12);
 const miss=reply==='evade';
 const closure=miss?1.05:reply==='guard'?.31:.68;
 // Set the far shoulder first, then carry the glove on the descending arc.
 sh[0]+=p.d*((j?4:2)*blast-3*coil);
 const limit=R.dist(h.shoulders[j],h.elbows[j])+R.dist(h.elbows[j],h.hands[j])+R.dist(h.hands[j],h.fists[j])-.4;
 const strike=Math.atan2(aim[1]-sh[1],p.d*(aim[0]-sh[0]));
 const dist=Math.min(limit,R.dist(aim,sh));
 const [angle,radius]=walk([[-15,-.51,19],[-12,-1.47,20],[-11,-2.29,25],[-10,-2.88,27],[-9,-3.11,29],
  [-8,-3,31],[-7,-2.79,limit*.84],[-6,-2.54,limit*.93],[-5,-2.21,limit*.98],
  [-4,-1.90,limit],[-3,-1.6,limit],[-2,-1.29,limit*.93],
  [-1,-.73+.38*strike,lerp(dist,limit,.52)],[0,strike,dist],
  [1,strike,dist],[4,miss?-.49:strike+closure,limit*.8],[8,closure,26],[12,.98,17],[15,-.05,18]],t);
 let g=at(p,sh,Math.cos(angle)*radius,Math.sin(angle)*radius);
 if(miss&&t>=0&&t<=8){
  // Carry a missed hook past the crown before bringing the elbow down.
  const u=ease(t,0,6);
  g=[lerp(aim[0],sh[0]+p.d*13,u),lerp(aim[1],sh[1]-16,u)-5*Math.sin(Math.PI*u)];
  g=R.mix(g,at(p,sh,Math.cos(angle)*radius,Math.sin(angle)*radius),ease(t,4,8));
 }
 aimGlove(R,h,p,j,g,open);
 aimGlove(R,h,p,1-j,at(p,p.head,12,5+blast*9),gate(t,-13,-7,5,12));
}
function react(row,i,f,response,v){
 const n=row.n;
 const breath=Math.sin(f*.136+i)+.44*Math.sin(f*.231+2*i);
 v.rise+=1.67+breath*(i?1.46:.77);v.lean+=i?2.35*breath:-1.5;
 v.yaw+=.12*Math.sin(.12*f);
 for(const b of row.events){
  const t=f-b.frame;if(Math.abs(t)>23)continue;
  if(b.extra==='wind'){
   const load=gate(t,-15,-10,-8,-1),release=gate(t,-8,0,2,12);
   if(i===1){
    v.yaw+=(b.hand?-1:1)*(.8*load-.71*release);
    v.lean+=6*load+10*release+9*gate(t,1,5,7,12);
    v.rise+=4.7*load-1.7*release;
    v.head-=13*load+5*release;
   }else if(b.reply==='slip'){
    v.lean+=24*gate(t,-10,-2,6,13);v.rise-=2*gate(t,-10,-1,6,12);
   }
  }

 }
 if((n===7||row.finish)&&i){
  const load=row.finish?gate(f,58,70,208,221):gate(f,32,43,169,177);
  v.lean=lerp(v.lean,9+breath*.7,load);
  v.rise=lerp(v.rise,4+breath*.38,load);
  v.head+=4*load;
  for(const at of row.finish?[80,106,132]:[52,79,106]){
   const recoil=gate(f,at,at+3,at+4,at+10);
   v.lean-=6*recoil;v.rise+=2*recoil;
  }
  const dip=row.finish?gate(f,209,219,224,231):gate(f,168,177,190,201);
  v.rise-=2.4*dip+(row.finish?0:2*gate(f,200,202,205,211));
  v.lean+=21*dip+(row.finish?0:14*gate(f,186,191,196,202));
  v.head-=dip*9;
 }
 if(row.finish){
  const {at,hero,land}=row.finish;
  if(i){
   if(n===11){
    const enter=gate(f,220,229,235,240);
    const coil=gate(f,222,229,235,238);
    v.lean+=enter*12+coil*3;
    v.rise+=enter*10-coil*5.2;v.yaw+=enter*.42;
   }else{
    // Hold the base. The head crosses the future line of the knee first,
    // then rolls back onto the rear hip instead of flying out of the shot.
    const feint=gate(f,219,232,233,238),wait=gate(f,233,239,241,250);
    v.lean=lerp(lerp(v.lean,33,feint),-26,wait);
    v.rise=lerp(lerp(v.rise,8,feint),5.2,wait);
    v.yaw+=.36*feint-.39*wait;v.head+=3*feint-6*wait;
   }
  }else{
   v.lean-=13*gate(f,199,210,215,224);
   v.yaw+=.44*gate(f,198,207,217,226);
   if(n===12)v.lean+=14*gate(f,241,250,255,265);
  }
  if(response==='yield'&&i!==hero&&f>=at){
   const loss=ease(f,at,at+5),drop=ease(f,at+5,at+11);
   v.lean=lerp(v.lean,hero?-32:-36,loss);
   v.rise=lerp(v.rise,hero?1:0,loss)+drop*5;
   v.head=lerp(v.head,-17,loss)+drop*4;
   v.yaw+=loss*(hero?-.42:.06);
  }
  if(response==='yield'&&i===hero){
   const gaze=ease(f,at+13,at+34);
   v.head+=gaze*(14-11*ease(f,land+11,land+38));
   v.lean+=gaze*(5-10*ease(f,land,land+39));
   v.rise+=gaze*1.25;
  }
 }
 if(n===10&&!i){
  const jump=gate(f,456,462,464,471);
  v.rise+=6*gate(f,449,454,456,461)-12*jump;v.lean-=11*jump;v.yaw-=.77*jump;
 }
 if(n===8&&!i){
  const hip=gate(f,411,420,423,431);v.yaw-=hip*.84;v.lean-=hip*5;
 }
 if(n===10)for(const [at,j] of row.crosses){
  const dive=gate(f,at-8,at-1,at+6,at+14);
  v.rise+=dive*(i===j?-5:-2);v.lean+=dive*(i===j?10:0);v.head-=dive*(i===j?5:0);
 }
 return impactBody(row.kicks,i,f,response,v);
}
function pose(row,R,home,pp,f,res,b,aim,reply){
 const t=f-b.frame,[p,m]=pp,n=row.n;
 for(const [at,x]of row.pins)pivot(R,home[0],p,x,f-at);
 if(b.extra==='wind')wide(R,home[1],m,b,t,aim,reply);
 if(row.finish){
  const {at:hit,hero,fall}=row.finish;
  const load=gate(f,58,70,207,222);
  shell(R,home[1],m,load,gate(f,90,99,109,119));
  if(load>.5)m.expression='fierce';
  const fake=gate(f,198,209,212,222);
  foot(R,home[0],p,0,at(p,p.hip,18,18),32,fake);
  aimGlove(R,home[0],p,1,at(p,p.head,30,3),fake);
  const enter=gate(f,208,219,221,228);
  aimGlove(R,home[1],m,0,at(m,m.hip,12,-5),enter);
  aimGlove(R,home[1],m,1,at(m,m.head,16,6),enter);
  const action=gate(f,220,229,240,249);
  if(n===11){
   aimGlove(R,home[1],m,0,at(m,m.head,11,8),action);
   aimGlove(R,home[1],m,1,at(m,m.head,18,6),action);
  }else{
   shell(R,home[1],m,action);
   aimGlove(R,home[1],m,1,at(m,m.head,24,9),gate(f,224,230,233,239));
  }
  aimGlove(R,home[0],p,0,at(p,p.head,10,8),action);
  aimGlove(R,home[0],p,1,at(p,p.head,23,1),action);
  if(f>hit&&res==='yield'){
   const v=pp[hero],z=pp[1-hero],toss=ease(f,hit+2,fall),guard=ease(f,hit+17,hit+54);
   if(f>=hit+3){z.hurt=1;z.expression='hurt'}
   for(let j=0;j<2;j++){
    aimGlove(R,home[1-hero],z,j,at(z,z.hip,j?17:7,j?-7:3),toss);
    aimGlove(R,home[hero],v,j,at(v,v.hip,(j?19:5)+4*Math.sin(f*.147+j),j?2:9),guard);
   }
  }
 }
 if(n===6){
  const tease=gate(f,19,32,35,43)+gate(f,90,105,150,163);
  aimGlove(R,home[0],p,1,at(p,p.head,33,5),tease);
  if(tease>.7)p.expression='fierce';
  const stranded=gate(f,54,62,68,77);
  aimGlove(R,home[1],m,1,at(m,m.head,32,10),stranded);
 }
 if(n===7){
  const lock=gate(f,31,43,164,177);
  shell(R,home[1],m,lock,gate(f,65,75,84,95));
  if(lock>.3)m.expression='fierce';
  const under=gate(f,168,176,189,198);
  aimGlove(R,home[1],m,0,at(m,m.hip,11,-5),under);
  aimGlove(R,home[1],m,1,at(m,m.head,13,8),under);
  if(f>=175&&f<=192){
   const arm=walk([[175,165,73],[181,197,73],[182,197,73],[184,186,72],[186,164,72],[188,143,78],[192,118,84]],f);
   aimGlove(R,home[0],p,0,arm,gate(f,175,181,188,192));
  }
  aimGlove(R,home[1],m,0,at(m,m.hip,9,2),gate(f,188,194,197,201));
 }
 if(n===8){
  for(const [i,j,x,a,z] of [[0,0,211,132,193],[0,1,189,133,192],[1,0,221,128,211],[1,1,246,131,213]]){
   const u=gate(f,a,a+7,z,z+6);
   const lift=Math.sin(Math.PI*u);
   foot(R,home[i],pp[i],j,[x,140.4-6*lift],lift*8,u);
  }
  if(f>=143&&f<209){p.expression='fierce';m.expression='fierce'}
 }
 if(n===9){
  const wind=gate(f,138,150,193,201);
  aimGlove(R,home[1],m,0,at(m,m.hip,6,-2),wind);
  aimGlove(R,home[1],m,1,at(m,m.head,26,9),wind);
  if(wind>.4)m.expression='fierce';
 }
 if(n===10&&f>401&&f<410){
  const u=gate(f,401,405,406,410),g=p.soles[0](4,2.3);
  pad(R,home[0],p,0,[g[0],g[1]-6*u],u*9);
 }
 if(n===10&&f>=455&&f<=473){
  const hop=gate(f,455,462,464,473);
  foot(R,home[0],p,1,at(p,p.hip,-18,29),23,hop);
  aimGlove(R,home[0],p,0,at(p,p.head,9,7),hop);
  aimGlove(R,home[0],p,1,at(p,p.head,25,8),hop);
 }
 if(b.extra==='round'&&Math.abs(t)<=12){
  const open=gate(t,-11,-6,3,12),snap=gate(t,-5,0,2,9);
  const curl=at(p,p.hip,5,11);
  foot(R,home[0],p,0,R.mix(curl,aim,snap),37-88*snap,open);
  aimGlove(R,home[0],p,0,at(p,p.head,12,6),open);
 }
 // Keep a folding forearm in front of the shoulder before the backswing.
 // A short, downward-pointing elbow drawing bridges the two IK branches.
 if((row.finish&&b.frame===132)||(n===6&&b.frame===302)||(n===8&&b.frame===279)){
  const v=pp[b.actor],j=b.hand;
  const [x,y]=walk([[-11,14,-3],[-10,11,-6],[-9,6,-10],[-8,-4,-15],[-7,-6,-15]],t);
  aimGlove(R,home[b.actor],v,j,at(v,v.shoulders[j],x,y),gate(t,-11,-10,-8,-7));
 }
 // The raised leg occludes the far glove on the way in, not after the release.
 for(const [i,q] of pp.entries())for(let j=0;j<2;j++){
  if(!(i===1&&b.extra==='wind'&&j===b.hand&&t>=-11&&t<=11))
    aimGlove(R,home[i],q,j,q.fists[j]);
  if(row.turns)for(const [index,at] of row.turns[i].entries())
    turnGuard(R,home[i],q,j,f-at,(i?-1:1)*(index?-1:1));
 }
 impactPose(row.kicks,R,home,pp,f,res,b,reply);
}
export function buildPlay(row){
 const dir=f=>row.n===10&&f>123&&f<409?-1:1;
 const events=row.events=row.cues.map(([frame,actor,kind,power,hand,label,answer,extra])=>{
  const reply=answer==='empty'?'pull':answer||undefined;
  return {frame,actor,kind,power,hand,label,reply,extra,hold:reply?1:power===4?3:2,
   dir:dir(frame)*(actor?-1:1),sound:reply==='block'?'block':undefined};
 });
 row.kicks=kickPlan(events,row.route,row.n);
 row.pins=events.filter(e=>!e.actor&&e.kind==='front')
  .map(e=>[e.frame,row.route.find(r=>r[0]===e.frame)[1]-e.dir*11]);
 const pass=(i,f)=>(row.crosses||[]).reduce((v,[at,who])=>v+(i===who?1:-1)*gate(f,at-9,at-1,at+14,at+21),0);
 const sample=createRushTrack(row.route,events,{
  turns:row.turns||[[5000,6000],[5000,6000]],delayed:true,compact:true,tv:true,flash:row.flash,passEase:2.55,
  pivotIndex:f=>f<250?0:1,passing:f=>Math.abs(pass(0,f))>.14,
  lane:(i,f)=>4.2*pass(i,f),
  layers:f=>Math.abs(pass(0,f))>0?allFront(pass(0,f)>0?0:1):row.n===8&&f>115&&f<245?[[0,5],[1,5],[1,26],[1,32],[0,26],[0,32]]:PAIR_PLANES,
  windIn(b,f){
   const prev=events[events.indexOf(b)-1];
   if(!prev)return 1;
   const start=Math.floor((prev.frame+b.frame)/2);
   return ease(f,start,Math.min(start+5,b.frame-3));
  },
  body:(i,f,res,v)=>react(row,i,f,res,v),
  aim(a,p,b,reply){
   if(b.kind==='calf'){a[0]=p.hip[0]-b.dir*17;a[1]=133}
   if(b.kind==='knee'){a[0]=p.hip[0]-b.dir*9;a[1]=p.hip[1]-(b.extra==='spear'?22:11)}
   if(b.reply==='slip'){
    a[1]=b.actor?71:72;
    if(row.n===7)a[0]=197;
    else if(row.n===10)a[0]=b.actor?91:254;
    else a[0]=p.hip[0]-b.dir*9;
   }
  },
  after:(...args)=>pose(row,...args)
 });
 const skill={id:'duel-pra-mor-night-'+String(row.n).padStart(2,'0'),ownerId:'carlos_prates',ownerKo:'프라치스 × 모랄레스',
  ko:row.title,description:row.note,count:row.route[row.route.length-1][0]+1,tier:6,foley:row.foley,special:row.cut,
  poses:[...row.beats,...events.map(b=>[b.frame,b.label])].sort((a,b)=>a[0]-b[0]),
  // Keep a missed leg's key drawings available to the display scheduler,
  // but never put it on the list that triggers stops or impact sounds.
  legPasses:row.kicks.filter(k=>k.b.reply==='pull').map(k=>k.b),
  beats:events.filter(b=>!['pull','slip'].includes(b.reply))};
 function draw(R,h,f,res){
  f=Math.min(skill.count-1,Math.max(0,f));
  const s=impactLayers(sample(R,h,f,res),row.kicks,f),q=s.rush;
  if(row.finish&&res==='yield'){
   const {hero,fall,land,preset}=row.finish;
   s.pmFinish=row.finish;
   if(f>=fall){
    const z=1-hero;
    s.poses[z]=buildKoCollapsePose(h[z],sample(R,h,fall,res).poses[z],f,fall,land,R,preset);
   }
  }
  const [center,height]=walk(row.cam,f);
  s.report={center,h:Math.round(height)};
  if(row.cut)s.pmCut=row.cut;
  // When the target is at the reach limit the rig may shorten the aim.
  // Keep the effect on the contact drawing all the way through recoil.
  if(q.t>=-2&&q.t<17&&q.reply!=='evade'){
   const origin=q.t?sample(R,h,q.b.frame,res):s;
   const tip=origin.rush.tip;
   s.point=q.aim=tip;
   legContact(s,origin);
   if(s.impactFrame)Object.assign(s.impactFrame,{cx:s.point[0],cy:s.point[1]});
  }
  return s;
 }
 return {skill,draw};
}
