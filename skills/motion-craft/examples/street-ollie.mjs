// Inked sports cartoon. Compress, pop, rise over the rail and absorb the landing.
// All board layers and the character use the same ballistic arc.
export const narration = { duration: 6 };
export function build(T, { W, H, font }) {
  const ink = "#19172D", sky = "#F8ADC7", sun = "#FFDA53", flat = { fade: 0, stroke: "none" };
  const speed = 700, horizon = 610, x = 661, size = 382;
  const scroll = (speed) => [[0, 0], [0, -speed * T.end, T.end, "linear"]];
  const scene = [
    { type: "circle", x: 993, y: 228, r: 162, fill: sun, ...flat },
  ];
  for (let i = 0; i < 32; i++) {
    const u = 72 * i, y = 435 + Math.round(54 * Math.sin(i * 1.8));
    scene.push({ type: "path", d: `M${u} 600V${y}h12v-12h29v12h33V600Z`, fill: "#AC668D", tx: scroll(142), ...flat });
  }
  scene.push(
    { type: "text", text: "KICK", x: 82, y: 160, color: ink, size: 156, font: font.poster, ...flat },
    { type: "text", text: "PUSH", x: 82, y: 390, color: "#522148", size: 156, font: font.poster, ...flat },
  );
  scene.push({ type: "rect", x: 0, y: 558, w: W, h: H - 558, fill: "#FDB152", ...flat });
  for (let i = 0; i < 26; i++) scene.push({ type: "path", d: `M${i*230} 720l120 -156`, tx: scroll(speed), fill: "none", stroke: "#DE7146", width: 7, fade: 0 });
  for (const at of [1.04, 3.71]) {
    const u = x + speed * (at + 0.41);
    scene.push({ type: "path", d: `M${u-50} 609v-82h100v82M${u-81} 527h162`, tx: scroll(speed), fill: "none", stroke: ink, width: 20, fade: 0 });
  }
  const jump = [[0, 0]], knees = [[0, 0.1]], arms = [[0, 46]], tilt = [[0, 8]];
  for (const at of [1.04, 3.71]) {
    jump.push([at, -156, 0.41, "outQuad"], [at + 0.41, 0, 0.41, "inQuad"]);
    knees.push([at - 0.45, 1, 0.42], [at, 0.08, 0.18], [at + 0.31, 0.63, 0.23], [at + 0.72, 1, 0.15], [at + 0.89, 0.1, 0.38]);
    arms.push([at - 0.45, 12, 0.37], [at, 108, 0.28], [at + 0.55, 41, 0.48]);
    tilt.push([at - 0.36, 22, 0.32], [at, -7, 0.28], [at + 0.6, 10, 0.35]);
  }
  const ride = { tx: x, ty: jump, ...flat };
  scene.push(
    { type: "path", d: "M470 614q188 -23 380 0q-192 23 -380 0", fill: ink, opacity: 0.22, ...flat },
    ...[-91, 91].flatMap((dx) => [
      { type: "circle", ...ride, x: dx, y: horizon - 16, r: 17, fill: ink },
      { type: "circle", ...ride, x: dx, y: horizon - 16, r: 7, fill: sun },
    ]),
    { type: "path", ...ride, d: "M-152 545Q-134 562 -104 562H104Q134 562 152 545Q148 580 104 580H-104Q-148 580 -152 545Z", fill: "#6DE5D6", stroke: ink, width: 11 },
    { type: "mascot", ...ride, kind: "human", outfit: "street", ground: false, size, x: 0, y: 562,
      color: "#3855CB", accent: sun, pants: "#2B2247", skin: "#C87D55", look: [0.82, 0.1],
      rig: { crouch: knees, armL: arms, armR: arms, bendR: -23, wristL: 28, lean: tilt, head: -6 } },
  );
  return { bg: sky, scene };
}
