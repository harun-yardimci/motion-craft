// A casting sheet. Set MC_KIND to fill all twelve slots with variants of one species.
// MC_KIND=alien node scripts/motion.mjs examples/creature-casting.mjs --frames 0.5
export const size = [1440,1080], compat = 1.3;
export const narration = {duration:4};
const species = ["alien","fish","lion","bear"];
const selected = process.env.MC_KIND;
if (selected && !species.includes(selected)) throw new Error("MC_KIND accepts " + species.join(", "));

export function build(T, {font}) {
  const scene = [];
  const labels = (text,x,y,size,color) => scene.push({type:"text",text,x,y,size,color,
    font:font.mono,weight:800,anchor:"middle",fade:0});
  const seeds = [[4,3,1],[3,4,11],[1,8,6],[3,4,5]];
  const colors = ["#DBE9FF","#CCF4ED","#FFE7CE","#FADEEA"];
  for (let col=0;col<4;col++) {
    const kind = selected || species[col], x = 192+352*col;
    labels(kind.toUpperCase(),x,54,34,"#FFF9DC");
    for (let row=0;row<3;row++) {
      const y=98+320*row;
      const seed = selected ? row*4+col+1 : seeds[col][row];
      scene.push({type:"rect",x:x-167,y,w:334,h:302,rx:24,fill:colors[col],stroke:"none",fade:0});
      scene.push({type:"mascot",kind,seed,x:x+(kind==="fish"?15:0),y:y+(kind==="fish"?242:232),size:kind==="fish"?235:201,
        pose:"idle",blink:false,look:[col<2 ? .4 : -.4,0],fade:0});
      labels("SEED "+seed,x,y+270,23,"#302D51");
    }
  }
  return {scene,bg:"#1C1A35",look:"clean"};
}
