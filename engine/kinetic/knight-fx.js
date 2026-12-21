// Every vertex is sampled from the actual pose on the current clock. No
// screen-space preset crescents, random particles or playback-order caches.
import {glow} from '../ohtani-fx.js?v=20261221_092647_codex';
import {ramp} from '../ohtani-motion.js?v=20261221_092647_codex';
import {rushWarp} from '../rush-impact.js?v=20261221_092647_codex';
import {poleContact} from './knight-halberd-motion.js?v=20261221_092647_codex';
import {shieldContact} from './knight-shield-motion.js?v=20261221_092647_codex';
import {blocks,strikes,boardHits,boardStops,actionLayout as layout} from './knight-score.js?v=20261221_092647_codex';
import {mix,dist,clamp} from '../build.js?v=20261221_092647_codex';

const tau=2*Math.PI,ground=layout.pivot[1];
const rand=i=>{const z=Math.sin(75.817*i+9.13)*4124.962;return z-Math.floor(z)};
const on=(p,t)=>mix(p.blade.guard,p.blade.point,t);
export function contact(p,e){
  if(p.pole){
    const tip=poleContact(p.pole,e.kind);
    if(tip)return tip;
  }
  if(p.shield){
    const q=shieldContact(p.shield,e.kind);
    if(q)return q;
  }
  if(e.kind==='ground')return [p.hip[0]-27,ground];
  if(e.kind==='chest')return [p.shoulders[1][0]+5,p.shoulders[1][1]+(p.pole?1:9)];
  if(e.kind==='avoid')return [p.head[0]+42,p.head[1]-35];
  if(e.kind==='pommel')return p.blade.pommel;
  return on(p,blocks.has(e.kind)?.46:['thrust','stop'].includes(e.kind)?.995:e.kind==='draw'?.58:.83);
}
const swipe=new Set(['cut','heavy','sweep','rise','low','draw','parry']);
export function cue(s,f,at,opt){
  const events=s.events.map((e,i)=>({...e,t:f-e.frame,index:i,aim:contact(at(e.frame),e)}));
  const beat=events.findLast(e=>e.t>=0&&e.t<=23&&e.kind!=='avoid');
  const recent=events.find(e=>e.t>=-9&&e.t<=13&&e.kind!=='ground');
  const strike=beat&&!(strikes.has(beat.kind)&&opt.reply==='evade')?beat:null;
  const shield=beat&&(blocks.has(beat.kind)||beat.kind==='chest'||opt.reply==='guard');
  return {s,f,at,opt,events,beat:strike,recent,shield};
}
function line(c,pts,tint,width,alpha=1){
  if(pts.length<2||alpha<=0)return;
  c.save();c.globalAlpha*=alpha;c.strokeStyle=tint;c.lineWidth=width;c.beginPath();
  c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);c.stroke();c.restore();
}
function chip(c,x,y,dx,dy,col,w,a){
  const n=Math.hypot(dx,dy)||1;
  c.save();c.fillStyle=col;c.globalAlpha*=clamp(a,0,1);c.beginPath();
  c.moveTo(x,y);c.lineTo(x-dx*.27+dy*w/n,y-dy*.27-dx*w/n);
  c.lineTo(x-dx,y-dy);c.lineTo(x-dx*.36-dy*w/n,y-dy*.36+dx*w/n);
  c.fill();c.restore();
}
// The axe arc, beak arc and spike are different swept surfaces. Stop at
// the first reversal, including the short rebound after a hard block.
function poleTrail(c,m,e){
  const {f,at}=m;
  const hooked=['hook','drag','pick'].includes(e.kind);
  const slash=swipe.has(e.kind)||hooked;
  const alpha=ramp(e.t,-10,-4)*(1-ramp(e.t,4,12));
  if(!alpha||!slash&&e.kind!=='bar')return;
  const path=[],amount=e.kind==='heavy'||e.kind==='pick'?7.5:5.5;
  let len=0,prior;
  for(let i=0;i<=30;i++){
    const p=at(f-amount*i/30).pole;
    const a=poleContact(p,e.kind);
    if(i){
      const b=path[i-1].a,delta=[b[0]-a[0],b[1]-a[1]];
      if(prior&&delta[0]*prior[0]+delta[1]*prior[1]<-.01)break;
      if(Math.hypot(...delta)>.05)prior=delta;
      len+=Math.hypot(...delta);
    }
    path.push({a,p});
  }
  if(len<4||path.length<3)return;
  const pale=hooked?'#ffe3a8':'#a9eeff',core=hooked?'#ff8732':'#2994ef';
  c.save();c.globalCompositeOperation='screen';c.lineJoin='round';
  c.globalAlpha*=alpha*Math.min(1,len/38);
  for(let i=path.length-1;i>0;i--){
    const next=path[i],last=path[i-1],w=1-i/path.length;
    for(const [size,col,brightness] of [[.28,core,.24],[.14,pale,.37],[.025,'#eeeeff',.81]]){
      const q=mix(next.a,next.p.butt,size*w),r=mix(last.a,last.p.butt,size*w);
      c.save();c.globalAlpha*=brightness*w;c.fillStyle=col;c.beginPath();
      c.moveTo(...next.a);c.lineTo(...last.a);c.lineTo(...r);c.lineTo(...q);
      c.closePath();c.fill();c.restore();
    }
    if(i%8===3&&slash){
      line(c,[next.p.heel,next.p.edge,next.p.toe],pale,1.4,w*.68);
      line(c,[mix(next.p.butt,next.p.socket,.57),next.p.point],pale,1.35,w*.52);
    }
  }
  for(const [which,width,opacity] of [['a',2.3,.86],['point',1,.4],['heel',1,.3],['toe',1,.42]]){
    line(c,path.map(u=>which==='a'?u.a:u.p[which]),which==='a'?pale:core,width,opacity);
  }
  for(let i=0;i<14;i++){
    const first=Math.floor(rand(i)*path.length*.6),slip=.02+rand(i+13)*.27;
    line(c,path.slice(first,first+8).map(q=>mix(q.a,q.p.butt,slip)),i%4?pale:'#ffffff',i%3?.8:1.4,.22+.51*rand(i+8));
  }
  glow(c,...path[0].a,23,14,pale,.49);
  c.restore();
}
function bladeTrail(c,m){
  const {recent:e,at,f,opt}=m;
  if(!e||e.kind==='avoid'||e.kind==='chest'||e.kind==='bind'||e.kind==='break'||e.kind==='block'||boardHits.has(e.kind)||boardStops.has(e.kind))return;
  if(m.s.kit==='halberd'&&!['stop','thrust','pommel'].includes(e.kind))return poleTrail(c,m,e);
  if(m.s.action==='set')return;
  const w=ramp(e.t,-9,-3)*(1-ramp(e.t,3,12));
  if(!w)return;
  const span=opt.reply==='guard'?4.4:6.6;
  const point=e.kind==='pommel'?p=>p.blade.pommel:p=>p.blade.point;
  const samples=[at(f)];
  let last=point(samples[0]),vel=null,path=0;
  for(let i=1;i<=32;i++){
    const p=at(f-i*span/32),q=point(p),d=[last[0]-q[0],last[1]-q[1]];
    if(vel&&d[0]*vel[0]+d[1]*vel[1]<-.002)break;
    samples.push(p);path+=dist(last,q);last=q;
    if(Math.hypot(...d)>.02)vel=d;
  }
  if(samples.length<3||path<2)return;
  const length=samples.length;
  const warm=e.kind==='heavy',base=warm?'#4373fa':'#1162dd',light=warm?'#a9dfff':'#66edff';
  c.save();c.globalCompositeOperation='screen';c.lineJoin='round';
  c.globalAlpha*=w*Math.min(1,path/36);
  if(!swipe.has(e.kind)){
    const x=point(samples[0]),start=point(samples.at(-1));
    for(let i=-5;i<=5;i++){
      const a=i*(2+rand(i)*1.4),b=rand(i+90);
      const v=mix(x,start,.51+b*.49);v[1]+=a;
      chip(c,x[0]-Math.abs(a)*.9,x[1]+a*.32,x[0]-v[0]+16,x[1]-v[1],i%3?light:'#ffffff',i%2?.8:1.8,.55);
    }
    glow(c,...x,40,5,light,.67);
  }
  if(swipe.has(e.kind)){
    for(let k=length-1;k>=1;k--){
      const u=1-k/length,p=samples[k],q=samples[k-1];
      for(const [r,width,ink,a] of [[1.04,.63,base,.35],[1,.38,light,.44],[.988,.12,'#c3f8ff',.65],[1.01,.039,'#ffffff',1]]){
        const cut=r-width*(.1+.9*u);
        c.fillStyle=ink;c.save();c.globalAlpha*=a*u**.74;c.beginPath();
        c.moveTo(...on(p,r));c.lineTo(...on(q,r));c.lineTo(...on(q,cut));c.lineTo(...on(p,cut));c.fill();c.restore();
      }
      if(k%6===1){
        line(c,[on(p,.03),on(p,.99)],light,3,u*.39);
        line(c,[on(p,.39),on(p,.98)],'#fbfeff',1,u*.48);
      }
    }
    for(let k=0;k<19;k++){
      const r=.59+.47*rand(k+1),i=Math.floor(rand(k+9)*length*.65);
      line(c,samples.slice(i,i+6+Math.floor(rand(k)*19)).map(p=>on(p,r)),k%5?light:'#fff0c4',k%3?.63:1.2,.31+.5*rand(k+6));
    }
    line(c,samples.map(p=>on(p,1)),light,2,.72);
    line(c,samples.slice(0,Math.ceil(length*.8)).map(p=>on(p,.985)),'#ffffff',1.45,.95);
  }
  c.restore();
}

