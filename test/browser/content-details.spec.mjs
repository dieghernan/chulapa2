import { expect, test } from "@playwright/test";

const path = "test/article/content-details/";

test("requests content images without waiting for scroll, except authored loading", async ({ page, request }) => {
  const source = await (await request.get(path)).text();
  expect(source).toMatch(/<img loading=lazy data-chulapa-deferred src="[^"]*forest\.webp"/);
  expect(source).toMatch(/<img src="[^"]*dunes\.webp" alt="Dunes" loading="lazy" ?\/?>/);

  await page.goto(path);
  const forest = page.getByRole("img", { name: "A forest" });
  await expect(forest).toHaveJSProperty("loading", "eager");
  await expect(forest).not.toHaveAttribute("data-chulapa-deferred");
  await expect(page.getByRole("img", { name: "Dunes", exact: true })).toHaveJSProperty("loading", "lazy");
  // An image with dimensions holds its space, so it waits for the page.
  const sized = page.getByRole("img", { name: "Sized dunes" });
  await expect(sized).not.toHaveAttribute("data-chulapa-deferred");
  await expect(sized).toHaveJSProperty("loading", "eager");
  // Markup inside a script's JSON stays parseable.
  const popup = await page.locator("#widget-data").evaluate((script) => JSON.parse(script.textContent).popup);
  expect(popup).toContain("a.png");
});

test("keeps images with dimensions lazy until the page loads, or to save data", async ({ page }) => {
  let finish;
  const pending = new Promise((resolve) => { finish = resolve; });
  await page.route("**/slow.png", async (route) => { await pending; await route.abort(); });
  // Hold the load event: images that started lazy do not delay it.
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const image = new Image();
    image.src = "slow.png";
    document.body.append(image);
  }));
  await page.goto(path, { waitUntil: "domcontentloaded" });
  const sized = page.getByRole("img", { name: "Sized dunes" });
  await expect(sized).not.toHaveAttribute("data-chulapa-deferred");
  await expect(sized).toHaveJSProperty("loading", "lazy");
  finish();
  await expect(sized).toHaveJSProperty("loading", "eager");

  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto(path);
  await expect(sized).not.toHaveAttribute("data-chulapa-deferred");
  await expect(sized).toHaveJSProperty("loading", "lazy");
});

test("loads the Bootstrap bundle after the theme's own scripts", async ({ page }) => {
  await page.goto(path);
  const scripts = await page.locator('script[type="module"][src]').evaluateAll((tags) => tags.map((tag) => tag.src));
  expect(scripts.length).toBeGreaterThan(2);
  expect(scripts.at(-1)).toContain("bootstrap.bundle.min.js");
});

test("keeps inline markup in table of contents entries on the text's spacing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(path);
  for (const toc of ["#chulapa-toc", "#sidetoc"]) {
    const gap = await page.locator(`${toc} a`, { hasText: "R packages" }).evaluate((link) => {
      const range = document.createRange();
      const text = link.lastChild;
      const start = text.textContent.search(/\S/);
      range.setStart(text, start);
      range.setEnd(text, start + 1);
      return range.getBoundingClientRect().left - link.querySelector("strong").getBoundingClientRect().right;
    });
    expect(gap, toc).toBeGreaterThan(0);
    expect(gap, toc).toBeLessThan(7);
  }
});

test("never leaves a heading's permalink alone on a line", async ({ page }) => {
  await page.goto(path);
  const heading = page.getByRole("heading", { name: /several words/ });
  for (let width = 320; width <= 620; width += 6) {
    await page.setViewportSize({ width, height: 800 });
    const apart = await heading.evaluate((element) => {
      const range = document.createRange();
      const text = element.firstChild;
      range.setStart(text, text.length - 1);
      range.setEnd(text, text.length);
      return element.querySelector(".bi").getBoundingClientRect().top - range.getBoundingClientRect().bottom;
    });
    expect(apart, `${width}px`).toBeLessThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("gives content links a focus ring in the text color", async ({ page }) => {
  await page.goto(path);
  const link = page.getByRole("link", { name: "plain link" });
  await link.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "solid");
  await expect(link).toHaveCSS("outline-width", "2px");
  await expect(link).toHaveCSS("outline-offset", "2px");
  expect(await link.evaluate((el) => getComputedStyle(el).outlineColor === getComputedStyle(document.body).color)).toBe(true);
});
