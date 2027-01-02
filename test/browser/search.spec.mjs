import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

// The site search (issue #55), built with Fuse.js in dual mode and with MiniSearch.
const fuse = "test/search-fuse/";
const minisearch = "test/search-minisearch/";
const algolia = "test/search-algolia/";
const post = (site) => `${site}test/posts/tapas/`;

// Links animate their color on hover; read the final one.
test.use({ reducedMotion: "reduce" });

for (const site of [algolia, fuse, minisearch]) {
  test(`wraps long search results with ${site.split("/")[1]}`, async ({ page }) => {
    const path = "./_includes/custom/custom_head_before_css.html";
    const records = ["./assets/img/kitchen-sink/harbor.webp", null].map((img, i) => ({
      url: `/result-${i}/`, title: i ? path : "Custom head", img, content: `chulapa2 ${path}`,
    }));
    if (site === algolia) {
      const hits = records.map(({ url, title, img }) => ({
        url, title, og_image: img, html: `chulapa2 <code>${path}</code>`,
        _highlightResult: { html: { matchLevel: "full", value: `<mark>chulapa2</mark> <code>${path}</code>` } },
      }));
      await page.route("https://fixture-dsn.algolia.net/**", (route) =>
        route.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { hits, nbHits: hits.length } }));
    } else {
      await page.route("**/assets/search.json", (route) => route.fulfill({ json: records }));
    }

    for (const mode of ["page", "dialog", ...(site === minisearch ? ["inline"] : [])]) {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(mode === "dialog" ? post(site) : site + (mode === "page" ? "test/search/" : "404.html"));
      if (mode === "dialog") await page.getByRole("link", { name: "Search the market" }).click();
      const box = page.locator(`[data-mode="${mode}"]`);
      await box.getByRole("searchbox").fill("chulapa2");
      const results = box.locator(".chulapa-search-results");
      await expect(results.locator("p mark").first()).toBeVisible();
      await expect(results.locator("p")).toHaveCount(2);
      await expect(results.locator("img")).toHaveCount(mode === "page" ? 1 : 0);
      if (site === algolia) await expect(results.locator("code").first()).toHaveText(path);
      for (const width of [320, 360, 390, 412, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await results.evaluate((list) =>
          [document.documentElement, list, ...list.querySelectorAll("li, h2, p")].filter(
            (el) => el.scrollWidth > el.clientWidth
          ).map((el) => el.tagName));
        expect(overflow, `${mode} at ${width}px`).toEqual([]);
      }
    }
  });
}

