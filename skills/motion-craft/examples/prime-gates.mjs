// A crowd tested gate by gate: the numbers from 2 to 100 fall through four tests (the sieve of Eratosthenes), the multiples
// drop to the sides and 25 primes land in the tray. Each item knows which gate stops it, so every count is exact. It ends with
// a call to comment: a word typed into a comment field and sent.
//   node scripts/motion.mjs examples/prime-gates.mjs --preview
export const size = [1080, 1920], theme = "night";
export const narration = { text: "Ninety-nine numbers walk in. How many are prime? First gate: no multiples of two. Second gate: no multiples of three. Then five. Then seven. Twenty-five are left, and every one of them is prime. Which one is your favorite? Tell me in the comments." };
const TESTS = [2, 3, 5, 7];
const items = Array.from({ length: 99 }, (_, i) => { const n = i + 2, out = TESTS.findIndex((p) => n % p === 0 && n !== p); return { text: n, ...(out < 0 ? {} : { out }) }; });
export function build(T, kit) {
  const { W, C } = kit, end = 1e9, ask = T("Which one");
  return {
    look: "clean",
    scene: [
      { type: "caption", look: "select", y: 310, size: 76, keys: ["prime", "two", "three", "five", "seven", "favorite", "comments"], accent: C.yellow, show: [0, end] },
      { type: "gates", x: 60, y: 410, w: 960, h: 1240, size: 38, itemSize: 60, label: "numbers", passLabel: "primes", items, at: 0.2, show: [0, ask], out: "fade",
        gates: [{ label: "not a multiple of 2", at: T.w("two") }, { label: "not a multiple of 3", at: T.w("three") }, { label: "not a multiple of 5", at: T.w("five") }, { label: "not a multiple of 7", at: T.w("seven") }] },
      { type: "cta", brand: "Your favorite prime?", comment: "97", commentAt: T("Tell me") + 0.3, x: W / 2, y: 900, brandSize: 84, buttonSize: 56, sub: "Any of the 25 will do", subSize: 42, accent: C.green, show: [ask, end] },
    ],
  };
}
