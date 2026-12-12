// All marks are placed on the same native pixel grid as the fighters.
const INKS={
 common:['#633c39','#e89555','#ffd591','#fff4cd'],
 boxing:['#753346','#ef6950','#ffc067','#fff3c5'],
 wrestling:['#344753','#719d9b','#d9c49a','#fff0c9'],
 freestyle:['#463b62','#b576a1','#8fe1de','#fff1d4'],
 jiujitsu:['#304e53','#539f9c','#a5d7ad','#e6ffe1'],
 kickboxing:['#44395e','#9b7bb8','#9cbfe7','#f5eeeb'],
 muaythai:['#763a47','#fb7651','#ffbc68','#fff1be']
};
const GUARD=['#314a58','#6ba7b1','#b3e0d6','#ebffee'];
const DUST=['#475554','#748172','#b1aa87','#d5c5a0'];
const category={
 straight:'line',hook:'arc',upper:'rise',body:'line',backfist:'spin',elbow:'arc',
 knee:'rise',jumpKnee:'rise',round:'arc',calf:'low',low:'low',oblique:'line',
 front:'line',side:'line',high:'arc',spinKick:'spin',axe:'fall',leapKick:'arc',
 stepBack:'move',slip:'move',dash:'move',pivot:'move',feint:'move',escape:'move',
 parry:'guard',check:'guard',sprawl:'brace',
 shoot:'entry',clinch:'bind',pass:'bind',control:'bind',roll:'turn',lift:'turn',
 throw:'turn',sweep:'turn',trip:'turn',slam:'mat',splash:'mat',suplex:'mat',pound:'fall'
};
const TAU=Math.PI*2;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const unit=(x,y,fallback)=>{
 const n=Math.hypot(x,y);
 return n>.75?[x/n,y/n]:fallback;
};
const UP=[.42,-.91],DOWN=[.36,.93],FORWARD=[.99,-.12];
const orientation={rise:UP,fall:DOWN,low:[.92,.39],mat:[0,1],spin:[.95,-.31]};
const kickKinds=new Set(['round','calf','low','oblique','front','side','high','spinKick','axe','leapKick']);
const lastBeat=(skill,beat)=>skill.beats.at(-1)?.frame===beat.frame;

