import {ready,actor} from './dex-body.js?v=20261221_092647_codex'
import {surface} from './bat-scene.js?v=20261221_092647_codex'
import {brush,magazine} from './dex-kit.js?v=20261221_092647_codex'
import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex'
import {R,clamp,win} from './average-math.js?v=20261221_092647_codex'
export {ready,actor as character}
export const defaultFX={boost:true,warp:true,impact:true}
const {sin,cos,PI,min,max,hypot,round,abs,atan2}=Math
const root=surface(),stage=surface(),copy=surface()
function halo(c,x,y,r,a){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,a);g.addColorStop(1,a.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function scene(c){
 const {rect,line,poly,ring}=brush(c)
 let seed=523
 function d(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let sky=c.createLinearGradient(0,0,0,197)
 ;['#293d5e','#40658a','#6894ac','#dfaa83','#fdc782'].forEach((v,i)=>sky.addColorStop([0,.35,.62,.84,1][i],v))
 rect(sky,0,0,480,196)
 halo(c,356,159,112,'#ffa96c80');ring('#ffe3a6',356,160,15)
 for(let i=0;i<40;i++)rect(i%3?'#ffebbe19':'#283b4f11',d()*480,42+round(d()*122),6+d()*104,round(1+d()*2))
 for(let i=0;i<2;i++)for(let x=0;x<480;){
  const w=round(4+d()*21),y=round(180-d()*(i?28:58)),co=i?'#36506a':'#697687'
  rect(co,x,y,w,184-y);if(d()<.35)rect(co,x+2,y-8,1,11)
  for(let j=y+4;j<178;j+=5)if(d()<.4)rect(d()<.3?'#eda373c0':'#c4dbda44',x+2,j,2+d()*4,1)
  x+=w+round(d()*4)
 }
 for(const [x,y] of [[105,83],[382,110]]){
  const co='#263953';rect(co,x,y,6,180-y);rect(co,x-19,y+18,75,3);rect(co,x-18,y+21,13,6)
  line(co,1,x-17,y+18,x+3,y,x+50,y+18);line(co,1,x+36,y+20,x+36,y+40)
  rect('#ffb569',x+2,y-2,2,2)
 }
 rect('#4b7790',0,182,480,36)
 for(let i=0;i<230;i++)rect(d()<.4?'#fbd7a95b':'#0e204964',round(d()*480),182+round(d()*28),1+d()*15,1)
 rect('#1e3249',0,208,480,67);rect('#132136',0,207,480,3)
 for(let i=0;i<190;i++)rect(d()>.36?'#76a4c016':'#0913283c',d()*480,211+round(d()*61),4+d()*49,1)
 for(let x=-300;x<770;x+=96)line('#0b1d31',1,238+(x-238)*.58,209,x,270)
 for(let y of [218,239,261]){rect('#112032',0,y,480,1);rect('#415878',0,y+1,480,1)}
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(480,0);c.scale(-1,1)}
  const deep='#10192c',dark='#1b2c42',lit='#30455d'
  rect(deep,0,0,54,214);rect(dark,42,0,21,206);rect(lit,60,12,5,197)
  line(deep,11,0,135,100,0);line(lit,3,0,139,105,0)
  rect('#df985b',63,70,1,119);rect('#ffe6b4',42,41,4,70)
  halo(c,45,72,46,'#ffb67a54');rect(deep,0,155,83,58)
  for(let x=0;x<80;x+=10)rect(dark,x,157,7,54)
  rect(lit,0,154,82,2)
  rect(deep,0,198,148,12);rect(dark,65,198,83,2)
  for(let x=72;x<147;x+=25){
   rect(deep,x,177,2,28);rect('#ffa155',x,202,12,2);halo(c,x+6,202,15,'#ff8d435a')
   for(let z=0;z<24;z++)rect('#f9975340',x+d()*15-12,210+d()*36,1+d()*9,1)
  }
  rect(deep,68,177,80,2);rect(deep,68,185,79,1)
  c.restore()
 }
 rect('#132135',0,0,480,13);rect('#23374d',0,13,480,4)
 for(let x=0;x<480;x+=40){line('#19283d',4,x,16,x+18,31,x+40,16)}
 rect('#1a2b42',0,30,480,3)
 for(let x of [95,385]){rect('#b9e9f7',x-27,16,54,2);halo(c,x,18,55,'#8adeff44')}
 poly('#9ae4fc0b',[70,20,125,20,213,224,17,224]);poly('#ffd8960c',[355,20,408,20,384,224,198,224])
 const grad=c.createLinearGradient(0,0,480,0)
 ;['#070c1cb8','#080e2000','#080e2000','#070c1cb8'].forEach((v,i)=>grad.addColorStop([0,.36,.75,1][i],v))
 rect(grad,0,0,480,270)
}
scene(stage)
// A tiled span of exactly one walk loop. Match the scrolling deck to a
// planted boot without sliding the body back at the end of the shot.
function deck(c,p,scale){
 const {rect,line}=brush(c)
 rect('#1e3249',0,211,480,59)
 for(let y of [218,239,261]){rect('#112032',0,y,480,1);rect('#415878',0,y+1,480,1)}
 for(let j=-1;j<=8;j++){
  const x=scale*(j*28-p.scroll)
  line('#102137',1.25,x+10,211,x-7,270)
  for(let h=0;h<19;h++){
   const y=214+h*11%54,z=x+h*31%67
   rect(h%3?'#76a4c014':'#0713283c',z,y,2+h*7%13,1)
  }
  rect('#7695a230',x+13,234,6,1);rect('#779bb133',x+56,225,13,1)
 }
}
export function layout(clip,f,opt={}){
 const {s}=clip,still=opt.transparent||opt.silhouette
 const e=s.beats.filter(q=>q.frame<=f+3).pop(),t=e?f-e.frame:-99
 const hit=opt.impact!==false&&!still&&clip.reply==='live'
 const shake=hit?([0,-3.25,2.6,-1.2,.8,-.35][t]||0)*s.g.weight:0
 const mid=still?164:[155,162,161,166][s.i]
 const scale=still?2.49:2.83*(1+(hit?.027*win(t,-4,0,1,10)*s.g.weight:0))
 return {scale,ox:round(240-mid*scale+shake),oy:round((still?239:232)-141*scale+shake*.65)}
}
export function draw(c,clip,index,opt={}){
 const {s,frames,get,reply}=clip,f=clamp(Math.floor(index),0,s.n-1),p=get(f)
 const fx={...defaultFX,...opt},clean=opt.transparent||opt.silhouette,active=(!clean||opt.withEffects)&&reply==='live'&&!opt.hide
 const {ox,oy,scale}=layout(clip,f,opt),q=root,{ring,line}=brush(q)
 q.resetTransform();q.clearRect(0,0,480,270)
 if(!clean){
  q.drawImage(stage.canvas,0,0)
  if(s.j===1&&reply!=='advance')deck(q,p,scale)
  const skyTime=s.j===1&&reply!=='advance'?8*sin(2*PI*f/s.n):f
  for(let i=0;i<31;i++)ring(q,i%2?'#ffdb9991':'#80d4fa78',36+i*107%412+5*sin(i*2.05+skyTime*.04),(i*79-skyTime*.12+222)%209,.7,.76)
 }
 q.setTransform(scale,0,0,scale,ox,oy)
 if(!clean){
  ring('#090d2284',p.hip[0],141,27,2.7)
  for(let j=0;j<2;j++)if(p.feet[j][1]>134)ring('#03091cc0',p.feet[j][0]+1.2,141,6.85,1.1)
 }
 if(active&&fx.boost)wake(q,clip,p)
 actor(q,p,opt.hide)
 if(active)effects(q,clip,p,fx,ox,oy,scale)
 q.resetTransform()
 if(opt.silhouette){q.globalCompositeOperation='source-in';q.fillStyle='#171522';q.fillRect(0,0,480,270);q.globalCompositeOperation='source-over'}
 c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height)
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,q.canvas,0,0,480,270,c.canvas.width,c.canvas.height);c.restore()
 return {ox,oy,scale,f}
}
function ripple(c,x,y,t,k){
 if(t<0||t>4)return
 copy.resetTransform();copy.clearRect(0,0,480,270);copy.drawImage(c.canvas,0,0)
 const s=k*[1,.75,.31,-.22,-.09][t],r=54
 c.save();c.resetTransform()
 for(let i=-r;i<r;i++){
  const v=1-(i/r)**2,w=round(r*Math.sqrt(v)),j=round(y+i)
  if(w===0)continue
  const dx=s*v*v*8,dy=round(i*s*v*.13)
  c.drawImage(copy.canvas,round(x)-w,j-dy,w*2,1,round(x)-w+dx*.4,j,w*2+dx*.79,1)
 }
 c.restore()
}

