// Left-handed batter, orthographic camera on the pitcher's side of the plate.
// One stage unit is two native pixels. X right, Y down, Z towards the lens.
// Arms 0/1 = left (top) / right (bottom). The lead foot is the right foot.
import {local,MAT_Y} from './build.js?v=20261219_224021_gemini';
export const GROUND=MAT_Y;
const R=Math.PI/180, cos=a=>Math.cos(a*R), sin=a=>Math.sin(a*R);
export const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,k)=>a.map(x=>x*k);
const sub=(a,b)=>add(a,mul(b,-1)), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
export const length=v=>Math.hypot(...v);
const unit=v=>mul(v,1/(length(v)||1)), sat=x=>Math.max(0,Math.min(1,x));
export const ramp=(f,a,b)=>{const u=sat((f-a)/(b-a));return u*u*(3-2*u);};
const bump=(f,a,b,c)=>ramp(f,a,b)*(1-ramp(f,b,c));

// Monotone cubic tangents -> continuous release through contact; no rebound on
// flat channels (particularly the planted feet and the post-stride head).
export function track(keys) {
  const slopes=keys.map((r,i)=>r.map((v,j)=>{
    if(!i || i===keys.length-1) return 0;
    const p=keys[i-1],n=keys[i+1],a=(v-p[j])/(r[0]-p[0]),b=(n[j]-v)/(n[0]-r[0]);
    return a*b>0?2*a*b/(a+b):0;
  }));
  return f=>{
    let i=0;
    while(i<keys.length-2 && f>keys[i+1][0])i++;
    const p=keys[i],q=keys[i+1],d=q[0]-p[0],u=sat((f-p[0])/d),w=u*u*(3-2*u);
    return p.slice(1).map((v,j)=>v+(q[j+1]-v)*w+d*u*(1-u)*((1-u)*slopes[i][j+1]-u*slopes[i+1][j+1]));
  };
}

// The forearms share a rigid handle. Bend poles live in 3D, so a silhouette
// change does not require flipping a planar elbow to the other solution.
export function hinge(a,b,prox,dist,pole){
  const dir=unit(sub(b,a)),span=length(sub(b,a));
  const across=unit(sub(pole,mul(dir,dot(pole,dir))));
  const along=(span*span+prox*prox-dist*dist)/(2*span);
  return add(add(a,mul(dir,along)),mul(across,Math.sqrt(Math.max(0,prox*prox-along*along))));
}

// Frames relative to the contact frame, before the editorial time map.
//          pelvis X / height, yaw, thorax yaw, lean, shoulder obliquity, head pitch
const body=track([
 [-200, 0,37,  9,  6,  5,  0, 2],[-129,1,37.8, 9, 4, 4, 0, 0],
 [-100, 0,36.5,12,  9,  6, -1, 3],[-76,1.5,37.2, 8, 1, 4,-.6,0],
 [-53, .6,36,  7,  0,  5,  0, 1],[-31,3,36.6,3,-6, 6,-.4,3],
 [-20, 4,36.8, 0,-10,  7, -1, 3],[-13,2,35.5,5,-9, 6,-.5,3],
 [-10, 0,34.8,14, -6,  5, .4, 4],[-7,-2,34.6,35, 4, 4,1.3,5],
 [-4,-3.3,35, 67, 31,  2,2.7, 6],[-2,-3.8,35.5,84,56,0,3.3,7],
 [0,-4,36.3,97,82,-2,3.7, 8],[2,-4,37,105,105,-4,3.4,7],
 [5,-4,37.7,112,130,-6,2.3,3],[10,-3.9,38.3,115,145,-7,.8,-4],
 [20,-3.2,39,112,148,-6,.2,-7],[26,-3,38.2,105,128,-4,.6,-6],
 [34,-1.4,36.5,66,86,2,1,-2],[44,1.2,35.8,22,31,5,.8,3],[52,1,36.5,9,6,6,.2,2],
 [58,.95,36.6,8,1,5,0,1]
]);

