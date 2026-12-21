// Hand-drawn housing, guide, sprocket and moving cutters in the same space as both grips.
import {line,ring,poly} from './bat-scene.js?v=20261221_092647_codex'
import {fingers} from './bat-uniform.js?v=20261221_092647_codex'
import {stackKim} from './bat-depth.js?v=20261221_092647_codex'
const {cos,sin,PI}=Math
const ink='#161626',rubber='#343444',steel='#a6bdce',white='#fffce3',orange='#fd6023',red='#ab2630'
function chain(c,r){
 const t=r.scroll,k=r.speed,y=2.4
 c.lineCap='round'
 const bar=(w,col)=>line(c,col,w,[18,y],[44,y])
 if(k>.06){
  c.save();c.globalAlpha=.32*k;bar(6.8,'#ffd06d');c.restore()
 }
 bar(5.7,ink);bar(4.15,'#7397ad');bar(3.45,'#d2e0dd')
 line(c,white,.68,[19,1.2],[43.9,1.2]);line(c,'#657785',.5,[21,3.48],[42,3.48])
 line(c,'#364257',.93,[23,2.35],[33,2.35]);line(c,'#de4422',.93,[34.5,2.35],[38.4,2.35])
 ring(c,'#354960',43.45,2.4,1.16,1.12);ring(c,steel,43.45,2.4,.59,.57)
 const radius=2.55,L=25*2+PI*radius,step=L/32
 for(let i=0;i<32;i++){
  const d=(step*i+t)%L,a=Math.min(PI,Math.max(0,(d-25)/radius)),x=d<25?19+d:a<PI?44+radius*sin(a):19+L-d
  c.save();c.translate(x,y-radius*cos(a));c.rotate(a)
  line(c,i%2===0?'#71819a':'#b2c3cc',.44,[-.56,.04],[.62,.04])
  if(i%2===0){poly(c,ink,[-.72,-.1],[.15,-1.04],[.89,-.95],[.89,-.06]);line(c,white,.36,[.15,-1],[.83,-1])}
  c.restore()
 }
 if(k>.02){
  c.save();c.globalAlpha=.56*k
  for(let i=0;i<4;i++){let x=20+(t*1.56+i*8)%19;line(c,i%2?white:'#ffe385',.61,[x,i%2?-.36:5.15],[x+5,i%2?-.36:5.15])}
  c.restore()
 }
}
function casting(c,r){
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const path=(color,...xy)=>poly(c,color,...Array.from({length:xy.length/2},(_,j)=>xy.slice(j*2,j*2+2)))
 const tube=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const p of pts)c.lineTo(...p);c.stroke()}
 const screw=(x,y)=>{ring(c,ink,x,y,.8,.8);ring(c,steel,x,y-.1,.52,.5);line(c,white,.3,[x-.3,y-.23],[x+.13,y-.31])}
 c.lineJoin='round';c.lineCap='round'
 chain(c,r)
 const h=[[6,-.2],[-3.5,-.2],[-3.1,3.2],[4.6,4.9],[8,4.9]],rail=[[7,-1],[8.5,-5.8],[10.2,-6.5],[14.3,-6.5],[16.4,-4],[16.3,5.35]]
 for(const pts of [h,rail]){tube(pts,3.2,ink);tube(pts,1.74,rubber);tube(pts.map(([x,y])=>[x,y-.48]),.49,steel)}
 path(ink,15,-3.4,16.6,-9,20.3,-8.5,19.6,-4,18.2,-2,19.2,2,15,2)
 path('#514e58',16.3,-4,17.59,-8,19.17,-7.7,18.6,-5.2)
 path(ink,17,-1,22.1,-2.4,20.8,.54,22.3,1.3,20.79,2.4,22.6,4.1,20.4,4.7,21.2,7,18.2,6.3)
 path(ink,3.16,3,3.56,-2.6,5,-3.6,5.5,-5.3,12.8,-5.5,15.5,-4.4,17.5,-3.4,19.73,-.2,20.5,5.6,19.4,7.4,5.6,7.4,4.5,6.3)
 path(red,4.65,2.5,4.58,-1.8,6.1,-3.02,14.8,-3.5,17.2,-2.3,18.54,4.57,17,6,6,6)
 path(orange,4.58,-1.8,6,-3.95,12.64,-4.44,15.03,-3.5,14.72,.3,12.21,1.2,5.2,1)
 box(6.3,-4.25,6.7,.77,'#ffd386');box(7.25,-2.96,4.7,.73,'#ffae52')
 path('#e09c65',6.3,1.8,13.6,.44,15.23,4.13,14.57,6.44,6.3,6.4)
 box(6,4.4,7.5,1.9,'#ffead0')
 ring(c,ink,9.4,1.39,4.5,4.3);ring(c,'#80282c',9.4,1.31,3.8,3.56)
 ring(c,'#eb4920',9.2,.92,3.58,3.21)
 for(let i=0;i<5;i++)line(c,'#4d2127',.57,[7.07-.19*cos(i),-.69+i*.76],[10.8+.59*sin(i*.82),-.69+i*.76])
 box(8.02,-2.23,2.7,.54,'#ffb855')
 path(ink,13.1,-.5,16.7,-2.2,19.64,-.8,20.7,4.63,19.34,6.7,13.7,6.7,12.15,5.12)
 path('#958e88',13.46,.45,16.45,-1,18.99,-.14,19.54,4.39,18.67,5.75,14.17,5.75,13.01,4.88)
 path('#ffe9bd',13.46,.15,16.45,-1.25,18.99,-.34,19.25,3.49,13.5,4.56)
 line(c,white,.72,[13.86,.35],[17.3,-.74]);screw(15.06,2.3);screw(18.04,2.3)
 box(5.2,5.75,2.55,.77,ink);box(11.24,5.56,1.64,1.05,red)
 if(r.rpm>.08){box(4.21,-1.86,1.15,1.24,'#feff91');box(4.1,-1.71,1.16,.49,white)}
}
export function figure(c,r,hide=false){
 // While the cord is out, the pulling hand is in front of the other
 // hand. Paint that fist once, after the rail and the starter line.
 stackKim(c,r,false,null,r.cord?()=>{}:fingers)
 const m=r.m
 if(!hide){
  c.save();c.translate(...m.base.slice(0,2));c.rotate(m.tilt*PI/180);c.scale(cos(m.yaw*PI/180),1);casting(c,r);c.restore()
 }
 const onRail=j=>fingers(c,{...r,bat:{v:m.u}},j)
 if(r.cord){
  if(r.attached[1])onRail(1)
  const [x,y]=r.arms[0][2],a=r.cord.start,k=r.cord.hand,b=[a[0]*(1-k)+x*k,a[1]*(1-k)+y*k]
  if(!hide){line(c,ink,1.14,a,b);line(c,white,.51,a,b);line(c,ink,1.52,[b[0]-2.2,b[1]+2.2],[b[0]+2.2,b[1]-2.2])}
  fingers(c,r,0)
 }else for(const j of [1,0])if(r.attached[j])onRail(j)
}