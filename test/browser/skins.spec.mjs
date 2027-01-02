import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast, readContrasts } from "./contrast.mjs";
import {
  audit, componentExceptions, componentPages, markTargets, recordedExceptions, searchTargets,
} from "./skin-audit.mjs";

const authored = JSON.parse(readFileSync(new URL("./skin-identity.json", import.meta.url)));
const navbarIdentity = JSON.parse(readFileSync(new URL("./skin-navbar-identity.json", import.meta.url)));
const topHat = JSON.parse(readFileSync(new URL("./tophat-identity.json", import.meta.url)));
const identity = {
  ...authored,
  ...Object.fromEntries(Object.entries(topHat).map(([name, vars]) => [name, vars["--bs-primary-base"]])),
};
const catalog = readFileSync(new URL("../../_includes/skins/catalog.html", import.meta.url), "utf8")
  .trim().split(/\r?\n/).map((row) => row.split("|"));
// Local runs audit a sample that covers each kind of skin: authored light and
// dark, a named pair, TopHat and explicit contrast exceptions, and custom fonts.
// CI and `npm run test:skins` audit every skin.
const sampleSkins = ["cosmo", "simplex", "spacelab", "chulapa", "listen", "gitdev", "gitdev-dark", "deeply", "skeeblu", "media", "cerulean", "lumen", "morph", "brite", "sandstone", "versa", "zephyr", "superhero", "academia"];
const audited = process.env.CI || process.env.CHULAPA2_ALL_SKINS
  ? catalog
  : catalog.filter(([name]) => sampleSkins.includes(name));
const footerBackgrounds = {
  academia: "rgb(242, 243, 243)",
  gitdev: "rgb(13, 17, 23)",
  glass: "rgb(242, 242, 247)",
  media: "rgb(36, 36, 36)",
  universal: "rgb(51, 51, 51)",
};
// The previews embed YouTube and Spotify players and map tiles; keep the audits offline.
const offline = (page) => page.route(/(youtube-nocookie|spotify)\.com|tile\.openstreetmap\.org/, (route) => route.abort());

test.use({ reducedMotion: "reduce" });
test.describe.configure({ mode: "parallel" });

// Skins that filled Markdown table heads in Chulapa keep those colors; the
// others take the theme's soft head. Generated dark variants use the soft one.
const tableHeads = {
  media: ["rgb(255, 255, 255)", "rgb(0, 0, 0)"],
  butterfly: ["rgb(255, 255, 255)", "rgb(0, 0, 0)"],
  focal: ["rgb(38, 38, 38)", "rgb(255, 255, 255)"],
  navi: ["rgb(0, 0, 51)", "rgb(255, 255, 255)"],
  listen: ["rgb(30, 215, 96)", "rgb(0, 0, 0)"],
  "butterfly-dark": ["rgb(77, 151, 255)", "rgb(0, 0, 0)"],
  "butterfly-dim": ["rgb(77, 151, 255)", "rgb(0, 0, 0)"],
};

for (const [skin, [background, color]] of Object.entries(tableHeads)) {
  test(`${skin} keeps Chulapa's table head colors`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    const head = page.locator("article .table thead th").first();
    await expect(head).toHaveCSS("background-color", background);
    await expect(head).toHaveCSS("color", color);
  });
}

// Bootswatch draws a frame around these navbars in both modes.
const framedNavbars = ["brite", "sketchy"];

for (const [skin] of audited) {
  test(`${skin} draws the navbar line only on a light navbar that matches the page`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    for (const mode of ["light", "dark"]) {
      const line = await page.locator("#site-header .chulapa-navbar").evaluate((navbar, theme) => {
        document.documentElement.dataset.bsTheme = theme;
        navbar.style.transition = "none";
        const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = (color) => {
          pixel.clearRect(0, 0, 1, 1);
          pixel.fillStyle = color;
          pixel.fillRect(0, 0, 1, 1);
          return [...pixel.getImageData(0, 0, 1, 1).data];
        };
        const style = getComputedStyle(navbar);
        return {
          visible: parseFloat(style.borderBottomWidth) > 0 && rgba(style.borderBottomColor)[3] > 0,
          borderless: parseFloat(style.borderBottomWidth) === 0,
          matches: String(rgba(style.backgroundColor)) === String(rgba(getComputedStyle(document.body).backgroundColor)),
        };
      }, mode);
      // Vapor's own tokens remove every border.
      const expected = framedNavbars.includes(skin) || (mode === "light" && line.matches && !line.borderless);
      expect(line.visible, `${skin} ${mode}`).toBe(expected);
    }
  });
}

test("registers exactly the skins with a recorded identity", () => {
  expect(catalog.map(([name]) => name).sort()).toEqual(Object.keys(identity).sort());
  expect(Object.keys(navbarIdentity).sort()).toEqual(Object.keys(identity).sort());
  expect(sampleSkins.filter((name) => !identity[name])).toEqual([]);
});

test("academia keeps the Academic Pages grays in light mode", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/academia/", { waitUntil: "domcontentloaded" });
  const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(page.locator("html")).toHaveCSS("--bs-danger-base", "#ee5f5b");
  await expect(page.locator("body")).toHaveCSS("color", "rgb(73, 78, 82)");
  await expect(navigation.getByRole("link", { name: "Components" })).toHaveCSS("color", "rgb(73, 78, 82)");
  await expect(navigation.locator(".nav-link[aria-current]").first()).toHaveCSS("color", "rgb(53, 112, 130)");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toHaveCSS("background-color", "rgb(242, 243, 243)");
  await expect(footer).toHaveCSS("color", "rgb(73, 78, 82)");
});

test("academia switches to the native Academic Pages dark palette", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/academia/", { waitUntil: "domcontentloaded" });
  const menu = colorMode(page);
  const primary = page.locator('[data-contrast="solid-primary"]');
  await menu.choose("dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(primary).toHaveCSS("background-color", "rgb(14, 161, 197)");
  await expect(primary).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(page.locator("html")).toHaveCSS("--bs-danger-base", "#ee5f5b");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(71, 71, 71)");
  await expect(page.getByRole("contentinfo")).toHaveCSS("background-color", "rgb(71, 71, 71)");
  const article = page.locator('[data-contrast="article-link"]');
  await expect(article).toHaveCSS("color", "rgb(14, 161, 197)");
  // The darker hover fill of the Project link keeps a visible boundary.
  await page.goto("test/skins/academia/test/article/sink/", { waitUntil: "domcontentloaded" });
  const project = page.locator(".chulapa-header").getByRole("link", { name: "Read the guide" });
  await project.hover();
  await expect(project).toHaveCSS("border-top-color", "rgb(119, 214, 232)");
  await page.mouse.move(0, 0);
  await page.goto("test/skins/academia/", { waitUntil: "domcontentloaded" });
  await menu.choose("light");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(primary).toHaveCSS("background-color", "rgb(47, 127, 147)");
  await expect(article).toHaveCSS("color", "rgb(82, 173, 200)");
});

test("laurel keeps its palette and Open Sans in both modes", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/laurel/test/article/sink/", { waitUntil: "domcontentloaded" });
  const body = page.locator("body");
  const heading = page.locator("article h2").first();
  const project = page.locator(".chulapa-header").getByRole("link", { name: "Read the guide" });
  for (const target of [body, heading]) await expect(target).toHaveCSS("font-family", /^"Open Sans"/);
  for (const [mode, surface, title, link, tableHead] of [
    ["light", "rgb(255, 255, 255)", "rgb(0, 52, 73)", "rgb(8, 92, 119)", "rgb(0, 52, 73)"],
    ["dark", "rgb(0, 52, 73)", "rgb(255, 255, 255)", "rgb(166, 206, 57)", "rgb(19, 79, 103)"],
  ]) {
    await colorMode(page).choose(mode);
    await expect(body).toHaveCSS("background-color", surface);
    await expect(heading).toHaveCSS("color", title);
    await expect(page.getByRole("link", { name: "the shared tables" })).toHaveCSS("color", link);
    await expect(project).toHaveCSS("background-color", "rgb(166, 206, 57)");
    const head = page.locator("article .table thead th").first();
    await expect(head).toHaveCSS("background-color", tableHead);
    expect((await readContrast(head)).text, `${mode} table head`).toBeGreaterThanOrEqual(4.5);
  }
});

test("charcoal keeps Carbon's layers, square corners and underlined fields in both modes", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/charcoal/", { waitUntil: "domcontentloaded" });
  for (const [mode, surface, layer] of [
    ["light", "rgb(255, 255, 255)", "rgb(244, 244, 244)"],
    ["dark", "rgb(22, 22, 22)", "rgb(38, 38, 38)"],
  ]) {
    await colorMode(page).choose(mode);
    const body = page.locator("body");
    await expect(body).toHaveCSS("background-color", surface);
    await expect(body).toHaveCSS("font-family", /^"IBM Plex Sans"/);
    const button = page.locator('[data-contrast="solid-primary"]');
    await expect(button).toHaveCSS("background-color", "rgb(15, 98, 254)");
    await expect(button).toHaveCSS("border-top-left-radius", "0px");
    const field = page.locator("main input.form-control:not(:disabled, .is-valid, .is-invalid)").first();
    await expect(field).toHaveCSS("background-color", layer);
    await expect(field).toHaveCSS("border-top-width", "0px");
    await expect(field).toHaveCSS("border-bottom-width", "1px");
  }
});

for (const [skin, corner] of [["lux", "0px"], ["charcoal", "0px"], ["expressive", "12px"]]) {
  test(`the panels and players of ${skin} take the skin's corners`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    for (const box of [".chulapa-toc", "iframe.chulapa-spotify", "[data-chulapa-youtube]"]) {
      await expect(page.locator(box).first()).toHaveCSS("border-radius", corner);
    }
    await page.goto(`test/skins/${skin}/test/series/walk-middle/`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".chulapa-series-indices").first()).toHaveCSS("border-radius", corner);
  });
}

