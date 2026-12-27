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
    const menuStart = await navbar.locator(".navbar-nav:visible").evaluate((node) => node.getBoundingClientRect().left);
    // The menu would otherwise sit next to the brand.
    expect(menuStart - brandEnd).toBeGreaterThan(200);
  });

  for (const width of [390, 1280]) {
    test(`lists every link, with those of the submenus, at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("test/navbar-overflow/test/article/full/");
      const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
      for (const name of ["Home", "Centro", "About"]) {
        await expect(navbar.getByRole("link", { name, exact: true })).toBeVisible();
      }
      await expect(navbar.getByRole("button")).toHaveCount(0);
      // Several lines of links would cover too much of a phone while scrolling.
      await expect(page.locator("#site-header")).toHaveCSS("position", "static");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
});
