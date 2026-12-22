import test from "node:test";
import assert from "node:assert/strict";
import {kitOf, prepareDialogue} from "../engine/index.mjs";

const kit=kitOf(null,[1280,720]);
async function sceneOf(name) {
  const {dialogue,build}=await import("../../examples/"+name+".mjs");
  const {timing}=await prepareDialogue(dialogue);
  const {scene}=build({turns:timing.turns,end:timing.duration},kit);
  const [stage,insert]=scene.filter(o=>o.type==="model");
  return {timing,stage,insert,scene};
}

test("stage3D keeps independent lip tracks on parented heads across camera cuts",async()=>{
  const {timing,stage}=await sceneOf("cargo-chirp");
  const ids=new Set();
  for(const {id,parent} of stage.bones){
    assert.ok(!parent || ids.has(parent));
    assert.ok(!ids.has(id));
    ids.add(id);
  }
  for(const name of ["dot","bo","pip"]){
    const head=name+".head";
    assert.equal(stage.bones.find(b=>b.id===head).parent,name+".chest");
    const mouth=stage.parts.find(p=>p.bone===head && Array.isArray(p.stretch?.[0]));
    const jaw=mouth.stretch[1], lips=mouth.stretch[0];
    const speech=timing.turns.filter(t=>t.speaker===name);
    const phones=speech.flatMap(t=>t.visemes);
    for(const [at,,open,width] of phones){
      assert.ok(jaw.some(([t,v,d])=>t===at && v===1+6*open && (open || d===0)));
      assert.ok(lips.some(([t,v])=>t===at && v===width));
    }
    for(const [at,v] of jaw) if(v!==1)
      assert.ok(speech.some(t=>t.start<=at && at<t.end));
    assert.equal(jaw.at(-1)[1],1);
  }
  assert.ok(stage.orbit.azimuth.some(([,v])=>v>0) && stage.orbit.azimuth.some(([,v])=>v<0));
  assert.ok(stage.orbit.distance.some(([,,d])=>d>0));
});

test("stage3D cutaways share the camera, exclude the actors and preserve the prop clock",async()=>{
  for(const name of ["magnet-turn","hidden-cubes","seed-window","token-odds"]){
    const {stage,insert}=await sceneOf(name);
    assert.deepEqual(stage.orbit,insert.orbit);
    assert.deepEqual(insert.parts,stage.parts.slice(0,insert.parts.length));
    assert.deepEqual(insert.bones,stage.bones.slice(0,insert.bones.length));
    assert.ok(!insert.bones.some(b=>b.id.endsWith(".head")));
    assert.deepEqual(insert.opacity,stage.opacity.map(([t,v,...rest])=>[t,1-v,...rest]));
  }
});

test("stage3D rejects missing actors, invalid cuts and overlapping inserts", async()=>{
  const {timing}=await sceneOf("firefly-trail");
  const T={turns:timing.turns,end:timing.duration};
  const spec={actors:{moss:{},rue:{}},shots:[[0,0,10,9,[0,1,0]]],title:"Test"};
  assert.throws(()=>kit.stage3D(T,{...spec,actors:{rue:{}}}),/missing actor/);
  assert.throws(()=>kit.stage3D(T,{...spec,shots:[[0,0,0,-1,[0,0,0]]]}),/invalid shot/);
  assert.throws(()=>kit.stage3D(T,{...spec,inserts:[[1,3],[2,5]]}),/insert/);
});

test("hidden cubes uses two identical 3 by 2 layers and a true overhead count",async()=>{
  const {stage,insert,timing,scene}=await sceneOf("hidden-cubes");
  for(const layer of ["layer0","layer1"]){
    const cubes=insert.parts.filter(p=>p.bone===layer);
    assert.equal(new Set(cubes.map(c=>c.at.join())).size,6);
    assert.deepEqual([0,1,2].map(k=>new Set(cubes.map(c=>c.at[k])).size),[3,1,2]);
  }
  const [,front,,count,layers,answer]=timing.turns;
  assert.ok(front.start-timing.turns[0].end>1);
  assert.ok(stage.orbit.elevation.some(([t,v])=>t===count.start && v===90));
  assert.ok(answer.start-layers.end>1);
  assert.ok(scene.some(o=>o.type==="text" && o.text.some(([t,v])=>t===answer.start && v==="6 × 2 = 12")));
});

test("token odds removes one red token and keeps both blue tokens for the second draw",async()=>{
  const {insert,timing}=await sceneOf("token-odds");
  const tokens=insert.parts.filter(p=>p.bone && p.r>.4);
  const after=tokens.filter(p=>p.opacity===1);
  assert.deepEqual([tokens.length,after.length],[5,4]);
  // The blue tokens have one dot, the red tokens have two dots.
  const blue=p=>insert.parts.filter(q=>q.bone===p.bone && q!==p).length===1;
  assert.equal(tokens.filter(blue).length,2);
  assert.equal(after.filter(blue).length,2);
  assert.ok(tokens.find(t=>!after.includes(t)).opacity.at(-1)[0]<timing.turns[4].start);
  assert.ok(timing.turns[5].start-timing.turns[4].end>1.5);
});

test("magnet turn: facing ends start alike, turn once and meet without overlap",async()=>{
  const {insert,timing}=await sceneOf("magnet-turn");
  const [left,right]=insert.bones;
  const ends=bone=>insert.parts.filter(p=>p.bone===bone.id && p.w>.5).sort((a,b)=>a.at[0]-b.at[0]);
  const [west,east]=ends(right);
  assert.equal(ends(left)[1].color,west.color);
  assert.notEqual(west.color,east.color);
  assert.equal(left.rot[1],0);
  const [at,rotation,duration]=right.rot[1].at(-1);
  assert.equal(rotation,180);
  assert.ok(at>=timing.turns[3].start && at+duration<=timing.turns[4].start);
  const gaps=left.at[0].map(([,x],i)=>right.at[0][i][1]-x);
  assert.ok(gaps[1]>gaps[0]);
  assert.equal(gaps[2],west.w+east.w);
});

test("seed window: the root grows down before the shoot rises, with one fixed endpoint",async()=>{
  const {insert,timing}=await sceneOf("seed-window");
  const stems=insert.parts.filter(p=>p.shape==="cylinder" && p.stretch);
  const main=stems.filter(p=>p.offset[0][1][1]===0);
  assert.equal(main.length,2);
  const [root,shoot]=main;
  assert.equal(root.offset[1][1][1],-root.h/2);
  assert.equal(shoot.offset[1][1][1],shoot.h/2);
  assert.ok(root.stretch[1][1][0]<shoot.stretch[1][1][0]);
  assert.equal(shoot.stretch[1][1][0],timing.turns[3].start);
  for(const p of stems){
    const [x,y]=p.offset;
    assert.ok(Math.abs(Math.hypot(x[1][1],y[1][1])-p.h/2)<1e-8);
  }
});
