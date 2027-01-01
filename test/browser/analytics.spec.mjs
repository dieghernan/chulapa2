import { expect, test } from "@playwright/test";

const googleTag = 'head script[src*="googletagmanager.com"]';
const goatCounter = 'head script[src*="gc.zgo.at"]';

test.beforeEach(async ({ page }) => {
  // Verify the integration without sending visits to either service.
  await page.route("https://www.googletagmanager.com/**", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.route("https://gc.zgo.at/**", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
});

test("loads no trackers on an unconfigured site", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(googleTag)).toHaveCount(0);
  await expect(page.locator(goatCounter)).toHaveCount(0);
});

test("initializes GA4 and leaves GoatCounter off in development", async ({ page }) => {
  const source = await (await page.request.get("test/analytics-ga4/")).text();
  expect(source).not.toMatch(/<script[^>]*googletagmanager/);

  // The script waits for the page, and the queue keeps the visit until then.
  let finish;
  const pending = new Promise((resolve) => { finish = resolve; });
  await page.route("**/slow.png", async (route) => { await pending; await route.abort(); });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const image = new Image();
    image.src = "slow.png";
    document.body.append(image);
  }));
  await page.goto("test/analytics-ga4/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await expect(page.locator(googleTag)).toHaveCount(0);
  finish();
  await expect(page.locator(googleTag)).toHaveAttribute("src", "https://www.googletagmanager.com/gtag/js?id=G-FIXTURE123");
  expect(await page.evaluate(() => Array.from(window.dataLayer.at(-1)))).toEqual(["config", "G-FIXTURE123"]);
  await expect(page.locator(goatCounter)).toHaveCount(0);
});

test("uses a self-hosted GoatCounter endpoint in production and ignores Universal Analytics", async ({ page }) => {
  const source = await (await page.request.get("test/analytics-goatcounter/")).text();
  expect(source).not.toMatch(/<script[^>]*gc\.zgo\.at/);
  await page.goto("test/analytics-goatcounter/");
  await expect(page.locator(goatCounter)).toHaveAttribute("data-goatcounter", "https://stats.example.org/count");
  await expect(page.locator(googleTag)).toHaveCount(0);
  await expect(page.locator('head script[src*="google-analytics.com"]')).toHaveCount(0);
});
