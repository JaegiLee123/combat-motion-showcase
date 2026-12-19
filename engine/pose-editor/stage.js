import {pixelAsset} from '../asset-url.js?v=20261219_224021_gemini';
import {fighterRenderer} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {drawPoseShadows} from '../skill-player.js?v=20261219_224021_gemini';

const WIDTH=320, HEIGHT=160;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const labels={head:'머리',hip:'골반',shoulders:'어깨',elbows:'팔꿈치',hands:'손목',roots:'고관절',knees:'무릎',feet:'발',move:'선수 전체'};
const paths=['head','hip',...['shoulders','elbows','hands','roots','knees','feet'].flatMap(name=>[name+'/0',name+'/1'])];
const chains=[['head','shoulders/0','elbows/0','hands/0'],['head','shoulders/1','elbows/1','hands/1'],
  ['shoulders/0','hip','shoulders/1'],['hip','roots/0','knees/0','feet/0'],['hip','roots/1','knees/1','feet/1']];
const colors=['#ffb4a0','#8bdde8'];
// Crop of the user's selected armbar cel, in the rig's 320 × 160 world.
const armbarView={left:90.171875,right:226.671875,top:71.659375,bottom:144.175};

function pointOf(p,path){
  if(path==='move')return [(p.shoulders[0][0]+p.shoulders[1][0]+2*p.hip[0])/4,(p.shoulders[0][1]+p.shoulders[1][1]+2*p.hip[1])/4];
  const [key,side]=path.split('/');
  return side===undefined?p[key]:p[key][Number(side)];
}
function worldBuffer(){
  const c=document.createElement('canvas');
  c.width=WIDTH*2;c.height=HEIGHT*2;
  return c;
}
function frameBounds(scene){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  const add=(p,r=0)=>{left=Math.min(left,p[0]-r);top=Math.min(top,p[1]-r);right=Math.max(right,p[0]+r);bottom=Math.max(bottom,p[1]+r);};
  for(const p of scene.solo?scene.poses.slice(0,1):scene.poses){
    add(p.head,21*p.size.head);
    for(const v of [...p.fists,...p.hands,...p.elbows,...p.knees,...p.feet,p.hip])add(v,5);
  }
  return {left,top,right,bottom};
}
function segmentDistance(point,a,b){
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy);
}

