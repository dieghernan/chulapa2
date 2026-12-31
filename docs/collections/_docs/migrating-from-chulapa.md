---
title: 'Migrate from <span class="chulapa">chulapa</span>'
subtitle: 'Move an existing <span class="chulapa">chulapa</span> site to <span class="chulapa">chulapa2</span>'
series:
  - id: how-to
    order: 12
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

This page lists the changes that an existing <span class="chulapa">chulapa</span> site needs in
<span class="chulapa">chulapa2</span>. It covers the features implemented so far and grows with
each release.

A coding agent can do the migration for you with the `chulapa-migration`
skill. It plans the changes, applies them on a branch and checks the result
against this guide. See [Install the agent skills](ai-tools#install-the-agent-skills).
{: .callout-tip}

## Breaking changes at a glance

Most sites need only the first three items. Each links to its fix.

1. [Switch the theme](#switch-the-theme) to `remote_theme: dieghernan/chulapa2`.
2. [Build with Jekyll 4](#build-with-github-actions), not the legacy GitHub
   Pages build.
3. Set `fa_version: 7` to keep Font Awesome icons. See
   [Font Awesome](#font-awesome).
4. Change `layout: cloudtag2` and `cloudcategory2`, and remove `compress`.
   See [Retired features](#retired-features).
5. Change the retired search providers `lunr`, `google` and
   `simplesearch`, and add a search page. See
   [Search provider migration](#search-provider-migration).
6. Replace copied blog index and 404 templates. See
   [Blog index and 404 pages](#blog-index-and-404-pages).
7. Update Bootstrap 4 classes in your pages and includes, including
   Kramdown attributes such as `{: .alert .alert-info}`. See
   [Update custom HTML](#update-custom-html).
8. Rebuild layout and include overrides from <span class="chulapa">chulapa2</span>'s files. See
   [Update layout overrides and includes](#update-layout-overrides-and-includes).
9. Rename the <span class="chulapa">chulapa</span> classes in custom CSS. See
   [Update custom CSS](#update-custom-css).
10. Move retired comment providers and Universal Analytics to their
    replacements. See [Comments](#comments) and [Analytics](#analytics).

## Renamed YAML keys

Some keys have new names. The <span class="chulapa">chulapa</span> names still work as fallbacks, so
renaming them is optional. Use the new names in new configuration.

| Scope | <span class="chulapa">chulapa2</span> | <span class="chulapa">chulapa</span> fallback |
| --- | --- | --- |
| Site | `google_fonts` | `googlefonts` |
| Site | `x_handle` | `twitter_site` |
| Site or page | `lang` | `locale` |
| Page | `header_image` | `header_img` |
| Page | `header_image_alt` | `header_img_alt` |
| Archive page | `include_undated` | `include_missdates` |
| Page | `social_title` | `og_title` |
| Site or page | `social_image` | `og_image` |
| Site or page | `social_image_alt`, `social_image_width`, `social_image_height`, `social_image_type` | `og_image_alt`, `og_image_width`, `og_image_height`, `og_image_type` |
| Site or page | `social_locale`, `social_locale_alternates` | `og_locale`, `og_locale_alternate` |
| Page | `social_type` | `og_type` |
| Page | `social_article_author`, `social_article_section` | `og_article_author`, `og_article_section` |

When both names are set, the new one wins. An explicit
`include_undated: false` overrides `include_missdates`. An empty
`google_fonts` list, header image or alt text clears the old value.

## What keeps working

These settings and front matter keys behave as in <span class="chulapa">chulapa</span>:

- `chulapa-skin` and `chulapa-skin-dark`, including the original skin
  names, `skin: auto`, `autothemer`, `highlight` and `vars`. All 71 <span class="chulapa">chulapa</span>
  [highlighting palette names](theming#syntax-highlighting-palettes) work.
  A color mode that a visitor chose on the <span class="chulapa">chulapa</span> site still applies.
- The legacy `vars` names for fonts, text, colors and corners, such as
  `font-family-base`, `font-size-base`, `headings-color`, `text-muted` and
  `enable-rounded`, and the `hero-chulapa-*`, `landingpage-chulapa-*`,
  `navbar-chulapa-*` and `footer-chulapa-*` colors. See
  [Legacy `vars` names](#legacy-vars-names).
- The `maincss` id on the theme's stylesheet link, for scripts that swap
  it. See [Swap the stylesheet with a script](custom-css-and-html#swap-the-stylesheet-with-a-script).
- Google Fonts, `navbar` and `footer`. When the expanded navbar runs out of
  room, its last menu items now move into a "More" menu instead of wrapping.
  `navbar.style: fab` and `dual` keep <span class="chulapa">chulapa</span>'s floating button and its
  animation. Its menu keeps the color mode control and the search link, which
  now opens the search dialog. In `dual`, `navbar.expand: always` keeps the
  top navbar at every width and `never` the floating button.
- The `default`, `landingpage` and `minimal` layouts, and
  `header_in_content: true` for custom layouts that render their own header.
  As in <span class="chulapa">chulapa</span>, `landingpage` paints the page in the hero's colors. Its
  secondary text, borders, inline code and callout titles now mix the text
  color into that surface, so they stay readable on dark colors. Code
  blocks, alerts and badges keep the page's color mode, as they did.
- The `archive` and `indexcategory` layouts, with `include_collection`,
  `include_undated`, `index_sort`, `index_sort_asc` and `index_items`, and
  the `components/simplelist.html` include. The archive keeps <span class="chulapa">chulapa</span>'s
  `#years` and per-year anchors, and the undated group keeps its `#NA`
  anchor, now titled "Undated". Undated documents appear only with
  `include_undated`, as <span class="chulapa">chulapa</span> documented.
  Their JSON-LD lists use the same entries and order as the page.
- The `components/indexcards.html` include, with `cacheddocs` and
  `cachedlimit`, through `include` or jekyll-include-cache's
  `include_cached`. The card image is an image element instead of a CSS
  background, and the badges link to the clouds only when the document
  sets `cloudtag_url` or `cloudcategory_url`. Each card shows its first
  three tags at most, where <span class="chulapa">chulapa</span> showed them all.
- Collection documents without a `date`. Jekyll dates them with the build
  time, which <span class="chulapa">chulapa</span> showed as their date and sorted as the newest.
  <span class="chulapa">chulapa2</span> treats that date as none: article headers, index cards, simple
  lists, cloud entries and recommendations leave it out, and the archive,
  clouds and recommendations list those documents last.
- Blog indexes paginated with `paginate`, `paginate_path` and
  `paginator_maxnum`, styled through `.chulapa-pagination`, and 404 pages
  that load `assets/js/better404/better404.js` to suggest the closest page
  from `sitemap.xml`. Keep `jekyll-paginate` for blog pagination and
  `jekyll-sitemap` for 404 suggestions. The theme also writes <span class="chulapa">chulapa</span>'s `/sitemap.txt`. The
  markup that
  these pages copied from <span class="chulapa">chulapa</span> needs the changes in
  [Blog index and 404 pages](#blog-index-and-404-pages).
- The copy button on code blocks, from
  `assets/js/clipboard/chulapa_clipboard.js`. Bootstrap 6's tooltip shows
  the result instead of jQuery's, and screen readers hear it. Code with line
  numbers copies without them.
- The `citation` and `google-scholar` front matter, with the same fields,
  APA reference, BibTeX entry and Google Scholar tags. The new `version` and
  `genre` fields add text such as "(Version 1.0.0) [Data set]" after the
  title. The APA reference
  puts a comma before the ampersand with two authors, as APA 7 does, which
  <span class="chulapa">chulapa</span> left out. BibTeX values keep balanced braces, such as `{R}` to
  protect capitalization, which <span class="chulapa">chulapa</span> escaped; unbalanced braces are still
  escaped. The BibTeX disclosure uses a chevron that turns when it opens,
  like the series index. A page in a language other than English now gives its
  language to Google Scholar even without `citation.language`, which
  <span class="chulapa">chulapa</span> required.
- Series navigation: the `series` configuration, the `series` front matter
  and the `snippets/series-chapters.html` include with `series_page` and
  `series_id`. With `--unpublished`, unpublished chapters now count, since
  Jekyll builds them; <span class="chulapa">chulapa</span> left them out. Previous and next share one
  width, the step that does not apply shows as a disabled link styled as a
  button, and the
  index uses a turning chevron instead of the browser's triangle. Series
  membership also emits JSON-LD on chapter pages. The public demo pages
  form a series in place of the Bootstrap demo's series example.
- The `base`, `post`, `image`, `hero` and `splash` values of `header_type`, with
  `title`, `subtitle`, `header_image`, `header_image_alt` and `project_links`.
  Hero and splash photos keep <span class="chulapa">chulapa</span>'s overlay. The title and subtitle
  get a centered black halo instead of an offset shadow, so white text stays
  readable on light photos.
- The Kramdown callout classes, such as `{: .callout-note}`.
- Markdown tables, task lists and footnotes. Wide tables now scroll inside
  Bootstrap's `.table-responsive` wrapper, which the layout adds, instead of
  becoming blocks, and task list boxes use Bootstrap's check. Tables take
  Bootstrap's `.table .table-sm .table-striped`, with a soft header
  underlined in the primary color instead of a primary header. A table
  with its own Kramdown class or attribute, such as `{: #prices}`, keeps
  only what you set. Add `.table` to style it, as in `{: #prices .table}`.
- Content images without a class are centered, rounded blocks at up to 95%
  of the column, as in <span class="chulapa">chulapa</span>. Captions, including the `{: .caption}`
  class, are small secondary text aligned to the left, as in <span class="chulapa">chulapa</span>.
- An image alone in its paragraph, optionally linked, followed by a
  `{: .caption}` paragraph becomes `<figure class="chulapa-figure">` with
  the image and `<figcaption class="caption">`. The caption then takes the
  image's width and starts at its left edge at any image size; <span class="chulapa">chulapa</span>
  misaligned it when the image was narrower than 95% of the column. Custom
  CSS for `p.caption` or for the image's paragraph must target
  `.chulapa-figure` and `figcaption.caption` instead. Other patterns, such as
  a caption before its image or an image with a class, stay as written.
- Blockquotes without a class look like Bootstrap's `.blockquote`: a
  border at the start and body-size text instead of <span class="chulapa">chulapa</span>'s shaded box
  with larger text. Skins that style blockquotes keep their own rules.
  A quote with an HTML source now puts `.blockquote` on a `<figure>` that
  holds the `<blockquote>` and its `<figcaption class="blockquote-footer">`.
  With Bootstrap 5's markup, `.blockquote` on the `<blockquote>`, the
  source falls outside the quote's border.
- Dates. <span class="chulapa">chulapa</span> wrote them in a different format in each component. Now
  they share one, `2026-10-24` by default. For the format of
  <span class="chulapa">chulapa</span>'s article header, set `date_format: "%d %b %Y"` in `_config.yml`.
  The publication date now always comes first. In the article header of an
  updated post, the update date follows on its own line after the icon,
  instead of above a struck-through publication date. In lists and index
  cards, the icon alone follows the publication date.
- The article options `show_date`, `show_sociallinks`, `show_author`,
  `show_breadcrumb` and `breadcrumb_list`, the page `author` mapping and
  the `snippets/datetranslate.html` include. A page `author` without a
  `name` now takes the site author's instead of leaving it blank. An email
  address in `author.links` opens a message without a subject, where
  <span class="chulapa">chulapa</span> filled in the site and page titles. To set one, write
  the link in full, such as `mailto:me@example.com?subject=Hello`.
- The table of contents options `show_toc`, `show_sidetoc`, `h_min` and
  `h_max`, the `components/toc.html` include and Kramdown's `{:toc}` index.
  `show_sidetoc` keeps its option and changes its look. From `lg`, the list
  shows in a column to the right of the article and stays in view while the
  page scrolls, with long titles cut at two lines. Below `lg`, a floating
  "On this page" pill opens it as a bottom drawer, in place of <span class="chulapa">chulapa</span>'s
  translucent tab at the left edge. Both use the page colors instead of the
  navbar colors, and mark the current section with a bar on a guide line.
- Permalinks on content headings, now generated at build time.
- The article footer options `show_bottomnavs`, `show_categories`,
  `show_tags`, `show_related` and `show_random`, with `related_label`,
  `random_label`, `cloudtag_url`, `cloudcategory_url` and the
  `snippets/cloud-fragment.html` include. The footer now sits inside
  `<main>`, aligned with the article. The previous and next links take the
  link color on hover instead of a filled button, so a skin's
  `--chulapa-post-nav-hover-*` colors now fill only the blog pagination.
  Related and random articles are now carousels of up to six cards instead
  of three. Each card shows the document's title, its subtitle or a short
  excerpt, and the month and year of a dated document unless it sets
  `show_date: false`. Cards that all fit sit centered. Touch screens swipe through them; with a mouse, previous and
  next buttons show while some card does not fit. Random articles are
  still picked when the site is built. Without `cloudtag_url` or
  `cloudcategory_url`, tags and categories show as badges without links.
- The `search` layout and the `search` options `provider`, `label`,
  `landing_page`, `maxwords` and `show_attrib`, and `include_on_search`,
  for the `fusejs` and `minisearch` providers. Move any per-provider word
  limit such as `search.fusejs_maxwords` to `search.maxwords`. MiniSearch
  replaces `lunr`: sites that set
  `provider: lunr` change it to `minisearch`. Both read one index at
  `assets/search.json`, built by the `search/documents.json` include, and
  the libraries load from jsDelivr at a fixed version. The
  `search/local.html` include and its `mode`, `provider` and `index`
  parameters work as in <span class="chulapa">chulapa</span>, and `search/fusejs.html` calls it. The
  theme loads `assets/js/chulapa_search.js`. <span class="chulapa">chulapa</span>'s per-engine store,
  script and stylesheet files are not included: a copied search page that
  loads them uses the `search` layout instead.
  The search now opens in a dialog from a navbar icon on every page; the
  search page reads `?q=`. Every word must match. Pages without a title or
  with `robots: noindex` stay out of the index, and dates are no longer
  indexed.
- Algolia also uses the shared search interface. Keep `search.provider: algolia`,
  `algolia.application_id`, `algolia.index_name`, `algolia.search_only_api_key`
  and any `search.algolia_logo` override. The existing Algolia index can serve
  the new interface. Continue building and publishing that index from your
  indexing workflow.
- The `cloudtag` and `cloudcategory` layouts, `include_collection`,
  `words_per_minute` and the `components/collection-documents.html`
  include. Cloud links keep <span class="chulapa">chulapa</span>'s fragments, including the older
  hyphenated ones where they are unique. The cloud emits `CollectionPage`
  and `ItemList` JSON-LD and exposes its listed documents as Microformats2
  `h-entry` items within an `h-feed`.
- The `custom_head_before_css`, `custom_head` and `custom_bottomscripts`
  hooks in `_includes/custom/`, and `assets/css/custom.scss`, now compiled
  with Dart Sass. Dart Sass deprecates `@import` and the global color
  functions, so prefer `@use` and module functions such as
  `color.adjust()`. If your site has a plain `assets/css/custom.css`, rename
  it to `custom.scss` and add empty front matter.
  If your site overrides `_layouts/default.html` only to add content to
  every article, such as support links, Webmentions or a comment embed,
  move that content to the new
  `_includes/custom/custom_article_footer.html` hook and delete the
  override. The layout then keeps later theme fixes and
  features such as the author microformats.
- The `snippets/video.html`, `snippets/youtube.html` and
  `snippets/spotify.html` includes. YouTube still loads on activation.
  Keep `nolazy=true` on `video.html` to include the iframe in the initial
  HTML. `video_res` still selects the YouTube preview. Its default is
  `hqdefault` and `thumbnail_url` takes precedence when specified.
  `name`, `thumbnail_url`, `upload_date`, `description` and `duration`
  are still used for structured data.
- The `snippets/masonry.html` and `snippets/carousel.html` includes, with
  `internal`, `external`, `index_sort`, `index_sort_asc`, `random`,
  `index_items` and, for the carousel, `interval`, `controls` and
  `indicators`. Pass `image_alts=page.gallery_alts` with a front matter map
  keyed by each external URL or internal site-relative image path. Use an
  empty alternative for decorative images. Give each carousel a distinct
  accessible name with `label`. The carousel uses Bootstrap's own, with images at a shared
  height and their own width, the active one centered. It plays on load and always
  shows a play and pause button below the images. Pass `photoswipe=true` to
  either include to make its images open in a grouped PhotoSwipe viewer.
  Images remain linked to their original files without JavaScript. PhotoSwipe
  and its stylesheet load from jsDelivr only after an opted-in image is opened;
  sites with a Content Security Policy must allow that CDN.

See the [configuration reference](configuration) for each setting and the
[theming reference](theming#skin-settings) for skin options.

## Legacy `vars` names

<span class="chulapa">chulapa</span>'s `vars` took Sass variable names. <span class="chulapa">chulapa2</span>
sets CSS tokens, named in the [theming reference](theming#configure-tokens),
and maps the common Sass names to them:

| <span class="chulapa">chulapa</span> `vars` | <span class="chulapa">chulapa2</span> token |
| --- | --- |
| `primary`, `secondary`, `success`, `info`, `warning`, `danger` | `primary-base` and the other `*-base` tokens |
| `body-bg`, `body-color`, `text-muted` | `bg-body`, `fg-body`, `fg-3` |
| `font-family-base`, `font-family-monospace` | `body-font-family`, `font-mono` |
| `font-size-base`, `line-height-base` | `body-font-size`, `body-line-height` |
| `headings-font-family`, `headings-font-weight`, `headings-color` | `heading-font-family`, `heading-font-weight`, `heading-color` |
| `blue`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`, `green`, `teal`, `cyan` | The 500 step of the scale, such as `green-500` |
| `hero-chulapa-bg-color`, `hero-chulapa-text-color` | `--chulapa-hero-bg`, `--chulapa-hero-color` |
| `landingpage-chulapa-bg-color`, `landingpage-chulapa-text-color` | `--chulapa-landing-bg`, `--chulapa-landing-color` |
| `navbar-chulapa-bg-color`, `navbar-chulapa-text-color` | `--chulapa-skin-nav-bg`, `--chulapa-skin-nav-fg` |
| `navbar-chulapa-hover-color`, `navbar-chulapa-hover-bg-color` | `--chulapa-skin-nav-hover`, `--chulapa-skin-nav-hover-bg` |
| `navbar-chulapa-active-color`, `navbar-chulapa-disabled-color` | `--chulapa-skin-nav-active`, `--chulapa-skin-nav-disabled` |
| `navbar-chulapa-brand-color` | `--chulapa-skin-nav-brand` |
| `footer-chulapa-bg-color`, `footer-chulapa-text-color` | `--chulapa-footer-bg`, `--chulapa-footer-color` |
| `footer-chulapa-link-color`, `footer-chulapa-hover-color` | `--chulapa-footer-link-color`, `--chulapa-footer-link-hover-color` |

A token name wins over its legacy alias. As in <span class="chulapa">chulapa</span>, the navbar and
footer colors a site leaves out follow their background. Without a skin, a
`navbar-chulapa-*` option puts the navbar on the primary color, <span class="chulapa">chulapa</span>'s
default. Hover backgrounds appear only in skins that use them.

These names build without effect:

- `blockquote-chulapa-*`, `thead-*`, `pre-*`, `pagination-*`,
  `footnote-*`, `indexcards-chulapa-*`, `chulapa-toc-bg`,
  `cactus-btn-text` and `landingpage-card-bg`. Style these components in
  custom CSS through their `.chulapa-*` classes or the Bootstrap 6 tokens
  they use, such as `--bs-table-*`.
- `light` and `dark`. Bootstrap 6 has no such theme colors; set the
  surface and text tokens, such as `bg-1` and `fg-body`.
- `border-radius`. Set the `radius-*` tokens.
- `enable-responsive-font-sizes`. Bootstrap 6 sizes the headings.
- `navbar-chulapa-brand-hover-color`. The navbar brand keeps its color on
  hover.
- `navbar-chulapa-toggler-*` and `footer-chulapa-icon-*`. The toggler
  follows the navbar text color and the footer icons follow the footer
  link color.
- `carousel-control-color` and `carousel-indicator-active-bg`. Bootstrap 6
  carousels have no matching tokens.

Sass variables also fed compile-time utilities, contrast functions and
plugin styles. CSS tokens cannot reproduce those: use Bootstrap 6's native
styles or custom CSS.

## Skins

Every <span class="chulapa">chulapa</span> skin name works. The skins keep their palettes, fonts and
corner radii, with these changes:

- Bootswatch skins follow Bootswatch 6, the theme's Bootstrap 6 port.
  Their colors, fonts and component styles can differ from the Bootstrap
  4.6 build that <span class="chulapa">chulapa</span> bundled: Journal's headings use Newsreader,
  for example, and Flatly's hero takes the navbar color. They keep
  Bootswatch's colors even where text reads below 4.5:1, such as the
  navbar links in Journal and Litera. Some theme components also have known
  contrast limitations with [third-party skins](theming#contrast-exceptions).
- Sketchy keeps its hand-drawn borders and its Neucha and Cabin Sketch
  typography. Bootswatch 6 adds `quartz`, `vapor`, `morph`, `brite`,
  `cosmo`, `lumen`, `sandstone`, `simplex`, `spacelab`, `superhero`,
  `versa` and `zephyr`.
- Universal's links and outline button labels take a readable color of the
  same hue.
- TopHat outline buttons use Bootstrap 6's role foreground and border
  colors, so the text and border can differ from the original palette.
- TopHat skins use the original TopHat palettes and typography. This
  restores Minco's Nunito body font. Existing `hootstrap` settings select `hollar` with
  TopHat's original green (`#528165`).
- `deeply` follows the original TopHat theme instead of
  <span class="chulapa">chulapa</span>'s adaptation: TopHat's danger and info colors, a
  `#111111` navbar, transparent pagination, and Bootstrap's own alerts, table
  rows, cards, breadcrumbs and code blocks.
- A skin without a dark counterpart gets a generated one with
  `use-dual-mode`.
- The theme no longer writes `theme-color` from `primary`. To tint the
  toolbar in the browsers that use it, add a
  [custom tag](custom-css-and-html#add-html-to-every-page).

The [skin notes for maintainers](https://github.com/dieghernan/chulapa2/blob/main/development/skins.md)
record the decisions behind each skin.

## Web fonts

Use `google_fonts` for stylesheets from `https://fonts.googleapis.com/`.
The legacy key `googlefonts` still works. If it listed a stylesheet from
another provider, move that link to `_includes/custom/custom_head.html`.
For self-hosted fonts, declare the font files with `@font-face` in
`assets/css/custom.scss`.

## MathJax

Keep `mathjax: true` and Kramdown’s `$$...$$` syntax for inline and display
math. <span class="chulapa">chulapa2</span> loads MathJax 4. If you have a custom configuration, check the
[MathJax 4 upgrade guide](https://docs.mathjax.org/en/stable/upgrading/v3.html).
If you load MathJax yourself in `_includes/custom/custom_head.html`, omit
`mathjax: true` on those pages to avoid loading it twice.

## Search provider migration

<span class="chulapa">chulapa2</span> ships the `search` layout but not a search page. A search page in
the theme's demo site does not reach sites that use the theme. Every site
with `search.provider` set needs its own page at `search.landing_page`, or
the navbar link and the no-JavaScript fallback lead to a 404. Create
`search.md` with front matter such as:

```yaml
---
title: Search
layout: search
permalink: /search
---
```

Keep `search.landing_page` and `permalink` in step. A site that set
`landing_page: /search.html` can use `permalink: /search.html`.

<span class="chulapa">chulapa</span>'s `google` and `simplesearch` providers are retired. To use the shared
<span class="chulapa">chulapa2</span> interface, keep the existing search URL in `search.landing_page`
and set the page's `layout: search` with a matching `permalink`. Remove any
copied provider includes and scripts. See the
[search configuration reference](configuration#search).

- **Simple-Jekyll-Search.** Change `search.provider: simplesearch` to
  `minisearch` (recommended) or `fusejs`. Both build a local index; use
  `search.maxwords` to limit indexed page text.
- **Google Custom Search.** Change `search.provider: google` to `minisearch`
  or `fusejs` for a local index, or `algolia` to query an existing hosted
  index. Remove `google_cse_id`. Local search covers content in the generated
  index, not Google's index; the theme does not build or publish the Algolia
  index. If you need Google Custom Search specifically, keep a site-owned
  integration; there is no built-in Google provider.

If you already use Algolia, keep the same index and search credentials.
<span class="chulapa">chulapa2</span> excludes both initial suggestions and typed searches from Algolia
Analytics reports. The site still sends search queries to Algolia to retrieve
results from the index.

## Search and sharing metadata

Use the `social_*` fields for sharing metadata and `x_handle` for the site's
account on X. <span class="chulapa">chulapa</span>'s `og_*` fields and `twitter_site` still work as
fallbacks. Keep `canonical_url`, `seo_title` and `description` as before.
See [sharing metadata](seo-and-feeds#sharing-metadata) for the fields and
their defaults.

<span class="chulapa">chulapa</span> inferred the X Card's author account from `author.links`. In <span class="chulapa">chulapa2</span>,
set `author.x_handle` explicitly in the page front matter or on the site author
in `_config.yml` to emit `twitter:creator`. Use `x_handle` at the site root for
the site account (`twitter:site`).

`title_separator` still joins the parts of the browser title, but its
default is now `·` instead of `|`. Set `title_separator: "|"` to keep
<span class="chulapa">chulapa</span>'s titles. On the home page the title adds the page's
`subtitle`, or else the site's, after the page's own `title` when it has
one; <span class="chulapa">chulapa</span> always used the site's title and subtitle there.

A page without `description` takes its excerpt, then its subtitle. The home
page takes the site `description` before its excerpt, and the site
`subtitle` last. <span class="chulapa">chulapa</span> prefixed the page's subtitle to the excerpt, as
"Subtitle - excerpt", used the excerpt before the site description on the
home page, and fell back to the first paragraph of the content. Set
`description` where the excerpt does not fit.

<span class="chulapa">chulapa2</span> no longer writes `<meta name="author">`, `copyright` or
`thumbnail`, nor a default `robots` tag or `twitter:description`. The JSON-LD
graph, `article:author` and the author's `h-card` identify the author, the
footer shows the copyright, `og:image` names the sharing image, and X reads
`og:description`. Pages without `robots` remain indexable.

The home page now links each `http` or `https` URL in `author.links`, and
`author.url`, as `<link rel="me">`. If `_includes/custom/custom_head.html`
adds the same links, wrap them in `{%- unless page.url == '/' %}`
so the home page lists each profile once.

Use `author.name` for a page author. If your front matter used a plain
`author: "Name"` value, move it to `author.name` for the whole page or to
`citation.author` for the citation widget and Google Scholar.

### Structured data

Keep `schema_image` for post images and the `publisher` map when you have an
explicit publisher. The [structured data reference](seo-and-feeds#structured-data)
describes the graph generated in the head and the inputs it uses. The
default trail runs from home to the current page. Use `breadcrumb_list` to
declare a more specific trail, even when the layout hides breadcrumbs.

<span class="chulapa">chulapa</span> emitted one `<script type="application/ld+json">` per entity.
<span class="chulapa">chulapa2</span> emits a single script with an `@graph` array, and adds the
`WebSite` entity only on the home page. Tests or scripts that read the old
shape need to flatten `@graph` and find entities by `@id` or `@type`.

The graph keeps <span class="chulapa">chulapa</span>'s identifiers, so search engines can match entities
across both versions of the site. The page is identified by its canonical
URL, and the site, publisher, site author, article, breadcrumb and primary
image by the same fragments as before. A post author set in the front
matter is identified on their own `url`, as in <span class="chulapa">chulapa</span>, so a guest keeps
one identifier across posts. Without a `url`, <span class="chulapa">chulapa2</span> uses the post's
URL, while <span class="chulapa">chulapa</span> took the author's first profile link. <span class="chulapa">chulapa2</span> no longer
adds `author` to pages other than posts, and writes a `Person` entity only
where the graph references it. Pages whose `robots` contains `noindex` or
`none` carry no JSON-LD. Series chapters now also point to
their series with `isPartOf`. A copy of the <span class="chulapa">chulapa</span> documentation's
`custom/series-jsonld.html` hook relied on variables that
`snippets/series-data.html` no longer sets, such as `series_entity_id`, and
emits `"@id": null`. Rebuild it from the series nodes in the head, which use
the same `#series-<id>` identifiers. To build the identifier in the hook,
use `'/' | absolute_url | uri_escape | append: '#series-' | append: series_anchor`.

The article header keeps its Microformats2 classes, such as `p-name`,
`p-summary` and `dt-published`, but the breadcrumb drops its Schema.org
microdata. The `BreadcrumbList` in the JSON-LD graph replaces it. The
author's `h-card` gives its photo as `<data class="u-photo" value="...">`
instead of an `<img>`, so a Microformats2 parser returns the photo as a URL
string rather than an object with `value` and `alt`.

The theme's markup changes on every page, including around the article
text. Tools that detect changes from the generated HTML, such as update
notifications, caches or content checksums, treat every page as changed
once, on the first deployment after the migration.

Video includes mark each player as a `VideoObject`. Supply the video's
own title, thumbnail, and publication date to also emit JSON-LD.
See the [video metadata reference](seo-and-feeds#videos).

## Comments

<span class="chulapa">chulapa2</span> can optionally generate a Giscus stylesheet that matches the
site’s skin, fonts and active color mode. Keep the site-owned Giscus embed
and its existing discussion mapping. To opt in, set its `data-theme` to
the generated stylesheet URL, including the site’s base path. See
[Giscus appearance](configuration#giscus-appearance).

For Disqus, keep the same shortname, page URLs and Jekyll document IDs to
preserve existing threads. The integration converts the site’s color
values to RGB for the Disqus embed. See [Disqus appearance](configuration#disqus-appearance).

Cusdis, Cactus Comments and Welcomments are no longer built-in providers.
If you want to keep one of them, move its embed into a site-owned include,
render that include from a layout on the pages where you want comments,
and remove the old `comments.provider` value. Keep your existing provider
settings and thread mapping. To render it in the theme's comments section,
put the embed in `_includes/custom/comments.html` and set
`comments.provider: custom`. See [Comments](configuration#comments).

## Analytics

Keep `gtag_id` for Google Analytics 4 and `goatcounter` for GoatCounter.
Google's script now loads after the page, so shorter visits are not counted.
<span class="chulapa">chulapa2</span> expects a GA4 web stream measurement ID beginning with `G-` in
`gtag_id`. If <span class="chulapa">chulapa</span> used a Google tag ID beginning with `GT-`, copy the
measurement ID from your GA4 web stream and use it in `gtag_id`. If you used
Universal Analytics `analytics_id`, remove that key and set `gtag_id` to
your GA4 measurement ID if you still need Google Analytics. See the
[analytics settings](configuration#analytics).

## Switch the theme

Replace `theme: chulapa-jekyll` or `remote_theme: dieghernan/chulapa` in
`_config.yml` with `remote_theme: dieghernan/chulapa2`, and remove the
`chulapa-jekyll` gem. [Install the theme](install) lists the `Gemfile` and
plugin settings for the remote theme and the gem, and how to pin a version.

A site started from the [<span class="chulapa">chulapa</span> 101](https://github.com/dieghernan/chulapa-101)
template can start again from its successor,
[<span class="chulapa">chulapa2</span> 101](https://github.com/dieghernan/chulapa2-101):
create a repository from it, then copy your posts, pages and images.

## Build with GitHub Actions

<span class="chulapa">chulapa2</span> needs Jekyll 4 and does not build in the legacy GitHub Pages
environment. Set the Pages publishing source to GitHub Actions. Other hosts
that run `bundle exec jekyll build`, such as Netlify, keep working. Set `url`
to the public origin and `baseurl` to the site's path in `_config.yml`.
[Publish](install#publish) has a workflow to copy.

## Retired features

- The deprecated `cloudtag2` and `cloudcategory2` layouts. Change them to
  `layout: cloudtag` or `layout: cloudcategory`. Otherwise the page renders
  without any layout.
- HTML minification and the `compress` layout. <span class="chulapa">chulapa2</span> emits readable
  HTML. If a custom layout sets `layout: compress`, change it to
  `layout: minimal` or remove the line. Remove the `compress_html` settings
  from `_config.yml`.
- The separate dark stylesheet `assets/css/dark/main.css`. `main.css`
  holds both color modes.
- The font file `assets/fonts/Chulapa/Chulapa-Bold_vmod.otf`. The
  typeface is at `assets/fonts/chulapa/Chulapa-Bold.woff2`, with
  `Chulapa-Bold.otf` beside it.
- Legacy `vars` names without a CSS token. See
  [Legacy `vars` names](#legacy-vars-names).

## Update layout overrides and includes

A site that copies a theme layout or include into its own `_layouts/` or
`_includes/` replaces the theme's version. Jekyll builds the copy as it is,
so it keeps <span class="chulapa">chulapa</span>'s markup and misses <span class="chulapa">chulapa2</span>'s fixes and features.
Delete overrides you no longer need. Rebuild the rest from the <span class="chulapa">chulapa2</span> file
and re-add only your site's changes. The
`_includes/custom/custom_article_footer.html` hook covers content added at
the end of each article without an override of `default.html`.

Before deleting an override of `default.html`, list what it adds to each
page. As in <span class="chulapa">chulapa</span>, the layout does not show the series panel: if your
override included `snippets/series-chapters.html`, add
[the include](includes#series-navigation) to the content of each page in a
series.

After rebuilding an override of `default.html`, check that tables of
contents, comments, citations and author microformats still render. A missing include drops the feature without a build error.

These public includes are gone, and an override that includes one stops the
build:

| <span class="chulapa">chulapa</span> | <span class="chulapa">chulapa2</span> |
| --- | --- |
| `components/heading-anchors.html` | `snippets/heading-permalinks.html` with `html=content` |
| `components/content.html` | `snippets/heading-permalinks.html` with `html=content` |
| `snippets/svg-icons.html`, `snippets/path-*.html` | Bootstrap Icons classes, such as `bi bi-search` |
| `search/lunr.html`, `search/google.html`, `search/simplesearch.html` | Remove them. The theme loads the search set in `search.provider`. |
| `theme-styles.html` | Remove it. `head.html` links `main.css`. |
| `components/cactus.html`, `components/cusdis.html`, `components/welcomments.html` | A site-owned include. See [Comments](#comments). |

A copy of `assets/sitemap.txt` in your site also replaces the theme's file.
Delete it unless you changed it on purpose. See
[search engines](seo-and-feeds#search-engines).

## Update custom HTML

<span class="chulapa">chulapa2</span> uses Bootstrap 6. Markup written for Bootstrap 4 in your pages or
includes needs the Bootstrap 6 equivalents. Apply the
[Bootstrap 5 migration guide](https://getbootstrap.com/docs/5.3/migration/)
first, then the [Bootstrap 6 migration guide](https://getbootstrap.com/docs/6.0/guides/migration/).
Common changes in <span class="chulapa">chulapa</span> content:

| Bootstrap 4 | Bootstrap 6 |
| --- | --- |
| `.lead` | `.fs-lg` |
| `.display-1` to `.display-4` | `.fs-*` and `.fw-*` utilities |
| `.btn-primary` | `.btn-solid .theme-primary` |
| `.btn-outline-primary` | `.btn-outline .theme-primary` |
| `.text-primary`, `.text-muted` | `.fg-primary`, `.fg-secondary` |
| `.col-md-6`, `.d-lg-none` | `.md:col-6`, `.lg:d-none` |
| `.text-body` | `.fg-body` |
| `.text-white` on a button | Remove it. `.btn-solid` with a theme class sets the text color. |
| `.float-md-right` | `.md:float-end` |
| `.no-gutters` | `.g-0` |
| `.embed-responsive .embed-responsive-16by9` wrapper and `.embed-responsive-item` iframe | `d-block w-100 ratio-16x9` on the iframe |
| `.rounded-sm`, `.rounded`, `.rounded-lg` | `.rounded-2`, `.rounded-3`, `.rounded-4`. Bootstrap 6's plain `.rounded` is 0.5rem. |

Spacing utilities also changed scale. Map Bootstrap 4 steps to Bootstrap 6
steps of the same size:

| Bootstrap 4 | Size | Bootstrap 6 |
| --- | --- | --- |
| `*-1` | 0.25rem | `*-1` |
| `*-2` | 0.5rem | `*-3` |
| `*-3` | 1rem | `*-5` |
| `*-4` | 1.5rem | `*-7` |
| `*-5` | 3rem | `*-12` |

<span class="chulapa">chulapa</span>'s own helper classes are gone. Content that used them needs the
Bootstrap 6 utility or a rule in your custom CSS:

| <span class="chulapa">chulapa</span> | <span class="chulapa">chulapa2</span> |
| --- | --- |
| `.chulapa-text-body-color` | `.fg-body` |
| `.chulapa-bg-transparent` | `.bg-transparent` |
| `.chulapa-rounded-lg` | `.rounded-4` |
| `.chulapa-text-line-through` | `.text-decoration-line-through` |
| `.chulapa-headingfont` | Custom CSS with `font-family: var(--bs-heading-font-family)` |

The table of contents of the `default` layout has `id="chulapa-toc"`
instead of `id="toc"`. Update links such as "Back to the index" from
`#toc` to `#chulapa-toc`.

### Responsive iframes

Remove the old responsive wrapper and put the width and aspect ratio on
the iframe itself. Use `ratio-4x3` for a 4:3 embed such as a map. Keep
`allowfullscreen` if the embedded page offers a fullscreen control.

```html
<iframe class="d-block w-100 ratio-4x3"
        src="{{ '/demo/map/' | relative_url }}"
        title="Interactive map" loading="lazy" allowfullscreen></iframe>
```

Preview the built page at a narrow width with your site's base path. Check
that the iframe fills its column, keeps its aspect ratio, and allows
fullscreen if the embed supports it. See [Bootstrap's aspect ratio utilities](https://getbootstrap.com/docs/6.0/utilities/aspect-ratio/).

### Blog index and 404 pages

<span class="chulapa">chulapa</span> did not distribute a blog index or a 404 page. Its documentation
provided templates that sites copied into their own pages. <span class="chulapa">chulapa2</span>
provides a [blog layout](includes#paginated-blog-index). Set `layout: blog`
in your blog's `index.html`, keep your title and header settings and remove
the copied header, post list and navigation. Keep any introductory text
and your [pagination settings](configuration#blog-pagination).

To keep a custom blog layout, replace just the pagination logic and its
`<nav>` with `{% include components/pagination.html %}` after the post list.
For the 404 page, copy [the updated template](https://github.com/dieghernan/chulapa2/blob/main/docs/_pages/404.html)
and keep your front matter.

If you maintain your own navigation, keep `.chulapa-pagination` on its
`<nav>`. Use this table to update custom navigation and 404 pages:

| <span class="chulapa">chulapa</span> | <span class="chulapa">chulapa2</span> |
| --- | --- |
| `fa fa-step-backward`, `fa-chevron-left`, `fa-chevron-right`, `fa-step-forward` | `bi bi-skip-start-fill`, `bi-chevron-left`, `bi-chevron-right`, `bi-skip-end-fill` |
| `sr-only` | `visually-hidden` |
| `col-md-8 offset-md-2` | `md:col-8 md:offset-2` |
| `tabindex="-1"` on the first page link | Remove it, so keyboard users can reach it. |
| `alert alert-warning` on the 404 suggestion | `alert theme-warning fg-body`. Bootstrap 6's warning text is below 4.5:1 on its surface. |
| A 404 wrapper such as `<div class="my-auto text-center">` | `<main class="container flex-fill d-flex flex-column justify-content-center py-7 text-center">`. <span class="chulapa">chulapa</span>'s `minimal` layout centered it; <span class="chulapa">chulapa2</span>'s does not. |
| `display-1 font-weight-bold`, `fa-times-circle` | `fs-6xl fw-bold`, `bi bi-x-circle`, plus a visually hidden `0` so the heading reads "404". |
| The `search/algolia.html` or `search/google.html` include and its scripts on the 404 page | `{% include search/local.html %}`, which lists the first results and links to the search page. The theme loads its script. |

The 404 template's suggestion, "Perhaps you're looking for", is in
English. Translate it in your copy on a site in another language.

Keep a copied 404 template as an `.html` page. In a `.md` page, Kramdown
turns the template's indented `<script>` line into a code block, and
better404.js never runs. Rename the page to `404.html`, or remove the
indentation.

The <span class="chulapa">chulapa2</span> templates show the result. better404.js reads the
`sitemap.xml` that jekyll-sitemap
writes; without one it suggests the home page.
Unlike <span class="chulapa">chulapa</span>'s row spread across the column, the pagination is a compact
centered group, and its links take the skin's control radius. The theme's
CSS does this, so the copied `justify-content-around`, `flex-grow-1` and
`rounded-0` classes can stay.

### Alerts and callouts in Markdown

For editorial notices in Markdown, use <span class="chulapa">chulapa2</span>'s `.callout-*` classes instead
of Bootstrap `.alert`. They preserve <span class="chulapa">chulapa</span>'s Kramdown syntax and provide a
named, styled callout:

```markdown
This is an important note.
{: .callout-important}
```

Bootstrap alerts remain available for UI feedback when you need the native
component. Bootstrap 6 uses a flex layout for `.alert`; when Kramdown attaches
that class to a paragraph, inline text and elements such as `<code>` become
separate flex items. On a phone, those items can be wider than the screen and
make the whole page scroll sideways. Add `.d-block` to keep the paragraph's
normal text flow.
Bootstrap 6 also has no `.alert-info` or `.alert-warning`, so replace legacy
color classes with theme classes:

```markdown
The `jekyll-algolia` plugin is deprecated and no longer maintained.
{: .alert .theme-warning .d-block .p-5 .mx-3 .mb-5}
```

The callout classes, such as `.callout-note`, need no renaming. Their colors
follow GitHub's alerts, as in <span class="chulapa">chulapa</span>'s development version: note info, tip
success, important primary, warning warning and caution danger. Up to
<span class="chulapa">chulapa</span> v2.3.0, important used the danger color and caution the primary color.
Callouts use the body text size, a surface and border tinted from the skin's
role color, an inner accent band as in Bootstrap 6's documentation instead of
the title bar, links in the title color, and Bootstrap Icons instead of Font
Awesome. Screen readers announce the title, so `role` and `aria-label` become
optional.

### Liquid tags in Markdown

<span class="chulapa">chulapa2</span>'s includes trim the whitespace around their HTML. In a
Markdown page, a tag with whitespace control, such as
`{%- assign posts = site.posts %}`, can now remove the blank line that
Kramdown needs between two blocks. The next block then joins the previous
paragraph, and an attribute list such as `{: .mb-5 }` shows as text. Keep a
blank line before each block, and drop the `-` from tags that sit between
blocks.

## Update custom CSS

<span class="chulapa">chulapa2</span> names its own classes `.chulapa-<name>`. These <span class="chulapa">chulapa</span> classes
are renamed:

| <span class="chulapa">chulapa</span> | <span class="chulapa">chulapa2</span> |
| --- | --- |
| `.navbar-chulapa` | `.chulapa-navbar` |
| `.footer-chulapa` | `.chulapa-footer` |
| `.header-chulapa` | `.chulapa-header` |
| `.header-chulapa-img` | `.chulapa-header-banner` |
| `.chulapa-card-img` | `.chulapa-indexcard-image` |
| `.hero-chulapa` | `.chulapa-hero` |
| `.hero-chulapa-image` | `.chulapa-hero-photo` |
| `.splash-chulapa` | `.chulapa-hero.chulapa-splash` |
| `.splash-chulapa-image` | `.chulapa-splash.chulapa-hero-photo` |

Page subtitles use `.chulapa-subtitle`, as in <span class="chulapa">chulapa</span>, without `.lead`.
Index card subtitles use the body font at medium weight instead of an `h6`
heading.
Skins and colors are CSS custom properties instead of Sass variables.
Set them through `vars` or the custom properties in the
[theming reference](theming).

Bootstrap 6 keeps its utilities in a cascade layer and drops `!important`.
CSS outside a layer always wins over layered CSS, whatever its
specificity. Global element rules in `custom.scss`, such as
`img { max-width: 95%; }`, were harmless in <span class="chulapa">chulapa</span>. In <span class="chulapa">chulapa2</span> they
override utilities such as `.w-100` and break the theme's thumbnails and
banners. Delete rules that <span class="chulapa">chulapa2</span> already covers. Scope the rest to your
content, or put them in Bootstrap's `custom` layer, which comes before the
utilities:

```css
/* Scoped: affects only images in the article text. */
article img:not([class]) {
  border-radius: 0;
}

/* Layered: utilities still win. */
@layer custom {
  img {
    max-width: 95%;
  }
}
```

A rule can also lose to a more specific theme selector. <span class="chulapa">chulapa2</span>
shows each article image as a centered block through
`article img:not([class])`, so a rule such as `.badges img { display:
inline-block; }` no longer keeps a row of badges on one line. Match the
theme's selector to restore it:

```css
.badges img:not([class]) {
  display: inline-block;
}
```

Bootstrap 4's CSS variables, such as `--light`, `--dark` and `--primary`,
no longer exist. A rule with a fallback, such as
`border-color: var(--light, #fff)`, silently uses the fallback in both color
modes. Use the Bootstrap 6 tokens instead, such as `--bs-bg-body` for the
page background and `--bs-primary-base` for the primary color.

<span class="chulapa">chulapa2</span> publishes its styles in one stylesheet at <span class="chulapa">chulapa</span>'s
`assets/css/main.css` path, including the code highlighting that <span class="chulapa">chulapa</span>
published separately at `assets/css/highlighter.css`. A custom layout or
script that links or replaces `highlighter.css`, or uses its `csshigh` id,
no longer finds it. `custom.css` still loads after `main.css`.

<span class="chulapa">chulapa</span>'s Sass settings in `_config.yml`, such as `quiet_deps` and
`silence_deprecations`, silenced warnings from its own Sass. <span class="chulapa">chulapa2</span>'s
stylesheets need neither, so remove them. Keep `sass_dir` only if your
`custom.scss` imports partials from it. Add `sourcemap: never` to avoid
publishing a `.map` file next to each stylesheet:

```yaml
sass:
  style: compressed
  sourcemap: never
```

If you left `highlight` unset in <span class="chulapa">chulapa</span>, <span class="chulapa">chulapa2</span> uses the active skin's
colors for syntax highlighting. Set `chulapa-skin.highlight: default` to keep
<span class="chulapa">chulapa</span>'s classic default palette.

## Font Awesome

Set `fa_version: 6` or `fa_version: 7` to keep using Font Awesome Free icons
in `project_links`, `author.links` and `footer.links`. If your <span class="chulapa">chulapa</span>
configuration sets neither `fa_version` nor a Kit key, set `fa_version: 7`,
the version <span class="chulapa">chulapa</span> loaded by default. An omitted or unsupported version
leaves Bootstrap Icons enabled and displays labels for Font Awesome links.
Keep `fa_kit_code` if you use a hosted Kit. It takes
precedence over `fa_version`, and the Kit settings determine the version
and icons. Move a Kit identifier from the old `fa5_kit_code` key to
`fa_kit_code` and select Font Awesome 6 or later in the Kit settings.

Icon classes from your own icon set keep rendering as `<i>` elements, as in
<span class="chulapa">chulapa</span>. Keep the CSS that styles them in your site.

Remove `fa_v4_support`. <span class="chulapa">chulapa2</span> omits the Font Awesome 4 compatibility
stylesheet. Replace icon classes that relied on it with Font Awesome 6 or 7
classes, or use Bootstrap Icons.

## Not available yet

- A stable <span class="chulapa">chulapa2</span> release on RubyGems. It has only a prerelease, so
  [install the theme](install) from GitHub.

Track progress in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).
