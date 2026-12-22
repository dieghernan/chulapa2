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

test("accents only the titles and chevrons of the previous and next links", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/skins/sunset/test/posts/opening-hours/");
  const nav = page.getByRole("navigation", { name: "Adjacent pages" });
  const [previous, next] = [nav.getByRole("link").first(), nav.getByRole("link").last()];
  const accent = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--bs-link-hover-color)";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  for (const link of [previous, next]) {
    await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    // Hover the blank portion of the link to check that the hit area stays wide.
    const width = await link.evaluate((element) => element.clientWidth);
    const emptyEdge = link === previous ? width - 8 : 8;
    await link.hover({ position: { x: emptyEdge, y: 8 } });
    await expect(link.locator(".text-truncate")).toHaveCSS("color", accent);
    await expect(link.locator(".bi")).toHaveCSS("color", accent);
    await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(link).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
    await page.mouse.down();
    await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(link).toHaveCSS("color", accent);
    // Release away from the link so the press does not follow it.
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
  // Only the outer corner is rounded.
  await expect(previous).toHaveCSS("border-top-right-radius", "0px");
  await expect(next).toHaveCSS("border-top-left-radius", "0px");
  expect(Number.parseFloat(await previous.evaluate((link) => getComputedStyle(link).borderTopLeftRadius))).toBeGreaterThan(0);

  await page.keyboard.press("Tab");
  await next.focus();
  await expect(next).toHaveCSS("outline-style", "solid");
  expect(Number.parseFloat(await next.evaluate((link) => getComputedStyle(link).outlineWidth))).toBeGreaterThan(0);
});

test("uses GitDev Dark's link accent on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const link = () => page.getByRole("navigation", { name: "Adjacent pages" }).getByRole("link").first();
  const token = (name) => page.evaluate((property) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${property})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, name);

  await page.goto("test/skins/gitdev-dark/test/posts/opening-hours/");
  await link().hover();
  await expect(link()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(link()).toHaveCSS("color", await token("--bs-link-hover-color"));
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
  // Three shared tags first, then two, newest first; no heading without related_label.
  await expect(related.getByRole("link")).toHaveText([
    "A guide to Madrid’s covered markets", "What things cost at the market", "Taxis after dinner",
    "Lunch at San Miguel", "Tapas near the markets",
  ]);
  await expect(related.getByRole("heading")).toHaveCount(0);

  const random = page.getByRole("navigation", { name: "Random articles" });
  await expect(random.getByRole("heading", { name: "Keep reading" })).toBeVisible();
  await expect(random.getByRole("link")).toHaveCount(5);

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
  await expect(page.locator("main > .lg\\:container > .row")).toHaveCount(1);
});

