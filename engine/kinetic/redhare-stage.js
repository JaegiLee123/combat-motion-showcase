import {paintRedHare} from './redhare-art.js?v=20261221_092647_codex'
import {sampleRedHarePose} from './redhare-motion.js?v=20261221_092647_codex'
import {brush,canvas,clamp,halo,ink,fire,steel,pale,detail} from './lubu-ink.js?v=20261221_092647_codex'
const {sin,cos,PI,max,min,abs,round}=Math
const mist=canvas(720,405),bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
export function breath(c,p){
 if(!p.breath)return
 const snort=p.mode==='snort',t=snort?p.f-22:p.f%(p.fatigue?.1+43:76),k=p.fatigue||0
 if(t<0||t>40)return
 const x=p.headSocket[0]+26,y=p.headSocket[1]+7+6*k
 if(snort){
  const {ring,line}=brush(c)
  // A short dense jet followed by detached puffs and fine condensation.
  const jet=sin(PI*clamp(t/21)),start=[x-3,y-18*p.neigh+22*sin(p.headPitch)]
  c.save()
  c.globalAlpha=jet*.72
  line('#995456b0',3,...start,x+8,start[1]+4,x+19,start[1]+6)
  line('#fff4cd',1.65,...start,x+8,start[1]+3,x+19,start[1]+5)
  for(let i=0;i<25;i++){
   const u=(t-i%9)/29
   if(u<0||u>=1)continue
   const a=x+u*(32+13*sin(i*3)),b=start[1]+u*(16*cos(7*i)+31)-u*u*17
   c.globalAlpha=sin(u*PI)**1.33
   ring('#7c3e5359',a+1,b+2,3.7+10*u,2+7*u)
   ring(i%3?'#ffe9cda1':'#ffbe8c9f',a,b,3+9*u,1.72+6*u)
   if(i%3===0)ring('#ffe8cc',a+u*14,b+u*5,.54,.73)
  }
  c.restore()
  return
 }
 mist.clearRect(0,0,720,405)
 for(let l=0;l<3;l++){
  let a=clamp((t-3*l)/34),s=sin(PI*a)
  if(s<=0)continue
  const r=14*s+1.2,cx=(x+18*a+3*l)*1.5,cy=(y+sin(4*a)*4-l*3)*1.5
  mist.fillStyle=['#ffb679','#ffd6be','#f9e5cd'][l]
  for(let j=-16;j<17;j++)for(let i=-24;i<25;i++){
   const z=1-((i*.7)**2+j*j)/(r*r)
   if(z<=0)continue
   let d=bayer[((j+16)%4)*4+(i+24)%4]/16
   mist.globalAlpha=z*s*(.12+k*.08)*(1+d);mist.fillRect(round(cx)+i,round(cy)+j,1,1)
  }
 }
 c.drawImage(mist.canvas,0,0,480,270)
}
export function hoofDust(c,p,sample){
 const {ring,poly}=brush(c)
 for(let j=0;j<15;j++){
  if(p.f<j)break
  let prev=sample(p.f-j)
  for(let [x,y] of prev.impacts){
   x+=prev.scrollX-p.scrollX
   c.save();c.globalAlpha=(1-j/15)**2
   for(let z=0;z<9;z++){
    let a=x+cos(z*2.43+j*.07)*(3+j*1.91),b=y-sin(j*.16)*(1+z*1.32)
    ring('#ba78534d',a,b,4+j*.32,1+j*.29)
    if(z%2)poly('#fdc371',[a,b,a+1,b-1,a+z*.3,b+1])
   }
   c.restore()
  }
 }
}
export function animalFx(c,p,clean=false){
 if((p.mode==='kick'||p.rear||p.mode==='leap'||p.mode==='roar'||p.mode==='paw')&&p.impactBurst){
  const leg=p.mode==='leap'?p.legs.find(l=>l.front&&l.planted):p.legs[p.mode==='kick'?2:3]
  if(leg){halo(c,...leg.sole,36,'#f82118b2');halo(c,...leg.sole,17,'#ffdc7ea9')}
 }
 if(p.wet){
  c.save();c.translate(p.cx,0)
  const {rect,line,poly}=brush(c),{grade}=detail(c)
  if(!clean){
   rect(grade(161,277,'#e7996b9a','#775870c5','#352c4de6','#131128','#100f20'),-270,163,540,130)
   for(let i=0;i<170;i++){
    const x=(i*29+1800-p.scrollX)%540-270,y=163+(i*37)%118,d=sin(i*3+p.f*.075)*2
    rect(i%4?'#c6d7f436':'#1414304f',x,y+d,4+(i%21),.91)
    if(abs(x-79)<40)rect('#ff9f5663',x,y+d+1.7,i%11+5,.82)
   }
  }
  for(let i=0;i<36;i++){
   const k=(i*3.7+1200-p.scrollX*1.24)%140-76,w=sin(k*.12+p.f*.19)
   const Y=163+sin(i+p.f*.27)*1.3
   line(i%3?'#fff1c2ae':'#e29f7e99',.74,k,Y,k+5,Y+w,k+11,Y-w)
  }
  for(let i=0;i<15;i++){
   let t=(i*1.4+p.f)%21,d=i%3?1:-1
   const x=d*(51+t*.8),y=164-t*(1.74+i%4*.11)+.106*t*t
   if(y<164)poly('#ffebc6ba',[x,y-1,x+d*2,y+.6,x+.6,y+1.8])
  }
  c.restore()
 }
}

export function renderRedHareFrame(c,s,f,opt={}){
 const q=t=>sampleRedHarePose(s,t,opt),p=q(f)
 c.save();c.setTransform(c.canvas.width/480,0,0,c.canvas.height/270,0,0)
 const {rect,ring}=brush(c)
 rect(detail(c).grade(0,270,'#241526','#70434a','#c88761'),0,0,480,270)
 rect('#29192a',0,221,480,53)
 for(let i=0;i<19;i++)rect('#916050',i*30-p.scrollX%30,238,20,.82)
 ring('#10091ac4',240,224,93,5)
 if(opt.fx)hoofDust(c,p,q)
 paintRedHare(c,p,opt)
 if(opt.fx){breath(c,p);animalFx(c,p)}
 c.restore()
}