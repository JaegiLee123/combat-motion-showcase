// Native helmet tiles and kit from the supplied blue-corner character.
import {batPoint,batAxis} from './ohtani-motion.js?v=20261219_224021_gemini';
// Portrait and gameplay share exactly the same facial acting. Reuse the original
// eyes and lips independently. Keep the head contour stable on a blink.
export function faceLibrary(sheet) {
  const cache=new Map();
  return function face(id){
    if(cache.has(id))return cache.get(id);
    const c=document.createElement('canvas');c.width=96;c.height=104;const x=c.getContext('2d');
    x.imageSmoothingEnabled=false;
    const patch=(col,a,b,w,h,u=a,v=b)=>x.drawImage(sheet,96*col+a,208+b,w,h,u,v,w,h);
    const front=id.startsWith('front');
    const base=front?1:5;
    patch(base,0,0,96,104);
    if(id==='calm'){
      // Let the lower lip relax without changing the helmet, eyes or cheek line.
      x.fillStyle='#fcbb89';x.fillRect(55,69,11,4);
      x.fillStyle='#813d20';x.fillRect(55,71,11,1);
      x.fillStyle='#b56848';x.fillRect(58,73,6,1);
    }
    if(id==='soft'||id==='smile')patch(0,50,67,21,10);
    // Every shifted expression owns the lower eyelid and the first row
    // of cheek below it. Leaving even a single original sclera row behind
    // reads as a second eye when the face tilts during the follow-through.
    if(id==='focus'||id==='smile'){
      patch(5,43,50,16,10,43,49);patch(5,62,50,10,10,62,49);
    }
    if(id==='smile'){
      x.fillStyle='#7d3319';x.fillRect(55,72,11,2);x.fillStyle='#ffebcd';x.fillRect(55,71,11,2);
    }
    if(id==='focus'){
      x.fillStyle='#4c2016';x.fillRect(57,70,8,1);
    }
    if(id==='smirk')patch(0,52,68,17,9);
    if(id==='blink'||id==='soft')patch(4,42,51,31,7);
    if(id==='surprise'){
      // Open the eye by one row, raise its brow and replace both full
      // sockets down to the cheek. The lower lid is sampled only once.
      patch(5,42,49,30,7,42,47);
      patch(5,42,55,30,5,42,54);
      patch(4,53,66,16,12);
    }
    if(id==='drive')patch(4,53,67,16,11);
    if(id==='breath'){patch(4,42,48,31,10);patch(4,53,67,16,11);}
    if(id==='grit'){
      patch(0,52,68,17,9);
      x.fillStyle='#722d1f';x.fillRect(54,70,13,1);x.fillRect(54,73,13,1);
      x.fillStyle='#ffead0';x.fillRect(55,71,11,2);
      x.fillStyle='#ce9474';x.fillRect(60,72,1,1);x.fillRect(64,72,1,1);
    }
    if(front){
      // Match the profile's graphic eyebrow weight on a front turn.
      for(const side of [-1,1]){
        const b=side<0?41:60;
        x.fillStyle='#542311';x.fillRect(b-5,49,10,2);x.fillRect(b-4-side*2,50,8,2);
        if(id==='front'){
          x.fillStyle='#33180e';x.fillRect(b-5,53,10,3);
          x.fillStyle='#fff4df';x.fillRect(b-4,54,8,2);
          x.fillStyle='#231817';x.fillRect(b-2,53,3,3);
        }
      }
      x.fillStyle='#85351d';x.fillRect(44,68,13,4);x.fillRect(46,72,9,1);
      x.fillStyle='#ffdfba';x.fillRect(45,68,11,2);
    }
    if(id==='frontBlink'||id==='frontJoy'){
      for(const [a,b] of [[41,54],[60,54]]){
        x.drawImage(c,a-6,b+4,12,1,a-6,b-3,12,6);
        x.fillStyle='#7a412d';
        const h=id==='frontJoy'?1:-1;
        for(let i=-5;i<5;i++)x.fillRect(a+i,b+Math.round(h*(i+.5)**2/12)-1,1,2);
      }
      if(id==='frontJoy'){
        x.fillStyle='#883722';x.fillRect(44,72,13,2);
        x.fillStyle='#ffdac0';x.fillRect(45,71,11,2);
      }
    }
    cache.set(id,c);return c;
  };
}