export function createPoseStage(canvas,player,callbacks){
  const ctx=canvas.getContext('2d');
  const art=worldBuffer(),ghost=worldBuffer();
  const drawActor=fighterRenderer(player.data.drawings,player.wardrobe);
  const background=new Image();
  let state=null,framedId,framing=null,pan={x:0,y:0};
  let view=null,nodes=[],hover=null,gesture=null,pinch=null,lastClick=null;
  let cachedScene,cachedGhost,cachedPartner,inkBounds,framedReference=false,disposed=false;
  const pointers=new Map();
  canvas.style.touchAction='none';
  if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
  if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label','두 선수의 포즈 편집 무대');

  function paintFigure(buffer,scene,tint){
    const g=buffer.getContext('2d');
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,WIDTH,HEIGHT);g.imageSmoothingEnabled=false;
    const bounds=tint?undefined:{left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
    const single=scene.solo&&!(state.partner&&scene.referencePartner);
    if(!tint){
      drawPoseShadows(g,single?[scene.poses[0]]:scene.poses,false);
      if(scene.trail)player.drawGuardTrail(g,scene,state.historyFrame);
    }
    const draw=(who,mask)=>drawActor(g,who,scene.looks[who],scene.poses[who],undefined,bounds,mask);
    if(scene.layers?.length){
      for(const [who,mask] of scene.layers)if(!single||who===0)draw(who,mask);
    }else{
      for(const who of single?[0]:(scene.order??[1,0]))draw(who);
    }
    if(tint){
      g.globalCompositeOperation='source-in';g.fillStyle=tint;g.fillRect(0,0,WIDTH,HEIGHT);
      g.globalCompositeOperation='source-over';
    }
    return bounds;
  }
  function cacheArt(){
    if(cachedScene===state.scene&&cachedPartner===state.partner)return;
    if(cachedPartner!==state.partner)cachedGhost=null;
    cachedPartner=state.partner;
    inkBounds=paintFigure(art,state.scene);
    if(!Number.isFinite(inkBounds.left))inkBounds=frameBounds(state.scene);
    cachedScene=state.scene;
  }
  function fitFrame(){
    framedReference=framedId==='armbar'&&(state.frame??state.scene.f)===68&&
      inkBounds.left>=armbarView.left&&inkBounds.right<=armbarView.right&&
      inkBounds.top>=armbarView.top&&inkBounds.bottom<=armbarView.bottom;
    framing=framedReference?{...armbarView}:{...inkBounds};
    if(state.scene.solo){
      const rest=state.historyFrame(0).poses[0];
      framing.left=Math.min(framing.left,rest.hip[0]-43*rest.size.torso);
      framing.right=Math.max(framing.right,rest.hip[0]+46*rest.size.torso);
      framing.top=Math.min(framing.top,rest.head[1]-29*rest.size.head);
      if(state.scene.trailStyle==='splash'){
        // Frame the leap before playback starts, so the camera never zooms out during takeoff.
        for(const [f] of player.moves[framedId].poses){
          const b=frameBounds(state.historyFrame(f));
          framing.left=Math.min(framing.left,b.left);framing.right=Math.max(framing.right,b.right);
          framing.top=Math.min(framing.top,b.top);framing.bottom=Math.max(framing.bottom,b.bottom);
        }
      }
    }
  }
  function project(p){return {x:(p[0]-view.x)*view.scale,y:(p[1]-view.y)*view.scale};}
  function pointAt(pos){return {x:view.x+pos.x/view.scale,y:view.y+pos.y/view.scale};}
  function rebuildNodes(){
    const poses=state.scene.solo?[state.scene.poses[0]]:state.scene.poses;
    nodes=poses.flatMap((pose,who)=>[...paths,'move'].map(path=>({who,path,...project(pointOf(pose,path))})));
  }
  function outline(){
    const active=Number(state.who)===1?1:0;
    for(const who of [1-active,active]){
      if(state.scene.solo&&who!==0)continue;
      const selected=who===active;
      const points=new Map(nodes.filter(n=>n.who===who).map(n=>[n.path,n]));
      if(state.bones){
        ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
        for(const chain of chains){
          ctx.beginPath();
          chain.forEach((key,i)=>{const n=points.get(key);if(i)ctx.lineTo(n.x,n.y);else ctx.moveTo(n.x,n.y);});
          ctx.lineWidth=selected?3.3:2.5;ctx.strokeStyle=selected?'rgba(10,20,24,.72)':'rgba(10,20,24,.38)';ctx.stroke();
          ctx.lineWidth=selected?1.2:.9;ctx.strokeStyle=colors[who];ctx.globalAlpha=selected?.88:.48;ctx.stroke();ctx.globalAlpha=1;
        }
        ctx.restore();
      }
      for(const n of points.values()){
        const current=selected&&state.joint===n.path,hot=hover?.who===who&&hover.path===n.path;
        if(!state.bones&&!hot)continue;
        if(n.path==='move'&&!current&&!hot)continue;
        const radius=current?5:hot?4.7:selected?3.2:2.6;
        ctx.save();ctx.translate(n.x,n.y);
        if(current||hot){
          ctx.beginPath();ctx.arc(0,0,radius+3.4,0,Math.PI*2);ctx.fillStyle='#132225bf';ctx.fill();
          ctx.strokeStyle=current?'#fff8d9':colors[who];ctx.lineWidth=1.2;ctx.stroke();
        }
        ctx.beginPath();
        if(n.path==='move'){ctx.rotate(Math.PI/4);ctx.rect(-radius,-radius,radius*2,radius*2);}
        else ctx.arc(0,0,radius,0,Math.PI*2);
        ctx.fillStyle=current?'#fff8d9':colors[who];ctx.globalAlpha=selected||hot?1:.76;ctx.fill();
        ctx.lineWidth=1.2;ctx.strokeStyle='#162325';ctx.stroke();ctx.restore();
      }
    }
    if(hover&&!gesture&&!pinch){
      const n=nodes.find(n=>n.who===hover.who&&n.path===hover.path);
      if(!n)return;
      const [joint,side]=n.path.split('/');
      const label=(n.who?'파랑':'빨강')+' · '+(side===undefined?'':side==='0'?'앞쪽 ':'뒤쪽 ')+labels[joint];
      ctx.font='600 11px system-ui, sans-serif';
      const w=Math.ceil(ctx.measureText(label).width)+14,h=22;
      const x=clamp(n.x+9,4,view.width-w-4),y=clamp(n.y-h-9,4,view.height-h-4);
      ctx.fillStyle='#152125ef';ctx.fillRect(x,y,w,h);ctx.fillStyle='#fff';ctx.fillText(label,x+7,y+15);
    }
  }
  function redraw(){
    if(!state?.scene||disposed)return;
    const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
    if(!w||!h)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const bw=Math.max(1,Math.round(w*dpr)),bh=Math.max(1,Math.round(h*dpr));
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    const zoom=clamp(Number(state.zoom)||1,1,3);
    const pad=framedReference?0:Math.min(20,w*.045,h*.075);
    const scale=Math.min((w-pad*2)/Math.max(64,framing.right-framing.left),(h-pad*2)/Math.max(52,framing.bottom-framing.top))*zoom;
    const cx=clamp((framing.left+framing.right)/2+pan.x,0,WIDTH);
    const cy=clamp((framing.top+framing.bottom)/2+pan.y,0,HEIGHT);
    view={x:cx-w/(2*scale),y:cy-h/(2*scale),scale,width:w,height:h};
    ctx.setTransform(bw/w,0,0,bh/h,0,0);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#122124';ctx.fillRect(0,0,w,h);
    const x=-view.x*scale,y=-view.y*scale,sw=WIDTH*scale,sh=HEIGHT*scale;
    if(background.complete&&background.naturalWidth)ctx.drawImage(background,x,y,sw,sh);
    if(state.onion&&state.previous&&!state.playing){
      if(cachedGhost!==state.previous){paintFigure(ghost,state.previous,'#b7f3eb');cachedGhost=state.previous;}
      ctx.globalAlpha=.40;ctx.drawImage(ghost,x,y,sw,sh);ctx.globalAlpha=1;
    }
    ctx.drawImage(art,x,y,sw,sh);
    rebuildNodes();
    if(!state.playing)outline();
  }
  function render(next){
    const id=next.id??next.move;
    state=next;
    if(!next.scene)return;
    cacheArt();
    if(framing===null||id!==framedId){
      pan={x:0,y:0};hover=null;lastClick=null;framedId=id;fitFrame();
    }else if(!gesture&&!pinch&&Number(next.zoom||1)===1&&!pan.x&&!pan.y){
      // Only grow the fit when the animation leaves the existing frame.
      // A receding hand cannot make the camera pump between adjacent drawings.
      const b=inkBounds;
      framing={left:Math.min(framing.left,b.left),right:Math.max(framing.right,b.right),
        top:Math.min(framing.top,b.top),bottom:Math.max(framing.bottom,b.bottom)};
    }
    redraw();
  }
  function localPoint(e){const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};}
  function hits(pos,touch){
    if(!state||state.playing)return [];
    const radius=touch?17:10;
    const ranked=nodes.filter(n=>n.path!=='move'||(state.joint==='move'&&n.who===Number(state.who)))
      .map(n=>({n,dist:Math.hypot(n.x-pos.x,n.y-pos.y)})).filter(v=>v.dist<=radius)
      .sort((a,b)=>(a.dist-(a.n.who===Number(state.who)?1.8:0))-(b.dist-(b.n.who===Number(state.who)?1.8:0)));
    if(ranked.length)return ranked.filter(v=>v.dist<=ranked[0].dist+5).map(v=>v.n);
    const candidates=[];
    for(const [who,pose] of state.scene.poses.entries()){
      if(state.scene.solo&&who!==0)continue;
      const head=project(pose.head);
      if(Math.hypot(head.x-pos.x,head.y-pos.y)<15*pose.size.head*view.scale){
        candidates.push(nodes.find(n=>n.who===who&&n.path==='head'));continue;
      }
      const torso=[pose.hip,...pose.shoulders].map(project);
      if(Math.min(...torso.map((v,i)=>segmentDistance(pos,v,torso[(i+1)%3])))<7*pose.size.chest*view.scale)
        candidates.push(nodes.find(n=>n.who===who&&n.path==='move'));
    }
    return candidates.sort((a,b)=>Number(b.who===Number(state.who))-Number(a.who===Number(state.who)));
  }
  function finishGesture(){
    const edited=gesture?.started&&gesture.target;
    gesture=null;
    if(edited)callbacks.end();
  }
  const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const separation=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  function changeZoom(value,anchor,world){
    const prior=Number(state.zoom)||1,next=clamp(Math.round(value*100)/100,1,3);
    const scale=view.scale*next/prior;
    pan.x=clamp(world.x-(anchor.x-view.width/2)/scale,0,WIDTH)-(framing.left+framing.right)/2;
    pan.y=clamp(world.y-(anchor.y-view.height/2)/scale,0,HEIGHT)-(framing.top+framing.bottom)/2;
    if(next!==prior)callbacks.zoom(next);
    redraw();
  }
  function down(e){
    if(!view||e.button>1)return;
    const pos=localPoint(e);pointers.set(e.pointerId,pos);
    canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
    if(pointers.size===2){
      finishGesture();const [a,b]=[...pointers.values()];
      pinch={world:pointAt(middle(a,b)),distance:separation(a,b),zoom:Number(state.zoom)||1};
      canvas.style.cursor='grabbing';hover=null;redraw();return;
    }
    if(pointers.size!==1)return;
    const options=e.button===1?[]:hits(pos,e.pointerType==='touch');
    const again=lastClick&&Math.hypot(lastClick.x-pos.x,lastClick.y-pos.y)<4&&performance.now()-lastClick.time<1200;
    const last=again?options.findIndex(n=>n.who===lastClick.who&&n.path===lastClick.path):-1;
    const target=options.length?options[(last+1)%options.length]:null;
    gesture={id:e.pointerId,start:pos,pos,target,started:false};
    hover=null;
    if(target)callbacks.select(target.who,target.path);
    canvas.style.cursor='grabbing';redraw();e.preventDefault();
  }
  function move(e){
    if(!view)return;
    const pos=localPoint(e);
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,pos);
    if(pinch){
      const [a,b]=[...pointers.values()];
      if(b)changeZoom(pinch.zoom*separation(a,b)/pinch.distance,middle(a,b),pinch.world);
      return;
    }
    if(gesture?.id===e.pointerId){
      if(!gesture.started){
        if(Math.hypot(pos.x-gesture.start.x,pos.y-gesture.start.y)<(e.pointerType==='touch'?4:2))return;
        gesture.started=true;lastClick=null;
        if(gesture.target)callbacks.begin();
      }
      const dx=(pos.x-gesture.pos.x)/view.scale,dy=(pos.y-gesture.pos.y)/view.scale;
      gesture.pos=pos;
      if(gesture.target)callbacks.move(gesture.target.who,gesture.target.path,dx,dy);
      else{pan.x-=dx;pan.y-=dy;redraw();}
    }else if(!pointers.size&&e.pointerType!=='touch'){
      const n=hits(pos,false)[0]??null;
      canvas.style.cursor=n?'grab':'default';
      if(hover?.who!==n?.who||hover?.path!==n?.path){hover=n;redraw();}
    }
  }
  function up(e){
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    if(pinch){
      if(pointers.size<2){
        pinch=null;
        for(const [id,pos] of pointers)gesture={id,start:pos,pos,target:null,started:true};
      }
    }else if(gesture?.id===e.pointerId){
      if(!gesture.started&&gesture.target&&e.type==='pointerup'){
        lastClick={...gesture.start,time:performance.now(),who:gesture.target.who,path:gesture.target.path};
      }
      finishGesture();
    }
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    canvas.style.cursor='default';redraw();
  }
  function leave(){if(!gesture&&!pinch&&hover){hover=null;redraw();}}
  function wheel(e){
    if(!view||gesture||pinch)return;
    e.preventDefault();
    const pos=localPoint(e),delta=e.deltaY*(e.deltaMode===1?15:e.deltaMode===2?view.height:1);
    changeZoom((Number(state.zoom)||1)*Math.exp(-clamp(delta,-160,160)*.0018),pos,pointAt(pos));
  }
  const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],
    ['lostpointercapture',up],['pointerleave',leave],['wheel',wheel,{passive:false}]];
  for(const [name,fn,options] of events)canvas.addEventListener(name,fn,options);
  const observer=new ResizeObserver(redraw);observer.observe(canvas);
  background.onload=redraw;background.src=pixelAsset('art/yard.png');
  return {
    render,
    resetView(){
      if(!state?.scene)return;
      fitFrame();pan={x:0,y:0};
      if(Number(state.zoom||1)!==1)callbacks.zoom(1);
      redraw();
    },
    dispose(){
      finishGesture();disposed=true;observer.disconnect();background.onload=null;
      for(const [name,fn,options] of events)canvas.removeEventListener(name,fn,options);
    }
  };
}
