// A newspaper caricature. Anticipation, a comic burst and a hat that overshoots the head.
export const size=[1280,720], compat=1.3;
export const narration={duration:4.2};
export function build(T,{font}) {
  const scene=[], ink="#2F2032", paper="#FFFAE6", skin="#FFA96D", red="#E63037", hit=T.end/2;
  const pose={ox:441,oy:591,rot:[[0,3],[0,-5,1],[1,-17,hit-1],[hit,19,.12],[hit+.12,-6,.62],[hit+.74,3,.51]]};
  const path=(d,fill,o)=>scene.push({type:"path",d,fill,stroke:ink,width:8,fade:0,...pose,...o});
  const dot=(x,y,r,fill,o)=>scene.push({type:"circle",x,y,r,fill,stroke:ink,width:7,fade:0,...pose,...o});
  for(let j=0;j<17;j++) {
    let d="";
    for(let i=0;i<26;i++) d+="M"+(26+i*50+j%2*25)+" "+(15+45*j)+"h.01";
    path(d,"none",{rot:0,stroke:"#E58427",width:3+j*.61,opacity:.5});
  }
  path("M85 814Q81 575 361 563L534 573Q666 610 721 815Z",paper,{rot:0});
  path("M314 567L332 648L421 623L502 686L501 622L571 638L549 546Z",red);
  path("M281 304Q254 164 427 174Q547 154 552 317Q602 434 553 553Q465 650 338 550L280 464Q188 330 281 304Z",skin);
  dot(287,390,54,skin);
  path("M260 373Q311 343 296 404L277 395","none");
  path("M262 313Q281 386 333 375L322 284L294 232Z",ink);
  path("M338 485Q464 448 542 504Q507 599 429 563Q365 549 338 485",ink);
  path("M398 541Q413 499 492 550Q445 588 398 541","#FB5D62",{width:3});
  const eyes={show:[0,hit-.25]}, shut={show:[hit-.25,hit+.75]};
  for(const [x,y] of [[502,299],[416,313]]) {
    for(const show of [eyes.show,[hit+.75,1e9]]) {
      dot(x,y,47,paper,{show}); dot(x+18,y,14,ink,{show}); dot(x+14,y-5,5,paper,{stroke:"none",show});
    }
    path("M"+(x-33)+" "+(y-10)+"l60 17l-57 9","none",{...shut,width:14});
    path("M"+(x-44)+" "+(y-46)+"q40 -49 83 -10q-57 -13 -83 10",ink);
  }
  path("M467 393Q426 356 364 412Q300 462 295 399Q247 526 399 481L451 452Q510 505 612 463Q681 434 649 383Q628 438 534 387Z",ink);
  path("M455 345Q467 320 516 333Q655 331 647 393Q632 457 508 425Q445 404 455 345","#F95742");
  path("M561 354Q605 353 618 371","none",{stroke:"#FFE6BA",width:12});
  // Both the brim and pleats follow the same flight.
  const hat={ty:[[0,0],[hit,-182,.31],[hit+.31,0,.56],[hit+.87,-31,.18],[hit+1.05,0,.23]]};
  path("M275 276L239 202C101 213 150 28 264 94C265 2 441 6 448 79C555 -7 646 164 514 187L508 234Z",paper,hat);
  path("M263 233L513 193L508 242L275 278Z","#FFE0AB",hat);
  path("M306 224L281 163M401 207L403 119M464 198L478 161","none",{...hat,width:6});
  const word=(text,x,y,size,show,color,rot)=>scene.push({type:"text",text,x,y,font:font.poster,anchor:"middle",size,color,show,rot,ox:x,oy:y,fade:0,in:"pop"});
  word("AH…",932,345,180,[0,hit],ink,-8);
  path("M728 298L804 303L759 109L915 213L998 53L1025 202L1240 114L1172 294L1299 349L1168 416L1227 615L1020 510L941 664L897 514L702 602L781 424L755 379Z",paper,
    {show:[hit,1e9],rot:0,sc:[[0,.5],[hit,1.04,.14],[hit+.14,.95,.32],[hit+.46,1,2]],ox:968,oy:351});
  word("CHOO!",966,367,132,[hit,1e9],red,-8);
  for(let i=0;i<10;i++) dot(0,0,6+i%3*4,ink,{rot:0,show:[0,hit-.1],stroke:"none",
    dyn:"const n="+i+",k=(t*.7+n*.1)%1; return {tx:1260-645*k,ty:549+93*Math.sin(7*k+n)-163*k,sc:1-k*.7}"});
  return {bg:"#FFCA43",scene,look:"clean",camera:{z:[[0,1.02],[0,1.07,hit],[hit,1,.15],[hit+.15,1.04,T.end-hit+1]]}};
}
