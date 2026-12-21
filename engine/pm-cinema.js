import {alignFace} from './face-sampling.js?v=20261221_092647_codex';
// Signature cuts. All frames are indexed by the live 60 Hz clock, including
// the separate animation cel playing inside each panel. No screen captures.
const hot=['#250917','#82172a','#ff492a','#ffbb48','#fff3c9'];
const cold=['#190d37','#4b178e','#a666ff','#58eaff','#ebffff'];
const clamp=x=>Math.max(0,Math.min(1,x));
const out=x=>1-(1-clamp(x))**3;
const tau=2*Math.PI;
function polygon(c,col,p,a=1){
 c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fill();
}
function bloom(c,x,y,r,col,a){
 const g=c.createRadialGradient(x,y,1,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col+'00');
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;
 c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function spark(c,x,y,p,size){
 if(size<=0)return;
 c.save();c.translate(x,y);c.rotate(-.1);c.scale(size,size);
 bloom(c,0,0,36,p[2],.8);
 c.globalCompositeOperation='lighter';
 polygon(c,p[3],[-125,0,-9,-1,0,-3,196,0,16,1,0,2],.48);
 polygon(c,p[4],[-28,0,-3,-2,1,-17,3,-2,34,0,2,2,-1,15,-3,2]);
 c.restore();
}
// A brush follows an ellipse with a pointed tail and an uneven inside edge.
function orbit(c,x,y,rx,ry,angle,start,turn,width,col,a){
 c.save();c.translate(x,y);c.rotate(angle);const p=[];
 for(let i=0;i<=42;i++){
  const t=i/42,phi=start+t*turn;
  p.push(Math.cos(phi)*rx,Math.sin(phi)*ry);
 }
 for(let i=42;i>=0;i--){
  const t=i/42,phi=start+t*turn,b=width*Math.pow(Math.sin(Math.PI*t),1.1)*(.58+t);
  p.push(Math.cos(phi)*(rx-1.28*b),Math.sin(phi)*(ry-b));
 }
 polygon(c,col,p,a);c.restore();
}
function motif(c,which,t,p){
 c.save();
 const swing=t*.057;
 if(which==='hammer'){
  for(const side of [-1,1])for(let i=0;i<4;i++){
   orbit(c,450,142,200+i*6,55+3*i,side*.54,-.74+side*swing-.3*i,side*(4.81-.4*i),
    [19,3,1,1][i],p[[2,3,4,2][i]],i===0?.88:.94);
  }
 }else if(which==='coil'){
  c.save();c.translate(459,146);c.rotate(-.09);
  for(let j=0;j<4;j++){
   const k=((j*23+t*2)%92)/92,a=1-k;
   c.save();c.scale(.33+k,.33+k);
   c.strokeStyle=p[j%2?3:2];c.globalAlpha=a;c.lineWidth=j===0?18:6;
   c.beginPath();c.moveTo(-138,-116);c.lineTo(0,-159);c.lineTo(138,-116);
   c.lineTo(119,46);c.lineTo(0,176);c.lineTo(-119,46);c.closePath();c.stroke();c.restore();
  }
  c.restore();
  for(const y of [56,120,150,219]){
   const ax=450+((t*23+y*11)%120);
   polygon(c,p[3],[ax-245,y+44,ax-133,y,ax-149,y+18,ax,y-35,ax-173,y+35,ax-152,y+9],.75);
  }
 }else if(which==='knee'){
  for(let j=0;j<20;j++){
   const x=291+(j*59%392),y=395-(17*t+j*73)%480;
   const d=(x-380)*.51;
   polygon(c,p[2+(j%3)],[x,y,x+d+12,y-270,x+6,y-6,x-9-d*.5,y+120],.36+(j%4)*.13);
  }
  for(let i=0;i<3;i++)orbit(c,442,174,223+8*i,86+i*8,-1.02,-.6-swing-i*.48,3.7,i?3:16,p[i+2],.95);
 }else{
  for(let i=0;i<4;i++)orbit(c,394,213,269+i*13,64+i*7,-.19,swing*1.1-i*.43,4.42,i?4:22,p[2+(i%3)],.95);
  for(let i=0;i<15;i++){
   const x=170+(t*18+i*73)%540,y=157+(i*29)%112;
   polygon(c,p[i%2?3:4],[x-242,y+42,x,y,x-93,y+21],.62);
  }
 }
 c.restore();
}

let poseBuffer,mask,opponent;
function surface(){
 const tile=document.createElement('canvas');tile.width=640;tile.height=320;return tile;
}
function tint(sprite,dye){
 mask??=surface();
 const a=mask.getContext('2d');a.clearRect(0,0,640,320);a.drawImage(sprite,0,0);
 a.globalCompositeOperation='source-in';a.fillStyle=dye;a.fillRect(0,0,640,320);
 a.globalCompositeOperation='source-over';return mask;
}
// A violet silhouette of the second performer keeps the collar tie and
// shin line readable inside the cut. Draw it from the same moment as the hero.
function pairedCel(c,t,lead,drawActor,scene){
 opponent??=surface();
 const a=opponent.getContext('2d');
 a.save();a.setTransform(2,0,0,2,0,0);a.clearRect(0,0,320,160);
 a.imageSmoothingEnabled=false;
 drawActor(a,1-lead,scene.looks[1],scene.poses[1]);
 a.globalCompositeOperation='source-atop';
 a.fillStyle='#30124e';a.globalAlpha=.42;a.fillRect(0,0,320,160);
 a.fillStyle='#cea2ff';a.globalAlpha=.21;
 const [x,y]=scene.poses[1].hip;
 for(let i=-21;i<=11;i++)for(let j=-14;j<=13;j++)
  a.fillRect(Math.round(x)+3*j+(i%2)*1.5,Math.round(y)+3*i,.67,.67);
 a.restore();
 c.save();c.globalAlpha=out((t-2)/6);
 c.drawImage(tint(opponent,'#5d1443'),2,1,320,160);
 c.drawImage(tint(opponent,'#ffc466'),.84,-.95,320,160);
 c.drawImage(opponent,0,0,320,160);
 c.restore();
}
function liveCel(c,hero,which,t,p,lead,drawActor,scene){
 poseBuffer??=surface();
 const a=poseBuffer.getContext('2d');a.setTransform(2,0,0,2,0,0);
 a.imageSmoothingEnabled=false;a.clearRect(0,0,320,160);
 const pose=scene.poses[hero],face=scene.looks[hero];
 drawActor(a,hero?1-lead:lead,face,pose);
 c.save();
 const gap=1-out((t-3)/9);
 const k=(which==='calf'?2.52:which==='knee'?2.78:which==='coil'?2.86:2.41)*(1+.035*t/43);
 // Underlying punch cels face screen left for Morales. Cancel only the plate mirror.
 const x=(which==='calf'?417+21*out((t-20)/12):which==='knee'?451:which==='hammer'?444:461)+127*gap;
 c.translate(x,(which==='knee'?282:which==='hammer'?285:288)+gap*24);
 c.rotate((which==='knee'?-.115:which==='hammer'?.07:-.045)*(1-t/60));
 c.scale((hero?-1:1)*k,k);
 c.translate(-pose.hip[0],-140.4);
 if(which==='knee'||which==='calf')pairedCel(c,t,lead,drawActor,scene);
 for(const [dx,dy,col,alpha] of [[-9,4,p[1],.85],[-4,1,p[2],1],[1,-1,p[4],1]]){
  c.globalAlpha=alpha;c.drawImage(tint(poseBuffer,col),hero?-dx:dx,dy,320,160);
 }
 c.globalAlpha=1;c.drawImage(poseBuffer,0,0,320,160);
 if((which==='knee'||which==='calf')&&scene.rush.t===0&&scene.rush.reply==='yield'){
  const [x,y]=scene.point;
  spark(c,x,y,p,.34*clamp(1-Math.abs(t-31)/7));
 }
 c.restore();
}
function head(c,wardrobe,hero,look,which,t,p,lead){
 const loud=t>=25&&which!=='coil'&&which!=='calf';
 const sprite=wardrobe.head(0,hero?1-lead:lead,look,loud?'stare':'grit');
 const x=111-114*(1-out(t/8))+t*.95;
 const y=136+(which==='knee'?-1:1)*(t-15)*.28;
 const z=5.26+(which==='hammer'?.62:0)+t*.012+.56*(1-out(t/9));
 c.save();c.translate(x,y);c.rotate(which==='coil'?-.095:which==='hammer'?.087:-.042);c.scale(z,z);
 alignFace(c);c.translate(-47,-52);
 const dy=which==='knee'?-1:1;
 for(const [dx,dy0,col] of [[-5,2*dy,p[0]],[-2,dy,p[2]],[1,-.6,p[3]]]){
  c.globalAlpha=1;c.drawImage(tint(sprite,col),dx,dy0);
 }
 c.globalAlpha=1;c.drawImage(sprite,0,0);
 c.translate(loud?52:51,loud?49:52);c.scale(1/z,1/z);
 spark(c,0,0,p,Math.max(0,1-Math.abs(t-16)/7)*1.22);
 c.restore();
}

function field(c,hero,t,which,p){
 const g=c.createLinearGradient(145,50,620,300);
 for(const [v,col] of [[0,p[1]],[.38,p[0]],[.74,p[1]],[1,'#09071b']])g.addColorStop(v,col);
 c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,640,320);
 bloom(c,472,118,201,p[2],.65);
 const dir=which==='knee'?-1:1;
 for(let j=0;j<90;j++){
  const theta=(j*2.39996+.68),d=34+((j*61+t*7)%308);
  const x=449+Math.cos(theta)*d*1.63,y=137+Math.sin(theta)*d;
  const w=1+(j%4);
  polygon(c,j%4?'#100a23':p[3],[x,y,x+(x-449)*1.5,y+(y-137)*1.5-w,x+(x-449)*1.4,y+(y-137)*1.4+w],.54);
 }
 for(let j=0;j<28;j++){
  const x=((j*251+t*11)%850)-160,y=(j*117)%340;
  polygon(c,j%5?p[0]:p[2],[x,y,x+356,y-74*dir,x+295,y-51*dir,x-36,y+13*dir],j%3?.5:.86);
 }
 c.save();
 const shift=15*(1-out((t-2)/6));
 const v=which==='knee'?-1:1;
 const cut=257+Math.sin(t/36)*18-shift;
 const edge=(n)=>[-80,-4,cut+53*v+n,-4,cut-53*v+n,324,-80,324];
 polygon(c,p[2],edge(26));polygon(c,p[4],edge(17));polygon(c,'#090711',edge(11));polygon(c,p[1],edge(5));
 c.clip();
 for(let j=0;j<21;j++){
  const x=17*j-96;
  polygon(c,j%5?p[2]:p[0],[x,0,x+5+j%7,0,x-53*v,320,x-79*v,320],.84);
 }
 c.restore();
 // Half-tone fields are laid out in the composition, never against the world.
 c.globalAlpha=.36;c.fillStyle='#090315';c.beginPath();
 for(let y=-4;y<324;y+=8)for(let x=(y%16)*.5;x<642;x+=8){
  const r=clamp((90-Math.min(y,320-y))/70)*2.9;
  if(r<=0)continue;
  c.moveTo(x+r,y);c.arc(x,y,r,0,tau);
 }
 c.fill();
}
function caption(c,hero,title,en,t,p){
 const enter=1-out((t-5)/6),leave=clamp((t-36)/7)**2;
 const x=hero?605:35;
 const slide=(-400*enter+360*leave)*(hero?-1:1);
 const size=title.length>5?48:56;
 c.save();c.translate(x+slide,267+26*enter-30*leave);
 c.transform(1,-.057,-.176,1,0,0);
 c.font='1000 '+size+'px "Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
 const w=c.measureText(title).width;
 if(hero)c.translate(-w,0);
 // The long Korean name must clear the sweeping arm on the right.
 const tail=en==='CALF BREAKER'?.27:1;
 const ramp=c.createLinearGradient(0,-size,0,6);
 ramp.addColorStop(0,'#fff');ramp.addColorStop(.53,'#fff');ramp.addColorStop(.56,p[4]);ramp.addColorStop(1,p[3]);
 polygon(c,p[2],[-136,-36,w+94*tail,-21,w+6,23,-88,26]);
 polygon(c,'#0e091b',[-86,-48,w+127*tail,-42,w-7,-23,w+55*tail,-11,w+4,24,-57,27],.96);
 polygon(c,p[3],[-39,-40,-5,-46,-11,4,-42,11]);
 polygon(c,p[3],[w+5,-45,w+104*tail,-42,w+4,-38]);
 polygon(c,p[2],[w+8,-18,w+88*tail,-15,w+10,-12]);
 c.textAlign='left';c.lineJoin='round';
 for(const [off,col,d] of [[4,p[1],10],[0,'#0d0717',8],[0,ramp,1.8]]){
  c.globalAlpha=1;c.lineWidth=d;c.strokeStyle=col;c.strokeText(title,0,off);
 }
 c.fillStyle=ramp;c.fillText(title,0,0);
 c.fillStyle=p[3];c.font='900 13px "Arial Black",Arial,sans-serif';
 let a=1;
 for(const ch of en){c.fillText(ch,a,19);a+=c.measureText(ch).width+2.4}
 for(const n of [0,1,2])polygon(c,p[n?2:3],[a+9+9*n,9,a+15+9*n,9,a+12+9*n,19,a+6+9*n,19]);
 c.restore();
}
function grit(c,t,p){
 for(let j=0;j<51;j++){
  const x=(j*219+t*(7+j%4))%770-81,y=322-((137*j+t*(2+j%7))%340);
  const h=.65+j%4;
  if(x>60&&x<258&&y>44&&y<186)continue;
  polygon(c,p[j%3+2],[x,y,x+h*3,y-h*2,x+h,y+h,x-h*2,y+h],.77);
 }
 for(const j of [0,1]){
  c.save();if(j){c.translate(640,320);c.rotate(Math.PI)}
  polygon(c,'#060512',[-1,-1,641,-1,641,8,474,6,508,10,58,25,172,15,0,19]);
  polygon(c,p[3],[0,22,418,10,142,24,0,25]);
  for(let i=0;i<6;i++){
   const a=548+i*16+t*.75;
   polygon(c,p[2],[a,0,a+11,0,a+4,12,a-7,12]);
  }
  c.restore();
 }
}

