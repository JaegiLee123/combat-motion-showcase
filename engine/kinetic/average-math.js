// Same small geometry primitives as silver-motion without eagerly building the entire animal library.
const {hypot,cos,sin,sqrt,max,min,PI,abs,atan2,acos}=Math;
export const R=PI/180,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,
 add=([x,y],u,v)=>[x+u,y+v],blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],
 length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),ease=u=>clamp(u)**2*(3-2*clamp(u)),
 ramp=(t,a,b)=>ease((t-a)/(b-a)),win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const mod=(n,k)=>((n%k)+k)%k;
export function curve(f,keys){
 let i=1;while(i<keys.length&&f>keys[i][0])i++;
 if(i===keys.length)return keys[i-1][1];
 const [a,v,s=0]=keys[i-1],[b,w,t=0]=keys[i],h=b-a,u=clamp((f-a)/h);
 return mix(v,w,ease(u))+h*u*(1-u)*(s*(1-u)-t*u);
}
// An explicit side fixes the bending half-plane even as a limb passes the vertical.
export function chain(p,q,a,b,sign,limit=137){
 const x=q[0]-p[0],y=q[1]-p[1],n=clamp(hypot(x,y),sqrt(a*a+b*b+2*a*b*cos(limit*R)),a+b-.012);
 const r=atan2(y,x),bend=acos(clamp((n*n+a*a-b*b)/(2*n*a),-1,1));
 return [p,add(p,a*cos(r-sign*bend),a*sin(r-sign*bend)),add(p,n*cos(r),n*sin(r))];
}
export function drawing(seq,t){
 let i=0;while(i<seq.length-1&&seq[i+1][0]<t)i++;
 let a=seq[i],b=seq[i+1];if(!b)return a.slice(1);
 return a.slice(1).map((v,k)=>{
   const slope=(p,q)=>p&&q?(q[k+1]-p[k+1])/(q[0]-p[0]):0;
   const tangent=(s,t)=>s*t<=0?0:2*s*t/(s+t);
   const s=slope(a,b);
   return curve(t,[[a[0],v,tangent(slope(seq[i-1],a),s)],[b[0],b[k+1],tangent(s,slope(b,seq[i+2]))]]);
 });
}