function pixel(c,x,y,color,size=1){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),size,size);
}
function line(c,x0,y0,x1,y1,color,width=1){
 if(!Number.isFinite(x0)||!Number.isFinite(y0)||!Number.isFinite(x1)||!Number.isFinite(y1))return;
 x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;
 let err=dx+dy;
 c.fillStyle=color;
 for(;;){
  c.fillRect(x0,y0,width,width);
  if(x0===x1&&y0===y1)break;
  const e=err*2;
  if(e>=dy){err+=dy;x0+=sx;}
  if(e<=dx){err+=dx;y0+=sy;}
 }
}
// Short filled ribbons and kite-shaped sparks. Scanline filling keeps points crispy at 2x.
function poly(c,color,points){
 const top=Math.ceil(Math.min(...points.map(p=>p[1]))),bottom=Math.ceil(Math.max(...points.map(p=>p[1])));
 c.fillStyle=color;
 for(let y=top;y<bottom;y++){
  const scan=y+.5,cuts=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const a=points[j],b=points[i];
   if((a[1]>scan)===(b[1]>scan))continue;
   cuts.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i+1<cuts.length;i+=2){
   const x=Math.round(cuts[i]),right=Math.round(cuts[i+1]);
   if(right>x)c.fillRect(x,y,right-x,1);
  }
 }
}
function lance(c,x,y,angle,length,width,color){
 const u=Math.cos(angle),v=Math.sin(angle),neck=.28*length;
 poly(c,color,[[x,y],[x+u*neck-v*width,y+v*neck+u*width],
  [x+u*length,y+v*length],[x+u*neck+v*width,y+v*neck-u*width]]);
}
function arc(c,x,y,rx,ry,from,to,color,width=1){
 const count=Math.max(3,Math.ceil(Math.abs(to-from)*Math.max(rx,ry)/3));
 let ax=x+Math.cos(from)*rx,ay=y+Math.sin(from)*ry;
 for(let i=1;i<=count;i++){
  const angle=from+(to-from)*i/count,bx=x+Math.cos(angle)*rx,by=y+Math.sin(angle)*ry;
  line(c,ax,ay,bx,by,color,width);ax=bx;ay=by;
 }
}
function seedOf(skill,beat){
 let h=beat.frame*97+(beat.hand??0)*13;
 for(let i=0;i<skill.id.length;i++)h=Math.imul(h,31)+skill.id.charCodeAt(i)|0;
 return h>>>0;
}
function noise(seed,n){
 let h=Math.imul(seed^(n+1)*1597334677,0x85ebca6b);
 h=Math.imul(h^(h>>>13),0xc2b2ae35);
 return ((h^(h>>>16))>>>0)/4294967296;
}
function direction(scene,group){
 const path=scene.trail,fallback=orientation[group]||FORWARD;
 if(!path||path.length<2)return fallback;
 const a=path[Math.max(0,path.length-4)],b=path.at(-1);
 return unit(b[0]-a[0],b[1]-a[1],fallback);
}
function ribbon(c,trail,thickness,palette,reach){
 if(!trail||trail.length<2)return;
 const points=[trail.at(-1)];
 let remaining=reach;
 for(let i=trail.length-2;i>=0&&remaining>.01;i--){
  const [x,y]=points.at(-1),dx=trail[i][0]-x,dy=trail[i][1]-y,n=Math.hypot(dx,dy);
  if(n<.1)continue;
  const use=Math.min(remaining,n);
  points.push([x+dx*use/n,y+dy*use/n]);remaining-=use;
 }
 if(points.length<2)return;
 points.reverse();
 const left=[],right=[];
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  const [u,v]=unit(b[0]-a[0],b[1]-a[1],FORWARD);
  const w=thickness*(.12+.88*Math.sin((i+.12)/(points.length-.7)*Math.PI*.77));
  left.push([points[i][0]-v*w,points[i][1]+u*w]);
  right.push([points[i][0]+v*w,points[i][1]-u*w]);
 }
 for(let i=1;i<left.length;i++){
  const newest=i===left.length-1;
  poly(c,palette[newest?1:0],[left[i-1],left[i],right[i],right[i-1]]);
  line(c,...left[i-1],...left[i],palette[newest?2:1]);
 }
}
function matCloud(c,x,floor,age,amplitude,seed,side=0){
 if(age<0||age>20)return;
 const count=Math.round(3+amplitude*2);
 for(let i=0;i<count;i++){
  const dt=age-(i%3);
  if(dt<0)continue;
  const travel=dt/(15+i%5);
  if(travel>=1)continue;
  const sign=side||(i%2?1:-1),r=noise(seed,i);
  const tx=x+sign*(3+i%3+dt*(.52+r*.95)*amplitude);
  const ty=floor-(2+r*4)*amplitude*Math.sin(Math.PI*travel);
  const size=Math.max(.45,(1.25+r*1.9)*Math.sqrt(amplitude)*(1-travel));
  poly(c,DUST[i%2],[[tx-size,ty],[tx-size*.7,ty-size*.6],[tx-.3,ty-size],
   [tx+size*.6,ty-size*.75],[tx+size,ty],[tx+.2,ty+1]]);
  if(size>1.5)line(c,tx-size*.53,ty-size*.57,tx,ty-size+.2,DUST[2]);
 }
}
function floorWake(c,x,age,power,palette){
 if(age<0||age>14)return;
 const rx=6+age*(1.8+power*.42),ry=2+age*.22;
 const color=age<4?palette[3]:age<8?palette[2]:DUST[1];
 arc(c,x,141,rx,ry,.05,1.27,color);
 arc(c,x,141,rx,ry,1.86,3.08,color);
 if(age<8)arc(c,x+1,140,rx*.67,ry*.70,3.42,5.76,palette[1]);
}
function movement(c,group,skill,beat,dt,scene,seed,palette){
 const defender=group==='brace'||(beat.kind==='escape'&&skill.role==='defender');
 const p=scene.poses[defender?1:0];
 const [x,y]=p.feet[beat.hand]||p.feet[0];
 if(group==='guard'||group==='brace'){
  const [bx,by]=scene.point;
  if(dt>=-2&&dt<=7){
   const r=6+Math.max(0,dt)*.9;
   arc(c,bx,by,r,r*1.16,-1.46,-.42,GUARD[2]);
   arc(c,bx,by,r,r*1.16,.12,1.25,GUARD[1]);
   if(dt>=0&&dt<=3)lance(c,bx+4,by-5,-.85,8-dt,1.55,GUARD[3]);
  }
  if(group==='brace')matCloud(c,x,140,dt,1.65,seed);
  return;
 }
 if(group==='entry'||beat.kind==='dash'||beat.kind==='stepBack'||beat.kind==='escape'){
  const side=(beat.kind==='stepBack'?1:-1)*(defender?-1:1);
  matCloud(c,x,Math.min(141,y+2),dt+2,group==='entry'?1.5:1,seed,side);
  if(dt>=-4&&dt<=4)for(let i=0;i<3;i++){
   const tx=p.hip[0]+side*(12+2*i),ty=p.hip[1]-9+i*5;
   lance(c,tx,ty,side<0?Math.PI:0,6+(3-Math.abs(dt))*.8+i%2*3,.85,palette[i%2+1]);
  }
 }else if(group==='move'&&dt>=-3&&dt<=5){
  if(skill.id==='weave-counter'&&beat.incoming)return;
  if(skill.id==='slip-cross'&&beat.incoming){
   const jab=scene.poses[1],tip=jab.fists[0],wrist=jab.hands[0],axis=unit(wrist[0]-tip[0],wrist[1]-tip[1],[1,0]);
   c.save();c.globalAlpha=.74*(1-Math.max(0,dt)/6);
   for(const [offset,len] of [[-4,12],[3,7]]){
    const px=wrist[0]-axis[1]*offset,py=wrist[1]+axis[0]*offset;
    line(c,px,py,px+axis[0]*len,py+axis[1]*len,'#c2e2dd');
   }
   c.restore();
  }else if(beat.kind==='pivot')arc(c,x,140,8+Math.max(0,dt),2.8,.23,3.9,palette[2]);
  else{
   const [hx,hy]=p.head;
   for(let i=0;i<2;i++)line(c,hx-18-i*4,hy-4+i*4,hx-13-i*4,hy-8+i*4,palette[1+i]);
  }
 }
}
function bindMotion(c,group,beat,dt,scene,palette){
 if(dt< -4||dt>10)return;
 const [x,y]=scene.point;
 if(group==='turn'){
  const sweep=clamp((dt+4)/14,0,1),r=8+beat.power*2;
  const from=beat.kind==='lift'?-Math.PI:-2.4;
  arc(c,x,y,r+6,r*.8,from+sweep*.5,from+.75+sweep*1.55,palette[2]);
  if(dt<5)arc(c,x,y+1,r+9,r*.92,from+sweep*.5,from+.44+sweep,palette[1]);
 }else if(dt>=0&&dt<=6){
  const t=1-dt/7;
  for(const s of [-1,1]){
   const rx=x+s*(5+4*t);
   line(c,rx-s*2,y-4,rx,y-2,palette[2]);line(c,rx,y-2,rx,y+1,palette[1]);
  }
 }
}
// Large silhouettes live behind the fighters. The foreground contains only the contact and flecks.
function signature(c,base,x,y,dt,power,angle,pal){
 if(dt<0||dt>10)return;
 const age=dt/10,reach=(12+power*3)*(1+age*.7);
 if(base==='wrestling'){
  if(y<116){
   for(const s of [-1,1])arc(c,x,y,reach*(1+s*.1),reach*.68,s<0?3.14:0,s<0?4.16:1.02,pal[s<0?2:1]);
  }else{
   for(const s of [-1,1]){
    const bx=x+s*(5+dt*.9);
    const points=[[bx,141],[bx+s*reach*.35,140],[bx+s*reach*.56,138],[bx+s*reach*.63,140],[bx+s*reach,139]];
    for(let k=1;k<points.length;k++)line(c,...points[k-1],...points[k],dt<5?pal[2]:DUST[1]);
   }
  }
  return;
 }
 if(base==='jiujitsu'||base==='kickboxing'){
  const spin=base==='kickboxing'?-.8:.8;
  for(let j=0;j<2;j++){
   const a=angle+spin*(age*1.5+j*Math.PI);
   arc(c,x,y,reach,reach*(j?.72:.57),a,a+1.18,pal[1+j],j?1:2);
  }
  return;
 }
 if(base==='freestyle'){
  for(const off of [-.75,.63])lance(c,x+Math.cos(angle+off)*9,y+Math.sin(angle+off)*9,
   angle+off,reach*(1-age*.35),2.5*(1-age),off<0?pal[1]:pal[2]);
  return;
 }
 if(base==='muaythai'){
  for(let j=0;j<3;j++){
   const dx=(j-1)*8,r=reach*(j===1?1:.66),a=-1.57+dx*.034;
   lance(c,x+dx,y-4-dt*.45,a,r*(1-age*.45),2.2*(1-age),j===1?pal[2]:pal[1]);
  }
  return;
 }
 const u=Math.cos(angle),v=Math.sin(angle);
 for(const s of [-1,1]){
  const xx=x+u*(7+dt)-v*s*6,yy=y+v*(7+dt)+u*s*6;
  lance(c,xx,yy,angle+s*.12,reach*(1-age*.45),1.45*(1-age),pal[s<0?1:2]);
 }
}
function contactMark(c,x,y,dt,power,group,axis,pal,seed){
 if(dt<0||dt>16)return;
 const angle=Math.atan2(axis[1],axis[0]),age=Math.max(0,dt-1);
 if(dt<5){
  const fall=1-dt/6;
  const radius=(6.5+power*1.8)*fall;
  // Asymmetry makes a directional strike read differently from a radial spark.
  for(const [off,scale] of [[.14,1.25],[-.7,.75],[1.15,.70],[-1.71,.63],[2.9,.64]]){
   const t=angle+off;
   lance(c,x,y,t,radius*scale,1.75*fall+.25,pal[1]);
   lance(c,x,y,t,radius*scale*.73,1.15*fall+.2,pal[2]);
  }
  if(dt<3){pixel(c,x-1,y-1,pal[3],2);line(c,x-2,y,x+2,y,pal[3]);}
 }
 const count=(group==='mat'?7:3)+power;
 for(let i=0;i<count;i++){
  const k=age-(i%3);
  if(k<.5||k>10+i%5)continue;
  const r=noise(seed,i),theta=group==='mat'?Math.PI+(.08+r*.84)*Math.PI:angle-1.35+r*2.7;
  const radius=3+k*(.68+power*.21+r*.63),tx=x+Math.cos(theta)*radius,ty=y+Math.sin(theta)*radius+k*k*.025;
  const len=Math.max(.9,((i%3)+2.5)*(1-k/17));
  line(c,tx,ty,tx+Math.cos(theta)*len,ty+Math.sin(theta)*len,i%3===0?pal[3]:pal[2]);
 }
}
// Two cutting highlights follow the release velocity. Length and spread belong to the silhouette of each move.
const oneTwoAccents=[[13,-.26,.16],[24,-.38,.18]];
const snapAccents={
 'knee-strike':[18,-.34,.20],
 'short-hook':[23,-.48,.26],'check-hook':[33,-.58,.36],'body-shot':[16,-.32,.26],uppercut:[23,-.30,.24],'spinning-backfist':[27,-.28,.15],
 'low-kick':[19,-.46,.22],'calf-kick':[22,-.32,.24],'oblique-kick':[20,-.15,.16],'inside-low':[16,-.42,.20],teep:[18,-.17,.17]
};
// The shock front travels beyond the opponent while the knee is still in hitstop.
function kneeShock(ctx,{point:[x,y],axis:[ux,uy]},age,pal){
 if(age<0||age>8)return;
 const at=(d,w)=>[x+ux*d-uy*w,y+uy*d+ux*w];
 const rad=9+age*2.6,travel=11+age*3.7;
 ctx.save();ctx.globalAlpha=1-age/10;
 for(const side of [-1,1]){
  const rim=[at(travel-6,side*rad),at(travel+2,side*rad*.79),
   at(travel+5,side*rad*.37),at(travel+2,side*rad*.5)];
  poly(ctx,age<2?pal[2]:pal[1],rim);
  if(age<2){
   const angle=Math.atan2(uy,ux)+side*.38,start=at(7,side*2);
   lance(ctx,...start,angle,side===1?37:46,3.7-age,pal[1]);
   lance(ctx,...start,angle,side===1?29:36,1.9-age*.4,pal[3]);
  }
 }
 ctx.restore();
}
// Ballistic spray is keyed to the scoring frame so a scrub or a mirrored replay gives the same droplets.
export function drawRollSweat(ctx,point,beat,age,finish){
 if(age<0||age>21)return;
 const seed=beat.frame*337,count=finish?43:23,side=beat.hand?-1:1;
 const [x,y]=point;
 ctx.save();
 for(let i=0;i<count;i++){
  const r=k=>noise(seed,i*7+k),delay=i%5===0?2:0,t=age-delay;
  if(t<0||t>12+r(0)*9)continue;
  const direction=i%5===0?-side:side,fan=.12+r(1)*1.25;
  const speed=(2.2+3.2*r(2))*(finish?1.32:1);
  const vx=direction*Math.cos(fan)*speed,vy=-Math.sin(fan)*speed-.35;
  const time=t+.8,dx=x+direction*(2+r(3)*3),dy=y-3-r(4)*5;
  const at=k=>[dx+vx*k/(1+.019*k),dy+vy*k+.105*k*k];
  const end=at(time),tail=at(Math.max(0,time-(t<7?1.8:.8)));
  ctx.globalAlpha=Math.min(1,(22-age)/5);
  line(ctx,...tail,...end,'#327a8d',i%6===0?2:1);
  line(ctx,tail[0],tail[1]-1,end[0],end[1]-1,i%3?'#9ddfe4':'#d9ffff');
  if(i%4===0)pixel(ctx,end[0],end[1]-1,'#f0ffff',t<9?2:1);
 }
 ctx.restore();
}
// Ultra-Impact Escalating Suplex FX (Hit 1 Meteor Crack -> Hit 2 Starburst Shock -> Hit 3 SUPERNOVA Cataclysm!)
function suplexImpactFX(c,layer,skill,beat,f,scene){
 if(scene.response!=='yield')return;
 const myth=skill.tier===6,i=skill.beats.indexOf(beat),finalHit=i===skill.beats.length-1;
 const age=f-beat.frame,seed=seedOf(skill,beat);
 const pal=myth?['#38286b','#9764e8','#74e3f2','#fff6d4']:['#6a4638','#c57d48','#ffbf69','#fff5cc'];
 const [x,y]=scene.point;
 c.save();
 // 1. Sky-Apex Supernova Implosion Halo on Hit 3 (F116..F124): vivid inward starlight charge right before plunge!
 if(myth&&finalHit&&age>=-10&&age<=-2){
  const prog=(age+10)/8,pulse=Math.sin(clamp(prog,0,1)*Math.PI);
  const [hx,hy]=scene.poses[1].head;
  if(layer==='back'){
   c.globalAlpha=.90*pulse;
   arc(c,hx,hy,20*(1.35-prog*.62),20*(1.35-prog*.62),0,TAU,pal[1],2);
   arc(c,hx,hy,12*(1.25-prog*.5),12*(1.25-prog*.5),0,TAU,pal[2],2);
   for(let k=0;k<14;k++){
    const a=k*TAU/14+prog*1.8,r=32*(1-prog*.68)+noise(seed,k)*9;
    const px=hx+Math.cos(a)*r,py=hy+Math.sin(a)*r;
    lance(c,px,py,a+Math.PI,7.5*pulse,1.8,k%2?pal[3]:pal[2]);
   }
  }else if(layer==='front'&&age>=-8&&age<=-3){
   const sp=Math.sin(((age+8)/6)*Math.PI);
   c.globalAlpha=.98*sp;
   const r=9+11*sp;
   lance(c,hx-r,hy,0,r*2,2.4,pal[3]);
   lance(c,hx,hy-r,Math.PI/2,r*2,2.4,pal[3]);
   lance(c,hx-r*.6,hy-r*.6,Math.PI/4,r*1.7,1.4,pal[2]);
   lance(c,hx+r*.6,hy-r*.6,Math.PI*.75,r*1.7,1.4,pal[2]);
  }
 }
 // 2. Blazing Curved Meteor Plunge Ribbon along receiver's descending skull arc (age = -4..1)
 if(layer==='back'&&age>=-4&&age<=1&&scene.trail?.length>=2){
  const fade=age<=0?1:.45;
  c.globalAlpha=.92*fade;
  ribbon(c,scene.trail,finalHit?7.2:i===1?5.6:4.2,pal,finalHit?180:130);
  // Extra twin velocity lances framing the vertical plunge!
  const tail=scene.trail[0],tip=scene.trail.at(-1);
  const dx=tip[0]-tail[0],dy=tip[1]-tail[1],len=Math.hypot(dx,dy);
  if(len>6){
   const ang=Math.atan2(dy,dx),nx=-dy/len,ny=dx/len;
   const wMul=finalHit?1.35:i===1?1.1:.85;
   lance(c,tail[0]+nx*5,tail[1]+ny*5,ang,len*1.08,2.4*wMul,pal[2]);
   lance(c,tail[0]-nx*5,tail[1]-ny*5,ang,len*.94,1.8*wMul,pal[3]);
  }
 }
 if(age<0){c.restore();return;}
 // 3. BACK LAYER: Escalating Multi-Ring Seismic Shockwaves, Rising Pillars, Ground Fissures & Dust Billows!
 const maxT=finalHit?22:i===1?18:15;
 if(layer==='back'&&age<=maxT){
  const t=age,norm=t/maxT;
  const reach=(finalHit?104:i===1?76:54)*(1-(1-norm)**2.2);
  c.globalAlpha=(1-norm)*.96;
  // Heavy canvas dust billows & floor wake at crater point!
  floorWake(c,x,t,finalHit?5.6:i===1?4.2:3.1,pal);
  matCloud(c,x,140,t,finalHit?3.4:i===1?2.5:1.8,seed,1);
  matCloud(c,x,140,t,finalHit?2.8:i===1?2.0:1.4,seed+37,-1);
  // Multi-ring ground shockwaves (2 rings Hit 1 -> 3 rings Hit 2 -> 4 massive rings Hit 3!)
  const bank=3.2+Math.sin(norm*Math.PI)*3.8;
  arc(c,x,139.2,12+reach,bank,0,TAU,pal[2],t<4?2:1);
  if(t<13)arc(c,x,138.4,19+reach*1.12,bank+2.2,0,TAU,pal[1],t<5?2:1);
  if((i>=1||!myth)&&t<11)arc(c,x,139.5,8+reach*.72,bank*.75,0,TAU,pal[3],t<3?2:1);
  if(finalHit&&t<16)arc(c,x,138.8,26+reach*1.28,bank+3.5,0,TAU,pal[0],1);
  // Flaring Hand-Crafted Supernova Crater Geyser + Climbing Horizontal Shock Rings (NO boxy rectangle!)
  if((finalHit||i===1)&&t<11){
   const cf=1-t/11;
   const baseW=finalHit?26*cf+7:12*cf+4,topW=baseW*.34,topY=finalHit?16:68;
   c.save();c.globalAlpha=(finalHit?.56:.26)*cf;
   // Outer violet flaring energy plume
   poly(c,pal[1],[[x-baseW,140],[x-baseW*.65,112],[x-topW*1.3,topY],[x+topW*1.3,topY],[x+baseW*.65,112],[x+baseW,140]]);
   // Mid cyan core flare
   poly(c,pal[2],[[x-baseW*.62,140],[x-baseW*.38,116],[x-topW*.65,topY+8],[x+topW*.65,topY+8],[x+baseW*.38,116],[x+baseW*.62,140]]);
   // Hot white-gold lightning spire at center
   poly(c,pal[3],[[x-baseW*.28,140],[x-topW*.22,topY+18],[x+topW*.22,topY+18],[x+baseW*.28,140]]);
   // Climbing horizontal shock rings encircling the rising supernova geyser!
   if(finalHit){
    c.globalAlpha=.88*cf;
    for(let rIdx=0;rIdx<3;rIdx++){
     const ry=134-(t*7.5+rIdx*24);
     if(ry<24)continue;
     const rx=10+rIdx*5+t*1.6;
     arc(c,x,ry,rx,Math.max(2,rx*.22),0,TAU,rIdx===0?pal[3]:pal[2],rIdx===0?2:1);
    }
   }
   c.restore();
  }
  // Soaring Twin Energy Pillars / Shock Wings (Hit 2 sharp, Hit 3 sky-high!)
  if(t<(finalHit?12:8)&&(i>=1||!myth)){
   const pf=1-t/(finalHit?12:8);
   c.globalAlpha=.92*pf;
   for(const sign of [-1,1]){
    const root=x+sign*(finalHit?24+t*3.2:28+t*2.4);
    const tip=root+sign*(finalHit?48+t*2.2:32+t*1.2);
    const top=(finalHit?68:96)-8*Math.sin(pf*Math.PI);
    poly(c,pal[1],[[root,139],[tip,top],[tip-sign*5,top+16],[tip+sign*7,top+12],[root+sign*6,138]]);
    line(c,root,138,tip,top+2,pal[3],finalHit?2:1);
   }
  }
  // Ground-skimming shock spikes & jagged canvas crater fissures!
  for(const sign of [-1,1]){
   const foot=x+sign*(14+reach*.62),tip=foot+sign*(18+reach*.34);
   poly(c,pal[0],[[foot,138.5],[tip,121-t*.35],[tip-sign*4,132],[tip+sign*8,131],[foot+sign*5,140]]);
   line(c,foot,138.5,tip,122-t*.35,pal[2],2);
   // Jagged ground crack line radiating across mat!
   const crLen=(finalHit?58:i===1?40:26)*Math.min(1,(t+1)/3);
   const pts=[[x+sign*4,140],[x+sign*(4+crLen*.35),139.2],[x+sign*(4+crLen*.62),140.8],[x+sign*(4+crLen),139.6]];
   for(let k=1;k<pts.length;k++)line(c,...pts[k-1],...pts[k],t<5?pal[3]:pal[2],t<4?2:1);
   if(t<9){
    const lf=1-t/9;
    lance(c,x+sign*(6+t*6.5),139.5,sign===1?-.10:Math.PI+.10,(finalHit?46:32)*lf,(finalHit?3.4:2.4)*lf,pal[3]);
   }
  }
 }
 // 4. FRONT LAYER: Crater Impact Starburst Core + Ballistic Debris Chunks + Sparks + Twinkling Supernova Stars!
 const frontMax=finalHit?22:i===1?17:14;
 if(layer==='front'&&age<=frontMax){
  // Intense 3-frame crater core diamond starburst right where skull meets canvas!
  if(age<4){
   const bf=1-age/4,coreR=finalHit?30:i===1?21:15;
   c.globalAlpha=bf;
   lance(c,x-coreR*bf,138,0,coreR*2*bf,(finalHit?4.2:3.0)*bf,pal[3]);
   lance(c,x,138-coreR*.85*bf,Math.PI/2,coreR*1.2*bf,(finalHit?3.4:2.4)*bf,pal[3]);
   if(age<2){
    pixel(c,x-2,136,pal[3],4);
    arc(c,x,138.5,10+age*7,4+age*2.2,Math.PI,TAU,pal[3],2);
   }
  }
  // Directional radial impact spikes
  if(age<12){
   const spikeCount=finalHit?18:i===1?14:10;
   c.globalAlpha=(1-age/12)**.75;
   for(let j=0;j<spikeCount;j++){
    const a=Math.PI+(.04+((j+.2+noise(seed,j)*.5)/spikeCount)*.92)*Math.PI;
    const sz=(finalHit?8.5:i===1?6.5:4.8)+noise(seed,j+47)*5;
    const r=5+age*(1.9+noise(seed,j+21)*2.1+(finalHit?.8:0));
    const sx=x+Math.cos(a)*r,sy=139+Math.sin(a)*r*.78;
    lance(c,sx,sy,a,sz*(1-age/13),age<3?2.2:1.2,pal[1+j%3]);
   }
  }
  // Ballistic pixel debris chunks, sparks & glowing supernova star motes (gravity + floor bounce!)
  const pCount=finalHit?48:i===1?30:18;
  for(let k=0;k<pCount;k++){
   const r=m=>noise(seed+101,k*11+m);
   const delay=k%6===0?1:0,t=age-delay;
   if(t<0||t>frontMax-delay)continue;
   const side=k%2===0?1:-1;
   const ang=.16+r(1)*1.28; // launch upward fan from mat
   const spd=(2.3+r(2)*4.6)*(finalHit?1.38:i===1?1.15:.95);
   const vx=side*Math.cos(ang)*spd,vy=-Math.sin(ang)*spd-1.05;
   const px=x+side*(3+r(3)*9)+vx*t/(1+.022*t);
   let py=138.5+vy*t+.23*t*t;
   if(py>140)py=140-(py-140)*.42; // crisp mat bounce!
   const pf=1-t/(frontMax-delay+1);
   c.globalAlpha=Math.min(1,pf*1.3);
   const col=k%4===0?pal[3]:k%4===1?pal[2]:k%4===2?pal[1]:DUST[2];
   if(myth&&k%5===0&&t>=1){
    // Twinkling 3x3~5x5 pixel supernova star (+)
    const tw=(t+k)%3===0?(finalHit?3:2):1;
    pixel(c,px,py,pal[3],finalHit&&t<8?2:1);
    line(c,px-tw,py,px+tw,py,pal[2],1);
    line(c,px,py-tw,px,py+tw,pal[3],1);
   }else if(k%3===0){
    // Velocity spark streak
    const tailX=px-vx*.72,tailY=py-(vy+.46*t)*.50;
    line(c,tailX,tailY,px,py,col,t<6?2:1);
   }else{
    // Solid pixel debris chunk
    pixel(c,px,py,col,(t<9&&(finalHit||k%2===0))?2:1);
   }
  }
 }
 c.restore();
}
// Two outward waves are drawn on the mat; the short spokes belong to the
// moving contact point. Colours and distances build across the three beats.
function splashImpact(c,layer,skill,beat,f,scene){
 if(beat.kind==='suplex'){suplexImpactFX(c,layer,skill,beat,f,scene);return;}
 const myth=skill.tier===6,i=skill.beats.indexOf(beat),first=i===0;
 const throwBeat=false;
 if(throwBeat&&scene.response!=='yield')return;
 const blocked=scene.response==='guard',miss=scene.response==='evade';
 const age=f-beat.frame;
 if((miss||blocked)&&!first)return;
 const palette=myth?['#443963','#9774d9','#77d6e0','#fff1d1']:['#6a4638','#c57d48','#ffbf69','#fff5cc'];
 if(layer==='back'&&!blocked){
  if(!throwBeat&&!miss&&age>=-4&&age<0){
   const p=scene.poses[0].hip;
   c.save();c.globalAlpha=(age+5)*.17;
   for(const [dx,len] of [[-15,15],[-6,23],[7,19]]){
    const x=p[0]+dx,y=p[1]-8;
    lance(c,x,y,-1.85,len+4*i,1.5,palette[2]);
   }
   c.restore();
  }
  const land=miss?53:beat.frame,t=f-land;
  if(t<0||t>17||miss&&!first)return;
  const width=19+(first?52:50+i*12)*(1-(1-t/18)**2);
  const x=throwBeat?scene.point[0]:miss?186:200;
  c.save();c.globalAlpha=(1-t/18)*(miss?.45:.9);
  if(!miss){
   const wave=11+width,bank=3+Math.sin(t*Math.PI/18)*3;
   if(t<9&&(i===2||!myth)){
    for(const sign of [-1,1]){
     const root=x+sign*(36+t*2),tip=root+sign*(39+t);
     const top=101-6*Math.sin(t*Math.PI/9);
     poly(c,palette[1],[[root,139],[tip,top],[tip-sign*4,top+14],[tip+sign*6,top+10],[root+sign*5,138]]);
     line(c,root,138,tip,top+2,palette[3],1);
    }
   }
   arc(c,x,139,wave,bank,0,TAU,palette[2],1);
   if(t<10)arc(c,x,138,wave+7,bank+2,0,TAU,palette[1],1);
   for(const sign of [-1,1]){
    const foot=x+sign*(16+width*.64),tip=foot+sign*(16+width*.32);
    poly(c,palette[0],[[foot,138],[tip,123-t*.26],[tip-sign*3,133],[tip+sign*7,131],[foot+sign*4,140]]);
    line(c,foot,138,tip,124-t*.26,palette[2],2);
    for(let k=0;k<4;k++){
     const u=t+k,px=foot+sign*(4+u*(1.4+k*.24)),py=136-(9+k*2)*Math.sin(Math.PI*Math.min(1,u/20));
     c.fillStyle=palette[1+k%3];c.fillRect(Math.round(px),Math.round(py),k%2+1,2);
    }
   }
  }
  for(const sign of [-1,1]){
   for(let n=0;n<3;n++){
    const end=x+sign*(width+4*n),y=139-n*2;
    line(c,end-sign*(8+n*3),y+1,end,y,palette[2-n%2],1);
    if(t<10)lance(c,end,y,sign<0?-2.67:-.47,3+t*.58,1.3,palette[n+1]);
   }
  }
  c.restore();
 }
 if(layer!=='front'||age<0||age>(blocked?5:12)||miss)return;
 if(blocked){
  const p=scene.poses[1].hands[0],s=1+age*.8;
  c.save();c.globalAlpha=1-age/6;
  arc(c,p[0],p[1],7+s,9+s,2.1,4.2,GUARD[2],1);c.restore();return;
 }
 const [x,y]=scene.point,seed=seedOf(skill,beat),count=myth?11+i*3:15;
 c.save();c.globalAlpha=(1-age/13)**.8;
 for(let j=0;j<count;j++){
  const angle=(j+.2+noise(seed,j)*.5)*TAU/count;
  const size=3+noise(seed,j+47)*6+(myth?i*1.4:2),radius=4+age*(1.5+noise(seed,j+21)*1.5);
  const sx=x+Math.cos(angle)*radius,sy=y+Math.sin(angle)*radius*.59;
  lance(c,sx,sy,angle,size*(1-age/15),age<3?1.9:1,palette[1+j%3]);
 }
 if(age<2){
  lance(c,x-5,y,0,12,2.8,palette[3]);lance(c,x,y-5,Math.PI/2,11,2.2,palette[3]);
 }
 c.restore();
}
function cometHeelFX(ctx,layer,skill,beat,f,scene){
 const pal=INKS.kickboxing,dt=f-beat.frame,seed=seedOf(skill,beat);
 const [x,y]=scene.contactMark??scene.point;
 const axe=beat.kind==='axe',clean=scene.response==='yield';
 ctx.save();
 // Sky-apex starlight glint right on the elevated dorsiflexed heel (F56-F62).
 if(axe&&layer==='front'&&f>=56&&f<=62){
  const [hx,hy]=scene.point,pulse=Math.sin(((f-55)/8)*Math.PI);
  const r=5+7.5*pulse;
  ctx.globalAlpha=.94*pulse;
  arc(ctx,hx,hy,r*.55,r*.55,0,TAU,pal[2],1);
  lance(ctx,hx-r,hy,0,r*2,1.8,pal[3]);
  lance(ctx,hx,hy-r,Math.PI/2,r*2,1.8,pal[3]);
  lance(ctx,hx-r*.58,hy-r*.58,Math.PI/4,r*1.65,1.1,pal[2]);
  lance(ctx,hx+r*.58,hy-r*.58,Math.PI*.75,r*1.65,1.1,pal[2]);
 }
 // Blazing falling comet arc & velocity-aligned meteor tail during F62->F63 crown smash -> F64 vertical cleave!
 if(axe&&layer==='back'&&dt>=-1&&dt<=3){
  const fade=dt<=1?1:1-(dt-1)/3;
  ctx.globalAlpha=.96*fade;
  ribbon(ctx,scene.trail,6.0,pal,170);
  const tail=scene.trail?.[0],head=scene.point;
  if(tail){
   const dx=head[0]-tail[0],dy=head[1]-tail[1],len=Math.hypot(dx,dy);
   if(len>3){
    const ang=Math.atan2(dy,dx),nx=-dy/len,ny=dx/len;
    for(const [off,scale,w,col] of [[-4.5,.94,2.0,pal[1]],[0,1.22,3.0,pal[2]],[3.8,.80,1.5,pal[3]]]){
     lance(ctx,tail[0]+nx*off,tail[1]+ny*off,ang,len*scale,w,col);
    }
   }
  }
 }
 // Beat 0 high-kick crisp diagonal whip ribbon
 if(!axe&&layer==='back'&&dt>=-2&&dt<=1){
  ribbon(ctx,scene.trail,3.1,pal,54);
 }
 if(!clean){
  if(scene.response==='guard'&&layer==='front'&&dt>=0&&dt<7){
   const span=5+dt*1.8;
   ctx.globalAlpha=1-dt/7;
   for(const sign of [-1,1])line(ctx,x+sign*2,y-2,x+sign*span,y-span*.8,GUARD[2],axe?2:1);
   if(axe)arc(ctx,x,y-2,7+dt*1.6,4+dt*.5,Math.PI+.25,TAU-.25,GUARD[3],1);
  }
  ctx.restore();return;
 }
 if(axe){
  if(layer==='back'&&dt>=0&&dt<=15){
   // Crushing shockwave erupting beneath defender's feet (peaks on F64 cleave!) + vertical falling comet beam!
   const defX=scene.poses[1].hip[0];
   if(dt>=1){
    floorWake(ctx,defX,dt-1,4.8,pal);
    matCloud(ctx,defX,140,dt-1,2.3,seed);
   }
   if(dt<7){
    const fade=1-dt/7;
    const beamTop=Math.max(8,y-34);
    const beamLen=dt===0?42:74;
    ctx.globalAlpha=.90*fade;
    lance(ctx,x+1,beamTop,Math.PI/2-.06,beamLen,4.0*fade,pal[1]);
    lance(ctx,x+2,beamTop+3,Math.PI/2-.06,beamLen-8,2.1*fade,pal[3]);
    if(dt>=1){
     for(const side of [-1,1]){
      const edge=defX+side*(6+(dt-1)*6.8);
      lance(ctx,edge,140,side===1?-.12:Math.PI+.12,38*fade,3.0*fade,pal[2]);
     }
    }
   }
  }else if(layer==='front'&&dt>=0&&dt<=16){
   // F63: crown burst right at top of skull; F64+: downward vertical cleave flash!
   const fxY=dt===0?y:y+Math.min(26,dt*14);
   contactMark(ctx,x,fxY,dt,4,'fall',[.14,.99],pal,seed);
   if(dt<4){
    const burst=1-dt*.24;
    ctx.globalAlpha=burst;
    lance(ctx,x-2,y-14,Math.PI/2-.10,(dt===0?34:54)*burst,3.2*burst,pal[3]);
    lance(ctx,x-18,fxY,0,36*burst,2.1*burst,pal[2]);
   }
  }
 }else{
  const axis=direction(scene,'arc'),angle=Math.atan2(axis[1],axis[0]);
  if(layer==='front'&&dt>=0&&dt<=12){
   contactMark(ctx,x,y,dt,2.5,'arc',axis,pal,seed);
   if(dt<3){
    const burst=1-dt*.28;
    for(const off of [-.34,.22])lance(ctx,x,y,angle+off,24*burst,2.2*burst,pal[2]);
   }
  }
 }
 ctx.restore();
}
function kneeSlideFX(ctx,layer,skill,beat,f,scene){
 const pal=INKS.jiujitsu,dt=f-beat.frame,seed=seedOf(skill,beat);
 const pass=beat.kind==='pass',p0=scene.poses[0],p1=scene.poses[1],d=p0.d;
 if(beat.kind==='entrySlam'){
  if(dt<0||dt>10)return;
  const [ex]=scene.point;
  ctx.save();
  if(layer==='back'){
   floorWake(ctx,ex,dt,2.4,pal);
   matCloud(ctx,ex,140,dt,1.9,seed+7,-d);
  }else if(layer==='front'&&dt<5){
   const rf=1-dt/5;
   ctx.globalAlpha=.88*rf;
   arc(ctx,ex,139.5,6+dt*4.2,1.8+dt*.55,0,Math.PI*2,dt<2?pal[3]:pal[2],dt<2?2:1);
   if(dt<2){
    for(const side of [-1,1])lance(ctx,ex+side*(3+dt*3),139,side===1?-.12:Math.PI+.12,16*rf,1.8*rf,pal[3]);
   }
  }
  ctx.restore();
  return;
 }
 const [kx,ky]=p0.knees[0];
 if(scene.response&&scene.response!=='yield')return;
 ctx.save();
 if(!pass){
  // Beat 0 (F26 CONTROL): 2F explosive knee-wedge stomp + underhook crash!
  if(layer==='back'&&dt>=-3&&dt<=9){
   const fade=dt<0?(dt+4)/4:1-dt/10;
   ctx.globalAlpha=.92*fade;
   if(dt<=1)ribbon(ctx,scene.trail,3.8,pal,70);
   if(dt>=0){
    const rearX=p0.feet[1][0];
    matCloud(ctx,rearX,140,dt,1.5,seed,-d);
    matCloud(ctx,p1.hip[0],140,dt,1.7,seed+17,d);
    floorWake(ctx,p1.hip[0],dt,2.2,pal);
   }
  }else if(layer==='front'&&dt>=-1&&dt<=8){
   const fade=dt<0?.78:1-dt/9;
   ctx.globalAlpha=.95*fade;
   if(dt<=1){
    const ang=d>0?.32:Math.PI-.32;
    const len=dt===0?22:15;
    lance(ctx,kx-Math.cos(ang)*len,ky-Math.sin(ang)*len,ang,len,dt===0?2.8:2.0,pal[3]);
    lance(ctx,kx-Math.cos(ang-.20)*(len*.78),ky+2-Math.sin(ang-.20)*(len*.78),ang-.20,len*.78,1.8,pal[2]);
   }
   if(dt>=0){
    contactMark(ctx,kx,ky,dt,2.6,'strike',[d*.85,.52],pal,seed+3);
    if(dt<4){
     const rf=1-dt/4;
     ctx.globalAlpha=.92*rf;
     arc(ctx,kx,ky,6+dt*2.4,4.2+dt*1.3,-.7,2.4,dt<2?pal[3]:pal[2],dt<2?2:1);
    }
   }
  }
 }else{
  // Beat 1 (F54 PASS): Explosive diagonal knee-cut slice + sprinter launch dust + mat-slam shockwave!
  if(layer==='back'&&dt>=-3&&dt<=15){
   if(scene.pushOff&&dt>=-3&&dt<=7){
    matCloud(ctx,scene.pushOff[0],140,dt+3,2.0,seed+11,-d);
   }
   if(dt>=-3&&dt<=1){
    const fade=dt<=0?1:.52;
    ctx.globalAlpha=.94*fade;
    ribbon(ctx,scene.trail,5.2,pal,115);
   }
   if(dt>=0){
    floorWake(ctx,kx,dt,4.4,pal);
    matCloud(ctx,kx,140,dt,2.4,seed,d);
    matCloud(ctx,p1.hip[0],140,dt,1.9,seed+29,-d);
    if(dt<7){
     const fade=1-dt/7;
     ctx.globalAlpha=.94*fade;
     for(const side of [-1,1]){
      const edge=kx+side*(5+dt*6.8);
      lance(ctx,edge,140,side===1?-.11:Math.PI+.11,36*fade,2.9*fade,pal[2]);
      lance(ctx,edge,139.2,side===1?-.15:Math.PI+.15,24*fade,1.6*fade,pal[3]);
     }
    }
   }
  }else if(layer==='front'&&dt>=-2&&dt<=12){
   // Front-layer diagonal knee-cut blade following the true knee trajectory and stopping cleanly AT the knee!
   if(dt>=-2&&dt<=1){
    const fade=dt<=0?1:.38;
    const tail=scene.trail?.[0];
    if(tail){
     const dx=kx-tail[0],dy=ky-tail[1],len=Math.hypot(dx,dy);
     if(len>4){
      const ang=Math.atan2(dy,dx),nx=-dy/len,ny=dx/len;
      ctx.globalAlpha=.92*fade;
      lance(ctx,tail[0],tail[1],ang,len,dt===0?3.1:2.2,pal[3]);
      lance(ctx,tail[0]+nx*2.6,tail[1]+ny*2.6,ang,len*.86,dt===0?1.9:1.4,pal[2]);
      lance(ctx,tail[0]-nx*2.2,tail[1]-ny*2.2,ang,len*.72,dt===0?1.4:1.0,pal[1]);
     }
    }
   }
   if(dt>=0){
    const my=Math.min(138.5,ky+1);
    contactMark(ctx,kx,my,dt,3.5,'mat',[d*.85,.52],pal,seed);
    // Ground-level expanding mat-slam shock ring under the planted knee
    if(dt<6){
     const rf=1-dt/6;
     ctx.globalAlpha=.90*rf;
     arc(ctx,kx,139.5,8+dt*5.2,2.1+dt*.65,0,Math.PI*2,dt<2?pal[3]:pal[2],dt<2?2:1);
     if(dt<3){
      for(const side of [-1,1]){
       lance(ctx,kx+side*(3+dt*3.5),139.2,side===1?-.08:Math.PI+.08,22*rf,2.1*rf,pal[3]);
      }
     }
    }
    // Crisp 2-frame shoulder-of-justice chest-crush pressure glint on F54-F55
    if(dt<2){
     const [sx,sy]=p0.shoulders[0],sf=1-dt*.48;
     ctx.globalAlpha=.85*sf;
     arc(ctx,sx+3*d,sy+2,5+dt*3.5,3.5+dt*2,d>0?-.9:Math.PI-.9,d>0?1.2:Math.PI+1.2,pal[3],dt===0?2:1);
    }
   }
  }
 }
 ctx.restore();
}
// Dedicated bespoke visual FX for each of the 12 base-signature Tier-6 Mythic skills (Wave 1 + Wave 2 distinct art tones!).
const MYTH_PALS={
 'phantom-cross':['#361420','#e63946','#ffb8a8','#ffffff'],
 'titan-powerbomb':['#4a2314','#d95b26','#ffba49','#fff5cc'],
 'showtime-kick':['#1e3a6e','#2cd4e8','#ff6bd6','#f4ffff'],
 'ouroboros-chain':['#11382e','#26b888','#7ff5c8','#ebfff5'],
 'eclipse-wheel':['#271b54','#8f6be8','#d6c7ff','#fff6d6'],
 'asura-plum':['#54161a','#e04426','#ffb53d','#fff2c2'],
 // Wave 2 (distinct high-contrast sakuga palettes!)
 'chronos-liver':['#14214d','#3b82f6','#93e4ff','#ffffff'],
 'iron-wolf-smash':['#1c2e45','#6495c4','#b8e8ff','#f5fbff'],
 'mirage-knee':['#2d4010','#84cc16','#fde047','#fffde6'],
 'abyss-heelhook':['#241145','#8b5cf6','#c4f1ff','#f5faff'],
 'valkyrie-thunder':['#172554','#38bdf8','#facc15','#ffffff'],
 'garuda-cartwheel':['#0f3d36','#14b8a6','#fbbf24','#fffbeb'],
 // Wave 3 (pure-animation showcase palettes — balanced Wave-2 FX budget!)
 'typhoon-gazelle':['#54121b','#f43f5e','#fde047','#ffffff'],
 'colossus-german':['#4a2511','#f59e0b','#fde68a','#ffffff'],
 'phantom-tornado':['#2e1065','#22d3ee','#c084fc','#ffffff'],
 'leviathan-crucifix':['#0f2d38','#06b6d4','#c084fc','#f0fdff'],
 'tempest-question':['#172554','#38bdf8','#fbbf24','#ffffff'],
 'indra-tiger-knee':['#5c1b0e','#f97316','#fde047','#fffbeb']
};
// Yutaka Nakamura ("Yutapon Cubes") rotating 2-tone geometric debris cubes with floor bounce physics!
function yutaponCubes(ctx,x,y,dt,count,pal,seed,opts={}){
 const {spread=Math.PI,dir=-Math.PI/2,spdMin=2.2,spdMax=5.8,grav=.26,maxT=14,floorY=141}=opts;
 if(dt<0||dt>maxT)return;
 const fa=1-dt/maxT;
 for(let j=0;j<count;j++){
  const r=k=>noise(seed+j*29,k),t0=dt-(j%4===0?1:0);
  if(t0<0||t0>maxT)continue;
  const a=dir+(r(0)-.5)*spread,spd=spdMin+r(1)*(spdMax-spdMin);
  let px=x+Math.cos(a)*spd*t0,py=y+Math.sin(a)*spd*t0+grav*t0*t0;
  if(py>floorY){const over=py-floorY;py=Math.max(floorY-12,floorY-over*.42);}
  const sz=(t0<4?2.5:1.8)+r(2)*1.2;
  const rot=r(3)*TAU+t0*(.32+r(4)*.28)*(j%2?1:-1);
  const c=Math.cos(rot),s=Math.sin(rot),h=sz*.55;
  const p0=[px+(-h*c+h*s),py+(-h*s-h*c)],p1=[px+(h*c+h*s),py+(h*s-h*c)];
  const p2=[px+(h*c-h*s),py+(h*s+h*c)],p3=[px+(-h*c-h*s),py+(-h*s+h*c)];
  ctx.globalAlpha=clamp(fa*1.15,0,1);
  poly(ctx,j%3===0?pal[0]:DUST[1],[p0,p1,p2,p3]);
  // Lit bevel top-half facet (gives unmistakable rotating 3D sakuga splinter read!)
  poly(ctx,j%4===0?pal[3]:pal[2],[p0,p1,[(p1[0]+p2[0])*.5,(p1[1]+p2[1])*.5],[(p0[0]+p3[0])*.5,(p0[1]+p3[1])*.5]]);
 }
}
// Sharp jagged lightning bolt helper for Thunderbolt & Electric sakuga effects
function bolt(ctx,x0,y0,x1,y1,segs,amp,color,width,seed){
 let px=x0,py=y0;
 const dx=x1-x0,dy=y1-y0,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 for(let i=1;i<=segs;i++){
  const t=i/segs,off=i===segs?0:(noise(seed,i*13)-.5)*2*amp;
  const qx=x0+dx*t+nx*off,qy=y0+dy*t+ny*off;
  line(ctx,px,py,qx,qy,color,width);
  px=qx;py=qy;
 }
}
// Organic broken shock-arc helper: draws 3-4 staggered thin pixel arc fragments (NEVER a sterile closed 0..TAU oval!)
function brokenRing(ctx,x,y,rx,ry,col,dt,seed,w=1){
 const segs=dt<2?4:3;
 for(let i=0;i<segs;i++){
  const r=k=>noise(seed+i*23,k);
  const a0=i*(TAU/segs)+r(0)*.85+dt*.06;
  const span=.46+r(1)*.58;
  const rr=.92+r(2)*.16;
  arc(ctx,x,y,rx*rr,ry*rr,a0,a0+span,col,w);
 }
}
// Razor-thin brief organic motion-smear streaks along a limb trail (strictly <= maxAge frames, NEVER a solid rectangular ribbon plank!)
function whipStreak(ctx,trail,pal,age,maxAge=3,seed=17){
 if(!trail||trail.length<2||age<0||age>maxAge)return;
 const fade=1-age/(maxAge+1);
 for(let i=1;i<trail.length;i++){
  const a=trail[i-1],b=trail[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(len<2)continue;
  const nx=-dy/len,ny=dx/len;
  ctx.globalAlpha=.90*fade;
  line(ctx,a[0],a[1],b[0],b[1],age===0?pal[3]:pal[2],1);
  ctx.globalAlpha=.68*fade;
  line(ctx,a[0]+nx*2.2,a[1]+ny*2.2,b[0]+nx*1.2,b[1]+ny*1.2,pal[2],1);
  ctx.globalAlpha=.52*fade;
  line(ctx,a[0]-nx*2.0,a[1]-ny*2.0,b[0]-nx*1.0,b[1]-ny*1.0,pal[1],1);
  // Scattered 1px kinetic wind flecks trailing behind the limb tip
  for(let k=0;k<3;k++){
   const t=.25+noise(seed+i*19+k*7,age)*.65;
   const off=(noise(seed+k*11,i*3)-.5)*5.5;
   pixel(ctx,a[0]+dx*t+nx*off,a[1]+dy*t+ny*off,k===0?pal[3]:pal[2],1);
  }
 }
}
// Crisp brief directional slash/thrust wind streaks (<=3F razor-thin lines instead of chunky lingering triangles!)
function slashFlash(ctx,x,y,ang,len,pal,dt,maxT=3){
 if(dt<0||dt>=maxT)return;
 const bf=1-dt/maxT,ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca;
 ctx.globalAlpha=.94*bf;
 lance(ctx,x,y,ang,len*bf,Math.min(2.4,2.2*bf),pal[3]);
 ctx.globalAlpha=.74*bf;
 line(ctx,x+nx*2.8,y+ny*2.8,x+nx*2.2+ca*len*.86*bf,y+ny*2.2+sa*len*.86*bf,pal[2],1);
 line(ctx,x-nx*2.6,y-ny*2.6,x-nx*2.0+ca*len*.78*bf,y-ny*2.0+sa*len*.78*bf,pal[1],1);
}
// Progressively transparent feathered motion trail (thin layered translucent wisps — dynamic energy WITHOUT opaque rectangular planks!)
function featheredTrail(ctx,trail,pal,fade,seed=31){
 if(!trail||trail.length<2||fade<=.04)return;
 const n=trail.length-1;
 for(let i=0;i<n;i++){
  const a=trail[i],b=trail[i+1],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(len<1.5)continue;
  const nx=-dy/len,ny=dx/len;
  const segFade=fade*((i+1)/n);
  // Multi-band progressive transparency wind-glow (outer 0.10 -> 0.22 -> 0.42 -> 0.84 crisp 1px core!)
  for(const [off,al,col,w] of [[-6.5,.10,pal[1],1],[6.5,.10,pal[1],1],[-4.0,.22,pal[1],1],[4.0,.22,pal[1],1],[-2.0,.42,pal[2],1],[2.0,.42,pal[2],1],[0,.84,pal[3],1]]){
   ctx.globalAlpha=al*segFade;
   line(ctx,a[0]+nx*off*.55,a[1]+ny*off*.55,b[0]+nx*off,b[1]+ny*off,col,w);
  }
  for(let k=0;k<3;k++){
   const t=.15+noise(seed+i*17+k*11,Math.round(fade*10))*.75;
   const off=(noise(seed+k*19,i*5)-.5)*9;
   ctx.globalAlpha=.54*segFade;
   pixel(ctx,a[0]+dx*t+nx*off,a[1]+dy*t+ny*off,k?pal[2]:pal[3],1);
  }
 }
}
// Soft progressively-transparent layered shock dome / crater eruption (natural feathered alpha bands, ZERO flat opaque ovals!)
function featheredCrater(ctx,x,y,dt,maxT,pal,seed,big=false){
 if(dt<0||dt>maxT)return;
 const norm=dt/maxT,fa=1-norm;
 // Soft translucent expanding shock-gust dome (4 progressively fading 1px arcs — airy, energetic, ZERO flat opaque ovals!)
 const rx=15+dt*(big?7.2:5.6),ry=4.6+Math.sin(norm*Math.PI)*(big?6.0:4.0);
 for(const [drx,dry,al,col] of [[12,3.4,.12,pal[1]],[7.5,2.0,.24,pal[1]],[3.5,1.0,.44,pal[2]],[0,0,.80,pal[3]]]){
  ctx.globalAlpha=al*fa;
  arc(ctx,x,y-1,rx+drx,ry+dry,Math.PI+.16,TAU-.16,col,1);
 }
 // Rising translucent amber/gold light wisps erupting upward from the mat crater!
 const cols=big?9:6;
 for(let k=0;k<cols;k++){
  const r=j=>noise(seed+k*23,j);
  const wx=x+(k-(cols-1)/2)*(big?9.0:7.8)+(r(0)-.5)*5;
  const h=(big?54:36)*(0.55+r(1)*.55)*Math.sin(Math.min(1,(dt+1)/(maxT*.55))*Math.PI*.5)*fa;
  if(h<3)continue;
  ctx.globalAlpha=.22*fa;
  line(ctx,wx-1,y,wx-1,y-h*.85,pal[1],1);
  line(ctx,wx+1,y,wx+1,y-h*.85,pal[1],1);
  ctx.globalAlpha=.50*fa;
  line(ctx,wx,y,wx,y-h,k%2?pal[3]:pal[2],1);
 }
 // Thin radiating speed-burst streaks fanning upward with progressive transparency
 if(dt<8){
  const sf=1-dt/8;
  for(let k=0;k<(big?12:8);k++){
   const ang=Math.PI+.10+(k/(big?11:7))*(Math.PI-.20);
   const r0=6+dt*(big?3.8:2.8),len=(big?26:17)*sf;
   ctx.globalAlpha=(k%2?.58:.32)*sf;
   line(ctx,x+Math.cos(ang)*r0,y+Math.sin(ang)*r0*.58,x+Math.cos(ang)*(r0+len),y+Math.sin(ang)*(r0+len)*.58,k%3===0?pal[3]:pal[2],1);
  }
 }
}
function mythicImpactFX(ctx,layer,skill,beat,f,scene){
 const id=skill.id,pal=MYTH_PALS[id];
 if(!pal)return false;
 const dt=f-beat.frame,seed=seedOf(skill,beat);
 if(scene.response&&scene.response!=='yield'){
  if(scene.response==='guard'&&dt>=0&&dt<9){
   const [x,y]=scene.point,span=5+dt*1.8;
   ctx.save();
   if(layer==='front'&&dt<6){
    ctx.globalAlpha=1-dt/6;
    for(const s of [-1,1])line(ctx,x+s*2,y-2,x+s*span,y-span,GUARD[2],2);
    line(ctx,x-2,y+2,x-span,y+span*.6,GUARD[1]);
    if(id==='tempest-question'&&beat.kind==='side'&&dt<4){
     slashFlash(ctx,x-18,y,0,58,pal,dt,4);
    }
   }
   if(layer==='back'&&id==='tempest-question'&&beat.kind==='side'){
    const bx=scene.poses?.[1]?.hip?.[0]??x+16;
    ctx.globalAlpha=1-dt/9;
    floorWake(ctx,bx,dt,3.6,pal);
    matCloud(ctx,bx,140,dt,2.2,seed+19,-1);
    brokenRing(ctx,x+4+dt*2.4,y,6+dt*2.4,10+dt*1.8,pal[2],dt,seed+7,1);
   }
   ctx.restore();
  }
  return true;
 }
 const [x,y]=scene.point;
 ctx.save();
 // 1. BOXING — phantom-cross (Anime Issen Flash-Through Trail + Delayed X-Cleave + Sonic Boom Explosion!)
 if(id==='phantom-cross'){
  if(beat.kind==='slip'&&dt>=-3&&dt<=4&&layer==='back'){
   ctx.globalAlpha=.76*(1-Math.abs(dt)/5);
   for(let i=0;i<3;i++)line(ctx,x-16,y-4+i*3,x+20,y-4+i*3,i===1?'#ffffff':pal[2]);
  }else if(beat.kind==='straight'){
   // Full-width horizontal crimson-white dash ribbon across pass-through path (F26..F33)!
   if(layer==='back'&&f>=26&&f<=34&&scene.trail?.length>=2){
    ctx.globalAlpha=f<=30?.92:1-(f-30)/5;
    ribbon(ctx,scene.trail,5.4,pal,140);
   }
   // Delayed Anime Detonation at F30..F46: X-cleave on F30..33 -> massive leftward sonic rings + sweat jet on F32+!
   if(layer==='back'&&dt>=0&&dt<=14){
    const n=dt/14,fa=1-n;ctx.globalAlpha=fa;
    if(dt<5){
     const l=(44-dt*4)*(1-dt/6);
     lance(ctx,x-l*.48,y-l*.34,.58,l,3.6*(1-dt/5),pal[1]);
     lance(ctx,x-l*.48,y+l*.34,-.58,l,3.6*(1-dt/5),pal[3]);
    }
    if(dt>=2){
     const k=dt-2;
     for(let r=0;r<3;r++){
      const rx=4+k*(2.4+r*.9),ry=10+k*(2.0+r*.8);
      if(k>=r)arc(ctx,x-8-k*(3.8+r*1.2),y,rx,ry,0,TAU,r===0?pal[3]:pal[1],k<4?2:1);
     }
    }
   }
   if(layer==='front'&&dt>=0&&dt<=16){
    if(dt<4){
     const bf=1-dt/4;ctx.globalAlpha=bf;
     // Tight pinpoint X-spark at jaw (keeps silhouette crisp!)
     lance(ctx,x-14*bf,y-10*bf,.62,28*bf,2.4*bf,pal[3]);
     lance(ctx,x-14*bf,y+10*bf,-.62,28*bf,2.0*bf,pal[1]);
     pixel(ctx,x-2,y-2,pal[3],4);
    }
    if(dt>=2)drawRollSweat(ctx,[x,y],beat,dt-2,true);
    if(dt>=2&&dt<=12){
     for(let j=0;j<18;j++){
      const r=k=>noise(seed+j*19,k),t0=dt-2;
      const a=Math.PI-.75+r(0)*1.5,spd=2.8+r(1)*5.4;
      const px=x+Math.cos(a)*spd*t0,py=y+Math.sin(a)*spd*t0;
      ctx.globalAlpha=1-t0/11;
      line(ctx,px-Math.cos(a)*5,py-Math.sin(a)*5,px,py,j%3===0?pal[3]:pal[1],j%4===0?2:1);
     }
    }
   }
  }
 }
 // 2. WRESTLING — titan-powerbomb (Sky-Apex Tension Halo + Molten Crater Geyser + 36 Heavy Rocks)
 else if(id==='titan-powerbomb'){
  if(beat.kind==='lift'&&layer==='back'&&f>=42&&f<=54){
   const u=Math.sin(((f-42)/12)*Math.PI);
   ctx.globalAlpha=.75*u;
   arc(ctx,x,y,18*(1.2-u*.3),10*(1.2-u*.3),0,TAU,pal[2],2);
   for(let k=0;k<8;k++){
    const a=k*TAU/8+f*.14;
    lance(ctx,x+Math.cos(a)*26,y+Math.sin(a)*16,a+Math.PI,8*u,1.8,pal[3]);
   }
  }else if(beat.kind==='slam'){
   if(layer==='back'&&dt>=-6&&dt<=1&&scene.trail?.length>=2)ribbon(ctx,scene.trail,6.8,pal,140);
   if(dt>=0&&dt<=16){
    const n=dt/16,fa=1-n;
    if(layer==='back'){
     ctx.globalAlpha=fa*.96;
     floorWake(ctx,x,dt,5.8,pal);
     matCloud(ctx,x,140,dt,3.6,seed,1);matCloud(ctx,x,140,dt,3.2,seed+29,-1);
     const reach=98*(1-(1-n)**2.2),bank=3.5+Math.sin(n*Math.PI)*3.8;
     arc(ctx,x,139.2,14+reach,bank,0,TAU,pal[2],dt<5?2:1);
     if(dt<11)arc(ctx,x,138.4,24+reach*1.15,bank+2.4,0,TAU,pal[1],dt<5?2:1);
     if(dt<8)arc(ctx,x,139.5,9+reach*.7,bank*.75,0,TAU,pal[3],dt<3?2:1);
     if(dt<9){
      const gf=1-dt/9;
      ctx.globalAlpha=.44*gf;
      // Flaring volcanic crater plumes + climbing concentric blast rings (organic billowing look, no geometric cone!)
      for(const s of [-1,1]){
       const root=x+s*(14+dt*2.8),tip=root+s*(36+dt*2.2),top=76+dt*2.2;
       poly(ctx,pal[1],[[root,140],[tip,top],[tip-s*6,top+16],[tip+s*5,top+12],[root+s*8,139]]);
       line(ctx,root,139,tip,top+3,pal[3],dt<4?2:1);
      }
      ctx.globalAlpha=.78*gf;
      for(let rIdx=0;rIdx<3;rIdx++){
       const ry=134-(dt*7.2+rIdx*22);
       if(ry<38)continue;
       const rx=12+rIdx*5+dt*1.8;
       arc(ctx,x,ry,rx,Math.max(2,rx*.22),0,TAU,rIdx===0?pal[3]:pal[2],rIdx===0?2:1);
      }
     }
     ctx.globalAlpha=fa;
     for(const s of [-1,1]){
      const cr=58*Math.min(1,(dt+1)/3);
      const pts=[[x+s*4,140],[x+s*(4+cr*.35),139],[x+s*(4+cr*.65),141],[x+s*(4+cr),139.4]];
      for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],dt<5?pal[3]:pal[2],dt<4?2:1);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      lance(ctx,x-32*bf,138,0,64*bf,4.2*bf,pal[3]);
      lance(ctx,x,138-28*bf,Math.PI/2,38*bf,3.2*bf,pal[3]);
     }
     for(let j=0;j<36;j++){
      const r=k=>noise(seed+j*17,k),t0=dt-(j%5===0?1:0);
      if(t0<0||t0>14)continue;
      const a=Math.PI+(.05+r(0)*.90)*Math.PI,spd=2.2+r(1)*5.8;
      const vx=Math.cos(a)*spd,vy=Math.sin(a)*spd-2.0;
      const px=x+vx*t0,py=138+vy*t0+.25*t0*t0;
      if(py>143)continue;
      ctx.globalAlpha=clamp(fa*1.2,0,1);
      if(j%3===0){pixel(ctx,px,py,j%6===0?DUST[3]:pal[0],t0<6?3:2);pixel(ctx,px,py,pal[2],1);}
      else{
       const tx=x+vx*Math.max(0,t0-1.2),ty=138+vy*Math.max(0,t0-1.2)+.25*Math.max(0,t0-1.2)**2;
       line(ctx,tx,ty,px,py,j%2?pal[3]:pal[2],j%4===0?2:1);
      }
     }
    }
   }
  }
 }
 // 3. FREESTYLE — showtime-kick (Crisp Metallic Cage-Wire Sparks + Unobscured Back-Layer Ribbon + Pinpoint Contact Burst!)
 else if(id==='showtime-kick'){
  if(beat.kind==='dash'&&dt>=-4&&dt<=6&&layer==='front'){
   const wf=1-Math.abs(dt)/7;ctx.globalAlpha=wf;
   for(let k=0;k<8;k++){
    const a=-.85+k*.24;
    lance(ctx,x-2,y,a,(12+noise(seed,k)*10)*wf,1.6*wf,k%2?pal[1]:pal[3]);
   }
  }else if(beat.kind==='leapKick'){
   // Keep sweeping neon ribbon strictly in BACK layer so kicking leg & pointed foot are 100% CRYSTAL CLEAR!
   if(layer==='back'&&dt>=-12&&dt<=3&&scene.trail?.length>=2){
    ctx.globalAlpha=dt<=0?.92:1-dt/4;
    ribbon(ctx,scene.trail,5.6,pal,145);
   }
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa;
     // Sweeping anime speed crescent behind impact (never hides the foot!)
     arc(ctx,x-6,y,18+dt*4.5,11+dt*2.2,-.8,1.8,pal[1],dt<4?2:1);
     arc(ctx,x-4,y,24+dt*5.0,14+dt*2.5,-.5,1.5,pal[2],dt<3?2:1);
     if(dt<4){
      const bf=1-dt/4;
      lance(ctx,x+4,y-4,-.18,46*bf,3.2*bf,pal[2]);
      lance(ctx,x+4,y+2,.15,38*bf,2.4*bf,pal[1]);
     }
    }else if(layer==='front'){
     // Compact pinpoint contact burst right on opponent's cheek + ballistic sparks & sweat!
     if(dt<3){
      const bf=1-dt/3;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,3.6,'arc',[.96,.25],pal,seed);
     }
     drawRollSweat(ctx,[x+2,y],beat,dt,true);
     for(let j=0;j<18;j++){
      const r=k=>noise(seed+j*23,k),a=-.8+r(0)*1.6,spd=2.5+r(1)*4.8;
      const px=x+4+Math.cos(a)*spd*dt,py=y+Math.sin(a)*spd*dt;
      ctx.globalAlpha=fa;
      line(ctx,px-Math.cos(a)*4.5,py-Math.sin(a)*4.5,px,py,j%3===0?pal[3]:j%2?pal[2]:pal[1],j%4===0?2:1);
     }
    }
   }
  }
 }
 // 4. JIU-JITSU — ouroboros-chain (High-Craft Emerald Whip Ribbon + Bone-Torque X-Glint + Razor Pressure Needles — ZERO MS-Paint Circles!)
 else if(id==='ouroboros-chain'){
  if(layer==='back'&&((f>=15&&f<=35)||(f>=58&&f<=74))&&scene.trail?.length>=2){
   ctx.globalAlpha=.90;
   ribbon(ctx,scene.trail,5.8,pal,140);
  }
  if(layer==='back'&&f>=34&&f<=45){
   const dAge=f-34;
   ctx.globalAlpha=1-dAge/12;
   floorWake(ctx,x,dAge,4.2,pal);
   matCloud(ctx,x,140,dAge,2.4,seed,1);matCloud(ctx,x,140,dAge,2.2,seed+19,-1);
  }
  if((beat.kind==='lock'||beat.kind==='choke')&&dt>=0&&dt<=18){
   const pulseP=Math.sin(dt*.62)*.5+.5;
   const fade=1-dt/19;
   if(layer==='front'&&dt<5){
    // Razor-sharp diagonal anime bone-snap / choke-lock X-glint + 4 inward tapered pressure needles!
    const bf=1-dt/5;ctx.globalAlpha=bf;
    lance(ctx,x-14*bf,y-14*bf,Math.PI/4,28*bf,2.4*bf,pal[3]);
    lance(ctx,x+14*bf,y-14*bf,Math.PI*.75,28*bf,2.4*bf,pal[2]);
    pixel(ctx,x-1,y-1,pal[3],3);
   }
   if(layer==='back'&&dt<16){
    // High-craft peripheral inward-converging speed needles (leaves seated fighters 100% crisp & unoccluded!)
    ctx.globalAlpha=.72*fade*(.55+.45*pulseP);
    for(let k=0;k<8;k++){
     const ang=k*TAU/8+(beat.kind==='choke'?.22:0);
     const rOut=38+noise(seed,k)*12-pulseP*6;
     const sx=x+Math.cos(ang)*rOut,sy=y+Math.sin(ang)*rOut*.72;
     lance(ctx,sx,sy,ang+Math.PI,11*fade+3,1.8,k%2?pal[2]:pal[1]);
    }
   }
  }
  if(layer==='front'&&f>=60&&f<=66){
   // Crisp diagonal Berimbolo chain-switch flash!
   const sf=1-(f-60)/7;ctx.globalAlpha=sf;
   lance(ctx,x-24*sf,y+12*sf,-.48,54*sf,3.0*sf,pal[3]);
   lance(ctx,x-18*sf,y+10*sf,-.48,40*sf,1.8*sf,pal[2]);
  }
 }
 // 5. KICKBOXING — eclipse-wheel (Crisp Low Sweep Slash + 540° Double Helix + True Black-Sun Corona!)
 else if(id==='eclipse-wheel'){
  if(beat.kind==='low'&&dt>=-3&&dt<=9){
   if(layer==='back'&&dt<=1&&scene.trail?.length>=2)ribbon(ctx,scene.trail,4.6,pal,75);
   if(layer==='back'&&dt>=0){
    ctx.globalAlpha=1-dt/10;
    floorWake(ctx,x,dt,3.8,pal);
    matCloud(ctx,x,140,dt,1.8,seed,1);
   }
   if(layer==='front'&&dt>=0&&dt<4)contactMark(ctx,x,y,dt,3.2,'low',[1,.15],pal,seed);
  }else if(beat.kind==='spinKick'){
   if(layer==='back'&&f>=36&&f<=58&&scene.trail?.length>=2){
    ctx.globalAlpha=.88*(f<=56?1:1-(f-56)/3);
    ribbon(ctx,scene.trail,6.0,pal,145);
   }
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa;
     // True Solar Eclipse corona flare rays + thin razor corona halo behind the impact!
     arc(ctx,x,y,14+dt*4.8,14+dt*4.8,0,TAU,pal[3],dt<4?2:1);
     arc(ctx,x,y,21+dt*5.5,9+dt*2.4,-.5,2.5,pal[2],dt<4?2:1);
     if(dt<5){
      const cf=1-dt/5;
      for(let k=0;k<6;k++){
       const a=k*TAU/6+.25;
       lance(ctx,x+Math.cos(a)*14,y+Math.sin(a)*14,a,(24+k%2*10)*cf,2.2*cf,k%2?pal[3]:pal[2]);
      }
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,4.2,'arc',[1,0],pal,seed);
      lance(ctx,x+2,y,0,46*bf,3.2*bf,pal[3]);
     }
     drawRollSweat(ctx,[x+2,y],beat,dt,true);
     for(let j=0;j<24;j++){
      const r=k=>noise(seed+j*13,k),a=r(0)*TAU,spd=2.4+r(1)*5.2;
      const px=x+Math.cos(a)*spd*dt,py=y+Math.sin(a)*spd*dt;
      ctx.globalAlpha=fa;
      line(ctx,px-Math.cos(a)*5,py-Math.sin(a)*5,px,py,j%3===0?pal[3]:j%2?pal[2]:pal[1],j%4===0?2:1);
     }
    }
   }
  }
 }
 // 6. MUAY THAI — asura-plum (March Stomp Dust + Explosive Rising Plum Knees + Sky 12-to-6 Severing Elbow!)
 else if(id==='asura-plum'){
  if(layer==='back'&&(f>=7&&f<=13||f>=14&&f<=20)){
   const sAge=f>=14?f-14:f-7,sx=scene.poses[0].feet[f>=14?1:0][0];
   matCloud(ctx,sx,140,sAge,1.5,seed+(f>=14?11:0),1);
  }
  if(beat.kind==='clinch'&&layer==='front'&&dt>=0&&dt<5){
   const bf=1-dt/5;ctx.globalAlpha=bf;
   for(let k=0;k<4;k++){
    const a=k*Math.PI/2+.4;
    lance(ctx,x+Math.cos(a)*8,y+Math.sin(a)*8,a,9*bf,1.8*bf,pal[2]);
   }
  }else if(beat.kind==='knee'&&dt>=0&&dt<=14){
   const fa=1-dt/14,k2=beat.frame>=45;
   if(layer==='back'){
    kneeShock(ctx,{point:[x,y],axis:[.86,-.50]},dt,pal);
    // Escalating Mythic shockwave ring blasting clean out defender's spine!
    if(dt<9){
     const rf=1-dt/9;ctx.globalAlpha=.92*rf;
     arc(ctx,x+14+dt*(k2?4.5:3.5),y-4-dt*1.2,6+dt*(k2?2.4:1.8),12+dt*(k2?2.4:1.8),0,TAU,dt<3?pal[3]:pal[2],dt<4?2:1);
     if(k2&&dt<6)arc(ctx,x+22+dt*5.2,y-6-dt*1.6,9+dt*2.8,16+dt*2.8,0,TAU,pal[1],2);
    }
    if(dt<6){
     const bf=1-dt/6;ctx.globalAlpha=.96*bf;
     lance(ctx,x+2,y-2,-.28,(k2?76:62)*bf,(k2?5.2:4.4)*bf,pal[1]);
     lance(ctx,x+2,y-2,-.28,(k2?58:46)*bf,(k2?3.0:2.4)*bf,pal[3]);
     if(k2)lance(ctx,x+6,y-8,-.46,52*bf,2.8*bf,pal[2]);
    }
   }
   if(layer==='front'){
    ctx.globalAlpha=fa;
    contactMark(ctx,x,y,dt,k2?5.6:4.8,'rise',[.86,-.50],pal,seed);
    if(dt<3){
     const bf=1-dt/3;ctx.globalAlpha=bf;
     lance(ctx,x-10*bf,y+8*bf,-.62,(k2?42:32)*bf,(k2?3.2:2.6)*bf,pal[3]);
     pixel(ctx,x-2,y-2,pal[3],4);
    }
    drawRollSweat(ctx,[x,y],beat,dt,true);
    for(let j=0;j<(k2?26:18);j++){
     const r=k=>noise(seed+j*17,k),a=-1.05+r(0)*1.45,spd=2.8+r(1)*(k2?5.8:4.8);
     const px=x+Math.cos(a)*spd*dt,py=y+Math.sin(a)*spd*dt;
     line(ctx,px-Math.cos(a)*5,py-Math.sin(a)*5,px,py,j%3===0?pal[3]:j%2?pal[2]:pal[1],j%4===0?2:1);
    }
   }
  }else if(beat.kind==='elbow'){
   // Sky-apex golden diamond glint right on the sky-cocked elbow (F63..F69)!
   if(layer==='front'&&f>=63&&f<=69){
    const sp=Math.sin(((f-63)/6)*Math.PI),r=7+10*sp;
    const [ex,ey]=scene.poses[0].elbows[1];
    ctx.globalAlpha=.96*sp;
    lance(ctx,ex-r,ey,0,r*2,2.2,pal[3]);
    lance(ctx,ex,ey-r,Math.PI/2,r*2,2.2,pal[3]);
   }
   if(layer==='back'&&dt>=-6&&dt<=2&&scene.trail?.length>=2)ribbon(ctx,scene.trail,6.8,pal,120);
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa;
     floorWake(ctx,x,dt,4.8,pal);
     matCloud(ctx,x,140,dt,2.7,seed,1);matCloud(ctx,x,140,dt,2.4,seed+23,-1);
     if(dt<4){
      const sf=1-dt/4;
      poly(ctx,pal[1],[[x-2,y-42*sf],[x+6*sf,y-4],[x+1,y+34*sf],[x-7*sf,y+4]]);
      lance(ctx,x,y-38*sf,Math.PI/2,68*sf,3.2*sf,pal[3]);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      lance(ctx,x,y-36*bf,Math.PI/2,72*bf,4.2*bf,pal[3]);
      lance(ctx,x-22*bf,y,0,44*bf,2.6*bf,pal[2]);
      pixel(ctx,x-2,y-2,pal[3],4);
     }
     for(let j=0;j<28;j++){
      const r=k=>noise(seed+j*31,k),a=Math.PI+(.05+r(0)*.9)*Math.PI,spd=2.4+r(1)*5.4;
      const px=x+Math.cos(a)*spd*dt,py=y+Math.sin(a)*spd*dt+.22*dt*dt;
      if(py>143)continue;
      ctx.globalAlpha=fa;
      line(ctx,px-Math.cos(a)*4.5,py-Math.sin(a)*4.5,px,py,j%3===0?pal[3]:j%2?pal[2]:pal[1],j%4===0?2:1);
     }
    }
   }
  }
 }
 // ════════════════════════════════════════════════════════════════════════════
 // WAVE 2 MYTHICS (7..12): Organic Razor-Thin Pixel Smears + Broken Ripples + Fine Splinters
 // ════════════════════════════════════════════════════════════════════════════
 // 7. BOXING W2 — chronos-liver
 else if(id==='chronos-liver'){
  if(beat.kind==='feint'&&dt>=-2&&dt<=3&&layer==='back'){
   ctx.globalAlpha=.68*(1-Math.abs(dt)/4);
   for(let i=0;i<3;i++)line(ctx,x-18,y-4+i*3,x+10,y-4+i*3,i===1?pal[3]:pal[2],1);
  }else if(beat.kind==='body'){
   if(layer==='back'&&dt>=-1&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+1,3,seed);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa*.92;
     for(let r=0;r<3;r++){
      if(dt<r)continue;
      const k=dt-r;
      brokenRing(ctx,x+14+k*(4.0+r*1.0),y-1,5+k*(2.0+r*.6),10+k*(1.8+r*.5),r===0?pal[3]:r===1?pal[2]:pal[1],k,seed+r*19,1);
     }
     if(dt<3)slashFlash(ctx,x-4,y,0,72,pal,dt,3);
     if(dt>=7&&dt<=14){
      const p=(dt-7)/7;
      ctx.globalAlpha=.66*(1-p);
      brokenRing(ctx,x+10,y+4,8+p*18,6+p*12,pal[2],dt-7,seed+71,1);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x,y,dt,4.8,'body',[1,-.15],pal,seed);
      bolt(ctx,x-6,y+6,x+30*bf,y-10*bf,5,4.2,pal[3],1,seed+dt);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+4,y-4],beat,dt,true);
     yutaponCubes(ctx,x+4,y,dt,14,pal,seed+33,{dir:-.1,spread:1.5,spdMin:2.4,spdMax:5.2,grav:.20,maxT:12});
    }
   }
  }else if(beat.kind==='upper'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+11);
   if(dt>=0&&dt<=16){
    const fa=1-dt/16;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     floorWake(ctx,x-14,dt,4.8,pal);
     matCloud(ctx,x-14,140,dt,2.6,seed,1);
     for(let r=0;r<3;r++){
      const ry=y+22-dt*5.4-r*15;
      if(ry<14)continue;
      const rx=10+r*3.6+dt*1.9;
      brokenRing(ctx,x+4,ry,rx,Math.max(2.5,rx*.26),r===0?pal[3]:r%2?pal[2]:pal[1],dt,seed+r*31,1);
     }
     if(dt<3)slashFlash(ctx,x-2,y+24,-Math.PI/2+.16,86,pal,dt,3);
     if(dt<5){
      bolt(ctx,x-10,136,x+14,Math.max(14,y-44),7,6.5,pal[2],1,seed+dt*7);
      bolt(ctx,x-3,136,x+6,Math.max(10,y-50),7,4.0,pal[3],1,seed+dt*11);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,5.4,'upper',[.25,-.96],pal,seed);
      slashFlash(ctx,x-22*bf,y+10*bf,-.42,52,pal,dt,3);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+4,y-4],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,18,pal,seed+55,{dir:-Math.PI/2+.2,spread:1.6,spdMin:2.8,spdMax:6.4,grav:.24,maxT:13});
    }
   }
  }
 }
 // 8. KICKBOXING W2 — valkyrie-thunder
 else if(id==='valkyrie-thunder'){
  if((beat.kind==='hook'||beat.kind==='low')&&dt>=0&&dt<=8){
   if(layer==='back'&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt,2,seed);
   if(layer==='back'&&beat.kind==='low'){floorWake(ctx,x,dt,3.0,pal);matCloud(ctx,x,140,dt,1.8,seed,1);}
   if(layer==='front'&&dt<4)contactMark(ctx,x,y,dt,3.6,beat.kind,[1,0],pal,seed);
  }else if(beat.kind==='axe'){
   if(layer==='front'&&f>=52&&f<=56){
    const sp=Math.sin(((f-52)/4)*Math.PI),r=6+8*sp;
    const [fx,fy]=scene.poses[0].soles[0](-2,1);
    ctx.globalAlpha=.92*sp;
    line(ctx,fx-r,fy,fx+r,fy,pal[3],1);
    line(ctx,fx,fy-r,fx,fy+r,pal[2],1);
   }
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+17);
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     floorWake(ctx,x,dt,5.2,pal);
     matCloud(ctx,x,140,dt,3.2,seed,1);matCloud(ctx,x,140,dt,2.8,seed+31,-1);
     brokenRing(ctx,x,139.2,14+dt*6.0,3.2+Math.sin(dt/15*Math.PI)*2.8,pal[2],dt,seed+5,1);
     brokenRing(ctx,x,138.6,22+dt*6.8,4.6+Math.sin(dt/15*Math.PI)*3.2,pal[1],dt,seed+29,1);
     if(dt<5){
      const bf=1-dt/5;
      bolt(ctx,x-5,4,x+2,140,9,7.5,pal[1],dt<2?2:1,seed+dt*5);
      bolt(ctx,x-2,4,x+1,140,9,4.5,pal[3],1,seed+dt*9);
      bolt(ctx,x+4,y-20,x+36*bf,136,5,5.0,pal[2],1,seed+dt*13);
     }
     if(dt<3)slashFlash(ctx,x,Math.max(8,y-46),Math.PI/2,98,pal,dt,3);
     for(const s of [-1,1]){
      const cr=64*Math.min(1,(dt+1)/3);
      const pts=[[x+s*4,140],[x+s*(4+cr*.35),139],[x+s*(4+cr*.68),141],[x+s*(4+cr),139.4]];
      for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],dt<5?pal[3]:pal[2],dt<3?2:1);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x,y,dt,5.4,'axe',[.1,1],pal,seed);
      slashFlash(ctx,x-28*bf,y,0,56,pal,dt,3);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     yutaponCubes(ctx,x,136,dt,24,pal,seed+77,{dir:-Math.PI/2,spread:2.6,spdMin:2.6,spdMax:6.4,grav:.26,maxT:14});
    }
   }
  }
 }
 // 9. FREESTYLE W2 — mirage-knee
 else if(id==='mirage-knee'){
  if(layer==='back'&&f>=23&&f<=31){
   const sa=f-23;ctx.globalAlpha=1-sa/9;
   floorWake(ctx,scene.poses[0].hip[0],sa,4.0,pal);
   matCloud(ctx,scene.poses[0].hip[0],140,sa,2.4,seed,1);
   if(sa<3)bolt(ctx,scene.poses[0].hip[0]-16,139,scene.poses[0].hip[0]+16,139,5,3.0,pal[2],1,seed+sa);
  }
  if(beat.kind==='jumpKnee'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+13);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     kneeShock(ctx,{point:[x,y],axis:[.78,-.62]},dt,pal);
     ctx.globalAlpha=fa*.92;
     brokenRing(ctx,x+12+dt*4.2,y-6-dt*2.4,8+dt*2.8,14+dt*2.6,dt<4?pal[3]:pal[2],dt,seed+21,1);
     if(dt<3)slashFlash(ctx,x-4,y+4,-.56,74,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x,y,dt,5.2,'rise',[.78,-.62],pal,seed);
      bolt(ctx,x-8,y+12,x+30*bf,y-26*bf,5,4.2,pal[3],1,seed+dt);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+2,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,16,pal,seed+47,{dir:-.6,spread:1.6,spdMin:2.4,spdMax:5.4,grav:.20,maxT:12});
    }
   }
  }else if(beat.kind==='hook'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+27);
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     brokenRing(ctx,x+6+dt*4.4,y+2+dt*1.8,11+dt*3.8,15+dt*2.8,dt<4?pal[3]:pal[1],dt,seed+39,1);
     if(dt<3)slashFlash(ctx,x-20,y-14,.52,82,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,5.4,'arc',[.88,.48],pal,seed);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+4,y],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,18,pal,seed+91,{dir:.35,spread:1.8,spdMin:2.8,spdMax:6.2,grav:.24,maxT:13});
    }
   }
  }
 }
 // 10. MUAY THAI W2 — garuda-cartwheel
 else if(id==='garuda-cartwheel'){
  if(layer==='back'&&f>=14&&f<=19){
   const ha=f-14;ctx.globalAlpha=1-ha/6;
   matCloud(ctx,scene.poses[0].hands[1][0],140,ha,1.9,seed+3,1);
   if(ha<3)floorWake(ctx,scene.poses[0].hands[1][0],ha,2.2,pal);
  }
  if(layer==='back'&&f>=36&&f<=40){
   const pa=f-36;ctx.globalAlpha=1-pa/5;
   matCloud(ctx,scene.poses[0].hip[0]-20,140,pa,2.2,seed+29,-1);
   floorWake(ctx,scene.poses[0].hip[0]-20,pa,3.0,pal);
  }
  if(layer==='back'&&f>=41&&f<=46){
   const la=f-41;ctx.globalAlpha=1-la/6;
   matCloud(ctx,scene.poses[0].hip[0],140,la,2.0,seed+53,1);
   matCloud(ctx,scene.poses[0].hip[0]-8,140,la,1.6,seed+59,-1);
   floorWake(ctx,scene.poses[0].hip[0],la,2.8,pal);
  }
  if(beat.kind==='leapKick'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+11);
   if(dt>=0&&dt<=13){
    const fa=1-dt/13;
    if(layer==='back'){
     ctx.globalAlpha=fa*.92;
     arc(ctx,x-10,y+4,22+dt*4.8,15+dt*2.4,-1.25,1.05,pal[2],1);
     arc(ctx,x-4,y+2,28+dt*5.2,18+dt*2.8,-.95,.95,pal[1],1);
     if(dt<3)slashFlash(ctx,x-36,y-10,.32,96,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,5.0,'arc',[.92,.36],pal,seed);
      slashFlash(ctx,x-24*bf,y-5*bf,.22,56,pal,dt,3);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+2,y],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,16,pal,seed+31,{dir:.25,spread:1.7,spdMin:2.4,spdMax:5.4,grav:.20,maxT:12});
    }
   }
  }else if(beat.kind==='elbow'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+23);
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     if(dt<3){
      slashFlash(ctx,x-62,y+3,-.08,148,pal,dt,3);
      slashFlash(ctx,x-26,y-12,.42,66,pal,dt,3);
     }
     brokenRing(ctx,x+10+dt*4.8,y,8+dt*2.6,15+dt*2.4,dt<4?pal[3]:pal[2],dt,seed+43,1);
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,5.4,'cross',[1,-.08],pal,seed);
      slashFlash(ctx,x-32*bf,y,0,74,pal,dt,3);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,20,pal,seed+41,{dir:-.12,spread:1.6,spdMin:2.8,spdMax:6.2,grav:.18,maxT:13});
    }
   }
  }
 }
 // 11. WRESTLING W2 — iron-wolf-smash
 else if(id==='iron-wolf-smash'){
  if(beat.kind==='shoot'&&layer==='front'&&dt>=0&&dt<4){
   const bf=1-dt/4;ctx.globalAlpha=bf;
   for(let k=0;k<6;k++){const a=-1.4+k*.48;line(ctx,x,y,x+Math.cos(a)*11*bf,y+Math.sin(a)*11*bf,k%2?pal[3]:pal[2],1);}
  }else if(beat.kind==='slam'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+7);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     floorWake(ctx,x,dt,5.0,pal);
     matCloud(ctx,x,140,dt,3.0,seed,1);matCloud(ctx,x,140,dt,2.6,seed+17,-1);
     brokenRing(ctx,x,139.2,14+dt*5.8,3.0+Math.sin(dt/14*Math.PI)*2.6,pal[2],dt,seed+11,1);
     brokenRing(ctx,x,138.4,22+dt*6.6,4.4+Math.sin(dt/14*Math.PI)*3.0,pal[1],dt,seed+23,1);
    }else if(layer==='front'){
     if(dt<3)slashFlash(ctx,x-24,138,0,48,pal,dt,3);
     yutaponCubes(ctx,x,137,dt,18,pal,seed+19,{dir:-Math.PI/2,spread:2.5,spdMin:2.2,spdMax:5.2,grav:.25,maxT:13});
    }
   }
  }else if(beat.kind==='pound'){
   const fin=beat.frame>=95;
   if(layer==='back'&&fin&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+31);
   if(dt>=0&&dt<=(fin?15:9)){
    const maxT=fin?15:9,fa=1-dt/maxT;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     floorWake(ctx,x,dt,fin?5.4:3.0,pal);
     matCloud(ctx,x,140,dt,fin?3.2:1.8,seed+beat.frame,1);
     if(fin){
      matCloud(ctx,x,140,dt,2.8,seed+beat.frame+23,-1);
      brokenRing(ctx,x,139.2,16+dt*6.4,3.4+Math.sin(dt/15*Math.PI)*3.2,pal[3],dt,seed+5,1);
      brokenRing(ctx,x,138.2,26+dt*7.2,4.8+Math.sin(dt/15*Math.PI)*3.6,pal[1],dt,seed+19,1);
      for(const s of [-1,1]){
       const cr=60*Math.min(1,(dt+1)/3);
       const pts=[[x+s*4,140],[x+s*(4+cr*.35),138.8],[x+s*(4+cr*.68),141.1],[x+s*(4+cr),139.2]];
       for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],dt<4?pal[3]:pal[2],dt<3?2:1);
      }
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x,y,dt,fin?5.2:3.4,'pound',[0,1],pal,seed+beat.frame);
      if(fin&&dt<3){slashFlash(ctx,x,y-28,Math.PI/2,52,pal,dt,3);slashFlash(ctx,x-22,y,0,44,pal,dt,3);}
     }
     yutaponCubes(ctx,x,y,dt,fin?24:10,pal,seed+beat.frame+5,{dir:-Math.PI/2,spread:2.5,spdMin:2.2,spdMax:fin?6.0:4.0,grav:.26,maxT});
    }
   }
  }
 }
 // 12. JIU-JITSU W2 — abyss-heelhook
 else if(id==='abyss-heelhook'){
  if(layer==='back'&&f>=14&&f<=22){
   const ra=f-14;ctx.globalAlpha=.78*(1-ra/9);
   if(scene.trail?.length>=2&&ra<=3)whipStreak(ctx,scene.trail,pal,ra,3,seed+5);
   matCloud(ctx,scene.poses[0].hip[0],140,ra%6,1.6,seed+ra,-1);
  }
  if(beat.kind==='trip'&&dt>=0&&dt<=13){
   const fa=1-dt/13;
   if(layer==='back'){
    ctx.globalAlpha=fa*.92;
    floorWake(ctx,x,dt,4.4,pal);
    matCloud(ctx,x,140,dt,2.6,seed,1);matCloud(ctx,x,140,dt,2.3,seed+19,-1);
    brokenRing(ctx,x,139.2,12+dt*4.6,2.8+Math.sin(dt/13*Math.PI)*2.2,pal[2],dt,seed+11,1);
   }else if(layer==='front'){
    yutaponCubes(ctx,x,137,dt,12,pal,seed+37,{dir:-Math.PI/2,spread:2.4,spdMin:1.8,spdMax:4.2,grav:.24,maxT:11});
   }
  }else if(beat.kind==='lock'&&dt>=0&&dt<=16){
   const fa=1-dt/16,pulseP=Math.sin(dt*.62)*.5+.5;
   if(layer==='back'){
    ctx.globalAlpha=.76*fa*(.55+.45*pulseP);
    for(let k=0;k<8;k++){
     const ang=k*TAU/8+dt*.04,rOut=34+noise(seed,k)*10-pulseP*6;
     const len=9*fa+2;
     line(ctx,x+Math.cos(ang)*rOut,y+Math.sin(ang)*rOut*.72,x+Math.cos(ang)*(rOut-len),y+Math.sin(ang)*(rOut-len)*.72,k%2?pal[2]:pal[1],1);
    }
    if(dt<7)brokenRing(ctx,x,y,10+dt*3.4,8+dt*2.4,dt<3?pal[3]:pal[1],dt,seed+41,1);
   }else if(layer==='front'){
    if(dt<4){
     const bf=1-dt/4;ctx.globalAlpha=bf;
     slashFlash(ctx,x-14,y-14,Math.PI/4,28,pal,dt,3);
     slashFlash(ctx,x+14,y-14,Math.PI*.75,28,pal,dt,3);
     bolt(ctx,x-12*bf,y,x+12*bf,y-6*bf,4,3.0,pal[3],1,seed+dt);
     pixel(ctx,x-1,y-1,pal[3],2);
    }
    if(dt<11)yutaponCubes(ctx,x,y,dt,12,pal,seed+61,{dir:-Math.PI/2,spread:TAU,spdMin:1.6,spdMax:4.0,grav:.16,maxT:11});
   }
  }
 }
 // ════════════════════════════════════════════════════════════════════════════
 // WAVE 3 MYTHICS (13..18): Organic Razor-Thin Pixel Smears Framing Pure Animation
 // ════════════════════════════════════════════════════════════════════════════
 // 13. BOXING W3 — typhoon-gazelle
 else if(id==='typhoon-gazelle'){
  if(beat.kind==='slip'&&dt>=-2&&dt<=3&&layer==='back'){
   ctx.globalAlpha=.64*(1-Math.abs(dt)/4);
   for(let i=0;i<3;i++)line(ctx,x-16,y-5+i*3,x+16,y-5+i*3,i===1?pal[3]:pal[2],1);
  }else if(beat.kind==='upper'){
   if(layer==='back'&&dt>=-1&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+1,3,seed);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa*.92;
     floorWake(ctx,scene.poses[0].hip[0]-8,dt,4.0,pal);
     matCloud(ctx,scene.poses[0].hip[0]-8,140,dt,2.2,seed,1);
     brokenRing(ctx,x+8+dt*3.6,y-4-dt*1.8,9+dt*2.8,13+dt*2.2,dt<3?pal[3]:pal[2],dt,seed+19,1);
     if(dt<3)slashFlash(ctx,x-4,y+12,-.72,66,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.0,'upper',[.55,-.84],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-4],beat,dt,true);
    }
   }
  }else if(beat.kind==='hook'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+13);
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     brokenRing(ctx,x+8+dt*4.2,y+2+dt*1.4,10+dt*3.4,14+dt*2.6,dt<4?pal[3]:pal[1],dt,seed+29,1);
     if(dt<3)slashFlash(ctx,x-22,y-14,.46,80,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.4,'arc',[.88,.48],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,16,pal,seed+37,{dir:.35,spread:1.7,spdMin:2.6,spdMax:5.8,grav:.24,maxT:13});
    }
   }
  }
 }
 // 14. WRESTLING W3 — colossus-german (Feathered Translucent Suplex Arc + Progressive-Alpha Crater Shock Dome + Rising Light Wisps!)
 else if(id==='colossus-german'){
  if(beat.kind==='clinch'&&layer==='front'&&dt>=0&&dt<4){
   const bf=1-dt/4;ctx.globalAlpha=bf;
   for(let k=0;k<6;k++){const a=-1.2+k*.48;line(ctx,x,y,x+Math.cos(a)*10*bf,y+Math.sin(a)*10*bf,k%2?pal[3]:pal[2],1);}
  }else if(beat.kind==='slam'){
   const fin=beat.frame>=70;
   // Soft progressively transparent feathered throwing wake following the suplex arc (ZERO opaque plank!)
   if(layer==='back'&&scene.trail?.length>=2&&dt>=-8&&dt<=3){
    const tf=dt<=0?clamp((dt+8)/6,0,1):1-dt/4;
    featheredTrail(ctx,scene.trail,pal,tf*(fin?1.0:.85),seed+17);
   }
   if(dt>=0&&dt<=(fin?16:14)){
    const maxT=fin?16:14,fa=1-dt/maxT;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     floorWake(ctx,x,dt,fin?5.6:4.8,pal);
     matCloud(ctx,x,140,dt,fin?3.2:2.6,seed,1);matCloud(ctx,x,140,dt,fin?2.8:2.2,seed+19,-1);
     featheredCrater(ctx,x,139.4,dt,maxT,pal,seed+43,fin);
     brokenRing(ctx,x,139.2,14+dt*5.8,3.2+Math.sin(dt/maxT*Math.PI)*2.8,pal[2],dt,seed+11,1);
     brokenRing(ctx,x,138.4,22+dt*6.8,4.6+Math.sin(dt/maxT*Math.PI)*3.2,pal[1],dt,seed+29,1);
     for(const s of [-1,1]){
      const cr=(fin?64:44)*Math.min(1,(dt+1)/3);
      const pts=[[x+s*4,140],[x+s*(4+cr*.35),139],[x+s*(4+cr*.68),141],[x+s*(4+cr),139.3]];
      for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],dt<4?pal[3]:pal[2],dt<3?2:1);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;
      slashFlash(ctx,x-26,138,0,52,pal,dt,3);
      if(fin&&dt<3)slashFlash(ctx,x,138-34*bf,Math.PI/2,38,pal,dt,3);
      ctx.globalAlpha=bf;pixel(ctx,x-1,136,pal[3],2);
     }
     yutaponCubes(ctx,x,137,dt,fin?26:16,pal,seed+beat.frame,{dir:-Math.PI/2,spread:2.5,spdMin:2.2,spdMax:fin?6.2:4.8,grav:.25,maxT:fin?15:12});
    }
   }
  }
 }
 // 15. FREESTYLE W3 — phantom-tornado
 else if(id==='phantom-tornado'){
  if(beat.kind==='calf'&&dt>=0&&dt<=10){
   if(layer==='back'){
    floorWake(ctx,x,dt,3.8,pal);matCloud(ctx,x,140,dt,2.2,seed,1);
    if(dt<3)slashFlash(ctx,x-22,y,0,58,pal,dt,3);
   }
   if(layer==='front'&&dt<4){
    contactMark(ctx,x,y,dt,4.6,'low',[1,0],pal,seed);
    drawRollSweat(ctx,[x+2,y-2],beat,dt,false);
   }
  }else if(beat.kind==='backfist'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+9);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     if(dt<3)slashFlash(ctx,x-44,y,0,116,pal,dt,3);
     brokenRing(ctx,x+8+dt*4.0,y,8+dt*2.4,13+dt*2.2,dt<3?pal[3]:pal[2],dt,seed+23,1);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.4,'spin',[1,0],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,10,pal,seed+31,{dir:.1,spread:1.5,spdMin:2.2,spdMax:4.8,grav:.20,maxT:11});
    }
   }
  }else if(beat.kind==='spinKick'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+19);
   if(layer==='back'&&f>=73&&f<=78){const la=f-73;ctx.globalAlpha=1-la/6;matCloud(ctx,scene.poses[0].hip[0],140,la,2.0,seed+88,1);}
   if(dt>=0&&dt<=15){
    const fa=1-dt/15;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     arc(ctx,x-8,y+2,22+dt*4.8,15+dt*2.4,-1.2,1.0,pal[2],1);
     arc(ctx,x-4,y,28+dt*5.2,18+dt*2.8,-.95,.9,pal[1],1);
     if(dt<3)slashFlash(ctx,x-44,y-8,.22,122,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.6,'arc',[.94,.28],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,18,pal,seed+67,{dir:.2,spread:1.7,spdMin:2.6,spdMax:6.0,grav:.20,maxT:13});
    }
   }
  }
 }
 // 16. JIU-JITSU W3 — leviathan-crucifix (Flying Jumping Guillotine!)
 else if(id==='leviathan-crucifix'){
  if(beat.kind==='trip'&&dt>=0&&dt<=12){
   const fa=1-dt/12;
   if(layer==='back'){
    ctx.globalAlpha=fa*.92;floorWake(ctx,x,dt,4.4,pal);
    matCloud(ctx,x,140,dt,2.5,seed,1);matCloud(ctx,x,140,dt,2.2,seed+13,-1);
    brokenRing(ctx,x,139.2,12+dt*4.4,2.8+Math.sin(dt/12*Math.PI)*2.2,pal[2],dt,seed+7,1);
   }else if(layer==='front')yutaponCubes(ctx,x,137,dt,12,pal,seed+17,{dir:-Math.PI/2,spread:2.3,spdMin:1.8,spdMax:4.2,grav:.24,maxT:11});
  }else if(beat.kind==='pound'&&dt>=0&&dt<=11){
   if(layer==='back'&&dt>=-1&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+1,3,seed+11);
   if(layer==='front'){
    if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x,y,dt,4.8,'pound',[0,1],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
    yutaponCubes(ctx,x,y,dt,12,pal,seed+39,{dir:-Math.PI/2,spread:2.2,spdMin:2.0,spdMax:4.6,grav:.24,maxT:11});
   }
  }else if(beat.kind==='choke'&&dt>=0&&dt<=16){
   const fa=1-dt/16,pulseP=Math.sin(dt*.62)*.5+.5;
   if(layer==='back'){
    ctx.globalAlpha=.78*fa*(.55+.45*pulseP);
    for(let k=0;k<8;k++){
     const ang=k*TAU/8+dt*.04,rOut=34+noise(seed,k)*10-pulseP*6,len=9*fa+2;
     line(ctx,x+Math.cos(ang)*rOut,y+Math.sin(ang)*rOut*.72,x+Math.cos(ang)*(rOut-len),y+Math.sin(ang)*(rOut-len)*.72,k%2?pal[2]:pal[1],1);
    }
    if(dt<7)brokenRing(ctx,x,y,10+dt*3.2,8+dt*2.4,dt<3?pal[3]:pal[1],dt,seed+27,1);
   }else if(layer==='front'&&dt<4){
    const bf=1-dt/4;ctx.globalAlpha=bf;
    slashFlash(ctx,x-12,y-12,Math.PI/4,24,pal,dt,3);
    slashFlash(ctx,x+12,y-12,Math.PI*.75,24,pal,dt,3);
    pixel(ctx,x-1,y-1,pal[3],2);
   }
  }
 }
 // 17. KICKBOXING W3 — tempest-question (Cross -> Calf -> Question-Mark High -> ★4th Beat Colossal Mid-Section Power Side Kick!)
 else if(id==='tempest-question'){
  if((beat.kind==='straight'||beat.kind==='calf')&&dt>=0&&dt<=8){
   if(layer==='back'&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt,2,seed);
   if(layer==='back'&&beat.kind==='calf'){floorWake(ctx,x,dt,3.2,pal);matCloud(ctx,x,140,dt,1.9,seed,1);}
   if(layer==='front'&&dt<4)contactMark(ctx,x,y,dt,4.2,beat.kind,[1,0],pal,seed);
  }else if(beat.kind==='high'){
   if(layer==='back'&&dt>=-2&&dt<=1&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+11);
   if(dt>=0&&dt<=14){
    const fa=1-dt/14;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     arc(ctx,x-8,y+4,22+dt*4.6,15+dt*2.4,-1.35,1.0,pal[2],1);
     arc(ctx,x-4,y+2,28+dt*5.0,18+dt*2.8,-1.05,.9,pal[1],1);
     if(dt<3)slashFlash(ctx,x-38,y-16,.38,112,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.4,'arc',[.88,.44],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,14,pal,seed+73,{dir:.3,spread:1.7,spdMin:2.6,spdMax:5.8,grav:.22,maxT:12});
    }
   }
  }else if(beat.kind==='side'){
   // ★ 4TH BEAT FINISHER: Horizontal cannon air-blast streaks + broken shock cones + defender skid dust!
   if(layer==='back'&&dt>=-1&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+1,3,seed+29);
   if(dt>=0&&dt<=17){
    const fa=1-dt/17;
    if(layer==='back'){
     ctx.globalAlpha=fa*.95;
     const bx=scene.poses?.[1]?.hip?.[0]??x+20;
     floorWake(ctx,x-12,dt,4.8,pal);
     matCloud(ctx,bx,140,Math.min(12,dt),2.8,seed+31,-1);
     for(let r=0;r<3;r++){
      if(dt<r)continue;
      const k=dt-r;
      brokenRing(ctx,x+10+k*(5.2+r*1.2),y,6+k*(2.0+r*.5),13+k*(2.4+r*.6),r===0?pal[3]:r===1?pal[2]:pal[1],k,seed+r*23,1);
     }
     if(dt<3){
      slashFlash(ctx,x-30,y,0,152,pal,dt,3);
      slashFlash(ctx,x-18,y-8,-.06,118,pal,dt,3);
      slashFlash(ctx,x-18,y+8,.06,118,pal,dt,3);
     }
    }else if(layer==='front'){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,x+2,y,dt,6.0,'line',[1,0],pal,seed+5);
      slashFlash(ctx,x-20*bf,y,0,92,pal,dt,3);
      pixel(ctx,x-1,y-1,pal[3],2);
     }
     drawRollSweat(ctx,[x+6,y-4],beat,dt,true);
     yutaponCubes(ctx,x+4,y,dt,22,pal,seed+89,{dir:0,spread:1.3,spdMin:3.4,spdMax:7.6,grav:.18,maxT:14});
    }
   }
  }
 }
 // 18. MUAY THAI W3 — indra-tiger-knee
 else if(id==='indra-tiger-knee'){
  if(layer==='back'&&f>=47&&f<=51){
   const sa=f-47;ctx.globalAlpha=1-sa/5;
   brokenRing(ctx,scene.poses[1].knees[0][0],scene.poses[1].knees[0][1]-2,6+sa*3.2,3+sa*1.1,pal[2],sa,seed+5,1);
  }
  if(layer==='back'&&f>=70&&f<=75){
   const la=f-70;ctx.globalAlpha=1-la/6;
   floorWake(ctx,scene.poses[0].hip[0],la,3.2,pal);
   matCloud(ctx,scene.poses[0].hip[0],140,la,2.2,seed+61,1);
  }
  if(beat.kind==='front'&&dt>=0&&dt<=12){
   if(layer==='back'){
    if(dt>=-1&&dt<=2&&scene.trail?.length>=2)whipStreak(ctx,scene.trail,pal,dt+1,3,seed+3);
    ctx.globalAlpha=1-dt/12;
    floorWake(ctx,x-10,dt,3.6,pal);
    brokenRing(ctx,x+8+dt*3.8,y,5+dt*2.0,10+dt*2.0,dt<3?pal[3]:pal[2],dt,seed+13,1);
    if(dt<3)slashFlash(ctx,x-22,y,0,86,pal,dt,3);
   }
   if(layer==='front'){
    if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.0,'line',[1,0],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
    drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
   }
  }else if(beat.kind==='straight'){
   if(layer==='back'&&scene.trail?.length>=2&&dt>=-2&&dt<=1)whipStreak(ctx,scene.trail,pal,dt+2,3,seed+19);
   if(dt>=0&&dt<=13){
    const fa=1-dt/13;
    if(layer==='back'){
     ctx.globalAlpha=fa*.94;
     brokenRing(ctx,x+8+dt*4.0,y,7+dt*2.4,13+dt*2.2,dt<3?pal[3]:pal[2],dt,seed+31,1);
     if(dt<3)slashFlash(ctx,x-34,y-2,0,108,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.4,'cross',[1,0],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,y,dt,12,pal,seed+41,{dir:.08,spread:1.5,spdMin:2.4,spdMax:5.2,grav:.20,maxT:11});
    }
   }
  }else if(beat.kind==='elbow'){
   if(layer==='back'&&scene.trail?.length>=2&&dt>=-2&&dt<=1)featheredTrail(ctx,scene.trail,pal,1-(dt+2)/4,seed+29);
   if(dt>=0&&dt<=16){
    const maxT=16,fa=1-dt/maxT;
    if(layer==='back'){
     ctx.globalAlpha=fa*.95;
     floorWake(ctx,x,dt,5.4,pal);matCloud(ctx,x,140,dt,3.0,seed,1);matCloud(ctx,x,140,dt,2.6,seed+17,-1);
     featheredCrater(ctx,x,139.4,dt,maxT,pal,seed+47,true);
     brokenRing(ctx,x,139.2,14+dt*5.8,3.2+Math.sin(dt/maxT*Math.PI)*2.8,pal[2],dt,seed+19,1);
     if(dt<3)slashFlash(ctx,x,Math.max(8,y-44),Math.PI/2,102,pal,dt,3);
    }else if(layer==='front'){
     if(dt<4){const bf=1-dt/4;ctx.globalAlpha=bf;contactMark(ctx,x+2,y,dt,5.8,'fall',[.15,1],pal,seed);pixel(ctx,x-1,y-1,pal[3],2);}
     drawRollSweat(ctx,[x+4,y-2],beat,dt,true);
     yutaponCubes(ctx,x,136,dt,22,pal,seed+51,{dir:-Math.PI/2,spread:2.5,spdMin:2.4,spdMax:6.0,grav:.25,maxT:14});
    }
   }
  }
 }
 ctx.restore();
 return true;
}
// Dedicated Fighter-Signature Tier-6 Crunchy VFX & Game-Juice Palettes (High Clarity, Zero Muddy Blobs!)
const SIG_OWNER_PALS={
 oliveira:['#0a2e1f','#10b981','#fbbf24','#fffbeb'],
 lopes:['#3b0a16','#ef4444','#fbbf24','#ffffff'],
 pereira:['#451a03','#f59e0b','#fde047','#ffffff'],
 pavlovich:['#450a0a','#dc2626','#fb923c','#fff7ed'],
 aspinall:['#0c4a6e','#0ea5e9','#7dd3fc','#f0f9ff'],
 ngannou:['#431407','#ea580c','#facc15','#fefce8'],
 tyson:['#4c0519','#e11d48','#fbbf24','#fff1f2'],
 jon_jones:['#3b2504','#ca8a04','#fde047','#ffffff'],
 ohtani:['#0c2d5c','#2563eb','#38bdf8','#ffffff'],
 kang_hodong:['#1e3a8a','#3b82f6','#f97316','#fffbeb'],
 eddie_hall:['#3f1515','#b91c1c','#fde047','#ffffff'],
 shaq:['#3b0764','#9333ea','#facc15','#ffffff'],
 choi:['#172554','#0284c7','#7dd3fc','#ffffff'],
 silverback:['#14331b','#ef4444','#fb923c','#fef9c3'],
 atlas:['#0c2238','#38bdf8','#f59e0b','#ffffff'],
 ciryl_gane:['#3d0713','#b91c3b','#f5c23b','#fffbeb'],
};

