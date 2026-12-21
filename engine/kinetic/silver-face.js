// Shared exposure sheet for the rib cage, upper lids, lower jaw and breath.
// All measurements here are in the original 96 x 104 Silverback head tile.
const {sin,cos,PI,round,max,min,abs}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ramp=(f,a,b)=>{const t=max(0,min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
const win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
export const actorScale=1.72;
const speeds={walk:100,charge:47,run:64,stop:54,chain:58};
// Exhale just after the leading knuckle takes the load. Both ends of
// the brake clip meet in flight at the same phase of a 32-frame bound.
export function pursuit(id,f){
 const stop=id==='stop',phase=f-(stop?(f>=81?130:0):49);
 const pulse=sin(2*PI*(phase+3)/32);
 const drive=stop?1-ramp(f,21,37)+ramp(f,108,124):win(f,27,43,85,102);
 const press=stop?win(f,24,43,52,72):win(f,88,108,115,139);
 const load=stop?win(f,84,99,103,114):win(f,3,18,22,33);
 const glance=stop?win(f,52,66,70,95):win(f,114,128,132,151);
 const blow=stop?win(f,34,46,54,69):win(f,99,111,119,135);
 const fly=drive*max(0,pulse);
 const breath={swell:.93*load-.62*drive*pulse+.62*glance-.39*press-.41,
    expel:.72*fly+blow,oral:.13*fly+.48*blow+.19*load,power:.75,flare:.89*load+.84*press+.51*fly};
 return {breath,glance,load,press,turn:.25*glance+.1*load,
   blink:max(.55*load,.35*press,lids(f,stop?49:113)),
   eye:round(1.48*press-1.56*glance-.96*load)};
}
export function lung(g){
 const b=baseLung(g),{f,yell=0}=g;
 if(g.claspEnd){
   const at=g.landing,press=win(f,at-10,at,at+3,at+21),wind=win(f,88,102,158,172);
   const load=win(f,46,66,72,81);
   Object.assign(b,{swell:1.38*load+.35*wind*sin(.21*f)-.39,
     power:1.15,oral:max(yell,.81*press,.27*wind),expel:max(press,yell,.64*win(f,43,51,55,62),wind*.4),
     flare:max(load,wind,press)});
 }
 if(!g.wear)return b;
 if(g.mouth&&g.id!=='bite'&&g.biting)return b;
 if(g.floorPose>=.999){
   // Preserve the chest-to-soil contour. Let the dorsal coat and breath
   // carry the tired motion, including at the shared endpoints.
   return {...b,power:1.01,expel:min(1,b.expel*1.23),oral:min(1,b.oral*1.27)}
 }
 const {vent,raise,strain}=g.wear;
 return {swell:.57*b.swell+.88*raise,power:max(.95,b.power),
   oral:max(b.oral,.24+vent*.67+.13*strain),expel:max(b.expel,.89*vent),flare:max(b.flare,.68*vent+.3)};
}
function baseLung({id,f,air,action,slam,response,pursuit}){
 if(pursuit)return pursuit.breath;
 if(response)return response.breath;
 if(slam){
   const {phase:t,high}=slam;
   const grit=win(t,41,48,53,63),press=win(t,46,52,59,70);
   const pant=win(t,72,79,82,94);
   const chest=1.62*win(t,4,31,43,57)+.9*win(t,63,72,76,94)+.7*win(t,102,110,113,123)-.58;
   // Keep the charge's last inhalation as the shoulders come to rest.
   const carry=id==='chain'?1-ramp(t,0,9):0;
   return {swell:mix(chest,sin(f/58*PI*2-.11)*.44,carry),expel:press+.6*pant,
     oral:.2*high+.77*grit+.26*pant,power:1,flare:.83*high+.16*press};
 }
 if(action){
   const {t,load}=action;
   const stamp=id==='ram',up=id==='scoop',sweep=id==='swipe';
   const vent=win(t,stamp?-3:-6,0,up?8:4,up?20:13);
   const settle=win(t,17,26,32,49);
   const swell=1.37*win(t,-33,-12,-5,6)+.83*win(t,10,16,19,33)-.51;
   return {swell,expel:vent+.64*settle,oral:vent*(stamp?.24:sweep?.94:.73)+.22*settle,
     power:stamp?.71:up?.78:.89,flare:.64*load+.3*vent};
 }
 if(air){
   const {a,b}=air,power=id==='meteor'?1.15:id==='leap'?.76:.65;
   // Inhale while loading. Close the mouth over the crest and breathe out
   // in time with the limbs catching the falling mass, not a free-running loop.
   const push=win(f,a-6,a,a+1,a+7);
   const press=win(f,b-6,b,b+5,b+18),release=win(f,b+22,b+29,b+33,b+49);
   const swell=1.24*win(f,2,a-13,a-6,a+6)+1.39*win(f,a+1,b-8,b-5,b+9)+.74*win(f,b+9,b+21,b+26,b+43)-.49;
   return {swell,expel:.68*push+.92*press+.51*release,oral:.32*push+press*power*.8+.32*release,
     power,flare:win(f,4,a-12,a-6,a+3)+win(f,b-14,b-6,b,b+6)};
 }
 if(id==='idle'){
   // Two unequal breaths with a smaller nasal sniff as the gaze comes round.
   const first=win(f,0,32,35,78),sniff=win(f,77,87,90,104),last=win(f,103,148,152,212);
   const swell=1.68*first+.55*sniff+1.86*last-.79;
   const nasal=win(f,34,43,51,76)+.45*win(f,88,92,96,104)+.84*win(f,150,160,179,207);
   const oral=.37*win(f,39,45,50,62)+.76*win(f,155,164,180,198);
   return {swell,expel:nasal,oral,power:.82,flare:win(f,9,23,33,42)+win(f,78,84,90,99)+win(f,114,138,149,160)};
 }
 if(id==='catch'){
   const watch=win(f,167,184,189,215),snort=win(f,189,195,201,212);
   const swell=1.52*win(f,7,23,32,60)+1.86*win(f,54,77,86,112)+.94*win(f,116,138,141,169)+1.07*watch-.59;
   const expel=.54*win(f,30,38,47,55)+win(f,85,97,108,122)+.52*win(f,140,150,155,179)+.86*snort;
   const oral=.42*win(f,42,50,54,61)+win(f,91,98,102,120)+.23*snort;
   return {swell,expel,oral,power:.94,flare:win(f,13,21,30,38)+win(f,56,74,86,96)+.75*watch};
 }
 if(id==='beat'){
   // Draw breath while standing. Release the air in two short phrases
   // under the alternating hands, then finish with one longer expiration.
   const swell=1.87*win(f,15,44,52,99)+.54*win(f,100,108,110,137)-.64;
   const expel=.54*win(f,45,51,55,64)+.41*win(f,75,79,88,98)+.61*win(f,108,115,123,142);
   const oral=.42*win(f,48,52,61,67)+.79*win(f,84,91,100,113);
   return {swell,expel,oral,power:.92,flare:win(f,25,39,46,55)+win(f,98,105,112,125)};
 }
 if(id==='rest'){
   const i=f<56?0:f<123?1:2;
   const u=(f-[0,56,123][i])/[56,67,77][i],level=[1,.87,.7][i];
   const swell=level*1.9*win(u,0,.31,.35,.91)-.65;
   return {swell,expel:level*win(u,.28,.36,.53,.82),oral:level*win(u,.32,.39,.61,.86),
     power:1.18,flare:level*win(u,.04,.18,.36,.49)};
 }
 const u=(f/(speeds[id]||81))%1,expel=win(u,.23,.32,.48,.67);
 if(id==='chain'&&f<12)return {swell:mix(-.58,sin(u*PI*2-.11)*.44,ramp(f,0,12)),expel:0,oral:0,power:1,flare:0};
 return {swell:sin(u*PI*2-.11),expel,oral:expel*.25,power:id==='walk'?.54:.44,flare:0};
}

// The muzzle protrudes farther than the brow, ears and crest. Recover the
// depth of each landmark from the artist's two views, rotate it around the
// cervical axis and project it back into the same tile. There is no binary
// switch between a side and a front face during the glance.
const views=36,angle=.67,axis=50.5;
function project(side,front,t){
 const a=angle*(1-t),x=front-axis,z=(side-axis-x*cos(angle))/sin(angle);
 return axis+x*cos(a)+z*sin(a);
}
const lids=(f,at)=>win(f,at-3,at,at+1,at+5);
// The near ankle is stationary until the fingers close. Look at it
// before the head dips, track it all the way up, then shift the gaze
// to the descending torso and the partner's eyes as they rise again.
// Project onto the two-pixel iris of the existing side-view artwork.
function partnerFocus(g,origin,a){
 const {f,other:p}=g;
 if(g.mouth&&g.id!=='bite'){
   const q=g.biting?p.arms[0][2]:p.chest;
   return {gaze:round(clamp((q[0]-origin[0])/25,-1,1)),dip:round(clamp((q[1]-origin[1])/36,-1,1))}
 }
 if(g.id==='bite')return {gaze:1,dip:f<33?0:1};
 if(g.claspEnd&&f>55)return {gaze:round(clamp((p.hip[0]-origin[0])/58,-1,1)),dip:round(clamp((p.chest[1]-origin[1])/55,-1,1))};
 const lock=win(f,3,9,83,90),lookUp=ramp(f,151,163);
 const eyeX=origin[0]+10*cos(a)+5*sin(a),eyeY=origin[1]+10*sin(a)-5*cos(a);
 const target=p.head.map((v,j)=>mix(mix(p.chest[j],v,lookUp),p.legs[0][2][j],lock));
 const slope=Math.atan2(target[1]-eyeY,target[0]-eyeX)-a;
 const near=win(f,3,9,116,126),follow=win(f,131,150,164,176);
 return {gaze:round(near+follow-1.38*win(f,172,186,196,223)),
   dip:slope>.64?1:slope<.155?-1:0};
}
export function faceState(g,b=lung(g)){
 const f=g.f,calm=g.id==='idle',rest=g.id==='rest';
 const turn=round((g.turn||0)*views),t=turn/views;
 const strike=g.action,r=g.response||g.pursuit;
 const glance=strike?(strike.id==='rake'?1.55:strike.id==='scoop'?-1.73:-.8)*win(strike.t,-2,6,12,24):0;
 const blink=r?r.blink:g.slam?max(.52*win(g.slam.phase,12,18,20,27),lids(g.slam.phase,55),lids(g.slam.phase,82)):strike?max(.4*win(strike.t,-10,-3,2,7),lids(strike.t,strike.id==='ram'?5:25)):
   g.air?max(.42*win(f,g.air.a-10,g.air.a-6,g.air.a-3,g.air.a+1),
    lids(f,g.air.b+2),lids(f,g.air.b+37)):g.id==='catch'?max(.57*win(f,23,32,36,42),lids(f,103),lids(f,135),lids(f,191)):g.id==='beat'?max(lids(f,28),lids(f,103)):calm?max(lids(f,59),lids(f,129)):rest?max(lids(f,44),lids(f,115),.45*win(f,19,30,47,60),.36*win(f,81,96,115,121)):g.face==='blink'?1:0;
 const origin=[g.head[0]-2.2*(g.turn||0),g.head[1]-actorScale*.52*b.swell*b.power];
 const a=g.yaw-PI*.05,focus=g.other?partnerFocus(g,origin,a):null;
 const gaze=focus?focus.gaze:r?r.eye:g.slam?round(-win(g.slam.phase,14,22,27,33)+1.7*win(g.slam.phase,32,40,60,72)):strike?round(glance):
   g.air?round(-win(f,g.air.a-14,g.air.a-4,g.air.a+1,g.air.a+8)+1.58*win(f,g.air.a+6,g.air.a+14,g.air.b-3,g.air.b+4)):
   rest?round(-win(f,12,22,49,63)+win(f,114,121,163,180)):
   calm?round(-1.6*win(f,43,48,64,82)+1.3*win(f,95,100,115,138)):0;
 // The tired stare drops before the first exhale and picks up the
 // surroundings just after the second blink, ahead of the chin.
 const dip=rest?round(win(f,9,19,48,60)-win(f,114,121,127,143)):focus?.dip||0;
 // The roar tile is profile-only. A falling animal exhales through
 // the projected lips even when the cheek is facing the viewer.
 const bellow=g.ending?0:round(19*(g.yell||r?.open||0));
 const jaw=g.ending?round(min(4,10*r.open+1.3*b.oral)):g.wear&&!bellow?round(5*b.oral):bellow?bellow:r?round(6*b.oral):strike||g.slam||g.air||g.id==='beat'||g.id==='catch'?round(b.oral*5):calm?round(b.oral*2):rest?round(win(f,0,14,127,186)*1.9+3.4*b.oral):g.face==='strain'?1:0;
 const roar=g.face==='roar',grit=g.face==='grit';
 const nose=roar?[[68,53],[75,53]]:grit?[[70,63],[77,63]]:
   [[project(69.9,47.8,t),64.7],[project(77.4,55.8,t),65.1]];
 const mouth=roar?[72,69]:grit?[76,73]:bellow>=3?[73-round(bellow/14),72-round(bellow/6)+.55*bellow]:[project(73.3,51.6,t),72.6+jaw*.5];
 const eyes=[project(59.6,40.4,t),project(78,62.1,t)];
 return {origin,turn,t,eyes,gaze,dip,lid:round(3*max(blink,g.wear?.lid||0)),bellow,jaw,nose,mouth,flare:round(2*b.flare),a};
}
export function outlet(state,side,scale){
 const [u,v]=side?state.nose[side<0?0:1]:state.mouth;
 const x=(u-48)*scale,y=(v-60)*scale,a=state.a;
 return [state.origin[0]+x*cos(a)-y*sin(a),state.origin[1]+x*sin(a)+y*cos(a)];
}

// Horizontal cross sections. From left to right: fur, near ear, temple,
// near orbital rim, bridge, far orbital rim and far cheek/ear. Each row
// describes the same surface in profile and in the frontal drawing.
const rings=[
 [32,[39,43,47,51,59,65,68],[37,40,43,46,51,58,64]],
 [40,[34,40,46,53,64,70,74],[32,35,38,42,51,61,69]],
 [49,[29,42,48,60,69,77,79],[24,29,34,40,51,62,73]],
 [55,[28,42,48,59.6,70,78,81],[24,29,35,40.4,51.5,62.1,73]],
 [59,[26,42,48,60,71,78,81],[24,29,35,41,51.5,62,73]],
 [65,[25,40,45,64,69.9,77.4,81.5],[23,27,33,43,47.8,55.8,61]],
 [68,[25,40,46,62,70,77,81],[23,27,33,41,48,56,62]],
 [73,[27,40,49,60,73.3,79,82],[24,27,34,40,51.6,60,64]],
 [78,[34,43,52,60,72,78,80],[30,34,38,41,52,60,64]],
 [84,[55,58,60,63,69,72,75],[46,47,48,49,52,56,60]]
];
function section(y){
 let i=1;
 while(i<rings.length-1&&rings[i][0]<y)i++;
 const a=rings[i-1],b=rings[i],w=ramp(y,a[0],b[0]);
 return [1,2].map(k=>a[k].map((v,j)=>mix(v,b[k][j],w)));
}
function span(data,y){
 const i=384*y;
 let a=0,b=95;
 while(a<96&&data[i+4*a+3]<128)a++;
 while(b>=0&&data[i+4*b+3]<128)b--;
 return [a,b]
}
function canvas(){
 const el=document.createElement('canvas');el.width=96;el.height=104;return el;
}
function facing(side,front,turn){
 if(!turn)return side;
 if(turn===views)return front;
 const t=turn/views,el=canvas(),c=el.getContext('2d');
 const data=[side,front].map(z=>z.getContext('2d').getImageData(0,0,96,104).data);
 const out=c.createImageData(96,104);
 for(let y=0;y<104;y++){
   const [a,b]=span(data[0],y),[l,r]=span(data[1],y);
   if(b<a||r<l)continue;
   const L=round(mix(a,l,t)),H=round(mix(b,r,t)),[p,q]=section(y);
   const knots=[[L,a,l]];
   for(let i=0;i<p.length;i++){
     const x=project(p[i],q[i],t);
     if(x>knots.at(-1)[0]+.4&&x<H-.4&&p[i]>a&&p[i]<b&&q[i]>l&&q[i]<r)knots.push([x,p[i],q[i]]);
   }
   knots.push([H,b,r]);
   const sample=(layer,x,k)=>{
     const i=Math.floor(x),f=x-i,j=y*384+i*4+k;
     return mix(data[layer][j],data[layer][j+4],f);
   };
   for(let x=L,m=1;x<=H;x++){
     while(x>knots[m][0])m++;
     const v=knots[m-1],w=knots[m],u=(x-v[0])/max(1e-6,w[0]-v[0]);
     const src=mix(v[1],w[1],u),dst=mix(v[2],w[2],u),j=y*384+x*4;
     for(let k=0;k<3;k++)out.data[j+k]=mix(sample(0,src,k),sample(1,dst,k),t);
     out.data[j+3]=255;
   }
 }
 // Re-establish the fine fur and eyelid lines lost by resampling two
 // different exposures. Leave the ink silhouette and native views intact.
 const px=out.data,raw=px.slice(),gain=.72*(4*t*(1-t));
 for(let i=384+4;i<raw.length-384-4;i+=4){
   if(!raw[i+3]||!raw[i-1]||!raw[i+7]||!raw[i+387]||!raw[i-381])continue;
   for(let k=i;k<i+3;k++){
     const edge=raw[k]-.25*(raw[k-4]+raw[k+4]+raw[k-384]+raw[k+384]);
     px[k]+=max(-20,min(20,gain*edge));
   }
 }
 c.putImageData(out,0,0);
 return el;
}
// Retain the native 1 px ink and use small value changes, never a white
// sclera. The gaze leads the skull; the upper eyelid hides the catchlight.
function accents(c,base,s,wide){
 const px=(x,y,color,w=1,h=1)=>{c.fillStyle=color;c.fillRect(round(x),y,w,h)};
 for(const [j,eye] of s.eyes.entries()){
   const x=round(eye),iris=x+Math.max(-1,s.gaze);
   if(s.lid<=1){
     const row=54+(s.lid||s.dip);
     if(s.dip)px(iris-2,s.dip>0?54:55,'#21191f',j?3:4);
     px(iris-1,row,'#483633',3,2-s.lid);
     px(iris,row,'#110e13',1,2-s.lid);
     px(iris-1,row,j?'#b0967d':'#d5b18a');
     px(iris,row,j?'#645445':'#775c46');
     if(s.dip<0&&!j&&!s.lid){
       // Let the warm reflection roll under the brow, leaving the
       // lower half of the moving pupil distinct from the lid line.
       px(iris-1,row,'#f6ce95');
       px(iris-1,row+1,'#be955f');px(iris,row,'#a07151')
     }
   }
   if(s.lid){
     const half=round(j?mix(2,4,s.t):4);
     for(let h=-half;h<=half;h++){
       const top=53+round(h*h*.069);
       px(x+h,top,'#53454a',1,s.lid);
       px(x+h,top+s.lid-1,'#23191f');
     }
   }
 }
 if(s.flare){
   for(const [i,[x,y]]of s.nose.entries()){
     const dir=i?1:-1;
     px(x+dir*1.6,64,'#20171c');
     if(s.flare===2){px(x+dir*1.8,65,'#130d13');px(x+dir*2.4,63,'#bcaaab')}
   }
 }
 if(s.bellow>=3){
   // Retain the crest, ear, eyes and nose of the watching cel. Only
   // expose the original upper teeth, tongue and hinged chin. The teeth
   // retain their pixel size at every opening. The tongue is occluded
   // by the lips as the jaw closes.
   const q=s.bellow,lip=72-round(q/6),split=round(.48*q);
   // The lower incisors uncover a little sooner than the throat.
   // Let the chin reach the resting outline even on the first crack
   // of the mouth. A cut-out below it looked like a second black lip.
   const extra=round(5*(1-ramp(q,3,10))),end=lip+q+9+extra;
   c.clearRect(56,lip+1,31,103-lip);
   for(let y=lip;y<=end;y++){
     const h=y-lip,low=h>split;
     const depth=h-q;
     const sy=low?77+(depth<=2?depth:2+round((depth-2)*7/(7+extra))):58+h;
     const back=round(2*ramp(h,split,q+6)*ramp(q,2,18));
     const shift=4-back+round((3*(1-ramp(q,3,8))+3*(1-ramp(q,2,10)))*ramp(h,1,q+1));
     const pivot=round(59-4*ramp(h,1,q+4));
     if(pivot>55&&h>=1)c.drawImage(base,55,min(y,79),pivot-55,1,55,y,pivot-55,1);
     // Keep the jaw hinge under the rear teeth as the new lower lip
     // rolls out. Their exposure grows from the centre of the mouth.
     const cover=1-ramp(q,3,8);
     const corner=round(8*cover*(1-ramp(h,q,q+6)));
     if(cover&&y<=86){
       const stop=round(mix(57,78,cover)-max(0,y-82)*1.15);
       if(stop>55)c.drawImage(base,55,min(y,80),stop-55,1,55,y,stop-55,1);
     }
     c.drawImage(wide,pivot+corner-shift,sy,90-pivot-corner,1,pivot+corner,y,90-pivot-corner,1);
   }
   // Short tension fold connecting the lower jaw to the ear.
   for(let i=0;i<8;i++){
     const bottom=round(82+1.2*ramp(q,1,13)+i*(end-83)/9);
     const x=50+i;
     if(bottom>83){
       px(x,82,'#332832',1,bottom-82);
       px(x,bottom,'#231e26',1,2);
     }
   }
   return;
 }
 if(!s.jaw)return;
 const mid=s.mouth[0],radius=mix(10,11.5,s.t);
 // Rotate the chin below the lip, pivoting behind the near corner. The
 // opening narrows at the commissures, but the lower jaw moves as one.
 for(let x=round(mid-21);x<=round(mid+radius);x++){
   const u=(x-mid)/radius,arch=max(0,1-u*u);
   const row=round(72+min(2.1,1.9*u*u));
   const drop=round(s.jaw*arch),hinge=round(s.jaw*.76*ramp(x,mid-21,mid-1));
   if(hinge){
     const start=row+1;
     c.drawImage(base,x,start,1,16,x,start+hinge,1,16);
     c.drawImage(base,x,start,1,1,x,start,1,hinge);
   }
   if(!drop||x>81)continue;
   px(x,row,'#33242b');
   if(drop>1)px(x,row+1,'#21151c',1,drop-1);
   if(drop>=4)px(x,row+drop-1,abs(u)<.4?'#69414c':'#513039');
   px(x,row+drop,'#59434b');
   if(arch>.33)px(x,row+drop+1,'#937a7d');
 }
}
export function portraitLibrary(side,front,wide){
 const faces=new Map(),tiles=new Map();
 return s=>{
   const key=[s.turn,s.gaze,s.dip,s.lid,s.flare,s.jaw,s.bellow].join('/');
   if(tiles.has(key))return tiles.get(key);
   if(!faces.has(s.turn))faces.set(s.turn,facing(side,front,s.turn));
   const base=faces.get(s.turn),el=canvas(),c=el.getContext('2d');
   c.drawImage(base,0,0);accents(c,base,s,wide);tiles.set(key,el);return el
 }
}
