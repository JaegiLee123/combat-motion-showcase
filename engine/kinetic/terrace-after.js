import {breath as exhale} from './silver-life.js?v=20261219_224021_gemini';
import {guardFlash,pulse} from './average-together.js?v=20261219_224021_gemini';
import {reach} from './silver-fx.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {line,poly,oval,paintApe} from './silver-art.js?v=20261219_224021_gemini';
import {stamp,size,roster,LOW,nearest,signal,noticed,stones,gravity} from './terrace-score.js?v=20261219_224021_gemini';
import {relief} from './terrace-ravine.js?v=20261219_224021_gemini';
import {clamp,mix} from './average-math.js?v=20261219_224021_gemini';
const {abs,cos,sin,min,max,PI,exp}=Math;
const guard=m=>m.kind==='guard'||m.kind==='parry';
const obstacle=m=>m.kind==='hazard'||m.kind==='timber';
const hit=m=>obstacle(m)||m.kind==='hit'||m.kind==='counter'||m.kind==='collision';
const quake=m=>['break','crack','land','split','pound'].includes(m.kind);
const heavy=m=>obstacle(m)||m.kind==='collision'||m.kind==='hit'&&!['jaw','rushHit','wheel'].includes(m.part)||m.kind==='crack'||m.kind==='break'||m.kind==='land'&&m.level>1.6;
export function shock(q,events,f){
 let dx=0,dy=0;
 for(const m of events){
   const t=f-m.f;
   if(t<0||t>14||(!hit(m)&&!quake(m))||m.level<1||abs(m.x-q.x)>q.w/2)continue;
   const level=m.level*(heavy(m)?3.15:m.part==='wheel'&&m.f===310?4.6:1.4)*exp(-.25*t);
   dx+=m.side*level*cos(t*1.48)*(quake(m)?.35:1);
   dy+=level*cos(t*1.68)*(quake(m)?.92:.42);

 }
 return {...q,x:q.x+2.4*Math.tanh(dx/3.6),y:q.y+3.6*Math.tanh(dy/4)}
}
const pos=(v,pt)=>{
 const d=v.side*(v.i?1:size),s=v.i?1:size;
 if(v.roll){
    const h=v.g.hip[1],a=pt[0]*d,b=pt[1]-h;
    return [v.x+a*cos(v.roll)-b*sin(v.roll),v.y+h+a*sin(v.roll)+b*cos(v.roll)]
 }
 return [v.x+d*pt[0],v.y+s*pt[1]]
};
// Velocity-scaled sweeps. Stop sampling at a reversal, a held frame or a change of lead.
function sweep(c,pts,r,color,edge){
 const list=[];
 let dx=0,dy=0;
 for(let j=0;j<pts.length-1;j++){
   const [x,y]=pts[j],u=x-pts[j+1][0],v=y-pts[j+1][1],len=Math.hypot(u,v);
   if(len<.56||(j&&u*dx+v*dy<=0))break;
   if(!j){dx=u;dy=v}
   list.push([x,y,-v/len,u/len])
 }
 if(!list.length||Math.hypot(dx,dy)<2.5)return;
 const last=list.at(-1);
 list.push([...pts[list.length],last[2],last[3]]);
 const n=list.length;
 const strip=(w,offset,ink)=>{
   const points=s=>list.map(([x,y,u,v],j)=>{
     const k=r*(offset+s*w*(1-j/(n-1))**.72);
     return [x+u*k,y+v*k]
   });
   poly(c,[...points(1),...points(-1).reverse()],ink)
 };
 strip(1,0,color);strip(.34,.32,edge);strip(.065,-.65,'#fffcedd9')
}
// The leading crescent passes in front of the group, the retreating
// edge behind it. Both arcs use the angle of the same planted actor.
export function orbit(c,v,f,front){
 const g=v.g;
 f=g.f+272;
 if(g.id!=='spin'||f<302||f>=324)return;
 const u=clamp((f-302)/3)*(1-clamp((f-318)/5));
 c.save();c.translate(v.x,v.y-78);c.rotate(.07*cos(g.spin));
 for(let j=0;j<4;j++){
    const h=25+j*4,w=140+j*6;
    const a=g.spin-(j%2?PI:0)-.13*j;
    const point=(theta,b)=>[cos(theta)*(w+b),sin(theta)*(h+b*.7)+2.2*j];
    for(let n=0;n<51;n++){
       const k=n/51,t=a-PI*1.32*k;
       if((sin(t)>0)!==front)continue;
       const r=(j===0?6:2.6)*(1-k),b=t-PI*1.34/51;
       c.globalAlpha=u*(1-k)*(j===0?.84:.69);
       poly(c,[point(t,r),point(t,-r),point(b,-r),point(b,r)],j%2?'#ffc25f':'#fff9cf')
    }
 }
 c.restore()
}
function launch(c,v,f,who){
 if(v.g.id!=='ram'||v.g.f<29||v.g.f>40||f<1)return;
 const history=[],d=v.side;
 for(let n=f-1;n>=max(0,f-6);n--){
   const u=roster[0][n],past=history.at(-1)||v;
   if(u.g.id!=='ram'||u.side!==d||(past.x-u.x)*d<.35)break;
   history.push(who(u,n))
 }
 if(!history.length)return;
 const opacity=clamp((v.x-history[0].x)*d/12);
 for(let n=history.length-1;n>=0;n--){
   const t=history[n];
   c.save();c.translate(t.x,t.y);c.rotate(t.angle||0);c.scale(d*size,size);
   c.globalAlpha=opacity*(1-n/history.length)*.44;
   paintApe(c,{...t.g,bare:true,ravine:true},n%2?'ink':'echo');c.restore()
 }
 const travel=(v.x-history.at(-1).x)*d;
 c.save();c.translate(v.x,v.y);c.scale(d,1);c.globalAlpha=opacity;
 for(let j=0;j<18;j++){
   const y=-(16+j*5.2),w=travel*(.7+j%4*.39),x=-22+(j*23%40);
   poly(c,[[x,y-1.65],[x+18,y],[x,y+1.4],[x-w,y+3]],j%3?'#fff8d4c8':'#ee863ac7')
 }
 c.restore()
}
export function trails(c,cast,events,f,who){
 const gorilla=cast.find(v=>!v.i);
 if(gorilla){
   launch(c,gorilla,f,who);
   if(gorilla.g.id==='spin'&&gorilla.g.f>=35&&gorilla.g.f<=45){
     for(let j=2;j>0;j--){
       const prev=who(roster[0][f-j],f-j);
       if(gorilla.g.spin-prev.g.spin<.25)continue;
       c.save();c.translate(prev.x,prev.y);c.rotate(prev.angle||0);
       c.scale(prev.side*size,size);c.globalAlpha=j===1?.27:.14;
       paintApe(c,{...prev.g,bare:true},'echo');c.restore()
     }
   }
 }
 for(const v of cast){
   const id=v.i,p=v.g;
   const event=events.find(m=>!obstacle(m)&&(hit(m)||guard(m)||m.kind==='crack')&&f-m.f>=-2&&f-m.f<=1&&(m.i===id||!id));
   const travel=['air','drive','skid','grip','rush','hang','cargo'].includes(v.mode)||p.id.startsWith('path-');
   if(!event&&!travel)continue;
   const trail=[];
   for(let j=f;j>=max(0,f-10);j--){
     const a=who(roster[id][j],j);
     if(a.side!==v.side||travel&&a.g.id!==p.id)break;
     trail.push(a)
   }
   if(event&&event.kind!=='collision'){
     const hand=event.kind==='counter'||event.kind==='parry';
     if(!!id===hand&&!['cling','jaw','wrap','rushHit'].includes(event.part)){
       const points=trail.map(a=>pos(a,id?['foot','heel'].includes(event.part)?a.g.feet[event.limb||0]:event.part==='tackle'?a.g.arms[0][0]:a.g.arms[event.limb||0][2]:
          event.part==='shoulder'?a.g.shoulders[0]:a.g.pads[event.part==='far'?1:0]));
       sweep(c,points,guard(event)?7:id?12:19,id?'#44c4da78':'#ff923d99',id?'#ddffffdd':'#fff6a0ee')
     }
   }
   if(travel&&trail.length>1){
     const [x,y]=pos(v,p.head),[u,w]=pos(trail[1],trail[1].g.head);
     const speed=v.carried?Math.hypot(x-u,y-w):Math.hypot(v.x-trail[1].x,v.y-trail[1].y);
     if(speed<2.45&&v.mode!=='grip')continue;
     c.save();c.globalAlpha=clamp(speed/6,.35,1);
     sweep(c,trail.map(a=>pos(a,a.g.head)),id?13:19,id?'#f6722077':'#51557799',id?'#ffd486aa':'#efe9ffbc');
     sweep(c,trail.map(a=>pos(a,a.g.hip)),id?8:14,'#4d6d895b','#dfffffb3');
     if(v.carried&&speed>=7){
        const path=trail.slice(0,7);
        sweep(c,path.map(a=>pos(a,a.g.arms[1][2])),2.6,'#efc0738e','#ffefd8d2');
        sweep(c,path.map(a=>pos(a,a.g.feet[1])),1.9,'#98e6eb82','#f1fdffdb')
     }
     c.restore()
   }
 }
}
export function accent(v,events,f){
 const m=events.find(m=>abs(m.f-f)<=1&&(hit(m)||guard(m)||m.kind==='crack'));
 if(!m||obstacle(m)||m.kind==='collision')return v;
 const isKim=m.kind==='counter'||m.kind==='parry';
 if(!v.i&&!isKim&&v.g.id!=='spin'&&!['rushHit','jaw','press','hammer'].includes(m.part))return {...v,g:reach(v.g,take(v.g.id))};
 if(!isKim||v.i!==m.i||['cling','wrap','tackle','shove'].includes(m.part))return v;
 const k=[.45,1,.31][f-m.f+1]*(guard(m)?.52:1);
 const leg=['foot','heel'].includes(m.part),j=m.limb||0,key=leg?'legs':'arms';
 const g=v.g,chains=g[key].slice(),[a,b,d]=chains[j],dist=Math.hypot(d[0]-a[0],d[1]-a[1])||1;
 const ext=leg?4.2:3.6,boost=t=>[t[0]+(d[0]-a[0])*k*ext/dist,t[1]+(d[1]-a[1])*k*ext/dist];
 chains[j]=[a,b,boost(d)];
 return {...v,g:{...g,id:g.id+'-extension-'+f,[key]:chains}}
}
// The stones are separate from hit effects, so they remain readable with all FX disabled.
export function projectiles(c,f,o){
 for(const {release,h,d,p0,p1} of stones){
   if(f<=release||f>h+25)continue;
   const path=j=>{
     const u=clamp((j-release)/(h-release)),b=max(0,j-h);
     return [mix(p0[0],p1[0],u)-d*b*2,mix(p0[1],p1[1],u)-.5*gravity*(j-release)*max(0,h-j)+b*2.35+.5*gravity*b*b]
   };
   const p=path(f);
   if(o.boost&&f<h)sweep(c,[p,path(f-1),path(f-2),path(f-3)],4,'#f4cf9288','#fff9d3');
   c.save();c.translate(...p);c.rotate(f*.43);c.scale(1-clamp((f-h-16)/9),1-clamp((f-h-16)/9));
   poly(c,[[-7,-1],[-2,-6],[4,-4],[7,1],[3,5],[-4,4]],'#282c38');
   poly(c,[[-5,-1],[-2,-4],[4,-3],[1,1]],'#c6baa2');c.restore()
 }
}
export function alerts(c,cast,f,z){

 for(const v of cast){
   const a=f-signal[v.i];
   if(!noticed(v.i,f)||a<0||a>20)continue;
   const k=clamp((a+1)/3)*(1+.23*exp(-((a-3)**2)/3))*(1-clamp((a-16)/4));
   c.save();c.translate(v.x+v.g.head[0]*v.side,v.y+v.g.head[1]-43-7*clamp(a/5));
   c.rotate(.13*v.side-.19*v.side*exp(-.34*a));c.scale(k,k);
   const rim='#28182a';
   for(const d of [-1,1])poly(c,[[d*18,-22],[d*36,-36],[d*33,-25],[d*19,-16]],'#fff5b7');
   poly(c,[[-15,-42],[-10,-48],[13,-48],[17,-43],[9,-8],[-8,-7]],rim);
   poly(c,[[-10,-42],[11,-42],[5,-12],[-4,-12]],'#ff5924');
   poly(c,[[-10,-42],[11,-42],[8,-28],[-7,-23]],'#ffdf36');
   poly(c,[[-8,-41],[1,-41],[-7,-29]],'#fffcc7');
   oval(c,0,4,10,10,rim);oval(c,0,4,5.6,5.6,'#ffdc33');
   c.restore()
 }
}

