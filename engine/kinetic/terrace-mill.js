// The timber mill, drawn in world space. The hoist tip, striking log,
// water front and breaking deck use the same curves as the performers.
import {map} from './terrace-score.js?v=20261219_224021_gemini';
import {START,mill,raftY,logAt,millTurn,surge,lift,water} from './terrace-delta.js?v=20261219_224021_gemini';
import {clamp,ramp} from './average-math.js?v=20261219_224021_gemini';
const {round,abs,cos,sin,PI,min,max,floor}=Math;
const ink='#182835',bronze='#c78447',rope='#d9af65',blue='#205463';
const R=(c,x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(round(x),round(y),round(w),round(h))};
const L=(c,a,b,d,e,w,s)=>{
 c.beginPath();c.moveTo(round(a),round(b));c.lineTo(round(d),round(e));c.lineWidth=w;c.strokeStyle=s;c.stroke()
};
const O=(c,x,y,r,h,s,l=0)=>{
 c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);
 if(l){c.strokeStyle=s;c.lineWidth=l;c.stroke()}else{c.fillStyle=s;c.fill()}
};
const Glow=(c,x,y,r,s)=>{
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,s);g.addColorStop(1,s.slice(0,7)+'00');
 R(c,x-r,y-r,r*2,r*2,g)
};
const has=(v,x,d=0)=>abs(x-v.x)<v.w*.5+d+6;
const tile=(x,k=1)=>{const q=sin(x*15.332+k*7.759)*1923.123;return q-floor(q)};
function beam(c,x,y,u,v,w){
 L(c,x,y,u,v,w+3,ink);L(c,x,y,u,v,w,'#624232');L(c,x,y-1,u,v-1,w*.64,'#8d5d3e');
 L(c,x-2,y-w*.36,u-2,v-w*.36,1.8,'#cc8e56');
 for(const [a,b] of [[x,y],[u,v]]){O(c,a,b,3,3,ink);R(c,a-1,b-1,2,2,'#e7bf82')}
}
function cable(c,x,y,u,v,b=5){
 L(c,x,y,u,v,b+2,ink);L(c,x,y,u,v,b-1,'#86604a');
 L(c,x-1,y,u-1,v,1,rope);
 c.setLineDash([1,4]);L(c,x,y,u,v,b-1,'#d89a55');c.setLineDash([])
}
function beacon(c,x,y,f){
 L(c,x,y-27,x,y+8,2,ink);R(c,x-6,y-1,12,19,ink);
 R(c,x-5,y,10,16,'#dc5732');R(c,x-3,y+1,6,14,'#ffbf49');R(c,x-2,y+3,3,10,'#fffad5');
 for(let j=0;j<=3;j++)R(c,x-6,y+5*j,12,1,'#61302599');
 R(c,x-8,y-3,16,3,ink);R(c,x-1,y+18,2,7,'#e17c39');
 Glow(c,x,y+7,43+3*sin(f*.1+x),'#ffae4277')
}
function spout(c,x,y,w,h,f,k=1){
 const a=c.createLinearGradient(0,y,0,y+h);
 a.addColorStop(0,'#316d808a');a.addColorStop(.57,'#78d6d790');a.addColorStop(1,'#cbfff9d9');
 R(c,x,y,w,h,a);
 for(let j=0;j<91;j++){
   const t=(f*(.006+.001*(j%7))*k+tile(j+1))%1;
   const u=x+tile(j,2)*w,v=y+t*t*h;
   R(c,u,v,j%4+1,min(3+t*42,y+h-v),j%4?'#d4fff76f':'#ffffffca');
   if(j%5===0)O(c,u,y+h-7*sin(j+f*.045),10+j%19,11+5*sin(j+f*.06),'#ddfff546')
 }
 Glow(c,x+w*.5,y+h,w,'#d0fff7ab')
}
const wheelSheet=()=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=344;
 const c=canvas.getContext('2d');c.translate(172,172);
 for(let j=0;j<16;j++){
   c.rotate(PI/8);
   beam(c,0,9,0,145,10);L(c,0,91,36,72,5,ink);
   R(c,-23,128,47,29,ink);R(c,-20,132,41,23,'#845339');
   for(let k=0;k<3;k++)R(c,-20,132+7*k,40,3,k%2?'#583c35':'#b17143');
   R(c,-21,152,43,3,'#d2a762');R(c,-20,156,39,4,'#41605b');
   for(const x of [-14,14]){R(c,x-3,128,6,24,'#2a3b40');R(c,x-1,144,2,3,'#a5ad85')}
 }
 for(const r of [44,108,132]){
    O(c,0,0,r,r,ink,16);O(c,0,0,r,r,'#91593a',10);O(c,0,0,r+4,r+4,'#dea162',2);
    O(c,0,0,r-4,r-4,'#473331',2);
    for(let j=0;j<32;j++){c.rotate(PI/16);R(c,-2,r-2,4,5,'#212c32');R(c,-1,r-1,2,2,'#d9bb7b')}
 }
 for(const [r,s] of [[36,ink],[30,'#876040'],[24,'#e3aa69'],[20,'#564039'],[14,ink],[11,'#486366']])O(c,0,0,r,r,s);
 return canvas
};
let wheel;
function sluice(c,t){
 const x=mill.gate;
 c.save();c.translate(x,0);
 for(let j=-1;j<=1;j+=2){
    const u=93*j;
    R(c,u-17,-234,34,426,ink);
    for(let i=0;i<17;i++){
       R(c,u-15,-229+i*25,30,23,i%2?'#47585b':'#3b4d53');
       R(c,u-15,-229+i*25,30,3,i%3?'#82a07a':'#708574');R(c,u-14,-225+i*25,3,19,'#607576')
    }
 }
 beam(c,-129,-129,122,-129,18);
 spout(c,-75,-120,150,306,t,1.07);
 c.save();c.translate(0,-lift(t)*207);
 for(let j=0;j<12;j++){
    R(c,-76,-82+23*j,152,23,ink);R(c,-75,-80+23*j,150,19,j%3?'#724534':'#855336');
    R(c,-75,-80+23*j,150,3,'#b57041');R(c,-63+tile(j)*69,-74+23*j,55,2,'#533630');
 }
 for(let x of [-59,0,59]){
   R(c,x-7,-85,14,272,'#233039');R(c,x-5,-85,8,272,'#425053');
   for(let j=0;j<8;j++){O(c,x,-61+33*j,3,3,ink);R(c,x-1,-62+33*j,2,2,rope)}
 }
 beam(c,-70,-27,72,133,11);beam(c,-70,133,72,-27,11);
 c.restore();
 for(let d of [-1,1])beacon(c,111*d,-85,t);
 c.restore()
}
export function millBackdrop(c,f,v){
 const t=f-START;
 c.save();
 if(has(v,6873,845)){
   c.globalAlpha=.76;
   for(const x of [6133,6568,6922,7305])if(has(v,x,180))spout(c,x,-256,x===6922?157:91,442,f);
   for(let x=6280;x<7590;x+=194){
      if(!has(v,x,218))continue;
      c.beginPath();c.arc(x+97,-55,97,PI,PI*2);c.strokeStyle='#284753';c.lineWidth=20;c.stroke();
      c.beginPath();c.arc(x+97,-54,106,PI,PI*2);c.strokeStyle='#778472';c.lineWidth=4;c.stroke();
      R(c,x-12,-63,24,251,'#223948');R(c,x-10,-62,17,251,'#38535b');
      for(let j=0;j<11;j++){R(c,x-11,-57+j*23,22,2,'#1e3242');R(c,x-16,-62,32,12,'#40575a')}
      for(let j=0;j<16;j++){const u=x+tile(j,x)*32-14;R(c,u,-68,3,9+tile(j)*45,j%2?'#4e8148':'#74a140')}
   }
   c.globalAlpha=1
 }
 if(has(v,7872,226))spout(c,7806,-265,142,455,f,.93);
 if(has(v,mill.wheel,291)){
   spout(c,8270,-257,91,440,f,t>=2784?1.46:.89);
   wheel??=wheelSheet();c.save();c.translate(mill.wheel,-39);
   c.rotate(-millTurn(t));c.drawImage(wheel,-172,-172);c.restore();
   for(const s of [-1,1])beam(c,mill.wheel+56*s,114,mill.wheel,-39,12);
   O(c,mill.wheel,-39,13,13,ink);O(c,mill.wheel,-39,8,8,bronze);
   beam(c,8084,93,8161,93,9);
   if(t<2784)R(c,8148,64,7,43,rope);
   else if(t<2813){const u=t-2784;beam(c,8148+4*u,64-3*u+.073*u*u,8154+5*u,34-u+.073*u*u,5)}
 }
 if(has(v,mill.gate,165))sluice(c,t);
 if(has(v,9381,285)){spout(c,9495,-180,77,366,f);spout(c,9331,-205,32,391,f)}
 c.restore()
}

