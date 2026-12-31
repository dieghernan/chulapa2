---
title: SEO, feeds and structured data
subtitle: Metadata for search engines, social networks and feed readers
series:
  - id: reference
    order: 5
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

<span class="chulapa">chulapa2</span> writes the metadata in each page's
`<head>`: title, description, canonical link, sharing tags, feed links and a
JSON-LD graph. It works without settings and improves with the keys below.

## Page metadata

| Key | Effect |
| --- | --- |
| `seo_title` | Replaces the browser title without changing the visible heading. |
| `description` | Plain-text description. Without it, the home page uses the site `description`, and other pages their excerpt and then their subtitle. The home page falls back to the site `subtitle` last. |
| `canonical_url` | The page's preferred address, for republished content. An absolute HTTP(S) URL or a site path starting with `/`. Used in the canonical link, sharing tags, share links, citations and feeds. |

Other pages add the site `title` to their own title, and the home page title
adds its subtitle, or else the site `subtitle`.
[`title_separator`](configuration#site-identity) joins them. `seo_title`
replaces the whole browser title.

## Sharing metadata

Open Graph and X Card tags describe the page when it is shared.

| Key | Scope | Effect |
| --- | --- | --- |
| `social_title` | Page | Title for sharing, instead of the browser title. |
| `social_image` | Site or page | Sharing image, also the thumbnail in cards, lists and the search. Falls back to `header_image`, then the site's `social_image`, then the site author's avatar. |
| `social_image_alt`, `social_image_width`, `social_image_height`, `social_image_type` | Site or page | Describe the selected image. |
| `social_type` | Page | Open Graph type. Default `article` for posts and `website` otherwise. |
| `social_article_author`, `social_article_section` | Page | Article author URL and section. Default the author's URL and the first category. |
| `social_locale`, `social_locale_alternates` | Site or page | Locale and alternate locales in `language_TERRITORY` form, such as `es_ES`. An empty alternate list clears the site's. |
| `x_handle` | Site | The site's account on X, for `twitter:site`. |
| `author.x_handle` | Site or page | The author's account on X, for `twitter:creator`. |

The X Card is `summary_large_image` with an image and `summary` without one.

## Search engines

| Key | Effect |
| --- | --- |
| `robots` | Adds `<meta name="robots">`, such as `noindex`. `noindex` also keeps the page out of the site search, and `noindex` or `none` leaves out its JSON-LD. |
| `sitemap` | `false` keeps the page out of `sitemap.xml` and `sitemap.txt`. |

`robots: noindex` asks search engines not to list a page, but does not remove
it from the sitemaps. Set both keys, so the sitemaps do not offer a page that
you want to hide:

```yaml
robots: noindex
sitemap: false
```

The site publishes these files for search engines:

| Address | Written by | Contents |
| --- | --- | --- |
| `/sitemap.xml` | [jekyll-sitemap](configuration#plugins) | The address of each page. |
| `/sitemap.txt` | The theme, without a plugin | One absolute URL per line, using each page's `canonical_url`. |
| `/robots.txt` | [jekyll-sitemap](configuration#plugins) | One `Sitemap:` line with the address of `sitemap.xml`. |

For a republished copy with a canonical address elsewhere, set
`sitemap: false`.

To write your own `robots.txt`, create it in the root of your site. It
replaces the generated one, so include the `Sitemap:` line:

```text
User-agent: *
Disallow: /drafts/

Sitemap: https://example.com/sitemap.xml
```

To replace the theme's `sitemap.txt`, create `assets/sitemap.txt` with this
front matter, followed by your addresses. `layout: null` keeps a default
layout from wrapping the list in HTML:

```yaml
---
layout: null
permalink: /sitemap.txt
sitemap: false
---
```

Search engines read `robots.txt` only at the root of a domain. A project
site, such as `https://user.github.io/project/`, publishes it in a
subfolder, where they ignore it. Submit the sitemap's address in each search
engine's webmaster tools instead, such as
[Google Search Console](https://support.google.com/webmasters/answer/7451001).

## Feeds

The theme publishes the same entries in three formats, linked from every
page's `<head>`:

| Address | Format |
| --- | --- |
| `/atom.xml` | Atom, with reading times. |
| `/rss.xml` | RSS 2.0, with reading times, the excerpt and the full article. |
| `/feed.json` | JSON Feed 1.1, with the full article. |

`/subscribe/` shows the three links and the latest entries, for readers
who do not know which to choose. Link it from the
[navbar or footer](navbar-and-footer).

Feeds list posts and collection documents with `include_on_feed: true` and
a date, newest first. Add the key to every post with a front matter
default:

```yaml
defaults:
  - scope:
      path: ""
      type: posts
    values:
      include_on_feed: true
```

A collection document needs `output: true` in its collection and an
explicit `date`. Without one, it joins the feeds only with
`last_modified_at`, which becomes its feed date. Each entry names its
document's `author`, or the site author. The feed title is the site
`title`, followed in Atom and RSS by the site `subtitle`. The description in
RSS and JSON Feed is the site `description`, and the icon is
`navbar.brand.img`. The feeds take the site language. An entry whose
`lang` differs gives its own language in Atom and JSON Feed. RSS has no
field for it.

## Structured data

Each page has one Schema.org JSON-LD graph in `<head>`:

- Every page is a `WebPage`. The home page adds the `WebSite`.
- Posts add a `BlogPosting` with their author, dates, image, `tags` as
  `keywords` and `categories` as `articleSection`.
- The `archive`, `indexcategory`, `cloudtag` and `cloudcategory` layouts
  are a `CollectionPage` with an `ItemList` of the listed documents.
- A page in a [series](front-matter#series) adds a `CreativeWorkSeries` with
  its chapters, for series with at least two.
- A `BreadcrumbList` follows `breadcrumb_list`, or goes from the home page
  to the page. It is written even when the breadcrumb is hidden.

| Key | Scope | Effect |
| --- | --- | --- |
| `schema_image` | Page | Image URL, or list of URLs, for the post. Falls back to the sharing image. |
| `author` | Site or page | The post author. HTTP(S) profile `links` become `sameAs`. |
| `last_modified_at` | Page | The post's `dateModified`. `datePublished` is the post date. |
| `publisher` | Site | The publisher, with `name`, `url` and `logo`, or `image` for a person. Set `type: Person` for an individual; the default is `Organization`. Without it, the site author and home page stand in. |

Each entity has a stable `@id`: the canonical URL for the page, plus a
fragment for its parts, such as `#article`, `#breadcrumb` and
`#primaryimage`. Site-wide entities hang off the home URL: `#website`,
`#publisher` and `#author`. A page author's `#author` hangs off their
`url`, or off the page's canonical URL when they have none.

### Videos

[Video players](includes#video-and-audio) are marked as a `VideoObject`.
They also get JSON-LD with a `name`, an ISO 8601 `upload_date` and a
`thumbnail_url`. YouTube supplies its thumbnail when none is set.
`description` and `duration`, such as `PT3M`, are optional.

See the [YouTube demo](../demo/13-video-and-audio#video) for a complete example.

### Check the graph

Use the [Schema Markup Validator](https://validator.schema.org/) for the
whole graph, and Google's [Rich Results Test](https://search.google.com/test/rich-results)
for the results Google supports. Google's
[site names](https://developers.google.com/search/docs/appearance/site-names)
apply to domains and subdomains, not to a path such as `/my-blog/`.

## Microformats

Pages carry [Microformats2](https://microformats.org/wiki/microformats2)
classes for IndieWeb readers. A `default` or `landingpage` page is an
`h-entry`, with its title, address, content, dates, photo and author. The
listing layouts, including each page of the [blog](includes#paginated-blog-index),
are an `h-feed` of `h-entry` items, each with its own
author. Author cards are `h-card`s. The page's photo carries its
`social_image_alt`, so services that read Microformats can describe it.

The home page links `author.url` and `author.links` with `rel="me"`. To
receive Webmentions, add your endpoint's `<link>` to
`_includes/custom/custom_head.html`. A custom list layout can set
`chulapa_microformats_feed: true` to become an `h-feed`.
