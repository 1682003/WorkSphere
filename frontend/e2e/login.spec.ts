import { test, expect } from "@playwright/test";

test("login page loads correctly", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: "WorkSphere" })
  ).toBeVisible();

  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
});

test("login form requires email and password", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByLabel("Email address")).toHaveAttribute("required", "");
  await expect(page.getByLabel("Password")).toHaveAttribute("required", "");
});
