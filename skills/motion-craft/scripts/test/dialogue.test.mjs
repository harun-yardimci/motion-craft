import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync, rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {prepareDialogue, bindSpeech} from "../engine/dialogue.mjs";
import {inferPhones, visemeTrack} from "../engine/phonemes.mjs";
import {AMBIENCE, audioArgs, ambienceOf} from "../engine/audio.mjs";
import {audioDuration, srtOf} from "../engine/timing.mjs";
import {ffmpegPath} from "../engine/tools.mjs";

const cast = {a:{kind:"lion",voice:"say:Unused"}, b:{kind:"fish",voice:"say:Unused"}};
const turns = [{speaker:"a",text:"Hello!",emotion:"sad",pause:.5},
  {speaker:"b",text:"Hello!",emotion:"excited"}];

test("silent dialogue keeps repeated lines, poses and the listener's mouth separate", async () => {
  const {timing, audio} = await prepareDialogue({cast, turns});
  const [first,second] = timing.turns;
  assert.equal(audio,null);
  assert.equal(second.start,first.end+.5);
  assert.ok(first.end > second.end-second.start);
  assert.equal(timing.words[1][1],second.start);
  assert.equal(srtOf(timing).match(/Hello!/g).length,2);
  for(const turn of timing.turns) {
    const actor = bindSpeech({type:"mascot",speaker:turn.speaker}, timing, cast);
    assert.equal(actor.kind,cast[turn.speaker].kind);
    assert.deepEqual(actor.talk,[[turn.start,turn.end]]);
    assert.ok(actor.visemes.length && actor.visemes.every(([a,b])=>a>=turn.start && b<=turn.end));
    assert.deepEqual(actor.pose.at(-1),[turn.end,"idle"]);
  }
  assert.throws(()=>bindSpeech({type:"mascot",speaker:"other"},timing,cast),/No dialogue/);
});

test("dialogue respects localized spellings before falling back to English", async () => {
  const {timing} = await prepareDialogue({
    cast, turns: [{speaker:"a",text:"İKİ, üç!"}],
    pronunciations: {"iki":"IY K IY", "üç":"UW CH"}
  }, {lang:"tr"});
  assert.equal(timing.turns[0].visemes.length, 5);
  assert.equal(timing.turns[0].visemes[3][0], timing.words[1][1]);
});

test("dialogue validates the entire cast before dubbing", async () => {
  for (const bad of [{speaker:"missing"}, {emotion:"unknown"}, {pause:-1}, {text:""}]) {
    await assert.rejects(prepareDialogue({cast,turns:[turns[0],{...turns[1],...bad}]},{dub:true}),
      /Unknown speaker|Unknown emotion|Invalid dialogue|Empty dialogue/);
  }
});

test("lip sync seals consonants, rounds vowels and respects exact times and stress digits", () => {
  const phones = inferPhones([["Moon!",1,1.8]],{moon:"M UW1 N"});
  const lips = visemeTrack(phones);
  assert.equal(lips[0][2],0);
  assert.ok(lips[1][2]>0 && lips[1][3]<lips[0][3]);
  assert.equal(lips.at(-1)[1],1.8);
  const actor = bindSpeech({type:"mascot",kind:"human",phonemes:[["P",.1,.3],["AA",.5,.6]]},{duration:1});
  assert.equal(actor.visemes[1][0],.5);
  assert.throws(()=>visemeTrack([["AA",0,.2],["B",.1,.3]]),/overlapping/);
  assert.throws(()=>visemeTrack([["NONE",0,.3]]),/ARPAbet/);
});

test("prerecorded lines are retimed against the rendered waveform, including the gap", async t => {
  const outDir = mkdtempSync(join(tmpdir(),"mc-dub-"));
  t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  execFileSync(ffmpegPath,["-v","error","-f","lavfi","-i","sine=f=460:d=1:r=44100",join(outDir,"clip.wav")]);
  const lines = turns.map(({speaker})=>({speaker,text:"Bee.",audio:"clip.wav",words:[["Bee",0,1]],
    phonemes:[["B",0,.2],["IY",.2,1]],pause:.25}));
  const {timing,audio} = await prepareDialogue({cast:{a:{speed:1.25},b:{pitch:2}},turns:lines},
    {dub:true,specPath:join(outDir,"scene.mjs"),outDir,name:"two"});
  assert.equal(timing.turns[0].visemes[1][0],.16);
  assert.equal(timing.turns[1].start,1.05);
  assert.equal(timing.words[1][1],1.05);
  assert.ok(Math.abs(audioDuration(audio)-2.05)<.015);
  const pcm = execFileSync(ffmpegPath,["-v","error","-i",audio,"-f","s16le","-ar","8000","-"]);
  const audible = time => pcm.subarray(time*16000,time*16000+800).some(n=>n);
  assert.ok(audible(.3) && !audible(.9) && audible(1.4));
});

