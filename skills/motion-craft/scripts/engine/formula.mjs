// Formula typesetting: LaTeX → SVG with MathJax, in Node. The page receives ready outlines (no fonts, no script), so a formula
// is drawn like any other shape. MathJax is loaded only when a scene contains a formula.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let doc = null, adaptor = null;
function setup() {
  if (doc) return;
  let mj;
  try { mj = { ...require("mathjax-full/js/mathjax.js"), ...require("mathjax-full/js/input/tex.js"), ...require("mathjax-full/js/output/svg.js"), ...require("mathjax-full/js/adaptors/liteAdaptor.js"), ...require("mathjax-full/js/handlers/html.js"), ...require("mathjax-full/js/input/tex/AllPackages.js") }; }
  catch { throw new Error("formula: the mathjax-full package is not installed (run npm install in the scripts folder)"); }
  adaptor = mj.liteAdaptor(); mj.RegisterHTMLHandler(adaptor);
  // fontCache "none": every glyph is an inline <path>, so glyphs can be matched and moved one by one between equation steps.
  doc = mj.mathjax.document("", { InputJax: new mj.TeX({ packages: mj.AllPackages.filter((p) => p !== "html" && p !== "bussproofs") }), OutputJax: new mj.SVG({ fontCache: "none" }) });
}
/** @returns { vb: [minX, minY, width, height] in 1/1000 em, body: the inner SVG markup } */
export function texToSvg(tex) {
  setup();
  const svg = adaptor.innerHTML(doc.convert(String(tex), { display: true }));
  const err = /data-mjx-error="([^"]*)"/.exec(svg); if (err) throw new Error(`formula: ${err[1]} in "${tex}"`);
  const vb = /viewBox="([^"]+)"/.exec(svg)?.[1].split(/\s+/).map(Number), body = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  if (!vb || vb.length !== 4) throw new Error(`formula: could not typeset "${tex}"`);
  return { vb, body };
}
/** Every LaTeX string a formula element uses: `tex` (a string) and `steps` ([[t, tex, duration?, easing?], …]). */
export const texOf = (o) => [typeof o.tex === "string" ? o.tex : null, ...(Array.isArray(o.steps) ? o.steps.map((s) => s[1]) : [])].filter((x) => typeof x === "string");
