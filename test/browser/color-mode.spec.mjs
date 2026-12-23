import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

test("follows the system and remembers explicit modes across pages", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("test/themed/");

  const root = page.locator("html");
  const body = page.locator("body");
  const themeMenu = colorMode(page);
  const icon = page.locator("#site-color-mode-icon");
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "light");
  await expect(icon).toHaveClass("bi bi-sun-fill");
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(await icon.evaluate(async (element) => {
    const style = getComputedStyle(element, "::before");
    const glyph = style.content.slice(1, -1);
    const fonts = await document.fonts.load("1rem bootstrap-icons", glyph);
    return glyph.length > 0 && fonts.some((font) => font.status === "loaded");
  })).toBe(true);
  const lightBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor);

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body).toHaveCSS("background-color", lightBackground);
  await themeMenu.choose("system");
  await expect(body).not.toHaveCSS("background-color", lightBackground);
  const darkBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "system");
  await expect(icon).toHaveClass("bi bi-circle-half");

  await themeMenu.choose("light");
  await expect(root).toHaveAttribute("data-bs-theme", "light");
  await expect(body).toHaveCSS("background-color", lightBackground);
  await page.goto("test/themed/test/auto-themer/components/");
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "light");
  await expect(body).toHaveCSS("background-color", lightBackground);

  await themeMenu.choose("dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", darkBackground);
  await page.reload();
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "dark");
  await expect(icon).toHaveClass("bi bi-moon-stars-fill");
  await expect(root).toHaveAttribute("data-bs-theme", "dark");

  await themeMenu.choose("system");
  await expect(body).toHaveCSS("background-color", lightBackground);
  await page.reload();
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "system");
  // System mode resolves to the device preference, so Bootstrap's rules apply.
  await expect(root).toHaveAttribute("data-bs-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-bs-theme", "dark");
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "system");
});

test("keeps the mode a visitor chose on a chulapa site", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("chulapa-theme", "auto");
    }
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/themed/");
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(colorMode(page).selected).toHaveAttribute("data-color-mode", "system");
  expect(await page.evaluate(() => [localStorage.getItem("chulapa2-color-mode"), localStorage.getItem("chulapa-theme")]))
    .toEqual(["auto", null]);
});

test("lets visitors change the mode when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage is blocked", "SecurityError");
      },
    });
  });
  await page.goto("test/themed/");
  const themeMenu = colorMode(page);
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "light");
  await themeMenu.choose("dark");
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
});

test("keeps a single primary configuration fixed even with a stored dark preference", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("chulapa2-color-mode", "dark"));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/primary/");
  await expect(page.locator("#site-color-mode")).toHaveCount(0);
  // Without the color mode control, the icon font loads only for icons on the page.
  const icons = await page.locator('[class~="bi"]').count();
  await expect(page.locator('link[href*="/bootstrap-icons@"]')).toHaveCount(icons > 0 ? 1 : 0);
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
  await expect(page.locator("html")).toHaveCSS("--auto-themer-primary", "#285d70");
  const stylesheet = await page.request.get("test/primary/assets/css/main.css");
  expect(stylesheet.ok()).toBeTruthy();
  // Dart Sass drops the attribute quotes.
  expect(await stylesheet.text()).not.toMatch(/data-bs-theme="?dark/);
});

test("applies an explicit primary without generating a palette", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("test/explicit-primary/");
  const root = page.locator("html");
  const link = page.getByRole("main").getByRole("link", { name: "chulapa", exact: true });
  await expect(root).toHaveCSS("--bs-primary-base", "#285d70");
  await expect(root).toHaveCSS("--bs-primary-bg", "#285d70");
  await expect(root).toHaveCSS("--auto-themer-primary", "");
  await expect(link).toHaveCSS("color", "rgb(40, 93, 112)");
  const stylesheet = await page.request.get("test/explicit-primary/assets/css/main.css");
  expect(await stylesheet.text()).toContain('/* Unknown skin "custom-legacy": no skin declarations applied. */');

  // Without a skin, the automatic variant keeps the generator off as well and
  // uses Bootstrap's dark mode with the shared primary.
  await colorMode(page).choose("dark");
  await expect(root).toHaveCSS("color-scheme", "dark");
  await expect(root).toHaveCSS("--auto-themer-primary", "");
  await expect(root).toHaveCSS("--bs-primary-base", "#285d70");
  await expect(root).toHaveCSS("--bs-primary-bg", "#285d70");
  expect((await readContrast(link)).text).toBeGreaterThanOrEqual(4.5);
});

test("uses the primary color for an explicitly requested dark variant", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/dual/");
  const root = page.locator("html");
  const link = page.getByRole("main").getByRole("link", { name: "chulapa", exact: true });
  await colorMode(page).choose("system");
  await expect(root).toHaveCSS("color-scheme", "dark");
  await expect(root).toHaveCSS("--auto-themer-primary", "#285d70");
  const darkColor = await link.evaluate((element) => getComputedStyle(element).color);
  await colorMode(page).choose("light");
  await expect(root).toHaveCSS("--auto-themer-primary", "#285d70");
  await expect(link).not.toHaveCSS("color", darkColor);
});

