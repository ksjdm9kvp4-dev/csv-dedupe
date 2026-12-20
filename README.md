[![make.fun](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/ksjdm9kvp4-dev/csv-dedupe/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/ksjdm9kvp4-dev/csv-dedupe/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

# csv-dedupe — Fastest CSV Dedupe Sprint in Node

A tiny, fast Node program that removes exact duplicate rows from CSV
input while keeping the first occurrence of each row, in order.

## Behaviour

- Reads every `/input/<id>.in` and writes `/output/<id>.out`.
- The header line is printed once, exactly as given.
- Duplicate data rows (whole-line comparison) are dropped; the first
  occurrence and the original order are kept.
- A single trailing empty line is ignored.
- Every output line ends with `\n`; CRLF input is normalised to LF.
- With no `/input` directory, it reads stdin and writes stdout.

## How it is fast

- One read per file, decoded as latin1 (bytes map 1:1 to code points,
  so there is no UTF-8 decode cost and bytes round-trip exactly).
- One `split`, one `Set` pass over the lines, one `join`, one write.
- No dependencies, no per-line I/O, no CSV parsing overhead — rows are
  compared as whole lines, exactly as the spec requires.

## Run it

```sh
node main.ts            # /input/*.in -> /output/*.out
cat data.csv | node main.ts
```

## Example

Input:

```csv
id,name
1,ada
2,grace
1,ada
3,edsger
2,grace
```

Output:

```csv
id,name
1,ada
2,grace
3,edsger
```

## License

MIT
