import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";
import { markerTransform } from "./disclosure.mjs";

// Buttons animate their color when the color mode changes; read the final one.
test.use({ reducedMotion: "reduce" });

// The index nav sits in a closed <details>, so match its label rather than its role.
const series = (page, name) => page.locator(".chulapa-series").filter({ has: page.locator(`nav[aria-label="${name}"]`) });

test("emits structured series data from chapter membership", async ({ page }) => {
  const seriesNodes = async () => {
    const script = page.locator('head script[type="application/ld+json"]');
    const data = JSON.parse(await script.textContent());
    return data["@graph"].filter((node) => node["@type"] === "CreativeWorkSeries");
  };
  await page.goto("test/series/walk-start/");
  const start = page.url();
  const nodes = await seriesNodes();
  expect(nodes.map(({ name }) => name)).toEqual(["A walk through the markets", "Tapas tour"]);
  for (const node of nodes) {
    const chapters = await series(page, node.name).locator(".chulapa-series-item").evaluateAll((items) =>
      items.map((item) => item.href ?? location.href));
    expect(node.hasPart).toEqual(chapters.map((url) => ({ "@id": url })));
  }
  // The page links back to each series it belongs to (#147).
  const graph = JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent())["@graph"];
  const webPage = graph.find((node) => node["@type"] === "WebPage");
  const website = { "@id": new URL("../../../#website", start).href };
  expect(webPage.isPartOf).toEqual([website, ...nodes.map((node) => ({ "@id": node["@id"] }))]);
  await page.goto(new URL("../walk-middle/", start).href);
  expect((await seriesNodes())[0]).toEqual(nodes[0]);
  await page.goto(new URL("../tapas-first/", start).href);
  await expect(page.locator(".chulapa-series")).toHaveCount(0);
  expect(await seriesNodes()).toEqual([nodes[1]]);
  for (const path of ["walk-unordered", "filtered"]) {
    await page.goto(new URL(`../${path}/`, start).href);
    expect(await seriesNodes()).toEqual([]);
  }
});

test("links a post to its series from the article (#147)", async ({ page }) => {
  await page.goto("test/posts/night-taxi/");
  const graph = JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent())["@graph"];
  const article = graph.find((node) => node["@type"] === "BlogPosting");
  const [node] = graph.filter((entry) => entry["@type"] === "CreativeWorkSeries");
  expect(node.name).toBe("A night out");
  expect(article.isPartOf).toEqual([{ "@id": node["@id"] }]);
  expect(node.hasPart).toContainEqual({ "@id": article["@id"] });
  // The web page belongs to the website alone; the article joins the series.
  expect(graph.find((entry) => entry["@type"] === "WebPage").isPartOf).toEqual({ "@id": new URL("../../../#website", page.url()).href });
});

test("summarizes a post that starts with its series panel by its own text", async ({ page }) => {
  const summary = "Related card fixture with a header image only.";
  await page.goto("test/blog/");
  const card = page.locator(".chulapa-indexcard").filter({ hasText: "Taxis after dinner" });
  await expect(card.locator(".p-summary")).toHaveText(summary);
  await page.goto("test/posts/night-taxi/");
  await expect(page.locator(".chulapa-series")).toBeVisible();
  for (const name of ['name="description"', 'property="og:description"']) {
    await expect(page.locator(`head meta[${name}]`)).toHaveAttribute("content", summary);
  }
});

