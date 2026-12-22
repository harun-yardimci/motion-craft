// 3D model (2.12): a soft-lit object built from simple shapes (box, sphere, disc, cylinder, cone, bullet, lathe, extrude), drawn
// with WebGL into an offscreen canvas and placed on the stage as a picture, so it layers, fades and is captured like any element.
// No library: a small renderer with a warm key light, a sky/ground fill, a highlight and a rim, smooth normals on turned shapes.
// Loaded after space.js and before stage.js; a scene that does not use it draws exactly as before.
(() => {
  const MK = window.MK, { el, val, C, W, H, draw } = MK, { id, clamp, K } = MK.story;
  const SHAPES = ["box", "sphere", "disc", "cylinder", "cone", "bullet", "lathe", "extrude"];
  const rad = (d) => (d * Math.PI) / 180;

  // ── 3×3 matrices (row-major) ──────────────────────────────────────────────────────────────
  const mul = (a, b) => { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; };
  const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const invT = (m) => {
    const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), Cc = d * h - e * g, det = a * A + b * B + c * Cc || 1;
    return [A, B, Cc, -(b * i - c * h), a * i - c * g, -(a * h - b * g), b * f - c * e, -(a * f - c * d), a * e - b * d].map((x) => x / det);
  };
  const tr = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  const euler = ([x = 0, y = 0, z = 0]) => mul(mul(rx(rad(x)), ry(rad(y))), rz(rad(z)));

  // Bone frames are local to the parent. Evaluate parents once, in declaration order.
  const zero = [0, 0, 0];
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const track = (v, t) => (v ?? zero).map((k) => val(k, t));
  // Aim a two-link arm at a socket on an earlier prop. Solve in shoulder space
  // after locomotion and torso rotation, before the camera. Clamp to arm length.
  function aim(g, pose, parent, origin, rot, t) {
    const prop = pose.get(g.prop);
    const target = add(prop.at, ap(prop.R, g.offset));
    const delta = target.map((x, i) => x - origin[i]);
    const [x, y, z] = parent ? ap(tr(parent.R), delta) : delta;
    const { upper: a, lower: b } = g;
    const d = Math.max(Math.abs(a-b), 1e-8, Math.min(a+b, Math.hypot(x,y,z)));
    const acos = v => Math.acos(Math.max(-1, Math.min(1, v)));
    const pitch = acos((a*a + d*d - b*b)/(2*a*d)) - Math.atan2(Math.hypot(x,z), -y);
    const bend = -acos((d*d - a*a - b*b)/(2*a*b));
    const u = g.blend ? clamp(1 + Math.min(t-g.start, g.end-t)/g.blend) : 1;
    const w = u*u*(3-2*u);
    const R = mul(ry(Math.atan2(x,z)*w), euler(rot.map((v,i) => (1-w)*v + (i===0 ? w*pitch*180/Math.PI : 0))));
    return { R, bend, w };
  }
  function poseBones(bones, t) {
    const pose = new Map();
    for (const b of bones ?? []) {
      const parent = pose.get(b.parent);
      const rot = track(b.rot, t), at = track(b.at, t);
      const origin = parent ? add(parent.at, ap(parent.R, at)) : at;
      const grip = b.reach?.find(g => t >= g.start-g.blend && t <= g.end+g.blend);
      const arm = grip && aim(grip, pose, parent, origin, rot, t);
      if (parent?.arm) rot[0] += (parent.arm.bend*180/Math.PI - rot[0])*parent.arm.w;
      const local = arm ? arm.R : euler(rot);
      pose.set(b.id, { R: parent ? mul(parent.R, local) : local, at: origin, arm });
    }
    return pose;
  }

  MK.poseBones = poseBones;

  // Camera in model units. Positive azimuth moves the eye to the right. A fixed
  // focal length lets a dolly change both framing and relative depth.
  function orbitAt(o, t) {
    const az = val(o.azimuth ?? 0, t), el = val(o.elevation ?? 12, t), roll = val(o.roll ?? 0, t);
    const distance = val(o.distance ?? 8, t);
    if (!(distance > 0)) throw new Error("model: orbit.distance must stay positive");
    return { view: mul(rz(rad(-roll)), mul(rx(rad(el)), ry(rad(-az)))), target: track(o.target, t),
      distance, focal: o.focal ?? 8 };
  }
  const signature = (v) => v.map((n) => n.toFixed(4)).join(",");
  function checkRig(o) {
    const vector = (v) => Array.isArray(v) && v.length === 3 && v.every(MK.isNumericTrack);
    if (o.bones !== undefined && !Array.isArray(o.bones)) throw new Error("model: bones must be a list");
    const ids = new Set();
    for (const b of o.bones ?? []) {
      if (typeof b?.id !== "string" || !b.id.trim() || ids.has(b.id)) throw new Error("model: each bone needs a unique id");
      if (b.parent !== undefined && !ids.has(b.parent)) throw new Error(`model: define parent before bone "${b.id}"`);
      for (const field of ["at","rot"]) if (b[field] !== undefined && !vector(b[field]))
        throw new Error(`model: bone "${b.id}" needs three numeric tracks for ${field}`);
      if (b.reach !== undefined && !(Array.isArray(b.reach) && b.reach.every(g =>
        ids.has(g?.prop) && Array.isArray(g.offset) && g.offset.length === 3 && g.offset.every(Number.isFinite) &&
        [g.start,g.end,g.blend,g.upper,g.lower].every(Number.isFinite) && g.start >= 0 && g.end > g.start &&
        g.blend >= 0 && g.upper > 0 && g.lower > 0))) throw new Error("model: invalid reach target or arm dimensions");
      ids.add(b.id);
    }
    const c = o.orbit;
    if (c !== undefined) {
      if (!c || typeof c !== "object" || Array.isArray(c)) throw new Error("model: orbit must be a camera object");
      if (c.target !== undefined && !vector(c.target)) throw new Error("model: orbit.target needs three numeric tracks");
      for (const k of ["azimuth","elevation","roll","distance"]) if (c[k] !== undefined && !MK.isNumericTrack(c[k]))
        throw new Error(`model: orbit.${k} needs a number or numeric keys`);
      if (c.focal !== undefined && !(Number.isFinite(c.focal) && c.focal > 0)) throw new Error("model: orbit.focal must be positive");
      if (c.distance !== undefined && (Array.isArray(c.distance) ? c.distance.some((k) => k[1] <= 0) : c.distance <= 0))
        throw new Error("model: orbit.distance must stay positive");
    }
    return ids;
  }

  // ── Meshes ────────────────────────────────────────────────────────────────────────────────
  // Turned shape around the X axis: profile [[x, r], …] from one end to the other (r = 0 closes an end); smooth normals, pointing out.
  function lathe(profile, seg = 56) {
    const pos = [], idx = [], row = seg + 1;
    for (const [x, r] of profile) for (let s = 0; s <= seg; s++) { const a = (s / seg) * 2 * Math.PI; pos.push(x, r * Math.cos(a), r * Math.sin(a)); }
    for (let i = 0; i < profile.length - 1; i++) for (let s = 0; s < seg; s++) { const a = i * row + s, c = a + row; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const n = new Float32Array(pos.length);
    for (let k = 0; k < idx.length; k += 3) {
      const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], u = [0, 1, 2].map((j) => pos[b + j] - pos[a + j]), v = [0, 1, 2].map((j) => pos[c + j] - pos[a + j]);
      const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
      for (const p of [a, b, c]) { n[p] += nx; n[p + 1] += ny; n[p + 2] += nz; }
    }
    // The seam column shares one normal, and every normal points away from the axis.
    for (let i = 0; i < profile.length; i++) { const a = i * row * 3, b = (i * row + seg) * 3; for (let j = 0; j < 3; j++) { const m = (n[a + j] + n[b + j]) / 2; n[a + j] = m; n[b + j] = m; } }
    let out = 0; for (let p = 0; p < n.length; p += 3) { const l = Math.hypot(n[p], n[p + 1], n[p + 2]) || 1; n[p] /= l; n[p + 1] /= l; n[p + 2] /= l; out += n[p + 1] * pos[p + 1] + n[p + 2] * pos[p + 2]; }
    if (out < 0) for (let p = 0; p < n.length; p++) n[p] = -n[p];
    return { pos: new Float32Array(pos), nor: n, idx: new Uint16Array(idx) };
  }
  // Flat prism: a polygon [[x, y], …] (star-shaped around its centre) in the XY plane, `depth` thick along Z.
  function extrude(poly, depth) {
    const pos = [], nor = [], idx = [], cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length, d = depth / 2;
    for (const z of [d, -d]) { const b = pos.length / 3; pos.push(cx, cy, z); nor.push(0, 0, Math.sign(z)); for (const [x, y] of poly) { pos.push(x, y, z); nor.push(0, 0, Math.sign(z)); } for (let i = 0; i < poly.length; i++) idx.push(b, b + 1 + i, b + 1 + ((i + 1) % poly.length)); }
    let area = 0; for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; area += x1 * y2 - x2 * y1; }
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length], s = area > 0 ? 1 : -1, l = Math.hypot(x2 - x1, y2 - y1) || 1, b = pos.length / 3;
      pos.push(x1, y1, d, x2, y2, d, x2, y2, -d, x1, y1, -d); for (let k = 0; k < 4; k++) nor.push(((y2 - y1) * s) / l, (-(x2 - x1) * s) / l, 0);
      idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 2);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
  }
  const arc = (r, n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  // Every shape in its own units; L turns it into place (turned shapes are built along X).
  function shape(p) {
    const s = p.shape ?? "box";
    if (s === "box") { const [w, h, d] = [p.w ?? 1, p.h ?? 1, p.d ?? 1]; return { mesh: extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d) }; }
    if (s === "extrude") return { mesh: extrude(p.points, p.depth ?? 0.1) };
    if (s === "sphere") { const r = p.r ?? 0.5; return { mesh: lathe(arc(r, 24, (u) => [-r * Math.cos(Math.PI * u), r * Math.sin(Math.PI * u)]), 48) }; }
    if (s === "disc") { const r = p.r ?? 1, h = (p.depth ?? 0.18) / 2, b = Math.min(h, r * 0.06); return { mesh: lathe([[-h, 0], [-h, r - b * 1.6], [-h * 0.85, r - b * 0.5], [-h * 0.5, r], [h * 0.5, r], [h * 0.85, r - b * 0.5], [h, r - b * 1.6], [h, 0]], 72), L: ry(rad(-90)) }; }
    if (s === "cylinder" || s === "cone") { const r = p.r ?? 0.5, h = (p.h ?? 1) / 2; return { mesh: lathe(s === "cone" ? [[-h, 0], [-h, r], [h, 0]] : [[-h, 0], [-h, r], [h, r], [h, 0]], 48), L: rz(rad(90)) }; }
    if (s === "bullet") {
      const L = (p.length ?? 2) / 2, r = p.r ?? 0.3, nose = p.nose ?? 0.45, base = p.tail ?? 0.86, x0 = -L + 2 * L * nose;
      return { mesh: lathe([[-L, 0], ...arc(r, 14, (u) => [-L + (x0 + L) * u, r * Math.sqrt(1 - (1 - u) ** 2)]).slice(1), [L - 0.14 * L, r], [L, r * base], [L, 0]], 56) };
    }
    if (s === "lathe") return { mesh: lathe(p.profile, p.segments ?? 56) };
    throw new Error(`model: unknown shape "${s}" (${SHAPES.join(", ")})`);
  }
  const hex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim()); if (!m) return [0.8, 0.8, 0.8]; return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255); };

  // ── Renderer (one offscreen WebGL canvas for every model element) ────────────────────────
  const VS = `attribute vec3 p; attribute vec3 n; uniform mat3 M; uniform mat3 N; uniform vec3 Cc; uniform float S; uniform vec2 V; uniform vec2 lens;
varying vec3 vn; void main(){
  vec3 w = M*p; vn = normalize(N*n);
  vec2 xy = vec2((Cc.x + w.x*S)/V.x*2.0-1.0, 1.0-(Cc.y - w.y*S)/V.y*2.0);
  float z = Cc.z + w.z*S;
  if (lens.y > 0.0) {
    // Perspective with near plane 0.05 model units and an infinite far plane.
    float depth = lens.x - z/max(S, 0.00001);
    gl_Position = vec4(xy*lens.y, depth-0.1, depth);
  } else gl_Position = vec4(xy, -z/8000.0, 1.0);
}`;
  const FS = `precision mediump float; varying vec3 vn; uniform vec3 col; uniform float spec; uniform vec3 fogc; uniform float fog; uniform float alpha; uniform vec3 key;
void main(){ vec3 n = normalize(vn); float d = clamp((dot(n, key) + 0.25) / 1.25, 0.0, 1.0);
 vec3 c = col * (mix(vec3(0.62, 0.58, 0.70), vec3(1.0, 0.99, 0.97), n.y * 0.5 + 0.5) * 0.5 + d * vec3(1.0, 0.95, 0.86) * 0.72);
 c += pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 36.0) * spec * 0.55 + pow(1.0 - max(n.z, 0.0), 3.0) * 0.12;
 gl_FragColor = vec4(mix(c, fogc, fog), alpha); }`;
  let R = null;
  function renderer() {
    if (R) return R;
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error("model: WebGL is not available in this browser");
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(`model: ${gl.getShaderInfoLog(o)}`); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = Object.fromEntries(["M", "N", "Cc", "S", "V", "col", "spec", "fogc", "fog", "alpha", "key", "lens"].map((k) => [k, gl.getUniformLocation(pr, k)]));
    const aP = gl.getAttribLocation(pr, "p"), aN = gl.getAttribLocation(pr, "n");
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const buf = (m) => { if (m.gb) return m.gb; const mk = (kind, data) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; }; return (m.gb = { p: mk(gl.ARRAY_BUFFER, m.pos), n: mk(gl.ARRAY_BUFFER, m.nor), i: mk(gl.ELEMENT_ARRAY_BUFFER, m.idx) }); };
    R = { cv, gl, U, aP, aN, buf };
    return R;
  }

  // Everything that does not change from frame to frame: meshes and the object's reach (for the size of its picture).
  function plan(o) {
    const list = o.parts ?? [{ ...o, at: undefined, rot: undefined, scale: undefined, opacity: undefined, spin: undefined }];
    let reach = 0.05;
    const parts = list.map((p, i) => {
      if (p.shape && !SHAPES.includes(p.shape)) throw new Error(`model: part ${i + 1}: unknown shape "${p.shape}" (${SHAPES.join(", ")})`);
      const { mesh, L = [1, 0, 0, 0, 1, 0, 0, 0, 1] } = shape(p), sc = typeof p.scale === "number" ? [p.scale, p.scale, p.scale] : p.scale ?? [1, 1, 1];
      const rotation = euler(p.rot ?? []), at = p.at ?? [0, 0, 0];
      const scaled = ([x,y,z]) => mul(rotation, mul([sc[0]*x,0,0,0,sc[1]*y,0,0,0,sc[2]*z], L));
      const base = scaled([1,1,1]);
      for (let k = 0; k < mesh.pos.length; k += 3) { const v = ap(base, [mesh.pos[k], mesh.pos[k + 1], mesh.pos[k + 2]]); reach = Math.max(reach, Math.hypot(v[0] + at[0], v[1] + at[1], v[2] + at[2])); }
      return { mesh, base, scaled, at, bone: p.bone, offset: p.offset, stretch: p.stretch, col: hex(p.color ?? C.accent ?? C.teal), spec: p.shine ?? 0.35, spin: p.spin, opacity: p.opacity };
    });
    return { parts, reach };
  }

  // model: { parts: [{ shape, …its size fields, color, shine, at: [x, y, z], rot: [x, y, z] degrees, scale, spin: { axis, speed, at }, opacity }],
  // x, y (centre on the canvas), size (pixels per unit), yaw, pitch, roll (degrees, keyframes), spin (degrees a second added to yaw), bob (pixels, keyframes),
  // fade (0–1: mix into fadeColor), fadeColor, light: [x, y, z], shadow: true | { y, w, opacity } }. One part can also be given at the top level.
  draw.model = (o, t, g) => {
    // Quantize the model clock only. Surrounding captions and cues keep their original timing.
    const camera = o.orbit && orbitAt(o.orbit, t);
    const t0 = o.show?.[0] ?? 0;
    if (o.holdFps) t = t0 + Math.floor(Math.max(0, t - t0) * o.holdFps + 1e-9) / o.holdFps;
    const P = (o.__model ??= plan(o)), { gl, cv, U, aP, aN, buf } = renderer();
    const size = val(o.size ?? 200 * K, t), x = val(o.x ?? W / 2, t), bob = val(o.bob ?? 0, t) * Math.sin((t - t0) * 2.1);
    const y = val(o.y ?? H / 2, t) + bob, yaw = val(o.yaw ?? 0, t) + (o.spin ?? 0) * (t - t0), pitch = val(o.pitch ?? (camera ? 0 : 12), t), roll = val(o.roll ?? 0, t);
    const fade = clamp(val(o.fade ?? 0, t)), fc = hex(o.fadeColor ?? window.MK_BG ?? C.bg), key = o.light ?? [-0.45, 0.75, 0.6], kl = Math.hypot(...key);
    // Soft contact shadow on the ground under the object.
    if (o.shadow) {
      const s = o.shadow === true ? {} : o.shadow, gy = s.y ?? y - bob + P.reach * size * 0.95, sw = (s.w ?? P.reach * size * 0.8) * (1 - Math.abs(bob) / (size * 2)), gid = id("mkmd");
      const gr = el("radialGradient", { id: gid }, el("defs", {}, g)); el("stop", { offset: 0, "stop-color": "#281E32", "stop-opacity": s.opacity ?? 0.2 }, gr); el("stop", { offset: 1, "stop-color": "#281E32", "stop-opacity": 0 }, gr);
      el("ellipse", { cx: x, cy: gy, rx: sw, ry: sw * 0.14, fill: `url(#${gid})` }, g);
    }
    // Offsets are in model space, before the camera turn. Pad for the current displacement
    // including any easing overshoot. Keep the contact shadow anchored to the assembled object.
    const offsets = P.parts.map((p) => p.offset?.map((v) => val(v, t)));
    let pad = 0;
    for (const delta of offsets) if (delta) pad = Math.max(pad, Math.hypot(...delta));
    // A moving pivot or a close camera may fill the frame even with a small rest pose.
    const extent = camera || o.bones || P.parts.some(p => p.stretch) ? Math.max(x, W-x, y, H-y) : (P.reach + pad) * size * 1.04 + 4;
    const half = Math.min(1600, Math.ceil(extent)), side = half * 2;
    if (cv.width !== side || cv.height !== side) { cv.width = side; cv.height = side; }
    gl.viewport(0, 0, side, side); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(U.V, side, side); gl.uniform3f(U.key, key[0] / kl, key[1] / kl, key[2] / kl); gl.uniform3fv(U.fogc, fc); gl.uniform1f(U.fog, fade);
    gl.uniform2f(U.lens, camera?.distance ?? 0, camera?.focal ?? 0);
    const bones = poseBones(o.bones, t), model = euler([pitch, yaw, roll]);
    const Rm = camera ? mul(camera.view, model) : model;
    if (camera) gl.uniform3fv(U.key, ap(camera.view, key).map((v) => v / kl));
    // Transparent parts last, without writing depth, so glass shows what is behind it.
    const order = P.parts.map((p, i) => ({ p, i, a: p.opacity === undefined ? 1 : val(p.opacity, t) })).sort((a, b) => (a.a < 1) - (b.a < 1) || a.i - b.i);
    const spins = [], stretches = [];
    for (const { p, i, a } of order) {
      if (a <= 0) continue;
      let local = p.base;
      if (p.stretch) {
        const factors = track(p.stretch, t);
        if (factors.some(v => !(v > 0))) throw new Error("model: stretch must stay positive");
        // Scale mesh axes before the part rotates into the bone's frame.
        local = p.scaled(factors);
        stretches.push(" s" + i + ":" + signature(factors));
      }
      if (p.spin) { const deg = (p.spin.speed ?? 90) * Math.max(0, t - (p.spin.at ?? t0)), axis = p.spin.axis ?? "y"; spins.push((deg % 360).toFixed(1)); local = mul((axis === "x" ? rx : axis === "z" ? rz : ry)(rad(deg)), local); }
      const bone = bones.get(p.bone);
      let centre = offsets[i] ? add(p.at, offsets[i]) : p.at;
      if (bone) {
        local = mul(bone.R, local);
        centre = add(bone.at, ap(bone.R, centre));
      }
      const M = mul(Rm, local), N = mul(Rm, invT(local));
      const off = camera ? ap(camera.view, ap(model, centre).map((v, k) => v - camera.target[k])) : ap(Rm, centre);
      gl.uniformMatrix3fv(U.M, false, tr(M)); gl.uniformMatrix3fv(U.N, false, tr(N));
      gl.uniform3f(U.Cc, half + off[0] * size, half - off[1] * size, off[2] * size); gl.uniform1f(U.S, size);
      gl.uniform3fv(U.col, p.col); gl.uniform1f(U.spec, p.spec); gl.uniform1f(U.alpha, a); gl.depthMask(a >= 1);
      const b = buf(p.mesh);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.n); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, p.mesh.idx.length, gl.UNSIGNED_SHORT, 0);
    }
    // The pose is written next to the picture, so the SVG digest (which strips picture data) still follows every motion.
    const joints = Array.from(bones.values(), (b) => " j:" + signature([...b.at,...b.R])).join("");
    const view = camera ? " c:" + signature([...camera.view,...camera.target,camera.distance,camera.focal]) : "";
    const shifts = offsets.map((d, i) => d ? " " + i + ":" + d.map((v) => v.toFixed(4)).join(",") : "").join("");
    const pose = `${yaw.toFixed(1)} ${pitch.toFixed(1)} ${roll.toFixed(1)} ${fade.toFixed(2)}${spins.length ? " " + spins.join(" ") : ""}`;
    el("image", { href: cv.toDataURL("image/png"), x: (x - half).toFixed(2), y: (y - half).toFixed(2), width: side, height: side, "data-pose": pose + shifts + joints + view + stretches.join("") }, g);
  };

  // ── Scene check ───────────────────────────────────────────────────────────────────────────
  for (const o of window.MK_SCENE) if (o.type === "model") {
    if (o.holdFps !== undefined && !(Number.isFinite(o.holdFps) && o.holdFps > 0)) throw new Error("model: holdFps must be positive");
    const ids = checkRig(o);
    const list = o.parts ?? [o];
    if (!Array.isArray(list) || !list.length) throw new Error("model: parts is a list of shapes");
    for (const [i, p] of list.entries()) {
      if (p.bone !== undefined && !ids.has(p.bone)) throw new Error(`model: part ${i + 1}: unknown bone "${p.bone}"`);
      if (p.offset !== undefined && !(Array.isArray(p.offset) && p.offset.length === 3 && p.offset.every(MK.isNumericTrack)))
        throw new Error(`model: part ${i + 1}: offset needs three numbers or numeric keyframe lists`);
      if (p.stretch !== undefined && !(Array.isArray(p.stretch) && p.stretch.length === 3 &&
        p.stretch.every(v => MK.isNumericTrack(v) && (Array.isArray(v) ? v.every(k => k[1] > 0) : v > 0))))
        throw new Error("model: stretch needs three positive numbers or numeric keyframe lists");
      if (p.shape !== undefined && !SHAPES.includes(p.shape)) throw new Error(`model: part ${i + 1}: unknown shape "${p.shape}" (${SHAPES.join(", ")})`);
      if (p.shape === "lathe" && !(Array.isArray(p.profile) && p.profile.length >= 2)) throw new Error(`model: part ${i + 1}: lathe needs a profile [[x, r], …]`);
      if (p.shape === "extrude" && !(Array.isArray(p.points) && p.points.length >= 3)) throw new Error(`model: part ${i + 1}: extrude needs points [[x, y], …]`);
      if (p.spin && !["x", "y", "z"].includes(p.spin.axis ?? "y")) throw new Error(`model: part ${i + 1}: spin.axis is x, y or z`);
    }
  }
})();
