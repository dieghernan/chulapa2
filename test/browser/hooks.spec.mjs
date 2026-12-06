import { expect, test } from "@playwright/test";

test("places chulapa's custom hooks around the theme stylesheets and scripts", async ({ page }) => {
  const loaded = new Set();
  page.on("response", (response) => { if (response.ok()) loaded.add(response.url()); });
  await page.goto("test/hooks/test/markdown/");

  const order = await page.evaluate(() => [...document.head.children].map((element) =>
    element.getAttribute("content") ?? element.getAttribute("href")?.replace(/^.*\//, "") ?? element.tagName));
  const position = (name) => order.indexOf(name);
  expect(position("custom_head_before_css")).toBeGreaterThan(-1);
  expect(position("custom_head_before_css")).toBeLessThan(position("bootstrap.min.css"));
  expect(position("main.css")).toBeLessThan(position("custom.css"));
  expect(position("custom.css")).toBeLessThan(position("custom_head"));
  expect(order.at(-1)).toBe("custom_head");

  // custom.scss compiles with Dart Sass and loads after the theme.
  const stylesheet = page.locator('link[href$="/assets/css/custom.css"]');
  expect(loaded.has(await stylesheet.getAttribute("href"))).toBe(true);
  // color.adjust() darkens #285d70 by 10% lightness: about rgb(27, 62, 74).
  await expect(page.locator("main")).toHaveCSS("outline-color", /^rgb\(2[67](\.\d+)?, 6[12](\.\d+)?, 74(\.\d+)?\)$/);

  // The bottom hook runs after the theme scripts.
  await expect(page.locator("html")).toHaveAttribute("data-chulapa2-hook", "custom_bottomscripts");
  const lastScripts = await page.locator("body > script").evaluateAll((scripts) =>
    scripts.map((script) => script.getAttribute("src")?.replace(/^.*\//, "") ?? "inline"));
  expect(lastScripts.at(-1)).toBe("inline");
  expect(lastScripts.indexOf("navbar.js")).toBeLessThan(lastScripts.length - 1);

  // The article hook closes the article and sees the page variables (#148).
  const footer = page.locator("article > :last-child");
  await expect(footer).toHaveClass("chulapa2-article-footer");
  await expect(footer).toHaveText(`Article footer for ${await page.locator("h1").first().textContent()}`);
});

test("adds nothing without hooks or a custom stylesheet", async ({ request }) => {
  const html = await (await request.get("test/markdown/")).text();
  expect(html).not.toContain("custom.css");
  expect(html).not.toContain("chulapa2-hook");
  expect(html).not.toContain("chulapa2-article-footer");
  // Empty hooks leave no blank lines in the head or before </body>.
  expect(html).not.toMatch(/\n\s*\n\s*<\/head>/);
  expect(html).not.toMatch(/\n\s*\n\s*<\/body>/);
  expect(html).not.toMatch(/\n\s*\n\s*<\/article>/);
});
