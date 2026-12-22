// Sequential dialogue. One clock drives the voice mix, captions, poses and mouths.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { ffmpegPath } from "./tools.mjs";
import { audioDuration, timingOf } from "./timing.mjs";
import { speak, wordsFromAudio } from "./voice.mjs";
import { inferPhones, visemeTrack } from "./phonemes.mjs";

// Speed, pitch in semitones, gain and a matching gesture.
export const emotions = {
  neutral: [1, 0, 1, "explain"], curious: [.96, 1.2, 1, "curious"],
  excited: [1.10, 2, 1.1, "celebrate"], surprised: [1.04, 2.5, 1.06, "surprised"],
  sad: [.87, -1.6, .8, "sad"], calm: [.92, -.5, .88, "idle"],
  angry: [1.07, -1, 1.15, "explain"], happy: [1.04, 1, 1, "wave"],
};
const range = (value, min, max, label) => {
  if (!Number.isFinite(value) || value < min || value > max) throw new Error("Invalid dialogue " + label);
  return value;
};
function plan({cast, turns, gap = .25}) {
  if (!Array.isArray(turns) || !turns.length) throw new Error("dialogue needs turns");
  return turns.map(({speaker, text, emotion, pause, ...line}) => {
    if (typeof speaker !== "string" || !speaker || !cast || !Object.hasOwn(cast, speaker) || !cast[speaker])
      throw new Error("Unknown speaker: " + speaker);
    if (typeof text !== "string" || !text.trim()) throw new Error("Empty dialogue for " + speaker);
    const profile = cast[speaker];
    emotion ??= profile.emotion ?? "neutral";
    if (!Object.hasOwn(emotions, emotion)) throw new Error("Unknown emotion: " + emotion);
    if (line.reactions !== undefined) {
      if (!line.reactions || typeof line.reactions !== "object" || Array.isArray(line.reactions))
        throw new Error("Dialogue reactions must map listeners to emotions");
      for (const [id, mood] of Object.entries(line.reactions)) {
        if (id === speaker || !Object.hasOwn(cast, id) || !cast[id]) throw new Error("Invalid listener: " + id);
        if (typeof mood !== "string" || !Object.hasOwn(emotions, mood)) throw new Error("Unknown reaction: " + mood);
      }
    }
    const [tempo, shift, level, pose] = emotions[emotion];
    return { ...line, speaker, text, emotion, pose: line.pose ?? pose, voice: profile.voice,
      pause: range(pause ?? gap, 0, 30, "pause"),
      speed: range((profile.speed ?? 1)*tempo, .5, 2, "speed"),
      pitch: range((profile.pitch ?? 0)+shift, -12, 12, "pitch"),
      gain: range((profile.gain ?? 1)*level, 0, 4, "gain") };
  });
}

