// Count complete centuries before a positive CE year. The first year of a century ends in 01.
const year = 1453, century = Math.ceil(year/100), start = (century-1)*100+1, last = century*100;
const lines = ["Which century saw the fall of Constantinople, and in which half?", "Find the year fourteen fifty-three on the timeline.", "The fifteenth century runs from fourteen oh one to fifteen hundred.", "Its second half starts in fourteen fifty-one.", "So the city fell in the second half."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"en",text:lines.join(" ")};
export function build(T,{font}) {
  const [,locate,range,split,answer] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#25253B", gold = "#FFCA59", mint = "#65D5C9", white = "#FFF1D1";
  const X = n => 120+(n-start+0.5)*10.4, half = year<start+50 ? 1 : 2;
  const label = (text,x,y,size,color,more) => ({type:"text",text,x,y,size,color,font:font.sans,weight:800,anchor:"middle",fade:0,...more});
  const scene = [label("The fall of Constantinople",640,86,61,white,{font:font.display}),
    label("29 May "+year,640,176,45,gold),
    {type:"rect",x:120,y:360,w:1040,h:80,fill:"#494968",stroke:"none",fade:0},
    {type:"rect",x:120+520*(half-1),y:360,w:[[0,0],[split,520,answer-split]],h:80,fill:mint,stroke:"none",fade:0},
    label(String(start),120,478,30,white),label(String(last),1160,478,30,white)];
  for (let k=1; k<100; k++) {
    const x = 120+k*10.4;
    scene.push({type:"path",d:`M${x} 440v-${k%10 ? 13 : 37}`,fill:"none",stroke:ink,width:k%10 ? 2 : 4,fade:0});
  }
  const cursor = [[0,120],[locate,X(year),range-locate,"inOutSine"]];
  scene.push({type:"path",d:"M0 305V445M-15 314L0 334L15 314Z",fill:gold,stroke:gold,width:7,tx:cursor,show:[locate,1e9]},
    label(String(year),0,272,44,gold,{tx:cursor,show:[locate,1e9],fade:0.3}),
    {type:"path",d:"M640 350V448",fill:"none",stroke:white,width:5,show:[split,1e9]},
    label(`${start+49}  |  ${start+50}`,640,482,30,white,{show:[split,1e9],fade:0.4}),
    label([[0,"Which century? Which half?"],[range,`${start}–${last}    →    ${century}th century`],
      [split,`Second half    ${start+50}–${last}`],[answer,`${century}th century, ${half===1?"first":"second"} half`]],640,601,52,white));
  return {bg:ink,scene,camera:{z:[[0,1],[0,1.11,range,"linear"],[range,1,T.end-range,"linear"]]}};
}
