// Illustrated elements (2.9): a picture per sentence (storybook), a cut-out object that acts (cutout) and a mascot made of your own
// pictures (mascot with poses). Loaded after elements.js and explain.js and before fx.js. A scene that uses none of them draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, draw, mix } = MK, { id, clamp, lerp, rnd, isKeys, K, E, shadow } = MK.story;
  const MOVES = ["still", "drop", "shake", "turn", "bounce"], SHADES = ["top", "bottom", "both", "none"];
  const pic = (file, x, y, w, h, fit, parent, extra = {}) => el("image", { href: window.MK_IMAGES[file], x, y, width: w, height: h, preserveAspectRatio: fit, ...extra }, parent);

  // ── Storybook ─────────────────────────────────────────────────────────────────────────────
  // storybook: one full picture per sentence, crossfading, under a slow camera. { pages: [{ src, at, focus: [u, v], zoom, credit }], x, y, w, h, rx,
  // zoom (how far the camera moves in on each page, 0.1 = 10%), drift (px), fade (seconds), creditSize, creditY, shade: top/bottom/both/none, shadeOpacity, shadeColor }.
  // Odd pages move in, even pages move out, so two neighbours never repeat the same move.
  draw.storybook = (o, t, g) => {
    const x = val(o.x ?? 0, t), y = val(o.y ?? 0, t), w = val(o.w ?? W, t), h = val(o.h ?? H, t), t0 = o.show?.[0] ?? 0, fade = o.fade ?? 0.5, P = o.pages, at = P.map((p, i) => p.at ?? (i ? t0 + i * 3 : t0));
    const defs = el("defs", {}, g), cid = id("mksb"); el("rect", { x, y, width: w, height: h, rx: o.rx ?? 0 }, el("clipPath", { id: cid }, defs));
    const box = el("g", { "clip-path": `url(#${cid})` }, g), last = Math.min(o.show?.[1] ?? 1e9, at.at(-1) + 6);
    let now = 0; while (now + 1 < P.length && t >= at[now + 1]) now++;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], from = i ? at[i] : t0, to = i + 1 < P.length ? at[i + 1] + fade : last;
      if (i < now - 1 || i > now || (i < now && t > to)) continue;
      const k = clamp((t - from) / Math.max(0.5, to - from)), z = p.zoom ?? o.zoom ?? 0.1, s = 1.03 + z * (i % 2 ? 1 - k : k), d = (o.drift ?? 14 * K) * (i % 2 ? 1 : -1) * (k - 0.5), [u, v] = p.focus ?? [0.5, 0.5], cx = x + u * w, cy = y + v * h;
      const op = i ? clamp((t - from) / fade) : 1, pg = el("g", { opacity: op < 1 ? op.toFixed(3) : null, transform: `translate(${(cx + d).toFixed(2)} ${cy.toFixed(2)}) scale(${s.toFixed(5)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})` }, box);
      pic(o.pageImgs[i], x, y, w, h, "xMidYMid slice", pg, { "data-page": i + 1 });
    }
    // A shade under the text, so white words stay readable on any picture.
    const shade = o.shade ?? "top", so = o.shadeOpacity ?? 0.66, sc = o.shadeColor ?? "#12100A";
    for (const side of shade === "both" ? ["top", "bottom"] : shade === "none" ? [] : [shade]) {
      const gid = id("mksg"), top = side === "top", gr = el("linearGradient", { id: gid, x1: 0, x2: 0, y1: top ? 0 : 1, y2: top ? 1 : 0 }, defs);
      for (const [off, a] of [[0, so], [0.55, so * 0.5], [1, 0]]) el("stop", { offset: off, "stop-color": sc, "stop-opacity": a.toFixed(3) }, gr);
      el("rect", { x, y: top ? y : y + h * 0.56, width: w, height: h * 0.44, fill: `url(#${gid})` }, box);
    }
    const cr = P[now].credit; if (cr) { const fs = o.creditSize ?? 16 * K, n = el("text", { x: x + w - fs * 1.4, y: o.creditY ?? y + h - fs * 1.2, "font-size": fs, "font-weight": 600, fill: "#FFFFFF", stroke: "#12100A", "stroke-opacity": 0.6, "stroke-width": fs * 0.22, "stroke-linejoin": "round", "paint-order": "stroke", "text-anchor": "end", "data-grp": "credit" }, box); n.textContent = cr; }
  };

  // ── Cut-out object ────────────────────────────────────────────────────────────────────────
  // cutout: a picture with a transparent background, standing on the ground and acting. { src, x, y (the ground point under it), size (height),
  // w (box width, default size × 1.6), move: "still" | [[t, "drop"], [t2, "shake"], …], tilt, flip, shadow, spot: color or { color, r } (a soft disc
  // behind it), pull: { src, at, n, size, spread, to, step, dur, angle } (copies of a small
  // picture fly in and stick to it; to: [[right, up], …] in heights of the object, from the ground point, names the exact places) }.
  // A move plays from its own time; after "drop", "shake" and "bounce" the object rests, "turn" keeps rocking.
  const moveAt = (name, q) => {
    if (name === "drop") { const a = 0.42, b = 0.2, c = 0.13; return q < a ? { dy: -1.9 * (1 - (q / a) ** 2) } : q < a + b ? { dy: -0.12 * Math.sin((Math.PI * (q - a)) / b), sq: 0.1 * Math.exp(-9 * (q - a)) } : q < a + b + c ? { dy: -0.035 * Math.sin((Math.PI * (q - a - b)) / c) } : {}; }
    if (name === "shake") { const k = clamp(q / 0.15) * clamp((1.3 - q) / 0.4); return { dx: 0.055 * Math.sin(q * 11) * k, rot: 4 * Math.sin(q * 11) * k }; }
    if (name === "bounce") { const p = q / 0.5; return p < 2 ? { dy: -0.16 * Math.abs(Math.sin(Math.PI * p)) * (p < 1 ? 1 : 0.45), sq: 0.07 * Math.abs(Math.cos(Math.PI * p)) ** 8 } : {}; }
    if (name === "turn") return { rot: 13 * Math.sin(q * 1.25) };
    return {};
  };
  draw.cutout = (o, t, g) => {
    const size = val(o.size ?? 300 * K, t), x = val(o.x ?? W / 2, t), y = val(o.y ?? H * 0.75, t), bw = o.w ?? size * 1.6, t0 = o.show?.[0] ?? 0;
    const keys = isKeys(o.move) ? o.move : [[t0, o.move ?? "still"]]; let i = -1; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    // Before a first "drop" the object is not on the stage yet.
    if (i < 0 && keys[0][1] === "drop") return;
    const m = i < 0 ? {} : moveAt(keys[i][1], t - keys[i][0]), breathe = o.breathe === false ? 0 : 0.008 * Math.sin(t * 1.9), lift = clamp(-(m.dy ?? 0) / 0.6), sq = m.sq ?? 0;
    const spot = o.spot ? (typeof o.spot === "string" ? { color: o.spot } : o.spot) : null;
    if (spot) el("circle", { cx: x, cy: y - size * 0.46, r: (spot.r ?? size * 0.74) * (0.8 + 0.2 * E.outCubic(clamp((t - t0) / 0.6)) + 0.008 * Math.sin(t)), fill: spot.color ?? C.accent ?? C.teal, opacity: spot.opacity ?? 0.2 }, g);
    if (o.shadow !== false) { const gid = id("mkct"), gr = el("radialGradient", { id: gid }, el("defs", {}, g)); el("stop", { offset: 0, "stop-color": "#0B1020", "stop-opacity": 0.34 }, gr); el("stop", { offset: 1, "stop-color": "#0B1020", "stop-opacity": 0 }, gr); el("ellipse", { cx: x + (m.dx ?? 0) * size, cy: y, rx: (o.shadowW ?? Math.min(bw * 0.5, size * 0.56)) * (1 - 0.45 * lift), ry: size * 0.06 * (1 - 0.3 * lift), fill: `url(#${gid})`, opacity: (1 - 0.75 * lift).toFixed(3) }, g); }
    const body = el("g", { transform: `translate(${(x + (m.dx ?? 0) * size).toFixed(2)} ${(y + (m.dy ?? 0) * size).toFixed(2)}) rotate(${((o.tilt ?? 0) + (m.rot ?? 0)).toFixed(3)} 0 ${(-size * 0.08).toFixed(1)}) scale(${((o.flip ? -1 : 1) * (1 + sq * 0.8)).toFixed(4)} ${((1 - sq) * (1 + breathe)).toFixed(4)})` }, g);
    pic(o.cutImg, -bw / 2, -size, bw, size, "xMidYMax meet", body);
    const p = o.pull; if (!p) return;
    const n = p.to?.length ?? p.n ?? 5, pa = p.at ?? t0 + 0.6, ps = p.size ?? size * 0.34, step = p.step ?? 0.14, dur = p.dur ?? 0.75, [sx, sy] = p.spread ?? [0.42, 0.34], seed = o.seed ?? 1;
    for (let j = 0; j < n; j++) {
      const q = clamp((t - pa - j * step) / dur); if (q <= 0) continue;
      // Landing points sit around the object; each copy comes from outside the frame on its own side, slowly first and then fast.
      const a = ((j + 0.5) / n) * 2 * Math.PI + 0.5 * (rnd(j, seed) - 0.5), ex = x + (p.to ? p.to[j][0] : Math.cos(a) * sx) * size, ey = y + (p.to ? -p.to[j][1] : Math.sin(a) * sy - 0.48) * size, far = Math.hypot(W, H) * 0.62, bx = x + Math.cos(a) * far, by = y - size * 0.48 + Math.sin(a) * far, k = q ** 2.6, wob = Math.sin((t + j) * 8) * (1 - k);
      const px = lerp(bx, ex, k) + wob * ps * 0.12 + (m.dx ?? 0) * size * (q >= 1 ? 1 : 0), py = lerp(by, ey, k) + (q >= 1 ? (m.dy ?? 0) * size : 0), rot = (p.angle ?? (a * 180) / Math.PI + 90) + (rnd(j, seed + 2) - 0.5) * 50 + (1 - k) * 80 + wob * 14;
      pic(o.pullImg, -ps / 2, -ps / 2, ps, ps, "xMidYMid meet", el("g", { transform: `translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${rot.toFixed(2)})`, opacity: clamp(q * 8).toFixed(3), filter: shadow(g, 4 * K, 4 * K, 0.22) }, g));
    }
  };

  // ── Mascot made of pictures ───────────────────────────────────────────────────────────────
  // mascot with poses: { poses: { curious: "img/a.png", explain: "img/b.png", … }, pose: [[t, "curious"], …], … }. Your own character, one cut-out
  // picture per pose, feet at the bottom edge. Pose changes hop and squash, it breathes and nods while it talks; say and bubble work as for the drawn kinds.
  MK.mascots.pictures = {
    head: [0, -1010], mouth: [0, -640],
    draw(g, P, o, t) {
      const keys = isKeys(o.pose) ? o.pose : [[o.show?.[0] ?? 0, o.pose ?? Object.keys(o.poses)[0]]]; let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
      const [t0, t1] = o.show ?? [0, 1e9], ranges = !o.talk ? [] : o.talk === true ? [[t0, t1]] : o.talk;
      // Picture mascots lack a separate mouth, so use a smooth speech-window envelope instead of 5 Hz syllable chatter.
      let talking = 0; for (const [a, b] of ranges) talking = Math.max(talking, clamp((t - a) / 0.18) * clamp((b - t) / 0.18));
      const q = t - keys[i][0], hop = i && q < 0.34 ? 90 * Math.sin((Math.PI * q) / 0.34) : 0, nod = talking * 1.25 * Math.sin(t * 2.2), air = clamp((P.hop + hop) / 260);
      el("ellipse", { cx: 0, cy: P.hop, rx: 250 * (1 - 0.35 * air), ry: 28 * (1 - 0.3 * air), fill: "#0B1020", opacity: (0.22 * (1 - 0.5 * air)).toFixed(3) }, g);
      const body = el("g", { transform: `translate(0 ${(-hop).toFixed(2)}) rotate(${(0.35 * P.lean + nod).toFixed(2)} 0 -60) scale(${P.sx.toFixed(4)} ${(P.sy * (1 + 0.005 * talking * Math.sin(t * 3.2))).toFixed(4)})` }, g);
      pic(o.poseImgs[keys[i][1]], -900, -1000, 1800, 1000, "xMidYMax meet", body, { "data-pose": keys[i][1] });
    },
  };

  // ── Scene check ───────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) {
    if (o.type === "storybook") {
      if (o.shade !== undefined && !SHADES.includes(o.shade)) throw new Error(`storybook: unknown shade "${o.shade}" (${SHADES.join(", ")})`);
      const at = o.pages.map((p) => p.at); for (let i = 1; i < at.length; i++) if (typeof at[i] !== "number") throw new Error(`storybook: page ${i + 1} has no at (when it appears)`); else if (at[i] <= (at[i - 1] ?? o.show?.[0] ?? 0)) throw new Error(`storybook: page ${i + 1} starts at ${at[i]} s, not after page ${i}`);
    }
    if (o.type === "cutout" && o.pull?.to && !(Array.isArray(o.pull.to) && o.pull.to.every((q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)))) throw new Error("cutout: pull.to is a list of [right, up] places, in heights of the object");
    if (o.type === "cutout") for (const [, name] of isKeys(o.move) ? o.move : [[0, o.move ?? "still"]]) if (!MOVES.includes(name)) throw new Error(`cutout: unknown move "${name}" (${MOVES.join(", ")})`);
  }
})();
