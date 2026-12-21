// A tabletop cable car. The whole cabin, including its hanger, follows one point on the wire.
export const narration = { duration: 7 };
export function build(T, { font }) {
  const ice = "#F1FFFF", navy = "#203952", lake = "#39BBC6", red = "#FF4E36", pine = "#137F75";
  const parts = [];
  const box = (at,w,h,d,color,extra) => parts.push({ shape: "box", at, w,h,d,color, ...extra });
  const cone = (at,r,h,color) => parts.push({ shape: "cone", at,r,h,color });
  box([0,-1.19,0],5.92,0.39,2.57,navy);
  box([0,-0.94,0],5.92,0.12,2.57,lake);
  for (const s of [-1,1]) box([2.12*s,-0.85,0],1.68,0.25,2.57,ice);
  for (const [x,r,h] of [[-1.73,1,1.9],[-0.48,1.13,2.73],[0.84,1,2.04],[2.03,0.86,1.69]]) {
    cone([x,h/2-0.85,-0.72],r,h,"#7499BF");
    cone([x,h*0.82-0.83,-0.72],r*0.37,h*0.36,ice);
  }
  for (let i = 0; i < 14; i++) {
    const x = (i%2 ? -1 : 1)*(1.56+0.2*Math.floor(i/2)), z = 0.37+0.49*Math.sin(i*7.4), h = 0.4+i%4*0.13;
    cone([x,-0.72+h/2,z],0.21,h,i%3 ? pine : "#39B293");
    cone([x,-0.71+h*0.83,z],0.13,h*0.51,ice);
  }
  const span = 4.66, rise = 0.61, y = 1.47, z = 0.79;
  for (const s of [-1,1]) {
    const top = y+s*rise/2;
    box([s*span/2,(top-0.72)/2,z],0.086,top+0.72,0.086,navy);
    box([s*span/2,top,z],0.39,0.11,0.23,red);
  }
  box([0,y,z],Math.hypot(span,rise),0.03,0.04,navy,{ rot: [0,0,Math.atan2(rise,span)*180/Math.PI] });
  const move = (d) => [[0,-0.4*d],[0,0.4*d,T.end,"inOutSine"]];
  const car = { offset: [move(span),move(rise),0] };
  box([0,y-0.18,z],0.048,0.38,0.048,navy,car);
  box([0,y,z],0.25,0.12,0.13,navy,car);
  box([0,y-0.68,z],0.86,0.69,0.61,red,car);
  box([0,y-0.35,z],0.94,0.09,0.68,ice,car);
  for (const side of [-1,1]) {
    box([0.198*side,y-0.6,z+0.311],0.327,0.32,0.027,navy,car);
    box([0.435*side,y-0.6,z],0.02,0.32,0.44,navy,car);
    box([0.198*side,y-0.51,z+0.33],0.28,0.046,0.016,lake,car);
  }
  box([0,y-0.91,z+0.31],0.86,0.045,0.02,ice,car);
  return { bg: "#CDEDF6", scene: [
    { type: "model", parts, x: 640, y: 365, size: 145, yaw: [[0,-27],[0,26,T.end,"inOutSine"]], pitch: 14,
      shadow: { y: 641, w: 506 }, fade: 0 },
    { type: "text", text: "Snow line", x: 60, y: 80, font: font.display, size: 74, color: navy, fade: 0 },
    { type: "text", text: "Illustrative model", x: 1217, y: 65, anchor: "end", font: font.mono, size: 25, color: navy, fade: 0 },
  ] };
}
