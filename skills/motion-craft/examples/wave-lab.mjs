// Recorded lab demonstration. The control, readout, guides and trace sample the same track.
export const size=[1280,720], compat=1.3;
const lines=["Watch the crest of this wave.","The amplitude starts at one metre.","Let’s double the amplitude.","The crest is higher but the distance between crests hasn’t changed."];
export const narration={text:lines.join(" "),lang:"en"};
export function build(T,{font}) {
  const [,mark,rise,answer]=lines.map((s,i)=>i?T(s):0), scene=[];
  const ice="#DEF4FC",cyan="#48FBD1",orange="#FFBD76",muted="#849FBF";
  const text=(text,x,y,size,color,extra)=>scene.push({type:"text",font:font.sans,text,x,y,size,color,weight:800,fade:0,...extra});
  const line=(d,stroke,width,more)=>scene.push({type:"path",d,stroke,width,fill:"none",fade:0,...more});
  text("What if amplitude doubles?",82,78,55,ice);
  text("WAVE LAB",1195,81,24,cyan,{anchor:"end",font:font.mono});
  const centre=335,unit=81, left=150, right=1180, wavelength=350;
  text("m",70,centre,25,muted,{font:font.mono});
  for(let i=-2;i<=2;i++) {
    const y=centre-i*unit;
    text(i>0?"+"+i:String(i),123,y,25,muted,{anchor:"end",font:font.mono});
    line("M150 "+y+"H1180",i?"#2D435E":muted,i?2:3);
  }
  for(let i=0;i<=20;i++)line("M"+(left+i*51.5)+" 144v382","#2D435E",1.3);
  const gain=[[0,1],[rise,2,answer-rise,"inOutSine"]];
  const g="const a=val("+JSON.stringify(gain)+",t);";
  const phase=g+"const x0=260+82*t, wave="+wavelength+";";
  const trace=phase+"let d='';for(let x="+left+";x<="+right+";x+=2){const y="+centre+"-"+unit+"*a*Math.cos(2*Math.PI*(x-x0)/wave);d+=(d?'L':'M')+x+' '+y;}return {d}";
  for(const sign of [-1,1]) line("M150 335H1180",orange,2.7,
    {dash:"9 11",show:[mark,1e9],fade:.32,dyn:g+"return {ty:"+unit*sign+"*a}"});
  for(const blur of [10,0]) line("M0 0",cyan,blur?12:7,{dyn:trace,blur,opacity:blur ? .35 : 1});
  // Two adjacent crests travel together. Recycle only while the measurement fades away.
  const crest=phase+"const u=(x0-240)%wave;return {tx:240+u,ty:"+centre+"-"+unit+"*a,opacity:Math.min(1,u/45,(wave-u)/45)}";
  for(const x of [0,wavelength])scene.push({type:"circle",x,y:0,r:10,fill:ice,stroke:"#0C1526",width:3,fade:0,dyn:crest});
  line("M0 32v18m0 -9H"+wavelength+"m0 -9v18",ice,3,{dyn:crest,show:[mark,1e9]});
  text("Amplitude",56,602,30,ice);
  line("M237 602H523","#314866",18);
  line("M237 602H380",orange,18,{dyn:g+'return {d:"M237 602H"+(237+143*a)}'});
  scene.push({type:"circle",x:380,y:602,r:18,fill:orange,stroke:"#FFF1D0",width:4,fade:0,dyn:g+"return {x:237+143*a}"});
  text("1.0 m",572,602,34,orange,{font:font.mono,dyn:g+'return {text:a.toFixed(1)+" m"}'});
  text([[0,"Follow a crest"],[mark,"Midline to crest"],[rise,"Amplitude rises"],[answer,"Same wavelength"]],1195,602,36,cyan,{anchor:"end"});
  return {bg:"#0B172D",scene,look:"clean"};
}
