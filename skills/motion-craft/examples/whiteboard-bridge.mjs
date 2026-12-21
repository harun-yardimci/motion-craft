// A sketch in four passes. Divide each spoken beat between the strokes so only one pen draws.
export const narration = { text: "How do you cross a gap this wide? One big jump comes up short. Build a bridge one plank at a time. Then take small steps." };
export function build(T) {
  const jump = T("One big jump"), build = T("Build a bridge"), walk = T("Then take"), end = T.end;
  const ink = "#1C2D47", blue = "#2755D9", red = "#EE4836", green = "#00876A", scene = [];
  function line(d, stroke, at, dur, width = 9) {
    scene.push({ type: "path", d, stroke, width, fill: "none", draw: [[0,0],[at,1,dur,"linear"]],
      pen: "marker", penSize: 1.38, show: [at,1e9], fade: 0 });
  }
  function caption(text, x, y, size, color, at, dur) {
    scene.push({ type: "write", text, x, y, anchor: "middle", size, color, write: [at,dur], show: [at,1e9], fade: 0 });
  }
  caption("How do we get across?", 640, 101, 83, ink, 0, jump*0.36);
  line("M76 442Q203 434 346 440L330 491L363 541L339 643", ink, jump*0.36, jump*0.21);
  line("M927 642L943 569L917 504L931 440Q1077 437 1206 444", ink, jump*0.57, jump*0.21);
  line("M1080 438L1075 226L1182 262L1077 294", blue, jump*0.78, jump*0.22);
  const miss = build - jump;
  line("M283 380Q460 110 638 283L621 237L638 283L592 272", red, jump, miss*0.56);
  line("M690 228L747 283", red, jump + miss*0.56, miss*0.18, 13);
  line("M743 223L691 285", red, jump + miss*0.74, miss*0.18, 13);
  const plank = (walk - build) / 3;
  for (let i = 0; i < 3; i++) {
    const x = 352 + i * 194, at = build + plank * i;
    line(`M${x} 443l181 -3l2 51l-183 3Z`, green, at, plank*0.72);
    line(`M${x+29} 470l115 -4`, green, at+plank*0.72, plank*0.28, 6);
  }
  const step = (end - walk) / 4, x = [[0,260]], y = [[0,402]];
  for (let i = 0; i < 4; i++) {
    const at = walk + i * step;
    x.push([at, 443 + i*194, step, "linear"]);
    y.push([at, 348, step/2, "outQuad"], [at+step/2, 402, step/2, "inQuad"]);
  }
  scene.push({ type: "circle", x, y, r: 32, stroke: ink, width: 7, fill: "#FFBC2E", show: [jump*0.57,1e9] });
  caption("One step at a time", 640, 598, 59, green, walk, step*3);
  line("M423 634Q639 620 860 634", green, walk+step*3, step, 6);
  return { bg: "#FFFEFA", scene };
}