function dust(c,x,y,t,n,v,dir){
  if(t<0||t>=26)return;
  for(let i=0;i<n;i++){
    const age=t-rand(i+70)*3,life=9+16*rand(i+1);if(age<0||age>=life)continue;
    const u=age/life,r=rand(i*7+4),sgn=dir||(i%2?1:-1);
    const a=x+sgn*(v*(.18+r)*(1-(1-u)**3)+6*rand(i+5)),b=y-1-(3+11*rand(i+24))*Math.sin(Math.PI*u*.82);
    const w=(1-u)*(2+rand(i-2)*7);
    c.save();c.globalAlpha=.48*(1-u);c.fillStyle=i%3?'#c3ac93':'#8894ac';
    c.fillRect(Math.round(a-w*.6),Math.round(b),Math.ceil(w*1.2),Math.ceil(w*.53));c.restore();
    if(i%4===0)chip(c,a,b-4-u*6,sgn*w,-2,'#ffe3b3',1,1-u);
  }
}
function shieldTrail(c,{at,recent:e,f}){
  if(!e||!(boardHits.has(e.kind)||e.kind==='deflect'))return;
  const ram=e.kind==='ram',w=ramp(e.t,-9,-3)*(1-ramp(e.t,0,5));
  if(!w)return;
  const edge=at(f).shield,history=[edge];
  for(let i=1;i<=14;i++){
    const q=at(f-i*(ram?.46:.32)).shield,last=history.at(-1);
    if(i>1&&(last.center[0]-q.center[0])*(edge.center[0]-last.center[0])+
      (last.center[1]-q.center[1])*(edge.center[1]-last.center[1])<0)break;
    history.push(q);
  }
  const power=w*Math.min(1,dist(edge.center,history.at(-1).center)/35);
  c.save();c.globalCompositeOperation='screen';c.globalAlpha*=power;
  for(const k of [0,1,4,7,9,12]){
    const pts=history.map(b=>b.rim[k]);
    line(c,pts,'#71caff',2.3,.25);line(c,pts.slice(0,10),'#f0fcff',.95,.83);
  }
  if(ram)for(let i=0;i<20;i++){
    const end=history[Math.floor(rand(i+40)*history.length*.56)].center;
    const h=rand(i+90)*145-70;
    chip(c,end[0]-27-rand(i)*112,end[1]+h,18+rand(i+8)*83,-1.6,
      i%4?'#a0dfff':'#ffdda7',i%3?.8:1.55,.19+.62*rand(i+10));
  }
  c.restore();
}
export function wake(c,m,ghost){
  const {f,s,at,recent:e,opt}=m;
  if(!opt.fx)return;
  const dash=['rush','charge','ram'].includes(s.action||s.id);
  const ram=s.action==='ram';
  const hot=ram?f>=18&&f<29:dash&&f>=8&&f<47;
  if(opt.impact!==false){
    if(hot||e&&strikes.has(e.kind)&&e.t>=-4&&e.t<=4){
      const trace=ram?[[7,.09],[4,.16],[2,.21]]:[[6,.084],[3,.145]];
      for(const [lag,alpha] of trace){
        if(f<lag)continue;
        const p=at(f-lag),d=dist(p.hip,at(f).hip);
        if(d>6)ghost(p,alpha*Math.min(1,d/12));
      }
    }
    bladeTrail(c,m);
    shieldTrail(c,m);
    if(ram&&f>=18&&f<44)dust(c,at(18).feet[0][0],ground,f-18,54,87,-1);
    if(m.beat&&boardHits.has(m.beat.kind)){
      const {frame,t}=m.beat;
      dust(c,at(frame).feet[1][0],ground,t,ram?44:21,ram?68:35,-1);
    }
    for(let t=0;t<18&&f-t>0;t++){
      const p=at(f-t),q=at(f-t-1);
      for(let j=0;j<2;j++)if(p.feet[j][1]===ground&&q.feet[j][1]<ground)
        dust(c,p.feet[j][0],ground,t,dash?18:9,dash?43:20,j?-1:1);
    }
    if(m.beat?.kind==='ground')dust(c,...m.beat.aim,m.beat.t,56,68,0);
  }
}
export function bendLight(c,m,buffer){
  const {beat:e,opt}=m;
  if(!e||e.kind==='ground'||!opt.fx||opt.warp===false||e.t>4)return;
  c.save();c.scale(2,2);
  rushWarp(c,buffer,{rush:{t:e.t,aim:e.aim.map(x=>x/2),dir:e.kind==='chest'?-1:1,
    weight:e.kind==='ram'?1.81:m.shield?.55:e.kind==='heavy'?1.65:1.17,reply:'yield'}});
  c.restore();
}

