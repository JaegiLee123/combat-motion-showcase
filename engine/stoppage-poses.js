import {clamp, dist, KNUCKLE, local, MAT_Y, torsoPoint} from './build.js?v=20261219_224021_gemini';

const ease=n=>{const t=clamp(n,0,1); return t*t*(3-2*t);};
const between=(n,a,b)=>ease((n-a)/(b-a));
const lerp=(a,b,t)=>a+(b-a)*t;

const footEdge=[[-4.4,-4.8],[-2.8,-6.2],[-.6,-6.1],[1.1,-4.7],[5.6,-1.1],
    [9.4,.5],[9,1.7],[7,2.6],[3.4,2.9],[-3.7,2.8],[-5,1.7],[-5.1,-.2]];
function foot(p,j,x,pitch,floor=MAT_Y) {
    const rot=local([0,0],p.d,pitch), width=p.size.foot*(j?.93:1);
    const depth=Math.max(...footEdge.map(([u,v])=>rot(u*width,v)[1]));
    const sole=(u,v)=>{const [dx,dy]=rot(u*width,v); return [x+dx,floor-depth+dy];};
    p.soles[j]=sole;
    p.feet[j]=sole(0,0); p.ankles[j]=sole(-1.45,-4.9);
}

function trunk(idle,hx,hy,pelvis,lean,headAngle) {
    const p={...idle,hip:[hx,hy],pelvis,lean,angle:headAngle,matContact:1,
        grip:.14,glove:1,squash:0,drive:0,hurt:1,expression:1,handDrive:[0,0],
        elbows:[],hands:[],fists:[],fistAngles:[],knees:[],ankles:[],feet:[],soles:[]};
    const s=p.size;
    p.belt=local(p.hip,p.d,pelvis);
    p.roots=[p.belt(2.8*s.hip,1),p.belt(-3.6*s.hip,1)];
    p.shoulders=[torsoPoint(p,-5,-21),torsoPoint(p,5,-20)];
    p.head=local(p.hip,p.d,lean)(1.2,-34*s.torso);
    p.home=p.hip;
    return p;
}

function arm(p,j,wrist,angle,preferredElbow,fixedSign=0) {
    const start=p.shoulders[j], len=Math.max(.01,dist(start,wrist));
    const upper=15.1*p.size.arm, lower=15.7*p.size.arm;
    const along=clamp((upper*upper-lower*lower+len*len)/(2*len),0,upper);
    const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
    const ux=(wrist[0]-start[0])/len, uy=(wrist[1]-start[1])/len;
    const bendAt=sign=>[start[0]+ux*along-uy*bend*sign,start[1]+uy*along+ux*bend*sign];
    if (fixedSign) {
        p.elbows[j]=bendAt(fixedSign);
    } else {
        const options=[bendAt(1),bendAt(-1)];
        const error=v=>dist(v,preferredElbow)+Math.max(0,v[1]-MAT_Y+4)*7;
        p.elbows[j]=error(options[0])<=error(options[1])?options[0]:options[1];
    }
    p.hands[j]=wrist; p.fistAngles[j]=angle;
    p.fists[j]=local(wrist,p.d,angle)(KNUCKLE*(j?.9:1),0);
}

function tuck(idle,anchor,time) {
    const s=idle.size,d=idle.d, l=s.leg;
    const settle=between(time,.16,.70), breath=Math.sin(Math.max(0,time-.62)*4.6);
    const hx=anchor+lerp(-2,0,settle)*d, hy=MAT_Y-(27-3*settle)*l-1;
    const p=trunk(idle,hx,hy,6,18+5*settle+1.6*breath,25+5*settle+1.7*breath);
    const x=n=>anchor+n*d*l;
    p.knees=[[x(22),MAT_Y-25*l],[x(-7),MAT_Y-3.3*s.thigh]];
    foot(p,0,x(23),0);
    foot(p,1,x(-27),168,MAT_Y-.6);
    arm(p,0,[x(17),p.knees[0][1]-5],36,[x(2),hy+1]);
    arm(p,1,[hx+5*d,hy-8],-30,[hx+16*d,hy-4]);
    p.floorContacts=[[x(25),7],[x(-8),5],[x(-22),6]];
    return p;
}