test("glass blurs its navbar, menus, dialogs and floating button in both modes, and turns opaque with reduced transparency", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium emulates prefers-reduced-transparency");
  await offline(page);
  const devtools = await page.context().newCDPSession(page);
  const transparency = (value) => devtools.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value }],
  });
  const background = (locator, pseudo) => locator.evaluate((element, pseudo) => {
    const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    pixel.fillStyle = getComputedStyle(element, pseudo).backgroundColor;
    pixel.fillRect(0, 0, 1, 1);
    return Array.from(pixel.getImageData(0, 0, 1, 1).data);
  }, pseudo);
  const alpha = async (locator, pseudo) => (await background(locator, pseudo))[3] / 255;
  await page.goto("test/skins/glass/test/article/sink/", { waitUntil: "domcontentloaded" });
  const navbar = page.locator("#site-header .chulapa-navbar");
  const menu = navbar.locator(".menu").first();
  const drawer = navbar.locator(".drawer");
  const contents = page.locator(".chulapa-sidetoc-toggle > button");
  const dialog = page.locator(".chulapa-search-dialog");
  const panels = [menu, navbar.locator("#site-color-mode-options"), dialog];
  for (const [mode, glass, dialogGlass] of [["light", 0.6, 0.88], ["dark", 0.71, 0.82]]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await transparency("no-preference");
    await colorMode(page).choose(mode);
    expect(await alpha(navbar, "::before")).toBeCloseTo(mode === "light" ? 0.25 : 0.4, 2);
    const controls = navbar.locator(".navbar-brand, .navbar-nav, .ms-auto:has(.chulapa-navbar-action)");
    await expect(controls).toHaveCount(3);
    for (const group of await controls.all()) {
      await expect(group).toHaveCSS("box-shadow", /inset/);
      expect(await alpha(group)).toBeCloseTo(mode === "light" ? 0.47 : 0.55, 2);
    }
    const override = await page.addStyleTag({ content: ":root { --chulapa-skin-nav-bg: #000 !important; }" });
    expect((await background(navbar, "::before")).slice(0, 3)).toEqual([0, 0, 0]);
    for (const group of await controls.all()) {
      expect((await background(group)).slice(0, 3)).toEqual([0, 0, 0]);
    }
    await override.evaluate((element) => element.remove());
    const filter = () => navbar.evaluate((element) => getComputedStyle(element, "::before").backdropFilter);
    expect(await filter()).toContain("blur(3px)");
    expect(await alpha(menu)).toBeCloseTo(glass, 2);
    expect(await alpha(dialog)).toBeCloseTo(dialogGlass, 2);
    for (const panel of panels) {
      await expect(panel).toHaveCSS("backdrop-filter", /blur\(8px\)/);
      await expect(panel).toHaveCSS("box-shadow", /inset/);
    }
    // The content stays opaque.
    expect(await alpha(page.locator(".callout-note").first())).toBe(1);
    await transparency("reduce");
    expect(await filter()).toBe("none");
    for (const group of await controls.all()) {
      await expect(group).toHaveCSS("box-shadow", "none");
    }
    expect(await alpha(navbar, "::before")).toBe(1);
    expect(await alpha(menu)).toBe(1);
    expect(await alpha(dialog)).toBe(1);
    for (const panel of panels) {
      await expect(panel).toHaveCSS("backdrop-filter", "none");
    }
    // On phones, the navbar's links are in a drawer, and "On this page" floats.
    await page.setViewportSize({ width: 390, height: 900 });
    expect(await alpha(drawer)).toBe(1);
    expect(await alpha(contents)).toBe(1);
    await expect(contents).toHaveCSS("backdrop-filter", "none");
    await expect(contents).toHaveCSS("box-shadow", "none");
    await transparency("no-preference");
    expect(await alpha(drawer)).toBeCloseTo(glass, 2);
    expect(await alpha(contents)).toBeCloseTo(glass, 2);
    await expect(contents).toHaveCSS("backdrop-filter", /blur\(3px\)/);
    await expect(contents).toHaveCSS("box-shadow", /inset/);
    await navbar.locator(".navbar-toggler").click();
    await expect(drawer).toHaveCSS("backdrop-filter", /blur\(8px\)/);
    await page.keyboard.press("Escape");
    await expect(drawer).not.toBeVisible();
    // The search fills the screen there, so it is opaque.
    await expect(dialog).toHaveCSS("backdrop-filter", "none");
    expect(await alpha(dialog)).toBe(1);
  }
});

test("glass loads the experimental refraction maps only for visible floating controls", async ({ page, browserName, baseURL }) => {
  test.skip(browserName !== "chromium", "Only Chromium renders SVG backdrop displacement");
  await offline(page);
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "no-preference" }],
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("test/navbar-fab/test/article/toc/", { waitUntil: "domcontentloaded" });
  const fab = page.locator(".chulapa-navbar-fab > .chulapa-fab-toggle");
  const toc = page.locator(".chulapa-sidetoc-toggle > button");
  const maps = [];
  page.on("response", (response) => {
    if (response.ok() && response.url().includes("/assets/svg/glass-")) {
      maps.push(new URL(response.url()).pathname.split("/").pop());
    }
  });
  // Use the Glass stylesheet on the existing fixture with both controls.
  const css = new URL("test/skins/glass/assets/css/main.css", baseURL).href;
  await page.locator("#maincss").evaluate((link, url) => { link.href = url; }, css);
  await expect(fab).toHaveCSS("backdrop-filter", /glass-fab\.svg#lens/);
  await expect.poll(() => maps).toEqual(["glass-fab.svg"]);
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(toc).toHaveCSS("backdrop-filter", /glass-toc\.svg#lens/);
  await expect.poll(() => maps).toEqual(["glass-fab.svg", "glass-toc.svg"]);
  await page.emulateMedia({ contrast: "more" });
  for (const control of [fab, toc]) await expect(control).toHaveCSS("backdrop-filter", "none");
});

test("glass turns opaque and marks its rim with more contrast", async ({ page }) => {
  await offline(page);
  await page.emulateMedia({ contrast: "more" });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/skins/glass/test/article/sink/", { waitUntil: "domcontentloaded" });
  const contents = page.locator(".chulapa-sidetoc-toggle > button");
  for (const [mode, background] of [["light", "rgb(255, 255, 255)"], ["dark", "rgb(28, 28, 30)"]]) {
    await page.locator("html").evaluate((html, mode) => { html.dataset.bsTheme = mode; }, mode);
    await expect.poll(() => contents.evaluate((button) => {
      const pixel = document.createElement("canvas").getContext("2d");
      pixel.fillStyle = getComputedStyle(button).backgroundColor;
      pixel.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
      return a === 255 ? `rgb(${r}, ${g}, ${b})` : "translucent";
    })).toBe(background);
    await expect(contents).toHaveCSS("backdrop-filter", "none");
    expect((await readContrast(contents)).border, mode).toBeGreaterThanOrEqual(3);
  }
});

test("expressive keeps Material's palette, pills and tonal hero in both modes", async ({ page }) => {
  await offline(page);
  for (const [mode, surface, primary, label, hero] of [
    ["light", "rgb(254, 247, 255)", "rgb(103, 80, 164)", "rgb(255, 255, 255)", "rgb(234, 221, 255)"],
    ["dark", "rgb(20, 18, 24)", "rgb(208, 188, 255)", "rgb(56, 30, 114)", "rgb(79, 55, 139)"],
  ]) {
    await page.goto("test/skins/expressive/", { waitUntil: "domcontentloaded" });
    await colorMode(page).choose(mode);
    await expect(page.locator("body")).toHaveCSS("background-color", surface);
    await expect(page.locator("body")).toHaveCSS("font-family", /^"Google Sans Flex"/);
    const button = page.locator('[data-contrast="solid-primary"]');
    await expect(button).toHaveCSS("background-color", primary);
    await expect(button).toHaveCSS("color", label);
    await expect(button).toHaveCSS("border-top-left-radius", "24px");
    // Pressed, the pill squares off and keeps its label color.
    await button.hover();
    await page.mouse.down();
    await expect(button).toHaveCSS("border-top-left-radius", "8px");
    await expect(button).toHaveCSS("color", label);
    await page.mouse.up();
    await page.goto("test/skins/expressive/test/headers/hero/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".chulapa-hero")).toHaveCSS("background-color", hero);
  }
});

test("card images round only the corners that they share with the card", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/glass/", { waitUntil: "domcontentloaded" });
  await page.locator("main").evaluate((main) => main.insertAdjacentHTML("beforeend", `
    <div class="card"><div class="card-header">Header</div><img class="card-img" id="between" alt=""><div class="card-body">Body</div></div>
    <div class="card"><img class="card-img" id="first" alt=""><div class="card-body">Body</div></div>
    <div class="card"><img class="card-img" id="overlaid" alt=""><div class="card-img-overlay">Overlay</div></div>`));
  await expect(page.locator("#between")).toHaveCSS("border-radius", "0px");
  // The card's 20px radius, less its border.
  await expect(page.locator("#first")).toHaveCSS("border-radius", "19px 19px 0px 0px");
  await expect(page.locator("#overlaid")).toHaveCSS("border-radius", "19px");
});

for (const [skin, radius] of [["expressive", "28px"], ["glass", "32px"]]) {
  test(`${skin} rounds the search dialog only where it does not fill the screen`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    const dialog = page.locator(".chulapa-search-dialog");
    await page.setViewportSize({ width: 390, height: 900 });
    await expect(dialog).toHaveCSS("border-top-left-radius", "0px");
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(dialog).toHaveCSS("border-top-left-radius", radius);
  });
}

for (const [skin, primary, native] of [
  ["cosmo", "light", "dark"], ["simplex", "light", "dark"], ["spacelab", "light", "dark"],
  ["cerulean", "light", "dark"], ["flatly", "light", "dark"], ["darkly", "dark", "light"],
  ["sandstone", "light", "dark"], ["yeti", "light", "dark"], ["zephyr", "light", "dark"],
  ["materia", "light", "dark"], ["minty", "light", "dark"], ["brite", "light", "dark"],
  ["morph", "light", "dark"], ["sketchy", "light", "dark"], ["versa", "light", "dark"],
]) {
  test(`${skin} keeps its native ${native} palette`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const menu = colorMode(page);
      await menu.choose(native);
      const root = page.locator("html");
      await expect(root).toHaveCSS("color-scheme", native);
      await expect(root).toHaveCSS("--bs-primary-base", identity[skin]);
      await audit(page, `${skin}-${native} at ${width}px`, recordedExceptions(`${skin}-${native}`));
      await menu.choose(primary);
    }
  });

  test(`${skin} keeps Project links readable on heroes in both modes`, async ({ page }) => {
    await offline(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const fixture of ["hero", "hero-photo"]) {
        await page.goto(`test/skins/${skin}/test/headers/${fixture}/`, { waitUntil: "domcontentloaded" });
        for (const mode of ["light", "dark"]) {
          await colorMode(page).choose(mode);
          const label = `${fixture} in ${mode} at ${width}px`;
          const links = page.locator(".chulapa-btn-project");
          await expect(links).toHaveCount(fixture === "hero-photo" ? 2 : 1);
          for (const link of await links.all()) {
            const normal = await readContrast(link);
            expect(normal.text, label).toBeGreaterThanOrEqual(4.5);
            expect(Math.max(normal.border, normal.fill), label).toBeGreaterThanOrEqual(3);
            await link.hover();
            expect((await readContrast(link)).text, label).toBeGreaterThanOrEqual(4.5);
            await page.mouse.move(0, 0);
            await page.keyboard.press("Tab");
            await link.focus();
            const focus = await readContrast(link);
            expect(focus.text, label).toBeGreaterThanOrEqual(4.5);
            expect(focus.showsFocus ? focus.focus : 0, label).toBeGreaterThanOrEqual(3);
            await link.blur();
          }
        }
      }
    }
  });
}