// Both characters are already in the shared wardrobe. Reuse their expression
// cels and draw the diagonal as one edge, so no gap appears on the centre line.
function splitPlate(c,s,t,wardrobe,lead){
 c.save();c.setTransform(c.canvas.width/640,0,0,c.canvas.height/320,0,0);
 c.imageSmoothingEnabled=false;
 const flash=Math.max(0,1-Math.abs(24-t)/7);
 const kick=(1-out((t-24)/7))*(t>=24?1:0);
 const zoom=.18*clamp((t-32)/14)**2;
 const jag=[378,-5,334,82,358,78,308,153,333,149,289,215,310,208,258,325];
 for(const i of [0,1]){
  const p=i?cold:hot,d=i?-1:1,dt=t-i*5;
  const entry=1-out((dt+1)/10),leave=clamp((t-44)/9)**2;
  const gap=entry*448+leave*469;
  const edge=jag.map((v,j)=>j%2?v:v-gap*d);
  c.save();
  polygon(c,p[0],[(i?644:-4),-8,...edge,(i?644:-4),321]);c.clip();
  if(i){c.translate(640,0);c.scale(-1,1)}
  c.translate(-gap,0);
  const g=c.createLinearGradient(0,80,348,182);
  for(const [x,j]of [[0,0],[.33,1],[.79,2],[1,1]])g.addColorStop(x,p[j]);
  c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,660,320);
  for(let j=0;j<60;j++){
   const x=(j*157+t*9)%555-115,y=(j*139)%340,z=y-80*(i?-1:1);
   polygon(c,j%4===1?p[4]:j%2?p[2]:p[1],[x-300,z,x,y,x-140,z+31],j%4===1?.37:.61);
  }
  bloom(c,244,140,171,p[3],.46);
  const face=wardrobe.head(0,i?1-lead:lead,s.looks[i],dt>=21?'grit':0);
  const scale=4.18+.013*t+zoom*9+.34*kick;
  c.save();
  c.translate(133+out(dt/15)*34+flash*4-zoom*80,152+8*entry+kick*8);
  c.rotate((i?-.061:.016)-.062*out(dt/9));c.scale(scale,scale);alignFace(c);c.translate(-48,-51);
  for(const [x,y,col] of [[-7,2,p[0]],[-4,1,p[2]],[1,-1,p[4]]]){
   c.globalAlpha=1;c.drawImage(tint(face,col),x,y);
  }
  c.drawImage(face,0,0);
  c.translate(51,52);c.scale(1/scale,1/scale);
  spark(c,0,0,p,Math.max(0,1-Math.abs(16-dt)/9));
  c.restore();
  c.save();grit(c,t,p);c.restore();
  const title=i?'쌍철퇴':'요격 니킥',en=i?'MORALES':'PRATES';
  const slide=(1-out((t-9-i*2)/7))*195+clamp((t-40)/5)*233;
  c.save();c.translate(115,258+slide);
  if(i)c.scale(-1,1);
  c.transform(1,-.057,-.187,1,0,0);
  c.font='1000 38px "Pretendard","Malgun Gothic",sans-serif';
  c.textAlign='center';c.lineJoin='round';
  polygon(c,p[2],[-144,-16,116,-24,86,18,-110,28]);
  polygon(c,'#090816',[-120,-29,106,-37,81,-13,116,4,64,5,60,20,-136,20]);
  polygon(c,p[3],[-99,-37,100,-39,-82,-32]);
  c.globalAlpha=1;c.strokeStyle='#0c0a1c';c.lineWidth=7;c.strokeText(title,0,0);
  c.fillStyle=p[4];c.lineWidth=1.2;c.strokeStyle=p[4];c.strokeText(title,0,0);c.fillText(title,0,0);
  c.font='italic 1000 14px "Arial Black",sans-serif';c.fillStyle=p[3];
  c.fillText(en.split('').join(' '),0,17);c.restore();
  c.restore();
 }
 if(t>=12&&t<50){
  const a=clamp((t-12)/5)*(1-clamp((t-43)/6));
  c.save();c.lineJoin='miter';c.miterLimit=7;
  for(const [w,col,alpha]of [[23,'#0a071e',.92],[14,'#ee47b0',.79],[6,'#ffdfa3',.89],[3,'#ffffff',1]]){
   c.beginPath();c.moveTo(jag[0],jag[1]);
   for(let j=2;j<jag.length;j+=2)c.lineTo(jag[j],jag[j+1]);
   c.lineWidth=w;c.strokeStyle=col;c.globalAlpha=a*alpha;c.stroke();
  }
  for(let j=0;j<44;j++){
   const theta=j*2.3998,dy=Math.sin(theta),dx=Math.cos(theta),r=(j*21+t*9)%134;
   polygon(c,j%3?'#fff7da':j%2?cold[3]:hot[3],[320+dx*r,158+dy*r,320+dx*(r+18),158+dy*(r+18),322+dx*(r+11),159+dy*(r+10)],a*.87);
  }
  bloom(c,320,156,108,'#ffe9de',a*(.25+.54*flash));
  c.restore();
 }
 if(t>18&&t<46){
  const v=out((t-18)/6)*(1-clamp((t-39)/7)**2)*(1+kick*.26);
  c.save();c.translate(317,157);c.scale(v,v);c.transform(1,-.12,-.11,1,0,0);
  c.textAlign='center';c.font='italic 1000 72px "Arial Black",Arial,sans-serif';
  c.lineJoin='round';
  const col=c.createLinearGradient(0,-36,0,29);
  for(const [offset,tone]of [[0,'#fffae6'],[.45,'#fff07f'],[.5,'#ffbf3d'],[1,'#ff6737']])col.addColorStop(offset,tone);
  for(const [w,color,y]of [[15,'#130721',29],[8,'#d02c22',25],[3,col,21]]){
   c.globalAlpha=1;c.strokeStyle=color;c.lineWidth=w;c.strokeText('VS',-1,y);
  }
  c.fillStyle=col;c.fillText('VS',-1,21);c.restore();
 }
 c.restore();
}

