import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";

test("loads Bootstrap from the CDN and renders Markdown with the Chulapa font", async ({ page }) => {
  const errors = [];
  const loaded = new Set();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.ok()) loaded.add(response.url());
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });

  await page.goto("test/markdown/");
  const cdn = "https://cdn.jsdelivr.net/npm/bootstrap@";
  const stylesheet = page.locator(`link[href^="${cdn}"][href$="/css/bootstrap.min.css"]`);
  const script = page.locator(`script[src^="${cdn}"][src$="/js/bootstrap.bundle.min.js"]`);
  for (const [element, attribute] of [[stylesheet, "href"], [script, "src"]]) {
    await expect(element).toHaveAttribute("integrity", /^sha384-/);
    await expect(element).toHaveAttribute("crossorigin", "anonymous");
    expect(loaded.has(await element.getAttribute(attribute))).toBe(true);
  }

  await expect(page).toHaveTitle("Markdown fixture · chulapa2");
  await expect(page.getByRole("heading", { level: 1, name: "Markdown fixture" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Article content" })).toBeVisible();
  await expect(page.locator("main strong")).toHaveText("strong text");
  await expect(page.getByRole("cell", { name: "HTML", exact: true })).toBeVisible();
  await expect(page.locator("main pre")).toContainText("<article>Example</article>");

  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav).toHaveCSS("display", "flex");
  const brand = nav.getByRole("link", { name: "chulapa2" });
  await expect(brand.locator(".chulapa")).toHaveCSS("font-family", "Chulapa, sans-serif");
  await expect(brand.locator(".chulapa"))
    .toHaveCSS("font-variant-ligatures", "common-ligatures discretionary-ligatures");
  expect(await page.evaluate(async () => {
    const fonts = await document.fonts.load('700 1rem "Chulapa"');
    return fonts.some((font) => font.status === "loaded");
  })).toBe(true);
  // Browsers take the WOFF2 file; the OpenType file stays at chulapa's path.
  const fontFiles = [...loaded].filter((url) => url.includes("/fonts/chulapa/"));
  expect(fontFiles.map((url) => url.split("/").pop())).toEqual(["Chulapa-Bold.woff2"]);

  const attribution = page.getByRole("contentinfo").getByRole("link", { name: "chulapa2 Jekyll Theme" });
  await expect(attribution).toHaveAttribute("href", "https://dieghernan.github.io/chulapa2/");
  await expect(attribution.locator(".chulapa")).toHaveCSS("font-family", "Chulapa, sans-serif");
  await expect(attribution.locator(".chulapa"))
    .toHaveCSS("font-variant-ligatures", "common-ligatures discretionary-ligatures");

  await page.getByRole("link", { name: "link to the home page" }).click();
  await expect(page).toHaveURL(/\/chulapa2\/$/);
  await expect(page).toHaveTitle("chulapa2 · A theme for Jekyll");
  await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute("content", "chulapa2 · A theme for Jekyll");
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", "A Jekyll theme built on Bootstrap 6.");
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).locator(".chulapa"))
    .toHaveText("chulapa2");
  // As in Chulapa, the site sets its wordmark through footer.copyright.
  await expect(page.getByRole("contentinfo").locator("p", { hasText: "©" }).locator(".chulapa"))
    .toHaveText("chulapa2");
  await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  expect(errors).toEqual([]);
});

test("supports desktop keyboard navigation and skips to the main content", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#chulapa-content")).toBeFocused();

  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("button", { name: "Toggle navigation" })).toBeHidden();
  await expect(nav.getByRole("link", { name: "About" })).toBeVisible();
  await nav.getByRole("link", { name: "About" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#about$/);
});

