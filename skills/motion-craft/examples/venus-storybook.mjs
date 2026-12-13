// One full picture per sentence (`storybook`): the pages crossfade under a slow camera, a shade keeps the words readable on any
// picture, and each page carries its own credit. Works the same with photographs, paintings or your own illustrations.
//   node scripts/motion.mjs examples/venus-storybook.mjs --preview
export const size = [1080, 1920], theme = "night";
export const narration = { text: "This is the Sun, our star. The second planet from it is Venus. Thick clouds hide its ground. Radar looked through them, and drew the map.", lang: "en" };
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, venus = T("The second planet"), clouds = T("Thick clouds"), radar = T("Radar looked");
  const line = (text, show, keys) => ({ type: "kinetic", text, x: 90, y: 330, size: 88, maxWidth: 900, weight: 800, color: "#FFFFFF", accent: C.amber ?? "#FFC857", sync: true, at: show[0], show, keys });
  return {
    look: "clean",
    scene: [
      { type: "storybook", show: [0, end], creditSize: 26, zoom: 0.14, shadeOpacity: 0.85, pages: [
        { src: "img/sun.jpg", credit: "NASA/SDO" },
        { src: "img/venus-clouds.jpg", at: venus, credit: "NASA, Mariner 10 (processed color)" },
        { src: "img/venus-clouds.jpg", at: clouds, zoom: 0.5, focus: [0.4, 0.5], credit: "NASA, Mariner 10 (processed color)" },
        { src: "img/venus-radar.jpg", at: radar, credit: "NASA/JPL, Magellan radar" },
      ] },
      line("This is the Sun, our star.", [0, venus], ["Sun"]), line("The second planet from it is Venus.", [venus, clouds], ["Venus"]),
      line("Thick clouds hide its ground.", [clouds, radar], ["clouds"]), line("Radar looked through them, and drew the map.", [radar, end], ["Radar"]),
    ],
  };
}
