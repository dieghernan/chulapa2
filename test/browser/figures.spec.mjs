import { expect, test } from "@playwright/test";
import { readContrast } from "./contrast.mjs";

test("sizes Markdown image captions to their image at every width (#71)", async ({ page }) => {
  for (const width of [390, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/snippets/figures/");
    const column = await page.locator("article .e-content > p").first().evaluate((element) => element.getBoundingClientRect().width);
    const figures = page.locator("article .chulapa-figure");
    // The 600px image, the linked one, the narrow one and the photograph.
    await expect(figures).toHaveCount(4);
    // Content images can finish after the page's load event.
    await expect.poll(() => figures.locator("img").evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    for (const [index, figure] of (await figures.all()).entries()) {
      const caption = figure.locator("figcaption.caption");
      const [image, text] = await Promise.all([figure.locator("img").boundingBox(), caption.boundingBox()]);
      const label = `figure ${index} at ${width}px`;
      // The caption starts at the image's left edge, a paragraph's margin below it.
      expect(Math.abs(text.x - image.x), label).toBeLessThanOrEqual(1);
      expect(Math.round(text.y - image.y - image.height), label).toBe(16);
      expect(image.width, label).toBeLessThanOrEqual(column * 0.95 + 1);
      if (index === 2) {
        // A narrow image keeps a readable caption, wider than the image.
        expect(text.width, label).toBeGreaterThan(image.width);
      } else {
        expect(Math.abs(text.width - image.width), label).toBeLessThanOrEqual(1);
      }
    }
    // The photograph fills the 95% box, and the figures stay centered.
    const photo = await figures.nth(3).boundingBox();
    expect(Math.abs(photo.width - column * 0.95), `photo at ${width}px`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator("article .chulapa-figure > a > img")).toHaveCount(1);
  expect((await readContrast(page.locator("article figcaption.caption").first())).text).toBeGreaterThanOrEqual(4.5);
});

test("leaves other caption patterns as written", async ({ page }) => {
  await page.goto("test/snippets/figures/");
  // A caption before its image, after an image with a class, and after text.
  await expect(page.locator("article p.caption")).toHaveText([
    "A caption before its image.",
    "A caption after an image with a class.",
    "A caption after a paragraph with text.",
  ]);
  await expect(page.locator("article .chulapa-figure img.img-fluid")).toHaveCount(0);
  await expect(page.locator("article p img.img-fluid")).toHaveCount(1);
});
