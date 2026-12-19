// All shapes are redrawn in joint space. No sprite scaling or photo layers.
import {mix} from './motion.js?v=20261219_224021_gemini';

export const ink='#080f20',light='#fffade';
const palette=[
 ['#11233a','#23566c','#0a9eae','#24e5db','#cefff6','#ffbf45'],
 ['#24162a','#712039','#e34624','#ff852e','#ffe4a3','#ffe682']
];
export function path(g,col,xy,stroke=null,w=.65){
 g.beginPath();g.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
 g.closePath();if(col){g.fillStyle=col;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
export function oval(g,col,x,y,a,b=a){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()
}
export function line(g,c,w,a,b){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
}
const rad=Math.PI/180;
function axes(g,a,b){g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));return Math.hypot(b[0]-a[0],b[1]-a[1])}
function segment(g,p,a,b,w,r,far,plate){
 g.save();let l=axes(g,a,b),m=l*.43;
 const base=far?p[0]:'#22344b', tint=p[far?1:2],lit=p[far?2:3];
 oval(g,ink,0,0,w+.72);oval(g,ink,l,0,r+.7);
 path(g,base,[0,-w,m,-w*1.04,l,-r,l+r*.54,0,l,r,m,w,0,w,-w*.65,0],ink,.84);
 oval(g,base,0,0,w*.88);oval(g,base,l,0,r*.9);
 path(g,ink,[0,w*.68,l*.71,r*.24,l,r*.72,l*.16,w]);
 if(plate){
  path(g,tint,[l*.04,-w*.56,m,-w*1.15,l*.78,-r*1.2,l*.91,r*.18,l*.75,r*.68,m,w*.38],ink,.46);
  path(g,lit,[l*.04,-w*.56,m,-w*1.15,l*.78,-r*1.2,l*.45,-w*.59,l*.59,-w*.24,l*.24,-w*.15]);
  if(!far)line(g,p[4],.43,[l*.17,-w*.75],[m,-w*1.12]);
  path(g,base,[l*.57,-r*.6,l*.68,-r*.39,l*.72,r*.28,l*.63,r*.12]);
 }else{
  path(g,p[1],[0,-w*.88,l*.9,-r*.93,l*.58,-r*.4,m,-w*.48,0,w*.16]);
  line(g,lit,.6,[l*.18,-w*.7],[l*.52,-w*.88]);
 }
 g.restore()
}
function socket(g,q,p,r,far){
 oval(g,ink,...q,r);oval(g,p[far?0:1],...q,r*.75);
 oval(g,p[far?2:3],...q,r*.38);oval(g,ink,...q,r*.18)
}
function hand(g,a,j,p,far){
 const end=a.fists[j],base=a.hands[j];
 g.save();const size=axes(g,base,end);
 g.scale(Math.max(.68,size/8),far?.94:1);
 path(g,ink,[-1.5,-3.2,2.6,-3.8,6.8,-3.7,8.9,-1.9,8.5,2.7,6,4,2,3.7,-1.4,2.6],ink,.94);
 path(g,p[far?1:2],[0,-2.5,3,-3.45,7.3,-3,8.6,-1.5,8.1,1.6,4.4,.45,2,1]);
 path(g,p[far?2:4],[.5,-2.65,3.4,-3.5,7.2,-2.95,7,-1.87,4,-2]);
 for(let k=0;k<3;k++)line(g,p[1],.87,[7.3-k*1.8,1.4],[6.8-k*1.8,2.8]);
 path(g,p[far?1:3],[-1.85,-3,.4,-3.6,1.35,2.6,-1.1,3.1],ink,.6);g.restore()
}
function boot(g,a,j,p){
 const s=a.soles[j];
 const points=(...u)=>u.flatMap(([x,y])=>s(x,y));
 path(g,p[0],points([-4,-6],[.6,-6],[2,-2],[7,0],[7.2,2],[-4.5,2.2]),ink,1);
 path(g,p[j?1:2],points([-3.4,-5.2],[.6,-5],[1.2,-1.6],[6,.12],[-1,-.4],[-3,1.5]));
 line(g,p[j?2:4],.57,s(.4,1.35),s(6.7,1.35))
}
function torso(g,a,p,i){
 const c=mix(a.shoulders[0],a.shoulders[1],.5),h=a.hip;
 line(g,ink,8.3,c,a.head);
 g.save();let l=axes(g,h,c);g.rotate(Math.PI/2);
 g.scale(a.d,1);
 const back=Math.cos(a.chestYaw||0)<-.25;
 path(g,ink,[-7,2,-7,-6,-10,-l+2,-7,-l-3,6,-l-4,10,-l+3,7,-7,7,2]);
 for(let j=0;j<3;j++){
  let y=-3.7-j*3.25;
  path(g,'#29344b',[-6,y-2,6.7,y-3,6.2,y,3,y+1,-5,y+.35],ink,.43);
  path(g,p[1],[2,y,5,y-2.5,6.7,y-3,6,y]);
 }
 path(g,p[1],[-9,-l+2,-6,-l-3,6.7,-l-2,9.3,-l+3,6.3,-9,1,-7.8,-5,-11],ink,.92);
 path(g,p[2],[-8,-l,1,-l-2,7,-l-1,9,-l+3,6,-l+8,2,-l+8,-3,-l+4]);
 path(g,p[3],[-8,-l,1,-l-2,7,-l-1,9,-l+3,3,-l+1,1,-l+5,-4,-l+2]);
 path(g,p[4],[-6,-l-.3,2,-l-2,6,-l-1,0,-l-.45]);
 if(back){for(let j=0;j<3;j++)path(g,ink,[-4,-l+2+j*2,3,-l+2+j*2,0,-l+3.8+j*2])}
 else {path(g,ink,[2,-l+5,5,-l+2,7,-l+5,4,-l+8]);path(g,p[4],[3,-l+5,5,-l+3,6,-l+5,4,-l+6]);}
 path(g,p[0],[-8,-4,7,-4,8,3,2,6,-6,4],ink,.94);
 path(g,p[i?4:3],[-7,-4,7,-5,6,-3,-6,-2.5]);
 path(g,p[2],[-7,-1,-1,0,-4,4,-8,3]);g.restore()
}
function helmet(g,a,p,i,at){
 g.save();g.translate(...a.head);g.scale(a.d,1);g.rotate((a.angle||0)*rad);
 const face=Math.cos(a.turnAngle||0);
 g.scale(face<0?-1:1,1);g.translate(2.3*Math.abs(face),0);
 const shell=i?p[2]:'#b4d5dc',shine=i?p[3]:'#f5fff8';
 // Faceted shell, inset visor, cheek guard and pivot.
 path(g,p[0],[-10,-3,-7,-9,0,-11,7,-9,10,-4,9,3,7,8,1,9,-7,6,-10,2],ink,1.18);
 path(g,shell,[-10,-3,-7,-9,-1,-11,6,-9,10,-4,6,-3,1,-2,-3,1,-8,0]);
 path(g,shine,[-8,-7,-2,-10.4,5,-9,9,-5,4,-6,-3,-5,-6,-2,-5,-6]);
 path(g,p[1],[-9,0,-3,-4,4,-5,1,-2,-3,3,-9,4]);
 path(g,ink,[-4,-2,4,-3,9.5,-4,10,.7,7,3,0,4,-4,0]);
 if(Math.abs(face)>.27){
  path(g,p[3],[-1,-1,9,-2.6,8.2,0,4,1.5]);line(g,light,.78,[3,-.45],[8.6,-1.7]);
 }
 path(g,shell,[-3,2,2,2.9,8,1.6,7.8,6,5,8.6,0,7,-3,4]);
 path(g,p[1],[.4,4,6,3.5,4.5,7,3,6]);
 line(g,ink,.65,[6.4,4.2],[7.9,4]);line(g,ink,.62,[6.1,5.7],[7.8,5.2]);
 if(!i){
  path(g,p[2],[-5,-3,-14,-9,-10,-2,-5,1],ink,.8);
  path(g,p[4],[-5,-3,-13,-8,-10,-4]);line(g,p[3],.9,[-2,-9.6],[6,-7.6]);
 }else{
  path(g,p[0],[-8,-6,-2,-12,3,-12,6,-9,1,-9,-4,-5],ink,.86);
  path(g,p[4],[-6,-7,-2,-11.5,1,-11.5,-2,-8.5])
 }
 socket(g,[-5,1],p,3.65,false);g.restore()
}
function drawPart(g,a,i,m,at){
 const p=palette[i],front=a.frontArm??0;
 function leg(j){
  const far=j===1,root=a.roots[j],k=a.knees[j],ank=a.ankles[j],whole=m&(far?1:2);
  if(whole||(m&(far?2048:4096)))segment(g,p,root,k,5.52,3.85,far,true);
  if(whole||(m&(far?512:128))){
   segment(g,p,k,ank,3.66,2.56,far,true);socket(g,k,p,3.5,far);boot(g,a,j,p)
  }
 }
 function arm(j){
  const far=j!==front,s=a.shoulders[j],e=a.elbows[j],h=a.hands[j],whole=m&(far?4:32);
  if(whole||(m&(far?8192:16384))){
   segment(g,p,s,e,4,2.98,far,false);socket(g,s,p,4.7,far);
   path(g,p[far?1:2],[s[0]-5,s[1],s[0]-3,s[1]-4.5,s[0]+2,s[1]-5,s[0]+4.6,s[1]-1.7,s[0],s[1]-2],ink,.65);
   line(g,p[far?2:4],.67,[s[0]-3,s[1]-4],[s[0]+1,s[1]-4.6])
  }
  if(whole||(m&(far?32768|64|524288:65536))){
   segment(g,p,e,h,3.33,2.94,far,true);socket(g,e,p,2.84,far)
  }
  if(whole||(m&(far?1024|64|524288:256)))hand(g,a,j,p,far)
 }
 leg(1);arm(1-front);leg(0);
 if(m&(8|131072|1048576))torso(g,a,p,i);
 if(m&16)helmet(g,a,p,i,at);
 arm(front)
}
export function paintPair(g,s,at){
 g.lineJoin='round';g.lineCap='round';
 for(const [i,m] of s.layers||[[1,63],[0,63]])drawPart(g,s.poses[i],i,m,at)
}
