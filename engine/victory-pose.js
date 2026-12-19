import {clamp,dist,KNUCKLE,local,mix,torsoPoint} from './build.js?v=20261219_224021_gemini';

const radians=Math.PI/180;
const ease=(time,from,to)=>{
    const t=clamp((time-from)/(to-from),0,1);
    return t*t*(3-2*t);
};
const turn=(from,to,amount)=>from+((to-from+540)%360-180)*amount;
const bearing=(from,to,d)=>Math.atan2(to[1]-from[1],d*(to[0]-from[0]))/radians;
const extend=(from,d,angle,length)=>local(from,d,angle)(length,0);

export function victoryPose(p,ready,time) {
    const t=time-.48;
    if (t<=0) return p;
    const d=p.d;
    const out={...p,shoulders:p.shoulders.map(v=>v.slice()),elbows:[],hands:[],fists:[],fistAngles:[],
        handDrive:[0,0],drive:0,glove:1,grip:0};
    const open=ease(t,0,.58);
    out.lean=turn(p.lean,-6,open);
    out.angle=turn(p.angle,-6,open);
    const crown=local(p.hip,d,-6)(0,-34*p.size.torso);
    out.head=mix(p.head,crown,open);
    out.chin=local(out.head,d,out.angle)(13*p.size.head,5*p.size.head);
    const sockets=[torsoPoint(out,-6,-21),torsoPoint(out,8,-23)];
    out.shoulders=p.shoulders.map((joint,j)=>mix(joint,sockets[j],open));
    // Keep frontArm=0 so the raised overhead victory arm (j===1, far shoulder) ALWAYS renders BEHIND the head & torso
    // (0px arm-over-face occlusion!), while the relaxed near arm (j===0) rests cleanly in front at the hip.
    out.frontArm=0;
    out.farArmBehindLegs=false;
    for (let j=0;j<2;j++) {
        const shoulder=ready.shoulders[j], elbow=ready.elbows[j], wrist=ready.hands[j];
        const upperStart=bearing(shoulder,elbow,d), lowerStart=bearing(elbow,wrist,d);
        const upperLength=dist(shoulder,elbow), lowerLength=dist(elbow,wrist);
        let upper,lower,glove;
        if (j===1) {
            // Curl elbow cleanly out in front first, then pump straight overhead BEHIND the head with proud clear fist silhouette!
            const tuck=ease(t,0,.28), lift=ease(t,.18,.68), settle=ease(t,.60,.96);
            upper=turn(upperStart,42,tuck);
            upper=turn(upper,-82,lift);
            upper=turn(upper,-78,settle);
            lower=turn(lowerStart,-76,ease(t,0,.32));
            lower=turn(lower,-88,ease(t,.30,.94));
            glove=turn(ready.fistAngles[j],-78,ease(t,0,.36));
            glove=turn(glove,-88,ease(t,.36,1.0));
        } else {
            upper=turn(upperStart,104,ease(t,.03,.61));
            lower=turn(lowerStart,83,ease(t,.15,.77));
            glove=turn(ready.fistAngles[j],82,ease(t,.20,.85));
        }
        out.elbows[j]=extend(out.shoulders[j],d,upper,upperLength);
        out.hands[j]=extend(out.elbows[j],d,lower,lowerLength);
        out.fistAngles[j]=glove;
        out.fists[j]=extend(out.hands[j],d,glove,KNUCKLE*(j?.90:1));
    }
    return out;
}
