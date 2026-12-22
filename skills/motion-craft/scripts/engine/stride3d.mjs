// Bake travel into ordinary, seekable model tracks. +Z is forward in actor space.
// The root moves at constant speed so a prop can share the same translation.
const degrees=180/Math.PI, segment=.36, rest=.77, sole=.16;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const bend=Math.acos((rest-sole)/(2*segment))*degrees;
const track=value=>[[0,value]];
const leg=()=>({hip:track(-bend),knee:track(2*bend),ankle:track(-bend),arm:track(-12),elbow:track(-24)});
const nearest=(from,to)=>from+((to-from)%360+540)%360-180;

export function stride3D(at,yaw,moves) {
  if(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite)||!Number.isFinite(yaw)||!Array.isArray(moves))
    throw new Error("stage3D: moves require a fixed starting position and yaw");
  let [x,y,z]=at, facing=yaw, last=0;
  const X=track(x), Z=track(z), turn=track(yaw), height=track(rest), lean=track(0);
  const legs={[-1]:leg(),1:leg()}, sounds=[];
  for(const {start,end,to,gait="walk",face=yaw} of moves){
    if(!Array.isArray(to)||to.length!==2||![start,end,face,...to].every(Number.isFinite)||
      start<last||end<=start||!["walk","run"].includes(gait)) throw new Error("stage3D: invalid or overlapping move");
    const [nx,nz]=to, distance=Math.hypot(nx-x,nz-z), run=gait==="run";
    if(!distance || distance>100) throw new Error("stage3D: invalid travel distance");
    const heading=nearest(facing,Math.atan2(nx-x,nz-z)*degrees);
    // Share the gap with the previous turn. A move starting at zero faces its path immediately.
    const pivot=Math.min(.24,(start-last)/2);
    if(last>0) turn.push([last,facing,pivot]);
    turn.push([start-pivot,heading,pivot]);
    facing=nearest(heading,face);
    X.push([start,nx,end-start,"linear"]);
    Z.push([start,nz,end-start,"linear"]);
    x=nx; z=nz; last=end;
    const steps=Math.ceil(distance/(run?.8:.52)), length=distance/steps;
    const beat=(end-start)/steps, span=run?.75:.5;
    // Each swing is centred on an integer beat. Wider windows overlap in a run,
    // giving a flight phase. During stance, the ankle stays at a fixed world point.
    for(let k=0;k<=steps;k++)
      sounds.push({at:start+Math.min(steps,k+span)*beat,name:"step",gain:(run?.43:.29)*(k%2?.88:1)});
    const slices=16, dt=beat/slices;
    for(let i=1;i<=steps*slices;i++){
      const p=i/slices, time=start+(i-1)*dt;
      const key=(a,v)=>a.push([time,v,dt,"linear"]);
      const env=smooth(clamp(Math.min(p,steps-p)*2));
      const wave=Math.cos(Math.PI*p);
      const h=rest+env*(run ? -.079+.148*wave*wave : -.058*wave*wave);
      key(height,h); key(lean,env*(run?12:4));
      for(const side of [-1,1]){
        const k=2*Math.round((p-(side===1?0:1))/2)+(side===1?0:1);
        const a=Math.max(0,k-span), b=Math.min(steps,k+span);
        const u=clamp((p-a)/(b-a)), arc=Math.sin(u*Math.PI)**2;
        const from=Math.max(0,k-1), to=Math.min(steps,k+1);
        const forward=(from+(to-from)*smooth(u)-p)*length;
        const down=h-sole-(run?.33:.17)*arc;
        // Two equal links in the sagittal plane. Counter-rotate the shoe to keep the sole level.
        const half=Math.acos(clamp(Math.hypot(forward,down)/(2*segment)));
        const thigh=-Math.atan2(forward,down)-half;
        const l=legs[side];
        key(l.hip,thigh*degrees); key(l.knee,2*half*degrees); key(l.ankle,-(thigh+2*half)*degrees);
        key(l.arm,-12+env*((run?35:10)+side*(run?48:26)*Math.sin(Math.PI*p)));
        key(l.elbow,-24-env*(run?57:12));
      }
    }
  }
  turn.push([last,facing,.24]);
  return {at:[X,y,Z],yaw:turn,height,lean,legs,sounds,segment,sole};
}
