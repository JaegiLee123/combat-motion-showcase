import {pixelAsset} from '../asset-url.js?v=20261221_092647_codex'
import {wardrobeFace} from '../face-sampling.js?v=20261221_092647_codex'
import {layers} from './dex-depth.js?v=20261221_092647_codex'
import {brush,weapon,magazine,ink,navy,shadow,slate,edge,silver} from './dex-kit.js?v=20261221_092647_codex'
import {R} from './average-math.js?v=20261221_092647_codex'
const {atan2,hypot,PI,min,max,sin,cos}=Math
const paper='#f6e4b1',skin='#e69b6a',sun='#ffca94',warm='#af5e44',cocoa='#763d36'
const sand='#ad9065',sandHi='#e2c18a',brown='#73573f',earth='#4b3933'
const faces=[]
export const ready=(async()=>{
 const img=new Image();img.src=pixelAsset('art/dex-heads.png?v=dec21');await img.decode()
 for(let i=0;i<8;i++){
  const z=document.createElement('canvas');z.width=96;z.height=104
  z.getContext('2d').drawImage(img,96*i,0,96,104,0,0,96,104);faces.push(z)
 }
})()
function armature(c,at,ang=0){
 c.save();c.translate(at[0],at[1]);c.rotate(ang);c.lineCap='round';c.lineJoin='round';return brush(c)
}
const dir=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]),dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const tone='#35526a',glint='#79a1ae'
function leg(c,p,j){
 const [a,b,d]=p.legs[j],near=!j,L=dist(a,b),m=dist(b,d)
 const {line,poly,ring,box,rect}=armature(c,a,dir(a,b)),base=near?sand:'#90744f',hi=near?sandHi:'#bea06d'
 poly(base,[-2.8,-2.5,-.63,-4.7,.43*L,-5,L+.52,-3.9,L+2,.69,L-.81,3.36,.39*L,4.7,-2,3.97],1.43)
 poly(brown,[-2,2.77,.27*L,.38,.42*L,-.52,.76*L,1.83,.89*L,.1,L,.55,L,3.03,.3*L,4.45,-1.75,3.91])
 poly(hi,[.2,-4.3,L*.55,-4.64,L*.96,-3.45,L*.68,-2.19,L*.44,-2.69,L*.12,-2.53])
 line(hi,.57,L*.57,2.4,L*.8,-.44,L*.94,-1.79);line(earth,.53,L*.6,2.16,L*.74,-.7)
 if(near){
  line(ink,1.86,L*.39,4.05,L*.43,-4.29);line(slate,.54,L*.41,3.96,L*.46,-4.06)
  poly('#947650',[.25*L,-1.89,.58*L,-1.85,.61*L,3.22,.31*L,3.54],.72)
  line(hi,.57,L*.34,3.24,L*.34,-1.21);line(brown,.67,L*.44,3.18,L*.42,-1.54)
  ring(earth,L*.37,.79,.47)
 }
 c.restore()
 armature(c,b,dir(b,d))
 poly(base,[-.91,-3.27,.22*m,-3.42,.54*m,-3.27,.83*m,-2.66,m+.8,-2.34,m+.64,2.63,m*.63,2.95,m*.5,3.7,m*.28,3.45,-.58,3.07],1.37)
 poly(brown,[0,.72,.31*m,-1.43,.45*m,-.54,.47*m,-1.55,.67*m,-.51,.84*m,-1.07,.84*m,2.52,.48*m,3.2,.17*m,2.91])
 line(hi,.9,m*.33,-2.7,m*.46,-2,m*.63,-2.42);line(earth,.65,m*.26,1.66,m*.46,.37,m*.51,-1.06)
 poly(shadow,[m-5.54,-2.5,m-4.69,-3.01,m+1.2,-2.89,m+2,2.54,m-5.2,2.9],1.03)
 line(edge,.58,m-5.03,-2.33,m-4.61,1.94);line(ink,.99,m-3.28,-2.29,m-2.64,2.23)
 for(let t=1;t<4;t++)line(slate,.5,m-t,-2.4,m-t+.57,-.75)
 c.restore()
 armature(c,b,-.13)
 poly(near?'#394859':'#263442',[-2.49,-2.89,.35,-3.68,3.25,-2.88,3.84,-1.3,3.32,2.26,1.47,3.27,-1.56,3.21,-2.85,1.65],.99)
 poly(slate,[.43,-2.96,2.81,-2.39,3.32,-.87,2.4,1.51,1.5,1.57,1.73,-1.38])
 line(edge,.49,.34,-2.85,1.94,-2.68,2.96,-1.84);line(navy,.72,-1.71,-1.72,-1.73,1.47)
 c.restore()
 const [x,y,ang]=p.feet[j]
 armature(c,[x,y],ang*R)
 poly('#283444',[-4.31,-5.38,-.59,-6.44,1.64,-4.62,3.32,-3.51,6.33,-2.92,7.25,-1.41,7.21,-.47,5.63,.01,-4.03,0,-4.66,-1.5],1.27)
 poly(ink,[-4.21,-1.91,2.8,-1.44,6.97,-1.89,7.2,-.31,4.41,.06,-4.21,-.2])
 line(edge,.61,-4,-1.12,2.74,-.89,6.97,-1.29)
 line(slate,.92,.41,-4.66,2.73,-3.11,5.41,-2.57)
 for(let i=0;i<3;i++)line(ink,.56,i-.42,-4.68+i*.51,i-1.27,-3.76+i*.41)
 for(let t=-3.4;t<5;t+=2.04)rect(ink,t,-1,.81,1.17)
 c.restore()
}
function trunk(c,p){
 const {poly,line,rect,box,ring}=armature(c,p.hip,p.lean*R)
 const tail=p.K.cloth
 poly('#283e55',[-6.44,1,-8.01,-8.2,-10.1,-16.85,-7.09,-20.83,-3.47,-22.3,3.96,-22.4,8.63,-20.45,10.11,-16.83,9.05,-11.29,6.6,-4,6.46,1.55],1.59)
 poly(navy,[-5.75,0,-8,-8.91,-9.82,-16.35,-6,-19,-3.27,-14,1,-6.45,2,.32])
 poly(tone,[-6.65,-20.23,-3.78,-21.11,.15,-18.4,5.85,-19.25,7.96,-19.91,9.23,-17.2,7.65,-14.29,-5.34,-17.2])
 line(glint,.5,-7.25,-19.35,-4.22,-21.46,1.42,-18.57)
 poly('#223044',[-4.76,-19.3,-1.34,-18.8,-.68,-15.32,4.44,-15.96,5.07,-19,7.65,-18.28,8.29,-12.24,7.74,-3.64,-4.51,-3.71,-5.73,-13.84],.95)
 if(tail){
  line(glint,.56,-7.4,-15.8,-5.9-tail*.86,-12.7+1.17*tail,-5.09,-10)
  line(ink,.77,-6.64,-13.4,-5.77,-11.61+tail,-5.14,-7.1)
  line('#95b6c5',.5,.6,-16.65,3.4,-16.8-tail*.94,5.4,-16.5)
 }
 line(slate,.92,-4.07,-18.12,-3.68,-14.44,-4.15,-3.76)
 line(slate,.6,-1.89,-14.68,6.96,-15.46,7.41,-10.04);line(ink,1.22,-3.52,-10.77,7.17,-11.38)
 for(let j=0;j<3;j++){
  const x=-3.8+j*3.66
  box(tone,x,-9.33,3.02,5.67,.36);rect(navy,x,-6.22,2.97,2.51)
  rect(slate,x,-8.38,3.06,1.06);rect(ink,x+.99,-8.47,.86,1.53)
 }
 box(ink,-1.73,-14.53,8.47,3.47,.26)
 const tag=['110111101','101100101','101110010','101100101','110111101']
 for(let j=0;j<5;j++)for(let i=0;i<9;i++)if(tag[j][i]==='1')rect('#d5e7da',-1.13+i*.8,-14.02+j*.53,.58,.53)
 line('#b44230',1.05,-3.94,-20.41,1.48,-17.84,5.66,-19.93)
 line(paper,.47,-4.28,-21,1.62,-18.74,5.69,-20.5)
 poly(brown,[-6.92,-.76,6.45,-1.64,6.75,3,4.69,5.24,.25,4.77,-2.87,4.45,-6.26,4.04],.89)
 line(sand,.68,3.18,.84,2.12,3.32,4.19,3.81)
 box(ink,-6.93,-3.04,13.56,2.7,.56);rect(slate,-5.97,-2.9,12.04,.53)
 box(slate,1.21,-2.91,3.7,2.38,.32);rect(ink,2.25,-2.29,2.06,1.14)
 box(shadow,-6.62,-4.84,3.48,5.61,.45)
 rect(slate,-6.25,-4.36,2.88,1.39);ring('#d88c45',-5,-3.63,.36)
 box(navy,-2.47,-3.6,1.52,3.75,.37)
 c.restore()
}
function arm(c,p,j,top){
 const [S,E,F]=p.arms[j],a=top?S:E,b=top?E:F,L=dist(a,b),near=j===0
 const {line,ring,poly,rect,box}=armature(c,a,dir(a,b))
 const k=near?skin:'#c57d55',light=near?sun:'#f6a970'
 if(top){
  poly(k,[-1.46,-3,.37*L,-3.78,L-.53,-2.43,L+1.77,-1.63,L+2.04,1.5,L-.79,2.51,.3*L,3.63,-1.55,3.07],1.23)
  poly(warm,[.35*L,1.08,.7*L,.53,L+.82,-.33,L+.86,1.19,L-.71,2.19,.5*L,2.88])
  poly(near?'#294864':shadow,[-3.02,-2.27,-1.2,-3.98,1.26,-4.12,.69*L,-3.4,L*.67,3.47,.12*L,4.32,-2.2,3.22],1.01)
  poly(navy,[.07*L,1,.48*L,.1,.5*L,-1.19,.66*L,-1.32,.66*L,3.08,.14*L,3.91])
  line(glint,.59,-2.38,-2.19,-1,-3.27,.55*L,-2.97)
  line(ink,1.07,L*.55-p.K.cloth,-3.13,L*.54+.66*p.K.cloth,3.04)
  if(near){
   box('#c4d3cc',-.32,-2.13,3.18,4.27,.41);ring('#d84b49',1.34,.16,.99);ring('#375987',1.75,.16,.68)
   for(let v of [-1.83,1.16])for(let u of [.18,1.85])rect(ink,u,v,.55,.62)
  }
 }else{
  poly(k,[-1.21,-2.08,.25*L,-2.89,.63*L,-2.59,L,-1.87,L,1.82,L*.63,2.16,L*.31,2.98,-.7,2.52,-1.9,.83],1.21)
  ring(k,0,0,2.13)
  poly(warm,[0,.96,.21*L,.04,.6*L,.4,.91*L,.06,.93*L,1.74,.32*L,2.46,-.31,1.95])
  line(light,.74,.08,-1.88,.28*L,-2.36,.54*L,-1.9)
  if(near&&L>6){
   const brand='#383446'
   line(brand,.9,1.46,-2.13,3.45,-.69,2.98,1.13,4.7,2.23)
   line(brand,.65,2.24,1.84,2.03,.28,3.89,-1.66,5.5,-.76,5.16,.54)
   line(brand,.56,4.02,-2,5.9,-1.75,5.47,1.62)
   for(let v of [-1.25,.54,1.51])ring(brand,3.86,v,.31)
  }
  const x=L*.66
  box(ink,x,-2.48,1.78,4.87,.28);rect(slate,x,-1.83,.51,3.51)
  if(!near){box(navy,x-.45,-2.66,2.75,2.24,.36);rect('#88ced4',x+.08,-2.25,1.56,1.2)}
  line(shadow,3.3,L*.79,0,L,0)
 }
 c.restore()
}
function palm(c,p,j){
 const [S,E,F]=p.arms[j],g=p.i===0,main=!j
 const a=p.lock[j]?(p.pitch*R+(main?-.06:g?.1:.13)):dir(E,F)
 const {line,poly,box,ring,rect}=armature(c,F,a)
 poly(main?'#384656':'#273a4b',[-3.19,-1.9,-1.45,-2.53,.5,-2.77,2.64,-1.67,2.77,.67,1.44,2.27,-.94,2.3,-3.13,1.2],1.09)
 poly(navy,[-2.86,-.29,-.86,.7,1.91,.12,2.23,1,1.14,1.98,-1.07,1.82,-2.72,.97])
 line(edge,.45,-2.63,-1.55,-1.3,-2.01,.38,-2.21)
 for(let i=0;i<3;i++){
  const x=1.27+.15*(2-i),y=-1.05+i*.99
  line(ink,1.26,x-.68,y,x+.83,y+.2)
  line(i?skin:sun,.78,x-.41,y,x+.76,y+.08)
 }
 line(ink,1.61,-1.46,-.28,-.71,-1.3,.83,-1.56)
 line(skin,.91,-1.49,-.39,-.73,-1.35,.97,-1.57)
 line(glint,.55,-1.35,.91,-.28,1.17)
 c.restore()
}
function portrait(c,p){
 armature(c,p.head,p.tilt*R)
 wardrobeFace(c,faces[p.face],-19.45,-20.76,38.9,41.7)
 c.restore()
}
export function actor(c,p,hide=false){
 layers(c,p,(stamp,band,bounds)=>{
  band(p.legs[1][0],p.feet[1].slice(0,2),-9,18,g=>leg(g,p,1))
  band(p.legs[0][0],p.feet[0].slice(0,2),-6,19,g=>leg(g,p,0))
  band(p.hip,p.chest,0,15,g=>trunk(g,p))
  for(let j of [1,0]){
   const [a,b,f]=p.arms[j]
   band(a,b,.18,6,g=>arm(g,p,j,true));band(b,f,.41,5,g=>arm(g,p,j,false))
  }
  if(!hide){
   const a=p.G(-14,-4,2.24),b=p.G(p.g.tip,-4,2.64)
   stamp(a,b,0,bounds([a,b,p.G(4,13),p.G(19,-13)],5),g=>weapon(g,p))
   if(p.magPos)band(p.magPos,p.magPos,1.79,9,g=>magazine(g,p,...p.magPos.slice(0,2),p.pitch*R))
  }
  band(p.head,p.head,4.91,18,g=>portrait(g,p))
  for(let j of [1,0]){
   const at=p.arms[j][2]
   band(at,at,j?3.44:1.24,6,g=>palm(g,p,j))
  }
 })
}