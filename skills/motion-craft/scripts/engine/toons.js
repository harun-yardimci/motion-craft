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

  // Grounded human rig. Shoulder and elbow rotations compose, wrists rotate in the
  // forearm frame. Solve both knees from hip and ankle positions so crouching never
  // pushes the shoes through the floor.
  const HUMAN_JOINTS = [...JOINTS, "lean", "crouch", "wristL", "wristR"];
  const OUTFITS = ["studio", "street"];
  MASCOTS.human = {
    head: [0, -1010], mouth: [0, -792], color: "#EB533A",
    draw(g, P, o, t) {
      const street = o.outfit === "street", rig = o.rig ?? {};
      for (const joint of HUMAN_JOINTS) if (rig[joint] !== undefined) P[joint] = val(rig[joint], t);
      const skin = o.skin ?? "#BE6746", hair = o.hair ?? ink, pants = o.pants ?? "#293454";
      const accent = o.accent ?? "#FFBE36", line = street ? ink : "none", width = street ? 10 : 0;
      const phase = P.stride ?? 0, squat = MK.story.clamp(P.crouch ?? 0);
      const hip = -476 + squat * 119 + 0.26 * (1 - P.sy) * 476 + 14 * Math.abs(Math.sin(phase * 2 * Math.PI));
      if (o.ground !== false) oval(g, 0, P.hop, 182 - P.hop * 0.3, 17, ink).setAttribute("opacity", 0.19);
      for (const s of [-1, 1]) {
        const u = ((phase + (s > 0 ? 0 : 0.5)) % 1 + 1) % 1;
        const ax = s * (street ? 142 : 89) + (rig.stride == null ? 0 : 70 - 280 * Math.min(u, 1 - u));
        const ay = -42 - (u > 0.5 ? 76 * Math.sin((u - 0.5) * Math.PI * 2) : 0);
        const hx = s * 55, dx = ax - hx, dy = ay - hip, dist = Math.hypot(dx, dy);
        const bend = s * Math.sqrt(Math.max(0, (street ? 224 : 219) ** 2 - (dist / 2) ** 2)) / dist;
        const leg = `M${hx} ${hip}L${hx + dx / 2 + dy * bend} ${hip + dy / 2 - dx * bend}L${ax} ${ay}`;
        if (street) path(g, leg, "none", ink, 100);
        path(g, leg, "none", s < 0 ? mix(pants, ink, 0.25) : pants, street ? 81 : 73);
        const shoe = group(g, `translate(${ax} ${ay}) scale(${s} 1)`);
        path(shoe, "M-44 -12L32 -20Q48 1 82 4Q104 6 104 36H-44Z", cream, line, width);
        path(shoe, "M-42 26H101V38H-42Z", street ? P.color : ink);
        path(shoe, "M23 -5L12 10M44 -1L34 12", "none", ink, 6);
      }
      const trunk = group(g, `translate(0 ${hip}) rotate(${P.lean}) scale(${P.sx} ${P.sy})`);
      function sleeve(side) {
        const k = side > 0 ? "R" : "L";
        const upper = group(trunk, `translate(${side * 91} -219) scale(${side} 1) rotate(${-P["arm" + k]})`);
        const lower = group(upper, `translate(0 147) rotate(${-P["bend" + k]})`);
        for (const joint of [upper, lower]) {
          if (street) path(joint, "M0 0V147", "none", ink, 88);
          path(joint, "M0 0V147", "none", P.color, street ? 69 : 61);
        }
        path(lower, "M-34 120H34V149H-34Z", accent, line, 6);
        const hand = group(lower, `translate(0 149) rotate(${-(P["wrist" + k] ?? 0)})`);
        path(hand, "M-22 -2L-26 20Q-54 6 -48 26L-20 58Q-6 76 19 61Q37 46 22 -2Z", skin, line, 7);
        path(hand, "M-7 64L-9 42M10 60L8 42", "none", mix(skin, ink, 0.46), 4);
      }
      sleeve(-1);
      if (!P.frontR) sleeve(1);
      path(trunk, "M-92 -250Q0 -296 92 -250L115 11Q0 35 -115 11Z", P.color, line, width);
      if (street) {
        path(trunk, "M-89 -85H89L103 -20H-103Z", mix(P.color, ink, 0.19), line, 7);
        path(trunk, "M-130 -260Q-112 -336 0 -302Q129 -347 132 -256L0 -195Z", P.color, line);
        path(trunk, "M-21 -200V-143M21 -200V-130", "none", cream, 8);
      } else {
        path(trunk, "M-97 -236L0 -110L97 -236L86 -264L0 -161L-86 -264Z", accent);
        path(trunk, "M-108 -51H108V-31H-108Z", accent);
      }
      path(trunk, "M-36 -331V-255Q0 -217 36 -255V-331Z", mix(skin, ink, 0.18), line, 7);
      const head = group(trunk, `translate(0 -369) rotate(${P.head ?? P.lean * 0.5})`);
      if (street) path(head, "M-81 -88Q-213 -96 -176 15L-237 62Q-95 105 -81 -49Z", hair, line);
      else for (let i = 0; i < 9; i++) oval(head, 86 * Math.cos(i * 0.48 - 3.49), -51 + 70 * Math.sin(i * 0.48 - 3.49), 45, 46, hair);
      for (const s of [-1, 1]) oval(head, s * 89, 15, 24, 30, skin, line, 7);
      path(head, "M-88 -56Q-63 -118 85 -74L84 24Q78 100 5 102Q-74 100 -88 38Z", skin, line, width);
      path(head, "M-96 18Q-133 -134 22 -124Q123 -135 90 4L64 -54Q-47 -28 -72 -51L-73 8Z", hair);
      if (street) {
        path(head, "M-110 -61Q-102 -159 4 -154Q97 -155 109 -67L159 -55L93 -39Z", accent, ink);
        path(head, "M-44 -59Q-32 -152 15 -151M-94 -68L98 -57", "none", ink, 6);
        oval(head, -90, 45, 13, 18, accent, ink, 6);
      }
      for (const s of [-1, 1]) {
        const eye = group(head, `translate(${s * 43} 9)`);
        if (!street) oval(eye, 0, 0, 36, 32, cream, ink, 7);
        if (P.happy > 0.5 || P.lid > 0.88) path(eye, "M-15 3Q0 -15 15 3", "none", ink, 7);
        else oval(eye, 9 * P.lookX, 9 * P.lookY, 8, 14 * (1 - P.lid) * P.eye, ink);
        const brow = -32 - (s < 0 ? P.brow : P.browR) * 0.45;
        path(eye, `M-17 ${brow}q17 -6 34 0`, "none", ink, 7);
      }
      if (!street) path(head, "M-9 6H9", "none", ink, 6);
      path(head, "M0 7L8 32H-3", "none", mix(skin, ink, 0.53), 5);
      const a = 26 * P.mouthW, y = P.smile * 28;
      path(head, `M${-a} 54q${a} ${y} ${2*a} 0q${-a} ${y + 49 * P.open} ${-2*a} 0Z`, ink, ink, 6);
      if (P.frontR) sleeve(1);
    },
  };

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
    if (o.type === "mascot" && o.kind === "human" && !OUTFITS.includes(o.outfit ?? "studio"))
      throw new Error("mascot: human outfit is studio or street");
    if (o.type === "mascot" && o.rig !== undefined) {
      if (!["pilot", "cat", "human"].includes(o.kind) || !o.rig || typeof o.rig !== "object" || Array.isArray(o.rig)) throw new Error("mascot: rig needs a pilot, cat or human and a joint map");
      const joints = o.kind === "human" ? HUMAN_JOINTS : JOINTS;
      for (const [joint, v] of Object.entries(o.rig)) {
        if (!joints.includes(joint)) throw new Error(`mascot: unknown joint "${joint}" (${joints.join(", ")})`);
        if (!MK.isNumericTrack(v))
          throw new Error(`mascot: ${joint} needs a number or numeric keyframes`);
      }
    }
  }
})();
