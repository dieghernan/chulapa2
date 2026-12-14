import { expect, test } from "@playwright/test";
import { readContrast } from "./contrast.mjs";

// navbar.style: fab and dual (issue #246), on the long menu and colored
// navbar of test/_navbar-overflow.yml with the site search.
const fabPage = "test/navbar-fab/test/article/toc/";
const dualPage = "test/navbar-dual/test/article/toc/";
const widths = { mobile: 390, desktop: 1280 };

// The dialog animates for 0.8s; the checks read the settled state.
test.use({ reducedMotion: "reduce" });

const fabButton = (page) => page.getByRole("button", { name: "Toggle navigation" });
const fabMenu = (page) => page.getByRole("dialog", { name: "chulapa2" });

for (const [size, width] of Object.entries(widths)) {
  test(`fab opens the navigation from a floating button on ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(fabPage);

    // No top bar: the header takes no room.
    await expect(page.locator("#site-header")).toHaveJSProperty("offsetHeight", 0);
    const button = fabButton(page);
    await expect(button).toBeVisible();

    // Bottom end below lg, top end from lg, as in chulapa.
    const box = await button.boundingBox();
    expect(box.x + box.width).toBeGreaterThan(width - 60);
    if (width < 1024) expect(box.y).toBeGreaterThan(800 - 140);
    else expect(box.y).toBeLessThan(60);

    await button.focus();
    await page.keyboard.press("Enter");
    const menu = fabMenu(page);
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Opening hours" })).toHaveAttribute("aria-current", "page");
    await expect(menu.getByRole("link", { name: "Search the market" })).toBeVisible();
    await expect(menu.getByRole("button", { name: /^Color mode/ })).toBeVisible();
    await menu.getByRole("button", { name: "Neighbourhoods" }).click();
    await expect(menu.getByRole("link", { name: "Centro" })).toBeVisible();

    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });
}

test("fab hands over to the search dialog", async ({ page }) => {
  await page.setViewportSize({ width: widths.mobile, height: 800 });
  await page.goto(fabPage);
  await fabButton(page).click();
  await fabMenu(page).getByRole("link", { name: "Search the market" }).click();
  const search = page.getByRole("dialog", { name: "Search the market" });
  await expect(search).toBeVisible();
  await expect(fabMenu(page)).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(search).toBeHidden();
  await expect(fabButton(page)).toBeFocused();
});

test("fab closes its menu before following a link to the same page", async ({ page }) => {
  await page.setViewportSize({ width: widths.mobile, height: 800 });
  await page.goto("test/navbar-fab/");
  await fabButton(page).click();
  await fabMenu(page).getByRole("link", { name: "About" }).click();
  await expect(fabMenu(page)).toBeHidden();
  await expect(page).toHaveURL(/#about$/);
});

test("fab keeps the button apart from the page in both color modes", async ({ page }) => {
  await page.setViewportSize({ width: widths.mobile, height: 800 });
  for (const mode of ["light", "dark"]) {
    await page.goto(fabPage);
    await page.evaluate((value) => { document.documentElement.dataset.bsTheme = value; }, mode);
    const button = fabButton(page);
    await button.focus();
    const reading = await readContrast(button);
    expect(Math.max(reading.border, reading.fill), `${mode} boundary`).toBeGreaterThanOrEqual(3);
    expect(reading.showsFocus, `${mode} focus ring`).toBe(true);
    expect(reading.focus, `${mode} focus ring`).toBeGreaterThanOrEqual(3);
  }
});

test("fab writes no theme-color and lists the links without JavaScript", async ({ browser }) => {
  const scripted = await browser.newPage();
  await scripted.goto(fabPage);
  await expect(scripted.locator('meta[name="theme-color"]')).toHaveCount(0);
  await scripted.close();

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(fabPage);
  await expect(fabButton(page)).toBeHidden();
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Centro" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Search the market" })).toBeVisible();
  await context.close();
});

test("dual shows the top navbar from md up and the floating button below", async ({ page }) => {
  await page.setViewportSize({ width: widths.desktop, height: 800 });
  await page.goto(dualPage);
  const topNavbar = page.locator(".chulapa-navbar:not(.chulapa-navbar-fab)");
  await expect(topNavbar).toBeVisible();
  await expect(fabButton(page)).toBeHidden();
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);

  await page.setViewportSize({ width: widths.mobile, height: 800 });
  await expect(topNavbar).toBeHidden();
  await expect(fabButton(page)).toBeVisible();

  // Each copy of the color mode control follows the other.
  await fabButton(page).click();
  const menu = fabMenu(page);
  await menu.getByRole("button", { name: /^Color mode/ }).click();
  await menu.locator('[data-color-mode="dark"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(page.locator("#site-color-mode")).toHaveAttribute("aria-label", "Color mode: Dark theme");
});
