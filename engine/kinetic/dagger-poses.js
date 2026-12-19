// Signed camera space shared with the bat room. Angles are in the image
// plane. Retain link lengths while the shoulder turns away from the lens.
import {body,boot,stride,batLengths,sub,along,plus,unit,between,actor,fall,heading} from './bat-rig.js?v=20261219_224021_gemini';
import {clamp,mix,win,ramp,drawing,R} from './average-math.js?v=20261219_224021_gemini';
export {body,boot,sub,along,plus,unit,between,actor,fall,heading,clamp,mix,win,ramp,drawing,R};
const {sin,cos,min,max,sqrt,PI}=Math;
export const gripLength=4.85,bladeLength=9.1; // drawn with a readable edge on the half-pixel grid
export const world=(p,v)=>[(p.at||0)+(p.face||1)*v[0],v[1],v[2]];
export const local=(p,v)=>[(v[0]-(p.at||0))*(p.face||1),v[1],v[2]];
export const put=(p,x=0,d=1)=>Object.assign(p,{at:x,face:d});
export const arcPoint=(p,a,l,z)=>along(p,heading(0,a),l).map((x,i)=>i===2?z:x);
export function weapon(h,a,rev=false){
 const v=heading(0,a);
 return {mid:h,angle:a,rev,v,butt:along(h,v,-5.12),guard:along(h,v,gripLength),tip:along(h,v,gripLength+bladeLength)}
}
export function daggerGrip(r,angle,rev=false){
 r.dagger=weapon(r.arms[0][2],angle,rev);r.armed=true;r.open=true;
 return r
}
function link(p,length,angle,z){
 const d=sqrt(length**2-(z-p[2])**2);
 return arcPoint(p,angle,d,z)
}
export function limb(r,j,u,v,elbowZ=j?-8.7:10.3,handZ=j?-5.3:6.7){
 const a=r.shoulders[j],[l,m]=batLengths[2+j];
 const e=link(a,l,u,elbowZ),h=link(e,m+3.45,v,handZ);
 r.arms??=[];r.wrists??=[];r.arms[j]=[a,e,h];
 r.wrists[j]=along(h,unit(sub(e,h)),3.45);
 return r
}
// Lock the endpoints for a collar or a restrained wrist. The elbow pole
// follows the same side of the shoulder as the authored motion.
export function lockArm(r,j,target,pole){
 const arms=r.arms.map(l=>l[2]);arms[j]=target;
 const poles=r.arms.map(([a,e])=>sub(e,a));poles[j]=pole;
 const tmp=actor({shoulders:r.shoulders},arms,poles);
 r.arms[j]=tmp.arms[j];r.wrists[j]=tmp.wrists[j];return r
}
export const guard=[97,7,-12,23,-56];
export const reverse=[55,-43,98,16,-51];
export function arms(r,angles,rev=false){
 const [u,v,a,U,V]=angles;
 limb(r,0,u,v);limb(r,1,U,V);
 return daggerGrip(r,a,rev)
}
export function step(j,x,dx,t,a,b,lift=3){
 const u=clamp((t-a)/(b-a)),y=sin(PI*u);
 return boot(j,x+dx*ramp(u,0,1),lift*y*y,(dx>0?-8:13)*sin(PI*2*u)*y)
}
export function planted(x,h,tilt,look,turn,feet,expr='grit'){
 return body(x,h,tilt,look,turn,turn*.63,feet||[boot(0,-10),boot(1,9)],expr)
}
export function locomotion(kind,f){
 const run=kind==='run',back=kind==='back';
 const w=2*PI*f/(run?34:back?62:64);
 const pump=-(back?-1:1)*cos(w-(run?-.28:.92)),breath=sin(2*w-.66);
 const p=stride(run?'run2':back?'back':'walk1',f,-37+(run?17:11)*pump);
 const k=run?1:back?.44:.56;
 const u=(run?106:99)-k*28*pump,v=(run?9:8)-k*9*pump+4*breath;
 return arms(p,[u,v,v-(run?15:18),28+k*15*pump,-50+k*10*pump+2*breath])
}
export function single(kind,f,n){
 const w=2*PI*f/(n-1),a=sin(w),b=cos(w),breath=sin(w-.5);
 if(['walk','run','back'].includes(kind))return locomotion(kind,f);
 if(kind==='down'){
  const p=fall(f);p.open=true;
  if(f<=22){
   const [s,e,h]=p.arms[0];
   daggerGrip(p,Math.atan2(h[1]-e[1],h[0]-e[0])/R+14)
  }
  return p
 }
 if(kind==='feint'){
  const [x,l,y,turn,...angs]=drawing([
   [0,0,4,30,-38,...guard],[10,-2,1,27,-52,119,4,-11,28,-51],
   [16,4,14,26,-15,74,-12,-18,13,-45],[19,6,17,27,2,60,-9,-23,15,-51],
   [25,0,5,26,-39,111,3,-12,26,-55],[42,-3,-3,29,-51,102,4,-13,26,-51],
   [n-1,0,4,30,-38,...guard]],f);
  return arms(planted(x,y,l,l*.32,turn,[boot(0,-10),step(1,9,7,f,8,17,4)],
   f>20&&f<38?'panic':'grit'),angs)
 }
 const rev=kind==='reverse',rest=kind==='rest',sag=rest?win(f,4,36,62,101):0;
 const p=planted(.92*a,30+.46*b-2*sag,4+1.1*a+13*sag,2+1.7*a+19*sag,(rev?-34:-39)+4*a,
  null,rest&&sag>.23?'hurt':'grit');
 const [u,v,d,U,V]=rev?reverse:guard;
 return arms(p,[u+2.8*breath-12*sag,v+2*b+27*sag,d+3*b+40*sag,U+4*a+24*sag,V-3*b+55*sag],rev)
}
// Release at the existing hilt, then rotate around the centre of mass.
// Each bounce has a separate landing. No free blade can sink below the mat.
export function toss(from,k,speed,spin=1,loft=1.05){
 const g=.116,m=along(from.mid,from.v,3.6);
 const time=(loft+sqrt(loft*loft+2*g*(-2-m[1])))/g;
 const roll=clamp(k/time),flat=spin>0?360: -360;
 const a=mix(from.angle,flat,roll*.76+.24*roll*roll)+spin*12*win(k,time,time+3,time+4,time+8);
 const v=heading(0,a),t=k-time;
 const floor=-1.95-10.35*Math.abs(v[1]);
 const bounce=t<0?0:t<8?3.2*sin(t*PI/8):t<13?1.04*sin((t-8)*PI/5):0;
 const y=t<0?min(floor,m[1]-loft*k+.5*g*k*k):floor-bounce;
 const cx=m[0]+speed*min(time,k)+Math.sign(speed)*(3*ramp(t,0,8)+1.2*ramp(t,8,13));
 const p=weapon(along([cx,y,from.mid[2]],v,-3.6),a,from.rev);
 p.air=t<13;p.land=Math.ceil(time);return p
}
