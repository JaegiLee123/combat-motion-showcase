// Double-end leather training ball for the four otherwise unopposed
// actions. All positions are sampled from the animation clock, so a
// scrub, paused pose or replay has the same elastic response.
import {R,add,mix,ramp,win} from './silver-motion.js?v=20261219_224021_gemini';
import {line,oval,poly} from './silver-art.js?v=20261219_224021_gemini';
const {sin,cos,exp,max,min,abs,PI}=Math;
// Direction of the impulse, distance to first compression from the
// struck cel's joint, and free travel. Distances are in stage units.
const profiles={swipe:[-10,15.35,52],rake:[43,17.9,34],ram:[0,22.8,46],scoop:[-56,17.9,43]};
export function contactBall(g,row){
 const {id,x,f,action:{hit}}=g;
 const [deg,distance,stroke]=profiles[id];
 const at=row[hit],t=f-hit,a=deg*R;
 const pin=id==='ram'?at.arms[0][0]:at.pads[id==='rake'?1:0];
 // With the chin tucked the front of the deltoid is below the joint.
 // Lower the training target so the upper arm meets it before the face.
 const anchor=add(pin,at.x-x+distance*cos(a),distance*sin(a)+(id==='ram'?13.75:0));
 // The cords store the impulse for the three held exposures. The ball
 // releases in the direction of travel, crosses the anchor and settles.
 const u=max(0,t-3),w=.175,k=exp(-.091*u)*(1-ramp(u,37,53));
 const travel=stroke*1.985*k*sin(u*w);
 const transverse=stroke*.143*k*sin(u*w*1.72);
 const dx=travel*cos(a)-transverse*sin(a),dy=travel*sin(a)+transverse*cos(a);
 const press=t<0?0:1-ramp(t,3,7);
 const twist=k*(.3*sin(.225*u)+.09*sin(.54*u));
 const loc=add(anchor,-14*cos(a),-14*sin(a));
 return {x:anchor[0]+dx,y:anchor[1]+dy,anchor,loc,a,dx,dy,u,t,twist,press};
}
// Draw a small cel once at the same texel density as the character.
// Darts follow the curved hide. The seam and gold stitch line break at
// the central leather patch and continue on the other side.
let skin;
function leather(){
 if(skin)return skin;
 skin=document.createElement('canvas');skin.width=44;skin.height=48;
 const c=skin.getContext('2d');c.translate(22,24);c.scale(1.2,1.2);
 for(const q of [-1,1]){
   c.save();c.scale(1,q);
   poly(c,[[-3,12],[-2.5,17],[2.5,17],[3,12]],'#261e28');
   poly(c,[[-1.8,12],[-1.7,16],[1.3,16],[1.3,12]],'#85604a');
   line(c,[[-2,15],[2,15]],'#e0b971',1.15);
   c.restore()
 }
 const edge='#241822';
 oval(c,0,0,15,15,edge);
 oval(c,0,-.32,13.75,13.66,'#632930');
 oval(c,-.6,-2.25,12.82,11.74,'#913935');
 oval(c,-1.28,-4.12,11.13,9.55,'#b74e3b');
 oval(c,-2.46,-6.9,7.55,5.18,'#d66747');
 c.save();c.beginPath();c.arc(0,0,13.72,0,2*PI);c.clip();
 for(let j of [-1,1]){
   c.save();c.scale(j,1);
   const seam=[[4,-14],[9,-6],[9.8,1],[8.4,7],[5,14]];
   poly(c,[...seam,[17,13],[17,-15]],'#432630');
   line(c,seam,'#452029',1.8);
   line(c,[[6,-13],[10.7,-6],[11.45,0]],'#7d4c45',1.2);
   for(let i=-3;i<=3;i++){
     const y=i*3.3;
     line(c,[[8-y*y*.032,y],[7.6-y*y*.032,y+1.2]],i>1?'#8e5340':'#eb9458',.74)
   }
   c.restore()
 }
 poly(c,[[-16,-4],[-8,-3.3],[6,-3.2],[16,-5],[16,5],[6,6.2],[-8,6],[-16,4]],'#201b26');
 line(c,[[-14,-4],[0,-3],[14,-4.4]],'#edb358',1.3);
 line(c,[[-14,4.3],[0,5.8],[14,4.6]],'#a8743d',1.25);
 for(const i of [-1,0,1]){
   const x=i*3.3;
   poly(c,[[x-1.8,-1.4],[x+.3,-1.4],[x+2,3.7],[x-.1,3.7]],'#f8d18b');
 }
 line(c,[[-5.4,-9.8],[-3.3,-10.6],[-2.4,-10.5]],'#f8b077',1.3);
 line(c,[[-3.9,10.6],[-2.3,11.3]],'#ae5d43',.8);
 c.restore();
 return skin;
}
export function bagArt(c,b,diagram){
 const {x,y,anchor:[ox,oy],loc,a,dx,dy,u,t,twist,press}=b;
 const squeeze=1-.089*press,flare=1+.083*press;
 // Project the two actual lugs through the same compression as the ball.
 const project=(l,h)=>{
   const p=twist-a;
   const X=(l*cos(p)-h*sin(p))*squeeze,Y=(l*sin(p)+h*cos(p))*flare;
   return [x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a)];
 };
 c.save();
 oval(c,x,.1,17-.04*abs(dy),2.3,'#271e1939');
 oval(c,ox,.25,6.2,1.1,'#2e2825');
 line(c,[[ox-3,0],[ox-2,-2.1],[ox+2,-2.1],[ox+3,0]],'#443239',1.9);
 line(c,[[ox-2,-2.5],[ox+2,-2.5]],'#dfbc78',.88);
 for(let j of [-1,1]){
   const p=project(0,j*16.6);
   const end=[ox,j<0?-240:-2],mid=[mix(p[0],ox,.33)+.087*dx*sin(u*.89+j),mix(p[1],end[1],.33)];
   for(const [col,w]of [['#30242b',1.85],['#a77754',.72]]){
     c.beginPath();c.moveTo(...p);c.quadraticCurveTo(...mid,...end);c.lineWidth=w;c.strokeStyle=col;c.stroke();
   }
   const l=Math.hypot(mid[0]-p[0],mid[1]-p[1])||1;
   const v=add(p,4*(mid[0]-p[0])/l,4*(mid[1]-p[1])/l);
   line(c,[p,v],'#2c2028',3.8);line(c,[p,v],'#b08750',1.6);
 }
 c.save();c.translate(x,y);c.rotate(a);c.scale(squeeze,flare);c.rotate(twist-a);
 c.imageSmoothingEnabled=false;c.drawImage(leather(),-22/1.2,-20,44/1.2,40);c.restore();
 if(diagram&&t>=0&&t<=3){
   oval(c,...loc,3.4,3.4,'#fcc179');
   line(c,[loc,add(loc,19*cos(a),19*sin(a))],'#e47139',1.2);
 }
 c.restore();
}

