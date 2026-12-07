import { expect, test } from "@playwright/test";

// Keep the tests offline: the players' own pages are not under test.
test.beforeEach(async ({ page }) => {
  await page.route(/(youtube-nocookie|vimeo|spotify|archive|dailymotion|bilibili|drive\.google)\.(com|org)/, (route) => route.abort());
});

test("loads MathJax only on pages that opt in and keeps the formula source", async ({ request }) => {
  const enabled = await request.get("test/snippets/mathjax/");
  expect(enabled.ok()).toBe(true);
  const source = await enabled.text();
  expect(source).toMatch(/<script defer id="MathJax-script" src="https:\/\/cdn\.jsdelivr\.net\/npm\/mathjax@[^"]+"\s+integrity="sha384-[^"]+" crossorigin="anonymous"><\/script>/);
  expect(source).toContain(String.raw`\(a^2 + b^2\)`);
  expect(source).toContain(String.raw`\[\int_0^1 x\,dx = \frac{1}{2}\]`);

  const disabled = await request.get("test/snippets/media/");
  expect(disabled.ok()).toBe(true);
  expect(await disabled.text()).not.toContain('id="MathJax-script"');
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

  // youtube.html passes the video name through to the player.
  await expect(page.locator('iframe[title="Menorca video"]')).toHaveAttribute("src", /1hXYuWTWVww$/);
  await expect(page.locator('iframe[title="Video from Vimeo"]')).toHaveAttribute("src", "https://player.vimeo.com/video/76979871?dnt=true");

  const file = page.locator("video");
  await expect(file).toHaveAttribute("aria-label", "Betty Boop and Grampy");
  await expect(file).toHaveAttribute("controls", "");

  const videoObjects = page.locator('[itemscope][itemtype="https://schema.org/VideoObject"]');
  await expect(videoObjects).toHaveCount(7);
  await expect(videoObjects.locator('iframe[itemprop="embedUrl"]')).toHaveCount(6);
  await expect(videoObjects.locator('video[itemprop="contentUrl"]')).toHaveCount(1);
  await expect(videoObjects.filter({ has: youtube }).locator('meta[itemprop="name"]'))
    .toHaveAttribute("content", "Menorca - Isla Bonita");
  await expect(videoObjects.filter({ has: page.locator('iframe[title="Video from Vimeo"]') }).locator('meta[itemprop="name"]'))
    .toHaveCount(0);

  // Incomplete embeds render nothing.
  await expect(page.locator("main iframe, main video")).toHaveCount(9);
});

test("emits structured video data for embeds with complete metadata", async ({ page }) => {
  await page.goto("test/snippets/media/");
  const pageGraph = JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent());
  const playerData = page.locator('main script[type="application/ld+json"]');
  await expect(playerData).toHaveCount(2);
  const [youtube, file] = (await playerData.allTextContents()).map((value) => JSON.parse(value));
  const videoIds = await page.locator('[itemtype="https://schema.org/VideoObject"]')
    .evaluateAll((objects) => objects.map((object) => object.getAttribute("itemid")));
  expect(videoIds).toContain(youtube["@id"]);
  expect(videoIds).toContain(file["@id"]);
  const fileMetadata = page.locator('[itemtype="https://schema.org/VideoObject"]').filter({ has: page.locator("video") });
  await expect(fileMetadata.locator('[itemprop="uploadDate"]')).toHaveAttribute("content", "2020-05-01");
  await expect(fileMetadata.locator('[itemprop="thumbnailUrl"]')).toHaveAttribute("href", file.thumbnailUrl);
  const webpage = { "@id": pageGraph["@graph"][0]["@id"] };
  expect(youtube).toMatchObject({
    "@type": "VideoObject",
    isPartOf: webpage,
    embedUrl: "https://www.youtube-nocookie.com/embed/1hXYuWTWVww",
    thumbnailUrl: "https://i.ytimg.com/vi/1hXYuWTWVww/hqdefault.jpg",
    name: "Menorca video",
    description: "A visit to </script> Menorca.",
    duration: "PT3M",
  });
  expect(new Date(youtube.uploadDate).toISOString()).toBe("2020-05-01T10:00:00.000Z");
  expect(file).toMatchObject({
    "@type": "VideoObject",
    isPartOf: webpage,
    contentUrl: "https://archive.org/download/bb_and_grampy/bb_and_grampy_512kb.mp4",
    thumbnailUrl: new URL("../../../test/assets/img/kitchen-sink/harbor.webp", page.url()).href,
    uploadDate: "2020-05-01",
  });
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
