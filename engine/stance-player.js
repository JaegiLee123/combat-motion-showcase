import {wardrobeFace} from './face-sampling.js?v=20261221_092647_codex';
import {BASE_IDS} from './wardrobe.js?v=20261221_092647_codex';

const tones=['arcade','pop','pocket'];
export async function loadStances(image,wardrobe){
  const ready=new Map(),loading=new Map();
  function bank(style,id){
    return ready.get(tones[style]+'-'+id);
  }
  async function ensure(style,id){
    const key=tones[style]+'-'+id;
    if(ready.has(key))return ready.get(key);
    if(!loading.has(key)){
      const request=(async()=>{
        const response=await fetch('art/stances/'+key+'.json');
        if(!response.ok)throw Error(key+' '+response.status);
        const meta=await response.json();
        const pages=await Promise.all(Array.from({length:meta.pages},(_,i)=>image('art/'+meta.name+'-'+i+'.png')));
        const item={...meta,pages};
        ready.set(key,item);return item;
      })().finally(()=>loading.delete(key));
      loading.set(key,request);
    }
    return loading.get(key);
  }
  function prepare(base){return Promise.all(tones.map((_,style)=>ensure(style,BASE_IDS[base])));}
  function prune(){
    const retained=new Set(['preview','common',...wardrobe.choices.map(p=>BASE_IDS[p.base])]);
    for(const key of ready.keys())if(!retained.has(key.split('-')[1]))ready.delete(key);
  }
  const fixed=tones.flatMap((_,style)=>['preview','common'].map(id=>ensure(style,id)));
  const bases=[...new Set(wardrobe.choices.map(p=>p.base))].map(prepare);
  await Promise.all([...fixed,...bases]);
  return {bank,prepare,prune};
}

export function tile(ctx,bank,row,offset){
  const id=row[offset];if(id<0)return;
  const [page,sx,sy,w,h]=bank.regions[id],s=bank.scale;
  ctx.drawImage(bank.pages[page],sx,sy,w,h,row[offset+1]/s,row[offset+2]/s,w/s,h/s);
}

export function drawActor(ctx,wardrobe,style,who,look,bank,row,stock){
  if(stock)tile(ctx,stock.bank,stock.body,who?3:6);
  else tile(ctx,bank,row,0);
  if(look.gear===3||look.gear===4)tile(ctx,bank,row,look.gear===3?9:12);
  const [hx,hy,angle,squash,reaction]=row.slice(15);
  ctx.save();ctx.translate(hx,hy);ctx.scale(who?-1:1,1);ctx.rotate(angle*Math.PI/180);
  ctx.scale(1+squash,1-squash);
  wardrobeFace(ctx,wardrobe.head(style,who,look,reaction),-24,-30,48,52);ctx.restore();
  if(stock)tile(ctx,stock.bank,stock.arms,who?0:3);
  else tile(ctx,bank,row,3);
  if(look.gear===2)tile(ctx,bank,row,6);
}

export function makePoster(stances,wardrobe){
  const scratch=document.createElement('canvas');scratch.width=640;scratch.height=320;
  return function poster(target,style,who,look,detail=false,frame=null){
    const id=BASE_IDS[look.base],track=frame===null?null:stances.bank(style,id);
    const bank=track||stances.bank(style,'preview'),s=bank.scale;
    const row=track?track.clips.idle[frame%track.clips.idle.length][who]:bank.posters[id][who];
    const ctx=scratch.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,640,320);
    ctx.setTransform(s,0,0,s,0,0);ctx.imageSmoothingEnabled=false;
    drawActor(ctx,wardrobe,style,who,look,bank,row);
    const out=target.getContext('2d');out.clearRect(0,0,target.width,target.height);out.imageSmoothingEnabled=false;
    let cx=who?197:125,cy=92,h=107;
    if(detail&&look.gear===1){cx=row[15];cy=row[16]-4;h=47;}
    if(detail&&look.gear>=2){
      const offset=(look.gear-2)*3+6,region=bank.regions[row[offset]];
      if(region){cx=(row[offset+1]+region[3]/2)/s;cy=(row[offset+2]+region[4]/2)/s;h=look.gear===4?43:36;}
    }
    const w=h*target.width/target.height;
    out.drawImage(scratch,Math.round((cx-w/2)*s),Math.round((cy-h/2)*s),Math.round(w*s),Math.round(h*s),0,0,target.width,target.height);
  };
}
