import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const MK = {};
runInNewContext(readFileSync(new URL("../engine/human.js", import.meta.url), "utf8"), { window: { MK } });
const { gait, reach } = MK.human;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

test("each stance pins a shoe in world space, only running has a flight phase", () => {
  for (const [style, travel, stance] of [["walk",640,0.5],["run",1120,0.32]]) {
    for (const [foot, start] of [["near",0],["far",0.5]]) {
      for (let i = 0; i <= 20; i++) {
        const p = start + stance*i/20, leg = gait(style,p)[foot];
        close(leg.y, -38);
        close(leg.x + travel*p, (start + stance/2)*travel);
      }
    }
    let air = 0;
    for (let i = 0; i < 100; i++) {
      const { near, far, hip } = gait(style,i/100);
      if (near.y < -38.01 && far.y < -38.01) air++;
      for (const leg of [near,far]) {
        close(Math.hypot(leg.kneeX,leg.kneeY-hip), 221);
        close(Math.hypot(leg.kneeX-leg.x,leg.kneeY-leg.y), 221);
      }
    }
    assert.equal(air > 0, style === "run");
  }
});

test("both palms reach their targets after lean and stretch, distant targets clamp to arm length", () => {
  const rad = Math.PI/180, hip = -430, pose = { lean: 9, sx: 0.97, sy: 1.03 };
  for (const side of [-1,1]) {
    const { shoulder, elbow } = reach(side*314, -604, hip, side, pose);
    const a = shoulder*rad, b = a + elbow*rad, r = pose.lean*rad;
    const x = side*(91 + 147*Math.sin(a) + 183*Math.sin(b))*pose.sx;
    const y = (-219 + 147*Math.cos(a) + 183*Math.cos(b))*pose.sy;
    close(x*Math.cos(r)-y*Math.sin(r), side*314);
    close(hip+x*Math.sin(r)+y*Math.cos(r), -604);
    close(reach(side*1500,0,hip,side,pose).elbow, 0);
  }
});
