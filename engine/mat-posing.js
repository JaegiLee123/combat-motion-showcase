import {clamp,dist,fit,KNUCKLE,local,mix} from './build.js?v=20261219_224021_gemini';

const ease=t=>t*t*(3-2*t);
const offset=(p,x,y)=>[p[0]+x,p[1]+y];
export const phase=(f,start,end)=>ease(clamp((f-start)/Math.max(1,end-start),0,1));

export function poleElbow(shoulder,hand,side,arm) {
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],len=Math.max(.01,Math.hypot(dx,dy));
  const off=Math.sqrt(Math.max(0,(17.1*arm)**2-(len/2)**2));
  const elbow=offset(mix(shoulder,hand,.5),-side*dy/len*off,side*dx/len*off);
  return mix(offset(shoulder,side*9*arm,12*arm),elbow,ease(clamp((len/arm-3)/11,0,1)));
}

export function seated(look,d,hip,lean,knees,feet,knuckles) {
  const torso=local(hip,d,lean), head=torso(1.5,-34);
  const shoulders=[torso(-5,-20),torso(6,-20)], pelvis=lean*.48;
  const hands=knuckles.map(([x,y])=>[hip[0]+x,hip[1]+y]);
  const elbows=hands.map((v,j)=>poleElbow(shoulders[j],v,d*(j?1:-1),1));
  const legs=pts=>pts.map(([x,y])=>[hip[0]+x,hip[1]+y]);
  const row=[hip,head,shoulders,elbows,hands,legs(knees),legs(feet),lean,pelvis,lean*.62,0,1,.65,0,0,0,hands[0],null,[7,13],0,0];
  const p=fit(row,look,d===1?0:1);
  p.finish();
  p.matContact=.78;
  return p;
}

// Fit the cuff to the final drawn forearm, including foreshortened limbs.
export function placeArm(p,j,wrist,elbow){
  // On differently sized figures an authored cuff can reach the elbow, or
  // stretch a sleeve across the whole profile. Keep its projected bend side.
  const s=p.shoulders[j],arm=p.size.arm,short=4*arm,long=21*arm;
  let upper=dist(s,elbow),lower=dist(elbow,wrist);
  if(Math.min(upper,lower)<short||Math.max(upper,lower)>long){
    const span=dist(s,wrist);
    if(span>.001){
      const ux=(wrist[0]-s[0])/span,uy=(wrist[1]-s[1])/span;
      const reach=Math.min(span,2*long-.01);
      wrist=offset(s,ux*reach,uy*reach);
      upper=clamp(upper,short,long);lower=clamp(lower,short,long);
      upper=clamp(upper,reach-long,long);
      lower=clamp(lower,Math.max(short,reach-upper,upper-reach),Math.min(long,upper+reach));
      const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
      const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
      const side=Math.sign(ux*(elbow[1]-s[1])-uy*(elbow[0]-s[0]))||p.d;
      elbow=offset(s,along*ux-side*bend*uy,along*uy+side*bend*ux);
    }else{
      const length=clamp(upper,short,long);
      elbow=upper>.001?mix(s,elbow,length/upper):offset(s,-p.d*length,0);
    }
  }
  p.hands[j]=wrist;
  p.elbows[j]=elbow;
  const angle=Math.atan2(wrist[1]-elbow[1],p.d*(wrist[0]-elbow[0]))*180/Math.PI;
  p.fistAngles[j]=angle;
  p.fists[j]=local(wrist,p.d,angle)(KNUCKLE*(j?.9:p.glove),0);
}

export function placeFoot(p,j,point){
  const [x,y]=p.feet[j],sole=p.soles[j];
  p.feet[j]=point;
  p.soles[j]=(u,v)=>offset(sole(u,v),point[0]-x,point[1]-y);
  p.ankles[j]=p.soles[j](-1.45,-4.9);
}

export function sampleMatTrack(marks,f,draw,blend){
 const end=marks.findIndex(([at])=>f<=at);
 if(end<0)return draw(marks.at(-1)[1]);
 if(!end||marks[end][0]===f)return draw(marks[end][1]);
 const [a,from]=marks[end-1],[b,to]=marks[end];
 if(from===to)return draw(from);
 const start=draw(from),finish=draw(to),t=phase(f,a,b);
 const p=blend(start,finish,t);
 if(start.d!==finish.d){
  for(const j of [0,1]){
   const bearing=q=>Math.atan2(q.fists[j][1]-q.hands[j][1],q.fists[j][0]-q.hands[j][0]);
   const a=bearing(start),b=bearing(finish),angle=a+t*Math.atan2(Math.sin(b-a),Math.cos(b-a));
   const length=dist(start.hands[j],start.fists[j])*(1-t)+dist(finish.hands[j],finish.fists[j])*t;
   p.fists[j]=[p.hands[j][0]+length*Math.cos(angle),p.hands[j][1]+length*Math.sin(angle)];
   p.fistAngles[j]=Math.atan2(Math.sin(angle),p.d*Math.cos(angle))*180/Math.PI;
  }
  return p;
 }
 // Preserve ankle volume while turning and take the short arc at the cuff.
 for(let j=0;j<2;j++){
  const soleA=start.soles[j],soleB=finish.soles[j],origin=mix(soleA(0,0),soleB(0,0),t);
  const direction=s=>Math.atan2(s(1,0)[1]-s(0,0)[1],s(1,0)[0]-s(0,0)[0]);
  const arc=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const a=direction(soleA),b=direction(soleB),angle=arc(a,b);
  const carry=(sole,theta)=>{
   const o=sole(0,0),c=Math.cos(angle-theta),s=Math.sin(angle-theta);
   return (u,v)=>{const q=sole(u,v),x=q[0]-o[0],y=q[1]-o[1];
    return [origin[0]+c*x-s*y,origin[1]+s*x+c*y];};
  };
  const left=carry(soleA,a),right=carry(soleB,b);
  p.soles[j]=(u,v)=>mix(left(u,v),right(u,v),t);
  p.ankles[j]=p.soles[j](-1.45,-4.9);
  p.fistAngles[j]=arc(start.fistAngles[j]*Math.PI/180,finish.fistAngles[j]*Math.PI/180)*180/Math.PI;
  p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(KNUCKLE*(j?.9:p.glove),0);
 }
 return p;
}
