import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// External photos come from the Unsplash CDN. Serve a local fixture instead,
// so the tests run offline and the auto-width slides still have a size.
const photo = readFileSync(new URL("../_fixtures/gallery/javygo-mnItwT1ogBM-unsplash.jpg", import.meta.url));
const photoSwipeVersion = "5.4.4";
const photoSwipeCdn = `https://cdn.jsdelivr.net/npm/photoswipe@${photoSwipeVersion}/dist/`;
const photoSwipeAssets = new Map([
  [`${photoSwipeCdn}photoswipe.esm.min.js`, {
    body: readFileSync(new URL("../../node_modules/photoswipe/dist/photoswipe.esm.min.js", import.meta.url)),
    contentType: "text/javascript",
  }],
  [`${photoSwipeCdn}photoswipe.css`, {
    body: readFileSync(new URL("../../node_modules/photoswipe/dist/photoswipe.css", import.meta.url)),
    contentType: "text/css",
  }],
]);

async function stubPhotoSwipe(page) {
  await page.route(`${photoSwipeCdn}**`, (route) => {
    const asset = photoSwipeAssets.get(route.request().url());
    if (!asset) return route.abort();
    return route.fulfill({
      body: asset.body,
      contentType: asset.contentType,
      headers: { "access-control-allow-origin": "*" },
    });
  });
}

test.beforeEach(async ({ page }) => {
  await page.route(/images\.unsplash\.com/, (route) => route.fulfill({ body: photo, contentType: "image/jpeg" }));
});

test("builds masonry galleries from external URLs and internal images", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/gallery/");
  const [external, internal] = await page.locator(".chulapa-masonry").all();
  await expect(external.locator("img")).toHaveCount(6);
  await expect(external.locator("img").first()).toHaveAttribute("src", /^https:\/\/images\.unsplash\.com\/photo-1458909760068/);
  // The first six images load with the page.
  for (const gallery of [external, internal]) await expect(gallery.locator("img[loading]")).toHaveCount(0);
  await expect(external.locator("img").first()).toHaveAttribute("alt", "");
  await expect(internal.locator('img[src*="pelayo-arbues"]')).toHaveAttribute("alt", "A view of Madrid");
  await expect(external).toHaveCSS("column-count", "3");
  await expect(page.locator('.chulapa-carousel-img[loading="lazy"]')).toHaveCount(0);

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
  await expect(internal).toHaveAttribute("data-bs-interval", "60000");
  await expect(external).toHaveAttribute("data-bs-autoplay", "true");
  await expect(internal).toHaveAttribute("data-bs-autoplay", "true");
  await expect(external.locator(".carousel-item")).toHaveCount(5);
  await expect(external.locator(".carousel-item").first()).toHaveAttribute("aria-label", "Image 1 of 5");

  // Controls and indicators follow the include parameters.
  await expect(external.getByRole("button", { name: "Previous image" })).toBeVisible();
  await expect(external.getByRole("button", { name: /^Show image/ })).toHaveCount(5);
  await expect(internal.getByRole("button", { name: /^Show image/ })).toHaveCount(6);

  // The slideshow plays on load and pauses from its button, as WCAG 2.2.2 requires.
  const toggle = external.locator(".carousel-control-play-pause");
  await expect(toggle).toHaveAttribute("aria-label", "Pause slideshow");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-label", "Play slideshow");
  await expect(toggle).toHaveClass(/\bpaused\b/);

  await external.getByRole("button", { name: "Show image 3" }).click();
  await expect(external.getByRole("button", { name: "Show image 3" })).toHaveClass(/\bactive\b/);
});

