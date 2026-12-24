import { expect, test } from "@playwright/test";

const page_url = "test/navbar-overflow/test/article/toc/";
const items = (page) => page.locator("#primary-menu .navbar-nav > .nav-item:not(.nav-overflow-item)");

test("moves the trailing menu items into More on the expanded navbar", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto(page_url);
  const nav = page.getByRole("navigation", { name: "Primary" });
  const more = nav.getByRole("button", { name: "More" });
  await expect(more).toBeVisible();

  // The active item and the color mode control stay in the bar.
  await expect(nav.getByRole("link", { name: "Opening hours" })).toBeVisible();
  await expect(page.locator("#site-color-mode")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1024);

  const hidden = await items(page).evaluateAll((list) =>
    list.filter((item) => item.dataset.bsNavOverflow === "true").map((item) => item.textContent.trim()));
  expect(hidden.length).toBeGreaterThan(0);
  expect(hidden).toContain("About");

  await more.focus();
  await page.keyboard.press("Enter");
  const overflow = page.locator(".nav-overflow-menu");
  await expect(overflow).toBeVisible();
  await expect(overflow.getByRole("link", { name: "About" })).toHaveAttribute("href", /\/#about$/);
  await page.keyboard.press("Escape");
  await expect(overflow).toBeHidden();
});

test("widens submenus to their longest item within the screen", async ({ page }) => {
  const longItem = "Lavapiés and Embajadores street markets";
  for (const width of [1600, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(page_url);
    const nav = page.getByRole("navigation", { name: "Primary" });
    if (width < 768) await nav.getByRole("button", { name: "Toggle navigation" }).click();
    await nav.getByRole("button", { name: "Neighbourhoods" }).click();
    const item = nav.getByRole("link", { name: longItem });
    await expect(item).toBeVisible();
    const box = await item.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    // One line when the screen has room, as in chulapa's dropdowns.
    if (width >= 768) {
      expect(await item.locator(":scope > span").evaluate((title) => title.getClientRects().length)).toBe(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("leaves the mobile drawer menu intact across resizes", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto(page_url);
  await expect(page.getByRole("button", { name: "More" })).toBeVisible();

  await page.setViewportSize({ width: 576, height: 700 });
  await expect(page.locator(".nav-overflow-toggle")).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  const drawer = page.locator("#primary-menu");
  await expect(drawer).toBeVisible();
  // The color mode button stays in the navbar, out of the drawer.
  await expect(drawer.locator("[data-color-mode-control]")).toHaveCount(0);
  await expect(page.locator("#site-color-mode")).toBeVisible();
  await expect(items(page)).toHaveCount(9);
  for (const item of await items(page).all()) await expect(item).toBeVisible();
  await expect(drawer.locator(".navbar-nav")).toHaveCSS("flex-direction", "column");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  await page.setViewportSize({ width: 1024, height: 700 });
  await expect(page.getByRole("button", { name: "More" })).toBeVisible();
});

test("leaves the menu wrapper out of the layout while the overflow is off", async ({ page }) => {
  // Between navbar.js wrapping the list and the overflow starting, and in the
  // drawer, the list keeps its own alignment, as before the wrapper existed.
  await page.setViewportSize({ width: 576, height: 700 });
  await page.goto(page_url);
  const display = () => page.locator("#primary-menu .navbar-nav").evaluate((list) => getComputedStyle(list.parentElement).display);
  await expect.poll(display).toBe("contents");
  await page.setViewportSize({ width: 1024, height: 700 });
  await expect.poll(display).toBe("flex");
  await page.setViewportSize({ width: 576, height: 700 });
  await expect.poll(display).toBe("contents");
});

test("marks the closest menu item above a page that is not in the menu", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  const active = page.locator("#primary-menu .nav-link.active, #primary-menu .menu-item.active");

  // A page of the menu marks only itself, not the section above it.
  await page.goto(page_url);
  await expect(active).toHaveText(["Opening hours"]);
  await expect(active).toHaveAttribute("aria-current", "page");

  await page.goto("test/navbar-overflow/test/article/citation/");
  await expect(active).toHaveText(["Markets"]);
  await expect(active).toHaveAttribute("aria-current", "true");

  // The home page is above every page, so it is marked only on itself.
  await page.goto("test/navbar-overflow/test/search/");
  await expect(active).toHaveCount(0);
});
