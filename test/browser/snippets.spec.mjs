import { expect, test } from "@playwright/test";

// Keep the tests offline: the players' own pages are not under test.
test.beforeEach(async ({ page }) => {
  await page.route(/(youtube-nocookie|ytimg|vimeo|spotify|archive|dailymotion|bilibili|drive\.google)\.(com|org)/, (route) => route.abort());
});

test("loads MathJax only on pages that opt in and keeps the formula source", async ({ request }) => {
  const enabled = await request.get("test/snippets/mathjax/");
  expect(enabled.ok()).toBe(true);
  const source = await enabled.text();
  expect(source).toMatch(/<script defer id="MathJax-script" src="https:\/\/cdn\.jsdelivr\.net\/npm\/mathjax@[^"]+"\s+integrity="sha384-[^"]+" crossorigin="anonymous"><\/script>/);
  expect(source).not.toContain("/assets/js/ch_ytdefer/ch_ytdefer.js");
  expect(source).toContain(String.raw`\(a^2 + b^2\)`);
  expect(source).toContain(String.raw`\[\int_0^1 x\,dx = \frac{1}{2}\]`);

  const disabled = await request.get("test/snippets/media/");
  expect(disabled.ok()).toBe(true);
  expect(await disabled.text()).not.toContain('id="MathJax-script"');
});

test("embeds lazy, named and responsive video players", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/snippets/media/");
  const youtube = page.locator('iframe[title="Direct YouTube player"]');
  await expect(youtube).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ");
  await expect(youtube).toHaveAttribute("loading", "lazy");
  await expect(youtube).toHaveAttribute("allowfullscreen", "");
  const box = await youtube.boundingBox();
  expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);

  await expect(page.locator('iframe[title="Video from Vimeo"]')).toHaveAttribute("src", "https://player.vimeo.com/video/76979871?dnt=true");

  const file = page.locator("video");
  await expect(file).toHaveAttribute("aria-label", "Betty Boop and Grampy");
  await expect(file).toHaveAttribute("controls", "");

  const videoObjects = page.locator('[itemscope][itemtype="https://schema.org/VideoObject"]');
  await expect(videoObjects).toHaveCount(8);
  await expect(videoObjects.locator('iframe[itemprop="embedUrl"]')).toHaveCount(5);
  await expect(videoObjects.locator('link[itemprop="embedUrl"]')).toHaveCount(2);
  await expect(videoObjects.locator('video[itemprop="contentUrl"]')).toHaveCount(1);
  await expect(videoObjects.filter({ has: youtube }).locator('meta[itemprop="name"]'))
    .toHaveAttribute("content", "Direct YouTube player");
  await expect(videoObjects.filter({ has: page.locator('iframe[title="Video from Vimeo"]') }).locator('meta[itemprop="name"]'))
    .toHaveCount(0);

  // Incomplete embeds render nothing.
  await expect(page.locator("main iframe, main video")).toHaveCount(8);
});

