// Film noir. A foreground pillar masks the cut. Only the red case is left on the platform.
export const size=[1280,720], compat=1.3;
export const narration={duration:6};
export function build(T,{font}) {
  const scene=[], night="#080E19", fog="#BCD4CE", red="#FF4138";
  const add=(type,p)=>scene.push({type,stroke:"none",fade:0,...p});
  const path=(d,fill,p)=>add("path",{d,fill,...p});
  const pan=d=>[[0,d/2],[0,-d,T.end,"linear"]];
  const tilt=T.end*.55, dx=pan(205);
  const platform={tx:dx}, detective={...platform,show:[0,tilt]};
  for(let i=0;i<18;i++) {
    const x=i*104-235,y=115+(i*71)%216;
    add("rect",{x,y,w:108,h:435,fill:i%2?"#335063":"#496879",tx:pan(65)});
    for(let j=0;j<9;j++) add("rect",{x:x+14+j%3*29,y:y+18+Math.floor(j/3)*36,w:11,h:21,fill:fog,opacity:(i*j%7)/8,tx:pan(65)});
  }
  path("M0 462H1280V720H0Z",night,{grad:{x2:0,y2:1,stops:[[0,night],[.65,"#345363"],[1,night]]}});
  path("M-100 388H1600V416H-100ZM-100 448H1600V485H-100Z",night,platform);
  for(let i=0;i<23;i++) add("rect",{x:i*86-100,y:391,w:11,h:98,fill:night,...platform});
  path("M661 121L180 605H1258L783 121Z",fog,{...platform,grad:{x2:0,y2:1,stops:[[0,"#FDFCDC"],[1,fog,.18]]}});
  path("M819 576V93Q818 55 720 73V113","none",{stroke:night,width:16,...platform});
  path("M658 115L697 99H744L790 115Z",night,{stroke:night,width:12,...platform});
  add("circle",{x:722,y:130,r:146,grad:{type:"radial",stops:[[0,"#FFFFD8"],[1,"#FFFECE",0]]},...platform});
  add("rect",{x:678,y:120,w:92,h:12,rx:6,fill:"#FFFEE8",glow:true,...platform});
  for(let i=0;i<95;i++) {
    const x=i*107%1510, y=526+i*37%174;
    path("M"+x+" "+y+"h"+(26+i%7*13)+"l-21 3Z",x>492&&x<890?fog:"#698493",
      {tx:dx,dyn:"return {opacity:.3+.24*Math.cos(6*t+"+i+")}"});
  }
  path("M0 0H1540L1269 54H0ZM0 0H232V586H0ZM191 72H468L215 235Z",night,platform);
  add("rect",{x:278,y:182,w:259,h:149,rx:6,fill:night,...platform});
  const flicker="return {opacity:Math.cos(2*t)>.972?.28:1}";
  add("text",{x:294,y:253,size:51,text:"PLATFORM 7",font:font.poster,color:red,glow:true,...platform,dyn:flicker});
  path("M303 295H512L484 277M512 295L484 313","none",{stroke:red,width:7,glow:true,...platform,dyn:flicker});
  path("M645 569L460 720H583L684 576Z",night,{...detective,opacity:.65});
  path("M635 435L628 553L607 571H651L675 457L693 560L691 572H745L720 552L711 432Z",night,detective);
  path("M638 268L614 243L706 248L700 272L738 289L750 380L722 371L757 487L672 496L663 448L650 492L579 476L615 362L590 365L608 285Z",night,detective);
  path("M639 191L647 157L701 162L711 205L745 219L620 203Z M644 201L704 206L698 219L706 230L698 231L693 256L653 260Z",night,
    {...detective,ox:671,oy:252,rot:[[0,-7],[1.2,10,.72],[2.3,1,.5]]});
  path("M624 283L648 359L640 308L663 332L628 267Z M678 295L702 274L689 320Z","#314758",detective);
  path("M727 539L939 594L753 584Z",night,platform);
  path("M761 519V497H797V519","none",{...platform,stroke:night,width:9});
  add("rect",{x:722,y:511,w:115,h:63,fill:red,rx:8,...platform});
  path("M735 511H747V574H735ZM810 511H820V574H810Z","#922429",platform);
  // Match the centre of the moving mask to the actor at the cut.
  const left=670+205*(.5-1.5*tilt/T.end);
  add("rect",{x:-247,y:-20,w:494,h:780,fill:night,blur:4,tx:[[0,left+tilt*840],[0,left-(T.end-tilt)*840,T.end,"linear"]]});
  for(let i=0;i<13;i++) {
    let d="";
    for(let j=0;j<35;j++) d+="M"+((i*283+j*j*137+i*j*43)%1900-285)+" "+((i*i*154+j*73+i*j*31)%990-210)+"l-9 27";
    path(d,"none",{stroke:"#D9FCFC",width:1+i%3,opacity:.12+i%4*.06,dyn:"const y=t*"+(531+i*52)+"%990;return {tx:-y/3,ty:y}"});
    scene.push({...scene.at(-1),dyn:"const y=t*"+(531+i*52)+"%990-990;return {tx:-y/3,ty:y}"});
  }
  for(const y of [0,655]) add("rect",{x:0,y,w:1280,h:65,fill:"#030509"});
  return {bg:fog,look:"clean",scene};
}
