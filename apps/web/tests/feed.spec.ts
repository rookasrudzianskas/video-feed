import { expect, test } from "@playwright/test";

test("infinite feed loads multiple cursor pages without duplicates", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("main")).toContainText("Endless inspiration library");

  const seenTitles = new Set<string>();

  for (let index = 0; index < 10; index += 1) {
    const cards = page.locator("a[href^='/videos/']");
    const count = await cards.count();

    for (let cardIndex = 0; cardIndex < count; cardIndex += 1) {
      const title = (await cards.nth(cardIndex).textContent())?.trim();
      if (!title) {
        continue;
      }

      expect(seenTitles.has(title)).toBe(false);
      seenTitles.add(title);
    }

    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(300);
  }
});
