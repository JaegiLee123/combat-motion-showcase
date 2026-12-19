import {relay} from './average-relay.js?v=20261219_224021_gemini';
import {encounters} from './average-cues.js?v=20261219_224021_gemini';
import {together} from './average-together.js?v=20261219_224021_gemini';
import {crowdAt,crowdCamera} from './average-crowd.js?v=20261219_224021_gemini';
export {crowdAt};
import {sheets,clips,pose,S,takeById} from './average-motion.js?v=20261219_224021_gemini';
import {ready as human,paintKim,paintPartner,partner} from './average-art.js?v=20261219_224021_gemini';
import {field} from './average-field.js?v=20261219_224021_gemini';
import {paintApe,ready as animal,oval,line} from './silver-art.js?v=20261219_224021_gemini';
import {take,ramp,clamp,win,add} from './silver-motion.js?v=20261219_224021_gemini';
import {contacts} from './silver-index.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {reach,splinter} from './silver-fx.js?v=20261219_224021_gemini';
export const ready=Promise.all([human,animal]);
const {floor,sin,cos,PI,abs,min,max,round}=Math;
// Offset every drawing of the next take by the previous endpoint.
function sequence(id,name,ids,line,center,z){
 const frames=[],keys=[];let X=0;
 for(const [index,cut] of ids.entries()){
   const s=takeById(cut);
   keys.push(frames.length);
   for(const g of clips.get(cut))frames.push({...g,x:g.x+X});
   X+=s.rows.at(-1)[1]*S;
   const next=ids[index+1];
   if(next)X-=takeById(next).rows[0][1]*S;
 }
 return {id,name,keys,n:frames.length,group:'연결',frames,center,z,line,entry:'start',exit:'end'}
}
const pairNames={catch:'발목 잡히기 1 · 앞으로',catch2:'발목 잡히기 2 · 반대편',catch3:'발목 잡히기 3 · 회전',bite:'물기 1 · 팔 붙들리기',bite2:'물기 2 · 공중에서 회전',bite3:'물기 3 · 등으로 착지',miss:'물기 회피 · 손 빼고 물러나기'};
export const scenes=[
 {id:'walk',name:'걷기 3종',n:312,group:'나란히',keys:[0,32,64,117,195],line:'평소 걸음, 조심스러운 짧은 보폭, 긴 보폭을 같은 시간에 비교한다.'},
 {id:'run',name:'달리기 3종',n:264,group:'나란히',keys:[0,22,44,114,170],line:'가볍게 뛰는 사람, 전력 질주하는 사람, 놀라서 달아나는 사람의 차이를 본다.'},
 {id:'crowd',name:'100명 VS 실버백',n:540,group:'군중',keys:[0,72,158,211,250,370,500],line:'한 바닥에 좌우 50명씩 선다. 땅이 울리면 가까운 사람부터 움찔하고, 주저앉은 사람은 다시 일어나 물러난다.'},
 {id:'fallen',name:'쓰러짐 3종',n:300,group:'나란히',keys:[0,24,43,78,137],line:'등을 대고 눕기, 옆으로 웅크리기, 엎드리기. 세 자세는 각각 다른 호흡으로 반복된다.'},
 relay,
 sequence('recover','넘어짐부터 기상까지',['fall','down','ground','sit','rise'],'주저앉기, 등 착지, 몸 지키기, 상체 일으키기, 기상을 하나의 지면에서 잇는다.',755,4.1),
 sequence('flyRecover','날아간 뒤 다시 일어서기',['fly','fallen1','sit','rise'],'날아간 자리에 한동안 누워 있다가 상체를 들고 다시 일어선다.',1064,3.82),
 sequence('sideRecover','옆으로 넘어졌다 일어나기',['sideFall','fallen2','scramble','rise'],'무릎이 풀려 옆으로 말린다. 한숨을 돌린 뒤 천천히 앉았다가 일어난다.',784,4.25),
 sequence('bellyRecover','앞으로 넘어져 기어가기',['faceFall','fallen3','crawl','kneel'],'앞으로 쓰러진 자리에 머물다 낮게 기어가서 다시 발을 딛는다.',459,4.08),
 ...Object.entries(pairNames).map(([id,name])=>{const a=take(id);return {id,name,n:a.n,group:'실버백 연동',keys:a.keys,ape:a,line:a.line,
   beats:contacts[id]??(id==='miss'?[]:[{at:a.hit,kind:id==='bite'?'jaw':'floor'}])}})
];
scenes.push(...encounters);
export const program=[...scenes,...sheets];
const dot=(c,x,y,r,k)=>oval(c,x,y,r,r,k);
function bones(c,g){
 const link=(a,b)=>{line(c,[a,b],'#142333',2.65);line(c,[a,b],'#fff9e6',1.07)};
 for(const j of [1,0]){
   link(g.hip,g.legs[j][0]);link(g.chest,g.arms[j][0]);
 }
 link(g.hip,g.chest);link(g.chest,g.head);
 for(const p of [g.hip,g.chest,g.head]){dot(c,...p,2.3,'#142333');dot(c,...p,1.43,'#fff9e6')}
 for(const [i,l] of [...g.legs,...g.arms].entries()){
   const color=i%2?'#ffba3a':'#55ffeb';
   line(c,l,'#142333',2.7);line(c,l,color,1.1);
   for(const [x,y]of l){dot(c,x,y,2,'#141923');dot(c,x,y,1.22,color)}
 }
 if(g.heels)g.feet.forEach((p,i)=>{
   const h=g.heels[i],ankle=g.legs[i][2],color=i?'#ffba3a':'#55ffeb';
   line(c,[ankle,h,p,ankle],'#142333',2.1);line(c,[ankle,h,p,ankle],color,.84);
   if(g.support[i]){
     const [x,y]=g.toe[i]<0?h:p;
     const mark=[[x-3,y],[x,y-3],[x+3,y],[x,y+3],[x-3,y]];
     line(c,mark,'#142333',2.4);line(c,mark,'#c3f078',1.35)
   }
 })
}
function dust(c,x,t,r=1){
 if(t<0||t>20)return;
 const u=t/20;
 c.save();c.translate(x,0);
 for(let j=0;j<15;j++){
   const dir=(j%2?-1:1),v=sin(j*25+3)**2;
   const d=dir*(3+u*(12+v*31))*r,y=-4*u*(1-u)*(4+v*15)*r;
   c.globalAlpha=(1-u)**1.6;
   oval(c,d,y,(1.35+v*2.3)*r,(.61+v*1.1)*r,j%3?'#ffe7a1':'#885230',dir*(.5-u))
 }
 c.restore()
}
function trail(c,pts,ink){
 if(pts.length<3)return;
 const [a,b,d]=pts,v=[a[0]-b[0],a[1]-b[1]];
 if(Math.hypot(...v)<4||v[0]*(b[0]-d[0])+v[1]*(b[1]-d[1])<=0)return;
 for(let i=1;i<pts.length;i++){
   const p=pts[i-1],q=pts[i];
   if((p[0]-q[0])*v[0]+(p[1]-q[1])*v[1]<=0)break;
   const k=1-i/(pts.length+1);
   line(c,[p,q],ink,k*4.6);line(c,[p,q],'#fffbdc95',k*.97)
 }
}
function character(c,g,o,ground=true){
 const fx=o.fx&&!o.bones,shadow=ground&&!['clear','green'].includes(o.bg);
 if(shadow){
   const h=clamp((min(-g.feet[0][1],-g.feet[1][1]))/32);
   const prone=clamp(abs(g.tilt)/80);
   oval(c,g.head[0]*prone*.18,1,32+33*prone-9*h,3.2,'#2c201a66');
   g.feet.forEach(([x,y],i)=>{
     const a=g.heels[i],j=clamp(1+max(y,a[1])/9);if(!j)return;
     c.save();c.globalAlpha=j;oval(c,(x+a[0])*.5,0,11,1.57,'#211e20ad');c.restore()
   })
 }
 if(!o.small){
   const s=takeById(g.id),hist=Array.from({length:6},(_,i)=>pose(g.id,max(0,g.f-i)));
   if(fx&&['hop','recoil','fall','down','brake','cling'].includes(g.id))dust(c,(s.travel*S-g.x)*.5,g.f-s.event,1.44);
   if(fx&&s.group==='달리기')for(let j=0;j<2;j++)for(let t=0;t<12;t++){
     const prev=pose(g.id,g.f-t),last=pose(g.id,g.f-t-1);
     if(prev.support[j]&&!last.support[j])dust(c,prev.x-g.x+prev.heels[j][0],t,.73)
   }
   if(fx&&['sideFall','faceFall','fly'].includes(g.id)){
     const event=s.land??s.event;
     dust(c,pose(g.id,event).x-hist[0].x,g.f-event,1.6);
     if(s.air)dust(c,-29,g.f-69,.96)
   }
   if(fx&&g.stone&&g.f>=s.land)dust(c,g.stone.p[0],g.f-s.land,.42);
   if(o.boost&&!o.bones&&(s.trace||['swing','kick','recoil','hop','brake','signal','push'].includes(g.id))){
     const point=a=>s.trace==='flight'?a.head:s.trace==='farFoot'?a.feet[1]:
       g.id==='kick'||s.trace==='foot'?a.feet[0]:a.arms[0][2];
     const swipe=(pick,color)=>trail(c,hist.map(a=>add(pick(a),a.x-hist[0].x,0)),color);
     swipe(point,'#fff1ba79');
     if(s.trace==='both')swipe(a=>a.arms[1][2],'#ffe4b274');
     if(g.stone&&g.f>s.release)swipe(a=>a.stone.p,'#fffcde95');
     if(s.air)swipe(a=>a.hip,'#fff5ce64')
   }
 }
 paintKim(c,g);
 if(fx&&g.id==='fly'&&g.f>=16&&g.f<=32){
   const mark=pose('fly',16),t=g.f-16;
   c.save();c.translate(mark.head[0]+mark.x-pose('fly',g.f).x+12,mark.head[1]+3);c.scale(.55,.55);
   splinter(c,[0,0],2+t*1.31,false);c.restore()
 }
 if(o.bones)bones(c,g);
}
function track(c,id,f,o,center,z,deck,w=1440){
 const g=pose(id,f),s=takeById(id),x=s.rows?center+z*(g.x-s.travel*S*.5):center;
 c.save();c.beginPath();c.rect(center-w/2,0,w,810);c.clip();
 if(w<1440)c.translate(center-720,0);
 const Y=deck;
 field(c,s.rows?s.travel*S*.5:g.x,f,z,Y,o.bg);
 c.translate(w<1440?720:x,Y);c.scale(z,z);
 if(s.air&&o.warp&&!o.bones&&f>=s.event){
   const t=f-s.event,u=f-s.land;
   c.translate(-sin(t*1.2)*3.3*Math.exp(-t*.19),u<0?0:sin(u*1.16)*2.8*Math.exp(-u*.18))
 }
 character(c,g,o);c.restore();return g;
}
function group(c,s,f,o){
 const run=s.id==='run';
 const trio=[1,2,3].map((j,i)=>{
   const center=240+480*i;
   if(s.id!=='fallen')return track(c,s.id+j,f,o,center,run?3.31:3.62,627,480);
   const g=pose(s.id+j,f),z=3.02;
   c.save();c.beginPath();c.rect(center-240,0,480,810);c.clip();c.translate(center-720,0);
   field(c,0,f,z,515,o.bg);
   c.translate(720+z*(g.x-[-23,-17,33][i]*S),515);c.scale(z,z);
   character(c,g,o);c.restore();return g
 });
 if(!['clear','green'].includes(o.bg)){
   for(let i=1;i<3;i++){c.fillStyle='#0a1216';c.fillRect(480*i-3,0,6,810)}
 }
 return trio
}
function mass(c,f,o){
 const a=take(f<158?'beat':f<282?'slam':'idle'),i=f<158?f:f<282?f-158:floor((f-282)*a.n/258);
 const base=rowsFor(a,o.tired)[i],g=o.boost&&!o.bones?reach(base,a):base;
 const queue=crowdAt(f),t=f-211;
 const camera=crowdCamera(o,f),{center,zoom:z,deck}=camera;
 field(c,center,f,max(1.48,z),deck,o.bg);
 const shadow=!['clear','green'].includes(o.bg);
 const small={...o,small:true};
 c.save();c.translate(720-center*z,deck);c.scale(z,z);
 for(const v of queue){
   if(abs(v.x-center)>720/z+115)continue;
   c.save();c.translate(v.x,0);c.scale(v.side,1);
   character(c,v.g,small);c.restore()
 }
 // The animal faces left. Apply reflection to the root travel too.
 c.save();c.translate(-g.x,0);c.scale(-1,1);
 if(shadow)oval(c,25,0,80,6,'#1c172064');
 paintApe(c,{...g,bare:true});
 if(o.bones)bones(c,g);
 if(t>=0&&t<26&&o.fx&&!o.bones){
   dust(c,g.pads[0][0],t,2.7);
   splinter(c,[g.pads[0][0],0],t,true)
 }
 c.restore();c.restore();
 return {actors:queue,g,camera,ape:{x:-g.x,y:0,side:-1}}
}