export const readyTrunk=body(-64);
// Center of both gloves relative to pelvis, azimuth and elevation of the bat.
// The barrel falls into the slot while the hands are still inside. The knob
// leads. Only after the hips turn does the barrel pass the hands.
const hands=track([
 [-200, 9,-20.5,14,-28,48],[-161, 9.8,-21.6,13,-18,59],
 [-135,10,-23,13,-26,53],[-111,9,-21,13,-22,44],[-85,11,-22.4,13,-23,56],
 [-64,9.5,-21,13,-20,49],[-42,10,-22.5,13,-27,53],
 [-22,12,-23,12,-31,48],[-14,12.7,-23,12,-29,49],
 [-10,12,-22,12,-21,42],[-7,9,-19,15,-7,30],[-5,4.4,-16.8,17,15,15],
 [-4, .2,-15.6,18,27,7],[-3,-4,-14.9,18,46,-1],
 [-2,-9,-14.4,17.7,71,-13],[-1,-14,-14.2,16,117,-19.22],
 [0,-18.1,-14.5,12.5,151,-10],[1,-21,-15.5,8,185,1.1],
 [2,-22.5,-17.2,3,215,15],[3,-22,-19,-2,239,31],
 [5,-20,-23,-9,274,55],[7,-18,-26,-12,305,66],
 [10,-16,-28,-13,334,68],[16,-14,-26.5,-13,357,42],
 [22,-12,-23,-13,357,20],[28,-16,-21,-11,306,41],[33,-18.5,-19,-4,265,59],
 [37,-17,-17,4,222,60],[41,-12,-16,11,165,44],[45,-5,-16,16,111,26],
 [49,4,-17.5,16,54,31],[53,9,-20,14,6,45],[58,9.5,-21,13,-20,49]
]);

// Keep the compact turn on the front side. The barrel brakes at chest
// height, then peels up and back instead of wrapping behind the helmet.
const inside=track([
 [-64,9.5,-21,13,-20,49],[-45,10,-20,13,-17,24],
 [-22,12,-21,12,-31,16],[-13,11,-21,14,-12,12],
 [-8,8,-19,16,0,10],[-5,2,-18,17,19,6],
 [-3,-5,-17,17,52,-4],[-1,-13,-17,15,121,-5],
 [0,-17,-18,12,157,2],[1,-19,-18,8,187,7],
 [3,-20,-18.4,2,213,10],[8,-18,-19,-1,232,9],
 [14,-16,-18,0,226,13],[24,-16,-17,4,188,31],
 [33,-13,-17,11,153,48],[39,-7,-16,16,113,35],
 [45,1,-17,17,56,33],[52,8,-20,14,1,44],[58,9.5,-21,13,-20,49]
]);

// Small front-foot gather, stride, front-side brace, then rear heel release.
const steps=track([
 [-200,-17,0,0,0],[-147,-17,0,0,0],[-126,-17,0,9,0],[-113,-17,0,0,0],
 [-45,-17,0,0,0],[-29,-17,0,11,0],[-20,-15,2.4,19,0],
 [-13,-19,.95,12,0],[-10,-21,0,6,2],[-8,-21,0,0,8],
 [-4,-21,0,0,14],[1,-21,0,0,40],[7,-21,0,0,47],
 [18,-21,0,0,43],[29,-21,0,0,34],[40,-21,0,0,0],[45,-19,2,7,0],[51,-17,0,1,0],[58,-17,0,0,0]
]);

// Pivot at the lowest point of the toe box; the heel rises around that point.
function sole(size,x,h,a,depth){
  const scale=size.foot;
  const baseX=x, baseY=-h-.55;
  const toe=(i,j)=>[baseX-(i-5)*scale*depth*cos(a)+(j-2.4)*sin(a),
     Math.min(baseY,baseY+(i-5)*scale*sin(a)+(j-2.4)*cos(a))];
  return toe;
}