test("keeps the header on minimal pages that supply their own main element", async ({ page }) => {
  await page.goto("test/minimal-header/");
  const main = page.getByRole("main");
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(main).toHaveCount(1);
  await expect(main).toHaveClass("container py-5");
  await expect(main).toHaveAttribute("id", "minimal-main");
  await expect(main.getByRole("heading", { level: 1 }))
    .toHaveText("Minimal page with a header");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(main).toBeFocused();
  await expect(page).toHaveURL(/#minimal-main$/);
});

test("leaves only the page content when minimal hides the navbar and footer (#260)", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("test/minimal-bare/");
  await expect(page.locator("#site-header")).toHaveCount(0);
  await expect(page.locator(".chulapa-navbar")).toHaveCount(0);
  await expect(page.locator(".chulapa-header")).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  const main = page.getByRole("main");
  await expect(main).toHaveAttribute("id", "bare-main");
  await expect(main.getByRole("heading", { level: 2 })).toHaveText("Only this content");
  // The document head and the end-of-body scripts stay.
  await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator("script[data-bootstrap-bundle]")).toHaveCount(1);
  await expect(page.locator('script[src$="/assets/js/navbar.js"]')).toHaveCount(1);
  await expect(page.locator("html")).toHaveCSS("scroll-padding-block-start", "0px");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(main).toBeFocused();
  expect(errors).toEqual([]);
});

for (const viewport of [{ width: 390, height: 664 }, { width: 1280, height: 720 }]) {
  test(`fits a minimal page to the ${viewport.width}px viewport with fill_viewport`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("test/minimal-fill/");
    await expect(page.locator("body")).toHaveClass(/\bdvh-100\b/);
    await expect(page.locator("#site-header")).toHaveClass(/\bflex-shrink-0\b/);
    const header = await page.locator("#site-header").boundingBox();
    const main = await page.locator("#app-main").boundingBox();
    // The navbar keeps its height and the main fills the rest, even with a long side list.
    expect(header.height).toBeGreaterThan(40);
    expect(main.y).toBeCloseTo(header.y + header.height, 0);
    expect(main.y + main.height).toBeCloseTo(viewport.height, 0);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height);

    // A page without its own main gets one that fills the space between the navbar and the footer.
    await page.goto("test/minimal-fill-generated/");
    const generated = page.getByRole("main");
    await expect(generated).toHaveClass("flex-fill min-h-0");
    const footer = await page.getByRole("contentinfo").boundingBox();
    expect(footer.y + footer.height).toBeCloseTo(viewport.height, 0);
    const canvas = await page.locator("#app-canvas").boundingBox();
    expect(canvas.height).toBeGreaterThan(100);
  });
}

test("keeps minimal pages at least as tall as the viewport without fill_viewport", async ({ page }) => {
  await page.goto("test/minimal-bare/");
  await expect(page.locator("body")).toHaveClass(/\bmin-vh-100\b/);
});

test("hides the navbar and the footer independently (#260)", async ({ page }) => {
  await page.goto("test/default-no-navbar/");
  await expect(page.locator("#site-header")).toHaveCount(0);
  await expect(page.locator(".chulapa-header")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);

  await page.goto("test/default-no-footer/");
  await expect(page.locator("#site-header")).toHaveCount(1);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }))
    .toHaveText("Default page without the footer");
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  await expect(page.locator('script[src$="/assets/js/navbar.js"]')).toHaveCount(1);
});

test("renders one header when a layout sets header_in_content", async ({ page }) => {
  await page.goto("test/default-show-header/");
  await expect(page.locator(".chulapa-header")).toHaveCount(1);
  await expect(page.locator("#chulapa-content")).toHaveCount(1);
});