test("shows a page's position in each of its series", async ({ page }) => {
  await page.goto("test/series/walk-start/");
  // Two series side by side; the blank-labelled one stays hidden.
  await expect(page.locator(".chulapa-series-indices")).toHaveClass(/(^| )lg:grid-cols-2( |$)/);
  await expect(page.locator(".chulapa-series")).toHaveCount(2);

  const walk = series(page, "A walk through the markets");
  // The label renders Markdown; accessible names use its text.
  await expect(walk.locator("p em")).toHaveText("markets");
  await expect(walk.getByText("Part 1 of 4")).toBeVisible();
  await expect(walk.locator("progress")).toHaveAttribute("aria-label", "A walk through the markets progress, Part 1 of 4");
  const unavailablePrevious = walk.getByRole("link", { name: "Previous", exact: true });
  const nextChapter = walk.getByRole("link", { name: /^Next\W+walk middle$/ });
  await expect(unavailablePrevious).toBeDisabled();
  await expect(unavailablePrevious).not.toHaveAttribute("href");
  await expect(nextChapter).toHaveAttribute("href", /\/test\/series\/walk-middle\/$/);
  await nextChapter.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(unavailablePrevious).not.toBeFocused();
  // Previous and next share one width; the step that does not apply looks disabled.
  const [previous, next] = await walk.locator(".chulapa-series-link").evaluateAll((links) =>
    links.map((link) => {
      const style = getComputedStyle(link);
      return { width: link.getBoundingClientRect().width, color: style.color, cursor: style.cursor };
    }));
  expect(previous.width).toBeCloseTo(next.width, 0);
  expect(previous.color).not.toBe(next.color);
  expect(previous.cursor).toBe("not-allowed");

  // The index opens from the keyboard: integer orders, URL order for ties, and
  // a filename for the untitled chapter. A string order leaves a page out.
  const index = walk.getByRole("navigation", { name: "A walk through the markets", exact: true });
  await expect(index).toBeHidden();
  await walk.locator("summary").focus();
  await page.keyboard.press("Enter");
  // The chevron turns to point down at the open index.
  await expect.poll(() => markerTransform(walk.locator("summary"))).toBe("matrix(0, 1, -1, 0, 0, 0)");
  await expect(index.locator("li")).toHaveText(["Start at the Plaza Mayor", "walk middle", "A detour through La Latina", "End at San Miguel"]);
  await expect(index.locator('[aria-current="page"]')).toHaveText("Start at the Plaza Mayor");
  // As in chulapa, bold marks only the current chapter.
  await expect(index.locator('[aria-current="page"]')).toHaveCSS("font-weight", "700");
  await expect(index.getByRole("link").first()).toHaveCSS("font-weight", "400");

  // The tapas tour's own counter and index labels.
  const tapas = series(page, "Tapas tour");
  await expect(tapas.getByText("Stop 2 of 2")).toBeVisible();
  await expect(tapas.locator("summary")).toHaveText("Stops: Tapas tour");
  const previousChapter = tapas.getByRole("link", { name: /^Previous\W+Tapas at the market bars$/ });
  await expect(previousChapter).toBeVisible();
  const unavailableNext = tapas.getByRole("link", { name: "Next", exact: true });
  await expect(unavailableNext).toBeDisabled();
  await expect(unavailableNext).not.toHaveAttribute("href");
  await previousChapter.focus();
  await page.keyboard.press("Tab");
  await expect(tapas.locator("summary")).toBeFocused();
});

test("moves through a series and reports duplicate orders", async ({ page }) => {
  await page.goto("test/series/walk-middle/");
  const walk = series(page, "A walk through the markets");
  // A repeated series ID keeps its first entry.
  await expect(walk.getByText("Part 2 of 4")).toBeVisible();
  await walk.getByRole("link", { name: /^Next/ }).click();
  await expect(page).toHaveURL(/\/test\/series\/walk-detour\/$/);
  await series(page, "A walk through the markets").getByRole("link", { name: /^Next/ }).click();
  await expect(page).toHaveURL(/\/test\/series\/walk-end\/$/);
  // The one-page series stays hidden, and the tie leaves an HTML comment.
  await expect(page.locator(".chulapa-series")).toHaveCount(1);
  expect(await page.content()).toContain('<!-- Series "market-walk" has duplicate order 30 in test/series/walk-detour.md, test/series/walk-end.md. -->');

  await page.goto("test/series/walk-unordered/");
  await expect(page.locator(".chulapa-series")).toHaveCount(0);
});

test("shows one series of another page with series_page and series_id", async ({ page }) => {
  await page.goto("test/series/filtered/");
  await expect(page.locator(".chulapa-series")).toHaveCount(1);
  await expect(page.getByText("Stop 2 of 2")).toBeVisible();
  await expect(page.locator('[aria-current="page"]')).toHaveText("Start at the Plaza Mayor");
});

test("keeps the series readable in both color modes at every width", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/dual/test/series/walk-start/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width < 1024) {
      await expect(page.locator(".chulapa-series-indices")).toHaveCSS("grid-template-columns", /^\d+(\.\d+)?px$/);
      continue;
    }
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
      const walk = series(page, "A walk through the markets");
      for (const [label, target] of [["label", walk.locator("p").first()], ["position", walk.getByText("Part 1 of 4")], ["next", walk.getByRole("link", { name: /^Next/ })], ["summary", walk.locator("summary")]]) {
        expect((await readContrast(target)).text, `${mode} ${label}`).toBeGreaterThanOrEqual(4.5);
      }
      // The progress fill stands out from its track.
      const [fill, track] = await walk.locator("progress").evaluate((bar) => {
        const style = getComputedStyle(bar);
        return [style.color, style.backgroundColor];
      });
      expect(fill, mode).not.toBe(track);
    }
  }
});

test("keeps the series readable with a customized Auto Themer palette", async ({ page }) => {
  await page.goto("test/dual/test/series/walk-start/");
  await colorMode(page).choose("dark");
  await page.locator("html").evaluate((root) => {
    root.style.setProperty("--bs-primary-base", "#000000");
    root.style.setProperty("--bs-bg-3", "oklch(40% 0 0)");
  });
  const bar = series(page, "A walk through the markets").getByRole("progressbar");
  expect((await readContrast(bar)).text).toBeGreaterThanOrEqual(3);
});
