// X towards the partner, Y down, Z towards the viewer. All joints solved
// before side projection. Feet pivot at the ball, shoulder roll lags the hips.
import {local,MAT_Y} from './build.js?v=20261221_092647_codex';
import {track,hinge,ramp,add,mul,length} from './ohtani-motion.js?v=20261221_092647_codex';
import {clips} from './julien-score.js?v=20261221_092647_codex';
import {kickBody,kickState,swingLeg,kickGuard} from './julien-kicks.js?v=20261221_092647_codex';
const rad=Math.PI/180, sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad);
const cap=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const sub=(a,b)=>add(a,mul(b,-1)), mix=(a,b,k)=>add(a,mul(sub(b,a),k));
const windowAt=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const pulse=(f,a,b,d)=>windowAt(f,a,b,b,d);
export const lengths={thigh:17.65,shin:17.45,arm:15.1,forearm:15.7};
export const nearest=(s,f)=>s.events.reduce((a,v)=>!a||Math.abs(v.frame-f)<Math.abs(a.frame-f)?v:a,null);
export const low=e=>e.kind==='body';
const legs=e=>['teep','knee'].includes(e.action);
const slow=e=>['hook','over','upper','liver','check'].includes(e.action);
const rest=[0,0,7,42,3,0];
// Body tracks apart from walking and impact impulses. Each knot contains
// frame, weight shift, compression, spine, shoulder yaw, chin, shoulder bank.
const acting={
 range:[[9,-1,1,5,45,3,1],[15,.4,0,7,50,4,2],[33,0,1.6,5,49,3,1],[54,2,1.9,11,19,6,2],[71,-3,1,5,36,7,0]],
 corner:[[9,.8,1,8,39,6,2],[29,1,.2,10,45,4,1],[44,1,2.7,14,46,8,4],[67,-1,2.5,10,24,5,-4],[84,-1,1.7,9,50,5,2],[107,1,2,14,12,9,4],[123,-1,.6,5,35,5,0]],
 tie:[[10,-2,1,4,38,5,0],[23,1,4,16,30,12,5],[34,1,5,20,15,14,7],[43,-1,4,13,7,10,4],[54,1,6,19,26,12,0],[65,0,3,11,32,8,-2],[78,-2,1,3,41,5,0],[97,0,1,9,45,3,2]],
 pull:[[9,-2,1,4,39,4,0],[17,-7,.4,-13,51,3,-4],[22,-6,1,-9,54,4,-3],[29,-2,2.5,1,48,5,0],[39,1,0,11,37,3,3],[50,0,2,10,12,6,2],[64,0,1,5,32,4,0]],
 level:[[14,-1,3,14,45,5,3],[25,0,5,18,38,4,0],[33,0,3,14,39,7,1],[44,2,1,11,56,6,2],[48,-1,1,5,49,5,1],[65,0,1,9,17,6,0]],
 pivot:[[12,-2,2,6,30,5,-1],[21,-3,2,4,18,6,-2],[33,-2,1,2,56,2,4],[45,0,.4,6,47,5,2],[70,-1,1,7,39,4,1]],
 shell:[[8,-2,2,10,46,9,-1],[15,-2,5,19,51,12,-4],[19,-4,6,20,43,14,-6],[28,-1,4,12,40,6,2],[36,0,4,10,36,7,4],[51,1,1,8,17,6,-2],[74,0,2,8,41,8,1],[86,1,1,11,39,5,2],[98,0,2,10,27,7,2]],
 split:[[8,.6,1,8,49,6,0],[13,0,1,11,57,6,0],[19,-2,1,6,45,3,2],[42,0,3,11,22,7,-3],[61,-1,3,14,43,9,2],[76,1,2,13,39,6,6],[89,2,2,16,16,8,3]],
 miss:[[22,0,1,9,40,4,2],[30,1,1,12,18,5,5],[37,6,4,24,-17,12,10],[46,2,3,19,2,9,4],[57,-2,1,7,26,3,0],[70,0,1,5,43,4,0]],
 idle:[[22,-1,.7,6,41,2,-1],[39,.4,1.5,9,47,5,2],[64,1,-.5,8,43,3,1],[88,-1,1,5,37,6,0],[106,-1.5,.4,5,40,4,-1],[132,1,1.1,8,47,2,1]],
 advance:[[11,1.5,1.7,10,48,4,1],[25,2.2,1,12,43,6,0],[42,1,1.4,8,35,4,-1],[52,.4,0,6,42,3,0]],
 retreat:[[12,-2,1,2,47,3,0],[23,-2,1,1,52,3,1],[38,-1,1.5,4,46,4,2],[50,0,.3,7,39,4,0]],
 probe:[[15,1,1,9,53,4,-2],[26,-2,.3,5,39,2,1],[37,1,2,12,56,6,-3],[43,0,.5,8,45,3,0],[52,1,1,8,53,4,-1],[66,-2,0,5,40,3,1]],
 fade:[[12,1,1,8,48,5,1],[22,-6,.7,-16,53,5,-4],[28,-5,1.4,-10,45,5,0],[38,-1,3,5,33,7,2],[50,1,1,10,42,4,1]],
 roll:[[12,-2,3,13,55,5,0],[22,0,8,26,53,7,7],[30,4,10,30,29,9,3],[39,2,4,16,6,5,-6],[48,-1,1,5,22,3,-3],[65,0,1,8,46,4,0]],
 parry:[[11,1,0,6,39,5,1],[17,-2,1,5,55,4,-2],[26,-1,.5,6,47,3,0],[47,0,1,9,37,4,0]],
 cover:[[12,-1,3,12,40,9,-1],[17,-2,3,11,48,7,0],[20,-4,4,3,52,-2,-3],[32,0,2,13,39,11,1],[45,-2,6,22,31,13,4],[49,-3,7,26,20,14,6],[63,-2,3,15,32,7,1],[79,0,.7,7,42,4,0]],
 brace:[[14,-1,3,13,45,9,-2],[27,1,4,21,19,12,1],[37,2,5,23,16,14,5],[44,-1,5,17,5,9,-3],[56,2,6,23,19,12,5],[67,1,3,13,29,7,1],[78,-1,1,3,39,5,0]],
 switch:[[11,.4,1,10,49,3,1],[18,2,0,11,61,3,-4],[24,-1,1,4,55,6,2],[30,-3,3,-3,24,10,5],[46,-2,2,6,19,11,2],[64,0,1,8,30,4,-1],[78,0,2,6,45,6,0]],
 stun:[[15,1,0,8,43,4,0],[17,0,0,4,41,-11,-2],[20,-3,.4,-9,28,-23,-6],[24,-5,2,-14,15,-14,-3],[33,-3,5,-3,30,5,3],[43,-1,4,14,37,15,5],[56,-1,2,11,45,8,1],[74,0,.2,6,38,3,0]],
 fold:[[18,2,0,9,50,4,0],[21,-2,4,22,42,9,4],[27,-4,8,34,29,18,6],[35,-3,9,38,22,22,8],[48,-3,8,32,19,17,5],[62,-2,5,24,28,16,4],[83,-1,1,9,34,6,1]],
 down:[[13,1,0,8,47,3,2],[19,-4,3,-8,21,-18,-5],[28,-4,6,5,13,5,2],[40,-1,9,24,24,19,5],[50,1,11.6,35,20,23,7],[57,0,10.9,31,27,24,4],[75,0,11.4,27,29,17,3],[88,1,11,20,27,6,2],[102,3,10.8,28,38,11,5],[115,5,8.8,24,45,9,3],[129,3,5,18,41,9,2],[144,1,1,7,36,6,-2]],
 tired:[[17,-1,1,14,32,11,-1],[42,0,5,26,21,20,2],[56,0,2,20,24,11,4],[73,1,5,24,17,15,2],[91,-1,1,15,28,6,0],[109,-1,2,13,33,7,-2],[126,0,.3,6,42,2,0]],
 touch:[[17,0,.4,7,31,4,0],[32,2,3,19,38,19,1],[49,1,1,11,56,4,0],[73,-1,1,4,36,2,-1]],
 salute:[[17,-1,0,4,25,1,-2],[34,-2,-1,0,9,-2,0],[66,-2,-2,-4,-13,-9,6],[86,-2,-1,0,-6,-4,4],[108,2,3,18,16,16,-1],[125,1,1,12,31,10,1]],
 ...kickBody
};
const curves=new Map(clips.map(s=>[s.id,track([[0,...rest],...(acting[s.id]||[]),[s.count-1,...rest]])]));
export function expression(s,f){
 const id=s.id, inF=(a,b)=>f>=a&&f<b;
 if(id==='down'&&inF(14,150))return f<22?'hurt':f<42?'half':f<66?'out':f<80?'wind':f<95?'low':f<112?'resolve':f<128?'teeth':'puff';
 if(id==='stun'&&inF(16,68))return f<25?'hurt':f<38?'half':f<55?'wide':'resolve';
 if(id==='fold'&&inF(19,85))return f<25?'recoil':f<50?'out':f<68?'wind':'half';
 if(id==='switch'&&inF(15,60))return f<29?'wide':f<33?'blink':f<44?'teeth':'read';
 if(id==='tired'&&inF(12,129))return f<35?'half':f<53?'wind':f<68?'low':f<86?'wind':f<108?'puff':'resolve';
 if(id==='salute'&&inF(18,115))return f<44?'puff':f<83?'grin':f<100?'read':f<103?'blink':'low';
 if(id==='touch'&&inF(18,64))return f<37?'low':'grin';
 if(id==='teep'||id==='knee'){
   const t=f-s.hit;
   if(t>=-2&&t<5)return 'snarl';
   if(t>=-9&&t< -2)return 'teeth';
   if(t>=5&&t<14)return 'puff';
   if(t>=14&&t<25)return 'resolve';
   if(f>=12&&f<s.hit-9)return 'lock';
 }
 if(s.impulses?.some(t=>inF(t,t+5)))return 'recoil';
 if(id==='brace'||id==='tie'){
   if(inF(18,28))return 'lock';if(inF(28,39))return 'teeth';if(inF(47,59))return 'puff';
 }
 const e=nearest(s,f);
 if(e){
   const t=f-e.frame;
   if(inF(e.frame-11,e.frame-3))return low(e)?'low':'lock';
   if(t>=-3&&t<4)return s.miss?'wide':e.power===4?'snarl':'teeth';
   if(t>=4&&t<12)return 'puff';
   if(t>=12&&t<18)return 'resolve';
 }
 if(f<6||f>=s.count-7)return 'guard';
 if(id==='idle'){
   if(inF(46,49))return 'blink';
   if(inF(45,46)||inF(49,50))return 'low';
   return inF(77,107)?'low':inF(13,37)?'read':'guard';
 }
 // Avoid the old 10-frame eye closure repeated after every technique.
 if(inF(s.count-17,s.count-14)&&['probe','touch','retreat','down'].includes(id))return 'blink';
 return f>s.count-19||f<22?'read':'lock';
}
export const hitPoint=(p,e)=>e.action==='teep'?p.soles[0](1,1.8):e.action==='knee'?p.knees[1]:p.fists[e.hand];
export function pose(base,s,frame,{face=null,bias=0,miss=s.miss}={}){
 const f=cap(frame,0,s.count-1),id=s.id,beat=f/(s.count-1)*360;
 const W=(a,b,c,d)=>windowAt(f,a,b,c,d);
 let [x,sink,lean,turn,chin,tilt]=curves.get(id)(f);
 const off=[0,0],rise=[0,0];
 for(const [leg,a,b,dx,h] of s.steps){
   const u=cap((f-a)/(b-a));off[leg]+=dx*ramp(u,0,1);rise[leg]+=h*sin(180*u);
 }
 const kick=(id==='teep'||id==='knee')?kickState(id,f):null;
 if(!kick)x+=(off[0]+off[1])*.5;
 const breath=1-cos(beat*(s.count>119?2:1));
 let pivot=0,reach=0;
 for(const e of s.events){
   if(legs(e))continue;
   const t=f-e.frame, long=e.action==='cross',lead=e.hand,light=e.power<=2,high=e.kind==='upper';
   const load=windowAt(t,light?-10:-15,-5,-4,.0), thrust=windowAt(t,-5,.3,2.3,light?10:15);
   const hip=windowAt(t,-7,-.5,3,light?11:16);
   const stepIn=e.action==='jab'&&(id==='pivot'||id==='tie');
   const strong=stepIn||long||e.action==='over'||e.action==='hook'||high;
   // Settle into the rear leg before releasing the shoulder. The short
   // measuring jab stays upright, the closing straight commits the trunk.
   const coil=windowAt(t,-13,-6,-5,-.3);
   x+=-(light?1.5:3.1)*load+(stepIn?8.3:light?2.7:4.1)*hip;
   sink+=load*(light?.7:high?3.6:2)+(low(e)?2.6:high?-2:-.55)*thrust;
   lean+=coil*(high?16:stepIn?-11:strong?-10:low(e)?1:-4.4)+thrust*(high?-12:stepIn?17:strong?15:low(e)?12:8);
   turn+=(lead?-1:1)*(lead?(stepIn?50:slow(e)?43:34):slow(e)?25:10)*coil+(lead?1:-1)*(lead?24:long?78:63)*thrust;
   chin+=load*3+(high?-6:2)*thrust;tilt+=(lead?-1:1)*thrust*(light?4:8);
   pivot+=(lead?1:-1)*(lead?14:32)*hip;
   reach=Math.max(reach,hip);
 }
 turn=cap(turn,-55,72);
 const down=id==='down'?W(35,49,94,124):0;
 if(id==='down')lean+=(48.5-lean)*W(32,49,68,99);
 const footTurn=[cap(pivot,0,16),cap(-pivot,0,19)+down*46];
 const shoes=[0,1].map(i=>{
   const z=i?4.1:-4.1;
   let h=rise[i],cx=(i?-14:25)+off[i],pitch=footTurn[i]*(1-cap(h/3.8))+h*2.7,cy=-.68-h;
   if(kick)pitch+=kick.pitch[i];
   const depth=1-.14*cap(pitch/36);
   const sole=(u,v)=>{
     const X=(u-5)*.98*depth,Y=v-2.4;
     return [cx+X*cos(pitch)-Y*sin(pitch),cy+Math.min(h>.3?50:0,X*sin(pitch)+Y*cos(pitch)),z];
   };
   return {sole,ankle:sole(-1.1,-4.35),toe:sole(5,2.4),rise:h,pitch};
 });
 const pelvic=cap(19+.28*(turn-40)+.46*pivot,-18,42);
 const roots=shoes.map((v,i)=>[x+(i?-1:1)*(4.2+sin(pelvic)*3.6+(kick?.seat??0)),1.55+(i?-.55:.55)*sin(lean),i?4.1:-4.1]);
 const {thigh,shin,arm,forearm}=lengths;
 let y=-37.7+sink+breath*.4;
 // Hold the weight on the back knee until the forward shift unloads it.
 // The lower cap extends four units below the knee in the pixel drawing.
 if(id==='down')y+=( -22.76-y)*W(37,50,102,121);
 for(let i=0;i<2;i++){
   const a=shoes[i].ankle,dx=roots[i][0]-a[0],maxY=Math.sqrt(Math.max(.01,(thigh+shin-.14)**2-dx*dx));
   if(shoes[i].rise<9&&!(kick&&i===kick.leg&&kick.lift>.75))y=Math.max(y,a[1]-maxY-roots[i][1]);
 }
 const hip=[x,y,0];for(const a of roots)a[1]+=y;
 const knees=roots.map((r,i)=>{
   const a=shoes[i].ankle,v=sub(a,r),k=cap(length(v),3.8,thigh+shin-.12)/(length(v)||1);
   if(Math.abs(k-1)>.00001){
     const move=mul(v,k-1),old=shoes[i].sole;
     shoes[i].ankle=add(a,move);shoes[i].sole=(u,v)=>add(old(u,v),move);shoes[i].toe=shoes[i].sole(5,2.4);
   }
   const dir=sub(shoes[i].ankle,r);
   return hinge(r,shoes[i].ankle,thigh,shin,[dir[1],-dir[0],(i?1:-1)*(down?1.5:4)]);
 });
 if(kick)swingLeg(kick,roots,knees,shoes,lengths);
 const joint=add(hip,[21.2*sin(lean),-21.2*cos(lean),0]);
 const head=add(hip,[32.4*sin(lean)+1.9,-32.4*cos(lean)-.65+.22*breath,0]);
 const shoulders=[1,-1].map(side=>add(joint,[-side*(11.45*sin(turn)),-side*(tilt*.22+.85*sin(turn)),side*11.45*cos(turn)]));
 const hands=[],elbows=[],angles=[],drive=[],fists=[],grips=[];
 const tie=id==='tie'?W(9,26,56,74):id==='brace'?W(7,23,56,78):0;
 for(let j=0;j<2;j++){
   const side=j?-1:1,sh=shoulders[j],front=j===1;
   let w=add(head,front?[25.2,13,-6.5]:[-2,20.7,11.1]);
   const to=(rel,k)=>{if(k>0)w=mix(w,add(hip,rel),k)};
   const from=(rel,k)=>{if(k>0)w=mix(w,add(sh,rel),k)};
   const cover=(k)=>{if(k>0)w=mix(w,add(head,front?[17,9,-5]:[1,10,11]),k)};
   let pole=[front?.2:-.68,1,side*.28],push=0,grip=0;
   w[1]+=.55*sin(beat*2+j*40);
   if(front){
     w[0]+=.9*sin(beat*2)+.7*breath;
     let seek=0;
     if(id==='range')seek=W(2,9,10,16);
     if(id==='probe')seek=.86*W(3,13,17,27)+.37*W(30,36,37,42)+W(43,51,56,70);
     if(id==='switch')seek=W(4,13,17,24);
     if(id==='retreat')seek=.8*W(2,21,32,49);
     if(id==='touch')seek=W(16,42,54,73);
     if(id==='idle')seek=.36*W(25,39,49,68)+.22*W(115,128,132,149);
     from([27,id==='touch'?-2:-5,-.7],seek);grip=.39+seek*.38;
     if(id==='parry'||id==='split'){
       const at=id==='split'?12:16;
       const t=f-at;
       from([20,2+5*sin(t*11),6],windowAt(t,-9,0,2,11));grip=.39+.61*windowAt(t,-10,-4,1,9);
     }
   }
   if(id==='cover'||id==='shell')cover(id==='cover'?W(2,12,54,79):W(2,11,21,31));
   if(id==='switch')cover(W(j?19:22,30,47,67));
   if(id==='roll'||id==='pull'||id==='fade')cover(.83*W(4,14,id==='roll'?40:21,id==='roll'?66:32));
   if(tie){
     const tug=W(23,34,52,63);
     from([front?26:20,(front?-12:-3)+9*tug,side*(-2.5)],tie);
     grip=grip+(1-grip)*tie;
   }
   if(kick){
     const guard=kickGuard(kick,f,front,from,pole);
     pole=guard.pole;grip=grip+(1-grip)*guard.grip;
   }
   if(id==='stun')from(front?[17,6,1]:[4,14,5],W(16,27,38,64));
   if(id==='fold')to(front?[16,-12,-6]:[6,-8,9],W(19,29,55,86));
   if(id==='down'){
     to(front?[19,-6,-5]:[10,9,10],W(15,39,98,132));
     if(front)from([10,8,2],W(26,40,88,114));
     else w=mix(w,[13,-7.5,10],W(37,49,68,103));
   }
   if(id==='tired'||id==='salute'){
     from(front?[12,25,-1]:[1,27,2],id==='tired'?.91*W(5,39,89,128):W(5,27,98,129));
     if(id==='salute'&&!j){
       const a=89-221*W(28,58,80,106);
       const swing=W(24,32,106,120);
       from([29*cos(a)-3,29*sin(a),4],swing);
       pole=mix(pole,[-sin(a),cos(a),.9],swing);
     }
   }
   for(const e of s.events){
     if(legs(e))continue;
     const t=f-e.frame,light=e.power===2,a=e.action,upper=a==='upper',sweep=e.kind==='hook',deep=low(e);
     if(e.hand!==j){
       cover(windowAt(t,-10,-4,4,14)*.93);
       // The lead glove shields the chin just under the rear straight.
       if(front&&!deep){
         const tuck=windowAt(t,-7,-2,4,12);
         w[0]-=2*tuck;w[1]+=10*tuck;
       }
       continue;
     }
     const load=windowAt(t,light?-9:-13,-5,-4,.2);
     const fire=ramp(t,light?-3.5:-4.25,0),reel=ramp(t,1.4,light?9.5:13.7),ext=fire*(1-reel);
     if(load+ext<.00001)continue;
     const coil=sweep?[6.2,2,side*1.2]:[upper?.2:front?5:4,deep||upper?12:-1,side*5];
     from(coil,load);
     const dist=({cross:30.5,jab:30.65,lowjab:30.5,hook:25.4,check:23.9,body:26,liver:23.6,upper:27.5,over:26.7})[a];
     const arc=4*fire*(1-fire),ret=4*reel*(1-reel),after=ramp(t,0,4);
     const target=[sh[0]+dist+2*arc-(sweep?3:0)*after,
       (deep?-44:-65)+bias+(upper?8*arc-6*after:a==='over'?-8*arc+3*after:sweep?-4*arc:0)+ret*2.6,
       sh[2]+side*(sweep?-7-6*arc:deep?-4:-1)];
     if(miss){target[0]-=5*after;target[1]+=5*after}
     w=mix(w,target,ext);
     const wind=windowAt(t,-6,-1.5,3,11);
     pole=mix(pole,sweep?[.08,.32,side*1.55]:upper?[.25,1,.32]:[0,1,side*.26],wind);
     push=Math.max(push,windowAt(t,-5,-1,3,10));
   }
   // During a turn the socket can pass a guarding hand in projection.
   // Keep the tucked wrist outside the advancing deltoid so its pole
   // cannot reverse as the chest rotates under it.
   if(!j&&s.events.length&&!['teep','knee'].includes(id)){
     const counter=s.events.reduce((k,e)=>Math.max(k,e.hand?W(e.frame-16,e.frame-10,e.frame+5,e.frame+12):0),0);
     w[0]+=Math.max(0,sh[0]+9.6-w[0])*counter;
   }
   const delta=sub(w,sh),span=length(delta);
   const wrist=add(sh,mul(delta,cap(span,9.4,arm+forearm-.09)/(span||1)));
   const elbow=hinge(sh,wrist,arm,forearm,pole);
   const ang=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])/rad;
   const l=6.5+.55*push;
   hands.push(wrist);elbows.push(elbow);angles.push(ang);drive.push(push);grips.push(grip*(1-push));
   fists.push(add(wrist,[l*cos(ang),l*sin(ang),0]));
 }
 const d=base.d,origin=base.hip[0],project=v=>[origin+d*v[0],MAT_Y+v[1]];
 const soles=shoes.map(v=>(x,y)=>project(v.sole(x,y)));
 const hip2=project(hip),head2=project(head),palms=hands.map(project);
 const key=face||expression(s,f),spatial={head,hip,shoulders,elbows,hands,fists,roots,knees,ankles:shoes.map(v=>v.ankle)};
 const beltAngle=lean*.19-.13*pivot+(kick?.belt??0);
 return {...base,hip:hip2,head:head2,angle:chin*.9,lean,pelvis:beltAngle,frontArm:0,frontLeg:kick?.front?1:0,
   ...(kick?{kneeDrive:kick.cap,shinOverShorts:kick.cap>.08,
     partScales:{['roots/'+kick.leg]:1+.06*kick.turn,['knees/'+kick.leg]:1+.09*kick.turn}}:{}),
   shoulders:shoulders.map(project),hands:palms,fists:fists.map(project),elbows:elbows.map(project),fistAngles:angles,
   roots:roots.map(project),knees:knees.map(project),ankles:spatial.ankles.map(project),soles,feet:soles.map(fn=>fn(0,0)),
   belt:local(hip2,d,beltAngle),chin:local(head2,d,chin)(12,6),glove:1,grip:0,handGrip:grips,drive:0,handDrive:drive,
   matContact:0,squash:0,home:palms[0].slice(),projectedSpine:true,chestYaw:cap((turn-42)*rad,-1.19,.42),hipYaw:pelvic*rad,
   expression:key==='hurt'?'hurt':key==='snarl'?'fierce':'stare',roar:0,
   julien:{face:key,spatial,feet:shoes.map(({rise,toe,pitch})=>({rise,toe,pitch})),tie,turn,
     crossing:hands[1][2]>hands[0][2]&&Math.abs(hands[0][0]-hands[1][0])<16}};
}
