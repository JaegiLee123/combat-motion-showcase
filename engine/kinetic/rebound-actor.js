/* Fixed body dimensions. Only the centerline changes curvature. */
const Actor=(()=>{
const seg=[[0,1,15.6],[0,6,42],[0,2,23.4],[2,3,23.4],[0,4,23.4],[4,5,23.4],[6,7,36.8],[7,8,36.8],[6,9,36.8],[9,10,36.8],[8,11,5.2],[10,12,5.2]];
const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
const tint=[['#f72021','#d8171e','#fff6de'],['#10202c','#263944','#10202c']];
function dot(g,p,r,c){g.fillStyle=c;g.beginPath();g.arc(...p,r,0,Math.PI*2);g.fill()}
function line(g,a,b,w,c,offset=0,cap='round'){
 let x=b[0]-a[0],y=b[1]-a[1];g.strokeStyle=c;g.lineWidth=w;g.lineCap=cap;g.beginPath();g.moveTo(...a);
 if(!offset)g.lineTo(...b);else g.quadraticCurveTo(a[0]+x*.46-y*offset,a[1]+y*.46+x*offset,...b);
 g.stroke();
}
function studyBody(g,q,n=0,bones=false,ghost=false,plant=false){
 const [ink,shadow,ribbon]=tint[n],side=n?-1:1;
 let [s,h,e,w,b,d,p,k,a,j,c,o,i]=q;
 let lean=(s[0]-p[0])/42;
 function limb(x,y,z,r,t,col){
  const fold=((y[0]-x[0])*(z[1]-y[1])-(y[1]-x[1])*(z[0]-y[0]))/r**2;
  const supple = r>30 ? Math.min(1,Math.abs(y[1]-x[1])/32) : Math.min(1,Math.abs(y[0]-x[0])/21);
  let curve=fold*(r>30?.043+.039*supple:.046+.049*supple);
  line(g,x,y,t,col,-curve);line(g,y,z,t-.39,col,-curve*(.35+.55*Math.abs(fold)));
 }
 function arm(el,hand,color,near){
  limb(s,el,hand,23.4,12.1,color);
  if(!n&&near&&!ghost){
    line(g,mix(el,hand,.565),mix(el,hand,.735),11.78,ribbon,0,'butt');
    line(g,mix(el,hand,.793),mix(el,hand,.852),11.78,ribbon,0,'butt');
  }
  dot(g,hand,6.08,color);
 }
 function leg(k,a,t,color){
   limb(p,k,a,36.8,13.2,color);if(plant && a===c)line(g,a,t,11.3,color)
 }
 g.save();g.lineJoin='round';
 leg(j,c,i,shadow);arm(b,d,shadow,false);leg(k,a,o,ink);
 const bend=((h[0]-s[0])/15.6-lean)*.202+side*.066;
 line(g,p,s,14.02,ink,-Math.max(-.176,Math.min(.185,bend)));
 line(g,s,h,13.2,ink);arm(e,w,ink,true);
 dot(g,h,18.75,ink);
 if(bones){
  for(const [u,v] of seg.slice(0,10))line(g,q[u],q[v],1.15,n?'#81f9ef':'#571924');
  for(const pt of q.slice(0,11))dot(g,pt,1.75,'#ffef9c');
 }
 g.restore();
}
// The outside edge and the inside edge share one changing pressure profile.
// Angles come from the drawings. No point noise, scaling or dynamic lag at playback.
const unit=([x,y])=>{let d=Math.hypot(x,y)||1;return [x/d,y/d]};
const dir=(p,q)=>unit([q[0]-p[0],q[1]-p[1]]);
const put=(p,v,d,b=0)=>[p[0]+v[0]*d-v[1]*b,p[1]+v[1]*d+v[0]*b];
const cap=x=>Math.min(1,Math.max(0,x));
const times=new WeakMap();
// Drawing, spine deflection toward the trailing side, softness of arms and legs.
// Timing of the pressure comes from this take, independently of held duration.
const accents=[[51,58,66,125,149,214,226,252],[14,73,114,205]];
function timing(q,n){
 if(!times.has(q)&&typeof CAST!=='undefined'){
  for(const row of [CAST.red,CAST.ink,CAST.study]){
   let t=0;
   row.forEach((r,i)=>{
    if(i===0||r.slice(0,11).some(([x,y],j)=>Math.hypot(x-row[i-1][j][0],y-row[i-1][j][1])>.00001))t=i;
    times.set(r,row===CAST.study?-1:t);
   })
  }
 }
 let t=times.get(q)??0;
 if(t<0)return null;
 const at=accents[n],speed=at.includes(t)?1:at.includes(t-1)?.66:0;
 const dir0=(q[0][0]-q[6][0])*(n?-1:1);
 const charge=cap((dir0+3)/38);
 // A spine compressed at the ribs changes its tangent ahead of the pelvis.
 const echo=n?[[55,1],[57,1],[58,5],[59,10],[60,11],[61,9],[63,4],[66,0],[125,-5],[127,-7],[132,-2],[148,0],[150,8],[154,-1],[158,0],[225,1],[226,7],[227,10],[230,4],[235,0],[250,0],[253,8],[256,-5],[259,0]]:
 [[7,0],[14,-4],[16,-6],[19,0],[51,-3],[55,2],[58,-3],[64,0],[72,0],[73,6],[74,12],[75,11],[77,6],[80,-3],[85,0],[111,0],[114,6],[118,4],[124,0],[125,-3],[128,0],[201,0],[206,5],[209,7],[213,-4],[217,-2],[224,3],[227,0],[240,-3],[249,0],[252,6],[257,0]];
 let extra=0;
 for(let k=1;k<echo.length;k++){let [a,x]=echo[k-1],[b,z]=echo[k];if(t>=a&&t<b){extra=x+(z-x)*(t-a)/(b-a);break}}
 const line=(speed>.9?-1:1)*(2.3+3.35*charge)*(1-speed*.76)+extra;
 return [t,line,.82-.73*speed,.77-.63*speed];
}
function bez(out,a,b,c,d,n=12){
 for(let i=out.length?1:0;i<=n;i++){
  let t=i/n,u=1-t;
  out.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*t*t*u*c[k]+t*t*t*d[k]));
 }
}
// measured-ink
const NIB={"strokes":{"jab":[[0.995,0.0],[0.9948,-0.0156],[1.0,-0.027],[1.0027,-0.0418],[1.0073,-0.0547],[1.0074,-0.0721],[1.0048,-0.0923],[1.0035,-0.1111],[1.0013,-0.1308],[0.9992,-0.1504],[0.998,-0.1693],[0.9963,-0.1926],[0.9932,-0.2158],[0.9945,-0.2373],[0.9928,-0.2571],[1.0883,-0.1813],[1.18,0.0]],"reach":[[0.9949,0.0],[0.9948,-0.0036],[0.9926,-0.008],[0.9904,-0.0079],[0.9924,-0.0045],[0.9925,-0.0031],[0.9949,-0.0002],[0.9996,-0.0122],[1.0,-0.0619],[1.0032,-0.0966],[1.0053,-0.0867],[1.0052,-0.0663],[1.0031,-0.0478],[1.0021,-0.0282],[1.0019,-0.008],[1.0069,0.0037],[1.0416,0.0]],"cross":[[1.0397,0.0],[1.0325,-0.002],[1.015,-0.0079],[0.9986,-0.0102],[0.9905,-0.0115],[0.9908,-0.0097],[0.9921,-0.0089],[0.9981,-0.0134],[0.9986,-0.0137],[1.0013,-0.0163],[1.0066,-0.0202],[1.0056,-0.0198],[1.0042,-0.0297],[0.9986,-0.0361],[0.9952,-0.0447],[1.0,-0.045],[1.0423,0.0]],"whip":[[0.9716,0.0],[0.9752,-0.0245],[0.9834,-0.052],[0.9871,-0.0796],[0.9912,-0.1084],[0.9957,-0.1367],[1.0012,-0.1615],[0.9985,-0.1793],[1.0003,-0.1703],[1.0135,-0.1477],[1.0154,-0.1197],[1.0023,-0.0763],[1.0,-0.03],[1.0089,0.0148],[1.0164,0.0226],[1.0085,0.0076],[0.9967,0.0]],"boot":[[1.0173,0.0],[1.0073,-0.0141],[1.0,-0.0253],[0.9982,-0.0283],[0.9912,-0.0254],[0.9902,-0.0276],[0.996,-0.0257],[0.9948,-0.0214],[0.9901,-0.0136],[0.9958,-0.0087],[1.0031,-0.0047],[1.0067,0.0025],[1.0091,0.01],[1.0154,0.0144],[1.0212,0.0163],[1.0108,0.0047],[0.997,0.0]],"lunge":[[1.0088,0.0],[1.0182,-0.0127],[1.0257,-0.0246],[1.0362,-0.0453],[1.04,-0.0531],[1.0268,-0.0444],[1.0122,-0.0352],[1.0,-0.0213],[0.9917,-0.0051],[0.9829,0.0181],[0.972,0.0368],[0.9586,0.0555],[0.9518,0.0732],[0.9556,0.1031],[0.9504,0.118],[0.9721,0.0786],[1.0099,0.0]],"stand":[[1.18,0.0],[1.18,0.005],[1.18,0.0071],[1.1782,-0.0563],[1.0515,-0.1408],[1.0242,-0.1278],[1.0079,-0.1039],[0.9941,-0.0823],[0.9923,-0.0714],[0.9923,-0.0617],[0.9923,-0.0512],[0.9924,-0.0415],[0.9944,-0.0344],[0.9943,-0.0246],[0.9948,-0.0145],[1.0,-0.0066],[1.0048,0.0]],"brace":[[1.0296,0.0],[1.0064,0.0229],[1.0011,0.0224],[1.0,0.0043],[1.0,-0.0157],[1.0,-0.0357],[1.0,-0.0557],[1.0,-0.0757],[1.0,-0.0957],[1.0,-0.1157],[1.0,-0.1356],[1.0,-0.1556],[1.0,-0.1756],[1.0,-0.1956],[1.0018,-0.2138],[1.0971,-0.1385],[1.18,0.0]],"knee":[[1.18,0.0],[1.1739,0.0315],[1.0223,0.1736],[0.984,0.1797],[0.9794,0.1457],[0.9774,0.1073],[0.972,0.0702],[0.9679,0.0373],[0.9746,0.0152],[0.9849,-0.0014],[0.9926,-0.0086],[1.0,-0.0152],[1.0074,-0.0281],[1.0078,-0.0325],[1.0054,-0.0318],[1.0017,-0.0232],[1.0085,0.0]],"roll":[[1.0953,0.0],[1.0724,-0.0189],[1.0451,-0.0423],[1.0171,-0.0627],[0.9948,-0.0831],[0.9784,-0.0919],[0.9821,-0.0832],[0.9845,-0.0732],[0.9912,-0.0646],[0.9902,-0.058],[0.993,-0.0503],[0.9969,-0.0387],[1.0,-0.0338],[1.0002,-0.0259],[1.0053,-0.0158],[1.0059,-0.0077],[1.011,0.0]],"back":[[0.964,0.0],[0.9791,0.016],[1.0008,0.0397],[1.0108,0.0465],[1.0105,0.0545],[1.0041,0.0587],[1.0022,0.0677],[1.0,0.0724],[1.0022,0.0772],[0.9924,0.0741],[0.9863,0.0586],[0.9851,0.0389],[0.9869,0.0218],[0.9811,0.0013],[0.9797,-0.012],[1.001,-0.0093],[1.0296,0.0]],"spine":[[0.9974,0.0],[0.9959,-0.0235],[0.997,-0.0595],[0.9941,-0.0976],[0.9935,-0.1272],[0.9939,-0.1628],[0.9893,-0.2004],[0.9935,-0.2288],[1.0,-0.2408],[1.0074,-0.2384],[1.022,-0.2348],[1.0387,-0.2161],[1.0558,-0.1898],[1.0726,-0.1515],[1.091,-0.1013],[1.1118,-0.0459],[1.126,0.0]]},"tips":{"jab":[0.9594,0.9685,0.9837,1.0,1.0145,1.0253,1.0307,1.0311,1.0276,1.0209,1.0105,0.9957,0.9794,0.9655,0.9562,0.951,0.9485,0.948,0.9494,0.9539,0.9624,0.9764,0.9994,1.0329,1.0752,1.1257,1.1861,1.2543,1.27,1.27,1.27],"reach":[1.0608,1.0693,1.0781,1.0823,1.0825,1.0791,1.0699,1.0531,1.0289,1.0,0.9687,0.9378,0.9104,0.8881,0.8705,0.8586,0.8533,0.8543,0.8617,0.8752,0.894,0.9183,0.9455,0.9726,0.999,1.0242,1.0461,1.0609,1.0664,1.0653,1.0631],"cross":[0.9339,0.9385,0.947,0.9576,0.9697,0.9843,1.0,1.0124,1.0185,1.0188,1.0141,1.0052,0.9939,0.9821,0.9698,0.9587,0.9527,0.9534,0.9598,0.972,0.9908,1.0148,1.0407,1.0674,1.0945,1.1196,1.1414,1.1594,1.173,1.1826,1.1884],"boot":[1.27,1.27,1.27,1.27,1.27,1.27,1.27,1.27,1.27,1.27,1.27,1.2474,1.1542,1.0826,1.0321,1.0,0.9813,0.9711,0.9665,0.9653,0.9634,0.9582,0.9509,0.9424,0.9311,0.9147,0.8944,0.8731,0.8544,0.8423,0.8378],"roll":[0.9735,0.9713,0.968,0.9661,0.9692,0.9779,0.989,1.0,1.0097,1.0181,1.0255,1.031,1.0348,1.0377,1.0394,1.0417,1.0457,1.0491,1.0496,1.0464,1.039,1.0266,1.0097,0.9919,0.9773,0.967,0.9612,0.9603,0.9632,0.9672,0.9703]}};
// ink-end
function stroke(g,ps,r,w,ink,pair,slant=1,nib=null){
 const left=[],right=[];
 for(let i=0;i<ps.length;i++){
  let u=i*(w.length-1)/(ps.length-1),k=Math.floor(u),f=u-k;
  const v0=i/(ps.length-1),section=v0*pair.length;
  const pen=NIB.strokes[pair[Math.min(pair.length-1,Math.floor(section))]];
  const u0=16*Math.min(1,section-Math.min(pair.length-1,Math.floor(section))),j=Math.floor(u0),a=u0-j;
  const [press,offset]=mix(pen[j],pen[Math.min(16,j+1)],a);
  const cue=w[k]+((w[k+1]??w[k])-w[k])*(f*f*(3-2*f));
  const weight=cap(Math.min(i,ps.length-i-1)/3);
  const width=r*(1+weight*(cue*.24+press*.76-1)),bend=r*offset*slant*weight;
  const v=dir(ps[Math.max(0,i-1)],ps[Math.min(ps.length-1,i+1)]);
  left.push(put(ps[i],v,0,bend+width));right.push(put(ps[i],v,0,bend-width));
 }
 g.beginPath();g.fillStyle=ink;
 for(const p of left)g.lineTo(...p);
 for(let i=right.length-1;i>=0;i--)g.lineTo(...right[i]);
 g.closePath();g.fill();
 dot(g,ps[0],r,ink);
 const end=ps.at(-1);
 if(!nib){dot(g,end,r,ink);return}
 const endPen=NIB.tips[nib],d=dir(ps.at(-3),end);
 g.beginPath();g.moveTo(...put(end,d,-r*.41));
 endPen.forEach((z,h)=>{
   const phi=(h/(endPen.length-1)-.5)*Math.PI;
   g.lineTo(...put(end,d,Math.cos(phi)*(1+(z-1)*.72)*r,slant*Math.sin(phi)*(1+Math.cos(phi)*(z-1)*.45)*r));
 });
 g.closePath();g.fill();dot(g,put(end,d,-r*.17),r*.835,ink);
}
function body(g,q,n=0,bones=false,ghost=false,plant=false,lower=false){
 const cue=timing(q,n);
 if(!cue)return studyBody(g,q,n,bones,ghost,plant);
 const [,spine,arms,legs]=cue,[s,h,e,w,b,d,p,k,a,j,c,o,i]=q;
 const side=n?-1:1,col=n?'#003528':'#fb0a0b',far=col;
 function limb(x,y,z,len,r,active,c){
  const u=dir(x,y),v=dir(y,z),mid=unit([u[0]+v[0],u[1]+v[1]]);
  const cross=u[0]*v[1]-u[1]*v[0],align=cap((u[0]*v[0]+u[1]*v[1]+1)/2);
  // Preserve a loaded corner. Bring the tangents together as the chain opens.
  // A planted knee is angular. The unweighted shin draws through a longer tangent.
  const load=len>30&&z[1]<=.05?1:0;
  const drive=cap((align-.75)*4)*(1-active);
  const curve=cap(active+(.18-load*.31)*(1-drive));
  const legStroke=len>30;
  let bridge=cap(.025+align**4*(legStroke?.67:.74)+curve*(legStroke?.036:.074)-load*.08);
  const m0=unit(mix(u,mid,bridge)),m1=unit(mix(v,mid,bridge));
  let bow=-cross*curve*len*(.037+.08*align)*(legStroke?(load?.31:.54):.81);
  let reach=len*(.112+curve*.13);
  const ps=[];
  bez(ps,x,put(x,u,len*.4,bow),put(y,m0,-reach),y);
  bez(ps,y,put(y,m1,reach),put(z,v,-len*.4,bow*.58),z);
  const taper=len<30?[1.06,1.02+.044*drive,.985,.935,.95,1.048,.99,.89,1]:
                    [1.084,1.075,1.01,.951,.938,1.033+load*.032,1.01,.898,1];
  const leg=len>30;
  const pick=leg?(load?'stand':drive>.35?'boot':'whip'):(drive>.42?(z===w?'reach':'cross'):align>.58?'jab':'roll');
  const first=leg?(align>.74?'back':load?'lunge':'knee'):(drive>.5?'cross':'jab');
  stroke(g,ps,r,taper,c,[first,pick],cross>0?1:-1,leg?'boot':pick);

  if(align<.97)dot(g,y,r*(legStroke?.984:.975),c);
 }
 g.save();
 limb(p,j,c,36.8,6.45,legs,far);
 if(plant)line(g,c,i,11.3,far);
 if(!lower)limb(s,b,d,23.4,6.26,arms,far);
 limb(p,k,a,36.8,6.45,legs,col);
 if(lower){
   if(bones){
    for(const [u,v] of seg.slice(6,10))line(g,q[u],q[v],1.15,n?'#81f9ef':'#571924');
    for(const pt of q.slice(6,11))dot(g,pt,1.75,'#ffef9c');
   }
   g.restore();return;
 }
 const axis=dir(p,s),sp=[];
 bez(sp,p,put(p,axis,13,side*spine*.94),put(s,axis,-15,side*spine*.96),s,18);
 stroke(g,sp,6.7,[1.09,1.048,.955,.97,1.06,1.116,1.055],col,["spine"],side);
 line(g,s,h,13.2,col);limb(s,e,w,23.4,6.26,arms,col);
 dot(g,h,18.75,col);
 if(bones){
  for(const [u,v] of seg.slice(0,10))line(g,q[u],q[v],1.15,n?'#81f9ef':'#571924');
  for(const pt of q.slice(0,11))dot(g,pt,1.75,'#ffef9c');
 }
 g.restore();
}

function test(q){return Math.max(...seg.map(([a,b,r])=>Math.abs(Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1])-r)))}
// Stage blocking unit is 1/5 of the source study grid. Compact model applies uniformly to both cast members.
const physical=q=>q.map(p=>p.map(x=>x*4));
const dims=Object.freeze({headDiameter:150,neck:62.4,torso:168,upper:93.6,lower:93.6,thigh:147.2,shin:147.2,armWidth:48.4,legWidth:52.8,backWidth:56.1});
return {draw:body,test,seg,dot,line,mix,dims,physical}
})();
