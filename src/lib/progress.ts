import { APPS } from "./apps/index.ts";
import type { Outcome, RoundResult } from "./hunt.ts";
import { totalPoints } from "./hunt.ts";
import type { AnyModel, Bug } from "./types.ts";

export interface Progress {
  /** Ids of the specimens caught, for example "coffee-3". */
  caught: string[];
  best: number;
  daily: { day: string; score: number; outcomes: Outcome[] } | null;
  clock: boolean;
}

export const NEW_PROGRESS: Progress = { caught: [], best: 0, daily: null, clock: true };

export function specimenId(model: AnyModel, bug: Bug): string {
  return `${model.id}-${bug.rule}`;
}

export const SPECIMENS = APPS.flatMap((model) =>
  model.bugs.map((bug) => ({ id: specimenId(model, bug), model, bug })),
);

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
const isScore = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const isOutcome = (x: unknown): x is Outcome => x === "found" || x === "lucky" || x === "missed";

/** Reads saved progress. Parts that are missing or damaged fall back to a fresh start. */
export function parseProgress(text: string | null): Progress {
  let data: unknown;
  try {
    data = JSON.parse(text ?? "");
  } catch {
    return NEW_PROGRESS;
  }
  if (!isObject(data)) return NEW_PROGRESS;
  const { caught, best, daily, clock } = data;
  const known = new Set(SPECIMENS.map((s) => s.id));
  return {
    caught: Array.isArray(caught)
      ? [...new Set(caught.filter((id): id is string => typeof id === "string" && known.has(id)))]
      : [],
    best: isScore(best) ? best : 0,
    daily:
      isObject(daily) &&
      typeof daily["day"] === "string" &&
      isScore(daily["score"]) &&
      Array.isArray(daily["outcomes"]) &&
      daily["outcomes"].every(isOutcome)
        ? { day: daily["day"], score: daily["score"], outcomes: daily["outcomes"] }
        : null,
    clock: typeof clock === "boolean" ? clock : true,
  };
}

export function addCatch(p: Progress, id: string): Progress {
  return p.caught.includes(id) ? p : { ...p, caught: [...p.caught, id] };
}

/** Saves a finished hunt. The first try at a day's hunt is the one that counts for that day. */
export function finishHunt(p: Progress, results: readonly RoundResult[], day: string | null): Progress {
  const score = totalPoints(results);
  const counts = day !== null && p.daily?.day !== day;
  return {
    ...p,
    best: Math.max(p.best, score),
    daily: counts ? { day, score, outcomes: results.map((r) => r.outcome) } : p.daily,
  };
}
