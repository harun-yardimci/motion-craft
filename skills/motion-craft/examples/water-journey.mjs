// One possible path through the cycle. The gold marker follows water through each change of state.
const lines = ["Sunlight warmed the sea and water evaporated.", "As the vapour cooled, it condensed into a cloud.", "Wind carried the cloud towards a mountain.", "Rain fell on the slope.", "One drop joined a stream and returned to the sea."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"en",text:lines.join(" ")};
export function build(T,{font}) {
  const cues = lines.map((s,i)=>i ? T(s) : 0), [,cloud,wind,rain,flow] = cues;
  const ink = "#182D4A", cream = "#FFF7DB", sea = "#087BAE", gold = "#FFCA35";
  const path = (d,fill,extra) => ({type:"path",d,fill,fade:0,stroke:"none",...extra});
  const river = "M950 335Q901 378 955 396T879 443Q748 454 778 484T583 525L376 550";
  const scene = [
    {type:"circle",x:119,y:163,r:76,fill:gold,stroke:"none",fade:0},
    path("M318 558L830 279L1078 434L1280 217V619H318Z","#84B7A6"),
    path("M401 558L962 285L1420 569V655H401Z","#25766B"),
    path("M962 285L1119 572L1280 416V680H716Z","#195159"),
    path("M383 547Q664 441 949 478T1420 447V630H383Z","#74AD60"),
    path("M0 503Q211 485 624 519L686 630H0Z",sea),
    path(river,"none",{stroke:"#28B7D9",width:24}),
  ];
  for (let i=0; i<15; i++) {
    const x = 38+(i*173)%493, y = 527+(i*23)%69;
    scene.push(path(`M${x} ${y}q24 12 48 0`,"none",{stroke:"#8ADDDF",width:5,
      dyn:`return {tx:18*Math.sin(t*2+${i})}`}));
  }
  for (const x of [645,690,1084,1142,1211]) {
    const y = 452+x%49;
    scene.push(path(`M${x} ${y}v44`,"none",{stroke:ink,width:11}),
      path(`M${x} ${y-100}l-39 119h78Z`,"#154A4E"));
  }
  const tx = [[0,343],[wind,950,rain-wind,"inOutSine"]];
  for (let i=0; i<5; i++) {
    const d = `M${239+i*32} 478q-26 -64 0 -137t16 -124`;
    scene.push(path(d,"none",{stroke:cream,width:6,draw:[[0,0],[i*cloud/10,1,cloud*0.6]],show:[0,cloud+0.4],fade:0.38}));
  }
  scene.push(path("M-127 0C-179 -4 -171 -84 -103 -72C-95 -135 -12 -148 23 -105Q90 -130 100 -69C167 -88 180 0 120 0Z",
    "#FBFFFF",{tx,ty:216,show:[cloud,flow+0.7],fade:0.65}));
  for(let i=0; i<22; i++) {
    const x = 843+(i*91)%225, at = rain+i*(flow-rain)/30;
    scene.push(path("M0 0l-7 19","none",{tx:x,ty:[[0,206],[at,335,(flow-rain)*0.32,"inQuad"]],stroke:sea,width:6,
      show:[at,at+(flow-rain)*0.32],fade:0.12}));
  }
  const legs = ["M302 503C243 379 383 338 343 162","M343 162h0.01","M343 162H950","M950 162V335",river];
  legs.forEach((d,i) => {
    const at = cues[i], end = cues[i+1] ?? T.end;
    scene.push({type:"circle",x:0,y:0,r:18,fill:gold,stroke:ink,width:5,fade:0,
      show:[at,cues[i+1] ?? 1e9],along:{d},progress:[[0,0],[at,1,end-at,i===3?"inQuad":i===2?"inOutSine":"linear"]]});
  });
  scene.push({type:"chip",text:["Evaporation","Condensation","Wind","Rain","Runoff"].map((s,i)=>[cues[i],s]),
    x:80,y:66,size:31,fill:ink,color:cream,fade:0,hud:true},
    path("M0 607H1280V720H0Z",ink,{hud:true}),
    {type:"text",x:640,y:664,anchor:"middle",font:font.sans,weight:800,size:42,color:cream,fade:0,hud:true,
      text:lines.map((s,i)=>[cues[i],s])});
  return {bg:"#ADDFF0",scene,camera:{z:[[0,1],[0,1.08,wind,"linear"],[wind,1,T.end-wind,"linear"]]}};
}
