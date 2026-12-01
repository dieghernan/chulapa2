import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

// Windows hands the clipboard back with CRLF line endings.
const clipboard = async (page) => (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");

test("copies each code block with a keyboard-operable button", async ({ page }) => {
  await page.goto("test/snippets/code/");
  const buttons = page.getByRole("button", { name: "Copy code to clipboard" });
  await expect(buttons).toHaveCount(3);
  // The button is reachable from the keyboard and reports the result.
  await buttons.first().focus();
  await page.keyboard.press("Enter");
  expect(await clipboard(page)).toMatch(/^def market_hours\(stall\)\n/);
  // Bootstrap's tooltip shows the result, and a live region announces it.
  await expect(page.getByRole("tooltip")).toHaveText("Copied!");
  await expect(page.getByText("Code copied to clipboard")).toBeAttached();
  await expect(page.getByRole("tooltip")).toHaveCount(0, { timeout: 4000 });

  await buttons.nth(1).click();
  expect(await clipboard(page)).toBe("plain text block\n");
  // Rouge's line numbers stay out of the copy.
  await buttons.nth(2).click();
  expect(await clipboard(page)).toBe("first = 1\nsecond = 2\n");
});

test("keeps the button in the block's corner, readable in both color modes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/snippets/code/");
  const pre = page.locator("pre:has(> .chulapa-copy-code)").first();
  const button = pre.getByRole("button", { name: "Copy code to clipboard" });
  // The long line scrolls inside the code, not the page, and the button stays put.
  const before = await button.boundingBox();
  await pre.locator("code").evaluate((code) => { code.scrollLeft = code.scrollWidth; });
  expect(await button.boundingBox()).toEqual(before);
  const box = await pre.boundingBox();
  expect(before.x + before.width).toBeLessThanOrEqual(box.x + box.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/dual/test/snippets/code/");
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    const icon = page.getByRole("button", { name: "Copy code to clipboard" }).first();
    expect((await readContrast(icon)).text, mode).toBeGreaterThanOrEqual(4.5);
    await icon.focus();
    expect((await readContrast(icon)).focus, `${mode} focus`).toBeGreaterThanOrEqual(3);
  }
});