for (const [skin, surface, link] of [
  ["journal", "rgb(17, 15, 12)", [243, 136, 130]],
  ["litera", "rgb(14, 16, 17)", [106, 156, 242]],
  ["lux", "rgb(14, 15, 17)", [241, 242, 243]],
  ["pulse", "rgb(16, 14, 19)", [188, 163, 232]],
  ["united", "rgb(28, 6, 20)", [242, 123, 87]],
]) {
  test(`${skin} keeps its native dark surface and article links`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const menu = colorMode(page);
      await menu.choose({ label: "Dark theme" });
      await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
      await expect(page.locator("body")).toHaveCSS("background-color", surface);
      const articleLink = page.locator('[data-contrast="article-link"]');
      const color = await articleLink.evaluate(element => {
        const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
        const context = canvas.getContext("2d");
        context.fillStyle = getComputedStyle(element).color;
        context.fillRect(0, 0, 1, 1);
        return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      });
      expect(color).toEqual(link);
      await audit(page, `${skin}-dark at ${width}px`, recordedExceptions(`${skin}-dark`));
      await menu.choose("light");
    }
  });
}

for (const skin of ["journal", "litera", "lux", "pulse", "quartz", "slate", "solar", "united", "vapor", "laurel", "expressive", "glass", "charcoal"]) {
  test(`${skin} keeps its navbar menu and drawer heading readable`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const modeMenu = colorMode(page);
      for (const mode of ["light", "dark"]) {
        await modeMenu.choose(mode);
        await modeMenu.trigger.click();
        const choices = page.locator("#site-color-mode-options .menu-item");
        await expect(choices.first()).toBeVisible();
        for (const choice of await choices.all()) {
          expect((await readContrast(choice)).text, `${skin} ${mode} menu item`).toBeGreaterThanOrEqual(4.5);
        }
        await page.keyboard.press("Escape");

        const toggle = page.getByRole("button", { name: "Toggle navigation" });
        if (await toggle.isVisible()) {
          await toggle.click();
          const title = page.locator("#primary-menu-title");
          await expect(title).toBeVisible();
          expect((await readContrast(title)).text, `${skin} ${mode} drawer heading`).toBeGreaterThanOrEqual(4.5);
          await page.keyboard.press("Escape");
        }
      }
    }
  });
}

for (const skin of ["cyborg", "quartz", "slate", "solar", "vapor", "laurel", "expressive", "glass", "charcoal"]) {
  test(`${skin} keeps its navigation submenu readable in both modes`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
      const modeMenu = colorMode(page);
      for (const mode of ["light", "dark"]) {
        await modeMenu.choose(mode);
        if (width === 390) await navigation.getByRole("button", { name: "Toggle navigation" }).click();
        const trigger = navigation.getByRole("button", { name: "More" });
        await trigger.click();
        const submenu = page.locator(`#${await trigger.getAttribute("aria-controls")}`);
        await expect(submenu).toBeVisible();
        const items = submenu.getByRole("link");
        const selected = submenu.getByRole("link", { name: "Skin home", exact: true });
        await expect(selected).toHaveAttribute("aria-current", "page");
        for (const item of await items.all()) {
          expect((await readContrast(item)).text, `${skin} ${mode} submenu item`).toBeGreaterThanOrEqual(4.5);
          await item.hover();
          expect((await readContrast(item)).text, `${skin} ${mode} hovered submenu item`).toBeGreaterThanOrEqual(4.5);
          await page.keyboard.press("Tab");
          await item.focus();
          const focus = await readContrast(item);
          expect(focus.text, `${skin} ${mode} focused submenu item`).toBeGreaterThanOrEqual(4.5);
          expect(focus.showsFocus ? focus.focus : 0, `${skin} ${mode} submenu focus ring`).toBeGreaterThanOrEqual(3);
        }
        await page.keyboard.press("Escape");
        if (width === 390) await page.keyboard.press("Escape");
      }
    }
  });
}

for (const skin of ["cyborg", "quartz", "slate", "solar", "vapor", "laurel", "expressive", "glass", "charcoal"]) {
  test(`${skin} keeps its article Project link readable and visible`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
      const link = page.locator(".chulapa-header").getByRole("link", { name: "Read the guide" });
      for (const mode of ["dark", "light"]) {
        await colorMode(page).choose(mode);
        const label = `${skin} ${mode} Project link at ${width}px`;
        const normal = await readContrast(link);
        expect(normal.text, label).toBeGreaterThanOrEqual(4.5);
        expect(Math.max(normal.fill, normal.border), label).toBeGreaterThanOrEqual(3);
        await link.hover();
        await link.evaluate(async (element) => {
          await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
        });
        const hover = await readContrast(link);
        expect(hover.text, `${label} on hover`).toBeGreaterThanOrEqual(4.5);
        expect(Math.max(hover.fill, hover.border), `${label} on hover`).toBeGreaterThanOrEqual(3);
        await page.mouse.move(0, 0);
        await page.keyboard.press("Tab");
        await link.focus();
        const focus = await readContrast(link);
        expect(focus.text, `${label} on focus`).toBeGreaterThanOrEqual(4.5);
        expect(focus.showsFocus ? focus.focus : 0, `${label} focus ring`).toBeGreaterThanOrEqual(3);
      }
    }
  });
}

test("lumen keeps its raised controls and native dark palette", async ({ page }) => {
  await offline(page);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/skins/lumen/", { waitUntil: "domcontentloaded" });
    const root = page.locator("html");
    const button = page.locator('[data-contrast="solid-primary"]');
    await expect(root).toHaveCSS("color-scheme", "light");
    await expect(button).toHaveCSS("border-bottom-width", "3px");
    await expect(button).toHaveCSS("text-transform", "uppercase");
    const menu = colorMode(page);
    await menu.choose({ label: "Dark theme" });
    await expect(root).toHaveCSS("color-scheme", "dark");
    await expect(root).toHaveCSS("--bs-primary-base", "#158cba");
    await expect(button).toHaveCSS("border-bottom-width", "3px");
    await expect(page.locator("body")).toHaveCSS("font-family", /^"Source Sans 3",/);
    await audit(page, `lumen-dark at ${width}px`, recordedExceptions("lumen-dark"));
    await menu.choose("light");
  }
});

for (const skin of ["cerulean", "flatly", "darkly", "cyborg", "cosmo", "lumen", "simplex", "spacelab"]) {
  test(`${skin} keeps navbar menu options readable in both modes`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const menu = colorMode(page);
      for (const mode of ["light", "dark"]) {
        await menu.choose(mode);
        await menu.trigger.click();
        const options = page.locator("#site-color-mode-options .menu-item");
        for (const option of await options.all()) {
          expect((await readContrast(option)).text, `${mode} at ${width}px`).toBeGreaterThanOrEqual(4.5);
        }
        await page.keyboard.press("Escape");
      }
      await menu.choose("light");
    }
  });
}

for (const skin of ["cerulean", "flatly", "darkly", "cyborg", "laurel"]) {
  test(`${skin} keeps regular Project links and callouts readable in both modes`, async ({ page }) => {
    await offline(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
      const link = page.locator(".chulapa-header .btn-solid.theme-primary");
      for (const mode of ["light", "dark"]) {
        await colorMode(page).choose(mode);
        const label = `${mode} at ${width}px`;
        const normal = await readContrast(link);
        expect(normal.text, label).toBeGreaterThanOrEqual(4.5);
        expect(Math.max(normal.border, normal.fill), label).toBeGreaterThanOrEqual(3);
        await link.hover();
        expect((await readContrast(link)).text, label).toBeGreaterThanOrEqual(4.5);
        await page.mouse.move(0, 0);
        await page.keyboard.press("Tab");
        await link.focus();
        const focus = await readContrast(link);
        expect(focus.text, label).toBeGreaterThanOrEqual(4.5);
        expect(focus.showsFocus ? focus.focus : 0, label).toBeGreaterThanOrEqual(3);
        await link.blur();

        for (const kind of ["note", "tip", "important", "warning", "caution"]) {
          const callout = page.locator(`.callout-${kind}`);
          const contrast = await readContrast(callout);
          expect(contrast.text, `${kind}, ${label}`).toBeGreaterThanOrEqual(4.5);
          expect(contrast.before, `${kind} title, ${label}`).toBeGreaterThanOrEqual(4.5);
          await expect(callout).toHaveCSS("border-top-left-radius", "12px");
        }
      }
      await colorMode(page).choose(skin === "cyborg" || skin === "darkly" ? "dark" : "light");
    }
  });
}

for (const [skin, surface, link] of [
  ["cyborg", "rgb(255, 255, 255)", [42, 159, 214]],
  ["quartz", "rgb(255, 255, 255)", [232, 50, 131]],
  ["slate", "rgb(255, 255, 255)", [0, 96, 202]],
  ["solar", "rgb(253, 246, 227)", [42, 161, 152]],
  ["vapor", "rgb(255, 255, 255)", [111, 66, 193]],
]) {
  test(`${skin} keeps its native light surface and article links`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
      await colorMode(page).choose("light");
      await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
      await expect(page.locator("body")).toHaveCSS("background-color", surface);
      const actualLink = await page.locator('[data-contrast="article-link"]').evaluate((element) => {
        const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
        const context = canvas.getContext("2d");
        context.fillStyle = getComputedStyle(element).color;
        context.fillRect(0, 0, 1, 1);
        return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      });
      expect(actualLink).toEqual(link);
      await audit(page, `${skin}-native-light at ${width}px`, recordedExceptions(`${skin}-native-light`));
      await colorMode(page).choose("dark");
    }
  });
}

