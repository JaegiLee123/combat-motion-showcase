// Foreground return on the right-hand cage. The vertical padding meets the
// ball of the foot. Tension travels up and down the mesh on release.
export function rushPost(c,f){
 const t=f-208,ring=t>=0&&t<14?Math.sin(t*.88)*Math.exp(-.21*t)*2:0;
 c.save();
 c.fillStyle='#090b11';c.fillRect(304,48,16,95);
 for(let i=0;i<93;i++){
  const x=304+Math.round(ring*Math.sin(i*Math.PI/93));
  for(const [d,w,col] of [[0,1,'#0b0d12'],[1,1,'#4e4d54'],[2,2,'#302d36'],[4,4,'#191822'],[8,2,'#0d0e16'],[10,1,'#444451']]){
   c.fillStyle=col;c.fillRect(x+d,49+i,w,1);
  }
  c.fillStyle='#33313b';c.fillRect(x+12+Math.abs((i%8)-4),49+i,1,1);
 }
 for(const y of [50,130,135]){
  c.fillStyle='#0d0e16';c.fillRect(304,y,12,3);
  c.fillStyle='#45414d';c.fillRect(305,y,9,1);
 }
 c.restore();
}
// Ink on the actual trajectory, in stage units. No temporal framebuffer:
// random access and reverse scrubbing see identical trails and compression.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

