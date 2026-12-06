// Preview (1.5): plays the scene in the browser together with its audio. Nothing is captured; renderAt(t) is called live.
// The timeline shows sentences, transitions, beats and sound effects. Sound effects do not play in the preview.
// Shortcuts: space play/pause · ← → one frame · ⇧← ⇧→ one second · ↑ ↓ previous/next sentence · G safe area.
(async () => {
  const P = window.MK_PREVIEW, [W, H] = window.MK_SIZE, stage = document.getElementById("stage");
  const css = document.createElement("style");
  css.textContent = `
    html,body{height:100%;background:#0E1118!important;color:#E7EAF2;font:13px/1.4 -apple-system,system-ui,sans-serif;overflow:hidden}
    #mkp-wrap{position:fixed;inset:0 0 132px 0;display:flex;align-items:center;justify-content:center;padding:12px}
    #mkp-box{position:relative;aspect-ratio:${W}/${H};max-width:100%;max-height:100%;height:100%;box-shadow:0 8px 40px #0009}
    #mkp-box svg{width:100%;height:100%}
    #mkp-safe{position:absolute;inset:0;pointer-events:none;display:none}
    #mkp-safe i{position:absolute;left:0;right:0;background:#ff3b3040;border:0 dashed #ff6b60}
    #mkp-bar{position:fixed;left:0;right:0;bottom:0;height:132px;background:#161A24;border-top:1px solid #2A3040;padding:10px 16px;box-sizing:border-box}
    #mkp-row{display:flex;gap:12px;align-items:center;margin-bottom:8px}
    #mkp-row button{background:#2B6BE4;color:#fff;border:0;border-radius:6px;padding:6px 14px;font:inherit;font-weight:600;cursor:pointer;min-width:84px}
    #mkp-row select,#mkp-row label{font:inherit;color:inherit}
    #mkp-row select{background:#222838;border:1px solid #333B50;border-radius:5px;padding:4px}
    #mkp-time{font-variant-numeric:tabular-nums;min-width:150px}
    #mkp-cue{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#AEB6C8}
    #mkp-tl{position:relative;height:56px;background:#0E1118;border-radius:6px;cursor:pointer;overflow:hidden;user-select:none}
    #mkp-tl .c{position:absolute;top:0;height:26px;border-left:1px solid #46506A;box-sizing:border-box;padding:4px 5px;font-size:11px;color:#8E98AE;white-space:nowrap;overflow:hidden}
    #mkp-tl .c:nth-child(odd){background:#1A2030}
    #mkp-tl .t{position:absolute;top:26px;height:16px;width:2px;background:#F2B33D}
    #mkp-tl .t span{position:absolute;left:4px;top:0;font-size:10px;color:#F2B33D;white-space:nowrap}
    #mkp-tl .b{position:absolute;bottom:0;height:8px;width:1px;background:#3FD0BF99}
    #mkp-tl .s{position:absolute;bottom:9px;height:5px;width:5px;margin-left:-2px;border-radius:50%;background:#E76FD0}
    #mkp-head{position:absolute;top:0;bottom:0;width:2px;background:#fff;pointer-events:none}
    #mkp-note{color:#8E98AE;margin-left:auto;font-size:12px}`;
  document.head.appendChild(css);
  const wrap = Object.assign(document.createElement("div"), { id: "mkp-wrap" }), box = Object.assign(document.createElement("div"), { id: "mkp-box" });
  stage.removeAttribute("width"); stage.removeAttribute("height"); box.appendChild(stage); wrap.appendChild(box); document.body.appendChild(wrap);
  const safe = Object.assign(document.createElement("div"), { id: "mkp-safe" });
  if (P.safe) safe.innerHTML = `<i style="top:0;height:${P.safe[0] * 100}%;border-bottom-width:2px"></i><i style="bottom:0;height:${P.safe[1] * 100}%;border-top-width:2px"></i>`;
  box.appendChild(safe);
  const bar = Object.assign(document.createElement("div"), { id: "mkp-bar" });
  bar.innerHTML = `<div id="mkp-row"><button id="mkp-play">Play</button><span id="mkp-time"></span>
    <label>Speed <select id="mkp-rate"><option>0.5</option><option selected>1</option><option>1.5</option><option>2</option></select></label>
    ${P.safe ? '<label><input type="checkbox" id="mkp-safe-on"> Safe area</label>' : ""}
    <span id="mkp-cue"></span><span id="mkp-note">${P.draft ? "draft timing (no audio) · " : ""}sound effects do not play in the preview</span></div>
    <div id="mkp-tl"><div id="mkp-head"></div></div>`;
  document.body.appendChild(bar);
  const $ = (id) => document.getElementById(id), tl = $("mkp-tl"), pct = (t) => `${(t / P.total) * 100}%`;
  const add = (cls, t, html, w) => { const n = document.createElement("div"); n.className = cls; n.style.left = pct(t); if (w !== undefined) n.style.width = pct(w); if (html) n.innerHTML = html; tl.insertBefore(n, $("mkp-head")); return n; };
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  P.cues.forEach((c) => { add("c", c.start, esc(c.text), c.end - c.start).title = c.text; });
  P.trans.forEach((x) => add("t", x.at, `<span>${esc(x.type)}</span>`));
  P.beats.forEach((b) => add("b", b));
  P.sounds.forEach((x) => { add("s", x.at).title = x.name; });

  // Setup: same order as in capture (fonts, image sizes).
  await document.fonts.ready;
  for (const f of ["MKHand", "MKDisplay", "MKPoster", "MKGeo", "MKMono", "MKSans"]) for (const w of [500, 700]) { try { await document.fonts.load(`${w} 30px ${f}`, "ğüşıöçİ"); } catch {} }
  const dims = {};
  await Promise.all(Object.entries(window.MK_IMAGES).map(async ([k, href]) => { const i = new Image(); i.src = href; await i.decode(); dims[k] = [i.naturalWidth, i.naturalHeight]; }));
  for (const o of window.MK_SCENE) { if (o.img) o.size = dims[o.img]; if (o.pen?.img) o.pen.natural = dims[o.pen.img]; }

  const mk = (src) => { if (!src) return null; const a = new Audio(src); a.preload = "auto"; return a; };
  const nar = mk(P.audio), mus = mk(P.music?.src);
  if (mus) { mus.volume = Math.min(1, P.music.gain * 1.6); mus.loop = true; }
  let t = 0, playing = false, base = 0, rate = 1, err = null;
  const draw = () => {
    try { window.renderAt(t); err = null; } catch (e) { err = e.message; }
    $("mkp-head").style.left = pct(t);
    $("mkp-time").textContent = `${t.toFixed(2)} / ${P.total.toFixed(2)} s · frame ${Math.round(t * P.fps)}`;
    const cue = P.cues.findLast?.((c) => t >= c.start) ?? null;
    $("mkp-cue").textContent = err ? `ERROR: ${err}` : cue ? cue.text : "";
    $("mkp-cue").style.color = err ? "#ff6b60" : "";
  };
  const syncAudio = () => {
    if (nar) { if (t < nar.duration) { nar.currentTime = t; nar.playbackRate = rate; if (playing) nar.play().catch(() => {}); } else nar.pause(); }
    if (mus) { const d = mus.duration || 1e9, first = d - P.music.start; mus.currentTime = t < first ? P.music.start + t : (t - first) % d; mus.playbackRate = rate; if (playing) mus.play().catch(() => {}); }
  };
  const pause = () => { playing = false; nar?.pause(); mus?.pause(); $("mkp-play").textContent = "Play"; };
  const play = () => { if (t >= P.total - 0.02) t = 0; playing = true; base = performance.now() - (t * 1000) / rate; syncAudio(); $("mkp-play").textContent = "Pause"; requestAnimationFrame(tick); };
  const seek = (x) => { t = Math.max(0, Math.min(P.total, x)); base = performance.now() - (t * 1000) / rate; if (playing) syncAudio(); draw(); };
  function tick() {
    if (!playing) return;
    // The clock is taken from the narration audio (sound and picture do not drift apart); if the audio has ended or is absent, from the wall clock.
    t = nar && !nar.paused && !nar.ended ? nar.currentTime : ((performance.now() - base) / 1000) * rate;
    if (t >= P.total) { t = P.total; draw(); return pause(); }
    draw(); requestAnimationFrame(tick);
  }
  $("mkp-play").onclick = () => (playing ? pause() : play());
  $("mkp-rate").onchange = (e) => { rate = Number(e.target.value); base = performance.now() - (t * 1000) / rate; if (playing) syncAudio(); };
  if (P.safe) $("mkp-safe-on").onchange = (e) => { safe.style.display = e.target.checked ? "block" : "none"; };
  const at = (e) => { const r = tl.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * P.total; };
  let drag = false;
  tl.onpointerdown = (e) => { drag = true; tl.setPointerCapture(e.pointerId); seek(at(e)); };
  tl.onpointermove = (e) => { if (drag) seek(at(e)); };
  tl.onpointerup = () => { drag = false; };
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT") return;
    const cues = P.cues.map((c) => c.start);
    if (e.code === "Space") { e.preventDefault(); playing ? pause() : play(); }
    else if (e.code === "ArrowRight") seek(t + (e.shiftKey ? 1 : 1 / P.fps));
    else if (e.code === "ArrowLeft") seek(t - (e.shiftKey ? 1 : 1 / P.fps));
    else if (e.code === "ArrowDown") seek(cues.find((c) => c > t + 0.01) ?? P.total);
    else if (e.code === "ArrowUp") seek(cues.findLast?.((c) => c < t - 0.3) ?? 0);
    else if (e.code === "KeyG" && P.safe) { $("mkp-safe-on").checked = !$("mkp-safe-on").checked; $("mkp-safe-on").onchange({ target: $("mkp-safe-on") }); }
  });
  // Start time from the address bar: file.html#t=12.5
  const m = /t=([\d.]+)/.exec(location.hash); seek(m ? Number(m[1]) : 0);
  window.__mkPreviewReady = true;
})();
