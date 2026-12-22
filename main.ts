// First to Pass: Longest Palindromic Substring
//
// Grader contract (make.fun rules): each test case arrives as the only
// file /input/<id>.in and answers are taken from /output/<id>.out with
// the same <id>. Standard input is closed and standard output is not
// read, so the file pair is the real channel. MAKEFUN_INPUT_DIR /
// MAKEFUN_OUTPUT_DIR override the directories when set. When no .in
// file exists at all (local runs), fall back to stdin -> stdout.
//
// One string per input line; one integer per output line: the length
// of the longest palindromic substring in that line. Characters count
// exactly as written (case, spaces and punctuation included). The
// file ends with LF, so the empty piece after the final LF is not a
// line; empty lines inside the file are lines and answer 0.
//
// Algorithm: Manacher's algorithm, O(n) per line, so 5,000-character
// worst cases (all one repeated character) stay far inside the cap.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Length of the longest palindromic substring of a single line. */
function longestPalindromicRun(line: string): number {
  // Work on code point numbers so comparisons are plain integer tests.
  const points: number[] = [];
  for (const ch of line) points.push(ch.codePointAt(0) as number);
  const n = points.length;
  if (n < 2) return n;

  let answer = 1;

  // Odd centres: odd[i] counts palindromes centred at i, the widest
  // spanning [i - odd[i] + 1, i + odd[i] - 1] with length 2*odd[i] - 1.
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let radius =
      i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (
      i - radius >= 0 &&
      i + radius < n &&
      points[i - radius] === points[i + radius]
    ) {
      radius++;
    }
    odd[i] = radius;
    if (2 * radius - 1 > answer) answer = 2 * radius - 1;
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
  }
  if (answer === n) return answer; // whole line already palindromic

  // Even centres: even[i] counts palindromes centred between i-1 and
  // i, the widest spanning [i - even[i], i + even[i] - 1], length
  // 2*even[i].
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let radius =
      i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (
      i - radius - 1 >= 0 &&
      i + radius < n &&
      points[i - radius - 1] === points[i + radius]
    ) {
      radius++;
    }
    even[i] = radius;
    if (2 * radius > answer) answer = 2 * radius;
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
  }

  return answer;
}

/** Solve one whole input text, returning the answer text. */
function solveText(text: string): string {
  if (text.length === 0) return "";
  const lines = text.split("\n");
  // The final LF terminates the last line; it adds no extra empty one.
  if (text.endsWith("\n")) lines.pop();
  const answers: string[] = [];
  for (const raw of lines) {
    // Tolerate one trailing CR (CRLF files); everything else, spaces
    // included, is content and is never trimmed.
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    answers.push(String(longestPalindromicRun(line)));
  }
  return answers.join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  let caseFiles: string[] = [];
  try {
    // The grader leaves exactly one .in file; sorting only keeps any
    // multi-case local run deterministic.
    caseFiles = readdirSync(inputDir)
      .filter((name) => name.endsWith(".in"))
      .sort();
  } catch {
    caseFiles = [];
  }

  if (caseFiles.length > 0) {
    try {
      mkdirSync(outputDir, { recursive: true });
    } catch {
      // /output may already exist; the writes below are what matter.
    }
    for (const name of caseFiles) {
      try {
        const text = readFileSync(join(inputDir, name), "utf8");
        const outName = name.slice(0, -".in".length) + ".out";
        writeFileSync(join(outputDir, outName), solveText(text));
      } catch {
        // One unreadable case must not sink the others; exit stays 0.
      }
    }
    return;
  }

  // No case files: local stdin -> stdout fallback. In the grader
  // stdin is closed, so guard the read and exit quietly on failure.
  let input = "";
  try {
    input = readFileSync(0, "utf8");
  } catch {
    return;
  }
  const solved = solveText(input);
  if (solved.length > 0) process.stdout.write(solved);
}

main();