test("ambience presets render actual audio without external assets", () => {
  assert.throws(()=>ambienceOf("unknown"),/Unknown ambience/);
  assert.throws(()=>ambienceOf({name:"rain",gain:NaN}),/gain/);
  for(const name of Object.keys(AMBIENCE)) {
    const {inputs,filter} = audioArgs({ambience:name,sounds:[],total:1});
    const pcm = execFileSync(ffmpegPath,["-v","error","-f","lavfi","-i","color=s=32x32:d=1",...inputs,
      "-filter_complex",filter,"-map","[a]","-t","1","-f","s16le","-"]);
    assert.ok(pcm.length && pcm.some(x=>x),name);
  }
});

test("listeners react through a pause, then take the floor without copying the other voice", async () => {
  const lines = [{...turns[0],reactions:{b:"curious",c:"surprised"}},turns[1]];
  const group = {...cast,c:{kind:"human"}};
  const {timing} = await prepareDialogue({cast:group,turns:lines});
  const [first,second] = timing.turns;
  const listen = speaker => bindSpeech({type:"mascot",speaker},timing,group);
  assert.deepEqual(listen("b").pose,[[0,"idle"],[0,"think"],[second.start,"celebrate"],[second.end,"idle"]]);
  assert.deepEqual(listen("b").expressions,[[0,second.start,"curious"],[second.start,second.end,"excited"]]);
  assert.deepEqual(listen("b").visemes,second.visemes);
  assert.deepEqual(listen("c").expressions,[[first.start,second.start,"surprised"]]);
  assert.deepEqual(listen("c").talk,[]);
  assert.deepEqual(listen("c").visemes,[]);
  assert.equal(bindSpeech({type:"mascot",speaker:"b",pose:"wave"},timing,group).pose,"wave");
  for (const reactions of [null, [], {a:"angry"}, {ghost:"calm"}, {b:"oops"}])
    await assert.rejects(prepareDialogue({cast, turns:[{...first,reactions}]},{dub:true}), /listener|reaction/);
});

async function conversation(name) {
  const spec = await import("../../examples/"+name+".mjs");
  const {timing} = await prepareDialogue(spec.dialogue);
  const {scene,sounds} = spec.build({turns:timing.turns,end:timing.duration},{font:{}});
  return {turns:timing.turns,scene,sounds};
}

test("first beat: every instrument strike lands in a gap between lines", async () => {
  const {turns,scene,sounds} = await conversation("first-beat");
  const players = scene.filter(o=>o.type==="mascot");
  assert.equal(players.length,3);
  assert.equal(sounds.length,12);
  for (const {at} of sounds) {
    assert.ok(turns.every(t=>at<t.start || at>t.end));
    assert.equal(players.filter(o=>o.rig.armL.some(([time])=>time===at)).length,1);
  }
});

test("balance box: remove equal pairs, leave four units and check the solution", async () => {
  const {turns,scene} = await conversation("balance-box");
  const units = scene.filter(o=>o.text==="1");
  const pans = [units.filter(o=>o.x<640),units.filter(o=>o.x>640)];
  assert.deepEqual(pans.map(p=>p.length),[3,7]);
  const lifts = pans.map(p=>p.filter(o=>o.ty).map(o=>o.ty[1][0]));
  assert.equal(lifts[0].length,3);
  assert.deepEqual(lifts[0],lifts[1]);
  assert.ok(lifts[0].every(t=>t>=turns[3].start && t<turns[3].end));
  const equation = scene.find(o=>o.text?.[0]?.[1]==="x = ?").text;
  assert.deepEqual(equation.slice(-2),[[turns[5].start,"x = 4"],[turns[6].start,"4 + 3 = 7"]]);
});

test("garden border: the revealed tiles cover the perimeter once after the thinking pause", async () => {
  const {turns,scene} = await conversation("garden-border");
  const tiles = scene.filter(o=>o.type==="rect" && o.in==="pop");
  const final = turns.at(-1);
  assert.ok(final.start-turns.at(-2).end>1.5);
  assert.ok(tiles.every(o=>o.show[0]>=final.start));
  const xs=[...new Set(tiles.map(o=>o.x))].sort((a,b)=>a-b);
  const ys=[...new Set(tiles.map(o=>o.y))].sort((a,b)=>a-b);
  assert.deepEqual([xs.length,ys.length,tiles.length],[8,5,22]);
  for(const x of xs) for(const y of ys) {
    const edge=x===xs[0] || x===xs.at(-1) || y===ys[0] || y===ys.at(-1);
    assert.equal(tiles.filter(o=>o.x===x && o.y===y).length, Number(edge));
  }
});
