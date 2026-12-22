// A macro product shot. Ideal, lossless exchange. Light stays fixed in the room as the pendulums swing.
export const size=[1280,720], compat=1.3;
export const narration={duration:6};
export function build(T) {
  const scene=[], black="#060B16", chrome="#F4FFFE";
  const add=(type,props)=>scene.push({type,fade:0,stroke:"none",...props});
  const linear=(stops)=>({type:"linear",x2:0,y2:1,stops});
  const radial=(cx,cy,r,stops)=>({type:"radial",cx,cy,r,stops});
  const metal=linear([[0,"#151825"],[.18,"#A3B9C4"],[.21,chrome],[.36,"#8297A4"],[.46,"#213448"],[.51,black],[.84,"#324456"],[.95,"#C59A63"],[1,black]]);
  add("rect",{x:0,y:0,w:1280,h:720,grad:radial(.36,.43,.69,[[0,"#558197"],[.55,"#1C3749"],[1,black]])});
  for(let i=0;i<17;i++) add("circle",{x:20+i*251%1250,y:i*103%515,r:23+i%6*9,opacity:.07,blur:5,fill:i%2?"#FFF2AC":"#83FBFF"});
  add("rect",{x:0,y:559,w:1280,h:230,grad:linear([[0,"#253847"],[.14,"#7798A8"],[.16,"#0C1A26"],[1,black]])});
  add("rect",{x:0,y:80,w:1280,h:28,grad:metal,blur:6});
  for(let i=0;i<5;i++) {
    const x=640+(i-2)*152;
    // A two-second cycle. At impact both end balls are tangent to the centre row.
    const k="const c=Math.cos(t*Math.PI), a="+(i===0?"Math.min(0,-c)":i===4?"Math.max(0,-c)":"0")+"*.78;"+
      "const x="+x+"+284*Math.sin(a),y=156+284*Math.cos(a);";
    add("path",{d:"M-152 0a152 15 0 1 0 304 0a152 15 0 1 0 -304 0Z",grad:radial(.5,.5,.5,[[0,black],[1,black,0]]),
      dyn:k+"return {tx:x,ty:579,opacity:(y-268)/175}"});
    add("circle",{x,y:727,r:76,grad:metal,blur:9,opacity:.23,dyn:k+"return {x,y:1160-y}"});
    for(const dx of [-1,1]) add("path",{stroke:dx>0?"#80949B":"#F3E6C8",width:1.8,fill:"none",
      dyn:k+'return {d:"M"+('+x+'+'+dx+')+" 74L"+(x+'+dx+')+" "+(y-82)}'});
    const carry={dyn:k+"return {tx:x,ty:y}"};
    add("rect",{x:-10,y:-85,w:20,h:22,rx:5,grad:metal,...carry});
    add("circle",{x:0,y:0,r:76,grad:radial(.37,.29,.8,[[0,"#DAEFF7"],[.24,"#8FA9B9"],[.48,"#263950"],[.53,black],[.7,"#050910"],[.84,"#AAC1CC"],[.9,"#263F56"],[1,chrome]]),...carry});
    add("path",{d:"M-75 0Q-66 -52 -30 -64L-51 -16Q-59 14 -45 45Q-73 40 -75 0",fill:"#081421",...carry});
    add("path",{d:"M-49 -40Q-21 -69 31 -57L24 -49Q-13 -51 -39 -30Z M-46 -23L-36 -29L-46 14L-53 6Z",fill:chrome,...carry});
    add("path",{d:"M-65 37Q-23 11 72 19Q59 64 23 69Q-25 79 -65 37Z",grad:linear([[0,"#0C1420"],[.44,"#2A4654"],[.7,"#537888"],[1,"#081422"]]),...carry});
    add("path",{d:"M41 -57Q80 -30 71 17L64 14Q67 -27 41 -57M34 57Q52 45 58 23L65 22Q62 44 34 57",fill:"#FFD590",...carry});
    add("path",{d:"M-44 53Q1 31 44 50Q-3 39 -44 53Z",fill:"#B3D3DB",...carry});
    add("circle",{x:-25,y:-45,r:4,fill:chrome,glow:true,...carry});
  }
  add("rect",{x:0,y:39,w:1280,h:43,grad:metal});
  return {bg:black,look:"clean",scene,camera:{z:[[0,1],[0,1.05,T.end/2,"inOutSine"],[T.end/2,1,T.end/2,"inOutSine"]]}};
}
