// One take. No depth lanes and no disposable crowd sprites. IDs 50 and
// 51 trade horizontal order in flight. ID 0 enters from the other side.
import {pose,compile,S,takeById,approach,retreat} from './average-motion.js?v=20261219_224021_gemini';
import {response} from './average-reactions.js?v=20261219_224021_gemini';
import {stand} from './average-keys.js?v=20261219_224021_gemini';
import {clamp,win,ramp} from './average-math.js?v=20261219_224021_gemini';
import {sample,encounters,bind} from './average-cues.js?v=20261219_224021_gemini';
import {crowdAt} from './average-crowd.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
const hit=key=>encounters.find(s=>s.id==='vs-'+key);
const up=hit('scoop'),block=hit('swipe-guard'),brace=hit('brace'),push=hit('ram');
const n=535;
const at=(id,f)=>rowsFor(take(id),false)[f];
function animal(f){
 if(f<42)return at('idle',f);
 if(f<160)return at('scoop',f-42);
 if(f<274)return at('brace',f-160);
 if(f<388)return at('swipe',f-274);
 if(f<500)return at('ram',f-388);
 return at('idle',f-500)
}
const start=(f,x=0)=>[f,x,...stand.slice(1)];
function track(id,rows,steps,feet0,faces=[]){
 return compile({id:'react-'+id,rows,steps,n:rows.at(-1)[0]+1,feet0,faces})
}
const dash=track('under',[
 start(0),[8,1,25,15,2,4,60,18,41,5],[18,12,25,24,1,60,72,-29,84,-7],
 [26,22,26,26,5,-31,70,60,68,10],[32,33,24,31,8,-15,73,41,72,4],
 [40,51,20,52,23,27,92,-27,64,-8],[46,66,17.8,68,31,-34,68,9,103,14],
 [52,83,18,66,29,-18,78,-37,37,1],[59,100,20,42,16,49,69,-38,66,-12],
 [65,112,23,21,3,29,84,5,93,9],[74,121,22,7,-7,-10,79,34,74,16],
 [80,125,25,8,3,-4,67,22,66,9],start(90,124)
],[[1,5,17,16,7,21],[0,14,26,32,8,15],[1,24,36,53,8,22],
 [0,33,45,76,8,8],[1,42,55,99,8,18],[0,51,67,121,7,14],
 [1,62,79,116,6,-13],[0,74,87,132,4,11]],undefined,[[8,52,'panic'],[53,88,'grit']]);
