import { expect, test } from "@playwright/test";
import { readContrast } from "./contrast.mjs";

test("groups every dated document by year and month, as chulapa's archive", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    // The build with a second collection, so rows name their collection.
    await page.goto("test/archive-notes/test/archive/");
    const years = page.getByRole("navigation", { name: "Years" });
    // chulapa's ids, so existing links to #years and #2026 keep working.
    await expect(page.locator("#years")).toHaveCount(1);
    const year = years.getByRole("link", { name: /^2026/ });
    await expect(year).toHaveAttribute("href", "#2026");
    const section = page.locator('section[id="2026"]');
    const rows = section.locator(".chulapa-simplelist-item");
    await expect(year.locator(".badge")).toContainText(String(await rows.count()));
    await expect(section.getByRole("heading", { level: 2, name: "2026" })).toBeVisible();
    await expect(section.getByRole("heading", { level: 3, name: "June" })).toBeVisible();
    // Newest first, with chulapa's short date under the month.
    const first = rows.first();
    await expect(first.getByRole("heading", { level: 4 })).toHaveText("What things cost at the market");
    await expect(first.locator("time")).toHaveText("Saturday, 20");
    // Several collections, so each row names its collection.
    await expect(section.locator(".badge", { hasText: "notes" })).toHaveCount(1);
    // The preferred false value overrides the legacy true value.
    await expect(page.getByText("The full list of stalls")).toHaveCount(0);
    await expect(page.locator("#NA")).toHaveCount(0);
    // The thumbnail is a mouse shortcut: the title is the row's only keyboard link.
    const thumb = section.locator(".chulapa-simplelist-thumb").first();
    await expect(thumb).toHaveAttribute("tabindex", "-1");
    await expect(thumb).toHaveAttribute("aria-hidden", "true");
    await expect(thumb.locator("img")).toHaveAttribute("alt", "");
    // A fixed 7.5rem by 4rem strip that stays inside its row.
    const [image, row] = await Promise.all([thumb.locator("img").boundingBox(), thumb.locator("xpath=ancestor::li[1]").boundingBox()]);
    expect(image.width).toBeLessThanOrEqual(120);
    expect(Math.round(image.height)).toBe(64);
    expect(image.y + image.height).toBeLessThanOrEqual(row.y + row.height + 1);
    for (const target of [year, first.locator(".p-name .u-url"), first.locator("time")]) {
      expect((await readContrast(target)).text).toBeGreaterThanOrEqual(4.5);
    }
    await expect(section.getByRole("link", { name: "Back to the years" })).toHaveAttribute("href", "#years");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("lists undated documents in chulapa's NA group with include_missdates", async ({ page }) => {
  await page.goto("test/archive-notes/test/archive-undated/");
  const years = page.getByRole("navigation", { name: "Years" });
  await expect(years.getByRole("link", { name: /^Undated/ })).toHaveAttribute("href", "#NA");
  const undated = page.locator('section[id="NA"]');
  await expect(undated.getByRole("heading", { level: 2, name: "Undated" })).toBeVisible();
  await expect(undated.getByRole("heading", { level: 3 })).toHaveText(["The full list of stalls"]);
  await expect(undated.locator("time")).toHaveCount(0);
  // One collection, so the rows leave out the collection name.
  await expect(page.locator(".chulapa-simplelist .badge")).toHaveCount(0);
});

test("shows a sorted, limited collection index as chulapa's indexcategory", async ({ page }) => {
  await page.goto("test/indexcategory/");
  // index_sort: title, ascending as Liquid sorts the raw titles, and index_items: 3.
  await expect(page.locator(".chulapa-indexcard .p-name .u-url")).toHaveText([
    "Tapas near the markets",
    "A guide to Madrid’s covered markets",
    /^A long title for the newest post/,
  ]);
});

test("lists documents with chulapa's simplelist include", async ({ page }) => {
  await page.goto("test/snippets/simplelist/");
  const rows = page.locator(".chulapa-simplelist-item");
  await expect(rows).toHaveCount(4);
  await expect(rows.first().getByRole("heading", { level: 2 })).toHaveText("What things cost at the market");
  // The full date, and a short line between rows, as in chulapa.
  await expect(rows.first().locator("time")).toHaveText("Saturday, 20, June 2026");
  const divider = (row) => row.evaluate((element) => getComputedStyle(element, "::after").borderTopStyle);
  expect(await divider(rows.first())).toBe("solid");
  expect(await divider(rows.last())).toBe("none");
});
