import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";
import { readContrasts } from "./contrast.mjs";

export const topHatContrast = JSON.parse(readFileSync(new URL("./tophat-contrast.json", import.meta.url)));
// Recorded limitations cover stock styles and the theme's compositions.
const thirdPartyContrast = JSON.parse(readFileSync(new URL("./third-party-contrast.json", import.meta.url)));

// The contrast exceptions recorded for a skin's own colors.
export function recordedExceptions(skin) {
  const nativeLight = skin.endsWith("-light")
    ? thirdPartyContrast[skin.replace(/-light$/, "-native-light")]
    : undefined;
  const exceptions = {
    ...topHatContrast[skin], ...(nativeLight ?? thirdPartyContrast[skin]),
  };
  return exceptions;
}

// The header project link and tag cloud buttons use the solid primary colors.
export function componentExceptions(skin) {
  const recorded = recordedExceptions(skin);
  const inherited = {};
  for (const [key, ratio] of Object.entries(recorded)) {
    const [state, name, metric] = key.split("/");
    if (name !== "solid-primary") continue;
    inherited[`${state}/project-link/${metric}`] = ratio;
    inherited[`${state}/cloud-button/${metric}`] = ratio;
    inherited[`${state}/pagination-current/${metric}`] = ratio;
    // The blog pagination fills with the same colors on hover, focus, press
    // and on the current page.
    if (state !== "normal") {
      for (const link of ["pagination-number", "pagination-arrow"]) inherited[`${state}/${link}/${metric}`] = ratio;
    }
  }
  // A component's own recorded reading can sit below the one it inherits.
  const merged = { ...recorded };
  for (const [key, ratio] of Object.entries(inherited)) merged[key] = Math.min(ratio, recorded[key] ?? ratio);
  return merged;
}

// Labels each target with data-contrast, the hook the audit reads.
export async function markTargets(page, targets) {
  for (const [name, locate] of Object.entries(targets)) {
    await locate(page).evaluate((element, label) => { element.dataset.contrast = label; }, name);
  }
}

