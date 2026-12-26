// Storyboard (2.20): one labelled panel per beat of the video, to agree on the plan before rendering.
// Shots come from the scene: transitions and hard camera cuts (keyframes with duration 0). Inside a shot every sentence gets
// a panel; a long stretch without a new sentence is divided evenly.
const MERGE = 0.6, LONG = 6;
const r2 = (x) => Math.round(x * 100) / 100;

// Times of the zero-duration keys in a number, a track [[t, v, dur], …] or a list / object of tracks.
function hardCuts(v, out = []) {
  if (!v || typeof v !== "object") return out;
  if (Array.isArray(v) && v.length && v.every((k) => Array.isArray(k) && typeof k[0] === "number" && k.length >= 2)) {
    v.forEach((k, i) => { if (i && k[2] === 0 && JSON.stringify(k[1]) !== JSON.stringify(v[i - 1][1])) out.push(k[0]); });
    return out;
  }
  for (const x of Object.values(v)) hardCuts(x, out);
  return out;
}

/**
 * @returns [{ label, shot, start, end, at, enter, text }]: `at` is the moment to draw, `enter` how the shot begins ("cut" or a
 *          transition name, null inside a shot), `text` the sentences that start in the panel (or the one still being spoken).
 */
export function panelsOf({ timing, total, transitions = [], camera = null, scene = [], transition = "fade" }) {
  const inside = (t) => t > 0.05 && t < total - 0.05;
  const cuts = transitions.filter((x) => inside(x.at)).map((x) => ({ at: x.at, enter: x.type ?? transition, half: (x.dur ?? 0.9) / 2 }));
  const hard = [...hardCuts(camera), ...scene.filter((o) => o.type === "model").flatMap((o) => hardCuts(o.orbit))].filter(inside);
  for (const at of hard.sort((a, b) => a - b)) if (!cuts.some((c) => Math.abs(c.at - at) < 0.12)) cuts.push({ at, enter: "cut", half: 0 });
  cuts.sort((a, b) => a.at - b.at);
  // A sentence that starts close to a cut belongs to that cut.
  const marks = [{ at: 0, enter: "start", half: 0 }, ...cuts];
  for (const c of timing.cues) if (inside(c.start) && !marks.some((m) => Math.abs(m.at - c.start) < MERGE)) marks.push({ at: c.start, enter: null, half: 0 });
  marks.sort((a, b) => a.at - b.at);
  const spans = marks.flatMap((m, i) => {
    const end = marks[i + 1]?.at ?? total, n = Math.max(1, Math.ceil((end - m.at) / LONG));
    return Array.from({ length: n }, (_, k) => ({ start: m.at + ((end - m.at) * k) / n, end: m.at + ((end - m.at) * (k + 1)) / n, enter: k ? null : m.enter, half: k ? 0 : m.half, endHalf: k === n - 1 ? marks[i + 1]?.half ?? 0 : 0 }));
  });
  let shot = 0, part = 0;
  const panels = spans.map((s) => {
    if (s.enter) { shot++; part = 0; } else part++;
    // Late in the panel, when what enters has arrived, but clear of the transitions at both ends.
    const a = s.start + s.half, b = s.end - s.endHalf, at = b > a ? a + (b - a) * 0.7 : (s.start + s.end) / 2;
    const starts = timing.cues.filter((c) => c.start >= s.start - MERGE && c.start < s.end - (s.end >= total ? 0 : MERGE));
    const said = starts.length ? starts : timing.cues.filter((c) => c.start <= at && c.end > at);
    return { shot, part, start: r2(s.start), end: r2(s.end), at: r2(at), enter: s.enter, text: said.map((c) => c.text).join(" "), continued: !starts.length && said.length > 0 };
  });
  // Shots with a single panel are "3"; the others "3a", "3b", … (after z: "3-27").
  return panels.map(({ part, ...p }) => ({ label: panels.filter((x) => x.shot === p.shot).length > 1 ? `${p.shot}${part < 26 ? String.fromCharCode(97 + part) : "-" + (part + 1)}` : String(p.shot), ...p }));
}

