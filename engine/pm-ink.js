// Impact-specific strokes share the scene's stage transform.
// Build a tapered brush from the last positions of a single glove, knee or
// foot. Do not span a change of striking limb, a camera cut, or a reversal.
function swath(c,pts,width,bias,colour,alpha){
 const edge=[],n=pts.length;
 for(let j=0;j<n;j++){
  const a=pts[Math.max(0,j-1)],b=pts[Math.min(j+1,n-1)],k=pts[j];
  const d=Math.max(.01,Math.hypot(a[0]-b[0],a[1]-b[1]));
  const x=(a[1]-b[1])/d,y=(b[0]-a[0])/d;
  const u=j/(n-1),v=Math.sin(Math.PI*u)**.66*(.46+.68*u);
  edge.push([k[0]+x*bias*v,k[1]+y*bias*v,x*width*v,y*width*v]);
 }
 c.globalAlpha=alpha;c.fillStyle=colour;c.beginPath();
 c.moveTo(pts[0][0],pts[0][1]);
 for(let i=1;i<n;i++){
  const [x,y,dx,dy]=edge[i],p=edge[Math.min(n-1,i+1)];
  c.quadraticCurveTo(x+dx,y+dy,(x+dx+p[0]+p[2])/2,(y+dy+p[1]+p[3])/2);
 }
 for(let i=n-1;i>=0;i--){
  const [x,y,dx,dy]=edge[i],p=edge[Math.max(0,i-1)];
  c.quadraticCurveTo(x-dx,y-dy,(x-dx+p[0]-p[2])/2,(y-dy+p[1]-p[3])/2);
 }
 c.closePath();c.fill();
}
function ribbon(c,s,at,front=false){
 const {b,tip,actor,t,accent,reply}=s.rush;
 const swing=b.extra==='wind',high=b.extra==='high',knee=b.kind==='knee';
 const counter=b.extra==='burst';
 if(!swing&&!high&&!counter&&!knee&&b.kind!=='calf'&&b.extra!=='round')return;
 if(t>0||t<(swing?-9:-6)||s.impactFrame)return;
 const pts=[tip],n=swing?9:high?7:5;
 let run=0,v=null;
 for(let i=1;i<=n&&s.f>=i;i++){
  const q=at(s.f-i).rush;
  if(q?.b.frame!==b.frame||q.actor!==actor||q.b.hand!==b.hand)break;
  const p=q.tip,cur=pts[0],d=[cur[0]-p[0],cur[1]-p[1]],l=Math.hypot(...d);
  if(l<.68||v&&d[0]*v[0]+d[1]*v[1]<=0)break;
  pts.unshift(p);run+=l;v=d;
 }
 if(pts.length<3||run<5)return;
 const vfx=actor?['#6511db','#b589ff','#96fbff']:['#e7321c','#ff8a3f','#ffe07c'];
 const a=Math.min(1,(run-4)/(swing?32:17))*(reply==='evade'?.75:1);
 const w=swing?11:high?10:knee?6:7;
 c.save();
 if(front){
  // A broken edge of the actual path in front of the calf. Keep the core
  // of the leg clear. This is not the unrelated radial background burst.
  const col=c.createLinearGradient(...pts[0],...tip);
  col.addColorStop(0,'#ff472000');col.addColorStop(.34,'#ff7422');
  col.addColorStop(.76,'#fff4af');col.addColorStop(1,'#ffcb5800');
  const rim=knee?4.9:4.15;
  swath(c,pts,knee?1.26:1.43,rim,col,.96*a);
  swath(c,pts,.53,-rim*.95,col,.78*a);
  c.restore();
  return;
 }
 swath(c,pts,w*.98,0,vfx[0],.59*a);
 swath(c,pts,w*.52,-w*.28,vfx[1],.87*a);
 swath(c,pts,w*.19,-w*.6,'#fff9ee',a);
 swath(c,pts,.57,w*1.12,vfx[2],a);
 if(pts.length>4){
  swath(c,pts.slice(1),.56,-w*1.35,vfx[2],a);
  swath(c,pts.slice(0,-1),1.35,w*.4,accent,.88*a);
 }
 c.restore();
}
function floorPulse(c,x,t,colour,rad){
 if(t<0||t>=14)return;
 c.save();c.translate(x,141);
 const a=1-t/14,r=4+rad*Math.sin((1-a)*1.46);
 for(const v of [0,1]){
  c.globalAlpha=a*a*(v?.86:.64);
  c.lineWidth=(v?1.02:2.9)*a;c.strokeStyle=v?'#fffbed':colour;
  c.beginPath();c.ellipse(0,0,r+v*2,r*(.106+.057*v),0,0,2*Math.PI);c.stroke();
 }
 for(let i=0;i<12;i++){
  const d=i%2?1:-1,f=(i*17%13)/13,dx=d*(4+(t+1)*(.45+f*3.35)),dy=-(1.35+f*1.51)*t+.22*t*t;
  if(dy>1)continue;
  stroke(c,[[dx,dy],[dx+d*(2+i%4),dy-1.6]],i%3?'#fffcf6':colour,1.3*a,.92*a);
 }
 c.restore();
}
function armour(c,s){
 const common=s.night>=11;
 const f=s.src-(common?32:0),m=s.poses[1];
 if(f<40||f>201)return;
 const pins=common?[48,74,100]:[52,79,106];
 const [x,y]=m.hip;
 c.save();
 const energy=pins.filter(t=>f>=t).length;
 const dissolve=Math.min(1,(188-f)/12,(f-39)/8);
 if(f<188){
  const a=dissolve*(.48+.13*energy);
  for(let j=0;j<3;j++){
   const v=139-j*4.1,rx=30+j*2.2,dy=4+j*.6;
   const bright=j<energy;
   c.strokeStyle=bright?['#b184ff','#bc9dff','#65faff'][j]:'#837898';
   c.lineWidth=bright?1.25:.46;c.globalAlpha=a*(bright?.94:.57);
   c.beginPath();c.ellipse(x,v,rx,dy,-.04,Math.PI-f*.052+j,Math.PI*2.66-f*.052+j);c.stroke();
  }
  if(energy)glow(c,x,y-17,49,'#804afe',.26*a);
  const hit=pins.find(t=>f>=t&&f-t<11);
  if(hit&&s.rush.reply==='guard'){
   const k=(f-hit)/11,r=25+14*k;
   const sx=x-7,sy=y-21;
   const path=[[sx,sy-r],[sx-r*.91,sy-r*.6],[sx-r*.92,sy+r*.3],[sx-r*.60,sy+r*.71],[sx,sy+r]];
   stroke(c,path,'#934fff',4*(1-k),.83*(1-k));
   stroke(c,path,'#bdfbff',1.25*(1-k),1-k);
  }
 }else if(s.night!==12){
  const t=f-188,a=Math.sin(Math.PI*t/14),back=common?234:210;
  floorPulse(c,back,t,'#a259ff',55);
  for(let j=0;j<18;j++){
   const z=45+(j*41%92),start=249+(j*19)%52;
   const end=x+5+((f*5+j*7)%26);
   stroke(c,[[start,z],[end,z+(96-z)*.25]],j%3?'#b98aff':'#cafaff',j%4?.54:1.76,.85*a);
  }
 }
 c.restore();
}
export function nightWind(c,s,at,front=false){
 if(s.impactFrame||!s.rush||s.rush.ground)return;
 const {b,reply,aim,t,accent}=s.rush;
 if(front){ribbon(c,s,at,true);return}
 if(s.night===7||s.night>=11)armour(c,s);
 ribbon(c,s,at);
 if(reply!=='yield'||t<0||t>15)return;
 if(b.kind==='calf')floorPulse(c,aim[0],t,accent,b.power===4?61:36);
 if(b.kind==='knee'||b.extra==='high')floorPulse(c,s.poses[0].soles[1](4,2.3)[0],t,accent,33);
 if(b.kind==='knee'&&b.power===4&&t<9){
  c.save();
  const [x,y]=aim;
  for(let i=0;i<15;i++){
   const a=(i*3.3-22),h=4+(i*19%23)+t*2.6;
   const p=[x+a,y-h];
   stroke(c,[p,[x+a*.96,y-h+19]],i%3?'#fc5721':'#ffedaa',i%2?.79:1.45,.87*(1-t/10));
  }
  c.restore();
 }
}
// Everything is locked to the original 320 x 160 world. A scrub draws the same particles.
const zone=['#ff623e','#a971ff'];
function stroke(c,points,colour,width,alpha=1){
 c.globalAlpha=alpha;c.strokeStyle=colour;c.lineWidth=width;
 c.beginPath();for(const [x,y]of points)c.lineTo(x,y);c.stroke();
}
function glow(c,x,y,r,colour,strength){
 const l=c.createRadialGradient(x,y,0,x,y,r);
 l.addColorStop(0,colour);l.addColorStop(1,colour+'00');
 c.globalAlpha=strength;c.fillStyle=l;c.fillRect(x-r,y-r,2*r,2*r);
}
function gleam(c,x,y,r,a){
 c.fillStyle='#e7faff';c.globalAlpha=a;
 c.fillRect(x-r,y,2*r,.52);c.fillRect(x,y-r*.6,.55,r*1.2);
 c.fillRect(x-.5,y-.5,1.5,1.5);
}
export function nightArena(c,s,fx){
 if(!fx||s.impactFrame)return;
 const f=s.src||0,q=s.rush;
 c.save();
 c.fillStyle='#18152c';c.globalAlpha=.16;c.fillRect(0,0,320,160);
 // Painted mat in perspective. Leave a pale value behind the foot silhouettes.
 const mat=[[0,126],[74,112],[246,112],[320,126],[320,146],[209,172],[111,172],[0,146]];
 for(const [offset,width,alpha] of [[0,1.3,.34],[3,.45,.27]]){
  stroke(c,mat.map(([x,y])=>[x,(y-134)*(1+offset/30)+134]),'#34273d',width,alpha);
 }
 stroke(c,[[137,127],[157,124],[177,126],[183,131],[166,135],[144,134],[137,131],[137,127]],'#47324d',.75,.23);
 for(const x of [151,161])stroke(c,[[x,132],[x+8,127]],'#312c49',3.4,.25);
 c.globalCompositeOperation='lighter';
 for(let i=0;i<2;i++){
  const x=i?320:0,d=i?-1:1;
  glow(c,x+d*27,51,109,zone[i],.185);
  glow(c,x,123,70,zone[i],.12);
  for(let j=0;j<10;j++){
   const x0=x+d*(2+15.7*j),y=53.5+(j<3?2.1:j<7?1.1:0);
   stroke(c,[[x0,y],[x0+12*d,y]],zone[i],.85,.38);
  }
  // A camera catches the action from the seats, never a strobe on the fighters.
  for(let j=0;j<8;j++){
   const cx=x+d*(6+(j*61+i*13)%149),cy=27+((j*13+i*5)%24);
   const life=(f+53*j+39*i)%179;
   if(life>9)continue;
   const a=Math.sin(life/9*Math.PI)**2;
   glow(c,cx,cy,6,'#83baff',.36*a);gleam(c,cx,cy,3,a*.94);
  }
 }
 // A short lighting change precedes the two final blows.
 if(s.night>=4&&q.reply==='yield'&&q.b.power===4&&q.t<0&&q.t>=-12){
  const u=1+q.t/12;
  c.globalCompositeOperation='source-over';c.fillStyle='#0a0517';c.globalAlpha=.48*u*u;c.fillRect(0,0,320,160);
  c.globalCompositeOperation='lighter';glow(c,q.tip[0],q.tip[1],41,q.accent,.27*u);
 }
 c.restore();
}
export function nightImpact(c,s){
 const {t,b,dir,aim,reply,accent}=s.rush;
 if(reply!=='yield'||t<1||t>15||b.power<3)return;
 const mat=b.kind==='slam',low=b.kind==='calf',rise=b.kind==='upper',heavy=b.power===4;
 const [x,y]=aim,life=heavy?15:10;
 if(t>=life)return;
 c.save();c.globalCompositeOperation='lighter';
 // The spray starts on the far edge of the contact and falls independently of camera shake.
 for(let j=0;j<(heavy?22:8);j++){
  const id=(j*117+b.frame*59)%137,k=1+id%5;
  const dx=(mat?(j%2?1:-1):dir)*(1.1+id%23*.13)*(rise?.62:1);
  const dy=-(rise?2.1:0)-(id%17)*.23+(low||mat?-.42:.38);
  const a=t+(j%3)*.6;
  const pos=u=>[Math.round(x+dx*(u+2)),Math.min(142,Math.round(y+dy*u+.117*u*u))];
  const [X,Y]=pos(a);
  if(Y>=142||X<=0||X>=320)continue;
  const opacity=(1-t/life)**.7;
  if(k<3&&t<6)stroke(c,[pos(a-1.4),[X,Y]],accent,.56,.74*opacity);
  c.fillStyle=k===1?accent:'#e3f6ff';c.globalAlpha=opacity*(k===1?.8:.67);
  c.fillRect(X,Y,k===2?1.25:.8,k===1?1.35:.8);
 }
 c.restore();
}
