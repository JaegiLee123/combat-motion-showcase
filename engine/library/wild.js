import {animal,names} from './wild-actors.js?v=20261219_224021_gemini';

const $=id=>document.getElementById(id);
const args=new URLSearchParams(location.search),id=args.get('animal')||'tiger';
const ctx=$('screen').getContext('2d');
const pad=n=>String(n).padStart(3,'0'), batch=24;
let kit,clip,frame=0,time=0,last=0,playing=false,flip=args.get('flip')==='1';
function share(frameNumber){
 const url=new URL(location.href);
 url.searchParams.set('animal',id);url.searchParams.set('move',clip.id);
 if(flip)url.searchParams.set('flip','1');else url.searchParams.delete('flip');
 if(frameNumber===undefined)url.searchParams.delete('frame');else url.searchParams.set('frame',frameNumber);
 return url.href;
}
function sync(){history.replaceState(null,'',share(playing?undefined:frame))}
function draw(f){
 frame=Math.min(clip.n-1,Math.max(0,Math.floor(f)||0));
 kit.paint(ctx,clip,frame,flip);
 $('seek').value=frame;
 $('frame').value=pad(frame)+' / '+pad(clip.n-1);
}
function play(on){
 playing=on;last=0;time=frame;
 $('play').textContent=on?'Ⅱ':'▶';
 $('play').setAttribute('aria-label',on?'일시 정지':'재생');
 sync();
}
function seek(f){draw(f);play(false)}
function choose(item,start=0,auto=true){
 clip=item;$('seek').max=item.n-1;
 $('title').textContent=item.name;
 for(const b of $('moves').children){
   if(b.dataset.id===item.id){
     b.setAttribute('aria-current','true');
     if($('moves').clientHeight<$('moves').scrollHeight)$('moves').scrollTop=Math.max(0,b.offsetTop-$('moves').offsetTop-90);
   }else b.removeAttribute('aria-current');
 }
 const other=id==='cheetah'?'savanna':['tiger','lion'].includes(id)?'panthera':null;
 if(other){
   $('pair').href='../'+other+'/index.html?scene='+encodeURIComponent(item.id);
   $('pair').hidden=false;
 }
 $('part').replaceChildren();
 for(let i=0;i<item.n;i+=batch){
   const stop=Math.min(item.n,i+batch);
   $('part').add(new Option(pad(i)+' – '+pad(stop-1)+' F',i));
 }
 draw(start);$('part').value=frame-frame%batch;play(auto);
}
function tick(now){
 if(playing&&last){
   time=(time+Math.min(now-last,100)*.06*parseFloat($('speed').value))%clip.n;
   if(Math.floor(time)!==frame)draw(time);
 }
 last=now;requestAnimationFrame(tick);
}
function save(canvas,file){
 canvas.toBlob(blob=>{
   if(!blob)return;
   const link=document.createElement('a');link.download=file+'.png';
   link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 },'image/png');
}
const file=()=>id+'-'+clip.id+(flip?'-flip':'');
function sheet(){
 const start=Number($('part').value),end=Math.min(start+batch,clip.n),cols=6;
 const c=document.createElement('canvas');c.width=640*cols;c.height=360*Math.ceil((end-start)/cols);
 const tile=document.createElement('canvas');tile.width=640;tile.height=360;
 const out=c.getContext('2d'),ink=tile.getContext('2d');
 for(let f=start;f<end;f++){
   kit.paint(ink,clip,f,flip);
   out.drawImage(tile,(f-start)%cols*640,Math.floor((f-start)/cols)*360);
 }
 save(c,file()+'-'+pad(start)+'-'+pad(end-1));
}
async function boot(){
 kit=await animal(id);
 const title=names[id];document.title=title+' · 모션 뱅크';$('name').textContent=title;
 document.body.style.setProperty('--floor',({kangaroo:'83%',sunbear:'90%',chimp:'87%'})[id]||'80%');
 $('total').textContent=kit.clips.length;
 for(const item of kit.clips){
   const b=document.createElement('button');b.dataset.id=item.id;
   b.textContent=item.name;
   const n=document.createElement('small');n.textContent=item.n+' F';b.append(n);
   b.onclick=()=>choose(item);$('moves').append(b);
 }
 $('flip').setAttribute('aria-pressed',String(flip));
 $('flip').onclick=()=>{flip=!flip;$('flip').setAttribute('aria-pressed',String(flip));draw(frame);sync()};
 $('play').onclick=()=>play(!playing);
 $('seek').oninput=e=>seek(Number(e.target.value));
 $('next').onclick=()=>seek((frame+1)%clip.n);
 $('prev').onclick=()=>seek((frame+clip.n-1)%clip.n);
 $('still').onclick=()=>save($('screen'),file()+'-'+pad(frame));
 $('sheet').onclick=sheet;
 $('copy').onclick=async()=>{
   const url=share(playing?undefined:frame);
   try{await navigator.clipboard.writeText(url);$('copy').textContent='복사 완료';setTimeout(()=>$('copy').textContent='링크 복사',1600)}
   catch{prompt('동작 주소',url)}
 };
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input,button'))return;
   const cmd={Space:'play',ArrowRight:'next',ArrowLeft:'prev'}[e.code];
   if(cmd){e.preventDefault();$(cmd).click()}
 });
 document.addEventListener('visibilitychange',()=>{last=0});
 $('studio').hidden=false;
 const selected=kit.clips.find(s=>s.id===args.get('move'))||kit.clips[0];
 choose(selected,Number(args.get('frame')), !args.has('frame')&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 requestAnimationFrame(tick);
}
boot().catch(err=>{$('error').hidden=false;$('studio').hidden=true;$('name').textContent='동물 도감';console.error(err)});
