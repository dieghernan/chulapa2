import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";

const loader = 'script[src$="/assets/js/chulapa_mermaid.js"]';
const library = /\/npm\/mermaid@[^/]+\/dist\/mermaid\.esm\.min\.mjs$/;
const sourceBlock = "pre code.language-mermaid, .language-mermaid pre";
const fixture = "test/snippets/mermaid/";

test("keeps the original source without JavaScript and omits the loader on other pages", async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const enabled = await request.get(fixture);
    expect(enabled.ok()).toBe(true);
    await page.goto(enabled.url());
    await expect(page.locator(loader)).toHaveCount(1);
    await expect(page.locator(sourceBlock)).toContainText("flowchart LR");
    await expect(page.locator(".chulapa-mermaid")).toHaveCount(0);
    const withoutDiagram = await request.get("test/snippets/mathjax/");
    expect(withoutDiagram.ok()).toBe(true);
    expect(await withoutDiagram.text()).not.toContain("chulapa_mermaid.js");
  } finally {
    await context.close();
  }
});

test("rerenders Mermaid for explicit and system modes and keeps the source on render failure", async ({ page }) => {
  // Use a local module response to test color-mode changes without the Mermaid CDN.
  await page.route(library, (route) => route.fulfill({
    contentType: "text/javascript",
    body: `
      let theme;
      let colors;
      export default {
        initialize(config) {
          if (config.theme !== "base") throw new Error("Expected the base theme");
          colors = config.themeVariables;
          theme = colors.darkMode ? "dark" : "default";
        },
        async render(id, source) {
          if (!source.includes("accTitle: Publishing workflow")) throw new Error("Missing diagram source");
          if (theme === "default" && window.failMermaidRender) throw new Error("Diagram render failed");
          return {
            svg: '<svg id="' + id + '" viewBox="0 0 640 100" data-theme="' + theme +
              '" data-background="' + colors.background + '" data-border="' + colors.primaryBorderColor + '"></svg>',
          };
        },
      };
    `,
  }));
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(`test/themed/${fixture}`);
  const svg = page.locator(".chulapa-mermaid svg");
  const modes = colorMode(page);
  await expect(svg).toHaveAttribute("data-theme", "default");
  await expect(page.locator(sourceBlock)).toHaveCount(0);
  // The palette comes from the skin's tokens in the active mode, as hex.
  const bodyHex = () => page.locator("body").evaluate((body) => {
    const pixel = new OffscreenCanvas(1, 1).getContext("2d");
    pixel.fillStyle = getComputedStyle(body).backgroundColor;
    pixel.fillRect(0, 0, 1, 1);
    return `#${Array.from(pixel.getImageData(0, 0, 1, 1).data.slice(0, 3), (value) => value.toString(16).padStart(2, "0")).join("")}`;
  });
  await expect(svg).toHaveAttribute("data-background", await bodyHex());
  await expect(svg).toHaveAttribute("data-border", /^#[0-9a-f]{6}$/);
  const lightBorder = await svg.getAttribute("data-border");

  await modes.choose("dark");
  await expect(svg).toHaveAttribute("data-theme", "dark");
  await expect(svg).toHaveAttribute("data-background", await bodyHex());
  await expect(svg).not.toHaveAttribute("data-border", lightBorder);
  await page.reload();
  await expect(svg).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await modes.choose("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(svg).toHaveAttribute("data-theme", "default");

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(svg).toHaveAttribute("data-theme", "dark");
  await page.evaluate(() => { window.failMermaidRender = true; });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator(sourceBlock)).toContainText("flowchart LR");
  await expect(svg).toHaveCount(0);
});

test("keeps the source when the Mermaid library is unavailable", async ({ page }) => {
  await page.route(library, (route) => route.abort());
  const failedImport = page.waitForEvent("requestfailed", { predicate: (request) => library.test(request.url()) });
  await page.goto(fixture);
  await failedImport;
  await expect(page.locator(sourceBlock)).toContainText("flowchart LR");
  await expect(page.locator(".chulapa-mermaid")).toHaveCount(0);
});