test("uses the preferred metadata fields and shares the canonical URL", async ({ page, request }) => {
  await page.goto("test/tokens/test/metadata/preferred/");
  const origin = new URL(page.url()).origin;
  const base = `${origin}/chulapa2/test/tokens`;
  const canonical = `${base}/test/metadata/original/?label=a%26b%2Bc&filter=one+two`;
  const markup = page.locator("head");
  await expect(page).toHaveTitle("Browser & “search” title");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Visible heading");
  await expect(markup.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  for (const [field, content] of [
    ["og:url", canonical], ["og:title", "Sharing the market"], ["og:type", "article"],
    ["og:image", `${base}/test/assets/img/kitchen-sink/harbor.webp`], ["og:image:alt", 'An evening at the "market"'],
    ["og:image:width", "1200"], ["og:image:height", "630"], ["og:image:type", "image/webp"],
    ["og:locale", "es_MX"], ["og:locale:alternate", "en_GB"],
    ["article:section", "Markets"], ["article:tag", "featured"],
  ]) {
    await expect(markup.locator(`meta[property="${field}"]`)).toHaveAttribute("content", content);
  }
  await expect(markup.locator('meta[name="description"]')).toHaveAttribute("content", "An explicit description with “quotes” & links.");
  await expect(markup.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await expect(markup.locator('meta[name="twitter:site"]')).toHaveAttribute("content", "@theme_fixture");
  await expect(markup.locator('meta[name="twitter:creator"]')).toHaveAttribute("content", "@market_writer");
  await expect(markup.locator('meta[name="citation_fulltext_html_url"]')).toHaveAttribute("content", canonical);
  const share = new URL(await page.getByRole("link", { name: "Share on X" }).getAttribute("href"));
  expect(share.searchParams.get("via")).toBe("theme_fixture");
  expect(share.searchParams.get("url")).toBe(canonical);
  const sitemap = await (await request.get("test/tokens/sitemap.txt")).text();
  expect(sitemap.split(/\r?\n/)).toContain(canonical);
});

test("accepts legacy sharing metadata and uses available image defaults", async ({ page, request }) => {
  await page.goto("test/metadata/legacy/");
  const markup = page.locator("head");
  await expect(markup.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://example.com/original/?q=one%2Btwo");
  await expect(markup.locator('meta[property="og:title"]')).toHaveAttribute("content", "Legacy social title");
  await expect(markup.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", "Legacy image description");
  await expect(markup.locator('meta[property="og:locale:alternate"]')).toHaveAttribute("content", "es_ES");
  await expect(markup.locator('meta[name="description"]')).toHaveAttribute("content", "The original description.");
  await expect(markup.locator('meta[name="twitter:site"]')).toHaveAttribute("content", "@legacy_fixture");
  await expect(markup.locator('meta[name="twitter:creator"]')).toHaveCount(0);
  const legacyIncludes = page.locator("#legacy-metadata-includes");
  await expect(legacyIncludes).toHaveAttribute("data-path", "/test/metadata/legacy/");
  await expect(legacyIncludes).toHaveAttribute("data-url", "https://example.com/original/?q=one%2Btwo");
  await expect(legacyIncludes).toHaveAttribute("data-locale", "en_GB");
  for (const sitemap of ["sitemap.xml", "sitemap.txt"]) {
    const source = await (await request.get(sitemap)).text();
    expect(source).not.toContain("/test/metadata/legacy/");
  }

  await page.goto("test/tokens/test/markdown/");
  await expect(markup.locator('link[rel="canonical"]')).toHaveAttribute("href", page.url());
  await expect(markup.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", "The default sharing image");
  await page.goto("test/posts/tapas/");
  await expect(markup.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
  await expect(markup.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(markup.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(markup.locator('meta[property="article:published_time"]')).toHaveCount(1);
});

test("emits structured data for the site and configured breadcrumb trails", async ({ page }) => {
  const script = page.locator('head script[type="application/ld+json"]');
  await page.goto("./");
  await expect(script).toHaveCount(1);
  const home = page.url();
  const homeData = JSON.parse(await script.textContent());
  expect(homeData["@context"]).toBe("https://schema.org");
  expect(homeData["@graph"]).toEqual([
    expect.objectContaining({ "@type": "WebPage", isPartOf: { "@id": `${home}#website` } }),
    { "@type": "WebSite", "@id": `${home}#website`, url: home, name: "chulapa2", publisher: { "@id": `${home}#publisher` } },
    // Without a publisher map, the site author publishes the site, as in chulapa.
    { "@type": "Organization", "@id": `${home}#publisher`, name: "Fixture Author", url: home },
  ]);
  await page.goto("test/markdown/");
  await expect(page.getByRole("navigation", { name: "breadcrumb" })).toHaveCount(0);
  const [unconfiguredPage, fallbackTrail] = JSON.parse(await script.textContent())["@graph"];
  expect(unconfiguredPage.breadcrumb).toEqual({ "@id": fallbackTrail["@id"] });
  expect(fallbackTrail.itemListElement).toEqual([
    { "@type": "ListItem", "@id": `${fallbackTrail["@id"]}-1`, position: 1, name: "chulapa2", item: home },
    { "@type": "ListItem", "@id": `${fallbackTrail["@id"]}-2`, position: 2, name: "Markdown fixture" },
  ]);
  await page.goto("test/archive/");
  expect(JSON.parse(await script.textContent())["@graph"][0]).toMatchObject({
    "@type": "CollectionPage", url: page.url(),
  });
  await page.goto("test/article/full/");
  const [webpage, breadcrumbs] = JSON.parse(await script.textContent())["@graph"];
  expect(webpage.breadcrumb["@id"]).toBe(breadcrumbs["@id"]);
  expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
  expect(breadcrumbs.itemListElement).toEqual([
    { "@type": "ListItem", "@id": `${breadcrumbs["@id"]}-1`, position: 1, name: "Articles", item: `${home}test/article/` },
    { "@type": "ListItem", "@id": `${breadcrumbs["@id"]}-2`, position: 2, name: "A full article header" },
  ]);
  const visibleCrumbs = page.getByRole("navigation", { name: "breadcrumb" }).getByRole("link");
  expect(breadcrumbs.itemListElement.map(({ name }) => name)).toEqual(await visibleCrumbs.allTextContents());
  await page.goto("test/minimal-header/");
  await expect(page.getByRole("navigation", { name: "breadcrumb" })).toHaveCount(0);
  const [minimalPage, minimalBreadcrumbs] = JSON.parse(await script.textContent())["@graph"];
  expect(minimalPage.breadcrumb).toEqual({ "@id": minimalBreadcrumbs["@id"] });
  expect(minimalBreadcrumbs.itemListElement).toEqual([
    { "@type": "ListItem", "@id": `${minimalBreadcrumbs["@id"]}-1`, position: 1, name: "Articles", item: `${home}test/article/` },
    { "@type": "ListItem", "@id": `${minimalBreadcrumbs["@id"]}-2`, position: 2, name: "Minimal page with a header" },
  ]);
  await page.goto("404.html");
  await expect(script).toHaveCount(0);
});

test("emits structured data for posts with their own author and images", async ({ page }) => {
  const script = page.locator('head script[type="application/ld+json"]');
  await page.goto("test/tokens/test/posts/san-miguel/");
  const base = `${new URL(page.url()).origin}/chulapa2/test/tokens`;
  const [webpage, article, author, publisher] = JSON.parse(await script.textContent())["@graph"];
  expect(webpage["@id"]).toBe(page.url());
  expect(webpage.description).toBe('Read about </script> & "markets".');
  expect(webpage.primaryImageOfPage).toEqual({
    "@type": "ImageObject", "@id": `${page.url()}#primaryimage`, url: article.image[0],
  });
  expect(webpage.mainEntity["@id"]).toBe(article["@id"]);
  expect(article).toEqual({
    "@type": "BlogPosting",
    "@id": `${page.url()}#article`,
    mainEntityOfPage: { "@id": webpage["@id"] },
    headline: "Lunch at San Miguel",
    inLanguage: webpage.inLanguage,
    description: webpage.description,
    datePublished: expect.stringMatching(/^2026-06-05T/),
    dateModified: expect.stringMatching(/^2026-11-20T/),
    author: { "@id": "https://example.com/guest/#author" },
    keywords: ["madrid", "markets"],
    articleSection: expect.arrayContaining(["food"]),
    image: [
      `${base}/test/_fixtures/bas-van-der-linden-m9GyQa8Ylmo-unsplash.jpg`,
      "https://example.com/market.jpg",
    ],
    publisher: { "@id": `${base}/#publisher` },
  });
  // A page author's ID hangs off their own URL, as in chulapa.
  expect(author).toEqual({
    "@type": "Person", "@id": "https://example.com/guest/#author", name: "Guest Author",
    url: "https://example.com/guest/",
    image: `${base}/test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg`,
    sameAs: ["https://example.com/guest-profile"],
  });
  expect(publisher).toEqual({
    "@type": "Person", "@id": article.publisher["@id"],
    name: "Fixture Author", url: `${base}/`, image: `${base}/test/assets/img/kitchen-sink/harbor.webp`,
  });
  await expect(page.locator('head meta[property="article:author"]')).toHaveAttribute("content", "https://example.com/guest/");
  await page.goto("test/tokens/test/posts/tapas/");
  await expect(page.locator('head meta[property="article:author"]')).toHaveAttribute("content", `${base}/test/article/`);
  await expect(page.locator("main > .p-author.h-card .p-name")).toHaveText("Fixture Author");
  const [, plainPost, siteAuthor] = JSON.parse(await script.textContent())["@graph"];
  // The site author keeps one ID across the site.
  expect(plainPost.author).toEqual({ "@id": `${base}/#author` });
  expect(siteAuthor).toMatchObject({
    "@type": "Person", "@id": `${base}/#author`, name: "Fixture Author", url: `${base}/test/article/`,
    homeLocation: { "@type": "Place", name: "Madrid" },
    sameAs: ["https://github.com/dieghernan"],
  });
  expect(plainPost).not.toHaveProperty("image");
  expect(plainPost).not.toHaveProperty("dateModified");
  await page.goto("test/tokens/test/metadata/preferred/");
  const canonical = `${base}/test/metadata/original/?label=a%26b%2Bc&filter=one+two`;
  expect(JSON.parse(await script.textContent())["@graph"]).toEqual([
    expect.objectContaining({ "@type": "WebPage", "@id": canonical, url: canonical, name: "Visible heading" }),
    expect.objectContaining({ "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb` }),
  ]);
});

test("keeps structured collection lists in the order of the visible entries", async ({ page }) => {
  for (const [path, selector] of [
    ["test/archive-notes/test/archive/", ".chulapa-archive .p-name .u-url"],
    ["test/archive-notes/test/archive-undated/", ".chulapa-archive .p-name .u-url"],
    ["test/indexcategory/", ".chulapa-indexcard .p-name .u-url"],
    ["test/categories/", ".chulapa-cloud-entry h3 a"],
    ["test/tags/", ".chulapa-cloud-entry h3 a"],
  ]) {
    await page.goto(path);
    const script = page.locator('head script[type="application/ld+json"]');
    await expect(script).toHaveCount(1);
    const [collection, list] = JSON.parse(await script.textContent())["@graph"];
    const visible = await page.locator(selector).evaluateAll((links) =>
      [...new Map(links.map((link) => [link.href, link.textContent.trim()])).entries()]);
    expect(visible.length, path).toBeGreaterThan(0);
    expect(collection.mainEntity).toEqual({ "@id": list["@id"] });
    expect(list).toMatchObject({
      "@type": "ItemList",
      numberOfItems: visible.length,
      itemListElement: visible.map(([url, name], index) => ({
        "@type": "ListItem", position: index + 1, name, item: { "@id": url },
      })),
    });
  }
});

test("emits a readable head and footer", async ({ request }) => {
  // The rule in AGENTS.md: one element per line, indented by nesting, no blank lines.
  for (const path of ["", "test/markdown/", "test/article/full/", "test/minimal-header/", "test/tokens/", "test/dual/test/headers/hero-photo/", "test/tokens/test/metadata/preferred/", "test/tokens/test/posts/san-miguel/", "test/series/tapas-first/", "test/indexcategory/"]) {
    const html = await (await request.get(path)).text();
    for (const [open, close, indent] of [["<head>", "</head>", 2], ["<footer", "</footer>", 4]]) {
      const start = html.lastIndexOf("\n", html.indexOf(open)) + 1;
      const block = html.slice(start, html.indexOf(close, start) + close.length).split(/\r?\n/);
      expect(block.filter((line) => line.trim() === ""), `${path} ${open} blank lines`).toEqual([]);
      expect(block[0].length - block[0].trimStart().length, `${path} ${open} indent`).toBe(indent);
      expect(block.at(-1).trim(), `${path} ${close}`).toBe(close);
      expect(block.at(-1).length - block.at(-1).trimStart().length, `${path} ${close} indent`).toBe(indent);
      const inner = block.slice(1, -1).filter((line) => !line.trimStart().startsWith("integrity="));
      for (const line of inner) {
        const depth = line.length - line.trimStart().length;
        expect(depth > indent && depth % 2 === 0, `${path} ${open}: ${line.trim()}`).toBe(true);
        if (open === "<head>") {
          expect((line.match(/<(?:meta|link|title|script|style)\b/g) ?? []).length, `${path}: ${line.trim()}`).toBeLessThanOrEqual(1);
        }
      }
    }
  }
});

test("renders the minimal shell with a configured classic navbar and footer", async ({ page }) => {
  await page.setViewportSize({ width: 980, height: 900 });
  await page.goto("test/tokens/test/minimal/");
  await expect(page).toHaveTitle("Minimal fixture · chulapa2");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A full-width page");
  await expect(page.locator("main article")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#chulapa-content")).toBeFocused();

  const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
  const brand = navbar.getByRole("link", { name: "Demo brand" });
  const toggle = navbar.getByRole("button", { name: "Toggle navigation" });
  const submenu = navbar.getByRole("button", { name: "Examples" });
  await expect(brand).toHaveAttribute("href", /\/chulapa2\/test\/tokens\/test\/minimal\/$/);
  await expect(brand.locator("img")).toHaveAttribute("src", /\/chulapa2\/test\/tokens\/test\/assets\/img\/kitchen-sink\/harbor\.webp$/);
  await expect(toggle).toBeVisible();
  await toggle.press("Enter");
  const drawer = page.getByRole("dialog", { name: await brand.innerText(), exact: true });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("heading", { name: "Demo brand", exact: true })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "About" }).locator("span span")).toHaveText("About");
  await expect(submenu.locator("em")).toHaveText("Examples");
  await submenu.press("Enter");
  const submenuItem = drawer.getByRole("link", { name: "Minimal example" });
  // Bootstrap 6 lays out menu items with flex, so mixed markup and text must
  // stay one inline title on one line, with its space.
  await expect(submenuItem).toHaveText("Minimal example");
  await expect(submenuItem.locator(".chulapa")).toHaveText("Minimal");
  expect(await submenuItem.locator(":scope > span").evaluate((title) => title.getClientRects().length)).toBe(1);
  await expect(submenuItem).toHaveAttribute("aria-current", "page");
  const navBackground = await navbar.evaluate((nav) => getComputedStyle(nav).backgroundColor);
  await expect(navbar.locator(".menu").filter({ has: page.getByText("Minimal example") }))
    .toHaveCSS("background-color", navBackground);
  await page.keyboard.press("ArrowDown");
  await expect(submenuItem).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(submenu).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();

  await page.setViewportSize({ width: 1040, height: 900 });
  await expect(toggle).toBeHidden();
  await expect(submenu).toBeVisible();
  await expect(submenu).toHaveClass(/\bactive\b/);
  const alignment = await navbar.evaluate((nav) => {
    const bounds = nav.getBoundingClientRect();
    const links = nav.querySelector(".navbar-nav").getBoundingClientRect();
    return links.x > bounds.x + bounds.width / 2;
  });
  expect(alignment).toBe(true);

  const footer = page.getByRole("contentinfo");
  const homeIcon = footer.getByRole("link", { name: "Fixture home" });
  await expect(footer.locator("strong")).toHaveText("Chulapa");
  await expect(homeIcon)
    .toHaveAttribute("href", /\/chulapa2\/test\/tokens\/$/);
  await expect(footer.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:fixture@example.com");
  // Footer icons: Bootstrap Icons render, Font Awesome falls back to the label.
  await expect(homeIcon.locator(".bi-house-door")).toBeVisible();
  await expect(footer.getByRole("link", { name: "Email" }).locator("[data-chulapa-missing-icon]"))
    .toHaveText("Email");
  // A site-owned icon class renders as given, without Font Awesome (#145).
  const siteIcon = footer.getByRole("link", { name: "Site icon" });
  await expect(siteIcon.locator("i.chulapa2-site-icon")).toHaveAttribute("aria-hidden", "true");
  await expect(siteIcon.locator("[data-chulapa-missing-icon]")).toHaveCount(0);
  await expect(footer.getByRole("link", { name: "Email" })).toHaveCSS("text-decoration-line", "underline");
  const navbarBackground = () => navbar.evaluate((nav) => getComputedStyle(nav).backgroundColor);
  await expect(footer).toHaveCSS("background-color", "rgb(13, 17, 23)");
  await colorMode(page).choose("dark");
  await expect(footer).toHaveCSS("background-color", await navbarBackground());

  const attribution = footer.locator(".chulapa-footer-brand");
  const footerTextColor = await attribution.evaluate((element) => getComputedStyle(element).color);
  const footerLinkColor = await attribution.getByRole("link").evaluate((element) => getComputedStyle(element).color);
  await expect(homeIcon).toHaveCSS("color", footerTextColor);
  await homeIcon.hover();
  await expect(homeIcon).toHaveCSS("color", footerLinkColor);

  const [links, copyright, credit] = await Promise.all([
    footer.getByRole("navigation").boundingBox(),
    footer.locator("p").first().boundingBox(),
    attribution.boundingBox(),
  ]);
  expect(copyright.y - links.y - links.height).toBeGreaterThan(credit.y - copyright.y - copyright.height);
});

test("opens and dismisses the mobile drawer with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("test/themed/");

  const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  const drawer = page.getByRole("dialog", { name: "chulapa2", exact: true });
  await expect(toggle).toBeVisible();
  await expect(drawer).toBeHidden();

  // The color mode button sits in the collapsed navbar, before the toggler.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const themeToggle = colorMode(page).trigger;
  await expect(themeToggle).toBeFocused();
  await themeToggle.press("Enter");
  await expect(themeToggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await expect(navbar.getByRole("button", { name: "Light theme", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(navbar.getByRole("button", { name: "Dark theme", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(themeToggle).toBeFocused();
  await expect(themeToggle).toHaveAttribute("aria-expanded", "false");
  await expect(navbar.locator("#site-color-mode-icon")).toHaveClass("bi bi-moon-stars-fill");

  // WebKit still tabs into the menu while it fades out.
  await expect(page.locator("#site-color-mode-options")).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(drawer).toBeVisible();
  const title = drawer.getByRole("heading", { name: "chulapa2", exact: true }).locator(".chulapa");
  await expect(title).toHaveCSS("font-family", "Chulapa, sans-serif");
  await expect(title).toHaveCSS("font-variant-ligatures", "common-ligatures discretionary-ligatures");
  await expect(drawer.locator(".navbar-nav")).toHaveCSS("text-align", "start");
  await expect(drawer.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("link", { name: "Home" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("link", { name: "About" })).toBeFocused();
  await expect(drawer.locator("[data-color-mode-control]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("follows the visual order with the keyboard on the expanded navbar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("test/themed/");
  const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
  await navbar.locator(".navbar-brand").focus();
  // Brand, menu and then the buttons, as they show.
  for (const control of [
    navbar.getByRole("link", { name: "Home", exact: true }),
    navbar.getByRole("link", { name: "About", exact: true }),
    colorMode(page).trigger,
  ]) {
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
  }
});

test("leaves out the toggler and drawer when the navbar has no menu items", async ({ page }) => {
  // The skins index sets navbar.nav to an empty list and keeps the color mode.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("test/skins/");
  const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(colorMode(page).trigger).toBeVisible();
  await expect(navbar.getByRole("button", { name: "Toggle navigation" })).toHaveCount(0);
  await expect(page.locator("#primary-menu")).toHaveCount(0);
});

test("closes the classic mobile drawer before following an in-page link", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  await nav.getByRole("button", { name: "Toggle navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "chulapa2", exact: true });
  await drawer.getByRole("link", { name: "About" }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/#about$/);
  await expect.poll(() => page.evaluate(() =>
    document.getElementById("about").getBoundingClientRect().top >=
    document.getElementById("site-header").getBoundingClientRect().bottom - 1,
  )).toBe(true);
});
