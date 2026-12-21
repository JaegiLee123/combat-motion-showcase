import {spirit} from './musashi-art.js?v=20261221_092647_codex'
import {brush,detail,halo,at,canvas,clamp,mix,blend,win} from './musashi-ink.js?v=20261221_092647_codex'
const {sin,cos,PI,sqrt,min,max,abs,hypot,atan2,round,floor}=Math
const tau=2*PI,blue='#0865ff',cyan='#15e7ff',ice='#d6ffff'
const rnd=(j)=>{let a=sin(j*639+651.54)*20216.531;return a-floor(a)}
function star(c,x,y,r,t=0,color=ice){
 const {poly}=brush(c)
 at(c,[x,y],t);poly(color,[-r,0,-.11*r,-.1*r,0,-r*.64,.1*r,-.11*r,r,0,.1*r,.09*r,0,r*.64,-r*.08,r*.09]);c.restore()
}
function line(c,pts,color,w,taper=true){
 if(pts.length<2)return
 let pen=color
 if(taper){
  pen=c.createLinearGradient(...pts[0].slice(0,2),...pts.at(-1).slice(0,2))
  pen.addColorStop(0,color+'00');pen.addColorStop(.33,color+'6a');pen.addColorStop(1,color)
 }
 c.beginPath();c.moveTo(...pts[0].slice(0,2))
 for(let i=1;i<pts.length-1;i++)c.quadraticCurveTo(...pts[i].slice(0,2),...blend(pts[i],pts[i+1],.5))
 c.lineTo(...pts.at(-1).slice(0,2));c.lineCap='round';c.lineJoin='round';c.strokeStyle=pen;c.lineWidth=w;c.stroke()
}
function bolt(c,a,b,seed,width){
 const pts=[a],N=14
 for(let j=1;j<N;j++){
  let [x,y]=blend(a,b,j/N)
  pts.push([x+(rnd(seed*7+j)-.5)*width,y+(rnd(seed*5+j)-.5)*width*.45])
 }
 pts.push(b)
 line(c,pts,'#385aff78',3,false);line(c,pts,'#77e9ff',1.16,false);line(c,pts,'#eafaff',.45,false)
}
export function center(p,e){
 const [a,b]=p.swords
 if(e.blade!==2){
  let sw=p.swords[e.blade]
  return e.kind==='ground'?[sw.tip[0],-.54]:e.kind==='guard'?sw.at(sw.reach*.64):sw.at(sw.reach*.92)
 }
 const [dx,dy]=a.u,[tx,ty]=b.u,x=b.origin[0]-a.origin[0],y=b.origin[1]-a.origin[1]
 const t=(x*ty-y*tx)/(dx*ty-dy*tx)
 return a.at(clamp(t,6,a.reach-1))
}
function ripple(c,x,y,t,v){
 if(t<0||t>23)return
 const {ring}=brush(c)
 c.save();c.globalAlpha*=.88*(1-t/23)
 for(let j=0;j<2;j++){
  const w=(1+(t+3*j)*v)
  c.beginPath();c.ellipse(x,y,w,w*.111,-.015,0,tau);c.strokeStyle=j?cyan:'#4276ff';c.lineWidth=1.2-j*.69;c.stroke()
 }
 for(let j=0;j<23;j++){
  const speed=(rnd(j+39)-.5)*v*2.1,y1=y-(.3+rnd(j)*1.7)*t+.088*t*t
  if(y1<y)ring(j%2?ice:'#42bbff',x+speed*t,y1,.22+rnd(28+j)*.52,.6+rnd(6+j)*.47)
 }
 c.restore()
}
export function spiritArt(c,q,f){
 const p=q.get(f),s=q.s
 for(const e of s.beats){
  const t=f-e.frame,k=e.power,[x,y]=center(q.get(e.frame),e),epic=k>=5
  if(t< -36||t>35)continue
  if(epic&&t<9){
   const strength=win(t,-36,-15,-1,8),[X,Y]=p.hip
   c.save();c.globalAlpha*=strength
   halo(c,X,Y-8,48,'#155cff89')
   for(let i=0;i<54;i++){
    const z=((t+42+i*11)%19)/19,a=t*.053+rnd(i)*tau
    let radius=12+z*40
    line(c,[[X+cos(a-.21)*radius,Y-12+sin(a-.21)*radius*.72],[X+cos(a)*(radius-6),Y-14+sin(a)*(radius-6)*.72]],i%2?'#75c6ff':'#298aff',rnd(i)*.89+.12)
   }
   for(let j=0;j<3;j++){
    let z=(36+t+5*j)%17/17
    c.beginPath();c.ellipse(X,-.7,7+32*z,1.5+3*z,0,0,tau);c.lineWidth=.41;c.strokeStyle='#71dfff';c.stroke()
   }
   c.restore()
  }
  if(e.kind==='tiger'&&t>=-15&&t<24){
   const strength=win(t,-15,-5,7,23),xx=x+20+clamp(t,-12,12)*1.96,yy=y-3-.36*t
   c.save();c.globalAlpha*=strength
   at(c,[xx,yy],-.11+.10*sin(t*.14))
   halo(c,-30,-21,53,'#0576ffd6');halo(c,-4,-25,23,'#23e4ff88')
   c.drawImage(spirit,0,0,640,206,-132,-51,144,46.35)
   c.globalCompositeOperation='lighter';halo(c,-4.7,-33.5,8,'#54d3ffbc')
   star(c,-4.6,-33,6,-.11)
   for(let j=0;j<15;j++){
    const u=(t+j*5+22)%18/18,X=-rnd(j)*49-u*93,Y=-26+sin(j)*24
    line(c,[[X-8,Y+cos(j+t)*2],[X,Y]],'#88feff',.5)
   }
   c.restore();c.restore()
  }
  if(e.kind==='wave'&&t>=-20&&t<34){
   // Keep the crossing legible before the surf climbs past the blades.
   const rise=win(t,-20,-5,-1,7),crest=win(t,-1,6,12,34)
   const a=.25*rise+crest,xx=x-111+clamp(t,-19,21)*1.64
   c.save();c.globalAlpha*=a
   halo(c,xx+87,-29,58,'#0e6bffb0')
   const h=68,yy=-h-5*sin((t+11)*.088)+2+max(0,t-12)*1.12+30*(1-crest)
   c.beginPath();c.rect(xx-14,-116,236,117);c.clip()
   c.drawImage(spirit,0,214,640,218,xx,yy,181,h)
   for(let i=0;i<66;i++){
    let a=rnd(i)*PI,u=(t+20+i*11)%26/26
    let X=xx+123+cos(a)*u*53+i%11,Y=yy+6-sin(a)*u*39+u*u*36
    brush(c).ring(i%3?'#c7ffff':'#388dff',X,Y,.33+rnd(i)*.77,1.16)
   }
   c.restore();ripple(c,x,0,t+3,3.3)
  }
  if((e.kind==='spark'||e.kind==='storm')&&t>=-7&&t<11){
   const z=e.kind==='storm'?1:.43
   c.save();c.globalAlpha*=win(t,-7,-1,4,11)
   for(let i=0;i<4;i++){
    let X=x+(rnd(i+8)-.5)*43
    bolt(c,[X,-117],[x,y],i*3+floor(f/2),19*z)
    bolt(c,[x,y],[x+(rnd(i+23)-.43)*36,y-7-rnd(i+6)*22],f+i,6)
   }
   c.restore()
  }
  if(e.kind!=='guard')ripple(c,p.feet[1][0],0,t,k*.42)
 }
}
function swash(c,q,j,e,f){
 const body=q.get(f),t=f-e.frame
 const hits=e.kind==='guard',force=hits?.45:e.power*.24,hot=win(t,-14,-4,2,11)
 if(hot<=0)return
 const sword=body.swords[j],a=sword.tip,points=[]
 const hue=j?'#4232fa':'#005dff',lit=j?'#9179ff':'#15dfff',core=j?'#d9e4ff':ice
 c.save();c.globalAlpha*=hot
 halo(c,...a.slice(0,2),14,j?'#6246ff97':'#009fff97')
 if(t<0){
  const g=sword.at(5+(-t/14)*30)
  star(c,g[0],g[1],3.5+2*sin(f*.41),sword.angle,core)
 }
 for(let i=f;i>=max(0,f-(e.power>4?10:8));i--){
  let sw=q.get(i).swords[j]
  if(q.s.mode==='iai'&&i<32)break
  if(points.length>=2){
   const [a,b]=points.slice(-2).map(q=>q.tip),d=sw.tip
   if((a[0]-b[0])*(b[0]-d[0])+(a[1]-b[1])*(b[1]-d[1])<-.005)break
  }
  points.push(sw)
 }
 points.reverse()
 if(points.length>1){
  for(let k=1;k<points.length;k++){
   let a=points[k-1],b=points[k],r=k/points.length
   const band=(s,t,cl,opacity)=>{
    c.globalAlpha=hot*r*r*opacity
    brush(c).poly(cl,[...a.at(a.reach*s).slice(0,2),...a.at(a.reach*t).slice(0,2),...b.at(b.reach*t).slice(0,2),...b.at(b.reach*s).slice(0,2)])
   }
   band(.32,.96,hue,.42);band(.56,1.04,hue,.7);band(.86,.99,lit,.5)
  }
  c.globalAlpha=hot
  c.globalCompositeOperation='lighter'
  const curve=(v,w,col)=>line(c,points.map(b=>b.at(b.reach*v)),col,w*force)
  c.globalAlpha=hot*.37;curve(.94,11,hue);curve(.95,6,hue)
  c.globalAlpha=hot*.83;curve(.92,3.2,lit);curve(.927,1.63,core);curve(1.06,.56,lit)
  curve(.63,.62,lit);curve(.79,.43,core)
  if(e.power>3.9)curve(1.13,.36,ice)
  if(e.kind==='draw'||e.kind==='thrust'){
   for(let i=0;i<7;i++){
    let y=(i-3)*1.6;line(c,[[a[0]-54,a[1]+y*1.4],[a[0]-25,a[1]+y],[a[0]+6,a[1]]],i%2?blue:lit,.87)
   }
  }
 }
 c.restore()
}
export function trail(c,q,f){
 const p=q.get(f)
 if(p.pace>.02){
  const last=q.get(f-2)
  if(p.hip[0]-last.hip[0]>2.8){
   for(const [point,off] of [['head',-4],['chest',-9],['hip',-9]]){
    let pts=[]
    for(let t=f;t>=max(0,f-7);t--){
     let [x,y]=q.get(t)[point]
     if(pts.length&&x>pts.at(-1)[0]-off)break
     pts.push([x+off,y])
    }
    pts.reverse()
    line(c,pts,blue,5);line(c,pts,cyan,1.4)
   }
  }
 }
 for(const e of q.s.beats){
  const t=f-e.frame
  if(t< -15||t>=12)continue
  if(e.blade!==0)swash(c,q,1,e,f)
  if(e.blade!==1)swash(c,q,0,e,f)
 }
}
const copy=canvas(480,270)
function warp(c,[x,y],t,k){
 if(t<0||t>4)return
 const a=c.getTransform(),X=round(a.a*x+a.e),Y=round(a.d*y+a.f)
 const r=round(26+k*4),amplitude=[1,.84,.37,-.23,-.09][t]*k*.79
 copy.clearRect(0,0,480,270);copy.drawImage(c.canvas,0,0)
 c.save();c.resetTransform()
 for(let h=1-r;h<r;h++){
  let u=1-(h/r)**2,w=round(r*sqrt(u)),shift=round(amplitude*u*2.7)
  c.drawImage(copy.canvas,X-w,Y+h-round(h*amplitude*u*.064),w*2,1,X-w+shift*.11,Y+h,w*2+shift,1)
 }
 c.restore()
}
export function burst(c,q,f,fx){
 const {ring,line:stroke,poly}=brush(c)
 for(const e of q.s.beats){
  const t=f-e.frame,guard=e.kind==='guard',ground=e.kind==='ground',h=q.get(e.frame),a=center(h,e),v=guard?.45:e.power*.24
  if(t< -1||t>25)continue
  const [x,y]=a
  if(fx.warp&&!guard)warp(c,a,t,e.power)
  if(!fx.impact)continue
  c.save()
  if(!guard&&t===-1&&e.power>=4&&!fx.transparent){
   c.fillStyle='#071f5652';c.fillRect(-300,-160,600,245)
   star(c,x,y,7,.15)
  }
  if(t<0){c.restore();continue}
  if(ground){
   c.save();c.globalAlpha*=1-t/26
   for(let j=0;j<20;j++){
    const s=(rnd(j)-.5)*2,b=x+s*min(t*5.76,38),H=max(-(.5+rnd(j)*2.9)*t+.15*t*t,-34)
    stroke('#74e6ff',.53,x,0,b,1.7*s)
    if(H<0)poly('#426190',[b-3,H+1,b,H-2,b+1,H,b+1,H+3],.65,'#081936')
   }
   c.restore()
  }
  if(t<12){
   c.save();c.globalAlpha*=(1-t/12)**1.38
   halo(c,x,y,31*v,'#0957ffb5')
   c.globalCompositeOperation='lighter';halo(c,x,y,16*v,'#0796ffc9');halo(c,x,y,7*v,'#20efffcf')
   if(t<5){
    let d=v*[1,.79,.49,.28,.1][t]*(e.blade===2?.51:ground?.67:e.kind==='thrust'?.78:.83)
    for(let i=0;i<(guard?6:16);i++){
     let w=rnd(i)*tau,r=(4+20*rnd(i+19))*d
     at(c,[x,y],w);poly(i%2?cyan:ice,[0,-1,r,-.1,r*.37,.67,0,1.8]);c.restore()
    }
    const theta=h.swords[e.blade===1?1:0].angle
    ring(ice,x,y,3.21*d)
    if(ground){poly(ice,[x-25*d,y,x-2,y-d,x-3,y-34*d,x+2,y-2*d,x+32*d,y,x,y+d])}
    else{star(c,x,y,25*d,theta);if(e.blade===2)star(c,x,y,24*d,h.swords[1].angle)}
   }
   if(!guard){
    c.beginPath();c.ellipse(x,y,(4+1.35*t)*v,(6+t*2.88)*v,.61,0,tau);c.strokeStyle=cyan;c.lineWidth=.74;c.stroke()
   }
   c.restore()
  }
  for(let i=0;i<(guard?13:46);i++){
   let age=t/(8+rnd(i+6)*18)
   if(age>=1)continue
   let angle=rnd(i+1)*tau,speed=v*(.3+rnd(i+88)*2.47)
   let X=x+cos(angle)*speed*(t+1),Y=y+sin(angle)*speed*t-.39*t+.032*t*t
   let r=(1-age)*speed*(i%4===0?3.13:1.06)
   at(c,[X,Y],angle);poly([cyan,ice,'#619aff','#7b7aff',ice][i%5],[-r,0,0,-r*.22,r,0,0,r*.22]);c.restore()
   if(i%9===0)star(c,X,Y,2.9*(1-age),.06*t)
  }
  c.restore()
 }
}
