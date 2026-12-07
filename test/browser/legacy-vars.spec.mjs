import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

test.use({ reducedMotion: "reduce" });

// test/_legacy-vars.yml configures the site with chulapa's legacy variable
// names (#59): Academia with a named primary in light mode, and no skin in
// dark mode.
async function expectReadableNavbar(page, label) {
  const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
  const brand = navigation.locator(".navbar-brand");
  // The collapsed navbar shows its toggler instead of the links.
  const toggler = navigation.getByRole("button", { name: "Toggle navigation" });
  const link = await toggler.isVisible() ? toggler : navigation.locator(".nav-link").first();
  expect((await readContrast(brand)).text, `${label} brand`).toBeGreaterThanOrEqual(4.5);
  expect((await readContrast(link)).text, `${label} link`).toBeGreaterThanOrEqual(4.5);
  await link.hover();
  expect((await readContrast(link)).text, `${label} link hover`).toBeGreaterThanOrEqual(4.5);
  await brand.hover();
  expect((await readContrast(brand)).text, `${label} brand hover`).toBeGreaterThanOrEqual(4.5);
  await page.mouse.move(0, 0);
  return { navigation, brand, link };
}

for (const width of [390, 1280]) {
  test(`maps legacy navbar, footer and text settings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/legacy-vars/");
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");

    const { navigation, brand } = await expectReadableNavbar(page, "light");
    await expect(navigation).toHaveCSS("background-color", "rgb(11, 57, 84)");
    // The site's navbar background replaces Academia's white navbar, so the
    // skin's dark text gives way to white.
    await expect(brand).toHaveCSS("color", "oklch(1 0 0)");

    const footer = page.getByRole("contentinfo");
    await expect(footer).toHaveCSS("background-color", "rgb(45, 42, 50)");
    await expect(footer).toHaveCSS("color", "oklch(1 0 0)");
    const footerLink = footer.locator("a").first();
    expect((await readContrast(footerLink)).text, "footer link").toBeGreaterThanOrEqual(4.5);
    await footerLink.hover();
    await expect(footerLink).toHaveCSS("color", "rgb(255, 209, 102)");

    const body = page.locator("body");
    await expect(body).toHaveCSS("font-size", "17px");
    await expect(body).toHaveCSS("line-height", "27.2px");
    await expect(page.locator("main h1, main h2").first()).toHaveCSS("color", "rgb(58, 31, 93)");

    const tokens = await page.locator("html").evaluate((root) => {
      const styles = getComputedStyle(root);
      return ["--bs-primary-base", "--bs-fg-3", "--bs-green-500", "--bs-radius-3", "--bs-radius-9"]
        .map((name) => styles.getPropertyValue(name).trim());
    });
    expect(tokens).toEqual(["lightskyblue", "#595959", "#1f7a3a", "0", "0"]);
  });

  test(`fills the navbar from the primary color without a skin at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/legacy-vars/");
    const toggle = page.getByRole("button", { name: "Toggle navigation" });
    const collapsed = await toggle.isVisible();
    if (collapsed) await toggle.click();
    await colorMode(page).choose("dark");
    if (collapsed) await page.getByRole("button", { name: "Close menu" }).click();
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");

    const { navigation, brand } = await expectReadableNavbar(page, "dark");
    const primary = await page.locator("html").evaluate((root) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--bs-primary-bg)";
      root.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    await expect(navigation).toHaveCSS("background-color", primary);
    // The site's brand color wins over the generated one.
    await expect(brand).toHaveCSS("color", "rgb(43, 10, 61)");
  });
}
