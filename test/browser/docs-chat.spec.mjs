// The documentation assistant's panel, on the site that docs/ builds. The
// answers are simulated, so no question reaches Cloudflare.
import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

// The url and baseurl of docs/_config.yml, which the built pages link to.
const BASEURL = "/chulapa2";
const SITE = `https://dieghernan.github.io${BASEURL}`;
const ROOT = fileURLToPath(new URL("../../docs/_site", import.meta.url));
const TYPES = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml" };
const ANSWER = `### Steps

Set the skin of chulapa2 in [the theming page](${SITE}/docs/theming#skins), not in [an invented page](${SITE}/docs/invented).

\`\`\`yaml
chulapa-skin:
  skin: gitdev
\`\`\`

| Family | Skin |
|---|---|
| GitDev | \`gitdev\` |

<img src="x" onerror="window.injected = true">`;

// CI builds docs/ before the tests. Locally, a missing build only skips them.
test.skip(!existsSync(ROOT) && !process.env.CI, "Run npm run build first");

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:/, async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "cdn.jsdelivr.net") return route.continue();
    if (!url.href.startsWith(SITE)) return route.abort();
    const path = url.pathname.slice(BASEURL.length);
    const file = `${ROOT}${extname(path) ? path : `${path === "/" ? "/index" : path}.html`}`;
    if (!existsSync(file)) return route.fulfill({ status: 404 });
    return route.fulfill({ body: await readFile(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" });
  });
  await context.addInitScript(([site, answer]) => {
    const original = window.fetch;
    const event = (name, data) => new TextEncoder().encode(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`);
    window.reply = "answer";
    window.asked = [];
    window.fetch = async (url, options) => {
      if (!String(url).endsWith("/chat")) return original(url, options);
      window.asked.push(JSON.parse(options.body).messages);
      const { reply } = window;
      const { signal } = options;
      const aborted = new Promise((_, reject) => { signal.addEventListener("abort", () => reject(signal.reason)); });
      if (reply === "wait") return aborted;
      if (reply === "error") return Response.json({ error: "unavailable" }, { status: 503 });
      return new Response(new ReadableStream({
        start(controller) {
          controller.enqueue(event("sources", [`${site}/docs/theming`]));
          controller.enqueue(event("text", reply === "slow" ? "First part" : answer));
          if (reply === "slow") return aborted.catch((reason) => controller.error(reason));
          controller.enqueue(event("done", { truncated: false }));
          controller.close();
        },
      }));
    };
  }, [SITE, ANSWER]);
});

async function openPanel(page) {
  await page.goto(`${SITE}/docs/configuration`);
  await page.getByRole("button", { name: "Ask the docs" }).click();
  const panel = page.getByRole("dialog", { name: "Ask the docs" });
  await expect(panel).toBeVisible();
  const field = panel.getByLabel("Your question");
  const ask = async (question, reply = "answer") => {
    await page.evaluate((value) => { window.reply = value; }, reply);
    await field.fill(question);
    await field.press("Enter");
  };
  return { panel, field, ask, log: panel.getByRole("log") };
}

test("appears only on the documentation pages", async ({ page }) => {
  for (const [path, count] of [["/docs", 1], ["/docs/install", 1], ["/", 0], ["/skins", 0], ["/blog", 0]]) {
    await page.goto(SITE + path);
    await expect(page.locator("#chulapa-chat"), path).toHaveCount(count);
  }
});

test("answers with formatted text, checked links and no injected HTML", async ({ page }) => {
  const { panel, ask, log } = await openPanel(page);
  await ask("How do I choose a skin?");
  await expect(log.getByText("Pages consulted (1)")).toBeVisible();
  await expect(log.locator("details a")).toHaveText("Theming and skins");
  await expect(log.getByRole("heading", { name: "Steps" })).toBeVisible();
  await expect(log.getByRole("table")).toBeVisible();
  await expect(log.locator("span.chulapa")).toHaveText("chulapa2");
  await expect(log.getByRole("link", { name: "the theming page" })).toHaveAttribute("href", `${SITE}/docs/theming#skins`);
  await expect(log.getByRole("link", { name: "an invented page" })).toHaveCount(0);
  await expect(log.locator("img")).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { window.copied = text; } } });
  });
  await log.getByRole("button", { name: "Copy code to clipboard" }).click();
  await expect(panel.getByText("Code copied to clipboard")).toBeAttached();
  expect(await page.evaluate(() => window.copied)).toBe("chulapa-skin:\n  skin: gitdev\n");
});

