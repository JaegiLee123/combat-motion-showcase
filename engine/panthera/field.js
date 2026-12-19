import {prepare,abs,add,at,atan2,blend,clamp,cos,dist,hash,hypot,isMiss,max,min,mix,PI,sin,smooth,windowed} from './rig.js?v=20261219_224021_gemini';
import {floorY} from './habitat.js?v=20261219_224021_gemini';
const TAU=2*PI;
function oval(g,x,y,w,h,tint,angle=0){
 if(w<=0||h<=0)return;
 g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=tint;g.fill()
}
function wedge(g,x,y,x1,y1,r,tint){
 let inv=r/(hypot(x-x1,y-y1)||1),nx=(y1-y)*inv,ny=(x-x1)*inv;
 g.beginPath();g.moveTo(x-nx,y-ny);g.lineTo(x1,y1);g.lineTo(x+nx,y+ny);g.closePath();
 g.fillStyle=tint;g.fill()
}
const cut=[[7,142,727,325],[776,52,750,388],[17,590,721,352],[778,520,748,433]];
export function terrainArt([glade,falls,crag,plain,scrub],make){
 const pieces=cut.map(([x,y,w,h],i)=>{
  let tile=make(w,h),q=tile.getContext('2d');
  q.drawImage(scrub,x,y,w,h,0,0,w,h);
  let img=q.getImageData(0,0,w,h),buf=img.data;
  // The atlas is transparent. Clip the soft matte at its half-coverage edge.
  for(let k=3;k<buf.length;k+=4)buf[k]=clamp((buf[k]-112)*.08)*255;
  q.putImageData(img,0,0);return tile
 });
 const plates={glade,falls,crag,plain};
 // A tilted seam across the rock platform, with a separate lower fragment.
 // Its fall is the same time-dependent surface used by all four feet.
 function fault(g,s,f,cam){
  if(!s.shelf)return;
  const [a,b,start,end,level]=s.shelf;
  const h=floorY(s,b,f);
  const jitter=smooth(f,start-19,start-3);
  if(jitter===0)return;
  const d=h/level,t=f-start;
  // Points on the rim run from the far bank to the foreground.
  const edge=[[a+68,-39],[a+52,-36],[a+54,-31],[a+34,-27],[a+29,-12],[a+5,1],[a+16,19],[a-18,37],[a-45,70],[a-119,91],[a-148,114],[a-268,186],[a-329,286]];
  const count=edge.length-1;
  g.save();
  // Render the slip face underneath the broken edge. The top stays fixed.
  for(let j=0;j<count;j++){
   let [x,y]=edge[j],[X,Y]=edge[j+1];
   if(h>.1){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineTo(X+h*.71,Y+h+6);g.lineTo(x+h*.71,y+h+6);g.closePath();
    g.fillStyle=['#15152d','#343353','#15122a','#34304b','#17172c','#363758'][j%6];g.fill();
    for(let u=1;u<=5;u++){
     const v=u/6,px=mix(x,X,v),py=mix(y,Y,v);
     wedge(g,px,py,px+h*.72,py+h,1+hash(j*u)*4,u%2?'#080d2070':'#6c5f793d')
    }
    wedge(g,X,Y,X+h,Y+h,4.8,'#101329')
   }
   if(f>start-12-j){
    wedge(g,x,y+2,X,Y+2,(3.7+d*6)*jitter,'#0b1027');
    wedge(g,x,y-1,X,Y-1,2.5*jitter,'#dc9f95');
    wedge(g,x,y+.3,X+vdir(j)*32,Y-3,1.61*jitter,'#15142b')
   }
  }
  g.restore();
  function vdir(j){return j%2?1:-1}
  if(t<=0)return;
  // The facet breaks into angular blocks as the right bank settles. The
  // slower dust tongue follows once the largest fragments have landed.
  for(let j=0;j<62;j++){
   let seed=13*j+11,k=1+Math.floor(10*hash(seed)),a=hash(seed+5),b=hash(seed+15),v=hash(31*seed);
   let [x,y]=edge[k],[X,Y]=edge[k+1];
   const size=h*(.13+.15*v);
   let px=mix(x,X,a)+h*(b*.68+.03),py=mix(y,Y,a)+h*(b*.93+.12);
   const q=size*(.47+a*.86);
   wedge(g,px-q,py+4,px+q*1.45,py+1,q*.56,'#161126');
   wedge(g,px+.1*q,py+2,px+q,py-q*.86,q*.77,j%3?'#242039':'#383047');
   wedge(g,px-.71*q,py+q*.1,px+q,py-q*.81,q*.59,j%3?'#46435d':'#554968');
   wedge(g,px-.64*q,py,px+q*.9,py-q*.82,q*.12,j%2?'#c9878c':'#726d87')
  }
  if(t<105){
   for(let j=0;j<42;j++){
    let k=hash(j*41+44),r=hash(j*13+31),v=hash(j*77+8),u=(t-13-26*k)/(42+34*r);
    if(u<0||u>=1)continue;
    const px=a+113*(v-.47)+u*(155*r+3),py=9+42*v-u*(86+157*v);
    const span=8+u*(29+43*r);
    g.globalAlpha=(.06+.22*k)*sin(PI*u)**1.25;
    oval(g,px,py,span,span*.7,j%2?'#c2b2bf':'#a998a5',-u*1.3)
   }
   g.globalAlpha=1
  }
  for(let j=0;j<46;j++){
   let k=2+Math.floor(7*hash(j+27)),[x,y]=edge[k],r=hash(3*j+38),v=hash(17*j+11),u=hash(11*j+52);
   let tick=t-v*18;if(tick<0)continue;
   const p=clamp(tick/(24+11*r)),dist=32+u*148;
   let px=x+p*dist,py=y+level*p-4*p*(1-p)*(28+r*56),w=3+9*v;
   let angle=p*6*r;
   g.save();g.translate(px,py);g.rotate(angle);
   g.beginPath();g.moveTo(-w,1);g.lineTo(-w*.33,-w*.72);g.lineTo(.77*w,-.53*w);
   g.lineTo(w,w*.38);g.lineTo(-w*.32,w*.86);g.closePath();g.fillStyle='#161427';g.fill();
   wedge(g,-w*.24,-w*.19,w*.76,-w*.5,w*.55,j%2?'#837487':'#554d73');
   wedge(g,-w*.93,0,w*.73,-w*.48,w*.18,'#d18f88');
   g.restore()
  }
 }
 function sunken(g,s,f,cam,img,x,top,width){
  const [a,b,start,end,level]=s.shelf,h=floorY(s,b,f);
  if(h<.1)return;
  // Only the foreground layer settles, while distant cliffs remain stationary.
  const foot=384+cam.z*(a-cam.cx+.71*h),dy=cam.z*h;
  g.save();g.beginPath();g.moveTo(foot+70,top-61+dy);
  g.lineTo(foot+37,top-33+dy);g.lineTo(foot+23,top-18+dy);g.lineTo(foot,top+dy);
  g.lineTo(foot+8,top+16+dy);g.lineTo(foot-21,top+43+dy);
  g.lineTo(foot-108,top+95+dy);g.lineTo(foot-282,top+194+dy);g.lineTo(foot-360,510);
  g.lineTo(850,510);g.lineTo(850,top-61+dy);g.closePath();g.clip();
  g.globalAlpha=smooth(h,0,8);
  g.drawImage(img,0,Math.floor(img.height*.688),img.width,Math.ceil(img.height*.312)-1,x+dy*.45,top-62+dy,width,495-top);
  g.fillStyle='rgba(25,16,47,'+(.27*h/level)+')';g.fillRect(0,0,768,432);g.restore()
 }
 function paintPlate(g,s,f,cam){
  let img=plates[s.biome],ridge=s.biome==='crag',wet=s.water,plain=s.biome==='plain';
  let start={glade:.83,falls:.785,crag:.768,plain:.856}[s.biome];
  let top=cam.ground,move=s.id==='chase'?cam.cx-437:cam.cx;
  let height=max((top+2)/start,485+37*(cam.z-.8)),width=max(918,img.width/img.height*height);
  let x=(768-width)*.5-(width-770)*.47*Math.tanh(move/(s.id==='chase'?725:548));
  let split=Math.floor(start*img.height),y=top-height*start;
  g.drawImage(img,0,0,img.width,split,x|0,y|0,width|0,Math.ceil(top-y)+1);
  g.drawImage(img,0,split,img.width,img.height-split,x|0,top|0,width|0,Math.ceil(433-top));
  if(s.shelf)sunken(g,s,f,cam,img,x,top,width);
  let mist=g.createLinearGradient(0,0,0,432);
  mist.addColorStop(0,ridge?'#38104414':'#11163919');mist.addColorStop(.38,'#8abec51a');
  mist.addColorStop(.65,plain?'#424d7e52':wet?'#0b566b25':ridge?'#5e579119':'#7488982d');
  mist.addColorStop(1,ridge?'#19123658':'#07182987');g.fillStyle=mist;g.fillRect(0,0,768,432);
  if(s.slope){
   g.beginPath();g.moveTo(-1,445);
   for(let j=0;j<=32;j++){let X=j*24;g.lineTo(X,top-24+cam.z*floorY(s,cam.cx+(X-384)/cam.z))}
   g.lineTo(769,445);g.closePath();
   let earth=g.createLinearGradient(0,top-32,0,435);
   earth.addColorStop(0,'#53424e');earth.addColorStop(.38,'#2f3243');earth.addColorStop(1,'#101e2c');
   g.fillStyle=earth;g.fill()
  }
  if(wet){
   // Falling streaks and drifting atomised water stay at the foot of the falls.
   for(let j=0;j<46;j++){
    let a=hash(j*7),t=(f*.021+hash(j*13+1))%1;
    let u=.737+.075*a+.022*t;
    let px=x+width*u,py=y+(.239+.30*t)*height;
    g.globalAlpha=.13*sin(PI*t);
    wedge(g,px,py,px+.8,py+15,1.3,'#e2ffff');
    oval(g,px,top-height*.22-t*8,6+a*26,3+a*7,'#e4fffe');
   }
   g.globalAlpha=1
  }
  if(s.id==='rush'){
   const p=windowed(f,104,123,128,166);
   g.fillStyle='rgba(29,19,56,'+p*.17+')';g.fillRect(0,0,768,432)
  }
  for(let j=1;j<=25;j++){
   let r=hash(j*18),t=f*(.25+r*.66),ox=hash(j*7)*930;
   let x=((ox+t-cam.cx*.22+1032)%910)-80,y=36+hash(j*3)*245+16*sin(.029*f+j);
   g.globalAlpha=(.17+.16*sin(f*.043+j))*((ridge||plain)?.75:1);
   wedge(g,x,y,x+1+4*r,y-1.8,1.15,wet?'#d4ffff':plain?'#fef6b6':'#affacf')
  }
  g.globalAlpha=1
 }
 function asset(g,index,x,y,w,h,flip=1,angle=0,lean=0){
  g.save();g.translate(x,y);g.scale(flip,1);g.rotate(angle);g.transform(1,0,lean,1,0,0);
  g.drawImage(pieces[index],-w/2,-h,w,h);g.restore()
 }
 function grass(g,x,y,w,h,f,s,pair,alpha=1){
  let dip=0,sway=0;
  if(pair.length){
   // Compute from track history so a pause, scrub or replay restores the
   // same pressure. The stalks bow with travel, then spring past upright.
   const frames=prepare(s).frames;
   let signed=0,load=0,press=0,release=0,normal=0;
   for(let n=0;n<=27;n+=3){
    let mag=0,tilt=0;
    for(const c of frames[max(f-n,0)]){
     const b=(1-smooth(abs(c.x-x),50,166))*(1-c.air);
     const dir=clamp(c.speed*.27+(x-c.x)*.008,-1,1);
     if(b>mag){mag=b;tilt=dir}
    }
    let k=Math.exp(-n/6.3);normal+=k;
    if(n===0)press=mag;
    load+=k*mag;signed+=k*tilt*mag;
    release+=k*max(0,mag-press)*sin(.225*n)*tilt;
   }
   dip=(press*.56+.44*load/normal)*(s.id==='ambush'?.67:.79);
   sway=clamp((signed-1.45*release)/normal,-1,1)
  }
  const wind=.087*sin(f*.047+x*.023)+.041*cos(f*.09-x*.14);
  g.globalAlpha=alpha;
  asset(g,2,x,y,w,h*(1-dip),1,0,wind-.65*sway);g.globalAlpha=1
 }
 // The mossy trunk and its crown have different pivots. The fork snaps at
 // the point struck by the hip, pitches up, spins and comes to rest on the path.
 function snag(g,x,y,w,f,impact){
  const log=pieces[1],base=x-w/2,root=base+w*.059,ground=y+6;
  const t=f-impact,kick=windowed(t,0,2,4,18);
  let step=smooth(t,0,13);
  g.save();g.translate(base+step*12,ground);
  g.rotate(-.023*kick);
  const sy=180;
  g.beginPath();g.moveTo(0,-77);g.lineTo(18,-77);g.lineTo(25,-66);
  g.lineTo(167,-80);g.lineTo(w,-77);g.lineTo(w,5);g.lineTo(0,3);g.closePath();g.clip();
  g.drawImage(log,0,-sy,w,sy);g.restore();
  // Bough from the same cutout. Separate it exactly on the coarse bark seam.
  const u=clamp(t/27),bounce=windowed(t,27,32,33,38);
  const r=(1-u)*u;
  let qx=root+103*u+13*bounce,qy=y-74+73*u-282*r-14*bounce;
  g.save();g.translate(qx,qy);
  let raised=smooth(t,-6,0),tilt=1.14*(1-(1-u)**2)+.115*raised+.093*bounce;
  g.rotate(tilt);g.scale(1.09,1.56);
  g.beginPath();g.moveTo(-24,3);g.lineTo(6,8);g.lineTo(30,3);g.lineTo(34,-7);
  g.lineTo(55,-18);g.lineTo(141,-28);g.lineTo(152,-107);g.lineTo(-33,-114);g.closePath();g.clip();
  g.drawImage(log,-w*.059,-101,w,180);g.restore();
  if(t<0)return;
  for(let j=0;j<7;j++){
   let a=hash(13*j+11),b=hash(j+21);
   let px=root+11*step+(b-.3)*18;
   wedge(g,px,y-60,px+(a-.4)*11,y-74-12*a,4,'#2e1b23');
   wedge(g,px,y-60,px+(a-.4)*11,y-73-12*a,2.3,'#edba77')
  }
  for(let j=0;j<14;j++){
   let a=hash(71*j+1),b=hash(31*j+33),v=hash(j+4),z=max(t-j*.19,0);
   let u=clamp(z/(17+18*b));
   let px=root+(194*a-26)*u+5*b,py=y-72+(66+v*13)*u-4*u*(1-u)*(22+116*v);
   let angle=v*5+(z<38?z:38)*a*.26*(1-u)+u*.12,dx=cos(angle)*(5+a*8),dy=sin(angle)*(5+a*8);
   wedge(g,px-dx,py-dy,px+dx,py+dy,4.3,'#2d1321');
   wedge(g,px-dx,py-dy-1.2,px+dx,py+dy-1.2,2.38,j%2?'#eebb7f':'#9d6849')
  }
 }
 // Shallow S-shaped tracks swing apart around the roots. Edge pebbles
 // and compacted earth are in world-space so the animals actually cross them.
 function fork(g,s,f){
  const mid=s.id==='pass'?78:647;
  function bend(x){return Math.exp(-((x-mid)**2)/(2*(s.id==='pass'?239:185)**2))}
  function y(x,d){return d*44*bend(x)}
  for(let d of [-1,1]){
   for(let side of [1,-1]){
    for(let j=0;j<24;j++){
     let a=mid-540+j*45,b=a+54;
     const yy=y(a,d),yb=y(b,d);
     const w=19+5*hash(35*j);
     wedge(g,a,yy+2*side,b,yb,w,d>0?'#6c696426':'#90969522');
     wedge(g,b,yb-3*side,a,yy,w,d>0?'#655e5721':'#787d7722');
     for(let m=0;m<4;m++){
      let seed=322*j+m+3+d*3+side;
      let r=hash(3*seed),x=a+r*46,h=y(x,d)+side*(15+13*hash(seed*7));
      wedge(g,x,h,x+13+15*r,h-2,1.1,j%3?'#17292f54':'#e4cea73c');
      if(r>.75)oval(g,x,h-2,4,1.7,'#5040357a')
     }
    }
   }
  }
  oval(g,mid,1,123,21,'#26332b54');oval(g,mid,-1,105,13,'#27372676');
  for(let j=0;j<16;j++){
   let x=mid-99+203*hash(j*13+22),h=5+14*hash(j*7),u=(.5-hash(j*5+7))*10;
   wedge(g,x,-2,x+u,-h,2.1,j%2?'#8b9853':'#666c47')
  }
 }
 // Loam follows the same curve as the pads. The track through the leaf litter
 // appears in the wake of the roll and stays attached when the camera moves.
 function hillside(g,s,f,cam){
  const lo=Math.floor((cam.cx-444/cam.z)/67),hi=Math.ceil((cam.cx+444/cam.z)/67);
  function ground(x,v){return v+floorY(s,x,f)}
  for(let k=lo-2;k<=hi+2;k++){
   let x=k*67;
   for(let j=0;j<25;j++){
    let seed=77*k+j*4+38,u=hash(seed),v=hash(40*seed+21),a=x+67*u,y=-26+v*200;
    let w=28+74*hash(7*seed),r=hash(62*seed+1);
    wedge(g,a,ground(a,y),a+w,ground(a+w,y+4*r),3+12*r,j%2?'#88674630':'#16192735');
    if(j%3===0)wedge(g,a-2,ground(a,y-1),a+w*.81,ground(a+w*.81,y-2),1.8,'#bea1742c')
   }
   for(let j=0;j<38;j++){
    let seed=121*k+3*j-2,u=hash(seed),v=hash(29*seed),r=hash(13*seed),a=x+67*u;
    let plane=-23+156*v,drift=0;
    if(a>-331&&a<178&&plane<53){
     const t=f-209+.23*a;
     let away=smooth(t,0,19);
     drift=away*(plane>8?27:-9)*u;
     let next=a-away*53;
     if(t>0&&plane<16){
      wedge(g,a,ground(a,plane+2),a+93,ground(a+93,plane+2.4),4.6,'#2015226c');
      wedge(g,a-3,ground(a,plane),a+42,ground(a+42,plane-.5),1.5,'#7d604c88')
     }
     a=next;drift-=sin(PI*away)*(19+r*37)
    }
    const py=ground(a,plane+drift),dx=5+12*u,dy=-3+4*r;
    wedge(g,a,py+1,a+dx,py+dy+1,3.3,'#201e2b9c');
    wedge(g,a,py,a+dx,py+dy,2.5,j%3===0?'#a36f40a8':r>.6?'#a9a25c98':'#7c67399c')
   }
  }
 }
 function objects(g,s,f,cam,pair,level){
  let divider=(s.id==='pass'&&f<175)||s.id==='warning';
  if(level!==Number(divider))return;
  for(let [id,x,y,w] of s.objects||[]){
   y+=floorY(s,x,f);
   const sign=Math.sign(x)||1;
   let drop=s.signals.find(k=>k[1]==='break'),r=drop?smooth(f,drop[0],drop[0]+19):0;
   let quake=s.signals.reduce((a,b)=>a+(b[1]==='bark'?windowed(f,b[0],b[0]+2,b[0]+6,b[0]+16)*sin(f)*.022:0),0);
   oval(g,x,y,w*.54,7,'#0c102371');
   if(id==='rock'){
    const h=s.ledge?s.ledge[1]+29:w*.39;
    asset(g,0,x,y+13,w,h,s.ledge?1:-sign);
   }else if(id==='stump'){
    asset(g,3,x,y+6,w,w*.567,sign,quake);
   }else if(id==='log'){
    if(s.id==='mane')snag(g,x,y,w,f,drop[0]);
    else asset(g,1,x,y+9,w,w*.477,sign,quake);
   }else if(id==='twig'){
    for(let a of [-1,1])asset(g,1,x+a*w*(.22+.13*r),y+7-r*(1-r)*43,w*.54,27,a,a*(.67*r*(1-r)-.04))
   }else if(id==='hurdle'){
    asset(g,1,x,y+7,w,86,-1)
   }
  }
 }
 // Reed curtain at the blind turn. The first swipe bends the left clump;
 // as the lion springs, the longer stalks shear away from its path, seed first.
 function blind(g,f,front){
  let cut=smooth(f,75,91),burst=smooth(f,108,128);
  if(!front){
   for(let j=-3;j<=5;j++){
    let p=j*91,h=95+hash(53*j)*34,shift=sin(.052*f+j)*.26;
    let cover=1-smooth(abs(p-74),51,290);
    asset(g,2,p,-7,159,h*(.61+cover*.32)*(1-.46*burst*cover),1,0,shift-.17)
   }
   return
  }
  for(let j=0;j<4;j++){
   let x=[-12,39,92,137][j];
   const right=j>1;
   let start=right?108:72,open=smooth(f,start,start+17),d=right?1:-1;
   let h=[76,102,107,94][j]+sin(f*.097+3*j)*5;
   const wind=.09*sin(.053*f+1.36*j);
   let shift=(.2+open*.69)*d;
   let leave=windowed(f,start,start+7,start+10,start+24);
   g.globalAlpha=1-.14*open;
   asset(g,2,x+d*27*open,9+4*j,120+18*j,h*(1-.74*open),d,0,-shift*d-wind-.66*leave);
   g.globalAlpha=1;
   // Detached plumes arc over the withdrawing forepaw then fall to the side.
   for(let k=0;k<8;k++){
    const seed=k*11+j*13,t=f-start-hash(seed)*8;
    if(t<0||t>66)continue;
    let u=t/66,v=hash(seed+33),r=hash(7*seed+11);
    let px=x+d*(27*r+u*(56+115*r))+u*u*54;
    let py=-h*(1-u)-(189+206*v)*u*(1-u);
    let dir=-.63+v*2.72+2.15*u,dx=cos(dir)*10,dy=sin(dir)*9;
    g.globalAlpha=clamp(1.2-u);
    wedge(g,px,py,px+dx,py+dy,1.9,'#6e563e');
    wedge(g,px-1,py-1,px+dx,py+dy,1.37,'#fff6d6')
   }
   g.globalAlpha=1
  }
 }
 function scatter(g,s,f,cam,pair){
  let crag=s.biome==='crag',plain=s.biome==='plain';
  if(s.slope)hillside(g,s,f,cam);
  fault(g,s,f,cam);
  const lo=Math.floor((cam.cx-421/cam.z)/96),hi=Math.ceil((cam.cx+421/cam.z)/96);
  for(let j=lo-1;j<=hi+1;j++){
   let x=j*96+hash(7*j+1)*36;
   if(!s.water&&!crag){
    let h=(plain?30:41)+hash(j*11)*42;
    if(s.id==='pass'||s.id==='warning')h+=27;
    grass(g,x,(s.id==='pass'||s.id==='warning'?-62:-20)+floorY(s,x,f),102+hash(j*5)*91,h,f,s,[],.89);
   }
   for(let k=0;k<9;k++){
    let v=hash(j*13+k*213+3),u=hash(j*88+k*17+12),xx=x+101*u;
    let yy=floorY(s,xx,f)+v*99-34;
    if(s.water){
     let h=sin(f*.063+v*24);
     wedge(g,xx,yy,xx+11+18*v,yy+h*.5,.5+u*1.2,'#e7fdff61');
     if(k===2)oval(g,xx,yy+1,7+u*10,3,'#173c4e94')
    }else{
     wedge(g,xx,yy,xx+12+24*v,yy-1.2,1+v,plain?'#423b6340':'#020e2033');
     if(k%4)continue;
     oval(g,xx,yy,4+6*u,2+2*u,'#0a102448');
     wedge(g,xx,yy-2,xx+5+5*u,yy-2,2.4+2*v,plain?'#807790':crag?'#565576':'#2c313e');
     wedge(g,xx-1,yy-4,xx+7,yy-3,.84,crag?'#f18d74':'#99aea4')
    }
   }
  }
  for(let x of s.brush||[])grass(g,x-33,floorY(s,x,f)-9,183,89,f,s,pair,.93);
  if(s.id==='ambush')blind(g,f,false);
  if(s.id==='pass'||s.id==='warning')fork(g,s,f);
  objects(g,s,f,cam,pair,0)
 }
 function nearField(g,s,f,cam,pair){
  for(let x of s.brush||[]){
   if(s.id==='ambush'&&x>0&&x<200)continue;
   let h=56+33*hash(31*x);

   const cover=max(...pair.map(c=>(1-smooth(abs(c.head[0]-x),47,111))*smooth(c.head[1],-127,-38)));
   if(s.id!=='ambush')h*=1-.83*cover;
   grass(g,x,10+floorY(s,x,f),163,h,f,s,pair);
  }
  if(s.id==='ambush')blind(g,f,true);
  if(!s.water&&s.biome!=='crag'){
   for(let j=-4;j<10;j++){
    let x=j*236+21;
    if(abs(x-cam.cx)>580/cam.z)continue;
    let y=(432-cam.ground)/cam.z+24;
    grass(g,x+cam.cx*-.082,y,181,58+hash(j*3)*30,f,s,[],.73)
   }
  }
 }
 return {paintPlate,scatter,objects,nearField}
}

