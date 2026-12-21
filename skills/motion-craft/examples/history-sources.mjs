// Compare two kinds of evidence for one question. The objects are symbolic, with no invented quotations.
const lines = ["Meclisin açılışını nasıl araştırırız?", "O günün oturum tutanağı birincil kaynaktır.", "Bu kayıtları yorumlayan tarih kitabı ikincil kaynaktır.", "İkisini de okurken yazarı, zamanı ve amacı sorgula."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"tr",text:lines.join(" ")};
export function build(T,{font}) {
  const [,record,book,check] = lines.map((s,i) => i ? T(s) : 0);
  const ink = "#212843", red = "#AD332E", blue = "#235493", paper = "#FFF4D8";
  const text = (text,x,y,size,color,extra) => ({type:"text",text,x,y,size,color,anchor:"middle",font:font.sans,weight:800,fade:0,...extra});
  const scene = [text("Meclisin açılışını nasıl araştırırız?",640,87,56,ink,{font:font.display}),
    {type:"path",d:"M640 163V549",stroke:"#C1B696",width:3,fill:"none",fade:0}];
  for (const [i,[title,kind,color,at]] of [["Oturum tutanağı","Birincil kaynak",red,record],["Tarihçinin incelemesi","İkincil kaynak",blue,book]].entries()) {
    const x = 344+i*592, parts = [];
    const box = (at,w,h,d,color,rot) => parts.push({shape:"box",at,w,h,d,color,rot});
    if (i) {
      for (const y of [-0.23,0.23]) box([0,y,0],2.1,0.074,2.87,blue);
      box([0,0,0],2,0.42,2.73,"#FFF9E9");
      box([-1,0,0],0.16,0.49,2.87,"#183960");
      box([-0.86,0.27,0],0.06,0.015,2.86,"#FFC257");
      box([0.15,0.275,-0.35],1.19,0.024,0.58,"#FFBB47");
      box([0.56,0.13,1.43],0.25,0.05,0.63,red);
    } else {
      box([0,-0.1,0],2.91,0.1,2.13,"#DC793B");
      box([-0.92,-0.09,-1.1],1.06,0.1,0.42,"#DC793B");
      for(let j=0; j<4; j++) box([0,0.05*j,0],2.46,0.048,1.86,j%2?"#FFFBEE":"#DFD5AD",[0,j*5-9,0]);
      box([-0.87,0.24,-0.83],0.235,0.13,0.4,red);
    }
    scene.push({type:"model",parts,x,y:294,size:91,fade:0,
      pitch:[[0,30],[0,55,check],[check,40,T.end-check]],yaw:[[0,-39],[0,37,T.end,"linear"]],shadow:{y:426,w:181,opacity:0.19}},
      text(title,x,466,37,ink),
      text(kind,x,536,43,color,{show:[at,1e9],fade:0.28,in:"rise"}));
  }
  scene.push(text([[0,"23 Nisan 1920"],[record,"O gün ne kaydedildi?"],[book,"Yazar nasıl yorumladı?"],[check,"Kim yazdı?   Ne zaman?   Neden?"]],640,642,40,ink),
    text("3B ŞEMA",1182,640,22,ink,{font:font.mono}));
  return {bg:paper,scene};
}
