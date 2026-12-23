import { expect, test } from "@playwright/test";

const small = "juan-gomez-small.webp";
const original = "juan-gomez-XO3v5IAeAR4-unsplash.jpg";
const market = "bas-van-der-linden-m9GyQa8Ylmo-unsplash.jpg";
const file = (image) => image.evaluate((img) => img.currentSrc.split("/").pop());
const photo = (page) => page.locator(".chulapa-hero-img");

for (const [width, expected] of [[390, small], [1280, original]]) {
  test(`loads one copy of a header photo with image_small at ${width}px`, async ({ page }) => {
    const requested = [];
    page.on("request", (request) => requested.push(request.url().split("/").pop()));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/headers/small-image/");
    await expect.poll(() => photo(page).evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await file(photo(page))).toBe(expected);
    expect(requested.filter((name) => name === small || name === original)).toEqual([expected]);
    // The copy keeps the photo's box and leaves the sharing metadata alone.
    const [image, header] = await Promise.all([photo(page).boundingBox(), page.locator(".chulapa-hero").boundingBox()]);
    expect(image).toEqual(header);
    await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`${original}$`));
  });
}

test("keeps the header photo when image_small is a copy of another sharing image", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/headers/small-sharing-image/");
  await expect.poll(() => photo(page).evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await file(photo(page))).toBe(market);
  await expect(page.locator(".chulapa-hero picture")).toHaveCount(0);
});

test("shows image_small in the listings and keeps the original in the markup", async ({ page }) => {
  for (const [url, selector] of [
    ["test/snippets/indexcards/", ".chulapa-indexcard-img"],
    ["test/snippets/simplelist/", ".chulapa-simplelist-img"],
    ["test/tags/", ".chulapa-cloud-img"],
  ]) {
    await page.goto(url);
    const cover = page.locator(`picture > ${selector}`).first();
    await cover.scrollIntoViewIfNeeded();
    await expect(cover, url).toHaveAttribute("src", new RegExp(`${original}$`));
    await expect.poll(() => file(cover), url).toBe(small);
    // Documents without a lighter copy keep a plain image.
    await expect(page.locator(`:not(picture) > ${selector}`).first(), url).toBeAttached();
  }
});
