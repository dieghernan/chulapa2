import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";
import { markerTransform } from "./disclosure.mjs";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const reference = (page) => page.locator(".chulapa-citation-text");
const normalized = (locator) => locator.evaluate((element) => element.textContent.replace(/\s+/g, " ").trim());
// Windows hands the clipboard back with CRLF line endings.
const clipboard = async (page) => (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
const scholar = (page) => page.locator('meta[name^="citation_"]').evaluateAll((tags) => tags.map((tag) => [tag.name, tag.content]));

test("cites a journal article in APA and BibTeX, with Google Scholar tags", async ({ page }) => {
  await page.goto("test/article/citation/");
  const block = page.getByRole("region", { name: "How to cite this post" });
  await expect(reference(page)).toHaveAttribute("lang", "en");
  expect(await normalized(reference(page))).toBe(
    "García López, A. M., van Gogh, J.-L., & Terrain Research Group. (2022). R & Python: 100% {terrain}_maps. Terrain Studies, 4(2), 15–21. https://doi.org/10.1234/hills",
  );
  // APA italicizes the journal and volume, and links the DOI.
  await expect(reference(page).locator("cite")).toHaveText("Terrain Studies");
  await expect(reference(page).locator("em")).toHaveText("4");
  await expect(reference(page).getByRole("link")).toHaveAttribute("href", "https://doi.org/10.1234/hills");

  // The BibTeX entry opens from the keyboard and copies with the code button.
  const code = block.locator("pre code");
  await expect(code).toBeHidden();
  await block.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(code).toBeVisible();
  // The same chevron as the series index turns to point down.
  await expect.poll(() => markerTransform(block.locator("summary"))).toBe("matrix(0, 1, -1, 0, 0, 0)");
  const bibtex = [
    "@article{hillshade-2022,",
    "  author = {García López, Ana María and van Gogh, Jean-Luc and {Terrain Research Group}},",
    String.raw`  title = {R \& Python: 100\% {terrain}\_maps},`,
    "  year = {2022},",
    "  month = mar,",
    "  journal = {Terrain Studies},",
    "  volume = {4},",
    "  number = {2},",
    "  pages = {15--21},",
    "  doi = {10.1234/hills},",
    "  url = {https://example.org/articles/hills/},",
    "}",
  ].join("\n");
  await expect(code).toHaveText(bibtex);
  await page.keyboard.press("Tab");
  await expect(block.getByRole("button", { name: "Copy code to clipboard" })).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await clipboard(page)).toBe(bibtex);

  expect(await scholar(page)).toEqual([
    ["citation_title", "R & Python: 100% {terrain}_maps"],
    ["citation_author", "Ana María García López"],
    ["citation_author", "Jean-Luc van Gogh"],
    ["citation_author", "Terrain Research Group"],
    ["citation_publication_date", "2022/03/15"],
    ["citation_fulltext_html_url", "https://example.org/articles/hills/"],
    ["citation_pdf_url", "https://example.org/articles/hills.pdf"],
    ["citation_keywords", "terrain; hillshade"],
    ["citation_journal_title", "Terrain Studies"],
    ["citation_volume", "4"],
    ["citation_issue", "2"],
    ["citation_doi", "10.1234/hills"],
    ["citation_firstpage", "15"],
    ["citation_lastpage", "21"],
  ]);
});

test("cites a data set with its version and type of work", async ({ page }) => {
  await page.goto("test/article/citation-dataset/");
  expect(await normalized(reference(page))).toBe(
    "García, A. (2026). Postal codes of the valley (Version 1.0.0) [Data set]. Zenodo. https://doi.org/10.1234/valley",
  );
  await expect(reference(page).locator("cite")).toHaveText("Postal codes of the valley");
  const code = page.locator(".chulapa-citation pre code");
  await expect(code).toContainText("howpublished = {Zenodo},\n  version = {1.0.0},\n  note = {Data set},\n  doi = {10.1234/valley},");
});

