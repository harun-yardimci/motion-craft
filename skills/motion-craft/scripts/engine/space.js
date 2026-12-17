// Spacetime sheet (2.11): the rubber-sheet picture of gravity, drawn in perspective. Every mass opens a well in one grid; bodies
// sit on the sheet and orbit, fall or are thrown under real gravity; a cloud of dust can collapse into a spinning disk and gather
// into planets. One element, one projection, so everything stays on the same sheet while the camera tilts, zooms and follows.
// Loaded after explain.js and before stage.js; a scene that does not use it draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, draw } = MK, { id, tnode, K } = MK.story;
  const cl = (u) => Math.max(0, Math.min(1, u)), sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
  // ∫ smoothstep((s − a) / (b − a)) ds from −∞ to x: a ramp that starts at a and runs at full rate from b.
  const ramp = (x, a, b) => { const L = Math.max(1e-6, b - a), u = (x - a) / L; if (u <= 0) return 0; if (u >= 1) return L / 2 + (x - b); return L * (u ** 3 - u ** 4 / 2); };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  const rad = (d) => (d * Math.PI) / 180, f1 = (v) => v.toFixed(1);
  const ARROWS = ["velocity", "gravity"], LABEL_AT = ["above", "below", "out"];
  const CAM0 = { tilt: 58, zoom: 1, x: 0, y: 0, follow: null };

  // ── Plan: everything that does not depend on the frame (computed once per element) ──────────────────────────────────
  function plan(o) {
    const bodies = (o.bodies ?? []).map((b, i) => ({ ...b, id: b.id ?? `b${i}`, i }));
    const byId = Object.fromEntries(bodies.map((b) => [b.id, b]));
    const kep = o.kepler ?? 0.35, gm = o.gm ?? 0.3;
    // Orbit clock: τ(t) = ∫ pace. A pace below 1 slows every orbit (and the cloud's spin) without touching the voice.
    const step = 1 / 60, tauTab = [0];
    const tau = (t) => {
      if (o.pace === undefined) return t;
      if (t <= 0) return t * val(o.pace, 0);
      const i = t / step; while (tauTab.length <= i + 1) { const n = tauTab.length; tauTab.push(tauTab[n - 1] + step * val(o.pace, (n - 0.5) * step, 1)); }
      const k = Math.floor(i); return tauTab[k] + (tauTab[k + 1] - tauTab[k]) * (i - k);
    };
    const omega = (b) => b.orbit.period ? (2 * Math.PI) / b.orbit.period : b.orbit.speed ?? kep * Math.pow(b.orbit.r, -1.5);
    for (const b of bodies) if (b.orbit) {
      b.w = omega(b) * (b.orbit.dir === "cw" ? -1 : 1);
      // phaseAt: [t, degrees]: the body is at that angle at that moment (0 = right, 90 = far side, −90 = nearest the camera).
      b.ph = b.orbit.phaseAt ? rad(b.orbit.phaseAt[1]) - b.w * tau(b.orbit.phaseAt[0]) : rad(b.orbit.phase ?? 0);
    }
    // Throws: simulated once under a point mass gm at the centre; the body stops when it hits the centre (radius `hit`).
    for (const b of bodies) if (b.throw) {
      const th = b.throw, t0 = th.at ?? b.at ?? 0, [x0, y0] = th.from ?? [-0.95, 0], r0 = Math.hypot(x0, y0) || 1;
      let vx, vy;
      if (th.v) [vx, vy] = th.v;
      else { const s = (th.speed ?? 1) * Math.sqrt(gm / r0) * (th.dir === "cw" ? -1 : 1); vx = (-y0 / r0) * s; vy = (x0 / r0) * s; }
      const end = Math.min(t0 + (th.dur ?? 60), (b.until ?? o.show?.[1] ?? t0 + 60) + 1), hitR = th.hit ?? 0.12, pts = [];
      let x = x0, y = y0, hit = null; const sub = 20, dt = 1 / 30 / sub;
      for (let f = 0; f <= Math.ceil((end - t0) * 30); f++) {
        pts.push([x, y, vx, vy]); if (hit !== null) continue;
        for (let k = 0; k < sub; k++) {
          const r2 = x * x + y * y + 1e-4, a = -gm / (r2 * Math.sqrt(r2)); vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt;
          if (Math.hypot(x, y) < hitR) { hit = t0 + (f + 1) / 30; break; }
        }
      }
      b.sim = { t0, pts, hit };
    }
    // Cloud: particles with fixed random traits; the planets that gather it are the bodies with collect: true.
    let cloud = null;
    if (o.cloud) {
      const c = o.cloud, at = c.at ?? o.show?.[0] ?? 0;
      const collapse = c.collapse ?? [at + 4, at + 12], spin = c.spin ?? [collapse[0] + 4, collapse[0] + 10];
      const feed = c.feed ?? null, form = c.form ?? null, disk = c.disk ?? [0.18, 1.0], R = c.radius ?? 1.05, Hh = c.height ?? 0.45;
      const collectors = bodies.filter((b) => b.collect && b.orbit).sort((a, b) => a.orbit.r - b.orbit.r);
      const edges = collectors.slice(1).map((b, k) => (collectors[k].orbit.r + b.orbit.r) / 2), feedR = c.feedRadius ?? disk[0] + 0.06;
      const parts = Array.from({ length: c.n ?? 1500 }, (_, i) => {
        const u1 = rnd(i, 1), u3 = rnd(i, 3), u5 = rnd(i, 5), rd = disk[0] + (disk[1] - disk[0]) * Math.pow(u1, 1.25);
        let k = 0; while (k < edges.length && rd >= edges[k]) k++;
        return { rd, rc: R * (0.24 + 0.76 * Math.sqrt(u1)), hc: Hh + (u3 - 0.5) * 2.4 * Hh * Math.sqrt(Math.max(0.03, 1 - u1)), a0: 6.2832 * rnd(i, 2), u5, u6: rnd(i, 6), dust: u5 < (c.dust ?? 0.45), inner: rd < feedR, to: collectors[k] ?? null };
      });
      cloud = { ...c, at, collapse, spin, feed, form, parts, kep: c.kepler ?? kep };
    }
    return { bodies, byId, tau, cloud, gm };
  }

  // ── Per-frame state ────────────────────────────────────────────────────────────────────────────────────────────────
  draw.spacetime = (o, t, g) => {
    const Q = (o.__st ??= plan(o)), { bodies, byId, tau, cloud } = Q, T = tau(t);
    const present = (b) => { const a = b.at ?? o.show?.[0] ?? 0, f = b.fade ?? 0.5; let p = sm((t - a) / f); if (b.until !== undefined) p *= 1 - sm((t - b.until) / f); if (b.sim?.hit !== undefined && b.sim.hit !== null && t > b.sim.hit) p = 0; return p * cl(val(b.opacity ?? 1, t, 1)); };
    const growth = (b) => b.grow ? sm((t - b.grow[0]) / (b.grow[1] - b.grow[0])) : 1;
    const posCache = {};
    const pos = (b, depth = 0) => {
      if (posCache[b.id]) return posCache[b.id];
      let p;
      if (b.orbit) {
        const c = b.orbit.around && depth < 5 ? pos(byId[b.orbit.around], depth + 1) : [0, 0], a = b.ph + b.w * T, r = val(b.orbit.r, t);
        p = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
      } else if (b.sim) {
        const { t0, pts } = b.sim, f = Math.max(0, (t - t0) * 30), i = Math.min(pts.length - 2, Math.floor(f)), u = Math.min(1, f - i);
        p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
      } else p = [val(b.pos?.[0] ?? 0, t), val(b.pos?.[1] ?? 0, t)];
      return (posCache[b.id] = p);
    };
    // Masses: [x, y, mass, width]. Explicit ones, the bodies' own dents, and the cloud's well at the centre.
    const MASS = [];
    for (const m of o.masses ?? []) { const p = m.follow ? pos(byId[m.follow]) : [val(m.x ?? 0, t), val(m.y ?? 0, t)]; MASS.push([p[0], p[1], val(m.mass ?? 1, t), val(m.width ?? 0.1, t)]); }
    for (const b of bodies) if (b.mass) {
      let land = 1; if (b.drop) land = sm((t - (b.at ?? 0) - b.drop) / 0.6);
      const p = pos(b); MASS.push([p[0], p[1], val(b.mass, t) * present(b) * growth(b) * land, val(b.width ?? 0.08, t)]);
    }
    let cc = 0, ss = 0;
    if (cloud) {
      const c = cloud; cc = sm((t - c.collapse[0]) / (c.collapse[1] - c.collapse[0])); ss = c.feed ? sm((t - c.feed[0]) / (c.feed[1] - c.feed[0])) : 0;
      const w = (c.wellWidth ?? [1.0, 0.3, 0.105]), width = (w[0] + (w[1] - w[0]) * cc) * (1 - ss) + w[2] * ss;
      if (c.well !== false) MASS.push([0, 0, (c.mass ?? 1) * sm((t - c.at) / 2.5), width]);
    }
    const DK = o.depth ?? 0.1;
    const Z = (x, y) => { let z = 0; for (const m of MASS) { if (m[2] < 1e-5) continue; const dx = x - m[0], dy = y - m[1]; z -= m[2] * DK * (1 / Math.sqrt(dx * dx + dy * dy + m[3] * m[3]) - 1 / Math.sqrt(6.8 + m[3] * m[3])); } return z; };

    // Camera: [[t, { tilt, zoom, x, y, follow }, dur]]: at t a dur-second move (default 2) starts towards these values.
    let cam = { ...CAM0, fw: 0 }, fid = null;
    const keys = o.camera ?? [];
    for (let i = 0; i < keys.length; i++) {
      const [k, v, d = 2] = keys[i], tgt = { tilt: v.tilt ?? cam.tilt, zoom: v.zoom ?? cam.zoom, x: v.x ?? (v.follow ? cam.x : 0), y: v.y ?? (v.follow ? cam.y : 0), fw: v.follow ? 1 : 0 };
      if (v.follow) fid = v.follow;
      if (i === 0 && k <= 0) { cam = tgt; continue; }
      if (t < k) break;
      const u = sm((t - k) / d); cam = Object.fromEntries(Object.keys(tgt).map((n) => [n, cam[n] + (tgt[n] - cam[n]) * u]));
    }
    const fp = fid && cam.fw > 0 ? pos(byId[fid]) : [0, 0];
    const TX = cam.x + (fp[0] - cam.x) * cam.fw, TY = cam.y + (fp[1] - cam.y) * cam.fw, TZ = cam.fw > 0 ? cam.fw * Z(fp[0], fp[1]) : 0;
    const phi = rad(cam.tilt), cs = Math.cos(phi), sn = Math.sin(phi), S = cam.zoom, F = Math.min(W, H) * 1.157, DIST = 2.7;
    const [CX, CY] = o.center ?? [W / 2, H * 0.46];
    const P = (x, y, z) => { const X = x - TX, Y = y - TY, zz = z - TZ, up = Y * cs + zz * sn, d = Math.max(0.2, DIST + Y * sn - zz * cs); return [CX + (F * S * X) / d, CY - (F * S * up) / d, (F * S) / d]; };
    const unit = (F * S) / DIST;   // pixels per world unit at the centre of the sheet

    // ── Sheet ────────────────────────────────────────────────────────────────────────────────────────────────────────
    const gr = o.grid ?? {}, G = gr.step ?? 0.1, [x0, x1] = gr.x ?? [-2.6, 2.6], [y0, y1] = gr.y ?? [-2.4, 5], M = gr.points ?? 220;
    let d = "";
    const line = (f) => { for (let j = 0; j <= M; j++) { const [x, y] = f(j / M), p = P(x, y, Z(x, y)); d += (j ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); } };
    for (let a = x0; a <= x1 + 1e-6; a += G) line((u) => [a, y0 + (y1 - y0) * u]);
    for (let b = y0; b <= y1 + 1e-6; b += G) line((u) => [x0 + (x1 - x0) * u, b]);
    const fade = o.fade ?? [0.28, 0.4, 0.82, 0.93], mid = id("mkst");
    const defs = el("defs", {}, g), mask = el("mask", { id: mid, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H }, defs);
    const lg = el("linearGradient", { id: mid + "g", gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 0, y2: H }, defs);
    [[0, 0], [fade[0], 0], [fade[1], 1], [fade[2], 1], [fade[3], 0], [1, 0]].forEach(([k, v]) => el("stop", { offset: k, "stop-color": "#fff", "stop-opacity": v }, lg));
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${mid}g)` }, mask);
    const sheet = el("g", { mask: `url(#${mid})` }, g), color = gr.color ?? o.color ?? "#7FA6E8";
    if (gr.glow !== false) el("path", { d, fill: "none", stroke: color, "stroke-width": 2.1 * K, opacity: 0.14 }, sheet);
    el("path", { d, fill: "none", stroke: color, "stroke-width": (gr.width ?? 0.8) * K, opacity: gr.opacity ?? 0.62 }, sheet);

    // Ripples: a flash above the sheet and a ring that runs across it (a shock wave).
    for (const r of o.ripples ?? []) {
      const u = (t - r.at) / (r.dur ?? 3.2); if (u < -0.1 || u > 1.05) continue;
      const rc = r.color ?? "#FFE3A8", R = (r.size ?? 3.6) * sm(u - 0.06); let rd = "";
      if (R > 0.02) for (let j = 0; j <= 160; j++) { const a = (j / 160) * 6.2832, x = r.x + R * Math.cos(a), y = r.y + R * Math.sin(a); if (x < x0 || x > x1 || y < y0 || y > y1) { rd += " "; continue; } const p = P(x, y, Z(x, y) + 0.01); rd += (/[\d.]$/.test(rd) ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }
      if (rd.trim()) el("path", { d: rd, fill: "none", stroke: rc, "stroke-width": 2 * K, opacity: (0.9 * (1 - sm(u))).toFixed(3) }, sheet);
      if (r.flash !== false) {
        const fu = t - r.at, p = P(r.x, r.y, 0.3), gid = id("mkstf"), rg = el("radialGradient", { id: gid }, defs);
        [[0, "#FFFFFF", 1], [0.25, rc, 0.9], [1, rc, 0]].forEach(([k, c, a]) => el("stop", { offset: k, "stop-color": c, "stop-opacity": a }, rg));
        const op = Math.max(0, 1 - sm((fu - 0.3) / 2.5)) * sm(fu / 0.1);
        if (op > 0.002) el("circle", { cx: p[0], cy: p[1], r: (20 + 80 * sm(fu / 0.4)) * K * (1 - 0.6 * sm((fu - 0.4) / 2)), fill: `url(#${gid})`, opacity: op.toFixed(3) }, g);
      }
    }

    // Orbit rings.
    for (const b of bodies) if (b.orbit && b.ring) {
      const op = val(b.ringOpacity ?? 0.4, t, 1) * present(b) * growth(b); if (op < 0.01) continue;
      const c = b.orbit.around ? pos(byId[b.orbit.around]) : [0, 0], r = val(b.orbit.r, t); let rd = "";
      for (let j = 0; j <= 120; j++) { const a = (j / 120) * 6.2832, x = c[0] + r * Math.cos(a), y = c[1] + r * Math.sin(a), p = P(x, y, Z(x, y) + 0.005); rd += (j ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }
      el("path", { d: rd, fill: "none", stroke: b.ringColor ?? b.trailColor ?? b.color ?? color, "stroke-width": 1.4 * K, opacity: op.toFixed(3) }, g);
    }
    // Trails: a throw keeps its whole path; an orbit keeps the last `trail` seconds.
    for (const b of bodies) if (b.trail) {
      const op = present(b) > 0 || (b.sim?.hit && t > b.sim.hit && (b.until === undefined || t < b.until)) ? 1 : 0; if (!op) continue;
      let td = "";
      if (b.sim) {
        const { t0, pts, hit } = b.sim, last = Math.min(Math.floor((t - t0) * 30), hit !== null ? Math.round((hit - t0) * 30) : pts.length - 1, pts.length - 1);
        for (let i = 0; i <= last; i++) { const q = pts[i], p = P(q[0], q[1], Z(q[0], q[1]) + 0.01); td += (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }
      } else if (b.orbit) {
        const span = b.trail === true ? 3 : b.trail, n = Math.min(240, Math.ceil(span * 30)), r = val(b.orbit.r, t), c = b.orbit.around ? pos(byId[b.orbit.around]) : [0, 0];
        for (let i = 0; i <= n; i++) { const a = b.ph + b.w * tau(t - (span * i) / n), x = c[0] + r * Math.cos(a), y = c[1] + r * Math.sin(a), p = P(x, y, Z(x, y) + 0.01); td += (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }
      }
      if (td) el("path", { d: td, fill: "none", stroke: b.trailColor ?? b.color ?? "#C9D3E6", "stroke-width": 2.7 * K, "stroke-linecap": "round", opacity: (b.trailOpacity ?? 0.75) * (b.sim ? 1 : present(b)) }, g);
    }

    // ── Cloud → disk → planets ───────────────────────────────────────────────────────────────────────────────────────
    if (cloud && t >= cloud.at - 0.01) {
      const c = cloud, app = sm((t - c.at) / (c.fadeIn ?? 1.2)) * (c.until !== undefined ? 1 - sm((t - c.until) / 1) : 1);
      const spinAt = (x) => ramp(tau(x), c.spin[0], c.spin[1]), sNow = spinAt(t), om = (r) => c.kep * Math.pow(r, -1.5);
      const paths = { gas: "", dust: "" };
      for (const q of c.parts) {
        const flat = sm((t - c.spin[0] - q.u6 * 1.5) / (c.spin[1] - c.spin[0]));
        let r = q.rc + (q.rd - q.rc) * cc, a = q.a0 + 0.06 * Math.sin(0.4 * Math.min(t, c.collapse[0]) + 7 * q.u5) + om(q.rd) * sNow; const h = q.hc * (1 - flat);
        if (q.inner) { if (c.feed) { const f = sm((t - c.feed[0] - q.u6 * 2) / (c.feed[1] - c.feed[0])); r *= 1 - f; if (f > 0.93) continue; } }
        else if (c.form && q.to) {
          const len = c.form[1] - c.form[0], cf = Math.min(4.5, len * 0.6), ton = c.form[0] + (len - cf) * q.u6;
          if (t > ton) {
            const f = sm((t - ton) / cf); if (f > 0.96) continue;
            const angAt = (x) => q.a0 + om(q.rd) * spinAt(x), pa = (x) => q.to.ph + q.to.w * tau(x);
            const d0 = wrap(angAt(ton) - pa(ton)); a = pa(t) + d0 * (1 - f); r = q.rd + (q.to.orbit.r - q.rd) * f;
          }
        }
        if (c.feed && t > c.feed[1] - 0.5 && r < (c.clear ?? 0.17)) continue;
        const x = r * Math.cos(a), y = r * Math.sin(a), p = P(x, y, Z(x, y) + 0.015 + h);
        if (p[1] < -20 || p[1] > H + 20) continue;
        const rr = Math.max(0.8, (q.dust ? 2.4 : 4.7) * K * (p[2] / ((F * 1) / DIST)));
        paths[q.dust ? "dust" : "gas"] += `M${f1(p[0] - rr)} ${f1(p[1])}a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(2 * rr)} 0a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(-2 * rr)} 0`;
      }
      const [gas, dust] = c.colors ?? ["#A9BEEB", "#FFD49A"];
      if (paths.gas) el("path", { d: paths.gas, fill: gas, opacity: (0.32 * app).toFixed(3) }, g);
      if (paths.dust) el("path", { d: paths.dust, fill: dust, opacity: (0.95 * app).toFixed(3) }, g);
    }

    // ── Bodies (far ones first) ──────────────────────────────────────────────────────────────────────────────────────
    const drawn = [];
    for (const b of bodies) {
      const pr = present(b), gw = growth(b); let ig = 0;
      if (b.ignite !== undefined) ig = sm((t - b.ignite) / Math.max(0.1, (b.at ?? 0) - b.ignite)) * cl(val(b.opacity ?? 1, t, 1)) * (b.until !== undefined ? 1 - sm((t - b.until) / (b.fade ?? 0.5)) : 1);
      if (pr < 0.002 && ig < 0.002) continue;
      const [x, y] = pos(b), size = val(b.size ?? 0.04, t) * (b.grow ? Math.cbrt(gw) : 1);
      if (size * gw < 1e-4 && !ig) continue;
      let lift = 0; if (b.drop) { const u = (t - (b.at ?? 0)) / b.drop; lift = u >= 1 ? 0 : 0.9 * (1 - Math.max(0, u) ** 2); }
      const p = P(x, y, Z(x, y) + size + lift);
      drawn.push({ b, p, r: size * p[2], pr: pr * (b.grow && gw < 0.02 ? 0 : 1), ig, x, y });
    }
    drawn.sort((a, b) => a.p[2] - b.p[2]);
    for (const { b, p, r, pr, ig } of drawn) {
      const k = id("mkstb");
      if (ig > 0.002 || b.halo) {
        const hc = b.halo ?? "#FF8A2B", rg = el("radialGradient", { id: k + "h" }, defs);
        [[0, "#FFFFFF", 1], [0.3, "#FFD27A", 0.9], [1, hc, 0]].forEach(([q, c, a]) => el("stop", { offset: q, "stop-color": c, "stop-opacity": a }, rg));
        const R = ig > 0.002 && pr < 0.999 ? (0.05 + 0.3 * ig) * p[2] : r * 2.6;
        el("circle", { cx: p[0], cy: p[1], r: Math.max(1, R), fill: `url(#${k}h)`, opacity: Math.max(ig, pr).toFixed(3) }, g);
      }
      if (pr < 0.002) continue;
      const node = el("g", { opacity: pr < 1 ? pr.toFixed(3) : null }, g);
      if (b.img) {
        const cp = el("clipPath", { id: k + "c" }, defs); el("circle", { cx: p[0], cy: p[1], r }, cp);
        el("image", { href: window.MK_IMAGES[b.img], x: p[0] - r, y: p[1] - r, width: 2 * r, height: 2 * r, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#${k}c)` }, node);
        el("circle", { cx: p[0], cy: p[1], r, fill: "none", stroke: "#000", "stroke-opacity": 0.35, "stroke-width": 1.5 * K }, node);
      } else {
        const rg = el("radialGradient", { id: k, cx: 0.36, cy: 0.32, r: 0.8 }, defs);
        [[0, "#FFFFFF", 0.95], [0.35, b.color ?? "#9AA6BA", 1], [1, "#05080F", 1]].forEach(([q, c, a]) => el("stop", { offset: q, "stop-color": c, "stop-opacity": a }, rg));
        if (b.glow) { const gg = el("radialGradient", { id: k + "g" }, defs); el("stop", { offset: 0.4, "stop-color": b.glow, "stop-opacity": 0.5 }, gg); el("stop", { offset: 1, "stop-color": b.glow, "stop-opacity": 0 }, gg); el("circle", { cx: p[0], cy: p[1], r: r * 2.2, fill: `url(#${k}g)` }, node); }
        el("circle", { cx: p[0], cy: p[1], r: Math.max(0.5, r), fill: `url(#${k})` }, node);
      }
    }

    // ── Arrows and labels ────────────────────────────────────────────────────────────────────────────────────────────
    const centre = P(0, 0, Z(0, 0));
    for (const { b, p, r, pr, x, y } of drawn) {
      for (const a of b.arrows ?? []) {
        const s0 = a.at ?? b.at ?? 0, q = sm((t - s0) / 0.5) * (a.until !== undefined ? 1 - sm((t - a.until) / 0.3) : 1) * pr; if (q < 0.01) continue;
        let dx, dy;
        if (a.kind === "gravity") { const c = b.orbit?.around ? pos(byId[b.orbit.around]) : [0, 0], L = Math.hypot(c[0] - x, c[1] - y) || 1; dx = (c[0] - x) / L; dy = (c[1] - y) / L; }
        else if (b.sim) { const { t0, pts } = b.sim, i = Math.min(pts.length - 1, Math.max(0, Math.floor((t - t0) * 30))), v = pts[i], L = Math.hypot(v[2], v[3]) || 1; dx = v[2] / L; dy = v[3] / L; }
        else if (b.orbit) { const c = b.orbit.around ? pos(byId[b.orbit.around]) : [0, 0], L = Math.hypot(x - c[0], y - c[1]) || 1, sg = Math.sign(b.w) || 1; dx = (-(y - c[1]) / L) * sg; dy = ((x - c[0]) / L) * sg; }
        else continue;
        const len = (a.length ?? 0.42) * (0.25 + 0.75 * q), A = P(x + dx * 0.08, y + dy * 0.08, Z(x + dx * 0.08, y + dy * 0.08) + 0.04), B = P(x + dx * len, y + dy * len, Z(x + dx * len, y + dy * len) + 0.04);
        const vx = B[0] - A[0], vy = B[1] - A[1], m = Math.hypot(vx, vy) || 1, hx = vx / m, hy = vy / m, h = 17 * K, col = a.color ?? (a.kind === "gravity" ? C.red ?? "#FF6B6B" : C.accent ?? "#FFC845");
        el("path", { d: `M${f1(A[0])} ${f1(A[1])}L${f1(B[0] - hx * h * 0.8)} ${f1(B[1] - hy * h * 0.8)}`, stroke: col, "stroke-width": 4 * K, "stroke-linecap": "round", fill: "none", opacity: q.toFixed(3) }, g);
        el("path", { d: `M${f1(B[0])} ${f1(B[1])}L${f1(B[0] - hx * h - hy * h * 0.55)} ${f1(B[1] - hy * h + hx * h * 0.55)}L${f1(B[0] - hx * h + hy * h * 0.55)} ${f1(B[1] - hy * h - hx * h * 0.55)}Z`, fill: col, opacity: q.toFixed(3) }, g);
        if (a.label) tnode({ x: B[0] + hx * 14 * K, y: B[1] + hy * 14 * K - 10 * K, "font-size": (a.size ?? 24) * K, "font-weight": 800, fill: col, "text-anchor": "middle", "dominant-baseline": "central", opacity: q.toFixed(3), "data-grp": id("mkstl") }, a.label, g);
      }
      if (!b.label) continue;
      const lq = sm((t - (b.labelAt ?? (b.at ?? 0) + 0.4)) / 0.4) * (b.labelUntil !== undefined ? 1 - sm((t - b.labelUntil) / 0.3) : 1) * pr; if (lq < 0.01) continue;
      const side = b.labelSide ?? "above", gap = r + 22 * K; let lx = p[0], ly = p[1] - gap;
      if (side === "below") ly = p[1] + gap + 6 * K;
      if (side === "out") { const dx = p[0] - centre[0], dy = p[1] - centre[1], m = Math.hypot(dx, dy) || 1; lx = p[0] + (dx / m) * (gap + 18 * K); ly = p[1] + (dy / m) * (gap + 18 * K) + 6 * K; }
      tnode({ x: lx, y: ly, "font-size": (b.labelSize ?? 21) * K, "font-weight": 700, "letter-spacing": 2 * K, fill: b.labelColor ?? "#FFFFFF", "text-anchor": "middle", "dominant-baseline": "central", opacity: lq.toFixed(3), "data-grp": id("mkstl") }, b.label, g);
    }
  };

  // ── Scene check ──────────────────────────────────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) {
    if (o.type !== "spacetime") continue;
    const ids = new Set();
    (o.bodies ?? []).forEach((b, i) => {
      const n = b.id ?? `b${i}`; if (ids.has(n)) throw new Error(`spacetime: two bodies are called "${n}"`); ids.add(n);
      const ways = [b.orbit, b.throw, b.pos].filter(Boolean).length;
      if (ways !== 1) throw new Error(`spacetime: body "${n}" needs exactly one of orbit: { r }, throw: { from, speed } or pos: [x, y]`);
      if (b.orbit && !(b.orbit.r > 0 || Array.isArray(b.orbit.r))) throw new Error(`spacetime: body "${n}": orbit.r must be above 0`);
      for (const a of b.arrows ?? []) if (!ARROWS.includes(a.kind)) throw new Error(`spacetime: unknown arrow kind "${a.kind}" (${ARROWS.join(", ")})`);
      if (b.labelSide && !LABEL_AT.includes(b.labelSide)) throw new Error(`spacetime: unknown labelSide "${b.labelSide}" (${LABEL_AT.join(", ")})`);
      if (b.grow && !(b.grow[1] > b.grow[0])) throw new Error(`spacetime: body "${n}": grow is [start, end] with end after start`);
    });
    for (const b of o.bodies ?? []) if (b.orbit?.around && !ids.has(b.orbit.around)) throw new Error(`spacetime: orbit around an unknown body "${b.orbit.around}"`);
    for (const m of o.masses ?? []) if (m.follow && !ids.has(m.follow)) throw new Error(`spacetime: a mass follows an unknown body "${m.follow}"`);
    for (const [, v] of o.camera ?? []) if (v?.follow && !ids.has(v.follow)) throw new Error(`spacetime: the camera follows an unknown body "${v.follow}"`);
    if (o.cloud) {
      const n = o.cloud.n ?? 1500; if (!(Number.isInteger(n) && n > 0 && n <= 4000)) throw new Error("spacetime: cloud.n must be a whole number from 1 to 4000");
      for (const k of ["collapse", "spin", "feed", "form"]) if (o.cloud[k] && !(o.cloud[k].length === 2 && o.cloud[k][1] > o.cloud[k][0])) throw new Error(`spacetime: cloud.${k} is [start, end] with end after start`);
    }
  }
})();
