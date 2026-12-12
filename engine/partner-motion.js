// Both rear arms stay behind the chests and both near arms stay in front.
// A change of initiative is never a reason to exchange depth planes.
export const PAIR_PLANES=[[0,5],[1,5],[1,26],[0,26],[1,32],[0,32]];
export function createPartnerSolver(rig){
const {mix,lerp,restPair,rigBody,setFistExact,setSoleClean,legLens,anatomicalBend,blendPosesClean}=rig;
const unit=n=>Math.max(0,Math.min(1,n));
function ramp(a,b,f){
 const q=unit((f-a)/(b-a));return q*q*(3-2*q);
}
const bell=(a,b,c,d,f)=>ramp(a,b,f)*(1-ramp(c,d,f));
const missedPunch=([,,,,mode,reply])=>['probe','cross','swing','rise','body'].includes(mode)&&(reply==='slip'||reply==='miss');
const contact=([,,,,mode,reply])=>mode&&mode!=='dip'&&mode!=='show'&&mode!=='touch'&&reply!=='miss'&&reply!=='slip';
function travel(keys,slot,f){
 const idx=slot+1, n=keys.findIndex(k=>k[0]>f);
 if(n<0)return {x:keys.at(-1)[idx],feet:[[0,0],[0,0]]};
 const prev=keys[n-1],next=keys[n],x0=prev[idx],dx=next[idx]-x0;
 // Let the rear boot take the weight before the front boot leaves the ground.
 const start=prev[0]+(['push','oblique','heel'].includes(prev[4])&&prev[3]===slot?11:prev[4]?4:0);
 const stop=next[0]-(['push','oblique','heel'].includes(next[4])&&next[3]===slot?12:next[4]?2:0);
 const steps=Math.max(1,Math.ceil(Math.abs(dx)/23));
 const phase=unit((f-start)/(stop-start))*steps, step=Math.min(steps-1,Math.floor(phase)),t=phase-step;
 const span=dx/steps, lead=span*(slot?-1:1)>=0?0:1;
 const x=x0+span*(step+ramp(0,1,t));
 const feet=[0,1].map(j=>{
  const u=unit((t-(j===lead?0:.5))*2);
  return [x0+span*(step+ramp(0,1,u))-x,Math.sin(Math.PI*u)*Math.min(5,Math.abs(span)*.5)];
 });
 return {x,feet};
}

// Stagger the helmet, shoulders and base on recoil. The line changes sides
// continuously and every step has a planted foot through the transfer.
function poseAt(home,keys,f,k,slot,strength,tie,style){
 const [when,,,actor,mode,reply]=k, a=f-when, self=slot===actor, d=home.d;
 const {x,feet}=travel(keys,slot,f);
 const breath=Math.sin(f*.13+slot*2),sway=Math.sin(f*.061+slot*4);
 const lead=mode==='probe'?bell(-15,-10,-6,0,a):bell(-16,-7,-6,-1,a)*strength;
 const drive=bell(-6,0,2,13,a)*strength;
 const hipsFirst=self&&mode&&mode!=='tie'&&mode!=='show'&&mode!=='dip'?bell(-9,-4,-1,10,a)*strength:0;
 const guard=bell(-12,-2,5,14,a)*strength,late=bell(.6,4,7,16,a)*strength;
 const hit=contact(k)&&!self&&mode!=='tie'?(reply==='block'?.74:1):0;
 // Plant first, then fold at the knees. Keep the head outside the arc until
 // the glove has started coming back. The hips trail the head on the pull.
 const read=!self&&style!==undefined&&missedPunch(k);
 const duck=read?bell(-9,-1,6,15,a)*strength:guard;
 const evade=!self&&reply==='slip'?duck:0, rock=!self&&reply==='miss'?duck:0;
 const sit=read?bell(-7,0,4,13,a)*strength:0;
 const tied=tie;
 const wind=self&&mode&&mode!=='tie'?lead:0;
 const shoot=self&&mode&&mode!=='tie'&&mode!=='dip'&&mode!=='show'?drive:0;
 const low=mode==='body'||mode==='dip'||mode==='rise';
 const push=['push','oblique','heel'].includes(mode);
 const long=style==='range',heavy=style==='pressure';
 const roll=heavy?(2.7*Math.sin(f*.127)+1.2*Math.cos(f*.22))*(1-tie):0;
 const spin=self&&mode==='heel'?bell(-19,-4,3,17,a)*1.42:0;
 const crouch=(heavy?2.6+.68*roll:long?-1.8:0)+wind*(low?6:2)+evade*(read?24:13)+rock*sit*2.1+(mode==='body'?shoot*5:0)+tied*(2+1.7*Math.sin(.161*f+slot*3));
 const lean=(long?-3:heavy?3+roll:0)+2.7*sway+wind*(mode==='dip'?10:low?(heavy?-22:-14):push?-4:mode==='probe'?-17:-25)+shoot*(push?-25:mode==='swing'?12:10)
    +evade*(read?20:12)-rock*(read?24:19)-hit*late*(mode==='body'?-18:26)+tied*(3+6*Math.sin(.12*f+slot*3));
 const hip=[x+d*(.7*roll+shoot*3.5-wind*6+hipsFirst*2-rock*3-sit*(evade?4.5:4)+evade*(read?3*ramp(0,6,a):0)-hit*late*7),home.hip[1]+.9*breath+crouch-1.2*shoot+hit*late*2];
 const p=rigBody(home,hip,lean,{pelvisDelta:lean*.22+hipsFirst*12,headDelta:-.42*lean-hit*bell(1,4,6,14,a)*17,
  yaw:spin||(.16*sway+(mode==='swing'?.95:.55)*wind-.69*shoot)});
 // Torso twist is not a full turn. Only the spinning heel exposes the back.
 if(!spin){p.turnAngle=0;p.chestYaw=Math.max(-.4,Math.min(.4,p.chestYaw||0))}
 if(spin){
  p.turnAngle=spin;p.chestYaw=spin;p.hipYaw=spin;
  p.d=d;
  p.frontLeg=0;
  const mid=mix(p.shoulders[0],p.shoulders[1],.5);
  const neck=rig.dist(mid,p.head);
  if(neck>15)p.head=mix(mid,p.head,15/neck);
  p.chin=rig.local(p.head,d,p.angle)(13*p.size.head,5*p.size.head);
 }
 if(long)p.grip=.68*(1-shoot);
 if(hit*late>.3){p.hurt=1;p.expression='hurt'}
 else if(shoot>.22||tied>.5)p.expression='fierce';
 for(let j=0;j<2;j++){
  const dx=home.soles[j](4,2.3)[0]-home.hip[0],[off,lift]=feet[j];
  setSoleClean(p,j,[x+off+dx*(long?.95:heavy?.76:.83),140.4-lift],lift*1.1);
  p.knees[j]=anatomicalBend(p.roots[j],p.ankles[j],...legLens(home),d);
 }
 return p;
}

function arms(p,base,op,f,mark,slot,tie,strength,style,line){
 const [when,,,actor,mode,reply]=mark,d=p.d,t=f-when,self=actor===slot;
 const jab=mode==='probe',contactHand=mode==='cross'||mode==='swing'||mode==='rise'||mode==='body';
 const speed=contactHand?-4:-5;
 // Hold the loaded arm relative to the rib cage. The hip starts before the glove.
 const jabTravel=[0,.08,.28,.52,.75,1];
 const i=unit((t+5)/5)*5,k=Math.min(4,Math.floor(i));
 // Keep the long counter compact until the last pair of exposures.
 const rate=line&&mode==='cross'&&style==='range'?[0,.08,.21,.38,.61,1]:contactHand&&!jab?[0,.14,.31,.51,.74,1]:jabTravel;
 const rollOut=lerp(rate[k],rate[k+1],i-k);
 const cock=(jab||contactHand&&(reply==='slip'||reply==='miss'))?ramp(-15,-10,t)*(1-rollOut):bell(-15,-9,speed,0,t)*strength,out=(line&&reply==='slip'?bell(-5,0,2,9,t):bell(-5,0,3,13,t))*strength,back=bell(-9,-2,3,14,t)*strength;
 const hand=mode==='cross'||mode==='rise'||mode==='body'?1:0;
 const kick=['push','oblique','heel'].includes(mode),low=mode==='body',loop=mode==='swing',up=mode==='rise';
 for(let j=0;j<2;j++){
  const s=p.shoulders[j],idle=Math.sin(f*.15+slot+j);
  let target=[p.head[0]+d*((j?9:17)+idle*1.4),p.head[1]+(j?0:4)+idle*1.6];
  if(style==='range'){
   const reset=line&&reply==='slip'&&self?bell(4,9,11,15,t)*strength:0;
   const pulse=2.5*Math.sin(f*.095)+1.4*Math.sin(f*.19+.1)-8*reset;
   target=[p.head[0]+d*(j?9:24+pulse),p.head[1]+(j?2:6+2*idle)];
  }else if(style==='pressure'){
   target=[p.head[0]+d*(j?9+idle:13+idle*2),p.head[1]+(j?-1:2)+idle];
  }
  if(self&&mode&&j===hand&&!kick&&mode!=='tie'&&mode!=='dip'){
   if(mode==='show')target=mix(target,[s[0]+d*35,s[1]-7],back);
   if(mode==='touch')target=mix(target,[op.head[0]-d*14,op.head[1]+4],back);
   if(mode!=='show'&&mode!=='touch'){
    const dodge=reply==='miss'||reply==='slip';
    const aim=line|| (low?[op.hip[0]-d*6,op.hip[1]-10]:dodge?[op.hip[0]-d*8,base.head[1]-6]:
      [op.head[0]-d*(reply==='block'?15:9),op.head[1]+1]);
    target=mix(target,aim,(contactHand||jab)&&t<0?bell(-9,-5,3,13,t)*strength:out);
    target[1]+=(line?(loop?-2:up?10:0):(loop?-11:up?10:0))*Math.sin(Math.PI*out);
    if(line&&!low)target[1]=Math.max(target[1],line[1]-2.5);
   }
  }else if(!self&&reply==='block'){
   const anchor=low||kick?[p.hip[0]+d*14,p.hip[1]-10]:[p.head[0]+d*11,p.head[1]];
   target=mix(target,[anchor[0]+d*3*j,anchor[1]+(j?-4:4)],back);
  }else if(self&&kick){
   target=mix(target,[s[0]+d*(j?14:18),s[1]+(j?-7:3)],out);
  }else if(self&&mode==='dip'){
   target=mix(target,[s[0]+d*21,s[1]+(j?1:7)],back);
  }
  if(tie)target=mix(target,[op.head[0]-d*(j?8:6),op.head[1]+(j?10:4)],tie);
  // Consistent bend side even when the elbow crosses the line of the wrist.
  if(j===1&&(!self||!contactHand)&&!tie){
   target[0]=s[0]+d*Math.max(10.5,d*(target[0]-s[0]));
  }
  const pole=[s[0]-d*(target[1]-s[1]),s[1]+d*(target[0]-s[0])];
  setFistExact(p,base,j,target,pole,.057);
  // Wind the two links independently, avoiding the zero-radius singularity
  // when a fist passes the shoulder on a short hook.
  if(cock>0&&self&&j===hand&&['rise','swing','body','probe','cross'].includes(mode)){
   const angle=(a,b)=>Math.atan2(b[1]-a[1],d*(b[0]-a[0]))/rig.rad;
   const arc=(u,v)=>u+rig.wrap180(v-u)*cock;
   const upper=arc(angle(s,p.elbows[j]),up?130:loop?155:jab?126:151);
   const lower=arc(p.fistAngles[j],up?-78:loop?-91:jab?-71:-80);
   const pt=(a,deg,len)=>rig.local(a,d,deg)(len,0);
   p.elbows[j]=pt(s,upper,rig.dist(base.shoulders[j],base.elbows[j]));
   p.hands[j]=pt(p.elbows[j],lower,rig.dist(base.elbows[j],base.hands[j]));
   p.fists[j]=pt(p.hands[j],lower,rig.dist(base.hands[j],base.fists[j]));
   p.fistAngles[j]=lower;
  }
 }
 if(self&&mode==='elbow'){
  const w=bell(-2,0,3,12,t)*strength, sh=p.shoulders[0];
  const coil=bell(-15,-9,-3,0,t)*strength;
  const twist=bell(-3,0,3,13,t)*strength;
  for(const pair of [p.shoulders,p.hands,p.fists,p.elbows])pair[0][0]+=d*(15*twist-10*coil);
  const to=[op.head[0]-d*(reply==='block'?13:9),op.head[1]+3];
  const r=rig.dist(base.shoulders[0],base.elbows[0]);
  const dot=rig.dist(sh,to),e=mix(sh,to,Math.min(1,r*1.08/dot));
  p.elbows[0]=mix(p.elbows[0],e,w);
  const angle=-112-19*bell(-6,1,3,12,t);
  const hand=rig.local(e,d,angle)(rig.dist(base.elbows[0],base.hands[0]),0);
  p.hands[0]=mix(p.hands[0],hand,w);
  rig.syncAllWrists(p,base);
  return p.elbows[0];
 }
 if(self&&kick&&t>=-12&&t<=11){
  const heel=mode==='heel';
  const foot=p.soles[0](4,2.3),coil=bell(-12,-7,4,11,t),extend=bell(heel?-3:-6,0,2,9,t);
  const aim=mode==='oblique'?[op.knees[0][0]-d*3,op.knees[0][1]-1]:
    [op.hip[0]-d*(reply==='block'?13:9),op.hip[1]-10];
  const span=Math.min(rig.dist(p.roots[0],aim),legLens(base).reduce((a,b)=>a+b,0)+6);
  const goal=mix(p.roots[0],aim,span/Math.max(.1,rig.dist(p.roots[0],aim)));
  const to=mix(mix(foot,[p.hip[0]+d*(heel?-9:20),p.hip[1]+(heel?18:11)],coil),style?goal:[p.hip[0]+d*39,p.hip[1]-7],extend);
  setSoleClean(p,0,to,-14*coil-46*extend);
  p.knees[0]=anatomicalBend(p.roots[0],p.ankles[0],...legLens(base),d);
  if(heel)p.knees[0]=mix(p.knees[0],mix(p.roots[0],p.ankles[0],.53),.82*extend);
 }
 return kick?p.soles[0](4,2.3):p.fists[hand];
}

return function partnerStudy(data,choices,drill,styles=[]){
 const home=restPair(data,choices);
 return (c,f)=>{
  if(f>=c.cut)return drill(c.end,f-c.cut);
  // Give the strongest glove contacts a readable exposure. Catch up in
  // recovery, retaining the original clock and planted feet at the next cue.
  for(const [at,,power] of c.beats){
   if(power<.8||f<=at||f>at+9)continue;
   if(!styles.length)f-=2*bell(at,at+2,at+2,at+9,f);
  }
  const keys=c.marks, mark=keys.reduce((a,b)=>Math.abs(a[0]-f)<Math.abs(b[0]-f)?a:b);
  const actor=mark[3]??0, idx=keys.indexOf(mark);
  const side=keys[idx+(f<mark[0]?-1:1)];
  const radius=side?Math.abs(mark[0]-side[0])*.5:20;
  const strength=mark[4]==='heel'?1:1-ramp(radius-6,radius,Math.abs(mark[0]-f));
  const tie=keys.reduce((v,k,i)=>k[4]!=='tie'?v:Math.max(v,
   bell(k[0]-16,k[0]-1,keys[i+1]?.[4]==='tie'?keys[i+1][0]:k[0]+5,
    keys[i+1]?.[4]==='tie'?keys[i+1][0]+1:k[0]+18,f)),0);
  const poses=home.map((h,i)=>poseAt(h,keys,f,mark,i,strength,tie,styles[i]));
  // Commit to the undodged position at the strike cue, independent of the
  // sampled frame. Seeking backwards gives the same path as forward play.
  let line;
  if(styles.length&&missedPunch(mark)){
   const r=1-actor,d=home[actor].d;
   const upright=poseAt(home[r],keys,mark[0],mark.slice(0,4),r,1,tie,styles[r]);
   line=mark[4]==='body'?[upright.hip[0]-d*8,upright.hip[1]-10]:
    [upright.head[0]-d*(mark[5]==='slip'?2:7),upright.head[1]+(mark[4]==='rise'?5:mark[5]==='slip'?1:2.5)];
  }
  const points=poses.map((p,i)=>arms(p,home[i],poses[1-i],f,mark,i,tie,strength,styles[i],line));
  if(c.end&&f>=c.cut-15){
   const landing=drill(c.end,0).poses;
   for(let i=0;i<2;i++){
    const a=poses[i],b=landing[i],u=ramp(c.cut-15,c.cut,f);
    const p=blendPosesClean(a,b,u,home[i]);
    for(let j=0;j<2;j++){
     const l=a.soles[j](4,2.3),r=b.soles[j](4,2.3);
     if(Math.abs(r[0]-l[0])<3)continue;
     const start=c.cut-15+j*7, t=ramp(start,start+8,f);
     const pt=mix(l,r,t);pt[1]-=4.5*Math.sin(Math.PI*t);
     setSoleClean(p,j,pt,0);
     p.knees[j]=anatomicalBend(p.roots[j],p.ankles[j],...legLens(home[i]),p.d);
    }
    poses[i]=p;
   }
  }
  const layers=PAIR_PLANES;
  return {poses,layers,point:points[actor],src:f,hitVictim:1-actor};
 };
}

}
