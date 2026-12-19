// The camera path and all event anchors are built before the reinforcements
// are blocked. Nobody pursues a screen marker or an invisible target.
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {spinPose} from './terrace-brawl.js?v=20261219_224021_gemini';
import {follow} from './terrace-follow.js?v=20261219_224021_gemini';
import {clamp,mix,ramp,win,add,blend,chain,length} from './average-math.js?v=20261219_224021_gemini';
import {START,extra,raftY,water,bank,high,logAt,mill,gravity} from './terrace-delta.js?v=20261219_224021_gemini';
import {pack} from './terrace-pack.js?v=20261219_224021_gemini';
import {config} from './terrace-energy.js?v=20261219_224021_gemini';
const {round,sin,cos,min,max,abs,PI}=Math;
const frame=(x,y,side,g,mode='stand')=>({i:0,x,y,side,g,mode});
const labels=[
 [0,'두 번째 무리',124],[268,'잔교로 돌진',338],[386,'이끼 둑',431],[590,'매달린 수로',674],
 [720,'교각 포위',801],[900,'빈틈을 뚫다',949],[1024,'뗏목 붕괴',1109],[1130,'물살 속 강타',1196],
 [1241,'강바닥 추격',1394],[1440,'통나무 추',1577],[1692,'등 뒤의 기습',1744],
 [1820,'여울 가르기',1905],[1930,'두 번째 턱',1992],[2160,'물레방아 아래',2280],
 [2340,'엇갈린 두 손',2391],[2540,'잠금핀',2695],[2740,'수차 폭주',2826],
 [2880,'급류 횡단',2959],[3070,'등을 붙들다',3157],[3201,'매달린 채 반격',3240],
 [3316,'다시 추격',3374],[3440,'마지막 탈진',3576],[3620,'마지막 포위',3666],
 [3761,'수문 해제',3835],[3854,'범람',3902],[4040,'최후의 돌진',4114],[4190,'백 번째 상대',4231]
];
const key=(table,t)=>{
 for(let j=1;j<table.length;j++){
   const [a,u]=table[j-1],[b,v]=table[j];
   if(t<=b)return round(mix(u,v,(t-a)/(b-a)))
 }
 return table.at(-1)[1]
};
export function extend(film,footwork){
 const F=START,{size:s}=film;
 if(film.N!==6480||F!==film.stamp(4209))throw Error('unexpected river join');
 const N=film.N+extra;
 const roster=film.roster.map(p=>[...p.slice(0,F),...Array(extra).fill(p[F-1]),...p.slice(F)]);
 const ape=roster[0],signal=film.signal.slice();
 const marks=film.marks.map(m=>({...m,f:m.f+(m.f>=F?extra:0)}));
 const e=(t,kind,i,x,y,side=1,level=1,part='',more={})=>marks.push({f:F+t,kind,i,x,y,side,level,part,...more});
 const chapters=film.chapters.map(([at,name])=>[at+(at>=F?extra:0),name]);
 for(const [at,name] of labels)chapters.push([F+at,name]);
 chapters.sort((a,b)=>a[0]-b[0]);
 const thumbs=Object.fromEntries(labels.map(([f,,p])=>[F+f,F+p]));
 const gaps=[],old=film.roster[0];
 const drawing=(id,tired=true)=>rowsFor(take(id),tired);
 let x=ape[F-1].x,side=1,level=water,tail=-1;
 function span(a,b,fn){
    if(a!==tail+1||a>b)throw Error('gap in exposure sheet '+a+' '+tail);
    for(let t=a;t<=b;t++)ape[F+t]=fn(t);
    tail=b
 }
 function move(a,b,id,stops=[],mode='stand'){
    const sheet=drawing(id),table=[[a,0],...stops,[b,sheet.length-1]];
    span(a,b,t=>{
      const g=sheet[key(table,t)];
      const Y=x>=mill.raft&&t>=1080&&t<=1129?raftY(t):level;
      return frame(x+side*s*g.x,Y,side,g,mode)
    });
    x=ape[F+b].x
 }
 function attack(a,b,id,h,u,stop=3){
    move(a,b,id,[[h-12,u-15],[h-4,u-7],[h-1,u-3],[h,u],[h+stop,u],[h+stop+9,u+12]])
 }
 function pivot(a,b){
    const origin=x;
    span(a,b,t=>{
       const u=round(11*(t-a)/(b-a)),v=old[3650+u];
       return {...v,x:origin,y:level,side:v.side*side,mode:'turn'}
    });
    side=-side;e(round((a+b)/2),'step',0,x,level,side,.55)
 }
 function run(a,b,id='charge',stops=[]){
    move(a,b,id,stops,'drive');
    for(let t=a+18;t<b-6;t+=id==='chain'?13:12){
       const v=ape[F+t];if(v.g.f>122)break;
       e(t,'step',0,v.x+side*s*38,level,side,.81)
    }
 }
 function bound(a,b,launch,land,dest,id='leap'){
    const src=drawing(id),hammer=id==='meteor';
    const A=hammer?36:32,B=hammer?71:64,p=src[A],r=src[B];
    span(a,b,t=>{
      const u=key([[a,0],[launch-5,A-9],[launch,A],[land-1,B-1],[land,B],[land+4,B],[b,src.length-1]],t),g=src[u];
      const k=(t-launch)/(land-launch),flight=t>launch&&t<land;
      const X=x+side*s*(flight?mix(p.x,r.x,k):g.x);
      const Y=flight?mix(level+s*p.hip[1],dest+s*r.hip[1],k)-gravity*(t-launch)*(land-t)/2-s*g.hip[1]:t<=launch?level:dest;
      return frame(X,Y,side,g,flight?'air':'stand')
    });
    gaps.push([0,F+launch,F+land]);
    e(launch,'step',0,x,level,side,.9);
    x=ape[F+b].x;level=dest;
    e(land,'land',0,ape[F+land].x+65,level,side,1.71,'hammer')
 }
 function whirl(a,b,h){
    const idle=drawing('idle',false);
    span(a,b,t=>{
       const u=key([[a,272],[h-7,296],[h,304],[h+14,318],[h+35,342],[b,395]],t);
       const {dir,g}=spinPose(idle[u-272],u);
       return frame(x,level,dir,g,'sweep')
    });
    for(let sign of [1,-1])e(h+(sign<0?7:2),'land',0,x+82*sign,level,sign,1.25,'hammer')
 }
 const rests=[];
 function vulnerable(a,id){
    const pose=drawing(id);
    const b=a+config.restFrames;
    // A failed effort to throw off an attacker. On recovery the animal
    // uses its footing to disengage rather than repeating that lift.
    e(a,'strain',0,x,level,1,1,'overload',{lift:1.32,speed:6.65});
    e(a,'breath',0,x,level,1,.8,'',{duration:config.restFrames});
    e(a+79,'whiff',0,x+50,level-49,1,config.weakPower);
    e(b,'ready',0,x,level,1,.86);
    span(a,b-1,t=>{
      const k=(t-a)/(config.restFrames-1),g=pose[round((pose.length-1)*k)];
      return {...frame(x+s*g.x,level,1,g,'winded'),weak:true}
    });
    rests.push([F+a,F+b-1])
 }
 move(0,89,'brace');
 attack(90,171,'swipe',124,42);
 pivot(172,188);attack(189,250,'rake',218,39);pivot(251,267);
 run(268,385);bound(386,491,420,462,bank);
 attack(492,589,'scoop',533,44,4);
 run(590,719);
 vulnerable(720,'rest');whirl(900,1023,943);
 attack(1024,1129,'slam',1078,53,5);
 e(1078,'land',0,x+62,bank,1,2.1,'truss');
 e(1080,'timber',0,x,bank,1,1.3);
 e(1108,'land',0,x,water,1,2.2,'hammer');
 level=water;
 bound(1130,1240,1156,1196,water,'meteor');
 run(1241,1439,'chain',[[1308,71],[1346,118],[1387,173],[1394,183],[1397,183]]);
 e(1394,'land',0,ape[F+1394].x+70,water,1,1.7,'hammer');
 move(1440,1533,'buckle');
 attack(1534,1631,'swipe',1577,42,2);
 const log=logAt(1577);
 e(1577,'timber',0,log.x-29,log.y,1,1.63,'log');
 move(1632,1691,'brace');
 pivot(1692,1708);attack(1709,1801,'scoop',1744,44);pivot(1802,1819);
 run(1820,1929);
 bound(1930,2049,1972,2016,high);
 attack(2050,2159,'ram',2091,40);
 vulnerable(2160,'haunch');
 attack(2340,2430,'scoop',2387,44);
 pivot(2431,2447);attack(2448,2522,'swipe',2479,42);pivot(2523,2539);
 run(2540,2739,'chain',[[2603,68],[2647,118],[2689,173],[2695,183],[2698,183]]);
 e(2695,'land',0,x+75,high,1,1.65,'truss');
 attack(2740,2879,'slam',2784,53,5);
 e(2784,'timber',0,x+76,high,1,2.1,'pin');
 // Re-use both hands of the swing. The second support is a hoist line
 // anchored at the mill. The bank on the far side is 78 units lower.
 const shift=[x-old[3170].x,high-water];
 span(2880,3069,t=>{
    const f=t-2880+3170,v=old[f];
    // The mill's block hangs lower than the forest vine. Adjust the
    // release height linearly on each free-flight segment so the
    // acceleration of the hip still equals gravity.
    const dy=shift[1]*(1-clamp((f-3268)/23))+70*min(clamp((f-3193)/22),1-clamp((f-3268)/23));
    const q={...v,x:v.x+shift[0],y:v.y+dy};
    if(v.cable){
      q.line=v.cable.map(([u,h])=>[u+shift[0],h+shift[1]+70]);
      delete q.cable
    }
    return q
 });
 const pulley={
    x:film.journey.pivotX+shift[0],y:film.journey.pivotY+shift[1]+70,
    point:t=>add(film.journey.cable(t-2880+3170),shift[0],shift[1]+70),
    grab:F+2925,release:F+2978
 };
 gaps.push([0,F+2903,F+2925],[0,F+2978,F+3001]);
 e(2903,'step',0,x+30,level,1,1.1);e(2925,'snag',0,...pulley.point(2925),1,.9);
 e(2978,'release',0,...pulley.point(2978),1,.84);
 x=ape[F+3069].x;level=water;
 e(3001,'land',0,x+72,level,1,2.18,'hammer');
 move(3070,3166,'bluff');move(3167,3200,'brace');
 attack(3201,3315,'rake',3240,39);run(3316,3439);
 vulnerable(3440,'rest');whirl(3620,3760,3660);
 attack(3761,3818,'swipe',3796,42);
 attack(3819,3900,'slam',3854,53,4);
 e(3854,'timber',0,x+56,level,1,1.9,'flood');
 move(3901,3973,'brace');move(3974,4039,'buckle');
 run(4040,4189,'charge',[[4114,79],[4148,108]]);
 attack(4190,4319,'slam',4230,53,6);
 e(4230,'land',0,x+78,water,1,2.27,'hammer');
 if(tail!==extra-1)throw Error('empty finale');
 const dx=x-old[F-1].x;
 for(let f=F+extra;f<N;f++)ape[f]={...ape[f],x:ape[f].x+dx};
 for(const m of marks)if(m.f>=F+extra)m.x+=dx;
 // Let the lower bank stay in shot during the ascent. Open the
 // headroom again before the swing. Focal length never changes.
 const lens=follow(ape).map(q=>q.x>6060?{...q,y:max(q.y,71-16*ramp(q.x,7920,8060))}:q);
 const map={rests,gaps,pulley};
 pack({F,N,roster,ape,marks,e,signal,s,footwork,lens,map});
 marks.sort((a,b)=>a.f-b.f);
 return {...film,roster,people:100,marks,signal,N,chapters,lens,thumbs,map,
    journey:{...film.journey,finish:x,jumps:[...film.journey.jumps,...gaps]},
    stamp:f=>film.stamp(f)+(f>=4209?extra:0),
    sourceTime:f=>f<F?film.sourceTime(f):f>=F+extra?film.sourceTime(f-extra):4208}
}

