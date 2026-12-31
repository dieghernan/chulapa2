// Renders the project's social cards. See README.md for templates and fields.
//
//   node scripts/social/capture.mjs <output> [width]x[height] [template=101] [field=value ...]
//
// The output's extension picks JPEG, PNG or WebP. The size defaults to 1200x630.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const [output, ...rest] = process.argv.slice(2);
if (!output) {
  console.error("Usage: node scripts/social/capture.mjs <output.jpg|output.png|output.webp> [1200x630] [template=101] [field=value ...]");
  process.exit(1);
}
const size = /^\d+x\d+$/.test(rest[0] ?? "") ? rest.shift() : "1200x630";
const [width, height] = size.split("x").map(Number);
const query = new URLSearchParams(rest.map((field) => {
  const at = field.indexOf("=");
  if (at < 1) throw new Error(`Expected field=value, got "${field}"`);
  return [field.slice(0, at), field.slice(at + 1)];
}));

const template = query.get("template") ?? "default";
query.delete("template");
if (template !== "default" && template !== "101") {
  throw new Error(`Unknown template "${template}". Use default or 101.`);
}
const card = template === "101" ? "social-card-101.html" : "social-card.html";

// Browsers block fonts on file:// pages, so serve the repository root.
const root = resolve(import.meta.dirname, "../..");
const types = { ".html": "text/html", ".otf": "font/otf", ".ttf": "font/ttf", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const server = createServer(async (request, response) => {
  const path = resolve(join(root, decodeURIComponent(new URL(request.url, "http://localhost").pathname)));
  if (!path.startsWith(root + sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(path);
    response.writeHead(200, { "content-type": types[extname(path).toLowerCase()] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/scripts/social/${card}?${query}`);
  await page.evaluate(() => window.cardReady);
  if (errors.length) throw new Error(errors.join("; "));
  const missing = await page.evaluate(() => [...document.fonts]
    .filter((font) => font.status !== "loaded").map((font) => font.family));
  if (missing.length) throw new Error(`Fonts not loaded: ${missing.join(", ")}`);

  const ext = extname(output).toLowerCase();

  if (ext === ".webp") {
    const png = await page.screenshot({ type: "png" });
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
    await writeFile(output, Buffer.from(webp, "base64"));
  } else {
    const type = ext === ".png" ? "png" : "jpeg";
    await page.screenshot({ path: output, type, ...(type === "jpeg" ? { quality: 85 } : {}) });
  }
  console.log(`Wrote ${output} (${width}x${height})`);
} finally {
  await browser.close();
  server.close();
}
