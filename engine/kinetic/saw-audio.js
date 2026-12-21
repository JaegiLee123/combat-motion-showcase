// Offline mono stem, one block of 800 samples per drawing. Shared with the film encoder.
export const rate=48000
const {sin,PI,exp,tanh,min,max}=Math,tau=PI*2
const sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x)),lerp=(x,y,k)=>x+(y-x)*k
export function cueList({s,on},opt={}){
 const {id,h,kind}=s,a=[],put=(f,name,g=1)=>a.push({f,name,g})
 if(kind==='start'){
  for(const f of (id==='start'?[22]:[16,64])){put(f-4,'click',.56);put(f,'rope');put(f+14,'snap',.54);put(f+21,'spool',.54)}
  if(on)put(h,'fire')
  else put(h,'click')
  if(id==='start')put(77,'click')
 }
 if(kind==='arc'||kind==='load'||id==='rush'||id==='evade')put(h-10,'whip',id==='probe'?.65:1)
 if(id==='rev'){
  for(const k of [23,57]){put(k,'grip',.91);put(k+5,'fabric',.56);put(k+15,'click',.38)}
 }
 if(id==='roar'){
  put(34,'breath',.93);put(52,'scuff',.68);put(58,'step',.6)
  put(81,'scuff',.85);put(90,'step',.94);put(95,'fabric',.56)
 }
 if(id==='lock'){
  put(25,'fabric',.65);put(32,'grip',.87);put(37,'scuff',.94)
  put(44,'step',.76);put(45,'breath',1.04);put(55,'fabric',.8)
  put(65,'grip',.69);put(67,'scuff',.57);put(79,'fabric',.73);put(86,'breath',.52)
 }
 if(id==='bind'){put(30,'grip',.83);put(57,'fabric',.67);put(67,'breath',.78);put(89,'swish',.63);put(90,'click')}
 if(id==='slash'){put(32,'fabric',.77);put(on?35:41,on?'grip':'scuff',.75)}
 if(id==='probe')put(36,'fabric',.79)
 if(id==='drop'){put(35,'click');put(53,'clank');put(64,'tap',.72);put(71,'click')}
 if(id==='fall'){put(42,'thud',.86);put(54,'scuff',.59);put(55,'step',.65);put(81,'swish',.54);put(92,'thud',.77);put(110,'fabric',.64);put(119,'tap',.21)}
 if(id==='stop'){put(18,'swish');put(22,'step')}
 if(id==='check')put(14,'snap')
 if(['run','walk','back','rush','slash','swing','probe','evade'].includes(id)){
  for(const f of ({walk:[2,34],run:[2,19,36,53],back:[2,33],rush:[41,82],slash:[30,69],swing:[33,52],probe:[24,64],evade:[28,43]})[id])put(f,'step',.7)
 }
 if(id==='tired'||id==='ready')put(20,'swish',.43)
 return a
}
export function sound(clip,opt={}){
 const {frames,s}=clip,total=frames.length*800,w=new Float32Array(total)
 let seed=8183,lf=0,mid=0,last=0,cycle=0,blade=0,body=0,ring1=0,ring2=0,tooth=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 for(let i=0;i<total;i++){
  const j=i/800|0,b=i/800-j,a=frames[j].p,q=frames[min(j+1,frames.length-1)].p
  let rpm=lerp(a.rpm,q.rpm,b),drive=lerp(a.speed,q.speed,b),t=i/rate,n=rand()
  lf+=.009*(n-lf);mid+=.147*(n-mid)
  let wind=0
  if(rpm>.001){
   let hz=(9+rpm*179)*(1+.026*sin(31*t)+.021*sin(73*t)+.17*lf)
   cycle+=hz/rate;blade+=drive*(597+hz*2.31)/rate
   const p=cycle*tau,m=cycle%1,crack=exp(-14*m)
   const burn=(sin(p)*.33+sin(2*p+.42)*.24+sin(3*p+.4)*.135+sin(5*p+.22)*.16+sin(8*p)*.15)
   const pipe=burn+crack*(mid*2.7+n*.88)+.17*sin(p*4.01+mid*.49)
   const whine=.078*sin(tau*blade+.52*sin(5*p))+.041*sin(tau*blade*1.71)+.18*(n-last)
   const raw=tanh(pipe*1.34)
   body+=.49*(raw-body)
   // High, narrow mechanical chatter follows the drive, independently of the idle putter.
   const buzz=(2*(cycle%1)-1)*.44+crack*1.46-.14
   const gear=sin(tau*blade*1.47+.41*sin(p*1.17))
   const band=(u=>1.776*ring1-.913*ring2+.119*u)(mid*.6+(n-last)*.6+buzz*.58+.15*gear)
   ring2=ring1;ring1=band
   tooth+=.57*((n-mid)*(.37+.32*gear)+buzz-tooth)
   wind+=sat(rpm*5)*((.16+.067*rpm)*body+whine*drive*.34+mid*.083*rpm+(.12+.11*drive)*tanh(band*1.63)+tooth*.145*drive)
  }
  last=n;w[i]=wind
 }
 for(const {f,name,g} of cueList(clip,opt)){
  let start=f*800,L=0,M=0,H=0
  for(let i=0;i<min(total-start,rate*.58);i++){
   const t=i/rate,u=rand(),d=(k)=>exp(-k*t),osc=(hz)=>sin(tau*t*hz)
   L+=.018*(u-L);M+=.10*(u-M);H+=.44*(u-H)
   let y=0
   if(name==='breath'){
    // A short unvoiced exhale. Keep the low motor harmonics out of the dry take.
    const e=(1-d(45))*d(6.7)*ease((.54-t)*9)
    y=e*((M-L)*1.18+(H-M)*.14+L*.62)*(.86+.14*sin(t*32))
   }else if(name==='scuff'){
    const e=(1-d(124))*d(14)*(.72+.28*sin(82*t+11*L))
    y=(M*1.13+L*1.1+.34*(H-M))*e+.19*osc(108)*d(26)
   }else if(name==='fabric'){
    const e=sin(PI*min(1,t/.176))**1.6
    y=(M*.74+L*.46+(H-M)*.15)*e*(.74+.21*sin(77*t))
   }else if(name==='grip'){
    y=(.32*osc(195)+.14*osc(341)+.6*M+.18*H)*d(35)+.4*L*d(16)
   }else if(name==='rope'||name==='spool'){
    let v=name==='rope'?t:.314-t
    if(v>=0&&v<.287)y=(M*.69+H*.26+.14*sin(tau*(v*480+v*v*590)))*sin(PI*v/.287)*(.5+.5*sin(tau*(v*57+v*v*35)))
   }else if(name==='whip'||name==='swish'){
    const n=name==='whip'?7:4.2,z=min(1,n*t*.5)
    y=(L*1.58+M*.61+H*.047)*sin(PI*z)**2
   }else if(['chip','click','snap','tap','clank'].includes(name)){
    const a=name==='clank',b=name==='tap'
    y=(.18*osc(a?478:b?256:1150)+.12*osc(a?1573:2210)+.13*osc(983)+.37*H)*d(a?22:84)+(a?.73:.31)*M*d(43)
    if(a)y+=.34*sin(2*PI*91*t+7*(1-d(56)))*d(14)
   }else{
    let step=name==='step',bass=step?74:62
    y=(sin(tau*t*bass+8*(1-d(76)))*.54+.21*osc(bass*2.18))*d(18)+M*d(24)*1.33+H*d(81)*.83+L*d(8)*.55
    if(name==='fire')y+=(.31*osc(338)+.24*osc(434))*d(30)+.43*H*d(29)
    if(step)y*=.52
   }
   w[start+i]+=y*g
  }
 }
 // Short reflections in the clearing and a DC blocker. A soft output ceiling leaves AAC headroom.
 let dc=0
 for(let i=0;i<total;i++){
  let x=w[i]+.094*(w[i-2567]||0)+.052*(w[i-4881]||0)
  dc+=.002*(x-dc)
  w[i]= .84*tanh(1.42*(x-dc))*ease(i/210)*ease((total-i)/700)
 }
 return w
}