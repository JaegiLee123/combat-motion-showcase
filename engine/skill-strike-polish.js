import {clamp,local,mix,torsoPoint} from './build.js?v=20261219_224021_gemini';

function ease(from,to,value){
 const t=clamp((value-from)/Math.max(.001,to-from),0,1);
 return t*t*(3-2*t);
}

// The hand, rib cage and feet recover on separate drawings; the contact and hitstop stay pinned.
export function polishStandingBeat(skill,q,frame,s,stage){
 const b=q.beat,kind=b.kind;
 if(!q.zone||skill.id==='uppercut'||skill.id==='short-hook'||skill.id==='one-two')return;
 const body=kind==='body',low=['low','calf','oblique'].includes(kind);
 const push=['front','side','round'].includes(kind);
 const shortArm=['body','straight','hook','upper','elbow','backfist'].includes(kind);
 if(!body&&!low&&!push&&!shortArm)return;
 const dt=frame-b.frame-b.hold,total=Math.max(1,b.end-b.frame-b.hold);
 // Keep the torso wound while the glove slips out of the silhouette of the receiver.
 if(shortArm){
  if(dt>0){
   const away=Math.min(total,body?10:kind==='elbow'?8:11);
   s.fistExt=1-ease(0,away,dt);
  }else if(body){
   const from=b.start+.56*(b.frame-b.start);
   s.fistExt=ease(from,b.frame,frame);
  }
 }
 if(dt<=0)return;
 // A short accent becomes visible immediately after the held contact. Let it settle before another beat.
 const duration=Math.min(total,body?20:push?17:low?12:13);
 const crest=Math.min(3.8,duration*.34);
 const snap=ease(0,crest,dt)*(1-ease(crest,duration,dt));
 if(!snap)return;
 if(body){
  s.recoil=Math.max(s.recoil,.67*snap);
  stage.tilt=(stage.tilt??0)+14*snap;
  stage.sink=(stage.sink??0)+4.6*snap;
  stage.bodyFold=snap;
 }else if(push){
  stage.oppositeX+=4.5*snap;
  stage.tilt=(stage.tilt??0)-12*snap;
  stage.sink=(stage.sink??0)+1.7*snap;
  stage.cover=Math.max(stage.cover??0,.67*snap);
 }else if(low){
  if(skill.id==='oblique-kick'){
   // Transfer weight onto the far leg while the front foot yields to the diagonal push.
   stage.oppositeX+=5.8*snap;
   stage.tilt=(stage.tilt??0)-9*snap;
  }
  stage.sink=(stage.sink??0)+3.4*snap;
  stage.tilt=(stage.tilt??0)-4*snap;
  const [struck,support]=stage.oppositeFeet;
  const release=snap*(1-ease(.1,1.5,support.up));
  struck.up+=4.9*release;
  struck.x+=1.8*release*release;
 }else{
  s.recoil=Math.max(s.recoil,.82*snap);
 }
}
export function bodyImpactGuard(p,base,stage,solveArm){
 const fold=stage?.bodyFold??0;
 if(!fold)return;
 const at=local(p.head,p.d,p.angle);
 const targets=[torsoPoint(p,7.2,-12),at(9*p.size.head,1.8*p.size.head)];
 for(let j=0;j<2;j++){
  const previous=p.elbows[j],w=(j?.63:.94)*fold;
  solveArm(p,base,j,mix(p.hands[j],targets[j],w),p.fistAngles[j]+((j?-63:-23)-p.fistAngles[j])*w,
   torsoPoint(p,j?5:9,-3));
  p.elbows[j]=mix(previous,p.elbows[j],w);
 }
}
