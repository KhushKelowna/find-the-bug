import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { APPS } from "../src/lib/apps/index.ts";
import { SPECIMENS } from "../src/lib/progress.ts";
import { follow, practiseBug, report, withProgress } from "./helpers.ts";

async function check(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  // REQ-A11Y-003: no sideways scrolling.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

for (const width of [320, 1280]) {
  test.describe(`REQ-A11Y-002, REQ-A11Y-003 at ${width} px`, () => {
    test.use({ viewport: { width, height: 800 }, contextOptions: { reducedMotion: "reduce" } });

    test("home and collection", async ({ page }) => {
      await withProgress(page, { caught: SPECIMENS.slice(0, 13).map((s) => s.id) });
      await page.goto("./");
      await check(page);
      await page.goto("./#/collection");
      await check(page);
    });

    for (const app of APPS) {
      test(`${app.name}, from introduction to reveal`, async ({ page }) => {
        const bug = app.bugs[4];
        await practiseBug(page, `${app.id}-5`);
        await page.getByTestId(`rule-${bug.rule}`).check({ force: true });
        await check(page);
        await follow(page, bug.steps);
        await check(page);
        await report(page, bug.rule);
        await check(page);
        await page.getByTestId("next").click();
        await check(page);
      });
    }

    test("a timed round, its last seconds, and the results", async ({ page }) => {
      await page.clock.install();
      await page.goto("./#/hunt/K7F2Q?beat=100");
      await check(page);
      await page.getByTestId("accept").click();
      await page.getByTestId("start-round").click();
      await check(page);
      await page.clock.runFor(82_000);
      await check(page);
      for (let i = 0; i < 5; i++) {
        if (i > 0) await page.getByTestId("start-round").click();
        await page.getByTestId("give-up").click();
        await page.getByTestId("next").click();
      }
      await check(page);
    });
  });
}