const makeStep=(id,d,a,b,t,feet=[8,-8])=>track(id,[
 start(0),[6,0,26,11,3,9,68,-12,43,-6],[12,d*.28,24,17,8,34,85,-11,64,-6],
 [18,d*.63,27,13,3,0,68,34,68,4],[25,d*.92,25,10,0,-13,49,29,68,8],start(t,d)
],[[d>0?0:1,3,17,d+(d>0?a:b),6,d>0?12:-7],[d>0?1:0,15,t-3,d+(d>0?b:a),6,11]],feet);
const easeBack=makeStep('backLine',-21/S,8,-8,34);
const dist=54.8/S;
const close=track('inLine',[
 start(0),[5,.5,26,11,4,-1,56,-8,43,-6],[12,9,24,16,6,19,62,-27,52,-6],
 [18,19,25,21,3,-5,54,16,53,4],[24,dist-3,25,26,5,-17,49,-23,51,3],
 [30,dist+4,26,38,15,-32,42,-44,37,5],
 [33,dist+5.4,27.5,44,19,-31,38,-48,31,7],[35,dist+5.8,27.8,45,20,-31,38,-48,31,7]
],[[0,3,17,dist-3.5,7,14],[1,14,28,dist-10,6,14]],[8,-8],[[20,35,'grit']]);
const mark=(i,g,base)=>({i,g,x:base+(i<50?1:-1)*g.x,y:0,z:1,side:i<50?1:-1});
function hold(i,x,f,d){
 const pulse=Math.round(Math.min(33,d*.3)*Math.sin(f/d*Math.PI)**2);
 return mark(i,pose('idle',pulse),x)
}
const front=approach('run1');
function first(f){
 if(f<42)return mark(50,front.rows[Math.floor(f*front.n/42)],141+front.distance);
 const p=sample(up,Math.min(117,f-42)).cast[0].g;
 if(f>=159){
   const q=pose('fallen1',f-159);
   return mark(50,q,141+76+49*S)
 }
 const u=clamp((f-93)/40);
 const v=mark(50,p,141+76*u);
 // Additional throw arc carries the lower ankle clear of the runner.
 v.drawY=-4*54*u*(1-u);
 return v
}
function second(f){
 if(f<62)return hold(51,152+124*S,f,62);
 if(f<153)return mark(51,dash[f-62],152+124*S);
 if(f<173)return hold(51,152,f-153,20);
 if(f<241)return {i:51,...sample(brace,f-160).cast[0]};
 if(f<276)return mark(51,easeBack[f-241],152);
 if(f<282)return hold(51,173,f-276,6);
 if(f<393)return {i:51,...sample(block,Math.min(f-274,113)).cast[0]};
 if(f<428){
   const v=mark(51,close[f-393],198.8);
   return v
 }
 return {i:51,...sample(push,Math.min(111,f-388)).cast[0]}
}
const rearIn=approach('run2'),rearOut=retreat('run2');
const tap=track('rearTap',[
 start(0),[11,-1,26,12,4,18,95,25,86,-9],[17,0,24,13,8,7,112,22,87,-8],
 [21,2,24,18,10,36,80,19,111,-2],[24,6,24,21,11,65,38,6,117,16],
 [26,8.8,24,24,11,83,10,4,129,28],[28,7.6,25.5,20,4,90,30,7,129,31],
 [33,5,25,19,8,42,68,13,120,-3],[40,1,25,10,5,24,112,34,80,-3],
 [53,-1,27,4,-3,0,89,25,74,-7],start(68)
],[[0,11,22,10,3,8],[0,39,58,8,3,-7]],undefined,[[15,38,'grit']]);
function rear(f){
 const x=-94;
 if(f<67)return hold(0,x-rearIn.distance,f,67);
 if(f<120)return mark(0,rearIn.rows[f-67],x-rearIn.distance);
 if(f<188){
   let a=mark(0,tap[f-120],x);
   const t=f-146;
   if(t>=-9&&t<=10)a=bind(a,[-27,-67],win(t,-9,0,1,10),'counter');
   return a
 }
 if(f<263)return mark(0,rearOut[f-188],x);
 const base=x-rearIn.distance;
 if(f<263+takeById('signal').n)return mark(0,pose('signal',f-263),base);
 const t=f-263-takeById('signal').n;
 if(t<takeById('slip').n)return mark(0,pose('slip',t),base);
 return hold(0,base,t-takeById('slip').n,n-263-takeById('signal').n-takeById('slip').n)
}
// The next person follows the airborne body, gives it room and
// only then stoops to check on the person already on the ground.
function witness(f){
 const x=474;
 if(f<71)return hold(52,x,f,71);
 const recoil=response('peek'),bend=response('checkFall');
 if(f<71+recoil.length)return mark(52,recoil[f-71],x);
 const t=f-71-recoil.length;
 if(t<bend.length)return mark(52,bend[t],x+10*S);
 if(t<bend.length+takeById('startle').n)return mark(52,pose('startle',t-bend.length),x+4*S);
 const end=71+recoil.length+bend.length+takeById('startle').n;
 return hold(52,x+4*S,f-end,n-end)
}
const marks=[
 [86,'hit','palm',50,up],[133,'seat','hip',50],[142,'seat','chest',50],
 [146,'counter','back',0],[199,'parry','far',51,brace],[316,'guard','palm',51,block],
 [428,'hit','shoulder',51,push],[457,'seat','hip',51]
].map(([at,kind,part,who,source])=>{
 let contact;
 if(source)contact=sample(source,source.beats[0].at).effects[0].contact;
 else if(kind==='seat'){
   const v=(who===50?first:second)(at);
   contact=[v.x+v.side*v.g[part][0],0]
 }else contact=[-27,-67];
 return {at,kind,part,who,contact}
});
const rows=[];
function relayAt(f){
 if(rows[f])return rows[f];
 const g=animal(f),lead=first(f),next=second(f),other=rear(f);
 const actors=crowdAt(f).map(v=>{
   if(v.i===50)return lead;
   if(v.i===51)return next;
   if(v.i===0)return other;
   if(v.i===52)return witness(f);
   // Shorten the spacing beyond the front rank so all 100 fit the overview.
   const k=v.i%50;
   return {...v,x:v.x+(v.i>50?128:0)+v.side*Math.max(0,k-3)*3}
 });
 const effects=marks.map(b=>({...b,t:f-b.at})).sort((a,b)=>Math.abs(a.t)-Math.abs(b.t));
 const cast=[actors[effects[0].who]];
 return rows[f]={g,actors,effects,cast,ape:{x:g.x,y:0,side:1}}
}
export const relay={id:'relay',name:'100인 · 엇갈려 진입',line:'먼저 뜬 사람 아래로 다음 사람이 달려든다. 반대쪽에서 손이 닿고, 두 차례의 가드 뒤 두 사람이 바닥에 남는다.',
 n,lineup:true,relay:true,sample:relayAt,beats:marks,group:'군중',keys:[0,42,86,110,133,142,146,199,316,428,457,510],thumb:110,entry:'line',exit:'hold'};

