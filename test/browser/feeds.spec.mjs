import { expect, test } from "@playwright/test";

const preview = "test/archive-notes/";
const formats = {
  "atom.xml": "application/atom+xml",
  "rss.xml": "application/rss+xml",
  "feed.json": "application/feed+json",
};

test("keeps the feed entry IDs, order, and canonical URLs from Chulapa", async ({ baseURL, page, request }) => {
  const home = new URL(preview, baseURL).href;
  const note = home + "test/notes/market-map/";
  const canonical = note + "?label=a%26b&view=full";
  const tapas = home + "test/posts/tapas/";
  const noteSummary = "A note from the archive fixture, in its own collection.";
  const titles = ["A map of the market stalls", "Tapas near the markets"];

  for (const [file, root] of [["atom.xml", "feed"], ["rss.xml", "rss"]]) {
    const response = await request.get(preview + file);
    await expect(response).toBeOK();
    const xml = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, "application/xml");
      return {
        root: doc.documentElement.localName,
        self: doc.querySelector('link[rel="self"]')?.getAttribute("href"),
        guidPermalinks: Array.from(doc.querySelectorAll("item > guid"), (guid) => guid.getAttribute("isPermaLink")),
        entryLanguages: Array.from(doc.querySelectorAll("entry"), (entry) => entry.getAttribute("xml:lang")),
        entries: Array.from(doc.querySelectorAll("entry, item"), (entry) => ({
          title: entry.querySelector("title").textContent,
          id: entry.querySelector("id, guid").textContent,
          summary: entry.querySelector("summary, description").textContent,
          url: entry.querySelector("link").getAttribute("href") ?? entry.querySelector("link").textContent,
        })),
      };
    }, await response.text());
    expect(xml.root).toBe(root);
    // An entry in a language other than the site's says so in Atom.
    if (root === "feed") expect(xml.entryLanguages).toEqual(["en-GB", null]);
    expect(xml.self).toBe(home + file);
    if (root === "rss") expect(xml.guidPermalinks).toEqual(["true", "true"]);
    // The note starts with its series panel, which stays out of the summary.
    expect(xml.entries[0].summary).toBe(`<p>${noteSummary}</p>`);
    expect(xml.entries.map(({ title, id, url }) => ({ title, id, url }))).toEqual([
      { title: titles[0], id: root === "rss" ? note : canonical, url: canonical },
      { title: titles[1], id: tapas, url: tapas },
    ]);
  }

  const response = await request.get(preview + "feed.json");
  await expect(response).toBeOK();
  const feed = await response.json();
  expect(feed.version).toBe("https://jsonfeed.org/version/1.1");
  expect(feed.feed_url).toBe(home + "feed.json");
  expect(feed.items.map(({ title, id, url }) => ({ title, id, url }))).toEqual([
    { title: titles[0], id: canonical, url: canonical },
    { title: titles[1], id: tapas, url: tapas },
  ]);
  expect(feed.items[0].authors).toEqual([{ name: "Fixture Author", url: home + "test/article/" }]);
  expect(feed.items[0].summary).toBe(noteSummary);
  expect(feed.items[0].content_html).toContain("A note from the archive fixture");
  expect(feed.items[0].image).toBe(home + "test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg");
  expect(feed.items[1].authors).toEqual([{ name: "Fixture Author", url: home + "test/article/" }]);
  expect(feed.items[1]).not.toHaveProperty("image");
  expect(feed.items[0].language).toBe("en-GB");
  expect(feed.items[1]).not.toHaveProperty("language");
});

test("advertises all three feeds and links to them from the subscription page", async ({ baseURL, page, request }) => {
  const home = new URL(preview, baseURL);
  const response = await request.get(preview + "subscribe/");
  await expect(response).toBeOK();
  const html = await response.text();
  const head = html.split("<head>")[1].split("</head>")[0].trimEnd().split(/\r?\n/).slice(1);
  expect(head.every((line) => line.trim().length > 0)).toBe(true);

  await page.goto(preview + "subscribe/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: "Subscribe" })).toBeVisible();
  await expect(main.getByRole("heading", { level: 2, name: "Recent entries" })).toBeVisible();
  for (const name of ["Atom feed", "RSS feed", "JSON Feed"]) await expect(main.getByRole("link", { name, exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { level: 3 })).toHaveText([
    "A map of the market stalls", "Tapas near the markets",
  ]);
  await expect(main.locator("li", { has: page.getByRole("heading", { level: 3 }) }).first().locator("p")).toHaveText("A note from the archive fixture, in its own collection.");
  for (const [file, type] of Object.entries(formats)) {
    const url = new URL(file, home);
    await expect(page.locator(`head link[rel="alternate"][type="${type}"]`)).toHaveAttribute("href", url.href);
    await expect(main.locator(`a[href="${url.pathname}"]`)).toBeVisible();
    expect(head.filter((line) => line.includes(type))).toEqual([
      expect.stringMatching(/^ {4}<link\b[^>]+>$/),
    ]);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(main).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const [site, label] of [[preview, "Subscribe"], ["test/author-github-fallback/", "Suscribirse"]]) {
  test(`uses the subscription heading in the title and metadata for ${label}`, async ({ page }) => {
    await page.goto(site + "subscribe/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
    const title = label + " · chulapa2";
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
    expect(graph.find((item) => item["@type"] === "WebPage").name).toBe(label);
  });
}
