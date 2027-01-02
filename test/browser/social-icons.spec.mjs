import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";

const fixture = "test/social-icons/test/article/author-icons/";

async function targets(list) {
  return list.locator("a").evaluateAll(links => links.map(link => {
    const box = link.getBoundingClientRect();
    const icon = link.firstElementChild.getBoundingClientRect();
    return {
      width: box.width, height: box.height, top: box.top,
      dx: icon.left + icon.width / 2 - box.left - box.width / 2,
      dy: icon.top + icon.height / 2 - box.top - box.height / 2,
    };
  }));
}

for (const mode of ["light", "dark"]) {
  test(`centers mixed author and footer icons in ${mode} mode`, async ({ page }) => {
    await page.goto(fixture);
    if (mode === "dark") await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", mode);
    await page.evaluate(() => document.fonts.ready);
    const author = page.locator(".chulapa-author ul");
    const footer = page.locator(".chulapa-footer nav ul");
    await expect(author.getByRole("link", { name: "ORCID" })).toBeVisible();
    await expect(author.locator(".icon-orcid")).toHaveCSS("width", "16px");
    await author.evaluate(list => list.style.width = "136px");

    for (const width of [320, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const [list, count] of [[author, 5], [footer, 6]]) {
        const boxes = await targets(list);
        expect(boxes).toHaveLength(count);
        expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        for (const box of boxes) {
          expect(box.width).toBeGreaterThanOrEqual(24);
          expect(box.height).toBeGreaterThanOrEqual(24);
          expect(box).toEqual({ ...boxes[0], dx: expect.closeTo(0, 1), dy: expect.closeTo(0, 1) });
        }
      }
    }

    for (const list of [author, footer]) {
      const links = list.locator("a");
      await links.first().focus();
      for (const link of (await links.all()).slice(1)) {
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        await expect(link).not.toHaveCSS("outline-style", "none");
      }
    }
  });
}

test("wraps longer lists and enlarged icons within their container", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(fixture);
  const footer = page.locator(".chulapa-footer nav ul");
  const author = page.locator(".chulapa-author ul");
  for (const count of [7, 8, 10]) {
    await footer.evaluate((list, count) => {
      while (list.children.length < count) list.append(list.firstElementChild.cloneNode(true));
    }, count);
    const boxes = await targets(footer);
    expect(boxes.at(-1).top).toBeGreaterThan(boxes[0].top);
    if (await page.evaluate(() => CSS.supports("flex-wrap: balance"))) {
      expect(boxes.at(-1).top).toBe(boxes.at(-2).top);
    }
  }
  await author.locator(".icon-orcid").evaluate(icon => icon.closest("li").remove());
  await author.evaluate(list => list.style.width = "136px");
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  for (const list of [author, footer]) {
    const boxes = await targets(list);
    expect(boxes.at(-1).top).toBeGreaterThan(boxes[0].top);
    expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    if (await page.evaluate(() => CSS.supports("flex-wrap: balance"))) {
      expect(boxes.at(-1).top).toBe(boxes.at(-2).top);
    }
  }
});
