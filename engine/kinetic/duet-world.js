// One evaluator for scrubbing, the alpha exporter, the reel and the two-shot.
import {scenes,fps} from './duet-book.js?v=20261221_092647_codex';
import {loadOhtani} from './ohtani-assets.js?v=ep13-impact2&build=20261221_092647_codex';
import {ready} from './average-art.js?v=20261221_092647_codex';
import {clamp,mix,ramp,drawing,R} from './average-math.js?v=20261221_092647_codex';
import {sample} from '../ohtani-motion.js?v=20261221_092647_codex';
import {actor} from './bat-rig.js?v=20261221_092647_codex';
import {between,norm,sub,along,heading,span,xy} from './bat-rig.js?v=20261221_092647_codex';
import {leftKim,rightKim,descend,seeks,march,kimInfo,beat} from './duet-action.js?v=20261221_092647_codex';
export {scenes,fps};
export const strike=['block','strip','lift','smash','down','short','reverse','jam','thrust','wall'];
export const hard=['smash','down','strip','lift','reverse','floor','fall'];
const {max,min,abs,sin,cos,PI,round}=Math;
export const distance=(a,b)=>norm(sub(xy(a),xy(b)));
export function closest(a,b,p){
 const d=sub(xy(b),xy(a)),v=sub(xy(p),xy(a));
 const u=clamp((d[0]*v[0]+d[1]*v[1])/(d[0]**2+d[1]**2||1));
 return between(a,b,u)
}
// Use the artist's left-handed batting rig, including its depth-sorted barrel
// and 14 expressions. Turn the opponent on those exact grip/foot positions.
// Stay in the same motion rig as the original sprites. Neither segment
// returns to the stock ready pose before the next action takes over.
const transition={
 checkIn:{id:'checkIn',count:78,duetPose(base,f){
  const body=drawing([[0,1,37,9,3,5,0,1],[16,3,36,6,-6,5,-1,0],[29,-1,34,37,11,3,1,3],[37,-3,35,67,48,1,2,6],[42,-3,35,68,51,1,2,6],[55,0,36,41,21,4,2,4],[77,1,37,9,3,5,0,2]],f);
  const bat=drawing([[0,9,-21,13,-20,49],[23,12,-22,10,-31,43],[33,-5,-18,16,61,52],[35,-9,-18,14,97,41],[37,-12,-17,13,127,14],[42,-11,-18,13,121,15],[46,-10,-18,15,96,45],[50,-7,-17,14,68,51],[77,9,-21,13,-20,49]],f);
  return sample(base,-64,{take:{body,bat},face:f<33?'lock':f<45?'grit':'focus'})
 }},
 yield:{id:'yield',count:17,duetPose(base,f){
  const v=ramp(f,0,16);
  const body=drawing([[0,6,30,7,10,30,2,24],[8,4,31,13,16,24,2,15],[16,-1,33,25,29,14,1,9]],f);
  const bat=drawing([[0,-6,-12,16,20,3],[5,-15,-10,13,61,-23],[11,-19,-9,12,138,-19],[16,-25,-6,6,163,-28]],f);
  return sample(base,-64,{take:{body,bat,offHand:v,brace:[-8.3,-12.7,11.8],arms:[[1.12,.78,.15],[mix(-.67,.47,v),1,-.62]]},face:f<8?'breath':'grit'})
 }}
};
function lead(lib,s,f){
 const [id,t]=s.rig&&s.key==='read'?(f<0?['read',f+15+87]:f<119?['whiff',f]:['confirm',f-119]):f<0?['idle',(f%120+120)%120]:s.id==='read'?(f<102?['read',f]:['checkIn',f-102]):
  s.id==='three'?(f<=203?['rally',f]:['winded',f-204]):s.id==='intercept'?(f<121?['intercept',f]:['confirm',Math.min(145,f-121)]):
  s.id==='after'?(f<152?['winded',f]:['collapse',f-152]):
  f<119?['whiff',f]:f<196?['jam',f-119]:f<233?['stagger',f-196]:f<250?['yield',f-233]:['collapse',f-250];
 const take=transition[id]||lib.clips.find(c=>c.id===id);
 const clip=['jam','confirm','rally','intercept','whiff'].includes(id)?{...take,paired:true}:take,info=lib.frameInfo(clip,min(t,clip.count-1)),[ox,oy]=lib.layout.pivot;
 const pos=p=>[(p[0]-ox)/2,(p[1]-oy)/2,0];
 const tool=m=>({tip:pos(m.tip),butt:pos(m.knob),mid:between(pos(m.knob),pos(m.tip),.2)});
 const hip=pos(info.hip),target=info.cue?.kind==='hurt'?pos(info.cue.point):[hip[0]+8,hip[1]-10,0];
 return {id,t:min(t,clip.count-1),clip,hip,head:pos(info.head),target,shoulder:between(hip,pos(info.head),.55),hands:info.hands.map(pos),
  bat:info.bat?tool(info.bat):null,cue:info.cue&&pos(info.cue.point),loose:info.looseBat?tool(info.looseBat):null,
  feet:info.feet.map(pos),ex:info.face}
}
// Only the release pose is sampled. The free object then follows its own
// angular momentum, ballistic centre and two short bounces. No prop swap.
function launch(obj,bat,start,end,time,spin,lift){
 if(!obj)return null;
 const center=between(obj.tip,obj.butt,.5),dx=end-center[0],len=distance(obj.tip,obj.butt);
 const a0=Math.atan2(obj.tip[1]-obj.butt[1],obj.tip[0]-obj.butt[0])/R;
 const turn=round(a0/180)*180+spin*180;
 return f=>{
  const t=f-start,u=clamp(t/time),k=max(0,t-time);
  const hop=(k,n)=>k<0||k>n?0:4*k*(n-k)/(n*n);
  const bounce=hop(k,9),skid=hop(k-9,6);
  const angle=mix(a0,turn,u)+bounce*14-skid*6;
  const half=mix(len,bat?span:19.07,ramp(t,0,4))/2;
  const x=center[0]+dx*(u+(bat&&lift>30?.48*u*(1-u):0))+Math.sign(dx)*(4*ramp(k,0,9)+1.5*ramp(k,9,15));
  const y=min(mix(center[1],bat?-2.45:-2.1,u)-4*lift*u*(1-u)-7*bounce-2*skid,-2-abs(sin(angle*R))*half);
  const v=heading(0,angle),m=[x,y,0],tip=along(m,v,half),butt=along(m,v,-half);
  return {tip,butt,mid:along(m,v,bat?8.45-half:5.12-half),angle,t,k}
 }
}
function point(row,e){
 const {b,d}=row,k=e.kind;
 if(k==='thrust'||k==='slip'||k==='knife')return d.dagger.tip;
 if(k==='floor'||k==='fall')return [(k==='floor'?d:b).shoulder[0],-2];
 if(k==='metal'||k==='release')return b.loose?.tip??b.bat?.tip;
 if(k==='pass')return row.freeBat?.mid??row.freeKnife?.mid;
 if(k==='down')return closest(b.bat.mid,b.bat.tip,between(d.hip,d.shoulder,.45));
 if(k==='strip'||k==='block'||k==='jam')return closest(b.bat.mid,b.bat.tip,d.hands[0]);
 if(k==='wall'||k==='miss'||k==='low'||k==='check'||k==='throw')return b.bat.tip;
 return closest(b.bat.mid,b.bat.tip,between(d.shoulder,d.hip,.24))
}
const stations={cross:43,first:52,'fly-knife':47,'fly-bat':52,outside:56,stuff:31,window:31,hammer:65,
 second:30,alley:34,space:26,read:48,intercept:38,three:32,after:32,upset:34};
