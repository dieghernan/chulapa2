import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

// Windows hands the clipboard back with CRLF line endings.
const clipboard = async (page) => (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");

test("copies each code block with a keyboard-operable button", async ({ page }) => {
  await page.goto("test/snippets/code/");
  const buttons = page.getByRole("button", { name: "Copy code to clipboard" });
  await expect(buttons).toHaveCount(5);
  // The button is reachable from the keyboard and reports the result.
  await buttons.first().focus();
  await page.keyboard.press("Enter");
  expect(await clipboard(page)).toMatch(/^def market_hours\(stall\)\n/);
  // Bootstrap's tooltip shows the result, and a live region announces it.
  await expect(page.getByRole("tooltip")).toHaveText("Copied!");
  await expect(page.getByText("Code copied to clipboard")).toBeAttached();
  // The icon confirms the copy too, then returns.
  await expect(buttons.first().locator(".bi-check-lg")).toHaveCount(1);
  await expect(page.getByRole("tooltip")).toHaveCount(0, { timeout: 4000 });
  await expect(buttons.first().locator(".bi-copy")).toHaveCount(1);

  await buttons.nth(1).click();
  expect(await clipboard(page)).toBe("plain text block\n");
  // Rouge's line numbers stay out of the copy.
  await buttons.nth(2).click();
  expect(await clipboard(page)).toBe("first = 1\nsecond = 2\n");
  // A marked line copies as plain code.
  await buttons.nth(3).click();
  expect(await clipboard(page)).toBe('opening = "08:00"\nclosing = "14:00"\n');
  // So do Kramdown's line_numbers cells.
  await buttons.nth(4).click();
  expect(await clipboard(page)).toBe("third = 3\nfourth = 4\n");
});

test("copies before Bootstrap loads, without the tooltip", async ({ page }) => {
  // The bundle never answers, as on a stalled connection.
  await page.route("**/bootstrap.bundle.min.js", () => {});
  await page.goto("test/snippets/code/", { waitUntil: "commit" });
  const button = page.locator("main pre .chulapa-copy-code").first();
  await button.click();
  await expect(button.locator(".bi")).toHaveClass(/bi-check-lg/);
  await expect(page.locator(".tooltip")).toHaveCount(0);
});

test("copies the text of a data-chulapa-copy button and confirms it", async ({ page }) => {
  await page.goto("test/snippets/code/");
  const button = page.getByRole("button", { name: "Copy the command" });
  // The button starts hidden and appears once the script can copy.
  await expect(button).toBeVisible();
  await button.click();
  expect(await clipboard(page)).toBe("bundle exec jekyll serve");
  await expect(page.getByRole("tooltip")).toHaveText("Copied!");
  await expect(button.locator(".bi-check-lg")).toHaveCount(1);
  await expect(button.locator(".bi-copy")).toHaveCount(1, { timeout: 4000 });
});

test("keeps the button in the block's corner, readable in both color modes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/snippets/code/");
  const pre = page.locator("pre:has(> .chulapa-copy-code)").first();
  const button = pre.getByRole("button", { name: "Copy code to clipboard" });
  // The icon font changes the button's size when it arrives, so measure after it loads.
  await expect.poll(() => page.evaluate(() => document.fonts.check("16px bootstrap-icons"))).toBe(true);
  // The long line scrolls inside the code, not the page, and the button stays put.
  const before = await button.boundingBox();
  await pre.locator("code").evaluate((code) => { code.scrollLeft = code.scrollWidth; });
  expect(await button.boundingBox()).toEqual(before);
  const box = await pre.boundingBox();
  expect(before.x + before.width).toBeLessThanOrEqual(box.x + box.width);
  // The block reserves a column for the button, so the code ends before it and
  // starts at the block's usual padding, with no empty line above.
  const code = await pre.locator("code").boundingBox();
  expect(code.x + code.width).toBeLessThanOrEqual(before.x);
  expect(before.y + before.height).toBeLessThanOrEqual(box.y + box.height);
  const padding = await pre.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.paddingTop, style.paddingLeft];
  });
  expect(padding[0]).toBe(padding[1]);
  expect(await button.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  })).toBe(true);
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