const palette=['#5be2ff','#ff924a'];
const wash=['#0852b5','#bc3411'];
const tau=Math.PI*2;
function brush(c,a,z,width,lift,colour,alpha){
 const dx=z[0]-a[0],dy=z[1]-a[1],len=Math.hypot(dx,dy);
 if(len<2||alpha<=0)return;
 c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx));c.globalAlpha=clamp(alpha);
 const grad=c.createLinearGradient(0,0,len,0);
 grad.addColorStop(0,colour+'00');grad.addColorStop(.56,colour+'bc');grad.addColorStop(1,colour);
 c.fillStyle=grad;c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(len*.41,lift-width*.26,len*.8,lift-width,len,0);
 c.bezierCurveTo(len*.88,lift+width*.46,len*.56,lift+width*.19,0,0);
 c.fill();c.restore();
}
function arc(c,x,y,r,s,a,b,colour,w,opacity){
 c.save();c.translate(x,y);c.scale(s,1);c.globalAlpha=opacity;c.fillStyle=colour;
 c.beginPath();c.arc(0,0,r,a,b);
 for(let i=16;i>=0;i--){
  const phi=a+(b-a)*i/16,l=r-w*Math.sin(Math.PI*i/16);
  c.lineTo(l*Math.cos(phi),l*Math.sin(phi));
 }
 c.closePath();c.fill();c.restore();
}
function flare(c,x,y,r,colour,opacity){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fffef7');g.addColorStop(.18,colour+'da');g.addColorStop(1,colour+'00');
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=opacity;c.fillStyle=g;
 c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
const delta=(p,x,y)=>[p[0]+x,p[1]+y];
function end(p,b){
 if(b.kind==='knee')return p.knees[0];
 if(b.kind==='calf'||b.kind==='front'||b.kind==='leapKick')return p.soles[0](4,2.3);
 if(b.kind==='elbow')return p.elbows[b.hand??0];
 return p.fists[b.hand];
}
// The away colour, accent and the carry of a clipped sleeve follow the
// fighter across lane changes. Light traces sample the real points in time.
const cornerLight=['#ff6541','#87eaff'],cornerShade=['#af1831','#196994'];
function aisle(c,scene){
 const {t,reply,weight,aim,dir,accent,ground}=scene.rush;
 if(reply!=='yield'||t<0||t>16||weight<.74)return;
 const [x,y]=aim;
 const energy=weight*weight;
 const after=(1-t/17)**2;
 // Bleachers catch the light a beat after the collision.
 for(let j=0;j<6;j++){
   const age=t-((scene.rush.b.frame+7*j)%6)-2;
   if(age<0||age>4)continue;
   const a=(scene.rush.b.frame*13+j*73)%302+9,b=34+(scene.rush.b.frame+7*j)%20;
   const value=energy*(1-age/5)**3;
   flare(c,a,b,9,accent,value*.94);
   brush(c,[a-15,b],[a+10,b],1.22,0,'#effbff',value);
 }
 if(!ground||!t)return;
 for(const d of [-1,1]){
   // Vapour follows the plane of the mat, evaporating beyond the pressure ring.
   for(let j=0;j<5;j++){
     const u=1-Math.exp(-(.09+.018*j)*t);
     const z=x+d*(10+(38+8*j)*u);
     const h=139-Math.sin(u*Math.PI)*(3+(j*3)%8);
     brush(c,[z-d*(18+5*j),141],[z,h],8-3*u,2-j,'#d7e5f0',.69*after);
   }
 }
}
function spray(c,q){
 const {t,reply,weight,dir,aim,accent,b,ground}=q;
 if(!t||reply!=='yield'||ground||t>14||weight<.7)return;
 const factor=(1-t/15)*weight;
 const angle=b.kind==='upper'?-.63:b.kind==='pound'?.87:b.kind==='calf'?.17:-.17;
 // Ejected glints. All positions are closed form so a backwards seek cannot
 // carry any of the previous strike's particles into the next one.
 for(let j=0;j<16;j++){
   const seed=(73*j+b.frame*7)%97/97,a=angle+(seed-.5)*1.97;
   const v=(1.8+(j*19%13)*.44)*weight;
   const k=5+v*t/(1+.064*t),z=dir*Math.cos(a),w=Math.sin(a);
   const x=aim[0]+k*z,y=aim[1]+k*w+.059*t*t;
   if(y>141)continue;
   const life=factor*(.4+.6*seed),span=2+v*factor;
   brush(c,[x-span*z,y-span*(w+.06*t)],[x,y],j%4?.42:.95,0,j%3?'#fffcea':accent,life);
   if(j%4===1&&t<8)flare(c,x,y,1.4,accent,life*.56);
 }
}
export function rushBack(c,scene,sample){
 if(scene.rush.drive){
   driveBack(c,scene,sample);
   if(scene.rush.drive.t>=0)return;
 }
 const {t,actor,b,weight,reply,accent}=scene.rush;
 const {f,poses}=scene;
 if(scene.impactFrame){
  c.fillStyle='#fffced';c.fillRect(0,0,320,160);
  return;
 }
 if(reply==='yield'&&t>=-3&&t<=5){
  c.save();c.fillStyle='#060d20';c.globalAlpha=weight*(t<0?.09*(t+4):.32*(1-t/6));c.fillRect(0,0,320,160);c.restore();
 }
 if(scene.second)aisle(c,scene);
 if(f<2)return;
 const old=sample(f-2);
 for(const [i,p] of poses.entries()){
  const u=old.poses[i],speed=p.hip[0]-u.hip[0],amt=clamp((Math.abs(speed)-5)/10);
  if(!amt)continue;
  const v=sample(Math.max(0,f-5)).poses[i];
  const dir=Math.sign(speed);
  if((u.hip[0]-v.hip[0])*dir<0)continue;
  const colour=scene.second?cornerLight[i]:scene.night?(i?'#cba4ff':'#ff784b'):palette[i];
  for(const [n,tag] of ['head','hip'].entries()){
   const from=delta(v[tag],-dir*10,n?6:2);
   const to=delta(p[tag],dir*2,0);
   brush(c,from,to,17,5,scene.second?cornerShade[i]:scene.night?(i?'#792de5':'#d32921'):wash[i],amt*.51);
   brush(c,from,to,8,3,colour,amt*.6);
   for(let j=-2;j<=2;j++){
    const a=delta(from,-dir*(12+7*j),j*4+n);
    const z=delta(to,-dir*3,j*4.5);
    brush(c,a,z,j===-2?1.4:.82,3-j, j%2?'#fff6cf':colour,amt*.95);
   }
  }
  if(Math.max(...p.feet.map(v=>v[1]))>129){
   const heel=p.hip[0]-dir*14;
   for(let j=0;j<8;j++){
    const q=((j*7+f)%11)/11;
    const x=heel-dir*(q*39+j*.8);
    brush(c,[x-dir*(6+j),140-q*5],[x+dir*9,142-q*6],1.7+q*3,1-q*5,'#ccdeeb',.54*amt*(1-q*.85));
   }
  }
 }
 if(scene.rush.ground&&t>=-6&&t<0){
  const j=scene.second?1-actor:1,v=poses[j],prev=old.poses[j];
  for(const key of ['hip','head']){
   const a=prev[key],z=v[key];
   brush(c,delta(a,-5,-14),z,14,7,accent,.48);
   brush(c,delta(a,4,-8),delta(z,8,0),2,-3,'#fff9df',.85);
  }
 }else if(t>=-2&&t<=1&&reply!=='evade'){
  const from=end(old.poses[actor],b),to=end(poses[actor],b);
  const lift=b.kind==='upper'?6:b.kind==='hook'?-5:1;
  brush(c,from,to,11,lift,scene.second?cornerShade[actor]:scene.night?(actor?'#7826ea':'#ec2814'):wash[actor],.75);
  brush(c,from,to,6,lift,accent,.76);
  brush(c,delta(from,0,-5),delta(to,0,-3),1,lift,'#fff7e5',.93);
 }
}
// A short overshoot on the firing side only. Keep the hand and wrist on
// the same vector. The impact point and all subsequent poses stay canonical.
export function rushDrawing(drawings,q){
 const {t,b,actor,dir,reply,weight}=q;
 if(q.ground||reply==='evade'||t< -1||t>1)return drawings;
 const amt=[.45,1,.31][t+1]*weight*(reply==='guard'?.52:1);
 const pose=drawings[actor],p={...pose},j=b.hand;
 if(q.pmLeg){
  // Rotate the two rigid links together for one exposure. The toe lands
  // on a shallow arc while the knee is driven up, never through a face.
  const a=(b.kind==='knee'?-.095:.044)*dir*amt;
  const [x,y]=p.roots[j],u=Math.cos(a),v=Math.sin(a);
  const swing=([X,Y])=>[x+(X-x)*u-(Y-y)*v,y+(X-x)*v+(Y-y)*u];
  const sole=p.soles[j];
  for(const key of ['soles','knees','ankles','feet'])p[key]=[...p[key]];
  p.soles[j]=(X,Y)=>swing(sole(X,Y));
  for(const key of ['feet','knees','ankles'])p[key][j]=swing(p[key][j]);
  return drawings.map((v,i)=>i===actor?p:v);
 }
 const dx=dir*(b.kind==='elbow'?2.4:b.kind==='pound'?2.6:4.3)*amt,dy=(b.kind==='upper'?-4:b.kind==='pound'?2.9:0)*amt;
 if(q.kick){
  const sole=p.soles[j];
  for(const key of ['soles','knees','ankles','feet'])p[key]=[...p[key]];
  p.soles[j]=(x,y)=>delta(sole(x,y),dx,0);
  p.ankles[j]=delta(p.ankles[j],dx,0);p.feet[j]=delta(p.feet[j],dx,0);
  p.knees[j]=delta(p.knees[j],dx*(b.kind==='knee'?1:.48),0);
 }else{
  for(const key of ['elbows','hands','fists']){
   const k=key==='elbows'&&b.kind!=='elbow'?.55:1;
   p[key]=[...p[key]];p[key][j]=delta(p[key][j],dx*k,dy*k);
  }
  p.impactGlove={hand:j,length:1+.21*amt,width:1+.14*amt};
 }
 return drawings.map((v,i)=>i===actor?p:v);
}
// Resample a local patch of the complete stage, including the struck area
// and the fence behind it. Horizontal strips avoid synchronous GPU readback.
export function rushWarp(c,buffer,scene){
 const {t,dir,weight,reply,aim}=scene.rush.drive||scene.rush;
 if(t<0||t>4||reply!=='yield')return;
 const [x,y]=scene.rush.contact||aim,r=32,w=2*r;
 const strength=weight*[1,.84,.37,-.23,-.09][t];
 const start=Math.round(x-r),top=Math.round(y-r);
 buffer.save();buffer.setTransform(1,0,0,1,0,0);
 buffer.clearRect(0,0,2*w,2*w);buffer.drawImage(c.canvas,start*2,top*2,w*2,w*2,0,0,w*2,w*2);
 buffer.restore();
 c.save();c.imageSmoothingEnabled=false;
 for(let row=1;row<2*w-1;row++){
  const v=row/w-1,cap=1-v*v,half=r*Math.sqrt(cap);
  if(half<2)continue;
  const pm=scene.rush.pmLeg,knee=pm&&scene.rush.b.kind==='knee';
  // The impact wave compresses the landing silhouette above the canvas.
  // Preserve the actual seam between the mat and weight-bearing joints.
  const mat=scene.second&&(scene.rush.ground||scene.rush.onCanvas);
  const mask=mat?clamp((139-top-row*.5)/13):1;
  const pressure=strength*cap*cap*mask;
  const dx=scene.rush.ground?0:dir*pressure*(knee?.86:pm?2.6:scene.rush.onCanvas?2.3:6);
  const dy=pressure*(scene.rush.ground?-8:scene.rush.onCanvas?-4.8:knee?3.3:pm?1.65*v:3.5*v);
  // Split on the shock front. Compress downstream, stretch upstream.
  for(const sign of [-1,1]){
   const source=r+(sign<0?-half:0),dest=source+(sign<0?0:dx);
   c.drawImage(buffer.canvas,source*2,row+dy*2,half*2,1,start+dest,top+row*.5,half-sign*dx,.5);
  }
 }
 c.restore();
}
function burst(c,x,y,t,dir,colour,power,ink=false){
 const age=clamp(t/11),life=(1-age)**2;
 c.save();c.translate(x,y);c.scale(dir,1);
 if(!ink)flare(c,0,0,21*power,colour,life*.76);
 const r=9+Math.sqrt(age)*44*power,shade=ink?'#11121a':'#fff9dc';
 arc(c,0,0,r,.61,-1.78,1.45,shade,3.3*power,.92*life);
 arc(c,0,0,r+3,.6,-2.3,.46,colour,1.4,life);
 arc(c,0,0,r*.82,.52,1.98,4.8,colour,1.7,.84*life);
 for(let i=0;i<23;i++){
  const a=i*2.39996+.33,dx=Math.cos(a),dy=Math.sin(a);
  const speed=(.65+(i*13%19)/18)*power;
  const q=(t+1)**.67*speed,fall=.108*t*t;
  const px=(dx*10+6)*q,py=dy*9*q+fall;
  const start=(i%4===0?.12:.48)+age*.45;
  brush(c,[px*start,py*start],[px,py],i%4===0?2:1.12,dy*.94,i%3?shade:colour,life);
  if(i%3!==1){
   c.fillStyle=i%3?colour:shade;c.globalAlpha=life*.86;
   c.fillRect(Math.round(px),Math.round(py),i%4===0?1.75:1,.96);
  }
 }
 c.restore();
}
// Radial travel along the floor, with two different surface responses.
function floorWake(c,q){
 const t=q.t,hard=q.street;
 if(t<0||t>19)return;
 const life=(1-t/20)**2,x=q.aim[0],y=139;
 c.save();c.translate(x,y);
 const r=7+(hard?114:91)*(1-Math.exp(-.19*t));
 c.save();c.scale(1,.113);
 for(const offset of [0,9]){
  arc(c,0,0,r+offset,1,.1,3.09,'#fffff5',4,life*.8);
  arc(c,0,0,r+offset,1,3.3,6.14,hard?'#ffad53':'#8ddfff',3,life*.7);
 }
 c.restore();
 for(const d of [-1,1])for(let i=0;i<18;i++){
  const s=((i*7+3)%19)/19;
  const h=(1.4+s*3.9)*t-.265*t*t;
  const dx=d*(9+(1+s)*r*.52+Math.sin(i*9)*t*.9);
  const dy=-Math.max(0,h)*(hard?.92:.53);
  const color=hard?(i%2?'#ffd08e':'#eed7c0'):'#e3faff';
  if(h>0)brush(c,[dx-d*(6+14*s),dy+1.7],[dx,dy],i%3?2:6,4,color,life*.75);
  if(hard&&h>0){c.fillStyle=i%2?'#322b29':'#e4a875';c.globalAlpha=life;c.fillRect(dx,dy,1.6+i%3,1.5);}
 }
 c.restore();
}
export function rushFront(c,scene){
 if(scene.rush.drive)return driveFront(c,scene);
 if(scene.rush.ground&&(!scene.second||scene.rush.reply==='yield'))floorWake(c,scene.rush);
 if(scene.second)spray(c,scene.rush);
 if(scene.rush.onCanvas&&scene.rush.reply==='yield'){
  const {t,aim,dir}=scene.rush;
  if(t>=1&&t<=10){
   // A short second impulse travels away from the loaded shoulder.
   const k=1-Math.exp(-.28*t);
   for(let j=0;j<4;j++){
    const x=aim[0]+dir*(9+(19+4*j)*k);
    brush(c,[x-dir*(5+j*2),141],[x,140-(j+1)*Math.sin(k*Math.PI)],3-j*.5,1,'#e3eff4',.62*(1-k));
   }
  }
 }
 const {t,aim,reply,weight,dir,accent,b}=scene.rush;
 const {f}=scene;
 if(!scene.report&&scene.cheetah==null&&f>=208&&f<218)burst(c,304,103,f-208,-1,'#98f4ff',1.06);
 if(t<0||t>=11||reply==='evade')return;
 if(reply==='guard'&&t>=5)return;
 const [x,y]=aim,ink=!!scene.impactFrame;
 if(ink){
  for(let i=0;i<48;i++){
   const a=i*tau/48+.03*Math.cos(i*27),v=Math.cos(a),u=Math.sin(a);
   const radius=38+(i*29%59);
   brush(c,[x+v*202,y+u*202],[x+v*radius,y+u*radius],i%4?1.3:6,i%5-2,i%5?'#12131b':accent,.89);
  }
 }
 c.save();c.translate(x,y);
 if(b.kind==='upper')c.rotate(-dir*.85);
 if(b.kind==='pound')c.rotate(dir*.83);
 if(scene.rush.ground)c.rotate(-dir*Math.PI*.5);
 burst(c,0,0,t,dir,reply==='guard'?'#f7dc91':accent,reply==='guard'?.57:weight,ink);
 c.restore();
}
export function rushCamera(f,fx){
 // Hold both subjects in the frame, lead the chase by a few drawings.
 const keys=[[0,154,120],[15,155,109],[39,160,111],[49,184,125],[60,160,111],
 [78,132,109],[96,136,116],[120,126,106],[145,134,112],[180,174,109],
 [199,206,116],[207,239,127],[220,235,126],[234,152,129],[252,120,108],
 [277,94,108],[308,102,113],[324,98,121],[341,111,109],[359,141,130],
 [386,105,111],[419,104,108],[433,80,112],[445,91,104],[467,130,107],[481,113,128],[503,154,120]];
 if(!fx)return {center:160,h:160};
 let i=1;while(i<keys.length-1&&keys[i][0]<f)i++;
 const a=keys[i-1],b=keys[i],u=clamp((f-a[0])/(b[0]-a[0])),v=u*u*(3-2*u);
 return {center:a[1]+(b[1]-a[1])*v,h:Math.round(a[2]+(b[2]-a[2])*v)};
}


// Topuria / Makhachev, chapter 07. Paint on the mat in ring coordinates,
// using stored sole positions so a seek has exactly the same wake as playback.
function driveBack(c,scene,sample){
 const {t,start,aim:[x,y],skid}=scene.rush.drive;
 if(t< -8||t>50)return;
 const f=scene.f;
 if(t>=-8&&t<5){
   const k=t+8,a=Math.sin(Math.PI*k/13);
   const [sx,sy]=start;
   brush(c,[sx+9+2*k,sy-3-k*.6],[sx-3,sy],3,-.6*k,'#d2edff',a*.84);
   arc(c,sx-3,sy+1,3+k*1.46,1.35,-1.25,-.04,'#e2f9ff',1.3,a*.89);
   // Air curls from the ankles and the back, converging on the moving hip.
   const p=scene.poses[1],h=sample(f-4).poses[1],whip=clamp((h.hip[0]-p.hip[0]-6)/22);
   for(let i=0;i<5;i++){
     const v=(i-2)*7;
     const from=[h.hip[0]+24+12*Math.sin(i*61),h.hip[1]-6+v];
     const to=[p.hip[0]-9+i*5,p.hip[1]-10+v*.7];
     brush(c,from,to,i===0?4:1,-6+i*1.7,i%2?'#7fd7ff':'#fffdfa',whip*.84);
   }
 }
 if(t>=-4&&t<=7){
   c.save();c.globalAlpha=t<0?.06*(4+t):.32*(1-t/8);c.fillStyle='#041223';c.fillRect(0,0,320,160);c.restore();
 }
 if(t>=0&&t<8){
   const r=15+6*t,alpha=(1-t/8)**1.6;
   flare(c,x,y,32,'#fff1bc',.48*alpha);
   arc(c,x+7,y,r,.67,1.6,4.93,'#fffde3',5*alpha,alpha);
   arc(c,x+11,y,r+4,.73,1.75,4.84,'#87ccff',1.7,alpha);
 }
 if(t<=2)return;
 const age=t-2,end=Math.min(21,age),fade=1-clamp((age-20)/28);
 const [heel,floor]=skid[end];
 const speed=skid[end-1][0]-heel;
 // Parallel rubber scuffs appear behind the planted toes. They stay put as the camera catches up.
 for(let i=0;i<3;i++){
   const off=i*1.2;
   brush(c,[skid[0][0]+i*3,141+off],[heel,141+off],i===1?2.65:.91,.28,'#394655',.61*fade);
   brush(c,[skid[0][0]+i*3,140.5+off],[heel,140.5+off],.73,.24,'#fff8e6',.83*fade);
 }
 for(let k=1;k<=end;k++){
   const dt=age-k,drag=skid[k-1][0]-skid[k][0];
   if(dt>22||drag<.05)continue;
   const air=clamp(drag/5+.16)*(1-dt/23)**1.44;
   const dx=skid[k][0]+(1-Math.exp(-dt*.12))*(8+drag);
   const dy=skid[k][1]-.5-Math.sin(k*9.31)*1.1-dt*.37;
   const radius=3+Math.sqrt(dt)*2;
   c.save();c.translate(dx,dy);c.scale(1.55,.53);
   const grad=c.createRadialGradient(0,0,0,0,0,radius);
   grad.addColorStop(0,'#fffdfa');grad.addColorStop(.54,'#dae9f6a8');grad.addColorStop(1,'#cbe3ff00');
   c.globalAlpha=.62*air;c.fillStyle=grad;c.fillRect(-radius,-radius,2*radius,2*radius);c.restore();
   if(k%2)arc(c,dx+3,dy+1,radius*.59,1.8,3.2,6.25,'#fafaff',.97,.75*air);
 }
 brush(c,[heel+34,floor-2],[heel-2,floor],4,1,'#fffdeb',clamp(speed/5));
}

function driveFront(c,scene){
 const {t,aim:[x,y],skid}=scene.rush.drive;
 if(t>=0&&t<=5){
   // A curved rim around the shoulder, avoiding the two heads and gloves.
   const a=(1-t/6)**2;
   flare(c,x-1,y+2,9,'#ffe6a0',.64*a);
   arc(c,x+5,y,10+3*t,.72,1.78,4.42,'#fffdee',2.9*a,a);
   for(const angle of [-2.25,-1.42,1.03,1.47,2.36,2.84,3.3]){
     const r=9+t*3;
     const point=n=>[x+Math.cos(angle)*n,y+Math.sin(angle)*n];
     brush(c,point(r+14),point(r),1.7,1,'#fff4d9',a);
   }
 }
 if(t<=2||t>39)return;
 const age=t-2;
 // Emit at the contact, then let each grain outlive the moving toe.
 for(let k=1;k<=Math.min(age,21);k++){
   const dt=age-k,v=skid[k-1][0]-skid[k][0];
   if(dt>15||v<.2)continue;
   for(let j=0;j<3;j++){
     const phase=k*2.685+j*2.67,side=j===0?-1:1;
     const u=side*(.4+.33*v)*(.8+.5*Math.sin(phase));
     const dy=.5+(.4+.6*Math.cos(phase)**2)*(.6+v*.24);
     const [sx,sy]=skid[k],px=sx+dt*u,py=sy-dy*dt+.105*dt*dt;
     if(py>sy+1)continue;
     const a=clamp(v/4+.25)*(1-dt/16);
     brush(c,[px-3*u,py+2*dy-.4*dt],[px,py],1.5,.15,j===1?'#b5dfff':'#fffdf5',a);
   }
 }
 if(age>12&&age<28){
   const u=(age-12)/16,alpha=Math.sin(Math.PI*u);
   arc(c,skid[21][0]-4,142,3+7*u,1.37,3.15,4.88,'#fffbee',1.6,alpha*.94);
 }
}
