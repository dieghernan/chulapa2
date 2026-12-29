import { expect, test } from "@playwright/test";
import { readContrast } from "./contrast.mjs";

for (const width of [390, 1280]) {
  test(`renders the article header options at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/article/full/");

    // Breadcrumb: listed parents, skipping entries without a URL, then the page.
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link")).toHaveText(["Articles", "A full article header"]);
    await expect(crumbs.locator("li[aria-current=\"page\"]")).toHaveText("A full article header");
    expect((await readContrast(crumbs.getByRole("link", { name: "Articles" }))).text).toBeGreaterThanOrEqual(4.5);

    // Dates: the muted publication date first, then the modified date after its icon.
    const dates = page.locator("time");
    await expect(dates).toHaveText(["05 Mar 2026", "20 Nov 2026"]);
    await expect(dates.nth(0)).toHaveAttribute("datetime", /^2026-03-05/);
    await expect(dates.nth(1)).toHaveAttribute("datetime", /^2026-11-20/);
    expect((await readContrast(dates.nth(0))).text).toBeGreaterThanOrEqual(4.5);
    await expect(page.locator(".chulapa-page-date .visually-hidden")).toHaveText(["published", "updated"]);

    // Share links: X and Bluesky always, the others from the sm breakpoint.
    const shares = ["Share on X", "Share on Bluesky", "Share on Facebook", "Share on WhatsApp", "Share on LinkedIn"];
    for (const [index, name] of shares.entries()) {
      const link = page.getByRole("link", { name, exact: true });
      if (width === 390 && index > 1) await expect(link).toBeHidden();
      else await expect(link).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Share on X" })).toHaveAttribute("href", /hashtags=madrid%2Copendata/);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".bi-twitter-x"), "::before").content))
      .not.toBe("none");

    // Author card: the page author, with Bootstrap Icons and labels for Font Awesome icons.
    const author = page.getByRole("complementary", { name: "Author" });
    await expect(author.getByRole("link", { name: "Guest Author" })).toHaveAttribute("href", "https://example.com/guest/");
    await expect(author.getByRole("link", { name: "Santiago de Compostela" })).toHaveAttribute("href", /query=Santiago\+de\+Compostela/);
    await expect(author.getByRole("link", { name: "GitHub" }).locator(".bi-github")).toHaveCount(1);
    const missing = author.locator("[data-chulapa-missing-icon]");
    await expect(missing).toHaveText(["Twitter", "Email"]);
    await expect(missing.first()).toHaveAttribute("data-chulapa-missing-icon", "fab fa-twitter");
    await expect(author.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:guest@example.com");
    expect(await page.content()).toContain('<!-- Icon "fab fa-twitter" needs Font Awesome, which is not enabled. -->');

    // The article keeps the eight-column reading width beside the author column.
    const article = await page.locator("main article").boundingBox();
    const aside = await author.boundingBox();
    if (width === 1280) {
      // The row gap separates the author column from the article.
      const gutter = await page.locator("main article").evaluate((el) => parseFloat(getComputedStyle(el.parentElement).columnGap));
      expect(article.x - (aside.x + aside.width)).toBeCloseTo(gutter, 0);
      const column = await page.locator(".breadcrumb").boundingBox();
      expect(column.x).toBeCloseTo(article.x, 0);
      // Bootstrap's avatar at chulapa's size: 8vmax, at most 6rem on wide screens.
      expect((await author.locator(".avatar").boundingBox()).width).toBeCloseTo(96, 0);
    } else {
      expect(aside.y + aside.height).toBeLessThanOrEqual(article.y + 1);
      // As in Chulapa: avatar and name on one line, location and links on the next.
      const name = await author.getByRole("link", { name: "Guest Author" }).boundingBox();
      const avatar = await author.locator(".avatar").boundingBox();
      const location = await author.getByRole("link", { name: "Santiago de Compostela" }).boundingBox();
      const github = await author.getByRole("link", { name: "GitHub" }).boundingBox();
      expect(name.y).toBeLessThan(avatar.y + avatar.height);
      expect(location.y).toBeGreaterThanOrEqual(avatar.y + avatar.height);
      expect(Math.abs(github.y + github.height / 2 - (location.y + location.height / 2))).toBeLessThan(6);
    }
  });
}

test("translates the date and uses the configured site author", async ({ baseURL, page }) => {
  await page.goto("test/article/es/");
  await expect(page.locator("time")).toHaveText("14 ago 2026");
  const crumbs = page.getByRole("navigation", { name: "Ruta de navegación" });
  await expect(crumbs.getByRole("link")).toHaveText(["chulapa2", "Un artículo en español"]);
  const author = page.getByRole("complementary", { name: "Autoría" });
  await expect(author.getByRole("link", { name: "Fixture Author" }))
    .toHaveAttribute("href", new URL("test/article/", baseURL).toString());
  await expect(page.getByRole("link", { name: /^Compartir en/ })).toHaveCount(0);
});

test("writes the theme's interface text in the page language", async ({ page }) => {
  await page.goto("test/article/es/");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeAttached();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeAttached();
  const attribution = page.getByRole("contentinfo").locator(".chulapa-footer-brand");
  await expect(attribution).toHaveText("Creado con chulapa2 Jekyll Theme");
  await expect(attribution.getByRole("link", { name: "chulapa2 Jekyll Theme" })).toHaveAttribute("lang", "en");
  await expect(page.getByRole("list", { name: "Etiquetas" }).getByRole("listitem")).toHaveText(["madrid"]);
  await expect(page.getByRole("heading", { name: "Código" }).getByRole("link"))
    .toHaveAttribute("title", "Enlace permanente a Código");
  const note = page.locator(".callout-note");
  expect(await note.evaluate((element) => getComputedStyle(element, "::before").content)).toContain("Nota");
  await expect(page.locator('link[type="application/atom+xml"]')).toHaveAttribute("title", "Feed Atom");

  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copiar el código" }).click();
  await expect(page.getByRole("tooltip")).toHaveText("¡Copiado!");
  await expect(page.getByText("Código copiado en el portapapeles")).toBeAttached();
});

test("uses GitHub owner profile and avatar when site author leaves them unset", async ({ page }) => {
  await page.goto("test/author-github-fallback/test/article/es/");
  const author = page.getByRole("complementary", { name: "Autoría" });
  await expect(author.getByRole("link", { name: "Fixture Author" }))
    .toHaveAttribute("href", "https://github.com/fixture-owner");
  await expect(author.locator("img"))
    .toHaveAttribute("src", "https://avatars.example.test/fixture-owner.png");
});

test("loads Font Awesome only when enabled and renders configured icons", async ({ page }) => {
  const stylesheet = page.locator('head link[href*="fontawesome-free"]');
  await page.goto("test/article/full/");
  await expect(stylesheet).toHaveCount(0);
  const project = page.getByRole("link", { name: "Project source" });
  await expect(project.locator("[data-chulapa-missing-icon]")).toHaveCount(1);
  await expect(project).toBeVisible();

  await page.goto("test/font-awesome/test/article/full/");
  await expect(stylesheet).toHaveAttribute("href", /fontawesome-free@7\.\d+\.\d+\/css\/all\.min\.css$/);
  await expect(stylesheet).toHaveAttribute("integrity", /^sha384-/);
  const author = page.getByRole("complementary", { name: "Author" });
  const footer = page.getByRole("contentinfo");
  for (const [link, icon] of [
    [project, ".fa-github"],
    [author.getByRole("link", { name: "Twitter" }), ".fa-twitter"],
    [footer.getByRole("link", { name: "RSS feed" }), ".fa-rss"],
  ]) {
    const glyph = link.locator(icon);
    await expect(glyph).toBeVisible();
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    const style = await glyph.evaluate((element) => {
      const { content, fontFamily } = getComputedStyle(element, "::before");
      return { content, fontFamily };
    });
    expect(style.fontFamily).toContain("Font Awesome");
    expect(style.content).not.toBe("none");
  }
  await expect(author.getByRole("link", { name: "GitHub" }).locator(".bi-github")).toBeVisible();
  const bootstrapIcon = footer.getByRole("link", { name: "Repository" }).locator(".bi-github");
  const fontAwesomeIcon = footer.getByRole("link", { name: "RSS feed" }).locator(".fa-rss");
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const [bootstrap, awesome] = await Promise.all([bootstrapIcon.boundingBox(), fontAwesomeIcon.boundingBox()]);
    expect(bootstrap.y).toBeCloseTo(awesome.y, 0);
    expect(bootstrap.height).toBeCloseTo(awesome.height, 0);
  }

  for (const iconLink of [
    footer.getByRole("link", { name: "Repository" }),
    footer.getByRole("link", { name: "RSS feed" }),
  ]) {
    await expect(iconLink).toHaveCSS("text-decoration-line", "none");
    await iconLink.hover();
    await expect(iconLink).toHaveCSS("text-decoration-line", "none");
    await page.keyboard.press("Tab");
    await iconLink.focus();
    await expect(iconLink).toHaveCSS("outline-style", "solid");
  }
  await expect(footer.getByRole("link", { name: "Subscribe" })).toHaveCSS("text-decoration-line", "underline");
});

test("loads a Font Awesome Kit instead of Free and renders Pro and custom icon classes", async ({ page }) => {
  const kitURL = "https://kit.fontawesome.com/0a1b2c3d4e.js";
  await page.route(kitURL, (route) => route.fulfill({
    contentType: "application/javascript",
    headers: { "access-control-allow-origin": "*" },
    body: 'document.documentElement.dataset.fixtureKitLoaded = "true";',
  }));
  const response = await page.goto("test/font-awesome-kit/test/article/full/");
  await expect(page.locator("html")).toHaveAttribute("data-fixture-kit-loaded", "true");
  await expect(page.locator('head script[src^="https://kit.fontawesome.com/"]')).toHaveAttribute("src", kitURL);
  await expect(page.locator('head link[href*="fontawesome-free"]')).toHaveCount(0);
  const head = (await response.text()).split("<head>")[1].split("</head>")[0];
  expect(head).toContain(`\n    <script defer src="${kitURL}" crossorigin="anonymous"></script>\n`);

  const author = page.getByRole("complementary", { name: "Author" });
  const footer = page.getByRole("contentinfo");
  for (const [link, icon] of [
    [page.getByRole("link", { name: "Project source" }), ".fa-brands.fa-github"],
    [author.getByRole("link", { name: "Twitter" }), ".fab.fa-twitter"],
    [footer.getByRole("link", { name: "Pro bell" }), ".fa-sharp.fa-light.fa-bell"],
    [footer.getByRole("link", { name: "Custom mark" }), ".fa-kit.fa-site-mark"],
    // A site-owned class renders as given, although a Kit is set (#145).
    [footer.getByRole("link", { name: "Site icon" }), ".chulapa2-site-icon"],
  ]) {
    await expect(link.locator(icon)).toHaveAttribute("aria-hidden", "true");
    await expect(link.locator("[data-chulapa-missing-icon]")).toHaveCount(0);
  }
});

test("wraps a long breadcrumb without overflowing on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/article/long/");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs.getByRole("link")).toHaveCount(5);
  const list = crumbs.locator("ol");
  expect(await list.evaluate((ol) => ol.scrollWidth <= ol.clientWidth)).toBe(true);
  expect((await list.boundingBox()).height).toBeGreaterThan(60);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // As in Chulapa, the links are inline text: no padding and no hover background.
  const first = crumbs.getByRole("link", { name: "Madrid" });
  await expect(first).toHaveCSS("padding-left", "0px");
  await first.hover();
  await expect(first).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("wraps a long URL in the article text instead of overflowing on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/article/long/");
  const paragraph = await page.locator("main .e-content").evaluateHandle((content) => {
    const element = document.createElement("p");
    element.innerHTML = 'See <a href="#">https://example.com/a/very/long/path/that/does/not/fit/on/a/phone/screen/at/all</a> for details.';
    return content.appendChild(element);
  });
  expect(await paragraph.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Ordinary words stay whole: the sentence still starts on the first line.
  expect(await paragraph.evaluate((element) => getComputedStyle(element).overflowWrap)).toBe("break-word");
});

test("keeps the space after the wordmark in the breadcrumb", async ({ page }) => {
  await page.goto("test/breadcrumb/wordmark/");
  const current = page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"] a');
  await expect(current.locator(".chulapa")).toHaveText("chulapa2");
  // Bootstrap 6's flex link would drop the space before "components".
  expect(await current.evaluate((link) => link.innerText)).toMatch(/^chulapa2 components sink$/i);
});

const longEntry = "From the city centre by metro, bus, commuter train or a long walk along the river";
const tocEntries = ["Opening hours", "Weekdays", "Weekends", "Food stalls", "Tapas", "Getting there", longEntry];

test("renders the in-page table of contents and highlights the visible section", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("test/article/toc/");
  const toc = page.getByRole("navigation", { name: "Table of contents", exact: true });
  // h_max: 3 drops the h4, and no_toc headings stay out, as with jekyll-toc in Chulapa.
  await expect(toc.getByRole("link")).toHaveText(tocEntries);
  await expect(toc.getByRole("link", { name: "Opening hours" })).toHaveCSS("font-weight", "700");
  await expect(toc.getByRole("link", { name: "Weekdays" })).not.toHaveCSS("font-weight", "700");
  expect((await readContrast(toc.getByRole("link", { name: "Food stalls" }))).text).toBeGreaterThanOrEqual(4.5);

  await toc.getByRole("link", { name: "Food stalls" }).click();
  await expect(page).toHaveURL(/#food-stalls$/);
  await expect(toc.locator(".nav-link.active")).toHaveText("Food stalls");

  // Kramdown's {:toc} index shares the look.
  const kramdown = page.locator("#markdown-toc");
  await expect(kramdown).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(kramdown).toHaveCSS("list-style-type", "none");
  // Both indexes space their entries alike.
  const spacing = (links) => links.evaluateAll((items) => items.slice(0, 4).map((item, index) =>
    Math.round((items[index + 1] ?? item).getBoundingClientRect().top - item.getBoundingClientRect().top)));
  expect(await spacing(kramdown.locator("a"))).toEqual(await spacing(toc.locator("a")));
  // And share the box and the colors of an entry that is not the current section.
  const look = (element, names) => element.evaluate((node, list) => list.map((name) => getComputedStyle(node).getPropertyValue(name)), names);
  const box = ["background-color", "padding-top", "padding-left", "border-top-left-radius"];
  expect(await look(kramdown, box)).toEqual(await look(toc, box));
  const entry = ["color", "background-color", "font-weight", "font-size"];
  const weekdays = (index) => index.getByRole("link", { name: "Weekdays" });
  // Links animate their color on hover; read the final one.
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await look(weekdays(kramdown), entry)).toEqual(await look(weekdays(toc), entry));
  // Entries start at the same distance from their box at every level.
  const indent = async (index, name) => {
    const [boxLeft, link] = await Promise.all([index.boundingBox(), index.getByRole("link", { name }).boundingBox()]);
    return Math.round(link.x - boxLeft.x);
  };
  for (const name of ["Opening hours", "Weekdays"]) expect(await indent(kramdown, name)).toBe(await indent(toc, name));
  await weekdays(toc).hover();
  const hovered = await look(weekdays(toc), entry);
  await weekdays(kramdown).hover();
  expect(await look(weekdays(kramdown), entry)).toEqual(hovered);
});

test("opens the side table of contents from a floating pill below lg", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("test/article/toc/");
  const pill = page.getByRole("button", { name: "On this page" });
  await expect(pill).toBeVisible();
  // Centered at the bottom of the viewport, with a comfortable target.
  const box = await pill.boundingBox();
  expect(Math.abs(box.x + box.width / 2 - 195)).toBeLessThanOrEqual(1);
  expect(box.y + box.height).toBeLessThan(800);
  expect(box.y + box.height).toBeGreaterThan(700);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await page.mouse.wheel(0, 1500);
  await expect(pill).toBeInViewport();

  // At the end of the page, the footer's last line stays above the pill.
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect.poll(async () => {
    const line = await page.locator(".chulapa-footer p").last().boundingBox();
    return line.y + line.height - (await pill.boundingBox()).y;
  }).toBeLessThanOrEqual(0);

  await pill.click();
  const drawer = page.getByRole("dialog", { name: "On this page" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link")).toHaveText(tocEntries);
  // The bottom drawer shows long titles in full.
  const long = drawer.getByRole("link", { name: longEntry });
  expect(await long.evaluate((link) => link.scrollHeight <= link.clientHeight + 1)).toBe(true);

  // A link closes the drawer and moves to its section.
  await drawer.getByRole("link", { name: "Tapas" }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/#tapas$/);
  await expect(page.locator("#sidetoc .nav-link.active").last()).toHaveText("Tapas");

  await pill.click();
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(pill).toBeFocused();
});

for (const width of [390, 1280]) {
  test(`leaves the side table of contents out of print at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("test/article/toc/");
    const column = page.locator(".chulapa-sidetoc");
    await expect(column).not.toHaveCSS("display", "none");
    await page.emulateMedia({ media: "print" });
    await expect(column).toHaveCSS("display", "none");
    await expect(page.locator("main article")).toBeVisible();
  });
}

