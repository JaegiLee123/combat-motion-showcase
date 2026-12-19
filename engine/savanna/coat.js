import {pelt} from './pelt.js?v=20261219_224021_gemini';
import {face} from './portrait.js?v=20261219_224021_gemini';
import {clip,dist,pt,lerp,mix,sin,cos,atan2,PI,TAU} from './move.js?v=20261219_224021_gemini';
const ink='#1f151d',brown='#68371e',burn='#955329',warm='#c17731',gold='#e5a049',sun='#ffc96a',cream='#f3d5a1',white='#fff4d6';
export function fill(g,c,P){
 g.beginPath();g.moveTo(...P[0]);for(let i=1;i<P.length;i++)g.lineTo(...P[i]);g.closePath();g.fillStyle=c;g.fill()
}
export function oval(g,c,a,x,y=x,r=0){
 g.fillStyle=c;g.beginPath();g.ellipse(...a,x,y,r,0,TAU);g.fill()
}
export function line(g,c,w,points){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.stroke();
}
function seam(g,a,b,r,h,c){
 const d=dist(a,b)+.0001,nx=(a[1]-b[1])/d,ny=(b[0]-a[0])/d;
 fill(g,c,[pt(a,nx*r,ny*r),pt(b,nx*h,ny*h),pt(b,-nx*h,-ny*h),pt(a,-nx*r,-ny*r)]);
 oval(g,c,a,r);oval(g,c,b,h)
}
function spot(g,p,r=1,t=0){
 oval(g,'#542d1e9f',p,r*1.19,1.04*r,t);
 oval(g,'#25181a',p,r,.88*r,t);
 g.fillStyle='#29191c';g.fillRect(p[0]-.55*r,p[1]-.68*r,r*1.48,r*1.31)
}
function mark(g,a,b,r,w=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.max(1,dist(a,b));
 const nx=-dy/l,ny=dx/l;
 for(let i=0;i<4;i++){
  let p=lerp(a,b,.10+i*.24),o=(i%2?1:-1)*r*.4;
  spot(g,pt(p,nx*o,ny*o),w*(i===3?.61:1),atan2(dy,dx))
 }
}
function leg(g,C,i){
 const [a,b,c,p]=C.legs[i],near=i%2!==0,front=i>=2,color=near?gold:burn,d=C.dir;
 const top=front?6.3:8.1,r=front?3.55:4.75,w=front?1.78:2;
 for(let k=0;k<2;k++){
  const t=k?0:.60;
  seam(g,a,b,top+t,r+t,k?(near?warm:brown):ink);
  seam(g,b,c,r+t,w+t,k?color:ink);
  seam(g,c,p,w+t,1.65+t,k?(near?cream:burn):ink);
  oval(g,k?(near?cream:warm):ink,pt(p,.75*d,0),3.7+t,1.82+t);
 }
 seam(g,pt(a,-d*.7,-.55),lerp(a,b,.79),top*.78,r*.81,color);
 if(near){
  seam(g,pt(b,-.4,-.4),pt(c,-.4,-.3),r*.53,1.12,sun);
  seam(g,pt(a,d*1.2,-1),lerp(a,b,.66),top*.38,r*.64,sun);
 }
 if(near){
  pelt(g,a,b,top*1.83,0,.88);pelt(g,b,c,r*1.75,1,.92);
  seam(g,pt(a,-d*1.6,-1),lerp(a,b,.55),top*.31,r*.41,'#ffd68444');
  seam(g,lerp(p,c,.68),lerp(p,c,.04),1.02,1.38,'#ffe2af')
 }
 mark(g,a,b,top,1.08);mark(g,b,c,r,.84);
 for(let j=0;j<5;j++){
  const u=j*.139+.04;
  spot(g,pt(lerp(a,b,u),d*(j%2?1:-1)*top*(.66-u*.33),.3*cos(j*9)),.72+(j%2)*.19,j*.34)
 }
 line(g,near?brown:ink,.55,[pt(p,1*d,-.58),pt(p,1.6*d,1.3)]);
 line(g,near?brown:ink,.5,[pt(p,2.3*d,-.55),pt(p,2.9*d,1.2)]);
}
function drawCoat(g,C,pass='all'){
 let A=C.hip,W=C.waist,B=C.shoulder,N=C.head,H=pt(N,-C.D*5,2),d=C.dir;
 g.lineJoin=g.lineCap='round';
 if(pass!=='near'){
  let last=A;
  for(let i=0;i<C.tail.length;i++){
   const p=C.tail[i],r=2.54-.048*i,ring=i>11&&(i%3===1||i%3===2);
   seam(g,last,p,r+.58,r+.55,ink);seam(g,last,p,r,r-.04,i>=20?white:ring?ink:i<11?warm:cream);
   if(i<11&&!(i%2))spot(g,lerp(last,p,.5),.82);last=p;
  }
  leg(g,C,0);leg(g,C,2);
  for(let k=0;k<2;k++){
   const q=k?0:1.08;
   seam(g,A,W,10.6+q,8.7+q,k?gold:ink);seam(g,W,B,8.75+q,12.94+q,k?gold:ink);
   seam(g,B,H,10.2+q,8.3+q,k?warm:ink);
  }
  const a=pt(A,0,4),b=pt(B,0,6);
  seam(g,a,pt(W,0,3.16),6.24,5.3,warm);
  seam(g,pt(W,0,3.16),b,5.3,6.67,warm);
  seam(g,pt(W,0,6.5),pt(B,0,9.07),1.98,3.52,cream);
  seam(g,pt(B,d*5,6),pt(H,d*4.33,3.52),5.8,4.04,cream);
  seam(g,pt(A,0,-5.9),pt(W,0,-4.99),3.26,2.6,sun);
  seam(g,pt(W,0,-4.99),pt(B,0,-7.04),2.6,4.42,sun);
  pelt(g,A,W,18.5,2,.91);pelt(g,W,B,20.4,2,.93);pelt(g,B,H,16,2,.94);
  for(let i=0;i<13;i++){
   const u=i/12,p=u<.5?lerp(A,W,u*2):lerp(W,B,2*u-1);
   for(let j=0;j<4;j++){
    let v=(j-1.68)*(4.15+cos(u*TAU)*.67)+1.06*sin(i*7+j*3);
    let q=pt(p,C.D*((j%2)*1.63+1.08*sin(i*2.64+j)),v);
    if(absValue(C.D)<.53&&i%2)continue;
    spot(g,q,1.07+.37*cos(i*4+j*2),i*.7);
    if((i+j)%3===0)spot(g,pt(q,1.29*d,-1.4),.48,.2);
   }
  }
  for(let i=0;i<7;i++)spot(g,pt(lerp(B,H,i/7),d*(i%2?2:-2),-1.64),1);
  if(pass==='back')return;
 }
 leg(g,C,1);leg(g,C,3);face(g,C)
}
const absValue=Math.abs;

export function drawCat(g,C,pass="all"){
 g.save();g.translate(C.cx,-C.y);g.scale(C.scale,C.scale);g.translate(-C.cx,C.y);drawCoat(g,C,pass);g.restore()
}