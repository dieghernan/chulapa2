import { expect, test } from "@playwright/test";
import { readContrast } from "./contrast.mjs";

const landing = "test/article/landing/";
const cards = "test/snippets/indexcards/";
const background = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);

test("paints the landing page from the header to the footer in the hero's color", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`test/skins/towards/${landing}`);
    const main = page.locator("main");
    await expect(main).toHaveClass(/\bchulapa-landing\b/);
    // Without a photo, the hero is the landing surface, as in chulapa.
    expect(await background(page.locator(".chulapa-hero"))).toBe(await background(main));
    // The surface reaches the footer even when the content is short.
    const gap = await page.evaluate(() =>
      document.querySelector("body > footer, footer").getBoundingClientRect().top - document.querySelector("main").getBoundingClientRect().bottom);
    expect(Math.abs(gap)).toBeLessThan(1);
    // Text, links, code, metadata and the footer components stay readable.
    for (const target of [
      page.locator("main article p").first(),
      page.locator("main article p a").first(),
      page.locator("main article p code").first(),
      page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Articles" }),
      page.getByRole("list", { name: "Tags" }).getByRole("link").first(),
      page.getByRole("navigation", { name: "Related articles" }).getByRole("link").first(),
    ]) {
      expect((await readContrast(target)).text).toBeGreaterThanOrEqual(4.5);
    }
    const note = page.locator("main .callout-note");
    expect((await readContrast(note)).before).toBeGreaterThanOrEqual(4.5);
    // As in chulapa, tags are outlined in the text color.
    const tag = page.getByRole("list", { name: "Tags" }).getByRole("link").first();
    await expect(tag).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(tag).toHaveCSS("border-top-style", "solid");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

// The landing page's link hover color is its text color, so the previous and
// next titles take an underline on hover instead.
test("underlines the adjacent link titles on hover in landing pages", async ({ page }) => {
  await page.goto(`test/skins/towards/${landing}`);
  await page.locator("main").evaluate((main) => main.insertAdjacentHTML("beforeend", `
    <nav class="chulapa-post-nav" aria-label="Adjacent pages">
      <a class="btn-link text-decoration-none" href="#" rel="prev"><span class="text-truncate">Previous page</span></a>
    </nav>`));
  const title = page.locator(".chulapa-post-nav .text-truncate");
  await expect(title).toHaveCSS("text-decoration-line", "none");
  await page.locator('.chulapa-post-nav a[rel="prev"]').hover();
  await expect(title).toHaveCSS("text-decoration-line", "underline");
});

test("takes chulapa's landing page colors from the skin variables", async ({ page }) => {
  await page.goto(`test/tokens/${landing}`);
  await expect(page.locator("main")).toHaveCSS("background-color", "rgb(43, 29, 58)");
  await expect(page.locator("main article p").first()).toHaveCSS("color", "rgb(246, 233, 255)");
  // An explicit hero color sets the hero apart from the landing surface.
  await expect(page.locator(".chulapa-hero")).toHaveCSS("background-color", "rgb(22, 65, 73)");
});

test("keeps other layouts on the page surface", async ({ page }) => {
  await page.goto("test/article/full/");
  await expect(page.locator("main")).not.toHaveClass(/chulapa-landing/);
});

test("lists documents as chulapa's index cards", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(cards);
  const list = page.locator(".chulapa-indexcards > li");
  // cachedlimit caps the list; the newest posts come first.
  await expect(list).toHaveCount(4);
  const first = list.first();
  await expect(first.locator("h2 a")).toHaveText("What things cost at the market");
  await expect(first.locator("h2 a")).toHaveCSS("text-decoration-line", "none");
  await expect(first.locator("time")).toHaveText("20 Jun 2026");
  await expect(first.locator("time")).toHaveAttribute("datetime", /^2026-06-20/);
  // Categories first, then at most three tags, linked to the clouds.
  const newest = list.nth(3);
  await expect(newest.locator(".badge.theme-primary")).toHaveText(["100% local", "tags", "city walks"]);
  await expect(newest.locator(".badge.theme-secondary").last()).toHaveAttribute("href", /\/test\/categories\/#/);

  // A card without og_image or header_img has no image strip.
  await expect(first.locator(".chulapa-indexcard-image")).toHaveCount(0);
  // The image fills a strip at the start of the card on larger screens.
  const pictured = list.nth(1);
  const strip = await pictured.locator(".chulapa-indexcard-image").boundingBox();
  const card = await pictured.boundingBox();
  const image = await pictured.locator("img").boundingBox();
  expect(Math.round(strip.x)).toBe(Math.round(card.x + 1));
  expect(strip.width).toBeLessThan(card.width / 6);
  expect(Math.round(image.height)).toBe(Math.round(strip.height));
  expect((await readContrast(first.locator(".p-summary"))).text).toBeGreaterThanOrEqual(4.5);

  // On phones the strip sits on top of the card.
  await page.setViewportSize({ width: 390, height: 900 });
  const phoneStrip = await pictured.locator(".chulapa-indexcard-image").boundingBox();
  const phoneCard = await pictured.boundingBox();
  expect(Math.round(phoneStrip.width)).toBe(Math.round(phoneCard.width - 2));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("shows the update date of an updated post in its index card", async ({ page }) => {
  await page.goto(cards);
  const card = page.locator(".chulapa-indexcard").filter({ has: page.locator(".dt-updated") }).first();
  // The icon marks the date it stands beside; parsers still get the publication date.
  const updated = card.locator("time");
  await expect(updated).toHaveCount(1);
  const [shown, value, published] = await card.evaluate((element) => [
    element.querySelector(".dt-updated").textContent,
    element.querySelector(".dt-updated").dateTime,
    element.querySelector("data.dt-published").value,
  ]);
  expect(shown).toMatch(/^\d{2} [A-Z][a-z]{2} 2026$/);
  expect(Date.parse(value)).toBeGreaterThan(Date.parse(published));
  await expect(card.locator(".bi-arrow-clockwise + .visually-hidden")).toHaveText("updated");
});

test("leaves out the date of undated documents in index cards", async ({ page }) => {
  // Jekyll dates an undated document with the build time; the card shows none.
  await page.goto("test/archive-notes/test/snippets/indexcards-notes/");
  const cards = page.locator(".chulapa-indexcard");
  await expect(cards).toHaveCount(3);
  await expect(cards.filter({ hasText: "A map of the market stalls" }).locator("time")).toHaveText("2026-05-20");
  const undated = cards.filter({ hasText: "The full list of stalls" });
  await expect(undated.locator("time")).toHaveCount(0);
  // Its tags still fill the card footer.
  await expect(undated.locator(".card-footer .badge")).toHaveCount(2);
});
