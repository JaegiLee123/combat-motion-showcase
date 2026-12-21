// Native (2x) pixels from the planted ground pivot, positive X toward the opponent.
// Body to plate registration is independent of the camera, export and seek order.
import {joint,local} from './build.js?v=20261221_092647_codex';
import {KNIGHT} from '../core/fighter-registry.js?v=20261221_092647_codex';
import {actions,shieldSet,halberdSet} from './kinetic/knight-score.js?v=20261221_092647_codex';

export const idle = Object.freeze({
  id:'idle', skill:'sig-knight-longsword-idle', count:240, name:'롱소드 중단 대기',
  loop:true, group:'기본 자세', effects:false, events:[],
  steps:[[0,'경계'],[44,'들숨'],[88,'중심 이동'],[106,'날숨'],[153,'검끝 조절'],[201,'자세 회복']]
});
export const clips = [idle,...actions];
if(clips.some((s,i)=>KNIGHT.signatures[i]!==s.skill))throw Error('Knight signature not registered');
export const shieldClips=shieldSet(idle);
if(shieldClips.some((s,i)=>KNIGHT.shieldSignatures[i]!==s.skill))throw Error('Unknown shield motion');
export const halberdClips=halberdSet(idle);
if(halberdClips.some((s,i)=>KNIGHT.halberdSignatures[i]!==s.skill))throw Error('Unknown halberd motion');
export const byId = {'idle-stance':idle};
for(const s of [...clips,...shieldClips,...halberdClips]){byId[s.id]=s;byId[s.skill]=s}
export const faces={watch:'응시',focus:'집중',grit:'긴장',blink:'눈 감기',breath:'날숨',roar:'기합',hurt:'찡그림'};
const turn=Math.PI*2;
const smooth=x=>x*x*(3-2*x);
const wrap=f=>(f%idle.count+idle.count)%idle.count;
const wave=(f,n,shift=0)=>Math.sin(turn*(n*f/idle.count+shift));
function breath(f){
  const t=wrap(f);
  if(t<88) return smooth(t/88);
  if(t<98) return 1+.016*wave((t-88)*12,1)**2;
  return 1-smooth((t-98)/142);
}
function accent(f,a,b,end){
  if(f<=a||f>=end)return 0;
  return smooth(f<b?(f-a)/(b-a):(end-f)/(end-b));
}
// A joint's rest triangle defines its lengths and stable bend sign.
const bend=(a,b,len1,len2,side)=>joint(a,b,[0,0],[len1,0],[len1,-side*len2],1);
export const lengths={arms:[[38,40],[23,28]],legs:[[43,41],[43,41]]};
export function sampleKnight(frame,override=null){
  const f=wrap(frame),lung=breath(f),brace=accent(f,118,164,225);
  const shift=1.4*wave(f,1,-.09)+.38*wave(f,3,.24)+2.4*brace;
  const hip=[shift,-80-1.55*lung+1.35*brace+.34*wave(f,2)];
  const lean=4.3-1.35*lung+2*brace+.35*wave(f,2,.25);
  const body=local(hip,1,lean);
  const roots=[body(-10,1),body(11,0)],ankles=[[-38,-11],[39,-11]];
  const knees=roots.map((a,i)=>bend(a,ankles[i],...lengths.legs[i],-1));
  const shoulders=[body(-17,-47-1.6*breath(f-4)),body(23,-49-1.8*breath(f-5))];
  const head=body(4+.8*wave(f,1,.18),-79-1.55*breath(f-7)+.72*brace);
  const look=accent(f,124,151,203);
  const blink=accent(f,111,114,120);
  const face=override||(blink>.55?'blink':look>.41?'focus':f>97&&f<131?'breath':'watch');
  // A single coordinate frame carries the blade, both fists and pommel.
  const guard=[72+shift+2.45*brace+.9*wave(f,2,-.25),-115-3.4*breath(f-8)+2.6*brace+wave(f,2,.08)];
  const pitch=-36.5-2.4*breath(f-10)+4.35*accent(f,125,169,232)+.48*wave(f,3,.1);
  const axis=local(guard,1,pitch);
  const hands=[axis(-31,0),axis(-11,0)];
  const elbows=shoulders.map((a,i)=>bend(a,hands[i],...lengths.arms[i],1));
  return {f,hip,lean,roots,ankles,knees,feet:[[-38,0],[39,0]],head,shoulders,elbows,hands,fists:hands,
    blade:{guard,pitch,point:axis(111,0),pommel:axis(-41,0)},frontArm:0,
    face,lung,look,blink,brace,tilt:1.2+look*3.5-.98*breath(f-7),
    hem:[11,13,15].map((delay,i)=>wave(f-delay,3,-.056*i)*1.15+wave(f-delay,5,-.085*i)*.7+wave(f-delay,7,.05-.06*i)*.45)};
}
