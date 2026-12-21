// First to Pass: Longest Palindromic Substring
// Reads stdin: one string per line. For each line, prints the length of the
// longest palindromic substring on its own line.
//
// Algorithm: Manacher's algorithm, O(n) per line, so lines of many thousands
// of characters (including worst cases like all-same-character) stay fast.
// Characters are Unicode code points (Array.from semantics), which matches
// plain string length for all BMP text and treats surrogate pairs (emoji)
// as single characters. Spaces are ordinary characters and are never
// trimmed; only the line separator (\n, with an optional preceding \r for
// CRLF input) is removed. An empty line prints 0. Completely empty input
// prints nothing, and a trailing newline does not create an extra line.

import { readFileSync } from "node:fs";

/** Longest palindromic substring length of one line, in code points. */
function longestPalindromeLength(line: string): number {
  // Materialise the line as code point numbers for cheap comparisons.
  const codes: number[] = [];
  for (const ch of line) codes.push(ch.codePointAt(0) as number);
  const n = codes.length;
  if (n <= 1) return n;

  let best = 1;

  // d1[i] = radius count of odd palindromes centred at i:
  // the palindrome spans [i - d1[i] + 1, i + d1[i] - 1], length 2*d1[i]-1.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && codes[i - k] === codes[i + k]) k++;
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Whole line is already an odd palindrome: nothing can beat it.
  if (best === n) return best;

  // d2[i] = radius count of even palindromes centred between i-1 and i:
  // the palindrome spans [i - d2[i], i + d2[i] - 1], length 2*d2[i].
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && codes[i - k - 1] === codes[i + k]) k++;
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function main(): void {
  const input = readFileSync(0, "utf8");
  if (input.length === 0) return; // no lines at all -> no output

  const lines = input.split("\n");
  // A final newline terminates the last line; it does not add an empty one.
  if (input.endsWith("\n")) lines.pop();

  const out: string[] = [];
  for (const raw of lines) {
    // Strip exactly one trailing \r (CRLF line ending); any other
    // whitespace, including spaces and further \r, is content.
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    out.push(String(longestPalindromeLength(line)));
  }
  process.stdout.write(out.join("\n") + "\n");
}

main();
