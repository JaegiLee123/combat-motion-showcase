import {julienTiles} from './julien-art.js?v=20261221_092647_codex';
import {tysonTiles} from './tyson-art.js?v=20261221_092647_codex';
import {faceLibrary as ohtaniTiles} from './ohtani-art.js?v=20261221_092647_codex';
import {signatureNames as signatureFaces,signatureId,JULIEN_KANG,TYSON,NGANNOU,OHTANI,SILVERBACK,YOON,PEREIRA,PAVLOVICH,JON_JONES,KANG_HODONG,EDDIE_HALL,SHAQ,ASPINALL,OLIVEIRA,LOPES,ATLAS,MR_SATAN,DUMMY,YUJIRO,MADONGSEOK,BRUCE_LEE,HWANG_INSU,MICHEL_PEREIRA,ADULT_GON,KIM_JONG_UN,TRUMP,ADESANYA,PARK_JUNYONG,CARLOS_PRATES,MICHAEL_MORALES,ILIA_TOPURIA,ISLAM_MAKHACHEV,KHABIB_NURMAGOMEDOV,CONOR_MCGREGOR,CIRYL_GANE,KR_AVG_MALE,BAEKDU,DONG_HYUN_KIM,DANGUN,WOOJUNG,ENGINEAI_T800,AMECA} from './signature-looks.js?v=20261221_092647_codex';
import {drawRearHead} from './turn-drawings.js?v=20261221_092647_codex';
import {physique,STANDARD} from './build.js?v=20261221_092647_codex';
const faces=['끊긴 눈썹','주름진 미간','비뚤어진 미소','높은 콧대','턱끝 수염','넓은 콧방울','짧은 풀비어드','눈썹 흉터','가는 눈매','말굽 콧수염','동그란 눈','짙은 턱수염','두툼한 귀','보조개 미소','잿빛 수염','갈라진 턱끝'];
export const isSignatureFace=id=>Number.isInteger(id)&&signatureId({face:id})>0;
export const reactionRowIndex=reaction=>!reaction||reaction==='startle'?0:reaction===true?1:Number.isFinite(reaction)?(reaction>0?1:0):1;
export const faceRowIndex=(style,who,reaction)=>reaction==='stare'?4+who:(style*2+who)*2+reactionRowIndex(reaction);
const hair=['버즈컷','블리치 크롭','하이 앤 타이트','시저 크롭','테이퍼 가르마','슬릭백 언더컷','컬리 페이드','짧은 아프로','360 웨이브','스트레이트 콘로우','더블 브레이드','묶은 록스','미니 번','로우 모호크','애슬레틱 멀릿','웨이비 스윕백'];
export const BASE_IDS=['boxing','wrestling','freestyle','jiujitsu','kickboxing','muaythai'];
export const PARTS={base:{name:'베이스',items:['복싱','레슬링','프리스타일 MMA','주짓수','킥복싱','무에타이']},face:{name:'얼굴',items:[...faces,...signatureFaces]},hair:{name:'헤어',items:hair},shape:{name:'얼굴형',items:['균형형','넓은 사각턱','긴 턱선','둥근 턱선']},gear:{name:'액세서리',items:['없음','코너 헤드밴드','손목 랩','발목 서포트','무릎 슬리브']}};
export const DEFAULTS=[{...STANDARD,base:0,face:0,hair:1,shape:0,gear:1},{height:174,weight:82,muscle:37,base:1,face:1,hair:12,shape:1,gear:0}];
const KEY='cornerwork.fighters.v2';
const W=96,H=104;
function canvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
function validated(value,i){const p=physique(value||{},DEFAULTS[i]);for(const [key,spec] of Object.entries(PARTS)){const n=value?.[key];p[key]=Number.isInteger(n)&&n>=0&&n<spec.items.length?n:DEFAULTS[i][key];}return p;}
function loadSaved(){try{const current=localStorage.getItem(KEY);
 if(current!==null)return DEFAULTS.map((_,i)=>validated(JSON.parse(current)?.[i],i));
 const previous=JSON.parse(localStorage.getItem('cornerwork.fighters.v1'));
 return DEFAULTS.map((_,i)=>{const old=previous?.[i];return validated(old?{...old,gear:old.gear>=2?0:old.gear}:null,i);});}catch{return DEFAULTS.map(p=>({...p}));}}