export function sparks(c,m){
  const {beat:e,recent,opt,shield}=m;
  if(!opt.fx||opt.impact===false)return;
  if(recent&&swipe.has(recent.kind)&&recent.t>=-4&&recent.t<6){
    const p=m.at(m.f),w=(1-Math.abs(recent.t)/6);
    const q=p.pole?contact(p,recent):p.blade.point;
    glow(c,...q,12,10,'#5dcdff',.72*w);
    line(c,p.pole?[p.pole.heel,p.pole.edge,p.pole.toe]:[on(p,.21),on(p,.975)],'#ffffff',1.7,w*.83);
  }
  if(!e||e.kind==='ground')return;
  const board=boardHits.has(e.kind)||boardStops.has(e.kind);
  const [x,y]=e.aim,t=e.t,power=e.kind==='ram'?1.44:e.kind==='heavy'?1.32:shield?.83:1;
  const cold=shield?'#61d8ff':'#ff942e',tint=shield?'#d0faff':'#fff2a3',alpha=Math.exp(-t*.27);
  const edge=p=>board||p.pole?contact(p,e):p.blade.point;
  const velocity=edge(m.at(e.frame)),prior=edge(m.at(e.frame-2));
  const angle=Math.atan2(velocity[1]-prior[1],velocity[0]-prior[0]);
  const pierce=e.kind==='thrust'||e.kind==='stop';
  if((e.kind==='hook'||e.kind==='drag')&&(opt.reply||'yield')==='yield'&&t>=4&&t<17){
    const now=m.at(m.f).pole.hook;
    for(let i=0;i<7;i++){
      const q=m.at(m.f-1-rand(i)*3).pole.hook;
      chip(c,q[0],q[1]-rand(i+8)*17,now[0]-q[0],6-rand(i+2)*15,i%2?'#ffd06a':'#fff9d2',.93,1-t/19);
    }
  }
  // A short cross-flare across the thrust keeps the steel tip distinct
  // from a hard specular streak that could read as a second blade.
  const fan=angle+(pierce?Math.PI/2:0);
  c.save();c.globalCompositeOperation='screen';
  if(board&&t<8){
    const rim=m.at(m.f).shield.rim;
    const arc=e.kind==='lower'?rim.slice(5,11):rim.slice(1,8);
    line(c,arc,cold,6,.41*alpha);line(c,arc,tint,2.2,.98*alpha);
  }
  glow(c,x,y,72*power,55*power,cold,alpha*.93);
  glow(c,x,y,32*power,24*power,tint,alpha);
  glow(c,x,y,pierce?55:76,3.4,'#fffdf8',alpha,pierce?fan:-.28);
  if(t<12){
    const u=1-t/12;
    c.save();c.translate(x,y);c.rotate(angle*.5-.26);c.scale(.66,1);
    for(const j of [0,1]){
      c.globalAlpha=u*(j?.38:.88);c.strokeStyle=j?cold:tint;c.lineWidth=j?1:2.25*u;
      c.beginPath();c.arc(0,0,(12+5*t+j*8)*power,j?1.2:4.65,j?4.52:8.2);c.stroke();
    }
    c.restore();
    for(let i=0;i<15;i++){
      const a=fan+tau*i/15+.2*rand(i),l=u*power*(i%3?24:54)*(.45+rand(i+4)*.61);
      chip(c,x+Math.cos(a)*l,y+Math.sin(a)*l,Math.cos(a)*l,Math.sin(a)*l,i%4?'#fffde6':tint,i%4?2:3.6,u);
    }
  }
  for(let i=0;i<52;i++){
    const k=i+e.frame,t0=t-2*rand(k+2),life=6+rand(k*3)*17;
    if(t0<0||t0>=life)continue;
    const u=t0/life,r=rand(k),a=i%3?angle+(pierce?Math.PI:0)+(r-.56)*3.2:tau*r;
    const d=(1-(1-u)**2)*power*(21+rand(k+32)*75),A=Math.cos(a),B=Math.sin(a);
    const xx=x+A*d,yy=y+B*d+u*u*26;
    if(yy>ground-2)continue;
    const span=(2+rand(k+1)*15)*(1-u);
    chip(c,xx,yy,A*span,(B+.5*u)*span,i%7?i%3?cold:'#ffffff':tint,.35+.78*rand(k+5),1-u);
    if(i%5===0)glow(c,xx,yy,4.6,3.2,cold,(1-u)*.83);
  }
  c.restore();
  if(!shield&&opt.reply!=='evade')for(let i=0;i<13;i++){
    const u=t/(10+rand(21+i)*14);
    if(u>1)continue;
    const a=x+(rand(i)-.33)*81*u,b=y-45*u*rand(i+10)+78*u*u;
    if(b<ground-2)chip(c,a,b,(rand(i+40)-.5)*11,5-11*u,i%3?'#d99a58':'#fff0b5',1.4,1-u);
  }
}
