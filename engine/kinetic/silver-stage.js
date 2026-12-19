import {contacts,lastStill} from './silver-index.js?v=20261219_224021_gemini';
import {rowsFor,weary} from './silver-wear.js?v=20261219_224021_gemini';
import {weightTrace,footInk} from './silver-footfall.js?v=20261219_224021_gemini';
import {paintApe,runner,oval,line,poly,handPressure} from './silver-art.js?v=20261219_224021_gemini';
import {R,pose,clips,add,blend,clamp,mix,ramp,win,length,rowAt,lapDistance} from './silver-motion.js?v=20261219_224021_gemini';
const {PI,cos,sin,floor,abs,min,max}=Math;
const rnd=i=>{const x=sin(i*92.151+15.39)*189183;return x-floor(x)};
const colors=['#13272a','#213e3a','#285049','#41715a','#609368','#95ab64'];
function surface(w=512,h=300){
 const s=document.createElement('canvas');s.width=w;s.height=h;return s.getContext('2d');
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(floor(x),floor(y),Math.ceil(w),Math.ceil(h))}
function frond(c,x,y,a,len,col,shade,seed){
 const d=sin(a),rise=cos(a);
 for(let j=0;j<len;j++){
  const u=j/len,xx=x+d*j,yy=y-rise*j+u*u*len*.48;
  const width=(.3+rnd(seed+j%4)*.13)*len*sin(PI*u)*.27;
  rect(c,xx-width,yy,width+1,1.8,col);rect(c,xx,yy,width*.93+1,2,shade);
 }
}
function vegetation(){
 const c=surface(950,288),sky=c.createLinearGradient(0,0,0,255);
 ['#599493','#accbb0','#f2df9c','#8aab8a'].forEach((v,i)=>sky.addColorStop(i/3,v));
 c.fillStyle=sky;c.fillRect(0,0,950,288);
 // Cliff shelves, a distant cataract, and wind-bent crowns. All art is generated
 // once at the same texel density as the actor; the floor stays orthographic.
 for(let j=0;j<3;j++)for(let i=0;i<950;i+=3){
  let y=78+j*43+sin(i*.024+j)*27+sin(i*.083+2*j)*7+sin(i*.006)*32+rnd(i)*4;
  rect(c,i,y,3,250,['#72a69d','#68978d','#487e72'][j]);
  rect(c,i,y,1,50,'#d6dad22b');
  if(i%18===0)for(let b=0;b<7;b++)oval(c,i+12-rnd(19+b*i)*24,y+4-rnd(i+b)*9,12,6,['#85b3a0','#64998a','#488575'][j]);
 }
 for(const x of [161,385,627,901]){
  const y=99+floor(rnd(x)*42);
  for(let i=-27;i<25;i++){
   const top=y+floor(sin(i*.23)*2+rnd(x+i)*3);
   if(abs(i)>18&&rnd(i)>.64)continue;
   rect(c,x+i,top,1,205-top,['#bdd6b5','#abd1bc','#d6e3c2','#96bfad'][floor(rnd(i+x)*4)]);
  }
  for(let j=0;j<5;j++)oval(c,x-32+j*14,204+rnd(j)*4,26,6,'#d6e4c083');
 }
 for(let i=0;i<240;i++){
  const x=rnd(i+665)*950,y=171+rnd(i)*39;
  for(let j=0;j<5;j++)frond(c,x,y+26,(rnd(i*j+43)-.51)*2,18+rnd(j+i)*22,'#487e6b','#649777',i+j);
 }
 for(let i=0;i<11;i++){
  const x=22+i*93,top=36+rnd(i)*25;
  if(i%3===1)continue;
  const w=4+rnd(5*i)*11;
  poly(c,[[x-w,218],[x-3,129],[x-19,0],[x+7,0],[x+3,85],[x+17,207]],'#335e55');
  for(let j=0;j<12;j++)oval(c,x+rnd(i*13+j)*55-31,top-rnd(i*2+j)*42,26,13,'#417362');
 }
 const mist=c.createLinearGradient(0,36,0,236);mist.addColorStop(0,'#67a9971a');mist.addColorStop(.7,'#e9e8bb82');mist.addColorStop(1,'#cadea5ce');c.fillStyle=mist;c.fillRect(0,0,950,240);
 for(let b=0;b<9;b++){
  let x=b*118-25;
  poly(c,[[x,0],[x+12,0],[x-96,218],[x-167,218]],'#fff9c021');
  poly(c,[[x+16,0],[x+21,0],[x-68,218],[x-88,218]],'#fffee823');
 }
 return c.canvas;
}
function verge(clearing=false,chase=false){
 const c=surface(1152,288);
 // Five evenly spaced gaps give the returning charge its own corridor.
 // Trees scroll behind the runner but never cut through the apex pose.
 for(let i=0;i<(chase?5:7);i++){
  const x=chase?(i+.5)*(c.canvas.width-48)/5:64+i*206+(clearing?(i===2?-46:i===3?52:0):0),s=i%2?1:-1;
  const cols=['#244a42','#2b5647','#3f6650','#436c51'];
  for(let j=0;j<53;j++){
   const u=j/53,base=x-25+u*46;
   const tint=cols[j<10?0:j>45?3:j%7===1?2:1];
   for(let y=0;y<233;y+=2)rect(c,base+s*(.14*y+10*sin(y*.023))+(u-.5)*max(0,y-177)*1.33,y,3,2,tint);
  }
  for(let j=0;j<17;j++)oval(c,x-65+153*rnd(j+i*92),rnd(j*7+i*6)*30,33,21,'#264f45');
  for(let j=0;j<5;j++){
    const xx=x-47+rnd(i*42+j)*123;
    for(let y=0;y<32+rnd(i*3+j)*105;y++){
     const x1=xx+3*sin(y*.044+j);rect(c,x1,y,1,1,'#315e4d');
     if(y>22&&y%9===0)frond(c,x1,y,y%2?2.5:-2.6,6,'#37594b','#457757',j+y);
    }
  }
 }
 for(let i=0;i<140;i++){
  const x=rnd(i+777)*1152,y=rnd(i)*17;
  for(let j=0;j<4;j++)frond(c,x,y,(rnd(j+3*i)-.5)*2+PI,12+rnd(i+j)*21,'#1d443c','#305b46',j+i);
 }
 for(let i=0;i<120;i++){
  const x=i*10,r=19+rnd(15*i)*14;
  poly(c,[[x-r,235],[x-r*.6,215],[x,219-r*.4],[x+r*.8,223],[x+r,237]],'#47685a');
  for(let j=0;j<6;j++){
   const k=rnd(i*14+j),l=10+r*k;
   frond(c,x,227,k*2.7-1.35,l,colors[2+j%2],colors[3+j%2],i+j);
  }
 }
 return c.canvas;
}
function bank(){
 const c=surface(768,77);
 for(let x=0;x<768;x++){
  const r=rnd(x),height=3+floor(r*3+sin(x*.16)*1.5);
  rect(c,x,0,1,77,'#1c312e');rect(c,x,1,1,19+10*r,'#35453a');
  rect(c,x,0,1,12+4*sin(x*.25)+4*r,'#755e43');rect(c,x,1,1,height+6,'#ae8b59');
  rect(c,x,0,1,height,'#e3bd77');
  rect(c,x,0,1,1,'#ffdf9c');
 }
 for(let i=0;i<310;i++){
  let x=rnd(3*i)*768,y=10+rnd(7*i)*61,w=4+rnd(i)*19;
  poly(c,[[x-w,y],[x-w*.6,y-w*.32],[x+w*.4,y-w*.4],[x+w,y],[x+w*.6,y+w*.39],[x-w*.45,y+w*.5]],y<21?'#67533e':'#1c2c2a');
  poly(c,[[x-w,y],[x-w*.6,y-w*.32],[x+w*.4,y-w*.4],[x+w*.8,y-w*.18],[x-w*.3,y-w*.13]],y<21?'#947149':'#364537');
 }
 for(let i=0;i<170;i++){
  const x=rnd(33*i)*768;rect(c,x,1+rnd(i)*6,1+rnd(i*11)*9,1,rnd(i)>.4?'#ffdf9e':'#be9058');
  for(let j=0;j<3;j++)frond(c,x,53+rnd(i*6)*28,(rnd(i+j)-.5)*2.7,9+rnd(i*2+j)*36,colors[j],colors[j+1],i+j);
 }
 return c.canvas;
}
// Crossfade the last narrow strip into the first so the tracking camera
// can travel for many laps without a cut or an ever-growing bitmap.
function repeatStrip(image){
 const band=48,w=image.width-band,h=image.height,out=surface(w,h);
 out.drawImage(image,0,0);
 const join=surface(band,h),fade=join.createLinearGradient(0,0,band,0);
 join.drawImage(image,-w,0);join.globalCompositeOperation='destination-in';
 fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
 join.fillStyle=fade;join.fillRect(0,0,band,h);out.drawImage(join.canvas,0,0);
 return out.canvas;
}
function trackLayer(c,tile,x,y){
 const w=tile.width*4;
 for(let start=-((round(x)%w+w)%w);start<1440;start+=w)c.drawImage(tile,start,y,w,tile.height*4)
}
let layers;
function field(c,g,s,deck,paper,treeOffset=204,wide=false){
 if(paper){
  rect(c,0,0,1440,810,'#eaece5');rect(c,0,deck,1440,810,'#cdd4ce');
  for(let i=-4;i<18;i++){let x=i*90-((g.x*s)%90);rect(c,x,deck,1,15,'#818e85')}
  rect(c,0,deck,1440,2,'#828f8b');return
 }
 if(!layers)layers=[repeatStrip(vegetation()),repeatStrip(verge()),bank()];
 c.save();c.imageSmoothingEnabled=false;
 const dx=g.x*s+(g.dolly||0);
 trackLayer(c,layers[0],335+dx*.10,deck-920);
 // Frame the suspended silhouette between the trunks, in the clearing.
 if(wide&&!layers[3])layers[3]=repeatStrip(verge(true));
 // Mist separates the canopy from the moving dark silhouette in
 // the clearing. The layer's value is fixed throughout each take.
 c.globalAlpha=g.trees??1;
 if(g.chase){
   if(!layers[4])layers[4]=repeatStrip(verge(false,true));
   const gap=layers[4].width*4/5;
   trackLayer(c,layers[4],79+dx*gap/g.chase,deck-896);
 }else trackLayer(c,layers[wide?3:1],treeOffset+dx*.36,deck-896);
 c.globalAlpha=1;
 // Falling motes remain behind the silhouette.
 for(let i=0;i<23;i++){
  const x=(rnd(i*9)*3400+28*sin(i+g.f*.012)-dx*.17%1440+1440)%1440,y=(i*331+g.f*.38)%650;
  rect(c,x,y,i%3+2,i%3+2,'#fff5b393');
 }
 // Pan about the projected hip, not the left edge of the canvas.
 // The position of a loaded palm relative to any one grain of soil
 // must not change with magnification, even twenty laps into playback.
 const w=768*s,base=g.baseScale;
 const floorX=base?g.x*s+720*(s/base-1):dx;
 for(let x=-((floorX%w+w)%w);x<1450;x+=w)c.drawImage(layers[2],round(x),deck,Math.ceil(w)+1,77*s);
 c.restore()
}
const round=Math.round;
export function inspectRig(c,g,source){
 const node=(a,color,r)=>{line(c,a,color,r);for(let p of a)oval(c,...p,r*1.45,r*1.45,color)};
 if(source&&g.raw){
   const m=g.raw;for(const j of [0,8])node(m.slice(j,j+8),'#ef5747',1.1);
   node([m[16],m[18],m[17]],'#ef5747',1.25);
 }
 node([g.hip,g.chest,g.head],'#fff9da',1.2);
 for(let j=1;j>=0;j--){
   const color=j?'#61d4fa':'#ffee6a';
   node([...g.arms[j],g.pads[j]],color,1.3);node(g.legs[j],color,1.3);
   if(g.support[j])line(c,[[g.pads[j][0]-8,0],[g.pads[j][0]+8,0]],'#03b37b',2);
   if(g.support[j+2])line(c,[[g.feet[j][0]-6,0],[g.feet[j][0]+9,0]],'#03b37b',2);
 }
 if(g.other){
   const p=g.other;
   node([p.hip,p.chest,p.head],'#f2e7c8',1.05);
   for(let j=1;j>=0;j--){
     const col=j?'#78b9ec':'#f3c370';
     node([...p.legs[j],p.feet[j]],col,1);
     node(p.arms[j],col,1);
     if(p.feet[j][1]>-4.9)line(c,[[p.feet[j][0]-6,0],[p.feet[j][0]+6,0]],'#03b37b',1.6);
   }
   if(g.mouth?g.biting:g.f>=27&&g.f<=(g.claspEnd??107))oval(c,...p.pin,4,4,'#ff7345');
 }
}
const buf=surface(1440,810);
const heavy=['slam','meteor','chain','catch','catch2','catch3'];
const tracks=['run','stop','charge','chain','vault'];
function dust(c,x,f,w,seed){
 if(f<0||f>30)return;
 const t=f/30,age=1-(1-t)**3;
 c.save();
 for(let i=0;i<18;i++){
   const z=rnd(i*76+seed),dir=i%2?-1:1;
   const a=dir*w*(.3+z)*age,y=-w*(.035+z*.1+.32*rnd(i))*sin(t*PI);
   const r=w*(.04+.10*rnd(seed+i))*sin(PI*t)**.58;
   c.globalAlpha=(1-t)*.43;
   oval(c,x+a,y,r*1.56,r,i%2?'#ffe29b':'#d9bc8a',dir*-.18);
   if(i<12){
    c.globalAlpha=(1-t)**.7;
    const h=-w*(.14+z*.35)*4*t*(1-t);
    rect(c,x+a*.77,h,1.2+z*2,1.2+z*2,i%3?'#4a4538':'#dcc478');
   }
 }
 c.restore()
}
function ribbon(c,points,weight,alpha,col){
 if(points.length<3)return;
 const a=[],b=[];
 points.forEach(([x,y],i)=>{
   const p=points[max(0,i-1)],n=points[min(points.length-1,i+1)],d=length(p,n)||1;
   const w=weight*sin(i/(points.length-1)*PI)**.7;
   const dx=(p[1]-n[1])*w/d,dy=(n[0]-p[0])*w/d;
   a.push([x+dx,y+dy]);b.push([x-dx,y-dy])
 });
 c.save();c.globalAlpha=alpha;c.beginPath();
 for(const side of [a,b.reverse()]){
   c.lineTo(...side[0]);
   for(let i=1;i<side.length-1;i++)c.quadraticCurveTo(...side[i],...blend(side[i],side[i+1],.5));
   c.lineTo(...side.at(-1))
 }
 c.fillStyle=col;c.fill();c.restore();
}
// Extend the swept arc, never the chain between the grip and the ankle.
// Use only preceding exposures from the same direction of motion.
function gripTrail(c,g,rows){
 const f=g.f;
 if(g.mouth&&g.id!=='bite'){
   const stroke=(a,b,point,width,key)=>{
     if(f<a+2||f>b+2)return;
     const past=rows.slice(max(a,f-6),min(f,b)+1);
     const pts=past.map(v=>add(point(v),v.x-g.x,0));
     if(pts.length<3)return;
     const normal=[pts.at(-1)[0]-pts.at(-2)[0],pts.at(-1)[1]-pts.at(-2)[1]];
     // Discard the previous arc after a change of direction.
     for(let i=pts.length-2;i>0;i--)if((pts[i][0]-pts[i-1][0])*normal[0]+(pts[i][1]-pts[i-1][1])*normal[1]<0){pts.splice(0,i);break}
     const speed=length(pts[0],pts.at(-1)),alpha=ramp(speed,4,22)*(1-ramp(f,b,b+3));
     ribbon(c,pts,width,alpha*.23,key);ribbon(c,pts,width*.45,alpha*.34,'#ffcc74');
     ribbon(c,pts,width*.11,alpha*.92,'#fff9da');
   };
   if(g.id==='bite2'){
     stroke(29,36,v=>v.mouth,6,'#edaf49');
     stroke(46,61,v=>add(v.head,5,-8),8,'#ffc769');
     stroke(48,83,v=>v.other.hip,9,'#f8ce83');
     stroke(51,83,v=>v.other.chest,7,'#ffd59a');
     stroke(61,82,v=>v.other.legs[0][2],3,'#b9ebff')
   }else if(g.id==='bite3'){
     stroke(27,34,v=>v.pads[0],10,'#ffbb54');stroke(37,47,v=>v.pads[0],7,'#feb752');
     stroke(38,47,v=>v.other.chest,5,'#ffcd86');stroke(65,72,v=>v.mouth,6,'#ffc972')
   }else{
     stroke(32,38,v=>v.other.arms[0][2],2.8,'#ccffff');
     stroke(34,41,v=>add(v.head,-8,-16),6,'#c3dbe1')
   }
   return;
 }
 if(g.mouth){
   const alpha=win(f,31,38,42,47);
   const sweep=rows.slice(max(31,f-7),min(42,f)+1);
   ribbon(c,sweep.map(p=>add(p.head,p.x-g.x,-13)),4,alpha*.31,'#ffeaba');
   ribbon(c,sweep.map(p=>add(p.mouth,p.x-g.x,-5)),1.4,alpha*.7,'#fff1ce');
   return;
 }
 if(g.claspEnd){
   const spin=g.id==='catch3',end=g.landing,start=spin?90:52;
   const flash=win(f,39,54,60,69)*.5+win(f,start,start+7,end-1,end+4);
   const history=rows.slice(max(spin&&f>90?90:36,f-(spin?6:5)),min(f,end)+1);
   if(flash)for(let [i,k] of ['hip','chest','head'].entries()){
     const path=history.map(p=>add(p.other[k],p.x-g.x,0));
     ribbon(c,path,[5,10,6][i],flash*.24,'#ffd395');
     ribbon(c,path,[.85,1.76,1.2][i],flash*.8,'#fff7d4');
   }
   return
 }
 const a=win(f,40,56,65,71)*.47+win(f,87,97,101,105);
 if(!a)return;
 const start=max(f-6,f>80?86:37),stop=min(102,f);
 const sweep=rows.slice(start,stop+1);
 for(let [j,part] of ['hip','chest'].entries()){
   const path=sweep.map(p=>add(p.other[part],p.x-g.x,0));
   ribbon(c,path,j?9:6,.19*a,j?'#fff5ca':'#c6e1d0');
   ribbon(c,path.map(([x,y],k)=>[x+(j?9:-9)*sin(PI*k/path.length),y-1]),j?1.85:1.15,.69*a,'#fff5ce');
 }
}
function echo(c,g,s,boost,rows){
 const {id,f,x}=g;
 if(g.action){
   const {hit,t}=g.action;
   if(t< -7||t>=5)return;
   const j=id==='rake'?1:0,body=id==='ram';
   const history=rows.slice(max(f-7,hit-8),min(hit,f)+1).map(p=>boost?reach(p,s):p);
   const intensity=win(t,-7,-2,0,5);
   const sweep=history.map(p=>add(body?p.arms[0][0]:p.pads[j],p.x-x,0));
   const arm=history.map(p=>add(body?p.hip:blend(p.pads[j],p.arms[j][1],.41),p.x-x,0));
   ribbon(c,sweep,body?14:9,intensity*.27,'#ffb047');
   ribbon(c,sweep.map(p=>add(p,-1,-2)),1.61,intensity*.9,'#fff4c4');
   ribbon(c,arm,body?4.8:2.5,intensity*.58,'#ffc475');
   ribbon(c,arm.map(p=>add(p,0,3)),.83,intensity*.85,'#fff3c7');
   return;
 }
 if(g.other)return;
 if((id==='meteor'||g.slam)&&f>=s.hit-9&&f<s.hit+5){
   // Turn at the summit. The two paths are sampled separately and stop
   // at the first impact. Nothing tracks the wrists back up through a hit.
   for(let j=1;j>=0;j--){
     const sweep=rows.slice(max(s.hit-(g.slam?10:13),f-7),min(s.hit,f)+1);
     const path=sweep.map(r=>add((g.slam&&boost?reach(r,s):r).pads[j],r.x-x,0));
     const alpha=win(f,s.hit-9,s.hit-3,s.hit,s.hit+5)*(j?.55:1);
     ribbon(c,path,10,alpha*.28,'#f5ac49');
     ribbon(c,path.map(p=>add(p,4,-3)),2.1,alpha*.8,'#fff3cd');
     ribbon(c,path.map(p=>add(p,-7,2)),.92,alpha*.56,'#ffe098');
   }
 }else if(s.hit&&f>=s.hit-7&&f<=s.hit+4&&id!=='ram'){
   const j=id==='rake'?1:0;
   const src=rows.slice(max(0,f-7),f+1).map(u=>add(u.pads[j],u.x-x,0));
   const alpha=win(f,s.hit-7,s.hit-2,s.hit,s.hit+5);
   ribbon(c,src,7,alpha*.36,'#faae41');
   ribbon(c,src.map(a=>add(a,-4,-4)),2,alpha*.87,'#fff6c3');
 }
 if(tracks.includes(id)||id==='leap'){
  const delta=x-(rowAt(rows,f-1)||g).x;
  if(delta<3.8)return;
  const history=[];
  for(let k=f-12;k<=f;k++){const p=rowAt(rows,k);if(p)history.push(p)}
  for(let i=0;i<3;i++){
    const points=history.map(u=>add(i===0?u.head:i===1?u.hip:u.chest,u.x-x-4,(-12+i*16)));
    ribbon(c,points,i===1?2.4:.8,.35,'#fffccd');
  }
 }
}
// A short paired snap leaves the mouth and caught wrist visible.
function jawSnap(c,g,t){
 if(t>9)return;
 const u=t/10,fade=(1-u)**1.4,d=1-(1-u)**2;
 c.save();c.translate(...g.mouth);c.rotate(g.yaw);
 for(const side of [-1,1]){
   const a=side*(1.2+.23*d);
   const path=Array.from({length:11},(_,i)=>{
     const k=i/10-.5;
     return [(8+12*d)*cos(a+k*1.46),(6+13*d)*sin(a+k*1.46)]
   });
   ribbon(c,path,1.52*fade,.93*fade,'#ffe78a');
   for(let i=0;i<5;i++){
     const dir=a+(i-2)*.37,len=8+(5+16*d)*rnd(i+side*15);
     line(c,[[len*cos(dir),len*sin(dir)],[(len+8*fade)*cos(dir),(len+8*fade)*sin(dir)]],
         i%2?'#fffbe7':'#ffb554',(.63+rnd(i))*fade)
   }
 }
 c.restore();
}
function shock(c,x,y,t,ground){
 if(t<0||t>18)return;
 const u=t/18,spread=1-(1-u)**3;
 c.save();c.translate(x,y);
 c.globalAlpha=1-u;
 for(let i=0;i<21;i++){
  const a=ground?-PI*rnd(i+.5):PI*2*rnd(i+.5),d=15+56*rnd(i),r=(.65+spread)*d;
  const d0=max(0,r-28*(1-u)**1.3),dir=[cos(a),sin(a)*(ground?.59:1)];
  line(c,[[dir[0]*d0,dir[1]*d0],[dir[0]*r,dir[1]*r]],i%3?'#fff8cc':'#f8ad30',(.48+1.27*rnd(i*9))*(1-u))
 }
 for(let j=0;j<2;j++){
   const size=10+spread*(j?92:66);
   c.globalAlpha=(1-u)**1.5;
   c.beginPath();c.ellipse(0,0,size,size*(ground?.12:.85),0,0,PI*2);
   c.lineWidth=(j?1.2:3)*(1-u);c.strokeStyle=j?'#fffce4':'#ffba4d';c.stroke()
 }
 c.restore()
}
function lensWarp(c,x,y,r,t){
 if(t<0||t>5)return;
 buf.clearRect(0,0,1440,810);buf.drawImage(c.canvas,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);
 const k=.29*(1-t/6)**2;
 for(let i=0;i<9;i++){
  const d=r*(1-i/10),p=1+k*(i+1)/9;
  c.save();c.beginPath();c.arc(x,y,d,0,PI*2);c.clip();
  c.drawImage(buf.canvas,x-d/p,y-d/p,d*2/p,d*2/p,x-d,y-d,2*d,2*d);c.restore()
 }
 c.restore()
}
import {contactBall,bagArt,padShock} from './silver-bag.js?v=20261219_224021_gemini';
import {breath,details,heave} from './silver-life.js?v=20261219_224021_gemini';
import {reach,smear,velocity,splinter} from './silver-fx.js?v=20261219_224021_gemini';
export function frame(c,s,f,opts={}){
 const {id}=s,rows=rowsFor(s,opts.tired);
 const trial=opts.trial>=0&&id==='walk'?pose(id,f,opts.trial):null;
 const base=trial?(opts.tired?weary(trial,s):trial):rows[f];
 const beats=contacts[id],active=beats?.findLast(a=>f>=a.at-6)??beats?.[0],kind=active?.type;
 const fx=!!opts.fx&&!opts.bones,contact=active?.at??s.hit??-200,t=f-contact;
 const hard=heavy.includes(id)||kind==='floor'||kind==='body',jaw=kind==='jaw'||id==='bite';
 const down=kind==='seat'||kind==='body'||kind==='floor'||kind==='settle',strikeFrame=rows[contact];
 const end=s.end,quiet=id==='spent';
 const groundX=active?.x??(kind==='body'?34:kind==='seat'?-2:0);
 const easeIn=end?ramp(f,end.hit+4,end.still-4):0;
 const reverseLean=base.supine||0;
 const boost=(opts.boost??fx)&&!opts.bones,warp=(opts.warp??fx)&&!opts.bones;
 const g=boost?reach(base,s):base,ink=hard&&fx&&t===2;
 const strike=!s.hit?null:kind==='fist'?add(strikeFrame.pads[0],strikeFrame.x-g.x,0):
    kind==='floor'||kind==='settle'?add(strikeFrame.other.chest,strikeFrame.x-g.x,7):
    down?[strikeFrame.x-g.x+groundX,0]:g.mouth?add(rows[contact].mouth,rows[contact].x-g.x,0):g.other?[rows[contact].other.chest[0]+rows[contact].x-g.x,0]:null;
 const bag=g.action?contactBall(g,rows):null;
 // A descending fist travels through a long arc. Fix the pull of the
 // speed lines to the final impact site during those last five frames.
 const soil=g.slam&&rows[contact];
 const focus=soil?[(soil.pads[0][0]+soil.pads[1][0])*.5+soil.x-g.x,-1]:null;
 const ground=hard||down,loc=active?strike:bag?bag.loc:g.other?strike:focus?focus:ground?[(g.pads[0][0]+g.pads[1][0])*.5,-1]:g.pads[id==='rake'?1:0];
 const scales={walk:4.43,run:4.15,charge:3.88,stop:4.1,idle:4.58,beat:3.7,bluff:4.1,swipe:4.16,rake:4.12,ram:4.22,scoop:3.82,slam:3.37,jump:3.13,leap:3.37,meteor:2.51,catch:3.49,brace:4.3,recoil:4.22,rest:4.6,chain:3.36};
 const zoom=fx&&beats?1+beats.reduce((sum,a)=>sum+(a.type==='settle'?0:.039*win(f-a.at,-13,-3,0,10)),0):
   fx&&s.hit?1+.046*win(t,-25,-4,0,7)+.027*win(t,3,12,14,35):1;
 // Pull out before the push and lead the descent back to the ground.
 // Keep the wide arc visible even on the narrow phone layout.
 const rise=id==='vault'?win(f,84,109,127,145):g.air?win(f,g.air.a-20,g.air.a+5,g.air.b-9,g.air.b+9):0;
 const drop=id==='slam'||id==='chain';
 const pull=drop?win(t,-36,-16,-8,10):0;
 const responseZoom=id==='brace'?1+.062*win(f,11,36,52,90):
   id==='bluff'?1-.057*win(f,19,35,42,57)+.034*win(f,52,65,76,104):1;
 const reverse=id==='catch2',wheel=id==='catch3';
 const pullOut=wheel?win(f,80,99,168,184):reverse?win(f,45,61,77,89):0;
 const focal=end?mix(...end.zoom,easeIn):reverse?mix(3.74,2.75,pullOut):wheel?mix(3.52,2.16,pullOut)-.6*win(f,170,186,283,326):
    id==='bite2'?3.8-1.37*win(f,34,58,72,92)-.42*win(f,68,87,168,228):
    id==='bite3'?3.48-.37*win(f,9,23,33,41)+.68*win(f,51,69,99,122):
    id==='miss'?3.83+.47*win(f,19,31,38,56)-.24*win(f,39,52,75,99):id==='death'?3.92+1.01*ramp(f,53,105):id==='down'?5.18:
    id==='rise'?5.18-1.26*ramp(f,16,77):id==='fall'?3.92+1.26*ramp(f,50,91):
    id==='haunch'?3.9:id==='bite'?3.73+.53*win(f,20,37,60,85):id==='vault'?mix(3.88,3.11,rise):
    drop?mix(id==='chain'?3.88:4.03,3.06,pull):id==='meteor'?mix(3.91,2.64,rise):id==='jump'?mix(4.12,3.17,rise):
    id==='leap'?mix(3.98,3.42,rise):(scales[id]||4)*responseZoom;
 const z=focal*zoom*(id==='catch'?1+.052*win(f,34,71,80,99):1);
 const jiggle=fx&&t>=0&&t<16?(quiet?3:kind==='settle'?3:hard?19:10)*sin(1.64*t+.5)*Math.exp(-t*.19):0;
 const lead=end?mix(...end.lead,ramp(f,12,end.hit+19)):reverse?72-146*win(f,49,78,176,226):
   wheel?72-65*win(f,77,101,158,179)+58*win(f,160,185,277,331):
   id==='bite2'?57-137*win(f,44,78,174,232)-g.x*.8:
   id==='bite3'?65-.18*g.x+25*win(f,40,74,110,141):
   id==='miss'?68-.2*g.x+13*win(f,28,44,71,103):
   id==='death'?18+2*ramp(f,31,85):id==='down'?33:id==='fall'?18+15*ramp(f,35,92):id==='rise'?33-15*ramp(f,19,106):
   id==='bite'?77-.61*g.x:id==='vault'?46:bag?50-.78*g.x+(id==='swipe'?9:0)+8*win(t,-6,5,12,35):id==='catch'?73+12*win(f,30,55,157,214)-40*win(f,55,79,81,106):id==='leap'?46:id==='walk'?18:id==='slam'?18+7*win(t,-13,1,8,33):id==='charge'||id==='chain'?38:id==='beat'?12:18;
 const lap=lapDistance(rows),cycles=lap?(opts.lap||0):0;
 const chase=id==='chain'?win(f,0,8,196,226):1;
 const rear=tracks.includes(id)||id==='leap'?chase*(g.x-(rowAt(rows,f-6)||rows[0]).x):0;
 const sweepX=id==='skid'?1.7*(g.x-77):id==='backfall'?1.58*(g.x+34):id==='twist'?g.x:0;
 const plan=end?sweepX+(g.x-rows[max(0,f-7)].x)*1.28:id==='vault'?-38+166*(g.x/lap-ramp(f,138,207)):id==='bluff'?2.63*g.x-43*win(f,0,19,35,69):id==='brace'?g.x*3.2:
   id==='recoil'?2.15*(g.x-lap*ramp(f,55,128)):id==='chain'?-18+74*(clamp(g.x/lap)-ramp(f,183,232)):
   id==='charge'?-34+105*(g.x/lap-ramp(f,108,152)):
   id==='stop'?-33*cos(2*PI*(f+35)/s.n):
   id==='leap'?-38+211*(g.x/lap-ramp(f,70,132)):
   id==='meteor'?-68+189*(g.x/lap-ramp(f,79,141)):
   lap?-(id==='run'?30:48)*cos(2*PI*f/s.n):0;
 const floorFraming=end?1.12*ramp(f,end.hit-3,end.still-8):id==='death'?1.12*ramp(f,51,99):id==='fall'?ramp(f,49,96):id==='down'?1:id==='rise'?1-ramp(f,14,72):0;
 const centre=round(720-lead*z+plan+rear*.68+(ground||kind==='fist'?0:jiggle*cos(bag?.a||0)));
 const weight=fx?weightTrace(rows,g):{offset:0,traces:[]};
 const deck=round(655-55*floorFraming+weight.offset+(id==='meteor'?36:6)*rise+(ground||kind==='fist'?jiggle:bag?jiggle*sin(bag.a):0));
 c.save();c.setTransform(1,0,0,1,0,0);
 const travel=g.x+cycles*lap;
 // Keep the parallax integrator independent from the lens. Otherwise
 // a zoom multiplies every past lap and the forest races backwards.
 const baseScale=end?end.zoom[0]:id==='vault'?3.88:id==='chain'?3.88:id==='leap'?3.98:id==='meteor'?3.91:
   id==='catch'?3.49:id==='jump'?4.12:id==='slam'?4.03:g.response?scales[id]:0;
 field(c,{x:travel-(centre-720)/z,f:end?min(f,end.still):id==='death'?min(f,lastStill):f+cycles*s.n,baseScale,
   trees:reverse||wheel||g.mouth?.53:id==='leap'||id==='vault'||id==='meteor'?.48:id==='charge'||id==='stop'?.73:1,
   chase:id==='chain'||id==='charge'?lap*3.88:0,dolly:baseScale?(baseScale-z)*travel:0},
   z,deck,opts.paper,bag?1440:id==='vault'?1460:g.air?(id==='jump'?1538:1460):g.other?1264:id==='slam'?1460:g.response?1482:204,
   !!bag||id==='vault'||id==='leap'||id==='meteor'||id==='slam'||!!g.response);
 c.translate(centre,deck);c.scale(z,z);
 const flight=g.hang||0;
 if(g.air){
   const spread=id==='leap'?12:0;
   const x=19-flight*(id==='leap'?7:17);
   c.save();
   c.globalAlpha=1-.59*flight;
   oval(c,x,1,79+spread-13*flight,4.6+2*flight,'#37241566');
   oval(c,x,1,52+spread-18*flight,2.63,'#38221a3a');
   c.restore();
 }else oval(c,25-40*reverseLean,1,78-flight*22,4.6,'#37241566');
 if(g.floorPose||id==='haunch'){
   c.save();c.globalAlpha=id==='haunch'?win(f,42,46,78,94):g.floorPose;
   oval(c,id==='haunch'?-2:21-42*reverseLean,1.2,id==='haunch'?26:69,3.85,'#25171596');
   oval(c,0,.1,27,2.08,'#130f19b9');c.restore();
 }
 if(g.other){
   const p=g.other,center=(p.hip[0]+p.chest[0])*.5,alt=clamp((-p.hip[1]-8)/103);
   c.save();c.globalAlpha=.84-.52*alt;
   oval(c,center,1.35,58-27*alt,3.4+alt,'#271c177d');
   for(let j=0;j<2;j++){
     const toe=p.feet[j],a=p.legs[j][2];
     c.globalAlpha=.7*(1-ramp(-toe[1],5,19));
     oval(c,(toe[0]+a[0])*.5,.2,12,1.68,'#1b151096');
   }
   c.globalAlpha=1-ramp(-p.chest[1],7,25);
   oval(c,p.chest[0]-8,.2,32,1.95,'#201a14a3');
   if(id==='catch'&&f>150){
     const palm=p.arms[1][2];
     c.globalAlpha=.87*win(f,156,162,167,173);
     oval(c,palm[0],.2,8,1.45,'#211a15ae');
   }
   c.restore();
 }
 for(const p of [...g.pads,...g.feet]){
   if(g.action){
     // The heel lifts before the toes, so the dark patch travels along
     // the sole and narrows. A swinging glove loses its shadow gradually.
     const foot=g.feet.indexOf(p);
     const roll=foot<0?0:clamp(g.toe[foot]/18,-.55,1);
     const up=foot<0?-p[1]-4:-p[1]-8-4.85*max(0,roll);
     const load=1-ramp(up,0,foot<0?18:12);
     const x=p[0]+(foot<0?0:5+roll*9);
     const wide=foot<0?11.5:16.9-6*abs(roll);
     if(load){
       c.save();c.globalAlpha=.75*load;
       oval(c,x,.23,wide+3*(1-load),1.95,'#271f1987');
       c.globalAlpha=load*load;
       oval(c,x,.08,wide*.8,1.09,'#1d1613a6');c.restore()
     }
   }else if(g.air||drop||g.response){
     const foot=g.feet.includes(p);
     const h=-p[1]-(foot?8:4);
     c.save();c.globalAlpha=1-ramp(h,0,27);
     oval(c,p[0]+(foot?5:0),.25,foot?16:12,1.6,'#1b1b1d99');
     c.restore();
   }else if((id==='idle'||id==='rest')&&g.pads.includes(p)){
     const load=handPressure(g,g.pads.indexOf(p));
     c.save();c.globalAlpha=.52+.48*load;
     oval(c,p[0],.34,10.7+3.6*load,1.37+.66*load,'#201913b3');
     oval(c,p[0],.12,6.7+2.1*load,.97,'#120f18eb');c.restore()
   }else if(p[1]>-12)oval(c,p[0],.25,12,1.6,'#1b1b1d99');
 }
 if(fx&&s.hit&&kind!=='settle'&&!quiet)velocity(c,loc,jaw?t*1.8:t,ground,hard);
 if(fx&&soil)heave(c,g,soil,t);
 if(boost&&g.other)gripTrail(c,g,rows);
 if(boost&&down&&!g.other&&t>=-6&&t<=1){
   const sweep=rows.slice(max(0,f-6),min(contact,f)+1);
   for(const key of ['hip','head','chest']){
     const seat=kind==='seat',dx=seat?(key==='hip'?28:key==='head'?29:40):key==='hip'?20:14;
     const path=sweep.map(a=>add(a[key],a.x-g.x-dx*(1-2*(a.supine||0)),seat&&key==='head'?-20:-9));
     ribbon(c,path,seat?3.4:6,seat?.16:.24,'#f5cf87');ribbon(c,path,seat?.87:1.2,seat?.52:.65,'#fff6d9')
   }
 }
 if(fx){
   if(!beats)smear(c,g,s,rows,boost);
   echo(c,g,s,boost,rows);footInk(c,weight.traces);
   for(let i=id==='run'||id==='stop'||(id==='chain'&&cycles)?f-21:max(1,f-21);i<=f;i++){
     const a=rowAt(rows,i),prev=rowAt(rows,i-1);
     for(let j=0;j<4;j++)if(a.support[j]&&!prev.support[j]&&id!=='walk'){
       const width=a.slam?(i===s.hit?31:9):tracks.includes(id)?23:g.air?(i===g.air.b?34:j<2?18:21):11;
       dust(c,(j<2?a.pads[j][0]:a.feet[j-2][0])+a.x-g.x,f-i,width,a.f+(a.action?j*41:g.air||a.slam?j:0));
     }
   }
 }
 if(bag&&opts.target!==false)bagArt(c,bag,opts.bones);
 if(g.other&&!g.foreground)runner(c,g.other,ink?'#201e21':null);
 paintApe(c,opts.bare||id==='catch'||id==='beat'?{...g,bare:true}:g,ink?'ink':'full');
 if(g.foreground){
   c.save();
   const p=g.other;
   // Thin, warm reflected light separates the turning body from dark fur.
   line(c,[p.base,p.legs[0][1],p.hip,p.chest],'#f7e6bcaa',12);
   line(c,[p.hip,p.chest],'#ffebc4a6',16);oval(c,...p.head,13.2,13.2,'#ffebc499');
   c.restore();
   runner(c,g.other);
   paintApe(c,g,'finger');
 }
 if(g.mouth&&(id==='bite'&&f>=32&&f<72||id==='bite2'&&f>=28&&f<61||id==='bite3'&&f>=57&&f<=101)){
   // The forearm comes in front of the chin. The last few pixels of
   // the hand remain behind the near lip from capture until release.
   const [a,b,d]=g.other.arms[0];
   c.save();line(c,[a,b,blend(d,b,.18*(id==='bite'?win(f,37,42,62,68):g.biting?1:0))],'#17202b',8.1);c.restore();
 }
 if(fx){
   if(soil)heave(c,g,soil,t,true);
   breath(c,g,s,rows,cycles);details(c,g,s,rows)
 }
 if(opts.bones)inspectRig(c,g,true);
 if((fx||warp)&&s.hit&&t>=0&&t<31){
   const a=boost?reach(rows[contact],s):rows[contact],loc0=active?loc:bag?bag.loc:a.mouth?a.mouth:a.other?[a.other.chest[0],0]:ground?[(a.pads[0][0]+a.pads[1][0])*.5,-1]:a.pads[id==='rake'?1:0];
   const x=loc0[0]+(bag||active?0:a.x-g.x),y=loc0[1];
   if(fx){
     if(hard&&!soil)dust(c,x,t,93,10);
     if(jaw)jawSnap(c,g,t);
     else if(kind==='seat'||kind==='settle')dust(c,x,t,quiet?18:kind==='settle'?25:47,88);
     else if(kind==='fist'){shock(c,x,y,t*1.6,false)}
     else if(bag)padShock(c,bag,rows[contact].action.id);
     else{shock(c,x,y,t,ground);splinter(c,[x,y],t,ground)}
   }
   if(warp&&kind!=='settle')lensWarp(c,centre+z*x,deck+z*y,z*(jaw?32:kind==='fist'?46:quiet?32:kind==='seat'?55:83),t)
 }
 c.restore();
 return {g,centre,deck,z,bag,weight,kind,contact,loc}
}
