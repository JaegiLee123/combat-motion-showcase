import {init,defaults} from './render.js?v=20261219_224021_gemini';
import {all} from './score.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),cards=document.querySelector('.entries');
let index=0,t=0,s,playing=true,loop=false,rate=1,fx=defaults(),prev=0,last=-1;
const select=(k,v)=>$(k).setAttribute('aria-pressed',String(v));
const pad=i=>String(i).padStart(2,'0');
const go=d=>index<6?(index+d+6)%6:6+(index-6+d+10)%10;
const row=i=>(i<6?'D':'C')+pad(i<6?i+1:i-5);
const pause=v=>{playing=!v;$('play').textContent=playing?'Ⅱ':'▶';prev=performance.now()};
async function play(){
 const {frame}=await init();$('load').hidden=true;
 function draw(force=false){
  const a=Math.max(0,Math.min(s.n-1,Math.floor(t)));
  if(a===last&&!force)return;
  last=a;frame(canvas,index,a,fx);$('seek').value=a;
  $('time').textContent=(a/60).toFixed(2)+' / '+(s.n/60).toFixed(2)+'s';
 }
 function change(i){
  index=i;s=all[index];t=0;last=-1;rate=1;fx=defaults();pause(false);
  let url=new URL(location.href);url.searchParams.set('scene',s.id);history.replaceState(null,'',url);
  $('seek').max=s.n-1;$('speed').textContent='1×';$('phrase').textContent=s.phrase;
  document.querySelector('h2').textContent=s.name;$('idx').textContent=row(i);
  canvas.setAttribute('aria-label',s.name+' '+s.phrase);
  select('duel',i<6);select('solo',i>=6);
  cards.replaceChildren();
  for(let j=i<6?0:6;j<(i<6?6:16);j++){
   let el=document.createElement('button');el.innerHTML='<b>'+row(j)+'</b><span>'+all[j].name+'</span><time>'+(all[j].n/60).toFixed(1)+'초</time>';
   el.className=j===index?'on':'';el.onclick=()=>change(j);cards.appendChild(el)
  }
  for(let k of Object.keys(fx)){
   select(k,fx[k]);$(k).onclick=()=>{fx[k]=!fx[k];select(k,fx[k]);draw(true)}
  }
  draw()
 }
 const toggle=()=>pause(playing);
 $('play').onclick=canvas.onclick=toggle;
 $('next').onclick=()=>change(go(1));$('prev').onclick=()=>change(go(-1));
 $('loop').onclick=()=>{loop=!loop;select('loop',loop)};
 $('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;$('speed').textContent=rate+'×'};
 $('duel').onclick=()=>change(0);$('solo').onclick=()=>change(6);
 $('seek').oninput=e=>{pause(true);t=Number(e.target.value);draw()};
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('movie').requestFullscreen?.();
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='복사 완료';setTimeout(()=>$('share').textContent='장면 링크 복사',1400)}catch{prompt('장면 주소',location.href)}};
 document.addEventListener('keydown',e=>{
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();pause(true);t=Math.max(0,Math.min(s.n-1,last+(e.code==='ArrowLeft'?-1:1)));draw()}
 });
 const id=new URLSearchParams(location.search).get('scene');
 let pos=all.findIndex(x=>x.id===id);change(pos<0?3:pos);
 function tick(now){
  if(playing){
   t+=Math.min(90,Math.max(0,now-prev))*.06*rate;
   if(t>=s.n){if(loop)t%=s.n;else change(go(1))}
   draw();
  }
  prev=now;requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
play().catch(e=>{$('load').textContent='재생을 시작하지 못했습니다. 새로고침해 주세요.';console.error(e)});