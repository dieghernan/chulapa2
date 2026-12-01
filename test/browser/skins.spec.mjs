import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast, readContrasts } from "./contrast.mjs";

const authored = JSON.parse(readFileSync(new URL("./skin-identity.json", import.meta.url)));
const navbarIdentity = JSON.parse(readFileSync(new URL("./skin-navbar-identity.json", import.meta.url)));
const topHat = JSON.parse(readFileSync(new URL("./tophat-identity.json", import.meta.url)));
const topHatContrast = JSON.parse(readFileSync(new URL("./tophat-contrast.json", import.meta.url)));
const identity = {
  ...authored,
  ...Object.fromEntries(Object.entries(topHat).map(([name, vars]) => [name, vars["--bs-primary-base"]])),
};
const catalog = readFileSync(new URL("../../_includes/skins/catalog.html", import.meta.url), "utf8")
  .trim().split(/\r?\n/).map((row) => row.split("|"));
const footerBackgrounds = {
  gitdev: "rgb(13, 17, 23)",
  media: "rgb(36, 36, 36)",
};
const skeebluFooterContrast = {
  "normal/footer-copy/text": 2.38,
  "normal/footer-attribution/text": 1.30,
  "hover/footer-attribution/text": 1.22,
  "focus/footer-attribution/text": 1.22,
  "active/footer-attribution/text": 1.22,
};

test.use({ reducedMotion: "reduce" });
test.describe.configure({ mode: "parallel" });

test("registers exactly the skins with a recorded identity", () => {
  expect(catalog.map(([name]) => name).sort()).toEqual(Object.keys(identity).sort());
  expect(Object.keys(navbarIdentity).sort()).toEqual(Object.keys(identity).sort());
});

test("lets reviewers move between the skins and pages of the previews", async ({ page }) => {
  await page.route(/(youtube-nocookie|spotify)\.com|tile\.openstreetmap\.org/, (route) => route.abort());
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

async function audit(page, context, exceptions = {}) {
  const navigation = page.getByRole("navigation", { name: "Primary", exact: true });
  const toggle = navigation.getByRole("button", { name: "Toggle navigation" });
  if (await toggle.isVisible()) await toggle.click();
  const navLink = navigation.getByRole("link", { name: "Components" });
  await expect(navLink).toBeVisible();
  await navLink.evaluate((link) => { link.dataset.contrast = "navigation-link"; });
  const footer = page.getByRole("contentinfo");
  await footer.locator(".chulapa-footer-brand").evaluate((copy) => { copy.dataset.contrast = "footer-copy"; });
  await footer.locator(".chulapa-footer-brand a").evaluate((link) => { link.dataset.contrast = "footer-attribution"; });
  const fixture = page.locator("[data-contrast]");
  const interactive = "[data-contrast]:is(button, a, input)";
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument");
    const { nodeIds } = await session.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: interactive });
    const failures = [];
    for (const [state, pseudoClasses] of Object.entries({
      normal: [],
      hover: ["hover"],
      focus: ["focus", "focus-visible"],
      active: ["hover", "active"],
    })) {
      await Promise.all(nodeIds.map((nodeId) => session.send("CSS.forcePseudoState", {
        nodeId, forcedPseudoClasses: pseudoClasses,
      })));
      const readings = await readContrasts(state === "normal" ? fixture : page.locator(interactive));
      for (const reading of readings) {
        function checkContrast(metric, ratio, minimum) {
          const exception = exceptions[`${state}/${reading.name}/${metric}`];
          // Recorded stock color ratios are rounded to two decimal places.
          const floor = exception === undefined ? minimum : exception - 0.005;
          if (ratio < floor) failures.push(`${state}/${reading.name} ${metric} ${ratio.toFixed(2)}`);
        }
        if (reading.name.endsWith("-indicator")) {
          if (state === "normal") checkContrast("mark", reading.mark, 3);
          continue;
        }
        checkContrast("text", reading.text, 4.5);
        if (state === "focus") {
          checkContrast("outline", reading.showsFocus ? reading.focus : 0, 3);
        }
        if (state === "normal" && reading.name.startsWith("outline-")) {
          checkContrast("border", reading.border, 3);
        }
        if (state === "normal" && reading.name.startsWith("callout-")) {
          checkContrast("title", reading.before, 4.5);
        }
      }
    }
    expect(failures, context).toEqual([]);
  } finally {
    await session.detach();
    if (await toggle.isVisible()) await navigation.getByRole("button", { name: "Close menu" }).click();
  }
}

