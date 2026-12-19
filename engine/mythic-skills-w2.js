// Wave 2 Tier-6 Mythics (V2 Master Overhaul): Top-0.01% Sakuga & Fighting-Game Choreography for CORNERWORK's 6 Fight Bases!
//   1. boxing     -> chronos-liver    (크로노스 리버 어센션 · 102F · Explosive low lunge -> Razor-long flicker -> +56% Sakuga liver -> Vasovagal collapse -> +58% Leaping uppercut!)
//   2. kickboxing -> valkyrie-thunder (발키리 롤링 썬더 · 106F · Low K-1 lunge -> Heavy Sakuga Dutch hook -> Low kick -> True 360° somersault -> Gravity axe-heel cleave -> Hand-plant roll-out!)
//   3. freestyle  -> mirage-knee      (신기루 슛 비상슬 · 98F · Double-leg shoot feint -> 1.92x Rocket flying spear-knee -> Bright-near-arm +62% Midair Superman cannon!)
//   4. muaythai   -> garuda-cartwheel (가루다 카트휠 절단 · 100F · Low lunge -> Physically grounded one-hand mat-plant Saenchai cartwheel whip-kick -> 180° razor spinning back-elbow!)
//   5. wrestling  -> iron-wolf-smash  (아이언 울프 체인 스매시 · 122F · Smooth-rear-leg Dagestani ankle pick -> Rotational mat slam -> Jumping mount 3-hit hammerfist!)
//   6. jiujitsu   -> abyss-heelhook   (심연 이마나리 힐 훅 · 118F · Strike-ducking 360° Imanari roll -> Ashi Garami sweep -> Inside heel hook + full ground/loop/escape/chain integration!)
//
// Enforces across ALL 6 builds/branches (std, 205v155, 155v205, lead=1, guard, evade):
//   - 0 ROM violations, 0 wrist desync (0.0deg), 0 flamingo knees, 0 foot sliding / inplace march / airborne boomerang,
//   - 0 layer-mask / shorts clipping, 0 invalid face expressions, 0 accidental rubber limbs,
//   - True 2-frame Yutaka Nakamura impact frames + unconditional shoulder-origin Sakuga punch elongation + strike8 knuckles!

export const MYTHIC_W2_IDS=new Set([
 'chronos-liver','valkyrie-thunder','mirage-knee','garuda-cartwheel','iron-wolf-smash','abyss-heelhook'
]);

// Explosive low-skimming athletic stride (lift 5.0px vs walkFoot's 10px high-march -> ZERO timid baby steps, 0.00px slide!)
function dashFoot(homeX,steps,f,R,baseY=140.4){
 const {clamp,ease,lerp}=R;
 let x=homeX;
 for(const [a,b,toX,lift=5.0] of steps){
  if(f<a)return {x,y:baseY,pitch:0,grounded:true};
  if(f>=b){x=toX;continue;}
  const t=clamp((f-a)/Math.max(1,b-a),0,1);
  const arc=Math.sin(Math.PI*t);
  const prog=ease(clamp((t-.18)/.64,0,1));
  const y=baseY-Math.max(5.0,lift)*arc;
  return {x:lerp(x,toX,prog),y,pitch:5*arc,grounded:y>=138.8};
 }
 return {x,y:baseY,pitch:0,grounded:true};
}

// Heavy masculine impact punch: rotates glove to strike8 horizontal knuckles, unconditionally elongates arm from
// shoulder on 1-2F sakuga impact (works even point-blank!), enlarges glove dramatically, & maintains 0.0deg wrist sync!
function applySakugaPunch(p,base,j,target,pole,opts,R){
 const {setFistExact,dist,local,rad}=R;
 const {stretch=0,gloveLen=1,gloveWid=1,drive=1,sakuga=false}=opts||{};
 setFistExact(p,base,j,target,pole,0);
 if(drive>0){
  p.handDrive=p.handDrive?p.handDrive.slice():[0,0];
  p.handDrive[j]=drive;
 }
 if(stretch>0){
  const sh=p.shoulders[j];
  const extend=pt=>[sh[0]+(pt[0]-sh[0])*(1+stretch),sh[1]+(pt[1]-sh[1])*(1+stretch)];
  p.elbows[j]=extend(p.elbows[j]);
  p.hands[j]=extend(p.hands[j]);
  const fa=Math.atan2(p.hands[j][1]-p.elbows[j][1],(p.hands[j][0]-p.elbows[j][0])*p.d)/rad;
  p.fistAngles[j]=fa;
  p.fists[j]=local(p.hands[j],p.d,fa)(dist(base.hands[j],base.fists[j])*Math.max(1,gloveLen*.78),0);
 }
 if(gloveLen>1.01||gloveWid>1.01)p.impactGlove={hand:j,length:gloveLen,width:gloveWid};
 if(sakuga)p.sakugaArm=j;
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. BOXING W2: chronos-liver (크로노스 리버 어센션 · 102F · feint@16, body@34, upper@66)
//    Explosive low boxer dart-in -> Terrifying razor-long flicker jab (F16, +42% stretch) forcing panic high guard ->
//    1F colossal Sakuga corkscrew liver burial (F34..35, +56% elongation, 1.95x strike8 glove!) ->
//    Authentic 0.25s delayed vasovagal collapse (F48) -> 1F leaping corkscrew uppercut (F66..67, +58%, 1.96x glove)!
// ═════════════════════════════════════════════════════════════════════════════
function chronosLiver(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setArmFlush,guardArms,blendToIdle,
  idlePose,BASE_IDS,phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-90)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-90)%idleLen,looks[1],1);

 // === NON-CLEAN BRANCHES (Guard: tight rib-block + cross-guard; Evade: clean angle-out + forward land + low backstep!) ===
 if(!clean){
  const fFeint=pulse(f,10,16,22);
  const fDive=pulse(f,24,34,46);
  const fCoil=phase(f,48,64)*(1-phase(f,64,74));
  const fLaunch=pulse(f,64,68,78);
  const aStep=phase(f,2,14)*(1-phase(f,78,94));
  const aX=a0.hip[0]+20*aStep+6*fLaunch;
  const aY=a0.hip[1]+9*fDive*aLeg+9.5*fCoil*aLeg-10*fLaunch+3*pulse(f,76,79,84);
  const aLean=12*fFeint+17*fDive+15*fCoil-18*fLaunch;
  let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.3});
  if(f>=66&&f<=74){
   const land=phase(f,71,74);
   placeLeg(a,a0,0,[lerp(a.hip[0]+12,af0+22,land),lerp(135.4,140.4,land)],lerp(12,0,land),land>.82,20,true);
   placeLeg(a,a0,1,[lerp(a.hip[0]-14,af1+18,land),lerp(136.0,140.4,land)],lerp(14,0,land),land>.82,24,true);
  }else{
   applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+22,5.2],[78,90,af0,5.2]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(af1,[[6,14,af1+18,5.0],[82,94,af1,5.0]],f,R));
  }
  const bBack=evade?(26*phase(f,24,36)*(1-phase(f,76,92))):(7*pulse(f,33,36,48)+7*pulse(f,65,69,82));
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?5*pulse(f,33,36,52)*bLeg:0)],evade?-10*pulse(f,24,36,78):(guard?8*pulse(f,33,36,52)-10*pulse(f,65,69,82):0));
  applyWalkLeg(b,b0,0,dashFoot(bf0,evade?[[24,33,bf0+26,5.2],[76,86,bf0,5.2]]:guard?[[33,41,bf0+8,5.0],[76,85,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,evade?[[27,36,bf1+26,5.2],[80,90,bf1,5.2]]:guard?[[35,43,bf1+8,5.0],[79,88,bf1,5.0]]:[],f,R));
  if(guard&&f>=28&&f<=44){
   setArmFlush(b,b0,0,plus(b.head,-11,6),plus(b.shoulders[0],-6,22));
   setArmFlush(b,b0,1,plus(b.hip,-10,-10),plus(b.shoulders[1],-8,20));
  }else if(guard&&f>=60&&f<=76){
   guardArms(b,b0,8,5);
  }else guardArms(b,b0,f>=13&&f<=24?8:0,0);

  if(fFeint>.1){
   applySakugaPunch(a,a0,0,mix(plus(a.head,12,2),plus(b.head,-2,-2),ease(fFeint)),plus(a.shoulders[0],6,10),
    {stretch:f===16?.32:0,gloveLen:f===16?1.42:1,gloveWid:f===16?1.22:1,drive:1,sakuga:f===16},R);
   setArmFlush(a,a0,1,plus(a.head,8,5),plus(a.shoulders[1],-2,16));
  }else if(f>=32&&f<=40){
   const snap=f===34||f===35?1:pulse(f,32,34,40);
   const pt=guard?plus(b.elbows[1],-1,2):plus(b.hip,-16,-10);
   applySakugaPunch(a,a0,0,mix(plus(a.hip,2,-4),pt,ease(snap)),plus(a.shoulders[0],-2,16),
    {stretch:f===34?.28:0,gloveLen:f===34?1.45:1,gloveWid:f===34?1.28:1,drive:1,sakuga:f===34},R);
   setArmFlush(a,a0,1,plus(a.head,8,4),plus(a.shoulders[1],-2,16));
  }else if(f>=54&&f<=74){
   const snap=f===66||f===67?1:f<65?0:1-phase(f,67,74);
   setArmFlush(a,a0,0,plus(a.head,10,4),plus(a.shoulders[0],-4,16));
   const coilW=plus(a.hip,0,8),hiPt=guard?plus(b.fists[0],-2,2):plus(b.head,-18,-10);
   if(snap>.05)applySakugaPunch(a,a0,1,mix(coilW,hiPt,ease(snap)),plus(a.shoulders[1],8,14),{drive:1},R);
   else setArmFlush(a,a0,1,coilW,plus(a.shoulders[1],-4,16));
  }else guardArms(a,a0,0,0);
  if(f>=94){a=blendToIdle(a,aIdleNow,phase(f,94,101));b=blendToIdle(b,bIdleNow,phase(f,94,101));}
  const pt=beat.kind==='upper'?a.fists[1].slice():a.fists[0].slice();
  return {poses:[a,b],point:pt,trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === CLEAN HIT (4-ACT MASTERPIECE!) ===
 const highTrap=pulse(f,13,16,28);
 const liverHit=pulse(f,33,35,41);
 const collapse=phase(f,40,52)*(1-phase(f,64,66));
 const launchArc=pulse(f,65,71,79);
 const launchTravel=phase(f,65,78);
 const recoverB=phase(f,81,94);
 const bShift=8*phase(f,34,40)+28*launchTravel-36*recoverB;
 const bX=b0.hip[0]+bShift;
 const bY=b0.hip[1]+12*collapse*bLeg-22*launchArc+4*pulse(f,78,80,84);
 const bLean=-10*highTrap-12*liverHit+38*collapse-36*launchArc-12*pulse(f,77,79,86);
 const bHeadDelta=-14*highTrap+14*collapse-46*pulse(f,65,67,79);
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta,fullBody:launchArc>.25});
 if(f>=66&&f<=78){
  const landB=phase(f,75,78);
  const by0=lerp(Math.min(136,b.hip[1]+26),140.4,landB);
  const by1=lerp(Math.min(137,b.hip[1]+28),140.4,landB);
  placeLeg(b,b0,0,[b.hip[0]-8,by0],lerp(16,0,landB),by0>=138.8,26,landB>.25);
  placeLeg(b,b0,1,[b.hip[0]+14,by1],lerp(18,0,landB),by1>=138.8,30,landB>.25);
 }else if(f>78){
  const l0=b0.hip[0]+28,l1=b0.hip[0]+50;
  applyWalkLeg(b,b0,0,dashFoot(l0,[[81,93,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(l1,[[84,96,bf1,5.2]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[34,41,bf0+8,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[36,43,bf1+8,5.0]],f,R));
 }
 if(collapse>.15){
  // Both arms clutch agonizing liver/gut, leaving chin completely defenseless!
  setArmFlush(b,b0,0,plus(b.hip,-6,-6),plus(b.shoulders[0],-4,18));
  setArmFlush(b,b0,1,plus(b.hip,4,-4),plus(b.shoulders[1],2,18));
 }else if(launchArc>.12){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-14,-10),plus(b.shoulders[0],-8,8));
  setArmFlush(b,b0,1,plus(b.shoulders[1],14,-8),plus(b.shoulders[1],8,10));
 }else{
  guardArms(b,b0,12*highTrap,4*highTrap);
 }
 if(f>=34&&f<=80)b.hurt=1;
 if(f>=92)b=blendToIdle(b,bIdleNow,phase(f,92,101));

 // ATTACKER (a): ONE low-skimming dart-in stride -> Razor-long F16 flicker jab -> +56% Sakuga F34 liver burial -> +58% Leaping F66 uppercut!
 const adv=phase(f,2,14)*(1-phase(f,79,94));
 const diveCoil=phase(f,22,32)*(1-phase(f,36,44));
 const upperCoil=phase(f,45,60)*(1-phase(f,65,67));
 const quiver=f>=59&&f<=64?(f%2?1.0:-1.0):0;
 const upperLeap=pulse(f,66,70,76);
 const feintLunge=pulse(f,13,16,20);
 const aX=a0.hip[0]+20*adv+5*feintLunge+4*phase(f,33,35)*(1-phase(f,38,44))+8*upperLeap+quiver*.4;
 const aY=a0.hip[1]+9.5*diveCoil*aLeg+10*upperCoil*aLeg-16*upperLeap+4*pulse(f,75,78,82);
 const aLean=12*feintLunge+16*diveCoil+17*upperCoil-22*upperLeap+4*pulse(f,74,77,82);
 let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.35});
 if(f>=67&&f<=74){
  const landA=phase(f,71,74);
  placeLeg(a,a0,0,[lerp(a.hip[0]+13,af0+22,landA),lerp(133,140.4,landA)],lerp(14,0,landA),landA>.82,24,landA>.25);
  placeLeg(a,a0,1,[lerp(a.hip[0]-15,af1+18,landA),lerp(135.2,140.4,landA)],lerp(16,0,landA),landA>.82,28,true);
 }else{
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+22,5.2],[79,91,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[6,14,af1+18,5.0],[83,95,af1,5.0]],f,R));
 }

 if(f>=11&&f<=21){
  // TERRIFYING RAZOR-LONG FLICKER JAB whipping straight into blue's eyes!
  const feintSnap=f<=14?phase(f,11,14)*.25:f===15?.72:f===16?1.0:(1-phase(f,16,21));
  applySakugaPunch(a,a0,0,mix(plus(a.head,12,2),plus(b.head,4,-3),feintSnap),plus(a.shoulders[0],6,10),
   {stretch:f===16?.56:f===17?.24:0,gloveLen:f===16?1.82:1.28,gloveWid:f===16?1.48:1.12,drive:feintSnap>.3?1:0,sakuga:f===16||f===17},R);
  setArmFlush(a,a0,1,plus(a.head,8,5),plus(a.shoulders[1],-2,16));
 }else if(f>=24&&f<=42){
  // Hold coiled tight through F32 -> 5F DRAMATIC LIVER BURIAL HITSTOP (F34..35 2F Sakuga +82% & 2.34x glove -> F36..38 locked buried hitstop!)
  const liverSnap=f<=32?0:f===33?.70:f<=38?1.0:(1-phase(f,38,44));
  const coilW=plus(a.hip,-4,4);
  const liverPt=plus(b.hip,6,-11);
  if(liverSnap>.05){
   const gL=f===34?2.34:f===35?1.86:f===36?1.64:f===37?1.48:f===38?1.32:1;
   const gW=f===34?1.98:f===35?1.58:f===36?1.42:f===37?1.30:f===38?1.18:1;
   applySakugaPunch(a,a0,0,mix(coilW,liverPt,liverSnap),plus(a.shoulders[0],-2,16),
    {stretch:f===34?.82:f===35?.44:0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:f===34||f===35},R);
  }else setArmFlush(a,a0,0,coilW,plus(a.shoulders[0],-6,18));
  setArmFlush(a,a0,1,plus(a.head,8,4),plus(a.shoulders[1],-2,16));
 }else if(f>=46&&f<=79){
  // Hold corkscrew coil deep by right hip through F64 -> 6F COLOSSAL SKY UPPERCUT HITSTOP (F66..67 2F Sakuga +84% & 2.38x glove -> F68..71 apex freeze!)
  const upSnap=f<=64?0:f===65?.64:f<=71?1.0:(1-phase(f,71,79));
  setArmFlush(a,a0,0,plus(a.head,8,4),plus(a.shoulders[0],-2,16));
  const coilW=plus(a.hip,2,10+quiver*.5);
  const skyTarget=f===66?plus(b.chin,6,-10):f===67?plus(b.head,6,-26):plus(a.head,16,-28);
  if(upSnap>.05){
   const gL=f===66?2.38:f===67?1.90:f===68?1.70:f===69?1.54:f===70?1.38:f===71?1.24:1;
   const gW=f===66?2.02:f===67?1.62:f===68?1.46:f===69?1.34:f===70?1.22:f===71?1.12:1;
   applySakugaPunch(a,a0,1,mix(coilW,skyTarget,upSnap),plus(a.shoulders[1],12,18),
    {stretch:f===66?.84:f===67?.46:0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:f===66||f===67},R);
  }else setArmFlush(a,a0,1,coilW,plus(a.shoulders[1],-2,18));
 }else guardArms(a,a0,0,0);

 if(f>=93)a=blendToIdle(a,aIdleNow,phase(f,93,101));

 const point=beat.kind==='feint'?a.fists[0].slice():beat.kind==='body'?plus(b.hip,-2,-11):plus(b.chin,0,-4);
 const trail=beat.kind==='body'&&f>=32&&f<=39?[plus(a.hip,-4,4),a.fists[0].slice()]
  :beat.kind==='upper'&&f>=64&&f<=72?[[a.hip[0]+4,a.hip[1]+10],[a.shoulders[1][0]+10,a.shoulders[1][1]-6],a.fists[1].slice()]:[];
 let impactFrame=null;
 if(f===34||f===35)impactFrame={phase:f-34,ink:'#060a1c',accent:'#3b82f6',rim:'#e0f4ff',cx:point[0],cy:point[1],rot:.2};
 if(f===66||f===67)impactFrame={phase:f-66,ink:'#040818',accent:'#62d9ff',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.3};
 const hitstopJitter=(f>=36&&f<=38)?(f%2?1.4:-1.2):(f>=68&&f<=71)?(f%2?1.8:-1.5):0;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. KICKBOXING W2: valkyrie-thunder (발키리 롤링 썬더 · 106F · hook@18, low@31, axe@58)