test("shows the side table of contents next to the article from lg", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("test/article/toc/");
  await expect(page.getByRole("button", { name: "On this page" })).toBeHidden();
  const column = page.locator(".chulapa-sidetoc");
  const index = page.getByRole("navigation", { name: "Side table of contents" });
  await expect(index.getByRole("link")).toHaveText(tocEntries);
  await expect(column.getByRole("heading", { name: "On this page" })).toBeVisible();
  await expect(column.getByRole("button", { name: "Close the table of contents" })).toBeHidden();
  // The title sits above a single column of entries that fits the column without scrolling sideways.
  const title = await column.getByRole("heading", { name: "On this page" }).boundingBox();
  const entries = await index.getByRole("link").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().left));
  expect((await index.boundingBox()).y).toBeGreaterThanOrEqual(title.y + title.height);
  expect(new Set(entries.map(Math.round)).size).toBeLessThanOrEqual(3);
  expect(await column.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);

  // The column sits to the right of the article, which stays centered without an author column.
  const [article, side, row] = await Promise.all([
    page.locator("main article").boundingBox(), column.boundingBox(), page.locator("main article").locator("xpath=..").boundingBox(),
  ]);
  expect(side.x).toBeGreaterThanOrEqual(article.x + article.width);
  expect(Math.abs(article.x + article.width / 2 - (row.x + row.width / 2))).toBeLessThanOrEqual(1);

  // A long title stops at two lines, with its full text as a tooltip.
  const long = index.getByRole("link", { name: longEntry });
  await expect(long).toHaveAttribute("title", longEntry);
  const lines = await long.evaluate((link) => link.clientHeight / parseFloat(getComputedStyle(link).lineHeight));
  expect(Math.round(lines)).toBe(2);
  await expect(index.getByRole("link", { name: "Tapas" })).not.toHaveAttribute("title");

  // It stays in view below the navbar while the page scrolls, and marks the current section.
  await index.getByRole("link", { name: "Tapas" }).click();
  await expect(page).toHaveURL(/#tapas$/);
  await expect(column).toBeInViewport();
  const navbar = await page.locator("#site-header").boundingBox();
  expect((await column.boundingBox()).y).toBeGreaterThanOrEqual(navbar.y + navbar.height);
  // ScrollSpy marks the section and its subsection; the bar sits on the subsection only.
  await page.mouse.move(0, 0);
  await expect(index.locator(".nav-link.active")).toHaveText(["Food stalls", "Tapas"]);
  const active = index.getByRole("link", { name: "Tapas" });
  await expect(active).toHaveCSS("border-left-width", "2px");
  // Bootstrap animates the link colors, so wait for the bar to settle on the text color.
  await expect.poll(() => active.evaluate((link) => {
    const style = getComputedStyle(link);
    return style.borderLeftColor === style.color;
  })).toBe(true);
  await expect(index.getByRole("link", { name: "Food stalls" })).toHaveCSS("border-left-color", "rgba(0, 0, 0, 0)");
});

