// 48-frame pages bound browser canvas memory even on the 16-second two-shot.
// PNG is already compressed, so use ZIP's store method without a CDN dependency.
import {surface} from './bat-scene.js?v=20261221_092647_codex';
const encoder=new TextEncoder();
const table=Array.from({length:256},(_,i)=>{
 let x=i;for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0);return x
});
function archive(files){
 const local=[],toc=[];let offset=0,central=0;
 for(const [name,data]of files){
  const title=encoder.encode(name),crc=data.reduce((n,b)=>(n>>>8)^table[(n^b)&255],0xffffffff)^0xffffffff;
  const header=new DataView(new ArrayBuffer(30));
  header.setUint32(0,0x04034b50,true);header.setUint16(4,20,true);header.setUint16(12,33,true);
  header.setUint32(14,crc,true);header.setUint32(18,data.length,true);header.setUint32(22,data.length,true);
  header.setUint16(26,title.length,true);local.push(header.buffer,title,data);
  const entry=new DataView(new ArrayBuffer(46));
  entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true);
  new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));
  entry.setUint32(42,offset,true);toc.push(entry.buffer,title);
  central+=46+title.length;offset+=30+title.length+data.length
 }
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);
 for(const i of [8,10])end.setUint16(i,files.length,true);
 end.setUint32(12,central,true);end.setUint32(16,offset,true);
 return new Blob([...local,...toc,end.buffer],{type:'application/zip'})
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const png=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('PNG encoding failed'))));
export async function exportTake(app,format,s,f,opts,progress){
 const {width:w,height:h}=app,name=`ep13-${s.id}-${opts.solo}`,one=surface(w,h);
 const columns=6,pageSize=48,files=[];
 const draw=i=>app.render(one,s.id,i,{...opts,transparent:true});
 if(format==='still'){draw(f);download(await png(one.canvas),`${name}-${f}.png`);return}
 const frames=Array.from({length:s.count},(_,i)=>app.info(s.id,i,opts));
 const json=encoder.encode(JSON.stringify({...s,fps:60,width:w,height:h,columns,pageSize,
  settings:{...opts,transparent:true},frames}));
 if(format==='json'){download(new Blob([json],{type:'application/json'}),name+'.json');return}
 files.push([name+'.json',json]);
 for(let i=0;i<s.count;i+=pageSize){
  const limit=Math.min(s.count,i+pageSize),sheet=surface(w*columns,h*Math.ceil((limit-i)/columns));
  for(let frame=i;frame<limit;frame++){
   if(frame%12===0){
    progress(`PNG 시트 저장 중　${frame} / ${s.count}`);
    await new Promise(resolve=>setTimeout(resolve,1))
   }
   draw(frame);sheet.drawImage(one.canvas,(frame-i)%columns*w,Math.floor((frame-i)/columns)*h)
  }
  const bytes=new Uint8Array(await (await png(sheet.canvas)).arrayBuffer());
  files.push([name+'-'+String(i).padStart(4,'0')+'.png',bytes]);
  sheet.canvas.width=1
 }
 download(archive(files),name+'.zip')
}
