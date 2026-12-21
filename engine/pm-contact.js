// Accent paintings for the Prates / Morales game cast. Wedges, dust and the
// camera all live in the same 320 x 160 stage space as the contact drawing.
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const u=sat(x);return u*u*(3-2*u)};
const mix=(a,b,u)=>a+(b-a)*u;
const bone='#fff9dd',blaze='#ff4a21',coal='#160d1e',saffron='#ffb334';
const blade=(c,x,y,len,w,tilt,colour,opacity=1)=>{
 if(opacity<=0||w<=0)return;
 c.globalAlpha=opacity;c.fillStyle=colour;c.beginPath();
 c.moveTo(x,y);
 c.lineTo(x+.22*len,y-w+tilt*.22);
 c.lineTo(x+len,y+tilt);
 c.lineTo(x+.37*len,y+w*.72+tilt*.37);
 c.closePath();c.fill();
};
function arc(c,x,y,rx,ry,start,end,color,width,alpha){
 if(alpha<=0||width<=0)return;
 c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.beginPath();
 c.ellipse(x,y,rx,ry,0,start,end);c.stroke();
}
function point(c,x,y,size,colour,a){
 c.globalAlpha=a;c.fillStyle=colour;
 c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,size,size);
}
function heat(c,x,y,r,colour,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,colour);g.addColorStop(1,colour+'00');
 c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
const direction=k=>k==='knee'?-1.16:-.10;