// A glance peels chalk along the surface. A shoulder check compresses
// a broader front. The air crescent then breaks into strands that follow
// the outgoing ball, while the first few bright grains stay at contact.
export function padShock(c,b,id){
 const {t,a,loc}=b;if(t<0||t>26)return;
 const ram=id==='ram',u=t/26,burst=1-(1-u)**3;
 const salt={swipe:52,rake:78,ram:121,scoop:299}[id];
 const rand=i=>{const z=23871.57*sin(i*37.943+salt);return z-Math.floor(z)};
 c.save();c.translate(...loc);c.rotate(a);
 if(t<6){
   c.save();c.globalAlpha=1-t/6;c.globalCompositeOperation='screen';
   const halo=c.createRadialGradient(0,0,0,0,0,35);
   halo.addColorStop(0,'#fffcdf');halo.addColorStop(.35,'#ffb84fbc');halo.addColorStop(1,'#f4922400');
   c.fillStyle=halo;c.fillRect(-35,-35,70,70);
   c.restore();
 }
 for(let j=0;j<4;j++){
   const v=max(0,(t-j*.86)/(20+j*2.3));
   if(v>=1||v===0)continue;
   const z=(1-(1-v)**3)*(ram?73:79),ry=(11+z)*(ram?1.08:.82),rx=(3+z)*.44;
   const cur=(j%2?1:-1),x=.44*z+5-j*4;
   c.save();c.globalAlpha=(1-v)**1.55;
   const shell=[];
   for(let i=0;i<=46;i++){
     const p=i<24?i/23:(46-i)/23,angle=cur*(.02+p*(2.03+.14*j));
     const dr=i<24?(ram?4:2.7)*sin(PI*p)*(1-v):0;
     shell.push([x+(rx+dr)*cos(angle), (ry+dr)*sin(angle)]);
   }
   poly(c,shell,j>1?'#f39c42':'#fff8d8');
   c.restore()
 }
 for(let i=0;i<38;i++){
   const r=rand(i),sgn=i%2?-1:1;
   const phi=sgn*(.18+rand(i+62)*(i%3===1?2.19:1.4));
   const d=5+(9+76*burst)*(r+.47),x=cos(phi)*d,y=sin(phi)*d;
   const l=(7+22*rand(117+i))*(1-u)**2;
   const width=(.48+1.36*rand(203+i))*(1-u);
   c.save();c.globalAlpha=(1-u)**1.64;
   c.translate(x,y);c.rotate(phi);
   c.beginPath();c.moveTo(-l,0);
   c.quadraticCurveTo(-l*.16,sgn*width*2.5,width,0);
   c.quadraticCurveTo(-l*.2,-sgn*.35*width,-l,0);
   c.fillStyle=i%6===1?'#442b35':i%3===0?'#f3a540':'#fffbdc';c.fill();c.restore();
 }
 c.restore();
 for(let i=0;i<29;i++){
   const q=(t-i%4*.5)/(11+rand(i+35)*15);if(q<0||q>=1)continue;
   const dir=a+(i%2?-1:1)*(.9+rand(i)*1.18),speed=9+rand(i+162)*48;
   const x=loc[0]+cos(dir)*q*speed+b.dx*.28,y=loc[1]+sin(dir)*q*speed+b.dy*.28+16*q*q;
   if(y>=0)continue;
   const width=.36+rand(i+121)*.57;
   c.save();c.globalAlpha=(1-q)**.68;
   oval(c,x,y,width*(1.7-.7*q),width,i%4?'#fff8d1':'#f6a94d',dir+q);
   c.restore()
 }
}
