// Local synthesis for the four training-ball cues. The pass through
// the air, leather compression and cord release are separate samples,
// clocked by the animation exposures, including during slow inspection.
const {exp,cos,sin,PI,max,min,abs}=Math;
const voices={
  swipe:[82,492,1,.047,29],
  rake:[102,661,1.16,.039,131],
  ram:[56,276,.61,.075,237],
  scoop:[73,391,.88,.058,349]
};
export function padSample(rate,id,event){
 const [bass,skin,snap,decay,seed]=voices[id];
 const length=[.091,.31,.187][event],samples=new Float32Array(Math.ceil(rate*length));
 const ring=(frequency,tail)=>{
   const r=exp(-1/(rate*tail)),angle=2*PI*frequency/rate;
   const a=2*r*cos(angle),b=r*r,c=sin(angle);
   let p=0,q=0;
   return impulse=>{const v=a*p-b*q+c*impulse;q=p;p=v;return v};
 };
 const hide=ring(skin,.0074),rim=ring(1.77*skin,.011),tie=ring(skin*1.85,.029);
 const cord=ring(skin*.45,.046),wood=ring(bass*2.31,.027);
 const low=ring(58+seed%27,.052),throat=ring(165+seed%83,.022),flex=ring(1687+seed%356,.0028);
 let state=seed+event*227,lo=0,mid=0,pitch=0,level=0;
 for(let i=0;i<samples.length;i++){
   const t=i/rate,u=t/length;
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   const noise=state/2147483648-1;
   lo+=min(1,1410/rate)*(noise-lo);
   mid+=min(1,9100/rate)*(noise-mid);
   const drive=max(0,1-t/.0009)+.75*mid*exp(-t/.0041);
   let v;
   if(event===0){
     const arc=id==='scoop'?u:1-u;
     v=(lo*1.42+(mid-lo)*(.17+.78*arc))*sin(PI*u)**1.6*(.3+.8*u);
   }else if(event===1){
     pitch+=2*PI*(bass*.78+112*exp(-t/.012))/rate;
     const body=sin(pitch)*exp(-t/decay);
     // A short noise excitation on a slack membrane gives a rough
     // low tail. A second, brighter slap arrives after the initial fold.
     const rough=(lo+.26*mid)*exp(-t/.054);
     const push=drive+.56*rough;
     const grain=(noise-mid)*exp(-abs(t-.0037)/.0058);
     const fold=mid*exp(-t/.009)+rough;
     const punch=.8*hide(fold)+.38*rim(fold)+1.1*flex(grain)+4.1*grain;
     v=20*Math.tanh((9*body+low(push)*.66+wood(push)*.47+throat(fold)*.67+snap*(punch+7*grain))/13);
     if(t>.039)v+=.18*samples[i-Math.round(.039*rate)];
     if(t>.065)v+=.09*samples[i-Math.round(.065*rate)];
   }else{
     v=tie(drive)*.46+cord(drive)+.62*(mid-lo)*exp(-t/.034);
   }
   samples[i]=v*min(1,t*8000)*min(1,(1-u)*6);
   level=max(level,abs(samples[i]));
 }
 const gain=[.119,.82,.037][event]/(level||1);
 for(let i=0;i<samples.length;i++)samples[i]*=gain;
 return samples;
}

// Authored sound for the three gestures, not a field recording. Excite
// a pair of broad cavities with irregular throat pulses and filtered air.
// The second call shares the first one's tail as the jaw stays partly open.
export const responseCues={
 bite2:[25,37,56,93],bite3:[26,52,65,75,98],miss:[24,39,62],buckle:[22,41,77],
 haunch:[19,51,79],fall:[23,55],death:[20,64],skid:[10,56],backfall:[14,77],twist:[17,63],bracefall:[35,84],spent:[10,29,48,78,129],down:[17,96],rise:[26,51,79],catch3:[78,97,161],catch2:[46,72],bite:[26,44,65],bluff:[25,50,94],brace:[39,68],recoil:[20,50,82]};
