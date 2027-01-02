import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

const pagination = (page) => page.getByRole("navigation", { name: "Blog pages" });
const pageNumbers = (page) => pagination(page).locator(".chulapa-pagination-inner .page-link");

async function expectUnavailable(nav, name) {
  const link = nav.getByRole("link", { name });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("aria-disabled", "true");
  await expect(link).not.toHaveAttribute("href");
}

test("keeps pagination centered and limits page numbers to 3 below md", async ({ page }) => {
  await page.goto("test/blog/");
  const last = await pagination(page).getByRole("link", { name: "Last page" }).getAttribute("href");
  for (const path of ["test/blog/", "test/blog/page2/", last]) {
    await page.goto(path);
    for (const [width, numbers] of [[320, 3], [390, 3], [767, 3], [768, 4], [992, 4], [1280, 4]]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(pageNumbers(page).filter({ visible: true }), `${path} at ${width}px`).toHaveCount(numbers);
      await expect(pagination(page).getByRole("link", { name: /^Page \d/ }).and(page.locator("[aria-current]"))).toBeVisible();
      const offset = await page.evaluate(() => {
        const middle = (first, last) => (first.getBoundingClientRect().left + last.getBoundingClientRect().right) / 2;
        const links = [...document.querySelectorAll(".chulapa-pagination .page-link")];
        const card = document.querySelector(".chulapa-indexcard");
        return middle(links[0], links.at(-1)) - middle(card, card);
      });
      expect(Math.abs(offset), `${path} at ${width}px`).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test("pages through the blog with chulapa's pagination", async ({ page }) => {
  await page.goto("test/blog/");
  const nav = pagination(page);
  // paginate: 2 cards on each page.
  await expect(page.locator(".chulapa-indexcard")).toHaveCount(2);
  // First and previous lead nowhere on the first page.
  for (const name of ["First page", "Previous page"]) await expectUnavailable(nav, name);
  // paginator_maxnum: 4 numbers, the current one marked.
  await expect(pageNumbers(page)).toHaveText(["Page 1", "Page 2", "Page 3", "Page 4"]);
  await expect(nav.getByRole("link", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
  const last = nav.getByRole("link", { name: "Last page" });
  const total = Number((await last.getAttribute("href")).match(/page(\d+)\/$/)[1]);
  expect(total).toBeGreaterThan(3);

  await nav.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/\/test\/blog\/page2\/$/);
  await expect(nav.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "First page" })).toHaveAttribute("href", /\/test\/blog\/$/);
  await expect(nav.getByRole("link", { name: "Page 1" })).toHaveAttribute("href", /\/test\/blog\/$/);
  await expect(nav.getByRole("link", { name: "Previous page" })).toHaveAttribute("href", /\/test\/blog\/$/);

  await last.click();
  await expect(page).toHaveURL(new RegExp(`/test/blog/page${total}/$`));
  await expect(pageNumbers(page)).toHaveText([total - 3, total - 2, total - 1, total].map((number) => `Page ${number}`));
  for (const name of ["Next page", "Last page"]) await expectUnavailable(nav, name);
  await nav.getByRole("link", { name: "First page" }).click();
  await expect(page).toHaveURL(/\/test\/blog\/$/);
});

test("uses v2 trail paths and keeps the current page visible below md", async ({ page }) => {
  await page.goto("test/v2/posts/p/4/");
  const nav = pagination(page);
  await expect(page.locator("main.h-feed .h-entry")).toHaveCount(1);
  await expect(nav.getByRole("link", { name: "First page" })).toHaveAttribute("href", "/chulapa2/test/v2/posts/");
  await expect(nav.getByRole("link", { name: "Last page" })).toHaveAttribute("href", "/chulapa2/test/v2/posts/p/8/");
  for (const [width, count] of [[767, 3], [768, 7]]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(pageNumbers(page).filter({ visible: true })).toHaveCount(count);
    await expect(nav.locator("[aria-current=page]")).toHaveText("Page 4");
    await expect(nav.locator("[aria-current=page]")).toBeVisible();
  }
  await nav.getByRole("link", { name: "Page 7" }).click();
  await expect(page).toHaveURL(/\/test\/v2\/posts\/p\/7\/(index\.html)?$/);
  await nav.getByRole("link", { name: "First page" }).click();
  await expect(page).toHaveURL(/\/test\/v2\/posts\/$/);
});

test("keeps v2 category and collection navigation separate without a trail", async ({ page }) => {
  for (const [index, path] of [["guides", "posts/lavapies"], ["notebook", "notes/[^/]+"]]) {
    const root = `test/v2/${index}/`;
    await page.goto(root);
    const nav = pagination(page);
    await expect(page.locator("main.h-feed .h-entry h2 .u-url")).toHaveAttribute("href", new RegExp(`/test/${path}/$`));
    await expect(pageNumbers(page)).toHaveCount(0);
    await nav.getByRole("link", { name: "Next page" }).click();
    await expect(page).toHaveURL(new RegExp(`/${root}p/2/$`));
    await expect(nav.getByRole("link", { name: "Previous page" })).toHaveAttribute("href", `/chulapa2/${root}`);
  }
});

test("draws the pagination as chulapa did, in both color modes", async ({ page }) => {
  await page.goto("test/dual/test/blog/page2/");
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    const nav = pagination(page);
    const number = nav.getByRole("link", { name: "Page 3" });
    const current = nav.getByRole("link", { name: "Page 2" });
    // Borderless links in the text color on a transparent background.
    const body = await page.locator("body").evaluate((element) => getComputedStyle(element).color);
    await expect(number).toHaveCSS("color", body);
    await expect(number).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(number).toHaveCSS("border-top-width", "0px");
    // The current page and hovered links fill with the primary.
    const fill = await current.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(fill).not.toBe("rgba(0, 0, 0, 0)");
    await number.hover();
    await expect(number).toHaveCSS("background-color", fill);
    // A compact group in the middle, with the skin's control radius on every link.
    const radius = await nav.locator(".pagination").evaluate((list) => getComputedStyle(list).getPropertyValue("--bs-pagination-border-radius"));
    const corner = await current.evaluate((element) => getComputedStyle(element).borderTopLeftRadius);
    expect(corner).not.toBe("0px");
    expect(radius.trim()).not.toBe("");
    const [previous, first] = await Promise.all([
      nav.getByRole("link", { name: "Previous page" }).boundingBox(),
      nav.getByRole("link", { name: "Page 1" }).boundingBox(),
    ]);
    expect(first.x - (previous.x + previous.width)).toBeLessThan(24);
    for (const target of [number, current, nav.getByRole("link", { name: "Next page" })]) {
      expect((await readContrast(target)).text, mode).toBeGreaterThanOrEqual(4.5);
    }
    await page.mouse.move(0, 0);
  }
});

test("writes sitemap.xml and chulapa's sitemap.txt", async ({ request }) => {
  const xml = await (await request.get("sitemap.xml")).text();
  const text = (await (await request.get("sitemap.txt")).text()).trim().split(/\r?\n/);
  // One absolute URL per line, posts and pages alike, as jekyll-sitemap lists them.
  expect(text.every((line) => /^http:\/\/127\.0\.0\.1:\d+\/chulapa2\//.test(line))).toBe(true);
  for (const path of ["/chulapa2/test/posts/tapas/", "/chulapa2/test/article/toc/"]) {
    expect(text.some((line) => line.endsWith(path)), path).toBe(true);
    expect(xml, path).toContain(path);
  }
  // sitemap: false leaves the 404 page out of both.
  expect(text.some((line) => line.endsWith("/404.html"))).toBe(false);
  expect(xml).not.toContain("/404.html");
  expect(text).toHaveLength(xml.match(/<loc>/g).length);
});

test("suggests the closest page on chulapa's 404 page", async ({ page }) => {
  const response = await page.goto("test/posts/opening-hour/");
  expect(response.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
  await expect(page.getByRole("heading", { level: 2, name: "Page not found" })).toBeVisible();
  // better404.js picks the closest address in the sitemap.
  const suggestion = page.getByRole("status").getByRole("link");
  await expect(suggestion).toHaveText("/test/posts/opening-hours/");
  await expect(suggestion).toHaveAttribute("href", /\/chulapa2\/test\/posts\/opening-hours\/$/);
  expect((await readContrast(suggestion)).text).toBeGreaterThanOrEqual(4.5);
});

test("keeps the 404 suggestion readable in both color modes", async ({ page }) => {
  // Bootstrap 6's warning text is below 4.5:1 on its surface, so the box uses body text (#24).
  await page.goto("test/dual/404.html");
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    const box = page.getByRole("status");
    await expect(box.getByRole("link")).toBeVisible();
    for (const target of [box.locator("p"), box.getByRole("link")]) {
      expect((await readContrast(target)).text, mode).toBeGreaterThanOrEqual(4.5);
    }
  }
});
