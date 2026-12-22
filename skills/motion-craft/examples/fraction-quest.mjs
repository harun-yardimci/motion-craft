// A pause-and-predict quiz. The sector count determines both the correct choice and the reveal.
export const size=[1280,720], compat=1.3;
const lines=["How much pizza is left?","Count the slices and pick an answer.","Six of the eight equal slices remain.","Group them in pairs.","Three of the four groups are full, so we have three quarters."];
export const narration={lang:"en",text:lines.join(" ")};
export function build(T,{font}) {
  const [,think,count,pair,answer]=lines.map((s,i)=>i?T(s):0);
  const ink="#30225A",green="#037959",violet="#7042EC",paper="#FFFAED",scene=[];
  const n=8, left=6, choices=[[1,2],[3,4],[2,3]],cx=326,cy=362;
  const add=(type,props)=>scene.push({type,stroke:"none",fade:0,...props});
  const label=(text,x,y,size,color,o)=>add("text",{x,y,text,size,color,font:font.sans,weight:800,anchor:"middle",...o});
  const disk=(x,y,r,fill,o)=>add("circle",{x,y,r,fill,...o});
  label("How much pizza is left?",640,80,58,ink);
  disk(cx,cy+10,223,"#CDC1EE");
  disk(cx,cy,224,"#FFFFFF",{stroke:"#C9B6F5",width:7});
  disk(cx,cy,196,"#F1EAFE");
  // Rotate the whole slice, including toppings, about the centre of the plate.
  for(let i=0;i<n;i++) {
    const a=i*360/n,base={ox:cx,oy:cy,rot:a};
    add("path",{d:"M326 362V166",stroke:"#AE9DD6",width:5,dash:"7 9",...base});
    if(i>=left)continue;
    const mid=(a+22.5)*Math.PI/180;
    const group=(Math.floor(i/2)*90+45)*Math.PI/180;
    const move=k=>[[0,0],[pair,k*12,(answer-pair)*.5],[answer,0,.4]];
    const slice={...base,tx:move(Math.sin(group)),ty:move(-Math.cos(group))};
    for(const [r,fill] of [[189,"#CB652A"],[174,"#FFB93C"],[158,"#FFDE63"]]){
      const h=r/Math.sqrt(2);
      add("path",{d:"M326 362v-"+r+"a"+r+" "+r+" 0 0 1 "+h+" "+(r-h)+"Z",fill,stroke:paper,width:4,...slice});
    }
    for(const [x,y,r] of [[364,281,17],[356,235,14],[405,254,13]]) disk(x,y,r,"#EA493D",slice);
    const at=count+i*(pair-count)/left;
    disk(cx+130*Math.sin(mid),cy-130*Math.cos(mid),25,violet,{show:[at,pair],fade:.12});
    label(String(i+1),cx+130*Math.sin(mid),cy-130*Math.cos(mid),38,"#FFFFFF",
      {show:[at,pair],fade:.12});
  }
  for(let i=0;i<4;i++) add("path",{d:"M335 156A206 206 0 0 1 532 353",fill:"none",width:13,
    stroke:i*2>=left?"#B3A4D0":green,ox:cx,oy:cy,rot:i*90,show:[pair,1e9],draw:[[0,0],[pair+i*(answer-pair)/4,1,(answer-pair)/4]]});
  choices.forEach(([p,q],i)=>{
    const y=201+138*i, correct=p*n===q*left;
    add("rect",{x:645,y:y+7,w:490,h:106,rx:32,fill:"#DED1F7"});
    add("rect",{x:645,y,w:490,h:106,rx:32,fill:"#FFFCFF",stroke:"#BCABF5",width:5});
    disk(709,y+53,30,violet);
    label("ABC"[i],709,y+52,31,"#FFFFFF");
    label(p+" / "+q,884,y+51,50,ink);
    if(correct) {
      add("rect",{x:645,y,w:490,h:106,rx:32,fill:"none",stroke:green,width:10,show:[answer,1e9],fade:.15});
      add("path",{d:"M1029 "+(y+49)+"l18 18l37 -40",fill:"none",stroke:green,width:13,
        show:[answer,1e9],draw:[[0,0],[answer,1,.38]]});
    }
  });
  label([[0,"Eight equal slices"],[think,"Pick an answer"],[count,"6 slices left"],[pair,"Make pairs"],[answer,"6 / 8   =   3 / 4"]],640,632,41,green);
  add("rect",{hud:true,x:0,y:701,w:[[0,0],[0,1280,count,"linear"]],h:19,fill:violet,show:[0,count]});
  add("rect",{hud:true,x:0,y:701,w:[[0,0],[count,1280,T.end-count,"linear"]],h:19,fill:green,show:[count,1e9]});
  return {scene,bg:paper,look:"clean",camera:{z:[[0,1],[0,1.09,count,"linear"],[count,1,pair-count,"linear"],[pair,1.09,T.end-pair,"linear"]]}};
}