function stamp(c,hero,t){
 if(t<1)return;
 const p=hero?cold:hot;
 const u=out((t-1)/7),punch=.34*(1-out((t-5)/8))*(t>=5?1:0);
 if(!u)return;
 c.save();c.setTransform(c.canvas.width/640,0,0,c.canvas.height/320,0,0);
 c.translate((hero?147:493)+(hero?-1:1)*136*(1-u),83-(1-u)*17);
 c.scale(u+punch,u+punch);c.transform(1,-.089,-.18,1,0,0);
 c.globalAlpha=u;
 polygon(c,p[2],[-115,-24,110,-40,71,16,-106,41],.86);
 polygon(c,'#09071b',[-133,-17,-68,-38,69,-34,116,-43,68,-19,102,-11,85,22,-54,39,-112,17,-85,5]);
 polygon(c,p[3],[-121,29,89,18,52,27,-77,43]);
 c.textAlign='center';c.lineJoin='round';c.font='italic 1000 69px "Arial Black",Arial,sans-serif';
 for(const [w,col,y] of [[10,'#08061a',21],[6,p[2],20],[2,p[4],16]]){
  c.globalAlpha=1;c.lineWidth=w;c.strokeStyle=col;c.strokeText('K.O.',-4,y);
 }
 c.fillStyle=p[4];c.fillText('K.O.',-4,16);
 polygon(c,p[0],[-65,23,67,23,54,47,-56,47]);
 c.font='italic 1000 16px Arial,sans-serif';c.fillStyle=p[3];
 c.fillText(hero?'M O R A L E S':'P R A T E S',0,41);
 spark(c,66,-31,p,Math.max(0,1-Math.abs(t-14)/9));
 c.restore();
}

