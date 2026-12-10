import { expect, test } from "@playwright/test";

test.describe("entry", () => {
  test("has title", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("HK Split Maker");
  });

  test("has tabs and correct initial state", async ({ page }) => {
    await page.goto("/");

    const hollowKnightTab = page.getByRole("tab", { name: "Hollow Knight" });
    await expect(hollowKnightTab).toBeVisible();
    await expect(hollowKnightTab).toHaveAttribute("aria-selected", "true");

    const silksongTab = page.getByRole("tab", { name: "Silksong" });
    await expect(silksongTab).toBeVisible();
    await expect(silksongTab).toHaveAttribute("aria-selected", "false");
  });
});
