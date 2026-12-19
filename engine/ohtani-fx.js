// Local-space paint shared by the game and transparent sprite exports.
import {ramp,batPoint,GROUND} from './ohtani-motion.js?v=20261219_224021_gemini';
const clamp=x=>Math.min(1,Math.max(0,x));
const TAU=Math.PI*2;
const random=i=>{const h=Math.sin(i*74.231+9.1)*5013.554;return h-Math.floor(h);};

export function glow(c,x,y,rx,ry,tint,opacity=1,tilt=0) {
  if(opacity<=0 || rx<=0 || ry<=0)return;
  c.save();c.globalAlpha*=clamp(opacity);c.translate(x,y);c.rotate(tilt);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,tint+'ff');g.addColorStop(.26,tint+'6b');g.addColorStop(.61,tint+'21');g.addColorStop(1,tint+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function stroke(c,pts,col,width,alpha){
  c.save();c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.lineWidth=width;c.globalAlpha*=alpha;
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
  c.stroke();c.restore();
}
function shard(c,x,y,x2,y2,width,color,alpha){
  const d= Math.hypot(x2-x,y2-y)||.01;
  const a=width*(y2-y)/d,b=width*(x-x2)/d;
  c.save();c.globalAlpha*=alpha;c.fillStyle=color;
  c.beginPath();c.moveTo(x+a,y+b);c.lineTo(x2,y2);c.lineTo(x-a,y-b);
  c.lineTo(x-(x2-x)*.2,y-(y2-y)*.2);c.closePath();c.fill();c.restore();
}
function ribbon(c,samples,start,end,wide,opacity,color){
  const a=samples.slice(start,end);
  if(a.length<2)return;
  const top=[],bottom=[];
  for(let i=0;i<a.length;i++){
    const {p,q}=a[i],w=wide*Math.pow((i+1)/a.length,.8);
    top.push(p.onBat(q+w*.4));bottom.push(p.onBat(q-w*.6));
  }
  const [x,y]=top[0],[l,h]=top.at(-1);
  const g=c.createLinearGradient(x,y,l,h);
  g.addColorStop(0,color+'0a');g.addColorStop(.46,color+'7e');g.addColorStop(1,color+'ef');
  c.save();c.fillStyle=g;c.globalAlpha*=opacity;
  c.beginPath();c.moveTo(x,y);
  for(const [u,v] of top.concat(bottom.reverse()))c.lineTo(u,v);
  c.closePath();c.fill();c.restore();
}

function trail(c,m,front){
  const f=m.phase,opening=m.reply==='guard';
  const w=ramp(f,-9,-3)*(1-ramp(f,4,13));
  if(!w)return;
  const at=u=>{
    const pose=m.at(u),onBat=q=>batPoint(pose,q);
    return {onBat,barrel:[...onBat(37.6),pose.ohtani.axis[2]*39+pose.ohtani.z[0]]};
  };
  const p=at(f);
  const length=Math.min(m.history??Infinity,opening?4.7:5.9);
  if(length<.04)return;
  const a=Array.from({length:43},(_,i)=>{
    const p=at(f-length*(1-i/42));
    return {p,q:36.5};
  });
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=w*(opening?.78:1);
  if(!front){
    ribbon(c,a,0,43,21,.55,'#096bfd');
    ribbon(c,a,8,43,11,.92,'#29bdf4');
    ribbon(c,a,17,43,5,.95,'#adf8ff');
    for(const [offset,ink,width,opacity,cut] of [[40,'#218dff',2.7,.48,0],[39.8,'#8ddfff',.42,.96,5],[37.8,'#f8ffff',1.1,1,8],[33.5,'#cdfaff',.42,.9,15],[24,'#227afa',1,.64,12],[23.3,'#80dcff',.25,.9,29]]){
      stroke(c,a.slice(cut).map(a=>a.p.onBat(offset)),ink,width,opacity);
    }
    // Separately exposed previous cels of the aluminum barrel.
    for(const [i,alpha] of [[10,.14],[19,.22],[27,.31],[34,.40]]){
      const b=a[i].p;
      stroke(c,[b.onBat(6),b.onBat(36.5)],'#5ac3fe',1.45,alpha);
      stroke(c,[b.onBat(23),b.onBat(36.5)],'#affbff',2.8,alpha);
    }
    for(let i=0;i<17;i++){
      const u=Math.floor(4+random(i)*29);
      const k=18+random(i+34)*27;
      stroke(c,a.slice(u,u+4+Math.floor(random(i+62)*11)).map(a=>a.p.onBat(k)),i%5?'#a0f5ff':'#ffdda0',.08+random(i+26)*.24,.68);
    }
  }else if(f<=4.8){
    // Restrict foreground sheen to the part of the swing in front of the body.
    for(const [q,color,width]of [[34.8,'#d4fcff',.37],[37.5,'#ffffff',.61],[29,'#80efff',.27]]){
      const pts=a.slice(28).filter(a=>a.p.barrel[2]>4).map(a=>a.p.onBat(q));
      if(pts.length>1)stroke(c,pts,color,width,.71);
    }
    glow(c,p.barrel[0],p.barrel[1],8.4,7.5,'#3abfff',.51);
  }
  c.restore();
}

function chalk(c,m){
  const t=m.phase;
  for(const [i,birth,dir]of [[1,-10,1],[0,-5,-1]]){
    const age=t-birth;
    if(age<0||age>32)continue;
    const [x,y]=m.at(birth).soles[i](5,2.4);
    c.save();
    for(let j=0;j<32;j++){
      const r=random(j+31*i),v=random(j+120),life=10+22*random(j+34);
      const u=clamp(age/life);
      if(u===1)continue;
      const X=x+dir*((2*r-1)*4+(1-(1-u)**2)*(7+25*v));
      const Y=y-Math.sin(Math.PI*u)*(1.7+r*r*9);
      if(j<12)glow(c,X,Y,4+6*u,1.8+4*u,'#95c2ec',.24*(1-u));
      else shard(c,X,Y,X+dir*1.2*(1-u),Y-.7,.12+.27*r,'#aaddff',.87*(1-u));
    }
    c.restore();
  }
}

function flash(c,{t:dt,aim:[x,y],reply,style,strength=1}){
  if(dt<0||dt>24||reply==='evade')return;
  const opening=reply==='guard';
  const k=(opening?.28:style==='short'?.46:style==='drive'?.5:.60)*strength;
  c.save();c.globalCompositeOperation='screen';
  const tilt=style==='lift'?-.32:-.06;
  c.translate(x,y);c.rotate(tilt);c.scale(-1,1);c.translate(-x,-y);
  const heat=Math.exp(-dt*.18);
  const cold=opening?'#58c6ff':'#ff9829';
  glow(c,x,y,64*k,44*k,cold,heat*.71);glow(c,x,y,29*k,20*k,'#fff8c4',heat);
  glow(c,x,y,78*k,.97+1.8*heat,'#fff2bb',heat,-.1);
  if(dt<10){
    const fade=1-dt/10;
    for(let i=0;i<13;i++){
      const a=TAU*i/13+.28*random(i);
      const span=(i%3===0?48:24)*(.45+.55*random(i+10))*k*fade;
      shard(c,x,y,x+Math.cos(a)*span,y+Math.sin(a)*span,fade*(i%2?1:2.4),'#fffeda',fade);
    }
    c.save();c.translate(x,y);c.rotate(-.29);c.scale(.64,1);
    c.strokeStyle='#ffefb3';c.lineWidth=fade*1.4;c.globalAlpha=fade*.8;c.beginPath();
    c.arc(0,0,(7+dt*3.5)*k,.2,TAU-.8);c.stroke();c.restore();
  }
  // Unequal shards peel off along the initial outgoing direction.
  for(let i=0;i<(opening?15:42);i++){
    const n=dt-.3-2*random(i+4),life=6+18*random(i+101);
    if(n<0||n>=life)continue;
    const u=n/life,a=i%4?Math.PI-.9+2*random(i+63):TAU*random(i+52);
    const r=k*(6+(1-(1-u)**2)*(18+random(i+23)*65));
    const X=x+r*Math.cos(a),Y=y+r*Math.sin(a)+u*u*10;
    const depth=-(X-x)*Math.sin(tilt)+(Y-y)*Math.cos(tilt);
    if(y+depth>GROUND-2)continue;
    const len=(1-u)*(1.3+random(i+15)*9);
    shard(c,X,Y,X-len*Math.cos(a),Y-len*Math.sin(a),.14+.4*random(i+26),i%3===0?'#f8fff8':i%5===0?'#79d4ff':cold,1-u);
    if(i%5===0)glow(c,X,Y,2.6,2.6,cold,(1-u)*.8);
  }
  c.restore();
}

function driveTrail(c,m){
  const f=m.phase,k=ramp(f,-5,-1)*(1-ramp(f,2,9));
  if(!k)return;
  const path=Array.from({length:18},(_,i)=>m.at(f-3.9*(1-i/17)).hands[0]);
  const [x,y]=path[0],[X,Y]=path.at(-1);
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=k;
  const g=c.createLinearGradient(x,y,X,Y);
  g.addColorStop(0,'#1744ff00');g.addColorStop(.6,'#1caeffa0');g.addColorStop(1,'#c8fffffa');
  c.fillStyle=g;c.beginPath();c.moveTo(x,y);
  path.forEach(([u,v],i)=>c.lineTo(u,v-i*.32));
  path.slice().reverse().forEach(([u,v],i)=>c.lineTo(u,v+(17-i)*.32));c.fill();
  for(const h of [-4,3,4.5])stroke(c,path.slice(h>0?4:0).map(([x,y])=>[x,y+h]),h===3?'#fbfcff':'#88eaff',h>0?.62:.32,.86);
  c.restore();
}
export function ohtaniBack(c,m){
  if(!m.skipChalk)chalk(c,m);
  if(m.style==='drive')driveTrail(c,m);else trail(c,m,false);
}
export function ohtaniFront(c,m){
  if(m.style!=='drive')trail(c,m,true);
  flash(c,m);
}
export function ohtaniBoost(poses,{t,reply}){
  if(Math.abs(t)>1||reply==='evade')return poses;
  const a=poses[0],boost=(t===0?1:.54)*(reply==='guard'?.64:1);
  return [{...a,ohtani:{...a.ohtani,boost}},...poses.slice(1)];
}
