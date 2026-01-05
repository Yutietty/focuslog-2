import { test, expect } from "@playwright/test";
test("smoke: app boots and shows readiness marker", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("app-ready")).toBeVisible();
});