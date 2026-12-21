import {layers} from './lubu-depth.js?v=20261221_092647_codex'
import {wardrobeFace} from '../face-sampling.js?v=20261221_092647_codex'
import {ready as mountReady,paintRedHare} from './redhare-art.js?v=20261221_092647_codex'
import {PIECES} from './lubu-layout.js?v=20261221_092647_codex'
import {brush,detail,at,tiles,fire,steel,ink,pale,metal,blood,gold,dusk,gem,add,mix,segment,halo,clamp} from './lubu-ink.js?v=20261221_092647_codex'
const {sin,cos,PI,hypot,abs,min,max}=Math
let faces,mail
export let flame
export const ready=Promise.all([tiles('lubu-heads',96,104,4),tiles('lubu-mail',192,192,2),tiles('lubu-flame',360,252,1),mountReady])
 .then(([a,b,d])=>{faces=a;mail=b;flame=d[0]})
const length=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
function plume(c,p){
 const {curve}=detail(c),{poly,line}=brush(c),f=p.f,wind=p.wind
 const a=p.head,ox=a[0]+sin(p.tilt)*10
 for(let j=0;j<2;j++){
  const d=6*j,t=.135*f-j*.85,flow=wind*10+p.energy*7
  const start=[ox+1-j*1.8,a[1]-8.9],x=ox-26-d-flow,y=start[1]+sin(t)*4+17-14*wind+d
  let pts=[]
  for(let n=0;n<29;n++){
   const u=n/28,l=1-u
   pts.push([start[0]*l**3+3*u*l*l*(ox+(j?-5:7))+3*l*u*u*(x+1)+x*u**3+sin(t-u*5)*3*u,
    start[1]*l**3+3*u*l*l*(start[1]-24+j*1.5)+3*l*u*u*(y-36-4*j)+y*u**3+cos(t-u*4)*4*u])
  }
  for(let k=0;k<28;k++){
   const A=pts[k],B=pts[k+1],w=.65+2.32*sin(k*PI/28)**.72
   line(ink,w+1.04,...A,...B);line(['#761123','#b91921','#ec3520','#491121','#ee5426'][k%5],w,...A,...B)
   if(k%2===0)line(k%4?'#ff9b46':'#5c2526',.48,A[0],A[1],B[0]+.74,B[1]-.45)
  }
 }
}
function cape(c,p){
 const {poly,line}=brush(c),{curve}=detail(c)
 const [x,y]=p.chest
 let t=p.f*.132,wind=p.wind+p.energy*.58
 for(let j=0;j<6;j++){
  let strip=[]
  for(let k=0;k<=16;k++){
   const v=k/16,a=v*4.71-t+j*.59,d=(16+j*2.55+17*wind)*v
   strip.push([x-5-d-3*sin(a)*v,y+2+v*(27+j*1.88-15*wind)+3.7*v*cos(a)+v*v*sin(t-j)*4])
  }
  const k=[...strip,...strip.toReversed().map(([a,b],i)=>[a-6+2*i/16,b+5.3-i*.19])]
  poly(['#620e24','#ad1324','#e52220','#7c0e21','#c41b24','#420f23'][j],k.flat(),.92)
  line(j%2?'#ff9744':'#ff4330',j%2?.49:.73,...strip.flat())
 }
}
function boot(c,p,j){
 const [a,b,f]=p.legs[j],{path,grade,curve}=detail(c),{ring,line,poly,box}=brush(c)
 const mount=!!p.horse
 for(let [A,B,k] of [[a,b,0],[b,f,1]]){
  const L=length(A,B),w=k?4.1:5.82
  at(c,A,segment(A,B))
  poly(grade(-w,w,'#77616a','#2e2b3c','#1b1424','#311a26'),[-2,-w,L*.68,-w*1.1,L+2,-w*.74,L+2,w*.65,L-3,w*.88,-2,w],1.32)
  if(k){
   poly('#272335',[1,-4.31,5,-5.15,L-1,-3.6,L-.35,2.4,1,3.4],1.1)
   for(let i=1;i<4;i++){let x=L*i/4;line(i===3?gold:metal,.82,x,-3.48,x+1.23,.3,x,3)}
   line(pale,.49,1,-3.8,L-1,-3)
  }
  c.restore()
 }
 at(c,b,.16)
 poly(metal,[-4,-2.7,-1.7,-5,3,-4,5,0,2,4,-2,5,-4,1],1.21)
 poly(dusk,[-3,-2.7,3,-3,4,1,-1,3,-4,.3],.62,gold)
 gem(c,.25,-.1,2.51);c.restore()
 at(c,f,mount?.18:0)
 path(grade(-3,4,'#62454d','#231f2c','#130f19'),'M-3 -4 L3 -3 Q4 0 9 1 L10 3.3 L9 4 L-4 4 L-4 0Z',1.06)
 line(gold,.84,-4,2.48,3,2.72,9,1.94);line(ink,.81,-4,4,10,4)
 line(steel,.61,-3,-1,2,-1,4,.31)
 if(mount){curve(gold,1.17,[-3,-6],[-5,8],[6,7],[6,-4]);line(ink,2.4,1,-4,1,3.7);line(pale,.62,1,-4,1,3.7)}
 c.restore()
}
function torso(c,p){
 const {poly,line,ring}=brush(c),{path,grade}=detail(c)
 at(c,p.hip,p.bodyAngle*.39)
 for(let j=-1;j<=1;j++){
  at(c,[j*6,-1],j*(-.45+p.wind*.14)-.06*sin(p.f*.127))
  const h=j===0?13:11
  poly(grade(0,h,'#704034','#1c1a2c','#4e2637'),[-4,-3,4,-3,5,h-1,1,h+1,-5,h],1.25)
  for(let i=0;i<4;i++){let y=i*2.5
   line(i%2?gold:metal,.68,-4,y,0,y+1.1,4,y)
   for(let n of [-2,2])ring('#c28945',n,y+1.43,.55)
  }
  line(gold,.88,-4,1,-4.85,h-.5,.52,h,4.82,h-1);c.restore()
 }
 c.restore()
 at(c,p.hip,p.bodyAngle)
 c.drawImage(mail[0],-13,-25,26,27)
 c.restore()
}
function arm(c,p,j,fore){
 const [a,b,f]=p.arms[j],A=fore?b:a,B=fore?f:b,L=length(A,B)
 const {poly,line,ring}=brush(c),{grade}=detail(c)
 at(c,A,segment(A,B))
 const w=fore?3.75:4.25
 poly(grade(-w,w,'#c2442c','#751627','#3e1829','#261325'),[-1,-w,L*.7,-w-.14,L+1,-w*.74,L+2,w*.5,L-2,w,-1,w],1.32)
 if(fore){
  poly(grade(-3.5,3.8,'#594951','#3b3441','#1c1b2a'),[.67,-3.8,L-1.6,-2.88,L-1.3,2.85,.6,4.05,-1.86,.7],1)
  for(let i=0;i<3;i++){
   let x=(L-1)*(i+1)/4
   line(i===1?metal:gold,.77,x,-2.94,x+1,0,x,3.02)
  }
  line(steel,.66,1,-3.35,L-2,-2.73);gem(c,.3,0,2.15)
 }
 c.restore()
}
// The cuff and dorsal plate follow the forearm even during a steep chop.
// Only the fingers curl around the shaft. A separate thumb on the leading
// glove makes the two hands readable as the pole crosses vertical.
function gauntlet(c,p,j){
 const a=p.grips[j],w=p.wrists[j],{poly,line,ring}=brush(c),{grade}=detail(c)
 at(c,a,segment(w,a))
 const k=j?'#514454':'#76616b'
 poly(grade(-3.4,3.3,k,'#362d40','#1b1425'),[-5,-2.7,-3.8,-3.5,.75,-3.85,3,-2.2,3,2,1,3.45,-3.6,3.2,-5,2.32],1.12)
 line(gold,.83,-4.2,-2.72,-3.81,.42,-4,2.66)
 line(j?metal:steel,.84,-3.6,-2.7,.43,-3.16,2.18,-2.11)
 ring(pale,-3.1,1.15,.63)
 c.restore()
}
function fingers(c,p,j){
 const a=p.grips[j],{poly,line}=brush(c),{grade}=detail(c)
 at(c,a,p.angle)
 if(j)c.scale(-1,-1)
 poly(grade(-2.8,2.9,j?'#eb975c':'#ffc17a',j?'#aa512f':'#c36338','#642329'),[-3.32,-1.98,-1.4,-2.86,2.42,-2.38,3.1,-1.66,2.87,1.06,.61,2.85,-2.98,1.81],1.02)
 for(let i=0;i<4;i++){
  const x=-2.55+1.43*i
  line('#502032',.73,x,-1.92,x-.13,.56,x,.94)
  line(j?'#eb995f':'#ffd599',.72,x+.51,-1.82,x+.45,-.52)
 }
 line(ink,2.15,-2.54,.29,-.94,1.52,1.04,.63)
 line(j?'#c46a43':'#fdab68',1.18,-2.5,.19,-.94,1.25,1.17,.5)
 c.restore()
}
function weapon(c,p,off){
 const {line,poly,rect}=brush(c),{curve,grade}=detail(c)
 at(c,p.grip,p.angle);c.scale(hypot(p.axis[0],p.axis[1]),1)
 // A continuous dark bevel separates polished steel from the horse's mane.
 rect(ink,-33,-2.1,86,4.2);rect(grade(-1.2,1.32,'#e6ded2','#656277','#252130','#70403e'),-33,-1.15,86,2.3)
 line('#fff0d7',.74,-30,-.79,50,-.79)
 for(let k of [-30,-27,-16,-2,2,16,32,36,39,45,48]){
  rect(ink,k-1,-1.82,1.95,3.64);rect(gold,k-.58,-1.71,1.16,3.42)
  rect(pale,k-.58,-1.27,1.16,.77)
 }
 poly(steel,[-35,0,-30,-2.42,-28,0,-30,2.42],.93);gem(c,-30,0,1.41)
 c.save();c.translate(43,0);c.rotate(-p.angle*.86+sin(p.f*.22)*.18+p.energy*.77)
 for(let i=0;i<10;i++){
  let end=[-12+p.wind*-4+4*sin(p.f*.17+i*3),7+sin(i*5.1)*6]
  curve([ink,'#970f20','#f6231d','#741026','#f35424'][i%5],1.24,[0,0],[-4,i*.65],[-11,i*.74],end)
 }
 c.restore()
 c.drawImage(flame,0,0,360,129,43,-7.65,34.2,15.3)
 if(p.energy>.1&&!off){c.globalCompositeOperation='lighter';halo(c,55,0,9,'#f824155d');halo(c,55,0,3,'#ff998299')}
 c.restore()
}
export function actor(c,p,hide=false,off=false){
 const {unit,pivot}=PIECES(p)
 if(p.horse){
  // The far stirrup disappears behind the barrel, the near one stays in front.
  if(p.s){at(c,pivot,0,unit);boot(c,p,1);c.restore()}
  paintRedHare(c,p.horse)
  if(!p.s)return
 }
 at(c,pivot,0,unit)
 cape(c,p);plume(c,p)
 if(p.horse){
  const {curve}=detail(c),t=p.horse.headSocket
  const end=[(t[0]+17-pivot[0])/unit,(t[1]+12-pivot[1])/unit]
  curve(ink,1.18,[2,-8],[13,5],[28,end[1]+12],end);curve(gold,.4,[2,-8],[13,5],[28,end[1]+12],end)
 }
 if(!p.horse)boot(c,p,1)
 boot(c,p,0)
 layers(c,p,(stamp,band,bounds)=>{
  band(p.hip,p.chest,0,21,g=>torso(g,p))
  // The rear elbow passes behind the body, then the forearm comes out of
  // the sleeve. Keep one depth lane per arm instead of swapping at a crossing.
  const z=(v,d)=>[v[0],v[1],d]
  for(let j of [1,0]){
   const [a,b,f]=p.arms[j]
   band(z(a,j?-2:5),z(b,j?1:6),.15,8,g=>arm(g,p,j,false))
   band(z(b,j?1:6),z(f,j?3:7),.35,7,g=>arm(g,p,j,true))
   band(a,a,j?.25:.93,13,g=>{
    at(g,a,p.bodyAngle*.45+clamp(segment(a,b)-1.6,-.86,.86)*.23)
    if(!j)g.scale(-1,1)
    g.drawImage(mail[1],-8.4,-7.34,16.8,16.32);g.restore()
   })
  }
  band(p.head,p.head,.54,19,g=>{
   at(g,p.head,p.tilt);wardrobeFace(g,faces[p.face],-14.64,-16.3,29.28,31.7);g.restore()
  })
 })
 // The shaft swings across the viewer's side of the bridle for its
 // entire sweep. Foreshortening never moves it behind the face or saddle.
 for(let j of [1,0])gauntlet(c,p,j)
 if(!hide)weapon(c,p,off)
 for(let j of [1,0])fingers(c,p,j)
 c.restore()
}