test("cites a post from its date, title and site author when the page author is a string", async ({ page }) => {
  await page.goto("test/posts/tapas/");
  const url = page.url();
  // A blog post: plain title, italic blog name, the Markdown stripped from the title.
  expect(await normalized(reference(page))).toBe(`Fixture Author. (2026, March 20). Tapas near the markets. chulapa2. ${url}`);
  await expect(reference(page).locator("cite")).toHaveText("chulapa2");
  await expect(page.locator(".chulapa-citation pre code")).toContainText("@misc{post20260320-tapas,");
  expect(await scholar(page)).toEqual([
    ["citation_title", "Tapas near the markets"],
    ["citation_author", "Fixture Author"],
    ["citation_publication_date", "2026/03/20"],
    ["citation_fulltext_html_url", url],
  ]);
});

test("gives a cited page's language to Google Scholar and the reference", async ({ page }) => {
  await page.goto("test/article/citation-es/");
  // The labels follow the page; the reference stays in English.
  const block = page.getByRole("region", { name: "Cómo citar esta publicación" });
  await expect(reference(page)).toHaveAttribute("lang", "en");
  // The title keeps the page's language; the site title, the site's.
  await expect(reference(page).locator("[lang]")).toHaveCount(1);
  await expect(reference(page).locator('[lang="es-ES"]')).toHaveText("Horarios de los mercados");
  // BibTeX has no field for a language tag: biblatex's langid needs a babel name.
  await expect(block.locator("pre code")).not.toContainText("lang");
  expect(await scholar(page)).toContainEqual(["citation_language", "es-ES"]);
  // The page's other metadata takes the same language.
  await expect(page.locator("html")).toHaveAttribute("lang", "es-ES");
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "es_ES");
  const graph = JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent())["@graph"];
  expect(graph.filter((node) => node.inLanguage).map((node) => node.inLanguage)).toEqual(["es-ES"]);

  // citation.language names the work's language on any page.
  await page.goto("test/article/citation-language/");
  // The title takes the work's language; the site title stays in English.
  await expect(reference(page).locator("[lang]")).toHaveCount(1);
  await expect(reference(page).locator('[lang="fr"]')).toHaveText("Hours of the city markets");

  // English pages keep their Scholar tags without a language.
  await page.goto("test/posts/tapas/");
  expect((await scholar(page)).map(([name]) => name)).not.toContain("citation_language");
});

test("cites a page without a date, and stays off with citation: false", async ({ page }) => {
  await page.goto("test/article/citation-webpage/");
  const url = page.url();
  // A webpage: italic title, plain site name, n.d. for the missing date.
  expect(await normalized(reference(page))).toBe(`City Council, & Market Board. (n.d.). Opening hours of the city markets. Market {Board. ${url}`);
  await expect(reference(page).locator("cite")).toHaveText("Opening hours of the city markets");
  const code = page.locator(".chulapa-citation pre code");
  await expect(code).toContainText("@misc{a-b,");
  await expect(code).not.toContainText("year");
  // Balanced braces stay for BibTeX, as in the journal title; an unbalanced one is escaped.
  await expect(code).toContainText(String.raw`howpublished = {Market \{Board},`);
  // Without google-scholar, no Scholar tags.
  expect(await scholar(page)).toEqual([]);

  await page.goto("test/article/citation-off/");
  await expect(page.locator(".chulapa-citation")).toHaveCount(0);
  expect(await scholar(page)).toEqual([]);
});

test("keeps the citation readable in both color modes", async ({ page }) => {
  await page.goto("test/dual/test/article/citation/");
  const block = page.locator(".chulapa-citation");
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    for (const target of [block.locator("h2"), block.locator("p").first(), reference(page), reference(page).getByRole("link"), block.locator("summary")]) {
      expect((await readContrast(target)).text, mode).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("adds Scholar tags wherever the block shows, and keeps the block out of the contents", async ({ page }) => {
  // landingpage builds on default, so it gets the block and the tags.
  await page.goto("test/article/citation-landing/");
  await expect(page.locator(".chulapa-citation")).toHaveCount(1);
  expect(await scholar(page)).toContainEqual(["citation_title", "A citable landing page"]);

  // The block follows the content, so the table of contents and the heading
  // permalinks leave its heading out.
  await page.goto("test/article/sink/");
  await expect(page.locator(".chulapa-citation")).toHaveCount(1);
  await expect(page.locator("#chulapa-toc")).not.toContainText("How to cite this post");
  await expect(page.locator("#chulapa-citation-label .chulapa-heading-anchor")).toHaveCount(0);
});
