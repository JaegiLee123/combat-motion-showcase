import {wardrobeFace} from '../face-sampling.js?v=20261221_092647_codex'
import {brush,detail,at,tiles,ink,halo,clamp,segment,canvas} from './musashi-ink.js?v=20261221_092647_codex'
const {PI,cos,sin,hypot,abs,min,max,atan2}=Math
let faces,body
export let spirit,land
export const ready=Promise.all([tiles('musashi-heads',96,104,4),tiles('musashi-silk',192,192,2),tiles('musashi-spirit',640,432,1),tiles('musashi-night',960,540,1)])
 .then(([f,b,s,l])=>{faces=f;body=b;spirit=s[0];land=l[0]})
const skin='#ca7247',light='#f7aa66',rim='#f8ca8a',shade='#883c32',blood='#4c2730'
const silk='#193568',mid='#254e8b',blue='#4a7bc2',aqua='#83e8ff',edge='#111d40',gold='#d59b52',ivory='#ffefbb'
const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function bare(c,p,j){
 const {line,ring,poly}=brush(c),{path,curve,grade}=detail(c),[x,y]=p.feet[j]
 at(c,[x,y],p.jump*(j?-.52:.61)+(p.s.mode==='walk'&&y<0?.31*sin(p.f*.2618):0))
 if(!j)c.scale(-.83,1)
 const toe=j?7.6:6.2
 path(grade(-6,0,rim,light,skin,shade),`M-3 -6L1 -6 Q1.7 -3.7 4 -3 L${toe} -2.1 Q${toe+1} -1.6 ${toe} -.37 Q4.9 .1 2 -.4 L-3 -.25 Q-4.3 -1.2 -2.8 -3.5Z`,1)
 line(rim,.59,.3,-4.4,2.3,-3.1,5,-2.25)
 line(blood,.5,toe-2.1,-1.9,toe-2.45,-.6)
 for(let i=0;i<3;i++)line(shade,.4,2+i,-1.9,1.9+i,-.5)
 c.restore()
}
function leg(c,p,j){
 const [H,K,A]=p.legs[j],{poly,ring,line}=brush(c),{path,grade,curve}=detail(c)
 bare(c,p,j)
 const t=p.wind
 function roll(a,b,i){
  let l=len(a,b)
  at(c,a,segment(a,b))
  if(i===0){
   path(grade(-8,8,blue,mid,silk,edge,ink),`M-4 -6 Q2 -9 ${l*.55} -8 L${l+1} -6 Q${l+6} -2 ${l+4} 4 L${l} 6.2 Q${l*.33} ${9.65+t} -3 7 L-5 1Z`,1.26)
   path('#0c193986',`M-3 4Q7 .4 ${l+1} -4L${l-6} .7 L${l+3} 2L${l} 4.7Q8 8 -1 6Z`)
   curve('#528ad4',.63,[1,-5.7],[l*.5,-7],[l-1,-5.5])
   curve(mid,1.2,[1,4],[6,-3],[l,-3.7])
   curve('#0d2147',.73,[1,1.7],[6,-4],[l-5,-5.1])
   curve(blue,.54,[3,4],[8,-1.6],[l-5,-1.2])
  }else{
   path(grade(-7.2,7.9,blue,mid,'#203f78',edge,ink),`M-2 -5.5Q${l*.3} -8 ${l-4} -6.8L${l-1.5} -4.7 Q${l+2} -1 ${l-.7} 5L${l-3.7} 6.4L${l-6.5} ${8.2+t} Q4 6 -2 6L-4 3Z`,1.16)
   path(edge,`M3 6Q7 1 7 -3L8 2L${l-3.3} -4L${l-9} 4L${l-2} 1L${l-6} 7Z`)
   curve(silk,1.38,[l-5,6.4],[l-9,-.8],[l-4,-6])
   curve(blue,.65,[l-4,5],[l-8,-.9],[l-3.7,-5.9])
   curve(edge,1.2,[6,6],[9,-1],[5,-4])
   curve(blue,.58,[3,-5.3],[l*.5,-7],[l-6,-5])
   curve(ink,1.8,[l-1,-4],[l-4,.33],[l,4])
   curve(silk,.83,[l-.6,-4],[l-3,0],[l+.1,4])
  }
  c.restore()
 }
 roll(K,A,1);roll(H,K,0)
 at(c,K,segment(H,K))
 ring(j?silk:mid,0,0,5.48,5.92)
 curve(edge,1.1,[-5,3.2],[.7,-2],[3.65,2.1])
 curve(blue,.75,[-2,-5.1],[3,-6.1],[5,-1.7])
 curve(mid,.95,[-3,4],[1,1],[4,2])
 if(j){c.restore();at(c,H,segment(H,A));let l=len(H,A);poly('#070b2337',[-3,-5,l*.46,-10,l,0,l*.39,5.6,-1,6])}
 c.restore()
}
function trunk(c,p){
 const {poly,ring,line}=brush(c),{path,grade,curve}=detail(c)
 at(c,p.hip,p.bodyAngle*.41)
 path(grade(-4,7,mid,silk,edge),'M-9 -4Q2 -7 9 -3L8 5L-4 7L-11 4Z',1)
 for(let i=-2;i<=2;i++)curve(i===0?ink:mid,.8,[i*2,-1],[i*3,2],[i*3-1,5])
 c.restore()
 at(c,p.hip,p.bodyAngle)
 ring(shade,0,-23,6.2,6.4)
 c.drawImage(body[0],-12.9,-25.2,25.8,27.8)
 path(ink,'M-9.6 -2Q-4 .3 10 -2L10 1Q0 4 -9.6 1Z',.7)
 curve('#404465',.9,[-9,-1.6],[-5,1],[9,-1.7])
 ring(ink,2,0,2.5,2.9);line('#595a77',.75,.3,1,2.5,-2,3.4,0)
 const wind=p.wind*6
 for(let j of [0,1]){
  let X=2-6*j-wind,Y=13-2*j-wind*.4+sin(p.f*.14+3*j)
  poly(j?'#18203d':'#252942',[1,-.5,X+1,Y-3,X,Y,X-3,Y,0,1],.93)
  line('#565775',.5,1,1,X-2,Y-1.4)
 }
 c.restore()
}
function arm(c,p,j,forearm){
 const [s,e,h]=p.arms[j],a=forearm?e:s,b=forearm?h:e,d=len(a,b)
 const {curve,path,grade}=detail(c),{poly,ring,line}=brush(c)
 at(c,a,segment(a,b))
 let top=grade(-4.8,4.8,light,rim,light,skin,shade)
 if(!forearm){
  path(top,`M-1 -4.25Q${d*.6} -5.9 ${d+1.7} -3L${d+3} 1.2L${d-.5} 3.96 Q${d*.4} 5.83 -1 4Z`,1.34)
  curve(skin,.75,[d*.3,3.9],[d-3,2.1],[d-1,-2.4])
  curve(rim,.68,[2,-3.6],[d*.6,-5],[d-1,-2.8])
  curve('#9e4f3f',.55,[3,2.3],[d*.6,1.4],[d+.72,3])
  ring(skin,d,0,3.8,3.54)
  c.save();c.rotate(-2.36);c.drawImage(body[1],-6.8,-6.54,14.2,15.7);c.restore()
 }else{
  path(top,`M-2 -2.8Q0 -4.2 4 -4L${d} -2.54L${d+1} 2.56Q${d*.33} 4.74 -.4 3.82L-3 .9Z`,1.12)
  curve('#9f513b',.8,[.1,3],[d*.35,3.5],[d-.6,.2])
  line('#f5bd78',.6,.45,-2.7,d*.4,-2.94,d-1,-1.6)
  line('#b3674a',.54,d*.21,.5,d*.54,-1,d-2,-.2)
  line('#974f40',.52,d-4,2,d-2,-2.5)
  line('#ffda9b',.42,d-3.7,2,d-1.7,-2.5)
 }
 c.restore()
}
function hand(c,p,j){
 const a=p.grips[j],b=p.swords[p.s.i?j:0],isOpen=!j&&p.open>.05
 const t=j&&!p.s.i&&(p.s.mode==='sheathed'||p.s.mode==='iai')?atan2(p.saya.u[1],p.saya.u[0]):b.angle
 const {poly,line,ring}=brush(c),{grade,curve,path}=detail(c)
 at(c,a,isOpen?.02:p.roll[j])
 if(isOpen){
  ring(blood,0,.05,4.33,3.63)
  ring(light,0,-.4,3.89,3.05)
  for(let i=0;i<4;i++){
   const x=-2.76+i*1.84,y=(i-1.4)*.15,end=[x*(1+.62*p.open),y+2.85+p.open*(2.28-.7*abs(i-1.2))]
   curve(blood,2.29,[x,y],[x*1.5,1.52],end);curve(i===3?skin:light,1.32,[x,y],[x*1.5,1.52],end)
  }
  curve(blood,2.72,[1.7,-1.7],[4,-1.3],[6,1.1]);curve(light,1.86,[1.75,-1.83],[4,-1.5],[6,1.1])
 }else{
  // Metacarpals extend the forearm. Only the folded fingers turn with the handle.
  path(grade(-3,3,rim,light,skin,shade),'M-4.45 -2.45Q-2 -2.4 -1 -3.26L1.55 -3.04L3.3 -1.47L3 1.48L1.32 3.18L-1.3 3.1L-4.45 2.4Z',.86)
  line(skin,.58,-4,1.66,-2,1.95,-.44,1.25)
  line(rim,.62,-4,-1.82,-2.6,-1.96,-1.22,-2.04)
  c.rotate(t-p.roll[j])
  if(j)c.scale(1,-1)
  path(grade(-2.68,2,rim,light,skin),'M-2.63 -1.46Q-.33 -3.36 2.4 -2.18L2.7 -.65L2.16 1.1Q.2 1.8 -2.56 .92Z',.63)
  for(let i=-1;i<=1;i++){
   const x=i*1.22;line(shade,.52,x,-1.95,x+.21,-.52,x+.07,.95)
   line(rim,.46,x+.39,-1.68,x+.57,-.52)
  }
  curve(blood,1.87,[2.27,-.43],[3.02,1.35],[-.64,1.62])
  curve(light,1.13,[2.29,-.41],[2.78,1.2],[-.57,1.55])
 }
 c.restore()
}
function scabbard(c,p){
 const {saya:s}=p,{grade,path,curve}=detail(c),{rect,line}=brush(c)
 at(c,s.start,atan2(s.u[1],s.u[0]));c.scale(hypot(s.u[0],s.u[1]),1)
 const casing=(n)=>{
  path(grade(-1.6,2,'#7386ad',edge,ink,'#2c2943'),`M0 -1.6Q${n*.6} -1.6 ${n} -3L${n} .1Q${n*.5} 2 0 1.74Z`,1.05)
  curve('#496499',.36,[2,-1.15],[n*.6,-1.32],[n,-2.4])
  for(let [x,y]of [[0,0],[3,0],[n-1,-1.45]]){rect(ink,x-1.2,y-2,2.1,4.1);rect(gold,x-.65,y-1.85,1,3.7);rect(ivory,x-.56,y+1,.71,.51)}
 }
 casing(s.size)
 if(p.s.i){c.translate(0,-3.83);c.rotate(.117);casing(23)}
 c.restore()
}
export function blade(c,b,e=0,hidden=false){
 const {angle,u,origin,short,stick,t=0,reach:L}=b
 const {path,grade,curve}=detail(c),{poly,ring,line,rect}=brush(c)
 at(c,origin,angle);c.scale(hypot(u[0],u[1]),1)
 const color=short?'#7764dc':'#286398',core=short?'#c8bcff':aqua
 rect(ink,-stick,-1.61,stick+4,3.22);rect('#322133',-stick,-1.03,stick+4,2.06)
 for(let x=-stick+.27;x<3.4;x+=2.02){
  poly(color,[x,-1.07,x+1,-.5,x+1.7,-1.07,x+1.44,.21,x+1.92,1.13,x+.8,.55,x,1])
  line('#c0d9e4',.45,x,-1,x+.98,0,x+1.5,-.62)
 }
 rect(ink,-stick-.34,-1.85,1.67,3.67);rect(gold,-stick,-1.48,1,2.96)
 if(!hidden){
  path(grade(-1.7,1.45,'#7bbcff','#244777','#a4cce3','#fafffa'),`M4 -1.31 Q${L*.74} -1.29 ${L} -1.6 L${L-1.21} .06 Q${L-.62} 1.1 ${L*.71} 1.23L4 1.33Z`,.91)
  curve('#f7ffff',.68,[5.4,1.01],[L*.57,1.46],[L-3.2,.49],[L,-1.42])
  curve(core,.43,[6,-.85],[L*.76,-.6],[L-.1,-1.6])
  for(let x=7;x<L-4;x+=1.61)line('#ffffffb5',.27,x,.46,x+.76,-.03,x+1.72,.46)
  if(e>.01){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.6*e
   for(let k=0;k<6;k++)halo(c,8+(L-9)*k/5,0,9,short?'#6046ff84':'#1ca8fe88')
   c.restore()
  }
 }
 rect(gold,4,-1.49,2.56,2.98);line(ivory,.55,5,-1.38,5,1.29)
 ring(ink,3.8,0,1.66,4.95);ring(gold,3.76,0,1.15,4.21);ring('#443238',3.6,0,.7,3)
 for(let a of [-3,0,3])ring(ivory,3.44,a,.5)
 c.restore()
}
export function actor(c,p,hide=false,off=false){
 c.save();c.lineJoin='round';c.lineCap='round'
 const isIai=p.s.mode==='sheathed'||p.s.mode==='iai'
 if(!hide&&!isIai)scabbard(c,p)
 leg(c,p,1);leg(c,p,0)
 // Painter order is anatomical and independent of the interpolated IK depth.
 // A short sword can pass behind the forward arm, never through its own fingers.
 arm(c,p,1,false)
 trunk(c,p)
 arm(c,p,1,true)
 arm(c,p,0,false)
 at(c,p.head,p.tilt)
 wardrobeFace(c,faces[p.face],-16.45,-17.94,31.85,33.3)
 c.restore()
 if(!hide&&p.s.i)blade(c,p.swords[1],off?0:p.energy)
 if(p.s.i)hand(c,p,1)
 arm(c,p,0,true)
 if(!hide)blade(c,p.swords[0],off?0:p.energy,p.sheathed&&p.s.mode==='sheathed')
 if(!hide&&isIai)scabbard(c,p)
 if(!p.s.i)hand(c,p,1)
 hand(c,p,0)
 c.restore()
}