test("shows related documents in a carousel of text cards (#33, #136, #205)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(post("opening-hours"));
  const related = page.getByRole("navigation", { name: "Related articles" });
  const cards = related.locator(".carousel-item .card");
  const guide = cards.filter({ hasText: "A guide to Madrid" });
  const lunch = cards.filter({ hasText: "Lunch at San Miguel" });
  await expect(guide.locator(".card-text")).toHaveText("Where to start and what to try");
  await expect(guide.locator(".card-title em")).toHaveText("markets");
  await expect(guide.locator(".card-text em")).toHaveText("start");
  await expect(guide.locator(".card-text")).toHaveCSS("font-weight", "400");
  await expect(guide.locator(".card-text a, .card-text img")).toHaveCount(0);
  await expect(cards.last().filter({ hasText: "near the market" })).toHaveCount(1);
  await expect(cards.last().filter({ hasText: "..." })).toHaveCount(1);
  await expect(cards.last().locator(".card-text")).toHaveText("A Markdown title, and no related label: the related cards have no heading. It is citable with the defaults: the...");
  await expect(related.locator(".card-body.p-5.pb-2")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".card-title")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".card-subtitle")).toHaveCount(0);
  await expect(related.locator(".carousel-inner").locator(".card-title")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".card-text")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".card-footer")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".bi-calendar")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".fs-xs")).toHaveCount(5);
  await expect(related.locator(".carousel-inner").locator(".fg-2")).toHaveCount(5);
  // An updated document gets the mark, but parsers must not give its date to this article.
  await expect(lunch.locator("time + data .bi-arrow-clockwise")).toHaveCount(1);
  await expect(page.locator("main.h-entry .dt-updated")).toHaveCount(0);
  // The whole card follows its title link.
  await expect(guide.getByRole("link")).toHaveCount(1);
  await expect(guide.locator("a.stretched-link")).toHaveCount(1);

  // Three cards fit a wide article column; the carousel stops at its ends.
  const previous = related.getByRole("button", { name: "Previous related articles" });
  const next = related.getByRole("button", { name: "Next related articles" });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  const width = await related.locator(".carousel-item").first().evaluate((item) => item.getBoundingClientRect().width);
  const inner = await related.locator(".carousel-inner").evaluate((element) => element.getBoundingClientRect().width);
  expect(Math.round(inner / width)).toBe(3);
  await next.click();
  await expect(previous).toBeEnabled();

  // On a phone one card shows, with the next one peeking.
  await page.setViewportSize({ width: 390, height: 900 });
  const narrow = await related.locator(".carousel-item").first().evaluate((item) => item.getBoundingClientRect().width);
  const narrowInner = await related.locator(".carousel-inner").evaluate((element) => element.getBoundingClientRect().width);
  expect(narrowInner / narrow).toBeGreaterThan(1.1);
  expect(narrowInner / narrow).toBeLessThan(1.5);
});

// Issue #50: the buttons show with a mouse only while some card does not fit,
// and cards that all fit sit centered.
const twoCards = "test/archive-notes/test/notes/stall-hours/";
const center = (box) => box.x + box.width / 2;

test("centers related cards that all fit and hides their buttons", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(twoCards);
  const related = page.getByRole("navigation", { name: "Related articles" });
  const items = related.locator(".carousel-item");
  await expect(items).toHaveCount(2);
  const [first, last, inner] = await Promise.all([items.first().boundingBox(), items.last().boundingBox(), related.locator(".carousel-inner").boundingBox()]);
  // The two cards keep a third of the row each and sit in its middle.
  expect(Math.round(inner.width / first.width)).toBe(3);
  expect(Math.abs((first.x + last.x + last.width) / 2 - center(inner))).toBeLessThanOrEqual(1);
  // Hidden buttons take no focus, and without a label their row leaves no gap above the cards.
  const next = related.getByRole("button", { name: "Next related articles", includeHidden: true });
  await expect(next).toBeHidden();
  await expect(related.locator(".chulapa-recommendations-bare")).toBeHidden();
  await page.keyboard.press("Tab");
  for (let step = 0; step < 40; step += 1) {
    expect(await next.evaluate((button) => button === document.activeElement)).toBe(false);
    await page.keyboard.press("Tab");
  }

  // A narrower column no longer fits both cards: the buttons appear without a reload.
  await page.reload();
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(next).toBeVisible();
  const previous = related.getByRole("button", { name: "Previous related articles" });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(previous).toBeEnabled();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(next).toBeHidden();
});

test("shows the related buttons with a mouse while cards overflow", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(post("opening-hours"));
  for (const name of ["Related articles", "Random articles"]) {
    const section = page.getByRole("navigation", { name });
    await expect(section.getByRole("button", { name: `Next ${name.toLowerCase()}` })).toBeVisible();
    await expect(section.getByRole("button", { name: `Previous ${name.toLowerCase()}` })).toBeDisabled();
  }
});

test.describe("on a touch screen", () => {
  test.use({ viewport: { width: 390, height: 900 }, hasTouch: true, isMobile: true });

  test("swipes through related cards without buttons", async ({ page }) => {
    await page.goto(post("opening-hours"));
    for (const name of ["Related articles", "Random articles"]) {
      const section = page.getByRole("navigation", { name });
      // The cards overflow, yet no button shows.
      expect(await section.locator(".carousel-inner").evaluate((inner) => inner.scrollWidth > inner.clientWidth)).toBe(true);
      await expect(section.locator(".chulapa-recommendations-controls")).toBeHidden();
    }
  });
});
