import {alignFace} from '../face-sampling.js?v=20261221_092647_codex'
import {at,tiles,detail,brush,ink,gold,pale,steel,blood,dusk,gem,halo,add,mix,canvas,clamp} from './lubu-ink.js?v=20261221_092647_codex'
const {PI,min,max,abs,cos,sin,hypot,round,sqrt}=Math
let faces,turns
export const ready=Promise.all([tiles('redhare-heads',192,168,7),tiles('redhare-head-turn',192,168,33)]).then(t=>[faces,turns]=t)
const fur=canvas(64)
let seed=79
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(let j=0;j<450;j++){
 const x=rand()*64,y=rand()*64
 brush(fur).line(j%2?'#ffbc8238':'#20091230',rand()*.8,x,y,x+.64,y+2*rand())
}
const coat=(c)=>detail(c).grade(-24,26,'#471125','#ba3021','#84201c','#491422','#26111e')
function leg(c,L,mode){
 const {sole:[x,y],root:a,knee:b,hock:h,ankle:v,far,front,footDir:d,toePitch:p}=L
 const {path,grade}=detail(c),{poly,line}=brush(c),sg=d<0?-1:1
 const pad=(v,k)=>[v[0]+k,v[1]]
 const points=[a,b,h,v],w=[front?11:13.8,front?8.4:9,5.18,3.88]
 const side=(q)=>points.map((t,j)=>{
  const f=points[max(j-1,0)],l=points[min(j+1,3)],a=Math.atan2(l[1]-f[1],l[0]-f[0])
  return [t[0]+q*sin(a)*w[j],t[1]-q*cos(a)*w[j]]
 })
 const u=side(1),l=side(-1),tip=x+d*2.2,B=7.1-.8*abs(p)
 const shape='M'+l[0]+' L'+l[1]+' Q'+l[2]+' '+l[3]+' Q'+(x-6)+','+(y-6)+' '+(tip-B)+','+y+' L'+(tip+B)+','+y+' Q'+(x+6)+','+(y-7)+' '+u[3]+' L'+u[2]+' L'+u[1]+' L'+u[0]+'Z'
 const m=new Path2D(shape)
 if(mode===0){c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=2.6;c.stroke(m);return}
 path(far?'#51202a':grade(a[1],y,'#b43120','#932720','#431626','#241928'),shape)
 c.save();c.clip(m)
 if(!far){
  poly('#ff794538',[...u[0],...pad(a,-4),...b,...v,...pad(v,1.5),...pad(h,2.8),...pad(b,5)])
  line('#fa965f8a',1,...pad(b,2),...pad(h,2.1),...pad(v,1.65))
  poly('#34131c80',[...l[0],...b,...h,...v,...l[3],...l[2],...l[1]])
  line('#ffb27568',.8,...pad(h,-1),...pad(v,-2))
 }
 c.fillStyle=c.createPattern(fur.canvas,'repeat');c.fillRect(min(a[0],x)-32,min(a[1],y)-15,abs(x-a[0])+64,abs(a[1]-y)+38)
 if(!far){
  line('#ffb7736a',.86,h[0]+1,h[1]+2,(v[0]+h[0])/2,(v[1]+h[1])/2)
  line('#1a101c99',1.3,v[0]-4,v[1]-2,v[0],v[1]+.8,v[0]+4,v[1]-.4)
  line('#ffd4a899',.78,v[0]-2,v[1]+1,v[0]+1,v[1]+2.1,v[0]+3,v[1]+1)
 }
 const cap=grade(y-9,y,ink,'#78605b','#201926')
 poly(cap,[x-9,y-5,x-2,y-7,x+9,y-6,x+10,y+1,x-10,y+1],1.5)
 line(far?'#896663':pale,.96,x-6,y-5,x,y-6,x+6,y-5)
 line(far?'#ae8981':'#ffe2b4',1.3,x+.9*d,y-6,x+3*d,y-.6)
 line(ink,1.3,x-12,y-.2,x+14,y-.2)
 c.restore()
}
function strands(c,p,wind,tail){
 const {curve}=detail(c),{poly}=brush(c)
 const len=tail?65:46,wave=p.f*.156,y0=tail?14:-6
 for(let i=0;i<23;i++){
  const k=i/22,t=k*8.2+wave
  const x=-len*(.69+.27*sin(i*5)+.12*wind)
  const y=y0+(tail?43:8)*(1-wind)+sin(t)*(tail?9:5)+k*(tail?22:17)-11
  const a=[0,4-12*k],e=[x,y],s=[x*.5,-17+sin(t)*6+7*k],v=[x*.53-6,y+3*sin(t)]
  const color=['#301321','#85202a','#e94125','#581325','#25111f','#f53420'][i%6]
  curve(ink,tail?9.8:4.8,a,s,v,[x*.94,y*1.01]);curve(color,tail?5.6:2.8,a,s,v,e)
  curve(i%5?'#ff573a77':'#ffb361',.79,a,add(s,0,-2),add(v,0,-2),[x*1.04,y])
  poly(color,[x+5,y-2,x-6,y+sin(t)*3,x+4,y+1])
 }
}
function tack(c,p){
 const {path,curve,grade}=detail(c),{line,poly,ring}=brush(c)
 at(c,p.saddle,p.tilt);c.scale((p.dir<0?-1:1)*(1-p.edge*.38),1-.38*p.fold)
 const w=p.gallop?sin(p.phase)*3:sin(.12*p.f)
 path(grade(0,52,'#260f22','#af191c','#5d051a'),'M-28 -5 Q-31 10 -23 23 L-17 42 Q-7 49 9 47 L20 45 L24 20 L29 -3Z',3.9)
 path('#831321','M-23 0 L-15 41 Q0 46 17 41 L22 0Z',2.7,gold)
 for(let i=-1;i<=1;i+=2){
  line(ink,5,22*i,2,18*i,37);line(gold,1.33,22*i,2,18*i,37)
  gem(c,20*i,15,4);gem(c,18*i,39,2.56)
  poly(blood,[18*i-1,40,17*i+w-2.5,51,17*i+w+3,52,18*i+1,40],1.15)
  line('#ff8151',.74,18*i,42,17*i+w,51)
 }
 for(let i=0;i<4;i++){const y=i*6+14;curve(gold,1.36,[-9,y],[-14,y-6],[14,y+8],[10,y-1])}
 poly(pale,[0,11,-5,23,0,33,5,23],2.4,ink);gem(c,0,23,5)
 path(grade(-11,12,'#79403a','#46202c','#110e1b'),'M-23 -7 C-17 5 14 5 20 -10 L25 -8 L18 10 Q0 16 -22 9 L-27 -9Z',3.3)
 curve(gold,2.2,[-24,-9],[-25,7],[17,15],[22,-10]);curve(pale,.8,[-24,-10],[-24,6],[16,13],[21,-11])
 c.restore()
}
function torso(c,p){
 const {curve,path}=detail(c),{ring,line,poly}=brush(c)
 const D=p.dir<0?-1:1,k=1-p.edge*.49
 at(c,p.pelvis,0,1);c.scale(D*(1-p.edge*.67),1-p.fold*.56)
 c.translate(-13,-12);strands(c,p,p.gallop?.87:.18,true);c.restore()
 const order=p.legs.slice().sort((a,b)=>Number(b.far)-Number(a.far))
 for(let L of order)if(L.far){leg(c,L,0);leg(c,L,1)}
 const x=p.cx,y=(p.pelvis[1]+p.shoulder[1])*.5
 const trunk='M-58 -3 C-57 -23 -44 -27 -25 -21 C-3 -17 18 -23 34 -24 C53 -24 60 -15 60 2 C59 22 45 29 30 25 C10 19 0 31 -25 21 C-40 21 -60 21 -58 -3Z'
 for(let L of order)if(!L.far)leg(c,L,0)
 at(c,[x,y],p.tilt*D);c.scale(D*k,1)
 path(coat(c),trunk,2.65);c.restore()
 for(let L of order)if(!L.far)leg(c,L,1)
 at(c,[x,y],p.tilt*D);c.scale(D*k,1)
 c.save();c.clip(new Path2D(trunk))
 c.fillStyle=c.createPattern(fur.canvas,'repeat');c.fillRect(-66,-26,132,57)
 path('#4b111b58','M-53 -3 Q-41 29 -25 -11 Q-17 -4 -32 13 Q-24 16 16 17 Q24 2 24 -16 Q32 23 48 14 L45 27 L-38 31Z')
 path('#ff915742','M-53 -4 Q-47 -24 -27 -16 Q-44 -13 -51 7Z M29 -7 Q34 -15 50 -4 Q37 -6 34 0Z')
 curve('#ff936968',1.8,[-53,4],[-46,-12],[-37,-10]);curve('#ef6a4b7c',2,[29,-11],[28,7],[38,14])
 curve('#1d101cb9',1.6,[-45,18],[-30,11],[-29,-9])
 if(p.damage?.torso>0){
  c.globalAlpha=clamp(p.damage.torso/100)
  for(let j=0;j<10;j++){let x=j%2?31:-45,y=(j*7)%20-12;curve('#531629',2,[x,y],[x+7,y+4],[x+9,y+9]);line('#fa9d79',.74,x+2,y,x+8,y+5)}
 }
 c.restore()
 curve(ink,6,[-57,-6],[-46,-15],[2,-14]);curve(gold,2,[-57,-6],[-46,-15],[2,-14]);gem(c,-34,-12,3.2)
 c.restore()
}
function neck(c,p){
 const {path,grade,curve}=detail(c),{ring,line,poly}=brush(c)
 const D=p.dir<0?-1:1
 at(c,p.shoulder);c.scale(D,1)
 let a=(p.headSocket[0]-p.shoulder[0])*D,b=p.headSocket[1]-p.shoulder[1]
 at(c,[a-6,b+4]);c.scale(1-p.edge*.75,1);strands(c,p,p.gallop?.9:.12,false);c.restore()
 const s='M-23 -14 Q'+(a-23)+' '+(b-6)+' '+a+' '+(b-8)+' Q'+(a+11)+' '+(b-6)+' '+(a+9)+' '+(b+16)+' Q31 5 13 16 Q4 22 -5 16Z'
 path(grade(b,18,'#4d1020','#98251e','#c43420','#531422'),s)
 curve(ink,1.45,[a+9,b+16],[31,5],[13,16])
 curve('#ff835358',3.2,[a-6,b+3],[1,-22],[9,-9])
 curve('#48101d80',3,[a+2,b+7],[8,-30],[15,-7])
 for(let i=0;i<3;i++)curve([ink,gold,'#542931'][i],[10,7,4][i],[-11,-23],[0,-8],[19,0])
 gem(c,18,1,6.2);line(gold,1.4,18,5,16,18);gem(c,16,18,2.7)
 c.restore()
}
export function horseHead(c,p){
 let index=['normal','fierce','roar','bite','hurt','tired','front'].indexOf(p.expr)
 const tn=round(32*p.yaw/PI)
 let face=p.turn?turns[tn]:faces[max(0,index)]
 const g=brush(c),{curve}=detail(c)
 at(c,p.headSocket,p.headPitch*(p.dir<0?-1:1))
 alignFace(c);c.drawImage(face,-42,-33,79,69)
 c.restore()
}
export function paintRedHare(c,p,opt={}){
 c.save();c.lineJoin='round';c.lineCap='round'
 torso(c,p);neck(c,p);tack(c,p);horseHead(c,p)
 c.restore()
}