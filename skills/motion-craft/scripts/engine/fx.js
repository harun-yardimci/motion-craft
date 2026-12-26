// Motion layer (1.2): easing curves, entrance/exit/emphasis motions, scene transitions, film look
// and new elements. Loaded after runtime.js and built on top of window.MK. Everything here is optional:
// a scene that does not use the new fields (in, out, emph, loop, tone, transitions, look, theme) draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, NS, draw, mix } = MK;
  const TH = window.MK_THEME ?? {}, LOOK = window.MK_LOOK ?? null, LANG = window.MK_LANG ?? "tr";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const g0 = (parent) => el("g", {}, parent);
  let uid = 0;

  // ── Easing curves ─────────────────────────────────────────────────────────────────────────
  // Fourth field in a keyframe list: [t, value, duration, "outBack"]. With no name, the old curve is used (inOutCubic).
  const bounce = (x) => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; };
  const pw = (n) => [(x) => x ** n, (x) => 1 - (1 - x) ** n, (x) => (x < 0.5 ? 2 ** (n - 1) * x ** n : 1 - (-2 * x + 2) ** n / 2)];
  const E = { linear: (x) => x };
  for (const [name, n] of [["Quad", 2], ["Cubic", 3], ["Quart", 4], ["Quint", 5]]) { const [i, o, io] = pw(n); E["in" + name] = i; E["out" + name] = o; E["inOut" + name] = io; }
  Object.assign(E, {
    inSine: (x) => 1 - Math.cos((x * Math.PI) / 2), outSine: (x) => Math.sin((x * Math.PI) / 2), inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
    inExpo: (x) => (x <= 0 ? 0 : 2 ** (10 * x - 10)), outExpo: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)),
    inOutExpo: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2),
    inBack: (x) => 2.70158 * x ** 3 - 1.70158 * x * x, outBack: (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2,
    inOutBack: (x) => { const c = 1.70158 * 1.525; return x < 0.5 ? ((2 * x) ** 2 * ((c + 1) * 2 * x - c)) / 2 : ((2 * x - 2) ** 2 * ((c + 1) * (x * 2 - 2) + c) + 2) / 2; },
    outElastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-10 * x) * Math.sin(((x * 10 - 0.75) * 2 * Math.PI) / 3) + 1),
    outBounce: bounce, inBounce: (x) => 1 - bounce(1 - x),
    // Spring: closed-form damped oscillation (overshoots slightly, then settles). spring = lively, springSoft = no overshoot.
    spring: (x) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(10.5 * x)),
    springSoft: (x) => (x >= 1 ? 1 : 1 - Math.exp(-7 * x) * (1 + 7 * x)),
    // Anticipation: a small pull back the other way, then a fast move that eases out (about 9% back, like a stronger Framer Motion "anticipate").
    anticipate: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 0.5 * (3.4 * (2 * x) ** 3 - 2.4 * (2 * x) ** 2) : 0.5 * (2 - 2 ** (-20 * (x - 0.5)))),
    steps4: (x) => Math.floor(x * 4) / 4, steps8: (x) => Math.floor(x * 8) / 8,
  });
  window.MK_EASE = E;
  const ez = (name, fallback) => E[name] ?? E[fallback] ?? MK.ease;

  // ── Entrance / exit motions ───────────────────────────────────────────────────────────────
  // in / out: "rise" or { fx: "rise", dur, ease, dist, amount, dir, delay }. k: 1 = fully away, 0 = in place.
  // Direction names are the direction of travel: on entrance "rise" comes up from below, on exit it moves up.
  const PRE = {
    fade: () => ({}),
    rise: (k, a) => ({ dy: (a.dist ?? 44) * k }), drop: (k, a) => ({ dy: -(a.dist ?? 44) * k }),
    slideRight: (k, a) => ({ dx: -(a.dist ?? 70) * k }), slideLeft: (k, a) => ({ dx: (a.dist ?? 70) * k }),
    pop: (k) => ({ sc: Math.max(0.001, 1 - k) }), zoom: (k, a) => ({ sc: 1 + (a.amount ?? 0.35) * k }),
    stamp: (k, a) => ({ sc: 1 + (a.amount ?? 1.4) * k }),
    blur: (k, a) => ({ blur: (a.amount ?? 18) * Math.max(0, k) }),
    spin: (k) => ({ rot: -110 * k, sc: Math.max(0.001, 1 - 0.7 * k) }), flip: (k) => ({ sx: Math.max(0.001, 1 - k) }),
    swing: (k) => ({ rot: -14 * k, dy: 20 * k }),
    wipe: (k, a) => ({ clip: ["wipe", a.dir ?? "right", clamp(1 - k)], op: 1 }), iris: (k) => ({ clip: ["iris", null, clamp(1 - k)], op: 1 }),
    // lift: only on the `focus` element; the element itself draws the card lifting off the source (see draw.focus below), here only the opacity stays constant.
    lift: () => ({ op: 1 }),
  };
  const PRE_EASE = { pop: "outBack", stamp: "inCubic", spin: "outBack", swing: "outBack", wipe: "inOutCubic", iris: "inOutCubic" };
  const PRE_DUR = { fade: 0.45, pop: 0.5, stamp: 0.35, blur: 0.6, wipe: 0.6, iris: 0.6 };
  // Emphasis (emph: [{ fx, at, dur, amp }]) and loop (loop: "float" | { fx, amp, period, phase }).
  const EMPH = {
    pulse: (p, a) => ({ sc: 1 + (a.amp ?? 0.1) * Math.sin(Math.PI * p) }),
    shake: (p, a) => ({ dx: (a.amp ?? 10) * Math.sin(p * 38) * (1 - p) }),
    wiggle: (p, a) => ({ rot: (a.amp ?? 4) * Math.sin(p * Math.PI * 6) * (1 - p) }),
    bounce: (p, a) => ({ dy: -(a.amp ?? 22) * Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) }),
    tada: (p, a) => ({ sc: 1 + (a.amp ?? 0.14) * Math.sin(Math.PI * p), rot: 5 * Math.sin(p * Math.PI * 5) * (1 - p) }),
    flash: (p, a) => ({ bright: 1 + (a.amp ?? 0.9) * Math.sin(Math.PI * p) }),
    nod: (p, a) => ({ dy: (a.amp ?? 10) * Math.sin(Math.PI * p) }),
    // Squash and stretch on impact: flattens and widens about its base, stretches back up, settles (area roughly kept).
    squash: (p, a) => { const v = (a.amp ?? 0.18) * Math.sin(p * Math.PI * 3) * (1 - p) ** 1.6; return { sc: 1 - v, sx: (1 + v * 0.9) / (1 - v), base: true }; },
  };
  const EMPH_DUR = { pulse: 0.45, shake: 0.5, wiggle: 0.7, bounce: 0.8, tada: 0.8, flash: 0.4, nod: 0.4, squash: 0.6 };
  const LOOP = {
    float: (q, a) => ({ dy: (a.amp ?? 8) * Math.sin(q) }), breathe: (q, a) => ({ sc: 1 + (a.amp ?? 0.025) * Math.sin(q) }),
    sway: (q, a) => ({ rot: (a.amp ?? 2) * Math.sin(q) }), drift: (q, a) => ({ dx: (a.amp ?? 10) * Math.sin(q), dy: (a.amp ?? 10) * 0.6 * Math.cos(q * 0.7) }),
    blink: (q) => ({ op: 0.55 + 0.45 * Math.cos(q) }),
    // beat: a small scale-up on every beat of the music (if music is given; window.MK_BEATS).
    beat: (q, a, t) => { const B = window.MK_BEATS ?? []; let b = -1e9; for (const x of B) { if (x > t) break; b = x; } return { sc: 1 + (a.amp ?? 0.06) * Math.exp(-(t - b) * (a.decay ?? 9)) }; },
  };
  const TONE = { mono: "grayscale(1)", sepia: "sepia(0.85) contrast(1.05)", faded: "saturate(0.6) contrast(0.9) brightness(1.08)", vivid: "saturate(1.4) contrast(1.08)", dim: "brightness(0.55)", invert: "invert(1)" };
  const spec = (v, key = "fx") => (typeof v === "string" ? { [key]: v } : v);
  const need = (table, name, what) => { if (!table[name]) throw new Error(`unknown ${what}: "${name}" (available: ${Object.keys(table).join(", ")})`); return table[name]; };
  function add(st, d, sign = 1) {
    if (d.dx) st.dx += d.dx * sign; if (d.dy) st.dy += d.dy * sign; if (d.rot) st.rot += d.rot * sign;
    if (d.sc !== undefined) st.sc *= d.sc; if (d.sx !== undefined) st.sx *= d.sx; if (d.blur) st.blur += d.blur;
    if (d.base) st.base = true; if (d.op !== undefined) st.op *= d.op; if (d.bright !== undefined) st.bright *= d.bright; if (d.clip) st.clip = d.clip;
  }
  function motion(o, t, side) {
    const st = { dx: 0, dy: 0, rot: 0, sc: 1, sx: 1, blur: 0, op: 1, bright: 1, clip: null }, [t0, t1] = o.show ?? [0, 1e9];
    if (o.in && !o.__cutIn) {
      const a = spec(o.in), dur = a.dur ?? PRE_DUR[a.fx] ?? 0.55, p = clamp((t - t0 - (a.delay ?? 0)) / dur);
      if (p < 1) { const d = need(PRE, a.fx, "entrance motion")(1 - ez(a.ease ?? PRE_EASE[a.fx], "outCubic")(p), a); add(st, { op: clamp(p * 2.5), ...d }); }
    }
    if (o.out && !o.__cutOut) {
      const a = spec(o.out), dur = a.dur ?? (PRE_DUR[a.fx] ?? 0.55) * 0.7, p = clamp((t1 - t) / dur);
      if (p < 1) { const d = need(PRE, a.fx, "exit motion")(1 - E.outCubic(p), a); add(st, { op: clamp(p * 2.5), ...d }, -1); }
    }
    for (const a0 of o.emph ?? []) { const a = spec(a0), dur = a.dur ?? EMPH_DUR[a.fx] ?? 0.5, p = (t - (a.at ?? t0)) / dur; if (p > 0 && p < 1) add(st, need(EMPH, a.fx, "emphasis")(p, a)); }
    if (o.loop) { const a = spec(o.loop); add(st, need(LOOP, a.fx, "loop")(((t - t0) / (a.period ?? 3.2)) * 2 * Math.PI + (a.phase ?? 0), a, t)); }
    return st;
  }
  // After the element is drawn: if there is motion, wraps the element and applies the transform from the center of its box.
  // ── Depth in photos (2.5D) ────────────────────────────────────────────────────────────────
  // depth: "floor" | "center" | "sphere" | { type, amp, period, x, y, focus, … } | { src: grayscale depth map }.
  // White = near. The photo is warped by a small displacement multiplied by the depth map: near areas move a lot,
  // far areas move little, so the camera appears to shift slightly. No model; the map is either a preset shape or a file.
  function depthMap(o, D) {
    if (D.img) return window.MK_IMAGES[D.img];
    const key = JSON.stringify([D.type, D.cx, D.cy, D.r, D.horizon, o.sx, o.sy, o.sr, o.size]), cache = (window.__mkDepth ??= {}); if (cache[key]) return cache[key];
    const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const cx = cv.getContext("2d"), im = cx.createImageData(n, n), [iw, ih] = o.size ?? [1, 1], sm = (x) => x * x * (3 - 2 * x);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / n; let d;
      if (D.type === "floor") { const hz = D.horizon ?? 0.35; d = v < hz ? 0 : sm((v - hz) / (1 - hz)); }
      else if (D.type === "center") d = sm(clamp(1 - Math.hypot((u - (D.cx ?? 0.5)) * iw, (v - (D.cy ?? 0.5)) * ih) / ((D.r ?? 0.45) * Math.max(iw, ih))));
      else if (D.type === "sphere") { const rr = Math.hypot((u - (D.cx ?? o.sx ?? 0.5)) * iw, (v - (D.cy ?? o.sy ?? 0.5)) * ih) / ((D.r ?? o.sr ?? 0.5) * iw); d = rr >= 1 ? 0 : Math.sqrt(1 - rr * rr); }
      else throw new Error(`unknown depth type: "${D.type}" (available: floor, center, sphere or { src })`);
      const k = (j * n + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.round(d * 255); im.data[k + 3] = 255;
    }
    cx.putImageData(im, 0, 0); return (cache[key] = cv.toDataURL("image/png"));
  }
  function depth(o, t, g) {
    const im = g.querySelector("image"); if (!im) return;
    const D = spec(o.depth, "type"), amp = D.amp ?? 14, q = ((t - (o.show?.[0] ?? 0)) / (D.period ?? 7)) * 2 * Math.PI + (D.phase ?? 0), ax = (D.x ?? 1) * Math.sin(q), ay = (D.y ?? 0.4) * Math.cos(q), f = D.focus ?? 0.5;
    const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => Number(im.getAttribute(k))), id = `mkz${uid++}`, wg = document.createElementNS(NS, "g");
    im.parentNode.insertBefore(wg, im); wg.appendChild(im);
    const fl = el("filter", { id, filterUnits: "userSpaceOnUse", x, y, width: w, height: h, "color-interpolation-filters": "sRGB" }, el("defs", {}, wg));
    el("feImage", { href: depthMap(o, D), x, y, width: w, height: h, preserveAspectRatio: "none", result: "d" }, fl);
    el("feColorMatrix", { in: "d", type: "matrix", values: `${ax} 0 0 0 ${0.5 - ax * f}  ${ay} 0 0 0 ${0.5 - ay * f}  0 0 0 0 0  0 0 0 0 1`, result: "m" }, fl);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "m", scale: amp * 2, xChannelSelector: "R", yChannelSelector: "G" }, fl);
    // To cover the gap that opens at the edges, the image is enlarged by the displacement margin.
    wg.setAttribute("filter", `url(#${id})`); wg.setAttribute("transform", about(x + w / 2, y + h / 2, 1 + (2.2 * amp) / Math.min(w, h)));
  }
  function after(o, t, g) {
    if (o.depth) depth(o, t, g);
    if (!o.in && !o.out && !o.emph && !o.loop && !o.tone) return;
    const st = motion(o, t), moved = Math.abs(st.dx) + Math.abs(st.dy) + Math.abs(st.rot) + Math.abs(st.sc - 1) + Math.abs(st.sx - 1) > 1e-4;
    if (st.op < 0.999) g.setAttribute("opacity", Number(g.getAttribute("opacity")) * clamp(st.op));
    const css = [o.tone ? need(TONE, o.tone, "tone") : null, st.blur > 0.05 ? `blur(${st.blur.toFixed(2)}px)` : null, Math.abs(st.bright - 1) > 0.005 ? `brightness(${st.bright.toFixed(3)})` : null].filter(Boolean).join(" ");
    if (!moved && !css && !st.clip) return;
    const w = document.createElementNS(NS, "g"); g.parentNode.replaceChild(w, g); w.appendChild(g);
    // The credit does not shift with the element: it is moved outside the wrapper, with the same opacity.
    const cr = g.querySelector("[data-mk-credit]"); if (cr) { const cg = document.createElementNS(NS, "g"); cg.setAttribute("opacity", g.getAttribute("opacity")); w.parentNode.insertBefore(cg, w.nextSibling); cg.appendChild(cr); }
    if (css) w.style.filter = css;
    if (!moved && !st.clip) return;
    const b = w.getBBox(), [cx, cy] = o.pivot ?? [b.x + b.width / 2, st.base ? b.y + b.height : b.y + b.height / 2];
    if (moved) w.setAttribute("transform", `translate(${st.dx + cx} ${st.dy + cy}) rotate(${st.rot}) scale(${st.sx * st.sc} ${st.sc}) translate(${-cx} ${-cy})`);
    if (st.clip && b.width > 1 && b.height > 1) {
      const [kind, dir, k] = st.clip, id = `mkx${uid++}`, cp = el("clipPath", { id }, el("defs", {}, w)), px = 30, x = b.x - px, y = b.y - px, bw = b.width + 2 * px, bh = b.height + 2 * px;
      if (kind === "iris") el("circle", { cx, cy, r: (Math.hypot(bw, bh) / 2) * k }, cp);
      else el("rect", dir === "left" ? { x: x + bw * (1 - k), y, width: bw * k, height: bh } : dir === "down" ? { x, y, width: bw, height: bh * k } : dir === "up" ? { x, y: y + bh * (1 - k), width: bw, height: bh * k } : { x, y, width: bw * k, height: bh }, cp);
      g.setAttribute("clip-path", `url(#${id})`);
    }
  }
  // Opacity: on an edge that has an entrance/exit motion or a transition, the old "fade" is not applied (the motion carries its own opacity).
  function opacity(o, t, side) {
    if (!o.in && !o.out && !o.__cutIn && !o.__cutOut) return null;
    const [t0, t1] = o.show ?? [0, 1e9], f = o.fade ?? 0.45;
    const a = o.in || o.__cutIn || !(f > 0) ? 1 : Math.min(1, (t - t0) / f), b = o.out || o.__cutOut || !(f > 0) ? 1 : Math.min(1, (t1 - t) / f);
    return Math.max(0, Math.min(a, b)) * (o.opacity === undefined ? 1 : val(o.opacity, t));
  }

  // ── Scene transitions ─────────────────────────────────────────────────────────────────────
  // transitions: [{ at, type, dur, dir, color, x, y, ease }]. Elements ending at `at` (show[1] ≈ at) form layer A, those starting
  // (show[0] ≈ at) form layer B; the transition plays over [at − dur/2, at + dur/2]. Elements that span the cut (background, caption)
  // stay in place. Layers are processed in screen space; if there is a camera, it is inverted.
  const TRANS = (window.MK_TRANS ?? []).map((x) => ({ type: TH.transition ?? "fade", ...x })).map((x) => ({ dur: { whip: 0.4, punch: 0.3, glitch: 0.4, flash: 0.5, dip: 0.8, morph: 0.9, sheet: 0.7, slideOver: 0.55, slideBack: 0.55, tab: 0.35 }[x.type] ?? 0.6, ...x }));
  for (const tr of TRANS) for (const o of window.MK_SCENE) if (o.show) {
    if (Math.abs(o.show[1] - tr.at) <= 0.11) o.__cutOut = tr;
    if (Math.abs(o.show[0] - tr.at) <= 0.11) o.__cutIn = tr;
  }
  const active = (t) => TRANS.find((x) => Math.abs(t - x.at) < x.dur / 2) ?? null;
  let layers = [];
  function layer(side, parent, isWorld) {
    let L = layers.find((x) => x.parent === parent);
    if (!L) { L = { parent, inv: isWorld ? MK.cam : null, A: el("g", { "data-mk-layer": "A" }, parent), B: el("g", { "data-mk-layer": "B" }, parent) }; layers.push(L); }
    return L[side];
  }
  const DIRV = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  // Helpers: screen-space transform (fwd⁻¹·S·fwd under a camera), soft-edged mask, directional blur.
  const T = (L, g, s) => g.setAttribute("transform", L.inv ? `${L.inv[1]} ${s} ${L.inv[0]}` : s);
  const about = (x, y, sc) => `translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`;
  // The mask reveals B; A is hidden with the inverse of the same mask (so that, if B's background is transparent, A does not stay underneath and vanish abruptly at the end).
  function mask(L, g, defs, build, other = L.A) {
    const id = `mkm${uid++}`, m = el("mask", { id, maskUnits: "userSpaceOnUse", x: -1e5, y: -1e5, width: 2e5, height: 2e5 }, defs);
    build(el("g", { transform: L.inv ? L.inv[1] : null }, m)); g.setAttribute("mask", `url(#${id})`);
    if (!other) return;
    const f = el("filter", { id: id + "i", filterUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H, "color-interpolation-filters": "sRGB" }, defs), ct = el("feComponentTransfer", {}, f);
    for (const ch of ["R", "G", "B"]) el("feFunc" + ch, { type: "table", tableValues: "1 0" }, ct);
    const m2 = el("mask", { id: id + "n", maskUnits: "userSpaceOnUse", x: -1e5, y: -1e5, width: 2e5, height: 2e5 }, defs), inner = el("g", { filter: `url(#${id}i)` }, el("g", { transform: L.inv ? L.inv[1] : null }, m2));
    el("rect", { x: 0, y: 0, width: W, height: H, fill: "#000" }, inner); build(inner); other.setAttribute("mask", `url(#${id}n)`);
  }
  function dirBlur(g, defs, sx, sy) {
    if (sx < 0.3 && sy < 0.3) return;
    const id = `mkv${uid++}`, f = el("filter", { id, filterUnits: "userSpaceOnUse", x: -W, y: -H, width: 3 * W, height: 3 * H }, defs);
    el("feGaussianBlur", { stdDeviation: `${sx.toFixed(2)} ${sy.toFixed(2)}` }, f); g.setAttribute("filter", `url(#${id})`);
  }
  const op = (g, v) => (v <= 0.001 ? g.setAttribute("display", "none") : v < 0.999 ? (g.style.opacity = v.toFixed(4)) : null);
  const overlay = (svg, color, o) => { if (o > 0.001) el("rect", { x: 0, y: 0, width: W, height: H, fill: color, opacity: o.toFixed(4) }, svg); };
  const lin = (defs, a, stops) => { const id = `mkl${uid++}`, gr = el("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: a[0], y1: a[1], x2: a[2], y2: a[3] }, defs); for (const [off, c] of stops) el("stop", { offset: clamp(off), "stop-color": c }, gr); return `url(#${id})`; };
  // Page-transition helpers: the region a transition is confined to, and an inner group that carries the motion while the
  // layer itself holds the clip (so the clip stays put on screen).
  const area = (c) => { const a = c.tr.area; return a ? { x: a.x, y: a.y, w: a.w, h: a.h, rx: a.rx ?? 0 } : { x: 0, y: 0, w: W, h: H, rx: 0 }; };
  function inner(c, g) {
    if (!c.tr.area) return g;
    const a = c.tr.area, id = `mkar${uid++}`, n = document.createElementNS(NS, "g"); while (g.firstChild) n.appendChild(g.firstChild); g.appendChild(n);
    el("rect", { x: a.x, y: a.y, width: a.w, height: a.h, rx: a.rx ?? 0 }, el("clipPath", { id }, c.defs)); g.setAttribute("clip-path", `url(#${id})`);
    return n;
  }
  const TR = {
    fade: (c) => { op(c.A, 1 - c.e ** 3); op(c.B, c.e); },
    // wipe: B is revealed by a soft-edged curtain (dir: the direction the curtain travels).
    wipe: (c) => {
      const [dx, dy] = DIRV[c.tr.dir ?? "right"], soft = c.tr.soft ?? 0.12, a = c.e * (1 + soft) - soft, b = a + soft;
      const line = dx > 0 ? [0, 0, W, 0] : dx < 0 ? [W, 0, 0, 0] : dy > 0 ? [0, 0, 0, H] : [0, H, 0, 0];
      mask(c.L, c.B, c.defs, (m) => el("rect", { x: 0, y: 0, width: W, height: H, fill: lin(c.defs, line, [[0, "#fff"], [a, "#fff"], [b, "#000"], [1, "#000"]]) }, m));
    },
    // push: both scenes slide together. cover: B slides over A. whip: a very fast slide with directional blur.
    push: (c, k = 0.012) => {
      const [dx, dy] = DIRV[c.tr.dir ?? "left"], sp = Math.sin(Math.PI * c.p) * k;
      T(c.L, c.A, `translate(${dx * W * c.e} ${dy * H * c.e})`); T(c.L, c.B, `translate(${-dx * W * (1 - c.e)} ${-dy * H * (1 - c.e)})`);
      for (const g of [c.A, c.B]) dirBlur(g, c.defs, Math.abs(dx) * W * sp, Math.abs(dy) * H * sp);
    },
    whip: (c) => TR.push(c, 0.075),
    cover: (c) => { const [dx, dy] = DIRV[c.tr.dir ?? "left"]; T(c.L, c.B, `translate(${-dx * W * (1 - c.e)} ${-dy * H * (1 - c.e)})`); T(c.L, c.A, about(W / 2, H / 2, 1 - 0.06 * c.e)); c.A.style.filter = `brightness(${(1 - 0.45 * c.e).toFixed(3)})`; },
    // zoom: A grows and blurs away, B settles into place from behind.
    zoom: (c) => {
      const x = c.tr.x ?? W / 2, y = c.tr.y ?? H / 2;
      T(c.L, c.A, about(x, y, 1 + 0.9 * c.e)); c.A.style.filter = `blur(${(14 * c.e).toFixed(2)}px)`; op(c.A, 1 - clamp((c.e - 0.25) / 0.6));
      T(c.L, c.B, about(x, y, 0.72 + 0.28 * c.e)); c.B.style.filter = c.e < 0.98 ? `blur(${(10 * (1 - c.e)).toFixed(2)}px)` : ""; op(c.B, clamp(c.e / 0.6));
    },
    blur: (c) => { c.A.style.filter = `blur(${(26 * c.e).toFixed(2)}px)`; op(c.A, 1 - c.e ** 2); if (c.e < 0.98) c.B.style.filter = `blur(${(26 * (1 - c.e)).toFixed(2)}px)`; op(c.B, c.e); },
    iris: (c) => {
      const x = c.tr.x ?? W / 2, y = c.tr.y ?? H / 2, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.12 * c.e, id = `mkr${uid++}`;
      const gr = el("radialGradient", { id, gradientUnits: "userSpaceOnUse", cx: x, cy: y, r: Math.max(1, R) }, c.defs);
      el("stop", { offset: 0.9, "stop-color": "#fff" }, gr); el("stop", { offset: 1, "stop-color": "#000" }, gr);
      mask(c.L, c.B, c.defs, (m) => el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id})` }, m));
    },
    clock: (c) => {
      const x = c.tr.x ?? W / 2, y = c.tr.y ?? H / 2, R = Math.hypot(W, H), a = c.e * 2 * Math.PI - Math.PI / 2;
      const d = c.e >= 0.999 ? `M0,0H${W}V${H}H0Z` : `M${x},${y} L${x},${y - R} A${R},${R} 0 ${c.e > 0.5 ? 1 : 0} 1 ${x + R * Math.cos(a)},${y + R * Math.sin(a)} Z`;
      mask(c.L, c.B, c.defs, (m) => el("path", { d, fill: "#fff" }, m));
    },
    blinds: (c) => {
      const n = c.tr.n ?? 8, vert = (c.tr.dir ?? "right") === "right" || c.tr.dir === "left";
      mask(c.L, c.B, c.defs, (m) => { for (let i = 0; i < n; i++) { const k = clamp(c.e * 1.5 - (i / n) * 0.5); el("rect", vert ? { x: (i * W) / n, y: 0, width: (W / n) * k + 0.5, height: H, fill: "#fff" } : { x: 0, y: (i * H) / n, width: W, height: (H / n) * k + 0.5, fill: "#fff" }, m); } });
    },
    // dissolve: dissolving by noise threshold (piece by piece, like burning paper).
    dissolve: (c) => {
      const id = `mkn${uid++}`, f = el("filter", { id, filterUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H, "color-interpolation-filters": "sRGB" }, c.defs), th = 0.82 - 0.64 * c.e, k = 14;
      el("feTurbulence", { type: "fractalNoise", baseFrequency: c.tr.scale ?? 0.011, numOctaves: 3, seed: 7 }, f);
      el("feColorMatrix", { type: "matrix", values: "1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" }, f);
      const ct = el("feComponentTransfer", {}, f); for (const ch of ["R", "G", "B"]) el("feFunc" + ch, { type: "linear", slope: k, intercept: 0.5 - k * th }, ct);
      mask(c.L, c.B, c.defs, (m) => el("rect", { x: 0, y: 0, width: W, height: H, filter: `url(#${id})` }, m));
    },
    // flash / dip: hard cut in the middle with a color flash on top (flash: white and short, dip: goes down to black and back).
    flash: (c, color = "#FFFFFF") => { op(c.A, c.p < 0.5 ? 1 : 0); op(c.B, c.p < 0.5 ? 0 : 1); c.over = [c.tr.color ?? color, 1 - Math.abs(2 * c.p - 1) ** 1.6]; },
    dip: (c) => TR.flash(c, TH.colors?.bg && MK.lum(TH.colors.bg) > 0.5 ? "#FFFFFF" : "#000000"),
    // punch: hard cut + short flash + B settles from slightly enlarged (the "punch cut" of short videos).
    punch: (c) => { op(c.A, c.p < 0.5 ? 1 : 0); op(c.B, c.p < 0.5 ? 0 : 1); if (c.p < 0.5) T(c.L, c.A, about(W / 2, H / 2, 1 + 0.05 * E.inCubic(c.p * 2))); else T(c.L, c.B, about(W / 2, H / 2, 1.07 - 0.07 * E.outCubic(c.p * 2 - 1))); c.over = [c.tr.color ?? "#FFFFFF", 0.55 * (1 - Math.abs(2 * c.p - 1)) ** 2]; },
    glitch: (c) => {
      op(c.A, c.p < 0.5 ? 1 : 0); op(c.B, c.p < 0.5 ? 0 : 1);
      const amt = Math.sin(Math.PI * c.p), id = `mkgl${uid++}`, f = el("filter", { id, filterUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H, "color-interpolation-filters": "sRGB" }, c.defs), a = 14 * amt;
      el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.0001 0.035", numOctaves: 1, seed: Math.round(c.t * 30) % 97, result: "n0" }, f);
      el("feColorMatrix", { in: "n0", type: "matrix", values: "1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 1", result: "n1" }, f);
      const ct = el("feComponentTransfer", { in: "n1", result: "n" }, f); el("feFuncR", { type: "discrete", tableValues: "0.5 0.1 0.5 0.9 0.5 0.3 0.5 0.75 0.5" }, ct);
      el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 240 * amt, xChannelSelector: "R", yChannelSelector: "G", result: "d" }, f);
      el("feColorMatrix", { in: "d", type: "matrix", values: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "r" }, f); el("feOffset", { in: "r", dx: a, result: "r2" }, f);
      el("feColorMatrix", { in: "d", type: "matrix", values: "0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0", result: "gb" }, f); el("feOffset", { in: "gb", dx: -a, result: "gb2" }, f);
      el("feBlend", { in: "r2", in2: "gb2", mode: "screen" }, f);
      (c.p < 0.5 ? c.A : c.B).setAttribute("filter", `url(#${id})`);
    },
    // leak: crossfade + warm light leak (film burn).
    leak: (c) => { TR.fade(c); c.leak = Math.sin(Math.PI * c.p); },
    // Page transitions, as in app navigation. slideOver: the new page slides in over the old one, which shifts a little and dims
    // (push to a detail page). slideBack: the reverse (the old page slides away and uncovers the new one). sheet: the new page
    // rises from the bottom with rounded top corners while the old one steps back. tab: the new page fades in over the old one with a
    // small side shift (the old page stays opaque underneath, so the background never shows through).
    // `area: { x, y, w, h, rx }` confines a page transition to a region, for example the screen of a phone drawn in the scene:
    // pages travel by the area's size and are clipped to it, so nothing slides across the device frame.
    slideOver: (c) => { const [dx, dy] = DIRV[c.tr.dir ?? "left"], a = area(c), A = inner(c, c.A), B = inner(c, c.B); T(c.L, B, `translate(${-dx * a.w * (1 - c.e)} ${-dy * a.h * (1 - c.e)})`); T(c.L, A, `translate(${dx * a.w * 0.28 * c.e} ${dy * a.h * 0.28 * c.e})`); A.style.filter = `brightness(${(1 - 0.35 * c.e).toFixed(3)})`; },
    slideBack: (c) => { const [dx, dy] = DIRV[c.tr.dir ?? "right"], a = area(c); c.B.after(c.A); const A = inner(c, c.A), B = inner(c, c.B); T(c.L, A, `translate(${dx * a.w * c.e} ${dy * a.h * c.e})`); T(c.L, B, `translate(${-dx * a.w * 0.28 * (1 - c.e)} ${-dy * a.h * 0.28 * (1 - c.e)})`); B.style.filter = c.e < 0.999 ? `brightness(${(0.65 + 0.35 * c.e).toFixed(3)})` : ""; },
    // sheet: `top` is where the sheet's edge rests (fraction of the area's height). With `settle: false` it stays there, as a
    // partial sheet over the page below; by default it travels on in the last fifth and ends as a full page.
    sheet: (c) => {
      const a = area(c), top = a.h * (c.tr.top ?? 0.06), rx = c.tr.rx ?? Math.min(a.w, a.h) * 0.045, id = `mksh${uid++}`, A = inner(c, c.A);
      let B = inner(c, c.B); if (B === c.B) { B = document.createElementNS(NS, "g"); while (c.B.firstChild) B.appendChild(c.B.firstChild); c.B.appendChild(B); }
      T(c.L, A, about(a.x + a.w / 2, a.y + a.h * 0.35, 1 - 0.07 * c.e)); A.style.filter = `brightness(${(1 - 0.45 * c.e).toFixed(3)})`;
      const full = c.tr.settle !== false, y = (full ? top : 0) + (a.h - (full ? top : 0)) * (1 - c.e), settle = full ? clamp((c.p - 0.8) / 0.2) : 0, yy = y * (1 - settle), r = full ? rx * (1 - settle) : 0;
      B.setAttribute("transform", `translate(0 ${yy.toFixed(2)})`);
      if (full && !c.L.inv && !c.tr.area) { el("rect", { x: 0, y: yy, width: W, height: H + rx, rx: r }, el("clipPath", { id }, c.defs)); c.B.setAttribute("clip-path", `url(#${id})`); }
    },
    tab: (c) => { const [dx] = DIRV[c.tr.dir ?? "left"], d = W * 0.035; T(c.L, c.B, `translate(${-dx * d * (1 - c.e)} 0)`); op(c.B, clamp(c.e / 0.85)); },
    // morph: matched elements are handled one by one in morphApply (see below); layers are left alone.
    morph: () => {},
  };
  function leak(svg, defs, amt, phase, colors = ["#FF7A18", "#FFD36B", "#FF3D6E"]) {
    if (amt <= 0.003) return;
    const g = el("g", { opacity: amt.toFixed(4) }, svg); g.style.mixBlendMode = "screen";
    colors.forEach((col, i) => {
      const id = `mkk${uid++}`, gr = el("radialGradient", { id }, defs); el("stop", { offset: 0, "stop-color": col, "stop-opacity": 0.95 }, gr); el("stop", { offset: 0.55, "stop-color": col, "stop-opacity": 0.3 }, gr); el("stop", { offset: 1, "stop-color": col, "stop-opacity": 0 }, gr);
      const q = phase * (0.9 + 0.35 * i) + i * 2.1, x = W * (0.5 + 0.62 * Math.sin(q)), y = H * (0.5 + 0.45 * Math.cos(q * 0.8 + i));
      el("ellipse", { cx: x, cy: y, rx: Math.max(W, H) * (0.55 - 0.1 * i), ry: Math.max(W, H) * (0.34 + 0.08 * i), fill: `url(#${id})`, transform: `rotate(${30 + 50 * i + 20 * Math.sin(q)} ${x} ${y})` }, g);
    });
  }

  // ── Look (film treatment) ─────────────────────────────────────────────────────────────────
  // look: { grade, vignette, grain, letterbox, scanlines, chroma, bloom, flicker, dust, leak }. The color grade is applied
  // to the root group as a filter, the others as layers on top.
  const tbl = (r, g, b, sat = 1) => ({ r, g, b, sat });
  const GRADE = {
    cinema: tbl("0 0.21 0.51 0.80 1", "0.01 0.24 0.5 0.76 0.98", "0.07 0.30 0.50 0.70 0.91", 1.08),
    warm: tbl("0 0.28 0.55 0.81 1", "0 0.25 0.5 0.75 0.98", "0 0.21 0.44 0.67 0.89", 1.05),
    cold: tbl("0 0.21 0.45 0.70 0.94", "0 0.24 0.5 0.75 0.99", "0.04 0.29 0.55 0.80 1", 0.95),
    faded: tbl("0.09 0.3 0.52 0.74 0.93", "0.08 0.3 0.52 0.74 0.93", "0.11 0.31 0.52 0.73 0.91", 0.8),
    vivid: tbl("0 0.19 0.5 0.81 1", "0 0.19 0.5 0.81 1", "0 0.19 0.5 0.81 1", 1.32),
    night: tbl("0.02 0.22 0.48 0.76 0.98", "0 0.21 0.47 0.76 1", "0.08 0.33 0.57 0.81 1", 1.15),
    mono: tbl("0 0.19 0.5 0.81 1", "0 0.19 0.5 0.81 1", "0 0.19 0.5 0.81 1", 0),
    sepia: { matrix: "0.46 0.66 0.16 0 0  0.33 0.62 0.15 0 0  0.24 0.46 0.13 0 0  0 0 0 1 0", r: "0.04 0.27 0.52 0.77 0.97", g: "0.03 0.26 0.51 0.75 0.95", b: "0.03 0.25 0.48 0.71 0.9" },
  };
  function grainTile() {
    if (window.__mkGrain) return window.__mkGrain;
    const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const cx = cv.getContext("2d"), im = cx.createImageData(n, n);
    let s = 0x2f6e2b1; const r = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < n * n; i++) { const v = 128 + (r() + r() + r() - 1.5) * 150; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    cx.putImageData(im, 0, 0); return (window.__mkGrain = cv.toDataURL("image/png"));
  }
  function root(svg, defs, t) {
    layers = []; uid = 0; morphItems = [];
    for (const n of softened) n.removeAttribute("filter"); softened = [];
    if (TH.bg2) { const id = "mkthbg", gr = el("linearGradient", { id, x1: 0, y1: 0, x2: TH.bgAngle ? 1 : 0, y2: 1 }, defs); el("stop", { offset: 0, "stop-color": window.MK_BG ?? C.bg }, gr); el("stop", { offset: 1, "stop-color": TH.bg2 }, gr); el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id})` }, svg); }
    const L = LOOK; if (!L || !(L.grade || L.chroma || L.bloom)) return null;
    const r = document.createElementNS(NS, "g"); while (svg.childNodes.length > 1) r.appendChild(svg.childNodes[1]); svg.appendChild(r);
    const f = el("filter", { id: "mklook", filterUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H, "color-interpolation-filters": "sRGB" }, defs);
    let last = "SourceGraphic";
    if (L.grade) {
      const G = typeof L.grade === "string" ? need(GRADE, L.grade, "color grade") : L.grade;
      if (G.matrix) { el("feColorMatrix", { in: last, type: "matrix", values: G.matrix, result: "gm" }, f); last = "gm"; }
      if (G.sat !== undefined && G.sat !== 1) { el("feColorMatrix", { in: last, type: "saturate", values: G.sat, result: "gs" }, f); last = "gs"; }
      const ct = el("feComponentTransfer", { in: last, result: "gt" }, f); for (const ch of ["r", "g", "b"]) if (G[ch]) el("feFunc" + ch.toUpperCase(), { type: "table", tableValues: G[ch] }, ct); last = "gt";
    }
    if (L.bloom) {
      const ct = el("feComponentTransfer", { in: last, result: "bh" }, f); for (const ch of ["R", "G", "B"]) el("feFunc" + ch, { type: "linear", slope: 3, intercept: -1.9 }, ct);
      el("feGaussianBlur", { in: "bh", stdDeviation: Math.max(W, H) * 0.012, result: "bb" }, f);
      const c2 = el("feComponentTransfer", { in: "bb", result: "bc" }, f); el("feFuncA", { type: "linear", slope: L.bloom }, c2);
      el("feBlend", { in: "bc", in2: last, mode: "screen", result: "bo" }, f); last = "bo";
    }
    if (L.chroma) {
      el("feColorMatrix", { in: last, type: "matrix", values: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "cr" }, f); el("feOffset", { in: "cr", dx: L.chroma, result: "cr2" }, f);
      el("feColorMatrix", { in: last, type: "matrix", values: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "cg" }, f);
      el("feColorMatrix", { in: last, type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", result: "cb" }, f); el("feOffset", { in: "cb", dx: -L.chroma, result: "cb2" }, f);
      el("feBlend", { in: "cr2", in2: "cg", mode: "screen", result: "c1" }, f); el("feBlend", { in: "c1", in2: "cb2", mode: "screen" }, f);
    }
    r.setAttribute("filter", "url(#mklook)");
    return r;
  }
  function finish(svg, defs, t, tr) {
    if (tr) {
      const p = clamp((t - (tr.at - tr.dur / 2)) / tr.dur), e = ez(tr.ease, tr.type === "whip" ? "inOutExpo" : "inOutCubic")(p), fn = need(TR, tr.type, "transition");
      let over = null, lk = 0;
      for (const L of layers) { const c = { L, A: L.A, B: L.B, defs, p, e, t, tr }; fn(c); over = c.over ?? over; lk = c.leak ?? lk; }
      if (!layers.length) { const c = { L: {}, A: g0(defs), B: g0(defs), defs, p, e, t, tr }; fn(c); over = c.over; lk = c.leak ?? 0; }
      if (tr.type === "morph") { morphT = t; morphApply(p, e); }
      if (over) overlay(svg, over[0], over[1]);
      leak(svg, defs, lk * (tr.amount ?? 0.85), 1.2 + p * 2.2);
    }
    const L = LOOK; if (!L) return;
    const fr = Math.round(t * 30);
    if (L.leak) leak(svg, defs, L.leak * (0.55 + 0.45 * Math.sin(t * 0.35)), t * 0.16);
    if (L.vignette) { const gr = el("radialGradient", { id: "mkvg", cx: 0.5, cy: 0.5, r: 0.75 }, defs); el("stop", { offset: 0.45, "stop-color": "#000", "stop-opacity": 0 }, gr); el("stop", { offset: 1, "stop-color": "#000", "stop-opacity": L.vignette }, gr); el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#mkvg)" }, svg); }
    if (L.scanlines) { const pt = el("pattern", { id: "mksc", width: 4, height: 4, patternUnits: "userSpaceOnUse" }, defs); el("rect", { x: 0, y: 0, width: 4, height: 2, fill: "#000" }, pt); el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#mksc)", opacity: L.scanlines }, svg); }
    if (L.grain) {
      const s = L.grainSize ?? Math.max(1, Math.round(Math.max(W, H) / 1100)), pt = el("pattern", { id: "mkgr", width: 256, height: 256, patternUnits: "userSpaceOnUse", patternTransform: `translate(${Math.floor(rnd(fr, 5) * 256)} ${Math.floor(rnd(fr, 6) * 256)}) scale(${s})` }, defs);
      el("image", { href: grainTile(), width: 256, height: 256 }, pt);
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#mkgr)", opacity: L.grain }, svg).style.mixBlendMode = "overlay";
    }
    if (L.dust) {
      const g = el("g", { opacity: Math.min(1, L.dust) }, svg);
      for (let i = 0; i < 5; i++) if (rnd(fr * 7 + i, 2) < 0.5) el("circle", { cx: rnd(fr + i, 3) * W, cy: rnd(fr + i, 4) * H, r: 0.8 + rnd(fr + i, 8) * 2.6, fill: rnd(i + fr, 9) < 0.6 ? "#0b0906" : "#fff", opacity: 0.5 }, g);
      const sf = Math.floor(fr / 3); if (rnd(sf, 11) < 0.35) { const x = rnd(sf, 12) * W + rnd(fr, 13) * 3; el("line", { x1: x, y1: 0, x2: x + 4, y2: H, stroke: "#fff", "stroke-width": 1.2, opacity: 0.22 }, g); }
    }
    if (L.flicker) overlay(svg, "#000", L.flicker * 0.16 * rnd(fr, 21));
    if (L.letterbox) { const bar = L.letterbox > 1 ? Math.max(0, (H - W / L.letterbox) / 2) : H * L.letterbox; if (bar > 0) { el("rect", { x: 0, y: 0, width: W, height: bar, fill: "#000" }, svg); el("rect", { x: 0, y: H - bar, width: W, height: bar, fill: "#000" }, svg); } }
  }

  // ── New elements ──────────────────────────────────────────────────────────────────────────
  const DISPLAY = () => TH.fonts?.display ?? null;
  const tnode = (attrs, text, g) => { const n = el("text", attrs, g); n.textContent = text; return n; };
  const up = (s, o) => (o.upper ? s.toLocaleUpperCase(LANG) : s);
  const plain = (w) => w.toLocaleLowerCase(LANG).replace(/[^\p{L}\p{N}]/gu, "");
  const isKey = (w, keys) => { const p = plain(w); return keys.some((k) => p.startsWith(k)); };
  // Text layout: word widths are measured and wrapped into lines by maxWidth; the result is stored on the element.
  function layout(o, g, text, base, maxWidth, chars, gap = 0) {
    const key = `${text}|${base["font-size"]}|${maxWidth}`; if (o.__lay?.key === key) return o.__lay;
    const probe = el("text", { ...base, x: 0, y: -9999, "text-anchor": "start" }, g), meas = (s) => { probe.textContent = s; return probe.getComputedTextLength(); };
    const sp = meas("a a") - meas("aa") + gap, lines = [];
    for (const raw of text.split("\n")) {
      let cur = { words: [], w: 0 };
      for (const s of raw.split(/\s+/).filter(Boolean)) {
        const w = meas(s); if (cur.words.length && maxWidth && cur.w + sp + w > maxWidth) { lines.push(cur); cur = { words: [], w: 0 }; }
        const x = cur.words.length ? cur.w + sp : 0, word = { s, x, w };
        if (chars) { probe.textContent = s; word.chars = [...s].map((ch, i) => ({ s: ch, x: x + probe.getStartPositionOfChar(i).x, w: probe.getSubStringLength(i, 1) })); }
        cur.words.push(word); cur.w = x + w;
      }
      lines.push(cur);
    }
    probe.remove(); return (o.__lay = { key, lines, sp });
  }
  const lineX = (x, w, anchor) => (anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x);
  const UNIT = {
    rise: (k, s) => ({ dy: 0.7 * s * k }), drop: (k, s) => ({ dy: -0.7 * s * k }), fade: () => ({}), pop: (k) => ({ sc: Math.max(0.001, 1 - 0.7 * k) }),
    blur: (k) => ({ blur: 14 * Math.max(0, k) }), slide: (k, s) => ({ dx: 0.9 * s * k }), reveal: (k, s) => ({ dy: 1.15 * s * k, op: 1, clip: true }),
    type: () => ({ op: 1 }), track: (k, s, i, n) => ({ dx: (i - (n - 1) / 2) * 0.35 * s * k }),
  };
  // Paper plates behind a kinetic headline (2.10): one sticker of paper per line, with a torn, cloud or round edge. It pops in with
  // the line's first piece and, with `grow` (default), widens as the pieces arrive, so typed text is written onto it.
  // plate: true | { fill, edge: "torn"|"cloud"|"round", pad, padY, rough, tilt (degrees, or one per line), grow, shadow, opacity, seed }
  // Lightness (0–1) of any CSS color form ("#fff", "white", "rgb(…)"), as the browser resolves it; null if it cannot.
  const cssLum = (c, g) => { const p = el("rect", { fill: c }, g), m = String(getComputedStyle(p).fill).match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); p.remove(); return m ? (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255 : null; };
  function plates(o, PL, L, units, T0, t, size, lh, g) {
    const edge = PL.edge ?? "torn", fill = PL.fill ?? "#FFFFFF", px = PL.pad ?? size * 0.36, py = PL.padY ?? size * 0.24, amp = PL.rough ?? size * 0.09, step = size * (edge === "cloud" ? 0.34 : 0.15);
    if (!["torn", "cloud", "round"].includes(edge)) throw new Error(`unknown plate edge: "${edge}" (available: torn, cloud, round)`);
    let filter = null;
    if (PL.shadow !== false) { const id = `mkps${uid++}`, f = el("filter", { id, x: "-10%", y: "-30%", width: "120%", height: "170%" }, el("defs", {}, g)); el("feDropShadow", { dx: 0, dy: size * 0.05, stdDeviation: size * 0.07, "flood-color": "#000", "flood-opacity": 0.3 }, f); filter = `url(#${id})`; }
    L.lines.forEach((_, li) => {
      const idx = units.map((u, i) => (u.li === li ? i : -1)).filter((i) => i >= 0); if (!idx.length) return;
      const shown = idx.filter((i) => t >= T0(i)); if (!shown.length) return;
      const pop = E.outBack(clamp((t - T0(idx[0])) / 0.22)), all = PL.grow === false ? idx : shown, ly = units[idx[0]].y;
      const x0 = Math.min(...idx.map((i) => units[i].x)) - px, x1 = Math.max(...all.map((i) => units[i].x + units[i].w)) + px, y0 = ly - size * 0.5 - py, y1 = ly + size * 0.5 + py;
      const sd = PL.seed ?? Math.round(val(o.x, t)) + li * 97, jit = (k, s) => rnd(sd + k, s) * amp, tilt = Array.isArray(PL.tilt) ? PL.tilt[li] ?? 0 : PL.tilt ?? 0;
      let d;
      if (edge === "round") d = `M${x0 + size * 0.25},${y0} H${x1 - size * 0.25} Q${x1},${y0} ${x1},${y0 + size * 0.25} V${y1 - size * 0.25} Q${x1},${y1} ${x1 - size * 0.25},${y1} H${x0 + size * 0.25} Q${x0},${y1} ${x0},${y1 - size * 0.25} V${y0 + size * 0.25} Q${x0},${y0} ${x0 + size * 0.25},${y0} Z`;
      else {
        // Points every `step` along the edge, counted from the left so the edge already drawn stays put while the plate widens.
        const c = size * 0.14, n = Math.max(1, Math.floor((x1 - x0 - 2 * c) / step)), xs = Array.from({ length: n + 1 }, (_, k) => x0 + c + ((x1 - x0 - 2 * c) * k) / n);
        const nv = Math.max(1, Math.round((y1 - y0 - 2 * c) / step)), ys = Array.from({ length: nv + 1 }, (_, k) => y0 + c + ((y1 - y0 - 2 * c) * k) / nv);
        const bump = (k, s) => (edge === "cloud" ? 0 : jit(k, s));
        // Each point carries its edge's outward normal; cloud bows every segment outwards into a scallop.
        const P = [...xs.map((xx, k) => [xx, y0 - bump(k, 1), 0, -1]), ...ys.map((yy, k) => [x1 + bump(k, 2), yy, 1, 0]), ...xs.slice().reverse().map((xx, k) => [xx, y1 + bump(xs.length - 1 - k, 3), 0, 1]), ...ys.slice().reverse().map((yy, k) => [x0 - bump(ys.length - 1 - k, 4), yy, -1, 0])];
        d = edge === "cloud" ? `M${P[0][0]},${P[0][1]} ` + P.map((q, k) => { const r = P[(k + 1) % P.length], h = amp * (1.1 + 0.6 * rnd(sd + k, 7)); return `Q${(q[0] + r[0]) / 2 + (q[2] + r[2]) * h},${(q[1] + r[1]) / 2 + (q[3] + r[3]) * h} ${r[0]},${r[1]}`; }).join(" ") + " Z" : P.map((q, k) => `${k ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ") + " Z";
      }
      const cx = x0, cy = (y0 + y1) / 2, s = 0.6 + 0.4 * pop;
      el("path", { d, fill, "fill-opacity": PL.opacity ?? 1, filter, opacity: clamp(pop * 2), transform: `rotate(${tilt} ${(x0 + x1) / 2} ${cy}) ${about(cx, cy, s)}` }, g);
    });
  }
  // kinetic: a headline that arrives word by word / letter by letter / line by line. { text, x, y, size, by: "word"|"char"|"line",
  // fx: rise|drop|fade|pop|blur|slide|reveal|type|track, at, step, dur, ease, maxWidth, keys, accent, marker, upper }
  draw.kinetic = (o, t, g) => {
    const x = val(o.x, t), y = val(o.y, t), by = o.by ?? "word", fx = o.fx ?? TH.motion?.text ?? "rise", grp = `k${uid++}`, txt = up(String(val(o.text, t)), o);
    const baseOf = (sz) => ({ "font-size": sz, "font-weight": o.weight ?? 800, "font-family": o.font ?? DISPLAY(), "letter-spacing": o.tracking ?? null, "dominant-baseline": "central" });
    // Fit (1.5): if maxHeight is given, the text is shrunk until its lines fit that height (and the longest word fits maxWidth).
    let size = val(o.size ?? 56, t);
    if (o.maxHeight) {
      const fk = `${txt}|${size}|${o.maxWidth}|${o.maxHeight}`;
      if (o.__fit?.key !== fk) {
        let sz = size;
        for (let i = 0; i < 24; i++) { const l = layout({}, g, txt, baseOf(sz), o.maxWidth, false); if (l.lines.length * sz * (o.leading ?? 1.2) <= o.maxHeight && (!o.maxWidth || Math.max(...l.lines.map((q) => q.w)) <= o.maxWidth)) break; sz = Math.max(size * (o.minScale ?? 0.4), sz * 0.94); }
        o.__fit = { key: fk, size: Math.round(sz * 10) / 10 };
      }
      size = o.__fit.size;
    }
    const lh = size * (o.leading ?? 1.2), base = baseOf(size);
    const L = layout(o, g, txt, base, o.maxWidth, by === "char"), keys = (o.keys ?? []).map((k) => k.toLocaleLowerCase(LANG)), accent = o.accent ?? C.accent ?? C.red;
    const at = o.at ?? o.show?.[0] ?? 0, step = o.step ?? (by === "char" ? 0.03 : by === "line" ? 0.22 : 0.09), dur = o.dur ?? (fx === "type" ? 0.001 : 0.55), e = ez(o.ease, fx === "pop" ? "outBack" : "outExpo"), fn = need(UNIT, fx, "text motion");
    const y0 = y - (o.valign === "middle" ? ((L.lines.length - 1) * lh) / 2 : 0), units = [];
    // Narration sync (1.5): with sync: true, each word (or line) arrives at the moment it is spoken in the narration. The text's words
    // are looked up in order in the word timings after `at` (or show[0] if absent); a word that is not found arrives at the fixed step.
    let syncT = null;
    if (o.sync && by !== "char" && window.MK_WORDS?.length) {
      const sk = `${txt}|${at}`;
      if (o.__sync?.key !== sk) {
        const Wd = window.MK_WORDS, toks = L.lines.flatMap((ln) => ln.words.map((w) => plain(w.s))), times = []; let wi = Wd.findIndex((w) => (w[2] ?? w[1]) >= at - 0.3); if (wi < 0) wi = Wd.length;
        for (const tk of toks) { let k = wi; while (k < Wd.length && k < wi + 12 && !(tk && plain(Wd[k][0]).startsWith(tk))) k++; if (k < Wd.length && k < wi + 12) { times.push(Wd[k][1] - (o.lead ?? 0.08)); wi = k + 1; } else times.push(null); }
        o.__sync = { key: sk, times };
      }
      let wi = 0, last = at; syncT = [];
      L.lines.forEach((ln) => { if (by === "line") { const tt = o.__sync.times[wi] ?? last + step; syncT.push(tt); last = tt; wi += ln.words.length; } else for (const _ of ln.words) { const tt = o.__sync.times[wi++] ?? last + step; syncT.push(tt); last = tt; } });
    }
    const T0 = (i) => syncT?.[i] ?? at + i * step;
    // Paper plate (2.10): a sticker of paper behind each line, drawn under the text and the highlighter.
    const PL = o.plate ? (o.plate === true ? {} : o.plate) : null, pg = PL ? el("g", {}, g) : null;
    L.lines.forEach((ln, li) => {
      const lx = lineX(x, ln.w, o.anchor ?? "start"), ly = y0 + li * lh;
      if (by === "line") units.push({ s: ln.words.map((w) => w.s).join(" "), x: lx, w: ln.w, y: ly, li, key: false, word: ln.words });
      else for (const w of ln.words) { const key = isKey(w.s, keys); if (by === "char") for (const ch of w.chars) units.push({ s: ch.s, x: lx + ch.x, w: ch.w, y: ly, li, key }); else units.push({ s: w.s, x: lx + w.x, w: w.w, y: ly, li, key }); }
      // Highlighter: a band behind the key word that opens from left to right.
      if (o.marker) for (const w of ln.words) if (isKey(w.s, keys)) { const i = units.findIndex((u) => u.li === li && u.x >= lx + w.x - 0.5), q = E.outCubic(clamp((t - T0(i) - 0.25) / 0.4)); if (q > 0) el("rect", { x: lx + w.x - size * 0.12, y: ly - size * 0.42, width: (w.w + size * 0.24) * q, height: size * 0.92, rx: size * 0.08, fill: o.markerColor ?? accent, "fill-opacity": o.markerOpacity ?? 0.9, transform: `rotate(-1.2 ${lx + w.x} ${ly})` }, g); }
    });
    if (PL) plates(o, PL, L, units, T0, t, size, lh, pg);
    const ink = o.color ?? (PL ? (cssLum(PL.fill ?? "#FFFFFF", g) ?? 1) > 0.5 ? "#151515" : "#FFFFFF" : C.ink);
    let lastShown = null;
    units.forEach((u, i) => {
      const p = clamp((t - T0(i)) / dur); if (p <= 0) return; lastShown = u;
      const k = 1 - e(p), d = fn(k, size, i, units.length), tx = u.x + (d.dx ?? 0), ty = u.y + (d.dy ?? 0);
      let parent = g;
      if (d.clip && p < 1) { const id = `mkx${uid++}`; el("rect", { x: u.x - size, y: u.y - lh * 0.55, width: u.w + 2 * size, height: lh * 1.1 }, el("clipPath", { id }, el("defs", {}, g))); parent = el("g", { "clip-path": `url(#${id})` }, g); }
      const n = tnode({ ...base, x: tx, y: ty, fill: u.key && !o.marker ? accent : u.key && o.marker ? (o.markerText ?? "#111") : ink, opacity: d.op ?? clamp(p * 3), "data-grp": grp, transform: d.sc !== undefined ? about(tx + u.w / 2, ty, d.sc) : null }, u.s, parent);
      if (d.blur > 0.05) n.style.filter = `blur(${d.blur.toFixed(2)}px)`;
    });
    if (fx === "type" && o.cursor !== false && lastShown && (t - at) % 0.9 < 0.55) el("rect", { x: lastShown.x + lastShown.w + size * 0.08, y: lastShown.y - size * 0.5, width: size * 0.09, height: size, fill: accent }, g);
  };
  // Caption looks: if the caption element is given look: "pop" | "box" | "karaoke" | "build" | "follow" | "select", words are placed one by one
  // (multiple lines, outline, active word highlight). Without look, the old single-line caption is drawn.
  const capOld = draw.caption;
  // Short words a line should not end on (follow and select looks): articles, prepositions, conjunctions (English and Turkish).
  const SOFT = /^(a|an|the|of|for|to|in|on|at|by|with|from|and|or|but|as|into|that|ve|ile|bir|bu|şu|o|için|gibi|da|de)$/i;
  function chunksOf(o, Wd) {
    if (o.__chunks) return o.__chunks;
    const max = o.maxWords ?? (o.look === "follow" ? 7 : 4), maxC = o.maxChars ?? (o.look === "follow" ? 40 : 26), out = []; let cur = [], len = 0;
    // Compat 1.3+: sentences (and stretches between long pauses) are cut into balanced pieces of at most maxWords words and
    // maxChars characters, so a sentence never ends on a single orphaned word. Earlier scenes keep the greedy split below.
    if ((window.MK_COMPAT ?? 1.1) >= 1.3) {
      const groups = []; let g = [];
      Wd.forEach((w, i) => { const gap = g.length ? w[1] - (Wd[i - 1][2] ?? Wd[i - 1][1]) : 0; if (g.length && gap > 0.6) { groups.push(g); g = []; } g.push(i); if (/[.!?…]["'”’)]*$/.test(w[0])) { groups.push(g); g = []; } });
      if (g.length) groups.push(g);
      for (const grp of groups) {
        const chars = grp.reduce((a, i) => a + Wd[i][0].length + 1, 0) - 1, n = Math.max(Math.ceil(chars / maxC), Math.ceil(grp.length / max));
        if (n <= 1) { out.push(grp); continue; }
        const per = grp.length / n; let start = 0;
        for (let k = 1; k <= n; k++) { let end = k === n ? grp.length : Math.round(per * k); const comma = grp.slice(start, end + 1).findIndex((i, j) => j > 0 && start + j < grp.length - 1 && /[,;:]$/.test(Wd[i][0]) && Math.abs(start + j + 1 - per * k) <= 1); if (comma > 0 && k < n) end = start + comma + 1; if ((o.look === "follow" || o.look === "select") && k < n) { while (end - 1 > start + 1 && SOFT.test(Wd[grp[end - 1]][0])) end--; } if (end > start) { out.push(grp.slice(start, end)); start = end; } }
      }
      return (o.__chunks = out);
    }
    Wd.forEach((w, i) => {
      const gap = cur.length ? w[1] - (Wd[i - 1][2] ?? Wd[i - 1][1]) : 0;
      if (cur.length && (cur.length >= max || len + w[0].length > maxC || gap > 0.6)) { out.push(cur); cur = []; len = 0; }
      cur.push(i); len += w[0].length + 1;
      if (/[.!?…]["'”’)]*$/.test(w[0]) || (/[,;:]$/.test(w[0]) && cur.length >= 2)) { out.push(cur); cur = []; len = 0; }
    });
    if (cur.length) out.push(cur);
    return (o.__chunks = out);
  }
  draw.caption = (o, t, g) => {
    if (!o.look) return capOld(o, t, g);
    const Wd = window.MK_WORDS; if (!Wd?.length) return;
    const chunks = chunksOf(o, Wd), ci = chunks.findIndex((c, i) => t >= Wd[c[0]][1] - 0.12 && t < Math.min((Wd[c[c.length - 1]][2] ?? Wd[c[c.length - 1]][1]) + 0.4, chunks[i + 1] ? Wd[chunks[i + 1][0]][1] - 0.12 : 1e9));
    if (ci < 0) return;
    // follow: words already spoken in color, the word being spoken in accent, the words still to come in rest (a light grey),
    // left-aligned, a soft shadow instead of an outline, punctuation kept, chunks of up to two lines.
    // select: words appear as they are spoken and stay, dimmed (past), while the current one is in color; the words in keys get a
    // selection box with two handles that is dragged open from its top left corner. For a plain background (no outline).
    const F = o.look === "follow", S = o.look === "select", align = o.align ?? (F ? "start" : "middle"), anchor = align === "left" ? "start" : align === "right" ? "end" : align;
    const chunk = chunks[ci], size = o.size ?? Math.round(W * 0.06), x = o.x ?? (anchor === "start" ? W * 0.08 : anchor === "end" ? W * 0.92 : W / 2), y = o.y ?? H * 0.72, lh = size * 1.22, accent = o.accent ?? C.accent ?? C.red, color = o.color ?? (S ? C.ink : "#FFFFFF"), grp = `c${uid++}`;
    const rest = o.rest ?? (F ? "#B9BBC2" : null);
    const base = { "font-size": size, "font-weight": o.weight ?? (S ? 800 : 900), "font-family": o.font ?? (F || S ? null : DISPLAY()), "dominant-baseline": "central" };
    const text = chunk.map((i) => up(Wd[i][0].replace(o.keepPunct ?? (F || S) ? /$^/ : /[.,;:!?…]+$/u, ""), o)).join(" ");
    const sw = o.outline ?? (o.plate || o.look === "box" || F || S ? 0 : size * 0.14);
    const L = layout({}, g, text, base, o.maxWidth ?? W * 0.82, false, sw * 0.9 + (o.look === "box" ? size * 0.12 : S ? size * 0.1 : 0)), words = L.lines.flatMap((ln, li) => ln.words.map((w) => ({ ...w, li, lw: ln.w })));
    const t0 = Wd[chunk[0]][1] - 0.12, pe = E.outBack(clamp((t - t0) / 0.18)), y0 = y - ((L.lines.length - 1) * lh) / 2;
    const inner = el("g", { transform: S ? null : about(x, y, 0.9 + 0.1 * pe) }, g);
    if (F ? o.shadow !== false : S && o.shadow) { const fid = `mkcs${uid++}`, f = el("filter", { id: fid, x: "-10%", y: "-40%", width: "120%", height: "180%" }, el("defs", {}, g)); el("feDropShadow", { dx: 0, dy: size * 0.06, stdDeviation: size * 0.09, "flood-color": "#000000", "flood-opacity": 0.6 }, f); inner.setAttribute("filter", `url(#${fid})`); }
    if (o.plate) { const bw = Math.max(...L.lines.map((l) => l.w)) + size * 1.1, bh = L.lines.length * lh + size * 0.5; el("rect", { x: lineX(x, bw - size * 1.1, anchor) - size * 0.55, y: y0 - lh / 2 - size * 0.25, width: bw, height: bh, rx: size * 0.3, fill: TH.glass ?? "#0A1122", "fill-opacity": 0.72 }, inner); }
    const pos = words.map((w) => ({ x: lineX(x, w.lw, anchor) + w.x, y: y0 + w.li * lh, w: w.w }));
    const starts = chunk.map((i) => Wd[i][1] - 0.05); let ai = -1; starts.forEach((s, i) => { if (t >= s) ai = i; });
    if (o.look === "box" && ai >= 0 && pos.length) {
      const bi = Math.min(ai, pos.length - 1), q = E.outCubic(clamp((t - starts[ai]) / 0.14)), a = pos[Math.max(0, bi - 1)], b = pos[bi], same = bi > 0 && a.y === b.y, bx = same ? a.x + (b.x - a.x) * q : b.x, bw = same ? a.w + (b.w - a.w) * q : b.w, pad = size * 0.16;
      el("rect", { x: bx - pad, y: b.y - size * 0.56, width: bw + 2 * pad, height: size * 1.12, rx: size * 0.2, fill: accent }, inner);
    }
    if (S) {
      const keys = (o.keys ?? []).map((k) => plain(k)).filter(Boolean);
      words.forEach((w, i) => {
        if (i > ai) return;
        const q = E.outCubic(clamp((t - starts[i]) / 0.16)), p = pos[i], key = keys.length > 0 && isKey(w.s, keys);
        if (key) {
          const b = E.inOutCubic(clamp((t - starts[i] - 0.08) / 0.28)), px = size * 0.13, bw = (p.w + 2 * px) * b, bh = size * 1.16 * b, bx = p.x - px, by = p.y - size * 0.58, r = size * 0.085;
          if (b > 0) {
            el("rect", { x: bx, y: by, width: bw, height: bh, fill: accent, "fill-opacity": 0.2, stroke: accent, "stroke-width": size * 0.035 }, inner);
            for (const [hx, hy] of [[bx, by], [bx + bw, by + bh]]) el("circle", { cx: hx, cy: hy, r, fill: accent, stroke: C.bg, "stroke-width": size * 0.03 }, inner);
          }
        }
        const n = tnode({ ...base, x: p.x, y: p.y, fill: i === ai || key ? color : o.past ?? C.soft, opacity: q < 1 ? q.toFixed(3) : null, "data-grp": grp }, w.s, inner);
        if (q < 1) n.style.filter = `blur(${(size * 0.1 * (1 - q)).toFixed(2)}px)`;
      });
      return;
    }
    words.forEach((w, i) => {
      const said = i <= ai, act = i === ai, since = act ? t - starts[i] : 1;
      if (o.look === "build" && !said) return;
      const sc = (o.look === "pop" || o.look === "build") && act ? 1 + 0.14 * (1 - E.outCubic(clamp(since / 0.22))) + 0.06 : 1;
      const fill = o.look === "box" ? (act ? (o.boxText ?? "#111111") : color) : act || (o.keys && isKey(w.s, o.keys.map((k) => k.toLocaleLowerCase(LANG)))) ? accent : !said && rest ? rest : color;
      tnode({ ...base, x: pos[i].x, y: pos[i].y, fill, "fill-opacity": o.look === "karaoke" && !said && !rest ? 0.4 : 1, stroke: sw ? (o.stroke ?? "#0A0D18") : null, "stroke-width": sw || null, "stroke-linejoin": "round", "paint-order": "stroke", "data-grp": grp, transform: sc !== 1 ? about(pos[i].x + pos[i].w / 2, pos[i].y, sc) : null }, w.s, inner);
    });
  };
  // lower: lower third (name / source). { x, y (top left), title, sub, size, accent }: the line extends, the texts come out from behind a mask.
  draw.lower = (o, t, g) => {
    const x = val(o.x, t), y = val(o.y, t), size = o.size ?? 40, [t0, t1] = o.show ?? [0, 1e9], accent = o.accent ?? C.accent ?? C.red;
    const k = Math.min(E.outExpo(clamp((t - t0) / 0.7)), E.outCubic(clamp((t1 - t) / 0.4))), k2 = Math.min(E.outExpo(clamp((t - t0 - 0.15) / 0.7)), E.outCubic(clamp((t1 - t) / 0.4)));
    const h = o.sub ? size * 2.25 : size * 1.5, id = `mkx${uid++}`;
    const a = tnode({ x: x + size * 0.55, y: y + size * 0.72, "font-size": size, "font-weight": 800, fill: o.color ?? "#fff", "dominant-baseline": "central", "font-family": o.font ?? DISPLAY(), "data-grp": id }, o.title, g);
    const b = o.sub ? tnode({ x: x + size * 0.55, y: y + size * 1.68, "font-size": size * 0.58, "font-weight": 600, fill: o.subColor ?? "#fff", "fill-opacity": 0.82, "dominant-baseline": "central", "data-grp": id }, o.sub, g) : null;
    const w = Math.max(a.getComputedTextLength(), b?.getComputedTextLength() ?? 0) + size * 1.1;
    el("rect", { x, y, width: w * k, height: h }, el("clipPath", { id }, el("defs", {}, g)));
    const plate = el("rect", { x, y, width: w * k, height: h, rx: 6, fill: o.fill ?? TH.glass ?? "#0A1122", "fill-opacity": o.fillOpacity ?? 0.8 }, g); g.insertBefore(plate, a);
    for (const [n, kk] of [[a, k], [b, k2]]) if (n) { n.setAttribute("clip-path", `url(#${id})`); n.setAttribute("transform", `translate(${-(1 - kk) * size * 0.9} 0)`); n.setAttribute("opacity", clamp(kk * 1.6)); }
    el("rect", { x: x - size * 0.16, y: y + (h * (1 - k)) / 2, width: size * 0.16, height: h * k, fill: accent }, g);
  };
  // bars: bar chart. { x, y, w, h, data: [{ label, value, color }], max, at, step, dur, dir: "up"|"right", prefix, suffix, decimals }
  draw.bars = (o, t, g) => {
    const { x, y, w, h, data } = o, n = data.length, max = (o.max ?? Math.max(...data.map((d) => d.value)) * 1.08) || 1, at = o.at ?? o.show?.[0] ?? 0, step = o.step ?? 0.14, dur = o.dur ?? 0.9, e = ez(o.ease, "outExpo");
    const size = o.size ?? 24, grp = `b${uid++}`, ink = o.color ?? C.ink, fmt = (v) => `${o.prefix ?? ""}${((p) => p[0].replace(/\B(?=(\d{3})+(?!\d))/g, MK.num[0]) + (p[1] ? MK.num[1] + p[1] : ""))(v.toFixed(o.decimals ?? 0).split("."))}${o.suffix ?? ""}`;
    const horiz = o.dir === "right", gap = o.gap ?? 0.32, band = (horiz ? h : w) / n, th = band * (1 - gap);
    if (!horiz) el("line", { x1: x, y1: y + h, x2: x + w, y2: y + h, stroke: o.axis ?? C.soft, "stroke-width": 2, "stroke-opacity": 0.6 }, g);
    data.forEach((d, i) => {
      const p = e(clamp((t - at - i * step) / dur)), v = d.value * p, col = d.color ?? [C.teal, C.yellow, C.red, C.purple, C.green][i % 5], len = (v / max) * (horiz ? w : h);
      if (horiz) {
        const by = y + i * band + (band - th) / 2;
        el("rect", { x, y: by, width: Math.max(0, len), height: th, rx: o.rx ?? 6, fill: col }, g);
        if (d.label !== "") tnode({ x: x - 14, y: by + th / 2, "font-size": size, "font-weight": 700, fill: ink, "text-anchor": "end", "dominant-baseline": "central", "data-grp": grp }, d.label, g);
        if (p > 0.02) tnode({ x: x + len + 12, y: by + th / 2, "font-size": size, "font-weight": 800, fill: col, "dominant-baseline": "central", "data-grp": grp, opacity: clamp(p * 3) }, fmt(v), g);
      } else {
        const bx = x + i * band + (band - th) / 2;
        el("rect", { x: bx, y: y + h - len, width: th, height: Math.max(0, len), rx: o.rx ?? 6, fill: col }, g);
        if (d.label !== "") tnode({ x: bx + th / 2, y: y + h + size * 1.1, "font-size": size, "font-weight": 700, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, d.label, g);
        if (p > 0.02) tnode({ x: bx + th / 2, y: y + h - len - size * 0.8, "font-size": size, "font-weight": 800, fill: col, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp, opacity: clamp(p * 3) }, fmt(v), g);
      }
    });
  };
  // particles: particles computed from time. kind: dust | snow | rain | embers | confetti | bokeh. { n, color, x, y, w, h, at (confetti burst) }
  draw.particles = (o, t, g) => {
    const kind = o.kind ?? "dust"; if (!["dust", "snow", "rain", "embers", "confetti", "bokeh"].includes(kind)) throw new Error(`unknown particle kind: "${kind}" (available: dust, snow, rain, embers, confetti, bokeh)`);
    const n = o.n ?? { dust: 70, snow: 110, rain: 130, embers: 50, confetti: 90, bokeh: 16 }[kind], X = o.x ?? 0, Y = o.y ?? 0, w = o.w ?? W, h = o.h ?? H, u = Math.max(W, H) / 1000, sp = o.speed ?? 1;
    const wrap = (v, m) => ((v % m) + m) % m, cols = o.colors ?? [C.red, C.yellow, C.teal, C.purple, C.green];
    for (let i = 0; i < n; i++) {
      const a = rnd(i, 1), b = rnd(i, 2), c = rnd(i, 3), d = rnd(i, 4);
      if (kind === "dust") el("circle", { cx: X + wrap(a * w + (6 + 14 * c) * sp * t * u + 12 * u * Math.sin(t * 0.4 + i), w), cy: Y + wrap(b * h - (4 + 10 * d) * sp * t * u, h), r: (0.8 + 1.8 * c) * u, fill: o.color ?? "#fff", opacity: (0.12 + 0.3 * d) * (0.6 + 0.4 * Math.sin(t * (0.6 + c) + i)) }, g);
      else if (kind === "snow") el("circle", { cx: X + wrap(a * w + 26 * u * Math.sin(t * (0.5 + c) + i), w), cy: Y + wrap(b * h + (50 + 90 * c) * sp * t * u, h), r: (1.2 + 3 * c) * u, fill: o.color ?? "#fff", opacity: 0.35 + 0.5 * d }, g);
      else if (kind === "rain") { const px = X + wrap(a * w - 90 * sp * t * u, w), py = Y + wrap(b * h + (900 + 500 * c) * sp * t * u, h), l = (18 + 26 * c) * u; el("line", { x1: px, y1: py, x2: px - l * 0.12, y2: py + l, stroke: o.color ?? "#CFE3FF", "stroke-width": 1.4 * u, opacity: 0.2 + 0.3 * d }, g); }
      else if (kind === "embers") { const life = wrap(b + (0.05 + 0.08 * c) * sp * t, 1); el("circle", { cx: X + a * w + 40 * u * Math.sin(t * (0.7 + d) + i) * life, cy: Y + h - life * h, r: (1.2 + 2.6 * c) * u * (1 - 0.5 * life), fill: o.color ?? mix("#FFB03A", "#FF4A1C", d), opacity: Math.sin(Math.PI * life) * (0.5 + 0.5 * Math.sin(t * 9 + i * 3)) }, g); }
      else if (kind === "bokeh") { const id = `mkp${uid++}`, gr = el("radialGradient", { id }, el("defs", {}, g)), col = o.color ?? cols[i % cols.length]; el("stop", { offset: 0.55, "stop-color": col, "stop-opacity": 0.5 }, gr); el("stop", { offset: 1, "stop-color": col, "stop-opacity": 0 }, gr); el("circle", { cx: X + wrap(a * w + 14 * sp * t * u * (c - 0.5), w), cy: Y + wrap(b * h + 9 * sp * t * u * (d - 0.5), h), r: (40 + 90 * c) * u, fill: `url(#${id})`, opacity: (0.2 + 0.4 * d) * (0.7 + 0.3 * Math.sin(t * 0.5 + i)) }, g); }
      else if (kind === "confetti") {
        const s = t - (o.at ?? o.show?.[0] ?? 0) - 0.25 * d; if (s < 0) continue;
        const ox = o.ox ?? X + w / 2, oy = o.oy ?? Y + h * 0.45, ang = -Math.PI / 2 + (a - 0.5) * 2.6, v = (700 + 900 * b) * u, drag = 1 - Math.exp(-1.6 * s);
        const px = ox + (Math.cos(ang) * v * drag) / 1.6 + 30 * u * Math.sin(s * 3 + i), py = oy + (Math.sin(ang) * v * drag) / 1.6 + 240 * u * s * s, sz = (9 + 9 * c) * u;
        el("rect", { x: -sz / 2, y: -sz / 4, width: sz, height: sz / 2, fill: cols[i % cols.length], opacity: clamp(3.2 - s), transform: `translate(${px} ${py}) rotate(${(a * 360 + s * (200 + 400 * d)) % 360}) scale(1 ${Math.cos(s * (4 + 5 * c) + i)})` }, g);
      } else throw new Error(`unknown particle kind: "${kind}"`);
    }
  };
  const smooth = (P) => { let d = `M${P[0][0]},${P[0][1]}`; for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`; } return d; };
  // route: route line. { points, draw, color, width, dash, head: false, label, straight }: the line advances, with a pulsing dot (and label) traveling at its tip.
  draw.route = (o, t, g) => {
    const d = o.straight ? o.points.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ") : smooth(o.points), col = o.color ?? C.accent ?? C.red, wd = o.width ?? 6, p = clamp(o.draw === undefined ? 1 : val(o.draw, t));
    const base = { d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, id = `mkx${uid++}`;
    const prog = el("path", { ...base, stroke: "#fff", "stroke-width": wd * 3 }, el("mask", { id, maskUnits: "userSpaceOnUse", x: -1e4, y: -1e4, width: 3e4, height: 3e4 }, el("defs", {}, g))), Ln = prog.getTotalLength();
    prog.setAttribute("stroke-dasharray", `${Ln * p} ${Ln + 10}`);
    if (p <= 0) return;
    if (o.halo !== false) el("path", { ...base, stroke: col, "stroke-width": wd * 2.6, "stroke-opacity": 0.22, mask: `url(#${id})` }, g);
    el("path", { ...base, stroke: col, "stroke-width": wd, "stroke-dasharray": o.dash, mask: `url(#${id})` }, g);
    if (o.head === false) return;
    const pt = prog.getPointAtLength(Ln * p), q = (t * 0.9) % 1;
    el("circle", { cx: pt.x, cy: pt.y, r: wd * (1.4 + 2.6 * q), fill: "none", stroke: col, "stroke-width": 2, opacity: 1 - q }, g);
    el("circle", { cx: pt.x, cy: pt.y, r: wd * 1.25, fill: "#fff", stroke: col, "stroke-width": wd * 0.6 }, g);
    if (o.label) MK.glass(val(o.label, t), pt.x + (o.ldx ?? 0), pt.y + (o.ldy ?? -wd * 6 - 20), o.size ?? 26, g);
  };
  // spotlight: darkens everything outside the given region. { x, y, r | w, h, rx, dim, feather } or { on: image id, u, v, r }
  draw.spotlight = (o, t, g) => {
    const [x, y] = o.on ? MK.pointOn(o.on, o.u, o.v, t) : [val(o.x, t), val(o.y, t)], id = `mkx${uid++}`, defs = el("defs", {}, g), fe = o.feather ?? 30;
    const f = el("filter", { id: id + "f", filterUnits: "userSpaceOnUse", x: -W, y: -H, width: 3 * W, height: 3 * H }, defs); el("feGaussianBlur", { stdDeviation: fe }, f);
    const m = el("mask", { id, maskUnits: "userSpaceOnUse", x: -W, y: -H, width: 3 * W, height: 3 * H }, defs); el("rect", { x: -W, y: -H, width: 3 * W, height: 3 * H, fill: "#fff" }, m);
    if (o.w !== undefined) { const w = val(o.w, t), h = val(o.h, t); el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: o.rx ?? 20, fill: "#000", filter: `url(#${id}f)` }, m); }
    else el("circle", { cx: x, cy: y, r: val(o.r, t), fill: "#000", filter: `url(#${id}f)` }, m);
    el("rect", { x: -W, y: -H, width: 3 * W, height: 3 * H, fill: o.color ?? "#050914", "fill-opacity": val(o.dim ?? 0.7, t), mask: `url(#${id})` }, g);
  };
  // Doodle arrow (2.10): mark kind "arrow", a hand-drawn arrow that is drawn from (x1, y1) to its tip at (x2, y2): the line bows to one
  // side (`bend`, a share of its length; negative for the other side), may make a small loop on the way (`curl: true`), and the two
  // strokes of the head follow once the line has arrived. { x1, y1, x2, y2, bend: 0.3, curl, head, width, color, at, dur, draw, seed, pen }
  function doodleArrow(o, t, g) {
    const x1 = val(o.x1, t), y1 = val(o.y1, t), x2 = val(o.x2, t), y2 = val(o.y2, t), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, bend = o.bend ?? 0.3, sd = o.seed ?? Math.round(x1 + y2), col = o.color ?? C.accent ?? C.red;
    const wd = o.width ?? Math.max(3, len * 0.035), r = len * 0.1, N = o.curl ? 60 : 20, side = Math.sign(bend || 1), ph0 = rnd(sd, 5) * 6.28, pts = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, a = o.curl ? 2 * Math.PI * clamp((s - 0.45) / 0.18) : 0;
      // Bow: a sine across the line, plus a slow wobble of the hand. Curl: a circle swept while the line advances, which
      // goes back on itself (its circumference is longer than the stretch it advances over), so it crosses itself once.
      const off = bend * len * Math.sin(Math.PI * s) + side * r * (1 - Math.cos(a)) + wd * 0.35 * Math.sin(Math.PI * s * 3 + ph0) * Math.sin(Math.PI * s);
      const along = s * len - r * Math.sin(a);
      pts.push([x1 + ux * along + nx * off, y1 + uy * along + ny * off]);
    }
    const p = o.draw !== undefined ? clamp(val(o.draw, t)) : ez(o.ease, "outCubic")(clamp((t - (o.at ?? o.show?.[0] ?? 0)) / (o.dur ?? 0.7)));
    const ps = clamp(p / 0.78), ph = clamp((p - 0.78) / 0.22), base = { fill: "none", stroke: col, "stroke-width": wd, "stroke-linecap": "round", "stroke-linejoin": "round" };
    const n = el("path", { ...base, d: smooth(pts) }, g), Ln = n.getTotalLength();
    o.__drawP = ps;
    if (ps < 1) n.setAttribute("stroke-dasharray", `${Ln * ps} ${Ln + 10}`);
    if (ph <= 0 || o.head === false) return;
    // Head: two short strokes back from the tip, along the line's last direction, the second a little shorter (as a hand draws it).
    const q = n.getPointAtLength(Math.max(0, Ln - Math.max(4, wd * 2))), ang = Math.atan2(y2 - q.y, x2 - q.x), hl = o.headSize ?? Math.max(wd * 4, len * 0.2);
    [[0.5, 1], [-0.5, 0.82]].forEach(([da, k], i) => {
      const e = clamp(ph * 2 - i), a = ang + Math.PI + da + (rnd(sd + 40 + i, 6) - 0.5) * 0.12; if (e <= 0) return;
      el("path", { ...base, d: `M${x2},${y2} L${x2 + Math.cos(a) * hl * k * e},${y2 + Math.sin(a) * hl * k * e}` }, g);
    });
  }
  // mark: hand-drawn emphasis. kind: underline | circle | box | strike | highlight | arrow; the target's box { x, y, w, h }; at/dur or draw.
  draw.mark = (o, t, g) => {
    if (o.kind === "arrow") return doodleArrow(o, t, g);
    const { x, y, w, h } = o, kind = o.kind ?? "underline", sd = o.seed ?? Math.round(x + y), j = (i, a) => (rnd(sd + i, 3) - 0.5) * a, col = o.color ?? C.accent ?? C.red;
    const p = o.draw !== undefined ? val(o.draw, t) : ez(o.ease, "outCubic")(clamp((t - (o.at ?? o.show?.[0] ?? 0)) / (o.dur ?? 0.6)));
    let pts = [], wd = o.width ?? Math.max(4, h * 0.09), opac = 1, cap = "round";
    if (kind === "underline") pts = [[x, y + h + j(1, 6)], [x + w * 0.33, y + h + 4 + j(2, 6)], [x + w * 0.66, y + h - 2 + j(3, 6)], [x + w, y + h + 2 + j(4, 6)]];
    else if (kind === "strike") pts = [[x - 6, y + h * 0.55 + j(1, 6)], [x + w * 0.5, y + h * 0.5 + j(2, 6)], [x + w + 6, y + h * 0.45 + j(3, 6)]];
    else if (kind === "highlight") { pts = [[x, y + h * 0.5 + j(1, 4)], [x + w * 0.5, y + h * 0.5 + j(2, 4)], [x + w, y + h * 0.5 + j(3, 4)]]; wd = o.width ?? h * 0.85; opac = o.opacity ?? 0.42; cap = "butt"; }
    else if (kind === "box") { const q = 8; pts = [[x - q, y - q + j(1, 6)], [x + w + q + j(2, 6), y - q], [x + w + q, y + h + q + j(3, 6)], [x - q + j(4, 6), y + h + q], [x - q + j(5, 4), y - q - 6]]; }
    else if (kind === "circle") { const cx = x + w / 2, cy = y + h / 2, rx = w * 0.62 + 10, ry = h * 0.75 + 10; for (let i = 0; i <= 26; i++) { const a = -2.5 + (i / 26) * Math.PI * 2.2, r = 1 + 0.07 * (i / 26) + j(i, 0.03); pts.push([cx + rx * r * Math.cos(a), cy + ry * r * Math.sin(a)]); } }
    else throw new Error(`unknown mark kind: "${kind}"`);
    const d = kind === "box" ? pts.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ") : smooth(pts);
    const n = el("path", { d, fill: "none", stroke: col, "stroke-width": wd, "stroke-linecap": cap, "stroke-linejoin": "round", "stroke-opacity": opac }, g), Ln = n.getTotalLength();
    o.__drawP = clamp(p);
    if (p < 1) n.setAttribute("stroke-dasharray", `${Ln * clamp(p)} ${Ln + 10}`);
  };
  // burst: short lines or a ring radiating from a point (emphasis burst). { x, y, r, n, color, at, dur, kind: "lines"|"ring" }
  draw.burst = (o, t, g) => {
    const x = val(o.x, t), y = val(o.y, t), R = o.r ?? 90, n = o.n ?? 12, p = clamp((t - (o.at ?? o.show?.[0] ?? 0)) / (o.dur ?? 0.55)), col = o.color ?? C.accent ?? C.red;
    if (p <= 0 || p >= 1) return;
    const e = E.outExpo(p), fade = 1 - E.inCubic(p);
    if (o.kind === "ring") { el("circle", { cx: x, cy: y, r: R * e, fill: "none", stroke: col, "stroke-width": (o.width ?? 8) * fade, opacity: fade }, g); return; }
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + (o.rot ?? 0), r1 = R * (0.35 + 0.65 * e), r0 = r1 - R * 0.34 * fade; el("line", { x1: x + r0 * Math.cos(a), y1: y + r0 * Math.sin(a), x2: x + r1 * Math.cos(a), y2: y + r1 * Math.sin(a), stroke: col, "stroke-width": o.width ?? 6, "stroke-linecap": "round", opacity: fade }, g); }
  };

  // ── Focus card (1.4) ──────────────────────────────────────────────────────────────────────
  // focus: brings a region of the source (`on`: id of a photo / frame / disc) forward. The region is given as a fraction of the source image:
  // u, v = top left corner, w, h = size (0–1). The crop is enlarged (scale), gets rounded corners, a light background, a soft shadow and
  // a slight tilt (tilt); it sits at the region's place on the source and follows the source's movement like a locked `pin`.
  // { on, u, v, w, h, scale: 1.2, tilt: -2, rx, pad, fill, stroke, width, dx, dy, dim, dimAll, defocus, label, labelAt, labelSize,
  //   safe: { x, y, w, h }, margin: 24, clamp: false, lift: [[t, 0..1]] }
  // Lift: in / out "lift" (default). At k = 0 the card sits exactly on top of the region (scale 1, no tilt, no shadow),
  // at k = 1 it is in front. dim / defocus darken / blur the source outside the region along with k.
  const liftOf = (o, t) => {
    if (o.lift !== undefined) return val(o.lift, t);
    const [t0, t1] = o.show ?? [0, 1e9], a = o.in ? spec(o.in) : null, b = o.out ? spec(o.out) : null; let k = 1;
    if (a?.fx === "lift" && !o.__cutIn) k = ez(a.ease, "outBack")(clamp((t - t0 - (a.delay ?? 0)) / (a.dur ?? 0.6)));
    if (b?.fx === "lift" && !o.__cutOut) k *= ez(b.ease, "inOutCubic")(clamp((t1 - t) / (b.dur ?? 0.45)));
    return k;
  };
  const imgCopy = (o, key) => (o[key] ??= el("image", { href: window.MK_IMAGES[o.img], preserveAspectRatio: "none" }, document.createElementNS(NS, "g")));
  // The source's current opacity (same calculation as in runtime): as the source fades the card fades with it, it does not stay hanging in the air.
  const fadeOf = (s, t) => { const [t0, t1] = s.show ?? [0, 1e9], f = s.fade ?? 0.45; return clamp(Math.min(s.in || s.__cutIn || !(f > 0) ? 1 : (t - t0) / f, s.out || s.__cutOut || !(f > 0) ? 1 : (t1 - t) / f)) * (s.opacity === undefined ? 1 : val(s.opacity, t)); };
  let softened = [];
  draw.focus = (o, t, g) => {
    const P = MK.pointOn(o.on, 0, 0, t), PX = MK.pointOn(o.on, 1, 0, t), PY = MK.pointOn(o.on, 0, 1, t), src = window.MK_SCENE.find((x) => x.id === o.on);
    const IW = Math.hypot(PX[0] - P[0], PX[1] - P[1]), IH = Math.hypot(PY[0] - P[0], PY[1] - P[1]), deg = (Math.atan2(PX[1] - P[1], PX[0] - P[0]) * 180) / Math.PI;
    const u = val(o.u, t), v = val(o.v, t), fw = val(o.w, t), fh = val(o.h, t), rw = fw * IW, rh = fh * IH, [x0, y0] = MK.pointOn(o.on, u + fw / 2, v + fh / 2, t);
    g.setAttribute("opacity", Number(g.getAttribute("opacity")) * fadeOf(src, t));
    const k = liftOf(o, t), kd = clamp(k), tiltEnd = val(o.tilt ?? -2, t), padEnd = o.pad ?? 0;
    // Safe area: the raised card (enlarged, tilted) must not leave the area; if it does not fit, the scale is reduced. Not applied under a camera.
    const S = o.safe ?? { x: o.margin ?? 24, y: o.margin ?? 24, w: W - 2 * (o.margin ?? 24), h: H - 2 * (o.margin ?? 24) }, fit = o.clamp !== false && (!MK.cam || o.hud);
    const q = ((deg + tiltEnd) * Math.PI) / 180, ext = (s) => { const a = (rw / 2) * s + padEnd, b = (rh / 2) * s + padEnd; return [a * Math.abs(Math.cos(q)) + b * Math.abs(Math.sin(q)), a * Math.abs(Math.sin(q)) + b * Math.abs(Math.cos(q))]; };
    let scEnd = val(o.scale ?? 1.2, t);
    if (fit) { const [e1x, e1y] = ext(1); scEnd = Math.max(1, Math.min(scEnd, (S.w - 2 * padEnd) / (2 * (e1x - padEnd)), (S.h - 2 * padEnd) / (2 * (e1y - padEnd)))); }
    let x1 = x0 + val(o.dx ?? 0, t), y1 = y0 + val(o.dy ?? 0, t);
    if (fit) { const [ex, ey] = ext(scEnd); x1 = 2 * ex > S.w ? S.x + S.w / 2 : Math.max(S.x + ex, Math.min(S.x + S.w - ex, x1)); y1 = 2 * ey > S.h ? S.y + S.h / 2 : Math.max(S.y + ey, Math.min(S.y + S.h - ey, y1)); }
    const sc = 1 + (scEnd - 1) * k, cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k, tilt = tiltEnd * k, pad = (padEnd * kd) / sc, id = `mkx${uid++}`;
    const rx = o.rx !== undefined ? o.rx / scEnd : Math.min(rw, rh) * 0.12, unit = Math.min(W, H) / 1080;
    // Source outside the region: blurred copy (defocus) and darkening (dim). Drawn outside the element's own group, right below it, so that
    // emphasis / loop motion (emph, loop) moves only the card.
    if ((o.dim || o.defocus) && kd > 0.002) {
      const bg = document.createElementNS(NS, "g"); bg.setAttribute("opacity", g.getAttribute("opacity")); g.parentNode.insertBefore(bg, g);
      const shape = (attrs, parent) => src.type === "disc" ? el("circle", { cx: val(src.x, t), cy: val(src.y, t), r: val(src.r, t), ...attrs }, parent)
        : src.type === "screen" ? (() => { const V = screenView(src, t); return el("rect", { x: V.vx, y: V.vy, width: V.vw, height: V.vh, ...attrs }, parent); })()
        : src.type === "frame" ? el("rect", { x: val(src.x, t), y: val(src.y, t), width: val(src.w, t), height: val(src.h, t), rx: src.rx ?? 18, ...attrs }, parent)
        : el("rect", { x: 0, y: 0, width: W, height: H, ...attrs }, parent);
      // defocus: the source's own image node is blurred (texts on top of it stay sharp). So that the blur does not make the image's edge transparent,
      // the opacity is filled back in. Because the node is kept between frames, the filter is removed at the start of every frame (root).
      if (o.defocus && src.__node?.isConnected) {
        const f = el("filter", { id: id + "b", "color-interpolation-filters": "sRGB" }, el("defs", {}, bg)); el("feGaussianBlur", { stdDeviation: (o.defocus * kd * IW) / (src.__node.width.baseVal.value || IW) }, f);
        el("feFuncA", { type: "linear", slope: 60 }, el("feComponentTransfer", {}, f));
        src.__node.setAttribute("filter", `url(#${id}b)`); softened.push(src.__node);
      }
      if (o.dim) { if (o.dimAll) el("rect", { x: 0, y: 0, width: W, height: H, fill: "#050914", opacity: o.dim * kd, transform: !o.hud && MK.cam ? MK.cam[1] : null }, bg); else shape({ fill: "#050914", opacity: o.dim * kd }, bg); }
    }
    const card = el("g", { transform: `translate(${cx} ${cy}) rotate(${deg + tilt}) scale(${sc})` }, g), defs = el("defs", {}, card), bx = -rw / 2 - pad, by = -rh / 2 - pad, bw = rw + 2 * pad, bh = rh + 2 * pad;
    if (kd > 0.002) {
      const sd = (26 * unit * kd) / sc, f = el("filter", { id: id + "f", filterUnits: "userSpaceOnUse", x: bx - 4 * sd, y: by - 4 * sd, width: bw + 8 * sd, height: bh + 10 * sd }, defs);
      el("feDropShadow", { dx: 0, dy: (18 * unit * kd) / sc, stdDeviation: sd, "flood-color": "#04060E", "flood-opacity": 0.5 * kd }, f);
      // Light background: in a crop with transparent edges (screenshot, PNG) the area behind the card must not show through. It sits half a pixel inside the edge (to avoid edge bleed).
      const ins = pad ? 0 : 0.6 / sc; el("rect", { x: bx + ins, y: by + ins, width: bw - 2 * ins, height: bh - 2 * ins, rx: rx + pad, fill: o.fill ?? "#FFFFFF", filter: `url(#${id}f)` }, card);
    }
    el("rect", { x: -rw / 2, y: -rh / 2, width: rw, height: rh, rx }, el("clipPath", { id }, defs));
    const n = imgCopy(o, "__node"); n.setAttribute("x", -rw / 2 - u * IW); n.setAttribute("y", -rh / 2 - v * IH); n.setAttribute("width", IW); n.setAttribute("height", IH);
    el("g", { "clip-path": `url(#${id})` }, card).appendChild(n);
    // Border: thin white by default; stroke sets an accent color, stroke: "none" turns it off. The checker reads the card's box from this node.
    const line = o.stroke === "none" ? null : o.stroke ?? "#FFFFFF";
    el("rect", { x: bx, y: by, width: bw, height: bh, rx: rx + pad, fill: "none", stroke: line, "stroke-width": line ? (o.width ?? (o.stroke ? 4 : 2.5)) / sc : null, "stroke-opacity": line ? (o.stroke ? 1 : 0.85) * kd : null, "data-mk-focus": o.on }, card);
    // Label: a glass label attached to the card (overlaps the border, tilts with the card but does not scale).
    if (o.label !== undefined && k > 0.6) {
      const at = o.labelAt ?? "bottom", a = (rw / 2) * sc + padEnd * kd, b = (rh / 2) * sc + padEnd * kd, size = o.labelSize ?? (H > W ? 40 : 28);
      const lx = /l$/.test(at) ? -a + size : /r$/.test(at) ? a - size : 0, ly = /^t/.test(at) ? -b : b;
      MK.glass(String(val(o.label, t)), lx, ly, size, el("g", { transform: `translate(${cx} ${cy}) rotate(${deg + tilt})` }, g), clamp((k - 0.6) / 0.4), o.labelColor, o.stroke && o.stroke !== "none" ? o.stroke : undefined);
    }
  };


  // ── Prices: a digital price with rolling digits, and a ticker tape ────────────────────────
  // price: { values: [[t0, 100], [t1, 104.5, duration, easing], …] (or value: a number), x, y, size, decimals, prefix, suffix,
  // label, base (reference for the change; default the first value), roll (digits roll like an odometer; default true),
  // flash (a green or red glow when the price moves; default true), change: "both" | "abs" | "pct" | false,
  // spark: true | { w, h } (a small line of the price so far), up, down (colors), font, anchor }.
  // (x, y) is the left end of the price's baseline row unless anchor is "middle" or "end".
  const priceKeys = (o) => (Array.isArray(o.values) ? o.values : [[o.show?.[0] ?? 0, o.value ?? 0]]);
  function priceAt(o, t) { return val(priceKeys(o), t, o.dur ?? 0.8); }
  // The digits of |v| with `d` decimals, each as a continuous wheel position (odometer: a digit turns over only while the
  // digit to its right goes from 9 to 0).
  function wheels(v, d, minInt) {
    // Odometer: the lowest wheel turns continuously; every other wheel turns only while the wheel to its right goes from 9 to
    // 10, by the same amount (a digit shows 3.4 when the one to its right is at 9.4).
    const scaled = Math.abs(v) * 10 ** d, n = Math.max(minInt + d, String(Math.floor(scaled)).length), out = [];
    let prev = null;
    for (let p = 0; p < n; p++) {
      const w = p === 0 ? scaled % 10 : (Math.floor(scaled / 10 ** p) % 10) + Math.max(0, prev - 9);
      prev = w; out.unshift(Math.round(w * 1000) / 1000);
    }
    return out;
  }
  draw.price = (o, t, g) => {
    const K = priceKeys(o), v = priceAt(o, t), d = o.decimals ?? 2, size = val(o.size ?? 96, t), base = o.base ?? K[0][1], up = o.up ?? "#2FBF71", down = o.down ?? "#F0524A", flat = o.color ?? C.ink;
    const diff = v - base, col = Math.abs(diff) < 10 ** -(d + 1) ? flat : diff > 0 ? up : down, font = o.font ?? "MKSans", grp = `pr${uid++}`;
    // Measure one digit and the separators in the chosen font, with tabular figures.
    const probe = el("text", { x: -9999, y: -9999, "font-size": size, "font-weight": o.weight ?? 800, "font-family": font, style: "font-feature-settings:'tnum'" }, g), wOf = (s) => { probe.textContent = s; return probe.getComputedTextLength(); };
    const dw = wOf("0"), sepW = wOf(MK.num[0]), decW = wOf(MK.num[1]), preW = o.prefix ? wOf(o.prefix) : 0, sufW = o.suffix ? wOf(o.suffix) : 0, minus = v < 0 ? wOf("−") : 0; probe.remove();
    // Layout: prefix, sign, integer digits with group separators, decimal mark, decimals, suffix.
    const W0 = wheels(v, d, o.minDigits ?? 1), nInt = W0.length - d, seps = Math.floor((nInt - 1) / 3), total = preW + minus + nInt * dw + (o.plain ? 0 : seps * sepW) + (d ? decW + d * dw : 0) + sufW;
    const x0 = val(o.x, t) - ((o.anchor ?? "start") === "middle" ? total / 2 : o.anchor === "end" ? total : 0), y = val(o.y, t), top = y - size * 0.8, h = size * 0.92;   // the band digits occupy: cap height above the baseline, nothing below
    // Flash: a soft glow behind the number right after a move.
    let flash = 0; for (let i = 1; i < K.length; i++) { const k = (t - K[i][0]) / 0.6; if (k >= 0 && k < 1 && K[i][1] !== K[i - 1][1]) flash = Math.max(flash, 1 - k); }
    if (o.flash !== false && flash > 0.01) { const fc = K.find((k, i) => i > 0 && t >= k[0] && t - k[0] < 0.6 && k[1] !== K[i - 1][1]), c2 = fc && fc[1] < K[K.indexOf(fc) - 1][1] ? down : up; el("rect", { x: x0 - size * 0.18, y: top - size * 0.1, width: total + size * 0.36, height: h + size * 0.2, rx: size * 0.16, fill: c2, opacity: (0.28 * flash).toFixed(3) }, g); }
    const txt = (s, x, extra = {}) => tnode({ x, y, "font-size": size, "font-weight": o.weight ?? 800, "font-family": font, fill: o.numberColor ?? (o.colorize === false ? flat : col), style: "font-feature-settings:'tnum'", "data-grp": grp, ...extra }, s, g);
    let x = x0;
    if (o.prefix) { txt(o.prefix, x); x += preW; }
    if (minus) { txt("−", x); x += minus; }
    const clipId = `prc${uid++}`; el("rect", { x: x0 - 2, y: top, width: total + 4, height: h }, el("clipPath", { id: clipId }, el("defs", {}, g)));
    // Rolling digits move outside their band and are clipped; lint measures the band as one box instead of each digit.
    const digits = el("g", { "clip-path": `url(#${clipId})`, "data-mk-layer": "price-digits" }, g);
    el("rect", { x: x0, y: top, width: total, height: h, fill: "none", "data-mk-box": `${o.prefix ?? ""}${fmtNum(v, d)}`, "data-grp": grp }, g);
    // A wheel that turns more than about half a digit per video frame would only smear: it is shown settled instead, as the
    // fast digits of a real counter look.
    const Wp = wheels(priceAt(o, t - 1 / 30), d, o.minDigits ?? 1), lag = W0.length - Wp.length;
    W0.forEach((w, i) => {
      const pw = Wp[i - lag], fast = pw !== undefined && Math.min(Math.abs(w - pw), 10 - Math.abs(w - pw)) > 0.45;
      if (fast) w = Math.round(w) % 10 === 10 ? 0 : Math.floor(w + 0.5);
      if (i > 0 && i < nInt && !o.plain && (nInt - i) % 3 === 0) { txt(MK.num[0], x); x += sepW; }
      if (i === nInt) { txt(MK.num[1], x); x += decW; }
      const lo = Math.floor(w), f = o.roll === false || w - lo < 0.002 ? 0 : w - lo, step = size * 1.1;
      for (const [dig, off] of f ? [[lo % 10, -f * step], [(lo + 1) % 10, (1 - f) * step]] : [[lo % 10, 0]]) tnode({ x, y: y + off, "font-size": size, "font-weight": o.weight ?? 800, "font-family": font, fill: o.numberColor ?? (o.colorize === false ? flat : col), style: "font-feature-settings:'tnum'", "data-grp": grp }, String(dig), digits);
      x += dw;
    });
    if (o.suffix) { txt(o.suffix, x); x += sufW; }
    // Label above, change below: ▲ +4.50 (+4.5%).
    const small = size * 0.32;
    if (o.label) tnode({ x: x0, y: top - small * 0.5, "font-size": small, "font-weight": 700, "font-family": font, fill: C.soft, "letter-spacing": small * 0.06, "data-grp": grp }, val(o.label, t), g);
    if (o.change !== false && Math.abs(diff) >= 10 ** -(d + 1)) {
      const pct = base ? (diff / Math.abs(base)) * 100 : 0, sgn = diff > 0 ? "+" : "−", abs = `${sgn}${fmtNum(Math.abs(diff), d)}`, pc = `${sgn}${fmtNum(Math.abs(pct), o.pctDecimals ?? 1)}%`;
      const s = (o.change === "abs" ? abs : o.change === "pct" ? pc : `${abs}  (${pc})`), cy = y + size * 0.55, tri = small * 0.42;
      el("path", { d: diff > 0 ? `M${x0},${cy - tri * 0.2} l${tri},${-tri * 1.3} l${tri},${tri * 1.3} Z` : `M${x0},${cy - tri * 1.5} l${tri},${tri * 1.3} l${tri},${-tri * 1.3} Z`, fill: col }, g);
      tnode({ x: x0 + tri * 2.6, y: cy, "font-size": small, "font-weight": 800, "font-family": font, fill: col, style: "font-feature-settings:'tnum'", "data-grp": grp }, s, g);
    }
    // Sparkline: the price so far, on a fixed scale from all its values.
    if (o.spark) {
      const S = o.spark === true ? {} : o.spark, sw = S.w ?? size * 3.2, sh = S.h ?? size * 0.9, sx = S.x ?? x + size * 0.5, sy = S.y ?? top + (h - sh) / 2;
      const t0 = K[0][0], vals = K.map((k) => k[1]), lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1, tEnd = S.until ?? K[K.length - 1][0] + (K[K.length - 1][2] ?? o.dur ?? 0.8);
      const X = (tt) => sx + ((tt - t0) / Math.max(0.01, tEnd - t0)) * sw, Y = (vv) => sy + sh - ((vv - lo) / span) * sh, pts = [];
      for (let tt = t0; tt <= Math.min(t, tEnd) + 1e-6; tt += Math.max(0.02, (tEnd - t0) / 160)) pts.push([X(tt), Y(priceAt(o, tt))]);
      if (pts.length > 1) {
        const dline = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "), last = pts[pts.length - 1];
        el("path", { d: `${dline} L${last[0].toFixed(1)},${sy + sh} L${pts[0][0].toFixed(1)},${sy + sh} Z`, fill: col, opacity: 0.14 }, g);
        el("line", { x1: sx, y1: Y(base), x2: sx + sw, y2: Y(base), stroke: C.soft, "stroke-width": 1.5, "stroke-dasharray": "4 6", opacity: 0.6 }, g);
        el("path", { d: dline, fill: "none", stroke: col, "stroke-width": Math.max(2, size * 0.035), "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
        el("circle", { cx: last[0], cy: last[1], r: Math.max(3, size * 0.05), fill: col }, g);
      }
    }
  };
  // ticker: a tape of symbols scrolling sideways. { y, h, items: [{ label, value, change }], speed (px/s), fill, size, gap }.
  // change > 0 is drawn green with ▲, < 0 red with ▼. The tape repeats so it never runs out.
  draw.ticker = (o, t, g) => {
    const y = val(o.y ?? H - 60, t), hh = o.h ?? 56, size = o.size ?? hh * 0.42, gap = o.gap ?? size * 2.2, up = o.up ?? "#2FBF71", down = o.down ?? "#F0524A", font = o.font ?? "MKSans", grp = `tk${uid++}`;
    el("rect", { x: 0, y, width: W, height: hh, fill: o.fill ?? "#0B1020", opacity: o.fillOpacity ?? 0.92 }, g);
    const probe = el("text", { x: -9999, y: -9999, "font-size": size, "font-weight": 800, "font-family": font }, g), wOf = (s) => { probe.textContent = s; return probe.getComputedTextLength(); };
    const sp = size * 0.6, cells = (o.items ?? []).map((it) => { const ch = it.change ?? 0, cs = ch ? `${ch > 0 ? "▲" : "▼"} ${ch > 0 ? "+" : "−"}${fmtNum(Math.abs(ch), it.decimals ?? 2)}%` : ""; const vs = typeof it.value === "number" ? fmtNum(it.value, it.decimals ?? 2) : (it.value ?? ""); const lw = wOf(it.label), vw = wOf(vs); return { it, ch, cs, vs, lw, vw, w: lw + sp + vw + sp + wOf(cs) + gap }; });
    probe.remove(); if (!cells.length) return;
    const loop = cells.reduce((a, c) => a + c.w, 0), start = o.show?.[0] ?? 0, off = ((t - start) * (o.speed ?? 90)) % loop, cy = y + hh / 2;
    const clip = `tkc${uid++}`; el("rect", { x: 0, y, width: W, height: hh }, el("clipPath", { id: clip }, el("defs", {}, g)));
    const tape = el("g", { "clip-path": `url(#${clip})`, "data-mk-layer": "ticker" }, g);   // a moving tape: lint does not count its text as overflow
    for (let x = -off; x < W; ) for (const c of cells) {
      if (x > W) break;
      if (x + c.w > 0) {
        let cx = x; tnode({ x: cx, y: cy, "font-size": size, "font-weight": 800, "font-family": font, fill: "#FFFFFF", "dominant-baseline": "central", "data-grp": grp }, c.it.label, tape); cx += c.lw + sp;
        tnode({ x: cx, y: cy, "font-size": size, "font-weight": 800, "font-family": font, fill: "#C9D1E3", "dominant-baseline": "central", "data-grp": grp }, c.vs, tape); cx += c.vw + sp;
        if (c.cs) tnode({ x: cx, y: cy, "font-size": size, "font-weight": 800, "font-family": font, fill: c.ch > 0 ? up : down, "dominant-baseline": "central", "data-grp": grp }, c.cs, tape);
      }
      x += c.w;
    }
  };

  // ── Video clips ───────────────────────────────────────────────────────────────────────────
  // video: a clip (a screen recording, a product shot) playing inside a box. { src, x, y, w, h, from (seconds into the clip),
  // start (when playback begins; default show[0]), rate, fit: "cover" | "contain", rx, hold: "last" | "first" | "none" (what shows once the clip has ended), audio, volume,
  // chrome: "browser" | "phone" (the same frames as screen) }. Frames were decoded in Node at the render frame rate (core.mjs).
  draw.video = (o, t, g) => {
    const V = (window.MK_VIDEOS ?? {})[o.__vid], frames = window.__mkVid?.[o.__vid]; if (!V) return;
    const x = val(o.x ?? 0, t), y = val(o.y ?? 0, t), w = val(o.w ?? W, t), h = val(o.h ?? H, t), n = V.frames.length, t0 = o.start ?? o.show?.[0] ?? 0;   // playback begins at `start`; before it the first frame is held
    let i = Math.floor((t - t0) * V.fps + 1e-6);
    if (i >= n) { if ((o.hold ?? "last") === "none") return; i = o.hold === "first" ? 0 : n - 1; } if (i < 0) i = 0;
    const k = Math.max(W, H) / 1280;
    // Browser chrome: a title bar on top of the box, the clip below it.
    if (o.chrome === "browser") {
      const bar = Math.round((o.barH ?? 46) * k), r0 = o.rx ?? 14 * k, cid = `mkvb${uid++}`;
      el("rect", { x, y, width: w, height: h, rx: r0, fill: "#FFFFFF", filter: o.shadow === false ? null : "url(#mkshadow)" }, g);
      el("rect", { x, y, width: w, height: h, rx: r0 }, el("clipPath", { id: cid }, el("defs", {}, g)));
      const win = el("g", { "clip-path": `url(#${cid})` }, g);
      el("rect", { x, y, width: w, height: bar, fill: o.barColor ?? "#E9EBF0" }, win);
      ["#FF5F57", "#FEBC2E", "#28C840"].forEach((col, j) => el("circle", { cx: x + bar * 0.5 + j * bar * 0.42, cy: y + bar / 2, r: bar * 0.13, fill: col }, win));
      el("rect", { x: x + bar * 2.1, y: y + bar * 0.2, width: w - bar * 4.2, height: bar * 0.6, rx: bar * 0.3, fill: "#FFFFFF" }, win);
      if (o.url) tnode({ x: x + bar * 2.6, y: y + bar / 2, "font-size": bar * 0.36, "font-weight": 500, fill: "#5B6478", "dominant-baseline": "central" }, o.url, win);
      el("image", { href: V.frames[i], x, y: y + bar, width: w, height: h - bar, preserveAspectRatio: o.fit === "contain" ? "xMidYMid meet" : "xMidYMid slice", "data-mk-video": i }, win);
      if (o.credit) { const cr = el("text", { x: W - 20, y: o.creditY ?? H - 16, "font-size": o.creditSize ?? 15, "font-weight": 500, fill: "#fff", "fill-opacity": 0.92, "text-anchor": "end", stroke: "#050914", "stroke-opacity": 0.85, "stroke-width": 4, "paint-order": "stroke", "data-mk-credit": 1 }, g); cr.textContent = o.credit; }
      return;
    }
    const id = `mkvc${uid++}`, rx = o.rx ?? 0;
    if (o.chrome === "phone") { const b = 14 * k; el("rect", { x: x - b, y: y - b, width: w + 2 * b, height: h + 2 * b, rx: (o.rx ?? 40 * k) + b, fill: o.frameColor ?? "#1F2937", filter: "url(#mkshadow)" }, g); }
    else if (o.shadow !== false) el("rect", { x, y, width: w, height: h, rx, fill: "#000", filter: "url(#mkshadow)" }, g);
    el("rect", { x, y, width: w, height: h, rx: o.chrome === "phone" ? (o.rx ?? 40 * k) : rx }, el("clipPath", { id }, el("defs", {}, g)));
    const im = el("image", { href: V.frames[i], x, y, width: w, height: h, preserveAspectRatio: o.fit === "contain" ? "xMidYMid meet" : "xMidYMid slice", "clip-path": `url(#${id})`, "data-mk-video": i }, g);
    if (frames?.[i] && !frames[i].complete) im.setAttribute("data-mk-pending", 1);
    if (o.credit) { const cr = el("text", { x: W - 20, y: o.creditY ?? H - 16, "font-size": o.creditSize ?? 15, "font-weight": 500, fill: "#fff", "fill-opacity": 0.92, "text-anchor": "end", stroke: "#050914", "stroke-opacity": 0.85, "stroke-width": 4, "paint-order": "stroke", "data-mk-credit": 1 }, g); cr.textContent = o.credit; }
  };

  // ── Screen: a camera over a screenshot ────────────────────────────────────────────────────
  // screen: a screenshot of an app or a web page shown through a viewport, with a camera that zooms into regions, moves from
  // one to the next and scrolls. { src, x, y, w, h (the viewport; default: the whole canvas with a margin), chrome: "browser" |
  // "phone" | "none", url, shots: [[t, shot, duration, easing], …], angle: { x, y } }.
  // A shot is "full" (the page fitted to the viewport's width, from the top), { scroll: v } (same width, scrolled so that v
  // (0–1 of the page height) is at the centre), { u, v, w, h } (a region of the image, 0–1, fitted into the viewport) or
  // { u, v, zoom } (centre and magnification relative to "full"). Add highlight: true to a shot to outline its region and
  // dim the rest once the camera has arrived. Pins, spotlights, pointers and focus cards can be locked to it with on / u / v.
  function screenView(o, t) {
    const pad = o.w === undefined ? Math.round(Math.min(W, H) * 0.07) : 0, bar = o.chrome === "browser" ? Math.round((o.barH ?? 46) * (Math.max(W, H) / 1280)) : 0;
    const fx0 = val(o.x ?? pad, t), fy0 = val(o.y ?? pad, t), fw = val(o.w ?? W - 2 * pad, t), fh = val(o.h ?? H - 2 * pad, t);
    return { fx: fx0, fy: fy0, fw, fh, bar, vx: fx0, vy: fy0 + bar, vw: fw, vh: fh - bar };
  }
  // Camera state for one shot: [centre x, centre y (image px), scale (canvas px per image px), region or null].
  function shotState(o, V, shot) {
    const [iw, ih] = o.size, base = V.vw / iw, s0 = typeof shot === "string" ? {} : shot;
    let cx = iw / 2, cy = V.vh / 2 / base, sc = base, region = null;
    if (shot !== "full") {
      if (s0.w !== undefined && s0.h !== undefined) { region = [s0.u * iw, s0.v * ih, s0.w * iw, s0.h * ih]; sc = Math.min(V.vw / region[2], V.vh / region[3]) * (s0.fit ?? 0.86); cx = region[0] + region[2] / 2; cy = region[1] + region[3] / 2; }
      else if (s0.scroll !== undefined) cy = s0.scroll * ih;
      else { sc = base * (s0.zoom ?? 1); cx = (s0.u ?? 0.5) * iw; cy = (s0.v ?? 0.5) * ih; }
    }
    // Keep the view inside the page where the page is larger than the view.
    const hw = V.vw / 2 / sc, hh = V.vh / 2 / sc;
    cx = iw > 2 * hw ? clamp(cx, hw, iw - hw) : iw / 2; cy = ih > 2 * hh ? clamp(cy, hh, ih - hh) : ih / 2;
    return [cx, cy, sc, region];
  }
  function screenCam(o, t, V) {
    const K = o.shots ?? [[0, "full"]]; let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++;
    const b = shotState(o, V, K[i][1]), dur = K[i][2] ?? 1, k = i > 0 ? clamp((t - K[i][0]) / dur) : 1;
    if (k >= 1) return { cx: b[0], cy: b[1], sc: b[2], region: b[3], shot: K[i][1], settle: i > 0 ? clamp((t - K[i][0] - dur) / 0.3) : clamp((t - K[i][0]) / 0.3), leave: i + 1 < K.length ? clamp((K[i + 1][0] - t) / 0.25) : 1 };
    const a = shotState(o, V, K[i - 1][1]), e = ez(K[i][3], "inOutCubic")(k);
    // Zoom is interpolated in log space so the move feels even; the centre moves in screen terms.
    return { cx: a[0] + (b[0] - a[0]) * e, cy: a[1] + (b[1] - a[1]) * e, sc: Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * e), region: null, shot: null, settle: 0, leave: 1 };
  }
  const screenAngle = (o, t) => { const ax = val(o.angle?.x ?? 0, t), ay = val(o.angle?.y ?? 0, t); return ax || ay ? [ax, ay] : null; };
  MK.screenPoint = (o, u, v, t) => {
    const V = screenView(o, t), c = screenCam(o, t, V), [iw, ih] = o.size;
    return [V.vx + V.vw / 2 + (u * iw - c.cx) * c.sc, V.vy + V.vh / 2 + (v * ih - c.cy) * c.sc];
  };
  draw.screen = (o, t, g) => {
    const V = screenView(o, t), c = screenCam(o, t, V), [iw, ih] = o.size, id = `mksc${uid++}`, k = Math.max(W, H) / 1280, rx = o.rx ?? (o.chrome === "phone" ? 44 * k : 14 * k), ang = screenAngle(o, t);
    // An angled view: the browser renders a parallel projection of the 3D turn (no vanishing point), which reads as a tilted screen.
    const body = el("g", ang ? { style: `transform-origin:${V.fx + V.fw / 2}px ${V.fy + V.fh / 2}px;transform:perspective(${Math.round(Math.max(W, H) * 1.4)}px) rotateY(${ang[1]}deg) rotateX(${ang[0]}deg)` } : {}, g);
    if (o.chrome === "phone") { const b = 16 * k; el("rect", { x: V.fx - b, y: V.fy - b, width: V.fw + 2 * b, height: V.fh + 2 * b, rx: rx + b, fill: o.frameColor ?? "#1F2937", filter: "url(#mkshadow)" }, body); }
    else el("rect", { x: V.fx, y: V.fy, width: V.fw, height: V.fh, rx, fill: o.fill ?? "#FFFFFF", filter: o.shadow === false ? null : "url(#mkshadow)" }, body);
    const defs = el("defs", {}, body);
    el("rect", { x: V.fx, y: V.fy, width: V.fw, height: V.fh, rx }, el("clipPath", { id }, defs));
    const win = el("g", { "clip-path": `url(#${id})` }, body), view = el("g", {}, win);
    el("rect", { x: V.vx, y: V.vy, width: V.vw, height: V.vh }, el("clipPath", { id: id + "v" }, defs)); view.setAttribute("clip-path", `url(#${id}v)`);
    el("rect", { x: V.vx, y: V.vy, width: V.vw, height: V.vh, fill: o.pageColor ?? "#FFFFFF" }, view);
    const n = (o.__node ??= el("image", { href: window.MK_IMAGES[o.img], preserveAspectRatio: "none" }, document.createElementNS(NS, "g")));
    n.setAttribute("x", V.vx + V.vw / 2 - c.cx * c.sc); n.setAttribute("y", V.vy + V.vh / 2 - c.cy * c.sc); n.setAttribute("width", iw * c.sc); n.setAttribute("height", ih * c.sc); view.appendChild(n);
    // Highlight: once the camera has settled on a region, the rest dims and the region gets an outline.
    const hl = typeof c.shot === "object" && c.shot?.highlight && c.region ? Math.min(c.settle, c.leave) : 0;
    if (hl > 0.01) {
      const [rx0, ry0, rw, rh] = c.region, hx = V.vx + V.vw / 2 + (rx0 - c.cx) * c.sc, hy = V.vy + V.vh / 2 + (ry0 - c.cy) * c.sc, hw = rw * c.sc, hh = rh * c.sc, r2 = 10 * k, col = c.shot.highlight === true ? (o.accent ?? C.accent ?? C.red) : c.shot.highlight;
      el("path", { d: `M${V.vx},${V.vy} h${V.vw} v${V.vh} h${-V.vw} Z M${hx},${hy} v${hh} h${hw} v${-hh} Z`, fill: "#0A0D18", "fill-opacity": ((c.shot.dim ?? 0.35) * hl).toFixed(3), "fill-rule": "evenodd" }, view);
      el("rect", { x: hx, y: hy, width: hw, height: hh, rx: r2, fill: "none", stroke: col, "stroke-width": 4 * k, opacity: hl.toFixed(3) }, view);
    }
    if (o.chrome === "browser") {
      const b = V.bar; el("rect", { x: V.fx, y: V.fy, width: V.fw, height: b, fill: o.barColor ?? "#E9EBF0" }, win);
      ["#FF5F57", "#FEBC2E", "#28C840"].forEach((col, i) => el("circle", { cx: V.fx + b * 0.5 + i * b * 0.42, cy: V.fy + b / 2, r: b * 0.13, fill: col }, win));
      el("rect", { x: V.fx + b * 2.1, y: V.fy + b * 0.2, width: V.fw - b * 4.2, height: b * 0.6, rx: b * 0.3, fill: "#FFFFFF" }, win);
      if (o.url) tnode({ x: V.fx + b * 2.6, y: V.fy + b / 2, "font-size": b * 0.36, "font-weight": 500, fill: "#5B6478", "dominant-baseline": "central" }, o.url, win);
      el("line", { x1: V.fx, y1: V.fy + b, x2: V.fx + V.fw, y2: V.fy + b, stroke: "#D5D9E2", "stroke-width": 1 }, win);
    }
    if (o.credit) { const cr = el("text", { x: W - 20, y: o.creditY ?? H - 16, "font-size": o.creditSize ?? 15, "font-weight": 500, fill: "#fff", "fill-opacity": 0.92, "text-anchor": "end", stroke: "#050914", "stroke-opacity": 0.85, "stroke-width": 4, "paint-order": "stroke", "data-mk-credit": 1 }, g); cr.textContent = o.credit; }
  };

  // ── Formulas ──────────────────────────────────────────────────────────────────────────────
  // formula: typeset mathematics. { tex: "\\frac{a}{b}", x, y, size, color, anchor } or, for a derivation,
  // { steps: [[t0, "2x + 3 = 11"], [t1, "2x = 8", 0.8], [t2, "x = 4"]], align: "=" }: at each step the glyphs the two lines share
  // travel to their new places while the rest fade out and in. The LaTeX is typeset in Node (formula.mjs); the page gets outlines.
  // Coordinates inside a formula are 1/1000 em; `size` is the em size in px. (x, y) is the centre of the formula's box unless
  // `anchor` is "start" or "end"; with `align: "="` x is the left edge of the first equals sign, so steps line up on it.
  const fCache = new Map();
  let fHolder = null;
  function glyphsOf(tex) {
    let F = fCache.get(tex); if (F) return F;
    const src = (window.MK_FORMULAS ?? {})[tex]; if (!src) throw new Error(`formula: "${tex}" was not typeset (a formula's tex and steps must be fixed strings, not computed in dyn)`);
    if (!fHolder) { fHolder = document.createElementNS(NS, "svg"); fHolder.setAttribute("width", 0); fHolder.setAttribute("height", 0); fHolder.style.cssText = "position:absolute;left:-9999px;top:-9999px;overflow:hidden"; document.body.appendChild(fHolder); }
    const root = el("g", {}, fHolder); root.innerHTML = src.body;
    const inv = root.getCTM().inverse(), leaves = [];
    for (const n of root.querySelectorAll("path, rect, text, line")) {
      const m = inv.multiply(n.getCTM()); let fill = null;
      for (let a = n; a && a !== root; a = a.parentNode) { const f = a.getAttribute?.("fill"); if (f && f !== "currentColor" && f !== "none") { fill = f; break; } }
      const attrs = {}; for (const a of n.attributes) if (!["transform", "fill", "stroke", "data-c"].includes(a.name)) attrs[a.name] = a.value;
      leaves.push({ tag: n.tagName, key: n.tagName === "path" ? `c${n.getAttribute("data-c") ?? n.getAttribute("d").length}` : n.tagName, attrs, text: n.tagName === "text" ? n.textContent : null, m: [m.a, m.b, m.c, m.d, m.e, m.f], fill });
    }
    root.remove();
    const eq = leaves.find((l) => l.key === "c3D");
    fCache.set(tex, (F = { vb: src.vb, leaves, eqX: eq ? eq.m[4] : null })); return F;
  }
  // Where a formula sits on the canvas: [scale, tx, ty] maps its own coordinates to pixels.
  function fPlace(F, o, t, size) {
    const s = size / 1000, [vx, vy, vw, vh] = F.vb, x = val(o.x, t), y = val(o.y, t);
    const ax = o.align === "=" && F.eqX !== null ? F.eqX : (o.anchor ?? "middle") === "start" ? vx : o.anchor === "end" ? vx + vw : vx + vw / 2;
    return [s, x - s * ax, y - s * (o.baseline ? 0 : vy + vh / 2)];
  }
  const fMat = (l, [s, tx, ty]) => [s * l.m[0], s * l.m[1], s * l.m[2], s * l.m[3], s * l.m[4] + tx, s * l.m[5] + ty];
  function fDraw(g, l, m, color, op) {
    if (op <= 0.003) return;
    const n = el(l.tag, { ...l.attrs, transform: `matrix(${m.map((v) => +v.toFixed(4)).join(" ")})`, fill: l.fill ?? color, opacity: op < 0.997 ? op.toFixed(3) : null }, g);
    if (l.text !== null) n.textContent = l.text;
  }
  // Longest common subsequence of glyph keys: which glyphs of line A reappear, in order, in line B.
  const lcsCache = new Map();
  function fPairs(a, b, ka, kb) {
    const id = ka + "\u0000" + kb; let P = lcsCache.get(id); if (P) return P;
    const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i].key === b[j].key ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    P = []; for (let i = 0, j = 0; i < n && j < m;) { if (a[i].key === b[j].key) P.push([i++, j++]); else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
    lcsCache.set(id, P); return P;
  }
  draw.formula = (o, t, g) => {
    const size = val(o.size ?? 56, t), color = o.color ?? C.ink, K = Array.isArray(o.steps) ? o.steps : [[o.show?.[0] ?? 0, o.tex]];
    let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++;
    const B = glyphsOf(K[i][1]), pb = fPlace(B, o, t, size), k = i > 0 ? clamp((t - K[i][0]) / (K[i][2] ?? 0.8)) : 1;
    // An invisible box, so that lint can check the formula against the canvas and against other text.
    const boxOf = (F, p) => el("rect", { x: p[1] + p[0] * F.vb[0], y: p[2] + p[0] * F.vb[1], width: p[0] * F.vb[2], height: p[0] * F.vb[3], fill: "none", "data-mk-box": K[i][1], "data-grp": `f${uid++}` }, g);
    if (k >= 1) {
      // Optional glyph-by-glyph arrival of the first line: reveal: true (or a number: seconds between glyphs).
      const at = o.at ?? o.show?.[0] ?? 0, step = o.reveal ? (typeof o.reveal === "number" ? o.reveal : 0.04) : 0;
      B.leaves.forEach((l, n) => fDraw(g, l, fMat(l, pb), color, step && i === 0 ? clamp((t - at - n * step) / 0.25) : 1));
      boxOf(B, pb); return;
    }
    const A = glyphsOf(K[i - 1][1]), pa = fPlace(A, o, t, size), e = ez(K[i][3], "inOutCubic")(k), pairs = fPairs(A.leaves, B.leaves, K[i - 1][1], K[i][1]), inA = new Set(pairs.map((p) => p[0])), inB = new Set(pairs.map((p) => p[1]));
    A.leaves.forEach((l, n) => { if (!inA.has(n)) fDraw(g, l, fMat(l, pa), color, 1 - clamp(k / 0.45)); });
    for (const [ia, ib] of pairs) { const ma = fMat(A.leaves[ia], pa), mb = fMat(B.leaves[ib], pb); fDraw(g, B.leaves[ib], ma.map((v, n) => v + (mb[n] - v) * e), color, 1); }
    B.leaves.forEach((l, n) => { if (!inB.has(n)) fDraw(g, l, fMat(l, pb), color, clamp((k - 0.55) / 0.45)); });
    boxOf(B, pb);
  };

  // ── Mathematics: plane extras, geometry, number-line jumps, table ─────────────────────────
  const fnCache = new Map(), fnOf = (src) => { let f = fnCache.get(src); if (!f) { f = new Function("x", `return (${src});`); fnCache.set(src, f); } return f; };
  // A curve's function at time t: a fixed expression, or keyframes [[t0, "x*x"], [t1, "x*x*x", duration, easing]] that blend.
  function fnAt(fn, t) {
    if (typeof fn === "string") return fnOf(fn);
    let i = 0; while (i + 1 < fn.length && t >= fn[i + 1][0]) i++;
    const b = fnOf(fn[i][1]); if (i === 0) return b;
    const k = ez(fn[i][3], "inOutCubic")(clamp((t - fn[i][0]) / (fn[i][2] ?? 0.8))); if (k >= 1) return b;
    const a = fnOf(fn[i - 1][1]); return (x) => a(x) + (b(x) - a(x)) * k;
  }
  const shown = (c, t) => { const [s0, s1] = c.show ?? [-1, 1e9]; return t >= s0 && t <= s1; };
  const fmtNum = (v, d = 1) => { const [ip, fp] = Math.abs(v).toFixed(d).split("."); return (v < 0 && Number(v.toFixed(d)) !== 0 ? "−" : "") + ip + (fp ? MK.num[1] + fp : ""); };
  // plane, extended. On top of the base plane (grid, axes, curves with a fixed `fn`, dots):
  //   xlabel, ylabel            axis names
  //   curves[].fn as keyframes  one function turning into another
  //   areas: [{ fn, from, to, color, opacity, show }]      the region between a curve and the x axis (from/to take keyframes)
  //   tangents: [{ fn, at, length, color, show }]          the tangent line at x = at (keyframes)
  //   tracers: [{ fn, x, label, decimals, guides, color, show }]   a point riding the curve at x (keyframes); label: "x", "y", "xy", "slope" or text
  const planeOld = draw.plane;
  draw.plane = (o, t, g) => {
    const curves = o.curves ?? [], fixed = curves.filter((c) => typeof c.fn === "string"), keyed = curves.filter((c) => Array.isArray(c.fn));
    const { x, y, w, h, xmin, xmax, ymin, ymax } = o, X = (v) => x + ((v - xmin) / (xmax - xmin)) * w, Y = (v) => y + h - ((v - ymin) / (ymax - ymin)) * h, clip = `url(#clip${Math.round(x)}${Math.round(y)})`;
    // Areas are laid first, in their own clipped group, so the grid and the curves stay crisp on top of them.
    const under = el("g", {}, g), cid = `mkpa${uid++}`; el("rect", { x, y, width: w, height: h }, el("clipPath", { id: cid }, el("defs", {}, under)));
    for (const a of o.areas ?? []) {
      if (!shown(a, t)) continue;
      const f = fnAt(a.fn, t), x0 = val(a.from ?? xmin, t), x1 = val(a.to ?? xmax, t); if (!(x1 > x0)) continue;
      let d = `M${X(x0)},${Y(0)}`; for (let i = 0; i <= 120; i++) { const v = x0 + ((x1 - x0) * i) / 120, yy = f(v); if (Number.isFinite(yy)) d += ` L${X(v).toFixed(2)},${Y(yy).toFixed(2)}`; }
      el("path", { d: d + ` L${X(x1)},${Y(0)} Z`, fill: a.color ?? C.teal, "fill-opacity": val(a.opacity ?? 0.28, t), "clip-path": `url(#${cid})` }, under);
    }
    planeOld({ ...o, curves: fixed }, t, g);
    for (const c of keyed) {
      if (!shown(c, t)) continue;
      const f = fnAt(c.fn, t), pts = []; for (let i = 0; i <= 400; i++) { const v = xmin + ((xmax - xmin) * i) / 400, yy = f(v); if (Number.isFinite(yy)) pts.push(`${pts.length ? "L" : "M"}${X(v).toFixed(2)},${Y(yy).toFixed(2)}`); }
      const n = el("path", { d: pts.join(" "), fill: "none", stroke: c.color ?? C.teal, "stroke-width": c.width ?? 5, "clip-path": clip, "stroke-linecap": "round" }, g), p = c.draw === undefined ? 1 : val(c.draw, t);
      if (p < 1) { const L = n.getTotalLength(); n.setAttribute("stroke-dasharray", `${L * p} ${L}`); }
    }
    const lab = (text, px, py, anchor) => tnode({ x: px, y: py, "font-size": o.labelSize ?? 22, "font-weight": 700, "font-style": "italic", fill: C.soft, "text-anchor": anchor, "dominant-baseline": "central" }, text, g);
    if (o.xlabel) lab(o.xlabel, x + w - 6, (ymin <= 0 && ymax >= 0 ? Y(0) : y + h) - 20, "end");
    if (o.ylabel) lab(o.ylabel, (xmin <= 0 && xmax >= 0 ? X(0) : x) + 14, y + 14, "start");
    const slope = (f, v) => { const e = (xmax - xmin) / 2000; return (f(v + e) - f(v - e)) / (2 * e); };
    for (const tg of o.tangents ?? []) {
      if (!shown(tg, t)) continue;
      const f = fnAt(tg.fn, t), v = val(tg.at, t), m = slope(f, v), y0 = f(v), half = (tg.length ?? (xmax - xmin) / 3) / 2;
      if (![m, y0].every(Number.isFinite)) continue;
      // Half-length is measured along the line on screen, so a steep tangent is as long as a flat one.
      const sx = w / (xmax - xmin), sy = h / (ymax - ymin), dxm = (half * sx) / Math.hypot(sx, m * sy);
      el("line", { x1: X(v - dxm), y1: Y(y0 - m * dxm), x2: X(v + dxm), y2: Y(y0 + m * dxm), stroke: tg.color ?? C.red, "stroke-width": tg.width ?? 4, "stroke-linecap": "round", "clip-path": clip }, g);
    }
    for (const tr of o.tracers ?? []) {
      if (!shown(tr, t)) continue;
      const f = fnAt(tr.fn, t), v = val(tr.x, t), yy = f(v); if (!Number.isFinite(yy)) continue;
      const px = X(v), py = Y(yy), col = tr.color ?? C.red, d = tr.decimals ?? 1;
      if (tr.guides !== false && ymin <= 0 && ymax >= 0 && xmin <= 0 && xmax >= 0) { el("line", { x1: px, y1: py, x2: px, y2: Y(0), stroke: col, "stroke-width": 2, "stroke-dasharray": "6 6", "stroke-opacity": 0.7 }, g); el("line", { x1: px, y1: py, x2: X(0), y2: py, stroke: col, "stroke-width": 2, "stroke-dasharray": "6 6", "stroke-opacity": 0.7 }, g); }
      el("circle", { cx: px, cy: py, r: tr.r ?? 9, fill: col, stroke: "#fff", "stroke-width": 2.5 }, g);
      const L = tr.label, text = L === "x" ? `x = ${fmtNum(v, d)}` : L === "y" ? `y = ${fmtNum(yy, d)}` : L === "xy" ? `(${fmtNum(v, d)}${MK.num[1] === "," ? "; " : ", "}${fmtNum(yy, d)})` : L === "slope" ? `${tr.prefix ?? "slope"} = ${fmtNum(slope(f, v), d)}` : L;
      if (text) tnode({ x: px + (tr.dx ?? 14), y: py + (tr.dy ?? -22), "font-size": tr.size ?? 24, "font-weight": 800, fill: col, "paint-order": "stroke", stroke: window.MK_BG ?? C.bg, "stroke-width": 5, "stroke-linejoin": "round", "data-grp": `p${uid++}` }, text, g);
    }
  };
  // Geometry. Labels are italic by default, as in a textbook figure.
  const gLabel = (g, text, px, py, o, anchor = "middle") => tnode({ x: px, y: py, "font-size": o.size ?? 28, "font-weight": o.weight ?? 700, "font-style": o.italic === false ? null : "italic", "font-family": o.font ?? null, fill: o.labelColor ?? o.color ?? C.ink, "text-anchor": anchor, "dominant-baseline": "central" }, text, g);
  // point: { x, y, label, labelAt: "tr" | "tl" | "br" | "bl" | "t" | "b" | "l" | "r", r, color }
  draw.point = (o, t, g) => {
    const x = val(o.x, t), y = val(o.y, t), r = o.r ?? 7, k = (o.size ?? 28) * 0.75, [dx, dy] = { tr: [1, -1], tl: [-1, -1], br: [1, 1], bl: [-1, 1], t: [0, -1.2], b: [0, 1.2], l: [-1.3, 0], r: [1.3, 0] }[o.labelAt ?? "tr"] ?? [1, -1];
    el("circle", { cx: x, cy: y, r, fill: o.color ?? C.ink, stroke: o.stroke ?? "none" }, g);
    if (o.label) gLabel(g, val(o.label, t), x + dx * k, y + dy * k, o);
  };
  // segment: { x1, y1, x2, y2, label, labelSide: 1 | -1, ticks, draw, dash, color, width }: a side with its length or name
  // beside it; `ticks` short marks show equal sides.
  draw.segment = (o, t, g) => {
    const x1 = val(o.x1, t), y1 = val(o.y1, t), x2 = val(o.x2, t), y2 = val(o.y2, t), p = clamp(o.draw === undefined ? 1 : val(o.draw, t)), col = o.color ?? C.ink, wd = o.width ?? 4;
    const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, side = o.labelSide ?? 1;
    if (p > 0) el("line", { x1, y1, x2: ex, y2: ey, stroke: col, "stroke-width": wd, "stroke-linecap": "round", "stroke-dasharray": o.dash }, g);
    if (p < 0.98) return;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    for (let i = 0; i < (o.ticks ?? 0); i++) { const off = (i - ((o.ticks - 1) / 2)) * 9, cx = mx + ((x2 - x1) / len) * off, cy = my + ((y2 - y1) / len) * off; el("line", { x1: cx - nx * 10, y1: cy - ny * 10, x2: cx + nx * 10, y2: cy + ny * 10, stroke: col, "stroke-width": wd * 0.75, "stroke-linecap": "round" }, g); }
    // The label sits beside the line, not on it: beside a steep side it is anchored at its near end, so its width grows away from the line.
    if (o.label) { const ox = nx * side, oy = ny * side, steep = Math.abs(ox) > 0.45, gap = o.gap ?? (o.size ?? 28) * (steep ? 0.5 : 0.85); gLabel(g, val(o.label, t), mx + ox * gap, my + oy * gap, o, steep ? (ox > 0 ? "start" : "end") : "middle"); }
  };
  // angle: the mark at a vertex. { x, y, p1: [x, y], p2: [x, y] } (the two rays) or { a0, a1 } in degrees, counter-clockwise;
  // r, label, right: true (a small square), fill, draw.
  draw.angle = (o, t, g) => {
    const x = val(o.x, t), y = val(o.y, t), r = val(o.r ?? 46, t), deg = (p) => (Math.atan2(-(p[1] - y), p[0] - x) * 180) / Math.PI;
    let a0 = o.p1 ? deg(o.p1) : val(o.a0, t), a1 = o.p2 ? deg(o.p2) : val(o.a1, t);
    if (o.p1) { let d = ((a1 - a0) % 360 + 360) % 360; if (d > 180 && !o.reflex) { [a0, a1] = [a1, a0]; d = 360 - d; } a1 = a0 + d; }
    const p = clamp(o.draw === undefined ? 1 : val(o.draw, t)), col = o.color ?? C.accent ?? C.red, P = (a, rr = r) => [x + rr * Math.cos((a * Math.PI) / 180), y - rr * Math.sin((a * Math.PI) / 180)], mid = (a0 + a1) / 2;
    if (o.right) { const k = r * 0.62, [ax, ay] = P(a0, k), [bx, by] = P(a1, k); el("path", { d: `M${ax},${ay} L${ax + bx - x},${ay + by - y} L${bx},${by}`, fill: "none", stroke: col, "stroke-width": o.width ?? 3, "stroke-linejoin": "round", opacity: p }, g); }
    else { const ae = a0 + (a1 - a0) * p, [sx, sy] = P(a0), [ex, ey] = P(ae), large = Math.abs(ae - a0) > 180 ? 1 : 0; if (p > 0.01) el("path", { d: `M${x},${y} L${sx},${sy} A${r},${r} 0 ${large} 0 ${ex},${ey} Z`, fill: o.fill ?? col, "fill-opacity": o.fillOpacity ?? 0.22, stroke: col, "stroke-width": o.width ?? 3, "stroke-linejoin": "round" }, g); }
    if (o.label && p > 0.9) { const [lx, ly] = P(mid, r + (o.size ?? 26) * 0.95); gLabel(g, val(o.label, t), lx, ly, { size: 26, ...o, color: o.labelColor ?? col }); }
  };
  // vector: an arrow from (x1, y1) to (x2, y2) with a filled head. { label, draw, color, width }
  draw.vector = (o, t, g) => {
    const x1 = val(o.x1, t), y1 = val(o.y1, t), x2 = val(o.x2, t), y2 = val(o.y2, t), p = clamp(o.draw === undefined ? 1 : val(o.draw, t)), col = o.color ?? C.accent ?? C.red, wd = o.width ?? 5;
    const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, len = Math.hypot(ex - x1, ey - y1); if (len < 2) return;
    const ux = (ex - x1) / len, uy = (ey - y1) / len, hs = Math.min(wd * 4.2, len * 0.6);
    el("line", { x1, y1, x2: ex - ux * hs * 0.8, y2: ey - uy * hs * 0.8, stroke: col, "stroke-width": wd, "stroke-linecap": "round" }, g);
    el("path", { d: `M${ex},${ey} L${ex - ux * hs - uy * hs * 0.45},${ey - uy * hs + ux * hs * 0.45} L${ex - ux * hs + uy * hs * 0.45},${ey - uy * hs - ux * hs * 0.45} Z`, fill: col }, g);
    if (o.label && p > 0.9) gLabel(g, val(o.label, t), (x1 + x2) / 2 - uy * (o.labelSide ?? 1) * 26, (y1 + y2) / 2 + ux * (o.labelSide ?? 1) * 26, { ...o, color: o.labelColor ?? col });
  };
  // numberline, extended: jumps: [{ from, to, label, color, show, draw }]: an arc hopping from one value to another.
  const nlOld = draw.numberline;
  draw.numberline = (o, t, g) => {
    nlOld(o, t, g);
    const X = (v) => o.x + ((v - o.min) / (o.max - o.min)) * o.w;
    for (const j of o.jumps ?? []) {
      if (!shown(j, t)) continue;
      const a = X(val(j.from, t)), b = X(val(j.to, t)), p = clamp(j.draw === undefined ? 1 : val(j.draw, t)), col = j.color ?? C.accent ?? C.red, hgt = Math.min(90, Math.abs(b - a) * 0.5 + 24), y0 = o.y - 16;
      const n = el("path", { d: `M${a},${y0} Q${(a + b) / 2},${y0 - hgt * 2} ${b},${y0}`, fill: "none", stroke: col, "stroke-width": 4, "stroke-linecap": "round" }, g), L = n.getTotalLength();
      if (p < 1) n.setAttribute("stroke-dasharray", `${L * p} ${L}`);
      if (p > 0.95) { const q = n.getPointAtLength(L - 14), ang = Math.atan2(y0 - q.y, b - q.x), hs = 15; el("path", { d: `M${b},${y0} L${b - hs * Math.cos(ang - 0.45)},${y0 - hs * Math.sin(ang - 0.45)} L${b - hs * Math.cos(ang + 0.45)},${y0 - hs * Math.sin(ang + 0.45)} Z`, fill: col }, g); }
      if (j.label && p > 0.5) tnode({ x: (a + b) / 2, y: y0 - hgt - 20, "font-size": j.size ?? 26, "font-weight": 800, fill: col, "text-anchor": "middle", "data-grp": `j${uid++}` }, j.label, g);
    }
  };
  // table: { x, y, rows: [[…], …], cellW, cellH, header: true, at, step, highlight: [[row, col], …], highlightAt, size, color, line, fill }
  // Cells arrive one by one (row by row); highlighted cells get the accent color behind them.
  draw.table = (o, t, g) => {
    const rows = o.rows, nc = Math.max(...rows.map((r) => r.length)), cw = o.cellW ?? 150, chh = o.cellH ?? 64, x = val(o.x, t), y = val(o.y, t), at = o.at ?? o.show?.[0] ?? 0, step = o.step ?? 0.08, size = o.size ?? 26, line = o.line ?? C.grid, grp = `t${uid++}`;
    const colW = Array.isArray(cw) ? cw : Array(nc).fill(cw), colX = colW.reduce((a, w0) => a.concat(a[a.length - 1] + w0), [x]), W0 = colX[nc] - x, H0 = rows.length * chh;
    el("rect", { x, y, width: W0, height: H0, rx: o.rx ?? 10, fill: o.fill ?? C.paper, stroke: line, "stroke-width": 2 }, g);
    if (o.header !== false) el("path", { d: `M${x},${y + chh} V${y + 10} Q${x},${y} ${x + 10},${y} H${x + W0 - 10} Q${x + W0},${y} ${x + W0},${y + 10} V${y + chh} Z`, fill: o.headerFill ?? C.chip }, g);
    const hl = clamp((t - (o.highlightAt ?? at)) / 0.35);
    if (hl > 0) for (const [r, c] of o.highlight ?? []) if (rows[r]?.[c] !== undefined) el("rect", { x: colX[c] + 3, y: y + r * chh + 3, width: colW[c] - 6, height: chh - 6, rx: 7, fill: o.accent ?? C.accent ?? C.yellow, "fill-opacity": (0.45 * hl).toFixed(3) }, g);
    for (let r = 1; r < rows.length; r++) el("line", { x1: x, y1: y + r * chh, x2: x + W0, y2: y + r * chh, stroke: line, "stroke-width": 1.5 }, g);
    for (let c = 1; c < nc; c++) el("line", { x1: colX[c], y1: y, x2: colX[c], y2: y + H0, stroke: line, "stroke-width": 1.5 }, g);
    rows.forEach((row, r) => row.forEach((cell, c) => {
      const op = clamp((t - at - (r * nc + c) * step) / 0.3); if (op <= 0 || cell === null || cell === "") return;
      const head = r === 0 && o.header !== false;
      tnode({ x: colX[c] + colW[c] / 2, y: y + r * chh + chh / 2, "font-size": size, "font-weight": head ? 800 : 600, fill: head ? (o.headerColor ?? "#FFFFFF") : (o.color ?? C.ink), "text-anchor": "middle", "dominant-baseline": "central", opacity: op.toFixed(3), "data-grp": grp }, typeof cell === "number" ? fmtNum(cell, Number.isInteger(cell) ? 0 : (o.decimals ?? 1)) : String(cell), g);
    }));
  };

  // ── Paths: sampling, shape tween, motion along a path ─────────────────────────────────────
  // A detached <path> per `d` string, kept for length and point queries.
  const pathCache = new Map();
  const pathOf = (d) => { let n = pathCache.get(d); if (!n) { n = document.createElementNS(NS, "path"); n.setAttribute("d", d); pathCache.set(d, n); } return n; };
  // Shape tween: a `path` whose `d` is a keyframe list morphs between the shapes when `tween: true` (without it `d` switches
  // in steps, as before). Both outlines are resampled to the same number of points; a closed outline is rotated so that its
  // points travel the shortest total distance. One sub-path per shape.
  const SAMPLES = 96, sampleCache = new Map();
  function samples(d) {
    let s = sampleCache.get(d); if (s) return s;
    const n = pathOf(d), L = n.getTotalLength(), closed = /z\s*$/i.test(d.trim()), m = closed ? SAMPLES : SAMPLES - 1, pts = [];
    for (let i = 0; i < SAMPLES; i++) { const p = n.getPointAtLength((L * i) / m); pts.push([p.x, p.y]); }
    sampleCache.set(d, (s = { pts, closed })); return s;
  }
  const tweenCache = new Map();
  function tweenD(a, b, k) {
    if (k <= 0) return a; if (k >= 1) return b;
    const key = a + "\u0000" + b; let pair = tweenCache.get(key);
    if (!pair) {
      const A = samples(a), B = samples(b); let pb = B.pts;
      if (A.closed && B.closed) {
        // Best start point and direction for B: least total squared travel.
        let best = Infinity, bo = 0, br = false;
        for (const rev of [false, true]) for (let off = 0; off < SAMPLES; off += 2) { let s = 0; for (let i = 0; i < SAMPLES; i += 3) { const q = B.pts[(((rev ? -i : i) + off) % SAMPLES + SAMPLES) % SAMPLES]; s += (A.pts[i][0] - q[0]) ** 2 + (A.pts[i][1] - q[1]) ** 2; } if (s < best) { best = s; bo = off; br = rev; } }
        pb = A.pts.map((_, i) => B.pts[(((br ? -i : i) + bo) % SAMPLES + SAMPLES) % SAMPLES]);
      }
      tweenCache.set(key, (pair = { a: A.pts, b: pb, closed: A.closed && B.closed }));
    }
    return pair.a.map((p, i) => `${i ? "L" : "M"}${(p[0] + (pair.b[i][0] - p[0]) * k).toFixed(2)},${(p[1] + (pair.b[i][1] - p[1]) * k).toFixed(2)}`).join(" ") + (pair.closed ? " Z" : "");
  }
  const pathOld = draw.path;
  draw.path = (o, t, g) => {
    if (!o.tween || !Array.isArray(o.d)) return pathOld(o, t, g);
    const K = o.d; let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++;
    let d = K[i][1];
    if (i > 0) { const dur = K[i][2] ?? 0.6, k = ez(K[i][3], "inOutCubic")(clamp((t - K[i][0]) / dur)); d = tweenD(K[i - 1][1], K[i][1], k); }
    return pathOld({ ...o, d }, t, g);
  };
  // Motion along a path: `along: "id"` (a path or route element), `{ d }` or `{ points, straight }`. `progress` (0–1, keyframes;
  // default: 0 → 1 over the element's show window) is the position along the path; the centre of the element's box rides on it.
  // `orient: true` turns the element to face the direction of travel (a number adds degrees).
  function alongD(o) {
    if (o.__alongD) return o.__alongD;
    let a = o.along;
    if (typeof a === "string") { const src = window.MK_SCENE.find((x) => x.id === a); if (!src) throw new Error(`along: no element with id "${a}"`); a = src; }
    const d = typeof a.d === "string" ? a.d : Array.isArray(a.points) ? (a.straight || a.type === "poly" ? a.points.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ") : smooth(a.points)) : null;
    if (!d) throw new Error("along: the path needs a fixed `d` or `points` (give an id of a path or route element, { d } or { points })");
    return (o.__alongD = d);
  }
  function along(o, t, node) {
    const n = pathOf(alongD(o)), L = n.getTotalLength(), [t0, t1] = o.show ?? [0, 1e9];
    const p = clamp(o.progress === undefined ? (t - t0) / Math.max(0.01, Math.min(t1, t0 + 60) - t0) : val(o.progress, t)), pt = n.getPointAtLength(L * p);
    const w = document.createElementNS(NS, "g"); node.parentNode.replaceChild(w, node); w.appendChild(node);
    const b = w.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    let rot = "";
    if (o.orient !== undefined && o.orient !== false) { const q = n.getPointAtLength(Math.min(L, L * p + 1)), r = n.getPointAtLength(Math.max(0, L * p - 1)); rot = ` rotate(${((Math.atan2(q.y - r.y, q.x - r.x) * 180) / Math.PI + (typeof o.orient === "number" ? o.orient : 0)).toFixed(2)})`; }
    w.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})${rot} translate(${-cx} ${-cy})`);
    return w;
  }

  // ── Drawing tool at the tip of a line ─────────────────────────────────────────────────────
  // `pen: true` (or "pen", "marker", or { src, tip } for an image of your own) on a path, poly, curve, route or mark: while the line is being drawn, a tool rides
  // on its tip, as if it were drawing the line. It appears when the line starts and leaves when it is complete.
  // The pen leans to the upper right by default; `penAngle` (degrees) turns it, `penSize` scales it.
  const PEN_TYPES = new Set(["path", "poly", "curve", "route", "mark"]);
  function penTip(o, t, g) {
    const n = g.querySelector("path"); if (!n) return;
    const p = o.__drawP ?? (o.draw === undefined ? 1 : clamp(val(o.draw, t)));
    if (!(p > 0.002 && p < 0.998)) return;
    const L = n.getTotalLength(), pt = n.getPointAtLength(L * p), P = typeof o.pen === "object" ? o.pen : {}, kind = o.pen === true ? "pen" : P.src ? "image" : (P.kind ?? o.pen), k = (o.penSize ?? P.scale ?? 1) * (Math.max(W, H) / 1280);
    const fade = Math.min(1, p * 12, (1 - p) * 12), wob = 3 * Math.sin(t * 9), stroke = n.getAttribute("stroke") ?? C.ink;
    if (kind === "image") {
      // Your own tool: a picture of a hand holding a pen, a brush, a piece of chalk. `tip` is where the drawing point is in the
      // picture (0–1 from its top-left corner); the picture is placed so that point rides on the line, in its own orientation.
      const [iw, ih] = P.natural ?? [1, 1], w = (P.w ?? 320) * k, h = (w * ih) / iw, [u, v] = P.tip ?? [0, 1];
      const tool = el("g", { transform: `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${(P.angle ?? 0) + (P.wobble === false ? 0 : wob * 0.5)})`, opacity: fade.toFixed(3), filter: P.shadow === false ? null : "url(#mkshadow)" }, g);
      el("image", { href: window.MK_IMAGES[P.img], x: -u * w, y: -v * h, width: w, height: h, preserveAspectRatio: "none" }, tool);
      return;
    }
    const tool = el("g", { transform: `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) scale(${k}) rotate(${(o.penAngle ?? 35) + wob})`, opacity: fade.toFixed(3), filter: "url(#mkshadow)" }, g);
    if (kind === "marker") {
      // A felt marker: chisel tip in the line's color, wide barrel.
      el("path", { d: "M-7,-22 L7,-22 L4,0 L-4,0 Z", fill: stroke }, tool);
      el("rect", { x: -13, y: -128, width: 26, height: 108, rx: 9, fill: "#F4F1EA", stroke: "#1E2A4A", "stroke-width": 2 }, tool);
      el("rect", { x: -13, y: -128, width: 26, height: 24, rx: 9, fill: stroke }, tool);
    } else if (kind === "pen") {
      el("rect", { x: -6, y: -122, width: 12, height: 104, rx: 5, fill: "#2B3557" }, tool);
      el("rect", { x: -6, y: -122, width: 12, height: 18, rx: 5, fill: stroke }, tool);
      el("path", { d: "M-6,-18 L6,-18 L0,0 Z", fill: "#E9DCC0", stroke: "#2B3557", "stroke-width": 2 }, tool);
    } else throw new Error(`unknown pen: "${kind}" (available: pen, marker, or { src, tip } for your own image)`);
  }
  // pointer: a pointing finger or a mouse cursor whose tip sits at (x, y). { x, y (keyframes) or on, u, v; kind: "finger" | "cursor";
  // size; color; tap: [t, …] }. At each tap time the pointer presses down briefly and a ring spreads from its tip.
  draw.pointer = (o, t, g) => {
    const [x, y] = o.on ? MK.pointOn(o.on, o.u, o.v, t) : [val(o.x, t, o.dur ?? 0.7), val(o.y, t, o.dur ?? 0.7)], kind = o.kind ?? "finger", size = val(o.size ?? Math.round(Math.max(W, H) * 0.075), t);
    if (kind !== "finger" && kind !== "cursor") throw new Error(`unknown pointer kind: "${kind}" (available: finger, cursor)`);
    const body = (window.MK_ICONS ?? {})[`${kind === "cursor" ? "cursor" : "hand-pointing"}:fill`], [ax, ay] = kind === "cursor" ? [34, 34] : [112, 18], s = size / 256, color = o.color ?? "#FFFFFF", ring = o.ring ?? C.accent ?? C.red;
    let press = 0;
    for (const tt of [].concat(o.tap ?? [])) {
      const k = (t - tt) / 0.3; if (k > 0 && k < 1) press = Math.max(press, Math.sin(Math.PI * k));
      const q = (t - tt) / 0.55; if (q > 0 && q < 1) { const e = E.outCubic(q); el("circle", { cx: x, cy: y, r: size * (0.16 + 0.42 * e), fill: "none", stroke: ring, "stroke-width": Math.max(2, size * 0.05 * (1 - q)), opacity: (1 - q).toFixed(3) }, g); el("circle", { cx: x, cy: y, r: size * 0.13 * (1 - q), fill: ring, opacity: (0.7 * (1 - q)).toFixed(3) }, g); }
    }
    const sc = 1 - 0.13 * press, tilt = kind === "cursor" ? 0 : (o.tilt ?? -14);
    const ig = el("g", { transform: `translate(${x} ${y}) rotate(${tilt}) scale(${(s * sc).toFixed(5)}) translate(${-ax} ${-ay})`, fill: color, stroke: o.outline ?? "#0A0D18", "stroke-width": 10, "stroke-linejoin": "round", "paint-order": "stroke", filter: "url(#mkshadow)" }, g);
    ig.innerHTML = body ?? "";
  };

  // ── Morph transition ──────────────────────────────────────────────────────────────────────
  // transitions: [{ at, type: "morph" }]. An outgoing and an incoming element that carry the same `morph: "key"` are treated as
  // one object: it travels and resizes from its old box to its new one while the old drawing dissolves into the new. Shapes and
  // images stretch to the new box; text keeps its proportions. Elements without a partner fade out (first half) and in (second half).
  const MORPH_TEXT = new Set(["text", "kinetic", "counter", "write", "lower", "chip", "glass", "caption", "icon"]);
  let morphItems = [], morphT = 0;
  const keyOf = (o) => (typeof o.morph === "string" ? o.morph : o.morph?.key);
  function morphApply(p, e) {
    const A = new Map(), B = new Map();
    for (const it of morphItems) { const k = keyOf(it.o); if (k !== undefined && !(it.side === "A" ? A : B).has(k)) (it.side === "A" ? A : B).set(k, it); }
    // The visible box of an element. Clipped media (a photo card, a disc) report the box of the whole image from getBBox, so
    // those types use their own geometry; anything else is measured.
    const paired = new Set(), t = morphT, num = (v) => Number(val(v, t));
    const box = ({ o, node }) => {
      const plain = o.tx === undefined && o.ty === undefined && o.rot === undefined && o.sc === undefined && !o.in && !o.out && !o.loop && !o.emph && !o.along;
      if (plain && ["frame", "rect", "image"].includes(o.type) && o.w !== undefined) return { x: num(o.x), y: num(o.y), width: num(o.w), height: num(o.h) };
      if (plain && ["circle", "disc"].includes(o.type)) { const r = num(o.r); return { x: num(o.x) - r, y: num(o.y) - r, width: 2 * r, height: 2 * r }; }
      if (o.type === "photo") return { x: 0, y: 0, width: W, height: H };
      const b = node.getBBox(); return b.width > 0.5 && b.height > 0.5 ? b : null;
    };
    for (const [k, a] of A) {
      const b = B.get(k); if (!b || a.node.parentNode?.parentNode !== b.node.parentNode?.parentNode) continue;
      const ba = box(a), bb = box(b); if (!ba || !bb) continue;
      paired.add(a).add(b);
      const cur = { x: ba.x + (bb.x - ba.x) * e, y: ba.y + (bb.y - ba.y) * e, w: ba.width + (bb.width - ba.width) * e, h: ba.height + (bb.height - ba.height) * e };
      for (const [it, bx] of [[a, ba], [b, bb]]) {
        let sx = cur.w / bx.width, sy = cur.h / bx.height;
        if (MORPH_TEXT.has(it.o.type) || it.o.morph?.fit === "scale") sx = sy = Math.min(sx, sy);
        it.node.setAttribute("transform", `translate(${(cur.x + cur.w / 2).toFixed(2)} ${(cur.y + cur.h / 2).toFixed(2)}) scale(${sx.toFixed(5)} ${sy.toFixed(5)}) translate(${-(bx.x + bx.width / 2)} ${-(bx.y + bx.height / 2)})`);
      }
      // The new drawing is fully in by 60%; only then does the old one leave, so the object never turns see-through.
      a.node.setAttribute("opacity", (1 - clamp((e - 0.6) / 0.4)).toFixed(4)); b.node.setAttribute("opacity", clamp(e / 0.6).toFixed(4));
      for (const c of a.extra) c.setAttribute("opacity", Number(c.getAttribute("opacity") ?? 1) * (1 - e)); for (const c of b.extra) c.setAttribute("opacity", Number(c.getAttribute("opacity") ?? 1) * e);
    }
    for (const it of morphItems) if (!paired.has(it)) { const v = it.side === "A" ? 1 - clamp(p / 0.55) : clamp((p - 0.45) / 0.55); for (const n of [it.node, ...it.extra]) v <= 0.001 ? n.setAttribute("display", "none") : n.setAttribute("opacity", (Number(n === it.node ? 1 : n.getAttribute("opacity") ?? 1) * v).toFixed(4)); }
  }
  // After-draw hook used by the runtime: motion (after), then travel along a path, then registration for a morph transition.
  function afterAll(o, t, g, side) {
    const parent = g.parentNode, idx = parent.childNodes.length - 1;
    after(o, t, g);
    if (o.pen && PEN_TYPES.has(o.type)) penTip(o, t, g);
    const tr = side ? (side === "A" ? o.__cutOut : o.__cutIn) : null, morphing = tr?.type === "morph";
    if (!o.along && !morphing) return;
    const made = [...parent.childNodes].slice(idx); let node = made[0];
    if (o.along) node = along(o, t, node);
    if (morphing) { const w = document.createElementNS(NS, "g"); parent.replaceChild(w, node); w.appendChild(node); morphItems.push({ o, side, node: w, extra: made.slice(1) }); }
  }

  window.MKFX = { root, active, layer, opacity, after: afterAll, finish,
    names: { ease: Object.keys(E), inout: Object.keys(PRE), emph: Object.keys(EMPH), loop: Object.keys(LOOP), tone: Object.keys(TONE), transition: Object.keys(TR), grade: Object.keys(GRADE), text: Object.keys(UNIT) } };
  // Scene check: a misspelled name is reported at load time, not on the first frame.
  for (const o of window.MK_SCENE) {
    if (!draw[o.type]) throw new Error(`unknown element type: "${o.type}"`);
    if (o.holdFps !== undefined && !(Number.isFinite(o.holdFps) && o.holdFps > 0)) throw new Error(`${o.type}: holdFps must be positive`);
    if (o.type === "focus") {
      const src = window.MK_SCENE.find((x) => x.id === o.on);
      if (!src || !src.img) throw new Error(`focus: no image with id "${o.on}" (give the source an id; it must be a photo, frame or disc)`);
      for (const f of ["u", "v", "w", "h"]) if (o[f] === undefined) throw new Error(`focus: region is missing ("${f}"); u, v, w, h are 0–1 fractions of the source`);
      // The source's image is also bound to the card (the core draws every element that has an image once before the first frame); lift is the default entrance/exit.
      o.img = src.img; if (o.lift === undefined) { o.in ??= "lift"; o.out ??= "lift"; }
    } else for (const k of ["in", "out"]) if (o[k] && spec(o[k]).fx === "lift") throw new Error(`"lift" is an entrance/exit of the focus element only (element: ${o.type})`);
    for (const k of ["in", "out"]) if (o[k]) need(PRE, spec(o[k]).fx, k === "in" ? "entrance motion" : "exit motion");
    for (const a of o.emph ?? []) need(EMPH, spec(a).fx, "emphasis");
    if (o.loop) need(LOOP, spec(o.loop).fx, "loop"); if (o.tone) need(TONE, o.tone, "tone");
  }
  for (const tr of TRANS) need(TR, tr.type, "transition");
  if (LOOK?.grade && typeof LOOK.grade === "string") need(GRADE, LOOK.grade, "color grade");
})();
