import { expect, test } from "@playwright/test";

const fontSize = (locator) => locator.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));

test("sizes the tag buttons by use and links each one to its section", async ({ page }) => {
  await page.goto("test/tags/");
  const cloud = page.getByRole("navigation", { name: "Tags" });
  const buttons = cloud.getByRole("link");
  await expect(buttons).toHaveText([
    "food5", "madrid5", "markets4", "100% local1", "tags1", "city walks1", "neighbourhoods1", "city-walks1",
  ]);
  expect(await fontSize(buttons.first())).toBeGreaterThan(await fontSize(buttons.last()));
  await expect(buttons.first().locator(".bi-tag-fill")).toBeAttached();

  // Every button reaches a section with the same label and count.
  for (const button of await buttons.all()) {
    const target = decodeURIComponent((await button.getAttribute("href")).slice(1));
    const section = page.locator(`section[id="${target}"]`);
    await expect(section).toHaveCount(1);
    await expect(section.getByRole("heading", { level: 2 })).toContainText((await button.textContent()).trim().replace(/\d+$/, ""));
  }
  await expect(page.getByRole("link", { name: "Back to the tags" }).first()).toHaveAttribute("href", "#tags");
});

test("lists each label's documents newest first", async ({ page }) => {
  await page.goto("test/tags/");
  const food = page.locator('section[id="food"]');
  await expect(food.locator("h3")).toHaveText([
    "What things cost at the market", "Taxis after dinner", "Tapas near the markets",
    "Market opening hours", "A guide to Madrid’s covered markets",
  ]);
  await expect(food.locator("time").first()).toHaveAttribute("datetime", /^2026-06-20T/);
  await expect(food.getByText("< 1’")).toHaveCount(5);
  // A single collection shows no collection badge.
  await expect(food.locator(".badge.border")).toHaveCount(0);

  // The thumbnail repeats the title link, so it is hidden from assistive technology.
  const thumbnail = food.locator(".chulapa-cloud-entry > a").first();
  await expect(thumbnail).toHaveAttribute("aria-hidden", "true");
  await expect(thumbnail).toHaveAttribute("tabindex", "-1");
  await expect(thumbnail.locator("img")).toHaveAttribute("alt", "");

  // show_date: false hides the date.
  const lavapies = page.locator('section[id="neighbourhoods"] .chulapa-cloud-entry');
  await expect(lavapies.locator("time")).toHaveCount(0);
});

test("keeps chulapa's fragments, including the older hyphenated ones", async ({ page }) => {
  await page.goto("test/tags/");
  await expect(page.locator('section[id="100%25%20local"]')).toHaveCount(1);
  // A label equal to the field name gets a leading %, encoded once more in the link.
  await expect(page.locator('section[id="%tags"]')).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Tags" }).getByRole("link", { name: /^tags/ })).toHaveAttribute("href", "#%25tags");
  // Older links replaced spaces with hyphens. They still work where unique.
  await expect(page.locator('[id="100%-local"]')).toHaveCount(1);
  await expect(page.locator('[id="city-walks"]')).toHaveCount(1);

  // The article badges reach their sections.
  await page.goto("test/posts/plaza-mayor/");
  await page.getByRole("list", { name: "Tags" }).getByRole("link", { name: "100% local" }).click();
  await expect(page).toHaveURL(/\/test\/tags\/#100%2525%2520local$/);
  await expect(page.locator('section[id="100%25%20local"]')).toBeInViewport();
});

test("builds the category cloud over every collection", async ({ page }) => {
  await page.goto("test/categories/");
  const buttons = page.getByRole("navigation", { name: "Categories" }).getByRole("link");
  await expect(buttons.first()).toHaveText("test8");
  await expect(buttons.first().locator(".bi-folder2-open")).toBeAttached();
  await expect(buttons.first()).toHaveClass(/theme-secondary/);
  // Several collections show each entry's collection.
  await expect(page.locator('section[id="test"] .badge.border').first()).toHaveText("posts");
  await expect(page.locator('section[id="Plaza%20Mayor"]')).toHaveCount(1);
});

test("loads the page's first six covers at once and the rest lazily", async ({ page }) => {
  await page.goto("test/tags/");
  const loading = await page.locator(".chulapa-cloud-img").evaluateAll((covers) => covers.map((cover) => cover.getAttribute("loading")));
  expect(loading.length).toBeGreaterThan(6);
  // The count continues from one tag to the next.
  expect(loading).toEqual(loading.map((_, index) => index < 6 ? null : "lazy"));
});