for (const skin of ["cyborg", "quartz", "slate", "solar", "vapor"]) {
  test(`${skin} audits Chulapa components in native light and dark modes`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
      for (const mode of ["light", "dark"]) {
        await colorMode(page).choose(mode);
        await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
        const exceptionSet = mode === "light" ? `${skin}-native-light` : skin;
        await audit(page, `${skin}-${mode} component sink at ${width}px`, recordedExceptions(exceptionSet));
      }
    }
  });
}

test("superhero keeps the native Bootswatch palettes and filled alerts", async ({ page }) => {
  await offline(page);
  await page.emulateMedia({ colorScheme: "light" });
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/skins/superhero/", { waitUntil: "domcontentloaded" });
    const root = page.locator("html");
    const menu = colorMode(page);
    const alert = page.locator('[data-contrast="alert-primary"]');
    await expect(root).toHaveCSS("color-scheme", "dark");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(15, 37, 55)");
    await expect(alert).toHaveCSS("background-color", "rgb(223, 105, 25)");
    await expect(alert).toHaveCSS("color", "rgb(255, 255, 255)");
    await menu.choose({ label: "Light theme" });
    await expect(root).toHaveCSS("color-scheme", "light");
    await expect(root).toHaveCSS("--bs-primary-base", "#df6919");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator("body")).toHaveCSS("font-family", /^Barlow,/);
    await expect(alert).toHaveCSS("background-color", "rgb(223, 105, 25)");
    await audit(page, `superhero-light at ${width}px`, recordedExceptions("superhero-light"));
    await menu.choose("system");
    await expect(root).toHaveCSS("color-scheme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(root).toHaveCSS("color-scheme", "dark");
    await menu.choose("dark");
    await page.emulateMedia({ colorScheme: "light" });
  }
});

// The drawer title takes the brand color, not the dimmed link ink.
for (const skin of ["lux", "sketchy"]) {
  test(`${skin} keeps the wordmark ligatures and brand color in its drawer title`, async ({ page }) => {
    await offline(page);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Toggle navigation" }).click();
    const title = page.locator("#primary-menu-title");
    // Letter spacing turns off the Chulapa ligatures.
    await expect(title.locator(".chulapa")).toHaveCSS("letter-spacing", "normal");
    await expect(title).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(page.locator(".chulapa-navbar .navbar-brand .chulapa").first()).toHaveCSS("letter-spacing", "normal");
  });
}

test("Cerulean keeps the Bootswatch v6 palette and component treatments", async ({ page }) => {
  await offline(page);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/skins/cerulean/", { waitUntil: "domcontentloaded" });
    const root = page.locator("html");
    const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
    const button = page.locator('[data-contrast="solid-primary"]');
    await expect(root).toHaveCSS("--bs-primary-base", "#2fa4e7");
    await expect(root).toHaveCSS("--bs-primary-bg", "#019de4");
    await expect(root).toHaveCSS("--bs-green-500", "#44b125");
    await expect(root).toHaveCSS("--bs-gray-200", "#e4ecf3");
    await expect(navigation).toHaveCSS("background-image", /^linear-gradient\(100deg/);
    await expect(page.getByRole("contentinfo")).toHaveCSS("background-image", "none");
    await expect(button).toHaveCSS("background-image", /^linear-gradient\(/);
    await button.hover();
    await page.mouse.down();
    await expect(button).toHaveCSS("background-image", "none");
    await page.mouse.up();
    // The primary navbar keeps Bootswatch's gradient in the native dark palette.
    await root.evaluate((element) => { element.dataset.bsTheme = "dark"; });
    await expect(root).toHaveCSS("color-scheme", "dark");
    await expect(root).toHaveCSS("--bs-primary-base", "#2fa4e7");
    await expect(navigation).toHaveCSS("background-image", /^linear-gradient\(100deg/);
  }
});

for (const [skin, scheme, tokens, navbar, h2, heading] of [
  ["flatly", "light", { "--bs-primary-base": "#2c3e50", "--bs-success-bg": "#12a88b", "--bs-gray-200": "#ecf0f1" }, "rgb(44, 62, 80)", "700", "900"],
  ["darkly", "dark", { "--bs-blue-500": "#375a7f", "--bs-green-500": "#00bc8c", "--bs-success-bg": "#09a97e", "--bs-gray-900": "#222" }, "rgb(55, 90, 127)", "700", "900"],
  ["journal", "light", { "--bs-blue-500": "#eb6864", "--bs-danger-bg": "#ea7400", "--bs-gray-200": "#ebe7e3", "--bs-heading-line-height": "1.1" }, "rgb(235, 104, 100)", "600", "600"],
  ["litera", "light", { "--bs-blue-500": "#4582ec", "--bs-green-500": "#02b875", "--bs-gray-300": "#ddd" }, "rgb(69, 130, 236)", "700", "700"],
  ["lux", "light", { "--bs-gray-900": "#1a1a1a", "--bs-border-width": "0px", "--bs-btn-input-padding-y": "0.75rem" }, "rgb(26, 26, 26)", "700", "700"],
  ["pulse", "light", { "--bs-purple-500": "#593196", "--bs-violet-500": "#ac8ce1", "--bs-radius-5": "0.375rem" }, "rgb(89, 49, 150)", "600", "600"],
  ["united", "light", { "--bs-orange-500": "#e95420", "--bs-purple-500": "#772953", "--bs-warning-bg": "#ec8c04" }, "rgb(233, 84, 32)", "500", "500"],
  ["cyborg", "dark", { "--bs-blue-500": "#2a9fd6", "--bs-primary-bg": "#009eda", "--bs-gray-700": "#282828" }, "rgb(0, 158, 218)", "500", "500"],
  ["slate", "dark", { "--bs-primary-base": "#3a3f44", "--bs-gray-900": "#272b30", "--bs-btn-input-padding-y": "0.75rem" }, "rgb(58, 63, 68)", "600", "600"],
  ["solar", "dark", { "--bs-blue-500": "#b58900", "--bs-gray-800": "#073642", "--bs-link-color": "#2aa198" }, "rgb(181, 137, 0)", "600", "600"],
  ["materia", "light", { "--bs-blue-500": "#2196f3", "--bs-gray-600": "#666", "--bs-btn-input-padding-y": "0.625rem" }, "rgb(33, 150, 243)", "500", "500"],
  ["minty", "light", { "--bs-teal-500": "#78c2ad", "--bs-pink-500": "#f3969a", "--bs-radius-5": "0.625rem" }, "rgb(120, 194, 173)", "600", "600"],
  ["brite", "light", { "--bs-lime-500": "#a2e436", "--bs-border-width": "2px", "--bs-body-font-size": ".875rem" }, "rgb(162, 228, 54)", "500", "500"],
  ["morph", "light", { "--bs-blue-500": "#378dfc", "--bs-gray-200": "#d9e3f1", "--bs-gray-900": "#212529", "--bs-btn-input-padding-x": "1.5rem" }, "rgb(55, 141, 252)", "500", "500"],
  ["yeti", "light", { "--bs-blue-500": "#008cba", "--bs-gray-200": "#eee", "--bs-radius-5": "0.25rem" }, "rgb(0, 140, 186)", "600", "600"],
  ["sandstone", "light", { "--bs-blue-500": "#325d88", "--bs-success-bg": "#46b925", "--bs-gray-800": "#3e3f3a" }, "rgb(50, 93, 136)", "500", "500"],
  ["sketchy", "light", { "--bs-gray-800": "#333", "--bs-border-width": "2px", "--bs-radius-5": "25px" }, "rgb(51, 51, 51)", "500", "500"],
  ["quartz", "dark", { "--bs-pink-500": "#e83283", "--bs-purple-500": "#686dc3", "--bs-btn-input-padding-x": "1.5rem" }, "rgb(232, 50, 131)", "700", "700"],
  ["versa", "light", { "--bs-gray-900": "#161616", "--bs-body-font-size": ".9375rem", "--bs-success-bg": "#07ac45" }, "rgb(22, 22, 22)", "500", "500"],
  ["zephyr", "light", { "--bs-blue-500": "#3459e6", "--bs-gray-975": "#0d1013", "--bs-success-bg": "#2aa878" }, "rgb(52, 89, 230)", "600", "600"],
  ["vapor", "dark", { "--bs-purple-500": "#6f42c1", "--bs-cyan-500": "#32fbe2", "--bs-border-width": "0px" }, "rgb(111, 66, 193)", "500", "500"],
]) {
  test(`${skin} keeps the Bootswatch v6 palette and typography`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    const root = page.locator("html");
    await expect(root).toHaveCSS("color-scheme", scheme);
    for (const [token, value] of Object.entries(tokens)) await expect(root, token).toHaveCSS(token, value);
    await expect(page.getByRole("navigation", { name: "Primary", exact: true })).toHaveCSS("background-color", navbar);
    await expect(page.locator("main h2").first()).toHaveCSS("font-weight", h2);
    await expect(page.locator("h1").first()).toHaveCSS("font-weight", heading);
  });
}

test("sketchy draws hand-drawn corners on its components", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/sketchy/", { waitUntil: "domcontentloaded" });
  // Bootswatch gives buttons the input outline instead of the radius scale.
  await expect(page.locator('[data-contrast="solid-primary"]')).toHaveCSS("border-top-left-radius", "255px 25px");
  await expect(page.locator(".badge").first()).toHaveCSS("border-top-left-radius", "255px 25px");
});

test("sandstone keeps the Bootswatch body color and control typography", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/sandstone/", { waitUntil: "domcontentloaded" });
  const body = page.locator("body");
  await expect(body).toHaveCSS("color", "rgb(62, 63, 58)");
  await expect(body).toHaveCSS("font-family", /^"DM Sans"/);
  const primary = page.locator('[data-contrast="solid-primary"]');
  await expect(primary).toHaveCSS("font-size", "13px");
  await expect(primary).toHaveCSS("text-transform", "uppercase");
});

