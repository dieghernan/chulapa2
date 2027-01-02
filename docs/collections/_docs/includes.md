---
title: Public includes
subtitle: Liquid includes for galleries, video, series, lists and search
series:
  - id: reference
    order: 4
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

Add these includes to Markdown or HTML pages with
`{% include path parameter=value %}`. Their names and parameters are a
stable interface: other files in `_includes` are internal and can change
between releases. To add HTML to every page, use the
[custom files](configuration#custom-files) instead. The
[components page](../sink) shows each include rendered.

## Galleries

```liquid
{% include snippets/masonry.html internal="gallery" %}
{% include snippets/carousel.html internal="gallery" label="Retiro park" controls=true indicators=true %}
```

`snippets/masonry.html` shows images in columns. `snippets/carousel.html`
shows one at a time, with a pause button. Both take:

| Parameter | Default | Effect |
| --- | --- | --- |
| `internal` | | The site's images whose `image_col` front matter default has this value. See [Add rich content](rich-content#image-galleries-and-carousels). |
| `external` | | Comma-separated image URLs, used instead of `internal`. |
| `image_alts` | | Map of alternative texts keyed by image path or URL, such as `page.gallery_alts`. An empty value marks the image as decorative. PhotoSwipe shows the text as a caption. |
| `image_previews` | | Map of lighter images to show in the page, keyed like `image_alts`. PhotoSwipe still opens the original. Images left out show the original. |
| `index_sort` | `modified_time` | Field to sort `internal` images by, such as `basename`. |
| `index_sort_asc` | `false` | `true` sorts in ascending order. |
| `random` | `false` | `true` shuffles the images when the site is built. |
| `index_items` | `100` | Most images. |
| `photoswipe` | `false` | `true` opens the images full screen in [PhotoSwipe](https://photoswipe.com/), loaded from jsDelivr on first use. |

For a masonry gallery with previews of the same proportions, pass both
`preview_width` and `preview_height` in pixels. The browser reserves space
before the images load. Omit both for mixed proportions.

```liquid
{% include snippets/masonry.html internal="gallery" preview_width=800 preview_height=800 %}
```

`snippets/carousel.html` also takes:

| Parameter | Default | Effect |
| --- | --- | --- |
| `label` | | Accessible name. Give each carousel on a page its own. |
| `interval` | `5000` | Milliseconds between slides. `0` changes slides only by hand. |
| `controls` | `false` | `true` adds previous and next buttons. |
| `indicators` | `false` | `true` adds a button for each image. |

The [gallery demos](../demo/12-image-galleries) show folders, external URLs
and PhotoSwipe.

## Video and audio

```liquid
{% include snippets/video.html provider="youtube" id="1hXYuWTWVww" name="Menorca, Isla Bonita" %}
{% include snippets/video.html fileurl="/assets/video/walk.mp4" name="A walk in Retiro" %}
{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" type="track" title="Belief by John Mayer on Spotify" %}
```

`snippets/video.html` embeds a responsive player. YouTube shows a preview
and loads the player on activation. Other iframe players load lazily.

| Parameter | Effect |
| --- | --- |
| `provider` and `id` | `youtube`, `vimeo`, `dailymotion`, `google-drive` or `bilibili`, and the video's ID on it. |
| `fileurl` | A video file to play instead, such as an `.mp4`. Takes precedence over `provider`. |
| `name` | The video's title, for screen readers and structured data. |
| `nolazy` | For YouTube, boolean `true` includes the iframe in the initial HTML. The browser can still defer it through `loading="lazy"`. |
| `video_res` | YouTube preview resolution, such as `maxresdefault`. The default is `hqdefault`. An explicit `thumbnail_url` takes precedence. |
| `thumbnail_url`, `upload_date`, `description`, `duration` | [Structured data](seo-and-feeds#videos) for the video. YouTube also uses `thumbnail_url` for the preview. |

`snippets/youtube.html` takes `id`, `name`, `video_res` and the structured
data parameters. It always loads the player on activation.

`snippets/spotify.html` embeds a Spotify player. `id` is the item's ID,
`type` is `track` (default), `album` or `playlist`, and `title` names the
player.

See the [video and audio demo](../demo/13-video-and-audio) for working
YouTube and Spotify examples.

## Series navigation

```liquid
{% include snippets/series-chapters.html %}
```

Shows the [series](front-matter#series) a page belongs to: its position,
previous and next links and a collapsible index. Put it where the panel
should appear, usually at the start of the content.

The [rich content series](../demo/11-mermaid-diagrams) starts with this panel.

| Parameter | Default | Effect |
| --- | --- | --- |
| `series_page` | `page` | The document whose series to show. |
| `series_id` | | Show only this series. |

## Document lists

```liquid
{% include components/indexcards.html cacheddocs=site.posts cachedlimit=6 %}
{% include components/simplelist.html cacheddocs=site.posts cachedlimit=5 %}
```

| Include | Shows |
| --- | --- |
| `components/indexcards.html` | A card for each document: image, title, subtitle, excerpt, date, categories and tags. |
| `components/simplelist.html` | A row for each document: title, date, collection and thumbnail. |

Both take `cacheddocs`, the documents to show, such as `site.posts` or
`paginator.posts`, and `cachedlimit`, the most to show. They also work with
the `include_cached` tag of
[jekyll-include-cache](https://github.com/benbalter/jekyll-include-cache).

To link to a tag or category in a cloud page, `snippets/cloud-fragment.html`
sets `cloud_fragment_id` to its fragment:

```liquid
{% include snippets/cloud-fragment.html label="madrid" field="tags" %}
<a href="{{ '/tags/' | relative_url }}#{{ cloud_fragment_id | url_encode }}">madrid</a>
```

### Paginated blog index

[Configure blog pagination](configuration#blog-pagination) first. For a
blog at `/blog/`, save this example as `blog/index.html`:

```html
---
layout: blog
title: Blog
---
<p>Notes from my walks around Madrid.</p>
```

The introduction is optional. The layout adds the post cards and navigation
and marks the list as an [IndieWeb feed](seo-and-feeds#microformats).
With `paginate: 5` and six published posts, follow **Next page** from
`/blog/` to `/blog/page2/` to see the sixth post. The navigation disappears
when all posts fit on one page.

### Custom blog navigation

If you already have a custom blog index, replace the navigation after
your post list with `{% include components/pagination.html %}`. It takes
no parameters. Numbered links come from `paginator_maxnum` with the classic
plugin or [`pagination.trail` with v2](configuration#multiple-blog-indexes).
The `blog` layout already includes it.

For a compact list instead of cards, save this as `_layouts/compact-blog.html`
and set `layout: compact-blog` on the same `index.html`:

```liquid
---
layout: default
chulapa_microformats_feed: true
---
{{ content }}
{% include components/simplelist.html cacheddocs=paginator.posts %}
{% include components/pagination.html %}
```

Only indexes selected by the pagination plugin and their generated pages
receive `paginator`. Without it the include renders nothing. To show
recent posts elsewhere, use `cacheddocs=site.posts` as in
[Document lists](#document-lists).

## Search box

```liquid
{% include search/local.html %}
```

Adds a search box that lists the first results and opens the search page on
Enter. Use it on pages such as the 404 page. It needs
[`search.provider`](configuration#search), or both of these parameters:

| Parameter | Default | Effect |
| --- | --- | --- |
| `provider` | `search.provider` | `minisearch`, `fusejs` or `algolia`. |
| `index` | `/assets/search.json` | The JSON index for MiniSearch and Fuse.js. |
| `mode` | `inline` | `page` lists every result and reads `?q=` from the address, as the `search` layout does. |

## Dates and headings

```liquid
{% include snippets/datetranslate.html date="Monday, 7 December 2026" lang="es" %}
```

`snippets/datetranslate.html` writes a date with its English day and month
names in the language `lang`, which defaults to the page language. The names
come from the [interface dictionary](configuration#interface-language) of
that language. A language without them keeps the date as given.

`{% include snippets/heading-permalinks.html html=content %}` adds a
permalink to each heading in `content`. Use it in a custom layout that does
not build on `default`.
