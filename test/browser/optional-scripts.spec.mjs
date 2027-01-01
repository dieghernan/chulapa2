import { expect, test } from "@playwright/test";

const embeds = "/assets/js/embeds.js";
const clipboard = "/assets/js/clipboard/chulapa_clipboard.js";

async function pageHtml(request, path) {
  const response = await request.get(path);
  expect(response.ok()).toBe(true);
  return response.text();
}

test("loads the embed script only for a lazy iframe with a source", async ({ request }) => {
  expect(await pageHtml(request, "test/snippets/iframe-lazy/")).toContain(embeds);
  expect(await pageHtml(request, "test/snippets/media/")).toContain(embeds);
  expect(await pageHtml(request, "test/snippets/iframe-nolazy/")).not.toContain(embeds);
  expect(await pageHtml(request, "test/snippets/youtube-preview/")).not.toContain(embeds);
  expect(await pageHtml(request, "test/snippets/youtube-preview/")).toContain("/assets/js/ch_ytdefer/ch_ytdefer.js");
  expect(await pageHtml(request, "test/article/citation-off/")).not.toContain(embeds);
});

test("loads the copy script only for a code block or a copy button", async ({ request }) => {
  expect(await pageHtml(request, "test/snippets/code/")).toContain(clipboard);
  expect(await pageHtml(request, "test/article/citation/")).toContain(clipboard);
  expect(await pageHtml(request, "test/snippets/mermaid/")).toContain(clipboard);
  expect(await pageHtml(request, "test/snippets/mermaid/")).toContain("/assets/js/chulapa_mermaid.js");
  expect(await pageHtml(request, "test/snippets/copy-only/")).toContain(clipboard);
  expect(await pageHtml(request, "test/snippets/plain-pre/")).not.toContain(clipboard);
  expect(await pageHtml(request, "test/article/citation-off/")).not.toContain(clipboard);
  expect(await pageHtml(request, "test/snippets/mathjax/")).not.toContain(clipboard);
});
