import { expect, test } from "@playwright/test";

test("exposes the article and author microformats outside the site chrome", async ({ baseURL, page }) => {
  await page.goto("test/article/full/");
  const entry = page.locator("main.h-entry");
  await expect(entry.locator(".p-name").first()).toHaveText("A full article header");
  await expect(entry.locator(":scope > .u-url")).toHaveAttribute("href", baseURL + "test/article/full/");
  await expect(entry.locator(".e-content")).toContainText("The article starts here");
  await expect(entry.locator(".dt-published")).toHaveAttribute("value", /^2026-03-05T/);
  await expect(entry.locator(".dt-updated")).toHaveAttribute("value", /^2026-11-20T/);
  await expect(entry.locator(".p-author.h-card .p-name")).toHaveText("Guest Author");
  await expect(entry.locator(".p-author.h-card .u-email")).toHaveAttribute("href", "mailto:guest@example.com");
  await expect(entry.locator('.p-author.h-card a.u-url[aria-label="GitHub"]')).toHaveAttribute("href", "https://github.com/example");
  await expect(entry.locator('.p-author.h-card [rel~="me"]')).toHaveCount(0);

  await page.goto("./");
  await expect(page.locator('head link[rel="me"]')).toHaveAttribute("href", "https://github.com/dieghernan");
  await expect(page.locator('head link[rel="webmention"]')).toHaveCount(0);
});

test("groups collection entries without adding an undated date", async ({ page }) => {
  await page.goto("test/archive-notes/test/archive-undated/");
  const archive = page.locator("main.h-feed");
  await expect(archive.locator(".h-entry")).toHaveCount(3);
  const undated = archive.locator(".h-entry").filter({ hasText: "The full list of stalls" });
  await expect(undated.locator(".dt-published")).toHaveCount(0);
  await expect(archive.locator(":scope > .u-url")).toHaveAttribute("href", /\/test\/archive-undated\/$/);
});

test("exposes each blog page as a feed with its own URL and post authors", async ({ page, baseURL }) => {
  for (const path of ["test/blog/", "test/blog/page2/"]) {
    await page.goto(path);
    const feed = page.locator("main.h-feed");
    await expect(feed.locator(":scope > .u-url")).toHaveAttribute("href", baseURL + path);
    await expect(feed.locator("h1.p-name")).toHaveText("Blog");
    await expect(feed.locator(":scope > .p-author.h-card")).toHaveCount(1);
    await expect(feed.locator(".e-content")).toHaveCount(0);
    await expect(feed.locator(".h-entry")).toHaveCount(2);
    for (const entry of await feed.locator(".h-entry").all()) {
      await expect(entry.locator(".p-author.h-card")).toHaveCount(1);
      await expect(entry.locator(".p-name > a.u-url")).toHaveAttribute("href", /^http/);
      await expect(entry.locator(".dt-published")).toHaveCount(1);
    }
    await expect(feed.getByText("Latest posts from Madrid.")).toBeVisible();
  }
});

test("names the author of each listed entry (#144)", async ({ page }) => {
  for (const url of ["test/snippets/indexcards/", "test/snippets/simplelist/", "test/tags/"]) {
    await page.goto(url);
    const entries = page.locator(".h-entry:not(main)");
    expect(await entries.count(), url).toBeGreaterThan(1);
    // One hidden author per entry: the guest post's own, the site author elsewhere.
    const authors = await entries.evaluateAll((items) => items.map((item) => {
      const cards = item.querySelectorAll(".p-author.h-card");
      return [item.querySelector(".p-name a")?.textContent.trim(), cards.length, cards[0]?.querySelector(".p-name").textContent, cards[0]?.hidden];
    }));
    for (const [title, count, name, hidden] of authors) {
      expect([count, name, hidden], `${url} ${title}`).toEqual([1, title === "Lunch at San Miguel" ? "Guest Author" : "Fixture Author", true]);
    }
    expect(authors.some(([title]) => title === "Lunch at San Miguel"), url).toBe(true);
  }
});

test("indents the hidden page microformats without blank lines", async ({ request }) => {
  for (const url of ["test/snippets/indexcards/", "test/posts/san-miguel/"]) {
    const html = await (await request.get(url)).text();
    const hidden = html.slice(html.indexOf("<main"), html.indexOf("<header", html.indexOf("<main")));
    const lines = hidden.split("\n").slice(1, -1);
    expect(lines.length, url).toBeGreaterThan(1);
    // Every hidden element starts at the main element's child indent; no line is blank.
    for (const line of lines) expect(line, url).toMatch(/^ {6}<(a|img|data|span) |^ {8}<|^ {6}<\/span>$/);
  }
});

test("gives hidden photos their alternative text without downloading them", async ({ baseURL, page }) => {
  const images = [];
  page.on("request", (request) => { if (request.resourceType() === "image") images.push(request.url()); });
  await page.goto("test/metadata/preferred/");
  const featured = page.locator("main.h-entry > .u-photo.u-featured");
  await expect(featured).toHaveJSProperty("tagName", "IMG");
  await expect(featured).toHaveAttribute("src", baseURL + "test/assets/img/kitchen-sink/harbor.webp");
  await expect(featured).toHaveAttribute("alt", 'An evening at the "market"');
  await expect(featured).toBeHidden();
  await page.waitForLoadState("load");
  expect(images.filter((url) => url.endsWith("/harbor.webp"))).toEqual([]);

  // Without alternative text, the photo stays a data element.
  await page.goto("test/posts/market-guide/");
  await expect(featured).toHaveJSProperty("tagName", "DATA");
  await expect(featured).toHaveAttribute("value", baseURL + "test/_fixtures/bas-van-der-linden-m9GyQa8Ylmo-unsplash.jpg");

  await page.goto("test/snippets/indexcards/");
  const avatars = page.locator(".p-author.h-card .u-photo");
  expect(await avatars.count()).toBeGreaterThan(0);
  expect(await avatars.evaluateAll((items) => items.every((item) => item.tagName === "DATA" && item.value))).toBe(true);
});
