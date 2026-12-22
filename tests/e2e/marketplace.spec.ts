import { expect, test } from "@playwright/test";

test("register, browse, reserve, and view an order", async ({ page }) => {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  await page.goto("/register");
  await page.getByLabel("Name").fill("Playwright Buyer");
  await page.getByLabel("Email").fill(`playwright-${suffix}@campusmart.test`);
  await page.getByLabel("Password").fill("PlaywrightTest123!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account$/);

  await page.goto("/products");
  const firstProduct = page.locator(".product-card").first();
  await expect(firstProduct).toBeVisible();
  await firstProduct.getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Reserve" }).click();
  await expect(page).toHaveURL(/\/account\/orders\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Order details" })).toBeVisible();
});
