import {alignFace} from '../face-sampling.js?v=20261221_092647_codex';
import {textures,core} from './anatomy.js?v=20261221_092647_codex';
import {abs,add,at,atan2,blend,clamp,cos,dist,hash,hypot,landmark,max,min,mix,PI,sin,smooth} from './rig.js?v=20261221_092647_codex';
// Ramps: outline, umber, deep shade, shadow, diffuse, warm, lit, rim, underside.
const pigment=[
 ['#1c1320','#482129','#863716','#bc4b0d','#e8740c','#fc9317','#ffb541','#ffe090','#ffe8c9'],
 ['#25131c','#542330','#8d4324','#ae602d','#d7863e','#ed9e4b','#ffc16a','#ffe7a0','#ffdda7']
],distant=[
 ['#201321','#351e23','#5d2d23','#803618','#a74918','#cb6421','#e88c3b','#ffc87d','#c99573'],
 ['#231422','#482330','#683427','#854328','#a75928','#c37534','#d88e4c','#e2995b','#c3895d']
];
const tau=PI*2;
function shape(g,color,pts,edge,w=1.8){
 g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();
 if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}g.fillStyle=color;g.fill()
}
function oval(g,p,x,y,col,rot=0){
 g.beginPath();g.ellipse(...p,x,y,rot,0,tau);g.fillStyle=col;g.fill()
}
export function line(g,color,w,pts){
 g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
// A tapered continuous ribbon, with local bases for fur, muscles and stripe forks.
function field(pts,r,d){
 const rows=pts.map((p,j)=>{
  let u=pts[max(0,j-1)],v=pts[min(pts.length-1,j+1)],l=dist(u,v)||1;
  return [p[0],p[1],d*(u[1]-v[1])/l*r[j],d*(v[0]-u[0])/l*r[j]]
 });
 return (t,b=0)=>{
  let q=clamp(t)*(pts.length-1),j=min(pts.length-2,Math.floor(q)),u=q-j;
  const x=rows[j],y=rows[j+1];
  return [mix(x[0],y[0],u)+b*mix(x[2],y[2],u),mix(x[1],y[1],u)+b*mix(x[3],y[3],u)];
 }
}
function local(g,A,color,vs,edge,w){
 let pts=[];for(let i=0;i<vs.length;i+=2)pts.push(A(vs[i],vs[i+1]));shape(g,color,pts,edge,w)
}
function tail(g,c){
 let {hip:h,d,f,i,ground:gnd,speed,tense,side,up,turn,roar,roll}=c,Q=pigment[i],pts=[],r=[];
 pts=c.tail;
 for(let j=0;j<pts.length;j++)r.push((i?5.5:7)-2.7*j/26);
 line(g,Q[0],i?10:13,pts);
 for(let j=1;j<pts.length;j++){
  const span=[pts[j-1],pts[j]],dark=!i&&(j%4===0||j%4===1||j>=24);
  line(g,dark?Q[0]:Q[3],2*r[j],span);
  line(g,dark?'#38303a':Q[5],r[j]*1.24,span.map(p=>add(p,0,-1.3)))
 }
 if(i){
  const p=pts.at(-1),q=pts.at(-3),angle=atan2(p[1]-q[1],p[0]-q[0]);
  let a=(x,y)=>at(p,x,y,angle);
  shape(g,'#361c1c',[a(-6,2),a(1,8),a(13,8),a(10,6),a(22,2),a(15,0),a(21,-4),a(7,-7),a(-4,-6)],Q[0]);
  shape(g,'#824023',[a(-4,-3),a(4,-6),a(14,-4),a(5,-3),a(10,0),a(0,-1)])
 }
}
function torso(g,c){core(g,c,pigment[c.i],coat)}
let detail,coat,spreadPaws;
function paw(g,c,l,Q){
 let {foot:f,hind,far,reach,claws}=l,d=c.d;
 const pressure=c.pads[l.k].load||0;
 const tilt=clamp(l.angle*.45-.15,-.86,.87)*reach+(c.pads[l.k].roll||0)*.65*(1-reach);
 const grip=c.pads[l.k].lock||0;
 const extended=max(c.hand[l.k],hind?c.roll:c.air);
 if(spreadPaws&&extended>.38&&c.ground-f[1]>17){
  let padFacing=hind?c.roll>.73&&grip<.7:c.up>.33&&grip<.44&&c.hand[l.k]>.72;
  let id=padFacing?2:claws>.26?1:0;
  let ang=clamp(atan2(f[1]-l.wrist[1],d*(f[0]-l.wrist[0])),-1.92,1.92);
  if(hind&&c.roll<.09)ang=clamp(ang,-.72,.81);
  let w=(id===0?39:41)*(hind?.91:1);
  g.save();g.translate(f[0],f[1]-3);g.scale(d,1);
  g.rotate(ang*(1-.39*grip)-(id===2?.09:0));
  let ink=spreadPaws[c.i*3+id];
  g.imageSmoothingEnabled=false;
  g.drawImage(ink,-w*.64,-w*.504,w,w);
  g.restore();return
 }
 g.save();g.translate(f[0],f[1]-5.8+.7*pressure);g.scale(d*(1+pressure*.095),1-pressure*.082);g.rotate(tilt);
 if(detail){
  const pad=detail[c.i*3+2];
  g.drawImage(pad,0,0,pad.width,pad.height,-25,-36.5,55,52);
  if(far){g.globalAlpha=.29;oval(g,[2,1],10,5,Q[1]);g.globalAlpha=1}
  if(claws>.3){
   for(let j=0;j<3;j++){
    let v=(j-1)*5;
    shape(g,'#ffedc7',[[9,v-2],[14+claws*9,v],[18+claws*7,v+4],[11,v+1]],Q[0],1.3)
   }
  }
  g.restore();return
 }
 const p=(x,y)=>[x*(hind?.94:1.02),y];
 shape(g,Q[3],[p(-12,-1),p(-9,-9),p(3,-10),p(12,-6),p(16,2),p(14,6),p(-9,6)],Q[0],2.5);
 for(let j=0;j<3;j++){
  const x=10-j*6,y=1-j*.46;
  oval(g,p(x,y),5.4,5.7,Q[0]);
  oval(g,p(x,y-.6),4.9,5.2,c.i?Q[5]:Q[8]);
  oval(g,p(x-1,y-2.7),3.4,2.5,c.i?Q[6]:(far?Q[8]:'#fff3e0'));
  if(claws>.3){
   let v=(j-1)*5;
   shape(g,'#ffedc7',[p(6,v-3),p(14+claws*9,v),p(18+claws*7,v+4),p(11,v+1)],Q[0],1.3)
  }
 }
 g.restore()
}
function limb(g,c,l){
 let {src:s,knee:k,wrist:w,foot:f,hind,far,reach,claws}=l,{d,i}=c;
 let Q=(far?distant:pigment)[i],r=hind?30:25;
 let B=add(s,-d*(hind?1:3),hind?-1:-7);
 let m=blend(B,k,.42),r1=blend(k,w,.48),t=blend(w,f,.65);
 let A=field([B,m,k,r1,w,t,f],[r-1,r-3,15,hind?13:15,hind?10:11,9,9],d);
 const sh=(a,k)=>local(g,A,Q[a]||a,k);
 // Long lateral planes and a single outline instead of circles at the joints.
 let edge=[A(0,-1),A(1/6,-1),A(2/6,-1),A(.5,-1),A(4/6,-1),A(.81,-.85),A(.88,-.64),
 A(.88,.56),A(.82,.81),A(4/6,1),A(.5,1),A(2/6,1),A(1/6,1),A(0,1)];
 line(g,Q[0],18,[w,add(f,0,-12)]);line(g,Q[0],26,[k,w]);line(g,Q[0],31,[m,k]);
 shape(g,Q[3],edge,Q[0],2.6);oval(g,B,r+1,r+(hind?1:6),Q[3]);
 line(g,Q[3],17,[w,add(f,0,-12)]);line(g,Q[3],23,[k,w]);line(g,Q[3],28,[m,k]);
 oval(g,add(B,d*3,-3),r-3,r+(hind?-1:2),Q[4]);
 sh(4,[0,-.94,.18,-.9,.34,-.87,.52,-.77,.68,-.79,.89,-.78,1,.09,.67,.19,.57,.51,.37,.29,.32,.53,0,.62]);
 sh(5,[0,-.74,.16,-.89,.26,-.77,.33,-.52,.49,-.62,.59,-.73,.83,-.61,.65,-.32,.49,-.03,.37,-.18,.29,-.34,.14,.12,0,.36]);
 sh(6,[.02,-.78,.12,-.8,.21,-.68,.28,-.34,.17,-.45,.12,-.35,.13,-.55]);
 sh(2,[.12,.87,.3,.71,.47,.78,.58,.61,.49,.92,.31,1,.29,.8]);
 sh(3,[.03,-.42,.12,.14,.26,.11,.18,.24,.23,.32,.1,.18]);
 if(!i){
  sh(8,[.56,.5,.69,.23,.74,.32,.78,-.14,.82,.11,.89,-.84,1,-.87,1,.8,.73,.78]);
  sh(0,[.04,.97,.16,.7,.14,.58,.24,.67,.19,.51,.26,.37,.12,.4,.08,.69]);
  for(let j=0;j<4;j++){
   let x=.29+j*.113,rnd=hash(j*7+(hind?3:12));
   sh(0,[x,.91,x+.054,.93,x+.073,.18,x+.084,-.25-rnd*.62,x+.048,-.01,x+.042,-.23,x+.032,.26])
  }
  sh(0,[.12,-.97,.16,-.9,.20,-.46,.18,-.11,.16,-.55]);
  sh(0,[.48,-.86,.54,-.89,.58,-.3,.54,-.5]);
  // Stripes across the moving shoulder cap.
  for(let v=0;v<3;v++){
   const P=(x,y)=>add(B,d*x,y);let y=-24+v*8.4,x=2+5*v;
   shape(g,Q[0],[P(-19+v*2,y+6),P(-9,y-1),P(x,y),P(x+6,y+7),P(x-4,y+4),P(-7,y+3),P(-10,y+7)])
  }
 }else{
  sh(6,[.31,-.77,.4,-.69,.55,-.6,.5,-.34,.44,-.45,.41,-.35]);
  sh(8,[.76,-.62,.86,-.48,.94,-.73,.98,-.24,.84,-.18])
 }
 if(coat){
  g.save();
  g.beginPath();
  let border=[A(.26,-.94),A(.5,-.86),A(.68,-.85),A(.82,-.8),A(.82,.8),A(.68,.79),A(.5,.85),A(.26,.84)];
  g.moveTo(...border[0]);for(let p of border.slice(1))g.lineTo(...p);g.closePath();g.clip();
  g.translate(...k);g.scale(d,1);g.rotate(atan2(w[1]-k[1],(w[0]-k[0])*d)-PI/2);g.globalAlpha=far?.26:.61;
  g.drawImage(coat[i],-39,-16,70,82);g.restore()
 }
 if(!far && detail){
  const pad=detail[c.i*3+(hind?0:1)],x=(k[0]-B[0])*d,y=k[1]-B[1];
  const a=atan2(y,x)-(hind?1.21:1.73),sz=hind?94:89;
  g.save();g.translate(...B);g.scale(d,1);g.rotate(a);
  g.drawImage(pad,0,0,pad.width,pad.height*.74,-sz*.507,-sz*.368,sz,.74*sz);
  // Break up the seam between the painted haunch and the long fur planes.
  if(!i||hind){
   for(let j=0;j<6;j++){
    let x0=-14+j*5.3,y0=16+hash(j*21)*6,iv=hash(j*17+21);
    shape(g,i?(iv>.5?'#aa572b9c':'#f1a65390'):(iv>.4?'#d866204a':'#ffcd6954'),
     [[x0-3,y0],[x0+1,y0-3],[x0+2,y0+10],[x0+5.4,y0+14]])
   }
  }
  g.restore()
 }
 paw(g,c,l,Q)
}
export function plates(image,turns,make,parts,pelt,trunk,pads){
 if(pads)spreadPaws=Array.from({length:6},(_,j)=>{
  let p=make(76,76),q=p.getContext('2d'),w=pads.width/3,h=pads.height/2;
  q.imageSmoothingQuality='high';
  q.drawImage(pads,(j%3)*w,j>=3?h:0,w,h,0,0,76,76);
  let a=q.getImageData(0,0,76,76),d=a.data;
  for(let k=3;k<d.length;k+=4)d[k]=clamp((d[k]-112)*.071)*255;
  q.putImageData(a,0,0);return p
 });
 textures(trunk,make);
 if(pelt)coat=[0,1].map(i=>{
  let img=make(170,86),ctx=img.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(pelt,0,i*pelt.height/2,pelt.width,pelt.height/2,0,0,170,86);
  return img
 });
 if(parts)detail=Array.from({length:6},(_,j)=>{
  const tmp=make(108,108),g=tmp.getContext('2d'),w=parts.width/3,h=parts.height/2;
  g.imageSmoothingQuality='high';g.drawImage(parts,(j%3)*w,j>=3?h:0,w,h,0,0,108,108);
  let im=g.getImageData(0,0,108,108),a=im.data;
  for(let n=3;n<a.length;n+=4){let row=Math.floor(n/432);a[n]=a[n]<120?0:255;if(j%3!==2)a[n]*=1-smooth(row,63,80)}
  g.putImageData(im,0,0);return tmp
 });
 const cells=[];
 for(const [u,img] of [image,turns].entries())for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  const size=i?135:100,W=img.width/3,H=img.height/2;
  const tmp=make(size,size),g=tmp.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  // Align eyes on all three cels, without deforming the snout at changes of angle.
  let split=u?Math.round(H*.91):H;
  g.drawImage(img,W*j,i?split:0,W,i?img.height-split:split,0,0,size,size);
  let im=g.getImageData(0,0,size,size),a=im.data;
  for(let n=0;n<a.length;n+=4){a[n+3]=a[n+3]<120?0:255}
  g.putImageData(im,0,0);cells.push(tmp)
 }
 return cells
}
// Native atlas coordinates for a lower mandible and an independent pinna.
// The hinge pivots, the upper teeth and eye socket do not translate with it.
const chin=[
 [[288,264],[330,287],[380,294],[470,296],[505,508],[241,512],[246,416],[272,373],[279,321]],
 [[319,253],[365,291],[408,295],[482,304],[502,512],[239,512],[261,407],[297,366],[312,322]]
];
const ears=[
 [[124,136],[131,49],[171,3],[211,2],[246,45],[264,100],[216,110],[171,132]],
 [[205,161],[197,81],[260,52],[304,70],[331,110],[304,148],[255,155]]
];
function cutout(g,img,xx,yy,s,poly,pivot,angle){
 const u=s/512,tx=xx+pivot[0]*u,ty=yy+pivot[1]*u;
 function path(hole){
  g.beginPath();if(hole)g.rect(xx-1,yy-1,s+2,s+2);
  g.moveTo(xx+poly[0][0]*u,yy+poly[0][1]*u);
  for(let j=1;j<poly.length;j++)g.lineTo(xx+poly[j][0]*u,yy+poly[j][1]*u);
  g.closePath();g.clip('evenodd')
 }
 g.save();path(true);g.drawImage(img,xx,yy,s,s);g.restore();
 g.save();g.translate(tx,ty);g.rotate(angle);g.translate(-tx,-ty);
 path(false);g.drawImage(img,xx,yy,s,s);g.restore()
}
function expression(g,c,img,xx,yy,s,v){
 const {i,f,acting:e}=c;
 const pt=(x,y)=>[xx+s*x/512,yy+s*y/512];
 if(v===2){
  const open=.5+.46*e.gape+.037*sin(.46*f+i)+.022*sin(.67*f+2*i);
  const amount=-.86*clamp(1-open);
  // A maroon mouth interior keeps the hinge solid even between cels.
  shape(g,'#230f17',[pt(i?303:274,219),pt(409,234),pt(380,306),pt(344,342),pt(304,359),pt(i?285:247,340)]);
  cutout(g,img,xx,yy,s,chin[i],[i?316:290,255],amount);
 }else if(v===0){
  let shift=-.41*e.ear-.108*e.flick-.046*sin(f*.055+i);
  let P=i?[253,151]:[188,118];
  oval(g,pt(...P),i?14:12,i?11:9,i?'#884320':'#261924');
  cutout(g,img,xx,yy,s,ears[i],P,shift);
  if(!i&&e.ear>.17){
   g.save();g.translate(...pt(...P));g.rotate(shift);
   g.globalAlpha=smooth(e.ear,.17,.72)*.88;
   oval(g,[-2,-7],2.6,3.9,'#ffeecf',.21);
   g.restore()
  }
 }else g.drawImage(img,xx,yy,s,s);
 if(v>=3)return;
 const xxEye=13,yyEye=-8;
 // Preserve the painted iris; lid only covers it in a blink or a recoil.
 if(e.iris>.18){
  const u=smooth(e.iris,.18,.87);
  g.save();g.globalAlpha=u;
  line(g,i?'#ba733b':'#e98c33',5.4,[[8,-9.2],[13,-7],[17,-7.6]]);
  line(g,'#170e19',1.75,[[8.5,-9.1],[12.1,-7],[15.7,-7.1],[18,-8.7]]);
  g.restore()
 }else{
  const look=e.pitch,vigil=e.watch;
  g.fillStyle='#ffbb3e';g.fillRect(xxEye-1,yyEye-.7,3.1,2.2);
  g.fillStyle='#261328';g.fillRect(xxEye+.4,yyEye-1.5+look,1.55,2.3);
  g.fillStyle='#fffdd4';g.fillRect(11.7,yyEye-1.45+look,1.56,1.48);
  if(vigil>.12)line(g,'#23121b',1.1+vigil,[[7.5,-12.2],[13,-10.9+1.6*vigil],[19,-8.3+.87*vigil]])
 }
 // Short bright points shake with the cheek when the lips pull back.
 const start=i?[30,9]:[25,8];
 const deflect=1.3*e.flick+3*e.lag+3*c.stun;
 g.save();
 for(let j=0;j<4;j++){
  const x=start[0]+(j%2)*2,y=start[1]+j*1.8+(v===2?1:0);
  const length=21+6*sin(j*4.2)+3*c.roar;
  g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x-length*.74,y-2+j,x-length-2*e.drag,y-5+4.3*j+deflect);
  g.lineWidth=j%2===0?1.15:.73;g.strokeStyle=i?'#ffedc7ca':'#fff5d2c9';g.stroke()
 }
 g.restore()
}
export function portrait(g,c,cells){
 const {f,head:h,p,i}=c,d=c.face<0?-1:1,turn=Math.max(1-Math.abs(c.face),c.sideLook);
 let open=c.acting.gape>.19?2:c.m>.56?1:0;
 let v=turn>.775?4:turn>.23?(open===2?5:3):open;
 let img=cells[i*3+v%3+(v>=3?6:0)];
 const offsets=[
 [[347,195],[336,186],[344,135],[307,204],[191,194],[308,159]],
 [[373,197],[356,186],[375,143],[312,229],[198,217],[326,190]]
 ][i][v];
 let s=i?116:84,r=[1,1.018,.995,.98,.99,.995][v];s*=r;
 let xx=v===4?-s*.5:13-offsets[0]/512*s,yy=-8-offsets[1]/(v>=3?(i?560:466):512)*s;
 g.save();g.translate(...h);g.scale(v===4?1:d,1);g.rotate(p*(1-turn));
 alignFace(g);
 expression(g,c,img,xx,yy,s,v);
 g.restore()
}
export function hurt(g,c,part){
 g.save();g.globalCompositeOperation='source-atop';
 const {d,f}=c;
 for(const e of c.wounds){
  if(part==='face'&&!['face','neck'].includes(e.to)||part==='limb'&&!['leg','wrist'].includes(e.to))continue;
  let age=f-e.f;
  if(age<1)continue;
  let p=landmark(c,e.to),size=(e.type==='swat'?.59:e.type==='hook'?.75:e.type==='kick'?.91:.96)*smooth(age,0,6);
  if(e.to==='leg')p=blend(c.limbs[0].src,c.limbs[0].knee,.58);
  if(e.to==='face')p=add(p,-d*5,4);
  if(e.to==='crest')p=add(p,0,9);
  if(e.to==='belly')p=add(p,0,-7);
  if(e.to==='wrist')p=blend(c.feet[0],c.limbs[0].wrist,.42);
  g.save();g.translate(...p);g.scale(d*size,size);g.rotate((e.to==='face'?c.p:c.a*.41)+(hash(e.f)-.5)*.86);
  let puncture=e.type==='bite'||e.type==='catch';
  let streaks=puncture?2:e.type==='swat'?2:e.type==='kick'?4:3;
  for(let q=0;q<19;q++){
   let r=hash(q+e.f),v=hash(e.f*9+q);
   oval(g,[(v-.5)*20,(r-.53)*21+4],1.2+3*r,.9+v*2.8,'#6b071644',-.63);
  }
  for(let j=0;j<streaks;j++){
   let x=j*5-7+hash(j*7+e.f)*2.5,y=j*1.9-4+hash(j*3+e.f)*5;
   let trace=puncture?[[x*2,y],[x*2+4,y+4],[x*2+3,y+8]]:[[x+9,y-6-4*hash(j+6)],[x+5,y+2],[x-1,y+6],[x-4,y+9+hash(j+8)*5]];
   line(g,'#570f19',3.3,trace);line(g,'#b60b16',1.95,trace);
   line(g,'#f23c22',1,[trace[0],trace[1]]);
   let q=trace.at(-1),L=(.55+hash(e.f+j)*.45)*min(12,age*.17);
   line(g,'#880b10',1.7,[q,add(q,1,L*.41),add(q,-2,L)]);oval(g,add(q,-2,L),1.7,2,'#a40a10')
  }
  g.restore()
 }
 g.restore()
}
export function rear(g,c){tail(g,c);limb(g,c,c.limbs[3]);limb(g,c,c.limbs[1])}
export function body(g,c,cells){
 torso(g,c);limb(g,c,c.limbs[2]);
 limb(g,c,c.limbs[0]);
 portrait(g,c,cells);
 // When a cat rolls onto its back the heels come past its own shoulder.
 // Preserve the near paw above the mane and let the other paw emerge in turn.
 if(c.roll>.49){
  for(const k of [3,2]){
   if(c.hand[k]<.12||c.pads[k].mode!=='kick')continue;
   let l=c.limbs[k],t=smooth(c.hand[k],.12,.58);
   g.save();
   const p0=blend(l.src,l.knee,.54),p1=blend(l.knee,l.wrist,.5);
   g.beginPath();
   for(let [p,r] of [[p0,16],[l.knee,19],[p1,16],[l.wrist,16],[l.foot,26]]){
    g.moveTo(p[0]+r,p[1]);g.arc(...p,r,0,2*PI)
   }
   g.clip();g.globalAlpha=t;limb(g,c,l);g.restore()
  }
 }
}
// A reaching wrist may occlude a cheek. The whole shoulder may not jump on
// top of the head when the support paw starts to lift.
export function near(g,c){
 if(c.hand[0]<.03||c.lock>.01)return;
 reaching(g,c,0)
}
export function reaching(g,c,id){
 const l=c.limbs[id],k=l.knee,w=l.wrist,f=l.foot;
 const a=blend(k,l.src,.22),b=blend(w,f,.7);
 g.save();g.beginPath();
 for(let [p,r] of [[a,16],[k,17],[blend(k,w,.31),16],[blend(k,w,.65),14],[w,14],[b,18],[f,24]]){
  g.moveTo(p[0]+r,p[1]);g.arc(...p,r,0,tau)
 }
 g.clip();limb(g,c,l);g.restore()
}

