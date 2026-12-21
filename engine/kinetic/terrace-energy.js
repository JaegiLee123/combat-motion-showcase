// All values are scene estimates. Mass and length are SI values from the
// character sheet. No claim of measured gorilla injury or exhaustion.

const {exp,max,min,hypot,abs}=Math;
const fps=60,g=9.81,metres=1.744/123;
export const config=Object.freeze({
  mass:220,stature:1.70,human:75,muscleFraction:.373,humanMuscle:32,
  // Male volunteers, dominant fist. Springer 10.1007/s00414-020-02440-8, table 3.
  punchMass:2.93,punchSpeed:8,impulse:22.84,peakForce:1665,
  // JSSM 7:512, table 2, untrained group in normoxia. The transfer from a
  // bike test to fighting and the sustainable fraction are assumptions.
  mean30:8.6,peak:10.3,sustainable:3,recoverySeconds:10,burstSeconds:6,
  // A quarter of standing height is an illustrative balance recovery height.
  balanceHeight:.25,capacityScale:2,burstFactor:3,fastShare:.60,
  restFrames:180,recoveryBreath:3.1,weakPower:.38,exhaustedDamage:3
});
export const active=v=>!v.carried&&!(v.g.expression==='hurt'&&['react-whip','react-crumple'].includes(v.g.id))&&!(v.jaw&&v.i===8&&v.g.f>=42)&&!['seat','rest','grip','skid'].includes(v.mode)&&!v.locked&&
 !(v.mode==='air'&&v.g.id!=='hop')&&!(v.g.id==='react-seated'&&v.g.f>49);
