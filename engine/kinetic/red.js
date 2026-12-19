(()=>{
'use strict';
const atlas=window.RED_ATLAS, clips=atlas.clips, cats=atlas.categories;
const $=id=>document.getElementById(id),ctx=$('field').getContext('2d',{alpha:false});
const fmt=i=>String(i+1).padStart(3,'0'),pick=(q,on)=>q.setAttribute('aria-pressed',String(!!on)),txt=(id,v)=>$(id).textContent=v;
const query=new URLSearchParams(location.search);
const opt={trail:true,rig:false,onion:false};
let index=Math.max(0,clips.findIndex(c=>c.id===query.get('move'))),i=0,play=!query.has('f'),speed=1,cycle=false,cat='*',pool=[],frameStart=0,motion=null,raf=0;
const icon=s=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+s+'"/></svg>';
const buttons=[],thumbs=[];
const suggest=()=>matchMedia('(max-width:540px)').matches;
let toastID=0;
function say(v){$('msg').hidden=false;txt('msg',v);clearTimeout(toastID);toastID=setTimeout(()=>$('msg').hidden=true,2200)}
function playbutton(){
 $('play').innerHTML=icon(play?'M5 3h5v18H5zm9 0h5v18h-5z':'M5 2v20l16-10z');
 $('play').setAttribute('aria-label',play?'일시정지':'재생');
}
function modebutton(){
 const d=cycle?'M4 6h16m-5-4 5 4-5 4M4 18h16m-5-4 5 4-5 4':'M19 10V6H5l4-4M5 6l4 4M5 14v4h14l-4 4m4-4-4-4';
 $('cycle').innerHTML=icon(d)+(cycle?(suggest()?'연속':'목록 연속 재생'):(suggest()?'반복':'한 동작 반복'));
 pick($('cycle'),cycle);
}
function paint(){
 RedRig.render(ctx,motion,i,opt);
 const pos=100*i/(motion.f.length-1);
 $('seek').value=i;$('elapsed').style.width=pos+'%';
 txt('time','F'+(motion.start+i)+'   ·   '+String(i+1).padStart(2,'0')+' / '+motion.f.length);
 $('poseTag').hidden=i!==motion.hit;
 for(let j=0;j<thumbs.length;j++)thumbs[j].setAttribute('aria-current',String(j===i));
 let b=thumbs[i];if(!b)return;
 if(!play||cycle===false){
    const s=$('strip'),x=b.offsetLeft-s.offsetLeft;
    if(x<s.scrollLeft||x+b.offsetWidth>s.scrollLeft+s.clientWidth)s.scrollLeft=x-s.clientWidth*.43;
 }
}
function thumb(c,k,w,h){
 const t=document.createElement('canvas');t.width=w;t.height=h;
 RedRig.mini(t.getContext('2d'),c,k);
 t.setAttribute('aria-hidden','true');return t;
}
function stop(k){
 play=false;i=Math.min(motion.f.length-1,Math.max(0,k));paint();playbutton();
}
function step(d){stop((i+d+motion.f.length)%motion.f.length)}
function playPause(){
 if(play){stop(i);return}
 if(i===motion.f.length-1)i=0;
 play=true;frameStart=performance.now()-i*1000/(motion.fps*speed);
 playbutton();paint();
}
function select(k,f=0,resume=true,fromList=false){
 if(!clips[k])return;
 if(buttons[index])buttons[index].removeAttribute('aria-current');
 index=k;motion=clips[k];i=Math.max(0,Math.min(f,motion.f.length-1));
 play=resume;playbutton();
 txt('title',motion.title);txt('ref',fmt(index)+'  /  '+cats[motion.type]);
 txt('ep','SHOCK '+motion.ep);txt('source','F'+motion.start+' – '+motion.end);
 txt('fps',motion.f.length+'장  ·  '+motion.fps+' fps');
 $('seek').max=motion.f.length-1;
 $('mark').style.left=100*motion.hit/(motion.f.length-1)+'%';
 $('strip').replaceChildren();thumbs.length=0;$('strip').scrollLeft=0;
 motion.f.forEach((_,k)=>{
    const b=document.createElement('button');
    b.append(thumb(motion,k,156,156),String(motion.start+k));
    b.title='F'+(motion.start+k);b.onclick=()=>stop(k);
    $('strip').append(b);thumbs.push(b);
 });
 const btn=buttons[k];btn.setAttribute('aria-current','true');
 if(!fromList&&!btn.hidden){
    let a=$('list'),r=btn.getBoundingClientRect(),v=a.getBoundingClientRect();
    if(r.top<v.top||r.bottom>v.bottom)a.scrollTop+=r.top-v.top-6;
 }
 frameStart=performance.now()+(!resume?0:125);
 paint();

}
function go(d){
 if(!pool.length)return;
 const k=pool.indexOf(index);
 select(pool[k<0?0:(k+d+pool.length)%pool.length]);
}
function clock(t){
 if(play&&!document.hidden){
    let p=Math.floor((t-frameStart)*speed*motion.fps/1000);
    if(p>=motion.f.length+Math.round(.27*speed*motion.fps)){
        if(cycle&&pool.length>1)go(1);
        else{i=0;frameStart=t+140;paint();}
    }else{
        let k=Math.min(motion.f.length-1,Math.max(0,p));
        if(k!==i){i=k;paint();}
    }
 }
 raf=requestAnimationFrame(clock);
}
function filter(switchClip=false){
 const q=$('query').value.trim().toLowerCase(),n=Number(q.replace(/^f/,''));
 const e=Number($('episode').value);
 pool=[];
 const nodes=document.createDocumentFragment();
 clips.forEach((c,k)=>{
    const key=c.id+' '+fmt(k)+' '+c.title+' '+cats[c.type]+' shock '+c.ep;
    if((!e||e===c.ep)&&(cat==='*'||cat===c.type)&&(!q||key.includes(q)||(Number.isInteger(n)&&c.start<=n&&n<=c.end))){
        nodes.appendChild(buttons[k]);pool.push(k);
    }
 });
 $('list').replaceChildren(nodes);$('list').scrollTop=0;
 if(!pool.length){let m=document.createElement('p');m.textContent='검색 결과가 없습니다. 편수나 검색어를 바꿔 보세요.';$('list').append(m)}
 txt('num',pool.length+' / '+clips.length);
 for(const b of [$('back'),$('forward')])b.disabled=pool.length<2;
 if(switchClip&&pool.length&&!pool.includes(index))select(pool[0]);
}
for(const type of ['*','W','R','A','K','D','B','S']){
 const b=document.createElement('button');b.textContent=type==='*'?'전체':cats[type];
 b.title=b.textContent+' · '+clips.filter(c=>type==='*'||c.type===type).length+'개';
 pick(b,type==='*');
 b.onclick=()=>{
    cat=type;
    for(const other of $('cats').children)pick(other,b===other);
    filter(true);
 };
 $('cats').append(b);
}
clips.forEach((c,k)=>{
 const b=document.createElement('button');b.className='entry';
 const tag=document.createElement('span');tag.className='no';tag.textContent=fmt(k);
 const info=document.createElement('div'),name=document.createElement('strong'),sub=document.createElement('small');
 name.textContent=c.title;sub.textContent=cats[c.type]+'  ·  SHOCK '+c.ep+'   /   F'+(c.start+c.hit);info.append(name,sub);
 b.append(tag,thumb(c,c.hit,166,134),info);
 b.onclick=()=>{select(k,0,true,true);if(innerWidth<=860)document.querySelector('.watch').scrollIntoView({block:'start',behavior:'instant'});};
 buttons.push(b);
});
$('query').oninput=()=>filter(false);
$('query').onkeydown=e=>{if(e.key==='Enter'&&pool.length)buttons[pool[0]].click()};
$('episode').onchange=()=>filter(true);
$('play').onclick=playPause;$('field').onclick=playPause;
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('back').onclick=()=>go(-1);$('forward').onclick=()=>go(1);
$('contact').onclick=()=>stop(motion.hit);
$('cycle').onclick=()=>{cycle=!cycle;modebutton()};
$('seek').oninput=e=>stop(Number(e.target.value));
$('seek').onpointerdown=()=>stop(i);
for(const b of document.querySelectorAll('[data-sp]'))b.onclick=()=>{
 speed=Number(b.dataset.sp);frameStart=performance.now()-i*1000/(speed*motion.fps);
 for(const s of document.querySelectorAll('[data-sp]'))pick(s,s===b);
};
for(const k of Object.keys(opt))$(k).onclick=()=>{
 opt[k]=!opt[k];pick($(k),opt[k]);$('measure').hidden=!opt.rig;paint();
};
$('fill').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 const p=$('player');try{await p.requestFullscreen()}catch{p.classList.toggle('open')}
};
$('copy').onclick=async()=>{
 stop(i);
 const u=new URL(location.href);u.search='';u.hash='';
 u.searchParams.set('move',motion.id);u.searchParams.set('f',String(motion.start+i));
 try{await navigator.clipboard.writeText(u.href);say('현재 프레임 링크를 복사했습니다.')}catch{prompt('현재 프레임 링크',u.href)}
};
$('save').onclick=()=>{
 const json=JSON.stringify({credit:atlas.artist,units:'clockwise degrees, y down',dimensions:atlas.dims,columns:['hipX','hipY','neck','spine','arm1','forearm1','arm2','forearm2','thigh1','shin1','thigh2','shin2','bow','foot1','foot2'],...motion},null,2);
 const u=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.download='red-'+motion.id+'.json';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
};
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return;
 const act={' ':playPause,ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),ArrowUp:()=>go(-1),ArrowDown:()=>go(1),h:()=>stop(motion.hit),Escape:()=>$('player').classList.remove('open')}[e.key];
 if(act){e.preventDefault();act()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)frameStart=performance.now()-i*1000/(motion.fps*speed)});
window.addEventListener('resize',modebutton);
filter();
const initial=Number(query.get('f'))-clips[index].start;
modebutton();select(index,Number.isInteger(initial)?Math.max(0,initial):0,play);
raf=requestAnimationFrame(clock);
})();
