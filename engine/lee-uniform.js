// 2x ink pass for the shared Bruce Lee rig. Coordinates come from the pose, including individual sole frames.
const ink='#161423',jet='#252132',reflect='#51485c',shade='#904213',dark='#c16a0c',ochre='#ec9f0b',saffron='#ffca19',yellow='#ffe253',light='#fff59e'
const {sin,cos,hypot,min,max,PI,atan2}=Math
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const first=(x,y)=>[x,y]
function tools(c){
 function shape(t,color,coords,w=0){
  c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(...t(coords[i],coords[i+1]))
  c.closePath()
  if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
  c.fillStyle=color;c.fill()
 }
 function line(t,color,w,...coords){
  c.lineWidth=w;c.strokeStyle=color;c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(...t(coords[i],coords[i+1]))
  c.stroke()
 }
 function disc([x,y],r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()
 }
 return {shape,line,disc}
}
function basis(a,b,dir=1){
 const d=dist(a,b)||1,x=(b[0]-a[0])/d,y=(b[1]-a[1])/d
 return (u,v)=>[a[0]+x*u*d-y*v*dir,a[1]+y*u*d+x*v*dir]
}
// Open measuring hand, nose brush, diagonal grip or closed vertical knuckle line.
export function leeHand(c,p,j,mode=p.leeHands?.[j],angle=null){
 const at=p.fists[j],el=p.elbows[j],d=p.d,near=(p.frontArm??0)===j
 let a=angle??atan2(at[1]-el[1],(at[0]-el[0])*d)
 const co=cos(a),si=sin(a),k=near?.9:.86
 const T=(u,v)=>[at[0]+d*k*(u*co-v*si),at[1]+k*(u*si+v*co)]
 const {shape,line}=tools(c),skin=near?'#ed9e61':'#d37a42',tan=near?'#ad5030':'#934222',hi=near?'#ffd396':'#f3ae69'
 c.save();c.lineCap='round';c.lineJoin='round'
 const open=mode==='fan'||mode==='measure'||mode==='dart'
 if(open){
  const v=mode==='fan'?1:mode==='dart'?.08:.43
  const ends=[[5.24,-1.03-1.2*v],[5.65,-.47-.25*v],[4.8,.13+.53*v],[3.27,.86+1.12*v]]
  for(let i=3;i>=0;i--){
   const y=i*.98-1.55,[x,w]=ends[i]
   line(T,ink,1.68,-.5,y,x-1,w-.22,x,w)
   line(T,i===0?hi:skin,.91,-.5,y,x-1,w-.22,x,w)
  }
  shape(T,skin,[-3.5,-1.5,.4,-2.4,1.9,-1.46,1.8,1.9,-.7,2.3,-3.5,1.6])
  line(T,ink,1.8,-2.7,1.2,-.8,2.7,1.3,2.2);line(T,tan,1,-2.7,1.2,-.8,2.6,1.31,2.1)
  line(T,hi,.62,-2.45,-1.49,.3,-1.9)
 }else{
  shape(T,skin,[-3.7,-1.45,-2.05,-2.99,.56,-3.12,2.99,-2.54,3.38,-.64,2.66,2.15,.77,2.83,-2.4,2.4,-3.55,1.3],1.38)
  shape(T,tan,[-3.34,.28,-1.4,1.12,1.82,.13,3.18,-.94,2.5,1.98,.8,2.65,-2.4,2.31])
  line(T,hi,.81,-2.43,-1.68,-1.51,-2.52,.79,-2.39,2,-2.04)
  for(const x of [-.96,.53,1.89])line(T,tan,.43,x,-2.21,x+.22,-.8)
  line(T,ink,1.59,-2.53,1.25,-1.34,.24,1.09,.42)
  line(T,hi,1.03,-2.41,1.18,-1.04,.36,1.04,.46)
  if(mode==='brush'){line(T,ink,2.16,-.7,-1.67,1.03,-3.42,2.53,-3.94);line(T,hi,1.21,-.7,-1.67,1.03,-3.42,2.53,-3.94)}
  if(mode==='grip')line(T,skin,.9,-.52,1.47,1.08,1.24,1.97,.56)
 }
 c.restore()
}
export function leeSuit(c,p,mask,bounds,head){
 c.save();c.lineCap='round';c.lineJoin='round'
 const {shape,line,disc}=tools(c),d=p.d,A=p.frontArm??0,L=p.frontLeg??0
 const boundsAt=(pt,r)=>{
  if(!bounds)return
  bounds.left=min(bounds.left,pt[0]-r);bounds.right=max(bounds.right,pt[0]+r)
  bounds.top=min(bounds.top,pt[1]-r);bounds.bottom=max(bounds.bottom,pt[1]+r)
 }
 const limb=(a,b,w,z,near,side,sleeve)=>{
  const q=basis(a,b,d),front=near?saffron:ochre,shadow=near?ochre:dark
  const sign=side*(q(.5,1)[1]>q(.5,0)[1]?.96:1)
  const T=(u,v)=>q(u,v*sign)
  boundsAt(a,w);boundsAt(b,z)
  shape(T,front,[-.08,-w*.61,.06,-w,.31,-w*1.025,.78,-z*1.1,1.06,-z*.75,1.07,z*.74,.88,z*1.04,.48,w*.98,.22,w*1.08,.01,w*.88,-.09,w*.31],1.35)
  shape(T,shadow,[-.025,-w*.4,.31,-w*.08,.83,-z*.62,1,-z*.83,1,z*.26,.83,z*.42,.55,w*.51,.24,w*.8,0,w*.75])
  shape(T,near?yellow:saffron,[.07,-w*.79,.31,-w*.94,.79,-z*1.03,.96,-z*.74,.62,-w*.62,.29,-w*.38])
  shape(T,ink,[-.04,w*.25,.3,w*.28,.75,z*.37,1.05,z*.35,1.04,z*.86,.86,z*.94,.26,w*.94,.02,w*.79])
  line(T,reflect,.45,.12,.52*w,.47,.61*w,.91,.55*z)
  line(T,near?light:yellow,.5,.13,-w*.76,.38,-w*.78)
  if(sleeve)line(T,jet,.83,.87,-z,.91,z*.4)
  else{
   shape(T,near?dark:shade,[.69,-z*.25,.97,-z*.55,.84,z*.13])
   line(T,near?yellow:ochre,.57,.78,-.29*z,.95,-.63*z)
  }
 }
 function leg(j,upper=true,lower=true){
  const a=p.roots[j],b=p.knees[j],e=p.ankles[j],toe=p.soles[j],n=j===L
  if(upper)limb(a,b,4.54,3.16,n,1,false)
  if(!lower)return
  limb(b,e,3.45,2.31,n,1,false)
  disc(b,3.02,n?saffron:ochre)
  const v=basis(b,e,d)
  shape(v,n?yellow:saffron,[-.11,-2.21,.07,-2.74,.21,-2.63,.05,-1.05])
  line(v,ink,1.45,-.01,1.83,.23,2.14)
  line(v,dark,.57,.15,-1.64,.03,.22)
  shape(toe,n?saffron:ochre,[-4.34,-4.41,-.79,-5.8,1.56,-4.34,2.07,-2.84,5.48,-1.19,8.24,-.62,9.22,.92,7.74,2.12,-3.63,2.14,-4.71,.62],1.28)
  shape(toe,ink,[-3.98,.59,3.09,1.05,8.67,.53,8.34,1.72,4.73,2.36,-3.8,2.21])
  line(toe,jet,1.02,-3.28,-3.5,1.68,.4,4.59,-.7)
  line(toe,jet,.84,-1.67,.36,.81,-2.88,2.56,-1.74)
  line(toe,nearColor(n),.61,4.55,-.59,7.47,.02)
  boundsAt(p.feet[j],5)
 }
 function nearColor(n){return n?light:yellow}
 function arm(j,upper=true,lower=true,hand=true){
  const a=p.shoulders[j],b=p.elbows[j],f=p.fists[j],n=j===A
  const w=mid(f,b,min(.45,2.6/(dist(f,b)||1)))
  if(upper){
   const s=mid(p.shoulders[0],p.shoulders[1])
   line(first,ink,6.75,...mid(s,a,.42),...a);line(first,n?saffron:ochre,5.79,...mid(s,a,.42),...a)
   limb(a,b,3.7,2.57,n,1,false)
   disc(a,3.31,n?saffron:ochre)
   const t=basis(a,b,d)
   line(t,ink,1.55,-.06,1.41,.22,2.29,.51,2.04)
   line(t,n?light:saffron,.79,-.064,-1.51,.17,-2.42,.31,-2.53)
  }
  if(lower){
   limb(b,w,2.95,2.04,n,1,true);disc(b,2.41,n?ochre:dark)
   const t=basis(b,w,d);line(t,ink,1.13,-.03,1.45,.16,1.52,.48,1.61)
   line(t,n?yellow:saffron,.68,0,-1.6,.29,-2.16)
   line(first,ink,4.4,...w,...f);line(first,n?'#ef9d59':'#be6232',3.27,...w,...f)
  }
  if(hand){
   if(!p.leeGrip||p.leeGrip.j!==j)leeHand(c,p,j)
   boundsAt(f,4.48)
  }
 }
 function trunk(upper,lower){
  const hp=p.hip,sc=mid(...p.shoulders),v=basis(hp,sc,d)
  const T=(x,y)=>v(-y/19,x)
  boundsAt(hp,7);boundsAt(sc,9)
  if(lower){
   shape(T,ochre,[-7,-3,6,-3,7.2,1.08,5.4,5,1.19,5.83,-1.5,4.61,-5.68,5.5,-7.06,3.11],1.4)
   shape(T,dark,[-6,-2,5.68,-1.89,3.79,1.1,-2.73,2.74,-4,4.79,-6.2,4.29])
   line(T,ink,1.68,-5.66,-2.96,-5.32,3.73)
  }
  if(!upper)return
  const back=Math.sin(p.chestYaw??p.turnAngle??0)>.48
  shape(T,saffron,[-5.85,-.21,-6.16,-5.91,-9.16,-14.87,-9.07,-19.21,-5.17,-21.53,-3.07,-22.64,4.07,-22.11,8.66,-19,9.18,-15.3,6.56,-6.26,6.63,-.33,1.22,1.25],1.51)
  shape(T,ochre,[-5.82,-.58,-5.7,-6.8,-8.84,-14.54,-7.28,-19.89,-4.17,-19.52,-3.48,-14.11,-1.12,-11.62,4.34,-10.25,-1.21,-9.62,1.06,-5.6,5.43,-6.91,2.5,-4.5,-3.46,-1.54])
  shape(T,dark,[-7.4,-17.8,-4.93,-16,-3.05,-10.46,-.55,-9.81,-3.07,-9.28,-3.23,-4.18,-4.87,-2.06])
  shape(T,yellow,[-3.12,-17.95,5.57,-18.1,8.3,-16.16,7.46,-13.68,3.27,-11.43,.92,-12.12,-2.18,-12.47])
  shape(T,ink,[-7.9,-18.28,-6.24,-17.63,-3.98,-5.23,-4.37,.25,-5.84,-.43,-5.46,-5.96])
  line(T,light,.6,3.14,-16.7,7.34,-16.83,7.37,-15.49)
  line(T,dark,.68,.12,-3.71,5.39,-5.79);line(T,yellow,.69,-1.15,-2.76,5.4,-3.93)
  line(T,ink,1.8,-4.57,-20.7,.6,-19.28,4.38,-20.52)
  if(!back){
   line(T,'#703518',.67,2.02,-19.31,2.91,-12,2.03,-3.18,1.75,.38)
   line(T,light,.52,3.58,-15.42,3.54,-10.99)
   line(T,jet,1.37,2.5,-16.23,2.61,-14.73)
  }
 }
 if(mask&1)leg(1-L)
 if(mask&4)arm(1-A)
 if(mask&2)leg(L)
 if(mask&(8|131072|1048576|2097152)){
  trunk(mask&(8|131072|1048576),mask&(8|131072|2097152))
  if((mask&8)&&p.knees[L][1]<p.hip[1]-1.5)leg(L)
 }
 if(mask&16)head()
 if(mask&32)arm(A)
 if(mask&(64|524288))arm(1-A,false,true,true)
 if(mask&128)leg(L,false,true)
 if(mask&512)leg(1-L,false,true)
 if(mask&2048)leg(1-L,true,false)
 if(mask&4096)leg(L,true,false)
 if(mask&8192)arm(1-A,true,false,false)
 if(mask&16384)arm(A,true,false,false)
 if(mask&32768)arm(1-A,false,true,false)
 if(mask&65536)arm(A,false,true,false)
 if(mask&256)arm(A,false,false,true)
 if(mask&1024)arm(1-A,false,false,true)
 if(mask&262144&&p.knees[L][1]<p.hip[1])leg(L,false,true)
 c.restore()
}