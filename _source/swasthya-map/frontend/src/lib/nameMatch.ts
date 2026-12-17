// Forgiving match for doctor names typed by patients.
// Indian names are written many ways: "Ashwini Kumar" / "Ashwinikumar", "Khandekar" / "Khandkar",
// "Shrikant" / "Srikant", "Vimmi" / "Vimi", "Deepak" / "Dipak". The website copies names exactly
// from the hospital's site, so the search has to bridge the spelling, not the data.

/** Lower-case letters only, with common spelling differences folded together. */
export function foldName(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/([kgcjtdpbs])h/g, "$1") // kh→k, sh→s, th→t, bh→b ...
    .replace(/w/g, "v")
    .replace(/ee|ii/g, "i")
    .replace(/oo|uu/g, "u")
    .replace(/z/g, "j")
    .replace(/y$/, "i")
    .replace(/(.)\1+/g, "$1"); // double letters
}

/** Edit distance, stopping early once it is over the limit. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/**
 * Does one typed word match a doctor? `tokens` are all the doctor's words (name, department, hospital),
 * `name` is the doctor's name alone. Spelling allowance is used only on the name, so that a slip
 * never turns "cardiology" into "radiology".
 * 1. Plain start of a word ("khand" finds "Khandekar"), as before.
 * 2. Same word after folding spelling differences ("srikant" finds "Shrikant").
 * 3. Inside the whole name run together, so "ashwinikumar" finds "Ashwini Kumar" and the other way round.
 * 4. One typing slip in a longer name word ("khandekr", "kandekar"); two in a long one.
 */
export function wordMatches(word: string, tokens: string[], name: string): boolean {
  if (tokens.some((t) => t.startsWith(word))) return true;
  const w = foldName(word);
  if (!w) return false;
  if (tokens.some((t) => foldName(t).startsWith(w))) return true;
  const parts = name.toLowerCase().replace(/^dr\.?\s*/, "").split(/[^a-z]+/).filter((t) => t.length > 1).map(foldName);
  if (w.length >= 4 && parts.join("").includes(w)) return true;
  if (w.length >= 5) {
    const slip = w.length >= 8 ? 2 : 1;
    return parts.some((t) => t.length >= 4 && (within(w, t, slip) || (t.length > w.length && within(w, t.slice(0, w.length), 1))));
  }
  return false;
}
