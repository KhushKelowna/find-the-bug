import { describe, expect, it } from "vitest";
import medians from "../../data/monkey.json" with { type: "json" };
import { monkeyMedian } from "../monkey.ts";
import { SPECIMENS } from "../progress.ts";
import { pick, seeded } from "../random.ts";
import { cleanView, replay, send, startSession } from "../session.ts";
import { APPS } from "./index.ts";

describe("REQ-APP: every app", () => {
  it("REQ-APP-001: has five rules and one bug for each rule", () => {
    for (const app of APPS) {
      expect(app.rules).toHaveLength(5);
      expect(app.bugs.map((b) => b.rule)).toEqual([1, 2, 3, 4, 5]);
    }
  });

  it("REQ-APP-002: gives every specimen its own name", () => {
    expect(new Set(SPECIMENS.map((s) => s.bug.latin)).size).toBe(40);
  });

  it.each(APPS.map((app) => [app.name, app] as const))(
    "REQ-APP-003: %s without a bug never differs from itself, whatever is pressed",
    (_, app) => {
      const random = seeded(`clean:${app.id}`);
      let session = startSession(app, 0);
      for (let i = 0; i < 2000; i++) session = send(session, pick(app.moves(), random));
      expect(session.shown).toBe(false);
      expect(JSON.stringify(cleanView(session))).not.toMatch(/NaN|Infinity|undefined/);
    },
  );
});

describe.each(SPECIMENS.map((s) => [s.id, s] as const))("REQ-BUG: %s", (_, { model, bug }) => {
  const acts = bug.steps.flatMap((step) => step.acts);

  it("REQ-BUG-001: looks right until the player does something", () => {
    const start = startSession(model, bug.rule);
    expect(model.view(start.buggy, bug.rule)).toEqual(model.view(start.clean, 0));
  });

  it("REQ-BUG-002: shows itself when its steps are followed", () => {
    expect(replay(model, bug).shown).toBe(true);
  });

  it("REQ-BUG-003: has no needless last step", () => {
    const almost = acts.slice(0, -1).reduce(send, startSession(model, bug.rule));
    expect(almost.shown).toBe(false);
  });

  it("REQ-BUG-004: only its own rule is broken by its steps", () => {
    for (const other of model.bugs) {
      if (other.rule === bug.rule) continue;
      const session = acts.reduce(send, startSession(model, other.rule));
      // The steps for one bug may brush past another only where they do the same thing.
      const shared = other.steps.flatMap((s) => s.acts).every((act) => acts.some((a) => a.id === act.id));
      if (!shared) expect([other.rule, session.shown]).toEqual([other.rule, false]);
    }
  });

  it("REQ-MNK-001: the published random-clicker figure is current", () => {
    expect((medians as Record<string, number | null>)[`${model.id}-${bug.rule}`]).toBe(monkeyMedian(model, bug.rule));
  });
});
