import {elapsed} from './silver-wear.js?v=20261219_224021_gemini';
import {frame} from './average-stage.js?v=20261219_224021_gemini';
// PNGs are compressed already. Store entries directly to keep the browser
// responsive; no external encoders, accounts, uploads or browser extensions.
const table=Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0
});
function u16(n){return [n&255,n>>>8&255]}
function u32(n){return [...u16(n),...u16(n>>>16)]}
function archive(){
 const files=[],toc=[],encoder=new TextEncoder();let offset=0,total=0;
 return {
   add(name,bytes){
     const key=encoder.encode(name),size=bytes.length;let crc=-1;
     for(let i=0;i<size;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8);
     const meta=[...u16(20),...u16(0),...u16(0),...u16(0),...u16(33),...u32(~crc),...u32(size),...u32(size),...u16(key.length),0,0];
     const head=new Uint8Array([80,75,3,4,...meta,...key]);
     const row=new Uint8Array([80,75,1,2,20,0,...meta,...Array(10).fill(0),...u32(offset),...key]);
     files.push(head,bytes);toc.push(row);offset+=head.length+size;total+=row.length;
   },
   close(){
     const n=u16(toc.length);
     return new Blob([...files,...toc,new Uint8Array([80,75,5,6,0,0,0,0,...n,...n,...u32(total),...u32(offset),0,0])],{type:'application/zip'})
   }
 }
}
const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('이미지 저장 실패')),'image/png'));
function save(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
export function install($,get){
 let stop=false;
 $('cancel').onclick=()=>stop=true;
 $('still').onclick=async()=>{
   const {s,f}=get();save(await png($('stage')),'kr_avg_male-'+s.id+'-'+f+'.png')
 };
 async function renderBatch(images){
   const {s,o,pause}=get();pause();stop=false;
   const filename='kr_avg_male-'+s.id+(s.ape||s.relay?'-'+o.layer+(o.tired?'-tired':''):'')+'-60fps';
   const a=document.createElement('canvas');a.width=1440;a.height=810;
   const c=a.getContext('2d'),zip=images?archive():null,frames=[];
   const meta={actor:'kr_avg_male',grade:'C',id:s.id,n:s.n,fps:60,canvas:[1440,810],mirror:o.flip,
     tired:o.tired,keys:s.keys,coordinates:'Stage units, y down. Apply actor x to local joints. Mirror the entire stage for left-facing playback.'};
   if(s.id==='crowd')Object.assign(meta,{plane:'2D',ground:0,pan:o.pan,wide:o.wide,
     coordinates:'World px. Shared y=0. Joint=(actor.x + actor.side * joint[0], joint[1]). Do not add g.x again. For both humans and ape, project to (720 + zoom * (x - center), deck + zoom * y) with frame.camera. Apply mirror last.'});
   if(s.ape||s.relay){
     meta.plane='2D';meta.layer=o.layer;meta.source=s.relay?'relay':s.ape.id;meta.beats=s.beats;
     meta.wide=o.wide;meta.pan=o.pan;meta.actors=s.lineup?100:1;
     meta.effects={boost:o.boost,warp:o.warp,fx:o.fx};
     meta.coordinates=s.encounter||s.relay?'World joint = [actor.x + actor.side * u, v + (actor.drawY || 0)]. Camera = [720 + (X - center) * zoom, deck + Y * zoom]. Mirror last.':
       'World joint = [g.x + p.x + p.d * u, v]. Use frame.camera for projection. Mirror last.';
     meta.exposureTicks=Array.from({length:s.n+1},(_,i)=>s.relay?i:elapsed(s.ape,i,o.tired));
   }
   $('cancel').hidden=false;$('sheet').disabled=$('json').disabled=true;
   try{
     for(let i=0;i<s.n;i++){
       if(stop){$('progress').textContent='저장을 중지했습니다.';return}
       const row=frame(c,s,i,{...o,bg:'clear',bones:false});
       if(images)zip.add(filename+'/'+String(i).padStart(4,'0')+'.png',new Uint8Array(await (await png(a)).arrayBuffer()));
       else frames.push(row);
       if(i%5===0){
         $('progress').textContent=(i+1)+' / '+s.n+'장 준비 중';
         await new Promise(done=>setTimeout(done,0))
       }
     }
     if(images){
       zip.add(filename+'/clip.json',new TextEncoder().encode(JSON.stringify(meta)));
       save(zip.close(),filename+'.zip')
     }else save(new Blob([JSON.stringify({...meta,frames},(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v)],{type:'application/json'}),filename+'.json');
     $('progress').textContent=s.name+' · '+s.n+'장 저장 요청 완료';
   }catch(error){$('progress').textContent='저장에 실패했습니다. '+error.message;console.error(error)}
   finally{$('cancel').hidden=true;$('sheet').disabled=$('json').disabled=false}
 }
 $('sheet').onclick=()=>renderBatch(true);$('json').onclick=()=>renderBatch(false)
}

