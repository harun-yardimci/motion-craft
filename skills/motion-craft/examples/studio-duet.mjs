// A mid-century record sleeve. The two hosts trade four bars over one shared transcript.
export const narration = { text: "I play a little phrase. You send it back. I change the rhythm. We play together." };
export function build(T, { W, H, font }) {
  const answer = T("You send"), change = T("I change"), both = T("We play"), end = T.end;
  const ink = "#201E38", ivory = "#FFF2CC", coral = "#EE503B", gold = "#F7B647";
  const flat = { stroke: "none", fade: 0 };
  const disc = (x, y, r, fill) => ({ type: "path", d: `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`, fill, ...flat });
  const turn = [[0, 0], [0, 540, end, "linear"]];
  const host = (x, right, color, skin, hair) => ({
    type: "mascot", kind: "human", outfit: "studio", x, y: 660, size: 437, flip: right, color, skin, hair,
    pants: ink, accent: ivory, fade: 0, look: [0.7, 0],
    talk: right ? [[answer, change], [both, end]] : [[0, answer], [change, end]],
    pose: [[0, right ? "idle" : "explain"], [answer, right ? "explain" : "idle"], [change, right ? "curious" : "wave"], [both, "celebrate"]],
    rig: { head: [[0, -8], [answer, 8, 0.25], [change, -11, 0.22], [both, 5, 0.3]],
      wristR: [[0, 19], [answer, -32, 0.24], [change, 40, 0.3], [both, 0, 0.2]] },
  });
  return { bg: gold, scene: [
    { type: "path", d: `M${W/2} 0H${W}V${H}H${W/2}Z`, fill: "#76C9BD", ...flat },
    { type: "path", d: "M0 592L1280 619V720H0Z", fill: ivory, ...flat },
    { type: "text", text: "CALL", font: font.poster, color: ink, size: 110, x: 80, y: 105, ...flat },
    { type: "text", text: "RESPONSE", font: font.poster, color: ink, size: 110, x: 1200, y: 105, anchor: "end", ...flat },
    disc(640, 363, 191, ink),
    ...[98, 126, 151, 174].map((r) => ({ type: "path", d: `M${-r} 0a${r} ${r} 0 0 1 ${r} ${-r}M${r} 0a${r} ${r} 0 0 1 ${-r} ${r}`,
      tx: 640, ty: 363, rot: turn, fill: "none", stroke: "#68647C", width: 6, fade: 0 })),
    disc(640, 363, 68, coral), disc(640, 363, 12, ivory),
    { type: "path", d: "M-25 -37Q0 -54 25 -37", tx: 640, ty: 363, rot: turn, fill: "none", stroke: ivory, width: 10, fade: 0 },
    host(245, false, coral, "#904628", ink), host(1035, true, "#235899", "#F39B66", "#6C2B2A"),
    ...[0, answer, change, both].map((at, i) => ({ type: "kinetic", font: font.geo, size: 40, color: ink,
      text: ["I play a little phrase.", "You send it back.", "I change the rhythm.", "We play together."][i],
      x: 640, y: 660, anchor: "middle", fx: "rise", by: "line", show: [at, [answer, change, both, 1e9][i]], fade: 0.15 })),
  ] };
}