// What the camera does between two views { x, y, z } (null: no camera); "" when it stays. Moves under 2 % of the frame are not worth a word.
export function cameraMove(a, b, [W, H]) {
  if (!a || !b) return "";
  const k = b.z / a.z, dx = (b.x - a.x) * b.z, dy = (b.y - a.y) * b.z, out = [];
  if (k > 1.02) out.push(`push in ${a.z.toFixed(2)}→${b.z.toFixed(2)}×`); if (k < 1 / 1.02) out.push(`pull out ${a.z.toFixed(2)}→${b.z.toFixed(2)}×`);
  if (Math.abs(dx) > W * 0.02) out.push(`pan ${dx > 0 ? "right" : "left"}`); if (Math.abs(dy) > H * 0.02) out.push(`pan ${dy > 0 ? "down" : "up"}`);
  return out.join(", ");
}

/** Runs in the page: the camera and the model orbits at time t. */
export const viewsAt = (t) => ({
  cam: window.__mkCam(t),
  orbit: window.MK_SCENE.filter((o) => o.type === "model" && o.orbit && (!o.show || (t >= o.show[0] && t <= o.show[1]))).map((o) => ["azimuth", "elevation", "distance"].map((k) => window.MK.val(o.orbit[k] ?? 0, t))),
});
export function describeMove(a, b, size) {
  const list = [cameraMove(a.cam, b.cam, size)];
  const moved = (i, min) => a.orbit.some((o, j) => b.orbit[j] && Math.abs(b.orbit[j][i] - o[i]) > min);
  if (moved(0, 2) || moved(1, 2)) list.push("3D orbit");
  if (moved(2, 0.1)) list.push("3D dolly");
  return list.filter(Boolean).join(", ");
}
// The span of a panel in which only the shot itself moves (a hard cut at its edge is not a move).
export const moveSpan = (p) => { const e = Math.min(0.05, (p.end - p.start) / 4); return [p.start + e, p.end - e]; };

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const count = (n, what) => `${n} ${what}${n === 1 ? "" : "s"}`;
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
export const BOARD_WIDTH = 1400;
export function boardHtml({ name, panels, size: [W, H], total, lang, draft }) {
  const cols = W >= H ? 3 : 5;
  return `<!DOCTYPE html><html lang="${esc(lang)}"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;padding:28px;width:${BOARD_WIDTH}px;background:#fff;color:#18181b;font:15px/1.4 system-ui,sans-serif}
h1{font-size:22px;margin:0}header{margin-bottom:20px}header p{margin:2px 0 0;color:#52525b}
main{display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:24px 18px}
img{display:block;width:100%;aspect-ratio:${W}/${H};border:1px solid #d4d4d8}
h2{display:flex;justify-content:space-between;gap:8px;font-size:15px;margin:7px 0 3px;font-variant-numeric:tabular-nums}h2 span{font-weight:400;color:#52525b}
p{margin:0;overflow-wrap:anywhere}.m{color:#52525b;font-size:13px;margin-top:4px}
</style></head><body><header><h1>${esc(name)}</h1><p>${count(panels.at(-1)?.shot ?? 0, "shot")} · ${count(panels.length, "panel")} · ${total.toFixed(1)} s · ${W}×${H}${draft ? " · estimated timing" : ""}</p></header><main>
${panels.map((p) => `<section><img src="${p.img}"><h2>${esc(p.label)}<span>${clock(p.start)}–${clock(p.end)}</span></h2><p>${p.text ? `${p.continued ? "… " : ""}${esc(p.text)}` : "(no narration)"}</p><p class="m">${esc(panelNote(p))}</p></section>`).join("\n")}
</main></body></html>`;
}
// Only what is known to move is named: a photo or an element can move on its own while the camera stays.
export const panelNote = (p) => [p.enter && p.enter !== "start" ? `in: ${p.enter}` : null, p.move ? `camera: ${p.move}` : null].filter(Boolean).join(" · ");
export const panelLine = (p) => `${p.label.padEnd(4)} ${p.start.toFixed(2).padStart(6)} – ${p.end.toFixed(2).padStart(6)}  frame ${p.at.toFixed(2)}  ${panelNote(p) ? `[${panelNote(p)}]  ` : ""}${p.text ? `${p.continued ? "… " : ""}${p.text}` : "(no narration)"}`;
