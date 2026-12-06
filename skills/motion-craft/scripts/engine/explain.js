// Explainer elements (2.6): how-it-works diagrams and developer content. Loaded after elements.js (whose helpers it uses) and
// before fx.js (whose scene check must already see these types). A scene that uses none of them draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, draw, mix } = MK, { id, shadow, textW, arrive, tnode, clamp, lerp, K, DISPLAY, E } = MK.story;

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

  // ── Scene check ───────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) {
    if (o.type === "flow") {
      const ids = new Set((o.nodes ?? []).map((n, i) => n.id ?? `n${i}`));
      if (!ids.size) throw new Error("flow: give nodes: [{ id, label, x, y }, …]");
      for (const n of o.nodes) if (n.shape && !SHAPES.includes(n.shape)) throw new Error(`flow: unknown node shape "${n.shape}" (${SHAPES.join(", ")})`);
      for (const e of o.edges ?? []) for (const end of [e.from, e.to]) if (!ids.has(end)) throw new Error(`flow: edge refers to an unknown node "${end}"`);
    }
    if (o.type === "race") {
      if (!o.series?.length) throw new Error("race: give series: [{ label, values: [...] }, …]");
      const n = o.keys?.length ?? o.series[0].values?.length;
      for (const s of o.series) if (s.values?.length !== n) throw new Error(`race: "${s.label}" has ${s.values?.length ?? 0} values for ${n} periods`);
      if (o.times && o.times.length !== n) throw new Error(`race: times has ${o.times.length} entries for ${n} periods`);
    }
  }
})();
