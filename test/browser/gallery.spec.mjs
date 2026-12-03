import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// External photos come from the Unsplash CDN. Serve a local fixture instead,
// so the tests run offline and the auto-width slides still have a size.
const photo = readFileSync(new URL("../_fixtures/gallery/javygo-mnItwT1ogBM-unsplash.jpg", import.meta.url));
test.beforeEach(async ({ page }) => {
  await page.route(/images\.unsplash\.com/, (route) => route.fulfill({ body: photo, contentType: "image/jpeg" }));
});

test("builds masonry galleries from external URLs and internal images", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/gallery/");
  const [external, internal] = await page.locator(".chulapa-masonry").all();
  await expect(external.locator("img")).toHaveCount(6);
  await expect(external.locator("img").first()).toHaveAttribute("src", /^https:\/\/images\.unsplash\.com\/photo-1458909760068/);
  await expect(external.locator("img").first()).toHaveAttribute("loading", "lazy");
  await expect(external.locator("img").first()).toHaveAttribute("alt", "");
  await expect(internal.locator('img[src*="pelayo-arbues"]')).toHaveAttribute("alt", "A view of Madrid");
  await expect(external).toHaveCSS("column-count", "3");

  // image_col groups the fixtures; index_sort and index_sort_asc order them by file name.
  const names = await internal.locator("img").evaluateAll((images) => images.map((image) => image.src.split("/").pop()));
  expect(names).toEqual([...names].sort());
  expect(names).toHaveLength(6);
  expect(names).toContain("pelayo-arbues-JtvlCing_GU-unsplash.jpg");

  await page.setViewportSize({ width: 390, height: 900 });
  await expect(external).toHaveCSS("column-count", "2");
});

test("builds carousels with Bootstrap's autoplay and a pause button", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/gallery/");
  const [external, internal] = await page.locator(".chulapa-carousel").all();
  await expect(external).toHaveAttribute("role", "region");
  await expect(external).toHaveAttribute("aria-roledescription", "carousel");
  await expect(external).toHaveAccessibleName("Images");
  await expect(internal).toHaveAccessibleName("Madrid gallery");
  await expect(internal.locator('img[src*="pelayo-arbues"]')).toHaveAttribute("alt", "A view of Madrid");
  await expect(external).toHaveAttribute("data-bs-interval", "5000");
  await expect(internal).toHaveAttribute("data-bs-interval", "4000");
  await expect(external.locator(".carousel-item")).toHaveCount(5);
  await expect(external.locator(".carousel-item").first()).toHaveAttribute("aria-label", "Image 1 of 5");

  // Controls and indicators follow the include parameters.
  await expect(external.getByRole("button", { name: "Previous image" })).toBeVisible();
  await expect(external.getByRole("button", { name: /^Show image/ })).toHaveCount(5);
  await expect(internal.getByRole("button", { name: /^Show image/ })).toHaveCount(0);

  // The slideshow plays on load and pauses from its button, as WCAG 2.2.2 requires.
  const toggle = external.locator(".carousel-control-play-pause");
  await expect(toggle).toHaveAttribute("aria-label", "Pause slideshow");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-label", "Play slideshow");
  await expect(toggle).toHaveClass(/\bpaused\b/);

  await external.getByRole("button", { name: "Show image 3" }).click();
  await expect(external.getByRole("button", { name: "Show image 3" })).toHaveClass(/\bactive\b/);
});