test("queries an existing Algolia index through the shared dialog and results page", async ({ page }) => {
  const searchRequests = [];
  await page.route("https://fixture-dsn.algolia.net/1/indexes/test%20records/query", async (route) => {
    const request = route.request();
    expect(request.method()).toBe("POST");
    expect(request.headers()["x-algolia-api-key"]).toBe("search-only-fixture-key");
    const data = request.postDataJSON();
    searchRequests.push(data);
    await route.fulfill({
      headers: { "access-control-allow-origin": "*" },
      json: {
        nbHits: 9,
        hits: [
          {
            title: "Tapas near the markets", url: "/test/posts/tapas/",
            html: "<p>Small dishes by the market.</p>", og_image: "./assets/img/kitchen-sink/harbor.webp",
            _highlightResult: {
              title: {
                value: '<mark>Tapas</mark> <em>near</em> the <code onclick="unexpected()">markets</code>',
              },
              html: {
                matchLevel: "full",
                value: '<p><strong><mark>Tapas</mark></strong> &amp; <em>small dishes</em> from ' +
                  '<span class="chulapa unwanted">Chulapa</span>. <a href="/elsewhere/">Local recipes</a>. ' +
                  "A longer description of the market. ".repeat(6) + "</p><script>unexpected()</script>",
              },
              content: { matchLevel: "full", value: "<mark>Tapas</mark> in plain text" },
            },
          },
          { title: "Unsafe URL", url: "javascript:alert(1)" },
        ],
      },
    });
  });
  await page.goto(post(algolia));
  await page.getByRole("link", { name: "Search the market" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the market" });
  const input = dialog.getByRole("searchbox");
  // One label with text: WAVE reports a second or an empty one.
  expect(await input.evaluate((el) => [...el.labels].map((label) => label.textContent.trim()))).toEqual(["Search the market"]);
  await expect(dialog.getByRole("status")).toHaveText("Suggested results");
  await input.fill("t");
  await expect(dialog.getByRole("list", { name: "Search results" })).toBeHidden();
  await input.fill("tapas");
  await expect(dialog.getByRole("status")).toHaveText("9 results");
  await expect(dialog.getByRole("link", { name: "Search by Algolia" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Tapas near the markets" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Unsafe URL" })).toHaveCount(0);
  expect(searchRequests[1]).toMatchObject({ query: "tapas", hitsPerPage: 8, analytics: false, clickAnalytics: false });
  await dialog.getByRole("link", { name: "See all results" }).click();
  await expect(page).toHaveURL(/\/test\/search\/\?q=tapas$/);
  const results = page.getByRole("list", { name: "Search results" });
  await expect(results.locator("mark")).toHaveText(["Tapas", "Tapas"]);
  await expect(results.locator("h2 code")).toHaveText("markets");
  await expect(results.locator("h2 code[onclick]")).toHaveCount(0);
  await expect(results.locator("h2 em")).toHaveText("near");
  await expect(results.locator("p strong mark")).toHaveText("Tapas");
  await expect(results.locator("p em")).toHaveText("small dishes");
  await expect(results.locator("p span.chulapa")).toHaveClass("chulapa");
  await expect(results.locator("p")).toContainText("Local recipes");
  await expect(results.locator("p")).toHaveText(/…$/);
  await expect(results.locator("p a")).toHaveCount(0);
  await expect(results.locator("img")).toHaveAttribute("src", /\/test\/search-algolia\/assets\/img\/kitchen-sink\/harbor\.webp$/);
  // Fixed dimensions and async decoding for the thumbnail (#203).
  for (const [name, value] of [["width", "120"], ["height", "80"], ["loading", "lazy"], ["decoding", "async"]]) {
    await expect(results.locator("img")).toHaveAttribute(name, value);
  }
  await expect(results).not.toContainText("unexpected()");
  expect(searchRequests[2]).toMatchObject({ query: "tapas", hitsPerPage: 50 });

  const article = results.locator("article");
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const [frame, heading, excerpt, thumbnail] = await Promise.all([
      article.boundingBox(), article.locator("h2").boundingBox(),
      article.locator("p").boundingBox(), article.locator("img").boundingBox(),
    ]);
    expect(heading.width).toBeCloseTo(frame.width, 0);
    expect(thumbnail.y).toBeCloseTo(excerpt.y, 0);
    expect(thumbnail.width / thumbnail.height).toBeCloseTo(1.5, 1);
    expect(thumbnail.width).toBeLessThanOrEqual(120);
    expect(thumbnail.x - (excerpt.x + excerpt.width)).toBeCloseTo(width === 390 ? 16 : 20, 0);
  }
});

test("keeps the search attribution in place as suggestions arrive", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  await page.route("https://fixture-dsn.algolia.net/**", async (route) => {
    await pending;
    const hits = Array.from({ length: 4 }, (_, i) => ({ title: "Suggestion " + i, url: "/item/" + i }));
    await route.fulfill({ json: { hits, nbHits: hits.length } });
  });
  await page.goto(`${algolia}test/search/`);
  await page.evaluate(() => document.fonts.ready);
  const attribution = page.getByRole("link", { name: "Search by Algolia" });
  const before = await attribution.boundingBox();
  release();
  await expect(page.getByRole("status")).toHaveText("Suggested results");
  expect((await attribution.boundingBox()).y).toBeCloseTo(before.y, 0);
});

