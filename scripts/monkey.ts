import { writeFileSync } from "node:fs";
import { monkeyMedian } from "../src/lib/monkey.ts";
import { SPECIMENS } from "../src/lib/progress.ts";

// REQ-MNK-001: how many random actions each bug takes, shown after a round and in the README.
const medians = Object.fromEntries(SPECIMENS.map((s) => [s.id, monkeyMedian(s.model, s.bug.rule)]));
writeFileSync(new URL("../src/data/monkey.json", import.meta.url), `${JSON.stringify(medians, null, 2)}\n`);

for (const s of SPECIMENS) console.log(`${s.id.padEnd(14)} level ${s.bug.level}  ${medians[s.id] ?? "gave up"}`);
