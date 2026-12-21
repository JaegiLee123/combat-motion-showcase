// Draw, parry, cut, foam and thunder are aligned to the same 60 Hz pose sheet.
export const rate=48000
const {PI,sin,cos,exp,round,min,max,tanh}=Math,T=2*PI
export function cueList(clip){
 const {s,get}=clip,list=[]
 const put=(f,type,v=1)=>{if(f>=0&&f<s.n)list.push({f,type,v})}
 for(const {frame:f,power:k,kind,blade} of s.beats){
  if(k>=5)put(f-34,'swell',.94)
  put(f-12,'wind',k*.196);put(f-(blade===1?4:6),blade===1?'flick':'whip',k*.21)
  if(blade===2)put(f-4,'flick',.76)
  put(f,kind,k*.24)
  if(kind==='tiger')put(f-8,'roar',.84)
  if(kind==='wave')put(f-7,'sea',1.14)
  if(kind==='storm'||kind==='spark')put(f+2,'roll',k*.24)
  if(k>=3.5)put(f+8,'ring',.52)
 }
 for(let f=1;f<s.n;f++){
  const p=get(f),prev=get(f-1)
  for(let j=0;j<2;j++)if(p.feet[j][1]===0&&prev.feet[j][1]<0)put(f,'step',s.mode==='leap'?1.17:.72)
 }
 if(s.slot==='draw'){put(23,'sheath',.69);put(84,'sheath',.36);put(99,'click',.82)}
 if(s.slot==='watch'){put(16,'silk',.95);put(56,'silk',.62);put(77,'click',.52)}
 put(2,'silk',.62);put(s.n-22,'silk',.56)
 return list.sort((a,b)=>a.f-b.f)
}
const memo=new Map()
export function sound(clip,opt={}){
 const {s}=clip,key=s.id+(opt.impact===false?0:1)
 if(memo.has(key))return memo.get(key)
 const out=new Float32Array(800*s.n)
 let seed=81203+s.j*888+s.i*2271
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function add(a,life,v,fn){
  const n=min(out.length,a+round(rate*life))
  for(let j=a;j<n;j++)out[j]+=fn((j-a)/rate)*v*min(1,(n-j)/369)
 }
 function tone(a,v,hz,d,b=0,r=.001,dive=.032){
  add(a,d*5,v,t=>sin(T*(t*hz+dive*b*(1-exp(-t/dive))))*min(1,t/r)*exp(-t/d))
 }
 function hiss(a,v,d,h=.21,r=.001,b=.009){
  let x=0,l=0
  add(a,d*5,v,t=>{x+=h*(rnd()-x);l+=b*(x-l);return(x-l)*min(1,t/r)*exp(-t/d)})
 }
 function steel(a,v,z){
  for(let [h,w,d]of [[661,.16,.233],[943,.11,.14],[1497,.086,.213],[2107,.07,.17],[3305,.055,.087],[5867,.027,.063]])tone(a,w*v,h*z,d,19,.0012)
  hiss(a,.29*v,.032,.6)
 }
 for(const {f,type,v}of cueList(clip)){
  const a=f*800,z=1+rnd()*.054
  switch(type){
   case 'silk':hiss(a,v*.53,.128,.124,.059,.013);hiss(a+242,v*.13,.08,.47,.035,.085);break
   case 'step':
    hiss(a,.51*v,.052,.084);hiss(a+140,v*.35,.014,.49)
    tone(a,v*.28,78*z,.06,102);tone(a+186,v*.16,137,.043,141);break
   case 'click':steel(a,v*.31,1.21);tone(a,.19*v,483,.023,151);hiss(a,.44*v,.021,.61);break
   case 'sheath':
    hiss(a,.81*v,.184,.39,.032,.17);tone(a,.14*v,1948,.119,-1016,.041,.068);tone(a,.11*v,888,.183,-617,.031,.18);steel(a+2890,v*.41,1.03);break
   case 'ring':steel(a,v*.47,1.22);steel(a+2139,v*.19,1.42);break
   case 'wind':hiss(a,v*1.7,.17,.055,.133);hiss(a+2490,.32*v,.154,.23,.109);break
   case 'whip':case 'flick':{
    const hi=type==='flick'
    hiss(a,1.21*v,hi?.052:.086,hi?.47:.27,hi?.051:.076)
    tone(a,.121*v,hi?334:121,hi?.058:.092,hi?1083:651,.035,hi?.047:.073)
    break
   }
   case 'swell':
    for(let [i,n] of [82.41,123.47,164.81,246.94,329.63,493.88].entries())tone(a+i*649,.096,n,.49,-36,.437,.161)
    hiss(a,1.34,.37,.047,.423);tone(a,.064,732,.38,-516,.46,.33);break
   case 'roar':{
    let x=0
    add(a,.67,.21*v,t=>{
     x+=.093*(rnd()-x)
     return sin(PI*t/.67)*tanh(3*x+.6*sin(T*(108*t-43*t*t))+.44*sin(T*187*t))*(1+.29*sin(T*26*t))
    });break
   }
   case 'sea':
    hiss(a,1.52*v,.38,.075,.24);hiss(a+5650,.65,.33,.24,.14)
    for(let i=0;i<58;i++)hiss(a+round(24200*(1+rnd())),.26,.027,.51,.008);break
   case 'roll':
    for(let i=0;i<16;i++){const time=round(13100*(1+rnd()));tone(a+time,.098*v,36+18*rnd(),.12,87);hiss(a+time,.93*v,.083,.071,.002)}
    break
   default:{
    if(opt.impact===false)break
    const deep=['storm','wave','ground','tiger'].includes(type),guard=type==='guard',sharp=type==='short'
    for(let [delay,k]of [[0,1],[.067,.25],[.153,.146],[.28,.068]]){
     const b=a+round(rate*delay),u=k*v
     hiss(b,1.18*u,.022,.81,.00022,.13);hiss(b,2.38*u,.072,.113,.002)
     if(!guard){tone(b,.47*u,(deep?46:71)*z,.173,151,.001);tone(b+85,.33*u,deep?42:59,.188,61)}
     tone(b,u*.26,156*z,.047,270)
     steel(b,u*(guard?1.57:.95),z*(sharp?1.49:deep?.66:guard?1.16:.95))
     if(type==='thrust'||type==='draw')tone(b,.17*u,1241,.066,1164,.001,.017)
     if(deep)hiss(b,.92*u,.192,.061,.008,.002)
    }
   }
  }
 }
 for(let j=0;j<out.length;j++)out[j]=.82*tanh(out[j]*1.28)*min(1,(out.length-j)/780)
 memo.set(key,out);return out
}