function path(c,points,fill,stroke,w=1) {
  c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
  c.closePath();
  if(stroke){c.lineJoin='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  c.fillStyle=fill;c.fill();
}

// The same axis drives the aluminum, both tape seams, the knob, the spark
// attachment, and every trail sample. No independent animated bat transform.
export function metal(c,p){
  const [vx,vy,vz]=p.axis;
  const a=Math.atan2(vy,vx),q=Math.hypot(vx,vy);
  const r=(1+.16*Math.max(vz,0))*(1+(p.boost||0)*.30);
  c.save();c.translate(p.hub[0],p.hub[1]);c.rotate(a);
  const wrap=(points,f,s,w)=>path(c,points.map(([x,y])=>[q*(x>8?8+(x-8)*1.12:x),r*y]),f,s,w);
  wrap([[-9.3,-1],[-8,-1.35],[2,-.93],[13,-1.2],[27,-2.05],[36.8,-2.14],[37.7,-1.6],
        [37.7,1.6],[36.8,2.14],[27,2.05],[13,1.2],[2,1],[-8,1.35],[-9.3,1]],'#495d7b','#09142a',1.65);
  wrap([[-8.4,-1.15],[9,-1],[9,1],[-8.4,1.15]],'#152439');
  wrap([[-9.4,-1.8],[-8.2,-1.8],[-8.2,1.8],[-9.4,1.8]],'#7499b6','#091126',.8);
  if(!p.loose){
    // A narrow rim on the grip shows where the dark tape meets the glove.
    wrap([[-8,-1.13],[8.9,-.97],[8.9,-.39],[-8,-.47]],'#83acc5');
    for(let j=3.8;j<8;j+=1.9)wrap([[j,-.93],[j+.64,-.93],[j+1.5,.86],[j+.79,.86]],'#496d8c');
    wrap([[-9.2,-1.45],[-8.45,-1.48],[-8.45,.57],[-9.2,.57]],'#b0d1e4');
  }
  if(p.loose){
    // Expose the tape and ferrule when the gloves let go in dark scenes.
    wrap([[-9.45,-1.8],[-8,-1.8],[-8,1.72],[-9.45,1.72]],'#b0cee2');
    wrap([[-8,-1.05],[9,-1.01],[9,.98],[-8,1.05]],'#425879');
    for(let j=-7;j<8;j+=2.6)wrap([[j,-1],[j+.8,-1],[j+1.72,.97],[j+.94,.97]],'#7d9db9');
    wrap([[-8,-1.3],[9,-1.2],[9,-.73],[-8,-.61]],'#b4dcf3');
  }
  wrap([[8,-1.06],[24,-1.92],[36.2,-2],[36.2,.55],[24,.42],[8,.16]],'#95b4cf');
  wrap([[9,-.69],[28,-1.71],[36,-1.65],[36,-.74],[27,-.82]],'#efffff');
  wrap([[29,1.1],[36,1],[36,1.7],[29,1.6]],'#6486aa');
  wrap([[8,-1.15],[9.4,-1.12],[9.4,1.14],[8,1.12]],'#47d9ff');
  wrap([[34.6,-1.93],[35.25,-1.96],[35.25,1.98],[34.6,1.98]],'#307cba');
  if(q<.8){
    c.fillStyle=vz>0?'#47789c':'#1b283e';
    c.beginPath();c.ellipse(q*41.04,0,2.06*Math.abs(vz),2.05*r,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#102038';c.lineWidth=.64;c.stroke();
  }
  c.restore();
}

function glove(c,p,i) {
  const [a,b]=p.hands[i],ang=Math.atan2(p.axis[1],p.axis[0]);
  c.save();c.translate(a,b);c.rotate(ang);
  c.scale((.61+.39*Math.hypot(...p.axis.slice(0,2)))*(1+.1*p.boost),(i?-.94:1)*(1+.12*p.boost));
  const ink='#0c1329';
  path(c,[[-4,-1.9],[-2.8,-4],[.7,-4.6],[3.2,-3.2],[3.7,-.8],[3.5,2.3],[2,3.7],[-1.3,4.1],[-3.7,2.7]],i?'#155477':'#18688b',ink,1.35);
  path(c,[[-3.2,-2.1],[-2.1,-3.26],[.5,-3.9],[2.9,-2.6],[2.65,-.1],[1.7,1.5],[-1.8,1.4],[-3.2,.5]],i?'#328aaa':'#3baec1');
  path(c,[[-2.6,-2.5],[-.45,-3.65],[1.6,-3],[2.5,-1.8],[.1,-2],[-1.9,-1.5]],'#9ee5ed');
  path(c,[[-3,1.9],[-1.1,1.05],[1.2,1.4],[2.2,2.1],[1.5,3.4],[-.2,3.6],[-2.1,3]],'#3389a3',ink,.65);
  c.fillStyle='#c5fff8';c.fillRect(-2.3,1.8,2,.7);
  c.fillStyle='#204e73';c.fillRect(.8,-.9,.5,1.9);c.fillRect(-1.15,-.72,.5,1.65);
  c.restore();
}


// Reconstruct the bat axis from the live hand positions after any role mirror,
// stage motion or camera-space transform. Depth is the third rig coordinate.
export function drawOhtani(c,p,look,pass,F,D,bounds){
  const m=p.ohtani, grips=p.hands;
  const hub=batPoint(p,0);
  const axis=m.pitch?[p.d,0,0]:batAxis(p);
  const prop={hands:grips,hub,axis,boost:m.boost||0};
  const bat=!m.pitch&&!p.batHidden&&!look.batHidden;
  const rear=m.z[0]>m.z[1]?1:0;
  const cover=m.behind&&!m.pitch;
  function hand(i){
    if(m.pitch||(!i&&m.offHand)){
      const a=p.fistAngles[i]*Math.PI/180;
      const b=Math.atan2(axis[1],axis[0]),u=m.pitch?1:m.offHand;
      const diff=Math.atan2(Math.sin(a-b),Math.cos(a-b));
      const turn=b+u*diff;
      glove(c,{...prop,axis:m.pitch?[p.d*Math.cos(a),Math.sin(a),0]:[Math.cos(turn),Math.sin(turn),0]},i);
    }else glove(c,prop,i);
  }
  // A free glove travels with its forearm, including the entire pass
  // behind the rib cage. Only a shared handle needs a separate grip pass.
  const free=m.pitch;
  function drawHands(){if(free)hand(p.frontArm);else{hand(rear);hand(1-rear)}}
  function farForearm(){
    pass(D.farForearm);
    if(free)hand(1-p.frontArm);
  }
  if(bat&&cover&&!m.across)metal(c,prop);
  pass(F.nearLeg|F.farLeg);
  if(m.farBack)pass(D.farUpperArm);
  if(m.foreBack)farForearm();
  pass(F.body);
  if(!m.farBack)pass(D.farUpperArm);
  if(!m.foreBack)farForearm();
  const oneHand=bat&&m.offHand>.7&&p.frontArm===0;
  if(oneHand){metal(c,prop);hand(1)}
  pass(D.nearUpperArm);
  if(cover){
    pass(D.nearForearm);
    if(bat&&m.across)metal(c,prop);
    drawHands();
  }
  pass(F.head);
  if(!cover){
    pass(D.nearForearm);
    if(!oneHand&&bat)metal(c,prop);
    if(oneHand)hand(0);else drawHands();
  }
  if(bounds){
    const include=([x,y],r)=>{
      bounds.left=Math.min(bounds.left,x-r);bounds.right=Math.max(bounds.right,x+r);
      bounds.top=Math.min(bounds.top,y-r);bounds.bottom=Math.max(bounds.bottom,y+r);
    };
    for(const pt of grips)include(pt,5.5);
    if(bat){include(batPoint(p,37.7),3.5);include(batPoint(p,-9.4),2.5);}
  }
}