const exhalations={
 bite2:[[.2,69,463,.7,.11],[.32,54,278,.19,.24],[.32,72,420,.52,.22],[.4,61,379,.57,.08]],
 bite3:[[.24,67,329,.36,.13],[.2,58,375,.68,.08],[.16,74,530,.77,.11],[.34,54,230,.24,.19],[.28,62,493,.77,.08]],
 miss:[[.24,71,460,.55,.1],[.22,69,388,.74,.14],[.33,53,311,.8,.07]],
 buckle:[[.18,62,370,.53,.16],[.33,53,310,.61,.102],[.27,61,400,.76,.065]],
 haunch:[[.29,69,442,.29,.19],[.38,53,269,.63,.118],[.4,60,410,.73,.071]],
 skid:[[.26,60,376,.62,.125],[.38,47,260,.8,.083]],
 backfall:[[.38,71,457,.81,.132],[.44,46,218,.88,.093]],
 twist:[[.28,68,424,.83,.125],[.43,53,264,.89,.082]],
 bracefall:[[.48,68,387,.73,.128],[.45,47,221,.79,.076]],
 spent:[[.27,64,394,.73,.11],[.25,59,337,.77,.106],[.38,53,317,.87,.102],[.33,51,294,.81,.072],[.43,44,225,.91,.056]],
 death:[[.31,56,329,.72,.114],[.45,45,248,.91,.084]],
 fall:[[.22,67,370,.42,.12],[.5,51,283,.72,.145]],
 down:[[.57,54,296,.88,.077],[.49,57,306,.74,.069]],
 rise:[[.32,54,366,.72,.083],[.33,63,286,.29,.149],[.39,59,376,.67,.078]],
 catch3:[[.43,57,402,.15,.53],[.25,52,322,.38,.28],[.33,60,495,.81,.091]],
 catch2:[[.22,73,406,.57,.13],[.21,56,493,.43,.15]],
 bite:[[.21,68,414,.56,.099],[.22,56,229,.28,.12],[.255,77,486,.73,.07]],
 pant:[[.31,58,393,.69,.071],[.37,51,337,.74,.083]],
 // seconds,  pitch, formant, airflow, peak
 bluff:[[.576,63,355,.12,.48],[.535,51,296,.23,.38],[.243,52,601,.93,.074]],
 brace:[[.267,62,573,.84,.137],[.319,56,478,.93,.062]],
 recoil:[[.239,78,518,.49,.206],[.34,59,417,.8,.11],[.403,56,457,.94,.073]]
};
export function breathSample(rate,id,event){
 const [length,base,cavity,wind,peak]=exhalations[id][event],call=(id==='bluff'||id==='catch3')&&event<2;
 const data=new Float32Array(Math.round(rate*length));
 let seed=base*197+event,grain=0,noise=0,low=0,v=0,high=0;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
 const band=(hz,width)=>{
   const pole=exp(-PI*width/rate),w=2*PI*hz/rate;
   const a=2*pole*cos(w),b=pole*pole,k=(1-b)*.5;
   let p=0,q=0,prev=0,older=0;
   return input=>{
     const y=k*(input-older)+a*p-b*q;
     older=prev;prev=input;q=p;p=y;return y;
   };
 };
 const chest=band(113,96),open=band(cavity,133),air=band(785+base*4,491),lip=band(call?1670:2110,828);
 let phase=.83,jitter=0,pulse=1,level=0;
 for(let i=0;i<data.length;i++){
   const t=i/rate,u=t/length,raw=random();
   grain+=(raw-grain)*(1-exp(-2130/rate));
   low+=(raw-low)*(1-exp(-417/rate));
   noise+=(raw-noise)*(1-exp(-11270/rate));
   const pitch=base*(1.22-.46*u+.18*sin(1.6*PI*u)+.035*sin(t*89)+jitter);
   phase+=pitch/rate;
   if(phase>=1){phase--;jitter=.095*random();pulse=.85+.28*random()}
   const source=exp(-phase*9)*sin(phase*PI*6)*pulse;
   const rasp=(1-wind)*(source*(1+grain*2.1)+low*.61)+grain*(call?.2:.48);
   const airFlow=noise*(wind*.8+.19+abs(source)*.67);
   const onset=min(1,t/(call?event?.097:.146:wind>.9?.078:.039));
   const envelope=onset*onset*(3-2*onset)*(1-u)**(call?event?.71:.49:1.19)*(1+.13*sin(41*t+event));
   const rumble=chest(rasp),o=open(rasp+.77*airFlow);
   const h=air(airFlow),l=lip(airFlow);
   v=(call?2.7:1.63)*rumble+.79*o+(.15+.64*wind)*h+(.08+.56*wind)*l;
   high+=min(1,30100/rate)*(Math.tanh(3.05*v)-high);
   const echo=i>rate*.041?data[i-Math.round(rate*.041)]*.12:0;
   data[i]=(high*envelope+echo)*min(1,17*(1-u));level=max(level,abs(data[i]));
 }
 for(let i=0;i<data.length;i++)data[i]*=peak/(level||1);
 return data;
}