for (const skin of ["cosmo", "simplex", "spacelab", "academia", "chulapa", "journal", "litera", "lumen", "lux", "materia", "sandstone", "superhero", "universal", "zephyr", "laurel", "expressive", "glass", "charcoal"]) {
  test(`${skin} matches callout title typography to article headings`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    const callout = page.locator("article .callout-note").first();
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      const { title, heading, bodySize, decoration } = await callout.evaluate((element) => {
        const typography = (style) => ({
          fontFamily: style.fontFamily,
          fontStyle: style.fontStyle,
          fontWeight: style.fontWeight,
          textTransform: style.textTransform,
          fontSize: style.fontSize,
          letterSpacing: style.letterSpacing,
        });
        const title = getComputedStyle(element, "::before");
        return {
          title: typography(title),
          heading: typography(getComputedStyle(element.closest("article").querySelector("h2"))),
          bodySize: getComputedStyle(element).fontSize,
          decoration: title.textDecorationLine,
        };
      });
      for (const property of ["fontFamily", "fontStyle", "fontWeight", "textTransform"]) {
        expect(title[property], `${mode} ${property}`).toBe(heading[property]);
      }
      if (title.letterSpacing !== heading.letterSpacing) {
        const spacing = (style) => parseFloat(style.letterSpacing) / parseFloat(style.fontSize);
        expect(spacing(title), `${mode} proportional letter spacing`).toBeCloseTo(spacing(heading), 4);
      }
      expect(title.fontSize, mode).toBe(bodySize);
      expect(decoration, mode).toBe("none");
    }
  });
}

for (const skin of ["versa", "zephyr", "laurel", "expressive", "glass", "charcoal"]) {
  test(`${skin} gives callouts the alert surface in both modes`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    const callout = page.locator("article .callout-note").first();
    await callout.evaluate((element) => {
      // A note callout takes the surface, border and corners of the info alert.
      element.insertAdjacentHTML("beforebegin", '<p class="alert theme-info" id="callout-alert-probe">Alert</p>');
    });
    const alert = page.locator("#callout-alert-probe");
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      for (const property of ["background-color", "border-top-color", "border-top-left-radius"]) {
        const expected = await alert.evaluate((element, property) =>
          getComputedStyle(element).getPropertyValue(property), property);
        await expect(callout).toHaveCSS(property, expected);
      }
      const contrast = await readContrast(callout);
      expect(contrast.text, `${mode} body`).toBeGreaterThanOrEqual(4.5);
      expect(contrast.before, `${mode} title`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

// Bootswatch compiles its changes into Bootstrap's cascade layers, so the
// utilities and Bootstrap's later or more specific rules still win over them.
for (const skin of ["cosmo", "simplex", "spacelab", "cerulean", "flatly", "darkly", "journal", "litera", "lumen", "lux", "pulse", "united", "cyborg", "slate", "solar", "materia", "minty", "yeti", "sketchy", "quartz", "vapor", "morph", "brite", "sandstone", "versa", "zephyr"]) {
  test(`${skin} keeps Bootstrap's cascade over the Bootswatch v6 rules`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    await page.locator("main").evaluate((main) => main.insertAdjacentHTML("beforeend", `
      <div id="cascade-probe">
        <h1 class="fs-md">Sized heading</h1><h1>Default heading</h1>
        <input class="form-control is-invalid" aria-label="Invalid"><input class="form-control" aria-label="Valid">
        <button type="button" class="btn-solid theme-primary">Solid</button>
        <a class="btn btn-solid theme-primary" href="#">Combined</a>
        <a class="btn btn-solid btn-lg theme-primary" href="#">Large</a>
        <table class="table"><tbody><tr><td>123</td></tr></tbody></table>
      </div>`));
    const probe = page.locator("#cascade-probe");
    const style = (locator, property) => locator.evaluate((element, name) => getComputedStyle(element)[name], property);
    const [sized, plain] = [probe.locator("h1").first(), probe.locator("h1").last()];
    expect(await style(sized, "fontSize"), skin).not.toBe(await style(plain, "fontSize"));
    const [invalid, valid] = [probe.locator(".is-invalid"), probe.locator(".form-control:not(.is-invalid)")];
    expect(await style(invalid, "borderTopColor"), skin).not.toBe(await style(valid, "borderTopColor"));
    // A later Bootstrap rule wins where it shares an element with the theme's:
    // .btn-solid keeps its fill on a .btn, and .btn-lg its size tokens.
    for (const button of await probe.locator(".btn-solid").all()) {
      expect(await style(button, "backgroundColor"), skin).not.toBe("rgba(0, 0, 0, 0)");
    }
    const token = (locator, name) => locator.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property).trim(), name);
    const large = probe.getByRole("link", { name: "Large" });
    const root = page.locator("html");
    expect(await token(large, "--bs-btn-font-size"), skin).toBe(await token(root, "--bs-btn-input-lg-font-size"));
    expect(await token(large, "--bs-btn-min-height"), skin).toBe(await token(root, "--bs-btn-input-lg-min-height"));

    // The skin scope adds no specificity to Bootswatch's .table selector.
    await page.addStyleTag({ content: "@layer custom { main .table { font-variant-numeric: proportional-nums; } }" });
    await expect(probe.locator(".table")).toHaveCSS("font-variant-numeric", "proportional-nums");
  });
}

test("sketchy follows the outline at card edges and keeps card group joins square", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/sketchy/", { waitUntil: "domcontentloaded" });
  await page.locator("main").evaluate((main) => {
    const photo = "test/assets/img/kitchen-sink/forest.webp";
    main.insertAdjacentHTML("beforeend", `
      <div id="card-corners">
        <div class="card">
          <div class="card-header">Header</div>
          <div class="card-body">Body</div>
          <div class="card-footer">Footer</div>
        </div>
        <div class="card">
          <img class="card-img-top" src="${photo}" alt="">
          <img class="card-img-bottom" src="${photo}" alt="">
          <div class="card-img-overlay">Overlay</div>
        </div>
        <div class="card" dir="ltr">
          <img class="card-img-start" src="${photo}" alt="">
          <img class="card-img-end" src="${photo}" alt="">
        </div>
        <div class="card" dir="rtl">
          <img class="card-img-start" src="${photo}" alt="">
          <img class="card-img-end" src="${photo}" alt="">
        </div>
        <div class="card-group">
          <div class="card"><img class="card-img-top" src="${photo}" alt=""><div class="card-footer">First</div></div>
          <div class="card"><img class="card-img-top" src="${photo}" alt=""><div class="card-footer">Last</div></div>
        </div>
      </div>`);
  });
  const cards = page.locator("#card-corners");
  const curve = "3px 23px";
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const mode of ["light", "dark"]) {
      await page.locator("html").evaluate((root, mode) => { root.dataset.bsTheme = mode; }, mode);
      await expect(cards.locator(".card").first()).toHaveCSS("border-top-left-radius", "5px 25px");
      for (const [selector, corner] of [
        [".card-header", "top-left"],
        [".card-footer", "bottom-right"],
        [".card-img-top", "top-right"],
        [".card-img-bottom", "bottom-right"],
        [".card-img-overlay", "top-left"],
        ['[dir="ltr"] .card-img-start', "top-left"],
        ['[dir="ltr"] .card-img-end', "bottom-right"],
        ['[dir="rtl"] .card-img-start', "bottom-right"],
        ['[dir="rtl"] .card-img-end', "top-left"],
      ]) {
        await expect(cards.locator(selector).first()).toHaveCSS(`border-${corner}-radius`, curve);
      }
      await expect(cards.locator(".card-footer").first()).toHaveCSS("border-bottom-left-radius", "3px");
      const join = width === 1280 ? "3px 23px" : curve;
      const group = cards.locator(".card-group");
      await expect(group.locator(".card").first()).toHaveCSS("border-top-right-radius", width === 1280 ? "5px 25px" : "5px 25px");
      await expect(group.locator(".card-img-top").last()).toHaveCSS("border-top-left-radius", join);
      await expect(group.locator(".card-footer").first()).toHaveCSS("border-bottom-right-radius", join);
    }
  }
});

test("preserves authored inline code colors and contrast in both modes", async ({ page }) => {
  await offline(page);
  const skins = ["chulapa", "butterfly-dark", "butterfly-dim", "listen", "twitter-dim", "twitter-lights-out"];
  for (const skin of skins) {
    await page.goto(`test/skins/${skin}/`);
    const inlineCode = page.locator("#surfaces p code").first();
    const authoredMode = skin === "chulapa" ? "light" : "dark";
    const authoredColor = skin === "chulapa" ? "rgb(232, 14, 97)" : "rgb(233, 70, 142)";
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const label = `${skin} ${mode} inline code at ${width}px`;
        if (mode === authoredMode) await expect(inlineCode, label).toHaveCSS("color", authoredColor);
        expect((await readContrast(inlineCode)).text, label).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});

for (const [label, path, mode] of [
  ["Navi", "test/skins/navi/", "light"],
  ["Auto Themer light", "test/search-fuse/test/posts/tapas/", "light"],
  ["Auto Themer dark", "test/search-fuse/test/posts/tapas/", "dark"],
]) {
  test(`keeps navbar icon controls legible in ${label}`, async ({ page }) => {
    await offline(page);
    await page.goto(path);
    if (label !== "Navi") await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", mode);
    const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
    const menu = navigation.getByRole("button", { name: "Toggle navigation", includeHidden: true });
    const search = navigation.getByRole("link", { name: "Search the market" });
    if (label !== "Navi") {
      // Simulate a custom hover color that matches the actual navbar surface.
      await navigation.evaluate((nav) => nav.style.setProperty("--bs-navbar-hover-color", "var(--bs-bg-1)"));
    }

    const session = await page.context().newCDPSession(page);
    try {
      await session.send("DOM.enable");
      await session.send("CSS.enable");
      const { root } = await session.send("DOM.getDocument");
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        if (width === 390) {
          await expect(menu).toBeVisible();
        } else {
          await expect(menu).toBeHidden();
        }
        for (const [control, selector, icon, metric] of [
          [menu, ".navbar-toggler", menu.locator(".navbar-toggler-icon"), "fill"],
          [search, ".chulapa-search-toggle", search.locator(".bi-search"), "text"],
        ]) {
          if ((control === menu && width !== 390) || (control === search && label === "Navi")) continue;
          await expect(control).toBeVisible();
          const { nodeId } = await session.send("DOM.querySelector", {
            nodeId: root.nodeId, selector: `nav[aria-label="Primary"] ${selector}`,
          });
          for (const pseudoClasses of [[], ["hover"], ["focus", "focus-visible"], ["hover", "active"]]) {
            await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: pseudoClasses });
            const state = `${selector} at ${width}px, ${pseudoClasses.join("+") || "rest"}`;
            await expect(control, state).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
            expect((await readContrast(icon))[metric], state).toBeGreaterThanOrEqual(3);
            const reading = await readContrast(control);
            if (pseudoClasses.includes("hover")) expect(reading.border, state).toBeGreaterThanOrEqual(3);
            if (pseudoClasses.includes("focus-visible")) {
              expect(reading.showsFocus ? reading.focus : 0, state).toBeGreaterThanOrEqual(3);
            }
          }
          await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
        }
      }
    } finally {
      await session.detach();
    }
  });
}

