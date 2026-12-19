import {clamp} from './build.js?v=20261219_224021_gemini';

const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const step=(f,a,b)=>smooth((f-a)/Math.max(.001,b-a));
const lerp=(a,b,t)=>a+(b-a)*t;
const originalPitch=(sole,d)=>{
 const a=sole(0,0),b=sole(6,0);
 return Math.atan2(b[1]-a[1],(b[0]-a[0])*d)*180/Math.PI;
};
function sampleTrack(track,f){
 let pos=track.home;
 for(const swing of track.swings){
  if(f<swing.a)break;
  if(f>=swing.b){pos=swing.to;continue;}
  const t=clamp((f-swing.a)/(swing.b-swing.a),0,1),u=smooth(t);
  // Lift off before translating; arrive above the destination, then stamp into the mat.
  const progress=smooth(clamp((t-.12)/.76,0,1));
  const arc=Math.sin(Math.PI*t);
  return {x:lerp(swing.from.x,swing.to.x,progress),y:lerp(swing.from.y,swing.to.y,u)-swing.lift*arc,
   pitch:lerp(swing.from.pitch,swing.to.pitch,u)-swing.lift*1.3*Math.sin(2*Math.PI*t)};
 }
 return pos;
}
function swingFoot(track,a,b,to,lift){
 a=Math.max(a,track.swings.at(-1)?.b??0);
 if(b-a<.7)return;
 const from=sampleTrack(track,a);
 if(Math.abs(from.x-to.x)+Math.abs(from.y-to.y)+Math.abs(from.pitch-to.pitch)<.12)return;
 track.swings.push({a,b,from,to,lift});
}
function blendKeys(keys,f){
 let previous=keys[0];
 for(let i=1;i<keys.length;i++){
  const next=keys[i];
  if(f<next.f)return lerp(previous.x,next.x,step(f,previous.f,next.f));
  previous=next;
 }
 return previous.x;
}
export function footwork(base,skill,actions,rival){
 const lastFrame=skill.count-1,first=actions[0],last=actions.at(-1);
 const keepGround=first.beat.routeInk!==undefined;
 // Finish the receiver's visible weight change before the first retreating step.
 const recoverFooting=['low','oblique'].includes(last.beat.kind)?10:last.beat.kind==='body'?7:2;
 // A close-range clip begins one deliberate step outside its working distance.
 const opening=actions.find(q=>q.zone);
 const seat=0;
 // Meet the incoming kick on the opening check, before the return kick's beat.
 const incoming=first.beat.kind==='check';
 const meet=first.entry??(opening?clamp(opening.goal*.44,0,25):0);
 for(const q of actions)if(q.zone)q.goal-=meet;
 let previous=seat;
 for(let i=0;i<actions.length;i++){
  const q=actions[i],b=q.beat;
  if(!q.zone)q.goal=previous+q.travel;
  else{
   // Tuck an extended arm a little if the next beat stays in the pocket.
   const next=actions[i+1];
   if(next?.zone&&q.fold)q.goal+=clamp((next.goal-q.goal)*.84,0,q.fold);
   if(i&&actions[i-1].hand&&q.hand)q.goal+=clamp(actions[i-1].goal-q.goal,0,q.fold);
  }
  const prev=actions[i-1],next=actions[i+1],anchor=prev?prev.beat.frame+prev.beat.hold:0;
  const release=b.frame+b.hold,until=next?next.beat.frame:lastFrame;
  q.anchor=anchor;q.release=release;
  q.launch=lerp(anchor,b.frame,!prev && q.knee ? .58 : prev?.active!=null ? .47 : .51);
  q.land=lerp(release,until,next?.active!=null ? 0.37:.41);
  if(next?.beat.turn)q.land=next.beat.turn.plant??Math.min(q.land,next.beat.turn.start);
  if(b.turn)q.launch=b.turn.pivot??b.turn.start;
  if(i===actions.length-1)q.land=Math.min(q.land,release+15);
  q.gather=prev?.land??0;
  previous=q.goal;
 }
 // Share the change from shin range to glove range between the two fighters.
 // The kicker can settle over the landing foot while the receiver takes a retreating step.
 const kickToHand=skill.id==='kick-cross'||skill.id==='switchblade';
 const retreat=kickToHand?Math.min(22*rival.size.leg,Math.max(0,first.goal-last.goal)*.64):0;
 last.goal+=retreat;
 const keys=[{f:0,x:seat}];
 for(const q of actions){
  const b=q.beat,reach=(q.knee||q.air) ? .82 : .91;
  const arrived=retreat&&b.turn?(b.turn.plant??b.turn.pivot):lerp(q.anchor,b.frame,reach);
  keys.push({f:arrived,x:q.goal},{f:q.release,x:q.goal});
 }
 keys.push({f:Math.min(lastFrame,last.release+3),x:last.goal},{f:lastFrame-3,x:keepGround?last.goal:seat});
 const ground=[140.25,140.85];
 const tracks=base.soles.map((fn,j)=>{
  const ball=fn(4,2.3);
  const home={x:ball[0]+seat,y:ball[1],pitch:originalPitch(fn,base.d)};
  return {home,swings:[],end:home,j};
 });
 const stance=(j,center,tight=false)=>({
  x:base.hip[0]+center+(tight?(j?-.16:.18):(j?-.51:.57))*20*base.size.leg,
  y:ground[j],pitch:j?4:0
 });
 const walkingKnee=first.knee&&first.active===0;
 const ready=walkingKnee?first.launch*.34:Math.min(5,first.beat.frame*.17);
 tracks.forEach((tr,j)=>{
  if(walkingKnee&&j===0){
   const ahead=Math.min(28,Math.max(6,first.goal*.69));
   swingFoot(tr,0,ready,{x:tr.home.x+ahead,y:ground[j],pitch:0},tr.home.y<ground[j]-2?1.5:4.2);
  }else if(tr.home.y<ground[j]-2)swingFoot(tr,0,ready,{...tr.home,y:ground[j],pitch:j?4:0},0);
 });
 for(let i=0;i<actions.length;i++){
  const q=actions[i],prev=actions[i-1],next=actions[i+1],j=q.active;
  const start=i?(prev.active!=null?prev.land:prev.release):ready;
  // Opposite-foot follow-ups catch the landing and immediately use that planted foot as the next support.
  if(j!=null){
   const support=1-j,target=stance(support,q.goal,true);
   if(q.leg&&support===1)target.x=base.hip[0]+q.goal-11*base.size.leg;
   if(q.leg&&!q.knee&&support===0)target.x=base.hip[0]+q.goal-8.3*base.size.leg;
   if(!(prev&&prev.active===j)){
    const partner=sampleTrack(tracks[j],start),gap=10*base.size.leg;
    target.x=support===0?Math.max(target.x,partner.x+gap):Math.min(target.x,partner.x-gap);
    const at=sampleTrack(tracks[support],start);
    if(Math.abs(at.x-target.x)>5.8)
     swingFoot(tracks[support],start,q.launch-.75,target,Math.min(7,3+Math.abs(at.x-target.x)*.13));
   }
   const landing=next?.active===support?stance(j,next.goal,true):stance(j,retreat&&next?next.goal:q.goal);
   if(next?.beat.turn?.plant){
    // This footprint is reached by the airborne sweep, not by a recovery step.
    swingFoot(tracks[j],q.release,q.land,landing,0);
    continue;
   }
   if(next?.leg&&next.active===0&&j===1)landing.x=base.hip[0]+next.goal-11*base.size.leg;
   if(next?.leg&&!next.knee&&next.active===1&&j===0)landing.x=base.hip[0]+next.goal-8.3*base.size.leg;
   // Replant on its own side of the weight-bearing foot before the body resets.
   // In particular a rear kick must not wait beneath the pivot foot after landing.
   const sole=sampleTrack(tracks[support],q.beat.frame);
   const gap=(q.knee?10.5:13.5)*base.size.leg;
   landing.x=j===1?Math.min(landing.x,sole.x-gap):Math.max(landing.x,sole.x+gap);
   // The active leg is airborne here. Its return pose resolves onto this exact anchor.
   swingFoot(tracks[j],q.release,lerp(q.release,q.land,.57),landing,0);
   if(prev&&prev.active===j&&Math.abs(q.goal-prev.goal)<14&&!q.air&&!prev.air){
    q.linkIn=true;prev.linkOut=true;
   }
  }else if(q.beat.turn?.plant){
   const far=1-prev.active;
   swingFoot(tracks[far],q.beat.turn.plant,q.beat.frame,stance(far,q.goal),3.8);
  }else{
   const current=tracks.map(t=>sampleTrack(t,start).x);
   const center=(current[0]+current[1])*.5;
   const order=base.hip[0]+q.goal<center?[1,0]:[0,1];
   const end=q.beat.turn?.pivot??q.beat.frame-.5,split=lerp(start,end,.53);
   order.forEach((leg,n)=>{
    const preview=next?.zone?clamp((next.goal-q.goal)*.48,-7,10):0;
    const tr=tracks[leg],dest=stance(leg,q.goal+preview),from=sampleTrack(tr,start);
    const other=sampleTrack(tracks[1-leg],n?split:start).x,gap=9*base.size.leg;
    dest.x=leg===0?Math.max(dest.x,other+gap):Math.min(dest.x,other-gap);
    if(Math.abs(dest.x-from.x)<5.8)return;
    swingFoot(tr,n?split:start,n?end:split,dest,Math.min(7,3+Math.abs(dest.x-from.x)*.15));
   });
  }
 }
 const backStart=last.active!=null?last.land:last.release+2;
 const arrive=lastFrame-4,mid=lerp(backStart,arrive,.49);
 const current=tracks.map(t=>sampleTrack(t,backStart).x);
 const targets=tracks.map(t=>keepGround?stance(t.j,last.goal).x:t.home.x),gap=9*base.size.leg;
 const rearFirst=targets[0]<current[1]+gap||targets[1]<current[0]-gap&&(targets[0]+targets[1]<current[0]+current[1]);
 const order=rearFirst?[1,0]:[0,1];
 order.forEach((j,n)=>{
  const dest={x:targets[j],y:ground[j],pitch:j?4:0};
  if(!keepGround||Math.abs(current[j]-dest.x)>3)swingFoot(tracks[j],n?mid:backStart,n?arrive:mid,dest,4.3);
  if(!keepGround&&tracks[j].home.y<ground[j]-2)swingFoot(tracks[j],arrive,lastFrame,tracks[j].home,0);
 });
 // An elbow or knee can finish inside the width of the two SD heads.
 // The receiver finds a new footprint as the striker stays on the ground gained.
 const faceGap=rival?rival.head[0]-meet+retreat-(base.head[0]+last.goal):Infinity;
 const room=keepGround?clamp(34*(base.size.head+rival.size.head)/2-faceGap,0,34):0;
 return {actions,at(f){
  const firstStart=first.beat.start;
  const engaged=step(f,firstStart,first.beat.frame*.62)*(1-step(f,last.release+4,lastFrame-2));
  const atRing=first.entry!=null?first.beat.frame:opening?opening.beat.frame:1,home=last.release+recoverFooting;
  const enter=step(f,1,atRing*.86),back=keepGround?0:step(f,home,lastFrame-3);
  const staggerStart=last.release+2,staggerEnd=lastFrame-3;
  const stagger=room*step(f,staggerStart,staggerEnd);
  const oppositeX=-meet*(enter-back)+stagger;
  let link=null;
  for(let i=0;i<actions.length-1;i++){
   const previous=actions[i],next=actions[i+1];
   if(f>previous.release&&f<next.beat.frame){
    link={previous,next,strength:Math.sin(Math.PI*clamp((f-previous.release)/(next.beat.frame-previous.release),0,1))**1.45};
    break;
   }
  }
  const opponentStep=(j)=>{
   const travel=incoming&&j===1?first.supportStep:meet+(j?Math.min(7,meet*.35):0);
   // A small change in balance does not require a step.
   if(travel<2.5&&!room)return {x:0,up:0};
   const firstPart=incoming?j===1:j===0,from=firstPart?0:.48,to=firstPart ? 0.48:.99;
   const start=incoming?4:1,span=atRing*.86-start;
   const inward=clamp((f-start-from*span)/((to-from)*span),0,1);
   const returnStart=incoming?from:1-to,returnEnd=incoming?to:1-from;
   const exitSpan=lastFrame-home-3;
   const out=keepGround?0:clamp((f-home-returnStart*exitSpan)/((returnEnd-returnStart)*exitSpan),0,1);
   // Clear the mat before moving horizontally and finish travelling before touchdown.
   const lift=Math.min(4.5,2+travel*.15);
   const shift=t=>smooth((t-.14)/.72);
   const mid=(staggerStart+staggerEnd)*.5;
   const reposition=clamp((f-(j?staggerStart:mid))/Math.max(1,j?mid-staggerStart:staggerEnd-mid),0,1);
   return {x:-travel*(shift(inward)-shift(out))+room*shift(reposition),
    up:(travel<2.5?0:lift)*(Math.sin(Math.PI*inward)+Math.sin(Math.PI*out))+Math.min(4,room*.3)*Math.sin(Math.PI*reposition)};
  };
  const stage={x:blendKeys(keys,f),feet:tracks.map(track=>sampleTrack(track,f)),engaged,stagger,
   link,counterExchange:Boolean(first.beat.incoming),oppositeX,oppositeSettle:step(f,0,incoming?4:atRing*.39)*(keepGround?1:1-step(f,lastFrame-4,lastFrame)),oppositeFeet:[opponentStep(0),opponentStep(1)]};
  if(retreat){
   const start=first.release,end=last.beat.turn?.plant??last.beat.turn?.pivot??last.beat.frame-3,half=(end-start)*.5;
   stage.retreatX=retreat*step(f,start,end);
   stage.oppositeX+=stage.retreatX;
   stage.oppositeFeet.forEach((foot,j)=>{
    const phase=clamp((f-start-j*half)/half,0,1);
    foot.retreatX=retreat*smooth((phase-.14)/.72);
    foot.retreatUp=Math.min(4.6,retreat*.2)*Math.sin(Math.PI*phase);
    foot.x+=foot.retreatX;foot.up+=foot.retreatUp;
   });
  }
  return stage;
 }};
}