// Paired knuckles displacing loose soil. The air, bass transient and
// small late clods have different clocks so the picture can be scrubbed.
export function earthSample(rate,id,event){
 const rush=id==='chain',duration=[.139,.565,.385][event];
 const out=new Float32Array(Math.ceil(rate*duration));
 let seed=(rush?1873:1049)+59*event,level=0,low=0,mid=0,high=0,sub=0,phase=0,roll=0;
 const flakes=Array.from({length:13},(_,j)=>[
   .006+.31*(j/13)**1.4+.006*sin(j*73),320+1316*(.5+.5*sin(j*137)),
   .004+.007*(.5+.5*cos(j*43))
 ]);
 for(let i=0;i<out.length;i++){
   const t=i/rate,u=t/duration;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;
   sub+=min(1,490/rate)*(noise-sub);
   low+=min(1,1800/rate)*(noise-low);
   mid+=min(1,4800/rate)*(noise-mid);
   high+=min(1,19800/rate)*(noise-high);
   let v=0;
   if(!event){
     const gust=sin(PI*u)**1.32*u*u;
     v=(1.66*low+(mid-low)*(.35+u)+.22*(high-mid))*gust;
     v+=.67*(sub+.31*mid)*sin(PI*u)**2;
   }else if(event===1){
     // Slightly different pad transients followed by a shared, heavy
     // drop in pitch. Reflections lose their high frequencies first.
     phase+=(2*PI/rate)*((rush?42:47)+126*exp(-t/.014)+25*exp(-t/.063));
     roll+=2*PI*(83+66*exp(-t/.029))/rate;
     const hit=exp(-t/.009)+.66*exp(-abs(t-.0065)/.004);
     const grit=(high-.74*mid)*hit;
     const depth=sin(phase)*exp(-t/.114)+.37*sin(roll)*exp(-t/.049);
     const dirt=mid*exp(-t/.03)+1.36*low*exp(-t/.074)+1.62*sub*exp(-t/.151);
     v=Math.tanh((.98*depth+.88*grit+1.8*dirt)*1.17)*min(1,(1-u)*3);
     for(const dt of [.034,.071,.107])if(t>dt)v+=.11*out[i-Math.round(dt*rate)];
   }else{
     v=mid*.052*exp(-t/.15);
     for(const [on,hz,tail] of flakes){
       const d=t-on;if(d<0||d>tail*6)continue;
       v+=(.85*high+.3*sin(2*PI*d*hz))*exp(-d/tail)*min(1,d*5500)*(1-u);
     }
   }
   out[i]=v*min(1,t*6600,(1-u)*10);
   level=max(level,abs(out[i]));
 }
 const gain=[.16,.8,.093][event]/(level||1);
 for(let i=0;i<out.length;i++)out[i]*=gain;
 return out;
}
