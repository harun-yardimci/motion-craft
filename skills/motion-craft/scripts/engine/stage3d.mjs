// Build ordinary model parts, bones and orbit tracks. No playback state or second clock.
const ink="#241D38", ivory="#FFF2CE";
const moods={
  // brow height, tilt, chin, head roll, upper arm, forearm
  neutral:   [0,0,3,0,32,42],
  curious:   [.04,8,4,10,20,84],
  calm:      [0,0,6,-3,18,39],
  surprised: [.09,6,-7,-6,72,45],
  sad:       [-.02,-22,16,7,6,8],
  angry:     [-.035,23,8,-4,33,55],
  happy:     [.025,-8,-4,5,58,30],
  excited:   [.05,-12,-9,-7,106,38],
};

function faceTracks(T, id, index) {
  const width=[[0,1]], height=[[0,1]], blink=[[0,1]];
  // Visemes use absolute scene time already. Seal explicitly across gaps and stops.
  for(const t of T.turns) if(t.speaker===id){
    for(const [i,phone] of t.visemes.entries()){
      const [start,end,jaw,w]=phone;
      const d=jaw ? Math.min(.035,(end-start)/3) : 0;
      width.push([start,w,d]);
      height.push([start,1+6*jaw,d]);
      if(!t.visemes[i+1] || t.visemes[i+1][0]>end+.001){
        width.push([end,1,.045]);
        height.push([end,1,0]);
      }
    }
  }
  for(let t=1.32+index*.81;t<T.end;t+=3.18+index*.29)
    blink.push([t,.08,.071],[t+.071,1,.092]);
  return {width,height,blink};
}

function actor(T, id, config, index, parts, bones) {
  const {kind="human",at,yaw=0,color="#258BC5",accent="#FFAB42",skin="#D7875B",hair="#462638",
    hat=false,look,tilt}=config;
  const animal=kind==="bear" || kind==="rabbit", robot=kind==="robot";
  if(!animal && !robot && kind!=="human") throw new Error("stage3D: unknown actor kind "+kind);
  const inward=Math.sign(yaw)||1;
  const cues=T.turns.map(v=>{
    const speaks=v.speaker===id;
    const mood=speaks ? v.emotion : v.reactions?.[id] ?? "calm";
    return {...v,speaks,mood,values:moods[mood]};
  });
  const gesture=(fn,delay=0)=>cues.map(v=>[v.start+delay,fn(v),Math.min(.28,(v.end-v.start)*.35)]);
  const bone=(name,parent,at,rot)=>{
    const key=id+"."+name;
    bones.push({id:key,parent,at,rot});
    return key;
  };
  const ball=(bone,at,scale,color,extra)=>parts.push({shape:"sphere",r:1,bone,at,scale,color,shine:.17,...extra});
  const root=bone("root",undefined,at??[0,0,0],[0,yaw,0]);
  const chest=bone("chest",root,[0,.65,0],[gesture(v=>v.speaks?3:0),0,gesture(v=>v.speaks?-inward*3:0)]);
  const nod=[];
  for(const v of cues){
    const a=v.values[2], len=v.end-v.start;
    nod.push([v.start,a,.22]);
    if(v.speaks && len>.65) nod.push([v.start+len*.36,a+6,.15],[v.start+len*.63,a,.18]);
  }
  const head=bone("head",chest,[0,1.61,0],[tilt??nod,look??gesture(v=>inward*(v.speaks?1:13)),gesture(v=>inward*v.values[3])]);
  const face=robot?ivory:skin;
  const {width,height,blink}=faceTracks(T,id,index);
  // Body, collar and two jointed arms. Feet stay on the floor as the torso leans.
  ball(root,[0,.019,0],[.79,.018,.54],"#313242",{opacity:.23});
  ball(chest,[0,.42,0],[.52,.67,.43],color);
  ball(chest,[0,.88,0],[.51,.135,.45],accent);
  ball(chest,[0,.45,.423],[.099,.099,.035],accent);
  ball(head,[0,0,0],[.80,.705,.672],face);
  if(robot){
    ball(head,[0,-.035,.394],[.71,.525,.366],ink);
    parts.push({shape:"cylinder",r:.035,h:.4,at:[0,.8,0],color:ink,bone:head});
    ball(head,[0,1,0],.128,accent);
  } else if(!animal){
    ball(head,[0,.31,-.17],[.836,.532,.68],hat?color:hair);
    if(hat){
      ball(head,[0,.389,.411],[.835,.091,.62],accent);
      ball(head,[0,.837,0],.083,accent);
    } else {
      for(let j=-3;j<=3;j++) ball(head,[j*.205,.55-.034*j*j,.337],[.234,.232,.238],hair);
    }
  }
  for(const s of [-1,1]){
    ball(root,[s*.26,.43,0],[.183,.345,.182],ink);
    ball(root,[s*.267,.163,.079],[.236,.162,.328],color);
    const active=v=>v.mood==="excited" || (s===inward && (v.speaks || v.mood==="surprised"));
    const arm=bone("arm"+s,chest,[s*.432,.79,0],[-13,0,gesture(v=>s*(active(v)?v.values[4]:13))]);
    const elbow=bone("elbow"+s,arm,[0,-.418,0],[gesture(v=>active(v)?-v.values[5]:-14,.04),0,0]);
    ball(arm,[0,-.19,0],[.158,.319,.16],color);
    ball(elbow,[0,-.13,0],[.15,.279,.15],color);
    ball(elbow,[0,-.303,0],[.16,.08,.16],accent);
    ball(elbow,[0,-.44,.02],[.165,.195,.17],face);
    if(animal){
      const long=kind==="rabbit";
      const ear=bone("ear"+s,head,[s*(long ? .36:.56),long ? .56:.463,-.067],[0,0,gesture(v=>-s*(v.mood==="surprised"?5:long?16:32))]);
      ball(ear,[0,long ? .27:.1,0],[.195,long ? .49:.216,.148],face);
      ball(ear,[0,long ? .29:.119,.086],[.115,long ? .335:.132,.08],"#FF957D");
    } else ball(head,[s*.758,0,0],robot?[.137,.27,.24]:[.135,.179,.14],robot?color:face);
    const front=robot ? .727 : .634;
    ball(head,[s*.268,.01,front],[.077,.114,.055],robot?accent:ink,{stretch:[1,blink,1]});
    if(!robot) ball(head,[s*.252,.051,front+.048],.021,ivory,{offset:[0,blink.map(([t,k,d])=>[t,.041*(k-1),d]),0],stretch:[1,blink,1]});
    const brow=bone("brow"+s,head,[s*.276,.197,front-.039],[0,0,gesture(v=>s*v.values[1])]);
    ball(brow,[0,0,0],[.133,.031,.043],robot?ivory:ink,{
      offset:[0,gesture(v=>v.values[0]+(v.mood==="curious" && s===inward ? .045 : 0)),0]});
    // Lift the corners on a smile and drop them on a frown, even while listening.
    const smile=v=>({happy:1,excited:1,calm:.48,sad:-.86,angry:-.6}[v.mood]??0);
    const corner=bone("lip"+s,head,[s*.104,-.253,robot ? .717 : .62],
      [0,s*12,gesture(v=>s*smile(v)*32)]);
    ball(corner,[s*.042,0,0],[.066,.015,.022],robot?accent:ink,{
      opacity:gesture(v=>v.speaks?0:1)});
    ball(head,[s*.426,-.14,front-.091],[.107,.052,.046],robot?color:"#FA846E",{rot:[0,s*29,0]});
  }
  if(!robot) ball(head,[0,-.104,.668],animal?[.083,.057,.06]:[.066,.065,.07],animal?ink:face);
  ball(head,[0,-.252,robot ? .72:.623],[.143,.017,.042],robot?accent:ink,{stretch:[width,height,1]});
}

