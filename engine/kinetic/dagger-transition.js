// Pose changes are evaluated in world space. Mirror only the finished
// pose for the pixel painter. Neither wrist can jump on a facing change.
import {batLengths,ik,norm,tool,dot} from './bat-rig.js?v=20261219_224021_gemini';
import {world,local,unit,sub,along,plus,between,daggerGrip,mix,put,R} from './dagger-poses.js?v=20261219_224021_gemini';
const {sin,cos,PI}=Math;
const pair=f=>[f(0),f(1)];
const dir=(r,v)=>[v[0]*(r.face||1),v[1],v[2]];
const angle=(r,x)=>(r.face||1)*x;
function turn(a,b,t){
 const v=between(a,b,t);
 if(dot(a,b)<-.45){
  const bend=[0,0,1];
  return unit(along(v,unit(along(bend,a,-dot(bend,a))),.55*sin(PI*t)))
 }
 return unit(v)
}
export function bridge(a,b,t){
 if(t<=0)return a;
 if(t>=1)return b;
 const pivot=(a.face||1)!==(b.face||1);
 const near=t<.5?a:b,blend=(p,q)=>between(world(a,p),world(b,q),t);
 const r=put({expr:near.expr,open:near.open},mix(a.at||0,b.at||0,t),near.face||1);
 const point=(p,q)=>local(r,blend(p,q)),vector=(p,q)=>dir(r,between(dir(a,p),dir(b,q),t));
 const rotate=(p,q)=>angle(r,mix(angle(a,p),angle(b,q),t));
 for(const k of ['hip','chest','head'])r[k]=point(a[k],b[k]);
 for(const k of ['lean','look','turn','pelvis'])r[k]=rotate(a[k],b[k]);
 r.trunk=mix(a.grounded?1:23.4/18.45,b.grounded?1:23.4/18.45,t);
 r.toe=pair(j=>rotate(a.toe[j],b.toe[j]));
 r.legs=pair(j=>{
  const [root,k,foot]=a.legs[j],[end,l,to]=b.legs[j];
  const hip=point(root,end),ankle=point(foot,to);
  ankle[1]-=sin(PI*t)**2*(j?1.55:3.15);
  const pole=x=>{const [u,v,w]=x.legs[j],axis=unit(sub(w,u)),d=sub(v,u);
   return unit(along(d,axis,-dot(d,axis)))};
  const direct=vector(pole(a),pole(b));
  if(pivot)direct[2]+=(j?-1:1)*sin(PI*t);
  return ik(hip,ankle,j,direct)
 });
 const shoulders=pair(j=>point(a.arms[j][0],b.arms[j][0]));
 r.sternum=between(...shoulders,.5);
 r.shoulders=shoulders.map(q=>along(r.sternum,unit(sub(q,r.sternum)),5.55));
 r.arms=pair(j=>{
  const bones=r.shoulders[j],l=a.arms[j],u=b.arms[j];
  const axis=i=>dir(r,turn(unit(dir(a,sub(l[i],l[i-1]))),unit(dir(b,sub(u[i],u[i-1]))),t));
  const e=along(bones,axis(1),batLengths[j+2][0]);
  return [bones,e,along(e,axis(2),batLengths[j+2][1]+3.45)]
 });
 if(a.bat&&b.bat){
  const v1=dir(a,a.bat.v),v2=dir(b,b.bat.v);
  const theta=v=>Math.atan2(v[1],v[0]);
  const rad=mix(theta(v1),theta(v2),t),z=mix(v1[2],v2[2],t);
  const d=Math.sqrt(1-z*z),v=dir(r,[d*cos(rad),d*sin(rad),z]);
  const mid=point(a.bat.mid,b.bat.mid);
  mid[2]+=7*sin(PI*t);
  mid[1]-=3*sin(PI*t);
  r.bat=tool(mid,v,8.45);r.attached=[true,true];
  r.arms=r.arms.map(([s,e],j)=>{
   const target=along(mid,v,j?4.3:-4.3);
   return ik(s,target,2+j,sub(e,s))
  })
 }
 r.wrists=r.arms.map(([,e,h])=>along(h,unit(sub(e,h)),3.45));
 if(a.dagger&&b.dagger){
  const bearing=x=>x.face===-1?-180-x.dagger.angle:x.dagger.angle;
  const deg=mix(bearing(a),bearing(b),t);
  daggerGrip(r,r.face===-1?-180-deg:deg)
 }
 return r
}
