// Human motion in a 1000-unit figure. Positions depend only on the requested phase.
(() => {
  const rad = Math.PI / 180;
  const cycles = { walk: { travel: 640, stance: 0.5 }, run: { travel: 1120, stance: 0.32 } };
  function gait(name, phase) {
    const { travel, stance } = cycles[name], run = name === "run";
    const step = phase * 2 - Math.floor(phase * 2);
    const flight = run ? Math.max(0, (step - stance * 2) / (1 - stance * 2)) : 0;
    const lift = run ? 4 * flight * (1 - flight) : 0;
    // Sink under load, then follow a parabola during the airborne part of a run.
    const hip = run ? -435 + 25 * Math.sin(Math.min(1, step / (2 * stance)) * Math.PI) - 32 * lift
      : -446 - 24 * Math.sin(Math.PI * step);
    function leg(offset) {
      const u = phase + offset - Math.floor(phase + offset);
      const q = Math.max(0, (u - stance) / (1 - stance)), arc = Math.sin(Math.PI * q);
      // In stance the ankle cancels forward travel exactly. Match its horizontal
      // velocity on either side of toe-off and bring the knee through on recovery.
      const x = travel * (stance / 2 - u + q*q*(3 - 2*q));
      const y = -38 - arc * (run ? 204 + 44 * Math.sin(2 * Math.PI * q) : 76);
      const d = Math.hypot(x, y - hip), bend = Math.sqrt(Math.max(0, 221**2 - d*d/4)) / d;
      return { x, y, kneeX: x/2 + (y-hip)*bend, kneeY: (hip+y)/2 - x*bend,
        angle: arc * (run ? 42 : 16) * Math.cos(Math.PI * q) };
    }
    return { hip, lift, near: leg(0), far: leg(0.5), swing: Math.cos(2*Math.PI*phase) };
  }

  // Undo the actor's placement and torso transform before solving the elbow.
  // The target is the palm centre, 34 units past the wrist along the forearm.
  function reach(x, y, hip, side, pose) {
    const c = Math.cos(pose.lean * rad), s = Math.sin(pose.lean * rad);
    const dx = side * (c*x + s*(y-hip)) / pose.sx - 91;
    const dy = (c*(y-hip) - s*x) / pose.sy + 219;
    const a = 147, b = 149 + 34, d = Math.max(b-a, Math.min(a+b, Math.hypot(dx,dy)));
    const elbow = Math.acos(Math.max(-1, Math.min(1, (d*d-a*a-b*b)/(2*a*b))));
    const shoulder = Math.atan2(dx,dy) - Math.atan2(b*Math.sin(elbow), a+b*Math.cos(elbow));
    return { shoulder: shoulder / rad, elbow: elbow / rad };
  }
  window.MK.human = { gait, reach };
})();