function wake(c,clip,p){
 const {poly}=brush(c),{get}=clip
 for(let i=0;i<3&&p.f-i>0;i++){
  const a=get(p.f-i),b=get(p.f-i-1),l=hypot(a.tip[0]-b.tip[0],a.tip[1]-b.tip[1])
  if(l<1.13||(a.tip[0]-b.tip[0])*(p.tip[0]-get(p.f-1).tip[0])+(a.tip[1]-b.tip[1])*(p.tip[1]-get(p.f-1).tip[1])<=0)break
  const x=p.g.tip*(p.i?.62:.27)
  poly(p.g.color+['46','25','11'][i],[...a.G(x,-4).slice(0,2),...a.tip.slice(0,2),...b.tip.slice(0,2),...b.G(x,-4).slice(0,2)])
 }
}
function flash(c,p,t,seed){
 const {poly,line,ring}=brush(c),i=p.i,power=[.76,1.06,.83,1.03][i],col=['#7ee6ff','#ff9d3b','#ff7645','#aadfff'][i]
 const widen=[.76,1.47,.92,1.02][i],reach=[11,14,14,21][i]
 c.save();c.translate(p.tip[0],p.tip[1]);c.rotate(p.pitch*R)
 const fast=p.j===3&&i===3,pistol=p.j===3&&i===0
 const z=(fast?[1,.61,.26,.07]:[1,.81,.44,.15])[t]
 c.scale(power*z,power*z);c.globalCompositeOperation='lighter'
 halo(c,pistol?4:2,0,pistol?16:27,col+'7c');halo(c,5,0,pistol?7.5:11,'#ffc061b5')
 c.globalCompositeOperation='source-over'
 for(let n=0;n<3;n++){
  c.save()
  c.scale([1.17,1,.75][n],[1,.79,.56][n]*widen)
  const shape=[-.9,.12]
  for(let j=0;j<19;j++){
   const a=(j-9)*.203,l=(j%2?8:3.6)*(.77+.32*sin(seed*13+j*2.24+t*.97))
   shape.push(1+cos(a)*l+(j===9?reach-l:0),sin(a)*l)
  }
  poly([col+'d9','#ffdd83','#ffffed'][n],shape)
  c.restore()
 }
 poly('#ffffff',[-.2,0,4,-.8,reach*1.26,.05,5,.68])
 if(i===3){line('#f5f6de',.41,-8,.2,reach*1.35,.2);line('#f5fdff',.26,2,-12,2,12)}
 c.restore()
}
function effects(c,clip,p,fx,ox,oy,scale){
 const {s,get}=clip,{f,i}=p,{line,ring,rect}=brush(c)
 for(let e of s.beats){
  const t=f-e.frame
  if(t<0||t>38)continue
  const a=get(e.frame),[x,y]=a.tip,k=e.power
  if(t<5&&fx.warp)ripple(c,ox+x*scale,oy+y*scale,t,.61*k)
  if(fx.impact&&t<=3){
   c.save();c.globalCompositeOperation=fx.transparent?'source-atop':'lighter'
   c.globalAlpha=(s.j===3&&i===3?[.60,.25,.10,.04]:[.6,.38,.18,.08])[t]
   const pistol=s.j===3&&i===0
   halo(c,x+(pistol?3:-5),y,pistol?26:49,'#ff9832a6')
   if(!fx.transparent)halo(c,x-22,143,41,'#ffae5468')
   c.restore();flash(c,p,t,e.frame)
  }
  if(!fx.boost)continue
  c.save();c.translate(x,y);c.rotate(a.pitch*R)
  if(t>0&&t<10){
   c.globalAlpha=(1-t/10)*.64
   const r=(t*1.5+3)*k
   c.beginPath();c.ellipse(3+t*1.16,0,r*.29,r,0,-2.32,2.32);c.lineWidth=.52;c.strokeStyle=i===3?'#a8f2ff':'#ffe9a2';c.stroke()
  }
  for(let j=0;j<(i===1?17:9);j++){
   const life=6+j%7
   if(t>=life)continue
   c.globalAlpha=1-t/life
   const q=sin(j*3.7+e.frame*2.01)*[.68,1.43,.79,1.01][i],v=cos(j*1.67)*1.36+1.83
   const u=cos(q)*v*(2+t),b=sin(q)*v*(2+t)
   line(j%3?'#fff4ad':'#ff9c40',.16+.21*(j%2),u,b+.04*t*t,u+cos(q)*v,b+sin(q)*v+.04*t*t)
  }
  if(t>2)for(let j=0;j<8;j++){
   const v=t-3-j*.66
   if(v<0)break
   c.globalAlpha=.24*max(0,1-v/(i===3?31:19))
   const l=2+j*.6+v*.29+sin(j+v*.33),h=sin(j*.9+e.frame+v*.29)*.91-v*.47
   ring(j%3?'#ebedec':'#b2d1e1',l,h,(.9+v*.116)*k,1+v*.09)
  }
  c.restore()
 }
 const toss=i===1||i===3?s.rack.filter(t=>s.j!==2).map(t=>t+1):s.beats.map(e=>e.frame+1)
 if(fx.boost)for(let t0 of toss){
  const u=f-t0
  const manual=i===3&&s.j===4,clear=manual||s.j===3&&i!==1,duration=clear?37:31
  if(u<0||u>duration)continue
  let [x,y]=get(t0).port
  const slope=.82+.34*cos(t0*.53)
  if(clear){
   // Carry the gleam outside the face and land 21 frames after ejection.
   x+=(manual?1.94:i===3?1.52:i===2?1.35:.94)*u+1.1
   const speed=manual?4.96:2.86
   y=u<=21?y-speed*u+(140-y+speed*21)*(u/21)**2:140-abs(sin((u-21)*.47))*max(0,4.1-(u-21)*.36)
  }else{x-=slope*u+1;y+=-1.91*u+.178*u*u}
  if(y>140){const v=u-(1.91+Math.sqrt(1.91**2+.712*(140-get(t0).port[1])))/.356;y=140-abs(sin(v*.49))*max(0,4-v*.44)}
  if(manual&&u<19){
   c.save()
   if(u>0){
    const d=Math.min(1.88,u)
    const rise=-4.96+(140-get(t0).port[1]+4.96*21)*(2*u-d)/441
    line('#ffce6e90',.58,x,y,x-d*1.94,y-d*rise)
   }
   halo(c,x,y,6.3,'#ffc35a77')
   c.restore()
  }
  c.save();c.translate(x,y);c.rotate(u*.62)
  c.globalAlpha=clamp((duration-u)/6,0,1)
  const w=i===1?3.86:i===0?1.7:manual?4.8:clear&&i===3?3.77:2.87
  rect('#47313a',-w*.5-.2,-.77,w+.4,1.57);rect(i===1?'#f45737':'#f1b550',-w*.5,-.55,w,1.1)
  rect('#ffe5a1',-w*.5,-.6,.57,1.25);rect('#ffefbe',-w*.45,-.44,w*.84,.25)
  c.restore()
 }
 if(p.mag&&f>=13&&f<45){
  const from=get(12),[x,y]=from.G(i?6.4:0,i?4.7:3.76),t=f-13
  c.save();c.globalAlpha=clamp((44-f)/7,0,1)
  magazine(c,p,x-1.42-.45*t,min(137,y+.69*t+.12*t*t),from.pitch*R-t*.086)
  c.restore()
 }
}