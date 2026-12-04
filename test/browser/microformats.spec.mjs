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

test("groups entries in collection and blog feeds without adding an undated date", async ({ page }) => {
  await page.goto("test/archive-notes/test/archive-undated/");
  const archive = page.locator("main.h-feed");
  await expect(archive.locator(".h-entry")).toHaveCount(3);
  const undated = archive.locator(".h-entry").filter({ hasText: "The full list of stalls" });
  await expect(undated.locator(".dt-published")).toHaveCount(0);
  await expect(archive.locator(":scope > .u-url")).toHaveAttribute("href", /\/test\/archive-undated\/$/);
  await page.goto("test/blog/");
  await expect(page.locator(".h-feed .h-entry")).toHaveCount(2);
});
