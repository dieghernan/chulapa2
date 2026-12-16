import { expect, test } from "@playwright/test";

// Playwright hides scrollbars by default. Bootstrap expands the navbar from
// the navbar's own width, which leaves out the scrollbar, so the theme must
// not switch the menu with viewport utilities such as md:ms-auto (#24).
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test("keeps the drawer menu in a column just past the breakpoint", async ({ page }) => {
  await page.goto("test/themed/");
  const scrollbar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
  test.skip(scrollbar === 0, "The browser draws overlay scrollbars");
  // The viewport passes md while the navbar stays collapsed.
  await page.setViewportSize({ width: 768 + Math.ceil(scrollbar / 2), height: 800 });
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  const list = page.locator("#primary-menu .navbar-nav");
  await expect(list).toBeVisible();
  await expect(list).toHaveCSS("margin-inline-start", "0px");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the expanded menu at the end of the navbar", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("test/themed/");
    const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
    const brandEnd = await navbar.locator(".navbar-brand").evaluate((node) => node.getBoundingClientRect().right);
    const menuStart = await navbar.locator(".navbar-nav").evaluate((node) => node.getBoundingClientRect().left);
    // The menu would otherwise sit next to the brand.
    expect(menuStart - brandEnd).toBeGreaterThan(200);
  });
});