// Poses are built in one local batter's box. Projection is the last operation,
// so mirrors, role changes, camera translations and solo exports share the grip.
export const suits={
  'sig-ohtani-barrel-swing':{style:'barrel',count:96,hit:38},
  'sig-ohtani-short-turn':{style:'short',count:76,hit:27},
  'sig-ohtani-low-lift':{style:'lift',count:90,hit:36},
  'sig-ohtani-102mph-drive':{style:'drive',count:94,hit:38},
};
export function phaseFor(clip,f) {
  const d=f-clip.hit,after=clip.count-1-clip.hit;
  if(d<-12)return -64+(f/(clip.hit-12))*51;
  if(d>14)return 10+(d-14)*48/(after-14);
  return contact(d);
}
const contact=track([[-13,-14],[-12,-13],[-8,-7.6],[-4,-3.7],[-2,-2.33],[-1,-.96],[0,0],[1,.42],[2,.96],[4,2.75],[8,5.5],[14,10],[15,11]]);
function emotion(f,style,reply) {
  if(f<-57)return 'calm';
  if(f<-52)return 'blink';
  if(f<-33)return 'focus';
  if(f<-8)return 'lock';
  if(f<3)return 'grit';
  if(f<11)return 'drive';
  if(f<25)return reply==='evade'?'surprise':reply==='guard'?'grit':'lock';
  if(f<36)return 'focus';
  if(f<41)return 'blink';
  if(f<51)return reply==='yield'?'smirk':'lock';
  return 'calm';
}

// After the full turn the handle returns at waist height. The barrel clears
// the torso on the low side before it rises past the face on the way back.
const wrapPath=track([[19,355,4],[22,357,-3],[25,341,-12],[27,316,-20],
  [29.5,265,-29],[31,236,-15],[32,221,3],[34,206,29],[36,204,48],[38,199,53],[41,165,44]]);
const delivery=track([ // hip shift, rise, lean, turn, tilt, front toe x / lift, rear pivot
 [-64,0,37,3,4,0,-19,0,0],[-49,3,38,1,-3,0,-18,0,3],
 [-36,8,39,-5,-11,-1,-9,12,0],[-28,9,39.4,-7,-16,-1,-6,16,0],
 [-18,5,37,-3,-11,-2,-17,10,4],[-10,-2,34,6,5,-2,-26,1.5,7],
 [-7,-3.4,33.5,9,22,-1,-26,0,13],[-4,-5,33,14,53,-2,-26,0,22],
 [0,-7,33,22,88,-2,-26,0,39],[5,-7.5,32.7,26,113,-1,-26,0,46],
 [12,-7,33,24,121,1,-26,0,44],[22,-5,34,18,100,.5,-26,0,36],
 [34,-2,35.3,9,51,0,-26,0,18],[41,1,36,6,24,0,-24,2.2,6],
 [51,0,37,3,4,0,-19,0,0],[58,0,37,3,4,0,-19,0,0]
]);
const fastball=track([ // throwing hand and counter hand, relative to chest
 [-64,-5,1,17,-14,0,11],[-45,-3,0,17,-13,-2,11],
 [-28,-2,-2,18,-15,-2,13],[-17,9,4.5,16,-19,-1,10],
 [-9,19,-2,13,-23,-2,7],[-6,18,-10,12,-20,0,7],
 [-4,9,-14,14,-17,3,4],[-3,-2,-11,20,-15,6,5],
 [-2,-12,-7,21,-12,9,6],[-1,-19,-4,15,-8,11,7],
 [0,-26,-3,9,-3,11,7],[2,-27,-2,9,2,11,6],
 [6,-26,1,10,6,12,7],[13,-21,5,13,7.5,12,7],[23,-14,6,16,5,12,7],
 [31,-9,5,17,-6,11,7],[36,-6,3,17,-15,4,6],
 [40,-5,2,16,-17,3,6],[46,-4,0,16,-15,0,11],[58,-5,1,17,-14,0,11]
]);

// The axis used to stage the metal also defines the combat volume and ribbon.
export function batAxis(p){
  if(p.ohtani.offHand){
    const [x,y,z]=p.ohtani.axis;
    return [-p.d*x,y,z];
  }
  return [(p.hands[0][0]-p.hands[1][0])/7.4,(p.hands[0][1]-p.hands[1][1])/7.4,p.ohtani.axis[2]];
}
export function batPoint(p,u) {
  const g=p.hands[0],b=p.hands[1];
  const scale=u>8?8+(u-8)*1.12:u;
  if(p.ohtani?.offHand){
    // The lead (right) hand stays 5.7 units above the knob. The bracing
    // hand can move independently without steering or shortening the bat.
    const [x,y]=batAxis(p);
    return [b[0]+(scale+3.7)*x,b[1]+(scale+3.7)*y];
  }
  return [(g[0]+b[0])*.5+(g[0]-b[0])*scale/7.4,(g[1]+b[1])*.5+(g[1]-b[1])*scale/7.4];
}
export function stance(base,u) {
  const phase=u-Math.floor(u),a=phase*2*Math.PI;
  const face=phase<.18?'calm':phase<.225?'blink':phase<.56?'focus':phase<.75?'lock':phase<.89?'smirk':'calm';
  return sample(base,-64,{breath:a,face});
}

