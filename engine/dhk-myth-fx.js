// World-space effects follow the solved joints. All noise is indexed by drawing,
// which keeps scrubbing, slow motion and frame captures identical.
const sat=x=>Math.max(0,Math.min(1,x));
const rise=(f,a,b)=>sat((f-a)/(b-a));
const env=(f,a,b,c,d)=>rise(f,a,b)*(1-rise(f,c,d));
const rand=i=>{const a=Math.sin(i*74.872+8.561)*17835.2;return a-Math.floor(a);};
function line(ctx,pts,color,alpha,w=1){
 if(alpha<=0)return;
 ctx.globalAlpha=sat(alpha);ctx.strokeStyle=color;ctx.lineWidth=w;
 ctx.beginPath();ctx.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
 ctx.stroke();
}
function bloom(ctx,x,y,r,rgba,amount){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,rgba);g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.globalAlpha=sat(amount);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function quake(ctx,x,t,color,amp=1){
 if(t<0||t>36)return;
 const a=(1-t/36)*amp;
 for(let i=0;i<12;i++){
  const side=i%2?-1:1,u=(.32+rand(i)*.83)*rush(t,10);
  const path=[[x,139]];
  for(let j=1;j<=7;j++){
   const d=side*(j*11+5*rand(i+j));
   path.push([x+u*d,139+u*(j*(rand(i+22)-.5)*6+rand(i*22+j)*4-2)]);
  }
  line(ctx,path,'#1d151d',a*1.2,1.65);
  line(ctx,path,color,a*(1-rise(t,3,22)),.68);
 }
 for(let i=0;i<58;i++){
  const d=i%2?1:-1,h=7+rand(i+10)*36;
  const u=(t-3*rand(i+1))/(14+rand(i+2)*16);
  if(u<0||u>=1)continue;
  const px=x+d*(6+rand(i)*20+u*(38+71*rand(i+9)));
  const y=140-4*u*(1-u)*h;
  const w=rand(i+4)*2+.8;
  line(ctx,[[px-d*w,y-w],[px,y],[px+d*w*.7,y-w*.6]],i%3?'#2a2330':color,(1-u)*amp,w*.82);
  line(ctx,[[px-d*w,y-w-.4],[px,y-.5]],'#ffe8c1',a*.8,.55);
 }
 for(let k=0;k<2;k++){
  const d=k?1:-1,travel=8+rush(t,14)*81;
  for(let n=0;n<10;n++){
   const u=rand(n+6),x0=x+d*travel*(.5+u*.57);
   bloom(ctx,x0,139-3*rand(n)-t*.33,6+u*13,'#e6edff',a*(t<15?.4:.2));
  }
  line(ctx,[[x+d*13,139],[x+d*travel,138],[x+d*(travel+19),135]],'#fff3cf',a*(1-rise(t,1,10)),1);
 }
}
function rush(t,d){return 1-(1-sat(t/d))**2;}
function wing(ctx,x,y,angle,len,w,alpha){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(len,w);
 // Local coordinates describe the membrane, leading edge and branching veins.
 const pts=[[0,0],[.19,-.43],[.6,-.9],[.85,-.87],[.97,-.48],[1,-.04],[.95,.36],[.78,.8],[.57,.91],[.31,.64],[0,0]];
 const g=ctx.createLinearGradient(0,0,.94,.33);
 g.addColorStop(0,'#0b696c');g.addColorStop(.58,'#3bffd1');g.addColorStop(1,'#f6ffc7');
 ctx.globalAlpha=.39*alpha;ctx.fillStyle=g;ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.fill();
 ctx.restore();
 const map=([a,b])=>[x+Math.cos(angle)*a*len-Math.sin(angle)*b*w,y+Math.sin(angle)*a*len+Math.cos(angle)*b*w];
 line(ctx,pts.map(map),'#90ffe6',.82*alpha,.9);
 line(ctx,pts.slice(1,5).map(map),'#f1ffe3',alpha,1.2);
 for(const vein of [[[0,0],[.41,-.14],[.82,-.37],[.97,-.48]],[[.18,0],[.46,.38],[.77,.47],[.95,.36]],[[.41,-.14],[.6,-.9]],[[.54,-.2],[.7,.19],[.78,.8]],[[.82,-.37],[.88,-.07],[.86,.5]],[[.46,.38],[.57,.91]]])
  line(ctx,vein.map(map),'#d5ffea',.72*alpha,.52);
}
function cicada(ctx,f,a,b,t){
 const show=env(f,27,42,108,118);
 if(show){
  const [x,y]=a.shoulders[0],beat=Math.sin(f*.71);
  bloom(ctx,x,y,62,'#19ffc9',.8*show);
  for(const side of [-1,1]){
   const angle=side===1?0:Math.PI;
   const open=.65+.35*show;
   wing(ctx,x-5,y,angle-side*(.89+.24*beat),52*open,8.5,show*.85);
   wing(ctx,x-5,y+2,angle-side*(.33+.17*beat),64*open,10.5,show);
   for(let j=0;j<12;j++){
    const u=(f*.019+rand(j*3+1))%1;
    const px=x+side*(24+u*(31+rand(j+9)*35)),py=y-(15+u*47)*rand(j+38);
    line(ctx,[[px,py],[px+side*(2+3*u),py-1]],j%3?'#6fffd2':'#fffed2',show*(1-u),.8);
   }
  }
 }
 if(f>=111)quake(ctx,116,t,'#88ffcc');
}
function bolt(ctx,start,end,key,amp,width=6){
 const [x,y]=start,dx=end[0]-x,dy=end[1]-y;
 const L=Math.max(1,Math.hypot(dx,dy)),N=Math.max(5,Math.round(L/5));
 const p=[start];
 for(let i=1;i<N;i++){
  const v=(rand(key+i)-.5)*width*2*Math.sin(i*Math.PI/N);
  p.push([x+dx*i/N-v*dy/L,y+dy*i/N+v*dx/L]);
 }
 p.push(end);
 line(ctx,p,'#1651ff',amp*.36,4.1);line(ctx,p,'#35d5ff',amp*.83,1.9);line(ctx,p,'#efffff',amp,.77);
}
function volt(ctx,f,a,b,t,clean){
 const fist=a.fists[0],key=Math.floor(f/2)*9;
 const charge=env(f,4,28,44,56);
 if(charge){
  bloom(ctx,...fist,35,'#009aff',charge);
  for(let i=0;i<5;i++){
   const ang=(i*1.221)+f*.096,w=(15+rand(i+key)*19)*charge;
   bolt(ctx,fist,[fist[0]+w*Math.cos(ang),fist[1]+w*Math.sin(ang)],key+5*i,charge,4);
  }
 }
 if(t>=-4&&t<=12){
  const flash=env(t,-5,-1,2,12);
  for(let i=0;i<18;i++){
   const y=75+(rand(i)-.5)*83;
   const x=fist[0]-rand(i+61)*114;
   line(ctx,[[x-26-45*rand(i+19),y+5],[x,y]],i%3?'#88ccff':'#fff',flash*.7,rand(i+60)+.4);
  }
  bolt(ctx,[10,94],fist,key,.88*flash,5);
 }
 if(clean&&t>=0&&t<45){
  const link=env(t,0,5,9,17),halo=env(t,0,6,20,42);
  const h=b.head;
  bloom(ctx,...h,46,'#389fff',halo);
  bolt(ctx,fist,h,key,link,5);
  for(let k=0;k<4;k++){
   const o=k%2?b.hip:h;
   bolt(ctx,o,[o[0]+(k>=2?1:-1)*(18+rand(k+key)*25),o[1]+(k%2?1:-1)*(14+rand(key-k)*25)],k*18+key,halo*.84,6);
  }
  if(t>=5&&t<=14)bolt(ctx,[h[0]+35,0],h,key,.99*(1-rise(t,9,15)),11);
  quake(ctx,252,t-34,'#8edaff',.65);
 }
}
function chop(ctx,f,a,b,t,clean){
 const fire=env(f,11,31,57,69);
 for(let j=0;j<2;j++){
  const [x,y]=a.fists[j];
  if(!fire)continue;
  bloom(ctx,x,y,31,'#ff641c',fire*.86);
  for(let n=0;n<12;n++){
   const u=(rand(j*20+n)+f*.052)%1,spread=rand(n*8+j)*2-1;
   const dx=spread*(9+u*8),dy=(t<=-5?1:-1)*(4+u*21);
   line(ctx,[[x+dx,y+dy],[x+dx*.81-1.6,y+dy*.81],[x+dx*.59,y+dy*.65]],n%3?'#ff9b32':'#fff4bd',(1-u)*fire,1.1);
  }
 }
 if(t>=-7&&t<16){
  const intensity=env(t,-7,-1,5,16);
  for(let i=0;i<29;i++){
   const x=197+(rand(11+i)-.5)*112,y=5+rand(68+i)*78+1.7*t;
   line(ctx,[[x-12,y-64],[x-3,y-11],[x,y]],i%4?'#ff983d':'#fff1aa',intensity*(.28+rand(i)*.62),.41+rand(80+i));
  }
  for(let j=0;j<2;j++){
   const [x,y]=a.fists[j];
   for(let n=0;n<5;n++){
    const dx=(j?1:-1)*(6+n*2.8);
    const pts=[];
    for(let k=0;k<11;k++){
     const z=k/10;pts.push([x+dx*(.35+z)-z*z*(j?14:38),y-3-62*z]);
    }
    line(ctx,pts,n<2?'#fffbd9':'#ff7026',intensity*(1-n*.13),1.7-.18*n);
   }
  }
 }
 if(clean)quake(ctx,205,t-4,'#ff832b');
}
export function drawDhkMyth(ctx,poses,art,f){
 const {style,age:t,clean}=art,[a,b]=poses;
 ctx.save();
 const l=style==='cicada'?env(f,27,49,115,131):style==='volt'?env(f,7,38,51,80):env(f,18,39,57,82);
 if(l){
  ctx.globalAlpha=l*.53;ctx.fillStyle=style==='chop'?'#260807':style==='volt'?'#040838':'#011d20';ctx.fillRect(-160,0,640,160);
 }
 ctx.lineJoin='round';
 if(style==='cicada'&&clean)cicada(ctx,f,a,b,t);
 if(style==='volt')volt(ctx,f,a,b,t,clean);
 if(style==='chop')chop(ctx,f,a,b,t,clean);
 ctx.restore();
}
