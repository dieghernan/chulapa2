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

  // Text and inline elements flow as one line of text, not as columns. With
  // padding, the chevron still sits on the first line: it is an inline box at
  // the top of that line, and the text starts after it at the content edge.
  await summary.evaluate((element) => {
    element.classList.add("py-4");
    element.innerHTML = "Show <code>load_celestial()</code> and <strong>more</strong> words";
  });
  const layout = await summary.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const chevron = getComputedStyle(element, "::before");
    const range = document.createRange();
    range.setStart(element.firstChild, 0);
    range.setEnd(element.firstChild, 1);
    const first = range.getBoundingClientRect();
    return { display: getComputedStyle(element.querySelector("code")).display, chevron: [chevron.position, chevron.display, chevron.verticalAlign],
      lines: Math.round((box.height - 2 * parseFloat(style.paddingTop)) / parseFloat(style.lineHeight)),
      textTop: first.top - box.top, paddingTop: parseFloat(style.paddingTop),
      textStart: first.left - box.left, paddingStart: parseFloat(style.paddingLeft) };
  });
  expect(layout.display).toBe("inline");
  expect(layout.chevron).toEqual(["static", "inline-block", "top"]);
  expect(layout.textTop).toBeGreaterThanOrEqual(layout.paddingTop - 1);
  expect(layout.textStart).toBeCloseTo(layout.paddingStart, 0);
  expect(layout.lines).toBeGreaterThan(1);

  // A disclosure written in the content gets the paragraphs' bottom margin,
  // and so does the citation's BibTeX disclosure.
  const margins = await page.evaluate(() => {
    const content = document.querySelector("main p");
    const plain = document.createElement("details");
    plain.innerHTML = "<summary>Plain</summary><p>Body</p>";
    content.after(plain);
    const read = (element) => { const style = getComputedStyle(element); return [style.marginTop, style.marginBottom]; };
    return { plain: read(plain), paragraph: read(content), citation: read(document.querySelector(".chulapa-citation details")) };
  });
  expect(margins.plain).toEqual(["0px", margins.paragraph[1]]);
  expect(margins.citation).toEqual(margins.plain);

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

test("keeps native semantics and keyboard use, with the chevron in the text color (#135)", async ({ page }) => {
  await page.goto("test/article/citation/");
  const details = page.locator(".chulapa-citation details");
  const summary = details.locator("> summary");
  // The disclosure stays a native group named by its summary.
  await expect(details).toMatchAriaSnapshot("- group: BibTeX");

  // The summary takes focus with a visible ring and toggles with Enter and Space.
  await summary.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(summary).toBeFocused();
  expect(await summary.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
  await expect(summary).not.toHaveCSS("outline-style", "none");
  await page.keyboard.press("Enter");
  await expect(details).toHaveJSProperty("open", true);
  await page.keyboard.press("Space");
  await expect(details).toHaveJSProperty("open", false);

  // The chevron follows the text color in both modes and an inherited color.
  const colors = () => summary.evaluate((element) =>
    [getComputedStyle(element).color, getComputedStyle(element, "::before").backgroundColor]);
  for (const mode of ["light", "dark"]) {
    await page.evaluate((value) => document.documentElement.setAttribute("data-bs-theme", value), mode);
    const [text, marker] = await colors();
    expect(marker, mode).toBe(text);
  }
  await details.evaluate((element) => { element.style.color = "rgb(200, 0, 0)"; });
  expect(await colors()).toEqual(["rgb(200, 0, 0)", "rgb(200, 0, 0)"]);
});
