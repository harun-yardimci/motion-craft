// ARPAbet phones → [jaw opening, lip width, smile]. A silence is a rest,
// and a bilabial stop must close even in an open-mouthed pose.
const shapes = [
  ["SIL PAU SP", 0, .85, .25],
  ["M B P", 0, .78, .08],
  ["F V", .13, .96, .04],
  ["TH DH T D N L S Z", .22, 1.05, .14],
  ["SH ZH JH CH R", .32, .73, .02],
  ["K G NG HH", .42, .95, .07],
  ["AA AE AH AY AW", .93, 1.07, .12],
  ["EH EY IH IY Y", .43, 1.27, .42],
  ["AO OW OY", .76, .63, 0],
  ["W UW UH ER", .46, .48, 0],
];
const visemes = new Map(shapes.flatMap(([list, ...shape]) => list.split(" ").map(p => [p, shape])));
function phone(value) {
  const p = String(value).toUpperCase().replace(/[012]$/, "");
  if (!visemes.has(p)) throw new Error("Unknown ARPAbet phoneme: " + value);
  return p;
}

// Small fallback for drafts. Prefer aligned phones or an author's pronunciation
// for names, non-English scripts and irregular spellings.
const common = {
  a:"AH", the:"DH AH", you:"Y UW", your:"Y AO R", what:"W AH T", who:"HH UW", how:"HH AW",
  i:"AY", my:"M AY", it:"IH T", is:"IH Z", of:"AH V", to:"T UW", one:"W AH N", two:"T UW",
  are:"AA R", have:"HH AE V", no:"N OW", now:"N AW", yes:"Y EH S", me:"M IY", we:"W IY",
  oh:"OW", why:"W AY", do:"D UW", can:"K AE N", was:"W AH Z", out:"AW T", all:"AO L",
};
const letters = {
  a:"AE", b:"B", c:"K", d:"D", e:"EH", f:"F", g:"G", h:"HH", i:"IH", j:"JH", k:"K",
  l:"L", m:"M", n:"N", o:"AO", p:"P", q:"K", r:"R", s:"S", t:"T", u:"AH", v:"V",
  w:"W", x:"K S", y:"Y", z:"Z", sh:"SH", ch:"CH", th:"TH", ph:"F", ng:"NG", ee:"IY",
  oo:"UW", ou:"AW", ow:"OW", ai:"EY", ck:"K", ea:"IY", ay:"EY", oa:"OW", qu:"K W",
};
export function inferPhones(words, pronunciations = {}, lang = "en") {
  const track = [];
  for (const [word, start, end] of words) {
    if (!(end > start)) continue;
    // Look up the author's spelling before reducing a word to the English fallback alphabet.
    const spelling = word.normalize("NFC").toLocaleLowerCase(lang).replace(/[^\p{L}\p{M}]/gu, "");
    const key = spelling.replace(/[^a-z]/g, "");
    const override = Object.hasOwn(pronunciations, spelling) ? pronunciations[spelling] : null;
    const symbols = override ?? (Object.hasOwn(common, key) ? common[key] :
      (key.replace(/(.)\1(?![aeiou])/g, (pair, c) => /[aeiou]/.test(c) ? pair : c)
        .match(/sh|ch|th|ph|ng|ee|oo|ou|ow|ai|ck|ea|ay|oa|qu|[a-z]/g) ?? []).map(x => letters[x]).join(" "));
    if (!symbols) continue;
    const seq = symbols.trim().split(/\s+/).map(phone);
    const weights = seq.map(p => /^[AEIOU]/.test(p) ? 2 : 1);
    const unit = (end - start) / weights.reduce((a,b) => a+b);
    let at = start;
    seq.forEach((p,i) => {
      const stop = i === seq.length - 1 ? end : at + weights[i]*unit;
      track.push([p, at, stop]);
      at = stop;
    });
  }
  return track;
}

export function visemeTrack(phones, duration = Infinity) {
  if (!Array.isArray(phones)) throw new Error("phonemes must be [symbol, start, end] triples");
  let last = 0;
  return phones.map(row => {
    const [symbol, start, end] = Array.isArray(row) ? row : [];
    if (![start,end].every(Number.isFinite) || start < last - 1e-6 || start < 0 || end <= start || end > duration + .001)
      throw new Error("Invalid or overlapping phoneme timing: " + JSON.stringify(row));
    last = end;
    return [start, end, ...visemes.get(phone(symbol))];
  });
}
