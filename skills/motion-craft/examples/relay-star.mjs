// Pass a star without a cut. The prop and both palms share the exact transfer point.
export const narration = { duration: 6 };
export function build(T, { font }) {
  const ink = "#251B44", paper = "#FFEDC8", blue = "#3966C1", coral = "#E64837", gold = "#FFBD2B";
  const flat = { fade: 0, stroke: "none" };
  const offer = 1.1, contact = 2.4, release = 2.72, finish = 4.1;
  const meet = { x: 640, y: 268 };
  const approachX = (start, raised) => [[0,start],[0.22,raised,0.62],[offer,meet.x,contact-offer,"inOutSine"]];
  const meetHeight = [offer,meet.y,contact-offer,"inOutSine"];
  const to = (x,y) => [[release,x,finish-release,"inOutSine"],[4.46,y,0.67]];
  const meetX = approachX(545,577), meetY = [[0,382],[0.22,229,0.62],meetHeight];
  const giveX = to(718,699), giveY = to(331,181);
  const hand = (right) => right
    ? [[...approachX(722,706),...giveX], [[0,381],meetHeight,...giveY]]
    : [[...meetX,...to(571,551)],[...meetY,...to(315,381)]];
  const scene = [
    { type: "circle", x: 646, y: 416, r: 307, fill: "#FFDB8A", ...flat },
    { type: "path", d: "M0 522Q335 446 611 535T1280 507V720H0Z", fill: "#ECA974", ...flat },
    { type: "text", text: "Pass it on.", x: 640, y: 669, anchor: "middle", size: 58, color: ink, font: font.display, ...flat },
  ];
  for (const right of [false,true]) scene.push({
    type: "mascot", kind: "human", outfit: right ? "street" : "studio", flip: right, reachR: hand(right),
    size: 542, x: right ? 842 : 438, y: 623, fade: 0, color: right ? coral : blue, accent: right ? blue : gold,
    pants: ink, hair: ink, skin: right ? "#F6A176" : "#934D37",
    rig: { head: [[0,7],[0.2,-12,0.51],[offer,5,1.3],[finish,-13,0.55]], lookX: 1, lookY: [[0,1],[0.3,-0.4,0.4],[finish,-1,0.5]],
      crouch: [[0,0.28],[0.33,0,0.44],[3.26,0.2,0.58],[4.37,0,0.44]], armL: [[0,24],[offer,67,0.9],[3.2,36,0.68],[4.26,131,0.65]] },
  });
  const star = { tx: [...meetX,...giveX], ty: [...meetY,...giveY], rot: [[0,-18],[offer,72,1.3],[release,132,1.38],[4.46,216,0.67]], ...flat };
  scene.push({ type: "path", d: "M0 -60L16 -19L60 -18L26 10L37 53L0 29L-37 53L-26 10L-60 -18L-16 -19Z",
    ...star, fill: gold, stroke: ink, width: 9 });
  for (const at of [contact,5]) scene.push({ type: "burst", x: at===contact ? meet.x : 699, y: at===contact ? meet.y : 181,
    at, n: 13, color: paper, r: 137, show: [at,at+0.7], fade: 0 });
  return { bg: paper, scene };
}