function signatureImpactFX(ctx,layer,skill,beat,f,scene){
 const dt=f-beat.frame,power=beat.power||3,seed=seedOf(skill,beat);
 const pal=SIG_OWNER_PALS[skill.ownerId]||['#2b1b42','#f59e0b','#fde047','#ffffff'];
 const [px,py]=scene.contactMark??scene.point;
 const kind=beat.kind,clean=!scene.response||scene.response==='yield';
 const isSlam=kind==='slam'||kind==='trip';
 const isSub=kind==='choke'||kind==='lock';
 const isSetup=kind==='feint'||kind==='slip'||kind==='clinch'||kind==='lift'||kind==='control';
 const x=px,y=isSlam?139:py;
 ctx.save();

 // 1. Non-clean branches (Guard sparks & Evade clean air-whiff — zero screen spam!)
 if(!clean){
  if(layer==='back'&&scene.trail?.length>=2&&dt>=-3&&dt<=1){
   featheredTrail(ctx,scene.trail,pal,dt<=0?.72:.34,seed);
  }
  if(scene.response==='guard'&&layer==='front'&&!isSetup&&dt>=0&&dt<7){
   const fa=1-dt/7,span=5+dt*2.0;
   ctx.globalAlpha=fa*.95;
   arc(ctx,x,y,6+dt*1.9,7+dt*1.6,Math.PI*.65,Math.PI*1.35,dt<2?GUARD[3]:GUARD[2],dt<2?2:1);
   for(let j=0;j<5;j++){
    const ang=(j-2)*.46+(noise(seed,j)-.5)*.18;
    const d0=4+dt*1.8,d1=d0+(dt<2?7:4);
    line(ctx,x-Math.cos(ang)*d0,y+Math.sin(ang)*d0,x-Math.cos(ang)*d1,y+Math.sin(ang)*d1,j%2?GUARD[3]:GUARD[2],1);
   }
   if(dt<2)pixel(ctx,x-1,y-1,GUARD[3],3);
  }else if(scene.response==='evade'&&layer==='back'&&!isSetup&&dt>=0&&dt<5){
   const fa=1-dt/5;
   ctx.globalAlpha=.45*fa;
   for(const dy of [-4,0,4])line(ctx,x-14-dt*2,y+dy,x+6+dt*3,y+dy,pal[2],1);
  }
  ctx.restore();return;
 }

 // 2. Setup / clinch / feint / lift micro foot-dust & crisp grip spark (clarity first)
 if(isSetup){
  if(layer==='back'&&dt>=0&&dt<=6){
   const p0=scene.poses?.[0];
   if(p0&&kind!=='clinch')matCloud(ctx,p0.hip[0]-6,140,dt,1.15,seed,-1);
  }else if(layer==='front'&&(kind==='clinch'||kind==='lift')&&dt>=0&&dt<5){
   const fa=1-dt/5;ctx.globalAlpha=.85*fa;
   for(const s of [-1,1])line(ctx,x+s*(3+dt*1.6),y-3-dt*.8,x+s*(7+dt*2.4),y-6-dt*1.2,pal[3],1);
  }
  ctx.restore();return;
 }

 // 3. Submission tension feedback (choke / armbar / guillotine — clean directional pressure ticks & sweat!)
 if(isSub){
  const holdLen=Math.max(18,beat.hold||22);
  if(dt>=0&&dt<=holdLen+6){
   const pulseT=(dt%7)/7;
   const env=dt<=holdLen?1:1-(dt-holdLen)/6;
   if(layer==='front'){
    // Subtle rhythmic 1px pressure tension ticks around choke/joint (never covers face; ZERO age=0 cyan blotch!)
    if(dt%7<=3){
     ctx.globalAlpha=.72*env*(1-pulseT);
     for(let k=0;k<4;k++){
      const a=(k*.5+.25)*Math.PI+(dt*.04);
      const r0=10+pulseT*5,r1=r0+4.5;
      line(ctx,x+Math.cos(a)*r0,y+Math.sin(a)*r0,x+Math.cos(a)*r1,y+Math.sin(a)*r1,k%2?pal[3]:pal[2],1);
     }
    }
   }else if(layer==='back'&&dt<8){
    ctx.globalAlpha=.55*(1-dt/8);
    brokenRing(ctx,x,y,8+dt*2.4,6+dt*1.6,pal[2],dt,seed+11,1);
   }
  }
  ctx.restore();return;
 }

 // 4. Slam / Trip / Crater Takedown FX (floorWake + twin matClouds + featheredCrater + bouncing splinters!)
 if(isSlam){
  const maxT=power>=4?16:12;
  if(layer==='back'&&scene.trail?.length>=2&&dt>=-4&&dt<=1){
   featheredTrail(ctx,scene.trail,pal,dt<=0?.88:.40,seed+3);
  }
  if(dt>=0&&dt<=maxT){
   const fa=1-dt/maxT;
   if(layer==='back'){
    ctx.globalAlpha=fa*.94;
    floorWake(ctx,x,dt,power>=4?4.6:3.2,pal);
    matCloud(ctx,x,140,dt,power>=4?2.6:1.8,seed,1);
    matCloud(ctx,x,140,dt,power>=4?2.2:1.5,seed+19,-1);
    featheredCrater(ctx,x,139.4,dt,maxT,pal,seed+41,power>=4);
    brokenRing(ctx,x,139.2,12+dt*(power>=4?5.4:4.0),2.8+Math.sin(dt/maxT*Math.PI)*2.4,dt<3?pal[3]:pal[2],dt,seed+7,1);
    if(dt<4){
     const wf=1-dt/4;
     for(const side of [-1,1]){
      lance(ctx,x+side*(6+dt*8),139.2,side===1?-.11:Math.PI+.11,(power>=4?36:24)*wf,2.4*wf,pal[3]);
     }
    }
   }else if(layer==='front'){
    if(dt<4){
     const bf=1-dt/4;ctx.globalAlpha=bf;
     contactMark(ctx,x,138,dt,power>=4?4.8:3.6,'mat',[0,1],pal,seed);
     pixel(ctx,x-1,137,pal[3],power>=4?3:2);
    }
    yutaponCubes(ctx,x,138,dt,power>=4?14:8,pal,seed+53,{dir:-Math.PI/2,spread:2.2,spdMin:2.2,spdMax:5.4,grav:.24,maxT:12});
   }
  }
  ctx.restore();return;
 }

 // 5. Crisp High-Clarity Signature Strikes (Punch / Hook / Upper / Elbow / Knee / Kick / Pound)
 const axis=direction(scene,category[kind]||'strike'),ang=Math.atan2(axis[1],axis[0]);
 const heavy=power>=4,med=power===3;
 if(layer==='back'&&scene.trail?.length>=2&&dt>=-3&&dt<=1){
  featheredTrail(ctx,scene.trail,pal,dt<=0?(heavy?.92:.78):.38,seed+5);
 }
 if(dt>=0&&dt<=(heavy?15:11)){
  const maxT=heavy?15:11,fa=1-dt/maxT;
  if(layer==='back'){
   ctx.globalAlpha=fa*.90;
   const shiftR=dt*(heavy?3.4:2.4);
   brokenRing(ctx,x+axis[0]*shiftR,y+axis[1]*shiftR,5+dt*(heavy?2.4:1.7),9+dt*(heavy?2.2:1.5),dt<3?pal[3]:pal[2],dt,seed+17,1);
   if(heavy&&dt<3){
    slashFlash(ctx,x-axis[0]*18,y-axis[1]*18,ang,heavy?68:44,pal,dt,3);
   }
   if(kind==='pound'||kind==='calf'||kind==='low'){
    const gx=kind==='pound'?x:(scene.poses?.[1]?.hip?.[0]??x);
    if(dt<9)matCloud(ctx,gx,140,dt,heavy?1.9:1.2,seed+29,1);
   }else if(heavy&&dt<8&&scene.poses?.[0]){
    // Subtle rear-foot GRF push dust on heavy punches/elbows/knees!
    matCloud(ctx,scene.poses[0].feet[0][0],140,dt,1.25,seed+31,-1);
   }
  }else if(layer==='front'){
   if(dt<4){
    const bf=1-dt/4;ctx.globalAlpha=bf;
    contactMark(ctx,x,y,dt,heavy?4.8:med?3.8:2.8,category[kind]||'strike',axis,pal,seed);
    if(dt<2){
     // Razor-crisp pixel cross glint right at contact point (SNK / 3rd Strike clarity!)
     const cr=heavy?13:med?9:6;
     lance(ctx,x-cr*bf,y,0,cr*2*bf,heavy?2.4:1.8,pal[3]);
     lance(ctx,x,y-cr*.75*bf,Math.PI/2,cr*1.5*bf,heavy?2.0:1.5,pal[3]);
     pixel(ctx,x-1,y-1,pal[3],heavy?3:2);
    }
   }
   // Directional ballistic sweat spray anchored to DEFENDER'S trailing outer head rim on head-level hits,
   // erupting at dt >= 1 (NEVER piling 43 cyan droplets into a solid forehead blotch on impact frame dt=0 or on body kicks!)
   const dh=scene.poses?.[1]?.head;
   const isHeadHit=!['calf','low','oblique','body','spinKick'].includes(kind)&&(!dh||y<=dh[1]+20);
   if((heavy||med)&&isHeadHit&&dt>=1&&dt<=11){
    const sx=dh?dh[0]+axis[0]*7:x+axis[0]*7,sy=dh?dh[1]-5:y-5;
    drawRollSweat(ctx,[sx,sy],beat,dt,heavy);
   }
   // Crisp small 2-tone impact sparks along strike vector!
   if(heavy||med){
    yutaponCubes(ctx,x,y,dt,heavy?10:5,pal,seed+67,{dir:ang,spread:1.45,spdMin:2.4,spdMax:heavy?5.8:4.2,grav:.18,maxT:heavy?12:9});
   }
  }
 }
 ctx.restore();
}

