---
title: Configuration
subtitle: Every <code>_config.yml</code> option and front matter key
series:
  - id: reference
    order: 1
render_with_liquid: false
---

This page lists the `_config.yml` settings and front matter keys that
<span class="chulapa">chulapa2</span> implements so far. The Status column compares each key with
chulapa:

- **chulapa**: works as in chulapa.
- **Extended**: works as in chulapa and accepts more values.
- **New**: added in <span class="chulapa">chulapa2</span>.
- **Renamed**: prefer the new spelling. See [renamed YAML keys](#renamed-yaml-keys).

[Retired chulapa options](#retired-chulapa-options) lists the keys that
<span class="chulapa">chulapa2</span> drops on purpose. Keys that <span class="chulapa">chulapa2</span> does not implement yet are
listed in the [migration guide](migrating-from-chulapa#not-available-yet)
and tracked in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).
Update this reference whenever a change adds, extends or retires a key.

## Renamed YAML keys

Use the preferred spelling in new configuration. The Chulapa names in the
right column remain supported as fallbacks. For the archive flag, an explicit
`false` takes precedence over the old key. An empty Google Fonts list clears the
old list, and an empty header image or alt text clears its old value.

| Scope | Preferred in <span class="chulapa">chulapa2</span> | Chulapa fallback |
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

## Site settings

Set these in `_config.yml`.

### Site identity

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `title` | | Plain-text site name for the browser tab, metadata, breadcrumb and the navbar brand fallback. | chulapa |
| `url` and `baseurl` | | Public origin and path. Layouts build asset and link URLs with `absolute_url`. | chulapa |
| `lang` | `en-US` | Site language for `<html lang>` and translated dates. `locale` is read when `lang` is unset. | chulapa |
| `author` | | Site author with `name`, `url`, `location`, `avatar` and `links`, as for the page `author`. Used when a page sets no author. | Extended |
| `author.x_handle` | | Explicit X account of the author for `twitter:creator`. A page's author takes precedence over the site author. Accepts a handle with or without `@`. | New |
| `x_handle` | | Account used by the X Card and the "Share on X" link. `twitter_site` is accepted as a fallback. | Extended |
| `description` | | Default metadata description for the home page. | chulapa |
| `social_image` | | Default sharing image. `og_image` is accepted as a fallback. The associated `social_image_*` fields describe this image. | Extended |
| `social_locale`, `social_locale_alternates` | | Default Open Graph locale and alternate locales. Accepts Chulapa's `og_locale` and `og_locale_alternate` as fallbacks. | Extended |
| `words_per_minute` | `200` | Reading speed for the reading time in the tag and category clouds. | chulapa |

When `author.name` is unset, the author card and footer use the GitHub owner
name, and the footer then falls back to `title`.

### Blog pagination

<span class="chulapa">chulapa2</span> depends on [jekyll-paginate](https://jekyllrb.com/docs/pagination/)
and, for `sitemap.xml`, [jekyll-sitemap](https://github.com/jekyll/jekyll-sitemap),
as chulapa did. List both under `plugins`. The theme also writes chulapa's
`/sitemap.txt`, one absolute URL per line, using a page's `canonical_url` when
it is absolute or root-relative. A page with `sitemap: false` stays out of
both sitemaps.
A site's blog index, such as `blog/index.html`, writes chulapa's pagination
markup in a `<nav class="chulapa-pagination">`, which the theme styles.

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `paginate` | | Documents on each page of the blog index. | chulapa |
| `paginate_path` | | Path of the later pages, such as `/blog/page:num/`. | chulapa |
| `paginator_maxnum` | `3` | Most page numbers in chulapa's pagination, at least 2. Read by the page's markup. | chulapa |

### Series

Reading series for the `snippets/series-chapters.html` include. Each key
under `series` is a series ID.

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `series.<id>.label` | | Visible name, with Markdown and HTML. A label without text hides the series. Accessible names use its text. | chulapa |
| `series.<id>.part_label` | `Part` | Counter prefix, as in "Part 2 of 4". | chulapa |
| `series.<id>.index_label` | `Series index` | Label of the collapsed index. | chulapa |

A page, post or collection document joins with `series: [{id, order}]` in
its front matter, with an integer `order` unique in the series. Add
`{% include snippets/series-chapters.html %}` where the
navigation should show; `series_page` shows another document's series and
`series_id` only one of them. A series shows once it has two members.

### Search

The site search uses MiniSearch or Fuse.js, loaded from jsDelivr at a fixed
version only when a visitor opens it. A search icon in the navbar opens a
dialog, also with Ctrl+K or ⌘+K; without JavaScript it links to the search
page. Create a page with `layout: search` at `search.landing_page`. It reads
`?q=`, so results can be linked.

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `search.provider` | | `minisearch` (recommended), `fusejs` or `algolia` turns the search on. MiniSearch and Fuse.js require every word, match the word being typed as a prefix or allow typos, and ignore accents. Algolia queries an existing hosted index. | Extended |
| `search.label` | `Search` | Name of the navbar icon and placeholder of the search box. | chulapa |
| `search.landing_page` | `/search` | Path of the search page. | chulapa |
| `search.maxwords` | `30` | Words of each page's text in the local index used by Fuse.js and MiniSearch. Titles, subtitles, excerpts, tags and categories are always indexed. | chulapa |
| `search.show_attrib` | `true` | `false` hides the search provider attribution. | chulapa |
| `search.algolia_logo` | `true` | `false` hides Algolia's logo. Check your plan's attribution requirements before hiding it. | chulapa |

With `search.provider: algolia`, set `algolia.application_id`,
`algolia.index_name` and `algolia.search_only_api_key`. The user interface
reads the existing Chulapa records, including their titles, HTML snippets
and images. Keep `files_to_exclude`, `extensions_to_index`,
`nodes_to_index` and `settings` in the indexing project's configuration if
it uses them. For an Algolia index with one record per section, set
`attributeForDistinct: url` and `distinct: true` under `algolia.settings`
to show only the most relevant section of each page.

The search dialog, search page, and inline search show up to four suggestions
while the search box is empty. Fuse.js and MiniSearch use the first entries
in the JSON index. Algolia uses the results of an empty query.

Fuse.js is an ES module that the theme fetches with its integrity checked and
imports from a `blob:` URL, so a site with a strict Content Security Policy
adds `blob:` to `script-src` for Fuse.js.

A page without a title, or with `include_on_search: false` or `robots:
noindex`, stays out of the local index. Algolia indexes with its own
configuration: this site lists the 404 and search pages in `files_to_exclude`.
`{% include search/local.html %}` adds a
search box to any page, such as the 404 page: it lists the first results and
links to the search page. The `provider` parameter selects the engine, and
`index` selects the JSON index. To add a standalone search page without
`search.provider`, pass both parameters and use `mode="page"`.
The local index stores titles and excerpts as text for search. An optional
`title_html` field preserves code, emphasis and the Chulapa wordmark when
displaying titles.

### Analytics

Analytics is opt-in. Set `gtag_id` to a Google Analytics 4 measurement ID
such as `G-XXXXXXXXXX`. Set `goatcounter` to the complete HTTPS counting
endpoint, such as `https://example.goatcounter.com/count`. Each setting
enables its own tracker, and both can be used together. The Google tag
also loads in local previews with an ID configured. GoatCounter loads
only in Jekyll's production environment.

### Navbar

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `navbar.brand.title` | `title`, escaped | Brand text in the navbar and the mobile drawer. Accepts inline HTML, such as `<span class="chulapa">…</span>`. | chulapa |
| `navbar.brand.img` | | Logo shown before the brand text, at 30 × 30 pixels. | chulapa |
| `navbar.brand.url` | `/` | Brand link. | chulapa |
| `navbar.expand` | `md` | `sm`, `md`, `lg`, `xl`, `always` or `never`: the navbar width at which the drawer becomes inline navigation. | chulapa |
| `navbar.nav` | | Menu items, each with `title` and `url`, or `title` and a `child` list of `title` and `url` for a submenu. | chulapa |

When the expanded navbar runs out of room, its last items move into a
"More" menu. The current page's item and the color mode control stay in the
bar.

### Footer

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `footer.links` | | Links with `label`, `url` and an optional `icon`. Links without a `label` or `url` are skipped. A `url` with `@` and no `:` or `/` becomes a `mailto:` link. | chulapa |
| `footer.copyright` | | Copyright text. Accepts inline HTML. | chulapa |

### Theme and fonts

| Key | Effect | Status |
| --- | --- | --- |
| `chulapa-skin` | Main appearance: `skin`, `autothemer`, `highlight` and `vars`. | chulapa |
| `chulapa-skin.vars` | Explicit tokens. Also accepts Bootstrap 6 token names, custom properties starting with `--`, tokens scoped to one component class and shared `light-dark()` values. chulapa's Sass names work as aliases. | Extended |
| `chulapa-skin.use-dual-mode` | Adds the alternate appearance, named or generated from the skin, and the color mode control in the navbar. | New |
| `chulapa-skin-dark` | Alternate appearance: `skin`, `autothemer`, `highlight` and `vars`. Takes precedence over a generated one. | chulapa |
| `google_fonts` | List of Google Fonts stylesheets, each with a `url` starting with `https://fonts.googleapis.com/`. | Renamed |

These custom properties can be set in `vars` or in CSS:

| Property | Effect | Status |
| --- | --- | --- |
| `--chulapa-hero-bg`, `--chulapa-hero-color` | Hero and splash colors. chulapa's `hero-chulapa-bg-color` and `hero-chulapa-text-color` in `vars` map to them. | New |
| `--chulapa-landing-bg`, `--chulapa-landing-color` | Landing page colors. Without them, the landing page takes the hero's colors. chulapa's `landingpage-chulapa-bg-color` and `landingpage-chulapa-text-color` in `vars` map to them. Set both, so the text keeps its contrast. | New |
| `--chulapa-skin-nav-bg`, `--chulapa-skin-nav-fg`, `--chulapa-skin-nav-brand` and their state variants | Navbar colors. chulapa's `navbar-chulapa-*` options in `vars` map to them. | New |
| `--chulapa-footer-bg`, `--chulapa-footer-color`, `--chulapa-footer-link-color`, `--chulapa-footer-link-hover-color` | Footer colors. chulapa's `footer-chulapa-*` options in `vars` map to them. | New |

The [theming reference](theming#skin-settings) describes each skin
setting, the tokens accepted in `vars` and the legacy `vars` names.

### Giscus appearance

Configure Giscus with its [embed generator](https://giscus.app/), put the
generated script in `_includes/custom/giscus.html` and set
`comments.provider: giscus` in `_config.yml`. Set `show_comments: true` on
the pages or posts that should display it. The site supplies the repository,
category, page mapping, language and all other Giscus settings.

To opt into the site’s colors and fonts, replace only the embed’s
`data-theme` attribute:

```liquid
data-theme="{{ '/assets/css/giscus-theme.css' | absolute_url }}"
```

Jekyll generates this stylesheet from the site’s skin settings. The
`absolute_url` filter includes the site’s `url` and `baseurl`, so Giscus
loads it from the correct path. The theme selects the matching light or
dark stylesheet for the site’s active mode and updates Giscus when the site’s
mode changes. This also applies to sites with a single light or dark skin. The
[Giscus iframe requests the stylesheet](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md#data-theme)
across origins, so serve it over HTTPS with CORS enabled.

### Disqus

Set `comments.provider: disqus` and `comments.disqus_shortname` to the
shortname from your Disqus embed hostname. Set `show_comments: true` on
the pages or posts that should display it. Disqus receives the page’s
absolute URL and its Jekyll document ID when available. It chooses the
color scheme when the widget loads, using the site’s colors in Auto mode.

### Custom files

Add these files to the site to extend every page built on `minimal`, such as
`default`. They need no configuration.

| File | Content | Output | Status |
| --- | --- | --- | --- |
| `_includes/custom/custom_head_before_css.html` | HTML | Inside `<head>`, before the stylesheets. | chulapa |
| `_includes/custom/custom_head.html` | HTML | At the end of `<head>`, after the stylesheets. | chulapa |
| `_includes/custom/custom_bottomscripts.html` | HTML | At the end of `<body>`, after the theme scripts. | chulapa |
| `_includes/custom/custom_article_footer.html` | HTML with Liquid | On `default` and the layouts built on it, at the end of the article, after the content and citation and before the footer components. | New |
| `assets/css/custom.scss` or `assets/css/custom.css` | Sass with empty front matter, or plain CSS | Loaded after the theme stylesheet, `main.css`. Sass compiles with Dart Sass. | chulapa |

Dart Sass also formats the theme stylesheets, `main.css` and the Giscus
themes, with Jekyll's `sass` options. The default `style: expanded` keeps
them readable, with comments that name the skin and code highlighting in use. Set `style: compressed` for a smaller
file. Jekyll also writes a source map for each one unless you set
`sourcemap: never`.

```yaml
sass:
  style: compressed
  sourcemap: never
```

## Page front matter

Set these per page, or for many pages with Jekyll's
[front matter defaults](https://jekyllrb.com/docs/configuration/front-matter-defaults/).

### Layouts

| Key | Values | Effect | Status |
| --- | --- | --- | --- |
| `layout` | `default`, `landingpage`, `minimal`, `archive`, `indexcategory`, `cloudtag`, `cloudcategory`, `search` | `default` renders the header, the article and its options. `landingpage` is `default` on the hero's colors, from the header to the footer. `minimal` renders only the navbar, the content and the footer. `archive`, `indexcategory`, `cloudtag` and `cloudcategory` add the documents by date, as index cards or as a tag or category cloud after the content of a `default` page. `search` adds the search box and every result after the content. | chulapa |
| `include_collection` | Comma-separated collection names | Limits an archive, index or cloud to those collections. Without it, the listing covers every collection and shows each entry's collection. | chulapa |
| `include_undated` | `true`, `false` | With `true`, the archive also lists documents without a date in an "Undated" group at the `#NA` anchor. | Renamed |
| `index_sort`, `index_sort_asc`, `index_items` | Field name, `true`, number | `indexcategory` sorts by the field (default `name`), descending unless `index_sort_asc`, and shows up to `index_items` cards (default 10). | chulapa |
| `show_header` | `true`, `false` | `false` hides the header in `default`. `true` adds the header to `minimal`. | chulapa |
| `header_in_content` | `true` | Layout front matter, not page front matter. A layout built on `minimal` that renders its own header sets it, so `minimal` does not add a second one when a page sets `show_header: true`. `default` sets it. | chulapa |
| `lang` or `locale` | Language tag | Overrides the site language for the page. | chulapa |
| `robots` | Robots directive, such as `noindex` | Adds `<meta name="robots">`, as chulapa's 404 page uses. | chulapa |

### Mathematical notation

Set `mathjax: true` in a page’s front matter to render formulas with
MathJax. In Markdown, use Kramdown’s `$$...$$` delimiters for math, as in
Chulapa. Put the expression on its own line for display math. The theme
loads MathJax only on pages that opt in.

To manage your own MathJax loader, add it to
`_includes/custom/custom_head.html` and omit the `mathjax` setting on
those pages.

### Mermaid diagrams

Set `mermaid: true` in the page’s front matter and use a fenced
`mermaid` block in Markdown. Add `accTitle` and `accDescr` to describe
the diagram. See the [components sink](https://github.com/dieghernan/chulapa2/blob/main/docs/_pages/sink.md) for a flowchart.
The theme loads Mermaid from jsDelivr when the page contains a diagram
and uses Mermaid’s light or dark palette according to the active color
mode. Diagram source remains visible if JavaScript is unavailable or
rendering fails.

### IndieWeb and Microformats2

Default and landing pages expose their title, canonical URL, article body,
available dates, photo and author as an `h-entry`. The archive, index and
tag or category clouds use `h-feed` with the listed documents as entries.
Each entry names its document's author, or the site author, so parsers do
not credit a guest post to the feed author.
Custom list layouts can set `chulapa_microformats_feed: true` in layout front
matter. A paginated blog built with the minimal layout can keep its own
`h-feed` wrapper and the `snippets/microformats-url.html` include as in Chulapa.

Visible author cards and hidden author metadata use `h-card`. The homepage
advertises HTTP and HTTPS profiles from `author.url` and `author.links` with
`rel="me"`. To enable Webmentions on an individual site, advertise its
endpoint in the site's `custom_head` hook.

### Search and social metadata

| Key | Effect | Status |
| --- | --- | --- |
| `canonical_url` | Overrides the page URL in the canonical link, sharing metadata, share links and citations. Accepts an absolute HTTP(S) URL or a path starting with `/` relative to the site. URL fragments are removed. | chulapa |
| `seo_title` | Replaces the browser title without changing the visible heading. | chulapa |
| `description` | Sets a plain-text metadata description. The home page falls back to the site description first. The next fallbacks are the page excerpt and subtitle. | chulapa |
| `social_title` | Overrides the browser title for sharing. | Extended |
| `social_image` | Sharing image and thumbnail for cards, lists and local search. Sharing metadata falls back to `header_image`, the site sharing image or the site author's avatar. | Extended |
| `social_image_alt`, `social_image_width`, `social_image_height`, `social_image_type` | Describe the selected image. Site-level values apply to the site's default image. | Extended |
| `social_type` | Overrides the Open Graph type. Defaults to `article` for posts and `website` for other pages. | Extended |
| `social_article_author`, `social_article_section` | Overrides the article author URL and section. Defaults to the author URL and first category when available. | Extended |
| `social_locale`, `social_locale_alternates` | Locale and alternate locales in `language_TERRITORY` form. Hyphens are accepted. An empty alternate list clears the site default. | Extended |

The home-page title includes its subtitle when set, unless `seo_title`
overrides the title. Chulapa's `og_*` names remain fallbacks for the
corresponding `social_*` names. `og_locale_alternate` maps to
`social_locale_alternates`. X cards use
`summary_large_image` when a sharing image is available and `summary` otherwise.
For republished content with a canonical override, set `sitemap: false` to
exclude the copy. `jekyll-sitemap` lists actual published paths in `sitemap.xml`.

### Structured data

The theme emits one Schema.org JSON-LD graph in the head. It describes the
canonical page, the site on its home page, and the archive, category index
and cloud layouts as `CollectionPage`. Their `ItemList` follows the visible
entries and lists each cloud document at its first appearance. Posts get
`BlogPosting`. A chapter's `series` memberships add `CreativeWorkSeries`
nodes for named series with at least two chapters in the build. Each node
lists the chapters in `hasPart`, and the chapter refers back with `isPartOf`:
from the `BlogPosting` on posts, from the `WebPage` elsewhere. A configured
`breadcrumb_list` supplies the intermediate steps in a `BreadcrumbList`.
Internal pages without a list use the home-to-page trail. The series panel and breadcrumb
navigation can be hidden independently of their structured data.
Pages with `robots: noindex` or `robots: none` skip the graph.

Each entity has a stable `@id`. The page uses its canonical URL, and its
parts add a fragment: `#article`, `#breadcrumb`, `#breadcrumb-1` and so
on, and `#primaryimage`. Site-wide entities hang off the home URL:
`#website`, `#publisher` and `#author` for the site author. A post author
set in the front matter gets `#author` on the post's URL. Posts refer to
their author by `@id`, and the graph describes each person once.

| Key | Effect |
| --- | --- |
| `schema_image` | Representative post image URL or list of URLs. Falls back to the post's `social_image`, `og_image` or `header_image` when no schema image is available. The first valid image is also the page's `primaryImageOfPage`. |
| `author` | Post author, with `name` and optional `url`, `avatar`, `location` and profile `links`. Use HTTP(S) profile URLs to identify the author in `sameAs`. A post without a page author uses the site author. |
| `tags`, `categories` | Add `keywords` and `articleSection`, respectively, to a post's structured data. |
| `last_modified_at` | Adds the post's modification date when set. The publication date comes from Jekyll's post date. |
| `publisher` | Optional site map for the publisher on the home page and posts. Set `type` to `Person` for an individual. It defaults to `Organization`. Without the map or its fields, `name` uses the site author or GitHub owner, and `url` uses the home page. Without any name, the graph has no publisher. An organization logo falls back to the site's sharing image or author avatar. A person's image falls back to the author avatar. |

Use the [Rich Results Test](https://search.google.com/test/rich-results)
to check a published page for Google-supported types. The lists and series
describe editorial content using Schema.org. Google requires supported
content types for its [host carousel](https://developers.google.com/search/docs/appearance/structured-data/carousel).
Google's site-name feature applies to domains and subdomains, so a GitHub Pages project under
a path such as `/chulapa2/` cannot have a separate Google site name.
[Google site name documentation](https://developers.google.com/search/docs/appearance/site-names)

#### Embedded video

`snippets/video.html` and `snippets/youtube.html` mark each rendered player
as a Schema.org `VideoObject` with its media or embed URL. A player also
gets JSON-LD when it has a `name`, an ISO 8601 `upload_date` and a valid
`thumbnail_url`. YouTube can supply its standard thumbnail if no
thumbnail URL is set. Use the video's actual publication timestamp with its
time zone when available. `description` and `duration` are optional.
Express the duration in ISO 8601, such as `PT3M`.

The object links to the page's graph and uses the player URL for embeds or
the media URL for `fileurl`. For Google video results, the video should be
the main content on a dedicated watch page.
[Google video guidance](https://developers.google.com/search/docs/appearance/structured-data/video)

#### Validate structured data

Run `npm run build` to build the site in `docs/`, and then
`npm run validate:structured-data`. Pass a
different build directory with `npm run validate:structured-data -- path`.
The check also runs in CI. It checks JSON syntax and tests each Schema.org
type and property's applicable types against a versioned vocabulary
download. The browser fixtures check the metadata the theme is expected to
emit, including the fields used for breadcrumbs and videos.

Use the [Schema Markup Validator](https://validator.schema.org/) for a
broader Schema.org review and the [Rich Results Test](https://search.google.com/test/rich-results)
to check Google's eligibility rules for a representative page.

### Header

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `header_type` | none | `base`, `post`, `image`, `hero` or `splash`. Without a supported value, `default` prints the title as a plain `<h1>`. | chulapa |
| `title` | | Header title. Accepts inline Markdown. | chulapa |
| `subtitle` | | Text below the title. Accepts inline Markdown. | chulapa |
| `header_image` | | Banner for `base` and `post`, centered image for `image`, background photo for `hero` and `splash`. | Renamed |
| `header_image_alt` | empty | Alternative text for `header_image`. An empty value marks the image as decorative. | Renamed |
| `project_links` | | Buttons with `label`, `url` and an optional `icon`. Shown in every header type. | chulapa |

### Article header options

| Key | Effect | Status |
| --- | --- | --- |
| `show_breadcrumb` | Shows the breadcrumb above the article. | chulapa |
| `breadcrumb_list` | Intermediate breadcrumb entries, each with `label` and `url`. Entries without a `url` are skipped. | chulapa |
| `show_date` | Shows `date` and, when set, `last_modified_at`, translated by page language. | chulapa |
| `show_sociallinks` | Shows the share links. | chulapa |
| `show_author` | Shows the author card beside the article. | chulapa |
| `author` | Page author with `name`, `url`, `location`, `avatar` and `links`. Each link has `url`, `label` and an optional `icon`. A link without `:` or `/` becomes a `mailto:` link. Overrides the site `author`. | chulapa |

### Tables of contents

| Key | Default | Effect | Status |
| --- | --- | --- | --- |
| `show_toc` | | Adds a table of contents at the start of the article. | chulapa |
| `show_sidetoc` | | Adds a side table of contents with section highlighting: a column to the right of the article from `lg`, and an "On this page" bottom drawer below. | chulapa |
| `h_min` | `2` | Highest heading level in both tables. | chulapa |
| `h_max` | `4` | Lowest heading level in both tables. | chulapa |

Kramdown's `{:toc}` marker also works in the content. Content headings get
permalinks without any setting.

### Article footer

| Key | Effect | Status |
| --- | --- | --- |
| `show_bottomnavs` | Links to the previous and next documents of the collection. | chulapa |
| `show_categories` | Shows `categories` as badges. | chulapa |
| `show_tags` | Shows `tags` as badges. | chulapa |
| `cloudcategory_url` | Category cloud page the category badges link to. Without it, they are not links. | chulapa |
| `cloudtag_url` | Tag cloud page the tag badges link to. Without it, they are not links. | chulapa |
| `show_related` | Shows up to six related documents as cards in a carousel. Each card shows the document's title and subtitle. Cards that all fit are centered; with a mouse, previous and next buttons show while some card does not fit. | Extended |
| `related_label` | HTML shown above the related documents, such as `<h2>Related</h2>`. | chulapa |
| `show_random` | Shows the same documents in a second carousel, in an order shuffled at build time. | Extended |
| `random_label` | HTML shown above the random documents. | chulapa |

A related document shares tags with the page. Each shared tag scores one
point and the same collection one more. Documents need 3 points.

### Citation

| Key | Effect | Status |
| --- | --- | --- |
| `citation` | `true` or a map adds "How to cite this post" after the article in `default`: a simplified English APA reference and a BibTeX entry with a copy button. `false` turns it off, also when front matter defaults set it. Other values are ignored. | chulapa |
| `google-scholar` | `true` adds Google Scholar's `citation_*` meta tags to a citable page in `default` or a layout built on it. | chulapa |

The map takes CSL-style fields: `type` (`post-weblog` by default for posts,
`webpage` otherwise, or `article-journal`), `id`, `author`, `title`,
`issued`, `container-title`, `volume`, `issue`, `page`, `url` and `doi`.
`citation.author` takes a name or list of names. A name is a string or a map
with `given`, `family`, `literal` and the CSL particles. If the citation
omits it, the theme uses the page's `author.name` and then the site's `author.name`.
`title`, `issued` and `url` fall back to the page title, date and address,
and `container-title` to the site title for web entries. Google Scholar also
reads `pdf-url`, `available-date`, `abstract`, `abstract-url`, `keyword`,
`language`, `isbn`, `issn`, `eissn`, `pmid`, `container-title-short`,
`collection-title`, `page-first` and `page-last`.

### Icons

`icon` values in `project_links`, `author.links` and `footer.links` take a
Bootstrap Icons class, such as `bi bi-github`. Set `fa_version: 6` or
`fa_version: 7` in `_config.yml` to also render Font Awesome Free classes
such as `fab fa-github` and `fa-solid fa-envelope`. Each major version uses
a fixed stylesheet release with an integrity check. When Font Awesome is
disabled, Font Awesome links show their label.

Set `fa_kit_code` to the quoted identifier of a hosted Font Awesome Kit to use its
Free, Pro or custom icons in the same links. The theme loads the Kit's
JavaScript embed and gives it precedence over `fa_version`. Choose the
Font Awesome version and included icons in the Kit settings.

Any other class, such as `icon-r-bloggers`, renders as
`<i class="icon-r-bloggers" aria-hidden="true">`, so a site can style its own
icons in its CSS.

### Callouts

Kramdown's callout classes keep working on any block, for example
`{: .callout-note}`. The other values are `callout-tip`, `callout-important`,
`callout-warning` and `callout-caution`.

### Image carousels

The `snippets/carousel.html` include advances every 5000 milliseconds by
default. Pass a positive `interval` in milliseconds to change the delay. Set
`interval=0` for manual navigation, and enable `controls` or `indicators` to
give readers buttons for changing slides.

## Retired chulapa options

When <span class="chulapa">chulapa2</span> drops a chulapa key or layout on purpose, list it here with
the reason and any replacement, and record the change in the
[migration guide](migrating-from-chulapa).

| Key | Reason | Replacement |
| --- | --- | --- |
| `fa5_kit_code` | Chulapa's deprecated name for a hosted Font Awesome Kit. | Move the Kit identifier to `fa_kit_code` and select Font Awesome 6 or later in the Kit settings. |
| `fa_v4_support` | Chulapa's opt-in compatibility stylesheet for Font Awesome 4. | Remove the key and update affected icon classes to Font Awesome 6 or 7, or use Bootstrap Icons. |
| `layout: cloudtag2`, `layout: cloudcategory2` | chulapa added them in v2.0.0 to work around a Jekyll `group_by` issue, fixed two days later in `cloudtag` and `cloudcategory`. chulapa kept them as deprecated aliases. | Use `layout: cloudtag` or `layout: cloudcategory`. Without the change, Jekyll warns and renders the page without any layout. |
| `layout: compress` | chulapa's `minimal` layout used it to minify the HTML. <span class="chulapa">chulapa2</span> emits readable HTML and drops minification. It was not documented as a public layout. | Use `layout: minimal` in a custom layout, or remove the line. Without the layout, Jekyll still renders the page. |
