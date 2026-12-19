// Deterministic stereo foley. Noise, pitched resonances and envelopes
// are generated here without fetching a music track or an audio sample.
import {marks,roster,N,LOW,signal,stamp} from './terrace-score.js?v=20261219_224021_gemini';
import {stats} from './terrace-effort.js?v=20261219_224021_gemini';
import {breathTrack} from './silver-breath.js?v=20261219_224021_gemini';
import {drumSample} from './silver-drum.js?v=20261219_224021_gemini';
import {bellow} from './terrace-call.js?v=20261219_224021_gemini';
import {music} from './terrace-music.js?v=20261219_224021_gemini';
const {sin,exp,PI,max,min,abs,sqrt}=Math;
export const hz=48000;
export function score(){
 const count=N*hz/60;
 const song=music(count,marks,stamp);
 const mix=[new Float32Array(count),new Float32Array(count)];
 let seed=51271;
 const noise=()=>{seed=Math.imul(seed,16807)>>>0;return seed/2147483648-1};
 for(const channel of mix){
   let x=0,y=0,s=0;
   for(let i=0;i<count;i++){
     const t=i/hz;
     x+=(noise()-x)*.11;y+=(x-y)*.12;s+=(noise()-s)*.022;
     channel[i]=(x-y)*(.054+.012*sin(t*2.55)+.065*(t>14&&t<23||t>31?1:0))+s*.18
   }
 }
 function add(f,pan,time,level,fn){
   const L=sqrt(.5-pan*.46)*level,R=sqrt(.5+pan*.46)*level;
   const i0=Math.round(f*hz/60),n=Math.round(time*hz);
   for(let j=0;j<n;j++){
     const i=i0+j,t=j/hz;
     if(i<0||i>=count)continue;
     const a=fn(t,j/n)*min(1,j/24,(n-j)/70);
     mix[0][i]+=a*L;mix[1][i]+=a*R
   }
 }
 function rumble(f,p,d,k,lo,hi){
   add(f,p,d,k,(t,u)=>sin(PI*2*(lo*t+(hi-lo)*.019*(1-exp(-t/.019))))*exp(-u*6))
 }
 function rush(f,p,d,k,filter,decay=5){
   let a=0,b=0;
   add(f,p,d,k,(t,u)=>{
     a+=(noise()-a)*filter;b+=(a-b)*filter*.28;
     return (a-b)*(decay?exp(-u*decay):sin(PI*u)**2)
   })
 }
 // Use the same exposure clock as the nostrils, jaw and chest.
 // Resample the native 24 kHz library once, including the holds.
 const wind=breathTrack(roster[0].map(v=>v.g));
 let volume=0;
 for(let i=0;i<count;i++){
   const actor=roster[0][Math.floor(i/800)];
   const n=i>>1;
   volume+=((actor.weak?2.7:actor.tired?1.62:.48)-volume)*.0013;
   const air=volume*(i%2?(wind[n]+(wind[n+1]||0))*.5:wind[n]);
   mix[0][i]+=air*(.7-.1*actor.side);
   mix[1][i]+=air*(.7+.1*actor.side)
 }
 // The count responds to lost capability, including a fall several
 // frames after impact. Short retriggers stay below the fight itself.
 let previous=-99;
 for(let f=1;f<N;f++){
   if(stats[f].active>=stats[f-1].active)continue;
   const amp=stats[f].active===0?.12:f-previous<8?.038:.075;
   previous=f;
   const base=stats[f].active===0?330:578;
   for(const [delay,pitch] of [[0,1],[2.15,.71]]){
      const frequency=base*pitch;
      add(f+delay,-.53,.072,amp,(t,u)=>{
        const angle=2*PI*frequency*(t-1.45*t*t);
        return (.87*sin(angle)+.19*sin(3*angle)+.16*sin(angle*.5))*exp(-u*4.3)
      })
   }
 }
 // Each recognition chirp belongs to the figure that actually turns.
 for(let i=1;i<signal.length;i++){
   const f=signal[i],p=max(-.78,min(.78,(roster[i][f].x-roster[0][f].x)/510)),h=[0,517,691,614,920,518,777,1040,771,1040,923][1+(i-1)%10];
   add(f,p,.14,f<12?.126:.101,(t,u)=>sin(2*PI*(h*t-9*exp(-t*45)))*exp(-5*u))
 }
 for(const m of [17,45,49,72,81,128,175,196,282,404,516,534,639,691,787,802,816,833,843,934,1068,1192,1345,1512,1640,1768,1867,1990,2050,2185,2241,2331,2417,2630,2744,2780,2847,2907,3201,3254,3316,3570,3745,3900,3986,4110].map(stamp)){
   rush(m,.3*sin(m),.21,.14,.26,0)
 }
 for(const f of [18,270,543,826,946,1251,1434,1573,1875,2048,2196,2497,2741,2820,3063,3248,3510,3716,3926,4117,4226,4273].map(stamp)){
   const dur=f===826?.45:[18,3716,4226].map(stamp).includes(f)?.72:.32;
   add(f,0,dur,.135,(t,u)=>{
     const phase=2*PI*(63*t+13*t*t+1.7*sin(8*t)+.06*sin(196*t));
     return (.72*sin(phase)+.35*sin(2.03*phase)+.22*sin(3.03*phase)+noise()*.12)*sin(PI*u)**1.4
   });
 }
 // Short breath before the call, two resonant bands over a rough low pulse.
 for(const [f,len,k] of [[2832,.47,.165],[3720,.79,.215]].map(([f,l,k])=>[stamp(f),l,k])){
   rush(f-9,-.17,.20,.24,.095,0);
   let air=0,phase=0;
   add(f,0,len,k,(t,u)=>{
     air+=(noise()-air)*.112;
     const sweep=sin(PI*u)**.56;
     phase+=2*PI*(40+27*sweep+4.65*sin(t*26)+1.75*sin(t*117)+6*air)/hz;
     const grit=sin(phase*2.03+.44*sin(phase*3.09))+.51*sin(phase*3.08);
     const call=Math.tanh(grit+sin(phase)*1.13+.34*sin(phase*5.12)+1.32*air);
     return (call+.34*air)*sweep*(.84+.16*sin(phase*.49))
   });
   rush(f+6,.13,len*.85,.35,.069,0)
 }
 // The first display ends in a low nasal warning. The second rears
 // back, inhales and calls, with two quieter reflections off the cliff.
 const start=roster[0].findIndex(v=>v.g.display==='call');
 const call=bellow(roster[0].slice(start).map(v=>v.g.voice),hz);
 rush(11,-.12,.32,.27,.13,0);rush(41,.15,.37,.31,.098,0);
 rush(start-1,-.08,.42,.49,.11,0);
 for(const [delay,pan,gain] of [[0,.02,.91],[4.9,-.66,.20],[9.4,.69,.12],[15.1,-.44,.063]]){
   let tail=0;
   add(start+delay,pan,call.length/hz,gain,(t,u)=>{
      const v=call[Math.floor(u*call.length)]||0;
      tail+=(v-tail)*(delay?.13:1);return tail
   })
 }
 let palm=0;
 // A compressed launch followed by a brief pressure wave on the tackle.
 for(const f of [89,1174,1380,1897,2576,3648].map(stamp)){
   rumble(f-6,0,.124,.42,75,213);
   rush(f-5,.12,.094,.93,.61);
   rush(f-6,-.20,.136,1.28,.24,0);
   rush(f+2,0,.34,.47,.53,3)
 }
 // A single sweep from the planted foot into the opposite flank.
 // One bass transient and a stereo tail. The other contacts are dry ticks.
 rush(297,.66,.193,1.04,.15,0);
 rush(301,-.47,.20,1.07,.40,0);
 rush(308,.47,.23,.83,.22,0);
 rumble(309,0,.44,.72,45,222);
 rush(310,0,.058,1.04,.86);
 for(let j=0;j<45;j++){
   const pan=noise(),k=abs(noise());
   rush(309+k*22,pan,.078,.11+(1-k)*.21,.47+.32*k,6)
 }
 // Spinning blows, timber shearing, ratchet release, and water on stone.
 // All offsets use the same contact sheet as the picture.
 for(const m of marks.filter(m=>m.part==='spin2'&&roster[0][m.f].g.f===32)){
    rush(m.f-7,.55,.2,.91,.18,0);rush(m.f-2,-.5,.24,1.07,.33,0);
    rumble(m.f,0,.41,.72,53,202);rush(m.f+5,.49,.28,.71,.25,0)
 }
 for(const m of marks){
   const d=m.x-roster[0][m.f].x,p=max(-1,min(1,d/350));
   const k=min(1.6,m.level)*min(1,450/(abs(d)+1));
   const f=m.f,w=m.y===LOW;
   if(m.kind==='timber'||m.kind==='hazard'){
     const wet=m.part==='flood'||m.part==='paddle';
     rumble(f,p,.39,wet?.65:.77,wet?52:83,wet?177:289);
     rush(f,p,.104,.86,.69);rush(f+1,p,.31,.58,.25);
     if(wet){
        rush(f-6,p,1.08,1.1,.21,0);
        for(let j=0;j<18;j++)rush(f+abs(noise())*25,noise(),.12,.17,.41,3)
     }
     if(m.kind==='timber'){
       const gear=m.part==='pin';
       for(let j=0;j<(gear?16:8);j++){
          const tick=f+(gear?j*4.1:j*1.22);
          rumble(tick,.38*noise(),.13,gear?.18:.23,gear?164:121,321+noise()*97);
          rush(tick,p,.056,.29,.46)
       }
       if(gear||wet)rush(f+3,0,2.2,.91,.086,0)
     }
     continue
   }
   if(m.kind==='windup'||m.kind==='strain')continue;
   if(m.kind==='breath'){
     // A double heartbeat under the individual chest excursions.
     rumble(f,0,.51,.52,36,112);
     for(let j=0;j<5;j++){
       const at=f+6+j*33;
       rumble(at,0,.26,.31-j*.016,54,96);
       rumble(at+7,0,.21,.205-j*.013,62,93);
     }
     continue
   }
   if(m.kind==='ready'){
     rush(f-8,0,.23,.54,.093,0);
     rumble(f,0,.39,.38,69,122);continue
   }
   if(m.kind==='whiff'){
     rush(f-8,p,.25,.4*k,.23,0);continue
   }
   if(m.kind==='snatch'){
     rumble(f,p,.175,.42,95,218);rush(f,p,.137,.48,.53);
     rush(f+3,p,.4,.49,.085,0);continue
   }
   if(m.kind==='cast'){
     const toss=['pitch','vault','heave'].includes(m.part);
     if(m.part==='vault'){
        // Air moving past the camera on successive descents. Use the
        // actual swinging torso, not a free-running circular oscillator.
        let last=-1;
        for(let k=f-86;k<=f;k++){
           const a=roster[0][k],b=roster[0][k-1];
           if(!a.g.orbiting||!b.g.orbiting)continue;
           const tick=Math.floor((a.g.theta-24)/180);
           if(last>=-1&&tick>last){
              const dir=tick%2?-1:1;
              rush(k-8,-dir*.44,.194,.8,.12,0);
              rush(k-3,dir*.54,.196,.72,.29,0);
              rumble(k,.29*dir,.27,.22,48,110)
           }
           last=tick
        }
     }
     if(toss){rumble(f,0,.23,.39,62,176);rush(f-2,-.32,.112,.7,.45,0)}
     rush(f-8,p,.22,toss?.86:.3,.31,0);
     rush(f-3,.7*m.side,.29,toss?.54:.22,.18,0);continue
   }
   if(m.kind==='collision'){
     const chain=m.part==='chain'||m.part==='relay',weight=chain?.61:1;
     if(!chain&&['sweep','anvil'].includes(m.part)){
        rush(f-15,-.41*m.side,.213,.84,.19,0);
        rush(f-9,.38*m.side,.155,1,.37,0)
     }
     rumble(f,p,.45,.66*weight,chain?78:48,264);
     rumble(f+.4,p,.176,.44*weight,chain?153:101,392);
     rush(f,p,.071,.88*weight,.85);rush(f+.92,p,.236,.96*weight,.28);
     rush(f+2,p,.37,.29*weight,.53);
     if(w)rush(f+4,p,.54,.51*weight,.43,3);
     continue
   }
   if(m.kind==='pound'){
     rumble(f,p,.72,.9,38,229);rumble(f+.8,p,.24,.44,87,297);
     rush(f,p,.16,1.22,.69);rush(f+1,p,.88,.73,.22);continue
   }
   if(m.kind==='drum'){
     const skin=drumSample(hz,palm++%10);
     add(f,m.part==='palm1'?.16:-.16,skin.length/hz,f<70?1.01:.51,(t,u)=>skin[Math.floor(u*skin.length)]||0);
     const side=m.part==='palm1'?.23:-.23,tone=96+7*sin(f);
     rumble(f,side,.21,f<70?.42:.29,tone,292);
     rumble(f+4.6,-side,.19,.084,tone,222);
     rumble(f+.13,-side,.118,f<70?.35:.23,245+13*sin(f),436);
     rush(f,side,.064,f<70?.52:.35,.71);
     add(f,side,.154,.16,(t,u)=>sin(2*PI*171*t)*exp(-u*6));
     continue
   }
   if(m.kind==='snag'){
     rush(f-12,-.42,.38,.41,.12,0);
     rumble(f,-.17,.17,.32,140,360);
     for(let k=0;k<9;k++)rush(f+k*1.32,-.28+.074*k,.09,.24,.68,7);
     add(f,0,.84,.083,(t,u)=>Math.sin(PI*2*(197*t-70*t*t+.35*sin(t*41)))*sin(PI*u)**2);
     rush(f+3,-.18,.88,.52,.08,0);
     continue
   }
   if(m.kind==='release'){
     rush(f-3,.34,.48,.66,.13,0);rush(f,.42,.10,.42,.65);
     continue
   }
   if(m.part==='spin2'){
     rush(f-7,.58*m.side,.19,.99,.21,0);rumble(f,p,.38,.57,51,251);rush(f,p,.12,.84,.65);continue
   }
   if(m.part==='wheel'&&f!==310){
     rumble(f,p,.119,.31,108,314);
     rush(f,p,.043,.64,.72);rush(f+1,p,.115,.46,.46);continue
   }
   if(m.part==='jaw'&&m.kind==='miss'){rush(f-8,.14,.31,.48,.18,0);continue}
   if(m.part==='jaw'){
     rumble(f,p,.23,.48,116,384);
     rush(f,p,.054,1.25,.87);rush(f+1.6,p,.074,.78,.68);
     add(f-4,p,.48,.33,(t,u)=>{
       const v=2*PI*(98*t-42*t*t+.27*sin(184*t));
       return (sin(v)+.58*sin(1.94*v)+.26*noise())*sin(PI*u)**1.3
     });
     continue
   }
   if(m.part==='cling'||m.part==='wrap'){
     rush(f-3,p,.18,.62,.5,0);rumble(f,p,.128,.32,113,298);continue
   }
   if(m.kind==='step'){
     rumble(f,p,.12,k*.19,97+6*sin(f),202);rush(f,p,.088,k*.29,w?.35:.78);continue
   }
   if(m.kind==='crack'||m.kind==='split'||m.kind==='break'){
     rumble(f,p,1.17,.59,38,114);rush(f,p,.96,1.26,.104,3);
     for(let j=0;j<29;j++){
       const t=f+20*abs(noise()),side=noise();
       rush(t,side,.154,.31,.73);rumble(t,side,.14,.12,143+noise()*100,201)
     }
   }
   if(m.kind==='land'||m.kind==='break'){
     rumble(f,p,.58,k*.42,55,120);rush(f,p,.42,k*.83,w?.68:.26);
     if(w){
       rush(f+1,p,.8,.54,.46,3);
       for(let j=0;j<11;j++)rush(f+abs(noise())*19,p*.86+noise()*.14,.063,.19,.75)
     }
     continue
   }
   if(m.kind==='grip'){rush(f,p,.2,.59,.53);rumble(f,p,.11,.26,180,340);continue}
   if(m.kind==='stone'){rush(f-14,p,.22,.38,.29,0);rush(f,p,.12,.73,.86);rumble(f,p,.11,.32,282,554);continue}
   if(m.kind==='split'||m.kind==='crack')continue;
   rush(f-9,p,.155,m.kind==='miss'?.89:m.kind==='counter'?.38:.68,.23,0);
   if(m.kind==='miss')continue;
   if(m.kind==='guard'||m.kind==='parry'){
     rumble(f,p,.155,.41,157,368);rush(f,p,.18,.63,.87)
   }else{
     const hard=m.kind==='hit',weight=hard?(m.part==='wheel'?1.26:1.18):.54,low=m.part==='shoulder'||m.part==='foot';
     const pitch=low?48:hard?61:93;
     rumble(f,p,.48,(hard?.51:.32)*k,pitch,low?188:269);
     rumble(f+.4,p,.14,.32*weight,low?107:128,449);
     rush(f,p,.062,.84*weight,.88,5);rush(f+.5,p,.25,.78*weight,.28);
     rush(f+6,-p,.39,.19*weight,.25);
     if(hard){
       rumble(f+2,p*.43,.64,.35,41,77);
       rush(f+1.5,p,.21,.44,.52);
       add(f,.26*p,.11,.21,(t,u)=>sin(2*PI*(317*t+3.8*sin(29*t)))*exp(-u*10));
       rush(f+10,-p,.49,.24,.12)
     }
   }
 }
 for(const f of [11,139,256,398,533,562,862,977,1063,1220,1433,1580,1754,2090])rush(f,.3*sin(f),.47,.56,.105,0);
 const finalStrike=stamp(4209)-90;
 for(let j=0;j<2;j++)for(let i=0;i<count;i++){
   const t=i/hz;
   const pivot=.34+.66*min(1,max(0,(297-t*60)/5,(t*60-301)/3));
   const gate=pivot*min(1,t*110,(N/60-t)*8)*max(.08,min(1,(finalStrike-6-t*60)*2+(max(0,t*60-finalStrike+.5))*14));
   mix[j][i]=Math.tanh((mix[j][i]*1.13+song[j][i])*gate)*.89
 }
 return mix
}

