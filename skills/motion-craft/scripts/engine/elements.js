// Story elements (2.4): a code-drawn mascot, a before/after compare, a timeline, a promo call to action and feature chips
// that fly in. Loaded after runtime.js and before fx.js (whose scene check must already see these types); the easing table
// comes from fx.js and is read when a frame is drawn. A scene that uses none of them draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, NS, draw, mix } = MK, E = new Proxy({}, { get: (_, k) => window.MK_EASE[k] }), TH = window.MK_THEME ?? {};
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const tnode = (attrs, text, g) => { const n = el("text", attrs, g); n.textContent = text; return n; };
  const isKeys = (v) => Array.isArray(v) && v.length && Array.isArray(v[0]) && typeof v[0][0] === "number";
  const K = Math.max(W, H) / 1280;   // 1 on a 1280-wide landscape canvas, 1.5 on 1080×1920
  let uid = 0;
  // Ids get a prefix and a number; the signature (test/golden.json) strips the number.
  const id = (p) => `${p}${uid++}`;
  const DISPLAY = () => TH.fonts?.display ?? null;
  // A soft drop shadow (one per element per frame).
  function shadow(g, dy = 10, blur = 14, op = 0.22, color = "#0B1020") {
    const fid = id("mkqs"), f = el("filter", { id: fid, x: "-30%", y: "-30%", width: "160%", height: "190%" }, el("defs", {}, g));
    el("feDropShadow", { dx: 0, dy, stdDeviation: blur, "flood-color": color, "flood-opacity": op }, f);
    return `url(#${fid})`;
  }
  // Word wrapping with measured widths; cached on the element by text, size and width.
  function wrap(o, slot, g, text, attrs, maxW) {
    const key = `${text}|${attrs["font-size"]}|${attrs["font-weight"]}|${attrs["font-family"]}|${maxW}`, cache = (o.__wrap ??= {});
    if (cache[slot]?.key === key) return cache[slot];
    const probe = el("text", { ...attrs, x: -9999, y: -9999 }, g), meas = (s) => { probe.textContent = s; return probe.getComputedTextLength(); };
    const lines = [];
    for (const raw of String(text).split("\n")) {
      let cur = "";
      for (const w of raw.split(/\s+/).filter(Boolean)) { const next = cur ? `${cur} ${w}` : w; if (cur && maxW && meas(next) > maxW) { lines.push(cur); cur = w; } else cur = next; }
      lines.push(cur);
    }
    const widths = lines.map(meas); probe.remove();
    return (cache[slot] = { key, lines, widths, w: Math.max(0, ...widths) });
  }
  const textW = (g, s, attrs) => { const p = el("text", { ...attrs, x: -9999, y: -9999 }, g); p.textContent = s; const w = p.getComputedTextLength(); p.remove(); return w; };
  // A spring-like arrival 0 → 1 (overshoots a little), starting at `at`, lasting about `dur` seconds.
  const arrive = (t, at, dur = 0.6, name = "spring") => clamp((E[name] ?? E.outBack)(clamp((t - at) / dur)), -0.2, 1.3);
  // Any CSS colour (#fff, "white", rgb(…)) as [r, g, b] via the browser; null for a gradient or an unknown name.
  const rgbOf = (c, g) => { const p = el("rect", { fill: c }, g), m = String(getComputedStyle(p).fill).match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); p.remove(); return m ? [+m[1], +m[2], +m[3]] : null; };
  const lumOf = ([r, gg, b]) => (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255;
  const pathOf = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

  // ── Mascot ────────────────────────────────────────────────────────────────────────────────

  // mascot: a code-drawn character. { kind: "sprout", x, y (the ground point between its feet), size (height in px), color, accent,
  // pose: "idle" | [[t, "explain"], [t2, "surprised"], …], talk: true | [[t0, t1], …], blink, breathe, flip, look: [[t, [x, y]]],
  // say: "text" | [[t, "text"], [t2, ""], …], bubble: { x, y, w, size, cps, sync, fill, color, side } }.
  // The generic part below turns time into pose parameters (arms, brows, eyes, mouth, hop, squash); a kind only draws them.
  // A new kind is one entry in MASCOTS: { head: [x, y] (top of the head, in its own 1000-unit space), mouth: [x, y], draw(g, P, o) }.
  // Arm angle: degrees from hanging straight down, turning outward (90 = straight out to the side, 180 = straight up); bend turns the
  // forearm further the same way. front: the arm is drawn over the body (a hand at the chin).
  const POSES = {
    idle: { armL: 20, armR: 20, bendL: 10, bendR: 10, brow: 0, browR: 0, browTilt: 0, lookX: 0, lookY: 0.1, smile: 0.6, open: 0, mouthW: 1, eye: 1, iris: 1, happy: 0, lid: 0, lean: 0, frontR: 0 },
    curious: { armL: 18, armR: 150, bendL: 8, bendR: 34, brow: 8, browR: 36, browTilt: 0, lookX: -0.55, lookY: -0.55, smile: 0.25, open: 0.12, mouthW: 0.55, eye: 1.03, iris: 1, happy: 0, lid: 0, lean: -6, frontR: 0 },
    explain: { armL: 20, armR: 72, bendL: 10, bendR: 62, brow: 10, browR: 10, browTilt: 0, lookX: 0.5, lookY: 0, smile: 0.55, open: 0, mouthW: 1, eye: 1, iris: 1, happy: 0, lid: 0, lean: 4, frontR: 0 },
    surprised: { armL: 118, armR: 118, bendL: -28, bendR: -28, brow: 34, browR: 34, browTilt: 8, lookX: 0, lookY: 0, smile: 0, open: 0.8, mouthW: 0.5, eye: 1.12, iris: 0.7, happy: 0, lid: 0, lean: 0, frontR: 0 },
    celebrate: { armL: 140, armR: 140, bendL: 18, bendR: 18, brow: 18, browR: 18, browTilt: 0, lookX: 0, lookY: 0, smile: 1, open: 0.62, mouthW: 1.25, eye: 1, iris: 1, happy: 1, lid: 0, lean: 0, frontR: 0 },
    wave: { armL: 20, armR: 146, bendL: 10, bendR: 34, brow: 12, browR: 12, browTilt: 0, lookX: 0.15, lookY: 0, smile: 0.85, open: 0.2, mouthW: 1.05, eye: 1, iris: 1, happy: 0, lid: 0, lean: 3, frontR: 0 },
    think: { armL: 24, armR: 6, bendL: 12, bendR: -150, brow: -6, browR: 14, browTilt: -10, lookX: 0.55, lookY: -0.6, smile: 0.1, open: 0, mouthW: 0.6, eye: 1, iris: 1, happy: 0, lid: 0.22, lean: -3, frontR: 1 },
    sad: { armL: 8, armR: 8, bendL: 4, bendR: 4, brow: 2, browR: 2, browTilt: 18, lookX: 0, lookY: 0.55, smile: -0.7, open: 0, mouthW: 0.8, eye: 1, iris: 1, happy: 0, lid: 0.32, lean: 0, frontR: 0 },
  };
  // Motion that belongs to a pose: q = seconds since the pose began, talk = 0..1 how much the mouth is moving now.
  const POSE_MOTION = {
    explain: (q, talk) => ({ bendR: 12 * Math.sin(q * 5.2) * (0.35 + talk), armR: 6 * Math.sin(q * 2.6) }),
    curious: (q) => ({ bendR: 9 * Math.sin(q * 11) * clamp(Math.sin(q * 1.7) * 2), lean: 1.5 * Math.sin(q * 1.4) }),
    surprised: (q) => ({ hop: q < 0.5 ? 150 * Math.sin((Math.PI * q) / 0.5) : 0 }),
    celebrate: (q) => { const p = (q / 0.56) % 1; return { hop: 90 * Math.sin(Math.PI * p), armL: 10 * Math.sin(q * 11), armR: -10 * Math.sin(q * 11), land: (1 - Math.sin(Math.PI * p)) ** 6 }; },
    wave: (q) => ({ bendR: 26 * Math.sin(q * 9) }),
    think: (q) => ({ lookX: 0.08 * Math.sin(q * 0.9) }),
  };
  const MASCOTS = MK.mascots;
  // The default kind: a bean-shaped buddy with a sprout on its head. Space: 1000 units tall, feet on y = 0, up is negative.
  MASCOTS.sprout = {
    head: [0, -1010], mouth: [0, -470],
    draw(g, P, o) {
      const col = P.color, light = mix(col, "#FFFFFF", 0.38), dark = mix(col, "#000000", 0.3), line = mix(col, "#10121E", 0.55), ink = "#1C1830";
      const defs = el("defs", {}, g), gb = id("mkqb"), gl = id("mkql"), gc = id("mkqc"), gk = id("mkqk");
      const body = el("radialGradient", { id: gb, cx: 0.36, cy: 0.26, r: 0.95 }, defs);
      el("stop", { offset: 0, "stop-color": light }, body); el("stop", { offset: 0.5, "stop-color": col }, body); el("stop", { offset: 1, "stop-color": dark }, body);
      const leafG = el("linearGradient", { id: gl, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      el("stop", { offset: 0, "stop-color": mix(P.accent, "#FFFFFF", 0.25) }, leafG); el("stop", { offset: 1, "stop-color": mix(P.accent, "#000000", 0.18) }, leafG);
      const cheek = el("radialGradient", { id: gc }, defs);
      el("stop", { offset: 0, "stop-color": "#FF7F8E", "stop-opacity": 0.75 }, cheek); el("stop", { offset: 1, "stop-color": "#FF7F8E", "stop-opacity": 0 }, cheek);
      const BODY = "M0,-905 C205,-905 318,-745 322,-530 C326,-310 296,-96 0,-92 C-296,-96 -326,-310 -322,-530 C-318,-745 -205,-905 0,-905 Z";
      el("path", { d: BODY }, el("clipPath", { id: gk }, defs));

      // Ground shadow: not squashed with the body; smaller and lighter while in the air.
      const air = clamp(P.hop / 260);
      el("ellipse", { cx: 0, cy: P.hop, rx: 250 * (1 - 0.35 * air) * P.sx, ry: 30 * (1 - 0.3 * air), fill: "#0B1020", opacity: (0.2 * (1 - 0.5 * air)).toFixed(3) }, g);
      // Everything else squashes and stretches about the feet.
      const bodyG = el("g", { transform: `rotate(${P.lean.toFixed(2)} 0 -100) scale(${P.sx.toFixed(4)} ${P.sy.toFixed(4)})` }, g);
      // Arms: tapered, filled shapes with a mitten hand (not lines). Behind the body unless the pose brings the hand in front.
      const arm = (side, a, bend, parent) => {
        const S = [side * 268, -440], d1 = [side * Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], E1 = [S[0] + 128 * d1[0], S[1] + 128 * d1[1]];
        const a2 = ((a + bend) * Math.PI) / 180, d2 = [side * Math.sin(a2), Math.cos(a2)], Hd = [E1[0] + 118 * d2[0], E1[1] + 118 * d2[1]];
        // A soft noodle: one smooth curve through the elbow, an outline stroke under a fill stroke (robust at any bend).
        const d = `M${S[0]},${S[1]} Q${(2 * E1[0] - (S[0] + Hd[0]) / 2).toFixed(1)},${(2 * E1[1] - (S[1] + Hd[1]) / 2).toFixed(1)} ${Hd[0].toFixed(1)},${Hd[1].toFixed(1)}`, ag = el("g", {}, parent);
        el("path", { d, fill: "none", stroke: line, "stroke-width": 104, "stroke-linecap": "round" }, ag);
        el("path", { d, fill: "none", stroke: col, "stroke-width": 90, "stroke-linecap": "round" }, ag);
        el("path", { d, fill: "none", stroke: light, "stroke-width": 26, "stroke-linecap": "round", opacity: 0.35, transform: `translate(${-side * 14} -12)` }, ag);
        // Mitten: a round hand with a thumb on the side that faces up.
        const ang = Math.atan2(d2[1], d2[0]), th = ang - side * 1.1;
        el("circle", { cx: Hd[0] + 26 * Math.cos(th) + 8 * d2[0], cy: Hd[1] + 26 * Math.sin(th) + 8 * d2[1], r: 28, fill: light, stroke: line, "stroke-width": 7 }, ag);
        el("circle", { cx: Hd[0] + 14 * d2[0], cy: Hd[1] + 14 * d2[1], r: 58, fill: light, stroke: line, "stroke-width": 7 }, ag);
      };
      arm(-1, P.armL, P.bendL, bodyG);
      if (P.frontR < 0.5) arm(1, P.armR, P.bendR, bodyG);
      // Feet.
      for (const s of [-1, 1]) el("ellipse", { cx: s * 118, cy: -58, rx: 98, ry: 58, fill: dark, stroke: line, "stroke-width": 7 }, bodyG);
      // Sprout: a stem and two leaves that sway and lag behind the hop (secondary motion).
      const sprout = el("g", { transform: `rotate(${P.leaf.toFixed(2)} 0 -895)` }, bodyG);
      el("path", { d: "M0,-890 C-4,-930 6,-965 16,-1000", fill: "none", stroke: mix(P.accent, "#000000", 0.3), "stroke-width": 16, "stroke-linecap": "round" }, sprout);
      const leaf = (rot, s) => { const lg = el("g", { transform: `translate(16 -998) rotate(${rot}) scale(${s})` }, sprout); el("path", { d: "M0,0 C28,-52 104,-66 150,-30 C106,12 34,24 0,0 Z", fill: `url(#${gl})`, stroke: mix(P.accent, "#000000", 0.35), "stroke-width": 6, "stroke-linejoin": "round" }, lg); el("path", { d: "M8,-4 C50,-24 92,-30 126,-28", fill: "none", stroke: mix(P.accent, "#FFFFFF", 0.45), "stroke-width": 5, "stroke-linecap": "round", opacity: 0.8 }, lg); };
      leaf(-18 + P.leaf * 0.4, 1); leaf(200 - P.leaf * 0.5, 0.78);
      // Body: shaded, with a thin darker outline, a rim shadow on the lower right and a highlight on the upper left.
      el("path", { d: BODY, fill: `url(#${gb})`, stroke: line, "stroke-width": 8 }, bodyG);
      const inside = el("g", { "clip-path": `url(#${gk})` }, bodyG);
      el("ellipse", { cx: 120, cy: -250, rx: 330, ry: 260, fill: dark, opacity: 0.18 }, inside);
      el("ellipse", { cx: 0, cy: -255, rx: 175, ry: 120, fill: light, opacity: 0.35 }, inside);
      el("ellipse", { cx: -150, cy: -770, rx: 76, ry: 40, fill: "#FFFFFF", opacity: 0.4, transform: "rotate(-38 -150 -770)" }, inside);
      el("circle", { cx: -78, cy: -828, r: 14, fill: "#FFFFFF", opacity: 0.5 }, inside);
      // Cheeks.
      for (const s of [-1, 1]) el("ellipse", { cx: s * 205, cy: -505, rx: 70, ry: 44, fill: `url(#${gc})` }, bodyG);
      // Eyes: whites, a large iris that looks where the pose looks, two highlights; a lid of body color comes down to blink.
      const face = el("g", {}, bodyG), ex = 112, ey = -612;
      for (const s of [-1, 1]) {
        const cx = s * ex, rx = 70 * P.eye, ry = 86 * P.eye, eg = el("g", {}, face);
        if (P.happy > 0.5) { el("path", { d: `M${cx - 54},${ey + 18} Q${cx},${ey - 52} ${cx + 54},${ey + 18}`, fill: "none", stroke: ink, "stroke-width": 20, "stroke-linecap": "round" }, eg); continue; }
        const cid = id("mkqe");
        el("ellipse", { cx, cy: ey, rx, ry }, el("clipPath", { id: cid }, defs));
        el("ellipse", { cx, cy: ey, rx, ry, fill: "#FFFFFF", stroke: line, "stroke-width": 6 }, eg);
        const inner = el("g", { "clip-path": `url(#${cid})` }, eg), ix = cx + P.lookX * 24 + s * 4, iy = ey + P.lookY * 24 + 6, ir = 50 * P.iris;
        el("ellipse", { cx: ix, cy: iy, rx: ir, ry: ir * 1.14, fill: ink }, inner);
        el("ellipse", { cx: ix, cy: iy + ir * 0.45, rx: ir * 0.72, ry: ir * 0.5, fill: mix(col, "#1C1830", 0.35), opacity: 0.55 }, inner);
        el("circle", { cx: ix - ir * 0.34, cy: iy - ir * 0.42, r: ir * 0.32, fill: "#FFFFFF" }, inner);
        el("circle", { cx: ix + ir * 0.32, cy: iy + ir * 0.34, r: ir * 0.14, fill: "#FFFFFF", opacity: 0.85 }, inner);
        // Upper shadow inside the eye, then the lid.
        el("ellipse", { cx, cy: ey - ry * 0.95, rx: rx * 1.1, ry: ry * 0.35, fill: line, opacity: 0.08 }, inner);
        if (P.lid > 0.02) {
          const ly = ey - ry + 2 * ry * clamp(P.lid);
          el("rect", { x: cx - rx - 4, y: ey - ry - 8, width: 2 * rx + 8, height: ly - (ey - ry - 8), fill: col }, inner);
          el("line", { x1: cx - rx, y1: ly, x2: cx + rx, y2: ly, stroke: line, "stroke-width": 9, "stroke-linecap": "round" }, inner);
        }
      }
      // Brows: short, thick, rounded; raised and tilted by the pose.
      for (const s of [-1, 1]) {
        const lift = (s > 0 ? P.browR : P.brow) + 0, by = ey - 118 - lift * 1.6, tilt = P.browTilt * s;
        el("path", { d: `M${s * ex - 46},${by + 8} Q${s * ex},${by - 14} ${s * ex + 46},${by + 8}`, fill: "none", stroke: ink, "stroke-width": 20, "stroke-linecap": "round", transform: `rotate(${tilt.toFixed(2)} ${s * ex} ${by})` }, face);
      }
      // Mouth: a smile line when closed; an open mouth with a tongue when talking or excited.
      const mw = 118 * P.mouthW, sm = P.smile, op = clamp(P.open), my = -462, cy = my - sm * 22;
      if (op < 0.06) el("path", { d: `M${-mw / 2},${cy} Q0,${my + sm * 48} ${mw / 2},${cy}`, fill: "none", stroke: ink, "stroke-width": 15, "stroke-linecap": "round" }, face);
      else {
        const top = my + sm * 18 - op * 34 * (1 - Math.max(0, sm)), bot = my + sm * 30 + op * 150, d = `M${-mw / 2},${cy} Q0,${top} ${mw / 2},${cy} Q0,${bot} ${-mw / 2},${cy} Z`, mid = id("mkqo");
        el("path", { d }, el("clipPath", { id: mid }, defs));
        el("path", { d, fill: "#4A1730", stroke: ink, "stroke-width": 10, "stroke-linejoin": "round" }, face);
        const mg = el("g", { "clip-path": `url(#${mid})` }, face);
        el("ellipse", { cx: 0, cy: (top + bot) / 2 + (bot - top) * 0.42, rx: mw * 0.36, ry: (bot - top) * 0.32, fill: "#FF7D8E" }, mg);
        if (sm > 0.4 && op > 0.3) el("rect", { x: -mw * 0.3, y: cy - 30, width: mw * 0.6, height: 30 + (top - cy) * 0.2 + 18, rx: 8, fill: "#FFFFFF" }, mg);
      }
      if (P.frontR >= 0.5) arm(1, P.armR, P.bendR, bodyG);
    },
  };
  // Shared parts for kinds after sprout (sprout keeps its own drawing so its frames stay the same): eyes, brows, cheeks and mouth
  // drawn from the pose parameters, and noodle arms with mitten hands. F: { ex, ey (eye centres ±ex), er (eye scale), my (mouth y),
  // mw (mouth width), col, line, ink, light, lid (the eyelid color) }.
  function kindFace(face, defs, P, F) {
    const { ex, ey, er = 1, my, mw: mw0 = 118, line, ink } = F;
    for (const s of [-1, 1]) {
      const cx = s * ex, rx = 70 * er * P.eye, ry = 86 * er * P.eye, eg = el("g", {}, face);
      if (P.happy > 0.5) { el("path", { d: `M${cx - 54 * er},${ey + 18} Q${cx},${ey - 52 * er} ${cx + 54 * er},${ey + 18}`, fill: "none", stroke: ink, "stroke-width": 20, "stroke-linecap": "round" }, eg); continue; }
      const cid = id("mkqe");
      el("ellipse", { cx, cy: ey, rx, ry }, el("clipPath", { id: cid }, defs));
      el("ellipse", { cx, cy: ey, rx, ry, fill: "#FFFFFF", stroke: line, "stroke-width": 6 }, eg);
      const inner = el("g", { "clip-path": `url(#${cid})` }, eg), ix = cx + P.lookX * 24 * er + s * 4, iy = ey + P.lookY * 24 * er + 6, ir = 50 * er * P.iris;
      el("ellipse", { cx: ix, cy: iy, rx: ir, ry: ir * 1.14, fill: ink }, inner);
      el("circle", { cx: ix - ir * 0.34, cy: iy - ir * 0.42, r: ir * 0.32, fill: "#FFFFFF" }, inner);
      el("circle", { cx: ix + ir * 0.32, cy: iy + ir * 0.34, r: ir * 0.14, fill: "#FFFFFF", opacity: 0.85 }, inner);
      if (P.lid > 0.02) {
        const ly = ey - ry + 2 * ry * clamp(P.lid);
        el("rect", { x: cx - rx - 4, y: ey - ry - 8, width: 2 * rx + 8, height: ly - (ey - ry - 8), fill: F.lid ?? F.col }, inner);
        el("line", { x1: cx - rx, y1: ly, x2: cx + rx, y2: ly, stroke: line, "stroke-width": 9, "stroke-linecap": "round" }, inner);
      }
    }
    for (const s of [-1, 1]) {
      const by = ey - 118 * er - (s > 0 ? P.browR : P.brow) * 1.6;
      el("path", { d: `M${s * ex - 46},${by + 8} Q${s * ex},${by - 14} ${s * ex + 46},${by + 8}`, fill: "none", stroke: ink, "stroke-width": 20, "stroke-linecap": "round", transform: `rotate(${(P.browTilt * s).toFixed(2)} ${s * ex} ${by})` }, face);
    }
    if (F.cheek !== false) for (const s of [-1, 1]) el("ellipse", { cx: s * (ex + 92 * er), cy: ey + 105 * er, rx: 62, ry: 38, fill: "#FF7F8E", opacity: 0.35 }, face);
    const mw = mw0 * P.mouthW, sm = P.smile, op = clamp(P.open), cy = my - sm * 22;
    if (op < 0.06) el("path", { d: `M${-mw / 2},${cy} Q0,${my + sm * 48} ${mw / 2},${cy}`, fill: "none", stroke: ink, "stroke-width": 15, "stroke-linecap": "round" }, face);
    else {
      const top = my + sm * 18 - op * 34 * (1 - Math.max(0, sm)), bot = my + sm * 30 + op * 150, d = `M${-mw / 2},${cy} Q0,${top} ${mw / 2},${cy} Q0,${bot} ${-mw / 2},${cy} Z`, mid = id("mkqo");
      el("path", { d }, el("clipPath", { id: mid }, defs));
      el("path", { d, fill: "#4A1730", stroke: ink, "stroke-width": 10, "stroke-linejoin": "round" }, face);
      el("ellipse", { cx: 0, cy: (top + bot) / 2 + (bot - top) * 0.42, rx: mw * 0.36, ry: (bot - top) * 0.32, fill: "#FF7D8E" }, el("g", { "clip-path": `url(#${mid})` }, face));
    }
  }
  function kindArm(parent, side, a, bend, S, len, F) {
    const d1 = [side * Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], E1 = [S[0] + len * d1[0], S[1] + len * d1[1]];
    const a2 = ((a + bend) * Math.PI) / 180, d2 = [side * Math.sin(a2), Math.cos(a2)], Hd = [E1[0] + len * 0.92 * d2[0], E1[1] + len * 0.92 * d2[1]];
    const d = `M${S[0]},${S[1]} Q${(2 * E1[0] - (S[0] + Hd[0]) / 2).toFixed(1)},${(2 * E1[1] - (S[1] + Hd[1]) / 2).toFixed(1)} ${Hd[0].toFixed(1)},${Hd[1].toFixed(1)}`, ag = el("g", {}, parent), w = F.armW ?? 90;
    el("path", { d, fill: "none", stroke: F.line, "stroke-width": w + 14, "stroke-linecap": "round" }, ag);
    el("path", { d, fill: "none", stroke: F.col, "stroke-width": w, "stroke-linecap": "round" }, ag);
    el("circle", { cx: Hd[0] + 14 * d2[0], cy: Hd[1] + 14 * d2[1], r: w * 0.62, fill: F.light, stroke: F.line, "stroke-width": 7 }, ag);
  }
  // Ghost: a floating sheet with a wavy hem that ripples, short arms and no feet; it bobs in the air above its shadow.
  MASCOTS.ghost = {
    head: [0, -1060], mouth: [0, -500], color: "#EEF0FB",
    draw(g, P, o, t) {
      const col = P.color, light = mix(col, "#FFFFFF", 0.6), shade = mix(col, "#6B5FA8", 0.22), line = mix(col, "#2A2450", 0.6), ink = "#1C1830";
      const defs = el("defs", {}, g), gb = id("mkgb"), bob = 60 + 26 * Math.sin(t * 2.2);
      const grad = el("radialGradient", { id: gb, cx: 0.38, cy: 0.25, r: 0.9 }, defs);
      el("stop", { offset: 0, "stop-color": light }, grad); el("stop", { offset: 0.6, "stop-color": col }, grad); el("stop", { offset: 1, "stop-color": shade }, grad);
      const air = clamp((bob + P.hop) / 300);
      el("ellipse", { cx: 0, cy: P.hop, rx: 210 * (1 - 0.3 * air), ry: 26, fill: "#0B1020", opacity: (0.16 * (1 - 0.4 * air)).toFixed(3) }, g);
      const bodyG = el("g", { transform: `translate(0 ${-bob.toFixed(1)}) rotate(${P.lean.toFixed(2)} 0 -500) scale(${P.sx.toFixed(4)} ${P.sy.toFixed(4)})` }, g);
      kindArm(bodyG, -1, P.armL, P.bendL, [-262, -520], 92, { col, light, line, armW: 76 });
      if (P.frontR < 0.5) kindArm(bodyG, 1, P.armR, P.bendR, [262, -520], 92, { col, light, line, armW: 76 });
      // The hem: five scallops whose depth ripples along with time.
      let d = "M-300,-560 C-300,-800 -170,-960 0,-960 C170,-960 300,-800 300,-560 L300,-170";
      for (let i = 0; i < 5; i++) { const x0 = 300 - i * 120, x1 = x0 - 120, dep = 70 + 26 * Math.sin(t * 3.1 + i * 1.3); d += ` Q${x0 - 60},${(-170 + dep).toFixed(1)} ${x1},-170`; }
      d += " Z";
      el("path", { d, fill: `url(#${gb})`, stroke: line, "stroke-width": 8, "stroke-linejoin": "round" }, bodyG);
      el("ellipse", { cx: -140, cy: -820, rx: 70, ry: 36, fill: "#FFFFFF", opacity: 0.55, transform: "rotate(-40 -140 -820)" }, bodyG);
      kindFace(el("g", {}, bodyG), defs, P, { ex: 108, ey: -640, er: 0.92, my: -480, mw: 104, col, line, ink });
      if (P.frontR >= 0.5) kindArm(bodyG, 1, P.armR, P.bendR, [262, -520], 92, { col, light, line, armW: 76 });
    },
  };
  // Cube: a little box with a lighter top and a darker side, small feet and an antenna whose ball sways and lags behind a hop.
  MASCOTS.cube = {
    head: [0, -1020], mouth: [0, -330], color: "#5B8DEF",
    draw(g, P, o) {
      const col = P.color, light = mix(col, "#FFFFFF", 0.4), top = mix(col, "#FFFFFF", 0.25), side = mix(col, "#000000", 0.25), line = mix(col, "#10121E", 0.6), ink = "#1C1830";
      const defs = el("defs", {}, g), air = clamp(P.hop / 260);
      el("ellipse", { cx: 30, cy: P.hop, rx: 300 * (1 - 0.35 * air) * P.sx, ry: 32 * (1 - 0.3 * air), fill: "#0B1020", opacity: (0.2 * (1 - 0.5 * air)).toFixed(3) }, g);
      const bodyG = el("g", { transform: `rotate(${P.lean.toFixed(2)} 0 -100) scale(${P.sx.toFixed(4)} ${P.sy.toFixed(4)})` }, g);
      const F = { col, light, line, armW: 80 };
      kindArm(bodyG, -1, P.armL, P.bendL, [-290, -430], 120, F);
      if (P.frontR < 0.5) kindArm(bodyG, 1, P.armR, P.bendR, [330, -430], 120, F);
      for (const s of [-1, 1]) el("rect", { x: s * 150 - 70, y: -120, width: 140, height: 90, rx: 40, fill: side, stroke: line, "stroke-width": 7 }, bodyG);
      // Antenna (behind the top face): a stem and a ball that sways (secondary motion).
      const ant = el("g", { transform: `rotate(${(P.leaf * 1.4).toFixed(2)} 30 -810)` }, bodyG);
      el("path", { d: "M30,-810 L30,-930", stroke: line, "stroke-width": 14, "stroke-linecap": "round" }, ant);
      el("circle", { cx: 30, cy: -955, r: 38, fill: P.accent === "#6CC26A" && !o.accent ? "#FFD166" : P.accent, stroke: line, "stroke-width": 7 }, ant);
      // Top and side faces (an oblique box), then the front.
      el("path", { d: "M-300,-760 L-230,-830 L370,-830 L300,-760 Z", fill: top, stroke: line, "stroke-width": 8, "stroke-linejoin": "round" }, bodyG);
      el("path", { d: "M300,-760 L370,-830 L370,-200 L300,-130 Z", fill: side, stroke: line, "stroke-width": 8, "stroke-linejoin": "round" }, bodyG);
      el("rect", { x: -300, y: -760, width: 600, height: 630, rx: 46, fill: col, stroke: line, "stroke-width": 8 }, bodyG);
      el("rect", { x: -262, y: -722, width: 150, height: 40, rx: 20, fill: "#FFFFFF", opacity: 0.35 }, bodyG);
      kindFace(el("g", {}, bodyG), defs, P, { ex: 125, ey: -520, er: 0.95, my: -330, mw: 120, col, line, ink });
      if (P.frontR >= 0.5) kindArm(bodyG, 1, P.armR, P.bendR, [290, -430], 120, F);
    },
  };
  MK.mascotPoses = POSES;
  // Mouth movement 0..1 at time t. From narration word times when there are any (each syllable opens and closes the mouth),
  // otherwise a chatter at about five syllables a second inside the given ranges.
  function talkAt(o, t, mouth) {
    if (!o.talk) return 0;
    const [t0, t1] = o.show ?? [0, 1e9], ranges = o.talk === true ? [[t0, t1]] : o.talk;
    const inside = (x) => ranges.some((r) => x >= r[0] && x <= r[1]);
    if (!inside(t)) return 0;
    if (o.visemes) {
      const index = o.visemes.findIndex(([a,b]) => a <= t && t < b);
      if (index < 0) return 0;
      const [start, end, jaw, width, smile] = o.visemes[index], prev = o.visemes[index-1];
      // Brief coarticulation between adjacent phones, with a hard seal on M/B/P.
      const mix = jaw && prev && start-prev[1] < .025 ? clamp((t-start)/Math.min(.035,(end-start)/3)) : 1;
      mouth.shape = [jaw,width,smile].map((v,k) => mix === 1 ? v : lerp(prev[k+2],v,mix));
      return mouth.shape[0];
    }
    const Wd = window.MK_WORDS ?? [];
    if (Wd.length && o.chatter !== true) {
      for (let i = 0; i < Wd.length; i++) {
        const [w, s, e0] = Wd[i], e = e0 ?? s + 0.3;
        if (t < s) break;
        if (t <= e && inside(s)) {
          const turkish = o.speech === "vowels" && /^tr/i.test(window.MK_LANG);
          const sounds = turkish ? String(w).toLocaleLowerCase("tr").match(/[aeıioöuüâîû]/g) ?? [] :
            String(w).toLowerCase().match(/[aeiouyıöüâêîôûäëïàèéìòù]+/g) ?? [];
          const ph = ((t - s) / Math.max(0.05, e - s)) * Math.max(1, sounds.length);
          mouth.vowel = sounds[Math.floor(ph)]?.[0];
          return Math.sin(Math.PI * (ph % 1)) ** 0.7 * (0.65 + 0.35 * rnd(i, 7));
        }
      }
      return 0;
    }
    return Math.abs(Math.sin(t * Math.PI * 5.2)) * (0.55 + 0.45 * Math.sin(t * 2.3) ** 2);
  }
  function poseParams(o, t) {
    const keys = isKeys(o.pose) ? o.pose : [[o.show?.[0] ?? 0, o.pose ?? "idle"]], mouth = {}, talk = talkAt(o, t, mouth);
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const one = (j) => { const name = keys[j][1], q = Math.max(0, t - keys[j][0]), P = { ...(POSES[name] ?? POSES.idle), hop: 0, land: 0 }, m = POSE_MOTION[name]?.(q, talk) ?? {}; for (const k in m) P[k] = (P[k] ?? 0) + m[k]; return P; };
    const blending = i > 0 && o.blend !== 0;
    const cur = one(i), k = blending ? E.springSoft(clamp((t - keys[i][0]) / (o.blend ?? 0.42))) : 1, prev = blending ? one(i - 1) : cur, P = {};
    for (const key in cur) P[key] = lerp(prev[key] ?? 0, cur[key], k);
    // The pose's own hop belongs to that pose only: the previous pose's hop fades out quickly instead of blending.
    P.hop = cur.hop + (prev.hop ?? 0) * Math.max(0, 1 - (t - keys[i][0]) / 0.15) * (blending ? 1 : 0);
    P.frontR = k > 0.5 ? cur.frontR : prev.frontR;
    // Look override.
    if (o.look !== undefined) { const lk = val(o.look, t); if (Array.isArray(lk)) { P.lookX = lk[0]; P.lookY = lk[1]; } }
    // Squash and stretch: on every pose change (and on arrival) the body squashes, stretches, and settles.
    const changes = [...new Set(keys.map((x) => x[0]).concat([o.show?.[0] ?? 0]))];   // arrival once, even when the first key is at show[0]
    let sq = 0; for (const c of changes) { const q = t - c; if (q >= 0 && q < 1.2) sq += 0.11 * Math.exp(-5.5 * q) * Math.cos(13 * q); }
    sq += 0.09 * (P.land ?? 0);
    // Idle breathing.
    const br = o.breathe === false ? 0 : 0.014 * Math.sin((2 * Math.PI * t) / 2.7);
    P.sy = (1 - sq) * (1 + br); P.sx = (1 + sq * 0.8) * (1 - br * 0.6);
    P.lean += o.breathe === false ? 0 : 1.1 * Math.sin(t * 1.15);
    // Mouth: talking opens it by syllable and rounds it a little.
    P.open = Math.max(P.open, talk * 0.68); P.mouthW *= 1 - talk * 0.22; P.smile *= 1 - talk * 0.45;
    // Optional spelling-based vowel shapes, driven by the same syllable as the jaw.
    if (o.kind === "human" && o.speech === "vowels" && mouth.vowel) {
      const round = /[oöuüôûòù]/.test(mouth.vowel), wide = /[eiäëïèéì]/.test(mouth.vowel);
      P.mouthW *= 1 + talk * (round ? -0.54 : wide ? 0.65 : 0.25);
      P.open *= 1 + talk * (wide ? -0.28 : 0.68);
    }
    if (mouth.shape) [P.open, P.mouthW, P.smile] = mouth.shape;
    if (o.expressions) {
      const mood = o.expressions.find(([a,b]) => t >= a && t < b)?.[2];
      if (!mouth.shape) P.open = 0;
      if (mood === "angry" || mood === "sad") {
        P.smile = -.55;
        P.browTilt = mood === "angry" ? -23 : 18;
      } else if (mood === "happy" || mood === "excited") P.smile += .35;
    }
    // Blinks: every 2.6–4.2 s at seeded times, and one just after each pose change; none in a happy-eyes pose.
    let lid = 0;
    if (o.blink !== false) {
      const t0 = o.show?.[0] ?? 0, every = Math.max(0.5, typeof o.blink === "number" ? o.blink : 3.4), seed = (o.seed ?? 1) + 3;
      for (let n = 0, tb = t0 + 1.1; tb <= t + 0.2 && n < 1e5; n++, tb += every * (0.75 + 0.5 * rnd(n, seed))) { const q = t - tb; if (q >= 0 && q < 0.17) lid = Math.max(lid, Math.sin((Math.PI * q) / 0.17)); }
      for (const c of keys.slice(1).map((x) => x[0])) { const q = t - c - 0.04; if (q >= 0 && q < 0.15) lid = Math.max(lid, Math.sin((Math.PI * q) / 0.15)); }
    }
    P.lid = Math.max(P.lid, lid);
    // Hop speed bends the sprout the other way (it lags behind the body).
    const hopPrev = (() => { const tp = t - 1 / 30, j = Math.max(0, keys.findLastIndex?.((x) => tp >= x[0]) ?? 0), name = keys[j][1]; return POSE_MOTION[name]?.(Math.max(0, tp - keys[j][0]), 0)?.hop ?? 0; })();
    P.leaf = 6 * Math.sin(t * 2.1 + 0.7) + clamp((P.hop - hopPrev) * 0.9, -26, 26) - (P.sy - 1) * 90;
    P.talk = talk; P.color = o.color ?? C.teal; P.accent = o.accent ?? "#6CC26A";
    return P;
  }
  draw.mascot = (o, t, g) => {
    const kind = MASCOTS[o.kind ?? "sprout"], size = val(o.size ?? 420 * K, t), s = size / 1000, x = val(o.x ?? W / 2, t), y = val(o.y ?? H * 0.9, t), P = poseParams(o, t), flip = o.flip ? -1 : 1;
    if (kind.color && o.color === undefined) P.color = kind.color;
    if (o.panel) g = draw.panel(o.panel, t, g);
    const root = el("g", { transform: `translate(${x.toFixed(2)} ${(y - P.hop * s).toFixed(2)}) scale(${(s * flip).toFixed(5)} ${s.toFixed(5)})` }, g);
    kind.draw(root, P, o, t);
    bubble(o, t, g, x, y - P.hop * s, s, flip, kind);
  };
  // Speech bubble with typewriter text. say: "text" or [[t, "text"], …] ("" hides it). The box is sized for the whole text, so it
  // does not grow while typing; cps is characters per second (default 28), or sync: true reveals each word when it is spoken.
  function bubble(o, t, g, x, gy, s, flip, kind) {
    if (o.say === undefined) return;
    const keys = isKeys(o.say) ? o.say : [[o.show?.[0] ?? 0, o.say]];
    let i = -1; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    if (i < 0) return;
    let text = String(keys[i][1] ?? ""), tk = keys[i][0], closing = 0;
    // An empty text closes the bubble: the previous one shrinks away over 0.2 s.
    if (!text) { if (i === 0 || t - tk > 0.2 || !keys[i - 1][1]) return; closing = (t - tk) / 0.2; text = String(keys[i - 1][1]); tk = keys[i - 1][0]; }
    const B = o.bubble ?? {}, fs = B.size ?? Math.max(22 * K, size2(s)), pad = fs * 0.75, maxW = B.w ?? Math.min(W * 0.84, Math.max(fs * 12, 1000 * s * 1.25));
    const attrs = { "font-size": fs, "font-weight": B.weight ?? 800, "font-family": B.font ?? TH.fonts?.body ?? null };
    const L = wrap(o, "bubble" + i, g, text, attrs, maxW - 2 * pad), lh = fs * 1.22, bw = L.w + 2 * pad, bh = L.lines.length * lh + 2 * pad - (lh - fs);
    // Where the tail points: just above the head (or the mouth for side bubbles).
    const head = kind.head, tipX = x + head[0] * s * flip, tipY = gy + head[1] * s - 14 * K;
    const cx = B.x ?? clamp(x + flip * 1000 * s * 0.16, bw / 2 + 24 * K, W - bw / 2 - 24 * K), cy = B.y ?? (tipY - 46 * K - bh / 2);
    const bx = cx - bw / 2, by = cy - bh / 2, k0 = arrive(t, tk, 0.42, "outBack"), k = closing ? 1 - E.inCubic(clamp(closing)) : k0;
    if (k <= 0.01) return;
    const baseX = clamp(tipX, bx + bw * 0.22, bx + bw * 0.78), bot = by + bh, tail = clamp(tipY - bot, 0, 140 * K), side = tipX >= cx ? 1 : -1;
    const piv = [baseX, bot + tail], bgG = el("g", { transform: `translate(${piv[0]} ${piv[1]}) scale(${k.toFixed(4)}) rotate(${((1 - k) * -6).toFixed(2)}) translate(${-piv[0]} ${-piv[1]})`, opacity: clamp(k * 2).toFixed(3) }, g);
    const fill = B.fill ?? "#FFFFFF", ink = B.color ?? "#1E2233", r = Math.min(bh / 2, fs * 1.1);
    // One outline for box and tail, so the tail joins the box without a seam.
    const tw = Math.min(fs * 0.9, bw * 0.18), t1 = baseX - side * tw * 0.2 - tw / 2, t2 = baseX - side * tw * 0.2 + tw / 2, tipx = tail > 4 ? baseX + side * tw * 0.35 : baseX, tipy = bot + Math.max(0, tail);
    const d = `M${bx + r},${by} H${bx + bw - r} A${r},${r} 0 0 1 ${bx + bw},${by + r} V${bot - r} A${r},${r} 0 0 1 ${bx + bw - r},${bot} H${t2} L${tipx},${tipy} L${t1},${bot} H${bx + r} A${r},${r} 0 0 1 ${bx},${bot - r} V${by + r} A${r},${r} 0 0 1 ${bx + r},${by} Z`;
    el("path", { d, fill, stroke: B.stroke ?? mix(ink, fill, 0.82), "stroke-width": 3 * K, "stroke-linejoin": "round", filter: shadow(bgG, 8 * K, 12 * K, 0.18) }, bgG);
    // Typewriter: how many characters are visible.
    const full = L.lines.join(" ");
    let n = full.length;
    if (B.sync && window.MK_WORDS?.length) { const ws = window.MK_WORDS.filter((w) => w[1] >= tk - 0.05), said = ws.filter((w) => w[1] <= t).length; n = full.split(" ").slice(0, said).join(" ").length; }
    else if (!closing) n = Math.floor((t - tk - 0.15) * (B.cps ?? 28));
    let used = 0;
    const grp = id("mkqt");
    L.lines.forEach((ln, j) => {
      const show = ln.slice(0, clamp(n - used, 0, ln.length)); used += ln.length + 1;
      if (show) tnode({ ...attrs, x: bx + pad, y: by + pad + fs * 0.8 + j * lh, fill: ink, "data-grp": grp }, show, bgG);
    });
  }
  const size2 = (s) => 1000 * s * 0.068;

  // ── Before / after ────────────────────────────────────────────────────────────────────────
  // compare: two panels, the second revealed by a sliding divider. { x, y, w, h (default the whole canvas), before: { label, value,
  // lines: [], fill, color }, after: { … }, title (drawn on both panels in each panel's color), at (when the sweep starts), dur,
  // dir: right/left/down/up, peek: true | { at, amount, dur }, size (value size), lineSize, titleSize, align: left/center, valign, font,
  // italic, accent (handle arrows), handleAt, rx, handle }.
  const sm = (x) => x * x * (3 - 2 * x);
  draw.compare = (o, t, g) => {
    const bx = val(o.x ?? 0, t), by = val(o.y ?? 0, t), bw = val(o.w ?? W - bx, t), bh = val(o.h ?? H - by, t), t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 1.2, dur = o.dur ?? 0.9, dir = o.dir ?? "right";
    let p = sm(clamp((t - at) / dur));
    if (o.peek) { const pk = o.peek === true ? {} : o.peek, pat = pk.at ?? at + dur + 1.0, pd = pk.dur ?? 1.2; if (t > pat && t < pat + pd) p -= Math.sin((Math.PI * (t - pat)) / pd) ** 2 * (pk.amount ?? 0.42); }
    p = clamp(p);
    const horiz = dir === "right" || dir === "left", grp = id("mkqc"), rx = o.rx ?? 0, defs = el("defs", {}, g), vs = o.size ?? Math.min(bh * 0.2, bw * 0.24), ls = o.lineSize ?? Math.max(22 * K, vs * 0.26);
    const boxClip = id("mkqk"); el("rect", { x: bx, y: by, width: bw, height: bh, rx }, el("clipPath", { id: boxClip }, defs));
    const stage = el("g", { "clip-path": `url(#${boxClip})` }, g);
    // The divider position on screen, and the rectangle the "after" panel shows through.
    const pos = dir === "right" ? bx + bw * p : dir === "left" ? bx + bw * (1 - p) : dir === "down" ? by + bh * p : by + bh * (1 - p);
    const rect = dir === "right" ? [bx, by, pos - bx, bh] : dir === "left" ? [pos, by, bx + bw - pos, bh] : dir === "down" ? [bx, by, bw, pos - by] : [bx, pos, bw, by + bh - pos];
    const panel = (side, pt, at0, parent, defaults) => {
      const S = { ...defaults, ...(o[side] ?? {}) }, ink = S.color ?? defaults.color, left = (o.align ?? "left") === "left", tx = left ? bx + bw * 0.08 : bx + bw / 2, anchor = left ? "start" : "middle";
      el("rect", { x: bx, y: by, width: bw, height: bh, fill: S.fill }, parent);
      if (S.pattern !== false) for (let i = 0; i < 6; i++) el("circle", { cx: bx + bw * rnd(i, side === "after" ? 5 : 2), cy: by + bh * rnd(i, side === "after" ? 6 : 3), r: Math.min(bw, bh) * (0.1 + 0.22 * rnd(i, 4)), fill: ink, opacity: 0.03 }, parent);
      if (!pt) return;
      const kl = arrive(t, at0, 0.55), kv = arrive(t, at0 + 0.08, 0.65), lab = S.label ? String(S.label).toLocaleUpperCase(window.MK_LANG ?? "en") : null;
      // The block (title, label, value, lines) is centred on valign (0–1 of the box height, default 0.5).
      const nl = (S.lines ?? []).length, titleS = o.titleSize ?? vs * 0.2, blockH = (o.title ? titleS * 2.2 : 0) + vs * 0.19 * 1.9 / 2 + vs * 0.95 + vs * 0.72 + (nl ? ls * 1.25 * 0.6 + (nl - 1) * ls * 1.4 + ls * 0.7 : 0);
      const top = by + bh * (o.valign ?? 0.5) - blockH / 2, ly = top + (o.title ? titleS * 2.2 : 0) + vs * 0.19 * 0.95, vy = ly + vs * 0.95, l0 = vy + vs * 0.72;
      if (o.title) tnode({ x: tx, y: top + titleS * 0.5, "font-size": titleS, "font-weight": 800, fill: ink, "text-anchor": anchor, "dominant-baseline": "central", "data-grp": grp }, o.title, parent);
      if (lab && kl > 0.01) {
        const fs = vs * 0.19, tw = textW(parent, lab, { "font-size": fs, "font-weight": 900, "letter-spacing": fs * 0.12 }) + fs * 0.12, pw = tw + fs * 1.4, ph = fs * 1.9, px = left ? tx : tx - pw / 2;
        const lg = el("g", { transform: `translate(${px + pw / 2} ${ly}) rotate(${-4 + (1 - kl) * -10}) scale(${(0.6 + 0.4 * kl).toFixed(4)}) translate(${-(px + pw / 2)} ${-ly})`, opacity: clamp(kl * 2).toFixed(3) }, parent);
        el("rect", { x: px, y: ly - ph / 2, width: pw, height: ph, rx: ph * 0.28, fill: "none", stroke: ink, "stroke-width": Math.max(3, fs * 0.13) }, lg);
        tnode({ x: px + pw / 2, y: ly, "font-size": fs, "font-weight": 900, "letter-spacing": fs * 0.12, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, lab, lg);
      }
      if (S.value !== undefined && kv > 0.01) {
        const vg = el("g", { transform: `translate(${tx} ${vy}) scale(${(0.55 + 0.45 * kv).toFixed(4)}) translate(${-tx} ${-vy})`, opacity: clamp(kv * 2).toFixed(3) }, parent);
        tnode({ x: tx, y: vy, "font-size": vs, "font-weight": 800, "font-family": o.font ?? DISPLAY(), "font-style": o.italic ? "italic" : null, "letter-spacing": -vs * 0.03, fill: S.valueColor ?? ink, "text-anchor": anchor, "dominant-baseline": "central", "data-grp": grp }, String(S.value), vg);
      }
      (S.lines ?? []).forEach((line, j) => {
        const k = clamp((t - at0 - 0.3 - j * 0.12) / 0.4); if (k <= 0) return;
        // A line wider than the panel shrinks to fit (font widths differ between systems).
        const fs0 = j === 0 ? ls * 1.25 : ls, fw = j === 0 ? 800 : 600, avail = bw * (left ? 0.84 : 0.9), lw = textW(parent, String(line), { "font-size": fs0, "font-weight": fw });
        const fs = lw > avail ? fs0 * avail / lw : fs0, yy = l0 + (j === 0 ? 0 : ls * 1.25 * 0.6 + j * ls * 1.4);
        tnode({ x: tx, y: yy + (1 - E.outCubic(k)) * ls, "font-size": fs, "font-weight": fw, fill: ink, opacity: (j === 0 ? 1 : 0.82) * k, "text-anchor": anchor, "dominant-baseline": "central", "data-grp": grp }, line, parent);
      });
    };
    // The "after" texts appear as the divider passes, so they are not shown before the reveal.
    const covered = p > 0.999, none = p < 0.001;
    panel("before", !covered, t0, stage, { fill: o.before?.fill ?? mix(C.bg, C.ink, 0.06), color: C.ink });
    if (!none) {
      const cid = id("mkqd"); el("rect", { x: rect[0], y: rect[1], width: Math.max(0, rect[2]), height: Math.max(0, rect[3]) }, el("clipPath", { id: cid }, defs));
      panel("after", true, at, el("g", { "clip-path": `url(#${cid})` }, stage), { fill: C.accent ?? C.teal, color: "#FFFFFF" });
    }
    // Divider: a white bar with a soft shadow and a round handle with two arrows.
    if (!none && !covered && o.handle !== false) {
      const bar = 10 * K, hr = 40 * K, dg = el("g", { filter: shadow(g, 0, 10 * K, 0.35) }, stage), mid = horiz ? [pos, by + bh * (o.handleAt ?? 0.5)] : [bx + bw * (o.handleAt ?? 0.5), pos];
      el("rect", horiz ? { x: pos - bar / 2, y: by, width: bar, height: bh, fill: "#FFFFFF" } : { x: bx, y: pos - bar / 2, width: bw, height: bar, fill: "#FFFFFF" }, dg);
      el("circle", { cx: mid[0], cy: mid[1], r: hr, fill: "#FFFFFF" }, dg);
      const a = hr * 0.42, c = o.accent ?? C.accent ?? C.teal, chev = (sx) => (horiz ? `M${mid[0] + sx * a * 0.35},${mid[1] - a * 0.55} L${mid[0] + sx * a},${mid[1]} L${mid[0] + sx * a * 0.35},${mid[1] + a * 0.55}` : `M${mid[0] - a * 0.55},${mid[1] + sx * a * 0.35} L${mid[0]},${mid[1] + sx * a} L${mid[0] + a * 0.55},${mid[1] + sx * a * 0.35}`);
      for (const sx of [-1, 1]) el("path", { d: chev(sx), fill: "none", stroke: c, "stroke-width": 7 * K, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    }
  };

  // ── Timeline ──────────────────────────────────────────────────────────────────────────────
  // timeline: steps on a line that draws itself as each step arrives. { x, y (the first dot), dir: down/right, gap, steps: [{ date,
  // title, text, at, color }], at (number: first step; or a list of times, one per step), step (seconds between steps), size, dateSize,
  // textSize, maxWidth, accent, color, soft, track, r, font, keep (only the newest n steps keep their text) }.
  draw.timeline = (o, t, g) => {
    const steps = o.steps ?? [], n = steps.length; if (!n) return;
    const x0 = val(o.x ?? 120 * K, t), y0 = val(o.y ?? 140 * K, t), horiz = o.dir === "right", size = o.size ?? 32 * K, r = o.r ?? size * 0.5, gap = o.gap ?? (horiz ? (W - 2 * x0) / Math.max(1, n - 1) : size * 5);
    const accent = o.accent ?? C.accent ?? C.teal, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, lw = o.lineWidth ?? Math.max(4, size * 0.2), grp = id("mkqt");
    const t0 = o.show?.[0] ?? 0, times = steps.map((s, i) => s.at ?? (Array.isArray(o.at) ? o.at[i] : (o.at ?? t0 + 0.4) + i * (o.step ?? 0.9)));
    const P = (i) => (horiz ? [x0 + i * gap, y0] : [x0, y0 + i * gap]);
    const [xe, ye] = P(n - 1);
    if (o.track !== false) el("line", { x1: x0, y1: y0, x2: xe, y2: ye, stroke: o.trackColor ?? soft, "stroke-width": lw, "stroke-linecap": "round", opacity: 0.22 }, g);
    // The drawn line reaches dot i exactly when step i arrives.
    let reach = 0;
    for (let i = 1; i < n; i++) { const ld = Math.min(0.55, Math.max(0.15, (times[i] - times[i - 1]) * 0.8)), k = sm(clamp((t - (times[i] - ld)) / ld)); if (k > 0) reach = i - 1 + k; }
    if (reach > 0) { const [a, b] = [P(0), P(reach)]; el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: accent, "stroke-width": lw, "stroke-linecap": "round" }, g); }
    let latest = -1; times.forEach((tt, i) => { if (t >= tt) latest = i; });
    const ds = o.dateSize ?? size * 1.15, ts = o.textSize ?? size * 0.72, maxW = o.maxWidth ?? (horiz ? gap * 0.88 : W - x0 - r - 90 * K);
    steps.forEach((s, i) => {
      const [px, py] = P(i), k = arrive(t, times[i], 0.6), col = s.color ?? accent;
      if (t < times[i]) { if (o.track !== false) el("circle", { cx: px, cy: py, r: r * 0.55, fill: o.trackFill ?? mix(soft, C.bg, 0.55) }, g); return; }
      // Dot: pops in; the latest one has a pulsing ring.
      if (i === latest) { const q = ((t - times[i]) % 1.4) / 1.4; el("circle", { cx: px, cy: py, r: r * (1.05 + 0.9 * E.outCubic(q)), fill: "none", stroke: col, "stroke-width": lw * 0.8, opacity: (0.45 * (1 - q) * clamp(k)).toFixed(3) }, g); }
      const dr = r * (0.3 + 0.7 * Math.max(0, k));
      el("circle", { cx: px, cy: py, r: dr, fill: col }, g);
      el("circle", { cx: px, cy: py, r: dr * 0.42, fill: o.dotCenter ?? C.bg }, g);
      // Text block: slides in after its dot. With keep: n only the newest n steps keep their text (a long list under a camera).
      const gone = o.keep && latest - i >= o.keep ? clamp((t - times[i + o.keep] + 0.3) / 0.4) : 0; if (gone >= 1) return;
      const kt = E.outCubic(clamp((t - times[i] - 0.08) / 0.5)) * (1 - gone), tg = el("g", { opacity: clamp(kt * 1.4).toFixed(3), transform: horiz ? `translate(0 ${((1 - kt) * 26 * K).toFixed(2)})` : `translate(${((1 - kt) * 60 * K).toFixed(2)} 0)` }, g);
      const tattr = { "font-size": ts, "font-weight": 500, "font-family": o.bodyFont ?? null }, tl = s.text ? wrap(o, "t" + i, g, s.text, tattr, maxW) : null;
      if (horiz) {
        if (s.date !== undefined) tnode({ x: px, y: py - r - ds * 0.95, "font-size": ds, "font-weight": 800, "font-family": o.font ?? DISPLAY(), fill: col, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, String(s.date), tg);
        let yy = py + r + size * 1.1;
        if (s.title) { const tl2 = wrap(o, "h" + i, g, s.title, { "font-size": size, "font-weight": 800 }, maxW); tl2.lines.forEach((ln) => { tnode({ x: px, y: yy, "font-size": size, "font-weight": 800, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, ln, tg); yy += size * 1.2; }); yy += ts * 0.2; }
        tl?.lines.forEach((ln) => { tnode({ ...tattr, x: px, y: yy, fill: soft, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, ln, tg); yy += ts * 1.3; });
      } else {
        const tx = px + r + 34 * K; let yy = py;
        if (s.date !== undefined) { tnode({ x: tx, y: yy, "font-size": ds, "font-weight": 800, "font-family": o.font ?? DISPLAY(), fill: col, "dominant-baseline": "central", "data-grp": grp }, String(s.date), tg); yy += ds * 0.55 + size * 0.75; }
        if (s.title) { const tl2 = wrap(o, "h" + i, g, s.title, { "font-size": size, "font-weight": 800 }, maxW); tl2.lines.forEach((ln, j) => { tnode({ x: tx, y: yy, "font-size": size, "font-weight": 800, fill: ink, "dominant-baseline": "central", "data-grp": grp }, ln, tg); yy += j < tl2.lines.length - 1 ? size * 1.2 : 0; }); yy += size * 0.6 + ts * 0.85; }
        tl?.lines.forEach((ln) => { tnode({ ...tattr, x: tx, y: yy, fill: soft, "dominant-baseline": "central", "data-grp": grp }, ln, tg); yy += ts * 1.3; });
      }
    });
  };

  // ── Call to action ────────────────────────────────────────────────────────────────────────
  // cta: the closing card of a promo. { x, y (centre of the block), src (app icon image), iconSize, brand, brandSize, button, buttonSize,
  // sub, subSize, accent (button), color (brand and sub), buttonColor, at, pulse, burst, glow, font, gap }.
  draw.cta = (o, t, g) => {
    const x = val(o.x ?? W / 2, t), y = val(o.y ?? H / 2, t), at = o.at ?? o.show?.[0] ?? 0, k = W < H ? 1.5 : 1, grp = id("mkqa");
    const isz = o.src ? (o.iconSize ?? 170 * k) : 0, bs = o.brandSize ?? 64 * k, us = o.buttonSize ?? 34 * k, ss = o.subSize ?? 24 * k, gap = o.gap ?? 34 * k;
    const accent = o.accent ?? C.accent ?? C.teal, ink = o.color ?? C.ink, bh = us * 2.3;
    const parts = [isz ? isz + gap : 0, o.brand ? bs * 1.1 + gap * 0.8 : 0, o.button ? bh + gap * 0.7 : 0, o.comment ? us * 2.6 + gap * 0.7 : 0, o.sub ? ss * 1.2 : 0];
    let yy = y - parts.reduce((a, b) => a + b, 0) / 2;
    if (isz) {
      const ki = arrive(t, at, 0.75), cy = yy + isz / 2;
      if (o.glow !== false) { const gid = id("mkqg"), rg = el("radialGradient", { id: gid }, el("defs", {}, g)); el("stop", { offset: 0, "stop-color": accent, "stop-opacity": 0.4 }, rg); el("stop", { offset: 1, "stop-color": accent, "stop-opacity": 0 }, rg); el("circle", { cx: x, cy, r: isz * (1.25 + 0.05 * Math.sin(t * 2)), fill: `url(#${gid})`, opacity: clamp(ki).toFixed(3) }, g); }
      if (o.burst !== false) { const p = clamp((t - at - 0.05) / 0.7); if (p > 0 && p < 1) for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI + 0.2, e = E.outExpo(p), r1 = isz * (0.55 + 0.75 * e), r0 = r1 - isz * 0.22 * (1 - p); el("line", { x1: x + r0 * Math.cos(a), y1: cy + r0 * Math.sin(a), x2: x + r1 * Math.cos(a), y2: cy + r1 * Math.sin(a), stroke: i % 2 ? accent : (o.burstColor ?? C.yellow), "stroke-width": 7 * k, "stroke-linecap": "round", opacity: (1 - E.inCubic(p)).toFixed(3) }, g); } }
      if (ki > 0.01) {
        const breathe = 1 + 0.02 * Math.sin((t - at) * 2.4) * clamp(t - at - 0.8), sc = Math.max(0.001, ki) * breathe, ig = el("g", { transform: `translate(${x} ${cy}) rotate(${((1 - ki) * -25).toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-x} ${-cy})` }, g);
        const rx = isz * 0.225, cid = id("mkqi");
        el("rect", { x: x - isz / 2, y: cy - isz / 2, width: isz, height: isz, rx }, el("clipPath", { id: cid }, el("defs", {}, ig)));
        el("rect", { x: x - isz / 2, y: cy - isz / 2, width: isz, height: isz, rx, fill: "#FFFFFF", filter: shadow(ig, 14 * k, 18 * k, 0.28) }, ig);
        el("image", { href: window.MK_IMAGES[o.img], x: x - isz / 2, y: cy - isz / 2, width: isz, height: isz, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#${cid})` }, ig);
        el("rect", { x: x - isz / 2, y: cy - isz / 2, width: isz, height: isz, rx, fill: "none", stroke: "#FFFFFF", "stroke-opacity": 0.35, "stroke-width": 2 * k }, ig);
      }
      yy += isz + gap;
    }
    if (o.brand) {
      const kb = E.outCubic(clamp((t - at - 0.18) / 0.5)), cy = yy + bs * 0.5;
      if (kb > 0) tnode({ x, y: cy + (1 - kb) * 40 * k, "font-size": bs, "font-weight": o.weight ?? 800, "font-family": o.font ?? DISPLAY(), "font-style": o.italic ? "italic" : null, "letter-spacing": -bs * 0.02, fill: ink, opacity: kb.toFixed(3), "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, o.brand, g);
      yy += bs * 1.1 + gap * 0.8;
    }
    if (o.button) {
      const kb = arrive(t, at + 0.38, 0.6), cy = yy + bh / 2;
      if (kb > 0.01) {
        const attrs = { "font-size": us, "font-weight": 900 }, bw = textW(g, o.button, attrs) + us * 2.6, live = clamp(t - at - 1), pulse = o.pulse === false ? 0 : live;
        // Pulse: a halo ring leaves the button every 1.3 s and the button breathes.
        if (pulse > 0) { const q = ((t - at - 1) % 1.3) / 1.3, gr = E.outCubic(q) * us * 1.1; el("rect", { x: x - bw / 2 - gr, y: cy - bh / 2 - gr, width: bw + 2 * gr, height: bh + 2 * gr, rx: bh / 2 + gr, fill: "none", stroke: accent, "stroke-width": 6 * k * (1 - q), opacity: (0.6 * (1 - q) * pulse).toFixed(3) }, g); }
        const sc = Math.max(0.001, kb) * (1 + 0.03 * pulse * Math.sin((t - at) * 2 * Math.PI / 1.3)), bg = el("g", { transform: `translate(${x} ${cy}) scale(${sc.toFixed(4)}) translate(${-x} ${-cy})` }, g);
        el("rect", { x: x - bw / 2, y: cy - bh / 2, width: bw, height: bh, rx: bh / 2, fill: accent, filter: shadow(bg, 8 * k, 12 * k, 0.25) }, bg);
        el("rect", { x: x - bw / 2 + bh * 0.2, y: cy - bh / 2 + bh * 0.1, width: bw - bh * 0.4, height: bh * 0.38, rx: bh * 0.19, fill: "#FFFFFF", opacity: 0.16 }, bg);
        tnode({ ...attrs, x, y: cy, fill: o.buttonColor ?? "#FFFFFF", "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, o.button, bg);
      }
      yy += bh + gap * 0.7;
    }
    // comment: a comment field in which a word is typed and sent. { comment, placeholder, commentAt, cps, commentWidth }.
    if (o.comment) {
      const ch = us * 2.6, cy = yy + ch / 2, kc = arrive(t, at + 0.3, 0.6), word = String(o.comment), t1 = o.commentAt ?? at + 1, cps = o.cps ?? 9, t2 = t1 + word.length / cps, sent = t2 + 0.45;
      if (kc > 0.01) {
        const cw = o.commentWidth ?? Math.min(W * 0.78, us * 17), x0 = x - cw / 2, cg = el("g", { transform: `translate(${x} ${cy}) scale(${(0.8 + 0.2 * kc).toFixed(4)}) translate(${-x} ${-cy})`, opacity: clamp(kc * 2).toFixed(3) }, g), fx0 = x0 + ch * 1.15, fw = cw - ch * 1.15, field = o.fieldColor ?? mix(C.bg, ink, 0.1), bx = x0 + cw - ch / 2, r = ch * 0.38;
        // The person (a plain silhouette), the field, the text and its cursor.
        const pid = id("mkqp"); el("circle", { cx: x0 + ch / 2, cy, r: ch * 0.46 }, el("clipPath", { id: pid }, el("defs", {}, cg)));
        el("circle", { cx: x0 + ch / 2, cy, r: ch * 0.46, fill: field }, cg);
        const pg = el("g", { "clip-path": `url(#${pid})`, fill: mix(C.bg, ink, 0.5) }, cg); el("circle", { cx: x0 + ch / 2, cy: cy - ch * 0.1, r: ch * 0.15 }, pg); el("ellipse", { cx: x0 + ch / 2, cy: cy + ch * 0.36, rx: ch * 0.28, ry: ch * 0.24 }, pg);
        el("rect", { x: fx0, y: cy - ch / 2, width: fw, height: ch, rx: ch / 2, fill: field, stroke: t >= t1 ? accent : mix(C.bg, ink, 0.25), "stroke-width": 3 * k }, cg);
        const n = Math.floor(clamp((t - t1) * cps, 0, word.length)), txt = { x: fx0 + ch * 0.42, y: cy, "font-size": us, "dominant-baseline": "central", "data-grp": grp };
        if (n > 0) tnode({ ...txt, "font-weight": 800, fill: ink }, word.slice(0, n), cg); else if (o.placeholder !== false) tnode({ ...txt, "font-weight": 500, fill: C.soft }, o.placeholder ?? "Add a comment…", cg);
        if (t >= t1 - 0.3 && t < sent && (n < word.length ? n > 0 || (t * 2.2) % 1 < 0.5 : (t * 2.2) % 1 < 0.5)) el("rect", { x: txt.x + (n ? textW(cg, word.slice(0, n), { "font-size": us, "font-weight": 800 }) : 0) + us * 0.08, y: cy - us * 0.6, width: us * 0.08, height: us * 1.2, fill: accent }, cg);
        // Send: lights up with the first letter, is pressed, and its arrow becomes a check mark.
        const ready = clamp((t - t1) / 0.2), press = 1 - 0.22 * Math.sin(Math.PI * clamp((t - sent) / 0.28)), q = clamp((t - sent - 0.12) / 0.6), ok = E.outBack(clamp((t - sent - 0.16) / 0.35));
        if (q > 0 && q < 1) el("circle", { cx: bx, cy, r: r * (1 + 1.3 * E.outCubic(q)), fill: "none", stroke: accent, "stroke-width": 6 * k * (1 - q), opacity: (1 - q).toFixed(3) }, cg);
        const bg = el("g", { transform: `translate(${bx} ${cy}) scale(${press.toFixed(4)})` }, cg), ic = { fill: "none", stroke: o.buttonColor ?? "#FFFFFF", "stroke-width": r * 0.2, "stroke-linecap": "round", "stroke-linejoin": "round" };
        el("circle", { r, fill: mix(mix(C.bg, ink, 0.3), accent, ready) }, bg);
        if (t < sent + 0.16) el("path", { ...ic, d: `M0,${r * 0.42} V${-r * 0.42} M${-r * 0.36},${-r * 0.06} L0,${-r * 0.42} L${r * 0.36},${-r * 0.06}` }, bg);
        else el("path", { ...ic, d: `M${-r * 0.4},${r * 0.02} L${-r * 0.1},${r * 0.32} L${r * 0.42},${-r * 0.3}`, transform: `scale(${ok.toFixed(4)})` }, bg);
      }
      yy += ch + gap * 0.7;
    }
    if (o.sub) { const ks = clamp((t - at - 0.65) / 0.4); if (ks > 0) tnode({ x, y: yy + ss * 0.6, "font-size": ss, "font-weight": 600, fill: ink, opacity: (0.75 * ks).toFixed(3), "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, o.sub, g); }
  };

  // ── Feature chips ─────────────────────────────────────────────────────────────────────────
  // chip with any of icon, fly, tilt or float: a feature card. { text, x, y, size, fill, color, anchor, icon: true ("check") or a
  // Phosphor name, accent (icon badge), fly: right/left/up/down (springs in at `at`, travelling that way: "right" comes from the left edge), at, tilt (resting angle), float }.
  // A chip without these fields draws as before.
  const plainChip = draw.chip;
  draw.chip = (o, t, g) => {
    if (!o.icon && !o.fly && o.tilt === undefined && !o.float) return plainChip(o, t, g);
    const size = o.size ?? 30, text = String(val(o.text, t)), x = val(o.x, t), y = val(o.y, t), at = o.at ?? o.show?.[0] ?? 0, k = o.fly ? arrive(t, at, 0.7) : 1;
    if (o.fly && t < at) return;
    const attrs = { "font-size": size, "font-weight": 800 }, tw = textW(g, text, attrs), ir = o.icon ? size * 0.62 : 0, padX = size * 0.85, h = size * 2.2, w = tw + 2 * padX + (ir ? ir * 2 + size * 0.45 : 0);
    const x0 = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x, cx = x0 + w / 2;
    const away = o.fly ? { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }[o.fly] : [0, 0], dist = (away[0] ? W : H) * 0.6, rest = o.tilt ?? (o.fly === "left" ? 3 : o.fly ? -3 : 0);
    const ph = (o.seed ?? x * 0.013) % 6.28, fl = o.float === false || (!o.float && !o.fly) ? 0 : 1;
    const dx = away[0] * dist * (1 - k), dy = away[1] * dist * (1 - k) + fl * 5 * Math.sin(t * 1.9 + ph), rot = rest + (1 - k) * 12 * (away[0] || away[1]) + fl * 0.9 * Math.sin(t * 1.4 + ph);
    const cg = el("g", { transform: `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${rot.toFixed(3)} ${cx} ${y})`, opacity: clamp(k * 2.5).toFixed(3), "data-mk-layer": k < 0.97 ? "fly" : null }, g);
    const fill = o.fill ?? "#FFFFFF", accent = o.accent ?? C.accent ?? C.teal, fc = rgbOf(fill, g), ink = o.color ?? (!fc || lumOf(fc) > 0.72 ? C.ink : "#FFFFFF"), same = !!fc && String(rgbOf(accent, g)) === String(fc);
    el("rect", { x: x0, y: y - h / 2, width: w, height: h, rx: h * 0.32, fill, filter: shadow(cg, 10, 16, 0.2) }, cg);
    let tx = x0 + padX;
    if (ir) {
      const icx = tx + ir, badge = o.iconFill ?? (same ? "#FFFFFF" : accent), mark = same ? accent : "#FFFFFF";
      el("circle", { cx: icx, cy: y, r: ir, fill: badge }, cg);
      const body = o.icon !== true && o.icon !== "check" ? (window.MK_ICONS ?? {})[`${o.icon}:bold`] : null;
      if (body) { const s = (ir * 1.5) / 256, ig = el("g", { transform: `translate(${icx - 128 * s} ${y - 128 * s}) scale(${s})`, fill: mark, color: mark }, cg); ig.innerHTML = body; }
      else el("path", { d: `M${icx - ir * 0.42},${y + ir * 0.02} L${icx - ir * 0.12},${y + ir * 0.32} L${icx + ir * 0.45},${y - ir * 0.3}`, fill: "none", stroke: mark, "stroke-width": ir * 0.24, "stroke-linecap": "round", "stroke-linejoin": "round" }, cg);
      tx = icx + ir + size * 0.45;
    }
    tnode({ ...attrs, x: tx, y, fill: ink, "dominant-baseline": "central" }, text, cg);
  };

  // Shared with the other element files (explain.js, charts.js).
  MK.story = { id, shadow, wrap, textW, arrive, tnode, clamp, lerp, rnd, isKeys, K, DISPLAY, E };

  // ── Scene check ───────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) {
    if (o.type === "mascot") {
      if (o.kind === "pictures" && !o.poses) throw new Error("mascot: kind \"pictures\" needs poses: { name: \"picture.png\", … }");
      if (!o.poses && !Object.hasOwn(MASCOTS, o.kind ?? "sprout")) throw new Error(`unknown mascot kind: "${o.kind}" (available: ${Object.keys(MASCOTS).join(", ")})`);
      for (const [, name] of isKeys(o.pose) ? o.pose : [[0, o.pose ?? (o.poses ? Object.keys(o.poses)[0] : "idle")]]) if (!Object.hasOwn(o.poses ?? POSES, name)) throw new Error(`unknown mascot pose: "${name}" (available: ${Object.keys(o.poses ?? POSES).join(", ")})`);
      if (o.blend !== undefined && !(Number.isFinite(o.blend) && o.blend >= 0)) throw new Error("mascot: blend must be a non-negative duration");
      if (o.talk !== undefined && o.talk !== true && o.talk !== false && !(Array.isArray(o.talk) && o.talk.every((r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && r[0] <= r[1]))) throw new Error("mascot: talk is true or a list of [start, end] ranges");
    }
    if (o.type === "compare" && !o.before && !o.after) throw new Error("compare: give before: { label, value, lines } and after: { … }");
    if (o.type === "timeline" && !Array.isArray(o.steps)) throw new Error("timeline: give steps: [{ date, title, text }, …]");
    if (o.type === "timeline" && Array.isArray(o.at) && o.steps.some((s, i) => s.at === undefined && typeof o.at[i] !== "number")) throw new Error(`timeline: at has ${o.at.length} times for ${o.steps.length} steps (give one per step, or the step its own at)`);
    if (o.type === "timeline" && o.dir !== undefined && !["down", "right"].includes(o.dir)) throw new Error(`timeline: unknown dir "${o.dir}" (down, right)`);
    if (o.type === "compare" && o.dir !== undefined && !["right", "left", "down", "up"].includes(o.dir)) throw new Error(`compare: unknown dir "${o.dir}" (right, left, down, up)`);
    if (o.type === "chip" && o.fly && !["left", "right", "up", "down"].includes(o.fly)) throw new Error(`chip: unknown fly direction "${o.fly}" (left, right, up, down)`);
  }
})();
