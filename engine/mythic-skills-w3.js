// Wave 3 Tier-6 Mythics (V3 Masterpiece Polish):
//   1. boxing     -> typhoon-gazelle    (태풍 가젤 오버핸드 · 104F · Smooth zero-kink rear footwork on ALL 104F -> Leaping Gazelle Hook -> Grounded Smash Overhand!)
//   2. wrestling  -> colossus-german    (콜로서스 백 브리지 던지기 · 112F · 180° German Suplex -> Towering Tall Chest-Out 2nd Sky Hoist -> Feathered-FX Spine Crater Slam!)
//   3. freestyle  -> phantom-tornado    (팬텀 토네이도 스핀 콤보 · 106F · Deep heavy Calf Sweep -> Deep Razor 180° Spinning Backfist -> Airborne 360° Tornado High Kick!)
//   4. jiujitsu   -> leviathan-crucifix (리바이어던 마운트 백초크 · 116F · Collar-Tie -> Inside Leg-Trip into Full Mount -> Monster Overhead Mount Smash -> Back-Take RNC + Dual-Hand Fight & Tap! ZERO neck detach!)
//   5. kickboxing -> tempest-question   (템페스트 퀘스천 콤비네이션 · 122F · Cross -> Calf -> Question-Mark High Kick (lead leg) -> ★4th Beat OPPOSITE-LEG 180° Spinning Back Kick launching/shoving even on guard!)
//   6. muaythai   -> indra-tiger-knee   (인드라 옹박 타이거 엘보 · 104F · Dynamic Buakaw Hip-Thrust Teep -> Full-Extension Cannon Power Cross Punch -> Ong-Bak Knee-Step Sky Vault -> Meteor Jumping Tiger Elbow!)

export const MYTHIC_W3_IDS=new Set([
 'typhoon-gazelle','colossus-german','phantom-tornado','leviathan-crucifix','tempest-question','indra-tiger-knee'
]);

const whipEase=t=>{t=Math.max(0,Math.min(1,t));return 1-(1-t)**3.4;};
const coilEase=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)*(.45+.55*t);};
function settleSpring(f,landF,amp=4.5){
 const dt=f-landF;
 if(dt<0||dt>9)return 0;
 return amp*Math.sin(dt*Math.PI/3.4)*Math.exp(-dt*.42);
}

// Low-skimming athletic stride with gentle flat-sole pitch (ZERO 1-frame ankle kink!)
function dashFoot(homeX,steps,f,R,baseY=140.4){
 const {clamp,lerp}=R;
 let x=homeX;
 for(const [a,b,toX,lift=5.0] of steps){
  if(f<a)return {x,y:baseY,pitch:0,grounded:true};
  if(f>=b){x=toX;continue;}
  const t=clamp((f-a)/Math.max(1,b-a),0,1);
  const arc=Math.sin(Math.PI*t);
  const prog=whipEase(clamp((t-.16)/.66,0,1));
  const y=baseY-clamp(lift,5.0,5.2)*arc;
  return {x:lerp(x,toX,prog),y,pitch:3*arc,grounded:y>=138.8};
 }
 return {x,y:baseY,pitch:0,grounded:true};
}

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

function applyRazorElbow(p,base,j,target,opts,R){
 const {dist,local,plus,rad}=R;
 const {exag=1,scaleEl=1,scaleSh=1,accent=0,foldDx=-11,foldDy=5,sakuga=false}=opts||{};
 const sh=p.shoulders[j],uLen=dist(base.shoulders[j],base.elbows[j]),fLen=dist(base.elbows[j],base.hands[j]);
 const dx=target[0]-sh[0],dy=target[1]-sh[1],sp=Math.max(.01,Math.hypot(dx,dy));
 const len=Math.min(uLen*exag,sp);
 p.elbows[j]=[sh[0]+dx*len/sp,sh[1]+dy*len/sp];
 const foldW=plus(p.elbows[j],p.d*foldDx,foldDy);
 const fDx=foldW[0]-p.elbows[j][0],fDy=foldW[1]-p.elbows[j][1],fSp=Math.max(.01,Math.hypot(fDx,fDy));
 p.hands[j]=[p.elbows[j][0]+fDx*fLen/fSp,p.elbows[j][1]+fDy*fLen/fSp];
 const fa=Math.atan2(p.hands[j][1]-p.elbows[j][1],(p.hands[j][0]-p.elbows[j][0])*p.d)/rad;
 p.fistAngles[j]=fa;
 p.fists[j]=local(p.hands[j],p.d,fa)(dist(base.hands[j],base.fists[j]),0);
 if(scaleEl>1.01||scaleSh>1.01){
  p.partScales={...(p.partScales||{}),['shoulders/'+j]:scaleSh,['elbows/'+j]:scaleEl};
 }
 if(accent>0)p.elbowAccent={hand:j,amount:accent};
 if(sakuga)p.sakugaArm=j;
}

