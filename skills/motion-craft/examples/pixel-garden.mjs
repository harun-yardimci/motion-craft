// An 8-bit progress story. Every sprite is a little grid of paint. Add or edit the
// checkpoints to change the number of flowers, the pauses and the score together.
export const narration = { duration: 8 };
export function build(T, { W, font }) {
  const scene = [], colors = { x: "#191837", w: "#FFF0C8", y: "#F6BD41", b: "#54DBF4", g: "#77E289", p: "#F77A9D" };
  const checkpoints = [372, 679, 984], start = 112, floor = 558;
  const robot = [
    ".....yy......", ".....xx......", "..xxxxxxxxx..", ".xwwwwwwwwwx.", ".xwxxxxxxxwx.",
    "xxwxbbxbbxwxx", "xxwxxxxxxxwxx", ".xwwwwwwwwwx.", "..xxxxxxxxx..", ".xbxwwwywxbbx",
    ".xxxwwwwwxxxx", "...xxxxxxx...", "...xx...xx...",
  ];
  const flower = ["...ppp...", "..ppppp..", ".ppyyypp.", ".ppyyypp.", "..ppppp..", "...pgp...", ".gg.g....", "..ggg.gg.", "....ggg..", "....g...."];
  const flat = { stroke: "none", fade: 0 };
  function sprite(rows, scale, transform) {
    // One path per colour avoids hundreds of small rectangles in the SVG.
    const shapes = {};
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === ".") return;
      shapes[c] = (shapes[c] ?? "") + `M${(x - rows[0].length / 2) * scale} ${(y - rows.length) * scale}h${scale}v${scale}h-${scale}Z`;
    }));
    for (const [c, d] of Object.entries(shapes)) scene.push({ type: "path", d, fill: colors[c], ...flat, ...transform });
  }
  function block(x, y, w, h, fill, move = {}) {
    scene.push({ type: "rect", x, y, w, h, fill, ...flat, ...move });
  }
  const sky = "#282356", lilac = "#9D8AE4";
  for (let i = 0; i < 54; i++) block(i * 149 % W, 20 + (i * i * 79) % 332, 5, 5, i % 4 ? lilac : colors.w);
  sprite(["..www...", ".ww.....", "www.....", "www.....", "www.....", ".www...w", "..wwwww.", "...www.."], 12,
    { tx: [[0, 1136], [0, 1050, T.end, "linear"]], ty: 173 });
  for (const [y, width, speed, color] of [[372, 64, 84, "#554696"], [440, 48, 168, "#387080"]]) {
    let d = "M0 570";
    for (let i = 0; i * width < W + speed; i++) d += `V${y + Math.round(3 * Math.sin(i * 0.7)) * 16}h${width}`;
    scene.push({ type: "path", d: d + "V580H0Z", fill: color, ...flat, tx: [[0,0],[0,-speed,T.end,"linear"]] });
  }
  block(0, floor, W, 162, colors.x);
  block(0, floor, W, 18, colors.g);
  for (let i = 0; i < 42; i++) block(i * 32, floor + 18, 16, (i % 4 + 1) * 7, "#398B6C");
  const travel = T.end / (checkpoints.length + 0.85);
  const walk = [[0, start]], hop = [[0, floor]], score = [[0, "0"]];
  checkpoints.forEach((x, i) => {
    const at = (i + 1) * travel;
    walk.push([i * travel, x, travel, "linear"]);
    hop.push([at - 0.55, floor - 161, 0.55, "outQuad"], [at, floor, 0.55, "inQuad"]);
    score.push([at, String(i + 1)]);
    sprite(flower, 10, { tx: x, ty: floor, sc: [[0, 0], [at, 1, 0.46, "outBack"]] });
    block(x - 15, floor - 214, 30, 30, colors.y, { show: [0, at], rot: 45, ox: x, oy: floor - 199 });
  });
  walk.push([travel * checkpoints.length, W - 103, 0.8 * travel, "linear"]);
  sprite(robot, 10, { tx: walk, ty: hop });
  scene.push(
    { type: "text", x: 80, y: 103, text: "LITTLE WINS", color: colors.w, font: font.mono, tracking: 6, size: 68, fade: 0 },
    { type: "text", x: 80, y: 193, text: score.map(([at, n]) => [at, `BLOOMS  ${n} / ${checkpoints.length}`]), color: colors.y, font: font.mono, size: 38, fade: 0 },
    { type: "kinetic", text: "One step at a time.", font: font.mono, color: colors.w, x: W / 2, y: 659, anchor: "middle", size: 37, fx: "type", step: 0.07, by: "char" },
  );
  return { bg: sky, scene };
}
