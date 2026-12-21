// Signal → action → after-movement. This is a direction sheet, not a model
// of the prevalence of behaviours. Frames are local to one of the 16 takes.
// pose: lead (head low), listen (rotate ears), fix (narrow gaze), recoil,
// shake (water), glance (see the chaser), edge (look down), recover (pant).
// The alternating winner of an exchange is never read from these cues.
const cues={
 exchange:[[0,'fix',3,23,43,61],[1,'lead',37,52,77,101],[0,'recoil',145,151,155,180],[1,'listen',280,303,321,340]],
 warning:[[1,'lead',23,51,69,91],[0,'listen',58,74,87,98],[0,'fix',124,146,169,184],[1,'listen',243,261,277,294],[1,'recoil',278,294,301,317],[0,'lead',309,327,353,374]],
 vault:[[0,'fix',4,26,75,95],[1,'listen',43,69,95,116],[0,'lead',48,63,89,102],[1,'recoil',146,151,158,173],[0,'recoil',265,272,283,311]],
 tower:[[1,'lead',9,32,64,92],[0,'fix',33,55,73,95],[1,'recoil',230,239,244,256],[0,'recover',288,310,328,340]],
 brace:[[0,'listen',8,25,41,59],[1,'lead',80,108,116,134],[0,'recoil',248,254,258,276],[0,'recover',276,295,369,403]],
 pass:[[0,'fix',3,25,45,71],[1,'lead',24,48,65,82],[1,'listen',141,156,163,179],[0,'recoil',286,292,304,331]],
 mane:[[0,'lead',35,48,69,89],[1,'recoil',218,227,233,250],[1,'recover',317,334,365,383],[0,'listen',367,387,406,439]],
 heels:[[1,'listen',4,27,43,73],[0,'fix',38,48,55,68],[0,'recoil',247,253,263,284],[1,'recover',288,309,344,373]],
 slip:[[1,'lead',8,31,51,69],[0,'listen',50,60,80,96],[0,'recoil',240,245,252,269],[1,'shake',260,271,286,300],[0,'fix',298,325,348,368]],
 rush:[[0,'fix',1,25,45,58],[1,'lead',8,24,49,69],[1,'recoil',130,140,149,169],[1,'listen',207,220,239,252],[0,'recover',293,324,368,388]],
 clinch:[[0,'fix',9,29,46,65],[1,'lead',11,40,64,84],[1,'shake',270,278,289,303],[0,'listen',365,388,408,431]],
 limp:[[1,'lead',13,37,48,64],[0,'recoil',130,137,147,161],[0,'recover',156,170,200,218],[0,'fix',204,223,244,257],[1,'recoil',271,278,286,304],[0,'recover',311,345,390,425]],
 ambush:[[0,'fix',3,21,42,61],[1,'lead',22,43,67,80],[0,'listen',88,99,110,120],[1,'recoil',199,206,211,234],[0,'lead',316,331,345,375]],
 reversal:[[0,'fix',21,38,63,80],[1,'listen',50,65,79,86],[0,'recoil',214,219,229,246],[1,'recoil',354,360,368,389],[0,'recover',399,422,464,478]],
 chase:[[1,'listen',4,14,27,39],[1,'glance',99,112,120,133],[0,'fix',87,103,116,130],[1,'recoil',185,193,202,223],[0,'recoil',273,280,287,304],[1,'lead',359,377,393,420]],
 last:[[0,'recover',1,14,38,52],[1,'recover',0,10,33,51],[1,'lead',109,123,136,146],[1,'recoil',249,258,274,295],[0,'edge',271,297,325,339],[0,'edge',358,376,416,458],[0,'recover',377,394,462,491],[1,'recover',339,368,464,491]]
};
const {abs,sin,cos,min,max}=Math;
const clamp=x=>max(0,min(x,1));
function smooth(t,a,b){let v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
function beat(t,a,b,c,d){return smooth(t,a,b)*(1-smooth(t,c,d))}
const empty={lead:0,listen:0,fix:0,recoil:0,shake:0,glance:0,edge:0,recover:0};
export function act(s,tracks){
 for(let track of tracks){
  const id=track[0].i;
  let blink=24+(s.index*37+id*77)%111;
  const blinks=[];
  while(blink<s.n){
   if(!s.events.some(e=>abs(e.f-blink)<21))blinks.push(blink);
   blink+=122+(s.index*23+blink*13+17*id)%101;
  }
  for(let c of track){
   const {f,i,d}=c;
   let e={...empty};
   for(let [k,tag,a,b,u,v] of cues[s.id]){
    if(k===i)e[tag]=max(e[tag],beat(f,a,b,u,v))
   }
   // Approach and response are deliberately asymmetric. Lock the jaws and
   // preserve the held wrist as a common point, including the release.
   const free=1-max(c.lock||0,c.atNape||0);
   const press=1-smooth(c.side,.1,.63),lift=free*press;
   const turn=(1-c.turn)**2,quiet=(1-c.stun)*(1-c.roar);
   const swivel=e.shake*sin(f*.71+i),shudder=swivel*lift;
   c.head[0]+=d*lift*turn*(6*e.lead+4*e.fix+6*e.edge-6*e.listen-6*e.recoil-6*shudder);
   c.head[1]+=lift*(13*e.lead+14*e.edge-6*e.listen-6.8*e.glance-5.2*e.recoil-5*swivel+3*e.recover*sin(.30*f+i));
   c.head[1]=min(c.head[1],c.ground-(i?41:33));
   c.p+=turn*free*(.096*e.lead-.082*e.listen-.11*e.glance-.077*e.recoil+.048*e.recover*sin(f*.26)+.192*shudder);
   if(e.edge){
    // The opponent is below the newly broken shelf. Aim at the actual
    // head as it rolls and recovers, then lift the chin into the call.
    const target=tracks[1-id][f].head;
    const angle=Math.atan2(target[1]-c.head[1],max(50,d*(target[0]-c.head[0])));
    c.p+=(min(.60,max(-.14,angle))+.04-c.p)*e.edge*turn*lift
   }
   c.sideLook=max(c.sideLook,.49*e.glance,.35*e.shake*(.56+.44*sin(f*.32)));
   if(e.fix>.27&&c.roar<.16&&free>.9)c.m*=1-e.fix*quiet;
   if(e.recover>.1)c.m=max(c.m,e.recover*(1.27+.63*sin(f*.256+i*2.6)));
   const close=max(...blinks.map(b=>beat(f-b,-2,0,1,4)),0);
   const iris=max(.85*c.stun,.93*e.shake,close*quiet*(1-c.air)*(1-c.tense));
   const watch=clamp(e.fix+.58*e.lead+.34*c.prowl+.95*e.edge);
   const pitch=e.edge*.89+.38*e.lead-.26*e.listen;
   let challenge=0;
   for(const a of s.events)if(a.side!==i){
    challenge=max(challenge,beat(f-a.f,-12,-4,3,17));
   }
   const ear=clamp(e.listen+.61*watch+.7*challenge+.32*c.tense);
   const flick=e.listen*sin(.34*f)+challenge*.62+e.glance*.87;
   const twitch=turn*(e.lead*.85*sin(.174*f)-.61*e.recoil-.49*challenge+.28*e.listen);
   c.acting={...e,iris,watch,ear,flick,twitch,shudder,pitch,challenge,wet:s.water,
      wind:(s.biome==='plain'?1:s.water?.51:s.biome==='crag'?.75:.2)};
  }
  for(let c of track){
   const prev=track[max(0,c.f-5)],past=track[max(0,c.f-9)];
   const damp=(1-.82*c.turn)*(1-.65*c.roll);
   c.acting.drag=damp*max(-1,min(1,(c.head[0]-prev.head[0])*.022*c.yaw+(c.p-prev.p)*.91));
   c.acting.lag=damp*max(-1,min(1,(past.head[1]-c.head[1])*.025+(past.p-c.p)*.71));
   const held=max(c.lock||0,...s.events.filter(e=>e.type==='catch'&&e.side===id).map(e=>beat(c.f-e.f,-4,1,e.hold,e.hold+8)));
   if(held>.5)c.m=min(c.m,1.3);
   const gap=(k)=>track[max(0,min(s.n-1,k))].m;
   let mv=0;
   for(let j=-2;j<=2;j++)mv+=gap(c.f+j)*(3-abs(j))/9;
   c.acting.gape=clamp((mv-1.22)/.75)*(1-held*.92);
   c.acting.clamp=held;
  }
 }
}
