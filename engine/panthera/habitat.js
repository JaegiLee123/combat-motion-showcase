// World-space supports. Drawing and foot placement both refer to these values.
const {max,min,cos,sin,PI}=Math;
function ease(x,a,b){let v=max(0,min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
export function floorY(s,x,f=s.f||0){
 if(s.shelf){
  const [a,b,start,end,level]=s.shelf;
  const m=ease(f,start,end);
  return ease(x,a,b)*level*m
 }
 if(s.slope)return 33-65*ease(x,-268,273);
 return 0
}
export function terrain(s,i,f,x,lane){
 let g=floorY(s,x,f),z=lane*(s.id==='pass'?27:31),elevation=0,u=-1,air=0,rise=0;
 let j=s.jump?.find(a=>a[0]===i);
 if(j){
  const [id,take,land,top]=j;
  u=(f-take)/(land-take);
  const t=max(0,min(1,u)),bend=4*t*(1-t);
  elevation=id===0&&s.ledge?s.ledge[1]:0;
  rise=elevation*(1-t)+top*bend;
  air=ease(f,take-3,take+8)*(1-ease(f,land-9,land+3));
  if(f>land)elevation=0;
  // Reference plane follows the launch shelf only while the paws carry load.
  g-=elevation*(1-t);rise-=elevation*(1-t);
 }
 return {g:g+z,z,rise,air,u}
}
// This path is reused when framing, so the tail keeps its own clearance.
// Curvature travels from pelvis to tip. A low tail uncoils along the floor.
export function tailPath(c){
 let {hip:h,d,f,i,ground:g,tense,side,up,turn,roar,roll}=c,pts=[];
 let x=h[0]-c.yaw*23,y=h[1]-7;
 for(let j=0;j<=26;j++){
  let t=j/26;pts.push([x,y]);
  let lag=c.past?.[Math.floor(j*.5)]||c;
  let wave=f*.057+1.23*i-3.85*t,run=lag.running,drive=lag.speed*lag.yaw;
  let curl=.24+.86*(1-run)+.23*tense;
  let a=.32+.96*sin(PI*t)+.45*up-1.85*t*t;
  a+=.38*sin(wave)*t-.38*lag.tense-.69*lag.roar-.88*side+.27*lag.shock;
  a=a*(1-.91*run)+run*(.13+.35*sin(wave*1.5)*t)-.1*drive*(1-run);
  a+=curl*.91*cos(1.46*wave-2.41*t)*ease(t,.48,1);
  a-=.56*c.air+.74*up*ease(t,.52,1);
  // Carry the change of balance from the rump into the last third; the tuft
  // must trail the turn, even as the screen-space facing changes sign.
  a+=(lag.acting?.twitch||0)*ease(t,.23,.93)*.93;
  a+=.29*(lag.acting?.edge||0)*sin(2.62*t);
  if(c.roll>.05)a+=.83*c.roll*(1-ease(t,.48,1));
  let vy=4.65*sin(a);
  if(vy>0)vy*=1-ease(y,g-17,g-8);
  let dx=Math.sqrt(max(0,4.65**2-vy*vy))*Math.sign(cos(a));
  x-=lag.yaw*dx+turn*1.54*sin(.075*f-j*.12);
  y+=vy;
 }
 return pts
}