// Chunky 16-bit Pixel-Shaded Yutapon Geometric Debris Blocks (4..6px readable tumbling rock/mat chunks with dark underside + lit top bevel!)
function pixelYutaponBlocks(ctx,x,y,dt,count,pal,seed,opts={}){
 const {dir=-.08,spread=1.1,spdMin=3.4,spdMax=9.8,grav=.22,maxT=20,floorY=141}=opts;
 if(dt<0||dt>maxT)return;
 const fa=clamp(1-(dt/maxT)**1.4,0,1);
 for(let j=0;j<count;j++){
  const r=k=>noise(seed+j*37,k),delay=j%3===0?1:0,t0=dt-delay;
  if(t0<0||t0>maxT)continue;
  const a=dir+(r(0)-.5)*spread,spd=spdMin+r(1)*(spdMax-spdMin);
  let px=x+Math.cos(a)*spd*t0,py=y+Math.sin(a)*spd*t0+grav*t0*t0;
  if(py>floorY){
   const over=py-floorY;
   py=Math.max(floorY-14,floorY-over*.46);
  }
  const sz=j%3===0?5:j%2===0?4:3;
  const rx=Math.round(px-sz*.5),ry=Math.round(py-sz*.5);
  ctx.globalAlpha=clamp(fa*1.15,0,1);
  // Crisp 1px dark silhouette outline + chunky shaded stone/ember core + bright bevel corner (unmistakable Yutapon cube read!)
  ctx.fillStyle='#090910';ctx.fillRect(rx-1,ry-1,sz+2,sz+2);
  ctx.fillStyle=j%3===0?'#52525b':pal[0];ctx.fillRect(rx,ry,sz,sz);
  ctx.fillStyle=j%4===0?pal[3]:j%2?pal[2]:'#94a3b8';ctx.fillRect(rx,ry,sz,Math.max(1,Math.floor(sz*.5)));
  if(sz>=4){ctx.fillStyle=pal[3];ctx.fillRect(rx,ry,2,1);}
 }
}