// Each shot is [start, azimuth, elevation, distance, target, travel time].
// A zero travel time cuts. The actor and prop clocks continue across the cut.
export function stage3D(T,{actors,shots,parts=[],bones=[],title="",caption,sky="#FFCF83",floor="#EE9167",
  bar="#191B39",highlight="#FFDA71",backdrop=[],inserts=[]},W=1280,H=720){
  if(!T.turns?.length || !actors || !shots?.length) throw new Error("stage3D needs dialogue, actors and camera shots");
  for(const v of T.turns){
    for(const id of [v.speaker,...Object.keys(v.reactions??{})]){
      if(!Object.hasOwn(actors,id)) throw new Error("stage3D: missing actor "+id);
    }
  }
  for(const [i,shot] of shots.entries()){
    const [at,az,el,distance,target,travel=0]=shot;
    if(![at,az,el,distance,travel].every(Number.isFinite) || distance<=0 || travel<0 ||
        !Array.isArray(target) || target.length!==3 || !target.every(Number.isFinite) ||
        (i===0 ? at!==0 : at<shots[i-1][0])) throw new Error("stage3D: invalid shot "+(i+1));
  }
  for(const [i,[a,b]] of inserts.entries()){
    if(!Number.isFinite(a) || !Number.isFinite(b) || b<=a || a<(inserts[i-1]?.[1]??0))
      throw new Error("stage3D: insert ranges must be ordered and disjoint");
  }
  const cast=Object.entries(actors);
  const set=[...parts,{shape:"cylinder",at:[0,-.18,0],r:4.28,h:.36,color:floor,shine:.05},
    {shape:"cylinder",at:[0,-.38,0],r:4.23,h:.084,color:bar}];
  const geometry=[...set], joints=[...bones];
  cast.forEach(([id,config],i)=>actor(T,id,config,i,geometry,joints));
  const scale=Math.min(W/1280,H/720);
  const key=fn=>shots.map(row=>[row[0],fn(row),row[5]??0,"inOutSine"]);
  const orbit={azimuth:key(r=>r[1]),elevation:key(r=>r[2]),distance:key(r=>r[3]),
    target:[0,1,2].map(k=>key(r=>r[4][k]))};
  const label=(text,x,y,size,color,font="MKSans")=>({type:"text",x,y,size:size*scale,color,font,
    text,anchor:"middle",weight:800,fade:0});
  // Cut to a clean plate of the props. Both views use the same camera and time.
  const model={type:"model",x:W/2,y:H*.438,size:150*scale,orbit,fade:0,light:[-.38,.82,.83]};
  const views=[{...model,bones:joints,parts:geometry}];
  if(inserts.length){
    const visibility=initial=>[[0,initial],...inserts.flatMap(([a,b])=>[[a,1-initial,0],[b,initial,0]])];
    views[0].opacity=visibility(1);
    views.push({...model,bones,parts:set,opacity:visibility(0)});
  }
  return {bg:sky,look:"clean",scene:[...backdrop,...views,
    {type:"rect",x:0,y:0,w:W,h:78*scale,fill:bar,stroke:"none",fade:0},
    label(title,W/2,39*scale,36,highlight),
    {type:"rect",x:0,y:H-124*scale,w:W,h:124*scale,fill:bar,stroke:"none",fade:0},
    label(T.turns.map(v=>[v.start,v.speaker.toUpperCase()]),W/2,H-95*scale,23,highlight,"MKMono"),
    label(caption??T.turns.map(v=>[v.start,v.text]),W/2,H-46*scale,42,"#FFF8EB")]};
}
