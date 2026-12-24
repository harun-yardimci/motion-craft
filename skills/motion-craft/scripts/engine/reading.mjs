// Reading time (2.19): does on-screen text stay long enough to be read? Letters are counted without spaces.
//   comfortable: 15 letters a second + 0.5 s to notice the text; less is a warning.
//   fast:        20 letters a second + 0.5 s; less is an error, the text leaves before it can be read.
// Calibrated on about 140 finished vertical shorts with Turkish text: a longer allowance (1.5 s) flagged almost every
// approved video. Captions that follow the voice are not meant for this check: they have their own pace.
export const READING = { comfortable: 15, fast: 20, notice: 0.5, min: 1 };

export const letters = (text) => [...String(text ?? "").replace(/\s+/g, "")].length;
/** Seconds needed to read `text` at `rate` letters a second. */
export const readingTime = (text, rate = READING.comfortable) => Math.max(READING.min, letters(text) / rate + READING.notice);

/**
 * @param items [{ name, text, start, end, fixed }] in seconds. fixed: the time on screen cannot follow the text (a template
 *              with a set length), so it is never an error, only a warning.
 * @returns [{ level: "error" | "warning", name, text, shown, need }]; need: seconds for the level that was missed.
 */
export function readingIssues(items) {
  const out = [];
  for (const { name, text, start, end, fixed } of items) {
    if (!letters(text)) continue;
    const shown = end - start, fast = readingTime(text, READING.fast), easy = readingTime(text);
    if (!fixed && shown + 0.05 < fast) out.push({ level: "error", name, text, shown, need: fast });
    else if (shown + 0.05 < easy) out.push({ level: "warning", name, text, shown, need: easy });
  }
  return out;
}
