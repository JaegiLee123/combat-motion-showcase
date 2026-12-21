import {flame} from './lubu-art.js?v=20261221_092647_codex'
import {at,detail,brush,canvas,halo,clamp,mix,blend,segment,win,ink,pale} from './lubu-ink.js?v=20261221_092647_codex'
const {PI,min,max,sin,cos,hypot,abs,round,sqrt,atan2}=Math
const copy=canvas(480,270)
export function distort(c,[x,y],t,k){
 if(t<0||t>4)return
 const m=c.getTransform(),X=round(x*m.a+m.e),Y=round(y*m.d+m.f)
 const r=round(42+k*4),power=[.6,1,.61,-.33,-.19][t]*k*.85
 copy.clearRect(0,0,480,270);copy.drawImage(c.canvas,0,0)
 c.save();c.resetTransform()
 for(let i=-r+1;i<r;i++){
  const u=1-(i/r)**2,w=round(r*sqrt(u)),delta=round(power*u*2.5)
  c.drawImage(copy.canvas,X-w,Y+i-round(i*power*u*.043),2*w,1,X-w-delta*.14,Y+i,2*w+delta,1)
 }
 c.restore()
}
const rand=(j)=>{const a=sin(j*137.99)*6993.17;return a-Math.floor(a)}
function ember(c,a,t,i,scale=1){
 const {poly}=brush(c)
 const life=9+rand(i+2)*17,u=t/life
 if(u>=1||u<0)return
 const angle=(rand(i+5)-.53)*6.12,speed=scale*(.7+rand(i+3)*4.19)
 const x=a[0]+cos(angle)*speed*(t+2),y=a[1]+sin(angle)*speed*(t+2)-1.07*t+.078*t*t
 const r=(1-u)*speed*(i%3===0?3:1.24),h=min(1.55,r*.36)
 at(c,[x,y],angle)
 poly(['#ff3721','#ff7550','#ffc477','#ffda84','#ff1a10'][i%5],[-r,0,r*.09,-h,r*.85,0,0,h])
 c.restore()
}
function dragon(c,q,e,t,a){
 const k=win(t,-15,-6,5,17)
 if(k<.01)return
 const [x,y]=a.tip
 const r=q.s.i?198:186
 c.save();c.globalAlpha=k*.98
 c.translate(x+clamp(t,-12,9)*3.4+29,y-(q.s.i?50:14)-1.56*t)
 c.rotate(-.09-.055*cos(t*.26))
 halo(c,-49,-19,75,'#fe172bad')
 c.globalCompositeOperation='lighter';halo(c,-26,-15,39,'#fb1b1b91')
 c.globalCompositeOperation='source-over'
 c.drawImage(flame,0,134,360,116,-r,-68,r+7,73)
 c.globalCompositeOperation='lighter';halo(c,-33,-39,13,'#ffdd937f')
 for(let j=0;j<14;j++){
  const u=rand(j)+t*.033,r=80+80*rand(j+3)
  ember(c,[-r,23*sin(u*6)-32],(t+15+j)%14,j+4,.5)
 }
 c.restore()
}
function stroke(c,pts,col,width,hue='.7'){
 if(pts.length<2)return
 const a=pts[0],b=pts.at(-1),grad=c.createLinearGradient(...a,...b)
 grad.addColorStop(0,col+'00');grad.addColorStop(.43,col+'7c');grad.addColorStop(1,col)
 c.strokeStyle=grad;c.lineWidth=width;c.lineCap='round';c.lineJoin='round'
 c.beginPath();c.moveTo(...a)
 for(let j=1;j<pts.length-1;j++){const h=blend(pts[j],pts[j+1],.5);c.quadraticCurveTo(...pts[j],...h)}
 c.lineTo(...b);c.stroke()
}
export function fireTrail(c,q,f,marks){
 const p=q.get(f),a=marks(p),{curve}=detail(c)
 for(const e of q.s.beats){
  const t=f-e.frame
  if(e.kind==='hooves'||t< -22||t>20)continue
  const spear=e.kind==='thrust'||e.kind==='dragon',r=e.power*.25
  const hot=win(t,-19,-6,3,13)
  if(!hot)continue
  c.save();c.globalAlpha=hot
  halo(c,...a.base,45,'#f9083095');halo(c,...a.tip,27,'#ff1c33b1')
  if(t<0)for(let j=0;j<18;j++){
   const u=(t+26+j*7)%14/14,w=rand(j)*6.29,x=a.base[0]+cos(w)*u*47,y=a.base[1]+sin(w)*u*49
   brush(c).line(j%2?'#ff3426':'#ffbf62',.88,x,y,x-cos(w)*3.4,y-sin(w)*3.4)
  }
  c.restore()
  if(e.power>4&&t<6){
   c.save();c.globalAlpha=hot*.83
   for(let k=0;k<8;k++){
    const angle=k*.7854+f*.05,pts=[a.base]
    for(let j=1;j<8;j++){
     const bend=angle+.65*(rand(3*k+j*5+Math.floor(f/2))-.5)
     pts.push([a.base[0]+cos(bend)*j*6,a.base[1]+sin(bend)*j*5])
    }
    stroke(c,pts.toReversed(),'#f20927',2.25);stroke(c,pts.toReversed(),'#ffbc87',.66)
   }
   c.restore()
  }
  if(t< -15)continue
  const samples=[]
  for(let i=f;i>=max(0,f-10);i--){
   const u=marks(q.get(i))
   if(samples.length>=2){
    const [b,d]=samples.slice(-2).map(g=>g.tip)
    if((b[0]-d[0])*(d[0]-u.tip[0])+(b[1]-d[1])*(d[1]-u.tip[1])<0)break
   }
   samples.push(u)
  }
  samples.reverse()
  c.save();c.globalAlpha=hot
  for(let j=1;j<samples.length;j++){
   let a=samples[j-1],b=samples[j]
   const z=j/samples.length
   const m=blend(a.base,a.tip,.09),n=blend(b.base,b.tip,.09)
   const alpha=c.globalAlpha
   c.globalAlpha*=z*z*.79
   brush(c).poly('#db051f',[...m,...a.tip,...b.tip,...n])
   c.globalAlpha=alpha
  }
  c.globalCompositeOperation='lighter'
  for(const [i,col] of ['#9d001e55','#cb021e8c','#f22224c5','#ff712d','#fff0a4'].entries()){
   const pts=samples.map(g=>blend(g.base,g.tip,.87))
   stroke(c,pts,col.slice(0,7),[28,18,10,4,1.42][i]*r)
  }
  for(let k=0;k<5;k++){
   const pts=samples.map(u=>blend(u.base,u.tip,.21+k*.23))
   stroke(c,pts,k===4?'#ffe5bd':'#fd1d17',k===4?.84:1.32)
  }
  if(spear){
   for(let j=0;j<6;j++){
    const w=(j-2.5)*6
    curve(j%2?'#f22515':'#ff541e',1.23,[a.base[0]-56,a.base[1]+w],[a.base[0],a.base[1]+w*1.5],[a.tip[0]+7,a.tip[1]])
   }
  }
  c.restore()
  if(e.kind==='dragon')dragon(c,q,e,t,marks(q.get(e.frame)))
 }
}
function fracture(c,x,t,k){
 const {line,poly}=brush(c)
 for(let j=0;j<18;j++){
  const l=rand(j)*2-1,u=min(t/7,1)
  const a=x+u*l*61,b=223-u*(8+rand(j+6)*33)*(1-abs(l))+.065*t*t
  const w=(1-abs(l))*7
  if(b<222)poly('#39152a',[a-w,b+5,a,b-3,a+w,b+1,a+1,b+9],.8,'#ec5639')
  line('#ff4731',.6,x,222,a,223)
 }
}
export function burst(c,q,f,marks,fx){
 const {poly,ring,line}=brush(c)
 for(const e of q.s.beats){
  const t=f-e.frame,k=e.power,r=k*.25,p=q.get(e.frame),a=marks(p)
  const foot=e.kind==='hooves',ground=e.kind==='ground'
  let x=foot?p.horse.legs[3].sole[0]:a.tip[0],y=foot?223:ground?min(222,a.tip[1]+5):a.tip[1]
  if(fx.warp)distort(c,[x,y],t,k)
  if(!fx.impact||t< -2||t>27)continue
  if(t===-2||t===0||t===1){
   c.save();c.globalCompositeOperation=fx.transparent?'source-atop':'lighter'
   c.globalAlpha=t===-2?.2:t===0?.47:.26
   if(q.s.id==='ride-dragon')halo(c,x-7,y,89,'#ff351757')
   else halo(c,x-63,y,146,'#ff35176e')
   if(!fx.transparent)halo(c,x-44,227,113,'#ff3a2891')
   c.restore()
  }
  if(t<0)continue
  c.save()
  if(foot||ground){c.globalAlpha=win(t,-1,1,7,21);fracture(c,x,t,k)}
  if(t<12){
   c.globalAlpha=(1-t/12)**1.24
   halo(c,x,y,r*83,'#f108249d')
   c.globalCompositeOperation='lighter'
   halo(c,x,y,r*55,'#ff250aef');halo(c,x,y,r*28,'#ffb434e0')
   if(t<5){
    const w=[1,.97,.65,.33,.1][t]
    for(let j=0;j<19;j++){
     const v=rand(j+5)*6.28,L=(9+rand(j+7)*49)*w*r
     at(c,[x,y],v);poly(j%3?'#ff7b29':'#ffd67d',[0,-2.34,L,-.2,L*.46,1.7,0,2.8]);c.restore()
    }
    ring('#fffbc8',x,y,r*w*10)
    poly('#ffffdd',[x-71*w,y,x-3,y-1.6,x+67*w,y,x+3,y+1.6])
   }
   c.restore()
  }else c.restore()
  for(let j=0;j<41;j++)ember(c,[x,y],t,j,r)
  if(ground||foot){
   c.save();c.globalAlpha=clamp(1-t/23)
   for(let k=0;k<14;k++){let v=(rand(k)-.5)*2
    ring('#b250314b',x+v*t*4,224-t*rand(k+2)*1.6,3+t*.9,4+t*.37)
   }
   c.restore()
  }
 }
}