test("omits the tables of contents when the options are off", async ({ page }) => {
  await page.goto("test/article/full/");
  await expect(page.getByRole("navigation", { name: "Table of contents", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "On this page" })).toHaveCount(0);
});

test("adds a permalink to each content heading, shown on hover and focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("test/article/toc/");
  const heading = page.getByRole("heading", { level: 2, name: "Opening hours", exact: true });
  // The link names its section, for screen readers and as a tooltip.
  const anchor = heading.getByRole("link", { name: "Permalink to Opening hours" });
  await expect(anchor).toHaveAttribute("href", "#opening-hours");
  await expect(anchor).toHaveAttribute("title", "Permalink to Opening hours");
  await expect(anchor).toHaveCSS("opacity", "0");
  await heading.hover();
  await expect(anchor).toHaveCSS("opacity", "1");
  // The icon keeps the heading color until the link itself is hovered.
  const headingColor = await heading.evaluate((element) => getComputedStyle(element).color);
  await expect(anchor).toHaveCSS("color", headingColor);
  await anchor.hover();
  await expect(anchor).not.toHaveCSS("color", headingColor);
  await page.mouse.move(0, 0);
  await anchor.focus();
  const focused = await readContrast(anchor);
  expect(focused.showsFocus).toBe(true);
  // The indexes read the headings before the permalinks are added.
  await expect(page.locator("#chulapa-toc .chulapa-heading-anchor, #sidetoc .chulapa-heading-anchor")).toHaveCount(0);
  await expect(page.locator("#chulapa-toc").getByRole("link", { name: "Opening hours", exact: true })).toHaveCount(1);
});