function spray(c,x,y,t,k,water,s){
 if(t<0||t>31)return;
 c.save();c.translate(x,y);c.scale(s,1);
 const p=t/31,power=1-p;
 c.globalAlpha=power**1.5;
 if(k>.45){
   c.strokeStyle=water?'#d4fffa':'#fff1bc';c.lineWidth=1.6*power;
   c.beginPath();c.ellipse(0,0,(8+p*106)*k,(1+p*12)*k,0,0,2*PI);c.stroke()
 }
 for(let j=0;j<7*k;j++){
   const side=j%2?-1:1,phase=j*37.172,r=(.48+.43*cos(phase)),h=(3+r*9)*k;
   const X=side*(j*1.6+r*(1-power**3)*76)*k,Y=-(3+p*h*.7);
   oval(c,X,Y,(3+h*p*1.6),2+h*p*.8,water?'#e6fffb53':'#ffd48062',.14*side)
 }
 for(let j=0;j<17*k;j++){
   const u=j*24.459+s,dir=j%2?-1:1;
   const X=dir*(7+t*(1+cos(u)*.85)*k*1.7),V=(1.9+sin(u)*1.62)*k;
   const Y=-2-t*V+.171*t*t;
   if(Y>0)continue;
   const h=(1.6+.95*cos(u*27))*min(2,k);
   if(water)line(c,[[X,Y],[X-dir*h*.65,Y+h*(V-.34*t)]],j%3?'#d8fffa':'#8fddd8',h);
   else poly(c,[[X-2*h,Y],[X+h,Y-h],[X+1.28*h,Y+h],[X,Y+1.6*h]],j%3?'#775338':'#c5a058')
 }
 c.restore()
}
function burst(c,point,m,t){
 const big=heavy(m)||m.part==='wheel'&&m.f===310,end=m.f===stamp(4209)-90,move=roster[0][m.f].g.id,k=(end?1.02:big?.78:m.part==='wheel'?.59:m.kind==='counter'?m.level>.94?.5:.32:.28);
 if(t<0||t>14)return;
 const age=t/15,fade=(1-age)**1.7;
 c.save();c.translate(...point);c.scale(k*(m.side||1),k);
 c.rotate(quake(m)?-1.36:m.part==='far'?.3:m.part==='shoulder'?-.07:-.23);
 if(big&&(m.kind==='hit'||m.kind==='collision')){
   c.save();c.globalAlpha=fade;
   const upper=move==='scoop',ram=move==='ram';
   if(upper||!ram){
     // Crescent of displaced air follows an uppercut or a low sweeping palm.
     c.rotate(upper?-.46:.47);c.scale(1,upper?1:-1);
     for(let j=0;j<3;j++){
       c.beginPath();
       const w=37+8*j+t*2;
       c.moveTo(-91,53+t*4);
       c.quadraticCurveTo(w-16,34,w,-67-t*5);
       c.quadraticCurveTo(w-2,43+t*2,-91,53+t*4);
       c.fillStyle=['#ff7529b8','#fff7ad','#ffffffe6'][j];c.fill()
     }
   }else{
     for(let j=-2;j<=2;j++){
       const x=18-t*4,y=j*16;
       poly(c,[[x-140,y-1],[x-22,y-3],[x+7,y],[x-83,y+1]],j%2?'#ef9454a0':'#fffac9d8')
     }
   }
   c.restore()
 }
 if(big&&t<3){
   // A brief radial penumbra leaves the two silhouettes exposed.
   const gradient=c.createRadialGradient(0,0,35,0,0,256);
   gradient.addColorStop(0,'#20182900');gradient.addColorStop(1,t?'#27163433':'#1b14255d');
   c.fillStyle=gradient;c.fillRect(-2400,-2400,4800,4800);
   for(let j=0;j<24;j++){
     const a=j*2.399+m.f/11,l=125+(j*31%88)+t*19,w=4+j%5;
     c.save();c.rotate(a);
     poly(c,[[l,-2],[l+164,w],[l+229,-w-2]],j%3?'#fffff080':'#1d1d3652');c.restore()
   }
 }
 c.globalAlpha=fade;
 if(!t){
    const g=c.createRadialGradient(0,0,1,0,0,109);
    g.addColorStop(0,'#ffffffee');g.addColorStop(.3,'#ffe986a8');g.addColorStop(1,'#ff5a1e00');
    c.fillStyle=g;c.fillRect(-115,-115,230,230)
 }
 for(let j=0;j<(big?16:11);j++){
   const r=4+t*(3.9+j%5*.74),s=(((j*17+m.f)%29)+20)*(1-age);
   const a=2.399*j+m.f*.79;
   c.save();c.rotate(a);
   const L=s*(j%3?.72:1.66),b=1+j%4;
   if(t<3)poly(c,[[r-4,0],[r+15,-b-3],[r+L+13,0],[r+14,b+3]],end?'#1b112d':'#462338dd');
   poly(c,[[r-2,0],[r+13,-b],[r+L+8,0],[r+8,b]],j%2?'#fffeda':'#ffb129');
   if(t<6)poly(c,[[r-5,0],[r+13,-1.5],[r+L*.97,0],[r+8,1.5]],'#ffffff');
   c.restore()
 }
 if(t<4){
   const rad=16+t*12;
   oval(c,0,0,15-t*3.5,11-t*2.7,'#ffffee');
   c.strokeStyle='#fffce7';c.lineWidth=3.3-t*.6;
   c.beginPath();c.ellipse(0,0,rad*.57,rad*1.31,.29,-1.4,2.37);c.stroke()
 }
 if(big&&t>0&&t<=10){
   c.strokeStyle='#ffedbd';c.lineWidth=2*(1-age);
   for(let j=0;j<3;j++){
     c.beginPath();c.ellipse(8+j*9+t*3,0,13+t*2+j*1.8,26+t*4+j*5,.2,-1.06,.98);c.stroke()
   }
 }
 c.restore()
}
export function flashes(c,events,cast,f,o){
 for(const m of events){
   const t=f-m.f;
   if(t<0||m.kind==='miss'||t>31)continue;
   const Y=m.y+relief(m.x,nearest(m.x,m.y,f)),point=[m.x,Y];
   if(m.kind==='cast'&&['vault','pitch','heave'].includes(m.part)&&t<10&&o.fx){
      // A few short compression lines at the wrist. The spread follows
      // the launch vector, and stays behind as the passenger moves on.
      const a=roster[m.i][m.f].centre,b=roster[m.i][m.f+2].centre;
      const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
      c.save();c.translate(...point);c.rotate(ang);c.globalAlpha=(1-t/10)**1.6;
      for(let j=0;j<7;j++){
         const dir=j%2?1:-1,y=dir*(14+3*j+t*1.8),r=29+8*(j%3)+2*t;
         const xx=t*3-4*j;
         poly(c,[[xx-r,y+dir*6],[xx+7,y-2*dir],[xx+22,y-dir*6],[xx-6,y-2*dir]],
           j%3?'#fffae0ca':'#ee9e55ac')
      }
      c.restore();continue
   }
   if(m.kind==='snatch'&&o.fx&&t<7){
      c.save();c.translate(...point);c.globalAlpha=1-t/7;
      for(let k=0;k<5;k++){
        c.rotate(2*PI/5);poly(c,[[11+t,-3],[26+2*t,0],[13+t,3]],k%2?'#ffc567':'#fffbdc')
      }c.restore();continue
   }
   if(m.kind==='drum'){
     if(o.fx&&t<9){
       const v=cast[0],g=v.g,hand=g.pads[Number(m.part.slice(-1))];
       const [x,y]=pos(v,hand),u=t/9;
       c.save();c.translate(x,y);c.globalAlpha=(1-u)**1.6;
       for(const d of [-1,1]){
         c.beginPath();c.ellipse(0,0,16+u*53,10+u*36,.25,d<0?2.42:-.72,d<0?3.86:.72);
         c.strokeStyle='#fff0bd';c.lineWidth=2.6*(1-u);c.stroke();
         for(let n=0;n<3;n++){
           const a=d*(18+u*(41+16*n));
           poly(c,[[a,4*n-1],[a+d*(10+6*u),n*10],[a,4*n+1]],'#ffdd8c')
         }
       }c.restore()
     }
     continue
   }
   if(quake(m)||m.kind==='step'){
     if(!o.fx)continue;
     const water=m.y===LOW;
     spray(c,m.x,Y,t,m.level,water,m.side);
     if(m.kind==='break')for(const [x,k]of [[967,1.83],[1097,1.2],[1432,1.82],[1493,1.27]])spray(c,x,Y,t,k,true,x<1200?-1:1);
     if((m.part==='hammer'||m.kind==='pound')&&water){
        c.save();c.translate(m.x,Y);
        for(const d of [-1,1]){
           c.save();c.scale(d,1);
           for(let j=0;j<87;j++){
              const u=t-(j%7)*.6;if(u<0)continue;
              const dx=2+(j*17%71)*.104,dy=1+(j*19%61)*.124;
              const a=u*dx+10*sin(j),b=u*(.141*u-dy);
              if(b>1)continue;
              c.globalAlpha=(1-t/32)**1.4;
              const w=1+(j%5);
              poly(c,[[a,b],[a+w,b-w],[a+w*2.3,b+w],[a-1.8*dx,b+1.5*dy]],j%3?'#a4eadf':'#fffef4')
           }
           c.restore()
        }
        c.globalAlpha=(1-t/32)**1.7;
        c.beginPath();c.ellipse(0,4,42+8*t,5+.84*t,0,0,2*PI);c.strokeStyle='#dcfff5';c.lineWidth=3;c.stroke();
        c.restore()
     }else if(m.kind==='crack'||m.kind==='land'&&m.level>=2)burst(c,point,m,t);
     continue
   }
   if(m.kind==='grip'||m.kind==='windup')continue;
   if(['jaw','cling','wrap'].includes(m.part)){
     if(o.fx&&t<8){
       c.save();c.translate(...point);c.globalAlpha=1-t/8;
       for(let j=0;j<7;j++){
         c.rotate(PI*2/7);
         poly(c,[[17+2*t,-2],[28+3*t,0],[16+2*t,2]],j%2?'#ffae4b':'#fffad1')
       }c.restore()
     }
     continue
   }
   if(guard(m)){
     if(o.fx){
       c.save();c.translate(...point);c.scale(1.48,1.48);
       guardFlash(c,[0,0],t);c.restore()
     }
     continue
   }
   if(!hit(m)&&m.kind!=='stone')continue;
   if(o.warp&&hit(m))pulse(c,point,t);
   if(o.fx)burst(c,point,m,t)
 }
}