// A wider anticipation, one sharp cut in, then a damped recoil.
// The renderer still clamps these values against both full-body bounds.
export function contactLens(scene,base){
 const {b,t,reply,dir,pmLeg}=scene.rush;
 if(!pmLeg||reply!=='yield'||t< -13||t>17)return base;
 const knee=b.kind==='knee',superMove=b.power===4;
 const center=(scene.poses[0].hip[0]+scene.poses[1].hip[0])/2;
 const weight=superMove?1:.7;
 const pull=ease((t+13)/8)*(1-ease((t+5)/4));
 const cut=ease((t+2)/2)*(1-ease((t-2)/15));
 const slip=t<0?0:([0,1,.53,-.47,-.33,.18,.13,-.055][t]||0);
 const nudge=(knee?2.3:5.3)*weight*slip;
 const target=knee?center+.8*dir:center+2.8*dir;
 const h=mix(base.h+6*pull,superMove?93:99,cut);
 return {h:Math.round(h),center:mix(base.center,target,.77*cut)+dir*(nudge-pull*1.4),
  y:Math.round(slip*(knee?-4:1.55)*weight+cut*(knee?-1:2))};
}
// The rim never substitutes for the original pose. It is painted only behind it.
export function contactEdge(c,mask,buffer,s,draw,slots){
 const {t,b,reply,pmLeg,dir}=s.rush;
 if(!pmLeg||reply!=='yield'||s.impactFrame||t<0||t>3)return;
 const knee=b.kind==='knee',a=(1-t/4)*(b.power===4?1:.62);
 mask.save();mask.setTransform(2,0,0,2,0,0);mask.clearRect(0,0,320,160);
 mask.imageSmoothingEnabled=false;
 for(const i of slots)draw(i);
 mask.globalCompositeOperation='source-in';mask.fillStyle='#fff0c1';mask.fillRect(0,0,320,160);
 c.save();c.globalAlpha=.96*a;
 c.drawImage(buffer,dir*(knee?.7:1.15),knee?-1.1:0,320,160);
 mask.fillStyle='#ff4b21';mask.fillRect(0,0,320,160);
 c.globalAlpha=.83*a;c.drawImage(buffer,dir*(knee?-.75:-1.2),knee?1:.55,320,160);
 c.restore();mask.restore();
}
// The low kick traces an almost horizontal cut through the mat. The knee uses
// a steep counter-diagonal which continues beyond the victim's shoulders.
export function contactBack(c,s){
 const {b,t,aim,reply,dir,pmLeg}=s.rush;
 if(!pmLeg||reply!=='yield'||s.impactFrame||t< -5||t>10)return;
 const knee=b.kind==='knee',big=b.power===4,[x,y]=s.rush.contact||aim;
 const a=t<0?.34*ease((t+6)/5):(1-t/11)**1.8;
 const m=a*(big?1:.56);
 c.save();
 if(big){
  c.globalAlpha=m*.94;c.fillStyle=coal;c.fillRect(0,0,320,160);
  // Offset bands open out from behind the fighters only. A tiny halftone
  // pattern breaks the flat colour without peppering the faces.
  if(t>=0&&t<=5){
   const d=t*3;
   c.fillStyle='#561727';c.globalAlpha=.92*a;
   c.beginPath();
   c.moveTo(0,y-22-d);c.lineTo(320,y-91-d);c.lineTo(320,y-21+d);c.lineTo(0,y+1+d);c.fill();
   for(let j=-30;j<=30;j++)for(let k=0;k<7;k++){
    const dx=j*3.5,dy=k*3;
    point(c,x+dx-dy*.16,y-48+.15*dx+dy,1.2-.13*k,'#ff542e',.56*a);
   }
  }
 }
 if(t<0){
  for(let i=0;i<22;i++){
   const phi=i*2.4+1.7,sx=Math.cos(phi),sy=Math.sin(phi);
   const r=65+(i*13%34)+(-t)*3;
   blade(c,x+sx*r,y+sy*r,-sx*25,i%5?1:2,-sy*25,saffron,m);
  }
  c.restore();return;
 }
 heat(c,x,y-7,big?90:53,'#fa3c14',.91*m);
 c.translate(x,y);c.scale(dir,1);c.rotate(direction(b.kind));
 const n=knee?68:121;
 // A small number of big shapes is legible when the game is phone-sized.
 for(const sign of [-1,1]){
  const offset=sign*(6+1.9*t);
  blade(c,-n,offset*.3,n*2.1,12,offset,'#b61a18',.94*m);
  blade(c,-n+5,offset*.2,n*1.98,4.6,offset*.3,blaze,.83*m);
  blade(c,-n+14,offset*.42,n*1.77,1.1,offset*.55,saffron,.98*m);
  for(let j=0;j<7;j++){
   const o=sign*(8+1.84*j+.4*t),l=(n+11*j)*.76;
   blade(c,-l+.63*t,o,l*1.84,j%3?.28:1.2,-.29*o,j%3?bone:blaze,m*(.92-.048*j));
  }
 }
 for(let j=0;j<(big?41:19);j++){
  const ang=j*2.4+.17,dx=Math.cos(ang),dy=Math.sin(ang);
  const gap=21+(j*13%39)+t*3.2,span=110+22*Math.sin(j);
  blade(c,dx*gap,dy*gap,dx*span,j%5?.68:3,dy*span,j%3?blaze:bone,.74*m);
 }
 c.restore();
}
function block(c,t){
 if(t<0||t>=5)return;
 const z=1-t/5;
 arc(c,-3,0,7+t*2,11+t*1.55,-1.21,1.22,'#7752d5',2.3*z,z);
 arc(c,-2,0,6+t*2,11+t*1.55,-1.32,1.24,'#bcfbff',.98*z,z);
 for(let i=-3;i<=3;i++){
  const h=i*3,j=Math.abs(i);
  blade(c,4-j+t*1.3,h*(.5+.13*t),i%2?9:6,1.4*z,h,i%2?'#95cfff':'#ffffff',z);
 }
}
function scatter(c,t,hard,knee){
 if(t<0||t>=13)return;
 const z=(1-t/13)**1.2;
 for(let i=0;i<(hard?27:13);i++){
  const seed=i*83%111,v=(seed%11)*.09;
  const a=(seed-55.5)*.0205;
  const dx=Math.cos(a),dy=Math.sin(a);
  const age=Math.max(0,t+1-i%4*.32);
  const r=6+(age**.79)*(1+5.6*v);
  const gravity=.12*t*t;
  const x=dx*r+(knee?-gravity*.83:0),y=dy*r+gravity*(knee?.42:1);
  if(!knee&&y>12)continue;
  const colour=i%3===0?saffron:i%3===1?'#ffe3b7':bone;
  if(i%3===0||age<4){
   const l=2+v*8;
   blade(c,x,y,dx*l,.3+(i%3)*.48,dy*l,colour,.96*z);
  }else point(c,x,y,i%4===0?1.65:.94,colour,z);
 }
}
function shear(c,t,hard,knee){
 const a=(1-t/9)**1.5,f=(hard?1:.73)*a;
 if(!(t>=0&&t<9))return;
 const r=5+18*(1-Math.exp(-t*.39));
 const short=knee?1:.72;
 // Never paint the old opaque star over the striking joint. The notch
 // stays open for the first four drawings so the contact remains visible.
 for(const d of [-1,1]){
  const ang=d*(.24+t*.024);
  c.save();c.rotate(ang);
  const l=hard?25:17;
  blade(c,r,d*2.4,l*1.03,3.48*a,d*7*short,coal,.94*f);
  blade(c,r,d*2.4,l,2.5*a,d*7*short,blaze,.98*f);
  blade(c,r+1,d*2.3,l*.79,1.11*a,d*5*short,bone,.98*a);
  blade(c,r-4,d*3,4,.74*a,d*12*short,bone,a*.98);
  c.restore();
 }
 arc(c,-4,0,r+5,short*(9+1.7*t),-1.26,-.19,saffron,1.55*a,.96*a);
 arc(c,-4,0,r+5,short*(9+1.7*t),.19,1.22,bone,1.18*a,.92*a);
 if(t<=2){
  blade(c,-18,3,15,1.32,-2.3,bone,a);
  blade(c,-12,-5,10,.64,3,blaze,a);
 }
}
export function contactFront(c,s){
 const {b,t,aim,reply,dir}=s.rush;
 if(t<0||t>=14||reply==='evade')return;
 const knee=b.kind==='knee',big=b.power===4;
 const [x,y]=s.rush.contact||aim;
 c.save();c.translate(x,y);c.scale(dir,1);c.rotate(direction(b.kind));
 if(reply==='guard')block(c,t);
 else{
  // Keep the far eye and the hand over the crown clear of foreground shards.
  if(knee){
   c.rotate(-direction(b.kind));c.beginPath();
   c.moveTo(-100,-6);c.lineTo(13,-6);c.lineTo(33,-60);
   c.lineTo(100,-60);c.lineTo(100,60);c.lineTo(-100,60);c.closePath();c.clip();
   c.rotate(direction(b.kind));
  }
  shear(c,t,big,knee);scatter(c,t,big,knee);
 }
 c.restore();
 if(reply!=='yield')return;
 if(!knee){
  // The crease follows through into a trailing line of varnish dust.
  const k=1-t/14;
  c.save();c.translate(x,140.5);c.scale(dir,1);
  for(let j=0;j<13;j++){
   const age=Math.max(0,t-j%3),a=.3+(j*7%13)/9;
   const X=(j%3===0?-1:1)*(3+4*a*age),Y=.173*age*age-1.83*a*age;
   if(Y>0)continue;
   blade(c,X,Y,2+8*a*k,.51+1.5*k,1,j%3?'#f6e7d4':saffron,.69*k);
  }
  c.restore();
 }else if(t>=1&&t<=10){
  const h=s.poses[1].head;
  c.save();c.translate(h[0],h[1]-9);c.scale(dir,1);
  for(let j=0;j<(big?14:7);j++){
   const a=.55+((j*47)%31)/23,dx=10+(t+1)*a*2.25,dy=(j%5)-5-(1.17+.67*(j%4))*t+.156*t*t;
   blade(c,dx,dy,1.7*a,j%3?.44:.89,-1.9,'#f4fbff',1-t/12);
  }
  c.restore();
 }
}
