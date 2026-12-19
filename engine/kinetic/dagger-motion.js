import {catalog,lookup,programme,standard} from './dagger-book.js?v=20261219_224021_gemini';
import {world,local,along,sub,between,plus,lockArm,single,ramp,clamp,mix,win} from './dagger-poses.js?v=20261219_224021_gemini';
import {strike,foe,contacts} from './dagger-strikes.js?v=20261219_224021_gemini';
import {special,release} from './dagger-pairs.js?v=20261219_224021_gemini';
export {catalog,lookup,programme};
const memo=new Map();
const solo=s=>!s.h||s.kind==='down';
export function book(id,branch='auto'){
 const s=lookup(id);if(!s)throw RangeError('Unknown dagger take '+id);
 const k=s.kind,H=s.h,mode=s.choice&&branch!=='auto'?branch:standard(s);
 const key=s.id+'/'+mode;if(memo.has(key))return memo.get(key);
 const standalone=solo(s),scene=['bat','cross','ground','late'].includes(k);
 const strikeAt=standalone||scene?null:strike(s,H,mode);
 const base=strikeAt?strikeAt.dagger.tip[0]+(mode==='guard'?14:k==='over'?8:7):0;
 const hooks=contacts(s);
 const blocks=mode==='guard'?hooks.map(h=>{
  const at=strike(s,h,mode);
  return world(at,at.dagger.tip)
 }):[];
 const gap=k==='drop'?H+6:k==='strip'?H+39:k==='down'?22:null;
 const drop=gap==null?null:k==='down'?single('down',gap,s.n):strike(s,gap,mode);
 const marks=[],frames=[],swings=[];
 const event=(frame,type,at,power=1)=>{
  const puncture=(type==='yield'||type==='rebound')&&k!=='cut'&&k!=='rise';
  marks.push({frame,type,at,power,puncture})
 };
 let dropStart=-1,hitFloor=-1;
 for(let f=0;f<s.n;f++){
  // Preserve the authored ten-second interval and the four individual checks.
  const freeze=s.choice&&k!=='chase'&&k!=='double'&&mode!=='evade'?(mode==='guard'?1:2):0;
  const t=f-clamp(f-H,0,freeze);
  let p,b=null,camera=0,loose=null;
  if(standalone){
   p=single(k,t,s.n);
   camera=['walk','run','back'].includes(k)?p.hip[0]+8:k==='down'?-7:5
  }else if(scene)({p,b,camera,loose}=special(s,t));
  else{
   p=strike(s,t,mode);b=foe(s,t,mode,p,base);
   if(mode==='guard'&&k!=='over'){
    // The parry is on the visible forearm. Follow the hand for one beat
    // only. The defender has no influence on the authored blade path.
    const g=hooks.reduce((a,h)=>Math.max(a,(k==='chase'&&h===H)?0:win(t,h-12,h-1,h+1,h+10)),0);
    if(g){
     const socket=local(b,blocks.length>1&&t>H+11?blocks[1]:blocks[0]);socket[2]=6;
     const to=plus(socket,[-1.4,-4.6,0]);
     lockArm(b,0,between(b.arms[0][2],to,g),[-.18,1,.34])
    }
   }
   const x=world(p,p.hip)[0];
   camera=k==='rush'?Math.min(base*.5,x+35):k==='press'?24:k==='bind'||k==='strip'?21:base*.48+(k==='chase'?16:k==='double'?7:0)*ramp(t,H,H+25)
  }
  if(gap!=null&&t>gap)loose=release(p,drop,t-gap,k==='down'?1.37:k==='strip'?.86:.83,k==='drop'?-1:1);
  if(loose&&dropStart<0){dropStart=f-1;hitFloor=dropStart+loose.land}
  if(loose&&[hitFloor,hitFloor+8].includes(f))event(f,'metal',loose.mid,f===hitFloor?.7:.26);
  frames.push({s,f,t,p,b,camera,loose,mode});
  if(k==='down'&&(f===42||f===127))event(f,'ground',world(p,p.hip),.69);
  if(k==='late'){
   if(f===H+20)event(f,'counter',world(p,p.head),1);
   if(f===H+48||f===H+133)event(f,'ground',world(p,p.hip),.68);
   if(f===H+600||f===H+685)event(f,'ground',world(b,b.hip),.72)
  }
  if(k==='cross'&&f===88)event(f,'yield',world(p,p.dagger.tip),.82);
  if(k==='ground'&&f===59)event(f,'bind',world(p,p.wrists[0]),.45);
  if(!standalone&&hooks.includes(f)){
   swings.push(f);
   if(mode==='evade'||(k==='chase'||k==='cross')&&f===H)continue;
   if(k==='bat'){event(f,'counter',world(b,b.bat.tip),1);continue}
   const lock=k==='bind'||k==='strip'||k==='over'&&mode==='guard';
   const type=lock?'bind':mode==='guard'||k==='ground'?'guard':k==='drop'?'rebound':'yield';
   const at=world(p,lock?p.wrists[0]:p.dagger.tip);
   event(f,type,at,lock?.42:type==='guard'?.47:k==='press'?.61:.9)
  }
 }
 if(k==='cross')swings.push(88);
 const data={s,frames,marks,swings,mode};memo.set(key,data);return data
}