for (const [skin, scheme] of catalog) {
  test(`${skin} keeps its primary and accessible states at mobile and desktop widths`, async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/`);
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
      const footerContrast = skin === "skeeblu" ? skeebluFooterContrast : {};
      await audit(page, `${skin} at ${width}px`, { ...topHatContrast[skin], ...footerContrast });
    }
  });
}

// Every Chulapa component rebuilt so far, audited in each skin like the skin page.
const sinkTargets = {
  "project-link": (page) => page.locator(".chulapa-header").getByRole("link", { name: "Read the guide" }),
  "breadcrumb-link": (page) => page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Articles" }),
  "date": (page) => page.locator("main time").first(),
  "share-link": (page) => page.getByRole("link", { name: "Share on X" }),
  "author-name": (page) => page.getByRole("complementary", { name: "Author" }).getByRole("link", { name: "Guest Author" }),
  "author-location": (page) => page.getByRole("complementary", { name: "Author" }).getByRole("link", { name: "Madrid" }),
  "author-icon-fallback": (page) => page.getByRole("complementary", { name: "Author" }).getByRole("link", { name: "Twitter" }),
  "toc-section": (page) => page.locator("#chulapa-toc").getByRole("link", { name: "The market", exact: true }),
  "toc-subsection": (page) => page.locator("#chulapa-toc").getByRole("link", { name: "The tables", exact: true }),
  "kramdown-toc": (page) => page.locator("#markdown-toc a").first(),
  "content-link": (page) => page.locator("main article").getByRole("link", { name: "the shared tables" }),
  // Bootstrap colors these with the tertiary gray, --bs-fg-3.
  "blockquote-footer": (page) => page.locator(".blockquote-footer"),
  "figure-caption": (page) => page.locator(".figure-caption"),
  "caption": (page) => page.locator("article p.caption"),
  "blockquote-text": (page) => page.locator("article blockquote p"),
  "table-header": (page) => page.locator("article .table thead th").first(),
  "table-striped-cell": (page) => page.locator("article .table tbody td").first(),
  "footnote-ref": (page) => page.locator("a.footnote"),
  "footnote-text": (page) => page.locator(".footnotes li p"),
  "footnote-backlink": (page) => page.locator(".reversefootnote"),
  // Without cloudtag_url, tags are plain badges.
  "tag-badge-text": (page) => page.getByRole("list", { name: "Tags" }).getByText("madrid"),
  "footer-icon-link": (page) => page.getByRole("contentinfo").getByRole("link", { name: "GitHub" }),
  "footer-icon-fallback": (page) => page.getByRole("contentinfo").getByRole("link", { name: "Email" }),
  // The Spotify direct link shows on keyboard focus.
  "spotify-link": (page) => page.getByRole("link", { name: "Open Belief by John Mayer on Spotify" }),
  "carousel-control": (page) => page.getByRole("button", { name: "Next image" }),
  "carousel-play-pause": (page) => page.locator(".chulapa-carousel .carousel-control-play-pause"),
  "carousel-dot": (page) => page.getByRole("button", { name: "Show image 2" }),
};
// The landing page paints these on the hero's surface; index cards stay on the body.
const landingTargets = {
  "landing-text": (page) => page.locator("main article p").first(),
  "landing-link": (page) => page.locator("main article p a").first(),
  "landing-code": (page) => page.locator("main article p code").first(),
  "landing-breadcrumb": (page) => page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Articles" }),
  "landing-date": (page) => page.locator("main time").first(),
  "landing-author": (page) => page.getByRole("complementary", { name: "Author" }).getByRole("link", { name: "Guest Author" }),
  "landing-callout": (page) => page.locator("main .callout-note"),
  "landing-category": (page) => page.getByRole("list", { name: "Categories" }).getByRole("link").first(),
  "landing-tag": (page) => page.getByRole("list", { name: "Tags" }).getByRole("link").first(),
  "landing-related-title": (page) => page.getByRole("navigation", { name: "Related articles" }).getByRole("link").first(),
  "landing-related-date": (page) => page.getByRole("navigation", { name: "Related articles" }).locator("time").first(),
};
const cardTargets = {
  "indexcard-title": (page) => page.locator(".chulapa-indexcard .u-url").first(),
  "indexcard-summary": (page) => page.locator(".chulapa-indexcard .p-summary").first(),
  "indexcard-date": (page) => page.locator(".chulapa-indexcard time").first(),
  "indexcard-category": (page) => page.locator(".chulapa-indexcard a.badge.theme-secondary").first(),
  "indexcard-tag": (page) => page.locator(".chulapa-indexcard a.badge.theme-primary").first(),
};
// The archive's year links, rows and back links.
const archiveTargets = {
  "archive-year": (page) => page.getByRole("navigation", { name: "Years" }).getByRole("link").first(),
  "archive-year-count": (page) => page.locator("#years .badge").first(),
  "archive-title": (page) => page.locator(".chulapa-simplelist .u-url").first(),
  "archive-date": (page) => page.locator(".chulapa-simplelist time").first(),
  "archive-collection": (page) => page.locator(".chulapa-simplelist .badge").first(),
  "archive-top": (page) => page.getByRole("link", { name: "Back to the years" }).first(),
};
const callouts = ["note", "tip", "important", "warning", "caution"];
// The tag cloud's buttons, section headings and entries.
const cloudTargets = {
  "cloud-button": (page) => page.getByRole("navigation", { name: "Tags" }).getByRole("link").first(),
  "cloud-count": (page) => page.locator("section.chulapa-cloudtag .badge").first(),
  "cloud-entry-title": (page) => page.locator(".chulapa-cloud-entry h3 a").first(),
  "cloud-entry-meta": (page) => page.locator(".chulapa-cloud-entry time").first(),
  "cloud-top-link": (page) => page.getByRole("link", { name: "Back to the tags" }).first(),
};
// The article footer options, on a post with a neighbour on each side.
const footerTargets = {
  "post-nav-link": (page) => page.getByRole("navigation", { name: "Adjacent pages" }).getByRole("link").first(),
  "category-badge": (page) => page.getByRole("list", { name: "Categories" }).getByRole("link").first(),
  "tag-badge": (page) => page.getByRole("list", { name: "Tags" }).getByRole("link").first(),
  "related-title": (page) => page.getByRole("navigation", { name: "Related articles" }).getByRole("link").first(),
  "related-date": (page) => page.getByRole("navigation", { name: "Related articles" }).locator("time").first(),
  "related-control": (page) => page.getByRole("button", { name: "Next related articles" }),
  "random-title": (page) => page.getByRole("navigation", { name: "Random articles" }).getByRole("link").first(),
};

// The header project link is a solid primary button, the previous and next
// links share its interaction states, and the footer links use the colors of
// the attribution link, so they inherit those recorded exceptions.
function sinkExceptions(skin) {
  const recorded = { ...topHatContrast[skin], ...(skin === "skeeblu" ? skeebluFooterContrast : {}) };
  const inherited = {};
  for (const [key, ratio] of Object.entries(recorded)) {
    const [state, name, metric] = key.split("/");
    if (name === "solid-primary") inherited[`${state}/project-link/${metric}`] = ratio;
    // The previous and next links take the primary button colors except at rest.
    if (name === "solid-primary" && state !== "normal") inherited[`${state}/post-nav-link/${metric}`] = ratio;
    // The tag cloud buttons are solid primary buttons.
    if (name === "solid-primary") inherited[`${state}/cloud-button/${metric}`] = ratio;
    if (name === "footer-attribution") {
      inherited[`${state}/footer-icon-link/${metric}`] = ratio;
      inherited[`${state}/footer-icon-fallback/${metric}`] = ratio;
    }
  }
  return { ...recorded, ...inherited };
}

for (const [skin] of catalog) {
  test(`${skin} renders the Chulapa components sink accessibly`, async ({ page }) => {
    // Six pages at two widths, each audited in four interaction states.
    test.slow();
    // The sink embeds YouTube and Spotify players and map tiles; keep the audit offline.
    await page.route(/(youtube-nocookie|spotify)\.com|tile\.openstreetmap\.org/, (route) => route.abort());
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`test/skins/${skin}/test/article/sink/`);
      for (const [name, locate] of Object.entries(sinkTargets)) {
        await locate(page).evaluate((element, label) => { element.dataset.contrast = label; }, name);
      }
      for (const kind of callouts) {
        await page.locator(`.callout-${kind}`).evaluate((element, label) => { element.dataset.contrast = label; }, `callout-${kind}`);
        await page.locator(`.callout-${kind} a`).evaluate((element, label) => { element.dataset.contrast = label; }, `callout-${kind}-link`);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${skin} overflow`).toBe(true);
      await audit(page, `${skin} sink at ${width}px`, sinkExceptions(skin));

      await page.goto(`test/skins/${skin}/test/posts/opening-hours/`);
      for (const [name, locate] of Object.entries(footerTargets)) {
        await locate(page).evaluate((element, label) => { element.dataset.contrast = label; }, name);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${skin} footer overflow`).toBe(true);
      await audit(page, `${skin} article footer at ${width}px`, sinkExceptions(skin));

      await page.goto(`test/skins/${skin}/test/tags/`);
      for (const [name, locate] of Object.entries(cloudTargets)) {
        await locate(page).evaluate((element, label) => { element.dataset.contrast = label; }, name);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${skin} cloud overflow`).toBe(true);
      await audit(page, `${skin} tag cloud at ${width}px`, sinkExceptions(skin));

      for (const [path, targets, label] of [
        ["test/article/landing/", landingTargets, "landing page"],
        ["test/snippets/indexcards/", cardTargets, "index cards"],
        ["test/archive/", archiveTargets, "archive"],
      ]) {
        await page.goto(`test/skins/${skin}/${path}`);
        for (const [name, locate] of Object.entries(targets)) {
          await locate(page).evaluate((element, target) => { element.dataset.contrast = target; }, name);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${skin} ${label} overflow`).toBe(true);
        await audit(page, `${skin} ${label} at ${width}px`, sinkExceptions(skin));
      }
    }

    // The side table of contents takes the skin's navbar surface and stays readable.
    await page.goto(`test/skins/${skin}/test/article/sink/`);
    const toggle = page.getByRole("button", { name: "Open the table of contents" });
    await toggle.click();
    const drawer = page.getByRole("dialog", { name: "Chulapa components sink" });
    await expect(drawer).toBeVisible();
    const navbar = await page.getByRole("navigation", { name: "Primary", exact: true })
      .evaluate((nav) => getComputedStyle(nav).backgroundColor);
    await expect(drawer, skin).toHaveCSS("background-color", navbar);
    const entry = drawer.getByRole("link", { name: "The market", exact: true });
    // The drawer uses the navbar colors, so it shares any recorded navbar link exception.
    const minimum = (topHatContrast[skin]?.["normal/navigation-link/text"] ?? 4.505) - 0.005;
    expect((await readContrast(entry)).text, `${skin} drawer entry`).toBeGreaterThanOrEqual(minimum);
  });
}

test("keeps Chulapa's navbar typography in the skins that customize it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  // Chulapa's brand is 1.25rem and bold, and the active link is bold. Media
  // keeps its heavier brand and heading-font navigation, and the Chulapa skin
  // keeps its body font in the navbar.
  for (const [skin, brandWeight, linkFont] of [
    ["gitdev", "700", /^"Inter Tight"/],
    ["focal", "700", /^"Fira Sans"/],
    ["media", "900", /^"Mona Sans"/],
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

test("preserves TopHat's explicit button geometry and Chulapa fill overrides", async ({ page }) => {
  const button = page.locator('[data-contrast="solid-primary"]');
  await page.goto("test/skins/electro/");
  await expect(button).toHaveCSS("border-top-left-radius", "20.8px");
  await button.evaluate((element) => element.classList.add("btn-sm"));
  await expect(button).toHaveCSS("border-top-left-radius", "12.8px");
  await button.evaluate((element) => element.classList.replace("btn-sm", "btn-lg"));
  await expect(button).toHaveCSS("border-top-left-radius", "25.6px");

  await page.goto("test/skins/graymor/");
  await expect(button).toHaveCSS("border-top-left-radius", "0px");
  await page.goto("test/skins/hootstrap/");
  await expect(button).toHaveCSS("background-color", "rgb(81, 126, 119)");
  await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("maps Deeply's dark component values and uses native surfaces in the generated light variant", async ({ page }) => {
  await page.goto("test/skins/deeply/", { waitUntil: "domcontentloaded" });
  await page.locator("#states").evaluate((anchor) => {
    anchor.insertAdjacentHTML("afterend", `
      <table class="table table-hover">
        <tbody><tr class="theme-primary"><td data-deeply="table-cell">Primary row</td></tr></tbody>
      </table>
      <div class="theme-warning"><p class="alert" data-deeply="alert">Warning alert</p></div>
      <div class="card theme-primary" data-deeply="card"><div class="card-body">Primary card</div></div>
      <label for="deeply-disabled">Disabled sample</label>
      <input id="deeply-disabled" class="form-control" value="Unavailable" disabled>
    `);
  });
  const cell = page.locator('[data-deeply="table-cell"]');
  const alert = page.locator('[data-deeply="alert"]');
  const card = page.locator('[data-deeply="card"]');
  const input = page.locator("#deeply-disabled");

  await expect(cell).toHaveCSS("background-color", "rgb(255, 85, 11)");
  await expect(cell).toHaveCSS("color", "rgb(255, 255, 255)");
  await cell.hover();
  await expect(cell).toHaveCSS("box-shadow", /rgb\(241, 73, 0\).*inset/);
  await expect(alert).toHaveCSS("background-color", "rgb(13, 226, 234)");
  await expect(alert).toHaveCSS("border-top-width", "0px");
  await expect(card).toHaveCSS("background-color", "rgb(255, 85, 11)");
  await expect(card.locator(".card-body")).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(input).toHaveCSS("background-color", "rgb(204, 204, 204)");
  await expect(input).toHaveCSS("color", "rgb(73, 80, 87)");

  await colorMode(page).choose({ label: "Light theme" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(cell).not.toHaveCSS("background-color", "rgb(255, 85, 11)");
  await expect(alert).not.toHaveCSS("background-color", "rgb(13, 226, 234)");
  await expect(input).not.toHaveCSS("background-color", "rgb(204, 204, 204)");
});

for (const [skin, primaryScheme] of catalog.filter(([, , alternate]) => !alternate)) {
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
      await audit(page, `${skin} automatic ${alternateScheme} (${mode})`);
    }
    await page.emulateMedia({ colorScheme: primaryScheme });
    await expect(body).toHaveCSS("background-color", primaryBackground);
  });
}

test("keeps the original primary link color where Chulapa used it", async ({ page }) => {
  // Chulapa used Bootstrap 4's default link color, the primary, for these skins.
  for (const [skin, color] of [
    ["academia", "rgb(21, 101, 192)"],
    ["butterfly-dark", "rgb(16, 131, 254)"],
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
    ["academia", "dark", [121, 186, 255]],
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
    ["butterfly", "butterfly-dark", "rgb(0, 0, 0)", "rgb(16, 131, 254)"],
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

test("uses the named light skin when starting from its dark counterpart", async ({ page }) => {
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
