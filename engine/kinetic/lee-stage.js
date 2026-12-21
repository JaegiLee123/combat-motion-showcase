import {ready,actor} from './lee-motion.js?v=20261221_092647_codex'
import {surface,ring,line,poly} from './bat-scene.js?v=20261221_092647_codex'
import {goldWake,goldHit,goldBeat,pickBeat,beatPoint} from '../lee-light.js?v=20261221_092647_codex'
import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex'
import {clamp,win} from './average-math.js?v=20261221_092647_codex'
export {ready}
export const defaultFX={boost:true,warp:true,impact:true}
const {sin,cos,PI,min,max,hypot,round,abs,atan2}=Math
const root=surface(),stage=surface(),copy=surface()
function scene(c){
 let seed=71981
 function dice(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 const g=c.createRadialGradient(242,124,13,242,124,226)
 g.addColorStop(0,'#685137');g.addColorStop(.5,'#302329');g.addColorStop(1,'#0c0e16')
 rect(g,0,0,480,270)
 for(let side of [-1,1]){
  c.save();c.translate(240,0);c.scale(side,1)
  for(let i=0;i<9;i++){
   let x=87+17*i
   rect('#e2963110',x,0,14,199)
   rect('#180e18a3',x-1,0,1,201)
   for(let j=0;j<16;j++)rect('#f3a5410a',x+i%3,j*16,13,14)
  }
  for(let x of [113,165,217]){
   rect('#0e0d16',x,0,7,210);rect('#9c63385e',x-1,0,1,207)
  }
  for(let i=0;i<4;i++){
   const x=90+i*20
   poly(c,'#ffe08b06',[x,-3],[x+13,-3],[x-83,205],[x-131,205])
  }
  c.restore()
 }
 c.save();c.translate(239,112)
 for(let i=0;i<1650;i++){
  const angle=dice()*PI*2,a=angle+(.004+.15*dice()),r=86+(dice()-.5)*(.81+6*(1+sin(angle+.45)))
  c.beginPath();c.strokeStyle=i%4?'#cd822829':'#ffd77e3d';c.lineWidth=dice()*1.26;c.arc(0,0,r,angle,a);c.stroke()
 }
 c.restore()
 rect('#21171e',0,197,480,8);rect('#ffb74a33',0,197,480,1)
 const floor=c.createLinearGradient(0,205,0,270)
 floor.addColorStop(0,'#473134');floor.addColorStop(1,'#110f17');rect(floor,0,205,480,65)
 for(let i=0;i<24;i++)line(c,'#100a137c',.8,[i*22,205],[(i*22-240)*1.7+240,272])
 for(let y of [207,214,226,244,269]){rect('#160d197a',0,y,480,1);rect('#d58e4a2e',0,y+1,480,1)}
 for(let i=0;i<1650;i++)rect('#ffce7913',189+dice()*104+(dice()-.5)*145,205+dice()*52,1+dice()*7,.6)
 for(let i=0;i<2500;i++)rect('#f5e8bf0b',dice()*480,dice()*270,1,1)
 const lens=c.createRadialGradient(235,128,121,235,128,267)
 lens.addColorStop(0,'#080a1000');lens.addColorStop(1,'#03050cbe');rect(lens,0,0,480,270)
}
scene(stage)
export function character(c,p,hide=false){
 actor(c,hide?{...p,leeHide:true}:p)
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
export function layout(clip,f,opt={}){
 const {s,frames}=clip
 if(!clip.camera){
  let left=Infinity,right=-Infinity,top=Infinity
  for(const {p} of frames){
   const pts=[...p.feet,...p.elbows,...p.fists,...p.knees,p.head]
   if(p.leeGrip)pts.push(p.leeGrip.tip,p.leeGrip.hinge,p.leeGrip.pin)
   left=min(left,...pts.map(a=>a[0]-8),p.head[0]-14)
   right=max(right,...pts.map(a=>a[0]+8),p.head[0]+15)
   top=min(top,p.head[1]-16,...pts.map(a=>a[1]-4))
  }
  clip.camera={mid:(left+right)*.5+1,z:min(2.91,211/(141-top),391/(right-left))}
 }
 const {mid,z}=clip.camera
 let power=0,t=999
 for(const e of s.beats){if(goldBeat(e)&&abs(f-e.frame)<abs(t)){t=f-e.frame;power=e.power}}
 const boost=opt.impact!==false&&!opt.transparent&&clip.reply==='yield'
 const zoom=boost?.039*win(t,-6,0,2,14)*power/4:0
 const dx=boost?([0,-3.2,2.7,-1.4,.65,-.3][t]||0)*power/4:0
 const scale=opt.transparent?2.5:z*(1+zoom)
 const ox=round(240-mid*scale+dx),oy=round((opt.transparent?242:231)-141*scale+dx*.52)
 return {ox,oy,scale}
}
export function draw(c,clip,index,opt={}){
 const {s,frames,get,reply}=clip,f=clamp(Math.floor(index),0,s.n-1),p=get(f)
 const fx={...defaultFX,...opt},clean=opt.transparent||opt.silhouette
 const {ox,oy,scale}=layout(clip,f,opt),q=root
 q.resetTransform();q.clearRect(0,0,480,270)
 if(!clean){
  q.drawImage(stage.canvas,0,0)
  for(let i=0;i<24;i++){
   const x=36+i*107%412+4*sin(i*2.05+f*.04),y=(i*79-f*.21+220)%211
   ring(q,i%2?'#ffd66391':'#ffc85249',x,y,.55,.9)
  }
 }
 q.setTransform(scale,0,0,scale,ox,oy)
 if(!clean){
  ring(q,'#12091280',p.hip[0],141,27,2.32)
  for(let j=0;j<2;j++)if(p.feet[j][1]>134)ring(q,'#0c0910ac',p.feet[j][0]+1.2,141,6.85,1.1)
 }
 const e=pickBeat(s.beats,f),t=e?f-e.frame:-99
 const cue=e&&t<=2?e:s.kind==='rod'&&s.id!=='bow'?{kind:'spin',hand:1,frame:f}:null
 if((!clean||opt.withEffects)&&cue)goldWake(q,get,cue,f,fx.boost,fx.impact)
 character(q,p,opt.hide)
 if(!clean||opt.withEffects){
  for(const hit of s.beats){
   if(!goldBeat(hit)||f<hit.frame||f>hit.frame+16||reply==='evade')continue
   const at=beatPoint(get(hit.frame),hit),k=f-hit.frame
   if(fx.warp&&reply==='yield')ripple(q,ox+at[0]*scale,oy+at[1]*scale,k,hit.power>=4?.77:.45)
   if(fx.impact)goldHit(q,at,hit,k,reply)
  }
 }
 q.resetTransform()
 if(opt.silhouette){q.globalCompositeOperation='source-in';q.fillStyle='#171522';q.fillRect(0,0,480,270);q.globalCompositeOperation='source-over'}
 c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height)
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,q.canvas,0,0,480,270,c.canvas.width,c.canvas.height);c.restore()
 return {ox,oy,scale,f}
}