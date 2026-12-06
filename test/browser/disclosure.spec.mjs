import { expect, test } from "@playwright/test";
import { markerTransform } from "./disclosure.mjs";

test.use({ reducedMotion: "reduce" });

test("draws one chevron on native disclosures and leaves Bootstrap's accordion alone", async ({ page }) => {
  await page.goto("test/article/citation/");
  const summary = page.locator(".chulapa-citation details > summary");
  expect(await markerTransform(summary)).toBe("none");
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  // The closed chevron points to the start of the line in RTL and down once open.
  expect(await markerTransform(summary)).toBe("matrix(-1, 0, 0, -1, 0, 0)");
  await summary.click();
  expect(await markerTransform(summary)).toBe("matrix(0, 1, -1, 0, 0, 0)");

  // A wrapped summary keeps its chevron on the first line.
  await page.evaluate(() => { document.documentElement.dir = "ltr"; });
  await summary.evaluate((element) => {
    element.style.maxInlineSize = "8rem";
    element.append(" with a label long enough to wrap onto more lines");
  });
  const [chevron, line] = await summary.evaluate((element) => {
    const style = getComputedStyle(element);
    return [parseFloat(getComputedStyle(element, "::before").blockSize), parseFloat(style.lineHeight)];
  });
  expect(chevron).toBeCloseTo(line, 0);

  await page.goto("./");
  const header = page.locator("#bootstrap-kitchen-sink details.accordion-item > summary").first();
  await expect(header).toBeVisible();
  expect(await header.evaluate((element) => getComputedStyle(element, "::before").content)).toBe("none");
  const [headerWidth, itemWidth] = await header.evaluate((element) =>
    [element.getBoundingClientRect().width, element.parentElement.getBoundingClientRect().width]);
  expect(headerWidth).toBeGreaterThan(itemWidth - 4);
});

test("keeps the chevron visible in forced colors mode", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("test/article/citation/");
  const colors = await page.locator(".chulapa-citation details > summary").evaluate((element) => ({
    marker: getComputedStyle(element, "::before").backgroundColor,
    canvas: getComputedStyle(document.body).backgroundColor,
  }));
  expect(colors.marker).not.toBe(colors.canvas);
});
