// Timed metallic layers, air, leather and wood. 800 mono samples per drawing.
export const rate=48000
const {PI,sin,cos,exp,round,min,max,tanh}=Math,T=2*PI
export function cueList(clip){
 const {s,get}=clip,list=[]
 const put=(f,type,v=1)=>{if(f>=0&&f<s.n)list.push({f,type,v})}
 for(const {frame:f,power:k,kind} of s.beats){
  if(kind!=='hooves'){put(f-13,'wind',k*.24);put(f-6,'whip',k*.23)}
  if(kind==='dragon'){put(f-30,'gather',1);put(f+4,'burn',.84)}
  put(f,kind==='hooves'?'crash':kind,k*.25)
  if(kind!=='hooves')put(f+11,'ring',.64)
 }
 for(let f=0;f<s.n;f++){
  const p=get(f),h=p.horse
  if(h&&!h.wet){
   for(const [,y,j] of h.impacts)if(y>220)put(f,'hoof',(h.gallop?.95:.7)*(j%2?.89:1))
   if(h.neigh>.5&&get(f-1).horse.neigh<=.5)put(f,'snort',1)
  }
  if(!h&&(s.mode==='march'||s.mode==='advance'))for(let j=0;j<2;j++)if(p.feet[j][1]===0&&get(f-1).feet[j][1]<0)put(f,'boot',.82)
 }
 if(s.i===2){
  if(s.slot==='swim')for(const f of [0,24,48,72])put(f,'water',1)
  if(s.slot==='snap_turn')for(const f of [26,45])put(f,'hoof',.74)
  if(s.slot==='collapse'||s.slot==='getup')put(s.slot==='collapse'?49:37,'boot',1.1)
  if(['idle','prone'].includes(s.slot))put(6,'snort',.5)
 }
 if(s.i!==2){put(3,'cloth',1);put(14,'ring',s.j<2?.21:.14);put(s.n-26,'cloth',.72)}
 put(1,'leather',.56)
 return list.sort((a,b)=>a.f-b.f)
}
const memo=new Map()
export function sound(clip,opt={}){
 const {s}=clip,key=s.id+(opt.impact===false?0:1)
 if(memo.has(key))return memo.get(key)
 const out=new Float32Array(800*s.n)
 let seed=s.i*46+s.j*712+741
 const dice=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function add(a,life,v,fn){
  const n=min(out.length,a+round(rate*life))
  for(let j=a;j<n;j++)out[j]+=fn((j-a)/rate)*v*min(1,(n-j)/412)
 }
 function tone(a,v,hz,d,b=0,r=.001,dive=.032){
  add(a,d*5,v,t=>sin(T*(t*hz+dive*b*(1-exp(-t/dive))))*min(1,t/r)*exp(-t/d))
 }
 function air(a,v,d,h=.21,r=.001,b=.009){
  let x=0,l=0
  add(a,d*5,v,t=>{x+=h*(dice()-x);l+=b*(x-l);return(x-l)*min(1,t/r)*exp(-t/d)})
 }
 function clang(a,v,z){
  for(let [h,w,d] of [[455,.14,.162],[760,.106,.18],[1421,.057,.29],[2500,.068,.154],[3465,.038,.09]]){
   tone(a,w*v,h*z,d,26,.0016)
  }
  air(a,v*.4,.039,.48)
 }
 for(const {f,type,v} of cueList(clip)){
  const a=f*800,z=1+dice()*.082
  switch(type){
   case 'cloth':case 'water':
    air(a,type==='water'?.83:.45*v,.135,.13,.074,.011);air(a+500,.12*v,.09,.5,.04,.096)
    break
   case 'leather':
    air(a,.31*v,.07,.3,.008);tone(a,v*.05,322,.043,137);break
   case 'snort':{
    let x=0,y=0;add(a,.62,.96*v,t=>{
     x+=.075*(dice()-x);y+=.016*(x-y)
     return (x-y)*Math.sin(PI*t/.62)*(.8+.25*sin(T*(19*t-5*t*t)))
    });tone(a,.038*v,72,.158,74,.12,.13);break
   }
   case 'ring':clang(a,v*.62,1.24*z);clang(a+1124,v*.31,1.67*z);break
   case 'boot':case 'hoof':
    air(a,v*.49,.051,.19);air(a,v*.23,.012,.57)
    tone(a,.24*v,64*z,.06,85);tone(a,.16*v,124*z,.046,101)
    if(type==='hoof'){
     tone(a,.24*v,384*z,.022,64);tone(a+236,.119*v,747*z,.018);tone(a+489,.11*v,542*z,.029,-87)
     air(a+456,.45*v,.015,.41);clang(a+412,.16*v,.94*z)
    }
    break
   case 'wind':air(a,v*1.65,.15,.065,.148);air(a+2390,.55*v,.138,.24,.106);break
   case 'whip':
    air(a,1.36*v,.084,.31,.066);tone(a,.13*v,124*z,.071,680,.042,.068);break
   case 'gather':
    for(let i=0;i<6;i++)tone(a+i*815,.096,54+i*21,.53,-26,.41,.25)
    air(a,1.5,.34,.046,.45);tone(a,.08,542,.42,-308,.42,.34);break
   case 'burn':air(a,1.1,.29,.058,.084);for(let j=0;j<19;j++)air(a+round(17500*(dice()+1)),.24,.008,.53);break
   default:{
    const k=v*(opt.impact===false?.4:.97),deep=type==='ground'||type==='crash'
    for(let [delay,power] of [[0,1],[.077,.22],[.18,.118],[.33,.057]]){
     const h=a+round(delay*rate),u=k*power
     air(h,1.06*u,.023,.72,.00032,.19);air(h,2.32*u,.076,.135,.001);air(h,1.85*u,.198,.045,.006,.002)
     tone(h,.53*u,(deep?51:64)*z,.19,156,.001);tone(h+116,.36*u,43,.22,45)
     tone(h,.27*u,145*z,.051,358)
     if(!deep)clang(h,.97*u,type==='rise'?1.26*z:type==='arc'?.87*z:type==='dragon'?.69*z:1.02*z)
     if(type==='thrust')tone(h,.19*u,1537,.057,1207,.001,.017)
     if(deep||type==='dragon')air(h+310,.92*u,.267,.12,.009)
    }
   }
  }
 }
 for(let j=0;j<out.length;j++)out[j]=.8*tanh(out[j]*1.28)*min(1,(out.length-j)/780)
 memo.set(key,out);return out
}