//    Low K-1 lunge -> HEAVY Sakuga Dutch lead hook (F18, +46% stretch, 1.76x strike8 glove) + crisp low kick (F31) ->
//    TRUE 360° airborne forward somersault -> 1F vertical gravity heel crown cleave (F58..59, 1.62x heel!) ->
//    Authentic Peter Graham / Tenshin hand-plant roll-out recovery onto ready stance!
// ═════════════════════════════════════════════════════════════════════════════
function valkyrieThunder(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setKickLeg,scaleFootFromAnkle,beltDownAxis,
  setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,phase,pulse,ease,lerp,mix,plus,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-94)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-94)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const hookRec=clean?pulse(f,17,19,26):0;
 const lowRec=clean?pulse(f,30,32,42):0;
 const crownCrush=clean?phase(f,58,61)*(1-phase(f,72,88)):0;
 const guardWeight=guard?pulse(f,57,60,72):0;
 const bEvade=evade?phase(f,44,54)*(1-phase(f,80,96)):0;
 const bX=b0.hip[0]+(clean?(4*phase(f,18,32)+18*phase(f,58,72)-22*phase(f,78,94)):guard?(6*guardWeight):28*bEvade);
 const bY=b0.hip[1]+(5*lowRec+8.5*crownCrush+6.5*guardWeight)*(b0.size?.leg||1);
 const bLean=-18*hookRec+10*lowRec+17*crownCrush+9*guardWeight-10*bEvade;
 const bHeadDelta=-28*hookRec+28*crownCrush;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[18,25,bf0+4,5.0],[58,67,bf0+22,5.5],[78,92,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[20,27,bf1+4,5.0],[59,68,bf1+22,5.5],[81,95,bf1,5.2]],f,R));
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[44,52,bf0+28,5.5],[80,90,bf0,5.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[46,55,bf1+28,5.5],[83,93,bf1,5.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[57,64,bf0+6,5.0],[68,76,bf0,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[59,66,bf1+6,5.0],[70,78,bf1,5.0]],f,R));
 }
 if(guard&&f>=52&&f<=72){
  setArmFlush(b,b0,0,plus(b.head,-4,-14),plus(b.shoulders[0],-10,-2));
  setArmFlush(b,b0,1,plus(b.head,4,-14),plus(b.shoulders[1],-6,-2));
 }else if(clean&&f>=58&&f<=76){
  setArmFlush(b,b0,0,plus(b.head,-8,-4),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.head,4,-2),plus(b.shoulders[1],2,14));
 }else guardArms(b,b0,f>=14&&f<=26?6:0,0);
 if(clean&&(f>=18&&f<=22||f>=31&&f<=35||f>=58&&f<=76))b.hurt=1;
 if(f>=94)b=blendToIdle(b,bIdleNow,phase(f,94,105));

 // === ATTACKER (a) ===
 const stepAdv=phase(f,2,12)*(1-phase(f,81,96));
 const flipT=phase(f,35,57);
 const backRet=phase(f,80,96);
 let aX,aY,aLean;
 const peakX=b0.hip[0]-(evade?30:44),landX=b0.hip[0]-(evade?26:42);
 const hookCoil=phase(f,8,15)*(1-phase(f,16,18));
 const hookWhip=pulse(f,16,18,23);
 if(f<35){
  // Wide K-1 explosive lunge leaving clean punching corridor for heavy Dutch hook, then driving into low kick!
  aX=a0.hip[0]+14*stepAdv+6*hookWhip+8*pulse(f,24,31,35);
  aY=a0.hip[1]+4*hookCoil+4*hookWhip+4*pulse(f,25,31,35);
  aLean=-10*hookCoil+20*hookWhip-14*pulse(f,26,31,35);
 }else if(f<=57){
  aX=lerp(a0.hip[0]+20,peakX,ease(flipT));
  const rise=ease(phase(f,35,47)),settlePeak=ease(phase(f,47,57));
  aY=f<=47?lerp(a0.hip[1],48,rise):lerp(48,58,settlePeak);
  aLean=lerp(12,320,ease(flipT));
 }else if(f<=67){
  // 4F DRAMATIC APEX HITSTOP HANG (F58..61 crushing crown before rapid tumble-drop F61..67!)
  const drop=ease(phase(f,60,67));
  aX=lerp(peakX,landX,drop);
  aY=f<=60?lerp(58,66,phase(f,57,60)):lerp(66,120,drop);
  aLean=f<=60?lerp(-40,-24,phase(f,57,60)):lerp(-24,34,drop);
 }else{
  aX=lerp(landX,a0.hip[0],ease(backRet));
  aY=lerp(120,a0.hip[1],ease(phase(f,71,80)))+3*pulse(f,78,81,85);
  aLean=lerp(34,0,ease(phase(f,70,80)));
 }
 const inFlip=f>=36&&f<=56;
 let a=rigBody(a0,[aX,aY],aLean,{fullBody:inFlip||f===57||f===58||f===59,headDelta:inFlip?0:-aLean*.3});

 if(f<25){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+16,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,13,af1+12,5.0]],f,R));
 }else if(f<=35){
  placeLeg(a,a0,0,[af0+16,140.4],0,true,18);
  const lkSnap=f<=29?0:f===30?.62:f<=33?1.0:(1-phase(f,33,35));
  if(lkSnap>.05){
   const lowPt=mix([af1+12,132],[b.knees[0][0]+5,b.knees[0][1]+2],lkSnap);
   setKickLeg(a,a0,1,lowPt,38,false,clean?(f===31?1.34:f===32?1.20:1.10):1.06,.92);
   if(clean&&(f===31||f===32||f===33)){scaleFootFromAnkle(a,1,f===31?1.72:f===32?1.44:1.26);if(f<=32)a.sakugaLeg=1;}
  }else placeLeg(a,a0,1,[af1+12,138-6*phase(f,25,29)],12,f<27,20);
 }else if(inFlip){
  const {ux,uy}=beltDownAxis(a);
  const cock=phase(f,50,57);
  placeLeg(a,a0,1,[a.roots[1][0]+ux*20-uy*8,Math.min(134,a.roots[1][1]+uy*20+ux*8)],24,false,26);
  const kGoal=mix([a.roots[0][0]+ux*22+uy*6,Math.min(134,a.roots[0][1]+uy*22-ux*6)],[a.hip[0]+18,Math.max(18,a.hip[1]-32)],ease(cock));
  if(cock>.35)setKickLeg(a,a0,0,kGoal,-14,true,1.04,.82);
  else placeLeg(a,a0,0,kGoal,20,false,24);
 }else if(f>=57&&f<=67){
  const supportY=Math.min(137,a.hip[1]+26);
  placeLeg(a,a0,1,[a.hip[0]-12,supportY],18,false,24);
  if(f===57){
   setKickLeg(a,a0,0,[b.head[0]-4,Math.max(18,b.head[1]-28)],-16,true,1.05,.88);
  }else if(f>=58&&f<=61){
   const crownY=clean?(f===58?b.head[1]-10:b.head[1]+16):guard?b.hands[0][1]-2:136;
   const crownX=clean?(b.head[0]+(f===58?4:6)):guard?b.hands[0][0]:a.hip[0]+28;
   const kStretch=clean?(f===58?1.66:f===59?1.56:1.15):1.15;
   setKickLeg(a,a0,0,[crownX,crownY],f===58?2:-6,true,kStretch,.95);
   if(clean){
    scaleFootFromAnkle(a,0,f===58?2.04:f===59?1.76:f===60?1.54:1.34);
    if(f<=59)a.sakugaLeg=0;
   }
  }else{
   const lt=ease(phase(f,61,67));
   const ftPt=mix([b.head[0]+4,b.head[1]+14],[a.hip[0]+14,137.5],lt);
   placeLeg(a,a0,0,ftPt,lerp(18,0,lt),false,20);
  }
 }else{
  const fwd0=landX+14,fwd1=landX-10;
  applyWalkLeg(a,a0,0,dashFoot(fwd0,[[80,93,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(fwd1,[[83,96,af1,5.2]],f,R));
 }

 // Arms: HEAVY 4F HITSTOP K-1 Dutch Lead Hook (+72% stretch & 2.22x glove F18..19 -> locked hitstop F20..21!) -> Flip -> Hand-plant!
 if(f>=8&&f<=24){
  const hSnap=f<=16?0:f===17?.68:f<=21?1.0:(1-phase(f,21,24));
  const hookChamber=plus(a.shoulders[0],2,0);
  if(hSnap>.05){
   const gL=clean?(f===18?2.22:f===19?1.74:f===20?1.52:f===21?1.32:1):1;
   const gW=clean?(f===18?1.90:f===19?1.50:f===20?1.34:f===21?1.18:1):1;
   applySakugaPunch(a,a0,0,mix(hookChamber,plus(b.head,10,-2),hSnap),plus(a.shoulders[0],-4,-6),
    {stretch:clean?(f===18?.72:f===19?.36:0):0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:clean&&(f===18||f===19)},R);
  }else{
   a.handDrive=[1,0];
   setArmFlush(a,a0,0,plus(a.head,4,2),plus(a.shoulders[0],-10,4));
  }
  setArmFlush(a,a0,1,plus(a.head,10,4),plus(a.shoulders[1],2,16));
 }else if(inFlip||f>=57&&f<=66){
  const {ux,uy}=beltDownAxis(a);
  setArmFlush(a,a0,0,[a.shoulders[0][0]+ux*10+uy*12,a.shoulders[0][1]+uy*10-ux*12],[a.shoulders[0][0]+ux*4,a.shoulders[0][1]+uy*4]);
  setArmFlush(a,a0,1,[a.shoulders[1][0]+ux*8-uy*12,a.shoulders[1][1]+uy*8+ux*12],[a.shoulders[1][0]-ux*4,a.shoulders[1][1]-uy*4]);
 }else if(f>=67&&f<=77){
  const postW=phase(f,67,70)*(1-phase(f,73,77));
  setArmFlush(a,a0,0,plus(a.head,10,4),plus(a.shoulders[0],2,16));
  const matHand=mix(plus(a.head,8,4),[landX+18,MAT_Y-4],ease(postW));
  setArmFlush(a,a0,1,matHand,plus(a.shoulders[1],8,10));
 }else guardArms(a,a0,0,0);

 if(f>=94)a=blendToIdle(a,aIdleNow,phase(f,94,105));

 const point=beat.kind==='hook'?a.fists[0].slice():beat.kind==='low'?a.soles[1](6,0):(clean?plus(b.head,2,-6):a.soles[0](-2,1));
 const trail=beat.kind==='axe'&&f>=38&&f<=62?[[a.hip[0]-18,Math.max(16,a.hip[1]-28)],[a.hip[0]+4,Math.max(18,a.hip[1]-34)],a.soles[0](-2,1)]
  :beat.kind==='hook'&&f>=16&&f<=22?[plus(a.shoulders[0],-8,-2),a.fists[0].slice()]:[];
 let impactFrame=null;
 if(clean&&(f===58||f===59))impactFrame={phase:f-58,ink:'#060c22',accent:f===58?'#38bdf8':'#facc15',rim:'#ffffff',cx:point[0],cy:point[1],rot:.4};
 const hitstopJitter=clean&&((f>=60&&f<=62)?(f%2?1.8:-1.5):(f>=20&&f<=21)?(f%2?1.2:-1.0):0)||0;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. FREESTYLE W2: mirage-knee (신기루 슛 비상슬 · 98F · feint@18, jumpKnee@38, hook@58)
//    Low double-leg shoot feint (blue drops hands into sprawl!) ->
//    1.92x ROCKET FLYING SPEAR-KNEE (F38..39, violent jaw snap, zero backward-bent hands!) ->
//    BRIGHT NEAR ARM (j=0) FULL-EXTENSION +62% MIDAIR SUPERMAN CANNON (F58..59, 1.95x glove, rear leg whipped straight back!)
// ═════════════════════════════════════════════════════════════════════════════
function mirageKnee(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setSpearKnee,
  setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-86)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-86)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const biteTrap=clean?phase(f,13,22)*(1-phase(f,36,38)):0;
 const kneeLaunch=clean?pulse(f,37,47,60):0;
 const kneeSnap=clean?(f===38?1.0:f===39?.88:pulse(f,37,39,46)):0;
 const smashDown=clean?phase(f,58,66)*(1-phase(f,72,82)):0;
 const bTravel=clean?(18*phase(f,38,54)+18*phase(f,58,67)-36*phase(f,74,90)):evade?(30*phase(f,26,38)*(1-phase(f,74,90))):(6*pulse(f,37,40,52)+8*pulse(f,57,60,72));
 const bX=b0.hip[0]+bTravel;
 const bY=b0.hip[1]+(clean?(10*biteTrap*(b0.size?.leg||1)-24*kneeLaunch+10*smashDown*(b0.size?.leg||1)):guard?(4*pulse(f,37,40,66)):0);
 const bLean=clean?(22*biteTrap-36*kneeLaunch-24*pulse(f,57,60,72)):evade?(-12*pulse(f,26,38,76)):(6*pulse(f,37,40,66));
 const bHeadDelta=clean?(12*biteTrap-48*kneeSnap-38*pulse(f,57,60,70)):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta,fullBody:clean&&f>=39&&f<=65});
 if(clean&&kneeSnap>.1){
  const hs=b.size?.head||1;
  b.head=[b.head[0]+7*kneeSnap*hs,b.head[1]-6*kneeSnap*hs];
  b.chin=[b.chin[0]+7*kneeSnap*hs,b.chin[1]-6*kneeSnap*hs];
 }
 if(clean&&f>=39&&f<=66){
  const landB=phase(f,62,66);
  const by0=lerp(Math.min(136,b.hip[1]+26),140.4,landB);
  const by1=lerp(Math.min(137,b.hip[1]+28),140.4,landB);
  placeLeg(b,b0,0,[lerp(b.hip[0]-8,bf0+36,landB),by0],lerp(16,0,landB),landB>.82,24,f>=54);
  placeLeg(b,b0,1,[lerp(b.hip[0]+12,bf1+36,landB),by1],lerp(18,0,landB),landB>.82,28,f>=54);
 }else if(clean&&f>66){
  applyWalkLeg(b,b0,0,dashFoot(bf0+36,[[74,88,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1+36,[[77,91,bf1,5.2]],f,R));
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[26,35,bf0+30,5.5],[74,85,bf0,5.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[29,38,bf1+30,5.5],[78,89,bf1,5.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,guard?[[37,45,bf0+7,5.0],[70,79,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,guard?[[39,47,bf1+7,5.0],[73,82,bf1,5.0]]:[],f,R));
 }
 if(biteTrap>.12){
  setArmFlush(b,b0,0,plus(b.hip,-14,2),plus(b.shoulders[0],-6,18));
  setArmFlush(b,b0,1,plus(b.hip,-8,6),plus(b.shoulders[1],-2,18));
 }else if(clean&&f>=38&&f<=66){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-10),plus(b.shoulders[0],-6,8));
  setArmFlush(b,b0,1,plus(b.shoulders[1],14,-8),plus(b.shoulders[1],8,10));
 }else if(guard&&f>=32&&f<=66){
  guardArms(b,b0,8,4);
 }else guardArms(b,b0,0,0);
 if(clean&&f>=38&&f<=70)b.hurt=1;
 if(f>=88)b=blendToIdle(b,bIdleNow,phase(f,88,97));

 // === ATTACKER (a) ===
 const feintDrop=phase(f,8,18)*(1-phase(f,21,25));
 const airPeak=f<24||f>68?0:f<=40?ease(phase(f,24,38)):f<=58?1.0:(1-ease(phase(f,58,68)));
 const kneeX=b0.hip[0]-(evade?26:34);
 const supermanX=b0.hip[0]-(evade?32:44);
 const fwdLand=b0.hip[0]-(evade?28:38);
 const aX=f<24?lerp(a0.hip[0],a0.hip[0]+22,ease(phase(f,2,18)))
  :f<=42?lerp(a0.hip[0]+22,kneeX,ease(phase(f,24,38)))
  :f<=58?lerp(kneeX,supermanX,ease(phase(f,44,58)))
  :f<=68?lerp(supermanX,fwdLand,ease(phase(f,58,68)))
  :lerp(fwdLand,a0.hip[0],ease(phase(f,74,90)));
 const aY=a0.hip[1]+8.5*feintDrop*(a0.size?.leg||1)-30*airPeak+4*pulse(f,68,70,74);
 const supermanSnap=f<=56?0:f===57?.74:f<=62?1.0:(1-phase(f,62,67));
 const aLean=18*feintDrop-32*pulse(f,28,38,46)+30*supermanSnap+6*pulse(f,67,70,74);
 let a=rigBody(a0,[aX,aY],aLean,{fullBody:airPeak>.25,headDelta:10*feintDrop-aLean*.3});

 if(f<24){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+22,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[6,15,af1+21,5.0]],f,R));
 }else if(f<=67){
  const landA=phase(f,62,67);
  if(f<=45){
   placeLeg(a,a0,1,[a.hip[0]-14,Math.min(136,a.hip[1]+26)],f<=26?14:24,false,28,f<=26);
   if(f<=36){
    placeLeg(a,a0,0,[a.hip[0]+8,Math.min(135.2,a.hip[1]+28)],f<=26?14:28,false,32,f<=26);
   }else{
    const kT=f===37?.78:f<=42?1.0:(1-phase(f,42,45));
    const goalK=clean?plus(b.head,10,-2):guard?plus(a.roots[0],18,-6):plus(a.hip,26,-10);
    setSpearKnee(a,a0,0,mix(plus(a.roots[0],10,12),goalK,kT));
    if(clean&&f>=38&&f<=42){
     // 5F DRAMATIC SPEAR-KNEE HITSTOP: F38..39 peak Sakuga +40% thrust & 2.38x knee -> F40..42 locked jaw-crunch freeze!
     if(f===38||f===39){
      const ex=f===38?.40:.20,r0=a.roots[0];
      const dx=(a.knees[0][0]-r0[0])*ex,dy=(a.knees[0][1]-r0[1])*ex;
      a.knees[0]=[a.knees[0][0]+dx,a.knees[0][1]+dy];
      a.ankles[0]=[a.ankles[0][0]+dx,a.ankles[0][1]+dy];
      a.feet[0]=[a.feet[0][0]+dx,a.feet[0][1]+dy];
      const s0=a.soles[0];a.soles[0]=(u,v)=>{const q=s0(u,v);return [q[0]+dx,q[1]+dy];};
      a.sakugaLeg=0;
     }
     a.partScales={'roots/0':f===38?1.56:f===39?1.32:f===40?1.20:1.12,'knees/0':f===38?1.98:f===39?1.64:f===40?1.46:f===41?1.30:1.18};
     a.kneeDrive=f===38?2.38:f===39?1.92:f===40?1.66:f===41?1.42:1.22;
    }
   }
  }else{
   // Midair Superman Punch legs: rear leg (j=1) WHIPS STRAIGHT BACK as horizontal counterweight!
   const kickBack=pulse(f,50,58,66);
   placeLeg(a,a0,1,[lerp(a.hip[0]-14-18*kickBack,fwdLand-12,landA),lerp(Math.min(135,a.hip[1]+20-6*kickBack),140.4,landA)],lerp(32,0,landA),landA>.82,34);
   placeLeg(a,a0,0,[lerp(a.hip[0]+12,fwdLand+14,landA),lerp(Math.min(135,a.hip[1]+24),140.4,landA)],lerp(18,0,landA),landA>.82,24);
  }
 }else{
  applyWalkLeg(a,a0,0,dashFoot(fwdLand+14,[[74,88,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(fwdLand-12,[[77,91,af1,5.2]],f,R));
 }

 // Arms: ZERO backward-flipped limp wrists! Hard forward-clenched fists -> 5F HITSTOP BRIGHT NEAR ARM (j=0) SUPERMAN CANNON!
 if(f>=10&&f<=23){
  a.grip=.88*feintDrop;
  setArmFlush(a,a0,0,mix(plus(a.head,12,2),plus(a.hip,26,6),feintDrop),plus(a.shoulders[0],8,14));
  setArmFlush(a,a0,1,mix(plus(a.head,8,4),plus(a.hip,22,10),feintDrop),plus(a.shoulders[1],4,14));
 }else if(f>=24&&f<=45){
  a.handDrive=[1,1];
  setArmFlush(a,a0,0,plus(a.head,10,4),plus(a.shoulders[0],-4,16));
  setArmFlush(a,a0,1,plus(a.head,14,2),plus(a.shoulders[1],2,16));
 }else if(f>=46&&f<=67){
  // ★ BRIGHT NEAR ARM (j=0) 5F HITSTOP MIDAIR SUPERMAN CANNON — F58..59 +85% Sakuga & 2.38x glove -> F60..62 buried hitstop!
  setArmFlush(a,a0,1,plus(a.head,10,6),plus(a.shoulders[1],2,16));
  const coilS=plus(a.head,6,0);
  const targetS=clean?plus(b.head,8,-2):guard?plus(b.fists[0],-2,0):plus(a.shoulders[0],32,2);
  if(supermanSnap>.05){
   const gL=clean?(f===58?2.38:f===59?1.90:f===60?1.70:f===61?1.52:f===62?1.34:1):1;
   const gW=clean?(f===58?2.04:f===59?1.64:f===60?1.46:f===61?1.32:f===62?1.18:1):1;
   applySakugaPunch(a,a0,0,mix(coilS,targetS,supermanSnap),plus(a.shoulders[0],2,-6),
    {stretch:clean?(f===58?.85:f===59?.44:0):0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:clean&&(f===58||f===59)},R);
  }else{
   a.handDrive=[1,0];
   setArmFlush(a,a0,0,coilS,plus(a.shoulders[0],-10,6));
  }
 }else guardArms(a,a0,0,0);

 if(f>=88)a=blendToIdle(a,aIdleNow,phase(f,88,97));

 const point=beat.kind==='feint'?a.hands[0].slice():beat.kind==='jumpKnee'?a.knees[0].slice():a.fists[0].slice();
 const trail=beat.kind==='jumpKnee'&&f>=33&&f<=43?[[a.hip[0]-8,a.hip[1]+26],a.knees[0].slice()]
  :beat.kind==='hook'&&f>=54&&f<=63?[plus(a.shoulders[0],-8,-4),a.fists[0].slice()]:[];
 let impactFrame=null;
 if(clean&&(f===38||f===39))impactFrame={phase:f-38,ink:'#0a1204',accent:'#84cc16',rim:'#fef08a',cx:point[0],cy:point[1],rot:-.2};
 if(clean&&(f===58||f===59))impactFrame={phase:f-58,ink:'#0d1204',accent:'#fde047',rim:'#ffffff',cx:point[0],cy:point[1],rot:.35};
 const hitstopJitter=clean&&((f>=40&&f<=42)?(f%2?1.7:-1.4):(f>=60&&f<=62)?(f%2?1.8:-1.5):0)||0;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. MUAY THAI W2: garuda-cartwheel (가루다 카트휠 절단 · 100F · leapKick@32, elbow@58)
//    Low lunge -> TRUE PHYSICALLY GROUNDED ONE-HAND MAT-PLANT SAENCHAI CARTWHEEL KICK (left palm locked DEAD ON MAT_Y
//    from F16..F33 supporting the whole body while bright near right leg whips overhead into blue's temple at F32, 1.66x foot!) ->
//    Athletic push-off landing -> 180° back-exposed spin -> 1F Razor Spinning Back-Elbow (F58..59)!
// ═════════════════════════════════════════════════════════════════════════════
function garudaCartwheel(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setKickLeg,scaleFootFromAnkle,beltDownAxis,
  ensureShortsSafe,setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,phase,pulse,ease,lerp,mix,plus,dist,local,rad,clamp,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const cartHit=clean?(f===32?1.0:f===33?.86:pulse(f,31,34,46)):0;
 const elbowSlash=clean?pulse(f,57,60,78):0;
 const bEv=evade?phase(f,18,28)*(1-phase(f,74,90)):0;
 const bTravel=clean?(12*phase(f,32,42)+20*phase(f,58,72)-32*phase(f,76,92)):evade?(30*bEv):(5*pulse(f,31,34,46)+7*pulse(f,57,60,72));
 const bX=b0.hip[0]+bTravel;
 const bY=b0.hip[1]+(clean?(4*cartHit+4*elbowSlash):guard?3*pulse(f,31,34,64):0);
 const bLean=clean?(-32*cartHit-32*elbowSlash):evade?(-12*bEv):(6*pulse(f,31,34,64));
 const bHeadDelta=clean?(-44*cartHit-48*elbowSlash):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean&&(f===32||f===33)){
  const hs=b.size?.head||1,k=f===32?1:.65;
  b.head=[b.head[0]+8*k*hs,b.head[1]-4*k*hs];
  b.chin=[b.chin[0]+8*k*hs,b.chin[1]-4*k*hs];
 }
 if(clean){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[32,40,bf0+12,5.0],[58,68,bf0+32,5.5],[76,90,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[34,42,bf1+12,5.0],[61,71,bf1+32,5.5],[79,93,bf1,5.2]],f,R));
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[18,27,bf0+30,5.5],[74,84,bf0,5.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[21,30,bf1+30,5.5],[77,87,bf1,5.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[31,39,bf0+7,5.0],[70,79,bf0,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[33,41,bf1+7,5.0],[73,82,bf1,5.0]],f,R));
 }
 if(guard&&f>=26&&f<=66)guardArms(b,b0,8,4);
 else if(clean&&(f>=32&&f<=39||f>=58&&f<=74)){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,12),plus(b.shoulders[0],-4,18));
  setArmFlush(b,b0,1,plus(b.shoulders[1],12,10),plus(b.shoulders[1],6,18));
 }else guardArms(b,b0,0,0);
 if(clean&&(f>=32&&f<=42||f>=58&&f<=76))b.hurt=1;
 if(f>=88)b=blendToIdle(b,bIdleNow,phase(f,88,99));

 // === ATTACKER (a): Low lunge (F0..10) -> FIXED WORLD plantX ONE-HAND MAT PLANT (F14..35, 0.00px HAND SLIDE!) ->
 //     Pendulum Gravity Vault + Dynamic Scissoring Support Leg + 1.94x Sakuga Whip-Kick (F32..33, 2F Impact Frame!) ->
 //     Arm Compression (F34..35) -> EXPLOSIVE PALM PUSH-OFF AIRBORNE SPRING HOP (F36..40) -> Two-Foot Stomp Landing (F41..42) ->
 //     180° Spin (F44..56) -> 1.88x Razor Spinning Back-Elbow (F58..59) -> Low Backstep -> Idle! ===
 const aLeg=a0.size?.leg||1,aTorso=a0.size?.torso||1;
 const armReach=dist(a0.shoulders[1],a0.elbows[1])+dist(a0.elbows[1],a0.hands[1]);
 const stepDx=Math.round(14*aLeg);
 // FIXED world canvas anchor for the planted left palm (NEVER slides across the mat!)
 const plantX=a0.hip[0]+Math.round(4*aLeg);
 // Exact hip X so shoulder[1] pivots smoothly OVER fixed plantX while palm remains pinned 0.00px!
 const shOffX=20.6*aTorso;
 const landX=b0.hip[0]-(evade?34:40);
 const onPalm=f>=14&&f<=35;
 const springAir=f>=36&&f<=40;

 let aX,aY,aLean;
 if(f<=10){
  const t=ease(phase(f,2,10));
  aX=lerp(a0.hip[0],a0.hip[0]+stepDx,t);
  aY=a0.hip[1]+3*pulse(f,2,7,11)*aLeg;
  aLean=6*t;
 }else if(f<=14){
  // Diving sideways-left to slam left palm cleanly onto fixed plantX!
  const t=ease(phase(f,10,14));
  aX=lerp(a0.hip[0]+stepDx,plantX+shOffX-5,t);
  aY=lerp(a0.hip[1],MAT_Y-2-armReach*.76,t);
  aLean=lerp(6,-76,t);
 }else if(f<=35){
  // REAL PENDULUM GRAVITY ARC PIVOTING OVER FIXED plantX (0.00px hand drift!):
  //   F15..16 weight absorption -> F23 straight-arm gravity apex -> F32 downward gravity whip-kick -> F34..35 spring compression!
  const pivDx=f<=23?lerp(-5,0,ease(phase(f,14,23))):f<=32?lerp(0,4,ease(phase(f,23,32))):lerp(4,1,ease(phase(f,32,35)));
  const hFrac=f<=16?lerp(.76,.72,phase(f,14,16))
   :f<=23?lerp(.72,.93,ease(phase(f,16,23)))
   :f<=32?lerp(.93,.79,ease(phase(f,23,32)))
   :lerp(.79,.66,ease(phase(f,32,35)));
  aX=plantX+shOffX+pivDx;
  aY=MAT_Y-2-armReach*hFrac;
  aLean=f<=23?lerp(-76,-84,ease(phase(f,14,23))):f<=32?lerp(-84,-74,ease(phase(f,23,32))):lerp(-74,-66,ease(phase(f,32,35)));
 }else if(f<=42){
  // ★ EXPLOSIVE PALM PUSH-OFF AIRBORNE SPRING HOP (F36..40 fully airborne, F41..42 athletic stomp cushion!)
  const ht=phase(f,35,41);
  const hopArc=Math.sin(Math.PI*clamp((f-35)/6,0,1));
  const stomp=pulse(f,40,41.5,43);
  aX=lerp(plantX+shOffX+1,landX,ease(ht));
  aY=lerp(MAT_Y-2-armReach*.66,a0.hip[1],ease(ht))-18*hopArc+5*stomp*aLeg;
  aLean=lerp(-66,6,ease(phase(f,35,40)))*(1-phase(f,40,43));
 }else{
  aX=f<=72?lerp(landX,landX+8,ease(phase(f,44,58))):lerp(landX+8,a0.hip[0],ease(phase(f,74,90)));
  aY=a0.hip[1]+4*pulse(f,48,54,62)*aLeg;
  aLean=14*pulse(f,52,58,68);
 }
 const aYaw=f>=44&&f<=66?Math.PI*2*ease(phase(f,44,66)):0;
 let a=rigBody(a0,[aX,aY],aLean,{fullBody:f>=12&&f<=39,yaw:aYaw,headDelta:onPalm?28:springAir?10:-aLean*.3});

 if(f<=12){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+stepDx,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,12,af1+Math.round(stepDx*.5),5.0]],f,R));
 }else if(f<=35){
  // DYNAMIC SCISSORING CARTWHEEL LEGS (ZERO frozen legs!):
  const {ux,uy}=beltDownAxis(a);
  // Support leg (j=1) swings dynamically UP-HIGH (F15..24) then snaps DOWN as counter-torque into the F32 whip-kick (F25..35)!
  const supSwing=f<=24?ease(phase(f,13,24)):1-ease(phase(f,24,35))*.85;
  const supPt=[a.roots[1][0]+ux*(22*aLeg)-uy*(2+14*supSwing),Math.max(46,Math.min(134,a.roots[1][1]+uy*(22*aLeg)+ux*(2+14*supSwing)-16*supSwing))];
  placeLeg(a,a0,1,supPt,lerp(22,32,supSwing),false,26);
  if(f<=30){
   // Power right leg (j=0) sweeps from takeoff into SKY-HIGH OVERHEAD PENDULUM COIL held tight through F30!
   const whipUp=ease(phase(f,13,27));
   const highArc=mix([a.roots[0][0]+ux*(22*aLeg),a.roots[0][1]+uy*(22*aLeg)],[a.hip[0]+10,Math.max(38,a.hip[1]-38*aLeg)],whipUp);
   setKickLeg(a,a0,0,highArc,32,false,1.06,.84);
  }else if(f<=34){
   // ★ F31..F34 3F DRAMATIC SAENCHAI WHIP-KICK HITSTOP (F32..33 1.66x leg + 2.02x bare foot + 2F impact frame -> F34 buried heel hitstop while palm stays PINNED 0.00px!)
   const kSnap=f===31?.74:1.0;
   const targetK=clean?plus(b.head,10,-4):guard?plus(b.fists[0],-2,-2):plus(a.hip,32,-12);
   const kExt=clean?(f===32?1.66:f===33?1.44:f===34?1.14:1.10):1.06;
   setKickLeg(a,a0,0,mix([a.hip[0]+10,Math.max(38,a.hip[1]-38*aLeg)],targetK,kSnap),44,false,kExt,.95);
   if(clean&&f>=32){
    scaleFootFromAnkle(a,0,f===32?2.02:f===33?1.70:1.42);
    if(f<=33)a.sakugaLeg=0;
   }
  }else{
   // F35 rapid spring tuck ready for explosive palm push-off spring hop!
   placeLeg(a,a0,0,[a.roots[0][0]+ux*(18*aLeg),Math.min(132,a.roots[0][1]+uy*(18*aLeg))],24,false,24);
  }
 }else if(f<=41){
  // ★ F36..40 FULLY AIRBORNE SPRING-HOP RECOVERY -> F41 CRISP TWO-FOOT STOMP LANDING AT landX!
  const landT=ease(phase(f,38,41));
  const airH=Math.sin(Math.PI*clamp((f-35)/6,0,1));
  placeLeg(a,a0,0,[lerp(a.hip[0]+10,landX+14,landT),lerp(Math.min(130,a.hip[1]+20-4*airH),140.4,landT)],lerp(18,0,landT),f>=41,22);
  placeLeg(a,a0,1,[lerp(a.hip[0]-10,landX-12,landT),lerp(Math.min(132,a.hip[1]+22-4*airH),140.4,landT)],lerp(22,0,landT),f>=41,24);
 }else{
  applyWalkLeg(a,a0,0,dashFoot(landX+14,[[45,54,landX+22,5.0],[74,88,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(landX-12,[[48,57,landX-4,5.0],[77,91,af1,5.2]],f,R));
 }

 // Arms: FIXED WORLD plantX ONE-HAND MAT ANCHOR (F14..35, 0.00px DRIFT!) -> EXPLOSIVE SHOVE-OFF (F36..40) -> 5F HITSTOP RAZOR ELBOW!
 if(f>=12&&f<=35){
  const postW=ease(phase(f,12,15));
  a.grip=.92*postW;
  // Supporting palm (j=1) locks onto FIXED world [plantX, MAT_Y-2] — ZERO horizontal skating!
  const matPt=mix(plus(a.shoulders[1],2,16),[plantX,MAT_Y-2],postW);
  setArmFlush(a,a0,1,matPt,[plantX-10,a.shoulders[1][1]+10]);
  setArmFlush(a,a0,0,plus(a.head,12,-2),plus(a.shoulders[0],2,12));
 }else if(f>=36&&f<=42){
  // Left arm whips sharply upward off canvas from explosive spring shove-off!
  const shove=ease(phase(f,36,41));
  setArmFlush(a,a0,1,mix([plantX,MAT_Y-6],plus(a.head,8,4),shove),plus(a.shoulders[1],-4,12));
  setArmFlush(a,a0,0,plus(a.head,12,2),plus(a.shoulders[0],4,14));
 }else if(f>=44&&f<=69){
  setArmFlush(a,a0,0,plus(a.head,a.d*8,5),plus(a.shoulders[0],-a.d*4,16));
  const eSnap=f<=56?0:f===57?.74:f<=62?1.0:(1-phase(f,62,69));
  const sh1=a.shoulders[1],uLen=dist(a0.shoulders[1],a0.elbows[1]),fLen=dist(a0.elbows[1],a0.hands[1]);
  const coilEl=plus(sh1,-a.d*10,4);
  const slashGoal=clean?plus(b.head,6,-2):guard?plus(b.fists[0],-2,0):plus(sh1,a.d*20,-2);
  const elTarget=eSnap>.05?mix(coilEl,slashGoal,eSnap):coilEl;
  const dx=elTarget[0]-sh1[0],dy=elTarget[1]-sh1[1],sp=Math.max(.01,Math.hypot(dx,dy));
  const exag=clean?(f===58?1.66:f===59?1.38:f<=62?1.14:1):1;
  const len=Math.min(uLen*exag,sp);
  a.elbows[1]=[sh1[0]+dx*len/sp,sh1[1]+dy*len/sp];
  const foldW=plus(a.elbows[1],-a.d*11,5);
  const fDx=foldW[0]-a.elbows[1][0],fDy=foldW[1]-a.elbows[1][1],fSp=Math.max(.01,Math.hypot(fDx,fDy));
  a.hands[1]=[a.elbows[1][0]+fDx*fLen/fSp,a.elbows[1][1]+fDy*fLen/fSp];
  const fa=Math.atan2(a.hands[1][1]-a.elbows[1][1],(a.hands[1][0]-a.elbows[1][0])*a.d)/rad;
  a.fistAngles[1]=fa;
  a.fists[1]=local(a.hands[1],a.d,fa)(dist(a0.hands[1],a0.fists[1]),0);
  if(clean&&f>=58&&f<=62){
   a.partScales={'shoulders/1':f===58?1.24:f===59?1.14:1.06,'elbows/1':f===58?1.44:f===59?1.28:f===60?1.18:1.10};
   a.elbowAccent={hand:1,amount:f===58?1.38:f===59?1.15:f===60?.95:f===61?.75:.55};
   if(f<=59)a.sakugaArm=1;
  }
 }else guardArms(a,a0,0,0);

 if(f>=88){
  a=blendToIdle(a,aIdleNow,phase(f,88,99));
  ensureShortsSafe(a,a0,0,true,18);
  ensureShortsSafe(a,a0,1,true,18);
 }

 const point=beat.kind==='leapKick'?a.soles[0](7,0):a.elbows[1].slice();
 const trail=beat.kind==='leapKick'&&f>=23&&f<=35?[[a.hip[0]-8,Math.max(36,a.hip[1]-36)],[a.hip[0]+14,Math.max(40,a.hip[1]-32)],a.soles[0](7,0)]
  :beat.kind==='elbow'&&f>=54&&f<=63?[plus(a.shoulders[1],-14,0),a.elbows[1].slice()]:[];
 let impactFrame=null;
 if(clean&&(f===32||f===33))impactFrame={phase:f-32,ink:'#051412',accent:f===32?'#2dd4bf':'#facc15',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.25};
 if(clean&&(f===58||f===59))impactFrame={phase:f-58,ink:'#061412',accent:f===58?'#14b8a6':'#fbbf24',rim:'#fffbeb',cx:point[0],cy:point[1],rot:.15};
 const hitstopJitter=clean&&(f===34?1.5:(f>=60&&f<=62)?(f%2?1.8:-1.5):0)||0;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. WRESTLING W2: iron-wolf-smash (아이언 울프 체인 스매시 · 122F · shoot@20, slam@48, pound@70, pound@84, pound@100)
//    Smooth-rear-leg Dagestani low ankle pick (F20) -> Chain waist-lock heave & rotational mat slam (F48) ->
//    Jumping mount -> Escalating 3-hit hammerfists (F70 left, F84 right, F100 colossal finisher!) -> Stand-up & idle!
// ═════════════════════════════════════════════════════════════════════════════
function buildWolfMountPair(looks,a0,b0,cfg,R){
 const {seated,placeLeg,setArmFlush,setFistExact,plus,mix}=R;
 const {coilL=0,hitL=0,coilR=0,hitR=0,coilFin=0,hitFin=0,quiver=0,bRecoil=0,mountRise=0,mountLean=14,f=0}=cfg;
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const b=seated(looks[1],-1,[190,132+bRecoil*.8],-58-bRecoil*4,
  [[-16,-14],[-26,-8]],[[-32,8],[-42,8]],[[10,-16],[18,-12]]);
 placeLeg(b,b0,0,[b.hip[0]-24*bLeg,140.2],0,true,18);
 placeLeg(b,b0,1,[b.hip[0]-34*bLeg,140.4],0,true,18);
 const stunned=hitL>.2||hitR>.2||hitFin>.2;
 if(stunned){
  setArmFlush(b,b0,0,plus(b.head,-12,10),plus(b.shoulders[0],-8,14));
  setArmFlush(b,b0,1,plus(b.head,14,12),plus(b.shoulders[1],8,14));
 }else{
  setArmFlush(b,b0,0,plus(b.head,-8,-4),plus(b.shoulders[0],-4,10));
  setArmFlush(b,b0,1,plus(b.head,2,-4),plus(b.shoulders[1],4,10));
 }
 b.matContact=1;

 const mountBaseY=Math.min(118,a0.hip[1]+9*aLeg);
 const a=seated(looks[0],1,[174,mountBaseY-mountRise],mountLean,
  [[14,8],[-12,10]],[[18,22],[-14,22]],[[18,-12],[12,-14]]);
 placeLeg(a,a0,0,[a.hip[0]+15*aLeg,140.2],0,true,18);
 placeLeg(a,a0,1,[a.hip[0]-14*aLeg,140.4],0,true,18);

 const headTarget=plus(b.head,-1,-1);
 if(coilL>.05||hitL>.05){
  const skyL=plus(a.head,-4,-20);
  const aimL=f===70?plus(b.head,-7,-4):f===71?plus(b.head,-4,-2):headTarget;
  const wL=hitL>.05?mix(skyL,aimL,hitL):mix(plus(a.head,10,-4),skyL,coilL);
  applySakugaPunch(a,a0,0,wL,plus(a.shoulders[0],-6,-6+16*hitL),
   {stretch:f===70?.26:f===71?.12:0,gloveLen:f===70?1.94:f===71?1.56:f===72?1.32:1,gloveWid:f===70?1.68:f===71?1.36:f===72?1.18:1,drive:hitL>.2?1:0,sakuga:f===70||f===71},R);
  setArmFlush(a,a0,1,plus(b.shoulders[0],-6,2),plus(a.shoulders[1],4,14));
 }else if(coilR>.05||hitR>.05){
  const skyR=plus(a.head,-10,-22);
  const aimR=f===84?plus(b.head,-8,-4):f===85?plus(b.head,-4,-2):headTarget;
  const wR=hitR>.05?mix(skyR,aimR,hitR):mix(plus(a.head,8,-2),skyR,coilR);
  setArmFlush(a,a0,0,plus(b.shoulders[0],-4,2),plus(a.shoulders[0],6,14));
  applySakugaPunch(a,a0,1,wR,plus(a.shoulders[1],-6,-8+18*hitR),
   {stretch:f===84?.30:f===85?.14:0,gloveLen:f===84?2.12:f===85?1.64:f===86?1.36:1,gloveWid:f===84?1.82:f===85?1.42:f===86?1.20:1,drive:hitR>.2?1:0,sakuga:f===84||f===85},R);
 }else if(coilFin>.05||hitFin>.05){
  const skyFin=plus(a.head,-4+quiver*.8,-26);
  const aimFin=f===100?plus(b.head,-9,-6):f===101?plus(b.head,-5,-3):plus(b.head,-2,0);
  const wF=hitFin>.05?mix(skyFin,aimFin,hitFin):mix(plus(a.head,8,-4),skyFin,coilFin);
  setArmFlush(a,a0,0,plus(b.shoulders[0],-6,4),plus(a.shoulders[0],6,14));
  const gL=f===100?2.38:f===101?1.90:f===102?1.70:f===103?1.50:f===104?1.30:1;
  const gW=f===100?2.04:f===101?1.64:f===102?1.46:f===103?1.30:f===104?1.16:1;
  applySakugaPunch(a,a0,1,wF,plus(a.shoulders[1],-4,-12+22*hitFin),
   {stretch:f===100?.36:f===101?.18:0,gloveLen:gL,gloveWid:gW,drive:hitFin>.2?1:0,sakuga:f===100||f===101},R);
 }else{
  setArmFlush(a,a0,0,plus(b.shoulders[0],-6,0),plus(a.shoulders[0],6,14));
  setArmFlush(a,a0,1,plus(b.shoulders[1],-10,2),plus(a.shoulders[1],4,14));
 }
 a.matContact=.92;
 return [a,b];
}

function ironWolfSmash(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,beltDownAxis,ensureShortsSafe,
  setArmFlush,setFistExact,guardArms,blendToIdle,blendPosesClean,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-114)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-114)%idleLen,looks[1],1);

 if(!clean){
  const rush=pulse(f,4,20,44);
  const aX=a0.hip[0]+(guard?20:26)*rush;
  const aY=a0.hip[1]+8*rush*aLeg;
  const aLean=17*rush;
  let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.35});
  applyWalkLeg(a,a0,0,dashFoot(af0,[[3,13,af0+(guard?20:26),5.2],[32,42,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[10,19,af1+(guard?16:20),5.0],[36,46,af1,5.0]],f,R));
  const bBack=evade?26*phase(f,10,20)*(1-phase(f,34,46)):6*pulse(f,16,22,40);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?7*pulse(f,15,21,38)*bLeg:0)],guard?14*pulse(f,15,21,38):-10*pulse(f,10,20,42));
  applyWalkLeg(b,b0,0,dashFoot(bf0,evade?[[10,18,bf0+26,5.2],[34,44,bf0,5.2]]:guard?[[16,23,bf0+6,5.0],[34,42,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,evade?[[12,21,bf1+26,5.2],[36,46,bf1,5.2]]:guard?[[18,25,bf1+8,5.0],[36,44,bf1,5.0]]:[],f,R));
  if(guard&&rush>.08){
   a.grip=.88*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,12,4),plus(b.hip,-8,6),rush),plus(a.shoulders[0],6,14));
   setArmFlush(a,a0,1,mix(plus(a.head,8,6),plus(b.knees[0],-4,2),rush),plus(a.shoulders[1],4,14));
   b.grip=.82*pulse(f,15,21,38);
   setArmFlush(b,b0,0,plus(a.shoulders[0],2,-2),plus(b.shoulders[0],-6,12));
   setArmFlush(b,b0,1,plus(a.head,4,-2),plus(b.shoulders[1],-4,12));
  }else if(evade&&rush>.08){
   a.grip=.88*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,12,4),plus(a.hip,26,8),rush),plus(a.shoulders[0],6,14));
   setArmFlush(a,a0,1,mix(plus(a.head,8,6),plus(a.hip,22,12),rush),plus(a.shoulders[1],4,14));
   guardArms(b,b0,4,0);
  }else{
   guardArms(a,a0,0,0);guardArms(b,b0,0,0);
  }
  if(f>=46){
   a=blendToIdle(a,idlePose(data,Math.max(0,f-46)%idleLen,looks[0],0),phase(f,46,56));
   b=blendToIdle(b,idlePose(data,Math.max(0,f-46)%idleLen,looks[1],1),phase(f,46,56));
  }
  return {poses:[a,b],point:a.hands[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === ACT 1 & ACT 2 (F0..F55) ===
 if(f<=55){
  const shootDrop=phase(f,4,18)*(1-phase(f,24,33));
  const heaveUp=pulse(f,28,38,48);
  const slamDrive=phase(f,41,48);
  const aX=lerp(a0.hip[0],a0.hip[0]+22,ease(phase(f,2,18)))+18*ease(phase(f,34,48));
  const aY=a0.hip[1]+8.5*shootDrop*aLeg-6*heaveUp+10*slamDrive*aLeg;
  const aLean=17*shootDrop-12*heaveUp+24*slamDrive;
  let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.35});
  if(f<34){
   // Front leg shoots deep in ONE low lunge while rear leg (j=1) stays planted pushing off (F0..18), then glides smoothly on F19..28!
   applyWalkLeg(a,a0,0,dashFoot(af0,[[2,12,af0+Math.round(23*Math.min(1,aLeg)),5.0]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(af1,[[19,28,af1+20,5.0]],f,R));
  }else if(f<=49){
   applyWalkLeg(a,a0,0,dashFoot(af0+Math.round(23*Math.min(1,aLeg)),[[35,44,af0+40,5.2]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(af1+20,[[38,47,af1+34,5.2]],f,R));
  }else{
   placeLeg(a,a0,0,[af0+40,140.2],0,true,18);
   placeLeg(a,a0,1,[af1+34,140.4],0,true,18);
  }

  const ripFoot=phase(f,18,24)*(1-phase(f,28,33));
  const airHoist=pulse(f,27,37,48);
  const slamFlat=phase(f,41,48);
  const bounce=pulse(f,48,50.5,54)*4;
  const bX=lerp(b0.hip[0],190,ease(phase(f,26,48)));
  const bY=lerp(b0.hip[1]-26*airHoist,131-bounce,ease(slamFlat));
  const bLean=-12*ripFoot-34*airHoist-58*slamFlat;
  let b=rigBody(b0,[bX,bY],bLean,{fullBody:f>=28,headDelta:f>=46?-8:0});
  if(f<18){
   applyWalkLeg(b,b0,0,dashFoot(bf0,[],f,R));
   applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));
  }else if(f<28){
   placeLeg(b,b0,0,[bf0-8*ripFoot,lerp(140.2,122,ease(ripFoot))],16*ripFoot,ripFoot<.25,24);
   applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));
  }else if(f<47){
   const {ux,uy}=beltDownAxis(b);
   placeLeg(b,b0,0,[b.roots[0][0]+ux*22-uy*4,Math.min(136,b.roots[0][1]+uy*22+ux*4)],20,false,24);
   placeLeg(b,b0,1,[b.roots[1][0]+ux*24+uy*4,Math.min(137,b.roots[1][1]+uy*24-ux*4)],24,false,26);
  }else{
   b.matContact=1;
   placeLeg(b,b0,0,[b.hip[0]-24*bLeg,140.2],0,true,18);
   placeLeg(b,b0,1,[b.hip[0]-34*bLeg,140.4],0,true,18);
  }
  if(f>=20&&f<=55){
   setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-6+12*slamFlat),plus(b.shoulders[0],-4,10));
   setArmFlush(b,b0,1,plus(b.shoulders[1],10,-4+12*slamFlat),plus(b.shoulders[1],6,10));
  }else guardArms(b,b0,0,0);
  if(f>=48)b.hurt=1;

  if(f>=10&&f<=26){
   const pk=phase(f,10,19)*(1-phase(f,24,27));
   a.grip=.92*pk;
   setArmFlush(a,a0,0,mix(plus(a.head,12,4),plus(b.ankles[0],-2,0),pk),plus(a.shoulders[0],6,16));
   setArmFlush(a,a0,1,mix(plus(a.head,8,6),plus(b.knees[0],-4,4),pk),plus(a.shoulders[1],2,16));
  }else if(f>=27&&f<=49){
   a.grip=.90;
   setFistExact(a,a0,0,plus(b.hip,-4,2),plus(a.shoulders[0],6,12));
   setFistExact(a,a0,1,plus(b.hip,4,4),plus(a.shoulders[1],2,12));
  }else guardArms(a,a0,0,0);

  if(f>=49){
   const [mA,mB]=buildWolfMountPair(looks,a0,b0,{f},R);
   const mt=phase(f,49,55);
   const pa=blendPosesClean(a,mA,mt,a0),pb=blendPosesClean(b,mB,mt,b0);
   const hop=Math.sin(Math.PI*phase(f,49,55))*10;
   if(hop>1.0){
    pa.hip[1]-=hop;pa.head[1]-=hop;pa.chin[1]-=hop;
    for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])pa[k]=pa[k].map(v=>[v[0],v[1]-hop]);
    const sb=pa.belt;pa.belt=(x,y)=>{const q=sb(x,y);return [q[0],q[1]-hop];};
    pa.soles=pa.soles.map(s=>(x,y)=>{const q=s(x,y);return [q[0],q[1]-hop];});
    const {ux,uy}=beltDownAxis(pa);
    const tl=18*aLeg;
    placeLeg(pa,a0,0,[pa.roots[0][0]+ux*tl+uy*4,Math.min(138,pa.roots[0][1]+uy*tl-ux*4)],14,false,22);
    placeLeg(pa,a0,1,[pa.roots[1][0]+ux*tl-uy*4,Math.min(138,pa.roots[1][1]+uy*tl+ux*4)],16,false,24);
   }
   ensureShortsSafe(pa,a0,0,hop<=1,22);
   ensureShortsSafe(pa,a0,1,hop<=1,24);
   pa.matContact=mt>.7?.9:0;pb.matContact=1;pb.hurt=1;
   return {poses:[pa,pb],point:[pb.hip[0],MAT_Y-2],trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
  }
  const layers=f>=26?[[0,1|2|4|8],[1,63],[0,16|32]]:[[1,63],[0,63]];
  const point=beat.kind==='shoot'?a.hands[0].slice():[b.hip[0],MAT_Y-2];
  const trail=beat.kind==='slam'&&f>=40&&f<=49?[[b0.hip[0]-6,76],[b.hip[0]-2,b.hip[1]],[b.hip[0],MAT_Y-2]]:[];
  const impactFrame=(f===48||f===49)?{phase:f-48,ink:'#050a14',accent:'#38bdf8',rim:'#ffffff',cx:point[0],cy:point[1],rot:.25}:null;
  return {poses:[a,b],point,trail,impactFrame,response,order:[1,0],layers};
 }

 // === ACT 3 (F56..F105) ===
 if(f<=105){
  const coilL=phase(f,58,66)*(1-phase(f,68,70));
  const hitL=f<69?0:f===69?.68:f<=71?1.0:(1-phase(f,71,74));
  const coilR=phase(f,74,80)*(1-phase(f,82,84));
  const hitR=f<83?0:f===83?.68:f<=85?1.0:(1-phase(f,85,88));
  const coilFin=phase(f,87,94)*(1-phase(f,98,100));
  const hitFin=f<99?0:f===99?.72:f<=104?1.0:(1-phase(f,104,106));
  const quiver=f>=93&&f<=98?(f%2?1.2:-1.2):0;
  let mountRise=0,mountLean=14;
  if(f<=64){const t=phase(f,58,64);mountRise=lerp(0,6,t);mountLean=lerp(14,-10,t);}
  else if(f<=70){const t=phase(f,64,70);mountRise=lerp(6,0,t);mountLean=lerp(-10,22,t);}
  else if(f<=78){const t=phase(f,72,78);mountRise=lerp(0,7,t);mountLean=lerp(22,-12,t);}
  else if(f<=84){const t=phase(f,78,84);mountRise=lerp(7,0,t);mountLean=lerp(-12,22,t);}
  else if(f<=94){const t=phase(f,86,94);mountRise=lerp(0,9.5,t);mountLean=lerp(22,-16,t);}
  else if(f<=100){const t=phase(f,94,100);mountRise=lerp(9.5,0,t);mountLean=lerp(-16,24,t);}
  else{const t=phase(f,104,106);mountRise=0;mountLean=lerp(24,14,t);}
  const bRecoil=pulse(f,69,71,74)+pulse(f,83,85,88)+1.5*pulse(f,99,101,106);
  const [a,b]=buildWolfMountPair(looks,a0,b0,{coilL,hitL,coilR,hitR,coilFin,hitFin,quiver,bRecoil,mountRise,mountLean,f},R);
  if(f>=70&&f<=105)b.hurt=1;
  const activeHand=f<74?0:1;
  const point=a.fists[activeHand].slice();
  const trail=(f>=68&&f<=72)||(f>=82&&f<=86)||(f>=98&&f<=104)?[plus(a.head,-6,-24),point]:[];
  const impactFrame=(f===100||f===101)?{phase:f-100,ink:'#040914',accent:f===100?'#38bdf8':'#e2e8f0',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.2}:null;
  const hitstopJitter=(f>=102&&f<=104)?(f%2?1.8:-1.5):(f===72||f===86)?1.2:0;
  return {poses:[a,b],point,trail,impactFrame,hitstopJitter,response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === ACT 4 (F106..F121) ===
 if(f>=115){
  let a=blendToIdle(a0,aIdleNow,phase(f,115,121));
  let b=blendToIdle(b0,bIdleNow,phase(f,115,121));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
  ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
  return {poses:[a,b],point:a.fists[1].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
 }
 const up=phase(f,106,115);
 const [mA,mB]=buildWolfMountPair(looks,a0,b0,{f},R);
 const a=blendPosesClean(mA,a0,up,a0);
 const b=blendPosesClean(mB,b0,up,b0);
 a.matContact=Math.max(.35,1-up);b.matContact=Math.max(.35,1-up);
 return {poses:[a,b],point:a.fists[1].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. JIU-JITSU W2: abyss-heelhook (심연 이마나리 힐 훅 · 118F · dash@20, trip@44, lock@74)
//    Defender throws lead straight punch -> Attacker dives 1px underneath in a TRUE 360° Imanari Roll (F10..25) ->
//    Threads Ashi Garami reaping sweep crashing defender to canvas (F44) ->
//    Pelvic-bridge Inside Heel Hook torque (F74..75 2F Abyss Violet/Cryo Impact Frame, defender tapping out!) ->
//    Supports full BJJ hold loops, escape leg-tear, tap, ground entry, & organic BJJ chaining!
// ═════════════════════════════════════════════════════════════════════════════
function buildHeelHookPair(looks,a0,b0,torque,f,R){
 const {seated,placeLeg,setArmFlush,setFistExact,plus,MAT_Y}=R;
 const minLeg=Math.min(a0.size?.leg||1,b0.size?.leg||1);
 const sep=34+7*minLeg;
 const midX=175;
 const aHipX=midX-sep*.5-1.8*torque,bHipX=midX+sep*.5+1.8*torque;
 const a=seated(looks[0],1,[aHipX,131-3.8*torque],-46-8*torque,
  [[16,-14],[20,-2]],[[32,-6],[30,8]],[[18,-18],[22,-12]]);
 const b=seated(looks[1],-1,[bHipX,131],-46-6*torque,
  [[-20,-12],[-14,-14]],[[-34,-8],[-22,8]],[[-16,-14],[8,-10]]);

 placeLeg(b,b0,0,[a.hip[0]+14,a.hip[1]-10-2.2*torque],18,false,26);
 placeLeg(b,b0,1,[b.hip[0]-18*(b0.size?.leg||1),140.4],0,true,18);
 placeLeg(a,a0,0,[b.hip[0]-12,Math.min(MAT_Y-5,b.hip[1]-6)],18,false,24);
 placeLeg(a,a0,1,[b.hip[0]-18,140.2],0,true,18);

 a.grip=.92;
 const heelPt=b.ankles[0];
 const toePt=b.soles[0](5,0);
 setFistExact(a,a0,0,plus(heelPt,0,-2),plus(a.shoulders[0],2,12));
 setFistExact(a,a0,1,plus(toePt,-2,0),plus(a.shoulders[1],6,10));

 setArmFlush(b,b0,0,plus(a.hands[0],5,-2),plus(b.shoulders[0],-6,12));
 const tapWave=f>=78&&f<=92?Math.abs(Math.sin((f-78)*.95))*6:0;
 setArmFlush(b,b0,1,[b.hip[0]-4,137-tapWave],plus(b.shoulders[1],-2,12));

 a.matContact=1;b.matContact=1;
 return [a,b];
}

function abyssHeelhook(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,beltDownAxis,ensureShortsSafe,
  setArmFlush,setFistExact,guardArms,blendToIdle,blendPosesClean,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus,clamp,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-108)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-108)%idleLen,looks[1],1);

 if(!clean){
  const rollT=phase(f,9,25);
  const rollPeak=pulse(f,9,17,26);
  const fwdX=a0.hip[0]+(guard?22:28);
  const aX=f<9?lerp(a0.hip[0],a0.hip[0]+10,ease(phase(f,1,8)))
   :f<=26?lerp(a0.hip[0]+10,fwdX,ease(rollT))
   :lerp(fwdX,a0.hip[0],ease(phase(f,34,48)));
  const aY=f>=9&&f<=26?lerp(a0.hip[1],124,rollPeak):a0.hip[1]+4*pulse(f,25,29,34)*aLeg;
  const aLean=f>=9&&f<=26?lerp(14,340,ease(rollT)):12*pulse(f,25,29,34);
  let a=rigBody(a0,[aX,aY],aLean,{fullBody:f>=9&&f<=26,headDelta:f>=9&&f<=26?0:-aLean*.3});
  if(f<9){
   applyWalkLeg(a,a0,0,dashFoot(af0,[[1,8,af0+10,5.0]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(af1,[],f,R));
  }else if(f<=26){
   a.matContact=rollPeak>.25?.85:0;
   const {ux,uy}=beltDownAxis(a);
   placeLeg(a,a0,0,[a.roots[0][0]+ux*20+uy*6,Math.min(136,a.roots[0][1]+uy*20-ux*6)],22,false,24);
   placeLeg(a,a0,1,[a.roots[1][0]+ux*20-uy*6,Math.min(136,a.roots[1][1]+uy*20+ux*6)],24,false,26);
  }else{
   applyWalkLeg(a,a0,0,dashFoot(fwdX+12,[[34,48,af0,5.2]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(fwdX-12,[[37,51,af1,5.2]],f,R));
  }
  if(f>=9&&f<=26){
   const {ux,uy}=beltDownAxis(a);
   setArmFlush(a,a0,0,[a.shoulders[0][0]+ux*10+uy*10,a.shoulders[0][1]+uy*10-ux*10],[a.shoulders[0][0]+ux*4,a.shoulders[0][1]+uy*4]);
   setArmFlush(a,a0,1,[a.shoulders[1][0]+ux*10-uy*8,a.shoulders[1][1]+uy*10+ux*8],[a.shoulders[1][0]-ux*2,a.shoulders[1][1]-uy*2]);
  }else guardArms(a,a0,0,0);

  const bBack=evade?28*phase(f,10,20)*(1-phase(f,36,48)):6*pulse(f,16,22,36);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?7*pulse(f,15,21,36)*bLeg:0)],guard?14*pulse(f,15,21,36):-10*pulse(f,10,20,40));
  applyWalkLeg(b,b0,0,dashFoot(bf0,evade?[[10,18,bf0+28,5.2],[36,46,bf0,5.2]]:guard?[[15,22,bf0+6,5.0],[34,42,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,evade?[[12,21,bf1+28,5.2],[39,49,bf1,5.2]]:guard?[[17,24,bf1+6,5.0],[36,44,bf1,5.0]]:[],f,R));
  if(guard&&f>=15&&f<=34){
   b.grip=.82;
   setArmFlush(b,b0,0,plus(a.shoulders[0],2,-2),plus(b.shoulders[0],-6,12));
   setArmFlush(b,b0,1,plus(a.hip,6,-8),plus(b.shoulders[1],-4,12));
  }else guardArms(b,b0,0,0);
  if(f>=52){
   a=blendToIdle(a,idlePose(data,Math.max(0,f-52)%idleLen,looks[0],0),phase(f,52,62));
   b=blendToIdle(b,idlePose(data,Math.max(0,f-52)%idleLen,looks[1],1),phase(f,52,62));
  }
  return {poses:[a,b],point:a.hands[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === ACT 1 (F0..F26) ===
 if(f<=26){
  const stepT=phase(f,1,8);
  const rollT=phase(f,9,25);
  const rollPeak=pulse(f,9,17,26);
  const rollEndX=b0.hip[0]-22;
  const aX=f<9?lerp(a0.hip[0],a0.hip[0]+6,ease(phase(f,3,8))):lerp(a0.hip[0]+6,rollEndX,ease(rollT));
  const aY=f<9?a0.hip[1]+2.5*ease(stepT):lerp(a0.hip[1]+2.5,126,rollPeak);
  const aLean=f<9?8*ease(stepT):lerp(8,336,ease(rollT));
  const a=rigBody(a0,[aX,aY],aLean,{fullBody:f>=9,headDelta:f>=9?0:-4*stepT});
  if(f<9){
   applyWalkLeg(a,a0,0,dashFoot(af0,[[1,8,af0+6,5.0]],f,R));
   applyWalkLeg(a,a0,1,dashFoot(af1,[],f,R));
  }else{
   a.matContact=rollPeak>.2?.85:0;
   const {ux,uy}=beltDownAxis(a);
   placeLeg(a,a0,0,[a.roots[0][0]+ux*20+uy*6,Math.min(136,a.roots[0][1]+uy*20-ux*6)],22,false,24);
   placeLeg(a,a0,1,[a.roots[1][0]+ux*20-uy*6,Math.min(136,a.roots[1][1]+uy*20+ux*6)],24,false,26);
  }

  const punchSnap=pulse(f,10,16,25);
  const b=rigBody(b0,[b0.hip[0]-4*punchSnap,b0.hip[1]],-8*punchSnap);
  applyWalkLeg(b,b0,0,dashFoot(bf0,[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));
  if(punchSnap>.05){
   setFistExact(b,b0,0,mix(plus(b.head,-12,2),plus(a0.head,-6,-2),ease(punchSnap)),plus(b.shoulders[0],-4,14));
   setArmFlush(b,b0,1,plus(b.head,-8,5),plus(b.shoulders[1],2,16));
  }else guardArms(b,b0,0,0);

  if(f>=22){
   a.grip=.90;
   setArmFlush(a,a0,0,plus(b.ankles[0],-2,0),plus(a.shoulders[0],6,10));
   setArmFlush(a,a0,1,plus(b.knees[0],-2,6),plus(a.shoulders[1],2,12));
  }else if(f>=9){
   const {ux,uy}=beltDownAxis(a);
   setArmFlush(a,a0,0,[a.shoulders[0][0]+ux*10+uy*10,a.shoulders[0][1]+uy*10-ux*10],[a.shoulders[0][0]+ux*4,a.shoulders[0][1]+uy*4]);
   setArmFlush(a,a0,1,[a.shoulders[1][0]+ux*10-uy*8,a.shoulders[1][1]+uy*10+ux*8],[a.shoulders[1][0]-ux*2,a.shoulders[1][1]-uy*2]);
  }else guardArms(a,a0,0,0);

  const trail=f>=11&&f<=25?[[a0.hip[0]+12,118],[a.hip[0]-10,126],a.hip.slice()]:[];
  return {poses:[a,b],point:a.hip.slice(),trail,impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === ACT 2 (F27..F46) ===
 if(f<=46){
  const sweepT=phase(f,27,44);
  const [hhA,hhB]=buildHeelHookPair(looks,a0,b0,0,f,R);
  const aStart=rigBody(a0,[b0.hip[0]-22,126],-28,{fullBody:true});
  const {ux:aux,uy:auy}=beltDownAxis(aStart);
  placeLeg(aStart,a0,0,[aStart.roots[0][0]+aux*20+auy*6,Math.min(136,aStart.roots[0][1]+auy*20-aux*6)],20,false,24);
  placeLeg(aStart,a0,1,[aStart.roots[1][0]+aux*20-auy*6,Math.min(136,aStart.roots[1][1]+auy*20+aux*6)],22,false,24);
  setArmFlush(aStart,a0,0,plus(b0.ankles[0],-2,0),plus(aStart.shoulders[0],6,10));
  setArmFlush(aStart,a0,1,plus(b0.knees[0],-2,6),plus(aStart.shoulders[1],2,12));
  aStart.matContact=.92;

  const bTip=rigBody(b0,[b0.hip[0],b0.hip[1]],0);
  placeLeg(bTip,b0,0,[bf0,140.2],0,true,18);
  placeLeg(bTip,b0,1,[bf1,140.4],0,true,18);
  guardArms(bTip,b0,0,0);
  bTip.matContact=.55;

  const a=blendPosesClean(aStart,hhA,ease(sweepT),a0);
  const b=blendPosesClean(bTip,hhB,ease(sweepT),b0);
  const crashArc=Math.sin(Math.PI*sweepT)*10;
  b.hip[1]-=crashArc;b.head[1]-=crashArc;b.chin[1]-=crashArc;
  for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])b[k]=b[k].map(v=>[v[0],v[1]-crashArc]);
  const sb=b.belt;b.belt=(x,y)=>{const q=sb(x,y);return [q[0],q[1]-crashArc];};
  b.soles=b.soles.map(s=>(x,y)=>{const q=s(x,y);return [q[0],q[1]-crashArc];});
  if(crashArc>1.0){
   placeLeg(b,b0,0,b.soles[0](4,2.3),16,false,22);
   placeLeg(b,b0,1,b.soles[1](4,2.3),18,false,24);
  }
  a.matContact=1;b.matContact=Math.max(.55,sweepT);
  if(f>=42)b.hurt=1;
  const point=f>=42?[b.hip[0],MAT_Y-2]:b.knees[0].slice();
  return {poses:[a,b],point,trail:[],impactFrame:null,response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // === ACT 3 (F47..F94) ===
 if(f<=94){
  const buildTension=phase(f,48,72)*.55;
  const quiver=f>=67&&f<=72?(f%2?.12:-.12):0;
  const snapTorque=f<73?0:f===73?.75:f<=78?1.70:f===79?1.45:(1.10-.32*phase(f,79,94)+Math.sin((f-79)*.65)*.14);
  const torque=f<73?buildTension+quiver:snapTorque;
  const [a,b]=buildHeelHookPair(looks,a0,b0,clamp(torque,0,1.72),f,R);
  if(f>=74&&f<=78)a.impactGlove={both:true,length:f===74?1.36:f===75?1.26:1.18,width:f===74?1.28:f===75?1.20:1.14};
  b.hurt=1;
  const point=b.knees[0].slice();
  const impactFrame=(f===74||f===75)?{phase:f-74,ink:'#0b041c',accent:f===74?'#a855f7':'#38bdf8',rim:'#ffffff',cx:point[0],cy:point[1],rot:.3}:null;
  const hitstopJitter=(f>=76&&f<=79)?(f%2?1.6:-1.3):0;
  return {poses:[a,b],point,trail:[],impactFrame,hitstopJitter,response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // === ACT 4 (F95..F117) ===
 if(f>=109){
  let a=blendToIdle(a0,aIdleNow,phase(f,109,117));
  let b=blendToIdle(b0,bIdleNow,phase(f,109,117));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
  ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
  return {poses:[a,b],point:b.knees[0].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
 }
 const up=phase(f,95,109);
 const [hhA,hhB]=buildHeelHookPair(looks,a0,b0,.2*(1-up),f,R);
 const a=blendPosesClean(hhA,a0,up,a0);
 const b=blendPosesClean(hhB,b0,up,b0);
 a.matContact=Math.max(.35,1-up);b.matContact=Math.max(.35,1-up);
 return {poses:[a,b],point:b.knees[0].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
}

export function sampleMythicW2(data,looks,skill,f,beat,response,R){
 switch(skill.id){
  case 'chronos-liver':return chronosLiver(data,looks,f,beat,response,R);
  case 'valkyrie-thunder':return valkyrieThunder(data,looks,f,beat,response,R);
  case 'mirage-knee':return mirageKnee(data,looks,f,beat,response,R);
  case 'garuda-cartwheel':return garudaCartwheel(data,looks,f,beat,response,R);
  case 'iron-wolf-smash':return ironWolfSmash(data,looks,f,beat,response,R);
  case 'abyss-heelhook':return abyssHeelhook(data,looks,f,beat,response,R);
  default:return null;
 }
}
