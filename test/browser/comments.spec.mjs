import { expect, test } from "@playwright/test";

const loader = "https://disfora.com/public/disfora.js";
const loaderSelector = `script[src="${loader}"]`;

test("renders a site-owned custom widget only where comments are enabled", async ({ page }) => {
  await page.goto("test/comments/custom/enabled/");
  const widget = page.locator("main > #chulapa-comments #custom-comment-fixture");
  await expect(widget).toHaveText("Custom comments on Comments fixture.");
  await expect(widget).toHaveAttribute("data-language", "es");
  await expect(widget).toHaveAttribute("data-ready", "true");

  await page.goto("test/comments/custom/disabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
  await page.goto("test/comments/custom-empty/enabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
});

test("loads Disfora once on enabled pages and lets it read the page language", async ({ page, baseURL }) => {
  const requests = [];
  await page.route(loader, route => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto("test/comments/disfora/enabled/");
  const script = page.locator(loaderSelector);
  const widget = page.locator("#chulapa-comments [data-disfora-comments]");
  await expect(widget).toHaveAttribute("data-page-url", new URL("test/comments/disfora/enabled/", baseURL).href);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(script).toHaveCount(1);
  await expect(script).toHaveAttribute("async", "");
  await expect(script).toHaveAttribute("data-floating-button", "false");
  expect(await script.getAttribute("data-lang")).toBeNull();
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveCount(0);
  expect(requests).toEqual([loader]);

  await page.goto("test/comments/disfora/disabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
  await expect(script).toHaveCount(0);
  expect(requests).toEqual([loader]);
});

test("renders Disfora options, preserves an explicit thread and verifies the homepage", async ({ page, baseURL, request }) => {
  await page.route(loader, route => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto("test/comments/disfora-options/enabled/");
  const script = page.locator(loaderSelector);
  await expect(page.locator("#chulapa-comments #disfora-widget")).toHaveCount(1);
  await expect(script).toHaveAttribute("data-floating-button", "true");
  await expect(script).toHaveAttribute("data-position", "bottom-left");
  await expect(script).toHaveAttribute("data-lang", "en");
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveCount(0);

  await page.goto("test/comments/disfora-options/pinned/");
  await expect(page.locator("[data-disfora-comments]")).toHaveAttribute(
    "data-page-url", new URL("test/comments/disfora-options/original/?topic=one&view=all", baseURL).href
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://example.com/seo/");
  await expect(page.locator("#disfora-widget")).toHaveCount(0);

  const home = await request.get("test/comments/disfora-options/");
  expect((await home.text()).split("\n")).toContain(
    '    <meta name="disfora-site-verification" content="verify&quot;&amp;fixture">'
  );
  await page.goto("test/comments/disfora-options/");
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveAttribute("content", 'verify"&fixture');
  await expect(script).toHaveCount(0);
});
