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
  // Ignore a single trailing empty line. Under CRLF that line is
  // "\r" rather than "", so check for both; otherwise a CRLF file
  // ending in a blank line would keep a spurious empty data row.
  if (lines.length > 1) {
    const last = lines[lines.length - 1];
    if (last === "" || last === "\r") lines.pop();
  }
  if (lines.length === 0) return "";

  const head = lines[0];
  const out: string[] = [
    head.charCodeAt(head.length - 1) === 13 ? head.slice(0, -1) : head,
  ];
  const seen = new Set<string>();
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i];
    const line =
      raw.charCodeAt(raw.length - 1) === 13 ? raw.slice(0, -1) : raw;
    // Set.add is idempotent, so a size change marks a first
    // occurrence: one hash lookup per row instead of has + add.
    const before = seen.size;
    seen.add(line);
    if (seen.size !== before) out.push(line);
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
