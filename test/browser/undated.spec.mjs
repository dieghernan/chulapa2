import { expect, test } from "@playwright/test";

// Jekyll dates an undated collection document with the build time. These
// pages, in the archive build's notes collection, treat that date as none.
const notes = "test/archive-notes/test/";

test("leaves the date out of an undated document's header (#205)", async ({ page }) => {
  await page.goto(`${notes}notes/stall-list/`);
  await expect(page.getByRole("heading", { level: 1, name: "The full list of stalls" })).toBeVisible();
  // Only the related cards, which are dated notes, show dates.
  const headerDates = () => page.locator("main time").evaluateAll((times) => times.filter((time) => !time.closest("nav")).length);
  expect(await headerDates()).toBe(0);
  // A dated note with the same options shows its date.
  await page.goto(`${notes}notes/market-map/`);
  expect(await headerDates()).toBeGreaterThan(0);
  await expect(page.locator("main time").first()).toHaveAttribute("datetime", /^2026-05-20T/);
});

test("recommends undated documents last and without a date (#205)", async ({ page }) => {
  await page.goto(`${notes}notes/stall-hours/`);
  const related = page.getByRole("navigation", { name: "Related articles" });
  const cards = related.locator(".card");
  await expect(cards.locator(".card-title")).toHaveText(["A map of the market stalls", "The full list of stalls"]);
  await expect(cards.first().locator("time")).toHaveCount(1);
  await expect(cards.last().locator("time")).toHaveCount(0);
});

test("lists undated documents last in the clouds, without a date", async ({ page }) => {
  await page.goto(`${notes}notes-tags/`);
  const stalls = page.locator('section[id="stalls"]');
  await expect(stalls.locator("h3")).toHaveText([
    "A map of the market stalls", "When the stalls open", "The full list of stalls",
  ]);
  const entries = stalls.locator(".chulapa-cloud-entry");
  await expect(entries.first().locator("time")).toHaveCount(1);
  await expect(entries.last().locator("time")).toHaveCount(0);
});
