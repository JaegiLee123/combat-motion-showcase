import {pixelPreview} from '../face-sampling.js?v=20261221_092647_codex';
import {arena,foley} from './tyson-stage.js?v=20261221_092647_codex';
export function startBoxingRoom({slot,fighter,load,clips,faces,layout,stage=arena}){
const $=id=>document.getElementById(id);
const args=new URLSearchParams(location.search),pad=n=>String(n).padStart(3,'0');
const actor=$('actor'),{context:c,present}=pixelPreview(actor);
const save=(data,name)=>{
 const href=URL.createObjectURL(data);
 const a=Object.assign(document.createElement('a'),{href,download:name});
 a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);
};
const png=(canvas,name)=>canvas.toBlob(blob=>save(blob,name+'.png'),'image/png');
const state={clip:clips[0],f:0,play:!args.has('frame')&&!matchMedia('(prefers-reduced-motion: reduce)').matches,
 speed:1,fx:args.get('fx')!=='0',flip:args.get('flip')==='1',face:null};
const switches=['boost','warp','impact'],sound=foley();
const reset=()=>Object.assign(state,{boost:true,warp:true,impact:true});
reset();stage($('ring'));
let bank,elapsed=0,last=0;
const focus=s=>s.hit??(s.impulses||[]).at(-1)??s.marks[Math.floor(s.marks.length/2)][0];
const options=()=>({fx:state.fx&&!!(state.clip.skill||state.clip.effects),face:state.face,flip:state.flip,boost:state.boost,warp:state.warp,impact:state.impact});
function playing(play){
 state.play=play;last=performance.now();elapsed=0;
 $('play').textContent=play?'Ⅱ':'▶';
}
function pressed(el,value){el.setAttribute('aria-pressed',String(value))}
function draw(){
 const {clip:s,f,flip,face}=state;
 const p=bank.paint(c,s,f,options());present();
 const phase=s.marks.filter(([key])=>key<=f).at(-1);
 $('phase').textContent=phase?.[1]||'준비';
 $('currentFace').textContent=faces[p[slot].face];
 $('counter').textContent=pad(f)+' / '+pad(s.count-1);
 $('frame').value=f;
 const toeX=p.soles.map(fn=>fn(5,2.4)[0]);
 const anchor=(layout.pivot[0]+toeX[0]+toeX[1]-2*bank.originX)/layout.width;
 const track=-(s.travel||0)*2*f/(s.count-1)/layout.width*(flip?-1:1);
 const style=$('stage').style;
 style.setProperty('--track',track*100+'%');
 style.setProperty('--anchor',((flip?1-anchor:anchor)+track)*100+'%');
 style.setProperty('--opacity',1-Math.min(.55,Math.min(...p[slot].feet.map(v=>v.rise))*.086));
 for(const el of $('events').children)el.dataset.focus=Math.abs(f-Number(el.dataset.frame))<3;
 for(const k of switches){
   const has=s.effects&&(k==='impact'||(s.events.length>0&&!s.miss));
   $(k).disabled=!has||!state.fx;pressed($(k),has&&state.fx&&state[k]);
 }
 for(const item of $('faces').children)pressed(item,item.dataset.face===p[slot].face);
 pressed($('auto'),!face);
 pressed($('flip'),flip);
 $('fx').textContent=options().fx?'FX ON':'FX OFF';
 $('fx').disabled=!(s.skill||s.effects);pressed($('fx'),options().fx);
}
function seek(f){
 playing(false);state.f=(f+state.clip.count)%state.clip.count;draw();
}
// One continuous list. The asset array keeps its published indices for film scripts.
const groups=[...new Set(clips.map(s=>s.group))].map(g=>[g,clips.filter(s=>s.group===g).map(s=>s.id)]);
const order=groups.flatMap(([,ids])=>ids);
const buttons=new Map();
function highlight(s){
 const list=$('clips'),active=buttons.get(s.id);
 for(const [id,b] of buttons)pressed(b,id===s.id);
 const box=list.getBoundingClientRect(),item=active.getBoundingClientRect();
 if(!$('loading').hidden&&box.height<list.scrollHeight){
   let heading=active.previousElementSibling;
   while(heading&&!heading.matches('h3'))heading=heading.previousElementSibling;
   const start=heading?.getBoundingClientRect().top??item.top;
   list.scrollTop+=Math.max(start-box.top,item.bottom-box.bottom+6);
 }else if(item.top<box.top+34)list.scrollTop+=item.top-box.top-34;
 else if(item.bottom>box.bottom)list.scrollTop+=item.bottom-box.bottom+6;
}
function neighbour(direction){
 const index=(order.indexOf(state.clip.id)+direction+order.length)%order.length;
 choose(order[index]);
 if(document.activeElement?.classList.contains('clip'))buttons.get(order[index]).focus({preventScroll:true});
}
function choose(id,f=0,play=true){
 const s=clips.find(s=>s.id===id||(id&&s.skill===id))||clips[0];
 if($('loading').hidden&&state.clip!==s){state.fx=true;state.flip=false;reset()}
 state.clip=s;
 state.f=Math.min(s.count-1,Math.max(0,Math.trunc(f)||0));state.face=null;playing(play);
 $('name').textContent=s.name;$('ord').textContent=String(order.indexOf(s.id)+1).padStart(2,'0');
 $('description').textContent=s.description;
 $('cue').textContent=(s.miss?'통과':s.hit!=null?'타점':'포즈')+' F'+focus(s);
 const events=s.events.length?s.events:s.marks.slice(1).filter(([k])=>k<s.count-1).map(([frame,name])=>({frame,name,kind:'pose'}));
 $('events').replaceChildren(...events.map(e=>{
  const b=document.createElement('button'),tag=s.marks.find(k=>k[0]===e.frame);
  b.dataset.frame=e.frame;b.textContent=(s.miss?'헛스윙':e.name??tag?.[1]??e.kind)+' F'+e.frame;b.onclick=()=>seek(e.frame);
  b.className=e.kind;return b;
 }));
 $('frame').max=s.count-1;
 $('marks').replaceChildren(...s.marks.map(([f,label])=>{
  const tick=document.createElement('i');
  tick.title=label;tick.style.left=(f*100/(s.count-1))+'%';if(f===s.hit||s.events?.some(e=>e.frame===f))tick.className='hit';return tick;
 }));
 $('fight').href='../../all_characters_showcase.html?char='+fighter+'&target=kr_avg_male&skill='+(s.skill||clips[0].skill);
 $('fight').title=s.skill?s.name+' 공방 보기':clips[0].name+' 공방 보기';
 highlight(s);
 const link=new URL(location.href);link.searchParams.set('move',s.id);link.searchParams.delete('frame');link.searchParams.delete('fx');link.searchParams.delete('flip');history.replaceState(null,'',link);
 draw();
}
function step(ts){
 if(state.play){
   elapsed+=Math.max(0,Math.min(100,ts-last))*layout.fps/1000*state.speed;
   const dt=Math.floor(elapsed);elapsed-=dt;
   if(dt){
     for(let j=0;j<dt;j++){
       if(state.clip.offset&&state.f===state.clip.count-1){playing(false);break}
       state.f=(state.f+1)%state.clip.count;sound.tick(state.clip,state.f);
     }
     draw();
   }
 }
 last=ts;requestAnimationFrame(step);
}
function bind(){
 const thumb=Object.assign(document.createElement('canvas'),{width:layout.width,height:layout.height});
 $('clipCount').textContent=clips.length+'종';
 for(const [group,ids]of groups){
  const label=document.createElement('h3');label.textContent=group;$('clips').append(label);
  for(const id of ids){
   const i=clips.findIndex(s=>s.id===id),s=clips[i];
   const btn=document.createElement('button');btn.className='clip';btn.dataset.move=s.id;
   buttons.set(s.id,btn);
   const v=Object.assign(document.createElement('canvas'),{width:140,height:104});
   bank.paint(thumb.getContext('2d'),s,s.thumb??focus(s));
   const x=v.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(thumb,48,7,313,233,0,0,140,104);
   const name=document.createElement('span');name.textContent=s.name;
   const frames=document.createElement('small');frames.className='frames';frames.textContent=s.count+' F';
   name.append(frames);btn.append(v,name);
   btn.onclick=()=>{
    choose(s.id);
    if(matchMedia('(max-width:800px)').matches)document.querySelector('.editor').scrollIntoView({block:'start'});
   };
   $('clips').append(btn);
  }
 }
 for(const [id,name] of Object.entries(faces)){
   const btn=document.createElement('button');btn.dataset.face=id;btn.title=name;
   btn.setAttribute('aria-label',name);
   const v=Object.assign(document.createElement('canvas'),{width:96,height:104});
   v.getContext('2d').drawImage(bank.tile(id),0,0);
   btn.append(v);btn.onclick=()=>{state.face=state.face===id?null:id;draw()};$('faces').append(btn);
 }
 $('movePrev').onclick=()=>neighbour(-1);$('moveNext').onclick=()=>neighbour(1);
 $('prev').onclick=()=>seek(state.f-1);$('next').onclick=()=>seek(state.f+1);
 $('speed').onchange=()=>{state.speed=Number($('speed').value)};
 $('auto').onclick=()=>{state.face=null;draw()};
 $('play').onclick=actor.onclick=()=>{
   if(!state.play&&state.f===state.clip.count-1)state.f=0;
   playing(!state.play);
 };
 for(const k of switches)$(k).onclick=()=>{state[k]=!state[k];draw()};
 $('audio').onclick=()=>{
    const on=sound.toggle();pressed($('audio'),on);$('audio').textContent=on?'효과음 켬':'효과음 끔';
 };
 $('frame').oninput=()=>seek(Number($('frame').value));
 $('cue').onclick=()=>seek(focus(state.clip));
 $('fx').onclick=()=>{state.fx=!state.fx;draw()};
 $('flip').onclick=()=>{state.flip=!state.flip;draw()};
 $('mat').onclick=()=>pressed($('mat'),$('stage').classList.toggle('checker'));
 document.addEventListener('keydown',e=>{
  if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowUp'||e.key==='ArrowDown')neighbour(e.key==='ArrowDown'?1:-1);
  else if(e.key==='ArrowLeft')seek(state.f-1);
  else if(e.key==='ArrowRight')seek(state.f+1);
  else if(e.code==='Space'&&!e.target.closest('button')){$('play').click()}
  else return;
  e.preventDefault();
 });
 const file=()=>slot+'-'+state.clip.id+(options().fx?'-fx':'')+(state.flip?'-left':'')+(state.face?'-'+state.face:'');
 $('sheet').onclick=()=>png(bank.sheet(state.clip,options()),file());
 $('single').onclick=()=>png(c.canvas,file()+'-'+pad(state.f));
 $('meta').onclick=()=>save(new Blob([JSON.stringify(bank.manifest(state.clip,options()))],{type:'application/json'}),file()+'.json');
 $('heads').onclick=()=>png(bank.expressions(),slot+'-expressions');
}
load().then(api=>{
 bank=api;bind();choose(args.get('move'),Number(args.get('frame')),state.play);
 $('loading').hidden=true;
 window[slot+"Room"]={...api,choose,seek,state};
 requestAnimationFrame(step);
}).catch(e=>{$('loading').textContent='에셋 로드 실패 · '+e.message;console.error(e)});
}