test("escapes quotes in heading permalink names and preserves authored labels", async ({ page }) => {
  await page.goto("test/article/permalink-quotes/");
  const heading = page.getByRole("heading", { name: 'Using "strict" & quotes', exact: true });
  const link = heading.getByRole("link", { name: 'Permalink to Using "strict" & quotes', exact: true });
  await expect(link).toHaveAttribute("title", 'Permalink to Using "strict" & quotes');
  await expect(page.getByRole("heading", { name: "Custom label", exact: true })).toBeVisible();
});

test("leaves headings without an id unchanged", async ({ page }) => {
  await page.goto("test/article/toc/");
  // An HTML heading without an id after one with an id gets no permalink (#30).
  const heading = page.locator("main h2").filter({ hasText: "An HTML heading without an id" });
  await expect(heading.locator(".chulapa-heading-anchor")).toHaveCount(0);
  // Headings keep their original text, without added whitespace.
  expect(await heading.evaluate((element) => element.innerHTML)).toBe("An HTML heading without an id");
  const anchored = page.locator('main h2[id="getting-there"]');
  expect(await anchored.evaluate((element) => element.firstChild.textContent)).toBe("Getting there");
});

// Dark mode with the generated palette, and the GitDev skin, at Bootstrap's sm, md and lg breakpoints.
for (const [label, path, dark] of [["dark mode", "test/dual/test/article/toc/", true], ["GitDev", "test/gitdev/test/article/toc/", false]]) {
  for (const width of [576, 768, 1024]) {
    test(`keeps the tables of contents readable in ${label} at ${width}px`, async ({ page }) => {
      if (dark) await page.addInitScript(() => localStorage.setItem("chulapa2-color-mode", "dark"));
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      if (dark) await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");

      const toc = page.getByRole("navigation", { name: "Table of contents", exact: true });
      for (const name of ["Opening hours", "Weekdays"]) {
        expect((await readContrast(toc.getByRole("link", { name, exact: true }))).text, name).toBeGreaterThanOrEqual(4.5);
      }
      expect((await readContrast(page.locator("#markdown-toc a").first())).text).toBeGreaterThanOrEqual(4.5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      // The side table of contents opens from the pill below lg and shows in place from lg.
      if (width < 1024) await page.getByRole("button", { name: "On this page" }).click();
      const side = page.getByRole("navigation", { name: "Side table of contents" });
      await expect(side).toBeVisible();
      for (const name of ["Food stalls", "Weekdays"]) {
        expect((await readContrast(side.getByRole("link", { name, exact: true }))).text, name).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

test("loads Bootstrap Icons when permalinks are the only icons on the page", async ({ page }) => {
  // The Markdown fixture has headings but no other option that needs icons.
  await page.goto("test/markdown/");
  await expect(page.locator('link[href*="bootstrap-icons"]')).toHaveCount(1);
  const icon = page.locator(".chulapa-heading-anchor .bi-link-45deg").first();
  await expect(icon).toHaveCount(1);
  expect(await icon.evaluate((element) => getComputedStyle(element, "::before").content)).not.toBe("none");
});

test("names the side table of contents when the page has no title", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("test/article/untitled/");
  await page.getByRole("button", { name: "On this page" }).click();
  const drawer = page.getByRole("dialog", { name: "On this page" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link")).toHaveText(["First section", "Second section"]);
});

test("scrolls wide Markdown tables inside Bootstrap's responsive wrapper", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("test/article/reboot/");
  const tables = page.locator("article table");
  await expect(tables).toHaveCount(3);
  await expect(page.locator("article .table-responsive > table")).toHaveCount(3);
  // Unlike Chulapa's display: block, the tables keep their table box and role.
  await expect(tables.first()).toHaveCSS("display", "table");
  await expect(page.getByRole("table")).toHaveCount(3);
  const sizes = await page.locator("article .table-responsive").evaluateAll((wrappers) =>
    wrappers.map((wrapper) => ({ client: wrapper.clientWidth, scroll: wrapper.scrollWidth })));
  expect(sizes[0].scroll).toBe(sizes[0].client);
  expect(sizes[2].scroll).toBeGreaterThan(sizes[2].client);
  // The wrappers stay within the article column while the wide table scrolls.
  const column = await page.locator("article").evaluate((article) => article.getBoundingClientRect().right);
  const rights = await page.locator("article .table-responsive").evaluateAll((wrappers) =>
    wrappers.map((wrapper) => wrapper.getBoundingClientRect().right));
  for (const right of rights) expect(right).toBeLessThanOrEqual(column);
});

test("styles Markdown tables as compact striped tables with a soft header", async ({ page }) => {
  await page.goto("test/article/reboot/");
  const tables = page.locator("article table");
  for (const table of await tables.all()) await expect(table).toHaveClass("table table-sm table-striped");
  const header = tables.first().locator("thead th").first();
  await expect(header).toHaveCSS("border-bottom-width", "2px");
  expect((await readContrast(header)).text).toBeGreaterThanOrEqual(4.5);
  expect((await readContrast(tables.first().locator("tbody td").first())).text).toBeGreaterThanOrEqual(4.5);
});

test("shows task lists with Bootstrap's check and no bullets", async ({ page }) => {
  await page.goto("test/article/reboot/");
  const list = page.locator("ul.task-list");
  await expect(list).toHaveCSS("list-style-type", "none");
  await expect(list).toHaveCSS("padding-inline-start", "0px");
  const boxes = list.getByRole("checkbox", { name: "Task" });
  await expect(boxes).toHaveCount(2);
  await expect(boxes.first()).toBeChecked();
  await expect(boxes.first()).toHaveClass(/\bcheck\b/);
  // Disabled status marks keep full opacity and a visible boundary.
  await expect(boxes.first()).toHaveCSS("opacity", "1");
  expect((await readContrast(boxes.last())).border).toBeGreaterThanOrEqual(3);
  // Each box is centered on the first line of its item, inside the item's margin.
  for (const box of await boxes.all()) {
    const place = await box.evaluate((input) => {
      const item = input.closest("li");
      const itemBox = item.getBoundingClientRect(), inputBox = input.getBoundingClientRect();
      const style = getComputedStyle(item);
      return {
        offset: inputBox.top + inputBox.height / 2 - (itemBox.top + parseFloat(style.lineHeight) / 2),
        gap: parseFloat(style.paddingInlineStart) - inputBox.width,
      };
    });
    expect(Math.abs(place.offset)).toBeLessThanOrEqual(1);
    expect(place.gap).toBeGreaterThan(0);
  }
});

test("styles blockquotes without a class like Bootstrap's .blockquote", async ({ page }) => {
  await page.goto("test/article/reboot/");
  const properties = [
    "display", "flex-direction", "row-gap", "padding-inline-start", "margin-bottom", "font-size",
    "border-inline-start-width", "border-inline-start-style", "border-inline-start-color"
  ];
  const read = (quote) => quote.evaluate((element, names) => {
    const style = getComputedStyle(element);
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
  }, properties);
  // Bootstrap's own class next to the fixture's quotes as the reference.
  const reference = await page.locator("article").evaluate((article) => {
    const quote = document.createElement("blockquote");
    quote.className = "blockquote";
    quote.innerHTML = "<p>Reference</p>";
    article.append(quote);
    return true;
  }).then(() => read(page.locator("article blockquote.blockquote")));
  expect(reference["border-inline-start-width"]).toBe("4px");

  const quotes = page.locator("article blockquote:not([class])");
  await expect(quotes).toHaveCount(4);
  // A nested quote keeps the indent but draws no second border.
  const nested = page.locator("article blockquote:not([class]) blockquote");
  await expect(nested).toHaveCount(1);
  await expect(nested).toHaveCSS("border-inline-start-style", "none");
  await expect(nested).toHaveCSS("padding-inline-start", reference["padding-inline-start"]);
  for (const quote of await page.locator("article blockquote:not([class]):not(blockquote *)").all()) {
    expect(await read(quote)).toEqual(reference);
    await expect(quote.locator(":scope > *").first()).toHaveCSS("margin-bottom", "0px");
    expect((await readContrast(quote.locator("p").first())).text).toBeGreaterThanOrEqual(4.5);
  }
  const footer = quotes.nth(1).locator(".blockquote-footer");
  await expect(footer).toHaveCSS("font-size", "14px");
  expect((await readContrast(footer)).text).toBeGreaterThanOrEqual(4.5);
});

test("keeps nested quotes without a second border in GitDev", async ({ page }) => {
  // GitDev's own quote border no longer overrides the shared nested-quote rule.
  await page.goto("test/gitdev/test/article/reboot/");
  const nested = page.locator("article blockquote:not([class]) blockquote");
  await expect(nested).toHaveCount(1);
  await expect(nested).toHaveCSS("border-inline-start-style", "none");
  await expect(nested.locator("xpath=..")).toHaveCSS("border-inline-start-width", "4px");
});

// Bootstrap 6 puts .blockquote on the figure, so the source shares the quote's border (#188).
test("keeps the source inside Bootstrap's figure.blockquote, with one border", async ({ page }) => {
  for (const path of ["test/auto-themer/kitchen-sink/", "test/article/sink/", "test/snippets/bootstrapdemo/"]) {
    await page.goto(path);
    const figures = await page.locator("figure:has(> blockquote)").all();
    expect(figures.length, path).toBeGreaterThan(0);
    for (const figure of figures) {
      await expect(figure, path).toHaveClass(/\bblockquote\b/);
      await expect(figure).toHaveCSS("border-inline-start-width", "4px");
      const quote = figure.locator("> blockquote");
      await expect(quote).toHaveCSS("border-inline-start-style", "none");
      await expect(quote).toHaveCSS("padding-inline-start", "0px");
      const [quoteBox, sourceBox] = await Promise.all([quote.boundingBox(), figure.locator("> figcaption").boundingBox()]);
      // Bootstrap's 0.5rem gap separates them, and both start after the border.
      expect(sourceBox.y - (quoteBox.y + quoteBox.height)).toBeCloseTo(8, 0);
      expect(sourceBox.x).toBeCloseTo(quoteBox.x, 0);
    }
  }
});

test("sets footnotes apart in smaller text with a text-style back link", async ({ page }) => {
  await page.goto("test/article/reboot/");
  const notes = page.locator(".footnotes");
  await expect(notes).toHaveCSS("font-size", "14px");
  await expect(notes).toHaveCSS("border-top-style", "solid");
  const backlink = notes.locator(".reversefootnote").first();
  await expect(backlink).toHaveText("\u2191");
  await expect(backlink).toHaveCSS("text-decoration-line", "none");
  await expect(backlink).toHaveCSS("font-variant-emoji", "text");
  expect((await readContrast(notes.locator("li p").first())).text).toBeGreaterThanOrEqual(4.5);
});

test("centers content images within the column with small captions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("test/article/reboot/");
  const column = await page.locator("article").evaluate((article) => {
    const box = article.getBoundingClientRect();
    const style = getComputedStyle(article);
    return { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
  });
  const images = page.locator("article img:not([class])");
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) {
    await expect(image).toHaveCSS("display", "block");
    await expect(image).toHaveCSS("border-radius", "8px");
    const box = await image.boundingBox();
    // At most 95% of the column, centered.
    expect(box.width).toBeLessThanOrEqual((column.right - column.left) * 0.95 + 0.5);
    expect(Math.abs(box.x - column.left - (column.right - box.x - box.width))).toBeLessThanOrEqual(1);
  }
  // Components keep their own image styles.
  await expect(page.locator(".card-img-top")).not.toHaveCSS("border-radius", "8px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  // A figcaption and Chulapa's documented {: .caption} paragraph.
  for (const caption of [page.locator("article figcaption:not([class])").first(), page.locator("article figcaption.caption")]) {
    await expect(caption).toHaveCSS("font-size", "14px");
    // As in Chulapa, the caption shares the image's centered 95% box and
    // starts at its left edge.
    await expect(caption).toHaveCSS("text-align", "start");
    const [captionBox, imageBox] = await Promise.all([caption.boundingBox(), caption.locator("xpath=preceding-sibling::*[1]/descendant-or-self::img[1]").boundingBox()]);
    expect(Math.abs(captionBox.x - imageBox.x)).toBeLessThanOrEqual(1);
    expect((await readContrast(caption)).text).toBeGreaterThanOrEqual(4.5);
  }
});

test("leaves the images of a Leaflet map square", async ({ page }) => {
  await page.route(/(youtube-nocookie|spotify)\.com|tile\.openstreetmap\.org/, (route) => route.abort());
  await page.goto("test/article/sink/");
  const map = page.getByRole("region", { name: "Leaflet map" });
  // Tile requests are blocked, but Leaflet still places the tile images.
  const tiles = map.locator("img.leaflet-tile");
  await expect(tiles.first()).toBeAttached();
  // Tiles keep their square corners and full 256px size, without the 95%
  // limit of content images, so the map has no seams.
  for (const tile of await tiles.all()) {
    await expect(tile).toHaveCSS("border-radius", "0px");
    await expect(tile).toHaveCSS("max-width", "none");
    await expect(tile).toHaveCSS("width", "256px");
  }
  await expect(map.locator(".leaflet-marker-icon")).toHaveCSS("border-radius", "0px");
  // A content image outside the map is rounded.
  await expect(page.locator("article .chulapa-figure > img")).toHaveCSS("border-radius", "8px");
});

test("keeps code away from the edges of highlighted blocks", async ({ page }) => {
  await page.goto("test/article/reboot/");
  const code = page.locator(".highlight pre").first();
  // Even padding, except at the end, which holds the copy button.
  await expect(code).toHaveCSS("padding", "16px 44px 16px 16px");
  await expect(code).toHaveCSS("border-radius", "8px");
});

test("keeps the case of untranslated dates and capitalizes German names", async ({ page }) => {
  await page.goto("test/snippets/dates/");
  await expect(page.locator("#dates li")).toHaveText([
    "Monday, March 02, 2026",
    "Monday, March 02, 2026",
    "lunes, marzo 02, 2026",
    "Montag, Mär 02, 2026",
    // Names beside other separators, which date_format may use.
    "24-ene-2026",
    "sáb. 24/enero/2026",
    "24-juin-2026",
    "24-juil-2026",
    "ven 24/lug/2026",
    "24-Dez-2026",
  ]);
});

test("underlines links in callouts, a cue besides their color", async ({ page }) => {
  await page.goto("test/article/sink/");
  const links = page.locator(":is(.callout-note, .callout-tip, .callout-important, .callout-warning, .callout-caution) a");
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await expect(link).toHaveCSS("text-decoration-line", "underline");
  }
});

test("keeps keyboard focus clear of the pill", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("test/article/toc/");
  const pill = await page.getByRole("button", { name: "On this page" }).boundingBox();
  const stops = await page.locator("main article a:visible").count();
  expect(stops).toBeGreaterThan(5);
  for (let stop = 0; stop < stops; stop += 1) {
    await page.keyboard.press("Tab");
    const covered = await page.evaluate((top) => {
      const { activeElement } = document;
      if (!activeElement.closest("main article")) return "";
      return activeElement.getBoundingClientRect().bottom > top ? activeElement.textContent.trim() : "";
    }, pill.y);
    expect(covered).toBe("");
  }
});
