import { expect, test } from "@playwright/test";

// Keep the tests offline: the players' own pages are not under test.
test.beforeEach(async ({ page }) => {
  await page.route(/(youtube-nocookie|vimeo|spotify|archive)\.(com|org)/, (route) => route.abort());
});

test("embeds lazy, named and responsive video players", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/media/");
  const youtube = page.locator('iframe[title="Menorca - Isla Bonita"]');
  await expect(youtube).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/1hXYuWTWVww");
  await expect(youtube).toHaveAttribute("loading", "lazy");
  await expect(youtube).toHaveAttribute("allowfullscreen", "");
  const box = await youtube.boundingBox();
  expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);

  // youtube.html and a missing name fall back to the provider's name.
  await expect(page.locator('iframe[title="Video from YouTube"]')).toHaveAttribute("src", /1hXYuWTWVww$/);
  await expect(page.locator('iframe[title="Video from Vimeo"]')).toHaveAttribute("src", "https://player.vimeo.com/video/76979871?dnt=true");

  const file = page.locator("video");
  await expect(file).toHaveAttribute("aria-label", "Betty Boop and Grampy");
  await expect(file).toHaveAttribute("controls", "");

  // Incomplete embeds render nothing.
  await expect(page.locator("main iframe, main video")).toHaveCount(6);
});

test("embeds Spotify with a direct link and light frame corners", async ({ page }) => {
  await page.goto("test/snippets/media/");
  const track = page.locator('iframe[title="Belief by John Mayer on Spotify"]');
  await expect(track).toHaveAttribute("src", "https://open.spotify.com/embed/track/51UMKmK4msZFxtUhOu06zs");
  await expect(track).toHaveAttribute("height", "152");
  await expect(page.locator('iframe[title^="Unknown Pleasures"]')).toHaveAttribute("height", "352");
  // A light frame keeps Spotify's rounded corners transparent in dark skins.
  await expect(track).toHaveCSS("color-scheme", "light");

  // The direct link is hidden until it receives keyboard focus.
  const link = page.getByRole("link", { name: "Open Belief by John Mayer on Spotify" });
  await expect(link).toHaveAttribute("href", "https://open.spotify.com/track/51UMKmK4msZFxtUhOu06zs");
  const wrapper = link.locator("xpath=..");
  expect((await wrapper.boundingBox()).width).toBeLessThanOrEqual(1);
  await link.focus();
  expect((await wrapper.boundingBox()).width).toBeGreaterThan(10);
});