// Two layers of bridge grit. Dust shears outward from the pivot shoe,
// then drifts. Fragments land on the ridged deck under scene gravity.
export function grit(c,v,f,front){
 if(v.g.id!=='spin')return;
 const t=v.g.f-30;
 if(t<0||t>58)return;
 const rand=n=>{const x=sin(9.451*n+17.311)*7543.164;return x-Math.floor(x)};
 c.save();
 c.translate(v.x,v.y);
 for(const d of [-1,1]){
   c.save();c.scale(d,1);
   const lag=t-(d>0?0:4);
   if(lag>=0&&lag<19){
     const u=lag/19,alpha=(1-u)**1.8;
     c.globalAlpha=alpha*(front?.5:.76);
     for(let j=0;j<13;j++){
       const r=rand(201+j*d),x=16+(50+193*r)*(1-(1-u)**3),h=5+r*31;
       const y=-u*(1-u)*h*2-4;
       poly(c,[[x-45,y+4],[x+18,y-2],[x+24,y-6*r],[x-44,y+1]],j%3?'#dec28c':'#ffedb8')
     }
   }
   for(let j=0;j<(front?33:64);j++){
     const n=j+65*(d+1)+(front?300:0),r=rand(n),s=rand(n+61),w=rand(n+123);
     const age=lag-((r*10)|0)-(j%4===0?9:0);
     const span=20+25*s;
     if(age<0||age>=span)continue;
     const k=age/span,p=1-exp(-age*.11);
     const x=10+r*68+(34+w*190)*p;
     const y=-(front?3:5)-(front?19:54)*s*p-age*(front?.16:.40)*w+sin(k*5+s*8)*3;
     const a=(front?.63:.95)*(1-k)**1.13*min(1,age*.65);
     const rr=(6+r*19)*(.38+k*1.1)*(front?.7:1.13);
     c.globalAlpha=a;
     const puff=(x,y,s,h,col)=>{
       c.fillStyle=col;
       for(let i=-3;i<=3;i++){
         const wide=s*(1-Math.abs(i)**2*.068);
         c.fillRect(Math.round(x-wide),Math.round(y+i*h/3),Math.round(2*wide),Math.ceil(h/3)+1)
       }
     };
     puff(x,y,rr*1.48,rr*.77,front?'#8b6544':'#775638');
     puff(x+rr*.18,y-rr*.22,rr*1.30,rr*.61,'#c8a574');
     c.globalAlpha=a*.78;
     puff(x+rr*.22,y-rr*.41,rr*.89,rr*.38,'#eed8aa')
   }
   for(let j=0;j<(front?29:42);j++){
     const n=j+(front?99:340)+d*7,r=rand(n),s=rand(n+119),age=lag-(rand(n+55)*11|0);
     if(age<0)continue;
     const x=9+36*s+(2+6*r)*age,deck=relief(v.x+d*x,0);
     const y=-(1.2+3.4*s)*age+gravity*age*age*.5-1;
     if(y>deck)continue;
     const w=1+rand(n+71)*3.8;
     c.save();c.translate(x,y);c.rotate(age*(.12+.39*r));c.globalAlpha=min(1,(deck-y)*.66);
     poly(c,[[-w,-.3*w],[-w*.32,-.78*w],[w,.18*w],[w*.48,w],[-w,w*.4]],j%3?'#49362a':'#80714b');
     line(c,[[-w,-w*.33],[.57*w,-w*.16]],'#ead39f',1);c.restore()
   }
   c.restore()
 }
 c.restore()
}

