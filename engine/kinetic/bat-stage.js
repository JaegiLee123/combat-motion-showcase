import {drawPixelView} from '../face-sampling.js?v=20261221_092647_codex';
import {stackKim} from './bat-depth.js?v=20261221_092647_codex';
import {fingers} from './bat-uniform.js?v=20261221_092647_codex';
import {ready,paintKim} from './average-art.js?v=20261221_092647_codex';
import {S} from './average-motion.js?v=20261221_092647_codex';
import {R,clamp,mix} from './average-math.js?v=20261221_092647_codex';
import {projectKim,norm,sub,xy,along,between,span,dot} from './bat-rig.js?v=20261221_092647_codex';
import {drawLooseBat,detailParts as parts} from '../fighter-pixels.js?v=20261221_092647_codex';
import {surface,court,post,poly,line,ring} from './bat-scene.js?v=20261221_092647_codex';
export {ready,shade,scatter,warp,bat as drawBat};
const {abs,sin,cos,min,max,PI,round}=Math;
const layer=surface(),tmp=surface();
const amber='#ffc460',ice='#89fff2';
function bat(c,v){
 const [x,y]=v.butt,[dx,dy]=sub(v.tip,v.butt),length=Math.hypot(dx,dy);
 if(length<2.5){ring(c,'#1f2031',x,y,2.8,2.8);ring(c,'#d1e0ec',x,y,2,2);return}
 c.save();c.translate(x+dx*5/49-160,y+dy*5/49-80);
 drawLooseBat(c,{x:160,y:80,d:1,material:'aluminum',angle:Math.atan2(dy,dx)/R,lengthScale:length/49,widthScale:.92});
 c.restore()
}
function prop(c,r){
 const [x,y]=r.arms[1][2];c.save();c.translate(x,y);c.rotate(-.27);
 poly(c,'#1a1729',[-4,-1],[5,-1.3],[5,-3],[6,-3],[6,-1.5],[16,-1],[19,0],[15,2],[6,2.1],[6,3],[4,3],[4,1],[-4,1]);
 poly(c,'#b5d4e8',[6,-1],[16,-.6],[18,0],[14,1.4],[6,1.4]);line(c,'#ffffff',.65,[6,1.4],[15,1]);c.restore()
}
function fighter(c,r,hide,side=false){
 stackKim(c,r,side,side&&r.knife&&!hide?prop:null);
 // The shaft remains readable above the shirt. Only fingers that are
 // still gripping are on its front. Released hands follow their arm.
 if(r.bat&&!hide)bat(c,r.bat);
 if(r.attached){
  const back=r.arms[0][2][2]>r.arms[1][2][2]?1:0;
  for(const j of [back,1-back])if(r.attached[j])fingers(c,r,j)
 }
}
function shade(c,r){
 const y=max(0,-max(...r.legs.map(l=>l[2][1]))-8);
 ring(c,'#100e2b47',r.hip[0],.8,24-y*.4,3.4);
 ring(c,'#0f0f284c',r.hip[0]+1,.7,19-y*.4,2.2);
 for(const l of r.legs)if(l[2][1]>-11)ring(c,'#1715318a',l[2][0]+2,.3,7.4,1.28);
 if(r.bat&&r.bat.tip[1]>-8)ring(c,'#13132779',(r.bat.tip[0]+r.bat.butt[0])/2,.5,16,1.13)
}
function reverse(c,b,fn){c.save();c.translate(b.origin,0);c.scale(-1,1);fn();c.restore()}
export function tail(frames,f,key){
 const path=[],here=frames[f].p;
 const get=r=>xy(key==='tip'?r.bat.tip:key==='middle'?r.bat.mid:r[key]);
 const current=get(here);path.push(current);
 if(!f||here.floor)return path;
 const v=sub(current,get(frames[f-1].p));
 if(norm(v)<(key==='tip'?3.6:1.9))return path;
 for(let u=f-1;u>=max(f-5,0);u--){
  const a=get(frames[u].p),step=sub(path[path.length-1],a);
  if(dot(step,v)<0||norm(step)<.38)break;
  path.push(a)
 }
 return path
}
function streak(c,frames,f,key,color,weight){
 const path=tail(frames,f,key),n=path.length;
 if(n<2)return;
 c.save();c.lineCap='round';
 for(let j=n-1;j>0;j--){
  const a=path[j],b=path[j-1],w=weight*(1-j/(n+.3));
  for(const [s,k,t]of [[10,color,.23],[3,color,.76],[1.22,'#fffced',1]]){
   c.globalAlpha=t*w;line(c,k,max(.4,s*w),a,b)
  }
 }
 c.restore()
}
function fan(c,frames,f){
 const n=tail(frames,f,'tip').length;
 for(let j=n-1;j>0;j--){
  const a=frames[f-j].p.bat,b=frames[f-j+1].p.bat;
  const t=1-j/(n+.6);
  c.save();c.globalAlpha=.42*t;
  const mid=between(a.tip,b.tip,.5),root=between(a.mid,b.mid,.5);
  const grad=c.createLinearGradient(...xy(root),...xy(mid));grad.addColorStop(0,'#69ffdd00');grad.addColorStop(.75,ice);grad.addColorStop(1,'#fffde5');
  poly(c,grad,xy(a.mid),xy(a.tip),xy(b.tip),xy(b.mid));c.restore()
 }
 streak(c,frames,f,'tip',ice,1.23);streak(c,frames,f,'middle','#7defd9',.68);
 for(const k of ['head','hip'])streak(c,frames,f,k,k==='head'?amber:ice,.9)
}
function scatter(c,x,y,t,power,guard,dust){
 const alpha=1-clamp(t/(guard?7:11));if(alpha<=0)return;
 c.save();c.translate(x,y);c.globalAlpha=alpha;
 if(!dust&&t<=3){
  c.save();c.scale(.75+.25*power,1);c.strokeStyle=guard?'#ffe188':'#fdffe3';c.lineWidth=(3.2-t*.68)*power;
  c.beginPath();c.arc(0,0,4+3.4*t*power,-1.23,1.21);c.stroke();
  ring(c,guard?'#fff8c4':'#ffffe9',0,0,max(.2,6-2*t)*power,max(.3,4-t)*power);
  c.restore()
 }
 for(let j=0;j<(guard?8:17);j++){
  const a=dust?-PI*(.05+.90*((.381*j)%1)):sin(j*171.7)*1.37+(j%5===3?PI:0);
  const speed=.9+2.8*(cos(j*11.3)*.5+.5);
  const u=(t+1)*speed*power,dx=cos(a)*u,dy=sin(a)*u+.086*t*t;
  if(dust){
   c.globalAlpha=alpha*.38;ring(c,j%2?'#ffeece':'#d9b4a3',dx,min(dy,0),1.15+t*.43,1.2+t*.24)
  }else{
   c.globalAlpha=alpha;line(c,j%3===0?'#fffdea':guard?amber:j%2?'#ffa650':ice,
    (.5+(j%4)*.46)*alpha*power,[dx,dy],[dx+cos(a)*power*(2+speed*2.9),dy+sin(a)*power*(2+speed*2.9)])
  }
 }
 c.restore()
}
function warp(c,x,y,phase,power){
 const pressure=[1,.84,.37,-.23,-.09][phase]*power;
 const r=52;tmp.clearRect(0,0,480,270);tmp.drawImage(c.canvas,0,0);
 for(let row=-r;row<r;row++){
  const cap=1-(row/r)**2,w=round(r*Math.sqrt(cap)),k=pressure*cap*cap;
  if(!w)continue;
  const v=round(y)+row,dx=k*8;
  for(const j of [-1,1])c.drawImage(tmp.canvas,round(x)+(j<0?-w:0),v+round(k*row*.13),w,1,round(x)+(j<0?-w:dx),v,w-j*dx,1)
 }
}
function keyflash(c,x,y){
 const image=c.getImageData(0,0,480,270),d=image.data;
 for(let i=0;i<d.length;i+=4){
  const v=d[i+3]>36;d[i+3]=255;
  d[i]=v?18:255;d[i+1]=v?14:247;d[i+2]=v?33:221
 }
 c.putImageData(image,0,0);
 for(let i=0;i<74;i++){
  const a=i*2.4,l=99+115*(sin(i*73)*.5+.5),u=cos(a),v=sin(a)*.67;
  poly(c,i%6===0?'#ff864b':'#1e152b',[x+l*u,y+l*v],[x+600*u-6*v,y+600*v+5*u],[x+600*u+6*v,y+600*v-5*u])
 }
}
export const defaultFX={stretch:true,warp:true,impact:true};
export function draw(c,clip,index,opt={}){
 const f=clamp(Math.floor(index),0,clip.s.n-1),{frames,s,marks}=clip,{p,b,camera,mode}=frames[f];
 const fx={...defaultFX,...opt},paired=b&&!opt.solo;
 const mono=!!opt.silhouette,hide=mono||!!opt.hide;
 const active=marks.find(m=>f>=m.frame&&f<m.frame+12),t=active?f-active.frame:-1;
 const hard=active&&['yield','counter','wall'].includes(active.type);
 const flash=fx.impact&&!mono&&hard&&t===0&&s.id==='wild-casting';
 const shake=fx.impact&&active&&!mono?active.power*([0,-2,2,-1,1,-.5,.5][t]||0):0;
 const cam=opt.solo&&b?0:camera,ox=round(240-2*cam+shake),oy=round(231+shake*.45);
 const buf=layer;buf.resetTransform();buf.clearRect(0,0,480,270);
 if(!opt.transparent&&!mono&&!flash)court(buf,cam);
 buf.setTransform(2,0,0,2,ox,oy);
 if(mode==='wall'&&!mono&&!opt.transparent)post(buf,marks[1].at[0]);
 if(!mono&&!opt.transparent&&!flash){shade(buf,p);if(paired)reverse(buf,b,()=>shade(buf,b))}
 if(paired)reverse(buf,b,()=>fighter(buf,b,hide,true));
 if(fx.stretch&&!hide&&!flash&&!['idle','walk','run'].includes(s.kind))fan(buf,frames,f);
 fighter(buf,p,hide||opt.omitBat);
 if(paired&&['drop','jam','bind','counter'].includes(mode))reverse(buf,b,()=>{
  const g=projectKim(b);g.rival=true;
  buf.save();buf.scale(1/S,1/S);
  paintKim(buf,g,parts.nearForearm);buf.restore();fingers(buf,b,0)
 });
 if(mono){
  buf.globalCompositeOperation='source-in';buf.fillStyle='#17182a';buf.fillRect(-400,-150,800,300);
  buf.globalCompositeOperation='destination-over';buf.fillStyle='#e7e2cf';buf.fillRect(-400,-150,800,300);buf.globalCompositeOperation='source-over'
 }
 buf.resetTransform();
 if(active&&!mono){
  const [x,y]=active.at,X=ox+2*x,Y=oy+2*y;
  if(fx.warp&&hard&&t<5)warp(buf,X,Y,t,active.power);
  if(flash)keyflash(buf,X,Y);
  if(fx.impact){
   buf.setTransform(2,0,0,2,ox,oy);
   scatter(buf,x,y,t,active.power,!hard&&!['metal','ground'].includes(active.type),active.type==='ground');
   if(t>=2&&hard)scatter(buf,p.legs[0][2][0],0,t-2,.64,false,true)
  }
 }
 buf.resetTransform();c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.imageSmoothingEnabled=false;
 if(opt.mirror){c.translate(c.canvas.width,0);c.scale(-1,1)}
 drawPixelView(c,buf.canvas,0,0,buf.canvas.width,buf.canvas.height,c.canvas.width,c.canvas.height);c.restore();
 return {ox,oy,mode,f}
}