function drawAccessory(ctx,type,style,who){
 if(type!==1)return;
 const scheme=style===2?['#202e39','#466361','#a1b68b','#ecedbd']:['#332635',who?'#337f91':'#c64045',who?'#a2ddd0':'#fa8262','#f7dfaf'];
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=scheme[c];ctx.fillRect(x,y,w,h);};
 if(type===1){
  // Stair-stepped fabric follows the brow. The knot and trailing ends remain behind the ear.
  for(let x=19;x<77;x++){const y=36+Math.round((75-x)*.11);rect(x,y,1,5,0);rect(x,y+1,1,3,1);if(x>31&&x<66)rect(x,y+1,1,1,2);}
  rect(18,41,6,5,1);rect(15,44,5,3,1);rect(11,47,6,2,1);rect(14,42,6,2,2);rect(8,40,7,2,1);
 }
}
function shapeAt(y,shape){
 const u=Math.max(0,Math.min(1,(y-47)/39));const t=u*u*(3-2*u);
 if(shape===1)return [1+.25*t,0];
 if(shape===2)return [1-.12*t,5*t];
 if(shape===3)return [1+.18*Math.sin(u*Math.PI)-.12*t,-4*t];
 return [1,0];
}
export async function loadWardrobe(image,{progressive=false}={}){
 // Keep exports eager. The live viewer requests dedicated sheets only for visible fighters.
 const files=new Map([
  [BRUCE_LEE,'art/bruce-lee-heads.png?v=20261221_092647_codex'],
  [HWANG_INSU,'art/hwang-insu-heads.png?v=20261221_092647_codex'],
  [MICHEL_PEREIRA,'art/michel-pereira-heads.png?v=20261221_092647_codex'],
  [ADULT_GON,'art/gon-heads.png?v=20261221_092647_codex'],
  [KIM_JONG_UN,'art/kim-heads.png?v=20261221_092647_codex'],
  [TRUMP,'art/trump-heads.png?v=20261221_092647_codex'],
  [ADESANYA,'art/adesanya-heads.png?v=20261221_092647_codex'],
  [PARK_JUNYONG,'art/park-junyong-heads.png?v=20261221_092647_codex'],
  [CARLOS_PRATES,'art/carlos-prates-heads.png?v=20261221_092647_codex'],
  [MICHAEL_MORALES,'art/michael-morales-heads.png?v=20261221_092647_codex'],
  [ILIA_TOPURIA,'art/ilia-topuria-heads.png?v=20261221_092647_codex'],
  [ISLAM_MAKHACHEV,'art/islam-makhachev-heads.png?v=20261221_092647_codex'],
  [KHABIB_NURMAGOMEDOV,'art/khabib-nurmagomedov-heads.png?v=20261221_092647_codex'],
  [CONOR_MCGREGOR,'art/conor-mcgregor-heads.png?v=20261221_092647_codex'],
  [CIRYL_GANE,'art/ciryl-gane-heads.png?v=20261221_092647_codex'],
  [DANGUN,'art/dangun-heads.png?v=20261221_092647_codex'],
  [JULIEN_KANG,'art/julien-kang.png'],
  [WOOJUNG,'art/woojung-heads.png?v=20261221_092647_codex'],
  [BAEKDU,'art/baekdu-heads.png?v=20261221_092647_codex'],
  [DONG_HYUN_KIM,'art/dong-hyun-kim-heads.png?v=20261221_092647_codex'],
  [KR_AVG_MALE,'art/kr-avg-male-heads.png?v=20261221_092647_codex'],
  [ENGINEAI_T800,'art/humanoid-heads.png?v=20261221_092647_codex'],
 ]);
 const sheets=new Map(),pending=new Map();
 const sheetId=sid=>sid>=ENGINEAI_T800&&sid<=AMECA?ENGINEAI_T800:sid;
 let gonSeamlessSheet;
 function prepareSheet(sid){
  if(!files.has(sid)||sheets.has(sid))return null;
  if(!pending.has(sid)){
   const task=Promise.all([image(files.get(sid)),sid===ADULT_GON?image('art/gon-heads-seamless.png?v=1'):null])
    .then(([sheet,extra])=>{sheets.set(sid,sheet);if(extra)gonSeamlessSheet=extra;})
    .finally(()=>pending.delete(sid));
   pending.set(sid,task);
  }
  return pending.get(sid);
 }
 const prepareHead=look=>prepareSheet(sheetId(signatureId(look)));
 const [faceSheet,hairSheet,signatureSheet]=await Promise.all([
  image('art/rush-faces.png'),image('art/rush-hair.png'),image('art/signature-heads.png?v=20261221_092647_codex'),
  ...(progressive?[]:[...files.keys()].map(prepareSheet))
 ]);
 const choices=loadSaved(),cache=new Map(),backs=new Map(),customHeads=[null,null],customCache=new WeakMap();
 function renderCustomTile(img,view=0){
  const key=view;
  let byView=customCache.get(img);
  if(!byView){byView=new Map();customCache.set(img,byView);}
  if(byView.has(key))return byView.get(key);
  const tile=canvas(),ctx=tile.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const cols=img.width>=W*2&&img.height===H?Math.floor(img.width/W):1;
  if(cols>1){
   const col=Math.min(view,cols-1);
   ctx.drawImage(img,col*W,0,W,H,0,0,W,H);
  }else{
   const scale=Math.min((W-6)/Math.max(1,img.width),(H-6)/Math.max(1,img.height));
   const dw=Math.round(img.width*scale),dh=Math.round(img.height*scale);
   const dx=Math.round((W-dw)/2),dy=Math.round((H-dh)/2);
   ctx.drawImage(img,0,0,img.width,img.height,dx,dy,dw,dh);
  }
  byView.set(key,tile);
  return tile;
 }
 function setCustomHead(who,img){
  if(who===0||who===1)customHeads[who]=img||null;
 }
 const ohtaniFace=ohtaniTiles(signatureSheet),tysonFace=tysonTiles(signatureSheet);
 function signatureHead(look,view,who,style=0,jaw=0,lids=0){
  const band=look.gear===1,key=['signature',look.face,view,band?who:-1,style,jaw,lids].join('/');
  if(!cache.has(key)){
   const tile=canvas(),ctx=tile.getContext('2d');
   const sid=signatureId(look);
   const keyId=sheetId(sid);
   const sheet=files.has(keyId)?sheets.get(keyId):signatureSheet;
   if(sid===JULIEN_KANG&&sheet){
    const head=julienTiles(sheet)(view);
    if(!band)return head;
    ctx.drawImage(head,0,0);drawAccessory(ctx,1,style,who);return tile;
   }
   const row=keyId===ENGINEAI_T800?sid-ENGINEAI_T800:files.has(keyId)?0:look.face-faces.length;
   ctx.drawImage(sheet,view*W,row*H,W,H,0,0,W,H);
   if(lids){
    // Carry each upper lid down over the eye highlight on Tyson's profile drawing.
    ctx.drawImage(signatureSheet,47,56,11,1,47,58,11,lids);
    ctx.drawImage(signatureSheet,69,53,6,1,69,55,6,lids);
    if(lids===2){
     ctx.fillStyle='#51271a';
     ctx.fillRect(48,60,6,1);ctx.fillRect(54,59,4,1);
     ctx.fillRect(69,57,3,1);ctx.fillRect(72,56,3,1);
    }
   }
   if(jaw){
    const drop=jaw===2?7:3;
    // Register both roar exposures to the muzzle and carry its shaded chin down.
    ctx.drawImage(signatureSheet,55,(look.face-faces.length)*H+74,28,14,55,74+drop,28,14);
    ctx.fillStyle='#241922';ctx.beginPath();ctx.moveTo(57,73);ctx.lineTo(69,71);
    ctx.lineTo(81,72);ctx.lineTo(80,75+drop);ctx.lineTo(70,77+drop);
    ctx.lineTo(61,75+drop);ctx.closePath();ctx.fill();
    ctx.fillStyle='#87525b';ctx.fillRect(68,74+drop,9,2);
    ctx.fillStyle='#d6c4a6';const tooth=Math.ceil(drop/2);ctx.fillRect(61,73,3,tooth);ctx.fillRect(78,73,2,tooth);
   }
   if(band)drawAccessory(ctx,1,style,who);
   cache.set(key,tile);
  }
  return cache.get(key);
 }
 function rearHead(who,look){
  const custom=signatureId(look)===KR_AVG_MALE?null:(look?.customHeadImg||customHeads[who]);
  if(custom)return renderCustomTile(custom,2);
  if(isSignatureFace(look.face))return signatureHead(look,2,who);
  const key=[who,look.shape,look.hair,look.gear===1].join('/');
  if(!backs.has(key)){const c=canvas();drawRearHead(c.getContext('2d'),hairSheet,who,look);backs.set(key,c);}
  return backs.get(key);
 }
 function head(style,who,look=choices[who],reaction=0,roar=0){
  const effReaction=(look?.forceExpression&&look.forceExpression!=='auto')?look.forceExpression:reaction;
  const effRoar=(look?.forceExpression==='fierce')?1:roar;
  const custom=signatureId(look)===KR_AVG_MALE?null:(look?.customHeadImg||customHeads[who]);
  if(custom){
   let view=0;
   if(effReaction==='unconscious')view=4;
   else if(effReaction===1||effReaction===true||effReaction==='hurt')view=3;
   else if(effReaction==='stare'||effReaction==='fierce'||effRoar>.35)view=5;
   return renderCustomTile(custom,view);
  }
  if(isSignatureFace(look.face)){
   const sid=signatureId(look);
   if(sid===JULIEN_KANG){
    const key=typeof effReaction==='string'&&effReaction.startsWith('julien/')?effReaction.slice(7):
      ({hurt:'hurt',unconscious:'out',stare:'guard',startle:'wide',grit:'teeth',fierce:effRoar?'snarl':'lock'})[effReaction]||(+effReaction?'hurt':'guard');
    return signatureHead(look,key,who,style);
   }
   if(sid===TYSON&&typeof effReaction==='string'&&effReaction.startsWith('tyson/'))return tysonFace(effReaction.slice(6));
   if(sid===OHTANI&&typeof effReaction==='string'&&effReaction.startsWith('ohtani/'))return ohtaniFace(effReaction.slice(7));
   let view=0;
   // ALL 12 signature fighters (including TYSON & SILVERBACK & ASPINALL) have full hand-crafted 6-expression tiles!
   if(signatureSheet.width>=6*W){
    if(effReaction==='unconscious')view=4;
    else if(sid===DANGUN||sid===WOOJUNG){
     view=({despair:5,stare:5,fierce:7,grit:7,startle:6,smug:4,hurt:3})[effReaction]??(+effReaction>0?3:0);
    }
    else if(sid===DONG_HYUN_KIM&&effReaction==='stare')view=7;
    else if((effReaction==='startle'||effReaction==='smug')&&(sid===ADESANYA||sid===PARK_JUNYONG||sid===CARLOS_PRATES||sid===MICHAEL_MORALES||sid===ILIA_TOPURIA||sid===ISLAM_MAKHACHEV||sid===KHABIB_NURMAGOMEDOV||sid===CONOR_MCGREGOR||sid===CIRYL_GANE||sid===KR_AVG_MALE||sid===BAEKDU||sid===DONG_HYUN_KIM))view=6;
    else if(effReaction==='startle'&&sid===YOON&&signatureSheet.width>=7*W)view=6;
    else if(effReaction===1||effReaction===true||effReaction==='hurt')view=3;
    else if(sid===PARK_JUNYONG&&effReaction==='fierce'&&!(effRoar>.35))view=2;
    else if((sid===CARLOS_PRATES||sid===MICHAEL_MORALES||sid===ILIA_TOPURIA||sid===ISLAM_MAKHACHEV||sid===KHABIB_NURMAGOMEDOV||sid===CONOR_MCGREGOR||sid===CIRYL_GANE||sid===KR_AVG_MALE||sid===BAEKDU||sid===DONG_HYUN_KIM)&&(effReaction==='grit'||(effReaction==='fierce'&&!(effRoar>.35))))view=7;
    else if(effReaction==='stare'||effReaction==='fierce'||effRoar>.35)view=5;
   }
   // Procedural gorilla jaw-hole and Tyson 2px eyelid hacks retired — all 12 rows use native pixel-art expression cels!
   // Channel mascot, bag-only. Never substitute a custom human head.
   if(sid===BRUCE_LEE){
    const special={'lee/guard':0,'lee/front':1,'lee/back':2,'lee/grit':3,'lee/closed':4,'lee/breath':5,'lee/kiai':6,'lee/profile':7}
    view=special[effReaction]??(view===5&&effRoar>.72?6:view)
   }
   if(sid===KR_AVG_MALE)view=({logo:0,panic:5,smug:6,hurt:3,unconscious:4,grit:7,startle:5})[effReaction]??view;
   return signatureHead(look,view,who,style,0,0);
  }
  const key=[style,who,look.face,look.shape,look.hair,Number(look.gear===1),reaction].join('/');
  if(cache.has(key))return cache.get(key);
  const out=canvas(),ctx=out.getContext('2d');ctx.imageSmoothingEnabled=false;
  const row=faceRowIndex(style,who,reaction)*H, fx=look.face*W;
  // Warp scanlines only below the cheek. The hairline never moves when jaw type changes.
  for(let y=20;y<92;y++){
   const [scale,drop]=shapeAt(y,look.shape),[,next]=shapeAt(y+1,look.shape);
   const dy=Math.round(y+drop),height=Math.round(y+1+next)-dy;
   if(height<=0)continue;
   const width=Math.round(W*scale),x=Math.round(72*(1-scale));
   ctx.drawImage(faceSheet,fx,row+y,W,1,x,dy,width,height);
  }
  if(reaction==='startle'){
   // Lift the equipped face's brow and open its eyes for the retreat beat.
   // Work on a copy before hair and headwear so their pixels stay put.
   const patch=ctx.getImageData(34,36,43,30),before=new Uint8ClampedArray(patch.data);
   for(let y=0;y<30;y++)for(let x=0;x<43;x++){
    const edge=Math.max(0,Math.min(1,x/6,(42-x)/5));
    const lift=y<5?y*.65:y<15?3.25:Math.max(0,3.25-(y-15)*.56);
    const source=(Math.round(y+lift*edge)*43+x)*4,to=(y*43+x)*4;
    patch.data.set(before.subarray(source,source+4),to);
   }
   ctx.putImageData(patch,34,36);
  }
  ctx.drawImage(hairSheet,look.hair*W,style*H,W,H,0,0,W,H);
  drawAccessory(ctx,look.gear,style,who);
  if(cache.size>=384)cache.delete(cache.keys().next().value);
  cache.set(key,out);return out;
 }
 // A short front-facing turn cel bridges the two profiles. Keep the equipped
 // crown intact and build the far cheek from the visible half of this face.
 function frontTurnHead(who,look){
  const custom=signatureId(look)===KR_AVG_MALE?null:(look?.customHeadImg||customHeads[who]);
  if(custom)return renderCustomTile(custom,1);
  if(isSignatureFace(look.face))return signatureHead(look,1,who);
  const key=['front',who,look.face,look.hair,look.shape,look.gear===1].join('/');
  if(cache.has(key))return cache.get(key);
  const sprite=head(0,who,look),out=canvas(),ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sprite,18,26,45,66,18,26,30,66);
  ctx.save();ctx.translate(96,0);ctx.scale(-1,1);
  ctx.drawImage(sprite,18,26,45,66,18,26,30,66);ctx.restore();
  ctx.drawImage(sprite,55,62,16,17,41,62,15,17);
  ctx.drawImage(hairSheet,look.hair*W,0,W,H,0,0,W,H);
  if(look.gear===1)drawAccessory(ctx,1,0,who);
  if(cache.size>=384)cache.delete(cache.keys().next().value);
  cache.set(key,out);return out;
 }
 function set(who,key,value){
  if(![0,1].includes(who)||!(key==='weight'?Number.isFinite(value):Number.isInteger(value)))return;
  if(Object.hasOwn(STANDARD,key)){
   const next={...choices[who],[key]:value};
   choices[who]={...next,...physique(next,DEFAULTS[who])};
  }else{
   if(!Object.hasOwn(PARTS,key)||value<0||value>=PARTS[key].items.length)return;
   choices[who]={...choices[who],[key]:value};
  }
  try{localStorage.setItem(KEY,JSON.stringify(choices));}catch{/* The preview still works with storage disabled. */}
 }
 function portrait(target,style,who,choice=choices[who]){
  const ctx=target.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,target.width,target.height);
  ctx.drawImage(head(style,who,choice),4,5,88,90,0,0,target.width,target.height);
 }
 function gonSeamlessTile(view=0){
  const key='gon-seamless/'+view;
  if(!cache.has(key)){
   const tile=canvas(),ctx=tile.getContext('2d');
   ctx.drawImage(gonSeamlessSheet,view*W,0,W,H,0,0,W,H);
   cache.set(key,tile);
  }
  return cache.get(key);
 }
 return {choices,prepareHead,set,head,portrait,rearHead,frontTurnHead,setCustomHead,gonSeamlessTile};
}
