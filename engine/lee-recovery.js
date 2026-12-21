// Keep the authored contact poses. Construct anticipation / return arcs between them.
// Sequence entries are liftoff, impact, end of contact, landing and height of the tucked heel.
import {drawing} from './kinetic/average-math.js?v=20261221_092647_codex'
const passes={
 'dragon-side-kick':[[14,24,27,34,7],[39,54,60,71,-7]],
 'flying-dragon-kick':[[39,56,60,70,0]],
 'nose-flick-counter':[[53,66,71,79,-5]],
 'dragon-whip-spin':[[50,62,67,77,-4]],
 'stop-kick-intercept':[[13,26,33,40,7]]
}
const {min,max,sqrt,hypot,atan2,PI,abs}=Math
const mix=(a,b,k)=>a.map((v,i)=>v+k*(b[i]-v))
const memo=new WeakMap()
function measure(p,j){
 const fn=p.soles[j],a=fn(4,2.3),b=fn(7,0),c=fn(-1,0)
 return [...a,atan2(b[1]-c[1],(b[0]-c[0])*p.d)*180/PI]
}
function bend(p,j,u){
 const [x,y]=p.roots[j],xx=p.ankles[j][0]-x,yy=p.ankles[j][1]-y
 const r=hypot(xx,yy)||1,fold=sqrt(max(.18,15.35**2-r*r*.25))*p.d*(j?.32:.79)
 return [x+xx*.53+yy/r*fold,y+yy*.53-xx/r*fold]
}
// Keep the planted hip as the origin. The knee leads, the shin opens
// through contact, then the heel folds before the thigh drops. Projected
// segment lengths shorten when the foot meets a closed guard.
function highArc(p,B,get,f,[start,hit,,land],block){
 const {cos,sin}=Math,r=PI/180,d=p.d
 function key(frame){
  const q=get(frame),a=q.roots[0],b=q.knees[0],c=q.ankles[0]
  const angle=(u,v)=>atan2(v[1]-u[1],(v[0]-u[0])*d)/r
  const len=(u,v)=>hypot(v[1]-u[1],v[0]-u[0])
  return [frame,angle(a,b),angle(b,c),measure(q,0)[2],len(a,b),len(b,c)]
 }
 const main=block?[-71,-46,-111,11.7,9.6]:[-46,-38,-103,15.8,13.3]
 const follow=block?[-62,-7,-80,11.6,10.8]:[-40,-30,-96,15.9,13.4]
 const [a,b,angle,l1,l2]=drawing([
  key(start),[hit-8,-16,91,8,14,12.6],[hit-5,-48,77,1,14.9,12.8],
  [hit-3,-62,43,-30,15.1,13.1],[hit-1,block?-68:-52,block?-25:-20,-85,block?11.9:15.3,block?10.4:13],
  [hit,...main],[hit+2,...follow],[hit+4,-42,block?37:-6,block?-38:-75,15.5,13.3],
  [hit+7,-42,66,-13,14.8,13.1],[land-3,-3,85,3,14.3,12.9],key(land)
 ],f)
 const knee=[p.roots[0][0]+d*l1*cos(a*r),p.roots[0][1]+l1*sin(a*r)]
 const u=p.size.foot*5.45,v=7.2
 const x=knee[0]+d*(l2*cos(b*r)+u*cos(angle*r)-v*sin(angle*r))
 const y=knee[1]+l2*sin(b*r)+u*sin(angle*r)+v*cos(angle*r)
 p.knees[0]=knee
 B.setSoleClean(p,0,[x,min(140.4,y)],angle,true)
}
export function refinePath(data,looks,s,f,reply,p,B,raw){
 const label=s.id.slice(10)
 if(label==='enter-dragon-finish'||!s.beats||!s.count||!p.feet)return
 if(!memo.has(data))memo.set(data,new Map())
 const index=memo.get(data),key=s.id+'/'+reply+'/'+JSON.stringify(looks)
 if(index.size>=72&&!index.has(key))index.clear()
 if(!index.has(key))index.set(key,[])
 const seq=index.get(key)
 function get(i){
  i=max(0,min(i,s.count-1))
  if(!seq[i])seq[i]=raw(i,s.beats.find(e=>i<=e.frame+6)||s.beats.at(-1)).poses[0]
  return seq[i]
 }
 const pass=passes[label]?.find(([a,h,b,z])=>f>=a&&f<=z)
 const lens=[1,2,3,2,1]
 function mean(k,j){
  let u=[0,0]
  for(let i=0;i<5;i++){
   const a=get(f+i-2)[k][j]
   u[0]+=a[0]*lens[i]/9;u[1]+=a[1]*lens[i]/9
  }
  return u
 }
 for(let j=0;j<2;j++){
  const e=s.beats.find(t=>t.frame<=f&&f<=t.frame+min(t.hold||2,3)&&(t.hand||0)===j)
  if(!e){
   for(const k of ['elbows','hands','fists'])p[k][j]=mean(k,j)
   const [sx,sy]=p.shoulders[j],dx=p.fists[j][0]-sx,dy=p.fists[j][1]-sy,d=hypot(dx,dy)||1
   if(label==='dragon-whip-spin'&&j===1&&f>=34&&f<38) {
    const contact=get(38)
    for(const k of ['elbows','hands','fists'])p[k][j]=mix(p[k][j],contact[k][j],((f-34)/4)**1.3)
   }
   const el=p.elbows[j],z=(dx*(el[1]-sy)-dy*(el[0]-sx))*p.d/d
   if(z<0&&dx*p.d>7&&!(label==='dragon-whip-spin'&&abs(f-38)<9)){
    el[0]+=z*p.d*dy/d;el[1]-=z*p.d*dx/d
   }
   p.fistAngles[j]=atan2(p.fists[j][1]-el[1],(p.fists[j][0]-el[0])*p.d)*180/PI
  }
  if(pass&&j===0){
   if(label==='nose-flick-counter'||label==='dragon-whip-spin'){
    highArc(p,B,get,f,pass,reply==='guard')
    continue
   }
   const [a,h,b,z,y]=pass
   if(f>=h&&f<=b)continue
   const start=f<h?a:b,end=f<h?h:z,mid=f<h?h-4:b+4,hip=get(mid).hip
   const v=drawing([[start,...measure(get(start),0)],[mid,hip[0]+p.d*15,hip[1]+y+6,12],[end,...measure(get(end),0)]],f)
   B.setSoleClean(p,0,v.slice(0,2),v[2],v[1]>138)
   const amount=min(1,(f-start)/3.5,(end-f)/3.5)
   p.knees[0]=mix(get(f-start<end-f?start:end).knees[0],bend(p,0),amount)
  }else{
   const m=mean('feet',j),dx=m[0]-p.feet[j][0],dy=m[1]-p.feet[j][1]
   if(abs(dx)+abs(dy)>.03){
    const sole=p.soles[j]
    p.soles[j]=(x,y)=>{const a=sole(x,y);return [a[0]+dx,min(141,a[1]+dy)]}
    p.feet[j]=m;p.ankles[j]=p.soles[j](-1.45,-4.9)
    p.knees[j]=mean('knees',j)
   }
  }
 }
}