function snapHead(p,dx,dy){
 const hs=p.size?.head||1,len=Math.hypot(dx,dy);
 if(len>4.5){dx*=4.5/len;dy*=4.5/len;}
 p.head=[p.head[0]+dx*hs,p.head[1]+dy*hs];
 p.chin=[p.chin[0]+dx*hs,p.chin[1]+dy*hs];
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. BOXING W3: typhoon-gazelle (태풍 가젤 오버핸드 · 104F · slip@14, upper@34, hook@62)
//    V3 Polish: Butter-smooth rear foot (L1) across ALL 104F — zero 1-frame ankle pitch snap,
//    comfortable squat hip height so rear shin never flattens horizontally, flat grounded drive!
// ═════════════════════════════════════════════════════════════════════════════
function typhoonGazelle(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setSoleClean,anatomicalBend,legLens,clampAnkleFinal,ensureShortsSafe,setArmFlush,guardArms,blendToIdle,
  idlePose,BASE_IDS,phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const jabOut=pulse(f,6,12,17);
 const crossOut=pulse(f,15,20,26);
 const gazHit=clean?(f<34?0:f===34?1.0:f===35?.92:f<=38?.86:pulse(f,33,38,49)):0;
 const ovHit=clean?(f<62?0:f===62?1.0:f===63?.95:f<=67?.90:pulse(f,61,67,82)):0;
 // Two distinct reads: pull from the leaping punch, then roll below the
 // overhand. The second punch is aimed at the stance between the two.
 const bEv=evade?ease(phase(f,25,33))*(1-ease(phase(f,38,52))):0;
 const roll=evade?ease(phase(f,53,61))*(1-ease(phase(f,71,82))):0;
 const bStag1=clean?whipEase(phase(f,35,44))*10:0;
 const bStag2=clean?(whipEase(phase(f,63,72))*16+whipEase(phase(f,73,82))*14):0;
 const bRec=clean?ease(phase(f,83,96))*40:0;
 const bX=b0.hip[0]+(clean?(bStag1+bStag2-bRec-4*jabOut-3*crossOut):evade?(16*bEv+6*roll):(6*pulse(f,33,36,48)+8*pulse(f,61,65,78)));
 const bY=b0.hip[1]+(clean?(3*jabOut*bLeg-10*pulse(f,34,37,43)+6*pulse(f,43,46,52)*bLeg+8*pulse(f,62,68,78)*bLeg+settleSpring(f,73,3.5)*bLeg):guard?(5*pulse(f,61,65,78)*bLeg):23*roll);
 const bLean=clean?(10*jabOut+14*crossOut-34*gazHit-32*ovHit+12*pulse(f,73,78,86)):evade?(-20*bEv+17*roll):(8*pulse(f,33,36,48)+10*pulse(f,61,65,78));
 const bHeadDelta=clean?(-48*gazHit-52*ovHit):9*bEv-9*roll;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean&&gazHit>.5)snapHead(b,6*gazHit,-5*gazHit);
 if(clean&&ovHit>.5)snapHead(b,8*ovHit,3*ovHit);

 if(clean){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[35,43,bf0+10,5.0],[63,71,bf0+26,5.5],[73,81,bf0+40,5.2],[83,94,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[37,45,bf1+10,5.0],[65,73,bf1+26,5.5],[75,83,bf1+40,5.2],[86,97,bf1,5.2]],f,R));
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[29,36,bf0+16,4.5],[38,47,bf0,4.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[23,30,bf1+16,4.5],[45,54,bf1,4.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[33,40,bf0+6,5.0],[61,69,bf0+12,5.0],[78,88,bf0,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[35,42,bf1+6,5.0],[63,71,bf1+12,5.0],[81,91,bf1,5.0]],f,R));
 }

 if(f>=6&&f<=25&&!evade){
  if(jabOut>.12){
   setArmFlush(b,b0,0,mix(plus(b.head,-10,2),[b.head[0]-32,a0.head[1]+5],whipEase(jabOut)),plus(b.shoulders[0],-4,12));
   setArmFlush(b,b0,1,plus(b.head,-8,4),plus(b.shoulders[1],2,16));
  }else if(crossOut>.12){
   setArmFlush(b,b0,0,plus(b.head,-10,4),plus(b.shoulders[0],-2,16));
   setArmFlush(b,b0,1,mix(plus(b.head,-8,2),[b.head[0]-34,a0.head[1]+5],whipEase(crossOut)),plus(b.shoulders[1],-2,12));
  }else guardArms(b,b0,0,0);
 }else if(guard&&f>=30&&f<=74){
  guardArms(b,b0,10,5);
 }else if(clean&&((f>=34&&f<=46)||(f>=62&&f<=80))){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-6),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.shoulders[1],14,-4),plus(b.shoulders[1],8,14));
 }else guardArms(b,b0,0,0);
 if(clean&&((f>=34&&f<=48)||(f>=62&&f<=82)))b.hurt=1;
 if(f>=94)b=blendToIdle(b,bIdleNow,phase(f,94,103));

 // === ATTACKER (a) ===
 const stepIn=Math.round(19*Math.min(1,aLeg));
 const land2=stepIn+Math.round(11*Math.min(1,aLeg));
 const weave1=ease(phase(f,4,10))*(1-ease(phase(f,13,19)));
 const weave2=ease(phase(f,13,19))*(1-ease(phase(f,22,29)));
 const squatCoil=coilEase(phase(f,24,30))*(1-phase(f,31,34));
 const gazAir=pulse(f,32,36,42);
 const ovCoil=coilEase(phase(f,45,58))*(1-phase(f,59,62));
 const ovDrive=whipEase(phase(f,59,63))*(1-phase(f,72,82));
 const quiver=(f>=28&&f<=31)||(f>=55&&f<=59)?(f%2?1.0:-1.0):0;

 let aX,aY,aLean;
 if(f<=31){
  aX=a0.hip[0]+stepIn*whipEase(phase(f,2,12))+2.5*weave2+quiver*.3;
  // Keep the head below both hands until the cross returns.
  aY=a0.hip[1]+19*weave1+20*weave2+8.5*squatCoil*aLeg;
  aLean=18*weave1+16*weave2-10*squatCoil;
 }else if(f<=43){
  const lt=whipEase(phase(f,32,42));
  aX=lerp(a0.hip[0]+stepIn+2.5,a0.hip[0]+land2,lt);
  aY=a0.hip[1]-14*gazAir+settleSpring(f,42,4.2)*aLeg;
  aLean=lerp(-10,-18,pulse(f,32,35,41))+6*phase(f,40,43);
 }else if(f<=76){
  const shift=-4*ovCoil+(evade?-3:7)*ovDrive;
  aX=a0.hip[0]+land2+shift+quiver*.4;
  aY=a0.hip[1]+(5.5*ovCoil+4.5*ovDrive+settleSpring(f,69,3.0))*aLeg;
  aLean=-14*ovCoil+(evade?20:26)*ovDrive;
 }else{
  aX=lerp(a0.hip[0]+land2+3,a0.hip[0],ease(phase(f,78,94)));
  aY=a0.hip[1]+settleSpring(f,92,2.2)*aLeg;
  aLean=lerp(8,0,ease(phase(f,76,86)));
 }
 let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.35});

 if(f<=31){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+stepIn+2,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,13,af1+stepIn,5.0]],f,R));
 }else if(f<=42){
  if(f<=40){
   // ★ Smooth natural boxer Gazelle hop: both feet push off & land smoothly with gentle 0°..+14°..0° toe pitch (ZERO 90° vertical ankle snap!)
   const hopT=ease(phase(f,31,41));
   const [uL,lL]=legLens(a0);
   const hopFoot=(j,xFrom,xTo,liftH,maxP)=>{
    const bx=lerp(xFrom,xTo,hopT),by=Math.min(140.2,140.4-liftH*gazAir);
    setSoleClean(a,j,[bx,by],maxP*gazAir,false);
    const rawK=anatomicalBend(a.roots[j],a.ankles[j],uL,lL,a.d);
    a.knees[j]=j===1?mix(rawK,mix(a.roots[j],a.ankles[j],.5),.32):rawK;
    clampAnkleFinal(a,j,-44,56,false,24);
    ensureShortsSafe(a,a0,j,false,16,by);
   };
   hopFoot(0,af0+stepIn+2,af0+land2+2,13,10);
   hopFoot(1,af1+stepIn,af1+land2-2,11,16);
  }else{
   placeLeg(a,a0,0,[af0+land2+2,140.2],0,true,18);
   placeLeg(a,a0,1,[af1+land2-2,140.4],0,true,18);
  }
 }else{
  applyWalkLeg(a,a0,0,dashFoot(af0+land2+2,[[50,58,af0+land2+9,5.0],[78,90,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1+land2-2,[[45,53,af1+land2+3,5.0],[82,94,af1,5.2]],f,R));
 }

 // The glove comes home through the cheek between punches. Never reverse
 // an overhand through its high wind-up once the other fighter rolls under.
 const guardL=plus(a.head,15,4), guardR=plus(a.head,12,5);
 const pole=(j,pt)=>{
  const s=a.shoulders[j];
  return plus(s,s[1]-pt[1],pt[0]-s[0]);
 };
 const arm=(j,pt,drive=0,stretch=0,gloveLen=1,gloveWid=1)=>{
  applySakugaPunch(a,a0,j,pt,pole(j,pt),{drive,stretch,gloveLen,gloveWid,sakuga:stretch>0},R);
 };
 const load=ease(phase(f,23,32));
 const coilL=mix(guardL,plus(a.hip,6,6),load);
 if(f<=32)arm(0,coilL);
 else if(f<=46){
  const gSnap=f===33?.7:1-ease(phase(f,38,46));
  const targL=clean?plus(b.chin,4,-6):guard?plus(b.fists[0],-2,0):plus(b0.head,-6,4);
  const gL=clean?(f===34?2.32:f===35?1.88:f===36?1.68:f===37?1.48:f===38?1.32:1):1;
  const gW=clean?(f===34?1.96:f===35?1.60:f===36?1.42:f===37?1.28:f===38?1.16:1):1;
  arm(0,mix(f<=34?coilL:guardL,targL,f===33?whipEase(gSnap):gSnap),gSnap,
   clean?(f===34?.80:f===35?.42:0):0,gL,gW);
 }else arm(0,mix(guardL,plus(a.hip,14,-9),ovDrive));
 const coilR=mix(guardR,plus(a.head,9,-2+quiver*.4),ovCoil);
 if(f<=59)arm(1,coilR);
 else if(f<=76){
  const oSnap=f===60?.45:f===61?.78:1-ease(phase(f,67,76));
  const apexR=plus(a.head,16,evade?-6:-13);
  const targR=clean?plus(b.head,6,0):guard?plus(b.fists[0],-2,-2):plus(b0.head,3,2);
  const pathR=f<=61?mix(coilR,apexR,phase(f,59,61)):mix(guardR,targR,oSnap);
  const gL=clean?(f===62?2.42:f===63?1.96:f===64?1.74:f===65?1.56:f===66?1.40:f===67?1.24:1):1;
  const gW=clean?(f===62?2.06:f===63?1.66:f===64?1.50:f===65?1.34:f===66?1.22:f===67?1.12:1):1;
  arm(1,pathR,oSnap,clean?(f===62?.84:f===63?.44:0):0,gL,gW);
 }else arm(1,guardR);

 if(f>=94)a=blendToIdle(a,aIdleNow,phase(f,94,103));

 const point=beat.kind==='slip'?a.head.slice():beat.kind==='upper'?a.fists[0].slice():a.fists[1].slice();
 const trail=beat.kind==='upper'&&f>=32&&f<=36?[plus(a.hip,-2,8),plus(a.shoulders[0],10,2),a.fists[0].slice()]
  :beat.kind==='hook'&&f>=60&&f<=64?[plus(a.head,4,evade?-3:-18),plus(a.head,18,evade?-5:-12),a.fists[1].slice()]:[];
 let impactFrame=null;
 if(clean&&(f===34||f===35))impactFrame={phase:f-34,ink:'#14060a',accent:f===34?'#f43f5e':'#fbbf24',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.25};
 if(clean&&(f===62||f===63))impactFrame={phase:f-62,ink:'#160508',accent:f===62?'#ef4444':'#fde047',rim:'#ffffff',cx:point[0],cy:point[1],rot:.32};
 const hitstopJitter=clean&&((f>=36&&f<=38)?(f%2?1.6:-1.3):(f>=64&&f<=67)?(f%2?1.9:-1.6):0)||0;
 const defenderSquash=clean&&(f===34||f===62)?{sx:.89,sy:1.09}:null;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. WRESTLING W3: colossus-german (콜로서스 백 브리지 던지기 · 112F · clinch@22, slam@48, slam@80)
//    V3 Polish: Multi-point curved throwing arc trails feeding featheredTrail() + featheredCrater()!
// ═════════════════════════════════════════════════════════════════════════════
function colossusGerman(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,beltDownAxis,ensureShortsSafe,
  setArmFlush,setFistExact,guardArms,blendToIdle,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-102)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-102)%idleLen,looks[1],1);

 if(!clean){
  const rush=pulse(f,4,20,44);
  const aX=a0.hip[0]+(guard?20:26)*rush;
  const aY=a0.hip[1]+9*rush*aLeg;
  const aLean=18*rush;
  let a=rigBody(a0,[aX,aY],aLean,{headDelta:-aLean*.35});
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,12,af0+(guard?20:26),5.0],[32,43,af0,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[7,17,af1+(guard?16:20),5.0],[36,47,af1,5.0]],f,R));
  const bBack=evade?28*phase(f,10,20)*(1-phase(f,36,48)):6*pulse(f,16,22,40);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?7*pulse(f,15,22,38)*bLeg:0)],guard?14*pulse(f,15,22,38):-10*pulse(f,10,20,42));
  applyWalkLeg(b,b0,0,dashFoot(bf0,evade?[[10,19,bf0+28,5.2],[36,46,bf0,5.2]]:guard?[[16,23,bf0+6,5.0],[34,42,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,evade?[[13,22,bf1+28,5.2],[39,49,bf1,5.2]]:guard?[[18,25,bf1+8,5.0],[36,44,bf1,5.0]]:[],f,R));
  if(guard&&rush>.08){
   a.grip=.90*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,12,4),plus(b.hip,-6,2),rush),plus(a.shoulders[0],6,14));
   setArmFlush(a,a0,1,mix(plus(a.head,8,6),plus(b.hip,0,4),rush),plus(a.shoulders[1],2,14));
   b.grip=.84*pulse(f,15,22,38);
   setArmFlush(b,b0,0,plus(a.shoulders[0],2,-2),plus(b.shoulders[0],-6,12));
   setArmFlush(b,b0,1,plus(a.head,4,-2),plus(b.shoulders[1],-4,12));
  }else if(evade&&rush>.08){
   a.grip=.88*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,12,4),plus(a.hip,26,4),rush),plus(a.shoulders[0],6,14));
   setArmFlush(a,a0,1,mix(plus(a.head,8,6),plus(a.hip,22,8),rush),plus(a.shoulders[1],4,14));
   guardArms(b,b0,4,0);
  }else{guardArms(a,a0,0,0);guardArms(b,b0,0,0);}
  if(f>=48){
   a=blendToIdle(a,idlePose(data,Math.max(0,f-48)%idleLen,looks[0],0),phase(f,48,58));
   b=blendToIdle(b,idlePose(data,Math.max(0,f-48)%idleLen,looks[1],1),phase(f,48,58));
  }
  return {poses:[a,b],point:a.hands[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 const stepA=Math.round(24*Math.min(1,aLeg));
 const lockX=a0.hip[0]+stepA;
 const jabB=pulse(f,6,13,19);
 const quiver=(f>=26&&f<=29)||(f>=70&&f<=72)?(f%2?1.0:-1.0):0;

 let aX,aY,aLean,aFull=false;
 let bX,bY,bLean,bFull=false;
 if(f<=29){
  const duck=pulse(f,7,14,20);
  const sq=coilEase(phase(f,22,29));
  aX=lerp(a0.hip[0],lockX,whipEase(phase(f,2,16)))+quiver*.3;
  aY=a0.hip[1]+(9.0*duck+8.5*sq)*aLeg;
  aLean=18*duck+14*sq;
  bX=b0.hip[0]-4*jabB;
  bY=b0.hip[1]+4*sq*bLeg;
  bLean=10*jabB+6*sq;
 }else if(f<=55){
  const archT=whipEase(phase(f,30,48));
  const apex=Math.sin(Math.PI*phase(f,30,48));
  const bounce1=pulse(f,49,51.5,55)*5.5;
  aX=lerp(lockX,lockX-8*Math.min(1,aLeg),archT);
  aY=a0.hip[1]+3*apex*aLeg+9*phase(f,40,48)*aLeg;
  aLean=lerp(14,-48,archT);
  aFull=f>=36;
  bX=f<=48?lerp(b0.hip[0],182,archT):182;
  bY=f<=48?lerp(b0.hip[1],131,ease(phase(f,39,48)))-42*apex:131-bounce1;
  bLean=f<=48?lerp(6,-64,archT)-68*apex:-64+6*pulse(f,49,51.5,55);
  bFull=f>=32;
 }else if(f<=87){
  const rollUp=ease(phase(f,55,65));
  const hoist=whipEase(phase(f,65,72));
  const plunge=phase(f,72,80)**1.35;
  const bounce2=pulse(f,81,84,87)*6.5;
  if(f<=65){
   aX=lerp(lockX-8*Math.min(1,aLeg),lockX+2,rollUp);
   aY=lerp(a0.hip[1]+9*aLeg,a0.hip[1]+5*aLeg,rollUp);
   aLean=lerp(-48,12,rollUp);
   aFull=f<=56;
   bX=lerp(182,b0.hip[0]-4,rollUp);
   bY=lerp(131,b0.hip[1]-2,rollUp);
   bLean=lerp(-64,-18,rollUp);
   bFull=true;
  }else if(f<=72){
   aX=lockX+2+quiver*.35;
   aY=lerp(a0.hip[1]+5*aLeg,a0.hip[1]-4*aLeg,hoist);
   aLean=lerp(12,-24,hoist);
   aFull=false;
   bX=lerp(b0.hip[0]-4,184,hoist);
   bY=lerp(b0.hip[1]-2,46,hoist);
   bLean=lerp(-18,-56,hoist);
   bFull=true;
  }else{
   aX=lerp(lockX+2,lockX+8*Math.min(1,aLeg),plunge);
   aY=lerp(a0.hip[1]-4*aLeg,a0.hip[1]+9.5*aLeg,plunge)+settleSpring(f,81,3.2)*aLeg;
   aLean=lerp(-24,20,plunge);
   aFull=false;
   bX=lerp(184,192,plunge);
   bY=f<=80?lerp(46,131,plunge):131-bounce2;
   bLean=f<=80?lerp(-56,-64,plunge):-64+5*pulse(f,81,84,87);
   bFull=true;
  }
 }else{
  const rec=ease(phase(f,88,102));
  aX=lerp(lockX+8*Math.min(1,aLeg),a0.hip[0],rec);
  aY=lerp(a0.hip[1]+9.5*aLeg,a0.hip[1],rec)+settleSpring(f,100,2.5)*aLeg;
  aLean=lerp(20,0,rec);
  bX=lerp(192,b0.hip[0],rec);
  bY=lerp(131,b0.hip[1],rec);
  bLean=lerp(-64,0,rec);
  bFull=f<=95;
 }

 let a=rigBody(a0,[aX,aY],aLean,{fullBody:aFull,headDelta:aFull?0:-aLean*.35});
 let b=rigBody(b0,[bX,bY],bLean,{fullBody:bFull,headDelta:f>=48&&f<=55||f>=80&&f<=87?-10:0});

 const stepEnd=Math.round(8*Math.min(1,aLeg));
 const liftF0=lockX+Math.round(9*aLeg),liftF1=lockX-Math.round(9*aLeg);
 if(f<=29){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,11,af0+stepA+2,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[7,16,af1+stepA-4,5.0]],f,R));
 }else if(f<=55){
  placeLeg(a,a0,0,[af0+stepA+2,140.2],0,true,18);
  placeLeg(a,a0,1,[af1+stepA-4,140.4],0,true,18);
 }else if(f<=87){
  applyWalkLeg(a,a0,0,dashFoot(af0+stepA+2,[[56,64,liftF0,5.0],[73,79,af0+stepA+stepEnd+3,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1+stepA-4,[[60,66,liftF1,5.0]],f,R));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 }else{
  applyWalkLeg(a,a0,0,dashFoot(af0+stepA+stepEnd+3,[[89,100,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(liftF1,[[91,102,af1,5.2]],f,R));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 }

 if(f<=29){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));
 }else if((f>=30&&f<=47)||(f>=56&&f<=79)){
  if(f>=56&&f<=61)b.matContact=Math.max(0,1-phase(f,55,62));
  const {ux,uy}=beltDownAxis(b);
  placeLeg(b,b0,0,[b.roots[0][0]+ux*21-uy*5,Math.min(136,b.roots[0][1]+uy*21+ux*5)],22,false,26);
  placeLeg(b,b0,1,[b.roots[1][0]+ux*23+uy*5,Math.min(137,b.roots[1][1]+uy*23-ux*5)],26,false,28);
 }else if((f>=48&&f<=55)||(f>=80&&f<=88)){
  b.matContact=1;
  placeLeg(b,b0,0,[b.hip[0]-22*bLeg,140.2],0,true,18);
  placeLeg(b,b0,1,[b.hip[0]-32*bLeg,140.4],0,true,18);
 }else{
  b.matContact=Math.max(0,1-phase(f,88,96));
  const upT=ease(phase(f,88,101));
  if(f<=95){
   placeLeg(b,b0,0,[lerp(192-22*bLeg,bf0,upT),140.2-4.8*Math.sin(Math.PI*upT)],6*Math.sin(Math.PI*upT),false,20,true);
   placeLeg(b,b0,1,[lerp(192-32*bLeg,bf1,upT),140.4-4.8*Math.sin(Math.PI*upT)],6*Math.sin(Math.PI*upT),false,20,true);
  }else{
   applyWalkLeg(b,b0,0,dashFoot(bf0,[],f,R));
   applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));
  }
 }

 if(f>=6&&f<=18){
  setArmFlush(b,b0,0,mix(plus(b.head,-10,2),plus(b.head,-32,-6),whipEase(jabB)),plus(b.shoulders[0],-4,12));
  setArmFlush(b,b0,1,plus(b.head,-8,4),plus(b.shoulders[1],2,16));
 }else if(f>=30&&f<=90){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-4),plus(b.shoulders[0],-4,12));
  setArmFlush(b,b0,1,plus(b.shoulders[1],12,-2),plus(b.shoulders[1],6,12));
 }else guardArms(b,b0,0,0);

 if(f>=14&&f<=86){
  const lockW=phase(f,14,20)*(1-phase(f,82,86));
  a.grip=.94*lockW;
  setFistExact(a,a0,0,mix(plus(a.head,10,4),plus(b.hip,-3,2),lockW),plus(a.shoulders[0],6,14));
  setFistExact(a,a0,1,mix(plus(a.head,8,6),plus(b.hip,5,4),lockW),plus(a.shoulders[1],2,14));
 }else guardArms(a,a0,0,0);

 if(f>=48&&f<=96)b.hurt=1;
 if(f>=101){
  a=blendToIdle(a,aIdleNow,phase(f,101,111));
  b=blendToIdle(b,bIdleNow,phase(f,101,111));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
  ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
 }

 const layers=f>=18&&f<=86?[[0,1|2|4|8],[1,63],[0,16|32]]:[[1,63],[0,63]];
 const point=beat.kind==='clinch'?a.hands[0].slice():[b.hip[0],MAT_Y-2];
 // Rich 5-point curved parabola trail for featheredTrail() progressive-alpha suplex wake!
 const trail=beat.kind==='slam'&&f>=40&&f<=51?[
   [b0.hip[0]-10,72],[b0.hip[0]-6,56],[lerp(b0.hip[0]-4,180,.55),68],[lerp(b0.hip[0],182,.82),102],b.hip.slice()
  ]
  :beat.kind==='slam'&&f>=72&&f<=83?[
   [182,46],[185,64],[188,88],[190,112],b.hip.slice()
  ]:[];
 let impactFrame=null;
 if(f===48||f===49)impactFrame={phase:f-48,ink:'#0c0814',accent:f===48?'#f59e0b':'#e2e8f0',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.2};
 if(f===80||f===81)impactFrame={phase:f-80,ink:'#080614',accent:f===80?'#fb923c':'#ffffff',rim:'#fef08a',cx:point[0],cy:point[1],rot:.25};
 const hitstopJitter=(f>=50&&f<=52)?(f%2?1.6:-1.3):(f>=82&&f<=85)?(f%2?2.0:-1.7):0;
 const defenderSquash=(f===48||f===80)?{sx:1.12,sy:.84}:null;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers};
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. FREESTYLE W3: phantom-tornado (팬텀 토네이도 스핀 콤보 · 106F · calf@18, backfist@38, spinKick@64)
// ═════════════════════════════════════════════════════════════════════════════
function phantomTornado(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setKickLeg,scaleFootFromAnkle,
  ensureShortsSafe,setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-95)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-95)%idleLen,looks[1],1);

 const calfHit=clean?(f<18?0:f===18?1.0:f<=20?.90:pulse(f,17,20,29)):0;
 const bfHit=clean?(f<38?0:f===38?1.0:f===39?.94:f<=42?.88:pulse(f,37,42,52)):0;
 const torHit=clean?(f<64?0:f===64?1.0:f===65?.96:f<=69?.90:pulse(f,63,69,84)):0;
 const bEv=evade?phase(f,24,34)*(1-phase(f,78,94)):0;
 const bTravel=clean?(10*whipEase(phase(f,18,26))+16*whipEase(phase(f,38,48))+22*whipEase(phase(f,64,76))-48*ease(phase(f,82,96)))
  :evade?(30*bEv):(5*pulse(f,37,40,52)+7*pulse(f,63,67,78));
 const bX=b0.hip[0]+bTravel;
 const bY=b0.hip[1]+(clean?(8.0*calfHit*bLeg+5.0*bfHit*bLeg+7.0*pulse(f,65,71,82)*bLeg):guard?(4*pulse(f,63,67,78)*bLeg):0);
 const bLean=clean?(18*calfHit-34*bfHit-40*torHit):evade?(-12*bEv):(8*pulse(f,63,67,78));
 const bHeadDelta=clean?(10*calfHit-48*bfHit-56*torHit):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean&&bfHit>.5)snapHead(b,8*bfHit,-4*bfHit);
 if(clean&&torHit>.5)snapHead(b,10*torHit,-5*torHit);

 if(clean){
  if(f>=18&&f<=25){
   const sw=pulse(f,18,20,25);
   placeLeg(b,b0,0,[bf0+10*phase(f,18,25)+6*sw,140.4-5.1*sw],14*sw,sw<.2,22,true);
   applyWalkLeg(b,b0,1,dashFoot(bf1,[[20,27,bf1+10,5.0]],f,R));
  }else{
   applyWalkLeg(b,b0,0,dashFoot(bf0,[[18,25,bf0+10,5.0],[38,46,bf0+26,5.4],[64,74,bf0+48,5.6],[82,94,bf0,5.2]],f,R));
   applyWalkLeg(b,b0,1,dashFoot(bf1,[[20,27,bf1+10,5.0],[41,49,bf1+26,5.4],[67,77,bf1+48,5.6],[85,97,bf1,5.2]],f,R));
  }
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[29,36,bf0+16,4.5],[38,47,bf0,4.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[23,30,bf1+16,4.5],[45,54,bf1,4.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[37,45,bf0+6,5.0],[63,71,bf0+10,5.0],[78,88,bf0,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[39,47,bf1+6,5.0],[65,73,bf1+10,5.0],[81,91,bf1,5.0]],f,R));
 }
 if(guard&&f>=32&&f<=74)guardArms(b,b0,9,5);
 else if(clean&&((f>=38&&f<=48)||(f>=64&&f<=80))){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-4),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.shoulders[1],14,-4),plus(b.shoulders[1],8,14));
 }else guardArms(b,b0,0,0);
 if(clean&&((f>=18&&f<=25)||(f>=38&&f<=50)||(f>=64&&f<=82)))b.hurt=1;
 if(f>=95)b=blendToIdle(b,bIdleNow,phase(f,95,105));

 const step1=Math.round(20*Math.min(1,aLeg));
 const pivX=a0.hip[0]+step1+Math.round(13*Math.min(1,aLeg));
 const landX=b0.hip[0]-(evade?32:28);
 const torAir=f>=52&&f<=73?Math.sin(Math.PI*phase(f,52,73)):0;

 let aX,aY,aLean,aYaw=0;
 if(f<=23){
  aX=lerp(a0.hip[0],a0.hip[0]+step1,whipEase(phase(f,2,11)))+6*pulse(f,15,18,22);
  aY=a0.hip[1]+5.5*pulse(f,13,18,23)*aLeg;
  aLean=-16*pulse(f,15,18,22);
 }else if(f<=46){
  const bfCoil=pulse(f,30,34,37);
  const bfDrive=pulse(f,36,39,45);
  aX=lerp(a0.hip[0]+step1,pivX,whipEase(phase(f,24,34)))-3*bfCoil+8*bfDrive;
  aY=a0.hip[1]+(4.5*bfCoil+5.0*bfDrive)*aLeg;
  aLean=-10*bfCoil+20*bfDrive;
  aYaw=Math.PI*2*ease(phase(f,26,44));
 }else if(f<=76){
  const jumpT=phase(f,51,73);
  aX=f<51?pivX:lerp(pivX,landX,whipEase(jumpT));
  aY=a0.hip[1]+5*pulse(f,47,50,53)*aLeg-26*torAir+settleSpring(f,73,5.5)*aLeg;
  aLean=f<=51?12*pulse(f,47,50,53):lerp(8,-30,pulse(f,58,64,71));
  aYaw=Math.PI*2*ease(phase(f,49,64));
 }else{
  aX=lerp(landX,a0.hip[0],ease(phase(f,80,95)));
  aY=a0.hip[1]+settleSpring(f,94,2.0)*aLeg;
  aLean=0;
 }
 let a=rigBody(a0,[aX,aY],aLean,{yaw:aYaw,fullBody:torAir>.35,headDelta:torAir>.35?10:-aLean*.3});

 if(f<=13){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+step1,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,12,af1+Math.round(step1*.6),5.0]],f,R));
 }else if(f<=23){
  placeLeg(a,a0,0,[af0+step1,140.4],0,true,18);
  const cSnap=f<=16?0:f===17?.68:f<=21?1.0:(1-phase(f,21,23));
  if(cSnap>.05){
   const calfPt=mix([af1+Math.round(step1*.6)+8,130],[b.ankles[0][0]+8,b.ankles[0][1]-6],whipEase(cSnap));
   setKickLeg(a,a0,1,calfPt,38,false,clean?(f===18?1.54:f===19?1.34:1.12):1.06,.92);
   if(clean&&f>=18&&f<=21){scaleFootFromAnkle(a,1,f===18?1.94:f===19?1.60:1.34);if(f<=19)a.sakugaLeg=1;}
  }else placeLeg(a,a0,1,[af1+Math.round(step1*.6)+(f>=22?6:0),f>=22?135:137-5*phase(f,13,16)],12,f<15,20);
 }else if(f<=51){
  applyWalkLeg(a,a0,0,dashFoot(af0+step1,[[25,33,pivX+10,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1+Math.round(step1*.6)+6,[[24,31,pivX-10,5.0]],f,R));
 }else if(f<=73){
  const landA=phase(f,69,73);
  const kneeUp=pulse(f,51,57,63);
  placeLeg(a,a0,1,[lerp(a.hip[0]-12-6*pulse(f,62,65,70),landX-12,landA),lerp(Math.min(135,a.hip[1]+22-10*kneeUp),140.4,landA)],lerp(18,0,landA),landA>.82,26,landA>.35);
  if(f<=61){
   placeLeg(a,a0,0,[a.hip[0]+14,Math.min(134,a.hip[1]+20-8*phase(f,55,61))],22,false,26);
  }else if(f<=69){
   const kSnap=f===62?.55:f===63?.82:1.0;
   const targetT=clean?plus(b.head,12,-4):guard?plus(b.fists[0],-2,-2):plus(a.hip,32,-12);
   const kExt=clean?(f===64?1.74:f===65?1.50:1.14):1.08;
   setKickLeg(a,a0,0,mix(plus(a.hip,14,4),targetT,whipEase(kSnap)),44,false,kExt,.95);
   if(clean&&f>=64&&f<=69){
    scaleFootFromAnkle(a,0,f===64?2.16:f===65?1.82:f===66?1.60:f===67?1.42:1.26);
    if(f<=65)a.sakugaLeg=0;
   }
  }else{
   const lt=ease(phase(f,69,73));
   placeLeg(a,a0,0,[lerp(b.head[0],landX+14,lt),lerp(b.head[1]+10,140.4,lt)],lerp(18,0,lt),lt>.82,22);
  }
 }else{
  applyWalkLeg(a,a0,0,dashFoot(landX+14,[[80,92,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(landX-12,[[83,95,af1,5.2]],f,R));
 }

 if(f>=30&&f<=46){
  setArmFlush(a,a0,1,plus(a.head,a.d*10,4),plus(a.shoulders[1],a.d*2,16));
  const bSnap=f<=35?0:f===36?.50:f===37?.78:f<=42?1.0:(1-phase(f,42,46));
  const coilB=plus(a.shoulders[0],-a.d*10,2);
  const targB=clean?plus(b.head,12,-2):guard?plus(b.fists[0],-2,0):plus(a.shoulders[0],a.d*28,-2);
  if(bSnap>.05){
   const gL=clean?(f===38?2.42:f===39?1.98:f===40?1.72:f===41?1.52:f===42?1.34:1):1;
   const gW=clean?(f===38?2.08:f===39?1.68:f===40?1.48:f===41?1.30:f===42?1.18:1):1;
   applySakugaPunch(a,a0,0,mix(coilB,targB,whipEase(bSnap)),plus(a.shoulders[0],0,-6),
    {stretch:clean?(f===38?.86:f===39?.46:0):0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:clean&&(f===38||f===39)},R);
  }else{
   a.handDrive=[1,1];
   setArmFlush(a,a0,0,plus(a.head,a.d*10,2),plus(a.shoulders[0],a.d*2,14));
  }
 }else if(f>=52&&f<=72){
  a.handDrive=[1,1];
  setArmFlush(a,a0,0,plus(a.head,a.d*10,4),plus(a.shoulders[0],a.d*2,16));
  setArmFlush(a,a0,1,plus(a.head,a.d*14,2),plus(a.shoulders[1],a.d*4,14));
 }else guardArms(a,a0,0,0);

 if(f>=95){
  a=blendToIdle(a,aIdleNow,phase(f,95,105));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 }

 const point=beat.kind==='calf'?a.soles[1](6,0):beat.kind==='backfist'?a.fists[0].slice():a.soles[0](7,0);
 const trail=beat.kind==='backfist'&&f>=36&&f<=40?[plus(a.shoulders[0],-14,0),a.fists[0].slice()]
  :beat.kind==='spinKick'&&f>=62&&f<=66?[[a.hip[0]-10,a.hip[1]-18],[a.hip[0]+14,a.hip[1]-26],a.soles[0](7,0)]:[];
 let impactFrame=null;
 if(clean&&(f===38||f===39))impactFrame={phase:f-38,ink:'#041418',accent:f===38?'#22d3ee':'#a3e635',rim:'#ffffff',cx:point[0],cy:point[1],rot:.2};
 if(clean&&(f===64||f===65))impactFrame={phase:f-64,ink:'#0c051c',accent:f===64?'#a855f7':'#22d3ee',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.3};
 const hitstopJitter=clean&&((f>=19&&f<=20)?(f%2?1.2:-1.0):(f>=40&&f<=42)?(f%2?1.7:-1.4):(f>=66&&f<=69)?(f%2?2.0:-1.7):0)||0;
 const defenderSquash=clean&&(f===18?{sx:.93,sy:1.06}:f===38?{sx:.88,sy:1.10}:f===64?{sx:.87,sy:1.11}:null);
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. JIU-JITSU W3: leviathan-crucifix (리바이어던 마운트 백초크 · 116F · clinch@20, trip@42, pound@58, choke@76)
//    V3 Complete Masterpiece Rebuild — ZERO neck detachment, ZERO crooked shoulders, MASSIVE impact, 100% instant UFC/BJJ clarity!
//    - Act 1 (F0..24): Collar-Tie Snap-Down Clinch (upright standing)
//    - Act 2 (F25..44): Inside Leg-Trip Takedown slamming Blue flat supine on mat -> Red lands UPRIGHT in Full Top Mount!
//    - Act 3A (F45..63): MONSTER Full-Mount Overhead Cross/Hammer Smash (2.38x Sakuga glove slamming straight down through Blue's guard!)
//    - Act 3B (F64..95): Blue turns away in panic -> Seamless Back-Mount Hook-In Rear-Naked Choke (upright seated() zero neck gap!),
//      BOTH of Blue's hands fight Red's choking forearm (F70..81), then bright near hand frantically taps 3x (F82..94)!
//    - Act 4 (F96..115): Clean stand-up back to idlePose!
// ═════════════════════════════════════════════════════════════════════════════
function clampReach(sh,pt,lim){
 const dx=pt[0]-sh[0],dy=pt[1]-sh[1],sp=Math.max(.01,Math.hypot(dx,dy));
 return sp>lim?[sh[0]+dx*lim/sp,sh[1]+dy*lim/sp]:pt;
}

function buildMountPair(looks,a0,b0,cfg,R){
 const {seated,placeLeg,ensureShortsSafe,setArmFlush,setFistExact,plus,mix}=R;
 const {coilP=0,hitP=0,f=0}=cfg;
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1,aArm=a0.size?.arm||1;

 // Defender (b, right, supine flat on back via canonical seated() -> ZERO neck detachment!):
 // b.hip=[174,134], d=-1, lean=-72 -> b.head lies cleanly to the RIGHT around [206, 122]!
 const b=seated(looks[1],-1,[174,134],-72,
  [[-18,-10],[-26,-4]],[[-32,6],[-40,6]],[[-10,-16],[4,-14]]);
 placeLeg(b,b0,0,[b.hip[0]-22*bLeg,140.2],0,true,18);
 placeLeg(b,b0,1,[b.hip[0]-32*bLeg,140.4],0,true,18);
 ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
 b.matContact=1;

 // Attacker (a, left, UPRIGHT & TALL IN HIGH FULL MOUNT straddling Blue's ribs -> ZERO neck detachment, ZERO crooked shoulder!)
 const aHipX=Math.round(b.head[0]-26*Math.min(1,aArm));
 const aLean=10-20*coilP+18*hitP;
 const a=seated(looks[0],1,[aHipX,123],aLean,
  [[16,2],[-10,8]],[[24,14],[-14,16]],[[18,-18],[16,-14]]);
 placeLeg(a,a0,0,[a.hip[0]+18*aLeg,140.2],0,true,18);
 placeLeg(a,a0,1,[a.hip[0]-12*aLeg,140.4],0,true,18);
 ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 a.matContact=1;

 // Far arm (j=1): posts solidly on Blue's chest/shoulder pinning him flat to canvas!
 a.grip=.85;
 setFistExact(a,a0,1,clampReach(a.shoulders[1],plus(b.shoulders[1],-4,2),19*aArm),plus(a.shoulders[1],6,12));

 // Bright near arm (j=0): THUNDEROUS FULL-MOUNT OVERHEAD PUNCH (strike8 knuckles forward-down, +64% Sakuga reach, 2.38x giant glove!)
 const skyP=plus(a.head,-13,-22);
 const aimP=f===58?plus(b.head,-2,4):f===59?plus(b.head,-1,2):plus(b.head,0,2);
 const wP=hitP>.05?mix(skyP,aimP,whipEase(hitP)):mix(plus(a.head,12,-2),skyP,coilEase(coilP));
 applySakugaPunch(a,a0,0,wP,plus(a.shoulders[0],2,-10+18*hitP),{
  stretch:f===58?.64:f===59?.30:0,
  gloveLen:f===58?2.38:f===59?1.92:f===60?1.58:f===61?1.36:1,
  gloveWid:f===58?2.04:f===59?1.64:f===60?1.36:f===61?1.18:1,
  drive:1,sakuga:f===58||f===59
 },R);

 // Defender's BOTH arms: raise up framing defensively before F58, blasted wide open on F58..63!
 if(f>=58){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,2),plus(b.shoulders[0],-4,12));
  setArmFlush(b,b0,1,plus(b.shoulders[1],12,2),plus(b.shoulders[1],4,12));
  b.hurt=1;
 }else{
  setArmFlush(b,b0,0,plus(b.head,-10,-12),plus(b.shoulders[0],-8,2));
  setArmFlush(b,b0,1,plus(b.head,2,-12),plus(b.shoulders[1],4,2));
 }
 return [a,b];
}

function buildBackChokePair(looks,a0,b0,cfg,R){
 const {seated,placeLeg,ensureShortsSafe,setArmFlush,setFistExact,lerp,mix,plus,MAT_Y}=R;
 const {crank=0,f=0}=cfg;
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1,aArm=a0.size?.arm||1,bArm=b0.size?.arm||1;

 // ★ USER-AUTHORED BACK-MOUNT KIMURA / HAMMERLOCK SHOULDER CRANK (2 Keyframes -> Ultra-Smooth Slow Agonizing Pull!):
 //   crank=0 (Keyframe A): Red catches Blue's right wrist right behind Blue's ear/shoulder, elbow pinned low as fulcrum.
 //   crank=1 (Keyframe B): Red reclines & drags Blue's wrist ALL THE WAY BACK under Red's chin -> excruciating shoulder-socket wrench!
 const b=seated(looks[1],1,[184-2.5*crank,131],8-6*crank,
  [[20,-14-1.8*crank],[30,-6-1.0*crank]],[[32,8],[42,8]],[[16,-20],[22,-12]]);
 // Visible agonizing head tilt up-back + subtle 1.8px backward traction on Blue's wrenched right shoulder socket (0px neck detach!)
 b.angle-=13*crank;
 b.shoulders[0]=[b.shoulders[0][0]-1.8*crank*bArm,b.shoulders[0][1]+1.2*crank*bArm];
 placeLeg(b,b0,0,[b.hip[0]+24*bLeg,140.2],0,true,18);
 placeLeg(b,b0,1,[b.hip[0]+34*bLeg,140.4],0,true,18);
 ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
 b.matContact=1;

 const aHipX=b.hip[0]-Math.round(28*Math.min(1,aLeg))-3.5*crank;
 const a=seated(looks[0],1,[aHipX,128-1.5*crank],2-16*crank,
  [[18,-12],[14,6]],[[30,8],[34,8]],[[22,-18],[18,-24]]);
 placeLeg(a,a0,0,[Math.min(a.hip[0]+28*aLeg,b.hip[0]+10),Math.min(MAT_Y-3,b.hip[1]+4)],18,false,22);
 placeLeg(a,a0,1,[Math.min(a.hip[0]+24*aLeg,b.hip[0]+2),140.3],0,true,18);
 ensureShortsSafe(a,a0,0,false,22);ensureShortsSafe(a,a0,1,true,18);
 a.matContact=1;

 // Blue's trapped near right arm (j=0): elbow stays pinned LOW behind ribs as fulcrum while wrist is cranked way back-left under Red's chin!
 b.grip=.84;
 const trapWristA=plus(b.shoulders[0],-8.2*bArm,-6.8*bArm);
 const trapWristB=plus(b.shoulders[0],-18.2*bArm,-8.2*bArm);
 const trapWrist=mix(trapWristA,trapWristB,crank);
 const trapPole=plus(b.shoulders[0],lerp(-4,-8,crank)*bArm,lerp(16,12,crank)*bArm);
 setArmFlush(b,b0,0,clampReach(b.shoulders[0],trapWrist,20.5*bArm),trapPole,0);

 // Blue's far left arm (j=1): folded tightly across chest/under chin bracing against the shoulder crank!
 setArmFlush(b,b0,1,clampReach(b.shoulders[1],plus(b.chin,-4,5),19*bArm),plus(b.shoulders[1],6,14),0);

 // Red's far arm (j=1, behind Blue): stabilizes Blue's far shoulder/neck so Blue cannot roll out!
 a.grip=.96;
 setFistExact(a,a0,1,clampReach(a.shoulders[1],plus(b.shoulders[1],-5,-3),19.5*aArm),plus(a.shoulders[1],4,-4));

 // Red's bright near arm (j=0, painted ON TOP via mask 32): red glove locked DEAD-CENTER over Blue's trapped wrist, prying it smoothly back!
 // Uses setArmFlush so u=1.00x, f=1.00x across all extreme height ratios (155v205 & 205v155) while fist lands cleanly over b.hands[0]!
 const redWristGoal=plus(b.hands[0],-3.8*aArm,4.0*aArm);
 const redGrabPole=plus(a.shoulders[0],lerp(-1,-5,crank)*aArm,16*aArm);
 setArmFlush(a,a0,0,clampReach(a.shoulders[0],redWristGoal,18.5*aArm),redGrabPole,0);
 if(f>=76&&f<=94)a.impactGlove={hand:0,length:lerp(1.16,1.34,crank),width:lerp(1.12,1.28,crank)};

 return [a,b];
}

function leviathanCrucifix(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,ensureShortsSafe,
  setArmFlush,setFistExact,guardArms,blendToIdle,blendPosesClean,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus,clamp,MAT_Y}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-106)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-106)%idleLen,looks[1],1);

 if(!clean){
  const rush=pulse(f,4,20,44);
  const aX=a0.hip[0]+(guard?18:24)*rush;
  const aY=a0.hip[1]+6*rush*aLeg;
  let a=rigBody(a0,[aX,aY],14*rush,{headDelta:-4*rush});
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,11,af0+(guard?18:24),5.0],[32,43,af0,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[6,15,af1+(guard?14:18),5.0],[36,47,af1,5.0]],f,R));
  const bBack=evade?26*phase(f,10,20)*(1-phase(f,36,48)):6*pulse(f,15,21,38);
  let b=rigBody(b0,[b0.hip[0]+bBack,b0.hip[1]+(guard?5*pulse(f,15,21,36)*bLeg:0)],guard?10*pulse(f,15,21,36):-10*pulse(f,10,20,40));
  applyWalkLeg(b,b0,0,dashFoot(bf0,evade?[[10,19,bf0+26,5.2],[36,46,bf0,5.2]]:guard?[[15,22,bf0+6,5.0],[34,42,bf0,5.0]]:[],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,evade?[[13,22,bf1+26,5.2],[39,49,bf1,5.2]]:guard?[[17,24,bf1+6,5.0],[36,44,bf1,5.0]]:[],f,R));
  if(rush>.1){
   a.grip=.88*rush;
   setArmFlush(a,a0,0,mix(plus(a.head,12,2),plus(b.head,-4,2),rush),plus(a.shoulders[0],6,14));
   setArmFlush(a,a0,1,mix(plus(a.head,8,4),plus(b.chin,-2,4),rush),plus(a.shoulders[1],2,14));
  }else guardArms(a,a0,0,0);
  if(guard&&rush>.1){
   b.grip=.84*rush;
   setArmFlush(b,b0,0,plus(a.shoulders[0],2,-2),plus(b.shoulders[0],-6,12));
   setArmFlush(b,b0,1,plus(a.head,2,2),plus(b.shoulders[1],-4,12));
  }else guardArms(b,b0,0,0);
  if(f>=48){
   a=blendToIdle(a,idlePose(data,Math.max(0,f-48)%idleLen,looks[0],0),phase(f,48,58));
   b=blendToIdle(b,idlePose(data,Math.max(0,f-48)%idleLen,looks[1],1),phase(f,48,58));
  }
  return {poses:[a,b],point:a.hands[0].slice(),trail:[],response,order:[1,0],layers:[[1,63],[0,63]]};
 }

 // === ACT 1 (F0..24): Standing Collar-Tie Clinch Snap-Down (clinch@20) ===
 if(f<=24){
  const jabB=pulse(f,5,11,17);
  const snap=whipEase(phase(f,13,22));
  const stepX=Math.round(22*Math.min(1,aLeg));
  let a=rigBody(a0,[lerp(a0.hip[0],a0.hip[0]+stepX,whipEase(phase(f,2,14))),a0.hip[1]+5*pulse(f,10,16,24)*aLeg],10*pulse(f,10,16,24));
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,11,af0+stepX,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[6,15,af1+Math.round(stepX*.8),5.0]],f,R));
  let b=rigBody(b0,[b0.hip[0]-6*jabB-6*snap,b0.hip[1]+6*snap*bLeg],12*jabB+20*snap,{headDelta:8*snap});
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[6,15,bf0-6,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[],f,R));

  if(f>=11){
   a.grip=.94*snap;
   setFistExact(a,a0,0,mix(plus(a.head,12,2),plus(b.head,-2,2),snap),plus(a.shoulders[0],6,10));
   setFistExact(a,a0,1,mix(plus(a.head,8,4),plus(b.shoulders[0],-2,2),snap),plus(a.shoulders[1],6,12));
  }else guardArms(a,a0,0,0);

  if(f>=15){
   const def=phase(f,15,21);
   b.grip=.84*def;
   setFistExact(b,b0,0,mix(plus(b.head,-16,0),plus(a.elbows[0],2,2),def),plus(b.shoulders[0],-6,12));
   setFistExact(b,b0,1,mix(plus(b.head,-8,4),plus(a.shoulders[0],4,2),def),plus(b.shoulders[1],-2,14));
  }else if(f>=5){
   setArmFlush(b,b0,0,mix(plus(b.head,-10,2),plus(b.head,-30,-4),jabB),plus(b.shoulders[0],-4,12));
   setArmFlush(b,b0,1,plus(b.head,-8,4),plus(b.shoulders[1],2,16));
  }else guardArms(b,b0,0,0);
  return {poses:[a,b],point:a.hands[0].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // === ACT 2 (F25..44): Inside Leg-Trip Takedown -> Crash into Full Top Mount (trip@42) ===
 if(f<=44){
  const t=whipEase(phase(f,25,42));
  const stepX=Math.round(22*Math.min(1,aLeg));
  const aStart=rigBody(a0,[a0.hip[0]+stepX,a0.hip[1]+3*aLeg],8);
  placeLeg(aStart,a0,0,[af0+stepX,140.2],0,true,18);
  placeLeg(aStart,a0,1,[af1+Math.round(stepX*.8),140.4],0,true,18);
  const bStart=rigBody(b0,[b0.hip[0]-6,b0.hip[1]+6*bLeg],20,{headDelta:8});
  placeLeg(bStart,b0,0,[bf0-6,140.2],0,true,18);
  placeLeg(bStart,b0,1,[bf1,140.4],0,true,18);
  aStart.grip=.94;
  setFistExact(aStart,a0,0,plus(bStart.head,-2,2),plus(aStart.shoulders[0],6,10));
  setFistExact(aStart,a0,1,plus(bStart.shoulders[0],-2,2),plus(aStart.shoulders[1],6,12));
  bStart.grip=.84;
  setFistExact(bStart,b0,0,plus(aStart.elbows[0],2,2),plus(bStart.shoulders[0],-6,12));
  setFistExact(bStart,b0,1,plus(aStart.shoulders[0],4,2),plus(bStart.shoulders[1],-2,14));

  const [mA,mB]=buildMountPair(looks,a0,b0,{f},R);
  const a=blendPosesClean(aStart,mA,t,a0);
  const b=blendPosesClean(bStart,mB,t,b0);
  // Dynamic leg-trip arc on Blue while tumbling backward onto the mat (F28..41)!
  const tripArc=Math.sin(Math.PI*phase(f,27,42))*10;
  if(tripArc>.8){
   b.hip[1]-=tripArc;b.head[1]-=tripArc;b.chin[1]-=tripArc;
   for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])b[k]=b[k].map(v=>[v[0],v[1]-tripArc]);
   const sb=b.belt;b.belt=(x,y)=>{const q=sb(x,y);return [q[0],q[1]-tripArc];};
   b.soles=b.soles.map(s=>(x,y)=>{const q=s(x,y);return [q[0],q[1]-tripArc];});
   placeLeg(b,b0,0,b.soles[0](4,2.3),14,false,20);
   placeLeg(b,b0,1,b.soles[1](4,2.3),16,false,22);
  }
  a.matContact=Math.max(.5,t);b.matContact=Math.max(.5,t);
  if(f>=41)b.hurt=1;
  const point=f>=41?[b.hip[0],MAT_Y-2]:a.hands[0].slice();
  return {poses:[a,b],point,trail:[],impactFrame:null,response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // === ACT 3A (F45..63): MONSTER Full-Mount Ground-and-Pound Overhead Cross Smash (pound@58..61)! ===
 if(f<=63){
  const coilP=phase(f,47,54)*(1-phase(f,55,58));
  const hitP=f<56?0:f===56?.48:f===57?.82:f<=61?1.0:(1-phase(f,61,64));
  const [a,b]=buildMountPair(looks,a0,b0,{coilP,hitP,f},R);
  const point=a.fists[0].slice();
  const trail=f>=57&&f<=60?[plus(a.head,-4,-20),point]:[];
  let impactFrame=null;
  if(f===58||f===59)impactFrame={phase:f-58,ink:'#041416',accent:f===58?'#14b8a6':'#fbbf24',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.2};
  const hitstopJitter=(f>=60&&f<=61)?(f%2?1.8:-1.5):0;
  const defenderSquash=f===58?{sx:1.12,sy:.86}:null;
  return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers:[[0,1|2|4|8],[1,63],[0,16|32]]};
 }

 // === ACT 3B-TRANSITION (F64..69): Stunned Blue Turns Away -> Seamless Back-Mount Wrist Capture! ===
 if(f<=69){
  const tr=whipEase(phase(f,63,69));
  const [mA,mB]=buildMountPair(looks,a0,b0,{coilP:0,hitP:0,f:63},R);
  const [rA,rB]=buildBackChokePair(looks,a0,b0,{crank:0,f},R);
  const a=blendPosesClean(mA,rA,tr,a0);
  const b=blendPosesClean(mB,rB,tr,b0);
  // Keep b's head seated cleanly on b's torso neck axis across the d=-1 -> d=+1 roll flip (0px neck detachment!)
  const bt=b.size?.torso||1,rad=Math.PI/180,bc=Math.cos(b.lean*rad),bs=Math.sin(b.lean*rad);
  b.head=[b.hip[0]+b.d*(1.5*bt*bc+34*bt*bs),b.hip[1]+1.5*bt*bs-34*bt*bc];
  a.matContact=1;b.matContact=1;b.hurt=1;
  return {poses:[a,b],point:b.shoulders[0].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[0,1|2|4|8|16],[1,63],[0,32]]};
 }

 // === ACT 3C (F70..95): Back-Mount Hammerlock Shoulder Crank (choke@76 -> Slow Agonizing Pull F76..95, ZERO tremor!) ===
 if(f<=95){
  // Weighted 3-stage heavy torque curve:
  //   F70..75: Lock wrist firmly (crank 0.00 -> 0.12)
  //   F76..83: First deep wrench into shoulder limit (0.12 -> 0.56)
  //   F83..87: Heavy isometric strain against resistance (0.56 -> 0.66)
  //   F87..94: Resistance breaks -> slow crushing final pull all the way under Red's chin (0.66 -> 1.00)!
  const crank=f<=75?lerp(0,.12,ease(phase(f,70,75)))
   :f<=83?lerp(.12,.56,ease(phase(f,75,83)))
   :f<=87?lerp(.56,.66,phase(f,83,87))
   :lerp(.66,1.0,ease(phase(f,87,94)));
  const [a,b]=buildBackChokePair(looks,a0,b0,{crank:clamp(crank,0,1),f},R);
  b.hurt=1;
  const point=plus(b.shoulders[0],-3,-2);
  let impactFrame=null;
  if(f===76||f===77)impactFrame={phase:f-76,ink:'#060c1c',accent:f===76?'#06b6d4':'#c084fc',rim:'#ffffff',cx:point[0],cy:point[1],rot:.25};
  return {poses:[a,b],point,trail:[],impactFrame,hitstopJitter:0,defenderSquash:null,response,order:[1,0],layers:[[0,1|2|4|8|16],[1,63],[0,32]]};
 }

 // === ACT 4 (F96..115): Clean Release & Stand-Up (seamless crank 1.0 -> 0 handoff from F95!) ===
 if(f>=107){
  let a=blendToIdle(a0,aIdleNow,phase(f,107,115));
  let b=blendToIdle(b0,bIdleNow,phase(f,107,115));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
  ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
  return {poses:[a,b],point:b.head.slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[1,63],[0,63]]};
 }
 const up=ease(phase(f,95,107));
 const [rA,rB]=buildBackChokePair(looks,a0,b0,{crank:1-up,f:95},R);
 const a=blendPosesClean(rA,a0,up,a0);
 const b=blendPosesClean(rB,b0,up,b0);
 a.matContact=Math.max(.35,1-up);b.matContact=Math.max(.35,1-up);
 return {poses:[a,b],point:b.shoulders[0].slice(),trail:[],impactFrame:null,response,order:[1,0],layers:[[0,1|2|4|8|16],[1,63],[0,32]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. KICKBOXING W3: tempest-question (템페스트 퀘스천 콤비네이션 · 122F · straight@18, calf@34, high@58, side@82)
//    V3 Upgrade: Beat 4 (side@82) is now an OPPOSITE-LEG (j=1) FAST 180° SPINNING BACK KICK (뒤돌려차기 / USHIRO-GERI!)
//    Lead leg (j=0) plants firmly as pivot axis -> lightning 180° back-exposed spin -> OPPOSITE REAR LEG (j=1) blasts
//    straight horizontally with 1.88x Sakuga reach & 2.28x giant bare heel, launching Blue flying +46px & shoving +26px EVEN ON GUARD!
// ═════════════════════════════════════════════════════════════════════════════
function tempestQuestion(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setKickLeg,scaleFootFromAnkle,
  ensureShortsSafe,setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-111)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-111)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const crHit=clean?pulse(f,17,19,27):0;
 const cfHit=clean?pulse(f,33,35,44):0;
 const lowBait=clean?phase(f,46,51)*(1-phase(f,56,58)):0;
 const qHit=clean?(f<58?0:f===58?1.0:f===59?.92:f<=62?.84:pulse(f,57,62,74)):0;
 const sHit=clean?(f<82?0:f===82?1.0:f===83?.96:f<=87?.90:pulse(f,81,87,102)):0;
 const sGuardPush=guard?(f<82?0:whipEase(phase(f,82,94))*(1-ease(phase(f,100,112)))):0;
 const bEv=evade?phase(f,44,54)*(1-phase(f,98,112)):0;

 const bCleanBlast=6*whipEase(phase(f,18,26))+6*whipEase(phase(f,34,42))+16*whipEase(phase(f,58,72))+46*whipEase(phase(f,82,96))-74*ease(phase(f,100,113));
 const bGuardTravel=6*pulse(f,57,61,74)+26*sGuardPush;
 const bTravel=clean?bCleanBlast:evade?(32*bEv):bGuardTravel;
 const bFlyAir=clean&&f>=83&&f<=93?Math.sin(Math.PI*phase(f,83,93))*11:0;

 const bX=b0.hip[0]+bTravel;
 const bY=b0.hip[1]+(clean?(6*cfHit*bLeg+5*lowBait*bLeg+6*pulse(f,59,64,74)*bLeg-bFlyAir+settleSpring(f,93,5.0)*bLeg):guard?(5*pulse(f,57,61,74)*bLeg+6.5*sGuardPush*bLeg):0);
 const bLean=clean?(-20*crHit+12*cfHit+14*lowBait-36*qHit+28*sHit):evade?(-12*bEv):(8*pulse(f,57,61,74)+14*sGuardPush);
 const bHeadDelta=clean?(-30*crHit+8*lowBait-50*qHit+20*sHit):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean&&qHit>.5)snapHead(b,8*qHit,-5*qHit);
 if(clean&&sHit>.5)snapHead(b,6*sHit,4*sHit);

 if(clean){
  if(f>=34&&f<=40){
   const sw=pulse(f,34,36,40);
   placeLeg(b,b0,0,[bf0+6+6*phase(f,34,40)+3*sw,140.4-5.0*sw],12*sw,sw<.2,22,true);
   applyWalkLeg(b,b0,1,dashFoot(bf1,[[19,26,bf1+6,5.0],[36,43,bf1+12,5.0]],f,R));
  }else if(f>=83&&f<=92){
   const fl=phase(f,83,92);
   const landA=phase(f,89,92);
   placeLeg(b,b0,0,[lerp(bf0+28,bf0+74,whipEase(fl))-6*(1-landA),lerp(Math.min(134,b.hip[1]+26*bLeg),140.2,landA)],lerp(18,0,landA),landA>.85,22);
   placeLeg(b,b0,1,[lerp(bf1+28,bf1+74,whipEase(fl))+4*(1-landA),lerp(Math.min(135,b.hip[1]+28*bLeg),140.4,landA)],lerp(16,0,landA),landA>.85,22);
  }else{
   applyWalkLeg(b,b0,0,dashFoot(bf0,[[18,25,bf0+6,5.0],[34,41,bf0+12,5.0],[58,68,bf0+28,5.4],[82,92,bf0+74,5.8],[100,112,bf0,5.4]],f,R));
   applyWalkLeg(b,b0,1,dashFoot(bf1,[[20,27,bf1+6,5.0],[36,43,bf1+12,5.0],[61,71,bf1+28,5.4],[84,94,bf1+74,5.8],[103,115,bf1,5.4]],f,R));
  }
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[44,53,bf0+32,5.5],[98,110,bf0,5.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[47,56,bf1+32,5.5],[101,113,bf1,5.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[57,65,bf0+6,5.0],[72,78,bf0,5.0],[82,88,bf0+16,5.0],[89,95,bf0+26,5.0],[100,111,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[59,67,bf1+6,5.0],[74,80,bf1,5.0],[84,90,bf1+16,5.0],[91,97,bf1+26,5.0],[103,114,bf1,5.2]],f,R));
 }

 if(lowBait>.12){
  setArmFlush(b,b0,0,plus(b.hip,-14,-2),plus(b.shoulders[0],-6,16));
  setArmFlush(b,b0,1,plus(b.hip,-8,4),plus(b.shoulders[1],-2,16));
 }else if(guard&&f>=76&&f<=100){
  setArmFlush(b,b0,0,plus(b.hip,-12,-14),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.hip,-8,-10),plus(b.shoulders[1],-4,14));
 }else if(guard&&f>=52&&f<=72){
  guardArms(b,b0,10,6);
 }else if(clean&&((f>=58&&f<=72)||(f>=82&&f<=98))){
  setArmFlush(b,b0,0,plus(b.shoulders[0],-12,-6),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.shoulders[1],14,-4),plus(b.shoulders[1],8,14));
 }else guardArms(b,b0,f>=14&&f<=26?8:0,0);
 if(clean&&((f>=18&&f<=24)||(f>=34&&f<=40)||(f>=58&&f<=73)||(f>=82&&f<=98)))b.hurt=1;
 if(f>=111)b=blendToIdle(b,bIdleNow,phase(f,111,121));

 // === ATTACKER (a): Cross (18) -> Calf (34, j=0) -> Question-Mark High (58, j=0) -> ★4th Beat OPPOSITE-LEG (j=1) 180° SPINNING BACK KICK (82)! ===
 const stepIn=Math.round(18*Math.min(1,aLeg));
 const pivFootX=af0+stepIn+6;
 const crDrive=pulse(f,15,19,24);
 const cfShift=pulse(f,30,35,41);
 const qChamber=coilEase(phase(f,44,53))*(1-phase(f,54,57));
 const qWhip=f<=55?0:f===56?.45:f===57?.80:f<=62?1.0:(1-phase(f,62,69));
 const sChamber=coilEase(phase(f,70,78))*(1-phase(f,79,81));
 const sWhip=f<=78?0:f===79?.48:f===80?.82:f<=87?1.0:(1-phase(f,87,96));
 const retT=ease(phase(f,98,111));

 let aX,aY,aLean,aYaw=0;
 if(f<=42){
  aX=lerp(a0.hip[0],a0.hip[0]+stepIn,whipEase(phase(f,2,11)))+6*crDrive+4*cfShift;
  aY=a0.hip[1]+4*crDrive*aLeg+3*cfShift*aLeg;
  aLean=18*crDrive-10*cfShift;
 }else if(f<=69){
  aX=a0.hip[0]+stepIn+4*qChamber-6*qWhip+6*phase(f,62,69);
  aY=a0.hip[1]+4.5*qChamber*aLeg+3*qWhip*aLeg+settleSpring(f,68,3.2)*aLeg;
  aLean=10*qChamber-34*qWhip;
 }else if(f<=96){
  // ★ OPPOSITE-LEG SPINNING BACK KICK (뒤돌려차기):
  //   F70..78: Fast 180° spin (aYaw: 0 -> PI, effD flips to -1 showing back!)
  //   F79..87: Back-turned spinning back kick blast (+28° lean away from Blue in effD=-1 space -> kicking leg j=1 shoots RIGHT like a cannon!)
  //   F88..96: Smooth spin-through back to facing right (aYaw: PI -> 2*PI)!
  if(f<=78)aYaw=Math.PI*whipEase(phase(f,70,78));
  else if(f<=87)aYaw=Math.PI;
  else aYaw=Math.PI+Math.PI*whipEase(phase(f,88,96));
  const turnedBack=Math.cos(aYaw)<0;
  aX=a0.hip[0]+stepIn+6+8*sWhip;
  aY=a0.hip[1]+(4.0*sChamber+4.0*sWhip+settleSpring(f,95,3.8))*aLeg;
  // When effD=-1 (turnedBack), positive aLean tilts torso LEFT (away from Blue) creating textbook horizontal spinning back kick line!
  aLean=turnedBack?(10*sChamber+30*sWhip):(-8*sChamber);
 }else{
  aX=lerp(a0.hip[0]+stepIn+6,a0.hip[0],retT);
  aY=a0.hip[1]+settleSpring(f,109,2.2)*aLeg;
  aLean=0;
 }
 let a=rigBody(a0,[aX,aY],aLean,{yaw:aYaw,headDelta:f>=74&&f<=88?-aLean*.45:-aLean*.35});
 // Spot the target over the back shoulder during the 180° spinning back kick!
 if(f>=75&&f<=88)a.headTurn=.22;

 if(f<=27){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,10,af0+stepIn,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,13,af1+stepIn-4,5.0]],f,R));
 }else if(f<=42){
  placeLeg(a,a0,1,[af1+stepIn-4,140.4],0,true,18);
  const lkSnap=f<=32?0:f===33?.68:f<=37?1.0:(1-phase(f,37,42));
  if(lkSnap>.05){
   const calfPt=mix([af0+stepIn+6,133],[b.knees[0][0]+2,b.knees[0][1]+8],whipEase(lkSnap));
   setKickLeg(a,a0,0,calfPt,36,false,clean?(f===34?1.38:f===35?1.24:1.10):1.06,.92);
   if(clean&&f>=34&&f<=37){scaleFootFromAnkle(a,0,f===34?1.76:f===35?1.48:1.28);if(f<=35)a.sakugaLeg=0;}
  }else placeLeg(a,a0,0,[af0+stepIn+(f>=38?6:0),f>=38?135.4:137-2.0*phase(f,27,32)],10,f<29,20,true);
 }else if(f<=69){
  placeLeg(a,a0,1,[af1+stepIn-4,140.4],0,true,18);
  if(f<=53){
   const ch=coilEase(phase(f,43,53));
   placeLeg(a,a0,0,mix([af0+stepIn+6,135],[a.hip[0]+20,a.hip[1]+10],ch),lerp(12,28,ch),false,28);
  }else if(f<=62){
   const flipT=f<=55?phase(f,53,55):f===56?.65:f===57?.86:1.0;
   const lowOrigin=[a.hip[0]+22,Math.min(126,a.hip[1]-4)];
   const highApex=[b.head[0]-8,Math.max(18,b.head[1]-26)];
   const templePt=clean?plus(b.head,10,-2):guard?plus(b.fists[0],-2,-2):plus(a.hip,34,-14);
   const goalQ=f<=56?mix(lowOrigin,highApex,flipT):mix(highApex,templePt,whipEase(phase(f,55,58)));
   const kExt=clean?(f===58?1.66:f===59?1.46:1.14):1.08;
   setKickLeg(a,a0,0,goalQ,f<=56?18:44,false,kExt,.95);
   if(clean&&f>=58&&f<=62){
    scaleFootFromAnkle(a,0,f===58?2.06:f===59?1.74:f===60?1.54:1.34);
    if(f<=59)a.sakugaLeg=0;
   }
  }else{
   // Plant lead leg (j=0) FIRMLY forward onto pivFootX at F68..69 to launch the opposite-leg spinning back kick!
   const dn=ease(phase(f,62,69));
   placeLeg(a,a0,0,mix([b.head[0]+2,b.head[1]+6],[pivFootX,140.4],dn),lerp(20,0,dn),dn>.82,20);
  }
 }else if(f<=96){
  // ★ BEAT 4: LEAD LEG (j=0) PINNED AS PIVOT AXIS -> OPPOSITE REAR LEG (j=1) EXPLODES IN A 180° SPINNING BACK KICK (뒤돌려차기!)
  placeLeg(a,a0,0,[pivFootX,140.4],0,true,18);
  if(f<=78){
   const ch=coilEase(phase(f,70,78));
   placeLeg(a,a0,1,mix([af1+stepIn-4,140.4],[a.hip[0]-2*aLeg,a.hip[1]+8*aLeg],ch),lerp(0,14,ch),ch<.15,22);
  }else if(f<=87){
   const pSnap=f===79?.48:f===80?.82:1.0;
   const chamberPt=[a.hip[0]-2*aLeg,a.hip[1]+8*aLeg];
   const backKickTarget=clean?plus(b.hip,12,-10):guard?plus(b.hands[0],-2,0):plus(a.hip,44,-8);
   const kExt=clean?(f===82?1.88:f===83?1.62:1.16):guard?(f===82?1.56:f===83?1.36:1.12):1.10;
   setKickLeg(a,a0,1,mix(chamberPt,backKickTarget,whipEase(pSnap)),8,true,kExt,.95);
   if(f>=82&&f<=87){
    const fScale=clean?(f===82?2.28:f===83?1.94:f===84?1.72:f===85?1.54:f===86?1.36:1.22)
     :guard?(f===82?1.88:f===83?1.60:f===84?1.44:f===85?1.32:1.20):1.16;
    scaleFootFromAnkle(a,1,fScale);
    if((clean||guard)&&(f===82||f===83))a.sakugaLeg=1;
   }
  }else{
   const dn=ease(phase(f,87,96));
   placeLeg(a,a0,1,mix([a.hip[0]+28*aLeg,a.hip[1]-4],[af1+stepIn-2,140.4],dn),lerp(12,0,dn),dn>.84,18);
  }
 }else{
  applyWalkLeg(a,a0,0,dashFoot(pivFootX,[[98,110,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1+stepIn-2,[[101,113,af1,5.2]],f,R));
 }

 if(f>=10&&f<=25){
  const cSnap=f<=16?0:f===17?.70:f<=21?1.0:(1-phase(f,21,25));
  setArmFlush(a,a0,0,plus(a.head,10,3),plus(a.shoulders[0],2,16));
  const coilC=plus(a.head,6,2);
  const targC=clean?plus(b.head,6,-2):guard?plus(b.fists[0],-2,0):plus(a.head,28,-2);
  if(cSnap>.05){
   const gL=clean?(f===18?2.18:f===19?1.74:f===20?1.52:f===21?1.32:1):1;
   const gW=clean?(f===18?1.86:f===19?1.48:f===20?1.32:f===21?1.18:1):1;
   applySakugaPunch(a,a0,1,mix(coilC,targC,whipEase(cSnap)),plus(a.shoulders[1],6,10),
    {stretch:clean?(f===18?.72:f===19?.36:0):0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:clean&&(f===18||f===19)},R);
  }else{
   a.handDrive=[1,1];
   setArmFlush(a,a0,1,coilC,plus(a.shoulders[1],0,16));
  }
 }else if(f>=48&&f<=94){
  a.handDrive=[1,1];
  // Tight athletic guard tucked smoothly to chest/jaw during both Question-Mark High Kick & 180° Spinning Back Kick!
  setArmFlush(a,a0,0,plus(a.head,a.d*10,5),plus(a.shoulders[0],a.d*3,16));
  setArmFlush(a,a0,1,plus(a.head,a.d*12,2),plus(a.shoulders[1],a.d*4,14));
 }else guardArms(a,a0,0,0);

 if(f>=111){
  a=blendToIdle(a,aIdleNow,phase(f,111,121));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 }

 const point=beat.kind==='straight'?a.fists[1].slice():beat.kind==='side'?a.soles[1](-3,1.8):a.soles[0](7,0);
 const trail=beat.kind==='straight'&&f>=17&&f<=20?[plus(a.shoulders[1],-6,0),a.fists[1].slice()]
  :beat.kind==='high'&&f>=56&&f<=60?[[a.hip[0]+22,a.hip[1]+4],[b.head[0]-8,Math.max(18,b.head[1]-26)],a.soles[0](7,0)]
  :beat.kind==='side'&&f>=80&&f<=84?[a.hip.slice(),a.knees[1].slice(),point]:[];
 let impactFrame=null;
 if(clean&&(f===58||f===59))impactFrame={phase:f-58,ink:'#060c1e',accent:f===58?'#38bdf8':'#fbbf24',rim:'#ffffff',cx:point[0],cy:point[1],rot:.24};
 if(clean&&(f===82||f===83))impactFrame={phase:f-82,ink:'#080c1c',accent:f===82?'#fbbf24':'#38bdf8',rim:'#ffffff',cx:point[0],cy:point[1],rot:.04};
 const hitstopJitter=(clean&&((f>=20&&f<=21)?(f%2?1.2:-1.0):(f>=60&&f<=62)?(f%2?1.7:-1.4):(f>=84&&f<=87)?(f%2?2.1:-1.8):0))
  ||(guard&&(f>=83&&f<=86)?(f%2?1.5:-1.2):0)||0;
 const defenderSquash=clean?(f===58?{sx:.89,sy:1.09}:f===82?{sx:.84,sy:1.14}:null):null;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers:[[1,63],[0,63]]};
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. MUAY THAI W3: indra-tiger-knee (인드라 옹박 타이거 엘보 · 104F · front@18, straight@36, elbow@60)
//    V3 Upgrade: Beat 2 (F36) converted into a MASSIVE FULL-EXTENSION POWER CROSS PUNCH (applySakugaPunch +88% reach,
//    2.44x giant red glove punching all the way through Blue's chin — ZERO shoulder-ramming illusion!)
// ═════════════════════════════════════════════════════════════════════════════
function indraTigerKnee(data,looks,f,beat,response,R){
 const {restPair,rigBody,applyWalkLeg,placeLeg,setKickLeg,scaleFootFromAnkle,
  ensureShortsSafe,setArmFlush,guardArms,blendToIdle,idlePose,BASE_IDS,
  phase,pulse,ease,lerp,mix,plus}=R;
 const [a0,b0]=restPair(data,looks);
 const clean=response==='yield',guard=response==='guard',evade=response==='evade';
 const af0=a0.soles[0](4,2.3)[0],af1=a0.soles[1](4,2.3)[0];
 const bf0=b0.soles[0](4,2.3)[0],bf1=b0.soles[1](4,2.3)[0];
 const aLeg=a0.size?.leg||1,bLeg=b0.size?.leg||1;
 const idleLen=data.clips.idle[BASE_IDS[looks[0].base]].length;
 const aIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[0],0);
 const bIdleNow=idlePose(data,Math.max(0,f-93)%idleLen,looks[1],1);

 // === DEFENDER (b) ===
 const teepHit=clean?(f<18?0:f===18?1.0:f<=21?.90:pulse(f,17,21,29)):0;
 const punchHit=clean?(f<36?0:f===36?1.0:f===37?.94:f<=40?.88:pulse(f,35,40,48)):0;
 const stepWeight=clean?pulse(f,46,49,53):0;
 const tigerHit=clean?(f<60?0:f===60?1.0:f===61?.96:f<=65?.92:pulse(f,59,65,82)):0;
 const bEv=evade?phase(f,44,54)*(1-phase(f,78,94)):0;
 const bTravel=clean?(16*whipEase(phase(f,18,26))+8*whipEase(phase(f,36,44))+14*whipEase(phase(f,60,74))-38*ease(phase(f,80,94)))
  :evade?(30*bEv):(6*pulse(f,59,63,76));
 const bX=b0.hip[0]+bTravel;
 const bY=b0.hip[1]+(clean?(8.0*teepHit*bLeg+6.5*punchHit*bLeg+5.5*stepWeight*bLeg+11.5*tigerHit*bLeg):guard?(6*pulse(f,59,63,76)*bLeg):0);
 const bLean=clean?(24*teepHit-26*punchHit+12*stepWeight+24*tigerHit):evade?(-12*bEv):(10*pulse(f,59,63,76));
 const bHeadDelta=clean?(18*teepHit-44*punchHit+46*tigerHit):0;
 let b=rigBody(b0,[bX,bY],bLean,{headDelta:bHeadDelta});
 if(clean&&punchHit>.5)snapHead(b,8*punchHit,-5*punchHit);
 if(clean&&tigerHit>.5)snapHead(b,6*tigerHit,9*tigerHit);

 if(clean){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[18,25,bf0+16,5.2],[36,43,bf0+24,5.0],[60,70,bf0+38,5.2],[80,92,bf0,5.2]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[20,27,bf1+16,5.2],[38,45,bf1+24,5.0],[62,72,bf1+38,5.2],[83,95,bf1,5.2]],f,R));
  ensureShortsSafe(b,b0,0,true,18);ensureShortsSafe(b,b0,1,true,18);
 }else if(evade){
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[44,53,bf0+30,5.5],[78,89,bf0,5.5]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[47,56,bf1+30,5.5],[81,92,bf1,5.5]],f,R));
 }else{
  applyWalkLeg(b,b0,0,dashFoot(bf0,[[59,67,bf0+6,5.0],[75,84,bf0,5.0]],f,R));
  applyWalkLeg(b,b0,1,dashFoot(bf1,[[61,69,bf1+6,5.0],[77,86,bf1,5.0]],f,R));
 }
 if(guard&&f>=54&&f<=74){
  setArmFlush(b,b0,0,plus(b.head,-4,-14),plus(b.shoulders[0],-10,-2));
  setArmFlush(b,b0,1,plus(b.head,4,-14),plus(b.shoulders[1],-6,-2));
 }else if(clean&&f>=60&&f<=78){
  setArmFlush(b,b0,0,plus(b.head,-10,-2),plus(b.shoulders[0],-6,12));
  setArmFlush(b,b0,1,plus(b.head,6,0),plus(b.shoulders[1],4,14));
 }else guardArms(b,b0,f>=34&&f<=46?6:0,0);
 if(clean&&((f>=18&&f<=25)||(f>=36&&f<=45)||(f>=60&&f<=80)))b.hurt=1;
 if(f>=94)b=blendToIdle(b,bIdleNow,phase(f,94,103));

 // === ATTACKER (a) ===
 const step1=Math.round(14*Math.min(1,aLeg));
 const step2=step1+Math.round(16*Math.min(1,aLeg));
 const landX=b0.hip[0]-(evade?22:26);
 const kneePadX=b.knees[0][0]-2,kneePadY=Math.min(126,b.knees[0][1]-4);
 const inVault=f>=46&&f<=69;
 const teepCh=coilEase(phase(f,9,15))*(1-phase(f,16,18));
 const teepPush=f<=15?0:f===16?.42:f===17?.78:f<=21?1.0:(1-phase(f,21,25));
 const punchCoil=coilEase(phase(f,28,34))*(1-phase(f,34,36));
 const punchDrive=f<=34?0:f===35?.74:f<=40?1.0:(1-phase(f,40,45));

 let aX,aY,aLean;
 if(f<=25){
  aX=lerp(a0.hip[0],a0.hip[0]+step1,whipEase(phase(f,2,10)))+10*teepPush;
  aY=a0.hip[1]+(4.0*teepCh+3.0*teepPush)*aLeg;
  aLean=6*teepCh-28*teepPush;
 }else if(f<=45){
  // Deep coil back (-16°) -> explosive forward lunge (+24°) driving a REAL FULL-EXTENSION POWER PUNCH!
  aX=lerp(a0.hip[0]+step1,a0.hip[0]+step2,whipEase(phase(f,25,33)))-4*punchCoil+8*punchDrive;
  aY=a0.hip[1]+(4.5*punchCoil+5.5*punchDrive)*aLeg;
  aLean=-16*punchCoil+24*punchDrive;
 }else if(f<=72){
  if(f<=50){
   const st=whipEase(phase(f,45,49));
   aX=lerp(a0.hip[0]+step2,kneePadX-14,st);
   aY=lerp(a0.hip[1],kneePadY-30*aLeg,st);
   aLean=lerp(6,16,st);
  }else if(f<=58){
   const vt=whipEase(phase(f,50,56));
   aX=lerp(kneePadX-14,landX+4,vt);
   aY=lerp(kneePadY-30*aLeg,44,vt);
   aLean=lerp(16,-24,vt);
  }else if(f<=65){
   const dive=whipEase(phase(f,58,60));
   aX=lerp(landX+4,landX,dive);
   aY=lerp(44,72,dive)+4*phase(f,61,65);
   aLean=lerp(-24,32,dive);
  }else{
   const drop=whipEase(phase(f,65,70));
   aX=landX;
   aY=lerp(76,a0.hip[1],drop)+settleSpring(f,70,6.2)*aLeg;
   aLean=lerp(32,4,drop);
  }
 }else{
  aX=lerp(landX,a0.hip[0],ease(phase(f,78,94)));
  aY=a0.hip[1]+settleSpring(f,92,2.2)*aLeg;
  aLean=lerp(4,0,ease(phase(f,72,78)));
 }
 let a=rigBody(a0,[aX,aY],aLean,{fullBody:f>=51&&f<=66,headDelta:inVault?8:-aLean*.3});

 if(f<=10){
  applyWalkLeg(a,a0,0,dashFoot(af0,[[2,9,af0+step1,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1,[[5,10,af1+step1-4,5.0]],f,R));
 }else if(f<=25){
  placeLeg(a,a0,1,[af1+step1-4,140.4],0,true,18);
  if(f<=15){
   const ch=coilEase(phase(f,10,15));
   placeLeg(a,a0,0,mix([af0+step1,140.4],[a.hip[0]+10*aLeg,a.hip[1]-10*aLeg],ch),lerp(0,28,ch),false,30);
  }else if(f<=22){
   const gutPt=mix([a.hip[0]+10*aLeg,a.hip[1]-10*aLeg],[b.hip[0]+4,b.hip[1]-10],whipEase(teepPush));
   setKickLeg(a,a0,0,gutPt,20,false,clean?(f===18?1.66:f===19?1.44:1.14):1.08,.94);
   if(clean&&f>=18&&f<=21){scaleFootFromAnkle(a,0,f===18?2.08:f===19?1.76:f===20?1.54:1.36);if(f<=19)a.sakugaLeg=0;}
  }else{
   const dn=ease(phase(f,22,25));
   placeLeg(a,a0,0,mix([a.hip[0]+22*aLeg,a.hip[1]],[af0+step1,140.4],dn),lerp(18,0,dn),dn>.82,22);
  }
 }else if(f<=45){
  applyWalkLeg(a,a0,0,dashFoot(af0+step1,[[25,33,af0+step2+4,5.0]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(af1+step1-4,[[27,35,af1+step2-4,5.0]],f,R));
 }else if(f<=70){
  if(f<=50){
   const st=whipEase(phase(f,45,48));
   placeLeg(a,a0,1,mix([af1+step2-4,140.4],[kneePadX,kneePadY],st),lerp(0,12,st),false,24);
   placeLeg(a,a0,0,[a.hip[0]+14,Math.min(134,a.hip[1]+16-10*st)],24,false,28);
  }else if(f<=67){
   const airS=phase(f,50,65);
   placeLeg(a,a0,0,[a.hip[0]+15,Math.min(134,a.hip[1]+18+4*airS)],22,false,28);
   placeLeg(a,a0,1,[a.hip[0]-18,Math.min(136,a.hip[1]+22+6*airS)],28,false,30);
  }else{
   const ld=ease(phase(f,67,70));
   placeLeg(a,a0,0,[lerp(a.hip[0]+14,landX+14,ld),lerp(Math.min(134,a.hip[1]+22),140.4,ld)],lerp(18,0,ld),ld>.82,22);
   placeLeg(a,a0,1,[lerp(a.hip[0]-14,landX-12,ld),lerp(Math.min(136,a.hip[1]+24),140.4,ld)],lerp(22,0,ld),ld>.82,24);
  }
 }else{
  applyWalkLeg(a,a0,0,dashFoot(landX+14,[[78,90,af0,5.2]],f,R));
  applyWalkLeg(a,a0,1,dashFoot(landX-12,[[81,93,af1,5.2]],f,R));
 }

 // Arms: Authentic Muay Thai Counterbalance Arm Whip on Teep -> ★REAL FULL-EXTENSION POWER PUNCH (F36) -> Meteor Jumping Tiger Elbow (F60)!
 if(f>=11&&f<=25){
  a.handDrive=[1,1];
  setArmFlush(a,a0,0,mix(plus(a.head,10,2),plus(a.hip,-6,10),whipEase(teepPush)),plus(a.shoulders[0],2-8*teepPush,16));
  setArmFlush(a,a0,1,plus(a.head,10,2),plus(a.shoulders[1],2,16));
 }else if(f>=28&&f<=44){
  // ★ REAL FULL-EXTENSION CANNON PUNCH (j=0 bright near arm!): pulls WAY back behind shoulder -> extends FULL LENGTH through Blue's chin!
  a.handDrive=[1,1];
  setArmFlush(a,a0,1,plus(a.head,10,3),plus(a.shoulders[1],2,16));
  const coilP=plus(a.shoulders[0],-14,4);
  const targP=clean?plus(b.head,10,-2):guard?plus(b.fists[0],-2,0):plus(a.shoulders[0],30,-2);
  if(punchDrive>.05){
   const gL=clean?(f===36?2.44:f===37?1.98:f===38?1.72:f===39?1.50:f===40?1.32:1):1;
   const gW=clean?(f===36?2.08:f===37?1.68:f===38?1.46:f===39?1.28:f===40?1.16:1):1;
   applySakugaPunch(a,a0,0,mix(coilP,targP,whipEase(punchDrive)),plus(a.shoulders[0],6,10),
    {stretch:clean?(f===36?.88:f===37?.46:0):0,gloveLen:gL,gloveWid:gW,drive:1,sakuga:clean&&(f===36||f===37)},R);
  }else{
   setArmFlush(a,a0,0,mix(plus(a.head,10,2),coilP,punchCoil),plus(a.shoulders[0],-6,14));
  }
 }else if(f>=48&&f<=71){
  const tSnap=f<=57?0:f===58?.52:f===59?.82:f<=65?1.0:(1-phase(f,65,71));
  a.handDrive=[1,0];
  setArmFlush(a,a0,0,mix(plus(a.head,12,6),plus(a.hip,-4,12),tSnap),plus(a.shoulders[0],4-6*tSnap,16));
  const skyE=plus(a.shoulders[1],-2,-28);
  const crownE=clean?plus(b.head,4,-4):guard?plus(b.hands[0],-2,-4):plus(a.shoulders[1],18,8);
  const eGoal=tSnap>.05?mix(skyE,crownE,whipEase(tSnap)):mix(plus(a.shoulders[1],4,4),skyE,coilEase(phase(f,48,57)));
  applyRazorElbow(a,a0,1,eGoal,{
   exag:clean?(f===60?1.88:f===61?1.58:f<=65?1.20:1):1,
   scaleSh:clean&&(f===60?1.34:f===61?1.20:1)||1,
   scaleEl:clean?(f===60?1.46:f===61?1.34:f<=65?1.22:1):1,
   accent:clean?(f===60?1.66:f===61?1.36:f<=65?1.02:0):0,
   foldDx:-11,foldDy:-4+12*tSnap,sakuga:clean&&(f===60||f===61)
  },R);
 }else guardArms(a,a0,0,0);

 if(f>=94){
  a=blendToIdle(a,aIdleNow,phase(f,94,103));
  ensureShortsSafe(a,a0,0,true,18);ensureShortsSafe(a,a0,1,true,18);
 }

 const point=beat.kind==='front'?a.soles[0](7,0):beat.kind==='straight'?a.fists[0].slice():a.elbows[1].slice();
 const trail=beat.kind==='front'&&f>=17&&f<=20?[[a.hip[0]+8,a.hip[1]-10],a.soles[0](7,0)]
  :beat.kind==='straight'&&f>=35&&f<=38?[plus(a.shoulders[0],-12,0),a.fists[0].slice()]
  :beat.kind==='elbow'&&f>=56&&f<=62?[[a.elbows[1][0]-6,Math.max(12,a.elbows[1][1]-44)],[a.elbows[1][0]-3,Math.max(22,a.elbows[1][1]-22)],a.elbows[1].slice()]:[];
 let impactFrame=null;
 if(clean&&(f===36||f===37))impactFrame={phase:f-36,ink:'#160804',accent:f===36?'#f97316':'#fde047',rim:'#ffffff',cx:point[0],cy:point[1],rot:-.2};
 if(clean&&(f===60||f===61))impactFrame={phase:f-60,ink:'#180504',accent:f===60?'#ef4444':'#fbbf24',rim:'#ffffff',cx:point[0],cy:point[1],rot:.25};
 const hitstopJitter=clean&&((f>=19&&f<=20)?(f%2?1.3:-1.1):(f>=38&&f<=40)?(f%2?1.7:-1.4):(f>=62&&f<=65)?(f%2?2.1:-1.8):0)||0;
 const defenderSquash=clean?(f===18?{sx:.88,sy:1.10}:f===36?{sx:.88,sy:1.10}:f===60?{sx:1.15,sy:.83}:null):null;
 return {poses:[a,b],point,trail,impactFrame,hitstopJitter,defenderSquash,response,order:[1,0],layers:[[1,63],[0,63]]};
}

export function sampleMythicW3(data,looks,skill,f,beat,response,R){
 switch(skill.id){
  case 'typhoon-gazelle':return typhoonGazelle(data,looks,f,beat,response,R);
  case 'colossus-german':return colossusGerman(data,looks,f,beat,response,R);
  case 'phantom-tornado':return phantomTornado(data,looks,f,beat,response,R);
  case 'leviathan-crucifix':return leviathanCrucifix(data,looks,f,beat,response,R);
  case 'tempest-question':return tempestQuestion(data,looks,f,beat,response,R);
  case 'indra-tiger-knee':return indraTigerKnee(data,looks,f,beat,response,R);
  default:return null;
 }
}