export function nightCinema(c,s,wardrobe,drawActor,at,lead){
 if(s.pmFinish&&s.src>s.pmFinish.land+6&&typeof c.save==='function'){
  stamp(c,s.pmFinish.hero,s.src-s.pmFinish.land-6);return;
 }
 const cut=s.pmCut;
 if(!cut||s.src<cut[2]||s.src>cut[3]||typeof c.save!=='function')return;
 const [which,hero,start,end,hit,title,en]=cut,t=s.src-start,p=hero?cold:hot;
 if(which==='clash'){splitPlate(c,s,t,wardrobe,lead);return}
 const u=clamp((t-3)/(end-start-12));
 const sample=which==='hammer'?212:hit;
 const f=sample-Math.round(15*(1-u)**1.7);
 const action=at(f);
 c.save();c.setTransform(c.canvas.width/640,0,0,c.canvas.height/320,0,0);
 c.imageSmoothingEnabled=false;
 if(hero){c.translate(640,0);c.scale(-1,1)}
 // A fast diagonal wipe leads the eye into the shot and clears before release.
 const ing=-170+1010*out((t+1)/6),eg=-200+1070*clamp((t-36)/7)**2;
 c.save();
 c.beginPath();c.moveTo(eg+120,0);c.lineTo(ing+120,0);
 c.lineTo(ing,320);c.lineTo(eg,320);c.closePath();c.clip();
 field(c,hero,t,which,p);
 motif(c,which,t,p);
 liveCel(c,hero,which,t,p,lead,drawActor,action);
 head(c,wardrobe,hero,s.looks[hero],which,t,p,lead);
 grit(c,t,p);
 c.save();
 if(hero){c.translate(640,0);c.scale(-1,1)}
 caption(c,hero,title,en,t,p);
 c.restore();
 c.restore();
 for(const x of [ing,eg])if(x>-160&&x<659){
  polygon(c,p[2],[x-5,320,x+113,0,x+145,0,x+16,320]);
  polygon(c,p[4],[x+1,320,x+121,0,x+127,0,x+5,320]);
  polygon(c,p[3],[x+23,320,x+148,0,x+149,0]);
 }
 c.restore();
}