test("lets reviewers move between the skins and pages of the previews", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/");
  await expect(page.locator("tbody tr")).toHaveCount(catalog.length);
  await page.getByRole("row", { name: /^butterfly light/ }).getByRole("link", { name: "Components" }).click();
  await expect(page).toHaveURL(/\/test\/skins\/butterfly\/test\/article\/sink\/$/);
  await expect(page.getByRole("navigation", { name: "Primary", exact: true }).getByRole("link", { name: "Components" }))
    .toHaveAttribute("aria-current", "page");
  // The selector keeps the page and section in the new skin.
  await page.goto("test/skins/butterfly/test/article/sink/#callouts");
  const previews = page.getByRole("navigation", { name: "Skin previews" });
  await previews.getByLabel("Skin").selectOption("deeply");
  await expect(page).toHaveURL(/\/test\/skins\/deeply\/test\/article\/sink\/#callouts$/);
  await page.getByRole("navigation", { name: "Skin previews" }).getByRole("link", { name: "All skins" }).click();
  await expect(page).toHaveURL(/\/test\/skins\/$/);
});

for (const [skin, scheme] of audited) {
  test(`${skin} keeps its primary and accessible states at mobile and desktop widths`, async ({ page }) => {
    await offline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      // Start the audit once the document has loaded its CSS and modules.
      // Unrelated images and embeds can still be loading.
      await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
      const html = page.locator("html");
      await expect(html).toHaveCSS("--bs-primary-base", identity[skin]);
      await expect(html).toHaveCSS("color-scheme", scheme);
      await expect(html).toHaveAttribute("data-bs-theme", scheme);
      const [navbarBackground, brandColor] = navbarIdentity[skin];
      const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
      await expect(navigation).toHaveCSS("background-color", navbarBackground);
      await expect(navigation.locator(".navbar-brand")).toHaveCSS("color", brandColor);
      await expect(page.getByRole("contentinfo")).toHaveCSS(
        "background-color", footerBackgrounds[skin] ?? navbarBackground,
      );
      if (topHat[skin]) {
        const actual = await html.evaluate((element, names) => {
          const style = getComputedStyle(element);
          return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
        }, Object.keys(topHat[skin]));
        expect(actual).toEqual(topHat[skin]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await audit(page, `${skin} at ${width}px`, recordedExceptions(skin));
    }
  });
}

for (const [skin, scheme, alternate] of audited) {
  const exceptions = alternate === skin ? recordedExceptions : componentExceptions;
  for (const { label, path, targets } of componentPages) {
    test(`${skin} renders the ${label} accessibly`, async ({ page }) => {
      await offline(page);
      // Bootstrap starts the carousels on load. Keep them on the first image,
      // so that a slow audit does not measure an active indicator. ScrollSpy
      // also changes colors while the page settles: without it, the table of
      // contents keeps its first link active and the others at rest.
      await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
        for (const carousel of document.querySelectorAll("[data-bs-autoplay='true']")) carousel.dataset.bsInterval = "3600000";
        document.querySelector("[data-bs-target='#chulapa-toc']")?.removeAttribute("data-bs-spy");
        document.querySelector("#chulapa-toc .nav-link")?.classList.add("active");
      }));
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`test/skins/${skin}/${path}`, { waitUntil: "domcontentloaded" });
        await markTargets(page, targets);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${skin} ${label} overflow`).toBe(true);
        await audit(page, `${skin} ${label} at ${width}px`, exceptions(skin));
        if (alternate === skin) {
          const alternateMode = scheme === "dark" ? "light" : "dark";
          await colorMode(page).choose(alternateMode);
          const variant = `${skin}-${alternateMode}`;
          await audit(page, `${variant} ${label} at ${width}px`, exceptions(variant));
          await colorMode(page).choose(scheme);
        }
      }
    });
  }

  test(`${skin} keeps the series progress and steps consistent`, async ({ page }) => {
    await offline(page);
    await page.goto(`test/skins/${skin}/test/series/walk-start/`);
    // A <progress> reads its fill as color and its track as background.
    const bar = page.locator(".chulapa-series-progress").first();
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const mode of ["light", "dark"]) {
        await page.locator("html").evaluate((root, mode) => { root.dataset.bsTheme = mode; }, mode);
        const label = `${skin} progress in ${mode} mode at ${width}px`;
        expect((await readContrast(bar)).text, label).toBeGreaterThanOrEqual(3);
        if ((skin === "gitdev" || skin === "gitdev-dark") && mode === "dark") {
          await expect(bar, label).toHaveCSS("color", "rgb(184, 167, 230)");
        }
      }
    }
    if (skin === "navi") {
      const fill = await bar.evaluate((bar) => getComputedStyle(bar).getPropertyValue("--bs-progress-bar-bg"));
      expect(fill).toContain("color-mix(in oklch");
    }
    // Both steps use the same type.
    const font = (control) => control.evaluate((element) => getComputedStyle(element).fontFamily);
    const walk = page.locator(".chulapa-series").first();
    const unavailable = walk.locator('.chulapa-series-link[aria-disabled="true"]');
    const available = walk.locator(".chulapa-series-link[href]");
    expect(await font(unavailable), skin).toBe(await font(available));
  });

  test(`${skin} keeps the search dialog and page readable in both modes`, async ({ page }) => {
    await offline(page);
    const readable = async (scope, label) => {
      await expect(scope.locator(".chulapa-search-results mark").first()).toBeVisible();
      await markTargets(scope, searchTargets);
      for (const mode of ["light", "dark"]) {
        await page.locator("html").evaluate((root, mode) => { root.dataset.bsTheme = mode; }, mode);
        for (const { name, text } of await readContrasts(scope.locator("[data-contrast^=search-]"))) {
          expect(text, `${skin} ${label} ${name} in ${mode} mode`).toBeGreaterThanOrEqual(4.5);
        }
      }
    };
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`test/skins/${skin}/test/search/?q=market`, { waitUntil: "domcontentloaded" });
    await readable(page.locator("main"), "page");
    // A search box inside a landing page follows the landing colors.
    await page.locator("main").evaluate((main) => main.classList.add("chulapa-landing"));
    await readable(page.locator("main"), "landing page");

    await page.goto(`test/skins/${skin}/test/archive/`, { waitUntil: "domcontentloaded" });
    await page.locator('[data-bs-target="#chulapa-search"]:visible').click();
    const dialog = page.locator("#chulapa-search");
    await dialog.getByRole("searchbox").fill("market");
    await readable(dialog, "dialog");
    // The keyboard reaches the close button and the results with a visible ring.
    for (const [key, target] of [["Shift+Tab", dialog.locator(".btn-close")], ["Tab", dialog.locator(".chulapa-search-title").first()]]) {
      await dialog.getByRole("searchbox").focus();
      await page.keyboard.press(key);
      await expect(target).toBeFocused();
      for (const mode of ["light", "dark"]) {
        await page.locator("html").evaluate((root, mode) => { root.dataset.bsTheme = mode; }, mode);
        const { focus, showsFocus } = await readContrast(target);
        expect(showsFocus, `${skin} ${key} shows a ring in ${mode} mode`).toBe(true);
        expect(focus, `${skin} ${key} ring in ${mode} mode`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test(`${skin} keeps the side table of contents readable on the page colors`, async ({ page }) => {
    await offline(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const bodyBackground = () => page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);
    // Below lg: the floating pill and the bottom drawer.
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(`test/skins/${skin}/test/article/sink/`);
    const pill = page.getByRole("button", { name: "On this page" });
    expect((await readContrast(pill)).text, `${skin} pill`).toBeGreaterThanOrEqual(4.5);
    await pill.click();
    const drawer = page.getByRole("dialog", { name: "On this page" });
    await expect(drawer).toBeVisible();
    await expect(drawer, skin).toHaveCSS("background-color", await bodyBackground());
    for (const name of ["The market", "The tables"]) {
      expect((await readContrast(drawer.getByRole("link", { name, exact: true }))).text, `${skin} drawer ${name}`).toBeGreaterThanOrEqual(4.5);
    }
    await page.keyboard.press("Escape");
    // From lg: the column next to the article, with its title and current section.
    await page.setViewportSize({ width: 1280, height: 900 });
    const index = page.getByRole("navigation", { name: "Side table of contents" });
    await expect(index).toBeVisible();
    expect((await readContrast(page.locator(".chulapa-sidetoc .drawer-title"))).text, `${skin} title`).toBeGreaterThanOrEqual(4.5);
    for (const name of ["The market", "The tables"]) {
      expect((await readContrast(index.getByRole("link", { name, exact: true }))).text, `${skin} column ${name}`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

// Bootstrap's white progress labels disappear on a light primary (#328).
for (const skin of ["academia", "chulapa", "deeply", "expressive", "focal", "laurel", "listen", "lux", "media", "mickie", "skeeblu", "versa", "wandoo"]) {
  test(`${skin} keeps the labels of progress bars and primary navbars readable`, async ({ page }) => {
    await page.goto(`test/skins/${skin}/`, { waitUntil: "domcontentloaded" });
    await page.locator("#states").evaluate((anchor) => {
      anchor.insertAdjacentHTML("afterend", `
        <div class="progress" role="progressbar" aria-label="Sample" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar w-50" data-sample="bar">50%</div>
        </div>
        <div class="navbar bg-primary"><span data-sample="navbar" style="color: var(--bs-primary-contrast)">Label</span></div>
      `);
    });
    for (const mode of ["light", "dark"]) {
      await page.locator("html").evaluate((root, mode) => { root.dataset.bsTheme = mode; }, mode);
      for (const sample of ["bar", "navbar"]) {
        expect((await readContrast(page.locator(`[data-sample="${sample}"]`))).text, `${sample} in ${mode} mode`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test("keeps the component styles of the maintainer skins", async ({ page }) => {
  await offline(page);
  const primary = () => page.locator("html").evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--bs-primary-fg)";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  // Academia and Media: the icons of links that keep the text color take the primary.
  for (const skin of ["academia", "media"]) {
    await page.goto(`test/skins/${skin}/test/article/sink/`);
    await expect(page.locator(".chulapa-share-links .bi").first(), skin).toHaveCSS("color", await primary());
    await expect(page.locator(".chulapa-author .bi").first(), skin).toHaveCSS("color", await primary());
  }
  await expect(page.locator(".chulapa-page-date .bi").first()).toHaveCSS("color", await primary());
  // Chulapa's own skin draws the series panel with square corners.
  await page.goto("test/skins/chulapa/test/series/walk-start/");
  await expect(page.locator(".chulapa-series-indices")).toHaveCSS("border-top-left-radius", "0px");
});

test("keeps Chulapa's navbar typography in the skins that customize it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  // Chulapa's brand is 1.25rem and bold, and the active link is bold. Media
  // keeps its heavier brand and heading-font navigation, and the Chulapa skin
  // keeps its body font in the navbar.
  for (const [skin, brandWeight, linkFont] of [
    ["gitdev", "700", /^"Inter Tight"/],
    ["focal", "700", /^"Fira Sans"/],
    ["media", "700", /^"Mona Sans"/],
    ["chulapa", "700", /^"Ibarra Real Nova"/],
  ]) {
    await page.goto(`test/skins/${skin}/`);
    const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
    const brand = navigation.locator(".navbar-brand");
    const links = navigation.locator(".nav-link");
    const active = navigation.locator('.nav-link[aria-current="page"]');
    await expect(brand, skin).toHaveCSS("font-size", "20px");
    await expect(brand, skin).toHaveCSS("font-weight", brandWeight);
    await expect(links.first(), skin).toHaveCSS("font-family", linkFont);
    expect(Number(await active.evaluate((link) => getComputedStyle(link).fontWeight)), skin)
      .toBeGreaterThanOrEqual(700);
  }
});

test("preserves TopHat's explicit button geometry and Hollar's original primary button", async ({ page }) => {
  const button = page.locator('[data-contrast="solid-primary"]');
  await page.goto("test/skins/electro/");
  await expect(button).toHaveCSS("border-top-left-radius", "20.8px");
  await button.evaluate((element) => element.classList.add("btn-sm"));
  await expect(button).toHaveCSS("border-top-left-radius", "12.8px");
  await button.evaluate((element) => element.classList.replace("btn-sm", "btn-lg"));
  await expect(button).toHaveCSS("border-top-left-radius", "25.6px");

  await page.goto("test/skins/graymor/");
  await expect(button).toHaveCSS("border-top-left-radius", "0px");
  await page.goto("test/skins/hollar/");
  await expect(button).toHaveCSS("background-color", "rgb(82, 129, 101)");
  await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("keeps TopHat's own Deeply component values and uses native surfaces in the generated light variant", async ({ page }) => {
  await page.goto("test/skins/deeply/", { waitUntil: "domcontentloaded" });
  await page.locator("#states").evaluate((anchor) => {
    anchor.insertAdjacentHTML("afterend", `
      <table class="table table-striped table-hover">
        <tbody>
          <tr><td data-deeply="striped-cell">Striped row</td></tr>
          <tr class="theme-warning"><td data-deeply="table-cell">Warning row</td></tr>
        </tbody>
      </table>
      <div class="theme-warning"><p class="alert d-block" data-deeply="alert">Warning alert</p></div>
      <div class="card">
        <div class="card-header" data-deeply="card-header">Card header</div>
        <div class="card-body">Card body</div>
        <div class="card-footer" data-deeply="card-footer">Card footer</div>
      </div>
      <label for="deeply-disabled">Disabled sample</label>
      <input id="deeply-disabled" class="form-control" value="Unavailable" disabled>
    `);
  });
  const striped = page.locator('[data-deeply="striped-cell"]');
  const cell = page.locator('[data-deeply="table-cell"]');
  const alert = page.locator('[data-deeply="alert"]');
  const input = page.locator("#deeply-disabled");

  // TopHat sets the stripes, row hover and borders; Bootstrap colors the rows
  // and alerts, which chulapa had filled with the role color.
  await expect(striped).toHaveCSS("box-shadow", /rgba\(255, 255, 255, 0\.05\).*inset/);
  await expect(striped).toHaveCSS("border-bottom-color", "rgba(255, 255, 255, 0.3)");
  await expect(cell).not.toHaveCSS("background-color", "rgb(13, 226, 234)");
  await expect(alert).not.toHaveCSS("background-color", "rgb(13, 226, 234)");
  const caps = [page.locator('[data-deeply="card-header"]'), page.locator('[data-deeply="card-footer"]')];
  // TopHat's gray card caps keep their surface and take white text.
  for (const cap of caps) await expect(cap).toHaveCSS("background-color", "rgb(111, 111, 111)");
  for (const target of [striped, cell, alert, ...caps]) {
    expect((await readContrast(target)).text).toBeGreaterThanOrEqual(4.5);
  }
  await cell.hover();
  expect((await readContrast(cell)).text).toBeGreaterThanOrEqual(4.5);
  await expect(input).toHaveCSS("background-color", "rgb(204, 204, 204)");
  await expect(input).toHaveCSS("color", "rgb(73, 80, 87)");

  await colorMode(page).choose({ label: "Light theme" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(input).not.toHaveCSS("background-color", "rgb(204, 204, 204)");
  expect((await readContrast(cell)).text).toBeGreaterThanOrEqual(4.5);
});

// TopHat leaves blockquotes unstyled. Chulapa's reboot gave every quote a
// recessed surface, which Deeply and Preptor carried into chulapa2 (#140).
test("keeps TopHat blockquotes on the page surface in both modes", async ({ page }) => {
  await offline(page);
  const quotes = page.locator("main article blockquote");
  for (const skin of Object.keys(topHat)) {
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    await expect(quotes).toHaveCount(2);
    for (const mode of ["light", "dark"]) {
      await colorMode(page).choose(mode);
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        for (const quote of await quotes.all()) {
          const label = `${skin} ${mode} blockquote at ${width}px`;
          await expect(quote, label).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          expect((await readContrast(quote.locator("p").first())).text, label).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  }
});

// The maintainer skins that shaded quotes in Chulapa draw them like every
// other skin: no surface, Bootstrap's start border, and the same look for a
// Markdown quote and Bootstrap's figure.blockquote.
const formerlyShaded = ["butterfly-dark", "butterfly-dim", "listen", "twitter", "twitter-dim", "twitter-lights-out"];
test("draws quotes without a surface in the skins that shaded them in Chulapa", async ({ page }) => {
  await offline(page);
  const read = (box) => box.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.backgroundColor, style.paddingInlineStart, style.borderInlineStartWidth];
  });
  for (const skin of formerlyShaded) {
    await page.goto(`test/skins/${skin}/test/article/sink/`, { waitUntil: "domcontentloaded" });
    const markdown = page.locator("main article blockquote:not([class]):not(blockquote *, .blockquote *)");
    const figure = page.locator("main article figure.blockquote");
    await expect(markdown).toHaveCount(1);
    await expect(figure).toHaveCount(1);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const label = `${skin} at ${width}px`;
      const [markdownStyle, figureStyle] = await Promise.all([read(markdown), read(figure)]);
      expect(markdownStyle, label).toEqual(["rgba(0, 0, 0, 0)", "16px", "4px"]);
      expect(figureStyle, label).toEqual(markdownStyle);
      for (const box of [markdown, figure]) {
        expect((await readContrast(box.locator("p:not(.blockquote-footer)").first())).text, label).toBeGreaterThanOrEqual(4.5);
        expect((await readContrast(box.locator(".blockquote-footer"))).text, label).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});

for (const [skin, primaryScheme] of audited.filter(([, , alternate]) => !alternate)) {
  const alternateScheme = primaryScheme === "dark" ? "light" : "dark";
  test(`${skin} generates a ${alternateScheme} variant with the original typography`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: alternateScheme });
    await page.goto(`test/skins/${skin}/`);
    const themeMenu = colorMode(page);
    const body = page.locator("body");
    const heading = page.getByRole("heading", { name: "Skin contrast fixture" });
    const font = (element) => element.evaluate((node) => getComputedStyle(node).fontFamily);
    const bodyFont = await font(body);
    const titleFont = await font(heading);
    const primaryBackground = await body.evaluate((node) => getComputedStyle(node).backgroundColor);

    for (const mode of [alternateScheme, "system"]) {
      await themeMenu.choose(mode);
      await expect(page.locator("html")).toHaveCSS("color-scheme", alternateScheme);
      await expect(page.locator("html")).toHaveCSS("--bs-primary-base", identity[skin]);
      await expect(body).toHaveCSS("font-family", bodyFont);
      await expect(heading).toHaveCSS("font-family", titleFont);
      await expect(body).not.toHaveCSS("background-color", primaryBackground);
      const bodyBackground = await body.evaluate((node) => getComputedStyle(node).backgroundColor);
      await expect(page.getByRole("contentinfo")).toHaveCSS("background-color", bodyBackground);
      // Skin heading colors are tuned for the original scheme, so check them in
      // the generated one (#164).
      for (const title of [heading, page.locator("main h2").first()]) {
        expect((await readContrast(title)).text, `${skin} ${alternateScheme} heading`).toBeGreaterThanOrEqual(4.5);
      }
      await audit(page, `${skin} automatic ${alternateScheme} (${mode})`, recordedExceptions(`${skin}-${alternateScheme}`));
    }
    await page.emulateMedia({ colorScheme: primaryScheme });
    await expect(body).toHaveCSS("background-color", primaryBackground);
  });
}

test("keeps the intended article link colors of the skins", async ({ page }) => {
  for (const [skin, color] of [
    ["academia", "rgb(82, 173, 200)"],
    ["butterfly-dark", "rgb(77, 151, 255)"],
    ["listen", "rgb(30, 215, 96)"],
    ["towards", "rgb(53, 88, 118)"],
    ["twitter-lights-out", "rgb(29, 155, 240)"],
  ]) {
    await page.goto(`test/skins/${skin}/`);
    await expect(page.locator('[data-contrast="article-link"]'), skin).toHaveCSS("color", color);
  }
});

test("keeps the primary hue in generated variant links and navigation", async ({ page }) => {
  // Generated variants adjust only the primary's OKLCH lightness for their surface.
  const srgb = (locator) => locator.evaluate((element) => {
    const context = document.createElement("canvas").getContext("2d");
    context.fillStyle = getComputedStyle(element).color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
  });
  for (const [skin, variant, color] of [
    ["listen", "light", [0, 96, 25]],
  ]) {
    await page.goto(`test/skins/${skin}/`);
    await colorMode(page).choose(variant);
    await expect(page.locator("html")).toHaveCSS("color-scheme", variant);
    const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
    const active = navigation.locator(".nav-link[aria-current]").first();
    const article = page.locator('[data-contrast="article-link"]');
    for (const target of [active, article]) {
      expect(await srgb(target), skin).toEqual(color);
      expect((await readContrast(target)).text, skin).toBeGreaterThanOrEqual(4.5);
    }
    // Bootstrap underlines links in every state, so hover must change color.
    await article.hover();
    await expect.poll(() => srgb(article), skin).not.toEqual(color);
    expect((await readContrast(article)).text, skin).toBeGreaterThanOrEqual(4.5);
    await page.mouse.move(0, 0);
  }
});

test("sandstone keeps green content links and its primary navbar in its native dark mode", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/sandstone/", { waitUntil: "domcontentloaded" });
  await colorMode(page).choose("dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  const [green, navbar] = await page.locator("body").evaluate((body) => {
    const probe = body.appendChild(document.createElement("span"));
    const colors = ["--bs-green-400", "--bs-primary-bg"].map((token) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    });
    probe.remove();
    return colors;
  });
  const article = page.locator('[data-contrast="article-link"]');
  const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(article).toHaveCSS("color", green);
  await expect(navigation).toHaveCSS("background-color", navbar);
  await expect(navigation.locator(".nav-link[aria-current]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  expect((await readContrast(article)).text).toBeGreaterThanOrEqual(4.5);
  await article.hover();
  await expect(article).not.toHaveCSS("color", green);
  expect((await readContrast(article)).text).toBeGreaterThanOrEqual(4.5);
});

test("sets Media's interface elements in its heading face", async ({ page }) => {
  await page.goto("test/skins/media/");
  const main = page.getByRole("main");
  for (const target of [
    main.locator('[data-contrast="solid-primary"]'),
    page.locator("#skin-field"),
    page.getByRole("contentinfo"),
  ]) {
    await expect(target).toHaveCSS("font-family", /^"Mona Sans"/);
  }
  await expect(main.locator("p").first()).toHaveCSS("font-family", /^"Source Serif 4"/);
});

test("keeps fallback role labels aligned with contrast-color()", async ({ page }) => {
  // Browsers without contrast-color() use the fixed labels passed to roles.css.
  const topHatRoles = "primary,secondary,success,danger,info,warning,inverse".split(",");
  for (const [skin] of catalog) {
    const source = readFileSync(new URL(`../../_includes/skins/${skin}.css`, import.meta.url), "utf8");
    const own = source.match(/skins\/roles\.css names='([^']*)' labels='([^']*)'/);
    const topHat = source.match(/skins\/tophat\.css labels='([^']*)'/);
    if (!own && !topHat) continue;
    const names = own ? own[1].split(",") : topHatRoles;
    const labels = (own ? own[2] : topHat[1]).split(",");
    await page.goto(`test/skins/${skin}/`);
    const mismatches = await page.evaluate((roles) => {
      const probe = document.body.appendChild(document.createElement("span"));
      const resolve = (value) => { probe.style.color = value; return getComputedStyle(probe).color; };
      return roles.filter(([role, label]) => resolve(label) !== resolve(`var(--bs-${role}-contrast)`)).map(([role]) => role);
    }, names.map((name, index) => [name, labels[index]]));
    expect(mismatches, skin).toEqual([]);
  }
});

test("applies Bootstrap's dark rules to a dark primary skin", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("test/skins/listen/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-bs-theme", "dark");
  await expect(root).toHaveCSS("--bs-shadow-strength", "2.4");
  const select = page.locator("select.form-control").first();
  const darkCaret = await select.evaluate((element) => getComputedStyle(element).backgroundImage);
  await colorMode(page).choose("light");
  await expect(root).toHaveAttribute("data-bs-theme", "light");
  await expect(select).not.toHaveCSS("background-image", darkCaret);
});

test("switches between skins in the shared kitchen sink and keeps the color preference", async ({ page }) => {
  await page.goto("test/skins/focal/");
  const skin = page.getByRole("combobox", { name: "Skin", exact: true });
  const themeMenu = colorMode(page);
  await expect(skin.locator("option")).toHaveCount(catalog.length);
  await expect(page.locator("#bootstrap-kitchen-sink")).toBeVisible();
  await themeMenu.choose("dark");
  await skin.selectOption({ label: "media" });
  await expect(page).toHaveURL(/\/test\/skins\/media\/$/);
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "dark");
  await expect(page.locator("#bootstrap-kitchen-sink")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("--bs-primary-base", identity.media);
  const wordmark = page.getByRole("contentinfo")
    .getByRole("link", { name: "chulapa2 Jekyll Theme" }).locator(".chulapa");
  await expect(wordmark).toHaveCSS("font-variant-ligatures", "common-ligatures discretionary-ligatures");
  await skin.selectOption({ label: "listen" });
  await expect(page).toHaveURL(/\/test\/skins\/listen\/$/);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await themeMenu.choose({ label: "Light theme" });
  await skin.selectOption({ label: "focal" });
  await expect(page).toHaveURL(/\/test\/skins\/focal\/$/);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "light");
});

test("uses the named dark skin when a family provides one", async ({ page }) => {
  for (const [light, dark, background, linkColor] of [
    ["butterfly", "butterfly-dark", "rgb(0, 0, 0)", "rgb(77, 151, 255)"],
    ["gitdev", "gitdev-dark", "rgb(36, 41, 47)", "rgb(88, 166, 255)"],
    ["twitter", "twitter-lights-out", "rgb(0, 0, 0)", "rgb(29, 155, 240)"],
  ]) {
    await page.goto(`test/skins/${light}/`);
    await colorMode(page).choose("dark");
    await expect(page.locator("html")).toHaveCSS("--bs-primary-base", identity[dark]);
    await expect(page.locator("body")).toHaveCSS("background-color", background);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toHaveCSS("background-color", background);
    await expect(footer.locator(".chulapa-footer-brand a")).toHaveCSS("color", linkColor);
  }
});

test("uses the named or native light palette when starting from dark", async ({ page }) => {
  for (const [skin, , alternate] of catalog.filter(([, scheme, pair]) => scheme === "dark" && pair)) {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(`test/skins/${skin}/`);
    const root = page.locator("html");
    const themeMenu = colorMode(page);
    const icon = page.locator("#site-color-mode-icon");
    await expect(root).toHaveCSS("color-scheme", "dark");
    await expect(icon).toHaveClass("bi bi-moon-stars-fill");
    await themeMenu.choose({ label: "Light theme" });
    await expect(root).toHaveCSS("--bs-primary-base", identity[alternate]);
    await expect(root).toHaveCSS("color-scheme", "light");
    await expect(icon).toHaveClass("bi bi-sun-fill");
    await themeMenu.choose("system");
    await expect(root).toHaveCSS("color-scheme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(root).toHaveCSS("--bs-primary-base", identity[skin]);
    await expect(root).toHaveCSS("color-scheme", "dark");
    // Stored modes name the scheme, so return to the dark primary skin.
    await themeMenu.choose("dark");
    await expect(root).toHaveAttribute("data-bs-theme", "dark");
  }
});

test("Towards keeps its landing callout bands at 3:1 in each mode", async ({ page }) => {
  await offline(page);
  await page.goto("test/skins/towards/test/article/landing/", { waitUntil: "domcontentloaded" });
  // The band is a background layer, so a probe in each callout takes its color.
  await page.locator("main [class^='callout-']").evaluateAll((callouts) => callouts.forEach((callout) => {
    const probe = Object.assign(document.createElement("span"), { textContent: "band" });
    probe.style.color = "var(--_landing-band)";
    probe.dataset.contrast = callout.className;
    callout.append(probe);
  }));
  const probes = page.locator("main [class^='callout-'] > span[data-contrast]");
  await expect(probes).not.toHaveCount(0);
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    for (const { name, text } of await readContrasts(probes)) {
      expect(text, `${name} in ${mode} mode`).toBeGreaterThanOrEqual(3);
    }
  }
});
for (const [skin, surface] of [["morph", "rgb(55, 141, 252)"], ["brite", "rgb(255, 255, 255)"], ["lumen", "rgb(21, 140, 186)"]]) {
  for (const [fixture, background, foreground] of [
    ["hero", surface, "rgb(0, 0, 0)"],
    ["hero-photo", "rgb(32, 32, 32)", "rgb(255, 255, 255)"],
  ]) {
    test(`${skin} keeps project links readable on the ${fixture} in light mode`, async ({ page }) => {
      await offline(page);
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`test/skins/${skin}/test/headers/${fixture}/`, { waitUntil: "domcontentloaded" });
        await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
        const hero = page.locator(".chulapa-hero");
        await expect(hero).toHaveCSS("background-color", background);
        await expect(hero.getByRole("heading", { level: 1 })).toHaveCSS("color", foreground);
        await expect(hero.locator(".chulapa-subtitle")).toHaveCSS("color", foreground);
        const links = hero.locator(".chulapa-btn-project");
        await expect(links).toHaveCount(fixture === "hero-photo" ? 2 : 1);
        for (const link of await links.all()) {
          await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          await expect(link).toHaveCSS("color", foreground);
          expect((await readContrast(link)).text, `${width}px, default`).toBeGreaterThanOrEqual(4.5);
          await link.hover();
          await expect(link).toHaveCSS("background-color", foreground);
          expect((await readContrast(link)).text, `${width}px, hover`).toBeGreaterThanOrEqual(4.5);
          await page.mouse.move(0, 0);
          await link.focus();
          expect((await readContrast(link)).text, `${width}px, focus`).toBeGreaterThanOrEqual(4.5);
          await link.evaluate((element) => element.blur());
        }
      }
    });
  }
}
