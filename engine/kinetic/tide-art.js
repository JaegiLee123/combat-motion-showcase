import {clamp,mix,smooth,lineAt,get,hits,foam,tracks} from './tide-cels.js?v=20261219_224021_gemini';
const TAU=Math.PI*2, dark='#131c29',orange='#ff3929',ink='#0e1625',chalk='#fffef4';
const rand=i=>{let a=19278.13*Math.sin(912.28*i+.72);return a-Math.floor(a)};
const shot=[
[0,-46,63,244,-.018],[10,-13,53,201,0],[17,-12,38,164,.02],[23,-26,73,204,.035],
[31,-43,86,279,.001],[36,29,72,243,-.019],[42,99,51,156,-.036],[48,130,53,153,0],
[56,169,79,224,.014],[61,217,102,271,.035],[63,236,103,271,.05],[69,267,85,250,.02],[76,192,57,149,-.06],
[78,183,57,145,-.06],[87,32,60,255,0],[95,-131,47,212,.04],[102,-200,40,137,.02],[112,-207,42,121,0],
[129,-173,43,138,0],[137,-100,49,191,0],[143,-79,41,149,.015],[150,-63,58,142,.05],
[153,-39,55,153,.023],[163,92,58,186,-.055],[174,158,48,173,-.028],[183,227,69,225,.025],
[193,311,75,214,.04],[196,330,68,167,.053],[200,345,63,191,.018],[211,433,69,266,0],
[222,510,71,218,0],[232,666,72,256,0],[242,714,90,231,-.06],[252,703,156,242,-.18],
[257,693,183,206,-.24],[264,606,173,196,-.14],[271,566,173,144,-.02],[276,535,154,185,.072],
[288,473,142,304,.09],[294,448,139,323,.025],[300,440,142,251,-.04],[306,426,112,172,-.06],
[311,415,55,193,.024],[318,427,71,260,0],[331,432,78,282,0],[350,461,70,206,0],[370,465,62,177,0]
];
const settled=[999,46,50,83,92,176,186,202,218,225,312];
export function camera(t){return lineAt(shot,t)}
function dot(g,x,y,r,c,ry=r,a=0){
 g.beginPath();g.ellipse(x,y,r,ry,a,0,TAU);g.fillStyle=c;g.fill()
}
function poly(g,c,...p){
 g.beginPath();g.moveTo(p[0],p[1]);
 for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
 g.closePath();g.fillStyle=c;g.fill()
}
function line(g,c,w,...p){
 g.beginPath();g.moveTo(p[0],p[1]);
 for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function f(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function wash(g,a,b,...colors){
 const t=g.createLinearGradient(0,a,0,b);
 colors.forEach((c,j)=>t.addColorStop(j/(colors.length-1),c));return t
}
function leaf(g,c,x,y,b,d,r){
 const k=r/(Math.hypot(b-x,d-y)||1),v=k*(d-y),w=k*(x-b);
 const mx=mix(x,b,.65),my=mix(y,d,.65);
 poly(g,c,x,y,mx+v,my+w,b,d,mx-v*.4,my-w*.4)
}
function cache(w,h,s,paint){
 const b=document.createElement('canvas');b.width=w*s;b.height=h*s;
 const g=b.getContext('2d');g.scale(s,s);paint(g);return b
}
let sky,cove,sea;
function heavens(g){
 f(g,wash(g,0,312,'#4b8cad','#76b5cf','#bde2e8','#eff4e7','#ffeac9'),0,0,1290,400);
 dot(g,555,196,65,'#fff8d75d');dot(g,555,196,49,'#fff9d5b0');dot(g,555,196,45,'#ffffee');
 // Long, windswept banks. Reverse-light flat masses, dry brush filaments.
 for(let i=0;i<60;i++){
  const x=rand(i+18)*1350,y=rand(i+98)*265+10,h=rand(i+282)*24+3,w=65+rand(i+563)*180;
  g.save();g.globalAlpha=.28+.57*rand(i+53);
  const c=wash(g,y-h,y+3,'#fffff9','#fffdf1','#fbf1db48');
  g.beginPath();g.moveTo(x-w,y);
  for(let j=0;j<17;j++){
   const s=j/16;
   g.lineTo(x-w+s*w,y-h*(.1+rand(i*41+j)*.35+.48*Math.sin(Math.PI*s))*s)
  }
  g.quadraticCurveTo(x+17,y-h,x+22,y-h*.4);g.lineTo(x+w*.34,y-1);
  g.closePath();g.fillStyle=c;g.fill();
  for(let n=0;n<10;n++){
   let z=y+rand(n+i*29)*4;
   leaf(g,'#fffff3',x-w*.32-rand(i+n)*140,z,x+w*.34,z-2,rand(n*28+i)*1.3)
  }
  g.restore()
 }
 for(let i=0;i<53000;i++)f(g,i%2?'#fcfaff30':'#24639e11',rand(61+i)*1280,rand(879+i)*325,rand(i+33)*.83,.3)
}
function cliffs(g){
 for(let d=0;d<3;d++){
  const col=['#aac6cf','#7c9aa9','#577787'][d],base=312+d*8;
  for(let i=0;i<=31;i++){
   const x=i*60-50+d*24,h=10+rand(584+i*34+d)**3*130*(1-d*.26),b=base-h;
   poly(g,col,x-74,base+8,x-28,b+h*.54,x+9,b+h*.32,x+22,b+4,x+46,b,x+60,b+h*.47,x+73,b+h*.57,x+103,base+8);
   poly(g,'#eef7ed80',x+22,b+4,x+13,b+h*.53,x-32,b+h*.82,x+9,b+h*.32);
   poly(g,'#2843562e',x+46,b,x+44,b+h*.4,x+23,base,x+72,base,x+60,b+h*.47);
   if(i%4===1){
    const y=b-10;f(g,col,x+23,y,10,h);f(g,col,x+26,y-18,3,20);
    f(g,col,x+21,y-15,13,1.2);f(g,'#fcf1cc',x+23,y,1,h*.68)
   }
  }
  f(g,wash(g,base-73,base+6,'#edf6f000','#e6ece8fd'),0,base-73,1770,94)
 }
}
function surface(g){
 f(g,wash(g,0,216,'#a1cad0','#fef6df','#d3eded','#7eb4c5','#417e9e'),0,0,725,235);
 for(let i=0;i<2900;i++){
  const x=rand(i+34)*740,y=rand(i*2)*215;
  leaf(g,['#ffffffa0','#45829940','#f8ffedd7','#32748330'][i%4],x,y,x+2+rand(75+i)*41,y-.5,rand(i+7)*(.34+y*.0035))
 }
}
function pier(g,x,y,h,w,c){
 g.save();g.translate(x,y);
 poly(g,c,-w,0,-.67*w,h-16,-w,h-12,-w,h,.8*w,h+1,w,h-13,.66*w,h-16,w,0);
 poly(g,'#17354352',.16*w,0,.17*w,h-13,.65*w,h-13,w,0);
 poly(g,'#faffea66',-w,0,-.67*w,h-16,-.54*w,h-16,-.72*w,0);
 for(let i=0;i<7;i++){
  const k=rand(i+3)*h;
  leaf(g,'#1e374936',rand(i+4)*w-w*.5,k,rand(i+4)*w-w*.52,k-22,rand(i+1)*1.2)
 }
 g.restore()
}
function background(g,t,x,y,h){
 if(!sky){
  sky=cache(1290,400,2,heavens);cove=cache(1770,365,1.8,cliffs);sea=cache(725,235,2,surface)
 }
 const horizon=20+y*.21;
 g.save();g.scale(1,-1);
 f(g,'#508eac',x-500,-y-400,1000,800);
 g.drawImage(sky,.935*x-545,-horizon-312,1290,400);
 g.drawImage(cove,x*.75-602,-horizon-329,1770,365);
 g.restore();
 // The camera looks across a disused tidal observatory.
 g.save();g.translate(x*.45,0);g.globalAlpha=.78;
 for(let i=-3;i<=5;i++){
  let a=i*171-34,H=i===2?152:i===0?74:102;
  if(Math.abs(a-x*.55)>h*1.3+190)continue;
  pier(g,a,horizon-4,H,9,'#84a1a9');
  if(i===1||i===-1||i===0)continue;
  g.beginPath();g.arc(a+85.5,horizon+15,85.5,.08,Math.PI-.08);g.lineWidth=9;g.strokeStyle='#859fab';g.stroke();
  g.strokeStyle='#fdf2d7';g.lineWidth=1.55;g.stroke();
 }
 g.restore();
 f(g,wash(g,horizon,horizon+95,'#fcf9eae0','#f0faf500'),x-470,horizon,940,96);
 for(let j=0;j<14;j++){
  const a=x*.84+62+j*22-1.07*t,b=124+rand(j*18)*51+8*Math.cos(j+t*.029);
  if(Math.abs(a-x)>h*1.2)continue;
  let v=2.4*Math.sin(j+t*.42);
  line(g,'#354457c9',.85,a-4,b+v,a,b,a+3.7,b+v*.72)
 }
 g.save();g.scale(1,-1);
 const off=-((t*.07+x*.7+1000)%600);
 g.drawImage(sea,x+off-390,-horizon,725,235);g.drawImage(sea,x+off+334,-horizon,725,235);
 g.restore();
 f(g,wash(g,horizon-205,horizon-135,'#78a8b9','#bee1e400'),x-460,horizon-236,920,108);
 f(g,'#78a8b9',x-460,horizon-720,920,485);
 for(let i=0;i<66;i++){
  const a=rand(214+i)*620-310+x*.77,b=rand(i*13+7)*horizon;
  leaf(g,i%2?'#ffffe7':'#81b2c6a8',a,b,a+7+rand(i)*29,b+.34,.28+.31*Math.sin(t*.3+i))
 }
 // Ruined vertical slab. Its left edge is also the physical surface at x=780.
 if(x+h*1.31>780){
  g.save();g.translate(780,0);
  f(g,'#4d6775',0,-92,119,310);
  f(g,wash(g,-3,214,'#8ca8af','#b3c5bc','#73898f'),3,0,73,214);
  f(g,'#fff8dd',0,0,3,217);
  for(let j=0;j<8;j++){
   f(g,'#132f414b',0,j*28,80,1.3);f(g,'#fffeef87',4,j*28-.8,72,.8)
  }
  for(let j=0;j<90;j++){
   let a=rand(j+3)*70,b=rand(j+29)*212;
   leaf(g,j%3?'#253a4a37':'#ffffed5e',a,b,a-1,b-rand(j+4)*28,rand(j+52)*2)
  }
  g.beginPath();g.arc(43,157,23,0,TAU);g.strokeStyle='#d850338c';g.lineWidth=3;g.stroke();
  line(g,'#d850338c',3,12,135,74,181);
  poly(g,'#334d5b',0,218,0,214,38,207,81,216,110,226,68,221,17,227);
  g.restore()
 }
}

// Smooth ink through three marks. A single uninterrupted brush stroke
// retains a bend even on the stretched drawing between two contact poses.
function brush(g,c,w,x,y,m,n,a,b,round=.29){
 const k=Math.min(1,Math.hypot(m-x,n-y)/16,Math.hypot(a-m,b-n)/16);
 const r=round*k;
 g.beginPath();g.moveTo(x,y);
 g.lineTo(mix(m,x,r),mix(n,y,r));
 g.quadraticCurveTo(m,n,mix(m,a,r),mix(n,b,r));g.lineTo(a,b);
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function person(g,p,c,thin=1,poseTime=0,lead=false,eye=false){
 const [x,y,n,v,h,k]=p;
 const limb=(a,j,w)=>brush(g,c,w*thin,p[a],p[a+1],p[j],p[j+1],p[j+2],p[j+3]);
 limb(0,18,8.45);limb(2,10,7.55);
 const u=n-x,s=v-y,l=Math.hypot(u,s)||1;
 const bend=Math.max(-9,Math.min(9,((h-n)*s-(k-v)*u)/l*.77));
 g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo((n+x)*.5-bend*s/l,(v+y)*.5+bend*u/l,n,v);g.lineTo(h,k);
 g.lineWidth=10.1*thin;g.strokeStyle=c;g.stroke();
 limb(0,14,8.8);
 const a=Math.atan2(k-v,h-n);
 dot(g,h,k,10.55*thin,c,10.8*thin,a);
 limb(2,6,7.85);
 if(eye&&lead){
  const d=poseTime>319||poseTime>146&&poseTime<156||poseTime>253&&poseTime<298?-1:1;
  dot(g,h+5.2*d,k+.75,1.6*eye,chalk,1.5*eye)
 }
}
function ripple(g,x,y,r,c,w,part=0){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();
 g.ellipse(x,y,r,.12*r,0,part,part+5.74);g.stroke()
}
function splash(g,t,x,y,d,p,fg){
 if(t<0||t>27)return;
 g.save();g.translate(x,y);g.scale(d,1);
 const u=t/27,q=1-smooth(u);
 g.globalAlpha*=q;
 if(!fg){
  ripple(g,0,0,4+u*77*p,'#6795a3',.7);
  ripple(g,0,0,12+u*72*p,'#fffdf3',1.65,1.5)
 }
 const seed=x*.83;
 for(let j=0;j<(fg?10:33);j++){
  const r=rand(j+seed),k=rand(j*43+seed),length=.3+rand(87+j+seed)*.8;
  const lift=p*(fg?2.1:4.2)*length,drift=(r*9-2.5)*p;
  const X=drift*(t+1),Y=Math.max(-2,lift*t-(.16+p*.05)*t*t);
  const color=j%4?chalk:'#86bacc';
  if(t<9&&Y>0&&!fg){
   const sx=drift*t*.6,s=length*(9-t)*p;
   g.fillStyle=color;
   g.beginPath();g.moveTo(sx-s,-2);
   g.quadraticCurveTo(X*.82,Y*.78,X,Y);
   g.quadraticCurveTo(X*.66,Y*.26,sx+s,-2);g.fill()
  }
  if(Y>0)dot(g,X,Y,(.44+1.12*k)*Math.sqrt(p),color,(.5+2*r)*Math.sqrt(p),Math.atan2(-drift,lift-.36*t));
  else if(j%2)leaf(g,color,X,2*k,X+14*q,1+2*k,1.1)
 }
 g.restore()
}
function hitInk(g,t,e,fg){
 const [at,,j,,degrees,w,x,y]=e,age=t-at;
 if(age<0||age>12)return;
 g.save();g.translate(x,y);g.rotate(degrees*Math.PI/180);g.scale(w,w);
 const k=1-smooth(age/9),s=Math.sqrt(age+.1);
 if(!fg){
  g.globalAlpha=k*.91;
  for(let i=0;i<3;i++){
   g.beginPath();g.ellipse(s*7,0,s*(5+i*1.5),s*(31+i*3),.03,1+i*2,5+i*2);
   g.lineWidth=(3-i)*k;g.strokeStyle=i===1?chalk:'#f6faffab';g.stroke()
  }
  if(age<2.5){
   for(let i=0;i<22;i++){
    let a=rand(j+i*27)*TAU,l=(26+rand(i+42)*52)*(1-age*.18);
    leaf(g,i%4?chalk:ink,Math.cos(a)*l,Math.sin(a)*l,0,0,1+rand(i+12)*2.8)
   }
  }
 }else{
  g.globalAlpha=1-smooth(age/11);
  for(let i=0;i<23;i++){
   let a=(rand(8+i*12)-.5)*(i%4?2:6),l=rand(717+i)*42+6,p=s*l,q=p+12*k;
   leaf(g,i%3===0?ink:i%2?chalk:'#ff9f34',Math.cos(a)*p,Math.sin(a)*p-.43*age*age,Math.cos(a)*q,Math.sin(a)*q-.43*age*age,.35+rand(i)*1.25)
  }
  if(age<1.55){
   const r=1-smooth(age/2);
   g.scale(r,r);poly(g,'#ffbd42',-26,1,-4,4,3,26,6,4,25,-4,5,-3,-5,-23,-4,-4);
   poly(g,chalk,-25,0,0,5,2,21,4,2,18,0,0,-2,-4,-20,-3,-3)
  }
 }
 g.restore()
}
function drag(g,t,id,j,c,w){
 const q=get(id,t),p=get(id,t-1),speed=Math.hypot(q[j]-p[j],q[j+1]-p[j+1]);
 if(speed<11)return;
 const a=get(id,t-1.85);
 g.save();g.globalAlpha=Math.min(.57,(speed-9)*.038);
 const l=Math.max(4,Math.hypot(q[j]-a[j],q[j+1]-a[j+1]));
 for(let i=-3;i<=3;i++){
  const dx=(a[j+1]-q[j+1])*i*2/l,dy=(q[j]-a[j])*i*2/l;
  brush(g,i===-3?chalk:c,i===0?w:1.35,a[j]+dx,a[j+1]+dy,p[j]+dx*.85,p[j+1]+dy*.85,q[j],q[j+1],.97)
 }
 g.restore()
}
// A reverse-angle insert drawn on a separate 400x200 field. The charging
// pursuer fills the foreground before the opposing figure vanishes below it.
function insert(g,t){
 const u=t-112;
 g.save();g.lineCap=g.lineJoin="round";g.scale(g.canvas.width/400,g.canvas.height/200);
 f(g,wash(g,0,200,'#94cbdc','#fff7df','#abcfdb'),0,0,400,200);
 g.drawImage(sky,415,147,328,183,0,0,400,200);
 g.drawImage(cove,430,198,352,137,-u*.8,14,442,130);
 g.drawImage(sea,190,0,280,124,0,142,400,90);
 const [x,y,r,neck,arm]=lineAt([[0,236,88,33,55,0],[6,226,79,38,66,3],[9,223,77,40,65,7],
 [11,228,81,42,58,13],[13,246,109,44,45,33],[15,302,177,49,30,60],[17,478,228,56,7,95]],u);
 // A low stance seen across an approaching shoulder.
 g.save();g.translate(x,y);g.scale(r/35,r/35);
 brush(g,orange,25,-32,neck+27,-57,neck+73,-123,neck+104);
 brush(g,orange,23,-28,neck+33,36,neck+44,70,neck+101);
 brush(g,orange,32,-33,neck+34,-31,43,-5,12,.8);
 brush(g,orange,21,-25,46,-89,72-arm,-122,132-arm*1.5);
 brush(g,orange,23,-19,45,36,68,64+arm,114+arm*.5);
 dot(g,0,0,36,orange,34,-.2);
 poly(g,'#cc2331',-35,1,-29,11,-11,25,13,29,30,19,17,31,-4,35,-21,28,-33,17);
 const blink=1-smooth((u-6)/2)+smooth((u-8)/2);
 for(let d of [-1,1]){
  g.save();g.scale(d,1);g.translate(10,5);g.scale(1,blink+.05);
  poly(g,chalk,0,1,17,-5,13,3,3,4);g.restore()
 }
 g.restore();
 const q=smooth((u-9)/6);
 // Heavy perspective compression of the passing forearm, then a clean eyeline cut.
 const a=-76+u*5;
 dot(g,a,34,96,dark,103,-.1);
 brush(g,dark,116,a+3,97,a+2,157,a+48,261);
 const endX=mix(85,476,q),endY=mix(172,67,q);
 brush(g,dark,62,a+46,124,116+q*92,199-q*121,endX,endY,.43);
 dot(g,endX,endY,38+q*6,dark);
 for(let j=0;j<78;j++){
  let xx=rand(j+18)*490-42,yy=rand(j*4+3)*252-32;
  let s=rand(29+j)+.22;
  if(u>10)leaf(g,'#fffef6ea',xx,yy,xx-s*q*185,yy+q*14,1.2*s);
  else dot(g,xx+u*.4,yy+.055*u*u,1.4*s,'#fffff9d6',2*s)
 }
 g.restore()
}
export function draw(g,frame,fx=true){
 const t=frame*.5,W=g.canvas.width,H=g.canvas.height;
 if(t>=112&&t<129)return insert(g,t);
 if(t>=280&&t<300)return overhead(g,t,fx);
 const [x,y,h,roll]=camera(t),z=H/h;
 const active=hits.filter(e=>t>=e[0]&&t-e[0]<12);
 const e=active[0],age=e?t-e[0]:-1;
 const flash=fx&&e&&e[5]>1.19&&age<.95;
 const wave=fx&&t>=311&&t<322?5*(1-smooth((t-311)/11)):0;
 const r=fx&&e?e[5]*(1-smooth(age/6))*2.9:wave;
 g.save();g.translate(W*.5,H*.5);g.scale(z,-z);g.rotate(roll);
 g.translate(-x+r*Math.cos(4.6*t),-y+r*Math.sin(t*3.1));
 g.lineCap=g.lineJoin='round';
 if(flash)f(g,dark,x-h*1.4,y-h,2.8*h,h*2);else background(g,t,x,y,h);
 const all=[];
 for(let i=0;i<=10;i++){
  const p=get(i,t),[a,b]=p;
  if(Math.abs(a-x)>h*1.17+105||Math.abs(b-y)>.86*h+80)continue;
  const down=t>=settled[i]+1;
  const c=flash?(i?'#f7fbff':orange):i?down?'#465563':dark:orange;
  const alpha=down?1-.55*smooth((t-settled[i]-1)/16):1;
  all.push({i,c,p,alpha,order:i===0?4:down?0:2});
  if(flash)continue;
  g.save();g.globalAlpha=alpha*clamp(1-b/157);
  dot(g,a,0,38,'#2c4f6880',2.55);
  if(b<83){
   g.globalAlpha*=.25;g.scale(1,-.44);g.translate(0,1.5);
   person(g,p,c,1.07)
  }
  g.restore()
 }
 if(fx){
  for(const h of active)hitInk(g,t,h,false);
  for(const a of foam)if(a[0]<=t&&t-a[0]<27)splash(g,t-a[0],...a.slice(1),false);
 }
 all.sort((a,b)=>a.order-b.order);
 for(const {i,p,c,alpha} of all){
  g.save();g.globalAlpha=alpha;
  if(fx&&alpha>.99){
   const prev=get(i,t-1);
   const velocity=Math.hypot(prev[0]-p[0],prev[1]-p[1]);
   if(velocity>13&&!flash){
    g.save();g.globalAlpha=.12;person(g,get(i,t-.77),c);g.restore()
   }
   for(const j of [4,8,12,16,20])drag(g,t,i,j,c,j===4?13:6)
  }
  person(g,p,c,i===10?1.075:1,t,i===0,smooth((173-h)/24));
  g.restore()
 }
 if(fx){
  for(const a of foam)if(a[0]<=t&&t-a[0]<27)splash(g,t-a[0],...a.slice(1),true);
  for(const h of active)hitInk(g,t,h,true);
  if(flash){
   for(let j=0;j<76;j++){
    const a=rand(j+3)*TAU,b=Math.cos(a),d=Math.sin(a),l=h*(.31+rand(j)*.55);
    leaf(g,j%3?chalk:'#87afbd',e[6]+b*l,e[7]+d*l,e[6]+b*h*1.8,e[7]+d*h*1.8,rand(j*22)*6)
   }
  }
  if(t>=241&&t<270){
   for(let i=0;i<5;i++){
    const dt=t-(242+2.5*i);if(dt<0)continue;
    const yy=34+i*33;
    for(let j=0;j<13;j++){
     const xx=779-dt*(rand(j+3)*3+.7),v=yy+dt*(rand(2*j)*5-2)-dt*dt*.25;
     if(v>0)leaf(g,j%3?dark:chalk,xx,v,xx-3,v+rand(j+2)*5,1.5)
    }
   }
  }
  if(t>=311&&t<340){
   const d=t-311;
   g.save();g.globalAlpha=1-smooth(d/29);
   for(let s of [-1,1])splash(g,d,359,0,s,2.25,false);
   ripple(g,354,0,10+d*13,chalk,3.2);g.restore()
  }
 }
 g.restore()
}

// Looking straight down from the apex, the old water rings become the targets of the cut.
function overhead(g,t,fx){
 const u=t-280,zoom=lineAt([[0,.78],[9,.83],[14,.94],[18,1.18],[21,1.81]],u)[0];
 g.save();g.scale(g.canvas.width/400,g.canvas.height/200);
 g.translate(200,100);g.rotate(-.54+.039*u);
 const [x,y,s]=lineAt([[0,82,7,1.88],[4,50,-1,2.13],[8,20,-19,2.33],[12,5,-34,2.16],[16,-5,-37,1.76],[19,-8,-28,1.59],[21,-10,-14,1.61]],u);
 g.save();g.scale(zoom,zoom);
 f(g,wash(g,-190,205,'#72a7b2','#a6d9dc','#faffed','#91ccce'),-410,-355,820,710);
 for(let i=0;i<430;i++){
  let a=rand(i+1)*670-335,b=rand(i+34)*512-256;
  leaf(g,i%3?'#ffffff94':'#457e9b63',a-u*.11,b,a+rand(17+i)*26,b-.6,rand(57+i)*.86)
 }
 g.lineCap=g.lineJoin='round';
 for(let i=0;i<5;i++){
  const [a,b]=[[-219,92],[-171,-42],[42,70],[179,-19],[262,76]][i];
  g.save();g.translate(a,b);g.rotate(i*3.741);
  brush(g,'#35556290',6,-19,0,0,0,16,-3);
  dot(g,-24,0,6,'#35556290');
  brush(g,'#35556290',4,-15,0,-22,10,-29,12);
  brush(g,'#35556290',5,2,0,12,7,21,8);g.restore()
 }
 const [X,Y,k]=lineAt([[0,-39,25,1.2],[5,-41,29,.97],[12,-43,35,.75],[16,-45,32,.72],[21,-38,18,.8]],u);
 g.translate(X,Y);
 for(let j=0;j<13;j++){
  const r=4+j*5+u*.9;
  g.beginPath();g.arc(0,0,r,j*1.17,j*1.17+4.9);
  g.lineWidth=j%3?.9:2;g.strokeStyle=j%2?'#ffffffb3':'#47829850';g.stroke()
 }
 g.scale(k,k);
 const arm=smooth((u-8)/9);
 dot(g,0,6,25,'#2c485c45',13);
 brush(g,dark,10,4,21,9,5,1,-5);
 brush(g,dark,7,4,20,-5,33,-19,30);brush(g,dark,7,4,20,20,31,34,30);
 brush(g,dark,7,3,5,-13,-8,-25+arm*17,-18);
 brush(g,dark,7,3,5,18,-6,27-arm*10,-21);
 dot(g,0,0,11,dark);g.restore();
 // The leading shoulder occludes the head during the mid-air turn.
 g.save();g.lineCap=g.lineJoin='round';g.translate(x+12,y+13);g.rotate(.65-.067*u);g.scale(s*.78,s*.78);
 const p=lineAt([
 [0,10,-17,-4,0,-15,7, -17,-12,-32,-8, 10,11,23,0, -1,-35,-23,-26, 26,-10,13,6],
 [5,13,-19,0,4,-10,10, -21,-3,-14,-20, 10,18,26,9, -4,-31,-18,-20, 32,-14,28,7],
 [10,4,-15,-4,7,-8,17, -20,5,-31,19, 11,16,23,1, -12,-32,5,-40, 27,-20,31,-36],
 [15,-8,-8,-4,11,-12,21, -18,17,-31,32, 13,10,17,-10, -29,-9,-35,-25, 12,-20,15,-42],
 [18,-18,0,-1,15,-10,24, -19,25,-38,42, 18,7,27,-9, -39,-6,-53,-25, -3,-19,1,-46],
 [21,-17,2,0,12,-11,20, -22,26,-40,44, 11,-1,20,-20, -39,-15,-53,-23, -6,-22,-1,-46]
 ],u);
 person(g,p,orange,1.06);
 dot(g,p[4],p[5],12.1,orange);
 dot(g,p[12],p[13],5.2+smooth((u-9)/6)*5.5,orange);
 g.restore();
 if(fx)for(let j=0;j<90;j++){
  const a=TAU*rand(j),r=50+rand(j+u%4*22)*179;
  const z=r+15+86*smooth((u-14)/7);
  leaf(g,'#fffef4df',Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*z,Math.sin(a)*z,rand(j+6)*1.48)
 }
 g.restore()
}
