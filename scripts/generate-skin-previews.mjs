// Regenerates the skin catalog images in docs/assets/img/skins: a 960 x 540
// PNG for social sharing and a WebP for the catalog cards. Each image
// captures test/skins/preview.html built with the skin in its main mode.
// Extra arguments limit the run to those skins, for example:
// npm run skins:previews -- academia cyborg
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const root = resolve(import.meta.dirname, "..");
const port = process.env.CHULAPA2_PREVIEW_PORT || "4190";
const url = `http://127.0.0.1:${port}`;
const basePath = "/chulapa2/test/skins";
const site = "_site_previews";
const output = join(root, "docs/assets/img/skins");

const catalog = JSON.parse(execFileSync("ruby", [
  "-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.safe_load_file(ARGV.fetch(0)).keys.sort)",
  "docs/_data/skin_catalog.yml",
], { cwd: root, encoding: "utf8" }));
const requested = process.argv.slice(2);
const unknown = requested.filter((skin) => !catalog.includes(skin));
if (unknown.length) throw new Error(`Not in the catalog: ${unknown.join(", ")}`);
const skins = requested.length ? requested : catalog;

execFileSync("bundle", ["exec", "ruby", "scripts/build-skin-fixtures.rb"], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, CHULAPA2_TEST_URL: url, CHULAPA2_TEST_SITE: site, CHULAPA2_SKIN_CATALOG_IMAGES: "1" },
});

// A static server for the built previews, which use absolute URLs.
const destination = join(root, site, "test/skins");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".otf": "font/otf", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, url);
  let file = pathname.startsWith(`${basePath}/`) ? join(destination, decodeURIComponent(pathname.slice(basePath.length))) : "";
  if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(destination) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
  response.end(readFileSync(file));
});
await new Promise((done) => server.listen(Number(port), "127.0.0.1", done));

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1, colorScheme: "light" });
  const page = await context.newPage();
  for (const skin of skins) {
    await page.goto(`${url}${basePath}/${skin}/test/skins/preview/`, { waitUntil: "networkidle" });
    const bootstrapLink = page.getByRole("navigation", { name: "Primary", exact: true })
      .getByRole("link", { name: "Bootstrap", exact: true });
    const active = await bootstrapLink.evaluate(link =>
      link.classList.contains("active") && link.getAttribute("aria-current") === "page");
    if (!active) {
      throw new Error(`${skin}: the preview must show Bootstrap as active`);
    }
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
    await page.evaluate(() => document.fonts.ready);
    const failed = await page.evaluate(() => [...document.fonts].filter((font) => font.status === "error").map((font) => font.family));
    if (failed.length) throw new Error(`${skin}: fonts failed to load: ${failed.join(", ")}`);
    const fits = await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth && document.querySelector("main .card").getBoundingClientRect().bottom <= innerHeight);
    if (!fits) throw new Error(`${skin}: the sample does not fit 960 x 540`);
    const png = await page.screenshot();
    writeFileSync(join(output, `${skin}.png`), png);
    // Chromium encodes the WebP, so no image library is needed.
    const webp = await page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext("2d").drawImage(image, 0, 0);
      return canvas.toDataURL("image/webp", 0.85).split(",")[1];
    }, png.toString("base64"));
    writeFileSync(join(output, `${skin}.webp`), Buffer.from(webp, "base64"));
    console.log(`Generated ${skin}`);
  }
  console.log(`${skins.length} skin previews in docs/assets/img/skins.`);
} finally {
  await browser.close();
  server.close();
}