test("keeps the conversation between pages until a new chat", async ({ page }) => {
  const first = await openPanel(page);
  await expect(first.panel.getByRole("button", { name: "Start new chat" })).toBeDisabled();
  await first.ask("First question");
  await expect(first.log.getByText("Pages consulted (1)")).toBeVisible();

  const { panel, ask, log } = await openPanel(page);
  await expect(log.getByText("First question")).toBeVisible();
  await ask("Second question");
  await expect(log.getByText("Pages consulted (1)")).toHaveCount(2);
  const [messages] = await page.evaluate(() => window.asked);
  expect(messages.map(({ role }) => role)).toEqual(["user", "assistant", "user"]);

  await panel.getByRole("button", { name: "Start new chat" }).click();
  await expect(log).toBeEmpty();
  await expect(panel.getByRole("button", { name: "How do I create a site?" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Start new chat" })).toBeDisabled();
});

test("stops an answer without losing the question or the text received", async ({ page }) => {
  const { panel, field, ask, log } = await openPanel(page);
  await ask("My question", "wait");
  await expect(panel.getByText("Searching the documentation…")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Start new chat" })).toBeDisabled();
  await panel.getByRole("button", { name: "Stop" }).click();
  await expect(field).toHaveValue("My question");
  await expect(log).toBeEmpty();

  await ask("My question", "slow");
  await expect(log.getByText("First part")).toBeVisible();
  await panel.getByRole("button", { name: "Stop" }).click();
  await expect(panel.getByText("Stopped.")).toBeVisible();
  await expect(log.getByText("First part")).toBeVisible();
});

test("explains a failure and tries again", async ({ page }) => {
  const { panel, field, ask, log } = await openPanel(page);
  await ask("My question", "error");
  const alert = panel.getByRole("alert");
  await expect(alert).toContainText("The assistant is not available now");
  await expect(alert.getByRole("link", { name: "Search the site" })).toHaveAttribute("href", `${SITE}/search`);
  await expect(field).toHaveValue("My question");

  await page.evaluate(() => { window.reply = "answer"; });
  await alert.getByRole("button", { name: "Try again" }).click();
  await expect(log.getByText("Pages consulted (1)")).toBeVisible();
  await expect(alert.getByRole("button")).toHaveCount(0);
});

for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 800 }]]) {
  test(`fits the ${name} screen and leaves the page's controls free`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(`${SITE}/docs/configuration`);
    const button = page.getByRole("button", { name: "Ask the docs" });
    await expect(button).toBeVisible();
    const contents = page.locator(name === "phone" ? ".chulapa-sidetoc-toggle > button" : "#chulapa-sidetoc");
    const [a, b] = [await button.boundingBox(), await contents.boundingBox()];
    // The widest gap between both boxes, negative when they overlap.
    const gap = Math.max(b.x - a.x - a.width, a.x - b.x - b.width, b.y - a.y - a.height, a.y - b.y - b.height);
    expect(gap, "gap between the button and the table of contents").toBeGreaterThanOrEqual(0);

    await button.click();
    const panel = page.getByRole("dialog", { name: "Ask the docs" });
    await expect(panel).toBeVisible();
    if (name === "desktop") await expect(panel.getByLabel("Your question")).toBeFocused();
    // The panel slides in, so wait for its final place.
    if (name === "phone") await expect.poll(() => panel.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    expect(await panel.locator(".drawer-body").evaluate((body) => body.scrollWidth - body.clientWidth)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
  });
}