function duo(c,s,f,o){
 const rows=rowsFor(s.ape,o.tired),g=rows[f],p=partner(g);
 const human=o.layer!=='ape',animal=o.layer!=='kim';
 const spin=s.id==='catch3',opposite=s.id==='catch2';
 const cue=contacts[s.id]?.findLast(v=>v.at<=f);
 const hit=cue?.at??s.ape.hit,t=f-hit;
 const z=s.id==='bite2'?3.1:s.id==='miss'?3.43:spin?2.15:opposite?3.02:3.42;
 // Follow the reverse throw across the field and hold the whole landing
 // through the bounce. Move the ground by the same amount as the marks.
 const follow=s.id==='bite2'?win(f,42,84,165,226):0;
 const center=s.id==='bite2'?548+394*follow:s.id==='miss'?433:spin?526:opposite?705:463,deck=674;
 const bump=o.warp&&!o.bones&&t>=0&&t<18?sin(t*1.5)*12*Math.exp(-.19*t):0;
 field(c,-394*follow/z,f,z,deck,o.bg);
 c.save();c.translate(center+g.x*z,deck+bump);c.scale(z,z);
 if(!['clear','green'].includes(o.bg)){
   if(animal)oval(c,22,.8,75,4,'#22191b60');
   if(human)oval(c,p.x,.8,34,2.5,'#22191b60');
 }
 if(human&&o.boost&&!o.bones){
   const h=rows.slice(max(0,f-5),f+1).reverse();
   trail(c,h.map(a=>add(a.other.head,a.x-g.x,0)),'#fde09495');
   trail(c,h.map(a=>add(a.other.hip,a.x-g.x,0)),'#fff4ca70');
 }
 if(human&&!g.foreground)paintPartner(c,g);
 if(animal)paintApe(c,{...g,bare:true});
 if(human&&g.foreground){paintPartner(c,g);if(animal)paintApe(c,g,'finger')}
 if(human&&animal&&((s.id==='bite'&&f>=32&&f<72)||(s.id==='bite2'&&f>=28&&f<61)||(s.id==='bite3'&&f>=57&&f<=101))){
   c.save();
   if(g.biting){
     // Put the near lip back over just the end of the glove.
     c.beginPath();c.rect(-600,-500,1200,600);
     c.ellipse(g.mouth[0]-5,g.mouth[1],9,6,0,0,2*PI);
     c.clip('evenodd')
   }
   paintPartner(c,g,32);c.restore()
 }
 if(o.bones&&animal)bones(c,g);
 if(o.bones&&human){c.save();c.translate(p.x,0);c.scale(p.d,1);bones(c,p);c.restore()}
 if(human&&animal&&o.fx&&!o.bones&&t>=0&&t<22){
   const jaw=s.id==='bite'||cue?.type==='jaw',hand=cue?.type==='fist',contact=rows[hit],delta=contact.x-g.x;
   const point=hand?add(contact.pads[0],delta,0):jaw?add(contact.mouth,delta,0):[contact.other.chest[0]+delta,0];
   if(!jaw&&!hand)dust(c,point[0],t,cue?.type==='settle'?.74:1.8);
   if(cue?.type!=='settle')splinter(c,point,t,!jaw&&!hand);
 }
 c.restore();return {g,p,camera:{center:(720-center)/z,deck:deck+bump,zoom:z},ape:{x:g.x,side:1,y:0}}
}
export function frame(c,s,f,opts={}){
 const o={fx:true,boost:true,warp:true,bg:'forest',...opts};
 if(typeof s==='string')s=program.find(v=>v.id===s);
 if(!s)throw RangeError('Unknown scene');
 const t=((floor(f)%s.n)+s.n)%s.n,clock=t+(o.lap||0)*s.n;
 c.save();c.setTransform(c.canvas.width/1440,0,0,c.canvas.height/810,0,0);c.clearRect(0,0,1440,810);
 if(o.flip){c.translate(1440,0);c.scale(-1,1)}
 let result;
 if(s.encounter||s.relay)result=together(c,s,t,o,{bones,dust});
 else if(s.ape)result=duo(c,s,t,o);
 else if(s.id==='crowd')result=mass(c,t,o);
 else if(s.frames){
   const g=s.frames[t];field(c,0,t,s.z,683,o.bg);
   c.translate(s.center+g.x*s.z,683);c.scale(s.z,s.z);character(c,g,o);result=g;
 }else if(s.group==='나란히')result=group(c,s,clock,o);
 else result=track(c,s.id,s.rows?t:clock,o,s.center??(s.prone?521:695),s.zoom??(s.id==='hop'?3.72:4.36),s.rest&&s.id!=='crawl'?539:678);
 c.restore();return result
}

