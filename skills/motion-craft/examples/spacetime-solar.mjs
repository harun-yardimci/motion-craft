// One continuous sheet, no cuts: how the Solar System formed and why planets do not fall into the Sun. A single `spacetime`
// element carries the whole story: two test balls dent the sheet, a cloud collapses into a spinning disk, the Sun ignites,
// the dust gathers into planets, three stones are thrown at three speeds, and the camera follows Earth to show the Moon in
// Earth's own well. Every moment is tied to the narration, so a new voice re-times the video.
//   node scripts/motion.mjs examples/spacetime-solar.mjs --preview
export const size = [1080, 1920], theme = "night";
export const narration = { text: "Picture space-time as a stretched sheet. Anything with mass bends it, and heavier things dig deeper wells. Four and a half billion years ago, a cloud of gas and dust sat here. A shock wave squeezed it, and it began to fall in. As it fell, it spun faster and flattened into a disk. At the centre, the Sun ignited. The rest clumped into planets, each with a small well of its own. So why don't they fall into the Sun? Throw a stone slowly, and it falls in. Faster, and it misses. Just right, and it keeps falling and keeps missing. That is an orbit. Earth bends the sheet too, and the Moon falls around it the same way." };
export function build(T, kit) {
  const { C } = kit, end = 1e9;
  const s = { mass: T.w("Anything"), heavy: T.w("heavier"), cloud: T("Four and a half"), shock: T("A shock wave"), spin: T("As it fell"),
    sun: T.w("ignited"), centre: T("At the centre"), clump: T("The rest clumped"), why: T("So why"), slow: T("Throw a stone"),
    fast: T("Faster, and"), right: T("Just right"), orbit: T("That is an orbit"), earth: T("Earth bends") };
  const R0 = [-0.95, 0];   // every stone leaves from the same spot
  return {
    look: "clean",
    scene: [
      { type: "stars", n: 140, show: [0, end] },
      { type: "spacetime", show: [0, end], color: "#7FA6E8",
        camera: [
          [0, { tilt: 58, zoom: 1, y: 0.15 }],
          [s.cloud, { tilt: 60, zoom: 0.85, y: 0.15 }],
          [s.spin, { tilt: 48, zoom: 1.2 }, 4],
          [s.why, { tilt: 28, zoom: 1.02 }, 3],
          [s.earth, { tilt: 55, zoom: 1.9, follow: "earth" }, 2.5],
        ],
        // Orbits slow down while the camera is close to Earth, so the Moon can be seen going round.
        pace: [[0, 1], [s.earth, 0.15, 1.5]],
        cloud: { at: s.cloud, collapse: [s.shock + 0.8, s.spin + 4], spin: [s.spin, s.spin + 5], feed: [s.centre, s.sun + 0.6], form: [s.clump + 0.3, s.why] },
        ripples: [{ at: s.shock + 0.4, x: -1.15, y: 1.5 }],
        bodies: [
          { id: "light", pos: [-0.75, 0.35], size: 0.05, mass: 0.22, width: 0.08, drop: 0.5, at: s.mass + 0.2, until: s.cloud - 0.4, label: "LIGHT", labelSide: "below" },
          { id: "heavy", pos: [0.7, 0.25], size: 0.1, mass: 0.8, width: 0.1, drop: 0.5, color: "#C98B5A", at: s.heavy, until: s.cloud - 0.4, label: "HEAVY", labelSide: "below" },
          { id: "sun", pos: [0, 0], size: 0.13, src: "img/sun.jpg", halo: "#FF8A2B", ignite: s.centre, at: s.sun - 0.4, fade: 0.8, opacity: [[0, 1], [s.earth, 0, 1.5]], label: "SUN", labelSide: "below", labelUntil: s.clump },
          { id: "inner", orbit: { r: 0.32, phase: 30 }, size: 0.026, mass: 0.05, width: 0.055, color: "#B8AFA4", collect: true, ring: true, grow: [s.clump + 1, s.why], at: s.clump, until: s.why + 1.5 },
          { id: "earth", orbit: { r: 0.52, phaseAt: [s.earth + 3, -90] }, size: 0.042, color: "#2F7BEA", glow: "#6FB7FF", collect: true, ring: true, ringOpacity: [[0, 0.4], [s.earth, 0, 1]], grow: [s.clump + 1, s.why],
            mass: [[0, 0.16], [s.earth, 0.37, 2.5]], width: [[0, 0.08], [s.earth, 0.13, 2.5]], at: s.clump, opacity: [[0, 1], [s.why + 0.5, 0, 1], [s.orbit, 1, 1]], label: "EARTH", labelSide: "out", labelAt: s.clump + 4, labelUntil: s.why,
            arrows: [{ kind: "velocity", at: s.earth - 1.5, until: s.earth + 0.5, label: "30 km/s" }] },
          { id: "outer", orbit: { r: 0.82, phase: 260 }, size: 0.07, mass: 0.26, width: 0.095, color: "#D9A066", collect: true, ring: true, grow: [s.clump + 1, s.why], at: s.clump, until: s.why + 1.5 },
          { id: "moon", orbit: { r: 0.13, period: 3, around: "earth" }, size: 0.018, color: "#C9CED6", at: s.earth + 1.5, label: "MOON", labelAt: s.earth + 2.5 },
          { id: "slow", throw: { from: R0, speed: 0.35, at: T.w("slowly") }, size: 0.04, at: s.slow, until: s.right, trail: true, trailColor: C.red ?? "#FF6B6B" },
          { id: "fast", throw: { from: R0, speed: 0.66, at: T.w("Faster") }, size: 0.04, at: s.fast, until: s.orbit, trail: true, trailColor: "#FFC845" },
          { id: "right", throw: { from: R0, speed: 1, at: T.w("right") + 0.2 }, size: 0.04, at: s.right, until: s.earth, trail: true, trailColor: "#7CE8A0" },
        ] },
      { type: "caption", look: "follow", x: 110, y: 1372, size: 48, maxWidth: 860, accent: C.accent, show: [0, end] },
      { type: "text", text: "Sun: NASA/SDO · scale, speeds and sheet are illustrative", x: 540, y: 1488, size: 20, color: "#9FB0CC", anchor: "middle", opacity: 0.8, show: [0, end] },
    ],
  };
}