export function solve({roster,marks,N,size,stones},c=config){
const actorScale=size/1.3;
const origin=roster[0][0].x;
const profile=t=>t.map(v=>[(v.i?v.x:origin+(v.x-origin)/1.3)*metres,(v.y+(v.i?v.mode==='grip'?v.g.other.hip[1]:v.g.hip[1]:v.g.hip[1]*actorScale))*metres]);
// Repeated off-camera and resting exposures share a physical sample.
const paths=roster.map(track=>{
   let last=null,p;
   return track.map(v=>{
     if(v!==last){last=v;p=profile([v])[0]}
     return p
   })
});
const events=Array.from({length:N},()=>[]);
for(const m of marks)events[m.f].push(m);
// Trailing windows reject the apparent velocity spikes from two drawings
// exposed on a single tick. Camera shake, smears and the prop scale are excluded.
function dot(v,part,j=0){
 const q=part==='foot'||part==='heel'?v.g.feet[j]:
   part==='tackle'?v.g.arms[0][0]:v.g.arms[j][2];
 return [(v.x+q[0]*v.side)*metres,(v.y+q[1])*metres]
}
// Incident limb energy and whole-body recoil are different quantities.
// A no-bounce collision shares an impulse J. Only J²/(2M) translates the
// defender's mass. Local tissue stress is deliberately not predicted.
function transfer(m,v,c){
 const J=m*c.mass/(m+c.mass)*v;
 return {incident:.5*m*v*v,impulse:J,recoil:J*J/(2*c.mass)}
}
function attack(m,energy,c){
 const {i,f,part}=m,t=roster[i],j=m.limb||0;
 if(m.kind==='stone'){
    const s=stones.find(s=>s.h===f),time=(s.h-s.release)/fps;
    const dx=(s.p1[0]-s.p0[0])*metres,dy=(s.p1[1]-s.p0[1])*metres;
    return transfer(.25,hypot(dx/time,dy/time+g*time/2)*Math.sqrt(energy),c)
 }
 if(!['counter'].includes(m.kind)||['cling','wrap'].includes(part))return 0;
 const leg=['foot','heel'].includes(part),body=part==='tackle'||part==='shove';
 const eff=leg?c.human*.075:body?c.human*.30:c.punchMass;
 const fraction=.45+.55*energy;
 const limit=body?4.2:leg?8.5:min(c.punchSpeed,c.impulse/eff,Math.sqrt(2*c.peakForce*.10/eff));
 let v=0;
 for(let k=f-3;k<=f;k++){
    const p=dot(t[k],part,j),u=dot(t[k-4],part,j);
    const forward=max(0,t[k].side*(p[0]-u[0]));
    v=max(v,hypot(forward,p[1]-u[1])*fps/4)
 }
 v=min(limit*fraction,v);
 return transfer(eff,v,c)
}
const span=16;
function output(i,t,c){
 const mass=i?c.human:c.mass,track=paths[i],p=track[t],u=track[max(0,t-span)],v=track[t-1];
 const a=roster[i][t],b=roster[i][t-1],dt=span/fps;
 const falling=['platform','grip','rest'].includes(a.mode)||i&&!active(a);
 const vx=(p[0]-u[0])/dt;
 // Positive vertical work and horizontal acceleration. The bridge and
 // flying/struck bodies receive potential or external energy, not a muscle debit.
 let work=0;
 if(!falling&&a.mode!=='air'&&a.g.id!=='fly'){
   const prev=(v[0]-track[max(0,t-1-span)][0])/dt;
   work=.5*mass*max(0,vx*vx-prev*prev)+mass*g*max(0,p[1]<v[1]?v[1]-p[1]:0);
   work+=.36*mass*abs(p[0]-v[0])
 }
 if(!i){
   // Local hand travel includes a separate debit for a rotating outstretched
   // arm. Do not charge again for each person hit during the same rotation.
   if(a.cable||a.line)work+=mass*g*(max(0,v[1]-p[1])*.28+.08/fps);
   if(a.g.id===b.g.id&&a.side===b.side){
     for(const j of [0,1]){
       const q=a.g.pads[j],r=b.g.pads[j];
       work+=mass*.061*g*actorScale*metres*max(0,r[1]-q[1])
     }
   }
   if(a.g.id==='spin'&&b.g.id==='spin')work+=mass*.10*g*1.08*abs(a.g.spin-b.g.spin);
   for(let k=1;k<roster.length;k++){
      const w=roster[k][t];
      if(w.grip||w.mode==='grip'||w.locked||w.mode==='air'&&w.g.id==='react-lifted'&&w.g.f<56){
        const gain=max(0,paths[k][t-1][1]-paths[k][t][1]);
        work+=c.human*g*(gain+.055/fps)
      }
   }
 }
 return work
}

 const scale=c.mass*c.muscleFraction/c.humanMuscle;
 const reserve=roster.map((_,i)=>c.human*(c.mean30-c.sustainable)*30*(i?1:scale));
 const cp=roster.map((_,i)=>c.human*c.sustainable*(i?1:scale**(2/3)));
 const fast=roster.map(()=>1),ceiling=fast.slice(),demand=fast.map(()=>0),history=[];
 const reference=c.mass*g*c.stature*c.balanceHeight;
 const above=roster.map(()=>0);
 let incoming=0,restUntil=-1;
 let hp=100,accumulated=0,shock=-99,spend=0;
 // One bit per person, including the rear arrivals past bit 31.
 const bits=roster.map((_,i)=>i?1n<<BigInt(i-1):0n);
 let last=(1n<<BigInt(roster.length-1))-1n,lost=-100,returning=-100;
 for(let f=0;f<N;f++){
   let load=0,mask=0n,available=0,empty=false,carryJ=0,required=0;
   // Use the specific energy of the pending lift and its outgoing speed.
   // Do not clamp stamina at an arbitrary percentage of the HUD.
   const attempt=events[f].find(m=>m.kind==='strain');
   if(attempt){
     const pool=(c.peak-c.sustainable)*c.human*scale*c.burstSeconds;
     required=c.human*(g*attempt.lift+.5*attempt.speed**2);
     const remaining=pool*fast[0]*ceiling[0];
     carryJ=min(required,remaining/c.fastShare);
     const balance=remaining-required*c.fastShare;
     empty=balance<=1e-8;
     if(empty)restUntil=f+c.restFrames;
     above[0]+=carryJ;
     ceiling[0]=exp(-above[0]/(c.capacityScale*reserve[0]));
     fast[0]=min(1,max(0,balance)/(pool*ceiling[0]));
     spend+=carryJ
   }
   const weak=f<restUntil,power=weak?c.weakPower:1;
   for(let i=0;i<roster.length;i++){
     if(i&&active(roster[i][f])){mask|=bits[i];available++}
     if(f&&!roster[i][f].hidden&&roster[i][f].mode!=='unaware'&&!(i===0&&weak))demand[i]+=output(i,f,c)
   }
   for(const m of events[f]){
     if(!m.i)continue;
     const E=attack(m,fast[m.i]*ceiling[m.i],c);
     if(E){load+=E.recoil;incoming+=E.incident;demand[m.i]+=E.incident}
     if(m.part==='cling'||m.part==='wrap')demand[m.i]+=c.human*g*.14;
     if(m.kind==='parry')demand[m.i]+=.5*c.punchMass*(c.punchSpeed*.7)**2;
   }
   if(mask!==last){if(last&~mask)lost=f;if(mask&~last)returning=f;last=mask}
   for(let i=0;i<roster.length;i++){
     if(!i&&weak){
       demand[0]=0;
       if(!empty)fast[0]+=(1-fast[0])*(1-exp(-1/(fps*c.recoveryBreath)));
       continue
     }
     const cap=(i?1:scale)*c.peak*c.human/fps;
     // A strike draws on force accumulated over its wind-up. Spread that
     // work over nearby ticks, never take single-frame velocities as power.
     const requested=demand[i]*(1-exp(-1/6));
     // The Wingate peak is a sustained interval. A short mechanical spike
     // can exceed it. Limit it separately, excluding the artist's smear.
     const actual=min(cap*c.burstFactor,requested);
     demand[i]-=requested;
     const steady=cp[i]/fps,net=actual-steady;
     if(net>0){
       above[i]+=min(cap-steady,net);
       ceiling[i]=exp(-above[i]/(c.capacityScale*reserve[i]));
       const capacity=(cap-steady)*fps*c.burstSeconds;
       // Glycolytic and oxidative pathways share the work of a burst.
       fast[i]*=exp(-c.fastShare*net/capacity)
     }
     const partialRest=max(0,1-actual/cap);
     const tau=c.recoverySeconds/ceiling[i];
     fast[i]+=(1-fast[i])*(1-exp(-partialRest/(fps*tau)));
     if(!i)spend+=actual
   }
   // Scale the actual HP loss once. Tripling an exponent would give
   // a smaller multiplier for harder contacts. Neither guard nor stamina
   // changes when only the damage multiplier is varied.
   const multiplier=weak?c.exhaustedDamage:1,normalLoss=-hp*Math.expm1(-load/reference);
   const damage=min(hp,normalLoss*multiplier);
   if(load){accumulated+=load*multiplier;shock=f;hp-=damage}
   history.push({hp,power,weak,empty,required,carryJ,restLeft:max(0,restUntil-f),st:100*fast[0]*ceiling[0],maxST:100*ceiling[0],incoming,active:available,
     mask:mask.toString(),load,normalLoss,damage,multiplier,shock,lost,returning,accumulated,spend,human:fast.slice(1).map((q,i)=>100*q*ceiling[i+1])})
 }
 return history
}


