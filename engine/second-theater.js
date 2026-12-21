// Chapter deck for the two-corner cut. Reuse the running canvas, controls
// and scene clock. Cutting to a chapter must never create a second player.
const glyph={
 play:'M6 3.8v16.4L20 12Z', pause:'M5 4H10V20H5Z M14 4H19V20H14Z',
 sound:'M2 9H6L11 5V19L6 15H2ZM15 8Q19 12 15 16M18 5Q25 12 18 19',
 mute:'M2 9H6L11 5V19L6 15H2ZM16 9L22 15M22 9L16 15',
 back:'M6 6V18M18 6L10 12L18 18Z',next:'M18 6V18M6 6L14 12L6 18Z',
 expand:'M3 9V4H9M15 4H21V9M3 15V20H9M15 20H21V15',
 shrink:'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21',
 arrow:'M5 19L19 5M6 5H19V18',
 repeat:'M2 11V9Q2 6 5 6H20L17 3M20 6L17 9M22 13V15Q22 18 18 18H4L7 15M4 18L7 21',
 one:'M2 11V9Q2 6 5 6H20L17 3M20 6L17 9M22 13V15Q22 18 18 18H4L7 15M4 18L7 21M11 11L13 10V14'
};
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>';
const two=i=>String(i).padStart(2,'0');
export function theater({state,engine,juice,el,ids,togglePlay,chooseMotion,setPlayButtonUI,syncScrubberBounds,renderBeatChips,renderFrame}){
 const host=document.createElement('main');
 host.id='second';
 document.title='토푸리아 VS 마카체프  |  두 번째 발';
 host.innerHTML=`
 <style>
 body.second-only{display:block!important;min-height:100svh;height:auto!important;overflow-y:auto!important;margin:0;padding:0;background:radial-gradient(ellipse at 17% 8%,#291e1c70,transparent 47%),radial-gradient(ellipse at 90% 48%,#12263742,transparent 56%),#0c0e12}
 body.second-only> :not(#second){display:none!important}
 #second{--gold:#f8c663;--quiet:#a5aab5;--rule:#ffffff1c;--mat:#14171d;--teal:#83d8ef;color:#f3f3f3;font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;line-height:1.4;letter-spacing:-.03em;width:min(1460px,95vw);margin:auto;padding:clamp(15px,3.1vh,40px) 0 24px}
 #second *{box-sizing:border-box}
 #second button,#second a{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font:inherit;letter-spacing:inherit;background:none;border:0;color:inherit;cursor:pointer;padding:0;min-height:40px;touch-action:manipulation}
 #second button:focus-visible,#second a:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}
 #second svg{flex-shrink:0}
 #second header,#second .mast,#second .railhead,#second .tools,#second .brand,#second .corners,#second .toolbar,#second .meta{display:flex;align-items:center}
 #second header,#second .mast,#second .railhead,#second .toolbar,#second .meta{justify-content:space-between}
 #second header{margin:0 0 clamp(14px,2.4vh,27px)}
 #second .brand{gap:10px;font:italic 950 13px/1 Arial,sans-serif;letter-spacing:-.03em;color:var(--gold)}
 #second .brand i{width:6px;height:16px;background:currentColor;transform:skew(-19deg);box-shadow:9px 0,18px 0;margin:0 18px 0 3px}
 #second .brand b{font:750 11px/1.2 system-ui;color:var(--quiet);border-left:1px solid #5c5351;padding-left:11px;letter-spacing:.05em}
 #second .corners{gap:14px;margin:10px 0 0;font-size:clamp(21px,2.36vw,37px);font-weight:930;line-height:1.16;letter-spacing:-.065em}
 #second .corners span{display:flex;gap:9px;align-items:center}
 #second .corners span:before{content:'';height:.69em;width:.18em;border-radius:1px;transform:skew(-14deg);background:#ff5942}
 #second .corners span:last-child:before{background:var(--teal)}
 #second .corners em{color:#aaa7a8;font:900 italic .54em Arial}
 #second header a,#second #fullLink{font-size:13px;font-weight:650;gap:5px;color:var(--quiet)}
 #second header a svg,#second #fullLink svg{width:15px}
 #second .layout{display:grid;grid-template-columns:minmax(0,1fr) clamp(277px,22vw,348px);gap:clamp(17px,2vw,36px)}
 #second article,#second nav{min-width:0}
 #second .player{overflow:hidden;border-radius:10px;background:#121419;border:1px solid #303239;box-shadow:0 14px 47px #0005}
 #second .stage-camera-rig{width:100%!important;max-width:none!important;aspect-ratio:2;height:auto!important}
 #second #stagePill,#second #stageFxTag,#second #juiceCallout,#second #syncStageWrap{display:none!important}
 #second .tools{gap:5px}
 #second .tools button{gap:7px;min-width:39px;min-height:43px;font-size:13px;font-weight:700;white-space:nowrap;color:#f8f9fb;border-radius:6px}
 #second .tools button:hover,#second nav button:hover{background:#ffffff0b}
 #second .tools .icon{width:37px;min-width:37px}
 #second .tools #scPlay{color:var(--gold)}
 #second .tools #scPlay svg{width:22px;height:22px}
 #second .tools #scLoop{padding:0 8px}
 #second .tools #scAudio{padding:0 8px}
 #second .tools #scAudio[aria-pressed=true]{color:var(--gold)}
 #second .toolbar{padding:5px 10px}
 #second #scFrame{border-left:1px solid #ffffff24;padding:1px 12px;font:bold 12px/1.2 ui-monospace,monospace;color:var(--quiet);white-space:nowrap;letter-spacing:0}
 #second .railhead span,#second .tag,#second #scNo,#second #scTime{font:bold 12px ui-monospace,monospace;color:var(--gold);letter-spacing:.025em}
 #second #scRange{appearance:none;-webkit-appearance:none;display:block;position:relative;z-index:8;width:100%;height:18px;margin:-9px 0;padding:0;border:none;outline-offset:3px;cursor:pointer;background:linear-gradient(90deg,var(--gold) var(--pos),#53555d var(--pos)) center / 100% 4px no-repeat;touch-action:pan-y}
 #second #scRange::-webkit-slider-thumb{appearance:none;width:12px;height:12px;border-radius:100%;background:var(--gold);box-shadow:0 0 0 2px #1d1e2280}
 #second .meta{gap:15px;margin:19px 1px 0;align-items:flex-start}
 #second .mast{justify-content:flex-start;gap:10px}
 #second h2{margin:0;line-height:1.35;font-size:clamp(19px,1.55vw,25px);font-weight:850;letter-spacing:-.05em}
 #second #scNo{font-size:18px;font-style:italic}
 #second #scLine{font-size:clamp(13px,1vw,15px);line-height:1.65;word-break:keep-all;color:#bfc3cc;margin:6px 0 0;min-height:3.3em}
 #second #fullLink{flex-shrink:0;min-height:28px}
 #second .railhead{padding:1px 0 12px;color:white;font-size:15px;font-weight:850;border-bottom:1px solid var(--rule)}
 #second .railhead span{color:var(--quiet);font-size:11px}
 #second #scRail{display:grid;grid-template-columns:1fr;margin-top:5px;gap:2px}
 #second nav button{min-width:0;justify-content:flex-start;height:clamp(54px,4.83vw,71px);width:100%;text-align:left;padding:5px 8px;gap:10px;border-radius:6px}
 #second .still{width:clamp(70px,5.7vw,92px);aspect-ratio:16/9;background:#26272a url('./engine/art/second-contact-sheet.png') center 0/100% 1000% no-repeat;flex-shrink:0;border-radius:4px;position:relative}
 #second .still:after{content:attr(data-n);font:700 10px monospace;position:absolute;left:0;bottom:0;padding:2px 4px;background:#08090be8;border-radius:0 4px 0 3px;color:#fff}
 #second nav button strong{display:block;letter-spacing:-.035em;font-size:clamp(13px,1.05vw,16px);font-weight:780}
 #second nav small{display:block;margin-top:2px;color:var(--quiet);font-size:11px;letter-spacing:-.02em}
 #second nav button[aria-current=true]{background:#f7c56415;box-shadow:inset 2px 0 var(--gold)}
 #second nav [aria-current=true] strong{color:var(--gold)}
 #second nav [aria-current=true] .still:after{background:var(--gold);color:#101316}
 #second #rushLab{background:none;margin-top:13px;padding:11px 0;gap:10px;border-top:1px solid var(--rule);justify-content:flex-start}
 #second #rushLab button{flex:0 1 auto;border-radius:6px;padding:0 13px;min-height:39px;border:1px solid #363941;background:#181b22;font-size:12px;color:#afb4bf}
 #second #rushLab button[aria-pressed=true]{color:#ffe5ab;border-color:#6a5637;background:#2c251c}
 #second #rushLab button[aria-pressed=true]:before{color:var(--gold)}
 #second #rushLab output{font-size:12px;margin-left:3px;color:#e7bf77}
 #second .player:fullscreen,#second .player.focus{display:flex;flex-direction:column;justify-content:center;background:#050607;position:fixed;inset:0;width:100%;height:100dvh;z-index:99998}
 #second .player:fullscreen .stage-screen,#second .player.focus .stage-screen{margin:0 auto;width:min(100vw,calc(200dvh - 116px))}
 @media(max-width:1040px){
 #second{width:min(96vw,900px)}#second .layout{grid-template-columns:1fr;gap:12px}
 #second #scRail{grid-template-columns:1fr 1fr;column-gap:10px}#second .still{width:80px}#second nav button{height:60px}
 }
 @media(max-width:650px){
 #second{width:100%;padding-top:max(14px,env(safe-area-inset-top))}
 #second header,#second .meta,#second #rushLab,#second nav{margin-left:14px;margin-right:14px}
 #second header{margin-bottom:13px}#second .corners{gap:10px;font-size:clamp(18px,5.8vw,25px)}
 #second .corners span{gap:6px}#second .brand{font-size:11px;gap:8px}#second .brand b{font-size:10px}
 #second header a,#second #fullLink{font-size:11px;gap:2px}
 #second .player{border-radius:0;border-inline:0}
 #second .toolbar{padding:5px 4px}#second .tools{gap:0}#second .tools button,#second .tools .icon{font-size:12px;min-width:34px;width:auto}
 #second .tools button svg{width:17px}#second .tools #scAudio,#second .tools #scLoop{padding:0 6px}
 #second .tools .label{display:none}#second #scFrame{font-size:10px;padding:0 7px}
 #second .meta{margin-top:14px;display:block;position:relative}#second #fullLink{position:absolute;top:0;right:0}
 #second #scLine{margin-top:7px;font-size:13px}
 #second #rushLab{gap:5px;margin-top:12px;padding:11px 0 0}
 #second #rushLab button{min-height:41px;padding:0 3px;flex:1;font-size:11px}
 #second #rushLab output{font-size:10px;min-width:44px}
 #second .railhead{padding:0 0 9px;font-size:13px}#second #scRail{column-gap:6px;row-gap:5px;margin-top:9px}
 #second .still{width:clamp(53px,15.6vw,84px)}#second nav button{height:55px;gap:7px;padding:4px 5px}
 #second nav button strong{font-size:clamp(11px,3.1vw,14px);line-height:1.3;word-break:keep-all}
 #second nav small{font-size:10px;margin-top:3px}
 }
 @media(max-width:363px){#second #scFrame{display:none}#second #scRail{grid-template-columns:1fr}#second .still{width:74px}#second nav button strong{font-size:13px}}
 </style>
 <header><div><div class="brand"><i></i>ONE FOR ALL<b>가상 대결</b></div>
 <h1 class="corners"><span>토푸리아</span><em>VS</em><span>마카체프</span></h1></div>
 <a id="scLibrary">전체 검수판 ${icon('arrow')}</a></header>
 <div class="layout"><article>
 <div class="player" id="scPlayer">
 <input id="scRange" type="range" min="0" value="0" step="1" aria-label="프레임 탐색">
 <div class="toolbar"><div class="tools">
 <button id="scPlay" class="icon"></button>
 <button id="scBack" class="icon" title="이전 프레임" aria-label="이전 프레임">${icon('back')}</button>
 <button id="scStep" class="icon" title="다음 프레임" aria-label="다음 프레임">${icon('next')}</button>
 <output id="scFrame"></output></div>
 <div class="tools"><button id="scAudio"></button><button id="scSpeed" title="재생 속도" aria-label="재생 속도"></button><button id="scLoop"></button><button id="scWide" class="icon" title="화면 확대" aria-label="화면 확대">${icon('expand')}</button></div></div>
 </div>
 <div class="meta"><div><div class="mast"><span id="scNo"></span><h2 id="scTitle"></h2></div><p id="scLine"></p></div><a id="fullLink">프레임 검수 ${icon('arrow')}</a></div>
 <div id="scSwitches"></div></article>
 <nav aria-label="가상 대결 10장면"><div class="railhead">장면 선택<span id="scTime"></span></div><div id="scRail"></div></nav></div>`;
 document.body.append(host);document.body.classList.add('second-only');
 const player=el('scPlayer'),scrub=el('scRange');
 player.prepend(document.querySelector('.stage-screen'));
 el('scSwitches').append(el('rushLab'));
 const url=chapter=>{
   const u=new URL(location.href);
   for(const k of ['frame','outcome','fx','char','tour','skill','target','lead'])u.searchParams.delete(k);
   if(chapter)u.searchParams.set('skill',chapter);
   return u.pathname+u.search;
 };
 el('scLibrary').href=url(null);
 state.audio=false;
 const controls=(key,label,html,active)=>{
   const btn=el(key);
   if(btn.title!==label){btn.title=label;btn.setAttribute('aria-label',label);btn.innerHTML=html}
   if(active!==undefined&&btn.getAttribute('aria-pressed')!==String(active))btn.setAttribute('aria-pressed',active);
 };
 let last='',prior='';
 function display(){
   const id=state.skillId,index=ids.indexOf(id);
   if(index<0)return;
   const sk=engine.getSkillById(id),f=Math.min(sk.count-1,Math.max(0,Math.round(state.frame)));
   if(id!==last){
     last=id;scrub.max=sk.count-1;
     el('scNo').textContent=two(index+1);
     el('scTitle').textContent=sk.ko;
     el('scLine').textContent=sk.description;
     el('scTime').textContent=two(index+1)+' / '+two(ids.length);
     el('fullLink').href=url(id);
     Array.from(el('scRail').children).forEach((b,n)=>b.setAttribute('aria-current',String(n===index)));
   }
   if(+scrub.value!==f||!scrub.style.getPropertyValue('--pos')){
     scrub.value=f;scrub.style.setProperty('--pos',100*f/(sk.count-1)+'%');
   }
   const out='F'+String(f).padStart(3,'0')+' / '+(sk.count-1);
   if(el('scFrame').textContent!==out)el('scFrame').textContent=out;
   const key=[state.speed,state.playing,state.audio,state.tour,!!document.fullscreenElement,player.classList.contains('focus')].join();
   if(key===prior)return;prior=key;
   controls('scPlay',state.playing?'일시 정지':'재생',icon(state.playing?'pause':'play'));
   controls('scAudio',state.audio?'소리 끄기':'소리 켜기',icon(state.audio?'sound':'mute')+'<span class="label">'+(state.audio?'소리 켬':'소리 켜기')+'</span>',state.audio);
   controls('scLoop',state.tour?'이 장면만 반복':'연속 재생',icon(state.tour?'repeat':'one')+'<span class="label">'+(state.tour?'연속 재생':'한 장면 반복')+'</span>',state.tour);
   el('scSpeed').textContent=state.speed+'×';
   const full=!!document.fullscreenElement||player.classList.contains('focus');
   controls('scWide',full?'화면 복원':'화면 확대',icon(full?'shrink':'expand'));
 }
 el('scPlay').onclick=()=>{togglePlay();display()};
 el('scBack').onclick=()=>el('btnPrev').click();
 el('scStep').onclick=()=>el('btnNext').click();
 el('scAudio').onclick=()=>{el('btnAudio').click();display()};
 el('scSpeed').onclick=()=>{state.speed=state.speed===1?.5:state.speed===.5?.25:1;display()};
 el('scLoop').onclick=()=>{state.tour=!state.tour;state.tourSet='second';display()};
 el('scWide').onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(player.classList.contains('focus'))player.classList.remove('focus');
   else try{await player.requestFullscreen()}catch{player.classList.add('focus')}
   display();
 };
 scrub.oninput=()=>{state.frame=+scrub.value;state.playing=false;setPlayButtonUI();juice.clearEffects();renderFrame()};
 for(const [i,id] of ids.entries()){
   const btn=document.createElement('button'),def=engine.getSkillById(id);
   btn.innerHTML='<span aria-hidden="true" class="still" data-n="'+two(i+1)+'" style="background-position-y:'+i*100/(ids.length-1)+'%"></span><span><strong>'+def.ko+'</strong><small>'+def.section+' · '+(def.count/60).toFixed(1)+'초</small></span>';
   btn.onclick=()=>{
     chooseMotion(id);state.frame=0;state.lastTriggeredBeatKey='';state.playing=true;
     setPlayButtonUI();juice.clearEffects();syncScrubberBounds();renderBeatChips();renderFrame();
     const link=new URL(url(id),location.href);
     link.searchParams.set('tour','second');
     history.replaceState(null,'',link);
     if(player.getBoundingClientRect().bottom<150)player.scrollIntoView({block:'start'});
   };
   el('scRail').append(btn);
 }
 el('singleStageWrap').addEventListener('click',display);
 document.addEventListener('fullscreenchange',display);
 document.addEventListener('keyup',e=>{if(e.key==='Escape')player.classList.remove('focus');display()});
 display();return display;
}
