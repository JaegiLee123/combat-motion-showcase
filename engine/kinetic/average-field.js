// A seamless pixel clearing. Distant trunks, leaf silhouettes and the
// contact strip all run off absolute scene travel, never wall time.
const {PI,sin,cos,round,floor}=Math;
const W=720,H=240;
function tile(h,seed,draw){
 const a=document.createElement('canvas');a.width=W;a.height=h;
 const c=a.getContext('2d');
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
 const poly=(p,col)=>{c.fillStyle=col;c.beginPath();for(const [x,y]of p)c.lineTo(round(x),round(y));c.closePath();c.fill()};
 function crown(x,y,w,h,col){
   for(let i=0;i<16;i++){
     const dx=(r()-.5)*w,dy=(r()-.5)*h;
     box(x+dx,y+dy,w*(.12+r()*.29),h*(.14+r()*.23),col);
   }
 }
 draw(c,r,box,poly,crown);return a
}
function sky(){
 return tile(H,337,(c,r,b,p,t)=>{
   const g=c.createLinearGradient(0,0,0,220);
   for(const [f,col]of [[0,'#577d79'],[.46,'#bdd2a5'],[.74,'#ffdf98'],[1,'#de9961']])g.addColorStop(f,col);
   b(0,0,W,H,g);
   for(let i=0;i<120;i++)b(r()*W,52+r()*100,14+r()*77,1+r()*3,'#f8ffcc2a');
   for(let i=0;i<3;i++){
     const ink=['#aec198','#85a88e','#5c887b'][i];
     for(let x=-10;x<W+20;x+=4){
       const y=136+28*i+14*sin(x*.05+i*4)+10*cos(x*.024+i*3)+r()*7;
       b(x,y,5,129,ink);t(x,y,12,13,ink)
     }
   }
   for(let i=0;i<50;i++){
     const x=r()*W,w=1+7*r(),h=10+r()*62;
     const ink=i%3===0?'#45716e52':'#315e652c';
     b(x,h,w,H,ink);
     p([[x,h+84],[x+w,h+68],[x+29,h+55],[x+w,h+74]],ink)
   }
   for(let x=-10;x<W+15;x+=11)t(x,216-12*r(),24,15,'#315d5c');
 })
}
function trees(){
 return tile(H,30393,(c,r,b,p,t)=>{
   for(let j=0;j<11;j++){
     const x=j*69+9*r(),w=j%3?10+8*r():26,h=218+r()*17,d=(r()-.5)*43;
     const ink=j%3?'#274b49':'#203b3d';
     const a=[[x-11,h],[x+1,h-30],[x+5+d*.4,91],[x+d,0],[x+w+d,0],[x+w*.8+d*.4,91],[x+w*.6,h-29],[x+w+7,h]];
     p(a,ink);
     p([[x+1,h-11],[x+3+d*.4,92],[x+d,0],[x+d+w*.34,0],[x+8+d*.4,95]],'#55816a');
     for(let k=0;k<13;k++){
       const u=r(),y=183*u;
       b(x+d*(1-u)+w*(.3+.35*r()),y,1+r()*2,6+r()*31,'#86a47733')
     }
     const s=j%2?1:-1,y=36+r()*63;
     p([[x+d*.5+8,y+33],[x+d*.5+4,y+14],[x+s*42,y-3],[x+s*65,y-42],[x+s*54,y-2]],ink);
     for(let m=0;m<3;m++){
       const u=x-28+r()*58,v=y-21+r()*18;
       b(u,0,1,v+36,ink);for(let n=0;n<9;n++)b(u-(n%2)*2,v+4*n,3,3,ink)
     }
   }
   for(let i=0;i<142;i++){
     const x=r()*W,y=r()*69-5;
     t(x,y,42,25,'#294c48');t(x,y-11,32,24,'#19393a');
     if(i%2)t(x-13,y+9,14,7,'#547b59')
   }
   for(let x=-15;x<W+20;x+=6){
     const y=219+7*sin(x*.07)-r()*6;
     t(x,y,16,10,'#143b38');
     for(let k=0;k<8;k++){
       const d=r()-.5,h=6+r()*21,ink=['#255646','#315f48','#6e8e50','#123934'][k%4];
       p([[x,y+6],[x+d*29,y+6-h*.68],[x+d*53,y-h],[x+d*36,y-h*.54]],ink);
     }
     b(x,y+4,9,43,'#143531')
   }
 })
}
function earth(){
 return tile(130,457,(c,r,b,p)=>{
   const g=c.createLinearGradient(0,0,0,130);
   g.addColorStop(0,'#b67e49');g.addColorStop(.28,'#82503a');g.addColorStop(1,'#282b2c');
   b(0,0,W,130,g);
   for(let i=0;i<800;i++){
     const x=r()*W,y=r()*128,big=r()<.27,d=big?8+r()*19:1+4*r();
     b(x,y,d,1+2*r(),i%2?'#ebbc6433':'#30192145');
     if(i%5===0)b(x+2,y-1,d*.65,1,'#ffd79c55')
   }
   b(0,0,W,2,'#ffd989');b(0,2,W,2,'#e8a85b');
   for(let i=0;i<130;i++){
     const x=W*r(),y=5+r()*75;
     p([[x,y],[x+4,y-2],[x+9,y-2],[x+5,y+1]],i%2?'#584234':'#c29149');
     if(i%3===0)b(x+3,y-3,4,1,'#ffce70')
   }
 })
}
let layers;
const maxHeight=(deck,z)=>Math.max(811-deck,round(130*z));
function ribbon(c,a,x,y,w,h){
 const dx=Math.round((x%w+w)%w);
 for(let m=-dx;m<1440;m+=w)c.drawImage(a,m,y,w,h)
}
export function field(c,travel,f,z,deck,bg){
 if(bg==='clear')return;
 if(bg==='green'){c.fillStyle='#00ff00';c.fillRect(0,0,1440,810);return}
 if(bg==='paper'){
   c.fillStyle='#f1ecd9';c.fillRect(0,0,1440,810);c.fillStyle='#dfdccb';c.fillRect(0,deck,1440,810);
   c.fillStyle='#5f7168';c.fillRect(0,deck,1440,2);
   for(let x=-(travel*z%86);x<1440;x+=86)c.fillRect(x,deck,2,12);return;
 }
 layers??=[sky(),trees(),earth()];
 c.save();c.imageSmoothingEnabled=false;
 const dx=travel*z;
 ribbon(c,layers[0],dx*.09,deck-960,2880,960);
 const haze=c.createRadialGradient(855,318,15,855,318,740);
 haze.addColorStop(0,'#fff6bfa6');haze.addColorStop(1,'#ffedd900');
 c.fillStyle=haze;c.fillRect(0,0,1440,deck);
 c.globalAlpha=.69;ribbon(c,layers[1],335+dx*.33,deck-916,2880,960);
 c.globalAlpha=1;
 const glow=c.createRadialGradient(726,371,110,726,371,849);
 glow.addColorStop(0,'#faeeb27d');glow.addColorStop(.72,'#0c36372b');glow.addColorStop(1,'#0314269d');
 c.fillStyle=glow;c.fillRect(0,0,1440,deck);
 for(let i=0;i<7;i++){
   const x=(i*133+735)%1300;
   c.fillStyle=i%3?'#ffefa410':'#fff6c21c';
   c.beginPath();c.moveTo(x,0);c.lineTo(x+37+i*7,0);c.lineTo(x-170,deck);c.lineTo(x-289,deck);c.fill()
 }
 for(let i=0;i<31;i++){
   const x=((i*311+f*.25+7*cos(f*.027+i)-dx*.12)%1600+1600)%1600-45;
   c.fillStyle=i%2?'#fffdb589':'#fbdd7287';
   c.fillRect(round(x),round((i*73+.4*f)%deck),i%4+2,i%3+2)
 }
 ribbon(c,layers[2],dx,deck,round(720*z),maxHeight(deck,z));c.restore();
}