// Material responses are released on their own frame and follow gravity even
// in a short action hold. Wind carries pale seeds farther than bark and gravel.
export function breakaway(g,s,f,cam,front){
 for(const [start,kind,x] of s.signals){
  const t=f-start;
  if(t<0||t>116)continue;
  const y=floorY(s,x,f),birds=kind==='flock',wet=['spray','splash'].includes(kind);
  let wind=kind==='leaves'||kind==='seed',rock=kind==='stone'||kind==='burst',wood=kind==='bark'||kind==='break';
  if(birds&&!front){
   for(let j=0;j<11;j++){
    let a=t-j*1.06;if(a<0)continue;
    let p=x-125+hash(j*71)*175+a*(2.35+hash(j*3)*2.4);
    let h=-87-(1-Math.exp(-a*.026))*(97+hash(j*7)*139);
    let flap=sin(a*.475+j)*6;
    g.globalAlpha=1-smooth(a,67,98);
    wedge(g,p,h,p-7,h-2-flap,1.5,'#152133');wedge(g,p,h,p+6,h-2-flap*.61,1.35,'#1c263a')
   }
   g.globalAlpha=1;continue
  }
  if(birds)continue;
  let n=wet?(kind==='spray'?89:41):wind?34:kind==='burst'?62:24;
  for(let j=0;j<n;j++){
   if(Boolean(j%3===1)!==front)continue;
   let seed=start+14.4*j,k=hash(seed*2),v=hash(seed+3),w=hash(seed*7),age=t-w*5;
   if(age<0)continue;
   let height=s.ledge&&start<120?98:wood&&kind!=='break'?45:wind?49:0;
   if(s.id==='mane'&&kind==='break')height=81;
   let dx=(v-.5)*(wet?10:rock?9:wind?7:6),dy=-(2+k*(wet?(kind==='spray'?11:7):wind?4.45:7));
   let grav=wind?.059:wet?.28:.319,xx=x+dx*age+(k-.55)*(wind?72:27);
   let drop=dy*age+grav*age*age;
   let yy=y-height+drop;
   if(wind){
    xx+=.018*age**2+6*sin(age*.081+seed);
    yy+=cos(.133*age+j)*7;
   }
   if(yy>y+5||age>90)continue;
   g.globalAlpha=clamp(1-age/(wind?99:70))*(front?.97:.75);
   if(wet){
    let width=1.2+k*2.76;
    wedge(g,xx,yy,xx-1.6*dx,yy-(dy+2*grav*age)*1.7,width,'#175e91');
    wedge(g,xx,yy,xx-1.4*dx,yy-(dy+2*grav*age)*1.5,width*.74,j%3?'#f2ffff':'#96e9ff')
   }else{
    let a=w*TAU+age*(.14+v*.21),m=wind?3+2*k:wood?3+8*k:2+k*3;
    let col=wind?(kind==='leaves'?(j%2?'#98b154':'#e4b748'):'#fff3cc'):rock?'#716287':'#b67c43';
    let yv=sin(a)*m,xv=cos(a)*m;
    wedge(g,xx-xv,yy-yv,xx+xv,yy+yv,m*.52,wind?'#4c5632':'#160f24');
    wedge(g,xx-xv,yy-yv-1,xx+xv,yy+yv-1,m*.28,col)
   }
  }
  g.globalAlpha=1;
  if(wet&&t<38&&!front){
   for(let j=0;j<4;j++){
    g.strokeStyle='rgba(214,255,255,'+(.69*(1-t/38))+')';g.lineWidth=1.5;
    g.beginPath();g.ellipse(x+sin(j*13)*35,y+j*2,15+t*(1.8+.44*j),4+t*.25,0,0,TAU);g.stroke()
   }
  }
 }
}
// Momentum carries a sheet of water ahead of the skidding shoulder. A darker
// root attached to the ripple, a translucent body and broken white crests.
export function spray(g,s,f,front){
 if(!s.water)return;
 // A forced slide displaces water to either side of the shoulder. The tall
 // far sheet clears the silhouettes; the near curtain breaks below the eyes.
 for(const [start,kind,x] of s.signals){
  if(kind!=='spray')continue;
  const t=f-start;if(t<1||t>58)continue;
  const yaw=s.id==='slip'?-1:1;
  if(front){
   for(let side of [1,-1]){
    const dir=yaw*side,p=clamp(t/55);
    for(let j=0;j<6;j++){
     let a=16+j*2+3*sin(t*.1+j);
     let X=x+dir*p*91,Y=6+2*j;
     let w=30+244*p+8*j;
     g.globalAlpha=(1-p)**1.3*(.58+j*.07);
     g.strokeStyle=j%3===0?'#e4feff':'#9ce2ef';g.lineWidth=j%3===0?2.2:1.32;
     g.beginPath();g.ellipse(X,Y,w,a*p+4,0,side===1?.01:.58*PI,side===1?.92*PI:2.13*PI);g.stroke()
    }
   }
   g.globalAlpha=1;continue
  }
  for(let j=0;j<24;j++){
   const seed=start+j*61,r=hash(seed*2),u=hash(seed+151),v=hash(37*seed+3),d=j%3===0?-yaw:yaw;
   let lag=t-9*v;if(lag<0)continue;
   let width=9+u*16,vel=11.9+u*4.5;
   const tip=lag*vel-.349*lag*lag;
   if(tip<=0)continue;
   let loss=clamp(1-lag*.349/vel),k=loss**.86;
   let origin=x+(u-.57)*65;
   let X=origin+d*(lag*(4+5*r)+27*u),Y=-tip;
   let xo=origin+lag*1.7*d;
   let a=width*k*1.37;
   g.globalAlpha=min(1,lag/4)*min(1,k*3);
   if(loss>.21){
    for(let i=0;i<3;i++){
     const edge=a*(1-i*.31);
     g.beginPath();g.moveTo(xo-d*edge*1.88,2);
     g.quadraticCurveTo(mix(xo,X,.54)-d*edge,Y*.53,X,Y);
     g.quadraticCurveTo(mix(xo,X,.68),Y*.82,xo+d*edge*1.6,1);
     g.closePath();g.fillStyle=['#138fb6ac','#65e1f49f','#d8ffffcd'][i];g.fill()
    }
   }
   for(let m=0;m<6;m++){
    let z=hash(seed+14*m),mx=X+d*(m-2)*lag*.56,my=Y+(m-3)*lag*.41;
    let size=1+z*3;
    oval(g,mx,my,size*.77,size*1.65,'#118dba',d*.79);
    oval(g,mx,my-1,size*.59,size*1.36,'#efffff',d*.79)
   }
  }
  g.globalAlpha=1
 }
 const tints=['#045083','#1388b8','#45cbe1','#c9ffff','#f1ffff'];
 for(let [start,kind,x] of s.signals){
  const t=f-start;if(t<0||t>=49)continue;
  const huge=kind==='spray',dir=s.id==='slip'?-1:Math.sign(-x)||1;
  for(let j=0;j<(front?8:19);j++){
   let seed=59*j+start,r=hash(seed),u=hash(seed+4),v=hash(seed+11),age=t-4.5*v;
   if(age<0)continue;
   const side=j%4===0?-dir:dir;
   let V=front?3.1+u*4.8:6+u*6.1;
   V*=huge?1.07:.82;
   const lifetime=V/.29;
   if(age>lifetime)continue;
   let rise=age*V-.29*age*age,dx=side*(1.3+r*5.7);
   let sx=x+(v-.5)*(huge?84:55),tipX=sx+dx*age,tipY=-rise;
   let span=(1-age/lifetime)**.75*min(age/3,1);
   let w=(front?9:17)*(1+r)*span;
   g.globalAlpha=clamp(.69+span*.41)*min(1,(lifetime-age)/3);
   if(age<lifetime*.73){
    let v=(sx+tipX)*.5-side*14*span;
    let h=tipY*(age/lifetime<.46?.48:1.05);
    g.beginPath();g.moveTo(sx-w*1.6,3);g.quadraticCurveTo(v-w*.55,h,tipX,tipY);
    g.quadraticCurveTo(v+w*.43,h*.61,sx+w*1.42,4);g.closePath();
    g.fillStyle=j%2?'#59d7ec8c':'#0ea7ca88';g.fill();
    g.beginPath();g.moveTo(sx,1);g.quadraticCurveTo(v+1.1,h,tipX,tipY);
    g.quadraticCurveTo(v+side*w*.81,h*.76,sx+side*w,0);g.closePath();
    g.fillStyle=j%2?'#adffff91':'#f5ffffc1';g.fill()
   }
   let m=r*2+1.4;
   oval(g,tipX,tipY,m*1.2,m*1.72,tints[2],side*.48);
   oval(g,tipX-.6,tipY-1.3,m*.87,m*.92,tints[4]);
   for(let n=0;n<4;n++){
    const q=hash(n*17+seed),nx=tipX+(q-.5)*age*1.74,ny=tipY-age*q*1.1+sin(5*n+j)*4;
    oval(g,nx,ny,1.1+q,.87+1.5*q,tints[3+n%2])
   }
  }
  if(front&&t<42){
   const d=1-t/42;
   for(let j=0;j<57;j++){
    let v=hash(j*3+start),u=hash(j*818+4);
    let q=x+(v-.5)*(70+t*7.7),h=-u*7+2.9*sin(j+t*.22);
    g.globalAlpha=clamp(1.67*d)*.88;
    oval(g,q,h,4+14*u*d,1+3.7*v*d,j%3?'#edffff':'#91f3ff')
   }
  }
  g.globalAlpha=1
 }
}
export function scars(g,s,data,t,cam){
 // Pressed stones and pad marks remain in the same world coordinates as the
 // camera follows the next rush. In water they spread rather than stay put.
 for(const e of data.stamps){
  const v=t-e.f;
  if(v<0||v>(s.water?52:170))continue;
  const [x,y]=e.pt;
  if(abs(x-cam.cx)*cam.z>437)continue;
  if(s.water){
   g.strokeStyle='rgba(229,255,255,'+.63*(1-v/52)+')';
   g.lineWidth=1.25;g.beginPath();g.ellipse(x,y,15+v*1.27,2+v*.221,0,.22*PI,1.94*PI);g.stroke()
  }else{
   g.globalAlpha=(1-v/170)*.55;
   oval(g,x,y-1,9+6*e.w,2,'#160e21');
   for(let j=0;j<3;j++)wedge(g,x+e.d*6,y-.5-j,x-e.d*e.w*(16+j*8),y+.5-j,1.34,'#1c1a2b');
   g.globalAlpha=1
  }
 }
 if(s.biome!=='crag')return;
 for(const [start,id,x] of s.signals){
  if(id!=='burst'&&id!=='stone')continue;
  const t0=t-start;if(t0<0)continue;
  const fracture=id==='burst';
  const y=(s.ledge&&x< -280)?-98:floorY(s,x,t);
  if(fracture){
   for(let i=0;i<7;i++){
    let u=i*TAU/7+hash(i*7)*.86,last=[x,y];
    for(let j=1;j<=6;j++){
     let r=(11+11*hash(31*i))*j*smooth(t0,j-1,j+1);
     if(r<=0)break;
     let nx=x+cos(u)*r,ny=y+sin(u)*r*.32+(hash(i+j)-.5)*9;
     wedge(g,last[0],last[1]+1,nx,ny+1,(7-j)*.39,'#a993a0');
     wedge(g,...last,nx,ny,(7-j)*.51,'#1c1b34');last=[nx,ny]
    }
   }
  }
  for(let j=0;j<(fracture?26:11);j++){
   let r=hash(j*67+start),d=hash(j*11+2),u=hash(j+start),k=hash(j*31);
   let v=max(0,t0-r*6);
   let px=x+(u-.5)*(24+(fracture?253:153)*(1-Math.exp(-v*.068)));
   let py=y+15*k-8-abs(sin(v*(.098+d*.057)))*(15+29*d)*Math.exp(-v*.074);
   if(s.ledge&&x< -280&&px> -290)py+=98*smooth(v,9,38);
   let m=2+5*u;
   wedge(g,px,py,px+2*m,py+m*.35,.64*m,'#13152a');
   wedge(g,px,py-.65*m,px+1.6*m,py,.56*m,j%2?'#737c95':'#a5828a')
  }
 }
}
export function surface(g,s,cam,pair,f){
 if(!s.water)return;
 const fill=g.createLinearGradient(0,-7,0,51);
 fill.addColorStop(0,'#42a2afa1');fill.addColorStop(.29,'#258d9eac');fill.addColorStop(1,'#12759600');
 for(let c of pair){
  let [x,y]=c.head;
  if(y> -68||c.side>.2){
   let a=clamp(1-(abs(y)-35)/34);
   if(a<.01)continue;
   g.globalAlpha=.85*a;
   g.fillStyle=fill;g.beginPath();g.moveTo(x-76,1);
   for(let j=1;j<=15;j++)g.lineTo(x-76+10*j,-2+2.5*sin(f*.18+j*1.3));
   g.bezierCurveTo(x+64,32,x+13,56,x,43);
   g.bezierCurveTo(x-13,44,x-64,32,x-76,1);
   g.closePath();g.fill();
   for(let j=0;j<23;j++){
    let u=hash(j*14+17);
    let r=x+(u-.5)*143,h=sin(.161*f+j)*4+(j%4);
    wedge(g,r,h,r+3+14*u,h+1,1.55,j%3?'#edfffa':'#37bbe6')
   }
   g.globalAlpha=1
  }
 }
}
