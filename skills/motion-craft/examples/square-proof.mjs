// A digital chalkboard. Each term in the identity gets a geometric counterpart.
export const size=[1280,720], compat=1.3;
const lines=["Draw a square with side length a plus b.","Split each side into lengths a and b.","The smaller squares have areas a squared and b squared.","Each rectangle has area a times b.","Add both rectangles to get twice a times b."];
export const narration={text:lines.join(" "),lang:"en"};
export function build(T) {
  const [,split,squares,rects,end]=lines.map((s,i)=>i?T(s):0);
  const yellow="#FFE278",white="#F9F7EB",blue="#61D3FA",pink="#FF9DAD",scene=[];
  const line=(d,stroke,start,span,width=5)=>scene.push({type:"path",fill:"none",d,stroke,width,fade:0,show:[start,1e9],draw:[[0,0],[start,1,span,"linear"]]});
  const write=(text,x,y,size,color,at,dur)=>scene.push({type:"write",text,x,y,size,color,write:[at,dur],show:[at,1e9],anchor:"middle",fade:0});
  const math=(tex,x,y,size,color,at)=>scene.push({type:"formula",tex,x,y,size,color,at,reveal:.12,show:[at,1e9]});
  {
    let d="";
    for(let j=0;j<33;j++) d+="M"+(j*40)+" 0V720M0 "+j*40+"H1280";
    scene.push({type:"path",d,fill:"none",stroke:white,width:1.5,opacity:.07,fade:0});
  }
  const x=140,y=174,a=280,b=148,w=a+b;
  write("Why two rectangles?",873,109,52,white,0,split*.63);
  math("(a+b)^2",881,239,83,yellow,split*.45);
  line("M140 174H568V602H140Z",white,0,split);
  const cut=(squares-split)/2;
  line("M420 174V602",white,split,cut);
  line("M140 454H568",white,split+cut,cut);
  for(const [label,mid] of [["a",a/2],["b",a+b/2]]){
    math(label,x+mid,y-45,48,white,split);
    math(label,x-40,y+mid,48,white,split+cut);
  }
  function area(x,y,w,h,color,tex,at,dur){
    scene.push({type:"rect",x:x+4,y:y+4,w:w-8,h:[[0,0],[at,h-8,dur]],fill:color,opacity:.19,stroke:"none",fade:0});
    math(tex,x+w/2,y+h/2,63,color,at+dur*.36);
  }
  const half=(rects-squares)/2;
  area(x,y,a,a,blue,"a^2",squares,half);
  area(x+a,y+a,b,b,pink,"b^2",squares+half,half);
  math("a^2+b^2",880,360,57,white,squares+half);
  const gap=(end-rects)/2;
  area(x+a,y,b,a,yellow,"ab",rects,gap);
  area(x,y+a,a,b,yellow,"ab",rects+gap,gap);
  math("+\\,ab+ab",889,442,55,yellow,rects+gap);
  line("M654 501Q838 493 1120 501",white,end,(T.end-end)*.25);
  math("=a^2+2ab+b^2",892,577,66,white,end+.25*(T.end-end));
  line("M864 632Q905 624 969 630",yellow,end+.54*(T.end-end),.46*(T.end-end),8);
  return {bg:"#11282D",look:"clean",scene,camera:{z:[[0,1],[0,1.085,T.end,"linear"]]}};
}
