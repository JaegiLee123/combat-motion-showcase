import {drawing} from './kinetic/average-math.js?v=20261221_092647_codex'
// Shoulder -> elbow -> centre of a bare palm. No extension from the glove atlas.
// Local +Z is towards the camera, positive X is the direction of the stance.
const {hypot,min,max,atan2,sin,cos,PI,sqrt,abs}=Math
export const upper=11.15,lower=12.25
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0)
const add=(a,b,k=1)=>a.map((v,j)=>v+k*b[j])
const sub=(a,b)=>add(a,b,-1)
const mult=(a,k)=>a.map(v=>k*v)
const unit=a=>mult(a,1/(hypot(...a)||1))
const blend=(a,b,t)=>add(a,sub(b,a),t)
const clamp=(a,b=0,c=1)=>max(b,min(c,a))
const ease=u=>clamp(u)**2*(3-2*clamp(u))
const ramp=(f,a,b)=>ease((f-a)/(b-a))
const gate=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d))
export const flat=a=>a.slice(0,2)
// Keep an orthogonal component in depth when the hand reverses near the shoulder.
export function arm3(a,goal,pole,reach=upper+lower-.23){
 const v=sub(goal,a),u=hypot(...v)<.001?[1,0,0]:unit(v)
 const n=clamp(hypot(...v),7.85,reach)
 let t=add(pole,u,-dot(pole,u))
 if(hypot(...t)<.01)t=[-u[2],0,u[0]]
 const x=(n*n+upper*upper-lower*lower)/(2*n)
 const r=sqrt(max(0,upper*upper-x*x))
 return [a,add(add(a,u,x),unit(t),r),add(a,u,n)]
}
export function dressArms(p,arms){
 p.leeBones=arms
 p.shoulders=arms.map(a=>flat(a[0]))
 p.elbows=arms.map(a=>flat(a[1]))
 p.fists=arms.map(a=>flat(a[2]))
 p.hands=arms.map(a=>flat(blend(a[2],a[1],.211)))
 p.fistAngles=arms.map(([a,b,c])=>atan2(c[1]-b[1],(c[0]-b[0])*p.d)*180/PI)
 return p
}
// The elbow passes the viewing axis on the turn. Independent unwrapped
// upper-arm and forearm angles keep it on one branch at the depth reversal.
const turnArms=[
 [[23,-11,-17,6.96,30,21,-79,-24],[27,-10,-17,6.6,50,13,-52,-17],
  [31,-2,-16,5,91,25,-20,-24],[34,7.8,-16.5,-2.9,146,-2,13,-32],
  [36,2,-19,-4,121,-20,-14,18],[38,-9.5,-18,-4.5,105,-29,-29,27],
  [42,-9.5,-18,-4.5,105,-29,-29,27],[46,-8,-18,1.2,80,18,-41,-4],
  [49,-7,-17,6.96,51,22,-51,-21]],
 [[23,7,-17,-4.5,17,-21,-82,29],[26,7,-17,-5,70,-28,-52,30],
  [29,5,-18,-5,166,-12,34,8],[32,-4,-18,.1,191,12,55,3],
  [34,-8.6,-16,5.8,218,54,72,-3],[35,-5.4,-16,7.6,279,68,99,-10],
  [36,1.4,-15,8.7,325,43,116,-8],[38,12.2,-14.6,8.4,338,11,132,4],
  [41,12.2,-14.6,8.4,338,11,132,4],[43,11,-15,7.8,354,20,144,7],
  [45,9,-16,4,401,14,198,19],[47,7,-17,-2,423,-13,272,28],
  [49,7,-17,-4.5,399,-16,308,23]]
]
// A separate near-vertical wind-up and circular downswing. Absolute
// unwrapped angles avoid an elbow branch switch as the fist passes the brow.
// Keys: frame, upper pitch/depth, forearm pitch/depth.
const mountArc=[
 [49,-31,-14,-82,8],[57,-16,-15,-84,9],[63,-24,-16,-80,12],
 [66,-41,-10,-68,9],[67,-39,-8,-65,8],[68,-28,-8,-55,7],
 [69,-10,-7,-39,6],[70,14,-8,-23,6],[71,46,-10,-16,6],
 [72,72,-15,-26,13],[74,72,-15,-26,13],[76,56,-13,-37,13],
 [78,9,-14,-61,14],[80,-11,-15,-75,14],[83,32,-18,-63,15],
 [86,48,-20,-45,14]
]
const rad=PI/180
function mountArm(p,f,base){
 const u=gate(f,49,55,81,86)
 const [a,b,c,z]=drawing(mountArc,f)
 const ray=(q,w)=>[p.d*cos(q*rad)*cos(w*rad),sin(q*rad)*cos(w*rad),sin(w*rad)]
 const [s,e,h]=base
 const joint=add(s,unit(blend(unit(sub(e,s)),ray(a,b),u)),upper)
 return [s,joint,add(joint,unit(blend(unit(sub(h,e)),ray(c,z),u)),lower)]
}
function turnArm(p,j,f,base){
 const [x,y,z,a,b,c,h]=drawing(turnArms[j],f)
 const dir=(q,w)=>[p.d*cos(q*rad)*cos(w*rad),sin(q*rad)*cos(w*rad),sin(w*rad)]
 const u=gate(f,22,24,48,50)
 const from=blend(base[0],[p.hip[0]+p.d*x,p.hip[1]+y,z],u)
 const joint=add(from,unit(blend(unit(sub(base[1],base[0])),dir(a,b),u)),upper)
 const end=add(joint,unit(blend(unit(sub(base[2],base[1])),dir(c,h),u)),lower)
 return [from,joint,end]
}
function flatPole([sx,sy,sz],[fx,fy,fz],d,depth){
 const x=(fx-sx)*d,y=fy-sy,n=max(.1,hypot(x,y))
 return [d*(-y/n*.81-.37),x/n*.96+.74,depth]
}
export function bareArms(p,s=null,f=0){
 if(p.leeBones||!p.shoulders||!p.fists||!p.elbows)return p
 const d=p.d||1,near=p.frontArm??0
 const id=s?.id||'',ev=s?.beats||[],pose=(x,y)=>[p.hip[0]+x*d,p.hip[1]+y]
 const nose=id.includes('nose-flick')?gate(f,5,11,17,23):0
 const flying=id.includes('flying')?gate(f,40,51,62,70):0
 const spin=id.includes('whip-spin')?gate(f,22,24,48,50):0
 const inch=id.includes('one-inch')?gate(f,11,23,54,69):0
 const lastHook=id.includes('chain-fist')?gate(f,53,58,64,74):0
 const impact=id.includes('one-inch')?gate(f,47,52,57,65):0
 const fall=id.includes('dragon-finish')?gate(f,10,22,65,71):0
 const out={...p},arms=[],strikes=[0,0]
 for(const e of ev){
  if(['straight','body','hook','pound'].includes(e.kind)){
   const n=e.frame,amt=gate(f,n-7,n,n+min(3,e.hold||3),n+10)
   strikes[e.hand]=max(strikes[e.hand],amt)
  }
 }
 const effort=max(...strikes)
 if(effort>0)out.head=add(p.head,[d*.57,-1.23],effort)
 const shoulders=p.shoulders.map(q=>q.slice())
 for(let j=0;j<2;j++){
  const front=near===j,other=strikes[1-j],w=strikes[j]
  const original=p.shoulders[j],goal=p.fists[j],a=shoulders[j]
  const z=front?6.96:-4.5
  // Pull the far shoulder back and rotate the lead clavicle into the punch.
  const dx=(goal[0]-original[0])*d,extra=clamp(dx-23.1,0,j===0?9.75:4.15)
  a[0]+=d*(extra*w-other*1.9)
  a[1]+=(goal[1]-a[1])*.23*w+.58
  if(inch&&j===0){
   a[0]=a[0]*(1-inch)+(p.hip[0]+(3.5+6.8*impact)*d)*inch
   a[1]=a[1]*(1-inch)+(p.hip[1]-16.6+impact)*inch
  }
  if(lastHook&&j===0){
   const h=ramp(f,59,64)
   a[0]=a[0]*(1-lastHook)+(p.hip[0]+d*(-8.25+19.15*h))*lastHook
   a[1]-=2.5*lastHook*h
  }
  const start=[...a,z]
  if(lastHook&&j===1){
   start[0]-=5.6*d*lastHook*ramp(f,57,64)
   start[1]+=1.8*lastHook
  }
  let target=blend(original,goal,.71+.29*w)
  if(!s&&j===1)target=blend(original,goal,.54)
  if(!s&&j===0)target=blend(original,goal,.62)
  let depth=front?6:-2.35
  if(w){target[0]-=d*1.12*w;depth=depth*(1-w)+z*w}
  if(other&&!fall){
   const tuck=add(original,[d*(front?8.3:9.1),front?.4:4.5])
   target=blend(target,tuck,other*.87)
   depth=depth*(1-other)+(front?6.4:-1)*other
  }
  if(nose&&j===0){target=blend(target,[p.head[0]+d*(10.6+.38*(f-14)),p.head[1]+7.1+(14-f)*.38],nose);depth+=nose*2.45}
  if(flying){
   target=blend(target,add(original,j===near?[d*2,14.5]:[d*15,-7.4]),flying)
   depth+=flying*(front?1.1:-1.1)
  }
  if(fall)target=blend(target,goal,fall)
  if(id.includes('one-inch')&&j===1){
   const hold=gate(f,13,24,66,76)
   start[0]-=d*hold*1.95
   start[1]-=hold*.4
   depth+=hold*(5.73-depth)
   target=blend(target,pose(17.8,-6.5),hold)
  }
  if(inch&&j===0){
   target=blend(target,pose(24.55+11*impact,-13.75-impact*.75),inch)
   depth+=inch*.64
  }
  if(lastHook&&j===0){
   const h=ramp(f,58,64)
   target=blend(target,pose(-1.2+33.2*h,-6.4-19.1*h),lastHook)
   depth+=lastHook*((1-h)*5.2+4.1*sin(h*PI))
  }
  if(lastHook&&j===1){
   target=blend(target,pose(8.5,-12.7),lastHook*ramp(f,54,61))
   depth-=lastHook*1.45
  }
  let end=[...target,depth],pole=flatPole(start,end,d,front?.85:-.88)
  if(nose&&j===0)pole=blend(pole,[.3*d,1.12,.81],nose)
  let chain=arm3(start,end,pole)
  if(spin)chain=turnArm(p,j,f,chain)
  const x=chain[2][0]-start[0],y=chain[2][1]-start[1]
  if(d*x>7.4&&!(j===1&&id.includes('whip-spin')&&abs(f-38)<=8)){
   const [u,v]=chain[1],dir=d*((u-start[0])*y-(v-start[1])*x)
   if(dir>0){
    const n=2*dir/(x*x+y*y)
    chain[1]=[u-d*y*n,v+d*x*n,chain[1][2]]
   }
  }
  if(j===1&&id.includes('enter-dragon-finish')&&p.matContact&&f>=49&&f<=85)
   chain=mountArm(p,f,chain)
  arms.push(chain)
 }
 return dressArms(out,arms)
}