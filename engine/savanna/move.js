export const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
export const step=(f,a,b)=>{let u=clip((f-a)/(b-a));return u*u*(3-2*u)};
export const pulse=(f,a,b,c,d)=>step(f,a,b)*(1-step(f,c,d));
export const {PI,sin,cos,hypot,abs,atan2}=Math;
export const TAU=PI*2;
export const lerp=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
export const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
export const pt=(p,x,y)=>[p[0]+x,p[1]+y];
export const key=s=>s.id.slice(5);
// Monotone cubic interpolation keeps the launch, stop and return continuous.
export function read(a,f,n=8){
 let j=0;while(j<a.length-2&&a[j+1][0]<f)j++;
 let A=a[j],B=a[j+1],dt=B[0]-A[0],r=clip((f-A[0])/dt),res=[];
 for(let i=1;i<=n;i++){
  const v=j=>a[j][i]||0;
  const tangent=k=>{
   if(k<=0||k===a.length-1)return 0;
   const da=(v(k)-v(k-1))/(a[k][0]-a[k-1][0]),db=(v(k+1)-v(k))/(a[k+1][0]-a[k][0]);
   return da*db<=0?0:2*da*db/(da+db);
  };
  res.push(mix(v(j),v(j+1),r*r*(3-2*r))+dt*r*(1-r)*((1-r)*tangent(j)-r*tangent(j+1)));
 }
 return res;
}
export const yaw=(turns,f,span=12)=>turns.reduce((q,c)=>q*cos(PI*step(f,c-span,c+span)),1);
export function hinge(a,b,L,M,dir){
 const D=dist(a,b)||.001,x=(b[0]-a[0])/D,y=(b[1]-a[1])/D,d=clip(D,abs(L-M)+.05,L+M-.02);
 let u=(L*L-M*M+d*d)/(2*d),v=dir*Math.sqrt(Math.max(0,L*L-u*u));
 return pt(a,x*u-y*v,y*u+x*v);
}
const modes=new WeakMap();
function tables(s){
 if(modes.has(s))return modes.get(s);
 const a=[],b=[];
 for(let f=0;f<s.n;f++){
  a.push(read(s.c,f)); if(s.h)b.push(read(s.h,f))
 }
 const phase=(list,cat)=>{
  let x=cat?.21:0;
  return list.map((v,i)=>{
   let speed=(list[Math.min(list.length-1,i+2)][0]-list[Math.max(0,i-2)][0])/4;
   let run=step(abs(speed),cat?1.12:1.05,cat?3.7:2.1);
   let length=cat?mix(44,153,run):mix(44,74,run);
   x+=i?abs(v[0]-list[i-1][0])/length:0;
   return {x,speed,run,length};
  })
 };
 const t={a,b,cat:phase(a,true),man:phase(b,false)};modes.set(s,t);return t;
}
export function sample(s,f){
 f=clip(Math.round(f),0,s.n-1);const t=tables(s);
 return {c:t.a[f],h:t.b[f],cat:t.cat[f],man:t.man[f],f}
}
export function feline(s,f){
 let {c:[cx,y,down,pitch,reach,sit,snarl],cat:{x:phase,speed,run,length}}=sample(s,f);
 let name=key(s),start=(!s.h||name==='turn')?1:-1,D=start*yaw(s.turn,f,14),dir=Math.sign(D)||1;
 const curl=name==='roll'?pulse(f,34,65,184,221):0;
 const twist=curl?TAU*step(f,61,185):0;
 const lap=(name==='lap'?pulse(f,57,96,199,221):name==='ford'?1-step(f,58,96):0);
 const airborne=clip((y-(name==='vault'&&f<=108?45*(1-step(f,96,108)):0))/7);
 const rock=name==='vault'?45*(1-step(f,97,119)):0;
 const breath=sin(f*.109)*.64+sin(f*.042)*.51;
 let drive=step(abs(speed),.01,.79)*(1-sit)*(1-airborne),runP=run*drive;
 const cycle=phase*TAU,ext=cos(cycle),lift=runP*(1.7-2.6*cos(2*cycle)),turn=1-abs(D);
 const flex=runP*(1-ext)*.5;
 const belly=clip(down*.48+flex*.65+turn*.62);
 let hs=37-14*down+lift+breath-6*flex-2*sit-13*lap,hh=36-9*down+lift-24*sit+1.2*sin(cycle-.44)*runP;
 const pounce=(name==='brace'?pulse(f,97,119,146,164):0);
 hs+=pounce*12+reach*1.7+step(snarl,0,.9)*1.7;hh-=pounce*7;
 const len=23.4-6.9*flex-2.6*down-3.8*sit+1.1*airborne;
 const base=[cx,-y],P=(x,h,z=0)=>[cx+D*x+z*Math.sqrt(Math.max(0,1-D*D)),-h-y];
 const hip=P(-len,hh),shoulder=P(len,hs);
 let head=P(len+16+1.6*drive+2*lap-7*sit,hs+9+pitch*.38-3*runP+3*sit);
 head[1]=mix(head[1],-y-9-.65*cos(f*.33),lap);
 let tilt=clip(-pitch*.031+.13*down+.46*lap,-.45,1.18);
 let front=turn;
 if(name==='look')front=Math.max(turn,pulse(f,34,63,94,126)+.55*pulse(f,146,169,176,209));
 if(name==='line')front=.34*pulse(f,298,323,344,371);
 if(name==='hiss')front=.39*pulse(f,36,62,120,158)+.61*pulse(f,81,105,114,139);
 let waist=P(-3,(hh+hs)*.5+2+flex*9+down*3+snarl*3);
 let tail=[],r=hip.slice();
 const backward=dir*(speed<0?-1:1);
 let lagTurn=s.turn.map(k=>pulse(f,k-18,k+2,k+19,k+42)).reduce((v,w)=>v+w,0);
 for(let i=0;i<22;i++){
  let a=i/21,back=start*yaw(s.turn,f-a*14,16);
  let slope=mix(.65+.35*sin(a*PI*1.7+f*.061)-1.31*a*a+.4*down,.19*sin(f*.22-i*.25)-.28+flex*.27,runP);
  slope+=.78*lagTurn*sin(a*5+1.5)-.44*snarl+.39*cos(.069*f-i*.13)*a;
  slope=mix(slope,1.16*(1-step(i,0,5))-.08*sin(a*9),sit);
  if(airborne)slope=mix(slope,.39*sin(i*.22+f*.056),airborne);
  r=pt(r,-back*cos(slope)*3.08+turn*2.16*sin(PI*a),sin(slope)*3.05);r[1]=Math.min(-2-rock,r[1]);tail.push(r);
 }
 let legs=[];
 for(let i=0;i<4;i++){
  const fore=i>=2,near=i%2,side=near?1:-1;
  const offset=mix([.05,.55,.32,.82][i],[.61,.69,.12,.20][i],run);
  const u=(phase-offset+100)%1,duty=mix(.66,.175,run);
  let plant=u<=duty;
  const tr=clip((u-duty)/(1-duty)),w=sin(tr*PI);
  let stepX=(plant?duty*.5-u:duty*(step(tr,0,1)-.5))*length*backward;
  let toeX=(fore?len+2:-len-4)+side*(fore?6:-6)*(1-.86*drive);
  let foot=P(toeX+stepX*drive,0,side*(fore?7:9));foot[1]=-rock-(5+11*run)*w*drive;
  const root=pt(fore?shoulder:hip,side*D*1.8+side*turn*4,fore?1:0);
  if(fore)root[0]+=D*drive*(.13*stepX+2.2*cos(cycle))*(1-airborne);
  if(sit&&!fore)foot=lerp(foot,P(-len+8+side*4,0,side*4),sit);
  if(lap){foot[0]+=D*lap*(fore?4:-4);if(fore)foot[0]+=side*lap*5;}
  if(!plant&&runP){
   const extension=sin(PI*tr)*sin(2*PI*(tr-.48));
   foot[0]+=D*runP*extension*(fore?23:27);
   foot[1]-=runP*w*(fore?2.4:4);
  }
  let swipe=name==='bat'?(near?pulse(f,91,101,105,116):pulse(f,42,56,59,75)):near?reach:reach*(pounce?.9:.66);
  if(airborne>0){
   const jumpH=fore?16+reach*13:10+7*run;
   foot=lerp(foot,P((fore?1:-1)*(len+(fore?19:21)+side*6),jumpH+side*4,side*6),airborne);
  }
  if(fore&&swipe>0){
   let tx=len+mix(24,36,swipe)-(!near?6:0);
   if(name==='bat'&&!near)tx=len+38;
   let alt=hs+(name==='bat'?5:pounce?4:name==='vault'?-15:name==='low'?-15:-8)+side*3;
   if(name==='brace'&&f>209)alt+=10;
   foot=lerp(foot,P(tx,alt,side*4),swipe);
  }
  if(fore&&name==='bat'&&!near)foot=lerp(foot,P(len+37,hs-9),pulse(f,44,53,58,70));
  if(fore&&name==='brace'){
   let t=pulse(f,116,135,141,156);
   foot=lerp(foot,P(near?56:51,near?40:43),t);
   if(near)foot=lerp(foot,P(57,53),pulse(f,227,239,240,248))
  }
  if(fore&&near&&name==='turn')foot=lerp(foot,P(55,45),pulse(f,317,332,334,344));
  const farY=Math.min(-2,foot[1]-2);
  let paw=[foot[0],farY],ankle;
  if(fore){
   let ang=clip(atan2((paw[0]-root[0])*dir,paw[1]-root[1]),-1.14,1.49);
   ankle=pt(paw,-dir*(2+5*sin(ang)), -5.5*cos(ang));
  }else{
   ankle=pt(paw,-dir*(7+2*runP+sit*4),-10+sit*5+w*runP*4);
  }
  const L=fore?17.8:19.5,M=fore?18.4:18.6,span=dist(root,ankle);
  if(span>L+M-.2){
   const dest=lerp(root,ankle,(L+M-.2)/span);
   if(airborne>.3||swipe>.25||w>.19) {paw=pt(paw,dest[0]-ankle[0],dest[1]-ankle[1]);ankle=dest}
   else {root[0]-=dest[0]-ankle[0];root[1]-=dest[1]-ankle[1]}
  }
  let joint=hinge(root,ankle,L,M,(fore?1:-1)*dir);
  if(!fore&&sit>0)joint=lerp(joint,P(-len+14+side,9+side),sit);
  legs.push([root,joint,ankle,paw]);
 }
 if(curl){
  const radius=cos(twist);
  const project=(p,sign=0)=>{
   const y0=clip((p[1]+24)*.72,-10,13);
   p[1]=mix(p[1],-15+radius*y0+sin(twist)*sign*4,curl);
   p[0]+=curl*sign*5*sin(twist)
  };
  [hip,shoulder,waist,head,...tail].forEach(p=>project(p));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   let a=legs[i][j];project(a,i%2?1:-1);
   a[1]-=curl*j*3*(.56+.41*sin(f*.13+i));a[0]+=curl*(i>=2?-1:1)*j*3.1;
  }
  tilt-=curl*.37;front+=curl*.78;
  head[1]=Math.min(-11.8,head[1]);
 }
 const scale=s.h?.87:1,world=([x,v])=>[cx+(x-cx)*scale,-y+(v+y)*scale];
 return {scale,world,cx,y,D,dir,hip,shoulder,waist,head,tilt,front,tail,legs,turn,pace:speed,down,reach,sit,lap,snarl,run:runP,curl,roll:twist,f};
}
