import { expect, test } from "@playwright/test";
import { SPECIMENS } from "../src/lib/progress.ts";
import { follow, practiseBug, report } from "./helpers.ts";

for (const { id, model, bug } of SPECIMENS) {
  test(`REQ-BUG-005: ${id} can be caught through the page`, async ({ page }) => {
    await practiseBug(page, id);
    await follow(page, bug.steps);
    await report(page, bug.rule);
    // "Caught it!" needs both the right rule and evidence, so this also proves the page showed the bug.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caught it!");
    await expect(page.getByText(bug.latin)).toBeVisible();
    await expect(page.getByText(`Broken rule ${bug.rule}: ${model.rules[bug.rule - 1]}`)).toBeVisible();
    // REQ-HUNT-006: the comparison points at a difference on both sides.
    for (const side of await page.locator(".compare figure").all()) {
      await expect(side.locator(".differs").first()).toBeAttached();
    }
  });
}