export async function prepare(catalog=scenes){
 const [lib]=await Promise.all([loadOhtani(),ready]);
 const cache=new Map();
 function get(key){
  const spec=typeof key==='string'?catalog.find(s=>s.id===key):key;
  if(!spec)throw Error('Unknown EP13 motion '+key);
  if(cache.has(spec.id))return cache.get(spec.id);
  const delta=spec.rig?spec.start-spec.origin:0;
  const s={...spec,id:spec.rig||spec.id,key:spec.id,events:spec.events.map(e=>({...e,f:e.f+delta}))};
  const rows=[],ground=s.id==='after'?-9:seeks(s,'floor'),fall=seeks(s,'fall');
  const kThrow=seeks(s,'knife'),kOff=min(kThrow,seeks(s,'strip')+1,seeks(s,'smash')+1,seeks(s,'lift')+1);
  const bThrow=seeks(s,'throw'),bOff=min(bThrow,fall-(s.id==='second'?57:s.id==='window'?36:39));
  const leftStation=march(s,max(0,fall-30),0).at,rightStation=march(s,max(0,ground-30),1).at;
  let batArc,knifeArc;
  for(let index=0;index<s.count;index++){
   const f=index+delta;
   const b=s.pro?lead(lib,s,f):kimInfo(descend(leftKim(s,f),leftStation,1,f-fall+30));
   const other=rightKim(s,f,b);
   const r=descend(other,rightStation,-1,f-ground+30);
   const knock=beat(s,'down',f,0,2,2,8);
   if(knock){
    r.look-=knock*6;r.head[1]-=knock*1.1;
    const palms=r.arms.map(l=>l[2].slice());palms[0][1]-=knock*1.4;
    actor(r,palms,[[.1,.23,1.75],[.15,-.85,-1.32]])
   }
   const d=kimInfo(r);
   if(f===bOff&&!s.pro)batArc=launch(b.bat,true,f,bThrow===f?136:b.hip[0]+38,bThrow===f?33:20,bThrow===f?4:1,bThrow===f?44:5);
   if(f===kOff)knifeArc=launch(d.dagger,false,f,f===kThrow?-28:d.hip[0]+(f<ground-45?29:-19),f===kThrow?31:s.knifeAir||27,f===kThrow?-5:4,f===kThrow?46:19);
   const follow=s.id==='first'?-9+10*ramp(f,113,213):s.id==='hammer'?-9+10*ramp(f,0,95):0;
   const camera=follow+(s.camera??stations[s.id])+(s.id==='space'?-26*ramp(f,9,86):s.id==='second'?-21*ramp(f,60,362)+24*ramp(f,405,498):0);
   rows.push({f:index,b,d,camera,freeKnife:f>kOff&&knifeArc?knifeArc(f):null,freeBat:f>bOff&&batArc?batArc(f):null})
  }
  if(s.id==='after'){
   const fallen=get('three').rows.at(-1);
   for(const row of rows)row.freeKnife=fallen.freeKnife;
  }
  const events=spec.events.map(e=>({...e,at:point(rows[e.f],e)}));
  const result={s:spec,rows,events};
  cache.set(spec.id,result);return result
 }
 return {get,lib}
}
