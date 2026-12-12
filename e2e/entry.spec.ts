import { expect, test } from "@playwright/test";

test.describe("entry", () => {
  test("has title", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("HK Split Maker");
  });

  test("has game selection and correct initial state", async ({ page }) => {
    await page.goto("/");

    const gameGroup = page.getByRole("group", { name: "Select game" });
    await expect(gameGroup).toBeVisible();

    const hollowKnight = gameGroup.getByRole("radio", {
      name: "Hollow Knight",
    });
    const silksong = gameGroup.getByRole("radio", { name: "Silksong" });

    await expect(hollowKnight).toBeChecked();
    await expect(silksong).not.toBeChecked();
  });
});