test("lays out line numbers in a readable gutter in each mode", async ({ page }) => {
  await page.goto("test/dual/test/snippets/code/");
  // The linenos option of the highlight tag, then Kramdown's line_numbers.
  for (const [gutterCell, codeCell] of [[".gutter", ".code"], [".rouge-gutter", ".rouge-code"]]) {
    const table = page.locator(`.highlight .rouge-table:has(${gutterCell})`);
    const block = table.locator("xpath=ancestor::pre[1]");
    const gutter = table.locator(gutterCell);
    // The nested pre elements take the block's size and leave it the padding.
    for (const pre of [gutter.locator("pre"), table.locator(`${codeCell} pre`)]) {
      await expect(pre, gutterCell).toHaveCSS("padding-top", "0px");
      await expect(pre, gutterCell).toHaveCSS("margin-bottom", "0px");
      await expect(pre, gutterCell).toHaveCSS("font-size", await block.evaluate((el) => getComputedStyle(el).fontSize));
    }
    expect((await gutter.boundingBox()).width, gutterCell).toBeLessThan((await table.boundingBox()).width / 4);
    await expect(gutter, gutterCell).toHaveCSS("border-right-style", "solid");
    await expect(table.locator(`${codeCell}`), codeCell).toHaveCSS("padding-left", "12px");
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
      expect((await readContrast(gutter.locator(".lineno"))).text, `${gutterCell} ${mode}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("reports a failed copy and lets keyboard users scroll long lines", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Denied"));
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/snippets/code/");
  const button = page.getByRole("button", { name: "Copy code to clipboard" }).first();
  await button.click();
  await expect(page.getByRole("tooltip")).toHaveText("Unable to copy");
  await expect(page.getByText("Unable to copy code")).toBeAttached();
  // The icon shows the failure too, then returns.
  await expect(button.locator(".bi-x-lg")).toHaveCount(1);
  await expect(button.locator(".bi-copy")).toHaveCount(1, { timeout: 4000 });
  // Only code wider than its block takes a tab stop.
  const codes = page.locator("pre.chulapa-copy-pre > code");
  await expect(codes.first()).toHaveAttribute("tabindex", "0");
  await expect(codes.nth(1)).not.toHaveAttribute("tabindex", /.*/);
  // Printed pages leave the button out.
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Copy code to clipboard" }).first()).toBeHidden();
});

test.describe("on a touch screen", () => {
  test.use({ viewport: { width: 390, height: 900 }, hasTouch: true, isMobile: true });

  test("confirms a copy with the icon and the live region, without a tooltip", async ({ page }) => {
    await page.goto("test/snippets/code/");
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    const button = page.getByRole("button", { name: "Copy code to clipboard" }).first();
    await button.tap();
    expect(await clipboard(page)).toMatch(/^def market_hours\(stall\)\n/);
    await expect(button.locator(".bi-check-lg")).toHaveCount(1);
    await expect(page.getByText("Code copied to clipboard")).toBeAttached();
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(button.locator(".bi-copy")).toHaveCount(1, { timeout: 4000 });
  });
});

test("preserves an author's tabindex as code overflows and fits again", async ({ page }) => {
  await page.route("**/test/snippets/code/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace("<code>", '<code tabindex="-1">');
    await route.fulfill({ response, body });
  });
  await page.goto("test/snippets/code/");
  const code = page.locator("pre.chulapa-copy-pre > code").first();
  for (const width of [100, 2400]) {
    await code.evaluate((el, width) => {
      el.style.width = width + "px";
      el.style.maxWidth = "none";
      return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, width);
    expect(await code.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(width === 100);
    await expect(code).toHaveAttribute("tabindex", "-1");
  }
});
