import {mill,raftY,START,bank,high} from './terrace-delta.js?v=20261219_224021_gemini';
import {hud,countReady} from './terrace-hud.js?v=20261219_224021_gemini';
import {paintApe,ready as apeReady,oval,line} from './silver-art.js?v=20261219_224021_gemini';
import {paintKim,partner,ready as humanReady,settleOffset} from './average-art.js?v=20261219_224021_gemini';
import {lens,journey,shot,size,N,marks,nearest,floorAt,TOP,LOW,WEST,EAST,LIP,EDGE,deck} from './terrace-score.js?v=20261219_224021_gemini';
import {shock,trails,flashes,accent,alerts,projectiles,orbit,grit,pant} from './terrace-after.js?v=20261219_224021_gemini';
import {sky,rock,air,relief} from './terrace-ravine.js?v=20261219_224021_gemini';
import {clamp,mix,drawing,chain,length,add} from './average-math.js?v=20261219_224021_gemini';
export const ready=Promise.all([apeReady,humanReady,countReady]);
const {sin,cos,abs,round,floor,min,max,PI,exp}=Math;
export function camera(f,wide=false){
 const q=lens[f];
 return wide?{x:q.x,y:q.y,w:1472,z:1440/1472}:q
}
export function dressed(v){
 if(!v.i)return v;
 if(v.mode==='grip'){
   const p=partner(v.g);
   const k=clamp((v.g.f-37)/9)*clamp((84-v.g.f)/3);
   const dy=(size-1)*v.g.pads[0][1];
   const shift=dy*(1-k)*clamp((v.g.f-20)/7)*clamp((94-v.g.f)/5);
   if(Math.abs(shift)<.01)return {...v,side:p.d,y:v.y+dy*k,g:p};
   // The palm stays around the ankle while the free heel and the shirt
   // remain at the riverbed. Re-solve only the captured chain.
   const [root,knee,ankle]=p.legs[0],sgn=Math.sign((knee[0]-root[0])*(ankle[1]-root[1])-(knee[1]-root[1])*(ankle[0]-root[0]));
   const limb=chain(root,add(ankle,0,shift),length(root,knee),length(knee,ankle),sgn||1,172);
   const foot=add(p.feet[0],limb[2][0]-ankle[0],limb[2][1]-ankle[1]);
   return {...v,side:p.d,y:v.y+dy*k,g:{...p,legs:[limb,p.legs[1]],feet:[foot,p.feet[1]]}}
 }
 const p=v.g;
 if(p.id==='fly'&&v.mode==='rest')return {...v,y:v.y+settleOffset(p)-.2};
 const seat=v.mode==='rest'||v.mode==='seat'&&p.hip[1]>-33;
 return seat?{...v,y:v.y+settleOffset(p)}:v
}
 // Taper from the shoulder to the elbow. Never bridge the space between limbs.