// A dry run never invokes a voice service. Only --dub reads recordings or synthesizes turns.
export async function prepareDialogue(dialogue, {dub = false, outDir, name, specPath, lang = "en"} = {}) {
  const lines = plan(dialogue);
  if (dub) {
    if (!name || /[\\/]/.test(name)) throw new Error("Invalid dialogue output name");
    for (const line of lines) if (!line.audio && !line.voice) throw new Error("Missing voice for " + line.speaker);
    mkdirSync(outDir, { recursive: true });
  }
  const timing = { duration: 0, draft: !dub, turns: [], cues: [], words: [] };
  const inputs = [], filters = [];
  for (const [i, line] of lines.entries()) {
    const {speaker, text, emotion, pose, pitch, speed, gain, pause} = line;
    let take;
    if (!dub) take = timingOf({text, lang, estimateWords:true});
    else {
      const clip = line.audio ? {audio: resolve(dirname(specPath), line.audio)} :
        await speak({text, voice:line.voice, lang, out:join(outDir, name + ".turn-" + i + ".m4a")});
      const duration = audioDuration(clip.audio);
      take = {duration, words: line.words ?? clip.words ?? wordsFromAudio({text, audio:clip.audio, duration})};
      inputs.push("-i", clip.audio);
    }
    let previous = 0;
    for (const word of take.words) {
      if (!Array.isArray(word) || typeof word[0] !== "string" || !Number.isFinite(word[1]) ||
          !Number.isFinite(word[2]) || word[1] < previous-.001 || word[2] < word[1] || word[2] > take.duration+.01)
        throw new Error("Invalid dialogue word timing for " + speaker);
      previous = word[2];
    }
    const start = timing.duration, end = start + take.duration/speed;
    const offset = ([token,a,b]) => [token, start + a/speed, start + b/speed];
    const words = take.words.map(offset);
    const phones = dub && line.phonemes ? line.phonemes : inferPhones(take.words, dialogue.pronunciations, lang);
    const visemes = visemeTrack(phones, take.duration).map(([a,b,...shape]) => [start+a/speed, start+b/speed, ...shape]);
    timing.words.push(...words);
    timing.turns.push({speaker, text, emotion, pose, start, end, visemes,
      ...(line.reactions && {reactions:line.reactions})});
    timing.cues.push({text, start, end});
    timing.duration = end + (i === lines.length-1 ? 0 : pause);
    if (dub) {
      // Separate pitch from tempo. Pad/trim each line to its planned sample boundary so drift cannot accumulate.
      const rate = Math.round(44100*2**(pitch/12));
      const samples = Math.round(44100*timing.duration) - Math.round(44100*start);
      const tempo = speed*44100/rate;
      const stretch = tempo >= .5 && tempo <= 2 ? `atempo=${tempo}` :
        `atempo=${Math.sqrt(tempo)},atempo=${Math.sqrt(tempo)}`;
      filters.push(`[${i}:a]aresample=44100,aformat=channel_layouts=mono,asetrate=${rate},aresample=44100,` +
        `${stretch},volume=${gain},apad,atrim=end_sample=${samples},asetpts=PTS-STARTPTS[t${i}]`);
    }
  }
  let audio = null;
  if (dub) {
    audio = join(outDir, name + ".dialogue.wav");
    filters.push(lines.map((_,i) => "[t"+i+"]").join("") + "concat=n="+lines.length+":v=0:a=1,alimiter=limit=0.96:level=0[mix]");
    execFileSync(ffmpegPath, ["-v","error","-y",...inputs,"-filter_complex",filters.join(";"),"-map","[mix]",audio]);
  }
  return {timing, audio};
}

export function bindSpeech(o, timing, cast) {
  if (o.type !== "mascot") return o;
  if (o.speaker !== undefined) {
    if (!cast || !Object.hasOwn(cast, o.speaker) || !timing.turns) throw new Error("No dialogue for speaker: " + o.speaker);
    const own = timing.turns.filter(t => t.speaker === o.speaker);
    const pose = [[0, "idle"]], expressions = [];
    // A listener can react through the pause without borrowing the speaker's mouth track.
    for (const [i, t] of timing.turns.entries()) {
      const speaking = t.speaker === o.speaker;
      if (!speaking && !Object.hasOwn(t.reactions ?? {}, o.speaker)) continue;
      const mood = speaking ? t.emotion : t.reactions[o.speaker];
      const end = speaking ? t.end : timing.turns[i+1]?.start ?? t.end;
      const gesture = speaking ? t.pose : mood === "curious" ? "think" : mood === "happy" ? "idle" : emotions[mood][3];
      if (pose.length > 1 && pose.at(-1)[0] === t.start) pose.pop();
      pose.push([t.start, gesture], [end, "idle"]);
      expressions.push([t.start, end, mood]);
    }
    return {kind:cast[o.speaker].kind, ...o, pose:o.pose ?? pose,
      expressions,
      talk:own.map(t => [t.start,t.end]), visemes:own.flatMap(t => t.visemes)};
  }
  if (!o.phonemes && o.speech !== "phonemes") return o;
  const visemes = visemeTrack(o.phonemes ?? inferPhones(timing.words ?? []), timing.duration);
  return {...o, talk:o.talk ?? true, visemes};
}
