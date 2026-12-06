import { expect, test } from "@playwright/test";

// A rule that celestial_data used for its content images. Unlayered, it beat
// Bootstrap's layered utilities and resized the theme's own images (#134).
const siteRule = "img { max-width: 95%; height: auto; border-radius: 0; display: block; margin-left: auto; margin-right: auto; }";

const pages = {
  "test/headers/base-image/": ".chulapa-header-banner",
  "test/headers/hero-photo/": ".chulapa-hero-img",
  "test/headers/splash-photo/": ".chulapa-hero-img",
  "test/tags/": ".chulapa-cloud-img",
  "test/categories/": ".chulapa-cloud-img",
  "test/indexcategory/": ".chulapa-indexcard-img",
  "test/snippets/simplelist/": ".chulapa-simplelist-img",
  "test/snippets/gallery/": ".chulapa-masonry-img, .chulapa-carousel-img",
  "test/posts/opening-hours/": ".chulapa-related-img",
  "test/article/full/": ".chulapa-author .avatar-img",
  "test/search-fuse/test/search/?q=market": ".chulapa-search-img",
};

const boxes = (page, selector) => page.locator(selector).evaluateAll((images) => images.map((image) => {
  const { x, y, width, height } = image.getBoundingClientRect();
  return { box: [x, y, width, height].map(Math.round), radius: getComputedStyle(image).borderTopLeftRadius };
}));

for (const width of [390, 1280]) {
  test(`keeps theme images in their boxes when a site styles every img element at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [url, selector] of Object.entries(pages)) {
      await page.goto(url);
      // Search results render after the index loads.
      await page.locator(selector).first().waitFor();
      // Load lazy gallery images, so each box has its final size.
      await page.locator(selector).evaluateAll((images) => Promise.all(images.map((image) => {
        image.loading = "eager";
        return image.decode().catch(() => {});
      })));
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const before = await boxes(page, selector);
      expect(before.length, url).toBeGreaterThan(0);
      await page.addStyleTag({ content: siteRule });
      expect(await boxes(page, selector), url).toEqual(before);
    }
  });
}
