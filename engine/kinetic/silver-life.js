// Deterministic, local-clock details. Scrubbing, looping and playback must give
// the same particle positions. A puff belongs to its emission frame, not to the camera.
import {R,add,mix,clamp,ramp,win,rowAt} from './silver-motion.js?v=20261219_224021_gemini';
import {line,oval,poly,headScale} from './silver-art.js?v=20261219_224021_gemini';
import {pulse} from './silver-index.js?v=20261219_224021_gemini';
const {PI,sin,cos,abs,min,max,exp}=Math;
const rand=k=>{let v=sin(3527.176+73.533*k)*42187.318;return v-Math.floor(v)};
import {faceState,lung,outlet} from './silver-face.js?v=20261219_224021_gemini';
function fog(c,x,y,w,h,angle,a,col){
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(angle);c.scale(w,h);
 const grad=c.createRadialGradient(0,0,.03,0,0,1);
 grad.addColorStop(0,col);grad.addColorStop(.45,'#e9fff9a0');grad.addColorStop(1,'#c7fefa00');
 c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
}
// At rest, resolve the short nasal jets, the broader air from the lip
// and the detached roll of warm air separately. Accumulate in stage
// space, so a turn cannot pull the old cloud back through the face.
function quietBreath(c,g,rows,history){
 const tired=g.id==='rest'||!!g.wear,scale=headScale();
 const fade=history?history.gain:tired?1-ramp(g.f,rows.length-12,rows.length-1):1;
 for(let age=tired?32:28;age>=0;age--){
   const k=g.f-age;if(!history&&k<0)continue;
   const p=history?history.sample(age):rows[k];
   if(!p)continue;
   const b=lung(p);
   if(max(b.oral,b.expel)<.025)continue;
   const state=faceState(p,b),front=state.t;
   const sniff=!tired&&k>79&&k<109;
   for(const side of [1,-1,0]){
     const lip=!side,pressure=lip?b.oral:b.expel;
     if(pressure<.025)continue;
     const span=sniff?20:tired?(lip?32:26):(lip?28:24);
     const u=age/span;if(u>=1)continue;
     const theta=k*.226+side*1.87+(tired?3:0),drift=p.x-g.x;
     const [sx,sy]=outlet(state,side,scale);
     const flow=1-(1-u)**2.25,shear=u*u*(3-2*u);
     const reach=sniff?23:lip?(tired?50:43):(tired?38:32);
     const len=flow*reach*(.68+.32*pressure)*(.97+.1*sin(theta)+.045*sin(.57*k));
     const roll=.59*sin(6*u+theta)+.41*sin(10*u+side+theta*.58);
     // Near and far jets part at the nostril rim. They turn outward
     // more strongly in frontal view. Only old air curls upward.
     const angle=state.a+(lip?.45:side===1?.12:.61)+.09*sin(theta+2.3*u);
     const dx=mix(cos(angle),side*.8,front),dy=mix(sin(angle),.69,front);
     const x=sx+drift+len*dx+shear*(4.7+5.4*roll);
     const y=sy+len*dy+shear*((lip?13:9)*roll-(sniff?7:lip?22:14));
     const width=(lip?2.4:1.22)+(sniff?7:lip?16:11)*flow*(.47+.53*u);
     const density=fade*pressure*(1-u)**1.5*(sniff?.26:lip?.104:side<0?.133:.101);
     const tangent=Math.atan2(dy,dx)-shear*(side<0&&sniff?-1.24:1.14);
     fog(c,x,y,width*(1.5-.5*u),width*(.71+.42*u),tangent,density,'#f3fff9');
     if(age<6&&!lip){
       fog(c,x,y,2.28+.22*age,.63+.19*age,tangent,density*(1-age/6)*1.52,'#f5fffe');
     }
     // Keep the edge open. Stagger low-density eddies instead of
     // spreading one opaque cone over the muzzle.
     if(age>3&&age<span-2&&(k+side)%2===0){
       const curl=theta*.84+5.8*u,r=width*(.45+.54*shear);
       const w=.37+.31*sin(PI*u);
       fog(c,x+cos(curl)*r,y+sin(curl)*r,width*w,width*.39,curl+1.37,
         density*.84*sin(PI*u),'#ddfaf7')
     }
   }
 }
}
export function breath(c,g,s,rows,cycles=0,history=null){
 if(g.id==='idle'||g.id==='rest'){quietBreath(c,g,rows,history);return}
 const pace=g.id==='run'||g.id==='charge'||g.id==='stop'||g.id==='leap';
 const span=pace?13:27,scale=headScale();
 for(let age=span;age>=0;age--){
   const k=g.f-age;
   if(!history&&k<0&&!(cycles||s.id==='stop'||s.id==='run'))continue;
   const p=history?history.sample(age):k===g.f?g:rowAt(rows,k);
   if(!p)continue;
   const dur=p.id==='chain'&&!p.slam?13:span;
   if(age>dur)continue;
   const wave=lung(p),roar=p.face==='roar';
   if(!roar&&max(wave.oral,wave.expel)<.03)continue;
   const state=faceState(p,wave),u=age/dur,front=state.t,drift=(p.x-g.x)*.69;
   // Follow the same projected nostrils and lip that were drawn when this
   // parcel left the face. A head turn does not snap old vapour to the nose.
   for(const side of [-1,1,0]){
     const oral=side===0;
     const pressure=oral?(roar?max(wave.oral,.67):wave.oral):wave.expel;
     if(pressure<.03)continue;
     const [sx,sy]=outlet(state,side,scale);
     const stream=side*1.73+k*.27;
     const curl=sin(4.7*u+stream),reach=1-(1-u)**1.7;
     const speed=(oral?40:36)*wave.power*(.79+.21*pressure)*(1+.11*sin(stream));
     const dx=mix(oral?1:.91,side*.49,front),dy=mix(oral?.11:.34+.17*side,.77,front);
     // Once the cheek rests on the ground the last puff escapes sideways,
     // rolling above the soil instead of projecting down through it.
     const direction=p.resting?mix(Math.atan2(dy,dx)+state.a,-.18+.1*side,p.resting):Math.atan2(dy,dx)+state.a;
     const travel=reach*speed*(1-.35*front);
     const x=sx+drift+cos(direction)*travel+u*u*(6*curl+4.7);
     const y=sy+sin(direction)*travel-(oral?17:13)*u*u+u*(6.5*curl+3*sin(7*u+side));
     const width=(oral?2.4:1.28)+u*(oral?19:15);
     const opacity=(history?history.gain:1)*(oral?.079:.095)*pressure*(1-u)**1.68*(1-.17*front);
     fog(c,x,y,width*(1.72-.72*u),width*(.79+.39*u),direction-.98*u,opacity,'#fafffa');
     if(u>.17&&u<.85&&k%2===0){
       const swirl=sin((u-.17)*PI/.68);
       fog(c,x+width*.45*curl,y-width*.47*swirl,width*.74,width*.55,
           direction+2.1*u,.51*opacity*swirl,'#f0fff6')
     }
     if(!oral&&age<8&&side<0){
       const whiff=1-age/8;
       fog(c,x,y,2.8+1.4*u,.62+.7*u,direction,.12*whiff*pressure,'#eefbff');
     }
   }
 }
}
// Leaves tumble with the pressure front and shed droplets, while large chips
// carry the projected momentum of the pads. Each uses its own launch time.
function leaf(c,x,y,u,size,seed){
 const spin=seed*33+u*(6+seed*7),w=size*(.18+.82*abs(cos(spin*1.63)));
 c.save();c.translate(x,y);c.rotate(spin);
 poly(c,[[-size,0],[-size*.12,-w*.54],[size,0],[0,w*.44]],seed>.6?'#446843':'#97aa59');
 poly(c,[[-size,0],[0,-w*.45],[size,0]],seed>.6?'#96ac4c':'#e7c468');
 line(c,[[-size,0],[size*.86,0]],'#594e2c',.47);c.restore()
}
// A launch peels dirt backwards from each last toe. At touchdown the
// first hand or heel displaces more soil than its partner. All fragments
// belong to their original world point, including through the camera move.
function landingSoil(c,g,rows){
 const push=g.air?.a,land=g.air?.b??1,check=g.id==='ram';
 for(let k=max(1,g.f-35);k<=g.f;k++){
   const prev=rows[k-1],a=rows[k],age=g.f-k;
   for(let j=0;j<4;j++){
     const launch=j>1&&prev.support[j]&&!a.support[j]&&
       (check?j===2&&k===g.action.hit+4:k<=push+1);
     const contact=k>=land&&a.support[j]&&!prev.support[j];
     if(!launch&&!contact)continue;
     const pin=launch?prev:a;
     const origin=(j<2?pin.pads[j][0]:pin.legs[j-2][2][0]+(launch?13:4))+pin.x-g.x;
     // A hard plant and the later recovery can share a paw but not a
     // plume. Use the final three exposures of vertical travel to tell
     // them apart. On a retreat the loaded heel displaces soil first.
     const height=v=>j<2?v.pads[j][1]:v.legs[j-2][2][1];
     const drop=height(pin)-height(rows[max(0,k-3)]);
     const energy=drop/32*(check?(j<2?.67:1.38):j<2?1:g.id==='recoil'?2.36:1.18);
     // Only the driving foot sheds dirt at release. Later, lighter
     // recovery steps displace dust without kicking pebbles forward.
     if((g.response||check)&&!launch&&energy<.32)continue;
     const strength=launch?.56:g.response||check?min(.76,energy):k===land?(g.id==='meteor'?1.37:1):.47;
     const back=launch||j>1;
     const n=launch?6:Math.round(9*strength);
     for(let i=0;i<n;i++){
       const seed=j*319+i*17+k*137,r=rand(seed);
       const t=clamp((age-(i%3)*.74)/(13+rand(seed+1)*17+3*strength));
       if(t<=0||t>=1)continue;
       const leafBit=i%4===1;
       const dir=launch||back&&i%3!==0?-1:i%2?-1:1;
       const pace=(26+64*r)*strength,spread=pace*t*(1.92-.92*t);
       const x=origin+dir*spread,y=-4*t*(1-t)*(8+strength*(9+31*rand(seed+3)));
       c.save();c.globalAlpha=clamp(5*(1-t))*(leafBit?.96:.84);
       if(leafBit)leaf(c,x+sin(t*5)*2.8,y,t,2.1+2.9*r,r);
       else{
         const size=.72+1.57*rand(seed+7);
         const phase=r*11+dir*t*6;
         oval(c,x,y,size*1.35,size,'#443321',phase);
         oval(c,x,y-.51*size,size,.49*size,'#eab665',phase);
       }
       c.restore()
     }
     if(age<18){
       const t=age/18;
       fog(c,origin+(back?-1:1)*t*25,-2-6*t,7+t*21,2+t*7,back?.16:-.16,.24*strength*(1-t)**2,'#ffdfae');
     }
   }
 }
}
// Fine clay is driven out under each glove before the heavier crust
// falls back. These marks belong to the floor and remain when the
// actor shifts back. Keep the high plumes behind the black cuffs.
export function heave(c,g,hit,age,front=false){
 if(age<0||age>47||age===2)return;
 c.save();
 for(let j=0;j<2;j++){
   const x=hit.pads[j][0]+hit.x-g.x,dir=j?1:-1;
   if(!front){
     c.globalAlpha=(1-ramp(age,29,47))*.85;
     oval(c,x,1.7,14.3,2.8,'#57371c');
     oval(c,x,.9,12.3,1.8,'#281d15');
     for(let n=0;n<9;n++){
       const dx=(n-4)*3.29,at=x+dx,y=4.3-.012*dx*dx+rand(n+j*5);
       line(c,[[at-1,y],[at+.85,y-.11]],n%2?'#ffd795':'#ad7c41',.84);
     }
   }
   for(let i=0;i<(front?4:8);i++){
     const seed=i*128+39*j+(front?44:6),r=rand(seed),q=rand(seed+81);
     const u=(age-i*.56)/(21+q*17);
     if(u<=0||u>=1)continue;
     const roll=1-(1-u)**2,phase=q*5+6*u,whorl=sin(phase);
     const width=(4+15*roll)*(1+.44*r),rise=(front?8:24)*(1.3-r*.7);
     const X=x+dir*(6+(42+81*r)*roll+whorl*4*roll),Y=.7-rise*roll*(1+.22*whorl);
     const height=(front?.31:.62)*width;
     c.save();c.translate(X,Y);c.scale(dir*width,height);c.rotate(-.13-.24*whorl);
     c.globalAlpha=sin(PI*u)**.55*(1-u)**1.6*(front?.31:.63);
     const cloud=c.createRadialGradient(0,0,.09,0,0,1.3);
     cloud.addColorStop(0,'#fff1b7');cloud.addColorStop(.38,'#e7bc6dbd');
     cloud.addColorStop(.69,'#ba81366e');cloud.addColorStop(1,'#c9ac6800');
     c.fillStyle=cloud;c.fillRect(-1.3,-1.3,2.6,2.6);
     c.restore();
     // Fine grit catches the light at the advancing edge of each curl.
     c.globalAlpha=.84*(1-u)**1.3;
     const tip=X+dir*width*(.87+.22*cos(phase)),y=Y-height*(.47+.46*whorl);
     line(c,[[tip-3*dir,y+1],[tip,y],[tip+.93*dir,y-1.05]],i%2?'#ffeeb9':'#c1934c',.78);
   }
 }
 c.restore();
}
export function details(c,g,s,rows){
 const age=g.f-(s.hit??10000),run=['run','stop','charge','chain'].includes(g.id);
 if(s.id==='beat')for(let i=0;i<pulse.length;i++){
   const d=g.f-pulse[i];if(d<0||d>14)continue;
   const on=rows[pulse[i]],j=i%2,[x,y]=on.pads[j];
   // The coat lifts locally. Only a few motes leave the dark silhouette.
   // No attack rings, damage pause or flash on a social display.
   c.save();c.translate(x+on.x-g.x,y);
   const haze=d/14;
   fog(c,9+10*haze,3-6*haze,8+13*haze,4+8*haze,-.4,.14*(1-haze)**2,'#ffe9c9');
   for(let k=0;k<7;k++){
     const seed=19*i+k+1;
     const u=d/(6.8+rand(seed)*7.2);
     if(u>=1)continue;
     const angle=(j?-.81:-.2)+(rand(seed+97)-.5)*1.9;
     const r=8+(1-(1-u)**2)*(7+rand(seed+144)*17);
     const l=.47+.58*rand(seed+207);
     const x=cos(angle)*r+2.6*sin(u*3+k),y=sin(angle)*r+3.5*u*u;
     c.globalAlpha=(.65-.2*j)*(1-u)**1.2;
     oval(c,x,y,l*(1.75-u),.46*l,k%3?'#ffedca':'#cfb499',angle+u);
   }
   c.restore()
 }
 // The partner presses on open ground. Kick loose two or three
 // grains, never an impact ring or a hit flash on a recovery.
 if(g.other&&g.f>0)for(let k=max(0,g.f-16);k<=g.f;k++){
   const a=rows[k],p=a.other.plant;
   if(!p)continue;
   const {strength,point,sign}=p,x=point[0]+a.x-g.x,dt=g.f-k;
   const q=dt/16;
   fog(c,x+sign*q*12,-2-q*2,5+11*q,1+3*q,-.15*sign,.28*strength*(1-q)**2,'#fceac2');
   c.save();
   for(let j=0;j<4;j++){
     const v=dt/(8+8*rand(17*k+j));if(v>=1)continue;
     const u=1-(1-v)**2,drift=(j?sign:-sign)*strength*(6+16*rand(j+k));
     c.globalAlpha=.9*(1-v)**.65;
     oval(c,x+drift*u,-1-4*strength*v*(1-v)*(5+9*rand(k+j*56)),1.22,.72,
       j%2?'#6f4425':'#ffe69c',drift*.51+v*3.8);
   }
   c.restore()
 }
 const heavy=['slam','catch','catch2','catch3','chain','meteor'].includes(g.id);
 if(g.air||g.response||g.id==='ram')landingSoil(c,g,rows);
 else for(let k=g.id==='run'||g.id==='stop'?g.f-42:max(0,g.f-42);k<=g.f;k++){
   const a=rowAt(rows,k),d=g.f-k;
   const hit=k===s.hit&&heavy;
   const prev=run&&rowAt(rows,k-1);
   const part=prev?a.support.findIndex((v,j)=>v&&!prev.support[j]):-1;
   const skid=part>=0&&!a.slam;
   if(!skid&&!hit)continue;
   const n=hit?22:3;
   // A palm impact must throw dirt from that palm, even while the rear
   // foot is still swinging a full body length behind it.
   const at=g.other?a.other.chest[0]:hit?a.pads[1][0]:part<2?a.pads[part][0]:a.legs[part-2][2][0];
   for(let i=0;i<n;i++){
     const seed=a.f*77+i*13,r=rand(seed),side=skid?-1:i%2?-1:1;
     const u=clamp((d-i%4)/(20+r*22));if(u<=0||u>=1)continue;
     const spread=skid?50:137,reach=side*(r*spread+19)*(u*(1.58-.58*u));
     const h=4*u*(1-u)*(7+rand(seed+2)*(skid?23:73));
     const origin=hit&&a.slam?a.pads[side<0?0:1][0]:at;
     const x=origin+a.x-g.x+reach,y=-h;
     c.save();c.globalAlpha=clamp((1-u)*4);
     if(i%3===0)leaf(c,x,y,u,3+rand(seed+9)*4,r);
     else {
       const scale=1.25+rand(seed+7)*2.3;
       c.translate(x,y);c.rotate(r*34+u*5);
       poly(c,[[-scale,-.4*scale],[0,-scale],[scale,0],[.3*scale,.75*scale],[-scale,.6*scale]],'#433c31');
       line(c,[[-scale,-.4*scale],[0,-scale],[scale,0]],'#d4ad70',.9);
     }
     c.restore();
   }
 }
 if(age>=0&&age<29&&heavy){
   const hit=rows[s.hit];
   const ox=(g.other?hit.other.chest[0]:g.air?.5*(hit.pads[0][0]+hit.pads[1][0]):hit.pads[0][0])+hit.x-g.x;
   c.save();c.globalAlpha=1-ramp(age,11,28);
   for(let i=0;i<6;i++){
    // The two cracks start at the outer edges of the planted knuckles.
    let p=hit.slam?[hit.pads[i%2][0]+hit.x-g.x+(i%2?6:-6),.9]:[ox+(i%2?17:-13),.9];
    for(let k=0;k<min(5,1+age);k++){
      const q=add(p,(i%2?1:-1)*(4+rand(i*72+k)*10),rand(k+i*6)*5.3);
      line(c,[p,q],'#392e25',1.55-.24*k);p=q
    }
   }
   c.restore()
 }
}