// Replay the existing nasal and mouth emitters at the actual exposed
// head position. History uses the film clock, including holds and changes
// of pace. A turn never mirrors the exhaled cloud across the screen.
export function pant(c,v,f){
 const {g,side:d}=v;
 if(g.rear)return;
 c.save();c.translate(v.x,v.y);c.rotate(v.angle||0);c.scale(d*size,size);
 exhale(c,g,g,null,0,{
    gain:v.weak?3.45:g.wear?2.9:2.12,
    sample(age){
       const a=roster[0][f-age];
       if(!a||a.side!==d||a.g.rear||a.g.id!==g.id)return null;
       if(!age)return g;
       const dy=(a.y-v.y)/size;
       const dx=d*(a.x-v.x)/size;
       if(abs(dx)>64||abs(dy)>45)return null;
       return {...a.g,x:g.x+dx,head:[a.g.head[0],a.g.head[1]+dy]}
    }
 });
 c.restore();
 if(!v.weak)return;
 c.save();
 const [x,y]=pos(v,v.g.head);
 for(let n=0;n<3;n++){
    const k=(v.g.f+14*n)%43/43;
    c.globalAlpha=Math.min(1,k*6,(1-k)*4);
    const xx=x-d*(19+n*4+9*k),yy=y-17+k*k*39;
    poly(c,[[xx+d*2,yy-7],[xx+3,yy+1],[xx+1,yy+4],[xx-3,yy+2],[xx-3,yy-1]],'#162c42');
    oval(c,xx,yy,1.8,2.9,'#90efff');oval(c,xx-.6,yy-1,.9,1.4,'#f5ffff')
 }
 c.restore()
}

