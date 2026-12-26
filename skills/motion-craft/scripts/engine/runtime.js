// Scene engine that runs in the browser. The scene is a pure function of time: every renderAt(t) call
// rebuilds the SVG from scratch, so each frame is independent and reproducible, and each element is editable.
//
// Element: { type, show: [t0, t1], fade, ...properties }
// A numeric property can be a keyframe list: [[t, value], [t, value], …] (smooth transition in between,
// the first value before the first key, the last value after the last one). Text properties can also change
// in steps, in the form [[t, "text"], …].
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const [W, H] = window.MK_SIZE ?? [1280, 720];
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const isKeys = (v) => Array.isArray(v) && v.length && Array.isArray(v[0]) && typeof v[0][0] === "number";
  function val(v, t, dur = 0.6) {
    if (!isKeys(v)) return v;
    if (typeof v[0][1] !== "number") { let cur = v[0][1]; for (const [k, x] of v) if (t >= k) cur = x; return cur; }
    // [t, v] key: at time t a `dur`-second transition starts from the previous value towards v.
    let cur = v[0][1];
    for (let i = 1; i < v.length; i++) {
      const [k, x] = v[i], d = v[i][2] ?? dur;
      if (t < k) break;
      cur = t >= k + d ? x : cur + (x - cur) * (v[i][3] ? (window.MK_EASE?.[v[i][3]] ?? ease) : ease)((t - k) / d);
    }
    return cur;
  }
  const MK = window.MK = { W, H, NS, ease, val };
  // Rig angles and model offsets accept constants or numeric keys, never text steps.
  MK.isNumericTrack = (v) => Number.isFinite(v) || (isKeys(v) && v.every((k) =>
    Array.isArray(k) && Number.isFinite(k[0]) && Number.isFinite(k[1]) &&
    (k[2] == null || (Number.isFinite(k[2]) && k[2] >= 0))));
  // Number format follows the narration language: [thousands separator, decimal mark]. English and East Asian
  // languages write 1,234.5; Turkish and most of continental Europe write 1.234,5.
  const NUM = MK.num = /^(en|ja|zh|ko|he|hi|th)\b/i.test(window.MK_LANG ?? "tr") ? [",", "."] : [".", ","];
  const el = MK.el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const [k, x] of Object.entries(attrs)) if (x !== undefined && x !== null) n.setAttribute(k, x); parent.appendChild(n); return n; };
  const C = window.MK_COLORS = { bg: "#F7F1E3", ink: "#1E2A4A", soft: "#6B7390", teal: "#2A9D8F", red: "#D9534F", yellow: "#F2B33D", green: "#8CC084", purple: "#7B5EA7", grid: "#D9D1BE", chip: "#2B3557", paper: "#FFFDF7", ...(window.MK_THEME?.colors ?? {}) };

  // ── Style 2 (8 November 2026) ────────────────────────────────────────────────────────────
  // Owner: "looks like a child drew it". The cause is not in individual lessons but in the shared language: a 4–8 px dark
  // outline on every shape, flat color, flat beige background, rounded typeface. Style 2 draws the same scene without changing it:
  // thin and light outline, soft shadow on cards, a slight highlight on filled circles, gradient background.
  // Layout (position, size, text) does not change; only the drawing language does. Enabled with window.MK_STYLE === 2.
  const S2 = () => window.MK_STYLE === 2;
  const TH = window.MK_THEME ?? {};
  const hexRGB = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h ?? "").trim()); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = (h) => { const c = hexRGB(h); return c ? (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 : null; };
  const mix = (h, w, k) => { const a = hexRGB(h), b = hexRGB(w); if (!a || !b) return h; return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  const isInk = (c) => { const l = lum(c); return l !== null && l < 0.22; };
  // Outline width: thinned in style 2 (not removed entirely, because lines and arrows carry meaning).
  const lineW = (w, def) => { const v = w ?? def; return S2() ? Math.max(2, Math.round(v * 0.62 * 10) / 10) : v; };
  // Box outline: a dark ink outline becomes light gray, a colored outline stays in its thinned form.
  // If not `card` (an icon part: sheep body, face, house) the dark outline is only thinned;
  // when pulled to light gray, a light-filled icon was disappearing into the background.
  const boxStroke = (stroke, fill, card) => {
    if (!S2() || !stroke || stroke === "none") return stroke ?? "none";
    if (isInk(stroke)) { const lf = lum(fill); return card && lf !== null && lf > 0.85 ? "#D3D8E2" : mix(stroke, "#FFFFFF", 0.12); }
    return stroke;
  };
  // Filled circle: instead of a flat color, a radial gradient slightly lit from above (medallion/token look).
  function shadeFill(fill, g) {
    if (!S2() || !hexRGB(fill)) return fill;
    const id = `mks${gradN++}`, gr = el("radialGradient", { id, cx: 0.38, cy: 0.32, r: 0.75 }, el("defs", {}, g));
    el("stop", { offset: 0, "stop-color": mix(fill, "#FFFFFF", 0.28) }, gr);
    el("stop", { offset: 1, "stop-color": mix(fill, "#000000", 0.08) }, gr);
    return `url(#${id})`;
  }


  // Gradient: o.grad = { type: "linear"|"radial", x1, y1, x2, y2 | cx, cy, r (0–1 relative to the box), stops: [[offset, color, opacity]] }.
  let gradN = 0;
  function fillOf(o, g) {
    if (!o.grad) return o.fill ?? "none";
    const id = `mkg${gradN++}`, defs = el("defs", {}, g), G = o.grad;
    const gr = G.type === "radial" ? el("radialGradient", { id, cx: G.cx ?? 0.5, cy: G.cy ?? 0.5, r: G.r ?? 0.5 }, defs) : el("linearGradient", { id, x1: G.x1 ?? 0, y1: G.y1 ?? 0, x2: G.x2 ?? 1, y2: G.y2 ?? 0 }, defs);
    for (const [off, color, op] of G.stops) el("stop", { offset: off, "stop-color": color, "stop-opacity": op ?? 1 }, gr);
    return `url(#${id})`;
  }
  // Blur: blur: n (pixels), for soft-edged shadows and light cones.
  function blurFilter(n, defs) {
    const id = `mkb${String(n).replace(".", "_")}`;
    if (!defs.querySelector(`#${id}`)) { const f = el("filter", { id, filterUnits: "userSpaceOnUse", x: -2000, y: -2000, width: 8000, height: 6000 }, defs); el("feGaussianBlur", { stdDeviation: n }, f); }
    return `url(#${id})`;
  }
  // Pen: its tip at (x, y), wobbling slightly.
  function pen(g, x, y, t) {
    const a = -35 + 4 * Math.sin(t * 9), pg = el("g", { transform: `translate(${x} ${y}) rotate(${a})` }, g);
    el("rect", { x: -6, y: -110, width: 12, height: 92, rx: 5, fill: C.ink }, pg);
    el("rect", { x: -6, y: -110, width: 12, height: 18, rx: 5, fill: C.purple }, pg);
    el("path", { d: "M-6,-18 L6,-18 L0,0 Z", fill: "#E9DCC0", stroke: C.ink, "stroke-width": 2 }, pg);
  }
  // Element transform: tx, ty (translation), rot (degrees), sc (scale), all of which can take keyframes; pivot ox, oy.
  // dyn: a body that computes properties from time. Compat 1.3+: on every frame the element first returns to its original values, so the result depends only
  // on t (previously a field that dyn wrote once was permanent; the frame sheet and the video could come out different).
  const PURE_DYN = (window.MK_COMPAT ?? 1.1) >= 1.3;
  function applyDyn(o, t) {
    o.__dyn ??= new Function("t", "val", "C", "ease", o.dyn);
    const d = o.__dyn(t, val, C, ease) ?? {};
    if (PURE_DYN) {
      const base = (o.__dynBase ??= {});
      for (const k in base) { if (base[k].has) o[k] = base[k].v; else delete o[k]; }
      for (const k in d) if (!(k in base)) base[k] = { has: Object.prototype.hasOwnProperty.call(o, k), v: o[k] };
    }
    Object.assign(o, d);
  }
  function transformOf(o, t) {
    if (o.tx === undefined && o.ty === undefined && o.rot === undefined && o.sc === undefined) return null;
    const tx = val(o.tx ?? 0, t), ty = val(o.ty ?? 0, t), r = val(o.rot ?? 0, t), sc = val(o.sc ?? 1, t), ox = o.ox ?? 0, oy = o.oy ?? 0;
    return `translate(${tx} ${ty}) translate(${ox} ${oy}) rotate(${r}) scale(${sc}) translate(${-ox} ${-oy})`;
  }

  function opacityAt(o, t) {
    const [t0, t1] = o.show ?? [0, 1e9];
    const f = o.fade ?? 0.45;
    if (t < t0 || t > t1) return 0;
    // fade: 0 → visible instantly (previously this produced 0/0 = NaN opacity at the boundary instant).
    const a = f > 0 ? Math.min(1, (t - t0) / f) : 1, b = f > 0 ? Math.min(1, (t1 - t) / f) : 1;
    return Math.max(0, Math.min(a, b)) * (o.opacity === undefined ? 1 : val(o.opacity, t));
  }

  const imageNode = (o) => (o.__node ??= el("image", { href: window.MK_IMAGES[o.img], preserveAspectRatio: "none" }, document.createElementNS(NS, "g")));
  // The image's box on screen (fills the frame, pans from → to): coverImage and the locked pin use the same calculation.
  function coverRect(o, t, x, y, w, h) {
    const [t0, t1] = o.show ?? [0, 1], k = Math.max(0, Math.min(1, (t - t0) / Math.max(0.01, Math.min(t1, t0 + 60) - t0)));
    const a = o.from ?? [0.5, 0.5, 1.04], b = o.to ?? [a[0], a[1], a[2] * 1.1], cx = a[0] + (b[0] - a[0]) * k, cy = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
    const [iw, ih] = o.size, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
    return [x + Math.min(0, Math.max(w - dw, w / 2 - cx * dw)), y + Math.min(0, Math.max(h - dh, h / 2 - cy * dh)), dw, dh];
  }
  function coverImage(o, t, g, x, y, w, h) {
    const [ix, iy, dw, dh] = coverRect(o, t, x, y, w, h), n = imageNode(o);
    n.setAttribute("x", ix); n.setAttribute("y", iy); n.setAttribute("width", dw); n.setAttribute("height", dh); g.appendChild(n);
  }
  // holdFps (2.20): an element drawn on a slower clock ("on twos"). Steps are counted from 0 for the whole scene, so separate parts of
  // one drawing change together; nothing is drawn before its own start. A model has its own clock (model.js): its outer transform stays smooth.
  const heldTime = (o, t) => (o.holdFps && o.type !== "model" ? Math.min(t, Math.max(o.show?.[0] ?? 0, Math.floor(t * o.holdFps + 1e-6) / o.holdFps)) : t);
  // The current screen position of point (u, v) on the photo (0–1, image ratio); camera and rotation included.
  function pointOn(id, u, v, t) {
    const o = window.MK_SCENE.find((x) => x.id === id);
    if (!o) throw new Error(`pin: no image with id "${id}"`);
    t = heldTime(o, t);
    if (o.dyn) applyDyn(o, t);
    if (o.type === "screen") return MK.screenPoint(o, u, v, t);
    if (o.type === "disc") {
      const x = val(o.x, t), y = val(o.y, t), [iw, ih] = o.size, s = val(o.r, t) / ((o.sr ?? 0.5) * iw), q = (val(o.spin ?? 0, t) * Math.PI) / 180;
      const dx = (u - (o.sx ?? 0.5)) * iw * s, dy = (v - (o.sy ?? 0.5)) * ih * s;
      return [x + dx * Math.cos(q) - dy * Math.sin(q), y + dx * Math.sin(q) + dy * Math.cos(q)];
    }
    const [ix, iy, dw, dh] = o.type === "photo" ? coverRect(o, t, 0, 0, W, H) : coverRect(o, t, val(o.x, t), val(o.y, t), val(o.w, t), val(o.h, t));
    return [ix + u * dw, iy + v * dh];
  }
  function scrim(o, g) {
    if (o.dim) el("rect", { x: 0, y: 0, width: W, height: H, fill: "#050914", opacity: o.dim }, g);
    if (!o.scrim) return;
    const id = `mkq${gradN++}`, dir = { left: [0, 0, 0.75, 0], right: [1, 0, 0.25, 0], bottom: [0, 1, 0, 0.35], full: [0, 0, 0, 1] }[o.scrim];
    const gr = el("linearGradient", { id, x1: dir[0], y1: dir[1], x2: dir[2], y2: dir[3] }, el("defs", {}, g));
    el("stop", { offset: 0, "stop-color": "#050914", "stop-opacity": 0.88 }, gr); el("stop", { offset: 1, "stop-color": "#050914", "stop-opacity": o.scrim === "full" ? 0.6 : 0 }, gr);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id})` }, g);
    const id2 = `mkq${gradN++}`, g2 = el("linearGradient", { id: id2, x1: 0, y1: 0, x2: 0, y2: 0.28 }, el("defs", {}, g));
    el("stop", { offset: 0, "stop-color": "#050914", "stop-opacity": 0.7 }, g2); el("stop", { offset: 1, "stop-color": "#050914", "stop-opacity": 0 }, g2);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id2})` }, g);
  }
  function credit(o, g) {
    if (!o.credit) return;
    const n = el("text", { x: W - 20, y: o.creditY ?? H - 16, "font-size": o.creditSize ?? 15, "font-weight": 500, fill: "#fff", "fill-opacity": 0.92, "text-anchor": "end", stroke: "#050914", "stroke-opacity": 0.85, "stroke-width": 4, "paint-order": "stroke", "data-mk-credit": 1 }, g); n.textContent = o.credit;
  }
  function glass(text, x, y, size, g, op = 1, color = "#fff", accent) {
    const n = el("text", { x, y, "font-size": size, "font-weight": 750, fill: color, "text-anchor": "middle", "dominant-baseline": "central", opacity: op }, g); n.textContent = text;
    const w = n.getComputedTextLength() + 44, h = size * 1.9;
    const box = el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 14, fill: TH.glass ?? "#0A1122", "fill-opacity": 0.78, stroke: accent ?? "#FFFFFF", "stroke-opacity": accent ? 0.9 : 0.25, "stroke-width": accent ? 2.5 : 1.5, opacity: op }, g);
    g.insertBefore(box, n);
  }

  Object.assign(MK, { C, mix, lum, hexRGB, glass, pointOn, fillOf, pen });
  const draw = {
    text(o, t, g) {
      const n = el("text", { x: val(o.x, t), y: val(o.y, t), "font-size": val(o.size ?? 34, t), "font-weight": o.weight ?? 700, fill: o.color ?? C.ink, "text-anchor": o.anchor ?? "start", "dominant-baseline": "middle", "font-family": o.font ?? null, "letter-spacing": o.tracking ?? null }, g);
      n.textContent = val(o.text, t);
    },
    chip(o, t, g) {
      const size = o.size ?? 30, text = val(o.text, t);
      const tmp = el("text", { "font-size": size, "font-weight": 700, x: -9999, y: -9999 }, g); tmp.textContent = text;
      const w = tmp.getComputedTextLength() + 36; tmp.remove();
      const x = val(o.x, t), y = val(o.y, t), x0 = o.anchor === "middle" ? x - w / 2 : x;
      el("rect", { x: x0, y: y - size, width: w, height: size * 2, rx: size, fill: o.fill ?? C.chip, filter: S2() ? "url(#mkchip)" : null }, g);
      const n = el("text", { x: x0 + w / 2, y, "font-size": size, "font-weight": 700, fill: o.color ?? "#fff", "text-anchor": "middle", "dominant-baseline": "central" }, g);
      n.textContent = text;
    },
    rect(o, t, g) {
      const w = Math.max(0, val(o.w, t)), h = Math.max(0, val(o.h, t));
      // Style 2: a light-filled, rounded-corner, large enough box = card; it gets a soft shadow.
      // A pill/ball shape (corner radius close to half the short side) is not a card but an icon part.
      const card = S2() && !o.grad && (o.rx ?? 0) > 0 && (o.rx ?? 0) <= 0.35 * Math.min(w, h) && w > 70 && h > 36 && (lum(o.fill) ?? 0) > 0.85 && val(o.fillOpacity ?? 1, t) > 0.9;
      el("rect", { x: val(o.x, t), y: val(o.y, t), width: w, height: h, rx: o.rx ?? 0, fill: card && lum(o.fill) > 0.97 ? "#FFFFFF" : fillOf(o, g), stroke: boxStroke(o.stroke, o.fill, card), "stroke-width": lineW(o.width, 4), "fill-opacity": val(o.fillOpacity ?? 1, t), filter: card ? "url(#mkcard)" : null }, g);
    },
    circle(o, t, g) {
      const r = val(o.r, t), solid = !o.grad && r >= 10 && (lum(o.fill) ?? 1) < 0.9;
      el("circle", { cx: val(o.x, t), cy: val(o.y, t), r, fill: solid ? shadeFill(o.fill, g) : fillOf(o, g), "fill-opacity": val(o.fillOpacity ?? 1, t), stroke: boxStroke(o.stroke, o.fill), "stroke-width": lineW(o.width, 4) }, g);
    },
    // Polyline; draw ∈ [0,1] is how much of the line is drawn (tracing).
    poly(o, t, g) {
      const pts = o.points;
      const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ") + (o.closed ? " Z" : "");
      const n = el("path", { d, fill: o.fill ?? "none", stroke: o.stroke ?? C.ink, "stroke-width": lineW(o.width, 5), "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": o.dash }, g);
      const p = o.draw === undefined ? 1 : val(o.draw, t);
      if (p < 1 && !o.dash) { const L = n.getTotalLength(); n.setAttribute("stroke-dasharray", `${L * p} ${L}`); }
    },
    arrow(o, t, g) {
      const x1 = val(o.x1, t), y1 = val(o.y1, t), x2 = val(o.x2, t), y2 = val(o.y2, t), c = o.stroke ?? C.ink, w = lineW(o.width, 4);
      const a = Math.atan2(y2 - y1, x2 - x1), s = S2() ? 12 : 14;
      // Style 2: the line ends behind the arrow tip, so the thick round cap does not blunt the sharp tip.
      const back = S2() ? s * 0.6 : 0;
      el("line", { x1, y1, x2: x2 - back * Math.cos(a), y2: y2 - back * Math.sin(a), stroke: c, "stroke-width": w, "stroke-linecap": "round" }, g);
      el("path", { d: `M${x2},${y2} L${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)} L${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)} Z`, fill: c }, g);
    },
    // Unit square grid: cols × rows, filled is how many squares are painted (row by row).
    grid(o, t, g) {
      const x = val(o.x, t), y = val(o.y, t), cs = o.cell, cols = Math.round(val(o.cols, t)), rows = Math.round(val(o.rows, t));
      const filled = Math.floor(val(o.filled ?? 0, t));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        el("rect", { x: x + c * cs, y: y + r * cs, width: cs, height: cs, fill: i < filled ? (o.fill ?? C.green) : "none", "fill-opacity": 0.85, stroke: o.line ?? C.grid, "stroke-width": 2 }, g);
      }
      if (o.highlightRow !== undefined && val(o.highlightRow, t) > 0) el("rect", { x, y, width: cols * cs, height: cs, fill: C.yellow, "fill-opacity": 0.45, stroke: C.yellow, "stroke-width": 5 }, g);
      if (o.highlightCol !== undefined && val(o.highlightCol, t) > 0) el("rect", { x, y, width: cs, height: rows * cs, fill: C.purple, "fill-opacity": 0.35, stroke: C.purple, "stroke-width": 5 }, g);
    },
    // Angle arc / pie slice: center (x, y), radius r, angles in degrees (0 = right, counterclockwise is positive).
    arc(o, t, g) {
      const x = val(o.x, t), y = val(o.y, t), r = val(o.r, t), a0 = val(o.a0, t), a1 = val(o.a1, t);
      const P = (a) => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
      const [sx, sy] = P(a0), [ex, ey] = P(a1), large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 0 : 1;
      const d = o.wedge ? `M${x},${y} L${sx},${sy} A${r},${r} 0 ${large} ${sweep} ${ex},${ey} Z` : `M${sx},${sy} A${r},${r} 0 ${large} ${sweep} ${ex},${ey}`;
      el("path", { d, fill: o.fill ?? "none", "fill-opacity": o.fillOpacity ?? 1, stroke: o.stroke ?? C.ink, "stroke-width": lineW(o.width, 4) }, g);
    },
    // Coordinate plane: screen box (x, y, w, h) and math range (xmin..xmax, ymin..ymax).
    // Curves come from `fn` (a JS expression, variable x: "Math.abs(x - 2) + 1") or `points` (math coordinates);
    // `curves: [{ fn, color, draw, show }]` and `dots: [{ x, y, color, label, show }]` go inside the plane.
    plane(o, t, g) {
      const { x, y, w, h, xmin, xmax, ymin, ymax } = o, step = o.step ?? 1;
      if (!(step > 0) || !(xmax > xmin) || !(ymax > ymin) || (xmax - xmin + ymax - ymin) / step > 4000) throw new Error(`plane: invalid axis (step ${step}, x ${xmin}..${xmax}, y ${ymin}..${ymax}); step must be positive and the bounds increasing`);
      const X = (v) => x + ((v - xmin) / (xmax - xmin)) * w, Y = (v) => y + h - ((v - ymin) / (ymax - ymin)) * h;
      for (let v = Math.ceil(xmin / step) * step; v <= xmax + 1e-9; v += step) el("line", { x1: X(v), y1: y, x2: X(v), y2: y + h, stroke: C.grid, "stroke-width": 1.5 }, g);
      for (let v = Math.ceil(ymin / step) * step; v <= ymax + 1e-9; v += step) el("line", { x1: x, y1: Y(v), x2: x + w, y2: Y(v), stroke: C.grid, "stroke-width": 1.5 }, g);
      if (ymin <= 0 && ymax >= 0) el("line", { x1: x, y1: Y(0), x2: x + w, y2: Y(0), stroke: C.ink, "stroke-width": 3 }, g);
      if (xmin <= 0 && xmax >= 0) el("line", { x1: X(0), y1: y, x2: X(0), y2: y + h, stroke: C.ink, "stroke-width": 3 }, g);
      if (o.ticks !== false) {
        for (let v = Math.ceil(xmin / step) * step; v <= xmax + 1e-9; v += step) if (Math.abs(v) > 1e-9 && ymin <= 0 && ymax >= 0) { const n = el("text", { x: X(v), y: Y(0) + 20, "font-size": o.tickSize ?? 16, fill: C.soft, "text-anchor": "middle" }, g); n.textContent = String(+v.toFixed(2)).replace("-", "−"); }
        for (let v = Math.ceil(ymin / step) * step; v <= ymax + 1e-9; v += step) if (Math.abs(v) > 1e-9 && xmin <= 0 && xmax >= 0) { const n = el("text", { x: X(0) - 10, y: Y(v) + 5, "font-size": o.tickSize ?? 16, fill: C.soft, "text-anchor": "end" }, g); n.textContent = String(+v.toFixed(2)).replace("-", "−"); }
      }
      const clip = `clip${Math.round(x)}${Math.round(y)}`;
      const defs = el("defs", {}, g); const cp = el("clipPath", { id: clip }, defs); el("rect", { x, y, width: w, height: h }, cp);
      for (const c of o.curves ?? []) {
        const [s0, s1] = c.show ?? [-1, 1e9]; if (t < s0 || t > s1) continue;
        const f = new Function("x", `return (${c.fn});`);
        const pts = []; for (let i = 0; i <= 400; i++) { const v = xmin + ((xmax - xmin) * i) / 400; const yy = f(v); if (Number.isFinite(yy)) pts.push([X(v), Y(yy)]); }
        const n = el("path", { d: pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" "), fill: "none", stroke: c.color ?? C.teal, "stroke-width": c.width ?? 5, "stroke-dasharray": c.dash, "clip-path": `url(#${clip})`, "stroke-linecap": "round" }, g);
        const p = c.draw === undefined ? 1 : val(c.draw, t); if (p < 1 && !c.dash) { const L = n.getTotalLength(); n.setAttribute("stroke-dasharray", `${L * p} ${L}`); }
      }
      for (const d of o.dots ?? []) {
        const [s0, s1] = d.show ?? [-1, 1e9]; if (t < s0 || t > s1) continue;
        el("circle", { cx: X(d.x), cy: Y(d.y), r: d.r ?? 8, fill: d.color ?? C.red, stroke: "#fff", "stroke-width": 2 }, g);
        if (d.label) { const n = el("text", { x: X(d.x) + (d.dx ?? 12), y: Y(d.y) + (d.dy ?? -14), "font-size": d.size ?? 22, "font-weight": 700, fill: d.color ?? C.red }, g); n.textContent = d.label; }
      }
    },
    // Number line: screen (x, y, w), range min..max, ticks every step; marks: [{ v, label, color, show }].
    numberline(o, t, g) {
      const { x, y, w, min, max } = o, step = o.step ?? 1, X = (v) => x + ((v - min) / (max - min)) * w;
      if (!(step > 0) || !(max > min) || (max - min) / step > 4000) throw new Error(`numberline: invalid axis (step ${step}, ${min}..${max}); step must be positive and the bounds increasing`);
      el("line", { x1: x - 10, y1: y, x2: x + w + 10, y2: y, stroke: C.ink, "stroke-width": 4 }, g);
      for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
        el("line", { x1: X(v), y1: y - 10, x2: X(v), y2: y + 10, stroke: C.ink, "stroke-width": 3 }, g);
        const n = el("text", { x: X(v), y: y + 34, "font-size": 22, fill: C.soft, "text-anchor": "middle" }, g); n.textContent = String(+v.toFixed(3)).replace("-", "−");
      }
      for (const m of o.marks ?? []) {
        const [s0, s1] = m.show ?? [-1, 1e9]; if (t < s0 || t > s1) continue;
        el("circle", { cx: X(m.v), cy: y, r: 9, fill: m.color ?? C.red, stroke: "#fff", "stroke-width": 2 }, g);
        if (m.label) { const n = el("text", { x: X(m.v), y: y - 26, "font-size": m.size ?? 24, "font-weight": 700, fill: m.color ?? C.red, "text-anchor": "middle" }, g); n.textContent = m.label; }
      }
    },
    // Image (a Codex drawing or a still image): href is converted to a data URI at render time.
    // It must contain no text; put labels on top with text/chip. scale/x/y can take keyframes (zooming).
    image(o, t, g) {
      const w = val(o.w, t), h = val(o.h, t);
      let clip = null;
      if (o.clip) { const id = `mkc${gradN++}`, cp = el("clipPath", { id }, el("defs", {}, g)); el("circle", { cx: o.clip.cx, cy: o.clip.cy, r: o.clip.r }, cp); clip = `url(#${id})`; }
      el("image", { href: o.href, x: val(o.x, t), y: val(o.y, t), width: w, height: h, preserveAspectRatio: o.fit ?? "xMidYMid meet", "clip-path": clip }, g);
    },

    // ── Visualizing while narrating (6 November 2026) ────────────────────────────────────────
    // Handwritten note: revealed left to right over `write: [t0, duration]`; if pen: true, a pen follows
    // the tip. The typeface is handwriting (Kalam), including Turkish letters.
    write(o, t, g) {
      const size = val(o.size ?? 34, t), x = val(o.x, t), y = val(o.y, t);
      const [w0, wd] = o.write ?? [-1, 0.001];
      const p = Math.max(0, Math.min(1, (t - w0) / wd));
      const lines = String(val(o.text, t)).split("\n");
      const id = `wr${Math.round(x)}_${Math.round(y)}_${Math.round(w0 * 100)}`;
      const defs = el("defs", {}, g), cp = el("clipPath", { id }, defs);
      const txt = el("text", { x, y, "font-size": size, "font-weight": o.weight ?? 700, fill: o.color ?? C.ink, "text-anchor": o.anchor ?? "start", "dominant-baseline": "middle", "font-family": o.font ?? "MKHand", "clip-path": p < 1 ? `url(#${id})` : null, transform: o.tilt ? `rotate(${o.tilt} ${x} ${y})` : null }, g);
      lines.forEach((line, i) => { const ts = el("tspan", { x, dy: i ? size * 1.15 : 0 }, txt); ts.textContent = line; });
      if (p < 1) {
        const b = txt.getBBox(), lh = b.height / lines.length;
        // Reveal line by line: advance along the total length.
        const total = lines.length, f = p * total, full = Math.floor(f), part = f - full;
        for (let i = 0; i < total; i++) {
          const wfrac = i < full ? 1 : i === full ? part : 0;
          el("rect", { x: b.x - 4, y: b.y + i * lh - 4, width: (b.width + 8) * wfrac, height: lh + 8 }, cp);
        }
        if (o.pen !== false && p > 0) {
          const i = Math.min(full, total - 1), px = b.x + b.width * (i === full ? part : 1), py = b.y + i * lh + lh * 0.75;
          pen(g, px, py, t);
        }
      }
    },
    // Counter: from → to, counts smoothly between [t0, t1]; format: decimals, prefix, suffix.
    counter(o, t, g) {
      const [t0, t1] = o.count ?? [0, 1];
      const k = ease(Math.max(0, Math.min(1, (t - t0) / Math.max(0.01, t1 - t0))));
      const v = o.from + (o.to - o.from) * k, d = o.decimals ?? 0;
      const [ip, fp] = v.toFixed(d).split("."), s = ip.replace(/\B(?=(\d{3})+(?!\d))/g, o.plain ? "" : NUM[0]) + (fp ? NUM[1] + fp : "");
      const n = el("text", { x: val(o.x, t), y: val(o.y, t), "font-size": val(o.size ?? 40, t), "font-weight": o.weight ?? 800, fill: o.color ?? C.ink, "text-anchor": o.anchor ?? "middle", "dominant-baseline": "middle", "font-family": o.font ?? null }, g);
      n.textContent = `${o.prefix ?? ""}${s}${o.suffix ?? ""}`;
    },
    // Free-form SVG path (d), can be drawn in; fill/stroke.
    path(o, t, g) {
      const n = el("path", { d: val(o.d, t), fill: fillOf(o, g), "fill-opacity": val(o.fillOpacity ?? 1, t), stroke: o.stroke ?? C.ink, "stroke-width": lineW(o.width, 5), "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": o.dash }, g);
      const p = o.draw === undefined ? 1 : val(o.draw, t);
      if (p < 1 && !o.dash) { const L = n.getTotalLength(); n.setAttribute("stroke-dasharray", `${L * p} ${L}`); }
    },
    // Smooth curve (Catmull–Rom), points without keyframes; drawn in with draw.
    curve(o, t, g) {
      const P = o.points; let d = `M${P[0][0]},${P[0][1]}`;
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2;
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
      }
      draw.path({ ...o, d }, t, g);
    },
    // Caption synced to audio: the current sentence chunk of the narration appears word by word; the words in the `keys`
    // list get the accent color. Works in lessons that have word timings (window.MK_WORDS).
    caption(o, t, g) {
      const W_ = window.MK_WORDS; if (!W_ || !W_.length) return;
      const maxWords = o.maxWords ?? 9;
      // Split the sentence into chunks: punctuation or the maxWords limit.
      if (!window.__mkChunks) {
        const chunks = [], sents = []; let cur = [];
        W_.forEach((w, i) => { cur.push(i); if (/[.!?]["'”’)]*$/.test(w[0])) { sents.push(cur); cur = []; } });
        if (cur.length) sents.push(cur);
        for (const sn of sents) {
          if (sn.length <= maxWords) { chunks.push(sn); continue; }
          const parts = Math.ceil(sn.length / maxWords), target = sn.length / parts;
          let start = 0;
          for (let p = 1; p < parts; p++) {
            // the comma/semicolon closest to the target cut point (±3 words), otherwise the target itself
            const ideal = Math.round(target * p); let cut = ideal;
            for (let d = 0; d <= 3; d++) { if (/[,;:]$/.test(W_[sn[ideal - 1 + d]]?.[0] ?? "")) { cut = ideal + d; break; } if (/[,;:]$/.test(W_[sn[ideal - 1 - d]]?.[0] ?? "")) { cut = ideal - d; break; } }
            chunks.push(sn.slice(start, cut)); start = cut;
          }
          chunks.push(sn.slice(start));
        }
        window.__mkChunks = chunks.filter((c) => c.length);
      }
      const chunk = window.__mkChunks.find((c) => t >= W_[c[0]][1] - 0.15 && t < (W_[c[c.length - 1]][2] ?? W_[c[c.length - 1]][1]) + 0.35);
      if (!chunk) return;
      const keys = (o.keys ?? []).map((k) => k.toLocaleLowerCase("tr"));
      const size = o.size ?? 34, y = o.y ?? 660, x = o.x ?? 640;
      const txt = el("text", { x, y, "font-size": size, "font-weight": 800, "text-anchor": "middle", "dominant-baseline": "middle", fill: o.color ?? C.ink, "font-family": o.font ?? null }, g);
      for (const i of chunk) {
        const [w, s] = W_[i]; const shown = t >= s - 0.05;
        const plain = w.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]/gu, "");
        const ts = el("tspan", { fill: keys.some((k) => plain.startsWith(k)) ? (o.accent ?? C.red) : null, "fill-opacity": shown ? 1 : 0.18 }, txt);
        ts.textContent = w + " ";
      }
    },
    // Pictogram (8 November 2026): Phosphor icon set (MIT); render.mjs embeds the ones named in the scene
    // into window.MK_ICONS. { name, x, y (center), size, color, weight: "fill"|"duotone"|"regular",
    // badge: true → light-colored circle background }. Replaces hand-made circle-person/house/animal drawings.
    icon(o, t, g) {
      const size = val(o.size ?? 96, t), x = val(o.x, t), y = val(o.y, t), color = o.color ?? C.ink;
      const key = `${o.name}:${o.weight ?? "fill"}`, body = (window.MK_ICONS ?? {})[key];
      if (o.badge !== false) el("circle", { cx: x, cy: y, r: size * 0.62, fill: o.badgeFill ?? mix(color, "#FFFFFF", 0.84), filter: S2() ? "url(#mkchip)" : null }, g);
      if (!body) { el("text", { x, y, "font-size": 18, fill: C.red, "text-anchor": "middle" }, g).textContent = `?${o.name}`; return; }
      const s = (o.badge !== false ? size * 0.72 : size) / 256;
      const ig = el("g", { transform: `translate(${x - 128 * s} ${y - 128 * s}) scale(${s})`, fill: color, color }, g);
      ig.innerHTML = body;
    },
    // ── Real photo layer (30 November 2026) ──────────────────────────────────────────────────
    // Owner: "drawn objects still look like a child's drawing". The object itself is a photo; motion, measurements,
    // arrows and labels sit on top of the photo. Images are public domain, CC0 or CC BY only; the credit is on screen.
    // The <image> node is built once per element and reattached on every frame (so it is not decoded again and the frame is not left blank).
    // photo: full screen, fills the frame; from/to = [focusX, focusY (0–1), zoom ≥ 1], pans over the show window.
    // scrim: "left" | "right" | "bottom" | "full" (text backdrop), dim: 0–1 extra darkening, credit: credit line.
    photo(o, t, g) { coverImage(o, t, g, 0, 0, W, H); scrim(o, g); credit(o, g); },
    // frame: rounded-corner photo card with a shadow { x, y, w, h, rx } + the same from/to as photo.
    frame(o, t, g) {
      const x = val(o.x, t), y = val(o.y, t), w = val(o.w, t), h = val(o.h, t), rx = o.rx ?? 18;
      const id = `mkf${gradN++}`, cp = el("clipPath", { id }, el("defs", {}, g));
      el("rect", { x, y, width: w, height: h, rx }, cp);
      el("rect", { x, y, width: w, height: h, rx, fill: "#000", filter: "url(#mkshadow)" }, g);
      coverImage(o, t, el("g", { "clip-path": `url(#${id})` }, g), x, y, w, h);
      el("rect", { x, y, width: w, height: h, rx, fill: "none", stroke: o.stroke ?? "#FFFFFF", "stroke-opacity": 0.85, "stroke-width": o.width ?? 3 }, g);
      if (o.label) { const n = el("text", { x: x + w / 2, y: y + h + 32, "font-size": 26, "font-weight": 700, fill: "#fff", "text-anchor": "middle", "dominant-baseline": "middle" }, g); n.textContent = o.label; }
      credit(o, g);
    },
    // disc: a round object in a photo (planet, coin) or a round crop. src circle: sx, sy, sr (as a ratio of the image width).
    // { x, y, r, spin (degrees, dyn/keyframe), glow: color, light: angle → night-side shadow, ring: color }
    disc(o, t, g) {
      const x = val(o.x, t), y = val(o.y, t), r = val(o.r, t), [iw, ih] = o.size, sr = o.sr ?? 0.5, sx = o.sx ?? 0.5, sy = o.sy ?? 0.5;
      const s = r / (sr * iw), id = `mkd${gradN++}`, defs = el("defs", {}, g);
      if (o.halo) { const gr = el("radialGradient", { id: id + "h" }, defs); el("stop", { offset: 0.5, "stop-color": o.halo, "stop-opacity": 0.55 }, gr); el("stop", { offset: 1, "stop-color": o.halo, "stop-opacity": 0 }, gr); el("circle", { cx: x, cy: y, r: r * 1.7, fill: `url(#${id}h)` }, g); }
      const cp = el("clipPath", { id }, defs); el("circle", { cx: x, cy: y, r }, cp);
      const inner = el("g", { transform: `rotate(${val(o.spin ?? 0, t)} ${x} ${y})` }, el("g", { "clip-path": `url(#${id})` }, g));
      const n = imageNode(o); n.setAttribute("x", x - sx * iw * s); n.setAttribute("y", y - sy * ih * s); n.setAttribute("width", iw * s); n.setAttribute("height", ih * s); inner.appendChild(n);
      if (o.light !== undefined) {
        const a = (val(o.light, t) * Math.PI) / 180, gr = el("linearGradient", { id: id + "l", gradientUnits: "userSpaceOnUse", x1: x + r * Math.cos(a), y1: y - r * Math.sin(a), x2: x - r * Math.cos(a), y2: y + r * Math.sin(a) }, defs);
        el("stop", { offset: 0.45, "stop-color": "#000", "stop-opacity": 0 }, gr); el("stop", { offset: 0.7, "stop-color": "#000", "stop-opacity": 0.78 }, gr);
        el("circle", { cx: x, cy: y, r: r + 0.5, fill: `url(#${id}l)` }, g);
      }
      if (o.ring) el("circle", { cx: x, cy: y, r, fill: "none", stroke: o.ring, "stroke-width": o.width ?? 4 }, g);
      credit(o, g);
    },
    // pin: a marker pointing at a spot on a photo: dot + thin line + glass label. { x, y, lx, ly, text } or { on: the image's id, u, v (0–1), lx, ly, text }: moves together with the photo. (tx/ty are the element translation, do not use them)
    pin(o, t, g) {
      const [x, y] = o.on ? pointOn(o.on, o.u, o.v, t) : [val(o.x, t), val(o.y, t)], tx = val(o.lx, t), ty = val(o.ly, t), c = o.color ?? TH.pin ?? "#FFC94A", size = o.size ?? 28;
      const p = ease(Math.max(0, Math.min(1, (t - (o.show?.[0] ?? 0)) / 0.7)));
      el("circle", { cx: x, cy: y, r: 8 + 10 * ((t * 0.7) % 1), fill: "none", stroke: c, "stroke-width": 2, opacity: 1 - ((t * 0.7) % 1) }, g);
      el("circle", { cx: x, cy: y, r: 6, fill: c }, g);
      el("line", { x1: x, y1: y, x2: x + (tx - x) * p, y2: y + (ty - y) * p, stroke: c, "stroke-width": 2.5 }, g);
      if (p > 0.6) glass(o.text, tx, ty, size, g, (p - 0.6) / 0.4);
    },
    // glass: dark semi-transparent label (text over a photo). { x, y (center), text, size, color }
    glass(o, t, g) { glass(val(o.text, t), val(o.x, t), val(o.y, t), o.size ?? 32, g, 1, o.color, o.accent); },
    stars(o, t, g) {
      const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
      for (let i = 0; i < (o.n ?? 160); i++) el("circle", { cx: rnd(i, 1) * W, cy: rnd(i, 2) * H, r: 0.5 + rnd(i, 3) * 1.3, fill: "#fff", opacity: (0.25 + 0.55 * rnd(i, 4)) * (0.8 + 0.2 * Math.sin(t * 1.5 + i)) }, g);
    },
    cross(o, t, g) { // strikethrough (wrong) mark
      const x = val(o.x, t), y = val(o.y, t), w = o.w;
      el("line", { x1: x, y1: y, x2: x + w * val(o.draw ?? 1, t), y2: y, stroke: C.red, "stroke-width": S2() ? 4.5 : 6, "stroke-linecap": "round" }, g);
    },
  };

  // Camera (optional): window.MK_CAMERA = { x: [[t, v]…], y: …, z: … }. The point (x, y) in the scene world
  // comes to the center of the screen, z is the zoom. hud: true elements are not affected by the camera.
  // Horizontal motion blur is added while the camera pans fast. window.MK_SKETCH: hand-drawn jitter.
  const cam = (t) => { const c = window.MK_CAMERA; return c ? { x: val(c.x ?? W / 2, t, c.dur ?? 1.2), y: val(c.y ?? H / 2, t, c.dur ?? 1.2), z: val(c.z ?? 1, t, c.dur ?? 1.2) } : null; };
  window.__mkCam = cam;
  window.renderAt = (t) => {
    const svg = document.getElementById("stage");
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    if (S2() && !window.MK_BG) {
      // Instead of flat beige, a very slight vertical gradient + soft darkening at the edges.
      const lg = el("linearGradient", { id: "mkbg", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el("stop", { offset: 0, "stop-color": "#FBF8F2" }, lg); el("stop", { offset: 1, "stop-color": "#F1EBDD" }, lg);
      const rg = el("radialGradient", { id: "mkvig", cx: 0.5, cy: 0.45, r: 0.75 }, defs);
      el("stop", { offset: 0.6, "stop-color": "#000", "stop-opacity": 0 }, rg); el("stop", { offset: 1, "stop-color": "#5A4A2A", "stop-opacity": 0.07 }, rg);
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#mkbg)" }, svg);
      el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#mkvig)" }, svg);
    } else el("rect", { x: 0, y: 0, width: W, height: H, fill: window.MK_BG ?? C.bg }, svg);
    if (S2()) {
      { const f = el("filter", { id: "mkcard", x: "-10%", y: "-15%", width: "120%", height: "140%" }, defs); el("feDropShadow", { dx: 0, dy: 5, stdDeviation: 7, "flood-color": "#3A2F1A", "flood-opacity": 0.10 }, f); }
      { const f = el("filter", { id: "mkchip", x: "-10%", y: "-30%", width: "120%", height: "170%" }, defs); el("feDropShadow", { dx: 0, dy: 2, stdDeviation: 2.5, "flood-color": "#000", "flood-opacity": 0.16 }, f); }
    }
    // fx.js hooks (1.2): view root, transition layers, enter/exit motions. In a scene that does not use them the DOM stays the same.
    const FX = window.MKFX, root = FX?.root(svg, defs, t) ?? svg;
    let world;
    const c = cam(t);
    MK.cam = c ? [`translate(${W / 2} ${H / 2}) scale(${c.z}) translate(${-c.x} ${-c.y})`, `translate(${c.x} ${c.y}) scale(${1 / c.z}) translate(${-W / 2} ${-H / 2})`] : null;
    if (!c) world = el("g", {}, root);
    else {
      const p = cam(Math.max(0, t - 1 / 30)), vx = Math.abs(c.x - p.x) * 30 * c.z, vy = Math.abs(c.y - p.y) * 30 * c.z;
      const blur = Math.min(18, vx / 260), blurY = Math.min(18, vy / 260);
      let filter = null;
      if (blur > 0.4 || blurY > 0.4) { const f = el("filter", { id: "mkblur", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs); el("feGaussianBlur", { stdDeviation: `${blur.toFixed(2)} ${blurY.toFixed(2)}` }, f); filter = "url(#mkblur)"; }
      world = el("g", { transform: `translate(${W / 2} ${H / 2}) scale(${c.z}) translate(${-c.x} ${-c.y})`, filter }, root);
    }
    if (window.MK_SKETCH) {
      const seed = Math.floor(t / 0.14) % 6, f = el("filter", { id: "mksketch", filterUnits: "userSpaceOnUse", x: -4000, y: -4000, width: 16000, height: 10000 }, defs);
      el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.035", numOctaves: 2, seed, result: "n" }, f);
      el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: window.MK_SKETCH === true ? 2.6 : window.MK_SKETCH, xChannelSelector: "R", yChannelSelector: "G" }, f);
    }
    // Glow (glow: true) and soft shadow (shadow: true) filters.
    { const f = el("filter", { id: "mkglow", x: "-30%", y: "-60%", width: "160%", height: "220%" }, defs); el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 5, result: "b0" }, f); const ct = el("feComponentTransfer", { in: "b0", result: "b" }, f); el("feFuncA", { type: "linear", slope: 0.55 }, ct); const m = el("feMerge", {}, f); el("feMergeNode", { in: "b" }, m); el("feMergeNode", { in: "SourceGraphic" }, m); }
    { const f = el("filter", { id: "mkshadow", x: "-20%", y: "-20%", width: "140%", height: "160%" }, defs); el("feDropShadow", { dx: 0, dy: 4, stdDeviation: 6, "flood-color": "#000", "flood-opacity": 0.55 }, f); }
    const hud = el("g", {}, root), tr = FX?.active(t) ?? null;
    for (const o of window.MK_SCENE) {
      // While a transition is running, elements of the ending scene go into layer "A" and those of the starting one into "B"; show windows are extended for the duration of the transition.
      const side = tr ? (o.__cutOut === tr ? "A" : o.__cutIn === tr ? "B" : null) : null;
      if (o.show && (t < o.show[0] || t > o.show[1]) && !side) continue;
      // dyn: a JS body that computes properties from time (e.g. "const a = …; return { d: … }"); t, val, C, ease are available.
      // dyn runs before opacity: once dyn set opacity to 0, the element was never computed again (1.1).
      // h: the element's own clock (holdFps). Fades, transitions and the camera keep the scene clock t.
      const h = heldTime(o, t);
      if (o.dyn) applyDyn(o, h);
      const op = FX?.opacity(o, t, side) ?? opacityAt(o, t);
      if (op <= 0.001) continue;
      const parent = side ? FX.layer(side, o.hud ? hud : world, !o.hud) : o.hud ? hud : world;
      const g = el("g", { opacity: op, transform: transformOf(o, h), filter: o.blur ? blurFilter(o.blur, defs) : o.glow ? "url(#mkglow)" : o.shadow ? "url(#mkshadow)" : window.MK_SKETCH && o.sketch !== false && !o.hud ? "url(#mksketch)" : null }, parent);
      draw[o.type](o, h, g);
      FX?.after(o, h, g, side);
    }
    FX?.finish(svg, defs, t, tr);
  };
  MK.draw = draw;
})();