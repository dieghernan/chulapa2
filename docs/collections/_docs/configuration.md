---
title: Configuration
subtitle: Every <code>_config.yml</code> setting
series:
  - id: reference
    order: 1
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

This page lists the site settings that <span class="chulapa">chulapa2</span>
reads from `_config.yml`. Restart `jekyll serve` after changing them. Page
settings are in [Front matter and layouts](front-matter), colors and fonts
in [Theming and skins](theming), and metadata in
[SEO, feeds and structured data](seo-and-feeds).

## Site identity

| Key | Default | Effect |
| --- | --- | --- |
| `title` | | Plain-text site name for the browser tab, metadata, breadcrumb and the navbar brand fallback. |
| `description` | | Metadata description of the home page and the feeds. |
| `title_separator` | `·` | Joins the page title and `title`, or the home page's title and subtitle, in the browser tab and sharing title. |
| `subtitle` | | Short tagline. The home page's browser title adds it when the page has no subtitle. The Atom and RSS feeds add it to their title, and RSS uses it as its description when `description` is unset. |
| `url` and `baseurl` | | Public origin, such as `https://ana.github.io`, and path, such as `/blog`. Layouts build asset and link URLs from both. |
| `lang` | `en-US` | Site language for `<html lang>`, the feeds, the [interface strings](#interface-language) and translated dates. |
| `author` | | Site author: `name`, `url`, `location`, `avatar`, `x_handle` and `links`, as for a [page author](front-matter#article-header). Used when a page sets no author. |
| `x_handle` | | The site's account on X, with or without `@`, for the X Card and the "Share on X" link. |
| `social_image` | | Default sharing image. See [sharing metadata](seo-and-feeds#sharing-metadata). |
| `date_format` | `%Y-%m-%d` | Format of the dates in article headers, index cards, recommendations, document lists, clouds and the subscribe page, with [strftime codes](https://docs.ruby-lang.org/en/3.4/strftime_formatting_rdoc.html). `%d %b %Y` gives `24 Oct 2026`. Day and month names follow the page language. The archive keeps the weekday and day under each month. |
| `words_per_minute` | `200` | Reading speed for the reading times in the tag and category clouds and the feeds. |
| `publisher` | | Publisher for structured data. See [structured data](seo-and-feeds#structured-data). |

Without `author.name`, the footer shows `title`. With
[jekyll-github-metadata](#plugins), the author card and footer use the
repository owner's name instead.

## Plugins

<span class="chulapa">chulapa2</span> works with these optional Jekyll plugins.
List those you use under `plugins`, and in the `Gemfile`:

| Plugin | Enables |
| --- | --- |
| [jekyll-paginate](https://jekyllrb.com/docs/pagination/) | One blog index with `paginate`. |
| [jekyll-paginate-v2](#multiple-blog-indexes) | Separate indexes for categories or collections. Use only one pagination plugin per site. |
| [jekyll-sitemap](https://github.com/jekyll/jekyll-sitemap) | `sitemap.xml`, which the 404 page reads to suggest the closest page, and a `robots.txt` that points to it. See [search engines](seo-and-feeds#search-engines). |
| [jekyll-github-metadata](https://github.com/jekyll/github-metadata) | Fallbacks from the GitHub repository when a setting is missing: the owner's name, profile and avatar for the author, footer, sharing image and publisher; the repository name for the feed title; and the repository description for the RSS description. |

## Blog pagination

Use `jekyll-paginate` for one blog index. For filtered lists or more than
one index, see [Multiple blog indexes](#multiple-blog-indexes).

| Key | Default | Effect |
| --- | --- | --- |
| `paginate` | | Maximum number of posts per page. |
| `paginate_path` | `/page:num` | Path of the later pages, such as `/blog/page:num/`. |
| `paginator_maxnum` | `3` | Maximum number of visible page numbers, excluding arrows. Values below 2 count as 2. |

We recommend setting `paginator_maxnum` between 3 and 7. Larger values
can make the navigation wider than the space available.

Below Bootstrap's `md` breakpoint (768 px), the navigation shows up to
three numbers, or two if you set `paginator_maxnum: 2`. From `md` up,
the configured limit applies at every width. For example, with
`paginator_maxnum: 7` and ten pages, readers see three numbers at 767 px
and seven at 768 px.

Add `gem "jekyll-paginate"` to your `Gemfile`, run `bundle install` and
add `jekyll-paginate` to the `plugins` list in `_config.yml`.

The plugin selects one `index.html` with front matter per site. It looks
in the directory for `paginate_path` and then in its parent directories.
For example, with `/blog/page:num/`, it prefers `blog/index.html` over
the home page. If `blog/index.html` is missing, it can paginate the home
page instead. A Markdown file such as `blog/index.md` does not qualify.

Set `layout: blog` and omit `permalink` in the index's front matter.
Without the plugin or a matching index, the layout cannot list posts.
For five posts per page, set
`paginate: 5` in `_config.yml` and choose the path that matches your index:

| Blog index | `paginate_path` | Second page |
| --- | --- | --- |
| `index.html` | `/page:num/` | `/page2/` |
| `blog/index.html` | `/blog/page:num/` | `/blog/page2/` |

The plugin paginates posts only and skips posts with `hidden: true`.
See [Paginated blog index](includes#paginated-blog-index) for a complete example.

### Multiple blog indexes

Use [jekyll-paginate-v2](https://github.com/sverrirs/jekyll-paginate-v2/blob/master/README-GENERATOR.md)
to give each index its own set of posts or documents. The same `blog`
layout and [navigation include](includes#custom-blog-navigation) work with both plugins.

1. Replace `jekyll-paginate` with `jekyll-paginate-v2` in your `Gemfile`
   and the `plugins` list in `_config.yml`. Run `bundle install`.
2. Remove `paginate`, `paginate_path` and `paginator_maxnum` from
   `_config.yml`. The plugin rejects the old `paginate` setting.
3. Add this block to `_config.yml` to show the newest posts first:

```yaml
pagination:
  enabled: true
  per_page: 5
  permalink: /page:num/
  sort_reverse: true
  trail:
    before: 3
    after: 3
```

Enable pagination in each index's front matter. For example, save this
as `guides/index.html` to list posts in the `guides` category:

```yaml
---
layout: blog
title: Guides
pagination:
  enabled: true
  category: guides
---
```

With six matching posts, the sixth appears at `/guides/page2/`. For a
second index at `/blog/`, copy the example to `blog/index.html`, change
the title and remove `category: guides` to list all posts. To list a
collection instead, replace `category: guides` with `collection: projects`
for a collection named `projects`.

The plugin's `trail` supplies the numbered links. The example shows up to
seven numbers, including the current page. Below 768 px the theme shows
up to three. Omit `trail` for arrows only.

## Series

Reading series group pages in order. Each key under `series` is a series ID.

| Key | Default | Effect |
| --- | --- | --- |
| `series.<id>.label` | | Visible name, with Markdown and HTML. A label without text hides the series. |
| `series.<id>.part_label` | `Part` | Counter prefix, as in "Part 2 of 4". Defaults to the [interface language](#interface-language). |
| `series.<id>.index_label` | `Series index` | Label of the collapsed index. Defaults to the interface language. |

```yaml
series:
  madrid:
    label: Walking Madrid
    part_label: Walk
```

Pages join a series [in their front matter](front-matter#series). A series
shows once it has two members.

## Search

| Key | Default | Effect |
| --- | --- | --- |
| `search.provider` | | `minisearch` (recommended), `fusejs` or `algolia` turns the search on. |
| `search.label` | `Search` | Name of the navbar icon and placeholder of the search box. |
| `search.landing_page` | `/search` | Path of the search page. Create it with `layout: search`. |
| `search.maxwords` | `30` | Words of each page's text in the local index. Titles, subtitles, excerpts, tags and categories are always indexed. |
| `search.show_attrib` | `true` | `false` hides the search provider attribution. |
| `search.algolia_logo` | `true` | `false` hides Algolia's logo. Check your plan's attribution requirements first. |
| `algolia.application_id`, `algolia.index_name`, `algolia.search_only_api_key` | | The Algolia index that `provider: algolia` queries. |

MiniSearch and Fuse.js search an index that the theme builds at
`assets/search.json`. They require every word, match the word being typed as
a prefix or allow typos, and ignore accents. The default search box loads
up to four suggestions from `assets/search-suggestions.json`. A query of
two or more characters loads the full index and the library from jsDelivr.
Fuse.js loads from a `blob:` URL, so a site
with a strict Content Security Policy adds `blob:` to `script-src`.

Algolia queries an index that you build and publish yourself. For an index
with one record per section, set `attributeForDistinct: url` and
`distinct: true` under `algolia.settings` to show only the best section of
each page. Result thumbnails need the page's image keys in the records,
including [`image_small`](front-matter#header) if you use it. Algolia
searches are left out of Algolia Analytics.

A page without a title, or with `include_on_search: false` or `robots:
noindex`, stays out of the local index. To add a search box to a page, see
[`search/local.html`](includes#search-box). The
[search guide](search) sets it up step by step.

## Navbar

| Key | Default | Effect |
| --- | --- | --- |
| `navbar.brand.title` | `title`, escaped | Brand text in the navbar, the mobile drawer and the breadcrumb's first link. Accepts inline HTML. |
| `navbar.brand.img` | | Logo shown before the brand text, at 30 × 30 pixels. Also the feeds' icon. |
| `navbar.brand.url` | `/` | Brand link. |
| `navbar.style` | `classic` | `classic`: the top navbar. `fab`: a floating button that opens the navigation at every width. `dual`: the top navbar from `navbar.expand` up and the floating button below. |
| `navbar.expand` | `md` | `sm`, `md`, `lg`, `xl`, `always` or `never`: the width from which the links show in the bar instead of a drawer. |
| `navbar.nav` | | Menu items, each with `title` and `url`, or `title` and a `child` list of `title` and `url` for a submenu. |

The search and color mode buttons stay out of the drawer, so they show at
every width. When the expanded navbar runs out of room, its last items move
into a "More" menu. The current page's item stays in the bar.

A page that is not in the menu marks the closest item above it by address:
`/docs/install` marks an item with `url: /docs`.

## Footer

| Key | Default | Effect |
| --- | --- | --- |
| `footer.links` | | Links with `label`, `url` and an optional [`icon`](#icons). Links without a `label` or `url` are skipped. A `url` with `@` and no `:` or `/` becomes a `mailto:` link. |
| `footer.copyright` | © year and author | Copyright line. Accepts inline HTML. |

## Appearance

| Key | Effect |
| --- | --- |
| `chulapa-skin` | Main appearance: `skin`, `autothemer`, `highlight`, `vars`, `use-dual-mode` and `initial-mode`. |
| `chulapa-skin-dark` | Alternate appearance, with the same keys except `use-dual-mode` and `initial-mode`. |
| `google_fonts` | List of Google Fonts stylesheets, each with a `url` starting with `https://fonts.googleapis.com/`. |

[Theming and skins](theming#skin-settings) describes each key and the
tokens accepted in `vars`.

## Icons

`icon` values in `project_links`, `author.links` and `footer.links` take a
[Bootstrap Icons](https://icons.getbootstrap.com/) class, such as
`bi bi-github`.

| Key | Effect |
| --- | --- |
| `fa_version` | `6` or `7` also loads Font Awesome Free, for classes such as `fab fa-github` and `fa-solid fa-envelope`. Each version uses a fixed release with an integrity check. |
| `fa_kit_code` | Quoted identifier of a hosted Font Awesome Kit, for Free, Pro or custom icons. Takes precedence over `fa_version`. The Kit settings choose the version and icons. |

Without Font Awesome, links with Font Awesome classes show their label.
Any other class, such as `icon-r-bloggers`, renders as
`<i class="icon-r-bloggers" aria-hidden="true">`, for icons styled in the
site's own CSS.

## Analytics

| Key | Effect |
| --- | --- |
| `gtag_id` | Google Analytics 4 measurement ID, such as `G-XXXXXXXXXX`. Also loads in local previews. |
| `goatcounter` | Complete GoatCounter counting endpoint, such as `https://example.goatcounter.com/count`. Loads only in Jekyll's production environment. |

Each setting enables its own tracker, and both can be used together.

## Comments

| Key | Effect |
| --- | --- |
| `comments.provider` | `giscus`, `disqus`, `disfora` or `custom`. Pages show comments with `show_comments: true`. |
| `comments.disqus_shortname` | The shortname from your Disqus embed hostname. |
| `comments.giscus_include` | The include with the Giscus embed, relative to `_includes`. Default `custom/giscus.html`. |

### Giscus appearance

Giscus reads its settings from the embed that the
[Giscus generator](https://giscus.app/) writes. Put that script in
`_includes/custom/giscus.html`, or in the include named by
`comments.giscus_include`. To match the site's colors and fonts,
replace only its `data-theme` attribute:

```liquid
data-theme="{{ '/assets/css/giscus-theme.css' | absolute_url }}"
```

Jekyll builds this stylesheet from the skin settings. The theme switches
Giscus between its light and dark versions with the site's color mode. The
[Giscus iframe requests the stylesheet](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md#data-theme)
across origins, so serve the site over HTTPS with CORS enabled, as GitHub
Pages does.

### Disqus appearance

Disqus receives the page's absolute URL and its Jekyll document ID. It
chooses its light or dark scheme from the site's colors when the widget
loads.

### Disfora options

Set these options under `comments.disfora` in `_config.yml`.

| Key | Effect |
| --- | --- |
| `verification_token` | Public token for the verification meta tag on the site's homepage. Leave blank for an already verified site or another verification method. |
| `ratings` | Add star ratings above comments. Default `false`. A page can set `disfora_ratings: true` or `false` to override it. |
| `floating_button` | Show the floating sign-in and account button. Default `false`. The comment box offers its own sign-in prompt. |
| `floating_button_position` | `bottom-right` (default) or `bottom-left`. Applies when the floating button is on. |
| `lang` | Optional widget language code, such as `es`. By default Disfora reads the page's `lang` attribute. |
| `theme_styles` | Style the widget with the skin's colors, fonts and corners in both color modes. Default `true`. Set `false` to keep the styles from your Disfora dashboard. |

Disfora uses the page's absolute permalink, including the site's
`baseurl`, to identify the thread. To keep a thread when a permalink
changes, set `disfora_page_url` in the page front matter to its previous
absolute URL. A site-relative path starting with `/` also works. This
setting is independent of the page's SEO canonical URL.

### Custom comments

With `comments.provider: custom`, the theme renders the site-owned
`_includes/custom/comments.html` where comments normally appear. An empty
include leaves the section absent. See the
[custom provider example](comments-and-analytics#add-a-custom-comment-provider).

## Interface language

The text the theme adds to pages, such as "Skip to content", button labels,
search messages, callout titles and day and month names, follows the page
language: `lang` in the front matter, else `lang` here. The theme reads it
from a dictionary per language in `_data/locales/`, chosen by the first part
of the language tag, so `es-ES` uses `es.yml`. It ships English (`en`),
Spanish (`es`), French (`fr`), German (`de`) and Italian (`it`). Other
languages show the English text.

To change a string or add a language, create the dictionary with the same
name in your site's `_data/locales/` folder. Jekyll merges it key by key over
the theme's, so it only needs the keys you change. A key the dictionary
leaves out falls back to English.

```yaml
# _data/locales/en.yml
skip_to_content: Jump to the article
search:
  none: Nothing matches “%query%”
```

Words between percent signs, such as `%query%`, are replaced with values.
Day and month names, under `date`, need all seven days, Monday first, and
all twelve months; otherwise dates stay in English.
The theme's
[`en.yml`](https://github.com/dieghernan/chulapa2/blob/main/_data/locales/en.yml)
lists every key and placeholder.

## Custom files

Add these files to extend every page. They need no configuration.

| File | Content | Output |
| --- | --- | --- |
| `_includes/custom/custom_head_before_css.html` | HTML | Inside `<head>`, before the stylesheets. |
| `_includes/custom/custom_head.html` | HTML | At the end of `<head>`, after the stylesheets. |
| `_includes/custom/custom_bottomscripts.html` | HTML | At the end of `<body>`, after the theme scripts. |
| `_includes/custom/custom_article_footer.html` | HTML with Liquid | On `default` and the layouts built on it, after the article content and citation, before the footer components. |
| `assets/css/custom.scss` | Sass or plain CSS, after empty front matter | Loaded after the theme stylesheet, `main.css`. Sass compiles with Dart Sass. |

## Stylesheet output

Dart Sass writes the theme stylesheets, `main.css` and the Giscus themes,
with Jekyll's `sass` options. The default `style: expanded` keeps them
readable, with comments that name the skin and code highlighting in use.
Set `style: compressed` for smaller files. Jekyll also writes a source map
for each one unless you set `sourcemap: never`.

```yaml
sass:
  style: compressed
  sourcemap: never
```

## Markdown

Jekyll's default Kramdown settings work with the theme. The template only
sets the link back from each footnote to an up arrow:

```yaml
kramdown:
  footnote_backlink: "&uarr;"
```

Keep Kramdown as the Markdown processor, with GitHub-flavored input. Heading
permalinks, tables of contents, footnotes, attribute lists such as
`{: .caption}` and fenced code blocks depend on its HTML. The theme already
adds a permalink to every content heading.

A few Kramdown and Liquid options change what the theme reads:

- `header_links`: adds a second link to each heading and changes the
  heading's accessible name. Leave it off.
- `auto_ids: false`: headings lose their `id`, so they get no permalink and
  pages show no table of contents.
- `parse_block_html: true`: turns the theme's indented snippet markup into code
  blocks. To use Markdown inside one HTML block, give it `markdown="1"`
  instead.
- `input: kramdown`: drops fenced code blocks, so code and Mermaid diagrams show
  as plain text.
- `math_engine`: keep the default, `mathjax`. With `nil`, MathJax no longer
  reads inline math.
- `liquid.strict_variables: true`: stops the build, since the theme's includes
  read optional settings.

Other options, such as `auto_id_prefix`, `header_offset`, footnote settings,
`hard_wrap` and `syntax_highlighter_opts`, work with the theme. An empty
`excerpt_separator` leaves posts without an excerpt, so give them an
`excerpt` in their front matter for cards, feeds and link previews.
The theme writes its own metadata and feeds, so jekyll-seo-tag and jekyll-feed
are not needed.
