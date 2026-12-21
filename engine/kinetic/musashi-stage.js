import {actor,land,ready} from './musashi-art.js?v=20261221_092647_codex'
import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex'
import {brush,detail,canvas,at,halo,clamp,win,ink} from './musashi-ink.js?v=20261221_092647_codex'
import {trail,burst,center,spiritArt} from './musashi-fx.js?v=20261221_092647_codex'
export {actor as character,ready}
export const defaultFX={boost:true,impact:true,warp:true}
const {PI,sin,cos,min,max,round,abs}=Math,root=canvas(480,270),bg=canvas(480,270)
const rand=i=>((sin(i*781+3.9)*97531)%1+1)%1
function shore(c){
 const {line,poly,ring,rect}=brush(c),{grade}=detail(c)
 c.imageSmoothingQuality='high';c.drawImage(land,0,0,480,270)
 rect('#08133026',0,0,480,270)
 halo(c,336,69,69,'#85d4ff4e')
 rect(grade(206,270,'#142440','#263d61','#162742','#0a1125'),0,206,480,64)
 rect('#788bad',0,206,480,1.2)
 for(const y of [210,219,237,262]){
  rect('#0a1128',0,y,480,1);rect('#47678996',0,y+1,480,1)
  for(let x=10+(y*7)%81;x<480;x+=87){let l=(y-197)*.56;line('#0b162c',1.27,x,y,x+(x-245)*l/484,y+l)}
 }
 for(let i=0;i<397;i++){
  let x=rand(i)*480,y=rand(83+i)*62+207
  rect(i%3?'#7194b52b':'#040e2c4f',x,y,2+rand(i+25)*13,.6+rand(i+43)*.72)
 }
 for(let i=0;i<73;i++){
  let y=207+rand(i+24)*48
  rect('#95d6ff42',307+rand(i)*57,y,rand(i*15)*12,.68)
 }
 for(let [x,y,k] of [[35,191,1],[442,194,1.12]]){
  at(c,[x,y],0,k)
  rect(ink,-8,7,16,10);rect('#334873',-5,7,7,9)
  rect(ink,-12,-10,24,18);rect('#ff8c50',-8,-8,16,11)
  for(let n=-1;n<=1;n++)rect('#291f36',n*5,-8,1,11)
  poly('#0b1429',[-17,-9,-13,-12,-6,-15,0,-22,7,-15,18,-10,16,-8,-16,-8])
  line('#678ba3',.79,-14,-11,-5,-15,0,-21,9,-14,16,-11);ring(ink,0,-22,3.1)
  c.restore()
 }
 const v=c.createLinearGradient(0,0,480,0)
 for(let [n,col] of [[0,'#010519ac'],[.35,'#08114200'],[.65,'#030b2000'],[1,'#040929aa']])v.addColorStop(n,col)
 rect(v,0,0,480,270)
}
ready.then(()=>shore(bg))
function night(c,p,f){
 c.drawImage(bg.canvas,0,0)
 const {rect,poly,line}=brush(c)
 for(let i=0;i<55;i++){
  const x=333+38*sin(1.1*i+f*.017),y=188+i*17%19
  rect(i%5?'#c1ddff44':'#9aecff99',x,y,rand(i+.21)*11+3,.64)
 }
 for(let i=0;i<22;i++){
  let x=18+(i*65.71+f*.44+sin(f*.043+i)*8)%452,y=(147*i+f*(.23+rand(i)*.66))%211
  let h=sin(i*.81+f*.09)
  poly(i%3?'#bc374973':'#e2766699',[x-2.4,y,x-h,y-1.23,x+2,y+1,x-1,y+1])
 }
 for(let x of [35,442]){halo(c,x,188,29+sin(.09*f+x)*2,'#ff7f3272');halo(c,x,188,8,'#ffb56a66')}
 for(let i=0;i<59;i++){
  const x=((i*121-p.scroll*2.77)%490+490)%490,y=210+i*13%34
  line('#92bfde2c',1,x,y,x+11,y)
 }
}
export function marks(p){
 return {xy:a=>a.slice(0,2),tip:p.swords[0].tip,butt:p.swords[0].butt,off:p.swords[1]?.tip}
}
export function layout(q,f,opt={}){
 if(!q.cam){
  let l=0,r=0,h=74
  for(let {p} of q.frames){
   const points=[p.saya.end,[p.head[0]-16,p.head[1]-15],...p.feet,...p.swords.flatMap(b=>[b.tip,b.butt])]
   for(let [x,y] of points){l=min(l,x);r=max(r,x);h=max(h,-y)}
  }
  q.cam={base:min(2.83,211/(h+2),374/(r-l+14)),mid:(r+l)*.5}
 }
 const e=q.s.beats.find(b=>f>=b.frame-4&&f<b.frame+12),t=e?f-e.frame:-91
 const k=opt.impact!==false&&!opt.transparent&&!opt.silhouette&&e&&e.kind!=='guard'?e.power:0
 const j=k*([-.78,1.22,-.68,.49,-.26,.19,-.075][t]||0)
 const scale=opt.transparent?1.94:q.cam.base*(1+.0098*k*win(t,-4,0,2,12))
 return {scale,ox:round(240-(opt.transparent?16:q.cam.mid)*scale+j-(q.s.slot==='ocean'&&!opt.transparent?24:0)),oy:round((opt.transparent?244:228)+.46*j)}
}
export function draw(c,q,index,opt={}){
 const f=clamp(Math.floor(index),0,q.s.n-1),p=q.get(f),g=root
 const {ox,oy,scale}=layout(q,f,opt),fx={...defaultFX,...opt}
 const clean=fx.transparent||fx.silhouette,on=!clean||fx.withEffects
 g.save();g.resetTransform();g.clearRect(0,0,480,270)
 if(!clean)night(g,p,f)
 g.setTransform(scale,0,0,scale,ox,oy)
 if(!clean){
  const {ring}=brush(g)
  ring('#01061ab0',p.hip[0],0,30-p.jump*7,2.94)
  for(let [x,y] of p.feet)if(y>=-.92)ring('#01061aff',x+1,.24,8.1,1.3)
 }
 if(on&&fx.boost){spiritArt(g,q,f);trail(g,q,f)}
 actor(g,p,fx.hide,!on||!fx.boost)
 if(on)burst(g,q,f,fx)
 g.restore()
 if(fx.silhouette){g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,480,270);g.globalCompositeOperation='source-over'}
 c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height)
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,g.canvas,0,0,480,270,c.canvas.width,c.canvas.height);c.restore()
 return {ox,oy,scale,f}
}
