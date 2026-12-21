import {bareArms} from './lee-arms.js?v=20261221_092647_codex'
// Shared amber ink for signature encounters, solo drills and transparent exports.
// The trail sampler follows the moving end of the tool or the striking limb in pose space.
const {cos,sin,PI,max,min,abs,hypot,atan2}=Math
const blend=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const len=a=>hypot(...a)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const kick=['side','high','leapKick','oblique','low','round']
const blank=['feint','slip','shoot','lift','control','pose']
export const goldBeat=e=>!blank.includes(e.kind)
export function beatPoint(p,e){
 if(e.kind==='rod'||e.kind==='spin')return p.leeGrip.tip
 if(e.kind==='elbow')return p.elbows[e.hand||0]
 if(e.kind==='slam')return [p.hip[0]+p.d*10,139]
 if(kick.includes(e.kind))return p.soles[0](e.kind==='side'?4:7.9,1)
 return p.fists[e.hand||0]
}
function origin(p,e){
 if(e.kind==='rod'||e.kind==='spin')return p.leeGrip.hinge
 if(e.kind==='elbow')return p.shoulders[e.hand||0]
 return kick.includes(e.kind)?p.knees[0]:p.elbows[e.hand||0]
}
function fill(c,color,...pts){
 c.fillStyle=color;c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fill()
}
function line(c,col,w,a,b){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
}
function glint(c,x,y,s,alpha=1){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(.33)
 fill(c,'#fff8ae',[-s,0],[-.16*s,-.14*s],[0,-1.7*s],[.16*s,-.14*s],[s,0],[.16*s,.14*s],[0,1.7*s],[-.16*s,.14*s]);c.restore()
}
function light(c,x,y,s,col,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,s)
 g.addColorStop(0,col);g.addColorStop(1,'#ff9c0000')
 c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2);c.restore()
}
export function goldPath(get,e,f,limit=5){
 const path=[]
 let prev
 for(let i=0;i<=min(f,limit);i++){
  const p=get(f-i),tip=beatPoint(p,e)
  if(!tip)break
  if(i){
   const v=sub(path.at(-1).tip,tip)
   if(len(v)<.15||prev&&dot(prev,v)<=0)break
   prev=v
  }
  path.push({tip,root:origin(p,e)})
 }
 return path
}
export function goldWake(c,get,e,f,boost=true,trail=true){
 if(!e||e.kind==='slam')return
 const rod=e.kind==='rod'||e.kind==='spin',foot=kick.includes(e.kind)
 const limit=rod?6:foot?5:4
 const path=goldPath(get,e,f,limit)
 if(path.length<2)return
 const [now,then]=path,v=sub(now.tip,then.tip),speed=len(v),energy=min(1,speed/(rod?10:7))
 if(speed<(rod?1.52:1.84))return
 const strong=boost&&speed>4
 c.save();c.globalCompositeOperation='lighter'
 if(trail)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=1-(i-1)/limit
  const A=(t)=>blend(a.root,a.tip,t),B=t=>blend(b.root,b.tip,t)
  c.globalAlpha=u*energy*.21
  fill(c,'#ff9114',A(.16),A(1.04),B(1.04),B(.16))
  c.globalAlpha=u*energy*.25
  fill(c,'#ffc834',A(.74),A(1.07),B(1.07),B(.74))
  c.globalAlpha=u*energy
  line(c,'#ff9214',1.8*u,A(1.02),B(1.02))
  line(c,'#fff9b7',.81*u,A(1.06),B(1.06))
  line(c,'#ffe98a',.49*u,A(.82),B(.82))
  if(foot||rod)line(c,'#f7900f',.44*u,A(.42),B(.42))
  if(i%2===1&&energy>.55)glint(c,...B(.92),.67+.51*u,u)
 }
 if(strong){
  const a=now.tip,r=now.root,d=sub(a,r),w=len(d)||1,n=[-d[1]/w,d[0]/w],end=blend(a,r,-min(.29,4.7/w)*energy)
  for(let k of [-1,1]){
   const s=rod?1.1:3.12,y=[a[0]+n[0]*k*s,a[1]+n[1]*k*s]
   c.globalAlpha=.66*energy
   fill(c,'#ffb827',blend(r,y,.35),[y[0]+n[0]*k,y[1]+n[1]*k],end)
   line(c,'#fff9b7',.6,y,end)
  }
 }
 c.restore()
}
export function goldHit(c,at,e,t,reply='yield',dir=1,boost=true){
 if(!at||t<0||t>16||reply==='evade'||!goldBeat(e))return
 const block=reply==='guard',foot=kick.includes(e.kind),weapon=e.kind==='rod'
 const heavy=e.power>=4,k=(block?.41:heavy?1.12:.75)*(e.scale||1)
 const t1=t/16,energy=(1-t1)**1.7
 const theta=(e.angle??(e.kind==='slam'||e.kind==='pound'?80:e.kind==='high'?-21:e.kind==='oblique'?36:foot?-8:0))*PI/180
 c.save();c.translate(...at.slice(0,2));c.scale(dir*k,k);c.rotate(theta)
 c.globalCompositeOperation='lighter'
 light(c,0,0,27+4*t,'#ffb52b',.42*energy)
 c.globalCompositeOperation='source-over'
 if(t<5){
  const w=[1,.88,.49,.32,.16][t]
  c.globalAlpha=w
  for(let j=0;j<7;j++){
   const a=j*PI/3.5+.12,h=2.5+(j%3)*3.4
   fill(c,'#fff4a7',[0,-1.4],[-2.7,1],[cos(a)*h,sin(a)*h],[1.9,2.5])
  }
  fill(c,'#fffdf5',[-3.5,-1.18],[.5,-3.66],[boost?(foot?24:weapon?17:14)-2*t:3.8,0],[1.1,3.5],[-4,1.1])
  glint(c,0,0,4.8*w)
  if(weapon){
   c.save();c.rotate(e.angle<0?-.81:.95)
   fill(c,'#ffaf0c',[-19*w,0],[-1,-1.7],[26*w,0],[2,1.2]);line(c,'#fff7bb',.9,[-16*w,0],[23*w,0]);c.restore()
  }
  if(foot)for(const s of [-1,1])fill(c,'#ffbe23',[0,2*s],[6,7*s],[-9,19*s],[-3,8*s])
 
 }
 const many=block?7:weapon?16:heavy?17:12
 for(let i=0;i<many;i++){
  const rot=(i*2.401+e.frame*.035),angle=i%4?sin(rot)*1.63:rot
  const v=.48+.52*abs(sin(i*8.39+1.22))
  const far=(5+(1-(1-t1)**3)*43)*v,sz=(i%3===0?19:11)*energy*v
  const x=far*cos(angle),y=far*sin(angle)+t*t*.037
  c.globalAlpha=.92*energy
  const u=cos(angle)*sz,q=sin(angle)*sz
  fill(c,i%3?'#ffb312':'#ffdf69',[x-u*.64,y-q*.66],[x+.76*sin(angle),y-.76*cos(angle)],[x+u,y+q],[x-.76*sin(angle),y+.76*cos(angle)])
  line(c,'#fff6b7',.4,[x,y],[x+u*.89,y+q*.89])
  if(t>2&&i%4===1)glint(c,x,y,1.28*abs(sin(t*.65+i))+1,energy)
 }
 if(t<10&&!block){
  for(let j=0;j<(heavy?3:2);j++){
   const h=4+t*(2.7+j*.29)+j*2.3
   c.globalAlpha=(1-t/10)**1.5;c.lineWidth=j===0?1.4:.52;c.strokeStyle=j===1?'#ff9805':'#ffeb77'
   c.beginPath();c.ellipse(0,0,h*(weapon?.45:.57),h,j*.06,-1.22-j*.14,1.5+j*.18);c.stroke()
  }
 }
 c.restore()
}
export function pickBeat(beats,f){
 const hits=beats.filter(goldBeat)
 return hits.filter(e=>f>=e.frame-7&&f<=e.frame+16).sort((a,b)=>Math.abs(f-a.frame)-Math.abs(f-b.frame))[0]
}
export function refineBruce(scene,s,f){
 const p=scene.poses[0],e=pickBeat(s.beats,f),t=e?f-e.frame:-90
 const nose=s.id.endsWith('nose-flick-counter'),fade=f<9||f>s.count-9
 p.leeHands=[null,null]
 if(fade||s.id.endsWith('one-inch-punch')&&f<31)p.leeHands[1]='measure'
 if(nose&&f>=9&&f<=19)p.leeHands[0]='brush'
 if(s.id.endsWith('flying-dragon-kick')&&f>=15&&f<=24)p.leeHands[1]='dart'
 if(e&&t>=-2&&t<5){
  const isFinal=e===s.beats.at(-1)
  p.leeFace=isFinal&&t>=-1?'lee/kiai':'lee/breath'
  if(kick.includes(e.kind)&&t>=0)p.leeHands[1]='fan'
 }else if(nose&&f>=10&&f<=17)p.leeFace='lee/profile'
 else if(p.roar<.09&&p.expression==='fierce')p.leeFace='lee/guard'
 if(e&&t>=-7&&t<12&&['side','leapKick','straight','hook','high'].includes(e.kind)){
  const u=min(1,(t+7)/6,(12-t)/7)
  if(['leapKick','straight','hook'].includes(e.kind))p.head[1]-=u*(e.kind==='leapKick'?4.1:2.35)
  if(e.kind==='side'||e.kind==='leapKick'){
   const j=p.frontArm??0, v=p.shoulders[j]
   for(const key of ['elbows','hands','fists']){
    const [x,y]=key==='elbows'?[-9,9]:key==='hands'?[.5,15]:[4,15]
    p[key][j]=blend(p[key][j],[v[0]+p.d*x,v[1]+y],u)
   }
   if(e.kind==='leapKick'){
    const far=p.shoulders[1-j]
    for(const key of ['elbows','hands','fists']){
     const [x,y]=key==='elbows'?[11,7]:key==='hands'?[15,-4]:[16,-8]
     p[key][1-j]=blend(p[key][1-j],[far[0]+p.d*x,far[1]+y],u)
    }
   }
   p.leeHands[j]='fan'
  }
 }
 const posed=bareArms(p,s,f)
 scene.poses[0]=posed
 if(e&&t>=0&&t<6&&['straight','body','hook','pound','elbow'].includes(e.kind))scene.point=beatPoint(posed,e).slice(0,2)
 if(scene.impactFrame){scene.impactFrame.ink='#211726';scene.impactFrame.accent='#ffba23';scene.impactFrame.rim='#ffe485'}
 if(scene.defenderFlash)scene.defenderFlashColor='#ffe28b'
 return scene
}