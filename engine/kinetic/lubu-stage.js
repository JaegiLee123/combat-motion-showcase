import {sampleRedHarePose,SHEETS} from './redhare-motion.js?v=20261221_092647_codex'
import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex'
import {actor,ready} from './lubu-art.js?v=20261221_092647_codex'
import {PIECES} from './lubu-layout.js?v=20261221_092647_codex'
import {breath,hoofDust,animalFx} from './redhare-stage.js?v=20261221_092647_codex'
import {brush,detail,ink,steel,blood,canvas,halo,at,clamp,win} from './lubu-ink.js?v=20261221_092647_codex'
import {fireTrail,burst} from './lubu-fx.js?v=20261221_092647_codex'
export {actor as character,ready}
export const defaultFX={boost:true,impact:true,warp:true}
const {sin,cos,PI,max,min,abs,round}=Math
const root=canvas(480,270),back=canvas(480,270),ground=224
function landscape(c){
 const {line,poly,rect,ring}=brush(c),{grade}=detail(c)
 rect(grade(0,216,'#150e27','#43233a','#aa3a32','#eb7c43','#692939'),0,0,480,270)
 halo(c,336,85,116,'#ff77379e');ring('#ffc363',336,85,41);ring('#ffe9ab',336,85,39)
 for(let j=0;j<62;j++)rect(j%2?'#521b3434':'#ffb36724',j*353%480-81,(j*53)%170,13+(j*73)%148,j%3+.6)
 for(let i=0;i<4;i++){
  let pts=[0,212]
  for(let x=0;x<=480;x+=5){
   pts.push(x,round(118+i*20+sin(x*.049+i*4)*14+11*sin(x*.017+i*2)+sin(x*.31)*2.5-abs(x-240)*.125))
  }
  poly(['#9c3436a3','#73283cc9','#482037','#24152c'][i],[...pts,480,215])
 }
 const tower=(x,y,k)=>{
  at(c,[x,y],0,k)
  for(let i=0;i<4;i++){
   let w=12+i*3.2,Y=i*11
   rect('#29142a',-w*.63,Y,w*1.26,i===3?40:13)
   poly('#211327',[-w*1.3,Y-2,-w,Y,-4,Y-5,0,Y-10,4,Y-5,w,Y,w*1.3,Y-2,w,Y+3,-w,Y+3])
   line('#ec6b49',.63,-w*1.3,Y-2,-w,Y,-4,Y-5,0,Y-10)
   for(let j=-2;j<=2;j++){rect('#de6034',j*2.68,Y+4,.99,3)}
  }
  line('#1e142c',1,0,-7,0,-15);c.restore()
 }
 for(let [x,y,z] of [[69,111,1],[141,143,.71],[287,147,.59],[395,108,1.21],[463,83,1.99]])tower(x,y,z)
 rect('#1e152a',0,166,480,54)
 for(let x=0;x<480;x+=9){rect('#1e1428',x,161,6,8);rect('#a94c3c',x,161,6,.64)}
 for(let i=0;i<58;i++){
  let x=i*73%480
  line('#100f1d',1.26,x,207,x-9+sin(i)*7,165+i%17)
  ring('#120d19',x,194+i%5,3.54,5);rect('#140e1c',x-5,196+i%5,11,19)
  if(i%3===0)halo(c,x,180+i%18,20,'#fe4c1644')
 }
 rect(grade(201,270,'#643235','#341d2b','#1e1525','#100b19'),0,202,480,68)
 for(let i=0;i<8;i++){const y=203+i*i*1.2;rect('#0e0c1d',0,y,480,1);rect('#eb754727',0,y+1,480,1)}
 for(let j=0;j<3;j++){let x=[12,86,441][j];line(ink,3,x,210,x+8,43+j*13);ring('#f1a75f',x+8,43+j*13,2)}
 const g=c.createLinearGradient(0,0,480,0)
 g.addColorStop(0,'#090619ba');g.addColorStop(.36,'#09061900');g.addColorStop(.75,'#09061900');g.addColorStop(1,'#09061991');rect(g,0,0,480,270)
}
landscape(back)
function scene(c,p,f){
 c.drawImage(back.canvas,0,0)
 const {ring,poly,rect,line}=brush(c)
 halo(c,217,138,141,"#fda45642")
 for(let j=0;j<3;j++){
  const x=[20,94,449][j],y=48+j*13
  for(let k=0;k<34;k++){
   let a=sin(k*.23+f*.091+j)*2.22*k/34
   rect(k%6===0?'#7e1522':'#5a101f',x-k-1,y+a,1.21,26+a+sin(k*71)*3)
   if(k<26)rect('#cf6b42',x-k-1,y+2+a,1.2,.74)
  }
  ring('#d16d45',x-13,y+13,5,6);ring('#69101a',x-13,y+13,3,4)
 }
 const x=p.horse?.scrollX||p.scroll*2.15||0
 for(let i=0;i<111;i++){
  const y=204+i*11%62
  rect(i%2?'#90614a49':'#0b0b1869',((i*97-x*(.76+.01*(y-204)))%490+490)%490,y,2+i*7%11,1)
 }
 for(let i=0;i<56;i++){
  let x=12+(i*137-f*.39+490)%480,y=203-(i*97+f*(i%2?.54:.83))%212
  line(i%2?'#ff743573':'#fec46598',.7,x,y,x+.75,y+1.4)
 }
}
export function marks(p){
 const {pivot,unit}=PIECES(p)
 const xy=a=>[a[0]*unit+pivot[0],a[1]*unit+pivot[1]]
 if(!p.s)return {tip:p.horse.legs[3].sole,xy,unit}
 return {xy,unit,tip:xy(p.tip),base:xy(p.shaft(42)),shaft:xy(p.grip),butt:xy(p.butt),crown:xy(p.plume)}
}
export function layout(q,f,opt={}){
 const {s}=q
 if(!q.cam){
  let top=100,right=0,left=0
  for(let {p} of q.frames){
   if(!p.s)break
   const {tip,base,butt,crown}=marks(p)
   top=min(top,crown[1]-32,tip[1]-3,base[1]-17,butt[1])
   right=max(right,tip[0]+6,butt[0]+8);left=min(left,tip[0]-6,butt[0]-6)
  }
  const z=s.i===2?1.29:min(s.i?1.085:1.078,214/(224-top),407/(right-min(left,-89)))
  // Reserve headroom for the whole overhead arc on the transparent sheet, too.
  const sheetScale=s.i===2?1:min(s.i?.764:.817,226/(224-top))
  q.cam={z,sheetScale,center:s.i===2?0:clamp((right+min(left,-81))*.53,0,65)}
 }
 const e=s.beats.find(e=>f>=e.frame-4&&f<=e.frame+11),t=e?f-e.frame:-50
 const power=opt.impact!==false&&!opt.transparent&&!opt.silhouette&&e?e.power:0
 const dx=([0,-1.22,.91,-.55,.37,-.21,.1][t]||0)*power
 const scale=opt.transparent?q.cam.sheetScale:q.cam.z*(1+power*.012*win(t,-4,0,2,12))
 return {scale,ox:round(240-(opt.transparent?(s.i===2?0:29):q.cam.center)*scale+dx),oy:round((opt.transparent?237:232)-224*scale+dx*.55)}
}
export function draw(c,q,index,opt={}){
 const f=clamp(Math.floor(index),0,q.s.n-1),g=root
 let p=q.get(f)
 if(q.s.i===2&&(opt.fatigue||opt.damage))p={...p,horse:sampleRedHarePose(SHEETS[q.s.j],f,{cx:0,fatigue:(opt.fatigue||0)/100,damage:{torso:opt.damage||0}})}
 const {ox,oy,scale}=layout(q,f,opt)
 const fx={...defaultFX,...opt},clean=fx.transparent||fx.silhouette,on=!clean||fx.withEffects
 g.resetTransform();g.clearRect(0,0,480,270)
 if(!clean)scene(g,p,f)
 g.save();g.setTransform(scale,0,0,scale,ox,oy)
 if(q.s.id==='horse-snap_turn'&&opt.turnBack)g.scale(-1,1)
 if(!clean){
  const {ring}=brush(g)
  ring('#0c051486',p.horse?0:p.hip[0]*2.15,224,p.horse?100:52,5.3)
  for(let [x,y] of p.horse?p.horse.legs.map(a=>a.sole):p.feet.map(marks(p).xy))if(y>=221)ring('#08081bd2',x+2,224,12,2.1)
 }
 if(on&&fx.boost&&p.horse)hoofDust(g,p.horse,t=>q.get(t).horse)
 if(on&&p.s&&fx.boost)fireTrail(g,q,f,marks)
 actor(g,p,fx.hide,!on||!fx.boost)
 if(on&&p.horse&&fx.boost){breath(g,p.horse);animalFx(g,p.horse,clean)}
 if(on&&p.s)burst(g,q,f,marks,fx)
 g.restore()
 if(fx.silhouette){g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,480,270);g.globalCompositeOperation='source-over'}
 c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height)
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,g.canvas,0,0,480,270,c.canvas.width,c.canvas.height);c.restore()
 return {ox,oy,scale,f}
}