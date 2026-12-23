import type { Page } from "@playwright/test";
import { NEW_PROGRESS, SPECIMENS, type Progress } from "../src/lib/progress.ts";
import type { Bug, Step } from "../src/lib/types.ts";

export async function withProgress(page: Page, progress: Partial<Progress>): Promise<void> {
  await page.addInitScript((saved) => {
    if (!localStorage.getItem("find-the-bug")) localStorage.setItem("find-the-bug", saved);
  }, JSON.stringify({ ...NEW_PROGRESS, ...progress }));
}

/** Practice prefers bugs that aren't caught yet, so leaving one uncaught decides which bug it serves. */
export async function practiseBug(page: Page, id: string): Promise<void> {
  await withProgress(page, { caught: SPECIMENS.map((s) => s.id).filter((other) => other !== id) });
  await page.goto(`./#/practice/${id.split("-")[0] ?? ""}`);
  await page.getByTestId("start-round").click();
}

export async function follow(page: Page, steps: Step[]): Promise<void> {
  for (const act of steps.flatMap((s) => s.acts)) {
    const control = page.getByTestId(act.id);
    // A locked control says aria-disabled and must still take the press.
    if (act.value === undefined) await control.click({ force: true });
    else await control.fill(act.value);
  }
}

export async function report(page: Page, rule: number): Promise<void> {
  await page.getByTestId(`rule-${rule}`).check({ force: true });
  await page.getByTestId("report").click();
}

export function wrongRule(bug: Bug): number {
  return bug.rule === 1 ? 2 : 1;
}
