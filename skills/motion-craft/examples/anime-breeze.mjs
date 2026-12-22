// Limited animation. The cel holds for two frames at 24 fps while the camera moves continuously.
export const size = [1280,720], compat = 1.3;
export const narration = {duration:5};
export function build(T) {
  const scene = [], ink = "#181635", plum = "#3A2957", rim = "#FF976F", scarf = "#E52D51";
  const path = (d,fill,o) => scene.push({type:"path",d,fill,stroke:"none",fade:0,...o});
  const orb = (x,y,r,fill,o) => scene.push({type:"circle",x,y,r,fill,stroke:"none",fade:0,...o});
  const sky = (stops) => ({type:"linear",x2:0,y2:1,stops});
  path("M0 0H1280V720H0Z",ink,{grad:sky([[0,"#4161B4"],[0.35,"#F48DB0"],[0.63,"#FFD481"]])});
  orb(966,363,286,"none",{grad:{type:"radial",stops:[[0,"#FFF995"],[1,"#FFCA75",0]]}});
  orb(966,363,99,"#FFFED8",{glow:true});
  for(let i=0;i<12;i++) path("M0 0Q56 -3 91 -15Q157 -64 218 -13L381 -4L204 0L183 6Z",i%2?"#FFE3AA":"#FFABAE",
    {sc:0.45+i%4*0.27,opacity:0.77,ty:40+i*31,tx:[[0,(i*353)%1550-180],[0,(i*353)%1550-255,T.end,"linear"]]});
  path("M0 450L400 308L753 427L845 403L1001 462L1216 322L1280 343V520H0Z","#AF6994");
  path("M0 480L245 357L672 432L883 472L1137 428L1320 349V512H0Z","#644884");
  path("M0 478H1280V720H0Z",ink,{grad:sky([[0,"#FFAD99"],[1,"#444A95"]])});
  for(let i=0;i<63;i++) {
    const x=680+i*199%620, y=483+i*37%240;
    path("M"+x+" "+y+"h"+(12+i%8*10)+"l-15 3Z",Math.abs(x-935)<81?"#FFF4AD":"#FFC0BB",
      {dyn:"return {tx: 18*Math.sin(t*2+"+i+"),opacity:0.55+0.42*Math.cos(t*4+"+i+")}"});
  }
  // Wind catches the tips first. All three hair layers pivot at the skull.
  const wave = (ox,oy,a,phase) => ({ox,oy,dyn:"const k=Math.floor(12*t)/12;return {rot:"+a+"*Math.sin(k*3+"+phase+")+2*Math.sin(k*6)}"});
  path("M429 169Q295 374 -108 234Q-34 354 86 351L-61 381Q90 458 177 412Q99 471 -24 500Q172 570 323 500L211 590Q443 566 526 316Z",ink,wave(414,234,8,1));
  path("M447 176Q212 407 -68 286Q136 445 358 329L227 427Q403 371 447 176",plum,wave(414,234,7,1.2));
  path("M390 230Q203 447 -74 379M341 254Q147 357 -18 228","none",{stroke:ink,width:5,...wave(382,252,9,0.6)});
  path("M440 353L557 392L541 509L626 584L331 591L409 451Z","#E38878");
  path("M203 756Q228 570 401 512L529 518Q664 536 731 757Z",ink);
  path("M307 716Q432 550 537 551Q657 579 701 720Z","#374579");
  path("M504 552L638 674L658 641L732 745H624Z","#FFDBC0");
  path("M369 313Q355 117 548 111Q682 126 674 259L661 314L693 357L676 368L670 400Q648 421 652 436Q649 464 616 464L552 451L521 502L391 432Z","#FFDBB9",{stroke:ink,width:4});
  path("M404 225L544 194L657 259L626 177L478 133L354 260L388 410L512 484L548 448L462 377Z","#EE9B85");
  // Right-facing profile, two lash drawings and a stepped blink.
  const blink = "const k=Math.floor(12*t)/12;const eye=Math.abs(k-1.9167)>0.09&&Math.abs(k-4.25)>0.09;";
  const open={dyn:blink+"return {opacity:eye?1:0}"};
  path("M550 300Q594 264 639 294Q640 349 585 339Z","#FFF9E9",open);
  orb(609,310,29,ink,open);
  orb(611,313,21,"#1CBBC5",open);
  orb(612,304,15,ink,open);
  orb(600,297,9,"#FFFDF3",open);
  orb(620,325,5,"#FFF8BD",open);
  path("M533 277L558 287Q601 263 640 292Q597 281 557 304L541 292L558 294Z",ink,open);
  path("M549 307Q591 335 639 303Q585 350 549 307Z",ink,{dyn:blink+"return {opacity:eye?0:1}"});
  path("M535 251Q583 231 634 259Q585 244 535 251M622 390Q645 399 670 389Q644 404 622 390",ink);
  path("M556 361l10 -12m3 14l12 -15m4 13l10 -11","none",{stroke:"#EB8E80",width:3});
  path("M404 465Q227 309 351 150Q396 64 541 79L520 48Q706 104 705 272Q658 220 596 199L647 272L552 202L527 271L510 220Q495 402 441 466L438 383Z",ink);
  path("M335 233Q381 82 576 107L534 123Q631 114 689 224Q587 153 470 170L493 142Q412 156 335 233",plum);
  path("M469 176Q580 139 665 204L621 182L634 200L554 176L558 186Z","#795075");
  path("M564 84Q707 123 705 272L674 214L682 216Q639 121 564 84",rim);
  path("M488 182Q561 319 373 461Q503 359 488 182",ink,wave(489,183,7,2));
  path("M523 159Q552 236 499 337Q572 233 523 159",plum,wave(523,159,6,3));
  path("M413 512C270 476 135 617 -107 443L-37 552L-126 579Q181 703 404 550Z",scarf,wave(414,512,11,3));
  path("M336 454Q493 511 569 471L612 523L581 596Q450 609 314 528Z",scarf);
  path("M321 496Q449 569 599 526Q479 582 321 496M399 554L570 589L539 570Z","#8B1745");
  path("M356 458Q473 494 569 471L582 488Q474 510 356 458","#FF8866");
  for(let i=0;i<25;i++) path("M-14 0Q-4 -11 14 -3L9 1L14 3Q-5 11 -14 0","#FFF0DD",
    {sc:0.4+i%5/3,dyn:"const n="+i+";return {tx:1410-((n*73+t*(140+n*9))%1520),ty:(n*233)%735+39*Math.sin(3*t+n),rot:n*36+t*143}"});
  return {bg:ink,look:"clean",scene,camera:{z:[[0,1],[0,1.19,T.end,"inOutSine"]]}};
}
