import { pick, seeded } from "./random.ts";
import { send, startSession } from "./session.ts";
import type { AnyModel, RuleNumber } from "./types.ts";

const RUNS = 201;
const GIVE_UP = 1000;

/**
 * Lets a random clicker loose on an app many times. Returns the median number of actions before the
 * bug shows itself, or null when more than half of the runs give up.
 */
export function monkeyMedian(model: AnyModel, rule: RuleNumber): number | null {
  const counts = Array.from({ length: RUNS }, (_, run) => {
    const random = seeded(`monkey:${model.id}:${rule}:${run}`);
    const moves = model.moves();
    let session = startSession(model, rule);
    for (let n = 1; n <= GIVE_UP; n++) {
      session = send(session, pick(moves, random));
      if (session.shown) return n;
    }
    return Infinity;
  }).sort((a, b) => a - b);
  const median = counts[(RUNS - 1) / 2] ?? Infinity;
  return Number.isFinite(median) ? median : null;
}
