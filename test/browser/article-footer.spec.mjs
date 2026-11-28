import { expect, test } from "@playwright/test";

const post = (name) => `test/posts/${name}/`;

test("links to the previous and next posts", async ({ page }) => {
  await page.goto(post("opening-hours"));
  const nav = page.getByRole("navigation", { name: "Adjacent pages" });
  const previous = nav.getByRole("link", { name: "Previous: A guide to Madrid’s covered markets" });
  const next = nav.getByRole("link", { name: "Next: Tapas near the markets" });
  await expect(previous).toHaveAttribute("rel", "prev");
  await expect(next).toHaveAttribute("rel", "next");
  await expect(previous.locator(".bi-chevron-left")).toBeAttached();
  await expect(next.locator(".bi-chevron-right")).toBeAttached();
  // Long titles stay on one line, truncated, and the links read as body text.
  await expect(previous.locator(".text-truncate")).toHaveCSS("white-space", "nowrap");
  await expect(previous).toHaveCSS("text-decoration-line", "none");
  const body = await page.locator("body").evaluate((element) => getComputedStyle(element).color);
  await expect(previous).toHaveCSS("color", body);

  // The first and last posts only have one neighbour.
  await page.goto(post("market-guide"));
  await expect(page.getByRole("navigation", { name: "Adjacent pages" }).getByRole("link")).toHaveCount(1);
  await page.goto(post("plaza-mayor"));
  await expect(page.getByRole("navigation", { name: "Adjacent pages" }).getByRole("link", { name: /^Previous:/ }))
    .toBeVisible();
});

test("links categories and tags to their cloud sections as Chulapa did", async ({ page }) => {
  await page.goto(post("plaza-mayor"));
  const categories = page.getByRole("list", { name: "Categories" }).getByRole("link");
  await expect(categories).toHaveText(["test", "Plaza Mayor"]);
  await expect(categories.nth(1)).toHaveAttribute("href", /\/chulapa2\/test\/categories\/#Plaza%2520Mayor$/);
  await expect(categories.first()).toHaveAttribute("rel", "tag");

  const tags = page.getByRole("list", { name: "Tags" }).getByRole("link");
  await expect(tags).toHaveText(["100% local", "tags", "city walks"]);
  await expect(tags.first()).toHaveAttribute("href", /\/test\/tags\/#100%2525%2520local$/);
  // A label equal to the field name gets a leading % so it cannot clash with the cloud.
  await expect(tags.nth(1)).toHaveAttribute("href", /\/test\/tags\/#%25tags$/);

  // Without cloudtag_url the tags are plain badges.
  await page.goto("test/article/sink/");
  const plain = page.getByRole("list", { name: "Tags" });
  await expect(plain.getByText("madrid")).toBeVisible();
  await expect(plain.getByRole("link")).toHaveCount(0);
});

test("lists related posts by shared tags and collection", async ({ page }) => {
  await page.goto(post("opening-hours"));
  const related = page.getByRole("navigation", { name: "Related articles" });
  // Three shared tags first, then two; no heading without related_label.
  await expect(related.getByRole("link")).toHaveText(["A guide to Madrid’s covered markets", "Tapas near the markets"]);
  await expect(related.getByRole("heading")).toHaveCount(0);
  await expect(related.locator("time").first()).toHaveAttribute("datetime", /^2026-01-10T/);

  const random = page.getByRole("navigation", { name: "Random articles" });
  await expect(random.getByRole("heading", { name: "Keep reading" })).toBeVisible();
  await expect(random.getByRole("link")).toHaveCount(2);

  // A post that shares no tags shows no related section, and the label is raw HTML.
  await page.goto(post("lavapies"));
  await expect(page.getByRole("navigation", { name: "Related articles" })).toHaveCount(0);
  await page.goto(post("market-guide"));
  await expect(page.getByRole("navigation", { name: "Related articles" }).getByRole("heading", { level: 2 }))
    .toHaveText("Related articles");
});

test("keeps the footer inside main, aligned with the article", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(post("opening-hours"));
    const article = await page.locator("main article").boundingBox();
    const footer = await page.getByRole("navigation", { name: "Adjacent pages" })
      .evaluate((nav) => nav.parentElement.getBoundingClientRect().toJSON());
    // Previous and next share the row in two columns.
    const links = page.getByRole("navigation", { name: "Adjacent pages" }).getByRole("link");
    const [previous, next] = [await links.first().boundingBox(), await links.last().boundingBox()];
    expect(Math.abs(previous.y - next.y), `${width}px`).toBeLessThanOrEqual(1);
    expect(Math.abs(footer.x - article.x), `${width}px`).toBeLessThanOrEqual(1);
    expect(Math.abs(footer.width - article.width), `${width}px`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator('link[href*="bootstrap-icons"]')).toHaveCount(1);
});

test("loads the icons for a post whose only icons are in the footer", async ({ page }) => {
  await page.goto(post("plaza-mayor"));
  await expect(page.locator("main time, .chulapa-heading-anchor, #site-color-mode-control")).toHaveCount(0);
  await expect(page.locator('link[href*="bootstrap-icons"]')).toHaveCount(1);
  await expect.poll(() => page.locator(".bi-chevron-left")
    .evaluate((icon) => getComputedStyle(icon, "::before").fontFamily)).toMatch(/bootstrap-icons/);
});

test("adds no footer row to pages without the options", async ({ page }) => {
  await page.goto("test/article/toc/");
  await expect(page.locator("main > .container > .row")).toHaveCount(1);
});