test("submits a pending query once and clears results on failure", async ({ page }) => {
  const queries = [];
  await page.route("https://fixture-dsn.algolia.net/**", async (route) => {
    const { query } = route.request().postDataJSON();
    queries.push(query);
    if (query === "error") return route.fulfill({ status: 503 });
    await route.fulfill({ json: { hits: [{ title: "Tapas dish", url: "/tapas/" }], nbHits: 1 } });
  });
  await page.goto(`${algolia}test/search/`);
  const box = page.locator('[data-mode="page"]');
  await expect(box.getByRole("status")).toHaveText("Suggested results");
  const input = box.getByRole("searchbox");
  await input.evaluate((field) => {
    field.value = "tapas";
    field.dispatchEvent(new Event("input"));
    field.form.requestSubmit();
    field.form.requestSubmit();
  });
  await expect(box.getByRole("status")).toHaveText("1 result");
  await expect(box.getByRole("link", { name: "Tapas dish" })).toBeVisible();
  // Give the original input timer time to fire before typing again.
  await page.waitForTimeout(250);
  await input.fill("error");
  await expect(box.getByRole("status")).toHaveText("Search is not available right now.");
  await expect(box.locator(".chulapa-search-results li")).toHaveCount(0);
  expect(queries).toEqual(["", "tapas", "error"]);
});

test("keeps an Algolia content match beyond the start of the snippet", async ({ page }) => {
  const beforeMatch = "A description of the neighborhood. ".repeat(8);
  const content = beforeMatch + "The market serves tapas.";
  const html = `<p>${content}</p>`;
  const highlight = { value: beforeMatch + "The market serves <mark>tapas</mark>.", matchLevel: "full" };
  await page.route("https://fixture-dsn.algolia.net/1/indexes/test%20records/query", (route) =>
    route.fulfill({
      json: {
        nbHits: 2,
        hits: [
          { title: "Market guide", url: "/guide/", content, html, _highlightResult: { content: highlight } },
          {
            title: "Menu", url: "/menu/", content, html,
            _highlightResult: { content: highlight, html: { value: html, matchLevel: "none" } },
          },
        ],
      },
    }));
  await page.goto(`${algolia}test/search/?q=tapas`);
  const results = page.getByRole("list", { name: "Search results" });
  await expect(results.locator("p mark")).toHaveText(["tapas", "tapas"]);
});

for (const [site, library] of [[algolia, null], [fuse, "fuse.js"], [minisearch, "minisearch"]]) {
  test(`shows suggestions before typing with ${site.split("/")[1]}`, async ({ page }) => {
    const libraries = new Set();
    const emptyRequests = [];
    const indexes = [];
    page.on("request", (request) => {
      const name = new URL(request.url()).pathname.match(/\/npm\/(fuse\.js|minisearch)@/)?.[1];
      if (name) libraries.add(name);
      if (request.url().endsWith("/assets/search.json")) indexes.push(request.url());
    });
    await page.route("https://fixture-dsn.algolia.net/1/indexes/test%20records/query", async (route) => {
      const data = route.request().postDataJSON();
      if (!data.query) emptyRequests.push(data);
      const hits = Array.from({ length: data.query ? 1 : 4 }, (_, index) => ({
        title: data.query || `Suggestion ${index + 1}`,
        url: `/test/posts/tapas/#${index}`,
      }));
      await route.fulfill({ json: { hits, nbHits: data.query ? 1 : 400 } });
    });
    await page.goto(post(site));
    expect(emptyRequests).toHaveLength(0);
    await page.getByRole("link", { name: "Search the market" }).click();
    const dialog = page.getByRole("dialog", { name: "Search the market" });
    await expect(dialog.getByRole("listitem")).toHaveCount(4);
    await expect(dialog.getByRole("link", { name: "See all results" })).toHaveCount(0);
    expect(libraries.size).toBe(0);
    expect(indexes).toHaveLength(0);
    if (!library) expect(emptyRequests[0]).toMatchObject({ query: "", hitsPerPage: 4, analytics: false });
    const input = dialog.getByRole("searchbox");
    await input.fill("tapas");
    await expect(dialog.getByRole("status")).toHaveText(/^\d+ results?$/);
    expect([...libraries]).toEqual(library ? [library] : []);
    expect(indexes).toHaveLength(library ? 1 : 0);
    await input.clear();
    await expect(dialog.getByRole("status")).toHaveText("Suggested results");
    if (!library) expect(emptyRequests).toHaveLength(1);

    await page.goto(`${site}test/search/`);
    await expect(page.getByRole("list", { name: "Search results" }).getByRole("article")).toHaveCount(4);
    await expect(page).toHaveURL(/\/test\/search\/$/);
    await page.goto(`${site}404.html`);
    const inline = page.locator('[data-mode="inline"]');
    await expect(inline.getByRole("listitem")).toHaveCount(4);
  });
}

