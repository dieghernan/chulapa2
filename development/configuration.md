---
published: false
---

# Configuration reference

This draft lists the `_config.yml` settings and front matter keys that
chulapa2 implements so far. Every key comes from chulapa. Keys that chulapa
supported but chulapa2 does not implement yet are listed in the [migration guide](migrating-from-chulapa.md#not-available-yet)
and tracked in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).

## Site settings

Set these in `_config.yml`.

### Site identity

| Key | Default | Effect |
| --- | --- | --- |
| `title` | | Plain-text site name for the browser tab, metadata, breadcrumb and the navbar brand fallback. |
| `url` and `baseurl` | | Public origin and path. Layouts build asset and link URLs with `absolute_url`. |
| `lang` | `en-US` | Site language for `<html lang>` and translated dates. `locale` is read when `lang` is unset. |
| `author` | | Site author with `name`, `url`, `location`, `avatar` and `links`, as for the page `author`. Used when a page sets no author. |
| `twitter_site` | | Adds `via` to the "Share on X" link. |

When `author.name` is unset, the author card and footer use the GitHub owner
name, and the footer then falls back to `title`.

### Navbar

| Key | Default | Effect |
| --- | --- | --- |
| `navbar.brand.title` | `title`, escaped | Brand text in the navbar and the mobile drawer. Accepts inline HTML, such as `<span class="chulapa">…</span>`. |
| `navbar.brand.img` | | Logo shown before the brand text, at 30 × 30 pixels. |
| `navbar.brand.url` | `/` | Brand link. |
| `navbar.expand` | `md` | `sm`, `md`, `lg`, `xl`, `always` or `never`: the navbar width at which the drawer becomes inline navigation. |
| `navbar.nav` | | Menu items, each with `title` and `url`, or `title` and a `child` list of `title` and `url` for a submenu. |

When the expanded navbar runs out of room, its last items move into a
"More" menu. The current page's item and the color mode control stay in the
bar.

### Footer

| Key | Default | Effect |
| --- | --- | --- |
| `footer.links` | | Links with `label`, `url` and an optional `icon`. Links without a `label` or `url` are skipped. A `url` with `@` and no `:` or `/` becomes a `mailto:` link. |
| `footer.copyright` | | Copyright text. Accepts inline HTML. |

### Theme and fonts

| Key | Effect |
| --- | --- |
| `chulapa-skin` | Main appearance: `skin`, `autothemer`, `vars`, `highlight` and `use-dual-mode`. |
| `chulapa-skin-dark` | Alternate appearance: `skin`, `autothemer`, `vars` and `highlight`. |
| `googlefonts` | List of Google Fonts stylesheets, each with a `url` starting with `https://fonts.googleapis.com/`. |

The [theming reference](theming.md#skin-settings) describes each skin
setting, the tokens accepted in `vars` and the legacy `vars` names.

## Page front matter

Set these per page, or for many pages with Jekyll's
[front matter defaults](https://jekyllrb.com/docs/configuration/front-matter-defaults/).

### Layouts

| Key | Values | Effect |
| --- | --- | --- |
| `layout` | `default`, `minimal` | `default` renders the header, the article and its options. `minimal` renders only the navbar, the content and the footer. |
| `show_header` | `true`, `false` | `false` hides the header in `default`. `true` adds the header to `minimal`. |
| `header_in_content` | `true` | Layout front matter, not page front matter. A layout built on `minimal` that renders its own header sets it, so `minimal` does not add a second one when a page sets `show_header: true`. `default` sets it. |
| `lang` or `locale` | Language tag | Overrides the site language for the page. |

### Header

| Key | Default | Effect |
| --- | --- | --- |
| `header_type` | none | `base`, `post`, `image`, `hero` or `splash`. Without a supported value, `default` prints the title as a plain `<h1>`. |
| `title` | | Header title. Accepts inline Markdown. |
| `subtitle` | | Text below the title. Accepts inline Markdown. |
| `header_img` | | Banner for `base` and `post`, centered image for `image`, background photo for `hero` and `splash`. |
| `header_img_alt` | empty | Alternative text for `header_img`. An empty value marks the image as decorative. |
| `project_links` | | Buttons with `label`, `url` and an optional `icon`. Shown in every header type. |

### Article header options

| Key | Effect |
| --- | --- |
| `show_breadcrumb` | Shows the breadcrumb above the article. |
| `breadcrumb_list` | Intermediate breadcrumb entries, each with `label` and `url`. Entries without a `url` are skipped. |
| `show_date` | Shows `date` and, when set, `last_modified_at`, translated by page language. |
| `show_sociallinks` | Shows the share links. |
| `show_author` | Shows the author card beside the article. |
| `author` | Page author with `name`, `url`, `location`, `avatar` and `links`. Each link has `url`, `label` and an optional `icon`. A link without `:` or `/` becomes a `mailto:` link. Overrides the site `author`. |

### Tables of contents

| Key | Default | Effect |
| --- | --- | --- |
| `show_toc` | | Adds a table of contents at the start of the article. |
| `show_sidetoc` | | Adds a side drawer with the table of contents and section highlighting. |
| `h_min` | `2` | Highest heading level in both tables. |
| `h_max` | `4` | Lowest heading level in both tables. |

Kramdown's `{:toc}` marker also works in the content. Content headings get
permalinks without any setting.

### Article footer

| Key | Effect |
| --- | --- |
| `show_bottomnavs` | Links to the previous and next documents of the collection. |
| `show_categories` | Shows `categories` as badges. |
| `show_tags` | Shows `tags` as badges. |
| `cloudcategory_url` | Category cloud page the category badges link to. Without it, they are not links. |
| `cloudtag_url` | Tag cloud page the tag badges link to. Without it, they are not links. |
| `show_related` | Lists up to three related documents. |
| `related_label` | HTML shown above the related documents, such as `<h2>Related</h2>`. |
| `show_random` | Lists up to three of the same documents in an order shuffled at build time. |
| `random_label` | HTML shown above the random documents. |

A related document shares tags with the page. Each shared tag scores one
point and the same collection one more. Documents need 3 points.

### Icons

`icon` values in `project_links`, `author.links` and `footer.links` take a
Bootstrap Icons class, such as `bi bi-github`. Chulapa's Font Awesome
classes render the label instead until the opt-in Font Awesome integration
lands.

### Callouts

Kramdown's callout classes keep working on any block, for example
`{: .callout-note}`. The other values are `callout-tip`, `callout-important`,
`callout-warning` and `callout-caution`.