export function sample(base,f,{style='barrel',reply='yield',breath=0,face=null,heightBias=0,travel=0,walk=0,carry=0,take=null}={}) {
  const {size,d}=base;
  const pitch=style==='drive', quick=style==='short', low=style==='lift';
  const push=bump(f,-38,-10,33), reel=ramp(f,25,49);
  const wrap=take?.wrap??(!quick&&!pitch&&f>8);
  let [x,height,hipTurn,turn,lean,tilt,angle]=body(f);
  let [fx,h,footTilt,pivot]=steps(f);
  const breathY=1-Math.cos(breath),waggle=Math.sin(breath);
  const stride=ramp(f,-20,-10)*(1-ramp(f,40,51));
  let lead=fx-2.5-2.5*stride,rear=15.2;
  let swivel=ramp(f,-9,1)*(1-ramp(f,22,44));
  let heel=0;
  if(pitch){
    [x,height,lean,turn,tilt,lead,h,pivot]=delivery(f);
    hipTurn=turn*.86+16*push;footTilt=17*bump(f,-50,-28,-8);
    angle=-3+9*push;
    rear-=5*ramp(f,-8,7)*(1-ramp(f,18,39));
    heel=3*bump(f,0,10,24);
  }else{
    height+=.58*breathY; x+=.74*waggle;
    angle+=1.65*waggle;
    if(low){height-=6.6*bump(f,-32,-4,4);lean+=9*push;tilt+=1.8*push;lead-=2.6*stride;}
    if(quick){lead+=3.7*stride;h*=.45;turn-=46*bump(f,-1,12,34);x+=1.9*push;}
    if(carry||walk){
      const step=7.3*walk;
      height+=1.05*walk*walk;lead+=step;rear-=step;
      h=3.8*Math.max(carry,0);heel=3.8*Math.max(-carry,0);lean+=4;
    }
  }
  // Optional performance keys act before limb solving. The normal game poses
  // and every extension use the same lengths, attachment points and projection.
  if(take?.overrun){
    const k=take.overrun;
    x-=4.3*k;height-=3.5*k;turn+=12*k;lean+=12*k;angle+=8*k;
    rear-=8.4*k;heel=3*Math.sin(Math.PI*k);
  }
  if(take?.body)[x,height,hipTurn,turn,lean,tilt,angle]=take.body;
  if(take?.feet)[rear,lead,heel,h,pivot,footTilt,swivel]=take.feet;
  // Toe pivots are in the mat plane. The rear heel and shin follow the same axis.
  const yaw=48-40*swivel;
  const lift=Math.round(2*h)/2;
  const feet=[sole(size,rear,Math.round(heel*2)/2,pivot,cos(yaw)),sole(size,lead,lift,footTilt,1)];
  const ankles=feet.map((p,i)=>[...p(-1.45,-4.9),i?-5:5+5.1*sin(yaw)]);
  const rootAxis=[4.25*cos(hipTurn),0,4.25*sin(hipTurn)];
  const roots=[1,-1].map(s=>add([x,1,0],mul(rootAxis,s)));
  const leg=18.55;
  for(let i=0;i<2;i++) {
    const free=Math.hypot(ankles[i][0]-roots[i][0],ankles[i][2]-roots[i][2]);
    height=Math.min(height,1-ankles[i][1]+Math.sqrt(Math.max(.1,(2*leg-.18)**2-free**2)));
  }
  const hip=[x,-height,0];
  roots.forEach(r=>r[1]-=height);
  const knees=roots.map((r,i)=>hinge(r,ankles[i],leg,leg,take?.knees?.[i]??(i?[-.80+.28*swivel,.08,1]:[-.28-.27*swivel,.04,1])));
  const chest=add(hip,[-sin(lean)*21.5*size.torso,-cos(lean)*21.5*size.torso,0]);
  const width=Math.sqrt(9.5**2-tilt**2);
  // Follow the rib cage on the way down. In supine poses the shoulders
  // point into the camera plane, not along the line from head to hips.
  const roll=take?.roll??0, reach=cos(turn)*width;
  const collar=[reach*cos(roll)+tilt*sin(roll),tilt*cos(roll)-reach*sin(roll),sin(turn)*width];
  const shoulders=[1,-1].map(s=>add(chest,mul(collar,s)));
  const through=ramp(f,-8,7)*(1-reel);
  const neck=take?.neck??0;
  const head=add(chest,neck?[(-2.8+.9*through)*cos(neck)-15.85*size.torso*sin(neck),
    -15.85*size.torso*cos(neck)+2.8*sin(neck),3.2]:[-2.8+.9*through,-15.85*size.torso,3.2]);
  let grips,axis,az,up;
  if(pitch){
    const [a,b,c,i,j,k]=fastball(f);
    grips=[add(chest,[a,b,c]),add(chest,[i,j,k])];
  }else{
    let [gx,gy,gz,dir,rise]=(quick?inside:hands)(f);
    const extend=bump(f,-5,0,3);
    const plane=ramp(f,-8,-2)*(1-ramp(f,1,7));
    const scoop=low?bump(f,-19,-2,3):0;
    gx+=1.7*waggle-(quick?.1:2.45)*extend;
    gy+=.85*waggle+2.9*scoop;
    gz+=-2.25*extend;
    az=dir+11*waggle-5*scoop;
    up=rise+4.7*Math.sin(breath*2)-2.2*breathY+heightBias*plane-23*scoop;
    if(low){
      up+=22*bump(f,1,14,31);
      gy-=2.2*bump(f,3,12,21);
    }
    if(carry||walk){gy+=carry*.68;gx+=1.5;up-=14+carry*3;}
    if(take?.bat)[gx,gy,gz,az,up]=take.bat;
    if(wrap){
      const drop=ramp(f,13,21)*(1-ramp(f,25,31));
      gy+=8.5*drop;up-=23*drop;
      const clear=ramp(f,23,29)*(1-ramp(f,35,40));
      gx-=6*clear;up+=23*clear;
      // Bring the handle back below the eyeline on its way to the lead side.
      const swingBack=bump(f,8,14.6,20);
      // Drop the handle below the chin as the barrel leaves the rear
      // shoulder. Keep the barrel visible beyond the helmet silhouette.
      gx-=3.8*swingBack;gy+=1.3*swingBack;
      up+=6*bump(f,8,10.8,12.8)-19*swingBack;
      const follow=ramp(f,17,22)*(1-ramp(f,36,41));
      const [a,e]=wrapPath(f);az+=(a-az)*follow;up+=(e-up)*follow;
      // Roll the barrel over the far shoulder while it is still high. It
      // descends on the camera side of the ribs and sweeps towards the lens.
      const unwind=ramp(f,10,16)*(1-ramp(f,34,41));
      az+=(720-az*2)*unwind;
      const near=ramp(f,8,22)*(1-ramp(f,34,41));
      gz+=(12-gz)*near;
      // Clear the upper arm before the handle crosses to the camera side.
      gy+=(low?13.4:11.8)*ramp(f,8.5,15.8)*(1-ramp(f,16.3,25));
    }
    const hub=add(hip,[gx,gy,gz]);
    axis=[cos(az)*cos(up),-sin(up),sin(az)*cos(up)];
    grips=[add(hub,mul(axis,3.7)),add(hub,mul(axis,-3.7))];
  }
  const offHand=take?.offHand??0;
  if(offHand){
    const hold=add(hip,take.brace);
    grips[0]=add(mul(grips[0],1-offHand),mul(hold,offHand));
    if(take.lift)grips[0]=add(grips[0],[0,-10.2*take.lift,4*take.lift]);
  }
  if(take?.free){
    grips=grips.map((g,i)=>add(mul(g,1-take.release),mul(add(hip,take.free[i]),take.release)));
  }
  // Limit the shared handle as a unit, preserving the 7.4-unit grip span.
  if((take?.bat||wrap)&&!take?.free&&!offHand){
    for(let pass=0;pass<3;pass++)for(let i=0;i<2;i++){
      const v=sub(grips[i],shoulders[i]),span=length(v);
      if(span>29.5){const shift=mul(v,29.5/span-1);grips=grips.map(a=>add(a,shift))}
    }
  }
  // Steer the throwing elbow ahead of the wrist while winding up.
  // A fixed pole would become collinear as the hand passes the ear.
  const poles=pitch?[
    [.78-.69*bump(f,-5.5,-2.15,0),1.25-.45*bump(f,-14,-5,1),
      .42+.35*bump(f,-4.75,-2,1)+1.25*bump(f,0,15,34)],
    [-1.55,1.14,-.1]
  ]:
    [[1.12-1.17*through,.78+.18*through,.15+.88*through],[-.67-.1*through,.84,-.04-.58*through]];
  if(wrap){
    // Keep the folding elbow below the grip. The elbow plane turns with
    // the barrel instead of changing sides at maximum forearm flexion.
    const k=ramp(f,7,15)*(1-ramp(f,27,40)),swing=ramp(f,17.5,26);
    const pole=[1.65+.20*swing,1.95,-.28];
    poles[0]=poles[0].map((v,i)=>v+(pole[i]-v)*k);
  }
  const elbows=shoulders.map((s,i)=>{
    // A reach limit in physical space, never a screen-axis stretch.
    if((pitch||take?.free||offHand)&&length(sub(grips[i],s))>29.8)grips[i]=add(s,mul(unit(sub(grips[i],s)),29.8));
    return hinge(s,grips[i],14.7,15.2,take?.arms?.[i]??poles[i]);
  });
  const origin=base.hip[0]+d*travel;
  const project=a=>[origin-a[0]*d,GROUND+a[1]];
  const hip2=project(hip),head2=project(head),hands2=grips.map(project);
  const fists=hands2.map(pt=>pt.slice());
  // Resolve the whole upper arm, not a shoulder that can cross the chest
  // plane on its own. On a back turn the trailing deltoid is occluded.
  const depth=i=>.6*shoulders[i][2]+.4*elbows[i][2];
  const frontArm=(pitch||depth(0)>depth(1))?0:1;
  const far=1-frontArm;
  const frontLeg=0;
  const faceID=face??emotion(f,style,reply);
  const layer={style,phase:f,pitch,axis,az,up,offHand,face:faceID,turn,hipTurn,pivot,lift,
    farBack:turn>90||depth(far)<-2.2,
    foreBack:grips[far][2]<(pitch?0:-2.4),across:wrap&&f>12.8,
    behind:take?.behind??(!pitch&&!quick&&f>4.3&&f<(wrap?18:35)),
    z:grips.map(a=>a[2]),spatial:{hip,head,shoulders,elbows,hands:grips,roots,knees,ankles}};
  const p={...base,hip:hip2,head:head2,shoulders:shoulders.map(project),elbows:elbows.map(project),
    hands:hands2,fists,feet:feet.map(q=>project(q(0,0))),soles:feet.map(q=>(a,b)=>project(q(a,b))),
    knees:knees.map(project),roots:roots.map(project),ankles:ankles.map(project),
    home:hands2[0].slice(),chin:local(head2,d,angle)(13*size.head,5*size.head),angle,lean,pelvis:lean*.45,
    belt:local(hip2,d,lean*.45),frontArm,frontLeg,glove:1,grip:0,drive:0,squash:0,matContact:0,
    fistAngles:elbows.map((e,i)=>Math.atan2(grips[i][1]-e[1],e[0]-grips[i][0])/R),
    battingStance:!pitch,batHidden:pitch,twoHandBat:!pitch&&!offHand,batBehindBody:layer.behind,
    batMaterial:'aluminum',chestYaw:-cos(turn)*1.25,hipYaw:hipTurn*R,
    partScales:{'shoulders/0':1.06,'shoulders/1':1.06,'elbows/0':1.04,'elbows/1':1.04},
    expression:faceID==='grit'?'fierce':faceID,roar:faceID==='drive'?1:0,ohtani:layer};
  if(take?.free){
    p.batHidden=true;p.twoHandBat=false;layer.pitch=true;layer.behind=false;
  }
  if(!p.batHidden){
    p.batOrigin=batPoint(p,0);
    p.batAngle=Math.atan2(axis[1],-axis[0])/R;
    p.batScale=[Math.hypot(...axis.slice(0,2)),1];
  }
  return p;
}