test("uses Algolia's official logo colors in light and dark modes", async ({ page }) => {
  await page.route("https://fixture-dsn.algolia.net/1/indexes/test%20records/query", (route) =>
    route.fulfill({ json: { hits: [], nbHits: 0 } }));
  await page.goto(`${algolia}test/search/`);
  const paths = page.getByRole("link", { name: "Search by Algolia" }).locator("path");
  await page.locator("html").evaluate((root) => { root.dataset.bsTheme = "light"; });
  await expect(paths.nth(0)).toHaveCSS("fill", "rgb(54, 57, 90)");
  await expect(paths.nth(1)).toHaveCSS("fill", "rgb(0, 61, 255)");
  await page.locator("html").evaluate((root) => { root.dataset.bsTheme = "dark"; });
  await expect(paths.nth(0)).toHaveCSS("fill", "rgb(255, 255, 255)");
  await expect(paths.nth(1)).toHaveCSS("fill", "rgb(255, 255, 255)");
});

for (const [engine, site] of [["Fuse.js", fuse], ["MiniSearch", minisearch]]) {
  test(`searches the site from the navbar dialog with ${engine}`, async ({ browserName, page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(post(site));
    const toggle = page.getByRole("link", { name: "Search the market" });
    // Like the navbar links, the icon gains no background on hover.
    await toggle.hover();
    await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await toggle.click();
    const dialog = page.getByRole("dialog", { name: "Search the market" });
    await expect(dialog).toBeVisible();
    const box = dialog.getByRole("searchbox", { name: "Search the market" });
    await expect(box).toBeFocused();

    await box.fill("tapas");
    const results = dialog.getByRole("list", { name: "Search results" });
    await expect(results.getByRole("link", { name: "Tapas near the markets" })).toBeVisible();
    await expect(results.getByRole("link", { name: "Tapas near the markets" }).locator("em mark")).toHaveText("Tapas");
    // include_on_search: false leaves a page out.
    await expect(results.getByRole("link", { name: /hidden tapas stall/i })).toHaveCount(0);
    await expect(dialog.getByRole("status")).toHaveText(/^\d+ results?$/);
    await expect(results.locator("mark").first()).toHaveText(/tapas/i);
    await expect(dialog.getByText(`Powered by ${engine}`)).toBeVisible();

    await box.fill("zzzzqqq");
    await expect(dialog.getByRole("status")).toHaveText("No results for “zzzzqqq”");
    await expect(results.getByRole("listitem")).toHaveCount(0);

    // In a search field, Escape first clears the text, then closes the dialog.
    // WebKit closes the dialog at once.
    if (browserName !== "webkit") {
      await page.keyboard.press("Escape");
      await expect(box).toHaveValue("");
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test(`links the dialog to every result on the search page with ${engine}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(post(site));
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search the market" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("searchbox").fill("market");
    // The dialog lists eight results and links to the rest.
    await expect(dialog.getByRole("list", { name: "Search results" }).getByRole("listitem")).toHaveCount(8);
    const all = dialog.getByRole("link", { name: "See all results" });
    await expect(all).toHaveAttribute("href", /\/test\/search\/\?q=market$/);
    const total = Number((await dialog.getByRole("status").textContent()).split(" ")[0]);
    expect(total).toBeGreaterThan(8);
    await all.click();

    // The search page reads ?q= and lists them all; it has no dialog of its own.
    await expect(page).toHaveURL(/\/test\/search\/\?q=market$/);
    const box = page.getByRole("searchbox", { name: "Search the market" });
    await expect(box).toHaveValue("market");
    await expect(page.getByRole("list", { name: "Search results" }).getByRole("listitem")).toHaveCount(total);
    await expect(page.locator("#chulapa-search")).toHaveCount(0);
    // Typing updates the address, so the results can be shared.
    await box.fill("taxis");
    await expect(page).toHaveURL(/\?q=taxis$/);
    await expect(page.getByRole("link", { name: "Taxis after dinner" })).toBeVisible();
  });
}

test("shows each result on the search page as chulapa did", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${fuse}test/search/?q=lunch`);
  const result = page.getByRole("list", { name: "Search results" }).getByRole("article")
    .filter({ has: page.getByRole("heading", { level: 2, name: "Lunch at San Miguel" }) });
  // A heading for each result, the text set off by a border and the og_image, which wins over header_img.
  await expect(result).toHaveCount(1);
  await expect(result.locator("p")).toHaveCSS("border-left-style", "solid");
  await expect(result.locator("img")).toHaveAttribute("src", /juan-gomez-XO3v5IAeAR4/);
  await expect(result.locator("img")).toHaveAttribute("alt", "");

  // The dialog keeps a plain list, without headings or images.
  await page.goto(post(fuse));
  await page.getByRole("link", { name: "Search the market" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the market" });
  await dialog.getByRole("searchbox").fill("lunch");
  await expect(dialog.getByRole("link", { name: "Lunch at San Miguel" })).toBeVisible();
  await expect(dialog.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(dialog.locator(".chulapa-search-results img")).toHaveCount(0);
});

test("finds approximate and multi-word matches with Fuse.js", async ({ page }) => {
  await page.goto(`${fuse}test/search/?q=mercat`);
  await expect(page.getByRole("status")).toHaveText(/^\d+ results?$/);
  await page.goto(`${fuse}test/search/?q=market%20stalls`);
  const results = page.getByRole("list", { name: "Search results" });
  await expect(results.getByRole("link", { name: "A guide to the market" })).toBeVisible();
  expect(await results.getByRole("listitem").count()).toBeGreaterThan(1);
});

test("matches prefixes and typos with MiniSearch", async ({ page }) => {
  const results = page.getByRole("list", { name: "Search results" });
  // The word being typed matches as a prefix, and every word must match.
  await page.goto(`${minisearch}test/search/?q=covered%20mark`);
  await expect(results.getByRole("link", { name: "A guide to Madrid’s covered markets" })).toBeVisible();
  await expect(results.locator("mark").first()).toHaveText(/^(covered|markets)$/i);
  // A trailing space ends the word, so it no longer matches as a prefix.
  const box = page.getByRole("searchbox", { name: "Search the market" });
  await box.fill("covered mark ");
  await expect(page.getByRole("status")).toHaveText("No results for “covered mark”");
  // A typo in a longer word still matches.
  await page.goto(`${minisearch}test/search/?q=covred`);
  await expect(results.getByRole("link", { name: "A guide to Madrid’s covered markets" })).toBeVisible();
});

test("tries the search again after the index fails to load", async ({ page }) => {
  await page.route("**/assets/search.json", (route) => route.abort(), { times: 1 });
  await page.goto(`${minisearch}test/search/?q=tapas`);
  const box = page.getByRole("searchbox", { name: "Search the market" });
  await expect(page.getByRole("status")).toHaveText("Search is not available right now.");
  await box.fill("tapas near");
  await expect(page.getByRole("list", { name: "Search results" }).getByRole("link", { name: "Tapas near the markets" })).toBeVisible();
});

for (const [engine, site] of [["Fuse.js", fuse], ["MiniSearch", minisearch]]) {
  test(`ignores accents and marks the accented word with ${engine}`, async ({ page }) => {
    await page.goto(`${site}test/search/?q=lavapies`);
    const title = page.getByRole("list", { name: "Search results" }).getByRole("link", { name: "Walking around Lavapiés" });
    await expect(title).toBeVisible();
    await expect(title.locator("mark")).toHaveText("Lavapiés");
  });
}

test("tries Fuse.js again after it fails to load", async ({ page }) => {
  await page.route("**/fuse.js@*/dist/fuse.min.mjs", (route) => route.abort(), { times: 1 });
  await page.goto(`${fuse}test/search/?q=tapas`);
  const box = page.getByRole("searchbox", { name: "Search the market" });
  await expect(page.getByRole("status")).toHaveText("Search is not available right now.");
  await box.fill("tapas near");
  await expect(page.getByRole("list", { name: "Search results" }).getByRole("link", { name: "Tapas near the markets" })).toBeVisible();
});

test("keeps the series navigation out of the index", async ({ request }) => {
  const documents = await (await request.get(`${fuse}assets/search.json`)).json();
  const start = documents.find(({ url }) => url.endsWith("/test/series/walk-start/"));
  // The page's own text, without the panel's labels, counters and links.
  expect(start.content).toContain("The first stop of the market walk");
  expect(start.content).not.toContain("Part 1 of 4");
  expect(start.content).not.toContain("Series index");
  // Nor in the automatic excerpt of a post that starts with the panel.
  const post = documents.find(({ url }) => url.endsWith("/test/posts/night-taxi/"));
  expect(post.excerpt).toBe("Related card fixture with a header image only.");
});

test("lists a page's lighter image as its thumbnail", async ({ request }) => {
  const documents = await (await request.get(`${fuse}assets/search.json`)).json();
  const image = (page) => documents.find(({ url }) => url.endsWith(page)).img;
  expect(image("/test/posts/night-taxi/")).toMatch(/juan-gomez-small\.webp$/);
  expect(image("/test/posts/san-miguel/")).toMatch(/juan-gomez-XO3v5IAeAR4-unsplash\.jpg$/);
});

test("shows a page's lighter image in Algolia results", async ({ page }) => {
  const header_image = "/assets/img/kitchen-sink/harbor.webp";
  const image_small = "/test/assets/img/juan-gomez-small.webp";
  await page.route("https://fixture-dsn.algolia.net/1/indexes/test%20records/query", (route) => route.fulfill({
    json: {
      nbHits: 3,
      hits: [
        { url: "/test/posts/tapas/", title: "Both images", header_image, image_small },
        { url: "/test/posts/lavapies/", title: "Original only", header_image },
        { url: "/test/posts/night-taxi/", title: "Copy without an original", image_small },
      ],
    },
  }));
  await page.goto(`${algolia}test/search/?q=tapas`);
  const image = (name) => page.getByRole("listitem").filter({ hasText: name }).locator("img");
  await expect(image("Both images")).toHaveAttribute("src", /juan-gomez-small\.webp$/);
  await expect(image("Original only")).toHaveAttribute("src", /harbor\.webp$/);
  await expect(page.getByText("Copy without an original")).toBeVisible();
  await expect(image("Copy without an original")).toHaveCount(0);
});

test("searches from the 404 page", async ({ page }) => {
  await page.goto(`${minisearch}404.html`);
  // As in chulapa, the search sits under the closest-page suggestion.
  await expect(page.getByRole("heading", { level: 2, name: "Search the market" })).toBeVisible();
  const box = page.getByRole("searchbox", { name: "Search the market" });
  await box.fill("market");
  const results = page.getByRole("list", { name: "Search results" });
  await expect(results.getByRole("listitem")).toHaveCount(8);
  await expect(page.getByRole("link", { name: "See all results" })).toHaveAttribute("href", /\/test\/search\/\?q=market$/);
  // The inline box leaves the page's address alone.
  await expect(page).toHaveURL(/\/404\.html$/);
  await expect(page.locator("#chulapa-search-inline-input")).toHaveCount(1);
});

for (const firstProvider of ["fusejs", "minisearch"]) {
  test(`keeps each search include's engine and index when ${firstProvider} loads first`, async ({ page }) => {
    const libraries = new Set();
    page.on("request", (request) => {
      const library = new URL(request.url()).pathname.match(/\/npm\/(fuse\.js|minisearch)@/);
      if (library) libraries.add(library[1]);
    });
    await page.goto(`${minisearch}test/search-includes/`);
    const fuseBox = page.locator('main [data-chulapa-search="fusejs"]');
    await expect(fuseBox).toHaveAttribute("data-mode", "page");
    await expect(fuseBox.getByText("Powered by Fuse.js")).toBeVisible();
    const localBoxes = page.locator('main [data-chulapa-search="minisearch"]');
    const localBox = localBoxes.first();
    await expect(localBox).toHaveAttribute("data-mode", "inline");

    const boxesWithCustomIndex = [fuseBox, localBoxes.nth(1)];
    if (firstProvider === "minisearch") boxesWithCustomIndex.reverse();
    for (const box of boxesWithCustomIndex) {
      await box.getByRole("searchbox", { name: "Search the market" }).fill("tapas");
      await expect(box.getByRole("status")).toHaveText("1 result");
      await expect(box.getByRole("link", { name: "Tapas from the custom index" })).toBeVisible();
    }
    expect(libraries).toEqual(new Set(["fuse.js", "minisearch"]));
    await localBox.getByRole("searchbox", { name: "Search the market" }).fill("tapas");
    await expect(localBox.getByRole("status")).toHaveText(/^\d+ results?$/);
    await expect(localBox.getByRole("link", { name: "Tapas near the markets" })).toBeVisible();

    const ids = await page.locator("main [data-chulapa-search] [id]").evaluateAll((elements) => elements.map((element) => element.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
}

test("runs a standalone include without site-wide search", async ({ page }) => {
  await page.goto("test/search-includes/");
  const box = page.locator('[data-chulapa-search="fusejs"]');
  await expect(page.locator("[data-chulapa-search]")).toHaveCount(1);
  await expect(page.locator(".chulapa-search-toggle")).toHaveCount(0);
  await expect(page.locator('script[src$="/chulapa_search.js"]')).toHaveCount(1);
  await box.getByRole("searchbox", { name: "Search" }).fill("tapas");
  await expect(box.getByRole("link", { name: "Tapas from the custom index" })).toBeVisible();
});

test("writes the search messages in the page language", async ({ page }) => {
  await page.goto("test/search-es/");
  const box = page.locator("main [data-chulapa-search]");
  await expect(box.getByText("Con la tecnología de Fuse.js")).toBeVisible();
  const input = box.getByRole("searchbox", { name: "Buscar" });
  await input.fill("tapas");
  await expect(box.getByRole("status")).toHaveText("1 resultado");
  await expect(box.getByRole("list", { name: "Resultados de la búsqueda" })).toBeVisible();
  await input.fill("qwxz");
  await expect(box.getByRole("status")).toHaveText("No hay resultados para «qwxz»");
});

test("opens the search page without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(post(fuse));
  await page.getByRole("link", { name: "Search the market" }).click();
  await expect(page).toHaveURL(/\/test\/search\/$/);
  await expect(page.getByRole("searchbox", { name: "Search the market" })).toBeVisible();
  // Playwright's text selectors skip the contents of noscript.
  const notice = page.locator("main noscript p");
  await expect(notice).toHaveText("Enable JavaScript to search this site.");
  await expect(notice).toBeVisible();
  await context.close();
});

test("keeps the search icon beside the menu button on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(post(fuse));
  const toggle = await page.getByRole("link", { name: "Search the market" }).boundingBox();
  const menu = await page.getByRole("button", { name: "Toggle navigation" }).boundingBox();
  expect(Math.abs(toggle.y - menu.y)).toBeLessThanOrEqual(2);
  expect(toggle.x + toggle.width).toBeLessThanOrEqual(menu.x);
  await page.getByRole("link", { name: "Search the market" }).click();
  // The dialog fills a phone screen.
  const dialog = await page.getByRole("dialog", { name: "Search the market" }).boundingBox();
  expect(Math.round(dialog.width)).toBe(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("keeps the search readable in both color modes", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${fuse}test/search/?q=tapas`);
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    const results = page.getByRole("list", { name: "Search results" });
    for (const [label, target] of [
      ["count", page.getByRole("status")],
      ["title", results.getByRole("link").first()],
      ["snippet", results.locator("p").first()],
      ["mark", results.locator("mark").first()],
      ["attribution", page.getByText("Powered by Fuse.js")],
    ]) {
      await expect(target, `${mode} ${label}`).toBeVisible();
      expect((await readContrast(target)).text, `${mode} ${label}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("keeps local title formatting and highlight positions across HTML entities", async ({ page }) => {
  await page.route(/\/assets\/search\.json$/, (route) => route.fulfill({
    json: [
      {
        url: "/test/posts/tapas/",
        title: "Tools &amp; group_by",
        title_html: '<p>Tools &amp; <code data-fixture="remove">group_by</code></p>',
      },
    ],
  }));
  await page.goto(`${minisearch}test/search/?q=group`);
  const heading = page.getByRole("link", { name: "Tools & group_by" });
  await expect(heading.locator("code mark")).toHaveText("group");
  await expect(heading.locator("code[data-fixture]")).toHaveCount(0);
});

test("indexes only the pages search should list", async ({ page, request }) => {
  const documents = await (await request.get(`${fuse}assets/search.json`)).json();
  const suggestions = await (await request.get(`${fuse}assets/search-suggestions.json`)).json();
  expect(suggestions).toEqual(documents.slice(0, 4));
  const urls = documents.map(({ url }) => url);
  expect(urls).toContain("/chulapa2/test/search-fuse/test/posts/tapas/");
  expect(documents.find(({ url }) => url.endsWith("/test/posts/tapas/"))).toMatchObject({
    title: "Tapas near the markets",
    title_html: expect.stringContaining("<em>Tapas</em>"),
  });
  expect(documents.find(({ url }) => url.endsWith("/test/posts/opening-hours/"))).not.toHaveProperty("title_html");
  // include_on_search: false, a noindex page, the search and subscription pages and paginated copies stay out.
  for (const left of ["/test/search-hidden/", "/subscribe/", "/404.html", "/test/search/", "/test/blog/page2/"]) {
    expect(urls.some((url) => url.endsWith(left)), left).toBe(false);
  }
  expect(urls.filter((url) => url.endsWith("/test/blog/"))).toHaveLength(1);
  // No Liquid tag survives in the text.
  expect(documents.some(({ content }) => /\{%|\{\{/.test(content))).toBe(false);

  // Without search.provider, the site has no search and an empty index.
  await page.goto("test/posts/tapas/");
  await expect(page.locator(".chulapa-search-toggle")).toHaveCount(0);
  expect(await (await request.get("assets/search.json")).json()).toEqual([]);
});