test("opens opt-in masonry images with keyboard and restores focus", async ({ page }) => {
  await stubPhotoSwipe(page);
  const photoSwipeRequests = [];
  page.on("request", (request) => {
    if (request.url().startsWith(photoSwipeCdn)) photoSwipeRequests.push(request.url());
  });

  await page.goto("test/snippets/gallery/");
  await expect(page.locator('script[src$="/assets/js/chulapa_photoswipe.js"]')).toHaveCount(1);
  const [external, internal] = await page.locator(".chulapa-masonry").all();
  await expect(external).not.toHaveAttribute("data-photoswipe-gallery", "masonry");
  await expect(external.locator("a.chulapa-photoswipe-item")).toHaveCount(0);
  await expect(internal).toHaveAttribute("data-photoswipe-gallery", "masonry");
  await expect(internal.locator("a.chulapa-photoswipe-item")).toHaveCount(6);
  expect(photoSwipeRequests).toEqual([]);

  const trigger = internal.locator('a.chulapa-photoswipe-item:has(img[src*="pelayo-arbues"])');
  await trigger.focus();
  await page.keyboard.press("Enter");

  const viewer = page.getByRole("dialog", { name: "Image gallery" });
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveClass(/pswp--open/);
  await expect(viewer).toHaveAttribute("aria-modal", "true");
  await expect(viewer.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')).toHaveAttribute("alt", "A view of Madrid");
  await expect.poll(() => viewer.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)').evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains("pswp"))).toBe(true);
  await expect(viewer.locator(".pswp__counter")).toHaveText("6 / 6");
  await expect.poll(() => photoSwipeRequests.length).toBe(2);
  expect(photoSwipeRequests).toContain(`${photoSwipeCdn}photoswipe.esm.min.js`);
  expect(photoSwipeRequests).toContain(`${photoSwipeCdn}photoswipe.css`);

  // The description shows below the image, once for screen readers.
  const caption = viewer.locator(".pswp__caption");
  await expect(caption).toBeVisible();
  await expect(caption).toHaveText("A view of Madrid");
  await expect(caption).toHaveAttribute("aria-hidden", "true");
  const currentImage = viewer.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)');
  await expect.poll(async () => (await caption.boundingBox()).y - (await currentImage.boundingBox()).y - (await currentImage.boundingBox()).height).toBeGreaterThanOrEqual(-1);

  await page.keyboard.press("ArrowLeft");
  await expect(viewer.locator(".pswp__counter")).toHaveText("5 / 6");
  // A decorative image has no caption.
  await expect(caption).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await expect(caption).toHaveText("A view of Madrid");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator(".pswp__counter")).toHaveText("1 / 6");
  await expect(caption).toHaveText("A nighttime view of Madrid");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("opens opt-in carousel images without changing its active slide", async ({ page }) => {
  await stubPhotoSwipe(page);
  await page.goto("test/snippets/gallery/");
  const [external, internal] = await page.locator(".chulapa-carousel").all();
  await expect(external).not.toHaveAttribute("data-photoswipe-gallery", "carousel");
  await expect(external.locator("a.chulapa-photoswipe-item")).toHaveCount(0);
  await expect(internal).toHaveAttribute("data-photoswipe-gallery", "carousel");

  const trigger = internal.locator(".carousel-item.active a.chulapa-photoswipe-item");
  const triggerSlide = trigger.locator("xpath=..");
  const toggle = internal.locator(".carousel-control-play-pause");
  const activeSlide = internal.locator(".carousel-item.active");
  const activeLabel = await activeSlide.getAttribute("aria-label");
  await expect(toggle).toHaveAttribute("aria-label", "Pause slideshow");
  await expect(trigger.locator("img")).toHaveAttribute("alt", "A nighttime view of Madrid");
  await trigger.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Image gallery" });
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveClass(/pswp--open/);
  await expect(viewer.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')).toHaveAttribute("alt", "A nighttime view of Madrid");

  await internal.getByRole("button", { name: "Show image 2" }).click({ force: true });
  await expect(activeSlide).toHaveAttribute("aria-label", activeLabel);
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(triggerSlide).toHaveClass(/\bactive\b/);
  await expect(toggle).toHaveAttribute("aria-label", "Pause slideshow");
});

// #265: Bootstrap 6's carousel does not report a slide when its scroll
// position already matches the requested slide. Closing the viewer must not
// wait for that event, or every gallery on the page stops opening.
test("keeps every gallery usable when the carousel reports no slide (#265)", async ({ page }) => {
  await stubPhotoSwipe(page);
  // Close at once, as the zero-interval test does.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("test/snippets/gallery/");
  const carousel = page.locator('.chulapa-carousel[data-photoswipe-gallery="carousel"]').first();
  await carousel.locator(".carousel-item.active a.chulapa-photoswipe-item")
    .evaluate((link) => { link.dataset.opened = ""; });
  const trigger = carousel.locator("a.chulapa-photoswipe-item[data-opened]");
  await trigger.click();
  const viewer = page.getByRole("dialog", { name: "Image gallery" });
  const close = viewer.getByRole("button", { name: "Close", exact: true });
  await expect(viewer).toHaveClass(/pswp--ui-visible/);
  // Stand in for the carousel's lagging active state: the slide stays in
  // view, so asking for it again reports nothing.
  await trigger.evaluate((link) => link.closest(".carousel-item").classList.remove("active"));
  await close.click();
  await expect(viewer).toHaveCount(0);
  await expect(trigger).toBeFocused();

  const masonry = page.locator('.chulapa-masonry[data-photoswipe-gallery="masonry"]').first();
  await masonry.locator("a.chulapa-photoswipe-item").first().click();
  await expect(viewer).toHaveClass(/pswp--ui-visible/);
  await close.click();
  await expect(viewer).toHaveCount(0);
});

test("keeps a zero-interval carousel manual after closing PhotoSwipe", async ({ page }) => {
  await stubPhotoSwipe(page);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("test/snippets/gallery/");
  const carousel = page.getByRole("region", { name: "Manual gallery" });
  const active = carousel.locator(".carousel-item.active");
  await expect(carousel).toHaveAttribute("data-bs-autoplay", "false");
  await expect(carousel.locator(".carousel-control-play-pause")).toHaveCount(0);
  await expect(active).toHaveAttribute("aria-label", "Image 1 of 3");

  await active.locator(".chulapa-photoswipe-item").click();
  const viewer = page.getByRole("dialog", { name: "Image gallery" });
  await expect(viewer).toBeFocused();
  await viewer.getByRole("button", { name: "Close", exact: true }).click();
  await expect(viewer).toHaveCount(0);
  await expect(carousel).not.toHaveClass(/\bcarousel-playing\b/);
  await expect(active).toHaveAttribute("aria-label", "Image 1 of 3");
  await carousel.evaluate((element) => {
    element.addEventListener("slide.bs.carousel", (event) => {
      element.dataset.requestedSlide = String(event.to);
    }, { once: true });
  });
  await carousel.getByRole("button", { name: "Show image 2" }).click();
  await expect(carousel).toHaveAttribute("data-requested-slide", "1");
});

test("centers the first image and steps through every image (#131)", async ({ browserName, page }) => {
  test.skip(browserName !== "chromium", "Bootstrap can keep the previous image active in Firefox and WebKit (#24)");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/gallery/");
  const carousel = page.getByRole("region", { name: "Manual gallery" });
  const offset = (index) => carousel.evaluate((element, index) => {
    const viewport = element.querySelector(".carousel-inner").getBoundingClientRect();
    const item = element.querySelectorAll(".carousel-item")[index].getBoundingClientRect();
    return Math.abs(item.left + item.width / 2 - viewport.left - viewport.width / 2);
  }, index);
  // The first image is narrow, so without padded ends
  // Bootstrap took it for the second one and "next" skipped an image.
  await carousel.scrollIntoViewIfNeeded();
  await expect.poll(() => offset(0)).toBeLessThan(2);

  const active = carousel.locator(".carousel-item.active");
  for (const label of ["Image 2 of 3", "Image 3 of 3"]) {
    await carousel.getByRole("button", { name: "Next image" }).click();
    await expect(active).toHaveAttribute("aria-label", label);
  }
  await expect.poll(() => offset(2)).toBeLessThan(2);
  for (const label of ["Image 2 of 3", "Image 1 of 3"]) {
    await carousel.getByRole("button", { name: "Previous image" }).click();
    await expect(active).toHaveAttribute("aria-label", label);
  }
});

test("keeps opted-in images linked without JavaScript and omits the viewer on other pages", async ({ browser, page }) => {
  await page.goto("test/article/es/");
  await expect(page.locator('script[src$="/assets/js/chulapa_photoswipe.js"]')).toHaveCount(0);

  const currentUrl = new URL(page.url());
  const basePath = currentUrl.pathname.slice(0, currentUrl.pathname.indexOf("/test/") + 1);
  const baseURL = new URL(basePath || "/", currentUrl.origin);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const noScriptPage = await context.newPage();
  await noScriptPage.goto(new URL("test/snippets/gallery/", baseURL).toString());
  const imageLink = noScriptPage.locator(".chulapa-masonry").nth(1).locator("a.chulapa-photoswipe-item").first();
  const imageUrl = await imageLink.getAttribute("href");
  await expect(imageUrl).toMatch(/^https?:\/\//);
  await imageLink.click();
  await expect(noScriptPage).toHaveURL(imageUrl);
  await context.close();
});

test("enables PhotoSwipe in the Chulapa skin sink", async ({ page }) => {
  await page.goto("test/article/sink/");
  await expect(page.locator('.chulapa-masonry[data-photoswipe-gallery="masonry"]')).toHaveCount(1);
  await expect(page.locator('.chulapa-carousel[data-photoswipe-gallery="carousel"]')).toHaveCount(1);
  await expect(page.locator('script[src$="/assets/js/chulapa_photoswipe.js"]')).toHaveCount(1);
  await expect(page.locator('.chulapa-masonry[data-photoswipe-gallery="masonry"] img[alt="Illustrated dunes"]')).toHaveCount(1);
  await expect(page.locator('.chulapa-carousel[data-photoswipe-gallery="carousel"] img[alt="Illustrated dunes"]')).toHaveCount(1);
});

test("gives repeated carousels their own ids and controls", async ({ page }) => {
  await page.goto("test/snippets/gallery/");
  const [first, second] = await page.getByRole("region", { name: "Repeated gallery" }).all();
  const html = await page.evaluate(async () => (await fetch(location.href)).text());
  const served = [...html.matchAll(/id="(chulapa-carousel-\d+)"/g)].map((match) => match[1]);
  // The server repeats the id; the script makes each one unique.
  expect(new Set(served).size).toBeLessThan(served.length);
  const ids = await page.locator(".chulapa-carousel").evaluateAll((carousels) => carousels.map((carousel) => carousel.id));
  expect(new Set(ids).size).toBe(ids.length);

  for (const carousel of [first, second]) {
    const id = await carousel.getAttribute("id");
    const targets = await carousel.locator("[data-bs-target]").evaluateAll((controls) => controls.map((control) => control.dataset.bsTarget));
    expect(targets.length).toBeGreaterThan(0);
    expect(new Set(targets)).toEqual(new Set([`#${id}`]));
  }

  // Each control asks only its own carousel to slide.
  for (const carousel of [first, second]) {
    await carousel.evaluate((element) => {
      element.dataset.requestedSlides = "";
      element.addEventListener("slide.bs.carousel", (event) => {
        element.dataset.requestedSlides += String(event.to);
      });
    });
  }
  await second.getByRole("button", { name: "Next image" }).click();
  await expect(second).toHaveAttribute("data-requested-slides", "1");
  await first.getByRole("button", { name: "Show image 3" }).click();
  await expect(first).toHaveAttribute("data-requested-slides", "2");
  await expect(second).toHaveAttribute("data-requested-slides", "1");
});

test("opens a single marked image on its own with the page's labels", async ({ page }) => {
  await stubPhotoSwipe(page);
  await page.goto("test/snippets/photoswipe-image/");
  await expect(page.locator('script[src$="/assets/js/chulapa_photoswipe.js"]')).toHaveCount(1);

  // A caption paragraph keeps the figure around the marked link.
  const figure = page.locator("figure.chulapa-figure:has(a[data-photoswipe])");
  await expect(figure).toHaveCount(1);
  await expect(figure.locator("figcaption.caption")).toHaveText("The rooftops from the Círculo de Bellas Artes.");

  const trigger = figure.locator("a[data-photoswipe]");
  await trigger.focus();
  await page.keyboard.press("Enter");
  // A single image's viewer has its own name; the other labels match the galleries'.
  const viewer = page.getByRole("dialog", { name: "Visor de imágenes" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Cerrar" })).toBeVisible();
  // One image: no counter steps and no arrows.
  await expect(viewer.locator(".pswp__counter")).toHaveText("1 / 1");
  await expect(viewer.locator(".pswp__button--arrow--next")).toBeHidden();
  await expect(viewer.locator(".pswp__caption")).toHaveText("Rooftops of Madrid");
  // PhotoSwipe takes keys once its opening animation moves focus to it.
  await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains("pswp"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(trigger).toBeFocused();

  // Without a caption paragraph the link stays in its paragraph.
  const plain = page.locator('p > a[data-photoswipe]:has(img[alt="A nighttime view of Madrid"])');
  await plain.click();
  await expect(viewer.locator(".pswp__caption")).toHaveText("A nighttime view of Madrid");
  await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains("pswp"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);

  // A decorative image shows no caption, and its link takes a numbered name.
  const decorative = page.locator('a[data-photoswipe]:has(img[alt=""])');
  await expect(decorative).toHaveAccessibleName("Abrir la imagen 3");
  await expect(page.locator('a[data-photoswipe]:has(img[alt="Rooftops of Madrid"])')).not.toHaveAttribute("aria-label");
  await decorative.click();
  await expect(viewer).toBeVisible();
  await expect(viewer.locator(".pswp__caption")).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains("pswp"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);

  // An unmarked linked image stays an ordinary link.
  const unmarked = page.locator('a:has(img[alt="A plain linked image"])');
  const href = await unmarked.getAttribute("href");
  await unmarked.click();
  await expect(page).toHaveURL(new URL(href, page.url()).toString());
});

test("shows lighter previews and zooms to the original's size", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await stubPhotoSwipe(page);
  await page.goto("test/snippets/gallery/");
  const masonry = page.locator(".chulapa-masonry").last();
  const carousel = page.getByRole("region", { name: "Preview gallery" });
  const current = page.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)');
  for (const gallery of [masonry, carousel]) {
    const trigger = gallery.locator("a.chulapa-photoswipe-item").first();
    await expect(trigger).toHaveAttribute("href", /juan-gomez/);
    await expect(trigger.locator("img")).toHaveAttribute("src", /pelayo-arbues/);
    await trigger.click();
    await expect(current).toHaveAttribute("src", /juan-gomez/);
    await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains("pswp"))).toBe(true);
    // The zoom goes three times past the fitted height, up to the image's own
    // size: 1779 px in the preview, more in the original.
    await expect.poll(async () => (await current.boundingBox())?.height).toBeCloseTo(720, -1);
    await page.locator(".pswp__button--zoom").click();
    await expect.poll(async () => (await current.boundingBox())?.height).toBeGreaterThan(1900);
    await page.keyboard.press("Escape");
    await expect(page.locator(".pswp")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  // An image without a preview shows the original.
  await expect(carousel.locator("img").last()).toHaveAttribute("src", /bas-van-der-linden/);
});

test("keeps only the carousel images after the first lazy, or all of them to save data", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("test/snippets/gallery/");
  for (const carousel of await page.locator(".chulapa-carousel").all()) {
    const loading = await carousel.locator("img").evaluateAll((images) => images.map((image) => image.getAttribute("loading")));
    expect(loading.length).toBeGreaterThan(1);
    expect(loading).toEqual(loading.map((_, index) => index === 0 ? null : "lazy"));
  }
});

test("keeps distant masonry previews lazy until the reader scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("test/snippets/masonry/");
  await expect(page.locator('script[src$="/gallery-images.js"]')).toHaveCount(0);
  const images = page.locator(".chulapa-masonry").first().locator("img");
  await expect(images).toHaveCount(150);
  await expect(images.nth(5)).not.toHaveAttribute("loading");
  await expect(images.nth(6)).toHaveAttribute("loading", "lazy");
  const last = images.last();
  await expect(last).toHaveAttribute("width", "120");
  await expect(last).toHaveAttribute("height", "80");
  await expect(page.locator(".chulapa-masonry > img")).toHaveAttribute("height", "300");
  const url = await last.getAttribute("src");
  const box = await last.boundingBox();
  expect(box.height).toBeCloseTo(box.width * 2 / 3, 0);
  await expect(last).toHaveJSProperty("complete", false);
  const request = page.waitForRequest(url);
  await last.scrollIntoViewIfNeeded();
  await request;
  await expect(last).toHaveJSProperty("naturalWidth", 120);
});

test("requests the distant carousel images only after the page loads", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requested = new Set();
  await page.route(/\/chulapa2\/slides\//, async (route) => {
    requested.add(route.request().url());
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({ body: photo, contentType: "image/jpeg" });
  });
  // Turn one carousel into a long one, before the page reads it.
  await page.route("**/test/snippets/gallery/", async (route) => {
    const response = await route.fetch();
    const slides = Array.from({ length: 30 }, (_, index) => `<div class="carousel-item${index ? "" : " active"}"><img class="chulapa-carousel-img" src="/chulapa2/slides/${index}.jpg" alt=""${index ? ' loading="lazy"' : ""}></div>`).join("");
    const body = (await response.text()).replace(/<main[^>]*>/, (main) => `${main}<div class="carousel carousel-auto carousel-center contains-inline chulapa-carousel" id="long" data-bs-autoplay="false"><div class="carousel-inner">${slides}</div><button type="button" data-bs-target="#long" data-bs-slide-to="29">Last slide</button></div>`);
    await route.fulfill({ response, body });
  });
  // Hold the load event with an image of the page's own.
  let finish;
  const pending = new Promise((resolve) => { finish = resolve; });
  await page.route("**/slow.png", async (route) => { await pending; await route.abort(); });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const image = new Image();
    image.src = "slow.png";
    document.body.append(image);
  }));
  await page.goto("test/snippets/gallery/", { waitUntil: "domcontentloaded" });
  await expect.poll(() => requested.size).toBeGreaterThan(1);
  await page.waitForTimeout(1000);
  expect(requested.size).toBeLessThan(20);
  finish();
  await expect.poll(() => requested.size).toBe(30);

  // The images that arrive later do not move the one shown.
  await page.getByRole("button", { name: "Last slide" }).click();
  const offset = () => page.locator("#long").evaluate((carousel) => {
    const row = carousel.querySelector(".carousel-inner").getBoundingClientRect();
    const image = [...carousel.querySelectorAll("img")].at(-1);
    const box = image.getBoundingClientRect();
    return image.naturalWidth ? Math.abs(box.left + box.width / 2 - row.left - row.width / 2) : 9999;
  });
  await expect.poll(offset, { timeout: 15000 }).toBeLessThan(3);
});

test("keeps carousel indicator centers at least 24 pixels apart on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("test/snippets/gallery/");
  const indicators = page.locator(".chulapa-carousel .carousel-indicators").first();
  const centers = await indicators.locator("button").evaluateAll((buttons) => buttons.map((button) => {
    const { x, y, width, height } = button.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  }));
  expect(centers).toHaveLength(5);
  for (const [i, point] of centers.entries()) {
    expect(point.x).toBeGreaterThanOrEqual(12);
    expect(point.x).toBeLessThanOrEqual(308);
    for (const other of centers.slice(i + 1)) {
      expect(Math.hypot(point.x - other.x, point.y - other.y)).toBeGreaterThanOrEqual(24);
    }
  }
});