// Dedicated Saitama Serious Punch × Yutaka Nakamura × Stickman Sakuga FX for `sig-ngannou-nuclear-punch` ONLY!
// Zero regression on any existing skill; crafted in pure 16-bit pixel primitives (ZERO opaque slop blobs!).
const NUK_PAL=['#450a0a','#ea580c','#facc15','#fffbeb'];
function nuclearPunchFX(ctx,layer,skill,beat,f,scene){
 const a=scene.poses?.[0],b=scene.poses?.[1];
 const fist=scene.nuclearFist??a?.fists?.[0]??scene.point;
 const [fx,fy]=fist;
 const seed=9129161;
 const clean=!scene.response||scene.response==='yield';
 const guard=scene.response==='guard';
 const evade=scene.response==='evade';
 ctx.save();

 // ── PHASE 1 (F18..F35): INWARD VACUUM SUCTION + FLOOR DUST PULL + KNUCKLE IGNITION GLINT ──
 if(f>=18&&f<=35){
  const u=clamp((f-18)/16,0,1),peak=f===35?1.28:u;
  if(layer==='back'){
   // 18 Crisp Inward-converging vacuum suction streaks rushing INTO Ngannou's coiled rear fist!
   for(let k=0;k<18;k++){
    const ph=((f*.135+k*.211)%1);
    const ang=(k/18)*TAU+noise(seed,k)*.36;
    const rStart=66*(1-ph*.74)+noise(seed+7,k)*14;
    const len=(8+13*peak)*(1-ph*.32);
    const x0=fx+Math.cos(ang)*rStart,y0=fy+Math.sin(ang)*rStart*.82;
    const x1=fx+Math.cos(ang)*Math.max(5,rStart-len),y1=fy+Math.sin(ang)*Math.max(5,rStart-len)*.82;
    ctx.globalAlpha=clamp((.28+.68*peak)*Math.sin(ph*Math.PI),0,.96);
    line(ctx,x0,y0,x1,y1,k%4===0?NUK_PAL[3]:k%2?NUK_PAL[2]:'#e2e8f0',k%6===0&&f>=28?2:1);
   }
   // Ground-skimming vacuum dust flecks pulled along MAT_Y toward Ngannou's planted boots!
   const bootX=a?.feet?.[0]?.[0]??fx;
   for(let k=0;k<8;k++){
    const ph=((f*.11+k*.19)%1),side=k%2?1:-1;
    const distX=side*(58*(1-ph)+6);
    const gx=bootX+distX,gy=140.2-ph*3.5*(k%3);
    ctx.globalAlpha=.55*peak*Math.sin(ph*Math.PI);
    line(ctx,gx,gy,gx-side*(4+3*peak),gy,k%3===0?NUK_PAL[2]:DUST[2],1);
   }
   // Tight shrinking compression pulse ring during Dead-Stillness Dwell (F26..35)
   if(f>=26){
    const cu=clamp((f-26)/9,0,1);
    const rr=22-cu*14.5;
    ctx.globalAlpha=.35+.55*cu;
    brokenRing(ctx,fx,fy,rr,rr*.85,cu>.7?NUK_PAL[3]:NUK_PAL[2],f-26,seed+31,1);
   }
   // F35: 1F Opposite-Stretch Rear Heel Brace Stomp Dust!
   if(f===35&&a){
    ctx.globalAlpha=.82;
    matCloud(ctx,a.feet[1][0],140,1,1.6,seed+55,-1);
    floorWake(ctx,a.feet[1][0],0,2.8,NUK_PAL);
   }
  }else if(layer==='front'&&f>=32){
   // Crisp 1px knuckle ignition glint cross (F32..35, peaking blazing white-gold on F35!)
   const gf=clamp((f-31)/4,0,1);
   const r=4+gf*8.5;
   ctx.globalAlpha=.55+.45*gf;
   lance(ctx,fx-r,fy,0,r*2,gf>.75?1.9:1.2,NUK_PAL[3]);
   lance(ctx,fx,fy-r*.85,Math.PI/2,r*1.7,gf>.75?1.6:1.0,NUK_PAL[3]);
   pixel(ctx,fx-1,fy-1,NUK_PAL[3],f===35?3:2);
  }
 }

 // ── PHASE 2 (F36..F39): 1F SUPERSONIC STICKMAN COMET SMEAR + FOOT BRACE EXPLOSION ──
 if(layer==='back'&&f>=36&&f<=39&&scene.trail?.length>=2){
  featheredTrail(ctx,scene.trail,NUK_PAL,f<=37?1.0:.62,seed+f*7);
  const t0=scene.trail[0],t1=scene.trail.at(-1);
  const dx=t1[0]-t0[0],dy=t1[1]-t0[1],len=Math.hypot(dx,dy);
  if(len>6){
   const ang=Math.atan2(dy,dx);
   ctx.globalAlpha=f<=37?.96:.52;
   lance(ctx,t0[0],t0[1]-3,ang,len*1.06,2.2,NUK_PAL[3]);
   lance(ctx,t0[0],t0[1]+3,ang,len*.95,1.6,NUK_PAL[2]);
  }
 }
 if(layer==='back'&&f>=36&&f<=45&&a&&!(clean&&f===38)){
  const fdt=f-36;
  ctx.globalAlpha=clamp(1-fdt/10,0,1)*.92;
  floorWake(ctx,a.feet[0][0],fdt,clean?4.6:3.2,NUK_PAL);
  matCloud(ctx,a.feet[1][0],140,fdt,clean?2.4:1.7,seed+77,-1);
 }

 // ── PHASE 3 (F37..F66): SAITAMA ATMOSPHERE-SPLITTING V-CONE + TRIPLE PERSPECTIVE RINGS + YUTAPON CUBES ──
 if(f>=37&&f<=66){
  const dt=f-37; // 0..29
  const amp=clean?1.0:guard?.72:.64;
  // Origin right at fist-contact (or empty air cleanly ABOVE/PAST ducking defender on evade = Death Punch homage!)
  const coneX=clean?(fx+4):guard?(fx+7):(fx+3);
  const coneY=evade?(fy-5):fy;
  const bwInv=clean&&f===38;
  const cP1=bwInv?'#dc2626':NUK_PAL[1],cP2=bwInv?'#05050a':NUK_PAL[2],cP3=bwInv?'#05050a':NUK_PAL[3];

  if(layer==='back'){
   // 1. THE SAITAMA HORIZONTAL CANYON / SKY-SPLITTING V-CONE (dt = 1..25, ZERO opaque slop triangle!)
   if(dt>=1&&dt<=25){
    const cNorm=(dt-1)/24,cFade=(1-cNorm)**1.15;
    const spanX=Math.max(40,326-coneX);
    const halfH=(36+dt*1.55)*amp;
    // Multi-band progressive-alpha top & bottom shock shear boundaries (airy, explosive, crystal clear!)
    for(const sign of [-1,1]){
     for(const [off,al,col,w] of [[7,.12,cP1,1],[3.5,.26,cP1,1],[1.5,.50,cP2,1],[0,.90,dt<5?cP3:cP2,dt<4?2:1]]){
      ctx.globalAlpha=al*cFade;
      line(ctx,coneX,coneY+sign*(4+off*.35),326,coneY+sign*(halfH+off),col,w);
     }
     // 5 Rolling cloud/air-parting curl arcs peeling off the upper & lower V-cone shock edges (OPM Boros sky-split!)
     for(let c=0;c<5;c++){
      const prog=clamp((dt*.10+c*.19)%1,0,1);
      const cxP=coneX+18+prog*(spanX-20);
      const cyP=coneY+sign*(6+(halfH-6)*((cxP-coneX)/spanX));
      const rx=7+prog*11*amp,ry=3.5+prog*5.5*amp;
      ctx.globalAlpha=clamp(.78*cFade*(1-prog*.55),0,.88);
      arc(ctx,cxP,cyP-sign*2.5,rx,ry,sign<0?Math.PI*.85:0,sign<0?Math.PI*1.95:Math.PI*1.15,c%2?cP3:cP2,dt<5&&c<2?2:1);
     }
    }
    // 14 Supersonic horizontal Mach wind filaments racing rightward inside the vacuum cone!
    for(let k=0;k<14;k++){
     const r=m=>noise(seed+k*31,m);
     const frac=(r(0)+dt*(.11+r(1)*.09))%1;
     const sx=coneX+frac*spanX;
     const sFrac=(sx-coneX)/spanX;
     const sy=coneY+(r(2)*2-1)*(4+(halfH-5)*sFrac);
     const len=(18+r(3)*34)*amp*(1-cNorm*.45);
     ctx.globalAlpha=clamp((.35+.55*r(4))*cFade,0,.92);
     line(ctx,sx,sy,Math.min(326,sx+len),sy+(r(2)*2-1)*2.5,k%4===0?cP3:k%2?cP2:cP1,k%5===0&&dt<7?2:1);
    }
    // Newton's 3rd Law Back-Blast Rebound Plume behind Ngannou's rear foot!
    if(dt<11&&a){
     const bf=1-dt/11,rx0=a.hip[0]-10-dt*2.4;
     ctx.globalAlpha=.72*bf*amp;
     lance(ctx,rx0,139.2,Math.PI+.08,38*bf*amp,2.6*bf,cP2);
     lance(ctx,rx0,136.5,Math.PI+.16,28*bf*amp,1.6*bf,cP3);
    }
   }

   // 2. TRIPLE PERSPECTIVE-OVAL STICKMAN SHOCKWAVE RINGS (Hyun's Dojo / Terkoiz depth rings traveling rightward!)
   for(let r=0;r<3;r++){
    const rd=dt-r*2;
    if(rd<0||rd>19)continue;
    const rf=1-rd/19;
    const rxPos=coneX+6+rd*(9.2+r*2.4)*amp;
    if(rxPos>332)continue;
    const radX=(3.8+rd*(1.6+r*.35))*amp;
    const radY=(13+rd*(3.2+r*.75))*amp;
    ctx.globalAlpha=rf*(r===0?.94:r===1?.78:.62);
    brokenRing(ctx,rxPos,coneY,radX,radY,r===0?cP3:r===1?cP2:cP1,rd,seed+r*41,rd<4&&r===0?2:1);
    if(rd<7){
     ctx.globalAlpha=rf*.75;
     arc(ctx,rxPos,coneY,radX*.88,radY*.92,-Math.PI*.42,Math.PI*.42,cP3,1);
    }
   }

   // 3. GROUND CRATER FISSURES + HORIZONTAL WIND-SWEPT MAT CLOUD TRAIL!
   if(dt<=24&&a&&!bwInv){
    const gf=1-dt/24,ax=a.feet[0][0];
    ctx.globalAlpha=gf*.92*amp;
    for(const sign of [-1,1]){
     const crLen=(clean?64:42)*Math.min(1,(dt+1)/3);
     const pts=[[ax+sign*3,140],[ax+sign*(3+crLen*.34),139],[ax+sign*(3+crLen*.66),141],[ax+sign*(3+crLen),139.4]];
     for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],dt<5?NUK_PAL[3]:NUK_PAL[2],dt<4?2:1);
    }
    // Rolling horizontal floor dust sweeping rightward under the shockwave cone!
    if(dt<=18){
     const sweepX=clamp(coneX+12+dt*10.5*amp,40,312);
     ctx.globalAlpha=(1-dt/18)*.86*amp;
     matCloud(ctx,sweepX,140,Math.min(12,dt),2.4*amp,seed+97,1);
    }
   }
   // Guard twin heel-trench skid dust & Evade back-layer crisp wind flecks (NEVER crossing defender's neck/arm in front!)
   if(guard&&dt>=3&&dt<=22&&b){
    ctx.globalAlpha=(1-(dt-3)/19)*.82;
    matCloud(ctx,b.feet[0][0],140,(dt-3)%9,1.8,seed+141,-1);
    matCloud(ctx,b.feet[1][0],140,(dt-3)%8,1.5,seed+157,-1);
   }
   if(evade&&dt>=1&&dt<=14){
    pixelYutaponBlocks(ctx,coneX+8,coneY,dt-1,7,NUK_PAL,seed+239,{dir:-.06,spread:.75,spdMin:4.2,spdMax:9.2,grav:.14,maxT:13});
   }
  }else if(layer==='front'){
   // 1. PEAK 4-PHASE NAKAMURA IMPACT CORE (F37..F40, clears cleanly by F41!)
   if(dt<4&&(clean||guard)){
    const bf=1-dt/4;
    if(clean&&f===38){
     // ★ F38 NEGATIVE WHITE-PAPER FRAME: PURE JET-BLACK INK + RAZOR CRIMSON CALLIGRAPHIC IMPACT SPIKES!
     ctx.globalAlpha=.98;
     lance(ctx,fx-42,fy,0,88,3.2,'#05050a');
     lance(ctx,fx,fy-34,Math.PI/2,68,2.6,'#05050a');
     for(let k=0;k<10;k++){
      const ang=(k/10)*TAU+.18;
      lance(ctx,fx+Math.cos(ang)*5,fy+Math.sin(ang)*5,ang,22+(k%3)*12,k%3===0?2.0:1.2,k%3===0?'#dc2626':'#05050a');
     }
     pixel(ctx,fx-2,fy-2,'#dc2626',4);
    }else if(clean){
     ctx.globalAlpha=bf;
     contactMark(ctx,fx,fy,dt,6.2,'strike',[1,0],NUK_PAL,seed);
     const cr=dt===0?38:dt===2?30:18;
     lance(ctx,fx-cr*bf,fy,0,cr*2.3*bf,dt===0?3.4:2.2,NUK_PAL[3]);
     lance(ctx,fx,fy-cr*.85*bf,Math.PI/2,cr*1.7*bf,dt===0?2.6:1.8,NUK_PAL[3]);
     if(dt<3)pixel(ctx,fx-2,fy-2,NUK_PAL[3],dt===0?4:3);
    }else if(guard){
     // Heavy cyan-white iron cross-guard impact sparks!
     ctx.globalAlpha=bf*.95;
     arc(ctx,fx,fy,8+dt*2.4,9+dt*2.2,Math.PI*.62,Math.PI*1.38,dt<2?GUARD[3]:GUARD[2],dt<2?2:1);
     for(let j=0;j<7;j++){
      const ang=(j-3)*.38+(noise(seed,j)-.5)*.16,d0=5+dt*2.0,d1=d0+(dt<2?9:5);
      line(ctx,fx-Math.cos(ang)*d0,fy+Math.sin(ang)*d0,fx-Math.cos(ang)*d1,fy+Math.sin(ang)*d1,j%2?GUARD[3]:GUARD[2],1);
     }
     if(dt<2)pixel(ctx,fx-1,fy-1,GUARD[3],3);
    }
   }
   // 2. CHUNKY SHADED PIXEL YUTAPON DEBRIS BLOCKS + FINE SPARKS + TRAILING SWEAT JET (clean F39..F60)!
   if(clean&&dt>=2&&dt<=23){
    pixelYutaponBlocks(ctx,fx+8,fy,dt-2,10,NUK_PAL,seed+215,{dir:-.08,spread:1.05,spdMin:4.0,spdMax:10.6,grav:.22,maxT:20});
    yutaponCubes(ctx,fx+6,fy,dt-2,14,NUK_PAL,seed+211,{dir:-.05,spread:1.08,spdMin:4.5,spdMax:11.2,grav:.20,maxT:17});
    if(b&&dt>=3&&dt<=14){
     drawRollSweat(ctx,[b.head[0]+10,b.head[1]-6],beat,dt-2,false);
    }
   }
   // Crisp guard sparks (evade flecks moved to back layer so ZERO overlap over defender's neck!)
   if(guard&&dt>=1&&dt<=12){
    yutaponCubes(ctx,coneX+4,coneY,dt-1,9,GUARD,seed+239,{dir:0,spread:.95,spdMin:3.4,spdMax:8.0,grav:.16,maxT:11});
   }
  }
 }

 // ── PHASE 4 (F61..F147): GROUNDED PERSPECTIVE MAT CRATER + BILLOWING DUST RING + LINGERING CRACK SCAR! ──
 // Strictly in BACK layer underneath the KO'd fighter (ZERO orange spike over shorts; dark realistic canvas scar persists cleanly through aftermath!)
 if(clean&&f>=61&&b){
  const cdt=f-61,cx=b.hip[0]+6;
  if(layer==='back'){
   // 1. PERSISTENT PERSPECTIVE MAT CRATER & RADIAL DARK-INK FISSURES (clearly readable on gray octagon mat through F147!)
   const scarAlpha=cdt<=14?.92:clamp(.68*(1-(cdt-14)/90),.38,.68);
   ctx.globalAlpha=scarAlpha*.78;
   arc(ctx,cx,141.2,36*Math.min(1,(cdt+2)/3.5),6.6,0,TAU,'#0f172a',cdt<5?2:1);
   arc(ctx,cx,141.0,23*Math.min(1,(cdt+2)/3.0),4.0,0,TAU,'#1e293b',1);
   const crGrow=Math.min(1,(cdt+1.5)/3);
   for(let k=0;k<8;k++){
    const ang=(k/8)*TAU+.22,rLen=(40+(k%3)*12)*crGrow;
    const x1=cx+Math.cos(ang)*rLen*.46,y1=141+Math.sin(ang)*rLen*.11;
    const x2=cx+Math.cos(ang)*rLen,y2=141+Math.sin(ang)*rLen*.19;
    ctx.globalAlpha=scarAlpha;
    line(ctx,cx+Math.cos(ang)*6,141,x1,y1,cdt<2?NUK_PAL[2]:'#0f172a',cdt<4?2:1);
    line(ctx,x1,y1,x2,y2,'#1e293b',1);
   }
   // 2. EXPLOSIVE BILLOWING PIXEL DUST RING & TWIN PLUMES (F61..F78)
   if(cdt<=17){
    const cf=1-cdt/17;
    ctx.globalAlpha=cf*.96;
    floorWake(ctx,cx,cdt,5.4,DUST);
    matCloud(ctx,cx-18,140,cdt+1,3.5,seed+311,-1);
    matCloud(ctx,cx+20,140,cdt+1,3.3,seed+331,1);
    brokenRing(ctx,cx,139.8,24+cdt*5.2,4.4+Math.sin(cdt/17*Math.PI)*3.4,cdt<3?DUST[3]:DUST[2],cdt,seed+373,cdt<3?2:1);
    if(cdt>=2){
     ctx.globalAlpha=cf*.82;
     matCloud(ctx,cx-30-cdt*1.4,140,cdt-1,2.3,seed+397,-1);
     matCloud(ctx,cx+28+cdt*1.2,140,cdt-1,2.2,seed+409,1);
    }
   }
   // 3. CHUNKY BOUNCING MAT DEBRIS BLOCKS IN BACK LAYER (erupting cleanly left/right around crater!)
   if(cdt<=18){
    pixelYutaponBlocks(ctx,cx,139,cdt,10,NUK_PAL,seed+401,{dir:-Math.PI/2,spread:2.35,spdMin:2.6,spdMax:6.4,grav:.24,maxT:17});
   }
  }
 }

 // ── PHASE 5 (F58..F108): DELICATE SMOKING NUCLEAR FIST WISPS (PURE ANIME COOL-DOWN!) ──
 if(layer==='front'&&f>=58&&f<=108&&a){
  const [sx,sy]=a.fists[0];
  const env=f<68?(f-58)/10:f>92?(108-f)/16:1;
  for(let k=0;k<6;k++){
   const ph=((f*.055+k*.21)%1);
   const wx=sx+(noise(seed+k*13,Math.floor(f/8))-.5)*6+Math.sin(ph*TAU+k)*2.2;
   const wy=sy-2-ph*16;
   ctx.globalAlpha=clamp(.52*env*Math.sin(ph*Math.PI),0,.65);
   pixel(ctx,wx,wy,k%2?'#e2e8f0':'#fffbeb',ph<.4?2:1);
  }
 }

 ctx.restore();
}

// Dedicated Saitama × Stickman Sakuga Camera for `sig-ngannou-nuclear-punch` ONLY!
function nuclearPunchCamera(f){
 // F18..34: ominous creeping tension zoom-in (+0.13) + subtle low-center crouch sink!
 if(f>=18&&f<=34){
  const u=clamp((f-18)/16,0,1),e=u*u*(3-2*u);
  return {zoom:.13*e,dx:Math.round(-1.5*e),dy:Math.round(1.8*e)};
 }
 // F35: 1F Opposite-Stretch breath-pull back right before detonation!
 if(f===35)return {zoom:.16,dx:-3,dy:2};
 // F36: Explosive snap launch!
 if(f===36)return {zoom:.08,dx:3,dy:0};
 // F37..56: Monstrous 0.40 plateau punch-zoom during 4-Phase Nakamura Impact & Hitstop -> critically-damped directional recoil!
 if(f>=37&&f<=58){
  const dt=f-37;
  const r=dt<=5?1:1-clamp((dt-5)/16,0,1),sh=r**1.65;
  const z=dt<=5?.39:.39*r;
  const dx=dt<=5?Math.round((dt%2?7.5:-6.2)):Math.round(7.8*Math.cos(dt*1.05)*sh);
  const dy=dt<=5?Math.round((dt%2?-3.4:2.8)):Math.round(3.6*Math.sin(dt*1.12)*sh);
  return {zoom:z,dx,dy};
 }
 // F61..73: Crisp secondary mat-crash thud when opponent slams onto the octagon canvas!
 if(f>=61&&f<=73){
  const cdt=f-61,r=(1-cdt/12)**1.75;
  return {zoom:.18*r,dx:Math.round(2.4*Math.sin(cdt*1.3)*r),dy:Math.round(6.4*Math.cos(cdt*1.05)*r)};
 }
 return {zoom:0,dx:0,dy:0};
}

// Dedicated 8.60s (516F) Stickman Rapid-Exchange Overdrive FX & Camera for `duel-asp-gane-stickman-overdrive` ONLY!
// Dual Color-Coded Sakuga Identity: Aspinall = Electric Cyan (#38bdf8) vs Ciryl Gane = Crimson-Gold (#f43f5e / #facc15) + Platinum Parry X-Sparks!
const ASP_PAL=['#082f49','#0284c7','#38bdf8','#f0f9ff'];
const GANE_PAL=['#4c0519','#e11d48','#facc15','#fffbeb'];
const PARRY_PAL=['#1e293b','#94a3b8','#fde047','#ffffff'];
const OVERDRIVE_EXCHANGES=[
 // [frame, actor(0|1), isParry, ang, power]
 [24,  0, true,   0.00, 2],
 [38,  0, false,  0.00, 1], // Matrix slip miss!
 [50,  1, false,  3.02, 3],
 [66,  1, false,  3.14, 3],
 [84,  0, true,   0.18, 2],
 [96,  1, true,   3.14, 2],
 [108, 0, true,   0.12, 3],
 [120, 1, true,   2.98, 3],
 [132, 0, true,  -0.68, 3],
 [148, 1, true,   3.08, 3],
 [164, 0, false, -0.10, 3],
 [270, 1, true,   2.95, 3],
 [286, 0, false,  0.14, 3],
 [306, 1, true,  -2.55, 4],
 [324, 0, false, -0.82, 4],
 [342, 1, true,   2.85, 3],
 [366, 0, false, -0.08, 3],
 [380, 0, false,  0.22, 3],
 [394, 0, false, -0.78, 4],
];

function stickmanExchangeFX(ctx,layer,skill,beat,f,scene){
 const a=scene.poses?.[0],b=scene.poses?.[1];
 const [px,py]=scene.point??[160,92];
 const seed=516321;
 const clean=!scene.response||scene.response==='yield';
 const guard=scene.response==='guard';
 const evade=scene.response==='evade';
 const bwInv=(f===199)||(clean&&f===412);
 ctx.save();

 // ── 1. FLASH-STEP HORIZONTAL SPEED STREAKS DURING HIGH-SPEED DASHES (back layer) ──
 if(layer==='back'&&!bwInv){
  const aDash=(f>=14&&f<=24)||(f>=76&&f<=83)||(f>=249&&f<=264)||(f>=356&&f<=365);
  const bDash=(f>=249&&f<=264)||(f>=298&&f<=306);
  if(aDash&&a){
   ctx.globalAlpha=.72;
   for(let i=0;i<5;i++){
    const sy=a.hip[1]-22+i*10;
    line(ctx,a.hip[0]-38-(i%2)*14,sy,a.hip[0]-8,sy,i%2?ASP_PAL[3]:ASP_PAL[2],1);
   }
  }
  if(bDash&&b){
   ctx.globalAlpha=.72;
   for(let i=0;i<5;i++){
    const sy=b.hip[1]-22+i*10;
    line(ctx,b.hip[0]+8,sy,b.hip[0]+38+(i%2)*14,sy,i%2?GANE_PAL[3]:GANE_PAL[2],1);
   }
  }
 }

 // ── 2. RAPID 19-HIT COLOR-CODED EXCHANGE TRAILS, PARRY X-SPARKS & SHOCK RINGS (Acts 1, 2, 4, 5) ──
 if(!bwInv&&f<400){
  if(layer==='back'&&scene.trail?.length>=2&&f<190||layer==='back'&&scene.trail?.length>=2&&f>228){
   const curEx=OVERDRIVE_EXCHANGES.find(([hf])=>f>=hf-3&&f<=hf+2);
   if(curEx){
    const pal=curEx[1]===0?ASP_PAL:GANE_PAL;
    featheredTrail(ctx,scene.trail,pal,f<=curEx[0]?.94:.46,seed+curEx[0]);
   }
  }
  for(const [hf,actor,isParry,ang,pwr] of OVERDRIVE_EXCHANGES){
   const dt=f-hf;
   if(dt<0||dt>11)continue;
   const pal=actor===0?ASP_PAL:GANE_PAL;
   const fa=1-dt/11;
   if(pwr===1){
    // Matrix slip clean air-whiff wind streaks (F38!)
    if(layer==='back'&&dt<6){
     ctx.globalAlpha=.72*(1-dt/6);
     for(const dy of [-5,0,5])line(ctx,px-18-dt*2,py+dy,px+16+dt*4,py+dy,ASP_PAL[2],1);
     brokenRing(ctx,px+4+dt*3,py,4+dt*1.8,9+dt*1.6,ASP_PAL[3],dt,seed+hf,1);
    }
    continue;
   }
   if(layer==='back'){
    ctx.globalAlpha=fa*.92;
    const shift=dt*(pwr>=4?3.8:2.6);
    brokenRing(ctx,px+Math.cos(ang)*shift,py+Math.sin(ang)*shift,5+dt*(pwr>=4?2.6:1.8),9+dt*(pwr>=4?2.4:1.6),dt<3?pal[3]:pal[2],dt,seed+hf*13,dt<2&&pwr>=4?2:1);
    if(dt<3)slashFlash(ctx,px-Math.cos(ang)*16,py-Math.sin(ang)*16,ang,pwr>=4?78:pwr===3?56:38,pal,dt,3);
    if(hf===66||hf===270||hf===324||hf===342){
     const gx=actor===0?(a?.feet?.[0]?.[0]??px):(b?.feet?.[0]?.[0]??px);
     if(dt<8)matCloud(ctx,gx,140,dt,pwr>=4?2.0:1.4,seed+hf,actor===0?-1:1);
    }
   }else if(layer==='front'){
    if(isParry&&dt<6){
     // ★ RAZOR PLATINUM-GOLD STICKMAN PARRY X-CLASH SPARKS!
     const pf=1-dt/6;
     ctx.globalAlpha=pf*.98;
     const sp=10+dt*2.4;
     line(ctx,px-sp,py-sp*.75,px+sp,py+sp*.75,dt<2?PARRY_PAL[3]:PARRY_PAL[2],dt<2?2:1);
     line(ctx,px-sp,py+sp*.75,px+sp,py-sp*.75,dt<2?PARRY_PAL[3]:pal[2],dt<2?2:1);
     for(let j=0;j<6;j++){
      const sa=(j/6)*TAU+.35+dt*.06,r0=4+dt*2.2,r1=r0+(dt<2?8:4);
      line(ctx,px+Math.cos(sa)*r0,py+Math.sin(sa)*r0,px+Math.cos(sa)*r1,py+Math.sin(sa)*r1,j%2?PARRY_PAL[3]:pal[2],1);
     }
     if(dt<2)pixel(ctx,px-1,py-1,'#ffffff',3);
    }else if(!isParry){
     if(dt<4){
      const bf=1-dt/4;ctx.globalAlpha=bf;
      contactMark(ctx,px,py,dt,pwr>=4?5.4:4.2,'strike',[Math.cos(ang),Math.sin(ang)],pal,seed+hf);
      if(dt<2){
       const cr=pwr>=4?18:12;
       lance(ctx,px-cr*bf,py,0,cr*2*bf,2.4,pal[3]);
       lance(ctx,px,py-cr*.8*bf,Math.PI/2,cr*1.6*bf,2.0,pal[3]);
       pixel(ctx,px-1,py-1,'#ffffff',3);
      }
     }
     if(pwr>=3&&dt>=1&&dt<=10){
      pixelYutaponBlocks(ctx,px,py,dt-1,pwr>=4?7:4,pal,seed+hf*17,{dir:ang,spread:1.3,spdMin:3.0,spdMax:7.8,grav:.20,maxT:10});
     }
    }
   }
  }
 }

 // ── 3. ACT 3 (F184..F228): DUAL VACUUM COIL -> MUTUAL CROSS-COUNTER CLASH -> DUAL OPPOSING SHOCK CONES!! ──
 if(f>=184&&f<=197&&a&&b){
  const u=clamp((f-184)/12,0,1);
  if(layer==='back'){
   for(const [pt,pal,so] of [[a.fists[0],ASP_PAL,11],[b.fists[0],GANE_PAL,59]]){
    for(let k=0;k<10;k++){
     const ph=((f*.15+k*.23)%1),ang=(k/10)*TAU+noise(seed+so,k)*.4;
     const r0=44*(1-ph*.72)+8,len=6+9*u;
     ctx.globalAlpha=clamp((.28+.62*u)*Math.sin(ph*Math.PI),0,.94);
     line(ctx,pt[0]+Math.cos(ang)*r0,pt[1]+Math.sin(ang)*r0*.8,pt[0]+Math.cos(ang)*Math.max(4,r0-len),pt[1]+Math.sin(ang)*Math.max(4,r0-len)*.8,k%2?pal[3]:pal[2],1);
    }
   }
  }else if(layer==='front'&&f>=194){
   const gf=clamp((f-193)/4,0,1);
   for(const [pt,pal] of [[a.fists[0],ASP_PAL],[b.fists[0],GANE_PAL]]){
    const r=4+gf*7;
    ctx.globalAlpha=.65+.35*gf;
    lance(ctx,pt[0]-r,pt[1],0,r*2,1.6,pal[3]);
    lance(ctx,pt[0],pt[1]-r*.8,Math.PI/2,r*1.6,1.4,pal[3]);
   }
  }
 }
 if(f>=198&&f<=226){
  const dt=f-198;
  const cx=160,cy=py;
  if(layer==='back'){
   // DUAL OPPOSING SHOCKWAVE V-CONES: Cyan blasting LEFT + Crimson-Gold blasting RIGHT!
   if(dt>=1&&dt<=20){
    const cFade=(1-(dt-1)/19)**1.15,halfH=32+dt*1.4;
    for(const [dirS,pal] of [[-1,ASP_PAL],[1,GANE_PAL]]){
     const c1=f===199?(dirS<0?'#0284c7':'#dc2626'):pal[1];
     const c2=f===199?'#05050a':pal[2];
     const c3=f===199?'#05050a':pal[3];
     const edgeX=dirS<0?-6:326;
     for(const sy of [-1,1]){
      for(const [off,al,col,w] of [[5,.20,c1,1],[2,.48,c2,1],[0,.92,dt<4?c3:c2,dt<3?2:1]]){
       ctx.globalAlpha=al*cFade;
       line(ctx,cx+dirS*4,cy+sy*(4+off*.35),edgeX,cy+sy*(halfH+off),col,w);
      }
     }
     for(let k=0;k<8;k++){
      const r=m=>noise(seed+dirS*19+k*23,m);
      const frac=(r(0)+dt*.12)%1;
      const sx=cx+dirS*(6+frac*155),sy2=cy+(r(1)*2-1)*(4+(halfH-5)*frac);
      const len=(16+r(2)*26)*(1-dt/26);
      ctx.globalAlpha=clamp(.78*cFade,0,.90);
      line(ctx,sx,sy2,sx+dirS*len,sy2,k%3===0?c3:k%2?c2:c1,1);
     }
     // Dual perspective-oval shock rings traveling left & right!
     for(let ri=0;ri<2;ri++){
      const rd=dt-ri*2;
      if(rd<0||rd>15)continue;
      const rxP=cx+dirS*(10+rd*(8.5+ri*2.0));
      ctx.globalAlpha=(1-rd/15)*(ri===0?.92:.70);
      brokenRing(ctx,rxP,cy,3.5+rd*1.5,12+rd*2.8,ri===0?c3:c2,rd,seed+ri*41+dirS*7,rd<3?2:1);
     }
    }
   }
   // Twin heel-trench skid dust plumes as BOTH fighters skid to opposite sides of the octagon!
   if(dt>=3&&dt<=25&&a&&b&&f!==199){
    const sf=1-(dt-3)/22;
    ctx.globalAlpha=sf*.88;
    matCloud(ctx,a.feet[0][0],140,(dt-3)%9,2.2,seed+601,1);
    matCloud(ctx,b.feet[0][0],140,(dt-3)%9,2.2,seed+617,-1);
    if(dt<10)floorWake(ctx,cx,dt,5.2,PARRY_PAL);
   }
  }else if(layer==='front'){
   if(dt<4){
    const bf=1-dt/4;
    if(f===199){
     // ★ F199 MUTUAL CLASH 1F B&W INVERT CENTER STAR!
     ctx.globalAlpha=.98;
     lance(ctx,cx-48,cy,0,96,3.2,'#05050a');
     lance(ctx,cx,cy-42,Math.PI/2,84,2.8,'#05050a');
     for(let k=0;k<10;k++){
      const ang=(k/10)*TAU+.2;
      lance(ctx,cx+Math.cos(ang)*5,cy+Math.sin(ang)*5,ang,24+(k%3)*12,k%2?2.0:1.2,k%3===0?'#0284c7':k%3===1?'#dc2626':'#05050a');
     }
     pixel(ctx,cx-2,cy-2,'#ffffff',4);
    }else{
     ctx.globalAlpha=bf;
     lance(ctx,cx-44*bf,cy,0,88*bf,3.2*bf,'#ffffff');
     lance(ctx,cx,cy-36*bf,Math.PI/2,72*bf,2.6*bf,'#fde047');
     pixel(ctx,cx-2,cy-2,'#ffffff',4);
    }
   }
   if(dt>=2&&dt<=19){
    pixelYutaponBlocks(ctx,cx-6,cy,dt-2,8,ASP_PAL,seed+651,{dir:Math.PI+.08,spread:1.1,spdMin:3.8,spdMax:9.6,grav:.22,maxT:17});
    pixelYutaponBlocks(ctx,cx+6,cy,dt-2,8,GANE_PAL,seed+677,{dir:-.08,spread:1.1,spdMin:3.8,spdMax:9.6,grav:.22,maxT:17});
   }
  }
 }

 // ── 4. ACT 5/6 (F400..F515): CYAN-LIGHTNING VACUUM -> 4-PHASE SPACE-SHATTERING FINISHER -> MAT CRATER KO! ──
 const fist=scene.nuclearFist??a?.fists?.[0]??[px,py];
 const [fx,fy]=fist;
 if(f>=400&&f<=410){
  const u=clamp((f-400)/9,0,1),peak=f===409?1.28:u;
  if(layer==='back'){
   for(let k=0;k<18;k++){
    const ph=((f*.15+k*.211)%1),ang=(k/18)*TAU+noise(seed+701,k)*.36;
    const rStart=64*(1-ph*.74)+10,len=(8+13*peak)*(1-ph*.32);
    ctx.globalAlpha=clamp((.30+.66*peak)*Math.sin(ph*Math.PI),0,.96);
    line(ctx,fx+Math.cos(ang)*rStart,fy+Math.sin(ang)*rStart*.82,fx+Math.cos(ang)*Math.max(5,rStart-len),fy+Math.sin(ang)*Math.max(5,rStart-len)*.82,k%4===0?ASP_PAL[3]:k%2?ASP_PAL[2]:'#facc15',k%6===0&&f>=405?2:1);
   }
   if(f>=404){
    const cu=clamp((f-404)/6,0,1);
    ctx.globalAlpha=.38+.58*cu;
    brokenRing(ctx,fx,fy,20-cu*13,17-cu*11,cu>.7?ASP_PAL[3]:ASP_PAL[2],f-404,seed+733,1);
   }
  }else if(layer==='front'&&f>=407){
   const gf=clamp((f-406)/4,0,1),r=4+gf*8.5;
   ctx.globalAlpha=.60+.40*gf;
   lance(ctx,fx-r,fy,0,r*2,gf>.75?2.0:1.2,ASP_PAL[3]);
   lance(ctx,fx,fy-r*.85,Math.PI/2,r*1.7,gf>.75?1.6:1.0,ASP_PAL[3]);
   pixel(ctx,fx-1,fy-1,'#ffffff',f===409?3:2);
  }
 }
 if(layer==='back'&&f>=410&&f<=413&&scene.trail?.length>=2&&!(clean&&f===412)){
  featheredTrail(ctx,scene.trail,ASP_PAL,f<=411?1.0:.62,seed+f*7);
 }
 if(f>=411&&f<=440){
  const dt=f-411,amp=clean?1.0:guard?.74:.66;
  const coneX=clean?(fx+4):guard?(fx+7):(fx+3);
  const coneY=evade?(fy-5):fy;
  const invFin=clean&&f===412;
  const c1=invFin?'#0284c7':ASP_PAL[1],c2=invFin?'#05050a':ASP_PAL[2],c3=invFin?'#05050a':ASP_PAL[3];
  if(layer==='back'){
   if(dt>=1&&dt<=25){
    const cNorm=(dt-1)/24,cFade=(1-cNorm)**1.15,spanX=Math.max(40,326-coneX),halfH=(36+dt*1.55)*amp;
    for(const sign of [-1,1]){
     for(const [off,al,col,w] of [[7,.14,c1,1],[3.5,.28,c1,1],[1.5,.52,c2,1],[0,.92,dt<5?c3:c2,dt<4?2:1]]){
      ctx.globalAlpha=al*cFade;
      line(ctx,coneX,coneY+sign*(4+off*.35),326,coneY+sign*(halfH+off),col,w);
     }
     for(let c=0;c<5;c++){
      const prog=clamp((dt*.10+c*.19)%1,0,1),cxP=coneX+18+prog*(spanX-20);
      const cyP=coneY+sign*(6+(halfH-6)*((cxP-coneX)/spanX));
      ctx.globalAlpha=clamp(.78*cFade*(1-prog*.55),0,.88);
      arc(ctx,cxP,cyP-sign*2.5,7+prog*11*amp,3.5+prog*5.5*amp,sign<0?Math.PI*.85:0,sign<0?Math.PI*1.95:Math.PI*1.15,c%2?c3:c2,dt<5&&c<2?2:1);
     }
    }
    for(let k=0;k<14;k++){
     const r=m=>noise(seed+811+k*31,m),frac=(r(0)+dt*(.11+r(1)*.09))%1;
     const sx=coneX+frac*spanX,sFrac=(sx-coneX)/spanX,sy=coneY+(r(2)*2-1)*(4+(halfH-5)*sFrac);
     const len=(18+r(3)*34)*amp*(1-cNorm*.45);
     ctx.globalAlpha=clamp((.35+.55*r(4))*cFade,0,.92);
     line(ctx,sx,sy,Math.min(326,sx+len),sy+(r(2)*2-1)*2.5,k%4===0?c3:k%2?c2:c1,k%5===0&&dt<7?2:1);
    }
   }
   for(let r=0;r<3;r++){
    const rd=dt-r*2;
    if(rd<0||rd>19)continue;
    const rxPos=coneX+6+rd*(9.2+r*2.4)*amp;
    if(rxPos>332)continue;
    ctx.globalAlpha=(1-rd/19)*(r===0?.94:r===1?.78:.62);
    brokenRing(ctx,rxPos,coneY,(3.8+rd*(1.6+r*.35))*amp,(13+rd*(3.2+r*.75))*amp,r===0?c3:r===1?c2:c1,rd,seed+841+r*41,rd<4&&r===0?2:1);
   }
   if(guard&&dt>=3&&dt<=22&&b){
    ctx.globalAlpha=(1-(dt-3)/19)*.82;
    matCloud(ctx,b.feet[0][0],140,(dt-3)%9,1.8,seed+877,-1);
    matCloud(ctx,b.feet[1][0],140,(dt-3)%8,1.5,seed+887,-1);
   }
   if(evade&&dt>=1&&dt<=14){
    pixelYutaponBlocks(ctx,coneX+8,coneY,dt-1,7,ASP_PAL,seed+907,{dir:-.06,spread:.75,spdMin:4.2,spdMax:9.2,grav:.14,maxT:13});
   }
  }else if(layer==='front'){
   if(dt<4&&(clean||guard)){
    const bf=1-dt/4;
    if(invFin){
     ctx.globalAlpha=.98;
     lance(ctx,fx-42,fy,0,88,3.2,'#05050a');
     lance(ctx,fx,fy-34,Math.PI/2,68,2.6,'#05050a');
     for(let k=0;k<10;k++){
      const ang=(k/10)*TAU+.18;
      lance(ctx,fx+Math.cos(ang)*5,fy+Math.sin(ang)*5,ang,22+(k%3)*12,k%3===0?2.0:1.2,k%3===0?'#0284c7':'#05050a');
     }
     pixel(ctx,fx-2,fy-2,'#0284c7',4);
    }else if(clean){
     ctx.globalAlpha=bf;
     contactMark(ctx,fx,fy,dt,6.2,'strike',[1,0],ASP_PAL,seed+929);
     const cr=dt===0?38:dt===2?30:18;
     lance(ctx,fx-cr*bf,fy,0,cr*2.3*bf,dt===0?3.4:2.2,ASP_PAL[3]);
     lance(ctx,fx,fy-cr*.85*bf,Math.PI/2,cr*1.7*bf,dt===0?2.6:1.8,ASP_PAL[3]);
     if(dt<3)pixel(ctx,fx-2,fy-2,'#ffffff',dt===0?4:3);
    }else if(guard){
     ctx.globalAlpha=bf*.95;
     arc(ctx,fx,fy,8+dt*2.4,9+dt*2.2,Math.PI*.62,Math.PI*1.38,dt<2?GUARD[3]:GUARD[2],dt<2?2:1);
     for(let j=0;j<7;j++){
      const ang=(j-3)*.38,d0=5+dt*2.0,d1=d0+(dt<2?9:5);
      line(ctx,fx-Math.cos(ang)*d0,fy+Math.sin(ang)*d0,fx-Math.cos(ang)*d1,fy+Math.sin(ang)*d1,j%2?GUARD[3]:GUARD[2],1);
     }
    }
   }
   if(clean&&dt>=2&&dt<=23){
    pixelYutaponBlocks(ctx,fx+8,fy,dt-2,10,ASP_PAL,seed+941,{dir:-.08,spread:1.05,spdMin:4.0,spdMax:10.6,grav:.22,maxT:20});
    yutaponCubes(ctx,fx+6,fy,dt-2,14,ASP_PAL,seed+953,{dir:-.05,spread:1.08,spdMin:4.5,spdMax:11.2,grav:.20,maxT:17});
    if(b&&dt>=3&&dt<=14)drawRollSweat(ctx,[b.head[0]+10,b.head[1]-6],beat,dt-2,false);
   }
  }
 }
 // ACT 6 (F437..F515): GROUNDED DARK PERSPECTIVE MAT CRATER + BILLOWING DUST RING + CYAN AFTERMATH WISPS!
 if(clean&&f>=437&&b&&layer==='back'){
  const cdt=f-437,cx=b.hip[0]+6;
  const scarAlpha=cdt<=14?.92:clamp(.68*(1-(cdt-14)/90),.38,.68);
  ctx.globalAlpha=scarAlpha*.78;
  arc(ctx,cx,141.2,36*Math.min(1,(cdt+2)/3.5),6.6,0,TAU,'#0f172a',cdt<5?2:1);
  arc(ctx,cx,141.0,23*Math.min(1,(cdt+2)/3.0),4.0,0,TAU,'#1e293b',1);
  const crGrow=Math.min(1,(cdt+1.5)/3);
  for(let k=0;k<8;k++){
   const ang=(k/8)*TAU+.22,rLen=(40+(k%3)*12)*crGrow;
   const x1=cx+Math.cos(ang)*rLen*.46,y1=141+Math.sin(ang)*rLen*.11;
   const x2=cx+Math.cos(ang)*rLen,y2=141+Math.sin(ang)*rLen*.19;
   ctx.globalAlpha=scarAlpha;
   line(ctx,cx+Math.cos(ang)*6,141,x1,y1,cdt<2?ASP_PAL[2]:'#0f172a',cdt<4?2:1);
   line(ctx,x1,y1,x2,y2,'#1e293b',1);
  }
  if(cdt<=17){
   const cf=1-cdt/17;ctx.globalAlpha=cf*.96;
   floorWake(ctx,cx,cdt,5.4,DUST);
   matCloud(ctx,cx-18,140,cdt+1,3.5,seed+971,-1);
   matCloud(ctx,cx+20,140,cdt+1,3.3,seed+983,1);
   brokenRing(ctx,cx,139.8,24+cdt*5.2,4.4+Math.sin(cdt/17*Math.PI)*3.4,cdt<3?DUST[3]:DUST[2],cdt,seed+991,cdt<3?2:1);
  }
  if(cdt<=18){
   pixelYutaponBlocks(ctx,cx,139,cdt,10,ASP_PAL,seed+997,{dir:-Math.PI/2,spread:2.35,spdMin:2.6,spdMax:6.4,grav:.24,maxT:17});
  }
 }
 if(layer==='front'&&f>=434&&f<=484&&a){
  const [sx,sy]=a.fists[0],env=f<444?(f-434)/10:f>468?(484-f)/16:1;
  for(let k=0;k<6;k++){
   const ph=((f*.06+k*.21)%1);
   const wx=sx+(noise(seed+1013+k*13,Math.floor(f/8))-.5)*6+Math.sin(ph*TAU+k)*2.0;
   const wy=sy-2-ph*15;
   ctx.globalAlpha=clamp(.52*env*Math.sin(ph*Math.PI),0,.65);
   pixel(ctx,wx,wy,k%2?'#bae6fd':'#f0f9ff',ph<.4?2:1);
  }
 }
 ctx.restore();
}