function knockout(idle,anchor,time,alreadyDown) {
    const d=idle.d, s=idle.size, drop=alreadyDown?1:between(time,.08,.56);
    const settle=alreadyDown?1:between(time,.42,.72);
    // Director-approved KO_01_BROKEN_SPRING_SUPINE geometry (standing-start fall, grounded arms, 0 spiky elbow, 0 floating glove!)
    const hx=anchor-14*d*drop, hy=MAT_Y-lerp(36.0,12.0,drop)*s.leg;
    const p=trunk(idle,hx,hy,lerp(-6,-68,drop),lerp(-10,-87,drop),lerp(-14,-96,drop));
    const x=n=>hx+n*d*s.leg;
    p.head[1]=lerp(p.head[1],MAT_Y-12.4*s.head,settle);
    p.shoulders=[
        [p.shoulders[0][0],Math.min(p.shoulders[0][1],MAT_Y-6.0)],
        [p.shoulders[1][0],Math.max(p.shoulders[1][1],MAT_Y-15.0)],
    ];
    p.knees=[[x(15.5),MAT_Y-lerp(24,18.2,drop)*s.leg],[x(22.0),MAT_Y-lerp(22,7.8,drop)*s.leg]];
    foot(p,0,x(lerp(14,24.0,drop)),lerp(0,-6,drop));
    foot(p,1,x(lerp(6,39.5,drop)),lerp(0,-50,drop),MAT_Y-.3);
    const near=[p.shoulders[0][0]+d*20*s.arm,lerp(p.shoulders[0][1]+10,MAT_Y-8.5,settle)];
    const far=[p.shoulders[1][0]+d*21*s.arm,lerp(p.shoulders[1][1]+6,MAT_Y-17.5,settle)];
    arm(p,0,near,lerp(-8,-14,settle),[p.shoulders[0][0]+d*7*s.arm,MAT_Y-3.2]);
    arm(p,1,far,lerp(-10,-8,settle),[p.shoulders[1][0]+d*6*s.arm,MAT_Y-13.0]);
    p.floorContacts=[[x(38),5],[hx,9],[p.head[0],9*settle],[near[0],4*settle]];
    p.expression=(alreadyDown||drop>=0.45)?'unconscious':'hurt';
    p.koPresetId='KO_01_BROKEN_SPRING_SUPINE';
    p.koPresetApproved=true;
    p.koSettled=alreadyDown||(drop>=0.98&&settle>=0.98);
    p.koBouncing=false;
    return p;
}

function crawl(idle,anchor,time) {
    const s=idle.size,d=idle.d;
    const stepLength=12.5*s.arm, clock=clamp((time-.70)/.72,0,3);
    const step=Math.min(2,Math.floor(clock)), phase=clock-step;
    const pull=between(phase,.30,.94), drag=between(phase,.44,1);
    const progress=step+pull, stepX=anchor+d*step*stepLength;
    const hx=anchor+d*stepLength*progress;
    const exhale=Math.sin(Math.PI*pull), sink=between(time,.24,.71);
    const p=trunk(idle,hx,MAT_Y-(lerp(19,11.7,sink)+2.4*exhale)*s.leg,
        44+14*sink,62+6*sink-4*exhale,25-4*exhale);
    const x=n=>hx+n*d*s.leg;
    const lag=(pull-drag)*stepLength;
    p.knees=[[x(-21)-d*lag,MAT_Y-5.0*s.thigh],[x(3),MAT_Y-3.1*s.thigh]];
    foot(p,0,x(-39)-d*lag,165);
    foot(p,1,x(-18),152,MAT_Y-.7);
    p.floorContacts=[[x(-36)-d*lag,7],[x(3),4]];
    for (let j=0;j<2;j++) {
        const gripping=j===step%2, reach=between(phase,0,.58);
        const gripDistance=47*s.arm;
        const ahead=gripping?gripDistance:gripDistance-stepLength+2*stepLength*reach;
        const lift=gripping?0:Math.sin(Math.PI*reach)*7;
        const wrist=[stepX+d*ahead,MAT_Y-6.2-lift-(j?.65:0)];
        arm(p,j,wrist,gripping?31:29+7*Math.sin(Math.PI*reach),[hx+17*d,MAT_Y-15-lift],d);
        if (lift<1.5) p.floorContacts.push([wrist[0]+d*3,4-lift]);
    }
    return p;
}

export function stoppedFighter(idle,part,anchor,time,alreadyDown=false) {
    const p=part==='body'?tuck(idle,anchor,time):part==='legs'?crawl(idle,anchor,time):
        knockout(idle,anchor,time,alreadyDown);
    p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
    return p;
}
