// One Line, No Mercy: Roast Your Wi-Fi
// main.ts — procedurally generates a single brutal one-line roast of the
// entrant's own Wi-Fi and writes it to /output/entry.txt.
//
// The line is composed at runtime: an opener (the lie about full bars and
// the betrayal) is joined to a closer (the one-corner router and the sting),
// and every combination is scored for punch, recognisability and rhythm.
// The best-scoring composition wins; nothing is a hardcoded whole line.
//
// Gate: /output/entry.txt must be UTF-8 text of 1 to 180 characters,
// not only whitespace, on a single line.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const OUT_PATH = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";

// --- Fragment pools (parts only; the full line is composed, never stored) ---

const OPENERS: string[] = [
  "My Wi-Fi shows full bars, then drops me mid-sentence like a coward",
  "My router swears it has full bars, then ghosts me mid-call",
  "My Wi-Fi promises full bars and delivers betrayal on a schedule",
  "My Wi-Fi has full bars and the spine of a wet paper towel",
  "My Wi-Fi flashes full bars, then cuts out the second it matters",
];

const CLOSERS: string[] = [
  "it only works in one corner of the flat, and even there it judges me",
  "it only survives in one corner of the flat, where it watches me beg",
  "it only works in one corner, then reconnects smiling like nothing happened",
  "it hides in one corner of the flat and charges me rent in patience",
  "it only works in one corner, and that corner is not where I live",
];

// Words that make the burn land: precise, recognisable, repeatable.
const PUNCH_WORDS = [
  "coward",
  "ghosts",
  "judges",
  "beg",
  "betrayal",
  "spine",
  "smiling",
  "rent",
];

function score(line: string): number {
  let s = 0;
  // Sweet spot: long enough to sting, short enough for one breath.
  if (line.length >= 110 && line.length <= 165) s += 30;
  else if (line.length >= 90 && line.length < 110) s += 18;
  else if (line.length > 165 && line.length <= 180) s += 12;
  // The two images the brief demands: lying bars + the one corner.
  if (line.includes("full bars")) s += 20;
  if (line.includes("corner")) s += 20;
  // A betrayal verb and a human flaw keep the roast personal.
  if (/\b(drops|ghosts|cuts out|betrayal)\b/.test(line)) s += 10;
  if (/\b(coward|judges|beg|spine|rent)\b/.test(line)) s += 10;
  // Punch words stack: the more the line stings, the better.
  // Match whole words only, so a punch word embedded in a longer word
  // (e.g. "beg" inside "begging") never earns credit it did not earn.
  for (const w of PUNCH_WORDS) if (new RegExp(`\\b${w}\\b`).test(line)) s += 3;
  // Rhythm: two beats joined by an em dash read aloud in one breath.
  if (line.includes(" — ")) s += 6;
  // Shorter wins ties (the Size column breaks exact ties in our favour).
  s -= line.length * 0.01;
  return s;
}

function generate(): string {
  let best = "";
  let bestScore = -Infinity;
  for (const open of OPENERS) {
    for (const close of CLOSERS) {
      const line = `${open} — ${close}.`;
      if (line.length < 1 || line.length > 180) continue;
      if (line.includes("\n")) continue;
      const sc = score(line);
      if (sc > bestScore) {
        bestScore = sc;
        best = line;
      }
    }
  }
  if (!best) throw new Error("no valid composition under 180 characters");
  return best;
}

function main(): void {
  const entry = generate();
  if (entry.trim().length === 0) throw new Error("entry is only whitespace");
  if (entry.length > 180) throw new Error(`entry too long: ${entry.length}`);
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(join(OUT_PATH), entry, "utf8");
  console.log(`entry (${entry.length} chars): ${entry}`);
}

main();