// Dedicated 6-Act Breathing Camera for `duel-asp-gane-stickman-overdrive`!
function stickmanExchangeCamera(f){
 // Act 3 Mutual Clash (F184..216): tension tighten -> 0.34 dual-impact punch zoom -> wide skid reset!
 if(f>=184&&f<=197){const e=easeStep((f-184)/13);return {zoom:.11*e,dx:0,dy:Math.round(1.4*e)};}
 if(f>=198&&f<=216){
  const dt=f-198,r=dt<=4?1:1-clamp((dt-4)/14,0,1),sh=r**1.7;
  return {zoom:.34*r,dx:Math.round((dt%2?6.4:-5.6)*sh),dy:Math.round((dt%2?-2.8:2.4)*sh)};
 }
 // Act 5/6 Overdrive Finisher (F400..450): vacuum tighten -> 0.40 punch-zoom -> F437 mat crater thud!
 if(f>=400&&f<=409){const e=easeStep((f-400)/9);return {zoom:.13*e,dx:Math.round(-2*e),dy:Math.round(1.6*e)};}
 if(f===410)return {zoom:.08,dx:3,dy:0};
 if(f>=411&&f<=432){
  const dt=f-411,r=dt<=5?1:1-clamp((dt-5)/16,0,1),sh=r**1.65;
  return {zoom:.39*r,dx:Math.round((dt<=5?(dt%2?7.2:-6.0):7.4*Math.cos(dt*1.05)*sh)),dy:Math.round((dt<=5?(dt%2?-3.2:2.6):3.4*Math.sin(dt*1.1)*sh))};
 }
 if(f>=437&&f<=449){
  const cdt=f-437,r=(1-cdt/12)**1.75;
  return {zoom:.18*r,dx:Math.round(2.4*Math.sin(cdt*1.3)*r),dy:Math.round(6.4*Math.cos(cdt*1.05)*r)};
 }
 // Tight staccato micro-punches on key exchange impacts (Acts 1, 2, 4, 5)
 for(const [hf,,isParry,,pwr] of OVERDRIVE_EXCHANGES){
  const dt=f-hf;
  if(dt>=0&&dt<=7&&pwr>=2){
   const r=(1-dt/7)**1.8;
   const z=(pwr>=4?.20:pwr===3?.12:.06)*r;
   const ax=(pwr>=4?4.4:pwr===3?2.8:1.6)*r*(isParry?0.7:1.0);
   return {zoom:z,dx:Math.round(ax*Math.cos(dt*1.4)),dy:Math.round((pwr>=4?-2.4:0)*r)};
  }
 }
 return {zoom:0,dx:0,dy:0};
}
function easeStep(t){t=clamp(t,0,1);return t*t*(3-2*t);}

// Dedicated 6.80s (408F) EasyToon Flipbook Pure-Impact Slugfest FX & Camera for `duel-top-mcg-easytoon-slugfest`!
// 100% bespoke comic brush curves, woodcut impact snaps & dust billows (ZERO dagger spikes, ZERO V-cones, ZERO crimson_void cutaway!).
const TOP_EASY_PAL=['#450a0a','#e11d48','#fb7185','#fffbeb'];
const MCG_EASY_PAL=['#022c22','#059669','#34d399','#ecfdf5'];
const EASYTOON_BEATS_FX=[
 [26,  0, 'calf',     0.28, 3],
 [44,  1, 'upper',   -1.10, 3],
 [64,  0, 'liver',    0.16, 4],
 [84,  1, 'round',    3.02, 3],
 [104, 1, 'spin',     3.10, 4],
 [124, 0, 'hook',     0.18, 3],
 [144, 1, 'elbow',    2.82, 3],
 [184, 1, 'celtic',   3.04, 5],
 [206, 0, 'hook',    -0.16, 3],
 [226, 1, 'calf',     2.92, 3],
 [248, 0, 'blitz',   -1.08, 3],
 [264, 0, 'blitz',    0.22, 3],
 [284, 0, 'blitz',    0.04, 4],
 [312, 0, 'crescent',-0.38, 5],
];

function drawInkBrushBurst(ctx,x,y,rays,baseAng,pal,decay,seed){
 for(let k=0;k<rays;k++){
  const r=noise(seed+k*17,Math.floor(decay*10));
  const ang=baseAng+(k-(rays-1)*.5)*.48+(r-.5)*.24;
  const r0=4+r*3,r1=(12+r*18)*decay;
  ctx.globalAlpha=.82*decay;
  line(ctx,x+Math.cos(ang)*r0,y+Math.sin(ang)*r0,x+Math.cos(ang)*r1,y+Math.sin(ang)*r1,k%2===0?pal[3]:pal[2],1);
 }
}

function easytoonSlugfestFX(ctx,layer,skill,beat,f,scene){
 const a=scene.poses?.[0],b=scene.poses?.[1];
 const [px,py]=scene.point??[160,92];
 const seed=408119;
 const clean=!scene.response||scene.response==='yield';
 const guard=scene.response==='guard';
 const evade=scene.response==='evade';
 const bwFrame=(f===185&&!evade)||(f===313&&!evade);
 ctx.save();

 // ── 1. EASYTOON DRY-BRUSH PAPER SPEED LINES ON EXPLOSIVE MOVES ───────────────
 if(layer==='back'&&!bwFrame){
  const fastMove=(f>=38&&f<=45)||(f>=97&&f<=106)||(f>=178&&f<=184)||(f>=305&&f<=312);
  if(fastMove){
   const dir=(f>=38&&f<=45)||(f>=97&&f<=106)||(f>=178&&f<=184)?-1:1;
   const pal=dir===1?TOP_EASY_PAL:MCG_EASY_PAL;
   const subj=dir===1?a:b;
   if(subj){
    ctx.globalAlpha=.62;
    for(let i=0;i<4;i++){
     const ry=subj.hip[1]-24+i*12+(noise(seed+i*7,f)-.5)*3;
     const rx=subj.hip[0]-dir*(11+i*3);
     line(ctx,rx,ry,rx-dir*(16+i*5),ry,i%2===0?pal[3]:pal[2],1);
    }
   }
  }
 }

 // ── 2. UFC 308 CENTER FLOOR POINT-DOWN CANVAS SCUFF PING (AT FLOOR Y=138) ────
 if(layer==='back'&&f>=165&&f<=172&&a){
  const dt=f-165;
  const tx=a.hands[1][0]+6,ty=138;
  brokenRing(ctx,tx,ty,5+dt*1.8,2.2+dt*.5,'#fde047',dt,seed+7,1);
 }

 // ── 3. MID-FIGHT SIGNATURE FLIPBOOK ARCS (NO STATIC DAGGER STICKERS!) ─────────
 if(layer==='front'&&!bwFrame){
  for(const [hf,act,style,ang,pwr] of EASYTOON_BEATS_FX){
   if(evade)continue;
   const dt=f-hf;
   const pal=act===0?TOP_EASY_PAL:MCG_EASY_PAL;
   if(style==='spin'&&f>=98&&f<=106&&b){
    const cx=b.hip[0],cy=b.hip[1]-10,pts=[];
    for(let s=0;s<=5;s++){
     const k=s/5,th=-Math.PI*.85+k*Math.PI*1.15;
     pts.push([cx+Math.cos(th)*26,cy+Math.sin(th)*11]);
    }
    featheredTrail(ctx,pts,MCG_EASY_PAL,clamp(1-Math.abs(f-104)/6,.2,.95),seed+51);
   }
   if(style==='crescent'&&f>=308&&f<=316&&a&&!evade){
    const sh=a.shoulders[1],age=Math.max(0,f-312);
    const pts=[[sh[0]-10,sh[1]+10],[sh[0]+8,sh[1]+6],[px-4,py+5],[px+3,py-6],[px-10,py-16]];
    featheredTrail(ctx,pts,TOP_EASY_PAL,clamp(1-age/4,.25,1.0),seed+88);
    whipStreak(ctx,pts,TOP_EASY_PAL,age,4,seed+89);
   }
   if(dt<0||dt>4)continue;
   const decay=1-dt/4.5;
   if(style==='liver'){
    brokenRing(ctx,px,py,8+dt*4.2,13+dt*1.8,pal[3],dt,seed+11,1);
    drawInkBrushBurst(ctx,px,py,5,ang,pal,decay,seed+13);
    if(dt<=2&&b)matCloud(ctx,b.hip[0],141,dt+1,3.2,seed+19,1);
   }else if(style==='spin'){
    brokenRing(ctx,px,py,11+dt*4.8,8+dt*3.2,pal[3],dt,seed+23,1);
    drawInkBrushBurst(ctx,px,py,6,ang,pal,decay,seed+29);
   }else if(style==='calf'){
    matCloud(ctx,px,141,dt+1,2.6,seed+37,-1);
    drawInkBrushBurst(ctx,px,134,4,ang,pal,decay,seed+39);
   }else if(style==='celtic'&&f>=184){
    drawInkBrushBurst(ctx,px,py,5,ang,MCG_EASY_PAL,decay,seed+43);
    brokenRing(ctx,px,py,12+dt*4.5,10+dt*3.4,MCG_EASY_PAL[2],dt,seed+47,1);
   }else if(style==='crescent'&&f>=312){
    drawInkBrushBurst(ctx,px,py,6,ang,TOP_EASY_PAL,decay,seed+61);
    brokenRing(ctx,px,py,14+dt*5.0,12+dt*3.8,TOP_EASY_PAL[2],dt,seed+67,1);
   }else if(dt<=2){
    contactMark(ctx,px,py,dt,pwr,guard?'block':'punch',[Math.cos(ang),Math.sin(ang)],pal,seed+hf);
   }
  }
 }

 // ── 4. CLIMAX #1 & #2 WOODCUT ACCENTS (DELEGATE B&W CUT CLEANLY TO skill-player bw_invert!) ─
 if(bwFrame&&layer==='front'){
  const isFinal=f===313;
  const pal=isFinal?TOP_EASY_PAL:MCG_EASY_PAL;
  drawInkBrushBurst(ctx,px,py,isFinal?6:4,isFinal?-0.42:2.95,['#05050a',pal[1],'#05050a',pal[2]],0.95,seed+f);
 }

 // ── 5. DYNAMIC KNOCKBACK DUST BILLOWS & KO COLLAPSE PLUME ─────────────────────
 if(layer==='back'){
  if(f>=65&&f<=76&&b)matCloud(ctx,b.hip[0],141,Math.min(6,f-64),2.8,seed+103,1);
  if(f>=105&&f<=118&&a)matCloud(ctx,a.hip[0],141,Math.min(7,f-104),3.0,seed+111,-1);
  if(f>=185&&f<=200&&a)matCloud(ctx,a.hip[0],141,Math.min(7,f-184),3.4,seed+127,-1);
  if(guard&&f>=313&&f<=330&&b)matCloud(ctx,b.hip[0],141,Math.min(7,f-312),3.0,seed+139,1);
  if(clean&&f>=344&&f<=364&&b){
   const age=f-344;
   matCloud(ctx,b.hip[0],141,age,4.8,seed+149,0);
   matCloud(ctx,b.hip[0]-14,141,Math.max(1,age-1),3.2,seed+151,-1);
   matCloud(ctx,b.hip[0]+14,141,Math.max(1,age-1),3.2,seed+157,1);
  }
 }
 ctx.restore();
}

// Bespoke 5-Act Camera Curve for `duel-top-mcg-easytoon-slugfest`
function easytoonSlugfestCamera(f){
 if(f>=64&&f<=74){
  const dt=f-64,r=(1-dt/10)**1.6;
  return {zoom:.20*r,dx:Math.round(3.8*Math.cos(dt*1.5)*r),dy:Math.round(2.4*r)};
 }
 if(f>=104&&f<=118){
  const dt=f-104,r=(1-dt/14)**1.5;
  return {zoom:.24*r,dx:Math.round(-6.5*r),dy:Math.round(-2.0*Math.sin(dt*1.1)*r)};
 }
 if(f>=184&&f<=200){
  const dt=f-184,r=dt<=2?1:(1-(dt-2)/14)**1.65;
  return {zoom:.34*r,dx:Math.round((dt%2?-6.8:5.4)*r),dy:Math.round((dt%2?-2.8:2.2)*r)};
 }
 if(f>=312&&f<=334){
  const dt=f-312,r=dt<=3?1:(1-(dt-3)/19)**1.6;
  return {zoom:.38*r,dx:Math.round((dt%2?7.0:-5.8)*r),dy:Math.round((dt%2?-3.2:2.6)*r)};
 }
 if(f>=344&&f<=356){
  const dt=f-344,r=(1-dt/12)**1.7;
  return {zoom:.18*r,dx:0,dy:Math.round(5.4*Math.cos(dt*1.2)*r)};
 }
 return {zoom:0,dx:0,dy:0};
}

// Dedicated 3-Variation EasyToon × Stickman FX & Directional Camera Kick for Michel Pereira vs Hwang In-su!
// Implements LAW 4 (Detached Pixel Smear Arc + 1F Monochrome Radial Ink + Planted-Sole MAT_Y=141 Dust)
// & LAW 6 (Directional Camera Kick along exact strike vector with critical damping — zero random shake!).
const MH_MICHEL_PAL=['#422006','#eab308','#fde047','#fefce8'];
const MH_HWANG_PAL=['#4c0519','#e11d48','#fb7185','#fff1f2'];
const MH_CLASH_PAL=['#082f49','#0ea5e9','#7dd3fc','#f0f9ff'];
const MH_SLUG_IDS_FX=new Set([
 'duel-michel-hwang-var1-pocket-brawl',
 'duel-michel-hwang-var2-acrobatic-chaos',
 'duel-michel-hwang-var3-double-clash-war',
 'duel-michel-flying-knee-hwang-air-counter-ko',
]);
const KM_KANG_PAL=['#172554','#2563eb','#60a5fa','#eff6ff'];
const KM_MA_PAL=['#451a03','#d97706','#fbbf24','#fffbeb'];
const KM_CLASH_PAL=['#450a0a','#dc2626','#fca5a5','#ffffff'];
const KM_SLUG_IDS_FX=new Set([
 'duel-kang-ma-var1-truth-room-war',
 'duel-kang-ma-var2-ssireum-rampage',
 'duel-kang-ma-var3-titan-clash-war',
]);

function drawDetachedSmearFan(ctx,trail,pal,alpha){
 if(!trail||trail.length<2)return;
 const pPrev=trail[Math.max(0,trail.length-3)];
 const pMid=trail[trail.length-2];
 const pCur=trail[trail.length-1];
 const dx=pCur[0]-pPrev[0],dy=pCur[1]-pPrev[1];
 const dist=Math.hypot(dx,dy);
 if(dist<4.5)return;
 const nx=-dy/dist,ny=dx/dist;
 const w=Math.min(7.5,dist*0.26);
 ctx.save();
 // Soft translucent accent fan (strictly detached 2F smear arc!)
 ctx.globalAlpha=alpha*0.42;
 ctx.fillStyle=pal[1];
 ctx.beginPath();
 ctx.moveTo(pPrev[0],pPrev[1]);
 ctx.quadraticCurveTo(pMid[0]+nx*w,pMid[1]+ny*w,pCur[0],pCur[1]);
 ctx.quadraticCurveTo(pMid[0]-nx*w*0.55,pMid[1]-ny*w*0.55,pPrev[0],pPrev[1]);
 ctx.fill();
 // Crisp 1px pal[0] outer ink + bright leading edge
 ctx.globalAlpha=alpha*0.86;
 line(ctx,pPrev[0],pPrev[1],pCur[0],pCur[1],pal[3],1);
 line(ctx,pPrev[0]+nx*w*0.65,pPrev[1]+ny*w*0.65,pCur[0]+nx*1.5,pCur[1]+ny*1.5,pal[0],1);
 line(ctx,pMid[0]-nx*w*0.4,pMid[1]-ny*w*0.4,pCur[0]-nx*1.2,pCur[1]-ny*1.2,pal[2],1);
 ctx.restore();
}

function michelHwangSlugfestFX(ctx,layer,skill,beat,f,scene){
 const a=scene.poses?.[0],b=scene.poses?.[1];
 const [px,py]=scene.point??[160,92];
 const seed=skill.id.includes('var1')?51101:skill.id.includes('var2')?52202:53303;
 const clean=!scene.response||scene.response==='yield';
 const guard=scene.response==='guard';
 const evade=scene.response==='evade';
 const bwFrame=scene.impactFrame?.mode==='bw_invert';
 const beats=skill.beats||[];
 ctx.save();

 // 1) Detached Pixel Smear Fan on active snap frames [hf-1..hf+1] (LAW 4!)
 if(layer==='back'&&!bwFrame&&scene.trail&&scene.trail.length>=3){
  const nearBt=beats.find(bt=>f>=bt.frame-1&&f<=bt.frame+1&&bt.power>=3);
  if(nearBt&&!evade&&skill.id!=='duel-michel-flying-knee-hwang-air-counter-ko'){
   const pal=nearBt.actor==='both'?MH_CLASH_PAL:(nearBt.actor===1?MH_HWANG_PAL:MH_MICHEL_PAL);
   drawDetachedSmearFan(ctx,scene.trail,pal,f===nearBt.frame?0.95:0.65);
  }
 }

 // 2) Planted-Sole MAT_Y=141 Push-off & Recoil Dust strictly at actual sole X coordinates (LAW 5!)
 if(layer==='back'&&!bwFrame){
  for(const bt of beats){
   const dt=f-bt.frame;
   if(dt>=-2&&dt<=6&&bt.power>=3){
    const att=bt.actor===1?b:a;
    const def=bt.actor===1?a:b;
    if(att&&dt>=-2&&dt<=2){
     const sx=att.feet?.[0]?.[0]??att.hip[0];
     matCloud(ctx,sx,141,dt+3,bt.power>=4?2.5:1.7,seed+bt.frame,bt.actor===1?1:-1);
    }
    if(clean&&def&&dt>=2&&dt<=6&&bt.power>=4){
     const dx=def.feet?.[0]?.[0]??def.hip[0];
     matCloud(ctx,dx,141,dt-1,2.8,seed+bt.frame+19,bt.actor===1?-1:1);
    }
   }
  }
  // KO mat landing plume (bold layered white/light-grey octagon dust under back, shoulders, & occiput!)
  const isFkCounter=skill.id==='duel-michel-flying-knee-hwang-air-counter-ko';
  const koLandingF=isFkCounter?122:(skill.id.includes('var1')?286:skill.id.includes('var2')?306:326);
  const loser=skill.id.includes('var1')?a:b;
  if(clean&&loser&&f>=koLandingF&&f<=koLandingF+22){
   const age=f-koLandingF;
   if(isFkCounter){
    const cx=(loser.hip[0]+loser.head[0])*0.5;
    const dec=Math.max(0,1-age/22);
    ctx.save();
    ctx.globalAlpha=dec*0.86;
    for(let k=-3;k<=3;k++){
     const rx=cx+k*(8.5+age*1.1);
     const ry=139.5-Math.abs(k)*1.4-age*0.65;
     const rad=Math.max(2.5,10.5-Math.abs(k)*1.1-age*0.20);
     ctx.fillStyle=Math.abs(k)%2===0?'#f8fafc':'#cbd5e1';
     ctx.fillRect(Math.round(rx-rad),Math.round(ry-rad*0.72),Math.round(rad*2),Math.round(rad*1.35));
     if(rad>4.5){
      ctx.fillStyle='#ffffff';
      ctx.fillRect(Math.round(rx-rad*0.65),Math.round(ry-rad*0.92),Math.round(rad*1.3),Math.round(rad*0.65));
     }
    }
    ctx.restore();
    brokenRing(ctx,cx,140,14+age*2.8,5+age*0.55,'#f8fafc',age,seed+773,1);
    matCloud(ctx,cx,141,age,6.8,seed+777,0);
    matCloud(ctx,loser.head[0]+4,141,Math.max(1,age-1),5.4,seed+781,1);
    matCloud(ctx,loser.hip[0]-12,141,Math.max(1,age-1),5.2,seed+787,-1);
   }else{
    matCloud(ctx,loser.hip[0],141,age,4.4,seed+777,0);
    matCloud(ctx,loser.hip[0]-13,141,Math.max(1,age-1),3.0,seed+781,-1);
    matCloud(ctx,loser.hip[0]+13,141,Math.max(1,age-1),3.0,seed+787,1);
   }
  }
 }

 // 3) Crisp Contact Sparks, Dual-Clash Shock Rings & 1px Ink Burst Rays
 if(layer==='front'&&!evade){
  // Subtle front-lip octagon dust plume on ZFN05 Flying Knee KO canvas slam (F122..F134, strictly low along y=139..141!)
  if(clean&&b&&skill.id==='duel-michel-flying-knee-hwang-air-counter-ko'&&f>=122&&f<=134){
   const age=f-122,dec=Math.max(0,1-age/13),cx=(b.hip[0]+b.head[0])*0.5;
   ctx.save();
   ctx.globalAlpha=dec*0.72;
   for(const sign of [-1,1]){
    const px=cx+sign*(18+age*2.4),py=139-age*0.55,r=Math.max(2.5,6.8-age*0.25);
    ctx.fillStyle='#f8fafc';
    ctx.fillRect(Math.round(px-r),Math.round(py-r*0.6),Math.round(r*2),Math.round(r*1.1));
    ctx.fillStyle='#cbd5e1';
    ctx.fillRect(Math.round(px-r*1.25),Math.round(py+r*0.2),Math.round(r*2.5),Math.round(r*0.6));
   }
   ctx.restore();
  }
  for(const bt of beats){
   const dt=f-bt.frame;
   if(dt<0||dt>4)continue;
   const pal=bt.actor==='both'?MH_CLASH_PAL:(bt.actor===1?MH_HWANG_PAL:MH_MICHEL_PAL);
   const ang=bt.actor==='both'?0:(bt.actor===1?Math.PI-0.2:0.2);
   const decay=1-dt/4.6;
   if(bwFrame){
    // 1F Monochrome Radial 1px Ink Lines (LAW 4!)
    drawInkBrushBurst(ctx,px,py,bt.power>=5?8:6,ang,['#05050a',pal[1],'#05050a',pal[2]],0.96,seed+f);
    continue;
   }
   if(bt.actor==='both'){
    brokenRing(ctx,px,py,10+dt*5.2,10+dt*4.6,pal[3],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,6,0,pal,decay,seed+bt.frame+3);
    drawInkBrushBurst(ctx,px,py,6,Math.PI,pal,decay,seed+bt.frame+9);
   }else if(bt.power>=5){
    brokenRing(ctx,px,py,13+dt*5.0,11+dt*3.8,pal[2],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,7,ang,pal,decay,seed+bt.frame+5);
    if(scene.trail&&scene.trail.length>=2&&skill.id!=='duel-michel-flying-knee-hwang-air-counter-ko')whipStreak(ctx,scene.trail,pal,dt,4,seed+bt.frame+11);
   }else if(bt.power>=4){
    brokenRing(ctx,px,py,9+dt*4.2,9+dt*2.8,pal[3],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,5,ang,pal,decay,seed+bt.frame+7);
    if((bt.kind==='high'||bt.kind==='round'||bt.kind==='knee')&&scene.trail&&scene.trail.length>=3&&dt<=2){
     whipStreak(ctx,scene.trail,pal,dt,3,seed+bt.frame+13);
    }
   }else if(dt<=2){
    contactMark(ctx,px,py,dt,bt.power,guard?'block':'punch',[Math.cos(ang),Math.sin(ang)],pal,seed+bt.frame);
   }
  }
 }
 ctx.restore();
}

// LAW 6: True Directional Camera Kick along strike vector (dx, dy) with critical exponential damping!
function michelHwangSlugfestCamera(skill,f){
 const beats=skill.beats||[];
 for(let i=beats.length-1;i>=0;i--){
  const bt=beats[i];
  const dt=f-bt.frame;
  if(dt<0||bt.power<3)continue;
  const span=bt.power>=5?18:bt.power>=4?12:7;
  if(dt>span)continue;
  const r=Math.pow(1-dt/span,1.75);
  const dir=bt.actor==='both'?0:(bt.actor===1?-1:1);
  const mag=bt.power>=5?8.5:bt.power>=4?5.5:3.2;
  const vy=bt.kind==='upper'?-3.5:(bt.kind==='calf'||bt.kind==='low'?2.5:(bt.kind==='body'?1.8:-1.2));
  const isFkCounter=skill.id==='duel-michel-flying-knee-hwang-air-counter-ko';
  const zoom=(isFkCounter?0.05:(bt.power>=5?0.34:bt.power>=4?0.21:0.08))*r;
  return {
   zoom,
   dx:Math.round((dir!==0?dir*mag:(dt%2?4.5:-4.5))*r),
   dy:Math.round((isFkCounter?-1.5:vy)*r),
  };
 }
 return {zoom:0,dx:0,dy:0};
}

function kangMaSlugfestFX(ctx,layer,skill,beat,f,scene){
 const a=scene.poses?.[0],b=scene.poses?.[1];
 const [px,py]=scene.point??[160,92];
 const seed=skill.id.includes('var1')?61101:skill.id.includes('var2')?62202:63303;
 const clean=!scene.response||scene.response==='yield';
 const guard=scene.response==='guard';
 const evade=scene.response==='evade';
 const bwFrame=scene.impactFrame?.mode==='bw_invert';
 const beats=skill.beats||[];
 ctx.save();

 if(layer==='back'&&!bwFrame&&scene.trail&&scene.trail.length>=3){
  const nearBt=beats.find(bt=>f>=bt.frame-1&&f<=bt.frame+1&&bt.power>=3);
  if(nearBt&&!evade){
   const pal=nearBt.actor==='both'?KM_CLASH_PAL:(nearBt.actor===1?KM_MA_PAL:KM_KANG_PAL);
   drawDetachedSmearFan(ctx,scene.trail,pal,f===nearBt.frame?0.95:0.66);
  }
 }

 if(layer==='back'&&!bwFrame){
  for(const bt of beats){
   const dt=f-bt.frame;
   if(dt>=-2&&dt<=8&&bt.power>=3){
    const att=bt.actor===1?b:a;
    const def=bt.actor===1?a:b;
    if(att&&dt>=-2&&dt<=4){
     const sx=att.feet?.[0]?.[0]??att.hip[0];
     matCloud(ctx,sx,141,dt+3,bt.power>=5?4.6:bt.power>=4?3.8:2.8,seed+bt.frame,bt.actor===1?1:-1);
     matCloud(ctx,sx+(bt.actor===1?10:-10),141,dt+2,bt.power>=4?2.8:2.0,seed+bt.frame+5,bt.actor===1?1:-1);
    }
    if(clean&&def&&dt>=0&&dt<=8&&bt.power>=3){
     const dx=def.feet?.[0]?.[0]??def.hip[0];
     matCloud(ctx,dx,141,dt+1,bt.power>=5?4.8:bt.power>=4?3.8:3.0,seed+bt.frame+19,bt.actor===1?-1:1);
     if(bt.actor==='both'||bt.power>=4){
      matCloud(ctx,dx+(bt.actor===1?-12:12),141,dt+2,3.0,seed+bt.frame+29,bt.actor===1?-1:1);
     }
    }
   }
  }
  const koLandingF=skill.id.includes('var1')?296:skill.id.includes('var2')?308:332;
  const loser=skill.id.includes('var1')?a:b;
  if(clean&&loser&&f>=koLandingF&&f<=koLandingF+18){
   const age=f-koLandingF;
   matCloud(ctx,loser.hip[0],141,age,4.8,seed+881,0);
   matCloud(ctx,loser.hip[0]-15,141,Math.max(1,age-1),3.3,seed+887,-1);
   matCloud(ctx,loser.hip[0]+15,141,Math.max(1,age-1),3.3,seed+893,1);
  }
 }

 if(layer==='front'&&!evade){
  for(const bt of beats){
   const dt=f-bt.frame;
   if(dt<0||dt>4)continue;
   const pal=bt.actor==='both'?KM_CLASH_PAL:(bt.actor===1?KM_MA_PAL:KM_KANG_PAL);
   const ang=bt.actor==='both'?0:(bt.actor===1?Math.PI-0.18:0.18);
   const decay=1-dt/4.6;
   if(bwFrame){
    drawInkBrushBurst(ctx,px,py,bt.power>=5?9:7,ang,['#05050a',pal[1],'#05050a',pal[2]],0.96,seed+f);
    continue;
   }
   if(bt.actor==='both'){
    brokenRing(ctx,px,py,12+dt*5.5,11+dt*4.8,pal[3],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,7,0,pal,decay,seed+bt.frame+3);
    drawInkBrushBurst(ctx,px,py,7,Math.PI,pal,decay,seed+bt.frame+9);
   }else if(bt.power>=5){
    brokenRing(ctx,px,py,14+dt*5.2,12+dt*4.0,pal[2],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,8,ang,pal,decay,seed+bt.frame+5);
    if(scene.trail&&scene.trail.length>=3)whipStreak(ctx,scene.trail.slice(-2),pal,dt,4,seed+bt.frame+11);
   }else if(bt.power>=4){
    brokenRing(ctx,px,py,10+dt*4.4,9+dt*3.0,pal[3],dt,seed+bt.frame,1);
    drawInkBrushBurst(ctx,px,py,6,ang,pal,decay,seed+bt.frame+7);
    if(bt.slap&&scene.trail&&scene.trail.length>=3&&dt<=2){
     whipStreak(ctx,scene.trail.slice(-2),pal,dt,3,seed+bt.frame+17);
    }
   }else if(dt<=2){
    contactMark(ctx,px,py,dt,bt.power,guard?'block':'punch',[Math.cos(ang),Math.sin(ang)],pal,seed+bt.frame);
   }
  }
 }
 ctx.restore();
}