// Checks text contrast in four interaction states, plus focus rings, outline
// borders, callout titles and indicator marks, for every [data-contrast]
// element and the navbar and footer links.
export async function audit(page, context, exceptions = {}) {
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
      const targets = state === "normal" ? fixture : page.locator(interactive);
      // Measure the settled colors, including skins that transition outlines.
      await targets.evaluateAll(async (elements) => {
        const transitions = elements.flatMap((element) => element.getAnimations()
          .filter((animation) => animation instanceof CSSTransition));
        await Promise.allSettled(transitions.map((animation) => animation.finished));
      });
      const readings = await readContrasts(targets);
      for (const reading of readings) {
        function checkContrast(metric, ratio, minimum) {
          const exception = exceptions[`${state}/${reading.name}/${metric}`];
          // Recorded color ratios are rounded to two decimal places.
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
  "blockquote-footer": (page) => page.locator("article figure.blockquote .blockquote-footer"),
  "figure-caption": (page) => page.locator(".figure-caption"),
  "caption": (page) => page.locator("article .chulapa-figure > figcaption"),
  "blockquote-text": (page) => page.locator("article .blockquote p"),
  "markdown-quote-text": (page) => page.locator("article blockquote:not([class], .blockquote *) > p:not(.blockquote-footer)"),
  "table-header": (page) => page.locator("article .table thead th").first(),
  "table-striped-cell": (page) => page.locator("article .table tbody td").first(),
  // The citation block's muted lead-in, link and BibTeX disclosure.
  "citation-intro": (page) => page.locator(".chulapa-citation p").first(),
  "citation-link": (page) => page.locator(".chulapa-citation-text a"),
  "citation-summary": (page) => page.locator(".chulapa-citation summary"),
  // The copy button takes the code's color on the highlighter's surface.
  "copy-code": (page) => page.getByRole("button", { name: "Copy code to clipboard" }).first(),
  "footnote-ref": (page) => page.locator("a.footnote"),
  "footnote-text": (page) => page.locator(".footnotes li p"),
  "footnote-backlink": (page) => page.locator(".reversefootnote"),
  // Without cloudtag_url, tags are plain badges.
  "tag-badge-text": (page) => page.getByRole("list", { name: "Tags" }).getByText("madrid"),
  "footer-icon-link": (page) => page.getByRole("contentinfo").getByRole("link", { name: "GitHub" }),
  "footer-icon-fallback": (page) => page.getByRole("contentinfo").getByRole("link", { name: "Email" }),
  // The Spotify direct link shows on keyboard focus.
  "spotify-link": (page) => page.getByRole("link", { name: "Open Belief by John Mayer on Spotify" }),
  ...Object.fromEntries([["external", "External gallery"], ["internal", "Landscape illustrations"]].flatMap(([kind, name]) => [
    [`${kind}-carousel-control`, (page) => page.getByRole("region", { name }).getByRole("button", { name: "Next image" })],
    [`${kind}-carousel-play-pause`, (page) => page.getByRole("region", { name }).locator(".carousel-control-play-pause")],
    [`${kind}-carousel-dot`, (page) => page.getByRole("region", { name }).getByRole("button", { name: "Show image 2" })],
  ])),
  // Each callout's surface and title, and its link.
  ...Object.fromEntries(["note", "tip", "important", "warning", "caution"].flatMap((kind) => [
    [`callout-${kind}`, (page) => page.locator(`.callout-${kind}`)],
    [`callout-${kind}-link`, (page) => page.locator(`.callout-${kind} a`)],
  ])),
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
// The tag cloud's buttons, section headings and entries.
const cloudTargets = {
  "cloud-button": (page) => page.getByRole("navigation", { name: "Tags" }).getByRole("link").first(),
  "cloud-count": (page) => page.locator("section.chulapa-cloudtag .badge").first(),
  "cloud-entry-title": (page) => page.locator(".chulapa-cloud-entry h3 a").first(),
  "cloud-entry-meta": (page) => page.locator(".chulapa-cloud-entry time").first(),
  "cloud-top-link": (page) => page.getByRole("link", { name: "Back to the tags" }).first(),
};
// The landing page paints these on the hero's surface.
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
  "landing-share-icon": (page) => page.locator("main .chulapa-share-links .bi").first(),
  // Highlighted code keeps the page's surface, which its palette suits.
  "landing-code-comment": (page) => page.locator("main .highlight .c1").first(),
  "landing-code-attribute": (page) => page.locator("main .highlight .na").first(),
  "landing-code-string": (page) => page.locator("main .highlight .s").first(),
  "landing-code-punctuation": (page) => page.locator("main .highlight .pi").first(),
  "landing-copy-code": (page) => page.locator("main .chulapa-copy-code").first(),
  "landing-related-title": (page) => page.getByRole("navigation", { name: "Related articles" }).getByRole("link").first(),
};
// Index cards stay on the body surface.
const cardTargets = {
  "indexcard-title": (page) => page.locator(".chulapa-indexcard .p-name .u-url").first(),
  "indexcard-summary": (page) => page.locator(".chulapa-indexcard .p-summary").first(),
  "indexcard-date": (page) => page.locator(".chulapa-indexcard time").first(),
  "indexcard-category": (page) => page.locator(".chulapa-indexcard a.badge.theme-secondary").first(),
  "indexcard-tag": (page) => page.locator(".chulapa-indexcard a.badge.theme-primary").first(),
};
// The archive's year links, rows and back links.
const archiveTargets = {
  "archive-year": (page) => page.getByRole("navigation", { name: "Years" }).getByRole("link").first(),
  "archive-year-count": (page) => page.locator("#years .badge").first(),
  "archive-title": (page) => page.locator(".chulapa-simplelist .p-name .u-url").first(),
  "archive-date": (page) => page.locator(".chulapa-simplelist time").first(),
  "archive-collection": (page) => page.locator(".chulapa-simplelist .badge").first(),
  "archive-top": (page) => page.getByRole("link", { name: "Back to the years" }).first(),
};
// The blog pagination, on a page with every kind of link.
const paginationTargets = {
  "pagination-number": (page) => page.getByRole("navigation", { name: "Blog pages" }).getByRole("link", { name: "Page 3" }),
  "pagination-current": (page) => page.getByRole("navigation", { name: "Blog pages" }).getByRole("link", { name: "Page 2" }),
  "pagination-arrow": (page) => page.getByRole("navigation", { name: "Blog pages" }).getByRole("link", { name: "Next page" }),
};

// Two reading series on one page: labels, position, links and index.
const seriesTargets = {
  "series-label": (page) => page.locator(".chulapa-series p.fw-bold").first(),
  "series-position": (page) => page.locator(".chulapa-series p").nth(1),
  "series-next": (page) => page.locator(".chulapa-series-nav").getByRole("link", { name: /^Next/, disabled: false }),
  "series-previous": (page) => page.locator(".chulapa-series-nav").getByRole("link", { name: /^Previous/, disabled: false }),
  "series-summary": (page) => page.locator(".chulapa-series-index summary").first(),
  "series-index-link": (page) => page.locator(".chulapa-series-index a").first(),
};

// The search results, which the search page and the navbar's dialog share.
export const searchTargets = {
  "search-status": (page) => page.locator(".chulapa-search-status"),
  "search-title": (page) => page.locator(".chulapa-search-title").first(),
  "search-mark": (page) => page.locator(".chulapa-search-results mark").first(),
  "search-excerpt": (page) => page.locator(".chulapa-search-results p").first(),
};

// The fixture pages audited in every skin, by their path under the skin preview.
export const componentPages = [
  { label: "Chulapa components sink", path: "test/article/sink/", targets: sinkTargets },
  { label: "article footer", path: "test/posts/opening-hours/", targets: footerTargets },
  { label: "tag cloud", path: "test/tags/", targets: cloudTargets },
  { label: "landing page", path: "test/article/landing/", targets: landingTargets },
  { label: "index cards", path: "test/snippets/indexcards/", targets: cardTargets },
  { label: "archive", path: "test/archive/", targets: archiveTargets },
  { label: "blog pagination", path: "test/blog/page2/", targets: paginationTargets },
  { label: "series navigation", path: "test/series/walk-start/", targets: seriesTargets },
];
