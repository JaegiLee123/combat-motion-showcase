import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex'
import {surface,ring,poly,line} from './bat-scene.js?v=20261221_092647_codex'
import {ready as kimReady,shade,scatter,warp} from './bat-stage.js?v=20261221_092647_codex'
import {ramp,win,mix,clamp} from './average-math.js?v=20261221_092647_codex'
import {figure} from './saw-tool.js?v=20261221_092647_codex'
export const ready=kimReady
const {round,floor,abs,min,max,sin,cos,sqrt,PI,hypot}=Math
const buf=surface()
export const defaultFX={stretch:true,warp:true,impact:true}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const along=(a,b,d)=>[a[0]+d*(b[0]-a[0]),a[1]+d*(b[1]-a[1])]
// The contact view has no opponent. Only actual landing frames receive a ground cue.
export function stamp(clip,f,opt={}){
 const {s,frames}=clip,{id,h}=s
 if(opt.transparent)return null
 if(id==='drop'&&f>44)return {t:f-53,at:frames[53].p.m.at(17,7.2),power:.65,dust:true}
 if(id==='fall'){
  if(f>=81)return {at:[frames[92].p.chest[0],0],t:f-92,power:.56,dust:true}
  return {at:[frames[h].p.hip[0],0],t:f-h,power:.86,dust:true}
 }
 if(id==='stop')return {at:[15,0],t:f-h,power:.59,dust:true}
 return null
}
const backdrop=surface()
{
 const g=backdrop.createRadialGradient(231,122,13,231,124,278)
 g.addColorStop(0,'#495461');g.addColorStop(.65,'#303b46');g.addColorStop(1,'#182029')
 backdrop.fillStyle=g;backdrop.fillRect(0,0,480,270)
 const floor=backdrop.createLinearGradient(0,211,0,270)
 floor.addColorStop(0,'#758a9700');floor.addColorStop(.41,'#5e748259');floor.addColorStop(1,'#2c3d4700')
 backdrop.fillStyle=floor;backdrop.fillRect(0,211,480,59)
 line(backdrop,'#dce9ec26',.6,[54,232],[426,232])
}
function vapor(c,r,f){
 const v=r.rpm
 if(v<.08)return
 const [x,y]=r.m.at(5.7,3.7)
 for(let j=0;j<6;j++){
  const k=((f+j*4)%24)/24
  const u=x-7-k*(13+v*15),w=y+2*sin(j+f*.15)-k*k*13
  c.save();c.globalAlpha=(1-k)*(.23+.31*v)
  ring(c,'#ccdae5',u,w,1.34+k*4,1+k*2.5);c.restore()
 }
}
function arc(c,clip,f){
 const {frames,s}=clip
 if(!['brace','arc','load'].includes(s.kind)||s.id==='drop'&&f>35)return
 const tip=u=>frames[u].p.m.tip,p=tip(f)
 if(f<1)return
 const d=sub(p,tip(f-1)),speed=hypot(...d)
 if(speed<2.18)return
 const n=min(5,f),alpha=clamp((speed-1.8)/8),live=frames[f].p.speed>.14
 c.save()
 for(let i=0;i<n;i++){
  let q=tip(f-i),u=tip(f-i-1),g=sub(q,u)
  if(d[0]*g[0]+d[1]*g[1]<=.05)break
  const a=frames[f-i].p.m.at(20,2),b=frames[f-i-1].p.m.at(20,2),v=1-i/n
  if(i>0 && speed>4.3 && i%2===1){
   c.globalAlpha=.24*v*alpha
   const old=frames[f-i].p.m
   line(c,live?'#ff932f':'#93d0f0',5.4,old.at(18,2),old.at(44,2))
   line(c,'#fff9c5',.7,old.at(17,-.5),old.at(43,-.5))
   poly(c,live?'#ff9856':'#a6c8d8',old.at(4,-4),old.at(19,-4),old.at(20,6),old.at(4,6))
  }
  c.globalAlpha=v*.33*alpha
  poly(c,live?'#ff9234':'#a3c8dc',a,along(a,q,1.12),along(b,u,1.12),b)
  c.globalAlpha=v*alpha*.96
  for(const [w,col,t]of [[1.9,live?'#ff9a38':'#8fd4db',1.08],[.77,'#fffed0',1.1],[.44,'#ffffff',.91],[.48,'#ffc878',.66]]){
   line(c,col,w*v,along(a,q,t),along(b,u,t))
  }
 }
 c.restore()
}
export function draw(c,clip,index,opt={}){
 const {s,frames,on}=clip,{id,kind,h}=s,f=clamp(floor(index),0,s.n-1),r=frames[f].p
 const fx={...defaultFX,...opt},vfx=!opt.transparent&&!opt.silhouette
 const mark=stamp(clip,f,opt),t=mark?.t??-500,power=mark?.power||0
 const shake=vfx&&fx.impact?([0,2.5,-3,2,-1.4,1,-.67,.55][t]||0)*power:0
 const tracker=['run','walk','back'].includes(id)?r.hip[0]:0
 const cam=id==='evade'?-9*win(f,18,44,76,117):0
 const dx=tracker||cam,zoom=vfx&&fx.impact&&mark&&!mark.guard?.095*win(t,-5,0,2,15)*power:0
 const scale=(opt.transparent?2:id==="fall"?2.32:['run','walk','back'].includes(id)?2.46:2.55)*(1+zoom)
 const ox=round((id==='fall'?199:id==='start'||id==='cold'?162:184)-dx*scale+shake-zoom*(mark?.at[0]||0)*scale),oy=round(232+shake*.55)
 buf.resetTransform();buf.clearRect(0,0,480,270)
 if(!opt.transparent&&!opt.silhouette)buf.drawImage(backdrop.canvas,0,0)
 buf.setTransform(scale,0,0,scale,ox,oy)
 if(!opt.transparent&&!opt.silhouette){
  shade(buf,r)
  if(r.m.base[1]>-20)ring(buf,'#19142680',r.m.base[0]+17,.45,21,1.72)
  if(fx.stretch)arc(buf,clip,f)
  vapor(buf,r,f)
 }
 figure(buf,r,opt.hide)
 if(opt.silhouette){buf.resetTransform();buf.globalCompositeOperation='source-in';buf.fillStyle='#202231';buf.fillRect(0,0,480,270);buf.globalCompositeOperation='source-over'}
 if(vfx&&mark){
  const [x,y]=mark.at
  if(fx.warp&&!mark.guard&&t>=0&&t<5){buf.resetTransform();warp(buf,ox+x*scale,oy+y*scale,t,power);buf.setTransform(scale,0,0,scale,ox,oy)}
  if(fx.impact){
   if(t>=0&&t<12)scatter(buf,x,y,t,power,mark.guard,mark.dust)
   if(t>=2&&t<12&&!mark.dust)scatter(buf,r.legs[0][2][0],0,t-2,.62,false,true)
   
  }
 }
 buf.resetTransform();c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.imageSmoothingEnabled=false
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,buf.canvas,0,0,480,270,c.canvas.width,c.canvas.height);c.restore()
 return {ox,oy,f,scale,mark}
}