function undercoat(c,g){
 for(const [j,[h,k,t]] of g.arms.entries()){
    const ext=[mix(k[0],t[0],.55),mix(k[1],t[1],.55)];
    line(c,[h,k,ext],'#272332',32-3*j);
    line(c,[h,k,ext],j?'#453f4e':'#5a5362',28-3*j)
 }
 for(const [j,[h,k,t]] of g.legs.entries()){
    const root=[mix(h[0],k[0],.53),mix(h[1],k[1],.53)];
    line(c,[root,k],'#252231',26-3*j);line(c,[root,k],'#433d4e',22-3*j)
 }
}
// Evaluate the local contact plane through the outer loaded pads.
export function ground(v,f){
 const p=v.g;
 const here=nearest(v.x,v.y,f);
 if(v.roll!=null)return v;
 if(v.mode==='air'||v.mode==='skid'){
   const delta=relief(v.x,here);
   return {...v,y:v.y+delta*clamp(1-abs(here-v.y)/32)}
 }
 const support=v.i?(p.support?[...p.feet,...(p.heels||[])].filter((q,i)=>p.support[i%2]&&q[1]>-1):[]):
    [...p.pads,...p.feet].filter(q=>q[1]>-8.1);
 const xs=support.map(q=>v.x+v.side*q[0]*(v.i?1:size));
 const l=min(v.x-1,...xs),r=max(v.x+1,...xs);
 const m=(relief(r,here)-relief(l,here))/(r-l);
 const inset=!v.i&&here===0&&v.side<0&&v.x<940?(p.id==='bite'?1.55:1.04):0;
 return {...v,y:v.y+relief(l,here)+(v.x-l)*m-inset,angle:Math.atan(m)}
}
export function body(c,v){
 c.save();c.translate(v.x,v.y);c.rotate(v.angle||0);
 if(v.roll){c.translate(0,v.g.hip[1]);c.rotate(v.roll);c.translate(0,-v.g.hip[1])}
 c.scale(v.side,1);
 if(!v.i){c.scale(size,size);undercoat(c,v.g);paintApe(c,{...v.g,bare:true,ravine:true})}
 else paintKim(c,v.g);
 c.restore()
}
function matte(c,f){
 c.fillStyle='#b5bbb8';c.fillRect(-600,LOW,10700,700);
 for(const [l,r,y]of [[mill.pier,mill.raft,bank],[mill.raft,mill.end,raftY(f-START)],[mill.ledge,mill.edge,high],[-800,WEST,TOP],[journey.climb,journey.lip,journey.bank],[WEST,LIP,0],[EDGE,EAST,0],[LIP,EDGE,deck(f)]]){
   c.fillStyle='#476676';c.fillRect(l,y,r-l,y<0?620:19)
 }
}
function skeleton(c,v){
 c.save();c.translate(v.x,v.y);c.rotate(v.angle||0);
 if(v.roll){c.translate(0,v.g.hip[1]);c.rotate(v.roll);c.translate(0,-v.g.hip[1])}
 c.scale(v.side,1);
 if(!v.i)c.scale(size,size);
 const p=v.g;
 for(const [j,a]of [...p.legs,...p.arms,[p.hip,p.chest,p.head]].entries()){
   line(c,a,'#080f1c',2.2);
   line(c,a,j%2?'#fcae46':'#47f7ed',1.1);
   for(const [x,y]of a)oval(c,x,y,1.95,1.95,'#fbfff1')
 }
 c.restore()
}
function number(c,v,z){
 const s=v.i?1:size,a=v.roll||0,h=v.g.hip[1],dx=v.g.head[0]*v.side,dy=v.g.head[1]-h;
 const xx=v.x+s*(dx*cos(a)-dy*sin(a)),yy=v.y+s*(h+dx*sin(a)+dy*cos(a))-40;
 const w=clamp(22/z,10,23);
 c.save();c.fillStyle=v.i?'#0b3038':'#ba452c';
 c.fillRect(xx-w*.85,yy-w,w*1.7,w*1.28);
 c.fillStyle='white';c.textAlign='center';c.font='bold '+w+'px monospace';
 c.fillText(v.i?String(v.i).padStart(2,'0'):'X',xx,yy);c.restore()
}
function shadow(c,v,f){
 const p=v.g;
 const x=v.x,level=nearest(x,v.y,f),y=level+relief(x,level),h=clamp((y-v.y)/150);
 if(v.mode==='grip'&&p.hip[1]<-65)return;
 const width=v.i?31+29*clamp((abs(p.tilt)-32)/45):72;
 c.save();c.globalAlpha=1-h*.92;
 const l= x<WEST?-1000:x<LIP?WEST:x<EDGE?LIP:x<EAST?EDGE:EAST;
 const r= x<WEST?WEST:x<LIP?LIP:x<EDGE?EDGE:x<EAST?EAST:mill.stop;
 c.beginPath();c.rect(level===LOW?WEST:l,y-3,level===LOW?mill.stop-WEST:r-l,10);c.clip();
 oval(c,x+(v.i?0:v.side*18),y+.8,width*(1-.45*h),3.4,'#1a14217d');
 if(abs(y-v.y)<1.7)for(const [u,b]of [...p.feet,...(v.i?[]:p.pads)])if(b>-11)oval(c,x+(u-(v.i?6:0))*v.side*(v.i?1:size),y,12,1.6,'#110e1593');
 c.restore()
}
export function draw(c,f,o={}){
 f=clamp(round(f),0,N-1);
 let q=o.view||camera(f,o.wide);
 const events=marks.filter(m=>Math.abs(f-m.f)<36);
 if(o.warp&&!o.wide&&!o.raw)q=shock(q,events,f);
 const {x,y,z,w}=q;
 const at=(v,k)=>o.raw?dressed(v):ground(dressed(v),k);
 const vs=shot(f).map(v=>v.i&&(v.hidden||abs(v.x-x)>=w*.5+220)?v:at(v,f)),visible=vs.filter(v=>!v.hidden&&abs(v.x-x)<w*.5+220);
 c.save();
 c.setTransform(c.canvas.width/1440,0,0,c.canvas.height/810,0,0);
 c.fillStyle='#d9e2e2';c.fillRect(0,0,1440,810);
 if(!o.raw)sky(c,q,f);
 c.translate(720,405);c.scale(z,z);c.translate(-x,-y);
 if(o.raw)matte(c,f);else rock(c,f,q);
 for(const v of visible)shadow(c,v,f);
 const sorted=visible.sort((a,b)=>order(a)-order(b));
 function order(v){
   if(!v.i)return 1;
   if(v.jaw)return .75;
   if(v.carried)return 3;
   if(v.roll!=null)return 4;
   if(v.mode==='hang')return 6;
   if(events.some(m=>m.part==='jaw'&&abs(f-m.f)<22&&v.i!==m.i))return -1;
   if(events.some(m=>m.i===v.i&&m.part==='wheel'&&abs(f-m.f)<12))return .7;
   if(v.mode==='grip')return v.g.foreground?2:0;
   if(v.mode==='rest'||v.mode==='seat')return -2;
   if(events.some(m=>m.i===v.i&&['counter','parry','guard','miss'].includes(m.kind)&&abs(f-m.f)<14))return 4;
   const hit=events.find(m=>m.i===v.i&&m.kind==='hit');
   return hit&&hit.part!=='far'?0:2
 }
 if(o.fx&&!o.raw)grit(c,vs[0],f,false);
 if(o.boost&&!o.raw){trails(c,visible,events,f,at);orbit(c,vs[0],f,false)}
 for(const v of sorted)body(c,o.boost&&!o.raw?accent(v,events,f):v);
 if(apeInFront())bodyFinger();
 if(visible.some(v=>v.carried&&!v.jaw)){
    const a=vs[0];c.save();c.translate(a.x,a.y);c.scale(a.side*size,size);
    paintApe(c,{...a.g,bare:true},'finger');c.restore()
 }
 const bitten=vs.find(v=>v.jaw);
 if(bitten){
   const a=vs[0],g=a.g,pt=g.mouth;
   c.save();
   if(g.biting){
     c.beginPath();c.rect(a.x-600,a.y-500,1200,1000);
     c.ellipse(a.x+a.side*size*(pt[0]-3),a.y+size*pt[1],12,7,0,0,2*PI);
     c.clip('evenodd')
   }
   c.translate(bitten.x,bitten.y);c.rotate(bitten.angle||0);
   if(bitten.roll){c.translate(0,bitten.g.hip[1]);c.rotate(bitten.roll);c.translate(0,-bitten.g.hip[1])}
   c.scale(bitten.side,1);
   paintKim(c,bitten.g,32);c.restore()
 }
 if(o.boost&&!o.raw)orbit(c,vs[0],f,true);
 if(o.fx&&!o.raw){grit(c,vs[0],f,true);pant(c,vs[0],f)}
 function apeInFront(){return vs[0].g.foreground&&vs[4].mode==='grip'}
 function bodyFinger(){
   const a=vs[0];c.save();c.translate(a.x,a.y);c.scale(a.side*size,size);
   paintApe(c,a.g,'finger');c.restore()
 }
 projectiles(c,f,o);
 if(!o.raw){flashes(c,events,vs,f,o);air(c,f,q);if(!o.ids)alerts(c,vs,f,z)}
 if(o.bones)for(const v of visible)skeleton(c,v);
 if(o.ids)for(const v of visible)number(c,v,z);
 c.restore();
 if(!o.raw&&o.hud!==false&&!o.view)hud(c,f);
 return {vs,events,camera:q}
}

