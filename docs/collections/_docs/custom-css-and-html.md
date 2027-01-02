---
title: Add your own CSS and HTML
subtitle: Extend the theme with a stylesheet and HTML hooks instead of copying its files
series:
  - id: how-to
    order: 10
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

<span class="chulapa">chulapa2</span> loads a few files from your site when
they exist. Use them for styles, a favicon, a verification tag or a script,
so theme updates keep reaching your site.

## Add CSS

Create `assets/css/custom.scss` with empty front matter, then your rules:

```scss
---
---
article img:not([class]) {
  border-radius: 0;
}
```

The theme loads it after its own stylesheet. Keep the two `---` lines: without
them, Jekyll does not compile the file and the theme does not load it. Plain
CSS is valid in it, so you need no Sass.

Bootstrap 6 keeps its utility classes in a cascade layer. CSS outside a
layer wins over every layer, so a broad rule such as `img { max-width: 95%; }`
overrides utilities like `.w-100`. Scope rules to your content, as above, or
put broad rules in Bootstrap's `custom` layer, which utilities still win:

```scss
@layer custom {
  img {
    max-width: 95%;
  }
}
```

To change colors and fonts, prefer `vars` in `_config.yml`: see
[Generate a theme from your color](auto-themer).

## Add a custom icon

Save your SVG as `assets/img/profile.svg`. Add an entry like this to
`author.links` or `footer.links` in `_config.yml`. Replace the URL and
label with your own.

```yaml
- label: Research profile
  icon: icon-profile
  url: https://example.org/profile/
```

Add these rules to `assets/css/custom.scss` after the front matter.
The image scales with the surrounding text and keeps its proportions.
For a wide logo, increase only `inline-size`, for example to `1.25em`.

```css
.icon-profile {
  display: inline-block;
  inline-size: max(1em, 16px);
  block-size: max(1em, 16px);
  background: url("../img/profile.svg") center / contain no-repeat;
}
```

If you have a dark variant, add a second rule.

```css
[data-bs-theme="dark"] .icon-profile {
  background-image: url("../img/profile-dark.svg");
}
```

For a single-color mark, replace the background declaration with
`background-color: currentColor` and
`mask: url("../img/profile.svg") center / contain no-repeat`.
Use `forced-color-adjust: preserve-parent-color` on the mask so it can
follow the system link color in forced colors mode.

Author and footer links center the icon automatically. Use
`vertical-align` only if you also place the icon inside a line of text.
To enlarge the click area without stretching the image, override
`--chulapa-icon-link-width` and `--chulapa-icon-link-height` on
`.chulapa-author .chulapa-icon-list` or `.chulapa-footer .chulapa-icon-list`.
Check the link at a narrow width, in both color modes and with the Tab key.

## Add HTML to every page

Create any of these files in `_includes/custom/`:

| File | Where its HTML goes |
| --- | --- |
| `custom_head_before_css.html` | In `<head>`, before the stylesheets. |
| `custom_head.html` | At the end of `<head>`. |
| `custom_bottomscripts.html` | At the end of `<body>`, after the theme's scripts. |
| `custom_article_footer.html` | At the end of each article, before comments. |

For example, the favicons and a search console verification tag go in
`custom_head.html`:

```liquid
<link rel="icon" href="{{ '/favicon.ico' | relative_url }}" sizes="32x32">
<link rel="icon" href="{{ '/icon.svg' | relative_url }}" type="image/svg+xml">
<link rel="apple-touch-icon" href="{{ '/apple-touch-icon.png' | relative_url }}">
<meta name="google-site-verification" content="your-token">
```

Put the icon files at the root of your site. Current browsers use the SVG,
older ones the 32 × 32 pixel ICO, and iPhones and iPads the 180 × 180 pixel
PNG.

Some mobile browsers, such as Chrome on Android, use the page's
`theme-color` to tint their toolbar. The theme doesn't write this tag. To
match your navbar, add its background color to `custom_head.html`:

```html
<meta name="theme-color" content="#285d70">
```

If the navbar changes color in dark mode, use one tag per mode. They follow
the visitor's system setting, not the color mode button:

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#285d70">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1b2a30">
```

The files accept Liquid, so `relative_url` adds your site's path. Analytics
has its own settings: see [Add comments and analytics](comments-and-analytics).

## Swap the stylesheet with a script

The theme's stylesheet is `<link id="maincss">`. A script that replaces it,
such as a skin switcher, should dispatch `chulapa:themechange` on
`document` once the new styles apply. The theme then redraws the Mermaid
diagrams with the new colors:

```js
document.dispatchEvent(new Event("chulapa:themechange"));
```

Color mode changes need no event: the theme follows `data-bs-theme`.

## Avoid copying theme files

A file in your site with the same path as a theme file replaces it, such as
`_layouts/default.html` or `_includes/head.html`. The copy keeps working,
but it stops receiving the theme's fixes and features. Use the hooks above
when they cover your need. If you must copy a file, start from the current
theme version and keep your changes small.

## Check the result

Restart `jekyll serve`, open a page and inspect its source: your HTML
appears at the hook's position, and `custom.css`, compiled from your
`custom.scss`, loads after `main.css`.
The [configuration reference](configuration#custom-files) lists the hooks
and the Sass output options.
