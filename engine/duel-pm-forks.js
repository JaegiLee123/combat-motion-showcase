// Two endings to *one* sequence. Footfalls up through F119 are deliberately identical.
// All positions live on the original stage. Identity, handedness and depth never swap.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';

const smooth=(f,a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)};
const hold=(f,a,b,c,d)=>smooth(f,a,b)*(1-smooth(f,c,d));
const mix=(a,b,w)=>a+(b-a)*w;
const cue=(frame,actor,kind,power,hand,label,reply)=>({
 frame,actor,kind,power,hand,label,reply,dir:actor?-1:1,
 hold:reply==='slip'?0:reply==='block'?1:power===4?4:2,
 sound:reply==='block'?'block':undefined
});
const prefix=[
 [0,72,234],[5,86,222],[12,103,182],[16,107,166],[18,107,166],
 [26,87,160],[31,88,155],[35,98,152],[41,108,151],[43,108,151],
 [51,107,194],[57,110,212],[62,118,206],[69,119,185],[73,119,165],
 [75,119,165],[85,82,154],[90,74,166],[97,83,191],[101,87,195],
 [107,87,195],[113,87,181],[119,86,158]
];
const intro=[
 cue(16,1,'straight',2,1,'모랄레스의 잽이 프라치스의 글러브에 막힌다','block'),
 cue(41,0,'front',3,0,'프라치스가 앞차기로 거리를 벌린다'),
 cue(73,1,'body',3,1,'모랄레스가 낮게 재진입한다')
];
const forks=[
 {count:288,ko:158,fall:169,thud:194,land:201,preset:'KO_06_STANKY_FOLD_LEG',winner:0,
  koTitle:'⑨ 두 번째 발을 내딛다',desc:'킥 페인트를 보고도 거리를 좁히는 모랄레스. 프라치스가 짧은 훅을 내고 물러나다 왼손으로 받아친다.',
  path:[ [127,75,132],[132,77,129],[135,81,128],[137,81,128],
   [143,69,132],[149,62,135],[153,63,129],[158,71,125],[161,71,125],
   [169,78,160],[184,83,169],[201,89,175],[220,92,175],[233,89,175],
   [256,66,175],[276,53,175],[287,54,175] ],
  cues:[cue(135,0,'hook',3,0,'모랄레스가 따라붙으며 짧은 훅을 막는다','block'),
   cue(158,0,'straight',4,1,'프라치스의 왼손이 두 번째 발보다 먼저 닿는다')],
  notes:[[120,'두 번째 걸음이 깊다'],[149,'앞차기를 냈던 발이 버틴다'],[194,'다리가 접힌 뒤 어깨가 매트에 닿는다'],[235,'추격을 거두는 프라치스']],
  extra:[[122,'dash',2,1]]
 },
 {count:312,ko:214,fall:224,thud:250,land:258,preset:'KO_01_BROKEN_SPRING_SUPINE',winner:1,
  koTitle:'⑩ 두 번째 발을 멈추다',desc:'같은 페인트에 이번엔 멈춰 선 모랄레스. 프라치스의 왼손 아래로 파고들어 보디와 잽을 뻗고 오른손을 올린다.',
  path:[[126,75,155],[135,81,159],[141,88,166],[147,91,172],[153,102,174],
   [158,123,177],[161,129,174],[166,131,184],[170,132,190],[175,132,176],
   [177,132,176],[185,109,170],[191,104,164],[193,104,164],[201,91,164],
   [208,98,169],[214,98,146],[217,98,146],[224,77,140],[236,77,141],
   [248,77,146],[259,77,156],[268,77,161],[283,77,197],[297,77,217],[311,77,219]],
  cues:[cue(135,0,'hook',3,0,'앞발을 멈추자 훅이 짧아진다','slip'),
    cue(158,0,'straight',4,1,'모랄레스가 프라치스의 왼손 아래로 빠진다','slip'),
    cue(175,1,'body',3,1,'낮아진 자세에서 몸통으로 복귀'),
    cue(191,1,'straight',2,1,'프라치스의 손을 위로 끌어낸 잽','block'),
    cue(214,1,'upper',4,0,'모랄레스가 가드 안쪽으로 오른손을 올린다')],
  notes:[[120,'두 번째 발이 멈춘다'],[164,'왼손이 지나간 자리'],[204,'한 박자를 비운다'],[250,'어깨부터 매트로'],[281,'모랄레스가 마지막 추격을 거둔다']],
  extra:[[132,'slip',1,1],[155,'slip',2,1],[169,'dash',2,1],[210,'dash',3,1]]
 }
];
const offset=(p,ref,x,y)=>[ref[0]+p.d*x,ref[1]+y];
// A fixed-length glove/forearm chain and a single hinge branch, even at full reach.
function glove(R,h,p,j,goal,w=1){
 if(w<=0)return;
 const sh=p.shoulders[j],to=R.mix(p.fists[j],goal,w);
 const L=R.dist(h.shoulders[j],h.elbows[j]),M=R.dist(h.elbows[j],h.hands[j]),K=R.dist(h.hands[j],h.fists[j]);
 const v=Math.min(L+M+K-.45,Math.max(Math.abs(L-M-K)+1,R.dist(sh,to)));
 const a=Math.atan2(to[1]-sh[1],p.d*(to[0]-sh[0]));
 const b=Math.acos(Math.min(1,Math.max(-1,(L*L+v*v-(M+K)**2)/(2*L*v))));
 const at=(ang,len)=>offset(p,sh,len*Math.cos(ang),len*Math.sin(ang));
 const elbow=p.elbows[j]=at(a+b,L),tip=p.fists[j]=at(a,v);
 p.hands[j]=R.mix(elbow,tip,M/(M+K));p.fistAngles[j]=(Math.atan2(tip[1]-elbow[1],p.d*(tip[0]-elbow[0]))/R.rad);
}
function sole(R,h,p,j,to,pitch){
 R.setSoleClean(p,j,to,pitch);
 const [upper,lower]=R.legLens(h),start=p.roots[j],end=p.ankles[j];
 const reach=R.dist(start,end),range=upper+lower-.06;
 if(reach>range){
   const adj=R.mix(start,end,range/reach);
   R.setSoleClean(p,j,[to[0]+adj[0]-end[0],to[1]+adj[1]-end[1]],pitch);
 }
 p.knees[j]=R.anatomicalBend(start,p.ankles[j],upper,lower,p.d);
}
function author(seq,index){
 const events=seq.all=intro.concat(seq.cues);
 const path=prefix.concat(seq.path);
 const other=1-seq.winner;
 seq.sample=createRushTrack(path,events,{
  compact:true,tv:true,delayed:true,turns:[[9000,9100],[9000,9100]],flash:[seq.ko],
  body(i,f,res,p){
    const show=hold(f,90,101,106,117);
    const read=hold(f,105,115,117,125);
    p.rise+=(i?1.4:1.8)+(.61*Math.cos(f*.17+i)+.35*Math.sin(.36*f));
    p.lean+=i?3*read-6*show:-10*show-4*read;
    p.rise+=i?2*show+4*read:-1.9*show;
    p.yaw+=i?.14*read:-.27*show;
    if(f>=120){
      if(index&&i){
        const brake=hold(f,120,130,137,146);
        p.lean=mix(p.lean,-16,brake);p.rise=mix(p.rise,2,brake);p.head=mix(p.head,4,brake);
        const under=hold(f,148,156,162,171);
        p.lean=mix(p.lean,29,under);p.rise=mix(p.rise,17,under);
      } else if(!index&&i){
        const rush=hold(f,140,150,158,162);
        p.lean+=rush*9;p.rise+=rush*1.5;
      }
      if(!i&&index&&f<151){
        const coil=hold(f,124,130,132,135),reach=hold(f,131,135,136,145);
        p.lean-=21*coil;
        p.lean+=5*reach;
      }
    }
    if(i===seq.winner&&res==='yield'){
      const end=smooth(f,seq.ko+15,seq.ko+56);
      p.lean+=end*(i?-8:2)*smooth(f,seq.land,seq.land+30);p.rise+=end*1.25;
      p.head+=end*(12-11*smooth(f,seq.land+12,seq.land+48));
    }
    if(i===other&&res==='yield'&&f>seq.ko+3){
      // Carry the recoil into the collapse instead of snapping back to idle.
      const release=smooth(f,seq.ko+3,seq.ko+6);
      p.lean=mix(p.lean,index?-35:-26,release);
      p.head=mix(p.head,-13,release);
      p.rise=mix(p.rise,index?2:6,release);
    }
    return p;
  },
  aim(a,p,b,reply){
    if(b.reply==='slip'){
      if(b.frame===135){a[0]=108;a[1]=77;}
      else {a[0]=169;a[1]=66;}
    }
  },
  after(R,h,ps,f,res,b){
    const t=f-b.frame;
    const m=ps[1],p=ps[0];
    const mark=hold(f,91,101,106,115);
    if(mark){
      sole(R,h[0],p,0,R.mix(p.soles[0](4,2.3),offset(p,p.hip,16,12),mark),27*mark);
      glove(R,h[0],p,0,offset(p,p.hip,-8,6),mark);
      glove(R,h[0],p,1,offset(p,p.head,25,9),mark);
      glove(R,h[1],m,1,offset(m,m.head,24,23),mark);
    }
    // The probe jab ends short in both edits. Read the same cue on the first step.
    const probe=hold(f,105,115,118,125);
    glove(R,h[1],m,1,offset(m,m.head,37,4),probe);
    glove(R,h[0],p,1,offset(p,p.head,8,13),hold(f,124,130,137,142));
    if(index&&b.reply==='slip'){
      if(b.frame===135)glove(R,h[0],p,b.hand,[108,77],hold(t,-3,0,1,7));
      else{
        // The hand travels over the crown and comes back high. A direct
        // interpolation to guard cuts through the duck on the return.
        const arc=R.mix([169,66],offset(p,p.head,6,-4),smooth(t,1,7));
        glove(R,h[0],p,b.hand,arc,hold(t,-3,0,6,11));
      }
      const cover=hold(t,-8,-3,3,8);
      glove(R,h[1],m,0,offset(m,m.head,9,12),cover);
      glove(R,h[1],m,1,offset(m,m.head,17,14),cover);
      if(b.frame===158)glove(R,h[0],p,0,offset(p,p.hip,5,-10),cover);
    }
    if(res==='yield'){
      const tucked=hold(f,64,70,78,85)+(index?hold(f,161,166,181,186)+hold(f,205,211,215,221):0);
      glove(R,h[0],p,1,offset(p,p.head,10,-1),tucked);
    }
    if(!index&&f>=140){
      // Morales is already extending, so the elbow is still high when he is intercepted.
      const chasing=hold(f,145,157,159,169);
      glove(R,h[1],m,1,offset(m,m.shoulders[1],21,4),chasing);
    }
    if(f>seq.ko&&res==='yield'){
      const v=ps[seq.winner],relax=smooth(f,seq.ko+13,seq.ko+47),look=hold(f,seq.ko+9,seq.ko+21,seq.land,seq.land+18);
      v.angle+=look*7;
      const swing=6*Math.sin(f*.16);
      glove(R,h[seq.winner],v,0,offset(v,v.hip,8+swing,9),relax);
      glove(R,h[seq.winner],v,1,offset(v,v.hip,19-swing,3),relax);
      if(f>=seq.ko+3){
        const q=ps[other],drop=smooth(f,seq.ko+3,seq.fall);
        q.hurt=1;q.expression='hurt';
        glove(R,h[other],q,0,offset(q,q.hip,7,4),drop);
        glove(R,h[other],q,1,offset(q,q.hip,19,-7),drop);
      }
    }
    for(const [i,q] of ps.entries()){
      for(let j=0;j<2;j++){
        const ball=q.soles[j](4,2.3),a=q.soles[j](0,0),z=q.soles[j](5,0);
        sole(R,h[i],q,j,ball,Math.atan2(z[1]-a[1],q.d*(z[0]-a[0]))/R.rad);
        glove(R,h[i],q,j,q.fists[j]);
      }
    }
  }
 });
}
forks.forEach(author);
export const FORKS=forks.map((q,i)=>({
 id:'duel-pra-mor-night-0'+(i+4),ko:q.koTitle,ownerId:'carlos_prates',ownerKo:'프라치스 × 모랄레스',tier:6,count:q.count,
 description:q.desc,beats:q.all.filter(b=>b.reply!=='slip'),
 foley:[[9,'dash',2,1],[62,'dash',2,1],...q.extra,[q.ko,'ko',4,i?-1:1],[q.thud,'land',3,i?-1:1],[q.land+6,'roar',2,i?1:-1]],
 poses:[[0,'앞차기와 잽 · 같은 첫 두 걸음'],[101,'프라치스가 앞차기를 다시 보여 준다'],[115,'모랄레스의 앞손이 먼저 나간다'],...q.all.map(b=>[b.frame,b.label]),...q.notes].sort((a,b)=>a[0]-b[0])
}));
function raw(R,h,q,f,res){
 const scene=q.sample(R,h,f,res);
 if(f>=q.fall&&res==='yield'){
   scene.pmFinish={hero:q.winner,land:q.land};
   const j=1-q.winner;
   const impact=q.sample(R,h,q.fall,res).poses[j];
   scene.poses[j]=buildKoCollapsePose(h[j],impact,f,q.fall,q.land,R,q.preset);
 }
 const poses=scene.poses;
 const focus=hold(f,97,117,119,142)*9+hold(f,q.ko-14,q.ko-1,q.ko+1,q.ko+15)*19;
 const mid=(poses[0].hip[0]+poses[1].hip[0])*.5;
 scene.report={center:mid,h:117+Math.cos(.06*f)*3-focus+9*smooth(f,q.ko+9,q.land+8)};
 return scene;
}
export function playFork(data,looks,sk,F,res,R){
 // The tracker looks ahead one frame for inertia. Both takes must use the
 // same path through F119, including the lookahead beyond the splice.
 const q=forks[Math.round(F)>=120&&sk.id.endsWith('05')?1:0];
 return raw(R,R.restPair(data,looks),q,Math.max(0,Math.min(q.count-1,Math.round(F))),res);
}