test("inserts a single YouTube player only after activating a preview", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const embed = "https://www.youtube-nocookie.com/embed/1hXYuWTWVww";
  const requests = [];
  await page.route(`${embed}**`, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<title>Video player</title>" });
  });
  await page.goto("test/snippets/media/");
  await expect(page.locator('script[src$="/assets/js/ch_ytdefer/ch_ytdefer.js"]')).toHaveCount(1);
  const previews = page.locator("[data-chulapa-youtube]");
  const preview = previews.first();
  const radius = await page.locator('iframe[title="Direct YouTube player"]')
    .evaluate((iframe) => getComputedStyle(iframe).borderRadius);
  expect(parseFloat(radius)).toBeGreaterThan(0);
  await expect(preview).toHaveCSS("border-radius", radius);
  await expect(preview).toHaveCSS("overflow", "hidden");
  const play = page.getByRole("button", { name: "Play Menorca - Isla Bonita", exact: true });
  await play.scrollIntoViewIfNeeded();
  await expect(preview.locator("img")).toHaveAttribute("src", /\/mqdefault\.jpg$/);
  // video_res sizes the preview only; the metadata keeps the size every video has.
  await expect(preview.locator('[itemprop="thumbnailUrl"]')).toHaveCount(0);
  await expect(page.locator('[itemscope]:has([data-chulapa-youtube]) [itemprop="thumbnailUrl"]').first())
    .toHaveAttribute("href", /\/hqdefault\.jpg$/);
  await expect(previews.nth(1).locator("img")).toHaveAttribute("src", /\/hqdefault\.jpg$/);
  await expect(previews.locator("iframe")).toHaveCount(0);
  expect(requests).toEqual([]);
  const before = await preview.boundingBox();
  expect(before.width / before.height).toBeCloseTo(16 / 9, 2);
  await page.getByRole("link", { name: "Permalink to YouTube", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(play).toBeFocused();
  expect(requests).toEqual([]);
  await page.keyboard.press("Enter");
  const player = page.locator('iframe[title="Menorca - Isla Bonita"]');
  await expect(player).toBeFocused();
  await expect(player).toHaveAttribute("src", `${embed}?autoplay=1`);
  await expect(player).toHaveAttribute("allowfullscreen", "");
  const after = await player.boundingBox();
  expect(after.width).toBeCloseTo(before.width, 0);
  expect(after.height).toBeCloseTo(before.height, 0);
  await expect.poll(() => requests).toEqual([`${embed}?autoplay=1`]);
  await expect(preview).toHaveCSS("border-radius", radius);
  await expect(preview.locator("iframe")).toHaveCount(1);
  await expect(preview.locator("img")).toHaveCount(0);
  await expect(preview.locator('xpath=..').locator('[itemprop="embedUrl"]'))
    .toHaveAttribute("href", embed);

  const secondPlay = page.getByRole("button", { name: "Play Menorca video", exact: true });
  await page.keyboard.press("Tab");
  await expect(secondPlay).toBeFocused();
  await expect(previews.nth(1).locator("iframe")).toHaveCount(0);
  expect(requests).toEqual([`${embed}?autoplay=1`]);
  await page.keyboard.press("Enter");
  const secondPlayer = page.locator('iframe[title="Menorca video"]');
  await expect(secondPlayer).toBeFocused();
  await expect(secondPlayer).toHaveAttribute("src", `${embed}?autoplay=1`);
  await expect.poll(() => requests).toEqual([`${embed}?autoplay=1`, `${embed}?autoplay=1`]);
});

for (const javaScriptEnabled of [false, true]) {
  test.describe(javaScriptEnabled ? "with the player script blocked" : "with JavaScript disabled", () => {
    test.use({ javaScriptEnabled });

    test("follows both YouTube fallback links using the keyboard", async ({ page }) => {
      if (javaScriptEnabled) {
        await page.route("**/assets/js/ch_ytdefer/ch_ytdefer.js", (route) => route.abort());
      }
      const watchUrl = "https://www.youtube.com/watch?v=1hXYuWTWVww";
      await page.route(watchUrl, (route) => route.fulfill({ contentType: "text/html", body: "<title>YouTube</title>" }));
      const firstLink = page.getByRole("link", { name: "Watch Menorca - Isla Bonita on YouTube", exact: true });
      const secondLink = page.getByRole("link", { name: "Watch Menorca video on YouTube", exact: true });
      const previews = page.locator("[data-chulapa-youtube]");

      for (const link of [firstLink, secondLink]) {
        await page.goto("test/snippets/media/");
        await expect(previews.locator("iframe, button")).toHaveCount(0);
        await page.getByRole("link", { name: "Permalink to YouTube", exact: true }).focus();
        await page.keyboard.press("Tab");
        await expect(firstLink).toBeFocused();
        if (link === secondLink) {
          await page.keyboard.press("Tab");
        }
        await expect(link).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(watchUrl);
      }
    });
  });
}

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

test("shows a placeholder on lazy iframes until they load or fail", async ({ page }) => {
  let respond;
  const pending = new Promise((resolve) => { respond = resolve; });
  await page.route("https://open.spotify.com/**", async (route) => {
    await pending;
    await (route.request().url().includes("/track/")
      ? route.fulfill({ contentType: "text/html", body: "<p>Player</p>" })
      : route.abort());
  });
  await page.goto("test/snippets/media/", { waitUntil: "domcontentloaded" });
  const players = page.locator("iframe.chulapa-spotify");
  const placeholders = page.locator("iframe.chulapa-spotify.placeholder");
  const count = await players.count();
  expect(count).toBeGreaterThan(1);
  await expect(placeholders).toHaveCount(count);
  const player = players.first();
  await expect(player).toHaveCSS("opacity", "1");
  const height = (await player.boundingBox()).height;

  respond();
  for (const frame of await players.all()) {
    await frame.scrollIntoViewIfNeeded();
    // Firefox and WebKit report no failed load, so a timeout clears those.
    await expect(frame).not.toHaveClass(/placeholder|chulapa-embed-loading/, { timeout: 15_000 });
  }
  expect((await player.boundingBox()).height).toBeCloseTo(height, 1);
});