test("shares configured tokens except body and link colors with the automatic dark variant", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/dual/");
  const themeMenu = colorMode(page);
  const body = page.locator("body");
  const heading = page.locator("#surfaces-title");
  const inlineCode = page.locator("#surfaces p code").first();
  const blockCode = page.locator("#surfaces .highlight pre code").first();
  const field = page.locator("#sink-email");
  const button = page.getByRole("button", { name: "Primary button", exact: true });
  const link = page.getByRole("main").getByRole("link", { name: "chulapa", exact: true });

  for (const mode of ["light", "dark", "system"]) {
    await themeMenu.choose(mode);
    await expect(body).toHaveCSS("font-family", "Georgia, serif");
    await expect(body).toHaveCSS("font-size", "18px");
    await expect(body).toHaveCSS("font-weight", "500");
    await expect(body).toHaveCSS("line-height", "31.5px");
    await expect(heading).toHaveCSS("font-family", "Verdana, sans-serif");
    await expect(heading).toHaveCSS("font-weight", "650");
    await expect(heading).toHaveCSS("line-height", "34px");
    await expect(inlineCode).toHaveCSS("font-family", /^"?Fira Code"?,/);
    await expect(blockCode).toHaveCSS("font-family", /^"?Fira Code"?,/);
    await expect(field).toHaveCSS("padding-inline-start", "20px");
    await expect(field).toHaveCSS("border-top-width", "2px");
    await expect(field).toHaveCSS("border-top-left-radius", "11px");
    await expect(button).toHaveCSS("border-top-left-radius", "13px");
    await expect(inlineCode).toHaveCSS("color", "rgb(18, 52, 86)");
    await expect(button).toHaveCSS("border-top-color", "rgb(53, 36, 103)");
    if (mode === "light") {
      await expect(body).toHaveCSS("background-color", "rgb(247, 243, 235)");
      await expect(body).toHaveCSS("color", "rgb(32, 48, 71)");
      await expect(link).toHaveCSS("color", "rgb(90, 31, 18)");
    } else {
      await expect(body).not.toHaveCSS("background-color", "rgb(247, 243, 235)");
      await expect(body).not.toHaveCSS("color", "rgb(32, 48, 71)");
      await expect(link).not.toHaveCSS("color", "rgb(90, 31, 18)");
      expect((await readContrast(link)).text, mode).toBeGreaterThanOrEqual(4.5);
    }
    // A light-dark() value covers both modes, so the variant keeps it.
    await link.hover();
    await expect(link).toHaveCSS("color", mode === "light" ? "rgb(61, 20, 11)" : "rgb(243, 201, 189)");
    await page.mouse.move(0, 0);
  }
});

test("shows the selector with an explicit dark configuration", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/explicit-dark/");
  const themeMenu = colorMode(page);
  const root = page.locator("html");
  await expect(themeMenu.trigger).toBeVisible();
  await themeMenu.choose("light");
  await expect(root).toHaveCSS("--auto-themer-primary", "#285d70");
  await themeMenu.choose("dark");
  await expect(root).toHaveAttribute("data-bs-theme", "dark");
});

test("starts in the device's mode with initial-mode: system, until the visitor chooses", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/explicit-dark/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-bs-theme", "dark");
  await expect(colorMode(page).selected).toHaveAttribute("data-color-mode", "system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-bs-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await colorMode(page).choose("light");
  await page.reload();
  await expect(root).toHaveAttribute("data-bs-theme", "light");
});

test("applies a mode chosen in another tab", async ({ context, page }) => {
  const other = await context.newPage();
  for (const tab of [page, other]) await tab.goto("test/themed/");
  await colorMode(page).choose("dark");
  await expect(other.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(colorMode(other).selected).toHaveAttribute("data-color-mode", "dark");
});

test("uses Bootstrap's primary when the explicit dark configuration has no primary", async ({ page }) => {
  const root = page.locator("html");
  await page.goto("./");
  const bootstrapPrimary = await root.evaluate(
    (element) => getComputedStyle(element).getPropertyValue("--bs-primary-base"),
  );
  expect(bootstrapPrimary).not.toBe("");

  await page.goto("test/explicit-dark/");
  await expect(root).toHaveCSS("--auto-themer-primary", "#285d70");
  await colorMode(page).choose("dark");
  await expect(root).toHaveCSS("--auto-themer-primary", bootstrapPrimary);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, colorScheme: "dark" });

  test("keeps the primary appearance across system preferences", async ({ page }) => {
    await page.goto("test/themed/");
    await expect(colorMode(page).trigger).toBeHidden();
    const body = page.locator("body");
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
    const primaryBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(body).toHaveCSS("background-color", primaryBackground);
  });
});

test("loads the styles and sets the stored mode before the body starts", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("chulapa2-color-mode", "dark");
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      observer.disconnect();
      window.atBodyStart = {
        mode: document.documentElement.dataset.bsTheme,
        pending: [...document.querySelectorAll('head link[rel="stylesheet"]')].filter((link) => !link.sheet).length
      };
    }).observe(document, { childList: true, subtree: true });
  });
  // A slow stylesheet must hold the body back.
  await page.route("**/assets/css/main.css", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto("test/themed/");
  expect(await page.evaluate(() => window.atBodyStart)).toEqual({ mode: "dark", pending: 0 });
});

test("shows the selector with the navbar, before the page finishes loading", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("chulapa2-color-mode", "system"));
  // The page is not ready until its scripts run, so holding one keeps it loading.
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route("**/assets/js/navbar.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("test/themed/", { waitUntil: "commit" });
  await expect(page.locator("#site-color-mode-control")).toBeVisible();
  await expect(page.locator("#site-color-mode-icon")).toHaveClass(/bi-circle-half/);
  expect(await page.evaluate(() => document.readyState)).not.toBe("complete");
  release();
  await page.waitForLoadState();
  await colorMode(page).choose("dark");
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
});
