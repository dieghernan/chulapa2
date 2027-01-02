---
title: Front matter and layouts
subtitle: Every layout and page setting
series:
  - id: reference
    order: 2
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

Set these keys in the front matter of a page, post or collection document.
To apply them to many pages at once, use Jekyll's
[front matter defaults](https://jekyllrb.com/docs/configuration/front-matter-defaults/)
in `_config.yml`. Sharing and search engine keys are in
[SEO, feeds and structured data](seo-and-feeds).

## Layouts

| Layout | Renders |
| --- | --- |
| `default` | The navbar, the [header](#header), the article with its options, and the footer. Use it for posts and pages. |
| `landingpage` | `default` on the hero's colors, from the header to the footer. For a home or product page. |
| `minimal` | Only the navbar, the content and the footer. For pages that lay out their own content, such as a 404 page or a [full-page app](#full-page-apps). |
| `blog` | The [paginated blog index](includes#paginated-blog-index) with a card for each post. Requires a [pagination plugin](configuration#blog-pagination). |
| `archive` | `default` followed by every document by year, newest first. |
| `indexcategory` | `default` followed by the documents as cards. |
| `cloudtag`, `cloudcategory` | `default` followed by a tag or category cloud and each term's documents. |
| `search` | `default` followed by the search box and every result. |

Give every page a layout with a front matter default, as
[Install the theme](install) shows.

Compare the [default page](../demo/01-plain-page),
[landing page](../demo/05-landing-page) and
[minimal layout](../demo/08-minimal-layout) demos.

### Full-page apps

A map, a viewer or another tool can take the whole screen below the navbar.
Set `fill_viewport: true` on a `minimal` page. The page then fits the screen
height, also on phones whose browser bars come and go. The navbar keeps its
height and the content fills the rest.

```yaml
---
layout: minimal
title: Map
fill_viewport: true
show_footer: false
---
```

When the page writes its own `<main>`, give it Bootstrap's `flex-fill` and
`min-h-0` classes so it fills the space and can shrink to it:

```html
<main class="flex-fill min-h-0">
  <div id="map" class="h-100"></div>
</main>
```

A page without its own `<main>` gets one with these classes. With the
footer on, the footer stays at the bottom of the screen. See the
[full-page app demo](../demo/15-full-page-app).

### Navbar and footer

Every layout shows the navbar and the site footer unless the page turns
them off.

| Key | Effect |
| --- | --- |
| `show_navbar` | `false` removes the navbar, with its search and color mode controls. |
| `show_footer` | `false` removes the site footer. The theme's scripts still load. |

With `layout: minimal` and both keys set to `false`, the page shows only its
own content, while the page head, metadata and scripts stay:

```yaml
---
layout: minimal
title: Standalone chart
show_navbar: false
show_footer: false
---
```

To turn them off for a whole folder or collection, set the keys in a
[front matter default](https://jekyllrb.com/docs/configuration/front-matter-defaults/)
in `_config.yml`.

### Listing layouts

Use `layout: blog` on an index configured for
[blog pagination](configuration#blog-pagination). The layout inherits
the header and article options from `default`. The page body appears
above the cards on every page of the blog.

`archive`, `indexcategory`, `cloudtag` and `cloudcategory` list the
documents of every collection, including posts. When a list spans several
collections, each entry shows its collection.

| Key | Layouts | Effect |
| --- | --- | --- |
| `include_collection` | All four | Comma-separated collection names, such as `posts, projects`, to list only those. |
| `include_undated` | `archive` | `true` also lists documents without a date, in an "Undated" group at the end. |
| `index_sort` | `indexcategory` | Field to sort the cards by. Default `name`. |
| `index_sort_asc` | `indexcategory` | `true` sorts in ascending order. Default descending. |
| `index_items` | `indexcategory` | Most cards in each category. Default 10. |

The archive starts with a `#years` index linking to an anchor for each year.

## Header

| Key | Default | Effect |
| --- | --- | --- |
| `header_type` | none | `base`, `post`, `image`, `hero` or `splash`. Without one, `default` shows the title as a plain heading. |
| `title` | | Header title, also shown in the breadcrumb, lists and series indexes. Accepts inline Markdown and HTML. The browser tab, metadata, feeds and citation use its plain text. On the home page, the header falls back to the site's `title`. |
| `subtitle` | | Text below the title. Accepts inline Markdown. On a home page without `title`, it falls back to the site's `description`. |
| `excerpt` | first paragraph | Summary for blog cards, the subscription page, the feeds and, without a [`description`](seo-and-feeds#page-metadata), the page description. A written excerpt accepts inline Markdown and HTML and shows whole. The first paragraph shows as plain text, cut to 50 words on cards and 32 on the subscription page. |
| `header_image` | | Banner for `base` and `post`, centered image for `image`, background photo for `hero` and `splash`. |
| `header_image_alt` | empty | Alternative text for `header_image`. Empty marks the image as decorative. |
| `header_image_width`, `header_image_height` | | Original width and height in pixels. Set both to [reserve space](optimize-images#reserve-space-for-a-header-image) for an `image` header while it loads. |
| `image_small` | | Lighter copy of the page's image: its `social_image`, or else its `header_image`. Cards, lists and the search show it instead of the original, and so does the header on screens narrower than 576px when both are the same image. Sharing metadata and feeds keep the original. See [Optimize your images](optimize-images#add-a-lighter-copy-of-a-header-or-cover). |
| `project_links` | | Buttons with `label`, `url` and an optional [`icon`](configuration#icons). The `label` accepts inline HTML, such as `<span class='chulapa'>`. |
| `show_header` | | `false` hides the header in `default`. `true` adds it to `minimal`. |

For `hero` and `splash`, choose a photo with a calm area behind the title. The
text is white over a dark overlay, so a busy or very light photo, such as a map,
makes it harder to read.

See the [banner](../demo/02-page-with-image), [post header](../demo/03-post-header),
[hero with project links](../demo/04-hero-project) and
[centered image](../demo/09-image-header) demos.

## Article header

| Key | Effect |
| --- | --- |
| `show_breadcrumb` | Shows the breadcrumb above the article. |
| `breadcrumb_list` | Steps between the home page and this page, each with `label` and `url`. Entries without a `url` are skipped. |
| `show_date` | Shows `date` and, when set, `last_modified_at`, in the site's [`date_format`](configuration#site-identity). |
| `last_modified_at` | Date of the last update. The article header shows it under the publication date. Lists, index cards, tag pages and recommendations show the publication date followed by an update icon. |
| `show_sociallinks` | Shows links to share the page. |
| `show_author` | Shows the author card beside the article. |
| `author` | Page author, overriding the site `author`. |

`author` takes these keys:

| Key | Effect |
| --- | --- |
| `name` | Author's name. |
| `url` | Profile page, linked from the name. |
| `avatar` | Square photo. |
| `location` | Place shown under the name. |
| `x_handle` | Account on X for the X Card, with or without `@`. |
| `links` | List of profile links, each with `url`, `label` and an optional `icon`. A `url` without `:` or `/` becomes a `mailto:` link. |

An `author` without a `name` keeps the site author. Only its `location` and
`x_handle` replace the site author's, for a post written somewhere else.

Compare the [guest author card](../demo/06-guest-author) and the
[card with only a name and links](../demo/07-guest-author-without-avatar).

## Tables of contents

| Key | Default | Effect |
| --- | --- | --- |
| `show_toc` | | Adds a table of contents at the start of the article. |
| `show_sidetoc` | | Adds a side table of contents that marks the current section: a column to the right of the article from the `lg` width, and an "On this page" drawer below it. |
| `h_min` | `2` | Highest heading level in both tables. |
| `h_max` | `4` | Lowest heading level in both tables. |

Kramdown's `{:toc}` marker also works in the content. Add `{: .no_toc}`
after a heading to leave it out. Every content heading gets a permalink.

## Series

Add a page to a [series](configuration#series) with its ID and its place:

```yaml
series:
  - id: madrid
    order: 2
```

`order` is an integer, unique in the series. A page can join several
series. To show the series panel, add
[`snippets/series-chapters.html`](includes#series-navigation) to the
content, usually at its start. The page joins the series in the structured
data with or without the panel.

## Article footer

| Key | Effect |
| --- | --- |
| `show_bottomnavs` | Links to the previous and next documents of the collection. |
| `show_categories` | Shows `categories` as badges. |
| `show_tags` | Shows `tags` as badges. |
| `cloudcategory_url` | Category cloud page the category badges link to. Without it, they are not links. |
| `cloudtag_url` | Tag cloud page the tag badges link to. Without it, they are not links. |
| `show_related` | Shows up to six related documents as a carousel of cards, each with the title, the subtitle or a short excerpt, and the month and year of a dated document. |
| `related_label` | HTML above the related documents, such as `<h2>Related</h2>`. |
| `show_random` | Shows the same documents in a second carousel, in an order shuffled at build time. |
| `random_label` | HTML above the random documents. |
| `show_comments` | Shows the [comments](configuration#comments) of the site's provider. |
| `disfora_ratings` | With Disfora enabled, overrides the site's [star ratings setting](configuration#disfora-options) for this page. |
| `disfora_page_url` | With Disfora enabled, overrides the [thread URL](configuration#disfora-options) for this page. |

A related document shares tags with the page. Each shared tag scores one
point and the same collection one more. Documents need 3 points.

The [related and random posts demo](../demo/10-related-and-random) shows both
carousels and their front matter.

## Citation

| Key | Effect |
| --- | --- |
| `citation` | `true` or a map adds "How to cite this post" after the article: an APA reference and a BibTeX entry with a copy button. `false` turns it off, also when a front matter default sets it. |
| `google-scholar` | `true` adds Google Scholar's `citation_*` meta tags to a citable page. |

The map takes CSL fields: `type` (`post-weblog` by default for posts,
`webpage` otherwise, or `article-journal`), `id`, `author`, `title`,
`issued`, `container-title`, `volume`, `issue`, `page`, `version`, `genre`,
`url` and `doi`. `version` and `genre` follow the title, as in
"(Version 1.0.0) [Data set]".
`author` takes a name or a list of names. A name is a string or a map with
`given`, `family`, `literal` and the CSL particles.

```yaml
citation:
  type: article-journal
  author:
    - family: García
      given: Ana
  container-title: Journal of Walks
  volume: 4
  doi: 10.1234/walks.2026.4
```

Without them, `author` comes from the page's or the site's `author.name`,
`title`, `issued` and `url` from the page, and `container-title` from the
site title. `language` defaults to the page language when it is not
English, and goes to Google Scholar as written, such as `es-ES`. The
reference stays in English, with the title marked in that language. Google Scholar also
reads `pdf-url`, `available-date`, `abstract`, `abstract-url`, `keyword`,
`isbn`, `issn`, `eissn`, `pmid`, `container-title-short`,
`collection-title`, `page-first` and `page-last`.

The [citation demo](../demo/14-citation) shows the rendered citation and
BibTeX entry.

## Math and diagrams

| Key | Effect |
| --- | --- |
| `mathjax` | `true` loads [MathJax](https://www.mathjax.org/) and renders formulas between `$$`. |
| `mermaid` | `true` renders fenced `mermaid` blocks as [Mermaid](https://mermaid.js.org/) diagrams, in the skin's colors and the active color mode. |

Both load only on pages that set them. A diagram whose script fails shows
its source. [Add rich content](rich-content#diagrams) has examples.

Formulas written in [MathML](rich-content#mathml-without-a-script) need no
setting.

## Language and indexing

| Key | Effect |
| --- | --- |
| `lang` | Language tag, such as `es-ES`, overriding the site language for the page. It sets `<html lang>`, the [interface language](configuration#interface-language), dates, sharing and structured data metadata, the [citation](#citation) language and the page's entry in the Atom and JSON feeds. |
| `include_on_search` | `false` keeps the page out of the site search. |
| `include_on_feed` | `true` adds a dated document to the [feeds](seo-and-feeds#feeds). |
| `sitemap` | `false` keeps the page out of the sitemaps. |
| `robots` | Directive for search engines, such as `noindex`. See [SEO](seo-and-feeds#search-engines). |

## Custom layouts

A layout of your own can build on the theme's. Set `layout: default` in its
front matter to keep the header and article options, or `layout: minimal`
for the navbar and footer only.

| Layout key | Effect |
| --- | --- |
| `header_in_content` | `true` in a layout built on `minimal` that renders its own header, so `minimal` does not add a second one when a page sets `show_header: true`. |
| `chulapa_microformats_feed` | `true` marks a list layout as a Microformats2 `h-feed`. See [Microformats](seo-and-feeds#microformats). |
