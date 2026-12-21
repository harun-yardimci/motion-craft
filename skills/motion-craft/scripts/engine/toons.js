// Cartoon rigs and comic panels. Register before elements.js checks kinds.
// The shared pose evaluator supplies the face, gesture and speech at each frame.
(() => {
  const MK = window.MK, { el, val, mix, W, H } = MK, MASCOTS = MK.mascots = {};
  const group = (g, transform) => el("g", { transform }, g);
  const ink = "#19172D", cream = "#FFF5D9";
  const path = (g, d, fill, stroke = "none", width = 9) =>
    el("path", { d, fill, stroke, "stroke-width": width, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
  const oval = (g, cx, cy, rx, ry, fill, stroke = "none", width = 9) =>
    el("ellipse", { cx, cy, rx, ry, fill, stroke, "stroke-width": width }, g);

  // A panel is a background on its own, or a window around a mascot in scene coordinates.
  const EFFECTS = ["tone", "speed", "impact", "plain"];
  MK.draw.panel = (o, t, g) => {
    const { id, rnd, K } = MK.story, { x = 0, y = 0, w = W, h = H, effect = "tone", seed = 1 } = o;
    const edge = o.border ?? 7 * K, line = o.ink ?? ink, cid = id("mkpanel"), defs = el("defs", {}, g);
    const box = { x, y, width: w, height: h };
    el("rect", box, el("clipPath", { id: cid }, defs));
    const layer = el("g", { "clip-path": `url(#${cid})` }, g);
    el("rect", { ...box, fill: o.fill ?? "#FFFFFF" }, layer);
    if (effect === "tone") {
      const pid = id("mktone"), step = 10 * K;
      const p = el("pattern", { id: pid, width: step, height: step, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
      oval(p, step / 2, step / 2, 2 * K, 2 * K, line);
      el("rect", { ...box, fill: `url(#${pid})` }, layer);
    } else if (effect !== "plain") {
      // Limited animation: redraw the ink at 12 fps, independent of the output rate or seek order.
      const tick = Math.floor(t * 12), field = group(layer, `translate(${x} ${y}) scale(${w} ${h})`);
      for (let i = 0; i < 88; i++) {
        const a = rnd(i, seed), b = rnd(i, seed + 4), phase = (a + tick * 0.093) % 1;
        if (effect === "speed") {
          const u = phase * 1.8 - 0.7;
          path(field, `M${u} ${b}l${0.1 + a * 0.65} -0.045 l0 0.008Z`, line);
        } else {
          const angle = (i + a) * Math.PI / 44, r = 0.24 + b * 0.22 + 0.06 * phase;
          const point = (rad, d) => `${0.5 + rad * Math.cos(angle + d)} ${0.5 + rad * Math.sin(angle + d)}`;
          path(field, `M${point(r, 0)}L${point(0.8, -0.005)}L${point(0.8, a * 0.05)}Z`, line);
        }
      }
    }
    if (edge) el("rect", { ...box, fill: "none", stroke: line, "stroke-width": edge }, g);
    return layer;
  };

  // Articulated arm. Local +y points down, the forearm inherits the shoulder rotation.
  function arm(g, P, side, cat) {
    const right = side === 1, shoulder = right ? P.armR : P.armL, bend = right ? P.bendR : P.bendL;
    const upper = group(g, `translate(${side * 121} -418) scale(${side} 1) rotate(${-shoulder})`);
    const lower = group(upper, `translate(0 118) rotate(${-bend})`);
    for (const joint of [upper, lower]) {
      path(joint, "M0 0V118", "none", ink, cat ? 55 : 86);
      if (!cat) path(joint, "M0 0V118", "none", P.color, 67);
    }
    const hand = group(lower, "translate(0 122)");
    path(hand, "M-36 0Q-72 49 -45 73Q-26 94 18 82Q52 78 47 38Q78 14 49 2L24 13Z", cream, ink);
    path(hand, "M-45 -14Q0 -25 45 -14L42 13Q0 3 -42 13Z", cat ? cream : P.accent, ink);
    path(hand, "M-17 34L-19 53M6 34L5 54", "none", ink, 5);
  }

  function expression(g, P, cat, iris) {
    for (const side of [-1, 1]) {
      const brow = (side === 1 ? P.browR : P.brow) * 0.68, dx = P.lookX * side * 17, dy = P.lookY * 15;
      const eye = group(g, `translate(${side * (cat ? 68 : 104)} 4) scale(${side} 1)`);
      if (!cat) {
        oval(eye, 46, 68, 36, 12, "#FFAB91");
        path(eye, "M26 74l7 -12m12 12l7 -12m12 12l7 -12", "none", "#E2746D", 4);
      }
      path(eye, `M-36 ${-76 - brow} q42 ${-27 - P.browTilt} 85 ${-P.browTilt}`, "none", ink, 10);
      if (P.happy > 0.55 || P.lid > 0.92) {
        path(eye, `M-46 8Q0 ${P.happy > 0.55 ? -58 : 30} 46 8`, "none", ink, 13);
      } else {
        const open = group(eye, `scale(1 ${P.eye * (1 - P.lid)})`);
        if (cat) {
          oval(open, dx, dy, 34 * P.iris, 60 * P.iris, ink);
          path(open, `M${dx} ${dy}l40 -23v38Z`, cream);
        } else {
          oval(open, 0, 0, 54, 60, "#FFFFFF");
          const pupil = group(open, `translate(${dx} ${dy}) scale(${P.iris})`);
          oval(pupil, 0, 0, 37, 57, ink);
          oval(pupil, 0, 19, 31, 32, iris);
          oval(pupil, 0, -7, 19, 37, ink);
          oval(pupil, -15 * side, -26, 14, 17, "#FFFFFF");
          oval(pupil, 16 * side, 25, 7, 7, "#FFFFFF");
          path(open, "M-55 -24Q-25 -74 49 -49L74 -62L56 -33L52 1Q35 -70 -55 -24", ink, ink, 6);
        }
      }
    }
    if (cat) oval(g, 0, 48, 38, 22, ink);
    const mouth = group(g, `translate(0 ${cat ? 100 : 95}) scale(${P.mouthW} 1)`);
    const smile = P.smile * 42, half = cat ? 65 : 38;
    path(mouth, `M${-half} 0Q0 ${smile} ${half} 0Q0 ${smile + 114 * P.open} ${-half} 0Z`, ink, ink, 8);
    if (P.open > 0.33) oval(mouth, 0, smile / 2 + P.open * 37, half * 0.52, P.open * 13, "#F77A79");
  }

  function pilotHead(g, P, o) {
    const hair = o.hair ?? "#392C61", skin = o.skin ?? "#FFDCB7";
    path(g, "M-241 101L-295 160L-275 32L-325 66Q-273 -26 -285 -113Q-267 -310 -44 -302Q18 -364 96 -326L41 -299Q300 -261 282 -36L323 91L271 57L301 161L186 105Z", hair, ink, 12);
    for (const side of [-1, 1]) {
      oval(g, side * 231, 28, 44, 51, skin, ink);
      oval(g, side * 249, 78, 17, 17, P.accent, ink, 6);
    }
    path(g, "M-235 -66Q-244 127 -99 164L0 190L99 164Q243 120 235 -66L145 -208H-154Z", skin, ink);
    path(g, "M-230 -25L-205 88L-193 -91L-78 -134L-124 -88L32 -149L178 -82L205 68L218 -104L-162 -202Z", mix(skin, "#C65771", 0.24));
    expression(g, P, false, o.iris ?? "#24B8BC");
    path(g, "M-270 -57Q-292 -292 -49 -294Q271 -340 268 -66L227 94L193 -94L216 -59Q75 -114 47 -207Q-12 -123 -118 -99L-63 -170Q-139 -109 -188 -101L-219 93L-238 -59Z", hair, ink, 10);
    path(g, "M-218 -172Q-159 -251 -72 -246L-94 -227L-34 -246L-91 -199L-84 -217Z M119 -232L206 -182L165 -188L179 -171Z", mix(hair, "#CECAFF", 0.38));
    path(g, "M-225 -109l59 -61m-41 84l57 -61", "none", P.accent, 15);
  }

  function catHead(g, P) {
    path(g, "M-258 0L-264 -280L-105 -192Q0 -217 105 -192L264 -280L258 0C276 249 -276 249 -258 0Z", ink, ink);
    path(g, "M0 -118C-126 -234 -216 -70 -159 20C-308 123 -101 191 0 171C101 191 308 123 159 20C216 -70 126 -234 0 -118Z", cream);
    for (const s of [-1, 1]) {
      const side = group(g, `scale(${s} 1)`);
      path(side, "M168 64L320 29M166 82L315 104", "none", ink, 11);
      oval(side, 133, 75, 22, 14, P.color);
    }
    expression(g, P, true);
  }

  const JOINTS = ["armL", "armR", "bendL", "bendR", "head", "stride"];
  function drawRig(g, P, o, t, cat) {
    const rig = o.rig ?? {};
    // Wider heads than Sprout. Open the shoulders on high gestures to keep the gloves visible.
    for (const key of ["armL", "armR"]) if (P[key] > 118) P[key] = 118 - (P[key] - 118) * 0.32;
    for (const joint of JOINTS) if (rig[joint] !== undefined) P[joint] = val(rig[joint], t);
    const accent = P.accent = o.accent ?? (cat ? "#FFC346" : "#FE5960");
    const phase = P.stride ?? 0, lift = Math.abs(Math.sin(phase * Math.PI * 2));
    oval(g, 0, P.hop, 203 - 0.24 * P.hop, 23, ink).setAttribute("opacity", 0.19);
    const base = group(g, `scale(${P.sx} ${P.sy})`);
    // A cycle takes two steps. Hold each planted foot while the other arcs forward.
    for (const s of [-1, 1]) {
      const u = ((phase + (s === 1 ? 0 : 0.5)) % 1 + 1) % 1;
      const x = s * 77 + (rig.stride === undefined ? 0 : 70 - 280 * Math.min(u, 1 - u));
      const y = -52 - (u > 0.5 ? 68 * Math.sin((u - 0.5) * Math.PI * 2) : 0);
      path(base, `M${s * 69} ${-234 - lift * 14}Q${x + 22} ${y - 100} ${x} ${y}`, "none", ink, cat ? 49 : 83);
      const shoe = group(base, `translate(${x} ${y}) scale(${s} 1)`);
      path(shoe, "M-48 42V-25Q-40 -74 46 -40Q121 -29 108 41Z", cat ? accent : cream, ink, 11);
      path(shoe, "M-45 15H106", "none", ink, 10);
    }
    const body = group(base, `translate(0 ${-14 * lift}) rotate(${P.lean} 0 -230)`);
    const sway = o.breathe === false ? 0 : Math.sin(t * 3);
    if (cat) path(body, `M-68 -232C-342 -90 -267 ${-338 + sway * 55} -353 -323`, "none", ink, 41);
    else path(body, `M-86 -487Q-218 -450 -378 ${-454 + sway * 31}L-315 -404L-376 -352Q-154 -357 -73 -440Z`, accent, ink);
    arm(body, P, -1, cat);
    if (!P.frontR) arm(body, P, 1, cat);
    if (cat) {
      oval(body, 0, -346, 143, 171, ink);
      path(body, "M-146 -314Q0 -284 146 -314L150 -208Q0 -147 -150 -208Z", P.color, ink);
      for (const x of [-37, 37]) oval(body, x, -251, 12, 22, cream);
      path(body, "M0 -427Q-146 -506 -84 -359L0 -409Q146 -506 84 -359Z", accent, ink);
    } else {
      path(body, "M-121 -472Q0 -520 121 -472L148 -226Q0 -193 -148 -226Z", P.color, ink);
      path(body, "M-136 -263Q0 -230 136 -263L141 -230Q0 -202 -141 -230Z", mix(P.color, ink, 0.35));
      path(body, "M0 -435V-226M-112 -286L-60 -317M112 -286L60 -317", "none", ink, 8);
      path(body, "M-138 -514Q0 -463 138 -514L114 -428L0 -393L-114 -428Z", accent, ink);
    }
    const head = group(body, `translate(0 ${cat ? -670 : -660}) rotate(${P.head ?? P.lean * 0.6})`);
    if (cat) catHead(head, P); else pilotHead(head, P, o);
    if (P.frontR) arm(body, P, 1, cat);
  }

  MASCOTS.pilot = {
    head: [0, -1010], mouth: [0, -565], color: "#3985DD",
    draw(g, P, o, t) { drawRig(g, P, o, t, false); },
  };
  MASCOTS.cat = {
    head: [0, -965], mouth: [0, -570], color: "#ED483D",
    draw(g, P, o, t) { drawRig(g, P, o, t, true); },
  };

  for (const o of window.MK_SCENE) {
    const p = o.type === "panel" ? o : o.type === "mascot" ? o.panel : undefined;
    if (p !== undefined) {
      if (!p || typeof p !== "object" || Array.isArray(p)) throw new Error("panel: expected a box");
      if (!EFFECTS.includes(p.effect ?? "tone")) throw new Error(`panel: unknown effect "${p.effect}" (${EFFECTS.join(", ")})`);
      for (const k of ["x", "y", "w", "h", "border", "seed"]) {
        if (p[k] !== undefined && !Number.isFinite(p[k])) throw new Error(`panel: expected a number for ${k}`);
      }
      if (p.w <= 0 || p.h <= 0 || p.border < 0) throw new Error("panel: positive width and height and non-negative border required");
    }
    if (o.type === "mascot" && o.rig !== undefined) {
      if (!["pilot", "cat"].includes(o.kind) || !o.rig || typeof o.rig !== "object" || Array.isArray(o.rig)) throw new Error("mascot: rig needs a pilot or cat and a joint map");
      for (const [joint, v] of Object.entries(o.rig)) {
        if (!JOINTS.includes(joint)) throw new Error(`mascot: unknown joint "${joint}" (${JOINTS.join(", ")})`);
        if (!Number.isFinite(v) && !(Array.isArray(v) && v.length && v.every((k) => Array.isArray(k) && Number.isFinite(k[0]) && Number.isFinite(k[1]) && (k[2] == null || (Number.isFinite(k[2]) && k[2] >= 0)))))
          throw new Error(`mascot: ${joint} needs a number or numeric keyframes`);
      }
    }
  }
})();