export function drawSkillFX(ctx,layer,skill,beat,f,scene){
 if(KM_SLUG_IDS_FX.has(skill.id)){kangMaSlugfestFX(ctx,layer,skill,beat,f,scene);return;}
 if(MH_SLUG_IDS_FX.has(skill.id)){michelHwangSlugfestFX(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id==='duel-top-mcg-easytoon-slugfest'){easytoonSlugfestFX(ctx,layer,skill,beat,f,scene);return;}
 if(!beat||!scene?.point||skill.id==='weave-counter')return;
 if(skill.id==='duel-asp-gane-stickman-overdrive'){stickmanExchangeFX(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id==='sig-ngannou-nuclear-punch'){nuclearPunchFX(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id.startsWith('sig-')){signatureImpactFX(ctx,layer,skill,beat,f,scene);return;}
 if(MYTH_PALS[skill.id]){mythicImpactFX(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id==='comet-heel'){cometHeelFX(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id==='knee-slide'){kneeSlideFX(ctx,layer,skill,beat,f,scene);return;}
 if(beat.kind==='splash'||beat.kind==='suplex'){splashImpact(ctx,layer,skill,beat,f,scene);return;}
 if(skill.id==='ducking'){
  const dt=f-beat.frame;
  if(layer==='back'&&dt>=-2&&dt<=2)ribbon(ctx,scene.trail,1.5,['#213744','#577c87','#b0cdce','#e1eded'],27);
  return;
 }
 const dt=f-beat.frame,group=category[beat.kind],power=beat.power;
 const mounted=(skill.id==='ground-pound'||skill.base==='wrestling')&&beat.kind==='pound';
 const doubleJab=skill.id==='double-jab',pivotHook=skill.id==='check-hook'&&beat.kind==='hook';
 const bodyUpper=skill.id==='shovel-hook';
 const bodyHead=skill.id==='double-level';
 const rush=skill.id==='rope-break'&&group!=='move';
 const bell=skill.id==='midnight-bell';
 const quick=skill.id==='dempsey-roll'||mounted||doubleJab||pivotHook||bodyUpper||bodyHead||rush||bell||beat.routeInk;
 const swingStart=quick?-1:skill.id==='spinning-backfist'||skill.id==='body-shot'||skill.id==='knee-strike'?-2:-6;
 if(scene.response && scene.response!=='yield'&&beat.routeInk!==0&&!(group==='move'&&(skill.id==='check-hook'||skill.id==='rope-break'))){
  if(skill.base==='wrestling'&&skill.beats.some(b=>b.kind==='slam'))return;
  ctx.save();
  if(layer==='back'&&dt>=swingStart&&dt<0)ribbon(ctx,scene.trail,1.3,INKS[skill.base],36);
  if(scene.response==='guard'&&layer==='front'&&dt>=0&&dt<6){
   const [x,y]=scene.contactMark??scene.jabContact??scene.point,span=4+dt*1.5;
   ctx.globalAlpha=1-dt/6;
   for(const sign of [-1,1])line(ctx,x+sign*2,y-2,x+sign*span,y-span,GUARD[2]);
   line(ctx,x-2,y+2,x-span,y+span*.65,GUARD[1]);
  }
  ctx.restore();return;
 }
 if(!group||dt< -8||dt>22)return;
 const pal=INKS[skill.base]||INKS.common,seed=seedOf(skill,beat);
 const [px,py]=scene.contactMark??scene.jabContact??scene.kneeImpact?.point??scene.point,mat=group==='mat';
 const x=px,y=mat?139:py;
 ctx.save();
 if(['move','entry','brace','guard'].includes(group)){
  if(group==='entry'&&skill.id==='ground-pound'){
   if(layer==='back'){
    const p=scene.poses[0];
    if(scene.pushOff)matCloud(ctx,...scene.pushOff,dt+1,1.8,seed,-1);
    if(dt===-1||dt===0){
     const [sx,sy]=p.shoulders[0];
     lance(ctx,sx-9,sy+3,Math.PI-.09,dt===0?31:17,2.2,pal[2]);
    }
   }
  }else if(layer===(group==='guard'?'front':'back'))movement(ctx,group,skill,beat,dt,scene,seed,pal);
 }else if(group==='bind'||group==='turn'){
  if(layer==='back'){
   bindMotion(ctx,group,beat,dt,scene,pal);
   if(skill.tier===4&&lastBeat(skill,beat))signature(ctx,skill.base,x,y,dt,power,-1.1,pal);
  }
 }else{
  const axis=scene.kneeImpact?.axis??direction(scene,group),angle=Math.atan2(axis[1],axis[0]);
  if(layer==='back'){
   const width=skill.id==='one-two'?(beat.hand?3.1:2.4):skill.id==='short-hook'?2.8:(kickKinds.has(beat.kind)?1.9:1.15)+power*.22;
   if(dt>=swingStart&&dt<=(quick?0:1))ribbon(ctx,scene.trail,quick?2+power*.85:skill.id==='knee-strike'?4.4:width,pal,beat.kind==='pound'?29:54);
   if(scene.kneeImpact)kneeShock(ctx,scene.kneeImpact,dt,pal);
   if(bell&&beat.kind==='upper'&&dt>=1&&dt<=11){
    ctx.save();ctx.globalAlpha=.85*(1-dt/12);
    const radius=7+dt*2.7;
    arc(ctx,x,y-dt*.7,radius,radius*.34,.18,2.88,'#ffe499',1.4);
    arc(ctx,x,y-dt*.7,radius,radius*.34,3.32,5.96,pal[2]);
    ctx.restore();
   }
   if(mat||beat.kind==='pound'){
    const a=mat?power*.56+1:.6+power*.18;
    matCloud(ctx,x,140,dt,a,seed);
    if(mat){
     floorWake(ctx,x,dt,power,pal);
     if((skill.id==='ground-pound'||skill.base==='wrestling'&&beat.kind==='slam')&&dt>=0&&dt<7){
      const fade=1-dt/7;
      for(const side of [-1,1]){
       const edge=x+side*(5+dt*7);
       lance(ctx,edge,140,side===1?-.10:Math.PI+.10,39*fade,3.4*fade,DUST[2]);
       lance(ctx,edge,140,side===1?-.13:Math.PI+.13,26*fade,1.6*fade,pal[3]);
      }
     }
    }
   }
   if(skill.tier>=3&&lastBeat(skill,beat))signature(ctx,skill.base,x,y,dt,power,angle,pal);
  }else if(layer==='front'){
   if(scene.kneeImpact&&dt===0){
    lance(ctx,x,y,angle+Math.PI,26,3.4,pal[2]);
    lance(ctx,x,y,angle+Math.PI*.58,16,2.6,pal[3]);
   }
   if(mounted&&dt===0){
    for(const side of [-1,1])lance(ctx,x,y,angle+Math.PI+side*.62,10+power*2,2.1,pal[2]);
   }
   if(skill.id==='one-two'&&dt===0){
    // A single local flash along the last part of the stroke, clear of the rest of the screen.
    ctx.save();ctx.globalAlpha=.78;
    lance(ctx,x,y,angle+Math.PI,beat.hand?19:14,beat.hand?3:2.3,pal[2]);ctx.restore();
   }
   contactMark(ctx,x,y,dt,power,group,axis,pal,seed);
   const accent=rush?({straight:[16,-.20,.39],body:[22,-.48,.24],hook:[41,-.27,.30]})[beat.kind]:
    bodyHead&&beat.kind==='hook'?[36,-.21,.29]:
    bodyUpper||bodyHead?(beat.kind==='upper'?[33,-.34,.30]:[18,-.53,.19]):doubleJab?oneTwoAccents[Number(lastBeat(skill,beat))]:skill.id==='one-two'?oneTwoAccents[beat.hand]:snapAccents[skill.id];
   if(accent&&dt>=0&&dt<3){
    const burst=1-dt*.25,[length,a,b]=accent;
    for(const offset of [a,b])lance(ctx,x,y,angle+offset,length*burst,2.2*burst,pal[2]);
   }
  }
 }
 ctx.restore();
}
export function skillCamera(skill,beat,f){
 if(!beat)return {zoom:0,dx:0,dy:0};
 if(KM_SLUG_IDS_FX.has(skill.id)||MH_SLUG_IDS_FX.has(skill.id))return michelHwangSlugfestCamera(skill,f);
 if(skill.id==='duel-top-mcg-easytoon-slugfest')return easytoonSlugfestCamera(f);
 if(skill.id==='duel-asp-gane-stickman-overdrive')return stickmanExchangeCamera(f);
 if(skill.id==='sig-ngannou-nuclear-punch')return nuclearPunchCamera(f);
 const dt=f-beat.frame,group=category[beat.kind],power=beat.power;
 // 4-Tier Game Juice Camera Hierarchy for ALL Tier-6 Fighter Signatures (zero 60Hz nausea, crisp directional punch-zoom!)
 if(skill.id.startsWith('sig-')){
  const kind=beat.kind;
  if(['feint','slip','clinch','control'].includes(kind))return {zoom:0,dx:0,dy:0};
  if(kind==='choke'||kind==='lock'){
   const hold=Math.max(16,beat.hold||20);
   if(dt<-4||dt>hold+10)return {zoom:0,dx:0,dy:0};
   if(dt<0)return {zoom:.06*(1+dt/4),dx:0,dy:Math.round(1.6*(1+dt/4))};
   const env=dt<=hold?1:1-clamp((dt-hold)/10,0,1);
   return {zoom:.17*env,dx:Math.round(1.2*Math.sin(dt*.9)*env),dy:Math.round(2.4*env)};
  }
  const isSlam=kind==='slam'||kind==='trip'||kind==='pound';
  if(dt<-4||dt>15)return {zoom:0,dx:0,dy:0};
  if(power<=2){
   if(dt<0||dt>8)return {zoom:0,dx:0,dy:0};
   const r=(1-dt/8)**1.8;
   return {zoom:.075*r,dx:Math.round(2.4*r),dy:0};
  }
  if(power===3){
   if(dt<0)return {zoom:.03*(1+dt/4),dx:0,dy:0};
   const r=dt<=1?1:1-clamp((dt-1)/10,0,1),sh=r**1.75;
   return {zoom:.16*r,dx:Math.round((isSlam?2.4:4.2)*Math.cos(dt*1.1)*sh),dy:Math.round((isSlam?4.8:-1.8)*sh)};
  }
  // Power 4 Signature Finisher: subtle pre-tighten -> 2F plateau punch-zoom -> critical-damped directional recoil!
  if(dt<0)return {zoom:.055*(1+dt/4),dx:0,dy:isSlam?-Math.round(2.4*(1+dt/4)):0};
  const r=dt<=2?1:1-clamp((dt-2)/12,0,1),sh=r**1.75;
  return {
   zoom:(isSlam?.29:.25)*r,
   dx:Math.round((isSlam?3.6:5.8)*Math.cos(dt*1.15)*sh),
   dy:Math.round((isSlam?7.4:kind==='upper'||kind==='jumpKnee'?-4.6:2.2)*Math.cos(dt*1.05)*sh),
  };
 }
 if(MYTH_PALS[skill.id]){
  if(skill.id==='phantom-cross'&&beat.kind==='straight'&&dt>=-3&&dt<=14){
   if(dt<0)return {zoom:.06*(1+dt/3),dx:0,dy:0};
   const r=1-clamp(dt/14,0,1),sh=r**1.8;
   return {zoom:.26*r,dx:Math.round(6.2*Math.cos(dt*1.6)*sh),dy:Math.round(2.4*Math.sin(dt*1.4)*sh)};
  }
  if(skill.id==='titan-powerbomb'&&beat.kind==='slam'&&dt>=-8&&dt<=16){
   if(dt<0)return {zoom:.05*(1+dt/8),dx:0,dy:-Math.round(3.5*(1+dt/8))};
   const r=1-clamp(dt/16,0,1),sh=r**1.7;
   return {zoom:.30*r,dx:Math.round(5.4*Math.sin(dt*1.55)*sh),dy:Math.round(9.2*Math.cos(dt*1.12)*sh)};
  }
  if(skill.id==='showtime-kick'&&beat.kind==='leapKick'&&dt>=-6&&dt<=14){
   if(dt<0)return {zoom:.05*(1+dt/6),dx:0,dy:-Math.round(2.5*(1+dt/6))};
   const r=1-clamp(dt/14,0,1),sh=r**1.8;
   return {zoom:.24*r,dx:Math.round(5.2*Math.cos(dt*1.4)*sh),dy:Math.round(-3.8*Math.cos(dt*1.2)*sh)};
  }
  if(skill.id==='ouroboros-chain'&&(beat.kind==='lock'||beat.kind==='choke')&&dt>=0&&dt<=14){
   const r=1-clamp(dt/14,0,1);
   return {zoom:(beat.kind==='choke'?.18:.12)*r,dx:Math.round(2.2*Math.sin(dt*1.3)*r),dy:Math.round(3.2*r)};
  }
  if(skill.id==='eclipse-wheel'&&beat.kind==='spinKick'&&dt>=-5&&dt<=15){
   if(dt<0)return {zoom:.06*(1+dt/5),dx:0,dy:-Math.round(2.8*(1+dt/5))};
   const r=1-clamp(dt/15,0,1),sh=r**1.75;
   return {zoom:.28*r,dx:Math.round(6.0*Math.cos(dt*1.5)*sh),dy:Math.round(3.2*Math.sin(dt*1.3)*sh)};
  }
  if(skill.id==='asura-plum'){
   if(beat.kind==='elbow'&&dt>=-6&&dt<=15){
    if(dt<0)return {zoom:.06*(1+dt/6),dx:0,dy:-Math.round(3.0*(1+dt/6))};
    const r=1-clamp(dt/15,0,1),sh=r**1.75;
    return {zoom:.27*r,dx:Math.round(3.6*Math.sin(dt*1.5)*sh),dy:Math.round(7.8*Math.cos(dt*1.1)*sh)};
   }
   if(beat.kind==='knee'&&dt>=0&&dt<=10){
    const k2=beat.frame>=45,sh=(1-dt/10)**1.8;
    return {zoom:(k2?.25:.20)*sh,dx:Math.round((k2?5.8:4.6)*Math.cos(dt*1.5)*sh),dy:Math.round((k2?-4.8:-3.8)*sh)};
   }
  }
  // Wave 2 Multi-Beat Dramatic Hitstop Camera (Sustained peak zoom plateau on F+0..F+3 + heavy seismic whip-pan!)
  if(skill.id==='chronos-liver'){
   if(beat.kind==='body'&&dt>=-5&&dt<=16){
    if(dt<0)return {zoom:.07*(1+dt/5),dx:0,dy:Math.round(2.4*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/13,0,1),sh=r**1.7;
    return {zoom:.29*r,dx:Math.round(6.2*Math.cos(dt*1.5)*sh),dy:Math.round(2.8*Math.sin(dt*1.3)*sh)};
   }
   if(beat.kind==='upper'&&dt>=-6&&dt<=18){
    if(dt<0)return {zoom:.09*(1+dt/6),dx:0,dy:Math.round(4.0*(1+dt/6))};
    const r=dt<=4?1:1-clamp((dt-4)/14,0,1),sh=r**1.65;
    return {zoom:.38*r,dx:Math.round(5.4*Math.sin(dt*1.5)*sh),dy:Math.round(-9.6*Math.cos(dt*1.1)*sh)};
   }
  }
  if(skill.id==='valkyrie-thunder'){
   if((beat.kind==='hook'||beat.kind==='low')&&dt>=0&&dt<=9){
    const r=dt<=2?1:1-clamp((dt-2)/7,0,1),sh=r**1.8;
    return {zoom:.16*r,dx:Math.round(4.2*Math.cos(dt*1.4)*sh),dy:0};
   }
   if(beat.kind==='axe'&&dt>=-7&&dt<=18){
    if(dt<0)return {zoom:.09*(1+dt/7),dx:0,dy:-Math.round(4.4*(1+dt/7))};
    const r=dt<=3?1:1-clamp((dt-3)/15,0,1),sh=r**1.65;
    return {zoom:.39*r,dx:Math.round(5.4*Math.sin(dt*1.5)*sh),dy:Math.round(10.2*Math.cos(dt*1.08)*sh)};
   }
  }
  if(skill.id==='mirage-knee'){
   if(beat.kind==='jumpKnee'&&dt>=-5&&dt<=16){
    if(dt<0)return {zoom:.08*(1+dt/5),dx:0,dy:-Math.round(3.4*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/13,0,1),sh=r**1.7;
    return {zoom:.35*r,dx:Math.round(6.2*Math.cos(dt*1.5)*sh),dy:Math.round(-8.4*Math.cos(dt*1.15)*sh)};
   }
   if(beat.kind==='hook'&&dt>=-4&&dt<=17){
    if(dt<0)return {zoom:.07*(1+dt/4),dx:0,dy:0};
    const r=dt<=3?1:1-clamp((dt-3)/14,0,1),sh=r**1.65;
    return {zoom:.37*r,dx:Math.round(7.4*Math.cos(dt*1.5)*sh),dy:Math.round(5.2*Math.sin(dt*1.2)*sh)};
   }
  }
  if(skill.id==='garuda-cartwheel'){
   if(beat.kind==='leapKick'&&dt>=-4&&dt<=14){
    if(dt<0)return {zoom:.06*(1+dt/4),dx:0,dy:-Math.round(2.8*(1+dt/4))};
    const r=dt<=2?1:1-clamp((dt-2)/12,0,1),sh=r**1.75;
    return {zoom:.31*r,dx:Math.round(5.8*Math.cos(dt*1.4)*sh),dy:Math.round(3.8*Math.sin(dt*1.2)*sh)};
   }
   if(beat.kind==='elbow'&&dt>=-5&&dt<=18){
    if(dt<0)return {zoom:.09*(1+dt/5),dx:0,dy:0};
    const r=dt<=3?1:1-clamp((dt-3)/15,0,1),sh=r**1.65;
    return {zoom:.39*r,dx:Math.round(8.2*Math.cos(dt*1.55)*sh),dy:Math.round(-3.2*Math.sin(dt*1.3)*sh)};
   }
  }
  if(skill.id==='iron-wolf-smash'){
   if(beat.kind==='slam'&&dt>=-5&&dt<=16){
    if(dt<0)return {zoom:.07*(1+dt/5),dx:0,dy:-Math.round(3.4*(1+dt/5))};
    const r=dt<=2?1:1-clamp((dt-2)/14,0,1),sh=r**1.7;
    return {zoom:.32*r,dx:Math.round(4.8*Math.sin(dt*1.4)*sh),dy:Math.round(8.6*Math.cos(dt*1.1)*sh)};
   }
   if(beat.kind==='pound'&&dt>=-4&&dt<=18){
    const fin=beat.frame>=95;
    if(dt<0)return {zoom:(fin?.09:.04)*(1+dt/4),dx:0,dy:fin?-Math.round(3.6*(1+dt/4)):0};
    const holdF=fin?3:1,maxT=fin?18:9,r=dt<=holdF?1:1-clamp((dt-holdF)/(maxT-holdF),0,1),sh=r**1.7;
    return {zoom:(fin?.39:.19)*r,dx:Math.round((fin?6.0:3.2)*Math.sin(dt*1.5)*sh),dy:Math.round((fin?10.0:4.6)*Math.cos(dt*1.1)*sh)};
   }
  }
  if(skill.id==='abyss-heelhook'){
   if(beat.kind==='trip'&&dt>=0&&dt<=13){
    const r=dt<=2?1:1-clamp((dt-2)/11,0,1),sh=r**1.75;
    return {zoom:.23*r,dx:Math.round(3.8*Math.sin(dt*1.4)*sh),dy:Math.round(6.0*sh)};
   }
   if(beat.kind==='lock'&&dt>=-4&&dt<=18){
    if(dt<0)return {zoom:.08*(1+dt/4),dx:0,dy:Math.round(2.8*(1+dt/4))};
    const r=dt<=4?1:1-clamp((dt-4)/14,0,1),sh=r**1.7;
    return {zoom:.33*r,dx:Math.round(4.8*Math.cos(dt*1.6)*sh),dy:Math.round(4.8*r)};
   }
  }
  // Wave 3 Multi-Beat Dramatic Hitstop Camera (balanced Wave-2 plateau zoom!)
  if(skill.id==='typhoon-gazelle'){
   if(beat.kind==='upper'&&dt>=-5&&dt<=15){
    if(dt<0)return {zoom:.07*(1+dt/5),dx:0,dy:Math.round(2.4*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/12,0,1),sh=r**1.7;
    return {zoom:.30*r,dx:Math.round(5.4*Math.cos(dt*1.5)*sh),dy:Math.round(-6.4*Math.cos(dt*1.2)*sh)};
   }
   if(beat.kind==='hook'&&dt>=-5&&dt<=17){
    if(dt<0)return {zoom:.08*(1+dt/5),dx:0,dy:Math.round(2.6*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/14,0,1),sh=r**1.65;
    return {zoom:.37*r,dx:Math.round(7.4*Math.cos(dt*1.5)*sh),dy:Math.round(5.2*Math.sin(dt*1.2)*sh)};
   }
  }
  if(skill.id==='colossus-german'&&beat.kind==='slam'&&dt>=-5&&dt<=17){
   const fin=beat.frame>=70;
   if(dt<0)return {zoom:(fin?.08:.06)*(1+dt/5),dx:0,dy:-Math.round(3.4*(1+dt/5))};
   const r=dt<=3?1:1-clamp((dt-3)/14,0,1),sh=r**1.7;
   return {zoom:(fin?.37:.30)*r,dx:Math.round((fin?5.6:4.2)*Math.sin(dt*1.4)*sh),dy:Math.round((fin?9.6:7.8)*Math.cos(dt*1.1)*sh)};
  }
  if(skill.id==='phantom-tornado'){
   if(beat.kind==='backfist'&&dt>=-4&&dt<=14){
    if(dt<0)return {zoom:.06*(1+dt/4),dx:0,dy:0};
    const r=dt<=2?1:1-clamp((dt-2)/12,0,1),sh=r**1.75;
    return {zoom:.30*r,dx:Math.round(6.2*Math.cos(dt*1.5)*sh),dy:Math.round(-2.6*Math.sin(dt*1.3)*sh)};
   }
   if(beat.kind==='spinKick'&&dt>=-5&&dt<=17){
    if(dt<0)return {zoom:.08*(1+dt/5),dx:0,dy:-Math.round(3.0*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/14,0,1),sh=r**1.65;
    return {zoom:.38*r,dx:Math.round(7.8*Math.cos(dt*1.5)*sh),dy:Math.round(3.6*Math.sin(dt*1.2)*sh)};
   }
  }
  if(skill.id==='leviathan-crucifix'){
   if(beat.kind==='pound'&&dt>=0&&dt<=11){
    const r=dt<=2?1:1-clamp((dt-2)/9,0,1),sh=r**1.75;
    return {zoom:.24*r,dx:Math.round(3.6*Math.sin(dt*1.5)*sh),dy:Math.round(5.4*Math.cos(dt*1.1)*sh)};
   }
   if(beat.kind==='choke'&&dt>=-4&&dt<=17){
    if(dt<0)return {zoom:.07*(1+dt/4),dx:0,dy:Math.round(2.4*(1+dt/4))};
    const r=dt<=4?1:1-clamp((dt-4)/13,0,1),sh=r**1.7;
    return {zoom:.31*r,dx:Math.round(4.2*Math.cos(dt*1.6)*sh),dy:Math.round(4.0*r)};
   }
  }
  if(skill.id==='tempest-question'){
   if((beat.kind==='straight'||beat.kind==='calf')&&dt>=0&&dt<=9){
    const r=dt<=2?1:1-clamp((dt-2)/7,0,1),sh=r**1.8;
    return {zoom:.17*r,dx:Math.round(4.0*Math.cos(dt*1.4)*sh),dy:0};
   }
   if(beat.kind==='high'&&dt>=-5&&dt<=14){
    if(dt<0)return {zoom:.07*(1+dt/5),dx:0,dy:-Math.round(2.4*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/11,0,1),sh=r**1.65;
    return {zoom:.32*r,dx:Math.round(6.6*Math.cos(dt*1.5)*sh),dy:Math.round(-3.2*Math.sin(dt*1.2)*sh)};
   }
   if(beat.kind==='side'&&dt>=-5&&dt<=18){
    if(dt<0)return {zoom:.09*(1+dt/5),dx:-Math.round(2.8*(1+dt/5)),dy:0};
    const r=dt<=4?1:1-clamp((dt-4)/14,0,1),sh=r**1.6;
    return {zoom:.42*r,dx:Math.round(9.4*Math.cos(dt*1.45)*sh),dy:Math.round(2.8*Math.sin(dt*1.2)*sh)};
   }
  }
  if(skill.id==='indra-tiger-knee'){
   if(beat.kind==='front'&&dt>=0&&dt<=9){
    const r=dt<=2?1:1-clamp((dt-2)/7,0,1),sh=r**1.8;
    return {zoom:.18*r,dx:Math.round(4.6*Math.cos(dt*1.4)*sh),dy:0};
   }
   if(beat.kind==='straight'&&dt>=-3&&dt<=12){
    if(dt<0)return {zoom:.05*(1+dt/3),dx:0,dy:0};
    const r=dt<=3?1:1-clamp((dt-3)/9,0,1),sh=r**1.7;
    return {zoom:.28*r,dx:Math.round(5.6*Math.cos(dt*1.5)*sh),dy:Math.round(-1.8*Math.sin(dt*1.2)*sh)};
   }
   if(beat.kind==='elbow'&&dt>=-5&&dt<=17){
    if(dt<0)return {zoom:.08*(1+dt/5),dx:0,dy:-Math.round(3.8*(1+dt/5))};
    const r=dt<=3?1:1-clamp((dt-3)/14,0,1),sh=r**1.65;
    return {zoom:.38*r,dx:Math.round(5.4*Math.sin(dt*1.5)*sh),dy:Math.round(9.6*Math.cos(dt*1.1)*sh)};
   }
  }
  return {zoom:0,dx:0,dy:0};
 }
 if(skill.id==='knee-slide'&&dt>=-6&&dt<=15){
  if(beat.kind==='entrySlam'){
   if(dt<0||dt>9)return {zoom:0,dx:0,dy:0};
   const snap=(1-clamp(dt/9,0,1))**2;
   return {zoom:.055*snap,dx:Math.round(1.6*Math.cos(dt*1.2)*snap),dy:Math.round(2.8*snap)};
  }
  if(beat.kind==='pass'){
   if(dt<0)return {zoom:.06*(1+dt/6),dx:0,dy:0};
   const release=1-clamp(dt/14,0,1),shake=release**1.8;
   return {zoom:.22*release,dx:Math.round(4.0*Math.cos(dt*1.25)*shake),dy:Math.round(5.6*Math.cos(dt*1.05)*shake)};
  }
  if(dt<0)return {zoom:.028*(1+dt/6),dx:0,dy:0};
  const snap=(1-clamp(dt/10,0,1))**2;
  return {zoom:.11*snap,dx:Math.round(3.2*Math.cos(dt*1.3)*snap),dy:Math.round(3.0*snap)};
 }
 if(dt< -6||dt>16||group==='move'||group==='bind'||group==='entry')return {zoom:0,dx:0,dy:0};
 if(skill.id==='dempsey-roll'){
  const final=lastBeat(skill,beat),sign=beat.hand?-1:1;
  if(dt<0)return {zoom:0,dx:0,dy:0};
  const snap=(1-clamp(dt/(final?14:8),0,1))**2;
  return {zoom:(final?.15:.065)*snap,dx:Math.round(sign*(final?4:2.5)*Math.cos(dt*1.3)*snap),dy:-Math.round(1.5*snap)};
 }
 if(skill.id==='comet-heel'){
  if(beat.kind==='axe'){
   if(dt<0)return {zoom:.055*(1+dt/6),dx:0,dy:-Math.round(2.5*(1+dt/6))};
   const release=1-clamp(dt/15,0,1),shake=release**1.9;
   return {zoom:.24*release,dx:Math.round(2.2*Math.sin(dt*1.4)*shake),dy:Math.round(6.2*Math.cos(dt*1.05)*shake)};
  }
  if(dt<0)return {zoom:.02*(1+dt/6),dx:0,dy:0};
  const snap=(1-clamp(dt/10,0,1))**2;
  return {zoom:.09*snap,dx:Math.round(2.8*Math.cos(dt*1.3)*snap),dy:-Math.round(1.4*snap)};
 }
 if(skill.id==='knee-strike'){
  if(dt<0)return {zoom:.045*(1+dt/6),dx:0,dy:0};
  const release=1-clamp(dt/13,0,1),shake=release**2;
  return {zoom:.29*release,dx:Math.round(5*Math.cos(dt*.98)*shake),dy:Math.round(-3*Math.cos(dt*1.15)*shake)};
 }
 if(beat.kind==='suplex'){
  const hitIdx=skill.beats.indexOf(beat),finalHit=lastBeat(skill,beat);
  if(dt<0){
   if(finalHit&&dt>=-6)return {zoom:.055*(1+dt/6),dx:0,dy:-Math.round(3.2*(1+dt/6))};
   return {zoom:0,dx:0,dy:0};
  }
  const dur=finalHit?17:hitIdx===1?13:11;
  const release=1-clamp(dt/dur,0,1),shake=release**1.7;
  const z=finalHit?.32:hitIdx===1?.23:.16;
  const ampX=finalHit?6.0:hitIdx===1?4.4:3.1;
  const ampY=finalHit?9.5:hitIdx===1?7.0:5.4;
  return {zoom:z*release,dx:Math.round(ampX*Math.sin(dt*1.55)*shake),dy:Math.round(ampY*Math.cos(dt*1.12)*shake)};
 }
 if(beat.kind==='splash'){
  if(dt<0)return {zoom:0,dx:0,dy:0};
  const snap=(1-clamp(dt/12,0,1))**2,heavy=lastBeat(skill,beat);
  return {zoom:(heavy?.145:.085)*snap,dx:Math.round(2*Math.sin(dt*1.3)*snap),dy:Math.round((heavy?5:3)*Math.cos(dt*.96)*snap)};
 }
 const soft=group==='guard'||group==='brace'||group==='turn';
 const force=(soft?.35:1)*(.42+.19*power);
 const amplitude=force*(group==='mat'?1.32:1);
 if(dt<0)return {zoom:.019*force*(1+dt/6),dx:0,dy:0};
 const envelope=Math.max(0,1-dt/12)**1.65,sign=group==='fall'||group==='rise'?-1:1;
 return {zoom:Math.min(.19,(.041+.016*power+(skill.tier===4?.028:0))*amplitude)*(1-dt/17),
  dx:Math.round(amplitude*2.2*Math.cos(dt*1.24)*envelope),
  dy:Math.round(amplitude*(group==='mat'?2.7:1.3)*sign*Math.cos(dt*1.52)*envelope)};
}

// Short, layered, playable cues; all scheduled nodes are cancelled when playback is stopped or scrubbed.
export function createSkillSound(){
 let context=null,mixer=null,texture=null;
 const voices=new Set();
 function unlock(){
  if(!context){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Audio)return;
   try{context=new Audio();}catch{return;}
   const limiter=context.createDynamicsCompressor();
   limiter.threshold.value=-15;limiter.ratio.value=5;limiter.attack.value=.003;limiter.release.value=.08;
   mixer=context.createGain();mixer.gain.value=.64;mixer.connect(limiter);limiter.connect(context.destination);
   texture=context.createBuffer(1,Math.ceil(context.sampleRate*.5),context.sampleRate);
   const samples=texture.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=noise(1063,i)*2-1;
  }
  if(context.state==='suspended')context.resume().catch(()=>{});
 }
 function voice(node,filter,start,duration,peak){
  const gain=context.createGain();
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(peak,start+.0035);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  if(filter){node.connect(filter);filter.connect(gain);}else node.connect(gain);
  gain.connect(mixer);
  voices.add(node);
  node.onended=()=>{voices.delete(node);node.disconnect();filter?.disconnect();gain.disconnect();};
  return gain;
 }
 function tone(start,from,to,duration,peak,type='sine'){
  const node=context.createOscillator();node.type=type;
  node.frequency.setValueAtTime(from,start);node.frequency.exponentialRampToValueAtTime(to,start+duration);
  voice(node,null,start,duration,peak);node.start(start);node.stop(start+duration+.015);
 }
 function burst(start,from,to,duration,peak,offset){
  const source=context.createBufferSource(),filter=context.createBiquadFilter();
  source.buffer=texture;filter.type='bandpass';filter.Q.value=.68;
  filter.frequency.setValueAtTime(from,start);filter.frequency.exponentialRampToValueAtTime(to,start+duration);
  voice(source,filter,start,duration,peak);
  source.start(start,offset);source.stop(start+duration+.015);
 }
 function hit(skill,beat){
  if(!beat||context?.state!=='running')return;
  const group=category[beat.kind],power=beat.power,t=context.currentTime+.002;
  const r=noise(seedOf(skill,beat),3),offset=.04+r*.14;
  if(group==='move'||group==='bind'||group==='entry'||group==='turn'){
   burst(t,group==='bind'?620:1450,330,.074+power*.014,.16+power*.015,offset);
   if(group==='entry'||group==='turn')tone(t+.008,108,52,.075,.15);
   if(skill.id==='ground-pound'&&group==='entry')tone(t,154,57,.080,.34,'triangle');
   if(skill.id==='knee-slide'){
    if(beat.kind==='pass'){
     burst(t,2200,640,.068,.29,offset+.01);
     tone(t+.004,118,36,.18,.38);
     tone(t+.016,560,310,.095,.10,'triangle');
    }else{
     burst(t,1650,480,.052,.22,offset);
     tone(t+.004,142,54,.095,.24);
    }
   }
   // Bespoke Tier-6 Fighter Signature Crunchy Audio Synth Layer!
  if(KM_SLUG_IDS_FX.has(skill.id)){
   if(beat.actor==='both'){
    burst(t,5200,480,.13,.58,offset);tone(t+.002,144,19,.38,.64,'sine');tone(t+.012,1480,440,.24,.20,'triangle');
   }else if(beat.power>=5){
    burst(t,6200,520,.14,.60,offset);tone(t+.002,162,16,.46,.66,'sine');tone(t+.008,98,20,.36,.46,'triangle');tone(t+.018,1540,420,.26,.20,'triangle');burst(t+.055,1420,180,.36,.36,offset+.04);
   }else if(beat.slap){
    burst(t,7200,1450,.068,.56,offset);tone(t+.003,142,24,.26,.54,'sine');
   }else if(beat.kind==='koLand'){
    tone(t,112,18,.30,.52,'sine');burst(t+.004,1780,220,.11,.42,offset);
   }else if(beat.power>=4){
    burst(t,4650,620,.09,.50,offset);tone(t+.003,138,24,.26,.54,'sine');
   }else{
    burst(t,3800+(beat.frame%5)*240,860,.052,.36,offset);tone(t+.003,164+(beat.actor?30:0),50,.09,.32,'sine');
   }
  }
  if(MH_SLUG_IDS_FX.has(skill.id)){
   if(beat.actor==='both'){
    burst(t,5500,560,.11,.54,offset);tone(t+.002,162,22,.34,.58,'sine');tone(t+.012,1600,500,.22,.19,'triangle');
   }else if(beat.power>=5){
    burst(t,6000,580,.13,.58,offset);tone(t+.002,184,18,.42,.62,'sine');tone(t+.008,110,24,.34,.42,'triangle');tone(t+.018,1660,480,.26,.19,'triangle');burst(t+.055,1480,200,.34,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,22,.26,.48,'sine');burst(t+.004,1920,250,.10,.38,offset);
   }else if(beat.power>=4){
    burst(t,4950,680,.085,.48,offset);tone(t+.003,154,28,.24,.50,'sine');
   }else{
    burst(t,3950+(beat.frame%5)*250,900,.048,.34,offset);tone(t+.003,180+(beat.actor?34:0),56,.08,.30,'sine');
   }
  }
  if(skill.id==='duel-top-mcg-easytoon-slugfest'){
   if(beat.frame===64){
    burst(t,4200,520,.10,.50,offset);tone(t+.002,135,28,.30,.56,'sine');
   }else if(beat.frame===104){
    burst(t,5200,720,.09,.48,offset);tone(t+.003,190,46,.22,.46,'triangle');
   }else if(beat.frame===184){
    burst(t,5600,580,.11,.54,offset);tone(t+.002,168,24,.32,.56,'sine');tone(t+.012,1540,520,.20,.18,'triangle');
   }else if(beat.frame===312){
    burst(t,5900,590,.13,.58,offset);tone(t+.002,186,18,.42,.62,'sine');tone(t+.008,112,24,.34,.42,'triangle');tone(t+.018,1640,480,.26,.19,'triangle');burst(t+.055,1480,200,.34,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,22,.26,.48,'sine');burst(t+.004,1920,250,.10,.38,offset);
   }else if(beat.power>=4){
    burst(t,4900,700,.08,.46,offset);tone(t+.003,156,30,.22,.48,'sine');
   }else{
    burst(t,3900+(beat.frame%5)*260,920,.048,.34,offset);tone(t+.003,182+(beat.actor?36:0),56,.08,.30,'sine');
   }
  }
  if(skill.id==='duel-asp-gane-stickman-overdrive'){
   if(beat.frame===198){
    // Act 3 Mutual Heavyweight Cross-Counter Clash metallic shockwave explosion!
    burst(t,5200,540,.11,.52,offset);tone(t+.002,165,24,.32,.56,'sine');tone(t+.012,1580,520,.22,.18,'triangle');
   }else if(beat.frame===411){
    // Act 5 Space-Shattering Electric Cyan Overdrive Finisher!
    burst(t,5600,600,.12,.56,offset);tone(t+.002,182,20,.40,.60,'sine');tone(t+.008,110,24,.32,.40,'triangle');tone(t+.018,1620,480,.26,.18,'triangle');burst(t+.055,1500,200,.36,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,24,.24,.46,'sine');burst(t+.004,1900,260,.09,.36,offset);
   }else if(beat.power>=4){
    burst(t,4800,720,.075,.44,offset);tone(t+.003,152,32,.20,.46,'sine');tone(t+.014,1240,560,.16,.14,'triangle');
   }else{
    // Crisp high-speed stickman parry/exchange clack & metallic zing!
    burst(t,3800+(beat.frame%5)*260,920,.048,.34,offset);tone(t+.003,180+(beat.actor?35:0),58,.08,.28,'sine');tone(t+.006,1120+(beat.frame%4)*180,580,.07,.10,'triangle');
   }
  }
  if(skill.id==='sig-ngannou-nuclear-punch'){
   if(beat.kind==='straight'){
    // ★ SAITAMA SERIOUS NUCLEAR PUNCH 4-LAYER BLOCKBUSTER SYNTH:
    // 1) Razor sonic whip crack + 2) Deep 129,161-unit seismic sub-bass drop + 3) Metallic shock ring + 4) Delayed roaring wind-cone tail!
    burst(t,5400,620,.12,.54,offset);
    tone(t+.002,178,20,.38,.60,'sine');
    tone(t+.006,92,24,.32,.40,'triangle');
    tone(t+.016,1380,440,.24,.16,'triangle');
    burst(t+.055,1400,190,.36,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    // Secondary octagon mat crater thud at F61!
    tone(t,124,24,.24,.46,'sine');
    burst(t+.004,1900,260,.09,.36,offset);
   }
  }
  if(skill.id.startsWith('sig-')){
   const k=beat.kind;
   if(k==='slam'||k==='trip'){
    tone(t,146,24,.26,.48);burst(t,2400,260,.085,.38,offset);tone(t+.04,70,24,.18,.26);
   }else if(k==='elbow'||k==='knee'||k==='jumpKnee'){
    burst(t,4800,720,.072,.44,offset);tone(t+.003,152,30,.22,.46);tone(t+.014,1480,640,.16,.12,'triangle');
   }else if(k==='choke'||k==='lock'){
    tone(t,92,32,.24,.34);burst(t+.008,1400,360,.08,.22,offset);
   }else if(k==='calf'||k==='low'||k==='front'||k==='oblique'){
    burst(t,4200,980,.055,.36,offset);tone(t+.004,132,42,.14,.32);
   }else if(beat.power>=4){
    burst(t,4400,680,.078,.46,offset);tone(t+.003,140,28,.24,.50);tone(t+.016,960,420,.16,.11,'triangle');
   }
  }
  if(skill.tier===4&&lastBeat(skill,beat)){
    tone(t+.014,group==='bind'?340:225,155,.11,.16,'triangle');
    burst(t+.048,830,330,.095,.16,.17);
   }
   return;
  }
  if(group==='guard'||group==='brace'){
   burst(t,2600,920,.065,.37,offset);tone(t,group==='guard'?460:170,102,.065,.21,'triangle');
   if(group==='brace')burst(t+.037,640,220,.12,.28,.08);
   return;
  }
  const mat=group==='mat',heavy=mat||group==='fall'||group==='rise';
  const k=1+(r-.5)*.15;
  tone(t,(mat?110:heavy?145:190)*k,mat?35:heavy?46:65,.068+power*.018,.27+power*.065);
  burst(t,(mat?1400:beat.kind==='body'?1200:kickKinds.has(beat.kind)?2800:3400)*k,
   mat?220:heavy?530:880,.046+power*.009,.31+power*.055,offset);
  burst(t+.008,mat?430:820,180,.06+power*.012,.21,offset+.03);
  if(skill.id==='one-two'){
   if(beat.hand)tone(t+.006,116,46,.102,.28);
   else burst(t,4100,1450,.030,.20,offset+.04);
  }
  if(skill.id==='knee-strike'){
   tone(t+.006,120,36,.17,.40);
   burst(t+.019,1500,320,.086,.23,offset+.04);
  }else if(snapAccents[skill.id])tone(t+.009,kickKinds.has(beat.kind)?89:104,48,.093,.22);
  if(mat){burst(t+.05,1100,330,.14,.28,.16);tone(t+.055,72,36,.12,.17);}
  if(skill.id==='double-jab'){
   if(lastBeat(skill,beat))tone(t+.004,129,47,.105,.29);
   else burst(t,4400,1650,.026,.21,offset+.04);
  }
  if(skill.id==='dempsey-roll'&&beat.kind==='hook'){
   const end=lastBeat(skill,beat);
   tone(t+.004,beat.hand?118:144,end?34:52,end?.17:.085,end?.39:.23);
   burst(t+.017,4600,1350,end?.093:.046,end?.23:.14,offset+.05);
  }
  if(skill.id==='midnight-bell'&&beat.kind==='upper'){
   tone(t+.004,130,39,.14,.34);
   tone(t+.014,710,701,.33,.14);
   tone(t+.014,1685,1660,.18,.055);
  }
  if(skill.id==='rope-break'){
   if(beat.kind==='straight')burst(t,4250,1610,.026,.22,offset+.04);
   else if(beat.kind==='body')tone(t+.003,112,42,.11,.28);
   else if(beat.kind==='hook'){burst(t,3650,830,.042,.29,offset+.03);tone(t+.005,127,38,.16,.35);}
  }
  if(skill.id==='shovel-hook'||skill.id==='double-level'){
   if(beat.kind==='body')tone(t+.003,116,43,.11,.28);
   else if(beat.kind==='hook'){burst(t,4100,1050,.035,.29,offset+.02);tone(t+.006,134,42,.13,.31);}
   else{burst(t,3200,1000,.035,.24,offset+.02);tone(t+.006,146,48,.15,.32);}
  }
  if(beat.kind==='pound'&&skill.id==='ground-pound'){
   burst(t,beat.hand?2800:2300,600,.032,.21,offset);
   if(power>=4)tone(t+.004,115,38,.15,.34);
  }
  if(mat&&(skill.id==='ground-pound'||skill.base==='wrestling'&&beat.kind==='slam')){
   tone(t,96,32,.21,.43);
   burst(t+.004,2100,420,.043,.32,offset);
  }
  if(beat.kind==='suplex'){
   const idx=skill.beats.indexOf(beat),finalHit=lastBeat(skill,beat);
   // Escalating seismic sub-bass crater booms + sharp slam crack + cosmic supernova harmonic!
   tone(t,finalHit?158:idx===1?134:116,finalHit?22:idx===1?27:32,finalHit?.28:.19,finalHit?.52:idx===1?.43:.35);
   burst(t,finalHit?2600:1900,finalHit?260:340,finalHit?.085:.060,finalHit?.42:.33,offset);
   tone(t+.042,finalHit?74:64,24,finalHit?.20:.13,finalHit?.28:.19);
   if(skill.tier===6&&(idx>=1||finalHit)){
    tone(t+.016,finalHit?980:720,finalHit?420:360,finalHit?.24:.14,finalHit?.13:.08,'triangle');
    if(finalHit)tone(t+.028,1480,740,.22,.07,'sine');
   }
  }
  if(skill.id==='comet-heel'){
   if(beat.kind==='axe'){
    tone(t,128,34,.21,.44);
    burst(t+.004,3200,520,.085,.34,offset+.02);
    tone(t+.016,1240,610,.14,.11,'triangle');
   }else{
    burst(t,3900,1150,.042,.26,offset+.03);
    tone(t+.005,155,58,.085,.24);
   }
  }
  if(skill.id==='phantom-cross'&&beat.kind==='straight'){
   burst(t,4800,980,.065,.42,offset);tone(t+.003,142,32,.24,.48);tone(t+.014,1320,680,.18,.11,'triangle');
  }
  if(skill.id==='titan-powerbomb'&&beat.kind==='slam'){
   tone(t,160,22,.30,.54);burst(t,2400,240,.095,.44,offset);tone(t+.045,76,24,.22,.30);
  }
  if(skill.id==='showtime-kick'&&beat.kind==='leapKick'){
   burst(t,4200,760,.072,.40,offset);tone(t+.004,168,40,.21,.44);tone(t+.012,1180,520,.16,.12,'triangle');
  }
  if(skill.id==='ouroboros-chain'&&(beat.kind==='lock'||beat.kind==='choke')){
   tone(t,92,34,.24,.36);burst(t+.008,1200,320,.08,.24,offset);
  }
  if(skill.id==='eclipse-wheel'&&beat.kind==='spinKick'){
   burst(t,4400,680,.082,.44,offset);tone(t+.003,154,30,.26,.48);tone(t+.015,1460,640,.20,.13,'triangle');
  }
  if(skill.id==='asura-plum'){
   if(beat.kind==='elbow'){tone(t,140,28,.26,.50);burst(t,3400,420,.09,.40,offset);tone(t+.018,620,310,.26,.14,'triangle');}
   else if(beat.kind==='knee'){tone(t+.004,124,38,.18,.40);burst(t+.01,1800,360,.07,.28,offset);}
  }
  // Wave 2 Multi-Layered Bespoke Synth Audio
  if(skill.id==='chronos-liver'){
   if(beat.kind==='body'){tone(t,94,26,.28,.52);burst(t+.004,1600,260,.085,.38,offset);tone(t+.05,58,24,.18,.26);}
   else if(beat.kind==='upper'){burst(t,4900,860,.075,.46,offset);tone(t+.003,164,30,.28,.54);tone(t+.014,1420,620,.24,.15,'triangle');}
  }
  if(skill.id==='valkyrie-thunder'){
   if(beat.kind==='axe'){tone(t,156,24,.30,.56);burst(t,4600,480,.10,.48,offset);tone(t+.016,1360,420,.26,.16,'triangle');tone(t+.048,72,22,.22,.32);}
   else{burst(t,3400,720,.05,.28,offset);tone(t+.004,148,48,.12,.28);}
  }
  if(skill.id==='mirage-knee'){
   if(beat.kind==='jumpKnee'){burst(t,4400,740,.08,.44,offset);tone(t+.003,146,32,.26,.52);tone(t+.016,1280,580,.20,.14,'triangle');}
   else if(beat.kind==='hook'){burst(t,4800,620,.085,.46,offset);tone(t+.003,138,26,.28,.54);tone(t+.02,960,440,.20,.12,'triangle');}
  }
  if(skill.id==='garuda-cartwheel'){
   if(beat.kind==='leapKick'){burst(t,4100,820,.065,.38,offset);tone(t+.004,162,42,.20,.42);}
   else if(beat.kind==='elbow'){burst(t,5200,780,.082,.48,offset);tone(t+.003,150,30,.26,.52);tone(t+.014,1840,740,.26,.16,'triangle');}
  }
  if(skill.id==='iron-wolf-smash'){
   if(beat.kind==='slam'){tone(t,142,24,.28,.52);burst(t,2200,260,.09,.42,offset);}
   else if(beat.kind==='pound'){
    const fin=beat.frame>=95;
    tone(t,fin?164:128,fin?22:36,fin?.32:.16,fin?.56:.36);burst(t,fin?2800:2000,fin?240:420,fin?.095:.055,fin?.46:.28,offset);
    if(fin)tone(t+.042,74,22,.24,.34);
   }
  }
  if(skill.id==='abyss-heelhook'){
   if(beat.kind==='trip'){tone(t,122,30,.22,.44);burst(t,1800,320,.08,.34,offset);}
   else if(beat.kind==='lock'){tone(t,86,28,.28,.44);burst(t+.008,2400,480,.085,.32,offset);tone(t+.016,1680,840,.22,.14,'triangle');}
  }
  // Wave 3 Bespoke Synth Audio
  if(skill.id==='typhoon-gazelle'){
   if(beat.kind==='upper'){burst(t,4200,780,.07,.42,offset);tone(t+.003,146,34,.24,.48);}
   else if(beat.kind==='hook'){burst(t,4900,620,.09,.48,offset);tone(t+.003,156,26,.28,.54);tone(t+.016,1180,540,.22,.14,'triangle');}
  }
  if(skill.id==='colossus-german'&&beat.kind==='slam'){
   const fin=beat.frame>=70;
   tone(t,fin?158:136,fin?22:28,fin?.30:.24,fin?.56:.46);burst(t,fin?2500:2000,fin?240:300,fin?.095:.08,fin?.46:.38,offset);
   if(fin)tone(t+.044,74,22,.22,.32);
  }
  if(skill.id==='phantom-tornado'){
   if(beat.kind==='backfist'){burst(t,4600,820,.07,.42,offset);tone(t+.004,152,38,.20,.44);}
   else if(beat.kind==='spinKick'){burst(t,4800,680,.085,.48,offset);tone(t+.003,160,28,.28,.52);tone(t+.014,1520,680,.22,.15,'triangle');}
  }
  if(skill.id==='leviathan-crucifix'){
   if(beat.kind==='pound'){tone(t,132,34,.18,.42);burst(t,2400,420,.065,.34,offset);}
   else if(beat.kind==='choke'){tone(t,88,28,.28,.42);burst(t+.008,2100,420,.08,.30,offset);tone(t+.016,1420,720,.22,.12,'triangle');}
  }
  if(skill.id==='tempest-question'){
   if(beat.kind==='side'){burst(t,4400,480,.10,.52,offset);tone(t+.002,138,24,.32,.58);tone(t+.016,920,380,.24,.15,'triangle');}
   else if(beat.kind==='high'){burst(t,4700,640,.085,.46,offset);tone(t+.003,158,28,.26,.50);tone(t+.015,1460,620,.20,.14,'triangle');}
   else{burst(t,3500,780,.055,.30,offset);tone(t+.004,144,44,.14,.30);}
  }
  if(skill.id==='indra-tiger-knee'){
   if(beat.kind==='front'){tone(t,114,34,.18,.42);burst(t+.004,1800,360,.06,.30,offset);}
   else if(beat.kind==='straight'){burst(t,4300,720,.07,.44,offset);tone(t+.003,146,34,.22,.48);}
   else if(beat.kind==='elbow'){
    burst(t,5000,620,.09,.48,offset);
    tone(t+.003,154,26,.28,.54);
    tone(t+.015,1620,660,.24,.15,'triangle');
   }
  }
  // Bespoke Tier-6 Fighter Signature Crunchy Audio Synth Layer!
  if(KM_SLUG_IDS_FX.has(skill.id)){
   if(beat.actor==='both'){
    burst(t,5200,480,.13,.58,offset);tone(t+.002,144,19,.38,.64,'sine');tone(t+.012,1480,440,.24,.20,'triangle');
   }else if(beat.power>=5){
    burst(t,6200,520,.14,.60,offset);tone(t+.002,162,16,.46,.66,'sine');tone(t+.008,98,20,.36,.46,'triangle');tone(t+.018,1540,420,.26,.20,'triangle');burst(t+.055,1420,180,.36,.36,offset+.04);
   }else if(beat.slap){
    burst(t,7200,1450,.068,.56,offset);tone(t+.003,142,24,.26,.54,'sine');
   }else if(beat.kind==='koLand'){
    tone(t,112,18,.30,.52,'sine');burst(t+.004,1780,220,.11,.42,offset);
   }else if(beat.power>=4){
    burst(t,4650,620,.09,.50,offset);tone(t+.003,138,24,.26,.54,'sine');
   }else{
    burst(t,3800+(beat.frame%5)*240,860,.052,.36,offset);tone(t+.003,164+(beat.actor?30:0),50,.09,.32,'sine');
   }
  }
  if(MH_SLUG_IDS_FX.has(skill.id)){
   if(beat.actor==='both'){
    burst(t,5500,560,.11,.54,offset);tone(t+.002,162,22,.34,.58,'sine');tone(t+.012,1600,500,.22,.19,'triangle');
   }else if(beat.power>=5){
    burst(t,6000,580,.13,.58,offset);tone(t+.002,184,18,.42,.62,'sine');tone(t+.008,110,24,.34,.42,'triangle');tone(t+.018,1660,480,.26,.19,'triangle');burst(t+.055,1480,200,.34,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,22,.26,.48,'sine');burst(t+.004,1920,250,.10,.38,offset);
   }else if(beat.power>=4){
    burst(t,4950,680,.085,.48,offset);tone(t+.003,154,28,.24,.50,'sine');
   }else{
    burst(t,3950+(beat.frame%5)*250,900,.048,.34,offset);tone(t+.003,180+(beat.actor?34:0),56,.08,.30,'sine');
   }
  }
  if(skill.id==='duel-top-mcg-easytoon-slugfest'){
   if(beat.frame===64){
    burst(t,4200,520,.10,.50,offset);tone(t+.002,135,28,.30,.56,'sine');
   }else if(beat.frame===104){
    burst(t,5200,720,.09,.48,offset);tone(t+.003,190,46,.22,.46,'triangle');
   }else if(beat.frame===184){
    burst(t,5600,580,.11,.54,offset);tone(t+.002,168,24,.32,.56,'sine');tone(t+.012,1540,520,.20,.18,'triangle');
   }else if(beat.frame===312){
    burst(t,5900,590,.13,.58,offset);tone(t+.002,186,18,.42,.62,'sine');tone(t+.008,112,24,.34,.42,'triangle');tone(t+.018,1640,480,.26,.19,'triangle');burst(t+.055,1480,200,.34,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,22,.26,.48,'sine');burst(t+.004,1920,250,.10,.38,offset);
   }else if(beat.power>=4){
    burst(t,4900,700,.08,.46,offset);tone(t+.003,156,30,.22,.48,'sine');
   }else{
    burst(t,3900+(beat.frame%5)*260,920,.048,.34,offset);tone(t+.003,182+(beat.actor?36:0),56,.08,.30,'sine');
   }
  }
  if(skill.id==='duel-asp-gane-stickman-overdrive'){
   if(beat.frame===198){
    // Act 3 Mutual Heavyweight Cross-Counter Clash metallic shockwave explosion!
    burst(t,5200,540,.11,.52,offset);tone(t+.002,165,24,.32,.56,'sine');tone(t+.012,1580,520,.22,.18,'triangle');
   }else if(beat.frame===411){
    // Act 5 Space-Shattering Electric Cyan Overdrive Finisher!
    burst(t,5600,600,.12,.56,offset);tone(t+.002,182,20,.40,.60,'sine');tone(t+.008,110,24,.32,.40,'triangle');tone(t+.018,1620,480,.26,.18,'triangle');burst(t+.055,1500,200,.36,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    tone(t,124,24,.24,.46,'sine');burst(t+.004,1900,260,.09,.36,offset);
   }else if(beat.power>=4){
    burst(t,4800,720,.075,.44,offset);tone(t+.003,152,32,.20,.46,'sine');tone(t+.014,1240,560,.16,.14,'triangle');
   }else{
    // Crisp high-speed stickman parry/exchange clack & metallic zing!
    burst(t,3800+(beat.frame%5)*260,920,.048,.34,offset);tone(t+.003,180+(beat.actor?35:0),58,.08,.28,'sine');tone(t+.006,1120+(beat.frame%4)*180,580,.07,.10,'triangle');
   }
  }
  if(skill.id==='sig-ngannou-nuclear-punch'){
   if(beat.kind==='straight'){
    // ★ SAITAMA SERIOUS NUCLEAR PUNCH 4-LAYER BLOCKBUSTER SYNTH:
    // 1) Razor sonic whip crack + 2) Deep 129,161-unit seismic sub-bass drop + 3) Metallic shock ring + 4) Delayed roaring wind-cone tail!
    burst(t,5400,620,.12,.54,offset);
    tone(t+.002,178,20,.38,.60,'sine');
    tone(t+.006,92,24,.32,.40,'triangle');
    tone(t+.016,1380,440,.24,.16,'triangle');
    burst(t+.055,1400,190,.36,.34,offset+.04);
   }else if(beat.kind==='koLand'){
    // Secondary octagon mat crater thud at F61!
    tone(t,124,24,.24,.46,'sine');
    burst(t+.004,1900,260,.09,.36,offset);
   }
  }
  if(skill.id.startsWith('sig-')){
   const k=beat.kind;
   if(k==='slam'||k==='trip'){
    tone(t,146,24,.26,.48);burst(t,2400,260,.085,.38,offset);tone(t+.04,70,24,.18,.26);
   }else if(k==='elbow'||k==='knee'||k==='jumpKnee'){
    burst(t,4800,720,.072,.44,offset);tone(t+.003,152,30,.22,.46);tone(t+.014,1480,640,.16,.12,'triangle');
   }else if(k==='choke'||k==='lock'){
    tone(t,92,32,.24,.34);burst(t+.008,1400,360,.08,.22,offset);
   }else if(k==='calf'||k==='low'||k==='front'||k==='oblique'){
    burst(t,4200,980,.055,.36,offset);tone(t+.004,132,42,.14,.32);
   }else if(beat.power>=4){
    burst(t,4400,680,.078,.46,offset);tone(t+.003,140,28,.24,.50);tone(t+.016,960,420,.16,.11,'triangle');
   }
  }
  if(skill.tier===4&&lastBeat(skill,beat)){
   const freq={boxing:740,wrestling:176,freestyle:890,jiujitsu:510,kickboxing:1120,muaythai:620}[skill.base]||700;
   tone(t+.023,freq,freq*.52,.103,.095,'triangle');
   burst(t+.049,2100,610,.102,.13,.09);
  }
 }
 function stop(){
  if(!context)return;
  for(const node of voices){try{node.stop();}catch{/* already ended */}}
  voices.clear();
 }
 return {unlock,hit,stop};
}

// Isolated ultra-impact FX & seismic camera for Gorilla vs Tyson slam (tyson-silverback-fight F488..F506 ONLY).
// Guaranteed zero camera offset and zero pixels drawn for f < 488 or f > 506 (and camera reaches exact 0 by F506).
const SLAM_PAL=['#5b232d','#d9483b','#ffae42','#fff3c4'];
export function duelSlamCamera(f){
 if(f<488||f>=506)return {zoom:0,dx:0,dy:0};
 // F488..F494: sky-apex anticipation pull-up + subtle tightening right before the whip-down!
 if(f<495){
  const u=clamp((f-488)/5,0,1),peak=f<=492?u:1-(f-492)/3;
  return {zoom:.055*peak,dx:0,dy:-Math.round(3.5*peak)};
 }
 // F495..F505: monstrous seismic crater slam punch decaying cleanly to exact 0 by F506!
 const dt=f-495,release=1-clamp(dt/11,0,1),shake=release**1.75;
 return {
  zoom:.185*release,
  dx:Math.round(-4.6*Math.cos(dt*1.58)*shake),
  dy:Math.round(7.4*Math.cos(dt*1.16)*shake)
 };
}
export function drawDuelSlamFX(ctx,layer,f,scene,sample){
 if(f<488||f>506)return;
 const seed=495331;
 const age=f-495;
 const t=scene.poses[1];
 // Crater epicenter anchored between Tyson's slammed upper torso and head on F495!
 const cx=f>=495?89:(t.head[0]+t.hip[0])*.5;
 ctx.save();
 // 1. Sweeping crimson-gold downward whip-arc ribbon + speed lances along Tyson's plunging head & hip (F490..F496)
 if(layer==='back'&&f>=490&&f<=496&&sample){
  const headTrail=[],hipTrail=[];
  for(let k=Math.max(488,f-5);k<=f;k++){
   const sc=k===f?scene:sample(k);
   headTrail.push(sc.poses[1].head);
   hipTrail.push(sc.poses[1].hip);
  }
  const fade=f<=495?.94:.40;
  ctx.globalAlpha=fade;
  ribbon(ctx,headTrail,f===495?6.6:5.2,SLAM_PAL,140);
  ctx.globalAlpha=fade*.68;
  ribbon(ctx,hipTrail,f===495?5.0:3.8,SLAM_PAL,110);
  if(headTrail.length>=2){
   const a=headTrail[0],b=headTrail.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(len>10){
    const ang=Math.atan2(dy,dx),nx=-dy/len,ny=dx/len;
    ctx.globalAlpha=fade;
    lance(ctx,a[0]+nx*6,a[1]+ny*6,ang,len*1.08,2.6,SLAM_PAL[2]);
    lance(ctx,a[0]-nx*6,a[1]-ny*6,ang,len*.95,2.0,SLAM_PAL[3]);
   }
  }
 }
 if(age<0){ctx.restore();return;}
 // 2. BACK LAYER (F495..F506, age 0..11): triple shock rings, air-blast wings, crater cracks & twin dust billows!
 const maxT=11;
 if(layer==='back'&&age<=maxT){
  const norm=age/maxT,fade=1-norm;
  const reach=88*(1-(1-norm)**2.2);
  ctx.globalAlpha=fade*.96;
  floorWake(ctx,cx,age,5.0,SLAM_PAL);
  matCloud(ctx,cx,140,age,3.0,seed,1);
  matCloud(ctx,cx,140,age,2.6,seed+37,-1);
  // Triple expanding canvas shockwave rings
  const bank=3.2+Math.sin(norm*Math.PI)*3.4;
  arc(ctx,cx,139.2,13+reach,bank,0,TAU,SLAM_PAL[2],age<4?2:1);
  if(age<9)arc(ctx,cx,138.4,20+reach*1.12,bank+2.0,0,TAU,SLAM_PAL[1],age<4?2:1);
  if(age<7)arc(ctx,cx,139.5,9+reach*.68,bank*.75,0,TAU,SLAM_PAL[3],age<3?2:1);
  // Low explosive ground-skimming air-blast shock flares (punchy 4-frame burst F495..F498, zero lingering sticks!)
  if(age<4){
   const wf=1-age/4;
   ctx.globalAlpha=.92*wf;
   for(const sign of [-1,1]){
    const edge=cx+sign*(10+age*11),len=(42-age*5)*wf;
    lance(ctx,edge,139.5,sign===1?-.14:Math.PI+.14,len,3.8*wf,SLAM_PAL[1]);
    lance(ctx,edge,139.0,sign===1?-.19:Math.PI+.19,len*.78,2.2*wf,SLAM_PAL[3]);
    // Low sweeping dust-curl wave crest right off the canvas!
    arc(ctx,cx+sign*(20+age*9),137-age*1.2,11+age*3.5,6.5+age*1.4,sign===1?-Math.PI*.72:-Math.PI*.96,sign===1?-.05:-Math.PI*.28,age<2?SLAM_PAL[3]:DUST[2],age<2?2:1);
   }
  }
  // Jagged canvas crater fissures radiating outward!
  ctx.globalAlpha=fade*.95;
  for(const sign of [-1,1]){
   const crLen=52*Math.min(1,(age+1)/2.5);
   const pts=[[cx+sign*4,140],[cx+sign*(4+crLen*.34),139],[cx+sign*(4+crLen*.64),140.9],[cx+sign*(4+crLen),139.5]];
   for(let k=1;k<pts.length;k++)line(ctx,...pts[k-1],...pts[k],age<4?SLAM_PAL[3]:SLAM_PAL[2],age<3?2:1);
  }
  // Secondary dust puff & micro-ring when Tyson thuds back onto the canvas from his bounce at F500!
  const bAge=f-500;
  if(bAge>=0&&bAge<=6){
   ctx.globalAlpha=(1-bAge/6)*.78;
   matCloud(ctx,cx+4,140,bAge,1.5,seed+99,1);
   matCloud(ctx,cx-4,140,bAge,1.3,seed+131,-1);
   arc(ctx,cx,139.6,10+bAge*5.8,2.2+bAge*.3,0,TAU,DUST[2],1);
  }
 }
 // 3. FRONT LAYER (F495..F506, age 0..11): blinding crater starburst, 18 radial speed lances & 28 ballistic debris/sparks!
 if(layer==='front'&&age<=maxT){
  const fade=1-age/maxT;
  // 3-frame intense starburst core right where Tyson's back & head hit the canvas!
  if(age<3){
   const bf=1-age/3,coreR=28;
   ctx.globalAlpha=bf;
   lance(ctx,cx-coreR*bf,138,0,coreR*2*bf,3.8*bf,SLAM_PAL[3]);
   lance(ctx,cx,138-coreR*.82*bf,Math.PI/2,coreR*1.15*bf,3.0*bf,SLAM_PAL[3]);
   if(age<2){
    pixel(ctx,cx-2,136,SLAM_PAL[3],4);
    arc(ctx,cx,138.5,10+age*7,4+age*2.2,Math.PI,TAU,SLAM_PAL[3],2);
   }
  }
  // 18 directional radial impact speed lances erupting from the crater
  if(age<7){
   ctx.globalAlpha=(1-age/7)**.75;
   for(let j=0;j<18;j++){
    const a=Math.PI+(.04+((j+.2+noise(seed,j)*.5)/18)*.92)*Math.PI;
    const sz=7.5+noise(seed,j+47)*5.5;
    const r=6+age*(2.4+noise(seed,j+21)*2.3);
    const sx=cx+Math.cos(a)*r,sy=139+Math.sin(a)*r*.76;
    lance(ctx,sx,sy,a,sz*(1-age/8),(age<2?2.4:1.6)*(1-age/8),j%3===0?SLAM_PAL[3]:j%2?SLAM_PAL[2]:SLAM_PAL[1]);
   }
  }
  // 28 ballistic debris chunks, canvas splinters & hot sparks obeying gravity and clearing by F506!
  for(let j=0;j<28;j++){
   const r=k=>noise(seed+j*19,k),delay=j%5===0?1:0,t0=age-delay;
   if(t0<0||t0>10)continue;
   const a=Math.PI+(.05+r(0)*.90)*Math.PI;
   const spd=2.4+r(1)*5.4;
   const vx=Math.cos(a)*spd,vy=Math.sin(a)*spd-1.6;
   const px=cx+vx*t0,py=138+vy*t0+.25*t0*t0;
   if(py>143)continue;
   ctx.globalAlpha=clamp(fade*1.15,0,1);
   if(j%3===0){
    const sz=t0<5?3:2;
    pixel(ctx,px,py,j%6===0?DUST[3]:DUST[1],sz);
    pixel(ctx,px,py,SLAM_PAL[2],1);
   }else{
    const tailX=cx+vx*Math.max(0,t0-1.1),tailY=138+vy*Math.max(0,t0-1.1)+.25*Math.max(0,t0-1.1)**2;
    line(ctx,tailX,tailY,px,py,j%2?SLAM_PAL[3]:SLAM_PAL[2],j%4===0?2:1);
   }
  }
 }
 ctx.restore();
}
