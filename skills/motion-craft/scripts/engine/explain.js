// Explainer elements (2.6): how-it-works diagrams and developer content. Loaded after elements.js (whose helpers it uses) and
// before fx.js (whose scene check must already see these types). A scene that uses none of them draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, draw, mix } = MK, { id, shadow, textW, arrive, tnode, clamp, lerp, rnd, K, DISPLAY, E } = MK.story;

  // ── Flow diagram ──────────────────────────────────────────────────────────────────────────
  // flow: boxes joined by lines that draw themselves, with packets that travel along them. { nodes: [{ id, label, sub, icon, x, y,
  // w, h, shape: box/pill/circle/db, color, at }], edges: [{ from, to, at, dur, label, curve, dashed, color, arrow, packets: [t, …] or
  // [{ at, label, color }] }], active: [[t, "nodeId"], …] (the node being talked about; "" for none), size, at, step, speed, accent,
  // fill (node fill), color (text), soft }.
  const SHAPES = ["box", "pill", "circle", "db"];
  const qb = (a, c, b, s) => [(1 - s) ** 2 * a[0] + 2 * (1 - s) * s * c[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * (1 - s) * s * c[1] + s * s * b[1]];
  const qd = (a, c, b, s) => [2 * (1 - s) * (c[0] - a[0]) + 2 * s * (b[0] - c[0]), 2 * (1 - s) * (c[1] - a[1]) + 2 * s * (b[1] - c[1])];
  function flowGeom(o, g) {
    const size = o.size ?? 26 * K, nodes = {};
    (o.nodes ?? []).forEach((n, i) => {
      const label = String(val(n.label ?? "", 0)), sub = n.sub !== undefined ? String(val(n.sub, 1e9)) : "";
      const tw = Math.max(textW(g, label, { "font-size": size, "font-weight": 800 }), sub ? textW(g, sub, { "font-size": size * 0.68, "font-weight": 600 }) : 0);
      const shape = n.shape ?? "box", ic = n.icon ? size * 1.5 : 0;
      let w = n.w ?? Math.max(size * 5.2, tw + size * 1.8), h = n.h ?? size * 2.5 + (ic ? ic + size * 0.4 : 0) + (sub ? size * 0.95 : 0);
      if (shape === "circle") w = h = Math.max(w, h);
      if (shape === "db") h += size * 0.6;
      nodes[n.id ?? `n${i}`] = { ...n, i, w, h, shape, ic };
    });
    return { size, nodes };
  }
  // Where a line leaving the node towards `to` crosses its outline (plus a small gap).
  function edgePoint(n, x, y, to, gap) {
    const dx = to[0] - x, dy = to[1] - y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const r = n.shape === "circle" ? n.w / 2 : Math.min(Math.abs(ux) > 1e-6 ? n.w / 2 / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? n.h / 2 / Math.abs(uy) : 1e9);
    return [x + ux * (r + gap), y + uy * (r + gap)];
  }
  draw.flow = (o, t, g) => {
    const G = (o.__flow ??= flowGeom(o, g)), { size, nodes } = G, t0 = o.show?.[0] ?? 0;
    const accent = o.accent ?? C.accent ?? C.teal, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, fill = o.fill ?? C.paper ?? "#FFFFFF", speed = o.speed ?? 0.9;
    const nodeAt = (n) => n.at ?? (o.at ?? t0 + 0.2) + n.i * (o.step ?? 0.15);
    const pos = (n) => [val(n.x, t), val(n.y, t)];
    const active = o.active !== undefined ? String(val(o.active, t) ?? "") : "";
    const activeSince = (() => { if (!Array.isArray(o.active)) return t0; let s = t0, prev; for (const [k, v] of o.active) { if (t < k) break; if (v !== prev) s = k; prev = v; } return s; })();
    // Edges first, so nodes sit on top of their ends.
    const arrivals = {};
    const lines = el("g", {}, g), packets = el("g", { "data-mk-layer": "flow" }, g);
    (o.edges ?? []).forEach((e, ei) => {
      const A = nodes[e.from], B = nodes[e.to]; if (!A || !B) return;
      const pa = pos(A), pb = pos(B), mid = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2], L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1;
      const ctrl = [mid[0] - ((pb[1] - pa[1]) / L) * (e.curve ?? 0) * L, mid[1] + ((pb[0] - pa[0]) / L) * (e.curve ?? 0) * L];
      const gap = 6 * K, a = edgePoint(A, pa[0], pa[1], ctrl, gap), b = edgePoint(B, pb[0], pb[1], ctrl, gap + (e.arrow === false ? 0 : 4 * K));
      const at = e.at ?? Math.max(nodeAt(A), nodeAt(B)) + 0.3, k = E.outCubic(clamp((t - at) / (e.dur ?? 0.5))), col = e.color ?? soft, lw = Math.max(3, size * 0.12);
      if (k > 0) {
        const N = 32, n = k * N, pts = [];
        for (let j = 0; j <= Math.floor(n); j++) pts.push(qb(a, ctrl, b, j / N));
        if (n % 1 > 1e-3) pts.push(qb(a, ctrl, b, n / N));
        el("path", { d: pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "), fill: "none", stroke: col, "stroke-width": lw, "stroke-linecap": "round", "stroke-dasharray": e.dashed ? `${lw * 2.2} ${lw * 2.4}` : null }, lines);
        if (e.arrow !== false && k > 0.85) {
          const d = qd(a, ctrl, b, 1), ang = Math.atan2(d[1], d[0]), s = size * 0.42 * clamp((k - 0.85) / 0.15);
          el("path", { d: `M${b[0]},${b[1]} L${b[0] - s * Math.cos(ang - 0.45)},${b[1] - s * Math.sin(ang - 0.45)} L${b[0] - s * Math.cos(ang + 0.45)},${b[1] - s * Math.sin(ang + 0.45)} Z`, fill: col, stroke: col, "stroke-width": lw * 0.5, "stroke-linejoin": "round" }, lines);
        }
        if (e.label && k > 0.6) {
          const p = qb(a, ctrl, b, 0.5), dd = qd(a, ctrl, b, 0.5), dl = Math.hypot(dd[0], dd[1]) || 1, off = (e.labelSide ?? 1) * size * 0.75, lx = p[0] - (dd[1] / dl) * off, ly = p[1] + (dd[0] / dl) * off, fs = size * 0.62;
          const lw2 = textW(g, e.label, { "font-size": fs, "font-weight": 700 }) + fs, lo = clamp((k - 0.6) / 0.4);
          const lg = el("g", { opacity: lo.toFixed(3) }, lines);
          el("rect", { x: lx - lw2 / 2, y: ly - fs * 0.8, width: lw2, height: fs * 1.6, rx: fs * 0.8, fill: o.labelFill ?? mix(C.bg, "#FFFFFF", 0.3), "fill-opacity": 0.92 }, lg);
          tnode({ x: lx, y: ly, "font-size": fs, "font-weight": 700, fill: soft, "text-anchor": "middle", "dominant-baseline": "central" }, e.label, lg);
        }
      }
      // Packets: a dot (and an optional tag) that travels from the start to the end of the line; the target pulses on arrival.
      for (const p0 of e.packets ?? []) {
        const P = typeof p0 === "number" ? { at: p0 } : p0, dur = P.dur ?? speed, end = P.at + dur;
        (arrivals[e.to] ??= []).push(end);
        if (t < P.at || t > end + 0.05) continue;
        const q = E.inOutCubic(clamp((t - P.at) / dur)), pc = P.color ?? e.packetColor ?? accent, r = size * 0.26;
        for (let j = 3; j >= 1; j--) { const qq = E.inOutCubic(clamp((t - P.at - j * 0.035) / dur)); if (qq <= 0) continue; const tp = qb(a, ctrl, b, qq); el("circle", { cx: tp[0], cy: tp[1], r: r * (1 - j * 0.18), fill: pc, opacity: (0.4 - j * 0.1).toFixed(3) }, packets); }
        const pp = qb(a, ctrl, b, q);
        el("circle", { cx: pp[0], cy: pp[1], r: r * 1.9, fill: pc, opacity: 0.18 }, packets);
        el("circle", { cx: pp[0], cy: pp[1], r, fill: pc, stroke: "#FFFFFF", "stroke-width": r * 0.3 }, packets);
        if (P.label) {
          const fs = size * 0.56, tw = textW(g, P.label, { "font-size": fs, "font-weight": 800 }) + fs * 1.1, ty = pp[1] - r - fs * 1.1;
          el("rect", { x: pp[0] - tw / 2, y: ty - fs * 0.75, width: tw, height: fs * 1.5, rx: fs * 0.75, fill: pc }, packets);
          tnode({ x: pp[0], y: ty, "font-size": fs, "font-weight": 800, fill: "#FFFFFF", "text-anchor": "middle", "dominant-baseline": "central" }, P.label, packets);
        }
      }
    });
    // Nodes.
    for (const key of Object.keys(nodes)) {
      const n = nodes[key], at = nodeAt(n), k = arrive(t, at, 0.55); if (k <= 0.01) continue;
      const [x, y] = pos(n), col = n.color ?? accent, on = active === key, ka = on ? E.outCubic(clamp((t - activeSince) / 0.3)) : 0;
      const hit = (arrivals[key] ?? []).map((e) => t - e).filter((q) => q >= 0 && q < 0.6).sort((p, q) => p - q)[0];
      const sc = (0.6 + 0.4 * k) * (1 + 0.04 * ka) * (hit !== undefined ? 1 + 0.05 * Math.sin(Math.PI * hit / 0.6) : 1);
      const ng = el("g", { transform: `translate(${x} ${y}) scale(${sc.toFixed(4)}) translate(${-x} ${-y})`, opacity: clamp(k * 2).toFixed(3) }, g);
      const w = n.w, h = n.h, rx = n.shape === "pill" ? h / 2 : n.shape === "circle" ? w / 2 : size * 0.45, bg = on ? mix(col, fill, 0.86) : n.fill ?? fill;
      const stroke = on ? col : mix(soft, fill, 0.55), sw = on ? Math.max(3, size * 0.12) : Math.max(1.5, size * 0.06);
      if (hit !== undefined) { const q = hit / 0.6, grow = size * 0.9 * E.outCubic(q); el("rect", { x: x - w / 2 - grow, y: y - h / 2 - grow, width: w + 2 * grow, height: h + 2 * grow, rx: rx + grow, fill: "none", stroke: col, "stroke-width": size * 0.12 * (1 - q), opacity: (0.7 * (1 - q)).toFixed(3) }, ng); }
      if (n.shape === "db") {
        const ry = size * 0.45, top = y - h / 2 + ry, bot = y + h / 2 - ry;
        el("path", { d: `M${x - w / 2},${top} A${w / 2},${ry} 0 0 1 ${x + w / 2},${top} V${bot} A${w / 2},${ry} 0 0 1 ${x - w / 2},${bot} Z`, fill: bg, stroke, "stroke-width": sw, filter: shadow(ng, 8 * K, 12 * K, 0.16) }, ng);
        el("path", { d: `M${x - w / 2},${top} A${w / 2},${ry} 0 0 0 ${x + w / 2},${top}`, fill: "none", stroke, "stroke-width": sw }, ng);
      } else el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx, fill: bg, stroke, "stroke-width": sw, filter: shadow(ng, 8 * K, 12 * K, 0.16) }, ng);
      const label = String(val(n.label ?? "", t)), sub = n.sub !== undefined ? String(val(n.sub, t)) : "", grp = id("mkfn");
      const blockH = (n.ic ? n.ic + size * 0.4 : 0) + size + (sub ? size * 0.95 : 0), y0 = y - blockH / 2 + (n.shape === "db" ? size * 0.3 : 0);
      if (n.ic) {
        const body = (window.MK_ICONS ?? {})[`${n.icon}:bold`];
        if (body) { const s = n.ic / 256, ig = el("g", { transform: `translate(${x - n.ic / 2} ${y0}) scale(${s})`, fill: col, color: col }, ng); ig.innerHTML = body; }
      }
      const ly = y0 + (n.ic ? n.ic + size * 0.4 : 0) + size / 2;
      tnode({ x, y: ly, "font-size": size, "font-weight": 800, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, label, ng);
      if (sub) tnode({ x, y: ly + size * 0.95, "font-size": size * 0.68, "font-weight": 600, fill: soft, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, sub, ng);
    }
  };

  // ── Bar chart race ────────────────────────────────────────────────────────────────────────
  // race: horizontal bars whose values move through a sequence of periods (years) while the bars re-sort themselves. { series:
  // [{ label, values: [v0, v1, …], color }], keys: ["2000", "2005", …] (the period names, one per value), times: [t0, t1, …] or
  // at + i × step, top (bars shown), x, y, w, h, size, prefix, suffix, decimals, swap (seconds a rank change takes), period
  // ({ x, y, size } of the big period label, or false), grid, max (a fixed scale instead of following the leader) }.
  const PAL = () => [C.teal, C.yellow, C.red, C.purple, C.green, C.blue ?? "#4C7DFF", C.orange ?? "#FF8A3D", C.pink ?? "#E85D9A", "#8D6E63", "#2BB3D9", "#7A8B99", "#B5C334"];
  function raceAt(o, t) {
    const times = o.__times, n = times.length, grow = E.outCubic(clamp((t - times[0] + 0.8) / 0.8));
    let k = 0; while (k < n - 1 && t >= times[k + 1]) k++;
    const f = k >= n - 1 ? 0 : clamp((t - times[k]) / (times[k + 1] - times[k]));
    const raw = o.series.map((s) => lerp(s.values[k], s.values[Math.min(k + 1, n - 1)], f)), vals = raw.map((v) => v * grow);
    // Ranks come from the values themselves, not the grown bars, so the opening grow does not reshuffle the order.
    const rank = new Array(raw.length); raw.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i], r) => { rank[i] = r; });
    return { vals, rank, k, f };
  }
  draw.race = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, nk = o.keys?.length ?? o.series[0].values.length;
    o.__times ??= o.times ?? Array.from({ length: nk }, (_, i) => (o.at ?? t0 + 0.8) + i * (o.step ?? 1.5));
    const x = o.x ?? W * 0.2, y = o.y ?? H * 0.16, w = o.w ?? W * 0.66, h = o.h ?? H * 0.7, top = Math.min(o.top ?? 8, o.series.length);
    const band = h / top, th = band * (1 - (o.gap ?? 0.22)), size = o.size ?? Math.min(30 * K, th * 0.5), ink = o.color ?? C.ink, soft = o.soft ?? C.soft, grp = id("mkrc");
    const fmt = (v) => `${o.prefix ?? ""}${((p) => p[0].replace(/\B(?=(\d{3})+(?!\d))/g, MK.num[0]) + (p[1] ? MK.num[1] + p[1] : ""))(v.toFixed(o.decimals ?? 0).split("."))}${o.suffix ?? ""}`;
    const now = raceAt(o, t), swap = o.swap ?? 0.45, N = 16;
    // A rank change eases over `swap` seconds from the old place to the new one (found by looking back in time), so a pass glides
    // instead of jumping and the drawing stays a function of time.
    const back = Array.from({ length: N }, (_, j) => raceAt(o, t - (swap * (j + 1)) / N).rank);
    const smooth = o.series.map((_, i) => {
      let j = 0; while (j < N && back[j][i] === now.rank[i]) j++;
      if (j === N) return now.rank[i];
      const since = (swap * (j + 0.5)) / N;
      return lerp(back[j][i], now.rank[i], E.inOutCubic(clamp(since / swap)));
    });
    const lead = Math.max(...now.vals, 1e-9), max = o.max ?? lead * 1.12;
    // Grid: a few round steps of the current scale, fading as the scale moves past them.
    if (o.grid !== false) {
      const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw)), stepV = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw) ?? 10 * mag;
      for (let v = stepV; v < max; v += stepV) {
        const gx = x + (v / max) * w;
        el("line", { x1: gx, y1: y - size * 0.4, x2: gx, y2: y + h, stroke: soft, "stroke-opacity": 0.25, "stroke-width": 1.5 }, g);
        tnode({ x: gx, y: y - size * 0.9, "font-size": size * 0.62, "font-weight": 600, fill: soft, "text-anchor": "middle", "data-grp": grp }, fmt(v), g);
      }
    }
    const pal = PAL();
    o.series.forEach((s, i) => {
      const r = smooth[i]; if (r > top) return;
      const op = clamp(top - r), by = y + r * band + (band - th) / 2, v = now.vals[i], len = Math.max(0, (v / max) * w), col = s.color ?? pal[i % pal.length];
      const bg = el("g", { opacity: op.toFixed(3) }, g);
      el("rect", { x, y: by, width: len, height: th, rx: o.rx ?? 6, fill: col }, bg);
      tnode({ x: x - 14, y: by + th / 2, "font-size": size, "font-weight": 700, fill: ink, "text-anchor": "end", "dominant-baseline": "central", "data-grp": grp, "data-mk-layer": 1 }, s.label, bg);
      if (v > 0) tnode({ x: x + len + 12, y: by + th / 2, "font-size": size, "font-weight": 800, fill: col, "dominant-baseline": "central", "data-grp": grp, "data-mk-layer": 1 }, fmt(v), bg);
    });
    // The period label: the current key, big and soft, in the lower right of the chart.
    if (o.period !== false && o.keys) {
      const P = o.period ?? {}, ps = P.size ?? size * 3.2, key = o.keys[now.f > 0.5 ? Math.min(now.k + 1, nk - 1) : now.k];
      const num = o.keys.every((k) => /^-?\d+(\.\d+)?$/.test(String(k)));
      const label = num ? String(Math.round(lerp(Number(o.keys[now.k]), Number(o.keys[Math.min(now.k + 1, nk - 1)]), now.f))) : String(key);
      tnode({ x: P.x ?? x + w, y: P.y ?? y + h - ps * 0.15, "font-size": ps, "font-weight": 800, fill: P.color ?? soft, "fill-opacity": P.opacity ?? 0.55, "text-anchor": "end", "font-variant-numeric": "tabular-nums" }, label, g);
    }
  };

  // ── Code block ────────────────────────────────────────────────────────────────────────────
  // code: a code window with syntax colors. { code: "…" or [[t, "…"], …] (each new version morphs from the one before: tokens
  // that stay slide to their new place, removed ones fade out, new ones fade in), lang: js/ts/py/sh/json/css/html/plain, x, y
  // (top left), w, h, size, title, chrome, lineNumbers, highlight: [[t, [first, last]], …] (1-based lines; others dim), typing
  // (characters per second for the first version, or true), dur (a morph's length), light, font, fill, rx, shadow }.
  const LANGS = ["js", "ts", "py", "sh", "json", "css", "html", "plain"];
  const KW = {
    js: "const let var function return if else for while do break continue new class extends import from export default async await try catch finally throw typeof instanceof in of this null undefined true false switch case yield static get set",
    py: "def return if elif else for while break continue class import from as with try except finally raise lambda yield None True False and or not in is pass async await global nonlocal self print",
    sh: "if then else elif fi for while do done case esac function in echo export cd sudo npm npx git node brew curl",
    css: "important", json: "true false null", html: "", plain: "",
  };
  KW.ts = KW.js + " type interface enum implements readonly private public protected as keyof never unknown any string number boolean void";
  const PALETTE = {
    dark: { fill: "#12161F", bar: "#1B2130", plain: "#E4E7EE", kw: "#FF7AB2", str: "#A5E07A", num: "#FFB46A", com: "#6C7488", fn: "#78C2FF", type: "#FFD86E", punct: "#9EA7BA", gutter: "#4D556A", band: "rgba(120,194,255,0.13)" },
    light: { fill: "#FBFBFD", bar: "#EEF0F4", plain: "#1F2430", kw: "#C2187A", str: "#2E7D32", num: "#B85C00", com: "#8A90A0", fn: "#1565C0", type: "#8A6400", punct: "#5A6275", gutter: "#B4B9C6", band: "rgba(21,101,192,0.09)" },
  };
  function tokenize(src, lang) {
    const kw = new Set((KW[lang] ?? "").split(" ").filter(Boolean)), out = [];
    const com = lang === "py" || lang === "sh" ? /^#.*/ : lang === "html" ? /^<!--.*?(-->|$)/ : lang === "plain" || lang === "json" ? null : /^(\/\/.*|\/\*.*?(\*\/|$))/;
    String(src).replace(/\t/g, "  ").split("\n").forEach((line, ln) => {
      let c = 0;
      while (c < line.length) {
        const rest = line.slice(c); let m, kind;
        if (/^\s/.test(rest)) { c++; continue; }
        if (lang === "plain") { m = rest.match(/^\S+/); kind = "plain"; }
        else if (com && (m = rest.match(com))) kind = "com";
        else if ((m = rest.match(/^("(\\.|[^"\\])*"?|'(\\.|[^'\\])*'?|`(\\.|[^`\\])*`?)/))) kind = lang === "json" && /^\s*:/.test(line.slice(c + m[0].length)) ? "fn" : "str";
        else if ((m = rest.match(/^\d[\d_]*(\.\d+)?([eE][+-]?\d+)?[a-z%]*/))) kind = "num";
        else if ((m = rest.match(/^[A-Za-z_$][\w$-]*/)) && (lang === "css" || lang === "html" || !m[0].includes("-"))) {
          const w = m[0], next = line.slice(c + w.length);
          kind = kw.has(w) ? "kw" : /^\s*\(/.test(next) ? "fn" : /^[A-Z]/.test(w) ? "type" : lang === "css" && /^\s*:/.test(next) ? "fn" : lang === "html" && /<\/?$/.test(line.slice(0, c)) ? "kw" : "plain";
        } else { m = (m = rest.match(/^[A-Za-z_$][\w$]*/)) ?? rest.match(/^(=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\+\+|--|\.\.\.|[^\sA-Za-z0-9_$])/); kind = m && /^[A-Za-z_$]/.test(m[0]) ? "plain" : "punct"; }
        out.push({ text: m[0], kind, line: ln, col: c }); c += m[0].length;
      }
    });
    return out;
  }
  // Longest common subsequence of two token lists (by text): the tokens that stay across a morph.
  function lcs(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].text === b[j].text ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const pa = new Array(n).fill(-1), pb = new Array(m).fill(-1);
    for (let i = 0, j = 0; i < n && j < m;) { if (a[i].text === b[j].text) { pa[i] = j; pb[j] = i; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { pa, pb };
  }
  // marks (code and terminal): a colored band behind one phrase of a line. [{ text, at, color: red/green/yellow/blue or a CSS color,
  // line (1-based; default every line that has it), out (when it leaves) }]. Opens from the left.
  const MARK_COLORS = { red: "#FF5C5C", green: "#3DCB83", yellow: "#FFC23D", blue: "#4DA3FF" };
  function bandsOn(list, text, ln, t, since, px, cy, cw, size, parent, k = 1) {
    for (const m of list ?? []) {
      if (m.line !== undefined && m.line !== ln + 1) continue;
      const q = E.inOutCubic(clamp((t - Math.max(m.at ?? since, since)) / 0.3)), op = (m.out !== undefined ? 1 - clamp((t - m.out) / 0.25) : 1) * k; if (q <= 0 || op <= 0) continue;
      for (let i = text.indexOf(m.text); i >= 0; i = text.indexOf(m.text, i + m.text.length)) {
        const c = MARK_COLORS[m.color ?? "yellow"] ?? m.color, w = (m.text.length * cw + size * 0.2) * q, x = px + i * cw - size * 0.1;
        el("rect", { x, y: cy - size * 0.68, width: w, height: size * 1.36, rx: size * 0.14, fill: c, "fill-opacity": (0.3 * op).toFixed(3) }, parent);
        el("rect", { x, y: cy + size * 0.56, width: w, height: size * 0.12, fill: c, "fill-opacity": op.toFixed(3) }, parent);
      }
    }
  }
  // The title bar of a code or terminal window: three dots and a centred title.
  function chromeBar(box, x, y, w, bar, size, P, title, font) {
    const r = size * 0.6;
    el("path", { d: `M${x} ${y + bar}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + bar}Z`, fill: P.bar }, box);
    ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => el("circle", { cx: x + size * (0.95 + i * 0.8), cy: y + bar / 2, r: size * 0.26, fill: c }, box));
    if (title) tnode({ x: x + w / 2, y: y + bar / 2, "font-size": size * 0.72, "font-weight": 500, fill: P.punct, "text-anchor": "middle", "dominant-baseline": "central", "font-family": font }, title, box);
  }
  const MONO_STYLE = "font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0";
  // SVG text collapses runs of spaces; in a monospace font a no-break space has the same width and is kept.
  const nbsp = (s) => String(s).replace(/ /g, "\u00A0");
  draw.code = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, lang = o.lang ?? "js", P = PALETTE[o.light ? "light" : "dark"], font = o.font ?? "MKMono";
    if (!o.__code) {
      const vers = isKeysOf(o.code) ? o.code : [[o.at ?? t0, o.code]];
      const toks = vers.map(([, src]) => tokenize(src, lang)), lines = vers.map(([, src]) => String(src).split("\n").length);
      const size = o.size ?? 24 * K, cw = textW(g, "M".repeat(20), { "font-size": size, "font-family": font, "font-weight": 500 }) / 20;
      const cols = Math.max(...vers.map(([, src]) => Math.max(...String(src).replace(/\t/g, "  ").split("\n").map((l) => l.length))));
      const lh = size * (o.lineHeight ?? 1.55), pad = size * 1.1, bar = o.chrome === false ? 0 : size * 1.9, gut = o.lineNumbers === false ? 0 : cw * (String(Math.max(...lines)).length + 2);
      // The width fits the widest version; the height follows each version (and eases between them during a morph).
      o.__code = { vers, toks, lines, size, cw, lh, pad, bar, gut, w: o.w ?? pad * 2 + gut + cols * cw, hs: lines.map((n) => o.h ?? bar + pad * 2 + n * lh), pairs: {}, grp: id("mkcd") };
    }
    const Q = o.__code, { vers, toks, size, cw, lh, pad, bar, gut } = Q, x = val(o.x ?? (W - Q.w) / 2, t), y = val(o.y ?? (H - Math.max(...Q.hs)) / 2, t), dur = o.dur ?? 0.8;
    let k = 0; while (k < vers.length - 1 && t >= vers[k + 1][0]) k++;
    const p = k > 0 ? E.inOutCubic(clamp((t - vers[k][0]) / dur)) : 1, bh = k > 0 ? lerp(Q.hs[k - 1], Q.hs[k], p) : Q.hs[0];
    const box = el("g", {}, g);
    el("rect", { x, y, width: Q.w, height: bh, rx: o.rx ?? size * 0.6, fill: o.fill ?? P.fill, filter: o.shadow !== false ? shadow(box, 14, 22, 0.28) : undefined }, box);
    if (bar) chromeBar(box, x, y, Q.w, bar, size, P, o.title !== undefined ? String(val(o.title, t)) : "", font);
    const tx = x + pad + gut, ty = y + bar + pad, at = (tk) => [tx + tk.col * cw, ty + tk.line * lh + lh / 2];
    // Everything inside the window is clipped to it, so lines leaving during a morph do not spill out as the window shrinks.
    const cid = id("mkcc"); el("rect", { x, y: y + bar, width: Q.w, height: Math.max(0, bh - bar) }, el("clipPath", { id: cid }, el("defs", {}, box)));
    const inner = el("g", { "clip-path": `url(#${cid})` }, box);
    // Highlighted lines: a band behind them; the other lines dim.
    const hl = o.highlight !== undefined ? val(o.highlight, t) : null, hr = Array.isArray(hl) && hl.length ? [hl[0], hl[1] ?? hl[0]] : null;
    const lineOp = (ln) => (hr && (ln + 1 < hr[0] || ln + 1 > hr[1]) ? 0.38 : 1);
    if (hr) el("rect", { x: x + size * 0.3, y: ty + (hr[0] - 1) * lh, width: Q.w - size * 0.6, height: (hr[1] - hr[0] + 1) * lh, rx: size * 0.25, fill: P.band }, inner);
    // Typing: the first version appears character by character.
    const cps = o.typing === true ? 40 : o.typing, typed = cps && k === 0 ? Math.max(0, (t - vers[0][0]) * cps) : Infinity;
    const g2 = el("g", { "font-size": size, "font-family": font, "font-weight": 500, style: MONO_STYLE }, inner);
    const src0 = String(vers[k][1]).replace(/\t/g, "  ").split("\n"), off = src0.reduce((a, l, i) => (a.push((a[i - 1] ?? 0) + (i ? src0[i - 1].length + 1 : 0)), a), []);
    // Marked phrases belong to a version: they wait until it has settled (or, while typing, until their line is written).
    if (o.marks) src0.forEach((l, i) => { if (p >= 1 && typed >= off[i] + l.length) bandsOn(o.marks, l, i, t, k > 0 ? vers[k][0] + dur : typed < Infinity ? vers[0][0] + (off[i] + l.length) / cps : t0, tx, ty + i * lh + lh / 2, cw, size, g2); });
    if (gut) {
      // While typing, a line number appears with its line.
      const nl = typed < Infinity ? off.filter((o2) => o2 <= typed).length : Math.max(Q.lines[k], k > 0 && p < 1 ? Q.lines[k - 1] : 0);
      for (let i = 0; i < nl; i++) tnode({ x: x + pad + gut - cw * 1.5, y: ty + i * lh + lh / 2, fill: P.gutter, "text-anchor": "end", "dominant-baseline": "central", "data-grp": Q.grp, opacity: i < Q.lines[k] ? (k > 0 && i >= Q.lines[k - 1] ? p : 1) : 1 - p }, String(i + 1), g2);
    }
    const put = (tk, [px, py], op, text = tk.text) => { if (op > 0.01 && text) tnode({ x: px, y: py, fill: P[tk.kind] ?? P.plain, "dominant-baseline": "central", "data-grp": Q.grp, opacity: op < 1 ? op.toFixed(3) : undefined }, nbsp(text), g2); };
    if (k === 0 || p >= 1) {
      let cursor = null; const src = src0;
      for (const tk of toks[k]) {
        const start = off[tk.line] + tk.col;
        if (start >= typed) break;
        const shown = tk.text.slice(0, Math.ceil(typed - start));
        put(tk, at(tk), lineOp(tk.line), shown);
        if (typed < Infinity) cursor = [at(tk)[0] + shown.length * cw, at(tk)[1]];
      }
      if (typed < Infinity && typed < off[off.length - 1] + src[src.length - 1].length + 8 && Math.floor(t * 2.2) % 2 === 0) {
        const [cx, cy] = cursor ?? [tx, ty + lh / 2];
        el("rect", { x: cx + 2, y: cy - size * 0.62, width: cw * 0.55, height: size * 1.24, fill: P.fn, opacity: 0.85 }, g2);
      }
    } else {
      const a = toks[k - 1], b = toks[k], key = k, M = (Q.pairs[key] ??= lcs(a, b));
      a.forEach((tk, i) => { if (M.pa[i] < 0) put(tk, at(tk), (1 - clamp(p * 2.2)) * lineOp(tk.line)); });
      b.forEach((tk, j) => {
        const i = M.pb[j];
        if (i >= 0) { const [ax, ay] = at(a[i]), [bx, by] = at(tk); put(tk, [lerp(ax, bx, p), lerp(ay, by, p)], lineOp(tk.line)); }
        else { const [bx, by] = at(tk), q = clamp((p - 0.45) / 0.55); put(tk, [bx, by + (1 - q) * lh * 0.35], q * lineOp(tk.line)); }
      });
    }
  };
  const isKeysOf = (v) => Array.isArray(v) && v.length && Array.isArray(v[0]) && typeof v[0][0] === "number";

  // ── Terminal ──────────────────────────────────────────────────────────────────────────────
  // terminal: commands typed at a prompt and their output, line by line, scrolling when the window is full. { lines: [{ cmd, at,
  // cps, wait, out: ["…" or { text, color }, …], step, spin: "Installing" or { text, dur, done } }], prompt, x, y, w, h (or rows),
  // size, title, light, font, fill, rx, shadow, cursor }. A line with no `at` starts just after the one before.
  const SPIN = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  function termRows(o) {
    const rows = []; let tPrev = (o.show?.[0] ?? 0) + 0.4;
    for (const e of o.lines ?? []) {
      const at = e.at ?? tPrev + 0.5, cps = e.cps ?? o.cps ?? 22;
      let tt = at;
      if (e.cmd !== undefined) { const cmd = String(e.cmd); tt = at + cmd.length / cps; rows.push({ kind: "cmd", text: cmd, t: at, t1: tt, cps }); tt += e.wait ?? 0.35; }
      if (e.spin) {
        const S = typeof e.spin === "string" ? { text: e.spin } : e.spin, d = S.dur ?? 1.6;
        rows.push({ kind: "spin", text: S.text, done: S.done ?? `✓ ${S.text}`, t: tt, t1: tt + d }); tt += d + 0.1;
      }
      (e.out ?? []).forEach((ln, i) => { const L = typeof ln === "string" ? { text: ln } : ln; rows.push({ kind: "out", text: L.text, color: L.color, t: tt + i * (e.step ?? o.step ?? 0.07) }); });
      tPrev = rows.length ? Math.max(tt, rows[rows.length - 1].t) : tt;
    }
    return rows;
  }
  draw.terminal = (o, t, g) => {
    const P = { ...PALETTE[o.light ? "light" : "dark"], ...(o.light ? { prompt: "#1B8A5A", ok: "#1B8A5A", err: "#C62828", warn: "#9A6B00", out: "#4A5163" } : { prompt: "#5AD49A", ok: "#5AD49A", err: "#FF6B6B", warn: "#FFC857", out: "#B9C0CE" }) };
    const font = o.font ?? "MKMono", size = o.size ?? 22 * K, lh = size * (o.lineHeight ?? 1.5), pad = size * 0.9, bar = o.chrome === false ? 0 : size * 1.9;
    const rows = (o.__rows ??= termRows(o)), cw = (o.__cw ??= textW(g, "M".repeat(20), { "font-size": size, "font-family": font, "font-weight": 500 }) / 20);
    const prompt = o.prompt ?? "$ ", w = o.w ?? W * 0.62, h = o.h ?? bar + pad * 2 + (o.rows ?? 12) * lh, x = val(o.x ?? (W - w) / 2, t), y = val(o.y ?? (H - h) / 2, t);
    const cap = Math.max(1, Math.floor((h - bar - pad * 2) / lh)), grp = (o.__grp ??= id("mktm"));
    const box = el("g", {}, g);
    el("rect", { x, y, width: w, height: h, rx: o.rx ?? size * 0.6, fill: o.fill ?? P.fill, filter: o.shadow !== false ? shadow(box, 14, 22, 0.28) : undefined }, box);
    if (bar) chromeBar(box, x, y, w, bar, size, P, o.title !== undefined ? String(val(o.title, t)) : "", font);
    const cid = id("mktc"); el("rect", { x, y: y + bar, width: w, height: h - bar }, el("clipPath", { id: cid }, el("defs", {}, box)));
    const inner = el("g", { "clip-path": `url(#${cid})`, "font-size": size, "font-family": font, "font-weight": 500, style: MONO_STYLE }, box);
    // Rows that have appeared; the view scrolls (eased) once they no longer fit.
    const shown = rows.filter((r) => t >= r.t), last = shown[shown.length - 1];
    // When the session is idle (before the first command, or after the last line) a fresh prompt waits with a blinking cursor.
    const isLast = last && rows.indexOf(last) === rows.length - 1, idleAt = !last ? -1e9 : last.kind === "cmd" ? last.t1 + 0.6 : last.kind === "spin" ? last.t1 : last.t + 0.3;
    const idle = o.cursor !== false && (!last || (isLast && t >= idleAt));
    const fill = rows.reduce((a, r) => a + E.outCubic(clamp((t - r.t) / 0.18)), 0) + (idle && last ? E.outCubic(clamp((t - idleAt) / 0.18)) : 0);
    const off = Math.max(0, fill - cap) * lh, x0 = x + pad, y0 = y + bar + pad - off + lh / 2;
    const top = y + bar, line = (i, parts) => { let cx = x0; if (y0 + i * lh + size * 0.6 < top) return cx; for (const [text, fillC, op = 1] of parts) { if (text) tnode({ x: cx, y: y0 + i * lh, fill: fillC, "dominant-baseline": "central", "data-grp": grp, opacity: op < 1 ? op.toFixed(3) : undefined }, nbsp(text), inner); cx += String(text).length * cw; } return cx; };
    let cursor = null;
    shown.forEach((r, i) => {
      const op = E.outCubic(clamp((t - r.t) / 0.12));
      if (o.marks && y0 + i * lh + size * 0.6 >= top) { const said = r.kind === "spin" ? r.done : r.text, from = r.kind === "out" ? r.t + 0.1 : r.t1; if (t >= from) bandsOn(o.marks, said, i, t, from, x0 + (r.kind === "cmd" ? prompt.length * cw : 0), y0 + i * lh, cw, size, inner); }
      if (r.kind === "cmd") { const n = Math.min(r.text.length, Math.floor((t - r.t) * r.cps)), cx = line(i, [[prompt, P.prompt], [r.text.slice(0, n), P.plain]]); if (t < r.t1 + 0.3) cursor = [cx, i]; }
      else if (r.kind === "spin") { const doneNow = t >= r.t1; line(i, doneNow ? [[r.done, P.ok]] : [[SPIN[Math.floor((t - r.t) * 12) % SPIN.length] + " ", P.prompt], [r.text, P.out]]); }
      else { const s0 = String(r.text).trim(), c = r.color ?? (/^(✓|✔|done|success|pass\b)/i.test(s0) ? P.ok : /^(✗|✖|error|err!|fail)/i.test(s0) ? P.err : /^(warn|⚠)/i.test(s0) ? P.warn : P.out); line(i, [[r.text, c, op]]); }
    });
    // After the last line, a fresh prompt waits with a blinking cursor.
    if (idle) { const cx = line(shown.length, [[prompt, P.prompt]]); cursor = [cx, shown.length, true]; }
    if (cursor && (!cursor[2] || Math.floor(t * 2.2) % 2 === 0)) el("rect", { x: cursor[0] + 1, y: y0 + cursor[1] * lh - size * 0.62, width: cw * 0.58, height: size * 1.24, fill: P.plain, opacity: 0.8 }, inner);
  };

  // ── Charts: donut, gauge, funnel, slope ───────────────────────────────────────────────────
  const fmtOf = (o) => (v) => `${o.prefix ?? ""}${((p) => p[0].replace(/\B(?=(\d{3})+(?!\d))/g, MK.num[0]) + (p[1] ? MK.num[1] + p[1] : ""))(Math.abs(v).toFixed(o.decimals ?? 0).split("."))}${o.suffix ?? ""}`.replace(/^/, v < 0 ? "−" : "");
  const pct = (v) => `${Math.round(v * 100)}%`;
  const lumHex = (c) => { const m = String(c).match(/^#([\da-f]{3}|[\da-f]{6})$/i); if (!m) return 0.3; const h = m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1]; const [r, g2, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g2 + 0.0722 * b; };
  const arcPath = (cx, cy, r0, r1, a0, a1) => {
    // An annular sector from angle a0 to a1 (radians, 0 = up, clockwise).
    const P = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)], large = a1 - a0 > Math.PI ? 1 : 0;
    const [x0, y0] = P(r1, a0), [x1, y1] = P(r1, a1), [x2, y2] = P(r0, a1), [x3, y3] = P(r0, a0);
    return `M${x0} ${y0}A${r1} ${r1} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
  };
  // donut: { x, y (centre), r, thick, data: [{ label, value, color }], at, step, dur, gap (degrees), center: "text" or { value,
  // label, prefix, suffix, decimals }, legend: right/below/false, active: [[t, index]] (pull a slice out; others dim), size }.
  draw.donut = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 0.3, step = o.step ?? 0.22, dur = o.dur ?? 0.7, data = o.data, pal = PAL();
    const cx = val(o.x ?? W / 2, t), cy = val(o.y ?? H / 2, t), r = o.r ?? Math.min(W, H) * 0.24, th = o.thick ?? r * 0.34, gap = ((o.gap ?? 1.6) * Math.PI) / 180;
    const total = data.reduce((a, d) => a + d.value, 0) || 1, size = o.size ?? 26 * K, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, grp = (o.__grp ??= id("mkdn"));
    const act = o.active !== undefined ? val(o.active, t) : null, hasAct = typeof act === "number" && act >= 0;
    let a = 0;
    data.forEach((d, i) => {
      const span = (d.value / total) * Math.PI * 2, p = E.outCubic(clamp((t - at - i * step) / dur)), col = d.color ?? pal[i % pal.length];
      if (p > 0) {
        const mid = a + span / 2, pop = hasAct && act === i ? r * 0.07 : 0, dx = pop * Math.sin(mid), dy = -pop * Math.cos(mid);
        el("path", { d: arcPath(cx + dx, cy + dy, r - th, r, a + gap / 2, a + gap / 2 + Math.max(0, span - gap) * p), fill: col, opacity: hasAct && act !== i ? 0.35 : 1 }, g);
      }
      a += span;
    });
    // The centre: a number that counts up with the first sweep, or a short text.
    if (o.center !== undefined) {
      const Cc = typeof o.center === "object" ? o.center : { text: String(o.center) }, p = E.outCubic(clamp((t - at) / (dur + step * data.length)));
      const big = Cc.value !== undefined ? fmtOf(Cc)(Cc.value * p) : String(val(Cc.text ?? "", t));
      // The number is sized to fit inside the hole (measured at its final value, so it does not change size while counting).
      const fin = Cc.value !== undefined ? fmtOf(Cc)(Cc.value) : big, fs = (o.__cfs ??= Cc.size ?? Math.min(r * 0.36, (r * 0.36 * (r - th) * 1.55) / Math.max(1, textW(g, fin, { "font-size": r * 0.36, "font-weight": 800 }))));
      tnode({ x: cx, y: cy - (Cc.label ? size * 0.35 : 0), "font-size": fs, "font-weight": 800, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, big, g);
      if (Cc.label) tnode({ x: cx, y: cy + r * 0.24, "font-size": size * 0.8, "font-weight": 600, fill: soft, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, String(Cc.label), g);
    }
    // Legend: a dot, the label and the share, each appearing with its slice.
    if (o.legend !== false) {
      const below = o.legend === "below", lx = below ? cx - r : cx + r + size * 2, ly = below ? cy + r + size * 1.6 : cy - ((data.length - 1) * size * 1.6) / 2;
      data.forEach((d, i) => {
        const p = clamp((t - at - i * step) / 0.3); if (p <= 0) return;
        const col = d.color ?? pal[i % pal.length], yy = ly + i * size * 1.6, op = (hasAct && act !== i ? 0.4 : 1) * p;
        const lg = el("g", { opacity: op.toFixed(3) }, g);
        el("circle", { cx: lx + size * 0.4, cy: yy, r: size * 0.36, fill: col }, lg);
        tnode({ x: lx + size * 1.2, y: yy, "font-size": size, "font-weight": 700, fill: ink, "dominant-baseline": "central", "data-grp": grp }, d.label, lg);
        tnode({ x: lx + size * 1.2 + textW(g, d.label, { "font-size": size, "font-weight": 700 }) + size * 0.5, y: yy, "font-size": size, "font-weight": 800, fill: col, "dominant-baseline": "central", "data-grp": grp }, o.values ? fmtOf(o)(d.value) : pct(d.value / total), lg);
      });
    }
  };
  // gauge: { x, y (centre of the dial), r, min, max, value: v or [[t, v], …], thick, sweep (degrees, default 240), bands: [{ to,
  // color }], label, prefix, suffix, decimals, ticks, at, dur, size }. The needle swings in from min at `at` and follows the value.
  draw.gauge = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 0.3, dur = o.dur ?? 1.1, min = o.min ?? 0, max = o.max ?? 100;
    const cx = val(o.x ?? W / 2, t), cy = val(o.y ?? H / 2, t), r = o.r ?? Math.min(W, H) * 0.26, th = o.thick ?? r * 0.16, sw = ((o.sweep ?? 240) * Math.PI) / 180, a0 = -sw / 2;
    const size = o.size ?? 26 * K, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, grp = (o.__grp ??= id("mkga"));
    // The needle overshoots a little as it swings in; the number rises without passing the value.
    const target = Number(val(o.value ?? min, t)), q = clamp((t - at) / dur), v = min + (target - min) * clamp(E.outBack(q), -0.1, 1.08), shownV = min + (target - min) * E.outCubic(q);
    const f = (x) => clamp((x - min) / (max - min || 1), -0.02, 1.02), ang = (x) => a0 + f(x) * sw;
    const bands = o.bands ?? [{ to: max, color: o.accent ?? C.accent ?? C.teal }];
    el("path", { d: arcPath(cx, cy, r - th, r, a0, a0 + sw), fill: o.track ?? soft, opacity: 0.16 }, g);
    let from = min;
    for (const b of bands) { const lo = Math.max(from, min), hi = Math.min(b.to, v); if (hi > lo) el("path", { d: arcPath(cx, cy, r - th, r, ang(lo), ang(hi)), fill: b.color }, g); from = b.to; }
    const cur = bands.find((b) => shownV <= b.to) ?? bands[bands.length - 1];
    if (o.ticks !== false) {
      const n = o.ticks ?? 5;
      for (let i = 0; i <= n; i++) {
        const x = min + ((max - min) * i) / n, A = ang(x), [sx, sy] = [Math.sin(A), -Math.cos(A)];
        tnode({ x: cx + sx * (r + size * 0.95), y: cy + sy * (r + size * 0.95), "font-size": size * 0.62, "font-weight": 600, fill: soft, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, fmtOf({ ...o, prefix: "", suffix: "" })(x), g);
      }
    }
    // The needle and its hub.
    const A = ang(v), nx = Math.sin(A), ny = -Math.cos(A), L = r - th * 1.4, wN = th * 0.32;
    el("path", { d: `M${cx + ny * wN} ${cy - nx * wN}L${cx + nx * L} ${cy + ny * L}L${cx - ny * wN} ${cy + nx * wN}Z`, fill: ink }, g);
    el("circle", { cx, cy, r: th * 0.55, fill: ink }, g);
    el("circle", { cx, cy, r: th * 0.22, fill: o.hub ?? C.paper ?? "#fff" }, g);
    tnode({ x: cx, y: cy + r * 0.42, "font-size": o.valueSize ?? r * 0.3, "font-weight": 800, fill: cur.color, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp, "font-variant-numeric": "tabular-nums" }, fmtOf(o)(clamp(shownV, min, max)), g);
    if (o.label) tnode({ x: cx, y: cy + r * 0.42 + (o.valueSize ?? r * 0.3) * 0.75, "font-size": size * 0.8, "font-weight": 600, fill: soft, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, String(val(o.label, t)), g);
  };
  // funnel: { x, y, w, h, data: [{ label, value, color }], at, step (or times: one per stage), dur, gap, drop (show the share kept from the step before),
  // prefix, suffix, decimals, size }. Each stage is a band whose width is its value, opening out from the centre.
  draw.funnel = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 0.3, step = o.step ?? 0.35, dur = o.dur ?? 0.7, data = o.data, n = data.length, pal = PAL();
    const x = o.x ?? W * 0.2, y = o.y ?? H * 0.18, w = o.w ?? W * 0.6, h = o.h ?? H * 0.68, gap = o.gap ?? 0.1, band = h / n, bh = band * (1 - gap);
    const size = o.size ?? Math.min(28 * K, bh * 0.36), top = Math.max(...data.map((d) => d.value)) || 1, cx = x + w / 2, grp = (o.__grp ??= id("mkfu")), fmt = fmtOf(o);
    data.forEach((d, i) => {
      const p = E.outCubic(clamp((t - (o.times?.[i] ?? at + i * step)) / dur)); if (p <= 0) return;
      const minW = o.minWidth ?? 0.3, wid = (v) => w * (minW + (1 - minW) * (v / top)) * p;
      const ww = wid(d.value), nw = wid(data[i + 1]?.value ?? d.value * 0.85), by = y + i * band, col = d.color ?? pal[i % pal.length];
      const tw = Math.max(ww, nw), bw = Math.min(ww, Math.max(nw, ww * 0.6));
      el("path", { d: `M${cx - tw / 2} ${by}H${cx + tw / 2}L${cx + bw / 2} ${by + bh}H${cx - bw / 2}Z`, fill: col }, g);
      const op = clamp((p - 0.4) / 0.6).toFixed(3), mid = by + bh / 2;
      // The value inside the band (dark or white, whichever reads on its color), the label to the left, the share kept to the right.
      tnode({ x: cx, y: mid, "font-size": size, "font-weight": 800, fill: o.labelColor ?? (lumHex(col) > 0.6 ? C.ink : "#fff"), "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp, opacity: op }, fmt(d.value * p), g);
      tnode({ x: x - size * 0.3, y: mid, "font-size": size, "font-weight": 700, fill: o.color ?? C.ink, "text-anchor": "end", "dominant-baseline": "central", "data-grp": grp, opacity: op }, d.label, g);
      if (i > 0 && o.drop !== false) tnode({ x: x + w + size * 0.3, y: mid, "font-size": size * 0.8, "font-weight": 700, fill: o.soft ?? C.soft, "dominant-baseline": "central", "data-grp": grp, opacity: op }, `↓ ${pct(d.value / (data[i - 1].value || 1))}`, g);
    });
  };
  // slope: { x, y, w, h, left: "2015", right: "2025", data: [{ label, from, to, color }], min, max, at, step, dur, highlight:
  // [labels] or [[t, [labels]]], prefix, suffix, decimals, size }. Two columns of values joined by lines that draw left to right.
  draw.slope = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 0.4, step = o.step ?? 0.18, dur = o.dur ?? 0.8, data = o.data, pal = PAL();
    const x = o.x ?? W * 0.28, y = o.y ?? H * 0.2, w = o.w ?? W * 0.44, h = o.h ?? H * 0.66, size = o.size ?? 24 * K, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, fmt = fmtOf(o), grp = (o.__grp ??= id("mksl"));
    const all = data.flatMap((d) => [d.from, d.to]), lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all), Y = (v) => y + h - ((v - lo) / (hi - lo || 1)) * h;
    const hl = o.highlight !== undefined ? val(o.highlight, t) : null, hlSet = Array.isArray(hl) && hl.length ? new Set(hl) : null;
    // Label positions: each end's labels are pushed apart so none overlap (a few relaxation passes).
    const spread = (ys) => { const idx = ys.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), out = ys.slice(), m = size * 1.15; for (let k = 0; k < 30; k++) for (let j = 1; j < idx.length; j++) { const a = idx[j - 1][1], b = idx[j][1], d = out[b] - out[a]; if (d < m) { out[a] -= (m - d) / 2; out[b] += (m - d) / 2; } } return out; };
    const L = (o.__lab ??= { l: spread(data.map((d) => Y(d.from))), r: spread(data.map((d) => Y(d.to))) });
    for (const [cx, text] of [[x, o.left], [x + w, o.right]]) {
      el("line", { x1: cx, y1: y - size * 0.4, x2: cx, y2: y + h + size * 0.4, stroke: soft, "stroke-opacity": 0.35, "stroke-width": 2 }, g);
      if (text !== undefined) tnode({ x: cx, y: y - size * 1.4, "font-size": size, "font-weight": 800, fill: soft, "text-anchor": "middle", "data-grp": grp }, String(text), g);
    }
    data.forEach((d, i) => {
      const p = E.inOutCubic(clamp((t - at - i * step) / dur)); if (p <= 0) return;
      const on = !hlSet || hlSet.has(d.label), col = on ? (d.color ?? pal[i % pal.length]) : soft, op = on ? 1 : 0.45, y0 = Y(d.from), y1 = Y(d.to);
      const lg = el("g", { opacity: op }, g);
      el("line", { x1: x, y1: y0, x2: lerp(x, x + w, p), y2: lerp(y0, y1, p), stroke: col, "stroke-width": on && hlSet ? 5 : 3.5, "stroke-linecap": "round" }, lg);
      el("circle", { cx: x, cy: y0, r: 6, fill: col }, lg);
      if (p >= 1) el("circle", { cx: x + w, cy: y1, r: 6, fill: col }, lg);
      tnode({ x: x - size * 0.7, y: L.l[i], "font-size": size, "font-weight": 700, fill: on ? ink : soft, "text-anchor": "end", "dominant-baseline": "central", "data-grp": grp }, `${d.label}  ${fmt(d.from)}`, lg);
      const q = clamp((t - at - i * step - dur * 0.85) / 0.3);
      if (q > 0) tnode({ x: x + w + size * 0.7, y: L.r[i], "font-size": size, "font-weight": 800, fill: col, "dominant-baseline": "central", "data-grp": grp, opacity: q.toFixed(3) }, `${fmt(d.to)}  ${d.label}`, lg);
    });
  };

  // ── Word swap: morph, slot, fade ──────────────────────────────────────────────────────────
  // swap: a word that changes into the next one in place. { text: [[t, "fast"], [t2, "simple"], …], fx: morph (letters the two
  // words share slide to their new place, the rest fade with a blur) | slot (each letter rolls up like a slot machine reel) |
  // fade, prefix, suffix (fixed text around it), x, y, size, anchor, weight, font, color, accent (the swapped word), dur, step }.
  // The word's width eases from one to the next, so a centred line or the suffix never jumps.
  const SWAP_FX = ["morph", "slot", "fade"];
  function charsOf(g, s, attrs) {
    const p = el("text", { ...attrs, x: 0, y: -9999 }, g); p.textContent = s || " ";
    const xs = [...s].map((_, i) => p.getStartPositionOfChar(i).x), w = s ? p.getComputedTextLength() : 0; p.remove();
    return { s: [...s], xs, w };
  }
  function lcsChars(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].toLowerCase() === b[j].toLowerCase() ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const pa = new Array(n).fill(-1), pb = new Array(m).fill(-1);
    for (let i = 0, j = 0; i < n && j < m;) { if (a[i].toLowerCase() === b[j].toLowerCase()) { pa[i] = j; pb[j] = i; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { pa, pb };
  }
  draw.swap = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, keys = isKeysOf(o.text) ? o.text : [[t0, String(o.text ?? "")]], fx = o.fx ?? "morph", size = val(o.size ?? 64 * K, t);
    const base = { "font-size": size, "font-weight": o.weight ?? 800, "font-family": o.font ?? DISPLAY(), "dominant-baseline": "central" };
    const Q = (o.__swap ??= { vers: keys.map(([, w]) => charsOf(g, String(w), base)), pre: o.prefix ? textW(g, o.prefix, base) : 0, sp: textW(g, "a a", base) - textW(g, "aa", base), pairs: {}, grp: id("mksw") });
    let k = 0; while (k < keys.length - 1 && t >= keys[k + 1][0]) k++;
    const dur = o.dur ?? (fx === "slot" ? 0.5 : 0.6), step = o.step ?? (fx === "slot" ? 0.045 : 0), cur = Q.vers[k], prev = k > 0 ? Q.vers[k - 1] : null;
    const span = prev ? dur + step * Math.max(cur.s.length, prev.s.length) : 0, P = prev ? E.inOutCubic(clamp((t - keys[k][0]) / span)) : 1;
    const gapPre = o.prefix ? Q.sp : 0, gapSuf = o.suffix ? Q.sp : 0, ww = prev ? lerp(prev.w, cur.w, P) : cur.w, suf = o.suffix ? textW(g, o.suffix, base) : 0;
    const total = Q.pre + gapPre + ww + gapSuf + suf, anchor = o.anchor ?? "start", X = val(o.x ?? W / 2, t), Y = val(o.y ?? H / 2, t);
    const x0 = anchor === "middle" ? X - total / 2 : anchor === "end" ? X - total : X, wx = x0 + Q.pre + gapPre, ink = o.color ?? C.ink, acc = o.accent ?? C.accent ?? C.teal, grp = Q.grp;
    const put = (ch, x, y, op, blur = 0, parent = g) => { if (op <= 0.01) return; const n = tnode({ ...base, x, y, fill: acc, opacity: op < 1 ? op.toFixed(3) : undefined, "data-grp": grp }, ch, parent); if (blur > 0.1) n.style.filter = `blur(${blur.toFixed(2)}px)`; };
    if (o.prefix) tnode({ ...base, x: x0, y: Y, fill: ink, "data-grp": grp }, o.prefix, g);
    if (o.suffix) tnode({ ...base, x: wx + ww + gapSuf, y: Y, fill: ink, "data-grp": grp }, o.suffix, g);
    // The word: settled, or on its way from the previous one.
    if (!prev || P >= 1) { cur.s.forEach((ch, i) => put(ch, wx + cur.xs[i], Y, 1)); return; }
    const q = clamp((t - keys[k][0]) / span);
    if (fx === "morph") {
      const M = (Q.pairs[k] ??= lcsChars(prev.s, cur.s));
      prev.s.forEach((ch, i) => { if (M.pa[i] < 0) put(ch, wx + prev.xs[i], Y, 1 - clamp(q * 2.2), 10 * clamp(q * 2.2)); });
      cur.s.forEach((ch, j) => { const i = M.pb[j]; if (i >= 0) put(ch, wx + lerp(prev.xs[i], cur.xs[j], P), Y, 1); else { const r = clamp((q - 0.35) / 0.65); put(ch, wx + cur.xs[j], Y, r, 10 * (1 - r)); } });
    } else if (fx === "slot") {
      // Each letter rolls inside the line band: the old one leaves upwards, the new one comes up from below, a little after its left neighbour.
      const lh = size * 1.25, cid = id("mkst"), n = Math.max(cur.s.length, prev.s.length);
      el("rect", { x: wx - size, y: Y - lh / 2, width: Math.max(cur.w, prev.w) + 2 * size, height: lh }, el("clipPath", { id: cid }, el("defs", {}, g)));
      const cg = el("g", { "clip-path": `url(#${cid})` }, g);
      for (let i = 0; i < n; i++) {
        const r = E.outBack(clamp((t - keys[k][0] - i * step) / dur)), rr = clamp(r, 0, 1.2);
        if (i < prev.s.length) put(prev.s[i], wx + prev.xs[i], Y - rr * lh, 1, 0, cg);
        if (i < cur.s.length) put(cur.s[i], wx + cur.xs[i], Y + (1 - r) * lh, 1, 0, cg);
      }
    } else {
      prev.s.forEach((ch, i) => put(ch, wx + prev.xs[i], Y, 1 - clamp(q * 2)));
      cur.s.forEach((ch, j) => put(ch, wx + cur.xs[j], Y, clamp(q * 2 - 1)));
    }
  };

  // ── Exploded view ─────────────────────────────────────────────────────────────────────────
  // explode: a screen pulled apart into layers that lift off in 3D, so the parts of an interface can be named one by one.
  // { src (the screenshot), x, y (centre), w, h, layers: [{ region: [x, y, w, h] (0–1 of the image; default all of it), src, fill,
  // r (corner radius), label }], at, dur, close (time to stack back), gap (lift between layers), angle (degrees), squash, scale,
  // labels, active: [[t, index]], size }. Layer 0 is the bottom.
  draw.explode = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, at = o.at ?? t0 + 0.5, dur = o.dur ?? 1.6, L = o.layers ?? [], n = L.length;
    const w = o.w ?? 300, h = o.h ?? 640, cx = val(o.x ?? W / 2, t), cy = val(o.y ?? H / 2, t), size = o.size ?? 22 * K, ink = o.color ?? C.ink, soft = o.soft ?? C.soft;
    const open = clamp((t - at) / dur), shut = o.close !== undefined ? clamp((t - o.close) / dur) : 0, p = open * (1 - shut);
    // The screen tilts first, then the layers lift off it (and the other way round when it closes).
    const pr = E.inOutSine(clamp(p / 0.6)), pl = E.inOutSine(clamp((p - 0.4) / 0.6));
    const ang = (((o.angle ?? 45) * Math.PI) / 180) * pr, k = 1 - (1 - (o.squash ?? 0.55)) * pr, sc = 1 - (1 - (o.scale ?? 0.82)) * pr, gap = (o.gap ?? h * 0.14) * pl;
    const a = Math.cos(ang) * sc, b = k * Math.sin(ang) * sc, c = -Math.sin(ang) * sc, d = k * Math.cos(ang) * sc;
    const act = o.active !== undefined ? val(o.active, t) : -1, hasAct = typeof act === "number" && act >= 0;
    const lift = (i) => -(i - (n - 1) / 2) * gap - (hasAct && act === i ? gap * 0.45 : 0);
    const map = (i, px, py) => { const X = px - w / 2, Y = py - h / 2; return [cx + a * X + c * Y, cy + lift(i) + b * X + d * Y]; };
    const grp = (o.__grp ??= id("mkex")), anchors = [];
    L.forEach((ly, i) => {
      const [rx0, ry0, rw, rh] = ly.region ?? [0, 0, 1, 1], R = { x: rx0 * w, y: ry0 * h, w: rw * w, h: rh * h }, r = ly.r ?? (ly.region ? size * 0.7 : size * 1.2);
      const lg = el("g", { transform: `translate(${cx.toFixed(2)} ${(cy + lift(i)).toFixed(2)}) matrix(${a.toFixed(5)} ${b.toFixed(5)} ${c.toFixed(5)} ${d.toFixed(5)} 0 0) translate(${-w / 2} ${-h / 2})`, opacity: hasAct && act !== i && p > 0.5 ? 0.5 : 1 }, g);
      // A soft shadow under each lifted layer, then the layer: its part of the image (clipped to the region) or a plain card.
      el("rect", { x: R.x, y: R.y, width: R.w, height: R.h, rx: r, fill: ly.fill ?? "#FFFFFF", filter: p > 0.02 && i > 0 ? shadow(lg, 18 * p, 20, 0.25 * p) : i === 0 ? shadow(lg, 14, 22, 0.22) : undefined }, lg);
      const href = ly.img ? window.MK_IMAGES[ly.img] : null;
      if (href) {
        const cid = id("mkxc"); el("rect", { x: R.x, y: R.y, width: R.w, height: R.h, rx: r }, el("clipPath", { id: cid }, el("defs", {}, lg)));
        el("image", { href, x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", "clip-path": `url(#${cid})` }, lg);
      }
      if (ly.label) { const pts = [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]].map(([px, py]) => map(i, px, py)); anchors.push({ i, label: ly.label, pt: pts.reduce((m, q) => (q[0] > m[0] ? q : m)) }); }
    });
    // Labels: a column to the right of the stack, pushed apart so none overlap, each joined to the right corner of its layer.
    const q = clamp((p - 0.75) / 0.25);
    if (o.labels !== false && q > 0 && anchors.length) {
      const colX = cx + (Math.abs(a) * w + Math.abs(c) * h) / 2 + size * 2.2, ys = anchors.map((A) => A.pt[1]).slice(), m = size * 1.5;
      const idx = ys.map((v, j) => [v, j]).sort((u, v) => u[0] - v[0]);
      for (let it = 0; it < 30; it++) for (let j = 1; j < idx.length; j++) { const A = idx[j - 1][1], B = idx[j][1], dd = ys[B] - ys[A]; if (dd < m) { ys[A] -= (m - dd) / 2; ys[B] += (m - dd) / 2; } }
      anchors.forEach((A, j) => {
        const on = !hasAct || act === A.i, lg = el("g", { opacity: (q * (on ? 1 : 0.45)).toFixed(3) }, g);
        el("polyline", { points: `${A.pt[0]},${A.pt[1]} ${colX - size * 0.9},${ys[j]} ${colX - size * 0.3},${ys[j]}`, fill: "none", stroke: on && hasAct ? (o.accent ?? C.accent ?? C.teal) : soft, "stroke-width": 2 }, lg);
        el("circle", { cx: A.pt[0], cy: A.pt[1], r: 5, fill: on && hasAct ? (o.accent ?? C.accent ?? C.teal) : soft }, lg);
        tnode({ x: colX, y: ys[j], "font-size": size, "font-weight": 700, fill: ink, "dominant-baseline": "central", "data-grp": grp }, A.label, lg);
      });
    }
  };

  // ── Stream: things that move between places, with counts tied to them ──────────────────────
  // stream: { places: [{ id, x, y (centre), w, h, label, labelAt: top/bottom, layout: grid/pile/stack/in, start,
  // color, box, count }], moves: [{ at, from,
  // to, n, dur, copy }], item: file/card/mail/coin/dot or { src }, itemSize, each, itemColor, arc, size, prefix, suffix, decimals }.
  // Every place's number is the things lying in it at that moment (× each), so the number on screen always matches the picture.
  const STREAM_ITEMS = ["file", "card", "mail", "coin", "dot"], STREAM_LAYOUTS = ["grid", "pile", "stack", "in"], ITEM_H = { file: 1.28, card: 0.64, mail: 0.7, coin: 1, dot: 1 };
  // The route of every thing, worked out once: the legs it travels, and the slot it takes in each place (last in, first out).
  function streamPlan(o) {
    const at = {}, cap = {}, items = [], P = {};
    for (const p of o.places) { P[p.id] = p; at[p.id] = []; for (let i = 0; i < (p.start ?? 0); i++) { const it = { home: p.id, slot: i, legs: [] }; items.push(it); at[p.id].push(it); } cap[p.id] = at[p.id].length; }
    (o.moves ?? []).map((m, i) => ({ ...m, i })).sort((a, b) => a.at - b.at || a.i - b.i).forEach((m) => {
      const src = at[m.from], n = m.n ?? src.length, dur = m.dur ?? 1.2, fly = Math.min(m.fly ?? Math.min(0.7, dur * 0.55), dur), here = src.length;
      if (n > here) throw new Error(`stream: the move at ${(+m.at).toFixed(2)} takes ${n} from "${m.from}", which holds ${here}`);
      const group = m.copy ? src.slice(here - n).reverse() : src.splice(here - n, n).reverse();
      group.forEach((g0, i) => {
        const slot = here - 1 - i, ready = g0.legs.length ? g0.legs[g0.legs.length - 1].t1 : -1e9, t0 = Math.max(m.at + (n > 1 ? ((dur - fly) * i) / (n - 1) : 0), ready);
        const it = m.copy ? { legs: [], born: t0 } : g0; if (m.copy) items.push(it);
        it.legs.push({ t0, t1: t0 + fly, a: m.from, as: slot, b: m.to, bs: at[m.to].length }); at[m.to].push(it);
      });
      cap[m.to] = Math.max(cap[m.to], at[m.to].length);
    });
    return { P, cap, items };
  }
  draw.stream = (o, t, g) => {
    const { P, cap, items } = (o.__stream ??= streamPlan(o)), kind = typeof o.item === "string" ? o.item : "file", img = o.item?.img ? window.MK_IMAGES[o.item.img] : null;
    const iw = o.itemSize ?? 46 * K, ih = iw * (img ? o.item.ratio ?? 1 : ITEM_H[kind]), size = o.size ?? 26 * K, ink = o.color ?? C.ink, soft = o.soft ?? C.soft, accent = o.accent ?? C.accent ?? C.teal, fmt = fmtOf(o);
    const pw = (p) => p.w ?? 320 * K, ph = (p) => p.h ?? 200 * K;
    // Where slot i of a place is: [x, y, angle].
    const spot = (name, i) => {
      const p = P[name], x = val(p.x, t), y = val(p.y, t), w = pw(p) - iw * 0.5, h = ph(p) - iw * 0.5, n = Math.max(1, cap[name]), lay = p.layout ?? "grid", s = p.__i;
      if (lay === "in") return [x, y, 0];
      if (lay === "stack") return [x + (rnd(i, 3 + s) - 0.5) * iw * 0.12, y + h / 2 - ih / 2 - i * Math.min(ih * 0.2, Math.max(0, h - ih) / n), (rnd(i, 5 + s) - 0.5) * 5];
      if (lay === "pile") { const u = rnd(i, 7 + s) + rnd(i, 11 + s) - 1; return [x + (u * Math.max(0, w - iw)) / 2, y + h / 2 - ih / 2 - (i / n) * Math.max(0, h - ih) * (1 - 0.65 * Math.abs(u)), (rnd(i, 13 + s) - 0.5) * 50]; }
      const cols = Math.min(n, p.cols ?? Math.max(1, Math.floor((w + iw * 0.18) / (iw * 1.18)))), rows = Math.ceil(n / cols), dx = cols > 1 ? Math.min(iw * 1.18, (w - iw) / (cols - 1)) : 0, dy = rows > 1 ? Math.min(ih * 1.22, Math.max(0, h - ih) / (rows - 1)) : 0;
      return [x + ((i % cols) - (cols - 1) / 2) * dx, y + (Math.floor(i / cols) - (rows - 1) / 2) * dy, 0];
    };
    const thing = (x, y, rot, k, op) => {
      const G = el("g", { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${k.toFixed(4)})`, opacity: op < 1 ? op.toFixed(3) : null }, g), l = -iw / 2, u = -ih / 2, fill = o.itemColor ?? (kind === "coin" ? C.yellow : kind === "dot" ? accent : mix(C.paper ?? "#FFFFFF", "#FFFFFF", 0.82)), line = mix(fill, "#1B2233", 0.45), lw = Math.max(1, iw * 0.035);
      if (img) return el("image", { href: img, x: l, y: u, width: iw, height: ih, preserveAspectRatio: "xMidYMid slice" }, G);
      if (kind === "dot") return el("circle", { r: iw / 2, fill }, G);
      if (kind === "coin") { el("circle", { r: iw / 2, fill, stroke: line, "stroke-width": lw }, G); return el("circle", { r: iw * 0.34, fill: "none", stroke: line, "stroke-width": lw }, G); }
      if (kind === "file") {
        const c = iw * 0.28; el("path", { d: `M${l},${u} H${-l - c} L${-l},${u + c} V${-u} H${l} Z`, fill, stroke: line, "stroke-width": lw, "stroke-linejoin": "round" }, G);
        return el("path", { d: `M${-l - c},${u} V${u + c} H${-l} ${[0.48, 0.64, 0.8].map((q) => `M${l * 0.64},${u + ih * q} H${-l * 0.6}`).join(" ")}`, fill: "none", stroke: line, "stroke-width": lw }, G);
      }
      el("rect", { x: l, y: u, width: iw, height: ih, rx: iw * 0.08, fill, stroke: line, "stroke-width": lw }, G);
      el("path", { d: kind === "mail" ? `M${l},${u + ih * 0.08} L0,${ih * 0.12} L${-l},${u + ih * 0.08}` : `M${l * 0.7},${-ih * 0.14} H${iw * 0.1} M${l * 0.7},${ih * 0.16} H${iw * 0.32}`, fill: "none", stroke: line, "stroke-width": lw, "stroke-linejoin": "round" }, G);
    };
    const rest = {}, air = []; for (const name in P) rest[name] = [];
    for (const it of items) {
      let leg = null; for (const L of it.legs) if (t >= L.t0) leg = L;
      if (!leg) { if (it.born === undefined) rest[it.home].push(it.slot); } else if (t >= leg.t1) rest[leg.b].push(leg.bs); else air.push(leg);
    }
    for (const name in P) {
      const p = P[name], x = val(p.x, t), y = val(p.y, t), w = pw(p), h = ph(p), col = p.color !== undefined ? val(p.color, t) : null, n = rest[name].length;
      if (p.box !== false) el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: size * 0.6, fill: col ?? C.paper ?? "#FFFFFF", "fill-opacity": col ? 0.1 : 0.45, stroke: col ?? C.grid, "stroke-width": Math.max(2, size * 0.07) }, g);
      const label = p.label !== undefined ? String(val(p.label, t)) : "", big = size * 1.75, by = p.labelAt === "bottom" ? y + h / 2 + big * 0.95 : y - h / 2 - size * 0.55, grp = (p.__grp ??= id("mksm")); let tx = x - w / 2;
      if (p.count !== false) {
        const at = { "font-size": big, "font-weight": 800, "font-family": o.font };
        tnode({ ...at, x: tx, y: by, fill: col ?? (n ? ink : soft), style: "font-feature-settings:'tnum'", "data-grp": grp }, fmt(n * (o.each ?? 1)), g);
        tx += (p.__cw ??= textW(g, fmt(cap[name] * (o.each ?? 1)), at)) + size * 0.45;
      }
      if (label) tnode({ x: tx, y: by, "font-size": size, "font-weight": 700, fill: p.count === false ? ink : soft, "data-grp": grp }, label, g);
      if ((p.layout ?? "grid") !== "in") for (const i of rest[name].sort((a, b) => a - b)) { const [sx, sy, r] = spot(name, i); thing(sx, sy, r, 1, 1); }
    }
    // In the air: a lifted curve, a turn on the way, and (into or out of an "in" place) growing or shrinking at the mouth.
    for (const L of air.sort((a, b) => a.t0 - b.t0)) {
      const u = (t - L.t0) / (L.t1 - L.t0), q = E.inOutCubic(clamp(u)), a = spot(L.a, L.as), b = spot(L.b, L.bs), d = Math.hypot(b[0] - a[0], b[1] - a[1]), j = L.as * 3 + L.bs, s = Math.sin(Math.PI * q);
      const c = [(a[0] + b[0]) / 2 + (rnd(j, 21) - 0.5) * d * 0.35, (a[1] + b[1]) / 2 - d * (o.arc ?? 0.22)], [x, y] = qb(a, c, b, q);
      const m = Math.min(P[L.a].layout === "in" ? clamp(q / 0.25) : 1, P[L.b].layout === "in" ? clamp((1 - q) / 0.25) : 1);
      thing(x, y, lerp(a[2], b[2], q) + s * (rnd(j, 23) - 0.5) * 70, (1 + 0.12 * s) * (0.25 + 0.75 * m), clamp(m * 2));
    }
  };

  // ── Gates: a crowd that is tested, gate by gate ───────────────────────────────────────────
  // gates: things fall through a row of tests; the ones that fail turn red and drop to the sides, the rest land in the tray.
  // { x, y (top left), w, h, total, label, gates: [{ label, left, at }] (left = how many are still in after this gate), or
  // items: [{ text, out }] (out = index of the gate that stops it; none = passes) instead of total and left, passLabel, things (most
  // things drawn, default 80), itemSize, at, step, spread, size, color, good, bad, fill, prefix, suffix }.
  function gatesPlan(o) {
    const n = o.gates.length, own = o.items?.length, N = own || o.total, D = own ? N : Math.min(N, o.things ?? 80);
    const left = own ? o.gates.map((_, i) => o.items.filter((x) => x.out === undefined || x.out > i).length) : o.gates.map((q) => q.left);
    // With totals only, the things drawn are a sample: each gate stops the same share of them as of the real number.
    const order = Array.from({ length: D }, (_, j) => j).sort((a, b) => rnd(a, 31) - rnd(b, 31)), keep = left.map((v) => (v ? Math.max(1, Math.round((D * v) / N)) : 0)), rank = []; order.forEach((j, r) => { rank[j] = r; });
    const T = Array.from({ length: D }, (_, j) => { const out = own ? o.items[j].out ?? n : keep.findIndex((k) => rank[j] >= k); return { j, text: own ? o.items[j].text : undefined, out: out < 0 ? n : out, spots: [] }; });
    const at = o.at ?? (o.show?.[0] ?? 0) + 0.3, step = o.step ?? 1.3, times = []; o.gates.forEach((q, i) => times.push(q.at ?? (i ? times[i - 1] + step : at + 1.3)));
    // Rank at every stage, in order, and the place in the heap (left or right) for the ones that fall out.
    const sizes = []; for (let i = 0; i <= n; i++) { const inn = T.filter((q) => q.out >= i); inn.forEach((q, r) => { q.spots[i] = r; }); sizes.push(inn.length); }
    return { n, N, D, T, left, times, at, sizes, spread: o.spread ?? 0.6, heap: [0, 0] };
  }
  draw.gates = (o, t, g) => {
    const Q = (o.__gates ??= gatesPlan(o)), { n, N, D, T, left, times, sizes, spread } = Q, size = o.size ?? 24 * K, x = o.x ?? W * 0.08, y = o.y ?? H * 0.14, w = o.w ?? W * 0.84, h = o.h ?? H * 0.72;
    const ink = o.color ?? C.ink, soft = o.soft ?? C.soft, good = o.good ?? C.green, bad = o.bad ?? C.red, fill = o.fill ?? C.paper ?? "#FFFFFF", fmt = fmtOf(o), grp = (o.__grp ??= id("mkgt"));
    const cx = x + w / 2, iw = w * 0.7, sw = (w - iw) / 2, head = size * 2.6, foot = size * 2.6, gap = (h - head - foot) / (n + 1.9), first = gap * 1.9, floor = y + h, lineY = (i) => y + head + first + gap * i;   // the first space is taller: the whole crowd waits there
    // The size of one thing: as large as asked, or smaller so the whole crowd fits above the first gate.
    if (!Q.s) { let s = o.itemSize ?? 42 * K; const room = first - size * 1.1; while (s > 4 && Math.floor(iw / (s * 1.14)) * Math.floor(Math.max(0, room) / (s * 1.14)) < D) s *= 0.96; Q.s = s; }
    const s = Q.s, p1 = s * 1.14, cols = Math.max(1, Math.floor(iw / p1)), hc = Math.max(1, Math.floor((sw * 0.92) / (s * 1.02)));
    const spot = (i, r) => { const m = sizes[i], rows = Math.ceil(m / cols), row = Math.floor(r / cols), inRow = row === rows - 1 ? m - row * cols : cols, base = i < n ? lineY(i) - size * 0.85 : floor - size * 0.5; return [cx + ((r % cols) - (inRow - 1) / 2) * p1, base - s / 2 - (rows - 1 - row) * p1]; };
    if (!Q.heaped) {
      // Heap places are given in the order the things fall, on the side they are nearer to.
      const outs = T.filter((q) => q.out < n).sort((a, b) => a.out - b.out || a.j - b.j), c = [0, 0];
      for (const q of outs) { const side = spot(q.out, q.spots[q.out])[0] < cx ? 0 : 1; q.side = side; q.slot = c[side]++; }
      const rows = Math.ceil(Math.max(...c) / hc) || 1; Q.hy = Math.min(s * 0.86, (h - head - s) / rows); Q.heaped = true;
    }
    const heap = (q) => [(q.side ? x + w - sw * 0.5 : x + sw * 0.5) + ((q.slot % hc) - (hc - 1) / 2) * s * 1.02 + (rnd(q.j, 41) - 0.5) * s * 0.2, floor - s / 2 - Math.floor(q.slot / hc) * Q.hy];
    const lag = (q, i) => (sizes[i] > 1 ? (q.spots[i] / (sizes[i] - 1)) * spread : 0), FLY = 0.55;
    const come = (q) => Q.at + lag(q, 0), leave = (q, i) => times[i] + lag(q, i);
    // Lines and tray first, the things on them, the labels on top.
    const enter = E.outCubic(clamp((t - (o.show?.[0] ?? 0)) / 0.5)), through = left.map((v, i) => { const ok = T.filter((q) => q.out > i); return ok.length ? Math.round((v * ok.filter((q) => t >= leave(q, i) + FLY * 0.5).length) / ok.length) : 0; });
    const tray = lineY(n - 1) + size * 1.1, done = t >= times[n - 1] + spread + FLY;
    el("rect", { x: cx - iw / 2, y: tray, width: iw, height: floor - tray, rx: size * 0.5, fill: good, "fill-opacity": 0.1, stroke: through[n - 1] || done ? good : soft, "stroke-opacity": through[n - 1] || done ? 1 : 0.4, "stroke-width": Math.max(2, size * 0.08), opacity: enter.toFixed(3) }, g);
    for (let i = 0; i < n; i++) { const on = t >= times[i] - 0.1 && t < times[i] + spread + FLY; el("line", { x1: cx - (iw / 2) * enter, x2: cx + (iw / 2) * enter, y1: lineY(i), y2: lineY(i), stroke: on ? ink : soft, "stroke-opacity": on ? 1 : 0.45, "stroke-width": size * (on ? 0.14 : 0.09), "stroke-linecap": "round" }, g); }
    const thing = (q, px, py, rot, state, op) => {
      const G = el("g", { transform: `translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${rot.toFixed(2)})`, opacity: op < 1 ? op.toFixed(3) : null }, g), c = state === "bad" ? bad : state === "good" ? good : soft;
      el("rect", { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * 0.2, fill: state ? mix(c, fill, 0.68) : fill, stroke: c, "stroke-width": Math.max(1.5, s * 0.05), "stroke-opacity": state ? 1 : 0.7 }, G);
      if (q.text !== undefined) tnode({ x: 0, y: s * 0.03, "font-size": s * (String(q.text).length > 2 ? 0.4 : 0.5), "font-weight": 800, fill: ink, "text-anchor": "middle", "dominant-baseline": "central", "data-grp": grp }, String(q.text), G);
    };
    const crowd = []; for (const q of T) if (t >= come(q)) { let i = 0; while (i < n && t >= leave(q, i)) { if (q.out === i) break; i++; } crowd.push([q, i]); }
    for (const [q, i] of crowd) {
      const to = spot(i, q.spots[i]);
      if (i < n && q.out === i && t >= leave(q, i)) {   // stopped: a small hop, out to the side, down onto the heap
        const u = clamp((t - leave(q, i)) / 0.8), b = heap(q), lift = Math.sin(Math.PI * Math.min(1, u * 2)) * s * 0.5;
        thing(q, lerp(to[0], b[0], E.outCubic(u)), lerp(to[1], b[1], u * u) - lift, (rnd(q.j, 43) - 0.5) * 60 * E.outCubic(u), "bad", u < 1 ? 1 : 0.75);
      } else {
        const u = clamp((t - (i ? leave(q, i - 1) : come(q))) / FLY), a = i ? spot(i - 1, q.spots[i - 1]) : [to[0], Math.min(to[1], y + head + s * 0.6)];
        thing(q, lerp(a[0], to[0], E.inOutCubic(u)), lerp(a[1], to[1], E.inCubic(u)), 0, i === n ? "good" : null, i ? 1 : clamp(u * 3));
      }
    }
    // Header: how many there are.
    const inN = Math.round((N * crowd.length) / D), bigA = { "font-size": size * 1.9, "font-weight": 800 }, word = (cxx, yy, num, label, col, op = 1) => {
      const gapW = size * 0.45, nw = textW(g, fmt(num), bigA), lw = label ? textW(g, label, { "font-size": size, "font-weight": 700 }) + gapW : 0, x0 = cxx - (nw + lw) / 2;
      tnode({ ...bigA, x: x0, y: yy, fill: col, "data-grp": grp, opacity: op < 1 ? op.toFixed(3) : null }, fmt(num), g);
      if (label) tnode({ x: x0 + nw + gapW, y: yy, "font-size": size, "font-weight": 700, fill: soft, "data-grp": grp, opacity: op < 1 ? op.toFixed(3) : null }, label, g);
    };
    word(cx, y + size * 1.7, inN, o.label !== undefined ? String(val(o.label, t)) : "", ink, enter);
    word(cx, tray + size * 2.05, through[n - 1], o.passLabel !== undefined ? String(val(o.passLabel, t)) : "", through[n - 1] ? good : soft, enter);
    // Each gate's plate: its name, and how many got through once it has been used.
    o.gates.forEach((q, i) => {
      const yy = lineY(i), used = t >= times[i], txt = String(val(q.label ?? `${i + 1}`, t)), A = { "font-size": size, "font-weight": 700 }, tw = textW(g, txt, A), nw = textW(g, fmt(left[i]), { ...A, "font-weight": 800 }) + size * 0.6, pw = tw + size * 1.4 + nw;
      const pg = el("g", { opacity: enter.toFixed(3) }, g), on = used && t < times[i] + spread + FLY;
      el("rect", { x: cx - pw / 2, y: yy - size * 0.8, width: pw, height: size * 1.6, rx: size * 0.8, fill: mix(fill, C.bg, 0.2), stroke: on ? ink : soft, "stroke-width": size * 0.07 }, pg);
      tnode({ ...A, x: cx - pw / 2 + size * 0.7, y: yy, fill: ink, "dominant-baseline": "central", "data-grp": grp }, txt, pg);
      tnode({ ...A, "font-weight": 800, x: cx + pw / 2 - size * 0.7, y: yy, fill: used ? good : soft, "text-anchor": "end", "dominant-baseline": "central", "data-grp": grp }, used ? fmt(through[i]) : "–", pg);
    });
  };

  // ── X-ray: the inside behind the outside ──────────────────────────────────────────────────
  // xray: two pictures of the same thing in the same place; the second shows through the first. { src (outside), inside, x, y (top
  // left), w, h, rx, crop, insideCrop: [u, v, w, h] (the part of each picture to show, so the two line up), fx: scan/lens/fade, dir,
  // at, dur, close, ghost (how much of the outside stays visible, 0–1), lens: [u, v] or [[t, [u, v]], …], r, marks: [{ u, v, text,
  // at, side, lx, ly }], size, accent, credit }.
  const XRAY_FX = ["scan", "lens", "fade"], DIRS = ["down", "up", "right", "left"];
  draw.xray = (o, t, g) => {
    const t0 = o.show?.[0] ?? 0, fx = o.fx ?? "scan", at = o.at ?? t0 + 1, dur = o.dur ?? (fx === "lens" ? 0.5 : 1.6), x = val(o.x ?? 0, t), y = val(o.y ?? 0, t), w = val(o.w ?? W, t), h = val(o.h ?? H, t), accent = o.accent ?? C.accent ?? C.teal, size = o.size ?? 24 * K, ghost = o.ghost ?? 0;
    const p = E.inOutSine(clamp((t - at) / dur)) * (1 - (o.close !== undefined ? E.inOutSine(clamp((t - o.close) / dur)) : 0)), defs = el("defs", {}, g);
    const bid = id("mkxb"); el("rect", { x, y, width: w, height: h, rx: o.rx ?? 0 }, el("clipPath", { id: bid }, defs));
    const box = el("g", { "clip-path": `url(#${bid})` }, g);
    // A picture whose crop region is centred in the box and covers it, without stretching.
    const pic = (file, dim, crop, parent, op = 1) => {
      const [u, v, cw, ch] = crop ?? [0, 0, 1, 1], [nw, nh] = dim ?? [w, h], k = Math.max(w / (cw * nw), h / (ch * nh));
      el("image", { href: window.MK_IMAGES[file], x: x + w / 2 - (u + cw / 2) * nw * k, y: y + h / 2 - (v + ch / 2) * nh * k, width: nw * k, height: nh * k, preserveAspectRatio: "none", opacity: op < 1 ? op.toFixed(3) : null }, parent);
    };
    pic(o.outImg, o.outDim, o.crop, box);
    const L = fx === "lens" ? (isKeysOf(o.lens) ? val(o.lens, t) : o.lens ?? [0.5, 0.5]) : null, R = (o.r ?? Math.min(w, h) * 0.24) * (fx === "lens" ? p : 1), lx = L ? x + L[0] * w : 0, ly = L ? y + L[1] * h : 0, dir = o.dir ?? "down";
    if (p > 0.001) {
      let parent = box;
      if (fx !== "fade") {
        const cid = id("mkxr"), cp = el("clipPath", { id: cid }, defs);
        if (fx === "lens") el("circle", { cx: lx, cy: ly, r: R }, cp);
        else el("rect", dir === "down" ? { x, y, width: w, height: h * p } : dir === "up" ? { x, y: y + h * (1 - p), width: w, height: h * p } : dir === "right" ? { x, y, width: w * p, height: h } : { x: x + w * (1 - p), y, width: w * p, height: h }, cp);
        parent = el("g", { "clip-path": `url(#${cid})` }, box);
      }
      pic(o.inImg, o.inDim, o.insideCrop, parent, fx === "fade" ? p : 1);
      if (ghost > 0) pic(o.outImg, o.outDim, o.crop, parent, ghost * (fx === "fade" ? p : 1));
      if (fx === "scan" && p < 0.999) {   // the scanning line, with a glow that trails behind it
        const hz = dir === "down" || dir === "up", pos = hz ? (dir === "down" ? y + h * p : y + h * (1 - p)) : dir === "right" ? x + w * p : x + w * (1 - p), back = dir === "down" || dir === "right" ? -1 : 1, band = (hz ? h : w) * 0.12, gid = id("mkxg"), gr = el("linearGradient", { id: gid, ...(hz ? { x1: 0, x2: 0, y1: back < 0 ? 1 : 0, y2: back < 0 ? 0 : 1 } : { y1: 0, y2: 0, x1: back < 0 ? 1 : 0, x2: back < 0 ? 0 : 1 }) }, defs);
        el("stop", { offset: 0, "stop-color": accent, "stop-opacity": 0.45 }, gr); el("stop", { offset: 1, "stop-color": accent, "stop-opacity": 0 }, gr);
        el("rect", hz ? { x, y: back < 0 ? pos - band : pos, width: w, height: band, fill: `url(#${gid})` } : { x: back < 0 ? pos - band : pos, y, width: band, height: h, fill: `url(#${gid})` }, box);
        el("line", hz ? { x1: x, x2: x + w, y1: pos, y2: pos, stroke: accent, "stroke-width": 4 * K } : { x1: pos, x2: pos, y1: y, y2: y + h, stroke: accent, "stroke-width": 4 * K }, box);
      }
      if (fx === "lens") { el("circle", { cx: lx, cy: ly, r: R, fill: "none", stroke: "#FFFFFF", "stroke-width": 7 * K, filter: shadow(g, 6 * K, 10 * K, 0.4) }, g); el("circle", { cx: lx, cy: ly, r: Math.max(0, R - 5 * K), fill: "none", stroke: accent, "stroke-width": 2.5 * K }, g); }
    }
    // Call-outs on the inside: a dot, a line and a label beside the picture.
    for (const m of o.marks ?? []) {
      const q = E.outCubic(clamp((t - (m.at ?? at + dur)) / 0.45)) * (o.close !== undefined ? 1 - clamp((t - o.close) / 0.3) : 1); if (q <= 0) continue;
      const mx = x + m.u * w, my = y + m.v * h, left = (m.side ?? (m.u < 0.5 ? "left" : "right")) === "left", ex = m.lx ?? (left ? x - size : x + w + size), ey = m.ly ?? my, grp = (m.__grp ??= id("mkxm"));
      el("line", { x1: mx, y1: my, x2: lerp(mx, ex, q), y2: lerp(my, ey, q), stroke: accent, "stroke-width": 3 * K, "stroke-linecap": "round" }, g);
      el("circle", { cx: mx, cy: my, r: 7 * K * q, fill: accent, stroke: "#FFFFFF", "stroke-width": 2.5 * K }, g);
      // A label wider than the space beside the picture shrinks to fit (font widths differ between systems).
      const tx = ex + (left ? -1 : 1) * size * 0.4, room = (left ? tx : W - tx) - 20; let fs = size; while (fs > size * 0.4 && textW(g, m.text, { "font-size": fs, "font-weight": 700 }) > room) fs *= 0.96;
      tnode({ x: tx, y: ey, "font-size": fs, "font-weight": 700, fill: o.color ?? C.ink, "text-anchor": left ? "end" : "start", "dominant-baseline": "central", opacity: clamp((q - 0.5) * 2).toFixed(3), "data-grp": grp }, m.text, g);
    }
    if (o.credit) tnode({ x: W - 20, y: o.creditY ?? H - 16, "font-size": o.creditSize ?? 15, "font-weight": 500, fill: o.creditColor ?? C.ink, "fill-opacity": 0.85, "text-anchor": "end" }, o.credit, g);
  };

  // ── Scene check ───────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) {
    if (o.type === "flow") {
      const ids = new Set((o.nodes ?? []).map((n, i) => n.id ?? `n${i}`));
      if (!ids.size) throw new Error("flow: give nodes: [{ id, label, x, y }, …]");
      for (const n of o.nodes) if (n.shape && !SHAPES.includes(n.shape)) throw new Error(`flow: unknown node shape "${n.shape}" (${SHAPES.join(", ")})`);
      for (const e of o.edges ?? []) for (const end of [e.from, e.to]) if (!ids.has(end)) throw new Error(`flow: edge refers to an unknown node "${end}"`);
    }
    if (o.type === "code") {
      if (o.code === undefined) throw new Error('code: give code: "…" or [[t, "…"], …]');
      if (o.lang && !LANGS.includes(o.lang)) throw new Error(`code: unknown lang "${o.lang}" (${LANGS.join(", ")})`);
    }
    if (o.type === "explode") {
      if (!Array.isArray(o.layers) || !o.layers.length) throw new Error("explode: give layers: [{ region: [x, y, w, h], label }, …]");
      for (const L of o.layers) if (L.region && !(L.region.length === 4 && L.region.every((v) => v >= 0 && v <= 1))) throw new Error(`explode: region ${JSON.stringify(L.region)} must be four numbers from 0 to 1`);
    }
    if (o.type === "gates") {
      if (!Array.isArray(o.gates) || !o.gates.length) throw new Error("gates: give gates: [{ label, left }, …]");
      if (o.items) {
        if (o.items.length > 160) throw new Error(`gates: ${o.items.length} items is too many to draw (160 at most); give total and left instead`);
        for (const q of o.items) if (q.out !== undefined && !(Number.isInteger(q.out) && q.out >= 0 && q.out < o.gates.length)) throw new Error(`gates: item "${q.text}": out must be the index of a gate (0 to ${o.gates.length - 1})`);
      } else {
        if (!(Number.isInteger(o.total) && o.total > 0)) throw new Error("gates: give total (a whole number above 0), or items");
        if (o.things !== undefined && !(Number.isInteger(o.things) && o.things > 0 && o.things <= 160)) throw new Error("gates: things must be a whole number from 1 to 160");
        let prev = o.total; o.gates.forEach((q, i) => { if (!(Number.isInteger(q.left) && q.left >= 0 && q.left <= prev)) throw new Error(`gates: gate ${i + 1} ("${q.label}") needs left: a whole number from 0 to ${prev}`); prev = q.left; });
      }
      const tm = gatesPlan(o).times; for (let i = 1; i < tm.length; i++) if (!(tm[i] > tm[i - 1])) throw new Error(`gates: gate ${i + 1} must come after gate ${i}`);
    }
    if (o.type === "xray") {
      if (!o.inside) throw new Error("xray: give src (the outside) and inside (two picture files)");
      if (o.fx && !XRAY_FX.includes(o.fx)) throw new Error(`xray: unknown fx "${o.fx}" (${XRAY_FX.join(", ")})`);
      if (o.dir && !DIRS.includes(o.dir)) throw new Error(`xray: unknown dir "${o.dir}" (${DIRS.join(", ")})`);
      for (const c of [o.crop, o.insideCrop]) if (c && !(c.length === 4 && c.every((v) => v >= 0 && v <= 1) && c[2] > 0 && c[3] > 0)) throw new Error(`xray: crop ${JSON.stringify(c)} must be [u, v, w, h] from 0 to 1`);
    }
    if ((o.type === "code" || o.type === "terminal") && o.marks) {
      const lines = o.type === "code" ? (isKeysOf(o.code) ? o.code.map((v) => v[1]) : [o.code]).flatMap((s) => String(s).replace(/\t/g, "  ").split("\n")) : termRows(o).map((r) => r.done ?? r.text);
      for (const m of o.marks) if (!m.text || !lines.some((l) => l.includes(m.text))) throw new Error(`${o.type}: marks: no line contains "${m.text}"`);
    }
    if (o.type === "stream") {
      if (!Array.isArray(o.places) || !o.places.length) throw new Error("stream: give places: [{ id, x, y, w, h, start }, …]");
      const ids = new Set();
      o.places.forEach((p, i) => {
        p.id ??= `p${i}`; p.__i = i * 17; if (ids.has(p.id)) throw new Error(`stream: two places are called "${p.id}"`); ids.add(p.id);
        if (p.x === undefined || p.y === undefined) throw new Error(`stream: place "${p.id}" needs x and y`);
        if (p.layout && !STREAM_LAYOUTS.includes(p.layout)) throw new Error(`stream: unknown layout "${p.layout}" (${STREAM_LAYOUTS.join(", ")})`);
        if (p.labelAt && !["top", "bottom"].includes(p.labelAt)) throw new Error(`stream: place "${p.id}": labelAt is "top" or "bottom"`);
        if (p.start !== undefined && !(Number.isInteger(p.start) && p.start >= 0)) throw new Error(`stream: place "${p.id}": start must be a whole number`);
      });
      for (const m of o.moves ?? []) {
        for (const end of [m.from, m.to]) if (!ids.has(end)) throw new Error(`stream: a move refers to an unknown place "${end}"`);
        if (!Number.isFinite(m.at)) throw new Error("stream: each move needs at");
        if (m.n !== undefined && !(Number.isInteger(m.n) && m.n > 0)) throw new Error("stream: a move's n must be a whole number above 0");
      }
      if (typeof o.item === "string" && !STREAM_ITEMS.includes(o.item)) throw new Error(`stream: unknown item "${o.item}" (${STREAM_ITEMS.join(", ")})`);
      const total = (o.__stream = streamPlan(o)).items.length;
      if (total > 300) throw new Error(`stream: ${total} things is too many to draw (300 at most); let each one stand for more with each: 10`);
    }
    if (o.type === "swap") {
      if (o.text === undefined) throw new Error('swap: give text: [[t, "fast"], [t2, "simple"], …]');
      if (o.fx && !SWAP_FX.includes(o.fx)) throw new Error(`swap: unknown fx "${o.fx}" (${SWAP_FX.join(", ")})`);
    }
    if (o.type === "terminal") {
      if (!Array.isArray(o.lines) || !o.lines.length) throw new Error('terminal: give lines: [{ cmd: "npm install", out: ["…"] }, …]');
      for (const e of o.lines) if (e.cmd === undefined && !e.out && !e.spin) throw new Error("terminal: each line needs cmd, out or spin");
    }
    if (["donut", "funnel", "slope"].includes(o.type)) {
      if (!Array.isArray(o.data) || !o.data.length) throw new Error(`${o.type}: give data: [{ label, ${o.type === "slope" ? "from, to" : "value"} }, …]`);
      for (const d of o.data) if (o.type === "slope" ? !(Number.isFinite(d.from) && Number.isFinite(d.to)) : !(Number.isFinite(d.value) && d.value >= 0)) throw new Error(`${o.type}: "${d.label}" needs ${o.type === "slope" ? "numeric from and to" : "a value of 0 or more"}`);
    }
    if (o.type === "funnel" && o.times && o.times.length !== o.data.length) throw new Error(`funnel: times has ${o.times.length} entries for ${o.data.length} stages`);
    if (o.type === "gauge" && o.bands) for (let i = 1; i < o.bands.length; i++) if (!(o.bands[i].to > o.bands[i - 1].to)) throw new Error("gauge: bands must be in rising order of `to`");
    if (o.type === "race") {
      if (!o.series?.length) throw new Error("race: give series: [{ label, values: [...] }, …]");
      const n = o.keys?.length ?? o.series[0].values?.length;
      for (const s of o.series) if (s.values?.length !== n) throw new Error(`race: "${s.label}" has ${s.values?.length ?? 0} values for ${n} periods`);
      if (o.times && o.times.length !== n) throw new Error(`race: times has ${o.times.length} entries for ${n} periods`);
    }
  }
})();
