import { chromium } from "@playwright/test";
import { SPECIMENS } from "../src/lib/progress.ts";

// Draws public/share.png, the picture people see when the link is shared. Needs `npm run preview`.
const executablePath = process.env["CHROMIUM_PATH"];
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await page.addInitScript((caught) => {
  localStorage.setItem("find-the-bug", JSON.stringify({ caught }));
}, SPECIMENS.map((s) => s.id));
await page.goto("http://localhost:4173/");
await page.addStyleTag({
  content: `
    .top, .foot, .section-head, .hero-actions, .hero-note, .switch, .home > section:last-child, .hero-beetle { display: none !important }
    .home { width: 100%; padding: 0; display: grid; grid-template: 630px / 580px 1fr; gap: 0; height: 630px; overflow: hidden }
    .hero { padding-left: 56px; grid-template-columns: 1fr } .hero h1 { font-size: 160px } .lead { font-size: 27px; max-width: 25ch }
    .drawer-section { overflow: hidden } .drawer { width: 760px; grid-template-columns: repeat(6, 1fr); border-radius: 0; margin-top: -40px }
  `,
});
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.screenshot({ path: new URL("../public/share.png", import.meta.url).pathname });
await browser.close();
