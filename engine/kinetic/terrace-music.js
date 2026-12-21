// Broken Span — original score in D minor. 120 bars, 4/4 at 160 BPM.
// Each sixteenth spans 4500 samples at 48 kHz. All voices are synthesized.
const {sin,cos,PI,exp,tanh,min,max,round}=Math;
const rate=48000,T=PI*2,unit=4500;
const pitch=n=>440*2**((n-69)/12);
function bank(){
 const sounds=new Map();
 let seed=709123;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
 function voice(name,n,len){
   const duration=unit*len/rate,h=pitch(n);
   const x=new Float32Array(round(rate*(duration+.12)));
   let a=0,b=0,last=0,lp=0;
   for(let i=0;i<x.length;i++){
     const t=i/rate,p=T*h*t,q=random(),u=t/duration;
     a+=.28*(q-a);b+=.037*(a-b);
     const hiss=q-a,body=a-b;
     let y=0;
     switch(name){
       case 'kick':
         y=tanh(1.8*sin(T*(48*t+1.23*(1-exp(-65*t))+.46*(1-exp(-440*t)))))*exp(-13*t)+.34*hiss*exp(-340*t);break;
       case 'snare':
         y=.68*(sin(T*(184*t+.52*(1-exp(-160*t))))+.4*sin(T*326*t))*exp(-29*t)
          +(.51*hiss+body*1.2)*exp(-17*t)+.35*hiss*exp(-100*Math.abs(t-.012));break;
       case 'tom':
         y=sin(p+.86*(1-exp(-84*t)))*exp(-13*t)+.22*sin(p*1.54)*exp(-18*t)+body*exp(-85*t);break;
       case 'metal': {
         const metal=sin(2.08*p+2*sin(2.97*p))+sin(3.73*p+1.4*sin(4.22*p));
         y=(hiss*.68+metal*.11+body*.22)*exp(-4*u);break
       }
       case 'sub':
         y=tanh(1.44*sin(p)+.27*sin(p*2.002)+.18*sin(p*3)*exp(-12*t))*(.6+.4*exp(-8*t));break;
       case 'chug': {
         const det=n%2?.998:1.003;
         const pick=.35*body*exp(-t*58);
         const raw=sin(p+.17)+.64*sin(p*1.5*det)+.4*sin(2*p*det)+.3*sin(p*3+.25)+.14*sin(4.007*p);
         lp+=(tanh((raw+pick)*3.4)-lp)*(.19+.43*exp(-58*t));
         last+=(lp-last)*.029;
         y=(lp-last)*(.95*exp(-u*2.1)+.14)+pick;break
       }
       case 'bow': {
         const vibrato=.12*sin(34*t);
         const saw=phase=>2*(phase-Math.floor(phase+.5));
         const raw=saw((p+vibrato)/T)+.66*saw((p*1.007-vibrato)/T)+.51*saw(p*.992/T+.14);
         lp+=(raw-lp)*(.13+.13*exp(-20*t));
         y=(lp+.05*body)*min(1,t*86)*exp(-2*u);break
       }
       case 'horn': {
         const z=p+.28*sin(32*t)*min(1,t*3);
         const raw=sin(z)+.58*sin(2*z+.3)+.39*sin(3.012*z)+.28*sin(4*z)+.17*sin(5.02*z+.2);
         y=tanh(raw*1.44)*min(1,t*34)*(.65+.35*exp(-4*u));break
       }
     }
     x[i]=y*min(1,i/42)*exp(-max(0,t-duration)*62)
   }
   return x
 }
 return (name,n,len)=>{
    const id=name+n+'/'+len;
    if(!sounds.has(id))sounds.set(id,voice(name,n,len));
    return sounds.get(id)
 }
}
export function music(count,marks,stamp){
 const get=bank(),left=new Float32Array(count),right=new Float32Array(count);
 function play(pos,name,n,len,vol,pan=0){
   const buf=get(name,n,len),ix=round(pos*unit);
   const l=cos((pan+1)*PI/4)*vol,r=sin((pan+1)*PI/4)*vol;
   for(let k=0,end=min(count-ix,buf.length);k<end;k++){
     left[ix+k]+=buf[k]*l;right[ix+k]+=buf[k]*r
   }
 }
 const bass=[38,38,34,36,38,34,31,33,38,33,26,36,38,34,36,33,38,41,31,33,34,36,33,26];
 const hook=[
   [[0,62,4],[6,69,2],[9,65,3],[12,64,3]],
   [[0,62,5],[7,60,2],[10,57,4]],
   [[0,58,3],[4,62,3],[8,65,3],[12,67,2],[14,65,2]],
   [[0,64,6],[7,61,2],[10,57,4]]
 ];
 const chase=[26,31,34,33,38,36,34,33,31,31,33,34,38,36,34,29,31,33,34,36,38,41,33,26];
 const rapids=[26,29,34,33,38,41,36,34,31,29,33,36,38,36,34,33,29,36,33,38,41,33,26,26];
 const storm=[[0,62,3],[3,65,2],[6,69,5],[12,72,2],[14,69,2]];
 for(let measure=0;measure<118;measure++){
   const bar=measure<23?measure:measure<39?measure-23:measure<58?measure-39:measure<71?measure-47:measure<95?measure-71:measure-95,east=measure>=23;
   const current=measure>=71;
   const pos=measure*16,key=(current?rapids:east?chase:bass)[bar],fill=bar%4===3||bar===22;
   const quiet=east?(bar===6||bar===7||bar===17):(bar===9||bar===10||bar===11);
   const power=bar>15?1:quiet?.78:.93;
   const note=(k,name,n,len,l,p=0)=>play(pos+k,name,n,len,power*l,p);
   if([0,1,4,6,10,12,16,18,20,22].includes(bar))note(0,'metal',90,12,.125,bar%4?.47:-.41);
   if(east){
     const bassDrums=quiet?[0,8]:current&&bar%2?[0,2,5,6,9,12,13,15]:[0,3,6,9,11,12,14];
     for(const k of bassDrums)note(k+.05,'tom',k%2?45:38,2.4,k%2?.17:.245,k%2?.55:-.39);
     if(bar===6||bar===7){
       note(0,'bow',key+19,10,.13,-.56);
       note(3,'bow',key+24,8,.12,.53);
       note(6,'bow',key+31,7,.13,0);
       continue
     }
   }
   const pulses=quiet?[0,6,11]:east&&bar%2?[0,3,5,8,11,13,15]:bar%2?[0,2,6,8,11,14]:[0,3,6,8,10,13];
   for(const k of pulses){
     if(!east&&bar===9&&k>=6||bar===22&&k>=13)continue;
     const len=k===0?2.6:1.55;
     note(k,'kick',0,3,k===0?.41:.325);
     note(k+.04,'sub',key<33?key+12:key,len,.22);
     note(k,'chug',key,len,.29,-.53);
     note(k+.11,'chug',key+12,len,.165,.58)
   }
   if(!east&&bar===9)continue;
   for(let k=0;k<16;k++){
     if(bar===22&&k>12)break;
     if(k===(quiet?8:4)||!quiet&&k===12){
       note(k,'snare',0,3.1,.39,-.045);note(k+.16,'snare',0,2.1,.10,.45)
     }
     if(k%2===0||fill||bar>=16&&k%4===3){
       const open=k%8===6;
       note(k+(k%2?.038:0),'metal',open?88:93,open?2.2:.72,k%2?.043:open?.119:.084,k%4?.36:-.24)
     }
     if(fill&&k>9&&[10,12,13,14,15].includes(k))note(k,'tom',50-(k-10)*2,2.8,.252,(k-12)*.25);
     if(bar===11||bar===22)note(k,'snare',0,1,.032+k*.010,k%2?-.32:.32);
     if(!quiet&&k%2===0||bar===10&&k%4===0){
       const top=key+(key<33?36:24);
       const n=top+[0,7,12,7,0,7,12,bar%4===3?4:7][k>>1];
       note(k,'bow',n,1.64,k%4?.118:.157,-.47);
       note(k+.10,'bow',n-12,1.76,.118,.54)
     }
   }
   if([1,2,3,4,5,6,7,12,13,14,15,16,17,18,19,20,21,22].includes(bar)){
     const phrase=east?[2,0,3,1][bar%4]:bar===1?0:bar===2?2:bar%4;
     for(const [k,n,len] of current&&bar%3===1?storm:hook[phrase]){
       if(bar===22&&k>10)break;
       note(k,'horn',n-12,len,.146,-.14);
       note(k+.09,'horn',n,len,.079,.22);
       if(east||bar>=16)note(k+.02,'bow',n+12,len,.096,.47)
     }
   }
 }
 const finish=stamp(4209)-90,river=stamp(2700),last=finish/60*rate/unit;
 play(last,'kick',0,5,.42);play(last,'sub',38,7,.25);
 play(last,'metal',90,14,.16,.24);
 for(const n of [38,45,50,53])play(last,'horn',n,5.32,.138,(n-46)*.047);
 const gain=new Float32Array(count).fill(1);
 for(const m of marks){
   if(m.kind==='breath'){
     const start=m.f*800,span=m.duration*800;
     for(let j=-5400;j<span&&j+start<count;j++){
        const dip=min(1,(j+5400)/8500,(span-j)/24000);
        gain[start+j]*=1-.77*dip
     }
     const cue=(start+span)/unit;
     play(cue-.45,'tom',38,2,.34,-.2);
     play(cue,'horn',50,3.5,.17,.25);
     continue
   }
   if(m.kind!=='hit'&&m.kind!=='break'&&m.kind!=='counter'&&m.kind!=='collision')continue;
   const ix=m.f*800,depth=m.kind==='counter'?.17:.49;
   for(let j=-940;j<9800&&ix+j<count;j++){
     gain[ix+j]=min(gain[ix+j],1-depth*(j<0?1+j/940:exp(-j/3500)))
   }
 }
 for(let k=0;k<count;k++){
   const f=k/800;
   if(k>=6800){
     left[k]+=right[k-6800]*.113+left[k-2041]*.115;
     right[k]+=left[k-6121]*.13+right[k-2293]*.117
   }
   const level=min(1,max(0,Math.abs(f-874)-11)/18)*min(1,max(0,finish-7-f)/5+max(0,f-finish)/2);
   const hush=1-.62*max(0,1-Math.abs(f-river)/63);
   const g=.97*gain[k]*level*hush*(f<57?.58:f>finish+101?.38:1);
   left[k]=g*tanh(left[k]*1.14);right[k]=g*tanh(right[k]*1.14)
 }
 return [left,right]
}
