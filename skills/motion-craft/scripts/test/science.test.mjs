// SVG digests omit the underlying WebGL pixels. Check the lesson's model coordinates and data too.
import test from "node:test";
import assert from "node:assert/strict";
import { timingOf, kitOf } from "../engine/index.mjs";
import * as pendulum from "../../examples/pendulum-energy.mjs";
import * as methane from "../../examples/methane-shape.mjs";
import * as dna from "../../examples/dna-share.mjs";
import * as prism from "../../examples/prism-diagonal.mjs";
import * as century from "../../examples/century-check.mjs";
import * as contours from "../../examples/contour-steps.mjs";
import * as sunlight from "../../examples/sunlight-time.mjs";

function lesson(spec) {
  const timing = timingOf(spec.narration);
  const T = phrase => timing.cues.find(c => c.text.includes(phrase)).start;
  T.end = timing.duration;
  return spec.build(T, kitOf(null,[1280,720])).scene;
}
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} != ${b}`);

test("pendulum: every bar sample matches the bob height and conserves energy", () => {
  const scene = lesson(pendulum);
  const angle = scene.find(o => o.type === "model").bones[0].rot[2];
  const [p,k] = scene.filter(o => o.type === "rect" && Array.isArray(o.w)).map(o => o.w);
  const full = scene.find(o => o.type === "rect" && typeof o.w === "number").w;
  const height = deg => 1-Math.cos(deg*Math.PI/180);
  assert.ok(angle.some(([,deg]) => Math.abs(deg)<1e-8));
  angle.forEach(([at,deg,dur],i) => {
    for (const track of [p,k]) {
      close(track[i][0],at);
      close(track[i][2],dur);
    }
    close(p[i][1]/full,height(deg)/height(angle[0][1]));
    close(p[i][1]+k[i][1],full);
  });
});

test("methane: the four bond directions make six equal tetrahedral angles", () => {
  const atoms = lesson(methane).find(o => o.type === "model").parts.filter(p => p.shape === "sphere");
  assert.equal(atoms.length,5);
  const [carbon,...hydrogens] = atoms;
  const bonds = hydrogens.map(p => p.at.map((v,i) => v-carbon.at[i]));
  for (const [i,u] of bonds.entries()) for (const v of bonds.slice(0,i)) {
    close(Math.hypot(...u),Math.hypot(...v));
    const dot = u.reduce((sum,x,j) => sum+x*v[j],0);
    close(dot/(Math.hypot(...u)*Math.hypot(...v)),-1/3);
  }
});

test("DNA: the two new shares replace exactly the remainder and the full strip totals 100%", () => {
  const [whole,a,t,rest,g,c] = lesson(dna).filter(o => o.type === "rect");
  const width = part => part.w.at(-1)[1];
  close(width(a),0.30*whole.w);
  close(width(t),width(a));
  close(width(g),width(c));
  close(width(g)+width(c),width(rest));
  close(rest.show[1],g.show[0]);
  close(rest.show[1],c.show[0]);
  let x = whole.x;
  for (const part of [a,t,g,c]) {
    close(part.x,x);
    x += width(part);
  }
  close(x,whole.x+whole.w);
});

test("prism: endpoints and diagonals agree with both applications of Pythagoras", () => {
  const parts = lesson(prism).find(o => o.type === "model").parts;
  const [p,q] = parts.filter(o => o.shape === "sphere").map(o => o.at);
  const [x,y,z] = p.map((v,i) => Math.abs(v-q[i]));
  assert.deepEqual([x,y,z],[4,12,3]);
  for (const length of [Math.hypot(x,z),Math.hypot(x,y,z)]) {
    assert.ok(parts.some(o => o.shape === "cylinder" && o.h === length));
  }
});

test("history: the cursor and answer identify the same year and half-century", () => {
  const scene = lesson(century);
  const labels = scene.filter(o => o.type === "text");
  const marker = labels.find(o => o.tx);
  const year = Number(marker.text), number = Math.ceil(year/100);
  const first = number*100-99, half = year-first < 50 ? 1 : 2;
  const bar = scene.find(o => o.type === "rect");
  close(marker.tx.at(-1)[1],bar.x + bar.w*(year-first+0.5)/100);
  for (const bound of [first,first+99]) assert.ok(labels.some(o => o.text === String(bound)));
  assert.equal(labels.at(-1).text.at(-1)[1],`${number}th century, ${half===1?"first":"second"} half`);
});

test("geography: count intervals up to the contour that actually carries A", () => {
  const scene = lesson(contours);
  const rings = scene.filter(o => o.type === "path" && o.d.endsWith("Z"));
  const point = scene.find(o => o.type === "circle");
  const index = rings.findIndex(o => o.d.startsWith(`M${point.x} ${point.y}a`));
  const [low,high] = scene.filter(o => typeof o.text === "string" && o.text.endsWith(" m")).map(o => parseInt(o.text,10));
  const gaps = rings.length-1, step = (high-low)/gaps;
  assert.equal(index,2);
  assert.deepEqual(scene.filter(o => o.type === "formula").map(o => o.tex),[
    `\\frac{${high}-${low}}{${gaps}}=${step}`,`${low}+${index}\\times ${step}`,`A=${low+index*step}\\,\\mathrm{m}`
  ]);
});

test("astronomy: the displayed distance and speed agree with the minutes and seconds", () => {
  const scene = lesson(sunlight);
  const labels = scene.map(o => o.text).filter(t => typeof t === "string");
  const value = unit => Number(labels.find(t => t.endsWith(unit)).replace(/\D/g,""));
  const d = value("million km")*1e6, v = value("km/s"), s = d/v;
  const minutes = Math.floor(s/60), remainder = s%60;
  const steps = scene.find(o => o.type === "formula").steps;
  assert.deepEqual(steps.map(step => step[1]),["t=\\frac{d}{v}",`t=\\frac{${d}}{${v}}=${s}\\,\\mathrm{s}`]);
  assert.ok(labels.includes(`${s} = ${minutes} × 60 + ${remainder}`));
  assert.ok(labels.includes(`≈ ${minutes} min ${remainder} s`));
});

test("area proof: four non-overlapping regions tile the square and both rectangles contribute ab", async () => {
  const scene = lesson(await import("../../examples/square-proof.mjs"));
  const boxes = scene.filter(o => o.type === "rect");
  const terms = scene.filter(o => o.type === "formula");
  const regions = boxes.map(({x,y,w,h}) => {
    // Undo the four-pixel inset on each edge.
    const width = w+8, height = h.at(-1)[1]+8;
    const term = terms.find(o => o.x === x-4+width/2 && o.y === y-4+height/2);
    return [x-4,y-4,width,height,term.tex];
  });
  const [[x,y,a],[,,b]] = regions;
  assert.deepEqual(regions,[
    [x,y,a,a,"a^2"],[x+a,y+a,b,b,"b^2"],[x+a,y,b,a,"ab"],[x,y+a,a,b,"ab"]
  ]);
  assert.equal(terms.at(-1).tex,"=a^2+2ab+b^2");
});

test("fraction quiz: only the choice matching the visible slices gets a check", async () => {
  const scene = lesson(await import("../../examples/fraction-quest.mjs"));
  const sectors = scene.filter(o => o.dash).length;
  const slices = scene.filter(o => o.type === "path" && o.fill === "#CB652A").length;
  const choices = scene.filter(o => typeof o.text === "string" && /^\d+ \/ \d+$/.test(o.text));
  const highlights = scene.filter(o => o.type === "rect" && o.fill === "none");
  assert.deepEqual([sectors,slices,choices.length,highlights.length],[8,6,3,1]);
  for (const choice of choices) {
    const [p,q] = choice.text.split(" / ").map(Number);
    const [box] = highlights;
    assert.equal(choice.y > box.y && choice.y < box.y+box.h, p*sectors === q*slices);
  }
});

test("prism: every position in the labelled volume has exactly one unit cube", async () => {
  const scene = lesson(await import("../../examples/volume-stack.mjs"));
  const {parts} = scene.find(o => o.type === "model");
  const dimensions = [0,1,2].map(i => new Set(parts.map(p => p.at[i])).size);
  assert.deepEqual(dimensions,[4,2,3]);
  assert.equal(new Set(parts.map(p => p.at.join())).size,parts.length);
  assert.equal(parts.length,dimensions.reduce((a,b)=>a*b));
  assert.equal(scene.at(-1).text,parts.length+" unit cubes");
  for (const p of parts) {
    assert.equal(p.offset[1].at(-1)[1],0);
    assert.equal(Array.isArray(p.opacity) ? p.opacity.at(-1)[1] : p.opacity,1);
  }
});
