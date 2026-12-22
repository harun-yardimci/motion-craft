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

  // Side view, with the far arm behind the torso and the near arm in front.
  function profile(g, P, o, t, skin, hair, pants, accent) {
    const run = o.gait === "run", street = o.outfit === "street", edge = street ? ink : "none";
    const phase = P.stride ?? (t - (o.show?.[0] ?? 0)) * (run ? 1.5 : 1);
    const { hip, lift, near, far, swing } = MK.human.gait(o.gait, phase);
    const back = mix(P.color, ink, 0.32);
    if (o.ground !== false) oval(g, 0, P.hop, 196 - lift*32, 16, ink).setAttribute("opacity", 0.19 - lift*0.08);
    for (const leg of [far, near]) {
      const d = `M0 ${hip}L${leg.kneeX} ${leg.kneeY}L${leg.x} ${leg.y}`;
      if (street) path(g, d, "none", ink, 92);
      path(g, d, "none", leg === near ? pants : mix(pants, ink, 0.42), 73);
      if (street && leg === near) path(g, d, "none", accent, 10);
      const shoe = group(g, `translate(${leg.x} ${leg.y}) rotate(${leg.angle})`);
      path(shoe, "M-44 -19H33Q39 3 94 6Q118 8 109 34L-44 34Z", cream, edge, 8);
      path(shoe, "M-44 20Q10 27 110 18V38H-44Z", street ? accent : ink);
      path(shoe, "M11 -8L39 8L63 1", "none", back, 10);
    }
    const lean = o.rig?.lean === undefined ? (run ? 16 : 3) + P.lean : P.lean;
    const body = group(g, `translate(0 ${hip}) rotate(${lean}) scale(${P.sx} ${P.sy})`);
    function arm(front) {
      const k = front ? "R" : "L", sign = front ? 1 : -1;
      const a = o.rig?.["arm"+k] === undefined ? (run ? -29 : -6) - sign*swing*(run ? 56 : 31) : P["arm"+k];
      const b = o.rig?.["bend"+k] === undefined ? (run ? 86 : 18) : P["bend"+k];
      const upper = group(body, `translate(0 -207) rotate(${-a})`);
      const lower = group(upper, `translate(0 145) rotate(${-b})`);
      const hand = group(lower, `translate(0 144) rotate(${-(P["wrist"+k] ?? 0)})`);
      oval(hand, 0, 28, 35, 44, skin, edge);
      for (const joint of [upper, lower]) {
        path(joint, "M0 0V144", "none", street ? ink : back, 89);
        path(joint, "M0 0V144", "none", front ? P.color : back, 71);
      }
      path(lower, "M-35 108H35V143H-35Z", accent, edge, 6);
    }
    arm(false);
    if (!street) {
      path(body, "M-73 -236Q-176 -277 -169 -155L-164 -47Q-152 -11 -82 -37Z", back);
      path(body, "M-167 -151L-106 -130V-95L-168 -111Z", accent);
    }
    path(body, "M-84 -212Q-20 -317 82 -242L108 22Q-12 51 -113 22Z", P.color, edge);
    if (street) path(body, "M-104 -57L97 -153L101 -89L-110 0Z", accent, ink, 6);
    else for (const y of [-142,-82,-22]) oval(body, 73, y, 9, 9, back);
    path(body, "M-27 -321H46V-246H-27Z", skin, edge);
    const head = group(body, `translate(12 -365) rotate(${P.head ?? -lean*0.6})`);
    if (street) path(head, `M-78 -86Q-170 -108 -266 ${-48+30*swing}Q-198 ${-1+20*swing} -72 -8Z`, hair, ink);
    oval(head, -19, -26, 122, 129, hair, edge);
    path(head, "M-39 -85Q99 -156 100 -10L124 17L100 25Q98 116 1 87L-70 34Z", skin, edge);
    path(head, "M-104 -52Q-60 -173 96 -107Q63 -57 -5 -49L-38 19L-66 31Z", hair);
    oval(head, -31, 9, 24, 27, skin, edge, 6);
    if (street) path(head, "M-139 -91Q-49 -65 93 -92L99 -57Q0 -30 -144 -55Z", accent, ink, 6);
    else {
      oval(head, -37, -155, 31, 31, accent);
      path(head, "M-144 -46Q-127 -193 18 -142Q78 -124 103 -68Z", P.color);
      path(head, "M-149 -64L109 -94L119 -50L-145 -21Z", back);
    }
    if (P.lid > 0.8) path(head, "M43 2Q60 -8 76 2", "none", ink, 7);
    else oval(head, 62 + 10*P.lookX, 4 + 8*P.lookY, 10, 18*(1-P.lid), ink);
    path(head, "M41 -27Q56 -35 75 -30", "none", ink, 7);
    oval(head, 25, 34, 17, 9, "#EC7567");
    path(head, `M52 44Q71 61 93 47Q71 ${59+45*P.open} 52 44Z`, ink, ink, 6);
    path(body, "M-83 -279Q-2 -249 78 -279L96 -219Q-37 -191 -104 -230Z", accent, edge, 7);
    path(body, `M-72 -258Q-170 -249 -291 ${-252+24*swing}L-267 ${-204+24*swing}Q-161 -174 -72 -218Z`, accent, edge, 7);
    arm(true);
  }

  // Grounded human rig. Shoulder and elbow rotations compose, wrists rotate in the
  // forearm frame. Solve both knees from hip and ankle positions so crouching never
  // pushes the shoes through the floor.
  const HUMAN_JOINTS = [...JOINTS, "lean", "crouch", "wristL", "wristR", "lookX", "lookY"];
  const GAITS = ["walk", "run"];
  const OUTFITS = ["studio", "street"];
  MASCOTS.human = {
    head: [0, -1010], mouth: [0, -792], color: "#EB533A",
    draw(g, P, o, t) {
      const street = o.outfit === "street", rig = o.rig ?? {};
      for (const joint of HUMAN_JOINTS) if (rig[joint] !== undefined) P[joint] = val(rig[joint], t);
      const skin = o.skin ?? "#BE6746", hair = o.hair ?? ink, pants = o.pants ?? "#293454";
      const accent = o.accent ?? "#FFBE36", line = street ? ink : "none", width = street ? 10 : 0;
      if (o.gait) return profile(g, P, o, t, skin, hair, pants, accent);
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
        const target = o["reach"+k];
        if (target) {
          const unit = val(o.size ?? 420 * MK.story.K, t) / 1000 || 1;
          const x = (val(target[0],t) - val(o.x ?? W/2,t)) / unit * (o.flip ? -1 : 1);
          const y = (val(target[1],t) - val(o.y ?? H*0.9,t)) / unit + P.hop;
          const angles = MK.human.reach(x, y, hip, side, P);
          P["arm"+k] = angles.shoulder;
          P["bend"+k] = angles.elbow;
          P["wrist"+k] = 0;
        }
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
      if (!o.reachL) sleeve(-1);
      if (!P.frontR && !o.reachR) sleeve(1);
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
      if (o.reachL) sleeve(-1);
      if (P.frontR || o.reachR) sleeve(1);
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

  // Procedural characters. All geometry is local to a 1000-unit rig, feet at y=0.
  // A stable seed changes the silhouette and markings, never the frame clock.
  function creature(root, P, o, t) {
    const alien = o.kind === "alien", fish = o.kind === "fish", lion = o.kind === "lion";
    const seed = o.seed ?? 1;
    const vary = i => { const u = Math.sin(seed * 37.17 + i * 73.5) * 13482.94; return u - Math.floor(u); };
    const swatches = alien ? ["#69E4CE","#BB9AFF","#B6ED65","#76CCFA","#FF96CD"] :
      fish ? ["#FF873E","#F95A76","#F9C931","#54E0B7"] : lion ? ["#FFC758","#FFAE47","#F7CF73"] :
      ["#B96F48","#E49A61","#925741","#EAE2D8"];
    const fur = o.color ?? swatches[Math.floor(vary(1)*swatches.length)];
    const accents = lion ? ["#D16F28","#753E37","#AF4352","#DF6335"] :
      fish ? ["#ED4753","#C43C65","#ED4753","#2862AD"] : ["#6965EC","#F65960","#45CDAD","#4790CB"];
    const accent = o.accent ?? (alien ? "#FFD45D" : accents[Math.floor(vary(6)*accents.length)]);
    const shade = mix(fur, ink, .24), light = mix(fur, "#FFFFFF", .47);
    const bob = Math.sin(2.8*t+seed), sway = Math.sin(4*t+seed);
    const body = group(root, `translate(0 ${(alien ? -28+20*bob : fish ? 40*bob : 0)}) rotate(${P.lean + (fish ? 4*sway : 0)} 0 -480) scale(${P.sx} ${P.sy})`);
    function eye(parent, x, y, r, side) {
      const g = group(parent,`translate(${x} ${y}) scale(${r/60})`);
      if (P.happy > .55 || P.lid > .93) path(g,"M-43 6Q0 -48 43 6","none",ink,14);
      else {
        const lid = group(g,`scale(1 ${Math.max(.04,P.eye*(1-P.lid))})`);
        oval(lid,0,0,57,67,"#FFFDF6",ink,9);
        const pupil = group(lid,`translate(${16*P.lookX} ${14*P.lookY})`);
        oval(pupil,0,0,37,46,ink);
        oval(pupil,-11,-17,12,14,"#FFFFFF");
        oval(pupil,11,12,6,6,light);
      }
      const brow = group(g,`translate(0 ${-88-(side<0 ? P.brow : P.browR)}) rotate(${side*P.browTilt})`);
      path(brow,"M-27 0Q0 -13 27 0","none",ink,10);
    }
    function lips(g,x,y,size) {
      const mouth = group(g,`translate(${x} ${y}) scale(${size*P.mouthW} ${size})`);
      const arc = 37*P.smile;
      path(mouth,`M-53 0Q0 ${arc} 53 0Q0 ${arc+120*P.open} -53 0Z`,ink,ink,10);
      if (P.open>.35) oval(mouth,0,arc/2+P.open*42,26,10*P.open,"#FF818D");
    }
    if (fish) {
      const tail = group(body,`translate(-270 -490) rotate(${sway*14}) scale(${.85+.14*bob} 1)`);
      path(tail,"M32 2Q-208 -230 -315 -191Q-279 -22 -216 4Q-285 54 -318 198Q-115 187 32 2Z",accent,ink,15);
      for (const s of [-1,1]) path(tail,`M-55 0Q-156 ${68*s} -222 ${97*s}`,"none",light,12);
      path(body,"M-222 -656Q-137 -949 132 -817L210 -648M-76 -311Q-8 -146 153 -187L150 -330",accent,ink,15);
      const g = group(body,`translate(35 -490) scale(1 ${.92+.18*vary(2)})`);
      path(g,"M-373 0Q-191 -328 147 -270C446 -214 450 184 157 260Q-163 341 -373 0Z",fur,ink,16);
      path(g,"M-195 184Q129 273 362 21Q266 400 -195 184Z",cream);
      for(let i=0; i<2+Math.floor(vary(4)*2);i++) {
        const x = -210+i*103, y=141+i*44;
        path(g,`M${x} ${-y}q${-72-i*8} ${y} 0 ${2*y}`,"none",cream,36);
      }
      const fin = group(g,`translate(-4 19) rotate(${sway*15+P.talk*18})`);
      path(fin,"M0 0Q-149 -46 -183 79Q-115 170 -6 71Z",accent,ink,12);
      path(fin,"M-36 36L-113 66","none",light,12);
      eye(g,199,-64,88,1);
      oval(g,162,65,42,19,"#FF8279");
      lips(g,291,56,.9);
      return;
    }

    const tailAngle = 10*sway;
    if(lion) {
      const tail = group(body,`rotate(${tailAngle} -129 -148)`);
      path(tail,"M-129 -148Q-407 -109 -386 -351","none",ink,48);
      path(tail,"M-129 -148Q-407 -109 -386 -351","none",fur,27);
      path(tail,"M-387 -309Q-505 -388 -425 -449Q-320 -382 -387 -309",accent,ink,11);
    }
    for(const s of [-1,1]) {
      const foot = group(body,`translate(${111*s} -84) rotate(${s*6})`);
      oval(foot,0,-36,77,113,shade,ink,14);
      oval(foot,s*14,13,95,62,fur,ink,14);
      path(foot,"M-36 49v-19M0 53v-22","none",shade,9);
    }
    oval(body,0,-319,245,240,fur,ink,14);
    oval(body,0,-262,155,141,alien ? light : cream);
    for (const s of [-1,1]) {
      const k = s<0 ? "L" : "R";
      const angle = val(o.rig?.["arm"+k] ?? P["arm"+k],t);
      const bend = val(o.rig?.["bend"+k] ?? P["bend"+k],t);
      const arm = group(body,`translate(${174*s} -390) scale(${s} 1) rotate(${-angle})`);
      path(arm,"M0 0V130","none",ink,113);
      path(arm,"M0 0V130","none",shade,88);
      const hand = group(arm,`translate(0 130) rotate(${-bend})`);
      path(hand,"M0 0V93","none",ink,110);
      path(hand,"M0 -2V93","none",fur,85);
      oval(hand,0,94,62,66,fur,ink,12);
      oval(hand,0,104,36,31,alien ? accent : light);
    }
    if(alien) {
      oval(body,0,-288,67,67,ink);
      path(body,"M0 -340L14 -302L53 -288L14 -275L0 -238L-14 -275L-53 -288L-14 -302Z",accent);
    } else {
      path(body,"M-202 -500L198 -500L-2 -311Z",accent,ink,13);
      path(body,"M-76 -410L-4 -348L75 -410","none",cream,12);
    }
    const head = group(body,`translate(0 -664) rotate(${val(o.rig?.head ?? P.tilt ?? 0,t)+bob*2})`);
    if (alien) {
      const count = 1+Math.floor(3*vary(2)), w = 280+vary(3)*65;
      for (const side of [-1,1]) {
        const stalk = group(head,`scale(${side} 1) rotate(${8*sway+vary(5)*20} 100 -149)`);
        path(stalk,"M100 -149Q111 -260 195 -313","none",ink,20);
        oval(stalk,195,-313,43,43,accent,ink,13);
        oval(stalk,185,-326,13,11,cream);
        const ear = group(head,`scale(${side} 1)`);
        path(ear,`M230 -56Q370 -96 ${392+vary(7)*76} -173Q448 44 233 52`,shade,ink,14);
      }
      path(head,`M0 -245Q${w} -249 ${w} -19C${w} 182 137 235 0 235S${-w} 154 ${-w} -19Q${-w} -249 0 -245`,fur,ink,15);
      path(head,"M-179 -173Q-112 -206 -58 -198","none",light,19);
      for(let j=0;j<count;j++){
        const side = j-(count-1)/2;
        eye(head,side*(count===3 ? 161 : 264),-26,count===1 ? 113 : count===2 ? 83 : 65,side);
      }
      for(const s of [-1,1]) for(let i=0;i<3;i++)
        oval(head,(148+35*i)*s,86-12*i,12,10,shade);
      lips(head,0,117,1.27);
    } else {
      if (lion) {
        const mane = group(head,`rotate(${sway*2})`);
        const n = 11+Math.floor(vary(4)*6);
        oval(mane,0,0,319,320,accent,ink,14);
        for (const outline of [true,false]) for(let j=0;j<n;j++){
          const tuft = group(mane,`rotate(${360*j/n})`);
          oval(tuft,0,-268,100,88+vary(j+8)*43,accent,outline?ink:"none",14);
        }
      }
      for (const side of [-1,1]) {
        const r=lion?70:89+vary(3)*22;
        oval(head,212*side,-185,r,r,fur,ink,14);
        oval(head,212*side,-185,r*.57,r*.57,shade);
      }
      oval(head,0,0,291,258,fur,ink,14);
      if(lion) path(head,"M-62 -243Q-15 -211 -5 -155L22 -203L57 -179L81 -239Z",accent);
      for(const s of [-1,1]) eye(head,(110+vary(2)*24)*s,-40,52,s);
      oval(head,0,105,149,107,cream);
      path(head,"M-51 41Q0 16 51 41Q49 87 0 95Q-51 82 -51 41",ink);
      oval(head,-16,47,14,6,"#766575");
      for(const s of [-1,1]) {
        oval(head,191*s,58,36,18,"#FF9182");
        if(lion) for(let i=0;i<3;i++) path(head,`M${100*s} ${89+i*21}l${128*s} ${i*22-17}`,"none",ink,7);
      }
      lips(head,0,122,1.08);
    }
  }
  MASCOTS.alien = { head:[0,-1070], mouth:[0,-547], draw:creature };
  MASCOTS.fish = { head:[0,-845], mouth:[326,-434], draw:creature };
  MASCOTS.lion = { head:[0,-1050], mouth:[0,-542], draw:creature };
  MASCOTS.bear = { head:[0,-960], mouth:[0,-542], draw:creature };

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
    if (o.type === "mascot" && o.kind === "human") {
      if (!OUTFITS.includes(o.outfit ?? "studio")) throw new Error("mascot: human outfit is studio or street");
      if (o.gait !== undefined && !GAITS.includes(o.gait)) throw new Error("mascot: gait is walk or run");
      if (o.speech !== undefined && !["vowels", "phonemes"].includes(o.speech)) throw new Error("mascot: speech is vowels or phonemes");
      if (o.gait && o.rig?.crouch !== undefined) throw new Error("mascot: gait controls the knees, omit crouch");
      for (const key of ["reachL","reachR"]) if (o[key] !== undefined) {
        if (o.gait) throw new Error("mascot: reach needs a front-facing human");
        if (!Array.isArray(o[key]) || o[key].length !== 2 || !o[key].every(MK.isNumericTrack))
          throw new Error(`mascot: ${key} needs [x, y] coordinates or numeric tracks`);
      }
    }
    if (o.type === "mascot" && o.rig !== undefined) {
      const paws = ["alien", "bear", "lion"].includes(o.kind);
      if ((!paws && !["pilot", "cat", "human"].includes(o.kind)) || !o.rig || typeof o.rig !== "object" || Array.isArray(o.rig)) throw new Error("mascot: rig needs an articulated character and a joint map");
      const joints = o.kind === "human" ? HUMAN_JOINTS : paws ? JOINTS.filter(k => k !== "stride") : JOINTS;
      for (const [joint, v] of Object.entries(o.rig)) {
        if (!joints.includes(joint)) throw new Error(`mascot: unknown joint "${joint}" (${joints.join(", ")})`);
        if (!MK.isNumericTrack(v))
          throw new Error(`mascot: ${joint} needs a number or numeric keyframes`);
      }
    }
  }
})();
