# Development fixtures and browser tests

From the repository root, install the Ruby and Node.js dependencies and the
Chromium browser. This repository uses Ruby 3.4 and Node.js 24.

```sh
bundle install
npm ci
npx playwright install chromium
npm test
```

The [v2 pagination fixtures](http://127.0.0.1:4173/chulapa2/test/v2/posts/) load `jekyll-paginate-v2` in a separate process to avoid loading both pagination plugins together. The other fixtures use `jekyll-paginate`.

Playwright builds and serves the fixtures through `npm run preview:test` on a
free port, so a running preview or another checkout's test run does not
interfere. Set `CHULAPA2_TEST_PORT` to choose the port. The suite runs two
browsers at a time, because more stalled page loads on Windows; pass
`--workers` to change it. To run just the skin and Kitchen Sink tests, use
`npm test -- test/browser/skins.spec.mjs test/browser/kitchen-sink.spec.mjs`.

`npm test` audits a sample of skins that covers each kind of palette. CI and
`npm run test:skins` audit every skin; run the full matrix locally after
changing skins or shared component colors. It takes the same Playwright
arguments as `npm test`.

The suite runs in Chromium. The
[Firefox and WebKit workflow](../.github/workflows/browsers.yml) runs the
interactive components and the Auto Themer in the other two engines. Start it
from the Actions tab before a release. To use one locally, install it with
`npx playwright install firefox` and set `CHULAPA2_TEST_BROWSER=firefox`.

The tests of the documentation assistant's panel, in `docs-chat.spec.mjs`, open
the public site with simulated answers. Run `npm run build` before them;
without that build they are skipped, except in CI. They load Bootstrap and the
panel's libraries from jsDelivr, so they need a network connection.

## Preview the fixtures

Run `npm run preview:test` to build drafts and unpublished fixtures in
`_site_test/` and preview them at port 4173, or at `CHULAPA2_TEST_PORT` when
set. The browser tests build their own copy in `_site_playwright/`, so a
running preview keeps working during a test run. Restart the preview after
changing sources or configuration.

| Preview | What to check |
| --- | --- |
| [Default Kitchen Sink](http://127.0.0.1:4173/chulapa2/) | Bootstrap defaults, component markup and Markdown. |
| [Auto Themer prototype](http://127.0.0.1:4173/chulapa2/test/auto-themer/) | Palette generation and link overrides. |
| [Dual-mode preview](http://127.0.0.1:4173/chulapa2/test/dual/) | Generated variants and selectors, including the [standalone Kitchen Sink](http://127.0.0.1:4173/chulapa2/test/dual/test/auto-themer/kitchen-sink/). |
| [GitDev preview](http://127.0.0.1:4173/chulapa2/test/gitdev/) | Authored colors, fonts, and components. |
| [Configured components](http://127.0.0.1:4173/chulapa2/test/tokens/test/auto-themer/components/) | Explicit fonts, CSS tokens, and light and dark overrides. |
| [Skin gallery](http://127.0.0.1:4173/chulapa2/test/skins/focal/) | Every bundled skin and its named or generated alternate. |
| [Base header with an image](http://127.0.0.1:4173/chulapa2/test/headers/base-image/) and [without an image](http://127.0.0.1:4173/chulapa2/test/headers/base/) | Legacy header front matter in the default and minimal layouts. |
| [Post header with an image](http://127.0.0.1:4173/chulapa2/test/headers/post-image/) and [without an image](http://127.0.0.1:4173/chulapa2/test/headers/post/) | Start-aligned title and divider aligned with the editorial column. |
| [Image header with a photo](http://127.0.0.1:4173/chulapa2/test/headers/image-photo/) and [without a photo](http://127.0.0.1:4173/chulapa2/test/headers/image/) | Centered photo at its original aspect ratio, with a viewport-relative height limit. |
| [Hero with a photo](http://127.0.0.1:4173/chulapa2/test/gitdev/test/headers/hero-photo/) and [without a photo](http://127.0.0.1:4173/chulapa2/test/gitdev/test/headers/hero/) | Overlay contrast, project links, and the active skin's surface in GitDev and GitDev Dark. |
| [Splash with a photo](http://127.0.0.1:4173/chulapa2/test/gitdev/test/headers/splash-photo/) and [without a photo](http://127.0.0.1:4173/chulapa2/test/gitdev/test/headers/splash/) | Full-screen hero with larger type and the same skin colors. |
| [Article header options](http://127.0.0.1:4173/chulapa2/test/article/full/) and [in Spanish](http://127.0.0.1:4173/chulapa2/test/article/es/) | Breadcrumb, translated dates, share links, page and site authors, and icon fallbacks. |
| [Tables of contents](http://127.0.0.1:4173/chulapa2/test/article/toc/) | In-page index, Kramdown index, side drawer and section highlighting. |
| [Reboot elements](http://127.0.0.1:4173/chulapa2/test/article/reboot/) | The Markdown elements that Chulapa's reboot styled, and wide tables scrolling inside their responsive wrapper. |
| [Article footer](http://127.0.0.1:4173/chulapa2/test/posts/opening-hours/) and [cloud link encoding](http://127.0.0.1:4173/chulapa2/test/posts/plaza-mayor/) | Previous and next posts, categories, tags, related and random articles from `test/_posts`. |
| [Tag cloud](http://127.0.0.1:4173/chulapa2/test/tags/) and [category cloud](http://127.0.0.1:4173/chulapa2/test/categories/) | Buttons sized by use, sections per label, and encoded and legacy fragments. |
| [Journal citation](http://127.0.0.1:4173/chulapa2/test/article/citation/), [webpage citation](http://127.0.0.1:4173/chulapa2/test/article/citation-webpage/) and [post citation](http://127.0.0.1:4173/chulapa2/test/posts/tapas/) | APA and BibTeX from every citation field, plain author names, the post defaults, and the Google Scholar tags in the page source. |
| [Series navigation](http://127.0.0.1:4173/chulapa2/test/series/walk-start/), [untitled chapter](http://127.0.0.1:4173/chulapa2/test/series/walk-middle/) and [one series of another page](http://127.0.0.1:4173/chulapa2/test/series/filtered/) | Two series on one page, custom labels, duplicate and invalid orders, and `series_page` with `series_id`. |
| [Image captions](http://127.0.0.1:4173/chulapa2/test/snippets/figures/) | Captions wrapped in figures for 600px, linked, narrow and wide images, and the patterns that stay as written. |
| [Code blocks](http://127.0.0.1:4173/chulapa2/test/snippets/code/) | The copy button on highlighted, plain and line-numbered code, and a long line that scrolls inside its block. |
| [Media snippets](http://127.0.0.1:4173/chulapa2/test/snippets/media/) | Video players for each provider and file, Spotify players and incomplete embeds. |
| [Date snippets](http://127.0.0.1:4173/chulapa2/test/snippets/dates/) | `datetranslate` keeping the case of English and untranslated dates, and German capitals. |
| [Gallery snippets](http://127.0.0.1:4173/chulapa2/test/snippets/gallery/) | Masonry and carousel from external Unsplash photos and internal fixtures, with opt-in PhotoSwipe and keyboard/focus behavior. |
| [Custom hooks](http://127.0.0.1:4173/chulapa2/test/hooks/test/markdown/) | The three HTML hooks and a Dart Sass `custom.scss` from `test/_hooks`. |
| [Long navbar menu](http://127.0.0.1:4173/chulapa2/test/navbar-overflow/test/article/toc/) | Trailing items move into the More menu on the expanded navbar. |
| [Floating navbar button](http://127.0.0.1:4173/chulapa2/test/navbar-fab/test/article/toc/) | `navbar.style: fab`: the button opens the menu at every width. |
| [Dual navbar](http://127.0.0.1:4173/chulapa2/test/navbar-dual/test/article/toc/) | `navbar.style: dual`: the top navbar from `md` up, the floating button below. |
| [Archive](http://127.0.0.1:4173/chulapa2/test/archive-notes/test/archive/), [undated notes](http://127.0.0.1:4173/chulapa2/test/archive-notes/test/archive-undated/) and [note tags](http://127.0.0.1:4173/chulapa2/test/archive-notes/test/notes-tags/) | A second collection from `test/_notes`, and an undated note that Jekyll dates with the build time: no date shown, and listed last. |
| [Search with Fuse.js](http://127.0.0.1:4173/chulapa2/test/search-fuse/test/search/?q=tapas) and [with MiniSearch](http://127.0.0.1:4173/chulapa2/test/search-minisearch/test/search/?q=tapas) | The navbar dialog and the search page from `test/_search.yml` and `test/_minisearch.yml`, with a page left out by `include_on_search: false`. |
| [Blog index](http://127.0.0.1:4173/chulapa2/test/blog/) and [404 page](http://127.0.0.1:4173/chulapa2/test/missing/) | chulapa's pagination with `paginator_maxnum`, and the closest-page suggestion from the `sitemap.xml` that jekyll-sitemap writes. |
| [Chulapa components sink](http://127.0.0.1:4173/chulapa2/test/skins/focal/test/article/sink/) | Every rebuilt Chulapa component, including opt-in PhotoSwipe galleries, in each skin, audited for contrast in all states. |

Use the [Unsplash Madrid collection](https://unsplash.com/es/colecciones/Cb6qszx7yKU/chulapa2)
or the [Pexels Madrid collection](https://www.pexels.com/es-es/collections/chulapa2-56djped/)
for new image fixtures when collection access is available.

The prototype reads its palette configuration from
[`test/_config.yml`](_config.yml). Use six-digit hex colors for
`vars.primary`. Dark mode shares the primary unless
`chulapa-skin-dark.vars.primary` supplies another color. With a separate
dark configuration, set its `autothemer` flag to generate that palette.
Link overrides apply to their own mode even when palette generation is off.

The published home page uses Auto Themer and Fira Code. The default test
preview starts from Bootstrap defaults so it can be compared with the
themed fixtures.

## Skin checks

Compare computed colors at mobile and desktop widths. The suite pins the
original primary colors and checks text, control boundaries and focus in
normal, hover, focus and active states. It also exercises the named and
generated variants, including system mode. The audit measures each state
after its CSS transitions settle. The
[contrast register](browser/third-party-contrast.json) records measured
minimums for third-party skins and their generated variants, including
known limitations of the theme's own compositions. Custom tokens and user
content need their own contrast review.

Record readings from the Chromium version that Playwright installs. From
Chromium 160, `color-mix(in oklch, ...)` keeps the small hue of near-gray
colors such as Bootstrap's `#0e0f11`, where Chromium 159 treated it as
missing. Some focus rings and hover fills that Bootstrap 6 mixes from those
colors measure 0.01 to 0.11 lower; the register keeps the lower reading.

[`browser/skin-audit.mjs`](browser/skin-audit.mjs) holds the contrast audit
and the component pages audited in every skin, each with its targets. To audit
a new component, add its fixture page and targets to `componentPages`; the
skin suite then runs one test per skin and page. Keep `sampleSkins` in
`browser/skins.spec.mjs` covering every kind of skin when the catalog grows.

## Skin catalog images

The skin catalog in `docs/` shows one image per skin: a capture of
[`skins/preview.html`](skins/preview.html) built with the skin in its main
mode and titled from its catalog page. Regenerate the 960 × 540 WebP images in
`docs/assets/img/skins/` after changing a skin or the sample:

```sh
npm run skins:previews                    # every skin in the catalog
npm run skins:previews -- academia cyborg # only these skins
```

The script builds the skin fixtures into `_site_previews/`, serves them on
port 4190 (`CHULAPA2_PREVIEW_PORT`) and stops if a font fails to load or the
sample does not fit. Skin fonts load from Google Fonts, so it needs network
access.

GitHub Pages publishes the site in `docs/`, which builds to `docs/_site/`
with its own configuration and `Gemfile`. The fixtures, the preview output,
Playwright reports and this guide stay out of that build.
