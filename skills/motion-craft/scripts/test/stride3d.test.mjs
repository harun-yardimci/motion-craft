import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { kitOf, prepareDialogue } from "../engine/index.mjs";
import { stride3D } from "../engine/stride3d.mjs";

// Exercise the renderer's actual interpolator, easing functions and joint transforms.
const window={MK_SCENE:[]};
for(const file of ["runtime","fx","model"]){
  if(file==="model") window.MK.story={clamp:x=>Math.max(0,Math.min(1,x))};
  runInNewContext(readFileSync(new URL("../engine/"+file+".js",import.meta.url),"utf8"),{window});
}
const {poseBones,val}=window.MK, kit=kitOf(null,[1280,720]);
const close=(x,y,eps=1e-6)=>assert.ok(Math.abs(x-y)<eps,x+" != "+y);
const play=async name=>{
  const {dialogue,build}=await import("../../examples/"+name+".mjs");
  const {timing}=await prepareDialogue(dialogue);
  const result=build({turns:timing.turns,end:timing.duration},kit);
  return {...result,turns:timing.turns,model:result.scene.find(o=>o.type==="model")};
};

test("walking plants a shoe, running includes flight, and a diagonal trip ends at its target",async()=>{
  const {timing}=await prepareDialogue({cast:{ava:{}},turns:[{speaker:"ava",text:"Ready to go?"}]});
  for(const gait of ["walk","run"]){
    const actors={ava:{at:[0,0,0],moves:[{start:1,end:4,to:[1.8,2.4],gait}]}};
    const {scene}=kit.stage3D({turns:timing.turns,end:5},{actors,shots:[[0,0,10,10,[0,1,0]]]});
    const {bones,sfx}=scene[0];
    let flight=0;
    for(let i=0;i<=192;i++){
      const pose=poseBones(bones,1+i/64);
      const feet=[-1,1].map(s=>pose.get("ava.ankle"+s));
      if(feet.every(f=>f.at[1]>.168)) flight++;
      for(const foot of feet){
        assert.ok(foot.at[1]>=.157);
        close(foot.R[4],1);
      }
    }
    assert.equal(flight>0,gait==="run");
    assert.equal(sfx.length,gait==="run"?5:7);
    for(const [i,step] of sfx.entries()){
      const foot="ava.ankle"+(i%2?-1:1);
      const landing=poseBones(bones,step.at).get(foot).at;
      close(landing[1],.16);
      const held=poseBones(bones,step.at+.09).get(foot).at;
      if(i<sfx.length-1) held.forEach((x,k)=>close(x,landing[k],.003));
    }
    const finish=poseBones(bones,4.4).get("ava.root");
    close(finish.at[0],1.8); close(finish.at[2],2.4);
    close(finish.R[0],1);
  }
});

test("grips hold their sockets through turns, shared handoffs and changing body height",async()=>{
  for(const name of ["moon-mail","park-pass","coast-cart","pitch-pals","island-steps","relay-clock"]){
    const {model}=await play(name);
    const {bones}=model;
    const arms=bones.filter(b=>b.reach);
    assert.ok(arms.length>=2,name);
    for(const b of arms) for(const g of b.reach){
      for(let i=0;i<=32;i++){
        const time=g.start+(g.end-g.start)*i/32;
        const pose=poseBones(bones,time);
        const hand=pose.get(b.id.replace(".arm",".hand")).at;
        const {at,R}=pose.get(g.prop);
        for(let j=0;j<3;j++){
          const target=at[j]+g.offset.reduce((v,d,k)=>v+d*R[j*3+k],0);
          close(hand[j],target);
        }
      }
    }
  }
});

test("the arm follows a rotating socket and clamps a distant target to its full reach",async()=>{
  const {model}=await play("moon-mail");
  const b=model.bones.find(b=>b.id==="mail");
  b.at=[-3.16,1.43,.2]; b.rot=[0,90,0];
  const hand=()=>poseBones(model.bones,0).get("pip.hand-1").at;
  close(hand()[0],-3.16); close(hand()[2],.58);
  b.at=[40,20,10];
  const shoulder=poseBones(model.bones,0).get("pip.arm-1").at;
  close(Math.hypot(...hand().map((x,i)=>x-shoulder[i])),.858);
});

test("both hands transfer the baton on the split, and the second runner finishes one second later",async()=>{
  const {model,turns,sounds,scene}=await play("relay-clock");
  const [start,,pass,finish]=sounds.map(s=>s.at);
  close(pass-start,2); close(finish-pass,1);
  const arms=model.bones.filter(b=>b.reach);
  close(arms[0].reach[0].end,pass); close(arms[1].reach[0].start,pass);
  const pose=poseBones(model.bones,pass);
  close(pose.get("baton").at[0],0);
  close(poseBones(model.bones,finish).get("mia.root").at[0],3.59);
  assert.ok(turns[5].start-turns[4].end>1.5);
  assert.equal(val(scene.find(o=>o.type==="text").text,turns[5].start),"2 s + 1 s = 3 s");
});

test("the subtraction trip reverses direction and ends two spaces from zero",async()=>{
  const {model,turns}=await play("island-steps");
  const x=t=>poseBones(model.bones,t).get("ivy.root").at[0];
  close(x(turns[3].start)-x(0),4*1.16);
  close(x(turns[5].start)-x(0),2*1.16);
  assert.ok(turns[2].start-turns[1].end>1.5);
});

test("cart coasts after release, wheel displacement matches the radius and drum hits touch the skins",async()=>{
  const {model,turns}=await play("coast-cart");
  const cart=model.bones.find(b=>b.id==="cart"),wheel=model.bones.find(b=>b.parent==="cart");
  const release=turns[2].start;
  assert.ok(val(cart.at[0],release+.6)>val(cart.at[0],release));
  for(const t of [release-.5,release,release+.6,turns[4].start])
    close(val(cart.at[0],t),-val(wheel.rot[2],t)*Math.PI/180*.245);
  const {model:music,sounds}=await play("pitch-pals");
  assert.equal(sounds.length,6);
  for(const {name,at} of sounds){
    const head=poseBones(music.bones,at).get(name==="lowDrum"?"ray.hand-1":"bea.hand1");
    close(head.at[1],1.22);
  }
});

test("invalid trips, unresolved props and competing hand targets fail at build time",async()=>{
  const travel=moves=>stride3D([0,0,0],0,moves);
  const leg={start:1,end:3,to:[2,1]};
  for(const bad of [{gait:"jump"},{to:[0,0]},{to:[NaN,1]},{end:1},{start:-1}])
    assert.throws(()=>travel([{...leg,...bad}]),/stage3D/);
  assert.throws(()=>travel([leg,{start:2,end:4,to:[3,0]}]),/overlapping/);
  const {turns}=await play("moon-mail");
  const grip={prop:"parcel",side:1,start:1,end:3};
  for(const grips of [[{...grip,prop:"missing"}],[grip,grip],[{...grip,side:0}]]){
    assert.throws(()=>kit.stage3D({turns,end:5},{actors:{pip:{grips},sol:{}},
      bones:[{id:"parcel"}],shots:[[0,0,10,10,[0,1,0]]]}),/invalid grip/);
  }
});
