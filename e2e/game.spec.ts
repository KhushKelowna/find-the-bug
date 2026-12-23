import { expect, test } from "@playwright/test";
import { makeHunt, SECONDS } from "../src/lib/hunt.ts";
import { follow, practiseBug, report, withProgress, wrongRule } from "./helpers.ts";

const CODE = "K7F2Q";
const hunt = makeHunt(CODE);

test("REQ-HUNT-001, REQ-SCORE-001, REQ-SHARE-001: a full hunt ends with a score to share", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`./#/hunt/${CODE}`);
  let total = 0;
  for (const [i, { model, bug }] of hunt.entries()) {
    await expect(page.getByText(`App ${i + 1} of 5`)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(model.name);
    await page.getByTestId("start-round").click();
    await follow(page, bug.steps);
    await report(page, bug.rule);
    const points = Number((await page.getByTestId("round-points").innerText()).replace(/\D/g, ""));
    expect(points).toBeGreaterThan(500);
    total += points;
    await page.getByTestId("next").click();
  }
  await expect(page.getByTestId("total")).toHaveText(total.toLocaleString("en-US"));
  await page.getByTestId("share").click();
  await expect(page.getByText("Copied. Paste it anywhere.")).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("🪲🪲🪲🪲🪲");
  expect(text).toContain(`#/hunt/${CODE}?beat=${total}`);
  for (const { bug } of hunt) expect(text).not.toContain(bug.latin);

  await page.getByRole("link", { name: "Home" }).click();
  await expect(page.getByText("5 of 40 caught.")).toBeVisible();
});

test("REQ-SHARE-002: a shared link shows the score to beat, then the same hunt", async ({ page }) => {
  await page.goto(`./#/hunt/${CODE}?beat=3200`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Beat 3,200");
  await page.getByTestId("accept").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(hunt[0]?.model.name ?? "");
  for (let i = 0; i < 5; i++) {
    await page.getByTestId("start-round").click();
    await page.getByTestId("give-up").click();
    await page.getByTestId("next").click();
  }
  await expect(page.getByText("3,200 still stands.")).toBeVisible();
});

test("REQ-HUNT-005: the round ends when the clock runs out", async ({ page }) => {
  await page.clock.install();
  await page.goto(`./#/hunt/${CODE}`);
  await page.getByTestId("start-round").click();
  await expect(page.getByTestId("seconds")).toContainText(String(SECONDS));
  await page.clock.runFor(31_000);
  // REQ-A11Y-006
  await expect(page.getByText("60 seconds left")).toBeAttached();
  await page.clock.runFor(60_000);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("It got away");
  await expect(page.getByTestId("round-points")).toContainText("0");
});

test("REQ-HUNT-005: a wrong report costs 10 seconds and rules the rule out", async ({ page }) => {
  await page.clock.install();
  await page.goto(`./#/hunt/${CODE}`);
  const bug = hunt[0]?.bug;
  if (!bug) throw new Error("no hunt");
  await page.getByTestId("start-round").click();
  const wrong = wrongRule(bug);
  await report(page, wrong);
  await page.clock.runFor(1000);
  await expect(page.getByTestId("seconds")).toContainText("79");
  await expect(page.getByText(`Rule ${wrong} works. 10 seconds gone.`)).toBeVisible();
  await expect(page.getByTestId(`rule-${wrong}`)).toBeDisabled();
});

test("REQ-SCORE-002: a right answer without evidence is a lucky guess and isn't collected", async ({ page }) => {
  const first = hunt[0];
  if (!first) throw new Error("no hunt");
  await page.goto(`./#/hunt/${CODE}`);
  await page.getByTestId("start-round").click();
  await report(page, first.bug.rule);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lucky guess");
  await page.goto("./#/");
  await expect(page.getByText("0 of 40 caught.")).toBeVisible();
});

test("REQ-A11Y-004: the clock can be turned off, and the choice is remembered", async ({ page }) => {
  await page.goto("./");
  await page.getByTestId("clock-switch").uncheck();
  await page.reload();
  await expect(page.getByTestId("clock-switch")).not.toBeChecked();
  await page.goto(`./#/hunt/${CODE}`);
  await page.getByTestId("start-round").click();
  await expect(page.getByText("No clock")).toBeVisible();
});

test("REQ-PROG-003: today's hunt counts once", async ({ page }) => {
  await page.goto("./#/daily");
  for (let i = 0; i < 5; i++) {
    await page.getByTestId("start-round").click();
    await page.getByTestId("give-up").click();
    await page.getByTestId("next").click();
  }
  await page.getByRole("link", { name: "Home" }).click();
  await expect(page.getByText("You scored 0 today.")).toBeVisible();
  await expect(page.getByTestId("play-daily")).toHaveText("Replay today’s hunt");
});

test("REQ-SESSION-002: restarting the app clears it and keeps the evidence", async ({ page }) => {
  await practiseBug(page, "coffee-3");
  await page.getByTestId("latte-add").click({ clickCount: 4 });
  await page.getByTestId("restart-app").click();
  await expect(page.getByTestId("mini-app").getByLabel("Latte quantity")).toHaveText("0");
  await report(page, 3);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caught it!");
});

test("REQ-HUNT-007: practice moves on to another bug", async ({ page }) => {
  await practiseBug(page, "tip-2");
  await page.getByTestId("tip-0").click();
  await report(page, 2);
  await page.getByTestId("next").click();
  await expect(page.getByTestId("start-round")).toBeVisible();
});

test("REQ-ROUTE-002: a bad address opens the home page", async ({ page }) => {
  await page.goto("./#/hunt/<img>");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find the Bug");
});

test("REQ-PROG-002: the game works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await page.goto("./#/practice/tip");
  await page.getByTestId("start-round").click();
  await page.getByTestId("give-up").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("It got away");
});

test("REQ-PROG-004: nothing is loaded from or sent to another host", async ({ page }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    if (!/^(data:|http:\/\/localhost:4173\/)/.test(r.url())) outside.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await withProgress(page, {});
  for (const path of ["", "#/collection", "#/daily", "#/practice/signup"]) await page.goto(`./${path}`);
  await page.getByTestId("start-round").click();
  await page.getByTestId("example").click();
  await page.getByTestId("create").click();
  expect(await page.context().cookies()).toEqual([]);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});
