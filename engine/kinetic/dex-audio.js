// Original stylized mono sound layers. Each cue starts on an integer 60 Hz boundary.
export const rate=48000
const {sin,exp,PI,min,max,floor,round,tanh}=Math,T=2*PI
export function cueList(clip){
 const {s,reply}=clip,{i,j,n,h}=s,list=[]
 const put=(f,type,v=1)=>{if(f>=0&&f<n)list.push({f,type,v})}
 if(!j){put(8,'cloth',.66);put(31,'tap',.23);put(53,'cloth',.52)}
 if(j===1){
  const loop=reply!=='advance'
  for(const k of loop?[.205,.455,.705,.955]:[.29,.53,.75,.985]){
   const landing=round((loop?n:n-1)*k)
   put(landing-9,'cloth',.63);put(landing,'foot',k>.6?.88:1)
  }
 }
 if(j>1){
  put(4,'cloth');put(n-20,'cloth',.75)
  if(j===5){put(17,'foot');put(i===3?35:27,'cloth');put(n-5,'foot',.71)}
  if(j===2||j===3||j===5)put(h-[10,12,7,17][i],'tap',.53)
  if(j===4&&(i===0||i===2)){
   put(13,'lock');put(26,'cloth');put(30,'clink');put(h-9,'slide',.56);put(h,'lock',1.3);put(h+7,'tap')
  }
  if(i===3&&j===2)put(43,'cloth',.36)
 }
 for(const f of s.rack){
  put(f-6,'slide',i===1?1.14:.74);put(f,'lock');put(f+2,'slide',.74);put(f+8,'lock',1.24)
  if(j!==2)put(f+22,'clink',i===1?.57:1)
 }
 if(reply==='live')for(const e of s.beats){
  put(e.frame,'flash',e.power)
  if(i===0||i===2){put(e.frame+3,'tap',.71);put(e.frame+22,'clink',.76)}
 }
 return list.sort((a,b)=>a.f-b.f)
}
const memo=new Map()
export function sound(clip,opt={}){
 const {s,reply}=clip,{i,j,n}=s,key=s.id+'/'+reply+'/'+(opt.impact!==false)
 if(memo.has(key))return memo.get(key)
 const out=new Float32Array(n*800)
 let seed=(i+1)*5003+j*173
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 const lay=(at,duration,amp,fn)=>{
  const end=min(out.length,at+round(rate*duration))
  for(let x=at;x<end;x++)out[x]+=amp*fn((x-at)/rate,x-at)*min(1,(end-x)/180)
 }
 function tone(a,v,hz,decay,bend=0){
  lay(a,decay*6,v,t=>sin(T*(hz*t+bend*.018*(1-exp(-t/.018))))*exp(-t/decay)*min(1,t*1900))
 }
 function fuzz(a,v,decay,filter,rise=.001,hp=.024){
  let l=0,b=0
  lay(a,decay*6,v,t=>{l+=filter*(rnd()-l);b+=hp*(l-b);return (l-b)*min(1,t/rise)*exp(-t/decay)})
 }
 const click=(a,v,z)=>{
  fuzz(a,.52*v,.008,.78);fuzz(a,.51*v,.024,.27)
  tone(a,.118*v,1420*z,.012,320);tone(a+68,.13*v,473*z,.018,160)
  tone(a,.054*v,3220*z,.025);tone(a,.072*v,2130*z,.019)
 }
 for(const {type,f,v} of cueList(clip)){
  const a=f*800,z=1+rnd()*.08
  if(type==='flash'){
   const pitch=[1.13,.83,.99,.66][i]*z,u=[.127,.216,.105,.29][i]
   const gain=(.74+.19*v)*(opt.impact===false?.63:1)
   for(const [lag,pwr] of [[0,1],[.082+i*.005,.18],[.157+i*.015,.11],[.25+i*.025,.058]]){
    const at=a+round(lag*rate),k=pwr*gain
    fuzz(at,2.45*k,.014,.91,.00032,.16)
    fuzz(at,1.91*k,.039,.38,.00072,.028)
    fuzz(at,1.71*k,u*.65,.089,.0025,.005)
    fuzz(at,1.69*k,u,.028,.009,.002)
    tone(at,.53*k,83*pitch,u*.61,215*pitch)
    tone(at+172,.27*k,51*pitch,u*.83,33)
    tone(at,.23*k,333*pitch,.037,390)
    if(i===1)fuzz(at+320,1.42*k,.067,.36,.001)
    if(i===3&&lag===0){fuzz(at+11040,.48,.136,.19,.005);tone(at+11088,.075,55,.17,77);fuzz(at+18480,.24,.098,.083,.004);fuzz(at+25720,.14,.11,.19,.004)}
    if(i===3){fuzz(at+187,1.37*k,.148,.068,.008);tone(at+310,.17*k,367,.095,650)}
   }
  }else if(type==='foot'){
   tone(a,.21*v,71*z,.046,61);fuzz(a,.61*v,.048,.105,.004);fuzz(a,.15*v,.027,.58)
  }else if(type==='cloth'){
   fuzz(a,.24*v,.079,.109,.068,.029);fuzz(a+975,.09*v,.066,.35,.052,.021)
  }else if(type==='slide'){
   fuzz(a,.43*v,.058,.49,.013);for(let q=0;q<(i===3?3:6);q++)click(a+q*(i===3?880:534),v*.15,(i===3?1.48:.92)+q*.11)
  }else if(type==='clink'){
   for(const [l,h] of [[0,1],[.077,.41],[.135,.19]]){
    const at=a+round(l*rate)
    click(at,.32*v*h,z*1.52);tone(at,.075*v*h,2925*z,.045);tone(at,.036*v*h,4540*z,.078)
   }
  }else if(type==='lock'){
   click(a,v,z*.76);click(a+529,v*.48,z);tone(a,.17*v,127,.024,108)
  }else click(a,v*.59,z)
 }
 for(let x=0;x<out.length;x++)out[x]=.81*tanh(out[x]*1.18)*min(1,(out.length-x)/624)
 memo.set(key,out);return out
}