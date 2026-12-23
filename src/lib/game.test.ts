import { describe, expect, it } from "vitest";
import { APPS, appById } from "./apps/index.ts";
import { money, plural } from "./format.ts";
import {
  dayKey,
  makeHunt,
  newCode,
  parseCode,
  roundPoints,
  shareText,
  totalPoints,
  type RoundResult,
} from "./hunt.ts";
import { addCatch, finishHunt, NEW_PROGRESS, parseProgress, specimenId } from "./progress.ts";
import { hash, pick, seeded, shuffle } from "./random.ts";
import { parseRoute } from "./route.ts";
import { buggyView, replay, restart } from "./session.ts";

const results: RoundResult[] = [
  { outcome: "found", points: 900 },
  { outcome: "lucky", points: 300 },
  { outcome: "missed", points: 0 },
];

describe("REQ-HUNT: hunts", () => {
  it("REQ-HUNT-001: has five different apps, easiest first", () => {
    for (let i = 0; i < 200; i++) {
      const hunt = makeHunt(`s${i}`);
      expect(new Set(hunt.map((r) => r.model.id)).size).toBe(5);
      const levels = hunt.map((r) => r.bug.level);
      expect(levels).toEqual([...levels].sort());
    }
  });

  it("REQ-HUNT-002: gives everyone with the same code the same hunt", () => {
    const names = (seed: string) => makeHunt(seed).map((r) => r.bug.latin);
    expect(names("K7F2Q")).toEqual(names("K7F2Q"));
    expect(names("K7F2Q")).not.toEqual(names("K7F2R"));
  });

  it("REQ-HUNT-002: can serve every bug in the game", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i++) for (const r of makeHunt(String(i))) seen.add(specimenId(r.model, r.bug));
    expect(seen.size).toBe(40);
  });

  it("REQ-HUNT-003: names the daily hunt after the local day", () => {
    expect(dayKey(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
  });

  it("REQ-HUNT-004: makes codes it can read back and refuses others", () => {
    const random = seeded("codes");
    for (let i = 0; i < 100; i++) {
      const code = newCode(random);
      expect(parseCode(code.toLowerCase())).toBe(code);
    }
    for (const bad of ["", "K7F2", "K7F2QQ", "K7F2O", "<b>aa"]) expect(parseCode(bad)).toBeNull();
  });
});

describe("REQ-SCORE: points", () => {
  it("REQ-SCORE-001: gives 100 for the find and 10 for each second left", () => {
    expect(roundPoints({ secondsLeft: 90, wrong: 0, shown: true })).toBe(1000);
    expect(roundPoints({ secondsLeft: 41.9, wrong: 0, shown: true })).toBe(510);
    expect(roundPoints({ secondsLeft: 0, wrong: 0, shown: true })).toBe(100);
    expect(roundPoints({ secondsLeft: -3, wrong: 0, shown: true })).toBe(100);
  });

  it("REQ-SCORE-002: pays little for a report made before the bug showed itself", () => {
    expect(roundPoints({ secondsLeft: 90, wrong: 0, shown: false })).toBe(50);
    expect(roundPoints({ secondsLeft: null, wrong: 0, shown: false })).toBe(10);
    // The slowest honest find still beats the fastest guess.
    expect(roundPoints({ secondsLeft: 0, wrong: 4, shown: true })).toBeGreaterThan(50);
  });

  it("REQ-SCORE-003: without the clock, wrong reports cost points", () => {
    const at = (wrong: number) => roundPoints({ secondsLeft: null, wrong, shown: true });
    expect([0, 1, 4, 9].map(at)).toEqual([100, 80, 20, 20]);
  });

  it("REQ-SHARE-001: shares the result without naming a bug", () => {
    expect(totalPoints(results)).toBe(1200);
    expect(shareText({ title: "23 Dec", results, timed: true, url: "https://x.test/" })).toBe(
      "Find the Bug · 23 Dec\n🪲🍀💨 1,200 points\nhttps://x.test/",
    );
    expect(shareText({ title: "t", results, timed: false, url: "u" })).toContain("(no clock)");
  });
});

describe("REQ-SESSION: evidence", () => {
  it("REQ-SESSION-002: restarting the app keeps the evidence and clears the state", () => {
    const model = appById("coffee");
    const bug = model?.bugs[2];
    if (!model || !bug) throw new Error("coffee is missing");
    const again = restart(replay(model, bug));
    expect(again.shown).toBe(true);
    expect(buggyView(again)).toEqual(model.view(model.init(), 0));
  });
});

describe("REQ-ROUTE: addresses", () => {
  it("REQ-ROUTE-001: reads every page", () => {
    expect(parseRoute("")).toEqual({ page: "home" });
    expect(parseRoute("#/daily")).toEqual({ page: "daily" });
    expect(parseRoute("#/collection")).toEqual({ page: "collection" });
    expect(parseRoute("#/practice/tip")).toEqual({ page: "practice", app: "tip" });
    expect(parseRoute("#/hunt/k7f2q?beat=3200")).toEqual({ page: "hunt", code: "K7F2Q", beat: 3200 });
  });

  it("REQ-ROUTE-002: sends bad addresses home and drops impossible scores", () => {
    for (const bad of ["#/nope", "#/practice/nope", "#/hunt/", "#/hunt/<i>"]) expect(parseRoute(bad)).toEqual({ page: "home" });
    for (const beat of ["5001", "-1", "x", ""]) expect(parseRoute(`#/hunt/K7F2Q?beat=${beat}`)).toMatchObject({ beat: null });
  });
});

describe("REQ-PROG: saved progress", () => {
  it("REQ-PROG-001: survives a round trip", () => {
    const p = finishHunt(addCatch(addCatch(NEW_PROGRESS, "tip-1"), "tip-1"), results, "2026-12-23");
    expect(p.caught).toEqual(["tip-1"]);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });

  it("REQ-PROG-002: falls back when the saved data is damaged", () => {
    for (const bad of [null, "", "{", "null", "[]", "7"]) expect(parseProgress(bad)).toEqual(NEW_PROGRESS);
    const odd = { caught: ["tip-1", "tip-1", "nope", 4], best: -1, daily: { day: 1 }, clock: "yes" };
    expect(parseProgress(JSON.stringify(odd))).toEqual({ ...NEW_PROGRESS, caught: ["tip-1"] });
  });

  it("REQ-PROG-003: only the first try at a daily hunt counts for the day", () => {
    const first = finishHunt(NEW_PROGRESS, results, "2026-12-23");
    const better: RoundResult[] = [{ outcome: "found", points: 1000 }, ...results];
    const second = finishHunt(first, better, "2026-12-23");
    expect(second.daily?.score).toBe(1200);
    expect(second.best).toBe(2200);
    expect(finishHunt(second, better, "2026-12-24").daily?.day).toBe("2026-12-24");
    expect(finishHunt(first, better, null).daily).toEqual(first.daily);
  });
});

describe("helpers", () => {
  it("formats money and counts", () => {
    expect([0, 5, 1534, -300, Infinity].map(money)).toEqual(["$0.00", "$0.05", "$15.34", "−$3.00", "$Infinity"]);
    expect([plural(1, "night"), plural(2, "night")]).toEqual(["1 night", "2 nights"]);
  });

  it("shuffles without losing anything and refuses to pick from nothing", () => {
    expect(shuffle(APPS, seeded("x")).map((a) => a.id).sort()).toEqual(APPS.map((a) => a.id).sort());
    expect(() => pick([], seeded("x"))).toThrow();
    expect(hash("a")).not.toBe(hash("b"));
  });
});
