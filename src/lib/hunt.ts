import { APPS } from "./apps/index.ts";
import { pick, seeded, shuffle } from "./random.ts";
import type { AnyModel, Bug } from "./types.ts";

export const ROUNDS = 5;
export const SECONDS = 90;
export const WRONG_COSTS = 10;
export const MAX_ROUND_POINTS = 1000;
/** Low and flat, so that guessing quickly through the rules never beats testing. */
export const LUCKY_POINTS = 50;

export interface Round {
  model: AnyModel;
  bug: Bug;
}

export type Outcome = "found" | "lucky" | "missed";

export interface RoundResult {
  outcome: Outcome;
  points: number;
}

/** Five different apps with one bug each, easiest first. The same seed gives the same hunt. */
export function makeHunt(seed: string): Round[] {
  const random = seeded(`hunt:${seed}`);
  return shuffle(APPS, random)
    .slice(0, ROUNDS)
    .map((model) => ({ model, bug: pick(model.bugs, random) }))
    .sort((a, b) => a.bug.level - b.bug.level);
}

/** The local calendar day, for example 2026-12-23. It names the daily hunt. */
export function dayKey(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

// No 0, O, 1, I or L, so a code can be read out loud.
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newCode(random: () => number): string {
  return Array.from({ length: 5 }, () => pick([...LETTERS], random)).join("");
}

export function parseCode(text: string): string | null {
  const code = text.toUpperCase();
  return code.length === 5 && [...code].every((c) => LETTERS.includes(c)) ? code : null;
}

/** 100 for the find plus 10 for each second left. A find without evidence is worth little. */
export function roundPoints(found: { secondsLeft: number | null; wrong: number; shown: boolean }): number {
  if (!found.shown) return found.secondsLeft === null ? 10 : LUCKY_POINTS;
  if (found.secondsLeft === null) return Math.max(20, 100 - 20 * found.wrong);
  return 100 + 10 * Math.min(SECONDS, Math.max(0, Math.floor(found.secondsLeft)));
}

export function totalPoints(results: readonly RoundResult[]): number {
  return results.reduce((sum, r) => sum + r.points, 0);
}

const MARKS: Record<Outcome, string> = { found: "🪲", lucky: "🍀", missed: "💨" };

/** The result as text to paste anywhere. It gives no bug away. */
export function shareText(share: {
  title: string;
  results: readonly RoundResult[];
  timed: boolean;
  url: string;
}): string {
  const score = totalPoints(share.results).toLocaleString("en-US");
  return [
    `Find the Bug · ${share.title}`,
    `${share.results.map((r) => MARKS[r.outcome]).join("")} ${score} points${share.timed ? "" : " (no clock)"}`,
    share.url,
  ].join("\n");
}
