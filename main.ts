// Fastest CSV Dedupe Sprint in Node
//
// Reads every /input/<id>.in and writes /output/<id>.out:
//   - the header line is printed once, exactly as given;
//   - exact duplicate data rows are dropped, keeping the first
//     occurrence and the original order (whole-line comparison);
//   - a single trailing empty line is ignored;
//   - every output line ends with "\n" (CRLF input is normalised).
// With no /input directory it falls back to stdin -> stdout.
//
// Speed notes: each file is read in one syscall and decoded as
// latin1, which maps bytes 1:1 to code points, so there is no
// UTF-8 decode cost and the original bytes round-trip exactly.
// One split, one Set pass, one join, one write.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

function dedupe(data: string): string {
  if (data.length === 0) return "";

  const lines = data.split("\n");
  // The piece after a final "\n" is a terminator, not a line.
  if (lines[lines.length - 1] === "") lines.pop();
  // Ignore a single trailing empty line.
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  if (lines.length === 0) return "";

  const stripCR = (s: string): string =>
    s.charCodeAt(s.length - 1) === 13 ? s.slice(0, -1) : s;

  const out: string[] = [stripCR(lines[0])];
  const seen = new Set<string>();
  for (let i = 1; i < lines.length; i++) {
    const line = stripCR(lines[i]);
    if (!seen.has(line)) {
      seen.add(line);
      out.push(line);
    }
  }
  return out.join("\n") + "\n";
}

if (existsSync("/input")) {
  mkdirSync("/output", { recursive: true });
  for (const name of readdirSync("/input")) {
    if (!name.endsWith(".in")) continue;
    const data = readFileSync(`/input/${name}`, "latin1");
    writeFileSync(`/output/${name.slice(0, -3)}.out`, dedupe(data), "latin1");
  }
} else {
  const data = readFileSync(0, "latin1");
  process.stdout.write(Buffer.from(dedupe(data), "latin1"));
}
