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

test("keeps the site's theme-color in the head as the color mode changes", async ({ page, request }) => {
  const path = "test/hooks/test/markdown/";
  const source = await (await request.get(path)).text();
  const head = source.slice(0, source.indexOf("</head>"));
  const themeColorTag = '<meta name="Theme-Color" content="#285d70">';
  expect(head.match(/<meta\b[^>]*\bname="theme-color"[^>]*>/gi)).toEqual([themeColorTag]);

  await page.goto(path);
  const themeColor = page.locator('head meta[name="theme-color" i]');
  await expect(themeColor).toHaveAttribute("content", "#285d70");
  await page.locator("html").evaluate((root) => { root.dataset.bsTheme = "dark"; });
  await expect(themeColor).toHaveCount(1);
  await expect(themeColor).toHaveAttribute("content", "#285d70");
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

test("merges a site's partial dictionaries over the theme's by key", async ({ page }) => {
  // A new language with one key falls back to English for the rest.
  await page.goto("test/hooks/pt/");
  await expect(page.getByRole("link", { name: "Ir para o conteúdo" })).toBeAttached();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeAttached();
  // A changed key keeps the rest of the theme's Spanish dictionary.
  await page.goto("test/hooks/es/");
  await expect(page.getByRole("link", { name: "Ir al artículo" })).toBeAttached();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeAttached();
  // The comment widgets' messages come from the same dictionaries.
  const html = await (await page.request.get(page.url())).text();
  expect(html).toContain('<noscript>Activa JavaScript para ver los <a href="https://disqus.com/?ref_noscript">comentarios con Disqus</a>.</noscript>');
});
