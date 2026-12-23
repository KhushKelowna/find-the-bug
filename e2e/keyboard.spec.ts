import { expect, test, type Page } from "@playwright/test";
import { makeHunt } from "../src/lib/hunt.ts";

async function tabTo(page: Page, testid: string): Promise<void> {
  for (let i = 0; i < 80; i++) {
    const at = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
    if (at === testid) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reached ${testid}`);
}

test("REQ-A11Y-001: a whole hunt can be played with only the keyboard", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("./#/hunt/K7F2Q");
  for (const { bug } of makeHunt("K7F2Q")) {
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await tabTo(page, "start-round");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    for (const act of bug.steps.flatMap((s) => s.acts)) {
      await tabTo(page, act.id);
      if (act.value === undefined) await page.keyboard.press("Enter");
      else {
        await page.keyboard.press("ControlOrMeta+A");
        await page.keyboard.type(act.value);
      }
    }
    // Rules are radio buttons: Tab reaches the group, and arrow keys move inside it.
    await tabTo(page, "rule-1");
    await page.keyboard.press("Space");
    for (let i = 1; i < bug.rule; i++) await page.keyboard.press("ArrowDown");
    await tabTo(page, "report");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caught it!");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await tabTo(page, "next");
    await page.keyboard.press("Enter");
  }
  await expect(page.getByTestId("total")).toBeVisible();
  await tabTo(page, "share");
});