function raft(c,t,v){
 const h=raftY(t);
 // Broken lower stays remain on the raft as it sinks.
 for(let j=0;j<5;j++){
    const x=6481+156*j;
    if(!has(v,x,180))continue;
    const side=j%2?1:-1;
    if(t<1080)cable(c,x-94*side,-264,x,h);
    else{
       const n=t-1080,off=(1-Math.exp(-n*.04))*side;
       cable(c,x-94*side,-264,x-86*off,92-24*off*side+13*sin(n*.067));
       cable(c,x,h,x+19*off,h-15+7*sin(n*.14))
    }
    if(j<4&&t<1107){
       c.save();c.globalAlpha=1-ramp(t,1080,1106);
       beam(c,x,h+12,x+154,204,9);beam(c,x+152,h+10,x,201,10);
       c.restore()
    }
 }
 R(c,6460,h,670,20,ink);
 for(let j=0;j<43;j++){
    const x=6461+15.55*j;
    R(c,x,h,14,16,j%3?'#8e583a':'#955233');
    R(c,x,h,15,3,'#d39d62');R(c,x,h+3,12,3,j%3?'#b67c45':'#a1673e');
    R(c,x+4,h+6,1,7,'#4b3632');R(c,x+3,h+6,2,2,rope);
    if(!(j%5))R(c,x+2,h+15,5,5+7*tile(j),'#457250')
 }
 for(let j=0;j<5;j++){
   const x=6481+156*j;R(c,x-5,h,11,20,ink);
   for(let s=0;s<3;s++)R(c,x-4+3*s,h,2,19,rope)
 }
 c.save();c.globalAlpha=ramp(t,1101,1111);R(c,6460,h+2,670,20,'#2e8389c7');c.restore()
}
function bob(c,t){
 const {pivot:[u,v],x,y,a}=logAt(t);
 beam(c,u-178,v-76,u+35,v+15,16);beam(c,u+128,v-87,u-9,v,12);
 beacon(c,u+63,v-14,t);cable(c,u,v,x,y,7);
 O(c,u,v,14,14,ink);O(c,u,v,9,9,bronze);O(c,u,v,5,5,ink);
 c.save();c.translate(x,y);c.rotate(-a);
 for(let k=-1;k<=1;k+=2)cable(c,0,-69,k*22,-13);
 R(c,-16,-33,43,66,ink);O(c,19,0,27,33,ink);O(c,18,0,24,30,'#71412f');
 for(let j=0;j<8;j++)R(c,0,-27+7*j,33,4,j%2?'#ae6e37':'#61342c');
 for(let j of [15,29]){R(c,j,-31,7,61,ink);R(c,j+1,-26,3,19,'#6d8280');R(c,j+1,5,3,4,'#cca169')}
 for(const [r,s] of [[34,ink],[30,'#4b3531'],[26,'#de9850'],[23,'#955330'],[21,'#d78b43'],[15,'#8e4527'],[13,'#c57741'],[7,'#743b2b']])O(c,-8,0,r*.84,r,s);
 for(let i=0;i<6;i++){
    const th=i*PI/3+.21;L(c,-8+cos(th)*23,sin(th)*27,-8+cos(th)*(i%2?10:18),sin(th)*15,2,'#5c3324');
    R(c,-10+cos(th)*24,-2+sin(th)*29,4,4,rope)
 }
 c.restore()
}
export function millDeck(c,f,v){
 const t=f-START;
 if(has(v,6795,403))raft(c,t,v);
 if(has(v,7429,264))bob(c,t);
 if(has(v,map.pulley.x,242)){
   const {x,y,point}=map.pulley,[a,b]=point(t);
   if(Number.isFinite(a)&&Number.isFinite(b)){
     cable(c,x,y,a,b,7);O(c,a,b,8,8,ink);O(c,a,b,6,6,rope);
     for(let j=0;j<3;j++)L(c,a-5,b-3+j*3,a+5,b-4+j*3,2,'#69432e')
   }
 }
}
function spray(c,t,x,y,strength,wide,col){
 if(t<0||t>68)return;
 for(let j=0;j<94;j++){
   const age=t-11*tile(j),d=age/57;
   if(age<0||d>=1)continue;
   const u=x+wide*(tile(j,3)-.5)+age*5.2*(tile(j,4)-.5);
   const q=y-age*strength*(.4+tile(j,5))+.098*age*age;
   if(q>y+12)continue;
   const sz=(1-d)*(2+j%5);
   R(c,u,q,sz,sz*(.56+j%4*.43),j%4?col:'#fff2bb')
 }
}
export function millMist(c,f,v){
 const t=f-START;
 if(has(v,6800,456)){
   spray(c,t-1079,6718,114,3.74,154,'#de8e50');
   for(const x of [6542,6710,6890,7040])spray(c,t-1106,x,186,5.48,184,'#bcfff4e0')
 }
 if(has(v,7429,311))spray(c,t-1577,7337,112,3,23,bronze);
 if(has(v,mill.wheel,320)){
   spray(c,t-2784,8150,86,4,32,rope);
   spray(c,t-2811,8182,108,5.2,66,'#c5fffe');
   spray(c,t-2821,8242,108,4.8,36,'#a4fce8');
   if(t>=2801&&t<2850){
     const d=t-2801;c.save();c.globalAlpha=1-ramp(d,28,49);
     for(let j=0;j<26;j++){
       let x=8054+d*6.6-j*6;
       if(x<8071||x>8314)continue;
       const h=(27+34*sin(.13*j+1))*(1-j/27);
       R(c,x,108-h,8,h,'#50ccc6ac');O(c,x,108-h,8,6,'#cffff295')
     }
     c.restore()
   }
 }
 if(t<3854)return;
 const front=surge(t),age=t-3854;
 c.save();c.globalAlpha=1-ramp(age,119,183);
 for(let j=0;j<174;j++){
    const x=front-6*j;
    if(x<mill.gate||!has(v,x,22))continue;
    const size=14+42*Math.exp(-.029*j)+4*sin(j*.55+f*.28);
    const y=187-size;
    R(c,x,y,7,size+9,'#17849bd9');R(c,x,y,7,5,'#a0fff8');
    R(c,x,y+8+(j*7%9),5+j%8,2,'#cdf6ef97');
    if(j%3===0)O(c,x,y+1,11,j<16?9:4,'#cffff99e');
    if(j<19)R(c,x+8*sin(j+age*.49),y-15+17*sin(j*3+age*.17),4,j%7+1,'#f3ffeb')
 }
 c.restore();
 spray(c,t-3896,surge(3896),163,4.1,69,'#b7f7f5');
 spray(c,t-3902,surge(3902),164,4.5,53,'#defff5');
 spray(c,t-4230,9301,186,5,132,'#c6faff')
}
